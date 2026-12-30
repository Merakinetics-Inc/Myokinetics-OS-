/* Myo page scripts, bundle 6: 25 files of js/ joined in index.html order by tools/bundle-scripts.mjs. Each runs in its own try block, as if loaded by its own script tag. */
(self.__myoParts = self.__myoParts || {})[6] = [[4,"partners.js"],[240,"consult.js"],[678,"lifeos.js"],[868,"twinsec.js"],[1607,"strap.js"],[1668,"metab.js"],[1984,"breathlab.js"],[2263,"liftcoach.js"],[2565,"reach.js"],[2785,"cells.js"],[3143,"pathdata.js"],[4408,"pathways.js"],[4560,"twinlive.js"],[4796,"cnslab.js"],[5185,"rigcore.js"],[5469,"rig.js"],[5676,"dashboard.js"],[6028,"techlab.js"],[6399,"genome.js"],[7099,"config.js"],[7119,"auth.js"],[7417,"roles.js"],[7584,"analytics.js"],[7753,"look.js"],[7824,"boot.js"]];
try {
/* ═══ MYO — PARTNERS AND MARKETPLACES: where Myo can be listed, marketplaces Myo could run for partners' products and services,
       the partner program, and a ranked plan for market share ═══
   Listings     · 11 outside marketplaces and partner programs (app stores, health-record galleries, cloud and business-software
                  marketplaces, gym software): who buys there, the published cost, the gate, what this build already has (checked
                  live where the app can tell), and the next step. Costs come from each marketplace's own pages, checked December 2026.
   Listing kit  · the facts a listing form asks for, filled from this build (version, pages, web addresses, SMART scopes, the
                  sign-in return address, data use, what isn't ready), to copy or download as a Word file (js/office.js)
   Marketplaces · 8 marketplaces Myo could run for partners: the member need each meets (counted from this member's data, on the
                  device), how partners connect, the proposed money model and the standard a partner must meet
   Program      · three partner tiers, the rules every partner agrees to, proposed money models, and an application that is copied
                  (or emailed once a partner inbox is set in js/config.js)
   Plan         · every listing and marketplace ranked by reach, readiness, cost and speed with weights you set, plus the next steps
   No partnership exists and nothing is sold through Myo yet. Public marketplaces anyone can apply to are named; no company is
   named as a partner. Weights and the application draft stay on this device. */
(function () {
  'use strict';
  const { esc, icon, dayKey } = OS;
  const KEY = 'myo-partners', SITE = 'https://merakinetics-inc.github.io/Myokinetics-OS-/';
  const P = { tab: 'listings', kit: 'apple', grp: 'all' };
  const read = () => { try { const j = JSON.parse(localStorage.getItem(KEY) || 'null'); return j && typeof j === 'object' ? j : {}; } catch { return {}; } };
  const write = (d) => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* private mode */ } };
  const inbox = () => { const a = String((window.MYO_CONFIG || {}).feedbackEmail || '').trim(); return /^[^\s@<>"]+@[^\s@<>"]+\.[a-z]{2,}$/i.test(a) ? a : ''; };
  const has = {
    smart: () => !!OS.adopt, fhirOut: () => !!(OS.adopt && OS.adopt.exportBundle), ingest: () => !!(OS.connect && OS.connect.parseInput), office: () => !!OS.office,
    inbox: () => !!inbox(), gym: () => !!OS.views.gym, watch: () => !!OS.views.watch, phone: () => true, privacy: () => true
  };
  const NO = () => false;

  /* ── outside marketplaces: [id, group, name, buyers, cost, gate[], checks[[label, fn]], next, url, reach, cheap, speed] ── */
  const ACCT = (who) => [`${who} developer account`, NO];
  const L = (id, group, name, buyers, cost, gate, checks, next, url, reach, cheap, speed) => ({ id, group, name, buyers, cost, gate, checks, next, url, reach, cheap, speed, kind: 'listing' });
  const LISTINGS = [
    L('apple', 'App stores', 'Apple App Store', 'iPhone and iPad users', '$99 a year for the Apple Developer Program. Apple keeps 15–30% of digital sales made inside the app (15% in its Small Business Program).',
      ['An organization account, which needs a D-U-N-S number', 'App review, privacy labels and Apple’s health-data rules'],
      [['iPhone app built (Myo Native, CI passing)', has.phone], ['Privacy policy page', has.privacy], ['Support contact in the app', has.inbox], ACCT('Apple')], 'Get the D-U-N-S number, then enroll Merakinetics in the Apple Developer Program.', 'https://developer.apple.com/programs/', 5, 5, 4),
    L('google', 'App stores', 'Google Play', 'Android users', '$25 once to register. Google keeps 15% of subscriptions.',
      ['An organization account, which needs a D-U-N-S number', 'The health apps declaration and the data safety form'],
      [['Android app built (Myo Native, CI passing)', has.phone], ['Privacy policy page', has.privacy], ['Support contact in the app', has.inbox], ACCT('Google Play')], 'Register a Google Play developer account as an organization.', 'https://play.google.com/console/about/', 5, 5, 4),
    L('epic', 'Health-record galleries', 'Epic Showroom (Connection Hub)', 'Hospitals and clinics on Epic', 'Registering on Epic on FHIR is free. A Connection Hub listing costs $500 a year, once one Epic customer uses the app live.',
      ['Myo’s client ID registered with Epic, with the sign-in return address', 'One live Epic customer'],
      [['Patient sign-in with SMART on FHIR', has.smart], ['FHIR R4 export', has.fhirOut], ['Client ID registered with Epic', NO], ['Clinician launch inside the record', NO]], 'Register Myo on Epic on FHIR, then run one clinic pilot.', 'https://fhir.epic.com/', 4, 4, 2),
    L('oracle', 'Health-record galleries', 'Oracle Health marketplace', 'Hospitals on Oracle Health (formerly Cerner)', 'Apps register in Oracle Health’s code Console. Oracle sets the listing and optional validation terms.',
      ['Registered in the code Console against the Millennium FHIR R4 APIs', 'Optional validation through Oracle PartnerNetwork'],
      [['Patient sign-in with SMART on FHIR', has.smart], ['FHIR R4 export', has.fhirOut], ['Registered in the code Console', NO]], 'Register Myo in the code Console and test against Oracle’s open sandbox.', 'https://www.oracle.com/health/developer/', 4, 3, 2),
    L('athena', 'Health-record galleries', 'athenahealth Marketplace', 'Practices on athenaOne (athenahealth reports more than 170,000 providers)', 'No fee for practices to connect. Partners pay athenahealth’s fees for its certified APIs, quoted on application.',
      ['A US company registered on the athenahealth Developer Portal', 'A HITRUST self-assessment within 90 days of going live'],
      [['SMART on FHIR and FHIR R4', has.smart], ['HITRUST self-assessment', NO], ['Security questionnaire pack', NO]], 'Start the security questionnaire pack, then register on the Developer Portal.', 'https://www.athenahealth.com/who-we-serve/marketplace-partners', 3, 2, 2),
    L('smart', 'Health-record galleries', 'SMART App Gallery', 'Clinicians and developers looking for SMART on FHIR apps', 'Free listing.',
      ['A working SMART on FHIR app'],
      [['SMART on FHIR sign-in (works on the public test server)', has.smart], ['Public support contact', has.inbox]], 'Submit Myo once the support inbox is set.', 'https://apps.smarthealthit.org/', 2, 5, 5),
    L('microsoft', 'Cloud and business software', 'Microsoft Marketplace (AppSource)', 'Employers, health systems and businesses that buy through Microsoft', 'Joining the Microsoft AI Cloud Partner Program is free. Microsoft keeps a 3% store service fee when a customer buys through the marketplace; listing-only offers pay none.',
      ['A Partner Center account and publisher profile', 'SaaS offers: buyers sign in with Microsoft Entra ID or a Microsoft account on a landing page', 'Selling through Microsoft: the SaaS Fulfillment APIs'],
      [['Microsoft 365 file import and export', has.office], ['Microsoft Entra sign-in', NO], ['SaaS Fulfillment APIs', NO], ['Billing', NO]], 'Join the partner program and publish a listing-only (contact me) offer first.', 'https://learn.microsoft.com/en-us/partner-center/marketplace-offers/plan-saas-offer', 4, 4, 3),
    L('aws', 'Cloud and business software', 'AWS Marketplace', 'Enterprises that buy software against their AWS spend', 'Public SaaS listings: AWS keeps 3%. Private offers: 3% under $1M, 2% from $1M to $10M, 1.5% above.',
      ['AWS seller registration with tax and bank details', 'SaaS integration for subscriptions and metering'],
      [['Organizations pilot kit', has.smart], ['Billing', NO], ['Security questionnaire pack', NO]], 'Wait until an employer or health-plan pilot asks to buy this way.', 'https://docs.aws.amazon.com/marketplace/latest/userguide/listing-fees.html', 3, 4, 2),
    L('gcp', 'Cloud and business software', 'Google Cloud Marketplace', 'Enterprises that buy against their Google Cloud spend', 'Google keeps 3% as standard, as low as 1.5% for eligible deals.',
      ['A Google Cloud partner account', 'Integration with Google’s procurement and entitlement APIs'],
      [['Organizations pilot kit', has.smart], ['Billing', NO], ['Security questionnaire pack', NO]], 'Later, and only if a buyer asks.', 'https://cloud.google.com/marketplace', 2, 4, 2),
    L('sfdc', 'Cloud and business software', 'Salesforce AppExchange', 'Health plans and providers running Salesforce', 'Free apps list free. Paid apps pay a security review fee and $150 a year.',
      ['Salesforce’s security review', 'A Salesforce package or an API integration'],
      [['Ingest API and FHIR', has.ingest], ['Security questionnaire pack', NO]], 'Later, after a health-plan pilot.', 'https://appexchange.salesforce.com/', 3, 3, 1),
    L('mindbody', 'Fitness software', 'Mindbody developer program', 'Gyms, studios and spas that run on Mindbody', 'API access is free under 5,000 calls a billing cycle and paid above that.',
      ['A developer account and API key', 'Each studio owner turns Myo on for their site'],
      [['Gym page and Ingest API', () => has.gym() && has.ingest()], ['Class and visit import', NO]], 'Open a developer account and build class-visit import for one pilot gym.', 'https://developers.mindbodyonline.com/', 3, 5, 3)
  ];

  /* ── marketplaces Myo could run: [id, name, what, partners, need(s), connect[[label, fn]], money, standard, reach, cheap, speed] ── */
  const since = (n) => dayKey(OS.addDays ? OS.addDays(new Date(), -n) : new Date(Date.now() - n * 864e5));
  const M = (id, name, what, partners, need, connect, money, standard, reach, cheap, speed, next) => ({ id, name, what, partners, need, checks: connect, money, standard, reach, cheap, speed, next, kind: 'market' });
  const MARKETS = [
    M('labs', 'Lab testing', 'Members order the blood tests their data says are due, from certified labs, and results flow straight back.', 'CLIA-certified labs and at-home test makers',
      (s) => { const due = (s.markers || []).filter((m) => { const h = m.history || []; const last = h.length ? h[h.length - 1][0] : null; return !last || last < since(s.retestDays || 90); }).length; const any = (s.markers || []).some((m) => (m.history || []).length); return !any ? 'No lab results in Myo yet' : due ? `${due} of your ${(s.markers || []).length} tracked results are due for a retest` : 'Your tracked results are up to date'; },
      [['Results back by FHIR or the Ingest API', has.ingest], ['Lab order hand-off', NO]], 'A referral fee per order, shown on the listing', 'A CLIA-certified lab, results the member can upload, no IgG food tests', 4, 3, 3, 'Sign one lab partner with a referral link and a results feed.'),
    M('devices', 'Health devices and wearables', 'Validated cuffs, scales, rings and glucose monitors, matched to the readings a member is missing.', 'Makers of measuring devices',
      (s) => { const bp = ((s.record && s.record.vitals) || []).some((v) => v.sbp) || ((s.medtech && s.medtech.readings) || []).some((r) => r.k === 'sys') || !!(s.vitals && s.vitals.bp); return bp ? 'You already log blood pressure' : 'No blood-pressure reading in your record yet'; },
      [['Bluetooth health devices', () => !!OS.connect], ['Apple Health and Health Connect', has.phone], ['Ingest API for device makers', has.ingest]], 'A referral fee; makers pay nothing to connect', 'Says what it measures and how accurate it is; cuffs on a validated list', 4, 4, 4, 'Invite two device makers to the Ingest API and list their validated models.'),
    M('care', 'Clinicians and coaches', 'Book licensed people who can read a member’s shared summary before the visit.', 'Dietitians, physiotherapists, coaches, therapists and clinics',
      (s) => { const n = ((s.care && s.care.team) || []).length; return n ? `${n} ${n === 1 ? 'person' : 'people'} in your care team` : 'No one in your care team yet'; },
      [['Member-shared Report, Word summary or FHIR file', has.fhirOut], ['Booking link on each listing', () => true], ['Clinician view inside the health record', NO]], 'A booking fee, or a monthly listing fee for providers', 'A current licence or certificate, checked by Myo', 4, 3, 3, 'Recruit five coaches and clinicians for a listed-provider beta.'),
    M('gyms', 'Gyms, studios and recovery', 'Class passes, coached sessions, sauna and cold plunge, with visits counted in Myo.', 'Gyms, class studios and recovery studios',
      (s) => { const n = ((s.training && s.training.log) || []).filter((l) => l.date >= since(28)).length; return `${n} training session${n === 1 ? '' : 's'} logged in the last 4 weeks`; },
      [['Gym page and form check', has.gym], ['Visit and class import', NO]], 'A revenue share on passes booked through Myo', 'Clear prices; coaches hold a current certificate', 3, 4, 3, 'Pilot with one gym: class visits in, member passes out.'),
    M('food', 'Food and meal prep', 'Meals matched to a member’s calorie and protein targets, logged automatically when delivered.', 'Meal-prep kitchens and grocery services',
      (s) => { const n = Object.keys((s.nutrition && s.nutrition.meals) || {}).filter((d) => d >= since(7)).length; return n ? `Meals logged on ${n} of the last 7 days` : 'No meals logged this week'; },
      [['Meals in through the Ingest API, with recipe links', has.ingest], ['Ordering hand-off', NO]], 'A referral fee per order', 'Full nutrition facts and allergens on every meal', 3, 4, 4, 'Sign one meal-prep kitchen that sends meals through the Ingest API.'),
    M('work', 'Workplace and health-plan programs', 'Employers and health plans pay for members’ Myo and see group totals only.', 'Employers, benefits platforms and health plans',
      () => 'Organizations, not members: they would only ever see group totals', [['Pilot kit and group totals', has.smart], ['Billing for seats', NO], ['Business associate agreement', NO]], 'A monthly fee per enrolled member', 'Group totals only, never one person’s data', 5, 2, 2, 'Run one paid employer pilot of 50–200 people.'),
    M('research', 'Research and clinical trials', 'Members hear about public trials that match them, matched on their own device.', 'University and hospital study teams',
      () => 'Trials are matched on your device; nobody sees who matched', [['Trials matched on the device from ClinicalTrials.gov', has.watch], ['Ethics-approved consent flow', NO]], 'None at first. Paid recruiting would need an ethics review.', 'Ethics approval and informed consent', 2, 3, 2, 'Keep showing public trials; no paid recruiting.'),
    M('gear', 'Training and recovery gear', 'Home-gym, mobility and recovery equipment matched to a member’s program.', 'Makers of training and recovery equipment',
      (s) => (s.training && s.training.program && s.training.program.name ? `Your program: ${s.training.program.name}` : 'No training program set'), [['Exercise directory and programs', () => !!OS.views.exercises || !!OS.views.training], ['Gear check-out', NO]], 'A referral fee', 'No claims to treat or cure anything', 2, 5, 4, 'Add gear listings to the Marketplace with referral links.')
  ];
  const readiness = (x) => { const c = x.checks || []; return c.length ? c.filter(([, f]) => { try { return f(); } catch { return false; } }).length / c.length : 0; };

  /* ── ranking ── */
  const W0 = { reach: 30, fit: 30, cost: 20, speed: 20 };
  const weights = () => ({ ...W0, ...(read().w || {}) });
  function ranked() {
    const w = weights(), tot = Math.max(1, w.reach + w.fit + w.cost + w.speed);
    return [...LISTINGS, ...MARKETS].map((x) => { const fit = 1 + 4 * readiness(x); return { x, fit, score: Math.round(((w.reach * x.reach + w.fit * fit + w.cost * x.cheap + w.speed * x.speed) / tot) * 20) }; }).sort((a, b) => b.score - a.score || b.x.reach - a.x.reach);
  }

  /* ── listing kit ── */
  const pages = () => Object.keys(OS.views).filter((k) => k !== 'xray').length;
  function kit(id) {
    const x = LISTINGS.find((l) => l.id === id) || LISTINGS[0], ehr = x.group === 'Health-record galleries', store = x.group === 'App stores';
    const short = 'Your body’s operating system: labs, wearables, training and sleep in one plan.';
    const F = [
      ['App name', 'Myo'], ['Company', 'Merakinetics Inc'], ['Version', `${OS.VERSION || ''} (build ${OS.BUILD || ''})`],
      ['Category', store ? 'Health & Fitness' : ehr ? 'Patient engagement' : 'Healthcare and wellness'],
      [`Short description (${short.length} characters)`, short],
      ['Description', `Myo reads lab results, wearables, scans, training, food and sleep, scores each body system, and turns the results into a daily plan with its sources. It has ${pages()} pages, from a 3D body atlas to a clinician-style chart, and exports to FHIR and Microsoft 365 files. Data stays on the member’s device unless they sign in to sync. Myo is a wellness tool; it does not diagnose or prescribe.`],
      ['Website', SITE], ['Privacy policy', `${SITE}privacy.html`], ['Support contact', inbox() || 'Not set yet: add a support inbox (feedbackEmail in js/config.js)']
    ];
    if (ehr) F.push(['FHIR version', 'R4'], ['Launch', 'Standalone patient launch, public client with PKCE (S256)'], ['Sign-in return address (redirect URI)', `${SITE}index.html`], ['Scopes requested', (OS.adopt && OS.adopt.SCOPE) || ''], ['Patient identity', 'The Patient resource (name, address, identifiers) is never requested']);
    F.push(['Data use', 'Health data is kept on the member’s device. If they sign in, the account copy is stored by our database host in the United States and protected by row-level security, so only their signed-in account can read it. We don’t sell or rent data, share it for advertising, or let anyone else use it for their own purposes. Genetic data stays on the device, and Mind entries, genetic data and brain recordings are never sent to Myo AI.']);
    const std = OS.adopt && OS.adopt.standards ? OS.adopt.standards() : [];
    const missing = x.checks.filter(([, f]) => { try { return !f(); } catch { return true; } }).map(([l]) => l);
    return { x, F, std, missing };
  }
  const kitText = (K) => [`Listing kit: ${K.x.name}`, `Made by Myo on ${dayKey()}`, '', ...K.F.map(([k, v]) => `${k}: ${v}`), '', 'Standards in this build:', ...K.std.map(([n, st]) => `- ${n}: ${st === 'live' ? 'ready' : st === 'reg' ? 'decision pending' : 'not built'}`), '', 'Not ready yet for this listing:', ...(K.missing.length ? K.missing.map((m) => `- ${m}`) : ['- Nothing on Myo’s side']), '', `Cost: ${K.x.cost}`, `Gate: ${K.x.gate.join('; ')}`, `Next step: ${K.x.next}`, `Apply: ${K.x.url}`].join('\n');
  function kitBlocks(K) {
    return [{ title: `Listing kit: ${K.x.name}` }, { small: `Made by Myo ${OS.VERSION || ''} on ${dayKey()}. Facts come from this build; check each before submitting.` },
      { h1: 'Listing details' }, { table: { cols: [{ h: 'Field', w: 2 }, { h: 'Value', w: 5 }], rows: K.F } },
      { h1: 'Standards in this build' }, { table: { cols: [{ h: 'Standard', w: 4 }, { h: 'Status', w: 1.2 }, { h: 'Note', w: 4 }], rows: K.std.map(([n, st, note]) => [n, st === 'live' ? 'Ready' : st === 'reg' ? 'Decision pending' : 'Not built', note]) } },
      { h1: 'Before submitting' }, ...(K.missing.length ? K.missing.map((m) => ({ bullet: m })) : [{ p: 'Nothing is missing on Myo’s side.' }]),
      { h1: 'This marketplace' }, { p: `Who buys there: ${K.x.buyers}` }, { p: `Cost: ${K.x.cost}` }, ...K.x.gate.map((g) => ({ bullet: g })), { p: `Next step: ${K.x.next}` }, { p: `Apply: ${K.x.url}` }];
  }

  /* ── page ── */
  const tick = (ok) => (ok ? `<span class="pt-ok">${icon('check', 12)}</span>` : '<span class="pt-no" aria-hidden="true">○</span>');
  const checksList = (x) => `<ul class="pt-checks">${x.checks.map(([l, f]) => { let ok = false; try { ok = !!f(); } catch { /* not ready */ } return `<li>${tick(ok)} <span>${esc(l)}</span><span class="sr">${ok ? ' (ready)' : ' (not yet)'}</span></li>`; }).join('')}</ul>`;
  const meter = (f) => `<div class="pt-meter" role="img" aria-label="${Math.round(f * 100)}% ready"><span style="width:${Math.round(f * 100)}%"></span></div>`;
  function listingsTab() {
    const groups = ['all', ...new Set(LISTINGS.map((l) => l.group))], show = LISTINGS.filter((l) => P.grp === 'all' || l.group === P.grp);
    return `<div class="row pt-filter" role="group" aria-label="Filter">${groups.map((g) => `<button class="chip-btn${P.grp === g ? ' on' : ''}" aria-pressed="${P.grp === g}" data-act="pt-grp" data-g="${esc(g)}">${g === 'all' ? 'All' : esc(g)}</button>`).join('')}</div>
      <div class="pt-grid">${show.map((x) => { const f = readiness(x); return `<article class="card pt-card"><div class="card-h"><h3>${esc(x.name)}</h3><span class="pill pill-muted">${esc(x.group)}</span></div>
        <p class="small"><b>Who buys there:</b> ${esc(x.buyers)}</p><p class="small"><b>Cost:</b> ${esc(x.cost)}</p>
        <details><summary class="small">What it takes</summary><ul class="nr-list small">${x.gate.map((g) => `<li>${esc(g)}</li>`).join('')}</ul></details>
        <div class="pt-ready"><span class="small muted">Ready in this build</span>${meter(f)}</div>${checksList(x)}
        <p class="small"><b>Next:</b> ${esc(x.next)}</p>
        <div class="row"><a class="btn ghost sm" href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">${icon('link', 14)} Official page</a><button class="btn ghost sm" data-act="pt-kit" data-id="${x.id}">Listing kit</button></div></article>`; }).join('')}</div>
      <p class="fine">Myo isn’t listed on any of these yet. Costs are the marketplaces’ own published figures, checked in December 2026; they change, so check the official page before applying.</p>`;
  }
  function kitTab() {
    const K = kit(P.kit);
    return `<section class="card"><div class="card-h"><h2>Listing kit</h2><label class="small">Marketplace <select data-change="pt-kitsel">${LISTINGS.map((l) => `<option value="${l.id}"${l.id === K.x.id ? ' selected' : ''}>${esc(l.name)}</option>`).join('')}</select></label></div>
      <p class="small">What a listing form asks for, filled in from this build. Check each line before you submit.</p>
      <div class="tbl-wrap"><table class="tbl pt-kit"><tbody>${K.F.map(([k, v]) => `<tr><th scope="row">${esc(k)}</th><td>${esc(v)}</td></tr>`).join('')}</tbody></table></div>
      <h3 class="pt-h3">Not ready yet for this listing</h3>${K.missing.length ? `<ul class="nr-list small">${K.missing.map((m) => `<li>${esc(m)}</li>`).join('')}</ul>` : '<p class="small">Nothing on Myo’s side.</p>'}
      <div class="row"><button class="btn sm" data-act="pt-copy">Copy kit</button>${OS.office ? `<button class="btn ghost sm" data-act="pt-word">${icon('download', 14)} Download as Word</button>` : ''}<a class="btn ghost sm" href="${esc(K.x.url)}" target="_blank" rel="noopener noreferrer">${icon('link', 14)} Apply</a></div></section>`;
  }
  function marketsTab(s) {
    return `<p class="small">Marketplaces Myo could run inside the app, so partners reach members whose own data shows a need. Each one is a proposal; none has partners yet.</p>
      <div class="pt-grid">${MARKETS.map((x) => { let need = ''; try { need = x.need(s); } catch { /* no data */ } const f = readiness(x); return `<article class="card pt-card"><div class="card-h"><h3>${esc(x.name)}</h3><span class="pill pill-muted">Proposed</span></div>
        <p class="small">${esc(x.what)}</p>
        <p class="small pt-need">${icon('target', 14)} <span>From your data: ${esc(need)}</span></p>
        <p class="small"><b>Partners:</b> ${esc(x.partners)}</p><p class="small"><b>Money:</b> ${esc(x.money)}</p><p class="small"><b>Standard:</b> ${esc(x.standard)}</p>
        <div class="pt-ready"><span class="small muted">How partners connect</span>${meter(f)}</div>${checksList(x)}</article>`; }).join('')}</div>
      <p class="fine">The “From your data” lines are worked out on this device and never shared with anyone. Partners never receive a member’s data; a member chooses what to share with each order.</p>`;
  }
  function programTab() {
    const d = read().app || {}, types = MARKETS.map((m) => m.name);
    const tiers = [['Listed', 'A reviewed listing in Myo’s Marketplace that links out. Any referral fee is shown on the listing.', 'No member data.'],
      ['Connected', 'Sends results, sessions or meals into Myo through the Ingest API or FHIR, so members don’t type them.', 'Gets nothing back unless the member shares.'],
      ['Clinical', 'Receives the record a member shares, and later opens Myo inside the health record.', 'Needs a business associate agreement first.']];
    return `<div class="grid g-2"><section class="card"><div class="card-h"><h2>Partner tiers</h2></div>
        <ul class="pt-tiers">${tiers.map(([n, w, dd]) => `<li><b>${n}</b><span class="small">${esc(w)}</span><span class="small muted">${esc(dd)}</span></li>`).join('')}</ul>
        <h3 class="pt-h3">Every partner agrees to</h3>
        <ul class="nr-list small"><li>The member chooses what to share, order by order. Partners never get a member’s data otherwise.</li><li>Myo never sells data and has no paid placement: matches come from the member’s data and the evidence.</li><li>Myo sets the evidence grade, not the partner. Fees are shown on the listing.</li><li>No prescription medicines, peptides, hormones or SARMs, and no claims to diagnose, treat or cure.</li></ul>
        <h3 class="pt-h3">Proposed money models</h3>
        <div class="tbl-wrap"><table class="tbl"><thead><tr><th scope="col">Model</th><th scope="col">Where</th></tr></thead><tbody>
          <tr><td>Referral fee per order</td><td>Labs, devices, food, gear</td></tr><tr><td>Booking fee or monthly listing</td><td>Clinicians and coaches</td></tr><tr><td>Revenue share on passes</td><td>Gyms and studios</td></tr><tr><td>Monthly fee per member</td><td>Employers and health plans</td></tr><tr><td>None</td><td>Research</td></tr></tbody></table></div>
        <p class="fine">Proposals only: no prices are set and no partner has signed.</p></section>
      <section class="card"><div class="card-h"><h2>Apply to partner</h2></div>
        <form class="lb-grid" data-submit="pt-apply">
          <label>Company<input name="co" maxlength="80" value="${esc(d.co || '')}" required></label><label>Website<input name="web" maxlength="120" value="${esc(d.web || '')}" placeholder="https://"></label>
          <label>Partner type<select name="type">${types.map((t) => `<option${d.type === t ? ' selected' : ''}>${esc(t)}</option>`).join('')}<option${d.type === 'Other' ? ' selected' : ''}>Other</option></select></label>
          <label>Tier<select name="tier">${tiers.map(([n]) => `<option${d.tier === n ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
          <label class="lb-wide">What you would offer<textarea name="offer" rows="3" maxlength="800">${esc(d.offer || '')}</textarea></label>
          <label class="lb-wide">Evidence, testing or licences<textarea name="proof" rows="2" maxlength="600">${esc(d.proof || '')}</textarea></label>
          <label class="lb-wide">Regions you serve<input name="regions" maxlength="120" value="${esc(d.regions || '')}"></label>
          <div class="lb-wide row"><button class="btn sm">${inbox() ? 'Email application' : 'Copy application'}</button></div></form>
        <p class="fine">${inbox() ? 'Opens your email app with the application filled in.' : 'Copies the application so you can paste it into an email. No partner inbox is set up yet; you can also apply from Marketplace › Sell on Myo.'} The draft stays on this device.</p></section></div>`;
  }
  function planTab() {
    const w = weights(), R = ranked(), top = R.slice(0, 3);
    const slider = (k, l) => `<label class="pt-w"><span>${l}</span><input type="range" min="0" max="50" step="5" value="${w[k]}" data-change="pt-w" data-k="${k}" aria-label="${l} weight"><b>${w[k]}</b></label>`;
    return `<section class="card"><div class="card-h"><h2>What matters most</h2><button class="btn ghost sm" data-act="pt-reset">Reset</button></div>
        <div class="pt-ws">${slider('reach', 'Reach')}${slider('fit', 'Ready now')}${slider('cost', 'Low cost')}${slider('speed', 'Speed to revenue')}</div>
        <p class="fine">Reach, cost and speed are Myo’s estimates from 1 to 5, shown on each row. “Ready now” is worked out from this build.</p></section>
      <section class="card"><div class="card-h"><h2>Next three steps</h2></div><ol class="pt-next">${top.map(({ x }) => `<li><b>${esc(x.name)}</b>: ${esc(x.next || '')}</li>`).join('')}</ol></section>
      <section class="card"><div class="card-h"><h2>Ranked</h2></div><div class="tbl-wrap"><table class="tbl pt-rank"><thead><tr><th scope="col">#</th><th scope="col">Where</th><th scope="col">Kind</th><th scope="col" class="num">Reach</th><th scope="col" class="num">Ready</th><th scope="col" class="num">Cost</th><th scope="col" class="num">Speed</th><th scope="col">Score</th></tr></thead><tbody>
        ${R.map(({ x, fit, score }, i) => `<tr><td class="num">${i + 1}</td><td>${esc(x.name)}</td><td class="small muted">${x.kind === 'listing' ? 'Listing' : 'Marketplace'}</td><td class="num">${x.reach}</td><td class="num">${fit.toFixed(1)}</td><td class="num">${x.cheap}</td><td class="num">${x.speed}</td><td><div class="pt-bar" role="img" aria-label="Score ${score} of 100"><span style="width:${score}%"></span></div><b class="num">${score}</b></td></tr>`).join('')}
      </tbody></table></div><p class="fine">A proposal to help decide, not a decision.</p></section>`;
  }

  OS.register('partners', {
    title: 'Partners and marketplaces', icon: 'partners',
    render(s) {
      const TABS = [['listings', 'Listings'], ['kit', 'Listing kit'], ['markets', 'Marketplaces'], ['program', 'Partner program'], ['plan', 'Plan']];
      const body = { listings: listingsTab, kit: kitTab, markets: marketsTab, program: programTab, plan: planTab }[P.tab](s);
      const n = LISTINGS.filter((x) => readiness(x) === 1).length;
      return `${OS.ui.head('Listings · marketplaces · partners', 'Partners and marketplaces', 'Where Myo can be listed, the marketplaces Myo could run for partners’ products and services, and a ranked plan to grow.')}
        <div class="banner"><strong>No partnerships yet.</strong> Myo isn’t listed on an outside marketplace and sells nothing through partners. This page shows what each would take: ${LISTINGS.length} listings (${n} fully ready on Myo’s side) and ${MARKETS.length} proposed marketplaces.</div>
        <div class="seg kt-tabs" role="tablist" aria-label="Partners and marketplaces">${TABS.map(([k, l]) => `<button role="tab" aria-selected="${P.tab === k}" data-act="pt-tab" data-t="${k}">${l}</button>`).join('')}</div>
        ${body}`;
    }
  });
  OS.act('pt-tab', (el) => { P.tab = el.dataset.t; OS.render(); });
  OS.act('pt-grp', (el) => { P.grp = el.dataset.g; OS.render(); });
  OS.act('pt-kit', (el) => { P.kit = el.dataset.id; P.tab = 'kit'; OS.render(); });
  OS.change('pt-kitsel', (el) => { P.kit = el.value; OS.render(); });
  async function copy(text, ok) { try { await navigator.clipboard.writeText(text); OS.toast(ok); return true; } catch { OS.toast('Couldn’t copy here. Select the text and copy it yourself.'); return false; } }
  OS.act('pt-copy', () => copy(kitText(kit(P.kit)), 'Listing kit copied'));
  OS.act('pt-word', () => { const K = kit(P.kit); if (OS.office) OS.office.save(`myo-listing-kit-${K.x.id}-${dayKey()}.docx`, OS.office.docx(kitBlocks(K), `Myo listing kit: ${K.x.name}`)); });
  OS.change('pt-w', (el) => { const d = read(); d.w = { ...weights(), [el.dataset.k]: Math.max(0, Math.min(50, +el.value || 0)) }; write(d); OS.render(); });
  OS.act('pt-reset', () => { const d = read(); delete d.w; write(d); OS.render(); });
  OS.act('pt-apply', (f) => {
    const E = f.elements, app = { co: E.co.value.trim(), web: E.web.value.trim(), type: E.type.value, tier: E.tier.value, offer: E.offer.value.trim(), proof: E.proof.value.trim(), regions: E.regions.value.trim() };
    if (!app.co) return; const d = read(); d.app = app; write(d);
    const text = `Partner application for Myo\n\nCompany: ${app.co}\nWebsite: ${app.web}\nPartner type: ${app.type}\nTier: ${app.tier}\nRegions: ${app.regions}\n\nWhat we would offer:\n${app.offer}\n\nEvidence, testing or licences:\n${app.proof}\n`;
    const to = inbox();
    if (to) { location.href = `mailto:${to}?subject=${encodeURIComponent(`Myo partner application: ${app.co}`)}&body=${encodeURIComponent(text)}`; return; }
    copy(text, 'Application copied: paste it into an email');
  });

  OS.partners = {
    KEY, read, LISTINGS, MARKETS, readiness, ranked, kit, kitText, kitBlocks, weights,
    summary() { const t = ranked()[0]; return { listingsTracked: LISTINGS.length, listingsReadyOnMyoSide: LISTINGS.filter((x) => readiness(x) === 1).length, proposedMarketplaces: MARKETS.length, topRanked: t ? t.x.name : null }; },
    status() { return [`${LISTINGS.length} listings · ${MARKETS.length} marketplaces`, 'muted']; }
  };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — LONGEVITY CONSULTING: Myo as a consulting tool for longevity clinics, programs and their operations ═══
   For the people who run a longevity clinic, a "deep health" diagnostic program, a concierge practice or a wellness
   operator. Six tabs:
   · Program audit  · tick what the program offers: 32 tests and assessments in six groups, plus the recovery services
                      Performance tech grades (js/techlab.js). Each gets an evidence grade, what it can and can't tell,
                      what it takes to run and a better-supported swap where the evidence is weak. Gaps: the guideline-
                      backed measures the program leaves out. Copy the audit or download it as a Word file (js/office.js).
   · Member journey · eight stages from enquiry to the 12-month re-test (who, a time target, what to write down, the risk
                      when it's skipped, the Myo pages that carry it) and 14 operating must-haves, as a checklist and a
                      Word playbook
   · Outcomes       · the measures that show a program works, and a cohort check: before and after values from a
                      de-identified CSV, mean change with a bootstrap 90% interval, the share who improved and the
                      caveats a reader needs (no comparison group, regression to the mean, drop-outs). Files that look
                      like they identify people are refused.
   · Claims check   · paste marketing copy; on-device rules flag disease, aging, early-detection, statistic, proof,
                      absolute, detox, testimonial, genetic, completeness and knocking-standard-care claims, with why and
                      safer wording (FTC Health Products Compliance Guidance). Not legal advice.
   · Economics      · price, test and staff costs, payment fees, membership and retention → contribution per member,
                      margin, break-even and 12-month value. Arithmetic, not financial advice.
   · Work with Myo  · what Myo offers longevity companies (available, ready to pilot, in design), what it won't do, and
                      a request that is copied (or emailed once an inbox is set in js/config.js)
   No company is named, endorsed or partnered with. Nothing is sent anywhere: ticks, inputs and the request draft stay on
   this device (localStorage "myo-consult"); pasted copy and cohort files are read in memory and never saved. Web only. */
(function () {
  'use strict';
  const { esc, icon, pill, dayKey } = OS;
  const KEY = 'myo-consult';
  const C = { tab: 'audit', grp: 'all', claims: '', found: null, cohort: null, cohortErr: '', flash: null, reqText: '' };
  const read = () => { try { const j = JSON.parse(localStorage.getItem(KEY) || 'null'); return j && typeof j === 'object' ? j : {}; } catch { return {}; } };
  const write = (d) => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* private mode: lasts for this visit */ } };
  const data = () => {
    const d = read();
    d.name = typeof d.name === 'string' ? d.name.slice(0, 80) : '';
    d.picks = Array.isArray(d.picks) ? d.picks.filter((k) => typeof k === 'string') : [];
    d.ops = d.ops && typeof d.ops === 'object' ? d.ops : {};
    d.money = d.money && typeof d.money === 'object' ? d.money : {};
    d.req = d.req && typeof d.req === 'object' ? d.req : {};
    return d;
  };
  const pm = (id) => `https://pubmed.ncbi.nlm.nih.gov/${id}/`;
  const inbox = () => { const a = String((window.MYO_CONFIG || {}).feedbackEmail || '').trim(); return /^[^\s@<>"]+@[^\s@<>"]+\.[a-z]{2,}$/i.test(a) ? a : ''; };
  const linkBtn = (r, label) => (OS.views[r] ? `<a class="btn ghost sm" href="#${r}">${icon(OS.views[r].icon, 14)} ${esc(label || OS.views[r].title)}</a>` : '');
  const linkTxt = (r, label) => (OS.views[r] ? `<a href="#${r}">${esc(label || OS.views[r].title)}</a>` : esc(label || r));
  async function copy(text, ok) { try { await navigator.clipboard.writeText(text); OS.toast(ok); return true; } catch { OS.toast('Couldn’t copy here. Select the text and copy it yourself.'); return false; } }
  const USPSTF_AB = 'https://www.uspreventiveservicestaskforce.org/uspstf/recommendation-topics/uspstf-a-and-b-recommendations';
  const FTC_HEALTH = 'https://www.ftc.gov/business-guidance/resources/health-products-compliance-guidance';
  const FTC_HBNR = 'https://www.ftc.gov/legal-library/browse/rules/health-breach-notification-rule';
  const CLIA = 'https://www.cms.gov/medicare/quality/clinical-laboratory-improvement-amendments';

  /* ── tests and assessments a longevity program may offer; generic names only ── */
  const TG = { A: ['good', 'Guideline-backed'], B: ['good', 'Useful in context'], C: ['warn', 'Research grade'], D: ['muted', 'Not supported'] };
  const SG = { A: ['good', 'Strong evidence'], B: ['good', 'Good evidence'], C: ['warn', 'Limited evidence'], D: ['muted', 'Not supported'] };
  const GROUPS = [['core', 'Core measures'], ['risk', 'Risk refiners'], ['function', 'Function and fitness'], ['imaging', 'Imaging'], ['genes', 'Genes and aging clocks'], ['weak', 'Often sold, weakly supported'], ['services', 'Services and treatments']];
  const FLAG = { order: 'Clinician order', lab: 'Certified lab', consent: 'Separate consent and counselling', rad: 'Radiation', find: 'Incidental findings are common', staff: 'Trained staff and equipment' };
  const ARNETT = ['Arnett 2019, ACC/AHA primary prevention guideline', '30879355'];
  const PEARSON = ['Pearson 2003, AHA/CDC statement on inflammation markers', '12551878'];
  const ACMT = ['ACMT 2017, against post-chelator challenge urine testing', '28726084'];
  const ACMG = ['ACMG 2016, direct-to-consumer genetic testing', '26681314'];
  const TESTS = [
    { k: 'apob', g: 'core', n: 'ApoB (or non-HDL cholesterol)', grade: 'A', tells: 'Counts the particles that carry cholesterol into artery walls: the best single blood measure of artery risk from blood fats.', limits: 'One value is a snapshot; repeat after a change in diet or medicine to see its effect. Non-HDL cholesterol from a standard panel is a free stand-in.', ops: 'Any certified lab; no fasting needed.', needs: ['order', 'lab'], src: [['Sniderman 2019, ApoB particles and cardiovascular disease', '31642874']] },
    { k: 'lipids', g: 'core', n: 'Standard lipid panel', grade: 'A', tells: 'LDL, HDL and triglycerides: the inputs for guideline heart-risk calculators.', limits: 'LDL can mislead when triglycerides are high; ApoB or non-HDL cholesterol fixes that.', ops: 'Any certified lab.', needs: ['order', 'lab'], src: [ARNETT] },
    { k: 'a1c', g: 'core', n: 'HbA1c or fasting glucose', grade: 'A', tells: 'Finds prediabetes and diabetes. The US Preventive Services Task Force recommends screening adults 35 to 70 with overweight or obesity.', limits: 'HbA1c reads wrong with anaemia, some haemoglobin variants and recent blood loss or transfusion.', ops: 'Any certified lab.', needs: ['order', 'lab'], src: [['USPSTF 2021, prediabetes and type 2 diabetes screening', '34427594']] },
    { k: 'bp', g: 'core', n: 'Blood pressure, measured properly', grade: 'A', tells: 'The biggest changeable risk for stroke and heart attack.', limits: 'One clinic reading misleads. Use the average of repeated seated readings, or a week of home readings with a validated upper-arm cuff.', ops: 'Validated cuffs in the right sizes and a written measuring routine.', needs: ['staff'], src: [ARNETT], go: 'heart' },
    { k: 'kidney', g: 'core', n: 'Kidney check: eGFR and urine albumin', grade: 'A', tells: 'Finds early kidney disease, which raises heart risk and changes medicine doses.', limits: 'Creatinine-based eGFR shifts with muscle mass; cystatin C helps in very muscular or frail people.', ops: 'Blood and urine tests at a certified lab.', needs: ['order', 'lab'], src: [['KDIGO 2024, chronic kidney disease guideline', '38490803']], go: 'kidneys' },
    { k: 'cancer', g: 'core', n: 'Guideline cancer screening, by age', grade: 'A', tells: 'Bowel, breast, cervical and (for heavy smokers) lung screening, plus a prostate discussion, on the US Preventive Services Task Force schedule.', limits: 'Usually done through the member’s own doctor or insurer; the program’s job is to check it’s up to date and refer.', ops: 'A screening checklist at intake and referral paths.', needs: [], links: [['USPSTF A and B recommendations', USPSTF_AB]], go: 'cancer' },
    { k: 'lpa', g: 'risk', n: 'Lipoprotein(a), once', grade: 'A', tells: 'An inherited particle that raises heart attack, stroke and aortic valve risk. Most people need one test in a lifetime.', limits: 'Diet and exercise barely change it. A high value means every other risk factor needs tighter control, and relatives may want testing.', ops: 'Certified lab; report in nmol/L where possible.', needs: ['order', 'lab'], src: [['Kronenberg 2022, EAS consensus on lipoprotein(a)', '36036785']] },
    { k: 'crp', g: 'risk', n: 'hs-CRP', grade: 'B', tells: 'A general inflammation marker that can tip a borderline heart-risk estimate.', limits: 'Rises for days after a cold, an injury or hard training and points to no disease in particular. Repeat a high value at least two weeks after any illness. It isn’t a test of “cellular inflammation”.', ops: 'Certified lab.', needs: ['order', 'lab'], src: [PEARSON] },
    { k: 'cac', g: 'risk', n: 'Coronary artery calcium score', grade: 'B', tells: 'A low-dose heart CT that shows calcified plaque. Guidelines use it when the prevention decision is unclear, mainly from 40 to 75.', limits: 'A small radiation dose. A zero score doesn’t rule out soft plaque, and it adds little for people already at high risk.', ops: 'Clinician order, an imaging centre and a plan for findings elsewhere in the image.', needs: ['order', 'rad', 'find'], src: [ARNETT] },
    { k: 'vitd', g: 'risk', n: 'Vitamin D level', grade: 'B', tells: 'Useful when there’s a reason: little sun, some gut, kidney or bone conditions, or some medicines.', limits: 'The Task Force found too little evidence to test adults without symptoms or risk factors (2021).', ops: 'Certified lab.', needs: ['order', 'lab'], src: [['USPSTF 2021, vitamin D deficiency screening', '33847711']] },
    { k: 'metals', g: 'risk', n: 'Blood lead or urine metals after a real exposure', grade: 'B', tells: 'Measures exposure when there’s a reason: work, old paint or pipes, some imported products, or symptoms.', limits: 'Unprovoked samples, read against the lab’s ranges. Not a routine screen for people without an exposure.', ops: 'Clinician order, a certified lab, and a toxicologist for high results.', needs: ['order', 'lab'], src: [ACMT] },
    { k: 'homocys', g: 'risk', n: 'Homocysteine', grade: 'C', tells: 'An amino acid linked with heart and brain risk in population studies.', limits: 'Lowering it in trials did not prevent heart attacks or deaths, and any effect on stroke was small. Treat it as context, not a target.', ops: 'Certified lab.', needs: ['order', 'lab'], src: [['Martí-Carvajal 2017, Cochrane review of homocysteine lowering', '28816346']], swap: ['apob', 'bp'] },
    { k: 'fitness', g: 'function', n: 'Cardiorespiratory fitness (VO2max)', grade: 'B', tells: 'One of the strongest predictors of how long people live. A treadmill or bike test measures it; a validated walk test estimates it.', limits: 'Maximal tests need trained staff and a heart-symptom screen first. Watch estimates are rougher; use one method for re-tests.', ops: 'Trained staff, equipment and an emergency plan for maximal tests.', needs: ['staff'], src: [['Mandsager 2018, fitness and long-term mortality', '30646252']], go: 'bodycheck' },
    { k: 'grip', g: 'function', n: 'Grip strength', grade: 'B', tells: 'A 2-minute test with a hand dynamometer. In about 140,000 adults in 17 countries it predicted death better than systolic blood pressure did.', limits: 'Use the same device and protocol each time, and compare with age and sex norms.', ops: 'A calibrated dynamometer.', needs: ['staff'], src: [['Leong 2015, grip strength in the PURE study', '25982160']], go: 'bodycheck' },
    { k: 'gait', g: 'function', n: 'Walking speed and chair stands', grade: 'B', tells: 'Walking speed over a short distance predicts survival in older adults; timed chair stands show leg strength.', limits: 'Most informative from about 65.', ops: 'A marked walkway, a chair and a stopwatch.', needs: [], src: [['Studenski 2011, gait speed and survival', '21205966']], go: 'bodycheck' },
    { k: 'dexa', g: 'function', n: 'DEXA: bone density and body composition', grade: 'B', tells: 'Bone density screening for women 65 and older and younger women after menopause at higher risk; also lean and fat mass to track training.', limits: 'The Task Force found too little evidence to screen men (2025). Body-composition numbers differ between machines, so re-test on the same one; bioimpedance scales are rougher still.', ops: 'Clinician order; a small radiation dose.', needs: ['order', 'rad'], src: [['USPSTF 2025, osteoporosis screening', '39808425']], go: 'bodycomp' },
    { k: 'sleep', g: 'function', n: 'Sleep check and apnea screening', grade: 'B', tells: 'Sleep questions at intake, and a sleep study when there’s loud snoring, pauses in breathing or daytime sleepiness.', limits: 'The Task Force found too little evidence to screen adults without symptoms for sleep apnea (2022).', ops: 'A questionnaire at intake and referral for sleep studies.', needs: [], src: [['USPSTF 2022, obstructive sleep apnea screening', '36378202']], go: 'sleep' },
    { k: 'cgm', g: 'function', n: 'Continuous glucose monitor without diabetes', grade: 'C', tells: 'Shows how glucose moves after meals, sleep and exercise, which some people find motivating.', limits: 'Normal patterns in healthy people were described only recently, rises after meals are normal, and no trial shows people without diabetes end up healthier by wearing one.', ops: 'Sensor supply and someone to explain the traces.', needs: [], src: [['Shah 2019, glucose monitor profiles in healthy adults', '31127824']], swap: ['a1c'] },
    { k: 'wbmri', g: 'imaging', n: 'Whole-body MRI screening', grade: 'C', tells: 'A head-to-toe scan without radiation that can find some tumours and aneurysms.', limits: 'Most people get an incidental finding, many lead to more tests, and no study shows it helps healthy people live longer. The American College of Radiology finds too little evidence to recommend it for people without symptoms, risk factors or family history (2023).', ops: 'A radiologist’s report, a findings policy agreed before the scan, and referral paths.', needs: ['order', 'find'], src: [['Kwee 2019, whole-body MRI for preventive health', '30932247'], ['Gibson 2018, incidental findings on whole-body MRI', '30467245']], links: [['ACR statement on screening total body MRI, 2023', 'https://www.acr.org/News-and-Publications/Media-Center/2023/ACR-Statement-on-Screening-Total-Body-MRI']], swap: ['cancer'], go: 'wbscan' },
    { k: 'wbct', g: 'imaging', n: 'Whole-body CT screening', grade: 'D', tells: 'A CT of the chest, abdomen and pelvis for people without symptoms.', limits: 'The FDA knows of no scientific evidence that it does more good than harm for people without symptoms, and the radiation dose is far higher than an X-ray.', ops: 'Not recommended.', needs: ['rad', 'find'], src: [['Brenner 2004, radiation risks of full-body CT screening', '15273333']], links: [['FDA: full-body CT scans, what you need to know', 'https://www.fda.gov/radiation-emitting-products/medical-x-ray-imaging/full-body-ct-scans-what-you-need-know']], swap: ['cancer', 'cac'] },
    { k: 'carotid', g: 'imaging', n: 'Carotid artery ultrasound screening', grade: 'D', tells: 'An ultrasound of the neck arteries in people without symptoms.', limits: 'The Task Force recommends against it (2021): false positives lead to procedures that can cause strokes, heart attacks and death.', ops: 'Not recommended.', needs: ['find'], src: [['USPSTF 2021, asymptomatic carotid stenosis screening', '33528542']], swap: ['bp', 'apob'] },
    { k: 'clingen', g: 'genes', n: 'Clinical genetic testing with counselling', grade: 'B', tells: 'Targeted tests when family history or results point to an inherited condition, such as familial hypercholesterolaemia or inherited cancer risk.', limits: 'Needs counselling before and after, and a plan for what each result changes, including for relatives.', ops: 'A genetic counsellor or trained clinician and separate written consent.', needs: ['order', 'consent'], src: [ACMG] },
    { k: 'snp', g: 'genes', n: 'Consumer DNA panels for longevity, metabolism or “detox” genes', grade: 'C', tells: 'Reports common gene variants linked to traits in population studies.', limits: 'Each common variant shifts risk only a little; plans built on them haven’t been shown to work better, and results can falsely reassure or alarm. APOE results need counselling.', ops: 'Separate consent; a plan for results members didn’t expect.', needs: ['consent'], src: [ACMG], swap: ['clingen'], go: 'dna' },
    { k: 'clock', g: 'genes', n: 'Epigenetic “biological age” clocks', grade: 'C', tells: 'Estimate biological age from chemical tags on DNA.', limits: 'Results can move by years between repeat samples from the same person, and no clock is validated to show that an intervention worked for one person.', ops: 'Label results as research grade.', needs: [], src: [['Higgins-Chen 2022, reliability of epigenetic clocks', '36277076'], ['Moqri 2023, biomarkers of aging for longevity interventions', '37657418']], swap: ['apob', 'a1c', 'bp', 'fitness', 'grip'] },
    { k: 'telomere', g: 'genes', n: 'Telomere length tests', grade: 'D', tells: 'Measure the protective caps on the ends of chromosomes.', limits: 'Length varies widely between people of the same age and between labs; it isn’t a reliable measure of one person’s aging.', ops: 'Not recommended for individual decisions.', needs: [], src: [['Mather 2011, is telomere length a biomarker of aging?', '21030466']], swap: ['fitness', 'grip'] },
    { k: 'mced', g: 'genes', n: 'Multi-cancer blood tests', grade: 'C', tells: 'Look for signals from many cancers in one blood draw.', limits: 'None is FDA-approved yet: an FDA advisory panel backed the first in September 2026 and the decision is pending. They aren’t in US screening guidelines, they miss many cancers, especially early ones, and a positive result often isn’t cancer. Whether they lower cancer deaths is still being tested. They don’t replace guideline screening.', ops: 'Clinician order and an imaging pathway for positive results.', needs: ['order', 'find'], links: [['FDA advisory committee meeting, 23 September 2026', 'https://www.fda.gov/advisory-committees/advisory-committee-calendar/september-23-2026-molecular-and-clinical-genetics-panel-medical-devices-advisory-committee-meeting']], swap: ['cancer'], go: 'cancer' },
    { k: 'skinscan', g: 'weak', n: 'Handheld skin scanners for minerals and heavy metals', grade: 'D', tells: 'A light sensor held to the palm that reports mineral and metal levels in tissue.', limits: 'No peer-reviewed study we could find shows these readings agree with blood or urine tests. A real exposure needs blood or urine testing ordered by a clinician.', ops: 'Not recommended.', needs: [], src: [], swap: ['metals'] },
    { k: 'hair', g: 'weak', n: 'Hair mineral analysis', grade: 'D', tells: 'Measures minerals and metals in a hair sample.', limits: 'Split samples of the same hair sent to different labs came back with different results and different advice.', ops: 'Not recommended.', needs: [], src: [['Seidel 2001, commercial hair mineral analysis', '11150111']], swap: ['metals'] },
    { k: 'provoked', g: 'weak', n: 'Provoked urine metal tests (after a chelating drug)', grade: 'D', tells: 'Collects urine after a drug that pulls metals out of the body.', limits: 'Chelating drugs raise metal levels in anyone’s urine, so the result can’t be read against normal ranges. The American College of Medical Toxicology recommends against it.', ops: 'Not recommended.', needs: [], src: [ACMT], swap: ['metals'] },
    { k: 'oxstress', g: 'weak', n: 'Oxidative stress and “free radical” tests', grade: 'C', tells: 'Blood, urine or saliva markers of oxidative damage.', limits: 'The better markers are research tools without agreed clinical cut-offs, and quick strip tests aren’t validated. A result rarely changes what anyone should do.', ops: 'Label results as research grade.', needs: [], src: [['Frijhoff 2015, clinical relevance of oxidative stress biomarkers', '26415143']], swap: ['crp'] },
    { k: 'inflam', g: 'weak', n: '“Cellular inflammation” panels', grade: 'C', tells: 'Cytokine panels and inflammation scores beyond hs-CRP.', limits: 'Useful in research and some diseases; in healthy people there are no agreed cut-offs or proven actions. hs-CRP is the inflammation marker with guidance.', ops: 'Label results as research grade.', needs: ['order', 'lab'], src: [PEARSON], swap: ['crp'] },
    { k: 'igg', g: 'weak', n: 'Food sensitivity (IgG) panels', grade: 'D', tells: 'Measures IgG antibodies to dozens of foods.', limits: 'IgG to a food shows that someone eats it, not that they react to it. European allergy experts advise against these tests, and they lead to needless diets.', ops: 'Not recommended.', needs: [], src: [['Stapel 2008, EAACI report on IgG4 food testing', '18489614']], swapText: 'A food and symptom diary reviewed by a clinician, and allergy testing only when there are allergic reactions.' }
  ];
  const byT = (k) => TESTS.find((t) => t.k === k);
  const services = () => (OS.techlab && Array.isArray(OS.techlab.TECH) ? OS.techlab.TECH : []);
  const byS = (k) => services().find((t) => t.k === k);
  // the guideline-backed core every program should cover; [key, satisfied by, why it matters]
  const CORE = [['apob', ['apob', 'lipids'], 'Blood fats drive artery disease, the most common cause of death.'], ['lpa', ['lpa'], 'One test in a lifetime finds an inherited risk that nothing else shows.'],
    ['a1c', ['a1c'], 'Prediabetes is common and usually silent.'], ['bp', ['bp'], 'The biggest changeable risk for stroke and heart attack.'], ['kidney', ['kidney'], 'Early kidney disease is silent and changes heart risk and medicine doses.'],
    ['fitness', ['fitness'], 'Fitness predicts lifespan strongly and responds to training.'], ['grip', ['grip', 'gait'], 'Strength and walking speed track healthy aging and fall risk.'], ['cancer', ['cancer'], 'Guideline screening is the cancer step with proven benefit.']];

  function audit(d) {
    const T = [], S = [];
    d.picks.forEach((p) => { const [kind, k] = p.split(':'); if (kind === 't' && byT(k)) T.push(byT(k)); if (kind === 's' && byS(k)) S.push(byS(k)); });
    const has = new Set(T.map((t) => t.k));
    const gaps = CORE.filter(([, by]) => !by.some((k) => has.has(k))).map(([k, , why]) => ({ t: byT(k), why }));
    const all = [...T.map((t) => ({ kind: 't', x: t, grade: t.grade })), ...S.map((t) => ({ kind: 's', x: t, grade: t.grade }))];
    const by = (gs) => all.filter((i) => gs.includes(i.grade));
    const flags = {}; T.forEach((t) => (t.needs || []).forEach((f) => { flags[f] = (flags[f] || 0) + 1; }));
    const strong = by(['A', 'B']).length;
    return { T, S, all, gaps, keep: by(['A', 'B']), label: by(['C']), rethink: by(['D']), flags, mix: all.length ? Math.round((strong / all.length) * 100) : null };
  }
  const gradeOf = (i) => (i.kind === 't' ? TG : SG)[i.grade];
  const swapOf = (t) => (t.swapText ? t.swapText : (t.swap || []).map((k) => byT(k)).filter(Boolean).map((x) => x.n).join('; '));
  const srcHtml = (t) => {
    const a = (t.src || []).map(([l, id]) => `<li><a href="${pm(id)}" target="_blank" rel="noopener">${esc(l)}</a></li>`), b = (t.links || []).map(([l, u]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(l)}</a></li>`);
    return a.length + b.length ? `<ul class="lc-src small">${a.join('')}${b.join('')}</ul>` : '<p class="small muted">No published validation found to cite.</p>';
  };
  const testDetail = (t) => `<p class="small"><b>What it tells.</b> ${esc(t.tells)}</p><p class="small"><b>Limits.</b> ${esc(t.limits)}</p>
    <p class="small"><b>What it takes.</b> ${esc(t.ops)}${(t.needs || []).length ? ` <span class="muted">(${t.needs.map((f) => FLAG[f]).join(' · ')})</span>` : ''}</p>
    ${swapOf(t) ? `<p class="small"><b>Better-supported instead.</b> ${esc(swapOf(t))}</p>` : ''}${srcHtml(t)}${t.go && OS.views[t.go] ? `<div class="row">${linkBtn(t.go)}</div>` : ''}`;
  const svcDetail = (t) => `<p class="small">${esc(t.does)}</p><p class="small"><b>Dose.</b> ${esc(t.dose)}</p>${(t.src || []).length ? `<ul class="lc-src small">${t.src.map(([l, id]) => `<li><a href="${pm(id)}" target="_blank" rel="noopener">${esc(l)}</a></li>`).join('')}</ul>` : ''}<div class="row">${linkBtn('techlab')}</div>`;
  const itemRow = (i) => `<li><details><summary><span>${esc(i.x.n)}</span>${pill(gradeOf(i)[0], gradeOf(i)[1])}</summary>${i.kind === 't' ? testDetail(i.x) : svcDetail(i.x)}</details></li>`;

  /* ── tab: program audit ── */
  function auditTab() {
    const d = data(), A = audit(d), on = new Set(d.picks), svc = services();
    const groups = GROUPS.filter(([g]) => g !== 'services' || svc.length);
    const opts = (g) => (g === 'services' ? svc.map((t) => ['s:' + t.k, t.n, SG[t.grade]]) : TESTS.filter((t) => t.g === g).map((t) => ['t:' + t.k, t.n, TG[t.grade]]));
    const picker = `<section class="card"><div class="card-h"><h2>What does the program offer?</h2><span class="small muted">${d.picks.length} ticked</span></div>
      <label class="lc-name">Program name (optional)<input type="text" maxlength="80" value="${esc(d.name)}" placeholder="For example, Deep check-up" data-change="lc-name"></label>
      ${groups.map(([g, label]) => `<fieldset class="lc-fs"><legend>${esc(label)}</legend><div class="tl-opts">${opts(g).map(([k, n]) => `<label class="tl-opt"><input type="checkbox" data-change="lc-pick" data-k="${k}"${on.has(k) ? ' checked' : ''}> ${esc(n)}</label>`).join('')}</div></fieldset>`).join('')}
      <div class="row"><button class="btn ghost sm" data-act="lc-example">Tick a typical deep-health program</button>${d.picks.length ? '<button class="btn ghost sm" data-act="lc-clear">Clear ticks</button>' : ''}</div>
      <p class="fine">Ticks stay on this device. Service grades come from Performance tech.</p></section>`;
    if (!A.all.length) return `${picker}${guide()}`;
    const fl = Object.entries(A.flags).sort((a, b) => b[1] - a[1]);
    const out = `<section class="card lc-audit"><div class="card-h"><h2>Audit${d.name ? `: ${esc(d.name)}` : ''}</h2>${pill(A.mix >= 70 ? 'good' : A.mix >= 40 ? 'warn' : 'muted', `${A.mix}% well supported`)}</div>
      <div class="lc-kpis"><div><b class="num">${A.keep.length}</b><span class="small muted">Keep</span></div><div><b class="num">${A.label.length}</b><span class="small muted">Label as research</span></div><div><b class="num">${A.rethink.length}</b><span class="small muted">Rethink</span></div><div><b class="num">${A.gaps.length}</b><span class="small muted">Missing core</span></div></div>
      ${A.gaps.length ? `<h3 class="lc-h3">Missing guideline-backed measures</h3><ul class="lc-gaps">${A.gaps.map((g) => `<li><b>${esc(g.t.n)}</b> <span class="small muted">${esc(g.why)}</span></li>`).join('')}</ul>` : '<p class="small">Every core measure is covered.</p>'}
      ${A.rethink.length ? `<h3 class="lc-h3">Rethink: not supported</h3><p class="small muted">Drop these or replace them. If you keep one, don’t make claims from it.</p><ul class="lc-items">${A.rethink.map(itemRow).join('')}</ul>` : ''}
      ${A.label.length ? `<h3 class="lc-h3">Label as research grade</h3><p class="small muted">Fine to offer if members are told plainly what the result can’t show, and nothing is sold on its strength.</p><ul class="lc-items">${A.label.map(itemRow).join('')}</ul>` : ''}
      ${A.keep.length ? `<h3 class="lc-h3">Keep</h3><ul class="lc-items">${A.keep.map(itemRow).join('')}</ul>` : ''}
      ${fl.length ? `<h3 class="lc-h3">What the tests need to run</h3><ul class="lc-flags small">${fl.map(([f, n]) => `<li>${esc(FLAG[f])} <span class="muted">· ${n} test${n === 1 ? '' : 's'}</span></li>`).join('')}</ul>` : ''}
      <div class="row"><button class="btn sm" data-act="lc-audit-word">${icon('download', 14)} Download as Word</button><button class="btn ghost sm" data-act="lc-audit-copy">Copy as text</button></div>
      <p class="fine">Grades describe published evidence for adults without symptoms; a test can still be right for one person with a reason. This isn’t legal or medical advice.</p></section>`;
    return `${picker}${out}${guide()}`;
  }
  function guide() {
    const g = GROUPS.some(([k]) => k === C.grp) ? C.grp : 'all', list = TESTS.filter((t) => g === 'all' || t.g === g);
    return `<details class="card lc-guide"${C.grp !== 'all' ? ' open' : ''}><summary><h2>Browse all ${TESTS.length} tests and assessments</h2></summary>
      <div class="row tl-filter" role="group" aria-label="Filter tests">${[['all', 'All'], ...GROUPS.filter(([k]) => k !== 'services')].map(([k, l]) => `<button class="btn ghost sm" aria-pressed="${g === k}" data-act="lc-grp" data-g="${k}">${esc(l)}</button>`).join('')}</div>
      <div class="tl-grid">${list.map((t) => `<section class="card tl-card"><div class="card-h"><h3>${esc(t.n)}</h3>${pill(TG[t.grade][0], TG[t.grade][1])}</div>${testDetail(t)}</section>`).join('')}</div></details>`;
  }
  function auditPlain(d, A) {
    const L = [`Program audit${d.name ? `: ${d.name}` : ''}`, `Made with Myo ${OS.VERSION || ''} on ${dayKey()}. Grades describe published evidence for adults without symptoms. Not legal or medical advice.`, '', `${A.mix}% of ${A.all.length} items well supported (guideline-backed, useful in context, or strong or good evidence).`, ''];
    if (A.gaps.length) { L.push('Missing guideline-backed measures:'); A.gaps.forEach((g) => L.push(`- ${g.t.n}: ${g.why}`)); L.push(''); }
    const sec = (title, list) => { if (!list.length) return; L.push(title); list.forEach((i) => { L.push(`- ${i.x.n} (${gradeOf(i)[1]})`); if (i.kind === 't') { L.push(`  ${i.x.limits}`); if (swapOf(i.x)) L.push(`  Instead: ${swapOf(i.x)}`); } }); L.push(''); };
    sec('Rethink, not supported:', A.rethink); sec('Label as research grade:', A.label); sec('Keep:', A.keep);
    return L.join('\n');
  }
  function auditBlocks(d, A) {
    const row = (i) => [i.x.n, gradeOf(i)[1], i.kind === 't' ? i.x.limits : (i.x.does || '').split('. ')[0], i.kind === 't' ? (swapOf(i.x) || i.x.ops) : i.x.dose];
    const refs = []; A.T.forEach((t) => { (t.src || []).forEach(([l, id]) => refs.push(`${l}: ${pm(id)}`)); (t.links || []).forEach(([l, u]) => refs.push(`${l}: ${u}`)); });
    return [{ title: `Program audit${d.name ? `: ${d.name}` : ''}` }, { small: `Made with Myo ${OS.VERSION || ''} on ${dayKey()}. Grades describe published evidence for adults without symptoms; a test can still be right for one person with a reason. Not legal or medical advice.` },
      { h1: 'Summary' }, { table: { cols: [{ h: 'Measure', w: 3 }, { h: 'Count', w: 1 }], rows: [['Items audited', String(A.all.length)], ['Keep', String(A.keep.length)], ['Label as research grade', String(A.label.length)], ['Rethink', String(A.rethink.length)], ['Missing core measures', String(A.gaps.length)], ['Well supported', `${A.mix}%`]] } },
      { h1: 'Missing guideline-backed measures' }, ...(A.gaps.length ? A.gaps.map((g) => ({ bullet: `${g.t.n}: ${g.why}` })) : [{ p: 'Every core measure is covered.' }]),
      ...(A.rethink.length ? [{ h1: 'Rethink: not supported' }, { table: { cols: [{ h: 'Item', w: 2 }, { h: 'Grade', w: 1.2 }, { h: 'Why', w: 4 }, { h: 'Instead', w: 3 }], rows: A.rethink.map(row) } }] : []),
      ...(A.label.length ? [{ h1: 'Label as research grade' }, { table: { cols: [{ h: 'Item', w: 2 }, { h: 'Grade', w: 1.2 }, { h: 'Limits', w: 4 }, { h: 'Instead or what it takes', w: 3 }], rows: A.label.map(row) } }] : []),
      ...(A.keep.length ? [{ h1: 'Keep' }, { table: { cols: [{ h: 'Item', w: 2 }, { h: 'Grade', w: 1.2 }, { h: 'Limits', w: 4 }, { h: 'What it takes', w: 3 }], rows: A.keep.map(row) } }] : []),
      ...(refs.length ? [{ h1: 'Sources' }, ...[...new Set(refs)].map((r) => ({ bullet: r }))] : [])];
  }

  /* ── tab: member journey and operating must-haves ── */
  // [key, stage, who, target, write down, risk if skipped, Myo pages]
  const STAGES = [
    ['enquiry', 'Enquiry and eligibility', 'Coordinator', 'Reply within 1 working day', 'Goals, how they found you, and any symptoms that need care now rather than a program', 'People with chest pain, new weakness or other warning signs wait for a wellness slot instead of getting care.', ['emergency']],
    ['consent', 'Consent and intake', 'Coordinator and clinician', 'Before any test', 'Consent for each test (genetic tests separately), the incidental-findings policy, data use and sharing, price and refunds; history, medicines and family history', 'Members get results they didn’t agree to, and nobody can show what they were told.', ['record', 'meds']],
    ['consult', 'Clinician consult', 'Licensed clinician of record', 'Within 2 weeks of enquiry', 'History, exam, and for each test the decision its result could change', 'Tests get ordered because they’re in the package, not because they help this person.', ['doctor']],
    ['orders', 'Orders and collection', 'Clinician orders; certified lab collects', 'Results within 10 working days', 'Requisitions, the lab’s certificate, sample conditions (fasting, time of day)', 'Wrong samples, uncertified labs and results that can’t be compared later.', ['connect', 'office']],
    ['review', 'Results review', 'Clinician', 'Critical results by phone the same day; all results within 2 working days', 'Who reviewed, critical-result calls, incidental findings and referrals', 'A dangerous result sits in a portal. Myo doesn’t flag urgent values itself, so this step belongs to your clinician.', ['record', 'scorecard']],
    ['roadmap', 'Roadmap visit', 'Clinician and coach', 'Within 3 weeks of the first visit', '3 to 5 measurable goals, the date each is re-measured, what is guideline care and what is optional', 'Members get a long report and no plan they can follow.', ['optimize', 'compass']],
    ['follow', 'Follow-up', 'Coach, with a route to the clinician', 'At 30, 90 and 180 days', 'What was done, side effects, and questions passed to the clinician', 'Most change fades in the first three months without contact.', ['care', 'insights']],
    ['retest', 'Re-test and outcomes', 'Clinician and operations lead', 'At 12 months', 'Same tests, same lab, same conditions; change from the start; renewal decision', 'No one can say whether the program worked.', ['insights', 'adopt']]
  ];
  // [key, must-have, link]
  const MUSTS = [
    ['cor', 'A licensed clinician of record who orders tests and owns the results', null],
    ['lab', 'Tests run by certified labs (CLIA in the US)', CLIA],
    ['dtc', 'State rules on direct-to-consumer lab testing and telehealth checked for every state you serve', null],
    ['crit', 'A written critical-results procedure: who is called, how fast, and a back-up when they can’t be reached', null],
    ['incid', 'An incidental-findings policy members read before any scan or broad panel', null],
    ['gen', 'Genetic test consent and counselling, including what US law (GINA) doesn’t cover: life, disability and long-term-care insurance', null],
    ['priv', 'A privacy decision: if you bill insurance electronically you are likely a HIPAA covered entity; if not, the FTC Health Breach Notification Rule can still apply to health records and apps', FTC_HBNR],
    ['claims', 'Marketing claims reviewed against the FTC’s Health Products Compliance Guidance before they go out', FTC_HEALTH],
    ['scope', 'Staff working within their licence: coaches coach, clinicians diagnose and prescribe', null],
    ['ae', 'An adverse-event and complaints log, reviewed every month', null],
    ['price', 'Clear prices, what’s included and a refund policy before payment', null],
    ['records', 'Records kept for as long as your state requires, and members can get a copy and an export', null],
    ['refer', 'Referral paths to primary care and specialists, and the member’s own doctor kept informed with consent', null],
    ['report', 'Outcomes measured the same way for every member and reported honestly, drop-outs included', null]
  ];
  function journeyTab() {
    const d = data(), st = STAGES.filter(([k]) => d.ops['st:' + k]).length, mu = MUSTS.filter(([k]) => d.ops['m:' + k]).length;
    return `<section class="card"><div class="card-h"><h2>Member journey</h2>${pill(st === STAGES.length ? 'good' : 'muted', `${st} of ${STAGES.length} in place`)}</div>
      <p class="small">The eight stages a longevity program runs, from first contact to the 12-month re-test. Tick the ones you already run this way.</p>
      <ol class="lc-stages">${STAGES.map(([k, n, who, tgt, rec, risk, go]) => `<li><div class="lc-st-h"><h3>${esc(n)}</h3><label class="lc-tick"><input type="checkbox" data-change="lc-op" data-k="st:${k}"${d.ops['st:' + k] ? ' checked' : ''}> We do this</label></div>
        <dl class="lc-dl small"><dt>Who</dt><dd>${esc(who)}</dd><dt>Target</dt><dd>${esc(tgt)}</dd><dt>Write down</dt><dd>${esc(rec)}</dd><dt>If skipped</dt><dd>${esc(risk)}</dd><dt>In Myo</dt><dd>${go.filter((r) => OS.views[r]).map((r) => linkTxt(r)).join(' · ') || '—'}</dd></dl></li>`).join('')}</ol></section>
      <section class="card"><div class="card-h"><h2>Operating must-haves</h2>${pill(mu === MUSTS.length ? 'good' : mu >= 10 ? 'warn' : 'muted', `${mu} of ${MUSTS.length}`)}</div>
      <ul class="tl-ask lc-musts">${MUSTS.map(([k, t, u]) => `<li><label><input type="checkbox" data-change="lc-op" data-k="m:${k}"${d.ops['m:' + k] ? ' checked' : ''}> <span>${esc(t)}${u ? ` <a href="${esc(u)}" target="_blank" rel="noopener" class="small">Official page</a>` : ''}</span></label></li>`).join('')}</ul>
      <div class="row"><button class="btn sm" data-act="lc-play-word">${icon('download', 14)} Download the playbook (Word)</button></div>
      <p class="fine">Time targets are suggestions to adapt. Rules differ by state and country; have a healthcare lawyer confirm yours.</p></section>`;
  }
  function playBlocks(d) {
    return [{ title: 'Member journey and operating must-haves' }, { small: `Made with Myo ${OS.VERSION || ''} on ${dayKey()}. Time targets are suggestions to adapt; rules differ by state and country. Not legal advice.` },
      { h1: 'Member journey' }, { table: { cols: [{ h: 'Stage', w: 2 }, { h: 'Who', w: 2 }, { h: 'Target', w: 2 }, { h: 'Write down', w: 3.5 }, { h: 'If skipped', w: 3 }, { h: 'In place', w: 1 }], rows: STAGES.map(([k, n, who, tgt, rec, risk]) => [n, who, tgt, rec, risk, d.ops['st:' + k] ? 'Yes' : 'Not yet']) } },
      { h1: 'Operating must-haves' }, ...MUSTS.map(([k, t, u]) => ({ bullet: `${d.ops['m:' + k] ? '[x]' : '[ ]'} ${t}${u ? ` (${u})` : ''}` }))];
  }

  /* ── tab: outcomes ── */
  const KPIS = [
    ['Operations', [['Days from enquiry to roadmap', '21 or fewer'], ['Members who tested and got a roadmap', '95% or more'], ['90-day follow-up attended', '80% or more'], ['12-month re-test done', '60% or more'], ['Critical results called within the target', 'Every one'], ['Complaints and adverse events', 'Logged and reviewed monthly, per 100 members']]],
    ['Health', [['ApoB or non-HDL cholesterol', 'Mean change, and the share at their clinician’s target'], ['HbA1c', 'Mean change; members moved out of the prediabetes range'], ['Systolic blood pressure', 'Mean change; the share under their target'], ['Waist', 'Mean change in cm'], ['Fitness (VO2max or a walk test)', 'Mean change, same method each time'], ['Grip strength', 'Mean change in kg'], ['Guideline cancer screening', 'The share up to date']]]
  ];
  // [key, names it can appear under, label, unit, better direction: -1 lower, 1 higher, 0 no direction]
  const MK = [['apob', ['apob', 'apo b', 'apolipoprotein b'], 'ApoB', 'mg/dL', -1], ['ldl', ['ldl', 'ldl-c', 'ldl cholesterol'], 'LDL cholesterol', 'mg/dL', -1], ['nonhdl', ['non-hdl', 'nonhdl', 'non hdl', 'non-hdl cholesterol'], 'Non-HDL cholesterol', 'mg/dL', -1],
    ['hdl', ['hdl', 'hdl-c', 'hdl cholesterol'], 'HDL cholesterol', 'mg/dL', 1], ['tg', ['tg', 'triglycerides', 'trig'], 'Triglycerides', 'mg/dL', -1], ['a1c', ['hba1c', 'a1c', 'hb a1c', 'haemoglobin a1c', 'hemoglobin a1c'], 'HbA1c', '%', -1],
    ['glucose', ['glucose', 'fasting glucose', 'fbg'], 'Fasting glucose', 'mg/dL', -1], ['sbp', ['sbp', 'systolic', 'systolic bp', 'sys'], 'Systolic blood pressure', 'mmHg', -1], ['dbp', ['dbp', 'diastolic', 'diastolic bp', 'dia'], 'Diastolic blood pressure', 'mmHg', -1],
    ['waist', ['waist', 'waist cm', 'waist circumference'], 'Waist', 'cm', -1], ['fat', ['body fat', 'fat %', 'bodyfat', 'body fat %'], 'Body fat', '%', -1], ['weight', ['weight', 'body weight'], 'Weight', '', 0], ['bmi', ['bmi'], 'BMI', '', 0],
    ['crp', ['crp', 'hs-crp', 'hscrp', 'hs crp'], 'hs-CRP', 'mg/L', -1], ['rhr', ['rhr', 'resting hr', 'resting heart rate'], 'Resting heart rate', 'bpm', -1], ['vo2', ['vo2', 'vo2max', 'vo2 max'], 'VO2max', 'mL/kg/min', 1],
    ['grip', ['grip', 'grip strength'], 'Grip strength', 'kg', 1], ['gait', ['gait', 'gait speed', 'walking speed'], 'Walking speed', 'm/s', 1], ['lpa', ['lpa', 'lp(a)', 'lipoprotein(a)'], 'Lp(a)', '', 0]];
  const mkOf = (raw) => { const s = String(raw || '').trim().toLowerCase().replace(/\s+/g, ' '); const m = MK.find((x) => x[1].includes(s)); return m ? { k: m[0], label: m[2], unit: m[3], dir: m[4] } : { k: 'x:' + s, label: String(raw).trim().slice(0, 40) || 'Unnamed', unit: '', dir: 0 }; };
  const BAD_COL = /name|e-?mail|phone|mobile|address|street|zip|post ?code|birth|\bdob\b|\bmrn\b|\bssn\b|social security|nhs number|passport|licen[cs]e/i;
  function parseCohort(text) {
    const rows = OS.office && OS.office.csvRows ? OS.office.csvRows(text) : String(text || '').split(/\r?\n/).map((l) => l.split(',').map((c) => c.trim())).filter((r) => r.some((c) => c));
    if (rows.length < 2) return { err: 'Myo needs a header row and at least one row of values.' };
    const head = rows[0].map((h) => String(h).trim()), low = head.map((h) => h.toLowerCase());
    const bad = head.find((h) => BAD_COL.test(h));
    if (bad) return { err: `This file has a column that could identify people (“${bad.slice(0, 40)}”). Remove it and try again: Myo only needs a code, the marker and the two values.` };
    if (rows.some((r) => r.some((c) => /@/.test(c)))) return { err: 'This file contains something that looks like an email address. Remove it and try again.' };
    const num = (v) => { const x = Number(String(v).replace(',', '.').replace(/[^0-9.+-]/g, '')); return v !== '' && v != null && Number.isFinite(x) ? x : null; };
    const out = {}, add = (mk, b, a) => { const m = mkOf(mk); const o = out[m.k] || (out[m.k] = { ...m, pairs: [], dropped: 0 }); if (b == null) return; if (a == null) o.dropped++; else o.pairs.push([b, a]); };
    const iM = low.findIndex((h) => /^(marker|test|measure|biomarker|analyte)$/.test(h)), iB = low.findIndex((h) => /^(before|baseline|pre|start|first)$/.test(h)), iA = low.findIndex((h) => /^(after|follow-?up|post|end|last|12 ?m(onths?)?)$/.test(h));
    if (iM >= 0 && iB >= 0 && iA >= 0) rows.slice(1).forEach((r) => add(r[iM], num(r[iB]), num(r[iA])));
    else {
      const pre = /^(.*?)[\s_-]*(before|baseline|pre|start)$/i, post = /^(.*?)[\s_-]*(after|follow-?up|post|end|12 ?m)$/i, pairs = [];
      head.forEach((h, i) => { const m = h.match(pre); if (!m) return; const j = head.findIndex((x) => { const n = x.match(post); return n && n[1].toLowerCase() === m[1].toLowerCase(); }); if (j >= 0) pairs.push([m[1], i, j]); });
      if (!pairs.length) return { err: 'Myo couldn’t find the columns. Use either “marker, before, after” (one row per member and marker) or pairs like “ApoB before, ApoB after”.' };
      rows.slice(1).forEach((r) => pairs.forEach(([mk, i, j]) => add(mk, num(r[i]), num(r[j]))));
    }
    const list = Object.values(out).filter((o) => o.pairs.length || o.dropped);
    if (!list.length) return { err: 'No numbers were found under before and after.' };
    return { list: list.map(stats), rows: rows.length - 1 };
  }
  function stats(o) {
    const n = o.pairs.length, mean = (a) => a.reduce((s, v) => s + v, 0) / (a.length || 1), diffs = o.pairs.map(([b, a]) => a - b);
    const r = { ...o, n, before: mean(o.pairs.map((p) => p[0])), after: mean(o.pairs.map((p) => p[1])), change: mean(diffs), ci: null, improved: null };
    if (n >= 2) { let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }, B = []; for (let i = 0; i < 2000; i++) { let s = 0; for (let j = 0; j < n; j++) s += diffs[Math.floor(rnd() * n)]; B.push(s / n); } B.sort((p, q) => p - q); r.ci = [B[100], B[1899]]; }
    if (o.dir) r.improved = diffs.filter((x) => x * o.dir > 0).length;
    const clear = r.ci && (r.ci[0] > 0 || r.ci[1] < 0);
    r.v = n < 10 ? ['muted', 'Too few to say'] : !clear ? ['muted', 'No clear change'] : !o.dir ? ['warn', 'Clear change'] : r.change * o.dir > 0 ? ['good', 'Clear improvement'] : ['bad', 'Clear worsening'];
    return r;
  }
  function exampleCsv() {
    let seed = 2026; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }, norm = () => Math.sqrt(-2 * Math.log(rnd() || 1e-9)) * Math.cos(2 * Math.PI * rnd());
    const M = [['ApoB', 108, 20, -8, 11, 0], ['HbA1c', 5.8, 0.4, -0.15, 0.25, 1], ['Systolic', 133, 12, -5, 9, 0], ['VO2max', 31, 6, 2, 3, 1], ['Grip', 34, 8, 1, 3, 0]], L = ['member,marker,before,after'];
    for (let i = 1; i <= 30; i++) M.forEach(([n, mu, sd, dm, dsd, dp]) => { const b = mu + sd * norm(), a = i > 26 ? '' : (b + dm + dsd * norm()).toFixed(dp); L.push(`M${String(i).padStart(3, '0')},${n},${b.toFixed(dp)},${a}`); });
    return L.join('\n');
  }
  const fmt = (x) => (Math.abs(x) >= 100 ? x.toFixed(0) : Math.abs(x) >= 10 ? x.toFixed(1) : x.toFixed(2));
  const sgn = (x) => (x > 0 ? '+' : x < 0 ? '−' : '') + fmt(Math.abs(x));
  function outcomesTab() {
    const R = C.cohort, dropped = R ? R.list.reduce((s, o) => s + o.dropped, 0) : 0;
    const table = R ? `<div class="tbl-wrap"><table class="tbl compact lc-tbl"><caption class="sr">Before and after by marker</caption><thead><tr><th scope="col">Marker</th><th scope="col" class="num">Members</th><th scope="col" class="num">Before</th><th scope="col" class="num">After</th><th scope="col" class="num">Change (90% interval)</th><th scope="col" class="num">Improved</th><th scope="col">Verdict</th></tr></thead>
      <tbody>${R.list.map((o) => `<tr><th scope="row">${esc(o.label)}${o.unit ? ` <span class="muted small">${esc(o.unit)}</span>` : ''}</th><td class="num">${o.n}</td><td class="num">${o.n ? fmt(o.before) : '—'}</td><td class="num">${o.n ? fmt(o.after) : '—'}</td>
        <td class="num">${o.n ? `${sgn(o.change)}${o.ci ? ` <span class="muted small">(${sgn(o.ci[0])} to ${sgn(o.ci[1])})</span>` : ''}` : '—'}</td><td class="num">${o.improved != null && o.n ? `${Math.round((o.improved / o.n) * 100)}%` : '—'}</td><td>${pill(o.v[0], o.v[1])}</td></tr>`).join('')}</tbody></table></div>
      <h3 class="lc-h3">Before you share these numbers</h3><ul class="lc-caveats small">
        <li><b>No comparison group.</b> A before-and-after change can’t show the program caused it. Seasons, other care and medicine changes move numbers too.</li>
        <li><b>Regression to the mean.</b> People often join when a number is at its worst, so part of any fall would have happened anyway. Measuring twice before starting, or comparing with members who waited, helps.</li>
        ${dropped ? `<li><b>Drop-outs.</b> ${dropped} value${dropped === 1 ? ' has' : 's have'} a before but no after. If those members left the program, the results above may look better than the truth.</li>` : ''}
        <li><b>Same method.</b> Re-test at the same lab, the same time of day and under the same conditions, or the change may be the method.</li></ul>
      <div class="row"><button class="btn ghost sm" data-act="lc-cohort-clear">Clear results</button></div>` : '';
    return `<section class="card"><div class="card-h"><h2>Measures that show a program works</h2></div>
      ${KPIS.map(([g, list]) => `<h3 class="lc-h3">${esc(g)}</h3><ul class="tl-mini lc-kpi">${list.map(([m, t]) => `<li><b>${esc(m)}</b><span class="small muted">${esc(t)}</span></li>`).join('')}</ul>`).join('')}
      <p class="fine">Targets are suggestions. Pick a few, measure them the same way for everyone, and report them with the drop-outs.</p></section>
      <section class="card"><div class="card-h"><h2>Check a cohort’s results</h2></div>
      <p class="small">Load a de-identified file of before and after values: either <code>member, marker, before, after</code> (one row each), or pairs of columns like <code>ApoB before, ApoB after</code>. The file is read on this device and never saved or sent. Files with names, emails, birth dates or record numbers are refused.</p>
      <div class="row"><label class="btn sm lc-file">${icon('upload', 14)} Choose a CSV file<input type="file" class="sr" accept=".csv,.tsv,.txt" data-change="lc-cohort-file"></label><button class="btn ghost sm" data-act="lc-cohort-example">Load a made-up example</button></div>
      ${C.cohortErr ? `<p class="lc-err small" role="alert">${esc(C.cohortErr)}</p>` : ''}
      ${R && R.example ? '<p class="small muted">Made-up example: 30 members, 4 of whom left before re-testing.</p>' : ''}
      ${table}</section>`;
  }

  /* ── tab: claims check ── */
  // [key, rule, label, why, try instead]
  const RULES = [
    ['disease', /\b(cure[sd]?|curing|treat(s|ed|ing)?|heal(s|ed|ing)?|prevent(s|ed|ing)?|reverse[sd]?|reversing|eliminat\w*)\b[^.!?]{0,60}\b(diabetes|cancers?|alzheimer'?s|dementia|heart disease|arthritis|depression|autoimmune|diseases?|illness(es)?)\b/gi, 'Disease claim', 'Saying a service treats, cures or prevents a disease needs strong evidence, usually well-run human trials, and can turn a test or product into a regulated medical one.', 'Describe what you measure and the support you give: “We measure blood sugar control and help you work on it with your doctor.”'],
    ['aging', /\b(revers\w*|turn(s|ing)? back|stop(s|ping)?|slow(s|ing)? down)\b[^.!?]{0,30}\b(aging|ageing|your (biological )?(age|clock))\b|\badd(s|ing)? (\d+ )?(healthy )?years\b|\blive longer\b/gi, 'Aging or lifespan claim', 'No test or program has been shown in trials to reverse aging or add years to a healthy person’s life.', '“Track markers linked to healthy aging, such as fitness, strength and blood pressure.”'],
    ['early', /\b\d+\s*\+?\s*years? (before|earlier)\b|\bbefore (you get sick|symptoms( appear)?|it'?s too late)\b|\bearly detection\b|\bdetect\w* (it |them |problems |disease )?(early|sooner|years)\b|\bcatch(es)? (it|disease|problems|issues) early\b|\bwaits? until you(’|')?re sick\b/gi, 'Early-detection claim', 'Promising to find disease early implies screening benefit. Most tests in longevity programs haven’t been shown to lower illness or death, and false positives cause harm.', '“Results are reviewed by our clinician, who explains what they mean and what they don’t.”'],
    ['stat', /\b\d{1,3}(\.\d+)?\s?%|\b\d+\s+(in|of|out of)\s+\d+\b|\+\s?\d[\d,.]*\s+[a-z]+/gi, 'Statistic', 'Every number needs a source a reader can check, and the source must say what you say, about people like your members.', 'Cite the study next to the number, or drop the number.'],
    ['proven', /\b(clinically|scientifically|medically) (proven|tested|validated)\b|\bdoctor[- ]recommended\b|\bFDA[- ](approved|cleared|registered)\b|\bevidence[- ]based\b/gi, 'Proof or approval claim', 'These words promise a level of evidence or regulatory status. They must be literally true for this exact test or service.', 'Name the evidence: “Recommended by the US Preventive Services Task Force for adults 45 to 75.”'],
    ['absolute', /\b(guarantee[sd]?|no side effects|completely safe|100\s?% safe|risk[- ]free|never fails|miracle|breakthrough|secret)\b/gi, 'Absolute promise', 'Absolute words promise results that no health service can guarantee.', 'Describe the usual range of results, including people who don’t improve.'],
    ['detox', /\b(detox\w*|toxins?|toxic load|heavy metals?|cleanse|chelat\w*|free radicals?)\b/gi, 'Detox or toxin claim', 'Claims about toxins and heavy metals need a validated blood or urine test and a real exposure; “detox” treatments for people without poisoning aren’t supported.', 'Offer exposure testing only when there’s a reason, ordered and read by a clinician.'],
    ['story', /\b(patients?|clients?|members?) (discover|found|report|say|lost|gained|reversed|feel)\w*\b|\btestimonials?\b|\b(\d[\d,.]*\+?|thousands of|hundreds of) (patients|clients|members)\b/gi, 'Testimonial or typical result', 'Stories and counts imply typical results. If most people don’t get that result, you must say what is typical.', '“Results vary. In our last 100 members, the median change in blood pressure was …”'],
    ['dna', /\b(DNA|genes?|genetic|genome|epigenetic)\b[^.!?]{0,60}\b(personali[sz]ed|tailored|optimi[sz]\w*|predispositions?|longevity)\b|\b(personali[sz]ed|tailored)\b[^.!?]{0,40}\b(DNA|genes?|genetic)\b/gi, 'Genetic personalisation claim', 'Common gene variants explain little of most traits, and plans built on them haven’t been shown to work better.', '“We look at family history and, when it’s indicated, clinical genetic tests with counselling.”'],
    ['disparage', /\b(conventional|traditional|regular|standard|mainstream|most) (medicine|doctors?|care|check-?ups?|tests?)\b[^.!?]{0,60}\b(waits?|fails?|miss(es)?|ignores?|too late|until you)\b/gi, 'Knocks standard care', 'Implying members can skip their own doctor or guideline screening can cause harm and draws regulators’ attention.', '“We work alongside your own doctor and keep them informed with your consent.”'],
    ['complete', /\b(complete|full|whole|entire) (picture|map|photo|view) of (your )?(biology|health|body)\b|\b\d{2,}\+? biomarkers\b|\bhundreds of (tests|markers|biomarkers)\b/gi, 'Completeness claim', 'More tests aren’t a fuller picture: each extra test adds false positives, and no panel covers all of biology.', '“A panel of tests chosen for your history and goals.”']
  ];
  const EXAMPLE_COPY = 'Conventional medicine waits until you’re sick. We measure first. Our complete picture of your biology covers 120 biomarkers and finds problems 10 years before symptoms. 9 out of 10 members feel more energy in 30 days. Our detox protocol clears heavy metals and free radicals, and your DNA-personalized plan can reverse your biological age. Clinically proven and 100% safe.';
  function checkClaims(text) {
    const t = String(text || '').slice(0, 20000), sents = []; let i = 0;
    t.split(/(?<=[.!?])\s+|\n+/).forEach((s) => { const at = t.indexOf(s, i); sents.push([at, at + s.length, s]); i = at + s.length; });
    const found = [];
    RULES.forEach(([k, re, label, why, alt]) => { re.lastIndex = 0; for (const m of t.matchAll(re)) { const s = sents.find(([a, b]) => m.index >= a && m.index < b) || [0, t.length, t]; found.push({ k, label, why, alt, hit: m[0], at: m.index, sent: s[2], off: m.index - s[0] }); } });
    found.sort((a, b) => a.at - b.at);
    const seen = new Set(); return found.filter((f) => { const key = f.k + '|' + f.at; if (seen.has(key)) return false; seen.add(key); return true; });
  }
  function claimsTab() {
    const F = C.found;
    const mark = (f) => `${esc(f.sent.slice(0, f.off))}<mark>${esc(f.hit)}</mark>${esc(f.sent.slice(f.off + f.hit.length))}`;
    const groups = F ? RULES.map(([k, , label]) => [k, label, F.filter((f) => f.k === k)]).filter((g) => g[2].length) : [];
    return `<form class="card" data-submit="lc-claims"><div class="card-h"><h2>Check marketing copy</h2></div>
      <label class="lc-claims-l">Paste a web page, ad, email or brochure text<textarea name="t" rows="7" maxlength="20000" placeholder="Paste your copy here">${esc(C.claims)}</textarea></label>
      <div class="row"><button class="btn sm">Check the copy</button><button type="button" class="btn ghost sm" data-act="lc-claims-example">Try a made-up example</button>${C.claims ? '<button type="button" class="btn ghost sm" data-act="lc-claims-clear">Clear</button>' : ''}</div>
      <p class="fine">Checked on this device and not saved. Rules follow the FTC’s <a href="${FTC_HEALTH}" target="_blank" rel="noopener">Health Products Compliance Guidance</a>. A clean result doesn’t mean the copy is compliant; this isn’t legal advice, so have a qualified reviewer sign off.</p></form>
      ${F ? `<section class="card"><div class="card-h"><h2>${F.length ? `${F.length} thing${F.length === 1 ? '' : 's'} to check` : 'Nothing flagged'}</h2>${pill(F.length ? 'warn' : 'good', F.length ? `${groups.length} kind${groups.length === 1 ? '' : 's'}` : 'Clean by these rules')}</div>
        ${groups.map(([k, label, list]) => `<div class="lc-claim"><h3 class="lc-h3">${esc(label)}</h3><p class="small">${esc(list[0].why)}</p>
          <ul class="lc-hits small">${list.map((f) => `<li>${mark(f)}</li>`).join('')}</ul><p class="small"><b>Try instead.</b> ${esc(list[0].alt)}</p></div>`).join('')}</section>` : ''}`;
  }

  /* ── tab: economics ── */
  const MONEY = [['price', 'Program price per member ($)', 0, 100000], ['months', 'Program length (months)', 0, 24], ['tests', 'Lab and test costs per member ($)', 0, 50000], ['clinH', 'Clinician hours per member', 0, 100], ['clinR', 'Clinician cost per hour ($)', 0, 2000],
    ['coachH', 'Coach hours per member', 0, 200], ['coachR', 'Coach cost per hour ($)', 0, 1000], ['fees', 'Payment fees (%)', 0, 20], ['myo', 'Myo cost per member a month ($)', 0, 1000], ['monthly', 'Membership after the program ($ a month)', 0, 10000],
    ['keep', 'Members who keep the membership each month (%)', 0, 100], ['fixed', 'Fixed costs a month ($)', 0, 10000000], ['newpm', 'New members a month', 0, 100000]];
  function econ(m) {
    const v = (k) => (Number.isFinite(+m[k]) ? +m[k] : 0), price = v('price'); if (!price) return null;
    const months = v('months') || 3, fee = v('fees') / 100, direct = v('tests') + v('clinH') * v('clinR') + v('coachH') * v('coachR') + price * fee + v('myo') * months;
    const contrib = price - direct, mc = v('monthly') * (1 - fee) - v('myo'), r = Math.min(1, v('keep') / 100), rest = Math.max(0, 12 - months);
    const expMonths = v('monthly') ? (r >= 1 ? rest : (r * (1 - r ** rest)) / (1 - r)) : 0;
    const year = contrib + mc * expMonths, fixed = v('fixed'), newpm = v('newpm');
    return { direct, contrib, margin: contrib / price, mc, expMonths, year, breakeven: fixed && contrib > 0 ? Math.ceil(fixed / contrib) : null, monthly: newpm ? newpm * contrib - fixed : null, fixed, newpm };
  }
  const usd = (x) => `${x < 0 ? '−' : ''}$${Math.abs(x).toLocaleString('en-US', { maximumFractionDigits: 0 })}`;
  function moneyTab() {
    const d = data(), E = econ(d.money);
    return `<section class="card"><div class="card-h"><h2>Program economics</h2></div>
      <div class="tl-form">${MONEY.map(([k, l, lo, hi]) => `<label>${esc(l)}<input type="number" min="${lo}" max="${hi}" step="any" inputmode="decimal" value="${d.money[k] != null ? esc(String(d.money[k])) : ''}" data-change="lc-money" data-k="${k}"></label>`).join('')}</div>
      <p class="fine">Myo has no price for organizations yet; leave its line blank or enter a figure to test. Program length defaults to 3 months.</p></section>
      <section class="card"><div class="card-h"><h2>Per member</h2></div>
      ${E ? `<div class="lc-kpis"><div><b class="num">${usd(E.direct)}</b><span class="small muted">Direct cost</span></div><div><b class="num">${usd(E.contrib)}</b><span class="small muted">Contribution</span></div><div><b class="num">${Math.round(E.margin * 100)}%</b><span class="small muted">Margin</span></div><div><b class="num">${usd(E.year)}</b><span class="small muted">12-month value</span></div></div>
        <ul class="tl-mini small">${E.mc && E.expMonths ? `<li><b>Membership</b><span class="muted">${usd(E.mc)} a month after fees and Myo, about ${E.expMonths.toFixed(1)} paid months in the first year</span></li>` : ''}
        ${E.breakeven != null ? `<li><b>Break-even</b><span class="muted">${E.breakeven} new member${E.breakeven === 1 ? '' : 's'} a month cover ${usd(E.fixed)} of fixed costs from program fees alone</span></li>` : E.fixed && E.contrib <= 0 ? '<li><b>Break-even</b><span class="muted">Each program loses money before fixed costs, so no number of members covers them</span></li>' : ''}
        ${E.monthly != null ? `<li><b>A month at ${E.newpm} new member${E.newpm === 1 ? '' : 's'}</b><span class="muted">${usd(E.monthly)} after fixed costs, before membership income</span></li>` : ''}</ul>` : '<p class="small muted">Enter a program price to see the numbers.</p>'}
      <p class="fine">Arithmetic on your numbers, not financial advice. Inputs stay on this device.</p></section>`;
  }

  /* ── tab: work with Myo ── */
  const OFFERS = [['audit', 'Program audit', 'Grade your tests and services, find the gaps, and get a Word report. On this page today, free.', 'live'], ['claims', 'Claims check', 'An on-device check of marketing copy against the FTC’s guidance; a qualified reviewer still signs off.', 'live'],
    ['ops', 'Operations playbook', 'The member journey and must-haves as a checklist and a Word document.', 'live'], ['member', 'Myo for your members', 'Each member keeps their record, plan, reminders and progress in Myo, and can share a FHIR export or a printable chart with your clinician.', 'pilot'],
    ['outcomes', 'Outcomes reporting', 'The cohort check on this page today; a group dashboard from members who opt in is in design.', 'design'], ['pilot', '90-day pilot', 'A defined group of members, success measures chosen from the Outcomes tab, and a written review at the end.', 'pilot']];
  const OST = { live: ['good', 'Available now'], pilot: ['good', 'Ready to pilot'], design: ['muted', 'In design'] };
  const TYPES = ['Longevity clinic', 'Diagnostic or deep-health program', 'Concierge or direct primary care practice', 'Med spa or wellness center', 'Lab or testing company', 'Coach network', 'Employer or insurer program', 'Other'];
  function engageTab() {
    const d = data(), q = d.req, want = new Set(Array.isArray(q.want) ? q.want : []);
    return `<div class="tl-grid">${OFFERS.map(([k, n, t, s]) => `<section class="card tl-card"><div class="card-h"><h3>${esc(n)}</h3>${pill(OST[s][0], OST[s][1])}</div><p class="small">${esc(t)}</p>${k === 'member' ? `<div class="row">${linkBtn('adopt')}</div>` : ''}</section>`).join('')}</div>
      <section class="card"><div class="card-h"><h2>What Myo won’t do</h2></div><ul class="lc-caveats small">
        <li>Diagnose, order tests or run a lab.</li><li>Sell or recommend supplements, medicines or treatments.</li><li>Endorse, rank or refer members to a clinic.</li>
        <li>Sign a HIPAA business associate agreement yet; that’s planned with the hosted record.</li><li>Give legal, regulatory or financial advice.</li><li>See a member’s data unless the member shares it.</li></ul></section>
      <form class="card" data-submit="lc-req"><div class="card-h"><h2>Ask about working with Myo</h2></div>
        <div class="tl-form"><label>Company<input name="co" maxlength="80" required value="${esc(q.co || '')}"></label>
        <label>Type<select name="type">${TYPES.map((t) => `<option${q.type === t ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select></label>
        <label>Country or region<input name="region" maxlength="60" value="${esc(q.region || '')}"></label>
        <label>Members a year<input name="n" type="number" min="0" max="10000000" inputmode="numeric" value="${q.n != null ? esc(String(q.n)) : ''}"></label></div>
        <fieldset class="lc-fs"><legend>Interested in</legend><div class="tl-opts">${OFFERS.map(([k, n]) => `<label class="tl-opt"><input type="checkbox" name="want" value="${k}"${want.has(k) ? ' checked' : ''}> ${esc(n)}</label>`).join('')}</div></fieldset>
        <label class="lc-claims-l">Anything else<textarea name="note" rows="3" maxlength="1000">${esc(q.note || '')}</textarea></label>
        <div class="row"><button class="btn sm">${inbox() ? 'Email the request' : 'Copy the request'}</button></div>
        <p class="fine">${inbox() ? 'Opens your email app with the request filled in.' : 'Copies the request so you can paste it into an email; no inbox is set up yet.'} The draft stays on this device. Only counts from your audit are added, never member data.</p></form>
      ${C.reqText ? `<section class="card"><div class="card-h"><h2>Your request</h2></div><pre class="lc-pre small">${esc(C.reqText)}</pre></section>` : ''}`;
  }
  function reqText(q, d) {
    const A = audit(d), L = ['Myo consulting request', `Company: ${q.co}`, `Type: ${q.type}`];
    if (q.region) L.push(`Region: ${q.region}`); if (q.n != null) L.push(`Members a year: ${q.n}`);
    if (q.want.length) L.push(`Interested in: ${q.want.map((k) => (OFFERS.find((o) => o[0] === k) || [k, k])[1]).join(', ')}`);
    if (A.all.length) L.push(`Program audit so far: ${A.all.length} items (keep ${A.keep.length}, research grade ${A.label.length}, rethink ${A.rethink.length}; ${A.gaps.length} core measures missing)`);
    if (q.note) L.push('', q.note); L.push('', `Sent from Myo ${OS.VERSION || ''} on ${dayKey()}.`);
    return L.join('\n');
  }

  /* ── page ── */
  function summary() { const d = data(), A = audit(d); return d.picks.length ? { items: A.all.length, keep: A.keep.length, research: A.label.length, rethink: A.rethink.length, gaps: A.gaps.length } : null; }
  function status() { const d = data(); return d.picks.length ? [`${d.picks.length} item${d.picks.length === 1 ? '' : 's'} audited`, 'good'] : ['For longevity companies', 'muted']; }
  const TABS = [['audit', 'Program audit'], ['journey', 'Member journey'], ['outcomes', 'Outcomes'], ['claims', 'Claims check'], ['money', 'Economics'], ['engage', 'Work with Myo']];
  OS.register('consult', {
    title: 'Longevity consulting', icon: 'consult',
    render() {
      const tab = TABS.some((x) => x[0] === C.tab) ? C.tab : 'audit';
      const body = tab === 'journey' ? journeyTab() : tab === 'outcomes' ? outcomesTab() : tab === 'claims' ? claimsTab() : tab === 'money' ? moneyTab() : tab === 'engage' ? engageTab() : auditTab();
      return `${OS.ui.head('For longevity companies', 'Longevity consulting', 'Myo as a consulting tool for longevity clinics, programs and their operations: grade what you offer, run the member journey, show outcomes honestly, check your claims and plan the numbers.', `${linkBtn('adopt')}${linkBtn('partners')}`)}
        <div class="seg kt-tabs" role="tablist" aria-label="Longevity consulting">${TABS.map(([k, l]) => `<button role="tab" aria-selected="${tab === k}" data-act="lc-tab" data-t="${k}">${l}</button>`).join('')}</div>
        ${body}
        <p class="fine">Myo doesn’t diagnose or treat, and nothing here is legal, regulatory or financial advice; have qualified professionals confirm decisions. No company is named or endorsed. Ticks and inputs stay on this device; pasted copy and cohort files are read in memory and never saved.</p>`;
    }
  });

  OS.act('lc-tab', (el) => { C.tab = el.dataset.t; OS.render(); window.scrollTo({ top: 0 }); });
  OS.act('lc-grp', (el) => { C.grp = el.dataset.g; OS.render(); });
  OS.change('lc-name', (el) => { const d = data(); d.name = String(el.value || '').trim().slice(0, 80); write(d); OS.render(); });
  OS.change('lc-pick', (el) => { const d = data(), s = new Set(d.picks); if (el.checked) s.add(el.dataset.k); else s.delete(el.dataset.k); d.picks = [...s]; write(d); OS.render(); });
  OS.act('lc-example', () => { const d = data(); d.picks = ['t:lipids', 't:a1c', 't:crp', 't:inflam', 't:skinscan', 't:oxstress', 't:snp', 't:clock', 't:vitd', ...(byS('ivdrip') ? ['s:ivdrip'] : []), ...(byS('irsauna') ? ['s:irsauna'] : [])]; if (!d.name) d.name = 'Example deep-health program'; write(d); OS.render(); OS.toast('Ticked a typical program; change any tick'); });
  OS.act('lc-clear', () => { const d = data(); d.picks = []; d.name = ''; write(d); OS.render(); OS.toast('Ticks cleared'); });
  OS.act('lc-audit-word', () => { const d = data(), A = audit(d); if (!A.all.length || !OS.office) { OS.toast('Word export isn’t available in this build'); return; } OS.office.save(`myo-program-audit-${dayKey()}.docx`, OS.office.docx(auditBlocks(d, A), `Program audit${d.name ? `: ${d.name}` : ''}`)); });
  OS.act('lc-audit-copy', () => { const d = data(), A = audit(d); if (A.all.length) copy(auditPlain(d, A), 'Audit copied'); });
  OS.change('lc-op', (el) => { const d = data(); if (el.checked) d.ops[el.dataset.k] = true; else delete d.ops[el.dataset.k]; write(d); OS.render(); });
  OS.act('lc-play-word', () => { if (!OS.office) { OS.toast('Word export isn’t available in this build'); return; } OS.office.save(`myo-longevity-playbook-${dayKey()}.docx`, OS.office.docx(playBlocks(data()), 'Member journey and operating must-haves')); });
  OS.change('lc-cohort-file', async (el) => {
    const f = el.files && el.files[0]; el.value = ''; if (!f) return;
    if (f.size > 5e6) { C.cohort = null; C.cohortErr = 'That file is over 5 MB. Split it or keep only the marker columns.'; OS.render(); return; }
    let text = ''; try { text = await f.text(); } catch { C.cohortErr = 'Couldn’t read that file.'; OS.render(); return; }
    const R = parseCohort(text); C.cohort = R.err ? null : R; C.cohortErr = R.err || ''; OS.render();
  });
  OS.act('lc-cohort-example', () => { const R = parseCohort(exampleCsv()); R.example = true; C.cohort = R; C.cohortErr = ''; OS.render(); });
  OS.act('lc-cohort-clear', () => { C.cohort = null; C.cohortErr = ''; OS.render(); });
  OS.act('lc-claims', (f, e) => { if (e) e.preventDefault(); C.claims = String(new FormData(f).get('t') || '').slice(0, 20000); C.found = C.claims.trim() ? checkClaims(C.claims) : null; OS.render(); });
  OS.act('lc-claims-example', () => { C.claims = EXAMPLE_COPY; C.found = checkClaims(C.claims); OS.render(); });
  OS.act('lc-claims-clear', () => { C.claims = ''; C.found = null; OS.render(); });
  OS.change('lc-money', (el) => { const d = data(), lim = MONEY.find((x) => x[0] === el.dataset.k); if (!lim) return; const v = el.value === '' ? null : Number(el.value); d.money[el.dataset.k] = v != null && Number.isFinite(v) ? Math.min(lim[3], Math.max(lim[2], v)) : null; write(d); OS.render(); });
  OS.act('lc-req', async (f, e) => {
    if (e) e.preventDefault();
    const fd = new FormData(f), n = fd.get('n') === '' ? null : Number(fd.get('n'));
    const q = { co: String(fd.get('co') || '').trim().slice(0, 80), type: TYPES.includes(fd.get('type')) ? fd.get('type') : 'Other', region: String(fd.get('region') || '').trim().slice(0, 60), n: Number.isFinite(n) && n >= 0 ? Math.round(n) : null, want: fd.getAll('want').map(String).filter((k) => OFFERS.some((o) => o[0] === k)), note: String(fd.get('note') || '').trim().slice(0, 1000) };
    if (!q.co) { OS.toast('Add the company name'); return; }
    const d = data(); d.req = q; write(d); C.reqText = reqText(q, d); OS.render();
    const to = inbox(); if (to) { location.href = `mailto:${to}?subject=${encodeURIComponent(`Myo consulting request: ${q.co}`)}&body=${encodeURIComponent(C.reqText)}`; return; }
    copy(C.reqText, 'Request copied: paste it into an email');
  });

  OS.consult = { KEY, read, write, TESTS, RULES, audit: () => audit(data()), parseCohort, checkClaims, econ, summary, status };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — LIFE OS: one operating system for the body and the rest of life, from the first cell to after death ═══
   The layer that ties every page together. Four views:
   · Your OS: the loop Myo runs every day (inputs → your record → learning → safety rules → plans and care → what you
     do, which becomes new input), with live status from each part, and the next best step
   · Cell to corpse: every stage of a human life from fertilisation to after death (the Atlas's stages), what the body
     does in each, what Myo manages at that stage, and where you are now
   · Every system: 13 body systems (the Atlas's 12 plus teeth and mouth) and 16 parts of life with your own status,
     and the 11 sectors the wellness industry is measured in (Global Wellness Institute) mapped honestly to Myo
   · How it learns: the three ways Myo learns, the blind spots ranked by how much they matter, and what
     "self-learning" does and doesn't mean here
   Reads what other modules already hold and stores nothing of its own (the open tab lives in memory). Myo AI gets
   counts and names only: stage, systems with data, the top blind spots, planning-ahead items ticked. */
(function () {
  'use strict';
  const { esc, icon, pill } = OS;
  const L = { tab: 'os' };
  const views = (rs) => rs.filter((r) => OS.views[r]);
  const link = (r) => (OS.views[r] ? `<a class="btn ghost sm" href="#${r}">${icon(OS.views[r].icon, 14)} ${esc(OS.views[r].title)}</a>` : '');
  const tryv = (f, d = null) => { try { const v = f(); return v == null ? d : v; } catch { return d; } };

  /* ── what Myo manages at each stage of life (stage names match the Atlas) ── */
  const MANAGES = {
    before: ['If you are pregnant: the weeks, appointments and warning signs. Your own genome was set at fertilisation, and the DNA plan reads it.', ['pregnancy', 'dna', 'atlas']],
    'Birth and the newborn weeks': ['For a new parent: your own recovery, sleep and mood, while the baby’s care stays with your midwife and doctor.', ['pregnancy', 'sleep', 'mind']],
    'Infancy and toddler years': ['For a parent or carer: Family and caregiving keeps the people you look after, appointments and your own strain in one place.', ['family', 'care']],
    Childhood: ['For a parent or carer: check-ups, vaccines and growth belong with the child’s clinician; Myo keeps your side of caring organised.', ['family', 'care']],
    Puberty: ['Cycle tracking can start here, and the body’s biggest gains in bone and muscle are built with food, sleep and play.', ['cycle', 'family']],
    Teens: ['Sleep timing, mood and substances matter most at this stage.', ['sleep', 'mind', 'substances']],
    'Young adult': ['Build the base: fitness, strength and bone, sexual health, teeth and gums, and your first screenings.', ['training', 'sexual', 'oral', 'care']],
    Midlife: ['The prevention years: blood pressure, blood sugar, cholesterol and cancer screening, with training to slow every decline.', ['heart', 'longevity', 'cancer', 'scorecard']],
    'Menopause (average)': ['Protect bone and heart: strength training, a bone scan when advised, and symptoms tracked to talk through with a clinician.', ['cycle', 'bodycomp', 'heart']],
    'Later life': ['Strength, balance, hearing and vision, falls prevention, and the vaccines your clinician advises.', ['function', 'longevity', 'senses', 'care']],
    'Old age': ['A medicines review, an up-to-date Medical ID, the people who help you, and staying active and connected.', ['meds', 'emergency', 'family', 'care']],
    'End of life': ['Planning ahead: say what matters to you, name a healthcare proxy, write an advance directive and decide about donation. The Atlas keeps this checklist on your device.', ['atlas', 'emergency']],
    after: ['What happens to the body after death, autopsy and donation are in Doctor mode. Your Myo data can be exported for your family or deleted from Profile.', ['doctor', 'profile']]
  };
  const AFTER = 'Cells die over hours, at different speeds in different tissues. The body cools, stiffens for a day or two and then relaxes. Donated organs and tissues can help others, and the skeleton is the longest-lasting part of the body.';
  const EOL_KEY = 'myo-eol-plan';
  const planDone = () => { const P = tryv(() => JSON.parse(localStorage.getItem(EOL_KEY)), {}) || {}, all = tryv(() => OS.atlas.PLAN, []) || []; return { done: all.filter(([k]) => P[k]).length, total: all.length }; };

  function stages() {
    const S = tryv(() => OS.atlas.STAGES, []) || [];
    const pre = S.filter((x) => x[0] < 0), post = S.filter((x) => x[0] >= 0);
    return { pre, post };
  }
  function hereIdx(s, post) {
    const age = +(s.profile && s.profile.age); if (!Number.isFinite(age) || age <= 0) return -1;
    // menopause is an event some bodies go through, not a stage everyone is in: the marker stays on Midlife until Later life
    let i = -1; post.forEach((x, k) => { if (x[0] <= age && !x[1].startsWith('Menopause')) i = k; });
    return i;
  }

  /* ── every system: body (Whole you's 12 plus teeth and mouth) and life (Whole you's 16) ── */
  // Myo's own weighting of how much each one matters for long-term health, used to rank blind spots (a judgement, not a score)
  const WEIGHT = { cardio: 10, endocrine: 8, nervous: 8, muscle: 8, resp: 6, skeletal: 6, digestive: 5, urinary: 5, immune: 5, senses: 5, oral: 5, skin: 4, repro: 4,
    sleep: 10, move: 10, food: 9, mind: 9, people: 8, subst: 8, prevent: 8, ahead: 6, safety: 6, purpose: 6, work: 6, money: 5, home: 5, sex: 5, family: 5, play: 5 };
  function systems(s, sc) {
    const W = tryv(() => OS.whole.summary(s, sc), { b: [], l: [] });
    const body = (W.b || []).map((x) => ({ k: x.k, n: x.n, g: 'body', st: x.st, have: x.have, total: x.rows.length, pages: x.pages, why: x.rows.map((r) => r[0]).slice(0, 3).join(', ') }));
    const t = tryv(() => OS.areas.trackCount('oral', s));
    if (t && OS.views.oral) body.push({ k: 'oral', n: 'Teeth and mouth', g: 'body', st: !t.have ? 'none' : t.have === t.total ? 'all' : 'some', have: t.have, total: t.total, pages: ['oral'], why: 'Dental check-ups, gums, daily routine' });
    const life = (W.l || []).map((x) => ({ k: x.k, n: x.n, g: 'life', st: x.st, pages: x.pages, why: x.act || '' }));
    const all = body.concat(life), on = all.filter((x) => x.st !== 'none');
    const blind = all.filter((x) => x.st === 'none').sort((a, b) => (WEIGHT[b.k] || 3) - (WEIGHT[a.k] || 3));
    return { body, life, all, on: on.length, bodyOn: body.filter((x) => x.st !== 'none').length, lifeOn: life.filter((x) => x.st !== 'none').length, blind };
  }

  /* ── the 11 sectors the wellness industry is measured in (Global Wellness Institute), mapped honestly to Myo ── */
  const SECTORS = [
    ['Personal care and beauty', 'in', 'Physique and skin measurements, sun safety and what actually works.', ['looks', 'env']],
    ['Healthy eating, nutrition and weight loss', 'in', 'Targets, meals and recipes, the Digestion lab, eating out, and support for a prescribed weight-loss medicine.', ['fuel', 'kitchen', 'food', 'digest', 'eatout', 'glp']],
    ['Physical activity', 'in', 'Training plans, an exercise directory with form checks, motion and symmetry tests, Myo machines, and which performance technologies are worth your time.', ['training', 'exercises', 'motion', 'symmetry', 'gym', 'techlab']],
    ['Mental wellness', 'in', 'Mind self-checks, mindset training, mind-body practice and brain chemistry.', ['mind', 'mindset', 'practice', 'neuro', 'journal']],
    ['Public health, prevention and personalised medicine', 'in', 'The Health record, screening for your age, the DNA plan, the biomarker scorecard and pace of aging.', ['record', 'care', 'cancer', 'dna', 'scorecard', 'longevity']],
    ['Workplace wellness', 'in', 'Work and money check-ins for you, and pilots for employers through Myo for organizations.', ['work', 'adopt']],
    ['Traditional and complementary medicine', 'part', 'Yoga, meditation, breathing and sound with the evidence graded. Other therapies appear only where research supports them.', ['practice', 'evidence']],
    ['Wellness real estate', 'part', 'Air quality, UV and heat where you live. Myo does not rate buildings.', ['env']],
    ['Spas', 'part', 'Sauna, cold, massage and other recovery tools with what the evidence says, and how to choose a recovery center; spas themselves are places, so they would come through partners.', ['recovery', 'techlab', 'partners']],
    ['Thermal and mineral springs', 'partner', 'Heat and cold exposure are covered in Recovery; springs are places, so they would come through partners.', ['recovery', 'partners']],
    ['Wellness tourism', 'partner', 'Sleep timing and recovery help when you travel. Retreats and travel would come through partners; none are listed yet.', ['sleep', 'partners']]
  ];
  const SEC_ST = { in: ['good', 'In Myo'], part: ['warn', 'Partly'], partner: ['muted', 'Through partners'] };

  /* ── status of each part of the loop ── */
  function loop(s, sc, Y) {
    const rec = tryv(() => OS.record.completeness(s).pct);
    const eng = tryv(() => OS.engine.status(s), ['Learns from research and you', 'muted']);
    const wat = tryv(() => OS.watch.line(), 'Reads new research for you');
    const R = tryv(() => OS.procedure.recovery(s));
    const due = tryv(() => OS.care.screeningsDue(s).length, 0), up = tryv(() => OS.care.upcoming(s, 30).length, 0);
    return [
      ['Inputs', 'Sensors, wearables, scans, lab results and what you log', `${Y.on} of ${Y.all.length} systems sending data`, Y.on >= 20 ? 'good' : 'muted', views(['wearables', 'livescan', 'logbook'])],
      ['Your record', 'Myo’s memory: history, results, vitals and files, kept for you', rec != null ? `${rec}% complete` : 'Start your record', rec >= 60 ? 'good' : 'muted', views(['record'])],
      ['Learning', 'The self-learning engine learns from you each day; live learning reads new research', `${eng[0]} · ${wat}`, eng[1] === 'good' ? 'good' : 'muted', views(['engine', 'watch', 'learning'])],
      ['Safety rules', 'Fixed checks that stop unsafe suggestions: red flags, surgery, pregnancy, medicines', R ? `Surgery ${R.phase === 'before' ? 'coming up' : 'recovery'}: training paused` : 'On', R ? 'warn' : 'good', views(['mode', 'emergency'])],
      ['Plans and care', 'Your day, goals, screening for your age and appointments', `${due} screening${due === 1 ? '' : 's'} for your age · ${up} appointment${up === 1 ? '' : 's'} in 30 days`, 'muted', views(['today', 'optimize', 'care'])],
      ['What you do', 'Every session, meal, night and check-in becomes the next input', 'Back to the start of the loop', 'muted', views(['today', 'insights'])]
    ];
  }

  /* ── tabs ── */
  function osTab(s, sc, Y) {
    const P = loop(s, sc, Y), next = Y.blind.slice(0, 3);
    return `<section class="card"><div class="card-h"><h2>The loop Myo runs for you</h2></div>
        <ol class="lo-loop">${P.map(([n, d, st, tone, rs], i) => `<li><span class="lo-n num">${i + 1}</span><div><b>${esc(n)}</b><span class="small muted block">${esc(d)}</span><span class="block">${pill(tone, st)}</span><div class="ar-links">${rs.map(link).join('')}</div></div></li>`).join('')}</ol>
        <p class="fine">Each part runs on its own page; this view shows how they connect. Learning and plans stay inside the safety rules: nothing Myo learns can switch them off.</p></section>
      <section class="card"><div class="card-h"><h2>Next best step</h2><button class="btn ghost sm" data-act="lo-tab" data-t="learn">All blind spots</button></div>
        ${next.length ? `<ul class="wh-next">${next.map((x) => `<li><div><b>${esc(x.n)}</b><span class="small muted block">No data yet${x.why ? `: ${esc(x.why)}` : ''}</span></div>${x.pages[0] && OS.views[x.pages[0]] ? `<a class="btn sm" href="#${x.pages[0]}">Start</a>` : ''}</li>`).join('')}</ul>` : '<p class="small">Every body system and part of life has some of your data. Keep it current: the loop learns from what is recent.</p>'}</section>`;
  }

  function spanTab(s) {
    const { pre, post } = stages(), here = hereIdx(s, post), age = +(s.profile && s.profile.age), pd = planDone();
    const row = (label, name, text, m, isHere, extra) => `<li class="lo-stage${isHere ? ' lo-here' : ''}"${isHere ? ' aria-current="step"' : ''}><span class="lo-age num">${esc(label)}</span><div class="lo-body">
        <div class="card-h"><h3>${esc(name)}</h3>${isHere ? pill('good', 'You are here') : ''}</div>
        <p class="small">${esc(text)}</p>${extra || ''}
        ${m ? `<p class="small"><b>What Myo manages:</b> ${esc(m[0])}</p><div class="ar-links">${views(m[1]).map(link).join('')}</div>` : ''}</div></li>`;
    const preList = `<ul class="lo-pre">${pre.map(([, n, t]) => `<li><b>${esc(n)}:</b> ${esc(t)}</li>`).join('')}</ul>`;
    const ageLabel = (a) => (a === 0 ? 'Birth' : `${a}+`);
    return `<section class="card"><div class="card-h"><h2>From the first cell to after death</h2>${Number.isFinite(age) && age > 0 ? `<span class="small muted">You are ${age}</span>` : `<a class="small" href="#profile">Add your age to see where you are</a>`}</div>
        <p class="small muted">What the body does at each stage of life, and what Myo looks after at that stage. Stage ages are typical, not rules.</p>
        <ol class="lo-span">
          ${row('Before birth', 'Fertilisation to birth', 'One cell becomes a whole body in about 38 weeks.', MANAGES.before, false, preList)}
          ${post.map(([a, n, t], i) => row(ageLabel(a), n, t, MANAGES[n], i === here, n === 'End of life' && pd.total ? `<p class="small">${pill(pd.done === pd.total ? 'good' : 'muted', `Planning ahead: ${pd.done} of ${pd.total} done`)}</p>` : '')).join('')}
          ${row('After', 'After death', AFTER, MANAGES.after, false)}
        </ol></section>`;
  }

  const ST = { all: ['good', 'Tracked'], some: ['muted', 'Partly tracked'], none: ['muted', 'Not started'] };
  function sysTab(s, sc, Y) {
    const card = (x) => `<li><div><b>${esc(x.n)}</b>${x.why ? `<span class="small muted block">${esc(x.why)}</span>` : ''}</div>${pill(ST[x.st][0], x.st === 'some' && x.total ? `${ST.some[1]} · ${x.have}/${x.total}` : ST[x.st][1])}${x.pages[0] && OS.views[x.pages[0]] ? `<a class="small" href="#${x.pages[0]}">Open</a>` : '<span></span>'}</li>`;
    const sec = SECTORS.map(([n, st, d, rs]) => `<li><div><b>${esc(n)}</b><span class="small muted block">${esc(d)}</span><div class="ar-links">${views(rs).map(link).join('')}</div></div>${pill(SEC_ST[st][0], SEC_ST[st][1])}</li>`).join('');
    const inN = SECTORS.filter((x) => x[1] === 'in').length, partN = SECTORS.filter((x) => x[1] === 'part').length;
    return `<div class="grid g-2">
        <section class="card"><div class="card-h"><h2>Body systems</h2><span class="small muted">${Y.bodyOn} of ${Y.body.length} with your data</span></div><ul class="lo-sys">${Y.body.map(card).join('')}</ul></section>
        <section class="card"><div class="card-h"><h2>Parts of life</h2><span class="small muted">${Y.lifeOn} of ${Y.life.length} with your data</span></div><ul class="lo-sys">${Y.life.map(card).join('')}</ul></section></div>
      <section class="card"><div class="card-h"><h2>The wellness industry, sector by sector</h2><span class="small muted">${inN} in Myo · ${partN} partly · ${SECTORS.length - inN - partN} through partners</span></div>
        <p class="small muted">The 11 sectors the Global Wellness Institute uses to measure the wellness economy, and where each one lives in Myo. Places such as spas and springs are not something an app can be; Myo would reach them through partners.</p>
        <ul class="lo-sec">${sec}</ul></section>`;
  }

  function learnTab(s, sc, Y) {
    const eng = tryv(() => OS.engine.status(s), ['Learns from research and you', 'muted']), wat = tryv(() => OS.watch.line(), '');
    const ways = [
      ['From you, every day', 'The self-learning engine forecasts tomorrow’s signals, scores itself against a simple guess, and shifts weight to whatever predicted you best.', eng[0], 'engine'],
      ['From the world, as it changes', 'Live learning reads new studies, retractions, trials and safety recalls, and matches them to you on this device.', wat, 'watch'],
      ['From what you try', 'Experiments and the “Does it work?” check compare your own before and after, so a habit earns its place with your data.', 'Run an experiment from Insights', 'insights']
    ];
    return `<div class="grid g-3">${ways.map(([n, d, st, r]) => `<section class="card"><div class="card-h"><h2>${esc(n)}</h2></div><p class="small">${esc(d)}</p><p class="small"><b>${esc(st)}</b></p>${link(r)}</section>`).join('')}</div>
      <section class="card"><div class="card-h"><h2>Blind spots, most important first</h2><span class="small muted">${Y.blind.length} with no data</span></div>
        <p class="small muted">Myo can only learn about the parts of you it can see. These have no data yet, ranked by Myo’s own judgement of how much each matters for long-term health.</p>
        ${Y.blind.length ? `<ol class="lo-blind">${Y.blind.slice(0, 8).map((x) => `<li><div><b>${esc(x.n)}</b>${x.why ? `<span class="small muted block">${esc(x.why)}</span>` : ''}</div>${x.pages[0] && OS.views[x.pages[0]] ? `<a class="btn sm" href="#${x.pages[0]}">Add data</a>` : ''}</li>`).join('')}</ol>` : '<p class="small">No blind spots: every system has some of your data.</p>'}</section>
      <section class="card"><div class="card-h"><h2>What “self-learning” means in Myo</h2></div>
        <ul class="ar-do">
          <li>${icon('check', 16)}<span>It learns from your own data on this device and from published research. It does not learn from other members: shared learning is in design and switched off.</span></li>
          <li>${icon('check', 16)}<span>It shows how well it predicts you, measured against a simple population guess, on the Self-learning engine page, instead of claiming to be the best.</span></li>
          <li>${icon('check', 16)}<span>It cannot change its own safety rules. Red flags, surgery and pregnancy pauses and medicine limits are fixed and reviewed by people.</span></li>
          <li>${icon('check', 16)}<span>It does not diagnose. Estimates are labelled as estimates, and anything that needs a clinician says so.</span></li>
        </ul></section>`;
  }

  /* ── public API ── */
  function summary(s, sc) {
    const Y = systems(s, sc), { post } = stages(), i = hereIdx(s, post), pd = planDone();
    return { stage: i >= 0 ? post[i][1] : null, bodyWithData: Y.bodyOn, bodyTotal: Y.body.length, lifeWithData: Y.lifeOn, lifeTotal: Y.life.length, blindSpots: Y.blind.slice(0, 3).map((x) => x.n), planningAhead: pd.total ? `${pd.done} of ${pd.total}` : null };
  }
  function status(s, sc) { const Y = systems(s, sc); return [`${Y.on} of ${Y.all.length} systems with your data`, Y.on >= 20 ? 'good' : 'muted']; }

  OS.register('lifeos', {
    title: 'Life OS', icon: 'lifeos',
    render(s, sc) {
      const Y = systems(s, sc), { post } = stages(), i = hereIdx(s, post);
      const tabs = [['os', 'Your OS'], ['span', 'Cell to corpse'], ['systems', 'Every system'], ['learn', 'How it learns']], tab = tabs.some((x) => x[0] === L.tab) ? L.tab : 'os';
      const body = tab === 'span' ? spanTab(s) : tab === 'systems' ? sysTab(s, sc, Y) : tab === 'learn' ? learnTab(s, sc, Y) : osTab(s, sc, Y);
      return `${OS.ui.head('Cell to corpse, every system', 'Life OS', 'One view of everything Myo looks after: where you are in life, every body system and part of life, how Myo learns about you, and what to add next.', `<a class="btn ghost sm" href="#whole">${icon('whole', 14)} Whole you</a>`)}
        <section class="card lo-top">
          <div><span class="small muted block">Stage of life</span><b>${i >= 0 ? esc(post[i][1]) : 'Add your age'}</b></div>
          <div><span class="small muted block">Body systems with your data</span><b class="num">${Y.bodyOn} of ${Y.body.length}</b></div>
          <div><span class="small muted block">Parts of life with your data</span><b class="num">${Y.lifeOn} of ${Y.life.length}</b></div>
          <div><span class="small muted block">Blind spots</span><b class="num">${Y.blind.length}</b></div>
          <p class="fine">“With your data” means Myo has something to learn from, not that it is healthy.${s.sample ? ' You are looking at the sample member’s data.' : ''}</p></section>
        <div class="seg kt-tabs" role="tablist" aria-label="Life OS">${tabs.map(([k, l]) => `<button role="tab" aria-selected="${tab === k}" data-act="lo-tab" data-t="${k}">${l}</button>`).join('')}</div>
        ${body}`;
    }
  });
  OS.act('lo-tab', (el) => { L.tab = el.dataset.t; OS.render(); window.scrollTo({ top: 0 }); });

  OS.lifeos = { summary, status, systems, SECTORS, MANAGES, WEIGHT };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — TWIN SECRETARY: your digital twin as a hologram that runs your day ═══
   A hologram of the member drawn from their own twin (js/twin.js): a gender-neutral glass body in the Myokinetics OS
   style (the five-arc dial, nerve-tree light), with each body-system layer lit where Myo has the member's data. It is
   also a life secretary across every part of Myo:
   Today      · a briefing from every desk, read or spoken: body and recovery, coaching, life admin, care, learning, mind.
   Ask        · type or talk: "add pay rent on the 1st of every month $1,200", "plan my day", "coach me", "teach me",
                "what's next in care", "how is my sleep". Requests are understood on this device and routed to the page
                that owns them; anything else can be handed to Myo AI coach, which keeps its summary-only rules.
   Desks      · coaching, education, life management, health, care, mind: what the twin looks after and the pages behind it.
   Week       · the next 7 days from Care and calendar (appointments, check-ups, tasks, bills, goal actions), one calendar file.
   Rules: the hologram shows where Myo has data, never good or bad colours and never an alarm (launch plan r0c). It does
   not diagnose, never advises on medicines or supplements, and gives no financial advice. Hard training stays paused
   after surgery (OS.procedure). All holograms are gender-neutral: no sex-specific anatomy, no reproductive organs.
   Privacy: only settings are stored, on this device (localStorage "myo-twinsec"). The conversation lives in memory for
   this visit and is never stored or sent. Speech uses the browser's or Claude's speech services (js/voice.js); Myo
   keeps only the words. Tasks you add go to the Life manager, which stays on this device. */
(function () {
  'use strict';
  const { esc, icon, pill, dayKey, addDays, fmtDate } = OS;
  const KEY = 'myo-twinsec';
  const read = () => { try { const d = JSON.parse(localStorage.getItem(KEY) || '{}'); return d && typeof d === 'object' ? d : {}; } catch { return {}; } };
  const write = (d) => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { OS.toast('This device is out of room, so Myo couldn’t save that.'); } };
  const DESKS = [
    ['body', 'Body and recovery', 'twin'], ['coach', 'Coaching', 'training'], ['life', 'Life management', 'secretary'],
    ['care', 'Health and care', 'care'], ['learn', 'Education', 'learn'], ['mind', 'Mind and growth', 'mind']
  ];
  const prefs = () => {
    const d = read(), desks = {}; DESKS.forEach(([k]) => { desks[k] = !(d.desks && d.desks[k] === false); });
    return { name: String(d.name || 'Myo').replace(/[<>]/g, '').slice(0, 24) || 'Myo', still: !!d.still, talk: !!d.talk, desks };
  };
  const T = { tab: 'today', view: 'sec', db: 'all', dsrc: 'all', docks: true, pause: false, focus: null, log: [], line: '', st: 'idle', listening: false, heard: '', base: '', wired: false, fromVoice: false };
  const has = (n) => !!(OS.views[n] && (!OS.canSee || OS.canSee(n)));
  const safe = (f, d = null) => { try { const v = f(); return v == null ? d : v; } catch { return d; } };
  const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
  const when = (d) => { const k = dayKey(), t = dayKey(addDays(new Date(), 1)); if (d === k) return 'today'; if (d === t) return 'tomorrow'; const n = Math.round((new Date(`${d}T12:00`) - new Date(`${k}T12:00`)) / 864e5); return n > 1 && n < 7 ? `on ${new Date(`${d}T12:00`).toLocaleDateString(undefined, { weekday: 'long' })}` : `on ${fmtDate(d)}`; };

  /* ── the hologram: original vector art in the Myokinetics OS style, deterministic, drawn once ── */
  const HOLO = (() => {
    const C = { navy: '#040b22', sky: '#8fc3ff', royal: '#2563eb', blue: '#6b97ff', cyan: '#38bdf8', teal: '#22d3ee', violet: '#a78bfa', orange: '#fb8a4a', lime: '#a3d65c', pink: '#f472b6', ice: '#e0f2fe', fg: '#eaf1ff' };
    const RING = ['#38bdf8', '#a78bfa', '#fb923c', '#a3e635', '#6d8dff'];
    const f = (n) => (Math.round(n * 10) / 10).toString(), P = (p) => `${f(p[0])} ${f(p[1])}`;
    const rng = (seed) => { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
    function smooth(pts, closed = true) {
      const n = pts.length; if (n < 2) return '';
      const g = (i) => (closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
      let d = `M${P(pts[0])}`;
      for (let i = 0; i < (closed ? n : n - 1); i++) {
        const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
        d += `C${P([p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6])} ${P([p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6])} ${P(p2)}`;
      }
      return d + (closed ? 'Z' : '');
    }
    const mirror = (pts) => pts.map(([x, y]) => [-x, y]);
    const whole = (half) => half.concat(mirror(half).slice(1, -1).reverse());
    function tree(R, x, y, ang, len, w, depth, o = {}, k = 0, out = []) {
      const spread = o.spread ?? 0.5, decay = o.decay ?? 0.72, curve = o.curve ?? 0.35, wd = o.wd ?? 0.68, kids = o.kids ?? 2;
      const x2 = x + Math.cos(ang) * len, y2 = y + Math.sin(ang) * len, pn = (R() - 0.5) * len * curve;
      const cx = (x + x2) / 2 - Math.sin(ang) * pn, cy = (y + y2) / 2 + Math.cos(ang) * pn;
      out.push({ d: `M${f(x)} ${f(y)}Q${f(cx)} ${f(cy)} ${f(x2)} ${f(y2)}`, w, k, x2, y2 });
      if (depth > 0) {
        const n = kids + (o.third && R() < o.third ? 1 : 0);
        for (let i = 0; i < n; i++) {
          const side = n === 1 ? (R() - 0.5) * 2 : (i / (n - 1)) * 2 - 1;
          tree(R, x2, y2, ang + side * spread * (0.6 + R() * 0.7) + (R() - 0.5) * 0.25, len * decay * (0.78 + R() * 0.44), Math.max(o.minW ?? 0.35, w * wd), depth - 1, o, k + 1, out);
        }
      }
      return out;
    }
    function resample(poly, step) {
      const out = [poly[0]];
      for (let i = 1; i < poly.length; i++) { const [ax, ay] = poly[i - 1], [bx, by] = poly[i], n = Math.max(1, Math.round(Math.hypot(bx - ax, by - ay) / step)); for (let j = 1; j <= n; j++) out.push([ax + (bx - ax) * j / n, ay + (by - ay) * j / n]); }
      return out;
    }
    function along(R, poly, o = {}) {
      const segs = [], pts = resample(poly, o.step ?? 14); let side = 1;
      for (let i = 1; i < pts.length - 1; i++) {
        if (R() > (o.p ?? 0.7)) continue;
        const dir = Math.atan2(pts[i + 1][1] - pts[i - 1][1], pts[i + 1][0] - pts[i - 1][0]); side = -side;
        tree(R, pts[i][0], pts[i][1], dir + side * (0.6 + R() * 0.7), (o.len ?? 14) * (0.7 + R() * 0.6), o.w ?? 0.9, o.depth ?? 2, { spread: 0.55, decay: 0.7, curve: 0.5, wd: 0.7, minW: 0.3 }, 1, segs);
      }
      return segs;
    }
    const strokeSegs = (segs, col, op = 1, sc = 1) => { const by = {}; segs.forEach((s) => { const w = f(s.w * sc); (by[w] = by[w] || []).push(s.d); }); return Object.keys(by).sort((a, b) => b - a).map((w) => `<path d="${by[w].join('')}" stroke="${col}" stroke-width="${w}" stroke-opacity="${op}" fill="none" stroke-linecap="round"/>`).join(''); };
    const tips = (segs, col, r = 1.4, op = 0.9, every = 1, minK = 2) => segs.filter((s, i) => s.k >= minK && i % every === 0).map((s) => `<circle cx="${f(s.x2)}" cy="${f(s.y2)}" r="${r}" fill="${col}" fill-opacity="${op}"/>`).join('');
    const arc = (cx, cy, r, a0, a1) => { const p = (a) => [cx + r * Math.cos(a * Math.PI / 180), cy + r * Math.sin(a * Math.PI / 180)], [x0, y0] = p(a0), [x1, y1] = p(a1); return `M${f(x0)} ${f(y0)}A${f(r)} ${f(r)} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${f(x1)} ${f(y1)}`; };
    function dial(R, o = {}) {
      let ticks = ''; const n = o.ticks ?? 90;
      for (let i = 0; i < n; i++) { const a = i * (360 / n) * Math.PI / 180; ticks += `M${f(R * 1.16 * Math.cos(a))} ${f(R * 1.16 * Math.sin(a))}L${f(R * 1.105 * Math.cos(a))} ${f(R * 1.105 * Math.sin(a))}`; }
      return `<path d="${ticks}" stroke="${C.sky}" stroke-opacity="${o.tickO ?? 0.35}" stroke-width="${f(Math.max(1, R * 0.008))}"/>`
        + `<circle r="${f(R * 0.9)}" fill="none" stroke="${C.sky}" stroke-opacity=".2" stroke-width="1"/>`
        + `<g class="ts-arcs" fill="none" stroke-width="${f(o.sw ?? R * 0.05)}" stroke-linecap="round">${RING.map((c, i) => `<path d="${arc(0, 0, R, -86 + i * 72, -24 + i * 72)}" stroke="${c}"/>`).join('')}</g>`;
    }

    // a gender-neutral figure: no sex-specific shape or anatomy anywhere (Merakinetics rule for every hologram)
    const HALF = [[0, 0], [21, 3], [33, 15], [39, 35], [40, 56], [37, 78], [31, 96], [22, 110], [15, 119], [15, 130], [18, 140], [34, 148], [58, 156], [82, 164], [98, 176], [106, 196], [109, 224], [112, 256], [116, 290], [121, 322], [128, 356], [135, 390], [141, 418], [147, 436], [152, 458], [150, 480], [142, 494], [132, 496], [126, 486], [124, 466], [120, 446], [115, 424], [106, 390], [98, 356], [92, 322], [88, 290], [84, 258], [80, 232], [79, 262], [76, 294], [71, 322], [72, 350], [78, 378], [85, 404], [88, 430], [88, 456], [85, 500], [80, 545], [74, 588], [72, 612], [73, 632], [76, 662], [73, 698], [66, 736], [58, 770], [60, 786], [68, 800], [66, 812], [52, 816], [36, 814], [31, 800], [31, 784], [33, 756], [31, 716], [28, 676], [24, 636], [22, 610], [20, 575], [16, 530], [10, 488], [4, 456], [0, 450]];
    const OUTLINE = smooth(whole(HALF));
    const ARM = [[0, 160], [40, 160], [86, 176], [100, 204], [104, 256], [109, 322], [120, 372], [132, 420], [140, 456], [140, 484]];
    const LEG = [[0, 430], [26, 446], [44, 470], [50, 530], [49, 612], [47, 690], [45, 770], [52, 806]];
    const SPINE = [[0, 92], [0, 140], [-1, 220], [1, 300], [0, 380], [0, 432]];
    const BRAIN = smooth([[0, 14], [16, 15], [28, 22], [34, 36], [35, 52], [31, 66], [20, 74], [8, 72], [0, 66], [-8, 72], [-20, 74], [-31, 66], [-35, 52], [-34, 36], [-28, 22], [-16, 15]]);

    function nerve() {
      const R = rng(7), col = C.cyan, bt = [], segs = [];
      for (let i = 0; i < 9; i++) tree(R, 0, 88, -Math.PI / 2 + (i - 4) * 0.3, 17, 1.7, 5, { spread: 0.48, decay: 0.74, curve: 0.55, third: 0.25 }, 0, bt);
      let trunks = `<path d="${smooth(SPINE, false)}" stroke="${col}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`;
      [ARM, mirror(ARM), LEG, mirror(LEG)].forEach((p) => { trunks += `<path d="${smooth(p, false)}" stroke="${col}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`; segs.push(...along(R, p, { step: 13, len: 15, depth: 2, w: 1, p: 0.8 })); });
      return `<clipPath id="tsh-brain"><path d="${BRAIN}"/></clipPath><path d="${BRAIN}" fill="${col}" fill-opacity=".16" stroke="${col}" stroke-opacity=".8" stroke-width="1.3"/>`
        + `<g clip-path="url(#tsh-brain)">${strokeSegs(bt, col, 1)}${tips(bt, C.ice, 1, 0.9, 2, 4)}</g>${trunks}${strokeSegs(segs, col, 0.85)}${tips(segs, C.ice, 1.1, 0.8, 3)}`;
    }
    function vessel() {
      const R = rng(11), art = C.orange, vein = C.blue;
      const A = [[[12, 250], [10, 222], [0, 206], [-8, 214], [-6, 260], [-4, 330], [-2, 410], [0, 428]], [[2, 208], [8, 170], [12, 130], [16, 100]], [[-4, 210], [-8, 170], [-12, 130], [-16, 100]],
        [[6, 206], [50, 172], [92, 182], [104, 230], [108, 300], [118, 360], [130, 410], [138, 460]], [[-6, 210], [-50, 172], [-92, 182], [-104, 230], [-108, 300], [-118, 360], [-130, 410], [-138, 460]],
        [[0, 428], [22, 448], [40, 470], [46, 540], [45, 610], [44, 690], [44, 770], [50, 804]], [[0, 428], [-22, 448], [-40, 470], [-46, 540], [-45, 610], [-44, 690], [-44, 770], [-50, 804]]];
      let out = ''; const sa = [], sv = [];
      A.forEach((p) => {
        out += `<path d="${smooth(p, false)}" stroke="${art}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`; sa.push(...along(R, p, { step: 12, len: 13, depth: 2, w: 1, p: 0.75 }));
        const v = p.map(([x, y]) => [x + (x >= 0 ? 4 : -4), y + 3]);
        out += `<path d="${smooth(v, false)}" stroke="${vein}" stroke-width="1.8" stroke-opacity=".9" fill="none" stroke-linecap="round"/>`; sv.push(...along(R, v, { step: 14, len: 11, depth: 2, w: 0.8, p: 0.6 }));
      });
      const heart = smooth([[0, 232], [14, 228], [30, 238], [36, 256], [28, 276], [12, 290], [-2, 280], [-8, 262], [-6, 244]]);
      return `${strokeSegs(sv, vein, 0.7)}${strokeSegs(sa, art, 0.85)}${out}<path class="ts-heart" d="${heart}" fill="${art}" fill-opacity=".35" stroke="${art}" stroke-width="1.4"/>`;
    }
    function lung() {
      const R = rng(5), col = C.sky, bl = [], br = [];
      tree(R, -6, 196, Math.PI * 0.72, 16, 1.8, 5, { spread: 0.55, decay: 0.74, curve: 0.4, third: 0.2 }, 0, bl);
      tree(R, 6, 196, Math.PI * 0.28, 16, 1.8, 5, { spread: 0.55, decay: 0.74, curve: 0.4, third: 0.2 }, 0, br);
      const L = smooth([[-14, 188], [-30, 186], [-48, 198], [-60, 226], [-66, 262], [-66, 296], [-56, 306], [-36, 302], [-18, 296], [-12, 270], [-12, 230]]) + smooth([[14, 190], [30, 186], [48, 198], [60, 226], [66, 262], [66, 298], [56, 308], [38, 304], [22, 300], [28, 282], [22, 262], [14, 250], [12, 220]]);
      return `<clipPath id="tsh-lungs"><path d="${L}"/></clipPath><path d="${L}" fill="${col}" fill-opacity=".26" stroke="${col}" stroke-width="2"/>`
        + `<g clip-path="url(#tsh-lungs)">${strokeSegs(bl, col, 1, 1.25)}${strokeSegs(br, col, 1, 1.25)}</g><path d="M0 128V192M0 192L-8 198M0 192L8 198" stroke="${col}" stroke-width="3.4" fill="none" stroke-linecap="round"/>`;
    }
    const lens = (x1, y1, x2, y2, w) => { const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, a = Math.atan2(y2 - y1, x2 - x1), nx = -Math.sin(a) * w, ny = Math.cos(a) * w; return `M${f(x1)} ${f(y1)}Q${f(mx + nx)} ${f(my + ny)} ${f(x2)} ${f(y2)}Q${f(mx - nx)} ${f(my - ny)} ${f(x1)} ${f(y1)}Z`; };
    function muscle() {
      const col = C.blue, M = [[18, 128, 62, 160, 8], [86, 166, 106, 228, 13], [98, 232, 110, 314, 10], [112, 330, 136, 410, 9], [30, 268, 64, 372, 10], [40, 460, 54, 600, 17], [20, 472, 36, 604, 8], [56, 632, 60, 732, 10], [34, 640, 38, 724, 6], [60, 452, 66, 560, 5]];
      let d = M.map((m) => lens(...m)).join('') + 'M6 192C24 186 52 188 70 200C74 214 68 230 54 236C38 238 18 232 6 226Z';
      for (let r = 0; r < 4; r++) d += `M3 ${262 + r * 24}h22q3 0 3 4v14q0 4 -4 4h-21z`;
      return `<path d="${d}" fill="${col}" fill-opacity=".22" stroke="${col}" stroke-width="1.2"/><path d="${d}" transform="scale(-1 1)" fill="${col}" fill-opacity=".22" stroke="${col}" stroke-width="1.2"/>`;
    }
    function bone() {
      const col = C.fg, skull = smooth([[0, 7], [18, 10], [29, 21], [34, 40], [33, 60], [29, 78], [22, 94], [12, 104], [0, 107], [-12, 104], [-22, 94], [-29, 78], [-33, 60], [-34, 40], [-29, 21], [-18, 10]]);
      let s = `<path d="${skull}" fill="${col}" fill-opacity=".06" stroke="${col}" stroke-width="1.4"/>`;
      for (let y = 116; y <= 432; y += 9) { const w = y < 180 ? 7 : y < 330 ? 9 : 11; s += `<rect x="${-w / 2}" y="${y}" width="${w}" height="6" rx="2.4" fill="${col}" fill-opacity=".5"/>`; }
      let ribs = ''; for (let i = 0; i < 10; i++) { const y = 182 + i * 12, ex = 58 - Math.abs(i - 4) * 2.2; ribs += `M7 ${y}C30 ${y - 7} ${f(ex + 6)} ${y + 4} ${f(ex)} ${y + 22}`; }
      s += `<g fill="none" stroke="${col}" stroke-width="1.8" stroke-linecap="round" stroke-opacity=".75"><path d="${ribs}"/><path d="${ribs}" transform="scale(-1 1)"/></g>`;
      const pel = smooth([[0, 404], [-26, 396], [-58, 400], [-72, 418], [-66, 438], [-46, 446], [-30, 458], [-12, 460], [0, 452], [12, 460], [30, 458], [46, 446], [66, 438], [72, 418], [58, 400], [26, 396]]);
      s += `<path d="${pel}" fill="${col}" fill-opacity=".1" stroke="${col}" stroke-width="1.4"/>`;
      const bones = [[[6, 158], [46, 152], [88, 168]], [[96, 184], [102, 250], [106, 318]], [[108, 326], [120, 372], [130, 414]], [[114, 324], [126, 370], [138, 412]], [[52, 446], [51, 530], [48, 604]], [[46, 622], [45, 700], [44, 770]], [[58, 624], [58, 700], [56, 768]]].map((p) => smooth(p, false)).join('');
      return s + `<g fill="none" stroke="${col}" stroke-linecap="round"><path d="${bones}" stroke-width="2.2"/><path d="${bones}" stroke-width="2.2" transform="scale(-1 1)"/></g>`;
    }
    function digest() {
      const R = rng(3), col = C.lime;
      const liver = smooth([[-64, 302], [-40, 298], [-10, 302], [18, 306], [28, 314], [10, 330], [-20, 342], [-48, 346], [-62, 336]]);
      const stomach = smooth([[16, 310], [36, 304], [54, 316], [56, 340], [44, 358], [22, 360], [8, 350], [16, 340], [32, 340], [38, 326], [28, 316]]);
      const colon = 'M-6 440C-30 440 -46 432 -46 410C-46 390 -48 372 -42 364C-20 356 20 356 42 364C48 372 46 392 46 410C46 428 34 436 18 438';
      let small = 'M-30 376', x = -30, y = 376, dir = 1;
      for (let r = 0; r < 6; r++) { for (let i = 0; i < 5; i++) { const nx = x + dir * 12, ny = y + (R() - 0.5) * 6; small += `Q${f((x + nx) / 2)} ${f(y - 8 * (i % 2 ? -1 : 1))} ${f(nx)} ${f(ny)}`; x = nx; y = ny; } y += 9; dir = -dir; small += `Q${f(x + dir * -8)} ${f(y - 4)} ${f(x)} ${f(y)}`; }
      return `<path d="${liver}" fill="${col}" fill-opacity=".16" stroke="${col}" stroke-width="1.3"/><path d="${stomach}" fill="${col}" fill-opacity=".28" stroke="${col}" stroke-width="1.4"/>`
        + `<path d="${colon}" stroke="${col}" stroke-width="7" stroke-opacity=".3" fill="none" stroke-linecap="round"/><path d="${colon}" stroke="${col}" stroke-width="1.4" fill="none"/>`
        + `<path d="${small}" stroke="${col}" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-opacity=".9"/><path d="M0 128C2 180 2 250 4 296C6 304 14 308 22 308" stroke="${col}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
    }
    function hormone() {
      // pituitary, pineal, thyroid, thymus, adrenals and pancreas only: no reproductive glands in any hologram
      const col = C.violet;
      let s = `<path d="M-14 136C-18 146 -10 152 -2 146L0 142L2 146C10 152 18 146 14 136C10 132 4 138 0 140C-4 138 -10 132 -14 136Z" fill="${col}" fill-opacity=".5" stroke="${col}" stroke-width="1.2"/>`
        + `<path d="M-6 342Q16 328 46 334Q44 342 16 346Q2 348 -6 342Z" fill="${col}" fill-opacity=".45" stroke="${col}" stroke-width="1.2"/>`;
      [[0, 56, 5.4], [0, 44, 3.9], [0, 198, 9], [-40, 318, 7.5], [40, 318, 7.5]].forEach(([x, y, r]) => { s += `<circle cx="${x}" cy="${y}" r="${f(r * 2.8)}" fill="${col}" fill-opacity=".2"/><circle cx="${x}" cy="${y}" r="${r}" fill="${col}" fill-opacity=".8" stroke="${C.ice}" stroke-width=".8"/>`; });
      const sig = 'M0 56C30 90 60 150 92 200M0 142C40 160 70 250 80 330M-40 318C-60 360 -60 420 -50 520M40 318C60 380 56 450 48 560';
      return s + `<g stroke="${col}" stroke-width="1.8" fill="none" stroke-dasharray="2 6" stroke-linecap="round"><path d="${sig}"/><path d="${sig}" transform="scale(-1 1)"/></g>`;
    }
    function immune() {
      const R = rng(19), col = C.teal, segs = [];
      const paths = [[[0, 128], [-4, 200], [-6, 300], [-4, 400], [0, 432]], ARM.map(([x, y]) => [x + 6, y + 4]), mirror(ARM).map(([x, y]) => [x - 6, y + 4]), LEG.map(([x, y]) => [x + 6, y]), mirror(LEG).map(([x, y]) => [x - 6, y])];
      let s = '';
      paths.forEach((p) => { s += `<path d="${smooth(p, false)}" stroke="${col}" stroke-width="1.3" fill="none"/>`; segs.push(...along(R, p, { step: 16, len: 12, depth: 2, w: 0.7, p: 0.7 })); });
      [[-18, 128], [18, 128], [-24, 138], [24, 138], [-76, 230], [76, 230], [-70, 240], [70, 240], [-30, 444], [30, 444], [0, 300], [-10, 380], [10, 380], [-110, 322], [110, 322], [-24, 610], [24, 610]].forEach(([x, y]) => { s += `<circle cx="${x}" cy="${y}" r="7" fill="${col}" fill-opacity=".14"/><circle cx="${x}" cy="${y}" r="3" fill="${col}" stroke="${C.ice}" stroke-width=".7"/>`; });
      s += `<ellipse cx="58" cy="322" rx="8" ry="14" transform="rotate(20 58 322)" fill="${col}" fill-opacity=".35" stroke="${col}" stroke-width="1.2"/>`;
      return strokeSegs(segs, col, 0.75) + s;
    }
    function kidney() {
      const col = C.pink, k = 'M-42 320C-54 320 -56 338 -54 346C-52 356 -44 358 -38 352C-34 346 -38 340 -34 334C-30 326 -34 320 -42 320Z';
      return `<path d="${k}" fill="${col}" fill-opacity=".4" stroke="${col}" stroke-width="1.4"/><path d="${k}" transform="scale(-1 1)" fill="${col}" fill-opacity=".4" stroke="${col}" stroke-width="1.4"/>`
        + `<path d="M-36 344C-30 380 -18 410 -8 432M36 344C30 380 18 410 8 432" stroke="${col}" stroke-width="1.6" fill="none"/><ellipse cx="0" cy="440" rx="14" ry="10" fill="${col}" fill-opacity=".35" stroke="${col}" stroke-width="1.4"/>`;
    }
    const DRAW = { bone, digest, kidney, lung, vessel, muscle, hormone, immune, nerve };
    let cache = '';
    function svg() {
      if (cache) return cache;
      const hs = 13, hh = hs * Math.sqrt(3), hex = `M0 ${f(hh / 2)}L${f(hs / 2)} 0H${f(hs * 1.5)}L${f(hs * 2)} ${f(hh / 2)}L${f(hs * 1.5)} ${f(hh)}H${f(hs / 2)}ZM${f(hs * 2)} ${f(hh / 2)}H${f(hs * 3)}`;
      const beam = 'M-150 842L-62 300L62 300L150 842Z';
      const dots = (() => { const R = rng(31); let s = ''; for (let i = 0; i < 26; i++) s += `<circle class="ts-dot" style="animation-delay:-${f(R() * 9)}s" cx="${f((R() - 0.5) * 360)}" cy="${f(80 + R() * 740)}" r="${f(0.8 + R() * 1.6)}" fill="${R() < 0.5 ? C.ice : C.cyan}"/>`; return s; })();
      cache = `<svg viewBox="-210 -70 420 960" xmlns="http://www.w3.org/2000/svg" focusable="false">
<defs>
<filter id="tsh-soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="8"/></filter>
<radialGradient id="tsh-halo" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="${C.royal}" stop-opacity=".5"/><stop offset=".6" stop-color="${C.royal}" stop-opacity=".12"/><stop offset="1" stop-color="${C.royal}" stop-opacity="0"/></radialGradient>
<linearGradient id="tsh-glass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.royal}" stop-opacity=".3"/><stop offset=".5" stop-color="${C.royal}" stop-opacity=".14"/><stop offset="1" stop-color="${C.royal}" stop-opacity=".24"/></linearGradient>
<linearGradient id="tsh-rim" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.ice}" stop-opacity=".85"/><stop offset=".5" stop-color="${C.sky}" stop-opacity=".45"/><stop offset="1" stop-color="${C.teal}" stop-opacity=".7"/></linearGradient>
<linearGradient id="tsh-beam" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${C.cyan}" stop-opacity=".22"/><stop offset="1" stop-color="${C.cyan}" stop-opacity="0"/></linearGradient>
<linearGradient id="tsh-scan" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.cyan}" stop-opacity="0"/><stop offset=".85" stop-color="${C.cyan}" stop-opacity=".18"/><stop offset="1" stop-color="${C.ice}" stop-opacity=".7"/></linearGradient>
<pattern id="tsh-hex" width="39" height="22.5167" patternUnits="userSpaceOnUse"><path d="${hex}" stroke="${C.sky}" stroke-opacity=".28" stroke-width=".8" fill="none"/></pattern>
<clipPath id="tsh-body"><path d="${OUTLINE}"/></clipPath>
</defs>
<circle cx="0" cy="300" r="260" fill="url(#tsh-halo)"/>
<g transform="translate(0 262)"><g class="ts-dial">${dial(176, { sw: 6 })}</g></g>
<path class="ts-beam" d="${beam}" fill="url(#tsh-beam)"/>
<g transform="translate(0 846) scale(1 .2)"><g class="ts-floor">${dial(150, { sw: 9, tickO: 0.5 })}</g></g>
<g class="ts-body">
<path d="${OUTLINE}" fill="url(#tsh-glass)"/>
<rect x="-160" y="0" width="320" height="820" fill="url(#tsh-hex)" clip-path="url(#tsh-body)"/>
<path d="${OUTLINE}" fill="none" stroke="${C.sky}" stroke-opacity=".35" stroke-width="6" filter="url(#tsh-soft)"/>
${Object.keys(DRAW).map((k) => `<g class="ts-l" data-l="${k}">${DRAW[k]()}</g>`).join('\n')}
<g class="ts-sig" fill="none" stroke="${C.ice}" stroke-width="1.6" stroke-linecap="round">${[SPINE, ARM, mirror(ARM), LEG, mirror(LEG)].map((p) => `<path d="${smooth(p, false)}"/>`).join('')}</g>
<path d="${OUTLINE}" fill="none" stroke="url(#tsh-rim)" stroke-width="1.4"/>
</g>
${dots}
<rect class="ts-scan" x="-210" y="-110" width="420" height="44" fill="url(#tsh-scan)"/>
</svg>`;
      return cache;
    }
    function dashSvg(extra, vb) { return svg().replace('viewBox="-210 -70 420 960"', `viewBox="${vb}"`).replace('</svg>', `${extra}</svg>`); }
    return { svg, dial, dashSvg, C };
  })();

  /* ── which layers light up: a layer is lit when any of its twin systems has the member's data ── */
  const LAYERS = [
    ['nerve', 'Brain, sleep and nerves', '#38bdf8', ['brain', 'recovery'], 'mind'],
    ['vessel', 'Heart and blood vessels', '#fb8a4a', ['heart'], 'heart'],
    ['lung', 'Lungs and fitness', '#8fc3ff', ['fitness'], 'lungs'],
    ['muscle', 'Muscle', '#6b97ff', ['muscle'], 'bodycomp'],
    ['bone', 'Bone and nutrients', '#eaf1ff', ['bone'], 'bodycomp'],
    ['digest', 'Metabolism, gut and liver', '#a3d65c', ['metabolic', 'liver'], 'gut'],
    ['hormone', 'Hormones', '#a78bfa', ['hormones'], 'biology'],
    ['immune', 'Immune system', '#22d3ee', ['inflammation'], 'immune'],
    ['kidney', 'Kidneys', '#f472b6', ['kidneys'], 'kidneys']
  ];
  const twin = (s) => safe(() => { const B = OS.twin.baseline(s); return { B, Y: OS.twin.systems(s, B), C: OS.twin.completeness(s, B) }; }, { B: null, Y: [], C: null });
  function layerData(Y) {
    return LAYERS.map(([k, n, c, sys, go]) => {
      const S = Y.filter((y) => sys.includes(y.k)), parts = S.flatMap((y) => y.parts || []);
      return { k, n, c, sys, go: has(go) ? go : 'twin', on: S.some((y) => y.score != null), parts: [...new Set(parts.map((p) => p.k))] };
    });
  }


  /* ── the dashboard: every data point Myo holds, floating round the twin (labs, body, DNA, gut) ── */
  // where the needle-free Myo Chip would sit (a concept, shown as docks on the twin)
  const DOCKS = [['chest', 'Chest dock', 0, 222], ['ear', 'Ear dock', 40, 72], ['limb', 'Limb dock', 121, 370], ['belly', 'Belly dock', -20, 396]];
  const ANCHOR = { nerve: [0, 48], vessel: [16, 258], lung: [-42, 248], muscle: [96, 214], bone: [48, 540], digest: [-28, 322], hormone: [0, 142], immune: [58, 322], kidney: [-44, 338] };
  const DNA_L = { heart: 'vessel', metab: 'digest', nutri: 'bone', food: 'digest', brain: 'nerve', horm: 'hormone', fit: 'muscle', detox: 'digest', blood: 'immune' };
  const MK_L = { hgb: 'vessel', hb: 'vessel', hemoglobin: 'vessel', ferritin: 'vessel', ferr: 'vessel', ck: 'muscle', cpk: 'muscle' };
  const SRC_C = { Labs: '#38bdf8', DNA: '#a78bfa', Body: '#6d8dff', Gut: '#a3e635' };
  const BUCKET = { opt: 'Optimal', opp: 'Opportunity', pause: 'Plans paused' };
  const RANK = { pause: 0, opp: 1, opt: 2 };
  const trunc = (t, n) => { t = String(t == null ? '' : t); return t.length > n ? `${t.slice(0, n - 1)}…` : t; };
  const r1 = (n) => Math.round(n * 10) / 10;
  // a big number with a small unit, so "52.2 ml/kg/min" fits on a card
  const valOf = (v) => { const m = /^([<>≤≥]?[-\d.,/]+[%]?)\s+(.+)$/.exec(String(v)); return m ? `${esc(m[1])}<tspan class="ts-cvu" dx="6">${esc(trunc(m[2], 11))}</tspan>` : String(v).length > 9 ? `<tspan class="ts-cvt">${esc(trunc(v, 17))}</tspan>` : esc(v); };
  function points(s, sc, TW) {
    const out = [], seen = new Set(), layerOf = {};
    LAYERS.forEach(([k, , , sys]) => TW.Y.filter((y) => sys.includes(y.k)).forEach((y) => (y.mk || []).forEach((id) => { if (!layerOf[id]) layerOf[id] = k; })));
    (sc.markers || []).forEach(({ m, e }) => {
      if (e.score == null || seen.has(m.name)) return; seen.add(m.name);
      const b = e.tier === 'danger' ? 'pause' : (e.tier === 'peak' || e.tier === 'optimal') ? 'opt' : 'opp';
      out.push({ id: `m-${m.id}`, src: 'Labs', n: m.name, v: `${m.value} ${m.unit || ''}`.trim(), b, lab: e.label, l: layerOf[m.id] || MK_L[m.id] || null, go: 'biology' });
    });
    TW.Y.forEach((y) => (y.parts || []).forEach((p) => {
      if (p.st || seen.has(p.k)) return; seen.add(p.k);
      const L = LAYERS.find((x) => x[3].includes(y.k)), ok = p.v >= 85;
      out.push({ id: `b-${p.k}`, src: 'Body', n: p.k, v: p.lab || `${Math.round(p.v)}/100`, b: ok ? 'opt' : 'opp', lab: ok ? 'Optimal' : 'Room to improve', l: L ? L[0] : null, go: L && has(L[4]) ? L[4] : 'twin' });
    }));
    const D = safe(() => OS.dna.genes(s));
    if (D && D.n && OS.dna && OS.dna.V) OS.dna.V.forEach((v) => {
      const n = D.G[v.id]; if (v.hide || n == null || !v.gt) return;   // APOE stays hidden here, as on the DNA page
      const k = safe(() => OS.dna.verdict(s, v, n).k, 'typical'), g = String(v.gt[n] || '');
      out.push({ id: `d-${v.id}`, src: 'DNA', n: v.g, v: g.length === 2 ? `${g[0]}/${g[1]}` : g, b: ['act', 'know', 'doc'].includes(k) ? 'opp' : 'opt', lab: (v.say && v.say[n]) || v.w, l: DNA_L[Array.isArray(v.a) ? v.a[0] : v.a] || null, go: 'dna', ex: !!D.sample });
    });
    safe(() => (OS.gut && OS.gut.data().meals.length ? OS.gut.triggers() : []), []).forEach((t) => out.push({ id: `g-${t.k}`, src: 'Gut', n: t.name, v: t.s === 'trigger' ? 'Likely trigger' : 'Some effect', b: 'opp', lab: 'From your food and symptom log', l: 'digest', go: 'digest' }));
    return out;
  }
  // up to n cards, the ones worth a look first, spread across body systems
  function pick(list, n) {
    const by = {}; [...list].sort((a, b) => RANK[a.b] - RANK[b.b]).forEach((p) => { const k = p.l || 'x'; (by[k] = by[k] || []).push(p); });
    const keys = Object.keys(by), out = []; let i = 0;
    while (out.length < n && keys.some((k) => by[k].length)) { const k = keys[i++ % keys.length]; if (by[k].length) out.push(by[k].shift()); }
    return out;
  }
  function docksSvg() {
    const C = HOLO.C;
    return DOCKS.map(([, n, x, y]) => { const g = `<g class="ts-dock" transform="translate(${x} ${y})"><circle class="ts-dock-p" r="20" fill="none" stroke="${C.teal}" stroke-width="2"/><rect x="-10" y="-10" width="20" height="20" rx="5" fill="${C.navy}" stroke="${C.ice}" stroke-width="1.8"/><circle r="3.6" fill="${C.teal}"/></g>`; return has('chip') ? `<a href="#chip" aria-label="${esc(n)} for the Myo Chip, a concept">${g}</a>` : g; }).join('');
  }
  function dashExtra(sel, docks) {
    const C = HOLO.C, W = 240, H = 92, half = Math.ceil(sel.length / 2), L = [], R = [];
    const rings = `<g class="ts-orbit" fill="none"><ellipse cx="0" cy="116" rx="236" ry="32" stroke="${C.cyan}" stroke-opacity=".55" stroke-width="2.4" stroke-dasharray="70 16 6 16"/><ellipse class="ts-orbit2" cx="0" cy="590" rx="262" ry="40" stroke="${C.blue}" stroke-opacity=".38" stroke-width="2" stroke-dasharray="4 14"/></g>`;
    sel.map((p, i) => { const a = ANCHOR[p.l] || [0, 300]; return { p, a: [a[0], a[1] + ((i % 3) - 1) * 10] }; }).sort((x, y) => x.a[1] - y.a[1]).forEach((o) => {
      const want = o.a[0] < -4 ? L : o.a[0] > 4 ? R : (L.length <= R.length ? L : R);
      (want.length < half ? want : want === L ? R : L).push(o);
    });
    const place = (arr) => {
      let y = -60; arr.forEach((o) => { o.y = Math.max(y, o.a[1] - H / 2); y = o.y + H + 12; });
      const over = y - 12 - 880; if (over > 0) { arr.forEach((o) => { o.y -= over; }); y = -60; arr.forEach((o) => { o.y = Math.max(y, o.y); y = o.y + H + 12; }); }
    };
    place(L); place(R);
    const card = (o, side) => {
      const p = o.p, x0 = side === 'L' ? -540 : 300, c = SRC_C[p.src] || C.cyan, ex = side === 'L' ? x0 + W : x0, my = r1(o.y + H / 2), elbow = side === 'L' ? -200 : 200;
      const line = `<path class="ts-lead" d="M${ex} ${my}H${elbow}L${o.a[0]} ${o.a[1]}" stroke="${c}"/><circle class="ts-anc" cx="${o.a[0]}" cy="${o.a[1]}" r="5" fill="${c}"/>`;
      const body = `<g class="ts-card" data-b="${p.b}" transform="translate(${x0} ${r1(o.y)})"><rect width="${W}" height="${H}" rx="12" fill="#06112e" fill-opacity=".9" stroke="${c}" stroke-opacity=".8" stroke-width="1.6"/><rect y="12" width="4" height="${H - 24}" rx="2" fill="${c}"/>`
        + `<text x="18" y="26" class="ts-ck">${esc(trunc(`${p.src} · ${p.n}`, 18).toUpperCase())}</text><text x="18" y="60" class="ts-cv">${valOf(p.v)}</text><text x="18" y="81" class="ts-cs">${esc(trunc(p.lab, 26))}</text><circle cx="${W - 18}" cy="20" r="6" class="ts-cb"/></g>`;
      return { line, card: has(p.go) ? `<a href="#${p.go}" aria-label="${esc(`${p.n}: ${p.v}, ${BUCKET[p.b]}. Open ${OS.views[p.go].title}`)}">${body}</a>` : body };
    };
    const all = [...L.map((o) => card(o, 'L')), ...R.map((o) => card(o, 'R'))];
    return rings + all.map((x) => x.line).join('') + all.map((x) => x.card).join('') + (docks ? docksSvg() : '');
  }
  const TAGS = [['all', 'All'], ['opt', 'Optimal'], ['opp', 'Opportunity'], ['pause', 'Plans paused']];
  const rowOf = (p) => `<li data-q="${esc(`${p.n} ${p.src} ${p.v} ${p.lab || ''}`.toLowerCase())}"><a href="#${has(p.go) ? p.go : 'twin'}" style="--c:${SRC_C[p.src]}"><i></i><span><b>${esc(p.n)}</b><small>${esc(p.src)}${p.ex ? ' example' : ''} · ${esc(p.v)}</small></span><em class="ts-tg" data-b="${p.b}">${BUCKET[p.b]}</em></a></li>`;
  const viewSwitch = () => `<div class="ts-top"><div class="ts-view" role="group" aria-label="View">${[['sec', 'Secretary'], ['dash', 'Dashboard']].map(([k, l]) => `<button type="button" data-act="ts-view" data-v="${k}" aria-pressed="${(T.view === 'dash' ? 'dash' : 'sec') === k}">${l}</button>`).join('')}</div></div>`;
  function dashStage(s, sc, TW, L, pts) {
    const P = prefs(), narrow = typeof matchMedia === 'function' && matchMedia('(max-width: 760px)').matches;
    const inSrc = pts.filter((p) => T.dsrc === 'all' || p.src === T.dsrc), shown = inSrc.filter((p) => T.db === 'all' || p.b === T.db), sel = narrow ? [] : pick(shown, 12);
    const SRCS = ['all', ...['Labs', 'Body', 'DNA', 'Gut'].filter((x) => pts.some((p) => p.src === x))], A = aware(s, sc, TW, pts), mk = sc.mk;
    const svg = narrow ? HOLO.dashSvg(T.docks ? docksSvg() : '', '-210 -70 420 960') : HOLO.dashSvg(dashExtra(sel, T.docks), '-560 -70 1120 960');
    return `<section class="card ts-stage ts-dash${P.still || T.pause ? ' still' : ''}" id="ts-stage" data-st="${T.st}" aria-label="${esc(P.name)}, your twin dashboard">
      ${viewSwitch()}
      <div class="ts-rail">
        <div class="ts-score"><span class="ts-k">Myo Score</span><div class="ts-sv"><b class="num">${mk == null ? '—' : mk}</b><small>/100</small></div><i class="ts-meter" aria-hidden="true"><i style="width:${mk || 0}%"></i></i>
          <p>Biology, recovery, training, nutrition and life together. A wellness summary, not a diagnosis.</p></div>
        <div class="ts-srcs" role="group" aria-label="Source">${SRCS.map((x) => `<button type="button" data-act="ts-dsrc" data-s="${x}" aria-pressed="${T.dsrc === x}">${x === 'all' ? 'All' : x} <small>${pts.filter((p) => x === 'all' || p.src === x).length}</small></button>`).join('')}</div>
        <label class="sr" for="ts-dq">Search data points</label><input id="ts-dq" type="search" class="ts-dq" placeholder="Search data points" autocomplete="off">
        <ol class="ts-dp" id="ts-dp" aria-label="Data points">${shown.map(rowOf).join('') || '<li class="ts-none">No data points here yet.</li>'}</ol>
      </div>
      <div class="ts-holo-wrap">
        ${(() => { const m = T.line && T.log.filter((x) => x.who === 'twin').slice(-1)[0]; return m ? `<div class="ts-dsay" aria-live="polite"><span id="ts-say">${esc(m.t)}</span>${m.go ? `<a class="btn ghost sm" href="#${m.go}">${esc(m.label || `Open ${OS.views[m.go].title}`)}</a>` : ''}</div>` : ''; })()}
        <div class="ts-hud"><span class="ts-pts"><i></i>${plural(pts.length, 'data point')} loaded</span><button type="button" class="ts-aw" data-act="ts-tab" data-t="aware">Sensing ${A.on} of ${A.total} sources · what your twin knows</button></div>
        <div class="ts-holo" data-on="${L.filter((l) => l.on).map((l) => l.k).join(' ')}">${svg}</div><p class="sr">Your twin with ${sel.length} data points around it${T.docks ? ' and the four Myo Chip docks marked' : ''}. Every data point is also in the list.</p>
        <div class="ts-dfilt" role="group" aria-label="Show">${TAGS.map(([k, l]) => `<button type="button" data-act="ts-dfilt" data-b="${k}" aria-pressed="${T.db === k}">${l} <small>${inSrc.filter((p) => k === 'all' || p.b === k).length}</small></button>`).join('')}</div>
        <p class="ts-showing">${narrow ? `${shown.length} of ${pts.length} data points in the list below` : `Showing ${sel.length} of ${shown.length} on your twin · all ${shown.length} are in the list`}</p>
        <div class="ts-dctl"><button type="button" class="btn ghost sm" data-act="ts-pause">${icon(T.pause ? 'play' : 'pause', 14)}<span> ${T.pause ? 'Resume motion' : 'Pause motion'}</span></button><button type="button" class="btn ghost sm" data-act="ts-dreset">Reset</button><button type="button" class="btn ghost sm" data-act="ts-docks" aria-pressed="${T.docks}">Myo Chip docks</button></div>
        <p class="ts-tag">${T.docks ? `Squares mark where the Myo Chip would sit: a needle-free concept, not available${has('chip') ? ' · <a href="#chip">See the design</a>' : ''}` : 'A planning model built from your data, not a medical image'}</p>
      </div>
    </section>`;
  }

  /* ── awareness: the twin's model of itself. Not consciousness: what it senses, where its attention is, how sure it is ── */
  function aware(s, sc, TW, pts) {
    const last = (a) => (a.length ? a.slice().sort().slice(-1)[0] : null);
    const labs = (s.markers || []).filter((m) => OS.hasValue && OS.hasValue(m)), labD = last(labs.map((m) => m.date).filter(Boolean));
    const W = s.wear || {}, wk = ((OS.wear && OS.wear.KEYS) || []).filter((k) => W[k] && W[k].days && W[k].days.length), live = !!(TW.C && TW.C.live);
    const D = safe(() => OS.dna.genes(s)), tl = (s.training && s.training.log) || [], meals = s.nutrition && s.nutrition.meals ? Object.keys(s.nutrition.meals).filter((k) => (s.nutrition.meals[k] || []).length) : [];
    const brn = safe(() => OS.brainrec.read().log.length, 0) || 0, moods = Object.keys((s.life && s.life.mood) || {}), gut = safe(() => OS.gut.data().meals.length, 0), set = !(s.profile && s.profile.unset);
    const src = [
      ['Your profile', set ? 'on' : 'off', set ? 'Age, height and weight' : 'Not set up yet', 'profile'],
      ['Lab results', labs.length ? 'on' : 'off', labs.length ? `${plural(labs.length, 'result')}${labD ? `, latest ${fmtDate(labD)}` : ''}` : 'None yet', 'biology'],
      ['Wearable', live ? 'on' : wk.length ? 'old' : 'off', live ? 'Synced in the last 3 days' : wk.length ? 'Has data, but not syncing lately' : 'None connected', 'wearables'],
      ['DNA', D && D.n ? (D.sample ? 'ex' : 'on') : 'off', D && D.n ? `${D.n} variants${D.sample ? ', from the example file' : ''}` : 'No file loaded', 'dna'],
      ['Training log', tl.length ? 'on' : 'off', tl.length ? `${plural(tl.length, 'session')}${last(tl.map((x) => x.date).filter(Boolean)) ? `, last ${fmtDate(last(tl.map((x) => x.date).filter(Boolean)))}` : ''}` : 'Nothing logged', 'training'],
      ['Food log', meals.length ? 'on' : 'off', meals.length ? `${plural(meals.length, 'day')} logged` : 'Nothing logged', 'fuel'],
      ['Mood check-ins', moods.length ? 'on' : 'off', moods.length ? plural(moods.length, 'check-in') : 'None yet', 'mind'],
      ['Brain recordings', brn ? 'on' : 'off', brn ? `${brn} EEG ${brn === 1 ? 'summary' : 'summaries'} saved on this device` : 'No EEG file read yet', 'brainrec'],
      ['Gut log', gut ? 'on' : 'off', gut ? `${plural(gut, 'meal')} logged with symptoms` : 'Nothing logged', 'digest'],
      ['Myo Chip', 'concept', 'A needle-free design, not available yet', 'chip']
    ];
    const att = [];
    (sc.flagged || []).filter((x) => x.e.score != null).sort((a, b) => (b.m.weight || 1) * (100 - b.e.score) - (a.m.weight || 1) * (100 - a.e.score)).slice(0, 2)
      .forEach((x) => att.push([x.m.name, `${x.e.label} at ${`${x.m.value} ${x.m.unit || ''}`.trim()}. Of your lab results, it has one of the biggest gaps from your optimal range once weighted by how much it counts.`, 'biology']));
    if (sc.readiness != null && sc.readiness < 60) att.push(['Readiness', `${sc.readiness} today, below your usual. Your training plan for today takes it into account.`, 'today']);
    const PN = { biology: 'lab results', recovery: 'recovery data', training: 'training log', nutrition: 'food log', life: 'habits or mood check-ins' };
    Object.keys(PN).filter((k) => sc.parts && sc.parts[k] == null).slice(0, 2).forEach((k) => att.push([`No ${PN[k]}`, `Your Myo Score leaves ${k} out until there is data for it.`, { biology: 'biology', recovery: 'wearables', training: 'training', nutrition: 'fuel', life: 'life' }[k]]));
    const per = {}; pts.forEach((p) => { if (p.l) per[p.l] = (per[p.l] || 0) + 1; });
    const conf = LAYERS.map(([k, n]) => { const c = per[k] || 0; return { k, n, c, lvl: c >= 4 ? 'High' : c >= 2 ? 'Medium' : c ? 'Low' : 'None' }; });
    const blind = ((TW.C && TW.C.items) || []).filter((x) => !x[1]).map((x) => [x[0], x[3]]);
    const on = src.filter((x) => x[1] === 'on' || x[1] === 'ex').length;
    return { src, on, total: src.length - 1, att: att.slice(0, 4), conf, blind };
  }
  function awareTab(s, sc, TW, pts) {
    const A = aware(s, sc, TW, pts), P = prefs(), SL = { on: 'Live', ex: 'Example', old: 'Not syncing', off: 'Missing', concept: 'Concept' };
    const link = (go, t) => (go && has(go) ? `<a class="small" href="#${go}">${esc(t || `Open ${OS.views[go].title}`)}</a>` : '');
    return `<div class="grid g-2">
      <section class="card"><div class="card-h"><h2>What ${esc(P.name)} senses about you</h2><span class="muted small">${A.on} of ${A.total} sources</span></div>
        <ul class="ts-sense">${A.src.map(([n, st, d, go]) => `<li><span class="ts-sd" data-s="${st}">${SL[st]}</span><div><b>${esc(n)}</b><small>${esc(d)}</small></div>${link(go, st === 'off' ? 'Add' : 'Open')}</li>`).join('')}</ul></section>
      <section class="card"><div class="card-h"><h2>Where its attention is</h2></div>
        ${A.att.length ? `<ol class="ts-att">${A.att.map(([t, why, go]) => `<li><b>${esc(t)}</b><p class="small">${esc(why)}</p>${link(go)}</li>`).join('')}</ol>` : '<p class="small muted">Nothing stands out: every result Myo has is in range, and every part of your Myo Score has data.</p>'}
        <p class="fine">Attention is worked out on your device from your own data each time you open this page.</p></section>
    </div>
    <section class="card"><div class="card-h"><h2>How sure it is, system by system</h2><span class="muted small">By how many of your data points it has</span></div>
      <ul class="ts-conf">${A.conf.map((c) => `<li><span>${esc(c.n)}</span><i class="ts-cbar" aria-hidden="true"><i style="width:${Math.min(100, Math.round((c.c / 6) * 100))}%"></i></i><b>${c.lvl}</b><small>${plural(c.c, 'data point')}</small></li>`).join('')}</ul>
      <p class="fine">Confidence means how much of your own data Myo has for that system, not how healthy it is.</p></section>
    <div class="grid g-2">
      <section class="card"><div class="card-h"><h2>What it can’t know yet</h2></div>
        <ul class="ts-blind">${A.blind.map(([t, go]) => `<li><span>${esc(t)}</span>${link(go, 'Add')}</li>`).join('')}<li><span>Anything you haven’t measured or told it: how you feel today, your plans, the people in your life</span></li><li><span>Anything that needs a clinician: an exam, a diagnosis, a prescription</span></li></ul></section>
      <section class="card ts-honest"><div class="card-h"><h2>Is ${esc(P.name)} conscious?</h2></div>
        <p class="small"><b>No.</b> ${esc(P.name)} has no feelings, experiences or wants. “Awareness” here means a running model of itself: what it senses about you, where its attention is, how sure it is and what it can’t know, so you can see why it says what it says.</p>
        <ul class="small ts-how"><li>It can’t change its own safety rules. The learning engine can tune plans, never loosen a limit.</li><li>It says “I don’t know” when it has no data, instead of guessing.</li><li>It never diagnoses, and never advises on medicines, supplements or money.</li></ul></section>
    </div>`;
  }

  /* ── the briefing: one line per thing worth knowing today, from every desk ── */
  function brief(s, sc, TW) {
    const P = prefs(), k = dayKey(), out = [];
    const add = (desk, ic, t, go, tone) => { if (P.desks[desk]) out.push({ desk, ic, t, go: go && has(go) ? go : null, tone: tone || null }); };
    const R = OS.procedure ? safe(() => OS.procedure.recovery(s)) : null, paused = !!(R && R.phase === 'recovering');
    // body and recovery
    if (paused) add('body', 'surgery', `Hard training is paused while you recover from ${R.name} (day ${R.daysSince}). Gentle movement only until your surgical team clears you.`, has('surgery') ? 'surgery' : 'mode', 'warn');
    else if (R && R.phase === 'before' && R.daysTo <= 14) add('body', 'calendar', `${R.name} is ${R.daysTo === 1 ? 'tomorrow' : `in ${R.daysTo} days`}. Your pre-surgery checklist is on Care.`, has('surgery') ? 'surgery' : 'care');
    if (sc.readiness != null) add('body', 'heart', `Readiness ${Math.round(sc.readiness)} today: ${sc.readiness >= 75 ? 'a good day to push' : sc.readiness >= 60 ? 'a steady day' : 'recovery comes first today'}.`, 'today');
    else add('body', 'wearable', 'Connect a ring or strap and I can read your recovery every morning.', has('wearables') ? 'wearables' : 'connect');
    const lit = TW.Y.filter((y) => y.score != null).length, gap = TW.C ? TW.C.items.find((x) => !x[1]) : null;
    if (TW.Y.length) add('body', 'twin', `${lit} of ${TW.Y.length} body systems in your twin have your data${gap ? `. Next to add: ${gap[0].charAt(0).toLowerCase()}${gap[0].slice(1)}` : ''}.`, 'twin');
    // coaching
    const items = safe(() => OS.protocol(s, sc), []), done = (s.protocolDone || {})[k] || {}, nd = items.filter((i) => done[i.id]).length, nx = items.find((i) => !done[i.id]);
    if (items.length) add('coach', 'check', `${nd} of ${items.length} protocol actions done${nx ? `. Next: ${nx.title}${nx.time ? ` at ${nx.time}` : ''}` : ''}.`, 'today');
    const ex = (s.training && s.training.session && s.training.session.exercises) || [];
    if (!paused && ex.length) { const all = ex.flatMap((e) => e.sets || []), dn = all.filter((x) => x.done).length; add('coach', 'training', `Today’s session: ${plural(ex.length, 'exercise')}, ${dn} of ${all.length} sets done.`, 'training'); }
    const tg = safe(() => OS.targets(s.profile)), pr = ((s.nutrition && s.nutrition.meals && s.nutrition.meals[k]) || []).reduce((a, m) => a + (Number(m.p) || 0), 0);
    if (tg && tg.p) add('coach', 'fuel', `${Math.round(pr)} of ${tg.p} g protein so far today.`, 'fuel');
    // life management
    if (OS.secretary) {
      const st = safe(() => OS.secretary.status(s)); if (st) add('life', 'secretary', /^Tasks, bills/.test(st[0]) ? 'Your Life manager is empty. Tell me a task in plain words, like “pay rent on the 1st of every month”, and I’ll add it.' : `Life manager: ${st[0]}.`, 'secretary', st[1] === 'warn' ? 'warn' : null);
      const top = safe(() => OS.secretary.next(3), []); if (top.length) add('life', 'check', `Top of your list: ${top.map((x) => `${x.t}${x.late ? ' (overdue)' : ''}`).join('; ')}.`, 'secretary');
      const soon = dayKey(addDays(new Date(), 3)), bills = safe(() => OS.secretary.calendar(), []).filter((e) => e.cat !== 'Task' && e.d >= k && e.d <= soon).sort((a, b) => a.d.localeCompare(b.d));
      if (bills.length) add('life', 'calendar', `Coming round: ${bills.slice(0, 3).map((e) => `${e.title} ${when(e.d)}`).join(', ')}${bills.length > 3 ? ` and ${bills.length - 3} more` : ''}.`, 'secretary');
    }
    const H = (s.life && s.life.habits) || []; if (H.length) add('life', 'target', `${H.filter((h) => (h.log || {})[k]).length} of ${plural(H.length, 'habit')} ticked today.`, 'life');
    if (OS.compass) { const c = safe(() => OS.compass.status(s)); if (c) add('life', 'compass', /^Set a goal/.test(c[0]) ? 'No goals set yet. Pick one part of life and I’ll plan the first week of actions.' : `Goals: ${c[0]}.`, 'compass'); }
    // health and care
    const U = safe(() => OS.care.upcoming(s, 7), []).filter((e) => !e.routine && !['Task', 'Bill', 'Life admin'].includes(e.cat));
    if (U.length) add('care', 'calendar', `This week: ${U.slice(0, 3).map((e) => `${e.title}${e.time ? ` at ${e.time}` : ''} ${when(e.d)}`).join('; ')}.`, 'care');
    const cu = safe(() => OS.areas.checkups(s), []).filter((c) => c.overdue);
    if (cu.length) add('care', 'calendar', `${cu.map((c) => c.label).join(', ')} ${cu.length === 1 ? 'is' : 'are'} due. Book ${cu.length === 1 ? 'it' : 'them'} from Care.`, 'care');
    const m = OS.meds ? safe(() => OS.meds.status(s)) : null; if (m && m[1] === 'warn') add('care', 'meds', `${m[0]}.`, 'meds', 'warn');
    // education
    const ls = OS.learn ? safe(() => OS.learn.status(s)) : null; if (ls) add('learn', 'learn', `Learn biology: ${ls[0].charAt(0).toLowerCase()}${ls[0].slice(1)}.`, 'learn');
    if (has('academy') && OS.academy) { const a = safe(() => OS.academy.status()); add('learn', 'academy', a ? `Myo Academy: ${a[0]}.` : 'Myo Academy has six lessons and five cases when you want to go deeper.', 'academy'); }
    // mind and growth
    const mood = ((s.life && s.life.mood) || {})[k];
    add('mind', 'mind', mood ? `Mood logged today${Number(mood.stress) >= 4 ? '. Stress is high: a five-minute breathing practice may help' : ''}.` : 'How are you today? A ten-second mood check helps me plan your day.', mood && Number(mood.stress) >= 4 && has('practice') ? 'practice' : 'mind');
    const pc = OS.practice ? safe(() => OS.practice.status()) : null; if (pc) add('mind', 'wave', `Mind-body practice: ${pc[0].charAt(0).toLowerCase()}${pc[0].slice(1)}.`, 'practice');
    return out;
  }
  const greet = () => { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'; };
  const spoken = (items, n = 6) => `${greet()}. Here’s your day. ${items.slice(0, n).map((x) => x.t).join(' ')}`;

  /* ── asking: plain words understood on this device, routed to the page that owns them ── */
  const SYS_WORDS = [
    ['heart', /\b(heart|cholesterol|apob|ldl|blood pressure|circulation|cardiovascular)\b/i],
    ['fitness', /\b(lungs?|breathing capacity|vo2|fitness|endurance|stamina)\b/i],
    ['metabolic', /\b(metabolism|metabolic|blood sugar|glucose|a1c|insulin|waist)\b/i],
    ['liver', /\bliver\b/i], ['kidneys', /\bkidneys?\b/i],
    ['brain', /\b(brain|mood|memory|focus|b12|omega)\b/i],
    ['recovery', /\b(sleep|recovery|hrv|tired|fatigue|rested)\b/i],
    ['hormones', /\b(hormones?|thyroid|testosterone|cortisol|tsh)\b/i],
    ['inflammation', /\b(inflammation|immune|immunity|crp|ferritin)\b/i],
    ['muscle', /\b(muscles?|lean mass)\b/i], ['bone', /\b(bones?|vitamin d|calcium|magnesium)\b/i]
  ];
  // words that come before everything else, wherever the twin is asked (this page or the twin on every page)
  function urgent(q) {
    if (/\b(suicid\w*|kill myself|end my life|self[- ]?harm|hurt myself|want to die|better off dead)\b/i.test(q))
      return { say: 'I’m really glad you told me. If you might act on these thoughts, call or text 988 in the US, or your local emergency number, right now. You don’t have to go through this alone.', go: 'emergency', label: 'Open Emergency', crisis: true };
    if (OS.voice && OS.voice.matchHelp && safe(() => OS.voice.matchHelp(q), false))
      return { say: 'Opening Emergency. If anyone is in danger, call your local emergency number now.', go: 'emergency', label: 'Open Emergency', now: true };
    if (/\b(chest (?:pain|hurts|tightness)|heart attack|(?:can'?t|cannot|can’t|hard to|struggling to) breathe|having a stroke|face (?:is )?droop\w*|passed out|unconscious|overdos\w*|bleeding (?:a lot|badly|heavily)|severe allergic|anaphyla\w*)\b/i.test(q) && !/^\s*(?:please\s+)?(?:learn|teach|explain|tell me about|what (?:is|are|causes) (?:an? |the )?(?:chest|heart attack|stroke|overdos|anaphyl|severe)|how (?:do|can|to) .*prevent)|\b(?:risk of|family history of|history of)\b/i.test(q))
      return { say: 'That can be an emergency. If it is happening now, call 911 or your local emergency number. Don’t wait for me. Emergency has the call button and first-aid steps.', go: 'emergency', label: 'Open Emergency', crisis: true };
    return null;
  }
  function route(q, s, sc) {
    const P = prefs(), lower = q.toLowerCase(), R = OS.procedure ? safe(() => OS.procedure.recovery(s)) : null, paused = !!(R && R.phase === 'recovering');
    const ai = has('coach') ? q : null;
    const u = urgent(q); if (u) return u;
    // a task, said the way you'd say it: "remind me to call the dentist Friday", "pay rent on the 1st of every month $1,200"
    const tm = /^(?:please\s+)?(?:add|remind me(?: to)?|remember(?: to)?|to ?do:?|task:?|note to self:?|don'?t let me forget(?: to)?)\s+(.+)$/i.exec(q);
    const verb = /^(?:pay|call|email|text|book|buy|renew|cancel|pick up|drop off|schedule|send|return|file|post|order)\b/i.test(q);
    if ((tm || verb) && OS.secretary && OS.secretary.capture) {
      const x = safe(() => OS.secretary.capture(tm ? tm[1] : q));
      if (x) { const due = x.due ? (/^(today|tomorrow)$/i.test(x.due) ? x.due.toLowerCase() : x.due) : ''; return { say: `Added to your Life manager: “${x.t}”${due ? `, due ${due}${x.time ? ` at ${x.time}` : ''}` : ', in your inbox'}${x.rep ? `, ${x.rep}` : ''}${x.amt != null ? `, $${Number(x.amt).toLocaleString(undefined, { minimumFractionDigits: x.amt % 1 ? 2 : 0, maximumFractionDigits: 2 })}` : ''}.${x.masked ? ' I hid a long number in it.' : ''}`, go: 'secretary', label: 'Open Life manager' }; }
    }
    if (/\b(dose|dosage|should i (?:take|stop|start)|stop taking|start taking|prescri\w*|medication|medicines?|pills?|supplements?|peptides?)\b/i.test(q))
      return { say: 'I can’t advise on medicines, supplements or doses. Your prescriber or pharmacist can. I can show your medicine log and when refills are due.', go: has('meds') ? 'meds' : 'care', label: 'Open medicines' };
    if (/\b(invest\w*|stocks?|crypto\w*|should i buy|retire\w*|401k|mortgage|loan)\b/i.test(q))
      return { say: 'I don’t give financial advice. I can keep your bills, subscriptions and spending organised in the Life manager.', go: 'secretary', label: 'Open Life manager' };
    if (/\b(?:are|r) (?:you|u) (?:conscious|sentient|alive|self[- ]aware|aware|real|a person|human)\b|\b(?:conscious\w*|sentien\w*)\b/i.test(q))
      return { say: `No. I’m not conscious, and I have no feelings or experiences. What I do have is a model of myself: what I sense about you, where my attention is, how sure I am and what I can’t know. The Awareness tab shows it.`, tab: 'aware' };
    if (/\b(what do you know about me|how sure are you|confiden\w*|blind spots?|what can'?t you (?:see|know)|your attention|awareness)\b/i.test(lower)) {
      const TW = twin(s), A = aware(s, sc, TW, points(s, sc, TW)), low = A.conf.filter((c) => c.lvl === 'None' || c.lvl === 'Low').map((c) => c.n.toLowerCase());
      return { say: `I’m sensing ${A.on} of ${A.total} sources about you.${A.att.length ? ` My attention is on ${A.att[0][0]}.` : ''}${low.length ? ` I’m least sure about ${low.slice(0, 2).join(' and ')}.` : ''} The Awareness tab shows the rest.`, tab: 'aware' };
    }
    if (/\b(dashboard|data points?|all my data|my genes|genotypes?|blueprint)\b/i.test(lower)) {
      const TW = twin(s), n = points(s, sc, TW).length; T.db = 'all'; T.dsrc = 'all';
      return { say: n ? `Here’s your dashboard: ${plural(n, 'data point')} from your labs, body, DNA and gut, round your twin. Tap any card to open its page.` : 'Your dashboard is empty for now. Add lab results, a wearable or a DNA file and they’ll appear round your twin.', view: 'dash' };
    }
    if (/\b(?:myo )?chip\b|\bimplant\w*\b|\bpatch\b/i.test(lower))
      return { say: 'The Myo Chip is a concept, not a product yet: one small sealed chip that sits on the skin, with no needle, insertion or injection. It moves between four docks (chest, ear, limb and belly) and would feed your twin heart, breathing, brain-wave, muscle and gut signals. The squares on your dashboard show where it would sit.', view: 'dash', go: has('chip') ? 'chip' : null, label: 'Open the Myo Chip design' };
    if (/^(hi|hello|hey|good (morning|afternoon|evening)|thanks|thank you)\b/i.test(q) && q.length < 40)
      return { say: /thank/i.test(q) ? 'Any time. Tell me what else you need.' : `${greet()}. I’m ${P.name}, your twin. Ask me to plan your day, add a task, coach you or teach you something.` };
    if (/\b(brief\w*|plan my day|my day|today|what'?s (on|up|next)|morning)\b/i.test(lower)) {
      const items = brief(s, sc, twin(s)); return { say: spoken(items, 4), tab: 'today' };
    }
    if (/\b(this week|my week|calendar|schedule|upcoming|next few days)\b/i.test(lower)) {
      const E = week(s), n = E.length; return { say: n ? `${plural(n, 'thing')} in the next seven days. First: ${E.slice(0, 2).map((e) => `${e.title} ${when(e.d)}`).join(', then ')}.` : 'Nothing is booked for the next seven days.', tab: 'week' };
    }
    const sysHit = SYS_WORDS.find(([, re]) => re.test(q));
    if (sysHit) {
      const TW = twin(s), y = TW.Y.find((z) => z.k === sysHit[0]), L = LAYERS.find((l) => l[3].includes(sysHit[0]));
      if (y) {
        const parts = (y.parts || []).map((p) => p.k);
        return { say: parts.length ? `${y.n}: your twin has ${plural(parts.length, 'reading')} here (${parts.slice(0, 4).join(', ')}). It’s a planning model from your data, not a diagnosis. Open the twin to try what-ifs.` : `${y.n}: no data in your twin yet. A blood test or a wearable fills this in.`, go: 'twin', label: 'Open Digital twin', focus: L ? L[0] : null, ai };
      }
    }
    if (/\b(coach|workout|train\w*|exercise|session|gym|lift\w*|run|cardio|stretch\w*|mobility)\b/i.test(lower)) {
      if (paused) return { say: `Hard training is paused while you recover from ${R.name}. Follow the plan your surgical team gave you; your procedure page tracks the recovery.`, go: has('surgery') ? 'surgery' : 'mode', label: 'Open procedure care' };
      const ex = (s.training && s.training.session && s.training.session.exercises) || [];
      return { say: `${sc.readiness != null ? `Readiness is ${Math.round(sc.readiness)}. ` : ''}${ex.length ? `Today’s session has ${plural(ex.length, 'exercise')}: ${ex.slice(0, 3).map((e) => e.name).filter(Boolean).join(', ')}.` : 'No session is planned yet; Training builds one for today.'}`, go: 'training', label: 'Open Training', focus: 'muscle', ai };
    }
    if (/\b(teach|learn\w*|lesson|study|quiz|course|class|academy)\b/i.test(lower)) {
      const ls = OS.learn ? safe(() => OS.learn.status(s)) : null;
      return { say: ls && ls[1] !== 'muted' ? `${ls[0]}. Pick up where you left off in Learn biology.` : 'Learn biology has twelve short units, from molecules to your whole body, using your own numbers where it can.', go: 'learn', label: 'Open Learn biology', focus: 'nerve' };
    }
    if (/\b(goals?|habits?|decide|decision|priorit\w*)\b/i.test(lower)) {
      const c = OS.compass ? safe(() => OS.compass.status(s)) : null;
      return { say: c && !/^Set a goal/.test(c[0]) ? `Goals: ${c[0]}. Goals and decisions plans the week’s actions.` : 'No goals set yet. Goals and decisions turns one goal in any part of life into a week of actions.', go: 'compass', label: 'Open Goals' };
    }
    if (/\b(tasks?|to-?dos?|overdue|bills?|admin|errands?|money|budget|spending|subscriptions?)\b/i.test(lower)) {
      const st = OS.secretary ? safe(() => OS.secretary.status(s)) : null, top = OS.secretary ? safe(() => OS.secretary.next(3), []) : [];
      return { say: `${st ? `${st[0]}.` : ''}${top.length ? ` Top of your list: ${top.map((x) => x.t).join('; ')}.` : ' Your list is clear.'}`, go: 'secretary', label: 'Open Life manager' };
    }
    if (/\b(doctor|appointments?|check-?ups?|dentist|dental|eye exam|optician|hearing|care|screenings?|refills?|visit|clinic)\b/i.test(lower)) {
      const U = safe(() => OS.care.upcoming(s, 30), []).filter((e) => !e.routine && !['Task', 'Bill', 'Life admin'].includes(e.cat)), cu = safe(() => OS.areas.checkups(s), []).filter((c) => c.overdue);
      return { say: `${U.length ? `Next: ${U.slice(0, 2).map((e) => `${e.title} ${when(e.d)}`).join(', then ')}.` : 'Nothing booked in the next 30 days.'}${cu.length ? ` Due: ${cu.map((c) => c.label.toLowerCase()).join(', ')}.` : ''}`, go: 'care', label: 'Open Care' };
    }
    if (/\b(stress\w*|anxious|anxiety|calm|meditat\w*|breath(e|ing)|mindset|journal|lonely|sad|overwhelm\w*)\b/i.test(lower))
      return { say: 'Let’s slow down. Mind-body practice has breathing and meditation from one minute up, and Mind lets you note how you feel.', go: has('practice') ? 'practice' : 'mind', label: 'Open practice', focus: 'nerve' };
    return { say: ai && (window.MYO_CONFIG || {}).myoAi !== 'off' ? 'That one needs a fuller answer. Myo AI coach can take it, with only your summary numbers.' : 'I’m not sure which desk that belongs to. Try “plan my day”, “add …”, “coach me” or “teach me”.', ai: (window.MYO_CONFIG || {}).myoAi === 'off' ? null : ai };
  }
  function week(s) {
    const k = dayKey(), until = dayKey(addDays(new Date(), 6));
    return safe(() => OS.care.upcoming(s, 7), []).filter((e) => !e.routine && e.d >= k && e.d <= until).sort((a, b) => a.d.localeCompare(b.d) || String(a.time || '99').localeCompare(String(b.time || '99')));
  }

  /* ── voice and the hologram's state, changed in place so its animation keeps running ── */
  const LABEL = { idle: 'Ready', speaking: 'Speaking', listening: 'Listening', thinking: 'Thinking' };
  function setState(st) { T.st = st; const el = document.getElementById('ts-stage'); if (el) el.dataset.st = st; const l = document.getElementById('ts-st'); if (l) l.textContent = LABEL[st] || ''; }
  function setLine(t) { T.line = t; const el = document.getElementById('ts-say'); if (el) el.textContent = t; }
  const canSpeak = () => !!(OS.voice && (OS.voice.canSpeak || (OS.caps && OS.caps.tts)));
  function speak(t) {
    setLine(t); if (!canSpeak()) return;
    setState('speaking');
    OS.voice.say(t).then(() => { if (T.st === 'speaking') setState('idle'); });
  }
  function hush() { if (OS.voice) OS.voice.hush(); if (T.st === 'speaking') setState('idle'); }
  function wire() {
    const d = OS.caps && OS.caps.dictation; if (!d || T.wired) return d;
    T.wired = true;
    d.onPartial(({ text }) => { if (!T.listening || OS.current !== 'twinsec') return; const i = document.getElementById('ts-q'); if (i) i.value = `${T.base} ${text}`.trim(); });
    d.onFinal(({ text }) => { if (!T.listening || OS.current !== 'twinsec') return; if (OS.sos && OS.sos.heard && OS.sos.heard(text, 'twinsec')) return; T.base = `${T.base} ${text}`.trim(); const i = document.getElementById('ts-q'); if (i) i.value = T.base; });
    d.onState(({ state }) => {
      if (OS.current !== 'twinsec') return;
      const was = T.listening; if (state === 'listening') { if (was) setState('listening'); return; }
      if (!was) return;
      T.listening = false; if (OS.voice) OS.voice.releaseMic('twinsec'); setState('idle'); markMic();
      const i = document.getElementById('ts-q'), q = ((i && i.value) || T.base).trim(); T.base = ''; if (i) i.value = '';
      if (q) { T.fromVoice = true; respond(q); }
    });
    return d;
  }
  function markMic() { document.querySelectorAll('[data-act="ts-mic"]').forEach((b) => { b.setAttribute('aria-pressed', T.listening); b.classList.toggle('on', T.listening); const sp = b.querySelector('span'); if (sp) sp.textContent = T.listening ? 'Stop and send' : 'Talk'; }); }
  function respond(q) {
    q = String(q || '').replace(/\s+/g, ' ').trim().slice(0, 300); if (!q) return;
    const s = OS.state, sc = OS.scores(s), r = route(q, s, sc), voice = T.fromVoice; T.fromVoice = false;
    T.log = T.log.concat([{ who: 'you', t: q }, { who: 'twin', t: r.say, go: r.go && has(r.go) ? r.go : null, label: r.label, ai: r.ai || null, crisis: !!r.crisis }]).slice(-12);
    if (r.focus !== undefined && r.focus !== null) T.focus = r.focus;
    if (r.tab) T.tab = r.tab;
    if (r.view) T.view = r.view;
    T.line = r.say;
    if (r.now && r.go) { OS.go(r.go); return; }
    OS.render();
    if (voice || prefs().talk) speak(r.say);
  }

  /* ── pieces ── */
  const CHIPS = ['Plan my day', 'Add call the dentist on Friday', 'Coach me', 'Teach me something', 'What’s this week?', 'How is my sleep?', 'What do you know about me?', 'Show my dashboard'];
  function stage(s, sc, TW, L, items) {
    const P = prefs(), lit = L.filter((l) => l.on).length, d = OS.caps && OS.caps.dictation, line = T.line || `${greet()}. I’m ${P.name}, your twin. ${items.length ? items[0].t : 'Ask me anything about your day.'}`;
    return `<section class="card ts-stage${P.still ? ' still' : ''}" id="ts-stage" data-st="${T.st}" aria-label="${esc(P.name)}, your twin">
      ${viewSwitch()}
      <div class="ts-holo-wrap">
        <div class="ts-holo" data-on="${L.filter((l) => l.on).map((l) => l.k).join(' ')}"${T.focus ? ` data-focus="${T.focus}"` : ''} role="img" aria-label="Hologram of your twin. ${lit} of ${L.length} body-system layers lit because Myo has your data there.">${HOLO.svg()}</div>
        <div class="ts-wave" aria-hidden="true">${'<i></i>'.repeat(11)}</div>
        <p class="ts-tag">Lit where Myo has your data · a planning model, not a medical image</p>
      </div>
      <div class="ts-side">
        <div class="ts-who"><span class="ts-name">${esc(P.name)}</span><span class="ts-st" id="ts-st">${LABEL[T.st] || 'Ready'}</span></div>
        <p class="ts-say" id="ts-say" aria-live="polite">${esc(line)}</p>
        <div class="ts-btns">
          ${canSpeak() ? `<button class="btn sm" data-act="ts-brief">${icon('speaker', 15)}<span> Read my day aloud</span></button><button class="btn ghost sm" data-act="ts-hush">${icon('pause', 15)}<span> Stop</span></button>` : ''}
          ${d ? `<button class="btn ghost sm" data-act="ts-mic" aria-pressed="${T.listening}">${icon('mic', 15)}<span>${T.listening ? 'Stop and send' : 'Talk'}</span></button>` : ''}
        </div>
        <form class="ts-ask" data-submit="ts-ask" autocomplete="off"><label for="ts-q" class="sr">Tell ${esc(P.name)} what you need</label>
          <input id="ts-q" name="q" maxlength="300" placeholder="Tell ${esc(P.name)} what you need" enterkeyhint="send"><button class="btn sm" type="submit">${icon('send', 15)}<span class="sr">Send</span></button></form>
        <div class="ts-chips">${CHIPS.map((c) => `<button type="button" data-act="ts-try" data-q="${esc(c)}">${esc(c)}</button>`).join('')}</div>
        ${T.log.length ? `<ol class="ts-log" aria-label="Conversation">${T.log.slice(-6).map((m) => `<li class="${m.who}"><span>${esc(m.t)}</span>${m.who === 'twin' && (m.go || m.ai) ? `<span class="ts-acts">${m.go ? `<a class="btn ghost sm" href="#${m.go}">${esc(m.label || `Open ${OS.views[m.go].title}`)}</a>` : ''}${m.ai && !m.crisis ? `<button class="btn ghost sm" data-act="ts-ai" data-q="${esc(m.ai)}">${icon('coach', 14)} Ask Coach</button>` : ''}</span>` : ''}</li>`).join('')}</ol>` : ''}
        <div class="ts-lg" role="group" aria-label="Body-system layers">${L.map((l) => `<button type="button" data-act="ts-layer" data-l="${l.k}" aria-pressed="${T.focus === l.k}" style="--c:${l.c}"><i></i><b>${esc(l.n)}</b><small>${l.on ? 'your data' : 'no data yet'}</small></button>`).join('')}</div>
      </div>
    </section>`;
  }
  function focusCard(L) {
    const l = L.find((x) => x.k === T.focus); if (!l) return '';
    return `<section class="card ts-focus" style="--c:${l.c}"><div class="card-h"><h2><i class="ts-dotc"></i>${esc(l.n)}</h2><button class="link small" data-act="ts-layer" data-l="${l.k}">Show all layers</button></div>
      <p class="small">${l.parts.length ? `Your twin reads ${esc(l.parts.join(', '))} here.` : 'Your twin has no data here yet.'} The light shows where Myo has your data, not whether anything is good or bad.</p>
      <div class="ar-links"><a class="btn ghost sm" href="#twin">${icon('twin', 14)} Open Digital twin</a>${l.go !== 'twin' ? `<a class="btn ghost sm" href="#${l.go}">${icon(OS.views[l.go].icon, 14)} Open ${esc(OS.views[l.go].title)}</a>` : ''}</div></section>`;
  }
  const DESK_LINKS = {
    body: ['twin', 'record', 'insights', 'whole', 'lifeos', 'optimize'],
    coach: ['training', 'exercises', 'ar', 'recovery', 'fuel', 'techlab', 'coach'],
    life: ['secretary', 'compass', 'care', 'family', 'work', 'journal', 'office'],
    care: ['care', 'meds', 'record', 'report', 'emergency'],
    learn: ['learn', 'pathways', 'academy', 'explorer', 'atlas', 'doctor', 'evidence', 'aibio'],
    mind: ['mind', 'practice', 'mindset', 'sleep', 'social']
  };
  const DESK_WHAT = {
    body: 'Keeps your twin current and tells you what to add next so it learns you faster.',
    coach: 'Plans training, food and recovery around how your body is today, and steps back after surgery.',
    life: 'Captures tasks in plain words, keeps bills and renewals on time, and turns goals into a week of actions.',
    care: 'Tracks appointments, check-ups and refills, and gets you ready for each visit.',
    learn: 'Teaches your own body, from molecules to whole systems, with your numbers wherever it can.',
    mind: 'Checks in on mood and stress and points you to a practice that fits the time you have.'
  };
  function todayTab(items) {
    if (!items.length) return '<section class="card"><p class="small muted">Every desk is switched off in settings. Turn one on under How it works.</p></section>';
    const by = DESKS.map(([k, n]) => [k, n, items.filter((x) => x.desk === k)]).filter((g) => g[2].length);
    return `<section class="card"><div class="card-h"><h2>Your briefing</h2>${canSpeak() ? `<button class="link small" data-act="ts-brief">Read it aloud</button>` : ''}</div>
      ${by.map(([k, n, xs]) => `<h3 class="ts-desk">${esc(n)}</h3><ul class="ts-brief">${xs.map((x) => `<li class="${x.tone === 'warn' ? 'warn' : ''}"><span class="ts-ic">${icon(x.ic, 17)}</span><p>${esc(x.t)}</p>${x.go ? `<a class="btn ghost sm" href="#${x.go}">Open</a>` : '<span></span>'}</li>`).join('')}</ul>`).join('')}
      <p class="fine">Built on this device from your own pages each time you open it. Nothing here is a diagnosis; readings are coloured only by whether they need your attention today, never as an alarm.</p></section>`;
  }
  function desksTab(s) {
    const P = prefs();
    return `<div class="ts-desks">${DESKS.map(([k, n]) => {
      const links = DESK_LINKS[k].filter(has);
      return `<section class="card"><div class="card-h"><h2>${esc(n)}</h2>${P.desks[k] ? pill('good', 'In your briefing') : pill('muted', 'Off')}</div><p class="small">${esc(DESK_WHAT[k])}</p>
        <div class="ar-links">${links.map((r) => `<a class="btn ghost sm" href="#${r}">${icon(OS.views[r].icon, 14)} ${esc(OS.views[r].title)}</a>`).join('')}</div></section>`;
    }).join('')}</div>`;
  }
  function weekTab(s) {
    const E = week(s), days = [...Array(7)].map((_, i) => dayKey(addDays(new Date(), i)));
    return `<section class="card"><div class="card-h"><h2>The next seven days</h2>${E.length ? `<button class="btn ghost sm" data-act="ts-ics">${icon('calendar', 14)} Add to my calendar</button>` : ''}</div>
      ${days.map((d) => { const xs = E.filter((e) => e.d === d); return `<div class="ts-day"><h3>${d === days[0] ? 'Today' : d === days[1] ? 'Tomorrow' : esc(new Date(`${d}T12:00`).toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' }))}</h3>${xs.length ? `<ul>${xs.map((e) => `<li><span class="num">${esc(e.time || '')}</span><span>${esc(e.title)}</span>${pill('muted', esc(e.cat || ''))}${e.go && has(e.go) ? `<a class="link small" href="#${e.go}">Open</a>` : ''}</li>`).join('')}</ul>` : '<p class="fine">Nothing booked.</p>'}</div>`; }).join('')}
      <p class="fine">From Care and calendar: appointments, check-ups, tasks, bills and goal actions. Daily routines are left out to keep it short; they stay on Care.</p></section>`;
  }
  function howTab() {
    const P = prefs();
    return `<div class="grid g-2">
      <section class="card"><h2>How your twin works</h2>
        <ul class="ts-how">
          <li><b>One twin, every desk.</b> It reads the pages Myo already has (your twin, Today, Training, Life manager, Goals, Care, Learn biology, Mind) and briefs you from them. It keeps no copy of your data.</li>
          <li><b>Understood on your device.</b> What you type or say is matched to a desk here, on your device. “Add …” and “remind me to …” become tasks in the Life manager.</li>
          <li><b>Myo AI only when you ask.</b> Anything else can go to Myo AI coach with one tap, under its usual rule: summary numbers only, never your Life manager, Goals, Mind or DNA text.</li>
          <li><b>The hologram.</b> A gender-neutral figure drawn from your twin. A layer lights up when Myo has your data for that system. It never shows good or bad colours and never raises an alarm.</li>
          <li><b>What it never does.</b> Diagnose, advise on medicines, supplements or doses, or give financial advice. After surgery it keeps hard training paused until your surgical team clears you.</li>
          <li><b>Voice.</b> Speech is turned into words by your browser’s speech service (Google in Chrome, Microsoft in Edge, Apple in Safari) or by Claude. Myo keeps only the words, never a recording.</li>
          <li><b>Dashboard.</b> Every data point Myo holds (labs, body measures, DNA and gut) floats round your twin, linked to the body system it belongs to. Filter by Optimal, Opportunity or Plans paused, or search the list. It’s a wellness summary, not a diagnosis.</li>
          <li><b>Awareness, not consciousness.</b> The Awareness tab is the twin’s model of itself: what it senses about you, where its attention is, how sure it is and what it can’t know. It isn’t conscious and has no feelings.</li>
          <li><b>Myo Chip docks.</b> The squares on the dashboard mark where the needle-free Myo Chip would sit (chest, ear, limb and belly). It’s a design, not a product: nothing is measured by it yet.</li>
          <li><b>Privacy.</b> Only these settings are stored, on this device. The conversation is kept for this visit only and is never stored or sent.</li>
        </ul></section>
      <section class="card"><h2>Settings</h2>
        <form class="stack-sm" data-submit="ts-set">
          <label class="field">Your twin’s name<input name="name" maxlength="24" value="${esc(P.name)}"></label>
          <fieldset class="ts-fs"><legend>Desks in your briefing</legend>${DESKS.map(([k, n]) => `<label class="ts-chk"><input type="checkbox" name="d_${k}" ${P.desks[k] ? 'checked' : ''}> ${esc(n)}</label>`).join('')}</fieldset>
          <label class="ts-chk"><input type="checkbox" name="talk" ${P.talk ? 'checked' : ''}> Read typed replies aloud too</label>
          <label class="ts-chk"><input type="checkbox" name="still" ${P.still ? 'checked' : ''}> Keep the hologram still (less motion)</label>
          <button class="btn sm" type="submit">Save settings</button>
        </form></section></div>`;
  }

  OS.register('twinsec', {
    title: 'Twin secretary', icon: 'twinsec',
    mount(root) {
      const q = root && root.querySelector('#ts-dq'), list = root && root.querySelector('#ts-dp');
      if (q && list) q.addEventListener('input', () => { const v = q.value.trim().toLowerCase(); list.querySelectorAll('li[data-q]').forEach((li) => { li.hidden = !!v && !li.dataset.q.includes(v); }); });
      return () => { if (location.hash.slice(1) === 'twinsec') return; hush(); if (T.listening) { T.listening = false; const d = OS.caps && OS.caps.dictation; if (d) d.stop().catch(() => {}); if (OS.voice) OS.voice.releaseMic('twinsec'); } T.st = 'idle'; };
    },
    render(s, sc) {
      const TW = twin(s), L = layerData(TW.Y), items = brief(s, sc, TW);
      const pts = points(s, sc, TW), tabs = [['today', 'Today'], ['desks', 'Desks'], ['week', 'Week'], ['aware', 'Awareness'], ['how', 'How it works']], tab = tabs.some((x) => x[0] === T.tab) ? T.tab : 'today';
      const body = tab === 'desks' ? desksTab(s) : tab === 'week' ? weekTab(s) : tab === 'aware' ? awareTab(s, sc, TW, pts) : tab === 'how' ? howTab() : todayTab(items);
      return `${OS.ui.head('Your digital twin, your life secretary', 'Twin secretary', `A hologram of you, built from your own data, that briefs you, coaches you, teaches you and keeps life admin moving. Type or talk to it.${s.sample ? ' You are looking at the sample member’s data.' : ''}`, `<a class="btn ghost sm" href="#twin">${icon('twin', 14)} Digital twin</a>`)}
        ${T.view === 'dash' ? dashStage(s, sc, TW, L, pts) : `${stage(s, sc, TW, L, items)}${focusCard(L)}`}
        <div class="seg kt-tabs" role="tablist" aria-label="Twin secretary">${tabs.map(([k, l]) => `<button role="tab" aria-selected="${tab === k}" data-act="ts-tab" data-t="${k}">${l}</button>`).join('')}</div>
        ${body}`;
    }
  });

  OS.act('ts-tab', (el) => { T.tab = el.dataset.t; OS.render(); if (el.closest && el.closest('#ts-stage')) { const b = document.querySelector('[role="tablist"][aria-label="Twin secretary"]'); if (b) b.scrollIntoView({ behavior: 'smooth', block: 'start' }); } });
  OS.act('ts-view', (el) => { T.view = el.dataset.v === 'dash' ? 'dash' : 'sec'; OS.render(); });
  OS.act('ts-dsrc', (el) => { T.dsrc = el.dataset.s || 'all'; OS.render(); });
  OS.act('ts-dfilt', (el) => { T.db = el.dataset.b || 'all'; OS.render(); });
  OS.act('ts-pause', () => { T.pause = !T.pause; OS.render(); });
  OS.act('ts-dreset', () => { T.db = 'all'; T.dsrc = 'all'; T.pause = false; T.docks = true; OS.render(); });
  OS.act('ts-docks', () => { T.docks = !T.docks; OS.render(); });
  OS.act('ts-ask', (f) => { const q = String(new FormData(f).get('q') || ''); respond(q); const i = document.getElementById('ts-q'); if (i) i.focus(); });
  OS.act('ts-try', (el) => respond(el.dataset.q));
  OS.act('ts-layer', (el) => { T.focus = T.focus === el.dataset.l ? null : el.dataset.l; OS.render(); });
  OS.act('ts-brief', () => { const s = OS.state, items = brief(s, OS.scores(s), twin(s)); speak(spoken(items)); });
  OS.act('ts-hush', () => hush());
  OS.act('ts-ai', (el) => { const q = el.dataset.q; OS.go('coach'); setTimeout(() => { if (OS.coachSend) OS.coachSend(q); }, 150); });
  // must start straight from the click: nothing awaited before d.start()
  OS.act('ts-mic', () => {
    const d = wire(); if (!d) return;
    if (!T.listening) {
      hush(); const i = document.getElementById('ts-q'); T.base = i ? i.value.trim() : ''; T.listening = true;
      if (OS.voice) OS.voice.claimMic('twinsec'); setState('listening'); markMic();
      d.start().catch((e) => { T.listening = false; if (OS.voice) OS.voice.releaseMic('twinsec'); setState('idle'); markMic(); if (e && e.code === 'not_granted') { OS.caps.dictation = null; OS.toast('Microphone access was declined. You can still type.'); OS.render(); } });
    } else d.stop().catch(() => {});
  });
  OS.act('ts-ics', () => {
    const E = week(OS.state); if (!E.length || !OS.care || !OS.care.ics) return;
    const text = OS.care.ics(E.map((e) => ({ d: e.d, time: e.time, dur: 30, title: e.title, where: e.where, desc: 'From Myo' }))), name = `myo-week-${dayKey()}.ics`, dl = OS.caps && OS.caps.downloads;
    if (dl) { dl.save({ filename: name, data: text }).then(() => OS.toast('Calendar file saved')).catch(() => {}); return; }
    const url = URL.createObjectURL(new Blob([text], { type: 'text/calendar' })), a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000);
    OS.toast('Calendar file downloaded: open it to add the week');
  });
  OS.act('ts-set', (f) => {
    const fd = new FormData(f), desks = {}; DESKS.forEach(([k]) => { desks[k] = fd.get(`d_${k}`) === 'on'; });
    write({ ...read(), name: String(fd.get('name') || '').replace(/[<>]/g, '').trim().slice(0, 24) || 'Myo', desks, talk: fd.get('talk') === 'on', still: fd.get('still') === 'on' });
    OS.render(); OS.toast('Settings saved on this device');
  });

  OS.twinsec = {
    read, points,
    // for the twin that follows the member around (js/twinlive.js): its name and settings, the hologram drawing, the
    // day’s lines, and an answer to a request, understood on this device by the same rules as this page
    prefs, urgent, holo: () => HOLO.svg(), lit: (s) => layerData(twin(s).Y).filter((l) => l.on).map((l) => l.k),
    lines: (s) => brief(s, OS.scores(s), twin(s)), greet,
    ask(q) { q = String(q || '').replace(/\s+/g, ' ').trim().slice(0, 300); if (!q) return null; const r = route(q, OS.state, OS.scores(OS.state)); return { ...r, go: r.go && has(r.go) ? r.go : null }; },
    // the twin figure with the Myo Chip docks, for the Myo chip page
    figure(on) { return `<div class="ts-holo ts-fig" data-on="${esc((on || []).join(' '))}">${HOLO.dashSvg(docksSvg(), '-210 -70 420 960')}</div>`; },
    // the hologram lit where Myo has data, and its layers (name, colour, page, lit), for the Health dashboard (js/dashboard.js)
    body(s) { const L = layerData(twin(s).Y); return { html: `<div class="ts-holo dsh-holo" data-on="${L.filter((l) => l.on).map((l) => l.k).join(' ')}" role="img" aria-label="Hologram of your body. ${L.filter((l) => l.on).length} of ${L.length} body-system layers lit because Myo has your data there.">${HOLO.svg()}</div>`, layers: L }; },
    mark() { return `<svg viewBox="-70 -70 140 140" xmlns="http://www.w3.org/2000/svg" focusable="false" aria-hidden="true"><rect x="-62" y="-62" width="124" height="124" rx="30" fill="${HOLO.C.navy}" stroke="${HOLO.C.ice}" stroke-opacity=".7" stroke-width="2"/>${[-34, -12, 12, 34].map((p) => `<path d="M${p} -62v-6M${p} 62v6M-62 ${p}h-6M62 ${p}h6" stroke="${HOLO.C.sky}" stroke-width="3" stroke-linecap="round"/>`).join('')}<g>${HOLO.dial(36, { sw: 5, ticks: 48 })}</g><circle r="9" fill="${HOLO.C.teal}"/></svg>`; },
    status(s) { const TW = twin(s), lit = TW.Y.filter((y) => y.score != null).length; return TW.Y.length ? [`${lit} of ${TW.Y.length} systems lit · ask me anything`, lit >= 6 ? 'good' : 'muted'] : ['Your twin, briefing your day', 'muted']; }
  };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — STRAP: one live connection to a Bluetooth heart-rate strap or watch, shared by every page ═══
   Live sensors (js/stream.js) runs its own recording session. This is the lighter link that stays up while the member
   moves between pages, so the live twin (js/twinlive.js) can beat in time with them and the Breath lab
   (js/breathlab.js) can see how far their pulse swings with each breath.
   Standard Bluetooth Heart Rate service (GATT 0x180D). Needs a browser with Web Bluetooth (Chrome or Edge on a computer
   or Android); iPhone browsers don't have it. Beats are kept in memory for ten minutes and never stored or sent. */
(function () {
  'use strict';
  const subs = [];
  const L = { hr: null, at: 0, name: '', state: 'off', beats: [] };   // beats: [seconds, RR in ms]
  let dev = null, ch = null;
  const now = () => performance.now() / 1000;
  const tell = () => subs.slice().forEach((f) => { try { f(L); } catch (e) { if (OS.logError) OS.logError('strap', e && e.message, 'listener'); } });
  function take(m) {
    if (!m || m.contact === false || !(m.hr > 25 && m.hr < 240)) return;
    const t = now(); L.hr = Math.round(m.hr); L.at = t;
    // several RR intervals can arrive together: the last one ends now, earlier ones end before it
    let end = t; const add = [];
    for (let i = m.rr.length - 1; i >= 0; i--) { const rr = m.rr[i]; if (rr > 270 && rr < 2200) add.unshift([end, rr]); end -= rr / 1000; }
    L.beats = L.beats.concat(add).filter((b) => b[0] > t - 600);
    tell();
  }
  const onVal = (e) => take(OS.stream.parseHRM(e.target.value));
  function gone() { L.state = 'off'; L.hr = null; dev = null; ch = null; tell(); }
  OS.strap = {
    get ok() { return !!(navigator.bluetooth && navigator.bluetooth.requestDevice && OS.stream && OS.stream.parseHRM); },
    get on() { return L.state === 'on'; },
    get name() { return L.name; },
    get state() { return L.state; },
    // the live pulse, or null when nothing has arrived for eight seconds
    get hr() { return L.state === 'on' && L.hr && now() - L.at < 8 ? L.hr : null; },
    beats: (sinceSec) => L.beats.filter((b) => b[0] >= now() - sinceSec),
    now,
    onChange(f) { subs.push(f); return () => { const i = subs.indexOf(f); if (i >= 0) subs.splice(i, 1); }; },
    async connect() {
      if (!this.ok) throw new Error('This browser can’t connect to a strap. Use Chrome or Edge on a computer or an Android phone.');
      if (L.state === 'on') return L.name;
      L.state = 'connecting'; tell();
      try {
        dev = await navigator.bluetooth.requestDevice({ filters: [{ services: ['heart_rate'] }] });
        const gatt = await dev.gatt.connect(), svc = await gatt.getPrimaryService('heart_rate');
        ch = await svc.getCharacteristic('heart_rate_measurement');
        ch.addEventListener('characteristicvaluechanged', onVal); await ch.startNotifications();
        dev.addEventListener('gattserverdisconnected', gone);
        L.name = dev.name || 'Heart-rate strap'; L.state = 'on'; L.beats = []; tell();
        return L.name;
      } catch (e) {
        gone();
        if (e && e.name === 'NotFoundError') throw new Error('No strap chosen.');
        throw new Error('The strap didn’t connect. Check it is on your skin and not connected to another app.');
      }
    },
    disconnect() {
      try { if (ch) { ch.removeEventListener('characteristicvaluechanged', onVal); ch.stopNotifications().catch(() => {}); } if (dev) { dev.removeEventListener('gattserverdisconnected', gone); if (dev.gatt.connected) dev.gatt.disconnect(); } } catch { /* already gone */ }
      gone();
    },
    _take: take
  };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — METABOLIC TEST: what a breath-by-breath test says about your engine and your fuel ═══
   A metabolic (VO₂max) test measures the oxygen you use and the carbon dioxide you make, breath by breath. This page
   reads the data file or the report from any analyser and works out, on this device:
   Results  · VO₂max, the two breathing thresholds, where fat use peaks, oxygen per heartbeat, resting calories
   Fuel     · fat and carbohydrate burned at any pulse, and what a session of any length costs
   Zones    · three training zones set by the member's own thresholds instead of 220 minus age
   Add      · a CSV or text export from the analyser, or the numbers typed from the report
   Method   · the published equations, what they can't tell, sources
   Methods: fat and carbohydrate from Péronnet and Massicotte (1991); resting calories from Weir (1949); first threshold
   as the bend in CO₂ against O₂ (V-slope, Beaver 1986); second as the bend in breathing against CO₂; VO₂max as the
   highest 30-second average. Myo's own code; it works with files from any maker and is affiliated with none.
   Privacy: tests stay on this device (localStorage "myo-metab"), are in "Download my data" and go with "Delete my data".
   Only a VO₂max the member chooses to use across Myo joins their record. Fitness information, not a heart or lung test. */
(function () {
  'use strict';
  const { esc, icon, pill, dayKey, fmtDate } = OS;
  const KEY = 'myo-metab';
  const read = () => { try { const d = JSON.parse(localStorage.getItem(KEY) || '{}'); return { tests: Array.isArray(d && d.tests) ? d.tests : [] }; } catch { return { tests: [] }; } };
  const write = (d) => { try { localStorage.setItem(KEY, JSON.stringify({ tests: d.tests.slice(-24) })); } catch { OS.toast('This device is out of room, so Myo couldn’t save that.'); } };
  const MB = { tab: 'res', id: null, ex: false, hr: null, min: 45, err: '', msg: '' };
  const TABS = [['res', 'Results'], ['fuel', 'Fuel'], ['zones', 'Zones'], ['add', 'Add a test'], ['how', 'How it works']];
  const SRC = {
    beaver: ['A new method for detecting anaerobic threshold by gas exchange', 3087938, 'Beaver 1986'],
    peronnet: ['Table of nonprotein respiratory quotient: an update', 1645211, 'Péronnet 1991'],
    weir: ['New methods for calculating metabolic rate with special reference to protein metabolism', 15394301, 'Weir 1949'],
    achten: ['Determination of the exercise intensity that elicits maximal fat oxidation', 11782653, 'Achten 2002'],
    mandsager: ['Association of cardiorespiratory fitness with long-term mortality among adults undergoing exercise treadmill testing', 30646252, 'Mandsager 2018'],
    friend: ['Updated reference standards for cardiorespiratory fitness measured with cardiopulmonary exercise testing: data from the FRIEND registry', 34809986, 'Kaminsky 2022']
  };
  const cite = (...k) => `<span class="mtb-cite">${k.map((x) => `<a href="https://pubmed.ncbi.nlm.nih.gov/${SRC[x][1]}/" target="_blank" rel="noopener" title="${esc(SRC[x][0])}">${esc(SRC[x][2])}</a>`).join(' ')}</span>`;
  const mean = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : null);
  const r1 = (x) => Math.round(x * 10) / 10;

  /* ── the science: litres a minute in, grams and kilocalories a minute out ── */
  // energy per gram is set so the total matches the measured energy of a litre of oxygen (4.69 kcal burning fat, 5.05
  // burning carbohydrate); carbohydrate is counted as glucose, as in the equations
  const KF = 9.42, KC = 3.71;
  // above a ratio of 1 the extra CO₂ comes from buffering acid, not from fuel, so everything counts as carbohydrate
  function fuel(vo2, vco2) {
    const rer = vco2 / vo2;
    if (rer >= 1) { const kcal = 5.05 * vo2; return { rer, fat: 0, carb: kcal / KC, fatK: 0, carbK: kcal, kcal }; }
    const fat = Math.max(0, 1.6946 * vo2 - 1.7012 * vco2), carb = Math.max(0, 4.585 * vco2 - 3.2255 * vo2);
    return { rer, fat, carb, fatK: fat * KF, carbK: carb * KC, kcal: fat * KF + carb * KC };
  }
  const restKcal = (vo2, vco2) => (3.941 * vo2 + 1.106 * vco2) * 1440;
  // one bend in a straight line: least squares on [1, x, max(0, x − c)], trying every point as the bend
  function bend(x, y) {
    const n = x.length; if (n < 10) return null;
    const fit = (cols) => {
      const m = cols.length, A = cols.map((a) => cols.map((b) => a.reduce((s, v, i) => s + v * b[i], 0)).concat(a.reduce((s, v, i) => s + v * y[i], 0)));
      for (let i = 0; i < m; i++) { let p = i; for (let j = i + 1; j < m; j++) if (Math.abs(A[j][i]) > Math.abs(A[p][i])) p = j; if (Math.abs(A[p][i]) < 1e-12) return null; [A[i], A[p]] = [A[p], A[i]]; for (let j = 0; j < m; j++) if (j !== i) { const f = A[j][i] / A[i][i]; for (let k = i; k <= m; k++) A[j][k] -= f * A[i][k]; } }
      const b = A.map((row, i) => row[m] / row[i]); let sse = 0;
      for (let i = 0; i < n; i++) { const e = y[i] - cols.reduce((s, c, k) => s + c[i] * b[k], 0); sse += e * e; }
      return { b, sse };
    };
    const one = x.map(() => 1), base = fit([one, x]); let best = null;
    const lo = Math.max(3, Math.floor(n * 0.2)), hi = n - lo;
    for (let i = lo; i < hi; i++) { const F = fit([one, x, x.map((v) => Math.max(0, v - x[i]))]); if (F && (!best || F.sse < best.sse)) best = { ...F, at: x[i] }; }
    if (!best || !base) return null;
    // the bend counts only when the line steepens and two lines fit clearly better than one
    return best.b[2] > 0.08 * Math.abs(best.b[1]) && best.sse < base.sse * 0.75 ? { at: best.at, before: best.b[1], after: best.b[1] + best.b[2] } : null;
  }
  // rows: {t seconds, hr, vo2, vco2 (L/min), ve (L/min)} → averages over `sec` seconds
  function bins(rows, sec) {
    const out = [], by = new Map();
    rows.forEach((r) => { const k = Math.floor(r.t / sec); if (!by.has(k)) by.set(k, []); by.get(k).push(r); });
    [...by.keys()].sort((a, b) => a - b).forEach((k) => { const g = by.get(k), av = (f) => { const v = g.map((r) => r[f]).filter((z) => Number.isFinite(z)); return v.length ? mean(v) : null; }; const vo2 = av('vo2'), vco2 = av('vco2'); if (vo2 && vco2) out.push({ t: (k + 0.5) * sec, vo2, vco2, hr: av('hr'), ve: av('ve') }); });
    return out;
  }
  function analyse(rows, kg, type) {
    const B = bins(rows, 10), W = bins(rows, 30);
    if (B.length < 3) throw new Error('That file has too little data: a test needs at least a few minutes of oxygen and carbon dioxide readings.');
    if (type === 'rest') {
      const v = mean(B.map((b) => b.vo2)), c = mean(B.map((b) => b.vco2));
      return { type, rmr: Math.round(restKcal(v, c)), rer: +(c / v).toFixed(2), restHr: B.some((b) => b.hr) ? Math.round(mean(B.map((b) => b.hr).filter(Boolean))) : null, mins: Math.round((B[B.length - 1].t - B[0].t) / 60) };
    }
    const pk = W.slice().sort((a, b) => b.vo2 - a.vo2)[0] || B[B.length - 1], peakL = pk.vo2;
    // only the rising part of the test: warm-up from the lowest point, up to the peak
    const end = B.reduce((m, b, i) => (b.vo2 > B[m].vo2 ? i : m), 0); let start = 0; for (let i = 0; i <= end * 0.4; i++) if (B[i].vo2 < B[start].vo2) start = i;
    const R = B.slice(start, end + 1).sort((a, b) => a.vo2 - b.vo2);
    const hrAt = (v) => { const N = R.filter((b) => b.hr && Math.abs(b.vo2 - v) <= peakL * 0.08); return N.length ? Math.round(mean(N.map((b) => b.hr))) : null; };
    const withVe = R.filter((b) => b.ve);
    let v2 = null; const b2 = withVe.length > 12 ? bend(withVe.map((b) => b.vco2), withVe.map((b) => b.ve)) : null;
    if (b2) { const n = withVe.reduce((m, b) => (Math.abs(b.vco2 - b2.at) < Math.abs(m.vco2 - b2.at) ? b : m)); v2 = n.vo2 > peakL * 0.6 ? n.vo2 : null; }
    const low = v2 ? R.filter((b) => b.vo2 <= v2) : R.filter((b) => b.vo2 <= peakL * 0.9), b1 = low.length > 10 ? bend(low.map((b) => b.vo2), low.map((b) => b.vco2)) : null;
    const v1 = b1 && b1.at < (v2 || peakL) * 0.97 ? b1.at : null;
    const F = R.map((b) => ({ ...b, ...fuel(b.vo2, b.vco2) })), smooth = F.map((b, i) => mean(F.slice(Math.max(0, i - 2), i + 3).map((z) => z.fat))), mi = smooth.reduce((m, v, i) => (v > smooth[m] ? i : m), 0);
    const hrs = B.map((b) => b.hr).filter(Boolean), step = Math.max(1, Math.floor(F.length / 60));
    return { type: 'ex', kg, peakL: +peakL.toFixed(2), vo2max: kg ? r1((peakL * 1000) / kg) : null, hrMax: hrs.length ? Math.round(Math.max(...hrs)) : null, rerMax: +(pk.vco2 / pk.vo2).toFixed(2),
      vt1: v1 ? { hr: hrAt(v1), pct: Math.round((v1 / peakL) * 100) } : null, vt2: v2 ? { hr: hrAt(v2), pct: Math.round((v2 / peakL) * 100) } : null,
      fatMax: smooth[mi] > 0.05 ? { hr: F[mi].hr ? hrAt(F[mi].vo2) : null, g: +smooth[mi].toFixed(2), pct: Math.round((F[mi].vo2 / peakL) * 100) } : null,
      o2pulse: pk.hr ? r1((peakL * 1000) / pk.hr) : null, mins: Math.round((B[B.length - 1].t - B[0].t) / 60),
      pts: F.filter((b, i) => i % step === 0).map((b) => [b.hr ? Math.round(b.hr) : null, +b.vo2.toFixed(3), +b.vco2.toFixed(3)]) };
  }

  /* ── reading a file from any analyser: comma, semicolon or tab; one or two header rows; L, mL or mL/kg ── */
  function parseFile(text, kg) {
    const lines = text.replace(/^\uFEFF/, '').split(/\r?\n/).filter((l) => l.trim());
    const D = [';', '\t', ','].map((c) => [c, lines.slice(0, 40).reduce((m, l) => Math.max(m, l.split(c).length), 0)]).sort((a, b) => b[1] - a[1])[0][0];
    const cells = lines.map((l) => l.split(D).map((x) => x.trim().replace(/^"|"$/g, '')));
    const nm = (x) => String(x || '').toLowerCase().replace(/[₂²]/g, '2').replace(/v[̇'’]|v̇/g, 'v').replace(/\s+/g, ' ');
    const isV = (x) => /(^|[^a-z])v ?\.?o2/.test(nm(x)) && !/(max|peak|pred|%|\/hr|pulse)/.test(nm(x)), isC = (x) => /v ?\.?co2/.test(nm(x)) && !/(ve ?\/|\/ ?v|%)/.test(nm(x));
    const h = cells.findIndex((row) => row.some(isV) && row.some(isC));
    if (h < 0) throw new Error('Myo couldn’t find oxygen (VO2) and carbon dioxide (VCO2) columns in that file. Export the breath-by-breath or averaged data as CSV, or type the numbers from the report below.');
    const units = cells[h + 1] && cells[h + 1].some((c) => /ml|l\/|bpm|min/i.test(c)) ? cells[h + 1] : [], head = cells[h].map((c, i) => `${nm(c)} ${nm(units[i])}`);
    const num = (x) => { if (x == null) return null; let z = String(x).trim(); if (D !== ',' && /^-?\d+,\d+$/.test(z)) z = z.replace(',', '.'); const v = parseFloat(z); return Number.isFinite(v) ? v : null; };
    const time = (x) => { const p = String(x || '').trim().split(':').map(Number); return p.length > 1 && p.every(Number.isFinite) ? p.reduce((a, b) => a * 60 + b, 0) : num(x); };
    const find = (f) => head.findIndex(f), perKg = (x) => /kg/.test(x);
    const iv = [find((x) => isV(x) && !perKg(x)), find((x) => isV(x))].find((i) => i >= 0), ic = [find((x) => isC(x) && !perKg(x)), find((x) => isC(x))].find((i) => i >= 0);
    const it = find((x) => /^(t|time|elapsed|duration|ex time|time_s|seconds)\b/.test(x)), ih = find((x) => /(^hr\b|heart|bpm|pulse rate)/.test(x) && !/\/ ?hr/.test(x)), ie = find((x) => /^(ve|v\.e|v e|minute vent|ventilation)\b/.test(x) && !/\//.test(x.split(' ')[0]));
    const body = cells.slice(h + 1), scale = (i) => {
      const v = body.map((r) => num(r[i])).filter((z) => z != null && z > 0), mx = v.length ? Math.max(...v) : 0;
      if (perKg(head[i]) || (mx >= 12 && mx < 110)) { if (!kg) throw new Error('That file gives oxygen per kilogram. Add your weight in your profile first.'); return kg / 1000; }
      return mx >= 110 ? 0.001 : 1;
    };
    const sv = scale(iv), sc = scale(ic), tmax = it >= 0 ? Math.max(...body.map((r) => time(r[it]) || 0)) : 0, tm = it >= 0 && tmax < 60 && body.length > 40 && !String((body[1] || [])[it]).includes(':') ? 60 : 1;
    const rows = body.map((r, i) => ({ t: it >= 0 ? (time(r[it]) || 0) * tm : i * 5, vo2: (num(r[iv]) || 0) * sv, vco2: (num(r[ic]) || 0) * sc, hr: ih >= 0 ? num(r[ih]) || null : null, ve: ie >= 0 ? num(r[ie]) || null : null })).filter((r) => r.vo2 > 0.08 && r.vo2 < 9 && r.vco2 > 0.05 && r.vco2 < 11);
    if (rows.length < 12) throw new Error('That file has too few usable readings.');
    return rows;
  }

  /* ── an example test so the page can be explored before a real one (labelled everywhere) ── */
  function example(kg = 82) {
    const rows = []; let a = 9; const rnd = () => { a = (a * 16807) % 2147483647; return a / 2147483647 - 0.5; };
    for (let t = 0; t <= 720; t += 5) {
      const v = 0.9 + 3.04 * (t / 720), c = 0.72 + 0.87 * (Math.min(v, 2.1) - 0.9) + 1.15 * Math.max(0, Math.min(v, 3.2) - 2.1) + 1.6 * Math.max(0, v - 3.2), c2 = 0.72 + 0.87 * 1.2 + 1.15 * 1.1;
      rows.push({ t, vo2: v + rnd() * 0.05, vco2: c + rnd() * 0.05, ve: 3 + 26 * c + 20 * Math.max(0, c - c2) + rnd() * 1.5, hr: Math.round(94 + 92 * ((v - 0.9) / 3.04) + rnd() * 2) });
    }
    return { id: 'example', d: dayKey(), src: 'Example', ...analyse(rows, kg, 'ex') };
  }

  /* ── reading back a test: fuel at any pulse ── */
  function fuelAt(T, hr) {
    const P = (T.pts || []).filter((p) => p[0]).sort((a, b) => a[0] - b[0]); if (P.length < 4) return null;
    const near = P.map((p) => [Math.abs(p[0] - hr), p]).sort((a, b) => a[0] - b[0]).slice(0, 5).map((x) => x[1]);
    return fuel(mean(near.map((p) => p[1])), mean(near.map((p) => p[2])));
  }
  function zones(T) {
    if (!T.vt1 || !T.vt1.hr) return null;
    const a = T.vt1.hr, b = T.vt2 && T.vt2.hr, m = T.hrMax;
    return [['Easy', `Below ${a}`, 'You can talk in full sentences. Builds endurance with little fatigue: most weekly minutes belong here.'],
      ['Steady', b ? `${a} to ${b}` : `Above ${a}`, 'Short sentences only. Tempo work and race pace for longer events.'],
      ['Hard', b ? `Above ${b}${m ? ` (up to ${m})` : ''}` : 'Needs your second threshold', 'A few words at a time. Intervals: a small share of the week, with easy days around them.']];
  }

  /* ── pieces ── */
  const all = () => read().tests.slice().sort((a, b) => a.d.localeCompare(b.d));
  const current = () => { const L = all().filter((t) => t.type !== 'rest'); if (MB.ex || !L.length) return MB.ex ? example(OS.state.profile && OS.state.profile.weightKg) : null; return L.find((t) => t.id === MB.id) || L[L.length - 1]; };
  const exTag = (T) => (T.id === 'example' ? '<span class="chip">Example, not your data</span>' : `<span class="muted small">${esc(fmtDate ? fmtDate(T.d) : T.d)} · ${esc(T.src || 'Test')}</span>`);
  const tile = (l, v, u, note) => `<div class="mtb-t"><span>${esc(l)}</span><b class="num">${v == null ? '—' : esc(v)}</b><small>${esc(u || '')}</small>${note ? `<em>${note}</em>` : ''}</div>`;
  const empty = () => `<section class="card"><div class="card-h"><h2>No metabolic test yet</h2></div>
      <p>A metabolic test is the mask test on a treadmill or bike. It takes about 10 to 15 minutes and shows how much oxygen you can use, where your body switches from mostly fat to mostly carbohydrate, and the pulse where training gets hard. Gyms, universities, sports clinics and some health clubs offer it.</p>
      <div class="row"><button class="btn" data-act="mtb-tab" data-t="add">${icon('upload', 16)} Add my test</button><button class="btn ghost" data-act="mtb-example">See an example</button></div>
      <p class="fine">A maximal test pushes you to your limit. If you have heart, lung or blood-pressure problems, chest pain, or you are pregnant or recovering from surgery, ask your clinician first.</p></section>`;

  // two lines in one unit: energy from fat and from carbohydrate, a minute, against pulse
  function chart(T) {
    const P = (T.pts || []).filter((p) => p[0]).sort((a, b) => a[0] - b[0]); if (P.length < 6) return '';
    // one point for every three beats, each averaged with its neighbours, so the line shows the trend and not single breaths
    const G = new Map(); P.forEach((p) => { const k = Math.round(p[0] / 3) * 3; if (!G.has(k)) G.set(k, []); G.get(k).push(p); });
    const Q = [...G.keys()].sort((a, b) => a - b).map((k) => [k, mean(G.get(k).map((z) => z[1])), mean(G.get(k).map((z) => z[2]))]); if (Q.length < 5) return '';
    const S = Q.map((p, i) => { const g = Q.slice(Math.max(0, i - 1), i + 2), F = fuel(mean(g.map((z) => z[1])), mean(g.map((z) => z[2]))); return [p[0], F.fatK, F.carbK]; });
    const W = 640, H = 250, L = 38, Rr = 104, Tt = 14, B = 30, x0 = S[0][0], x1 = S[S.length - 1][0], ym = Math.ceil(Math.max(...S.map((p) => Math.max(p[1], p[2]))) / 5) * 5, X = (v) => L + ((v - x0) / (x1 - x0)) * (W - L - Rr), Y = (v) => H - B - (v / ym) * (H - B - Tt);
    const path = (k) => S.map((p, i) => `${i ? 'L' : 'M'}${X(p[0]).toFixed(1)} ${Y(p[k]).toFixed(1)}`).join(''), e = S[S.length - 1];
    const mark = (hr, t, dy) => (hr && hr > x0 && hr < x1 ? `<line x1="${X(hr)}" x2="${X(hr)}" y1="${Tt}" y2="${H - B}" class="mtb-th"/><text x="${X(hr) + 4}" y="${Tt + dy}" class="mtb-tl">${t}</text>` : '');
    const ticks = []; for (let h = Math.ceil(x0 / 20) * 20; h <= x1; h += 20) ticks.push(h);
    const grid = []; for (let v = 0; v <= ym; v += ym > 15 ? 5 : 2.5) grid.push(v);
    return `<figure class="mtb-fig"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Energy from fat and from carbohydrate against pulse. The fuel table on this page has the same numbers." data-mtb-chart="${esc(JSON.stringify({ S: S.map((p) => [p[0], +p[1].toFixed(1), +p[2].toFixed(1)]), L, W, Rr, x0, x1 }))}">
        ${grid.map((v) => `<line x1="${L}" x2="${W - Rr}" y1="${Y(v)}" y2="${Y(v)}" class="mtb-g"/><text x="${L - 6}" y="${Y(v) + 4}" text-anchor="end" class="mtb-ax">${v}</text>`).join('')}
        ${ticks.map((h) => `<text x="${X(h)}" y="${H - 10}" text-anchor="middle" class="mtb-ax">${h}</text>`).join('')}
        ${mark(T.fatMax && T.fatMax.hr, 'Most fat', 10)}${mark(T.vt1 && T.vt1.hr, 'Threshold 1', 24)}${mark(T.vt2 && T.vt2.hr, 'Threshold 2', 10)}
        <path d="${path(1)}" class="mtb-l1"/><path d="${path(2)}" class="mtb-l2"/>
        <circle cx="${X(e[0])}" cy="${Y(e[1])}" r="4" class="mtb-d1"/><circle cx="${X(e[0])}" cy="${Y(e[2])}" r="4" class="mtb-d2"/>
        <text x="${X(e[0]) + 9}" y="${Y(e[1]) + 4}" class="mtb-dl">Fat</text><text x="${X(e[0]) + 9}" y="${Y(e[2]) + 4}" class="mtb-dl">Carbohydrate</text>
        <line class="mtb-x" y1="${Tt}" y2="${H - B}" visibility="hidden"/></svg><div class="mtb-tip" hidden></div>
      <figcaption class="fine">Kilocalories a minute, by pulse (beats a minute)</figcaption></figure>`;
  }

  function resTab(s) {
    const T = current(), rest = all().filter((t) => t.type === 'rest').slice(-1)[0]; if (!T && !rest) return empty();
    let out = '';
    if (T) {
      const L = OS.longevity, sex = s.profile && s.profile.sex, age = s.profile && s.profile.age, fa = L && T.vo2max && sex ? L.fitnessAge(sex, T.vo2max) : null, used = s.longevity && +s.longevity.vo2 === T.vo2max;
      out += `<section class="card"><div class="card-h"><h2>Your engine</h2>${exTag(T)}</div>
        <div class="mtb-ts">${tile('VO₂max', T.vo2max, 'mL/kg/min', fa && age ? `typical at age ${Math.round(fa)}` : '')}${tile('Threshold 1', T.vt1 && T.vt1.hr, 'beats a minute', T.vt1 ? `${T.vt1.pct}% of your maximum` : 'not clear in this test')}${tile('Threshold 2', T.vt2 && T.vt2.hr, 'beats a minute', T.vt2 ? `${T.vt2.pct}% of your maximum` : 'not clear in this test')}${tile('Most fat used at', T.fatMax && T.fatMax.hr, 'beats a minute', T.fatMax && T.fatMax.g ? `${T.fatMax.g} g of fat a minute` : '')}${tile('Highest pulse', T.hrMax, 'beats a minute')}${T.o2pulse ? tile('Oxygen a heartbeat', T.o2pulse, 'mL at your peak') : ''}</div>
        <ul class="small bc-ref">
          <li><b>VO₂max</b> is the most oxygen you can use. Higher fitness goes with longer life in large studies.${cite('mandsager')}${fa && age ? ` Yours is typical of someone aged ${Math.round(fa)}${age > fa + 0.5 ? `, ${Math.round(age - fa)} years younger than you` : ''}.${cite('friend')}` : ''}</li>
          <li><b>Threshold 1</b> is where breathing first picks up. Below it you can go for hours.${cite('beaver')}</li>
          <li><b>Threshold 2</b> is where breathing runs away from you. Above it the clock is ticking.</li>
          ${T.rerMax && T.rerMax < 1.05 ? '<li>Your breathing ratio stayed under 1.05 at the end, so you may not have reached your true maximum. Treat VO₂max as a minimum.</li>' : ''}</ul>
        ${T.id !== 'example' && T.vo2max ? `<div class="row"><button class="btn ${used ? 'ghost' : ''} sm" data-act="mtb-use" ${used ? 'disabled' : ''}>${used ? `${icon('check', 15)} Used across Myo` : 'Use this VO₂max across Myo'}</button><span class="fine">Longevity, Full body check, Optimize and your twin will use it instead of an estimate.</span></div>` : ''}</section>`;
    }
    if (rest) out += `<section class="card"><div class="card-h"><h2>At rest</h2><span class="muted small">${esc(rest.d)} · ${esc(rest.src)}</span></div>
        <div class="mtb-ts">${tile('Resting calories', rest.rmr ? rest.rmr.toLocaleString() : null, 'kcal a day')}${rest.rer ? tile('Breathing ratio', rest.rer, 'CO₂ ÷ O₂', rest.rer <= 0.8 ? 'mostly fat' : rest.rer >= 0.9 ? 'mostly carbohydrate' : 'a mix') : ''}${rest.restHr ? tile('Pulse', rest.restHr, 'beats a minute') : ''}</div>
        <p class="small">What your body burns lying still all day, before moving or eating.${cite('weir')} The ratio at rest changes with your last meals, so it says what you burned that morning, not what kind of body you have.</p></section>`;
    const E = all().filter((t) => t.type !== 'rest');
    if (E.length > 1) out += `<section class="card"><div class="card-h"><h2>Test to test</h2></div><div class="tbl-wrap"><table class="tbl compact"><caption class="sr">Your metabolic tests over time</caption><thead><tr><th scope="col">Date</th><th scope="col">VO₂max</th><th scope="col">Threshold 1</th><th scope="col">Threshold 2</th><th scope="col">Most fat at</th><th scope="col"><span class="sr">Open</span></th></tr></thead><tbody>${E.slice().reverse().map((t) => `<tr><th scope="row">${esc(t.d)}</th><td class="num">${t.vo2max == null ? '—' : t.vo2max}</td><td class="num">${(t.vt1 && t.vt1.hr) || '—'}</td><td class="num">${(t.vt2 && t.vt2.hr) || '—'}</td><td class="num">${(t.fatMax && t.fatMax.hr) || '—'}</td><td><button class="link small" data-act="mtb-open" data-id="${esc(t.id)}">Open</button></td></tr>`).join('')}</tbody></table></div><p class="fine">Compare tests done on the same machine, at the same time of day, with similar meals before. Different analysers can differ by several percent.</p></section>`;
    if (T && T.id !== 'example') out += `<div class="row"><button class="btn ghost sm danger-t" data-act="mtb-del" data-id="${esc(T.id)}">Delete this test</button></div>`;
    return out;
  }
  function fuelTab() {
    const T = current(); if (!T) return empty();
    const P = (T.pts || []).filter((p) => p[0]); if (P.length < 6) return `<section class="card"><div class="card-h"><h2>Fuel needs the data file</h2></div><p>This test was typed from a report. Add the analyser’s data file and Myo can work out fat and carbohydrate at every pulse.</p><div class="row"><button class="btn" data-act="mtb-tab" data-t="add">Add the file</button></div></section>`;
    const lo = Math.min(...P.map((p) => p[0])), hi = Math.max(...P.map((p) => p[0])), hr = Math.max(lo, Math.min(hi, MB.hr || (T.fatMax && T.fatMax.hr) || Math.round((lo + hi) / 2))); MB.hr = hr;
    const rows = []; for (let h = Math.ceil(lo / 10) * 10; h <= hi; h += 10) rows.push([h, fuelAt(T, h)]);
    return `<section class="card"><div class="card-h"><h2>What you burn, and where</h2>${exTag(T)}</div>${chart(T)}
        <p class="small">The harder you work, the more of your energy comes from carbohydrate. Fat use climbs, peaks, then falls away.${cite('achten', 'peronnet')}</p></section>
      <section class="card"><div class="card-h"><h2>Plan a session</h2></div>
        <div class="mtb-plan"><label>Pulse <b class="num" id="mtb-hrv">${hr}</b><input type="range" min="${lo}" max="${hi}" value="${hr}" data-change="mtb-plan" data-k="hr" id="mtb-hr"></label><label>Minutes <input type="number" min="5" max="600" step="5" value="${MB.min}" data-change="mtb-plan" data-k="min" id="mtb-min"></label></div>
        <div id="mtb-plan-out">${planOut(T, hr)}</div>
        <p class="fine">For steady work at one pulse. On long sessions pulse drifts up and fuel shifts toward fat. More fat burned in a session does not by itself mean more fat lost: that depends on food and activity across the week.</p></section>
      <section class="card"><details><summary><b>The same numbers as a table</b></summary><div class="tbl-wrap"><table class="tbl compact"><caption class="sr">Fuel by pulse</caption><thead><tr><th scope="col">Pulse</th><th scope="col">Calories a minute</th><th scope="col">Fat, g a minute</th><th scope="col">Carbohydrate, g a minute</th><th scope="col">Share from fat</th></tr></thead><tbody>${rows.map(([h, F]) => `<tr><th scope="row">${h}</th><td class="num">${r1(F.kcal)}</td><td class="num">${F.fat.toFixed(2)}</td><td class="num">${F.carb.toFixed(2)}</td><td class="num">${Math.round((F.fatK / F.kcal) * 100)}%</td></tr>`).join('')}</tbody></table></div></details></section>`;
  }
  function planOut(T, hr) {
    const F = fuelAt(T, hr), m = MB.min; if (!F) return '';
    return `<div class="mtb-ts">${tile('Energy', Math.round(F.kcal * m).toLocaleString(), 'kcal')}${tile('Carbohydrate', Math.round(F.carb * m), 'grams')}${tile('Fat', Math.round(F.fat * m), 'grams')}${tile('Share from fat', `${Math.round((F.fatK / F.kcal) * 100)}%`, 'of the energy')}</div>`;
  }
  function zonesTab(s) {
    const T = current(); if (!T) return empty();
    const Z = zones(T), R = OS.procedure ? OS.procedure.recovery(s) : null, paused = R && R.phase === 'recovering', age = s.profile && s.profile.age;
    if (!Z) return `<section class="card"><div class="card-h"><h2>No thresholds in this test</h2></div><p>Myo couldn’t see a clear first threshold. If your report gives one, add the test again and type the pulse at each threshold.</p><div class="row"><button class="btn" data-act="mtb-tab" data-t="add">Add from the report</button></div></section>`;
    return `${paused ? `<div class="banner warn" role="status">Hard training is paused while you recover from ${esc(R.name)}. Stay with what your surgical team allows; these zones will be here when they clear you.</div>` : ''}
      <section class="card"><div class="card-h"><h2>Your three zones</h2>${exTag(T)}</div>
        <ol class="mtb-z">${Z.map(([n, r, d], i) => `<li data-z="${i + 1}"><b>${n}</b><span class="num">${esc(r)}</span><p class="small">${esc(d)}</p></li>`).join('')}</ol>
        ${age && T.hrMax ? `<p class="small">The usual shortcut, 220 minus age, would put your highest pulse at ${220 - age}. Your test reached ${T.hrMax}.</p>` : ''}
        <div class="row"><a class="btn ghost sm" href="#training">Open Training</a><a class="btn ghost sm" href="#twinlive">Watch my pulse live</a></div>
        <p class="fine">Retest after 8 to 12 weeks of regular training: thresholds move before VO₂max does.</p></section>`;
  }
  function addTab(s) {
    const kg = s.profile && s.profile.weightKg;
    const f = (id, l, u, extra = '') => `<label class="field" for="mtb-${id}"><span>${l} <em>${u}</em></span><input id="mtb-${id}" name="${id}" type="number" step="any" ${extra}></label>`;
    return `${MB.err ? `<div class="banner warn" role="alert">${esc(MB.err)}</div>` : ''}
      <section class="card"><div class="card-h"><h2>From the analyser’s file</h2></div>
        <p class="small">Ask the test center for the data export: a CSV or text file with a row every breath or every few seconds. Myo needs oxygen (VO₂) and carbon dioxide (VCO₂); pulse, breathing (VE) and time make it more useful. The file is read on this device and only the results are kept.</p>
        <div class="mtb-up"><label class="field" for="mtb-type"><span>What kind of test?</span><select id="mtb-type"><option value="ex">Exercise test, getting harder</option><option value="rest">Resting test, lying still</option></select></label>
        <label class="btn">${icon('upload', 16)} Choose the file<input type="file" class="sr" accept=".csv,.txt,.tsv,text/csv,text/plain" data-change="mtb-file"></label></div>
        <p class="fine">${kg ? `Uses your weight from your profile: ${kg} kg.` : 'Add your weight in your <a href="#profile">profile</a> first, so Myo can work out oxygen per kilogram.'}</p></section>
      <section class="card"><div class="card-h"><h2>From the printed report</h2></div>
        <form data-submit="mtb-save" class="mtb-form" autocomplete="off">
          <label class="field" for="mtb-d"><span>Test date</span><input id="mtb-d" name="d" type="date" value="${dayKey()}" max="${dayKey()}" required></label>
          ${f('vo2max', 'VO₂max', 'mL/kg/min', 'min="10" max="95"')}${f('vt1', 'Pulse at threshold 1', 'VT1 or aerobic threshold', 'min="50" max="220"')}${f('vt2', 'Pulse at threshold 2', 'VT2, RCP or anaerobic threshold', 'min="60" max="230"')}${f('hrMax', 'Highest pulse', 'bpm', 'min="80" max="235"')}${f('fat', 'Pulse where fat use peaks', 'FatMax', 'min="50" max="220"')}${f('rmr', 'Resting calories', 'kcal a day', 'min="600" max="5000"')}
          <div class="row"><button class="btn" type="submit">Save</button></div></form>
        <p class="fine">Fill in only what your report shows.</p></section>`;
  }
  function howTab() {
    return `<section class="card"><div class="card-h"><h2>How Myo reads it</h2></div><ul class="small bc-ref">
        <li><b>Fuel.</b> Burning fat uses more oxygen for each carbon dioxide than burning carbohydrate, so the two gases together show the mix.${cite('peronnet')} Once you make more carbon dioxide than you use oxygen, Myo counts everything as carbohydrate, because the extra comes from buffering acid.</li>
        <li><b>Threshold 1.</b> The point where carbon dioxide starts to climb faster than oxygen.${cite('beaver')} Myo looks for one clear bend and says nothing if there isn’t one.</li>
        <li><b>Threshold 2.</b> The point where breathing starts to climb faster than carbon dioxide.</li>
        <li><b>VO₂max.</b> The highest 30-second average.</li>
        <li><b>Resting calories.</b> Weir’s equation, scaled to a day.${cite('weir')}</li></ul></section>
      <section class="card"><div class="card-h"><h2>What it can’t tell you</h2></div><ul class="small bc-ref">
        <li>It is a fitness reading. It does not check for heart or lung disease; a hospital exercise test with an ECG and a doctor does that.</li>
        <li>Two people can place a threshold a few beats apart from the same data. Use a range, not a single beat.</li>
        <li>Meals, coffee, sleep, heat and the machine all move the numbers.</li>
        <li>A mask test measures; a watch estimates. If they disagree, trust the mask.</li></ul></section>
      <section class="card"><div class="card-h"><h2>Sources</h2></div><ol class="ai-src">${Object.values(SRC).map(([t, p, l]) => `<li><a href="https://pubmed.ncbi.nlm.nih.gov/${p}/" target="_blank" rel="noopener">${esc(t)}</a> <span class="muted small">${esc(l)}</span></li>`).join('')}</ol>
        <p class="fine">Works with exports from any metabolic analyser. Myo isn’t affiliated with any maker. Your tests stay on this device unless you choose to use a VO₂max across Myo.</p></section>`;
  }

  OS.register('metab', {
    title: 'Metabolic test', icon: 'flame',
    render(s) {
      const T = current(), body = { res: resTab, fuel: fuelTab, zones: zonesTab, add: addTab, how: howTab }[MB.tab](s);
      return `${OS.ui.head('Body · breath and fuel', 'Metabolic test', 'Your VO₂max, thresholds and fuel use from a breath-by-breath test, read on this device.', T && T.id === 'example' ? '<button class="btn ghost sm" data-act="mtb-example">Close the example</button>' : '')}
        <div class="seg kt-tabs" role="tablist" aria-label="Metabolic test">${TABS.map(([k, l]) => `<button role="tab" aria-selected="${MB.tab === k}" class="${MB.tab === k ? 'on' : ''}" data-act="mtb-tab" data-t="${k}">${l}</button>`).join('')}</div>${body}`;
    },
    mount(root) {
      const svg = root.querySelector('[data-mtb-chart]'), sl = root.querySelector('#mtb-hr'), off = [];
      if (sl) { const f = () => setPlan('hr', sl.value); sl.addEventListener('input', f); off.push(() => sl.removeEventListener('input', f)); }
      if (svg) {
        const C = JSON.parse(svg.dataset.mtbChart), tip = svg.parentElement.querySelector('.mtb-tip'), ln = svg.querySelector('.mtb-x');
        const mv = (e) => {
          const b = svg.getBoundingClientRect(), vx = ((e.clientX - b.left) / b.width) * C.W, hr = C.x0 + ((vx - C.L) / (C.W - C.L - C.Rr)) * (C.x1 - C.x0); if (hr < C.x0 - 2 || hr > C.x1 + 2) return lv();
          const p = C.S.reduce((m, q) => (Math.abs(q[0] - hr) < Math.abs(m[0] - hr) ? q : m)), px = C.L + ((p[0] - C.x0) / (C.x1 - C.x0)) * (C.W - C.L - C.Rr);
          ln.setAttribute('x1', px); ln.setAttribute('x2', px); ln.setAttribute('visibility', 'visible');
          tip.innerHTML = `<b>${p[0]} bpm</b><span><i class="mtb-k1"></i>Fat ${p[1]} kcal/min</span><span><i class="mtb-k2"></i>Carbohydrate ${p[2]} kcal/min</span>`; tip.hidden = false; tip.style.left = `${Math.min(74, Math.max(2, (px / C.W) * 100))}%`;
        };
        const lv = () => { tip.hidden = true; ln.setAttribute('visibility', 'hidden'); };
        svg.addEventListener('pointermove', mv); svg.addEventListener('pointerleave', lv); off.push(() => { svg.removeEventListener('pointermove', mv); svg.removeEventListener('pointerleave', lv); });
      }
      return () => off.forEach((f) => f());
    }
  });
  function setPlan(k, v) {
    if (k === 'hr') MB.hr = +v; else MB.min = Math.max(5, Math.min(600, +v || 45));
    const T = current(), o = document.getElementById('mtb-plan-out'), h = document.getElementById('mtb-hrv'); if (h) h.textContent = MB.hr; if (o && T) o.innerHTML = planOut(T, MB.hr);
  }
  OS.change('mtb-plan', (el) => setPlan(el.dataset.k, el.value));
  OS.act('mtb-tab', (el) => { MB.tab = TABS.some(([k]) => k === el.dataset.t) ? el.dataset.t : 'res'; MB.err = ''; OS.render(); });
  OS.act('mtb-example', () => { MB.ex = !MB.ex; MB.hr = null; if (MB.ex) MB.tab = 'res'; OS.render(); });
  OS.act('mtb-open', (el) => { MB.id = el.dataset.id; MB.hr = null; OS.render(); });
  OS.act('mtb-del', (el) => { const d = read(); d.tests = d.tests.filter((t) => t.id !== el.dataset.id); write(d); MB.id = null; OS.render(); OS.toast('Test deleted from this device'); });
  OS.act('mtb-use', () => { const T = current(); if (!T || T.id === 'example' || !T.vo2max || !OS.longevity) return; OS.update((s) => { OS.longevity.ensure(s).vo2 = T.vo2max; }); OS.toast(`VO₂max ${T.vo2max} is now used across Myo`); });
  function keep(T) { const d = read(); d.tests.push(T); write(d); MB.ex = false; MB.id = T.type === 'rest' ? MB.id : T.id; MB.hr = null; MB.tab = 'res'; MB.err = ''; OS.render(); OS.toast('Test saved on this device'); }
  OS.change('mtb-file', (el) => {
    const f = el.files && el.files[0], type = (document.getElementById('mtb-type') || {}).value === 'rest' ? 'rest' : 'ex'; el.value = ''; if (!f) return;
    if (f.size > 12e6) { MB.err = 'That file is too large for a metabolic test export.'; OS.render(); return; }
    f.text().then((t) => { const kg = OS.state.profile && +OS.state.profile.weightKg || null; keep({ id: `t${Date.now()}`, d: dayKey(new Date(f.lastModified || Date.now())), src: 'Analyser file', ...analyse(parseFile(t, kg), kg, type) }); })
      .catch((e) => { MB.err = (e && e.message) || 'Myo couldn’t read that file.'; OS.render(); });
  });
  OS.act('mtb-save', (form) => {
    const fd = new FormData(form), n = (k) => { const v = parseFloat(fd.get(k)); return Number.isFinite(v) ? v : null; }, vo2max = n('vo2max'), a = n('vt1'), b = n('vt2'), hrMax = n('hrMax'), fat = n('fat'), rmr = n('rmr');
    if ([vo2max, a, b, hrMax, fat, rmr].every((v) => v == null)) { MB.err = 'Add at least one number from the report.'; OS.render(); return; }
    if ((a && b && a >= b) || (b && hrMax && b > hrMax)) { MB.err = 'Check the pulses: threshold 1 should be below threshold 2, and both below your highest pulse.'; OS.render(); return; }
    const d = String(fd.get('d') || dayKey()), pct = (h) => (h && hrMax ? Math.round((h / hrMax) * 100) : null), id = `t${Date.now()}`;
    if (rmr) { const D = read(); D.tests.push({ id: `${id}r`, d, src: 'Report', type: 'rest', rmr: Math.round(rmr) }); write(D); }
    if ([vo2max, a, b, hrMax, fat].some((v) => v != null)) keep({ id, d, src: 'Report', type: 'ex', vo2max, hrMax, vt1: a ? { hr: a, pct: pct(a) } : null, vt2: b ? { hr: b, pct: pct(b) } : null, fatMax: fat ? { hr: fat } : null, pts: [] });
    else { MB.tab = 'res'; MB.err = ''; OS.render(); OS.toast('Test saved on this device'); }
  });

  OS.metab = { read, fuel, bend, analyse, parseFile, example, fuelAt, zones, restKcal,
    status() { const L = all().filter((t) => t.type !== 'rest'), T = L[L.length - 1]; return T ? [`VO₂max ${T.vo2max == null ? '—' : T.vo2max} · ${T.d}`, 'good'] : ['VO₂max, thresholds and fuel from a mask test', 'muted']; } };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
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
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — LIFT COACH: a wearable strength coach, with the phone as its sensor today and a clip-on one later ═══
   Lift     · pick the lift, weight and target; clip or strap the phone to your wrist, the bar, your body or the machine;
              Myo counts each rep out loud, watches rep speed, calls the set when speed has dropped past your limit, times
              the rest and suggests the next weight. The rep engine is the Neuromotor lab's (js/neuromotor.js analyse).
   Bring in · sets from any lifting wearable or app, as a CSV file: read on this device, checked, then added to the
              training history that records, next loads and Insights already use
   Sensors  · what can feed this page now and what can't yet, and where every rep goes in Myo
   How it works · the numbers, their limits and the sources
   One saved set goes to today's session and its records (OS.training.logSet) and to the bar-speed history that the
   nervous-system readiness reads (s.neuromotor.sets). Demo sets are never saved. Raw motion is never stored or sent.
   Third-party devices are named only to say whether they connect. Myo isn't affiliated with their makers. */
(function () {
  'use strict';
  const { esc, icon, pill, dayKey, clamp } = OS;
  const LS = 'myo-liftcoach';
  const DEF = { xd: 'back-squat', w: 0, unit: 'lb', reps: 8, limit: 20, rest: 120, voice: true, place: 'wrist' };
  const read = () => { try { return { ...DEF, ...(JSON.parse(localStorage.getItem(LS)) || {}) }; } catch { return { ...DEF }; } };
  const write = (o) => { try { localStorage.setItem(LS, JSON.stringify({ ...read(), ...o })); } catch { /* private mode */ } };
  const TABS = [['lift', 'Lift'], ['import', 'Bring in your sets'], ['sensors', 'Sensors and connections'], ['how', 'How it works']];
  const PLACE = [['wrist', 'Wrist or forearm', 'An armband. Best for dumbbells, presses, rows and curls.'], ['bar', 'Bar', 'Strapped tight to the bar, close to the middle. Best for squats, bench and deadlifts.'],
    ['body', 'Body', 'A waist or thigh strap, or a snug pocket. Best for pull-ups, dips, lunges and squats.'], ['machine', 'Machine', 'Strapped to the moving weight stack or arm.']];
  const L = { tab: 'lift', st: null, imp: null, err: '' };
  const lib = () => (OS.exlib ? OS.exlib.LIB.filter((e) => !e.hold) : []);
  const lift = (d) => (OS.exlib && OS.exlib.byId(d.xd)) || lib()[0] || null;
  const recovering = (s) => { const R = OS.procedure ? OS.procedure.recovery(s) : null; return R && R.phase === 'recovering' ? R : null; };
  const step = (w, unit) => (unit === 'kg' ? (w >= 20 ? 2.5 : 1) : (w >= 45 ? 5 : 2.5));
  const roundTo = (w, k) => Math.round(w / k) * k;
  const say = (t) => { if (read().voice && OS.voice && OS.voice.canSpeak) OS.voice.say(t); };
  const f2 = (x) => (Number.isFinite(+x) ? (+x).toFixed(2) : '–');

  /* ── the next set, from this one ── */
  // o: reps done, target, vloss (% or null), limit, w, unit, hold (true = never raise: surgery recovery or low readiness)
  function next(o) {
    if (o.assist && o.w > 0) {   // the weight helps, so the steps run the other way
      const n = next({ ...o, assist: false }), k = step(o.w, o.unit); if (!n.dir) return n;
      return n.dir > 0 ? { w: Math.max(0, o.w - k), dir: 1, why: `All ${o.target} reps with only ${Math.round(o.vloss)}% speed loss, so a little less help.` } : { w: o.w + k, dir: -1, why: o.reps < o.target - 1 ? `You got ${o.reps} of ${o.target}, so a little more help.` : `Speed fell ${Math.round(o.vloss)}%, well past your ${o.limit}% limit, so a little more help.` };
    }
    const k = step(o.w, o.unit), over = o.vloss != null && o.vloss > o.limit + 10;
    if (!(o.w > 0)) return { w: 0, dir: 0, why: o.reps >= o.target ? 'Bodyweight: add a rep or two next set.' : 'Bodyweight: rest a little longer and aim for the same reps.' };
    if (o.reps < o.target - 1 || over) {
      const w = Math.max(k, Math.min(o.w - k, roundTo(o.w * 0.95, k)));
      return { w, dir: -1, why: o.reps < o.target - 1 ? `You got ${o.reps} of ${o.target}, so a little lighter.` : `Speed fell ${Math.round(o.vloss)}%, well past your ${o.limit}% limit, so a little lighter.` };
    }
    if (o.reps >= o.target && o.vloss != null && o.vloss < o.limit / 2) {
      if (o.hold) return { w: o.w, dir: 0, why: 'The reps were there. Same weight today, because Myo is holding your load.' };
      return { w: o.w + k, dir: 1, why: `All ${o.target} reps with only ${Math.round(o.vloss)}% speed loss, so one step up.` };
    }
    return { w: o.w, dir: 0, why: o.vloss != null && o.vloss > o.limit ? 'You slowed past your limit. Same weight, and stop a rep or two sooner.' : 'On target. Same weight.' };
  }
  const holdLoad = (s) => { const sc = OS.scores(s); return !!recovering(s) || (sc.readiness != null && sc.readiness < 60); };

  /* ── sets from another device, as CSV ── */
  function rows(text) {
    const out = [], sep = (text.split(/\r?\n/)[0].match(/;/g) || []).length > (text.split(/\r?\n/)[0].match(/,/g) || []).length ? ';' : ','; let r = [], c = '', q = false;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (q) { if (ch === '"') { if (text[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += ch; } else if (ch === '"') q = true;
      else if (ch === sep) { r.push(c); c = ''; } else if (ch === '\n') { r.push(c.replace(/\r$/, '')); out.push(r); r = []; c = ''; } else c += ch;
    }
    if (c || r.length) { r.push(c.replace(/\r$/, '')); out.push(r); }
    return out.filter((x) => x.some((y) => y.trim()));
  }
  const MON = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
  function day(t, dmy) {
    t = String(t || '').trim(); let y, m, d, x;
    if ((x = /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/.exec(t))) [y, m, d] = [+x[1], +x[2], +x[3]];
    else if ((x = /^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})/.exec(t))) [y, m, d] = dmy ? [+x[3], +x[2], +x[1]] : [+x[3], +x[1], +x[2]];
    else if ((x = /^(\d{1,2}) ([a-z]{3})[a-z]*\.?,? (\d{4})/i.exec(t))) [y, m, d] = [+x[3], MON.indexOf(x[2].toLowerCase()) + 1, +x[1]];
    else if ((x = /^([a-z]{3})[a-z]*\.? (\d{1,2}),? (\d{4})/i.exec(t))) [y, m, d] = [+x[3], MON.indexOf(x[1].toLowerCase()) + 1, +x[2]];
    else return null;
    const D = new Date(y, m - 1, d, 12); return y > 1999 && D.getMonth() === m - 1 && D.getDate() === d ? dayKey(D) : null;
  }
  // → { ok, sets: [{ d, name, w, unit, r, rpe }], skipped, dmy } or { ok: false, why }
  function parse(text, unit = 'lb') {
    if (String(text).length > 5e6) return { ok: false, why: 'That file is over 5 MB. Export a shorter period.' };
    const R = rows(String(text).replace(/^\uFEFF/, '')); if (R.length < 2) return { ok: false, why: 'No rows were found. Export your sets as a CSV file.' };
    const H = R[0].map((h) => h.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim());
    const col = (...re) => { for (const x of re) { const i = H.findIndex((h) => x.test(h)); if (i >= 0) return i; } return -1; };
    const C = { d: col(/^date$/, /\bdate\b|^day$/, /start time|^time$|timestamp/), n: col(/^exercise( name| title)?$/, /exercise|movement|^lift$/), w: col(/^weight( |$)/, /\bweight\b|\bload\b/), r: col(/^reps?$/, /\breps?\b|repetitions/), u: col(/\bunits?\b/), rpe: col(/^rpe$/), kind: col(/set (type|order)/) };
    if (C.d < 0 || C.n < 0 || C.r < 0) return { ok: false, why: `The file needs a date, an exercise and a reps column. Found: ${R[0].slice(0, 8).join(', ')}.` };
    const hu = C.w >= 0 ? (/\bkgs?\b/.test(H[C.w]) ? 'kg' : /\blbs?\b|pound/.test(H[C.w]) ? 'lb' : null) : null, num = (t) => { const m = /-?\d+(?:[.,]\d+)?/.exec(String(t || '')); return m ? parseFloat(m[0].replace(',', '.')) : NaN; };
    // 13/02/2026 can only be day first: one such date settles the file
    const dmy = R.slice(1).some((x) => { const m = /^(\d{1,2})[-/.](\d{1,2})[-/.]\d{4}/.exec(String(x[C.d] || '').trim()); return m && +m[1] > 12; });
    const today = dayKey(), sets = []; let skipped = 0;
    R.slice(1, 20001).forEach((x) => {
      const d = day(x[C.d], dmy), name = String(x[C.n] || '').replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 60), r = Math.round(num(x[C.r]));
      const cu = C.u >= 0 ? String(x[C.u]).toLowerCase() : C.w >= 0 ? String(x[C.w]).toLowerCase() : '', u = /kg/.test(cu) ? 'kg' : /lb|pound/.test(cu) ? 'lb' : hu || unit;
      const w = C.w >= 0 && String(x[C.w] || '').trim() !== '' ? num(x[C.w]) : 0, rpe = C.rpe >= 0 ? num(x[C.rpe]) : NaN;
      if (!d || d > today || !name || !(r >= 1 && r <= 200) || !(w >= 0 && w <= 1500) || (C.kind >= 0 && /warm/i.test(x[C.kind]))) { skipped++; return; }
      const known = OS.exlib && OS.exlib.find(name);
      sets.push({ d, name: known ? known.name : name, w, unit: u, r, rpe: rpe >= 1 && rpe <= 10 ? rpe : null });
    });
    return sets.length ? { ok: true, sets, skipped, dmy, ambiguous: !dmy && /^\d{1,2}[-/.]\d{1,2}[-/.]\d{4}/.test(String(R[1][C.d]).trim()), unitGuessed: !hu && C.u < 0 } : { ok: false, why: 'No usable sets were found. Check that dates, exercises and reps are filled in.' };
  }
  // adds them to the training history: a day already there for that exercise is left alone. Returns what was added.
  function merge(s, sets) {
    const T = OS.training.ensure(s), by = {}; let days = 0, kept = 0, n = 0;
    sets.forEach((x) => { const k = `${x.name}|${x.d}`; (by[k] = by[k] || []).push(x); });
    Object.values(by).forEach((G) => {
      const { name, d } = G[0], H = T.hist[name] = T.hist[name] || [];
      if (H.some((h) => h.d === d)) { kept++; return; }
      const unit = (H[H.length - 1] || {}).unit || G[0].unit, cv = (x) => (x.unit === unit ? x.w : unit === 'kg' ? Math.round(x.w * 0.4536 * 2) / 2 : Math.round(x.w / 0.4536 * 2) / 2);
      if (unit === 's') { kept++; return; }
      const list = G.slice(0, 12).map((x) => [cv(x), x.r, x.rpe]);
      H.push({ d, unit, sets: list, best: (OS.exlib && (OS.exlib.find(name) || {}).assist) ? 0 : Math.round(Math.max(...list.map(([w, r]) => OS.training.e1rm(w, r))) * 10) / 10, src: 'import' }); H.sort((a, b) => (a.d < b.d ? -1 : 1));
      days++; n += list.length;
    });
    return { days, kept, n };
  }

  /* ── one set, live ── */
  let wl = null;
  function stop() {
    const S = L.st; if (!S) return;
    if (S.onm) window.removeEventListener('devicemotion', S.onm);
    ['t1', 'noT', 'maxT'].forEach((k) => clearTimeout(S[k])); clearInterval(S.live); clearInterval(S.rt); S.onm = null;
    try { if (wl) wl.release(); } catch { /* released */ } wl = null;
  }
  const paint = () => { if (OS.current === 'liftcoach') OS.render(); };
  function finish(why) {
    const S = L.st; if (!S || S.phase !== 'rec') return; stop();
    S.res = OS.neuromotor.analyse(S.S, 'phone'); S.phase = 'done'; S.why = why || '';
    if (S.res.ok) { S.n = S.res.n; say(`${S.res.n} reps. ${why === 'speed' ? 'Good place to stop.' : 'Set done.'}`); } else say('I could not read that set.');
    paint();
  }
  function tick() {
    const S = L.st; if (!S || S.phase !== 'rec' || S.S.length < 150) return;
    const R = OS.neuromotor.analyse(S.S, 'phone'), n = R.ok ? R.n : 0, D = read(), el = document.getElementById('lfc-n'), sp = document.getElementById('lfc-v');
    if (n > S.said) { S.said = n; S.last = performance.now(); say(n === D.reps ? `${n}. That is your target.` : n === D.reps - 1 ? `${n}. One more.` : String(n)); }
    if (el) el.textContent = String(S.said); if (sp) sp.textContent = R.ok && R.vloss != null ? `${f2(R.last)} m/s · speed down ${Math.round(R.vloss)}%` : 'Reading your movement';
    if (R.ok && n >= 3 && R.vloss != null && R.vloss >= D.limit) { S.slow = (S.slow || 0) + 1; if (S.slow === 2) { S.warned = true; say('You are slowing down. Rack it when you are ready.'); } } else S.slow = 0;
    if (S.last && performance.now() - S.last > 8000) finish(S.warned ? 'speed' : '');   // no new rep for 8 seconds: the set is over
  }
  function record() {
    const S = L.st; if (!S) return;
    Object.assign(S, { phase: 'rec', S: [], said: 0, last: 0, seen: false });
    S.onm = (e) => { const g = e.accelerationIncludingGravity; if (!g || g.x == null) return; S.seen = true; const l = e.acceleration, r = e.rotationRate; S.S.push({ t: performance.now(), ax: g.x, ay: g.y, az: g.z, lx: l && l.x != null ? l.x : null, ly: l && l.y != null ? l.y : null, lz: l && l.z != null ? l.z : null, gx: r && r.beta != null ? r.beta : null, gy: r && r.gamma != null ? r.gamma : null, gz: r && r.alpha != null ? r.alpha : null }); };
    window.addEventListener('devicemotion', S.onm);
    S.noT = setTimeout(() => { if (L.st === S && !S.seen) { stop(); S.phase = 'done'; S.res = { ok: false, why: 'No motion data arrived. Open Myo on your phone to use it as the sensor, or try the demo set here.' }; paint(); } }, 2500);
    S.maxT = setTimeout(() => { if (L.st === S) finish(); }, 120000);
    S.live = setInterval(tick, 700); say('Go.'); paint();
  }
  function countdown() {
    const S = L.st; if (!S || S.phase !== 'count') return;
    if (S.c <= 0) { record(); return; }
    if (S.c <= 3) say(String(S.c)); paint(); S.t1 = setTimeout(() => { if (L.st === S) { S.c--; countdown(); } }, 1000);
  }
  function start() {
    const go = () => { stop(); L.st = { phase: 'count', c: 5 }; try { if (navigator.wakeLock) navigator.wakeLock.request('screen').then((w) => { wl = w; }, () => {}); } catch { /* optional */ } say('Get set.'); countdown(); };
    const no = (why) => { L.st = { phase: 'done', res: { ok: false, why } }; paint(); };
    if (typeof DeviceMotionEvent === 'undefined') { no('This browser has no motion sensors. Open Myo on your phone, or try the demo set.'); return; }
    if (typeof DeviceMotionEvent.requestPermission === 'function') DeviceMotionEvent.requestPermission().then((p) => (p === 'granted' ? go() : no('Motion access wasn’t allowed. Tap Start again and choose Allow. If iPhone doesn’t ask, close Myo, open it again and try once more.')), () => no('Motion access couldn’t be requested here.'));
    else go();
  }
  function rest(sec) {
    const S = L.st = { phase: 'rest', end: Date.now() + sec * 1000, half: false };
    S.rt = setInterval(() => {
      if (L.st !== S) { clearInterval(S.rt); return; }
      const left = Math.ceil((S.end - Date.now()) / 1000), el = document.getElementById('lfc-rest'); if (el) el.textContent = mmss(Math.max(0, left));
      if (left <= 15 && !S.half && sec > 30) { S.half = true; say('Fifteen seconds.'); }
      if (left <= 0) { stop(); L.st = null; say('Rest over. Next set.'); paint(); }
    }, 500);
  }
  const mmss = (t) => `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;

  const lastLoad = (s, e) => { const h = e ? OS.training.histOf(OS.training.ensure(s), e.name).slice(-1)[0] : null; return h && h.unit !== 's' ? { w: (e.assist ? Math.min : Math.max)(...(e.assist ? [] : [0]), ...h.sets.map((x) => +x[0] || 0)), unit: h.unit } : null; };

  /* ── the page ── */
  const card = (h, sub, b) => `<section class="card"><div class="card-h"><h2>${h}</h2>${sub ? `<span class="muted small">${sub}</span>` : ''}</div>${b}</section>`;
  function setup(s, D) {
    if (!D.w && !L.filled) { L.filled = true; const w0 = lastLoad(s, lift(D)); if (w0) { write(w0); D = read(); } }   // start from the lift's own last weight
    const e = lift(D), done = ((s.training.session || {}).exercises || []).find((x) => e && (x.xd === e.id || x.name === e.name)), n = done ? done.sets.filter((x) => x.done).length : 0;
    return card('Your next set', e ? `${n} set${n === 1 ? '' : 's'} of ${esc(e.name)} done today` : '', `
      <form data-submit="lfc-go" class="lfc-form">
        <label class="field" for="lfc-x"><span>Exercise</span><select id="lfc-x" name="xd" data-change="lfc-set">${lib().map((x) => `<option value="${esc(x.id)}" ${e && x.id === e.id ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></label>
        <label class="field" for="lfc-w"><span>Weight</span><input id="lfc-w" name="w" type="number" min="0" max="1500" step="0.5" value="${+D.w || 0}" data-change="lfc-set"></label>
        <label class="field" for="lfc-u"><span>Unit</span><select id="lfc-u" name="unit" data-change="lfc-set">${['lb', 'kg'].map((u) => `<option ${D.unit === u ? 'selected' : ''}>${u}</option>`).join('')}</select></label>
        <label class="field" for="lfc-r"><span>Target reps</span><input id="lfc-r" name="reps" type="number" min="1" max="50" value="${D.reps}" data-change="lfc-set"></label>
        <label class="field" for="lfc-l"><span>Stop when speed drops</span><select id="lfc-l" name="limit" data-change="lfc-set">${[[10, '10% · fresh, for power'], [20, '20% · for strength'], [30, '30% · for muscle size'], [40, '40% · close to your limit']].map(([v, t]) => `<option value="${v}" ${+D.limit === v ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
        <label class="field" for="lfc-t"><span>Rest</span><select id="lfc-t" name="rest" data-change="lfc-set">${[60, 90, 120, 180, 240].map((v) => `<option value="${v}" ${+D.rest === v ? 'selected' : ''}>${mmss(v)}</option>`).join('')}</select></label>
        <fieldset class="lfc-place"><legend>Where the sensor sits</legend>${PLACE.map(([k, t, d]) => `<label><input type="radio" name="place" value="${k}" ${D.place === k ? 'checked' : ''} data-change="lfc-set"><span><b>${t}</b><small>${d}</small></span></label>`).join('')}</fieldset>
        <div class="row"><button class="btn">${icon('play', 14)} Start the set</button><button type="button" class="btn ghost" data-act="lfc-demo">Try a demo set</button>
          <label class="lfc-ck"><input type="checkbox" name="voice" ${D.voice ? 'checked' : ''} data-change="lfc-set"> Coach me out loud</label></div>
      </form><p class="fine">Wear one earbud and keep hearing the room. Fix the phone so it can’t slip, and never put it where it could fall on you. Use a spotter or safety pins for heavy sets.</p>`);
  }
  function result(s, S, D) {
    const A = S.res; if (!A.ok) return card('That set couldn’t be read', '', `<p class="small">${esc(A.why)}</p><div class="row"><button class="btn" data-act="lfc-clear">Back</button><button class="btn ghost" data-act="lfc-demo">Try a demo set</button></div>`);
    const e = lift(D), demo = !!S.demo, reps = S.n, nx = next({ reps, target: +D.reps, vloss: A.vloss, limit: +D.limit, w: +D.w || 0, unit: D.unit, hold: holdLoad(s), assist: !!(e && e.assist) }), mx = Math.max(...A.reps.map((r) => r.mcv));
    return card(`${esc(e ? e.name : 'Your set')}${demo ? ' (demo)' : ''}`, `${A.reps.length} reps counted`, `
      <div class="lfc-bars" role="img" aria-label="Speed of each rep, metres a second: ${A.reps.map((r) => f2(r.mcv)).join(', ')}">${A.reps.map((r, i) => `<span><i style="height:${Math.max(6, Math.round(r.mcv / mx * 92))}px" class="${(A.best - r.mcv) / A.best * 100 > +D.limit ? 'slow' : ''}"></i><small>${i + 1}</small></span>`).join('')}</div>
      <div class="mtb-ts"><div class="mtb-t"><span>Average speed</span><b class="num">${f2(A.mcv)}</b><small>metres a second</small></div><div class="mtb-t"><span>Speed loss</span><b class="num">${A.vloss == null ? '–' : `${Math.round(A.vloss)}%`}</b><small>your limit is ${D.limit}%</small></div>
        <div class="mtb-t"><span>Tempo</span><b class="num">${A.ecc == null ? '–' : A.ecc.toFixed(1)} / ${A.con.toFixed(1)}</b><small>seconds down / up</small></div><div class="mtb-t"><span>Next set</span><b class="num">${nx.w ? `${nx.w} ${esc(D.unit)}` : 'Bodyweight'}</b><small>${esc(nx.why)}</small></div></div>
      ${demo ? `<p class="small">A demo set, so nothing is saved.</p><div class="row"><button class="btn" data-act="lfc-clear">Back</button></div>`
        : `<form data-submit="lfc-save" class="row lfc-save"><label class="field" for="lfc-fix"><span>Reps (correct it if the count is off)</span><input id="lfc-fix" name="n" type="number" min="1" max="100" value="${reps}" required></label><button class="btn">Save and rest</button><button type="button" class="btn ghost" data-act="lfc-clear">Discard</button></form>`}
      <p class="fine">Speeds from a phone are estimates. Compare a lift with itself, not with someone else’s.</p>`);
  }
  function liftTab(s) {
    const D = read(), S = L.st, R = recovering(s);
    const ban = R ? `<div class="banner" role="note"><strong>Hard training is paused while you recover from ${esc(R.name)}.</strong> Follow the plan your surgical team gave you. Myo won’t raise a weight until they clear you.</div>` : holdLoad(s) ? '<div class="banner" role="note"><strong>Your readiness is low today.</strong> Myo keeps the weight the same, whatever the reps say.</div>' : '';
    if (S && S.phase === 'count') return card('Get set', '', `<div class="lfc-live"><b class="num">${S.c}</b><span>Fix the phone and take your position</span><button class="btn ghost" data-act="lfc-clear">Cancel</button></div>`);
    if (S && S.phase === 'rec') return card(esc((lift(D) || {}).name || 'Your set'), `Target ${D.reps}`, `<div class="lfc-live"><b class="num" id="lfc-n">${S.said}</b><span id="lfc-v" aria-live="off">Reading your movement</span><button class="btn" data-act="lfc-stop">Stop</button></div><p class="fine">The set ends by itself 8 seconds after your last rep.</p>`);
    if (S && S.phase === 'done') return ban + result(s, S, D);
    if (S && S.phase === 'rest') return card('Rest', 'Set saved', `<div class="lfc-live"><b class="num" id="lfc-rest">${mmss(Math.max(0, Math.ceil((S.end - Date.now()) / 1000)))}</b><span>Next: ${D.w ? `${D.w} ${esc(D.unit)}` : 'bodyweight'} for ${D.reps}</span><button class="btn" data-act="lfc-clear">Start now</button></div>`);
    return ban + setup(s, D);
  }
  function importTab() {
    const I = L.imp, P = I && I.ok ? I : null, names = P ? [...new Set(P.sets.map((x) => x.name))] : [], ds = P ? P.sets.map((x) => x.d).sort() : [];
    return card('Bring in your sets', 'Any lifting wearable or app that exports a CSV', `
      <p class="small">Export your workouts from the other app as a CSV file, then open it here. It needs a date, an exercise and reps; weight is used if it’s there. The file is read on this device and not kept.</p>
      <div class="row"><label class="field" for="lfc-iu"><span>Unit, if the file doesn’t say</span><select id="lfc-iu">${['lb', 'kg'].map((u) => `<option ${read().unit === u ? 'selected' : ''}>${u}</option>`).join('')}</select></label>
      <label class="btn" for="lfc-file">Choose a CSV file<input id="lfc-file" type="file" accept=".csv,text/csv,text/plain" data-change="lfc-file" class="sr"></label></div>
      ${I && !I.ok ? `<p class="small warn" role="alert">${esc(I.why)}</p>` : ''}
      ${P ? `<div class="lfc-prev"><p><b>${P.sets.length} sets</b> of ${names.length} exercise${names.length === 1 ? '' : 's'}, ${esc(OS.fmtDate(ds[0]))} to ${esc(OS.fmtDate(ds[ds.length - 1]))}.${P.skipped ? ` ${P.skipped} row${P.skipped === 1 ? ' was' : 's were'} left out (warm-ups, or missing a date or reps).` : ''}</p>
        ${P.ambiguous ? '<p class="small">Dates were read as month/day/year. If yours are day/month/year, export with the year first.</p>' : ''}
        <div class="tbl-wrap"><table class="tbl compact"><thead><tr><th>Date</th><th>Exercise</th><th class="r">Weight</th><th class="r">Reps</th></tr></thead><tbody>${P.sets.slice(0, 6).map((x) => `<tr><td>${esc(OS.fmtDate(x.d))}</td><td>${esc(x.name)}</td><td class="r">${x.w ? `${x.w} ${x.unit}` : 'Bodyweight'}</td><td class="r">${x.r}</td></tr>`).join('')}</tbody></table></div>
        <div class="row"><button class="btn" data-act="lfc-import">Add to my training history</button><button class="btn ghost" data-act="lfc-import-no">Cancel</button></div></div>` : ''}`);
  }
  function sensorsTab(s) {
    const has = (r) => !!OS.views[r], N = ((s.neuromotor || {}).sets || []).filter((x) => x.src !== 'demo').length, link = (r, t) => (has(r) ? `<a href="#${r}">${t}</a>` : t);
    const row = (n, d, p) => `<li><div><b>${n}</b><span class="small">${d}</span></div>${p}</li>`;
    return card('What can be your sensor', 'Nothing here goes into the body', `<ul class="lfc-dev">
        ${row('Your phone', 'Counts reps and measures speed with its own motion sensors, strapped to you, the bar or the machine.', pill('good', 'Works now'))}
        ${row('Your camera', `Checks technique rep by rep on ${link('ar', 'Form check')}.`, pill('good', 'Works now'))}
        ${row('Any lifting wearable with a CSV export', 'Its sets join your history on Bring in your sets.', pill('good', 'Works now'))}
        ${row('Merakinetics machines', `Load, reps and tempo straight from the machine, on ${link('machines', 'Machines')}. The feed shown today is sample data.`, pill('muted', 'In development'))}
        ${row('Calibrex Cronus', 'A clip-on strength sensor with an audio coach, made by Calibrex, Inc. On pre-order, with shipping announced for January 2027. As of 22 December 2026 we found no public way for other apps to connect to it, so Myo can’t read it directly. If it gets a CSV export, Myo can bring that in. Myo isn’t affiliated with Calibrex.', pill('muted', 'Not connected'))}
        ${has('chip') ? row('Myo Chip', `Myo’s own needle-free, skin-worn sensor. A ${link('chip', 'design')}, not a product yet.`, pill('muted', 'Concept')) : ''}</ul>`)
      + card('Where each saved set goes', N ? `${N} set${N === 1 ? '' : 's'} with rep speed so far` : '', `<ul class="lfc-dev">
        ${row(link('training', 'Training'), 'Today’s session, personal records and the weight for next time.', '')}
        ${row(link('neuromotor', 'Neuromotor lab'), 'Your rep speed against your own normal: one of the signs of a fresh or tired nervous system.', '')}
        ${row(link('insights', 'Insights'), 'Training beside sleep, food and mood, to see what moves together.', '')}
        ${row(link('coach', 'Coach'), 'Today’s sets and readiness when you ask how hard to train.', '')}
        ${row(link('logbook', 'Log book'), 'One line for each set, with its time.', '')}</ul>`);
  }
  const SRC = [['González-Badillo and Sánchez-Medina 2010: rep speed tracks how heavy a load is for you', 20180176], ['Sánchez-Medina and González-Badillo 2011: speed loss in a set tracks fatigue', 21311352], ['Pareja-Blanco 2017: stopping at 20% or 40% speed loss, squat training for 8 weeks', 27038416]];
  function howTab() {
    return card('How it works', '', `<ul class="bk-how">
      <li><b>Counting.</b> The phone’s motion sensors show each lift as a wave: Myo finds the turning points and counts full reps. A slipping phone, a very slow tempo or a short range can throw it off, so you can correct the count before saving.</li>
      <li><b>Speed.</b> Average speed of the lifting part of each rep, estimated from acceleration. Good for comparing your own sets, not a lab measurement.</li>
      <li><b>Speed loss.</b> How much slower the last rep is than the fastest of the first three. In an 8-week squat study, stopping at 20% gave similar strength gains to 40% with fewer reps, while 40% built more muscle.</li>
      <li><b>Next weight.</b> One step up when you hit your target with little speed loss, one step down when you miss it or slow well past your limit, otherwise the same. Never up when readiness is under 60 or while you recover from surgery.</li>
      <li><b>Privacy.</b> Raw motion is used in memory and thrown away. A saved set keeps its numbers with your training data; your settings stay on this device.</li>
      <li><b>Not a diagnosis.</b> Stop if something hurts, or if you feel dizzy or have chest pain. In an emergency, call 911 or your local emergency number.</li></ul>`)
      + card('Sources', `${SRC.length}`, `<ol class="bs-src">${SRC.map(([t, id]) => `<li><a href="https://pubmed.ncbi.nlm.nih.gov/${id}/" target="_blank" rel="noopener">${esc(t)}</a></li>`).join('')}</ol>`);
  }

  OS.register('liftcoach', {
    title: 'Lift coach', icon: 'training',
    render(s) {
      return `${OS.ui.head('Training · wearable strength coach', 'Lift coach', 'A coach in your ear that counts your reps, watches your speed and sets the next weight, with your phone as the sensor.')}
        <div class="seg kt-tabs" role="tablist" aria-label="Lift coach">${TABS.map(([k, l]) => `<button role="tab" class="${L.tab === k ? 'on' : ''}" data-act="lfc-tab" data-t="${k}" aria-selected="${L.tab === k}">${l}</button>`).join('')}</div>
        <div class="lfc">${{ lift: () => liftTab(s), import: importTab, sensors: () => sensorsTab(s), how: howTab }[L.tab]()}</div>`;
    },
    mount() { return () => { if (location.hash !== '#liftcoach' && L.st) { stop(); L.st = null; } }; }
  });
  OS.act('lfc-tab', (el) => { L.tab = el.dataset.t; OS.render(); });
  const take = (f) => {
    const g = (n) => (f.elements[n] || {}).value; if (!f || !f.elements.xd) return;
    write({ xd: g('xd'), w: clamp(+g('w') || 0, 0, 1500), unit: g('unit') === 'kg' ? 'kg' : 'lb', reps: clamp(Math.round(+g('reps') || 8), 1, 50), limit: +g('limit') || 20, rest: +g('rest') || 120, place: g('place') || 'wrist', voice: f.elements.voice.checked });
  };
  OS.change('lfc-set', (el) => {
    const was = read().xd; take(el.form); const D = read();
    if (el.name === 'xd' && D.xd !== was) { // a new lift starts from its own last weight
      write(lastLoad(OS.state, lift(D)) || { w: 0 }); OS.render();
    }
  });
  OS.act('lfc-go', (f) => { take(f); start(); });
  OS.act('lfc-stop', () => finish());
  OS.act('lfc-clear', () => { stop(); L.st = null; if (OS.voice) OS.voice.hush(); OS.render(); });
  OS.act('lfc-demo', () => { stop(); const res = OS.neuromotor.analyse(OS.neuromotor.demoSamples(3), 'demo'); L.st = { phase: 'done', demo: true, res, n: res.ok ? res.n : 0 }; OS.render(); });
  function save(res, n, demo) {
    const D = read(), e = lift(D); if (demo || !e || !res || !res.ok) return null;
    const w = +D.w || 0, nx = next({ reps: n, target: +D.reps, vloss: res.vloss, limit: +D.limit, w, unit: D.unit, hold: holdLoad(OS.state), assist: e.assist });
    const r = OS.training.logSet(e, { w, r: n }, null, { unit: D.unit });
    const rec = OS.neuromotor.record(res, e.name, dayKey(), 'phone'); rec.n = n;
    OS.update((s) => { const N = OS.neuromotor.ensure(s); N.sets = N.sets.concat([rec]).slice(-200); }, { render: false });
    if (OS.logEvent) OS.logEvent('training', `${e.name}: ${n} reps${w ? ` at ${w} ${D.unit}` : ''}`, `${f2(res.mcv)} m/s average${res.vloss == null ? '' : ` · ${Math.round(res.vloss)}% speed loss`}`, { route: 'liftcoach' });
    write({ w: nx.w });
    return { set: r.set, pr: r.pr, next: nx, name: e.name };
  }
  OS.act('lfc-save', (f) => {
    const S = L.st; if (!S || S.phase !== 'done') return;
    const n = clamp(Math.round(+f.elements.n.value || S.n), 1, 100), D = read(), r = save(S.res, n, S.demo); if (!r) return;
    rest(+D.rest); OS.render(); OS.toast(`Saved to ${r.name}: set ${r.set}.`); if (r.pr) OS.toast(`New personal record, ${r.name}.`);
    say(`Saved. Rest ${D.rest >= 60 ? `${Math.round(D.rest / 30) / 2} minutes` : `${D.rest} seconds`}. Next, ${r.next.w ? `${r.next.w} ${D.unit === 'kg' ? 'kilos' : 'pounds'}` : 'bodyweight'}.`);
  });
  OS.change('lfc-file', (el) => {
    const f = el.files && el.files[0], u = (document.getElementById('lfc-iu') || {}).value || 'lb'; if (!f) return;
    f.text().then((t) => { L.imp = parse(t, u); OS.render(); }, () => { L.imp = { ok: false, why: 'That file couldn’t be opened.' }; OS.render(); });
  });
  OS.act('lfc-import-no', () => { L.imp = null; OS.render(); });
  OS.act('lfc-import', () => {
    if (!L.imp || !L.imp.ok) return; const sets = L.imp.sets; let r = null; L.imp = null;
    OS.update((s) => { r = merge(s, sets); });
    if (OS.logEvent && r.n) OS.logEvent('training', `${r.n} sets brought in from a file`, `${r.days} exercise day${r.days === 1 ? '' : 's'}`, { route: 'liftcoach' });
    OS.toast(r.n ? `${r.n} sets added.${r.kept ? ` ${r.kept} exercise day${r.kept === 1 ? ' was' : 's were'} already there and left as they were.` : ''}` : 'Those days were already in your history, so nothing changed.');
  });

  OS.liftcoach = { read, write, next, parse, merge, save, status(s) { const n = ((s.neuromotor || {}).sets || []).filter((x) => x.src !== 'demo' && x.d === dayKey()).length; return n ? [`${n} set${n === 1 ? '' : 's'} with rep speed today`, 'good'] : ['Counts your reps out loud', 'muted']; } };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — REACH THE BODY: every route into and out of the human body, what Myo reads through each one today,
   and what reaching further would take ═══
   Routes   · 18 routes in five regions. For each: what can be read there, what Myo reads today (checked against the
              pages actually in this build), the next reading step, what can be delivered or done through it, and the
              US device class that version sits in, with the regulation linked.
   Reads    · the reading layer Myo already runs, counted live, plus the free next steps
   Treating · the regulated side in one table, and what Myo would need before anyone could use it
   Brain    · the ladder from scalp to implant: what each rung reads, what it cannot do, and who may do it
   Sources  · the Code of Federal Regulations sections and FDA pages cited, each linked
   Myo reads and guides. It never treats, never stimulates and never delivers anything into a body. This page is
   education and engineering planning: nothing here is a treatment, and it stores nothing. */
(function () {
  'use strict';
  const { esc, icon, pill } = OS;
  const TABS = [['routes', 'Routes'], ['reads', 'What Myo reads'], ['treat', 'Treating and delivering'], ['brain', 'The brain ladder'], ['src', 'Sources']];
  const GROUPS = [['surface', 'Surface'], ['air', 'Breath and voice'], ['inside', 'Inside'], ['nerve', 'Nerves and muscle'], ['whole', 'Whole body']];
  const R = { tab: 'routes', group: 'all', open: null };

  const SRC = {
    iont: ['21 CFR 890.5525, Iontophoresis device (Class II)', 'https://www.ecfr.gov/current/title-21/chapter-I/subchapter-H/part-890/subpart-F/section-890.5525', 'Read 24 December 2026'],
    nmes: ['21 CFR 890.5850, Powered muscle stimulator (Class II)', 'https://www.ecfr.gov/current/title-21/chapter-I/subchapter-H/part-890/subpart-F/section-890.5850', 'Read 24 December 2026'],
    tens: ['21 CFR 882.5890, Transcutaneous electrical nerve stimulator for pain relief (Class II)', 'https://www.ecfr.gov/current/title-21/chapter-I/subchapter-H/part-882/subpart-F/section-882.5890', 'Read 24 December 2026'],
    pump: ['21 CFR 880.5725, Infusion pump (Class II)', 'https://www.ecfr.gov/current/title-21/chapter-I/subchapter-H/part-880/subpart-F/section-880.5725', 'Read 24 December 2026'],
    ide: ['FDA, Investigational Device Exemption (IDE)', 'https://www.fda.gov/medical-devices/premarket-submissions-selecting-and-preparing-correct-submission/investigational-device-exemption-ide', 'Read 24 December 2026']
  };
  const cite = (k, label) => `<sup class="ai-cite"><a href="${SRC[k][1]}" target="_blank" rel="noopener" title="${esc(SRC[k][0])}">${esc(label)}<span class="sr"> (source, opens a new tab)</span></a></sup>`;
  const has = (r) => !!(OS.views && OS.views[r]);
  const link = (r) => (has(r) ? `<a class="chip-btn" href="#${r}">${esc(OS.views[r].title)}</a>` : '');
  const links = (list) => { const h = (list || []).map(link).filter(Boolean).join(''); return h ? `<div class="rch-links">${h}</div>` : ''; };

  /* [id, group, name, what can be read there, Myo pages that read it, next reading step, what goes in, class, source key] */
  const L = (id, group, name, reads, pages, next, into, cls, src) => ({ id, group, name, reads, pages, next, into, cls, src });
  const ROUTES = [
    L('skin', 'surface', 'Skin', 'Pulse, heart-rate variability, skin temperature, movement, and chemistry in sweat.', ['heart', 'twinlive', 'recovery'],
      'Sweat patches that read sodium or lactate exist in research. None is a finished consumer product Myo could read.',
      'A patch carries a medicine slowly through the skin. A small current can push it in faster, which is called iontophoresis.',
      'Class II. For general drug delivery it is a prescription device with special controls.', 'iont'),
    L('light', 'surface', 'Light through the skin', 'Pulse waveform, blood oxygen and blood flow, read by shining light through tissue.', ['face', 'livescan', 'flow'],
      'Blood pressure from the pulse waveform, with no cuff. Myo leaves this out: the accuracy is not settled.',
      'Red and near-infrared light is sold for recovery. The evidence is thin, and what the seller claims decides how it is regulated.',
      'Depends on the claim. A wellness lamp is not regulated as a device; a treatment claim makes it one.', null),
    L('ear', 'surface', 'Ear canal and behind the ear', 'Brain waves from the ear, temperature, and pulse. The ear sits close to the brain and holds still.', ['bci', 'chip'],
      'Ear brain waves from the Myo Chip dock behind the ear. That is a concept, it senses only, and nothing is inserted or injected.',
      'A branch of the vagus nerve reaches the outer ear, so some devices send current there.',
      'A nerve stimulator. The class follows the claim and the nerve. Myo never stimulates.', null),
    L('eye', 'surface', 'Eye', 'Pupil response, eye movement, and photographs of the retina, the one place blood vessels can be seen directly.', ['face', 'areas'],
      'Pupil tests with the phone camera. Myo would label the numbers estimates, as it does for every camera measure.',
      'Drops for the surface of the eye. Injections into the eye are done in a clinic.',
      'A medicine, prescribed and dispensed by other people.', null),
    L('mouth', 'surface', 'Mouth and teeth', 'Gum health, and markers in saliva such as cortisol.', ['areas', 'care'],
      'Nothing new is needed. Care already tracks when a dental check-up is due.',
      'A tablet under the tongue reaches the blood quickly and skips the gut.',
      'A medicine. Myo points to where to get one and never supplies it.', null),
    L('nose', 'surface', 'Nose', 'Smell tests. Smell fades early in some brain conditions, years before anything else shows.', [],
      'A simple scratch-and-sniff test a person does themselves. Myo has no such test today.',
      'Sprays treat the nose itself. Research is testing whether some molecules can travel from the nose to the brain along the nerves there.',
      'A medicine. The route to the brain is research, not practice.', null),
    L('breath', 'air', 'Breath', 'Breathing rate and pattern, carbon dioxide, and volatile markers of how the body is burning fuel.', ['breathlab', 'metab'],
      'A cheap carbon-dioxide sensor would let Myo check breath pacing properly instead of counting breaths.',
      'An inhaler puts medicine straight into the lungs. Anaesthetic gases reach the whole body in seconds.',
      'A drug and device together. Gases are given by clinicians only.', null),
    L('voice', 'air', 'Voice', 'Speed, pauses and tremor in speech, which track tiredness and strain.', ['face', 'coach'],
      'Nothing new is needed: the microphone is already there and the processing stays on the device.',
      'Nothing goes in this way. Voice is read-only.',
      'Not a route in.', null),
    L('blood', 'inside', 'Blood', 'Nearly everything measurable: around 100 markers from one draw, from cholesterol to hormones.', ['record', 'aging'],
      'Nothing technical is missing. The work is getting results into the record, which Myo already reads from a PDF.',
      'Injections and drips. The fastest route in, and the least forgiving, because nothing can be taken back out.',
      'Class II for the pump itself. Whatever goes through it is a medicine.', 'pump'),
    L('gut', 'inside', 'Gut', 'What you eat, how digestion feels, markers in stool, and the mix of bacteria living there.', ['gut', 'fuel'],
      'Reading a stool-test PDF into the record, the same way blood results already arrive.',
      'Swallowing is the commonest route of all: slow, variable between people, and safe enough to use at home.',
      'A medicine or a supplement bought from others. Myo guides and never sells them.', null),
    L('urine', 'inside', 'Urine', 'Hydration, kidney markers, and some hormones.', ['record', 'areas'],
      'Home strip tests photographed with the phone. Reading colours from a photo is error-prone, so Myo has held off.',
      'Nothing routine goes in this way.',
      'Not a route in.', null),
    L('muscle', 'nerve', 'Muscle', 'Electrical activity, force, and how fast a muscle tires.', ['neuromotor', 'liftcoach', 'formcheck'],
      'A cheap armband that reads muscle electrical activity would plug into the file reader the Neuromotor lab already has.',
      'An injection into muscle. Electrical stimulation makes a muscle contract without the brain asking it to.',
      'Class II, a powered muscle stimulator.', 'nmes'),
    L('pnerve', 'nerve', 'Peripheral nerve', 'How fast signals travel along a nerve, and how reflexes behave.', ['symmetry', 'neuromotor'],
      'Reaction and tapping tests on the phone, which the Symmetry lab already runs.',
      'Current through the skin, an injection around a nerve, or a stimulator placed under it.',
      'Class II for current through the skin for pain. An implanted stimulator is a higher class.', 'tens'),
    L('scalp', 'nerve', 'Scalp', 'Brain waves through the skin of the head: cheap, safe, and blurry, because the skull spreads the signal out.', ['bci', 'brainrec', 'neuro'],
      'Dry, high-density headsets get better and cheaper every year, and Myo already reads standard recording files.',
      'Current or magnetic pulses through the skull. Myo records brain activity and never stimulates it.',
      'Varies by the claim and the device. Myo carries no protocol for any of it.', null),
    L('skull', 'nerve', 'Inside the skull', 'Electrodes on or in the brain read single cells, and give by far the clearest signal there is.', [],
      'Nothing Myo builds. Myo would be the app on top, connecting through a licensed maker\u2019s own software inside their approved study.',
      'Deep brain stimulation, and medicines put into the fluid around the brain.',
      'Investigational. A study needs an FDA investigational device exemption, a review board, and consent from every participant.', 'ide'),
    L('heart', 'whole', 'Heart and vessels', 'The electrical trace of each beat, blood pressure, and blood flow by ultrasound.', ['heart', 'flow'],
      'Pairing a validated blood pressure cuff, so readings arrive without being typed in.',
      'Catheters reach the heart through an artery, in a hospital.',
      'Clinical procedures, not anything an app does.', null),
    L('bone', 'whole', 'Bone', 'Density and body composition, from a scan that uses two X-ray energies.', ['body', 'bodycheck'],
      'Nothing new: Body composition already reads a DEXA report.',
      'Nothing routine goes in this way.',
      'Not a route in.', null),
    L('image', 'whole', 'Imaging', 'MRI, CT and ultrasound see inside without opening anything.', ['wbscan', 'scan'],
      'Reading more report formats into the record. Myo already takes several.',
      'Focused ultrasound can heat and destroy tissue, and in trials it briefly opens the barrier that keeps medicines out of the brain.',
      'A treatment device used in hospitals and trials.', null),
    L('field', 'whole', 'Around the body', 'Air quality, light, heat, noise and pollen, which change how a body performs without touching it.', ['env'],
      'Nothing new: Environment already reads local air, sun and heat.',
      'Nothing enters the body. Changing the room is the oldest intervention there is, and the only one with no class at all.',
      'Not a device.', null)
  ];
  const byId = Object.fromEntries(ROUTES.map((x) => [x.id, x]));
  const livePages = (x) => (x.pages || []).filter(has);
  const readNow = () => ROUTES.filter((x) => livePages(x).length > 0);

  /* ── routes ── */
  function routeCard(x) {
    const now = livePages(x), open = R.open === x.id;
    return `<article class="card rch-card">
      <div class="card-h"><h3>${esc(x.name)}</h3>${now.length ? pill('good', `Myo reads this`) : pill('muted', 'Not read yet')}</div>
      <p class="small">${esc(x.reads)}</p>
      ${now.length ? links(now.map((p) => p)) : ''}
      <button class="btn ghost sm" data-act="rch-open" data-id="${x.id}" aria-expanded="${open}">${open ? 'Hide' : 'Reaching in through here'}</button>
      ${open ? `<dl class="rch-dl">
        <dt>Next step for reading</dt><dd>${esc(x.next)}</dd>
        <dt>What can go in this way</dt><dd>${esc(x.into)}</dd>
        <dt>How that is regulated in the US</dt><dd>${esc(x.cls)}${x.src ? cite(x.src, 'rule') : ''}</dd>
        <dt>What Myo does</dt><dd>Reads, where it can. It never delivers anything, and never stimulates.</dd></dl>` : ''}</article>`;
  }
  function routesTab() {
    const list = R.group === 'all' ? ROUTES : ROUTES.filter((x) => x.group === R.group);
    const chips = [['all', 'All routes']].concat(GROUPS).map(([k, l]) => `<button role="tab" aria-selected="${R.group === k}" data-act="rch-grp" data-g="${k}">${esc(l)}</button>`).join('');
    return `<section class="card"><div class="card-h"><h2>Every way in and out</h2><span class="muted small">${ROUTES.length} routes · ${readNow().length} Myo reads today</span></div>
        <p class="small">A body is reached through a fixed set of doors: its surface, the air it moves, the fluids inside it, its nerves and muscles, and the fields and waves that pass through it. Each one can be read, and most can also be used to put something in. Myo uses the reading half.</p>
        <p class="fine">Myo reads and guides. It never treats, never stimulates and never delivers anything into a body. The regulation column describes the treating version, which other companies make and clinicians use.</p></section>
      <div class="seg kt-tabs" role="tablist" aria-label="Regions">${chips}</div>
      <div class="grid g-2 rch-grid">${list.map(routeCard).join('')}</div>`;
  }

  /* ── what Myo reads ── */
  function readsTab() {
    const now = readNow(), open = ROUTES.filter((x) => livePages(x).length === 0);
    const rows = now.map((x) => `<tr><th scope="row">${esc(x.name)}</th><td class="small">${esc(x.reads)}</td><td>${links(livePages(x)) || '<span class="muted small">—</span>'}</td></tr>`).join('');
    return `<section class="card"><div class="card-h"><h2>The reading layer Myo runs today</h2><span class="muted small">${now.length} of ${ROUTES.length} routes</span></div>
        <p class="small">Counted from the pages in this build, not from a plan. A route counts only when a page that reads it is here.</p>
        <div class="tbl-wrap"><table class="tbl compact"><caption class="sr">Routes Myo reads, and the pages that read them</caption>
          <thead><tr><th scope="col">Route</th><th scope="col">What it gives</th><th scope="col">Where in Myo</th></tr></thead><tbody>${rows}</tbody></table></div></section>
      <div class="grid g-2">
        <section class="card"><div class="card-h"><h2>Free next steps</h2></div>
          <ul class="nr-list">${ROUTES.filter((x) => x.next && !/^Nothing new/.test(x.next)).slice(0, 8).map((x) => `<li><b>${esc(x.name)}</b><span class="small muted block">${esc(x.next)}</span></li>`).join('')}</ul>
          <p class="fine">Each of these is reading only, needs no clearance, and costs nothing but the work.</p></section>
        <section class="card"><div class="card-h"><h2>Not read yet</h2></div>
          <ul class="nr-list">${open.map((x) => `<li><b>${esc(x.name)}</b><span class="small muted block">${esc(x.next)}</span></li>`).join('') || '<li class="small muted">Every route has a reader in this build.</li>'}</ul></section></div>`;
  }

  /* ── treating and delivering ── */
  function treatTab() {
    const real = ROUTES.filter((x) => x.src || !/^Not a route in\.|^Not a device\./.test(x.cls));
    const rows = real.map((x) => `<tr><th scope="row">${esc(x.name)}</th><td class="small">${esc(x.into)}</td><td class="small">${esc(x.cls)}${x.src ? cite(x.src, 'rule') : ''}</td></tr>`).join('');
    const need = [['A quality system', 'ISO 13485 for how the thing is designed, built and changed, with records that survive an inspection.'],
      ['A software lifecycle', 'IEC 62304 for medical-device software, and ISO 14971 risk management, applied to every release.'],
      ['A cleared or approved device', 'Either a partner\u2019s cleared device that Myo talks to, or Myo\u2019s own submission. Neither exists.'],
      ['A study, for anything investigational', 'An FDA investigational device exemption, a review board, and informed consent from every participant.'],
      ['A clinician who carries the decision', 'Someone licensed who decides, prescribes and is accountable. Software is not that person.'],
      ['Money and time', 'A cleared Class II device is a year or more of work. Class III is several years and a trial.']];
    return `<section class="card"><div class="card-h"><h2>What Myo will not do</h2></div>
        <ul class="nr-list"><li>Deliver, dose, start or stop a medicine, a hormone or anything else that enters a body.</li>
          <li>Stimulate the brain, a nerve or a muscle, or carry a protocol for doing so.</li>
          <li>Diagnose a condition, or treat one.</li>
          <li>Drive a treating device, even a cleared one, or hold the switch while it runs.</li>
          <li>Sell a medicine or a drug. Myo guides and points to marketplaces, and nothing more.</li></ul>
        <p class="fine">These are not limits of the code. They are what keeps Myo a wellness system rather than a regulated medical device, and they hold whatever a page could technically be made to do.</p></section>
      <section class="card"><div class="card-h"><h2>If a route were used to treat</h2></div>
        <p class="small">What already exists for each route, and how the United States regulates it. Every class here is a published classification, linked.</p>
        <div class="tbl-wrap"><table class="tbl compact"><caption class="sr">Delivery and treatment through each route, and its device class</caption>
          <thead><tr><th scope="col">Route</th><th scope="col">What goes in, or what is done</th><th scope="col">How it is regulated</th></tr></thead><tbody>${rows}</tbody></table></div>
        <p class="fine">Classes are the device itself, not the medicine. A medicine is approved separately, and the two together make a combination product.</p></section>
      <section class="card"><div class="card-h"><h2>What Myo would need first</h2></div>
        <ol class="rch-steps">${need.map(([t, d], i) => `<li><span class="rch-n">${i + 1}</span><div><b>${esc(t)}</b><p class="small">${esc(d)}</p></div></li>`).join('')}</ol>
        <p class="small">The honest order is the reverse of the excitement: the quality system and the partner come years before any member touches anything. Until then Myo is the layer that reads, explains and connects.${cite('ide', 'IDE')}</p></section>`;
  }

  /* ── the brain ladder ── */
  function brainTab() {
    const RUNG = [['Now', 'Brain waves from the scalp', 'A headset on the skin of the head. Myo reads live signals and standard recording files, turns them into features, and keeps the raw signal on the device.', 'Reads only. No diagnosis, no stimulation, no flashing lights.', ['bci', 'brainrec']],
      ['Now', 'What the brain does, read indirectly', 'Sleep, heart-rate variability, reaction time, mood and urges are all downstream of the brain, and all already in Myo.', 'A model of the brain, not a measurement of it, and labelled that way.', ['neuro', 'mindset', 'insights']],
      ['Next', 'Better scalp sensing', 'Dry, high-density headsets, more channels, and the same file formats. This is a device purchase, not a new category.', 'Still reading only.', ['bci']],
      ['Concept', 'The ear dock', 'The needle-free Myo Chip could read brain waves from behind the ear, for sleep and alertness. Nothing is inserted or injected, and it senses only.', 'Sense-only by design: a fault can stop data and nothing else.', ['chip']],
      ['Partner only', 'Electrodes inside the skull', 'Myo does not make an implant and never will. It would be the app on top of a licensed maker\u2019s device, inside their approved study, through their own software.', 'Needs an investigational device exemption, a review board and consent. Implanted systems today are for people with paralysis, in trials.', []],
      ['Never', 'Writing to the brain', 'Current, magnetic pulses or deep stimulation. Myo carries no protocol and drives no stimulator, at any rung. If you own a headset from another company, Myo can only keep your notes.', 'Out of scope permanently, not pending.', []]];
    const TONE = { Now: 'good', Next: 'good', Concept: 'muted', 'Partner only': 'warn', Never: 'bad' };
    return `<section class="card"><div class="card-h"><h2>Unlocking the brain, rung by rung</h2></div>
        <p class="small">The brain is reached from outside in: the skin of the head, then the ear, then the skull, then the tissue itself. Each rung gives a clearer signal and costs more in risk, money and permission. Myo climbs the reading side and stops where writing begins.</p>
        <ol class="rch-ladder">${RUNG.map(([w, t, d, b, pages]) => `<li><div class="card-h"><h3>${esc(t)}</h3>${pill(TONE[w] || 'muted', w)}</div>
          <p class="small">${esc(d)}</p><p class="small"><b>Boundary:</b> ${esc(b)}</p>${links(pages)}</li>`).join('')}</ol>
        <p class="fine">Neural data is treated as sensitive everywhere in Myo: raw signals stay on the device, only summaries are saved and only when chosen, and none of it is sold or used for advertising.${cite('ide', 'IDE')}</p></section>`;
  }

  /* ── sources ── */
  const srcTab = () => `<section class="card"><div class="card-h"><h2>Sources</h2></div>
      <ol class="ai-src">${Object.keys(SRC).map((k) => `<li><a href="${SRC[k][1]}" target="_blank" rel="noopener">${esc(SRC[k][0])}<span class="sr"> (opens a new tab)</span></a>${SRC[k][2] ? ` <span class="muted small">· ${esc(SRC[k][2])}</span>` : ''}</li>`).join('')}</ol>
      <p class="small">Device classes come from the Code of Federal Regulations, which is the published classification rather than anyone\u2019s summary of it. Classifications change, so check the linked section before relying on it.</p>
      <p class="fine">Education and engineering planning, not medical or legal advice. Myo is a wellness and performance system to use alongside your own care. Nothing on this page treats anyone, and this page stores nothing on your device.</p></section>`;

  OS.register('reach', {
    title: 'Reach the body', icon: 'link',
    render() {
      const body = { routes: routesTab, reads: readsTab, treat: treatTab, brain: brainTab, src: srcTab }[R.tab]();
      return `${OS.ui.head('Sensing \u00b7 access \u00b7 boundaries', 'Reach the body', 'Every route into and out of a body, what Myo reads through each one today, and exactly what reaching further would take.')}
        <div class="banner"><strong>Myo reads and guides. It never treats, never stimulates and never delivers anything.</strong> The treating column describes what other companies make and what clinicians do, so you can see where Myo stops and why.</div>
        <div class="seg kt-tabs" role="tablist" aria-label="Reach the body">${TABS.map(([k, l]) => `<button role="tab" aria-selected="${R.tab === k}" data-act="rch-tab" data-t="${k}">${esc(l)}</button>`).join('')}</div>
        ${body}`;
    }
  });
  OS.act('rch-tab', (el) => { R.tab = el.dataset.t; R.open = null; OS.render(); });
  OS.act('rch-grp', (el) => { R.group = el.dataset.g; OS.render(); });
  OS.act('rch-open', (el) => { R.open = R.open === el.dataset.id ? null : el.dataset.id; OS.render(); });
  OS.reach = { ROUTES, byId, readNow: () => readNow().map((x) => x.id) };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — LIVING CELLS: what your cells are doing, drawn as they move ═══
   Watch       · five animated scenes: blood, heart muscle, working muscle, nerve and immune cells. Blood and heart run
                 at the member's pulse (live with a chest strap, js/strap.js), muscle works harder as the pulse rises
                 above rest, and the number of blood and immune cells drawn follows the latest blood count (js/record.js)
   Whole body  · red cells made each second, worked out from the member's own red cell count and blood volume, next to
                 published averages for the whole body
   Microscope  · real cells: a USB microscope (or any camera) over the skin beside a fingernail shows blood moving in
                 capillaries. Pictures are processed on this device and never stored or sent
   What's real · for every scene, what is measured, what is worked out and what is only drawn
   No wearable, phone or blood test can watch single cells inside a living body, and every scene says so. Counts are
   shown as numbers with their source and date: never good or bad colours, never an alarm, no diagnosis (r0c).
   This page saves nothing. */
(function () {
  'use strict';
  const { esc, icon, pill } = OS;
  const TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
  const TABS = [['watch', 'Watch'], ['body', 'Whole body'], ['scope', 'Microscope'], ['real', 'What’s real']];
  const C = { tab: 'watch', scene: 'blood', play: null, pulse: null, sleep: false, opened: 0 };
  const has = (r) => !!OS.views[r];
  const still = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } };
  const playing = () => (C.play == null ? !still() : C.play);

  const SRC = {
    turn: ['Sender and Milo, “The distribution of cellular turnover in the human body”, Nature Medicine 2021', 'https://www.nature.com/articles/s41591-020-01182-9', 'About 330 billion cells replaced a day, most of them blood cells'],
    count: ['Hatton and colleagues, “The human cell count and size distribution”, PNAS 2023', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10523466/', 'About 36 trillion cells in a reference man and 28 trillion in a reference woman'],
    vol: ['Nadler, Hidalgo and Bloch, “Prediction of blood volume in normal human adults”, Surgery 1962', 'https://pubmed.ncbi.nlm.nih.gov/21936146/', 'Blood volume from height, weight and sex'],
    life: ['Franco, “Measurement of red cell lifespan and aging”, Transfusion Medicine and Hemotherapy 2012', 'https://pubmed.ncbi.nlm.nih.gov/23801920/', 'How red cell lifespan is measured. Myo uses the usual figure of about 120 days'],
    heart: ['Bergmann and colleagues, “Dynamics of cell generation and turnover in the human heart”, Cell 2015', 'https://pubmed.ncbi.nlm.nih.gov/26073943/', 'Fewer than 1% of heart muscle cells are replaced each year in adults'],
    cap: ['Aguiar and colleagues, nailfold videocapillaroscopy study, Angiology 2006', 'https://pubmed.ncbi.nlm.nih.gov/17067982/', 'Red cells moved at about 0.9 mm a second at rest in 14 healthy volunteers']
  };
  const cite = (k) => `<sup class="ai-cite"><a href="${SRC[k][1]}" target="_blank" rel="noopener" title="${esc(SRC[k][0])}">source<span class="sr"> (opens a new tab)</span></a></sup>`;

  /* ── the member's numbers ── */
  const lab = (s, id) => { try { const x = OS.record && OS.record.valueOf(s, id); return x && Number.isFinite(+x.v) && +x.v > 0 ? { v: +x.v, d: x.d || null } : null; } catch { return null; } };
  const sig = (s) => { try { return OS.twinlive ? OS.twinlive.signals(s) : []; } catch { return []; } };
  function pulseOf(s) {
    const S = sig(s), L = S.find((x) => x.k === 'live'), r = S.find((x) => x.k === 'rhr');
    const rest = r ? clamp(r.raw, 30, 130) : null;
    if (L) return { hr: L.raw, rest, kind: 'live', src: `${L.src}, live` };
    if (C.pulse) return { hr: C.pulse, rest, kind: 'try', src: 'the slider, not a reading' };
    if (r) return { hr: rest, rest, kind: 'rest', src: `${r.src}${r.when ? `, ${r.when}` : ''}` };
    return { hr: 65, rest: null, kind: 'none', src: 'a typical resting pulse, until you add yours' };
  }
  // 0 at rest, 1 at the top of the pulse reserve (highest pulse estimated as 208 − 0.7 × age)
  function effortOf(hr, rest, age) { const lo = rest || 65, hi = Math.max(lo + 30, 208 - 0.7 * (+age || 35)); return clamp((hr - lo) / (hi - lo), 0, 1); }
  // Nadler 1962: litres, from height in metres and weight in kilograms
  function bloodLitres(p) {
    const h = +p.heightCm / 100, w = +p.weightKg; if (!(h > 1 && h < 2.4 && w > 30 && w < 300)) return null;
    return p.sex === 'F' ? 0.3561 * h ** 3 + 0.03308 * w + 0.1833 : 0.3669 * h ** 3 + 0.03219 * w + 0.6041;
  }
  // rbc in millions per microlitre. A steady body replaces its red cells once per lifespan (about 120 days)
  const redTotal = (rbc, litres) => rbc * 1e6 * litres * 1e6;
  const redPerSecond = (rbc, litres) => redTotal(rbc, litres) / (120 * 86400);
  const words = (n) => (n >= 1e12 ? `${(n / 1e12).toFixed(1)} trillion` : n >= 1e9 ? `${(n / 1e9).toFixed(1)} billion` : n >= 1e6 ? `${(n / 1e6).toFixed(1)} million` : Math.round(n).toLocaleString());
  const when = (x) => (x.d ? (OS.fmtDate ? OS.fmtDate(x.d) : x.d) : 'no date');

  /* ── scenes ── */
  const SCENES = {
    blood: { name: 'Blood', size: 'About 0.1 mm across', about: 'Red cells carry oxygen, squeezing and tumbling with each heartbeat. White cells roll along the wall looking for trouble. Platelets are the small pieces that plug leaks.',
      speed: 'The rhythm is your pulse. The flow is slowed so you can follow single cells.',
      drawn: 'White cells and platelets are drawn far more often than they occur: real blood has hundreds of red cells for every white one. Shapes, paths and speed are illustration.' },
    heart: { name: 'Heart muscle', size: 'Each cell is about 0.1 mm long', about: 'Before every beat a wave of charge passes from cell to cell. Calcium floods in, the cell shortens, then calcium is pumped back out and it relaxes. Almost all of these cells last a lifetime.', cite: 'heart',
      speed: 'One wave for each beat, at your pulse. The wave is slowed so you can see it cross.',
      drawn: 'The calcium glow, how far cells shorten and the wave’s path are illustration. A pulse sensor knows when a beat came, not what each cell did.' },
    muscle: { name: 'Working muscle', size: 'About 0.01 mm across', about: 'Inside a muscle cell, thick and thin filaments slide past each other to shorten it. The bean shapes are mitochondria, which use oxygen to make ATP, the fuel each stroke spends.',
      speed: 'It works harder as your pulse climbs above rest.',
      drawn: 'Effort is judged from pulse alone, which also rises with heat, stress and caffeine. The number of sparks is illustration, not a measure of your ATP.' },
    nerve: { name: 'Nerve cells', size: 'Cell bodies are about 0.02 mm across', about: 'Each cell adds up the signals it receives. Past a tipping point it fires, and the pulse runs down its branches to the next cells. Awake, cells fire out of step. In deep sleep they fall silent and fire together in slow waves.',
      speed: 'Slowed down. Choose awake or deep sleep.',
      drawn: 'Nothing here comes from your data. No wearable can tell Myo when a single brain cell fires.' },
    immune: { name: 'Immune cells', size: 'About 0.1 mm across', about: 'Neutrophils crawl toward the chemical trail bacteria leave, then swallow them. Lymphocytes, the round cells with a large centre, check for threats they recognise.',
      speed: 'Sped up. A real neutrophil takes minutes to crawl this far.',
      drawn: 'The bacteria are part of the scene and never mean you have an infection. A blood count samples cells passing through your blood, not cells at work in your tissues.' }
  };
  const ORDER = Object.keys(SCENES);

  let W = 0, H = 0, g = null, cv = null, raf = 0, tick = 0, T = 0, phase = 0, last = 0, P = null, fx = {}, seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const rr = (a, b) => a + (b - a) * rnd();
  const beatShape = (p) => { const x = p % 1; return x < 0.12 ? x / 0.12 : Math.exp(-(x - 0.12) * 5.5); };

  function params(s) {
    const pu = pulseOf(s), p = s.profile || {}, L = { rbc: lab(s, 'rbc'), wbc: lab(s, 'wbc'), plt: lab(s, 'plt'), neut: lab(s, 'neut'), lymph: lab(s, 'lymph') };
    return { ...pu, effort: effortOf(pu.hr, pu.rest, p.age), L };
  }
  const nOf = (x, usual, n, lo, hi) => Math.round(clamp((x ? x.v / usual : 1) * n, lo, hi));

  function build(k) {
    seed = 7; fx = {}; const L = P.L, area = clamp(W / 760, 0.5, 1.15);
    if (k === 'blood') {
      const R = clamp(H * 0.062, 15, 26), one = (t, r) => ({ t, r, x: rr(0, W), y: rr(-0.82, 0.82), a: rr(0, TAU), w: rr(-1, 1), z: rr(0.72, 1.12) });
      fx.cells = Array.from({ length: Math.round(nOf(L.rbc, 4.9, 58, 26, 84) * area) }, () => one('r', R)).concat(Array.from({ length: nOf(L.plt, 260, 9, 3, 18) }, () => one('p', R * 0.3)));
      fx.white = Array.from({ length: nOf(L.wbc, 6.5, 2, 1, 5) }, (_, i) => ({ t: 'w', r: R * 1.55, x: rr(0, W), y: i % 2 ? 0.8 : -0.8, a: 0, z: 1 }));
      fx.cells.sort((a, b) => a.z - b.z);
    } else if (k === 'heart') {
      const rows = 5, h = H / rows; fx.rows = [];
      for (let r = -1; r <= rows; r++) { const row = []; let x = -rr(20, 120); while (x < W + 140) { const w = rr(120, 190) * clamp(area, 0.7, 1); row.push({ x, w, n: rr(0.38, 0.62) }); x += w; } fx.rows.push({ y: r * h, h, row }); }
    } else if (k === 'muscle') {
      fx.mito = Array.from({ length: Math.round(11 * area) }, (_, i) => ({ x: ((i + 0.5) / Math.round(11 * area)) * W + rr(-14, 14), row: i % 2, r: rr(17, 25), a: rr(-0.25, 0.25), p: rr(0, 1) })); fx.atp = []; fx.work = 0;
    } else if (k === 'nerve') {
      const n = W < 520 ? 7 : 11; fx.n = [];
      for (let i = 0; i < n; i++) { let b = null; for (let t = 0; t < 30; t++) { const c = { x: rr(0.07, 0.93) * W, y: rr(0.13, 0.87) * H }, d = Math.min(9999, ...fx.n.map((o) => Math.hypot(o.x - c.x, o.y - c.y))); if (!b || d > b.d) b = { ...c, d }; } fx.n.push({ x: b.x, y: b.y, r: rr(11, 16), v: rr(0, 0.9), glow: 0, rate: rr(0.25, 0.6), rays: Array.from({ length: 6 }, (_, j) => [(j / 6) * TAU + rr(-0.35, 0.35), rr(24, 46), rr(-0.5, 0.5)]) }); }
      fx.e = []; fx.n.forEach((a, i) => fx.n.map((b, j) => [j, Math.hypot(a.x - b.x, a.y - b.y)]).filter(([j]) => j !== i).sort((x, y) => x[1] - y[1]).slice(0, 2).forEach(([j, d]) => fx.e.push({ i, j, d, bx: rr(-0.22, 0.22), run: [] })));
    } else {
      const c = (t, r) => ({ t, r, x: rr(0.08, 0.92) * W, y: rr(0.12, 0.88) * H, a: rr(0, TAU), s: rr(0, 9), eat: 0 });
      fx.im = Array.from({ length: nOf(L.neut, 3.8, 4, 2, 8) }, () => c('n', 24)).concat(Array.from({ length: nOf(L.lymph, 2, 3, 1, 6) }, () => c('l', 16)));
      fx.bug = Array.from({ length: 9 }, () => c('b', 6)); fx.rbc = Array.from({ length: 5 }, () => c('r', 15));
      fx.fib = Array.from({ length: 13 }, () => [rr(-0.1, 1) * W, rr(0, 1) * H, rr(0.2, 0.5) * W, rr(-60, 60), rr(-50, 50)]);
    }
  }

  const ball = (x, y, r, a, b) => { const G = g.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.1, x, y, r); G.addColorStop(0, a); G.addColorStop(1, b); g.fillStyle = G; };
  function backdrop(a, b) { const G = g.createLinearGradient(0, 0, 0, H); G.addColorStop(0, a); G.addColorStop(0.5, b); G.addColorStop(1, a); g.fillStyle = G; g.fillRect(0, 0, W, H); }
  function redCell(x, y, r, a, tilt, alpha) {
    g.save(); g.translate(x, y); g.rotate(a); g.globalAlpha = alpha; const sq = mix(0.34, 1, Math.abs(tilt));
    g.scale(1, sq); g.beginPath(); g.arc(0, 0, r, 0, TAU); ball(0, 0, r, '#ff8576', '#a81528'); g.fill();
    g.beginPath(); g.arc(0, 0, r * 0.5, 0, TAU); const G = g.createRadialGradient(0, 0, 0, 0, 0, r * 0.55); G.addColorStop(0, 'rgba(112,8,24,.62)'); G.addColorStop(1, 'rgba(112,8,24,0)'); g.fillStyle = G; g.fill(); g.restore();
  }
  function whiteCell(x, y, r, t, kind, a) {
    g.save(); g.translate(x, y); g.beginPath();
    for (let i = 0; i <= 28; i++) { const q = (i / 28) * TAU, lead = kind === 'n' ? 1 + 0.26 * Math.max(0, Math.cos(q - a)) : 1, k = r * lead * (1 + 0.05 * Math.sin(q * 5 + t * 2) + 0.04 * Math.sin(q * 3 - t * 1.4)); const px = Math.cos(q) * k, py = Math.sin(q) * k; if (i) g.lineTo(px, py); else g.moveTo(px, py); }
    g.closePath(); ball(0, 0, r * 1.25, 'rgba(236,250,255,.95)', 'rgba(104,176,204,.62)'); g.fill(); g.strokeStyle = 'rgba(214,246,255,.8)'; g.lineWidth = 1.2; g.stroke();
    g.fillStyle = 'rgba(86,70,176,.8)';
    if (kind === 'l') { g.beginPath(); g.arc(0, 0, r * 0.7, 0, TAU); g.fill(); } else [[-0.32, -0.22], [0.06, 0.16], [0.36, -0.2]].forEach(([u, v]) => { g.beginPath(); g.arc(u * r, v * r, r * 0.27, 0, TAU); g.fill(); });
    g.restore();
  }

  const DRAW = {
    blood(dt) {
      const b = beatShape(phase), v = (34 + 128 * b) * (1 + P.effort * 0.9), wall = H * 0.085, half = H / 2 - wall - 8;
      backdrop('#22060f', '#4c0d1a');
      for (const c of fx.white) { c.x += dt * v * 0.13; c.a += dt * v * 0.006; if (c.x > W + 60) { c.x = -60; } }
      const edge = (top) => { g.beginPath(); g.moveTo(0, top ? 0 : H); for (let x = 0; x <= W + 20; x += 20) { const y = wall + Math.sin(x / 74) * 3 + b * 3; g.lineTo(x, top ? wall * 2 - y : H - (wall * 2 - y)); } g.lineTo(W, top ? 0 : H); g.closePath(); g.fillStyle = '#8d3a4a'; g.fill(); g.strokeStyle = '#d98a93'; g.lineWidth = 2; g.stroke(); for (let x = 40; x < W; x += 118) { g.beginPath(); g.ellipse(x, top ? wall * 0.52 : H - wall * 0.52, 20, 5, 0, 0, TAU); g.fillStyle = 'rgba(72,20,50,.75)'; g.fill(); } };
      for (const c of fx.cells) {
        const prof = 1 - 0.62 * c.y * c.y; c.x += dt * v * prof * c.z; c.a += dt * c.w * (0.35 + b); if (c.x > W + 40) { c.x = -40; c.y = rr(-0.82, 0.82); }
        const y = H / 2 + c.y * half + Math.sin(T * 1.3 + c.w * 9) * 2.5;
        if (c.t === 'r') redCell(c.x, y, c.r * c.z, c.a, Math.sin(T * 0.8 * c.w + c.a), 0.55 + 0.42 * c.z - 0.05); else { g.beginPath(); g.ellipse(c.x, y, c.r * 1.25, c.r * 0.85, c.a, 0, TAU); ball(c.x, y, c.r * 1.3, '#ffe9b8', '#d59a4a'); g.fill(); }
      }
      edge(true); edge(false);
      for (const c of fx.white) whiteCell(c.x, H / 2 + c.y * (half - c.r * 0.55), c.r, T, 'w', c.a);
    },
    heart() {
      backdrop('#1a0714', '#2b0b1a'); const p = phase % 1, front = p * 1.9;
      fx.rows.forEach((R, ri) => R.row.forEach((c) => {
        const d = front - (c.x + c.w / 2) / W * 0.75 - ri * 0.03, ca = d < 0 ? 0 : d < 0.13 ? d / 0.13 : Math.exp(-(d - 0.13) * 3.6), sh = 0.11 * ca, x = c.x + c.w * sh / 2, w = c.w * (1 - sh), h = R.h * (0.82 + sh * 0.7), y = R.y + (R.h - h) / 2;
        const G = g.createLinearGradient(x, y, x, y + h), m = (a, b) => Math.round(mix(a, b, ca)); G.addColorStop(0, `rgb(${m(122, 255)},${m(34, 176)},${m(54, 96)})`); G.addColorStop(1, `rgb(${m(82, 214)},${m(18, 84)},${m(40, 62)})`);
        g.beginPath(); if (g.roundRect) g.roundRect(x + 2, y, Math.max(4, w - 4), h, 13); else g.rect(x + 2, y, w - 4, h); g.fillStyle = G; g.fill();
        g.save(); g.clip(); g.strokeStyle = `rgba(255,220,205,${0.1 + ca * 0.16})`; g.lineWidth = 2; g.beginPath(); const step = 9 * (1 - sh * 1.6); for (let q = x + 8; q < x + w - 4; q += step) { g.moveTo(q, y); g.lineTo(q, y + h); } g.stroke(); g.restore();
        g.beginPath(); g.ellipse(x + w * c.n, y + h / 2, 15, 8, 0, 0, TAU); g.fillStyle = 'rgba(70,26,92,.85)'; g.fill();
        g.fillStyle = 'rgba(255,214,190,.75)'; g.fillRect(x + w - 3, y + h * 0.12, 3, h * 0.76);
      }));
    },
    muscle(dt) {
      backdrop('#0c1230', '#131a44'); const e = P.effort; fx.work += dt * (0.22 + e * 1.5);
      const con = (0.5 - 0.5 * Math.cos(fx.work * TAU)) * (0.28 + 0.72 * e), sarc = mix(150, 112, con), rows = 4, band = H * 0.62, y0 = (H - band) / 2, rh = band / rows, mid = W / 2;
      for (let r = 0; r < rows; r++) {
        const cy = y0 + rh * (r + 0.5); g.fillStyle = 'rgba(255,120,130,.07)'; g.fillRect(0, cy - rh * 0.44, W, rh * 0.88);
        for (let i = -Math.ceil(mid / sarc) - 1; i <= Math.ceil(mid / sarc) + 1; i++) {
          const z = mid + i * sarc; g.fillStyle = '#ffd9a0'; g.fillRect(z - 2, cy - rh * 0.42, 4, rh * 0.84);
          for (let f = -1; f <= 1; f++) {
            const fy = cy + f * rh * 0.27; g.strokeStyle = '#5fd6ee'; g.lineWidth = 2; g.beginPath(); g.moveTo(z, fy - 5); g.lineTo(z + 54, fy - 5); g.moveTo(z + sarc, fy + 5); g.lineTo(z + sarc - 54, fy + 5); g.stroke();
            g.strokeStyle = '#ff6f7d'; g.lineWidth = 4.5; g.lineCap = 'round'; g.beginPath(); g.moveTo(z + sarc / 2 - 40, fy); g.lineTo(z + sarc / 2 + 40, fy); g.stroke(); g.lineCap = 'butt';
          }
        }
      }
      fx.mito.forEach((m) => {
        const y = m.row ? H - y0 * 0.48 : y0 * 0.48, glow = 0.35 + 0.65 * e; g.save(); g.translate(m.x, y); g.rotate(m.a); g.shadowColor = '#ffb14a'; g.shadowBlur = 6 + 20 * glow; g.beginPath(); g.ellipse(0, 0, m.r * 1.6, m.r * 0.72, 0, 0, TAU); ball(0, 0, m.r * 1.7, '#ffcf83', '#a9521d'); g.fill(); g.shadowBlur = 0;
        g.strokeStyle = 'rgba(92,36,10,.75)'; g.lineWidth = 2; g.beginPath(); for (let q = -m.r * 1.2; q <= m.r * 1.2; q += 3) { const v = Math.sin(q * 0.62) * m.r * 0.4; if (q === -m.r * 1.2) g.moveTo(q, v); else g.lineTo(q, v); } g.stroke(); g.restore();
        m.p += dt * (0.35 + e * 3.4); while (m.p > 1) { m.p -= 1; if (fx.atp.length < 160) fx.atp.push({ x: m.x + rr(-14, 14), y, to: H / 2 + rr(-band / 2, band / 2) * 0.9, t: 0, dx: rr(-46, 46) }); }
      });
      fx.atp = fx.atp.filter((a) => (a.t += dt * 0.75) < 1); fx.atp.forEach((a) => { g.beginPath(); g.arc(a.x + a.dx * a.t, mix(a.y, a.to, a.t), 3.1, 0, TAU); g.fillStyle = `rgba(255,240,150,${1 - a.t * 0.8})`; g.fill(); });
    },
    nerve(dt) {
      backdrop('#04101f', '#071c33'); const wave = C.sleep ? Math.max(0, Math.sin(T * TAU / 2.2)) ** 3 : 0;
      const curve = (e, t) => { const a = fx.n[e.i], b = fx.n[e.j], mx = (a.x + b.x) / 2 + (b.y - a.y) * e.bx, my = (a.y + b.y) / 2 - (b.x - a.x) * e.bx, u = 1 - t; return [u * u * a.x + 2 * u * t * mx + t * t * b.x, u * u * a.y + 2 * u * t * my + t * t * b.y, mx, my]; };
      fx.e.forEach((e) => { const a = fx.n[e.i], b = fx.n[e.j], c = curve(e, 0); g.strokeStyle = 'rgba(88,190,214,.42)'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(a.x, a.y); g.quadraticCurveTo(c[2], c[3], b.x, b.y); g.stroke(); });
      fx.n.forEach((n, i) => {
        n.v += dt * (C.sleep ? wave * 2.6 : n.rate); n.glow = Math.max(0, n.glow - dt * 2.6);
        if (n.v >= 1) { n.v = C.sleep ? -0.15 : rr(0, 0.2); n.glow = 1; fx.e.forEach((e) => { if (e.i === i) e.run.push(0); }); }
        g.strokeStyle = `rgba(${Math.round(mix(110, 255, n.glow))},${Math.round(mix(205, 240, n.glow))},222,.8)`; n.rays.forEach(([a, l, k]) => { g.lineWidth = 3; g.beginPath(); g.moveTo(n.x, n.y); const x = n.x + Math.cos(a) * l, y = n.y + Math.sin(a) * l; g.quadraticCurveTo(n.x + Math.cos(a + k) * l * 0.6, n.y + Math.sin(a + k) * l * 0.6, x, y); g.stroke(); g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a + 0.6) * l * 0.4, y + Math.sin(a + 0.6) * l * 0.4); g.moveTo(x, y); g.lineTo(x + Math.cos(a - 0.5) * l * 0.45, y + Math.sin(a - 0.5) * l * 0.45); g.stroke(); });
        g.save(); g.shadowColor = '#8ff6ff'; g.shadowBlur = 8 + 34 * n.glow; g.beginPath(); g.arc(n.x, n.y, n.r * (1 + n.glow * 0.12), 0, TAU); ball(n.x, n.y, n.r, n.glow > 0.35 ? '#ffffff' : '#a5f2ee', n.glow > 0.35 ? '#5fe9e0' : '#1d7f93'); g.fill(); g.restore(); g.beginPath(); g.arc(n.x, n.y, n.r * 0.36, 0, TAU); g.fillStyle = 'rgba(10,46,82,.7)'; g.fill();
      });
      fx.e.forEach((e) => { e.run = e.run.map((t) => t + dt * 170 / Math.max(80, e.d)).filter((t) => { if (t < 1) return true; if (!C.sleep) fx.n[e.j].v += 0.16; return false; }); e.run.forEach((t) => { const [x, y] = curve(e, t); g.save(); g.shadowColor = '#fff2a8'; g.shadowBlur = 14; g.beginPath(); g.arc(x, y, 4.2, 0, TAU); g.fillStyle = '#fff7cf'; g.fill(); g.restore(); }); });
    },
    immune(dt) {
      backdrop('#0e1428', '#1a2140'); g.strokeStyle = 'rgba(190,176,220,.15)'; g.lineWidth = 5; fx.fib.forEach(([x, y, l, a, b]) => { g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + l * 0.3, y + a, x + l * 0.7, y + b, x + l, y + a * 0.4); g.stroke(); });
      fx.rbc.forEach((c) => redCell(c.x, c.y, c.r, c.a, 0.8, 0.5));
      fx.bug.forEach((b) => { b.a += dt * Math.sin(T * 1.7 + b.s) * 2; b.x = clamp(b.x + Math.cos(b.a) * dt * 9, 12, W - 12); b.y = clamp(b.y + Math.sin(b.a) * dt * 9, 12, H - 12); b.eat = Math.max(0, b.eat - dt); if (b.eat) return; g.save(); g.translate(b.x, b.y); g.rotate(b.a); g.strokeStyle = '#9be15d'; g.lineCap = 'round'; g.lineWidth = 7; g.beginPath(); g.moveTo(-6, 0); g.lineTo(6, 0); g.stroke(); g.lineWidth = 1.2; g.beginPath(); g.moveTo(-9, 0); g.quadraticCurveTo(-15, 5 * Math.sin(T * 9 + b.s), -21, 0); g.stroke(); g.restore(); });
      fx.im.forEach((c) => {
        let aim = c.a + Math.sin(T * 0.5 + c.s) * 0.7, v = 11;
        if (c.t === 'n') { const near = fx.bug.filter((b) => !b.eat).sort((a, b) => Math.hypot(a.x - c.x, a.y - c.y) - Math.hypot(b.x - c.x, b.y - c.y))[0]; if (near) { aim = Math.atan2(near.y - c.y, near.x - c.x); v = 24; if (Math.hypot(near.x - c.x, near.y - c.y) < c.r * 0.9) { near.eat = 7; near.x = rr(0.06, 0.94) * W; near.y = rnd() < 0.5 ? 14 : H - 14; } } }
        c.a += Math.atan2(Math.sin(aim - c.a), Math.cos(aim - c.a)) * Math.min(1, dt * 1.5); c.x += Math.cos(c.a) * v * dt; c.y += Math.sin(c.a) * v * dt; if (c.x < c.r || c.x > W - c.r || c.y < c.r || c.y > H - c.r) { c.x = clamp(c.x, c.r, W - c.r); c.y = clamp(c.y, c.r, H - c.r); c.a += Math.PI * 0.6; }
        fx.im.forEach((o) => { if (o === c) return; const d = Math.hypot(c.x - o.x, c.y - o.y), m = (c.r + o.r) * 1.05; if (d > 0 && d < m) { c.x += ((c.x - o.x) / d) * (m - d) * 0.3; c.y += ((c.y - o.y) / d) * (m - d) * 0.3; } });
        whiteCell(c.x, c.y, c.r, T + c.s, c.t, c.a);
      });
    }
  };

  function size() {
    const b = cv.getBoundingClientRect(), r = Math.min(2, window.devicePixelRatio || 1); W = Math.max(280, b.width); H = Math.max(200, b.height);
    cv.width = Math.round(W * r); cv.height = Math.round(H * r); g = cv.getContext('2d'); g.setTransform(r, 0, 0, r, 0, 0); build(C.scene);
  }
  function paintOnce(dt) { T += dt; phase += dt * P.hr / 60; DRAW[C.scene](dt); }
  function loop(t) { raf = requestAnimationFrame(loop); const dt = Math.min(0.05, (t - last) / 1000 || 0); last = t; paintOnce(dt); }
  const setText = (id, t) => { const e = document.getElementById(id); if (e && e.textContent !== t) e.textContent = t; };
  function refresh() {
    P = params(OS.state); setText('cel-hr', String(Math.round(P.hr))); setText('cel-src', P.src); setText('cel-eff', `${Math.round(P.effort * 100)}%`);
    const b = document.getElementById('cel-kind'); if (b) { b.textContent = KIND[P.kind]; b.dataset.k = P.kind; }
  }
  const KIND = { live: 'Live', rest: 'Your resting pulse', try: 'Trying a pulse', none: 'Example pulse' };

  function watchTab(s) {
    const p = P = params(s), S = SCENES[C.scene], L = p.L, on = playing();
    const cells = { blood: [['Red cells', L.rbc, 'million per µL'], ['White cells', L.wbc, 'thousand per µL'], ['Platelets', L.plt, 'thousand per µL']], immune: [['Neutrophils', L.neut, 'thousand per µL'], ['Lymphocytes', L.lymph, 'thousand per µL']] }[C.scene] || [];
    const usesPulse = ['blood', 'heart', 'muscle'].includes(C.scene);
    const facts = (usesPulse ? [`<div><dt>Pulse</dt><dd><b class="num" id="cel-hr">${Math.round(p.hr)}</b> bpm <span class="cel-kind" id="cel-kind" data-k="${p.kind}">${KIND[p.kind]}</span><small>From <span id="cel-src">${esc(p.src)}</span></small></dd></div>`] : [])
      .concat(C.scene === 'muscle' ? [`<div><dt>Effort in this scene</dt><dd><b class="num" id="cel-eff">${Math.round(p.effort * 100)}%</b><small>Of the way from your resting pulse to an estimated highest pulse</small></dd></div>`] : [])
      .concat(cells.map(([n, x, u]) => `<div><dt>${n}</dt><dd>${x ? `<b class="num">${esc(String(x.v))}</b> ${u}<small>${s.sample ? 'Sample data' : 'Your blood count'}, ${esc(when(x))}</small>` : `Typical number drawn<small>No result in your record</small>`}</dd></div>`));
    const st = OS.strap, canStrap = usesPulse && st && st.ok;
    return `<div class="seg cel-scenes" role="tablist" aria-label="Cells to watch">${ORDER.map((k) => `<button role="tab" aria-selected="${C.scene === k}" data-act="cel-scene" data-k="${k}">${SCENES[k].name}</button>`).join('')}</div>
      <section class="card cel-main"><div class="cel-stage"><canvas id="cel-cv" role="img" aria-label="Animated drawing: ${esc(S.name)}. ${esc(S.about)}"></canvas>
          <span class="cel-tag">Animation, not a view inside you</span>
          <button class="btn sm cel-play" data-act="cel-play" aria-pressed="${on}">${on ? 'Pause' : 'Play'}</button></div>
        <div class="cel-under"><div><h2>${esc(S.name)}</h2><p>${esc(S.about)}${S.cite ? cite(S.cite) : ''}</p><p class="small muted">${esc(S.size)}. ${esc(S.speed)}</p>
            ${C.scene === 'nerve' ? `<div class="row"><button class="btn ${C.sleep ? 'ghost' : ''} sm" data-act="cel-sleep" data-v="0" aria-pressed="${!C.sleep}">Awake</button><button class="btn ${C.sleep ? '' : 'ghost'} sm" data-act="cel-sleep" data-v="1" aria-pressed="${C.sleep}">Deep sleep</button></div>` : ''}
            ${usesPulse && p.kind !== 'live' ? `<div class="cel-try"><label for="cel-pulse">Try another pulse</label><input id="cel-pulse" type="range" min="40" max="190" step="1" value="${Math.round(p.hr)}">${C.pulse ? '<button class="btn ghost sm" data-act="cel-reset">Back to my pulse</button>' : ''}</div>` : ''}
            ${canStrap ? `<div class="row">${st.on ? `<button class="btn ghost sm" data-act="cel-strap-off">Disconnect ${esc(st.name)}</button>` : `<button class="btn sm" data-act="cel-strap" ${st.state === 'connecting' ? 'disabled' : ''}>${icon('wearable', 15)} ${st.state === 'connecting' ? 'Connecting…' : 'Use my live pulse'}</button>`}</div>` : ''}
            ${usesPulse && st && !st.ok ? '<p class="fine">For a live pulse, open Myo in Chrome or Edge on a computer or Android phone and connect a chest strap.</p>' : ''}</div>
          <div>${facts.length ? `<dl class="cel-facts">${facts.join('')}</dl>` : '<p class="small">This scene runs on its own. Nothing in it comes from your data.</p>'}
            ${cells.some(([, x]) => !x) && has('record') ? '<a class="btn ghost sm" href="#record">Add a blood count</a>' : ''}</div></div>
        <p class="fine"><b>What’s only drawn:</b> ${esc(S.drawn)}</p></section>`;
  }

  /* ── whole body ── */
  const TURN = 330e9 / 86400;
  function bodyNums(s) {
    const p = s.profile || {}, set = !p.unset, lit = set ? bloodLitres(p) : null, rbc = lab(s, 'rbc'), wbc = lab(s, 'wbc');
    return { lit, rbc, wbc, per: lit && rbc ? redPerSecond(rbc.v, lit) : null, total: lit && rbc ? redTotal(rbc.v, lit) : null, white: lit && wbc ? wbc.v * 1e3 * lit * 1e6 : null };
  }
  function bodyTab(s) {
    const B = bodyNums(s), need = [!B.lit && ['your height and weight', 'profile'], !B.rbc && ['a red cell count', 'record']].filter(Boolean);
    return `<section class="card"><div class="card-h"><h2>Since you opened this page</h2><span class="muted small"><span id="cel-sec">0</span> seconds</span></div>
        <div class="cel-count"><div><b class="num" id="cel-all">0</b><span>cells replaced in an average adult body${cite('turn')}</span></div>
          ${B.per ? `<div><b class="num" id="cel-red">0</b><span>red cells made, worked out for ${s.sample ? 'the sample member' : 'you'}</span></div>` : ''}</div>
        <p class="fine">These count up from averages. They aren’t readings, and nothing in your body is being counted.</p></section>
      <section class="card"><div class="card-h"><h2>${s.sample ? 'The sample member’s blood' : 'Your blood'}</h2>${pill('muted', 'Estimate')}</div>
        ${B.lit || B.rbc ? `<dl class="cel-facts wide">
          ${B.lit ? `<div><dt>Blood volume</dt><dd><b class="num">${B.lit.toFixed(1)}</b> litres<small>From height, weight and sex${cite('vol')}</small></dd></div>` : ''}
          ${B.total ? `<div><dt>Red cells in it</dt><dd><b class="num">${words(B.total)}</b><small>Red cell count of ${B.rbc.v}, ${esc(when(B.rbc))}, times blood volume</small></dd></div><div><dt>Red cells made</dt><dd><b class="num">${words(B.per)}</b> a second<small>If each lasts about 120 days${cite('life')}</small></dd></div>` : ''}
          ${B.white ? `<div><dt>White cells in it</dt><dd><b class="num">${words(B.white)}</b><small>Most of the body’s white cells are in tissues, not blood</small></dd></div>` : ''}</dl>` : ''}
        ${need.length ? `<p class="small">Add ${need.map((x) => x[0]).join(' and ')} to work out your own numbers.</p><div class="row">${need.filter((x) => has(x[1])).map((x) => `<a class="btn ghost sm" href="#${x[1]}">${x[1] === 'profile' ? 'Open your profile' : 'Add a blood count'}</a>`).join('')}</div>` : ''}
        <p class="fine">Assumes a steady body. Bleeding, a blood donation, altitude, pregnancy, training and some conditions change how fast red cells are made.</p></section>
      <section class="card"><div class="card-h"><h2>The whole body</h2></div><p class="small">An adult body holds about 36 trillion cells in a reference man and 28 trillion in a reference woman.${cite('count')} About 330 billion are replaced each day, close to 4 million a second, and most of those are blood cells.${cite('turn')} Heart muscle is the opposite: fewer than 1 in 100 of its cells are replaced in a year.${cite('heart')}</p></section>`;
  }

  /* ── microscope: a real camera, processed here, never saved ── */
  const M = { stream: null, video: null, id: '', cams: [], view: 'contrast', zoom: 1, busy: false, err: '', prev: null, heat: null, token: 0, frozen: false, small: null };
  function stopCam() { M.token++; if (M.stream) M.stream.getTracks().forEach((t) => t.stop()); if (M.video) M.video.srcObject = null; M.stream = null; M.video = null; M.prev = null; M.heat = null; M.busy = false; M.frozen = false; }
  async function startCam(id) {
    stopCam(); const tk = M.token; M.err = ''; M.id = id || ''; M.busy = true; OS.render();
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error('This browser can’t open a camera.');
      const st = await navigator.mediaDevices.getUserMedia({ audio: false, video: { ...(id ? { deviceId: { exact: id } } : { facingMode: 'environment' }), width: { ideal: 1280 }, height: { ideal: 720 } } });
      if (tk !== M.token || OS.current !== 'cells' || C.tab !== 'scope') { st.getTracks().forEach((t) => t.stop()); return; }
      const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.srcObject = st; M.stream = st; M.video = v; st.getVideoTracks()[0].addEventListener('ended', () => { if (M.stream === st) { stopCam(); M.err = 'The camera was disconnected.'; if (OS.current === 'cells') OS.render(); } });
      await v.play(); if (tk !== M.token) return;
      M.cams = (await navigator.mediaDevices.enumerateDevices()).filter((d) => d.kind === 'videoinput'); const set = st.getVideoTracks()[0].getSettings(); M.id = set.deviceId || M.id; M.busy = false; if (OS.current === 'cells') OS.render();
    } catch (e) {
      if (tk !== M.token) return; stopCam(); const n = e && e.name;
      M.err = n === 'NotAllowedError' ? 'Camera access was declined. Allow it in your browser’s site settings, then try again.' : n === 'NotFoundError' || n === 'OverconstrainedError' ? 'No camera found. Plug in the microscope, then try again.' : n === 'NotReadableError' ? 'Another app is using that camera. Close it, then try again.' : (e && e.message) || 'The camera didn’t start.';
      if (OS.current === 'cells') OS.render();
    }
  }
  // green light is absorbed by haemoglobin, so stretching the green channel makes blood stand out dark
  function enhance(d, n) { const h = new Uint32Array(256); for (let i = 1; i < d.length; i += 4) h[d[i]]++; const cut = n * 0.01; let lo = 0, hi = 255, c = 0; while (lo < 254 && (c += h[lo]) < cut) lo++; c = 0; while (hi > lo + 1 && (c += h[hi]) < cut) hi--; const k = 255 / (hi - lo); for (let i = 0; i < d.length; i += 4) { const v = clamp((d[i + 1] - lo) * k, 0, 255); d[i] = d[i + 1] = d[i + 2] = v; } }
  function movement(d, st) { const n = d.length / 4; if (!st.prev || st.prev.length !== n) { st.prev = new Float32Array(n); st.heat = new Float32Array(n); for (let i = 0; i < n; i++) st.prev[i] = d[i * 4 + 1]; } for (let i = 0; i < n; i++) { const v = d[i * 4 + 1], q = Math.abs(v - st.prev[i]); st.prev[i] = v; st.heat[i] = st.heat[i] * 0.86 + (q > 7 ? q : 0) * 0.5; const e = clamp(st.heat[i] / 26, 0, 1), b = v * 0.55; d[i * 4] = b * (1 - e) + 62 * e; d[i * 4 + 1] = b * (1 - e) + 232 * e; d[i * 4 + 2] = b * (1 - e) + 220 * e; } }
  function scopeLoop() {
    raf = requestAnimationFrame(scopeLoop); const v = M.video, c = document.getElementById('cel-scope'); if (!v || !c || M.frozen || v.readyState < 2 || !v.videoWidth) return;
    const w = 640, h = Math.round(w * v.videoHeight / v.videoWidth); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; M.prev = null; }
    const x = c.getContext('2d', { willReadFrequently: true }), sw = v.videoWidth / M.zoom, sh = v.videoHeight / M.zoom; x.drawImage(v, (v.videoWidth - sw) / 2, (v.videoHeight - sh) / 2, sw, sh, 0, 0, w, h);
    if (M.view === 'plain') return; const im = x.getImageData(0, 0, w, h); if (M.view === 'contrast') enhance(im.data, w * h); else movement(im.data, M); x.putImageData(im, 0, 0);
  }
  function scopeTab() {
    const on = !!M.stream && !M.busy, V = [['plain', 'As seen'], ['contrast', 'Blood contrast'], ['move', 'Movement']];
    return `<section class="card"><div class="card-h"><h2>See real cells moving</h2>${on ? pill('good', 'Camera on') : ''}</div>
        <p>This is the one place at home where you can watch your own blood flow live. The skin beside a fingernail is thin, and its smallest vessels lie flat near the surface. Under a microscope of about 200× you see dark loops with red cells moving through them, single file or close to it.</p>
        ${M.err ? `<p class="banner" role="alert">${esc(M.err)}</p>` : ''}
        ${on ? `<div class="cel-stage scope"><canvas id="cel-scope" role="img" aria-label="Live picture from your camera"></canvas></div>
          <div class="cel-ctl"><div class="seg sm" role="group" aria-label="Picture">${V.map(([k, l]) => `<button aria-pressed="${M.view === k}" aria-selected="${M.view === k}" data-act="cel-view" data-k="${k}">${l}</button>`).join('')}</div>
            <label>Zoom <input id="cel-zoom" type="range" min="1" max="6" step="0.1" value="${M.zoom}"></label>
            ${M.cams.length > 1 ? `<label>Camera <select id="cel-cam">${M.cams.map((d, i) => `<option value="${esc(d.deviceId)}" ${d.deviceId === M.id ? 'selected' : ''}>${esc(d.label || `Camera ${i + 1}`)}</option>`).join('')}</select></label>` : ''}
            <button class="btn ghost sm" data-act="cel-freeze" aria-pressed="${M.frozen}">${M.frozen ? 'Resume' : 'Freeze'}</button><button class="btn ghost sm" data-act="cel-cam-off">Turn camera off</button></div>
          <p class="fine">${{ plain: 'The picture as the camera sends it.', contrast: 'Blood absorbs green light, so Myo shows the green part of the picture with the contrast stretched. Vessels look dark.', move: 'Teal marks what changed between frames. A shaking finger lights up everything, so rest your hand.' }[M.view]}</p>`
        : `<div class="row"><button class="btn" data-act="cel-cam" ${M.busy ? 'disabled' : ''}>${M.busy ? 'Starting…' : 'Open a camera'}</button></div>`}
        <p class="fine">The picture is processed on this device. Myo doesn’t record, save or send it, and the camera turns off when you leave this page.</p></section>
      <div class="grid g-2"><section class="card"><div class="card-h"><h2>How to get a clear view</h2></div><ol class="cel-steps"><li>Use a USB microscope that works as a webcam. An ordinary phone or laptop camera can’t magnify enough to show capillaries.</li><li>Warm your hands. Cold closes these vessels down.</li><li>Put a drop of clear oil, such as baby oil, on the skin just behind the nail of your ring finger. It stops glare. Skip this on broken skin.</li><li>Rest the finger on the table, touch the microscope to the oil lightly, and focus slowly. Pressing hard stops the flow.</li></ol></section>
        <section class="card"><div class="card-h"><h2>What you can and can’t see</h2></div><ul class="nr-list"><li><b>You can see</b> vessel loops, moving columns of red cells and the gaps between them.</li><li><b>You may not see</b> each cell clearly. That depends on the lens, the focus and how still you are. Capillaries are harder to see in darker skin.</li><li><b>For scale:</b> red cells here moved at about 0.9 mm a second at rest in 14 healthy volunteers.${cite('cap')}</li><li><b>Myo doesn’t assess the picture.</b> Loop shapes vary between healthy people. Clinicians use trained readers and calibrated microscopes for this.</li></ul></section></div>`;
  }

  /* ── what's real ── */
  function realTab() {
    const R = [['Blood', 'Pulse. Red cell, white cell and platelet counts from your last blood test.', 'Red cells made each second, from your count, blood volume and a 120-day lifespan.', 'Every cell’s shape, position and speed.'],
      ['Heart muscle', 'When each beat comes, from a strap, or your average resting pulse.', 'Nothing.', 'The calcium wave and how far each cell shortens.'],
      ['Working muscle', 'Pulse.', 'Effort, from your pulse between rest and an age-based estimate of your highest.', 'Filaments, mitochondria and ATP.'],
      ['Nerve cells', 'Nothing.', 'Nothing.', 'All of it.'], ['Immune cells', 'Neutrophil and lymphocyte counts from your last blood test.', 'Nothing.', 'The bacteria, the chase and every cell’s path.'],
      ['Microscope', 'The live picture itself.', 'Contrast and movement, from that picture.', 'Nothing.']];
    return `<section class="card"><div class="card-h"><h2>What’s measured and what’s drawn</h2></div><p class="small">Nothing you can wear or buy can follow single cells inside a living body. So Myo takes the few signals it really has, works out what it fairly can, and draws the rest from biology.</p>
        <div class="tbl-wrap"><table class="tbl compact"><caption class="sr">What is measured, worked out and drawn in each scene</caption><thead><tr><th scope="col">Scene</th><th scope="col">Measured</th><th scope="col">Worked out</th><th scope="col">Drawn</th></tr></thead><tbody>${R.map((r) => `<tr><th scope="row">${r[0]}</th>${r.slice(1).map((x) => `<td class="small">${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></section>
      <section class="card"><div class="card-h"><h2>How cells are watched for real</h2></div><ul class="nr-list"><li><b>A blood test</b> counts millions of cells at one moment, outside the body.</li><li><b>Capillary microscopes</b> film blood moving in the skin, as on the Microscope tab.</li><li><b>Research microscopes</b> follow single living cells, mostly in animals, in tissue samples or during surgery.</li><li><b>Scans such as MRI and PET</b> show whole regions. Each dot in the picture covers a great many cells.</li></ul></section>
      <section class="card"><div class="card-h"><h2>Sources</h2></div><ol class="ai-src">${Object.values(SRC).map(([n, u, d]) => `<li><a href="${u}" target="_blank" rel="noopener">${esc(n)}<span class="sr"> (opens a new tab)</span></a> <span class="muted small">· ${esc(d)}</span></li>`).join('')}</ol>
        <p class="fine">Education, not medical advice. This page doesn’t diagnose anything, and it saves nothing on your device.</p></section>`;
  }

  OS.register('cells', {
    title: 'Living cells', icon: 'cells',
    render(s) {
      return `${OS.ui.head('Body · Cells', 'Living cells', 'Your cells at work, moving with your own pulse and blood count.', has('learn') ? '<a class="btn ghost" href="#learn">Learn biology</a>' : '')}
        <div class="cel"><div class="banner"><strong>A model, not a camera inside you.</strong> No wearable can watch single cells in a living body. These scenes are drawn from biology and run on the readings you have. To see your own blood moving for real, use the Microscope tab.</div>
          <div class="seg kt-tabs" role="tablist" aria-label="Living cells">${TABS.map(([k, l]) => `<button role="tab" aria-selected="${C.tab === k}" data-act="cel-tab" data-t="${k}">${l}</button>`).join('')}</div>
          ${{ watch: watchTab, body: bodyTab, scope: scopeTab, real: realTab }[C.tab](s)}</div>`;
    },
    mount(root) {
      cancelAnimationFrame(raf); clearInterval(tick); if (!C.opened) C.opened = Date.now(); const off = []; let ro = null, seen = true, io = null;
      const run = () => { cancelAnimationFrame(raf); if (document.hidden || !seen) return; if (C.tab === 'watch' && playing()) { last = performance.now(); raf = requestAnimationFrame(loop); } else if (C.tab === 'scope' && M.stream) raf = requestAnimationFrame(scopeLoop); };
      if (C.tab === 'watch') {
        cv = root.querySelector('#cel-cv'); size(); for (let i = 0; i < 40; i++) paintOnce(0.05);
        ro = new ResizeObserver(() => { const b = cv.getBoundingClientRect(); if (Math.abs(b.width - W) > 2 || Math.abs(b.height - H) > 2) { size(); paintOnce(0); } }); ro.observe(cv);
        io = new IntersectionObserver((e) => { const v = e[e.length - 1].isIntersecting; if (v !== seen) { seen = v; run(); } }); io.observe(cv);
        const r = root.querySelector('#cel-pulse'); if (r) { r.addEventListener('input', () => { C.pulse = +r.value; refresh(); }); r.addEventListener('change', () => { OS.render(); const n = document.getElementById('cel-pulse'); if (n) n.focus(); }); }
        tick = setInterval(refresh, 1000);
        if (OS.strap) { let was = OS.strap.on; off.push(OS.strap.onChange(() => { if (OS.strap.on !== was) { was = OS.strap.on; if (OS.current === 'cells') setTimeout(() => OS.render(), 0); } else refresh(); })); }
      } else if (C.tab === 'body') {
        const B = bodyNums(OS.state), up = () => { const t = Math.max(0, (Date.now() - C.opened) / 1000); setText('cel-sec', Math.floor(t).toLocaleString()); setText('cel-all', Math.round(TURN * t).toLocaleString()); if (B.per) setText('cel-red', Math.round(B.per * t).toLocaleString()); };
        up(); tick = setInterval(up, playing() ? 100 : 5000);
      } else if (C.tab === 'scope') {
        const z = root.querySelector('#cel-zoom'), c = root.querySelector('#cel-cam'); if (z) z.addEventListener('input', () => { M.zoom = +z.value; M.prev = null; }); if (c) c.addEventListener('change', () => startCam(c.value));
      }
      const vis = () => run(); document.addEventListener('visibilitychange', vis); run();
      return () => { cancelAnimationFrame(raf); clearInterval(tick); document.removeEventListener('visibilitychange', vis); off.forEach((f) => f()); if (ro) ro.disconnect(); if (io) io.disconnect(); if (location.hash.slice(1) !== 'cells') stopCam(); };
    }
  });
  OS.on('route', (n) => { if (n === 'cells') { if (!C.opened) C.opened = Date.now(); } else { C.opened = 0; C.pulse = null; if (M.stream || M.busy) stopCam(); } });
  OS.act('cel-tab', (el) => { C.tab = TABS.some(([k]) => k === el.dataset.t) ? el.dataset.t : 'watch'; if (C.tab !== 'scope') stopCam(); if (!C.opened) C.opened = Date.now(); OS.render(); });
  OS.act('cel-scene', (el) => { if (SCENES[el.dataset.k]) C.scene = el.dataset.k; OS.render(); });
  OS.act('cel-play', () => { C.play = !playing(); OS.render(); const b = document.querySelector('[data-act="cel-play"]'); if (b) b.focus(); });
  OS.act('cel-sleep', (el) => { C.sleep = el.dataset.v === '1'; OS.render(); });
  OS.act('cel-reset', () => { C.pulse = null; OS.render(); });
  OS.act('cel-strap', () => { const p = OS.strap.connect(); OS.render(); p.then((n) => OS.toast(`${n} connected: the scene now runs at your pulse`)).catch((e) => OS.toast(e.message)).finally(() => { if (OS.current === 'cells') OS.render(); }); });
  OS.act('cel-strap-off', () => { OS.strap.disconnect(); OS.render(); });
  OS.act('cel-cam', () => startCam(''));
  OS.act('cel-cam-off', () => { stopCam(); OS.render(); });
  OS.act('cel-view', (el) => { M.view = el.dataset.k; M.prev = null; OS.render(); });
  OS.act('cel-freeze', () => { M.frozen = !M.frozen; const b = document.querySelector('[data-act="cel-freeze"]'); if (b) { b.textContent = M.frozen ? 'Resume' : 'Freeze'; b.setAttribute('aria-pressed', String(M.frozen)); } });

  OS.cells = { SCENES, SRC, TURN, bloodLitres, redTotal, redPerSecond, effortOf, params, enhance, movement, scope: M, stopCam };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — PATHWAY DATA: the lessons behind the Metabolic pathways page (js/pathways.js) ═══
   One entry per pathway. steps: one line each, "from > to | enzyme | EC number | note | key", where "key" marks a main
   control point. EC numbers are checked against the ExPASy ENZYME database with tools/check-pathways.mjs.
   life: h = people, p = plants, m = microbes. kegg: the KEGG reference map numbers it belongs to.
   quiz: [question, options, index of the right answer, why]. Education only: disorders are named, never treated here. */
(function () {
  'use strict';
  const GROUPS = [
    ['energy', 'Core energy'], ['carb', 'Sugars'], ['lipid', 'Fats and steroids'], ['amino', 'Amino acids'],
    ['nuc', 'DNA building blocks'], ['cof', 'Vitamins, heme and cofactors'], ['detox', 'Defence and detox'],
    ['plant', 'Plants and light'], ['micro', 'Microbes and the planet']
  ];
  const D = [];
  const P = (id, group, life, kegg, name, where, why, net, steps, on, off, wrong, next, labs, quiz) => D.push({
    id, group, life, kegg: kegg.split(' '), name, where, why, net,
    steps: steps.trim().split('\n').map((l) => { const [r, enzyme, ec, note, key] = l.split('|').map((x) => x.trim()), [from, to] = r.split(' > '); return { from, to, enzyme, ec: ec || '', note: note || '', key: key === 'key' }; }),
    on, off, wrong, next: next.split(' ').filter(Boolean), labs: labs.split(' ').filter(Boolean), quiz
  });

  /* ═══ core energy ═══ */
  P('glycolysis', 'energy', 'hpm', '00010', 'Glycolysis', 'Cytosol of every cell',
    'Splits one glucose into two pyruvate. It needs no oxygen, so it powers sprints, and it is the only energy source red blood cells have.',
    'Glucose + 2 NAD⁺ + 2 ADP + 2 Pi → 2 pyruvate + 2 NADH + 2 ATP', `
Glucose > Glucose 6-phosphate | Hexokinase (glucokinase in liver) | 2.7.1.1 | Uses 1 ATP and traps glucose in the cell | key
Glucose 6-phosphate > Fructose 6-phosphate | Glucose-6-phosphate isomerase | 5.3.1.9
Fructose 6-phosphate > Fructose 1,6-bisphosphate | 6-phosphofructokinase | 2.7.1.11 | Uses 1 ATP. The main control point | key
Fructose 1,6-bisphosphate > Glyceraldehyde 3-phosphate + DHAP | Fructose-bisphosphate aldolase | 4.1.2.13 | Six carbons become two threes
DHAP > Glyceraldehyde 3-phosphate | Triose-phosphate isomerase | 5.3.1.1 | From here everything happens twice
Glyceraldehyde 3-phosphate > 1,3-bisphosphoglycerate | Glyceraldehyde-3-phosphate dehydrogenase | 1.2.1.12 | Makes NADH
1,3-bisphosphoglycerate > 3-phosphoglycerate | Phosphoglycerate kinase | 2.7.2.3 | Makes ATP
3-phosphoglycerate > 2-phosphoglycerate | Phosphoglycerate mutase | 5.4.2.11
2-phosphoglycerate > Phosphoenolpyruvate | Phosphopyruvate hydratase (enolase) | 4.2.1.11 | Releases water
Phosphoenolpyruvate > Pyruvate | Pyruvate kinase | 2.7.1.40 | Makes ATP | key`,
    'Low energy (AMP), insulin and fructose 2,6-bisphosphate', 'Plenty of ATP, citrate, acid, and glucagon in the liver',
    'Pyruvate kinase deficiency starves red blood cells of ATP and causes anemia. Many cancers run glycolysis fast even with oxygen, called the Warburg effect.',
    'pdh lactate ppp gluconeogenesis glycogenesis', 'glu',
    [['What is the net ATP made directly by glycolysis from one glucose?', ['1', '2', '4', '30'], 1, 'Four are made and two are spent, so the net is two.']]);

  P('pdh', 'energy', 'hpm', '00620', 'Pyruvate to acetyl-CoA', 'Mitochondrial matrix',
    'The one-way gate from sugar to the citric acid cycle. Once pyruvate becomes acetyl-CoA, animals cannot turn it back into glucose.',
    'Pyruvate + CoA + NAD⁺ → acetyl-CoA + CO₂ + NADH', `
Pyruvate > Hydroxyethyl group on E1 + CO₂ | Pyruvate dehydrogenase (E1) | 1.2.4.1 | Needs thiamine (vitamin B1) | key
Hydroxyethyl group > Acetyl-CoA | Dihydrolipoyllysine-residue acetyltransferase (E2) | 2.3.1.12 | Needs lipoic acid and CoA (vitamin B5)
Reduced lipoamide > Lipoamide | Dihydrolipoyl dehydrogenase (E3) | 1.8.1.4 | Needs FAD (B2) and NAD⁺ (B3), makes NADH`,
    'Insulin, calcium during exercise, and plenty of pyruvate', 'Acetyl-CoA, NADH and ATP; fasting and fat burning switch it off through a kinase',
    'Severe thiamine deficiency (beriberi, Wernicke encephalopathy) stalls this step, and nerves and heart suffer first. Inherited deficiency causes lactic acidosis.',
    'tca glycolysis fasynth', '',
    [['Why can’t people make glucose from most fat?', ['Pyruvate dehydrogenase cannot run backwards', 'Fat contains no carbon', 'The liver has no mitochondria', 'Insulin blocks it at all times'], 0, 'Fatty acids become acetyl-CoA, and there is no route from acetyl-CoA back to pyruvate in animals.']]);

  P('tca', 'energy', 'hpm', '00020', 'Citric acid cycle (Krebs, TCA)', 'Mitochondrial matrix',
    'The hub where sugar, fat and protein meet. Each turn burns one acetyl group to CO₂ and hands the energy to electron carriers.',
    'Acetyl-CoA + 3 NAD⁺ + FAD + GDP + Pi + 2 H₂O → 2 CO₂ + 3 NADH + FADH₂ + GTP + CoA', `
Oxaloacetate + acetyl-CoA > Citrate | Citrate (Si)-synthase | 2.3.3.1 | | key
Citrate > Isocitrate | Aconitate hydratase (aconitase) | 4.2.1.3 | An iron-sulfur enzyme
Isocitrate > 2-oxoglutarate + CO₂ | Isocitrate dehydrogenase (NAD⁺) | 1.1.1.41 | Makes NADH. The main control point | key
2-oxoglutarate > Succinyl-CoA + CO₂ | Oxoglutarate dehydrogenase | 1.2.4.2 | Makes NADH, needs thiamine | key
Succinyl-CoA > Succinate | Succinate-CoA ligase (GDP-forming) | 6.2.1.4 | Makes GTP, equal to one ATP
Succinate > Fumarate | Succinate dehydrogenase | 1.3.5.1 | Makes FADH₂. Also complex II of the respiratory chain
Fumarate > Malate | Fumarate hydratase (fumarase) | 4.2.1.2
Malate > Oxaloacetate | Malate dehydrogenase | 1.1.1.37 | Makes NADH and closes the loop`,
    'ADP, calcium and NAD⁺: signs that energy is being spent', 'ATP, NADH and succinyl-CoA',
    'Inherited faults in fumarase or succinate dehydrogenase let fumarate or succinate build up, which can drive rare tumours.',
    'oxphos pdh gluconeogenesis transamination heme fasynth', '',
    [['How many NADH does one turn of the cycle make?', ['1', '2', '3', '6'], 2, 'Three NADH, one FADH₂ and one GTP per acetyl-CoA.']]);

  P('oxphos', 'energy', 'hpm', '00190', 'Oxidative phosphorylation', 'Inner mitochondrial membrane',
    'Makes most of your ATP. Electrons from food flow to the oxygen you breathe, the flow pumps protons, and the protons turn a tiny rotary motor.',
    'About 2.5 ATP per NADH and 1.5 per FADH₂: roughly 30 to 32 ATP from one glucose in total', `
NADH + ubiquinone > NAD⁺ + ubiquinol | NADH:ubiquinone reductase (complex I) | 7.1.1.2 | Pumps 4 protons
Succinate + ubiquinone > Fumarate + ubiquinol | Succinate dehydrogenase (complex II) | 1.3.5.1 | Pumps none
Ubiquinol + cytochrome c > Ubiquinone + reduced cytochrome c | Quinol–cytochrome-c reductase (complex III) | 7.1.1.8 | Moves 4 protons across
Reduced cytochrome c + O₂ > Water | Cytochrome-c oxidase (complex IV) | 7.1.1.9 | Pumps 2 protons per pair of electrons. This is why you breathe | key
ADP + Pi > ATP | H⁺-transporting two-sector ATPase (ATP synthase) | 7.1.2.2 | Spins as protons flow back`,
    'ADP: the faster you spend ATP, the faster it runs', 'Lack of oxygen or ADP. Cyanide and carbon monoxide block complex IV',
    'Mitochondrial diseases hit the brain, muscle and heart hardest. Brown fat uncouples the chain on purpose to make heat.',
    'tca shuttles ros coq', '',
    [['What does the oxygen you breathe end up as in this pathway?', ['Carbon dioxide', 'Water', 'Glucose', 'ATP'], 1, 'Oxygen takes the electrons at complex IV and becomes water. The CO₂ you breathe out comes from earlier steps.']]);

  P('gluconeogenesis', 'energy', 'hm', '00010', 'Gluconeogenesis', 'Liver, and kidney in longer fasts',
    'Builds new glucose from lactate, amino acids and glycerol, so the brain and red blood cells stay fed between meals.',
    '2 pyruvate + 4 ATP + 2 GTP + 2 NADH → glucose + 4 ADP + 2 GDP + 6 Pi + 2 NAD⁺', `
Pyruvate + CO₂ > Oxaloacetate | Pyruvate carboxylase | 6.4.1.1 | Uses ATP and biotin; needs acetyl-CoA to switch on | key
Oxaloacetate > Phosphoenolpyruvate + CO₂ | Phosphoenolpyruvate carboxykinase (GTP) | 4.1.1.32 | Uses GTP | key
Fructose 1,6-bisphosphate > Fructose 6-phosphate | Fructose-bisphosphatase | 3.1.3.11 | Bypasses phosphofructokinase | key
Glucose 6-phosphate > Glucose | Glucose-6-phosphatase | 3.1.3.9 | Only liver, kidney and gut have it, so muscle cannot release glucose`,
    'Glucagon, cortisol, adrenaline and fat burning', 'Insulin, AMP and fructose 2,6-bisphosphate; alcohol slows it',
    'In type 2 diabetes the liver keeps making glucose when it should stop. Glucose-6-phosphatase deficiency (von Gierke disease) causes low blood sugar.',
    'glycolysis lactate transamination lipolysis', 'glu a1c',
    [['Why can’t muscle send its glucose out to the blood?', ['It lacks glucose-6-phosphatase', 'It has no glycogen', 'It has no mitochondria', 'Insulin destroys the glucose'], 0, 'Without that enzyme, glucose stays phosphorylated and trapped in the fibre.']]);

  P('lactate', 'energy', 'hm', '00620', 'Lactate and the Cori cycle', 'Muscle and red cells make it; liver, heart and slow fibres use it',
    'When glycolysis outruns the mitochondria, pyruvate becomes lactate, which frees NAD⁺ so glycolysis can continue. Lactate is a fuel, not a waste product.',
    'Glucose → 2 lactate (+2 ATP) in muscle; 2 lactate → glucose (−6 ATP) in liver', `
Pyruvate + NADH > Lactate + NAD⁺ | L-lactate dehydrogenase | 1.1.1.27 | Runs both ways | key
Lactate > Pyruvate | L-lactate dehydrogenase | 1.1.1.27 | In heart, slow muscle and liver
Pyruvate > Alanine | Alanine transaminase | 2.6.1.2 | The parallel glucose–alanine cycle carries nitrogen to the liver`,
    'Hard exercise and low oxygen', 'Trained mitochondria, which clear lactate faster',
    'Lactate does not cause next-day soreness. Very high resting lactate is a sign of poor oxygen delivery in serious illness.',
    'glycolysis gluconeogenesis transamination', 'alt',
    [['What does making lactate do for a hard-working muscle?', ['Recycles NAD⁺ so glycolysis can go on', 'Stores fat', 'Makes oxygen', 'Builds protein'], 0, 'Glycolysis stops without NAD⁺. Making lactate gives it back.']]);

  P('shuttles', 'energy', 'h', '00190', 'NADH shuttles', 'Between cytosol and mitochondria',
    'NADH made in glycolysis cannot cross into mitochondria. Two shuttles carry its electrons in instead.',
    'Malate–aspartate shuttle: about 2.5 ATP per NADH. Glycerol phosphate shuttle: about 1.5', `
Oxaloacetate + NADH > Malate + NAD⁺ | Malate dehydrogenase (cytosol) | 1.1.1.37 | Malate crosses into the mitochondrion
Malate + NAD⁺ > Oxaloacetate + NADH | Malate dehydrogenase (mitochondria) | 1.1.1.37 | The electrons are now inside
Oxaloacetate + glutamate > Aspartate + 2-oxoglutarate | Aspartate transaminase | 2.6.1.1 | Aspartate goes back out
DHAP + NADH > Glycerol 3-phosphate + NAD⁺ | Glycerol-3-phosphate dehydrogenase (NAD⁺) | 1.1.1.8 | Fast shuttle in muscle and brain
Glycerol 3-phosphate + ubiquinone > DHAP + ubiquinol | Glycerol-3-phosphate dehydrogenase (membrane) | 1.1.5.3 | Enters the chain at ubiquinone`,
    'High glycolysis', 'A backlog of NADH inside the mitochondria',
    'Which shuttle a tissue uses is why textbooks give 30 or 32 ATP per glucose rather than one number.',
    'oxphos glycolysis tca', '',
    [['Why do shuttles exist?', ['NADH cannot cross the inner mitochondrial membrane', 'ATP is too heavy', 'Oxygen blocks it', 'Glucose is toxic'], 0, 'Only its electrons get in, carried by malate or glycerol 3-phosphate.']]);

  P('creatine', 'energy', 'h', '00330', 'Creatine and phosphocreatine', 'Made in kidney and liver, used in muscle and brain',
    'A rechargeable battery beside the muscle machinery. It refills ATP within a fraction of a second, for about the first 10 seconds of all-out effort.',
    'Phosphocreatine + ADP ⇌ creatine + ATP', `
Arginine + glycine > Guanidinoacetate + ornithine | Glycine amidinotransferase | 2.1.4.1 | In the kidney | key
Guanidinoacetate + SAM > Creatine | Guanidinoacetate N-methyltransferase | 2.1.1.2 | In the liver; uses a methyl group
Creatine + ATP > Phosphocreatine + ADP | Creatine kinase | 2.7.3.2 | Charges at rest, discharges in effort`,
    'Rest and recovery recharge it', 'Creatine itself turns down the first enzyme',
    'Creatine breaks down without an enzyme to creatinine at a steady rate, so blood creatinine estimates kidney function and rises with muscle mass.',
    'arginine methionine oxphos', 'ck egfr',
    [['Which effort leans most on phosphocreatine?', ['A 5-second sprint', 'A marathon', 'Sleep', 'A 40-minute jog'], 0, 'The store is small and fast, and is largely spent within about 10 seconds.']]);

  /* ═══ sugars ═══ */
  P('glycogenesis', 'carb', 'hm', '00500', 'Glycogen building', 'Cytosol of liver and muscle',
    'Stores glucose as a branched chain. An adult holds very roughly 100 g in the liver, for the whole body, and 400 g in muscle, for that muscle only.',
    'Glucose + ATP + UTP → glycogen (one unit longer) + ADP + UDP + 2 Pi', `
Glucose 6-phosphate > Glucose 1-phosphate | Phosphoglucomutase | 5.4.2.2
Glucose 1-phosphate + UTP > UDP-glucose | UTP–glucose-1-phosphate uridylyltransferase | 2.7.7.9
UDP-glucose > First short chain | Glycogenin glucosyltransferase | 2.4.1.186 | The protein at the core
UDP-glucose + chain > Longer chain | Glycogen(starch) synthase | 2.4.1.11 | Adds α-1,4 links | key
Straight chain > Branched chain | 1,4-α-glucan branching enzyme | 2.4.1.18 | Adds α-1,6 branches, giving more ends to work on`,
    'Insulin, a high glucose 6-phosphate, and emptied muscle after training', 'Glucagon and adrenaline',
    'Branching enzyme deficiency (Andersen disease) makes long, poorly soluble chains that damage the liver.',
    'glycogenolysis glycolysis', 'glu',
    [['Which hormone switches on glycogen building?', ['Insulin', 'Glucagon', 'Adrenaline', 'Cortisol only'], 0, 'Insulin signals plenty, so glucose is stored.']]);

  P('glycogenolysis', 'carb', 'hm', '00500', 'Glycogen breakdown', 'Cytosol of liver and muscle',
    'Releases stored glucose within seconds: the liver to steady blood sugar, muscle to power itself.',
    'Glycogen + Pi → glucose 1-phosphate + shorter glycogen', `
Glycogen + Pi > Glucose 1-phosphate | Glycogen phosphorylase | 2.4.1.1 | Needs vitamin B6 | key
Branch point > Free glucose + straight chain | Amylo-α-1,6-glucosidase (debranching enzyme) | 3.2.1.33
Glucose 1-phosphate > Glucose 6-phosphate | Phosphoglucomutase | 5.4.2.2
Glucose 6-phosphate > Glucose | Glucose-6-phosphatase | 3.1.3.9 | Liver only, for the blood`,
    'Glucagon (liver), adrenaline, calcium and AMP (muscle)', 'Insulin, ATP and glucose 6-phosphate',
    'McArdle disease, a missing muscle phosphorylase, causes cramps early in exercise that ease with a “second wind”. Pompe disease is a lysosome fault.',
    'glycogenesis glycolysis gluconeogenesis', 'glu ck',
    [['What makes muscle glycogen break down the moment you start to move?', ['Calcium from contraction and rising AMP', 'Insulin', 'Vitamin C', 'Bile'], 0, 'The same calcium that triggers contraction switches on breakdown.']]);

  P('ppp', 'carb', 'hpm', '00030', 'Pentose phosphate pathway', 'Cytosol; busy in liver, fat, adrenal and red blood cells',
    'A side road from glycolysis that makes NADPH, for building fats and fighting oxidation, and ribose for DNA and RNA.',
    'Glucose 6-phosphate + 2 NADP⁺ + H₂O → ribulose 5-phosphate + 2 NADPH + CO₂', `
Glucose 6-phosphate > 6-phosphogluconolactone | Glucose-6-phosphate dehydrogenase (NADP⁺) | 1.1.1.49 | Makes NADPH | key
6-phosphogluconolactone > 6-phosphogluconate | 6-phosphogluconolactonase | 3.1.1.31
6-phosphogluconate > Ribulose 5-phosphate + CO₂ | Phosphogluconate dehydrogenase (NADP⁺, decarboxylating) | 1.1.1.44 | Makes NADPH
Ribulose 5-phosphate > Ribose 5-phosphate | Ribose-5-phosphate isomerase | 5.3.1.6 | For DNA and RNA
Pentoses > Seven- and three-carbon sugars | Transketolase | 2.2.1.1 | Needs thiamine
Seven + three carbons > Fructose 6-phosphate + four carbons | Transaldolase | 2.2.1.2 | Returns carbon to glycolysis`,
    'A shortage of NADPH, and insulin', 'Plenty of NADPH',
    'G6PD deficiency affects several hundred million people. Red cells can burst after fava beans, some infections or certain medicines.',
    'glutathione fasynth nucsynth glycolysis', 'hgb',
    [['What are the two main products of this pathway?', ['NADPH and ribose 5-phosphate', 'ATP and lactate', 'Ketones and CO₂', 'Urea and water'], 0, 'NADPH for building and defence, ribose for DNA and RNA. It makes no ATP directly.']]);

  P('fructose', 'carb', 'h', '00051', 'Fructose metabolism', 'Mainly small intestine and liver',
    'Turns fructose from fruit, honey and table sugar into glycolysis intermediates. It joins below the main control point, so large loads are pushed towards fat.',
    'Fructose + 2 ATP → glyceraldehyde 3-phosphate + DHAP + 2 ADP', `
Fructose > Fructose 1-phosphate | Ketohexokinase (fructokinase) | 2.7.1.3 | Fast, with little braking | key
Fructose 1-phosphate > DHAP + glyceraldehyde | Fructose-bisphosphate aldolase (aldolase B) | 4.1.2.13
Glyceraldehyde > Glyceraldehyde 3-phosphate | Triokinase | 2.7.1.28`,
    'Fructose itself', 'Little feedback control',
    'Hereditary fructose intolerance (aldolase B) causes vomiting and low blood sugar after fruit or sugar. Fructokinase deficiency is harmless.',
    'glycolysis fasynth polyol', 'tg alt',
    [['Why can a large fructose load turn into liver fat more easily?', ['It enters after the main control point of glycolysis', 'It has more calories than fat', 'It blocks insulin fully', 'It cannot be absorbed'], 0, 'It skips phosphofructokinase, the step that normally limits the flow.']]);

  P('galactose', 'carb', 'hm', '00052', 'Galactose (Leloir pathway)', 'Mainly liver',
    'Converts galactose, half of milk sugar, into glucose.',
    'Galactose + ATP → glucose 1-phosphate + ADP', `
Lactose > Glucose + galactose | Lactase | 3.2.1.108 | On the gut lining; falls after childhood in most people
Galactose > Galactose 1-phosphate | Galactokinase | 2.7.1.6
Galactose 1-phosphate + UDP-glucose > Glucose 1-phosphate + UDP-galactose | UDP-glucose–hexose-1-phosphate uridylyltransferase | 2.7.7.12 | Missing in classic galactosemia | key
UDP-galactose > UDP-glucose | UDP-glucose 4-epimerase | 5.1.3.2`,
    'Galactose arriving from milk', 'Product build-up',
    'Classic galactosemia is found by newborn screening, because it harms the liver, eyes and brain early. Lactose intolerance is different: undigested lactose feeds gut bacteria.',
    'glycolysis glycogenesis polyol', '',
    [['Lactose intolerance is a shortage of which enzyme?', ['Lactase', 'Galactokinase', 'Amylase', 'Pepsin'], 0, 'Lactase splits lactose at the gut wall. Galactosemia is a fault further on.']]);

  P('polyol', 'carb', 'h', '00051', 'Polyol (sorbitol) pathway', 'Lens, nerve, retina, kidney, seminal vesicles',
    'Turns extra glucose into sorbitol and then fructose. It is quiet at normal blood sugar and busy when blood sugar is high.',
    'Glucose + NADPH + NAD⁺ → fructose + NADP⁺ + NADH', `
Glucose + NADPH > Sorbitol | Aldose reductase | 1.1.1.21 | Uses up NADPH | key
Sorbitol + NAD⁺ > Fructose | L-iditol 2-dehydrogenase (sorbitol dehydrogenase) | 1.1.1.14`,
    'High glucose in tissues that do not need insulin to take it up', 'Normal blood glucose',
    'Sorbitol build-up and lost NADPH are part of how long-term high blood sugar harms the lens, nerves and retina.',
    'fructose glutathione', 'glu a1c',
    [['When does the polyol pathway matter most?', ['When blood sugar stays high', 'During sleep', 'In vitamin C deficiency', 'After a protein meal'], 0, 'Aldose reductase binds glucose weakly, so it only gets busy at high levels.']]);

  P('uronic', 'carb', 'hp', '00040 00053', 'Glucuronate and vitamin C', 'Liver; vitamin C is made in most animals and plants, but not in people',
    'Makes glucuronic acid, the tag the liver uses to clear bilirubin, hormones and medicines. Most animals carry on to vitamin C. People lost the last enzyme.',
    'UDP-glucose + 2 NAD⁺ + H₂O → UDP-glucuronate + 2 NADH', `
UDP-glucose > UDP-glucuronate | UDP-glucose 6-dehydrogenase | 1.1.1.22 | | key
Glucuronate > L-gulonate | Glucuronate reductase | 1.1.1.19
L-gulono-1,4-lactone > Vitamin C (ascorbate) | L-gulonolactone oxidase | 1.1.3.8 | Broken gene in people, other apes and guinea pigs`,
    'Demand for detox tags', 'Product build-up',
    'Because the last enzyme is missing, people without vitamin C in food develop scurvy: bleeding gums and poor wound healing.',
    'bilirubin xeno gag', '',
    [['Why do people need vitamin C in food when dogs don’t?', ['We lost a working L-gulonolactone oxidase', 'Dogs do not use vitamin C', 'We have no liver', 'We cannot absorb glucose'], 0, 'The gene is still in our genome, but it is broken.']]);

  P('hexosamine', 'carb', 'hpm', '00520', 'Amino sugars (hexosamine pathway)', 'Cytosol',
    'Diverts a few percent of glucose into UDP-GlcNAc, the building block for sugar chains on proteins, for cartilage, and for chitin in fungi and insects.',
    'Fructose 6-phosphate + glutamine + acetyl-CoA + UTP → UDP-GlcNAc + glutamate + CoA + PPi', `
Fructose 6-phosphate + glutamine > Glucosamine 6-phosphate | Glutamine–fructose-6-phosphate transaminase (isomerizing) | 2.6.1.16 | | key
Glucosamine 6-phosphate + acetyl-CoA > N-acetylglucosamine 6-phosphate | Glucosamine-phosphate N-acetyltransferase | 2.3.1.4
N-acetylglucosamine 6-phosphate > N-acetylglucosamine 1-phosphate | Phosphoacetylglucosamine mutase | 5.4.2.3
N-acetylglucosamine 1-phosphate + UTP > UDP-GlcNAc | UDP-N-acetylglucosamine diphosphorylase | 2.7.7.23`,
    'Plenty of glucose, glutamine and acetyl-CoA', 'UDP-GlcNAc',
    'UDP-GlcNAc also tags proteins inside the cell, a nutrient sensor that is studied in diabetes.',
    'nglycan gag glycolysis', '',
    [['UDP-GlcNAc is mainly used to…', ['Build sugar chains and structural sugars', 'Make ATP', 'Carry oxygen', 'Burn fat'], 0, 'It feeds glycoproteins, cartilage and chitin.']]);

  P('nglycan', 'carb', 'hpm', '00510 00513', 'N-glycan building', 'Endoplasmic reticulum, then Golgi',
    'Attaches a ready-made tree of 14 sugars to new proteins, then trims it. The tree helps folding and acts as an address label.',
    'Protein + dolichol-linked tree → glycoprotein', `
Dolichol phosphate + UDP-GlcNAc > First sugar on dolichol | UDP-GlcNAc–dolichyl-phosphate N-acetylglucosaminephosphotransferase | 2.7.8.15 | Blocked by tunicamycin | key
14-sugar tree > Protein asparagine | Dolichyl-diphosphooligosaccharide–protein glycotransferase | 2.4.99.18 | Moves the whole tree at once
Tree on protein > Trimmed tree | Mannosyl-oligosaccharide glucosidase | 3.2.1.106 | Starts the folding check
Trimmed tree > Complex glycan | Alpha-1,3-mannosyl-glycoprotein 2-β-N-acetylglucosaminyltransferase | 2.4.1.101 | In the Golgi`,
    'Protein production', 'A shortage of dolichol or sugar donors',
    'Congenital disorders of glycosylation affect many organs at once, because so many proteins carry these trees.',
    'hexosamine cholesterol', '',
    [['Where is the sugar tree first attached to a new protein?', ['Endoplasmic reticulum', 'Mitochondria', 'Nucleus', 'Outside the cell'], 0, 'It is attached in the ER and remodelled in the Golgi.']]);

  P('gag', 'carb', 'h', '00532 00534 00533 00531', 'Glycosaminoglycans', 'Golgi and cell surface; broken down in lysosomes',
    'Builds long, water-holding sugar chains: chondroitin in cartilage, heparan on cell surfaces, hyaluronan in joints and skin.',
    'Alternating amino sugar + uronic acid units, most of them sulfated', `
Core protein + UDP-xylose > Xylose on serine | Protein xylosyltransferase | 2.4.2.26 | Starts chondroitin and heparan chains | key
UDP-GlcNAc + UDP-glucuronate > Hyaluronan | Hyaluronan synthase | 2.4.1.212 | Made at the cell membrane, with no core protein
Chondroitin + PAPS > Chondroitin 4-sulfate | Chondroitin 4-sulfotransferase | 2.8.2.5 | Sulfate holds water
Old chains > Shorter chains | L-iduronidase | 3.2.1.76 | In lysosomes`,
    'Growth signals and loading of cartilage', 'Age and inflammation',
    'Missing lysosomal enzymes cause the mucopolysaccharidoses, such as Hurler syndrome (iduronidase).',
    'hexosamine uronic sulfur', '',
    [['Why does cartilage resist squashing?', ['Its sulfated sugar chains hold water', 'It is full of air', 'It is made of calcium only', 'It contains muscle'], 0, 'Negative charges draw in water, which pushes back under load.']]);

  /* ═══ fats and steroids ═══ */
  P('lipolysis', 'lipid', 'h', '00561', 'Lipolysis: releasing stored fat', 'Fat cells, and droplets inside muscle',
    'Breaks stored triglyceride into three fatty acids and glycerol, which travel to muscle, heart and liver.',
    'Triglyceride + 3 H₂O → 3 fatty acids + glycerol', `
Triglyceride > Diacylglycerol + fatty acid | Triacylglycerol lipase (ATGL) | 3.1.1.3 | | key
Diacylglycerol > Monoacylglycerol + fatty acid | Hormone-sensitive lipase | 3.1.1.79 | Switched on by adrenaline
Monoacylglycerol > Glycerol + fatty acid | Acylglycerol lipase | 3.1.1.23
Glycerol > Glycerol 3-phosphate | Glycerol kinase | 2.7.1.30 | In the liver; can become glucose`,
    'Adrenaline, noradrenaline, fasting and exercise', 'Insulin, even at low levels',
    'In insulin resistance, fat cells keep releasing fatty acids, which raises liver fat and triglycerides.',
    'betaox tagsynth gluconeogenesis', 'tg ins',
    [['Which hormone most strongly stops fat release?', ['Insulin', 'Adrenaline', 'Glucagon', 'Growth hormone'], 0, 'Even a small rise in insulin slows lipolysis.']]);

  P('betaox', 'lipid', 'hpm', '00071', 'Beta-oxidation: burning fat', 'Mitochondrial matrix; very long chains start in peroxisomes',
    'Cuts fatty acids two carbons at a time into acetyl-CoA. It is the main fuel at rest and in easy exercise.',
    'Palmitate (16 carbons) → 8 acetyl-CoA + 7 FADH₂ + 7 NADH, about 106 ATP net', `
Fatty acid + CoA + ATP > Acyl-CoA | Long-chain-fatty-acid–CoA ligase | 6.2.1.3 | Costs the equal of 2 ATP
Acyl-CoA + carnitine > Acylcarnitine | Carnitine O-palmitoyltransferase (CPT1) | 2.3.1.21 | The gate into the mitochondrion | key
Acyl-CoA > Trans-2-enoyl-CoA | Medium-chain acyl-CoA dehydrogenase (one of a set by length) | 1.3.8.7 | Makes FADH₂
Trans-2-enoyl-CoA > 3-hydroxyacyl-CoA | Enoyl-CoA hydratase | 4.2.1.17 | Adds water
3-hydroxyacyl-CoA > 3-oxoacyl-CoA | 3-hydroxyacyl-CoA dehydrogenase | 1.1.1.35 | Makes NADH
3-oxoacyl-CoA + CoA > Acetyl-CoA + shorter acyl-CoA | Acetyl-CoA C-acyltransferase (thiolase) | 2.3.1.16 | Then round again`,
    'Fasting, easy steady exercise, and training that adds mitochondria', 'Malonyl-CoA, made when carbohydrate is plentiful, closes the CPT1 gate',
    'MCAD deficiency is on newborn screening: fasting can cause dangerous low blood sugar with few ketones.',
    'tca ketogenesis lipolysis propionate', 'tg',
    [['What carries long-chain fatty acids into the mitochondrion?', ['Carnitine', 'Insulin', 'Hemoglobin', 'Bile'], 0, 'CPT1 swaps CoA for carnitine so the fatty acid can cross.']]);

  P('ketogenesis', 'lipid', 'h', '00650', 'Ketogenesis: making ketones', 'Liver mitochondria',
    'In a fast or on very low carbohydrate, the liver turns acetyl-CoA into ketones, a water-soluble fuel the brain can use.',
    '2 acetyl-CoA → acetoacetate + 2 CoA', `
2 acetyl-CoA > Acetoacetyl-CoA | Acetyl-CoA C-acetyltransferase | 2.3.1.9
Acetoacetyl-CoA + acetyl-CoA > HMG-CoA | Hydroxymethylglutaryl-CoA synthase | 2.3.3.10 | | key
HMG-CoA > Acetoacetate + acetyl-CoA | Hydroxymethylglutaryl-CoA lyase | 4.1.3.4
Acetoacetate + NADH > β-hydroxybutyrate | 3-hydroxybutyrate dehydrogenase | 1.1.1.30 | The main ketone in blood`,
    'Low insulin, high glucagon and plenty of fatty acids', 'Insulin and carbohydrate',
    'Nutritional ketosis is mild. Diabetic ketoacidosis is an emergency in which, without insulin, ketones rise far enough to make the blood acidic.',
    'ketolysis betaox cholesterol', 'glu ins',
    [['Which organ makes ketones but cannot burn them?', ['Liver', 'Brain', 'Heart', 'Muscle'], 0, 'The liver lacks the transferase that turns acetoacetate back into fuel.']]);

  P('ketolysis', 'lipid', 'h', '00650', 'Ketolysis: burning ketones', 'Mitochondria of brain, heart and muscle',
    'Turns ketones back into acetyl-CoA. After a few days of fasting, ketones can supply more than half of the brain’s energy.',
    'Acetoacetate + succinyl-CoA + CoA → 2 acetyl-CoA + succinate', `
β-hydroxybutyrate + NAD⁺ > Acetoacetate + NADH | 3-hydroxybutyrate dehydrogenase | 1.1.1.30
Acetoacetate + succinyl-CoA > Acetoacetyl-CoA + succinate | 3-oxoacid CoA-transferase | 2.8.3.5 | Missing in liver | key
Acetoacetyl-CoA + CoA > 2 acetyl-CoA | Acetyl-CoA C-acetyltransferase | 2.3.1.9`,
    'Ketones in the blood', 'Low ketones',
    'Deficiency of the transferase causes repeated bouts of ketoacidosis from childhood.',
    'ketogenesis tca', '',
    [['Why does ketone use spare muscle in a long fast?', ['The brain needs less glucose made from amino acids', 'Ketones build protein', 'Ketones stop breathing', 'Muscle stops working'], 0, 'Less demand for new glucose means less muscle protein broken down to make it.']]);

  P('fasynth', 'lipid', 'hpm', '00061', 'Making fatty acids', 'Cytosol of liver and fat cells; plastids in plants',
    'Turns extra carbohydrate into fat, two carbons at a time, using NADPH.',
    '8 acetyl-CoA + 7 ATP + 14 NADPH → palmitate + 7 ADP + 7 Pi + 14 NADP⁺ + 8 CoA + 6 H₂O', `
Citrate + CoA + ATP > Acetyl-CoA + oxaloacetate | ATP citrate synthase (citrate lyase) | 2.3.3.8 | Brings carbon out of the mitochondrion
Acetyl-CoA + CO₂ > Malonyl-CoA | Acetyl-CoA carboxylase | 6.4.1.2 | Uses biotin and ATP | key
Malonyl-CoA + acetyl-CoA > Palmitate | Fatty-acid synthase system | 2.3.1.85 | One large enzyme that runs seven rounds`,
    'Insulin, citrate and a carbohydrate surplus', 'Glucagon, AMP-activated kinase (exercise) and palmitoyl-CoA',
    'When this runs high in the liver, fat builds up there and more triglyceride leaves in VLDL.',
    'tagsynth elongation ppp betaox', 'tg alt',
    [['Malonyl-CoA builds fat. What else does it do?', ['Blocks fat from entering mitochondria to be burned', 'Makes glucose', 'Carries oxygen', 'Raises ketones'], 0, 'It shuts the CPT1 gate, so a cell does not build and burn fat at the same time.']]);

  P('elongation', 'lipid', 'hpm', '00062 01040 00591 00592', 'Longer and unsaturated fats (omega-3 and omega-6)', 'Endoplasmic reticulum',
    'Adds carbons and double bonds. People cannot place the double bonds that define omega-3 and omega-6, so those two must come from food.',
    'α-linolenic acid (18:3) → EPA (20:5) → DHA (22:6), a slow conversion in people', `
Stearoyl-CoA > Oleoyl-CoA | Stearoyl-CoA 9-desaturase | 1.14.19.1 | Makes the main fat in olive oil
α-linolenoyl-CoA > Stearidonoyl-CoA | Acyl-CoA 6-desaturase | 1.14.19.3 | Omega-3 and omega-6 compete here | key
18-carbon acyl-CoA + malonyl-CoA > 20-carbon acyl-CoA | Very-long-chain 3-oxoacyl-CoA synthase | 2.3.1.199 | Adds two carbons
20:4 omega-3 acyl-CoA > EPA-CoA | Acyl-CoA (8-3)-desaturase | 1.14.19.44`,
    'Insulin and a low intake of ready-made long fats', 'Long-chain polyunsaturated fats from food',
    'Conversion of plant omega-3 to DHA is low in most adults, which is why fish or algae raise the omega-3 index more.',
    'eicosanoids fasynth phospholipid', 'o3',
    [['Why are omega-3 and omega-6 called essential?', ['People lack the enzymes to make them', 'They contain protein', 'They cannot be stored', 'They hold vitamins'], 0, 'Plants can add those double bonds. Animals cannot.']]);

  P('tagsynth', 'lipid', 'hpm', '00561', 'Making triglyceride', 'Endoplasmic reticulum of liver, fat and gut cells',
    'Joins three fatty acids to glycerol, the densest way the body stores energy.',
    'Glycerol 3-phosphate + 3 acyl-CoA + H₂O → triglyceride + 3 CoA + Pi', `
Glycerol 3-phosphate + acyl-CoA > Lysophosphatidate | Glycerol-3-phosphate 1-O-acyltransferase | 2.3.1.15 | | key
Lysophosphatidate + acyl-CoA > Phosphatidate | 1-acylglycerol-3-phosphate O-acyltransferase | 2.3.1.51
Phosphatidate > Diacylglycerol | Phosphatidate phosphatase (lipin) | 3.1.3.4
Diacylglycerol + acyl-CoA > Triglyceride | Diacylglycerol O-acyltransferase | 2.3.1.20`,
    'Insulin and a supply of fatty acids', 'Glucagon and adrenaline',
    'When fat cells cannot expand enough, triglyceride settles in liver and muscle, where it goes with insulin resistance.',
    'lipolysis fasynth phospholipid', 'tg',
    [['Gram for gram, how does fat compare with carbohydrate as an energy store?', ['More than double the energy', 'The same', 'Half', 'It holds none'], 0, 'About 9 kcal per gram against 4, and fat is stored with almost no water.']]);

  P('phospholipid', 'lipid', 'hpm', '00564 00565', 'Membrane phospholipids', 'Endoplasmic reticulum',
    'Makes the molecules that form every cell membrane, and choline-based signals.',
    'Choline + ATP + CTP + diacylglycerol → phosphatidylcholine + ADP + CMP + PPi', `
Choline + ATP > Phosphocholine | Choline kinase | 2.7.1.32
Phosphocholine + CTP > CDP-choline | Choline-phosphate cytidylyltransferase | 2.7.7.15 | | key
CDP-choline + diacylglycerol > Phosphatidylcholine | Diacylglycerol cholinephosphotransferase | 2.7.8.2
Phosphatidylethanolamine + 3 SAM > Phosphatidylcholine | Phosphatidylethanolamine N-methyltransferase | 2.1.1.17 | Liver backup route
Phosphatidylcholine > Lysophospholipid + arachidonate | Phospholipase A2 | 3.1.1.4 | Starts eicosanoid signals`,
    'Cell growth and a membrane short of phosphatidylcholine', 'Enough phosphatidylcholine',
    'Too little choline lets fat build up in the liver, because VLDL needs phosphatidylcholine to leave.',
    'eicosanoids sphingolipid methionine tagsynth', 'alt',
    [['What are cell membranes mostly built from?', ['Phospholipids', 'Triglycerides', 'Glycogen', 'Collagen'], 0, 'Their water-loving heads and water-avoiding tails line up into a double layer.']]);

  P('sphingolipid', 'lipid', 'hpm', '00600 00601 00603 00604', 'Sphingolipids', 'Endoplasmic reticulum and Golgi; broken down in lysosomes',
    'Makes ceramide, myelin’s sphingomyelin, and the sugar-tipped fats on nerve cells and red blood cells.',
    'Serine + palmitoyl-CoA → → ceramide → sphingomyelin or glycolipids', `
Serine + palmitoyl-CoA > 3-ketosphinganine | Serine C-palmitoyltransferase | 2.3.1.50 | Needs vitamin B6 | key
Sphinganine + acyl-CoA > Dihydroceramide | Sphingosine N-acyltransferase (ceramide synthase) | 2.3.1.24
Ceramide + phosphatidylcholine > Sphingomyelin | Sphingomyelin synthase | 2.7.8.27
Ceramide + UDP-glucose > Glucosylceramide | Ceramide glucosyltransferase | 2.4.1.80
Glucosylceramide > Ceramide + glucose | Glucosylceramidase | 3.2.1.45 | In lysosomes`,
    'Supply of palmitate and serine', 'Ceramide sensors (ORMDL proteins)',
    'Lysosome faults cause Gaucher, Tay-Sachs, Niemann-Pick, Fabry and Krabbe diseases. High ceramides go with insulin resistance and heart risk.',
    'phospholipid serine', '',
    [['Which tissue is richest in sphingomyelin?', ['Myelin around nerves', 'Bone mineral', 'Hair', 'Blood plasma'], 0, 'It insulates nerve fibres and speeds up signals.']]);

  P('cholesterol', 'lipid', 'hpm', '00900 00100', 'Cholesterol (mevalonate pathway)', 'Cytosol and endoplasmic reticulum, mostly liver',
    'Builds cholesterol from acetyl-CoA in about 30 steps. The same road makes coenzyme Q, dolichol, and the anchors that hold signalling proteins to membranes.',
    '18 acetyl-CoA + 18 ATP + 16 NADPH + 11 O₂ → 1 cholesterol, approximately', `
Acetoacetyl-CoA + acetyl-CoA > HMG-CoA | Hydroxymethylglutaryl-CoA synthase | 2.3.3.10
HMG-CoA + 2 NADPH > Mevalonate | Hydroxymethylglutaryl-CoA reductase (NADPH) | 1.1.1.34 | The step statins block | key
Mevalonate > Mevalonate 5-phosphate | Mevalonate kinase | 2.7.1.36
Isopentenyl-PP + dimethylallyl-PP > Farnesyl-PP | (2E,6E)-farnesyl diphosphate synthase | 2.5.1.10 | Branch point to CoQ and dolichol
2 farnesyl-PP > Squalene | Squalene synthase | 2.5.1.21 | Now committed to sterols
Squalene > Squalene epoxide | Squalene monooxygenase | 1.14.14.17 | Needs oxygen
Squalene epoxide > Lanosterol | Lanosterol synthase | 5.4.99.7 | Closes the four rings
7-dehydrocholesterol > Cholesterol | 7-dehydrocholesterol reductase | 1.3.1.21`,
    'Low cholesterol in the cell (SREBP-2), and insulin', 'Cholesterol itself, glucagon and AMP-activated kinase',
    'Familial hypercholesterolemia is a fault in clearing LDL, not in making cholesterol. Smith-Lemli-Opitz syndrome is a fault in the last step.',
    'bile steroid vitd coq mep', 'ldl apob hdl',
    [['Which enzyme do statins block?', ['HMG-CoA reductase', 'Lipase', 'Hexokinase', 'Squalene synthase'], 0, 'Blocking it lowers the liver’s own cholesterol, so the liver pulls more LDL from the blood.']]);

  P('bile', 'lipid', 'hm', '00120 00121', 'Bile acids', 'Liver, then gut bacteria',
    'Turns cholesterol into detergents that let you absorb fat. It is the main way cholesterol leaves the body.',
    'Cholesterol → cholic and chenodeoxycholic acid; about 95% is reabsorbed and reused', `
Cholesterol > 7α-hydroxycholesterol | Cholesterol 7α-monooxygenase | 1.14.14.23 | | key
Cholesterol > 27-hydroxycholesterol | Cholestanetriol 26-monooxygenase (CYP27A1) | 1.14.15.15 | The alternative route
Choloyl-CoA + glycine or taurine > Bile salt | Bile acid-CoA:amino acid N-acyltransferase | 2.3.1.65 | Makes it a better detergent
Bile salt > Free bile acid | Choloylglycine hydrolase | 3.5.1.24 | By gut bacteria, which go on to make secondary bile acids`,
    'Cholesterol in the liver', 'Returning bile acids, through FXR and FGF19',
    'Soluble fibre and bile-acid binders lower LDL because lost bile acids must be replaced from cholesterol. Gallstones form when bile holds too much cholesterol.',
    'cholesterol scfa', 'ldl',
    [['How does soluble fibre help lower LDL?', ['It carries bile acids out, so the liver uses cholesterol to make more', 'It dissolves plaque', 'It blocks insulin', 'It burns fat directly'], 0, 'The liver takes LDL from the blood to replace the bile acids.']]);

  P('steroid', 'lipid', 'h', '00140', 'Steroid hormones', 'Adrenal glands, testes, ovaries, placenta',
    'Turns cholesterol into cortisol, aldosterone, testosterone, estradiol and progesterone.',
    'Cholesterol → pregnenolone → all steroid hormones', `
Cholesterol > Pregnenolone | Cholesterol monooxygenase (side-chain-cleaving, CYP11A1) | 1.14.15.6 | In mitochondria | key
Pregnenolone > Progesterone | 3β-hydroxy-Δ5-steroid dehydrogenase | 1.1.1.145
Progesterone > 17α-hydroxyprogesterone | Steroid 17α-monooxygenase (CYP17A1) | 1.14.14.19 | Leads to cortisol and sex hormones
17α-hydroxyprogesterone > 11-deoxycortisol | Steroid 21-monooxygenase (CYP21A2) | 1.14.14.16
11-deoxycortisol > Cortisol | Steroid 11β-monooxygenase (CYP11B1) | 1.14.15.4
Androstenedione > Testosterone | 17β-hydroxysteroid dehydrogenase | 1.1.1.51
Testosterone > Estradiol | Aromatase | 1.14.14.14 | Also in fat tissue
Testosterone > Dihydrotestosterone | 3-oxo-5α-steroid 4-dehydrogenase (5α-reductase) | 1.3.1.22 | In skin and prostate`,
    'ACTH (adrenal) and LH (testes and ovaries)', 'The hormones themselves, by feedback on the brain',
    '21-hydroxylase deficiency is the commonest cause of congenital adrenal hyperplasia and is on newborn screening.',
    'cholesterol catechol', 'tt ft cort',
    [['Every steroid hormone starts from…', ['Cholesterol', 'Tyrosine', 'Glucose', 'Vitamin C'], 0, 'Cutting cholesterol’s side chain gives pregnenolone, the parent of them all.']]);

  P('eicosanoids', 'lipid', 'h', '00590', 'Eicosanoids: prostaglandins and leukotrienes', 'Most cells, close to where they act',
    'Turns 20-carbon fats from membranes into short-lived local signals for pain, fever, clotting and airway tone.',
    'Arachidonate + 2 O₂ → prostaglandins, thromboxane or leukotrienes', `
Membrane phospholipid > Arachidonate | Phospholipase A2 | 3.1.1.4 | Blocked indirectly by cortisol | key
Arachidonate > Prostaglandin H2 | Prostaglandin-endoperoxide synthase (COX-1, COX-2) | 1.14.99.1 | Blocked by aspirin and ibuprofen | key
Prostaglandin H2 > Prostaglandin E2 | Prostaglandin-E synthase | 5.3.99.3 | Pain, fever, stomach protection
Prostaglandin H2 > Thromboxane A2 | Thromboxane-A synthase | 5.3.99.5 | In platelets; promotes clotting
Prostaglandin H2 > Prostacyclin | Prostaglandin-I synthase | 5.3.99.4 | In vessel walls; opposes clotting
Arachidonate > Leukotriene A4 | Arachidonate 5-lipoxygenase | 1.13.11.34 | Tightens airways in asthma`,
    'Injury, infection and immune signals', 'Cortisol; omega-3 fats compete and give milder signals',
    'Some people with asthma react to aspirin: blocking COX pushes more arachidonate towards leukotrienes.',
    'elongation phospholipid', 'crp o3',
    [['Aspirin and ibuprofen act on which enzyme?', ['Cyclooxygenase (COX)', 'Lipoxygenase', 'Lactase', 'Aromatase'], 0, 'COX makes prostaglandin H2, the parent of prostaglandins and thromboxane.']]);

  P('propionate', 'lipid', 'hm', '00640', 'Propionate: odd-chain fats', 'Mitochondria',
    'Handles the three-carbon piece left from odd-chain fats, some amino acids and gut fermentation, and feeds it into the citric acid cycle.',
    'Propionyl-CoA + CO₂ + ATP → succinyl-CoA + ADP + Pi', `
Propionyl-CoA + CO₂ > (S)-methylmalonyl-CoA | Propionyl-CoA carboxylase | 6.4.1.3 | Needs biotin | key
(S)-methylmalonyl-CoA > (R)-methylmalonyl-CoA | Methylmalonyl-CoA epimerase | 5.1.99.1
(R)-methylmalonyl-CoA > Succinyl-CoA | Methylmalonyl-CoA mutase | 5.4.99.2 | Needs vitamin B12`,
    'Supply of propionyl-CoA', 'Lack of biotin or B12',
    'In B12 deficiency, methylmalonic acid builds up, so it is used as a test when a B12 result is borderline.',
    'tca bcaa betaox methionine', 'b12',
    [['Which vitamin does the last step need?', ['B12', 'C', 'D', 'K'], 0, 'Only two human enzymes need B12: this one and methionine synthase.']]);

  /* ═══ amino acids ═══ */
  P('transamination', 'amino', 'hpm', '00250', 'Moving nitrogen: transamination and glutamine', 'Liver, muscle, brain',
    'Passes amino groups between molecules, so spare amino acids can be burned and new ones built. Glutamine carries ammonia safely in the blood.',
    'Amino acid + 2-oxoglutarate ⇌ keto acid + glutamate', `
Alanine + 2-oxoglutarate > Pyruvate + glutamate | Alanine transaminase (ALT) | 2.6.1.2 | Needs vitamin B6
Aspartate + 2-oxoglutarate > Oxaloacetate + glutamate | Aspartate transaminase (AST) | 2.6.1.1 | Needs vitamin B6
Glutamate + NAD⁺ > 2-oxoglutarate + NH₄⁺ | Glutamate dehydrogenase | 1.4.1.3 | Releases ammonia for urea | key
Glutamate + NH₄⁺ + ATP > Glutamine | Glutamine synthetase | 6.3.1.2 | Mops up ammonia
Glutamine > Glutamate + NH₄⁺ | Glutaminase | 3.5.1.2 | In kidney and gut
Aspartate + glutamine > Asparagine + glutamate | Asparagine synthase (glutamine-hydrolysing) | 6.3.5.4`,
    'A protein surplus, fasting and ADP', 'GTP and ATP',
    'ALT and AST leak into blood when liver or muscle cells are damaged, so hard training can raise them too.',
    'urea tca lactate glutathione', 'alt',
    [['Which vitamin do transaminases need?', ['B6', 'B12', 'C', 'E'], 0, 'Its active form, pyridoxal phosphate, holds the amino group during the swap.']]);

  P('urea', 'amino', 'h', '00220', 'Urea cycle', 'Liver: starts in mitochondria, finishes in cytosol',
    'Turns toxic ammonia from protein into harmless urea for the kidneys to remove.',
    'NH₄⁺ + HCO₃⁻ + aspartate + 3 ATP → urea + fumarate + 2 ADP + AMP + 4 Pi', `
NH₄⁺ + HCO₃⁻ + 2 ATP > Carbamoyl phosphate | Carbamoyl-phosphate synthase (ammonia) | 6.3.4.16 | | key
Carbamoyl phosphate + ornithine > Citrulline | Ornithine carbamoyltransferase | 2.1.3.3
Citrulline + aspartate > Argininosuccinate | Argininosuccinate synthase | 6.3.4.5 | Brings the second nitrogen
Argininosuccinate > Arginine + fumarate | Argininosuccinate lyase | 4.3.2.1 | Links to the citric acid cycle
Arginine > Urea + ornithine | Arginase | 3.5.3.1 | Ornithine goes round again`,
    'A high protein intake, fasting, and N-acetylglutamate', 'Low protein intake',
    'Ornithine carbamoyltransferase deficiency is the commonest inherited fault: ammonia rises and affects the brain. Liver failure does the same.',
    'transamination arginine tca pyrimidine', 'egfr',
    [['What is the point of making urea?', ['To remove ammonia safely', 'To store energy', 'To make glucose', 'To carry oxygen'], 0, 'Ammonia is toxic to the brain. Urea is not, and it dissolves well in urine.']]);

  P('bcaa', 'amino', 'hm', '00280', 'Branched-chain amino acid breakdown', 'Starts in muscle, finishes in liver and other tissues',
    'Burns leucine, isoleucine and valine. Leucine is also a signal that switches on muscle protein building.',
    'Leucine → acetyl-CoA + acetoacetate; valine → succinyl-CoA; isoleucine → both kinds', `
Leucine, isoleucine, valine > Branched-chain keto acids | Branched-chain-amino-acid transaminase | 2.6.1.42 | Needs vitamin B6
Branched-chain keto acids > Branched-chain acyl-CoA + CO₂ | 3-methyl-2-oxobutanoate dehydrogenase (BCKDH) | 1.2.4.4 | Needs thiamine | key
Isovaleryl-CoA (from leucine) > 3-methylcrotonyl-CoA | Isovaleryl-CoA dehydrogenase | 1.3.8.4
3-methylcrotonyl-CoA + CO₂ > 3-methylglutaconyl-CoA | Methylcrotonoyl-CoA carboxylase | 6.4.1.4 | Needs biotin`,
    'Exercise and a high intake', 'A kinase that switches BCKDH off when intake is low',
    'Maple syrup urine disease is a missing BCKDH; it is on newborn screening. Higher blood levels of these amino acids go with insulin resistance.',
    'propionate ketogenesis tca', 'ins',
    [['Which amino acid is the strongest signal for muscle building?', ['Leucine', 'Glycine', 'Proline', 'Alanine'], 0, 'Leucine activates mTORC1, but all the essential amino acids are needed to build.']]);

  P('phetyr', 'amino', 'hm', '00360 00350', 'Phenylalanine and tyrosine breakdown', 'Liver',
    'Turns phenylalanine into tyrosine, then burns tyrosine for energy.',
    'Phenylalanine → tyrosine → fumarate + acetoacetate', `
Phenylalanine + O₂ > Tyrosine | Phenylalanine 4-monooxygenase | 1.14.16.1 | Needs tetrahydrobiopterin (BH4) | key
Tyrosine > 4-hydroxyphenylpyruvate | Tyrosine transaminase | 2.6.1.5
4-hydroxyphenylpyruvate > Homogentisate | 4-hydroxyphenylpyruvate dioxygenase | 1.13.11.27
Homogentisate > 4-maleylacetoacetate | Homogentisate 1,2-dioxygenase | 1.13.11.5 | Missing in alkaptonuria
4-fumarylacetoacetate > Fumarate + acetoacetate | Fumarylacetoacetase | 3.7.1.2 | Missing in tyrosinemia type 1`,
    'Phenylalanine itself', 'Lack of BH4',
    'Phenylketonuria (PKU) is found by newborn screening. A low-phenylalanine diet started early protects the brain. It is why diet drinks with aspartame carry a warning.',
    'catechol melanin thyroid tca', '',
    [['What builds up in PKU?', ['Phenylalanine', 'Urea', 'Glycogen', 'Cholesterol'], 0, 'The enzyme that turns it into tyrosine is missing or weak.']]);

  P('catechol', 'amino', 'h', '00350', 'Dopamine, noradrenaline and adrenaline', 'Brain, nerve endings and the adrenal medulla',
    'Builds the messengers of drive, focus and fight-or-flight from tyrosine.',
    'Tyrosine → L-DOPA → dopamine → noradrenaline → adrenaline', `
Tyrosine + O₂ > L-DOPA | Tyrosine 3-monooxygenase | 1.14.16.2 | Needs BH4 and iron | key
L-DOPA > Dopamine + CO₂ | Aromatic-L-amino-acid decarboxylase | 4.1.1.28 | Needs vitamin B6
Dopamine > Noradrenaline | Dopamine β-monooxygenase | 1.14.17.1 | Needs vitamin C and copper
Noradrenaline + SAM > Adrenaline | Phenylethanolamine N-methyltransferase | 2.1.1.28 | Switched on by cortisol
Catecholamines + SAM > Methylated products | Catechol O-methyltransferase | 2.1.1.6 | Clearance
Monoamines + O₂ > Aldehydes | Monoamine oxidase | 1.4.3.4 | Clearance`,
    'Stress, nerve firing and cortisol', 'The catecholamines themselves',
    'Parkinson’s disease is a loss of dopamine-making cells. L-DOPA is used because it crosses into the brain and dopamine does not.',
    'phetyr melanin methionine', 'cort',
    [['Which is the slowest, controlling step?', ['Tyrosine to L-DOPA', 'L-DOPA to dopamine', 'Dopamine to noradrenaline', 'Noradrenaline to adrenaline'], 0, 'Tyrosine monooxygenase sets the pace, so extra tyrosine changes little in a rested person.']]);

  P('melanin', 'amino', 'hpm', '00350', 'Melanin', 'Pigment cells of skin, hair and eyes',
    'Makes the pigments that absorb UV light and colour skin and hair.',
    'Tyrosine → dopaquinone → eumelanin (brown-black) or pheomelanin (red-yellow)', `
Tyrosine + O₂ > Dopaquinone | Tyrosinase | 1.14.18.1 | A copper enzyme | key
Dopachrome > DHICA | L-dopachrome isomerase | 5.3.3.12
Dopaquinone + cysteine > Pheomelanin | No enzyme needed | | Red and blond pigment`,
    'UV light and melanocyte-stimulating hormone', 'Lack of tyrosinase activity',
    'Albinism is most often a fault in tyrosinase or in the transport that feeds pigment cells. It raises the risk of sunburn and skin cancer.',
    'phetyr catechol', '',
    [['Which metal does tyrosinase need?', ['Copper', 'Iron', 'Zinc', 'Magnesium'], 0, 'Two copper atoms at its core bind oxygen.']]);

  P('tryptophan', 'amino', 'h', '00380', 'Tryptophan: serotonin, melatonin and kynurenine', 'Gut, brain, pineal gland and liver',
    'A small share becomes serotonin and melatonin. Most of what is broken down goes along the kynurenine route, which can make NAD⁺.',
    'Tryptophan → serotonin → melatonin, or → kynurenine → NAD⁺', `
Tryptophan + O₂ > 5-hydroxytryptophan | Tryptophan 5-monooxygenase | 1.14.16.4 | Needs BH4 | key
5-hydroxytryptophan > Serotonin + CO₂ | Aromatic-L-amino-acid decarboxylase | 4.1.1.28 | Needs vitamin B6
Serotonin + acetyl-CoA > N-acetylserotonin | Aralkylamine N-acetyltransferase | 2.3.1.87 | Rises in the dark
N-acetylserotonin + SAM > Melatonin | Acetylserotonin O-methyltransferase | 2.1.1.4
Tryptophan + O₂ > N-formylkynurenine | Tryptophan 2,3-dioxygenase | 1.13.11.11 | In liver; cortisol raises it | key
Tryptophan + O₂ > N-formylkynurenine | Indoleamine 2,3-dioxygenase | 1.13.11.52 | In immune cells; inflammation raises it`,
    'Darkness (melatonin), inflammation and cortisol (kynurenine)', 'Light at night stops melatonin',
    'Around 90% of the body’s serotonin is made in the gut, and it does not cross into the brain.',
    'nad catechol folate', '',
    [['What does bright light in the evening do to this pathway?', ['Cuts melatonin production', 'Raises melatonin', 'Turns it into insulin', 'Nothing'], 0, 'The enzyme that starts melatonin from serotonin falls quickly in light.']]);

  P('methionine', 'amino', 'hpm', '00270', 'Methionine, methylation and homocysteine', 'All cells; clearance mainly in liver and kidney',
    'Makes SAM, the universal methyl donor for DNA, hormones and creatine, then recycles or clears the homocysteine left behind.',
    'Methionine → SAM → homocysteine → methionine again, or → cysteine', `
Methionine + ATP > S-adenosylmethionine (SAM) | Methionine adenosyltransferase | 2.5.1.6
S-adenosylhomocysteine > Homocysteine + adenosine | Adenosylhomocysteinase | 3.13.2.1 | After SAM gives its methyl group away
Homocysteine + 5-methyl-THF > Methionine + THF | Methionine synthase | 2.1.1.13 | Needs B12 and folate | key
Homocysteine + betaine > Methionine | Betaine–homocysteine S-methyltransferase | 2.1.1.5 | Backup route in liver and kidney
Homocysteine + serine > Cystathionine | Cystathionine β-synthase | 4.2.1.22 | Needs vitamin B6 | key
Cystathionine > Cysteine + 2-oxobutanoate | Cystathionine γ-lyase | 4.4.1.1 | Needs vitamin B6`,
    'SAM pushes homocysteine towards cysteine', 'Lack of folate, B12 or B6',
    'Homocystinuria, usually a cystathionine β-synthase fault, causes clots and lens problems. Mildly raised homocysteine is a marker of B-vitamin status and heart risk.',
    'folate glutathione creatine catechol', 'hcy b12',
    [['Which two vitamins does methionine synthase depend on?', ['B12 and folate', 'C and D', 'A and E', 'B1 and K'], 0, 'Folate carries the methyl group and B12 hands it over.']]);

  P('serine', 'amino', 'hpm', '00260', 'Serine, glycine and threonine', 'Cytosol and mitochondria',
    'Makes serine from glycolysis and glycine from serine. The leftover carbon feeds folate. Glycine is every third amino acid in collagen.',
    '3-phosphoglycerate + glutamate + NAD⁺ → serine + 2-oxoglutarate + NADH + Pi', `
3-phosphoglycerate > 3-phosphohydroxypyruvate | Phosphoglycerate dehydrogenase | 1.1.1.95 | | key
3-phosphohydroxypyruvate + glutamate > Phosphoserine | Phosphoserine transaminase | 2.6.1.52
Phosphoserine > Serine | Phosphoserine phosphatase | 3.1.3.3
Serine + THF > Glycine + 5,10-methylene-THF | Glycine hydroxymethyltransferase | 2.1.2.1 | Main source of one-carbon units
Glycine + THF > CO₂ + NH₃ + 5,10-methylene-THF | Glycine dehydrogenase (glycine cleavage system) | 1.4.4.2`,
    'Cell growth', 'Serine',
    'Nonketotic hyperglycinemia, a fault in glycine cleavage, causes severe seizures in newborns.',
    'folate glycolysis glutathione heme sphingolipid', '',
    [['Which protein is one-third glycine?', ['Collagen', 'Hemoglobin', 'Insulin', 'Keratin'], 0, 'Only glycine is small enough to fit inside collagen’s triple helix.']]);

  P('histidine', 'amino', 'h', '00340', 'Histidine and histamine', 'Mast cells, stomach, brain and liver',
    'Makes histamine, the signal behind allergy, stomach acid and wakefulness. The rest is broken down to glutamate.',
    'Histidine → histamine + CO₂, or → glutamate + a one-carbon unit', `
Histidine > Histamine + CO₂ | Histidine decarboxylase | 4.1.1.22 | Needs vitamin B6 | key
Histamine + SAM > N-methylhistamine | Histamine N-methyltransferase | 2.1.1.8 | Clearance in tissues
Histamine + O₂ > Imidazole acetaldehyde | Diamine oxidase | 1.4.3.22 | Clearance in the gut
Histidine > Urocanate + NH₃ | Histidine ammonia-lyase | 4.3.1.3 | The breakdown route
Formiminoglutamate + THF > Glutamate | Glutamate formimidoyltransferase | 2.1.2.5 | Needs folate`,
    'Allergens on mast cells, and gastrin in the stomach', 'Clearance enzymes; antihistamines block the receptor instead',
    'Histidinemia, a missing ammonia-lyase, is usually harmless. Spoiled fish can contain enough histamine to cause flushing.',
    'folate transamination', '',
    [['Why do older antihistamines make people sleepy?', ['Histamine in the brain keeps you awake', 'They raise melatonin', 'They lower blood sugar', 'They block oxygen'], 0, 'They cross into the brain and block histamine’s wakefulness signal.']]);

  P('arginine', 'amino', 'hpm', '00330', 'Arginine, nitric oxide, polyamines and proline', 'Blood vessels, immune cells and dividing cells',
    'One amino acid, several jobs: it relaxes blood vessels, fuels cell growth, and helps supply collagen.',
    '2 arginine + 3 NADPH + 4 O₂ → 2 citrulline + 2 nitric oxide', `
Arginine + O₂ > Citrulline + nitric oxide | Nitric-oxide synthase (NADPH) | 1.14.13.39 | Needs BH4 | key
Ornithine > Putrescine + CO₂ | Ornithine decarboxylase | 4.1.1.17 | Starts polyamines, needed for growth | key
Putrescine > Spermidine | Spermidine synthase | 2.5.1.16
Ornithine > Glutamate 5-semialdehyde | Ornithine aminotransferase | 2.6.1.13
Pyrroline 5-carboxylate > Proline | Pyrroline-5-carboxylate reductase | 1.5.1.2 | For collagen
Collagen proline > Hydroxyproline | Procollagen-proline 4-dioxygenase | 1.14.11.2 | Needs vitamin C and iron`,
    'Blood flow along the vessel wall (exercise), and growth signals', 'ADMA, a natural blocker, and too little BH4',
    'Low nitric oxide in vessel walls is an early step in artery disease. Weak collagen from lack of vitamin C is scurvy.',
    'urea creatine transamination', 'egfr',
    [['What does nitric oxide do to blood vessels?', ['Relaxes and widens them', 'Hardens them', 'Fills them with fat', 'Nothing'], 0, 'It signals the muscle in the vessel wall to relax.']]);

  P('lysine', 'amino', 'h', '00310', 'Lysine breakdown and carnitine', 'Liver mitochondria',
    'Burns lysine to acetyl-CoA. A little of it, once methylated in proteins, becomes carnitine for fat burning.',
    'Lysine → glutaryl-CoA → crotonyl-CoA → 2 acetyl-CoA', `
Lysine + 2-oxoglutarate > Saccharopine | Saccharopine dehydrogenase (NADP⁺, L-lysine-forming) | 1.5.1.8 | | key
Saccharopine > 2-aminoadipate semialdehyde + glutamate | Saccharopine dehydrogenase (NAD⁺, L-glutamate-forming) | 1.5.1.9
Glutaryl-CoA > Crotonyl-CoA + CO₂ | Glutaryl-CoA dehydrogenase | 1.3.8.6 | Missing in glutaric aciduria type 1
γ-butyrobetaine + O₂ > Carnitine | γ-butyrobetaine dioxygenase | 1.14.11.1 | Needs vitamin C and iron`,
    'Lysine intake', 'Low lysine intake',
    'Lysine is the amino acid most often short in grain-based diets. Beans supply it, which is why grains and beans go well together.',
    'betaox ketogenesis', '',
    [['Which food pairing fixes the low lysine in grains?', ['Beans or lentils', 'Butter', 'Sugar', 'Tea'], 0, 'Legumes are rich in lysine, and grains supply the methionine beans lack.']]);

  P('gaba', 'amino', 'hpm', '00250 00410', 'GABA shunt', 'Brain; also plants and bacteria',
    'Turns glutamate, the brain’s main exciter, into GABA, its main calmer, then returns the carbon to the citric acid cycle.',
    'Glutamate → GABA + CO₂ → succinate', `
Glutamate > GABA + CO₂ | Glutamate decarboxylase | 4.1.1.15 | Needs vitamin B6 | key
GABA + 2-oxoglutarate > Succinate semialdehyde + glutamate | 4-aminobutyrate–2-oxoglutarate transaminase | 2.6.1.19
Succinate semialdehyde > Succinate | Succinate-semialdehyde dehydrogenase (NAD⁺) | 1.2.1.24`,
    'Nerve activity', 'Lack of vitamin B6',
    'Severe B6 deficiency in infants can cause seizures. Antibodies to glutamate decarboxylase are a marker of type 1 diabetes.',
    'transamination tca', '',
    [['GABA is made from which amino acid?', ['Glutamate', 'Tyrosine', 'Leucine', 'Cysteine'], 0, 'One step removes a carbon and turns the brain’s main “go” signal into its main “slow” signal.']]);

  /* ═══ DNA building blocks ═══ */
  P('nucsynth', 'nuc', 'hpm', '00230', 'Building purines (A and G)', 'Cytosol, mostly liver',
    'Builds adenine and guanine step by step on a ribose, from amino acids, folate units and CO₂.',
    'Ribose 5-phosphate → PRPP → IMP (10 steps from PRPP) → AMP and GMP', `
Ribose 5-phosphate + ATP > PRPP | Ribose-phosphate diphosphokinase | 2.7.6.1 | | key
PRPP + glutamine > 5-phosphoribosylamine | Amidophosphoribosyltransferase | 2.4.2.14 | The committed step | key
Late ring intermediate > IMP | IMP cyclohydrolase | 3.5.4.10 | Folate supplies two of the carbons on the way
IMP + aspartate > Adenylosuccinate, then AMP | Adenylosuccinate synthase | 6.3.4.4 | Uses GTP
IMP > XMP, then GMP | IMP dehydrogenase | 1.1.1.205 | GMP is then made with ATP, so the two stay balanced`,
    'PRPP and cell growth', 'AMP, GMP and IMP',
    'Dividing cells depend on this, so several cancer, transplant and arthritis medicines act here.',
    'uricacid folate ppp dntp', '',
    [['Making AMP uses GTP, and making GMP uses ATP. Why is that useful?', ['It keeps the two in balance', 'It saves water', 'It makes heat', 'It has no use'], 0, 'If one runs high, it helps the other to be made.']]);

  P('uricacid', 'nuc', 'hpm', '00230', 'Purine salvage and uric acid', 'All tissues; uric acid mainly in liver and gut',
    'Most used purines are recycled. The rest become uric acid, the end point in people because we lost the next enzyme.',
    'Hypoxanthine + PRPP → IMP (recycled), or → xanthine → uric acid', `
Adenosine > Inosine + NH₃ | Adenosine deaminase | 3.5.4.4 | Missing in one form of severe immune deficiency
Inosine > Hypoxanthine | Purine-nucleoside phosphorylase | 2.4.2.1
Hypoxanthine + PRPP > IMP | Hypoxanthine phosphoribosyltransferase (HPRT) | 2.4.2.8 | Salvage | key
Hypoxanthine, then xanthine > Uric acid | Xanthine oxidase | 1.17.3.2 | Blocked by allopurinol | key`,
    'High cell turnover, fructose, alcohol and purine-rich food', 'Kidney clearance lowers the level',
    'Gout is uric acid crystals in a joint. Lesch-Nyhan syndrome is a missing HPRT. Most high uric acid comes from too little leaving through the kidneys.',
    'nucsynth fructose', 'egfr',
    [['Why do people get gout when most mammals don’t?', ['We lost a working uricase enzyme', 'We eat no plants', 'We have no kidneys', 'Our joints are colder'], 0, 'Most mammals turn uric acid into the more soluble allantoin.']]);

  P('pyrimidine', 'nuc', 'hpm', '00240', 'Building pyrimidines (C, T and U)', 'Cytosol, with one step in mitochondria',
    'Builds the ring first and then adds the ribose, the opposite order to purines.',
    'Glutamine + CO₂ + aspartate + PRPP → → UMP → UTP → CTP', `
Glutamine + HCO₃⁻ + 2 ATP > Carbamoyl phosphate | Carbamoyl-phosphate synthase (glutamine-hydrolysing) | 6.3.5.5 | | key
Carbamoyl phosphate + aspartate > Carbamoyl aspartate | Aspartate carbamoyltransferase | 2.1.3.2 | The control point in bacteria
Dihydroorotate > Orotate | Dihydroorotate dehydrogenase (quinone) | 1.3.5.2 | On the mitochondrial membrane
Orotate + PRPP > OMP | Orotate phosphoribosyltransferase | 2.4.2.10
OMP > UMP + CO₂ | Orotidine-5′-phosphate decarboxylase | 4.1.1.23 | One of the most powerful enzymes known
UTP + glutamine > CTP | CTP synthase (glutamine hydrolysing) | 6.3.4.2`,
    'PRPP and ATP', 'UTP',
    'Orotic aciduria is a rare fault that causes anemia. Orotic acid also rises in ornithine carbamoyltransferase deficiency.',
    'dntp urea nucsynth', '',
    [['How does pyrimidine building differ from purine building?', ['The ring is made before ribose is added', 'It needs no ATP', 'It happens in the nucleus', 'It makes uric acid'], 0, 'Purines are built on the ribose from the start.']]);

  P('dntp', 'nuc', 'hpm', '00230 00240', 'From RNA letters to DNA letters', 'Cytosol of dividing cells',
    'Removes one oxygen from ribose to make DNA’s building blocks, and makes thymine, the letter only DNA uses.',
    'NDP + thioredoxin (reduced) → dNDP; dUMP + methylene-THF → dTMP + DHF', `
Ribonucleotide (NDP) > Deoxyribonucleotide (dNDP) | Ribonucleoside-diphosphate reductase | 1.17.4.1 | An iron enzyme in people | key
dUTP > dUMP + PPi | dUTP diphosphatase | 3.6.1.23 | Keeps uracil out of DNA
dUMP + 5,10-methylene-THF > dTMP + DHF | Thymidylate synthase | 2.1.1.45 | Blocked by fluorouracil | key
DHF + NADPH > THF | Dihydrofolate reductase | 1.5.1.3 | Blocked by methotrexate`,
    'Cell division', 'dATP',
    'Low folate or B12 slows dTMP, so blood cells grow large but divide late: megaloblastic anemia.',
    'folate pyrimidine nucsynth', 'b12 hgb',
    [['Which letter is found in DNA but not normally in RNA?', ['Thymine', 'Adenine', 'Guanine', 'Cytosine'], 0, 'RNA uses uracil in its place.']]);

  /* ═══ vitamins, heme and cofactors ═══ */
  P('folate', 'cof', 'hpm', '00670 00790', 'Folate and one-carbon units', 'Cytosol and mitochondria',
    'Carries single carbons for DNA, for amino acids and for methylation. Bacteria and plants make folate. People must eat it.',
    'Serine + THF → 5,10-methylene-THF → DNA, or → 5-methyl-THF → methionine', `
Folic acid or DHF > Tetrahydrofolate (THF) | Dihydrofolate reductase | 1.5.1.3
Serine + THF > 5,10-methylene-THF + glycine | Glycine hydroxymethyltransferase | 2.1.2.1 | Loads the carbon | key
5,10-methylene-THF > 5-methyl-THF | Methylenetetrahydrofolate reductase (MTHFR, NADPH) | 1.5.1.53 | One-way, needs riboflavin (B2) | key
5-methyl-THF + homocysteine > THF + methionine | Methionine synthase | 2.1.1.13 | Needs B12
Pteridine + p-aminobenzoate > Dihydropteroate | Dihydropteroate synthase | 2.5.1.15 | Only in microbes and plants; blocked by sulfa antibiotics`,
    'Cell growth', 'SAM slows MTHFR',
    'Too little folate early in pregnancy raises the risk of neural tube defects, so many countries fortify flour. Without B12, folate gets stuck as 5-methyl-THF, the “methyl trap”.',
    'methionine dntp serine nucsynth', 'hcy b12',
    [['Why do sulfa antibiotics harm bacteria but not our folate?', ['We don’t make folate, so we lack the enzyme they block', 'They are destroyed in the mouth', 'We have thicker cells', 'Folate protects us'], 0, 'Bacteria must make their own. We get ours from food.']]);

  P('heme', 'cof', 'hpm', '00860', 'Heme building', 'Starts and ends in mitochondria, middle in cytosol; bone marrow and liver',
    'Makes the iron-holding ring in hemoglobin, myoglobin and many enzymes. Plants use the same road to make chlorophyll.',
    '8 glycine + 8 succinyl-CoA + Fe²⁺ → → heme', `
Glycine + succinyl-CoA > 5-aminolevulinate (ALA) | 5-aminolevulinate synthase | 2.3.1.37 | Needs vitamin B6 | key
2 ALA > Porphobilinogen | Porphobilinogen synthase | 4.2.1.24 | A zinc enzyme, blocked by lead
4 porphobilinogen > Hydroxymethylbilane | Hydroxymethylbilane synthase | 2.5.1.61
Uroporphyrinogen III > Coproporphyrinogen III | Uroporphyrinogen decarboxylase | 4.1.1.37
Protoporphyrinogen IX > Protoporphyrin IX | Protoporphyrinogen oxidase | 1.3.3.4
Protoporphyrin IX + Fe²⁺ > Heme | Protoporphyrin ferrochelatase | 4.98.1.1 | Adds the iron; also blocked by lead`,
    'Low heme, and erythropoietin in the marrow', 'Heme itself, and lack of iron',
    'Porphyrias are faults along this road that cause belly pain, nerve symptoms or skin that blisters in sun. Lead poisoning blocks two steps.',
    'bilirubin tca', 'hgb ferr',
    [['Lead poisoning causes anemia because it…', ['Blocks enzymes that build heme', 'Eats red cells', 'Removes oxygen from air', 'Raises insulin'], 0, 'Porphobilinogen synthase and ferrochelatase are both sensitive to lead.']]);

  P('bilirubin', 'cof', 'h', '00860', 'Heme breakdown and bilirubin', 'Spleen, then liver, then gut',
    'Recycles about 6 g of hemoglobin a day. Iron is saved, and the ring becomes bilirubin and leaves in bile.',
    'Heme → biliverdin + CO + Fe²⁺ → bilirubin → bilirubin glucuronide', `
Heme + 3 O₂ > Biliverdin + CO + Fe²⁺ | Heme oxygenase (biliverdin-producing) | 1.14.14.18 | The green of an old bruise | key
Biliverdin + NADPH > Bilirubin | Biliverdin reductase | 1.3.1.24 | The yellow
Bilirubin + UDP-glucuronate > Bilirubin glucuronide | Glucuronosyltransferase (UGT1A1) | 2.4.1.17 | Makes it soluble for bile`,
    'Worn-out or bursting red cells', 'Weak UGT1A1',
    'Gilbert syndrome, a slower UGT1A1, is common and harmless: bilirubin rises a little with fasting or illness. Jaundice can also mean liver or bile duct disease and needs a clinician.',
    'heme uronic', 'hgb alt',
    [['What do a bruise’s changing colours show?', ['Heme being broken down', 'Infection', 'Vitamin loss', 'New blood vessels'], 0, 'Red-purple heme turns to green biliverdin and then yellow bilirubin.']]);

  P('nad', 'cof', 'hpm', '00760', 'NAD⁺ (vitamin B3)', 'All cells',
    'Makes and recycles the electron carrier behind hundreds of reactions. Repair enzymes and sirtuins use it up, so it must be rebuilt every day.',
    'Nicotinamide → NMN → NAD⁺ (the main recycling route)', `
Nicotinamide + PRPP > NMN | Nicotinamide phosphoribosyltransferase (NAMPT) | 2.4.2.12 | | key
NMN + ATP > NAD⁺ | Nicotinamide-nucleotide adenylyltransferase | 2.7.7.1
Nicotinate + PRPP > Nicotinate mononucleotide | Nicotinate phosphoribosyltransferase | 6.3.4.21 | From niacin
Quinolinate + PRPP > Nicotinate mononucleotide | Nicotinate-nucleotide diphosphorylase (carboxylating) | 2.4.2.19 | From tryptophan
NAD⁺ + ATP > NADP⁺ | NAD⁺ kinase | 2.7.1.23`,
    'Exercise and fasting raise NAMPT', 'NAD⁺ itself',
    'Lack of B3 and tryptophan causes pellagra: diarrhea, dermatitis and dementia. NAD⁺ falls with age in several tissues; whether raising it with supplements helps people is still being tested.',
    'tryptophan oxphos', '',
    [['Which amino acid can the body turn into some NAD⁺?', ['Tryptophan', 'Glycine', 'Lysine', 'Alanine'], 0, 'The kynurenine route makes it, slowly: roughly 60 mg of tryptophan for 1 mg of niacin.']]);

  P('coa', 'cof', 'hpm', '00770', 'Coenzyme A (vitamin B5)', 'Cytosol and mitochondria',
    'Turns pantothenate into CoA, the handle that carries acetyl and fatty acid groups through metabolism.',
    'Pantothenate + cysteine + 4 ATP → coenzyme A', `
Pantothenate + ATP > 4′-phosphopantothenate | Pantothenate kinase | 2.7.1.33 | | key
4′-phosphopantothenate + cysteine > Phosphopantothenoylcysteine | Phosphopantothenate–cysteine ligase (ATP) | 6.3.2.51
Phosphopantothenoylcysteine > 4′-phosphopantetheine | Phosphopantothenoylcysteine decarboxylase | 4.1.1.36
4′-phosphopantetheine + ATP > Dephospho-CoA | Pantetheine-phosphate adenylyltransferase | 2.7.7.3
Dephospho-CoA + ATP > Coenzyme A | Dephospho-CoA kinase | 2.7.1.24`,
    'Fasting raises CoA in the liver', 'Acetyl-CoA',
    'Deficiency is very rare, because B5 is in most foods. Faults in one pantothenate kinase cause iron build-up in the brain.',
    'pdh betaox fasynth', '',
    [['Coenzyme A is built from which vitamin?', ['B5 (pantothenate)', 'B12', 'C', 'K'], 0, 'The vitamin forms the flexible arm that ends in a reactive sulfur.']]);

  P('bvit', 'cof', 'hpm', '00730 00740 00750 00780 00785', 'Switching on B1, B2, B6 and biotin', 'Liver and all cells',
    'B vitamins do nothing until enzymes turn them into coenzymes. These are the switch-on steps.',
    'Vitamin + ATP → working coenzyme', `
Thiamine (B1) + ATP > Thiamine diphosphate | Thiamine diphosphokinase | 2.7.6.2 | Used by pyruvate dehydrogenase and transketolase
Riboflavin (B2) + ATP > FMN | Riboflavin kinase | 2.7.1.26
FMN + ATP > FAD | FAD synthase | 2.7.7.2 | Used by complex II and MTHFR
Pyridoxal (B6) + ATP > Pyridoxal phosphate | Pyridoxal kinase | 2.7.1.35 | Used by more than 100 enzymes
Biotin (B7) + enzyme > Active carboxylase | Biotin–[propionyl-CoA-carboxylase (ATP-hydrolysing)] ligase | 6.3.4.10
Biocytin > Biotin + lysine | Biotinidase | 3.5.1.12 | Recycles biotin; on newborn screening`,
    'Supply of the vitamin', 'Alcohol impairs thiamine uptake and use',
    'High-dose biotin supplements can distort some blood tests, including thyroid and troponin tests, so tell the lab.',
    'pdh transamination folate propionate', 'tsh',
    [['Why might a lab ask whether you take biotin?', ['High doses can distort some test results', 'It turns blood blue', 'It thins blood', 'It raises HbA1c in everyone'], 0, 'Many test kits use biotin to hold their parts together.']]);

  P('retinoid', 'cof', 'hm', '00830', 'Vitamin A and vision', 'Gut, liver and the retina',
    'Turns plant beta-carotene into vitamin A, and recycles the light-catching molecule in your eye.',
    'β-carotene + O₂ → 2 retinal ⇌ retinol → retinoic acid', `
β-carotene + O₂ > 2 retinal | β-carotene 15,15′-dioxygenase | 1.13.11.63 | | key
Retinal + NADPH > Retinol | NADP-retinol dehydrogenase | 1.1.1.300 | Retinol is stored in the liver as an ester
Retinyl ester > 11-cis-retinol | Retinoid isomerohydrolase (RPE65) | 3.1.1.64 | Resets the eye’s light sensor
Retinal > Retinoic acid | Retinal dehydrogenase | 1.2.1.36 | Controls genes for growth and skin; one-way`,
    'Low vitamin A stores', 'Good stores slow the conversion from beta-carotene',
    'Lack of vitamin A causes night blindness first and is a leading preventable cause of childhood blindness. Too much preformed vitamin A is toxic and harms a pregnancy.',
    'carotenoid', '',
    [['What is often the first sign of vitamin A deficiency?', ['Poor night vision', 'Bleeding gums', 'Bone pain', 'Hair growth'], 0, 'Rod cells, which work in dim light, run short of retinal.']]);

  P('vitd', 'cof', 'h', '00100', 'Vitamin D activation', 'Skin, then liver, then kidney',
    'UV-B light makes vitamin D in skin. Two enzymes then switch it on, so it can raise calcium absorption.',
    '7-dehydrocholesterol → vitamin D3 → 25-OH D → 1,25-(OH)₂ D', `
7-dehydrocholesterol > Vitamin D3 | UV-B light and warmth, no enzyme | | In the skin
Vitamin D3 > 25-hydroxyvitamin D | Vitamin D 25-hydroxylase (CYP2R1) | 1.14.14.24 | In the liver. This is the form labs measure
25-hydroxyvitamin D > 1,25-dihydroxyvitamin D | 25-hydroxyvitamin D 1α-hydroxylase (CYP27B1) | 1.14.15.18 | In the kidney; the active hormone | key
25-hydroxyvitamin D > 24,25-dihydroxyvitamin D | Vitamin D 24-hydroxylase (CYP24A1) | 1.14.15.16 | Clearance`,
    'Parathyroid hormone and low phosphate or calcium', 'FGF23, high calcium and the active hormone itself',
    'Lack of vitamin D causes rickets in children and soft bones in adults. In kidney disease the last activation step weakens.',
    'cholesterol', 'vitd mg egfr',
    [['Which form does a standard vitamin D blood test measure?', ['25-hydroxyvitamin D', '1,25-dihydroxyvitamin D', '7-dehydrocholesterol', 'Vitamin D2 only'], 0, 'It reflects stores over weeks. The active form is held steady and can look normal in deficiency.']]);

  P('coq', 'cof', 'hpm', '00130', 'Coenzyme Q and the vitamin K cycle', 'Mitochondria (CoQ); liver endoplasmic reticulum (vitamin K)',
    'Two quinones: CoQ carries electrons in the respiratory chain, and vitamin K switches on clotting and bone proteins, then gets recycled.',
    'Vitamin K hydroquinone + glutamate residue + CO₂ + O₂ → Gla residue + vitamin K epoxide', `
4-hydroxybenzoate + polyprenyl-PP > Polyprenyl-hydroxybenzoate | 4-hydroxybenzoate polyprenyltransferase | 2.5.1.39 | Starts CoQ; the tail comes from the mevalonate pathway | key
Clotting protein + vitamin K hydroquinone > Active clotting protein | Peptidyl-glutamate 4-carboxylase | 4.1.1.90 | Factors II, VII, IX and X
Vitamin K epoxide > Vitamin K | Vitamin-K-epoxide reductase (warfarin-sensitive) | 1.17.4.4 | Blocked by warfarin | key`,
    'Demand for clotting proteins', 'Warfarin blocks recycling',
    'Newborns have little vitamin K, so they are given it at birth to prevent bleeding. People on warfarin are told to keep their vitamin K intake steady.',
    'oxphos cholesterol', '',
    [['How does warfarin slow clotting?', ['It stops vitamin K from being recycled', 'It destroys platelets', 'It dilutes blood', 'It removes iron'], 0, 'Without recycled vitamin K, clotting factors are made but do not work.']]);

  P('thyroid', 'cof', 'h', '00350', 'Thyroid hormone', 'Thyroid gland, then liver, muscle and brain',
    'Adds iodine to tyrosine to make T4, which tissues trim to active T3, the hormone that sets metabolic rate.',
    '2 tyrosine + 4 iodide → T4; T4 − 1 iodine → T3', `
Iodide + tyrosine in thyroglobulin > Iodotyrosines, then T4 | Iodide peroxidase (thyroid peroxidase) | 1.11.1.8 | An iron (heme) enzyme | key
T4 > T3 (active) | Thyroxine 5′-deiodinase | 1.21.99.4 | A selenium enzyme
T4 > Reverse T3 (inactive) | Thyroxine 5-deiodinase | 1.21.99.3 | Rises in illness and starvation
Iodotyrosine > Tyrosine + iodide | Iodotyrosine deiodinase | 1.21.1.1 | Saves iodine`,
    'TSH from the pituitary', 'T3 and T4 by feedback; very high iodine for a short time',
    'Hashimoto disease (low) and Graves disease (high) are autoimmune. Lack of iodine is the main cause of goitre worldwide.',
    'phetyr', 'tsh ft3',
    [['Which mineral do the enzymes that make T3 contain?', ['Selenium', 'Calcium', 'Sodium', 'Zinc only'], 0, 'Deiodinases carry selenium as selenocysteine at their core.']]);

  /* ═══ defence and detox ═══ */
  P('glutathione', 'detox', 'hpm', '00480', 'Glutathione', 'All cells, most in liver',
    'Makes and recycles the cell’s main antioxidant, a tripeptide that neutralises peroxides and tags toxins.',
    'Glutamate + cysteine + glycine + 2 ATP → glutathione (GSH)', `
Glutamate + cysteine + ATP > γ-glutamylcysteine | Glutamate–cysteine ligase | 6.3.2.2 | Cysteine is usually the limit | key
γ-glutamylcysteine + glycine + ATP > Glutathione (GSH) | Glutathione synthase | 6.3.2.3
2 GSH + H₂O₂ > GSSG + 2 H₂O | Glutathione peroxidase | 1.11.1.9 | A selenium enzyme
GSSG + NADPH > 2 GSH | Glutathione-disulfide reductase | 1.8.1.7 | Needs B2; NADPH comes from the pentose pathway
GSH + toxin > Tagged toxin | Glutathione transferase | 2.5.1.18`,
    'Oxidative stress, through the Nrf2 switch', 'Glutathione itself',
    'An acetaminophen (paracetamol) overdose uses up liver glutathione. It is an emergency even if the person feels well; hospitals give a cysteine source.',
    'ppp methionine ros xeno', 'alt',
    [['Which building block usually limits glutathione?', ['Cysteine', 'Glycine', 'Glutamate', 'Glucose'], 0, 'That is why N-acetylcysteine, a cysteine source, is the hospital antidote for acetaminophen.']]);

  P('ros', 'detox', 'hpm', '00190', 'Clearing reactive oxygen', 'Mitochondria, cytosol and peroxisomes',
    'A small share of oxygen turns into reactive forms. Three enzyme teams make them safe, while leaving enough for signalling.',
    '2 O₂⁻ + 2 H⁺ → H₂O₂ + O₂; 2 H₂O₂ → 2 H₂O + O₂', `
Superoxide > Hydrogen peroxide + O₂ | Superoxide dismutase | 1.15.1.1 | Copper-zinc or manganese | key
2 hydrogen peroxide > 2 water + O₂ | Catalase | 1.11.1.6 | In peroxisomes
Hydrogen peroxide + reduced thioredoxin > Water | Thioredoxin-dependent peroxiredoxin | 1.11.1.24
O₂ + NADPH > Superoxide | NAD(P)H oxidase (H₂O₂-forming) | 1.6.3.1 | Immune cells make a burst of oxidants on purpose`,
    'Exercise, which trains these enzymes up', 'Lack of their metals',
    'Very high antioxidant supplement intake around training can blunt some training gains in studies. In chronic granulomatous disease the immune burst is missing.',
    'glutathione oxphos ppp', '',
    [['Are reactive oxygen species always bad?', ['No, cells use them as signals and weapons', 'Yes, always', 'Only at night', 'Only in plants'], 0, 'White blood cells make them to kill microbes, and muscle uses them as a training signal.']]);

  P('xeno', 'detox', 'hpm', '00980 00982 00983', 'How the body clears medicines and toxins', 'Mostly liver, also gut and kidney',
    'Phase I exposes a handle on a fat-soluble molecule. Phase II attaches a water-soluble tag. Then kidney or bile removes it.',
    'Fat-soluble drug → oxidised drug → tagged drug → urine or bile', `
Drug + O₂ + NADPH > Oxidised drug | Cytochrome P450 (unspecific monooxygenase) | 1.14.14.1 | Phase I; a large family, with CYP3A4 the busiest | key
Drug + UDP-glucuronate > Drug glucuronide | Glucuronosyltransferase | 2.4.1.17 | Phase II
Drug + PAPS > Drug sulfate | Aryl sulfotransferase | 2.8.2.1 | Phase II
Drug + acetyl-CoA > Acetylated drug | Arylamine N-acetyltransferase | 2.3.1.5 | Phase II; people are fast or slow by their genes
Drug + glutathione > Drug conjugate | Glutathione transferase | 2.5.1.18 | Phase II`,
    'Smoking, St John’s wort and some medicines speed it up', 'Grapefruit and some medicines slow it down',
    'This is why medicines interact and why the same dose acts differently in two people. Ask a pharmacist before mixing medicines, herbs or grapefruit. “Detox” products don’t speed this up in any proven way.',
    'glutathione uronic caffeine ethanol', 'alt',
    [['Why do some medicines warn against grapefruit?', ['It blocks a gut enzyme (CYP3A4) that breaks them down', 'It is acidic', 'It has caffeine', 'It speeds up the kidneys'], 0, 'More of the medicine then reaches the blood.']]);

  P('ethanol', 'detox', 'hm', '00010', 'Alcohol breakdown', 'Liver, a little in stomach',
    'Turns ethanol into toxic acetaldehyde and then acetate. It runs at a nearly fixed rate, so only time sobers you up.',
    'Ethanol + 2 NAD⁺ + H₂O → acetate + 2 NADH', `
Ethanol + NAD⁺ > Acetaldehyde + NADH | Alcohol dehydrogenase | 1.1.1.1 | | key
Acetaldehyde + NAD⁺ > Acetate + NADH | Aldehyde dehydrogenase (NAD⁺) | 1.2.1.3 | A weak form causes flushing
Ethanol + O₂ + NADPH > Acetaldehyde | Cytochrome P450 2E1 (unspecific monooxygenase) | 1.14.14.1 | Grows with heavy drinking
Acetate + CoA + ATP > Acetyl-CoA | Acetate–CoA ligase | 6.2.1.1 | Burned in muscle and other tissues`,
    'Heavy drinking raises CYP2E1', 'A limited supply of NAD⁺',
    'The flood of NADH blocks new glucose and fat burning, so drinking can cause low blood sugar and fatty liver. Acetaldehyde is a carcinogen.',
    'xeno gluconeogenesis tagsynth', 'alt tg',
    [['What causes the flush some people get from alcohol?', ['Acetaldehyde building up', 'Too much vitamin C', 'Low blood pressure only', 'Sugar in the drink'], 0, 'A common gene variant makes aldehyde dehydrogenase weak. It also raises cancer risk in people who drink.']]);

  P('caffeine', 'detox', 'hp', '00232', 'Caffeine breakdown', 'Liver',
    'One liver enzyme does most of the work, and its speed differs widely between people. The usual half-life is about 5 hours.',
    'Caffeine → paraxanthine (about 80%), theobromine, theophylline → uric acid relatives', `
Caffeine > Paraxanthine | Cytochrome P450 1A2 (unspecific monooxygenase) | 1.14.14.1 | | key
Paraxanthine products > Methylated uric acids | Xanthine oxidase | 1.17.3.2 | These do not cause gout
Paraxanthine products > Acetylated uracil (AFMU) | Arylamine N-acetyltransferase | 2.3.1.5`,
    'Smoking speeds it up', 'Pregnancy and oral contraceptives slow it a lot',
    'With a 5-hour half-life, a quarter of a 2 pm coffee is still there at midnight.',
    'xeno uricacid', '',
    [['If the half-life is 5 hours, how much caffeine is left after 10 hours?', ['A quarter', 'Half', 'None', 'Three-quarters'], 0, 'Half after 5 hours, then half of that after 10.']]);

  /* ═══ plants and light ═══ */
  P('light', 'plant', 'pm', '00195 00196', 'Photosynthesis: the light reactions', 'Thylakoid membranes in chloroplasts; cyanobacteria',
    'Uses sunlight to split water, releasing the oxygen we breathe and making ATP and NADPH.',
    '2 H₂O + 2 NADP⁺ + about 3 ADP + 3 Pi + light → O₂ + 2 NADPH + about 3 ATP', `
2 water + light > O₂ + 4 H⁺ + electrons | Photosystem II | 1.10.3.9 | A manganese-calcium cluster splits the water | key
Plastoquinol > Plastocyanin (reduced) | Plastoquinol–plastocyanin reductase (cytochrome b6f) | 7.1.1.6 | Pumps protons
Plastocyanin + light > Reduced ferredoxin | Photosystem I | 1.97.1.12 | A second push from light
Reduced ferredoxin + NADP⁺ > NADPH | Ferredoxin–NADP⁺ reductase | 1.18.1.2
ADP + Pi > ATP | H⁺-transporting two-sector ATPase (ATP synthase) | 7.1.2.2 | The same motor as in mitochondria`,
    'Light', 'Too much light: plants then release the extra as heat',
    'Several weedkillers, such as atrazine, block photosystem II.',
    'calvin oxphos', '',
    [['Where does the oxygen from photosynthesis come from?', ['Water', 'Carbon dioxide', 'Soil', 'Glucose'], 0, 'Photosystem II splits water and releases its oxygen.']]);

  P('calvin', 'plant', 'pm', '00710', 'Calvin cycle: turning CO₂ into sugar', 'Chloroplast stroma; cyanobacteria and many bacteria',
    'Fixes carbon dioxide into sugar with the ATP and NADPH from light. Nearly all food starts here.',
    '3 CO₂ + 9 ATP + 6 NADPH → glyceraldehyde 3-phosphate + 9 ADP + 8 Pi + 6 NADP⁺', `
CO₂ + ribulose 1,5-bisphosphate > 2 × 3-phosphoglycerate | Ribulose-bisphosphate carboxylase (Rubisco) | 4.1.1.39 | Among the most abundant proteins on Earth | key
3-phosphoglycerate + ATP > 1,3-bisphosphoglycerate | Phosphoglycerate kinase | 2.7.2.3
1,3-bisphosphoglycerate + NADPH > Glyceraldehyde 3-phosphate | Glyceraldehyde-3-phosphate dehydrogenase (NADP⁺, phosphorylating) | 1.2.1.13 | One in six leaves as product
Fructose 1,6-bisphosphate > Fructose 6-phosphate | Fructose-bisphosphatase | 3.1.3.11 | Switched on by light
Sedoheptulose 1,7-bisphosphate > Sedoheptulose 7-phosphate | Sedoheptulose-bisphosphatase | 3.1.3.37
Ribulose 5-phosphate + ATP > Ribulose 1,5-bisphosphate | Phosphoribulokinase | 2.7.1.19 | Resets the cycle`,
    'Light, through thioredoxin and rising pH and magnesium', 'Darkness',
    'Rubisco is slow and sometimes grabs oxygen instead of CO₂, which starts photorespiration.',
    'light photoresp c4 starch', '',
    [['Which enzyme captures CO₂ in this cycle?', ['Rubisco', 'Hexokinase', 'Catalase', 'Nitrogenase'], 0, 'It joins CO₂ to a five-carbon sugar.']]);

  P('photoresp', 'plant', 'p', '00630', 'Photorespiration', 'Chloroplast, peroxisome and mitochondrion working together',
    'Rescues carbon when Rubisco binds oxygen by mistake. It costs energy and releases some CO₂, more so in hot, dry weather.',
    '2 phosphoglycolate → → 3-phosphoglycerate + CO₂ + NH₃', `
O₂ + ribulose 1,5-bisphosphate > 3-phosphoglycerate + 2-phosphoglycolate | Ribulose-bisphosphate carboxylase (Rubisco) | 4.1.1.39 | The mistake | key
2-phosphoglycolate > Glycolate | Phosphoglycolate phosphatase | 3.1.3.18
Glycolate + O₂ > Glyoxylate + H₂O₂ | (S)-2-hydroxy-acid oxidase (glycolate oxidase) | 1.1.3.15 | In peroxisomes
2 glycine > Serine + CO₂ + NH₃ | Glycine dehydrogenase (glycine cleavage system) | 1.4.4.2 | In mitochondria
Hydroxypyruvate + NADH > Glycerate | Glycerate dehydrogenase | 1.1.1.29`,
    'Heat, drought and low CO₂', 'High CO₂',
    'It can cost crops such as wheat and rice a fifth or more of their potential yield, so scientists are engineering shortcuts.',
    'calvin c4 serine', '',
    [['When is photorespiration worst?', ['Hot, dry days', 'Cold nights', 'In deep water', 'In winter snow'], 0, 'Leaves close their pores to save water, so CO₂ runs low and oxygen builds up.']]);

  P('c4', 'plant', 'p', '00710', 'C4 and CAM: beating the heat', 'C4: two leaf cell types. CAM: the same cell, day and night',
    'Concentrates CO₂ around Rubisco. C4 plants (maize, sugarcane) do it in separate cells. CAM plants (cacti, pineapple) do it at separate times.',
    'CO₂ is first caught as a four-carbon acid, then released beside Rubisco', `
HCO₃⁻ + phosphoenolpyruvate > Oxaloacetate | Phosphoenolpyruvate carboxylase | 4.1.1.31 | Ignores oxygen | key
Oxaloacetate + NADPH > Malate | Malate dehydrogenase (NADP⁺) | 1.1.1.82
Malate > Pyruvate + CO₂ | Malate dehydrogenase (oxaloacetate-decarboxylating, NADP⁺) | 1.1.1.40 | Releases CO₂ at Rubisco
Pyruvate + ATP + Pi > Phosphoenolpyruvate | Pyruvate, phosphate dikinase | 2.7.9.1 | Costs the equal of 2 ATP`,
    'Heat and bright light (C4); night (CAM)', 'Cool, shaded conditions, where the extra ATP is not worth it',
    'C4 plants are about 3% of flowering plant species but do close to a quarter of land photosynthesis.',
    'calvin photoresp', '',
    [['How does a cactus save water?', ['It takes in CO₂ at night', 'It has no pores', 'It does not use CO₂', 'It absorbs oxygen only'], 0, 'Its pores open in the cool of night, and the CO₂ is stored as acid until daylight.']]);

  P('starch', 'plant', 'pm', '00500', 'Starch, sucrose and cellulose', 'Chloroplasts and storage organs; sucrose in cytosol; cellulose at the cell membrane',
    'Turns new sugar into sucrose for transport, starch for storage and cellulose for structure.',
    'Glucose 1-phosphate + ATP → ADP-glucose → starch', `
Glucose 1-phosphate + ATP > ADP-glucose | Glucose-1-phosphate adenylyltransferase | 2.7.7.27 | | key
ADP-glucose + chain > Longer starch | Starch synthase | 2.4.1.21
UDP-glucose + fructose 6-phosphate > Sucrose 6-phosphate | Sucrose-phosphate synthase | 2.4.1.14
Sucrose 6-phosphate > Sucrose | Sucrose-phosphate phosphatase | 3.1.3.24 | Table sugar
UDP-glucose > Cellulose | Cellulose synthase (UDP-forming) | 2.4.1.12 | The most abundant organic polymer on Earth
Starch > Maltose + shorter chains | α-amylase | 3.2.1.1 | In your saliva and pancreas too`,
    'Light and high sugar', 'Low sugar and phosphate build-up',
    'People digest starch but not cellulose. The only difference is how the glucose units are linked.',
    'calvin glycolysis scfa', 'glu',
    [['Starch and cellulose are both glucose chains. Why can’t we digest cellulose?', ['Our enzymes cannot cut its β-links', 'It contains nitrogen', 'It is toxic', 'It is too sweet'], 0, 'Amylase cuts α-links only. Gut bacteria ferment some fibre for us.']]);

  P('shikimate', 'plant', 'pm', '00400', 'Shikimate pathway: aromatic amino acids', 'Plastids in plants; bacteria and fungi',
    'Makes phenylalanine, tyrosine and tryptophan. Animals lack it, so phenylalanine and tryptophan are essential in our diet.',
    'Phosphoenolpyruvate + erythrose 4-phosphate → → chorismate → Phe, Tyr, Trp', `
Phosphoenolpyruvate + erythrose 4-phosphate > DAHP | 3-deoxy-7-phosphoheptulonate synthase | 2.5.1.54 | | key
3-dehydroshikimate + NADPH > Shikimate | Shikimate dehydrogenase (NADP⁺) | 1.1.1.25
Shikimate 3-phosphate + phosphoenolpyruvate > EPSP | 3-phosphoshikimate 1-carboxyvinyltransferase (EPSP synthase) | 2.5.1.19 | Blocked by glyphosate | key
EPSP > Chorismate | Chorismate synthase | 4.2.3.5 | The branch point
Chorismate > Prephenate | Chorismate mutase | 5.4.99.5 | To phenylalanine and tyrosine
Chorismate + glutamine > Anthranilate | Anthranilate synthase | 4.1.3.27 | To tryptophan`,
    'Demand for protein and lignin', 'The finished amino acids',
    'Glyphosate targets an enzyme people don’t have. Many gut bacteria do have it, and what that means for health is still being studied.',
    'phenylprop tryptophan phetyr', '',
    [['Why are phenylalanine and tryptophan essential for people?', ['We lack the shikimate pathway', 'We destroy them', 'They are vitamins', 'They are made only in sunlight'], 0, 'Only plants and microbes can build the ring from scratch.']]);

  P('mep', 'plant', 'pm', '00900 00902 00904 00909', 'MEP pathway and terpenes', 'Plastids; most bacteria; the malaria parasite',
    'A second route to the five-carbon unit behind scents, rubber, carotenoids and the tail of chlorophyll.',
    'Pyruvate + glyceraldehyde 3-phosphate → → isopentenyl-PP + dimethylallyl-PP', `
Pyruvate + glyceraldehyde 3-phosphate > DXP + CO₂ | 1-deoxy-D-xylulose-5-phosphate synthase | 2.2.1.7 | Needs thiamine | key
DXP + NADPH > MEP | 1-deoxy-D-xylulose-5-phosphate reductoisomerase | 1.1.1.267 | Blocked by fosmidomycin
HMBPP > Isopentenyl-PP + dimethylallyl-PP | 4-hydroxy-3-methylbut-2-enyl diphosphate reductase | 1.17.7.4
Isopentenyl-PP + dimethylallyl-PP > Geranyl-PP | Dimethylallyltranstransferase | 2.5.1.1 | Leads to menthol, limonene and other scents`,
    'Light', 'Its own products',
    'Because people use the mevalonate pathway instead, this one is a target for malaria and antibacterial research.',
    'cholesterol carotenoid light', '',
    [['Why is this pathway a good drug target?', ['Many microbes need it and people don’t have it', 'It makes ATP', 'It is in our nucleus', 'It is found only in animals'], 0, 'Blocking it should spare human cells.']]);

  P('carotenoid', 'plant', 'pm', '00906', 'Carotenoids', 'Plastids, algae, fungi and bacteria',
    'Makes the yellow, orange and red pigments that protect leaves from too much light and give us vitamin A.',
    '2 geranylgeranyl-PP → phytoene → lycopene → β-carotene → zeaxanthin', `
2 geranylgeranyl-PP > Phytoene | 15-cis-phytoene synthase | 2.5.1.32 | | key
Phytoene > ζ-carotene | 15-cis-phytoene desaturase | 1.3.5.5 | Bleaching herbicides block it
Lycopene > β-carotene | Lycopene β-cyclase | 5.5.1.19 | Red tomatoes to orange carrots
β-carotene > Zeaxanthin | β-carotene 3-hydroxylase | 1.14.15.24 | Found in the centre of your retina`,
    'Bright light and fruit ripening', 'Darkness',
    'Golden Rice was given two of these genes so that the grain makes beta-carotene.',
    'mep retinoid', '',
    [['Which pigment makes tomatoes red?', ['Lycopene', 'Chlorophyll', 'Heme', 'Melanin'], 0, 'It is one step before beta-carotene.']]);

  P('phenylprop', 'plant', 'p', '00940 00941 00942 00943 00944 00945', 'Phenylpropanoids: lignin, flavonoids and polyphenols', 'Plant cytosol and cell walls',
    'Turns phenylalanine into lignin, which makes wood stiff, and into the flavonoids that colour berries, tea and red wine.',
    'Phenylalanine → cinnamate → p-coumaroyl-CoA → lignin or flavonoids', `
Phenylalanine > Cinnamate + NH₃ | Phenylalanine ammonia-lyase | 4.3.1.24 | | key
Cinnamate + O₂ > p-coumarate | Trans-cinnamate 4-monooxygenase | 1.14.14.91
p-coumarate + CoA > p-coumaroyl-CoA | 4-coumarate–CoA ligase | 6.2.1.12 | The branch point
p-coumaroyl-CoA + 3 malonyl-CoA > Naringenin chalcone | Chalcone synthase | 2.3.1.74 | To flavonoids and anthocyanins
Coumaroyl aldehyde + NADPH > Lignin building block | Cinnamyl-alcohol dehydrogenase | 1.1.1.195 | To lignin`,
    'UV light, wounding and infection', 'Cinnamate',
    'Diets rich in polyphenol foods go with better heart health. Most are changed by gut bacteria before they reach the blood.',
    'shikimate', '',
    [['What gives wood its stiffness?', ['Lignin', 'Starch', 'Chlorophyll', 'Sucrose'], 0, 'It fills the spaces between cellulose fibres, like concrete around steel.']]);

  P('glyoxylate', 'plant', 'pm', '00630', 'Glyoxylate cycle: fat into sugar', 'Glyoxysomes of seeds; bacteria and fungi',
    'A shortcut across the citric acid cycle that skips the two CO₂-losing steps, so oily seeds can turn fat into sugar.',
    '2 acetyl-CoA + NAD⁺ + 2 H₂O → succinate + 2 CoA + NADH', `
Isocitrate > Succinate + glyoxylate | Isocitrate lyase | 4.1.3.1 | | key
Glyoxylate + acetyl-CoA > Malate | Malate synthase | 2.3.3.9
Malate > Oxaloacetate | Malate dehydrogenase | 1.1.1.37 | On to sugar by gluconeogenesis`,
    'Growth on fat or acetate', 'Glucose',
    'The tuberculosis bacterium uses this cycle to live on fat inside our cells.',
    'tca betaox gluconeogenesis', '',
    [['What can a sprouting sunflower seed do that you can’t?', ['Turn fat into sugar', 'Burn glucose', 'Make ATP', 'Use oxygen'], 0, 'The glyoxylate cycle saves both carbons of acetyl-CoA. Animals lose them as CO₂.']]);

  /* ═══ microbes and the planet ═══ */
  P('ferment', 'micro', 'pm', '00620 00010 00650', 'Fermentation', 'Yeast and bacteria without oxygen',
    'Regenerates NAD⁺ without oxygen by turning pyruvate into alcohol, lactic acid or other products. It gives us bread, yogurt, beer and kimchi.',
    'Glucose + 2 ADP + 2 Pi → 2 ethanol + 2 CO₂ + 2 ATP', `
Pyruvate > Acetaldehyde + CO₂ | Pyruvate decarboxylase | 4.1.1.1 | The bubbles in bread; needs thiamine | key
Acetaldehyde + NADH > Ethanol + NAD⁺ | Alcohol dehydrogenase | 1.1.1.1
Pyruvate + NADH > D-lactate or L-lactate | L-lactate dehydrogenase | 1.1.1.27 | Yogurt, sauerkraut and kimchi
Pyruvate + CoA > Acetyl-CoA + formate | Formate C-acetyltransferase | 2.3.1.54 | Mixed-acid route in gut bacteria`,
    'No oxygen; in yeast, high sugar as well', 'Oxygen',
    'It yields only 2 ATP per glucose, against about 30 with oxygen, so microbes run it fast.',
    'glycolysis lactate scfa', '',
    [['What makes bread rise?', ['CO₂ from yeast fermentation', 'Oxygen from flour', 'Steam only', 'Lactic acid'], 0, 'Pyruvate decarboxylase releases CO₂, and the dough traps it.']]);

  P('scfa', 'micro', 'hm', '00650 00640', 'Gut fibre to short-chain fatty acids', 'Bacteria in the large intestine',
    'Bacteria ferment fibre into acetate, propionate and butyrate. Butyrate is the main fuel of the cells lining your colon.',
    'Fibre → pyruvate → acetyl-CoA → butyrate, acetate and propionate', `
2 acetyl-CoA > Acetoacetyl-CoA | Acetyl-CoA C-acetyltransferase | 2.3.1.9
Acetoacetyl-CoA > 3-hydroxybutyryl-CoA | 3-hydroxybutyryl-CoA dehydrogenase | 1.1.1.157
Crotonyl-CoA > Butyryl-CoA | Butanoyl-CoA dehydrogenase complex (NAD⁺, ferredoxin) | 1.3.1.109 | Stores energy as well | key
Butyryl-CoA + acetate > Butyrate + acetyl-CoA | Butyryl-CoA:acetate CoA-transferase | 2.8.3.8 | The main last step in the gut`,
    'A varied, high-fibre diet', 'Low fibre and some antibiotics',
    'Low fibre means less butyrate, and a gut barrier with less fuel. Most human evidence is about eating fibre, not about taking butyrate.',
    'ferment propionate bile', '',
    [['What do the cells lining your colon mainly burn?', ['Butyrate made by bacteria', 'Caffeine', 'Bilirubin', 'Lactose'], 0, 'It supplies most of their energy.']]);

  P('ed', 'micro', 'pm', '00030', 'Entner–Doudoroff pathway', 'Many bacteria and archaea, some algae and plants',
    'An alternative to glycolysis with only four special steps. It makes half the ATP but needs far less enzyme protein.',
    'Glucose + NADP⁺ + NAD⁺ + ADP + Pi → 2 pyruvate + NADPH + NADH + ATP', `
Glucose 6-phosphate > 6-phosphogluconolactone | Glucose-6-phosphate dehydrogenase (NADP⁺) | 1.1.1.49
6-phosphogluconolactone > 6-phosphogluconate | 6-phosphogluconolactonase | 3.1.1.31
6-phosphogluconate > KDPG | Phosphogluconate dehydratase | 4.2.1.12 | | key
KDPG > Pyruvate + glyceraldehyde 3-phosphate | 2-dehydro-3-deoxy-phosphogluconate aldolase | 4.1.2.14`,
    'Gluconate and oxygen-rich conditions', 'Depends on the species',
    'Zymomonas, which ferments agave sap into pulque, uses it instead of glycolysis.',
    'glycolysis ppp ferment', '',
    [['What is the trade-off of this pathway?', ['Less ATP but less enzyme to build', 'More ATP but slower', 'It needs light', 'It needs no sugar'], 0, 'It gives 1 ATP per glucose instead of 2, at a lower protein cost.']]);

  P('nfix', 'micro', 'm', '00910', 'Nitrogen fixation', 'Soil and ocean bacteria, and nodules on bean roots',
    'Turns nitrogen gas into ammonia that life can use. Only some bacteria and archaea can do it, and it is costly.',
    'N₂ + 8 H⁺ + 8 e⁻ + 16 ATP → 2 NH₃ + H₂ + 16 ADP + 16 Pi', `
N₂ + 16 ATP > 2 NH₃ + H₂ | Nitrogenase | 1.18.6.1 | Iron-molybdenum core, destroyed by oxygen | key
NH₄⁺ + glutamate + ATP > Glutamine | Glutamine synthetase | 6.3.1.2
Glutamine + 2-oxoglutarate + NADPH > 2 glutamate | Glutamate synthase (NADPH) | 1.4.1.13 | Nitrogen now enters amino acids`,
    'A shortage of fixed nitrogen', 'Ammonia and oxygen',
    'Rotating crops with beans feeds the soil. Industry does the same reaction (Haber–Bosch) at high heat and pressure, using about 1 to 2% of the world’s energy.',
    'ncycle transamination', '',
    [['Why do farmers rotate crops with beans?', ['Bacteria in their roots fix nitrogen into the soil', 'Beans repel rain', 'Beans make iron', 'Beans need no water'], 0, 'The nodules hold rhizobia, protected from oxygen by a plant hemoglobin.']]);

  P('ncycle', 'micro', 'pm', '00910', 'Nitrification, denitrification and nitrate use', 'Soil, water and wastewater; nitrate use also in plants',
    'Moves nitrogen between ammonia, nitrate and gas. Some bacteria live on the energy.',
    'NH₃ → NO₂⁻ → NO₃⁻ (nitrification); NO₃⁻ → NO₂⁻ → NO → N₂O → N₂ (denitrification)', `
Ammonia + O₂ > Hydroxylamine | Ammonia monooxygenase | 1.14.99.39 | | key
Nitrite > Nitrate | Nitrite oxidoreductase (a nitrate reductase working in reverse) | 1.7.5.1 | Completes nitrification
Nitrate > Nitrite | Nitrate reductase (NADH) | 1.7.1.1 | In plants
Nitrite > Nitric oxide | Nitrite reductase (NO-forming) | 1.7.2.1
Nitrous oxide > N₂ | Nitrous-oxide reductase | 1.7.2.4 | A copper enzyme; without it, a greenhouse gas escapes`,
    'Ammonia with oxygen (nitrification); nitrate without oxygen (denitrification)', 'Oxygen stops denitrification',
    'Extra fertiliser feeds these bacteria, which release nitrous oxide, a strong greenhouse gas. Bacteria in your mouth turn nitrate from beets into nitrite, which can become nitric oxide.',
    'nfix arginine', '',
    [['Which greenhouse gas can this pathway release?', ['Nitrous oxide', 'Methane', 'Ozone', 'Helium'], 0, 'It escapes when the last step is incomplete.']]);

  P('sulfur', 'micro', 'hpm', '00920', 'Sulfur metabolism', 'Plants, bacteria and archaea; people only activate sulfate',
    'Plants and microbes turn sulfate into sulfide and then cysteine. Other microbes breathe sulfate instead of oxygen.',
    'SO₄²⁻ → APS → SO₃²⁻ → S²⁻ → cysteine', `
Sulfate + ATP > APS | Sulfate adenylyltransferase | 2.7.7.4 | Activates sulfate; people have it too | key
APS + ATP > PAPS | Adenylyl-sulfate kinase | 2.7.1.25 | The sulfate donor for cartilage and detox
Sulfite > Sulfide | Assimilatory sulfite reductase (ferredoxin) | 1.8.7.1 | In plants
Sulfide + O-acetylserine > Cysteine | Cysteine synthase | 2.5.1.47
Sulfite > Sulfate | Sulfite oxidase | 1.8.3.1 | In people; a molybdenum enzyme`,
    'Demand for cysteine', 'Cysteine and sulfide',
    'The rotten-egg smell of marshes is hydrogen sulfide from sulfate-breathing bacteria.',
    'gag methionine glutathione', '',
    [['What makes the rotten-egg smell of a marsh?', ['Hydrogen sulfide from bacteria', 'Ammonia', 'Oxygen', 'Carbon dioxide'], 0, 'Without oxygen, some bacteria breathe sulfate and give off sulfide.']]);

  P('methane', 'micro', 'm', '00680', 'Methane: making it and eating it', 'Archaea in wetlands, cows and guts; methane-eating bacteria',
    'Some archaea live by making methane. Other microbes eat it before it reaches the air.',
    'CO₂ + 4 H₂ → CH₄ + 2 H₂O (making); CH₄ + 2 O₂ → CO₂ + 2 H₂O (eating)', `
CO₂ + reduced ferredoxin > Formylmethanofuran | Formylmethanofuran dehydrogenase | 1.2.7.12 | The first step from CO₂
Methyl-coenzyme M + coenzyme B > Methane | Coenzyme-B sulfoethylthiotransferase (methyl-CoM reductase) | 2.8.4.1 | A nickel enzyme that makes nearly all biological methane | key
Methane + O₂ > Methanol | Methane monooxygenase (soluble) | 1.14.13.25 | The first step of eating it
Methanol > Formaldehyde | Methanol dehydrogenase (cytochrome c) | 1.1.2.7`,
    'Hydrogen, acetate and no oxygen', 'Oxygen stops methane-making',
    'Methane from cattle, rice fields and wetlands warms the climate. In breath tests, methane shows that these archaea live in the gut.',
    'acetogenesis ferment', '',
    [['Which living things make methane?', ['Archaea', 'Plants', 'Yeasts', 'Viruses'], 0, 'The cow does not make it. The archaea in its rumen do.']]);

  P('acetogenesis', 'micro', 'm', '00720', 'Other ways to fix carbon', 'Bacteria and archaea in vents, sediments and guts',
    'Life has at least six other ways besides the Calvin cycle to build carbon from CO₂. The Wood–Ljungdahl route may be the oldest.',
    'Wood–Ljungdahl: 2 CO₂ + 4 H₂ + CoA → acetyl-CoA + 3 H₂O', `
CO₂ > CO | Carbon-monoxide dehydrogenase (ferredoxin) | 1.2.7.4 | A nickel-iron enzyme
CO + methyl group + CoA > Acetyl-CoA | CO-methylating acetyl-CoA synthase | 2.3.1.169 | Wood–Ljungdahl | key
Citrate + ATP + CoA > Acetyl-CoA + oxaloacetate | ATP citrate synthase | 2.3.3.8 | Reverse citric acid cycle
Acetyl-CoA + CO₂ > Pyruvate | Pyruvate synthase | 1.2.7.1 | Reverse of burning pyruvate
Acetyl-CoA + HCO₃⁻ > Malonyl-CoA | Acetyl-CoA carboxylase | 6.4.1.2 | 3-hydroxypropionate cycle`,
    'Hydrogen and no oxygen', 'Oxygen, which destroys several of these enzymes',
    'These routes feed whole ecosystems at deep-sea vents without any sunlight, and industry uses them to turn waste gas into fuel.',
    'calvin tca methane', '',
    [['Can life build itself from CO₂ without sunlight?', ['Yes, using chemical energy such as hydrogen', 'No, never', 'Only in animals', 'Only in deserts'], 0, 'Microbes at deep-sea vents do it, and animals there live on them.']]);

  P('bcaasynth', 'micro', 'pm', '00290 00660', 'Making leucine, isoleucine and valine', 'Plastids; bacteria and fungi',
    'Builds the branched-chain amino acids that people must get from food.',
    '2 pyruvate → → valine; plus acetyl-CoA → leucine', `
2 pyruvate > 2-acetolactate + CO₂ | Acetolactate synthase | 2.2.1.6 | Target of several weedkillers | key
2-acetolactate + NADPH > 2,3-dihydroxyisovalerate | Ketol-acid reductoisomerase (NADP⁺) | 1.1.1.86
2,3-dihydroxyisovalerate > 2-ketoisovalerate | Dihydroxy-acid dehydratase | 4.2.1.9
2-ketoisovalerate + acetyl-CoA > 2-isopropylmalate | 2-isopropylmalate synthase | 2.3.3.13 | To leucine
Threonine > 2-oxobutanoate + NH₃ | Threonine ammonia-lyase | 4.3.1.19 | To isoleucine`,
    'Demand for protein', 'The finished amino acids',
    'Because animals lack it, blockers of this pathway kill weeds with low toxicity to people.',
    'bcaa aspfamily', '',
    [['People get leucine from…', ['Food', 'Sunlight', 'Their own liver', 'Water'], 0, 'Only plants, fungi and bacteria can build it.']]);

  P('aspfamily', 'micro', 'pm', '00300 00260 00270', 'Making lysine, threonine and methionine', 'Plastids and bacteria',
    'One starting point, aspartate, gives three amino acids that are essential for people.',
    'Aspartate → aspartate semialdehyde → lysine, threonine and methionine', `
Aspartate + ATP > Aspartyl phosphate | Aspartate kinase | 2.7.2.4 | | key
Aspartyl phosphate + NADPH > Aspartate semialdehyde | Aspartate-semialdehyde dehydrogenase | 1.2.1.11
Aspartate semialdehyde + pyruvate > Dihydrodipicolinate precursor | 4-hydroxy-tetrahydrodipicolinate synthase | 4.3.3.7 | To lysine | key
meso-diaminopimelate > Lysine + CO₂ | Diaminopimelate decarboxylase | 4.1.1.20
Aspartate semialdehyde + NADPH > Homoserine | Homoserine dehydrogenase | 1.1.1.3 | To threonine and methionine`,
    'Demand for protein', 'Lysine and threonine',
    'Industry grows bacteria tuned for this pathway to make lysine for animal feed, millions of tonnes a year.',
    'bcaasynth peptidoglycan lysine methionine', '',
    [['Lysine, threonine and methionine all start from which amino acid?', ['Aspartate', 'Glycine', 'Tyrosine', 'Proline'], 0, 'They are called the aspartate family.']]);

  P('hisynth', 'micro', 'pm', '00340', 'Making histidine', 'Plastids, bacteria and fungi',
    'A ten-reaction route that borrows its ring atoms from ATP itself.',
    'PRPP + ATP + glutamine → → histidine', `
PRPP + ATP > Phosphoribosyl-ATP | ATP phosphoribosyltransferase | 2.4.2.17 | | key
Imidazole glycerol phosphate > Imidazole acetol phosphate | Imidazoleglycerol-phosphate dehydratase | 4.2.1.19
Histidinol phosphate > Histidinol | Histidinol-phosphatase | 3.1.3.15
Histidinol + 2 NAD⁺ > Histidine | Histidinol dehydrogenase | 1.1.1.23`,
    'Demand for protein', 'Histidine',
    'In bacteria these genes sit side by side and switch on together, one of the first such groups (operons) to be studied.',
    'histidine nucsynth', '',
    [['Which molecule donates part of histidine’s ring?', ['ATP', 'Cholesterol', 'Urea', 'Heme'], 0, 'It is an unusual use of ATP: as building material, not as energy.']]);

  P('peptidoglycan', 'micro', 'm', '00550 00552', 'Bacterial cell wall', 'Bacterial cytosol and membrane',
    'Builds the mesh that stops bacteria from bursting. People have nothing like it, so it is the target of penicillin and many other antibiotics.',
    'UDP-GlcNAc + phosphoenolpyruvate + amino acids → cross-linked wall', `
UDP-GlcNAc + phosphoenolpyruvate > UDP-GlcNAc-enolpyruvate | UDP-N-acetylglucosamine 1-carboxyvinyltransferase (MurA) | 2.5.1.7 | Blocked by fosfomycin | key
2 D-alanine + ATP > D-alanyl-D-alanine | D-alanine–D-alanine ligase | 6.3.2.4
Lipid II > Longer sugar strand | Peptidoglycan glycosyltransferase | 2.4.99.28
Neighbouring strands > Cross-linked wall | Serine-type D-Ala-D-Ala carboxypeptidase (penicillin-binding protein) | 3.4.16.4 | Blocked by penicillin; vancomycin hides its target | key`,
    'Growth and division', 'Antibiotics',
    'MRSA carries a changed cross-linking enzyme that penicillins cannot block. Antibiotics do nothing against viruses, which have no wall.',
    'hexosamine aspfamily antibiotic', '',
    [['Why does penicillin not harm human cells?', ['We have no peptidoglycan wall', 'We digest it first', 'Our cells are bigger', 'It only works in soil'], 0, 'Its target enzyme does not exist in our cells.']]);

  P('lps', 'micro', 'm', '00540', 'Lipopolysaccharide (endotoxin)', 'Outer membrane of Gram-negative bacteria',
    'Builds the outer coat of bacteria such as E. coli. Your immune system reads it as an alarm.',
    'UDP-GlcNAc + fatty acids + Kdo → lipid A → lipopolysaccharide', `
UDP-GlcNAc + acyl carrier > Acyl-UDP-GlcNAc | Acyl-[acyl-carrier-protein]–UDP-N-acetylglucosamine O-acyltransferase (LpxA) | 2.3.1.129
Acyl-UDP-GlcNAc > Deacetylated product | UDP-3-O-acyl-N-acetylglucosamine deacetylase (LpxC) | 3.5.1.108 | The committed step | key
Disaccharide + ATP > Lipid IVA | Tetraacyldisaccharide 4′-kinase | 2.7.1.130
Lipid IVA + Kdo > Kdo-lipid IVA | Lipid IVA 3-deoxy-D-manno-octulosonic acid transferase | 2.4.99.12`,
    'Bacterial growth', 'A protease that removes LpxC when there is enough',
    'In sepsis, lipopolysaccharide in the blood can set off a dangerous whole-body reaction. Sepsis is an emergency.',
    'peptidoglycan hexosamine', 'crp',
    [['Which part of lipopolysaccharide triggers the immune alarm?', ['Lipid A', 'Water', 'Glycogen', 'DNA'], 0, 'The receptor TLR4 on immune cells recognises it.']]);

  P('antibiotic', 'micro', 'pm', '00311 00998 01054 00522', 'Penicillin and other natural medicines', 'Fungi and soil bacteria',
    'Large enzymes join amino acids or small acids like an assembly line, giving penicillin, erythromycin and many cancer medicines.',
    'Aminoadipate + cysteine + valine → isopenicillin N → penicillin', `
Aminoadipate + cysteine + valine > ACV tripeptide | N-(5-amino-5-carboxypentanoyl)-L-cysteinyl-D-valine synthase | 6.3.2.26 | An assembly-line enzyme | key
ACV + O₂ > Isopenicillin N | Isopenicillin-N synthase | 1.21.3.1 | Closes both rings at once
Isopenicillin N + phenylacetyl-CoA > Penicillin G | Isopenicillin-N N-acyltransferase | 2.3.1.164
Propionyl-CoA + 6 methylmalonyl-CoA > 6-deoxyerythronolide B | 6-deoxyerythronolide-B synthase | 2.3.1.94 | A polyketide line, towards erythromycin`,
    'Crowding and shortage of food', 'Easy sugar, such as glucose',
    'About two-thirds of antibiotics in use come from natural products or are based on them. Bacteria fight back with enzymes that cut the penicillin ring.',
    'peptidoglycan fasynth', '',
    [['What kind of enzyme builds the penicillin backbone?', ['An assembly-line peptide synthase', 'A ribosome', 'Hemoglobin', 'Amylase'], 0, 'It joins three amino acids without a ribosome or messenger RNA.']]);

  P('aromatic', 'micro', 'm', '00362 00623 00622 00624 00626', 'Breaking down pollutants', 'Soil and water bacteria',
    'Opens the tough rings in oil, solvents and lignin, so bacteria can eat them. This is how oil spills are cleaned by nature.',
    'Benzoate → catechol → ring opened → acetyl-CoA + succinyl-CoA', `
Toluene + O₂ > Toluene cis-dihydrodiol | Toluene dioxygenase | 1.14.12.11
Benzoate + O₂ > Benzoate dihydrodiol | Benzoate 1,2-dioxygenase | 1.14.12.10
Catechol + O₂ > cis,cis-muconate | Catechol 1,2-dioxygenase | 1.13.11.1 | Opens the ring | key
Catechol + O₂ > 2-hydroxymuconate semialdehyde | Catechol 2,3-dioxygenase | 1.13.11.2 | Opens it at another place`,
    'The pollutant itself switches the genes on', 'Easier food nearby',
    'Bioremediation adds air and nutrients to help these bacteria. Heavily chlorinated chemicals resist them and last for decades.',
    'tca shikimate', '',
    [['What is the hardest part of eating an oil molecule like benzene?', ['Opening its ring', 'Finding water', 'Making DNA', 'Moving it'], 0, 'The ring is very stable. Dioxygenases use oxygen to split it.']]);

  /* ═══ every other KEGG metabolic map, in one line: [number, name, what it does, the taught pathway it sits nearest (or '')] ═══ */
  const MORE = [
    ['00073', 'Cutin, suberine and wax biosynthesis', 'Makes the waxy skin that keeps leaves from drying out.', 'elongation'],
    ['00074', 'Mycolic acid biosynthesis', 'Makes the very long waxy fats around the tuberculosis bacterium; isoniazid blocks it.', 'fasynth'],
    ['00232', 'Caffeine metabolism', '', 'caffeine'],
    ['00253', 'Tetracycline biosynthesis', 'Soil bacteria make the four-ring tetracycline antibiotics.', 'antibiotic'],
    ['00254', 'Aflatoxin biosynthesis', 'Moulds on nuts and grain make aflatoxin, a strong liver carcinogen.', 'antibiotic'],
    ['00261', 'Monobactam biosynthesis', 'Bacteria make single-ring relatives of penicillin.', 'antibiotic'],
    ['00331', 'Clavulanic acid biosynthesis', 'Makes the partner that protects amoxicillin from bacterial enzymes.', 'antibiotic'],
    ['00332', 'Carbapenem biosynthesis', 'Makes carbapenems, antibiotics kept for hard-to-treat infections.', 'antibiotic'],
    ['00333', 'Prodigiosin biosynthesis', 'Makes the blood-red pigment of Serratia bacteria.', 'antibiotic'],
    ['00361', 'Chlorocyclohexane and chlorobenzene degradation', 'Bacteria strip chlorine from old pesticides such as lindane.', 'aromatic'],
    ['00363', 'Bisphenol degradation', 'Bacteria break down BPA from plastics.', 'aromatic'],
    ['00364', 'Fluorobenzoate degradation', 'Bacteria break down fluorine-carrying ring compounds.', 'aromatic'],
    ['00365', 'Furfural degradation', 'Microbes clear furfural, which forms when plant sugars are heated.', 'aromatic'],
    ['00401', 'Novobiocin biosynthesis', 'Makes an antibiotic that blocks a DNA-winding enzyme.', 'antibiotic'],
    ['00402', 'Benzoxazinoid biosynthesis', 'Maize, wheat and rye make these against insects.', 'shikimate'],
    ['00403', 'Indole diterpene alkaloid biosynthesis', 'Fungi make nerve toxins that cause staggers in grazing animals.', 'mep'],
    ['00404', 'Staurosporine biosynthesis', 'Makes a molecule that inspired kinase-blocking cancer medicines.', 'tryptophan'],
    ['00405', 'Phenazine biosynthesis', 'Pseudomonas makes coloured electron carriers that help it invade.', 'shikimate'],
    ['00430', 'Taurine and hypotaurine metabolism', 'Makes taurine from cysteine. It tags bile acids and is plentiful in heart, muscle and retina.', 'bile'],
    ['00440', 'Phosphonate and phosphinate metabolism', 'Handles molecules with a carbon-phosphorus bond, a phosphorus source for ocean microbes.', ''],
    ['00450', 'Selenocompound metabolism', 'Turns dietary selenium into selenocysteine, the 21st amino acid, for thyroid and antioxidant enzymes.', 'glutathione'],
    ['00460', 'Cyanoamino acid metabolism', 'Cassava and bitter almonds store cyanide in sugar-linked form. Correct preparation removes it.', ''],
    ['00470', 'D-Amino acid metabolism', 'Mirror-image amino acids: D-alanine in bacterial walls, D-serine as a brain signal.', 'peptidoglycan'],
    ['00511', 'Other glycan degradation', 'Lysosomes take sugar trees apart. Missing enzymes cause storage diseases.', 'nglycan'],
    ['00512', 'Mucin type O-glycan biosynthesis', 'Adds the sugars that make mucus slippery.', 'nglycan'],
    ['00514', 'Other types of O-glycan biosynthesis', 'Adds single sugars to proteins such as Notch, which steer development.', 'nglycan'],
    ['00515', 'Mannose type O-glycan biosynthesis', 'Links muscle fibres to their surroundings. Faults cause some muscular dystrophies.', 'nglycan'],
    ['00521', 'Streptomycin biosynthesis', 'Makes the first antibiotic that worked against tuberculosis.', 'antibiotic'],
    ['00523', 'Polyketide sugar unit biosynthesis', 'Makes the unusual sugars that switch on antibiotics such as erythromycin.', 'antibiotic'],
    ['00524', 'Neomycin, kanamycin and gentamicin biosynthesis', 'Makes the aminoglycoside antibiotics.', 'antibiotic'],
    ['00525', 'Acarbose and validamycin biosynthesis', 'Bacteria make acarbose, which slows starch digestion and is used in diabetes.', 'starch'],
    ['00541', 'Biosynthesis of various nucleotide sugars', 'Makes the activated sugars for bacterial coats.', 'hexosamine'],
    ['00542', 'O-Antigen repeat unit structures', 'The outer sugar pattern that gives E. coli types names such as O157.', 'lps'],
    ['00543', 'Exopolysaccharide biosynthesis', 'Makes the slime that holds biofilms together, including dental plaque.', 'lps'],
    ['00562', 'Inositol phosphate metabolism', 'Makes signals that release calcium in cells, and phytate, the phosphorus store of seeds.', 'phospholipid'],
    ['00563', 'GPI-anchor biosynthesis', 'Makes the fat-and-sugar anchors that hold many proteins to the cell surface.', 'nglycan'],
    ['00566', 'Sulfoquinovose metabolism', 'Breaks down the sulfur sugar found in every green leaf.', 'sulfur'],
    ['00571', 'Lipoarabinomannan biosynthesis', 'Makes a coat molecule that helps tuberculosis hide in immune cells.', 'lps'],
    ['00572', 'Arabinogalactan biosynthesis (Mycobacterium)', 'Makes the middle layer of the tuberculosis cell wall; ethambutol blocks it.', 'peptidoglycan'],
    ['00621', 'Dioxin degradation', 'A few bacteria can slowly break down dioxins.', 'aromatic'],
    ['00625', 'Chloroalkane and chloroalkene degradation', 'Bacteria strip chlorine from dry-cleaning and degreasing solvents.', 'aromatic'],
    ['00627', 'Aminobenzoate degradation', 'Bacteria break down nitrogen-carrying ring compounds and some dyes.', 'aromatic'],
    ['00633', 'Nitrotoluene degradation', 'Microbes break down TNT at old weapons sites.', 'aromatic'],
    ['00642', 'Ethylbenzene degradation', 'Bacteria eat this part of petrol, with or without oxygen.', 'aromatic'],
    ['00643', 'Styrene degradation', 'Bacteria and fungi eat the building block of polystyrene.', 'aromatic'],
    ['00791', 'Atrazine degradation', 'Soil bacteria evolved within decades to eat this weedkiller.', 'aromatic'],
    ['00901', 'Indole alkaloid biosynthesis', 'Plants make vincristine-type cancer medicines and others from tryptophan.', 'tryptophan'],
    ['00903', 'Limonene degradation', 'Microbes eat the scent of citrus peel.', 'mep'],
    ['00905', 'Brassinosteroid biosynthesis', 'Makes the plant’s own steroid growth hormones.', 'cholesterol'],
    ['00907', 'Pinene, camphor and geraniol degradation', 'Microbes eat pine and camphor scents.', 'mep'],
    ['00908', 'Zeatin biosynthesis', 'Makes cytokinins, the plant hormones that keep leaves young.', 'mep'],
    ['00930', 'Caprolactam degradation', 'Bacteria eat the building block of nylon.', 'aromatic'],
    ['00946', 'Degradation of flavonoids', 'Gut bacteria turn plant polyphenols into the forms that reach your blood.', 'phenylprop'],
    ['00950', 'Isoquinoline alkaloid biosynthesis', 'The opium poppy makes morphine and codeine from tyrosine.', 'phetyr'],
    ['00960', 'Tropane, piperidine and pyridine alkaloid biosynthesis', 'Plants make atropine, cocaine and nicotine.', 'arginine'],
    ['00965', 'Betalain biosynthesis', 'Makes the red of beets.', 'phetyr'],
    ['00966', 'Glucosinolate metabolism', 'Makes the bite of mustard and broccoli. Chopping releases sulforaphane.', 'methionine'],
    ['00970', 'Aminoacyl-tRNA biosynthesis', 'Loads each amino acid onto its carrier for protein building: where metabolism meets the genetic code.', ''],
    ['00975', 'Biosynthesis of various siderophores', 'Bacteria make iron-grabbing molecules to steal iron from us.', 'heme'],
    ['00981', 'Insect hormone biosynthesis', 'Makes the hormones that time moulting and adulthood in insects.', 'cholesterol'],
    ['00984', 'Steroid degradation', 'Bacteria eat cholesterol. Tuberculosis does it inside our cells.', 'cholesterol'],
    ['00996', 'Biosynthesis of various alkaloids', 'A group of smaller alkaloid routes in plants and fungi.', 'phetyr'],
    ['00997', 'Biosynthesis of various other secondary metabolites', 'A group of smaller routes to defensive and signalling molecules.', 'antibiotic'],
    ['00999', 'Biosynthesis of various plant secondary metabolites', 'A group of smaller plant routes, many with useful drugs or flavours.', 'phenylprop'],
    ['01051', 'Biosynthesis of ansamycins', 'Makes rifamycins, the parents of the tuberculosis medicine rifampicin.', 'antibiotic'],
    ['01052', 'Type I polyketide structures', 'Structures made by large assembly-line enzymes, including erythromycin.', 'antibiotic'],
    ['01053', 'Biosynthesis of siderophore group nonribosomal peptides', 'Assembly lines for iron-grabbing peptides.', 'heme'],
    ['01055', 'Biosynthesis of vancomycin group antibiotics', 'Makes vancomycin, used against resistant infections.', 'antibiotic'],
    ['01056', 'Biosynthesis of type II polyketide backbone', 'Makes the ringed backbones behind several antibiotics.', 'antibiotic'],
    ['01057', 'Biosynthesis of type II polyketide products', 'Finishes those backbones into products such as the cancer medicine doxorubicin.', 'antibiotic'],
    ['01059', 'Biosynthesis of enediyne antibiotics', 'Makes some of the most potent DNA-cutting molecules known.', 'antibiotic']
  ].filter((x) => x[2]);

  /* the crossroads: [molecule, what it is, pathways that make it, pathways that use it] */
  const HUBS = [
    ['Glucose 6-phosphate', 'The first form of glucose inside a cell. Four roads leave from here.', 'glycogenolysis gluconeogenesis', 'glycolysis glycogenesis ppp'],
    ['Pyruvate', 'The end of glycolysis and the fork between using oxygen or not.', 'glycolysis ed c4', 'pdh lactate gluconeogenesis ferment'],
    ['Acetyl-CoA', 'The meeting point of sugar, fat and protein.', 'pdh betaox ketolysis bcaa', 'tca fasynth ketogenesis cholesterol'],
    ['Oxaloacetate', 'Keeps the citric acid cycle turning and starts new glucose.', 'tca gluconeogenesis', 'tca gluconeogenesis transamination'],
    ['2-oxoglutarate and glutamate', 'The exchange desk for nitrogen.', 'tca transamination', 'transamination gaba glutathione arginine'],
    ['NADPH', 'Power for building and for defence.', 'ppp light', 'fasynth cholesterol glutathione dntp'],
    ['PRPP', 'Activated ribose, the start of DNA and RNA letters.', 'nucsynth', 'nucsynth uricacid pyrimidine nad hisynth'],
    ['SAM', 'The methyl donor for more than 100 reactions.', 'methionine', 'creatine catechol phospholipid tryptophan'],
    ['Succinyl-CoA', 'Links odd-chain fats and some amino acids to heme.', 'tca propionate', 'heme ketolysis'],
    ['Chorismate', 'The plant and microbe branch point for ring-shaped molecules.', 'shikimate', 'shikimate folate']
  ];
  /* what runs when: [state, what is happening, on, off] */
  const STATES = [
    ['Just after a meal', 'Insulin is high. Sugar is burned and stored, and extra becomes fat.', 'glycolysis glycogenesis fasynth tagsynth cholesterol', 'lipolysis ketogenesis gluconeogenesis glycogenolysis'],
    ['Overnight', 'Insulin falls and glucagon rises. The liver feeds the brain from glycogen, then from new glucose.', 'glycogenolysis gluconeogenesis lipolysis betaox', 'glycogenesis fasynth'],
    ['Days without food', 'Fat supplies most energy, and ketones feed the brain and spare muscle.', 'lipolysis betaox ketogenesis ketolysis gluconeogenesis', 'glycolysis fasynth'],
    ['A 10-second sprint', 'Stored phosphocreatine and fast glycolysis. Oxygen plays a small part.', 'creatine glycogenolysis glycolysis lactate', 'fasynth'],
    ['An easy hour of exercise', 'Mitochondria do the work, burning fat and some carbohydrate.', 'betaox tca oxphos lipolysis pdh', 'fasynth glycogenesis'],
    ['Recovery with carbohydrate and protein', 'Muscle refills glycogen and builds protein.', 'glycogenesis nucsynth serine', 'glycogenolysis'],
    ['Growth and wound healing', 'Cells copy DNA and build membranes and collagen.', 'ppp nucsynth pyrimidine dntp folate phospholipid arginine', '']
  ];
  const SOURCES = [
    ['KEGG PATHWAY', 'https://www.kegg.jp/kegg/pathway.html', 'The reference maps this page is organised by. Each pathway links to its map.'],
    ['ExPASy ENZYME', 'https://enzyme.expasy.org/', 'The enzyme names and EC numbers, from the SIB Swiss Institute of Bioinformatics.'],
    ['Reactome', 'https://reactome.org/', 'Free, peer-reviewed human pathways with their literature.'],
    ['Zell-Atlas, med.nexframe', 'https://med.nexframe.de/apps/zelle', 'The “See it in 3D” links: enzyme models you can turn, made from published structures by Viktor Bossert. The pages are in German.'],
    ['OpenStax Biology 2e', 'https://openstax.org/details/books/biology-2e', 'A free textbook for metabolism and photosynthesis.'],
    ['StatPearls, NCBI Bookshelf', 'https://www.ncbi.nlm.nih.gov/books/NBK430685/', 'Free clinical chapters on biochemistry and inherited disorders.'],
    ['MedlinePlus Genetics', 'https://medlineplus.gov/genetics/condition/', 'Plain-language pages on inherited conditions, from the US National Library of Medicine.']
  ];
  /* 3D enzyme models in the Zell-Atlas by med.nexframe (Viktor Bossert), by EC number. Links only: its content may not be
     copied without written permission. Human or animal enzymes, so they are shown only in lessons that include people. */
  const MODELS = { '2.7.1.1': 'hexokinase', '2.7.1.11': 'pfk', '4.1.2.13': 'aldolase', '1.2.1.12': 'gapdh', '2.7.2.3': 'pgk', '4.2.1.11': 'enolase', '2.7.1.40': 'pkm2', '1.1.1.27': 'ldh',
    '2.3.1.12': 'pdh-core', '2.3.3.1': 'citrate-synthase', '4.2.1.3': 'aconitase', '1.1.1.37': 'mdh2', '7.1.1.2': 'complex1', '1.3.5.1': 'complex2', '7.1.1.8': 'complex3', '7.1.1.9': 'complex4',
    '7.1.2.2': 'atp-synthase', '2.7.3.2': 'creatine-kinase', '1.11.1.6': 'catalase', '2.4.99.18': 'ost' };
  const MODEL_URL = 'https://med.nexframe.de/apps/zelle/3d/';
  OS.pathdata = { MODELS, MODEL_URL, GROUPS, PATHWAYS: D, MORE, HUBS, STATES, SOURCES };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — METABOLIC PATHWAYS: how life moves energy and matter, in people, plants and microbes ═══
   Pathways    · every taught pathway (js/pathdata.js): where it runs, why it matters, each step with its enzyme and EC number,
                 control points, what switches it on and off, what goes wrong, the member's own related labs, and a quiz
   Connections · the crossroad molecules, and which pathways run when (fed, fasting, sprinting, recovering)
   Every map   · every KEGG metabolic map, each either taught here or explained in one line, with a link to KEGG
   Sources     · the references; enzyme numbers are checked with tools/check-pathways.mjs
   Missed questions join Learn biology's spaced review (s.learn.cards, ids "pw:<pathway>:<n>"). Best scores: s.learn.paths.
   Education only: nothing here diagnoses or treats. */
(function () {
  'use strict';
  const { esc, icon, pill, dayKey, addDays } = OS;
  const { GROUPS, PATHWAYS, MORE, HUBS, STATES, SOURCES, MODELS, MODEL_URL } = OS.pathdata;
  const byId = Object.fromEntries(PATHWAYS.map((p) => [p.id, p])), PASS = 0.66;
  const TABS = [['all', 'Pathways'], ['links', 'How they connect'], ['maps', 'Every map'], ['src', 'Sources']];
  const LIFE = { h: 'People', p: 'Plants', m: 'Microbes' };
  const W = { tab: 'all', group: 'all', open: null, res: null, q: '' };
  const kegg = (n) => `https://www.kegg.jp/pathway/map${n}`;
  const ext = (href, label) => `<a href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(label)}<span class="sr"> (opens a new tab)</span></a>`;
  const model = (p, x) => (p.life.includes('h') && MODELS[x.ec] && !x.enzyme.includes('(cytosol)') ? ` · ${ext(MODEL_URL + MODELS[x.ec], 'See it in 3D (German)')}` : '');
  const best = (s, id) => { const x = s.learn && s.learn.paths && s.learn.paths[id]; return x ? x.best : null; };
  const done = (s) => PATHWAYS.filter((p) => best(s, p.id) >= PASS).length;
  const short = (e) => e.replace(/\s*\([^()]*\)\s*$/, '');

  /* ── quizzes: the written question, then two made from the steps, always in the same order for a pathway ── */
  const hash = (t) => { let h = 7; for (const c of t) h = (h * 31 + c.codePointAt(0)) >>> 0; return h; };
  function options(right, pool, seed) {
    const wrong = []; for (let i = 0; wrong.length < 3 && i < pool.length; i++) { const o = pool[(seed + i * 37) % pool.length]; if (o !== right && !wrong.includes(o)) wrong.push(o); }
    const at = seed % (wrong.length + 1), out = wrong.slice(); out.splice(at, 0, right); return [out, at];
  }
  function quiz(p) {
    const out = p.quiz.map(([q, o, a, why], i) => { const seed = hash(p.id + i), n = o.length, rot = seed % n, r = o.slice(rot).concat(o.slice(0, rot)); return [q, r, r.indexOf(o[a]), why]; });
    const mine = new Set(p.steps.map((x) => x.ec)), names = new Set(p.steps.map((x) => short(x.enzyme))), K = p.steps.find((x) => x.key && x.ec);
    const others = PATHWAYS.filter((x) => x.id !== p.id && x.group === p.group).concat(PATHWAYS.filter((x) => x.group !== p.group)).flatMap((x) => x.steps).filter((x) => x.ec && !mine.has(x.ec) && !names.has(short(x.enzyme)));
    if (K) { const [o, a] = options(short(K.enzyme), others.filter((x) => x.key).map((x) => short(x.enzyme)), hash(p.id + 'key')); out.push([`Which enzyme is a main control point of this pathway?`, o, a, `${short(K.enzyme)} controls the step from ${K.from} to ${K.to}.`]); }
    const S = p.steps.filter((x) => x.ec && x !== K), x = S[hash(p.id) % (S.length || 1)];
    if (x) { const say = (y) => `${y.from} → ${y.to}`, [o, a] = options(say(x), others.map(say), hash(p.id + 'step')); out.push([`Which step does ${short(x.enzyme)} carry out here?`, o, a, `${short(x.enzyme)}: ${say(x)}.`]); }
    return out;
  }
  // used by Learn biology's review tab
  function question(id) { const [, p, i] = id.split(':'); return byId[p] ? quiz(byId[p])[+i] || null : null; }

  /* ── the list ── */
  const text = (p) => [p.name, p.where, p.why, p.wrong, p.steps.map((x) => `${x.from} ${x.to} ${x.enzyme} ${x.ec}`).join(' ')].join(' ').toLowerCase();
  const card = (s, p) => { const b = best(s, p.id); return `<button class="le-unit pw-card" data-act="pw-open" data-p="${p.id}" data-find="${esc(text(p))}"><b>${esc(p.name)}</b><span class="muted small">${esc(p.where)}</span><span class="small pw-life">${[...p.life].map((l) => LIFE[l]).join(' · ')}</span>${b == null ? pill('muted', 'New') : b >= PASS ? pill('good', `Done · ${Math.round(b * 100)}%`) : pill('warn', `Best ${Math.round(b * 100)}%`)}</button>`; };
  function listTab(s) {
    const n = done(s), due = OS.learn ? OS.learn.dueCards(s).length : 0;
    const chips = [['all', 'All']].concat(GROUPS).map(([k, l]) => `<button aria-pressed="${W.group === k}" data-act="pw-grp" data-g="${k}">${esc(l)}</button>`).join('');
    return `<section class="card le-sum"><div class="le-prog"><b class="num">${n}<small>/${PATHWAYS.length}</small></b><span>pathways learned</span></div>
        <div class="le-bar" role="progressbar" aria-valuemin="0" aria-valuemax="${PATHWAYS.length}" aria-valuenow="${n}" aria-label="Pathways learned"><i style="width:${Math.round((n / PATHWAYS.length) * 100)}%"></i></div>
        <p class="small">${due ? `${due} question${due === 1 ? '' : 's'} to review today in <a href="#learn">Learn biology</a>.` : 'New to this? Start with glycolysis, then follow “Leads to” at the end of each lesson.'}</p></section>
      <label class="field pw-find"><span>Find a pathway, molecule, enzyme or condition</span><input type="search" id="pw-q" value="${esc(W.q)}" placeholder="For example: lactate, gout, vitamin B6" autocomplete="off"></label>
      <div class="seg kt-tabs" role="group" aria-label="Kind of pathway">${chips}</div>
      ${GROUPS.filter(([k]) => W.group === 'all' || W.group === k).map(([k, l]) => `<section class="pw-group"><h2>${esc(l)}</h2><div class="le-grid">${PATHWAYS.filter((p) => p.group === k).map((p) => card(s, p)).join('')}</div></section>`).join('')}
      <p class="small" id="pw-none" role="status" hidden>Nothing matches. Try another word, or look in <button class="link" data-act="pw-tab" data-t="maps">Every map</button>.</p>`;
  }

  /* ── one pathway ── */
  function labs(s, p) {
    const xs = p.labs.map((id) => s.markers.find((m) => m.id === id)).filter((m) => m && OS.hasValue(m));
    if (!xs.length || !OS.views.biology) return '';
    return `<section class="card"><div class="card-h"><h2>Your related labs</h2></div><div class="chips">${xs.map((m) => { const e = OS.markerEval(m); return `<a class="chip" href="#biology">${esc(m.name)}: ${esc(m.value)} ${esc(m.unit)} ${pill(e.status, e.label)}</a>`; }).join('')}</div>
      <p class="fine">These results touch this pathway. One result can’t show how a pathway is working, and this isn’t a diagnosis.</p></section>`;
  }
  const jump = (ids) => ids.filter((i) => byId[i]).map((i) => `<button class="chip-btn" data-act="pw-open" data-p="${i}">${esc(byId[i].name)}</button>`).join('');
  function lesson(s, p) {
    const qs = quiz(p), R = W.res && W.res.id === p.id ? W.res : null;
    return `<button class="link small le-back" data-act="pw-back">← All pathways</button>
      <section class="card"><div class="card-h"><h2>${icon('pathway', 20)} ${esc(p.name)}</h2><span class="muted small">${[...p.life].map((l) => LIFE[l]).join(' · ')}</span></div>
        <p>${esc(p.why)}</p>
        <dl class="rch-dl"><dt>Where</dt><dd>${esc(p.where)}</dd><dt>Overall</dt><dd class="pw-net">${esc(p.net)}</dd></dl></section>
      <section class="card"><div class="card-h"><h2>Step by step</h2><span class="muted small">${p.steps.length} steps shown</span></div>
        <ol class="pw-steps">${p.steps.map((x) => `<li class="${x.key ? 'key' : ''}"><div class="pw-rx"><b>${esc(x.from)}</b><span class="pw-ar" aria-label="becomes">→</span><b>${esc(x.to)}</b>${x.key ? pill('info', 'Control point') : ''}</div>
          <p class="small">${esc(x.enzyme)}${x.ec ? ` · ${ext(`https://enzyme.expasy.org/EC/${x.ec}`, `EC ${x.ec}`)}` : ''}${model(p, x)}</p>${x.note ? `<p class="small muted">${esc(x.note)}</p>` : ''}</li>`).join('')}</ol>
        <p class="fine">Some lessons show the main steps rather than all of them. Full map at KEGG: ${p.kegg.map((k) => ext(kegg(k), `map${k}`)).join(', ')}.</p></section>
      <section class="card"><div class="card-h"><h2>Control and what goes wrong</h2></div>
        <dl class="rch-dl"><dt>Turned up by</dt><dd>${esc(p.on)}</dd><dt>Turned down by</dt><dd>${esc(p.off)}</dd><dt>Why it matters</dt><dd>${esc(p.wrong)}</dd></dl>
        <p class="small"><b>Leads to</b></p><div class="rch-links">${jump(p.next)}</div></section>
      ${labs(s, p)}
      <section class="card le-quiz" id="pw-quiz"><div class="card-h"><h2>Check yourself</h2><span class="muted small">${qs.length} questions${R ? ` · ${R.right} of ${qs.length} right` : ''}</span></div>
        <form data-submit="pw-quiz" data-p="${p.id}">${qs.map((q, i) => { const pick = R ? R.picks[i] : null; return `<fieldset class="le-q ${R ? (pick === q[2] ? 'ok' : 'no') : ''}"><legend>${i + 1}. ${esc(q[0])}</legend>${q[1].map((o, j) => `<label class="le-o ${R && j === q[2] ? 'right' : ''}"><input type="radio" name="q${i}" value="${j}" ${pick === j ? 'checked' : ''} ${R ? 'disabled' : ''} required> ${esc(o)}</label>`).join('')}${R ? `<p class="small le-why">${pick === q[2] ? '✓' : '✗'} ${esc(q[3])}</p>` : ''}</fieldset>`; }).join('')}
          <div class="row">${R ? `<button type="button" class="btn ghost" data-act="pw-retry">Try again</button>${next(p) ? `<button type="button" class="btn" data-act="pw-open" data-p="${next(p).id}">Next: ${esc(next(p).name)}</button>` : ''}` : '<button class="btn" type="submit">Check answers</button>'}</div></form>
        ${R && R.right < qs.length ? '<p class="fine">Missed questions come back tomorrow in Learn biology’s review.</p>' : ''}</section>`;
  }
  const next = (p) => PATHWAYS[PATHWAYS.indexOf(p) + 1] || null;

  /* ── connections, index, sources ── */
  const ids = (t) => t.split(' ').filter(Boolean);
  function linksTab() {
    return `<section class="card"><div class="card-h"><h2>What runs when</h2></div><p class="small">The body never runs everything at once. Hormones and energy use decide which pathways are busy.</p>
        <div class="pw-states">${STATES.map(([n, d, on, off]) => `<article><h3>${esc(n)}</h3><p class="small">${esc(d)}</p><p class="small muted">Busy</p><div class="rch-links">${jump(ids(on))}</div>${off ? `<p class="small muted">Quiet</p><div class="rch-links">${jump(ids(off))}</div>` : ''}</article>`).join('')}</div></section>
      <section class="card"><div class="card-h"><h2>The crossroads</h2></div><p class="small">A few molecules join most of metabolism together. Learn these ten and the map makes sense.</p>
        <div class="pw-states">${HUBS.map(([n, d, from, to]) => `<article><h3>${esc(n)}</h3><p class="small">${esc(d)}</p><p class="small muted">Comes from</p><div class="rch-links">${jump(ids(from))}</div><p class="small muted">Used by</p><div class="rch-links">${jump(ids(to))}</div></article>`).join('')}</div></section>`;
  }
  const taught = () => new Set(PATHWAYS.flatMap((p) => p.kegg));
  function mapsTab() {
    const T = [...taught()].sort();
    return `<section class="card"><div class="card-h"><h2>Every metabolic map</h2><span class="muted small">${T.length} taught here · ${MORE.length} in one line</span></div>
        <p class="small">KEGG, a reference used by biologists worldwide, sorts known metabolism into ${T.length + MORE.length} detailed maps. Each one is either part of a lesson above or explained here in one line. Living things still hold reactions nobody has mapped.</p></section>
      <section class="card"><div class="card-h"><h2>Taught step by step</h2></div><ul class="pw-maps">${T.map((k) => `<li><span class="num small">${ext(kegg(k), k)}</span><div class="rch-links">${jump(PATHWAYS.filter((p) => p.kegg.includes(k)).map((p) => p.id))}</div></li>`).join('')}</ul></section>
      <section class="card"><div class="card-h"><h2>In one line</h2></div><ul class="pw-maps">${MORE.map(([k, n, d, near]) => `<li><span class="num small">${ext(kegg(k), k)}</span><div><b>${esc(n)}</b><p class="small">${esc(d)}</p>${near ? `<p class="small muted">Closest lesson: <button class="link" data-act="pw-open" data-p="${near}">${esc(byId[near].name)}</button></p>` : ''}</div></li>`).join('')}</ul></section>`;
  }
  function srcTab() {
    return `<section class="card"><div class="card-h"><h2>Where this comes from</h2></div><ul class="pw-maps one">${SOURCES.map(([n, u, d]) => `<li><div><b>${ext(u, n)}</b><p class="small">${esc(d)}</p></div></li>`).join('')}</ul>
      <p class="small">Every enzyme number was checked against ExPASy ENZYME, and the list of maps against KEGG, on 25 December 2026. The explanations are Myo’s own words, written from standard biochemistry. They have not been reviewed by a biochemist or clinician yet.</p>
      <p class="fine">Myo isn’t affiliated with these sites and sends them nothing. This page is education. It doesn’t diagnose or treat, and medicines are named only to show which step they act on: questions about yours belong with your clinician or pharmacist.</p></section>`;
  }

  OS.register('pathways', {
    title: 'Metabolic pathways', icon: 'pathway',
    render(s) {
      const p = W.tab === 'all' && W.open && byId[W.open];
      const body = p ? lesson(s, p) : W.tab === 'links' ? linksTab() : W.tab === 'maps' ? mapsTab() : W.tab === 'src' ? srcTab() : listTab(s);
      return `${OS.ui.head('Body · Biochemistry', 'Metabolic pathways', `${PATHWAYS.length} lessons on how people, plants and microbes turn food, light and air into energy and living matter.`, OS.views.biochem ? `<a class="btn ghost" href="#biochem">${icon('biology', 16)} Your labs on pathways</a>` : '')}
        <div class="le bc fl pw"><div class="seg kt-tabs" role="tablist" aria-label="Metabolic pathways">${TABS.map(([k, l]) => `<button role="tab" aria-selected="${W.tab === k}" data-act="pw-tab" data-t="${k}">${esc(l)}</button>`).join('')}</div>${body}</div>`;
    },
    mount(root) {
      const q = root.querySelector('#pw-q'); if (!q) return;
      const run = () => {
        W.q = q.value; const words = q.value.toLowerCase().split(/\s+/).filter(Boolean); let n = 0;
        root.querySelectorAll('.pw-group').forEach((g) => { let k = 0; g.querySelectorAll('.pw-card').forEach((c) => { const on = words.every((w) => c.dataset.find.includes(w)); c.hidden = !on; if (on) k++; }); g.hidden = !k; n += k; });
        root.querySelector('#pw-none').hidden = n > 0;
      };
      q.addEventListener('input', run); if (W.q) run();
    }
  });
  const top = () => { const m = document.getElementById('main'); if (m) m.scrollTop = 0; window.scrollTo(0, 0); };
  OS.act('pw-tab', (el) => { W.tab = el.dataset.t; W.open = null; W.res = null; OS.render(); });
  OS.act('pw-grp', (el) => { W.group = el.dataset.g; OS.render(); });
  OS.act('pw-open', (el) => { if (!byId[el.dataset.p]) return; W.tab = 'all'; W.open = el.dataset.p; W.res = null; OS.render(); top(); });
  OS.act('pw-back', () => { W.open = null; W.res = null; OS.render(); top(); });
  OS.act('pw-retry', () => { W.res = null; OS.render(); });
  OS.act('pw-quiz', (f) => {
    const p = byId[f.dataset.p]; if (!p) return;
    const qs = quiz(p), picks = qs.map((_, i) => { const el = f.querySelector(`input[name="q${i}"]:checked`); return el ? +el.value : -1; });
    if (picks.some((x) => x < 0)) { OS.toast('Answer every question first'); return; }
    const right = picks.filter((x, i) => x === qs[i][2]).length, score = right / qs.length;
    W.res = { id: p.id, picks, right };
    OS.update((s) => {
      const L = s.learn = s.learn || {}; L.units = L.units || {}; L.cards = L.cards || {}; L.paths = L.paths || {};
      const was = L.paths[p.id]; L.paths[p.id] = { best: Math.max(score, was ? was.best : 0), at: dayKey(new Date()), n: (was ? was.n : 0) + 1 };
      qs.forEach((q, i) => { if (picks[i] !== q[2]) L.cards[`pw:${p.id}:${i}`] = { box: 1, due: dayKey(addDays(new Date(), 1)) }; });
    }, { keepSample: true });
  });

  OS.pathways = {
    PATHWAYS, byId, quiz, question,
    open(id) { W.tab = 'all'; W.open = byId[id] ? id : null; W.res = null; OS.go('pathways'); },
    status(s) { const n = done(s); return n ? [`${n} of ${PATHWAYS.length} pathways learned`, 'good'] : [`${PATHWAYS.length} lessons`, 'muted']; }
  };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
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
      <div class="tlv-log" aria-live="polite">${L.length ? L.map((m) => `<p class="${m.who}">${esc(m.t)}</p>${m.who === 'twin' && (m.go || m.ai) ? `<div class="tlv-acts">${m.go ? `<a class="btn ghost sm" href="#${m.go}">${esc(m.label || `Open ${OS.views[m.go].title}`)}</a>` : ''}${m.ai && has('coach') ? `<button type="button" class="btn ghost sm" data-tlv="ai" data-q="${esc(m.ai)}">Ask Coach</button>` : ''}</div>` : ''}`).join('') : `<p class="twin">${esc(firstLine())}</p>`}</div>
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
        <section class="card"><div class="card-h"><h2>Your assistant on every page</h2></div><p class="small">The small twin in the corner takes tasks, plans your day, reads your signals and explains the page you’re on. It works out requests on this device. Nothing you say is stored, and a question goes to Myo AI only if you tap Ask Coach.</p>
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
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — NERVOUS SYSTEM OVERLAY: a research layer that stays with you through any activity ═══
   Overlay    · a small panel on every page while a session runs. A nervous system lights up only where a sensor is
                reading it: brain (EEG headset through OS.neural, js/bci.js), the nerve supply to the heart (beat-to-beat
                timing from a chest strap, js/strap.js), and movement (this phone's motion sensors), plus a reaction
                check, effort ratings and marks. Three phases: baseline, activity, recovery
   Sessions   · one row a second, reviewed as a timeline, saved only when the member saves it, exported as CSV or JSON
   Adaptation · each measure over weeks, for the nervous system and every other system Myo has numbers for: is a change
                bigger than the usual wobble (typical error), and do two measures move together (Spearman, shuffled)
   Study      · a self-experiment set before it starts: two conditions in random order within pairs, one main outcome,
                the result hidden until every session is in, then an exact paired randomisation test
   Methods    · what each number is, what it can't show, sources, and the rules for studying other people
   Most of the nervous system can't be measured from outside, and the overlay says which parts have no sensor.
   Numbers only: never good or bad colours, never an alarm, no diagnosis (r0c). Myo never stimulates anything.
   Privacy: saved sessions stay on this device (localStorage "myo-cnslab"), are in "Download my data" and go with
   "Delete my data". Raw EEG is never stored here. Myo AI gets none of it. */
(function () {
  'use strict';
  const { esc, icon, pill, dayKey, clamp, uid } = OS;
  const KEY = 'myo-cnslab';
  const blank = () => ({ sessions: [], study: null, past: [], code: '' });
  let MEM = null;
  function read() { if (MEM) return MEM; let d = {}; try { d = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { /* first visit */ } const b = blank(); return { sessions: Array.isArray(d.sessions) ? d.sessions : b.sessions, study: d.study && typeof d.study === 'object' ? d.study : null, past: Array.isArray(d.past) ? d.past : [], code: typeof d.code === 'string' ? d.code : '' }; }
  function save(fn) {
    const d = read(); fn(d); d.sessions = d.sessions.slice(-400);
    d.sessions.slice(0, -40).forEach((x) => { delete x.rows; });   // the 40 newest keep their timeline, older ones their numbers
    try { localStorage.setItem(KEY, JSON.stringify(d)); MEM = null; return true; } catch { MEM = d; OS.toast('This device is out of room. Export your sessions, then delete some.'); return false; }
  }
  const TABS = [['live', 'Live'], ['sessions', 'Sessions'], ['adapt', 'Adaptation'], ['study', 'Study'], ['how', 'Methods']];
  const PH = [['base', 'Baseline'], ['act', 'Activity'], ['rec', 'Recovery']], phName = (k) => (PH.find((p) => p[0] === k) || PH[0])[1];
  const U = { tab: 'live', open: null, act: '', a: 'rm', b: 'w_sleepH', lag: 0, seen: new Set(), small: null, err: '' };
  const has = (r) => !!OS.views[r];
  const mean = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : null), med = (a) => { if (!a.length) return null; const b = a.slice().sort((x, y) => x - y), m = b.length >> 1; return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2; };
  const ok = (v) => v != null && Number.isFinite(+v), rd = (v, n = 0) => (ok(v) ? +(+v).toFixed(n) : null);
  const mmss = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;

  const SRC = {
    hrv: ['Shaffer and Ginsberg, “An overview of heart rate variability metrics and norms”, Frontiers in Public Health 2017', 'https://pubmed.ncbi.nlm.nih.gov/29034226/', 'What RMSSD is, and why LF/HF isn’t a simple balance score'],
    dfa: ['Rogers and colleagues, a new detection method for the aerobic threshold from heart rate variability, Frontiers in Physiology 2021', 'https://pubmed.ncbi.nlm.nih.gov/33519504/', 'DFA alpha 1 near 0.75 around the first ventilatory threshold'],
    dfaq: ['Comment on DFA alpha 1 during exercise, European Journal of Applied Physiology 2025', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12423231/', 'Methods matter, and fixed cut-offs are debated'],
    hrr: ['Cole and colleagues, heart-rate recovery after exercise, New England Journal of Medicine 1999', 'https://pubmed.ncbi.nlm.nih.gov/10536127/', 'The first minute’s fall reflects the vagus nerve switching back on'],
    eeg: ['Snyder and colleagues, movement artifact in EEG during treadmill walking, Frontiers in Human Neuroscience 2015', 'https://pubmed.ncbi.nlm.nih.gov/26648858/', 'Walking alone makes EEG-like signals with no brain involved'],
    mu: ['Del Vecchio and colleagues, motor units after four weeks of strength training, Journal of Physiology 2019', 'https://pubmed.ncbi.nlm.nih.gov/30727028/', 'Early strength gains came with more output from the spinal cord to the muscle'],
    te: ['Hopkins, “Measures of reliability in sports medicine and science”, Sports Medicine 2000', 'https://pubmed.ncbi.nlm.nih.gov/10907753/', 'Typical error: how much a number wobbles on its own'],
    sc: ['Tate and colleagues, the SCRIBE 2016 statement on single-case studies, Physical Therapy 2016', 'https://pubmed.ncbi.nlm.nih.gov/27371692/', 'What to report when one person is the study']
  };
  const cite = (k) => `<sup class="ai-cite"><a href="${SRC[k][1]}" target="_blank" rel="noopener" title="${esc(SRC[k][0])}">source<span class="sr"> (opens a new tab)</span></a></sup>`;

  /* ── signal maths ── */
  // a beat is kept when it is within 20% of the median of the five beats around it
  function flags(rr) { return rr.map((v, i) => { const m = med(rr.slice(Math.max(0, i - 2), i + 3)); return v > 270 && v < 2200 && Math.abs(v - m) <= 0.2 * m; }); }
  function hrvOf(rr) {
    const f = flags(rr), d = []; for (let i = 1; i < rr.length; i++) if (f[i] && f[i - 1]) d.push((rr[i] - rr[i - 1]) ** 2);
    return { rm: d.length >= 20 ? Math.sqrt(mean(d)) : null, clean: rr.length ? f.filter(Boolean).length / rr.length : null, n: rr.length };
  }
  // short-term scaling exponent: boxes of 4 to 16 beats, each with its own straight line taken out
  function dfa1(rr0) {
    const f = flags(rr0), rr = rr0.filter((_, i) => f[i]); if (rr.length < 100 || rr.length / rr0.length < 0.95) return null;
    const m = mean(rr), y = []; let c = 0; rr.forEach((v) => { c += v - m; y.push(c); });
    const X = [], Y = [];
    for (let n = 4; n <= 16; n++) {
      let s = 0, k = 0; const boxes = Math.floor(y.length / n), mx = (n - 1) / 2, sxx = (n * (n * n - 1)) / 12;
      [0, y.length - boxes * n].forEach((off) => { for (let b = 0; b < boxes; b++) { const st = off + b * n; let my = 0, sxy = 0; for (let i = 0; i < n; i++) my += y[st + i]; my /= n; for (let i = 0; i < n; i++) sxy += (i - mx) * (y[st + i] - my); const sl = sxy / sxx; for (let i = 0; i < n; i++) { s += (y[st + i] - my - sl * (i - mx)) ** 2; k++; } } });
      if (s > 0) { X.push(Math.log(n)); Y.push(0.5 * Math.log(s / k)); }
    }
    if (X.length < 8) return null; const a = mean(X), b = mean(Y); return X.reduce((q, x, i) => q + (x - a) * (Y[i] - b), 0) / X.reduce((q, x) => q + (x - a) ** 2, 0);
  }
  // a climbing or falling pulse pushes DFA alpha 1 up on its own, so it is read only while the pulse is steady
  const steady = (rr) => { if (rr.length < 40) return false; const k = Math.floor(rr.length / 4), a = med(rr.slice(0, k)), b = med(rr.slice(-k)); return Math.abs(a - b) / Math.max(a, b) < 0.06; };
  // movements a minute from the strongest repeat between 0.6 and 4 a second. buf: [seconds, size of movement]
  function cadence(buf) {
    if (buf.length < 60) return null; const t1 = buf[buf.length - 1][0], t0 = Math.max(buf[0][0], t1 - 8); if (t1 - t0 < 5) return null;
    const fs = 25, n = Math.floor((t1 - t0) * fs), x = []; let j = 0; for (let i = 0; i < n; i++) { const t = t0 + i / fs; while (j < buf.length - 1 && buf[j + 1][0] <= t) j++; x.push(buf[j][1]); }
    const m = mean(x), v = x.map((q) => q - m), e = v.reduce((q, z) => q + z * z, 0); if (e / n < 0.02) return null;
    const r = []; for (let L = 0; L <= Math.floor(fs / 0.6); L++) { let q = 0; for (let i = L; i < n; i++) q += v[i] * v[i - L]; r[L] = (q / e) * (n / (n - L)); }
    let best = null; for (let L = Math.ceil(fs / 4); L < r.length - 1; L++) if (r[L] > r[L - 1] && r[L] >= r[L + 1] && r[L] > 0.45 && (!best || r[L] > r[best] + 0.08)) best = L;
    return best ? (60 * fs) / best : null;
  }
  const ranks = (a) => { const o = a.map((v, i) => [v, i]).sort((x, y) => x[0] - y[0]), r = []; for (let i = 0; i < o.length;) { let j = i; while (j < o.length && o[j][0] === o[i][0]) j++; for (let k = i; k < j; k++) r[o[k][1]] = (i + j + 1) / 2; i = j; } return r; };
  const pearson = (a, b) => { const x = mean(a), y = mean(b); let s = 0, p = 0, q = 0; a.forEach((v, i) => { s += (v - x) * (b[i] - y); p += (v - x) ** 2; q += (b[i] - y) ** 2; }); return p && q ? s / Math.sqrt(p * q) : 0; };
  function rng(seed) { let s = seed >>> 0 || 1; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function together(a, b) {
    const x = ranks(a), y = ranks(b), r = pearson(x, y), R = rng(17), N = 2000; let k = 1;
    for (let i = 0; i < N; i++) { const z = y.slice(); for (let j = z.length - 1; j > 0; j--) { const q = Math.floor(R() * (j + 1)); [z[j], z[q]] = [z[q], z[j]]; } if (Math.abs(pearson(x, z)) >= Math.abs(r) - 1e-12) k++; }
    return { r, p: k / (N + 1), n: a.length };
  }
  // change between the first and the last few values, against the wobble between neighbouring values
  function change(v) {
    if (v.length < 6) return null; const k = Math.min(3, Math.floor(v.length / 2)), d = v.slice(1).map((x, i) => x - v[i]), m = mean(d), te = Math.sqrt(d.reduce((q, x) => q + (x - m) ** 2, 0) / (d.length - 1)) / Math.SQRT2;
    const from = mean(v.slice(0, k)), to = mean(v.slice(-k)), need = 1.96 * te * Math.sqrt(2 / k); return { from, to, d: to - from, need, real: Math.abs(to - from) > need, k };
  }
  // exact test for pairs run in random order: flip the sign of every pair in every possible way
  function pairTest(d) { const n = d.length; if (!n || n > 14) return null; const obs = Math.abs(mean(d)); let k = 0; const N = 2 ** n; for (let m = 0; m < N; m++) { let s = 0; for (let i = 0; i < n; i++) s += m & (1 << i) ? -d[i] : d[i]; if (Math.abs(s / n) >= obs - 1e-9) k++; } return { diff: mean(d), p: k / N, n }; }

  /* ── the running session ── */
  let S = null, tick = 0, wl = null, offEeg = null; const MO = { on: false, buf: [], g: null, at: 0 }, EEG = { at: 0, rel: null, eng: null, good: 0 };
  const sec = () => (S ? (Date.now() - S.t0) / 1000 : 0);
  function onMotion(e) {
    const a = e.acceleration, G = e.accelerationIncludingGravity; let m = null;
    if (a && a.x != null) m = Math.hypot(a.x, a.y, a.z); else if (G && G.x != null) { const v = [G.x, G.y, G.z]; MO.g = MO.g ? MO.g.map((q, i) => q * 0.96 + v[i] * 0.04) : v; m = Math.hypot(...v.map((q, i) => q - MO.g[i])); }
    if (m == null) return; const t = performance.now() / 1000; MO.at = t; MO.buf.push([t, m]); if (MO.buf.length > 1400) MO.buf = MO.buf.slice(-900);
  }
  async function motionOn() {
    if (MO.on) return true; if (typeof DeviceMotionEvent === 'undefined') throw new Error('This device has no motion sensor Myo can read. Open Myo on your phone.');
    if (typeof DeviceMotionEvent.requestPermission === 'function' && (await DeviceMotionEvent.requestPermission()) !== 'granted') throw new Error('Motion access wasn’t allowed.');
    window.addEventListener('devicemotion', onMotion); MO.on = true; return true;
  }
  function motionOff() { window.removeEventListener('devicemotion', onMotion); MO.on = false; MO.buf = []; MO.at = 0; MO.g = null; }
  function eegOn() { if (!OS.neural || offEeg) return; offEeg = OS.neural.on('features', (m) => { EEG.at = Date.now(); EEG.rel = m.rel; EEG.eng = m.engagement; const q = m.quality || []; EEG.good = q.length ? q.filter((x) => x === 'good').length / q.length : 0; EEG.demo = !!(OS.neural.session && OS.neural.session.src === 'demo'); }); }

  /* demo: made-up signals with the shape of a real session, always labelled and never saved */
  const DEMO = { base: [62, 0.05, 0.34, 0.2], act: [138, 3.4, 0.2, 0.34], rec: [84, 0.2, 0.31, 0.23] };
  function demoStep(t) {
    const X = S.demo, R = X.R, g = DEMO[S.ph]; X.hr += (g[0] - X.hr) * (S.ph === 'rec' ? 0.028 : 0.05); X.mv += (g[1] - X.mv) * 0.3; X.al += (g[2] - X.al) * 0.1; X.be += (g[3] - X.be) * 0.1;
    while (X.next <= t) { const vag = clamp((150 - X.hr) / 90, 0.04, 1); X.walk = X.walk * 0.95 + (R() - 0.5) * 46 * vag * vag; const rr = 60000 / X.hr + Math.sin(X.next * 1.55) * 14 * vag + X.walk + (R() - 0.5) * (12 + 34 * vag); X.next += rr / 1000; X.beats.push([X.next, rr]); }
    X.beats = X.beats.filter((b) => b[0] > t - 180);
    return { hr: Math.round(X.hr), rr: (w) => X.beats.filter((b) => b[0] > t - w).map((b) => b[1]), mv: Math.max(0, X.mv * (0.85 + 0.3 * R())), cad: S.ph === 'act' ? 158 + R() * 5 : null, eeg: { al: X.al + (R() - 0.5) * 0.03, be: X.be + (R() - 0.5) * 0.03, th: 0.18 + R() * 0.02, eng: X.be / (0.19 + X.al), good: 1 } };
  }
  function sample(t) {
    if (S.demo) return demoStep(t);
    const st = OS.strap, now = performance.now() / 1000, live = MO.on && now - MO.at < 3, w = live ? MO.buf.filter((b) => b[0] > now - 2) : [], fresh = EEG.rel && Date.now() - EEG.at < 3000;
    return { hr: st && st.hr ? st.hr : null, rr: (q) => (st && st.on ? st.beats(q).map((b) => b[1]) : []), mv: w.length > 5 ? Math.sqrt(mean(w.map((b) => b[1] ** 2))) : null, cad: live ? cadence(MO.buf) : null, eeg: fresh ? { al: EEG.rel.alpha, be: EEG.rel.beta, th: EEG.rel.theta, eng: EEG.eng, good: EEG.good } : null };
  }
  const MOVING = 1.5;   // m/s²: above this, scalp signals are treated as movement, not brain
  function step(at) {
    if (!S) return; const t = at == null ? Math.round(sec()) : at, q = sample(at == null ? sec() : at), h = hrvOf(q.rr(60)), r2 = q.rr(120), a1 = steady(r2) ? dfa1(r2) : null, E = q.eeg;
    const eq = !E ? null : E.good < 0.5 ? 0 : q.mv != null && q.mv > MOVING ? 0 : 1;
    const row = { t, ph: S.ph, hr: q.hr, rm: q.hr ? rd(h.rm, 1) : null, a1: q.hr ? rd(a1, 2) : null, cl: h.n ? rd(h.clean * 100) : null, mv: rd(q.mv, 2), cad: rd(q.cad), al: E ? rd(E.al, 3) : null, be: E ? rd(E.be, 3) : null, th: E ? rd(E.th, 3) : null, eng: E ? rd(E.eng, 2) : null, eq, rpe: S.rpe };
    if (E && !S.demo && EEG.demo) { row.al = row.be = row.th = row.eng = null; row.eq = null; S.eegDemo = true; }   // a demo headset never enters a real session
    S.rows.push(row); if (S.rows.length > 4 * 3600) finish('time');
    if (!S.demo) { const n = ((OS.state.neuromotor || {}).sets || []).filter((x) => x.src !== 'demo'); if (n.length > S.sets) mark(`Set saved: ${n[n.length - 1].name || 'lift'}`); S.sets = n.length; }
    if (at == null) paint();
  }
  const newId = () => (uid ? uid() : Math.random().toString(36).slice(2, 10));
  function start(name, demo, slot) {
    if (S) return; eegOn(); U.err = '';
    S = { id: newId(), at: new Date().toISOString(), d: dayKey(), t0: Date.now(), name: String(name || 'Activity').replace(/[<>]/g, '').trim().slice(0, 60) || 'Activity', ph: 'base', phs: [['base', 0]], rows: [], marks: [], rts: [], rpe: null, slot: slot || null, sets: ((OS.state.neuromotor || {}).sets || []).filter((x) => x.src !== 'demo').length };
    if (demo) S.demo = { R: rng(11), hr: 64, mv: 0.05, al: 0.33, be: 0.2, walk: 0, next: 0, beats: [] };
    if (demo) { S.t0 -= 150000; for (let i = 0; i < 150; i++) step(i); }   // the demo opens with its baseline already recorded
    U.small = matchMedia('(max-width: 700px)').matches; clearInterval(tick); tick = setInterval(() => step(), 1000);
    awake();
    window.addEventListener('beforeunload', warn); dock(); step();
  }
  function awake() { try { if (navigator.wakeLock) navigator.wakeLock.request('screen').then((w) => { if (S) wl = w; else w.release(); }).catch(() => {}); } catch { /* not offered */ } }
  const warn = (e) => { if (S && !S.demo) { e.preventDefault(); e.returnValue = ''; } };
  function phase(p) { if (!S || S.ph === p) return; S.ph = p; S.phs.push([p, Math.round(sec())]); dock(); if (OS.current === 'cnslab') OS.render(); }
  function mark(label) { if (!S) return; const t = Math.round(sec()); S.marks.push([t, String(label || 'Mark').replace(/[<>]/g, '').slice(0, 60)]); if (OS.neural && OS.neural.session) OS.neural.mark(label || 'mark'); }
  function finish() {
    if (!S) return; clearInterval(tick); tick = 0; stopRT(); window.removeEventListener('beforeunload', warn); try { if (wl) wl.release(); } catch { /* released */ } wl = null; motionOff();
    const R = { ...pack(S), rows: S.rows, unsaved: true }; const demo = !!S.demo; S = null; LAST = { ...R, demo }; dock(); U.tab = 'sessions'; U.open = 'last'; if (OS.current === 'cnslab') OS.render(); else OS.go('cnslab');
  }
  let LAST = null;

  /* numbers for one session */
  function summary(X) {
    const by = (p) => X.rows.filter((r) => r.ph === p), col = (L, k, f = () => true) => L.filter((r) => ok(r[k]) && f(r)).map((r) => r[k]), B = by('base'), A = by('act'), C = by('rec'), brain = (r) => r.eq === 1;
    const s = { dur: X.rows.length ? X.rows[X.rows.length - 1].t : 0, bhr: rd(med(col(B, 'hr'))), rm: rd(med(col(B, 'rm')), 1), bal: rd(med(col(B, 'al', brain)), 3), ahr: rd(mean(col(A, 'hr'))), phr: col(A, 'hr').length ? Math.max(...col(A, 'hr')) : null, arm: rd(med(col(A, 'rm')), 1), a1: rd(med(col(A, 'a1')), 2), amv: rd(mean(col(A, 'mv')), 2), cad: rd(med(col(A, 'cad'))), aeng: rd(med(col(A, 'eng', brain)), 2), rrm: rd(med(col(C.filter((r) => r.t > (C[0] ? C[0].t : 0) + 60), 'rm')), 1), rpe: col(X.rows, 'rpe').length ? Math.max(...col(X.rows, 'rpe')) : null };
    // how far the pulse falls in the first minute of recovery
    if (C.length && A.length) { const t0 = C[0].t, end = col(A.filter((r) => r.t > t0 - 11), 'hr'), one = col(C.filter((r) => Math.abs(r.t - t0 - 60) <= 5), 'hr'); if (end.length >= 5 && one.length >= 5) s.hrr = rd(mean(end) - mean(one)); }
    const rt = (f) => med(X.rts.filter(f).map((r) => r.ms)); s.rt0 = rd(rt((r) => r.ph === 'base')); s.rt1 = rd(rt((r) => r.ph !== 'base'));
    return s;
  }
  // every five seconds is enough to store
  function thin(rows) { const out = [], num = ['hr', 'rm', 'a1', 'cl', 'mv', 'cad', 'al', 'be', 'th', 'eng', 'rpe']; for (let i = 0; i < rows.length;) { const g = [rows[i]]; let j = i + 1; while (j < rows.length && rows[j].ph === g[0].ph && Math.floor(rows[j].t / 5) === Math.floor(g[0].t / 5)) g.push(rows[j++]); const o = { t: g[0].t, ph: g[0].ph }; num.forEach((k) => { const v = g.filter((r) => ok(r[k])).map((r) => r[k]); if (v.length) o[k] = rd(mean(v), ['al', 'be', 'th'].includes(k) ? 3 : 2); }); const e = g.filter((r) => r.eq != null); if (e.length) o.eq = e.every((r) => r.eq === 1) ? 1 : 0; out.push(o); i = j; } return out; }
  // what else was true that day, so other systems can be set beside the nervous system
  function context(s) { const o = {}; try { (OS.twinlive ? OS.twinlive.signals(s) : []).forEach((x) => { if (!x.live && !x.old && ok(x.raw)) o[x.k] = x.raw; }); } catch { /* none */ } return o; }
  const pack = (X) => ({ id: X.id, at: X.at, d: X.d, name: X.name, phs: X.phs, marks: X.marks, rts: X.rts, slot: X.slot, sum: summary(X), ctx: X.demo ? {} : context(OS.state) });

  /* ── reaction check: five taps, inside the overlay ── */
  let RT = null;
  function stopRT() { if (RT) { clearTimeout(RT.to); RT = null; } }
  function rtStart() { if (!S || RT) return; RT = { n: 0, ms: [], st: 'wait' }; rtNext(); }
  function rtNext() { if (!RT) return; RT.st = 'wait'; dock(); RT.to = setTimeout(() => { if (!RT) return; RT.st = 'go'; dock(); requestAnimationFrame(() => { if (RT) RT.at = performance.now(); }); RT.to = setTimeout(() => { if (RT && RT.st === 'go') { RT.miss = (RT.miss || 0) + 1; if (RT.miss > 2) { stopRT(); OS.toast('Reaction check stopped'); dock(); } else rtNext(); } }, 3000); }, 1200 + Math.random() * 2200); }
  function rtTap() {
    if (!RT) return; clearTimeout(RT.to); if (RT.st === 'wait') { RT.early = true; dock(); RT.to = setTimeout(() => { if (RT) { RT.early = false; rtNext(); } }, 700); return; }
    const ms = performance.now() - (RT.at || performance.now()); if (RT.at && ms >= 100) { RT.ms.push(ms); RT.n++; } RT.at = 0;
    if (RT.n >= 5) { const v = Math.round(med(RT.ms)); S.rts.push({ t: Math.round(sec()), ph: S.ph, ms: v }); mark(`Reaction ${v} ms`); stopRT(); dock(); paint(); } else rtNext();
  }

  /* ── the picture: a neutral figure whose nerves light only where something is being read ── */
  const PARTS = [['brain', 'Brain surface', 'EEG headset'], ['vagus', 'Nerves to the heart', 'Chest strap'], ['cord', 'Spinal cord', 'No sensor for home use'], ['motor', 'Movement nerves', 'Seen only through movement'], ['muscle', 'Muscle signals', 'EMG file in the Neuromotor lab'], ['touch', 'Touch and body sense', 'No sensor'], ['gut', 'Gut nerves', 'No sensor']];
  function body() {
    const arm = (m) => `<g transform="${m}"><path data-p="motor" d="M100 104C122 108 140 118 146 146C150 172 156 196 162 222"/><path data-p="touch" d="M100 108C120 114 132 124 138 148C142 174 148 198 153 224M162 222l6 14M162 222l1 16M162 222l-4 15"/><path data-p="motor" d="M100 214C112 226 120 246 121 276C122 312 121 344 122 392"/><path data-p="touch" d="M100 218C108 232 113 250 114 280C115 314 114 346 115 392M122 392l12 8M122 392l5 11"/><g data-p="touch"><path d="M100 132C114 134 122 140 126 150M100 150C112 152 120 158 124 168M100 168C110 170 117 175 121 184"/></g></g>`;
    return `<svg class="cns-body" viewBox="0 0 200 420" role="img" aria-label="Nervous system: parts being read are lit"><path class="cns-skin" d="M100 10c17 0 28 13 28 31 0 13-5 23-12 29v14c22 5 40 12 46 34 6 26 14 62 20 100 3 14 0 24-6 24s-9-8-11-18c-6-30-12-52-19-70 1 24-2 40-3 56 4 40 3 74 0 104l-4 72c-1 14 4 24-12 24s-14-10-15-22l-9-118c-1-9-5-9-6 0l-9 118c-1 12 1 22-15 22s-11-10-12-24l-4-72c-3-30-4-64 0-104-1-16-4-32-3-56-7 18-13 40-19 70-2 10-5 18-11 18s-9-10-6-24c6-38 14-74 20-100 6-22 24-29 46-34V70c-7-6-12-16-12-29 0-18 11-31 28-31z"/>
      ${arm('')}${arm('matrix(-1 0 0 1 200 0)')}
      <path data-p="cord" d="M100 62V214"/><path data-p="gut" d="M100 176c-14 6-16 18-4 22s20 10 6 18-18 2-14 12"/><path data-p="vagus" d="M97 58C90 84 88 100 93 122"/><path class="cns-heart" data-p="vagus" d="M94 122c-9-10-20 2-8 13l9 9 9-9c12-11 1-23-10-13z"/>
      <g data-p="brain"><path d="M100 18c-14-1-22 9-21 21 1 10 9 15 21 15s20-5 21-15c1-12-7-22-21-21z"/><path d="M100 19v34M88 26c6 2 6 8 1 10M84 38c6-1 10 3 8 9M112 26c-6 2-6 8-1 10M116 38c-6-1-10 3-8 9"/></g></svg>`;
  }
  function states() {
    const r = S && S.rows[S.rows.length - 1], o = {}; PARTS.forEach(([k]) => { o[k] = 'none'; }); if (!r) return o;
    if (r.eq === 1) o.brain = 'live'; else if (r.eq === 0) o.brain = 'noisy'; if (r.hr) o.vagus = 'live'; if (r.mv != null) o.motor = 'some'; return o;
  }
  const CH = [['hr', 'Pulse', 'bpm', 0], ['rm', 'Beat-to-beat (RMSSD)', 'ms', 0], ['a1', 'DFA alpha 1', '', 2], ['mv', 'Movement', 'm/s²', 1], ['cad', 'Rhythm', 'a minute', 0], ['al', 'Alpha waves', '%', 0], ['be', 'Beta waves', '%', 0]];
  const cv = (k, v) => (ok(v) ? (k === 'al' || k === 'be' ? Math.round(v * 100) : (+v).toFixed((CH.find((c) => c[0] === k) || [0, 0, 0, 0])[3])) : '–');
  const why = { hr: 'Connect a strap', rm: 'Needs a strap and about a minute', a1: 'Needs two steady minutes', mv: 'Turn on motion', cad: 'Shows when you repeat a movement', al: 'Needs an EEG headset', be: 'Needs an EEG headset' };
  function spark(k, w = 96, h = 22, n = 120) {
    const L = S.rows.slice(-n); n = Math.max(20, L.length); const v = L.map((r) => ((k === 'al' || k === 'be') && r.eq !== 1 ? null : r[k])), g = v.filter(ok); if (g.length < 2) return ''; const lo = Math.min(...g), hi = Math.max(...g), sp = hi - lo || 1; let d = '', pen = false;
    v.forEach((y, i) => { if (!ok(y)) { pen = false; return; } d += `${pen ? 'L' : 'M'}${((i / (n - 1)) * w).toFixed(1)} ${(h - 2 - ((y - lo) / sp) * (h - 4)).toFixed(1)}`; pen = true; }); return `<path d="${d}"/>`;
  }
  function console_(big) {
    const nx = { base: ['act', 'Start activity'], act: ['rec', 'Start recovery'], rec: [null, ''] }[S.ph];
    if (RT) return `<button type="button" class="cns-rt" data-cns="rt-tap" data-st="${RT.early ? 'early' : RT.st}">${RT.early ? 'Too soon' : RT.st === 'go' ? 'Tap!' : 'Wait for the colour'}<small>${RT.n} of 5</small></button><button type="button" class="cns-b" data-cns="rt-stop">Stop the check</button>`;
    return `<div class="cns-main"><div class="cns-fig" data-cns-fig>${body()}</div><div class="cns-ch">${CH.map(([k, n, u]) => `<div data-ch="${k}"><span>${n}</span><b class="num" data-cv="${k}">–</b><em>${u}</em><svg viewBox="0 0 96 22" preserveAspectRatio="none" aria-hidden="true" data-sp="${k}"></svg><small data-why="${k}">${why[k]}</small></div>`).join('')}</div></div>
      <p class="cns-note" data-cns-note></p>
      <label class="cns-eff">Effort <input type="range" min="0" max="10" step="1" value="${S.rpe == null ? 0 : S.rpe}" data-cns-rpe aria-label="Effort from 0 to 10"><b class="num" data-cns-rpev>${S.rpe == null ? '–' : S.rpe}</b></label>
      <div class="cns-btns">${nx[0] ? `<button type="button" class="cns-b main" data-cns="phase" data-p="${nx[0]}">${nx[1]}</button>` : ''}<button type="button" class="cns-b" data-cns="mark">Mark</button><button type="button" class="cns-b" data-cns="rt">Reactions</button><button type="button" class="cns-b ${nx[0] ? '' : 'main'}" data-cns="finish">Finish</button></div>`;
  }
  const head = () => `<div class="cns-top"><i aria-hidden="true"></i><b>${esc(S.name)}</b>${S.demo ? '<span class="cns-demo">Demo</span>' : ''}<span data-cns-ph>${phName(S.ph)}</span><span class="num" data-cns-t>0:00</span>`;
  const HIDE = new Set(['cnslab', 'emergency', 'mode', 'glance']);
  function dock() {
    let p = document.getElementById('cns-ov'); const show = !!S && !HIDE.has(OS.current);
    if (!show) { if (p) p.remove(); } else {
      if (!p) { p = document.createElement('section'); p.id = 'cns-ov'; p.setAttribute('aria-label', 'Nervous system overlay'); p.addEventListener('click', click); p.addEventListener('input', input); document.body.append(p); }
      const f = document.activeElement && p.contains(document.activeElement) ? document.activeElement.dataset.cns : null;
      p.className = `cns${U.small && !RT ? ' small' : ''}`; p.innerHTML = `${head()}<button type="button" class="cns-x" data-cns="size" aria-expanded="${!U.small}" aria-label="${U.small ? 'Open the overlay' : 'Make the overlay small'}">${U.small ? '▴' : '▾'}</button></div>${U.small && !RT ? `<div class="cns-mini">${[['hr', 'bpm'], ['rm', 'ms'], ['mv', 'm/s²']].map(([k, u]) => `<span><b class="num" data-cv="${k}">–</b> ${u}</span>`).join('')}<button type="button" class="cns-b" data-cns="mark">Mark</button></div>` : console_()}`;
      if (f) { const b = p.querySelector(`[data-cns="${f}"]`); if (b) b.focus(); }
    }
    const q = document.getElementById('cns-page'); if (q && S) q.innerHTML = `${head()}</div>${console_(true)}`;
    paint();
  }
  const each = (q, f) => document.querySelectorAll(`#cns-ov ${q}, #cns-page ${q}`).forEach(f);
  function paint() {
    if (!S) return; const r = S.rows[S.rows.length - 1] || {}, st = states();
    each('[data-cns-t]', (e) => { e.textContent = mmss(sec()); }); each('[data-cns-ph]', (e) => { e.textContent = phName(S.ph); });
    each('[data-cv]', (e) => { const k = e.dataset.cv; e.textContent = cv(k, (k === 'al' || k === 'be') && r.eq !== 1 ? null : r[k]); });
    each('[data-why]', (e) => { const k = e.dataset.why, miss = !ok(r[k]) || ((k === 'al' || k === 'be') && r.eq !== 1); e.hidden = !miss; e.textContent = (k === 'al' || k === 'be') && r.eq === 0 ? 'Too much movement or noise' : why[k]; });
    each('[data-sp]', (e) => { e.innerHTML = spark(e.dataset.sp); });
    each('[data-cns-fig]', (e) => { e.style.setProperty('--beat', `${r.hr ? (60 / r.hr).toFixed(2) : 1.2}s`); e.style.setProperty('--go', `${clamp(2.4 - (r.mv || 0) * 0.45, 0.5, 2.4).toFixed(2)}s`); e.querySelectorAll('[data-p]').forEach((x) => { if (x.dataset.s !== st[x.dataset.p]) x.dataset.s = st[x.dataset.p]; }); });
    const n = Object.values(st).filter((x) => x !== 'none').length;
    each('[data-cns-note]', (e) => { e.textContent = S.demo ? 'Made-up signals. Nothing here is you.' : S.eegDemo ? 'The EEG demo signal is left out of this session.' : `${n} of ${PARTS.length} parts have a signal. The rest stay dark: nothing is reading them.`; });
  }
  function click(e) {
    const b = e.target.closest('[data-cns]'); if (!b) return; const k = b.dataset.cns;
    if (k === 'rt-tap') return; if (k === 'size') { U.small = !U.small; dock(); } else if (k === 'phase') phase(b.dataset.p); else if (k === 'mark') { mark('Mark'); OS.toast(`Marked at ${mmss(sec())}`); } else if (k === 'rt') { U.small = false; rtStart(); } else if (k === 'rt-stop') { stopRT(); dock(); } else if (k === 'finish') finish();
  }
  function input(e) { if (e.target.matches('[data-cns-rpe]') && S) { S.rpe = +e.target.value; each('[data-cns-rpev]', (x) => { x.textContent = S.rpe; }); } }
  document.addEventListener('pointerdown', (e) => { if (RT && e.target.closest && e.target.closest('[data-cns="rt-tap"]')) { e.preventDefault(); rtTap(); } });
  document.addEventListener('keydown', (e) => { if (RT && !e.repeat && (e.key === ' ' || e.key === 'Enter') && e.target.closest && e.target.closest('[data-cns="rt-tap"]')) { e.preventDefault(); rtTap(); } });

  /* ── measures over time, across the body's systems ── */
  const MEAS = [['rm', 'Beat-to-beat variation at baseline', 'ms', 1], ['bhr', 'Pulse at baseline', 'bpm', 0], ['hrr', 'Pulse fall in the first minute of recovery', 'beats', 0], ['ahr', 'Average pulse in the activity', 'bpm', 0], ['a1', 'DFA alpha 1 in the activity', '', 2], ['rt0', 'Reaction time at baseline', 'ms', 0], ['rt1', 'Reaction time after', 'ms', 0], ['bal', 'Alpha share at baseline', '', 2], ['aeng', 'Beta against alpha and theta in the activity', '', 2], ['amv', 'Movement in the activity', 'm/s²', 2], ['rpe', 'Highest effort', 'of 10', 0]];
  const daily = (L) => { const m = {}; L.forEach((x) => { if (x && x.d && ok(x.v)) (m[x.d] = m[x.d] || []).push(+x.v); }); return Object.keys(m).sort().map((d) => ({ d, v: mean(m[d]) })); };
  function series(s, act) {
    const D = read().sessions.filter((x) => !act || x.name === act), out = [], add = (k, sys, n, u, L, dp = 1) => { const P = daily(L); if (P.length) out.push({ k, sys, n, u, P, dp }); };
    MEAS.forEach(([k, n, u, dp]) => add(k, 'Nervous system', n, u, D.map((x) => ({ d: x.d, v: x.sum[k] })), dp));
    const W = s.wear || {}, p = OS.wear ? OS.wear.primaryOf(W) : null, days = p && W[p] && W[p].via !== 'sample' ? W[p].days || [] : [];
    [['hrv', 'Nervous system', 'Overnight HRV', 'ms'], ['rhr', 'Heart', 'Resting pulse', 'bpm'], ['resp', 'Lungs', 'Breathing asleep', 'a minute'], ['sleepH', 'Sleep', 'Sleep', 'hours'], ['tempDev', 'Immune', 'Temperature from usual', '°C'], ['steps', 'Activity', 'Steps', ''], ['strain', 'Activity', 'Strain', 'of 21']].forEach(([k, sys, n, u]) => add(`w_${k}`, sys, n, u, days.map((x) => ({ d: x.d, v: x[k] }))));
    if (!s.sample) {
      try { const J = OS.neuromotor.jumps(s), B = OS.neuromotor.barSpeeds(s); add('jump', 'Muscle', 'Jump height', 'cm', J); if (B) add('bar', 'Muscle', `Best bar speed, ${B.name}`, 'm/s', B.list, 2); } catch { /* none */ }
      try { const T = OS.training.ensure(s), H = T.hist || {}, nm = Object.keys(H).sort((a, b) => H[b].length - H[a].length)[0]; if (nm) add('e1', 'Muscle', `Estimated best, ${nm}`, H[nm][0].unit || '', H[nm].map((x) => ({ d: x.d, v: x.best }))); } catch { /* none */ }
      [['crp', 'Immune', 'CRP', 'mg/L'], ['ferr', 'Blood', 'Ferritin', 'ng/mL'], ['hgb', 'Blood', 'Hemoglobin', 'g/dL'], ['glu', 'Metabolism', 'Fasting glucose', 'mg/dL'], ['cort', 'Hormones', 'Cortisol', 'µg/dL']].forEach(([k, sys, n, u]) => { try { add(`l_${k}`, sys, n, u, OS.record.historyOf(s, k).map(([d, v]) => ({ d, v }))); } catch { /* none */ } });
      try { const C = ((s.bodycomp || {}).scans || []).filter((x) => !x.sample); add('wt', 'Body', 'Weight', 'kg', C.map((x) => ({ d: String(x.d || '').slice(0, 10), v: x.w }))); } catch { /* none */ }
    }
    return out;
  }
  const plus = (d, n) => dayKey(OS.addDays(new Date(`${d}T12:00`), n));
  function align(A, B, lag) { const m = Object.fromEntries(A.P.map((x) => [x.d, x.v])), a = [], b = []; B.P.forEach((x) => { const v = m[plus(x.d, lag)]; if (v != null) { a.push(v); b.push(x.v); } }); return [a, b]; }
  const line = (P, w = 150, h = 34) => { if (P.length < 2) return ''; const v = P.map((x) => x.v), lo = Math.min(...v), hi = Math.max(...v), t0 = +new Date(P[0].d), t1 = +new Date(P[P.length - 1].d) || t0 + 1; return `<svg class="cns-line" viewBox="0 0 ${w} ${h}" aria-hidden="true"><path d="${P.map((x, i) => `${i ? 'L' : 'M'}${(3 + ((+new Date(x.d) - t0) / (t1 - t0 || 1)) * (w - 6)).toFixed(1)} ${(h - 4 - ((x.v - lo) / (hi - lo || 1)) * (h - 8)).toFixed(1)}`).join('')}"/></svg>`; };

  /* ── a session as a timeline ── */
  function timeline(X) {
    const rows = X.rows || [], T = Math.max(60, rows.length ? rows[rows.length - 1].t : 60), W = 760, x = (t) => 124 + (t / T) * (W - 136), L = CH.map((c) => [c, rows.filter((r) => ok(r[c[0]]) && (!['al', 'be'].includes(c[0]) || r.eq === 1))]).filter(([, r]) => r.length > 1), H = 26 + L.length * 58 + 22;
    if (!L.length) return '<p class="small">No sensor sent anything in this session, so there is no timeline. Marks, effort and reaction checks are still below.</p>';
    const ph = X.phs.map(([p, t], i) => { const e = i + 1 < X.phs.length ? X.phs[i + 1][1] : T; return `<rect class="cns-p-${p}" x="${x(t)}" y="22" width="${Math.max(1, x(e) - x(t))}" height="${H - 44}"/><text x="${x(t) + 5}" y="15">${x(e) - x(t) > 58 ? phName(p) : ''}</text>`; }).join('');
    const ln = L.map(([[k, n, u, dp], R], i) => { const v = R.map((r) => r[k]), lo = Math.min(...v), hi = Math.max(...v), y0 = 26 + i * 58, y = (q) => y0 + 48 - ((q - lo) / (hi - lo || 1)) * 40; let d = '', pt = -99; const gap = rows.length > 2 && rows[1].t - rows[0].t > 2 ? 16 : 4; R.forEach((r) => { d += `${r.t - pt > gap ? 'M' : 'L'}${x(r.t).toFixed(1)} ${y(r[k]).toFixed(1)}`; pt = r.t; }); const f = (q) => (k === 'al' || k === 'be' ? `${Math.round(q * 100)}%` : (+q).toFixed(dp)); return `<g><text class="n" x="0" y="${y0 + 18}">${esc(n.replace(' (RMSSD)', ''))}</text><text x="0" y="${y0 + 33}">${f(lo)} to ${f(hi)}${u && u !== '%' ? ` ${u}` : ''}</text><path d="${d}"/></g>`; }).join('');
    const mk = X.marks.map(([t, l]) => `<g class="cns-mk"><line x1="${x(t)}" x2="${x(t)}" y1="22" y2="${H - 22}"/><title>${esc(l)} at ${mmss(t)}</title></g>`).join('');
    return `<div class="cns-scroll"><svg class="cns-tl" viewBox="0 0 ${W} ${H}" role="img" aria-label="Timeline of ${esc(X.name)}: ${L.map(([c]) => c[1]).join(', ')}">${ph}${mk}${ln}${[0, 0.25, 0.5, 0.75, 1].map((q) => `<text x="${x(q * T)}" y="${H - 6}" text-anchor="${q === 1 ? 'end' : q ? 'middle' : 'start'}">${mmss(q * T)}</text>`).join('')}</svg></div>`;
  }
  const FACT = [['dur', 'Length', '', (v) => mmss(v)], ['bhr', 'Baseline pulse', 'bpm'], ['rm', 'Baseline RMSSD', 'ms'], ['ahr', 'Average pulse, activity', 'bpm'], ['phr', 'Highest pulse', 'bpm'], ['a1', 'DFA alpha 1, activity', ''], ['hrr', 'Pulse fall in one minute', 'beats'], ['rrm', 'RMSSD after the first minute of recovery', 'ms'], ['cad', 'Movement rhythm', 'a minute'], ['bal', 'Baseline alpha share', '', (v) => `${Math.round(v * 100)}%`], ['rt0', 'Reaction, baseline', 'ms'], ['rt1', 'Reaction, after', 'ms'], ['rpe', 'Highest effort', 'of 10']];
  const facts = (x) => `<dl class="cel-facts wide cns-facts">${FACT.filter(([k]) => ok(x[k])).map(([k, n, u, f]) => `<div><dt>${n}</dt><dd><b class="num">${f ? f(x[k]) : x[k]}</b> ${u}</dd></div>`).join('')}</dl>`;
  const COLS = ['t', 'ph', 'hr', 'rm', 'a1', 'cl', 'mv', 'cad', 'al', 'be', 'th', 'eng', 'eq', 'rpe'], HEAD = ['time_s', 'phase', 'pulse_bpm', 'rmssd_ms_60s', 'dfa_alpha1_120s', 'clean_beats_pct', 'movement_ms2', 'rhythm_per_min', 'eeg_alpha_share', 'eeg_beta_share', 'eeg_theta_share', 'eeg_beta_over_alpha_theta', 'eeg_usable', 'effort_0_10'];
  const csv = (X) => [HEAD.concat('mark').join(',')].concat((X.rows || []).map((r, i, R) => COLS.map((k) => (r[k] == null ? '' : r[k])).concat(`"${X.marks.filter(([t]) => t >= r.t && (i + 1 >= R.length || t < R[i + 1].t)).map((m) => m[1].replace(/"/g, "'").replace(/^[=+\-@]/, "'$&")).join('; ')}"`).join(','))).join('\r\n');
  function give(name, text, type) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 800); }
  const pack2 = () => { const D = read(); return { format: 'myo-cns-study', version: 1, app: OS.VERSION, participant: D.code || 'P01', exported: dayKey(), dictionary: Object.fromEntries(COLS.map((k, i) => [k, HEAD[i]])), measures: Object.fromEntries(MEAS.map(([k, n, u]) => [k, `${n}${u ? `, ${u}` : ''}`])), study: D.study, pastStudies: D.past, sessions: D.sessions }; };

  /* ── pages ── */
  function sensors() {
    const st = OS.strap, N = OS.neural && OS.neural.session, wb = typeof navigator !== 'undefined' && navigator.bluetooth, ws = navigator.serial, eeg = N && N.src !== 'demo' && N.src !== 'file';
    const row = (ic, t, d, on, act) => `<li class="cns-sen"><span>${icon(ic, 20)}</span><div><b>${t}</b><small>${d}</small></div>${on ? pill('good', 'Connected') : act}</li>`;
    return `<ul class="cns-sens">${row('heart', 'Chest strap', 'Pulse and the timing of every beat. It shows how the nerves to your heart are working.', st && st.on, st && st.ok ? `<button class="btn ghost sm" data-act="cns-strap" ${st.state === 'connecting' ? 'disabled' : ''}>${st.state === 'connecting' ? 'Connecting…' : 'Connect'}</button>` : '<span class="small muted">Needs Chrome or Edge on a computer or Android</span>')}
      ${row('wearable', 'Motion', 'This phone in a pocket, on an arm or on the bar. It shows the movement your nerves produce.', MO.on, '<button class="btn ghost sm" data-act="cns-motion">Turn on</button>')}
      ${OS.neural ? row('cns', 'EEG headset', 'Brain waves from the scalp, only while you are fairly still. Movement hides them.', eeg, `${wb ? '<button class="btn ghost sm" data-act="cns-eeg" data-k="muse">Muse</button>' : ''}${ws ? '<button class="btn ghost sm" data-act="cns-eeg" data-k="cyton">OpenBCI</button>' : ''}${!wb && !ws ? '<span class="small muted">Needs Chrome or Edge on a computer</span>' : ''}`) : ''}</ul>`;
  }
  const nextSlot = () => { const T = read().study; return T && !T.done && !T.stop ? T.order.findIndex((_, i) => !read().sessions.some((x) => x.slot && x.slot.id === T.id && x.slot.i === i)) : -1; };
  function liveTab() {
    if (S) return `<section class="cns cns-page" id="cns-page" aria-label="Live nervous system">${''}</section><section class="card"><p class="small">This stays with you. Open any page in Myo and it follows as a small panel, so you can lift, breathe, train a skill or rest while it records.</p><div class="row">${['liftcoach', 'training', 'breathlab', 'neuromotor', 'practice', 'symmetry'].filter(has).map((r) => `<a class="btn ghost sm" href="#${r}">${esc(OS.views[r].title)}</a>`).join('')}</div></section>${partsCard()}`;
    const D = read(), i = nextSlot(), T = D.study, names = [...new Set(D.sessions.map((x) => x.name).concat(['Strength training', 'Running', 'Walking', 'Skill practice', 'Slow breathing', 'Focused work', 'Rest']))].slice(0, 14);
    return `<section class="card"><div class="card-h"><h2>Start a session</h2></div>
        <p>Sit still for a few minutes first, do your activity, then rest. Myo compares the three.</p>${U.err ? `<p class="banner" role="alert">${esc(U.err)}</p>` : ''}
        ${sensors()}
        <form data-submit="cns-start" class="cns-form" autocomplete="off"><label class="field"><span>What are you doing?</span><input name="name" maxlength="60" list="cns-names" placeholder="Strength training" value="${esc(U.name || '')}"></label><datalist id="cns-names">${names.map((n) => `<option value="${esc(n)}">`).join('')}</datalist>
          ${i >= 0 ? `<label class="cns-ck"><input type="checkbox" name="study" checked> Count this for “${esc(T.q)}”. Today is <b>${esc(T.order[i] ? T.b : T.a)}</b></label>` : ''}
          <div class="row"><button class="btn">Start</button><button type="button" class="btn ghost" data-act="cns-demo">See a demo</button></div></form>
        <p class="fine">You can start with one sensor, or none and use only the reaction check and effort. Keep Myo open with the screen on, because phones pause the sensors when it’s off. Stop and rest if you feel unwell.</p></section>${partsCard()}`;
  }
  const partsCard = () => `<section class="card"><div class="card-h"><h2>What can be read, and what can’t</h2></div><p class="small">No device outside a research lab or hospital can record the whole nervous system. The overlay lights a part only when a sensor is reading it.</p><ul class="cns-parts">${PARTS.map(([k, n, w]) => `<li><b>${n}</b><span class="small muted">${w}</span></li>`).join('')}</ul></section>`;
  function one(X, un) {
    return `<section class="card"><div class="card-h"><h2>${esc(X.name)}</h2><span class="muted small">${esc(OS.fmtDate ? OS.fmtDate(X.d) : X.d)}</span></div>${X.demo ? '<p class="banner">Demo with made-up signals. It can’t be saved.</p>' : ''}
      ${hiddenSlot(X) ? `<p class="small">This session belongs to your study “${esc(read().study.q)}”. Its main outcome stays hidden until every session is in, so it can’t sway you.</p>` : ''}${X.rows ? timeline(X) : '<p class="small">The timeline was cleared to save room. The numbers are kept.</p>'}${facts(hiddenSlot(X) ? { ...X.sum, [read().study.out]: null } : X.sum)}
      ${X.marks.length ? `<p class="small"><b>Marks:</b> ${X.marks.slice(0, 30).map(([t, l]) => `${mmss(t)} ${esc(l)}`).join(' · ')}</p>` : ''}
      <div class="row">${un ? `${X.demo ? '' : '<button class="btn" data-act="cns-save">Save session</button>'}<button class="btn ghost" data-act="cns-drop">${X.demo ? 'Close the demo' : 'Discard'}</button>` : `<button class="btn ghost sm" data-act="cns-back">All sessions</button>${X.rows ? `<button class="btn ghost sm" data-act="cns-csv" data-id="${esc(X.id)}">Download CSV</button>` : ''}<button class="btn ghost sm" data-act="cns-del" data-id="${esc(X.id)}">Delete</button>`}</div>
      <p class="fine">Numbers to compare with your own other days. They aren’t a diagnosis, and one session shows little on its own.</p></section>`;
  }
  const hiddenSlot = (X) => { const T = read().study; return !!(T && !T.done && !T.stop && X.slot && X.slot.id === T.id); };
  function sessionsTab() {
    const D = read(), L = D.sessions.slice().reverse(); if (U.open === 'last' && LAST) return one(LAST, true); const X = D.sessions.find((x) => x.id === U.open); if (X) return one(X);
    return `${LAST ? '<section class="card"><p>You have a finished session that isn’t saved.</p><button class="btn sm" data-act="cns-open" data-id="last">Review it</button></section>' : ''}<section class="card"><div class="card-h"><h2>Your sessions</h2><span class="muted small">${L.length}</span></div>
      ${L.length ? `<div class="tbl-wrap"><table class="tbl compact"><thead><tr><th scope="col">Date</th><th scope="col">Activity</th><th scope="col">Length</th><th scope="col">Baseline RMSSD</th><th scope="col">Average pulse</th><th scope="col">One-minute fall</th></tr></thead><tbody>${L.slice(0, 60).map((x) => { const h = hiddenSlot(x) ? D.study.out : '', c = (k, u) => (h === k ? 'Hidden' : ok(x.sum[k]) ? `${x.sum[k]} ${u}` : '–'); return `<tr><td>${esc(OS.fmtDate ? OS.fmtDate(x.d) : x.d)}</td><th scope="row"><button class="link" data-act="cns-open" data-id="${esc(x.id)}">${esc(x.name)}</button></th><td class="num">${mmss(x.sum.dur)}</td><td class="num">${c('rm', 'ms')}</td><td class="num">${c('ahr', 'bpm')}</td><td class="num">${c('hrr', '')}</td></tr>`; }).join('')}</tbody></table></div>` : '<p>No sessions saved yet. Start one on the Live tab.</p>'}</section>
      ${L.length ? `<section class="card"><div class="card-h"><h2>Take your data out</h2></div><p class="small">One file with every session, the study plan and a list of what each column means. It carries a code, never your name.</p><form data-submit="cns-export" class="cns-form row"><label class="field"><span>Participant code</span><input name="code" maxlength="20" value="${esc(D.code || 'P01')}"></label><button class="btn sm">Download JSON</button></form></section>` : ''}`;
  }
  function adaptTab(s) {
    const D = read(), acts = [...new Set(D.sessions.map((x) => x.name))], V = series(s, U.act), hide = D.study && !D.study.done && !D.study.stop ? D.study.out : null, vis = V.filter((x) => x.k !== hide);
    const A = vis.find((x) => x.k === U.a) || vis.find((x) => x.sys === 'Nervous system') || vis[0], B = vis.find((x) => x.k === U.b && x !== A) || vis.find((x) => x !== A);
    let pair = ''; if (A && B) {
      U.seen.add([A.k, B.k, U.lag].join('|')); const [a, b] = align(A, B, U.lag), n = a.length, opt = (x, y) => vis.filter((q) => q !== y).map((q) => `<option value="${q.k}" ${q === x ? 'selected' : ''}>${esc(q.sys)}: ${esc(q.n)}</option>`).join('');
      const R = n >= 8 ? together(a, b) : null, z = R ? Math.abs(R.r) : 0;
      pair = `<section class="card"><div class="card-h"><h2>Do two measures move together?</h2></div><div class="cns-form row"><label class="field"><span>This</span><select data-change="cns-a">${opt(A, null)}</select></label><label class="field"><span>With this</span><select data-change="cns-b">${opt(B, A)}</select></label><label class="field"><span>Compared</span><select data-change="cns-lag">${[[0, 'On the same day'], [1, 'The day after'], [2, 'Two days after'], [3, 'Three days after']].map(([v, l]) => `<option value="${v}" ${U.lag === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label></div>
        ${R ? `<p><b>${R.p < 0.05 ? (R.r > 0 ? 'They tended to rise and fall together' : 'When one was higher, the other tended to be lower') : 'No clear link in these days'}.</b> Strength <b class="num">${R.r.toFixed(2)}</b> (0 is none, 1 or −1 is perfect) over <b class="num">${n}</b> days. A link this strong turned up in <b class="num">${R.p < 0.001 ? 'under 0.1' : (R.p * 100).toFixed(R.p < 0.01 ? 1 : 0)}%</b> of random shuffles.</p>` : `<p>These two share ${n} day${n === 1 ? '' : 's'}. Myo needs at least 8 before it says anything.</p>`}
        <p class="fine">You have looked at ${U.seen.size} combination${U.seen.size === 1 ? '' : 's'} since opening Myo. Look at 20 and one will seem linked by luck. Neighbouring days also resemble each other, which makes links look stronger than they are. Treat this as an idea to test on the Study tab.</p></section>`;
    }
    const sys = [...new Set(vis.map((x) => x.sys))];
    return `<section class="card"><div class="card-h"><h2>How your body is adapting</h2></div><p>Each line is one measure over time. Myo compares your first and latest values with how much that number wobbles anyway.${cite('te')}</p>
        ${acts.length > 1 ? `<label class="field cns-one"><span>Sessions to include</span><select data-change="cns-act"><option value="">Every activity</option>${acts.map((a) => `<option ${U.act === a ? 'selected' : ''}>${esc(a)}</option>`).join('')}</select></label><p class="fine">Compare like with like: a run and a heavy lift load the nervous system differently.</p>` : ''}
        ${hide ? `<p class="small">Your study’s main outcome is left out here until the study ends.</p>` : ''}
        ${sys.length ? sys.map((g) => `<h3 class="edu-lib-h">${esc(g)}</h3><ul class="cns-meas">${vis.filter((x) => x.sys === g).map((x) => { const C = change(x.P.map((p) => p.v)), l = x.P[x.P.length - 1].v, f = (v) => (+v).toFixed(x.dp); return `<li><div><b>${esc(x.n)}</b><small>${x.P.length} day${x.P.length === 1 ? '' : 's'}</small></div>${line(x.P)}<div><b class="num">${f(l)}</b> ${esc(x.u)}<small>${C ? (C.real ? `Changed by ${C.d > 0 ? '+' : '−'}${f(Math.abs(C.d))}, more than its usual wobble` : `Within its usual wobble (±${f(C.need)})`) : 'Needs 6 days'}</small></div></li>`; }).join('')}</ul>`).join('') : '<p class="small">Nothing to show yet. Save a few sessions, or connect a wearable, and each system appears here.</p>'}</section>${pair}`;
  }
  function studyResult(T) {
    const D = read().sessions, val = (i) => { const x = D.find((q) => q.slot && q.slot.id === T.id && q.slot.i === i); return x && ok(x.sum[T.out]) ? +x.sum[T.out] : null; }, d = []; let lost = 0;
    for (let i = 0; i < T.order.length; i += 2) { const p = val(i), q = val(i + 1); if (p == null || q == null) { lost++; continue; } d.push(T.order[i] ? p - q : q - p); } return { ...(pairTest(d) || { n: 0 }), lost, d };
  }
  const mOf = (k) => MEAS.find((m) => m[0] === k) || MEAS[0];
  function resultHtml(T) {
    const R = studyResult(T), m = mOf(T.out); if (!R.n) return '<p class="small">No complete pairs with the main outcome, so there is no result.</p>';
    return `<p><b>${R.p < 0.05 ? `${esc(T.b)} differed from ${esc(T.a)}` : 'No clear difference'}.</b> ${esc(m[1])} was <b class="num">${Math.abs(R.diff).toFixed(m[3] + 1)}</b> ${esc(m[2])} ${R.diff >= 0 ? 'higher' : 'lower'} on average with ${esc(T.b)}, over ${R.n} pairs. If the condition made no difference, a gap this big would come up <b class="num">${(R.p * 100).toFixed(1)}%</b> of the time.</p>${R.lost ? `<p class="small">${R.lost} pair${R.lost === 1 ? '' : 's'} left out because a session or its main outcome was missing.</p>` : ''}${T.stop ? '<p class="small">Stopped early, so treat this as a hint, not a finding.</p>' : ''}<p class="fine">This is a result for one person. It doesn’t show what would happen for anyone else.</p>`;
  }
  function studyTab() {
    const D = read(), T = D.study, past = D.past.slice().reverse().map((q) => `<section class="card"><div class="card-h"><h2>${esc(q.q)}</h2><span class="muted small">Finished</span></div>${resultHtml(q)}</section>`).join('');
    if (T) {
      const done = T.order.map((_, i) => D.sessions.find((x) => x.slot && x.slot.id === T.id && x.slot.i === i)), n = done.filter(Boolean).length, m = mOf(T.out), full = n === T.order.length;
      return `<section class="card"><div class="card-h"><h2>${esc(T.q)}</h2><span class="muted small">${n} of ${T.order.length} sessions</span></div><dl class="cel-facts wide"><div><dt>Comparing</dt><dd>${esc(T.a)} with ${esc(T.b)}</dd></div><div><dt>Main outcome</dt><dd>${esc(m[1])}</dd></div><div><dt>Set on</dt><dd>${esc(OS.fmtDate ? OS.fmtDate(T.made) : T.made)}</dd></div></dl>
        <ol class="cns-order">${T.order.map((c, i) => `<li class="${done[i] ? 'on' : ''}">${done[i] || i === n || full ? esc(c ? T.b : T.a) : 'Sealed'}${done[i] ? '<span class="sr"> done</span>' : ''}</li>`).join('')}</ol>
        ${full || T.stop ? `${resultHtml(T)}<button class="btn sm" data-act="cns-st-end">File this study</button>` : `<p class="small">The result stays hidden until every session is in. Looking early makes luck look like an effect.</p><div class="row"><button class="btn sm" data-act="cns-tab" data-t="live">Do the next session</button><button class="btn ghost sm" data-act="cns-st-stop">Stop early</button></div>`}</section>${past}`;
    }
    return `<section class="card"><div class="card-h"><h2>Test one idea on yourself</h2></div><p>Set the question before you collect anything. Myo puts the two conditions in random order, two by two, and shows the answer only at the end.${cite('sc')}</p>
        <form data-submit="cns-study" class="cns-form" autocomplete="off"><label class="field"><span>Your question</span><input name="q" required maxlength="120" placeholder="Does slow breathing before lifting change how fast my pulse recovers?"></label><div class="cns-two"><label class="field"><span>Condition A</span><input name="a" required maxlength="40" placeholder="Usual warm-up"></label><label class="field"><span>Condition B</span><input name="b" required maxlength="40" placeholder="Warm-up plus 5 min breathing"></label></div>
          <div class="cns-two"><label class="field"><span>Main outcome</span><select name="out">${MEAS.map(([k, n]) => `<option value="${k}" ${k === 'hrr' ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></label><label class="field"><span>How many pairs of sessions</span><select name="n">${[6, 7, 8, 9, 10, 12].map((n) => `<option value="${n}" ${n === 8 ? 'selected' : ''}>${n} pairs, ${n * 2} sessions</option>`).join('')}</select></label></div><button class="btn">Set the study</button></form>
        <p class="fine">Fewer than 6 pairs can’t rule out luck. Test everyday things like warm-ups, timing and rest. Don’t use this to start, stop or change a medicine, or to train through an injury.</p></section>${past}`;
  }
  function howTab() {
    const R = [['Pulse', 'Beats a minute from the strap.', 'Rises with effort, heat, stress and caffeine alike.'], ['Beat-to-beat (RMSSD)', `How much time varies from one beat to the next, over the last 60 seconds. Mostly the vagus nerve at work.${cite('hrv')}`, 'Falls close to zero in hard exercise in everyone. Compare rest with rest.'], ['DFA alpha 1', `How the pattern of beats is organised over 4 to 16 beats, over two minutes. Often drops near 0.75 around the first breathing threshold.${cite('dfa')}`, `Missed beats and a changing pulse both spoil it, so Myo shows it only when 95% of beats are clean and your pulse is steady. Cut-offs are debated.${cite('dfaq')}`], ['Pulse fall', `The drop in the first minute of recovery, as the vagus nerve switches back on.${cite('hrr')}`, 'Needs you to stop the same way each time.'], ['Movement and rhythm', 'How strongly and how regularly the phone moves.', 'Shows what nerves and muscles produced together. It can’t separate them.'], ['Alpha and beta waves', 'Each band’s share of the scalp signal.', `Walking alone makes EEG-like signals,${cite('eeg')} so Myo leaves out seconds with movement or poor contact. It can’t read thoughts or deep brain areas.`], ['Reaction check', 'The middle of five taps.', 'Screens add their own delay. Use the same device each time.']];
    return `<section class="card"><div class="card-h"><h2>What each number is</h2></div><div class="tbl-wrap"><table class="tbl compact"><thead><tr><th scope="col">Measure</th><th scope="col">What it is</th><th scope="col">Its limit</th></tr></thead><tbody>${R.map((r) => `<tr><th scope="row">${r[0]}</th><td class="small">${r[1]}</td><td class="small">${r[2]}</td></tr>`).join('')}</tbody></table></div></section>
      <section class="card"><div class="card-h"><h2>What it can’t show</h2></div><p class="small">In four weeks of strength training, researchers found people got stronger partly because the spinal cord sent more output to the muscle.${cite('mu')} They needed dozens of electrodes on one muscle to see it. Myo can’t record that. It can show the results around it: steadier baselines, faster recovery, quicker reactions, better bar speed. Those fit with nervous system adaptation, and with fitness, practice and sleep too.</p></section>
      <section class="card"><div class="card-h"><h2>Studying other people</h2></div><ul class="nr-list"><li>Adults only, and only people who agreed after reading what you collect and why.</li><li>Use a code, never a name. One person for each Myo profile.</li><li>Get an ethics review before you collect anything you plan to publish or use in a product claim.</li><li>This is a wellness tool. It hasn’t been tested against laboratory equipment, so say that in anything you write.</li></ul></section>
      <section class="card"><div class="card-h"><h2>Sources</h2></div><ol class="ai-src">${Object.values(SRC).map(([n, u, d]) => `<li><a href="${u}" target="_blank" rel="noopener">${esc(n)}<span class="sr"> (opens a new tab)</span></a> <span class="muted small">· ${esc(d)}</span></li>`).join('')}</ol><p class="fine">Saved sessions stay on this device. Nothing is sent to your account, to us or to Myo AI. Raw brain signals aren’t stored here. Myo reads the nervous system and never stimulates it.</p></section>`;
  }
  OS.register('cnslab', {
    title: 'Nervous system overlay', icon: 'cns',
    render(s) {
      return `${OS.ui.head('Myo · Research', 'Nervous system overlay', 'Follow your nervous system through any activity, and see how it adapts alongside the rest of your body.')}
        <div class="cel cns-wrap"><div class="seg kt-tabs" role="tablist" aria-label="Nervous system overlay">${TABS.map(([k, l]) => `<button role="tab" aria-selected="${U.tab === k}" data-act="cns-tab" data-t="${k}">${l}</button>`).join('')}</div>${{ live: liveTab, sessions: sessionsTab, adapt: adaptTab, study: studyTab, how: howTab }[U.tab](s)}</div>`;
    },
    mount(root) { const p = root.querySelector('#cns-page'); if (p) { p.addEventListener('click', click); p.addEventListener('input', input); dock(); } const n = root.querySelector('input[name="name"]'); if (n) n.addEventListener('input', () => { U.name = n.value; }); }
  });
  // leaving with nothing recording lets the headset and the motion sensor go
  OS.on('route', (n) => { dock(); if (S || n === 'cnslab') return; if (MO.on) motionOff(); const N = OS.neural && OS.neural.session; if (N && n !== 'bci' && N.src !== 'demo' && N.src !== 'file') OS.neural.stop(false); });
  document.addEventListener('visibilitychange', () => { if (S && !document.hidden) { awake(); step(); } });
  const redraw = () => { if (OS.current === 'cnslab' && !S) OS.render(); };
  OS.act('cns-tab', (el) => { U.tab = TABS.some(([k]) => k === el.dataset.t) ? el.dataset.t : 'live'; U.open = null; OS.render(); });
  OS.act('cns-start', (f) => { const x = new FormData(f), i = nextSlot(), T = read().study; start(x.get('name'), false, x.get('study') && i >= 0 ? { id: T.id, i } : null); OS.render(); });
  OS.act('cns-demo', () => { start('Demo run', true); OS.render(); });
  OS.act('cns-strap', () => { const p = OS.strap.connect(); U.err = ''; redraw(); p.catch((e) => { U.err = e.message; }).finally(redraw); });
  OS.act('cns-motion', () => { U.err = ''; motionOn().then(() => { redraw(); setTimeout(() => { if (MO.on && !MO.at) { motionOff(); U.err = 'No motion arrived. Open Myo on your phone to use its sensors.'; redraw(); } }, 2500); }).catch((e) => { U.err = e.message; redraw(); }); });
  OS.act('cns-eeg', (el) => { U.err = ''; Promise.resolve(OS.neural.start(el.dataset.k)).then(() => { eegOn(); redraw(); }).catch((e) => { U.err = (e && e.message) || 'The headset didn’t connect.'; redraw(); }); });
  OS.act('cns-open', (el) => { U.open = el.dataset.id; OS.render(); });
  OS.act('cns-back', () => { U.open = null; OS.render(); });
  OS.act('cns-save', () => { if (!LAST || LAST.demo) return; const { unsaved, demo, ...x } = LAST; void unsaved; void demo; x.rows = thin(x.rows); if (save((d) => { d.sessions.push(x); })) { LAST = null; U.open = x.id; OS.toast('Session saved on this device'); } OS.render(); });
  OS.act('cns-drop', () => { LAST = null; U.open = null; U.tab = 'live'; OS.render(); });
  OS.act('cns-del', (el) => { const X = read().sessions.find((x) => x.id === el.dataset.id); if (!X || !window.confirm(`Delete “${X.name}”? This can’t be undone.`)) return; save((d) => { d.sessions = d.sessions.filter((x) => x.id !== X.id); }); U.open = null; OS.render(); });
  OS.act('cns-csv', (el) => { const X = read().sessions.find((x) => x.id === el.dataset.id); if (X) give(`myo-nervous-system-${X.d}.csv`, csv(X), 'text/csv'); });
  OS.act('cns-export', (f) => { const c = String(new FormData(f).get('code') || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 20) || 'P01'; save((d) => { d.code = c; }); give(`myo-cns-${c}-${dayKey()}.json`, JSON.stringify(pack2(), null, 1), 'application/json'); });
  [['cns-a', 'a'], ['cns-b', 'b'], ['cns-act', 'act']].forEach(([n, k]) => OS.change(n, (el) => { U[k] = el.value; OS.render(); })); OS.change('cns-lag', (el) => { U.lag = +el.value || 0; OS.render(); });
  OS.act('cns-study', (f) => { const x = new FormData(f), t = (k, n) => String(x.get(k) || '').replace(/[<>]/g, '').trim().slice(0, n), n = clamp(+x.get('n') || 8, 6, 12), order = []; if (!t('q', 120) || !t('a', 40) || !t('b', 40)) return; for (let i = 0; i < n; i++) { const z = Math.random() < 0.5 ? 0 : 1; order.push(z, 1 - z); } save((d) => { d.study = { id: newId(), q: t('q', 120), a: t('a', 40), b: t('b', 40), out: mOf(x.get('out'))[0], order, made: dayKey() }; }); OS.toast('Study set'); OS.render(); });
  OS.act('cns-st-stop', () => { if (!window.confirm('Stop this study early? You’ll see the result so far, marked as stopped early.')) return; save((d) => { d.study.stop = true; }); OS.render(); });
  OS.act('cns-st-end', () => { save((d) => { d.past.push({ ...d.study, done: true }); d.past = d.past.slice(-20); d.study = null; }); OS.render(); });

  OS.cns = { holds: () => !!S || location.hash.slice(1) === 'cnslab', read, start, finish, phase, mark, hrvOf, dfa1, steady, cadence, together, change, pairTest, summary, thin, csv, pack: pack2, series, studyResult, states, step, get session() { return S; }, get last() { return LAST; }, get running() { return !!S && !S.demo; },
    status() { if (S) return [`Recording ${S.name}`, 'good']; const n = read().sessions.length; return [n ? `${n} session${n === 1 ? '' : 's'} saved` : 'Follow your nervous system through any activity', 'muted']; } };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — MACHINE ENGINE: the calculations and rules behind Nerve to machine (js/rig.js), with no screens and nothing stored ═══
   Recordings  · one file format for a machine and body sensors on one clock (time_s, force_left_n, force_right_n, position_m
                 or angle_rad, emg*_uv, eeg*_uv, ecog*_uv or
                 lfp*_uv, meg*_ft, hbo*_um), clock matching from shared marks, load cell calibration
   A set       · reps found from position, then speed, force, work, power, time under tension, left-right share, force by
                 part of the range, muscle signal per rep
   Brain and nerve · steady-hold test (force steadiness, muscle-to-force delay, coherence between brain and muscle signals
                 with a corrected 95% limit), motor unit firing from a decomposed high-density file, voluntary activation
   Next set    · decide(): load, reps, rest and bias from the set, the goal and today's state, with its reasons
   Safety      · RIGHTS (what each signal may ask for), validate() for messages and gate(), the reference for the check the
                 machine itself must run. The gate is a design reference, not certified safety software.
   Numbers marked "start" are starting values to be tested on the first machines, not proven thresholds. */
(function () {
  'use strict';
  const mean = (a) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i]; return a.length ? s / a.length : NaN; };
  const sd = (a) => { if (a.length < 2) return 0; const m = mean(a); let s = 0; for (let i = 0; i < a.length; i++) s += (a[i] - m) ** 2; return Math.sqrt(s / (a.length - 1)); };
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), fin = (v) => typeof v === 'number' && Number.isFinite(v);
  const pct = (a, p) => { const b = Float64Array.from(a).sort(); return b[Math.min(b.length - 1, Math.floor(p * b.length))]; };
  const maxOf = (a) => { let m = -Infinity; for (let i = 0; i < a.length; i++) if (a[i] > m) m = a[i]; return m; };

  /* ── the machines. assist: the stack helps the lift, so less of it is harder. drive: who changes the load ── */
  const MACHINES = [
    { id: 'aps', n: 'APS Machine', what: 'Assisted Pistol Squat Machine', assist: true, first: 'ecc', turn: false, drive: 'manual', minRom: 0.1, bias: ['Side', 'Lowering speed', 'Part of the range'],
      need: [['Force', 'A load cell under each foot position, and one in line with the assist cable', false], ['Position', 'LiDAR is on the parts list. Add an encoder on the stack for clean speed', true], ['Load in use', 'Magnet and Hall sensor on the stack pin', false], ['Screen', 'On the parts list', true], ['Controller, clock and radio', 'Real-time controller with a shared sync line', false]] },
    { id: 'iso', n: 'ISO Flow', what: 'Isometric Flow Machine, for rotational core holds and controlled turns', iso: true, assist: false, first: 'con', turn: true, drive: 'manual', minRom: 0.3, bias: ['Turning direction', 'Angle of the hold', 'Return speed'],
      need: [['Torque', 'A torque sensor at the pivot, or a load cell in the bar at a known distance', false], ['Angle', 'An absolute encoder at the pivot', false], ['Load in use', 'Magnet and Hall sensor on the stack pin', false], ['Screen', 'On the parts list', true], ['Controller, clock and radio', 'The same board as the APS Machine', false]] },
    { id: 'free', n: 'Dumbbells or a rack', what: 'Free weights, including Dumbbell Hangers', assist: false, first: 'ecc', turn: false, drive: 'manual', minRom: 0.1, bias: ['Side', 'Lowering speed'],
      need: [['Force', 'A force plate under the feet, or work it out from the weight and its motion', false], ['Position', 'A bar sensor or a camera', false]] },
    { id: 'apex', n: 'AHT Apex', what: 'Powered suit, prototype concept', assist: true, first: 'ecc', turn: false, drive: 'motor', minRom: 0.1, bias: ['Side', 'Joint', 'Lowering', 'Part of the range'],
      need: [['Joint torque and angle', 'In the suit design', true], ['Muscle sleeves', 'In the suit design, 8 channels each', true], ['Safety controllers', 'In the suit design. The suit can refuse any request', true]] }
  ];
  const machine = (id) => MACHINES.find((m) => m.id === id) || MACHINES[0];

  /* ── goals: speed-loss stop (%), rest (s), reps, slowest useful lowering (s). All start values ── */
  const GOALS = [
    { id: 'strength', n: 'Strength', vl: 20, rest: 180, reps: 5, ecc: 2 }, { id: 'muscle', n: 'Muscle size', vl: 30, rest: 120, reps: 10, ecc: 2 },
    { id: 'power', n: 'Speed and power', vl: 10, rest: 180, reps: 4, ecc: 1 }, { id: 'skill', n: 'Control and technique', vl: 10, rest: 90, reps: 6, ecc: 3 }
  ];
  const goal = (id) => GOALS.find((g) => g.id === id) || GOALS[0];

  /* ── what each signal may ask for. Anything not listed is refused. A brain signal can stop a set and nothing else ── */
  const RIGHTS = { machine: ['stop', 'easier', 'harder', 'rest'], member: ['stop', 'easier', 'harder', 'rest'], emg: ['stop', 'easier', 'rest'], motion: ['stop', 'easier'], heart: ['stop', 'easier', 'rest'], eeg: ['stop'], implant: ['stop'], wrist: ['stop', 'easier', 'rest'], meg: [], light: [], sound: [], lab: [], stim: [] };
  const BCI = ['eeg', 'ear', 'meg', 'light', 'sound', 'wrist', 'implant'];   // kinds a brain or nerve message may carry

  /* ── filters and spectrum ── */
  function lp(x, fc, fs) {   // second-order Butterworth, run forwards and backwards so nothing shifts in time
    if (fc >= fs * 0.45) return Float64Array.from(x);
    const k = Math.tan((Math.PI * fc) / fs), q = Math.SQRT2, a0 = 1 + q * k + k * k, b0 = (k * k) / a0, b1 = 2 * b0, a1 = (2 * (k * k - 1)) / a0, a2 = (1 - q * k + k * k) / a0;
    const run = (u) => { const y = new Float64Array(u.length); let x1 = u[0], x2 = u[0], y1 = u[0], y2 = u[0]; for (let i = 0; i < u.length; i++) { const v = b0 * u[i] + b1 * x1 + b0 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = u[i]; y2 = y1; y1 = v; y[i] = v; } return y; };
    return run(run(Float64Array.from(x)).reverse()).reverse();
  }
  function fft(re, im) {
    const n = re.length; for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
    for (let L = 2; L <= n; L <<= 1) { const a = (-2 * Math.PI) / L, h = L >> 1; for (let s = 0; s < n; s += L) for (let k = 0; k < h; k++) { const c = Math.cos(a * k), d = Math.sin(a * k), p = s + k, q = p + h, xr = re[q] * c - im[q] * d, xi = re[q] * d + im[q] * c; re[q] = re[p] - xr; im[q] = im[p] - xi; re[p] += xr; im[p] += xi; } }
  }
  // magnitude-squared coherence, separate Hann windows of about a second; the limit is corrected for every frequency looked at
  function coherence(a, b, fs, lo = 13, hi = 32) {
    let N = 64; while (N * 2 <= fs * 1.1) N *= 2; const L = Math.floor(Math.min(a.length, b.length) / N);
    if (L < 20) return { ok: false, why: 'A steady hold of at least 20 seconds is needed.' };
    const H = N / 2 + 1, pa = new Float64Array(H), pb = new Float64Array(H), cr = new Float64Array(H), ci = new Float64Array(H);
    for (let s = 0; s < L; s++) {
      const f = (x) => { const r = new Float64Array(N), i = new Float64Array(N); let m = 0; for (let k = 0; k < N; k++) m += x[s * N + k]; m /= N; for (let k = 0; k < N; k++) r[k] = (x[s * N + k] - m) * (0.5 - 0.5 * Math.cos((2 * Math.PI * k) / (N - 1))); fft(r, i); return [r, i]; };
      const [ar, ai] = f(a), [br, bi] = f(b);
      for (let k = 0; k < H; k++) { pa[k] += ar[k] ** 2 + ai[k] ** 2; pb[k] += br[k] ** 2 + bi[k] ** 2; cr[k] += ar[k] * br[k] + ai[k] * bi[k]; ci[k] += ai[k] * br[k] - ar[k] * bi[k]; }
    }
    const df = fs / N, C = [], all = []; let pk = null;
    for (let k = 1; k < H && k * df <= 60; k++) { const v = pa[k] && pb[k] ? (cr[k] ** 2 + ci[k] ** 2) / (pa[k] * pb[k]) : 0, q = { f: k * df, v }; all.push(q); if (q.f >= lo && q.f <= hi) { C.push(q); if (!pk || v > pk.v) pk = q; } }
    const limit = 1 - Math.pow(0.05 / C.length, 1 / (L - 1));
    return { ok: true, L, limit, peak: pk, linked: pk.v > limit, all };
  }

  /* ── recordings ── */
  const COLS = [[/^time_s$/, 't'], [/^force_left_n$/, 'L'], [/^force_right_n$/, 'R'], [/^force_n$/, 'F'], [/^torque_nm$/, 'F', true], [/^position_m$/, 'x'], [/^angle_rad$/, 'x', true], [/^emg\w*_uv$/, 'emg'], [/^eeg\w*_uv$/, 'brain'], [/^meg\w*_ft$/, 'brain'], [/^(ecog|lfp|seeg)\w*_uv$/, 'brain'], [/^hbo\w*_um$/, 'light']];
  const HEAD_ISO = 'time_s,torque_nm,angle_rad,emg_oblique_uv,eeg_cz_uv';
  const HEAD = 'time_s,force_left_n,force_right_n,position_m,emg_quad_uv,eeg_cz_uv';
  function recording(T) {   // T: { names, cols } from a table reader
    const D = { emg: [], brain: [], light: [], turn: false }, extra = [], seen = {};
    for (let i = 0; i < T.names.length; i++) {
      const nm = T.names[i].trim().toLowerCase(), m = COLS.find(([r]) => r.test(nm)); if (!m) { extra.push(T.names[i]); continue; }
      if (['emg', 'brain', 'light'].includes(m[1])) D[m[1]].push({ n: nm.replace(/_(uv|ft|um)$/, '').replace(/_/g, ' '), y: T.cols[i] }); else { if (seen[m[1]]) return { ok: false, why: `Two columns hold the same thing: ${nm}.` }; seen[m[1]] = 1; D[m[1]] = T.cols[i]; if (m[2]) D.turn = true; }
    }
    if (!D.t) return { ok: false, why: 'There is no time_s column. Use the column names in the template, units included.' };
    if (!!D.L !== !!D.R) return { ok: false, why: 'Force from one side only. Add the other side, or name the column force_n.' };
    const n = D.t.length; if (n < 50) return { ok: false, why: 'The recording is too short.' };
    let worst = 0; for (let i = 1; i < n; i++) { const d = D.t[i] - D.t[i - 1]; if (!(d > 0)) return { ok: false, why: `Time stops or runs backwards at row ${i + 2}.` }; if (d > worst) worst = d; }
    const fs0 = (n - 1) / (D.t[n - 1] - D.t[0]);
    if (worst > Math.max(0.1, 5 / fs0)) return { ok: false, why: `There is a gap of ${worst.toFixed(2)} seconds in the recording.` };
    if (fs0 < 50) return { ok: false, why: `Only ${Math.round(fs0)} readings a second. At least 50 are needed, and 1,000 for muscle signals.` };
    const fs = Math.abs(fs0 - Math.round(fs0)) < 0.5 ? Math.round(fs0) : fs0, m = Math.floor((D.t[n - 1] - D.t[0]) * fs) + 1, t0 = D.t[0]; let bad = null;
    const even = (y, nm) => { const o = new Float64Array(m); let j = 0; for (let i = 0; i < m; i++) { const t = t0 + i / fs; while (j < n - 2 && D.t[j + 1] < t) j++; const u = clamp((t - D.t[j]) / (D.t[j + 1] - D.t[j]), 0, 1), v = y[j] * (1 - u) + y[j + 1] * u; if (!Number.isFinite(v)) { bad = bad || nm; o[i] = 0; } else o[i] = v; } return o; };
    ['L', 'R', 'F', 'x'].forEach((k) => { if (D[k]) D[k] = even(D[k], k === 'x' ? 'position' : 'force'); }); D.emg.forEach((c) => { c.y = even(c.y, c.n); }); D.brain.concat(D.light).forEach((c) => { c.y = even(c.y, c.n); });
    if (bad) return { ok: false, why: `Some ${bad} readings are missing or not numbers.` };
    if (D.L) D.F = D.L.map((v, i) => v + D.R[i]);
    if (!D.F) return { ok: false, why: 'There is no force column. Position alone can’t show force or tension.' };
    delete D.t; return Object.assign(D, { ok: true, fs, n: m, dur: m / fs, extra });
  }
  // two recorders, the same events marked on both: clock b = rate × clock a + shift
  function align(a, b) {
    if (a.length !== b.length || a.length < 3) return { ok: false, why: 'Mark the same three or more events on both recorders.' };
    const ma = mean(a), mb = mean(b); let sxy = 0, sxx = 0; a.forEach((v, i) => { sxy += (v - ma) * (b[i] - mb); sxx += (v - ma) ** 2; }); if (!sxx) return { ok: false, why: 'The marks are all at the same time.' };
    const rate = sxy / sxx, shift = mb - rate * ma, off = maxOf(a.map((v, i) => Math.abs(b[i] - rate * v - shift))) * 1000;
    return { ok: true, rate, shift, off, ppm: (rate - 1) * 1e6, good: off <= 5 && Math.abs(rate - 1) < 0.01 };
  }
  // load cell check: known forces against readings, worst error as a share of the largest known force
  function calibrate(known, read) {
    if (known.length !== read.length || new Set(known).size < 3) return { ok: false, why: 'Use at least three different known loads, zero included.' };
    const mk = mean(known), mr = mean(read); let sxy = 0, sxx = 0; read.forEach((v, i) => { sxy += (v - mr) * (known[i] - mk); sxx += (v - mr) ** 2; }); if (!sxx) return { ok: false, why: 'The readings never change.' };
    const gain = sxy / sxx, zero = mk - gain * mr, err = (maxOf(known.map((k, i) => Math.abs(gain * read[i] + zero - k))) / maxOf(known)) * 100;
    return { ok: true, gain, zero, err, pass: err <= 2 };
  }

  /* ── one set ── */
  function turns(x, thr) {   // alternating lows and highs that differ by at least thr
    const P = []; let lo = 0, hi = 0, dir = 0;
    for (let i = 1; i < x.length; i++) {
      if (x[i] > x[hi]) hi = i; if (x[i] < x[lo]) lo = i;
      if (dir >= 0 && x[hi] - x[i] >= thr) { P.push([hi, 1]); lo = i; hi = i; dir = -1; } else if (dir <= 0 && x[i] - x[lo] >= thr) { P.push([lo, 0]); hi = i; lo = i; dir = 1; }
    }
    if (dir > 0) P.push([hi, 1]); else if (dir < 0) P.push([lo, 0]); return P;
  }
  function analyse(D, o = {}) {
    if (!D.x) return { ok: false, why: 'There is no position column, so reps and speed can’t be found.' };
    const fs = D.fs, x = lp(D.x, 6, fs), F = lp(D.F, 20, fs), n = x.length, v = new Float64Array(n); for (let i = 1; i < n - 1; i++) v[i] = ((x[i + 1] - x[i - 1]) * fs) / 2;
    const span = pct(x, 0.98) - pct(x, 0.02), minRom = o.minRom || (D.turn ? 0.3 : 0.1); if (span < minRom) return { ok: false, why: 'Nothing moved far enough to count as a rep.' };
    const P = turns(x, Math.max(minRom, span * 0.4)), first = o.first || 'ecc', reps = [];
    const move = (a, b) => { let pk = 0; for (let i = a; i <= b; i++) pk = Math.max(pk, Math.abs(v[i])); let s = a, e = b; while (s < e && Math.abs(v[s]) < pk * 0.05) s++; while (e > s && Math.abs(v[e]) < pk * 0.05) e--; return { s, e, pk, t: (e - s) / fs, d: Math.abs(x[e] - x[s]) }; };
    const avg = (y, a, b) => { let s = 0; for (let i = a; i <= b; i++) s += y[i]; return s / (b - a + 1); };
    for (let i = 0; i < P.length - 1; i++) {
      if (P[i][1] !== 0) continue; const c = move(P[i][0], P[i + 1][0]); if (!(c.t > 0)) continue;
      const pair = first === 'ecc' ? (i > 0 ? [P[i - 1][0], P[i][0]] : null) : i + 2 < P.length ? [P[i + 1][0], P[i + 2][0]] : null, e = pair ? move(...pair) : null;
      let work = 0; for (let k = c.s + 1; k <= c.e; k++) work += ((F[k] + F[k - 1]) / 2) * (x[k] - x[k - 1]);
      const lo = x[P[i][0]], rom = x[P[i + 1][0]] - lo, th = [[0, 0], [0, 0], [0, 0]]; for (let k = c.s; k <= c.e; k++) { const q = clamp(Math.floor(((x[k] - lo) / rom) * 3), 0, 2); th[q][0] += F[k]; th[q][1]++; }
      const r = { s: c.s, e: c.e, a: Math.min(c.s, e ? e.s : c.s), z: Math.max(c.e, e ? e.e : c.e), v: c.d / c.t, pv: c.pk, rom, con: c.t, ecc: e ? e.t : null, F: avg(F, c.s, c.e), eF: e ? avg(F, e.s, e.e) : null, pF: maxOf(F.subarray(c.s, c.e + 1)), work, power: work / c.t, thirds: th.map((q) => (q[1] ? q[0] / q[1] : null)) };
      if (D.L) { r.L = avg(D.L, c.s, c.e); r.R = avg(D.R, c.s, c.e); } reps.push(r);
    }
    if (!reps.length) return { ok: false, why: 'No complete rep was found.' };
    const vs = reps.map((r) => r.v), best = maxOf(vs), a = reps[0].a, z = maxOf(reps.map((r) => r.z)), top = maxOf(F.subarray(a, z + 1)), eccs = reps.filter((r) => r.ecc != null).map((r) => r.ecc); let tut = 0, imp = 0; for (let i = a; i <= z; i++) if (F[i] > top * 0.1) { tut += 1 / fs; imp += F[i] / fs; }
    const S = { ok: true, n: reps.length, reps, x, F, fs, turn: !!D.turn, v: mean(vs), best, first: vs[0], vloss: reps.length > 1 ? ((best - vs[vs.length - 1]) / best) * 100 : null, F0: mean(reps.map((r) => r.F)), pF: maxOf(reps.map((r) => r.pF)), work: reps.reduce((s, r) => s + r.work, 0), power: mean(reps.map((r) => r.power)), tut, imp, rom: mean(reps.map((r) => r.rom)), romCv: reps.length > 1 ? (sd(reps.map((r) => r.rom)) / mean(reps.map((r) => r.rom))) * 100 : null, con: mean(reps.map((r) => r.con)), ecc: eccs.length ? mean(eccs) : null, eccLoad: null, imb: null, weak: null, emg: [] };
    const ef = reps.filter((r) => r.eF != null); if (ef.length) S.eccLoad = (mean(ef.map((r) => r.eF)) / mean(ef.map((r) => r.F))) * 100;
    const T3 = [0, 1, 2].map((k) => mean(reps.map((r) => r.thirds[k]).filter(fin))); S.thirds = T3.map((q) => (q / S.F0) * 100);
    if (D.L) { const l = mean(reps.map((r) => r.L)), r = mean(reps.map((q) => q.R)), b = Math.max(l, r); S.L = l; S.R = r; S.imb = b > 0 ? (Math.abs(l - r) / b) * 100 : null; S.weak = l < r ? 'left' : 'right'; }
    const E = o.emg; if (E) D.emg.forEach((c) => {
      const A = E(c.y, fs, c.n); if (!A.ok) return; const ref = (o.ref || {})[c.n], per = reps.map((r) => (avg(A.env, r.s, r.e) / (ref || A.peak)) * 100), k = Math.min(2, per.length >> 1);
      S.emg.push({ n: c.n, per, ref: !!ref, mean: mean(per), rise: k ? (mean(per.slice(-k)) / mean(per.slice(0, k)) - 1) * 100 : null, mdf: A.change, env: A.env });
    });
    return S;
  }
  // straight-line force and speed: needs three loads that are clearly apart
  function profile(pts) {
    const p = pts.filter((q) => q.F > 0 && q.v > 0); if (p.length < 3) return { ok: false, why: 'Three sets at clearly different loads are needed.' };
    const f = p.map((q) => q.F), v = p.map((q) => q.v), mf = mean(f), mv = mean(v); if (maxOf(f) < 1.2 * -maxOf(f.map((q) => -q))) return { ok: false, why: 'The loads are too close together. Spread them out by at least 20%.' };
    let sxy = 0, sxx = 0, syy = 0; p.forEach((q) => { sxy += (q.v - mv) * (q.F - mf); sxx += (q.v - mv) ** 2; syy += (q.F - mf) ** 2; }); const b = sxx ? sxy / sxx : 0; if (!(b < 0)) return { ok: false, why: 'Speed didn’t fall as force rose, so these sets don’t describe a limit. Lift each rep as fast as you can.' };
    const F0 = mf - b * mv, V0 = -F0 / b; return { ok: true, F0, V0, P: (F0 * V0) / 4, r2: (sxy * sxy) / (sxx * syy), pts: p };
  }

  /* ── the steady hold, motor units and lab tests ── */
  function hold(D, emg) {
    const fs = D.fs, F = lp(D.F, 15, fs), pk = pct(F, 0.98); if (!(pk > 0)) return { ok: false, why: 'No force was recorded.' };
    let bs = 0, be = 0, s = -1; for (let i = 0; i <= F.length; i++) { const on = i < F.length && F[i] > pk * 0.7; if (on && s < 0) s = i; else if (!on && s >= 0) { if (i - s > be - bs) { bs = s; be = i; } s = -1; } }
    const a = bs + Math.round(fs), z = be - Math.round(fs * 0.5); if ((z - a) / fs < 5) return { ok: false, why: 'Hold steadily for at least 5 seconds, or 20 to look for a brain-to-muscle link.' };
    const P = F.slice(a, z), k5 = Math.max(1, Math.round(P.length / 5)), out = { ok: true, dur: (z - a) / fs, full: (be - bs) / fs, fade: (1 - mean(P.slice(-k5)) / mean(P.slice(0, k5))) * 100, imp: mean(F.subarray(bs, be)) * ((be - bs) / fs), angle: D.x ? mean(D.x.subarray(a, z)) : null, F: mean(P), cv: (sd(P) / mean(P)) * 100, peak: pk, delay: null, links: [], linkWhy: '', light: [], lightWhy: '' };
    // light sensors follow blood oxygen, which lags by seconds: the end of the hold against quiet time before it
    if ((D.light || []).length) { if (bs < 5 * fs || out.dur < 15) out.lightWhy = 'Light sensors need 5 quiet seconds first and a hold of at least 15.'; else D.light.forEach((c) => out.light.push({ n: c.n, by: mean(c.y.subarray(z - Math.round(8 * fs), z)) - mean(c.y.subarray(0, bs - Math.round(0.5 * fs))) })); }
    const q = Math.round(fs * 0.5); if (emg && D.emg.length && a > 2 * q) {   // muscle switches on, then force rises
      const A = emg(D.emg[0].y, fs, D.emg[0].n), base = Array.from(D.F.slice(0, q)), thr = mean(base) + Math.max(3 * sd(base), pk * 0.02); let f = -1; for (let i = q; i < a; i++) if (D.F[i] > thr) { f = i; break; }
      if (A.ok && fs >= 500 && A.onset != null && f > 0) { const d = f / fs - A.onset; if (d > 0 && d < 0.3) out.delay = d * 1000; }
    }
    if (D.brain.length && D.emg.length) {
      if (fs < 200) out.linkWhy = 'At least 200 readings a second are needed to compare brain and muscle signals.';
      else D.brain.forEach((b) => D.emg.forEach((m) => { const c = coherence(b.y.slice(a, z), m.y.slice(a, z).map(Math.abs), fs); if (c.ok) out.links.push({ b: b.n, m: m.n, ...c }); else out.linkWhy = c.why; }));
      // several pairs looked at: share the 5% between them
      const k = out.links.length; if (k > 1) out.links.forEach((c) => { const bins = c.all.filter((r) => r.f >= 13 && r.f <= 32).length; c.limit = 1 - Math.pow(0.05 / (bins * k), 1 / (c.L - 1)); c.linked = c.peak.v > c.limit; });
    } else out.linkWhy = 'The file needs a brain channel and a muscle channel on the same clock.';
    return out;
  }
  // spikes: [[unit, seconds]]. D (optional) adds the force at which each unit starts, as a share of peak force or a stored maximum
  function units(spikes, D, max) {
    const by = {}; spikes.forEach(([u, t]) => { if (fin(t)) (by[u] = by[u] || []).push(t); }); const F = D && D.F ? lp(D.F, 15, D.fs) : null, top = max || (F ? maxOf(F) : null), out = [];
    Object.entries(by).forEach(([id, raw]) => { const t = raw.slice().sort((p, q) => p - q), g = t.slice(1).map((q, i) => q - t[i]).filter((q) => q > 0.02 && q < 0.25); if (g.length < 10) return; let st = null; for (let i = 0; i + 2 < t.length; i++) if (t[i + 1] - t[i] < 0.25 && t[i + 2] - t[i + 1] < 0.25) { st = t[i]; break; }
      const i = F && st != null ? Math.round(st * D.fs) : -1; out.push({ id, n: t.length, rate: 1 / mean(g), cv: (sd(g) / mean(g)) * 100, at: i >= 0 && i < F.length ? (F[i] / top) * 100 : null }); });
    out.sort((p, q) => (p.at == null ? 0 : p.at - q.at)); return { ok: out.length > 0, why: 'No unit fired steadily enough to read.', list: out, rate: out.length ? mean(out.map((u) => u.rate)) : null };
  }
  const activation = (sup, rest) => (rest > 0 && sup >= 0 && sup <= rest ? (1 - sup / rest) * 100 : null);   // twitch interpolation

  /* ── the next set. c: { S, goal, mach, load, unit, target, today (earlier sets at this exercise and side), ready, hold, pain, off, stim, max } ── */
  function decide(c) {
    const S = c.S, both = (c.side || 'both') === 'both', G = goal(c.goal), M = machine(c.mach), why = [], bias = [], inc = c.unit === 'kg' ? 2.5 : 5, load = +c.load || 0, target = +c.target || G.reps, word = M.assist ? 'assistance' : 'load', same = { stop: false, load, reps: target, rest: G.rest, dir: 0, why, bias };
    if (c.hold) return { stop: true, why: ['Training is paused while you recover from surgery.'], bias, dir: 0 };
    if (c.pain) return { stop: true, why: ['You marked pain. Leave this exercise for today, and get it checked if it’s sharp, new or doesn’t settle.'], bias, dir: 0 };
    if (c.off) return { stop: true, off: true, why: [c.off], bias, dir: 0 };
    const past = (c.today || []).filter((q) => !(q.stim || []).length && q.load === load), ref = past.length ? maxOf(past.map((q) => q.first)) : null, rec = ref ? (S.first / ref) * 100 : null, short = S.n < target, lost = S.vloss;
    // rest: longer when the first rep hadn't come back, or on a low day
    let rest = G.rest; if (rec != null && rec < 95) { rest *= 1.25; why.push(`Your first rep was ${Math.round(100 - rec)}% slower than your best start today at this ${word}, so rest longer.`); } if (c.ready === 'rest') { rest *= 1.25; why.push('Your nervous system signs are low today: longer rest, and nothing gets harder.'); }
    same.rest = clamp(Math.round(rest / 15) * 15, 45, 300);
    if (lost != null && lost > G.vl + 10 || short) { same.dir = -1; why.push(short ? `You did ${S.n} of ${target} reps, so the next set is easier.` : `Speed fell ${Math.round(lost)}%, well past the ${G.vl}% stop for this goal, so the next set is easier.`); }
    else if (lost != null && lost > G.vl) why.push(`Speed fell ${Math.round(lost)}%, past the ${G.vl}% stop for this goal. Keep the ${word} and stop a rep sooner.`), same.reps = Math.max(1, target - 1);
    else {
      const no = c.ready === 'rest' ? '' : (c.stim || []).length ? `This set followed ${c.stim.join(' and ')}, so it can’t show you’re ready for more.` : both && S.imb != null && S.imb > 15 ? `Left and right differ by ${Math.round(S.imb)}%. Even that out first.` : S.romCv != null && S.romCv > 10 ? 'Your range changed from rep to rep. Make it steady first.' : rec != null && rec < 95 ? '' : lost == null ? 'One rep isn’t enough to judge speed loss.' : null;
      if (no === null && lost <= G.vl / 2) { same.dir = 1; why.push(`All ${S.n} reps done with only ${Math.max(0, Math.round(lost))}% speed loss, so there is room to make it harder.`); } else if (no) why.push(no); else if (no === null) why.push(`Speed loss of ${Math.round(lost)}% is where this goal wants it. Repeat the set.`);
    }
    // turn "harder" or "easier" into a number: with an assisting stack, less weight is harder
    if (same.dir && load > 0) {
      const sign = same.dir * (M.assist ? -1 : 1), stepBy = Math.max(inc, Math.round((load * (same.dir > 0 ? 0.025 : 0.05)) / inc) * inc);
      let nx = Math.max(0, load + sign * stepBy); const cap = +c.max || 0;
      if (same.dir > 0 && (stepBy / load) * 100 > 10) { nx = load; same.reps = target + 1; why.push(`The smallest step is more than 10%, so add a rep before changing the ${word}.`); }
      if (cap && (M.assist ? nx < cap : nx > cap)) { nx = cap === load || (M.assist ? load < cap : load > cap) ? load : cap; why.push(`Held at your own ${M.assist ? 'lowest assistance' : 'highest load'}, ${cap} ${c.unit}.`); }
      same.load = nx;
    }
    // bias loading: which side, which phase, which part of the range
    if (both && S.imb != null && S.imb > 10) bias.push(['Side', `Your ${S.weak} side gave ${Math.round(S.imb)}% less force. Start with it, and add one set for that side only if you see this on another day too.`]);
    if (c.other && c.other.F0 > 0) { const d = (1 - Math.min(S.F0, c.other.F0) / Math.max(S.F0, c.other.F0)) * 100; if (d > 10) bias.push([M.id === 'iso' ? 'Turning direction' : 'Side', `The ${S.F0 < c.other.F0 ? c.side : c.other.side} side gave ${Math.round(d)}% less force at the same setting. Start with it next time.`]); }
    if (S.ecc != null && S.ecc < G.ecc * 0.75 && c.goal !== 'power') bias.push(['Lowering', `You lowered in ${S.ecc.toFixed(1)} seconds. Aim for about ${G.ecc}.`]);
    if (c.goal === 'muscle' && S.thirds && S.thirds[0] < 85) bias.push(['Part of the range', 'Force was lowest at the bottom, where the working muscle is longest. Pause there for a second instead of bouncing.']);
    const rise = S.emg.filter((e) => e.rise != null && e.rise > 15 && lost > 10); if (rise.length) why.push(`The muscle signal rose while speed fell (${rise.map((e) => e.n).join(', ')}), a usual sign of fatigue.`);
    same.ratio = S.tut > 0 ? same.rest / S.tut : null; return same;
  }

  /* ── the next hold on an isometric machine. c: { H, goal, load, unit, target (seconds), ready, hold, pain, off, stim, max, side, other } ── */
  function decideHold(c) {
    const H = c.H, G = goal(c.goal), why = [], bias = [], inc = c.unit === 'kg' ? 2.5 : 5, load = +c.load || 0, t = +c.target || 20, out = { stop: false, load, sec: t, rest: G.rest, dir: 0, why, bias };
    if (c.hold) return { stop: true, why: ['Training is paused while you recover from surgery.'], bias, dir: 0 };
    if (c.pain) return { stop: true, why: ['You marked pain. Leave this exercise for today, and get it checked if it’s sharp, new or doesn’t settle.'], bias, dir: 0 };
    if (c.off) return { stop: true, off: true, why: [c.off], bias, dir: 0 };
    const low = c.ready === 'rest', kept = H.full >= t * 0.95; if (low) { out.rest = Math.min(300, Math.round((G.rest * 1.25) / 15) * 15); why.push('Your nervous system signs are low today: longer rest, and nothing gets harder.'); }
    if (H.full < t * 0.8) { out.dir = -1; why.push(`You held for ${Math.round(H.full)} of ${t} seconds, so the next hold is lighter.`); }
    else if (!kept) why.push(`You held for ${Math.round(H.full)} of ${t} seconds. Repeat it and aim for the full time.`);
    else if (H.cv > 5 || H.fade > 10) why.push(H.fade > 10 ? `Your push faded ${Math.round(H.fade)}% by the end. Keep it even before going heavier.` : `Your push wavered by ${H.cv.toFixed(1)}%. Make it steady before going heavier.`);
    else if ((c.stim || []).length) why.push(`This hold followed ${c.stim.join(' and ')}, so it can’t show you’re ready for more.`);
    else if (!low) { out.dir = 1; why.push(`You held the full ${t} seconds, steadily, so there is room to make it harder.`); }
    if (out.dir && load > 0) { const by = Math.max(inc, Math.round((load * 0.05) / inc) * inc), cap = +c.max || 0; if (out.dir > 0 && by / load > 0.1) { out.sec = t + 5; why.push('The smallest step is more than 10%, so hold 5 seconds longer first.'); } else out.load = Math.max(0, load + out.dir * by); if (cap && out.dir > 0 && out.load > cap) { out.load = Math.max(cap, load); why.push(`Held at your own highest load, ${cap} ${c.unit}.`); } }
    else if (out.dir > 0) out.sec = t + 5; else if (out.dir < 0) out.sec = Math.max(5, Math.round(H.full));
    if (c.other && c.other.F > 0) { const d = (1 - Math.min(H.F, c.other.F) / Math.max(H.F, c.other.F)) * 100; if (d > 10) bias.push(['Turning direction', `Turning ${H.F < c.other.F ? c.side : c.other.side} gave ${Math.round(d)}% less torque at the same setting. Start with that direction next time.`]); }
    bias.push(['Angle of the hold', 'A hold builds the most strength near the angle you hold at. Use a second angle on another day to cover more of the turn.']); out.ratio = H.full > 0 ? out.rest / H.full : null; return out;
  }

  /* ── messages between a machine, its sensors and Myo ── */
  const TYPES = { 'mk.hello': ['machine', 'fw', 'cal_day'], 'mk.frame': ['fs', 'x', 'fl', 'fr'], 'mk.state': ['phase', 'load', 'estop', 'fault'], 'sig.emg': ['fs', 'ch'], 'sig.brain': ['fs', 'ch', 'kind'], 'sig.intent': ['kind', 'cls', 'conf'], 'sig.heart': ['bpm'], 'sig.mark': ['label'], 'myo.request': ['ask', 'by'], 'myo.plan': ['load', 'reps', 'rest_s'] };
  function validate(m) {
    if (!m || typeof m !== 'object') return 'not a message'; if (m.v !== 1) return 'unknown version'; if (!Object.prototype.hasOwnProperty.call(TYPES, m.type)) return 'unknown type'; if (!Number.isInteger(m.seq) || m.seq < 0) return 'bad sequence number'; if (!Number.isInteger(m.t_us) || m.t_us < 0) return 'bad time';
    const b = m.body; if (!b || typeof b !== 'object') return 'no body'; const miss = TYPES[m.type].find((k) => b[k] === undefined); if (miss) return `missing ${miss}`;
    if (m.type === 'mk.frame') { if (!(b.fs >= 50 && b.fs <= 4000)) return 'bad sample rate'; const n = Array.isArray(b.x) ? b.x.length : 0; if (!n || n > 4000 || ![b.x, b.fl, b.fr].every((q) => Array.isArray(q) && q.length === n && q.every(fin))) return 'bad samples'; }
    if ((m.type === 'sig.brain' || m.type === 'sig.intent') && !BCI.includes(b.kind)) return 'unknown kind of interface'; if (m.type === 'sig.intent' && !(b.conf >= 0 && b.conf <= 1 && typeof b.cls === 'string')) return 'bad intent';
    if (m.type === 'sig.heart' && !(b.bpm > 25 && b.bpm < 240)) return 'bad pulse'; if (m.type === 'myo.request' && !['stop', 'easier', 'harder', 'rest'].includes(b.ask)) return 'unknown request'; return '';
  }
  // a decoded intention, from any interface: stop is passed on, everything else is only recorded. Easy to trigger on purpose
  const intent = (b) => { const by = b.kind === 'ear' ? 'eeg' : b.kind; return b.cls === 'stop' && b.conf >= 0.5 && (RIGHTS[by] || []).includes('stop') ? { ask: 'stop', by } : null; };
  /* The check the machine runs on every request. q: { ask, by, load, seq, t }  s: { now, last, load, phase, estop, fault, ok (the
     member agreed), assist, drive, helped (set followed stimulation) }  lim: { machine, member }. Stop always wins. */
  function gate(q, s, lim = {}) {
    const no = (why) => ({ do: 'refuse', load: s.load, why }); if (!q || !Object.prototype.hasOwnProperty.call(RIGHTS, q.by)) return no('Unknown source'); if (!RIGHTS[q.by].includes(q.ask)) return no(`${q.by} may not ask for ${q.ask}`);
    if (q.ask === 'stop') return { do: 'stop', load: s.load, why: 'Stop always wins' };
    if (s.estop) return no('Stop button is pressed'); if (s.fault) return no('The machine reports a fault'); if (!s.ok) return no('The member hasn’t agreed');
    if (!(s.now - q.t >= 0 && s.now - q.t <= 500)) return no('Too old'); if (!(q.seq > s.last)) return no('Repeated or out of order'); if (q.ask === 'rest') return { do: 'show', load: s.load, why: 'Rest shown' };
    if (!fin(q.load) || q.load < 0) return no('Not a load'); const harder = s.assist ? q.load < s.load : q.load > s.load; if (q.load === s.load) return no('Already set'); if (harder !== (q.ask === 'harder')) return no('The request and the load disagree');
    if (harder && s.helped) return no('Never harder after stimulation'); if (s.phase !== 'rest' && (harder || s.drive !== 'motor')) return no('Only between sets');
    let v = q.load, lim2 = ''; if (harder) { const step = s.load * 0.1; if (Math.abs(v - s.load) > step + 1e-9) { v = s.load + (s.assist ? -step : step); lim2 = 'Limited to a 10% step'; } if (fin(lim.member) && (s.assist ? v < lim.member : v > lim.member)) { v = lim.member; lim2 = 'Held at the member’s limit'; } if ((s.assist ? v >= s.load : v <= s.load)) return no('Already at the member’s limit'); }
    if (fin(lim.machine) && v > lim.machine) { v = lim.machine; lim2 = 'Held at the machine’s rating'; }
    return { do: s.drive === 'motor' ? 'drive' : 'show', load: v, why: lim2 || 'Allowed' };
  }

  /* ── made-up recordings, for the demo and the tests ── */
  function rng(s) { return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const norm = (r) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
  function demoSet(o = {}) {   // squat-like: down, up, short pause. Each lift is a little slower than the last
    const fs = o.fs || 1000, N = o.reps || 6, rom = o.rom || 0.45, base = o.F || 780, left = o.left == null ? 0.46 : o.left, loss = o.loss == null ? 0.16 : o.loss, seg = [], r = rng(o.seed || 7); seg.push([1, 0]);
    for (let i = 0; i < N; i++) { const up = (o.con || 0.9) / (1 - (loss * i) / Math.max(1, N - 1)); seg.push([o.ecc || 1.7, -1], [0.15, 0], [up, 1], [0.6, 0]); } seg.push([0.6, 0]);
    const n = Math.round(seg.reduce((s, q) => s + q[0], 0) * fs), x = new Float64Array(n), act = new Float64Array(n); let i = 0, p = rom, rep = 0;
    seg.forEach(([T, d]) => { const k = Math.round(T * fs), p0 = p; for (let j = 0; j < k && i < n; j++, i++) { const u = j / k; x[i] = p0 + d * rom * (u - Math.sin(2 * Math.PI * u) / (2 * Math.PI)); act[i] = d > 0 ? 0.6 + 0.04 * rep : d < 0 ? 0.3 : 0.08; } if (d) p = p0 + d * rom; if (d > 0) rep++; }); while (i < n) { x[i] = p; act[i++] = 0.08; }
    const xs = lp(x, 8, fs), F = new Float64Array(n), L = new Float64Array(n), R = new Float64Array(n), y = new Float64Array(n); let h1 = 0, h0 = 0; const as = lp(act, 5, fs);
    for (let j = 0; j < n; j++) { const a = j && j < n - 1 ? (xs[j + 1] - 2 * xs[j] + xs[j - 1]) * fs * fs : 0; F[j] = base + (base / 9.81) * a + norm(r) * 2; L[j] = F[j] * left; R[j] = F[j] - L[j]; const w = norm(r); h1 = 0.75 * h1 + 0.25 * w; h0 = 0.95 * h0 + 0.05 * h1; y[j] = (h1 - h0) * 600 * as[j] + norm(r) * 2; }
    return { ok: true, fs, n, dur: n / fs, x: xs, F, L, R, emg: [{ n: 'thigh', y }], brain: [], turn: false, extra: [] };
  }
  function demoTurn() { const D = demoHold({ seed: 9 }), n = 24 * D.fs; ['F'].forEach((k) => { D[k] = D[k].slice(0, n).map((v) => v * 0.2); }); return { ...D, n, dur: 24, x: new Float64Array(n).fill(0.35), turn: true, emg: [{ n: 'side of the trunk', y: D.emg[0].y.slice(0, n) }], brain: [] }; }
  function demoHold(o = {}) {   // a 40-second push with a shared 21 Hz rhythm in the brain and muscle signals
    const fs = 1000, n = 44 * fs, r = rng(o.seed || 5), link = o.link == null ? 1 : o.link, F = new Float64Array(n), e = new Float64Array(n), b = new Float64Array(n); let q1 = 0, q2 = 0; const k = 2 * Math.cos((2 * Math.PI * 21) / fs) * 0.985, k2 = -0.985 * 0.985;
    for (let i = 0; i < n; i++) { const t = i / fs, s = k * q1 + k2 * q2 + norm(r); q2 = q1; q1 = s; const on = t < 2 ? 0 : 1, f = t < 2.06 ? 0 : 1 - Math.exp(-(t - 2.06) / 0.25); F[i] = f * 300 + Math.sin(2 * Math.PI * 0.7 * t) * 4 * f + norm(r) * 0.6; e[i] = norm(r) * (on * 60 * Math.max(0.1, 1 + link * 0.05 * s) + 2); b[i] = link * s * 0.06 + norm(r) * 12; }
    return { ok: true, fs, n, dur: 44, F, emg: [{ n: 'thigh', y: e }], brain: [{ n: 'eeg cz', y: b }], turn: false, extra: [] };
  }
  function demoUnits() { const r = rng(3), S = []; [[2.3, 14], [2.5, 12.5], [2.8, 11], [3.1, 9.5]].forEach(([t0, hz], u) => { for (let t = t0; t < 40; t += (1 / hz) * (1 + 0.12 * norm(r))) S.push([`unit ${u + 1}`, t]); }); return S; }

  OS.rigcore = { MACHINES, GOALS, RIGHTS, BCI, TYPES, intent, HEAD, HEAD_ISO, machine, goal, lp, coherence, recording, align, calibrate, analyse, profile, hold, units, activation, decide, decideHold, demoTurn, validate, gate, demoSet, demoHold, demoUnits, mean };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — NERVE TO MACHINE: the training layer for Merakinetics machines, from brain signal to load on the stack ═══
   Set         · one set from a machine recording: speed, force, work, power, time under tension, side, range and muscle
                 signal for every rep, then the next set (load, reps, rest, bias) with its reasons
   Brain to muscle · a steady hold read for a shared brain and muscle rhythm (EEG or MEG with EMG), motor unit firing from
                 high-density electrodes, and results from a lab (magnetic stimulation, nerve tests)
   Signals     · every device that can feed a set, whether it works today, and what it may ask the machine to do
   Machines    · what each machine needs to measure, load cell checks, clock matching and the safety rules
   The calculations and rules are in js/rigcore.js. Myo suggests and the person sets the machine. Myo never starts, sets or
   times a stimulator (magnetic, PEMF, electrical): their sessions are only noted beside a set, and a set done after one
   never leads to a harder one. No diagnosis. No Merakinetics machine sends live data yet: files and a demo work today.
   Privacy: this device only (localStorage "myo-rig"), in "Download my data", removed by "Delete my data". Raw recordings are
   read in memory and never stored or sent. Never sent to Myo AI. Web only. */
(function () {
  'use strict';
  const { esc, dayKey, uid } = OS, C = OS.rigcore, KEY = 'myo-rig', today = () => dayKey();
  const txt = (v, n) => String(v == null ? '' : v).replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, n), num = (v) => { const s = String(v == null ? '' : v).trim().replace(',', '.'); return s !== '' && Number.isFinite(+s) ? +s : null; };
  const f0 = (v) => (Number.isFinite(v) ? Math.round(v).toLocaleString('en-US') : '–'), f1 = (v) => (Number.isFinite(v) ? v.toFixed(1) : '–'), f2 = (v) => (Number.isFinite(v) ? v.toFixed(2) : '–'), r3 = (v) => (Number.isFinite(v) ? +v.toFixed(3) : null), n1 = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`, fd = (d) => (OS.fmtDate ? OS.fmtDate(d) : d), pm = (id) => `https://pubmed.ncbi.nlm.nih.gov/${id}/`;
  const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
  const SIDES = { aps: [['left', 'Left leg'], ['right', 'Right leg']], iso: [['left', 'Turning left'], ['right', 'Turning right']], free: [['both', 'Both sides'], ['left', 'Left'], ['right', 'Right']], apex: [['both', 'Both sides'], ['left', 'Left'], ['right', 'Right']] };
  const blank = () => ({ v: 1, mach: 'aps', goal: 'strength', load: 60, unit: 'lb', reps: 6, side: 'left', max: null, sets: [], labs: [], ref: {}, cal: {}, max_n: null, sec: 20, holds: [] });
  const pick = (v, L, d) => (L.includes(v) ? v : d);
  function shape(o) {
    const b = blank(); if (!o || typeof o !== 'object') return b; const d = { ...b };
    d.mach = pick(o.mach, C.MACHINES.map((m) => m.id), b.mach); d.goal = pick(o.goal, C.GOALS.map((g) => g.id), b.goal); d.unit = o.unit === 'kg' ? 'kg' : 'lb'; d.side = pick(o.side, SIDES[d.mach].map((s) => s[0]), SIDES[d.mach][0][0]);
    d.load = Math.min(2000, Math.max(0, num(o.load) || 0)); d.reps = Math.min(50, Math.max(1, Math.round(num(o.reps) || b.reps))); d.max = num(o.max) > 0 ? num(o.max) : null;
    d.sets = (Array.isArray(o.sets) ? o.sets : []).filter((s) => s && /^\d{4}-\d\d-\d\d$/.test(s.d) && s.n > 0 && Number.isFinite(s.v) && Number.isFinite(s.first) && Number.isFinite(s.F0)).slice(-400).map((s) => ({ ...s, stim: (Array.isArray(s.stim) ? s.stim : []).map((x) => txt(x, 30)) }));
    d.labs = (Array.isArray(o.labs) ? o.labs : []).filter((l) => l && /^\d{4}-\d\d-\d\d$/.test(l.d)).slice(-100);
    d.sec = Math.min(120, Math.max(5, Math.round(num(o.sec) || b.sec))); d.holds = (Array.isArray(o.holds) ? o.holds : []).filter((h) => h && /^\d{4}-\d\d-\d\d$/.test(h.d) && h.sec > 0 && Number.isFinite(h.F) && Number.isFinite(h.cv)).slice(-400);
    ['ref', 'cal'].forEach((k) => { d[k] = o[k] && typeof o[k] === 'object' && !Array.isArray(o[k]) ? { ...o[k] } : {}; }); d.max_n = num(o.max_n) > 0 ? num(o.max_n) : null; return d;
  }
  const read = () => { try { return shape(JSON.parse(localStorage.getItem(KEY))); } catch { return blank(); } };
  const edit = (fn, msg) => { const d = read(); if (fn(d) === false) return; try { localStorage.setItem(KEY, JSON.stringify(d)); if (msg) OS.toast(msg); } catch { OS.toast('This device is out of room, so that wasn’t saved.'); } OS.render(); };
  const U = { K: null, tab: 'set', D: null, S: null, demo: false, pain: false, saved: null, err: '', H: null, hD: null, hDemo: false, un: null, spikes: null, uDemo: false, berr: '', al: null, live: null };
  const emg = (y, fs, n) => OS.neuromotor.emg(y, fs, n);

  /* ── today's state, and any stimulation earlier today ── */
  const logOf = (o) => { try { return (o ? o.read().log : []).filter((l) => l && l.d === today()); } catch { return []; } };
  const stimToday = (d) => [[logOf(OS.pemf).length, 'a PEMF session'], [logOf(OS.tdcs).length, 'a brain stimulation (tDCS) session'], [d.labs.some((l) => l.d === today() && (l.mep != null || l.rmt != null || l.csp != null)), 'magnetic stimulation tests']].filter((x) => x[0]).map((x) => x[1]);
  const recovering = () => { const R = OS.procedure ? OS.procedure.recovery(OS.state) : null; return !!(R && R.phase === 'recovering'); };
  const ready = () => { try { return OS.neuromotor.readiness(OS.state).state; } catch { return null; } };
  const stopped = () => (OS.control && !OS.control.on('rig') ? `This model is stopped in the Control room. ${OS.control.why('rig')}` : '');
  const mine = (d) => d.sets.filter((s) => s.mach === d.mach && s.side === d.side && s.unit === d.unit);
  function nextSet(d) {
    if (U.demo) return C.decide({ S: U.S, goal: d.goal, mach: d.mach, load: d.load, unit: d.unit, target: U.S.n, side: d.side, today: [], pain: U.pain, off: stopped(), hold: recovering() });   // the demo stands alone
    const seen = d.sets.filter((s) => s.id !== U.saved), other = seen.filter((s) => s.mach === d.mach && s.d === today() && s.side !== d.side && s.side !== 'both' && s.load === d.load && s.unit === d.unit).slice(-1)[0];
    return C.decide({ S: U.S, goal: d.goal, mach: d.mach, load: d.load, unit: d.unit, target: d.reps, side: d.side, other: d.side === 'both' ? null : other, today: mine(d).filter((s) => s.d === today() && s.id !== U.saved), ready: ready(), hold: recovering(), pain: U.pain, off: stopped(), stim: stimToday(d), max: d.max });
  }

  /* ── a live machine: the only way in, for the demo today and a machine's gateway later ── */
  function receive(m) {
    const bad = C.validate(m), L = U.live; if (bad) return bad; if (!L) return 'no set is running'; if (m.seq <= (L.seq[m.type] == null ? -1 : L.seq[m.type])) return 'repeated or out of order'; L.seq[m.type] = m.seq;
    if (m.type === 'mk.frame') { if (L.fs && L.fs !== m.body.fs) return 'the sample rate changed'; if (L.n > 3e6) return 'the set is too long'; L.fs = m.body.fs; L.x.push(m.body.x); L.l.push(m.body.fl); L.r.push(m.body.fr); L.n += m.body.x.length; }
    else if (m.type === 'sig.emg') { if (m.body.fs !== L.fs || !m.body.ch || typeof m.body.ch !== 'object') return 'muscle signal isn’t on the machine’s clock'; Object.entries(m.body.ch).forEach(([k, y]) => { if (Array.isArray(y) && y.every(Number.isFinite)) (L.e[k] = L.e[k] || []).push(y); }); }
    else if (m.type === 'sig.brain') { if (m.body.fs !== L.fs || !m.body.ch || typeof m.body.ch !== 'object') return 'brain signal isn’t on the machine’s clock'; const to = m.body.kind === 'wrist' ? L.e : m.body.kind === 'light' ? L.o : L.b; Object.entries(m.body.ch).forEach(([k, y]) => { if (Array.isArray(y) && y.every(Number.isFinite)) (to[k] = to[k] || []).push(y); }); }
    else if (m.type === 'sig.intent') { const q = C.intent(m.body); if (q) { U.stopBy = m.body.kind; liveEnd(); return ''; } }
    return '';
  }
  const flat = (a) => Float64Array.from(a.flat());
  function liveEnd() {
    const L = U.live; U.live = null; if (!L) return; clearInterval(L.tick); if (!L.n) { OS.render(); return; }
    const chan = (o) => Object.entries(o).map(([n, y]) => ({ n: txt(n, 30), y: flat(y) })).filter((c) => c.y.length === L.n), l = flat(L.l), r = flat(L.r), D = { ok: true, fs: L.fs, n: L.n, dur: L.n / L.fs, x: flat(L.x), L: l, R: r, F: l.map((v, i) => v + r[i]), emg: chan(L.e), brain: chan(L.b), light: chan(L.o), turn: false, extra: [] }; load(D, L.demo);
  }
  function load(D, demo) {
    const d = read(), M = C.machine(d.mach); U.err = ''; U.K = null;
    // an isometric machine: if nothing turned, it's a hold, which is the main way it's used
    if (M.iso && (!D.x || !C.analyse(D, { first: M.first }).ok)) { const H = C.hold(D, emg); U.S = null; U.D = null; U.saved = null; U.pain = false; U.demo = !!demo; if (H.ok) { U.K = H; U.D = D; } else U.err = H.why; OS.render(); return; }
    U.saved = null; U.pain = false; U.demo = !!demo; const S = C.analyse(D, { first: demo ? 'ecc' : M.first, emg, ref: demo ? {} : d.ref });
    if (!S.ok) { U.S = null; U.D = null; U.err = S.why; } else { U.S = S; U.D = D; } OS.render();
  }
  function play() {
    if (C.machine(read().mach).iso) { load(C.demoTurn(), true); return; }
    const d = read(), fs = 500, D = C.demoSet({ fs, reps: d.reps > 12 ? 12 : d.reps, F: 700 }), step = fs / 10, L = U.live = { fs: 0, n: 0, x: [], l: [], r: [], e: {}, b: {}, o: {}, seq: {}, demo: true, tick: 0, at: 0 }; let k = 0; U.S = null; U.err = ''; U.saved = null; U.stopBy = '';
    L.feed = () => { if (k * step >= D.n) return false; const a = k * step, z = Math.min(D.n, a + step), c = (y) => Array.from(y.subarray(a, z)), env = { v: 1, seq: k, t_us: Math.round((a / fs) * 1e6) }; receive({ ...env, type: 'mk.frame', body: { fs, x: c(D.x), fl: c(D.L), fr: c(D.R) } }); receive({ ...env, type: 'sig.emg', body: { fs, ch: { thigh: c(D.emg[0].y) } } }); k++; return true; };
    const lo = Math.min(...D.x), hi = Math.max(...D.x), t0 = performance.now(); let up = false, reps = 0;
    L.tick = setInterval(() => {
      if (U.live !== L) { clearInterval(L.tick); return; } let on = true; while (on && k * 100 < performance.now() - t0) on = L.feed(); if (!on) { liveEnd(); return; }
      const x = L.x[L.x.length - 1].slice(-1)[0], F = L.l[L.l.length - 1].slice(-1)[0] + L.r[L.r.length - 1].slice(-1)[0], u = (x - lo) / (hi - lo); if (u < 0.2) up = true; if (up && u > 0.95) { reps++; up = false; }
      const g = (i) => document.getElementById(i), a = g('rig-lf'), b = g('rig-ln'), m = g('rig-lx'); if (a) a.textContent = `${f0(F)} N`; if (b) b.textContent = reps; if (m) m.style.transform = `scaleX(${u.toFixed(3)})`;
    }, 100); OS.render();
  }

  /* ── drawing ── */
  const btn = (a, l, x = '', c = 'btn sm') => `<button type="button" class="${c}" data-act="rig-${a}" ${x}>${l}</button>`, card = (h, b, s = '') => `<section class="card"><div class="card-h"><h2>${h}</h2>${s}</div>${b}</section>`;
  const fld = (l, n, v, x = '') => `<label class="field"><span>${l}</span><input name="${n}" value="${esc(v == null ? '' : String(v))}" ${x}></label>`, sel = (l, n, L, v) => `<label class="field"><span>${l}</span><select name="${n}">${L.map(([k, t]) => `<option value="${k}" ${k === v ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label>`;
  const tiles = (L) => `<div class="ptb-tiles">${L.map(([a, b, s]) => `<div><span>${a}</span><b class="num">${b}</b>${s ? `<small>${s}</small>` : ''}</div>`).join('')}</div>`, file = (a, l) => `<label class="btn ghost sm">${l}<input type="file" accept=".csv,.txt,.tsv" hidden data-change="rig-${a}"></label>`;
  const W = 640;
  function line(y, h, label, unit, marks) {   // one measure per strip, so nothing shares an axis it shouldn't
    const n = y.length, N = Math.min(420, n), p = []; let lo = Infinity, hi = -Infinity; for (let i = 0; i < n; i++) { if (y[i] < lo) lo = y[i]; if (y[i] > hi) hi = y[i]; } const g = hi - lo || 1; for (let i = 0; i < N; i++) { const k = Math.floor((i / (N - 1)) * (n - 1)); p.push(`${((i / (N - 1)) * W).toFixed(1)},${(h - 4 - ((y[k] - lo) / g) * (h - 8)).toFixed(1)}`); }
    return `<figure class="rig-fig"><figcaption>${label} <small>${unit}</small></figcaption><svg viewBox="0 0 ${W} ${h}" preserveAspectRatio="none" role="img" aria-label="${label}, from ${unit}">${(marks || []).map(([a, b, t]) => `<rect class="rig-band" x="${((a / n) * W).toFixed(1)}" y="0" width="${(((b - a) / n) * W).toFixed(1)}" height="${h}"><title>${t}</title></rect>`).join('')}<polyline class="rig-line" points="${p.join(' ')}"/></svg></figure>`;
  }
  function fvPlot(P) {
    const X = Math.max(P.V0, ...P.pts.map((p) => p.v)) * 1.05, Y = Math.max(P.F0, ...P.pts.map((p) => p.F)) * 1.08, x = (v) => 46 + (v / X) * 460, y = (f) => 210 - (f / Y) * 190;
    return `<div class="rig-wide"><svg class="rig-fv" viewBox="0 0 520 246" role="img" aria-label="Force falls as speed rises, across ${P.pts.length} sets"><path class="rig-ax" d="M46 14V210H510"/><line class="rig-line" x1="${x(0)}" y1="${y(P.F0)}" x2="${x(P.V0)}" y2="${y(0)}"/>${P.pts.map((p) => `<circle class="rig-dot" cx="${x(p.v)}" cy="${y(p.F)}" r="6"><title>${f0(p.F)} N at ${f2(p.v)} m/s, ${esc(fd(p.d))}</title></circle>`).join('')}<text x="46" y="230">0</text><text x="510" y="230" text-anchor="end">${f2(X)} m/s</text><text x="40" y="24" text-anchor="end">${f0(Y)}</text><text x="52" y="24">Force (N)</text></svg></div>`;
  }
  function repTable(S) {
    const e = S.emg[0], u = S.turn ? 'rad/s' : 'm/s', best = S.best; return `<div class="rig-wide"><table class="tbl"><thead><tr><th>Rep</th><th>Speed (${u})</th><th></th><th>${S.turn ? 'Torque (Nm)' : 'Force (N)'}</th><th>Power (W)</th><th>Work (J)</th><th>Lift (s)</th><th>Lower (s)</th>${e ? '<th>Muscle signal</th>' : ''}</tr></thead><tbody>${S.reps.map((r, i) => `<tr><td>${i + 1}</td><td class="num">${f2(r.v)}</td><td class="rig-barc"><i style="width:${((r.v / best) * 100).toFixed(0)}%"></i></td><td class="num">${f0(r.F)}</td><td class="num">${f0(r.power)}</td><td class="num">${f0(r.work)}</td><td class="num">${f1(r.con)}</td><td class="num">${r.ecc == null ? '–' : f1(r.ecc)}</td>${e ? `<td class="num">${f0(e.per[i])}%</td>` : ''}</tr>`).join('')}</tbody></table></div>${e ? `<p class="small">Muscle signal is a share of ${e.ref ? 'your best hold' : 'this set’s own peak. Save a best hold on Brain to muscle to compare days'}. It shows how strongly the muscle is driven. It doesn’t count motor units.</p>` : ''}`;
  }
  function nextCard(d) {
    const N = nextSet(d), M = C.machine(d.mach), word = M.assist ? 'Assistance' : 'Load'; if (N.stop) return card(N.off ? 'No next set' : 'Stop here', `<p>${esc(N.why[0])}</p>${N.off ? '<a class="btn ghost sm" href="#control">Control room</a>' : ''}`);
    return card('Your next set', `${tiles([[word, d.load ? `${N.load} ${d.unit}` : 'Not set', N.load !== d.load ? `was ${d.load} ${d.unit}${M.assist ? N.load < d.load ? ', so harder' : ', so easier' : ''}` : 'no change'], ['Reps', N.reps, ''], ['Rest', mmss(N.rest), N.ratio ? `${f1(N.ratio)} times the work` : '']])}<ul class="ptb-todo">${N.why.map((w) => `<li><span>${esc(w)}</span></li>`).join('')}</ul>${N.bias.length ? `<h3 class="ptb-day">Bias loading</h3><ul class="ptb-todo">${N.bias.map(([a, b]) => `<li><span><b>${esc(a)}</b><small>${esc(b)}</small></span></li>`).join('')}</ul>` : ''}<p class="small">You set the machine. Myo doesn’t change it.</p>`);
  }
  function setTab(d) {
    const M = C.machine(d.mach), S = U.S, L = U.live, G = C.goal(d.goal);
    const plan = card('Set up', `<form data-submit="rig-plan" class="ptb-form"><div class="ptb-two">${sel('Machine', 'mach', C.MACHINES.map((m) => [m.id, m.n]), d.mach)}${sel('Goal', 'goal', C.GOALS.map((g) => [g.id, g.n]), d.goal)}${sel('Side', 'side', SIDES[d.mach], d.side)}${fld(M.assist ? 'Assistance' : 'Load', 'load', d.load, 'inputmode="decimal"')}${sel('Unit', 'unit', [['lb', 'lb'], ['kg', 'kg']], d.unit)}${M.iso ? fld('Seconds to hold', 'sec', d.sec, 'inputmode="numeric"') : ''}${fld(M.iso ? 'Reps, for controlled turns' : 'Reps to aim for', 'reps', d.reps, 'inputmode="numeric"')}${fld(M.assist ? 'Never go below (optional)' : 'Never go above (optional)', 'max', d.max, 'inputmode="decimal"')}</div><button class="btn sm">Save</button></form><p class="small">${esc(M.n)}: ${esc(M.what)}.</p>${M.assist ? '<p class="small">The weight helps you up, so less of it is harder.</p>' : ''}${M.iso ? '<p class="small">Holds are the main work here: push into the bar and don’t let it turn. Controlled turns count reps instead.</p>' : ''}<p class="small">For ${G.n.toLowerCase()}, rest starts from ${mmss(G.rest)}${M.iso ? '' : `, and a set ends at about ${G.vl}% speed loss`}.</p>`);
    if (L) return `${card('Set running', `<p class="banner">Demo: made-up numbers, sent the way a machine will send them.</p>${tiles([['Force', '<span id="rig-lf">–</span>'], ['Reps', '<span id="rig-ln">0</span>']])}<div class="rig-pos" aria-hidden="true"><i id="rig-lx"></i></div>${btn('skip', 'Skip to the result')}`)}`;
    const from = card('Add a set', `<p>Live machine data starts when the first units have their sensors. Until then, bring in a recording from the test rig, or run the demo.</p><div class="row">${btn('play', M.iso ? 'Try a demo hold' : 'Run the demo set')}${file('file', 'Open a recording')}${btn('tmpl', 'Get the file template', '', 'btn ghost sm')}</div>${U.err ? `<p class="banner" role="alert">${esc(U.err)}</p>` : ''}`);
    if (U.K) return `${holdCards(d)}${plan}${holdHistory(d)}`;
    if (!S) return `${from}${plan}${M.iso ? holdHistory(d) : ''}${history(d)}`;
    const u = S.turn ? 'rad/s' : 'm/s', marks = S.reps.map((r, i) => [r.s, r.e, `Rep ${i + 1}: ${f2(r.v)} ${u}`]);
    const res = card(U.demo ? 'Demo set' : 'This set', `${U.demo ? '<p class="banner">Made-up numbers. A demo set is never saved.</p>' : ''}${U.stopBy ? '<p class="banner">A brain-computer interface asked to stop, so the set ended there.</p>' : ''}${U.D.extra.length ? `<p class="small">Columns not used: ${U.D.extra.map((x) => esc(txt(x, 30))).join(', ')}.</p>` : ''}${tiles([['Reps', S.n], ['Average speed', `${f2(S.v)} ${u}`, S.vloss == null ? '' : `${f0(S.vloss)}% speed loss`], [S.turn ? 'Average torque' : 'Average force', `${f0(S.F0)} ${S.turn ? 'Nm' : 'N'}`, `peak ${f0(S.pF)}`], ['Average power', `${f0(S.power)} W`], ['Work', `${f0(S.work)} J`], ['Time under tension', `${f0(S.tut)} s`], ['Range', `${f2(S.rom)} ${S.turn ? 'rad' : 'm'}`, S.romCv == null ? '' : `varies ${f0(S.romCv)}%`], ...(S.imb != null ? [['Left and right', `${f0(S.L)} / ${f0(S.R)} N`, `${f0(S.imb)}% apart`]] : [])])}
      <div class="rig-figs">${line(S.x, 70, S.turn ? 'Angle' : 'Position', `${f2(Math.min(...S.reps.map((r) => S.x[r.s])))} to ${f2(Math.max(...S.reps.map((r) => S.x[r.e])))} ${S.turn ? 'rad' : 'm'}, lifts shaded`, marks)}${line(S.F, 90, S.turn ? 'Torque' : 'Force', `up to ${f0(S.pF)} ${S.turn ? 'Nm' : 'N'}`, marks)}${S.emg.map((e) => line(e.env, 70, `Muscle signal, ${esc(e.n)}`, e.rise == null ? 'microvolts' : `${e.rise >= 0 ? 'up' : 'down'} ${f0(Math.abs(e.rise))}% from first reps to last`, marks)).join('')}</div>${repTable(S)}
      <h3 class="ptb-day">Force through the range</h3>${tiles([['Bottom third', `${f0(S.thirds[0])}%`, 'of the average'], ['Middle third', `${f0(S.thirds[1])}%`], ['Top third', `${f0(S.thirds[2])}%`], ...(S.eccLoad ? [['Lowering', `${f0(S.eccLoad)}%`, 'of the lifting force']] : [])])}<p class="small">This is force on the machine. The tension inside a muscle also depends on your joint angles and limb lengths, which this recording doesn’t include.</p>
      <div class="row"><label class="ptb-ck"><input type="checkbox" data-change="rig-pain" ${U.pain ? 'checked' : ''}> This set hurt</label></div><div class="row">${U.demo ? '' : U.saved ? '<span class="chip">Saved</span>' : btn('save', 'Save this set')}${btn('clear', 'Close', '', 'btn ghost sm')}</div>`);
    return `${nextCard(d)}${res}${plan}${history(d)}`;
  }
  const nextHold = (d) => { const o = U.demo ? null : d.holds.filter((h) => h.id !== U.saved && h.mach === d.mach && h.d === today() && h.side !== d.side && h.load === d.load && h.unit === d.unit).slice(-1)[0]; return C.decideHold({ H: U.K, goal: d.goal, load: d.load, unit: d.unit, target: U.demo ? 20 : d.sec, side: d.side, other: o, ready: U.demo ? null : ready(), hold: recovering(), pain: U.pain, off: stopped(), stim: U.demo ? [] : stimToday(d), max: d.max }); };
  function holdCards(d) {
    const H = U.K, N = nextHold(d), D = U.D, u = D.turn ? 'Nm' : 'N', A = D.emg.map((c) => [c, emg(c.y, D.fs, c.n)]).filter((x) => x[1].ok);
    const top = N.stop ? card(N.off ? 'No next hold' : 'Stop here', `<p>${esc(N.why[0])}</p>`) : card('Your next hold', `${tiles([['Load', d.load ? `${N.load} ${d.unit}` : 'Not set', N.load !== d.load ? `was ${d.load} ${d.unit}` : 'no change'], ['Hold for', `${N.sec} s`], ['Rest', mmss(N.rest)]])}<ul class="ptb-todo">${N.why.map((w) => `<li><span>${esc(w)}</span></li>`).join('')}</ul><h3 class="ptb-day">Bias loading</h3><ul class="ptb-todo">${N.bias.map(([a, b]) => `<li><span><b>${esc(a)}</b><small>${esc(b)}</small></span></li>`).join('')}</ul><p class="small">You set the machine. Myo doesn’t change it.</p>`);
    return `${top}${card(U.demo ? 'Demo hold' : 'This hold', `${U.demo ? '<p class="banner">Made-up numbers. A demo hold is never saved.</p>' : ''}${tiles([['Held for', `${f0(H.full)} s`], [D.turn ? 'Average torque' : 'Average force', `${f0(H.F)} ${u}`, `peak ${f0(H.peak)}`], ['Steadiness', `${f1(H.cv)}%`, 'lower is steadier'], ['Fade', `${f0(Math.max(0, H.fade))}%`, 'start to end'], ['Torque over time', `${f0(H.imp)} ${u}·s`], ...(H.angle != null && D.turn ? [['Angle', `${f0((H.angle * 180) / Math.PI)}°`]] : [])])}<div class="rig-figs">${line(D.F, 90, D.turn ? 'Torque' : 'Force', `up to ${f0(H.peak)} ${u}`)}${A.map(([c, a]) => line(a.env, 70, `Muscle signal, ${esc(c.n)}`, 'microvolts')).join('')}</div><div class="row"><label class="ptb-ck"><input type="checkbox" data-change="rig-pain" ${U.pain ? 'checked' : ''}> This hold hurt</label></div><div class="row">${U.demo ? '' : U.saved ? '<span class="chip">Saved</span>' : btn('hsave', 'Save this hold')}${btn('clear', 'Close', '', 'btn ghost sm')}</div>`)}`;
  }
  function holdHistory(d) { const L = d.holds.filter((h) => h.mach === d.mach && h.side === d.side); return L.length ? card('Saved holds', `<ul class="ptb-hist">${L.slice(-12).reverse().map((h) => `<li><div class="row"><b>${esc(fd(h.d))}</b><span>${f0(h.sec)} s, ${h.load} ${esc(h.unit)}</span><span class="muted">${f0(h.F)} ${h.turn ? 'Nm' : 'N'}, varies ${f1(h.cv)}%${h.stim ? ', after stimulation' : ''}</span>${btn('hdel', 'Remove', `data-id="${esc(h.id)}"`, 'btn ghost sm')}</div></li>`).join('')}</ul>`) : ''; }
  function history(d) {
    const L = mine(d), M = C.machine(d.mach); if (!L.length) return ''; const P = C.profile(L.filter((s) => !s.turn && !s.stim.length).map((s) => ({ F: s.bF, v: s.best, d: s.d }))), days = {}; L.filter((s) => s.d === today()).forEach((s) => { days.n = (days.n || 0) + 1; days.w = (days.w || 0) + s.work; days.t = (days.t || 0) + s.tut; });
    return `${days.n ? card('Today', tiles([['Sets', days.n], ['Work', `${f0(days.w)} J`], ['Time under tension', `${f0(days.t)} s`]])) : ''}${card('Your force and speed line', P.ok ? `${fvPlot(P)}${tiles([['Force at zero speed', `${f0(P.F0)} N`, 'estimate'], ['Speed at zero force', `${f2(P.V0)} m/s`, 'estimate'], ['Peak power', `${f0(P.P)} W`, 'estimate'], ['Fit', f2(P.r2), '1 is a perfect line']])}<p class="small">Over months, more force at the same speed means you’re stronger. The ends of the line are estimates past what you lifted.</p>` : `<p>${esc(P.why)}</p>`)}${card('Saved sets', `<ul class="ptb-hist">${L.slice(-12).reverse().map((s) => `<li><div class="row"><b>${esc(fd(s.d))}</b><span>${s.n} reps, ${s.load} ${s.unit}${M.assist ? ' assistance' : ''}</span><span class="muted">${f2(s.v)} ${s.turn ? 'rad/s' : 'm/s'}${s.vloss == null ? '' : `, ${f0(s.vloss)}% speed loss`}${s.rest ? `, after ${mmss(s.rest)} rest` : ''}${s.stim.length ? ', after stimulation' : ''}</span>${btn('del', 'Remove', `data-id="${esc(s.id)}"`, 'btn ghost sm')}</div></li>`).join('')}</ul><div class="row">${btn('csv', 'Download as CSV', '', 'btn ghost sm')}</div>`)}`;
  }

  const LAB = [['mep', 'Response to a magnetic pulse, MEP (mV)', 0, 50], ['mmax', 'Largest muscle response, Mmax (mV)', 0, 100], ['rmt', 'Resting motor threshold (% of the machine)', 1, 100], ['csp', 'Silent period (ms)', 0, 500], ['h', 'H-reflex (mV)', 0, 100], ['sup', 'Twitch during your hardest push (N or Nm)', 0, 2000], ['rest', 'Twitch at rest (N or Nm)', 0, 2000]];
  const derive = (l) => [['Voluntary activation', C.activation(l.sup, l.rest), '%'], ['MEP to Mmax', l.mep != null && l.mmax > 0 ? (l.mep / l.mmax) * 100 : null, '%'], ['H to Mmax', l.h != null && l.mmax > 0 ? (l.h / l.mmax) * 100 : null, '%'], ['Motor threshold', l.rmt, '%'], ['Silent period', l.csp, ' ms']].filter((x) => x[1] != null);
  function brainTab(d) {
    const H = U.H, N = U.un;
    return `${card('Steady hold', `<p>Push against a locked machine at a level you can hold for 40 seconds, with a brain sensor (EEG, ear EEG, MEG or a study implant) and a muscle sensor recording on the same clock. Myo looks for a rhythm they share.</p><div class="row">${btn('hdemo', 'Try the demo hold')}${file('hfile', 'Open a hold recording')}</div>${U.berr ? `<p class="banner" role="alert">${esc(U.berr)}</p>` : ''}
      ${H ? `${U.hDemo ? '<p class="banner">Made-up signals with a shared rhythm built in.</p>' : ''}${tiles([['Average force', `${f0(H.F)} N`], ['Steadiness', `${f1(H.cv)}%`, 'lower is steadier'], ['Held for', `${f0(H.dur)} s`], ...(H.delay != null ? [['Muscle to force', `${f0(H.delay)} ms`, 'signal on to force on']] : [])])}${H.links.map((l) => `<h3 class="ptb-day">${esc(l.b)} and ${esc(l.m)}</h3><p>${l.linked ? `<b>Shared rhythm found</b> at ${f0(l.peak.f)} Hz: strength ${f2(l.peak.v)}, above the ${f2(l.limit)} that chance alone would reach.` : `<b>No shared rhythm found.</b> The strongest was ${f2(l.peak.v)}, below the ${f2(l.limit)} that chance alone would reach.`}</p>${line(Float64Array.from(l.all.map((q) => q.v)), 80, 'Shared rhythm by frequency', `0 to 60 Hz, peak ${f2(l.peak.v)}`)}`).join('')}${H.light.length ? `<h3 class="ptb-day">Light sensors</h3>${tiles(H.light.map((c) => [esc(c.n), `${c.by >= 0 ? '+' : '−'}${f1(Math.abs(c.by))} µM`, 'oxygen-rich blood, end of hold against rest']))}<p class="small">Breathing, blood pressure and blood flow in the scalp change this too.</p>` : H.lightWhy ? `<p class="small">${esc(H.lightWhy)}</p>` : ''}${!H.links.length && H.linkWhy ? `<p class="small">${esc(H.linkWhy)}</p>` : ''}${U.hDemo ? '' : btn('max', 'Keep this as my best hold', '', 'btn ghost sm')}<p class="small">Many healthy people show no shared rhythm, so not finding one isn’t a problem. Its strength isn’t a score of skill or brain health. Wires, mains hum or one recorder picking up another can fake one.</p>` : ''}`)}
      ${card('Motor units', `<p>High-density electrodes and their own software can pick out single motor units: one nerve cell and the muscle fibers it drives. Bring in the firing times to see how fast each fires, and at what force it joins in.</p><div class="row">${btn('udemo', 'Try demo units')}${file('ufile', 'Open firing times')}</div><p class="small">Two columns: unit, time_s. Open the matching hold first to see the force each unit starts at.</p>${N ? N.ok ? `${U.uDemo ? '<p class="banner">Made-up firing times.</p>' : ''}<div class="rig-wide"><table class="tbl"><thead><tr><th>Unit</th><th>Firing rate</th><th>Variation</th><th>Joins at</th></tr></thead><tbody>${N.list.map((u) => `<tr><td>${esc(txt(u.id, 24))}</td><td class="num">${f1(u.rate)} a second</td><td class="num">${f0(u.cv)}%</td><td class="num">${u.at == null ? '–' : `${f0(u.at)}% of ${d.max_n && !U.uDemo ? 'best' : 'peak'} force`}</td></tr>`).join('')}</tbody></table></div><p class="small">These are the ${n1(N.list.length, 'unit')} the software could separate, not every unit working.</p>` : `<p>${esc(N.why)}</p>` : ''}`)}
      ${card('Results from a lab', `<p>Magnetic stimulation and nerve tests are done by trained staff in a lab or clinic. Copy the numbers here to follow them beside your training.</p><form data-submit="rig-lab" class="ptb-form"><div class="ptb-two"><label class="field"><span>Date</span><input type="date" name="d" value="${today()}" max="${today()}" required></label>${LAB.map(([k, l]) => fld(l, k, '', 'inputmode="decimal"')).join('')}</div><button class="btn sm">Save results</button></form>${d.labs.length ? `<ul class="ptb-hist">${d.labs.slice().sort((a, b) => (a.d < b.d ? 1 : -1)).map((l) => `<li><div class="row"><b>${esc(fd(l.d))}</b><span>${derive(l).map(([a, v, u]) => `${a} ${f1(v)}${u}`).join(' · ') || 'Saved'}</span>${btn('labdel', 'Remove', `data-id="${esc(l.id)}"`, 'btn ghost sm')}</div></li>`).join('')}</ul>` : ''}<p class="small">Compare only tests from the same lab, muscle and method. Myo doesn’t say whether a result is normal.</p>`)}`;
  }

  const SIG = [
    ['On the machine', [['Force', 'mach', 'Load cells or a torque sensor: force, work, power, left and right', 'Machine or file'], ['Position and speed', 'mach', 'Encoder or LiDAR: range, speed, tempo, reps', 'Machine or file'], ['Movement sensors', 'motion', 'Worn or on the bar: speed and path', 'Lift coach, today', 'liftcoach']]],
    ['On the muscle', [['Surface electrodes (EMG)', 'emg', 'How strongly a muscle is driven, timing, fatigue', 'File, today'], ['High-density electrodes', 'emg', 'Firing of single motor units, after its own software', 'File, today']]],
    ['Brain-computer interfaces you wear', [['EEG headset', 'eeg', 'Brain rhythms at the scalp', 'Live in BCI lab, file here', 'bci'], ['Ear EEG', 'eeg', 'Brain rhythms from inside the ear. Fewer channels, less in the way', 'File, today'], ['Magnetic reading (MEG, OPM)', 'meg', 'The brain’s own magnetic field. Needs a shielded room away from steel, so use a non-magnetic hold rig, not the machine', 'File, today'], ['Light (fNIRS)', 'light', 'Blood oxygen near the brain’s surface. It lags by seconds, so it’s too slow to stop a set', 'File, today'], ['Wrist nerve and muscle band', 'wrist', 'The signal reaching the hand, read through the skin', 'File, today'], ['Ultrasound through the skull', 'sound', 'Blood flow deep in the brain. Still research, and adult bone blocks much of it', 'Not connected']]],
    ['Implanted brain-computer interfaces', [['Grids on the brain’s surface (ECoG)', 'implant', 'Clear, fast signals from the area under the grid', 'File from the study team'], ['Fine electrodes in the brain', 'implant', 'Single nerve cells and the small area around them', 'File from the study team'], ['Electrodes inside a blood vessel', 'implant', 'Movement intention, without open brain surgery', 'Maker’s output only, not connected'], ['Electrodes on a nerve', 'implant', 'Signals to and from one limb', 'Maker’s output only, not connected']]],
    ['On the heart', [['Heart strap', 'heart', 'Pulse and beat timing, a view of the body’s automatic nerves', 'Live, today', 'cnslab']]],
    ['Devices that stimulate', [['Magnetic brain stimulation (TMS)', 'stim', 'Lab results only: how strongly the path from brain to muscle responds', 'Lab results, today'], ['PEMF', 'stim', 'Sessions on your own device, noted beside your sets', 'Session log, today', 'pemf'], ['Brain stimulation headset (tDCS)', 'stim', 'Sessions noted beside your sets', 'Session log, today', 'tdcs'], ['Focused ultrasound', 'stim', 'Research on changing brain activity', 'Not connected'], ['Implanted stimulators', 'stim', 'In the brain, spinal cord or a nerve. Ask the clinic that looks after it before training near magnets', 'Not connected'], ['Muscle stimulation (EMS)', 'stim', 'Hides the muscle signal while it runs', 'Not connected']]]
  ];
  const ASK = { mach: 'machine' }, SAY = { stop: 'stop', easier: 'easier', harder: 'harder', rest: 'longer rest' };
  function sigTab() {
    return `${card('Who can ask for what', `<p>Any signal that can ask for something may stop a set. Only force and position measured on the machine, or you, can make the next one harder. A brain signal never changes a load.</p><p>Every brain-computer interface here follows one rule: if it can send a clear “stop”, the set stops. Anything else it reads is recorded.</p><p class="small">An implant comes in only through its maker’s approved system or a study team’s file. Myo gives no advice on getting one. The eyes-closed switch in BCI lab isn’t used here, because nobody should close their eyes under a load.</p><p class="small">Stimulators are never started, set or timed by Myo or a machine. Keep magnetic ones off the machine: their field disturbs electrodes and position sensors, and can affect pacemakers and other implants.</p>`)}${SIG.map(([h, L]) => card(h, `<ul class="ptb-todo">${L.map(([n, k, t, st, go]) => { const R = C.RIGHTS[ASK[k] || k]; return `<li><span><b>${n}</b> <span class="chip">${st}</span><small>${t}.</small><small>${R.length ? `May ask for: ${R.map((r) => SAY[r]).join(', ')}` : 'Recorded only'}</small></span>${go && OS.views[go] ? `<a class="btn ghost sm" href="#${go}">Open</a>` : ''}</li>`; }).join('')}</ul>`)).join('')}`;
  }
  const RULES = [['Stop always wins', 'From the button, you or any signal allowed to ask. The stop button is wired to the machine, not sent by radio.'], ['Harder only between sets', 'One step of at most 10%, never past your own limit or the machine’s rating.'], ['Easier during a lift only with a motor', 'A weight stack can’t change safely mid-rep.'], ['Late or repeated messages are ignored', 'Anything older than half a second is refused.'], ['If the link drops', 'The machine keeps its current setting, works by hand and never gets harder.'], ['The machine has the last word', 'It can refuse any request. Myo can’t clear a fault or raise a limit.']];
  function machTab(d) {
    const M = C.machine(d.mach), c = d.cal[d.mach], A = U.al, pairs = (n, l) => `<label class="field"><span>${l}</span><input name="${n}" placeholder="0, 200, 400" inputmode="text" required></label>`;
    return `${card(`${M.n}: what it must measure`, `<p>${esc(M.what)}.</p><ul class="ptb-todo">${M.need.map(([a, b, ok]) => `<li><span><b>${a}</b><small>${b}.</small></span><span class="chip">${ok ? M.id === 'apex' ? 'In the design' : 'In the parts list' : 'To add'}</span></li>`).join('')}</ul><p class="small">Ways to bias the load: ${M.bias.map((b) => b.toLowerCase()).join(', ')}. Change machine under Set.</p>`)}
      ${card('Check a load cell', `<p>Hang at least three known loads, zero included. Enter the true force and what the cell read, in the same order.</p><form data-submit="rig-cal" class="ptb-form"><div class="ptb-two">${pairs('known', 'True force (N)')}${pairs('read', 'Reading')}</div><button class="btn sm">Check it</button></form>${c ? `<p><b>${c.pass ? 'Passed' : 'Failed'}</b> on ${esc(fd(c.d))}: worst error ${f1(c.err)}% of the largest load. Multiply readings by ${(+c.gain).toPrecision(5)} and add ${(+c.zero).toPrecision(4)}.</p>` : '<p class="small">Not checked yet. Until it is, treat force as unproven.</p>'}<p class="small">Passing means within 2%, a starting target. A test lab sets the final figure.</p>`)}
      ${card('Line up two recorders', `<p>Brain and muscle systems often keep their own clocks. Tap both three times or more, spread over the recording, and enter the times.</p><form data-submit="rig-align" class="ptb-form"><div class="ptb-two">${pairs('a', 'Machine clock (s)')}${pairs('b', 'Other clock (s)')}</div><button class="btn sm">Line them up</button></form>${A ? A.ok ? `<p><b>${A.good ? 'Good match' : 'Not close enough'}</b>: worst mark ${f1(A.off)} ms off. Machine time = (other time ${A.shift >= 0 ? '−' : '+'} ${Math.abs(A.shift).toFixed(4)}) ÷ ${A.rate.toFixed(6)}.</p>` : `<p>${esc(A.why)}</p>` : ''}<p class="small">Aim for 5 ms or better. Comparing brain and muscle rhythms needs one shared clock, not just matched marks.</p>`)}
      ${card('Safety rules', `<ul class="ptb-todo">${RULES.map(([a, b]) => `<li><span><b>${a}</b><small>${b}</small></span></li>`).join('')}</ul><p class="small">These are design rules for the machine’s own controller. They need a hazard review and testing before anyone trains on a powered machine.</p>`)}
      ${card('Where the numbers come from', `<ul class="ptb-todo">${[['Stopping a set by speed loss: 20% gave similar strength gains to 40%, with less muscle growth', 27038416], ['Resting 3 minutes beat 1 minute for strength and size in trained men', 26605807], ['Force falls in a near-straight line as speed rises in whole-body lifts', 25806588], ['Holds build strength, most of all near the angle you hold at', 30580468], ['Muscle tension is the best-supported trigger for growth', 30335577], ['Smaller motor units join in before larger ones', 14328454], ['Four weeks of strength training made motor units start earlier and fire faster', 30727028], ['What surface muscle signals can and can’t show', 25277737], ['How single motor units are read from high-density electrodes', 32438235], ['Brain and muscle share a rhythm during a steady hold', 8788955], ['Wearable magnetic brain scanning', 29562238], ['Safety of magnetic brain stimulation', 33243615], ['Measuring how fully you can switch on a muscle', 15049717]].map(([t, i]) => `<li><span>${t} <a href="${pm(i)}" target="_blank" rel="noopener">PubMed</a></span></li>`).join('')}</ul><p class="small">The exact stops, steps and rests in Myo are starting values. They haven’t been tested on these machines.</p>`)}`;
  }

  const TABS = [['set', 'Set'], ['brain', 'Brain to muscle'], ['sig', 'Signals'], ['mach', 'Machines and safety']];
  OS.register('rig', {
    title: 'Nerve to machine', icon: 'rig',
    render() {
      const d = read(), off = stopped();
      return `${OS.ui.head('Merakinetics machines', 'Nerve to machine', 'Force, speed, muscle and brain signals from each set, and what they mean for your next one.')}<div class="cel ptb rig"><div class="seg kt-tabs" role="tablist" aria-label="Nerve to machine">${TABS.map(([k, l]) => `<button role="tab" aria-selected="${U.tab === k}" class="${U.tab === k ? 'on' : ''}" data-act="rig-tab" data-t="${k}">${l}</button>`).join('')}</div>${off && OS.control ? OS.control.note('rig') : ''}${{ set: setTab, brain: brainTab, sig: sigTab, mach: machTab }[U.tab](d)}</div>`;
    }
  });
  if (OS.on) OS.on('route', (n) => { if (n !== 'rig' && U.live) { clearInterval(U.live.tick); U.live = null; } });

  /* ── actions ── */
  const act = (n, f) => OS.act(`rig-${n}`, f), val = (f, k) => (f.elements[k] ? f.elements[k].value : '');
  const give = (n, t) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([t], { type: 'text/csv' })); a.download = n; document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 800); };
  const table = async (el) => { const f = el.files && el.files[0]; if (!f) return null; if (f.size > 8e7) return { ok: false, why: 'The file is over 80 MB. Export one set at a time.' }; return OS.neuromotor.parseTable(await f.text()); };
  const list = (s) => String(s).split(/[,;\s]+/).filter(Boolean).map(Number);
  function saveSet() {
    const S = U.S, d = read(); if (!S || U.demo || U.saved) return; const id = uid(), last = d.sets.filter((s) => s.mach === d.mach).slice(-1)[0], gap = last && last.at ? (Date.now() - Date.parse(last.at)) / 1000 - U.D.dur : null, bi = S.reps.findIndex((r) => r.v === S.best);
    const row = { id, d: today(), at: new Date().toISOString(), mach: d.mach, side: d.side, goal: d.goal, load: d.load, unit: d.unit, turn: S.turn, n: S.n, v: r3(S.v), best: r3(S.best), first: r3(S.first), vloss: r3(S.vloss), F0: r3(S.F0), bF: r3(S.reps[bi].F), pF: r3(S.pF), work: r3(S.work), power: r3(S.power), tut: r3(S.tut), rom: r3(S.rom), con: r3(S.con), ecc: r3(S.ecc), eccLoad: r3(S.eccLoad), imb: r3(S.imb), weak: S.weak, thirds: S.thirds.map(r3), emg: S.emg.map((e) => ({ n: e.n, mean: r3(e.mean), rise: r3(e.rise), mdf: r3(e.mdf), ref: e.ref })), pain: U.pain, stim: stimToday(d), rest: gap > 10 && gap < 1200 ? Math.round(gap) : null };
    U.saved = id; edit((q) => { q.sets.push(row); }, 'Set saved');
    if (!S.turn) { const M = C.machine(d.mach), rec = OS.neuromotor.record({ n: S.n, mcv: S.v, best: S.best, vloss: S.vloss, rom: S.rom, con: S.con, ecc: S.ecc, romCv: S.romCv, hitches: 0, vertical: true, fam: ['machine', M.what], reps: S.reps.map((r) => ({ mcv: r.v, rom: r.rom, con: r.con, ecc: r.ecc, peaks: 1 })) }, `${M.n}, ${d.side}`, today(), 'machine'); OS.update((s) => { const N = OS.neuromotor.ensure(s); N.sets = N.sets.concat([rec]).slice(-200); }, { render: false }); }
  }
  act('tab', (el) => { U.tab = TABS.some(([k]) => k === el.dataset.t) ? el.dataset.t : 'set'; OS.render(); });
  act('plan', (f) => { const L = num(val(f, 'load')), R = num(val(f, 'reps')), x = val(f, 'max').trim(); if (L == null || L < 0 || !(R >= 1) || (x && !(num(x) > 0))) { OS.toast('Type the weight, reps and limit as numbers.'); return; } edit((d) => { d.mach = val(f, 'mach'); d.goal = val(f, 'goal'); d.side = val(f, 'side'); d.load = L; d.unit = val(f, 'unit'); d.reps = R; if (f.elements.sec) d.sec = Math.min(120, Math.max(5, Math.round(num(val(f, 'sec')) || 20))); U.K = null; U.S = null; U.D = null; d.max = x ? num(x) : null; }, 'Saved'); });
  act('play', play); act('skip', () => { const L = U.live; if (!L) return; while (L.feed()); liveEnd(); });
  OS.change('rig-file', async (el) => { const T = await table(el); if (!T) return; const D = T.ok ? C.recording(T) : T; U.stopBy = ''; if (!D.ok) { U.S = null; U.err = D.why; OS.render(); return; } load(D, false); });
  OS.change('rig-pain', (el) => { U.pain = el.checked; if (U.saved) edit((d) => { const s = d.sets.concat(d.holds).find((q) => q.id === U.saved); if (s) s.pain = U.pain; }); else OS.render(); });
  act('save', saveSet); act('hsave', () => { const H = U.K, d = read(); if (!H || U.demo || U.saved) return; U.saved = uid(); edit((q) => { q.holds.push({ id: U.saved, d: today(), at: new Date().toISOString(), mach: d.mach, side: d.side, goal: d.goal, load: d.load, unit: d.unit, sec: r3(H.full), F: r3(H.F), peak: r3(H.peak), cv: r3(H.cv), fade: r3(H.fade), imp: r3(H.imp), angle: r3(H.angle), turn: !!U.D.turn, pain: U.pain, stim: stimToday(d).length > 0 }); }, 'Hold saved'); });
  act('hdel', (el) => { if (window.confirm('Remove this hold?')) edit((d) => { d.holds = d.holds.filter((h) => h.id !== el.dataset.id); }, 'Removed'); });
  act('clear', () => { U.K = null; U.S = null; U.stopBy = ''; U.D = null; U.saved = null; U.err = ''; OS.render(); });
  act('del', (el) => { if (window.confirm('Remove this set?')) edit((d) => { d.sets = d.sets.filter((s) => s.id !== el.dataset.id); }, 'Removed'); });
  act('tmpl', () => C.machine(read().mach).iso ? give('myo-iso-flow-recording-template.csv', `${C.HEAD_ISO}\n0.000,42.1,0.350,3.1,-12.0\n0.001,42.2,0.350,-2.4,-11.6\n`) : give('myo-machine-recording-template.csv', `${C.HEAD}\n0.000,358,421,0.450,3.1,-12.0\n0.001,358,422,0.450,-2.4,-11.6\n`));
  act('csv', () => { const K = ['d', 'at', 'mach', 'side', 'goal', 'load', 'unit', 'n', 'v', 'best', 'vloss', 'F0', 'pF', 'work', 'power', 'tut', 'rom', 'con', 'ecc', 'eccLoad', 'imb', 'weak', 'rest', 'pain']; give('myo-machine-sets.csv', [K.concat('after_stimulation').join(','), ...read().sets.map((s) => K.map((k) => (s[k] == null ? '' : s[k])).concat(s.stim.length ? 'yes' : 'no').join(','))].join('\n')); });
  const doHold = (D, demo) => { const H = C.hold(D, emg); U.berr = H.ok ? '' : H.why; U.H = H.ok ? H : null; U.hD = H.ok ? D : null; U.hDemo = demo; if (U.spikes && U.uDemo === demo) U.un = C.units(U.spikes, U.hD, demo ? null : read().max_n); OS.render(); };
  act('hdemo', () => doHold(C.demoHold(), true));
  OS.change('rig-hfile', async (el) => { const T = await table(el); if (!T) return; const D = T.ok ? C.recording(T) : T; if (!D.ok) { U.berr = D.why; U.H = null; OS.render(); return; } doHold(D, false); });
  act('max', () => { const H = U.H, D = U.hD; if (!H || U.hDemo) return; edit((d) => { d.max_n = r3(H.peak); D.emg.forEach((c) => { const A = emg(c.y, D.fs, c.n); if (A.ok) d.ref[c.n] = r3(A.peak); }); }, 'Kept as your best hold'); });
  const doUnits = (S, demo) => { U.spikes = S; U.uDemo = demo; U.un = C.units(S, U.hDemo === demo ? U.hD : null, demo ? null : read().max_n); OS.render(); };
  act('udemo', () => { if (!U.hDemo || !U.hD) { const D = C.demoHold(); U.H = C.hold(D, emg); U.hD = D; U.hDemo = true; } doUnits(C.demoUnits(), true); });
  OS.change('rig-ufile', async (el) => { const f = el.files && el.files[0]; if (!f || f.size > 2e7) return; const S = (await f.text()).split(/\r?\n/).map((l) => l.split(/[,;\t]/)).filter((r) => r.length >= 2 && r[1].trim() !== '' && Number.isFinite(+r[1])).map((r) => [txt(r[0], 24) || 'unit', +r[1]]); doUnits(S, false); });
  act('lab', (f) => { const l = { id: uid(), d: val(f, 'd') }; if (!/^\d{4}-\d\d-\d\d$/.test(l.d) || l.d > today()) { OS.toast('Pick the date of the test.'); return; } for (const [k, n, lo, hi] of LAB) { const s = val(f, k).trim(); if (!s) continue; const v = num(s); if (v == null || v < lo || v > hi) { OS.toast(`Check this number: ${n}.`); return; } l[k] = v; } if (Object.keys(l).length < 3) { OS.toast('Add at least one result.'); return; } if (l.sup != null && l.rest != null && l.sup > l.rest) { OS.toast('The twitch during a push can’t be larger than the one at rest.'); return; } edit((d) => { d.labs.push(l); }, 'Results saved'); });
  act('labdel', (el) => { if (window.confirm('Remove these results?')) edit((d) => { d.labs = d.labs.filter((l) => l.id !== el.dataset.id); }, 'Removed'); });
  act('cal', (f) => { const a = list(val(f, 'known')), b = list(val(f, 'read')); if (a.concat(b).some((v) => !Number.isFinite(v))) { OS.toast('Use numbers with commas between them.'); return; } const c = C.calibrate(a, b); if (!c.ok) { OS.toast(c.why); return; } edit((d) => { d.cal[d.mach] = { d: today(), gain: c.gain, zero: c.zero, err: c.err, pass: c.pass }; }, c.pass ? 'Load cell passed' : 'Load cell failed'); });
  act('align', (f) => { const a = list(val(f, 'a')), b = list(val(f, 'b')); U.al = a.concat(b).some((v) => !Number.isFinite(v)) ? { ok: false, why: 'Use numbers with commas between them.' } : C.align(a, b); OS.render(); });

  OS.rig = { KEY, read, shape, receive, load, next: () => nextSet(read()), state: U, stimToday, SIG, status() { const q = read(), n = q.sets.length + q.holds.length; return n ? [`${n1(n, 'set')} saved`, 'good'] : ['Files and demo today, machines later', 'muted']; } };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — HEALTH DASHBOARD: your body today on one screen ═══
   One page that brings together what other pages already hold, laid out like a monitoring screen:
   · Vitals           · latest heart rate, HRV against your baseline, blood pressure, blood oxygen, breathing rate and
                        steps, each with where and when it was measured (device readings from Connect and Live sensors,
                        Health record vitals, ring or strap nights)
   · Training load    · six weeks of logged training volume and this week against the four-week average (the acute:
                        chronic ratio), with the debate about it stated plainly (Gabbett 2016; Impellizzeri 2020)
   · Body             · the twin hologram (js/twinsec.js) lit where Myo has data, with one number per body system
   · Sleep            · hours, the device's sleep score and deep / REM / light per night from a ring or strap. Consumer
                        devices estimate stages with modest accuracy (Chinoy 2021); 7 hours or more (Watson 2015)
   · Glucose          · the latest day of sensor readings imported through Connect (js/connect.js): average,
                        variability (CV, consensus target 36% or less: Danne 2017), time in 70–180 mg/dL (Battelino
                        2019) and in 70–140 mg/dL, where healthy adults spend most of the day (Shah 2019). Fasting
                        glucose and HbA1c from labs when there is no sensor
   · Biomarker trends · lab history for apoB, hs-CRP, HbA1c, vitamin D, testosterone and cortisol
   · Readiness        · Myo's readiness estimate (js/core.js scores) broken into what moved it
   · What stands out  · plain on-device rules over the above, each with its source and a link; Myo AI only on tap
   Values outside the range Myo plans around show the neutral "plans paused" wording (launch plan r0c): no urgent cards,
   no thresholds. Not a medical device and not a diagnosis.
   "Show example data" fills empty panels with values marked "example"; it lives in memory only and is never saved or
   sent. This page stores nothing. Charts use the first three slots of a colour-blind-checked palette. */
(function () {
  'use strict';
  const { esc, icon, dayKey, addDays, fmtDate, clamp } = OS;
  const D = { example: false };
  const num = (x) => (x == null || x === '' || !Number.isFinite(Number(x)) ? null : Number(x));
  const r1 = (x) => Math.round(x * 10) / 10;
  const mean = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : null);
  const has = (r) => !!(OS.views && OS.views[r]);
  const safe = (f, d) => { try { return f(); } catch { return d; } };
  const today = () => dayKey();
  const shift = (k, n) => dayKey(addDays(new Date(k + 'T12:00:00'), n));
  const ago = (k) => (!k ? '' : k === today() ? 'today' : k === shift(today(), -1) ? 'yesterday' : fmtDate(k));
  const pm = (id) => `https://pubmed.ncbi.nlm.nih.gov/${id}/`;
  const SRC = {
    gabbett: ['Gabbett 2016, Br J Sports Med', 26758673], impell: ['Impellizzeri 2020, Int J Sports Physiol Perform', 32502973],
    chinoy: ['Chinoy 2021, Sleep', 33378539], ohayon: ['Ohayon 2004, Sleep', 15586779], watson: ['Watson 2015, Sleep', 26039963],
    danne: ['Danne 2017, Diabetes Care', 29162583], battelino: ['Battelino 2019, Diabetes Care', 31177185], shah: ['Shah 2019, J Clin Endocrinol Metab', 31127824]
  };
  const cite = (...ks) => ks.map((k) => `<a href="${pm(SRC[k][1])}" target="_blank" rel="noopener">${esc(SRC[k][0])}</a>`).join(' · ');

  /* ── the numbers (pure, tested in tools/test.mjs) ─────────────────── */
  // six 7-day windows ending today; this week against the average of the last four (the "coupled" ratio)
  function trainingLoad(log, end) {
    const T = end || today(), rows = (log || []).filter((r) => r && r.date && num(r.volume) != null);
    const weeks = [];
    for (let w = 5; w >= 0; w--) {
      const to = shift(T, -7 * w), from = shift(T, -7 * w - 6), inW = rows.filter((r) => r.date >= from && r.date <= to);
      weeks.push({ from, to, vol: inW.reduce((a, r) => a + Number(r.volume), 0), n: inW.length });
    }
    const first = rows.map((r) => r.date).sort()[0] || null;
    const acute = weeks[5].vol, chronic = (weeks[2].vol + weeks[3].vol + weeks[4].vol + weeks[5].vol) / 4;
    const ratio = first && first <= shift(T, -21) && chronic > 0 ? Math.round((acute / chronic) * 100) / 100 : null;   // three weeks of logs first
    const band = ratio == null ? null : ratio < 0.8 ? 'low' : ratio <= 1.3 ? 'steady' : ratio <= 1.5 ? 'rising' : 'sharp';
    return { weeks, acute, chronic: Math.round(chronic), ratio, band, first };
  }
  // ring or strap nights → hours and stage totals (light = asleep − deep − REM); stages only when they add up
  function nights(days) {
    return (days || []).filter((x) => x && x.d && num(x.sleepH) != null).slice(-7).map((x) => {
      const t = Number(x.sleepH), dp = num(x.deepH), rm = num(x.remH), ok = dp != null && rm != null && dp + rm <= t + 0.05;
      return { d: x.d, t: r1(t), deep: ok ? r1(dp) : null, rem: ok ? r1(rm) : null, light: ok ? r1(Math.max(0, t - dp - rm)) : null, score: num(x.sleepScore) };
    });
  }
  function glucoseStats(vals) {
    const v = (vals || []).map(Number).filter((x) => Number.isFinite(x)), n = v.length; if (!n) return null;
    const m = mean(v), sd = n > 1 ? Math.sqrt(v.reduce((a, x) => a + (x - m) ** 2, 0) / (n - 1)) : 0;
    const share = (f) => Math.round((v.filter(f).length / n) * 100);
    return { n, mean: Math.round(m), sd: r1(sd), cv: r1((sd / m) * 100), tir: share((x) => x >= 70 && x <= 180), t140: share((x) => x >= 70 && x <= 140),
      below: share((x) => x < 70), above: share((x) => x > 180), min: Math.min(...v), max: Math.max(...v) };
  }
  const toMg = (v, u) => (/mmol/i.test(u || '') ? v * 18.016 : v);
  // the latest day of sensor readings (local time), with the hour of each reading
  function glucoseDay(readings) {
    const g = (readings || []).filter((r) => r && r.k === 'glucose' && r.at && num(r.v) != null).map((r) => {
      const dt = new Date(r.at); return Number.isNaN(dt.getTime()) ? null : { day: dayKey(dt), h: dt.getHours() + dt.getMinutes() / 60, v: Math.round(toMg(Number(r.v), r.u)), src: r.src || '' };
    }).filter((r) => r && r.v >= 20 && r.v <= 600);
    if (!g.length) return null;
    const day = g.map((r) => r.day).sort().pop(), rows = g.filter((r) => r.day === day).sort((a, b) => a.h - b.h);
    return { day, rows, src: rows[0].src, ...glucoseStats(rows.map((r) => r.v)) };
  }
  // the same arithmetic as the readiness score in js/core.js, kept apart so the page can show what moved it
  function readinessParts(v) {
    const vt = v || {}, hrv = num(vt.hrv), rhr = num(vt.rhr), sl = num(vt.sleepH), ss = num(vt.sleepScore);
    if (hrv == null && rhr == null && sl == null) return null;
    const hb = num(vt.hrvBase) ?? hrv, rb = num(vt.rhrBase) ?? rhr;
    const parts = [
      ['HRV against your baseline', hrv != null && hb ? (hrv / hb - 1) * 60 : null, hrv != null ? `${hrv} ms, baseline ${hb} ms` : 'no HRV yet'],
      ['Resting heart rate against your baseline', rhr != null && rb != null ? (rb - rhr) * 2.5 : null, rhr != null ? `${rhr} bpm, baseline ${rb} bpm` : 'no resting heart rate yet'],
      ['Sleep against 7 hours', sl != null ? (sl - 7) * 8 : null, sl != null ? `${sl} h` : 'no sleep hours yet'],
      ['Sleep score against 80', ss != null ? (ss - 80) * 0.5 : null, ss != null ? `${ss} of 100` : 'no sleep score yet']
    ];
    const raw = 70 + parts.reduce((a, p) => a + (p[1] || 0), 0);
    return { base: 70, parts: parts.map(([n, x, t]) => ({ n, x: x == null ? null : r1(x), t })), total: Math.round(clamp(raw, 0, 100)), capped: raw > 100 || raw < 0 };
  }

  /* ── example data (memory only, marked on screen) ─────────────────── */
  function exNights() {
    const out = [];
    for (let i = 13; i >= 0; i--) {
      const w = Math.sin(i * 1.7), t = r1(7.2 + 0.5 * w);
      out.push({ d: shift(today(), -i), sleepH: t, deepH: r1(1.3 + 0.2 * Math.cos(i)), remH: r1(1.7 + 0.2 * Math.sin(i * 0.9)), sleepScore: Math.round(80 + 6 * w), spo2: 96 + (i % 3), resp: r1(14.2 + 0.4 * Math.cos(i)) });
    }
    return out;
  }
  function exGlucose() {
    const d = shift(today(), -1), out = [], meal = (h, at, amp) => (h < at ? 0 : amp * ((h - at) / 0.75) * Math.exp(1 - (h - at) / 0.75));
    for (let q = 0; q < 96; q++) {
      const h = q / 4, v = 86 + meal(h, 7.75, 38) + meal(h, 12.75, 30) + meal(h, 19.25, 42) + 3 * Math.sin(q * 1.3);
      out.push({ k: 'glucose', at: `${d}T${String(Math.floor(h)).padStart(2, '0')}:${String((q % 4) * 15).padStart(2, '0')}:00`, v: Math.round(v), u: 'mg/dL', src: 'Example' });
    }
    return out;
  }
  function exLog() {
    const out = [];
    for (let i = 41; i >= 1; i--) if (i % 7 === 1 || i % 7 === 3 || i % 7 === 5) out.push({ date: shift(today(), -i), name: 'Example session', volume: Math.round(7600 + (41 - i) * 40 + (i % 5) * 150), sets: 20 });
    return out;
  }

  /* ── gather ───────────────────────────────────────────────────────── */
  const wearDays = (s) => safe(() => { const W = s.wear; const p = W && OS.wear ? OS.wear.primaryOf(W) : null; return p ? W[p].days : []; }, []);
  function gather(s, sc) {
    const ex = D.example, v = s.vitals || {}, M = ((s.medtech && s.medtech.readings) || []), RV = ((s.record && s.record.vitals) || []);
    const realDays = wearDays(s), realN = nights(realDays), stagesReal = realN.some((n) => n.deep != null);
    const days = !stagesReal && ex ? exNights() : realDays, N = !stagesReal && ex ? nights(days) : realN;
    const realG = glucoseDay(M), G = realG || (ex ? glucoseDay(exGlucose()) : null);
    const realLog = (s.training && s.training.log) || [], L = trainingLoad(realLog.length || !ex ? realLog : exLog());
    const flags = new Set(safe(() => OS.redFlags(s).map((f) => f.id), []));
    const lastR = (ks) => M.filter((r) => ks.includes(r.k) && num(r.v) != null && r.at).sort((a, b) => String(a.at).localeCompare(String(b.at))).pop() || null;
    const lastV = (k) => RV.filter((r) => num(r[k]) != null && r.d).sort((a, b) => String(a.d).localeCompare(String(b.d))).pop() || null;
    const lastW = (k) => [...days].reverse().find((x) => num(x[k]) != null) || null;
    const T = [];
    const hr = lastR(['hr']);
    if (hr) T.push({ k: 'hr', n: 'Heart rate', v: Math.round(hr.v), u: 'bpm', sub: `${hr.src || 'Device'} · ${ago(dayKey(new Date(hr.at)))}`, fl: ['hr'] });
    else if (num(v.rhr) != null) T.push({ k: 'hr', n: 'Resting heart rate', v: Math.round(v.rhr), u: 'bpm', sub: num(v.rhrBase) != null ? `Baseline ${v.rhrBase} bpm` : 'Latest night', fl: ['rhr'] });
    else T.push(ex ? { k: 'hr', n: 'Heart rate', v: 62, u: 'bpm', sub: 'Example', ex: true } : { k: 'hr', n: 'Heart rate', v: null, u: 'bpm', sub: 'No reading yet' });
    if (num(v.hrv) != null) T.push({ k: 'hrv', n: 'HRV', v: Math.round(v.hrv), u: 'ms', sub: num(v.hrvBase) != null ? `Baseline ${v.hrvBase} ms` : 'Latest night', trend: (v.hrvTrend || []).filter((x) => num(x) != null) });
    else T.push(ex ? { k: 'hrv', n: 'HRV', v: 64, u: 'ms', sub: 'Example', ex: true } : { k: 'hrv', n: 'HRV', v: null, u: 'ms', sub: 'Connect a ring or strap' });
    const bpR = v.bp && num(v.bp.sys) != null ? { sys: v.bp.sys, dia: v.bp.dia, d: v.bp.at ? dayKey(new Date(v.bp.at)) : null, src: 'Device' } : null;
    const bpV = lastV('sbp'), bp = bpR && (!bpV || (bpR.d || '') >= bpV.d) ? bpR : bpV ? { sys: bpV.sbp, dia: bpV.dbp, d: bpV.d, src: 'Health record' } : null;
    if (bp) T.push({ k: 'bp', n: 'Blood pressure', v: `${Math.round(bp.sys)}/${bp.dia != null ? Math.round(bp.dia) : '–'}`, u: 'mmHg', sub: `${bp.src}${bp.d ? ` · ${ago(bp.d)}` : ''}`, fl: ['bp'] });
    else T.push(ex ? { k: 'bp', n: 'Blood pressure', v: '118/76', u: 'mmHg', sub: 'Example', ex: true } : { k: 'bp', n: 'Blood pressure', v: null, u: 'mmHg', sub: 'No reading yet' });
    const ox = lastR(['spo2']), oxV = lastV('spo2'), oxW = lastW('spo2');
    const oxB = ox ? { v: ox.v, d: dayKey(new Date(ox.at)), src: ox.src || 'Device' } : oxV ? { v: oxV.spo2, d: oxV.d, src: 'Health record' } : oxW ? { v: oxW.spo2, d: oxW.d, src: stagesReal || realDays.length ? 'Night average' : 'Example', ex: !realDays.length } : null;
    if (oxB) T.push({ k: 'spo2', n: 'Blood oxygen', v: Math.round(oxB.v), u: '%', sub: `${oxB.src} · ${ago(oxB.d)}`, ex: oxB.ex, fl: ['spo2'] });
    else T.push({ k: 'spo2', n: 'Blood oxygen', v: null, u: '%', sub: 'No reading yet' });
    const br = lastR(['rr', 'resp']), brV = lastV('rr'), brW = lastW('resp');
    const brB = br ? { v: br.v, d: dayKey(new Date(br.at)), src: br.src || 'Device' } : brV ? { v: brV.rr, d: brV.d, src: 'Health record' } : brW ? { v: brW.resp, d: brW.d, src: realDays.length ? 'Night average' : 'Example', ex: !realDays.length } : null;
    if (brB) T.push({ k: 'rr', n: 'Breathing rate', v: r1(brB.v), u: '/min', sub: `${brB.src} · ${ago(brB.d)}`, ex: brB.ex, fl: ['rr', 'resp'] });
    else T.push({ k: 'rr', n: 'Breathing rate', v: null, u: '/min', sub: 'No reading yet' });
    T.push(num(v.steps) != null ? { k: 'steps', n: 'Steps today', v: Math.round(v.steps).toLocaleString(), u: '', sub: 'Phone or wearable' } : { k: 'steps', n: 'Steps today', v: null, u: '', sub: 'No count yet' });
    T.forEach((t) => { t.paused = (t.fl || []).some((id) => flags.has(id)); });
    const mk = (id) => (s.markers || []).find((m) => m.id === id) || null;
    const hist = (id) => safe(() => (OS.record ? OS.record.historyOf(s, id) : (mk(id) && mk(id).history) || []), []);
    const B = [['apob'], ['crp'], ['a1c'], ['vitd'], ['tt'], ['cort']].map(([id]) => {
      const m = mk(id); if (!m) return null; const H = hist(id).filter((h) => num(h[1]) != null), last = H.length ? H[H.length - 1] : OS.hasValue(m) ? [s.labsDate || null, Number(m.value)] : null;
      return last ? { id, n: m.name, u: m.unit, H, last, paused: flags.has(id) } : null;
    }).filter(Boolean);
    const R = readinessParts(v), dates = [realDays.length ? realDays[realDays.length - 1].d : null, realG ? realG.day : null, realLog.map((r) => r.date).sort().pop() || null, s.labsDate || null, ...M.map((r) => (r.at ? dayKey(new Date(r.at)) : null))].filter(Boolean).sort();
    return { T, N, stagesReal, stagesEx: !stagesReal && ex && N.length > 0, G, gEx: !realG && !!G, L, lEx: !realLog.length && ex, B, R, ready: sc ? sc.readiness : null, latest: dates.pop() || null, flags: [...flags], mk };
  }

  /* ── what stands out (plain rules, each with its source) ─────────── */
  function standouts(s, X) {
    const out = [], v = s.vitals || {}, hrv = num(v.hrv), hb = num(v.hrvBase), sl = num(v.sleepH);
    if (X.flags.length) out.push({ ic: 'pause', t: `Myo has paused plans for ${X.flags.length} result${X.flags.length > 1 ? 's' : ''}`, d: `${OS.PAUSE_WHY}. A healthcare professional can help you understand them.`, go: 'record', gl: 'Open Health record' });
    const P = safe(() => (OS.procedure ? OS.procedure.recovery(s) : null), null);
    if (P && P.phase === 'recovering') out.push({ ic: 'pause', t: `Hard training paused after surgery (day ${P.daysSince || 0} of ${OS.procedure.RECOVER_DAYS})`, d: 'Training keeps your weights where they are until you record that your surgical team has cleared you.', go: has('surgery') ? 'surgery' : 'training', gl: has('surgery') ? 'Open Procedure care' : 'Open Training' });
    if (hrv != null && hb) {
      const pct = Math.round((hrv / hb - 1) * 100);
      if (pct >= 5) out.push({ ic: 'heart', t: `HRV is ${pct}% above your baseline`, d: `${sl != null ? `With ${sl} hours of sleep, today` : 'Today'} suits the session you planned.`, go: 'training', gl: 'Open Training', src: 'From your ring or strap' });
      else if (pct <= -10) out.push({ ic: 'heart', t: `HRV is ${-pct}% below your baseline`, d: 'Lower HRV is common after hard days, short sleep, alcohol or illness. An easier session or a rest day is a reasonable choice today.', go: has('recovery') ? 'recovery' : 'training', gl: has('recovery') ? 'Open Recovery' : 'Open Training', src: 'From your ring or strap' });
    }
    if (sl != null && sl < 7) out.push({ ic: 'sleep', t: `${sl} hours of sleep last night`, d: 'Adults do best with at least 7 hours a night.', go: 'sleep', gl: 'Open Sleep', cite: cite('watson') });
    if (X.L.ratio != null && !X.lEx) {
      if (X.L.band === 'sharp' || X.L.band === 'rising') out.push({ ic: 'training', t: `This week's training is ${X.L.ratio}× your four-week average`, d: 'Raising load gradually is a common coaching rule. Studies disagree on whether this ratio predicts injury, so use it as a prompt to check how you feel.', go: 'training', gl: 'Open Training', cite: cite('gabbett', 'impell') });
      else if (X.L.band === 'low') out.push({ ic: 'training', t: `A lighter week: ${X.L.ratio}× your four-week average`, d: 'Fine for a planned easier week. If it wasn’t planned, Training can rebuild the plan around your week.', go: 'training', gl: 'Open Training' });
    }
    if (X.G && !X.gEx) {
      if (X.G.cv > 36) out.push({ ic: 'fuel', t: `Glucose varied more than the consensus target on ${ago(X.G.day)}`, d: `Variability (CV) was ${X.G.cv}%; the international consensus aims for 36% or less. Food shows which meals came before the biggest rises.`, go: 'food', gl: 'Open Food', cite: cite('danne') });
      else out.push({ ic: 'fuel', t: `Glucose stayed in 70–140 mg/dL for ${X.G.t140}% of ${ago(X.G.day)}`, d: 'In a multicentre study, healthy adults spent a median 96% of the day in that range.', go: 'food', gl: 'Open Food', cite: cite('shah') });
    }
    const moved = X.B.filter((b) => b.H.length >= 2).map((b) => ({ b, ch: (b.H[b.H.length - 1][1] - b.H[0][1]) / Math.abs(b.H[0][1] || 1) })).sort((a, c) => Math.abs(c.ch) - Math.abs(a.ch))[0];
    if (moved && Math.abs(moved.ch) >= 0.05) { const b = moved.b; out.push({ ic: 'biology', t: `${b.n} moved from ${b.H[0][1]} to ${b.last[1]} ${b.u} over ${b.H.length} tests`, d: 'Health record shows the range Myo plans around for it and what your plan does about it.', go: 'record', gl: 'Open Health record', src: 'From your lab results' }); }
    if (s.labsDate && num(s.retestDays)) {
      const due = shift(s.labsDate, Number(s.retestDays)), left = Math.round((new Date(due + 'T12:00:00') - new Date(today() + 'T12:00:00')) / 864e5);
      if (left <= 21) out.push({ ic: 'calendar', t: left < 0 ? `Your lab check was due ${fmtDate(due)}` : `Your next lab check is due ${fmtDate(due)}`, d: `Myo re-tests your markers every ${s.retestDays} days so the trends above stay current.`, go: has('care') ? 'care' : 'record', gl: has('care') ? 'Open Care and calendar' : 'Open Health record' });
    }
    return out.slice(0, 6);
  }

  /* ── drawing ──────────────────────────────────────────────────────── */
  const exMark = (on) => (on ? '<span class="dsh-exm">example</span>' : '');
  function tile(t) {
    const sp = t.trend && t.trend.length > 1 ? OS.spark(t.trend, 96, 24) : '';
    return `<div class="dsh-t${t.ex ? ' ex' : ''}${t.v == null ? ' none' : ''}"><span class="dsh-tl">${esc(t.n)}${exMark(t.ex)}</span>
      <b class="num">${t.v == null ? '—' : esc(String(t.v))}${t.v != null && t.u ? `<small>${esc(t.u)}</small>` : ''}</b>${sp}
      <span class="dsh-ts">${t.paused ? `${icon('pause', 12)} ${esc(OS.PAUSE_WHY)}` : esc(t.sub)}</span></div>`;
  }
  function vitalsCard(X) {
    return `<section class="card" id="dsh-vitals"><div class="card-h"><h2>${icon('heart', 16)} Vitals</h2><span class="muted small">Latest readings</span></div>
      <div class="dsh-vt">${X.T.map(tile).join('')}</div>
      <p class="fine">Each reading says where and when it was taken. Add one in <a href="#record">Health record</a>${has('connect') ? ' or connect a device in <a href="#connect">Connect</a>' : ''}.</p></section>`;
  }
  function loadCard(X) {
    const L = X.L, W = L.weeks, max = Math.max(1, ...W.map((w) => w.vol)), top = Math.ceil(max / 5000) * 5000, H = 104, y0 = 118, bw = 30;
    const bars = W.map((w, i) => {
      const h = (w.vol / top) * H, x = 44 + i * 42, cur = i === W.length - 1;
      return `<g><rect x="${x}" y="${y0 - Math.max(h, w.vol ? 2 : 0)}" width="${bw}" height="${Math.max(h, w.vol ? 2 : 0)}" rx="4" fill="var(--accent)" opacity="${cur ? 1 : 0.5}"/>
        <rect x="${x - 6}" y="8" width="${bw + 12}" height="${y0 - 8}" fill="transparent"><title>${fmtDate(w.from)}–${fmtDate(w.to)}: ${w.vol.toLocaleString()} lb across ${w.n} session${w.n === 1 ? '' : 's'}</title></rect>
        ${cur && w.vol ? `<text x="${x + bw / 2}" y="${y0 - h - 6}" text-anchor="middle" class="dsh-lab">${(w.vol / 1000).toFixed(1)}k</text>` : ''}
        <text x="${x + bw / 2}" y="${y0 + 15}" text-anchor="middle" class="dsh-ax">${cur ? 'This wk' : esc(fmtDate(w.from))}</text></g>`;
    }).join('');
    const axis = [0, top / 2, top].map((v) => `<line x1="40" x2="296" y1="${y0 - (v / top) * H}" y2="${y0 - (v / top) * H}" stroke="var(--line)"/><text x="36" y="${y0 - (v / top) * H + 4}" text-anchor="end" class="dsh-ax">${v ? `${v / 1000}k` : '0'}</text>`).join('');
    const word = { low: 'Lighter than usual', steady: 'Steady build', rising: 'Rising', sharp: 'Sharp rise' }[L.band] || '';
    const any = W.some((w) => w.vol);
    return `<section class="card" id="dsh-load"><div class="card-h"><h2>${icon('training', 16)} Training load${exMark(X.lEx)}</h2>
        <span class="dsh-big"><b class="num">${L.ratio == null ? '—' : `${L.ratio}×`}</b><small>${L.ratio == null ? (any ? 'needs 3 weeks of logs' : 'no sessions yet') : `this week vs 4-week average · ${esc(word)}`}</small></span></div>
      ${any ? `<svg class="dsh-chart" viewBox="0 0 300 140" role="img" aria-label="Training volume for the last six weeks">${axis}${bars}</svg>
      <details class="dsh-num"><summary>Numbers</summary><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Week</th><th>Sessions</th><th>Volume (lb)</th></tr></thead><tbody>${W.map((w) => `<tr><td>${esc(fmtDate(w.from))}–${esc(fmtDate(w.to))}</td><td class="num">${w.n}</td><td class="num">${w.vol.toLocaleString()}</td></tr>`).join('')}</tbody></table></div></details>`
        : `<p class="small muted">Log sessions on <a href="#training">Training</a> and this shows six weeks of volume.</p>`}
      <p class="fine">Volume is weight × reps from your Training log. The ratio compares this week with the average of the last four; 0.8–1.3 is the band coaches often aim for, though studies disagree on whether it predicts injury (${cite('gabbett', 'impell')}).</p></section>`;
  }
  const STG = [['deep', 'Deep', 'var(--dsh-s1)'], ['rem', 'REM', 'var(--dsh-s2)'], ['light', 'Light', 'var(--dsh-s3)']];
  function sleepCard(s, X) {
    const v = s.vitals || {}, N = X.N, last = N[N.length - 1], st = N.filter((n) => n.deep != null);
    let chart = '';
    if (st.length) {
      const top = Math.max(9, Math.ceil(Math.max(...st.map((n) => n.t)))), H = 104, y0 = 118, bw = 26, gap = (256 - bw * st.length) / Math.max(1, st.length);
      const bars = st.map((n, i) => {
        const x = 44 + i * (bw + gap) + gap / 2; let y = y0;
        const segs = STG.map(([k, l, c]) => { const h = (n[k] / top) * H; y -= h; const r = `<rect x="${x.toFixed(1)}" y="${(y + 1).toFixed(1)}" width="${bw}" height="${Math.max(0, h - 2).toFixed(1)}" rx="${k === 'light' ? 4 : 1.5}" fill="${c}"><title>${esc(fmtDate(n.d))} · ${l} ${n[k]} h</title></rect>`; return r; }).join('');
        return `<g>${segs}<text x="${(x + bw / 2).toFixed(1)}" y="${y0 + 15}" text-anchor="middle" class="dsh-ax">${esc(fmtDate(n.d).replace(/^\w+ /, ''))}</text><text x="${(x + bw / 2).toFixed(1)}" y="${(y - 5).toFixed(1)}" text-anchor="middle" class="dsh-lab">${n.t}</text></g>`;
      }).join('');
      const seven = y0 - (7 / top) * H;
      const axis = `<line x1="40" x2="300" y1="${y0}" y2="${y0}" stroke="var(--line)"/><line x1="40" x2="300" y1="${seven}" y2="${seven}" stroke="var(--muted)" stroke-dasharray="3 4"/><text x="36" y="${seven + 4}" text-anchor="end" class="dsh-ax">7 h</text>`;
      chart = `<svg class="dsh-chart" viewBox="0 0 300 140" role="img" aria-label="Deep, REM and light sleep for the last ${st.length} nights">${axis}${bars}</svg>
        <div class="dsh-legend">${STG.map(([, l, c]) => `<span><i style="background:${c}"></i>${l}</span>`).join('')}<span><i class="dash"></i>7 hours</span></div>
        <details class="dsh-num"><summary>Numbers</summary><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Night</th><th>Asleep</th><th>Deep</th><th>REM</th><th>Light</th></tr></thead><tbody>${st.map((n) => `<tr><td>${esc(fmtDate(n.d))}</td><td class="num">${n.t} h</td><td class="num">${n.deep} h</td><td class="num">${n.rem} h</td><td class="num">${n.light} h</td></tr>`).join('')}</tbody></table></div></details>`;
    }
    const hrs = last ? last.t : num(v.sleepH), score = last && last.score != null ? last.score : num(v.sleepScore);
    const split = last && last.deep != null ? `${Math.round((last.deep / last.t) * 100)}% deep · ${Math.round((last.rem / last.t) * 100)}% REM` : '';
    return `<section class="card" id="dsh-sleep"><div class="card-h"><h2>${icon('sleep', 16)} Sleep${exMark(X.stagesEx)}</h2>${has('sleep') ? '<a class="link small" href="#sleep">Open Sleep</a>' : ''}</div>
      <div class="dsh-row"><div class="hstat"><span>Last night</span><b>${hrs == null ? '—' : `${hrs} h`}</b></div><div class="hstat"><span>Device sleep score</span><b>${score == null ? '—' : score}</b></div>${split ? `<div class="hstat"><span>Stages</span><b class="dsh-sm">${esc(split)}</b></div>` : ''}</div>
      ${chart || `<p class="small muted">${hrs == null ? 'No sleep yet. ' : ''}Connect a ring or strap in <a href="#wearables">Wearables</a> to see deep, REM and light sleep each night.</p>`}
      <p class="fine">Rings and straps estimate stages from movement and heart rate; agreement with a sleep lab is modest, so watch the trend more than one night (${cite('chinoy')}). Adults need at least 7 hours (${cite('watson')}); how much is deep and REM changes with age (${cite('ohayon')}).</p></section>`;
  }
  function glucoseCard(X) {
    const G = X.G, mk = X.mk;
    if (!G) {
      const g = mk('glu'), a = mk('a1c');
      return `<section class="card" id="dsh-glu"><div class="card-h"><h2>${icon('fuel', 16)} Glucose</h2></div>
        <div class="dsh-row">${g && OS.hasValue(g) ? `<div class="hstat"><span>Fasting glucose (lab)</span><b>${esc(String(g.value))} <small>${esc(g.unit)}</small></b></div>` : ''}${a && OS.hasValue(a) ? `<div class="hstat"><span>HbA1c (lab)</span><b>${esc(String(a.value))} <small>${esc(a.unit)}</small></b></div>` : ''}</div>
        <p class="small muted">No glucose sensor readings yet. ${has('connect') ? 'Import a sensor export in <a href="#connect">Connect</a> to see your day, ' : ''}or tap <b>Show example data</b> above to see what this panel shows.</p></section>`;
    }
    const lo = 50, hi = Math.max(200, Math.ceil(G.max / 25) * 25), X0 = 40, W = 256, y0 = 118, H = 104;
    const px = (h) => X0 + (h / 24) * W, py = (v) => y0 - ((clamp(v, lo, hi) - lo) / (hi - lo)) * H;
    const path = G.rows.map((r, i) => `${i ? 'L' : 'M'}${px(r.h).toFixed(1)} ${py(r.v).toFixed(1)}`).join(' ');
    const band = `<rect x="${X0}" y="${py(140).toFixed(1)}" width="${W}" height="${(py(70) - py(140)).toFixed(1)}" fill="var(--accent)" opacity=".08"/>`;
    const grid = [70, 140, 180].map((v) => `<line x1="${X0}" x2="${X0 + W}" y1="${py(v).toFixed(1)}" y2="${py(v).toFixed(1)}" stroke="var(--line)"${v === 180 ? ' stroke-dasharray="3 4"' : ''}/><text x="${X0 - 4}" y="${(py(v) + 4).toFixed(1)}" text-anchor="end" class="dsh-ax">${v}</text>`).join('');
    const xt = [0, 6, 12, 18, 24].map((h) => `<text x="${px(h).toFixed(1)}" y="${y0 + 15}" text-anchor="middle" class="dsh-ax">${String(h % 24).padStart(2, '0')}:00</text>`).join('');
    const hours = Array.from({ length: 24 }, (_, h) => { const in1 = G.rows.filter((r) => r.h >= h && r.h < h + 1); return in1.length ? `<rect x="${px(h).toFixed(1)}" y="8" width="${(W / 24).toFixed(1)}" height="${y0 - 8}" fill="transparent"><title>${String(h).padStart(2, '0')}:00–${String(h + 1).padStart(2, '0')}:00 · average ${Math.round(mean(in1.map((r) => r.v)))} mg/dL</title></rect>` : ''; }).join('');
    return `<section class="card" id="dsh-glu"><div class="card-h"><h2>${icon('fuel', 16)} Glucose${exMark(X.gEx)}</h2><span class="muted small">${esc(ago(G.day))} · ${G.n} sensor readings</span></div>
      <svg class="dsh-chart" viewBox="0 0 300 140" role="img" aria-label="Glucose sensor readings across ${esc(ago(G.day))}">${band}${grid}${xt}<path d="${path}" fill="none" stroke="var(--accent)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>${hours}</svg>
      <div class="dsh-row"><div class="hstat"><span>Average</span><b>${G.mean} <small>mg/dL</small></b></div><div class="hstat"><span>Variability (CV)</span><b>${G.cv}%</b></div><div class="hstat"><span>In 70–140</span><b>${G.t140}%</b></div><div class="hstat"><span>In 70–180</span><b>${G.tir}%</b></div></div>
      <details class="dsh-num"><summary>Numbers</summary><p class="small">Lowest ${G.min} · highest ${G.max} mg/dL · below 70: ${G.below}% · above 180: ${G.above}% of readings.</p></details>
      <p class="fine">The shaded band is 70–140 mg/dL, where healthy adults spent a median 96% of the day in a multicentre study (${cite('shah')}). 70–180 and a CV of 36% or less are the consensus targets for sensor users (${cite('battelino', 'danne')}). Wellness tracking, not a diagnosis.</p></section>`;
  }
  function bioCard(X) {
    if (!X.B.length) return `<section class="card" id="dsh-bio"><div class="card-h"><h2>${icon('biology', 16)} Biomarker trends</h2></div><p class="small muted">Add lab results in <a href="#record">Health record</a> and their trends show here.</p></section>`;
    const tileB = (b) => {
      const vals = b.H.map((h) => h[1]), first = b.H[0], ch = b.H.length > 1 ? r1(b.last[1] - first[1]) : null;
      return `<div class="dsh-b"><span class="dsh-tl">${esc(b.n)}</span><b class="num">${esc(String(b.last[1]))}<small>${esc(b.u)}</small></b>
        ${vals.length > 1 ? OS.spark(vals, 110, 26) : ''}
        <span class="dsh-ts">${b.paused ? `${icon('pause', 12)} ${esc(OS.PAUSE_WHY)}` : ch == null ? `One result${b.last[0] ? `, ${esc(fmtDate(b.last[0]))}` : ''}` : `${ch > 0 ? 'Up' : ch < 0 ? 'Down' : 'No change'}${ch ? ` ${Math.abs(ch)}` : ''} since ${esc(new Date(first[0] + 'T12:00:00').toLocaleDateString(undefined, { month: 'short', year: 'numeric' }))} · ${b.H.length} tests`}</span></div>`;
    };
    return `<section class="card" id="dsh-bio"><div class="card-h"><h2>${icon('biology', 16)} Biomarker trends</h2><a class="link small" href="#record">Open Health record</a></div>
      <div class="dsh-bt">${X.B.map(tileB).join('')}</div>
      <p class="fine">From your lab results. Whether a change is good depends on the marker: Health record shows the range Myo plans around for each.</p></section>`;
  }
  // one number per body system around the hologram; a chip scrolls to the panel that shows it
  function bodyCard(s, X) {
    const Bd = safe(() => OS.twinsec.body(s), null), v = s.vitals || {}, mk = X.mk, val = (id) => { const m = mk(id); return m && OS.hasValue(m) ? `${m.value}${m.unit === '%' ? '' : ' '}${m.unit}` : null; };
    const hrT = X.T.find((t) => t.k === 'hr'), oxT = X.T.find((t) => t.k === 'spo2');
    const C = [
      ['nerve', 'Brain and sleep', num(v.hrv) != null ? `HRV ${Math.round(v.hrv)} ms` : num(v.sleepH) != null ? `${v.sleepH} h sleep` : null, 'dsh-sleep'],
      ['hormone', 'Hormones', val('cort') ? `Cortisol ${val('cort')}` : val('tsh') ? `TSH ${val('tsh')}` : null, 'dsh-bio'],
      ['lung', 'Lungs', oxT && oxT.v != null && !oxT.ex ? `SpO₂ ${oxT.v}%` : null, 'dsh-vitals'],
      ['vessel', 'Heart', hrT && hrT.v != null && !hrT.ex ? `${hrT.v} bpm` : val('apob') ? `apoB ${val('apob')}` : null, 'dsh-vitals'],
      ['muscle', 'Muscles', X.L.ratio != null && !X.lEx ? `Load ${X.L.ratio}×` : null, 'dsh-load'],
      ['digest', 'Metabolism', X.G && !X.gEx ? `Glucose ${X.G.mean} mg/dL` : val('a1c') ? `HbA1c ${val('a1c')}` : null, 'dsh-glu'],
      ['immune', 'Immune', val('crp') ? `hs-CRP ${val('crp')}` : null, 'dsh-bio'],
      ['kidney', 'Kidneys', val('egfr') ? `eGFR ${val('egfr')}` : null, null],
      ['bone', 'Bone and nutrients', val('vitd') ? `Vitamin D ${val('vitd')}` : null, 'dsh-bio']
    ];
    const col = (L) => L.map(([k, n, t, to]) => {
      const ly = Bd && Bd.layers.find((l) => l.k === k), c = ly ? ly.c : 'var(--accent)', inner = `<i style="background:${c}"></i><span>${esc(n)}</span><b>${t ? esc(t) : 'No data yet'}</b>`;
      return to ? `<button type="button" class="dsh-chip${t ? '' : ' none'}" data-act="dsh-go" data-t="${to}">${inner}</button>` : `<a class="dsh-chip${t ? '' : ' none'}" href="#${ly && has(ly.go) ? ly.go : 'record'}">${inner}</a>`;
    }).join('');
    const lit = Bd ? Bd.layers.filter((l) => l.on).length : 0;
    return `<section class="card dsh-body" id="dsh-body" aria-label="Your body today">
      <div class="card-h"><h2>${icon('twin', 16)} Your body today</h2><span class="dsh-lit">${Bd ? `${lit} of ${Bd.layers.length} systems lit` : ''}</span></div>
      <div class="dsh-fig"><div class="dsh-col">${col(C.slice(0, 4))}</div>${Bd ? Bd.html : '<div class="dsh-holo-none" aria-hidden="true"></div>'}<div class="dsh-col">${col(C.slice(4))}</div></div>
      <p class="dsh-tag">Lit where Myo has your data · a planning model, not a medical image</p></section>`;
  }
  function readyCard(X) {
    const R = X.R;
    if (!R) return `<section class="card" id="dsh-ready"><div class="card-h"><h2>${icon('score', 16)} Readiness</h2></div><p class="small muted">Readiness needs HRV, resting heart rate or sleep. Connect a ring or strap in <a href="#wearables">Wearables</a>.</p></section>`;
    const mx = Math.max(10, ...R.parts.map((p) => Math.abs(p.x || 0)));
    return `<section class="card" id="dsh-ready"><div class="card-h"><h2>${icon('score', 16)} Readiness</h2><span class="muted small">Myo's estimate for today</span></div>
      <div class="dsh-rd">${OS.ring(X.ready, 112, 10, 'Readiness')}<div class="dsh-rdn"><b class="num">${X.ready ?? '—'}</b><span>of 100</span></div></div>
      <ul class="dsh-parts"><li class="base"><span>Starting point</span><b class="num">70</b></li>${R.parts.map((p) => `<li${p.x == null ? ' class="none"' : ''}><span>${esc(p.n)}<small>${esc(p.t)}</small></span>
        <i class="dsh-pb" aria-hidden="true"><i style="${p.x == null ? '' : `${p.x >= 0 ? 'left:50%' : `right:50%`};width:${((Math.abs(p.x) / mx) * 50).toFixed(1)}%`}" class="${p.x >= 0 ? 'up' : 'dn'}"></i></i>
        <b class="num">${p.x == null ? '—' : `${p.x >= 0 ? '+' : '−'}${Math.abs(p.x)}`}</b></li>`).join('')}</ul>
      <p class="fine">${R.capped ? 'The total is kept between 0 and 100. ' : ''}An estimate from your own numbers to help plan training, not a medical measure.</p></section>`;
  }
  function standoutCard(s, X) {
    const L = standouts(s, X);
    return `<section class="card" id="dsh-ins"><div class="card-h"><h2>${icon('insights', 16)} What stands out</h2>${has('coach') ? `<a class="btn ghost sm" href="#coach">${icon('coach', 14)} Ask Coach</a>` : ''}</div>
      ${L.length ? `<ul class="dsh-ins">${L.map((x) => `<li><span class="dsh-ic">${icon(x.ic, 16)}</span><div><b>${esc(x.t)}</b><p class="small">${esc(x.d)}</p><p class="fine">${x.cite ? `Source: ${x.cite}` : x.src ? esc(x.src) : ''}${has(x.go) ? `${x.cite || x.src ? ' · ' : ''}<a href="#${x.go}">${esc(x.gl)}</a>` : ''}</p></div></li>`).join('')}</ul>`
        : '<p class="small muted">Nothing stands out yet. As your ring, training log, labs and glucose sensor fill in, Myo points out what changed.</p>'}
      <p class="fine">Plain rules over your own numbers, worked out on this device. Nothing here is sent to Myo AI unless you open it and ask.</p></section>`;
  }

  OS.register('dashboard', {
    title: 'Health dashboard', icon: 'dashboard',
    render(s, sc) {
      const X = gather(s, sc);
      const right = `<div class="hstat"><span>Readiness</span><b>${X.ready ?? '—'}</b></div><div class="hstat"><span>Latest data</span><b class="dsh-sm">${X.latest ? esc(ago(X.latest)) : 'none yet'}</b></div>
        <button class="btn ghost sm" data-act="dsh-ex" aria-pressed="${D.example}">${icon(D.example ? 'x' : 'eye', 15)} ${D.example ? 'Hide example data' : 'Show example data'}</button>`;
      return `${OS.ui.head('Your body today', 'Health dashboard', 'Vitals, sleep, glucose, training load, biomarkers and readiness on one screen, from the data Myo already holds. Every number says where it came from.', right)}
        ${OS.sampleBanner ? OS.sampleBanner(s) : ''}
        ${D.example ? `<div class="banner" role="note"><div><strong>Example data is filling the empty panels.</strong> Values marked “example” aren’t yours. They aren’t saved or sent anywhere.</div></div>` : ''}
        <div class="dsh-grid">
          <div class="stack dsh-c2">${bodyCard(s, X)}${loadCard(X)}</div>
          <div class="stack dsh-c1">${vitalsCard(X)}${glucoseCard(X)}</div>
          <div class="stack dsh-c3">${sleepCard(s, X)}${bioCard(X)}</div>
        </div>
        <div class="grid g-2-1 dsh-foot">${standoutCard(s, X)}${readyCard(X)}</div>
        <p class="fine">Myo is a wellness app: this dashboard isn’t a medical device and doesn’t diagnose. Values outside the range Myo plans around pause plans for them, in neutral words. This page stores nothing of its own.</p>`;
    }
  });

  OS.act('dsh-ex', () => { D.example = !D.example; OS.render(); });
  OS.act('dsh-go', (el) => { const t = document.getElementById(el.dataset.t); if (t) { t.scrollIntoView({ behavior: 'smooth', block: 'start' }); t.classList.add('dsh-flash'); setTimeout(() => t.classList.remove('dsh-flash'), 1200); } });

  OS.dashboard = {
    trainingLoad, nights, glucoseStats, glucoseDay, readinessParts, standouts: (s) => standouts(s, gather(s, safe(() => OS.scores(s), null))),
    status(s) { const sc = safe(() => OS.scores(s), null), r = sc ? sc.readiness : null; return [r == null ? 'Vitals, sleep, glucose and training on one screen' : `Readiness ${r} · vitals, sleep and labs`, r == null ? 'muted' : 'good']; }
  };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — PERFORMANCE TECH: which training, recovery and brain technologies are worth your time ═══
   For members who use, or are thinking about, a recovery and performance center, a gym's smart machines or devices
   at home. Four tabs:
   · Your plan: a 2-minute quiz (goals, time, where, budget) plus the shared safety screen (s.recovery.screen, the
     same answers as Recovery), personalised with readiness, age and surgery recovery. Free foundations come first;
     then technologies ranked by goal fit × evidence grade, with what was left out and why. Plan items can be added
     to the protocol, and each can be tracked in Insights' "Does it work?".
   · Technologies: 27 technologies in five groups (train, recover, brain, measure, not supported), each with what it
     does, an evidence grade, dose, who should avoid it, rough cost, a home equivalent and PubMed sources. Generic
     names only: no brand, center or company is named or endorsed.
   · Does it work for you: log sessions (minutes, energy and soreness before and after); Myo compares the morning
     after session days with other mornings (HRV, resting heart rate, sleep quality) from the Insights table, with a
     bootstrap 90% interval and the same "clear change" rule as Experiments. Personal tracking, not proof.
   · Choosing a center: grade a center's menu by evidence (ticks stay on this device), questions to ask before signing up, what a body-composition scan can and can't tell you,
     and a cost-per-visit calculator (arithmetic, not financial advice).
   Storage: this device only (localStorage "myo-techlab"), in Download my data and removed by Delete my data.
   Myo AI gets the plan's technology names, goals, session counts for 14 days and the verdicts, never notes. */
(function () {
  'use strict';
  const { esc, icon, pill, dayKey, addDays } = OS;
  const KEY = 'myo-techlab';
  const read = () => { try { const d = JSON.parse(localStorage.getItem(KEY) || '{}'); return d && typeof d === 'object' ? d : {}; } catch { return {}; } };
  const write = (d) => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* private mode: lasts for this visit */ } };
  const data = () => { const d = read(); d.quiz = d.quiz || null; d.sessions = Array.isArray(d.sessions) ? d.sessions : []; d.center = d.center || {}; d.asked = d.asked || {}; d.menu = Array.isArray(d.menu) ? d.menu.filter((k) => typeof k === 'string') : []; return d; };
  const T = { tab: 'plan', group: 'all', flash: null };
  const pm = (id) => `https://pubmed.ncbi.nlm.nih.gov/${id}/`;

  /* ── goals, places, budgets ── */
  const GOALS = [['recover', 'Recover from training faster'], ['sore', 'Less soreness and aches'], ['sleep', 'Sleep and calm'], ['fit', 'Fitness in less time'], ['strength', 'Strength in less time'],
    ['mobility', 'Mobility, balance and back'], ['focus', 'Focus'], ['comp', 'Body composition'], ['aging', 'Healthy aging: muscle, bone and falls']];
  const WHERE = [['home', 'At home'], ['gym', 'A regular gym'], ['center', 'A recovery and performance center']];
  const BUDGET = [[1, 'Under $25 a month'], [2, '$25 to $100 a month'], [3, '$100 to $250 a month'], [4, 'More than $250 a month']];
  const TIME = [[30, '30 minutes a week'], [60, '1 hour a week'], [120, '2 hours a week'], [180, '3 hours or more']];
  // extra safety questions; the first six are Recovery's, and the answers are shared with it
  const SAFE = [['heart', 'Heart disease, a heart rhythm problem or a pacemaker'], ['bp', 'High or low blood pressure that isn\'t controlled'], ['preg', 'Pregnancy'], ['raynaud', 'Raynaud\'s, cold urticaria or poor circulation'], ['seizure', 'Seizures or epilepsy'], ['photo', 'Medicines that make skin sensitive to light'],
    ['implant', 'An implanted electronic device (pacemaker, defibrillator, pump or stimulator)'], ['clot', 'A blood clot (DVT) or a clotting problem'], ['joint', 'A recent fracture, joint replacement, hernia or back surgery'], ['eye', 'Recent eye surgery or a detached retina'], ['lung', 'A collapsed lung, a burst eardrum or severe lung disease']];
  const COST = { 0: 'Free', 1: '$', 2: '$$', 3: '$$$' };
  const GRADE = { A: ['good', 'Strong evidence'], B: ['good', 'Good evidence'], C: ['warn', 'Limited evidence'], D: ['muted', 'Not supported'] };
  const GW = { A: 1, B: 0.85, C: 0.55, D: 0 };
  const GROUPS = [['train', 'Train'], ['recover', 'Recover'], ['brain', 'Brain'], ['measure', 'Measure'], ['unproven', 'Not supported']];

  /* ── the technologies: generic names; cost 0 free · 1 under about $100 one-off · 2 a few hundred dollars or under $50 a session · 3 a center membership or more ── */
  const TECH = [
    { k: 'adaptive', g: 'train', n: 'Adaptive resistance machine', what: 'A motor-driven machine that matches the resistance to your effort through the whole movement, including the lowering phase, so one or two all-out sets work every muscle fibre.',
      does: 'It works like flywheel and eccentric-overload training, which build strength and power at least as well as weights with fewer sets. Studies of the motorised machines themselves are small, and normal weights done to near failure work too.',
      grade: 'B', dose: '1 to 2 slow, all-out sets per movement, 1 to 2 times a week, about 20 minutes', wk: 40, goals: { strength: 3, aging: 2, comp: 2 }, avoid: ['heart', 'bp', 'joint', 'preg'], where: ['gym', 'center'], cost: 3,
      home: 'Slow lowering sets with dumbbells or bands, taken close to failure; a flywheel trainer', homeCost: 1, src: [['Petré 2018, flywheel training meta-analysis', 30547232], ['Douglas 2017, eccentric training review', 27647157], ['Iversen 2021, time-efficient strength training', 34125411]], go: 'training' },
    { k: 'sprint', g: 'train', n: 'Short-sprint smart bike', what: 'A bike that sets the resistance for two short all-out sprints inside a 10-minute ride.',
      does: 'Two 20-second sprints, three times a week, raised aerobic capacity and insulin sensitivity in the first trial of this method. A 2026 meta-analysis found that adding more sprints did not improve the gains, so a few hard sprints are enough.',
      grade: 'B', dose: '2 sprints of 20 seconds, 10 minutes in total, 3 times a week', wk: 30, goals: { fit: 3, comp: 1, aging: 1 }, avoid: ['heart', 'bp', 'preg', 'joint'], where: ['home', 'gym', 'center'], cost: 3,
      home: 'Any stationary bike: warm up, then two 20-second all-out sprints with 3 easy minutes between', homeCost: 0, src: [['Metcalfe 2012, reduced-exertion high-intensity training', 22124524], ['Hutchinson 2026, number of sprints meta-analysis', 42477971]], go: 'training', hard: true },
    { k: 'vibration', g: 'train', n: 'Whole-body vibration plate', what: 'You stand, squat or hold positions on a vibrating platform.',
      does: 'In postmenopausal women it improved lumbar spine bone density. In older adults it most often improved leg strength; benefits for balance were mixed, and no trial yet shows fewer falls.',
      grade: 'C', dose: '10 to 20 minutes, 3 times a week, in sets of 30 to 60 seconds', wk: 45, goals: { aging: 3, mobility: 1, strength: 1 }, avoid: ['preg', 'implant', 'clot', 'joint', 'eye'], where: ['home', 'gym', 'center'], cost: 2,
      home: 'Strength training and impact (hops, stairs) build bone and muscle for free', homeCost: 0, src: [['Marín-Cascales 2018, vibration and bone in postmenopausal women', 30142802], ['Dong 2026, vibration and fall-related capacities in older adults', 42391776]], go: 'bodycomp' },
    { k: 'breath', g: 'train', n: 'Breathing muscle trainer', what: 'A small handheld valve you breathe in against, which trains the muscles you breathe with.',
      does: 'Respiratory muscle training improved endurance performance in healthy people, more in less fit people and in longer events.',
      grade: 'B', dose: '30 breaths twice a day at about half your maximum effort', wk: 35, goals: { fit: 2, aging: 1 }, avoid: ['lung'], where: ['home', 'gym', 'center'], cost: 1,
      home: 'The trainer itself is a small one-off cost', homeCost: 1, src: [['Illi 2012, respiratory muscle training meta-analysis', 22765281]], go: 'lungs' },
    { k: 'hypoxia', g: 'train', n: 'Altitude or low-oxygen breathing', what: 'Breathing air with less oxygen, at rest or while training, to mimic altitude.',
      does: 'Living high and training low raised maximal oxygen uptake in athletes. Short sessions of low-oxygen breathing showed effects only in non-athletes, and the gains were small.',
      grade: 'C', dose: 'Only with trained staff; sessions of 30 to 60 minutes', wk: 60, goals: { fit: 1 }, avoid: ['heart', 'bp', 'preg', 'lung', 'seizure'], where: ['center'], cost: 3,
      home: 'Hard intervals on a bike or hill do more for fitness, for free', homeCost: 0, src: [['Kohlbrenner 2026, low-oxygen training meta-analysis', 42742930]], go: 'training' },
    { k: 'balance', g: 'train', n: 'Guided mobility and balance trainer', what: 'A cable or motor system that guides you through controlled movements with live feedback.',
      does: 'Balance and functional exercise, done regularly, reduces falls in older people by about a quarter. A machine can guide it, but it is the exercise that works, not the device.',
      grade: 'A', dose: '3 hours a week of balance and strength work, spread over the week', wk: 60, goals: { mobility: 3, aging: 3 }, avoid: ['joint'], where: ['home', 'gym', 'center'], cost: 3,
      home: 'Single-leg stands, heel-to-toe walking, tai chi and a mobility routine', homeCost: 0, src: [['Sherrington 2019, exercise for preventing falls (Cochrane)', 30703272]], go: 'function' },
    { k: 'massage', g: 'recover', n: 'Massage, including robotic back massage', what: 'Hands-on, gun or robotic pressure on tight muscles.',
      does: 'Massage was the most effective recovery method for soreness and perceived fatigue after exercise. For low back pain, it gives short-term relief only.',
      grade: 'B', dose: '10 to 30 minutes after hard sessions or when sore', wk: 30, goals: { sore: 3, recover: 2, mobility: 1, sleep: 1 }, avoid: ['clot', 'joint'], where: ['home', 'gym', 'center'], cost: 2,
      home: 'A foam roller or massage gun, 1 to 2 minutes per muscle', homeCost: 1, src: [['Dupuy 2018, choosing post-exercise recovery techniques', 29755363], ['Furlan 2015, massage for low back pain (Cochrane)', 26329399]], go: 'recovery' },
    { k: 'compress', g: 'recover', n: 'Compression boots or suit', what: 'Air cuffs that squeeze the legs (or the whole body) in waves.',
      does: 'Compression eased perceived fatigue after exercise. Effects on performance and muscle damage are small. For lymphoedema it is a medical treatment, set up by a specialist.',
      grade: 'C', dose: '20 to 30 minutes after hard sessions', wk: 40, goals: { recover: 2, sore: 1 }, avoid: ['clot', 'heart'], where: ['home', 'gym', 'center'], cost: 2,
      home: 'Compression garments, or legs up the wall for 10 minutes', homeCost: 1, src: [['Dupuy 2018, choosing post-exercise recovery techniques', 29755363]], go: 'recovery' },
    { k: 'redlight', g: 'recover', n: 'Red and near-infrared light', what: 'Panels or beds of red and near-infrared LEDs.',
      does: 'Light before exercise modestly improved strength and muscle endurance in a 2026 meta-analysis. Effects on recovery are small and protocols vary widely.',
      grade: 'C', dose: '5 to 20 minutes before training, 3 to 5 times a week', wk: 45, goals: { recover: 1, sore: 1, strength: 1 }, avoid: ['photo', 'preg', 'eye'], where: ['home', 'gym', 'center'], cost: 2,
      home: 'A home panel; protect your eyes either way', homeCost: 2, src: [['Zhai 2026, light therapy and muscle performance meta-analysis', 42757739]], go: 'recovery' },
    { k: 'cold', g: 'recover', n: 'Cold plunge, cold water and cryochamber', what: 'A few minutes at very low air temperature, or cold-water immersion.',
      does: 'Cold-water immersion gave the most consistent short-term drop in soreness, but how much that matters is unclear. Cold right after strength training can blunt muscle gains, so keep it away from those sessions.',
      grade: 'C', dose: '2 to 3 minutes in a supervised cryochamber, or 10 to 15 °C water for 2 to 5 minutes', wk: 15, goals: { sore: 2, recover: 1, focus: 1 }, avoid: ['heart', 'bp', 'raynaud', 'preg'], where: ['home', 'gym', 'center'], cost: 3,
      home: 'A cold shower finish or a cold bath', homeCost: 0, src: [['Liang 2026, cold-water immersion umbrella review', 42909756], ['Dupuy 2018, choosing post-exercise recovery techniques', 29755363]], go: 'recovery' },
    { k: 'sauna', g: 'recover', n: 'Traditional (Finnish) sauna', what: 'Dry heat at 80 to 100 °C, sometimes with steam from water on the stones.',
      does: 'In a Finnish study of 2,315 men followed for about 20 years, those who used a sauna 4 to 7 times a week had fewer fatal heart events than those who went once a week. That is a link, not proof. A review of 40 studies found possible benefits, but most were small. Recovery has the protocol.',
      grade: 'B', dose: '15 to 20 minutes at 80 to 90 °C, 2 to 4 times a week; cool down slowly and drink water after', wk: 60, goals: { sleep: 2, recover: 1, aging: 1 }, avoid: ['heart', 'bp', 'preg'], where: ['gym', 'center'], cost: 2,
      home: 'A hot bath 1 to 2 hours before bed', homeCost: 0, src: [['Laukkanen 2015, sauna use and fatal heart events (JAMA Internal Medicine)', 25705824], ['Hussain 2018, regular dry sauna systematic review', 29849692]], go: 'recovery' },
    { k: 'irsauna', g: 'recover', n: 'Far-infrared sauna', what: 'Infrared panels warm the body directly while the air stays at 45 to 60 °C, so it feels gentler than a hot sauna.',
      does: 'Most research comes from Japan, where 10 daily sessions in a 60 °C infrared sauna, under medical care, helped people with advanced heart failure walk further and have fewer symptoms in a randomised trial. For healthy people there is far less research than for traditional sauna, so expect relaxation rather than proven long-term effects.',
      grade: 'C', dose: '15 to 30 minutes at 45 to 60 °C, 2 to 4 times a week; rest and drink water after', wk: 70, goals: { sleep: 2, recover: 1, aging: 1 }, avoid: ['heart', 'bp', 'preg'], where: ['home', 'gym', 'center'], cost: 2,
      home: 'A hot bath 1 to 2 hours before bed', homeCost: 0, src: [['Tei 2016, infrared sauna in heart failure, randomised trial', 27001189], ['Hussain 2018, regular dry sauna systematic review', 29849692]], go: 'recovery' },
    { k: 'hydrogen', g: 'recover', n: 'Molecular hydrogen (inhaled or in water)', what: 'Breathing a low concentration of hydrogen gas, sometimes piped into an infrared sauna, or drinking water with hydrogen dissolved in it.',
      does: 'A 2024 meta-analysis of 27 small studies found no effect on endurance or strength, a small effect on jump power, and slightly lower effort and lactate during exercise. No trials have tested hydrogen together with a sauna, and in one trial an hour of breathing it lowered blood oxygen slightly. Hydrogen gas catches fire easily, so only certified equipment should be used.',
      grade: 'C', dose: 'As set by the device; there is no agreed dose', wk: 30, goals: { recover: 1 }, avoid: ['lung', 'preg'], where: ['home', 'center'], cost: 2,
      home: 'Nothing needed: sleep, food and water cover the basics', homeCost: 0, src: [['Zhou 2024, hydrogen and physical performance meta-analysis', 38903627], ['Grepl 2026, an hour of breathing hydrogen and blood oxygen', 41401441]], go: 'recovery' },
    { k: 'pemf', g: 'recover', n: 'PEMF mats and coils', what: 'Pulsed magnetic fields from a mat or a coil.', does: 'Some evidence for pain in knee osteoarthritis; little for general wellness or recovery. Recovery has the details.',
      grade: 'C', dose: 'As set by the device, usually 10 to 30 minutes', wk: 30, goals: { sore: 1 }, avoid: ['implant', 'preg'], where: ['home', 'center'], cost: 3,
      home: 'Movement and strength work do more for most joint pain', homeCost: 0, src: [], go: 'recovery' },
    { k: 'hbot', g: 'recover', n: 'Hyperbaric oxygen chamber', short: 'Proven only for specific medical conditions treated in hospitals; no good evidence for wellness or healthy aging, and real risks including fire.', what: 'A soft chamber pressurised slightly above normal air pressure, or a hard chamber at higher pressure where you breathe pure oxygen.',
      does: 'In hospitals, hyperbaric oxygen treats specific conditions such as decompression sickness, carbon monoxide poisoning and some wounds that won’t heal. For healthy aging, the best-known study had 35 older adults and no comparison group, so it can’t show a benefit. Risks include ear and sinus injury, seizures from oxygen, and fire: the FDA has reported serious injuries and deaths with these devices. Recovery has the details.',
      grade: 'D', dose: '—', wk: 60, goals: { recover: 1, aging: 1 }, avoid: ['lung', 'preg', 'seizure', 'eye'], where: ['center'], cost: 3, home: 'Sleep, slow breathing and easy movement', homeCost: 0,
      src: [['Hachmo 2020, hyperbaric oxygen in 35 older adults, no comparison group', 33206062], ['FDA: safe use of hyperbaric oxygen devices', 'https://www.fda.gov/medical-devices/letters-health-care-providers/follow-instructions-safe-use-hyperbaric-oxygen-therapy-devices-letter-health-care-providers']], go: 'recovery' },
    { k: 'hrvbio', g: 'brain', n: 'HRV biofeedback (slow breathing)', what: 'Breathing at about 6 breaths a minute while watching your heart rhythm on a screen or strap.',
      does: 'HRV biofeedback training was linked with a large drop in self-reported stress and anxiety in a meta-analysis. It needs only a phone or a chest strap.',
      grade: 'B', dose: '10 minutes a day, at least 5 days a week', wk: 50, goals: { sleep: 3, focus: 2, recover: 1 }, avoid: [], where: ['home', 'gym', 'center'], cost: 0,
      home: 'The breath pacer in Mind-body practice, with Live sensors for your pulse', homeCost: 0, src: [['Goessl 2017, HRV biofeedback meta-analysis', 28478782]], go: 'practice' },
    { k: 'sound', g: 'brain', n: 'Sound sessions: tuning forks, sound baths and binaural beats', what: 'Music, tones or tuning forks, sometimes with a slightly different tone in each ear (binaural beats), to relax or focus. Some centers market this as retuning the nervous system.',
      does: 'Listening to music lowered anxiety before surgery in a Cochrane review of 26 trials, and binaural beats had a medium effect on anxiety, attention and pain in a 2019 meta-analysis of 22 small studies. Claims that sound retunes the nervous system or an energy field have no controlled trials behind them.',
      grade: 'C', dose: '10 to 30 minutes at a comfortable volume; headphones for binaural beats', wk: 70, goals: { sleep: 2, focus: 1 }, avoid: ['seizure'], where: ['home', 'gym', 'center'], cost: 2,
      home: 'Headphones and calm music, or the sound programs in Mind-body practice', homeCost: 0, src: [['Bradt 2013, music for anxiety before surgery (Cochrane)', 23740695], ['Garcia-Argibay 2019, binaural beats meta-analysis', 30073406]], go: 'practice' },
    { k: 'neuro', g: 'brain', n: 'EEG neurofeedback', what: 'Sensors on the scalp read brain waves, and a game or sound rewards the patterns you are asked to produce.',
      does: 'In trials with a sham (fake) version, real neurofeedback did no better than sham, and in a 2025 meta-analysis blinded ratings of ADHD symptoms did not improve. Studies of better performance in healthy people are mixed and have design problems.',
      grade: 'D', dose: '—', wk: 60, goals: { focus: 1, sleep: 1 }, avoid: [], where: ['center'], cost: 3,
      home: 'HRV biofeedback, meditation and sleep have better evidence for calm and focus', homeCost: 0, src: [['Schönenberg 2017, real versus sham neurofeedback (Lancet Psychiatry)', 28803030], ['Westwood 2025, neurofeedback meta-analysis (JAMA Psychiatry)', 39661381], ['Gruzelier 2014, neurofeedback for performance review', 24125857]], go: 'brainrec' },
    { k: 'bia', g: 'measure', n: 'Body composition scan (bioimpedance)', what: 'You stand on a scale-like machine and hold handles while a small current estimates fat, muscle and water.',
      does: 'It tracks well with DEXA scans, but any single reading can be off by several percent, and it tends to overestimate lean mass. Use it for trends on the same machine, not for exact numbers.',
      grade: 'B', dose: 'Every 4 to 8 weeks, same machine, same time of day, before eating or exercise', wk: 0, goals: { comp: 3 }, avoid: ['implant', 'preg'], where: ['home', 'gym', 'center'], cost: 1,
      home: 'A smart scale or a tape measure for your waist', homeCost: 1, src: [['Dzator 2023, bioimpedance against DEXA in athletes', 36853902]], go: 'bodycomp' },
    { k: 'hrvscan', g: 'measure', n: 'HRV scan (heart rate variability)', what: 'A short reading of the small changes in time between heartbeats, from a chest strap, ring, finger sensor or camera, often shown as a stress or nervous-system score.',
      does: 'HRV is a well-studied marker of how your body is handling stress, sleep and training. Training adjusted to morning HRV improved HRV more than a fixed plan, with fitness gains at least as good. One reading means little, because HRV moves with sleep, alcohol, illness and breathing, and scans that claim to read organ health from a few minutes of HRV are not validated.',
      grade: 'B', dose: 'A 1 to 5 minute reading each morning, the same way each time, before coffee; follow the 7-day average', wk: 0, goals: { recover: 1, fit: 1, sleep: 1 }, avoid: [], where: ['home', 'gym', 'center'], cost: 1,
      home: 'A chest strap or ring each morning; Myo reads it in Wearables', homeCost: 1, src: [['Shaffer 2017, HRV measures and norms', 29034226], ['Manresa-Rocamora 2021, HRV-guided training meta-analysis', 34639599]], go: 'wearables' },
    { k: 'ivdrip', g: 'unproven', n: 'IV vitamin and hydration drips', what: 'Fluids with vitamins or minerals dripped into a vein at a clinic or drip bar.',
      does: 'For people who can eat and drink, there is no good evidence that vitamins by drip work better than by mouth; in the one placebo-controlled pilot of a popular vitamin mix, both groups improved and the difference was not significant. A needle in a vein can bring infection, an inflamed vein, and too much fluid for people with heart or kidney disease. A drip for dehydration from illness is medical care: see a clinician.',
      grade: 'D', dose: '—', wk: 0, goals: {}, avoid: ['heart', 'preg', 'clot'], where: ['center'], cost: 3,
      home: 'Water through the day, an oral rehydration drink after heavy sweating or a stomach bug, and vitamins from food. Ask your doctor about a blood test if you think you are low.', homeCost: 0,
      src: [['Drug and Therapeutics Bulletin 2023, IV vitamins: where is the evidence?', 37640530], ['Ali 2009, IV vitamin mix versus placebo, pilot trial', 19250003]], go: 'fuel' },
    { k: 'ozone', g: 'unproven', n: 'Ozonated water and ozone therapy', what: 'Water with ozone gas bubbled through it, for drinking or bathing, or ozone given in other ways.',
      does: 'No controlled trials show a health benefit from drinking ozonated water, and ozone does not last long in water. The FDA states that ozone is a toxic gas with no known useful medical application, and breathing it irritates the lungs. Ozone injections studied for back and joint pain are a separate medical procedure done by specialists.',
      grade: 'D', dose: '—', wk: 0, goals: {}, avoid: ['lung', 'preg'], where: ['home', 'center'], cost: 2,
      home: 'Plain drinking water. Never breathe ozone or run an ozone generator in a room people are in.', homeCost: 0,
      src: [['FDA rule 21 CFR 801.415 on ozone', 'https://www.ecfr.gov/current/title-21/chapter-I/subchapter-H/part-801/subpart-H/section-801.415'], ['EPA: ozone generators sold as air cleaners', 'https://www.epa.gov/indoor-air-quality-iaq/ozone-generators-are-sold-air-cleaners']], go: '' },
    { k: 'mwo', g: 'unproven', n: 'Multiwave oscillator', what: 'A device based on a design from the 1920s and 30s, with antennas or coils that give off a broad mix of radio frequencies, said to make cells resonate back to health.',
      does: 'We found no controlled human trials, and the idea that cells are tuned like radio receivers is not supported by biology. Radio-frequency fields close to the body may interfere with implanted electronic devices.',
      grade: 'D', dose: '—', wk: 0, goals: {}, avoid: ['implant', 'seizure', 'preg'], where: ['center'], cost: 3, home: 'Nothing needed', homeCost: 0, src: [], go: '' },
    { k: 'emf', g: 'unproven', n: 'EMF-free rooms and shielding', what: 'Rooms, beds, canopies or products said to block the electric and magnetic fields from phones, wifi and wiring.',
      does: 'The symptoms people report are real, but in 31 blinded experiments with 725 people who felt sensitive to these fields, they could not tell a real field from a sham one better than chance. Everyday exposure is usually far below international safety limits. Shielding is harmless but has no shown health benefit.',
      grade: 'D', dose: '—', wk: 0, goals: {}, avoid: [], where: ['home', 'center'], cost: 2,
      home: 'Keep your phone out of the bedroom or on do not disturb. That helps sleep because of light and alerts, not the fields.', homeCost: 0,
      src: [['Rubin 2005, review of blinded exposure studies', 15784787], ['Rubin 2010, review update', 19681059], ['WHO: electromagnetic fields', 'https://www.who.int/teams/environment-climate-change-and-health/radiation-and-health/non-ionizing/emf']], go: 'sleep' },
    { k: 'airsignal', g: 'unproven', n: 'Humidified-air "signal" devices', what: 'You breathe humidified air said to carry a signal that helps cells repair.', does: 'No controlled human trials show a health benefit.', grade: 'D', dose: '—', wk: 0, goals: {}, avoid: [], where: ['center'], cost: 3, home: 'Nothing needed', homeCost: 0, src: [] },
    { k: 'cellfreq', g: 'unproven', n: 'Light-and-frequency "cell recharge" devices', what: 'Short sessions combining light, frequencies and fields, said to recharge cells.', does: 'No published controlled trials show an effect.', grade: 'D', dose: '—', wk: 0, goals: {}, avoid: ['implant', 'seizure'], where: ['center'], cost: 3, home: 'Nothing needed', homeCost: 0, src: [] },
    { k: 'pods', g: 'unproven', n: 'Multi-sense relaxation pods', what: 'A bed or chamber that combines light, sound, vibration and gentle stimulation.', does: 'Relaxing is real, but no trials show benefits beyond lying down with slow breathing.', grade: 'D', dose: '—', wk: 0, goals: {}, avoid: ['seizure', 'implant'], where: ['center'], cost: 3,
      home: 'Lie down with slow breathing and a Sonosphere sound program in Recovery', homeCost: 0, src: [], go: 'recovery' }
  ];
  const byK = (k) => TECH.find((x) => x.k === k);
  const FOUNDATIONS = [['Sleep 7 to 9 hours', 'sleep'], ['Strength training twice a week', 'training'], ['150 minutes of moving a week', 'today'], ['Protein and plants at most meals', 'fuel'], ['Daylight in the morning', 'env']];

  /* ── who it suits ── */
  const screen = (s) => (s.recovery && s.recovery.screen) || {};
  const lc = (x) => x.charAt(0).toLowerCase() + x.slice(1);
  const safeTxt = (ks) => ks.map((k) => lc(SAFE.find((x) => x[0] === k)[1])).join('; ');
  const blockedBy = (t, sc) => t.avoid.filter((k) => sc[k]);
  function plan(s, q) {
    const sc = screen(s), R = OS.procedure ? OS.procedure.recovery(s) : null, age = +(s.profile && s.profile.age) || 0, rd = (() => { try { return OS.scores(s).readiness; } catch { return null; } })();
    const access = q.where === 'center' ? ['home', 'gym', 'center'] : q.where === 'gym' ? ['home', 'gym'] : ['home'];
    const goal = (t) => q.goals.reduce((a, g) => a + (t.goals[g] || 0), 0) + (age >= 50 ? (t.goals.aging || 0) * 0.5 : 0) + (rd != null && rd < 60 ? ((t.goals.recover || 0) + (t.goals.sleep || 0)) * 0.3 : 0);
    const out = { pick: [], held: [], skip: [], over: [], notes: [] };
    if (R) out.notes.push(`You have surgery ${R.phase === 'before' ? 'coming up' : 'in recovery'}: hard training technologies are paused until your surgeon clears you.`);
    if (rd != null && rd < 60) out.notes.push(`Readiness is ${rd} today, so recovery and sleep options are ranked higher. Save sprints for days at 60 or above.`);
    if (age >= 50) out.notes.push('At 50 and over, Myo ranks muscle, bone and balance higher.');
    let mins = 0;
    TECH.map((t) => ({ t, sc: goal(t) * GW[t.grade] })).sort((a, b) => b.sc - a.sc).forEach(({ t, sc: score }) => {
      if (t.grade === 'D') { if (goal(t) > 0 || t.g === 'unproven') out.skip.push(t); return; }
      if (score <= 0) return;
      const bl = blockedBy(t, sc);
      if (bl.length) { out.held.push({ t, why: `Ask your doctor first: ${safeTxt(bl)}` }); return; }
      if (R && t.g === 'train' && t.k !== 'breath') { out.held.push({ t, why: 'Paused while you recover from surgery' }); return; }
      if (!t.where.some((w) => access.includes(w))) { out.over.push({ t, why: `Needs ${t.where.includes('gym') ? 'a gym' : 'a center'}. Instead: ${t.home}` }); return; }
      const atHome = q.where === 'home' || (q.where === 'gym' && !t.where.includes('gym'));
      const cost = atHome ? t.homeCost : t.cost;
      if (cost > q.budget) { out.over.push({ t, why: `Over your budget. Instead: ${t.home}` }); return; }
      if (out.pick.length >= 5 || (out.pick.length && mins + t.wk > q.time * 1.1)) { out.over.push({ t, why: 'Doesn’t fit your weekly time after the higher-ranked ones' }); return; }
      mins += t.wk; out.pick.push({ t, atHome, why: q.goals.filter((g) => t.goals[g]).map((g) => GOALS.find((x) => x[0] === g)[1].toLowerCase()) });
    });
    out.mins = mins;
    return out;
  }

  /* ── does it work for you: the morning after session days against other mornings ── */
  const MET = [['hrv', 'HRV', 'ms', 1], ['rhr', 'Resting heart rate', 'bpm', -1], ['sleepQ', 'Sleep quality', '/5', 1]];
  const plus = (k, n) => dayKey(addDays(new Date(`${k}T12:00:00`), n));
  const mean = (a) => a.reduce((x, y) => x + y, 0) / (a.length || 1);
  const sdv = (a) => { const m = mean(a); return Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / Math.max(1, a.length - 1)); };
  function boot(a, b, n = 400) { let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; const pick = (x) => x[Math.floor(rnd() * x.length)]; const ds = []; for (let i = 0; i < n; i++) { const ra = a.map(() => pick(a)), rb = b.map(() => pick(b)); ds.push(mean(ra) - mean(rb)); } ds.sort((x, y) => x - y); return [ds[Math.floor(n * 0.05)], ds[Math.floor(n * 0.95)]]; }
  function verdicts(s) {
    const S = data().sessions, D = tryD(s), today = dayKey(), from = plus(today, -90), out = [];
    const ks = [...new Set(S.map((x) => x.k))];
    ks.forEach((k) => {
      const days = new Set(S.filter((x) => x.k === k && x.d >= from).map((x) => x.d));
      const res = MET.map(([m, label, unit, dir]) => {
        const a = [], b = [];
        for (let d = from; d < today; d = plus(d, 1)) { const nx = D[plus(d, 1)]; const v = nx && Number.isFinite(+nx[m]) ? +nx[m] : null; if (v == null) continue; (days.has(d) ? a : b).push(v); }
        if (a.length < 4 || b.length < 8) return { m, label, unit, n: [a.length, b.length], k: 'wait' };
        const diff = mean(a) - mean(b), [lo, hi] = boot(a, b), pooled = Math.sqrt((sdv(a) ** 2 + sdv(b) ** 2) / 2) || 1, dd = diff / pooled;
        const clear = (lo > 0 || hi < 0) && Math.abs(dd) >= 0.5;
        return { m, label, unit, n: [a.length, b.length], diff, lo, hi, k: !clear ? 'none' : diff * dir > 0 ? 'better' : 'worse' };
      });
      const L = S.filter((x) => x.k === k), feel = L.filter((x) => x.eb != null && x.ea != null), sore = L.filter((x) => x.sb != null && x.sa != null);
      out.push({ k, n: days.size, all: L.length, res, energy: feel.length ? mean(feel.map((x) => x.ea - x.eb)) : null, soreness: sore.length ? mean(sore.map((x) => x.sa - x.sb)) : null });
    });
    return out;
  }
  const tryD = (s) => { try { return OS.proof ? OS.proof.daily(s) : (OS.insights ? OS.insights.daily(s) : {}); } catch { return {}; } };
  const VK = { better: ['good', 'Likely better'], worse: ['bad', 'Likely worse'], none: ['muted', 'No clear change'], wait: ['muted', 'Not enough data yet'] };

  /* ── rendering ── */
  const linkBtn = (r, label) => (OS.views[r] ? `<a class="btn ghost sm" href="#${r}">${icon(OS.views[r].icon, 14)} ${esc(label || OS.views[r].title)}</a>` : '');
  const srcHref = (id) => (typeof id === 'string' && id.startsWith('https://') ? id : pm(id));
  const srcList = (t) => (t.src.length ? `<p class="small muted tl-src">Sources: ${t.src.map(([l, id]) => `<a href="${esc(srcHref(id))}" target="_blank" rel="noopener">${esc(l)}</a>`).join(' · ')}</p>` : '');
  const flash = () => (T.flash ? `<div class="banner ${T.flash[0] === 'warn' ? 'warn' : ''}" role="status">${esc(T.flash[1])}</div>` : '');

  function quizForm(s, q) {
    const sc = screen(s), opt = (name, list, v, type = 'radio') => list.map(([k, l]) => `<label class="tl-opt"><input type="${type}" name="${name}" value="${k}"${(type === 'checkbox' ? (v || []).includes(k) : String(v) === String(k)) ? ' checked' : ''}> ${esc(l)}</label>`).join('');
    return `<form class="card tl-quiz" data-submit="tl-quiz"><div class="card-h"><h2>Your 2-minute plan</h2></div>
      <fieldset><legend>What do you want most? Pick up to 3.</legend><div class="tl-opts">${opt('goal', GOALS, q && q.goals, 'checkbox')}</div></fieldset>
      <fieldset><legend>How much time a week?</legend><div class="tl-opts">${opt('time', TIME, q ? q.time : 60)}</div></fieldset>
      <fieldset><legend>Where can you go?</legend><div class="tl-opts">${opt('where', WHERE, q ? q.where : 'gym')}</div></fieldset>
      <fieldset><legend>Budget for this, beyond what you already pay</legend><div class="tl-opts">${opt('budget', BUDGET, q ? q.budget : 2)}</div></fieldset>
      <fieldset><legend>Safety: tick any that apply to you. These are shared with Recovery.</legend><div class="tl-opts">${SAFE.map(([k, l]) => `<label class="tl-opt"><input type="checkbox" name="safe" value="${k}"${sc[k] ? ' checked' : ''}> ${esc(l)}</label>`).join('')}</div></fieldset>
      <div class="row"><button class="btn" type="submit">${q ? 'Update my plan' : 'Make my plan'}</button>${q ? '<button class="btn ghost" type="button" data-act="tl-edit" data-v="0">Cancel</button>' : ''}</div></form>`;
  }

  function planTab(s) {
    const d = data(), q = d.quiz;
    if (!q || T.edit) return flash() + quizForm(s, q);
    const P = plan(s, q), tCard = ({ t, atHome, why }) => `<li class="tl-pick"><div class="card-h"><h3>${esc(t.n)}</h3>${pill(GRADE[t.grade][0], GRADE[t.grade][1])}</div>
        <p class="small">${esc(t.does)}</p>
        <p class="small"><b>Dose:</b> ${esc(t.dose)}${t.wk ? ` · about ${t.wk} min a week` : ''} · <b>Cost:</b> ${COST[atHome ? t.homeCost : t.cost]}${atHome ? ' at home' : ''}</p>
        ${why.length ? `<p class="small muted">For: ${esc(why.join(', '))}</p>` : ''}${atHome ? `<p class="small"><b>At home:</b> ${esc(t.home)}</p>` : ''}
        <div class="row tl-acts"><button class="btn ghost sm" data-act="tl-track" data-k="${t.k}">${icon('insights', 14)} Track if it works</button>${t.go ? linkBtn(t.go) : ''}</div></li>`;
    return `${flash()}${P.notes.map((n) => `<div class="banner" role="note">${esc(n)}</div>`).join('')}
      <section class="card"><div class="card-h"><h2>First, the free foundations</h2></div><p class="small muted">These do more than any machine. Technology adds a little on top of them.</p>
        <div class="ar-links">${FOUNDATIONS.map(([l, r]) => linkBtn(r, l)).join('')}</div></section>
      <section class="card"><div class="card-h"><h2>Worth your time</h2><span class="small muted">${P.pick.length ? `About ${P.mins} min a week of ${q.time >= 180 ? '180+' : q.time}` : ''}</span></div>
        ${P.pick.length ? `<ol class="tl-list">${P.pick.map(tCard).join('')}</ol>
        <div class="row"><button class="btn sm" data-act="tl-protocol">${icon('plus', 14)} Add to my protocol</button><button class="btn ghost sm" data-act="tl-edit" data-v="1">Change answers</button></div>`
        : `<p class="small">Nothing fits all your answers. Widen where you can go, your budget or your time, or start with the free foundations above.</p><button class="btn ghost sm" data-act="tl-edit" data-v="1">Change answers</button>`}</section>
      ${P.held.length ? `<section class="card"><div class="card-h"><h2>Not for you without a doctor’s OK</h2></div><ul class="tl-mini">${P.held.map(({ t, why }) => `<li><b>${esc(t.n)}</b><span class="small muted block">${esc(why)}</span></li>`).join('')}</ul></section>` : ''}
      ${P.over.length ? `<section class="card"><div class="card-h"><h2>Also matches, but left out</h2></div><ul class="tl-mini">${P.over.map(({ t, why }) => `<li><b>${esc(t.n)}</b><span class="small muted block">${esc(why)}</span></li>`).join('')}</ul></section>` : ''}
      ${P.skip.length ? `<section class="card"><div class="card-h"><h2>Skip these</h2></div><p class="small muted">Not supported by good evidence for what you want, whatever they cost.</p><ul class="tl-mini">${P.skip.map((t) => `<li><b>${esc(t.n)}</b><span class="small muted block">${esc(t.does)}</span></li>`).join('')}</ul></section>` : ''}`;
  }

  function techTab() {
    const list = TECH.filter((t) => T.group === 'all' || t.g === T.group);
    return `<div class="seg tl-filter" role="group" aria-label="Group">${[['all', 'All']].concat(GROUPS).map(([k, l]) => `<button aria-pressed="${T.group === k}" data-act="tl-group" data-g="${k}">${l}</button>`).join('')}</div>
      <p class="small muted">Generic names only: Myo doesn’t name, rank or endorse any brand or center. Cost: $ under about $100 once · $$ a few hundred dollars, or under $50 a session · $$$ a center membership or more.</p>
      <div class="tl-grid">${list.map((t) => `<section class="card tl-card"><div class="card-h"><h2>${esc(t.n)}</h2>${pill(GRADE[t.grade][0], GRADE[t.grade][1])}</div>
        <p class="small">${esc(t.what)}</p><p class="small"><b>What the evidence says:</b> ${esc(t.does)}</p>
        ${t.dose !== '—' ? `<p class="small"><b>Dose:</b> ${esc(t.dose)}</p>` : ''}
        <p class="small"><b>Cost:</b> ${COST[t.cost]}${t.home ? ` · <b>Instead or at home:</b> ${esc(t.home)}` : ''}</p>
        ${t.avoid.length ? `<p class="small"><b>Ask a doctor first if you have:</b> ${esc(safeTxt(t.avoid))}</p>` : ''}
        ${srcList(t)}${t.go ? `<div class="row">${linkBtn(t.go)}</div>` : ''}</section>`).join('')}</div>`;
  }

  function workTab(s) {
    const d = data(), V = verdicts(s), today = dayKey(), opts = TECH.filter((t) => t.g !== 'measure');
    const sc = (n, name) => `<select name="${name}"><option value="">—</option>${Array.from({ length: n + 1 }, (_, i) => `<option value="${i}">${i}</option>`).join('')}</select>`;
    const fmt = (v, u) => (v == null ? '—' : `${v > 0 ? '+' : ''}${Math.round(v * 10) / 10}${u && u !== '/5' ? ' ' + u : ''}`);
    return `${flash()}<form class="card tl-log" data-submit="tl-log"><div class="card-h"><h2>Log a session</h2></div>
        <div class="tl-form"><label>Technology<select name="k" required>${opts.map((t) => `<option value="${t.k}">${esc(t.n)}</option>`).join('')}</select></label>
        <label>Date<input type="date" name="d" value="${today}" max="${today}" required></label>
        <label>Minutes<input type="number" name="min" min="1" max="240" inputmode="numeric"></label>
        <label>Energy before (1–5)${sc(5, 'eb').replace('<option value="0">0</option>', '')}</label><label>Energy after (1–5)${sc(5, 'ea').replace('<option value="0">0</option>', '')}</label>
        <label>Soreness before (0–10)${sc(10, 'sb')}</label><label>Soreness after (0–10)${sc(10, 'sa')}</label></div>
        <div class="row"><button class="btn" type="submit">Save session</button></div></form>
      <section class="card"><div class="card-h"><h2>Does it work for you?</h2><span class="small muted">Last 90 days</span></div>
        <p class="small muted">Myo compares the morning after a session with your other mornings. It needs at least 4 session days and 8 other days with data. A change counts as clear only when it is unlikely to be chance and is at least moderate in size.</p>
        ${V.length ? `<ul class="tl-verd">${V.map((v) => { const t = byK(v.k); return `<li><div class="card-h"><h3>${esc(t ? t.n : v.k)}</h3><span class="small muted">${v.n} session day${v.n === 1 ? '' : 's'}</span></div>
          <ul class="tl-mx">${v.res.map((r) => `<li><span>${esc(r.label)}</span>${pill(VK[r.k][0], VK[r.k][1])}<span class="small muted">${r.k === 'wait' ? `${r.n[0]} of 4 session days · ${r.n[1]} of 8 other days` : `${fmt(r.diff, r.unit)} (90%: ${fmt(r.lo, r.unit)} to ${fmt(r.hi, r.unit)})`}</span></li>`).join('')}</ul>
          ${v.energy != null || v.soreness != null ? `<p class="small">Right after: energy ${fmt(v.energy, '')} · soreness ${fmt(v.soreness, '')} on average</p>` : ''}
          <div class="row"><button class="btn ghost sm" data-act="tl-track" data-k="${v.k}">${icon('insights', 14)} Full check in Insights</button></div></li>`; }).join('')}</ul>` : '<p class="small">No sessions yet. Log a few, keep your ring or strap on, and Myo will compare.</p>'}
        <p class="fine">Personal tracking, not proof: training load, illness, travel and expectation all move these numbers.</p></section>
      ${d.sessions.length ? `<section class="card"><div class="card-h"><h2>Recent sessions</h2></div><ul class="tl-mini">${d.sessions.slice(-12).reverse().map((x) => { const t = byK(x.k); return `<li><b>${esc(t ? t.n : x.k)}</b><span class="small muted block">${esc(OS.fmtDate ? OS.fmtDate(x.d) : x.d)}${x.min ? ` · ${x.min} min` : ''}${x.eb != null && x.ea != null ? ` · energy ${x.eb} → ${x.ea}` : ''}${x.sb != null && x.sa != null ? ` · soreness ${x.sb} → ${x.sa}` : ''}</span><button class="btn ghost sm" data-act="tl-del" data-id="${esc(x.id)}" aria-label="Delete this session">Delete</button></li>`; }).join('')}</ul></section>` : ''}`;
  }

  const ASK = [['staff', 'Who runs each session, and what training do they have? Cold, low-oxygen and pressure chambers need trained staff on site.'], ['screen', 'Do they ask about your health (heart, blood pressure, pregnancy, implants, clots) before your first session?'],
    ['evidence', 'For each technology, can they point to controlled human trials for what they promise? Testimonials aren’t evidence.'], ['scan', 'If they scan your body, do you get the raw numbers, and is it the same machine each time?'],
    ['data', 'Who sees your scans and health answers? Can you get them deleted?'], ['clean', 'How are shared devices cleaned between people?'], ['contract', 'What is the minimum term, the notice to cancel, and is there a free trial session?'],
    ['drip', 'If they give IV drips: does a licensed prescriber check your health and order each one, and does a nurse give it?'],
    ['pressure', 'If they have a hyperbaric chamber: is it run by trained hyperbaric staff with a doctor on call, and do they follow written fire-safety rules?'],
    ['emergency', 'Is there a defibrillator (AED) and staff trained in first aid on site?']];
  const first = (x) => { const m = x.match(/^.*?[.;](\s|$)/); return (m ? m[0] : x).trim().replace(/;$/, '.'); };
  function menuCard(s) {
    const d = data(), on = new Set(d.menu), sc = screen(s), list = TECH.filter((t) => t.where.includes('center')), picked = list.filter((t) => on.has(t.k));
    const row = (t, note) => { const bl = blockedBy(t, sc); return `<li><b>${esc(t.n)}</b><span class="small muted block">${esc(note)}${bl.length && t.grade !== 'D' ? ` Ask your doctor first: ${esc(safeTxt(bl))}.` : ''}</span></li>`; };
    const grp = (title, gs, note) => { const a = picked.filter((t) => gs.includes(t.grade)); return a.length ? `<h3 class="tl-h3">${title} (${a.length})</h3><ul class="tl-mini">${a.map((t) => row(t, note(t))).join('')}</ul>` : ''; };
    return `<section class="card tl-menu"><div class="card-h"><h2>Grade a center’s menu</h2><span class="small muted">${picked.length} of ${list.length} ticked</span></div>
      <p class="small muted">Tick what a center offers. Myo sorts it by the evidence, so you know what you would be paying for. Generic names only.</p>
      <div class="tl-opts">${list.map((t) => `<label class="tl-opt"><input type="checkbox" data-change="tl-menu" data-k="${t.k}"${on.has(t.k) ? ' checked' : ''}> ${esc(t.n)}</label>`).join('')}</div>
      ${picked.length ? `<div class="tl-menu-out">${grp('Good evidence', ['A', 'B'], (t) => `${t.dose}.`)}${grp('Limited evidence: try it and track it', ['C'], (t) => first(t.does))}${grp('Not supported: skip, whatever it costs', ['D'], (t) => t.short || first(t.does))}</div>
        <div class="row"><button class="btn ghost sm" data-act="tl-tab" data-t="tech">See the full guide</button><button class="btn ghost sm" data-act="tl-menu-clear">Clear ticks</button></div>` : ''}</section>`;
  }
  function centerTab(s) {
    const d = data(), c = d.center, price = +c.price || 0, visits = +c.visits || 0, per = price && visits ? price / visits : null;
    return `<div class="grid g-2"><section class="card"><div class="card-h"><h2>Questions to ask before you sign up</h2><span class="small muted">${Object.values(d.asked).filter(Boolean).length} of ${ASK.length}</span></div>
        <ul class="tl-ask">${ASK.map(([k, l]) => `<li><label><input type="checkbox" data-change="tl-ask" data-k="${k}"${d.asked[k] ? ' checked' : ''}> ${esc(l)}</label></li>`).join('')}</ul></section>
      <section class="card"><div class="card-h"><h2>Cost per visit</h2></div>
        <div class="tl-form"><label>Membership a month ($)<input type="number" min="0" max="5000" step="1" inputmode="decimal" value="${price || ''}" data-change="tl-center" data-k="price"></label>
        <label>Visits you’ll really make a month<input type="number" min="0" max="60" step="1" inputmode="numeric" value="${visits || ''}" data-change="tl-center" data-k="visits"></label></div>
        <p class="tl-per">${per != null ? `<b class="num">$${per.toFixed(2)}</b> <span class="small muted">a visit</span>` : '<span class="small muted">Enter both to see the cost of each visit.</span>'}</p>
        <p class="fine">Arithmetic only, not financial advice. Most people visit less than they plan to, so try a month of honest counting first.</p>
        <h3 class="tl-h3">What a body scan can tell you</h3><p class="small">A bioimpedance scan is good for trends on the same machine, not for an exact body-fat number. DEXA is more accurate. Myo keeps every scan you enter on Body composition.</p>
        <div class="row">${linkBtn('bodycomp')}${linkBtn('emergency')}</div></section></div>
      ${menuCard(s)}`;
  }

  /* ── public API ── */
  function summary(s) {
    const d = data(); if (!d.quiz && !d.sessions.length) return null;
    const since = dayKey(addDays(new Date(), -13)), recent = {};
    d.sessions.filter((x) => x.d >= since).forEach((x) => { const t = byK(x.k); const n = t ? t.n : x.k; recent[n] = (recent[n] || 0) + 1; });
    let P = null; try { P = d.quiz ? plan(s, d.quiz) : null; } catch { P = null; }
    const V = (() => { try { return verdicts(s).map((v) => ({ tech: (byK(v.k) || {}).n || v.k, sessionDays: v.n, results: v.res.map((r) => ({ measure: r.label, verdict: VK[r.k][1] })) })); } catch { return []; } })();
    return { goals: d.quiz ? d.quiz.goals.map((g) => GOALS.find((x) => x[0] === g)[1]) : [], plan: P ? P.pick.map((x) => x.t.n) : [], skipped: P ? P.skip.map((t) => t.n) : [], sessionsLast14Days: recent, verdicts: V };
  }
  function status() { const d = data(); if (d.quiz) { const n = (d.sessions || []).filter((x) => x.d >= dayKey(addDays(new Date(), -6))).length; return [n ? `${n} session${n > 1 ? 's' : ''} this week` : 'Plan ready', n ? 'good' : 'muted']; } return ['Which tech is worth your time', 'muted']; }

  OS.register('techlab', {
    title: 'Performance tech', icon: 'techlab',
    render(s) {
      const tabs = [['plan', 'Your plan'], ['tech', 'Technologies'], ['work', 'Does it work for you'], ['center', 'Choosing a center']], tab = tabs.some((x) => x[0] === T.tab) ? T.tab : 'plan';
      const body = tab === 'tech' ? techTab() : tab === 'work' ? workTab(s) : tab === 'center' ? centerTab(s) : planTab(s);
      return `${OS.ui.head('Train, recover, focus', 'Performance tech', 'Which training, recovery and brain technologies are worth your time and money, graded by evidence, fitted to your goals and safety, and checked against your own data.', linkBtn('recovery'))}
        <div class="seg kt-tabs" role="tablist" aria-label="Performance tech">${tabs.map(([k, l]) => `<button role="tab" aria-selected="${tab === k}" data-act="tl-tab" data-t="${k}">${l}</button>`).join('')}</div>
        ${body}
        <p class="fine">Myo doesn’t diagnose or treat. Grades describe the published evidence for healthy adults, not a promise for you. What you enter here stays on this device, except the safety answers you share with Recovery.</p>`;
    }
  });

  OS.act('tl-tab', (el) => { T.tab = el.dataset.t; T.flash = null; T.edit = false; OS.render(); });
  OS.act('tl-group', (el) => { T.group = el.dataset.g; OS.render(); });
  OS.act('tl-edit', (el) => { T.edit = el.dataset.v === '1'; T.flash = null; OS.render(); });
  OS.act('tl-quiz', (f, e) => {
    if (e) e.preventDefault();
    const fd = new FormData(f), goals = fd.getAll('goal').map(String).filter((g) => GOALS.some((x) => x[0] === g)).slice(0, 3);
    if (!goals.length) { T.flash = ['warn', 'Pick at least one goal.']; OS.render(); return; }
    const q = { goals, time: +fd.get('time') || 60, where: WHERE.some((x) => x[0] === fd.get('where')) ? fd.get('where') : 'gym', budget: +fd.get('budget') || 2, at: new Date().toISOString() };
    const safe = new Set(fd.getAll('safe').map(String));
    OS.update((s) => { if (!s.recovery) s.recovery = { logs: [], screen: {} }; s.recovery.screen = s.recovery.screen || {}; SAFE.forEach(([k]) => { s.recovery.screen[k] = safe.has(k); }); }, { render: false });
    const d = data(); d.quiz = q; write(d); T.edit = false; T.flash = null; OS.render(); window.scrollTo({ top: 0 });
  });
  OS.act('tl-protocol', () => {
    const d = data(); if (!d.quiz) return; const P = plan(OS.state, d.quiz), CAT = { train: 'training', recover: 'move', brain: 'mind', measure: 'life' };
    OS.update((s) => {
      s.customProtocol = (s.customProtocol || []).filter((i) => !String(i.id).startsWith('tl-'));
      P.pick.slice(0, 4).forEach(({ t, atHome }) => s.customProtocol.push({ id: 'tl-' + t.k, cat: CAT[t.g] || 'life', title: (atHome ? `${t.n} (home)` : t.n).slice(0, 90), detail: `${t.dose}. Evidence: ${GRADE[t.grade][1].toLowerCase()}.`, time: 'This week', marker: null, custom: true, route: 'techlab' }));
    });
    T.flash = ['ok', `Added ${Math.min(4, P.pick.length)} item${P.pick.length === 1 ? '' : 's'} to your protocol on Today.`]; OS.render();
  });
  const PK = { redlight: 'redlight', sprint: 'training', adaptive: 'training', vibration: 'training', breath: 'training', hypoxia: 'training', balance: 'training', hrvbio: 'practice', massage: 'recovery', compress: 'recovery', cold: 'recovery', sauna: 'recovery', irsauna: 'recovery', hydrogen: 'recovery', pemf: 'recovery', hbot: 'recovery', sound: 'practice' };
  OS.act('tl-track', (el) => { const t = byK(el.dataset.k); if (!t || !OS.proof) { OS.toast('Insights isn’t available in this build'); return; } OS.proof.open(PK[t.k] || 'custom'); if (OS.proof.state.pre) OS.proof.state.pre.name = t.n.slice(0, 80); OS.render(); });
  OS.act('tl-log', (f, e) => {
    if (e) e.preventDefault();
    const fd = new FormData(f), k = String(fd.get('k') || ''); if (!byK(k)) return;
    const num = (n, lo, hi) => { const v = fd.get(n); if (v == null || v === '') return null; const x = Number(v); return Number.isFinite(x) && x >= lo && x <= hi ? x : null; };
    let dd = String(fd.get('d') || dayKey()); if (!/^\d{4}-\d{2}-\d{2}$/.test(dd) || dd > dayKey()) dd = dayKey();
    const x = { id: OS.uid(), k, d: dd, min: num('min', 1, 240), eb: num('eb', 1, 5), ea: num('ea', 1, 5), sb: num('sb', 0, 10), sa: num('sa', 0, 10) };
    const d = data(); d.sessions.push(x); d.sessions.sort((a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : 0)); d.sessions = d.sessions.slice(-600); write(d);
    T.flash = ['ok', 'Saved on this device.']; OS.render();
  });
  OS.act('tl-del', (el) => { const d = data(); d.sessions = d.sessions.filter((x) => x.id !== el.dataset.id); write(d); OS.render(); OS.toast('Session deleted'); });
  OS.change('tl-menu', (el) => { const d = data(), m = new Set(d.menu); if (el.checked) m.add(el.dataset.k); else m.delete(el.dataset.k); d.menu = [...m].filter((k) => byK(k)); write(d); OS.render(); });
  OS.act('tl-menu-clear', () => { const d = data(); d.menu = []; write(d); OS.render(); OS.toast('Ticks cleared'); });
  OS.change('tl-ask', (el) => { const d = data(); d.asked[el.dataset.k] = el.checked; write(d); OS.render(); });
  OS.change('tl-center', (el) => { const d = data(), v = Number(el.value); d.center[el.dataset.k] = Number.isFinite(v) && v >= 0 ? v : null; write(d); OS.render(); });

  OS.techlab = { KEY, read, write, summary, status, plan, verdicts, TECH, GOALS, SAFE };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — DNA PLAN: your raw DNA file, read on this device, checked against your blood, turned into a plan ═══
   At a glance · nine areas (heart and blood fats, weight and blood sugar, nutrients, food and drink, brain, hormones,
                 fitness, clearing toxins, iron and clotting): what your genes lean towards, what your blood
                 tests say, and whether to act, test, tell a doctor or leave it.
   Areas       · every variant with your genotype, what it means, how sure the science is and how big the effect is,
                 beside the blood tests that show whether the leaning is real in you. Results can be typed in by hand.
   Your plan   · food, supplements only where your blood calls for them, caffeine and alcohol, training, mind, tests now
                 and a 12-week check-in, and what to tell a clinician. Any item can become a habit.
   Medicines   · not read. Medicine genes (pharmacogenomics) need a clinical test a prescriber orders; the How it works
                 tab says so and links FDA's Table of Pharmacogenetic Associations (launch plan item r0d).
   Ask         · plain answers from your own DNA, worked out on this device.
   Your file   · 23andMe, AncestryDNA, MyHeritage, FamilyTreeDNA, Living DNA and VCF files, zipped or not. Only the
                 variants Myo uses are kept; the rest of the file is discarded as it is read.
   Privacy: genotypes stay on this device (localStorage "myo-dna"): never synced, never sent to Myo AI. They are in
   Download my data and removed by Delete my data. Not a diagnosis; Myo never starts, stops or changes a medicine. */
(function () {
  'use strict';
  const { esc, icon, pill, dayKey, addDays } = OS;
  const KEY = 'myo-dna';
  let CACHE = null;
  const read = () => { if (CACHE) return CACHE; try { const d = JSON.parse(localStorage.getItem(KEY) || '{}'); CACHE = d && typeof d === 'object' && !Array.isArray(d) ? d : {}; } catch { CACHE = {}; } return CACHE; };
  const write = (d) => { CACHE = d; try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* private mode: lasts for this visit */ } };
  const NX = { tab: 'over', area: 'heart', edit: false, demo: false, q: '', busy: false, err: '', del: false };
  const fmt = (k) => (OS.fmtDate ? OS.fmtDate(k) : k);

  /* ── areas: [key, name, manage-in route, what it covers] ── */
  const AREAS = [
    ['heart', 'Heart and blood fats', 'heart', 'Cholesterol carriers, Lp(a), triglycerides and inherited heart risk'],
    ['metab', 'Weight and blood sugar', 'bodycheck', 'Appetite, fat storage and type 2 diabetes risk'],
    ['nutri', 'Nutrients and methylation', 'fuel', 'Folate, vitamin D, omega-3, vitamin A and choline'],
    ['food', 'Food, drink and caffeine', 'kitchen', 'Lactose, gluten, alcohol and caffeine'],
    ['brain', 'Brain, mood and stress', 'mind', 'Dopamine clearance, brain growth factor and Alzheimer’s risk'],
    ['horm', 'Hormones and thyroid', 'record', 'Sex-hormone binding and thyroid signalling'],
    ['fit', 'Fitness and recovery', 'athlete', 'Power, endurance, tendons and recovery'],
    ['detox', 'Clearing toxins', 'env', 'Enzymes that clear smoke, chemicals and alcohol by-products'],
    ['blood', 'Iron, clotting and inflammation', 'immune', 'Iron overload, clotting, alpha-1 antitrypsin and CRP']
  ];
  const AREA = Object.fromEntries(AREAS.map((a) => [a[0], a]));
  const EV = { A: ['Strong evidence', 'Replicated in large studies, or used in clinical guidelines'], B: ['Moderate evidence', 'Shown in several studies; details still debated'], C: ['Early evidence', 'Small or mixed studies: treat as a hint'] };
  const FX = { large: 'Large effect', medium: 'Medium effect', small: 'Small effect' };
  const PS = [['food', 'Food and nutrients'], ['supp', 'Supplements to ask about, only where your blood suggests it'], ['drink', 'Caffeine and alcohol'], ['move', 'Training and recovery'], ['mind', 'Mind and sleep'], ['test', 'Tests to get'], ['doc', 'Tell a clinician']];

  /* ── the variants. e = effect allele and o = other allele, both on the forward strand (GRCh37/38, as 23andMe and
     AncestryDNA report them); gt = genotype names for 0, 1 and 2 effect alleles; min = effect alleles to count as
     notable; m = blood tests that show whether the leaning is real; ps = plan section; conf = needs a clinical test ── */
  const V = [
    // heart
    { id: 'apoe4', g: 'APOE', rs: 'rs429358', e: 'C', o: 'T', hide: true },
    { id: 'apoe2', g: 'APOE', rs: 'rs7412', e: 'T', o: 'C', hide: true },
    { id: 'lpa1', a: 'heart', g: 'LPA', rs: 'rs10455872', e: 'G', o: 'A', gt: ['AA', 'AG', 'GG'], w: 'Lp(a), an inherited cholesterol particle', ev: 'A', fx: 'large', m: ['lpa'], ps: 'test',
      say: ['Typical Lp(a) gene', 'Lp(a) tends to run high', 'Lp(a) usually runs high'],
      act: [null, 'Test Lp(a) once: it is set mostly by genes and barely changes with lifestyle. If it is high, keep ApoB and blood pressure low and tell your doctor.', 'Test Lp(a) once: it is set mostly by genes and barely changes with lifestyle. If it is high, keep ApoB and blood pressure low and tell your doctor.'],
      k: 'lpa lipoprotein a cholesterol heart attack stroke', src: ['clarke'] },
    { id: 'lpa2', a: 'heart', g: 'LPA', rs: 'rs3798220', e: 'C', o: 'T', gt: ['TT', 'TC', 'CC'], w: 'Lp(a), a second variant', ev: 'A', fx: 'large', m: ['lpa'], ps: 'test',
      say: ['Typical', 'Lp(a) tends to run high', 'Lp(a) usually runs high'],
      act: [null, 'Test Lp(a) once: it is set mostly by genes and barely changes with lifestyle. If it is high, keep ApoB and blood pressure low and tell your doctor.', 'Test Lp(a) once: it is set mostly by genes and barely changes with lifestyle. If it is high, keep ApoB and blood pressure low and tell your doctor.'],
      k: 'lpa lipoprotein a cholesterol heart', src: ['clarke'] },
    { id: 'cad9p21', a: 'heart', g: '9p21 (CDKN2B-AS1)', rs: 'rs10757278', e: 'G', o: 'A', gt: ['AA', 'AG', 'GG'], w: 'The most common inherited heart-attack marker', ev: 'A', fx: 'small', m: ['apob', 'ldl'], ps: 'test',
      say: ['Typical', 'Slightly higher heart-attack risk (about 1.3 times)', 'Higher heart-attack risk (about 1.6 times)'],
      act: [null, 'Lifestyle and ApoB matter far more than this gene: keep ApoB in the optimal range and test it yearly.', 'Lifestyle and ApoB matter far more than this gene: keep ApoB in the optimal range and test it yearly. After 40, ask whether a coronary calcium scan makes sense.'],
      k: 'heart attack coronary artery disease cholesterol 9p21', src: ['helga'] },
    { id: 'apoa5', a: 'heart', g: 'APOA5', rs: 'rs662799', e: 'G', o: 'A', gt: ['AA', 'AG', 'GG'], w: 'Triglyceride clearance', ev: 'A', fx: 'medium', m: ['tg'], ps: 'food',
      say: ['Typical triglyceride handling', 'Triglycerides tend to run higher', 'Triglycerides tend to run high'],
      act: [null, 'Sugar, refined carbs and alcohol raise your triglycerides more than most: cut those first. Oily fish helps.', 'Sugar, refined carbs and alcohol raise your triglycerides more than most: cut those first. Oily fish helps.'],
      habit: [null, ['No sugary drinks', 'fuel'], ['No sugary drinks', 'fuel']], k: 'triglycerides fat sugar carbs', src: ['apoa5'] },
    // weight and blood sugar
    { id: 'fto', a: 'metab', g: 'FTO', rs: 'rs9939609', e: 'A', o: 'T', gt: ['TT', 'TA', 'AA'], w: 'Appetite and fat mass', ev: 'A', fx: 'small', m: ['a1c', 'ins'], ps: 'move',
      say: ['Typical appetite regulation', 'Slightly more appetite and weight tendency (about 1.5 kg on average)', 'More appetite and weight tendency (about 3 kg on average)'],
      act: [null, 'Daily activity cuts this gene’s effect by about a third: aim for 8,000+ steps. Protein and fibre at every meal help you feel full.', 'Daily activity cuts this gene’s effect by about a third: aim for 8,000+ steps. Protein and fibre at every meal help you feel full.'],
      habit: [null, ['Walk 8,000 steps', 'move'], ['Walk 8,000 steps', 'move']], k: 'weight obesity appetite fat hunger fto', src: ['frayling', 'kilp'] },
    { id: 'mc4r', a: 'metab', g: 'MC4R', rs: 'rs17782313', e: 'C', o: 'T', gt: ['TT', 'TC', 'CC'], w: 'Hunger signalling in the brain', ev: 'A', fx: 'small', m: ['a1c'], ps: 'food',
      say: ['Typical', 'Slightly stronger drive to eat', 'Stronger drive to eat, especially snacking'],
      act: [null, 'Plan meals ahead, eat slowly and keep snacks out of sight.', 'Plan meals ahead, eat slowly and keep snacks out of sight.'], k: 'weight hunger snacking appetite', src: ['loos'] },
    { id: 'tcf7l2', a: 'metab', g: 'TCF7L2', rs: 'rs7903146', e: 'T', o: 'C', gt: ['CC', 'CT', 'TT'], w: 'Insulin release', ev: 'A', fx: 'medium', m: ['a1c', 'glu', 'ins'], ps: 'move',
      say: ['Typical', 'Higher type 2 diabetes risk (about 1.4 times)', 'Higher type 2 diabetes risk (about 2.4 times)'],
      act: [null, 'Test HbA1c and fasting glucose every year. Strength training, a walk after meals and a smaller waist cut this risk the most.', 'Test HbA1c and fasting glucose every year. Strength training, a walk after meals and a smaller waist cut this risk the most.'],
      habit: [null, ['10-minute walk after meals', 'move'], ['10-minute walk after meals', 'move']], k: 'diabetes blood sugar insulin glucose a1c', src: ['grant'] },
    // nutrients and methylation
    { id: 'mthfr677', a: 'nutri', g: 'MTHFR (C677T)', rs: 'rs1801133', e: 'A', o: 'G', gt: ['CC', 'CT', 'TT'], w: 'The folate enzyme', ev: 'A', fx: 'medium', m: ['hcy', 'folate', 'b12'], ps: 'food', min: 2,
      say: ['Typical folate enzyme', 'About 35% less enzyme activity: usually no effect on homocysteine', 'About 70% less enzyme activity: homocysteine runs higher when folate is low'],
      act: [null, null, 'Eat folate-rich food every day: leafy greens, beans and lentils. Test homocysteine; if it is high, a B-complex with folate and B12 usually brings it down. Methylfolate isn’t proven better than folic acid.'],
      habit: [null, null, ['Leafy greens or beans daily', 'fuel']], k: 'mthfr folate methylation homocysteine methylfolate b vitamins pregnancy', src: ['holmes'] },
    { id: 'mthfr1298', a: 'nutri', g: 'MTHFR (A1298C)', rs: 'rs1801131', e: 'G', o: 'T', gt: ['AA', 'AC', 'CC'], w: 'The folate enzyme, second variant', ev: 'C', fx: 'small', m: ['hcy'], ps: 'food', min: 2,
      say: ['Typical', 'Little or no effect alone', 'Mildly less activity; little effect on homocysteine alone'], act: [null, null, null], k: 'mthfr folate methylation', src: ['holmes'] },
    { id: 'gc', a: 'nutri', g: 'GC', rs: 'rs2282679', e: 'G', o: 'T', gt: ['TT', 'TG', 'GG'], w: 'Vitamin D binding protein', ev: 'A', fx: 'medium', m: ['vitd'], ps: 'test',
      say: ['Typical vitamin D levels', 'Vitamin D tends to run lower', 'Vitamin D tends to run low'],
      act: [null, 'Test vitamin D (25-OH) in late winter and dose to your result, not your gene.', 'Test vitamin D (25-OH) in late winter and dose to your result, not your gene.'], k: 'vitamin d sun bones immunity', src: ['wang'] },
    { id: 'fads1', a: 'nutri', g: 'FADS1', rs: 'rs174537', e: 'T', o: 'G', gt: ['GG', 'GT', 'TT'], w: 'Turning plant omega-3 into EPA and DHA', ev: 'A', fx: 'medium', m: ['o3', 'o6o3'], ps: 'food',
      say: ['Efficient at making EPA and DHA from plant omega-3', 'Less efficient', 'Much less efficient: flax and chia do little for your levels'],
      act: [null, 'Get EPA and DHA directly: oily fish twice a week, or algae oil if you eat no fish.', 'Get EPA and DHA directly: oily fish twice a week, or algae oil if you eat no fish.'],
      habit: [null, ['Oily fish or algae oil', 'fuel'], ['Oily fish or algae oil', 'fuel']], k: 'omega 3 fish oil epa dha flax vegan', src: ['tanaka'] },
    { id: 'bco1', a: 'nutri', g: 'BCO1', rs: 'rs7501331', e: 'T', o: 'C', gt: ['CC', 'CT', 'TT'], w: 'Turning beta-carotene into vitamin A', ev: 'B', fx: 'medium', m: [], ps: 'food',
      say: ['Typical conversion', 'Converts less beta-carotene to vitamin A', 'Converts much less beta-carotene to vitamin A'],
      act: [null, 'Get some ready-made vitamin A from eggs, dairy or fish. If you eat no animal foods, test vitamin A. Avoid high-dose vitamin A pills.', 'Get some ready-made vitamin A from eggs, dairy or fish. If you eat no animal foods, test vitamin A. Avoid high-dose vitamin A pills.'],
      k: 'vitamin a beta carotene carrots vegan eyes skin', src: ['leung'] },
    { id: 'pemt', a: 'nutri', g: 'PEMT', rs: 'rs7946', e: 'T', o: 'C', gt: ['CC', 'CT', 'TT'], w: 'Making choline in the liver', ev: 'B', fx: 'small', m: [], ps: 'food', min: 2,
      say: ['Typical', 'Typical', 'Needs more choline from food, especially women after menopause or in pregnancy'],
      act: [null, null, 'Eggs, fish, soy and beans: aim for 425 to 550 mg of choline a day.'], k: 'choline eggs liver pregnancy', src: ['dacosta'] },
    // food, drink and caffeine
    { id: 'lct', a: 'food', g: 'LCT/MCM6', rs: 'rs4988235', e: 'G', o: 'A', gt: ['AA', 'AG', 'GG'], w: 'Lactase into adulthood', ev: 'A', fx: 'large', m: [], ps: 'food', min: 2,
      say: ['Likely keeps making lactase as an adult', 'Likely keeps making lactase as an adult', 'Likely makes little lactase as an adult: milk may cause bloating'],
      act: [null, null, 'If milk upsets you, try lactose-free milk, yoghurt and hard cheese, which have little lactose. Keep calcium up.'],
      note: 'Reliable mainly for European ancestry: other lactase variants are common in Africa and the Middle East.', k: 'lactose milk dairy bloating intolerance', src: ['enattah'] },
    { id: 'dq25', a: 'food', g: 'HLA-DQ2.5 tag', rs: 'rs2187668', e: 'T', o: 'C', gt: ['CC', 'CT', 'TT'], w: 'The main celiac disease risk type', ev: 'A', fx: 'large', m: [], ps: 'test',
      say: ['No DQ2.5 tag', 'Carries the main celiac risk type', 'Two copies of the main celiac risk type'],
      act: [null, 'Most carriers never get celiac disease. If you have gut symptoms, anaemia or low iron, ask for a celiac blood test while still eating gluten.', 'Most carriers never get celiac disease. If you have gut symptoms, anaemia or low iron, ask for a celiac blood test while still eating gluten.'],
      k: 'celiac coeliac gluten wheat bread', src: ['monsuur'] },
    { id: 'dq8', a: 'food', g: 'HLA-DQ8 tag', rs: 'rs7454108', e: 'C', o: 'T', gt: ['TT', 'TC', 'CC'], w: 'The second celiac disease risk type', ev: 'B', fx: 'large', m: [], ps: 'test',
      say: ['No DQ8 tag', 'Carries a celiac risk type', 'Two copies of a celiac risk type'],
      act: [null, 'Most carriers never get celiac disease. If you have gut symptoms, anaemia or low iron, ask for a celiac blood test while still eating gluten.', 'Most carriers never get celiac disease. If you have gut symptoms, anaemia or low iron, ask for a celiac blood test while still eating gluten.'],
      k: 'celiac coeliac gluten wheat', src: ['monsuur'] },
    { id: 'aldh2', a: ['food', 'detox'], g: 'ALDH2', rs: 'rs671', e: 'A', o: 'G', gt: ['GG', 'GA', 'AA'], w: 'Clearing acetaldehyde, the toxic part of alcohol', ev: 'A', fx: 'large', m: ['ggt'], notest: true, ps: 'drink',
      say: ['Typical', 'Alcohol flush: acetaldehyde builds up when you drink', 'Strong alcohol flush: almost no acetaldehyde clearance'],
      act: [null, 'Each drink raises your risk of oesophageal cancer far more than for most people. Drink rarely, or not at all.', 'Avoid alcohol: your body can barely clear its toxic by-product.'],
      habit: [null, ['Alcohol-free days', 'life'], ['Alcohol-free', 'life']], k: 'alcohol flush red face drinking cancer asian glow', src: ['brooks'] },
    { id: 'adh1b', a: 'food', g: 'ADH1B', rs: 'rs1229984', e: 'T', o: 'C', gt: ['Arg/Arg', 'Arg/His', 'His/His'], w: 'How fast alcohol is broken down', ev: 'A', fx: 'medium', m: [], ps: 'drink', info: true,
      say: ['Typical alcohol breakdown', 'Faster breakdown: drinking much tends to feel unpleasant', 'Fast breakdown: drinking much tends to feel unpleasant'], act: [null, null, null],
      k: 'alcohol drinking', src: ['adh1b'] },
    { id: 'cyp1a2', a: ['food', 'detox'], g: 'CYP1A2', rs: 'rs762551', e: 'C', o: 'A', gt: ['AA', 'AC', 'CC'], w: 'Caffeine clearance', ev: 'B', fx: 'medium', m: [], ps: 'drink',
      say: ['Fast caffeine clearance', 'Slower caffeine clearance', 'Slow caffeine clearance'],
      act: [null, 'Keep coffee to 1 or 2 cups (about 200 mg caffeine) a day, before noon.', 'Keep caffeine to 100 to 200 mg a day, before noon. In one study, 4 or more cups a day raised heart-attack risk only in slow clearers.'],
      habit: [null, ['Caffeine before noon only', 'sleep'], ['Caffeine before noon only', 'sleep']], k: 'caffeine coffee tea energy drink sleep heart', src: ['cornelis'] },
    { id: 'adora2a', a: 'food', g: 'ADORA2A', rs: 'rs5751876', e: 'T', o: 'C', gt: ['CC', 'CT', 'TT'], w: 'How strongly caffeine hits the brain', ev: 'B', fx: 'small', m: [], ps: 'drink', min: 2,
      say: ['Typical', 'Typical', 'More sensitive to caffeine: jitters and lighter sleep'],
      act: [null, null, 'Caffeine after noon is more likely to cut your deep sleep: stop by midday.'], habit: [null, null, ['Caffeine before noon only', 'sleep']], k: 'caffeine anxiety jitters sleep coffee', src: ['retey'] },
    // brain
    { id: 'comt', a: 'brain', g: 'COMT', rs: 'rs4680', e: 'A', o: 'G', gt: ['Val/Val', 'Val/Met', 'Met/Met'], w: 'Dopamine clearance in the thinking brain', ev: 'C', fx: 'small', m: [], ps: 'mind', min: 2,
      say: ['Fast dopamine clearance: often steady under pressure', 'Balanced', 'Slow dopamine clearance: sharp when calm, more sensitive to stress'],
      act: [null, null, 'Stress skills pay off more for you: breathwork, sleep and fewer stimulants.'], habit: [null, null, ['10 min breathwork', 'mind']], k: 'stress anxiety focus dopamine pressure worrier warrior', src: ['comt'] },
    { id: 'bdnf', a: 'brain', g: 'BDNF', rs: 'rs6265', e: 'T', o: 'C', gt: ['Val/Val', 'Val/Met', 'Met/Met'], w: 'Brain growth factor released by activity', ev: 'B', fx: 'small', m: [], ps: 'move',
      say: ['Typical BDNF release', 'Less BDNF released with activity', 'Less BDNF released with activity'],
      act: [null, 'Aerobic exercise raises BDNF: 150 minutes a week helps memory and mood.', 'Aerobic exercise raises BDNF: 150 minutes a week helps memory and mood.'], habit: [null, ['20 min cardio', 'move'], ['20 min cardio', 'move']],
      k: 'memory brain learning mood depression exercise bdnf', src: ['egan'] },
    // hormones and thyroid
    { id: 'shbg', a: 'horm', g: 'SHBG', rs: 'rs1799941', e: 'A', o: 'G', gt: ['GG', 'GA', 'AA'], w: 'The protein that binds testosterone and estradiol', ev: 'A', fx: 'small', m: ['shbg', 'tt', 'ft'], ps: 'test',
      say: ['Typical SHBG', 'SHBG tends to run higher', 'SHBG tends to run high'],
      act: [null, 'Look at free testosterone, not only total: higher SHBG binds more of it.', 'Look at free testosterone, not only total: higher SHBG binds more of it.'], k: 'testosterone estrogen hormones shbg libido', src: ['ohlsson'] },
    { id: 'pde8b', a: 'horm', g: 'PDE8B', rs: 'rs4704397', e: 'A', o: 'G', gt: ['GG', 'GA', 'AA'], w: 'Thyroid-stimulating hormone set point', ev: 'B', fx: 'small', m: ['tsh'], ps: 'doc',
      say: ['Typical TSH set point', 'TSH may sit a little higher', 'TSH may sit higher naturally'],
      act: [null, 'A slightly high TSH with normal free T4 may be your normal: ask your doctor to look at the trend.', 'A slightly high TSH with normal free T4 may be your normal: ask your doctor to look at the trend.'], k: 'thyroid tsh energy', src: ['arnaud'] },
    { id: 'dio2', a: 'horm', g: 'DIO2', rs: 'rs225014', e: 'C', o: 'T', gt: ['Thr/Thr', 'Thr/Ala', 'Ala/Ala'], w: 'Turning thyroid T4 into active T3', ev: 'C', fx: 'small', m: ['tsh', 'ft3'], ps: 'doc', min: 2,
      say: ['Typical', 'Typical', 'Slightly slower T4-to-T3 conversion in some studies'],
      act: [null, null, 'Mainly matters if you take thyroid hormone and still feel unwell: mention it to your doctor.'], k: 'thyroid t3 t4 levothyroxine tired', src: ['dio2'] },
    // fitness and recovery
    { id: 'actn3', a: 'fit', g: 'ACTN3', rs: 'rs1815739', e: 'T', o: 'C', gt: ['RR', 'RX', 'XX'], w: 'Fast-twitch fibre protein', ev: 'B', fx: 'small', m: ['ck'], notest: true, ps: 'move', min: 2,
      say: ['Both copies of the fast-twitch protein: a power and sprint lean', 'Mixed: power and endurance both train well', 'No fast-twitch protein: an endurance lean and more soreness after eccentric work'],
      act: [null, null, 'Allow an extra recovery day after heavy eccentric or jump training.'], k: 'sprint power speed endurance muscle fibre fast twitch', src: ['yang'] },
    { id: 'ppargc1a', a: 'fit', g: 'PPARGC1A', rs: 'rs8192678', e: 'T', o: 'C', gt: ['Gly/Gly', 'Gly/Ser', 'Ser/Ser'], w: 'Building mitochondria', ev: 'C', fx: 'small', m: [], ps: 'move', min: 2,
      say: ['Strong aerobic response to training', 'Typical aerobic response', 'Smaller aerobic response per session'],
      act: [null, null, 'Add 60 to 90 minutes of easy zone 2 a week to get the same aerobic gain.'], k: 'endurance aerobic cardio mitochondria vo2', src: ['ppargc'] },
    { id: 'col5a1', a: 'fit', g: 'COL5A1', rs: 'rs12722', e: 'T', o: 'C', gt: ['CC', 'CT', 'TT'], w: 'Tendon and ligament collagen', ev: 'C', fx: 'small', m: [], ps: 'move', min: 2,
      say: ['Lower tendon-injury association', 'Typical', 'Stiffer tendons; more tendon problems in some studies'],
      act: [null, null, 'Warm tendons up and raise loads slowly.'], k: 'tendon injury achilles ligament collagen', src: ['col5a1'] },
    { id: 'ampd1', a: 'fit', g: 'AMPD1', rs: 'rs17602729', e: 'A', o: 'G', gt: ['GG', 'GA', 'AA'], w: 'Muscle energy recycling', ev: 'B', fx: 'medium', m: ['ck'], notest: true, ps: 'move', min: 2,
      say: ['Typical', 'One reduced copy: usually no symptoms', 'No AMPD1 activity: some people get cramps and early fatigue in hard exercise'],
      act: [null, null, 'Keep 48 to 72 hours between very hard sessions.'], k: 'cramps fatigue sprint recovery', src: ['ampd1'] },
    { id: 'ace', g: 'ACE (I/D proxy)', rs: 'rs4341', e: 'C', o: 'G', hide: true },
    { id: 'mct1', g: 'SLC16A1 (MCT1)', rs: 'rs1049434', e: 'T', o: 'A', hide: true },
    // clearing toxins
    { id: 'gstp1', a: 'detox', g: 'GSTP1', rs: 'rs1695', e: 'G', o: 'A', gt: ['Ile/Ile', 'Ile/Val', 'Val/Val'], w: 'Clearing smoke and chemical by-products', ev: 'C', fx: 'small', m: [], ps: 'food', min: 2,
      say: ['Typical', 'Slightly lower activity for some chemicals', 'Lower activity for some chemicals'],
      act: [null, null, 'Avoid smoke and charred food, and eat cruciferous vegetables (broccoli, cabbage, kale), which raise these enzymes.'], k: 'detox toxins smoke chemicals glutathione', src: ['gstp1'] },
    { id: 'nqo1', a: 'detox', g: 'NQO1', rs: 'rs1800566', e: 'A', o: 'G', gt: ['Pro/Pro', 'Pro/Ser', 'Ser/Ser'], w: 'Clearing benzene and quinones', ev: 'B', fx: 'medium', m: [], ps: 'food',
      say: ['Typical', 'Reduced activity', 'Little or no NQO1 activity: more vulnerable to benzene'],
      act: [null, 'Avoid benzene: tobacco smoke, petrol fumes and running engines in closed garages.', 'Avoid benzene: tobacco smoke, petrol fumes and running engines in closed garages.'], k: 'benzene smoke petrol toxins detox', src: ['nqo1'] },
    // iron, clotting and inflammation
    { id: 'hfe282', a: 'blood', g: 'HFE (C282Y)', rs: 'rs1800562', e: 'A', o: 'G', gt: ['None', 'One copy', 'Two copies'], w: 'Iron absorption', ev: 'A', fx: 'large', m: ['ferr', 'tsat'], ps: 'doc', conf: true, docAt: 2,
      say: ['No C282Y', 'Carrier: iron rarely builds up', 'The main haemochromatosis type: iron can build up and harm the liver, heart and joints'],
      act: [null, 'Check ferritin and transferrin saturation once. Don’t take iron supplements unless a clinician finds low iron.', 'Ask your doctor for ferritin, transferrin saturation and a confirmed genetic test. Treatment (giving blood) is simple and prevents damage.'],
      k: 'iron haemochromatosis hemochromatosis ferritin liver', src: ['adams'] },
    { id: 'hfe63', a: 'blood', g: 'HFE (H63D)', rs: 'rs1799945', e: 'G', o: 'C', gt: ['None', 'One copy', 'Two copies'], w: 'Iron absorption, milder variant', ev: 'A', fx: 'small', m: ['ferr', 'tsat'], ps: 'test', conf: true, min: 2,
      say: ['No H63D', 'Carrier: usually no effect', 'Two copies: a mild iron rise at most'], act: [null, null, 'Check ferritin and transferrin saturation once.'], k: 'iron ferritin', src: ['adams'] },
    { id: 'f5', a: 'blood', g: 'F5 (Factor V Leiden)', rs: 'rs6025', e: 'T', o: 'C', gt: ['None', 'One copy', 'Two copies'], w: 'Blood clotting', ev: 'A', fx: 'large', m: [], ps: 'doc', conf: true,
      say: ['No Factor V Leiden', 'One copy: about 4 to 8 times the average risk of a clot in a vein', 'Two copies: a much higher clot risk'],
      act: [null, 'Tell your doctor before surgery, pregnancy or any medicine containing estrogen. On long journeys, get up and move every hour and drink water.', 'Tell your doctor before surgery, pregnancy or any medicine containing estrogen. On long journeys, get up and move every hour and drink water.'],
      k: 'clot thrombosis dvt clotting pill estrogen pregnancy flight', src: ['kujovich'] },
    { id: 'f2', a: 'blood', g: 'F2 (prothrombin G20210A)', rs: 'rs1799963', e: 'A', o: 'G', gt: ['None', 'One copy', 'Two copies'], w: 'Blood clotting', ev: 'A', fx: 'large', m: [], ps: 'doc', conf: true,
      say: ['No prothrombin variant', 'One copy: about 2 to 3 times the average clot risk', 'Two copies: a higher clot risk'],
      act: [null, 'Tell your doctor before surgery, pregnancy or any medicine containing estrogen. On long journeys, get up and move every hour and drink water.', 'Tell your doctor before surgery, pregnancy or any medicine containing estrogen. On long journeys, get up and move every hour and drink water.'],
      k: 'clot thrombosis dvt clotting prothrombin', src: ['kujovich'] },
    { id: 'serpz', a: 'blood', g: 'SERPINA1 (Z)', rs: 'rs28929474', e: 'T', o: 'C', gt: ['None', 'One copy', 'Two copies'], w: 'Alpha-1 antitrypsin, which protects the lungs', ev: 'A', fx: 'large', m: ['alt', 'ggt'], ps: 'doc', conf: true, docAt: 2, notest: true,
      say: ['No Z variant', 'Z carrier: lungs and liver slightly more vulnerable, mostly if you smoke', 'Z/Z: alpha-1 antitrypsin deficiency, a lung and liver condition'],
      act: [null, 'Don’t smoke or vape, and avoid dust and fumes. Family members may want testing.', 'See a doctor for an alpha-1 antitrypsin level and confirmation. Never smoke.'],
      k: 'lungs copd emphysema liver alpha 1 antitrypsin smoking', src: ['ats'] },
    { id: 'serps', a: 'blood', g: 'SERPINA1 (S)', rs: 'rs17580', e: 'A', o: 'T', gt: ['None', 'One copy', 'Two copies'], w: 'Alpha-1 antitrypsin, milder variant', ev: 'A', fx: 'small', m: [], ps: 'doc', conf: true, min: 2,
      say: ['No S variant', 'S carrier: usually no effect', 'S/S: mildly low alpha-1 antitrypsin'], act: [null, null, 'Don’t smoke.'], k: 'lungs alpha 1 antitrypsin', src: ['ats'] },
    { id: 'crp', a: 'blood', g: 'CRP', rs: 'rs1205', e: 'T', o: 'C', gt: ['CC', 'CT', 'TT'], w: 'Your CRP baseline', ev: 'A', fx: 'small', m: ['crp'], ps: 'test', info: true,
      say: ['Typical CRP baseline', 'CRP tends to run a little lower', 'CRP tends to run lower: a raised hs-CRP means more for you'], act: [null, null, null], k: 'inflammation crp', src: ['dehghan'] },
  ];
  const VI = Object.fromEntries(V.map((v) => [v.id, v]));
  const areasOfV = (v) => (Array.isArray(v.a) ? v.a : v.a ? [v.a] : []);
  const SHOWN = V.filter((v) => !v.hide);
  // the Athlete builder's genes and how they map onto its own ids
  const ATH = { actn3: 'actn3', ace: 'ace', ppargc1a: 'ppargc1a', col5a1: 'col5a1', mct1: 'mct1', ampd1: 'ampd1', cyp1a2: 'cyp1a2', comt: 'comt', mthfr677: 'mthfr', gc: 'gc', fto: 'fto' };
  const SAMPLE = { apoe4: 0, apoe2: 1, lpa1: 0, lpa2: 0, cad9p21: 1, apoa5: 0, fto: 1, mc4r: 0, tcf7l2: 1, mthfr677: 1, mthfr1298: 1, gc: 1, fads1: 2, bco1: 1, pemt: 1,
    lct: 0, dq25: 0, dq8: 0, aldh2: 0, adh1b: 0, cyp1a2: 1, adora2a: 1, comt: 1, bdnf: 1, shbg: 0, pde8b: 1, dio2: 1, actn3: 0, ppargc1a: 1, col5a1: 2, ampd1: 0,
    gstp1: 1, nqo1: 0, hfe282: 0, hfe63: 1, f5: 0, f2: 0, serpz: 0, serps: 0, crp: 1, ace: 1, mct1: 1 };

  /* ── reading a raw file ── */
  const COMP = { A: 'T', T: 'A', C: 'G', G: 'C' };
  // effect alleles in a two-letter call; reads either strand unless the variant is palindromic (A/T or C/G)
  function count(v, call) {
    const c = String(call || '').toUpperCase();
    if (!/^[ACGT]{2}$/.test(c)) return null;
    const pal = COMP[v.e] === v.o; let n = 0;
    for (const x of c) {
      if (x === v.e) n++;
      else if (x === v.o) { /* other allele */ }
      else if (!pal && x === COMP[v.e]) n++;
      else if (!pal && x === COMP[v.o]) { /* other allele, reverse strand */ }
      else return -1;
    }
    return n;
  }
  function parseRaw(text, want) {
    const calls = {}, info = { kind: 'Text file', build: '', rows: 0 };
    const head = text.slice(0, 6000);
    if (/^##fileformat=VCF/m.test(head)) info.kind = 'VCF';
    else if (/23andMe/i.test(head)) info.kind = '23andMe';
    else if (/AncestryDNA/i.test(head)) info.kind = 'AncestryDNA';
    else if (/MyHeritage/i.test(head)) info.kind = 'MyHeritage';
    else if (/Living ?DNA/i.test(head)) info.kind = 'Living DNA';
    else if (/^"?RSID"?\s*,/mi.test(head)) info.kind = 'FamilyTreeDNA or MyHeritage';
    const b = head.match(/(?:build|GRCh|hg)\s*(\d{2})\b/i); if (b) info.build = b[1];
    const vcf = info.kind === 'VCF'; let i = 0; const L = text.length;
    while (i < L) {
      let j = text.indexOf('\n', i); if (j < 0) j = L;
      const line = text.charCodeAt(j - 1) === 13 ? text.slice(i, j - 1) : text.slice(i, j); i = j + 1;
      if (!line || line[0] === '#') continue;
      info.rows++;
      if (vcf) {
        const c = line.split('\t'); if (c.length < 10) continue;
        const id = c[2].split(';').map((x) => x.toLowerCase()).find((x) => want.has(x)); if (!id) continue;
        const f = c[8].split(':'), gi = f.indexOf('GT'); if (gi < 0) continue;
        const gt = (c[9].split(':')[gi] || '').split(/[/|]/), al = [c[3], ...c[4].split(',')];
        if (gt.length !== 2 || gt.some((x) => x === '.' || al[+x] == null)) { calls[id] = '--'; continue; }
        const lt = gt.map((x) => al[+x].toUpperCase()); calls[id] = lt.every((x) => x.length === 1) ? lt.join('') : '--';
        continue;
      }
      const t = line.indexOf('\t'), cm = line.indexOf(','), sep = t < 0 ? cm : cm < 0 ? t : Math.min(t, cm);
      if (sep < 0) continue;
      const id = line.slice(0, sep).replace(/"/g, '').trim().toLowerCase(); if (!want.has(id)) continue;
      const c = line.split(/[\t,]/).map((x) => x.replace(/"/g, '').trim());
      calls[id] = (c.length >= 5 && c[3].length === 1 && c[4].length === 1 ? c[3] + c[4] : c[3] || '').toUpperCase();
    }
    return { calls, info };
  }
  async function inflate(bytes, kind) {
    if (typeof DecompressionStream === 'undefined') throw new Error('This browser can’t open compressed files. Unzip the file first, then choose the .txt or .csv inside.');
    return new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream(kind))).text();
  }
  async function unzip(b) {
    const dv = new DataView(b.buffer, b.byteOffset, b.byteLength); let e = -1;
    for (let i = b.length - 22; i >= Math.max(0, b.length - 65558); i--) if (dv.getUint32(i, true) === 0x06054b50) { e = i; break; }
    if (e < 0) throw new Error('That zip file looks damaged.');
    const n = dv.getUint16(e + 10, true); let p = dv.getUint32(e + 16, true), best = null;
    for (let k = 0; k < n && p + 46 <= b.length && dv.getUint32(p, true) === 0x02014b50; k++) {
      const flag = dv.getUint16(p + 8, true), method = dv.getUint16(p + 10, true), csize = dv.getUint32(p + 20, true), usize = dv.getUint32(p + 24, true);
      const nl = dv.getUint16(p + 28, true), xl = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), off = dv.getUint32(p + 42, true);
      const name = new TextDecoder().decode(b.subarray(p + 46, p + 46 + nl));
      if (!/\/$/.test(name) && !/^__MACOSX/.test(name) && /\.(txt|csv|tsv|vcf)$/i.test(name) && (!best || usize > best.usize)) best = { flag, method, csize, usize, off };
      p += 46 + nl + xl + cl;
    }
    if (!best) throw new Error('No DNA text file was found inside the zip.');
    if (best.flag & 1) throw new Error('That zip is password-protected. Unzip it on your computer first.');
    const lh = best.off; if (dv.getUint32(lh, true) !== 0x04034b50) throw new Error('That zip file looks damaged.');
    const start = lh + 30 + dv.getUint16(lh + 26, true) + dv.getUint16(lh + 28, true), data = b.subarray(start, start + best.csize);
    if (best.method === 0) return new TextDecoder().decode(data);
    if (best.method === 8) return inflate(data, 'deflate-raw');
    throw new Error('This zip uses a compression Myo can’t open. Unzip it first.');
  }
  async function fileText(file) {
    const b = new Uint8Array(await file.arrayBuffer());
    if (b[0] === 0x50 && b[1] === 0x4b) return unzip(b);
    if (b[0] === 0x1f && b[1] === 0x8b) return inflate(b, 'gzip');
    return new TextDecoder().decode(b);
  }
  // a raw file's text → what Myo keeps
  function readGenome(text, name) {
    const want = new Set(V.map((v) => v.rs.toLowerCase()));
    const { calls, info } = parseRaw(text, want);
    const g = {}, kept = {}, nocall = [], odd = [];
    V.forEach((v) => {
      const c = calls[v.rs.toLowerCase()]; if (c == null) return;
      const n = count(v, c);
      if (n == null) nocall.push(v.rs); else if (n < 0) odd.push(v.rs); else { g[v.id] = n; kept[v.id] = c; }
    });
    return { g, calls: kept, src: { name: String(name || 'DNA file').slice(0, 80), kind: info.kind, build: info.build, rows: info.rows, at: dayKey(), found: Object.keys(g).length, total: V.length, nocall, odd } };
  }

  /* ── reading your genotypes ── */
  function genes(s) {
    const d = read();
    if (d.g && Object.keys(d.g).length) return { G: d.g, calls: d.calls || {}, src: d.src || null, mine: true, n: Object.keys(d.g).length, d };
    if (NX.demo || (s && s.sample)) return { G: SAMPLE, calls: {}, src: { name: 'Sample DNA', kind: 'sample' }, mine: false, sample: true, n: Object.keys(SAMPLE).length, d };
    return { G: {}, calls: {}, src: null, mine: false, n: 0, d };
  }
  function apoe(G) {
    const n4 = G.apoe4, n2 = G.apoe2; if (n4 == null || n2 == null) return null;
    if (n4 + n2 > 2) return { odd: true, label: 'Unclear', e4: n4, e2: n2 };
    const al = [...Array(n2).fill(2), ...Array(2 - n2 - n4).fill(3), ...Array(n4).fill(4)];
    return { e4: n4, e2: n2, label: `e${al[0]}/e${al[1]}` };
  }
  const APOE_SAY = {
    'e2/e2': ['LDL usually runs low; rarely, a cholesterol disorder (type III). A full lipid panel checks it.', 'warn'],
    'e2/e3': ['Slightly lower LDL and a slightly lower Alzheimer’s risk than average.', 'good'],
    'e3/e3': ['The most common type: average heart and Alzheimer’s risk.', 'good'],
    'e2/e4': ['Mixed: about average to slightly raised Alzheimer’s risk.', 'warn'],
    'e3/e4': ['About 3 times the average Alzheimer’s risk, and LDL tends to run higher. Most people with one copy never get Alzheimer’s.', 'warn'],
    'e4/e4': ['Much higher Alzheimer’s risk (around 10 times in large studies) and higher heart risk. Many people with two copies never get Alzheimer’s.', 'bad']
  };
  const revealed = () => !!(read().reveal && read().reveal.apoe);
  const notable = (v, n) => n != null && n >= 0 && !v.info && n >= (v.min || 1);
  const val = (s, id) => { try { return OS.record ? OS.record.valueOf(s, id) : null; } catch { return null; } };
  const lab = (s, id) => {
    if (!OS.record || !OS.record.X || (!OS.record.X[id] && !(s.markers || []).some((m) => m.id === id))) return null;
    const v = val(s, id), st = OS.record.status(s, id);
    return { id, name: OS.record.nameOf(s, id), unit: OS.record.unitOf(s, id), v: v ? v.v : null, d: v ? v.d : null, st: v ? st.st : 'muted', label: v ? (st.label === 'Below optimal' ? 'Not yet optimal' : st.label) : 'No result' };
  };
  const labTxt = (L) => (L && L.v != null ? `${L.name} ${L.v} ${L.unit}` : L ? L.name : '');
  // what your blood says about one gene leaning
  function verdict(s, v, n) {
    if (!notable(v, n)) return { k: v.info && n > 0 ? 'info' : 'typical' };
    const labs = (v.m || []).map((id) => lab(s, id)).filter(Boolean), have = labs.filter((L) => L.v != null);
    if (v.conf && v.fx === 'large' && n >= (v.docAt || 1)) return { k: 'doc', labs };
    if (!labs.length) return { k: 'know', labs };
    if (have.some((L) => L.st === 'warn' || L.st === 'bad')) return { k: 'act', labs };
    if (have.length) return { k: 'ok', labs };
    return { k: 'test', labs };
  }
  const VK = {
    act: ['warn', 'Your blood agrees: act'], doc: ['warn', 'Tell your doctor'], test: ['muted', 'Test to check'], ok: ['good', 'Your blood looks fine'],
    know: ['muted', 'Good to know'], rx: ['warn', 'Share with your prescriber'], typical: ['good', 'Typical'], info: ['muted', 'For reading results'], none: ['muted', 'Not in your file']
  };
  function rows(s, D, area) {
    return SHOWN.filter((v) => !area || areasOfV(v).includes(area)).map((v) => { const n = D.G[v.id]; return { v, n: n == null ? null : n, ver: n == null ? { k: 'none' } : verdict(s, v, n) }; });
  }
  // extra notes when two variants read together
  function pairs(D) {
    const G = D.G, out = [];
    if (G.mthfr677 === 1 && G.mthfr1298 === 1) out.push(['nutri', 'MTHFR C677T and A1298C, one copy each: a mild drop in enzyme activity that rarely raises homocysteine.']);
    if (G.dq25 === 0 && G.dq8 === 0) out.push(['food', 'No DQ2.5 or DQ8 tag: celiac disease is much less likely, though these two tags miss some rarer risk types.']);
    if (G.hfe282 === 1 && G.hfe63 >= 1) out.push(['blood', 'C282Y with H63D: iron can build up mildly. Check ferritin and transferrin saturation.']);
    if (G.serpz >= 1 && G.serps >= 1) out.push(['blood', 'Z with S: a moderately low alpha-1 antitrypsin is possible. See a doctor, and never smoke.']);
    return out;
  }
  function areaState(s, D, key) {
    const R = rows(s, D, key), found = R.filter((r) => r.n != null);
    let ap = null; if (key === 'heart' || key === 'brain') ap = apoe(D.G);
    if (!found.length && !ap) return { k: 'none', n: 0, rows: R };
    const nb = R.filter((r) => notable(r.v, r.n));
    const ks = nb.map((r) => r.ver.k); if (ap && revealed() && ap.e4) ks.push(ap.e4 === 2 ? 'doc' : 'act');
    const k = ['doc', 'act', 'test', 'know', 'ok'].find((x) => ks.includes(x)) || 'typical';
    return { k, n: nb.length + (ap && revealed() && ap.e4 ? 1 : 0), rows: R, ap };
  }

  /* ── the plan ── */
  const gtOf = (v, n) => (v.gt ? v.gt[n] : '');
  function planOf(s, D) {
    const P = Object.fromEntries(PS.map(([k]) => [k, []]));
    const add = (sec, t, why, basis, extra = {}) => { const x = P[sec].find((y) => y.t === t); if (x) { if (!x.why.includes(why)) x.why += ` · ${why}`; return; } P[sec].push({ t, why, basis, ...extra }); };
    rows(s, D).forEach(({ v, n, ver }) => {
      if (!notable(v, n) || !v.act || !v.act[n]) return;
      add(v.ps, v.act[n], `${v.g}: ${gtOf(v, n)}`, ver.k, { ev: v.ev, habit: v.habit && v.habit[n], conf: v.conf });
    });
    const ap = apoe(D.G);
    if (ap && revealed() && ap.e4) {
      add('doc', 'Keep ApoB, blood pressure and blood sugar in the optimal range: with APOE e4 they matter for the brain as well as the heart. Consider genetic counselling before telling family or insurers.', `APOE ${ap.label}`, 'doc');
      add('move', 'Move most days, sleep 7 to 9 hours and stay socially and mentally active: the same habits cut dementia risk more for e4 carriers.', `APOE ${ap.label}`, 'know', { habit: ['20 min cardio', 'move'] });
    }
    // supplements: what your blood and genes suggest asking about; never an amount
    const G = D.G, vd = val(s, 'vitd'), hc = val(s, 'hcy'), o3 = val(s, 'o3');
    const gw = (id) => (G[id] != null && notable(VI[id], G[id]) ? `, ${VI[id].g} ${gtOf(VI[id], G[id])}` : '');
    if (vd) {
      if (vd.v < 20) add('supp', 'Your vitamin D is low: ask your clinician whether to supplement and how much. Retest in 12 weeks.', `Vitamin D ${vd.v} ng/mL${gw('gc')}`, gw('gc') ? 'act' : 'lab', { re: 'vitd' });
      else if (vd.v < 30 || (vd.v < 40 && notable(VI.gc, G.gc))) add('supp', 'Ask your clinician or pharmacist about vitamin D, especially in autumn and winter. Retest in 12 weeks.', `Vitamin D ${vd.v} ng/mL${gw('gc')}`, gw('gc') ? 'act' : 'lab', { re: 'vitd' });
      else if (vd.v > 80) add('supp', 'Your vitamin D is high: ask your clinician about any vitamin D you take, and retest.', `Vitamin D ${vd.v} ng/mL`, 'lab', { re: 'vitd' });
    } else if (notable(VI.gc, G.gc)) add('test', 'Test vitamin D (25-OH) before taking any: your result matters more than your gene.', `GC: ${gtOf(VI.gc, G.gc)}`, 'test');
    if (hc && (hc.v > 10 || (hc.v > 8 && G.mthfr677 === 2))) add('supp', 'Ask your clinician about folate, B6 and B12, and eat leafy greens and beans daily. Retest homocysteine in 8 to 12 weeks.', `Homocysteine ${hc.v} µmol/L${gw('mthfr677')}`, gw('mthfr677') ? 'act' : 'lab', { re: 'hcy' });
    else if (!hc && G.mthfr677 === 2) add('test', 'Test homocysteine, with folate and B12.', `MTHFR C677T: TT`, 'test');
    if (o3 && o3.v < 8) add('supp', 'Oily fish twice a week, or ask a pharmacist about an omega-3 supplement (algae oil if you don’t eat fish). Retest the omega-3 index in 4 months.', `Omega-3 index ${o3.v}%${gw('fads1')}`, gw('fads1') ? 'act' : 'lab', { re: 'o3' });
    if (notable(VI.hfe282, G.hfe282) || G.hfe63 === 2) add('supp', 'No iron supplements or multivitamins with iron unless a clinician finds low iron.', notable(VI.hfe282, G.hfe282) ? `HFE C282Y: ${gtOf(VI.hfe282, G.hfe282).toLowerCase()}` : 'HFE H63D: two copies', 'know', { re: 'ferr' });
    return P;
  }
  // tests worth having, with your latest result and when the next one is due
  const BASE = ['apob', 'lpa', 'a1c', 'hcy', 'vitd', 'ferr', 'o3', 'crp', 'tsh'];
  function testsOf(s, D) {
    const why = {};
    rows(s, D).forEach(({ v, n }) => { if (notable(v, n) && !v.notest && v.m && v.m[0]) (why[v.m[0]] = why[v.m[0]] || []).push(v.g); });
    const ap = apoe(D.G); if (ap && revealed() && ap.e4) ['apob', 'a1c'].forEach((id) => { (why[id] = why[id] || []).push('APOE'); });
    const ids = [...new Set([...Object.keys(why), ...BASE])];
    return ids.map((id) => {
      const L = lab(s, id); if (!L) return null;
      const age = L.d ? Math.round((Date.now() - new Date(`${L.d}T12:00:00`).getTime()) / 864e5) : null;
      const once = id === 'lpa';
      const due = L.v == null ? 'Test now' : once ? 'Once is enough' : age != null && age > 365 ? 'Due now' : age != null ? `Again in ${Math.max(1, Math.round((365 - age) / 30))} months` : 'Yearly';
      return { ...L, why: [...new Set(why[id] || [])], due, gene: !!why[id] };
    }).filter(Boolean).sort((a, b) => (b.gene - a.gene) || (b.v == null) - (a.v == null));
  }
  function checkinOf(s, D) {
    const c = read().checkin; if (!c || !c.start) return null;
    const P = planOf(s, D), re = [...new Set(P.supp.map((x) => x.re).filter(Boolean))].map((id) => lab(s, id)).filter(Boolean);
    return { start: c.start, at: dayKey(addDays(new Date(`${c.start}T12:00:00`), 84)), re };
  }

  /* ── ask: answers from your own DNA, on this device ── */
  const FAQ = [
    [/privac|private|share|insur|employ|who can|sell|police/, 'Who can see my DNA?', 'Only this device. Myo keeps the few variants it uses in this browser and throws the rest of the file away as it reads it. They are never synced to your account or sent to Myo AI. In the US, the Genetic Information Nondiscrimination Act protects you in health insurance and jobs, but not in life, disability or long-term-care insurance.'],
    [/accura|reliab|wrong|false|trust|confirm/, 'How accurate is a raw DNA file?', 'Common variants are read very accurately. Rare variants are not: in one study about 40% of rare variants reported in consumer raw data were false. That is why anything marked "Tell your doctor" needs a clinical test before it changes care.'],
    [/diet|weight loss|keto|low carb|personali[sz]ed nutrition/, 'Does DNA-based diet advice work?', 'Not much by itself. In large trials, diet advice based on genes worked no better than good advice based on what you eat and your measurements, and a gene pattern did not predict who lost more weight on low-fat or low-carb. Myo uses your DNA to choose what to test, then follows your blood.'],
    [/brca|lynch|cancer gene|hereditary cancer/, 'Can this find BRCA or other cancer genes?', 'No. Chip files read only a handful of the thousands of possible BRCA and Lynch changes and often misread them. If cancer runs in your family, the Cancer screening page explains genetic counselling and clinical testing.'],
    [/change|epigen|destiny|fate|fixed/, 'Can I change my genes?', 'Your DNA sequence doesn’t change, but how much a gene matters often does. Activity cuts the FTO weight effect by about a third, folate cancels most of the MTHFR effect, and a lipid level you treat is a risk you lower. Genes are a predisposition, not a destiny.'],
    [/cyp2d6|codeine|tramadol|tamoxifen/, 'What about CYP2D6?', 'CYP2D6 (codeine, tramadol, tamoxifen and many antidepressants) can’t be read from chip files, because it involves whole extra or missing copies of the gene. It needs a clinical pharmacogenomic test.']
  ];
  function ask(q, D) {
    const words = String(q || '').toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter((w) => w.length > 2);
    if (!words.length) return { hits: [], faq: [] };
    const ql = words.join(' ');
    const hits = SHOWN.map((v) => {
      const hay = `${v.g} ${v.w} ${v.k || ''} ${areasOfV(v).map((a) => AREA[a][1]).join(' ')}`.toLowerCase();
      return { v, sc: words.reduce((t, w) => t + (hay.includes(w) ? (v.g.toLowerCase().includes(w) ? 3 : 1) : 0), 0) };
    }).filter((x) => x.sc > 0).sort((a, b) => b.sc - a.sc).slice(0, 5).map((x) => x.v);
    const faq = FAQ.filter((f) => f[0].test(ql));
    const apo = /apoe|alzheimer|dementia/.test(ql);
    const med = /medic|drug|statin|warfarin|clopidogrel|pharmaco|antidepress|ssri|omeprazole|chemo|azathioprine|prescri/.test(ql);
    return { hits, faq, apo, med };
  }

  /* ── UI pieces ── */
  const card = (title, aside, body, cls = '') => `<section class="card ${cls}"><div class="card-h"><h2>${title}</h2>${aside ? `<span class="muted small">${aside}</span>` : ''}</div>${body}</section>`;
  const go = (route, text) => (route && OS.views && OS.views[route] && !(OS.OMITTED || []).includes(route) ? `<a class="linklike" href="#${route}">${esc(text)}</a>` : esc(text));
  const vp = (k) => pill(VK[k][0], VK[k][1]);
  const evTag = (v) => `<span class="dna-ev" title="${esc(EV[v.ev][1])}">${esc(EV[v.ev][0])} · ${esc(FX[v.fx].toLowerCase())}</span>`;
  const BASIS = { act: ['warn', 'Gene + your blood'], lab: ['muted', 'Your blood'], test: ['muted', 'Gene: test to confirm'], ok: ['good', 'Gene; blood looks fine'], know: ['muted', 'Gene'], doc: ['warn', 'Gene: confirm with a doctor'] };
  const habitHave = (s, name) => ((s.life && s.life.habits) || []).some((h) => String(h.name).toLowerCase() === name.toLowerCase());
  const visibleAreas = () => AREAS;
  const TABS = () => [['over', 'At a glance'], ['areas', 'Areas'], ['plan', 'Your plan'], ['ask', 'Ask'], ['file', 'Your file'], ['how', 'How it works']];

  function srcLine(D) {
    if (!D.src) return '';
    if (D.sample) return `<div class="dna-banner">${pill('muted', 'Example')} <span>This is example DNA, not yours. ${NX.demo ? '<button class="linklike" data-act="dna-demo-off">Close the example</button> · ' : ''}<button class="linklike" data-act="dna-tab" data-t="file">Load your own file</button></span></div>`;
    return `<p class="fine dna-src">${icon('lock', 13)} ${esc(D.src.name)} · ${esc(D.src.kind || '')}${D.src.at ? ` · read ${esc(fmt(D.src.at))}` : ''} · ${D.src.found} of ${D.src.total} variants found · kept on this device only</p>`;
  }
  function importCard(compact) {
    return card('Load your raw DNA file', 'Read on this device', `
      ${compact ? '' : `<ol class="bk-how"><li>Download your raw data: 23andMe (Settings → 23andMe data → Download raw data), AncestryDNA (Settings → Download DNA data), MyHeritage, FamilyTreeDNA or Living DNA. A VCF from a sequencing service works too.</li><li>Choose the file below. A zipped file is fine.</li><li>Myo keeps only the ${V.length} variants it uses and throws the rest away as it reads.</li></ol>`}
      <div class="row"><label class="btn file">${icon('upload', 14)} ${NX.busy ? 'Reading…' : 'Choose a DNA file'}<input type="file" accept=".txt,.csv,.tsv,.zip,.gz,.vcf,text/plain,application/zip" data-change="dna-file" class="sr" ${NX.busy ? 'disabled' : ''}></label>
      ${genesHave() ? '' : '<button class="btn ghost" data-act="dna-demo">See an example</button>'}</div>
      ${NX.err ? `<p class="acct-err" role="alert">${esc(NX.err)}</p>` : ''}
      <p class="fine">Your DNA stays in this browser. It is never synced to your account and never sent to Myo AI.</p>`);
  }
  const genesHave = () => { const d = read(); return !!(d.g && Object.keys(d.g).length); };

  /* ── tabs ── */
  function overTab(s, D) {
    if (!D.n) return `<div class="dna">${steps()}${importCard(false)}</div>`;
    const tiles = visibleAreas().map(([k, name]) => {
      const A = areaState(s, D, k);
      let line = A.k === 'none' ? 'Not in your file' : A.n ? `${A.n} notable gene${A.n === 1 ? '' : 's'}` : 'Nothing notable';
      if (A.rows) { const L = A.rows.filter((r) => notable(r.v, r.n)).flatMap((r) => r.ver.labs || []).find((x) => x.v != null && (x.st === 'warn' || x.st === 'bad')); if (L) line += ` · ${labTxt(L)}, ${L.label.toLowerCase()}`; }
      return `<button class="dna-tile" data-act="dna-area" data-a="${k}"><span class="dna-tile-h"><b>${esc(name)}</b>${vp(A.k)}</span><span class="fine">${esc(line)}</span></button>`;
    }).join('');
    const P = planOf(s, D), order = { act: 0, doc: 1, test: 2, lab: 3, ok: 4, know: 5 };
    const top = PS.flatMap(([k]) => P[k].map((x) => ({ ...x, sec: k }))).sort((a, b) => (order[a.basis] ?? 9) - (order[b.basis] ?? 9)).slice(0, 6);
    return `<div class="dna">${srcLine(D)}${steps()}
      ${card(`Your ${AREAS.length} areas`, 'Tap one for the detail', `<div class="dna-tiles">${tiles}</div>`)}
      ${card('Start here', `${top.length} of your plan`, top.length ? `<ul class="dna-plan">${top.map((x) => planLi(s, x)).join('')}</ul><div class="row"><button class="btn ghost" data-act="dna-tab" data-t="plan">See the whole plan</button></div>` : '<p class="small">Nothing in your DNA calls for a change right now. Keep testing your blood yearly.</p>')}
    </div>`;
  }
  function steps() {
    return `<ol class="dna-steps"><li><b>Your DNA leans</b><span class="fine">What you were born with: tendencies, not destiny.</span></li><li><b>Your blood decides</b><span class="fine">Tests show whether a leaning is real in you.</span></li><li><b>Your plan follows</b><span class="fine">Act where both agree; retest to see it work.</span></li></ol>`;
  }
  function planLi(s, x) {
    const h = x.habit && !habitHave(s, x.habit[0]) ? `<button class="linklike" data-act="dna-habit" data-n="${esc(x.habit[0])}" data-c="${esc(x.habit[1])}">Add as a habit</button>` : x.habit ? '<span class="fine">In your habits</span>' : '';
    return `<li><span class="dna-pl-t">${esc(x.t)}</span><span class="dna-pl-m">${pill(BASIS[x.basis] ? BASIS[x.basis][0] : 'muted', BASIS[x.basis] ? BASIS[x.basis][1] : 'Gene')}<span class="fine">${esc(x.why)}</span>${h}</span></li>`;
  }
  function apoeRow(s, D) {
    const ap = apoe(D.G); if (!ap) return '';
    if (!revealed()) return `<tr><td><b>APOE</b><span class="fine block">Heart and Alzheimer’s risk · rs429358 + rs7412</span></td><td colspan="3"><span class="small">Hidden. APOE affects heart and Alzheimer’s risk, and some people prefer not to know. Myo keeps it hidden until you choose.</span> <button class="linklike" data-act="dna-reveal" data-on="1">Show my APOE result</button></td></tr>`;
    const say = APOE_SAY[ap.label] || ['The file gives an unusual combination: a clinical test would settle it.', 'warn'];
    return `<tr><td><b>APOE</b><span class="fine block">Heart and Alzheimer’s risk · rs429358 + rs7412</span></td><td><b>${esc(ap.label)}</b></td><td>${esc(say[0])}<span class="fine block">${ap.e4 ? 'There is no APOE-specific treatment: the heart and brain habits in your plan matter more for you. Genetic counselling can help before you share this.' : ''}</span></td><td>${pill(say[1], ap.e4 ? 'Strong evidence · large effect' : 'Strong evidence')}<span class="fine block"><button class="linklike" data-act="dna-reveal" data-on="0">Hide again</button></span></td></tr>`;
  }
  function areasTab(s, D) {
    if (!D.n) return `<div class="dna">${importCard(false)}</div>`;
    const A = AREA[NX.area] || AREAS[0];
    const chips = `<div class="seg kt-tabs dna-areas" role="group" aria-label="Areas">${visibleAreas().map(([k, n]) => `<button class="${k === A[0] ? 'on' : ''}" data-act="dna-area" data-a="${k}" aria-pressed="${k === A[0]}">${esc(n)}</button>`).join('')}</div>`;
    const st = areaState(s, D, A[0]);
    const tr = st.rows.map(({ v, n, ver }) => {
      const gtx = n == null ? '<span class="muted">Not in your file</span>' : `<b>${esc(gtOf(v, n))}</b>${D.calls[v.id] && D.calls[v.id] !== gtOf(v, n) ? `<span class="fine block">file: ${esc(D.calls[v.id])}</span>` : ''}`;
      const sel = NX.edit ? `<select data-change="dna-set" data-id="${v.id}" aria-label="${esc(v.g)} genotype"><option value="">Unknown</option>${v.gt.map((t, i) => `<option value="${i}" ${n === i ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select>` : gtx;
      const labs = ver.labs && ver.labs.length ? `<span class="fine block">${ver.labs.map((L) => `${esc(labTxt(L))}${L.v != null ? ` (${esc(L.label.toLowerCase())})` : ': no result yet'}`).join(' · ')}</span>` : '';
      return `<tr><td><b>${esc(v.g)}</b><span class="fine block">${esc(v.w)} · ${esc(v.rs)}</span></td><td data-l="You">${sel}</td>
        <td>${n == null ? '<span class="muted small">—</span>' : esc(v.say[n])}${n != null && notable(v, n) && v.act[n] ? `<span class="small block dna-do">${esc(v.act[n])}</span>` : ''}${v.note ? `<span class="fine block">${esc(v.note)}</span>` : ''}</td>
        <td>${vp(ver.k)}${labs}<span class="block">${evTag(v)}</span></td></tr>`;
    }).join('');
    const notes = pairs(D).filter((p) => p[0] === A[0]).map((p) => `<li>${esc(p[1])}</li>`).join('');
    const labsCard = (() => {
      const ids = [...new Set(st.rows.flatMap((r) => r.v.m || []))]; if (!ids.length && !(st.ap && revealed())) return '';
      const L = ids.map((id) => lab(s, id)).filter(Boolean);
      if (!L.length) return '';
      return card('What your blood says', 'From your health record', `<ul class="nml-sigs">${L.map((x) => `<li><span class="nml-sig-n"><b>${esc(x.name)}</b><span class="fine">${x.v != null ? `${esc(String(x.v))} ${esc(x.unit)}${x.d ? ` · ${esc(fmt(x.d))}` : ''}` : 'No result yet'}</span></span>${pill(x.st, x.label)}</li>`).join('')}</ul>
        <p class="fine">Add results in the ${go('record', 'Health record')} or import a lab report; this page updates by itself.</p>`);
    })();
    return `<div class="dna">${srcLine(D)}${chips}
      ${card(esc(A[1]), `${vp(st.k)}`, `<p class="small">${esc(A[3])}. ${go(A[2], `Manage it in ${(OS.views && OS.views[A[2]] && OS.views[A[2]].title) || A[1]}`)}</p>
        ${notes ? `<ul class="nml-adv">${notes}</ul>` : ''}
        <div class="tbl-wrap"><table class="tbl compact dna-tbl"><thead><tr><th>Gene</th><th>You</th><th>What it means</th><th>Evidence and your blood</th></tr></thead><tbody>${(A[0] === 'heart' || A[0] === 'brain') ? apoeRow(s, D) : ''}${tr}</tbody></table></div>
        <div class="row"><button class="btn ghost sm" data-act="dna-edit">${NX.edit ? 'Done editing' : 'Enter results by hand'}</button></div>
        <p class="fine">Evidence says how sure the link is; effect says how much it matters. A strong link can still be a small effect.</p>`)}
      ${labsCard}</div>`;
  }
  function planTab(s, D) {
    if (!D.n) return `<div class="dna">${importCard(false)}</div>`;
    const P = planOf(s, D), T = testsOf(s, D), C = checkinOf(s, D);
    const secs = PS.filter(([k]) => P[k].length).map(([k, name]) => card(esc(name), `${P[k].length}`, `<ul class="dna-plan">${P[k].map((x) => planLi(s, x)).join('')}</ul>${k === 'supp' ? '<p class="fine">Check with a doctor or pharmacist before starting a supplement if you are pregnant, take any medicine (blood thinners especially) or have kidney or liver disease. Vitamin D above 4,000 IU a day needs a doctor’s advice.</p>' : ''}`)).join('');
    const tests = card('Your tests', 'Genes choose what to test; results decide', `<div class="tbl-wrap"><table class="tbl compact dna-tbl"><thead><tr><th>Test</th><th>Last result</th><th>Why</th><th>Next</th></tr></thead><tbody>${T.map((x) => `<tr><td><b>${esc(x.name)}</b></td><td data-l="Last result">${x.v != null ? `${esc(String(x.v))} ${esc(x.unit)} ${pill(x.st, x.label)}` : '<span class="muted">None yet</span>'}</td><td class="small" data-l="Why">${x.why.length ? esc(x.why.join(', ')) : 'Everyone'}</td><td class="small" data-l="Next">${esc(x.due)}</td></tr>`).join('')}</tbody></table></div>`);
    const chk = card('12-week check-in', C ? `Started ${esc(fmt(C.start))}` : 'Test, act, retest', C ? `<p class="small">Retest on <b>${esc(fmt(C.at))}</b>${C.re.length ? `: ${C.re.map((L) => esc(L.name)).join(', ')}` : ''}. It is in your ${go('care', 'Care calendar')}. Your plan updates when the new results are in.</p>
      <div class="row"><button class="btn ghost sm" data-act="dna-check" data-on="1">Start again from today</button><button class="btn ghost sm" data-act="dna-check" data-on="0">Stop the check-in</button></div>`
      : `<p class="small">Follow the plan for 12 weeks, then retest the markers you are working on to see whether it worked. Myo puts the retest in your calendar.</p><div class="row"><button class="btn" data-act="dna-check" data-on="1">Start a 12-week check-in</button></div>`);
    return `<div class="dna">${srcLine(D)}<div class="row dna-noprint"><button class="btn ghost sm" data-act="dna-print">${icon('download', 14)} Print or save your DNA plan</button></div>${secs || card('Nothing to change', '', '<p class="small">Nothing in your DNA calls for a change right now.</p>')}${tests}${chk}
      <p class="fine">A plan from leanings and your own results, not a diagnosis. Myo never starts, stops or changes a medicine.</p></div>`;
  }
  // medicine genes are not read (launch plan item r0d): an education card only, no genotype is interpreted for a medicine
  const FDA_PGX = 'https://www.fda.gov/medical-devices/precision-medicine/table-pharmacogenetic-associations';
  function medsNote() {
    return card('Medicines and your genes', 'Not read by Myo', `<p class="small">Some genes change how the body handles certain medicines. This is called pharmacogenomics. Myo doesn’t read these genes from your file: raw DNA files from ancestry tests often get them wrong, and acting on a wrong result can be dangerous.</p>
      <p class="small">If you want to know, ask your prescriber or pharmacist whether a clinical pharmacogenomic test makes sense for you. Never start, stop or change a medicine because of a DNA file.</p>
      <p class="fine">The US Food and Drug Administration keeps a public <a href="${FDA_PGX}" target="_blank" rel="noopener">Table of Pharmacogenetic Associations</a>, listing gene and medicine pairs with published evidence.</p>`);
  }
  function askTab(s, D) {
    const R = ask(NX.q, D), ap = apoe(D.G);
    const cardOf = (v) => { const n = D.G[v.id]; return `<li><span class="nml-sig-n"><b>${esc(v.g)}: ${esc(v.w)}</b><span class="fine">${n == null ? 'Not in your file' : `You: ${esc(gtOf(v, n))}. ${esc(v.say[n])}`}${n != null && notable(v, n) && v.act[n] ? ` ${esc(v.act[n])}` : ''}</span></span>${n == null ? '' : vp(verdict(s, v, n).k)}</li>`; };
    const sugg = ['coffee', 'alcohol', 'vitamin D', 'omega-3', 'weight', 'lactose', 'gluten', 'iron', 'clots', 'stress', 'tendons', 'medicines', 'privacy', 'accuracy'];
    const ans = !NX.q ? '' : (R.hits.length || R.faq.length || R.apo || R.med) ? `
      ${R.faq.map((f) => `<div class="dna-faq"><b>${esc(f[1])}</b><p class="small">${esc(f[2])}${/BRCA/.test(f[1]) ? ` ${go('cancer', 'Open Cancer screening')}` : ''}</p></div>`).join('')}
      ${R.apo && ap ? `<div class="dna-faq"><b>APOE</b><p class="small">${revealed() ? `You: ${esc(ap.label)}. ${esc((APOE_SAY[ap.label] || [''])[0])}` : 'Your APOE result is hidden. Open Heart and blood fats in Areas if you want to see it.'}</p></div>` : ''}
      ${R.med ? `<div class="dna-faq"><b>Medicines</b><p class="small">Myo doesn’t read medicine genes: raw DNA files often get them wrong. Ask your prescriber or pharmacist whether a clinical pharmacogenomic test makes sense for you, and never change a medicine because of a DNA file. <button class="linklike" data-act="dna-tab" data-t="how">More in How it works</button></p></div>` : ''}
      ${R.hits.length && D.n ? `<ul class="nml-sigs">${R.hits.map(cardOf).join('')}</ul>` : ''}` : '<p class="small">Myo has nothing on that yet. Try one of the suggestions.</p>';
    return `<div class="dna">${srcLine(D)}${card('Ask your DNA', 'Answered on this device', `
      <form data-submit="dna-ask" class="row dna-ask"><input name="q" maxlength="120" value="${esc(NX.q)}" placeholder="What does my DNA say about coffee?" aria-label="Your question"><button class="btn">Ask</button></form>
      <div class="dna-sugg">${sugg.map((w) => `<button class="chip-btn" data-act="dna-q" data-q="${esc(w)}">${esc(w)}</button>`).join('')}</div>
      ${ans}
      <p class="fine">Answers come from your genotypes and the published research behind this page, worked out in this browser. Nothing is sent anywhere, and Myo AI never sees your DNA.</p>`)}</div>`;
  }
  function fileTab(s, D) {
    const d = read(), src = d.src;
    const stat = src ? card('Your file', esc(src.kind || ''), `<ul class="nml-sigs">
        <li><span class="nml-sig-n"><b>${esc(src.name)}</b><span class="fine">Read ${esc(fmt(src.at || ''))}${src.build ? ` · build ${esc(src.build)}` : ''}${src.rows ? ` · ${Number(src.rows).toLocaleString('en-GB')} rows scanned` : ''}</span></span>${pill('good', `${src.found} of ${src.total} found`)}</li>
        ${(src.nocall || []).length ? `<li><span class="nml-sig-n"><b>No call</b><span class="fine">${esc(src.nocall.join(', '))}: the chip couldn’t read these</span></span></li>` : ''}
        ${(src.odd || []).length ? `<li><span class="nml-sig-n"><b>Unexpected letters</b><span class="fine">${esc(src.odd.join(', '))}: set aside, not used</span></span></li>` : ''}
      </ul>
      ${src.kind === 'VCF' ? '<p class="fine">Sequencing files list only where you differ from the reference. A variant that isn’t listed is probably the common type, but Myo doesn’t assume it.</p>' : ''}
      <div class="row"><button class="btn ghost sm" data-act="dna-ath">Use my training genes in the Athlete builder</button>${revealed() && apoe(D.G) ? '<button class="btn ghost sm" data-act="dna-apoe-rec">Copy APOE to my health record</button>' : ''}${NX.del ? '' : '<button class="btn ghost sm danger-t" data-act="dna-del">Delete my DNA</button>'}</div>
      ${NX.del ? `<div class="confirm danger-zone" role="group" aria-label="Delete your DNA"><p><b>Delete your DNA from this device?</b> Your genotypes, the APOE choice and the check-in go. Your plan, habits and lab results stay.</p><div class="row"><button class="btn danger" data-act="dna-del-go">Delete my DNA</button><button class="btn ghost" data-act="dna-del-no">Keep it</button></div></div>` : ''}`) : '';
    return `<div class="dna">${srcLine(D)}${stat}${importCard(!!src)}
      ${card('Where your DNA goes', '', `<ul class="nml-adv">
        <li>Read in this browser. Only the ${V.length} variants Myo uses are kept; the rest of the file is thrown away as it is read.</li>
        <li>Never synced to your Myo account and never sent to Myo AI.</li>
        <li>In ${go('profile', 'Download my data')}, and removed by Delete my data or the button above.</li>
        <li>Copying training genes to the Athlete builder or APOE to the health record is your choice, and those copies sync like the rest of that page.</li>
        <li>In the US, the Genetic Information Nondiscrimination Act protects you in health insurance and jobs, not in life, disability or long-term-care insurance.</li></ul>`)}</div>`;
  }
  const SRC = {
    tandy: 'Tandy-Connor S et al. False-positive results released by direct-to-consumer genetic tests highlight the importance of clinical confirmation testing. Genet Med 2018;20:1515–21.',
    food4me: 'Celis-Morales C et al. Effect of personalized nutrition on health-related behaviour change: evidence from the Food4Me European randomized controlled trial. Int J Epidemiol 2017;46:578–88.',
    dietfits: 'Gardner CD et al. Effect of low-fat vs low-carbohydrate diet on 12-month weight loss in overweight adults and the association with genotype pattern or insulin secretion: the DIETFITS randomized clinical trial. JAMA 2018;319:667–79.',
    hollands: 'Hollands GJ et al. The impact of communicating genetic risks of disease on risk-reducing health behaviour: systematic review with meta-analysis. BMJ 2016;352:i1102.',
    farrer: 'Farrer LA et al. Effects of age, sex, and ethnicity on the association between apolipoprotein E genotype and Alzheimer disease. JAMA 1997;278:1349–56.',
    clarke: 'Clarke R et al. Genetic variants associated with Lp(a) lipoprotein level and coronary disease. N Engl J Med 2009;361:2518–28.',
    helga: 'Helgadottir A et al. A common variant on chromosome 9p21 affects the risk of myocardial infarction. Science 2007;316:1491–3.',
    apoa5: 'Pennacchio LA et al. An apolipoprotein influencing triglycerides in humans and mice revealed by comparative sequencing. Science 2001;294:169–73.',
    frayling: 'Frayling TM et al. A common variant in the FTO gene is associated with body mass index and predisposes to childhood and adult obesity. Science 2007;316:889–94.',
    kilp: 'Kilpeläinen TO et al. Physical activity attenuates the influence of FTO variants on obesity risk. PLoS Med 2011;8:e1001116.',
    loos: 'Loos RJF et al. Common variants near MC4R are associated with fat mass, weight and risk of obesity. Nat Genet 2008;40:768–75.',
    grant: 'Grant SFA et al. Variant of transcription factor 7-like 2 (TCF7L2) gene confers risk of type 2 diabetes. Nat Genet 2006;38:320–3.',
    holmes: 'Holmes MV et al. Effect modification by population dietary folate on the association between MTHFR genotype, homocysteine, and stroke risk. Lancet 2011;378:584–94.',
    wang: 'Wang TJ et al. Common genetic determinants of vitamin D insufficiency: a genome-wide association study. Lancet 2010;376:180–8.',
    tanaka: 'Tanaka T et al. Genome-wide association study of plasma polyunsaturated fatty acids in the InCHIANTI Study. PLoS Genet 2009;5:e1000338.',
    leung: 'Leung WC et al. Two common single nucleotide polymorphisms in the gene encoding β-carotene 15,15′-monoxygenase alter β-carotene metabolism in female volunteers. FASEB J 2009;23:1041–53.',
    dacosta: 'da Costa KA et al. Common genetic polymorphisms affect the human requirement for the nutrient choline. FASEB J 2006;20:1336–44.',
    enattah: 'Enattah NS et al. Identification of a variant associated with adult-type hypolactasia. Nat Genet 2002;30:233–7.',
    monsuur: 'Monsuur AJ et al. Effective detection of human leukocyte antigen risk alleles in celiac disease using tag single nucleotide polymorphisms. PLoS One 2008;3:e2270.',
    brooks: 'Brooks PJ et al. The alcohol flushing response: an unrecognized risk factor for esophageal cancer from alcohol consumption. PLoS Med 2009;6:e50.',
    adh1b: 'Bierut LJ et al. ADH1B is associated with alcohol dependence and alcohol consumption in populations of European and African ancestry. Mol Psychiatry 2012;17:445–50.',
    cornelis: 'Cornelis MC et al. Coffee, CYP1A2 genotype, and risk of myocardial infarction. JAMA 2006;295:1135–41.',
    retey: 'Rétey JV et al. A genetic variation in the adenosine A2A receptor gene (ADORA2A) contributes to individual sensitivity to caffeine effects on sleep. Clin Pharmacol Ther 2007;81:692–8.',
    comt: 'Stein DJ et al. Warriors versus worriers: the role of COMT gene variants. CNS Spectr 2006;11:745–8.',
    egan: 'Egan MF et al. The BDNF val66met polymorphism affects activity-dependent secretion of BDNF and human memory and hippocampal function. Cell 2003;112:257–69.',
    ohlsson: 'Ohlsson C et al. Genetic determinants of serum testosterone concentrations in men. PLoS Genet 2011;7:e1002313.',
    arnaud: 'Arnaud-Lopez L et al. Phosphodiesterase 8B gene variants are associated with serum TSH levels and thyroid function. Am J Hum Genet 2008;82:1270–80.',
    dio2: 'Castagna MG et al. DIO2 Thr92Ala reduces deiodinase-2 activity and serum-T3 levels in thyroid-deficient patients. J Clin Endocrinol Metab 2017;102:1623–30.',
    yang: 'Yang N et al. ACTN3 genotype is associated with human elite athletic performance. Am J Hum Genet 2003;73:627–31.',
    ppargc: 'Lucia A et al. PPARGC1A genotype (Gly482Ser) predicts exceptional endurance capacity in European men. J Appl Physiol 2005;99:344–8.',
    col5a1: 'September AV et al. Variants within the COL5A1 gene are associated with Achilles tendinopathy in two populations. Br J Sports Med 2009;43:357–65.',
    ampd1: 'Fischer H et al. AMP deaminase deficiency is associated with lower sprint cycling performance in healthy subjects. J Appl Physiol 2007;103:315–22.',
    gstp1: 'Hayes JD, Flanagan JU, Jowsey IR. Glutathione transferases. Annu Rev Pharmacol Toxicol 2005;45:51–88.',
    nqo1: 'Rothman N et al. Benzene poisoning, a risk factor for hematological malignancy, is associated with the NQO1 609C→T mutation and rapid fractional excretion of chlorzoxazone. Cancer Res 1997;57:2839–42.',
    adams: 'Adams PC et al. Hemochromatosis and iron-overload screening in a racially diverse population. N Engl J Med 2005;352:1769–78.',
    kujovich: 'Kujovich JL. Factor V Leiden thrombophilia. Genet Med 2011;13:1–16.',
    ats: 'American Thoracic Society/European Respiratory Society statement: standards for the diagnosis and management of individuals with alpha-1 antitrypsin deficiency. Am J Respir Crit Care Med 2003;168:818–900.',
    dehghan: 'Dehghan A et al. Meta-analysis of genome-wide association studies in >80 000 subjects identifies multiple loci for C-reactive protein levels. Circulation 2011;123:731–8.',
    nam: 'Institute of Medicine. Dietary Reference Intakes for Calcium and Vitamin D. Washington DC: National Academies Press, 2011.',
    gina: 'Genetic Information Nondiscrimination Act of 2008, Public Law 110-233 (US).',
    ens: 'Ensembl Variation (GRCh38): forward-strand alleles for every variant read here.'
  };
  function how() {
    const keys = Object.keys(SRC);
    return `<div class="dna">${card('How Myo reads your DNA', '', `<ol class="bk-how">
        <li><b>Reading the file.</b> Myo looks for ${V.length} variants by their rs numbers and reads your two letters at each, on either DNA strand (A/T and C/G variants on the forward strand only, as 23andMe and AncestryDNA report them). APOE comes from two variants read together; medicine genes are read as CPIC star alleles. Chip results are unphased, so a few combinations are best guesses, and are labelled.</li>
        <li><b>Leanings, not verdicts.</b> Each variant shows how sure the science is (strong, moderate or early) and how big the effect is (large, medium or small). Most diet and fitness genes are small effects: a strong link can still matter little.</li>
        <li><b>Your blood decides.</b> Where a gene has a blood test that shows it (Lp(a), vitamin D, homocysteine, omega-3, ferritin, HbA1c, TSH and more), Myo reads your latest result from the health record. Gene and blood both off: act. Gene off, blood fine: no change needed. No result: test first.</li>
        <li><b>The plan.</b> Supplements appear only when a blood result calls for one, at standard doses, with a retest date. Variants that matter medically (iron overload, clotting, alpha-1 antitrypsin, APOE) point to a clinician and a confirmed test.</li>
        <li><b>What it can’t do.</b> It doesn’t find rare disease variants (BRCA, Lynch), read medicine genes (pharmacogenomics), or work out polygenic risk. Most studies behind it are in people of European ancestry, so some leanings are less certain for others.</li></ol>`)}
      ${card('Does DNA-guided advice work?', '', `<p class="small">Honestly: a little, and mostly when it leads to testing. In the Food4Me trial, adding genes to personalised diet advice worked no better than advice from diet and measurements alone. In DIETFITS, a gene pattern didn’t predict who lost more weight on low-fat or low-carb. A review of 18 trials found that learning your genetic risk barely changes what people do. So Myo uses DNA to decide what to measure, and lets your measured results drive the plan.</p>`)}
      ${medsNote()}
      ${card('Sources', `${keys.length}`, `<ol class="small dna-src-list">${keys.map((k) => `<li>${esc(SRC[k])}</li>`).join('')}</ol>`)}</div>`;
  }

  /* ── page ── */
  OS.register('dna', {
    title: 'DNA plan', icon: 'dna',
    render(s) {
      const D = genes(s);
      if (NX.tab === 'meds') NX.tab = 'over';
      const body = { over: () => overTab(s, D), areas: () => areasTab(s, D), plan: () => planTab(s, D), ask: () => askTab(s, D), file: () => fileTab(s, D), how }[NX.tab] || (() => overTab(s, D));
      return `${OS.ui.head('DNA · blood · plan', 'DNA plan', 'Your raw DNA file, read on this device: what your genes lean towards, checked against your blood tests, and turned into a plan you can follow and retest.')}
        <div class="seg kt-tabs" role="group" aria-label="DNA plan">${TABS().map(([k, l]) => `<button class="${NX.tab === k ? 'on' : ''}" data-act="dna-tab" data-t="${k}" aria-pressed="${NX.tab === k}">${l}</button>`).join('')}</div>
        ${body()}`;
    }
  });

  /* ── actions ── */
  OS.act('dna-tab', (el) => { NX.tab = el.dataset.t; NX.del = false; OS.render(); window.scrollTo(0, 0); });
  OS.act('dna-area', (el) => { NX.area = el.dataset.a; NX.tab = 'areas'; OS.render(); window.scrollTo(0, 0); });
  OS.act('dna-demo', () => { NX.demo = true; NX.err = ''; NX.tab = 'over'; OS.render(); });
  OS.act('dna-demo-off', () => { NX.demo = false; OS.render(); });
  OS.act('dna-edit', () => { NX.edit = !NX.edit; OS.render(); });
  OS.change('dna-set', (el) => {
    const d = { ...read() }, v = VI[el.dataset.id]; if (!v) return;
    d.g = { ...(d.g || {}) }; d.calls = { ...(d.calls || {}) };
    if (el.value === '') delete d.g[v.id]; else d.g[v.id] = Math.max(0, Math.min(2, +el.value));
    delete d.calls[v.id];
    if (!d.src) d.src = { name: 'Entered by hand', kind: 'By hand', at: dayKey(), found: 0, total: V.length, nocall: [], odd: [] };
    d.src = { ...d.src, found: Object.keys(d.g).length };
    NX.demo = false; write(d); OS.render();
  });
  OS.act('dna-reveal', (el) => { const d = { ...read() }; d.reveal = { ...(d.reveal || {}), apoe: el.dataset.on === '1' }; write(d); OS.render(); });
  OS.act('dna-habit', (el) => {
    const name = String(el.dataset.n || '').slice(0, 60), cat = ['sleep', 'move', 'fuel', 'mind', 'life'].includes(el.dataset.c) ? el.dataset.c : 'life';
    if (!name) return;
    OS.update((s) => { s.life = s.life || { habits: [] }; s.life.habits = s.life.habits || []; if (!s.life.habits.some((h) => String(h.name).toLowerCase() === name.toLowerCase())) s.life.habits.push({ id: OS.uid(), name, cat, log: {} }); }, { keepSample: true });
    OS.toast(`${name} added to your habits.`);
  });
  OS.act('dna-check', (el) => { const d = { ...read() }; if (el.dataset.on === '1') d.checkin = { start: dayKey() }; else delete d.checkin; write(d); OS.render(); if (el.dataset.on === '1') OS.toast('Check-in started. The retest is in your Care calendar.'); });
  OS.act('dna-print', () => window.print());
  OS.act('dna-q', (el) => { NX.q = String(el.dataset.q || '').slice(0, 120); OS.render(); });
  OS.act('dna-ask', (f) => { NX.q = String(f.elements.q.value || '').trim().slice(0, 120); OS.render(); const i = document.querySelector('.dna-ask input'); if (i) i.focus(); });
  OS.act('dna-del', () => { NX.del = true; OS.render(); });
  OS.act('dna-del-no', () => { NX.del = false; OS.render(); });
  OS.act('dna-del-go', () => { CACHE = {}; try { localStorage.removeItem(KEY); } catch { /* none */ } NX.del = false; NX.demo = false; NX.tab = 'over'; OS.render(); OS.toast('Your DNA was deleted from this device.'); });
  OS.act('dna-ath', () => {
    const D = genes(OS.state); if (!D.mine) { OS.toast('Load your own file first.'); return; }
    const dna = {}; Object.entries(ATH).forEach(([k, a]) => { if (D.G[k] != null) dna[a] = D.G[k]; });
    if (!Object.keys(dna).length) { OS.toast('None of the training genes are in your file.'); return; }
    OS.update((s) => { s.athlete = s.athlete || { target: 'crossfit', dna: {}, dnaSource: '', breath: [], bench: {}, plans: {} }; s.athlete.dna = dna; s.athlete.dnaSource = `From the DNA plan · ${Object.keys(dna).length} genes`; }, { keepSample: true });
    OS.toast(`${Object.keys(dna).length} training genes copied to the Athlete builder.`);
  });
  OS.act('dna-apoe-rec', () => {
    const ap = apoe(genes(OS.state).G); if (!ap || ap.odd || !revealed()) return;
    OS.update((s) => { const R = OS.record.R(s); R.intr.apoe = ap.label; }, { keepSample: true });
    OS.toast(`APOE ${ap.label} saved to your health record.`);
  });
  OS.change('dna-file', (el) => {
    const f = el.files && el.files[0]; el.value = ''; if (!f) return;
    if (f.size > 150 * 1024 * 1024) { NX.err = 'That file is over 150 MB. Use the raw data file from a DNA chip, or a VCF of your variants.'; OS.render(); return; }
    NX.busy = true; NX.err = ''; OS.render();
    setTimeout(async () => {
      try {
        const text = await fileText(f), R = readGenome(text, f.name);
        if (!R.src.found) { NX.err = 'No matching variants were found. Use the raw data .txt or .csv from 23andMe, AncestryDNA, MyHeritage, FamilyTreeDNA or Living DNA, or a VCF with rs numbers.'; return; }
        const old = read(); write({ v: 1, g: R.g, calls: R.calls, src: R.src, reveal: old.reveal || {}, checkin: old.checkin });
        NX.demo = false; NX.tab = 'over';
        OS.toast(`Read ${R.src.found} of ${R.src.total} variants. The rest of the file was discarded; nothing left this device.`);
      } catch (e) { NX.err = (e && e.message) || 'Myo couldn’t read that file.'; } finally { NX.busy = false; OS.render(); }
    }, 30);
  });

  OS.dna = {
    V, AREAS, SAMPLE, count, parseRaw, readGenome, unzip, fileText, genes, apoe, verdict, areaState, planOf, testsOf, ask, state: NX,
    read, write(d) { write(d && typeof d === 'object' ? d : {}); },
    calendar(s) { const D = genes(s); const C = D.mine ? checkinOf(s, D) : null; return C ? [{ d: C.at, title: `DNA plan check-in: retest ${C.re.length ? C.re.map((L) => L.name).join(', ') : 'your markers'}`, cat: 'Lab test' }] : []; },
    status(s) {
      const D = genes(s); if (!D.n) return ['Load a raw DNA file', 'muted'];
      const act = visibleAreas().filter(([k]) => ['act', 'doc'].includes(areaState(s, D, k).k)).length;
      return [`${D.sample ? 'Example · ' : ''}${act ? `${act} area${act === 1 ? '' : 's'} to act on` : 'Nothing urgent'} · ${D.n} variants`, act ? 'warn' : 'good'];
    }
  };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYOKINETICS OS v4 — CONFIG for hosted builds ═══
   Fill these in when Myo is deployed at its own web address, so members never see the setup form.
   supabaseKey must be the PUBLISHABLE key (sb_publishable_…) or the legacy anon key. It is designed to be
   public; Row Level Security (supabase/schema.sql) is what protects member data.
   Never put a secret or service_role key here. Those belong only in the wearables proxy. */
window.MYO_CONFIG = window.MYO_CONFIG || {
  supabaseUrl: 'https://bnunlrbinlssvbycrvps.supabase.co',  // e.g. https://your-project.supabase.co
  supabaseKey: 'sb_publishable_2EIezrzPGKsJvwPTHQiIcQ_SMOxUZCi',  // e.g. sb_publishable_…
  wearablesProxy: 'https://bnunlrbinlssvbycrvps.supabase.co/functions/v1/wearables', // e.g. https://your-project.supabase.co/functions/v1/wearables (supabase/WEARABLES_PROXY.md)
  ingestApi: 'https://bnunlrbinlssvbycrvps.supabase.co/functions/v1/ingest',      // e.g. https://your-project.supabase.co/functions/v1/ingest (supabase/INGEST_API.md); defaults to the project's
  myoAi: 'off',   // paused: Coach answers on the device. To resume, see supabase/MYO_AI.md and set https://bnunlrbinlssvbycrvps.supabase.co/functions/v1/myo-ai
  contentScan: 'https://bnunlrbinlssvbycrvps.supabase.co/functions/v1/content-scan', // lesson attention test, admins only (supabase/CONTENT_SCAN.md); answers once SAPIENT_API_KEY is set
  posthogKey: 'phc_sJofVGHhqWgySh2qVESzbsaQdkWFed4WgoZAMV3xVkjP',  // PostHog project token: public by design, write-only (js/analytics.js, opt-in)
  posthogHost: 'https://us.i.posthog.com',                       // PostHog US cloud ingestion
  analyticsHost: 'merakinetics-inc.github.io',                   // analytics run only on this host, never inside Claude or locally
  feedbackEmail: 'hahmed035@gmail.com',   // where beta feedback goes (js/beta.js): the business contact the start page already shows, until there is a company inbox. Empty = the form copies the report instead of opening email
  oauthProviders: []                                                              // add 'google' and/or 'apple' once they are enabled in Supabase Auth
};
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYOKINETICS OS v4 — ACCOUNT: Supabase member sign-in + cloud sync ═══
   Members sign in with Supabase Auth: a one-time code by email (works everywhere, no redirect),
   or Google / Apple (redirect, hosted app only). The session's access token is a Supabase JWT;
   it is what the wearables proxy verifies (see the proxy spec, section 3).
   Signed in, member state syncs to public.member_state, one row per member (supabase/schema.sql,
   Row Level Security: a member reads and writes only their own row). Photos and scans stay in
   this browser's IndexedDB and are never part of that row.
   Config: window.MYO_CONFIG = { supabaseUrl, supabaseKey } in js/config.js for hosted builds,
   or entered on the Profile page. Only the publishable (anon) key belongs in a browser. */
(function () {
  'use strict';
  const { esc, pill } = OS;
  const LIB = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.50.0/dist/umd/supabase.js';
  const CFG_KEY = 'myo-supabase', TABLE = 'member_state';
  const IN_CLAUDE = !!(window.claude && window.claude.use);
  const mem = {};
  const store = {
    getItem(k) { try { return localStorage.getItem(k); } catch { return k in mem ? mem[k] : null; } },
    setItem(k, v) { try { localStorage.setItem(k, v); } catch { mem[k] = v; } },
    removeItem(k) { try { localStorage.removeItem(k); } catch { delete mem[k]; } }
  };
  const A = { sb: null, session: null, user: null, ready: false, step: 'email', email: '', busy: false, msg: '', err: '', syncErr: '', conflict: null, syncedAt: null, editCfg: false, prevMode: null };

  /* ── config ──────────────────────────────────────────────────────── */
  function cfg() {
    const g = window.MYO_CONFIG || {};
    if (g.supabaseUrl && g.supabaseKey) return { url: g.supabaseUrl, key: g.supabaseKey, fixed: true };
    try { const c = JSON.parse(store.getItem(CFG_KEY) || 'null'); if (c && c.url && c.key) return c; } catch { /* none */ }
    return null;
  }
  // Google and Apple show only when the hosted config turns them on (they must be enabled in Supabase first)
  function providers() {
    const g = window.MYO_CONFIG || {};
    const list = Array.isArray(g.oauthProviders) ? g.oauthProviders : g.supabaseUrl ? [] : ['google', 'apple'];
    return list.filter((p) => p === 'google' || p === 'apple');
  }
  function keyRole(k) {
    if (/^sb_secret_/.test(k)) return 'secret';
    if (/^sb_publishable_/.test(k)) return 'publishable';
    const p = k.split('.');
    if (p.length === 3) { try { const j = JSON.parse(atob(p[1].replace(/-/g, '+').replace(/_/g, '/'))); return j.role === 'service_role' ? 'secret' : j.role === 'anon' ? 'publishable' : 'unknown'; } catch { return 'unknown'; } }
    return 'unknown';
  }

  /* ── client ──────────────────────────────────────────────────────── */
  let libP = null;
  function loadLib() {
    if (window.supabase && window.supabase.createClient) return Promise.resolve(window.supabase);
    if (!libP) libP = new Promise((res, rej) => {
      const s = document.createElement('script'); s.src = LIB; s.async = true;
      s.onload = () => (window.supabase && window.supabase.createClient ? res(window.supabase) : rej(new Error('lib')));
      s.onerror = () => { libP = null; rej(new Error("Couldn't load the sign-in library. Check your connection and reload.")); };
      (document.head || document.documentElement).appendChild(s);
    });
    return libP;
  }
  async function init() {
    A.ready = false; A.err = ''; A.sb = null; A.session = null;
    const c = cfg();
    if (!c) { A.ready = true; refresh(); return; }
    try {
      const lib = await loadLib();
      A.sb = lib.createClient(c.url, c.key, { auth: { storage: store, storageKey: 'myo-auth', persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: 'pkce' } });
      // never await Supabase calls inside this callback (the client holds a lock while it runs)
      A.sb.auth.onAuthStateChange((ev, session) => { setTimeout(() => onSession(session), 0); });
      const { data } = await A.sb.auth.getSession();
      await onSession(data && data.session);
    } catch (e) { A.err = friendly(e); }
    A.ready = true; refresh();
    if (pendingRedirect && A.sb) { const u = pendingRedirect; pendingRedirect = null; finishRedirect(u); }
  }
  async function onSession(session) {
    const prev = A.user && A.user.id;
    A.session = session || null; A.user = session ? session.user : null;
    if (A.user && A.user.id !== prev) { A.step = 'email'; A.msg = ''; A.err = ''; await attach(); if (A.ready && !A.conflict) OS.toast(`Signed in as ${A.user.email || 'member'}`); }
    if (!A.user && prev) detach();
    refresh();
  }

  /* ── cloud sync: one jsonb row per member ────────────────────────── */
  async function attach() {
    A.syncErr = ''; A.conflict = null;
    try {
      const { data, error } = await A.sb.from(TABLE).select('state, updated_at').eq('user_id', A.user.id).maybeSingle();
      if (error) throw error;
      const local = OS.state, pristine = local.sample && !local.sampleEdited;
      if (data && data.state && data.state.v === 4) {
        const remoteAt = Date.parse(data.updated_at) || 0, localAt = local._savedAt || 0;
        if (pristine || localAt <= remoteAt) useRemote(data.state, data.updated_at);
        else { A.conflict = { at: data.updated_at, state: data.state }; OS.toast('Your account already has saved data. Choose which copy to keep on the Profile page.'); return; }
      } else await push(OS.state);
      link();
    } catch (e) { A.syncErr = syncHint(e); }
  }
  async function push(state) {
    const at = new Date(state._savedAt || Date.now()).toISOString();
    const { error } = await A.sb.from(TABLE).upsert({ user_id: A.user.id, state: OS.privacy ? OS.privacy.strip(state) : state, updated_at: at });   // device-only data stays on the device
    if (error) throw error;
    A.syncedAt = at;
  }
  function useRemote(state, at) { OS.fixMachines(state); state = OS.privacy ? OS.privacy.merge(state, OS.state) : state; OS.state = state; A.syncedAt = at; try { localStorage.setItem('myokinetics-os-v4', JSON.stringify(state)); } catch { /* memory only */ } OS.render(); }
  function link() {
    if (OS.Persist.mode !== 'cloud') A.prevMode = OS.Persist.mode;
    OS.Persist.cloud = { save: async (state) => { if (!A.user || A.conflict) return; try { await push(state); A.syncErr = ''; } catch (e) { A.syncErr = syncHint(e); } if (OS.current === 'profile') paintSync(); } };
    OS.Persist.mode = 'cloud'; OS.emit('header');
  }
  function detach() { OS.Persist.cloud = null; if (OS.Persist.mode === 'cloud') OS.Persist.mode = A.prevMode || 'device'; A.conflict = null; A.syncedAt = null; A.syncErr = ''; OS.emit('header'); }

  /* ── messages ────────────────────────────────────────────────────── */
  function friendly(e) {
    const m = String((e && (e.message || e.error_description || e.msg)) || e || '');
    if (/failed to fetch|networkerror|load failed|fetch/i.test(m)) return IN_CLAUDE ? "Claude's viewer blocks connections to Supabase. Open Myo at its own web address to sign in." : "Couldn't reach Supabase. Check your connection and the project URL.";
    if (/rate limit|too many|security purposes/i.test(m)) return 'Too many requests. Wait a minute, then try again.';
    if (/invalid api key|no api key|apikey/i.test(m)) return 'Supabase rejected the publishable key. Copy it again from Project Settings → API Keys.';
    if (/signups? not allowed|otp.*disabled/i.test(m)) return 'New sign-ups are turned off. Enable email sign-ups in Supabase → Authentication → Sign In / Providers.';
    if (/provider is not enabled|unsupported provider/i.test(m)) return 'That sign-in option is not turned on. Enable it in Supabase → Authentication → Sign In / Providers.';
    if (/expired|invalid.*(otp|token)|token.*invalid/i.test(m)) return "That code didn't match or has expired. Use the newest email, or send a new code.";
    return m || 'Sign-in failed. Try again.';
  }
  function syncHint(e) {
    const m = String((e && e.message) || e || '');
    if (/does not exist|schema cache|member_state/i.test(m)) return 'Signed in, but cloud sync is off: run supabase/schema.sql in the Supabase SQL editor to create the member_state table.';
    if (/row-level security|permission denied/i.test(m)) return 'A Row Level Security policy refused the save. Run supabase/schema.sql again to restore the member policies.';
    return friendly(e);
  }

  /* ── view ────────────────────────────────────────────────────────── */
  const nameOf = (u) => (u.user_metadata && (u.user_metadata.full_name || u.user_metadata.name)) || (u.email || 'Member').split('@')[0];
  const initials = (u) => nameOf(u).split(/[\s._-]+/).filter(Boolean).map((w) => w[0]).join('').slice(0, 2).toUpperCase() || 'M';
  const when = (iso) => { const d = new Date(iso); return isNaN(d) ? '' : d.toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }); };
  const WHY = [['Your data on every device', 'Logs, labs, plans and settings sync to your private row.'], ['Wearables, securely', 'The proxy uses your sign-in to find your Oura and WHOOP connections. Tokens never reach this page.'], ['Private by default', 'Row Level Security lets each member read only their own row. Photos and scans stay on this device.'], ['No password to remember', 'A one-time code by email. The same code creates your account.']];

  // compact: the sign-in alone, for the Get started page (js/setup.js)
  function card(opts = {}) {
    const c = cfg();
    const status = !c ? pill('muted', 'Not set up') : A.user ? pill('good', 'Signed in') : A.ready ? pill('muted', 'Signed out') : pill('muted', 'Checking');
    const note = IN_CLAUDE ? `<div class="banner" role="note"><strong>You're viewing Myo inside Claude.</strong> Here your data already saves to your Claude account. Supabase sign-in needs Myo's own web address, because Claude's viewer blocks outside connections.</div>` : '';
    let body;
    if (!c || A.editCfg) body = cfgForm(c);
    else if (!A.ready) body = '<p class="muted">Checking your session…</p>';
    else if (A.user) body = signedIn();
    else body = A.step === 'code' ? codeForm() : emailForm();
    if (opts.compact) return `<div class="acct acct-compact" id="acct">${note}${body}${A.err ? `<p class="acct-err" role="alert">${esc(A.err)}</p>` : ''}</div>`;
    return `<section class="card acct" id="acct">
      <div class="card-h"><h2>Myo account</h2><span class="row">${status}<span class="muted small">Sign-in by Supabase</span></span></div>
      ${note}
      <div class="acct-grid"><div class="acct-main">${body}${A.err ? `<p class="acct-err" role="alert">${esc(A.err)}</p>` : ''}</div>
        <ul class="acct-why">${WHY.map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('')}</ul></div>
    </section>`;
  }
  function cfgForm(c) {
    return `<form data-submit="acct-cfg" class="stack-sm" autocomplete="off">
      <p class="small">Connect the Supabase project that holds Myo member accounts.</p>
      <label class="field" for="acct-url"><span>Project URL</span><input id="acct-url" name="url" type="url" inputmode="url" spellcheck="false" placeholder="https://your-project.supabase.co" value="${esc(c && !c.fixed ? c.url : '')}"></label>
      <label class="field" for="acct-key"><span>Publishable key (sb_publishable_…, or the legacy anon key)</span><input id="acct-key" name="key" spellcheck="false" placeholder="sb_publishable_…" value=""></label>
      <div class="row"><button class="btn">Connect project</button>${c ? '<button type="button" class="btn ghost" data-act="acct-cfg-cancel">Cancel</button>' : ''}</div>
      <p class="fine">Both are in Supabase → Project Settings → API Keys. Never paste a secret or service_role key: those stay on the server. Then run supabase/schema.sql once so cloud sync has its table.</p>
    </form>`;
  }
  function emailForm() {
    return `<form data-submit="acct-code" class="stack-sm">
      <label class="field" for="acct-email"><span>Email</span><input id="acct-email" name="email" type="email" autocomplete="email" spellcheck="false" placeholder="you@example.com" value="${esc(A.email)}"></label>
      <button class="btn" ${A.busy ? 'disabled' : ''}>${A.busy ? 'Sending…' : 'Email me a sign-in code'}</button>
    </form>
    ${providers().length ? `<div class="acct-or">or</div>
    <div class="acct-providers">${providers().map((p) => `<button type="button" class="btn ghost" data-act="acct-oauth" data-p="${p}">Continue with ${p === 'google' ? 'Google' : 'Apple'}</button>`).join('')}</div>` : ''}
    <p class="fine">New here? The same code creates your account. By signing in you confirm you are 18 or over and agree to the <a href="terms.html">terms</a> and <a href="privacy.html">privacy policy</a>. ${cfg() && !cfg().fixed ? '<button type="button" class="link small" data-act="acct-cfg-edit">Change Supabase project</button>' : ''}</p>`;
  }
  function codeForm() {
    return `<p class="small">${esc(A.msg)}</p>
    <form data-submit="acct-verify" class="stack-sm">
      <label class="field" for="acct-otp"><span>Sign-in code</span><input id="acct-otp" name="code" class="acct-otp" inputmode="numeric" autocomplete="one-time-code" maxlength="10" placeholder="••••••"></label>
      <button class="btn" ${A.busy ? 'disabled' : ''}>${A.busy ? 'Checking…' : 'Sign in'}</button>
    </form>
    <div class="row"><button type="button" class="link small" data-act="acct-resend">Send a new code</button><button type="button" class="link small" data-act="acct-back">Use a different email</button></div>`;
  }
  function signedIn() {
    const u = A.user, prov = (u.app_metadata && u.app_metadata.provider) || 'email';
    const conflict = A.conflict ? `<div class="banner warn" role="alert"><strong>Two copies of your data.</strong> Your account was last saved ${esc(when(A.conflict.at))}; this device has newer changes from ${esc(when(new Date(OS.state._savedAt || Date.now()).toISOString()))}. Sync is paused until you choose.
        <div class="row" style="margin-top:8px"><button class="btn sm" data-act="acct-keep-remote">Use my account's copy</button><button class="btn ghost sm" data-act="acct-keep-local">Keep this device's copy</button></div></div>` : '';
    return `<div class="acct-id"><span class="acct-av" aria-hidden="true">${esc(initials(u))}</span><div><b>${esc(nameOf(u))}</b><span class="muted small block">${esc(u.email || '')} · ${esc(prov === 'email' ? 'email code' : prov[0].toUpperCase() + prov.slice(1))}</span></div></div>
      ${conflict}
      <dl class="dl"><dt>Cloud sync</dt><dd id="acct-sync">${syncText()}</dd><dt>Member ID</dt><dd class="mono small">${esc(u.id.slice(0, 8))}…</dd></dl>
      <div class="row"><button class="btn ghost" data-act="acct-out">Sign out</button></div>`;
  }
  const syncText = () => A.syncErr ? `<span class="acct-err">${esc(A.syncErr)}</span>` : A.conflict ? 'Paused' : A.syncedAt ? `On · last saved ${esc(when(A.syncedAt))}` : 'Starting…';
  function paintSync() { const el = document.getElementById('acct-sync'); if (el) el.innerHTML = syncText(); }
  function refresh() { OS.emit('header'); OS.emit('auth'); if ((OS.current === 'profile' || OS.current === 'setup') && OS.state) OS.render(); }
  const focusLater = (id) => setTimeout(() => { const el = document.getElementById(id); if (el) el.focus(); }, 30);
  // in the iPhone/Android app, sign-in links and OAuth come back through the app's own link (js/native.js)
  const native = () => !!(OS.native && OS.native.on);
  const here = () => (native() ? OS.native.redirect : location.origin + location.pathname);
  // finish a sign-in that came back to the app: ?code= (PKCE) or an error from the provider
  let pendingRedirect = null;
  async function finishRedirect(url) {
    if (!A.sb) { pendingRedirect = url; return; }   // init() picks it up once the client exists
    let u; try { u = new URL(url); } catch { return; }
    const p = new URLSearchParams(u.search + '&' + u.hash.replace(/^#/, ''));
    const err = p.get('error_description') || p.get('error');
    if (err) { A.err = friendly({ message: err }); A.step = 'email'; return refresh(); }
    const code = p.get('code'); if (!code) return;
    A.busy = true; refresh();
    try { const { error } = await A.sb.auth.exchangeCodeForSession(code); if (error) throw error; } catch (e) { A.err = friendly(e); }
    A.busy = false; refresh();   // onAuthStateChange finishes sign-in and sync
  }

  /* ── actions ─────────────────────────────────────────────────────── */
  OS.act('acct-cfg', (f) => {
    const url = f.elements.url.value.trim().replace(/\/+$/, ''), key = f.elements.key.value.trim();
    if (!/^https:\/\/[^\s/]+$/.test(url)) { A.err = 'Enter the project URL, like https://your-project.supabase.co'; return refresh(); }
    const role = keyRole(key);
    if (role === 'secret') { A.err = "That's a secret key. Use the publishable key here; secret keys must stay on the server."; return refresh(); }
    if (!key || role === 'unknown') { A.err = 'Paste the publishable key (starts with sb_publishable_) or the legacy anon key.'; return refresh(); }
    store.setItem(CFG_KEY, JSON.stringify({ url, key })); A.editCfg = false; A.err = '';
    init();
  });
  OS.act('acct-cfg-edit', () => { A.editCfg = true; A.err = ''; refresh(); focusLater('acct-url'); });
  OS.act('acct-cfg-cancel', () => { A.editCfg = false; A.err = ''; refresh(); });
  async function sendCode(email) {
    A.busy = true; A.err = ''; refresh();
    let error = null;
    try { ({ error } = await A.sb.auth.signInWithOtp({ email, options: { shouldCreateUser: true, emailRedirectTo: here() } })); } catch (e) { error = e; }
    A.busy = false;
    if (error) { A.err = friendly(error); return refresh(); }
    A.email = email; A.step = 'code'; A.msg = `We sent a sign-in code to ${email}. Enter it below.`;
    refresh(); focusLater('acct-otp');
  }
  OS.act('acct-code', (f) => {
    const email = f.elements.email.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { A.err = 'Enter a valid email address.'; A.email = email; refresh(); return focusLater('acct-email'); }
    if (A.sb) sendCode(email);
  });
  OS.act('acct-resend', () => { if (A.sb && A.email) sendCode(A.email); });
  OS.act('acct-back', () => { A.step = 'email'; A.err = ''; refresh(); focusLater('acct-email'); });
  OS.act('acct-verify', async (f) => {
    const token = f.elements.code.value.replace(/\D/g, '');
    if (token.length < 6) { A.err = 'Enter the code from the email (6 digits or more).'; refresh(); return focusLater('acct-otp'); }
    A.busy = true; A.err = ''; refresh();
    let error = null;
    try { ({ error } = await A.sb.auth.verifyOtp({ email: A.email, token, type: 'email' })); } catch (e) { error = e; }
    A.busy = false;
    if (error) { A.err = friendly(error); refresh(); return focusLater('acct-otp'); }
    refresh(); // onAuthStateChange finishes sign-in and sync
  });
  OS.act('acct-oauth', async (el) => {
    if (!A.sb) return;
    if (IN_CLAUDE) { A.err = "Google and Apple sign-in open a new page, which Claude's viewer can't do. Open Myo at its own web address."; return refresh(); }
    let error = null, data = null;
    // the app opens the provider in the system browser and waits for it to come back (js/native.js)
    try { ({ data, error } = await A.sb.auth.signInWithOAuth({ provider: el.dataset.p, options: { redirectTo: here(), skipBrowserRedirect: native() } })); } catch (e) { error = e; }
    if (!error && native() && data && data.url) { try { await OS.native.openAuth(data.url); } catch (e) { error = e; } }
    if (error) { A.err = friendly(error); refresh(); }
  });
  OS.act('acct-out', async () => {
    try { await A.sb.auth.signOut(); } catch { /* local session cleared anyway */ }
    OS.toast('Signed out. Your data stays on this device.');
  });
  OS.act('acct-keep-remote', () => { const c = A.conflict; if (!c) return; A.conflict = null; useRemote(c.state, c.at); link(); OS.toast("Loaded your account's copy"); });
  OS.act('acct-keep-local', async () => {
    if (!A.conflict) return;
    A.conflict = null;
    try { await push(OS.state); link(); OS.toast("Saved this device's copy to your account"); } catch (e) { A.syncErr = syncHint(e); }
    refresh();
  });

  // database functions as the signed-in member; errors come back as plain sentences
  async function rpc(name, args) {
    if (!A.sb || !A.user) return { data: null, error: 'Sign in first.' };
    try {
      const { data, error } = await A.sb.rpc(name, args || {});
      if (error) return { data: null, error: /could not find the function|does not exist|schema cache/i.test(error.message || '') ? "Staff roles aren't switched on for this Myo project yet (the staff_roles migration needs deploying)." : /only admins/i.test(error.message || '') ? 'Only admins can do that.' : /no Myo account/i.test(error.message || '') ? 'No Myo account uses that email. Ask them to sign in once first.' : /own role/i.test(error.message || '') ? "Admins can't change their own role. Ask another admin." : friendly(error) };
      return { data, error: '' };
    } catch (e) { return { data: null, error: friendly(e) }; }
  }

  OS.auth = {
    get user() { return A.user; },
    get ready() { return A.ready; },
    rpc, finishRedirect,
    // the signed-in account's staff role (coach, clinician, admin) or null for a member (migration 20261128090000)
    async staffRole() { const { data, error } = await rpc('my_staff_role'); return { role: error ? null : data || null, error }; },
    get url() { const c = cfg(); return c ? c.url : ''; },   // the Supabase project, for the Ingest API and other functions
    initials: () => (A.user ? initials(A.user) : ''),
    async token() { if (!A.sb || !A.session) return null; try { const { data } = await A.sb.auth.getSession(); return data.session ? data.session.access_token : null; } catch { return null; } },
    // data rights: deletes the member's account; every member table cascades (migration 20261125090000)
    async deleteAccount() {
      if (!A.sb || !A.user) return;
      const { error } = await A.sb.rpc('delete_my_account');
      if (error) throw new Error(/could not find the function|does not exist|schema cache/i.test(error.message || '') ? "Account deletion isn't switched on for this Myo project yet (the delete_my_account migration needs deploying). Nothing was removed." : friendly(error));
      detach();
      try { await A.sb.auth.signOut({ scope: 'local' }); } catch { /* session cleared with the device data */ }
    },
    card
  };
  init();
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYOKINETICS OS v4 — STAFF ROLES: who may open provider tools and admin features ═══
   Roles, lowest to highest: member, coach, clinician, admin. Members have no row; staff roles live in
   public.staff_roles (migration 20261128090000), readable only by their holder and changed only by an admin
   through set_staff_role(). Where the role comes from:
     · Inside Claude: the artifact's owner is admin; everyone else viewing it is a member.
     · Local development (localhost): admin, with a "preview as" switch to test the other roles.
     · Hosted with a Myo account: the role from my_staff_role(); signed out, or no row, is member.
   The lock here hides and locks pages in the app. The pages run on this device's data, so the hard
   boundary is on the server: functions such as content-scan check the role themselves. */
(function () {
  'use strict';
  const { esc, pill, icon } = OS;
  const ORDER = ['member', 'coach', 'clinician', 'admin'];
  const RANK = { member: 0, coach: 1, clinician: 2, admin: 3 };
  const LABEL = { member: 'Member', coach: 'Coach', clinician: 'Clinician', admin: 'Admin' };
  const ABOUT = {
    member: 'Everything for your own health and training.',
    coach: 'Adds case assessment and Myo Academy for the members you coach.',
    clinician: 'A coach, plus clinical sign-off on case assessments.',
    admin: 'Everything, plus staff roles, the beta waitlist, survey answers and the lesson attention test.'
  };
  // route → lowest role that may open it
  const NEED = { cases: 'coach', academy: 'coach', waitlist: 'admin', fit: 'admin' };
  // feature → lowest role
  const PERM = { 'case-assess': 'coach', 'academy': 'coach', 'case-signoff': 'clinician', 'lesson-attention': 'admin', 'staff-manage': 'admin' };
  const PREVIEW_KEY = 'myo-role-preview';
  const LOCAL = typeof location !== 'undefined' && /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  const IN_CLAUDE = !!(window.claude && window.claude.use);

  const R = { role: 'member', source: 'signed-out', status: 'checking', uid: null, err: '', staff: null, staffErr: '', busy: false, ownerChecked: false };

  const read = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
  const write = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch { /* memory only */ } };
  const at = (role, need) => (RANK[role] || 0) >= (RANK[need] || 0);

  function set(role, source, status = 'ready') {
    const was = `${R.role}|${R.status}`;
    R.role = RANK[role] != null ? role : 'member'; R.source = source; R.status = status;
    if (`${R.role}|${R.status}` !== was) changed();
  }
  function changed() {
    OS.emit('nav');
    const cur = OS.current;
    if (cur && (NEED[cur] || cur === 'myo' || cur === 'profile' || cur === 'system' || cur === 'learn')) OS.render();
  }

  /* ── resolving the role ──────────────────────────────────────────── */
  async function resolve() {
    if (LOCAL) {
      const p = read(PREVIEW_KEY);
      return set(RANK[p] != null ? p : 'admin', RANK[p] != null && p !== 'admin' ? 'preview' : 'local');
    }
    if (IN_CLAUDE) {
      if (R.ownerChecked) return;
      R.ownerChecked = true;
      try {
        const u = await window.claude.use('user');
        const owner = u ? await u.isOwner() : false;
        return set(owner ? 'admin' : 'member', owner ? 'owner' : 'viewer');
      } catch { return set('member', 'viewer'); }
    }
    const a = OS.auth;
    if (!a || !a.staffRole) return set('member', 'signed-out');   // no account module (or an older one): member
    if (!a.ready) { setTimeout(() => { if (R.status === 'checking' && !OS.auth.ready) set('member', 'signed-out'); }, 10000); return set('member', 'signed-out', 'checking'); }
    const u = a.user;
    if (!u) { R.uid = null; R.err = ''; return set('member', 'signed-out'); }
    if (R.uid === u.id) return;   // already looked up (or looking up) for this account
    R.uid = u.id; set(R.role, R.source, 'checking');
    // never leave a page on "Checking" when the database is slow: settle as member after 10 seconds
    const { role, error } = await Promise.race([a.staffRole(), new Promise((r) => setTimeout(() => r({ role: null, error: "Couldn't check your staff role just now. Reload to try again." }), 10000))]);
    if (R.uid !== u.id) return;   // signed out or switched account meanwhile
    R.err = error || '';
    set(role || 'member', 'account');
  }

  /* ── locking pages ───────────────────────────────────────────────── */
  const canSee = (route) => !NEED[route] || at(R.role, NEED[route]);
  const can = (perm) => !PERM[perm] || at(R.role, PERM[perm]);
  function locked(route) {
    const v = OS.views[route], need = NEED[route];
    if (R.status === 'checking') return `${OS.ui.head('Staff', v.title, '')}<section class="card"><p class="muted">Checking your access…</p></section>`;
    const how = IN_CLAUDE ? 'Inside Claude, only the owner of this Myo copy has staff access.'
      : R.source === 'signed-out' ? 'Sign in with your staff account on the Profile page. If your role was granted, the page opens.'
      : 'Your account is a member account. A Myo admin can grant you a staff role.';
    return `${OS.ui.head('Staff', v.title, '')}
      <section class="card role-lock" role="note">
        <span class="role-lock-ic" aria-hidden="true">${icon('lock', 22)}</span>
        <div><h2>This page is for Myo staff</h2>
          <p>${esc(v.title)} needs the ${esc(LABEL[need])} role or higher. You're using Myo as ${esc(article(LABEL[R.role]))} ${esc(LABEL[R.role].toLowerCase())}.</p>
          <p class="small muted">${esc(how)}</p>
          <div class="row"><a class="btn ghost" href="#profile">Your access</a><a class="btn ghost" href="#today">Back to Today</a></div></div>
      </section>`;
  }
  const article = (w) => (/^[aeiou]/i.test(w) ? 'an' : 'a');
  function guard() {
    Object.keys(NEED).forEach((n) => {
      const v = OS.views[n]; if (!v || v._guarded) return;
      const render = v.render, mount = v.mount;
      v.render = function (s, sc) { return canSee(n) && R.status !== 'checking' ? render.call(this, s, sc) : locked(n); };
      v.mount = function (root, s, sc) { return canSee(n) && R.status !== 'checking' && mount ? mount.call(this, root, s, sc) : undefined; };
      v._guarded = true;
    });
  }

  /* ── the access card on Profile ──────────────────────────────────── */
  const SOURCE = {
    local: 'Local development: every role is open here. Use Preview to test the others.',
    preview: 'Local development, previewing a lower role.',
    owner: 'You own this copy of Myo inside Claude.',
    viewer: 'Someone shared this copy of Myo with you inside Claude.',
    account: 'From your Myo account.',
    'signed-out': 'Signed out. Sign in to use a staff role.'
  };
  function card() {
    const r = R.role;
    const preview = LOCAL ? `<label class="field role-prev" for="role-prev"><span>Preview as</span><select id="role-prev" data-change="role-preview">${ORDER.map((x) => `<option value="${x}" ${x === r ? 'selected' : ''}>${LABEL[x]}</option>`).join('')}</select></label>` : '';
    const staff = r === 'admin' && R.source === 'account' ? staffPanel() : r === 'admin' ? `<p class="fine">Staff roles for the hosted app are granted in your Myo account's admin panel, which appears here when an admin signs in on Myo's own web address. See supabase/STAFF_ROLES.md.</p>` : '';
    return `<section class="card role-card" id="access">
      <div class="card-h"><h2>Your access</h2><span class="row">${R.status === 'checking' ? pill('muted', 'Checking') : pill(r === 'member' ? 'muted' : 'good', LABEL[r])}</span></div>
      <p class="small">${esc(ABOUT[r])}</p>
      <p class="fine">${esc(SOURCE[R.source] || '')}${R.err ? ` ${esc(R.err)}` : ''}</p>
      <ul class="role-ladder">${ORDER.map((x) => `<li class="${at(r, x) ? 'on' : ''}"><b>${LABEL[x]}</b><span class="muted small">${esc(ABOUT[x])}</span></li>`).join('')}</ul>
      ${preview}${staff}
    </section>`;
  }
  function staffPanel() {
    const list = R.staff;
    const rows = !list ? '<p class="muted small">Loading staff…</p>' : list.length ? `<table class="tbl"><thead><tr><th>Account</th><th>Role</th><th>Since</th></tr></thead><tbody>${list.map((x) => `<tr><td>${esc(x.email)}</td><td>${esc(LABEL[x.role] || x.role)}</td><td>${esc(OS.fmtDate(String(x.granted_at).slice(0, 10)))}</td></tr>`).join('')}</tbody></table>` : '<p class="muted small">No staff yet.</p>';
    return `<div class="role-staff"><h3>Staff</h3>${R.staffErr ? `<p class="acct-err" role="alert">${esc(R.staffErr)}</p>` : rows}
      <form data-submit="role-grant" class="form-grid" autocomplete="off">
        <label class="field" for="rg-email"><span>Account email</span><input id="rg-email" name="email" type="email" spellcheck="false" placeholder="colleague@example.com"></label>
        <label class="field" for="rg-role"><span>Role</span><select id="rg-role" name="role">${ORDER.map((x) => `<option value="${x}">${x === 'member' ? 'Member (remove role)' : LABEL[x]}</option>`).join('')}</select></label>
        <div class="form-end"><button class="btn" ${R.busy ? 'disabled' : ''}>${R.busy ? 'Saving…' : 'Save role'}</button></div>
      </form>
      <p class="fine">The person needs a Myo account first (they sign in once). Changes take effect on their next page load. Every change records who made it.</p></div>`;
  }
  async function loadStaff() {
    if (!(R.role === 'admin' && R.source === 'account') || !OS.auth || !OS.auth.rpc) return;
    const { data, error } = await OS.auth.rpc('list_staff');
    R.staff = error ? [] : data || []; R.staffErr = error || '';
    if (OS.current === 'profile') OS.render();
  }

  OS.change('role-preview', (el) => { write(PREVIEW_KEY, el.value === 'admin' ? null : el.value); resolve(); OS.toast(`Previewing as ${LABEL[el.value]}`); });
  OS.act('role-grant', async (f) => {
    const email = f.elements.email.value.trim(), role = f.elements.role.value;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { OS.toast('Enter the account email'); return; }
    R.busy = true; OS.render();
    const { data, error } = await OS.auth.rpc('set_staff_role', { target_email: email, new_role: role });
    R.busy = false;
    if (error) { R.staffErr = error; OS.render(); return; }
    R.staffErr = ''; OS.toast(`${email} is now ${article(LABEL[data] || data)} ${(LABEL[data] || data).toLowerCase()}`);
    R.staff = null; OS.render(); loadStaff();
  });

  OS.roles = {
    get role() { return R.role; }, get source() { return R.source; }, get status() { return R.status; },
    LABEL, NEED, PERM, RANK, can, canSee, card, refresh: () => { R.uid = null; return resolve(); }
  };
  OS.canSee = canSee;
  guard();
  OS.on('auth', () => { resolve().then(() => { if (R.role === 'admin' && R.source === 'account' && R.staff == null) loadStaff(); }); });
  OS.on('route', (n) => { if (n === 'profile' && R.role === 'admin' && R.source === 'account' && R.staff == null) loadStaff(); });
  resolve();
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — USAGE ANALYTICS (PostHog), opt-in only ═══
   Off until the member taps Allow; nothing loads or sends before that. Hosted copies only: never inside Claude,
   never on localhost (localStorage myo-analytics-debug=1 runs a dry run there that logs and sends nothing).
   What is sent: an anonymous device id, the app version, browser/OS/screen size, and which screen was opened.
   Screens that could reveal health information (Cycle, Pregnancy, Mind, Cancer, labs, imaging and the like)
   are all reported as "health". Never sent: health values, form inputs, page text or titles, query strings
   (sign-in codes), referrers, the member's email or Member ID. One exception for growth: a member who started from the
   start page (start.html) sends, once, the channel the link named (a word from MyoOnboard.SOURCES such as instagram
   or flyer, or "direct"), never the goals they picked. No session replay, autocapture, heatmaps,
   console logs, surveys or feature flags, and the SDK build used cannot download extra scripts. Every event carries
   $geoip_disable, so PostHog doesn't work out a location from the IP address (it also drops the IP itself).
   Do Not Track and Global Privacy Control are honoured. Settings: localStorage myo-analytics = 'yes' | 'no'. */
(function () {
  'use strict';
  const { esc } = OS;
  const cfg = window.MYO_CONFIG || {};
  const KEY = 'myo-analytics', DEBUG = 'myo-analytics-debug';
  const LIB = 'https://cdn.jsdelivr.net/npm/posthog-js@1.455.4/dist/array.no-external.js';
  const SRI = 'sha384-HtKKUIynp41St17v9R/wgk6wjB259vYQVj4gJrkgNO7phXC1kDyvZkGjJNmiah7y';
  // screens whose names say nothing about a member's health; every other screen is reported as "health"
  const OPEN = new Set(['welcome', 'setup', 'facility', 'education', 'governance', 'control', 'biomech', 'today', 'profile', 'training', 'machines', 'ar', 'athlete', 'gym', 'coach', 'system', 'myo',
    'kitchen', 'food', 'fuel', 'life', 'motion', 'evidence', 'atlas', 'body', 'learn', 'academy', 'cases', 'connect', 'wearables',
    'env', 'augment', 'chip', 'twin', 'insights', 'function', 'recovery', 'optimize', 'learning', 'mode', 'score', 'report']);
  // the only properties that leave the browser; everything else the SDK adds is dropped
  const KEEP = new Set(['token', 'distinct_id', '$device_id', '$session_id', '$window_id', '$insert_id', '$time', '$lib', '$lib_version',
    '$browser', '$browser_version', '$os', '$os_version', '$device_type', '$screen_height', '$screen_width', '$viewport_height',
    '$viewport_width', '$timezone', '$is_identified', '$process_person_profile', '$current_url', '$host', '$pathname',
    'screen', 'app_version', 'app_build', 'installed', 'signed_in', 'source']);

  const read = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
  const write = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { /* private mode */ } };
  const local = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  const dry = local && read(DEBUG) === '1';
  const host = cfg.analyticsHost || 'merakinetics-inc.github.io';
  const available = !!(cfg.posthogKey && cfg.posthogHost) && !window.claude && (location.hostname === host || dry);
  const privacySignal = navigator.doNotTrack === '1' || window.doNotTrack === '1' || navigator.globalPrivacyControl === true;

  let ph = null, loading = null, lastScreen = null;
  const sent = [];   // dry-run log, for testing

  const screenOf = (route) => (OPEN.has(route) ? route : 'health');
  const base = () => location.origin + location.pathname;

  function scrub(ev) {
    if (!ev) return null;
    const p = ev.properties || {}, out = {};
    Object.keys(p).forEach((k) => { if (KEEP.has(k)) out[k] = p[k]; });
    const scr = (p.screen && (OPEN.has(p.screen) || p.screen === 'health')) ? p.screen : screenOf(OS.current || 'today');
    out.$current_url = base() + '#' + scr;
    out.$host = location.host; out.$pathname = location.pathname;
    out.$geoip_disable = true;   // no city, postal code or coordinates derived from the IP address
    ev.properties = out;
    delete ev.$set; delete ev.$set_once;
    if (dry) { sent.push(JSON.parse(JSON.stringify(ev))); console.info('[Myo analytics dry run]', ev.event, out); return null; }
    return ev;
  }

  function load() {
    if (loading) return loading;
    loading = new Promise((res, rej) => {
      if (window.posthog && window.posthog.init) return res(window.posthog);
      const s = document.createElement('script');
      s.src = LIB; s.integrity = SRI; s.crossOrigin = 'anonymous'; s.async = true;
      s.onload = () => (window.posthog ? res(window.posthog) : rej(new Error('PostHog did not load')));
      s.onerror = () => rej(new Error('PostHog could not load'));
      document.head.appendChild(s);
    }).then((lib) => {
      lib.init(cfg.posthogKey, {
        api_host: cfg.posthogHost,
        person_profiles: 'identified_only',
        persistence: 'localStorage',
        autocapture: false, capture_pageview: false, capture_pageleave: false, rageclick: false, capture_dead_clicks: false,
        disable_session_recording: true, enable_heatmaps: false, capture_performance: false, capture_exceptions: false,
        enable_recording_console_log: false, disable_surveys: true, disable_external_dependency_loading: true,
        advanced_disable_flags: true, advanced_disable_feature_flags: true, advanced_disable_feature_flags_on_first_load: true,
        mask_all_text: true, mask_all_element_attributes: true, save_referrer: false, property_denylist: ['$referrer', '$referring_domain', '$title'],
        before_send: scrub
      });
      ph = lib;
      return lib;
    }).catch((e) => { loading = null; OS.logError && OS.logError('analytics', e.message || String(e), 'analytics'); return null; });
    return loading;
  }

  function capture(event, props = {}) {
    if (!ph || read(KEY) !== 'yes') return;
    const p = {};
    Object.keys(props).forEach((k) => { if (KEEP.has(k)) p[k] = props[k]; });
    p.app_version = OS.VERSION; p.app_build = OS.BUILD;
    ph.capture(event, p);
  }
  function pageview() {
    const scr = screenOf(OS.current || 'today');
    if (scr === lastScreen) return;
    lastScreen = scr;
    capture('$pageview', { screen: scr });
  }
  async function start() {
    if (!available || privacySignal || read(KEY) !== 'yes') return;
    const lib = await load();
    if (!lib) return;
    if (lib.has_opted_out_capturing && lib.has_opted_out_capturing()) lib.opt_in_capturing();
    lastScreen = null;
    capture('app_opened', {
      installed: !!(window.matchMedia && matchMedia('(display-mode: standalone)').matches),
      signed_in: !!(OS.auth && OS.auth.user)
    });
    pageview();
    // a start-page plan: which channel brought this member, sent once per plan
    const MO = window.MyoOnboard, pl = MO && MO.read();
    if (pl && !pl.sent) {
      const src = pl.src && (MO.SOURCES.includes(pl.src) || pl.src === 'other') ? pl.src : 'direct';
      capture('onboard_from_start', { source: src });
      MO.write(Object.assign({}, pl, { sent: true }));
    }
  }
  function stop() {
    if (ph) { try { ph.opt_out_capturing(); ph.reset(); } catch { /* none */ } }
    lastScreen = null;
  }
  function set(on) {
    write(KEY, on ? 'yes' : 'no');
    if (on) start(); else stop();
    OS.render();
  }

  // the one-time ask: never on the intro or emergency screens, never when the browser says do not track
  function askHTML() {
    if (!available || privacySignal || read(KEY)) return '';
    if (['welcome', 'emergency'].includes(OS.current)) return '';
    return `<div class="an-ask" role="region" aria-label="Usage analytics">
      <p><b>Help improve Myo?</b> Allow anonymous usage analytics: which screens get opened, so we know what to fix first. Never your health data, inputs or account. <a href="privacy.html#analytics">Details</a></p>
      <div class="row"><button class="btn sm" data-act="an-allow">Allow</button><button class="btn sm ghost" data-act="an-deny">No thanks</button></div></div>`;
  }
  function paintAsk() {
    let el = document.getElementById('an-ask');
    const html = askHTML();
    if (!html) { if (el) el.remove(); return; }
    if (!el) { el = document.createElement('div'); el.id = 'an-ask'; document.body.appendChild(el); }
    el.innerHTML = html;
  }

  // the switch on Profile › Your data rights
  function row() {
    if (!available) return '';
    const on = read(KEY) === 'yes';
    const note = privacySignal ? 'Your browser asks sites not to track you, so analytics stay off.' : on
      ? 'On: anonymous screen views and the app version. Never health data.' : 'Off. Nothing is sent.';
    return `<div class="an-row"><div><b>Usage analytics</b> <span class="muted small">(optional)</span><p class="fine">${esc(note)} <a href="privacy.html#analytics">What's sent</a></p></div>
      ${privacySignal ? '' : `<button class="btn sm ${on ? 'ghost' : ''}" data-act="an-toggle" aria-pressed="${on}">${on ? 'Turn off' : 'Turn on'}</button>`}</div>`;
  }

  OS.act('an-allow', () => { set(true); OS.toast('Thanks. Anonymous analytics are on; turn them off any time in Profile.'); });
  OS.act('an-deny', () => { set(false); });
  OS.act('an-toggle', () => set(read(KEY) !== 'yes'));

  // follow every page change
  const render = OS.render;
  OS.render = function () {
    const r = render.apply(this, arguments);
    try { paintAsk(); if (ph) pageview(); } catch (e) { OS.logError && OS.logError('analytics', e.message || String(e), 'analytics'); }
    return r;
  };

  OS.analytics = { available, row, capture, state: () => read(KEY), screenOf, sent, dry };
  start();
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYOKINETICS OS v4 — LOOK: colour schemes, light/dark mode, motion ═══
   Nine schemes (Clinical is the default; Holographic is the Merakinetics brand look), each with a light and a dark palette (tokens in index.html, contrast-checked by tools/schemes.js).
   The choice is a per-viewer convenience, so it lives in localStorage (myo-look). The inline snippet after
   the stylesheet applies it before first paint; this module owns the header picker.
   Mode "auto" follows the device, or the explicit theme Claude's viewer sets on <html>. */
(function () {
  'use strict';
  const KEY = 'myo-look', root = document.documentElement;
  const SW = [{"id":"clinical","name":"Clinical","note":"White, navy, blue","l":["#f4f7fd","#c9dbff","#cfeefa","#0a1c3d","#0a1c3d"],"d":["#0b1119","#1e3a8a","#0e4a5c","#f1f5fb","#f1f5fb"]},{"id":"electric","name":"Electric","note":"Blue lab, living figure","l":["#0a2391","#1d4ed8","#38bdf8","#0b1533","#1b2b66"],"d":["#020822","#1d4ed8","#0891b2","#f2f5ff","#d9e2ff"]},{"id":"holo","name":"Holographic","note":"Merakinetics teal on black","l":["#000203","#14b8a6","#3ee8dc","#03201e","#0b4b47"],"d":["#000203","#0d9e96","#1fbfb5","#3ee8dc","#91babc"]},{"id":"cobalt","name":"Cobalt","note":"Myo blue + cyan","l":["#f2f5fb","#3b82f6","#06b6d4","#1d4ed8","#0e7490"],"d":["#050a1a","#2563eb","#0891b2","#6b97ff","#38bdf8"]},{"id":"aurora","name":"Aurora","note":"Violet into cyan","l":["#f6f4fd","#8b5cf6","#22d3ee","#6d28d9","#0f766e"],"d":["#07051a","#7c3aed","#0891b2","#a78bfa","#22d3ee"]},{"id":"synapse","name":"Synapse","note":"Magenta + indigo","l":["#fbf4fa","#ec4899","#6366f1","#be185d","#6d28d9"],"d":["#0f0410","#db2777","#4f46e5","#f472b6","#a78bfa"]},{"id":"biolume","name":"Biolume","note":"Deep-sea teal","l":["#f1f8f7","#14b8a6","#22d3ee","#0f766e","#0e7490"],"d":["#021211","#0d9488","#0891b2","#2dd4bf","#67e8f9"]},{"id":"solar","name":"Solar","note":"Ember + coral","l":["#fbf6f1","#f97316","#f43f5e","#c2410c","#be123c"],"d":["#110904","#ea580c","#be123c","#fb923c","#fb7185"]},{"id":"graphite","name":"Graphite","note":"Pure monochrome","l":["#f4f4f5","#a1a1aa","#d4d4d8","#18181b","#3f3f46"],"d":["#08080a","#3f3f46","#52525b","#fafafa","#d4d4d8"]}];
  const DEF = { scheme: 'clinical', mode: 'auto', fx: 'full' };
  const MODES = [['auto', 'Auto'], ['light', 'Light'], ['dark', 'Dark']], FX = [['full', 'Full'], ['calm', 'Calm']];
  let look = read(), host = window.__myoHost || null, lastSet = root.getAttribute('data-theme');

  function read() {
    try { const v = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; return { scheme: SW.some((s) => s.id === v.scheme) ? v.scheme : DEF.scheme, mode: MODES.some((m) => m[0] === v.mode) ? v.mode : DEF.mode, fx: v.fx === 'calm' ? 'calm' : 'full' }; }
    catch { return { ...DEF }; }
  }
  function write() { try { localStorage.setItem(KEY, JSON.stringify(look)); } catch { /* per-viewer only */ } }
  const isDark = () => { const t = root.getAttribute('data-theme'); return t === 'dark' || (t !== 'light' && !!(window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches)); };
  function apply() {
    root.setAttribute('data-scheme', look.scheme); root.setAttribute('data-fx', look.fx);
    if (look.mode === 'auto') { if (host) root.setAttribute('data-theme', host); else root.removeAttribute('data-theme'); }
    else root.setAttribute('data-theme', look.mode);
    lastSet = root.getAttribute('data-theme');
  }

  const btn = document.getElementById('look-btn'), box = document.getElementById('look-pop');
  if (!btn || !box) return;
  btn.innerHTML = OS.icon('palette', 18);
  const seg = (act, list, cur, label) => `<div class="seg" role="group" aria-label="${label}">${list.map(([v, l]) => `<button type="button" class="${cur === v ? 'on' : ''}" data-act="${act}" data-v="${v}" aria-pressed="${cur === v}">${l}</button>`).join('')}</div>`;
  function pop() {
    const dark = isDark();
    return `<div class="lk-h"><b>Appearance</b><span class="muted small">Saved on this device</span></div>
      <div class="lk-grid" role="group" aria-label="Colour scheme">${SW.map((s) => { const c = dark ? s.d : s.l; return `<button type="button" class="lk-sw" data-act="look-scheme" data-v="${s.id}" aria-pressed="${look.scheme === s.id}"><span class="lk-prev" style="--a:${c[0]};--b:${c[1]};--c:${c[2]};--d:${c[3]};--e:${c[4]}" aria-hidden="true"></span><span class="lk-t"><b>${s.name}</b><small>${s.note}</small></span></button>`; }).join('')}</div>
      <div class="lk-row"><span>Mode</span>${seg('look-mode', MODES, look.mode, 'Light or dark mode')}</div>
      <div class="lk-row"><span>Motion</span>${seg('look-fx', FX, look.fx, 'Background motion')}</div>
      <p class="fine">Auto follows your device, or the theme you picked in Claude. Calm stops the drifting background.</p>`;
  }
  function open(v) {
    box.hidden = !v; btn.setAttribute('aria-expanded', String(v));
    if (v) { box.innerHTML = pop(); const f = box.querySelector('.lk-sw[aria-pressed="true"]'); if (f) f.focus(); }
  }
  function set(patch, act, v) {
    Object.assign(look, patch); write(); apply();
    if (!box.hidden) { box.innerHTML = pop(); const f = box.querySelector(`[data-act="${act}"][data-v="${v}"]`); if (f) f.focus(); }
    OS.render(); // canvases read colours when they mount
  }
  OS.act('look-scheme', (el) => { set({ scheme: el.dataset.v }, 'look-scheme', el.dataset.v); const s = SW.find((x) => x.id === el.dataset.v); OS.toast(`${s.name} scheme on`); });
  OS.act('look-mode', (el) => set({ mode: el.dataset.v }, 'look-mode', el.dataset.v));
  OS.act('look-fx', (el) => set({ fx: el.dataset.v }, 'look-fx', el.dataset.v));

  btn.addEventListener('click', (e) => { e.stopPropagation(); open(box.hidden); });
  document.addEventListener('click', (e) => { if (box.hidden || !e.target.isConnected || box.contains(e.target) || btn.contains(e.target)) return; open(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !box.hidden) { open(false); btn.focus(); } });

  // the viewer's own theme choice wins: if Claude changes <html data-theme>, drop back to Auto
  new MutationObserver(() => {
    const t = root.getAttribute('data-theme');
    if (t === lastSet) return;
    host = t; lastSet = t;
    if (look.mode !== 'auto') { look.mode = 'auto'; write(); }
    if (!box.hidden) box.innerHTML = pop();
    if (OS.state) OS.render();
  }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  if (window.matchMedia) { const mq = matchMedia('(prefers-color-scheme: dark)'); const on = () => { if (look.mode !== 'auto') return; if (!box.hidden) box.innerHTML = pop(); if (OS.state) OS.render(); }; if (mq.addEventListener) mq.addEventListener('change', on); }

  apply();
  OS.look = { get: () => ({ ...look }), schemes: SW.map((s) => ({ id: s.id, name: s.name })) };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYOKINETICS OS v4 — BOOT: shell, nav, delegation, capabilities, persistence ═══ */
(function () {
  'use strict';
  const { icon, esc } = OS;
  // navigation: groups for the top pill bar (menus on desktop), four tabs + a menu sheet on phones
  const GROUPS = [
    { k: 'intro', label: 'Intro', items: ['welcome'] },
    { k: 'today', label: 'Today', items: ['today'] },
    { k: 'body', label: 'Body', items: ['whole', 'record', 'dna', 'scorecard', 'body', 'atlas', 'doctor', 'cells', 'explorer', 'aibio', 'learn', 'pathways', 'heart', 'flow', 'lungs', 'immune', 'gut', 'kidneys', 'oral', 'senses', 'sexual', 'bodycomp', 'bodyscan', 'bodycheck', 'livescan', 'biology', 'biochem', 'metab', 'sleep', 'looks', 'recovery', 'pemf', 'wave', 'pt', 'surgery', 'imaging', 'wbscan', 'ultrasound', 'mirror', 'function', 'longevity', 'wearables'] },
    { k: 'training', label: 'Training', items: [ 'training', 'liftcoach', 'exercises', 'ar', 'moveanat', 'motion', 'biomech', 'neuromotor', 'symmetry', 'athlete', 'machines', 'rig', 'gym', 'techlab'] },
    { k: 'myo', label: 'Myo', items: ['myo', 'dashboard', 'twinlive', 'twinsec', 'lifeos', 'optimize', 'compass', 'unload', 'secretary', 'learning', 'engine', 'watch', 'twin', 'insights', 'graph', 'mode', 'score', 'stream', 'face', 'cnslab', 'brainrec', 'tdcs', 'bci', 'chip', 'reach', 'biocompute', 'brainai', 'coach'] },
    { k: 'life', label: 'Life', items: ['fuel', 'kitchen', 'food', 'digest', 'eatout', 'prodscan', 'life', 'mind', 'emotions', 'practice', 'breathlab', 'mindset', 'design', 'neuro', 'social', 'substances', 'work', 'family', 'cycle', 'pregnancy', 'env', 'journal', 'logbook', 'enhance'] },
    { k: 'more', label: 'More', items: ['education', 'world', 'governance', 'control', 'emergency', 'afterdeath', 'meds', 'glp', 'care', 'market', 'cancer', 'cases', 'academy', 'connect', 'office', 'adopt', 'ptbiz', 'facility', 'partners', 'consult', 'evlab', 'efficacy', 'evidence', 'report', 'augment', 'system', 'beta', 'waitlist', 'fit'] }
  ];
  const DESC = { world: 'Languages, essential phrases, days that matter and what is worth asking, for 197 countries', unload: 'Put everything on your mind down in any order, and see only the one to three things that fit today', rig: 'Force, speed, muscle and brain signals from one set on a Merakinetics machine, and the load, reps, rest and side bias for the next one', fit: 'For admins: whether people would miss Myo, who it fits, what to fix next, and reviews they let you share', control: 'Steer, limit or stop every model in Myo, approve what it learns from, run safety checks and hand a reviewer the record', tdcs: 'For a brain stimulation (tDCS) headset you already own, such as Mave: a safety check, session notes, your days with and without it, and what trials found', waitlist: 'For admins: who is waiting for the Myo beta, and inviting them in groups through 2027', prodscan: 'Scan a barcode, a label, a water test strip or a cleaner with your camera, and see what’s known about what’s in it and what a picture can’t tell you', efficacy: 'What works, in one format, for water, food, nutrients, supplements, medicines and performance drugs, and an eight-step process to prove a product before you make a claim', evlab: 'Find out whether a health or wellness program works: measures you can trust, fair group studies, interviews, data checks, and what you may honestly claim', pemf: 'For a pulsed magnetic field (PEMF) device you already have: a safety check, a session timer and log, a fair four-week test, and what trials found', ptbiz: 'For personal trainers: clients, coaching years, weekly check-ins, coaching messages, bookings, a session log, packages, payments, invoices and business numbers, kept on your device', cnslab: 'A nervous system overlay that follows you through any activity: heart nerves, brain waves, movement and reactions, with adaptation over time and self-experiments', cells: 'Watch blood, heart, muscle, nerve and immune cells at work, moving with your pulse and blood count, and see real blood flow through a USB microscope', pathways: 'Every metabolic pathway, step by step: sugars, fats, amino acids, vitamins, photosynthesis and microbes, with quizzes', reach: 'Every route into and out of the body, what Myo reads through each one, and what reaching further would take', liftcoach: 'A coach in your ear: your phone counts reps and speed, times your rest and sets the next weight; brings in sets from other lifting wearables', metab: 'VO₂max, thresholds, fat and carbohydrate use and resting calories, from a mask test file or report', breathlab: 'Paced breathing by eye, ear or clock, your own best pace, and a routine for big moments', twinlive: 'Your hologram twin, moved by your wearables and with you on every page; watch, glasses and hologram-stand views', biomech: 'Joint angles from an OpenCap or OpenSim motion file: every joint’s range, charts, and left against right', emotions: 'Log an emotion as it happens, see your patterns, and steer what you do next; stays on this device', education: 'Learning paths, your progress, every teaching page and how Myo keeps what it teaches honest', governance: 'Where your data lives, who can see it, the safety rules every page follows, how AI is used and how Myo checks itself', facility: 'For staff at hospitals, clinics, rehab and wellness centers, gyms and clubs: the recovery suite, member safety screens, sessions sent to members’ own Myo, and integrations', design: 'A Human Design–style chart from your birth date, time and place, for reflection; kept on this device', afterdeath: 'The first hours, caring for the body, burial and cremation choices, how faiths honour the dead, and your own wishes', dashboard: 'Vitals, sleep, glucose, training load, biomarkers and readiness on one screen, each number with where it came from', twinsec: 'Your digital twin as a hologram and life secretary: a briefing from every desk, tasks in plain words, coaching, learning and your week, by text or voice', techlab: 'Which training, recovery and brain technologies are worth your time and money: a 2-minute plan, 27 technologies graded by evidence, a center-menu grader, and whether each works for you', lifeos: 'One view of everything Myo looks after: where you are in life from the first cell to after death, every body system and part of life, the wellness industry sector by sector, and how Myo learns about you', oral: 'Dental check-ups, gums, your daily routine and the signs that need a dentist', office: 'Export your record to Excel, Word, PowerPoint and Outlook, and import lab results, vitals, appointments and contacts from Microsoft 365 files', consult: 'Myo as a consulting tool for longevity clinics and programs: grade tests, run the member journey, check outcomes and claims, plan the numbers', partners: 'Where Myo can be listed, marketplaces Myo could run for partners, the partner program and a ranked plan to grow', livescan: 'One live scan with every input on this device: face-camera pulse and breathing, balance, hand steadiness, taps, voice, Bluetooth health devices and skin spots, mapped onto your body systems', adopt: 'Markets that can adopt Myo, the health-data standards each asks for, connect a health record (SMART on FHIR) and FHIR export', engine: 'How Myo trains itself: graded research, your own normal, forecasts it scores every day, and what to test next', watch: 'New research, retractions, new trials, recalls and device clearances, read every day and matched to you on this device', digest: 'Breath readings, meals and symptoms, then bring foods back one group at a time', eatout: 'Good orders in 16 cuisines and a menu checker, for your goals and your gut', glp: 'For a GLP-1 medicine your clinician prescribed: keep muscle, eat well, spot warning signs', wbscan: 'Whether a whole-body scan suits you, how scans and providers compare, and your results and follow-ups', brainrec: 'EEG, MEG, fMRI and fNIRS explained, how one AI model learns from them all, and your own EEG file', moveanat: 'Inside five lifts: the muscle, its tendon and the levers, live as the joint moves', mindset: 'Change beliefs and habits that hold you back, with graded methods and real steps', doctor: 'Every body system in clinical depth, cell to after death, and your record as a clinician reads it', whole: 'All 12 body systems and 16 parts of life, and where you have data', lungs: 'Oxygen, breathlessness, cough, air and smoking', immune: 'Illness log, inflammation, vaccines and allergies', gut: 'Stool chart, symptoms, fibre, teeth and gums', kidneys: 'Kidney labs, hydration, urine colour and symptoms', senses: 'Amsler grid, hearing check, eye and ear care', sexual: 'Testing, vaccines, contraception; stays on this device', social: 'Loneliness, well-being, people, nature and purpose', substances: 'AUDIT-C, drinks, nicotine, cannabis and caffeine', work: 'Burnout, hours, money stress and the cost of care', family: 'Caregiving strain, family history, planning ahead', secretary: 'Your personal secretary: tasks, bills, renewals, money and habits', compass: 'Goals in every part of life, a planned week and a guide for big decisions', neuro: 'What your inputs push on in your brain, urge forecasts, habit change', practice: 'Meditation, yoga, breath and sound in one daily practice, and how consciousness works', beta: 'Beta missions, feedback and bug reports, and what is not live yet', market: 'Tests, supplements, devices and people, matched to your data', brainai: 'Spiking networks that learn like synapses, brains that compute with rhythm, a live brain to teach, and an API', biocompute: 'Computing with lab-grown neurons: a simulated organoid and an API', journal: 'Notes with #tags and [[links]] to the rest of Myo', graph: 'Everything you log, drawn as one connected network', scorecard: 'Every marker, where it sits, when to retest', meds: 'Tick doses, see refills; tracking only', explorer: 'Real human brain tissue in 3D, a guided tour', aibio: 'How AI predicts proteins, designs medicines and models cells', mode: 'Full-screen neuro and body dashboard with a full scan', score: 'Your five systems, trend and QR sharing', kitchen: 'Food search, recipes, week plan, supplements, partners', mind: 'Check-ins, self-checks, strategies and support', motion: 'XR vector analysis: jumps and movement screens', dna: 'Your raw DNA file read on this device, checked against your blood tests, turned into a plan', symmetry: 'Left-right imbalances, your dominant and non-dominant sides, and retraining the weaker side', exercises: 'Every exercise with cues, the camera form check and recommendations', neuromotor: 'How your nervous system learns and adapts movement: readiness, rep capture, skill learning, EMG and force', biochem: 'Metabolic pathways mapped to your labs', evidence: 'New studies and the review queue', myo: 'Every function around the living cell', coach: 'Ask Myo by voice or text', report: 'A printable summary for you or your clinician', profile: 'Account, sync and your data rights', today: "Today's protocol and scores", connect: 'MedTech devices, Bluetooth and the Ingest API', looks: 'Physique, skin, face and procedures build', sleep: '14-night study, sleep reports and recordings', recovery: 'Sonosphere sound, heat, cold, red light', pt: 'Exercise plans for common aches, with pain monitoring', body: 'Real 3D anatomy, and your life dashboard from embryo to end of life', biology: 'Biomarkers against optimal ranges', imaging: 'CT, MRI, X-ray, ultrasound and DEXA viewer', heart: 'Anatomy, one heartbeat, ECG rhythm, coronary views', stream: 'Camera pulse, heart sounds, breathing, Bluetooth strap', logbook: 'Every input on one timeline, plus symptoms', bodycomp: 'Smart scale, DEXA and your scale-to-DEXA offset', bodyscan: 'Measure your shape from two photos or a 3D scan; it shapes your twin', bodycheck: 'Your BMI, body fat and every vital, fitness, blood and mind reading against published cut-offs', twin: 'A 3D model of you: systems, what-if plans, AI', surgery: 'Surgery companion and OR workflow board', atlas: 'Every system, how they connect, embryo to end of life', flow: 'Circulation, Doppler monitor, perfusion, vascular scans', ultrasound: 'Live view, freeze and measure from any scanner', pregnancy: 'Dates, scans, growth chart and red flags', wave: 'StemWave and shockwave sessions by area', food: 'Grow, harvest, pantry, barcode scanner, additives and pesticides', chip: 'Implant concept: architecture, power, protocol, server, safety', emergency: 'Call, first-aid steps, CPR coach, seizure timer, medical ID', insights: 'Your week, what moves together, experiments, does a protocol work', cycle: 'Periods, phases, symptoms and menopause', env: 'Air quality, UV, heat and the best time to train outside', care: 'Care team, appointments, visit prep, routines, one calendar', cases: 'For providers: assess a member step by step, with sources', academy: 'Internal training: lessons, practice cases, certificate', face: 'Silent commands, face scan, voice in noise', bci: 'EEG lab, decoders, implant design, neural API', mirror: 'Live x-ray of head and hands', function: 'Movement, cognition and mood tests', longevity: 'Biological age and healthspan plan', wearables: 'Oura and WHOOP sync', training: "Today's session and program", athlete: 'Build toward an athlete type', ar: 'Form coaching on camera', machines: 'APS Machine, ISO Flow and connected gear', gym: 'Plan a facility', fuel: 'Meals, protein and water', life: 'Habits, schedule and goals', enhance: 'Supplements, graded by evidence', augment: 'Ascend tiers and devices', system: 'How Myo is built and MVP status', welcome: 'Introduction and setup', record: 'Every panel and input: labs, hormones, history, intrinsic, extrinsic, vitals', optimize: 'Goals turned into a 12-week personal process', learning: 'How Myo learns you: baselines, patterns, responses, stages', learn: 'Twelve biology units with quizzes and spaced review', cancer: 'Screening plan, warning signs, results; no diagnosis' };
  OS.navDesc = DESC;
  const TABS = ['today', 'myo', 'body', 'training'];
  const chev = '<svg class="chev" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M3 4.5l3 3 3-3"/></svg>';
  const groups = () => GROUPS.map((g) => ({ ...g, items: g.items.filter((n) => OS.views[n] && (!OS.canSee || OS.canSee(n))) })).filter((g) => g.items.length);
  OS.navGroups = groups;
  OS.caps = { sample: null, downloads: null, tts: null, dictation: null };
  // state: device copy first so the first frame is real, then the account copy when it answers
  const local = OS.Persist.loadLocal();
  OS.state = local && local.v === 4 ? OS.fixMachines(local) : OS.seed();

  function closeMenus(except) { document.querySelectorAll('.tn-i[aria-expanded="true"]').forEach((b) => { if (b !== except) { b.setAttribute('aria-expanded', 'false'); const m = document.getElementById(b.getAttribute('aria-controls')); if (m) m.hidden = true; } }); }
  // the menus follow your role (js/roles.js): staff pages appear when the role allows them
  function paintNav() {
    const top = document.getElementById('topnav'), tab = document.getElementById('tabbar');
    closeMenus();
    top.innerHTML = groups().map((g) => g.items.length === 1
      ? `<a class="tn-i" href="#${g.items[0]}" data-group="${g.k}" data-route="${g.items[0]}">${g.label}</a>`
      : `<button type="button" class="tn-i" data-group="${g.k}" aria-expanded="false" aria-controls="tn-${g.k}">${g.label}${chev}</button><div class="tn-menu" id="tn-${g.k}" hidden>${g.items.map((n) => `<a href="#${n}" data-route="${n}"><span>${icon(OS.views[n].icon, 18)}</span><b>${esc(OS.views[n].title)}</b><small>${esc(DESC[n] || '')}</small></a>`).join('')}</div>`).join('');
    tab.innerHTML = TABS.filter((n) => OS.views[n]).map((n) => `<a href="#${n}" data-route="${n}">${icon(OS.views[n].icon, 20)}<span>${esc(OS.views[n].title)}</span></a>`).join('') + `<button type="button" data-act="nav-sheet" aria-haspopup="dialog">${icon('system', 20)}<span>Menu</span></button>`;
    if (OS.current) markRoute(OS.current);
  }
  function buildNav() {
    const top = document.getElementById('topnav');
    paintNav();
    top.addEventListener('click', (e) => {
      const b = e.target.closest('button.tn-i'); if (b) { const open = b.getAttribute('aria-expanded') !== 'true'; closeMenus(b); b.setAttribute('aria-expanded', String(open)); document.getElementById(b.getAttribute('aria-controls')).hidden = !open; return; }
      if (e.target.closest('a')) closeMenus();
    });
    document.addEventListener('click', (e) => { if (!e.target.closest('#topnav')) closeMenus(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { closeMenus(); const sh = document.getElementById('sheet'); if (sh && !sh.hidden) sh.hidden = true; } });
  }
  OS.act('skip', () => { const h = document.querySelector('#view h1') || document.getElementById('main'); h.setAttribute('tabindex', '-1'); h.focus(); });
  OS.act('nav-sheet', () => {
    const sh = document.getElementById('sheet'), cur = OS.current;
    sh.innerHTML = `<div class="sheet-in" role="dialog" aria-label="All of Myo"><span class="sheet-grip"></span>${groups().map((g) => `<section><h3>${g.label}</h3><div class="sheet-grid">${g.items.map((n) => `<a href="#${n}" ${n === cur ? 'aria-current="page"' : ''}><span>${icon(OS.views[n].icon, 18)}</span>${esc(OS.views[n].title)}</a>`).join('')}</div></section>`).join('')}</div>`;
    sh.hidden = false;
  });
  document.addEventListener('click', (e) => { const sh = document.getElementById('sheet'); if (sh && !sh.hidden && (e.target === sh || e.target.closest('.sheet a'))) sh.hidden = true; });
  function header() {
    const sc = OS.scores(OS.state);
    document.getElementById('hdr-score').textContent = OS.dash(sc.mk);
    document.getElementById('hdr-ready').textContent = OS.dash(sc.readiness);
    const u = OS.auth && OS.auth.user, av = document.getElementById('avatar');
    av.textContent = u ? OS.auth.initials() : (OS.state.profile.initials || 'MK');
    av.dataset.auth = u ? 'in' : 'out';
    av.title = u ? `Signed in as ${u.email || 'member'}` : 'Profile and sign-in';
    const mode = OS.Persist.mode;
    document.getElementById('save-state').textContent = mode === 'cloud' ? 'Synced to your Myo account' : mode === 'account' ? 'Synced to your account' : mode === 'device' ? 'Saved on this device' : 'Not saved';
  }
  OS.on('header', header);
  OS.on('nav', paintNav);
  OS.on('saved', header);
  // live feedback: the header score pulses and shows how far a save moved it (the words go in the toast, core.js moved)
  OS.on('delta', ({ was, now, text }) => {
    const chip = document.querySelector('.chip-score'), sc = document.getElementById('hdr-score'); if (!chip || !sc) return;
    let b = chip.querySelector('.hdr-delta');
    if (!b) { b = document.createElement('i'); b.className = 'hdr-delta'; b.setAttribute('aria-hidden', 'true'); sc.after(b); }
    const d = was.mk != null && now.mk != null ? now.mk - was.mk : 0;
    b.textContent = d ? (d > 0 ? '+' : '−') + Math.abs(d) : ''; b.dataset.dir = d > 0 ? 'up' : 'down'; b.hidden = !d;
    chip.title = `Myo Score and readiness · ${text}`;
    chip.classList.remove('bump'); void chip.offsetWidth; chip.classList.add('bump');
    clearTimeout(chip._dt); chip._dt = setTimeout(() => { chip.classList.remove('bump'); b.hidden = true; chip.title = 'Myo Score and readiness'; }, 4000);
  });
  function markRoute(name) {
    document.querySelectorAll('#topnav [data-route], #tabbar [data-route]').forEach((a) => a.setAttribute('aria-current', a.dataset.route === name ? 'page' : 'false'));
    const g = groups().find((x) => x.items.includes(name));
    document.querySelectorAll('#topnav .tn-i[data-group]').forEach((b) => b.classList.toggle('on', !!g && b.dataset.group === g.k));
    const mb = document.querySelector('#tabbar [data-act="nav-sheet"]'); if (mb) mb.setAttribute('aria-current', TABS.includes(name) ? 'false' : 'page');
  }
  OS.on('route', (name) => { markRoute(name); closeMenus(); });

  // event delegation: data-act (click), data-change (change), data-submit (forms)
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]');
    if (!el || el.tagName === 'FORM') return;
    const fn = OS.acts[el.dataset.act];
    if (fn) { e.preventDefault(); fn(el, e); }
  });
  document.addEventListener('change', (e) => { const el = e.target.closest('[data-change]'); if (el && OS.changes[el.dataset.change]) OS.changes[el.dataset.change](el, e); });
  document.addEventListener('submit', (e) => { const f = e.target.closest('form[data-submit]'); if (!f) return; e.preventDefault(); const fn = OS.acts[f.dataset.submit]; if (fn) fn(f, e); });
  window.addEventListener('hashchange', () => OS.render());

  buildNav();
  // first open: Get started (js/setup.js) introduces Myo and asks how the member wants to use it, simplest first
  if (!location.hash && !OS.state.welcomed) location.hash = OS.views.setup ? 'setup' : 'welcome';
  OS.render();
  if (OS.Avatar) OS.Avatar.mount(document.getElementById('orb-cv'), { small: true });
  if (OS.Avatar) OS.Avatar.on((st) => { const o = document.getElementById('orb'); if (o) { o.dataset.st = st; o.title = 'Myo · ' + OS.Avatar.label(st); } });

  // capabilities light up when the viewer answers; the app works without them
  // voice: Claude's dictation and tts when the viewer has them, otherwise the browser's own (js/voice.js)
  const browserVoice = (k) => { if (OS.voice) OS.voice.install(k); };
  if (window.claude && window.claude.use) {
    window.claude.use('sample').then((s) => { OS.caps.sample = s; if (OS.current === 'coach') OS.render(); }).catch(() => {});
    window.claude.use('downloads').then((d) => { OS.caps.downloads = d; }).catch(() => {});
    window.claude.use('tts').then((t) => {
      if (!t) { browserVoice('tts'); return; }
      OS.caps.tts = t;
      t.onState(({ state }) => {
        if (OS.voice) { OS.voice.speaking = state === 'speaking'; if (state !== 'speaking') OS.voice.quietUntil = Date.now() + 1200; }
        if (OS.Avatar) { if (state === 'speaking') OS.Avatar.set('speaking'); else if (OS.Avatar.state === 'speaking') OS.Avatar.set('idle'); }
      });
      if (OS.current === 'coach') OS.render();
    }).catch(() => browserVoice('tts'));
    window.claude.use('dictation').then((d) => { if (!d) { browserVoice('dictation'); return; } OS.caps.dictation = d; if (OS.Avatar) OS.Avatar.wireDictation(d); if (OS.current === 'coach') OS.render(); }).catch(() => browserVoice('dictation'));
  } else { browserVoice('tts'); browserVoice('dictation'); }
  if (OS.sos) OS.sos.boot();
  OS.Persist.connect().then((remote) => {
    if (remote && remote.v === 4) { OS.fixMachines(remote); OS.state = OS.privacy ? OS.privacy.merge(remote, OS.state) : remote; OS.render(); }
    header();
  });

  // installable and offline-capable on hosted copies (sw.js). Claude's viewer and file:// pages skip it.
  OS.sw = { state: 'off' };
  if ('serviceWorker' in navigator && !(window.claude && window.claude.use) && !(OS.native && OS.native.on) && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    OS.sw.state = 'starting';
    navigator.serviceWorker.register('sw.js').then((reg) => {
      OS.sw.state = navigator.serviceWorker.controller ? 'ready' : 'installing';
      navigator.serviceWorker.ready.then(() => { OS.sw.state = 'ready'; });
      setInterval(() => reg.update().catch(() => {}), 60 * 60 * 1000);
    }).catch((e) => { OS.sw.state = 'failed'; OS.logError('sw', e && e.message, 'register'); });
  }
  // install prompt (Chromium): offered from the System page, never popped up unasked
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); OS.installPrompt = e; OS.emit('install'); });
  window.addEventListener('appinstalled', () => { OS.installPrompt = null; OS.toast('Myo is installed. Open it from your home screen or app list.'); });
  OS.act('install', async () => { const p = OS.installPrompt; if (!p) return; p.prompt(); try { await p.userChoice; } catch { /* dismissed */ } OS.installPrompt = null; OS.render(); });
  const offline = () => document.documentElement.toggleAttribute('data-offline', !navigator.onLine);
  window.addEventListener('online', () => { offline(); OS.toast('Back online'); });
  window.addEventListener('offline', () => { offline(); OS.toast("You're offline. Myo keeps working on this device and syncs when you're back."); });
  offline();
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
//# sourceMappingURL=myo-6.5e4b2a8262.js.map
