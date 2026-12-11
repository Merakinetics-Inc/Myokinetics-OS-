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
