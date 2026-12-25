/* ═══ MYO — MARKETPLACE: tests, supplements, devices and people, matched to your data and graded by evidence ═══
   Four shelves plus "For you", which matches listings to what Myo already knows (labs and their age, lab values
   under the supplement gates on the Stack page, training, wearables, age, blood pressure readings, Mind and
   Substances check-ins) and says why. Every listing carries an evidence grade, a rough price band and honest ways
   to get it today. Inspired by membership health-testing services (a full-body blood panel, add-on tests, a
   protocol and a store); Myo isn't affiliated with any of them.
   Myo sells nothing yet and has no store partners: listings describe what to buy and where, and partner offers will
   appear only after review against the standards on the Sell on Myo tab. No paid placement: matches come from
   your data and the evidence. Never sold here: prescription medicines, peptides, hormones, SARMs, or anything that
   claims to diagnose, treat, cure or prevent disease. Myo never suggests a medicine or an interaction.
   Ahmed's rule (2026-12-23): Myo gives guidance and access to marketplaces and never sells a medicine or drug. The
   online clinic and pharmacy listing helps a member check one; it names no company and no medicine, is never picked
   from a member's data, and earns nothing.
   Privacy: saved items stay on this device (localStorage "myo-market"). */
(function () {
  'use strict';
  const { esc, icon, pill, dayKey } = OS;
  const KEY = 'myo-market';
  const CONTACT = 'hahmed035@gmail.com'; // the business contact the website and start page already publish
  const read = () => { try { const d = JSON.parse(localStorage.getItem(KEY) || '{}'); return d && typeof d === 'object' ? d : {}; } catch { return {}; } };
  const write = (d) => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* private mode */ } };
  const TABS = [['you', 'For you'], ['tests', 'Tests'], ['supps', 'Supplements'], ['devices', 'Devices'], ['people', 'People'], ['sell', 'Sell on Myo']];
  const K = { tab: 'you' };
  const GRADE = { A: ['good', 'Strong evidence'], B: ['good', 'Good evidence'], C: ['warn', 'Limited evidence'], D: ['bad', 'Weak or unproven'], own: ['muted', 'Made by Merakinetics'] };
  const PRICE = { $: 'Under $100', $$: '$100 to $500', $$$: '$500 to $1,000', $$$$: 'Over $1,000' };

  // [id, shelf, name, what it is, grade, price band, ways to get it, Myo page, caution, link]
  const L = (id, shelf, name, what, grade, price, get, route, caution, link) => ({ id, shelf, name, what, grade, price, get, route, caution, link });
  const LIST = [
    L('panel', 'tests', 'Full-body blood panel', 'About 100 markers from one blood draw: heart, blood sugar, inflammation, hormones, thyroid, nutrients, liver, kidneys and blood count. Every result lands in your Health record and scorecard.', 'A', '$$',
      ['Ask your doctor: much of it may be covered by insurance', 'A direct-to-consumer lab-testing service: one visit to a lab, results in about a week', 'Already tested? Upload the PDF to your Health record'], 'record'),
    L('apob', 'tests', 'ApoB and Lp(a)', 'The two strongest blood markers of heart risk alongside LDL. Lp(a) is set by your genes, so one test in your life is usually enough.', 'A', '$',
      ['Ask your doctor to add them to your next blood test', 'Most lab-testing services offer both'], 'record'),
    L('cgm', 'tests', '14-day glucose sensor (CGM)', 'See how meals, sleep, stress and training move your blood sugar. In the US, some sensors are sold without a prescription.', 'C', '$$',
      ['Over the counter in the US, or through your doctor'], 'fuel', 'In people without diabetes the health benefit is still being studied. Use it to learn, not to chase a flat line.'),
    L('dexa', 'tests', 'DEXA body composition scan', 'Fat, lean mass and bone density by body region: the reference Myo checks your smart scale against.', 'B', '$$',
      ['Imaging centres, sports-science labs and some gyms; a doctor can order one for bone density'], 'bodycomp', 'Uses a very small dose of X-rays.'),
    L('vo2', 'tests', 'VO₂ max test', 'Your aerobic ceiling, one of the strongest predictors of a long life. Done on a treadmill or bike with a mask.', 'B', '$$',
      ['Sports-medicine clinics, university labs and performance centres'], 'training'),
    L('cac', 'tests', 'Coronary calcium scan (CAC)', 'A low-dose CT that shows calcified plaque in the heart’s arteries. Helps decide on prevention from about age 40.', 'B', '$',
      ['Ask your doctor; many imaging centres offer it for a set price'], 'heart', 'Uses a small dose of radiation. Not useful if you already know you have heart disease.'),
    L('sleeptest', 'tests', 'Home sleep apnea test', 'For loud snoring, gasping at night or heavy daytime sleepiness. Untreated sleep apnea strains the heart and brain.', 'A', '$$',
      ['Needs a doctor’s order in the US; a sleep specialist can arrange it'], 'sleep'),
    L('dna', 'tests', 'Genome or DNA test', 'Worth it for a few medical genes (such as BRCA1/2 and Lynch syndrome), ideally with a genetic counsellor. Diet and fitness reports from DNA are weak.', 'C', '$$',
      ['Through a doctor or genetic counsellor for medical genes', 'Consumer DNA services for ancestry and general reports'], 'record', 'Results can affect your relatives and some kinds of insurance. Read who can see your data before you test.'),
    L('gut', 'tests', 'Gut microbiome stool test', 'Interesting to see, but results don’t yet guide treatment for most people.', 'D', '$$',
      ['Consumer testing services'], 'gut'),
    L('mced', 'tests', 'Multi-cancer blood test', 'Looks for signals of many cancers in one blood draw. Not yet shown to save lives; it misses many early cancers and can raise false alarms.', 'D', '$$$',
      ['Some doctors and testing services offer it'], 'cancer', 'It doesn’t replace the screening on your Cancer screening plan.'),
    L('ring', 'devices', 'Sleep and recovery ring', 'Sleep, HRV, resting heart rate and skin temperature every night, with no screen to distract you. Myo syncs the rings listed on Wearables.', 'B', '$$$',
      ['Online or from electronics shops; check Wearables for the ones Myo syncs'], 'wearables', 'Many charge a monthly fee for full data.'),
    L('strap', 'devices', 'Recovery strap or smartwatch', 'All-day heart rate, sleep and training load from the wrist.', 'B', '$$',
      ['Online or from electronics shops'], 'wearables'),
    L('chest', 'devices', 'Chest-strap heart rate monitor', 'The most accurate heart rate during hard training. Pairs over Bluetooth with Myo’s live sensors.', 'A', '$',
      ['Sports and electronics shops'], 'stream'),
    L('bp', 'devices', 'Validated blood pressure cuff', 'An upper-arm cuff that has passed accuracy testing. Home readings spot high blood pressure better than one clinic reading.', 'A', '$',
      ['Pharmacies and online; check the model is on the US validated device list first'], 'record', null, ['US validated device list', 'https://www.validatebp.org']),
    L('scale', 'devices', 'Smart scale', 'Your weight trend every morning. Body-fat numbers are rough, so Myo offsets them against a DEXA.', 'B', '$',
      ['Online or from electronics shops'], 'bodycomp'),
    L('lightbox', 'devices', 'Light therapy box (10,000 lux)', 'Bright morning light for winter low mood and for shifting your body clock.', 'B', '$',
      ['Online or pharmacies'], 'sleep', 'Ask a doctor first if you have bipolar disorder or an eye condition.'),
    L('oxi', 'devices', 'Pulse oximeter', 'Your oxygen level at home when you’re ill.', 'B', '$',
      ['Pharmacies'], 'lungs', 'Readings can be less accurate on darker skin. Trust symptoms like breathlessness over the number.'),
    L('mk', 'devices', 'Merakinetics machines', 'APS Machine, ISO Flow and Dumbbell Hangers send every rep, force and range of motion to Myo.', 'own', 'Preorder',
      ['Preorder from Merakinetics'], 'machines', null, ['Merakinetics website', 'https://merakinetics-inc.github.io/MERAKINETICS/']),
    L('coach', 'people', 'Myo-certified coach', 'Coaches who have passed Myo Academy can read your plan and adjust it with you.', null, null,
      ['Certified coaches will be listed here once the first cohort finishes'], 'care'),
    L('rd', 'people', 'Registered dietitian', 'Food plans for weight, gut problems, diabetes, sport or eating difficulties. Look for RD or RDN after the name.', null, null,
      ['Find one by location and speciality'], 'fuel', null, ['Find a nutrition expert (eatright.org)', 'https://www.eatright.org/find-a-nutrition-expert']),
    L('therapist', 'people', 'Licensed therapist', 'CBT and similar talking therapies for anxiety, low mood, stress and habits. Look for a licence: psychologist (PhD or PsyD), LCSW, LPC or LMFT.', null, null,
      ['Search by state and speciality'], 'mind', null, ['Psychologist locator (APA)', 'https://locator.apa.org/']),
    L('treat', 'people', 'Substance use treatment', 'Counselling and, for alcohol or opioids, medicines prescribed by doctors that make recovery more likely.', null, null,
      ['SAMHSA helpline 1-800-662-4357, free and confidential', 'Search licensed providers near you'], 'neuro', null, ['findtreatment.gov', 'https://findtreatment.gov']),
    L('pt', 'people', 'Physical therapist', 'Pain, injuries, surgery recovery and movement problems. Look for DPT after the name.', null, null,
      ['Search by location'], 'pt', null, ['Find a PT (ChoosePT)', 'https://www.choosept.com/find-a-pt']),
    L('sleepdoc', 'people', 'Sleep specialist', 'Insomnia that lasts, snoring with tiredness, or a body clock that won’t shift.', null, null,
      ['Accredited sleep centres'], 'sleep', null, ['Find a sleep centre (AASM)', 'https://sleepeducation.org/sleep-center/']),
    L('doctor', 'people', 'Primary care doctor', 'Brings your labs, scans and prescriptions together. Myo’s visit sheet helps you make the most of the visit.', null, null,
      ['Your insurer’s directory, or a direct primary care or concierge practice'], 'care'),
    L('onlinerx', 'people', 'Online clinic or pharmacy: how to check one', 'If you and a licensed prescriber decide on a medicine, you may use an online clinic or pharmacy. Myo doesn’t sell medicines, recommend one or take a fee. It helps you check who you’re dealing with.', null, null,
      ['It asks for a prescription from your doctor, or a licensed clinician reviews you properly first', 'The pharmacy is licensed where you live: look it up with your state board of pharmacy', 'It gives a physical address and phone number in the US, and a licensed pharmacist can answer questions'], 'meds', 'Leave any site that skips the prescription, or sells medicines, peptides or SARMs “for research”: what’s in them isn’t checked for people.', ['Check an online pharmacy (FDA BeSafeRx)', 'https://www.fda.gov/drugs/buying-using-medicine-safely/besaferx-your-source-online-pharmacy-information'])
  ];
  const byId = Object.fromEntries(LIST.map((x) => [x.id, x]));

  /* ── matching ── */
  const mk = (s, id) => (s.markers || []).find((m) => m.id === id && m.value != null && m.value !== '');
  function medsCount(s) { return ((s.record && s.record.hist && s.record.hist.meds) || []).length; }
  function matches(s) {
    const out = [], add = (id, why, kind) => { if (!out.some((x) => x.id === id)) out.push({ id, why, kind: kind || 'list' }); };
    const age = s.labsDate ? Math.round((Date.now() - Date.parse(s.labsDate + 'T12:00:00')) / 864e5) : null, every = s.retestDays || 90;
    if (age == null) add('panel', 'Myo has no lab results for you yet. One panel fills most of your Health record.');
    else if (age > every) add('panel', `Your last labs were ${age} days ago; you retest every ${every} days.`);
    if (!mk(s, 'apob') || !mk(s, 'lpa')) add('apob', `Your record has no ${!mk(s, 'apob') && !mk(s, 'lpa') ? 'ApoB or Lp(a)' : !mk(s, 'apob') ? 'ApoB' : 'Lp(a)'} result.`);
    const S = (OS.stack && OS.stack.SUPPS) || [];
    S.filter((x) => x.lab && x.lab[1] === 'lt').forEach((x) => { const m = mk(s, x.lab[0]); if (m && +m.value < x.lab[2]) add('s:' + x.id, `Your ${m.name} is ${m.value}${m.unit === '%' ? '%' : m.unit ? ' ' + m.unit : ''}, under ${x.lab[2]}. Retest in about 3 months.`, 'supp'); });
    const T = s.training || {}, per = (T.program && T.program.perWeek) || 0;
    if ((T.log || []).length && per) add('s:creatine', `You train about ${per} times a week. Creatine is the best-supported strength supplement.`, 'supp');
    const W = s.wearables || {};
    if (!Object.values(W).some(Boolean)) add('ring', 'No wearable is connected, so Myo can’t see your sleep or recovery.');
    if (!((s.record && s.record.vitals) || []).some((v) => v && v.sbp)) add('bp', 'There are no blood pressure readings in your record.');
    const yrs = s.profile && +s.profile.age;
    if (yrs >= 40) { add('cac', `At ${yrs}, a calcium score can help you and your doctor decide on heart prevention.`); add('vo2', `At ${yrs}, aerobic fitness is one of the strongest levers on a long life.`); }
    if (s.profile && ['cut', 'recomp'].includes(s.profile.goal)) add('dexa', 'Your goal is to change body composition. A DEXA gives a true starting point.');
    try { const M = OS.mind && OS.mind.latest(); if (M && M.status !== 'good') add('therapist', `Your latest ${M.label} was ${M.band.toLowerCase()}.`); } catch { /* no Mind */ }
    try { const st = OS.neuro && OS.neuro.read(), U = (st && st.urges) || [], w = U.filter((u) => Date.parse(u.at) >= Date.now() - 7 * 864e5); if (w.length >= 4 && w.filter((u) => u.acted).length / w.length >= 0.5) add('treat', 'You acted on most of the urges you logged this week.'); } catch { /* no Brain chemistry */ }
    return out;
  }

  /* ── cards ── */
  const saved = () => read().saved || {};
  function card(x, why) {
    const g = x.grade && GRADE[x.grade], sv = !!saved()[x.id];
    return `<article class="card mk-card">
      <div class="card-h"><h3>${esc(x.name)}</h3><button class="btn ghost sm" data-act="mk-save" data-id="${x.id}" aria-pressed="${sv}">${sv ? 'Saved' : 'Save'}</button></div>
      ${why ? `<p class="mk-why">${icon('target', 14)} ${esc(why)}</p>` : ''}
      <p class="small">${esc(x.what)}</p>
      <div class="row">${g ? pill(g[0], x.grade === 'own' ? g[1] : `${x.grade} · ${g[1]}`) : ''}${x.price ? `<span class="pill pill-muted">${esc(PRICE[x.price] || x.price)}</span>` : ''}</div>
      <details class="mk-get"><summary>How to get it</summary><ul>${x.get.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
        ${x.caution ? `<p class="small mk-caution">${esc(x.caution)}</p>` : ''}
        <div class="row">${x.link ? `<a class="btn ghost sm" href="${esc(x.link[1])}" target="_blank" rel="noopener">${esc(x.link[0])}</a>` : ''}${x.route && OS.views[x.route] ? `<a class="btn ghost sm" href="#${x.route}">Open ${esc(OS.views[x.route].title)}</a>` : ''}</div></details></article>`;
  }
  function suppCard(x, why) {
    const g = GRADE[x.grade] || GRADE.C, sv = !!saved()['s:' + x.id];
    return `<article class="card mk-card">
      <div class="card-h"><h3>${esc(x.name)}</h3><button class="btn ghost sm" data-act="mk-save" data-id="s:${x.id}" aria-pressed="${sv}">${sv ? 'Saved' : 'Save'}</button></div>
      ${why ? `<p class="mk-why">${icon('target', 14)} ${esc(why)}</p>` : ''}
      <p class="small">${esc(x.does)}</p>
      <div class="row">${pill(g[0], `${x.grade} · ${g[1]}`)}<span class="pill pill-muted">Under $100</span></div>
      <details class="mk-get"><summary>How to get it</summary><ul><li>Choose a product certified by NSF Certified for Sport, Informed Sport or USP Verified: independent labs check what’s in it.</li><li>Dose and timing are on the Stack page.</li></ul>
        ${x.id === 'iron' ? '<p class="small mk-caution">Only take iron if a blood test shows you’re low. Too much iron is harmful.</p>' : ''}
        <div class="row"><a class="btn ghost sm" href="#enhance">Open Stack</a></div></details></article>`;
  }
  const medsNote = (s) => { const n = medsCount(s); return `<div class="banner mk-meds">${n ? `<strong>You have ${n} medicine${n > 1 ? 's' : ''} in your Health record.</strong> ` : ''}Ask a pharmacist before starting any supplement: some change how medicines work. Myo doesn’t check interactions or suggest medicines.</div>`; };

  function you(s) {
    const M = matches(s), sv = Object.keys(saved()), S = (OS.stack && OS.stack.SUPPS) || [];
    const show = (m) => m.kind === 'supp' ? (() => { const x = S.find((y) => 's:' + y.id === m.id); return x ? suppCard(x, m.why) : ''; })() : byId[m.id] ? card(byId[m.id], m.why) : '';
    const savedCards = sv.map((id) => id.startsWith('s:') ? (() => { const x = S.find((y) => 's:' + y.id === id); return x ? suppCard(x) : ''; })() : byId[id] ? card(byId[id]) : '').join('');
    return `${M.length ? `<h2 class="mk-h">Picked for you <span class="muted small">${M.length} from your data</span></h2><div class="mk-grid">${M.map(show).join('')}</div>` : '<section class="card"><p class="small">Nothing stands out from your data right now. Browse the shelves, or add labs and a wearable so Myo can match more.</p></section>'}
      ${M.some((m) => m.kind === 'supp') ? medsNote(s) : ''}
      <h2 class="mk-h">Saved <span class="muted small">${sv.length ? `${sv.length} on this device` : 'nothing yet'}</span></h2>
      ${sv.length ? `<div class="mk-grid">${savedCards}</div>` : '<p class="small muted">Tap Save on anything you want to come back to.</p>'}`;
  }
  const shelf = (name) => () => `<div class="mk-grid">${LIST.filter((x) => x.shelf === name).map((x) => card(x)).join('')}</div>`;
  function supps(s) {
    const S = ((OS.stack && OS.stack.SUPPS) || []).filter((x) => ['A', 'B'].includes(x.grade));
    return `${medsNote(s)}<div class="mk-grid">${S.map((x) => suppCard(x)).join('')}</div>
      <p class="fine">Only supplements with strong or good evidence are listed. The rest, and what each grade means, are on the Stack page.</p>`;
  }
  function sell() {
    const body = encodeURIComponent('Company:\nWebsite:\nWhat you would list:\nEvidence or third-party testing:\nPrices and shipping regions:\n');
    return `<div class="grid g-2"><section class="card"><div class="card-h"><h2>Listing standards</h2></div>
        <ul class="nr-list">
          <li>Every listing shows its evidence grade, set by Myo, not the seller.</li>
          <li>Supplements must be third-party tested (NSF Certified for Sport, Informed Sport or USP Verified).</li>
          <li>Devices must say what they measure and how accurate they are. Blood pressure cuffs must be on the validated device list.</li>
          <li>Tests must be run by a CLIA-certified lab (US) with results a member can upload to Myo.</li>
          <li>People must hold a current licence or certificate, which Myo checks.</li>
          <li>Clear prices, shipping and refund terms. HSA or FSA eligibility only where it’s true.</li>
          <li>Any referral fee is shown on the listing. No paid placement: matches come from the member’s data and the evidence.</li>
          <li>Sellers never receive a member’s data. A member chooses what to share with each order.</li></ul></section>
      <section class="card"><div class="card-h"><h2>Never sold or advertised on Myo</h2></div>
        <ul class="nr-list"><li>Prescription medicines, peptides, hormones (including testosterone and growth hormone) and SARMs</li>
          <li>Anything that claims to diagnose, treat, cure or prevent a disease</li>
          <li>Food-sensitivity (IgG) tests, and “toxin” panels without a known exposure</li>
          <li>IV drips and “detox” products</li>
          <li>Anything that stimulates the brain or body</li></ul>
        <p class="fine">Myo never starts, stops or doses medicines, so it doesn’t sell them either.</p>
        <div class="card-h"><h2>Apply</h2></div>
        <p class="small">Myo reviews every seller and every listing by hand. Tell us what you’d list and how it’s tested.</p>
        <a class="btn sm" href="mailto:${CONTACT}?subject=${encodeURIComponent('Sell on Myo')}&body=${body}">Email us to apply</a></section></div>`;
  }

  OS.register('market', {
    title: 'Marketplace', icon: 'bag',
    render(s) {
      const body = { you, tests: shelf('tests'), supps, devices: shelf('devices'), people: shelf('people'), sell }[K.tab](s);
      return `${OS.ui.head('Tests · supplements · devices · people', 'Marketplace', 'What’s worth buying for your health, matched to your data and graded by evidence, with honest ways to get it.')}
        <div class="banner mk-honest"><strong>Myo guides you and points you to marketplaces. It never sells medicines or drugs.</strong> Nothing is sold here yet: each listing says what to look for and how to get it today. Partner offers will appear here only after they pass Myo’s review. Nothing is paid placement.</div>
        <div class="seg kt-tabs" role="tablist" aria-label="Marketplace">${TABS.map(([k, l]) => `<button role="tab" aria-selected="${K.tab === k}" data-act="mk-tab" data-t="${k}">${l}</button>`).join('')}</div>
        ${body}`;
    }
  });
  OS.act('mk-tab', (el) => { K.tab = el.dataset.t; OS.render(); });
  OS.act('mk-save', (el) => {
    const d = read(), S = d.saved || {}, id = el.dataset.id;
    if (S[id]) delete S[id]; else S[id] = dayKey();
    d.saved = S; write(d); OS.render(); OS.toast(S[id] ? 'Saved on this device' : 'Removed');
  });
  OS.market = {
    read, LIST, matches,
    status(s) { try { const n = matches(s).length; return n ? [`${n} picked for you`, 'good'] : ['Tests, devices, people', 'muted']; } catch { return null; } }
  };
})();
