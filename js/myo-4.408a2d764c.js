/* Myo page scripts, bundle 4: 18 files of js/ joined in index.html order by tools/bundle-scripts.mjs. Each runs in its own try block, as if loaded by its own script tag. */
(self.__myoParts = self.__myoParts || {})[4] = [[4,"market.js"],[200,"compass.js"],[881,"secretary.js"],[1642,"unload.js"],[1766,"bodyscan.js"],[2560,"bodycheck.js"],[3172,"neuromotor.js"],[4147,"symmetry.js"],[4735,"doctor.js"],[5180,"practice.js"],[5941,"beta.js"],[6099,"brainrec.js"],[6803,"moveanat.js"],[7280,"mindset.js"],[7624,"ephem.js"],[7748,"design.js"],[7942,"afterdeath.js"],[8092,"facility.js"]];
try {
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
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — GOALS AND DECISIONS: a life compass built from everything Myo knows ═══
   Compass · all 16 parts of life with what Myo sees in each (from Whole you and every page behind it), where a goal
             would help most, whether today is a good day for big decisions (sleep, HRV, stress, mood, alcohol and,
             where the page exists, brain-chemistry strain), goals at a glance, today's plan and a note from future you.
   Goals   · goals in any part of life, set with WOOP (wish, outcome, obstacle, plan: mental contrasting with
             implementation intentions), a motive check (self-concordance), approach wording, a measure Myo reads by
             itself (Optimize's measures) or a number you update, weekly actions, goal-gradient progress and a habit clock.
   Week    · places every weekly action in the next seven days: the free time you set, your energy curve (chronotype
             from the Health record or your sleep times), readiness from HRV and sleep, spacing, balance across life,
             and the hours Brain chemistry flags for urges. The search is simulated quantum annealing (path-integral
             Monte Carlo): a classical algorithm that imitates how a quantum annealer searches, run on this device next
             to classical simulated annealing and a greedy pass; Myo keeps the best plan any of them finds. No quantum
             computer is involved, and nothing about your brain or your goals is quantum.
   Decide  · options against criteria from your own values, weighted scores, a robustness check over 5,000 plausible
             weightings, the smallest change that flips the answer, bias checks, 10/10/10, a pre-mortem and a body-state
             check, then a decision journal whose confidence is scored when you record how it went (Brier score).
   Privacy: everything here stays on this device (localStorage "myo-compass"): never synced, never sent to Myo AI.
   It is in "Download my data" and removed by "Delete my data". Myo gives no financial, legal or medical advice. */
(function () {
  'use strict';
  const { esc, icon, pill, dayKey, addDays, clamp, uid } = OS;
  const KEY = 'myo-compass';
  const read = () => { try { const d = JSON.parse(localStorage.getItem(KEY) || '{}'); return d && typeof d === 'object' ? d : {}; } catch { return {}; } };
  const write = (d) => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* private mode: lasts for this visit */ } };
  const save = (fn) => { const d = read(); fn(d); write(d); };
  const num = (v) => (v == null || v === '' ? null : Number.isFinite(+v) ? +v : null);
  const r1 = (v) => Math.round(v * 10) / 10;
  const TABS = [['compass', 'Compass'], ['goals', 'Goals'], ['week', 'Plan my week'], ['decide', 'Decide'], ['how', 'How it works']];
  const C = { tab: 'compass', area: null, draft: null, busy: false };

  const VALUES = ['Health', 'Family', 'Freedom', 'Being present', 'Strength', 'A clear mind', 'Faith', 'Money', 'Self-respect', 'Adventure', 'A craft or skill', 'Helping others'];
  const MOTIVE = [['enjoy', 'I enjoy it or find it interesting', true], ['value', 'It matters to me and fits my values', true], ['guilt', 'I’d feel guilty or anxious if I didn’t', false], ['others', 'Someone else wants it, or there’s a reward', false]];
  const PRIO = { high: ['Top priority', 1.6], mid: ['Normal', 1], low: ['When there’s room', 0.6] };
  const EN = { high: ['Hard: needs focus or effort', 0.75], med: ['Medium effort', 0.5], low: ['Easy', 0.25] };
  // [key, name, from hour, to hour, default start time]
  const PARTS = [['m', 'Morning', 6, 12, '07:30'], ['md', 'Midday', 12, 14, '12:30'], ['a', 'Afternoon', 14, 18, '15:30'], ['e', 'Evening', 18, 22, '19:00']];
  const AVAIL = { wd: [30, 15, 0, 45], we: [60, 30, 45, 45] };
  const CURVE = { lark: [0.9, 0.75, 0.6, 0.4], mid: [0.75, 0.7, 0.72, 0.55], owl: [0.5, 0.65, 0.8, 0.8] };
  const CHRONO = { lark: 'Morning type', mid: 'In between', owl: 'Evening type' };
  const AVOID = /^\s*(stop|quit|no|not|never|don[’']?t|avoid)\b/i;

  // example goals per part of life: [title, measure kind, key or unit, target, actions [name, minutes, times a week, effort, best time]]
  const EX = {
    sleep: [['Sleep 7.5 hours on most nights', 'myo', 'sleepH', 7.5, [['Lights out on time', 5, 5, 'low', 'e'], ['Daylight walk after waking', 15, 5, 'low', 'm']]]],
    move: [['Walk 8,000 steps a day', 'myo', 'steps', 8000, [['Brisk 20-minute walk', 20, 5, 'med', 'any']]], ['Train three times a week', 'myo', 'sessions', 3, [['Strength session', 50, 3, 'high', 'any']]]],
    food: [['Eat 120 g of protein a day', 'myo', 'protein', 120, [['Cook a protein-first dinner', 40, 3, 'med', 'e']]]],
    mind: [['Lift my mood to 4 out of 5', 'myo', 'mood', 4, [['Ten minutes of journaling', 10, 4, 'low', 'e'], ['Walk outside at lunch', 20, 3, 'low', 'md']]]],
    people: [['An unhurried catch-up every week', 'acts', null, null, [['Call or see a friend', 45, 1, 'low', 'e']]]],
    purpose: [['Volunteer twice a month', 'acts', null, null, [['Volunteer shift', 120, 1, 'med', 'any']]]],
    work: [['Finish a course in my field', 'own', 'lessons', 12, [['Study block, phone away', 45, 3, 'high', 'any']]]],
    money: [['Build a $2,000 emergency fund', 'own', '$', 2000, [['Weekly money check-in', 20, 1, 'med', 'any']]]],
    home: [['A calm, clear bedroom', 'acts', null, null, [['Clear one area', 30, 2, 'med', 'any']]]],
    subst: [['Two alcohol-free days every week', 'acts', null, null, [['Plan an alcohol-free evening', 5, 2, 'low', 'e']]]],
    sex: [['Book my next sexual health check', 'acts', null, null, [['Book the appointment', 10, 1, 'low', 'any']]]],
    family: [['Write down our family health history', 'acts', null, null, [['Ask one relative about family health', 30, 1, 'low', 'e']]]],
    play: [['Two hours in nature every week', 'acts', null, null, [['Walk somewhere green', 60, 2, 'low', 'any']]]],
    safety: [['Set up my medical ID and emergency contacts', 'acts', null, null, [['Fill in my medical ID', 15, 1, 'low', 'any']]]],
    prevent: [['Get my check-up and due screenings booked', 'acts', null, null, [['Book one appointment', 15, 1, 'low', 'any']]]],
    ahead: [['Lower my Myo age by one year', 'myo', 'myoAge', null, [['Zone 2 cardio', 40, 2, 'med', 'any']]]]
  };

  /* ── what Myo already knows ── */
  const LIFE = () => (OS.whole && OS.whole.LIFE) || [];
  const AREA = () => Object.fromEntries(LIFE().map(([k, n]) => [k, n]));
  const KPI = () => (OS.optimize && OS.optimize.KPI) || {};
  function kpiNow(s, key) { const K = KPI()[key]; if (!K) return null; try { const v = K[2](s); return v == null || !Number.isFinite(+v) ? null : r1(+v); } catch { return null; } }
  const goalsOf = (d) => (d.goals || []).filter((g) => !g.done);
  const lastDays = (n) => Array.from({ length: n }, (_, i) => dayKey(addDays(new Date(), -i)));
  const doneWeek = (g) => lastDays(7).reduce((t, k) => t + ((g.log || {})[k] || []).length, 0);
  const planned = (g) => (g.acts || []).reduce((t, a) => t + (a.per || 0), 0);
  const unitOf = (g) => (g.m && g.m.kind === 'myo' ? (KPI()[g.m.key] || [])[1] || '' : (g.m && g.m.unit) || '');
  const fmtV = (v, u) => (v == null ? '–' : u === '$' ? `$${Number(v).toLocaleString()}` : u === '%' ? `${v}%` : `${Number(v).toLocaleString()}${u ? ` ${u}` : ''}`);
  // measures where lower is better; weight follows the target you set
  const LOWER = new Set(['bf', 'waist', 'rhr', 'apob', 'a1c', 'crp', 'sbp', 'stress', 'alcohol', 'myoAge']);
  const dirOf = (m) => (m.kind === 'myo' ? (LOWER.has(m.key) ? 'down' : m.key === 'weight' && num(m.start) != null && num(m.target) != null && m.target < m.start ? 'down' : 'up') : num(m.start) != null && num(m.target) != null && m.target < m.start ? 'down' : 'up');
  function prog(s, g) {
    const m = g.m || {};
    if (m.kind === 'myo' || m.kind === 'own') {
      const now = m.kind === 'myo' ? kpiNow(s, m.key) : num(m.now), a = num(m.start), b = num(m.target);
      if (now == null || b == null) return { now, pct: null };
      const up = (m.dir || dirOf(m)) === 'up', met = up ? now >= b : now <= b;
      // already at the target when the goal was set: the goal is to keep it there
      if (a == null || (up ? a >= b : a <= b)) return { now, met, keep: true, pct: met ? 1 : clamp(up ? now / b : b / now, 0, 1) };
      return { now, met, pct: clamp((now - a) / (b - a), 0, 1) };
    }
    const p = planned(g), n = doneWeek(g);
    return { now: n, pct: p ? clamp(n / p, 0, 1) : null, weekly: true };
  }
  // goal gradient: early on, count what's done; past halfway, count what's left (Koo and Fishbach 2008)
  const gradient = (p) => { if (p.pct == null) return ''; if (p.keep) return p.met ? 'On target: keep it there.' : 'Off target right now.'; const x = Math.round(p.pct * 100); return x >= 100 ? (p.weekly ? 'Every action done this week.' : 'Target reached.') : x === 0 ? 'Just starting.' : x < 50 ? `${x}% done already.` : `Only ${100 - x}% to go.`; };
  const habitDays = (g) => Object.keys(g.log || {}).filter((k) => (g.log[k] || []).length).length;
  const milestone = (a, b) => { if (a == null || b == null || b <= a) return null; const m = [1, 0.75, 0.5, 0.25].find((x) => a < x && b >= x); return m === 1 ? 'All the way there. Well done.' : m ? `Milestone: ${m * 100}% of the way.` : null; };

  const toMin = (hhmm) => { const m = /^(\d{1,2}):(\d{2})$/.exec(hhmm || ''); if (!m) return null; const t = +m[1] * 60 + +m[2]; return t < 720 ? t + 1440 : t; };
  function chrono(s) {
    const I = (s.record && s.record.intr) || {};
    if (CURVE[I.chrono]) return { k: I.chrono, src: 'your Health record' };
    const M = ((s.sleep && s.sleep.diary) || []).slice(-14).map((n) => { const b = toMin(n.bed), w = toMin(n.wake); return b != null && w != null && w > b ? (b + w) / 2 : null; }).filter((x) => x != null);
    if (M.length >= 3) { const m = M.reduce((a, b) => a + b, 0) / M.length; return { k: m < 1620 ? 'lark' : m > 1710 ? 'owl' : 'mid', src: `the middle of your sleep (about ${String(Math.floor((m % 1440) / 60)).padStart(2, '0')}:${String(Math.round(m % 60)).padStart(2, '0')})` }; }
    return { k: 'mid', src: 'a default until you add sleep times or set it in your Health record' };
  }
  function readiness(s) {
    const V = s.vitals || {}, out = { f: 1, dip: 0, why: [] };
    if (num(V.hrv) != null && num(V.hrvBase) && V.hrv < V.hrvBase * 0.85) { out.f = 0.75; out.dip = 0.15; out.why.push(`HRV ${V.hrv} ms, below your ${V.hrvBase} ms baseline`); }
    if (num(V.sleepH) != null && V.sleepH < 6) { out.f = Math.min(out.f, 0.8); out.dip = Math.max(out.dip, 0.15); out.why.push(`${V.sleepH} h of sleep`); }
    return out;
  }
  // urge-risk hours from Brain chemistry (web only): a risky window is a good place for an easy action that serves a goal
  function riskByPart(s) {
    const R = [0, 0, 0, 0];
    if (!OS.neuro) return R;
    try {
      if (!(OS.neuro.read().targets || []).length) return R;
      OS.neuro.forecast(s).blocks.forEach((b) => { const h = b.b * 3, p = h >= 6 && h < 12 ? 0 : h >= 12 && h < 15 ? 1 : h >= 15 && h < 18 ? 2 : h >= 18 ? 3 : -1; if (p >= 0) R[p] = Math.max(R[p], b.r); });
    } catch { /* the plan never depends on another page */ }
    return R;
  }
  function stateCheck(s) {
    const V = s.vitals || {}, M = ((s.life && s.life.mood) || {})[dayKey()] || {}, F = [];
    let known = 0;
    if (num(V.sleepH) != null) { known++; if (V.sleepH < 6) F.push([`Slept ${V.sleepH} h`, 'After short sleep, people expect bigger gains and feel losses less, so risky options look better than they are.']); }
    if (num(V.hrv) != null && num(V.hrvBase)) { known++; if (V.hrv < V.hrvBase * 0.85) F.push(['HRV below your baseline', 'Your body is carrying more load than usual today.']); }
    if (num(M.stress) != null) { known++; if (M.stress >= 4) F.push(['High stress today', 'Stress shifts choices toward habit and quick relief.']); }
    if (num(M.mood) != null) { known++; if (M.mood <= 2) F.push(['Low mood today', 'Low mood makes the future look worse than it usually turns out.']); }
    try { const L = ((OS.areas && OS.areas.read().logs) || {}).substances || [], t = L.filter((e) => e.d === dayKey()).reduce((a, e) => a + (num(e.drinks) || 0), 0); if (L.length) known++; if (t > 0) F.push([`${t} drink${t > 1 ? 's' : ''} today`, 'Alcohol blunts how risk and consequences are weighed.']); } catch { /* optional */ }
    if (OS.neuro) { try { const N = OS.neuro.model(s); if (N.used) { known++; const n = N.sys.filter((x) => x.band[0] === 'warn').length; if (n >= 2) F.push([`${n} brain systems under strain (Brain chemistry model)`, 'A model, not a measurement, but it points the same way.']); } } catch { /* optional */ } }
    const h = new Date().getHours(); if (h >= 23 || h < 5) F.push(['It’s late at night', 'Big choices made late often look different in the morning.']);
    return { F, known };
  }

  /* ── the week as an optimisation problem ── */
  function problem(s, d) {
    const av = d.avail || AVAIL, ch = chrono(s), cv = CURVE[ch.k], R = readiness(s), now = new Date(), H = now.getHours() + now.getMinutes() / 60, risk = riskByPart(s);
    const slots = [];
    for (let day = 0; day < 7; day++) {
      const dt = addDays(now, day), we = [0, 6].includes(dt.getDay());
      PARTS.forEach(([, , h0, h1], p) => {
        let cap = Math.max(0, +((we ? av.we : av.wd)[p]) || 0), en = cv[p];
        if (day === 0) { cap = H >= h1 ? 0 : H > h0 ? Math.floor((cap * (h1 - H)) / (h1 - h0) / 5) * 5 : cap; cap = Math.floor((cap * R.f) / 5) * 5; en = Math.max(0.1, en - R.dip); }
        slots.push({ day, p, d: dayKey(dt), cap, en, risk: risk[p] });
      });
    }
    const acts = [], areas = [], items = [];
    goalsOf(d).forEach((g) => (g.acts || []).forEach((a) => {
      const ai = acts.push({ g, a }) - 1; let ar = areas.indexOf(g.area); if (ar < 0) ar = areas.push(g.area) - 1;
      for (let i = 0; i < clamp(+a.per || 0, 0, 14); i++) items.push({ ai, ar, mins: clamp(+a.mins || 15, 5, 240), need: (EN[a.en] || EN.med)[1], when: PARTS.findIndex((x) => x[0] === a.when), w: (PRIO[g.prio] || PRIO.mid)[1] });
    }));
    items.splice(60);
    items.forEach((it) => { it.miss = 10 * it.w * (1 + it.mins / 60); });
    return { slots, items, acts, areas, ch, R, risk, sig: `${items.map((x) => `${acts[x.ai].a.id}:${x.mins}:${x.need}:${x.when}`).join(',')}|${JSON.stringify(av)}` };
  }
  // the plan's cost: lower is better. Missing an action costs most; then overfull time, effort at a low-energy time,
  // the wrong time of day, the same action twice in a day, one part of life crowding a day, and very long days.
  function energy(x, P) {
    const { items, slots } = P, K = slots.length, used = new Float64Array(K), dayMin = new Float64Array(7), ad = new Int16Array(P.acts.length * 7), rd = new Int16Array(Math.max(1, P.areas.length) * 7), rk = new Uint8Array(K);
    let E = 0;
    for (let i = 0; i < items.length; i++) {
      const it = items[i], k = x[i];
      if (k >= K) { E += it.miss; continue; }
      const sl = slots[k];
      used[k] += it.mins; dayMin[sl.day] += it.mins;
      if (sl.en < it.need) E += (it.need - sl.en) * 12;
      if (it.when >= 0 && it.when !== sl.p) E += 2;
      if (sl.risk >= 1 && it.need < 0.7 && !rk[k]) { rk[k] = 1; E -= Math.min(sl.risk, 2); }
      if (++ad[it.ai * 7 + sl.day] > 1) E += 8;
      if (++rd[it.ar * 7 + sl.day] > 2) E += 2;
    }
    for (let k = 0; k < K; k++) { const o = used[k] - slots[k].cap; if (o > 0) E += o * 0.6; }
    for (let d = 0; d < 7; d++) if (dayMin[d] > 120) E += (dayMin[d] - 120) * 0.05;
    return E;
  }
  const rng = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  // Simulated quantum annealing (path-integral Monte Carlo): R copies ("Trotter slices") of the week, each coupled to
  // its neighbours by J, which grows as the transverse field G falls. Early on the copies explore almost freely, as
  // if tunnelling between arrangements; by the end they are forced to agree on one plan.
  const SQ = { R: 8, S: 120, T: 0.05, G0: 3, G1: 0.01 };
  function sqa(P, rnd) {
    const N = P.items.length, K = P.slots.length + 1, { R, S, T } = SQ;
    const X = Array.from({ length: R }, () => Int16Array.from({ length: N }, () => Math.floor(rnd() * K)));
    const E = X.map((x) => energy(x, P));
    let best = Math.min(...E), bx = Int16Array.from(X[E.indexOf(best)]);
    const hist = [];
    for (let sw = 0; sw < S; sw++) {
      const G = SQ.G0 * Math.pow(SQ.G1 / SQ.G0, sw / (S - 1)), J = -((R * T) / 2) * Math.log(Math.tanh(G / (R * T)));
      for (let k = 0; k < R; k++) {
        const x = X[k], up = X[(k + 1) % R], dn = X[(k + R - 1) % R];
        for (let n = 0; n < N; n++) {
          const i = Math.floor(rnd() * N), o = x[i];
          let v = Math.floor(rnd() * (K - 1)); if (v >= o) v++;
          const dc = 2 * J * ((v !== up[i]) + (v !== dn[i]) - (o !== up[i]) - (o !== dn[i]));
          x[i] = v;
          const e = energy(x, P), dH = (e - E[k]) / R + dc;
          if (dH <= 0 || rnd() < Math.exp(-dH / T)) { E[k] = e; if (e < best) { best = e; bx = Int16Array.from(x); } } else x[i] = o;
        }
      }
      // global moves: the same change in every copy at once, so the search can still move once the copies agree
      for (let n = 0; n < N; n++) {
        const i = Math.floor(rnd() * N), v = Math.floor(rnd() * K), o = X.map((x) => x[i]);
        let dc = 0; for (let k = 0; k < R; k++) dc += 2 * J * ((o[k] !== o[(k + 1) % R]) ? -1 : 0);
        const e2 = X.map((x) => { x[i] = v; return energy(x, P); }), dH = e2.reduce((t, e, k) => t + (e - E[k]), 0) / R + dc;
        if (dH <= 0 || rnd() < Math.exp(-dH / T)) { e2.forEach((e, k) => { E[k] = e; if (e < best) { best = e; bx = Int16Array.from(X[k]); } }); } else X.forEach((x, k) => { x[i] = o[k]; });
      }
      hist.push(best);
    }
    return { E: best, x: bx, hist };
  }
  // classical simulated annealing, given the same number of plan evaluations
  function sa(P, rnd) {
    const N = P.items.length, K = P.slots.length + 1, x = Int16Array.from({ length: N }, () => Math.floor(rnd() * K));
    let e = energy(x, P), best = e, bx = Int16Array.from(x);
    const hist = [];
    for (let sw = 0; sw < SQ.S; sw++) {
      const T = 20 * Math.pow(0.05 / 20, sw / (SQ.S - 1));
      for (let n = 0; n < 2 * N * SQ.R; n++) {
        const i = Math.floor(rnd() * N), o = x[i];
        let v = Math.floor(rnd() * (K - 1)); if (v >= o) v++;
        x[i] = v;
        const e2 = energy(x, P);
        if (e2 <= e || rnd() < Math.exp((e - e2) / T)) { e = e2; if (e < best) { best = e; bx = Int16Array.from(x); } } else x[i] = o;
      }
      hist.push(best);
    }
    return { E: best, x: bx, hist };
  }
  // greedy: most valuable actions first, each into the slot that costs least right now
  function greedy(P) {
    const N = P.items.length, K = P.slots.length, x = new Int16Array(N).fill(K), order = [...Array(N).keys()].sort((a, b) => P.items[b].miss - P.items[a].miss);
    let e = energy(x, P);
    order.forEach((i) => { let bk = K, be = e; for (let k = 0; k < K; k++) { x[i] = k; const e2 = energy(x, P); if (e2 < be) { be = e2; bk = k; } } x[i] = bk; e = be; });
    return { E: e, x };
  }
  const thin = (h) => h.filter((_, i) => i % 4 === 3 || i === h.length - 1);
  const qual = (E, empty) => clamp(Math.round(100 * (1 - E / empty)), 0, 100);
  function makePlan(s, d, seed) {
    const P = problem(s, d);
    if (!P.items.length) return null;
    const empty = energy(new Int16Array(P.items.length).fill(P.slots.length), P), t0 = performance.now();
    const q = sqa(P, rng(seed)), c = sa(P, rng(seed + 7919)), g = greedy(P);
    const ms = Math.round(performance.now() - t0), win = [['sqa', q], ['sa', c], ['greedy', g]].sort((a, b) => a[1].E - b[1].E)[0];
    return { at: new Date().toISOString(), start: dayKey(), seed, sig: P.sig, ms, n: P.items.length, x: Array.from(win[1].x), win: win[0], Q: { sqa: qual(q.E, empty), sa: qual(c.E, empty), greedy: qual(g.E, empty) }, hist: { sqa: thin(q.hist).map((e) => qual(e, empty)), sa: thin(c.hist).map((e) => qual(e, empty)) } };
  }

  /* ── Compass ── */
  function compass(s, sc) {
    const d = read(), G = goalsOf(d), S = OS.whole ? OS.whole.summary(s, sc) : null, st = stateCheck(s), by = {};
    G.forEach((g) => { by[g.area] = (by[g.area] || 0) + 1; });
    const L = S ? S.l : [], rated = L.filter((x) => x.rate != null);
    const focus = (rated.length ? rated.filter((x) => !by[x.k]).sort((a, b) => a.rate - b.rate) : L.filter((x) => x.st === 'none' && !by[x.k])).slice(0, 3);
    const opt = OS.optimize ? OS.optimize.status(s) : null, T = todayItems(s, d);
    return `<div class="banner cp-intro"><strong>One compass for your whole life.</strong> Myo reads what you already track across its pages (sleep, training, food, mood, labs, money and work, people, substances and more) to show where you stand, where a goal would help, and whether today is a good day for a big choice. What you write here stays on this device.</div>
      <div class="grid g-2"><section class="card"><div class="card-h"><h2>Big decisions today?</h2><span class="muted small">From your body and mind today</span></div>${stateCard(st)}</section>
      <section class="card"><div class="card-h"><h2>Where a goal would help most</h2><span class="muted small">${rated.length ? 'From your life ratings' : 'Parts of life with no data yet'}</span></div>
        ${focus.length ? `<ul class="nr-list">${focus.map((x) => `<li><b>${esc(x.n)}</b>${x.rate != null ? `<span class="small">rated ${x.rate} of 10</span>` : ''}<button class="btn ghost sm" data-act="cp-set" data-k="${esc(x.k)}">Set a goal</button></li>`).join('')}</ul>` : '<p class="small">Every part of life you rated low already has a goal.</p>'}
        ${rated.length ? '' : '<p class="fine"><a href="#whole">Rate your parts of life</a> on Whole you and Myo will point to the ones that need it most.</p>'}
        ${opt ? `<p class="small">Body goals: <a href="#optimize">${esc(opt[0])}</a> on Optimize, Myo’s 12-week health process.</p>` : ''}</section></div>
      <div class="grid g-2"><section class="card"><div class="card-h"><h2>Your goals</h2><button class="btn ghost sm" data-act="cp-tab" data-t="goals">${icon('plus', 14)} New goal</button></div>
        ${G.length ? `<ul class="cp-mini">${G.map((g) => { const p = prog(s, g); return `<li><span>${esc(g.title)}</span><span class="cp-bar" role="img" aria-label="${p.pct == null ? 'no reading yet' : `${Math.round(p.pct * 100)}%`}"><i style="width:${p.pct == null ? 0 : Math.round(p.pct * 100)}%"></i></span><span class="small muted">${p.pct == null ? '–' : `${Math.round(p.pct * 100)}%`}</span></li>`; }).join('')}</ul>` : '<p class="small">No goals yet. Pick a part of life below, or start from an example on the Goals tab.</p>'}
        ${T.length ? `<h3 class="cp-sub">Today from your week plan</h3><ul class="cp-today">${T.map((t) => `<li><span class="small muted">${esc(t.part)}</span><span>${esc(t.name)} <small class="muted">${t.mins} min</small></span>${tickBtn(t.g, t.a)}</li>`).join('')}</ul>` : G.length ? '<p class="fine"><button class="linklike" data-act="cp-tab" data-t="week">Plan your week</button> to see today’s actions here.</p>' : ''}</section>
      <section class="card"><div class="card-h"><h2>A note from future you</h2><span class="muted small">Five years from now</span></div>
        <p class="small">People who feel closer to their future self make more choices that help it. Write a few lines as you, five years on: what are you glad you started?</p>
        <form data-submit="cp-future" class="stack-sm"><label class="field" for="cp-fut"><span class="sr">Note from future you</span><textarea id="cp-fut" name="t" rows="4" maxlength="800" placeholder="I’m glad I started…">${esc((d.future && d.future.t) || '')}</textarea></label>
          <div class="row"><button class="btn sm">Save</button>${d.future && d.future.d ? `<span class="fine">Saved ${esc(OS.fmtDate ? OS.fmtDate(d.future.d) : d.future.d)}</span>` : ''}</div></form></section></div>
      <section class="card"><div class="card-h"><h2>Myo across your life</h2><span class="muted small">${S ? `${S.lifeOn} of 16 parts of life tracked` : '16 parts of life'}</span></div>
        ${L.length ? `<ul class="cp-life">${L.map((x) => `<li><span>${x.pages[0] ? `<a href="#${x.pages[0]}">${esc(x.n)}</a>` : esc(x.n)}</span>
          <span class="cp-rate">${x.rate != null ? `<span class="cp-bar" role="img" aria-label="Rated ${x.rate} of 10"><i style="width:${x.rate * 10}%"></i></span><span class="small num">${x.rate}</span>` : '<span class="small muted">Not rated</span>'}</span>
          <span class="cp-sig small">${x.v ? esc(x.v) : `<span class="muted">${esc(x.act || 'No data yet')}</span>`}</span>
          <span class="cp-act">${by[x.k] ? `<span class="pill pill-good">${by[x.k]} goal${by[x.k] > 1 ? 's' : ''}</span>` : `<button class="btn ghost sm" data-act="cp-set" data-k="${esc(x.k)}">Set a goal</button>`}</span></li>`).join('')}</ul>` : '<p class="small muted">The Whole you page isn’t in this build.</p>'}</section>`;
  }
  function stateCard(st) {
    if (!st.known && !st.F.length) return '<p>' + pill('muted', 'Not enough data today') + '</p><p class="small">Add last night’s sleep, a Mind check-in or a wearable, and Myo can tell you whether today is a good day for a choice you can’t undo.</p>';
    if (!st.F.length) return `<p>${pill('good', 'A good day for big decisions')}</p><p class="small">Nothing Myo sees today (sleep, HRV, stress, mood, alcohol${OS.neuro ? ', brain chemistry' : ''}) argues for waiting.</p>`;
    return `<p>${pill('warn', 'Sleep on the big ones')}</p><ul class="nr-list">${st.F.map(([t, w]) => `<li><b>${esc(t)}</b><span class="small block">${esc(w)}</span></li>`).join('')}</ul>
      <p class="small">For choices you can’t easily undo, wait for a rested, calmer day if you can. Small choices you can reverse are fine.</p>`;
  }
  function tickBtn(gid, aid) {
    const g = goalsOf(read()).find((x) => x.id === gid), on = !!(g && ((g.log || {})[dayKey()] || []).includes(aid));
    return `<button class="btn ${on ? '' : 'ghost '}sm" data-act="cp-tick" data-g="${esc(gid)}" data-a="${esc(aid)}" aria-pressed="${on}">${on ? `${icon('check', 14)} Done` : 'Done today'}</button>`;
  }
  function todayItems(s, d) {
    const W = d.week; if (!W || W.start !== dayKey()) return [];
    const P = problem(s, d); if (W.sig !== P.sig || W.x.length !== P.items.length) return [];
    return W.x.map((k, i) => ({ k, it: P.items[i] })).filter(({ k }) => k < P.slots.length && P.slots[k].day === 0).sort((a, b) => a.k - b.k)
      .map(({ k, it }) => { const A = P.acts[it.ai]; return { part: PARTS[P.slots[k].p][1], name: A.a.n, mins: it.mins, g: A.g.id, a: A.a.id }; })
      .filter((t, i, arr) => arr.findIndex((y) => y.a === t.a) === i);
  }

  /* ── Goals ── */
  function goalsTab(s) {
    const d = read(), G = goalsOf(d), done = (d.goals || []).filter((g) => g.done);
    return `${G.length ? `<div class="cp-goals">${G.map((g) => goalCard(s, g)).join('')}</div>` : ''}
      ${goalForm(s)}
      ${done.length ? `<section class="card"><div class="card-h"><h2>Achieved</h2><span class="muted small">${done.length}</span></div><ul class="nr-list">${done.slice().reverse().map((g) => `<li>${pill('good', 'Done')} <b>${esc(g.title)}</b><span class="muted small">${esc(OS.fmtDate ? OS.fmtDate(g.done) : g.done)}</span></li>`).join('')}</ul></section>` : ''}`;
  }
  function goalCard(s, g) {
    const p = prog(s, g), u = unitOf(g), A = AREA(), K = KPI(), m = g.m || {};
    const days = Array.from({ length: 7 }, (_, i) => dayKey(addDays(new Date(), i - 6)));
    const left = g.due ? Math.ceil((Date.parse(`${g.due}T12:00:00`) - Date.now()) / 864e5) : null, mot = MOTIVE.find((x) => x[0] === g.mot), hd = habitDays(g);
    const measure = p.keep ? `${m.kind === 'myo' ? `${esc((K[m.key] || [m.key])[0])}: ` : ''}<b>${esc(fmtV(p.now, u))}</b> now; target ${(m.dir || dirOf(m)) === 'up' ? 'at least' : 'at most'} ${esc(fmtV(m.target, u))}, already met when you set it.`
      : m.kind === 'myo' ? `${esc((K[m.key] || [m.key])[0])}: <b>${esc(fmtV(p.now, u))}</b> now, from ${esc(fmtV(m.start, u))}, target ${esc(fmtV(m.target, u))}.`
      : m.kind === 'own' ? `<b>${esc(fmtV(p.now, u))}</b> now, from ${esc(fmtV(m.start, u))}, target ${esc(fmtV(m.target, u))}.`
      : `<b>${p.now}</b> of ${planned(g)} actions done in the last 7 days.`;
    return `<article class="card cp-goal"><div class="card-h"><div><span class="cp-area">${esc(A[g.area] || 'Life')}</span><h3>${esc(g.title)}</h3></div>${g.prio === 'high' ? pill('good', PRIO.high[0]) : ''}</div>
      ${p.pct != null ? `<div class="cp-prog" role="img" aria-label="${Math.round(p.pct * 100)}% of the way"><i style="width:${Math.round(p.pct * 100)}%"></i><span style="left:25%"></span><span style="left:50%"></span><span style="left:75%"></span></div>
        <p class="small"><b>${esc(gradient(p))}</b> ${measure}</p>` : `<p class="small">${measure}${m.kind === 'myo' && p.now == null ? ' Myo has no reading for this yet.' : ''}</p>`}
      ${left != null ? `<p class="fine">${left > 0 ? `${left} day${left > 1 ? 's' : ''} left` : left === 0 ? 'Due today' : 'Past its date: keep going, or set a new date'}.</p>` : ''}
      ${(g.acts || []).length ? `<ul class="cp-acts">${g.acts.map((a) => `<li><span><b>${esc(a.n)}</b> <span class="small muted">${a.mins} min · ${a.per}× a week</span></span>
        <span class="cp-dots" role="img" aria-label="${days.filter((k) => ((g.log || {})[k] || []).includes(a.id)).length} of the last 7 days">${days.map((k) => `<i class="${((g.log || {})[k] || []).includes(a.id) ? 'on' : ''}"></i>`).join('')}</span>${tickBtn(g.id, a.id)}</li>`).join('')}</ul>` : ''}
      ${m.kind === 'own' ? `<form data-submit="cp-own" data-g="${esc(g.id)}" class="row cp-own"><label class="sr" for="cp-own-${esc(g.id)}">New value</label><input id="cp-own-${esc(g.id)}" name="v" type="number" step="any" inputmode="decimal" placeholder="New value${u ? ` (${esc(u)})` : ''}" required><button class="btn ghost sm">Update</button></form>` : ''}
      ${AVOID.test(g.title) ? '<p class="fine">Tip: try wording it as what you’ll do instead (“walk after dinner” rather than “stop snacking at night”). Goals you move toward are easier to keep than goals you move away from.</p>' : ''}
      <details class="cp-woop"><summary>Your plan</summary><dl>
        <dt>Wish</dt><dd>${esc(g.title)}</dd>${g.out ? `<dt>Best outcome</dt><dd>${esc(g.out)}</dd>` : ''}${g.obs ? `<dt>Obstacle</dt><dd>${esc(g.obs)}</dd>` : ''}
        ${g.if && g.then ? `<dt>Plan</dt><dd>If ${esc(g.if)}, then I will ${esc(g.then)}.</dd>` : ''}${mot ? `<dt>Why</dt><dd>${esc(mot[1])}</dd>` : ''}${(g.vals || []).length ? `<dt>Values</dt><dd>${esc(g.vals.join(', '))}</dd>` : ''}</dl>
        ${mot && !mot[2] ? '<p class="fine">Goals held for guilt or for someone else are harder to keep. Is there a reason of your own in it? If so, write it into your plan.</p>' : ''}
        <p class="fine">${hd ? `${hd} day${hd > 1 ? 's' : ''} with a tick so far. ` : ''}New habits took 18 to 254 days to feel automatic in one study, 66 on average: keep going after it stops feeling new.</p></details>
      <div class="row"><button class="btn ghost sm" data-act="cp-goal-done" data-g="${esc(g.id)}">${icon('check', 14)} Achieved</button><button class="btn ghost sm" data-act="cp-goal-x" data-g="${esc(g.id)}">Remove</button></div></article>`;
  }
  function goalForm(s) {
    const L = LIFE(), a = C.area || (L[0] && L[0][0]) || 'sleep', X = C.draft || {}, K = KPI(), ex = EX[a] || [];
    const v = (k, dflt = '') => esc(String(X[k] != null ? X[k] : dflt));
    const due = X.due || dayKey(addDays(new Date(), 84)), acts = X.acts || [];
    const mt = X.mt || 'acts', kpis = Object.keys(K);
    const arow = (i) => { const r = acts[i] || []; return `<div class="cp-arow">
        <label class="field" for="cp-an${i}"><span>Action ${i + 1}</span><input id="cp-an${i}" name="an${i}" maxlength="60" value="${esc(r[0] || '')}" placeholder="${i ? 'Optional' : 'e.g. 20-minute walk'}"></label>
        <label class="field" for="cp-am${i}"><span>Minutes</span><input id="cp-am${i}" name="am${i}" type="number" min="5" max="240" step="5" value="${esc(String(r[1] || 20))}"></label>
        <label class="field" for="cp-ap${i}"><span>Times a week</span><input id="cp-ap${i}" name="ap${i}" type="number" min="1" max="14" value="${esc(String(r[2] || 3))}"></label>
        <label class="field" for="cp-ae${i}"><span>Effort</span><select id="cp-ae${i}" name="ae${i}">${Object.entries(EN).map(([k, [l]]) => `<option value="${k}" ${(r[3] || 'med') === k ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></label>
        <label class="field" for="cp-aw${i}"><span>Best time</span><select id="cp-aw${i}" name="aw${i}"><option value="any">Any time</option>${PARTS.map(([k, l]) => `<option value="${k}" ${r[4] === k ? 'selected' : ''}>${l}</option>`).join('')}</select></label></div>`; };
    return `<section class="card cp-form" id="cp-new"><div class="card-h"><h2>Set a goal</h2><span class="muted small">Wish, outcome, obstacle, plan</span></div>
      <label class="field" for="cp-area"><span>Part of life</span><select id="cp-area" data-change="cp-area">${L.map(([k, n]) => `<option value="${k}" ${k === a ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></label>
      ${ex.length ? `<p class="small">Start from an example: ${ex.map((e, i) => `<button type="button" class="chip-btn" data-act="cp-ex" data-i="${i}">${esc(e[0])}</button>`).join(' ')}</p>` : ''}
      <form data-submit="cp-goal-add" class="stack-sm"><input type="hidden" name="area" value="${esc(a)}">
        <fieldset><legend>Wish</legend><label class="field" for="cp-title"><span>What do you want? Say what you’ll move toward.</span><input id="cp-title" name="title" maxlength="90" required value="${v('title')}"></label></fieldset>
        <fieldset><legend>Outcome and obstacle</legend><div class="form-grid">
          <label class="field" for="cp-out"><span>Picture the best outcome. What will it look and feel like?</span><textarea id="cp-out" name="out" rows="2" maxlength="300">${v('out')}</textarea></label>
          <label class="field" for="cp-obs"><span>What in you is most likely to get in the way?</span><textarea id="cp-obs" name="obs" rows="2" maxlength="300">${v('obs')}</textarea></label></div></fieldset>
        <fieldset><legend>Plan</legend><div class="form-grid"><label class="field" for="cp-if"><span>If…</span><input id="cp-if" name="if" maxlength="90" value="${v('if')}" placeholder="I’m tired after work"></label>
          <label class="field" for="cp-then"><span>then I will…</span><input id="cp-then" name="then" maxlength="90" value="${v('then')}" placeholder="do 10 minutes and stop"></label></div></fieldset>
        <fieldset class="nr-checks"><legend>Why does it matter? Pick the closest</legend>${MOTIVE.map(([k, l], i) => `<label class="nr-check"><input type="radio" name="mot" value="${k}" ${i === 1 ? 'checked' : ''}> ${esc(l)}</label>`).join('')}</fieldset>
        <fieldset class="nr-checks"><legend>Values it serves (up to three)</legend>${VALUES.map((x, i) => `<label class="nr-check"><input type="checkbox" name="v${i}"> ${esc(x)}</label>`).join('')}</fieldset>
        <fieldset><legend>Measure and date</legend><div class="form-grid">
          <label class="field" for="cp-mt"><span>How will you know?</span><select id="cp-mt" name="mt"><option value="acts" ${mt === 'acts' ? 'selected' : ''}>Tick off my actions each week</option>${kpis.map((k) => `<option value="myo:${k}" ${mt === `myo:${k}` ? 'selected' : ''}>Myo reads it: ${esc(K[k][0])}${K[k][1] ? ` (${esc(K[k][1])})` : ''}${kpiNow(s, k) != null ? `, now ${kpiNow(s, k)}` : ''}</option>`).join('')}<option value="own" ${mt === 'own' ? 'selected' : ''}>A number I update</option></select></label>
          <label class="field" for="cp-tg"><span>Target</span><input id="cp-tg" name="target" type="number" step="any" inputmode="decimal" value="${v('target')}"></label>
          <label class="field" for="cp-st"><span>Starting value (your own number)</span><input id="cp-st" name="start" type="number" step="any" inputmode="decimal" value="${v('start')}"></label>
          <label class="field" for="cp-un"><span>Unit (your own number)</span><input id="cp-un" name="unit" maxlength="12" value="${v('unit')}" placeholder="$, pages, km"></label>
          <label class="field" for="cp-due"><span>By</span><input id="cp-due" name="due" type="date" value="${esc(due)}"></label>
          <label class="field" for="cp-pr"><span>Priority</span><select id="cp-pr" name="prio">${Object.entries(PRIO).map(([k, [l]]) => `<option value="${k}" ${k === 'mid' ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></label></div>
          <p class="fine">Myo reads its own measures from the pages you already use, and takes today’s value as your starting point.</p></fieldset>
        <fieldset><legend>Weekly actions</legend>${arow(0)}${arow(1)}${arow(2)}<p class="fine">Plan my week fits these into your free time.</p></fieldset>
        <div class="row"><button class="btn">Save goal</button>${C.draft ? '<button type="button" class="btn ghost" data-act="cp-ex-x">Clear</button>' : ''}</div></form></section>`;
  }

  /* ── Plan my week ── */
  function weekTab(s) {
    const d = read(), av = d.avail || AVAIL, P = problem(s, d), W = d.week, fresh = W && W.start === dayKey() && W.sig === P.sig && W.x.length === P.items.length;
    const inp = (k, i) => `<input name="${k}${i}" type="number" min="0" max="480" step="5" value="${esc(String(av[k][i] ?? 0))}" aria-label="${k === 'wd' ? 'Weekdays' : 'Weekends'}, ${PARTS[i][1]}, free minutes">`;
    const ways = P.items.length ? Math.round(P.items.length * Math.log10(P.slots.length + 1)) : 0;
    return `<div class="grid g-2"><section class="card"><div class="card-h"><h2>Your free time</h2><span class="muted small">Minutes for your goals</span></div>
        <form data-submit="cp-avail" class="stack-sm"><div class="cp-avail"><span></span>${PARTS.map(([, l]) => `<span class="small muted">${l}</span>`).join('')}
          <span class="small">Weekdays</span>${[0, 1, 2, 3].map((i) => inp('wd', i)).join('')}<span class="small">Weekends</span>${[0, 1, 2, 3].map((i) => inp('we', i)).join('')}</div>
          <div class="row"><button class="btn ghost sm">Save free time</button></div></form></section>
      <section class="card"><div class="card-h"><h2>What Myo takes into account</h2></div><ul class="nr-auto">
        <li><span>Your energy through the day</span><b>${esc(CHRONO[P.ch.k])}</b></li><li class="fine">From ${esc(P.ch.src)}.</li>
        <li><span>Readiness today</span><b>${P.R.why.length ? 'Lighter day' : 'Normal'}</b></li>${P.R.why.length ? `<li class="fine">${esc(P.R.why.join(' and '))}: today gets less and easier work.</li>` : ''}
        <li><span>Urge-risk hours</span><b>${P.risk.some((r) => r >= 1) ? PARTS.filter((_, i) => P.risk[i] >= 1).map((x) => x[1]).join(', ') : OS.neuro ? 'None flagged' : 'On the website'}</b></li>${P.risk.some((r) => r >= 1) ? '<li class="fine">From Brain chemistry: an easy goal action in a risky window gives the habit loop something better to do.</li>' : ''}
        <li><span>Actions to place</span><b>${P.items.length}</b></li></ul></section></div>
      ${!P.items.length ? `<section class="card"><p class="small">Add weekly actions to a goal and Myo will plan your week. <button class="linklike" data-act="cp-tab" data-t="goals">Set a goal</button></p></section>`
        : `<section class="card"><div class="card-h"><h2>Plan the next 7 days</h2><span class="muted small">About 10<sup>${ways}</sup> possible arrangements</span></div>
          <div class="row"><button class="btn" data-act="cp-plan" ${C.busy ? 'disabled' : ''}>${C.busy ? 'Searching…' : fresh ? 'Find another plan' : 'Find my best week'}</button>${fresh && OS.care ? `<button class="btn ghost" data-act="cp-ics">${icon('calendar', 16)} Add to my calendar</button>` : ''}</div>
          ${W && !fresh ? '<p class="fine">Your goals, free time or the day changed since the last plan. Plan again to update it.</p>' : ''}</section>
          ${fresh ? weekGrid(s, P, W) + algoCard(W) : ''}`}`;
  }
  function weekGrid(s, P, W) {
    const K = P.slots.length, by = P.slots.map(() => []), miss = {};
    W.x.forEach((k, i) => { if (k < K) by[k].push(i); else miss[P.items[i].ai] = (miss[P.items[i].ai] || 0) + 1; });
    const label = (dd, i) => (i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : new Date(`${dd}T12:00:00`).toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short' }));
    const days = Array.from({ length: 7 }, (_, day) => P.slots.map((sl, k) => [sl, k]).filter(([sl]) => sl.day === day));
    return `<div class="cp-week">${days.map((sl, day) => `<section class="card cp-day${day === 0 ? ' today' : ''}"><h3>${esc(label(sl[0][0].d, day))}</h3>
        ${sl.filter(([x, k]) => x.cap > 0 || by[k].length).map(([x, k]) => { const used = by[k].reduce((t, i) => t + P.items[i].mins, 0); return `<div class="cp-part"><span>${PARTS[x.p][1]} · ${used} of ${x.cap} min</span>
          ${by[k].map((i) => { const A = P.acts[P.items[i].ai]; return `<div class="cp-item"><span>${esc(A.a.n)}<small>${esc(A.g.title)} · ${P.items[i].mins} min</small></span>${day === 0 ? tickBtn(A.g.id, A.a.id) : ''}</div>`; }).join('') || '<span class="fine">Free</span>'}</div>`; }).join('') || `<p class="fine">${day === 0 ? 'No free time left today.' : 'No free time set.'}</p>`}</section>`).join('')}</div>
      ${Object.keys(miss).length ? `<section class="card"><div class="card-h"><h2>Didn’t fit</h2></div><ul class="nr-list">${Object.entries(miss).map(([ai, n]) => { const A = P.acts[ai]; return `<li><b>${esc(A.a.n)}</b><span class="small">${n} of ${A.a.per} times (${A.a.mins} min each), for “${esc(A.g.title)}”</span></li>`; }).join('')}</ul><p class="fine">Add free time above, shorten the action, or lower how often. A plan you can keep beats a full one.</p></section>` : ''}`;
  }
  function algoCard(W) {
    const rows = [['sqa', 'Quantum-inspired search', 'simulated quantum annealing'], ['sa', 'Classical annealing', 'simulated annealing'], ['greedy', 'Greedy', 'most valuable first']];
    return `<section class="card cp-chart-wrap"><div class="card-h"><h2>How the plan was found</h2><span class="muted small">${W.n} actions · ${W.ms} ms on this device</span></div>
      <ul class="cp-algos">${rows.map(([k, l, h]) => `<li><span>${esc(l)} <span class="muted small">${esc(h)}</span></span><b class="num">${W.Q[k]}</b>${k === W.win ? pill('good', 'Kept') : '<span class="cp-pillgap"></span>'}</li>`).join('')}</ul>
      <p class="fine">Plan score out of 100: 0 is an empty week, 100 fits every action at a good time with nothing overfull. Myo keeps the best plan any method finds. Neither annealing method always wins; on small weeks they often tie.</p>
      ${chart(W.hist.sqa, W.hist.sa)}</section>`;
  }
  // two lines, one axis: plan score as each search runs
  function chart(A, B) {
    if (!A || !A.length || !B || !B.length) return '';
    const w = 560, h = 200, l = 34, r = 96, t = 12, b = 26, all = A.concat(B), lo = Math.max(0, Math.floor((Math.min(...all) - 5) / 10) * 10), hi = 100;
    const X = (i, n) => l + (i / Math.max(1, n - 1)) * (w - l - r), Y = (v) => t + (1 - (v - lo) / (hi - lo)) * (h - t - b);
    const path = (S) => S.map((v, i) => `${i ? 'L' : 'M'}${X(i, S.length).toFixed(1)} ${Y(v).toFixed(1)}`).join('');
    const ticks = []; for (let v = lo; v <= hi; v += (hi - lo) / 4) ticks.push(Math.round(v));
    let ya = Y(A[A.length - 1]), yb = Y(B[B.length - 1]); if (Math.abs(ya - yb) < 14) { const m = (ya + yb) / 2; if (ya <= yb) { ya = m - 7; yb = m + 7; } else { ya = m + 7; yb = m - 7; } }
    const pick = (S) => [0, 0.25, 0.5, 0.75, 1].map((f) => S[Math.round(f * (S.length - 1))]);
    return `<div class="cp-legend" aria-hidden="true"><span><i class="c1"></i>Quantum-inspired</span><span><i class="c2"></i>Classical annealing</span></div>
      <svg class="cp-chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="Best plan score as each search ran: quantum-inspired reached ${A[A.length - 1]}, classical annealing reached ${B[B.length - 1]}" data-a="${esc(JSON.stringify(A))}" data-b="${esc(JSON.stringify(B))}" data-geo="${esc(JSON.stringify({ w, l, r }))}">
        <g class="cp-grid">${ticks.map((v) => `<line x1="${l}" x2="${w - r}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}"/><text x="${l - 6}" y="${(Y(v) + 4).toFixed(1)}" text-anchor="end">${v}</text>`).join('')}</g>
        <text x="${l}" y="${h - 6}">Start</text><text x="${w - r}" y="${h - 6}" text-anchor="end">End of search</text>
        <path class="c2" d="${path(B)}"/><path class="c1" d="${path(A)}"/>
        <text class="cp-end" x="${w - r + 6}" y="${(ya + 4).toFixed(1)}">Quantum ${A[A.length - 1]}</text><text class="cp-end" x="${w - r + 6}" y="${(yb + 4).toFixed(1)}">Classical ${B[B.length - 1]}</text>
        <line class="cp-x" x1="0" x2="0" y1="${t}" y2="${h - b}"/></svg>
      <p class="cp-tip small" aria-live="polite"></p>
      <details class="small"><summary>Show as a table</summary><table class="cp-tbl"><thead><tr><th>Search</th><th>Quantum-inspired</th><th>Classical</th></tr></thead><tbody>${['Start', '25%', '50%', '75%', 'End'].map((x, i) => `<tr><td>${x}</td><td class="num">${pick(A)[i]}</td><td class="num">${pick(B)[i]}</td></tr>`).join('')}</tbody></table></details>`;
  }

  /* ── Decide ── */
  const DEF_CRIT = ['Health and energy', 'Money', 'Time and stress', 'People I care about', 'Growth and meaning', 'Moves my goals'];
  const BIAS = [
    ['Sunk cost', 'Would you still choose this if you hadn’t already put time or money into it?'],
    ['Status quo', 'Is “no change” getting a free pass? Score it like any other option.'],
    ['Loss aversion', 'Losses feel about twice as big as equal gains. Are you over-weighting what you might lose?'],
    ['Present bias', 'Is something close in time pulling harder than it deserves?'],
    ['Confirmation', 'Have you looked for the best case against your favourite?'],
    ['Outside view', 'How do decisions like this usually turn out for other people?']
  ];
  const REV = { yes: 'Easy to undo', partly: 'Partly', no: 'Hard to undo' };
  const hash = (str) => { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  const gauss = (r) => { let u = 0; while (!u) u = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r()); };
  function critDefaults() {
    let V = []; try { V = OS.neuro ? (OS.neuro.read().plan || {}).values || [] : []; } catch { V = []; }
    return [...V, ...DEF_CRIT].filter((x, i, a) => a.indexOf(x) === i).slice(0, 6).map((n, i) => ({ n, w: i < 2 ? 5 : 3 }));
  }
  function analyse(D) {
    const O = D.opts.length, W = D.crit.map((c) => c.w), S = D.sc, Cn = W.length;
    const val = (w, j) => { const tw = w.reduce((a, b) => a + b, 0) || 1; return S.map((row, o) => (row.reduce((t, v, c) => t + w[c] * clamp(v + (j ? j[o * Cn + c] : 0), 1, 5), 0) / (tw * 5)) * 100); };
    const top = (v) => v.reduce((bi, x, i) => (x > v[bi] ? i : bi), 0);
    const b = val(W), win = top(b), rnd = rng(hash(JSON.stringify([D.opts, D.crit, D.sc]))), wins = new Array(O).fill(0), M = 5000;
    for (let m = 0; m < M; m++) { const w = W.map((x) => x * Math.exp(0.5 * gauss(rnd))), j = Array.from({ length: O * Cn }, () => rnd() - 0.5); wins[top(val(w, j))]++; }
    let flip = null;
    W.forEach((_, ci) => [0.5, 2, 0, 3].forEach((f) => { const w = W.slice(); w[ci] = W[ci] * f; const o = top(val(w)); if (o !== win) { const cost = Math.abs(Math.log(f || 0.2)); if (!flip || cost < flip.cost) flip = { ci, f, o, cost }; } }));
    return { b, win, share: wins.map((x) => x / M), flip };
  }
  function decide(s) {
    const d = read(), D = d.dec || null, st = stateCheck(s), crit = (D && D.crit && D.crit.length ? D.crit : critDefaults()), opts = D && D.opts ? D.opts : [];
    const scored = D && D.sc && D.sc.length === opts.length && opts.length >= 2 && D.sc.every((r) => r.length === crit.length), R = scored ? analyse({ ...D, crit }) : null;
    const FL = { 0: 'didn’t matter at all', 0.5: 'mattered half as much', 2: 'mattered twice as much', 3: 'mattered three times as much' };
    return `${D && D.rev === 'no' && st.F.length ? `<div class="banner cp-intro">${pill('warn', 'Sleep on it')} This one is hard to undo, and today ${esc(st.F.map((x) => x[0].toLowerCase()).join(', '))}. If it can wait a day, let it.</div>` : ''}
      <section class="card cp-form"><div class="card-h"><h2>1. The choice</h2>${D ? '<button class="btn ghost sm" data-act="cp-dec-reset">Start over</button>' : ''}</div>
        <form data-submit="cp-dec-1" class="stack-sm"><div class="form-grid">
          <label class="field" for="cp-q"><span>What are you deciding?</span><input id="cp-q" name="q" maxlength="120" required value="${esc((D && D.q) || '')}" placeholder="Take the new job or stay"></label>
          <label class="field" for="cp-rev"><span>Can you undo it?</span><select id="cp-rev" name="rev">${Object.entries(REV).map(([k, l]) => `<option value="${k}" ${(D && D.rev) === k ? 'selected' : ''}>${l}</option>`).join('')}</select></label></div>
          <fieldset><legend>Options (two to four; include doing nothing if it’s real)</legend><div class="form-grid">${[0, 1, 2, 3].map((i) => `<label class="field" for="cp-o${i}"><span class="sr">Option ${i + 1}</span><input id="cp-o${i}" name="o${i}" maxlength="50" value="${esc(opts[i] || '')}" placeholder="Option ${i + 1}${i > 1 ? ' (optional)' : ''}" ${i < 2 ? 'required' : ''}></label>`).join('')}</div></fieldset>
          <fieldset><legend>What matters, and how much (0 to 5)</legend><div class="cp-crit">${[0, 1, 2, 3, 4, 5].map((i) => { const c = crit[i] || { n: '', w: 3 }; return `<label class="field" for="cp-c${i}"><span class="sr">Criterion ${i + 1}</span><input id="cp-c${i}" name="c${i}" maxlength="40" value="${esc(c.n)}" placeholder="Criterion"></label>
            <label class="field" for="cp-w${i}"><span class="sr">Weight for criterion ${i + 1}</span><select id="cp-w${i}" name="w${i}">${[0, 1, 2, 3, 4, 5].map((x) => `<option value="${x}" ${x === c.w ? 'selected' : ''}>${x}</option>`).join('')}</select></label>`; }).join('')}</div>
            <p class="fine">${OS.neuro ? 'Prefilled from the values you picked on Brain chemistry, where you have, plus common ones.' : 'Common ones to start with.'} Change them freely.</p></fieldset>
          <div class="row"><button class="btn sm">${D ? 'Update' : 'Next'}</button></div></form></section>
      ${D && opts.length >= 2 ? `<section class="card cp-form"><div class="card-h"><h2>2. Score each option</h2><span class="muted small">1 poor · 5 great</span></div>
        <form data-submit="cp-dec-2" class="stack-sm"><div class="cp-score">${opts.map((o, oi) => `<fieldset><legend>${esc(o)}</legend>${crit.map((c, ci) => { const cur = D.sc && D.sc[oi] && D.sc[oi][ci] != null ? D.sc[oi][ci] : 3; return `<label class="field cp-sc" for="cp-s${oi}-${ci}"><span>${esc(c.n)}</span><select id="cp-s${oi}-${ci}" name="s${oi}_${ci}">${[1, 2, 3, 4, 5].map((x) => `<option value="${x}" ${x === cur ? 'selected' : ''}>${x}</option>`).join('')}</select></label>`; }).join('')}</fieldset>`).join('')}</div>
          <div class="row"><button class="btn sm">See the result</button></div></form></section>` : ''}
      ${R ? `<section class="card"><div class="card-h"><h2>3. What your own weights say</h2><span class="muted small">Robustness over 5,000 weightings</span></div>
        <ul class="cp-rank">${R.b.map((v, o) => [o, v]).sort((x, y) => y[1] - x[1]).map(([o, v]) => `<li><b>${esc(opts[o])}</b><span class="cp-bar" role="img" aria-label="Score ${Math.round(v)} of 100"><i style="width:${Math.round(v)}%"></i></span><span class="small num">${Math.round(v)}</span><span class="small">comes out on top in ${Math.round(R.share[o] * 100)}% of plausible weightings</span></li>`).join('')}</ul>
        <p class="small">${R.flip ? `Closest call: if <b>${esc(crit[R.flip.ci].n)}</b> ${FL[R.flip.f]}, <b>${esc(opts[R.flip.o])}</b> would come out ahead. Ask yourself honestly how much it matters.` : 'No single thing you care about changes the answer, even at zero or three times its weight.'}</p>
        <p class="fine">Myo varies your weights (and nudges each score by up to half a point) 5,000 times to see how solid the answer is. It only knows what you told it: this is your own reasoning, laid out, not a prediction.</p></section>
      <section class="card cp-form"><div class="card-h"><h2>4. Check your thinking</h2></div>
        <form data-submit="cp-dec-3" class="stack-sm"><ul class="nr-env">${BIAS.map(([t, q], i) => `<li><label class="nr-check"><input type="checkbox" name="b${i}" ${D.chk && D.chk.b && D.chk.b[i] ? 'checked' : ''}> <span><b>${esc(t)}.</b> ${esc(q)}</span></label></li>`).join('')}</ul>
          <fieldset><legend>10 / 10 / 10: how will you feel about it in…</legend><div class="form-grid">${[['m', '10 minutes'], ['mo', '10 months'], ['y', '10 years']].map(([k, l]) => `<label class="field" for="cp-t${k}"><span>${l}</span><input id="cp-t${k}" name="t${k}" maxlength="120" value="${esc((D.chk && D.chk[`t${k}`]) || '')}"></label>`).join('')}</div></fieldset>
          <label class="field" for="cp-pre"><span>Pre-mortem: it’s a year from now and it went badly. What most likely happened?</span><textarea id="cp-pre" name="pre" rows="2" maxlength="300">${esc((D.chk && D.chk.pre) || '')}</textarea></label>
          <label class="field" for="cp-reg"><span>Looking back in old age, which would you regret more not having chosen?</span><select id="cp-reg" name="reg"><option value="">Not sure</option>${opts.map((o, i) => `<option value="${i}" ${D.chk && D.chk.reg === String(i) ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select></label>
          <div class="row"><button class="btn ghost sm">Save notes</button></div></form>
        ${D.chk && D.chk.reg !== '' && D.chk.reg != null && +D.chk.reg !== R.win ? `<p class="small">${pill('warn', 'Worth a pause')} Your scores favour <b>${esc(opts[R.win])}</b>, but you’d regret not choosing <b>${esc(opts[+D.chk.reg])}</b> more. Something you care about may be missing from your criteria.</p>` : ''}</section>
      <section class="card cp-form"><div class="card-h"><h2>5. Decide and write it down</h2><span class="muted small">${esc(REV[D.rev] || '')}</span></div>
        <div class="cp-state">${stateCard(st)}</div>
        <form data-submit="cp-dec-4" class="stack-sm"><div class="form-grid">
          <label class="field" for="cp-pick"><span>Your choice</span><select id="cp-pick" name="pick">${opts.map((o, i) => `<option value="${i}" ${i === R.win ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select></label>
          <label class="field" for="cp-conf"><span>How sure are you it will work out? (50 to 99%)</span><input id="cp-conf" name="conf" type="number" min="50" max="99" value="70" required></label>
          <label class="field" for="cp-revd"><span>Look back on</span><input id="cp-revd" name="review" type="date" value="${dayKey(addDays(new Date(), D.rev === 'no' ? 90 : 30))}"></label></div>
          <label class="field" for="cp-note"><span>One line on why</span><input id="cp-note" name="note" maxlength="160"></label>
          <div class="row"><button class="btn sm">Save to my decision journal</button></div></form></section>` : ''}
      ${journal(d)}`;
  }
  function journal(d) {
    const J = d.decisions || [], today = dayKey(), res = J.filter((x) => x.out != null);
    let cal = '';
    if (res.length >= 3) {
      const br = res.reduce((t, x) => t + Math.pow(x.conf / 100 - x.out, 2), 0) / res.length, conf = Math.round(res.reduce((t, x) => t + x.conf, 0) / res.length), hit = Math.round((res.filter((x) => x.out).length / res.length) * 100);
      cal = `<p class="small">Across ${res.length} decisions you were on average <b>${conf}%</b> sure, and <b>${hit}%</b> worked out: ${hit < conf - 10 ? 'you tend to be <b>overconfident</b>' : hit > conf + 10 ? 'you tend to be <b>underconfident</b>' : 'well calibrated'}. Brier score <b class="num">${br.toFixed(2)}</b> (0 is perfect; always saying 50% scores 0.25).</p>`;
    }
    return `<section class="card"><div class="card-h"><h2>Decision journal</h2><span class="muted small">${J.length ? `${J.length} saved` : 'Stays on this device'}</span></div>
      ${J.length ? `${cal || '<p class="fine">After three decisions have played out, Myo shows how well your confidence matches what happens.</p>'}<ul class="cp-jr">${J.slice().reverse().map((x) => `<li><div><b>${esc(x.q)}</b><span class="small block">Chose ${esc(x.pick)} · ${x.conf}% sure · ${esc(OS.fmtDate ? OS.fmtDate(x.d) : x.d)}${x.note ? ` · ${esc(x.note)}` : ''}</span></div>
        ${x.out != null ? pill(x.out ? 'good' : 'warn', x.out ? 'Worked out' : 'Didn’t work out') : x.review <= today ? `<span class="row"><button class="btn ghost sm" data-act="cp-dec-out" data-id="${esc(x.id)}" data-o="1">It worked out</button><button class="btn ghost sm" data-act="cp-dec-out" data-id="${esc(x.id)}" data-o="0">It didn’t</button><button class="btn ghost sm" data-act="cp-dec-out" data-id="${esc(x.id)}" data-o="later">Too early</button></span>` : `<span class="small muted">Look back ${esc(OS.fmtDate ? OS.fmtDate(x.review) : x.review)}</span>`}</li>`).join('')}</ul>` : '<p class="small">Decisions you save appear here with a date to look back. Writing down how sure you were, then checking, is how forecasters get better.</p>'}
      <p class="fine">Myo gives no financial, legal or medical advice. For those, talk to a qualified professional.</p></section>`;
  }

  /* ── How it works ── */
  const SOURCES = [
    ['Wang, Wang and Gai 2021: mental contrasting with implementation intentions, a meta-analysis (Front Psychol)', 'A Meta-Analysis of the Effects of Mental Contrasting With Implementation Intentions on Goal Attainment', 'pm'],
    ['Gollwitzer and Sheeran 2006: if-then plans, a meta-analysis (Adv Exp Soc Psychol)', 'Implementation intentions and goal achievement: a meta-analysis of effects and processes', 'gs'],
    ['Locke and Latham 2002: specific, hard goals (Am Psychol)', 'Building a practically useful theory of goal setting and task motivation. A 35-year odyssey', 'pm'],
    ['Sheldon and Elliot 1999: goals that fit your own reasons (J Pers Soc Psychol)', 'Goal striving, need satisfaction, and longitudinal well-being: the self-concordance model', 'pm'],
    ['Elliot and Sheldon 1997: avoidance goals (J Pers Soc Psychol)', 'Avoidance achievement motivation: a personal goals analysis', 'pm'],
    ['Koo and Fishbach 2008: done so far versus still to do (J Pers Soc Psychol)', 'Dynamics of self-regulation: how (un)accomplished goal actions affect motivation', 'pm'],
    ['Kivetz, Urminsky and Zheng 2006: the goal-gradient effect (J Mark Res)', 'The goal-gradient hypothesis resurrected: purchase acceleration, illusionary goal progress, and customer retention', 'gs'],
    ['Schultz, Dayan and Montague 1997: dopamine and reward prediction (Science)', 'A neural substrate of prediction and reward', 'pm'],
    ['Lally et al. 2010: how long habits take to form (Eur J Soc Psychol)', 'How are habits formed: Modelling habit formation in the real world', 'gs'],
    ['Schmidt et al. 2007: time of day, chronotype and thinking (Cogn Neuropsychol)', 'A time to think: circadian rhythms in human cognition', 'pm'],
    ['Hershfield et al. 2011: closeness to your future self (J Mark Res)', 'Increasing saving behavior through age-progressed renderings of the future self', 'pm'],
    ['McClure et al. 2004: now versus later in the brain (Science)', 'Separate neural systems value immediate and delayed monetary rewards', 'pm'],
    ['Venkatraman et al. 2007: sleep loss and risky choices (Sleep)', 'Sleep deprivation elevates expectation of gains and attenuates response to losses following risky decisions', 'pm'],
    ['Schwabe and Wolf 2009: stress shifts behaviour to habit (J Neurosci)', 'Stress prompts habit behavior in humans', 'pm'],
    ['Kahneman and Tversky 1979: prospect theory and loss aversion (Econometrica)', 'Prospect theory: an analysis of decision under risk', 'gs'],
    ['Gilovich and Medvec 1995: what people regret (Psychol Rev)', 'The experience of regret: what, when, and why', 'pm'],
    ['Klein 2007: the pre-mortem (Harv Bus Rev)', 'Performing a project premortem', 'gs'],
    ['Mellers et al. 2014: how forecasters improve (Psychol Sci)', 'Psychological strategies for winning a geopolitical forecasting tournament', 'pm'],
    ['Brier 1950: scoring probability forecasts (Mon Weather Rev)', 'Verification of forecasts expressed in terms of probability', 'gs'],
    ['Kirkpatrick, Gelatt and Vecchi 1983: simulated annealing (Science)', 'Optimization by simulated annealing', 'pm'],
    ['Kadowaki and Nishimori 1998: quantum annealing (Phys Rev E)', 'Quantum annealing in the transverse Ising model', 'gs'],
    ['Santoro et al. 2002: simulated quantum annealing by path-integral Monte Carlo (Science)', 'Theory of quantum annealing of an Ising spin glass', 'pm']
  ];
  const link = ([l, t, w]) => `<li><a href="${w === 'pm' ? 'https://pubmed.ncbi.nlm.nih.gov/?term=' : 'https://scholar.google.com/scholar?q='}${encodeURIComponent(t)}" target="_blank" rel="noopener">${esc(l)}</a> <span class="muted small">${w === 'pm' ? 'PubMed' : 'Google Scholar'}</span></li>`;
  const how = () => `<div class="grid g-2"><section class="card"><div class="card-h"><h2>The brain science, in use</h2></div><ul class="nr-list">
        <li><span><b>Wish, outcome, obstacle, plan.</b> Picturing the outcome and then the obstacle in your way, followed by an if-then plan, beats positive thinking alone.</span></li>
        <li><span><b>If-then plans</b> hand the decision to a cue, so in the moment you don’t need willpower to choose.</span></li>
        <li><span><b>Your own reasons.</b> Goals you hold because you enjoy them or because they fit your values last longer than goals held from guilt or for others.</span></li>
        <li><span><b>Toward, not away.</b> Goals worded as something to move toward are easier to keep.</span></li>
        <li><span><b>Progress you can see.</b> The brain’s reward system responds to progress signals, and effort rises as a goal gets close. Early on Myo shows what you’ve done; past halfway, what’s left.</span></li>
        <li><span><b>Habits take time.</b> 66 days on average to feel automatic, with a wide range, so Myo counts days rather than streaks.</span></li>
        <li><span><b>Right task, right hour.</b> Thinking is sharper at your body clock’s peak, so hard actions go where your energy is.</span></li>
        <li><span><b>Your state shapes your choices.</b> Short sleep, stress, low mood and alcohol all shift how risk and reward are weighed, so Myo checks them before a big decision.</span></li></ul></section>
      <section class="card"><div class="card-h"><h2>The quantum part, honestly</h2></div>
        <p class="small">Fitting a week of actions into your free time is a puzzle with a huge number of possible arrangements. <b>Quantum annealing</b> is a physics method for puzzles like this: a quantum system can pass through the barriers between arrangements instead of climbing over them.</p>
        <p class="small">Myo runs a classical simulation of that process, called <b>simulated quantum annealing</b> (path-integral Monte Carlo). Eight copies of your week search together, linked the way the time slices of a quantum particle are linked; the link tightens as the search goes on until the copies agree on one plan. It runs on this device in a fraction of a second.</p>
        <p class="small">To keep it honest, Myo also runs ordinary simulated annealing and a simple greedy pass, shows all three scores and keeps whichever plan is best. There’s no quantum computer here, and nothing about your brain, your goals or your future is quantum.</p></section></div>
    <div class="grid g-2"><section class="card"><div class="card-h"><h2>How Decide works</h2></div><ul class="nr-list">
        <li><span><b>Your weights, your scores.</b> Each option gets a score from what matters to you and how much.</span></li>
        <li><span><b>How solid is it?</b> Myo re-runs the sum 5,000 times with your weights shifted and your scores nudged, and counts how often each option comes out on top. It also finds the single change that would flip the answer.</span></li>
        <li><span><b>Thinking traps.</b> Six questions for the biases that most often tilt real decisions, plus 10/10/10, a pre-mortem and a regret check.</span></li>
        <li><span><b>Your journal scores you.</b> Write down how sure you are, then record what happened. Over time Myo shows whether your confidence matches reality.</span></li></ul></section>
      <section class="card"><div class="card-h"><h2>What it can’t do</h2></div><ul class="nr-list">
        <li>It can’t predict your future or tell you what’s right for you. It lays out your own reasoning.</li>
        <li>It gives no financial, legal or medical advice.</li>
        <li>Its energy curve and readiness are estimates from your data, not measurements of your brain.</li>
        <li>Everything you write here stays on this device and is never sent to Myo AI.</li></ul></section></div>
    <section class="card"><div class="card-h"><h2>Sources</h2><span class="muted small">Each opens a search for the paper</span></div><ul class="nr-src">${SOURCES.map(link).join('')}</ul></section>`;

  OS.register('compass', {
    title: 'Goals and decisions', icon: 'compass',
    render(s, sc) {
      const body = { compass, goals: goalsTab, week: weekTab, decide, how }[C.tab](s, sc);
      return `${OS.ui.head('Goals · life · decisions', 'Goals and decisions', 'Set goals in any part of life, let Myo fit them into your week, and think big choices through with your own values. Built on brain science and everything Myo already knows about you. It stays on this device.')}
        <div class="seg kt-tabs" role="tablist" aria-label="Goals and decisions">${TABS.map(([k, l]) => `<button role="tab" aria-selected="${C.tab === k}" data-act="cp-tab" data-t="${k}">${l}</button>`).join('')}</div>
        ${body}`;
    },
    mount(root) {
      const svg = root.querySelector('.cp-chart'); if (!svg) return undefined;
      const A = JSON.parse(svg.dataset.a || '[]'), B = JSON.parse(svg.dataset.b || '[]'), g = JSON.parse(svg.dataset.geo || '{}'), line = svg.querySelector('.cp-x'), tip = root.querySelector('.cp-tip');
      const n = Math.max(A.length, B.length);
      const move = (e) => {
        const r = svg.getBoundingClientRect(), vx = ((e.clientX - r.left) / r.width) * g.w, i = clamp(Math.round(((vx - g.l) / (g.w - g.l - g.r)) * (n - 1)), 0, n - 1), x = g.l + (i / Math.max(1, n - 1)) * (g.w - g.l - g.r);
        line.setAttribute('x1', x.toFixed(1)); line.setAttribute('x2', x.toFixed(1)); line.style.opacity = 1;
        if (tip) tip.textContent = `${Math.round((i / Math.max(1, n - 1)) * 100)}% through the search: quantum-inspired ${A[i] ?? '–'}, classical ${B[i] ?? '–'}`;
      };
      const out = () => { line.style.opacity = 0; if (tip) tip.textContent = ''; };
      svg.addEventListener('pointermove', move); svg.addEventListener('pointerdown', move); svg.addEventListener('pointerleave', out);
      return () => { svg.removeEventListener('pointermove', move); svg.removeEventListener('pointerdown', move); svg.removeEventListener('pointerleave', out); };
    }
  });

  /* ── actions ── */
  OS.act('cp-tab', (el, e) => { if (e) e.preventDefault(); C.tab = el.dataset.t; OS.render(); });
  OS.act('cp-set', (el) => { C.tab = 'goals'; C.area = el.dataset.k; C.draft = null; OS.render(); const f = document.getElementById('cp-new'); if (f) f.scrollIntoView({ block: 'start' }); });
  OS.change('cp-area', (el) => { C.area = el.value; C.draft = null; OS.render(); const f = document.getElementById('cp-area'); if (f) f.focus(); });
  OS.act('cp-ex', (el) => {
    const L = LIFE(), a = C.area || (L[0] && L[0][0]), e = (EX[a] || [])[+el.dataset.i]; if (!e) return;
    const [title, kind, key, target, acts] = e;
    C.draft = { title, mt: kind === 'myo' ? `myo:${key}` : kind, target: target ?? '', unit: kind === 'own' ? key : '', start: kind === 'own' ? 0 : '', acts };
    OS.render(); const f = document.getElementById('cp-title'); if (f) f.focus();
  });
  OS.act('cp-ex-x', () => { C.draft = null; OS.render(); });
  OS.act('cp-goal-add', (f) => {
    const fd = new FormData(f), s = OS.state, title = String(fd.get('title') || '').trim().slice(0, 90); if (!title) return;
    const mt = String(fd.get('mt') || 'acts'), m = { kind: mt.startsWith('myo:') ? 'myo' : mt === 'own' ? 'own' : 'acts' };
    if (m.kind === 'myo') { m.key = mt.slice(4); m.start = kpiNow(s, m.key); m.target = num(fd.get('target')); if (m.target == null && m.key === 'myoAge' && m.start != null) m.target = r1(m.start - 1); }
    if (m.kind === 'own') { m.unit = String(fd.get('unit') || '').trim().slice(0, 12); m.start = num(fd.get('start')) ?? 0; m.now = m.start; m.target = num(fd.get('target')); m.hist = [{ d: dayKey(), v: m.now }]; }
    if (m.kind !== 'acts') m.dir = dirOf(m);
    const acts = [0, 1, 2].map((i) => ({ id: uid(), n: String(fd.get(`an${i}`) || '').trim().slice(0, 60), mins: clamp(Math.round(num(fd.get(`am${i}`)) || 20), 5, 240), per: clamp(Math.round(num(fd.get(`ap${i}`)) || 1), 1, 14), en: EN[fd.get(`ae${i}`)] ? String(fd.get(`ae${i}`)) : 'med', when: PARTS.some((p) => p[0] === fd.get(`aw${i}`)) ? String(fd.get(`aw${i}`)) : 'any' })).filter((a) => a.n);
    const txt = (k, n) => String(fd.get(k) || '').trim().slice(0, n);
    const g = { id: uid(), area: txt('area', 20) || 'purpose', title, out: txt('out', 300), obs: txt('obs', 300), if: txt('if', 90), then: txt('then', 90), mot: txt('mot', 10), vals: VALUES.filter((_, i) => fd.get(`v${i}`)).slice(0, 3), prio: PRIO[fd.get('prio')] ? String(fd.get('prio')) : 'mid', m, due: /^\d{4}-\d{2}-\d{2}$/.test(txt('due', 10)) ? txt('due', 10) : '', acts, log: {}, at: new Date().toISOString(), done: null };
    save((d) => { d.goals = (d.goals || []).concat([g]).slice(-40); });
    C.draft = null; OS.render(); OS.toast('Goal saved on this device');
  });
  const tick = (gid, aid) => {
    const s = OS.state; let msg = null;
    save((d) => { const g = (d.goals || []).find((x) => x.id === gid); if (!g) return; const before = prog(s, g).pct, k = dayKey(), L = (g.log = g.log || {}), T = new Set(L[k] || []); if (T.has(aid)) T.delete(aid); else T.add(aid); if (T.size) L[k] = [...T]; else delete L[k]; msg = milestone(before, prog(s, g).pct); });
    OS.render(); if (msg) OS.toast(msg);
  };
  OS.act('cp-tick', (el) => tick(el.dataset.g, el.dataset.a));
  OS.act('cp-own', (f) => {
    const v = num(new FormData(f).get('v')), s = OS.state; if (v == null) return; let msg = null;
    save((d) => { const g = (d.goals || []).find((x) => x.id === f.dataset.g); if (!g || !g.m) return; const before = prog(s, g).pct; g.m.now = v; g.m.hist = (g.m.hist || []).concat([{ d: dayKey(), v }]).slice(-200); msg = milestone(before, prog(s, g).pct); });
    OS.render(); OS.toast(msg || 'Updated');
  });
  OS.act('cp-goal-done', (el) => { save((d) => { const g = (d.goals || []).find((x) => x.id === el.dataset.g); if (g) g.done = dayKey(); }); OS.render(); OS.toast('Achieved. Take a moment with that.'); });
  OS.act('cp-goal-x', (el) => { if (!confirm('Remove this goal and its ticks from this device?')) return; save((d) => { d.goals = (d.goals || []).filter((x) => x.id !== el.dataset.g); }); OS.render(); });
  OS.act('cp-future', (f) => { const t = String(new FormData(f).get('t') || '').trim().slice(0, 800); save((d) => { d.future = t ? { t, d: dayKey() } : null; }); OS.render(); OS.toast('Saved on this device'); });
  OS.act('cp-avail', (f) => {
    const fd = new FormData(f), g = (k) => [0, 1, 2, 3].map((i) => clamp(Math.round((num(fd.get(`${k}${i}`)) || 0) / 5) * 5, 0, 480));
    save((d) => { d.avail = { wd: g('wd'), we: g('we') }; }); OS.render(); OS.toast('Free time saved');
  });
  OS.act('cp-plan', () => {
    if (C.busy) return;
    C.busy = true; OS.render();
    setTimeout(() => {
      try { const d = read(), seed = ((d.week && d.week.seed) || 0) + 1, W = makePlan(OS.state, d, seed); save((x) => { x.week = W; }); }
      catch (e) { console.error('[Myo] week plan failed', e); OS.toast('Couldn’t plan the week. Try again.'); }
      C.busy = false; OS.render();
    }, 30);
  });
  OS.act('cp-ics', () => {
    const s = OS.state, d = read(), W = d.week; if (!W || !OS.care) return;
    const P = problem(s, d), off = {}, evs = [], nowM = new Date().getHours() * 60 + new Date().getMinutes();
    W.x.forEach((k, i) => {
      if (k >= P.slots.length) return;
      const sl = P.slots[k], it = P.items[i], A = P.acts[it.ai], [h, m] = PARTS[sl.p][4].split(':').map(Number);
      let t = h * 60 + m; if (sl.day === 0) t = Math.max(t, Math.ceil((nowM + 5) / 15) * 15);
      t += off[k] || 0; off[k] = (off[k] || 0) + it.mins;
      evs.push({ d: sl.d, time: `${String(Math.floor(t / 60) % 24).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`, dur: it.mins, title: `${A.a.n} · ${A.g.title}`, alarm: 10 });
    });
    const text = OS.care.ics(evs), dl = OS.caps && OS.caps.downloads;
    if (dl) { dl.save({ filename: 'myo-week-plan.ics', data: text }).then(() => OS.toast('Calendar file saved'), () => {}); return; }
    const url = URL.createObjectURL(new Blob([text], { type: 'text/calendar' })), a = document.createElement('a'); a.href = url; a.download = 'myo-week-plan.ics'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000);
    OS.toast('Calendar file downloaded: open it to add the week');
  });
  OS.act('cp-dec-1', (f) => {
    const fd = new FormData(f), opts = [0, 1, 2, 3].map((i) => String(fd.get(`o${i}`) || '').trim().slice(0, 50)).filter(Boolean);
    const crit = [0, 1, 2, 3, 4, 5].map((i) => ({ n: String(fd.get(`c${i}`) || '').trim().slice(0, 40), w: clamp(Math.round(num(fd.get(`w${i}`)) || 0), 0, 5) })).filter((c) => c.n && c.w > 0);
    if (opts.length < 2) { OS.toast('Add at least two options'); return; }
    if (!crit.length) { OS.toast('Give at least one thing that matters a weight above 0'); return; }
    save((d) => {
      const old = d.dec || {}, sc = opts.map((o) => crit.map((c) => { const oi = (old.opts || []).indexOf(o), ci = (old.crit || []).findIndex((x) => x.n === c.n); return oi >= 0 && ci >= 0 && old.sc && old.sc[oi] && old.sc[oi][ci] != null ? old.sc[oi][ci] : null; }));
      d.dec = { q: String(fd.get('q') || '').trim().slice(0, 120), rev: REV[fd.get('rev')] ? String(fd.get('rev')) : 'partly', opts, crit, sc: sc.every((r) => r.every((v) => v != null)) ? sc : null, chk: old.chk || null, at: old.at || new Date().toISOString() };
    });
    OS.render();
  });
  OS.act('cp-dec-2', (f) => {
    const fd = new FormData(f);
    save((d) => { const D = d.dec; if (!D) return; D.sc = D.opts.map((_, oi) => D.crit.map((_, ci) => clamp(Math.round(num(fd.get(`s${oi}_${ci}`)) || 3), 1, 5))); });
    OS.render();
  });
  OS.act('cp-dec-3', (f) => {
    const fd = new FormData(f);
    save((d) => { const D = d.dec; if (!D) return; D.chk = { b: BIAS.map((_, i) => !!fd.get(`b${i}`)), tm: String(fd.get('tm') || '').slice(0, 120), tmo: String(fd.get('tmo') || '').slice(0, 120), ty: String(fd.get('ty') || '').slice(0, 120), pre: String(fd.get('pre') || '').slice(0, 300), reg: String(fd.get('reg') || '') }; });
    OS.render(); OS.toast('Saved on this device');
  });
  OS.act('cp-dec-4', (f) => {
    const fd = new FormData(f);
    save((d) => {
      const D = d.dec; if (!D) return;
      const pick = D.opts[clamp(Math.round(num(fd.get('pick')) || 0), 0, D.opts.length - 1)], rv = String(fd.get('review') || '');
      d.decisions = (d.decisions || []).concat([{ id: uid(), q: D.q || 'A decision', pick, opts: D.opts, conf: clamp(Math.round(num(fd.get('conf')) || 70), 50, 99), d: dayKey(), review: /^\d{4}-\d{2}-\d{2}$/.test(rv) ? rv : dayKey(addDays(new Date(), 30)), note: String(fd.get('note') || '').trim().slice(0, 160), rev: D.rev, out: null }]).slice(-200);
      delete d.dec;
    });
    OS.render(); OS.toast('Saved to your decision journal');
  });
  OS.act('cp-dec-reset', () => { if (!confirm('Clear this decision and start over?')) return; save((d) => { delete d.dec; }); OS.render(); });
  OS.act('cp-dec-out', (el) => {
    save((d) => { const x = (d.decisions || []).find((y) => y.id === el.dataset.id); if (!x) return; if (el.dataset.o === 'later') x.review = dayKey(addDays(new Date(), 30)); else x.out = el.dataset.o === '1' ? 1 : 0; });
    OS.render();
  });

  OS.compass = {
    read,
    status(s) {
      const G = goalsOf(read()); if (!G.length) return ['Set a goal in any part of life', 'muted'];
      const p = G.reduce((t, g) => t + planned(g), 0), n = G.reduce((t, g) => t + doneWeek(g), 0);
      return [`${G.length} goal${G.length > 1 ? 's' : ''}${p ? ` · ${n} of ${p} actions this week` : ''}`, p && n >= p * 0.6 ? 'good' : 'muted'];
    },
    // dated items for the Care calendar
    calendar() {
      const d = read(), out = [];
      goalsOf(d).forEach((g) => { if (g.due) out.push({ d: g.due, title: `Goal date: ${g.title}`, cat: 'Goal' }); });
      (d.decisions || []).forEach((x) => { if (x.out == null && x.review) out.push({ d: x.review, title: `Look back on a decision: ${x.q}`, cat: 'Decision' }); });
      return out;
    },
    plan: makePlan
  };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — LIFE MANAGER: a personal secretary for tasks, life admin, money and habits ═══
   Today   · a briefing from across Myo (tasks due, overdue, bills and renewals this week, appointments and routines,
             medicine refills, habits, goals, how your body is today), a life-load meter that turns open loops into one
             number with what to do about each, today's top three, capture in plain words ("pay rent on the 1st of
             every month $1,200"), habits with if-then cues, and an evening list for tomorrow.
   Tasks   · inbox, overdue, today, next 7 days, later, no date and waiting on others; an urgent/important matrix;
             batches by context (calls, errands, computer, home); repeats; "Lighten today" moves flexible tasks to the
             quietest days when today holds more than the room you have (less after short sleep or a low HRV).
   Life admin · the register of things that come round again: bills, subscriptions, renewals and documents, home and
             car upkeep, health admin, people's dates and pets; a starter set; a reminder lead time; one calendar file
             with repeats and alarms.
   Money   · your own numbers, organised: fixed costs a month, their share of take-home pay, subscriptions a year with
             a "still worth it?" check, a buffer in months, bills due in 30 days; a bank or card CSV read on this device
             for spending by category and charges that look recurring. No advice, no bank logins, long numbers masked.
   Review  · a weekly review: empty your head, inbox, wins, overdue, the next two weeks, waiting on, admin and money,
             habits, goals and the week's focus.
   Privacy: everything here stays on this device (localStorage "myo-secretary"): never synced, never sent to Myo AI.
   It is in "Download my data" and removed by "Delete my data". Habits stay where they live (the Life page); only
   their if-then cues are kept here. Myo gives no financial, legal or tax advice. */
(function () {
  'use strict';
  const { esc, icon, pill, dayKey, addDays, clamp, uid } = OS;
  const KEY = 'myo-secretary';
  const read = () => { try { const d = JSON.parse(localStorage.getItem(KEY) || '{}'); return d && typeof d === 'object' ? d : {}; } catch { return {}; } };
  const write = (d) => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { OS.toast('This device is out of room, so Myo couldn’t save that.'); } };
  const save = (fn) => { const d = read(); const r = fn(d); write(d); return r; };
  const num = (v) => { if (v == null || v === '') return null; const x = +String(v).replace(/[$,\s]/g, ''); return Number.isFinite(x) ? x : null; };
  const r2 = (v) => Math.round(v * 100) / 100;
  const pad = (n) => String(n).padStart(2, '0');
  const TABS = [['today', 'Today'], ['tasks', 'Tasks'], ['admin', 'Life admin'], ['money', 'Money'], ['review', 'Weekly review'], ['how', 'How it works']];
  const X = { tab: 'today', view: 'list', ctx: 'all', edit: null, redit: null, tip: '' };

  /* ── dates ── */
  const DAYMS = 864e5;
  const Dt = (k) => new Date(`${k}T12:00:00`);
  const diff = (a, b) => Math.round((Dt(a) - Dt(b)) / DAYMS);
  const plus = (k, n) => dayKey(addDays(Dt(k), n));
  // how long you have been waiting, from the local day the task was added
  const waited = (x, k) => { const n = x.at ? diff(k, dayKey(new Date(x.at))) : 0; return n <= 0 ? "since today" : n === 1 ? "for 1 day" : `for ${n} days`; };
  const fmt = (k) => { const d = Dt(k); return d.toLocaleDateString(undefined, d.getFullYear() !== new Date().getFullYear() ? { month: 'short', day: 'numeric', year: 'numeric' } : { month: 'short', day: 'numeric' }); };
  const dueLbl = (k) => { const n = diff(k, dayKey()); return n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : n === -1 ? 'Yesterday' : n < 0 ? `${-n} days late` : n < 7 ? Dt(k).toLocaleDateString(undefined, { weekday: 'long' }) : fmt(k); };
  // for sentences: "today", "tomorrow", "on Friday", "on Jan 5", "2 days late"
  const when = (k) => { const n = diff(k, dayKey()); return n === 0 ? 'today' : n === 1 ? 'tomorrow' : n === -1 ? 'yesterday' : n < 0 ? `${-n} days late` : `on ${dueLbl(k)}`; };
  const money = (v, cents) => { if (v == null || !Number.isFinite(+v)) return '–'; const a = Math.abs(+v); return `${v < 0 ? '−' : ''}$${a.toLocaleString(undefined, { minimumFractionDigits: cents && a % 1 ? 2 : 0, maximumFractionDigits: cents ? 2 : 0 })}`; };
  const mins = (m) => (m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}` : `${m} min`);
  const weekOf = (k) => { const d = Dt(k); return plus(k, -((d.getDay() + 6) % 7)); };

  /* ── repeats: { n, u: d|w|m|y, dom } ── */
  const REPS = [['', 'Does not repeat'], ['1d', 'Every day'], ['1k', 'Every weekday'], ['1w', 'Every week'], ['2w', 'Every 2 weeks'], ['1m', 'Every month'], ['3m', 'Every 3 months'], ['6m', 'Every 6 months'], ['1y', 'Every year'], ['2y', 'Every 2 years'], ['5y', 'Every 5 years'], ['10y', 'Every 10 years']];
  const repOf = (c) => { const m = /^(\d+)([dkwmy])$/.exec(c || ''); return m ? { n: +m[1], u: m[2] } : null; };
  const repCode = (r) => (r ? `${r.n}${r.u}` : '');
  const repTxt = (r) => { if (!r) return ''; const U = { d: ['day', 'days'], k: ['weekday', 'weekdays'], w: ['week', 'weeks'], m: ['month', 'months'], y: ['year', 'years'] }[r.u]; return r.n === 1 ? `Every ${U[0]}` : `Every ${r.n} ${U[1]}`; };
  const perMonth = (r) => (!r ? 0 : r.u === 'd' ? 30.44 / r.n : r.u === 'k' ? 21.74 / r.n : r.u === 'w' ? 4.348 / r.n : r.u === 'm' ? 1 / r.n : 1 / (12 * r.n));
  const RRULE = (r) => (!r ? '' : r.u === 'k' ? 'FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR' : `FREQ=${{ d: 'DAILY', w: 'WEEKLY', m: 'MONTHLY', y: 'YEARLY' }[r.u]};INTERVAL=${r.n}`);
  const isWd = (k) => ![0, 6].includes(Dt(k).getDay());
  function step(k, r) {
    if (!r) return k;
    if (r.u === 'd') return plus(k, r.n);
    if (r.u === 'k') { let c = k, left = r.n; while (left > 0) { c = plus(c, 1); if (isWd(c)) left--; } return c; }
    if (r.u === 'w') return plus(k, 7 * r.n);
    const d = Dt(k), dom = r.dom || d.getDate(), t = new Date(d.getFullYear(), d.getMonth() + (r.u === 'y' ? 12 : 1) * r.n, 1, 12);
    t.setDate(Math.min(dom, new Date(t.getFullYear(), t.getMonth() + 1, 0).getDate()));
    return dayKey(t);
  }
  const anchor = (r, k) => (r && (r.u === 'm' || r.u === 'y') && k ? { ...r, dom: r.dom || Dt(k).getDate() } : r);

  /* ── privacy: long digit runs look like card or account numbers; keep the last four ── */
  const mask = (t) => String(t || '').replace(/\d[\d -]{10,}\d/g, (m) => { const d = m.replace(/\D/g, ''); return d.length >= 12 ? `••••${d.slice(-4)}` : m; });

  /* ── parts of life and contexts ── */
  const LIFE = () => (OS.whole && OS.whole.LIFE) || [];
  const areaName = (k) => (LIFE().find((x) => x[0] === k) || [null, 'General'])[1];
  const CTX = [['calls', 'Calls', /\b(call|phone|ring|text|voicemail|whatsapp)\b/i], ['errands', 'Errands', /\b(buy|pick ?up|drop ?off|return|collect|groceries|grocery|pharmacy|post office|shop for)\b/i], ['computer', 'Computer', /\b(e-?mail|online|pay|book|order|form|apply|renew|file|submit|update|sign up|cancel|reply|invoice|upload|print|transfer)\b/i], ['home', 'Home', /\b(clean|fix|laundry|tidy|repair|wash|vacuum|cook|declutter|garden|mow|dishes|bins?)\b/i]];
  const ctxName = (k) => (CTX.find((c) => c[0] === k) || [null, 'Anywhere'])[1];
  const AREA_RX = [
    ['money', /\b(pay|bill|rent|mortgage|tax(es)?|bank|budget|insurance|invoice|loan|credit|debt|savings?|refund|subscription)\b|\$/i],
    ['prevent', /\b(doctor|dentist|gp|clinic|appointment|prescription|refill|check-?up|screening|vaccine|physio|optician|eye exam)\b/i],
    ['family', /\b(kids?|son|daughter|school|daycare|childcare|parents?|mum|mom|dad|grandma|grandpa|family)\b/i],
    ['people', /\b(friend|birthday|gift|anniversary|wedding|party|catch up)\b/i],
    ['home', /\b(clean|fix|laundry|tidy|repair|vacuum|declutter|garden|mow|dishes|landlord|plumber|boiler|hvac|filter)\b/i],
    ['work', /\b(work|meeting|report|boss|client|deadline|project|presentation|slides|interview|resume|course|study|exam)\b/i],
    ['move', /\b(gym|run|walk|workout|train|swim|yoga|bike)\b/i],
    ['food', /\b(groceries|meal|cook|recipe)\b/i],
    ['ahead', /\b(will|estate|pension|retirement|power of attorney)\b/i],
    ['play', /\b(holiday|vacation|trip|concert|museum|hike)\b/i]
  ];

  /* ── capture in plain words ── */
  const WD = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  const MON = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
  const WORDN = { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 };
  const U = { day: 'd', days: 'd', week: 'w', weeks: 'w', month: 'm', months: 'm', year: 'y', years: 'y' };
  const nextWd = (k, w, incl) => { const g = (w - Dt(k).getDay() + 7) % 7; return plus(k, g === 0 && !incl ? 7 : g); };
  const nextDom = (k, dom) => { const d = Dt(k); for (let i = 0; i < 3; i++) { const t = new Date(d.getFullYear(), d.getMonth() + i, 1, 12); t.setDate(Math.min(dom, new Date(t.getFullYear(), t.getMonth() + 1, 0).getDate())); const c = dayKey(t); if (c >= k) return c; } return k; };
  const ymd = (y, m, dd) => { const t = new Date(y, m, dd, 12); return t.getMonth() === m && t.getDate() === dd ? dayKey(t) : null; };
  const nextMD = (k, m, dd) => { const y = Dt(k).getFullYear(), a = ymd(y, m, dd); return a && a >= k ? a : ymd(y + 1, m, dd); };
  const PRE = '(?:(on|by|before|due(?: on| by)?|from)\\s+)?';
  const MONRX = '(january|february|march|april|may|june|july|august|september|october|november|december|sept|jan|feb|mar|apr|jun|jul|aug|sep|oct|nov|dec)\\b\\.?';
  function parse(raw, base) {
    const k = base || dayKey(), plain = String(raw || '').replace(/\s+/g, ' ').trim(), src = mask(plain);
    let t = ` ${src} `, m, wdRep = null, domRep = null;
    const o = { t: '', due: '', time: '', rep: null, amt: null, imp: false, hard: false, est: null, wait: '', ctx: '', area: '', masked: src !== plain };
    const take = (re) => { const x = re.exec(t); if (x) t = `${t.slice(0, x.index)} ${t.slice(x.index + x[0].length)}`; return x; };
    const hardIf = (p) => { if (p && /by|before|due/i.test(p)) o.hard = true; };
    if (/!/.test(t)) { o.imp = true; t = t.replace(/!+/g, ' '); }
    if (take(/\b(urgent|asap|important|high priority)\b/i)) o.imp = true;
    if (take(/\b(hard deadline|fixed date|deadline)\b/i)) o.hard = true;
    if ((m = take(/\$\s?(\d[\d,]*(?:\.\d{1,2})?)(?!\d)/))) o.amt = num(m[1]);
    else if ((m = take(/\b(\d[\d,]*(?:\.\d{1,2})?)\s?(?:dollars|usd)\b/i))) o.amt = num(m[1]);
    // time of day
    if ((m = take(/(?:\bat |@ ?)?\b(\d{1,2})(?::(\d{2}))?\s?(am|pm|a\.m\.|p\.m\.)(?=[\s,.;]|$)/i)) && +m[1] >= 1 && +m[1] <= 12) { let h = +m[1] % 12; if (/p/i.test(m[3])) h += 12; o.time = `${pad(h)}:${m[2] || '00'}`; }
    else if ((m = take(/(?:\bat |@ ?)?\b([01]?\d|2[0-3]):([0-5]\d)\b/i))) o.time = `${pad(+m[1])}:${m[2]}`;
    else if (take(/\b(?:at )?noon\b/i)) o.time = '12:00';
    else if ((m = take(/\bat (\d{1,2})\b(?!\s*(?:days?|weeks?|%|[/.:]))/i)) && +m[1] >= 1 && +m[1] <= 12) o.time = `${pad(+m[1] <= 7 ? +m[1] + 12 : +m[1])}:00`;
    // how long it takes
    if ((m = take(/\b(?:for |takes |~)?(\d+(?:\.\d+)?)\s?(?:h|hr|hrs|hours?)\b/i))) o.est = clamp(Math.round(+m[1] * 60), 5, 960);
    else if ((m = take(/\b(?:for |takes |~)?(\d+)\s?(?:m|min|mins|minutes?)\b/i))) o.est = clamp(+m[1], 1, 960);
    // repeats
    if ((m = take(/\bevery (\d+|other) (days?|weeks?|months?|years?)\b/i))) o.rep = { n: m[1].toLowerCase() === 'other' ? 2 : clamp(+m[1], 1, 99), u: U[m[2].toLowerCase()] };
    else if ((m = take(/\b(?:on )?the (\d{1,2})(?:st|nd|rd|th)?(?: day)? of (?:every|each|the) month\b/i))) { o.rep = { n: 1, u: 'm' }; domRep = clamp(+m[1], 1, 31); }
    else if ((m = take(/\b(?:every (sunday|monday|tuesday|wednesday|thursday|friday|saturday)s?|(?:on )?(sunday|monday|tuesday|wednesday|thursday|friday|saturday)s)\b/i))) { o.rep = { n: 1, u: 'w' }; wdRep = WD.indexOf((m[1] || m[2]).toLowerCase()); }
    if (!o.rep && (m = take(/\bevery (day|week|month|year|quarter|weekday)\b/i))) { const w = m[1].toLowerCase(); o.rep = w === 'quarter' ? { n: 3, u: 'm' } : w === 'weekday' ? { n: 1, u: 'k' } : { n: 1, u: U[w] }; }
    else if (!o.rep && (m = take(/\b(daily|weekly|fortnightly|biweekly|monthly|quarterly|yearly|annually)\b/i))) o.rep = { daily: { n: 1, u: 'd' }, weekly: { n: 1, u: 'w' }, fortnightly: { n: 2, u: 'w' }, biweekly: { n: 2, u: 'w' }, monthly: { n: 1, u: 'm' }, quarterly: { n: 3, u: 'm' }, yearly: { n: 1, u: 'y' }, annually: { n: 1, u: 'y' } }[m[1].toLowerCase()];
    // dates
    const R = (s) => new RegExp(s, 'i');
    if ((m = take(R(`\\b${PRE}(\\d{4})-(\\d{2})-(\\d{2})\\b`)))) { o.due = ymd(+m[2], +m[3] - 1, +m[4]) || ''; hardIf(m[1]); }
    else if ((m = take(R(`\\b${PRE}(\\d{1,2})/(\\d{1,2})(?:/(\\d{2,4}))?\\b`)))) { let y = m[4] ? +m[4] : null; if (y && y < 100) y += 2000; o.due = (y ? ymd(y, +m[2] - 1, +m[3]) : nextMD(k, +m[2] - 1, +m[3])) || ''; hardIf(m[1]); }
    else if ((m = take(R(`\\b${PRE}${MONRX} (\\d{1,2})(?:st|nd|rd|th)?(?:,? (\\d{4}))?\\b`)))) { const mo = MON.indexOf(m[2].slice(0, 3).toLowerCase()); o.due = (m[4] ? ymd(+m[4], mo, +m[3]) : nextMD(k, mo, +m[3])) || ''; hardIf(m[1]); }
    else if ((m = take(R(`\\b${PRE}(?:the )?(\\d{1,2})(?:st|nd|rd|th)? (?:of )?${MONRX}(?:,? (\\d{4}))?\\b`)))) { const mo = MON.indexOf(m[3].slice(0, 3).toLowerCase()); o.due = (m[4] ? ymd(+m[4], mo, +m[2]) : nextMD(k, mo, +m[2])) || ''; hardIf(m[1]); }
    else if ((m = take(R(`\\b${PRE}(today|tonight|this evening)\\b`)))) { o.due = k; if (/night|evening/i.test(m[2]) && !o.time) o.time = '19:00'; hardIf(m[1]); }
    else if ((m = take(R(`\\b${PRE}(?:the )?day after tomorrow\\b`)))) { o.due = plus(k, 2); hardIf(m[1]); }
    else if ((m = take(R(`\\b${PRE}(tomorrow|tmrw|tmr)\\b`)))) { o.due = plus(k, 1); hardIf(m[1]); }
    else if ((m = take(/\bin (\d+|a|an|one|two|three|four|five|six|seven|eight|nine|ten) (days?|weeks?|months?)\b/i))) { const n = WORDN[m[1].toLowerCase()] || +m[1], u = U[m[2].toLowerCase()]; o.due = u === 'd' ? plus(k, n) : u === 'w' ? plus(k, 7 * n) : step(k, { n, u: 'm' }); }
    else if ((m = take(R(`\\b${PRE}(?:the )?end of (?:the )?month\\b`)))) { const d = Dt(k); o.due = dayKey(new Date(d.getFullYear(), d.getMonth() + 1, 0, 12)); hardIf(m[1]); }
    else if ((m = take(R(`\\b${PRE}(?:the )?end of (?:the )?week\\b`)))) { o.due = nextWd(k, 5, true); hardIf(m[1]); }
    else if (take(/\bnext week\b/i)) o.due = nextWd(k, 1, false);
    else if (take(/\bnext month\b/i)) { const d = Dt(k); o.due = dayKey(new Date(d.getFullYear(), d.getMonth() + 1, 1, 12)); }
    else if (take(/\b(?:this |at the |on the |over the )?weekend\b/i)) o.due = nextWd(k, 6, true);
    else if ((m = take(R(`\\b${PRE}(?:(?:this|next) )?(sunday|monday|tuesday|wednesday|thursday|friday|saturday)\\b`)))) { o.due = nextWd(k, WD.indexOf(m[2].toLowerCase()), false); hardIf(m[1]); }
    else if ((m = take(/\b(on|by|before|next|this) (mon|tue|tues|wed|thu|thur|thurs|fri|sat|sun)\b\.?/i))) { o.due = nextWd(k, ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'].indexOf(m[2].slice(0, 3).toLowerCase()), false); hardIf(m[1]); }
    else if ((m = take(R(`\\b${PRE}the (\\d{1,2})(?:st|nd|rd|th)\\b`)))) { o.due = nextDom(k, clamp(+m[2], 1, 31)); hardIf(m[1]); }
    // the rest of the sentence
    const C = CTX.find((c) => c[2].test(src)), A = AREA_RX.find((a) => a[1].test(src));
    o.ctx = C ? C[0] : ''; o.area = A ? A[0] : o.amt != null ? 'money' : '';
    if ((m = /\bwaiting (?:on|for) @?([^\s,.;]+)/i.exec(src))) o.wait = m[1];
    let ti = t.replace(/\s+/g, ' ').trim().replace(/[\s,;:–-]+$/, '').replace(/^(on|by|at|due|the|and)\s+/i, '');
    while (/\s(on|by|at|every|due|before|from|in|for|the|and|of|is|are)$/i.test(ti)) ti = ti.replace(/\s+\S+$/, '');
    ti = ti.replace(/[\s,;:–-]+$/, '').trim() || src;
    o.t = ti.charAt(0).toUpperCase() + ti.slice(1);
    if (domRep) { o.due = o.due || nextDom(k, domRep); o.rep.dom = domRep; }
    else if (wdRep != null) o.due = o.due || nextWd(k, wdRep, true);
    else if (o.rep && !o.due) o.due = o.rep.u === 'k' && !isWd(k) ? step(k, o.rep) : k;
    if (o.time && !o.due) { const now = new Date(), [hh, mm] = o.time.split(':').map(Number); o.due = hh * 60 + mm > now.getHours() * 60 + now.getMinutes() ? k : plus(k, 1); }
    o.rep = anchor(o.rep, o.due);
    return o;
  }
  const describe = (o) => [o.due ? `${dueLbl(o.due)}${o.time ? ` at ${o.time}` : ''}` : 'no date, so it goes to the inbox', o.rep ? repTxt(o.rep).toLowerCase() : '', o.amt != null ? money(o.amt, true) : '', o.est ? mins(o.est) : '', o.imp ? 'important' : '', o.hard ? 'fixed date' : '', o.ctx ? ctxName(o.ctx) : '', o.area ? areaName(o.area) : '', o.wait ? `waiting on ${o.wait}` : ''].filter(Boolean).join(' · ');
  const mkTask = (o, extra = {}) => ({ id: uid(), t: String(o.t || '').slice(0, 120), due: o.due || '', time: o.time || '', rep: o.rep || null, amt: o.amt ?? null, est: o.est ?? null, imp: !!o.imp, hard: !!o.hard, wait: o.wait || '', ctx: o.ctx || '', area: o.area || '', note: '', inbox: !o.due && !o.ctx && !o.wait, star: false, moved: 0, at: new Date().toISOString(), done: null, ...extra });

  /* ── tasks ── */
  const tasks = (d) => d.tasks || [];
  const open = (d) => tasks(d).filter((x) => !x.done);
  const est = (x) => x.est || 15;
  function score(x, k) {
    let v = 0; const dd = x.due ? diff(x.due, k) : null;
    if (dd != null) v += dd < 0 ? 50 + Math.min(20, -dd * 2) : dd === 0 ? 40 : dd <= 2 ? 22 : dd <= 7 ? 10 : 2;
    if (x.imp) v += 25; if (x.hard) v += 10; if (x.star) v += 100; if (x.wait) v -= 40; if (x.est && x.est <= 2) v += 6;
    return v;
  }
  const byDue = (a, b) => (a.due || '9999').localeCompare(b.due || '9999') || (a.time || '99').localeCompare(b.time || '99') || score(b, dayKey()) - score(a, dayKey());
  function complete(x) {
    const k = dayKey(); x.log = (x.log || []).concat([k]).slice(-60);
    if (x.rep && x.due) { let n = step(x.due, x.rep); while (n <= k) n = step(n, x.rep); x.due = n; x.moved = 0; return 'next'; }
    x.done = k; return 'done';
  }
  const urgent = (x, k) => !!x.due && x.due <= plus(k, 2);

  /* ── how much room today ── */
  function body(s) {
    const V = s.vitals || {}, M = ((s.life && s.life.mood) || {})[dayKey()] || {}, why = []; let f = 1;
    if (num(V.sleepH) != null && V.sleepH < 6) { f = Math.min(f, 0.75); why.push(`you slept ${V.sleepH} h`); }
    if (num(V.hrv) != null && num(V.hrvBase) && V.hrv < V.hrvBase * 0.85) { f = Math.min(f, 0.8); why.push('your HRV is below your baseline'); }
    if (num(M.stress) != null && M.stress >= 4) { f = Math.min(f, 0.85); why.push('stress is high today'); }
    return { f, why };
  }
  const ROOM = { wd: 90, we: 150 };
  function room(s, d, k = dayKey()) {
    const C = d.room || ROOM, base = [0, 6].includes(Dt(k).getDay()) ? C.we : C.wd;
    if (k !== dayKey()) return base;
    const H = new Date().getHours() + new Date().getMinutes() / 60, left = H < 8 ? 1 : clamp((22 - H) / 14, 0, 1);
    return Math.round((base * left * body(s).f) / 5) * 5;
  }
  function load(s, d) {
    const k = dayKey(), T = open(d), act = T.filter((x) => !x.wait && !x.inbox);
    const late = act.filter((x) => x.due && x.due < k), today = act.filter((x) => x.due === k), inbox = T.filter((x) => x.inbox), wait = T.filter((x) => x.wait);
    const Rs = (d.resp || []).filter((r) => !r.off && r.next), rlate = Rs.filter((r) => r.next < k), rsoon = Rs.filter((r) => r.next >= k && diff(r.next, k) <= 7);
    const need = Math.round([...late, ...today].reduce((t, x) => t + est(x), 0) * 1.25), cap = room(s, d);
    const rev = d.review && d.review.last ? diff(k, d.review.last) : null;
    const pts = late.length * 8 + rlate.length * 8 + today.length * 3 + rsoon.length * 3 + inbox.length * 2 + wait.length + Math.max(0, T.length - 25) * 0.5 + (rev == null ? (T.length > 8 ? 6 : 0) : rev > 10 ? 6 : 0) + Math.max(0, need - cap) / 10;
    const v = Math.round(clamp(pts, 0, 100)), band = v < 15 ? ['Light', 'good'] : v < 35 ? ['Manageable', 'good'] : v < 60 ? ['Heavy', 'warn'] : ['Overloaded', 'bad'];
    const two = act.filter((x) => x.est && x.est <= 2), batch = CTX.map(([c, n]) => [n, act.filter((x) => x.ctx === c && x.due && x.due <= plus(k, 7)).length]).filter(([, n]) => n >= 3);
    const flex = [...late, ...today].filter((x) => !x.hard && !x.imp && !x.star), stuck = act.filter((x) => (x.moved || 0) >= 3);
    return { v, band, late, today, inbox, wait, rlate, rsoon, need, cap, rev, two, batch, flex, stuck, n: T.length };
  }
  function lighten(s, d) {
    const k = dayKey(), L = load(s, d); let over = L.need - L.cap;
    const flex = L.flex.sort((a, b) => score(a, k) - score(b, k)), dayMin = {}, moved = [];
    for (let i = 1; i <= 7; i++) { const dk = plus(k, i); dayMin[dk] = open(d).filter((x) => x.due === dk).reduce((t, x) => t + est(x), 0); }
    for (const x of flex) {
      if (over <= 0) break;
      const tgt = Object.keys(dayMin).sort((a, b) => dayMin[a] / Math.max(30, room(s, d, a)) - dayMin[b] / Math.max(30, room(s, d, b)) || a.localeCompare(b))[0];
      x.due = tgt; x.moved = (x.moved || 0) + 1; dayMin[tgt] += est(x); over -= est(x) * 1.25; moved.push(x);
    }
    return moved;
  }
  function top3(d) {
    const k = dayKey();
    return open(d).filter((x) => !x.wait && !x.inbox && (x.star || x.imp || (x.due && x.due <= plus(k, 2)))).sort((a, b) => score(b, k) - score(a, k) || byDue(a, b)).slice(0, 3);
  }

  /* ── life admin ── */
  const KINDS = [['bill', 'Bills'], ['sub', 'Subscriptions'], ['renew', 'Renewals and documents'], ['upkeep', 'Home and car upkeep'], ['health', 'Health admin'], ['people', 'Birthdays and dates'], ['pets', 'Pets'], ['other', 'Other']];
  const kindName = (k) => (KINDS.find((x) => x[0] === k) || KINDS[7])[1];
  const LEADS = [[0, 'On the day'], [1, '1 day before'], [3, '3 days before'], [7, 'A week before'], [14, 'Two weeks before'], [30, 'A month before'], [60, 'Two months before']];
  const WHO = [['me', 'Me'], ['shared', 'Shared'], ['other', 'Someone else']];
  const STARTER = [
    ['Renting', [['Rent', 'bill', '1m'], ['Renters insurance', 'renew', '1y'], ['Lease renewal', 'renew', '1y'], ['Test the smoke alarms', 'upkeep', '1m']]],
    ['Owning a home', [['Mortgage', 'bill', '1m'], ['Home insurance', 'renew', '1y'], ['Property tax', 'bill', '6m'], ['Change the HVAC filter', 'upkeep', '3m'], ['Clean the gutters', 'upkeep', '6m'], ['Smoke alarm batteries', 'upkeep', '1y']]],
    ['Utilities and phone', [['Electricity', 'bill', '1m'], ['Water', 'bill', '1m'], ['Internet', 'bill', '1m'], ['Phone plan', 'bill', '1m']]],
    ['A car', [['Car insurance', 'renew', '6m'], ['Car registration', 'renew', '1y'], ['Oil change', 'upkeep', '6m'], ['Tire rotation', 'upkeep', '6m'], ['Driver’s license renewal', 'renew', '']]],
    ['Health admin', [['Dental check-up', 'health', '6m'], ['Eye exam', 'health', '1y'], ['Yearly physical', 'health', '1y'], ['Health insurance open enrollment', 'renew', '1y'], ['Use FSA money before it expires', 'health', '1y']]],
    ['Money and documents', [['File taxes', 'renew', '1y'], ['Check my credit reports', 'renew', '1y'], ['Review my subscriptions', 'renew', '6m'], ['Passport renewal', 'renew', '10y'], ['Review my will and beneficiaries', 'renew', '2y'], ['Back up my phone photos', 'upkeep', '1m']]],
    ['Family and pets', [['School forms and fees', 'other', '1y'], ['Vet check-up', 'pets', '1y'], ['Flea and tick treatment', 'pets', '1m'], ['Pet insurance', 'pets', '1y']]]
  ];
  const resp = (d) => (d.resp || []).filter((r) => !r.off);
  function occur(r, days) {
    if (!r.next) return [];
    const k = dayKey(), until = plus(k, days), out = []; let n = r.next, i = 0;
    while (n <= until && i < 12) { out.push(n); if (!r.rep) break; n = step(n, r.rep); i++; }
    return out;
  }
  function paid(r) {
    const k = dayKey(); r.log = (r.log || []).concat([k]).slice(-60);
    if (!r.rep || !r.next) { r.off = k; return 'off'; }
    let n = step(r.next, r.rep); while (n < k) n = step(n, r.rep); r.next = n; return 'next';
  }

  /* ── money ── */
  // repeating costs: life-admin items with an amount, plus repeating tasks with an amount ("pay rent every month $1,200")
  // unless a life-admin item with an amount already covers the same thing
  const words = (t) => new Set(String(t).toLowerCase().split(/[^a-z]+/).filter((w) => w.length > 2 && !["pay", "the", "for", "bill", "and", "my"].includes(w)));
  const fixedMonth = (d) => {
    const R = resp(d).filter((r) => r.amt != null && r.rep && !r.cancel), RW = R.map((r) => words(r.n));
    const T = open(d).filter((x) => x.amt != null && x.rep && !RW.some((w) => [...words(x.t)].some((v) => w.has(v))));
    return R.reduce((t, r) => t + r.amt * perMonth(r.rep), 0) + T.reduce((t, x) => t + x.amt * perMonth(x.rep), 0);
  };
  const subsYear = (d) => resp(d).filter((r) => r.kind === 'sub' && r.amt != null && r.rep).reduce((t, r) => t + r.amt * perMonth(r.rep) * 12, 0);
  const USED = [['often', 'Often'], ['some', 'Sometimes'], ['rarely', 'Rarely'], ['never', 'Not at all']];
  const CATS = [
    ['housing', 'Rent and housing', /\b(rent|mortgage|landlord|property|hoa|letting)\b/i],
    ['utilities', 'Utilities and phone', /\b(electric|energy|power|water|utility|utilities|internet|broadband|comcast|xfinity|verizon|at&t|t-mobile|tmobile|spectrum|phone)\b/i],
    ['subs', 'Subscriptions', /\b(netflix|spotify|hulu|disney|hbo|apple\.com|icloud|google storage|youtube|prime video|amazon prime|audible|patreon|adobe|microsoft|dropbox|chatgpt|openai|subscription|membership|gym|fitness)\b/i],
    ['groceries', 'Groceries', /\b(grocery|groceries|supermarket|whole foods|trader joe|kroger|safeway|aldi|lidl|costco|publix|wegmans|heb|food lion|tesco|sainsbury)\b/i],
    ['eating', 'Eating out and coffee', /\b(restaurant|cafe|café|coffee|starbucks|dunkin|mcdonald|burger|pizza|chipotle|subway|doordash|uber eats|ubereats|grubhub|deliveroo|bar|pub|grill|taco|sushi|bakery)\b/i],
    ['transport', 'Transport and fuel', /\b(uber|lyft|taxi|transit|metro|mta|rail|amtrak|bus|parking|toll|shell|chevron|exxon|mobil|bp|fuel|gas station|petrol|ev charg)\b/i],
    ['health', 'Health and pharmacy', /\b(pharmacy|cvs|walgreens|rite aid|doctor|dental|dentist|clinic|hospital|medical|health|optician|vision|therapy|lab)\b/i],
    ['insurance', 'Insurance', /\b(insurance|geico|progressive|state farm|allstate|aetna|cigna|blue cross|lemonade)\b/i],
    ['shopping', 'Shopping', /\b(amazon|amzn|ebay|etsy|walmart|target|store|shop|best buy|ikea|home depot|lowe'?s|apparel|clothing)\b/i],
    ['fun', 'Fun and entertainment', /\b(cinema|movie|theatre|theater|concert|ticketmaster|tickets?|steam|playstation|xbox|nintendo)\b/i],
    ['travel', 'Travel', /\b(airline|airlines|hotel|airbnb|booking\.com|expedia|delta|united air|american air|southwest|jetblue|marriott|hilton)\b/i],
    ['cash', 'Cash and transfers out', /\b(atm|cash|withdrawal|transfer|zelle|venmo|paypal|cash app|wire)\b/i],
    ['fees', 'Fees and interest', /\b(fee|interest|overdraft|late charge)\b/i]
  ];
  const catName = (c) => (c === 'income' ? 'Money in' : (CATS.find((x) => x[0] === c) || [null, 'Other'])[1]);
  const catOf = (desc, amt) => (amt > 0 ? 'income' : (CATS.find((c) => c[2].test(desc)) || ['other'])[0]);
  function csvRows(text) {
    const first = (text.split(/\r?\n/).find((l) => l.trim()) || ''), dl = [',', ';', '\t'].map((c) => [c, first.split(c).length]).sort((a, b) => b[1] - a[1])[0][0];
    const rows = []; let row = [], f = '', q = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) { if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
      else if (c === '"') q = true;
      else if (c === dl) { row.push(f); f = ''; }
      else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(f); rows.push(row); row = []; f = ''; }
      else f += c;
    }
    if (f || row.length) { row.push(f); rows.push(row); }
    return rows.filter((r) => r.some((c) => c.trim()));
  }
  const amtOf = (v) => { if (v == null) return null; let s = String(v).trim(); if (!s) return null; let neg = /^\(.*\)$/.test(s) || /-$/.test(s) || /\bDR\b/i.test(s); s = s.replace(/[()$£€,\s]|CR|DR/gi, '').replace(/-$/, ''); if (s.startsWith('-')) { neg = !neg; s = s.slice(1); } const x = +s; return Number.isFinite(x) && s !== '' ? (neg ? -x : x) : null; };
  function dateOf(v) {
    const s = String(v || '').trim(); let m;
    if ((m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(s))) return ymd(+m[1], +m[2] - 1, +m[3]);
    if ((m = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2,4})/.exec(s))) { let y = +m[3]; if (y < 100) y += 2000; const a = +m[1], b = +m[2]; return a > 12 ? ymd(y, b - 1, a) : ymd(y, a - 1, b); }
    const t = Date.parse(s); return Number.isFinite(t) ? dayKey(new Date(t)) : null;
  }
  function importCSV(text) {
    const rows = csvRows(text), hi = rows.slice(0, 20).findIndex((r) => r.some((c) => /date/i.test(c)) && r.some((c) => /amount|debit|credit|withdraw|deposit|paid out|paid in|money out|money in/i.test(c)));
    if (hi < 0) return { err: 'Myo couldn’t find a header row with a date and an amount. Export the file as CSV from your bank’s website and try again.' };
    const H = rows[hi].map((c) => c.trim().toLowerCase()), col = (re, not) => H.findIndex((h) => re.test(h) && !(not && not.test(h)));
    const cd = col(/date/, /value date|post(ed|ing) date/) >= 0 ? col(/date/, /value date|post(ed|ing) date/) : col(/date/);
    const cs = col(/description|merchant|payee|details|memo|narrative|name|reference|transaction/, /date|type|id$|amount|category|balance/);
    const ca = col(/amount/, /balance/), cdb = col(/debit|withdraw|paid out|money out/), ccr = col(/credit|deposit|paid in|money in/, /card|limit/);
    if (cd < 0 || (ca < 0 && cdb < 0 && ccr < 0)) return { err: 'Myo found the header but not a date and an amount column.' };
    let tx = rows.slice(hi + 1).map((r) => {
      const d = dateOf(r[cd]); if (!d) return null;
      const a = ca >= 0 ? amtOf(r[ca]) : (amtOf(r[ccr]) || 0) - Math.abs(amtOf(r[cdb]) || 0); if (a == null || a === 0) return null;
      const desc = mask(String(cs >= 0 ? r[cs] : r.filter((_, i) => i !== cd && i !== ca).join(' ')).replace(/\s+/g, ' ').trim()).replace(/\d{6,}/g, (x) => `••${x.slice(-4)}`).slice(0, 70);
      return { d, desc, amt: r2(a) };
    }).filter(Boolean);
    if (!tx.length) return { err: 'Myo read the file but found no transactions in it.' };
    // card statements list spending as positive amounts: if most are positive and there's a single amount column, flip
    const flip = ca >= 0 && tx.filter((x) => x.amt > 0).length / tx.length > 0.7;
    if (flip) tx = tx.map((x) => ({ ...x, amt: -x.amt }));
    const last = tx.reduce((a, x) => (x.d > a ? x.d : a), '0000'), from = plus(last, -400);
    tx = tx.filter((x) => x.d >= from).sort((a, b) => a.d.localeCompare(b.d)).slice(-3000).map((x) => ({ ...x, cat: catOf(x.desc, x.amt) }));
    return { tx, flip };
  }
  const merch = (s) => String(s).split(',')[0].toLowerCase().replace(/••\d+|\d+/g, ' ').replace(/[^a-z& ]/g, ' ').replace(/\b(pos|debit|card|purchase|recurring|payment|online|ach|www|com|inc|llc|ltd|co|us|usa|sq|tst|pp)\b/g, ' ').replace(/\s+/g, ' ').trim().split(' ').slice(0, 3).join(' ');
  const median = (a) => { const s = [...a].sort((x, y) => x - y), n = s.length; return n ? (n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2) : 0; };
  // everyday spending repeats too (groceries every week) but is not a bill to be reminded of
  const HABIT = new Set(['groceries', 'eating', 'transport', 'shopping', 'cash', 'fun', 'income']);
  function recurring(d) {
    const M = d.money || {}, tx = M.tx || [], G = {}, have = resp(d).map((r) => r.n.toLowerCase()), skip = new Set(M.dismiss || []);
    tx.filter((x) => x.amt < 0).forEach((x) => { const k = merch(x.desc); if (k.length >= 3) (G[k] = G[k] || []).push(x); });
    return Object.entries(G).map(([k, L]) => {
      if (L.length < 2 || skip.has(k) || L.filter((x) => HABIT.has(x.cat)).length > L.length / 2 || have.some((h) => h.includes(k) || k.includes(h))) return null;
      const gaps = L.slice(1).map((x, i) => diff(x.d, L[i].d)).filter((g) => g > 0), med = median(gaps), amts = L.map((x) => -x.amt), mean = amts.reduce((a, b) => a + b, 0) / amts.length;
      const sd = Math.sqrt(amts.reduce((a, b) => a + (b - mean) ** 2, 0) / amts.length);
      let rep = null;
      if (med >= 26 && med <= 35) rep = { n: 1, u: 'm' }; else if (med >= 6 && med <= 8 && L.length >= 3) rep = { n: 1, u: 'w' }; else if (med >= 13 && med <= 16 && L.length >= 3) rep = { n: 2, u: 'w' }; else if (med >= 350 && med <= 380) rep = { n: 1, u: 'y' };
      if (!rep || !gaps.length || sd / mean > 0.2 || gaps.some((g) => Math.abs(g - med) > med * 0.4)) return null;
      const last = L[L.length - 1], name = k.replace(/\b\w/g, (c) => c.toUpperCase());
      return { k, name, amt: r2(-last.amt), rep: anchor(rep, last.d), last: last.d, next: step(last.d, anchor(rep, last.d)), n: L.length, kind: last.cat === 'subs' ? 'sub' : 'bill' };
    }).filter(Boolean).sort((a, b) => b.amt * perMonth(b.rep) - a.amt * perMonth(a.rep)).slice(0, 12);
  }
  function spend(d) {
    const tx = ((d.money || {}).tx) || []; if (!tx.length) return null;
    const end = tx[tx.length - 1].d, start = plus(end, -29), pstart = plus(end, -59), first = tx[0].d;
    const cur = tx.filter((x) => x.d >= start && x.amt < 0), prev = first <= pstart ? tx.filter((x) => x.d >= pstart && x.d < start && x.amt < 0) : null;
    const by = {}; cur.forEach((x) => { by[x.cat] = (by[x.cat] || 0) + -x.amt; });
    const total = cur.reduce((t, x) => t - x.amt, 0), inn = tx.filter((x) => x.d >= start && x.amt > 0).reduce((t, x) => t + x.amt, 0);
    return { start, end, total, inn, prev: prev ? prev.reduce((t, x) => t - x.amt, 0) : null, cats: Object.entries(by).sort((a, b) => b[1] - a[1]), n: tx.length, first };
  }

  /* ── what else Myo knows today ── */
  function brief(s, d) {
    const k = dayKey(), L = load(s, d), out = [];
    const tm = L.today.reduce((t, x) => t + est(x), 0);
    out.push(['check', L.today.length ? `${L.today.length} task${L.today.length > 1 ? 's' : ''} due today, about ${mins(tm)}` : 'Nothing due today', 'tasks']);
    if (L.late.length) out.push(['alert', `${L.late.length} overdue`, 'tasks', 'warn']);
    const R = resp(d).filter((r) => r.next && r.next <= plus(k, 7)).sort((a, b) => a.next.localeCompare(b.next));
    if (R.length) out.push(['calendar', `${R.slice(0, 3).map((r) => `${r.n}${r.amt != null ? ` ${money(r.amt)}` : ''} ${r.next < k ? `(${when(r.next)})` : when(r.next)}`).join(', ')}${R.length > 3 ? ` and ${R.length - 3} more` : ''}`, 'admin', R.some((r) => r.next < k) ? 'warn' : null]);
    if (OS.care) { try { const E = OS.care.upcoming(s, 0).filter((e) => e.d === k && e.go !== 'secretary'); const ap = E.filter((e) => e.cat !== 'Routine'), ro = E.filter((e) => e.cat === 'Routine'); if (ap.length) out.push(['calendar', ap.slice(0, 3).map((e) => `${e.title}${e.time ? ` at ${e.time}` : ''}`).join(', '), 'care']); if (ro.length) out.push(['rotate', `${ro.length} routine${ro.length > 1 ? 's' : ''} today`, 'care']); } catch { /* the calendar never blocks the brief */ } }
    if (OS.meds) { try { const m = OS.meds.status(s); if (m && m[1] === 'warn') out.push(['meds', m[0], 'meds', 'warn']); } catch { /* optional */ } }
    const H = (s.life && s.life.habits) || []; if (H.length) { const n = H.filter((h) => (h.log || {})[k]).length; out.push(['target', `${n} of ${H.length} habit${H.length > 1 ? 's' : ''} ticked today`, null]); }
    if (OS.compass) { try { const c = OS.compass.status(s); if (c && !/^Set a goal/.test(c[0])) out.push(['compass', `Goals: ${c[0]}`, 'compass']); } catch { /* optional */ } }
    const B = body(s); if (B.why.length) out.push(['heart', `Go easier today: ${B.why.join(', ')}. Myo counts less room for tasks.`, null, 'warn']);
    return out;
  }

  /* ── pieces ── */
  const chip = (t, cls = '') => `<span class="sx-chip${cls ? ` ${cls}` : ''}">${t}</span>`;
  function taskRow(x, k, opts = {}) {
    const late = x.due && x.due < k, chips = [
      x.due ? chip(`${esc(dueLbl(x.due))}${x.time ? ` ${esc(x.time)}` : ''}`, late ? 'late' : '') : '',
      x.rep ? chip(`${icon('rotate', 11)} ${esc(repTxt(x.rep))}`) : '', x.amt != null ? chip(esc(money(x.amt, true))) : '', x.est ? chip(esc(mins(x.est))) : '',
      x.imp ? chip('Important', 'imp') : '', x.hard ? chip('Fixed date') : '', x.ctx ? chip(esc(ctxName(x.ctx))) : '', x.area ? chip(esc(areaName(x.area))) : '',
      x.wait ? chip(`Waiting on ${esc(x.wait)} ${waited(x, k)}`) : '', (x.moved || 0) >= 3 ? chip(`Moved ${x.moved} times`, 'late') : '', x.est && x.est <= 2 ? chip('Two minutes: do it now', 'imp') : ''
    ].filter(Boolean).join('');
    return `<li class="sx-task${x.star ? ' star' : ''}"><button class="sx-tick" data-act="sx-done" data-id="${esc(x.id)}" aria-label="Done: ${esc(x.t)}">${icon('check', 14)}</button>
      <div class="sx-tb"><span class="sx-tt">${esc(x.t)}</span>${chips ? `<span class="sx-chips">${chips}</span>` : ''}${x.note ? `<span class="fine block">${esc(x.note)}</span>` : ''}</div>
      ${opts.min ? '' : `<span class="sx-ta"><button class="icon-btn" data-act="sx-star" data-id="${esc(x.id)}" aria-pressed="${!!x.star}" aria-label="${x.star ? 'Remove from' : 'Add to'} today’s top three">${x.star ? '★' : '☆'}</button>
      ${x.due === k && !x.inbox ? `<button class="btn ghost sm" data-act="sx-move" data-id="${esc(x.id)}" data-n="1">Tomorrow</button>` : `<button class="btn ghost sm" data-act="sx-move" data-id="${esc(x.id)}" data-n="0">Today</button>`}
      <button class="btn ghost sm" data-act="sx-edit" data-id="${esc(x.id)}">Edit</button><button class="icon-btn" data-act="sx-del" data-id="${esc(x.id)}" aria-label="Delete ${esc(x.t)}">${icon('x', 14)}</button></span>`}</li>`;
  }
  const capture = (id, ph) => `<form data-submit="sx-cap" class="sx-cap"><label class="sr" for="${id}">Add anything, the way you’d say it</label>
      <input id="${id}" name="q" class="sx-q" autocomplete="off" maxlength="200" placeholder="${esc(ph)}"><button class="btn">${icon('plus', 16)} Add</button></form>
      <p class="fine sx-prev" aria-live="polite">Try “pay rent on the 1st of every month $1,200”, “call the dentist tomorrow at 10am” or “renew passport by March 1 !”.</p>`;
  function roomForm(d) {
    const C = d.room || ROOM;
    return `<form data-submit="sx-room" class="sx-room"><span class="small">Room for tasks each day</span>
      <label class="field" for="sx-rwd"><span>Weekdays (minutes)</span><input id="sx-rwd" name="wd" type="number" min="0" max="720" step="15" value="${C.wd}"></label>
      <label class="field" for="sx-rwe"><span>Weekends (minutes)</span><input id="sx-rwe" name="we" type="number" min="0" max="720" step="15" value="${C.we}"></label>
      <button class="btn ghost sm">Save</button></form>`;
  }

  /* ── Today ── */
  function todayTab(s, d) {
    const k = dayKey(), L = load(s, d), B = brief(s, d), T3 = top3(d), F = d.focus && d.focus.w === weekOf(k) ? open(d).filter((x) => (d.focus.ids || []).includes(x.id)) : [];
    const h = new Date().getHours(), hi = h < 5 ? 'Late night' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
    const tips = [];
    if (L.late.length) tips.push(`<li><b>${L.late.length} overdue.</b> For each one: do it, give it an honest new date, or drop it. Unfinished tasks keep tugging at attention until they have a plan.</li>`);
    if (L.rlate.length) tips.push(`<li><b>${L.rlate.map((r) => esc(r.n)).slice(0, 3).join(', ')}</b> ${L.rlate.length > 1 ? 'are' : 'is'} past due on <button class="linklike" data-act="sx-tab" data-t="admin">Life admin</button>.</li>`);
    if (L.need > L.cap && L.flex.length) tips.push(`<li>${L.cap ? `<b>Today holds about ${mins(L.need)}</b> (estimates plus a 25% buffer) against about ${mins(L.cap)} of room.` : `<b>The day is nearly done</b> and about ${mins(L.need)} is still on it.`} <button class="btn sm" data-act="sx-lighten">Lighten today</button> moves ${L.flex.length > 1 ? 'flexible tasks' : 'the flexible task'} to the quietest days this week.</li>`);
    if (L.inbox.length) tips.push(`<li><b>Inbox: ${L.inbox.length}.</b> Give each a date, a place (calls, errands, computer, home) or delete it. <button class="linklike" data-act="sx-tab" data-t="tasks">Sort the inbox</button></li>`);
    if (L.two.length) tips.push(`<li><b>${L.two.length} take two minutes or less.</b> Doing them now is quicker than tracking them.</li>`);
    L.batch.forEach(([n, c]) => tips.push(`<li><b>${c} ${n.toLowerCase()} this week.</b> Do them in one block: switching between kinds of task costs attention.</li>`));
    if (L.stuck.length) tips.push(`<li><b>${esc(L.stuck[0].t)}</b>${L.stuck.length > 1 ? ` and ${L.stuck.length - 1} more have` : ' has'} been moved three times or more. Make it smaller, ask for help, or let it go.</li>`);
    if (L.wait.length >= 3) tips.push(`<li><b>Waiting on others: ${L.wait.length}.</b> A short nudge to each clears your head.</li>`);
    if (L.rev == null ? L.n > 8 : L.rev > 7) tips.push(`<li><b>Weekly review ${L.rev == null ? 'not done yet' : `last done ${L.rev} days ago`}.</b> Twenty minutes to clear the decks. <button class="linklike" data-act="sx-tab" data-t="review">Start it</button></li>`);
    return `<div class="banner sx-intro"><strong>${hi}. Here’s your day.</strong> Myo gathers what’s due across your tasks, bills and renewals, calendar, medicines, habits and goals, so you don’t have to hold it all in your head. What you add here stays on this device.</div>
      <div class="grid g-2-1"><section class="card"><div class="card-h"><h2>Your briefing</h2><span class="muted small">${esc(new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' }))}</span></div>
        <ul class="sx-brief">${B.map(([ic, txt, go, st]) => `<li${st ? ` class="${st}"` : ''}>${icon(ic, 16)}<span>${go === 'tasks' || go === 'admin' ? `<button class="linklike" data-act="sx-tab" data-t="${go}">${esc(txt)}</button>` : go ? `<a href="#${go}">${esc(txt)}</a>` : esc(txt)}</span></li>`).join('')}</ul></section>
      <section class="card sx-loadc"><div class="card-h"><h2>Life load</h2>${pill(L.band[1], L.band[0])}</div>
        <div class="sx-load"><b class="num">${L.v}</b><span class="muted small">of 100</span></div>
        <span class="cp-bar sx-lbar" role="img" aria-label="Life load ${L.v} of 100, ${L.band[0]}"><i class="${L.band[1]}" style="width:${L.v}%"></i></span>
        <p class="fine">Open loops, overdue and due-soon items, the inbox, things you’re waiting on, and today’s tasks against your room${body(s).f < 1 ? ', which is lower today' : ''}.</p></section></div>
      ${tips.length ? `<section class="card"><div class="card-h"><h2>What would lighten the load</h2></div><ul class="sx-tips">${tips.join('')}</ul></section>` : ''}
      <div class="grid g-2"><section class="card"><div class="card-h"><h2>Today’s top three</h2><span class="muted small">Star a task to put it here</span></div>
        ${T3.length ? `<ul class="sx-list">${T3.map((x) => taskRow(x, k, { min: true })).join('')}</ul>` : '<p class="small">Nothing pressing. Star a task (☆) to make it one of today’s three.</p>'}
        ${F.length ? `<h3 class="cp-sub">This week’s focus</h3><ul class="sx-list">${F.map((x) => taskRow(x, k, { min: true })).join('')}</ul>` : ''}</section>
      <section class="card"><div class="card-h"><h2>Add anything</h2><span class="muted small">Plain words work</span></div>${capture('sx-q1', 'Pay rent on the 1st of every month $1,200')}</section></div>
      <div class="grid g-2">${habitsCard(s, d)}${h >= 18 || h < 4 ? `<section class="card"><div class="card-h"><h2>Tomorrow, out of your head</h2><span class="muted small">Before bed</span></div>
        <p class="small">Write tomorrow’s to-dos, one per line. In a sleep-lab study, people who wrote a specific to-do list before bed fell asleep faster than people who wrote about what they’d done.</p>
        <form data-submit="sx-dump" data-due="1" class="stack-sm"><label class="field" for="sx-dump1"><span class="sr">Tomorrow’s to-dos, one per line</span><textarea id="sx-dump1" name="lines" rows="4" maxlength="2000" placeholder="Email Sam the quote&#10;Pick up dry cleaning&#10;Book the vet"></textarea></label>
        <div class="row"><button class="btn sm">Add for tomorrow</button></div></form></section>` : `<section class="card"><div class="card-h"><h2>Room today</h2><span class="muted small">${mins(L.cap)} left</span></div>
        <p class="small">Myo compares today’s tasks with the time you have for them, and plans for a quarter more than your estimates: people underestimate how long tasks take, even ones they’ve done before.${body(s).why.length ? ` Less today because ${esc(body(s).why.join(' and '))}.` : ''}</p>${roomForm(d)}</section>`}</div>`;
  }
  function habitsCard(s, d) {
    const H = (s.life && s.life.habits) || [], k = dayKey(), cue = d.cue || {};
    const streak = (h) => { let n = 0; for (let i = 0; i < 400; i++) { if ((h.log || {})[dayKey(addDays(new Date(), -i))]) n++; else if (i > 0) break; } return n; };
    const wk = (h) => Array.from({ length: 7 }, (_, i) => dayKey(addDays(new Date(), -i))).filter((x) => (h.log || {})[x]).length;
    return `<section class="card"><div class="card-h"><h2>Habits today</h2><a class="small" href="#life">On the Life page</a></div>
      ${H.length ? `<ul class="sx-habs">${H.map((h) => { const on = !!(h.log || {})[k]; return `<li><button class="sx-tick${on ? ' on' : ''}" data-act="habit" data-id="${esc(h.id)}" data-day="${k}" aria-pressed="${on}" aria-label="${esc(h.name)} today">${icon('check', 14)}</button>
        <div class="sx-tb"><span class="sx-tt">${esc(h.name)}</span><span class="fine block">${cue[h.id] ? `${esc(cue[h.id])} · ` : ''}${wk(h)} of the last 7 days · streak ${streak(h)}</span>
        <details class="sx-cue"><summary>${cue[h.id] ? 'Change the cue' : 'Tie it to something you already do'}</summary><form data-submit="sx-cue" data-id="${esc(h.id)}" class="row"><label class="sr" for="sx-cue-${esc(h.id)}">Cue for ${esc(h.name)}</label><input id="sx-cue-${esc(h.id)}" name="c" maxlength="80" value="${esc(cue[h.id] || '')}" placeholder="After I pour my morning coffee"><button class="btn ghost sm">Save</button></form></details></div></li>`; }).join('')}</ul>` : '<p class="small">No habits yet.</p>'}
      <form data-submit="habit-add" class="row sx-hadd"><label class="sr" for="sx-hab-n">New habit</label><input id="sx-hab-n" name="n" maxlength="60" placeholder="New habit" required><button class="btn ghost sm">${icon('plus', 14)} Add habit</button></form>
      <p class="fine">An if-then cue (“after I pour my coffee, I’ll take my vitamins”) links a new habit to one you already have, and makes it more likely to happen.</p></section>`;
  }

  /* ── Tasks ── */
  function taskForm(d) {
    const x = X.edit ? tasks(d).find((y) => y.id === X.edit) : null, v = (f, dflt = '') => esc(String(x && x[f] != null ? x[f] : dflt)), sel = (a, b) => (a === b ? 'selected' : '');
    return `<details class="sx-more" id="sx-form" ${x ? 'open' : ''}><summary>${x ? `Edit “${esc(x.t)}”` : 'Add with all the details'}</summary>
      <form data-submit="sx-save" ${x ? `data-id="${esc(x.id)}"` : ''} class="stack-sm cp-form"><div class="form-grid">
        <label class="field sx-wide" for="sx-t"><span>Task</span><input id="sx-t" name="t" maxlength="120" required value="${v('t')}"></label>
        <label class="field" for="sx-due"><span>Date</span><input id="sx-due" name="due" type="date" value="${v('due')}"></label>
        <label class="field" for="sx-time"><span>Time (optional)</span><input id="sx-time" name="time" type="time" value="${v('time')}"></label>
        <label class="field" for="sx-est"><span>Takes about (minutes)</span><input id="sx-est" name="est" type="number" min="1" max="960" value="${v('est')}"></label>
        <label class="field" for="sx-rep"><span>Repeats</span><select id="sx-rep" name="rep">${REPS.map(([c, l]) => `<option value="${c}" ${sel(c, repCode(x && x.rep))}>${l}</option>`).join('')}</select></label>
        <label class="field" for="sx-area"><span>Part of life</span><select id="sx-area" name="area"><option value="">General</option>${LIFE().map(([a, n]) => `<option value="${esc(a)}" ${sel(a, x && x.area)}>${esc(n)}</option>`).join('')}</select></label>
        <label class="field" for="sx-ctx"><span>Where or how</span><select id="sx-ctx" name="ctx"><option value="">Anywhere</option>${CTX.map(([c, n]) => `<option value="${c}" ${sel(c, x && x.ctx)}>${n}</option>`).join('')}</select></label>
        <label class="field" for="sx-wait"><span>Waiting on (name)</span><input id="sx-wait" name="wait" maxlength="40" value="${v('wait')}"></label>
        <label class="field" for="sx-amt"><span>Amount ($, optional)</span><input id="sx-amt" name="amt" type="number" step="0.01" min="0" value="${v('amt')}"></label></div>
        <div class="row"><label class="nr-check"><input type="checkbox" name="imp" ${x && x.imp ? 'checked' : ''}> Important</label><label class="nr-check"><input type="checkbox" name="hard" ${x && x.hard ? 'checked' : ''}> Fixed date (Myo won’t move it)</label></div>
        <label class="field" for="sx-note"><span>Note</span><input id="sx-note" name="note" maxlength="200" value="${v('note')}"></label>
        <div class="row"><button class="btn sm">${x ? 'Save changes' : 'Add task'}</button>${x ? '<button type="button" class="btn ghost sm" data-act="sx-edit-x">Cancel</button>' : ''}</div></form></details>`;
  }
  function tasksTab(s, d) {
    const k = dayKey(), T = open(d), F = X.ctx === 'all' ? T : T.filter((x) => (x.ctx || 'any') === X.ctx), q = (fn) => F.filter(fn).sort(byDue);
    const act = (x) => !x.inbox && !x.wait;
    const G = [['Inbox', 'To sort: give each a date or a place, or delete it.', q((x) => x.inbox)], ['Overdue', '', q((x) => act(x) && x.due && x.due < k)], ['Today', '', q((x) => act(x) && x.due === k)], ['Next 7 days', '', q((x) => act(x) && x.due > k && x.due <= plus(k, 7))], ['Later', '', q((x) => act(x) && x.due > plus(k, 7))], ['No date', 'Someday, maybe. Give one a date when it matters.', q((x) => act(x) && !x.due)], ['Waiting on others', '', q((x) => x.wait)]];
    const done = tasks(d).filter((x) => x.done && diff(k, x.done) <= 7).sort((a, b) => b.done.localeCompare(a.done));
    const cnt = (c) => T.filter((x) => (x.ctx || 'any') === c).length;
    const isImp = (x) => x.imp || x.star; // a starred task is one you have said matters today
    const quad = [['Do now', 'Important and due within two days', (x) => isImp(x) && urgent(x, k)], ['Schedule', 'Important but not urgent: give it a date', (x) => isImp(x) && !urgent(x, k)], ['Batch or hand off', 'Urgent but not important: batch it, or ask someone', (x) => !isImp(x) && urgent(x, k)], ['Later or drop', 'Neither: does it need doing at all?', (x) => !isImp(x) && !urgent(x, k)]];
    return `<section class="card"><div class="card-h"><h2>Add a task</h2><span class="muted small">${T.length} open</span></div>${capture('sx-q2', 'Call the dentist tomorrow at 10am')}${taskForm(d)}</section>
      <div class="sx-bar"><div class="sx-filters" role="group" aria-label="Show tasks for">${[['all', 'All', T.length], ...CTX.map(([c, n]) => [c, n, cnt(c)]), ['any', 'Anywhere', cnt('any')]].map(([c, n, m]) => `<button class="chip-btn${X.ctx === c ? ' on' : ''}" data-act="sx-ctx" data-c="${c}" aria-pressed="${X.ctx === c}">${n} <span class="muted">${m}</span></button>`).join('')}</div>
        <div class="seg" role="group" aria-label="View"><button class="${X.view === 'list' ? 'on' : ''}" data-act="sx-view" data-v="list" aria-pressed="${X.view === 'list'}">List</button><button class="${X.view === 'matrix' ? 'on' : ''}" data-act="sx-view" data-v="matrix" aria-pressed="${X.view === 'matrix'}">Urgent / important</button></div></div>
      ${X.view === 'matrix' ? `<div class="sx-matrix">${quad.map(([h, sub, fn]) => { const L = F.filter((x) => !x.wait && fn(x)).sort(byDue); return `<section class="card sx-q4"><div class="card-h"><h2>${h}</h2><span class="muted small">${L.length}</span></div><p class="fine">${sub}</p>${L.length ? `<ul class="sx-list">${L.map((x) => taskRow(x, k, { min: true })).join('')}</ul>` : '<p class="small muted">Nothing here.</p>'}</section>`; }).join('')}</div><p class="fine">Urgent means due within two days. Important means starred, or marked Important in its details.</p>`
        : G.filter(([, , L]) => L.length).map(([h, sub, L]) => `<section class="card"><div class="card-h"><h2>${h}</h2><span class="muted small">${L.length}${h === 'Today' ? ` · about ${mins(L.reduce((t, x) => t + est(x), 0))}` : ''}</span></div>${sub ? `<p class="fine">${sub}</p>` : ''}<ul class="sx-list">${L.map((x) => taskRow(x, k)).join('')}</ul></section>`).join('') || `<section class="card"><p class="small">${T.length ? 'Nothing in this group.' : 'No tasks yet. Add one above, the way you’d say it.'}</p></section>`}
      ${done.length ? `<details class="card sx-done"><summary>Done in the last 7 days (${done.length})</summary><ul class="sx-list">${done.map((x) => `<li class="sx-task done"><button class="sx-tick on" data-act="sx-undo" data-id="${esc(x.id)}" aria-label="Not done: ${esc(x.t)}">${icon('check', 14)}</button><div class="sx-tb"><span class="sx-tt">${esc(x.t)}</span><span class="fine block">${esc(fmt(x.done))}</span></div></li>`).join('')}</ul></details>` : ''}
      <section class="card">${roomForm(d)}<p class="fine">Myo uses this to warn when a day holds more than it can, and gives you less room after short sleep, a low HRV or a high-stress day.</p></section>`;
  }

  /* ── Life admin ── */
  function respRow(r, k) {
    const late = r.next && r.next < k;
    return `<li class="sx-task"><button class="sx-tick" data-act="sx-r-done" data-id="${esc(r.id)}" aria-label="${r.kind === 'bill' || r.kind === 'sub' ? 'Paid' : 'Done'}: ${esc(r.n)}">${icon('check', 14)}</button>
      <div class="sx-tb"><span class="sx-tt">${esc(r.n)}</span><span class="sx-chips">${r.next ? chip(esc(dueLbl(r.next)), late ? 'late' : '') : ''}${r.rep ? chip(`${icon('rotate', 11)} ${esc(repTxt(r.rep))}`) : ''}${r.amt != null ? chip(esc(money(r.amt, true))) : ''}${chip(esc(kindName(r.kind)))}${r.who && r.who !== 'me' ? chip(esc((WHO.find((w) => w[0] === r.who) || [0, ''])[1])) : ''}${r.lead ? chip(`Reminder ${esc((LEADS.find((l) => l[0] === r.lead) || [0, `${r.lead} days before`])[1].toLowerCase())}`) : ''}${r.cancel ? chip('Cancelling', 'late') : ''}</span>${r.note ? `<span class="fine block">${esc(r.note)}</span>` : ''}</div>
      <span class="sx-ta">${r.next ? '' : `<form data-submit="sx-r-date" data-id="${esc(r.id)}" class="row"><label class="sr" for="sx-rd-${esc(r.id)}">Next date for ${esc(r.n)}</label><input id="sx-rd-${esc(r.id)}" name="d" type="date" required><button class="btn ghost sm">Set</button></form>`}<button class="btn ghost sm" data-act="sx-r-edit" data-id="${esc(r.id)}">Edit</button><button class="icon-btn" data-act="sx-r-del" data-id="${esc(r.id)}" aria-label="Delete ${esc(r.n)}">${icon('x', 14)}</button></span></li>`;
  }
  function respForm(d) {
    const r = X.redit ? (d.resp || []).find((y) => y.id === X.redit) : null, v = (f) => esc(String(r && r[f] != null ? r[f] : '')), sel = (a, b) => (String(a) === String(b) ? 'selected' : '');
    return `<details class="sx-more" id="sx-rform" ${r ? 'open' : ''}><summary>${r ? `Edit “${esc(r.n)}”` : 'Add a bill, renewal or date'}</summary>
      <form data-submit="sx-r-save" ${r ? `data-id="${esc(r.id)}"` : ''} class="stack-sm cp-form"><div class="form-grid">
        <label class="field sx-wide" for="sx-rn"><span>Name</span><input id="sx-rn" name="n" maxlength="80" required value="${v('n')}" placeholder="Car insurance"></label>
        <label class="field" for="sx-rk"><span>Kind</span><select id="sx-rk" name="kind">${KINDS.map(([c, l]) => `<option value="${c}" ${sel(c, r ? r.kind : 'bill')}>${l}</option>`).join('')}</select></label>
        <label class="field" for="sx-rnx"><span>Next due</span><input id="sx-rnx" name="next" type="date" value="${v('next')}"></label>
        <label class="field" for="sx-rr"><span>Repeats</span><select id="sx-rr" name="rep">${REPS.map(([c, l]) => `<option value="${c}" ${sel(c, r ? repCode(r.rep) : '1m')}>${l}</option>`).join('')}</select></label>
        <label class="field" for="sx-ra"><span>Amount ($, optional)</span><input id="sx-ra" name="amt" type="number" step="0.01" min="0" value="${v('amt')}"></label>
        <label class="field" for="sx-rw"><span>Whose job</span><select id="sx-rw" name="who">${WHO.map(([c, l]) => `<option value="${c}" ${sel(c, r ? r.who : 'me')}>${l}</option>`).join('')}</select></label>
        <label class="field" for="sx-rl"><span>Remind me</span><select id="sx-rl" name="lead">${LEADS.map(([c, l]) => `<option value="${c}" ${sel(c, r ? r.lead : 3)}>${l}</option>`).join('')}</select></label></div>
        <label class="field" for="sx-rnt"><span>Note (no account numbers or passwords)</span><input id="sx-rnt" name="note" maxlength="160" value="${v('note')}" placeholder="Paid from the joint account; documents in the blue folder"></label>
        <div class="row"><button class="btn sm">${r ? 'Save changes' : 'Add'}</button>${r ? '<button type="button" class="btn ghost sm" data-act="sx-r-edit-x">Cancel</button>' : ''}</div></form></details>`;
  }
  function adminTab(s, d) {
    const k = dayKey(), R = resp(d), soon = R.filter((r) => r.next && diff(r.next, k) <= 30).sort((a, b) => a.next.localeCompare(b.next)), nod = R.filter((r) => !r.next), have = new Set(R.map((r) => r.n.toLowerCase()));
    const groups = KINDS.map(([c, l]) => [l, R.filter((r) => r.kind === c && r.next && diff(r.next, k) > 30).sort((a, b) => a.next.localeCompare(b.next))]).filter(([, L]) => L.length);
    return `<div class="banner sx-intro"><strong>The things that come round again.</strong> Bills, renewals, upkeep and the dates that matter, in one register with reminders, so none of it lives only in your head. Keep names and dates here, never account numbers or passwords.</div>
      <section class="card"><div class="card-h"><h2>Due in the next 30 days</h2><span class="muted small">${soon.length}${soon.some((r) => r.amt != null) ? ` · ${money(soon.reduce((t, r) => t + (r.amt || 0), 0))}` : ''}</span></div>
        ${soon.length ? `<ul class="sx-list">${soon.map((r) => respRow(r, k)).join('')}</ul>` : '<p class="small">Nothing due in the next 30 days.</p>'}
        <div class="row">${respForm(d)}</div></section>
      ${nod.length ? `<section class="card"><div class="card-h"><h2>Needs a date</h2><span class="muted small">${nod.length}</span></div><p class="fine">Set when each is next due and Myo will remind you and roll it on after you tick it off.</p><ul class="sx-list">${nod.map((r) => respRow(r, k)).join('')}</ul></section>` : ''}
      ${groups.map(([l, L]) => `<section class="card"><div class="card-h"><h2>${l}</h2><span class="muted small">${L.length}</span></div><ul class="sx-list">${L.map((r) => respRow(r, k)).join('')}</ul></section>`).join('')}
      <section class="card"><div class="card-h"><h2>Starter set</h2><span class="muted small">Things adults most often forget</span></div>
        <form data-submit="sx-starter" class="stack-sm"><div class="sx-starter">${STARTER.map(([g, L], gi) => `<fieldset class="nr-checks"><legend>${g}</legend>${L.map(([n, , rp], ii) => `<label class="nr-check"><input type="checkbox" name="s${gi}_${ii}" ${have.has(n.toLowerCase()) ? 'checked disabled' : ''}> ${esc(n)}${rp ? ` <span class="muted small">${esc(repTxt(repOf(rp)).toLowerCase())}</span>` : ''}</label>`).join('')}</fieldset>`).join('')}</div>
        <div class="row"><button class="btn sm">Add the ones I picked</button></div></form></section>
      <section class="card"><div class="card-h"><h2>In your phone’s calendar</h2></div><p class="small">One file with every bill, renewal and dated task: repeats included, each with its reminder. Open it to add them to any calendar. Bills and dates also show on <a href="#care">Care and calendar</a>.</p>
        <button class="btn ghost" data-act="sx-ics" ${R.some((r) => r.next) || open(d).some((x) => x.due) ? '' : 'disabled'}>${icon('calendar', 16)} Add to my calendar</button></section>`;
  }

  /* ── Money ── */
  function moneyTab(s, d) {
    const k = dayKey(), M = d.money || {}, inc = num(M.income), sav = num(M.savings), fx = fixedMonth(d), sy = subsYear(d), R = resp(d);
    const subs = R.filter((r) => r.kind === 'sub'), save$ = subs.filter((r) => (r.used === 'rarely' || r.used === 'never') && r.amt != null && r.rep).reduce((t, r) => t + r.amt * perMonth(r.rep) * 12, 0);
    const due = [...R.filter((r) => r.amt != null).flatMap((r) => occur(r, 30).map((x) => ({ d: x, n: r.n, amt: r.amt }))), ...open(d).filter((x) => x.amt != null && x.due && diff(x.due, k) <= 30).map((x) => ({ d: x.due, n: x.t, amt: x.amt }))].sort((a, b) => a.d.localeCompare(b.d));
    const S = spend(d), C = recurring(d), mx = S && S.cats.length ? S.cats[0][1] : 1;
    const tile = (l, v, sub) => `<div class="sx-tile"><span>${l}</span><b class="num">${v}</b>${sub ? `<small class="muted">${sub}</small>` : ''}</div>`;
    return `<div class="banner sx-intro"><strong>Your own numbers, organised.</strong> Myo doesn’t give financial advice, never asks for bank logins, account numbers or passwords, and reads any bank file you import on this device only.</div>
      <div class="sx-tiles">${tile('Fixed costs a month', money(fx), fx ? 'repeating bills, subscriptions and tasks' : 'add amounts on Life admin')}
        ${tile('Share of take-home', inc && fx ? `${Math.round((fx / inc) * 100)}%` : '–', inc ? `of ${money(inc)} a month` : 'add your monthly take-home below')}
        ${tile('Subscriptions a year', money(sy), save$ ? `${money(save$)} on ones you rarely use` : `${subs.length} tracked`)}
        ${tile('Buffer', sav != null && fx ? `${(sav / fx).toFixed(1)} months` : '–', sav != null ? `${money(sav)} set aside, against fixed costs` : 'add what you have set aside')}</div>
      <div class="grid g-2"><section class="card"><div class="card-h"><h2>Bills in the next 30 days</h2><span class="muted small">${due.length ? money(due.reduce((t, x) => t + x.amt, 0)) : ''}</span></div>
        ${due.length ? `<ul class="sx-due">${due.map((x) => `<li><span class="small muted">${esc(dueLbl(x.d))}</span><span>${esc(x.n)}</span><b class="num">${esc(money(x.amt, true))}</b></li>`).join('')}</ul>` : `<p class="small">No amounts due in the next 30 days. Add amounts to bills on <button class="linklike" data-act="sx-tab" data-t="admin">Life admin</button>.</p>`}</section>
      <section class="card"><div class="card-h"><h2>Your numbers</h2><span class="muted small">Optional, on this device</span></div>
        <form data-submit="sx-m-set" class="stack-sm"><div class="form-grid"><label class="field" for="sx-inc"><span>Take-home pay a month ($)</span><input id="sx-inc" name="income" type="number" min="0" step="1" value="${inc ?? ''}"></label>
          <label class="field" for="sx-sav"><span>Set aside for emergencies ($)</span><input id="sx-sav" name="savings" type="number" min="0" step="1" value="${sav ?? ''}"></label></div>
          <div class="row"><button class="btn ghost sm">Save</button></div></form>
        <p class="fine">A buffer of a few months of essential costs is a common guideline; what’s right depends on your job, health and family. Money stress affects sleep and health: the <a href="#work">money stress check</a> on Work and money is three minutes.</p></section></div>
      <section class="card"><div class="card-h"><h2>Subscriptions</h2><span class="muted small">${subs.length ? `${money(sy)} a year` : ''}</span></div>
        ${subs.length ? `<ul class="sx-subs">${subs.map((r) => { const yr = r.amt != null && r.rep ? r.amt * perMonth(r.rep) * 12 : null; return `<li><span><b>${esc(r.n)}</b><span class="fine block">${r.amt != null ? `${esc(money(r.amt, true))} ${esc(repTxt(r.rep).toLowerCase())}${yr != null ? ` · ${esc(money(yr))} a year` : ''}` : 'No amount yet'}</span></span>
          <label class="field sx-used" for="sx-u-${esc(r.id)}"><span class="sr">How much do you use ${esc(r.n)}?</span><select id="sx-u-${esc(r.id)}" data-change="sx-used" data-id="${esc(r.id)}"><option value="">How much do you use it?</option>${USED.map(([c, l]) => `<option value="${c}" ${r.used === c ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
          ${r.cancel ? pill('warn', 'Cancel task added') : r.used === 'rarely' || r.used === 'never' ? `<button class="btn ghost sm" data-act="sx-cancel" data-id="${esc(r.id)}">Plan to cancel</button>` : '<span></span>'}</li>`; }).join('')}</ul>${save$ ? `<p class="small">Cancelling the ones you rarely or never use would free about <b>${money(save$)} a year</b>.</p>` : ''}` : '<p class="small">None yet. Add them on Life admin, or import a bank file below and Myo will spot charges that repeat.</p>'}
        <p class="fine">Subscriptions renew by default, and people keep paying for ones they don’t use. A twice-yearly check is in the starter set.</p></section>
      <section class="card"><div class="card-h"><h2>Import a bank or card statement</h2><span class="muted small">CSV, read on this device</span></div>
        ${S ? `<p class="small">${S.n} transactions from ${esc(fmt(S.first))} to ${esc(fmt(S.end))}. Money out is shown as spending${M.flipped ? ' (signs flipped)' : ''}. <button class="linklike" data-act="sx-flip">Flip money in and out</button> · <button class="linklike" data-act="sx-tx-x">Remove imported transactions</button></p>` : '<p class="small">Download a CSV of your transactions from your bank’s or card’s website (most have “Export” or “Download”), then choose it here. Myo reads it in your browser: the file isn’t uploaded anywhere, long numbers are masked, and only the date, a short description and the amount are kept.</p>'}
        <label class="field sx-file" for="sx-csv"><span>${S ? 'Import another file (replaces this one)' : 'Choose a CSV file'}</span><input id="sx-csv" type="file" accept=".csv,text/csv,text/plain" data-change="sx-csv"></label>
        ${X.tip ? `<p class="small" role="status">${esc(X.tip)}</p>` : ''}</section>
      ${S ? `<section class="card"><div class="card-h"><h2>Spending, last 30 days of the file</h2><span class="muted small">${esc(fmt(S.start))} to ${esc(fmt(S.end))}</span></div>
        <p class="small">Out <b>${esc(money(S.total))}</b>${S.inn ? ` · in ${esc(money(S.inn))}` : ''}${S.prev != null ? ` · the 30 days before: ${esc(money(S.prev))} (${S.total >= S.prev ? '+' : '−'}${esc(money(Math.abs(S.total - S.prev)))})` : ''}</p>
        <ul class="sx-bars">${S.cats.map(([c, v]) => `<li title="${esc(catName(c))}: ${esc(money(v))}, ${Math.round((v / S.total) * 100)}% of spending"><span class="sx-bl">${esc(catName(c))}</span><span class="sx-bt"><i style="width:${Math.max(1, Math.round((v / mx) * 100))}%"></i></span><span class="num small">${esc(money(v))}</span></li>`).join('')}</ul>
        <details><summary class="small">Show as a table</summary><table class="cp-tbl"><thead><tr><th scope="col">Category</th><th scope="col">Spent</th><th scope="col">Share</th></tr></thead><tbody>${S.cats.map(([c, v]) => `<tr><td>${esc(catName(c))}</td><td>${esc(money(v, true))}</td><td>${Math.round((v / S.total) * 100)}%</td></tr>`).join('')}</tbody></table></details>
        <p class="fine">Categories come from words in each description, so some will land in Other or the wrong group. Myo doesn’t judge the spending; it only shows where it went.</p></section>` : ''}
      ${C.length ? `<section class="card"><div class="card-h"><h2>Charges that look recurring</h2><span class="muted small">${C.length}</span></div><p class="fine">Same merchant, similar amount, at a regular gap. Add the real ones so Myo can remind you and count them.</p>
        <ul class="sx-subs">${C.map((c) => `<li><span><b>${esc(c.name)}</b><span class="fine block">${esc(money(c.amt, true))} ${esc(repTxt(c.rep).toLowerCase())} · seen ${c.n} times · last ${esc(fmt(c.last))}</span></span><button class="btn ghost sm" data-act="sx-rec-add" data-k="${esc(c.k)}">Add as ${c.kind === 'sub' ? 'subscription' : 'bill'}</button><button class="btn ghost sm" data-act="sx-rec-x" data-k="${esc(c.k)}">Not recurring</button></li>`).join('')}</ul></section>` : ''}`;
  }

  /* ── Weekly review ── */
  function reviewTab(s, d) {
    const k = dayKey(), L = load(s, d), Rv = d.review || {}, cur = Rv.w === weekOf(k) ? Rv.steps || {} : {}, T = open(d);
    const done7 = tasks(d).filter((x) => (x.log || []).some((y) => diff(k, y) <= 7)), H = (s.life && s.life.habits) || [];
    let up = []; if (OS.care) { try { up = OS.care.upcoming(s, 14).filter((e) => e.cat !== 'Routine').slice(0, 14); } catch { /* optional */ } }
    const R30 = resp(d).filter((r) => r.next && diff(r.next, k) <= 30), subsChk = resp(d).filter((r) => r.kind === 'sub' && !r.used);
    const stepH = (i, h, body) => `<li class="sx-step${cur[i] ? ' done' : ''}"><label class="nr-check"><input type="checkbox" data-change="sx-step" data-i="${i}" ${cur[i] ? 'checked' : ''}> <b>${h}</b></label><div class="sx-sb">${body}</div></li>`;
    const steps = [
      ['Empty your head', `<p class="small">Everything on your mind, one per line: tasks, worries, ideas, things to buy. It all goes to the inbox.</p><form data-submit="sx-dump" data-due="0" class="stack-sm"><label class="field" for="sx-dump2"><span class="sr">Everything on your mind, one per line</span><textarea id="sx-dump2" name="lines" rows="4" maxlength="4000"></textarea></label><div class="row"><button class="btn ghost sm">Add to the inbox</button></div></form>`],
      [`Sort the inbox (${L.inbox.length})`, L.inbox.length ? `<ul class="sx-list">${L.inbox.map((x) => taskRow(x, k)).join('')}</ul>` : '<p class="small">Inbox empty.</p>'],
      [`Wins this week (${done7.length})`, done7.length ? `<p class="small">${done7.slice(0, 10).map((x) => esc(x.t)).join(' · ')}${done7.length > 10 ? ' …' : ''}</p>` : '<p class="small">Nothing ticked off this week yet. That happens; pick one small thing for next week.</p>'],
      [`Overdue (${L.late.length})`, L.late.length ? `<p class="fine">Do it, give it an honest new date, or drop it.</p><ul class="sx-list">${L.late.map((x) => taskRow(x, k)).join('')}</ul>` : '<p class="small">Nothing overdue.</p>'],
      ['The next two weeks', up.length ? `<ul class="sx-due">${up.map((e) => `<li><span class="small muted">${esc(dueLbl(e.d))}</span><span>${esc(e.title)}</span><span class="small muted">${esc(e.cat)}</span></li>`).join('')}</ul>` : '<p class="small">Nothing dated in the next two weeks.</p>'],
      [`Waiting on others (${L.wait.length})`, L.wait.length ? `<ul class="sx-list">${L.wait.map((x) => `<li class="sx-task"><div class="sx-tb"><span class="sx-tt">${esc(x.t)}</span><span class="fine block">Waiting on ${esc(x.wait)} ${waited(x, k)}</span></div><span class="sx-ta"><button class="btn ghost sm" data-act="sx-nudge" data-id="${esc(x.id)}">Follow up today</button><button class="btn ghost sm" data-act="sx-done" data-id="${esc(x.id)}">Got it</button></span></li>`).join('')}</ul>` : '<p class="small">Not waiting on anyone.</p>'],
      [`Bills and admin in the next 30 days (${R30.length})`, `${R30.length ? `<p class="small">${R30.sort((a, b) => a.next.localeCompare(b.next)).map((r) => `${esc(r.n)} ${esc(when(r.next))}${r.amt != null ? ` (${esc(money(r.amt))})` : ''}`).join(' · ')}</p>` : '<p class="small">Nothing due.</p>'}${subsChk.length ? `<p class="small">${subsChk.length} subscription${subsChk.length > 1 ? 's' : ''} without a “how much do you use it?” answer on <button class="linklike" data-act="sx-tab" data-t="money">Money</button>.</p>` : ''}`],
      ['Habits', H.length ? `<p class="small">${H.map((h) => `${esc(h.name)}: ${Array.from({ length: 7 }, (_, i) => dayKey(addDays(new Date(), -i))).filter((x) => (h.log || {})[x]).length} of 7`).join(' · ')}</p>` : '<p class="small">No habits yet. Add one on the Today tab.</p>'],
      ['Goals', `<p class="small">${OS.compass ? `${esc((OS.compass.status(s) || [''])[0])}. <a href="#compass">Plan your week of goal actions</a>.` : 'Goals live on Goals and decisions.'}</p>`],
      ['Pick the week’s focus', T.filter((x) => !x.wait).length ? `<form data-submit="sx-focus" class="stack-sm"><fieldset class="nr-checks"><legend class="sr">Up to three tasks to focus on this week</legend>${T.filter((x) => !x.wait).sort((a, b) => score(b, k) - score(a, k)).slice(0, 12).map((x) => `<label class="nr-check"><input type="checkbox" name="f_${esc(x.id)}" ${d.focus && d.focus.w === weekOf(k) && (d.focus.ids || []).includes(x.id) ? 'checked' : ''}> ${esc(x.t)}</label>`).join('')}</fieldset><div class="row"><button class="btn ghost sm">Set the focus (up to three)</button></div></form>` : '<p class="small">No open tasks to pick from.</p>']
    ];
    const n = steps.filter((_, i) => cur[i]).length;
    return `<div class="banner sx-intro"><strong>Twenty minutes, once a week.</strong> Clearing every open loop and choosing what matters next is what lets a list be trusted, so your mind can let go of it. ${Rv.last ? `Last review: ${diff(k, Rv.last) === 0 ? 'today' : diff(k, Rv.last) === 1 ? 'yesterday' : `${esc(fmt(Rv.last))}, ${diff(k, Rv.last)} days ago`}.` : 'You haven’t done one yet.'}</div>
      <section class="card"><div class="card-h"><h2>This week’s review</h2><span class="muted small">${n} of ${steps.length} steps</span></div>
        <ol class="sx-steps">${steps.map(([h, b], i) => stepH(i, h, b)).join('')}</ol>
        <div class="row"><button class="btn" data-act="sx-review-done">Finish the review</button></div></section>`;
  }

  /* ── How it works ── */
  const SOURCES = [
    ['Masicampo EJ, Baumeister RF. Consider it done! Plan making can eliminate the cognitive effects of unfulfilled goals. J Pers Soc Psychol 2011.', 'pm'],
    ['Scullin MK, Krueger ML, Ballard HK, Pruett N, Bliwise DL. The effects of bedtime writing on difficulty falling asleep: a polysomnographic study comparing to-do lists and completed activity lists. J Exp Psychol Gen 2018.', 'pm'],
    ['Gollwitzer PM, Sheeran P. Implementation intentions and goal achievement: a meta-analysis of effects and processes. Adv Exp Soc Psychol 2006.', 'gs'],
    ['Buehler R, Griffin D, Ross M. Exploring the "planning fallacy": why people underestimate their task completion times. J Pers Soc Psychol 1994.', 'gs'],
    ['Risko EF, Gilbert SJ. Cognitive offloading. Trends Cogn Sci 2016.', 'pm'],
    ['Heylighen F, Vidal C. Getting Things Done: the science behind stress-free productivity. Long Range Planning 2008.', 'gs'],
    ['Leroy S. Why is it so hard to do my work? The challenge of attention residue when switching between work tasks. Organ Behav Hum Decis Process 2009.', 'gs'],
    ['Steel P. The nature of procrastination: a meta-analytic and theoretical review of quintessential self-regulatory failure. Psychol Bull 2007.', 'pm'],
    ['Lally P, van Jaarsveld CHM, Potts HWW, Wardle J. How are habits formed: modelling habit formation in the real world. Eur J Soc Psychol 2010.', 'gs'],
    ['Wood W, Rünger D. Psychology of habit. Annu Rev Psychol 2016.', 'pm'],
    ['Daminger A. The cognitive dimension of household labor. Am Sociol Rev 2019.', 'gs'],
    ['Mani A, Mullainathan S, Shafir E, Zhao J. Poverty impedes cognitive function. Science 2013.', 'pm'],
    ['Sweet E, Nandi A, Adam EK, McDade TW. The high price of debt: household financial debt and its impact on mental and physical health. Soc Sci Med 2013.', 'pm'],
    ['Thaler RH, Benartzi S. Save More Tomorrow: using behavioral economics to increase employee saving. J Polit Econ 2004.', 'gs']
  ];
  function how() {
    const link = ([t, w]) => { const q = encodeURIComponent(t.replace(/^[^.]+\.\s*/, '').replace(/\.\s*[^.]*\d{4}\.$/, '')); return w === 'pm' ? `https://pubmed.ncbi.nlm.nih.gov/?term=${q}` : `https://scholar.google.com/scholar?q=${q}`; };
    return `<div class="grid g-2"><section class="card"><div class="card-h"><h2>Why a secretary helps</h2></div><ul class="sx-how">
        <li><span><b>Open loops cost attention.</b> Unfinished tasks keep coming back to mind until there’s a plan for them. Writing down a specific plan, even without doing the task, stops most of the intrusions. That is why everything you capture gets a date, a place or the inbox.</span></li>
        <li><span><b>Offloading frees the mind.</b> Storing reminders outside your head (a list, a calendar) is a normal, effective strategy. The aim is one trusted place, which is why Myo pulls tasks, bills, appointments, medicines, habits and goals together.</span></li>
        <li><span><b>A list before bed.</b> In a sleep-lab study, writing a specific to-do list for tomorrow helped people fall asleep faster than writing about what they had already done. Myo offers it in the evening.</span></li>
        <li><span><b>We all underestimate.</b> People expect tasks to take less time than they do, even familiar ones (the planning fallacy). Myo adds a quarter to your estimates and warns when a day holds more than your room.</span></li>
        <li><span><b>Body first.</b> After short sleep, a low HRV or a high-stress day, Myo counts less room for tasks, and “Lighten today” moves flexible ones, never fixed dates or important ones.</span></li>
        <li><span><b>Batching.</b> Switching between kinds of task leaves attention behind on the last one, so Myo groups calls, errands, computer jobs and home jobs.</span></li>
        <li><span><b>Moved three times?</b> A task that keeps slipping is usually too big, unclear or unwanted. Myo flags it so you can make it smaller, ask for help or drop it.</span></li>
        <li><span><b>Habits on cues.</b> If-then plans tied to something you already do make new habits more likely; habits take weeks to months to feel automatic.</span></li>
        <li><span><b>Invisible work.</b> Anticipating, planning and remembering household needs is real work, and often falls to one person. Life admin can mark a job as shared or someone else’s.</span></li>
        <li><span><b>Money and bandwidth.</b> Money worries take up mental capacity and are linked with worse health. Seeing your fixed costs, a buffer and forgotten subscriptions in one place makes the picture smaller.</span></li></ul></section>
      <section class="card"><div class="card-h"><h2>What Myo does and doesn’t do</h2></div><ul class="sx-how">
        <li><span><b>Plain words, read on your device.</b> “Pay rent on the 1st of every month $1,200” becomes a monthly task with an amount. The reading is simple rules, not AI, and you can correct anything in the details.</span></li>
        <li><span><b>Tools, not research.</b> The urgent/important matrix and the two-minute rule are planning tools from productivity writing, not study findings; use them if they help.</span></li>
        <li><span><b>No financial, legal or tax advice.</b> Money shows your own numbers. For decisions about debt, taxes or investments, talk to a qualified professional.</span></li>
        <li><span><b>No bank connection.</b> Myo never asks for bank logins, account numbers, card numbers or passwords. A bank file you import is read in your browser; long numbers are masked and only the date, a short description and the amount are kept.</span></li>
        <li><span><b>Private.</b> Tasks, life admin, money and reviews stay on this device. They aren’t synced or sent to Myo AI, are in Download my data, and are removed by Delete my data. Habits are the ones on your Life page.</span></li>
        <li><span><b>Reminders.</b> Myo shows what’s due while it’s open; for alerts when it’s closed, add the calendar file from Life admin to your phone.</span></li></ul>
        <h3 class="cp-sub">Sources</h3><ol class="sx-src">${SOURCES.map((x) => `<li><a href="${link(x)}" target="_blank" rel="noopener noreferrer">${esc(x[0])}</a></li>`).join('')}</ol></section></div>`;
  }

  OS.register('secretary', {
    title: 'Life manager', icon: 'secretary',
    render(s) {
      const calm = OS.views.unload ? '<p class="small pf-link"><a href="#unload">Too much on your mind? Unload it, and see only what fits today</a></p>' : '';
      const d = read(), body = { today: todayTab, tasks: tasksTab, admin: adminTab, money: moneyTab, review: reviewTab, how }[X.tab](s, d);
      return `${OS.ui.head('Your personal secretary', 'Life manager', 'Tasks, bills, renewals, money and habits in one place, with a daily briefing from everything Myo knows, so you can stop carrying it all in your head. It stays on this device.')}${calm}
        <div class="seg kt-tabs" role="tablist" aria-label="Life manager">${TABS.map(([k, l]) => `<button role="tab" aria-selected="${X.tab === k}" data-act="sx-tab" data-t="${k}">${l}</button>`).join('')}</div>
        ${body}`;
    },
    mount(root) {
      const ins = [...root.querySelectorAll('.sx-q')], fns = ins.map((inp) => {
        const out = inp.closest('form').nextElementSibling, f = () => { const v = inp.value.trim(); if (out) out.textContent = v ? `Myo reads: ${parse(v).t} · ${describe(parse(v))}${parse(v).masked ? ' · a long number was hidden' : ''}` : 'Try “pay rent on the 1st of every month $1,200”, “call the dentist tomorrow at 10am” or “renew passport by March 1 !”.'; };
        inp.addEventListener('input', f); return [inp, f];
      });
      return () => fns.forEach(([inp, f]) => inp.removeEventListener('input', f));
    }
  });

  /* ── actions ── */
  const go = (t) => { X.tab = t; X.tip = ''; OS.render(); window.scrollTo({ top: 0 }); };
  OS.act('sx-tab', (el, e) => { if (e) e.preventDefault(); go(el.dataset.t); });
  OS.act('sx-cap', (f) => {
    const q = String(new FormData(f).get('q') || '').trim(); if (!q) return;
    const o = parse(q), x = mkTask(o);
    save((d) => { d.tasks = tasks(d).concat([x]).slice(-800); });
    OS.render(); OS.toast(`Added: ${x.t}${x.due ? ` · ${dueLbl(x.due)}` : ' · to the inbox'}${x.rep ? ` · ${repTxt(x.rep).toLowerCase()}` : ''}${o.masked ? ' (a long number was hidden)' : ''}`);
    const n = document.getElementById(f.querySelector('input').id); if (n) n.focus();
  });
  OS.act('sx-dump', (f) => {
    const lines = String(new FormData(f).get('lines') || '').split(/\r?\n/).map((l) => l.replace(/^[\s•*-]+/, '').trim()).filter(Boolean).slice(0, 60), tm = f.dataset.due === '1' ? plus(dayKey(), 1) : '';
    if (!lines.length) return;
    save((d) => { d.tasks = tasks(d).concat(lines.map((l) => { const o = parse(l); if (tm && !o.due) o.due = tm; return mkTask(o, tm ? {} : { inbox: !o.due }); })).slice(-800); });
    OS.render(); OS.toast(`${lines.length} added${tm ? ' for tomorrow' : ' to the inbox'}. Now let it go until then.`);
  });
  OS.act('sx-done', (el) => {
    let msg = 'Done';
    save((d) => {
      const x = tasks(d).find((y) => y.id === el.dataset.id); if (!x) return;
      const r = complete(x); msg = r === 'next' ? `Done. Next: ${dueLbl(x.due)}` : 'Done. One less thing to hold.';
      if (x.respId && r === 'done') { const rp = (d.resp || []).find((y) => y.id === x.respId); if (rp) { rp.off = dayKey(); msg = `Cancelled ${rp.n}${rp.amt != null && rp.rep ? `: about ${money(rp.amt * perMonth(rp.rep) * 12)} a year back` : ''}`; } }
    });
    OS.render(); OS.toast(msg);
  });
  OS.act('sx-undo', (el) => { save((d) => { const x = tasks(d).find((y) => y.id === el.dataset.id); if (x) { x.done = null; x.log = (x.log || []).slice(0, -1); } }); OS.render(); });
  OS.act('sx-star', (el) => { save((d) => { const x = tasks(d).find((y) => y.id === el.dataset.id); if (x) x.star = !x.star; }); OS.render(); });
  OS.act('sx-move', (el) => { save((d) => { const x = tasks(d).find((y) => y.id === el.dataset.id); if (!x) return; const was = x.due; x.due = plus(dayKey(), +el.dataset.n || 0); x.inbox = false; if (was && was <= dayKey() && x.due > was) x.moved = (x.moved || 0) + 1; }); OS.render(); });
  OS.act('sx-del', (el) => { if (!confirm('Delete this task?')) return; save((d) => { d.tasks = tasks(d).filter((y) => y.id !== el.dataset.id); }); OS.render(); });
  OS.act('sx-edit', (el) => { X.edit = el.dataset.id; X.tab = 'tasks'; OS.render(); const f = document.getElementById('sx-form'); if (f) { f.scrollIntoView({ block: 'start' }); const t = document.getElementById('sx-t'); if (t) t.focus(); } });
  OS.act('sx-edit-x', () => { X.edit = null; OS.render(); });
  OS.act('sx-save', (f) => {
    const fd = new FormData(f), g = (k, n) => String(fd.get(k) || '').trim().slice(0, n), t = mask(g('t', 120)); if (!t) return;
    const due = /^\d{4}-\d{2}-\d{2}$/.test(g('due', 10)) ? g('due', 10) : '', time = /^\d{2}:\d{2}$/.test(g('time', 5)) ? g('time', 5) : '';
    const v = { t, due, time, rep: anchor(repOf(g('rep', 4)), due), est: num(fd.get('est')) != null ? clamp(Math.round(num(fd.get('est'))), 1, 960) : null, area: g('area', 20), ctx: CTX.some((c) => c[0] === g('ctx', 12)) ? g('ctx', 12) : '', wait: g('wait', 40), amt: num(fd.get('amt')) != null ? r2(Math.abs(num(fd.get('amt')))) : null, imp: !!fd.get('imp'), hard: !!fd.get('hard'), note: mask(g('note', 200)) };
    v.inbox = !v.due && !v.ctx && !v.wait;
    save((d) => { const x = f.dataset.id && tasks(d).find((y) => y.id === f.dataset.id); if (x) Object.assign(x, v); else d.tasks = tasks(d).concat([{ ...mkTask({ t }), ...v }]).slice(-800); });
    X.edit = null; OS.render(); OS.toast(f.dataset.id ? 'Saved' : 'Task added');
  });
  OS.act('sx-ctx', (el) => { X.ctx = el.dataset.c; OS.render(); });
  OS.act('sx-view', (el) => { X.view = el.dataset.v; OS.render(); });
  OS.act('sx-room', (f) => { const fd = new FormData(f), g = (k) => clamp(Math.round((num(fd.get(k)) ?? 0) / 5) * 5, 0, 720); save((d) => { d.room = { wd: g('wd'), we: g('we') }; }); OS.render(); OS.toast('Saved'); });
  OS.act('sx-lighten', () => {
    const s = OS.state; let moved = [];
    save((d) => { moved = lighten(s, d).map((x) => `${x.t} → ${dueLbl(x.due)}`); });
    OS.render(); OS.toast(moved.length ? `Moved ${moved.length}: ${moved.slice(0, 3).join('; ')}${moved.length > 3 ? '…' : ''}` : 'Nothing flexible to move. Fixed-date and important tasks stay put.');
  });
  OS.act('sx-nudge', (el) => { save((d) => { const x = tasks(d).find((y) => y.id === el.dataset.id); if (x) d.tasks.push(mkTask({ t: `Follow up with ${x.wait}: ${x.t}`.slice(0, 120), due: dayKey(), ctx: 'calls', area: x.area })); }); OS.render(); OS.toast('Follow-up added for today'); });
  OS.act('sx-cue', (f) => { const c = String(new FormData(f).get('c') || '').trim().slice(0, 80); save((d) => { d.cue = d.cue || {}; if (c) d.cue[f.dataset.id] = c; else delete d.cue[f.dataset.id]; }); OS.render(); OS.toast('Cue saved'); });
  // life admin
  OS.act('sx-r-save', (f) => {
    const fd = new FormData(f), g = (k, n) => String(fd.get(k) || '').trim().slice(0, n), n = mask(g('n', 80)); if (!n) return;
    const next = /^\d{4}-\d{2}-\d{2}$/.test(g('next', 10)) ? g('next', 10) : '';
    const v = { n, kind: KINDS.some((x) => x[0] === g('kind', 10)) ? g('kind', 10) : 'other', next, rep: anchor(repOf(g('rep', 4)), next), amt: num(fd.get('amt')) != null ? r2(Math.abs(num(fd.get('amt')))) : null, who: WHO.some((w) => w[0] === g('who', 8)) ? g('who', 8) : 'me', lead: clamp(Math.round(num(fd.get('lead')) ?? 3), 0, 60), note: mask(g('note', 160)) };
    save((d) => { const r = f.dataset.id && (d.resp || []).find((y) => y.id === f.dataset.id); if (r) Object.assign(r, v); else d.resp = (d.resp || []).concat([{ id: uid(), ...v, log: [], at: new Date().toISOString() }]).slice(-400); });
    X.redit = null; OS.render(); OS.toast(f.dataset.id ? 'Saved' : `Added ${n}`);
  });
  OS.act('sx-r-done', (el) => { let msg = ''; save((d) => { const r = (d.resp || []).find((y) => y.id === el.dataset.id); if (!r) return; const w = paid(r); msg = w === 'next' ? `${r.n}: next due ${when(r.next)}` : `${r.n}: done`; }); OS.render(); OS.toast(msg); });
  OS.act('sx-r-date', (f) => { const v = String(new FormData(f).get('d') || ''); if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return; save((d) => { const r = (d.resp || []).find((y) => y.id === f.dataset.id); if (r) { r.next = v; r.rep = anchor(r.rep, v); } }); OS.render(); });
  OS.act('sx-r-edit', (el) => { X.redit = el.dataset.id; OS.render(); const f = document.getElementById('sx-rform'); if (f) { f.scrollIntoView({ block: 'start' }); const n = document.getElementById('sx-rn'); if (n) n.focus(); } });
  OS.act('sx-r-edit-x', () => { X.redit = null; OS.render(); });
  OS.act('sx-r-del', (el) => { if (!confirm('Delete this from Life admin?')) return; save((d) => { d.resp = (d.resp || []).filter((y) => y.id !== el.dataset.id); }); OS.render(); });
  OS.act('sx-starter', (f) => {
    const fd = new FormData(f), add = [];
    STARTER.forEach(([, L], gi) => L.forEach(([n, kind, rp], ii) => { if (fd.get(`s${gi}_${ii}`)) add.push({ id: uid(), n, kind, next: '', rep: repOf(rp), amt: null, who: 'me', lead: kind === 'renew' ? 30 : 3, note: '', log: [], at: new Date().toISOString() }); }));
    if (!add.length) { OS.toast('Tick the ones that apply to you first'); return; }
    save((d) => { const have = new Set((d.resp || []).filter((r) => !r.off).map((r) => r.n.toLowerCase())); d.resp = (d.resp || []).concat(add.filter((a) => !have.has(a.n.toLowerCase()))).slice(-400); });
    OS.render(); OS.toast(`${add.length} added. Give each its next date under “Needs a date”.`);
  });
  OS.act('sx-ics', () => {
    if (!OS.care) return;
    const d = read(), evs = [];
    // all-day items: a reminder "N days before" fires at 9:00 that day (the trigger counts back from midnight)
    resp(d).filter((r) => r.next).forEach((r) => evs.push({ d: r.next, title: `${r.n}${r.amt != null ? ` · ${money(r.amt, true)}` : ''}`, desc: `${kindName(r.kind)}${r.note ? ` · ${r.note}` : ''} · from Myo Life manager`, rrule: RRULE(r.rep), alarm: r.lead ? r.lead * 1440 - 540 : 0, uid: `sx-${r.id}` }));
    open(d).filter((x) => x.due).forEach((x) => evs.push({ d: x.due, time: x.time || '', dur: est(x), title: x.t, rrule: RRULE(x.rep), alarm: x.time ? 15 : 0, uid: `sx-${x.id}` }));
    const text = OS.care.ics(evs), dl = OS.caps && OS.caps.downloads;
    if (dl) { dl.save({ filename: 'myo-life-admin.ics', data: text }).then(() => OS.toast('Calendar file saved'), () => {}); return; }
    const url = URL.createObjectURL(new Blob([text], { type: 'text/calendar' })), a = document.createElement('a'); a.href = url; a.download = 'myo-life-admin.ics'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000);
    OS.toast(`Calendar file downloaded: ${evs.length} item${evs.length > 1 ? 's' : ''}. Open it to add them.`);
  });
  // money
  OS.act('sx-m-set', (f) => { const fd = new FormData(f), a = num(fd.get('income')), b = num(fd.get('savings')); save((d) => { d.money = { ...(d.money || {}), income: a != null ? Math.abs(a) : null, savings: b != null ? Math.abs(b) : null }; }); OS.render(); OS.toast('Saved on this device'); });
  OS.change('sx-used', (el) => { save((d) => { const r = (d.resp || []).find((y) => y.id === el.dataset.id); if (r) r.used = el.value || null; }); OS.render(); });
  OS.act('sx-cancel', (el) => {
    save((d) => { const r = (d.resp || []).find((y) => y.id === el.dataset.id); if (!r || r.cancel) return; r.cancel = true; const yr = r.amt != null && r.rep ? ` (about ${money(r.amt * perMonth(r.rep) * 12)} a year)` : ''; d.tasks = tasks(d).concat([mkTask({ t: `Cancel ${r.n}${yr}`, due: r.next && r.next > dayKey() ? plus(r.next, -1) : dayKey(), ctx: 'computer', area: 'money', imp: true }, { respId: r.id })]); });
    OS.render(); OS.toast('Added a task to cancel it before it renews');
  });
  OS.change('sx-csv', async (el) => {
    const file = el.files && el.files[0]; if (!file) return;
    if (file.size > 8 * 1024 * 1024) { X.tip = 'That file is over 8 MB. Export a shorter date range and try again.'; OS.render(); return; }
    let res; try { res = importCSV(await file.text()); } catch (e) { res = { err: 'Myo couldn’t read that file.' }; }
    if (res.err) { X.tip = res.err; OS.render(); return; }
    save((d) => { d.money = { ...(d.money || {}), tx: res.tx, flipped: res.flip, imported: dayKey() }; });
    X.tip = `Read ${res.tx.length} transactions on this device${res.flip ? '. Most amounts were positive, so Myo treated them as spending (a card statement?); flip them if that’s wrong.' : '.'}`;
    OS.render();
  });
  OS.act('sx-flip', () => { save((d) => { const M = d.money || {}; M.tx = (M.tx || []).map((x) => ({ ...x, amt: -x.amt, cat: catOf(x.desc, -x.amt) })); M.flipped = !M.flipped; d.money = M; }); OS.render(); });
  OS.act('sx-tx-x', () => { if (!confirm('Remove the imported transactions from this device?')) return; save((d) => { if (d.money) { delete d.money.tx; delete d.money.flipped; delete d.money.imported; } }); X.tip = ''; OS.render(); });
  OS.act('sx-rec-add', (el) => {
    let nm = '';
    save((d) => { const c = recurring(d).find((x) => x.k === el.dataset.k); if (!c) return; nm = c.name; d.resp = (d.resp || []).concat([{ id: uid(), n: c.name, kind: c.kind, next: c.next < dayKey() ? (() => { let n = c.next; while (n < dayKey()) n = step(n, c.rep); return n; })() : c.next, rep: c.rep, amt: c.amt, who: 'me', lead: 3, note: 'From your bank file', log: [], at: new Date().toISOString() }]); });
    OS.render(); if (nm) OS.toast(`Added ${nm} to Life admin`);
  });
  OS.act('sx-rec-x', (el) => { save((d) => { d.money = d.money || {}; d.money.dismiss = (d.money.dismiss || []).concat([el.dataset.k]).slice(-200); }); OS.render(); });
  // review
  OS.change('sx-step', (el) => { save((d) => { const w = weekOf(dayKey()); if (!d.review || d.review.w !== w) d.review = { ...(d.review || {}), w, steps: {} }; d.review.steps[el.dataset.i] = el.checked; }); OS.render(); });
  OS.act('sx-focus', (f) => { const fd = new FormData(f), ids = [...fd.keys()].filter((k) => k.startsWith('f_')).map((k) => k.slice(2)).slice(0, 3); save((d) => { d.focus = { w: weekOf(dayKey()), ids }; }); OS.render(); OS.toast(ids.length ? `Focus set: ${ids.length} for this week` : 'Focus cleared'); });
  OS.act('sx-review-done', () => { save((d) => { d.review = { ...(d.review || {}), last: dayKey() }; }); OS.render(); OS.toast('Review done. Your list can be trusted again.'); });

  OS.secretary = {
    read, parse, mkTask, complete, score, body, areaName, edit: save,   // Unload (js/unload.js) works on the same task list
    // plain words in, a task out (the Twin secretary captures with this)
    capture(q) {
      const o = parse(q), x = mkTask(o); if (!x.t) return null;
      save((d) => { d.tasks = tasks(d).concat([x]).slice(-800); });
      return { t: x.t, due: x.due ? dueLbl(x.due) : '', time: x.time || '', rep: x.rep ? repTxt(x.rep).toLowerCase() : '', amt: x.amt, masked: o.masked };
    },
    // the top open tasks right now: overdue and today first, then by importance (titles and due labels only)
    next(n = 3) {
      const k = dayKey(); return open(read()).filter((x) => !x.wait && !x.inbox).sort((a, b) => score(b, k) - score(a, k)).slice(0, n).map((x) => ({ t: x.t, due: x.due ? dueLbl(x.due) : '', late: !!x.due && x.due < k }));
    },
    status(s) {
      const d = read(), T = open(d); if (!T.length && !resp(d).length) return ['Tasks, bills and life admin', 'muted'];
      const L = load(s, d), late = L.late.length + L.rlate.length;
      return [late ? `${late} overdue · ${L.today.length} due today` : L.today.length ? `${L.today.length} due today · load ${L.band[0].toLowerCase()}` : `Nothing due today · ${T.length} open`, late ? 'warn' : L.band[1] === 'bad' ? 'warn' : 'good'];
    },
    // dated items for the Care calendar
    calendar() {
      const d = read(), out = [];
      open(d).forEach((x) => { if (x.due) out.push({ d: x.due, title: x.t, cat: 'Task', time: x.time || undefined }); });
      resp(d).forEach((r) => occur(r, 120).forEach((k) => out.push({ d: k, title: `${r.n}${r.amt != null ? ` · ${money(r.amt, true)}` : ''}`, cat: r.kind === 'bill' || r.kind === 'sub' ? 'Bill' : 'Life admin' })));
      return out;
    }
  };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — UNLOAD: put everything in your head down, then do only what fits today ═══
   Put it down · write or dictate anything, in any order. Each thought becomes a task in Life manager (js/secretary.js, one
                 shared list), filed under a part of life. A feeling is kept as a note, never turned into a chore. Words
                 that suggest danger bring up help first and are not saved
   Today       · one to three steps, fewer after short sleep, low HRV or high stress, each with the reason it's there.
                 Anything else due today is always mentioned, so a calm screen never hides a deadline
   Come back   · nothing is called late. A step that keeps returning gets one question: keep, shrink or let go. Undo works
                 on the last change
   Made for anyone whose head gets full, people with ADHD included. Not a treatment, and it measures nothing about you.
   Privacy: this device only (localStorage "myo-unload" and Life manager's own store), in "Download my data", removed by
   "Delete my data". Never sent to Myo AI. */
(function () {
  'use strict';
  const { esc, dayKey, uid } = OS, KEY = 'myo-unload', M = OS.secretary, today = () => dayKey();
  const txt = (v, n) => String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, n), isDay = (v) => /^\d{4}-\d{2}-\d{2}$/.test(String(v || '')), gap = (a, b) => Math.round((new Date(`${b}T12:00`) - new Date(`${a}T12:00`)) / 864e5), n1 = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`, ids = (a) => (Array.isArray(a) ? a.filter((x) => typeof x === 'string') : []);
  function shape(o) {
    o = o && typeof o === 'object' ? o : {}; return { v: 1, day: isDay(o.day) ? o.day : null, pick: ids(o.pick).slice(0, 5), skip: ids(o.skip).slice(-200), n: [1, 2, 3, 4, 5].includes(o.n) ? o.n : null, notes: (Array.isArray(o.notes) ? o.notes : []).filter((x) => x && isDay(x.d) && x.t).slice(-300).map((x) => ({ id: String(x.id || uid()), d: x.d, t: txt(x.t, 400) })), back: +o.back > 0 ? +o.back : 0, less: +o.less > 0 ? Math.min(5, +o.less) : 0 };
  }
  const read = () => { try { return shape(JSON.parse(localStorage.getItem(KEY))); } catch { return shape(); } };
  const write = (u) => { try { localStorage.setItem(KEY, JSON.stringify(u)); return true; } catch { OS.toast('This device is out of room, so that wasn’t saved.'); return false; } };
  const U = { undo: null, help: '', got: '', small: null, old: false };

  /* ── from words to thoughts ── */
  const DO = /^(call|phone|ring|text|e-?mail|message|reply|pay|book|buy|order|return|renew|cancel|clean|tidy|wash|fix|finish|start|send|write|read|make|cook|pick|drop|get|go|find|check|ask|tell|plan|look|sort|print|sign|fill|submit|apply|schedule|cut|move|put|take|water|feed|walk|update|back ?up|charge|remember|don.?t forget)\b/i;
  const MUST = /\b(need to|have to|has to|must|should|got to|gotta|remember to|don.?t forget to)\b/i;
  const FEEL = /\b(i feel|i.?m feeling|feeling|anxious|sad|worried|scared|afraid|overwhelmed|exhausted|lonely|angry|guilty|ashamed|stressed|hopeless|frustrated|burnt? out|i hate|i miss|i wish|can.?t cope|too much)\b/i;
  function split(raw) {
    const out = []; String(raw || '').split(/\r?\n|;/).forEach((l) => {
      l.replace(/^\s*(?:[•*–-]|\d{1,2}[.)])\s+/, '').split(/(?<=[a-z)][.!?])(?<!\b(?:Dr|Mr|Mrs|Ms|St|vs|etc)\.)\s+(?=[A-Z])|\s+(?:and then|oh and)\s+/i).forEach((p) => {
        const c = p.split(/,\s+/); if (c.length >= 3 && c.every((x) => x.trim().split(/\s+/).length <= 7 && !FEEL.test(x))) out.push(...c.map((x) => x.replace(/^and\s+/i, ''))); else out.push(p);
      });
    });
    return out.map((x) => x.replace(/\s+/g, ' ').trim().replace(/[.,]+$/, '')).filter((x) => /[\p{L}\p{N}]/u.test(x)).slice(0, 60);
  }
  const isFeeling = (t) => FEEL.test(t) && !DO.test(t) && !MUST.test(t);
  const danger = (t) => (OS.twinsec && OS.twinsec.urgent ? OS.twinsec.urgent(t) : null);
  const clean = (t) => t.replace(/^(?:i\s+)?(?:really\s+|also\s+)?(?:need to|have to|must|should|got to|gotta|remember to|don.?t forget to)\s+/i, '');

  /* ── how many, and which ── */
  function room(s, u) { const B = M.body(s), n = B.f >= 1 ? 3 : B.f >= 0.8 ? 2 : 1; return { n: u.n || n, auto: n, why: B.why, own: !!u.n }; }
  const did = (x, k) => x.done === k || (!x.done && (x.log || []).includes(k));   // a repeating task moves to its next date once done
  const ready = (x, k) => !x.done && !did(x, k) && !x.wait && (!x.due || gap(k, x.due) <= 7);
  function choose(tasks, u, k, n) {
    const have = u.pick.map((id) => tasks.find((x) => x.id === id)).filter((x) => x && (!x.done || did(x, k))), out = have.slice(), areas = {}; out.forEach((x) => { areas[x.area] = 1; });
    const pool = tasks.filter((x) => ready(x, k) && !u.skip.includes(x.id) && !out.includes(x)), v = (x) => M.score(x, k) + (areas[x.area] ? 0 : 8) + Math.min(6, (x.moved || 0) * 2);
    while (out.length < n && pool.length) { pool.sort((a, b) => v(b) - v(a) || String(a.at).localeCompare(String(b.at))); const x = pool.shift(); out.push(x); areas[x.area] = 1; }
    return out.map((x) => x.id);
  }
  function reason(x, k) {
    if (x.due) { const g = gap(k, x.due); if (g === 0) return 'It’s for today'; if (g === 1) return 'It’s for tomorrow'; if (g > 1) return `It’s for ${new Date(`${x.due}T12:00`).toLocaleDateString(undefined, { weekday: 'long' })}`; return 'Its date has passed, and it still matters'; }
    if (x.imp || x.star) return 'You marked it important'; if (x.est && x.est <= 10) return 'It’s a quick one'; if (x.moved) return 'You’ve carried it for a while'; return 'It’s from a different part of your life';
  }
  // the first look each day: yesterday's unfinished steps go back quietly, and the day starts empty
  function dayOf(s) {
    const u = read(), k = today(); let T = M.read().tasks || [];
    if (u.day !== k) {
      const left = u.day ? u.pick.filter((id) => { const x = T.find((y) => y.id === id); return x && !x.done && !did(x, u.day); }) : [];
      if (left.length) M.edit((d) => { (d.tasks || []).forEach((x) => { if (left.includes(x.id)) x.moved = (x.moved || 0) + 1; }); });
      u.back = u.day ? Math.max(0, gap(u.day, k)) : 0; u.day = k; u.pick = []; u.skip = []; u.less = 0; write(u); T = M.read().tasks || [];
    }
    const R = room(s, u), p = choose(T, u, k, Math.max(0, R.n - u.less)); if (p.join() !== u.pick.join()) { u.pick = p; write(u); }
    const steps = u.pick.map((id) => T.find((x) => x.id === id)).filter(Boolean), rest = T.filter((x) => !x.done && !u.pick.includes(x.id)), due = rest.filter((x) => !x.wait && x.due && x.due <= k);
    return { u, k, R, steps, rest, due, done: steps.filter((x) => did(x, k)).length, T };
  }

  /* ── drawing ── */
  const btn = (a, l, x = '', c = 'btn ghost sm') => `<button type="button" class="${c}" data-act="unl-${a}" ${x}>${l}</button>`, card = (h, b, s = '') => `<section class="card"><div class="card-h"><h2>${h}</h2>${s}</div>${b}</section>`;
  function thread(n, done) {   // a nerve that lights up from one cell to the next
    if (!n) return ''; const W = 320, x = (i) => (n === 1 ? W / 2 : 24 + (i * (W - 48)) / (n - 1)), y = (i) => (i % 2 ? 40 : 24), seg = Array.from({ length: n - 1 }, (_, i) => `<path class="${i < done - 1 ? 'on' : ''}" d="M${x(i)} ${y(i)}C${x(i) + 40} ${y(i) + 14} ${x(i + 1) - 40} ${y(i + 1) - 14} ${x(i + 1)} ${y(i + 1)}"/>`).join('');
    return `<svg class="unl-t" viewBox="0 0 ${W} 64" role="img" aria-label="${done} of ${n} done">${seg}${Array.from({ length: n }, (_, i) => `<circle class="${i < done ? 'on' : ''}" cx="${x(i)}" cy="${y(i)}" r="9"/>`).join('')}</svg>`;
  }
  function stepRow(x, k) {
    const id = `data-id="${esc(x.id)}"`, on = did(x, k), ask = !on && (x.moved || 0) >= 3 && (x.asked || 0) < x.moved;
    if (U.small === x.id) return `<li><form data-submit="unl-small" ${id} class="unl-form"><label class="field"><span>What’s the first five minutes of “${esc(x.t)}”?</span><input name="t" maxlength="120" required></label><div class="row"><button class="btn sm">Use that instead</button>${btn('smallx', 'Never mind')}</div></form></li>`;
    return `<li class="${on ? 'on' : ''}"><button type="button" class="sx-tick ${on ? 'on' : ''}" data-act="unl-tick" ${id} aria-pressed="${on}" aria-label="${on ? 'Not done' : 'Done'}: ${esc(x.t)}">${OS.icon('check', 14)}</button><div class="unl-b"><b>${esc(x.t)}</b><small>${on ? 'Done' : esc(reason(x, k))}${x.area ? ` · ${esc(M.areaName(x.area))}` : ''}</small>${ask ? `<p class="small">This one keeps coming back. What would help?</p><div class="row">${btn('keep', 'Keep it', id)}${btn('shrink', 'Make it smaller', id)}${btn('go', 'Let it go', id)}</div>` : on ? '' : `<div class="row">${btn('swap', 'Swap', id)}${btn('later', 'Not today', id)}</div>`}</div></li>`;
  }
  function view(s) {
    const D = dayOf(s), { u, k, R, steps } = D, all = steps.length && D.done === steps.length, open = D.rest.filter((x) => !x.done), by = {}; open.forEach((x) => { (by[x.area || ''] = by[x.area || ''] || []).push(x); });
    const say = R.own ? `You chose ${n1(R.n, 'step')} a day.` : R.why.length ? `Fewer today, because ${R.why.join(' and ')}.` : '';
    const put = card(steps.length || open.length ? 'Put something else down' : 'Put it all down', `<form data-submit="unl-put" class="unl-form"><label class="field"><span>Everything on your mind, in any order</span><textarea name="t" rows="${steps.length ? 3 : 6}" maxlength="6000" placeholder="call the dentist&#10;rent is due Friday&#10;I feel behind on everything"></textarea></label><button class="btn">Unload</button></form><p class="small">New line for each thought. To talk instead, use the microphone on your keyboard.</p>`);
    const now = steps.length ? card(all ? 'That’s enough for today' : 'Today', `${thread(steps.length, D.done)}${all ? '<p>Everything you set out to do is done. The rest can wait, and Myo is holding it.</p>' : say ? `<p class="small">${esc(say)}</p>` : ''}<ul class="unl-l">${steps.map((x) => stepRow(x, k)).join('')}</ul>${all && open.some((x) => ready(x, k)) ? btn('more', 'I have room for one more') : ''}`) : open.length ? card('Today', `<p>Nothing else is on for today. Myo is holding the rest.</p>${open.some((x) => ready(x, k)) ? btn('more', 'I have room for one') : ''}`) : '';
    return `${OS.ui.head('Life manager', 'Unload', 'Put everything in your head down here. Myo holds it and shows you only what fits today.')}<div class="unl">
      ${U.help ? `<section class="card" role="alert"><p><b>${esc(U.help)}</b></p><p class="small">That line wasn’t saved or turned into a task.</p><div class="row"><a class="btn sm" href="tel:988">Call 988</a><a class="btn ghost sm" href="sms:988">Text 988</a><a class="btn ghost sm" href="#emergency">Emergency page</a>${btn('helpx', 'Close')}</div></section>` : ''}
      ${U.got || U.undo ? `<p class="unl-f" role="status"><span>${esc(U.got)}</span>${U.undo ? btn('undo', 'Undo') : ''}</p>` : u.back >= 3 && steps.length ? '<p class="unl-f" role="status">Welcome back. Nothing piled up: here’s a fresh day.</p>' : ''}
      ${now}${D.due.length ? `<section class="card"><details><summary>${D.due.length === 1 ? 'One more thing has' : `${D.due.length} more things have`} a date of today or earlier</summary><ul class="unl-l">${D.due.slice(0, 20).map((x) => `<li><div class="unl-b"><b>${esc(x.t)}</b>${x.hard ? '<small>Fixed date</small>' : ''}<div class="row">${btn('add', 'Add to today', `data-id="${esc(x.id)}"`)}</div></div></li>`).join('')}</ul></details></section>` : ''}
      ${put}
      ${open.length ? `<section class="card"><details ${U.old ? 'open' : ''}><summary>Everything Myo is holding (${open.length})</summary>${Object.entries(by).sort((a, b) => b[1].length - a[1].length).map(([a, L]) => `<h3 class="ptb-day">${esc(a ? M.areaName(a) : 'Everything else')}</h3><ul class="unl-l">${L.slice(0, 40).map((x) => `<li><div class="unl-b"><b>${esc(x.t)}</b><div class="row">${btn('add', 'Do today', `data-id="${esc(x.id)}"`)}${btn('go', 'Let it go', `data-id="${esc(x.id)}"`)}</div></div></li>`).join('')}</ul>`).join('')}<p class="small">Dates, repeats and bills are in <a href="#secretary">Life manager</a>.</p></details></section>` : ''}
      ${u.notes.length ? `<section class="card"><details><summary>Feelings you put down (${u.notes.length})</summary><ul class="unl-l">${u.notes.slice(-20).reverse().map((x) => `<li><div class="unl-b"><b>${esc(x.t)}</b><small>${esc(OS.fmtDate(x.d))}</small><div class="row">${btn('note', 'Remove', `data-id="${esc(x.id)}"`)}</div></div></li>`).join('')}</ul><p class="small">These aren’t tasks. ${OS.views.emotions ? '<a href="#emotions">Emotions</a> can help you look at one more closely.' : ''}</p></details></section>` : ''}
      <section class="card"><details><summary>How it works</summary><form data-submit="unl-n" class="unl-form"><label class="field"><span>Steps a day</span><select name="n"><option value="">Let Myo decide</option>${[1, 2, 3, 4, 5].map((n) => `<option value="${n}" ${u.n === n ? 'selected' : ''}>${n}</option>`).join('')}</select></label><button class="btn sm">Save</button></form>
        <ul><li>Myo shows up to three steps, and fewer after short sleep, low heart rate variability or a stressful day.</li><li>People hold only about four things in mind at once (<a href="https://pubmed.ncbi.nlm.nih.gov/11515286/" target="_blank" rel="noopener">Cowan 2001</a>).</li><li>Making a plan for an unfinished goal stopped it from interrupting people’s thoughts (<a href="https://pubmed.ncbi.nlm.nih.gov/21688924/" target="_blank" rel="noopener">Masicampo 2011</a>).</li><li>In a small sleep-lab study, people who wrote a to-do list at bedtime fell asleep faster than people who wrote about finished tasks (<a href="https://pubmed.ncbi.nlm.nih.gov/29058942/" target="_blank" rel="noopener">Scullin 2018</a>).</li></ul>
        <p class="small">Unload is for anyone whose head gets full, including people with ADHD. It hasn’t been tested as a treatment, and it isn’t one. Everything stays on this device.</p></details></section></div>`;
  }
  OS.register('unload', { title: 'Unload', icon: 'unload', render: view });

  /* ── actions: every change can be taken back once ── */
  const act = (n, f) => OS.act(`unl-${n}`, f), snap = () => ({ t: JSON.stringify(M.read()), u: JSON.stringify(read()) });
  function change(msg, fn) { const b = snap(); fn(); U.undo = b; U.got = msg; U.help = ''; OS.render(); }
  const task = (id, fn) => M.edit((d) => { const x = (d.tasks || []).find((y) => y.id === id); if (x) fn(x, d); }), own = (fn) => { const u = read(); fn(u); write(u); };
  function put(raw) {
    const L = split(raw), out = { tasks: 0, notes: 0, help: '' }, T = [], N = [];
    L.forEach((l) => { const g = danger(l); if (g) { out.help = out.help || g.say; return; } if (isFeeling(l)) { N.push({ id: uid(), d: today(), t: txt(l, 400) }); return; } const o = M.parse(clean(l)); if (o.t) T.push(M.mkTask(o)); });
    if (T.length) M.edit((d) => { d.tasks = (d.tasks || []).concat(T).slice(-800); }); if (N.length) own((u) => { u.notes = u.notes.concat(N).slice(-300); }); out.tasks = T.length; out.notes = N.length; return out;
  }
  act('put', (f) => { const raw = f.elements.t.value; if (!raw.trim()) { f.elements.t.focus(); return; } const b = snap(), r = put(raw); U.help = r.help; U.undo = r.tasks || r.notes ? b : null; U.got = [r.tasks ? `${n1(r.tasks, 'thing')} put down` : '', r.notes ? `${n1(r.notes, 'feeling')} kept as a note, not a task` : ''].filter(Boolean).join(', ') + (r.tasks || r.notes ? '.' : ''); OS.render(); });
  act('tick', (el) => { const id = el.dataset.id, k = today(), x = (M.read().tasks || []).find((y) => y.id === id); if (!x) return; change(did(x, k) ? 'Back on today.' : 'Done.', () => task(id, (y) => { if (did(y, k)) { y.log = (y.log || []).filter((d) => d !== k); if (y.done) y.done = null; else y.due = k; } else M.complete(y); })); });
  const drop = (id) => own((u) => { u.pick = u.pick.filter((i) => i !== id); u.skip.push(id); });
  act('swap', (el) => { const D = dayOf(OS.state); if (!D.T.some((x) => ready(x, D.k) && !D.u.pick.includes(x.id) && !D.u.skip.includes(x.id))) { OS.toast('There’s nothing else to swap in right now.'); return; } change('Swapped.', () => drop(el.dataset.id)); });
  act('later', (el) => change('Not today. Myo is holding it.', () => { drop(el.dataset.id); own((u) => { u.less++; }); }));
  act('add', (el) => change('Added to today.', () => own((u) => { u.skip = u.skip.filter((i) => i !== el.dataset.id); if (!u.pick.includes(el.dataset.id)) u.pick = [el.dataset.id].concat(u.pick).slice(0, 5); })));
  act('more', () => { const D = dayOf(OS.state); if (D.steps.length >= 5) { OS.toast('Five is the most for one day.'); return; } const p = choose(D.T, D.u, D.k, D.steps.length + 1); change('One more added.', () => own((u) => { u.pick = p.slice(0, 5); })); });
  act('keep', (el) => change('Kept.', () => task(el.dataset.id, (x) => { x.asked = (x.moved || 0) + 2; })));
  act('shrink', (el) => { U.small = el.dataset.id; OS.render(); const i = document.querySelector('[data-submit="unl-small"] input'); if (i) i.focus(); }); act('smallx', () => { U.small = null; OS.render(); });
  act('small', (f) => { const t = txt(f.elements.t.value, 120); if (!t) return; U.small = null; change('Made smaller.', () => task(f.dataset.id, (x) => { x.note = txt(`${x.note ? `${x.note} · ` : ''}From: ${x.t}`, 300); x.t = t; x.est = 5; x.moved = 0; x.asked = 0; })); });
  act('go', (el) => change('Let go.', () => { M.edit((d) => { d.tasks = (d.tasks || []).filter((x) => x.id !== el.dataset.id); }); drop(el.dataset.id); }));
  act('note', (el) => change('Removed.', () => own((u) => { u.notes = u.notes.filter((x) => x.id !== el.dataset.id); })));
  act('n', (f) => change('Saved.', () => own((u) => { u.less = 0; u.n = f.elements.n.value ? +f.elements.n.value : null; u.pick = u.pick.filter((id) => (M.read().tasks || []).some((x) => x.id === id && did(x, today()))); })));
  act('undo', () => { const b = U.undo; if (!b) return; try { M.edit((d) => { Object.keys(d).forEach((q) => delete d[q]); Object.assign(d, JSON.parse(b.t)); }); localStorage.setItem(KEY, b.u); U.got = 'Undone.'; } catch { U.got = 'That couldn’t be undone.'; } U.undo = null; OS.render(); });
  act('helpx', () => { U.help = ''; OS.render(); });
  if (OS.on) OS.on('route', (n) => { if (n !== 'unload') { U.undo = null; U.got = ''; U.help = ''; U.small = null; } });

  OS.unload = { KEY, read, shape, split, isFeeling, put, choose, reason, room, dayOf, status(s) { const u = read(); if (u.day !== today() || !u.pick.length) return ['Put everything down', 'muted']; const D = dayOf(s); return [D.done === D.steps.length ? 'Enough for today' : `${D.done} of ${D.steps.length} done today`, 'good']; } };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — 3D BODY SCAN: your measured shape, which your digital twin takes on ═══
   Photo scan   · a front and a side photo (chosen, or taken with Myo's 10-second camera timer) and your height. MediaPipe Pose
                  Landmarker finds 33 body points and the body's outline on this device. Myo reads the outline's width (front)
                  and depth (side) at the neck, chest, waist, hips, thigh, calf and upper arm, scales them by your height and
                  turns each width and depth into a girth with Ramanujan's ellipse formula. Every edge can be dragged before saving.
   3D scan file · an OBJ, PLY or STL from a 3D scanning app (a phone with a depth sensor, say) or a body scanner. Myo finds which
                  way is up and the units, trims a floor, slices the body at the same levels and measures around the convex
                  outline of each slice, the way a tape spans hollows.
   Tape         · typed tape-measure girths. A tape check within a week of a photo scan sets a personal correction for photos.
   Your shape   · girths and their change, waist-to-height and waist-to-hip ratios, two body-fat estimates (US Navy, RFM), left
                  and right differences, a turning 3D figure of your measured shape, and the digital twin, which is reshaped from
                  your latest scan at every level.
   Privacy      · photos and scan files are read in the browser and never saved or sent anywhere; only the measurements are
                  kept (s.bodyscan), with the rest of your Myo data: in Download my data, removed by Delete my data.
   Estimates, not a diagnosis: photo girths are typically within a few centimetres of a tape, not exact. */
(function () {
  'use strict';
  const { esc, icon, pill, dayKey, addDays, clamp, uid } = OS;
  const MP = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14';
  const POSE = 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_full/float16/1/pose_landmarker_full.task';
  const KEYS = [['neck', 'Neck'], ['chest', 'Chest'], ['waist', 'Waist'], ['hip', 'Hips'], ['thigh', 'Thigh'], ['calf', 'Calf'], ['arm', 'Upper arm']];
  const NAME = Object.fromEntries(KEYS);
  // plausible adult girths (cm): outside these an edge is probably wrong
  const OK = { neck: [25, 60], chest: [60, 175], waist: [50, 175], hip: [60, 185], thigh: [30, 95], calf: [20, 65], arm: [15, 60] };
  // typical depth-to-width ratio of each cross-section, used only to draw a typed girth
  const ASPECT = { neck: 0.95, chest: 0.7, waist: 0.74, hip: 0.8, thigh: 1, calf: 1, arm: 1 };
  // girth as a share of height for a neutral figure, where a level hasn't been measured
  const NEUTRAL = { neck: 0.215, chest: 0.55, waist: 0.47, hip: 0.57, thigh: 0.33, calf: 0.21, arm: 0.18 };
  // at the chest and hips a body's cross-section is fuller than an ellipse (flatter sides); measured on Myo's 3D model
  const FULL = { chest: 1.035, hip: 1.035 };
  // an upper arm is deeper front to back than it is wide, and the side photo can't see it apart from the body
  const ARM_DEPTH = 1.2;
  const SRC = { photo: 'Photo scan', mesh: '3D scan file', tape: 'Tape measure' };
  const TABS = [['shape', 'Your shape'], ['photo', 'Photo scan'], ['file', '3D scan file'], ['tape', 'Tape measure'], ['how', 'How it works']];
  const BS = { tab: null, h: '', front: null, side: null, res: null, busy: '', err: '', ex: false, truth: null, mesh: null, meshErr: '', cam: { on: false, stream: null, facing: 'environment', n: 0, timer: 0 }, yaw: 0.5, drag: null, use: true };
  const r1 = (x) => Math.round(x * 10) / 10;
  const f1 = (x) => (x == null || !Number.isFinite(x) ? '–' : (Math.round(x * 10) / 10).toFixed(1));
  const ell = (W, D) => { const a = W / 2, b = D / 2, h = ((a - b) / (a + b)) ** 2; return Math.PI * (a + b) * (1 + (3 * h) / (10 + Math.sqrt(4 - 3 * h))); };
  const fmt = (k) => OS.fmtDate ? OS.fmtDate(k) : k;
  const sexOf = (s) => (s.profile && s.profile.sex === 'F' ? 'F' : 'M');

  /* ── stored scans ── */
  function ensure(s) { if (!s.bodyscan || typeof s.bodyscan !== 'object') s.bodyscan = {}; const B = s.bodyscan; if (!Array.isArray(B.scans)) B.scans = []; if (!B.cal || typeof B.cal !== 'object') B.cal = {}; return B; }
  const scans = (s) => ((s.bodyscan && s.bodyscan.scans) || []).slice().sort((a, b) => a.d.localeCompare(b.d) || (a.at || '').localeCompare(b.at || ''));
  // a photo scan with the member's tape correction applied
  function fixed(sc, cal) {
    if (!sc) return null; const g = { ...sc.g };
    if (sc.src === 'photo' && cal) KEYS.forEach(([k]) => { if (g[k] != null && cal[k]) g[k] = r1(g[k] * cal[k]); });
    return { ...sc, g, corrected: sc.src === 'photo' && cal && KEYS.some(([k]) => sc.g[k] != null && cal[k]) };
  }
  // your shape now: the newest value of each girth from scans in the 90 days before the latest one, so a quick tape
  // check of the waist doesn't drop the other girths a photo or 3D scan measured
  function shapeFrom(L, cal) {
    if (!L.length) return null; const top = L[L.length - 1], cut = dayKey(addDays(new Date(`${top.d}T12:00:00`), -90)), g = {}, from = {};
    let W = null, D = null, sh = null, lr = null;
    for (let i = L.length - 1; i >= 0; i--) {
      const x = fixed(L[i], cal); if (x.d < cut) break;
      KEYS.forEach(([k]) => { if (g[k] == null && x.g[k] != null) { g[k] = x.g[k]; from[k] = x.id; } });
      if (sh == null && x.sh) sh = x.sh; if (!W && x.W) { W = x.W; D = x.D; } if (!lr && x.lr) lr = x.lr;
    }
    return { ...fixed(top, cal), g, sh, W, D, lr, from, parts: new Set(Object.values(from)).size, corrected: KEYS.some(([k]) => from[k] && cal && cal[k] && (L.find((x) => x.id === from[k]) || {}).src === 'photo') };
  }
  function latest(s) { return shapeFrom(scans(s), (s.bodyscan || {}).cal); }

  /* ── pose and outline (MediaPipe, on this device) ── */
  let LM = null, LMp = null;
  function loadPose() {
    if (LM) return Promise.resolve(LM);
    if (!LMp) LMp = (async () => {
      const vision = await import(MP + '/vision_bundle.mjs'), files = await vision.FilesetResolver.forVisionTasks(MP + '/wasm');
      const mk = (d) => vision.PoseLandmarker.createFromOptions(files, { baseOptions: { modelAssetPath: POSE, delegate: d }, runningMode: 'IMAGE', numPoses: 1, outputSegmentationMasks: true });
      try { LM = await mk('GPU'); } catch { LM = await mk('CPU'); }
      return LM;
    })().catch((e) => { LMp = null; throw e; });
    return LMp;
  }
  // photos are scaled to at most 1024 px tall before measuring
  function toCanvas(img) {
    const w0 = img.naturalWidth || img.videoWidth || img.width, h0 = img.naturalHeight || img.videoHeight || img.height, k = Math.min(1, 1024 / h0);
    const c = document.createElement('canvas'); c.width = Math.round(w0 * k); c.height = Math.round(h0 * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); return c;
  }
  function maskOf(mk) { const w = mk.width, h = mk.height, f = mk.getAsFloat32Array(), a = new Uint8Array(w * h); for (let i = 0; i < a.length; i++) a[i] = f[i] > 0.5 ? 1 : 0; return { w, h, a }; }
  function runs(M, y) {
    y = Math.round(y); if (y < 0 || y >= M.h) return [];
    const o = y * M.w, out = []; let s = -1;
    for (let x = 0; x <= M.w; x++) { const on = x < M.w && M.a[o + x]; if (on && s < 0) s = x; else if (!on && s >= 0) { if (x - s >= 3) out.push([s, x - 1]); s = -1; } }
    return out;
  }
  const gap = (r, x) => (x < r[0] ? r[0] - x : x > r[1] ? x - r[1] : 0);
  const runNear = (R, x) => R.reduce((b, r) => (!b || gap(r, x) < gap(b, x) ? r : b), null);
  const longest = (R) => R.reduce((b, r) => (!b || r[1] - r[0] > b[1] - b[0] ? r : b), null);
  const hSeg = (k, y, r) => { const cx = (r[0] + r[1] + 1) / 2; return { k, c: [cx, y], d: [1, 0], t0: r[0] - cx, t1: r[1] + 1 - cx }; };
  function scanRows(y0, y1, get, pick) {
    let best = null;
    for (let y = Math.round(y0); y <= Math.round(y1); y++) { const r = get(y); if (!r) continue; const w = r[1] - r[0]; if (!best || (pick === 'min' ? w < best.w : w > best.w)) best = { y, r, w }; }
    return best;
  }
  function extent(M, L) {
    const xs = L.filter((p) => p.visibility == null || p.visibility > 0.3).map((p) => p.x * M.w);
    const lo = Math.min(...xs), hi = Math.max(...xs), pad = (hi - lo) * 0.6 + 20; let top = -1, bot = -1;
    for (let y = 0; y < M.h; y++) if (runs(M, y).some((r) => r[1] >= lo - pad && r[0] <= hi + pad)) { if (top < 0) top = y; bot = y; }
    return { top, bot };
  }
  async function detect(cv) {
    const lm = await loadPose(), r = lm.detect(cv);
    try {
      if (!r.landmarks || !r.landmarks.length || !r.segmentationMasks || !r.segmentationMasks.length) return null;
      const M = maskOf(r.segmentationMasks[0]), L = r.landmarks[0], e = extent(M, L);
      return e.top < 0 ? null : { M, lm: L, ...e };
    } finally { (r.segmentationMasks || []).forEach((m) => { try { m.close(); } catch { /* already closed */ } }); }
  }
  function tint(M) {
    const c = document.createElement('canvas'); c.width = M.w; c.height = M.h; const x = c.getContext('2d'), im = x.createImageData(M.w, M.h);
    for (let i = 0; i < M.a.length; i++) if (M.a[i]) { im.data[i * 4] = 40; im.data[i * 4 + 1] = 120; im.data[i * 4 + 2] = 220; im.data[i * 4 + 3] = 70; }
    x.putImageData(im, 0, 0); return c;
  }

  /* ── where to measure: the front photo ── */
  function front(det) {
    const M = det.M, L = det.lm, P = (i) => [L[i].x * M.w, L[i].y * M.h], mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const S = mid(P(11), P(12)), Hp = mid(P(23), P(24)), K = mid(P(25), P(26)), A = mid(P(27), P(28)), Mo = mid(P(9), P(10));
    const span = Hp[1] - S[1], cx = (S[0] + Hp[0]) / 2, segs = [], warn = [];
    const at = (x) => (y) => runNear(runs(M, y), x), clipped = new Set();
    // where an arm touches the body, cut the torso's edge at the arm's inner side, found from the line of the arm
    const armX = (y, ids) => { const p = ids.map(P); for (let i = 0; i < p.length - 1; i++) { const a = p[i], b = p[i + 1]; if ((y - a[1]) * (y - b[1]) <= 0 && a[1] !== b[1]) return a[0] + ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]); } return null; };
    const hw = 0.022 * (det.bot - det.top);
    const torso = (y) => {
      const r = runNear(runs(M, y), cx); if (!r) return null; let [a, b] = r, cut = false;
      for (const ids of [[11, 13, 15, 19], [12, 14, 16, 20]]) { const x = armX(y, ids); if (x == null) continue; if (x < cx && a < x + hw) { a = Math.round(x + hw); cut = true; } if (x > cx && b > x - hw) { b = Math.round(x - hw); cut = true; } }
      if (b - a < 4) return null; const o = [a, b]; o.cut = cut; return o;
    };
    const add = (k, b) => { if (b && b.r) { segs.push(hSeg(k, b.y, b.r)); if (b.r.cut) clipped.add(k); } else warn.push(k); };
    add('neck', scanRows(Mo[1] + 0.35 * (S[1] - Mo[1]), S[1] - 0.15 * (S[1] - Mo[1]), at(S[0]), 'min'));
    const shY = S[1] + 0.06 * span; add('sh', { y: shY, r: at(cx)(shY) });
    const chY = S[1] + 0.3 * span; add('chest', { y: chY, r: torso(chY) });
    add('waist', scanRows(S[1] + 0.5 * span, S[1] + 0.85 * span, torso, 'min'));
    add('hip', scanRows(Hp[1] - 0.08 * span, Hp[1] + 0.15 * (K[1] - Hp[1]), torso, 'max'));
    // legs: each leg's run is the one nearest the line from its hip (or knee) to its knee (or ankle); touching legs are split between them
    const along = (a, b, y) => { const p = P(a), q = P(b), t = (y - p[1]) / ((q[1] - p[1]) || 1); return p[0] + (q[0] - p[0]) * t; };
    const leg = (y, side, upper) => {
      const R = runs(M, y), xl = upper ? along(23, 25, y) : along(25, 27, y), xr = upper ? along(24, 26, y) : along(26, 28, y);
      const rl = runNear(R, xl), rr = runNear(R, xr); if (!rl || !rr) return null;
      if (rl === rr) { const m = Math.round((xl + xr) / 2), x = side === 'L' ? xl : xr; return x < m ? [rl[0], m - 1] : [m, rl[1]]; }
      return side === 'L' ? rl : rr;
    };
    const thY = Hp[1] + 0.3 * (K[1] - Hp[1]);
    ['L', 'R'].forEach((sd) => { add('thigh' + sd, { y: thY, r: leg(thY, sd, true) }); add('calf' + sd, scanRows(K[1] + 0.15 * (A[1] - K[1]), K[1] + 0.55 * (A[1] - K[1]), (y) => leg(y, sd, false), 'max')); });
    // upper arm: cuts straight across the arm from 35% to 75% of the way from shoulder to elbow; small holes in the
    // outline are bridged, a cut that runs on into the body is dropped, and the middle width is kept
    const arm = (si, ei, k) => {
      const s = P(si), e = P(ei), len = Math.hypot(e[0] - s[0], e[1] - s[1]) || 1, d = [-(e[1] - s[1]) / len, (e[0] - s[0]) / len], lim = 0.05 * (det.bot - det.top);
      const on = (c, t) => { const x = Math.round(c[0] + d[0] * t), y = Math.round(c[1] + d[1] * t); return x >= 0 && y >= 0 && x < M.w && y < M.h && M.a[y * M.w + x]; };
      const edge = (c, t, dir) => { let miss = 0, last = t; for (let q = t; Math.abs(q) <= lim; q += dir) { if (on(c, q)) { last = q; miss = 0; } else if (++miss > 3) return last; } return null; };
      const got = [];
      for (let f = 0.35; f <= 0.751; f += 0.05) {
        const c = [s[0] + (e[0] - s[0]) * f, s[1] + (e[1] - s[1]) * f]; let t = null;
        for (let q = 0; q < 15 && t == null; q++) { if (on(c, q)) t = q; else if (on(c, -q)) t = -q; }
        if (t == null) continue; const a = edge(c, t, -1), b = edge(c, t, 1); if (a == null || b == null) continue;
        got.push({ c, t0: a, t1: b + 1, w: b + 1 - a });
      }
      if (!got.length) return warn.push(k);
      got.sort((p, q) => p.w - q.w); const m = got[Math.floor(got.length / 2)];
      segs.push({ k, c: m.c, d, t0: m.t0, t1: m.t1 });
    };
    arm(11, 13, 'armL'); arm(12, 14, 'armR');
    const turned = Math.abs(P(11)[0] - P(12)[0]) / ((det.bot - det.top) || 1) < 0.12;
    const lowVis = [0, 11, 12, 23, 24, 25, 26, 27, 28].some((i) => L[i].visibility != null && L[i].visibility < 0.5);
    return { segs, warn, turned, lowVis, clipped: [...clipped] };
  }
  /* ── the side photo, at the same heights ── */
  function side(det, fr) {
    const M = det.M, segs = [], warn = [], H = det.bot - det.top, get = (y) => longest(runs(M, y));
    const opts = { neck: [0.012, 'min'], chest: [0, null], waist: [0, null], hip: [0.02, 'max'], thigh: [0, null], calf: [0.03, 'max'] };
    Object.entries(opts).forEach(([k, [w, p]]) => {
      if (fr[k] == null) return; const yc = det.top + fr[k] * H;
      const b = p ? scanRows(yc - w * H, yc + w * H, get, p) : { y: yc, r: get(yc) };
      if (b && b.r) segs.push(hSeg(k, b.y, b.r)); else warn.push(k);
    });
    const L = det.lm, wide = Math.abs(L[11].x - L[12].x) * M.w / (H || 1) > 0.12;
    return { segs, warn, wide };
  }
  function fracs(F) {
    const y = (k) => { const s = F.segs.find((q) => q.k === k); return s ? (s.c[1] - F.det.top) / (F.det.bot - F.det.top) : null; };
    const avg = (a, b) => (a != null && b != null ? (a + b) / 2 : a ?? b);
    return { neck: y('neck'), chest: y('chest'), waist: y('waist'), hip: y('hip'), thigh: avg(y('thighL'), y('thighR')), calf: avg(y('calfL'), y('calfR')) };
  }
  function compute() {
    const F = BS.front, S = BS.side, h = +BS.h;
    if (!F || !S || !F.segs || !S.segs || !(h >= 100 && h <= 230)) return null;
    const cmF = h / (F.det.bot - F.det.top), cmS = h / (S.det.bot - S.det.top);
    const w = (X, k, cm) => { const s = X.segs.find((q) => q.k === k); return s ? (s.t1 - s.t0) * cm : null; };
    const pair = (a, b) => (a != null && b != null ? (a + b) / 2 : a ?? b);
    const W = {}, D = {}, lr = { arm: [w(F, 'armL', cmF), w(F, 'armR', cmF)], thigh: [w(F, 'thighL', cmF), w(F, 'thighR', cmF)], calf: [w(F, 'calfL', cmF), w(F, 'calfR', cmF)] };
    ['neck', 'sh', 'chest', 'waist', 'hip'].forEach((k) => { W[k] = w(F, k, cmF); });
    W.thigh = pair(...lr.thigh); W.calf = pair(...lr.calf); W.arm = pair(...lr.arm);
    ['neck', 'chest', 'waist', 'hip', 'thigh', 'calf'].forEach((k) => { D[k] = w(S, k, cmS); });
    const g = {}; ['neck', 'chest', 'waist', 'hip', 'thigh', 'calf'].forEach((k) => { if (W[k] && D[k]) g[k] = r1(ell(W[k], D[k]) * (FULL[k] || 1)); });
    if (W.arm) g.arm = r1(ell(W.arm, W.arm * ARM_DEPTH));
    const rnd = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v != null).map(([k, v]) => [k, r1(v)]));
    const odd = KEYS.filter(([k]) => g[k] != null && (g[k] < OK[k][0] || g[k] > OK[k][1])).map(([k]) => k);
    return { W: rnd(W), D: rnd(D), g, sh: W.sh ? r1(W.sh) : null, lr: Object.fromEntries(Object.entries(lr).map(([k, v]) => [k, v.map((x) => (x == null ? null : r1(x)))])), odd };
  }
  async function measure() {
    BS.err = ''; BS.res = null;
    if (!(+BS.h >= 100 && +BS.h <= 230)) { BS.err = 'Add your height (100 to 230 cm) first: it sets the scale.'; return OS.render(); }
    if (!BS.front || !BS.side) { BS.err = 'Add a front and a side photo.'; return OS.render(); }
    BS.busy = 'Loading the body model (about 9 MB, once)…'; OS.render();
    try {
      await loadPose(); BS.busy = 'Finding your outline…'; OS.render(); await new Promise((r) => setTimeout(r, 30));
      const dF = await detect(BS.front.cv), dS = await detect(BS.side.cv);
      if (!dF || !dS) { BS.busy = ''; BS.err = `Myo couldn't find a whole body in the ${!dF ? 'front' : 'side'} photo. Stand fully in the frame, head to feet, against a plain background.`; return OS.render(); }
      const fr = front(dF); BS.front.det = dF; BS.front.segs = fr.segs; BS.front.tint = tint(dF.M);
      const sd = side(dS, fracs(BS.front)); BS.side.det = dS; BS.side.segs = sd.segs; BS.side.tint = tint(dS.M);
      BS.warn = [...(fr.turned ? ['The front photo looks turned sideways. Face the camera square on.'] : []), ...(sd.wide ? ['The side photo looks turned towards the camera. Stand side-on.'] : []),
        ...(fr.lowVis ? ['Part of your body was hard to see in the front photo. Check the edges below.'] : []), ...(fr.clipped.length ? [`Your arms touched your sides at the ${fr.clipped.map((k) => NAME[k].toLowerCase()).join(' and ')}, so Myo cut them off along the line of the arm. Check ${fr.clipped.length > 1 ? 'those edges' : 'that edge'}, or hold your arms further out.`] : []), ...([...fr.warn, ...sd.warn].length ? [`Myo couldn't place: ${[...new Set([...fr.warn, ...sd.warn].map((k) => (NAME[k.replace(/[LR]$/, '')] || (k === 'sh' ? 'Shoulders' : k)).toLowerCase()))].join(', ')}.`] : [])];
      BS.res = compute(); BS.busy = '';
    } catch (e) { BS.busy = ''; BS.err = `The body model couldn't load (${(e && e.message) || 'no connection'}). It needs a connection the first time. You can still use a 3D scan file or a tape measure.`; }
    OS.render();
  }

  /* ── 3D scan files: OBJ, PLY, STL (points, and triangles where the file has them) ── */
  function parseOBJ(buf) {
    const t = new TextDecoder().decode(buf), P = [], T = []; let i = 0;
    while (i < t.length) {
      let j = t.indexOf('\n', i); if (j < 0) j = t.length;
      const c0 = t.charCodeAt(i), c1 = t.charCodeAt(i + 1);
      if (c0 === 118 && c1 === 32) { const p = t.slice(i + 2, j).trim().split(/\s+/); P.push(+p[0], +p[1], +p[2]); }
      else if (c0 === 102 && c1 === 32) { const nv = P.length / 3, f = t.slice(i + 2, j).trim().split(/\s+/).map((q) => { const v = parseInt(q, 10); return v < 0 ? nv + v : v - 1; }); for (let k = 1; k + 1 < f.length; k++) T.push(f[0], f[k], f[k + 1]); }
      i = j + 1;
    }
    return { P: new Float32Array(P), T: T.length ? Uint32Array.from(T) : null };
  }
  function parseSTL(buf) {
    const dv = new DataView(buf); let P = null;
    if (buf.byteLength >= 84) { const n = dv.getUint32(80, true); if (84 + n * 50 === buf.byteLength) { P = new Float32Array(n * 9); for (let t = 0; t < n; t++) for (let v = 0; v < 9; v++) P[t * 9 + v] = dv.getFloat32(84 + t * 50 + 12 + v * 4, true); } }
    if (!P) { const t = new TextDecoder().decode(buf), out = [], re = /vertex\s+(\S+)\s+(\S+)\s+(\S+)/g; let m; while ((m = re.exec(t))) out.push(+m[1], +m[2], +m[3]); P = new Float32Array(out); }
    const T = new Uint32Array(P.length / 3); for (let i = 0; i < T.length; i++) T[i] = i;
    return { P, T };
  }
  function parsePLY(buf) {
    const u8 = new Uint8Array(buf), head = new TextDecoder().decode(u8.slice(0, Math.min(u8.length, 8192))), end = head.indexOf('end_header');
    if (!head.startsWith('ply') || end < 0) throw new Error('This isn’t a PLY file Myo can read.');
    const lines = head.slice(0, end).split(/\r?\n/), fmtL = (lines.find((l) => l.startsWith('format')) || '').split(/\s+/)[1] || '';
    const SZ = { char: 1, int8: 1, uchar: 1, uint8: 1, short: 2, int16: 2, ushort: 2, uint16: 2, int: 4, int32: 4, uint: 4, uint32: 4, float: 4, float32: 4, double: 8, float64: 8 };
    const els = [];
    lines.forEach((l) => { const p = l.trim().split(/\s+/); if (p[0] === 'element') els.push({ name: p[1], n: +p[2], props: [] }); else if (p[0] === 'property' && els.length) els[els.length - 1].props.push(p[1] === 'list' ? { list: true, ct: p[2], it: p[3], name: p[4] } : { ty: p[1], name: p[2] }); });
    const V = els.find((e) => e.name === 'vertex'); if (!V || !V.n) throw new Error('No points in this PLY file.');
    const ix = ['x', 'y', 'z'].map((k) => V.props.findIndex((p) => p.name === k)); if (ix.some((i) => i < 0)) throw new Error('No x, y, z in this PLY file.');
    if (V.props.some((p) => p.list)) throw new Error('This PLY file stores its points in a way Myo can’t read.');
    let off = end + 'end_header'.length; while (off < u8.length && u8[off] !== 10) off++; off++;
    const P = new Float32Array(V.n * 3), T = [], isFace = (e, p) => e.name === 'face' && /^vertex_ind/.test(p.name);
    if (fmtL === 'ascii') {
      const rows = new TextDecoder().decode(u8.slice(off)).split(/\r?\n/); let r = 0;
      for (const e of els) for (let k = 0; k < e.n && r < rows.length; k++, r++) {
        const p = rows[r].trim().split(/\s+/);
        if (e === V) { P[k * 3] = +p[ix[0]]; P[k * 3 + 1] = +p[ix[1]]; P[k * 3 + 2] = +p[ix[2]]; }
        else if (e.props[0] && isFace(e, e.props[0])) { const c = +p[0]; for (let q = 2; q < c; q++) T.push(+p[1], +p[q], +p[q + 1]); }
      }
      return { P, T: T.length ? Uint32Array.from(T) : null };
    }
    const le = fmtL === 'binary_little_endian', dv = new DataView(buf);
    const rd = (o, ty) => { switch (ty) { case 'char': case 'int8': return dv.getInt8(o); case 'uchar': case 'uint8': return dv.getUint8(o); case 'short': case 'int16': return dv.getInt16(o, le); case 'ushort': case 'uint16': return dv.getUint16(o, le); case 'int': case 'int32': return dv.getInt32(o, le); case 'uint': case 'uint32': return dv.getUint32(o, le); case 'float': case 'float32': return dv.getFloat32(o, le); default: return dv.getFloat64(o, le); } };
    let o = off;
    for (const e of els) {
      if (e.props.every((p) => !p.list)) {
        const offs = [], stride = e.props.reduce((a, p) => { offs.push(a); return a + (SZ[p.ty] || 4); }, 0);
        if (e === V) { for (let k = 0; k < e.n && o + stride <= buf.byteLength; k++, o += stride) for (let a = 0; a < 3; a++) P[k * 3 + a] = rd(o + offs[ix[a]], V.props[ix[a]].ty); }
        else o += stride * e.n;
        continue;
      }
      for (let k = 0; k < e.n && o < buf.byteLength; k++) for (const p of e.props) {
        if (!p.list) { o += SZ[p.ty] || 4; continue; }
        const c = rd(o, p.ct), s = SZ[p.it] || 4; o += SZ[p.ct] || 1;
        if (isFace(e, p)) { const a0 = rd(o, p.it); for (let q = 1; q + 1 < c; q++) T.push(a0, rd(o + q * s, p.it), rd(o + (q + 1) * s, p.it)); }
        o += c * s;
      }
    }
    return { P, T: T.length ? Uint32Array.from(T) : null };
  }
  // convex hull of [x0,y0,x1,y1,...]: indices in order (Andrew's monotone chain)
  function hull(xy) {
    const n = xy.length / 2; if (n < 3) return [];
    const id = Array.from({ length: n }, (_, i) => i).sort((a, b) => xy[2 * a] - xy[2 * b] || xy[2 * a + 1] - xy[2 * b + 1]);
    const cr = (o, a, b) => (xy[2 * a] - xy[2 * o]) * (xy[2 * b + 1] - xy[2 * o + 1]) - (xy[2 * a + 1] - xy[2 * o + 1]) * (xy[2 * b] - xy[2 * o]);
    const lo = [], up = [];
    for (const p of id) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
    for (let k = id.length - 1; k >= 0; k--) { const p = id[k]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
    lo.pop(); up.pop(); return lo.concat(up);
  }
  const perim = (xy, H) => { let s = 0; for (let i = 0; i < H.length; i++) { const a = H[i], b = H[(i + 1) % H.length]; s += Math.hypot(xy[2 * a] - xy[2 * b], xy[2 * a + 1] - xy[2 * b + 1]); } return s; };
  // groups of nearby points in one slice (8-connected grid cells)
  function clusters(xy, cell) {
    const n = xy.length / 2; let mx = Infinity, my = Infinity; for (let i = 0; i < n; i++) { mx = Math.min(mx, xy[2 * i]); my = Math.min(my, xy[2 * i + 1]); }
    const G = new Map(), key = (i, j) => i * 65536 + j;
    for (let p = 0; p < n; p++) { const k = key(Math.floor((xy[2 * p] - mx) / cell) + 1, Math.floor((xy[2 * p + 1] - my) / cell) + 1); let a = G.get(k); if (!a) G.set(k, a = []); a.push(p); }
    const seen = new Set(), out = [];
    for (const k0 of G.keys()) {
      if (seen.has(k0)) continue; seen.add(k0); const st = [k0], pts = [];
      while (st.length) { const k = st.pop(); pts.push(...G.get(k)); const i = Math.floor(k / 65536), j = k % 65536; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const q = key(i + a, j + b); if (G.has(q) && !seen.has(q)) { seen.add(q); st.push(q); } } }
      const sub = new Float64Array(pts.length * 2); let cx = 0, cy = 0; pts.forEach((p, i) => { sub[2 * i] = xy[2 * p]; sub[2 * i + 1] = xy[2 * p + 1]; cx += xy[2 * p]; cy += xy[2 * p + 1]; });
      out.push({ xy: sub, n: pts.length, c: [cx / pts.length, cy / pts.length] });
    }
    return out;
  }
  function joined(xy, par, bridge) {
    const n = xy.length / 2, fd = (a) => { while (par[a] !== a) { par[a] = par[par[a]]; a = par[a]; } return a; }, un = (a, b) => { a = fd(a); b = fd(b); if (a !== b) par[b] = a; };
    if (bridge > 0) {
      const G = new Map(), key = (i, j) => i * 1048576 + j, cx = (p) => Math.floor(xy[2 * p] / bridge) + 524288, cy = (p) => Math.floor(xy[2 * p + 1] / bridge) + 524288;
      for (let p = 0; p < n; p++) { const k = key(cx(p), cy(p)); let a = G.get(k); if (!a) G.set(k, a = []); a.push(p); }
      for (let p = 0; p < n; p++) for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const L = G.get(key(cx(p) + a, cy(p) + b)); if (L) for (const q of L) if (q > p && Math.hypot(xy[2 * p] - xy[2 * q], xy[2 * p + 1] - xy[2 * q + 1]) <= bridge) un(p, q); }
    }
    const M = new Map(); for (let p = 0; p < n; p++) { const r = fd(p); let a = M.get(r); if (!a) M.set(r, a = []); a.push(p); }
    return [...M.values()].map((pts) => { const sub = new Float64Array(pts.length * 2); let cx2 = 0, cy2 = 0; pts.forEach((p, i) => { sub[2 * i] = xy[2 * p]; sub[2 * i + 1] = xy[2 * p + 1]; cx2 += xy[2 * p]; cy2 += xy[2 * p + 1]; }); return { xy: sub, n: pts.length, c: [cx2 / pts.length, cy2 / pts.length] }; });
  }
  /* A scan (or Myo's own model) measured: P is x,y,z per point; T, if the scan has them, its triangles. A mesh is cut by a
     plane at each level, which gives the exact outline; a bare point cloud is cut as a thin slab of points. */
  function analyse(P, hCm, T) {
    const n = P.length / 3; if (n < 500) throw new Error('This file has too few points to be a body scan.');
    const step = T ? 1 : Math.max(1, Math.floor(n / 600000)), bs = Math.max(1, Math.floor(n / 300000)), mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity];
    for (let i = 0; i < n; i += bs) for (let a = 0; a < 3; a++) { const v = P[i * 3 + a]; if (Number.isFinite(v)) { if (v < mn[a]) mn[a] = v; if (v > mx[a]) mx[a] = v; } }
    const ext = [0, 1, 2].map((a) => mx[a] - mn[a]), up = ext.indexOf(Math.max(...ext)), ax = [0, 1, 2].filter((a) => a !== up);
    if (!(ext[up] > 0)) throw new Error('This file has no shape to measure.');
    // the width of each of 240 bands along the long axis, to trim a floor and tell head from feet
    const NB = 240, bw = ext[up] / NB, bl = new Float64Array(NB * 4).fill(NaN), cnt = new Uint32Array(NB);
    for (let i = 0; i < n; i += bs) {
      const b = Math.min(NB - 1, Math.floor((P[i * 3 + up] - mn[up]) / bw)); if (!(b >= 0)) continue;
      const u = P[i * 3 + ax[0]], v = P[i * 3 + ax[1]], o = b * 4; cnt[b]++;
      if (!(u >= bl[o])) bl[o] = u; if (!(u <= bl[o + 1])) bl[o + 1] = u; if (!(v >= bl[o + 2])) bl[o + 2] = v; if (!(v <= bl[o + 3])) bl[o + 3] = v;
    }
    const wid = (b) => (cnt[b] ? Math.max(bl[b * 4 + 1] - bl[b * 4], bl[b * 4 + 3] - bl[b * 4 + 2]) : 0);
    let lo = 0, hi = NB - 1; const rLo = wid(Math.round(NB * 0.1)) || 1e-9, rHi = wid(Math.round(NB * 0.9)) || 1e-9;
    while (lo < NB * 0.06 && (!cnt[lo] || wid(lo) > 1.6 * rLo)) lo++;
    while (hi > NB * 0.94 && (!cnt[hi] || wid(hi) > 1.6 * rHi)) hi--;
    // feet are far wider than the crown of the head: compare the last few bands at each end
    const span = hi - lo + 1, endW = (from, dir) => { let a = 0; for (let k = 1; k <= Math.max(2, Math.round(span * 0.04)); k++) a += wid(from + dir * k); return a; }, headTop = endW(hi, -1) <= endW(lo, 1);
    const y0 = mn[up] + lo * bw, y1 = mn[up] + (hi + 1) * bw, E = y1 - y0;
    const unit = E >= 1 && E <= 2.5 ? [1, 'metres'] : E >= 100 && E <= 250 ? [0.01, 'centimetres'] : E >= 1000 && E <= 2500 ? [0.001, 'millimetres'] : E >= 39 && E <= 99 ? [0.0254, 'inches'] : null;
    const sc = unit ? unit[0] : (hCm > 100 ? hCm / 100 : 1.7) / E, H = E * sc;
    // body coordinates in metres: height from the feet, and the two horizontal axes
    const N = Math.ceil(n / step), hs = new Float32Array(N), us = new Float32Array(N), vs = new Float32Array(N);
    for (let k = 0, i = 0; i < n; i += step, k++) { hs[k] = (headTop ? P[i * 3 + up] - y0 : y1 - P[i * 3 + up]) * sc; us[k] = P[i * 3 + ax[0]] * sc; vs[k] = P[i * 3 + ax[1]] * sc; }
    const BW = 0.002, NB2 = Math.ceil(H / BW) + 1, bin = (h) => Math.min(NB2 - 1, Math.max(0, Math.floor(h / BW)));
    let slice;
    if (T) {
      // triangles listed under every 2 mm band they cross, so a cut only looks at its own band
      const nt = T.length / 3, ta = new Int32Array(nt), tb = new Int32Array(nt), start = new Uint32Array(NB2 + 1);
      for (let t = 0; t < nt; t++) {
        const a = T[3 * t], b = T[3 * t + 1], c = T[3 * t + 2]; ta[t] = 1; tb[t] = 0;
        if (a >= N || b >= N || c >= N) continue;
        const lo2 = Math.min(hs[a], hs[b], hs[c]), hi2 = Math.max(hs[a], hs[b], hs[c]); if (!(hi2 >= 0 && lo2 <= H)) continue;
        ta[t] = bin(lo2); tb[t] = bin(hi2); for (let q = ta[t]; q <= tb[t]; q++) start[q + 1]++;
      }
      for (let q = 0; q < NB2; q++) start[q + 1] += start[q];
      const list = new Uint32Array(start[NB2]), fill = start.slice(0, NB2);
      for (let t = 0; t < nt; t++) for (let q = ta[t]; q <= tb[t]; q++) list[fill[q]++] = t;
      slice = (f) => {
        const y = f * H, b = bin(y), xy = [], par = [], seen = new Map();
        const at = (i, j) => { const k = i < j ? i * N + j : j * N + i, o = seen.get(k); if (o != null) return o; const di = hs[i] - y, dj = hs[j] - y, s2 = di / (di - dj), p = xy.length / 2; xy.push(us[i] + (us[j] - us[i]) * s2, vs[i] + (vs[j] - vs[i]) * s2); par.push(p); seen.set(k, p); return p; };
        for (let k = start[b]; k < start[b + 1]; k++) {
          const t = list[k], id = [T[3 * t], T[3 * t + 1], T[3 * t + 2]], got = [];
          for (let e = 0; e < 3; e++) { const i = id[e], j = id[(e + 1) % 3]; if ((hs[i] - y < 0) !== (hs[j] - y < 0)) got.push(at(i, j)); }
          if (got.length === 2) { const r0 = got[0], r1b = got[1]; let a = r0, c = r1b; while (par[a] !== a) a = par[a]; while (par[c] !== c) c = par[c]; if (a !== c) par[c] = a; }
        }
        return { xy: new Float64Array(xy), par };
      };
    } else {
      const start = new Uint32Array(NB2 + 1), order = new Uint32Array(N); let m = 0;
      for (let i = 0; i < N; i++) if (hs[i] >= 0 && hs[i] <= H) start[bin(hs[i]) + 1]++;
      for (let q = 0; q < NB2; q++) start[q + 1] += start[q];
      const fill = start.slice(0, NB2); for (let i = 0; i < N; i++) if (hs[i] >= 0 && hs[i] <= H) { order[fill[bin(hs[i])]++] = i; m++; }
      slice = (f) => {
        let d = Math.max(0.002, 0.0025 * H), xy = [];
        for (let tries = 0; tries < 3; tries++, d *= 2) {
          xy = []; const a = bin(f * H - d), b = bin(f * H + d);
          for (let k = start[a]; k < start[b + 1]; k++) { const i = order[k]; if (Math.abs(hs[i] - f * H) <= d) xy.push(us[i], vs[i]); }
          if (xy.length >= 500) break;
        }
        const arr = new Float64Array(xy), Hh = hull(arr);
        return { xy: arr, cell: clamp((1.8 * perim(arr, Hh)) / Math.max(1, arr.length / 2), 0.006, 0.03) };
      };
      void m;
    }
    const spread = (xy, a) => { let l2 = Infinity, h2 = -Infinity; for (let i = a; i < xy.length; i += 2) { l2 = Math.min(l2, xy[i]); h2 = Math.max(h2, xy[i]); } return h2 - l2; };
    const mid = slice(0.52).xy, C = [0, 0]; for (let i = 0; i < mid.length; i += 2) { C[0] += mid[i]; C[1] += mid[i + 1]; } C[0] /= Math.max(1, mid.length / 2); C[1] /= Math.max(1, mid.length / 2);
    const shs = slice(0.8).xy, lat = spread(shs, 0) >= spread(shs, 1) ? 0 : 1;
    // the pieces a cut makes (torso, legs, arms, hands), without specks
    const parts = (f) => { const S = slice(f); if (S.xy.length < 24) return []; const cl = S.par ? joined(S.xy, S.par, 0.01) : clusters(S.xy, S.cell), big = Math.max(...cl.map((c) => c.n)); return cl.filter((c) => c.n >= Math.max(6, big * 0.12)); };
    const ringOf = (c, f) => { const Hh = hull(c.xy); return { per: perim(c.xy, Hh) * 100, f, poly: Hh.map((i) => [c.xy[2 * i], c.xy[2 * i + 1]]), c: c.c, lw: spread(c.xy, lat), dw: spread(c.xy, 1 - lat) }; };
    const near = (c) => Math.hypot(c.c[0] - C[0], c.c[1] - C[1]);
    const torsoOf = (P2) => P2.reduce((b, c) => (!b || near(c) < near(b) ? c : b), null);
    const torso = (f) => {
      const P2 = parts(f); if (!P2.length) return null;
      const mid2 = P2.filter((c) => Math.abs(c.c[lat] - C[lat]) < 0.09 * H), use = mid2.length ? mid2 : [torsoOf(P2)];
      if (use.length === 1) return ringOf(use[0], f);
      const n2 = use.reduce((a, c) => a + c.n, 0), xy = new Float64Array(n2 * 2); let o = 0, cx = 0, cy = 0;
      use.forEach((c) => { xy.set(c.xy, o); o += c.xy.length; cx += c.c[0] * c.n; cy += c.c[1] * c.n; });
      return ringOf({ xy, n: n2, c: [cx / n2, cy / n2] }, f);
    };
    const legs = (f) => {
      const all = parts(f), big = Math.max(0, ...all.map((c) => c.n)), P2 = all.filter((c) => c.n >= big * 0.3).sort((a, b) => Math.abs(a.c[lat] - C[lat]) - Math.abs(b.c[lat] - C[lat])).slice(0, 2);
      if (P2.length === 2) return P2.map((c) => ringOf(c, f));
      if (!P2.length) return [];
      // legs touching: split the one piece down the middle
      const c = P2[0], L2 = [], R2 = []; for (let i = 0; i < c.n; i++) (c.xy[2 * i + lat] < C[lat] ? L2 : R2).push(c.xy[2 * i], c.xy[2 * i + 1]);
      return [L2, R2].filter((a) => a.length >= 16).map((a) => { const xy = new Float64Array(a); let cx = 0, cy = 0; for (let i = 0; i < xy.length; i += 2) { cx += xy[i]; cy += xy[i + 1]; } return ringOf({ xy, n: xy.length / 2, c: [cx / (xy.length / 2), cy / (xy.length / 2)] }, f); });
    };
    const arms = (f) => { const P2 = parts(f); if (P2.length < 2) return []; const t = torsoOf(P2); return P2.filter((c) => c !== t && c.n >= t.n * 0.15 && Math.abs(c.c[lat] - C[lat]) > 0.08).sort((a, b) => b.n - a.n).slice(0, 2).map((c) => ringOf(c, f)); };
    const best = (lo2, hi2, fn, pick) => { let b = null; for (let f = lo2; f <= hi2 + 1e-9; f += 0.005) { const r = fn(f); if (r && r.per > 8 && (!b || (pick === 'min' ? r.per < b.per : r.per > b.per))) b = r; } return b; };
    const meanRing = (lo2, hi2, fn) => { let b = null; for (let f = lo2; f <= hi2 + 1e-9; f += 0.005) { const R = fn(f); if (R.length === 2) { const m = (R[0].per + R[1].per) / 2; if (!b || m > b.m) b = { m, R }; } } return b; };
    const rings = [], g = {}, W = {}, D = {}, at = {}, warn = [];
    const keep = (k, r) => { if (r) { g[k] = r1(r.per); W[k] = r1(r.lw * 100); D[k] = r1(r.dw * 100); at[k] = r.f; rings.push({ k, f: r.f, poly: r.poly }); } else warn.push(k); };
    keep('neck', best(0.815, 0.865, torso, 'min'));
    const ch = best(0.7, 0.74, torso, 'max'); keep('chest', ch); if (ch && ch.lw > 0.3 * H) warn.push('chest-arms');
    keep('waist', best(0.57, 0.66, torso, 'min')); keep('hip', best(0.48, 0.55, torso, 'max'));
    const th = meanRing(0.38, 0.45, legs), ca = meanRing(0.16, 0.26, legs), ar = meanRing(0.64, 0.74, arms);
    if (ar) ar.R.forEach((r) => {
      const R2 = arms(r.f - 0.03); if (!R2.length) return;
      const q = R2.reduce((b2, c) => (!b2 || Math.hypot(c.c[0] - r.c[0], c.c[1] - r.c[1]) < Math.hypot(b2.c[0] - r.c[0], b2.c[1] - r.c[1]) ? c : b2), null);
      const th2 = Math.min(Math.atan2(Math.hypot(q.c[0] - r.c[0], q.c[1] - r.c[1]), 0.03 * H), 0.8);
      r.per *= ell(r.lw * Math.cos(th2), r.dw) / ell(r.lw, r.dw);
    });
    if (ar) ar.m = ar.R.reduce((a, r) => a + r.per, 0) / ar.R.length;
    [['thigh', th], ['calf', ca], ['arm', ar]].forEach(([k, b]) => { if (b) { g[k] = r1(b.m); at[k] = b.R[0].f; b.R.forEach((r) => rings.push({ k, f: r.f, poly: r.poly })); } else warn.push(k); });
    let shW = 0; for (let f = 0.78; f <= 0.83; f += 0.005) { const xy = slice(f).xy; if (xy.length > 20) shW = Math.max(shW, spread(xy, lat)); }
    // a light point cloud to draw
    const pts = [], every = Math.max(1, Math.floor(N / 7000)); for (let i = 0; i < N; i += every) if (hs[i] >= 0 && hs[i] <= H) pts.push(lat === 0 ? us[i] - C[0] : vs[i] - C[1], hs[i], lat === 0 ? vs[i] - C[1] : us[i] - C[0]);
    return { h: r1(H * 100), g, W, D, at, sh: shW ? r1(shW * 100) : null, unit: unit ? unit[1] : null, fitted: !unit, warn, mesh: !!T, pts: new Float32Array(pts), H,
      rings: rings.map((r) => ({ k: r.k, y: r.f * H, poly: r.poly.map(([u, v]) => (lat === 0 ? [u - C[0], v - C[1]] : [v - C[1], u - C[0]])) })), odd: KEYS.filter(([k]) => g[k] != null && (g[k] < OK[k][0] || g[k] > OK[k][1])).map(([k]) => k) };
  }

  /* ── Myo's own neutral model, for the examples (rendered and sliced on this device) ── */
  async function model() {
    if (!OS.Anatomy || !OS.Anatomy.load) throw new Error('The model isn’t in this version.');
    if (OS.Anatomy.webglOK && !OS.Anatomy.webglOK()) throw new Error('3D is off in this browser.');
    const sk = await OS.Anatomy.load('skin'), src = sk.g.attributes.position.array, pos = new Float32Array(src);
    let y0 = Infinity, y1 = -Infinity; for (let i = 1; i < pos.length; i += 3) { y0 = Math.min(y0, pos[i]); y1 = Math.max(y1, pos[i]); }
    const H = y1 - y0, th = (22 * Math.PI) / 180, arm = new Uint8Array(pos.length / 3), reg = OS.twin && OS.twin.prep ? OS.twin.prep(pos).reg : null;
    // arms out about 22°, as the scan asks people to stand; the skin is cut where arm meets body so the arms swing free
    for (let i = 0; i < pos.length; i += 3) {
      const x = pos[i], h = (pos[i + 1] - y0) / H; if (reg ? reg[i / 3] < 3 : !(h > 0.45 && h < 0.82 && Math.abs(x) > 0.185)) continue;
      const sgn = x > 0 ? 1 : -1, px = 0.17 * sgn, py = y0 + 0.8 * H, dx = x - px, dy = pos[i + 1] - py, a = th * sgn;
      pos[i] = px + dx * Math.cos(a) - dy * Math.sin(a); pos[i + 1] = py + dx * Math.sin(a) + dy * Math.cos(a); arm[i / 3] = 1;
    }
    const src2 = sk.g.index.array, keep = [];
    for (let t = 0; t < src2.length; t += 3) { const a = arm[src2[t]], b = arm[src2[t + 1]], c = arm[src2[t + 2]]; if (a === b && b === c) keep.push(src2[t], src2[t + 1], src2[t + 2]); }
    return { pos, index: { array: Uint32Array.from(keep) }, H };
  }
  async function exampleShots() {
    const M = await model(), T = await OS.Anatomy.three(), W = 560, Hh = 1000;
    const r = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); r.setPixelRatio(1); r.setSize(W, Hh, false); r.setClearColor(0xeef0f3);
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(M.pos, 3)); g.setIndex(new T.BufferAttribute(M.index.array, 1)); g.computeBoundingBox();
    const bb = g.boundingBox, cx = (bb.min.x + bb.max.x) / 2, cy = (bb.min.y + bb.max.y) / 2, cz = (bb.min.z + bb.max.z) / 2, hh = ((bb.max.y - bb.min.y) * 1.12) / 2;
    const sc = new T.Scene(); sc.add(new T.HemisphereLight(0xffffff, 0x667788, 1.5)); const dl = new T.DirectionalLight(0xffffff, 1.3); dl.position.set(1, 2, 3); sc.add(dl);
    sc.add(new T.Mesh(g, new T.MeshStandardMaterial({ color: 0xb58f78, roughness: 0.7, flatShading: true, side: T.DoubleSide })));
    const cam = new T.OrthographicCamera(-hh * (W / Hh), hh * (W / Hh), hh, -hh, 0.01, 30), shot = (x, z) => { cam.position.set(x, cy, z); cam.lookAt(cx, cy, cz); r.render(sc, cam); const c = document.createElement('canvas'); c.width = W; c.height = Hh; c.getContext('2d').drawImage(r.domElement, 0, 0); return c; };
    const f = shot(cx, cz + 6), s = shot(cx + 6, cz); g.dispose(); r.dispose(); try { r.forceContextLoss(); } catch { /* fine */ }
    return { f, s, h: r1((bb.max.y - bb.min.y) * 100), M };
  }

  /* ── a turning figure: rings of your measured shape, or a scan's points ── */
  function shapeOf(sc) {
    const H = sc.h || 170, g = sc.g || {}, wd = (k) => {
      if (sc.W && sc.W[k] && sc.D && sc.D[k]) { const q = g[k] ? g[k] / ell(sc.W[k], sc.D[k]) : 1; return [sc.W[k] * q, sc.D[k] * q]; }
      const G = g[k] || NEUTRAL[k] * H, r = ASPECT[k], a = G / (ell(2, 2 * r) / 1); return [2 * a, 2 * a * r];
    };
    const rings = [], chain = (list) => { const c = []; list.forEach(([y, cx, W, D, hi]) => { c.push(rings.length); rings.push({ y, cx, W, D, hi }); }); return c; };
    const [nW, nD] = wd('neck'), [cW, cD] = wd('chest'), [wW, wD2] = wd('waist'), [hW, hD] = wd('hip'), [tW, tD] = wd('thigh'), [kW, kD] = wd('calf'), [aW] = wd('arm'), sh = sc.sh || 0.255 * H, hd = (y) => Math.sqrt(Math.max(0, 1 - ((y - 0.935) / 0.065) ** 2));
    const chains = [];
    chains.push(chain([[1, 0, 0.6, 0.7], [0.985, 0, 0.089 * H * hd(0.985), 0.11 * H * hd(0.985)], [0.955, 0, 0.089 * H * hd(0.955), 0.11 * H * hd(0.955)], [0.92, 0, 0.089 * H * hd(0.92), 0.11 * H * hd(0.92)], [0.885, 0, 0.083 * H * hd(0.885), 0.1 * H * hd(0.885)]].map(([y, cx, W, D]) => [y * H, cx, W, D, false])
      .concat([[0.845 * H, 0, nW, nD, !!g.neck], [0.81 * H, 0, sh, cD * 0.85, false], [0.72 * H, 0, cW, cD, !!g.chest], [0.61 * H, 0, wW, wD2, !!g.waist], [0.5 * H, 0, hW, hD, !!g.hip], [0.465 * H, 0, hW * 0.95, hD * 0.92, false]])));
    [-1, 1].forEach((sd) => {
      const lx = (sd * hW) / 4.2;
      chains.push(chain([[0.455 * H, lx, tW * 1.05, tD * 1.05, false], [0.42 * H, lx, tW, tD, !!g.thigh], [0.285 * H, lx, (tW + kW) * 0.4, (tD + kD) * 0.4, false], [0.21 * H, lx, kW, kD, !!g.calf], [0.06 * H, lx, kW * 0.42, kD * 0.42, false], [0.015 * H, lx, kW * 0.5, kD * 0.6, false]]));
      const ax = (y) => sd * (sh / 2 - aW / 2 + (0.8 * H - y) * 0.12);
      chains.push(chain([[0.79 * H, ax(0.79 * H), aW * 1.1, aW * 1.1, false], [0.72 * H, ax(0.72 * H), aW, aW, !!g.arm], [0.63 * H, ax(0.63 * H), aW * 0.78, aW * 0.78, false], [0.57 * H, ax(0.57 * H), aW * 0.82, aW * 0.82, false], [0.49 * H, ax(0.49 * H), aW * 0.55, aW * 0.55, false], [0.44 * H, ax(0.44 * H), aW * 0.6, aW * 0.45, false]]));
    });
    const NP = 28; rings.forEach((r) => { r.p = []; for (let i = 0; i < NP; i++) { const t = (i / NP) * Math.PI * 2; r.p.push([r.cx + (Math.cos(t) * r.W) / 2, (Math.sin(t) * r.D) / 2]); } });
    return { H, rings, chains, cm: true };
  }
  function drawFig(cv, F, yaw) {
    const x = cv.getContext('2d'), w = cv.width, h = cv.height, cs = getComputedStyle(cv), acc = cs.getPropertyValue('--accent').trim() || '#2a78d6', mut = cs.getPropertyValue('--muted').trim() || '#8892a0';
    x.clearRect(0, 0, w, h); const k = F.cm ? 1 : 100, sc = (h - 24) / (F.H * k), cy = h - 12, cx = w / 2, co = Math.cos(yaw), si = Math.sin(yaw);
    const P = (X, Y, Z) => { const xr = X * co - Z * si, zr = X * si + Z * co; return [cx + xr * k * sc, cy - Y * k * sc, zr]; };
    if (F.pts) { x.fillStyle = mut; for (let i = 0; i < F.pts.length; i += 3) { const p = P(F.pts[i], F.pts[i + 1], F.pts[i + 2]); x.globalAlpha = 0.25 + 0.35 * clamp(0.5 - p[2] * 2, 0, 1); x.fillRect(p[0], p[1], 1.4, 1.4); } x.globalAlpha = 1; }
    const line = (pts, col, lw, a) => { x.strokeStyle = col; x.lineWidth = lw; x.globalAlpha = a; x.beginPath(); pts.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]))); x.stroke(); x.globalAlpha = 1; };
    if (F.rings && F.chains) {
      F.chains.forEach((ch) => { for (let j = 0; j < 28; j += 2) line(ch.map((ri) => { const r = F.rings[ri]; return P(r.p[j][0], r.y, r.p[j][1]); }), mut, 1, 0.35); });
      F.rings.forEach((r) => line(r.p.concat([r.p[0]]).map(([a, b]) => P(a, r.y, b)), r.hi ? acc : mut, r.hi ? 2 : 1, r.hi ? 1 : 0.55));
    }
    if (F.scanRings) F.scanRings.forEach((r) => line(r.poly.concat([r.poly[0]]).map(([a, b]) => P(a, r.y, b)), acc, 2, 1));
  }

  /* ── camera with a timer, for scanning on your own ── */
  function stopCam() { const C = BS.cam; clearInterval(C.timer); C.timer = 0; C.n = 0; if (C.stream) C.stream.getTracks().forEach((t) => t.stop()); C.stream = null; C.on = false; }
  async function startCam() {
    const C = BS.cam; if (C.stream) C.stream.getTracks().forEach((t) => t.stop());
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { BS.err = "This browser can't use a camera here. Choose photos instead."; return OS.render(); }
    try { C.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: C.facing, width: { ideal: 1080 }, height: { ideal: 1920 } }, audio: false }); C.on = true; BS.err = ''; }
    catch { C.on = false; BS.err = 'Myo couldn’t open the camera. Allow camera access, or choose photos instead.'; }
    OS.render();
  }
  function beep(f = 880, ms = 120) { try { const A = beep.a || (beep.a = new (window.AudioContext || window.webkitAudioContext)()), o = A.createOscillator(), g = A.createGain(); o.frequency.value = f; g.gain.value = 0.08; o.connect(g); g.connect(A.destination); o.start(); o.stop(A.currentTime + ms / 1000); } catch { /* no sound */ } }
  function timed(slot) {
    const C = BS.cam; clearInterval(C.timer); C.n = 10; C.slot = slot; beep(660);
    const show = () => { const el = document.querySelector('.bs-count'); if (el) { el.hidden = !C.n; el.textContent = C.n ? String(C.n) : ''; } };
    show();
    C.timer = setInterval(() => {
      C.n--; show(); if (C.n > 0 && C.n <= 3) beep(880);
      if (C.n > 0) return;
      clearInterval(C.timer); C.timer = 0; beep(1320, 220);
      const v = document.querySelector('.bs-video'); if (!v || !v.videoWidth) return;
      setSlot(slot, toCanvas(v), slot === 'front' ? 'Camera, front' : 'Camera, side');
      OS.toast(slot === 'front' ? 'Front photo taken. Now turn side-on.' : 'Side photo taken.'); OS.render();
    }, 1000);
  }
  function setSlot(slot, cv, name) { BS[slot] = { cv, name }; BS.res = null; BS.ex = false; BS.truth = null; }

  /* ── the page ── */
  const card = (title, aside, body, cls = '') => `<section class="card ${cls}"><div class="card-h"><h2>${title}</h2>${aside ? `<span class="muted small">${aside}</span>` : ''}</div>${body}</section>`;
  function girthTable(g, prev, extra = {}) {
    const rows = KEYS.filter(([k]) => g[k] != null || extra[k]);
    return `<table class="cp-tbl bs-tbl"><thead><tr><th scope="col">Girth</th><th scope="col" class="num">cm</th>${prev ? '<th scope="col" class="num">Change</th>' : ''}${extra.head ? `<th scope="col" class="num">${esc(extra.head)}</th>` : ''}</tr></thead><tbody>
      ${rows.map(([k, n]) => `<tr><th scope="row">${n}</th><td class="num">${f1(g[k])}</td>${prev ? `<td class="num">${prev[k] != null && g[k] != null ? `${g[k] - prev[k] > 0 ? '+' : g[k] - prev[k] < 0 ? '−' : ''}${f1(Math.abs(g[k] - prev[k]))}` : '–'}</td>` : ''}${extra.head ? `<td class="num">${f1(extra.vals && extra.vals[k])}</td>` : ''}</tr>`).join('')}
    </tbody></table>`;
  }
  function ratios(s, sc) {
    const g = sc.g, h = sc.h || +(s.profile && s.profile.heightCm) || null, sex = sexOf(s), out = [];
    if (OS.bodycheck) { try { const G = OS.bodycheck.gather(s), B = OS.bodycheck.body(G); if (B.bmi) out.push(['BMI', B.bmi.toFixed(1), OS.bodycheck.bmiBand(B.bmi, G.low), `Weight ${(Math.round(G.w.v * 10) / 10).toFixed(1)} kg (${G.w.src.toLowerCase()}) for ${Math.round(G.h)} cm. Healthy weight for your height: ${Math.round(B.range[0])}–${Math.round(B.range[1])} kg.`]); } catch { /* the check never blocks the scan */ } }
    if (g.waist && h) { const r = g.waist / h; out.push(['Waist to height', r.toFixed(2), r >= 0.6 ? ['bad', 'High'] : r >= 0.5 ? ['warn', 'Raised'] : ['good', 'Healthy range'], 'Keep your waist under half your height (NICE).']); }
    if (g.waist && g.hip) { const r = g.waist / g.hip, cut = sex === 'F' ? 0.85 : 0.9; out.push(['Waist to hip', r.toFixed(2), r >= cut ? ['warn', 'Above the WHO cut-off'] : ['good', 'Below the WHO cut-off'], `WHO cut-off ${cut.toFixed(2)} for ${sex === 'F' ? 'female' : 'male'} physiology.`]); }
    const lg = Math.log10, i = (x) => x / 2.54;
    if (g.waist && g.neck && h && (sex === 'M' || g.hip) && g.waist > g.neck) { const v = sex === 'M' ? 86.01 * lg(i(g.waist - g.neck)) - 70.041 * lg(i(h)) + 36.76 : 163.205 * lg(i(g.waist + g.hip - g.neck)) - 97.684 * lg(i(h)) - 78.387; if (v > 3 && v < 60) out.push(['Body fat (US Navy)', `${f1(v)}%`, ['muted', 'Estimate'], 'From neck, waist' + (sex === 'F' ? ', hips' : '') + ' and height.']); }
    if (g.waist && h) { const v = (sex === 'M' ? 64 : 76) - 20 * (h / g.waist); if (v > 3 && v < 60) out.push(['Body fat (RFM)', `${f1(v)}%`, ['muted', 'Estimate'], 'Relative fat mass, from waist and height.']); }
    return out;
  }
  function shapeTab(s) {
    const L = scans(s), cal = (s.bodyscan || {}).cal || {};
    if (!L.length) return `<div class="grid g-2">${card('Start with a scan', '', `<p class="small">Your shape gives your digital twin its body: neck, chest, waist, hips, thighs, calves and upper arms, measured, instead of estimated from weight alone.</p>
      <div class="row bs-starts"><button class="btn" data-act="bs-tab" data-t="photo">${icon('upload', 14)} Photo scan</button><button class="btn ghost" data-act="bs-tab" data-t="file">3D scan file</button><button class="btn ghost" data-act="bs-tab" data-t="tape">Tape measure</button></div>
      <p class="fine">Two photos take about a minute; photos are never saved or sent anywhere.</p>`)}
      ${card('What you get', '', `<ul class="bs-list"><li>Seven girths and your shoulder width</li><li>Waist-to-height and waist-to-hip ratios, with the NICE and WHO cut-offs</li><li>Your BMI, and two body-fat estimates (US Navy and RFM)</li><li>Left and right differences in arms, thighs and calves</li><li>Your digital twin, reshaped to you at every level</li></ul>`)}</div>`;
    const cur = shapeFrom(L, cal), prev = L.length > 1 ? shapeFrom(L.slice(0, -1), cal) : null, R = ratios(s, cur);
    const lrRows = cur.lr ? Object.entries(cur.lr).filter(([, v]) => v[0] && v[1]).map(([k, v]) => { const d = (Math.abs(v[0] - v[1]) / ((v[0] + v[1]) / 2)) * 100; return `<li><b>${NAME[k]}</b> left ${f1(v[0])} cm, right ${f1(v[1])} cm wide${d >= 6 ? ` · ${pill('warn', `${Math.round(d)}% apart`)}` : ''}</li>`; }) : [];
    return `<div class="grid g-2-1">
      ${card('Your measured shape', `${cur.parts > 1 ? 'Newest of each girth' : SRC[cur.src]} · ${esc(fmt(cur.d))}`, `<div class="bs-fig"><canvas class="bs-cv" data-bs-fig="cur" width="300" height="420" role="img" aria-label="Your measured shape in 3D, turning. Drag to turn it."></canvas>
        <div>${girthTable(cur.g, prev && prev.g)}${cur.sh ? `<p class="small">Shoulder width ${f1(cur.sh)} cm.</p>` : ''}${cur.corrected ? '<p class="fine">Corrected with your tape check.</p>' : ''}${prev ? `<p class="fine">Change since ${esc(fmt(prev.d))}.</p>` : ''}</div></div>`)}
      ${card('Your digital twin', '', `<p class="small">Your twin's body now takes its shape from this scan at every level: the seven girths${cur.sh ? ' and shoulder width' : ''}, with your height, weight and body fat. When you ask your twin a question, these measurements go with your other numbers.</p>
        <a class="btn" href="#twin">${icon('twin', 14)} Open your digital twin</a><p class="fine">Scan again in about four weeks, in the same clothes and place, to see your shape change.</p>`)}
    </div>
    <div class="grid g-2">
      ${card('What the numbers say', 'Estimates, not a diagnosis', `${R.length ? `<dl class="bs-kv">${R.map(([n, v, [t, l], note]) => `<div><dt>${n}</dt><dd class="num">${esc(v)}</dd><dd>${pill(t, l)}</dd><dd class="fine">${esc(note)}</dd></div>`).join('')}</dl>` : '<p class="small">Add a waist to see ratios.</p>'}${OS.views.bodycheck ? `<p class="bs-check"><a class="btn sm" href="#bodycheck">${icon('target', 14)} Your full body check</a> <span class="fine">BMI, body fat, lean mass and every other reading against published cut-offs</span></p>` : ''}`)}
      ${card('Left and right', 'From the front photo', lrRows.length ? `<ul class="bs-list">${lrRows.join('')}</ul><p class="fine">Widths seen from the front. A difference of a few percent is normal, especially on your dominant side.</p>` : '<p class="small">A photo scan shows left and right separately.</p>')}
    </div>
    ${card('History', `${L.length} scan${L.length > 1 ? 's' : ''}`, `<div class="bs-scroll"><table class="cp-tbl bs-tbl"><thead><tr><th scope="col">Date</th><th scope="col">Source</th>${KEYS.map(([, n]) => `<th scope="col" class="num">${n}</th>`).join('')}<th scope="col"><span class="sr">Delete</span></th></tr></thead><tbody>
      ${L.slice().reverse().map((x) => { const y = fixed(x, cal); return `<tr><td>${esc(fmt(x.d))}</td><td>${SRC[x.src]}</td>${KEYS.map(([k]) => `<td class="num">${f1(y.g[k])}</td>`).join('')}<td><button class="icon-btn" data-act="bs-del" data-id="${esc(x.id)}" aria-label="Delete the scan from ${esc(fmt(x.d))}">${icon('x', 14)}</button></td></tr>`; }).join('')}
    </tbody></table></div>${Object.keys(cal).some((k) => NAME[k]) ? `<p class="fine">Photo scans are corrected by your tape check of ${esc(fmt(cal.from || ''))}: ${KEYS.filter(([k]) => cal[k]).map(([k, n]) => `${n.toLowerCase()} ×${cal[k].toFixed(2)}`).join(', ')}. <button class="linklike" data-act="bs-uncal">Remove the correction</button></p>` : ''}`)}`;
  }
  function slotTile(slot, label, how) {
    const S = BS[slot];
    return `<div class="bs-slot"><b>${label}</b><span class="fine">${how}</span>${S ? `<span class="small">${icon('check', 13)} ${esc(S.name || 'Photo added')}</span>` : ''}
      <label class="field bs-file"><span>${S ? 'Choose another' : 'Choose a photo'}</span><input type="file" accept="image/*" data-change="bs-file" data-slot="${slot}"></label></div>`;
  }
  function editCard() {
    if (!BS.res) return '';
    const R = BS.res, cal = (OS.state.bodyscan || {}).cal || {}, fixedG = fixed({ src: 'photo', g: R.g }, cal).g, corr = KEYS.some(([k]) => R.g[k] != null && cal[k]);
    return `${BS.warn && BS.warn.length ? `<div class="banner warn">${BS.warn.map((w) => `<p class="small">${esc(w)}</p>`).join('')}</div>` : ''}
      <div class="grid g-2-1 bs-edit">
        <section class="card"><div class="card-h"><h2>Check the edges</h2><span class="muted small">Drag any dot</span></div>
          <div class="bs-pair"><figure><canvas class="bs-ed" data-bs-ed="front" role="img" aria-label="Front photo with the measured edges"></canvas><figcaption class="fine">Front: widths</figcaption></figure>
          <figure><canvas class="bs-ed" data-bs-ed="side" role="img" aria-label="Side photo with the measured edges"></canvas><figcaption class="fine">Side: depths</figcaption></figure></div>
          <p class="fine">Blue shows the outline Myo found. Each line should run from skin to skin across the body; move a dot if hair, loose clothing or an arm moved an edge.</p></section>
        <section class="card"><div class="card-h"><h2>${BS.ex ? 'Example result' : 'Your girths'}</h2><span class="muted small">${BS.ex ? 'Myo’s model' : corr ? 'With your tape correction' : 'From the photos'}</span></div>
          <div class="bs-live">${liveTable(fixedG)}</div>
          ${BS.ex ? '<p class="fine">This is Myo’s neutral model, photographed and measured the same way. The right column is the model sliced in 3D. Most girths land within a few percent; the upper arm reads lowest, because a photo sees an arm only from the front. Examples aren’t saved.</p>'
            : `<label class="nr-check"><input type="checkbox" data-change="bs-use" ${BS.use ? 'checked' : ''}> Use this waist across Myo (Longevity and Optimize)</label><div class="row"><button class="btn" data-act="bs-save-photo">${icon('check', 14)} Save scan</button><button class="btn ghost" data-act="bs-clear">Start again</button></div>`}
        </section></div>`;
  }
  function liveTable(g) {
    const R = BS.res; return `${girthTable(g, null, BS.truth ? { head: 'Model, sliced', vals: BS.truth.g } : {})}${R && R.sh ? `<p class="small">Shoulder width ${f1(R.sh)} cm.</p>` : ''}${R && R.odd && R.odd.length ? `<p class="small">${pill('warn', 'Check')} ${R.odd.map((k) => NAME[k].toLowerCase()).join(', ')} look${R.odd.length > 1 ? '' : 's'} out of range: move ${R.odd.length > 1 ? 'those edges' : 'that edge'}.</p>` : ''}`;
  }
  function photoTab(s) {
    const C = BS.cam, h = BS.h || '';
    return `<div class="grid g-2-1">
      ${card('Photo scan', 'Front and side', `<form class="bs-h" data-submit="bs-h-go"><label class="field"><span>Your height (cm)</span><input type="number" min="100" max="230" step="0.5" value="${esc(h)}" data-change="bs-h" inputmode="decimal"></label></form>
        <div class="bs-slots">${slotTile('front', '1 · Front', 'Face the camera, feet hip-width apart, arms out from your sides')}${slotTile('side', '2 · Side', 'Turn side-on, feet together, arms straight down')}</div>
        <div class="row"><button class="btn" data-act="bs-measure" ${BS.front && BS.side && !BS.busy ? '' : 'disabled'}>${icon('target', 14)} Measure</button>
          <button class="btn ghost" data-act="bs-cam">${C.on ? 'Close the camera' : 'Use the camera, with a timer'}</button><button class="linklike" data-act="bs-example">Try it on Myo’s model</button></div>
        ${BS.busy ? `<p class="small" role="status">${esc(BS.busy)}</p>` : ''}${BS.err ? `<p class="small acct-err" role="alert">${esc(BS.err)}</p>` : ''}
        <p class="fine">Photos stay in this browser tab: they are never saved or sent anywhere, and are gone when you close it.</p>`)}
      ${card('For a good scan', '', `<ul class="bs-list"><li>Tight clothes or underwear; hair up, off your neck</li><li>A plain wall, good light, nothing else in the frame</li><li>Phone upright at waist height, 2 to 3 metres away, your whole body in view</li><li>Stand tall, breathe out gently, relax your belly</li><li>Same clothes, place and time of day each time, for fair comparisons</li></ul>`)}
    </div>
    ${C.on ? `<section class="card bs-camc"><div class="card-h"><h2>Camera</h2><span class="muted small">Prop your phone up and step back</span></div>
      <div class="bs-camv"><video class="bs-video ${C.facing === 'user' ? 'mirror' : ''}" playsinline muted autoplay></video><span class="bs-count" aria-live="assertive" hidden></span></div>
      <div class="row"><button class="btn" data-act="bs-shoot" data-slot="front">Front photo in 10 s</button><button class="btn" data-act="bs-shoot" data-slot="side">Side photo in 10 s</button><button class="btn ghost" data-act="bs-flip">Switch camera</button></div>
      <p class="fine">Three beeps, then a long beep as the photo is taken.</p></section>` : ''}
    ${editCard()}`;
  }
  function fileTab() {
    const M = BS.mesh;
    return `<div class="grid g-2-1">
      ${card('Open a 3D scan', 'OBJ, PLY or STL', `<p class="small">Scan yourself with a 3D scanning app (phones with a depth sensor make the best scans) or a body scanner, export the scan, and open it here. Myo slices it at the same seven levels and measures around each slice, the way a tape would.</p>
        <label class="field bs-file"><span>Choose a scan file</span><input type="file" accept=".obj,.ply,.stl" data-change="bs-mesh"></label>
        <div class="row"><button class="linklike" data-act="bs-mesh-ex">Slice Myo’s model instead</button></div>
        ${BS.busy && BS.tab === 'file' ? `<p class="small" role="status">${esc(BS.busy)}</p>` : ''}${BS.meshErr ? `<p class="small acct-err" role="alert">${esc(BS.meshErr)}</p>` : ''}
        <p class="fine">The file is read in this browser and never uploaded or saved; only the measurements are kept.</p>`)}
      ${card('For a good 3D scan', '', `<ul class="bs-list"><li>Stand with arms out from your sides and feet hip-width apart</li><li>Tight clothes, hair up</li><li>Scan all the way round, head to feet</li><li>Crop the floor if your app lets you; Myo also trims a flat floor</li><li>Export a mesh (with faces) if you can: it measures more exactly than a bare point cloud</li></ul>`)}
    </div>
    ${M ? `<div class="grid g-2-1">
      ${card(M.ex ? 'Myo’s model, sliced' : 'Your scan', `${f1(M.h)} cm tall${M.unit ? `, in ${M.unit}` : ''}`, `<canvas class="bs-cv" data-bs-fig="mesh" width="300" height="420" role="img" aria-label="The scan's points with the measured slices, turning. Drag to turn it."></canvas>
        ${M.fitted ? '<p class="small">Myo couldn’t tell the units, so the scan was scaled to your height.</p>' : ''}`)}
      ${card('Measured girths', 'Around each slice', `${girthTable(M.g)}${M.sh ? `<p class="small">Shoulder width ${f1(M.sh)} cm.</p>` : ''}
        ${M.warn.includes('chest-arms') ? '<p class="small">Your arms may be touching your chest in this scan; the chest may read high.</p>' : ''}${M.odd.length ? `<p class="small">${pill('warn', 'Check')} ${M.odd.map((k) => NAME[k].toLowerCase()).join(', ')} out of range.</p>` : ''}
        ${M.ex ? '<p class="fine">An example: not saved.</p>' : `<label class="nr-check"><input type="checkbox" data-change="bs-use" ${BS.use ? 'checked' : ''}> Use this waist across Myo</label><div class="row"><button class="btn" data-act="bs-save-mesh">${icon('check', 14)} Save scan</button></div>`}`)}
    </div>` : ''}`;
  }
  function tapeTab(s) {
    const L = scans(s), last = L.length ? L[L.length - 1] : null, ph = [...L].reverse().find((x) => x.src === 'photo');
    return `<div class="grid g-2-1">
      ${card('Tape measure', 'In centimetres', `<form data-submit="bs-tape" class="form-grid">
        <label class="field"><span>Date</span><input name="d" type="date" value="${dayKey()}"></label>
        ${KEYS.map(([k, n]) => `<label class="field"><span>${n}</span><input name="${k}" type="number" min="10" max="200" step="0.1" inputmode="decimal" placeholder="${last && last.g[k] != null ? f1(last.g[k]) : ''}"></label>`).join('')}
        <label class="nr-check bs-wide"><input type="checkbox" name="use" ${BS.use ? 'checked' : ''}> Use this waist across Myo</label>
        <div class="form-end"><button class="btn sm">${icon('check', 14)} Save</button></div></form>
        <p class="fine">Fill in what you have; waist is the one that matters most.${ph ? ` A tape check within a week of your photo scan of ${esc(fmt(ph.d))} also corrects your photo scans.` : ''}</p>`)}
      ${card('Where to measure', '', `<ul class="bs-list"><li><b>Neck</b> just below the Adam’s apple, tape level</li><li><b>Chest</b> under the armpits, after breathing out</li><li><b>Waist</b> the narrowest point between ribs and hips (or at the navel), after breathing out</li><li><b>Hips</b> the widest point of the buttocks</li><li><b>Thigh</b> just below the buttock crease</li><li><b>Calf</b> the widest point</li><li><b>Upper arm</b> halfway between shoulder and elbow, relaxed</li></ul><p class="fine">Snug on the skin, not pressing in, and level all the way round.</p>`)}
    </div>`;
  }
  const SOURCES = [
    ['Smith B, McCarthy C, Dechenaud ME, Wong MC, Shepherd J, Heymsfield SB. Anthropometric evaluation of a 3D scanning mobile application. Obesity. 2022.', 'pm'],
    ['Ng BK, Hinton BJ, Fan B, Kanaya AM, Shepherd JA. Clinical anthropometrics and body composition from 3D whole-body surface scans. Eur J Clin Nutr. 2016.', 'pm'],
    ['Bazarevsky V, Grishchenko I, Raveendran K, et al. BlazePose: On-device real-time body pose tracking. 2020.', 'sc'],
    ['Lugaresi C, Tang J, Nash H, et al. MediaPipe: A framework for building perception pipelines. 2019.', 'sc'],
    ['Ashwell M, Gunn P, Gibson S. Waist-to-height ratio is a better screening tool than waist circumference and BMI for adult cardiometabolic risk factors: systematic review and meta-analysis. Obes Rev. 2012.', 'pm'],
    ['National Institute for Health and Care Excellence. Obesity: identification, assessment and management (CG189), waist-to-height ratio update. 2022.', 'sc'],
    ['World Health Organization. Waist circumference and waist-hip ratio: report of a WHO expert consultation. 2008.', 'sc'],
    ['Woolcott OO, Bergman RN. Relative fat mass (RFM) as a new estimator of whole-body fat percentage. Sci Rep. 2018.', 'pm'],
    ['Hodgdon JA, Beckett MB. Prediction of percent body fat for U.S. Navy men from body circumferences and height. 1984.', 'sc'],
    ['Ramanujan S. Modular equations and approximations to π. Q J Math. 1914.', 'sc'],
    ['Lohman TG, Roche AF, Martorell R. Anthropometric standardization reference manual. 1988.', 'sc']
  ];
  function how() {
    const link = ([t, w]) => { const q = encodeURIComponent(t.replace(/^[^.]+\.\s*/, '').replace(/\.\s*[^.]*\d{4}\.$/, '')); return w === 'pm' ? `https://pubmed.ncbi.nlm.nih.gov/?term=${q}` : `https://scholar.google.com/scholar?q=${q}`; };
    return `<div class="grid g-2">${card('How a photo becomes a girth', '', `<ul class="bs-how">
      <li><b>Outline and body points.</b> MediaPipe Pose Landmarker, a model that runs in your browser, finds 33 points on your body and your outline in each photo.</li>
      <li><b>Scale.</b> Your height, from the top of your head to your feet in the photo, turns pixels into centimetres. Each photo is scaled by itself.</li>
      <li><b>Where.</b> The body points place each level: the narrowest point of the neck, under the arms for the chest, the narrowest point between ribs and hips for the waist, the widest point of the hips, the upper thigh, the widest point of the calf and halfway down the upper arm. The side photo is read at the same heights.</li>
      <li><b>Girth.</b> A width from the front and a depth from the side make an ellipse; Ramanujan’s formula gives its circumference. Chest and hips are fuller than an ellipse, so those two are raised 3.5% (measured on Myo’s 3D model). The side photo can’t see an arm apart from the body, so the upper arm is taken as 1.2 times deeper than it is wide; it is the least certain girth.</li>
      <li><b>3D scan files.</b> Myo slices the scan at the same levels and measures around the convex outline of each slice, the way a tape bridges hollows.</li>
      <li><b>Your twin.</b> The digital twin reshapes its body band by band so its girths match yours, then moves from there with your plan.</li></ul>`)}
      ${card('How accurate it is', '', `<ul class="bs-how">
      <li><b>A few centimetres.</b> Real bodies aren’t ellipses, and hair, clothes, posture, breathing and the camera’s angle all move an edge. Expect photo girths to be within a few centimetres of a tape, not exact.</li>
      <li><b>Trends beat single numbers.</b> Scans taken the same way are more consistent with each other than with a tape, so a change over weeks means more than one reading.</li>
      <li><b>Depth scans do better.</b> In a study of a phone 3D scanning app, girths were nearly as repeatable as a tape and close to a 20-camera body scanner.</li>
      <li><b>Correct it once.</b> A tape check within a week of a photo scan teaches Myo your personal offset, level by level.</li>
      <li><b>Not a diagnosis.</b> Ratios and body-fat estimates are screening numbers. Body-fat formulas from girths can be several points off; a DEXA scan on Body composition is more accurate.</li>
      <li><b>Private.</b> Photos and scan files are read in your browser and never saved or sent. Only the measurements are kept, with your other Myo data: in Download my data, removed by Delete my data.</li></ul>`)}</div>
      ${card('Sources', '', `<ol class="bs-src">${SOURCES.map((x) => `<li><a href="${link(x)}" target="_blank" rel="noopener">${esc(x[0])}</a></li>`).join('')}</ol>`)}`;
  }

  OS.register('bodyscan', {
    title: '3D body scan', icon: 'bodyscan',
    render(s) {
      if (!BS.tab) BS.tab = scans(s).length ? 'shape' : 'photo';
      if (!BS.h) BS.h = (s.profile && +s.profile.heightCm) || '';
      const body = { shape: shapeTab, photo: photoTab, file: fileTab, tape: tapeTab, how }[BS.tab](s);
      return `${OS.ui.head('Your measured shape', '3D body scan', 'Measure your neck, chest, waist, hips, thighs, calves and arms from two photos or a 3D scan file, and give your digital twin your real shape. Photos never leave your device.')}
        <div class="seg kt-tabs" role="group" aria-label="3D body scan">${TABS.map(([k, l]) => `<button class="${BS.tab === k ? 'on' : ''}" data-act="bs-tab" data-t="${k}" aria-pressed="${BS.tab === k}">${l}</button>`).join('')}</div>
        ${body}`;
    },
    mount(root, s) {
      let raf = 0, alive = true; const figs = [];
      root.querySelectorAll('[data-bs-fig]').forEach((cv) => {
        const which = cv.dataset.bsFig, cur = which === 'cur' ? latest(s) : null;
        const F = which === 'mesh' && BS.mesh ? { H: BS.mesh.H, pts: BS.mesh.pts, scanRings: BS.mesh.rings } : cur ? (cur.src === 'mesh' && BS.mesh && BS.mesh.savedId === cur.id ? { H: BS.mesh.H, pts: BS.mesh.pts, scanRings: BS.mesh.rings } : shapeOf(cur)) : null;
        if (!F) return; const dpr = Math.min(2, window.devicePixelRatio || 1), w = cv.clientWidth || 300; cv.width = Math.round(w * dpr); cv.height = Math.round(w * 1.4 * dpr);
        figs.push({ cv, F }); let dx = null;
        cv.addEventListener('pointerdown', (e) => { dx = e.clientX; cv.setPointerCapture(e.pointerId); });
        cv.addEventListener('pointermove', (e) => { if (dx == null) return; BS.yaw += (e.clientX - dx) * 0.012; dx = e.clientX; drawFig(cv, F, BS.yaw); });
        cv.addEventListener('pointerup', () => { dx = null; }); cv.addEventListener('pointercancel', () => { dx = null; });
        drawFig(cv, F, BS.yaw);
      });
      const calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (figs.length && !calm) { const tick = () => { if (!alive) return; BS.yaw += 0.006; figs.forEach((f) => drawFig(f.cv, f.F, BS.yaw)); raf = requestAnimationFrame(tick); }; raf = requestAnimationFrame(tick); }
      // the photo edges, draggable
      root.querySelectorAll('[data-bs-ed]').forEach((cv) => {
        const S = BS[cv.dataset.bsEd]; if (!S || !S.cv) return; cv.width = S.cv.width; cv.height = S.cv.height;
        const draw = () => edDraw(cv, S); draw();
        const pt = (e) => { const r = cv.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * cv.width, ((e.clientY - r.top) / r.height) * cv.height, cv.width / r.width]; };
        cv.addEventListener('pointerdown', (e) => {
          const [x, y, k] = pt(e); let best = null;
          const reach = (e.pointerType === 'touch' ? 30 : 22) * k;   // a fingertip needs a bigger target than a mouse
          (S.segs || []).forEach((sg) => ['t0', 't1'].forEach((end) => { const px = sg.c[0] + sg.d[0] * sg[end], py = sg.c[1] + sg.d[1] * sg[end], dd = Math.hypot(px - x, py - y); if (dd < reach && (!best || dd < best.dd)) best = { sg, end, dd }; }));
          if (best) { best.off = best.sg[best.end] - ((x - best.sg.c[0]) * best.sg.d[0] + (y - best.sg.c[1]) * best.sg.d[1]); BS.drag = best; try { cv.setPointerCapture(e.pointerId); } catch { /* a synthetic pointer */ } e.preventDefault(); }   // keep the grab offset: the edge moves with the finger, it does not jump to it
        });
        cv.addEventListener('pointermove', (e) => {
          if (!BS.drag) return; const [x, y] = pt(e), sg = BS.drag.sg, t = (x - sg.c[0]) * sg.d[0] + (y - sg.c[1]) * sg.d[1] + (BS.drag.off || 0);
          if (BS.drag.end === 't0') sg.t0 = Math.min(t, sg.t1 - 4); else sg.t1 = Math.max(t, sg.t0 + 4); sg.edited = true;
          draw(); BS.res = compute(); const el = root.querySelector('.bs-live'); if (el && BS.res) el.innerHTML = liveTable(fixed({ src: 'photo', g: BS.res.g }, (OS.state.bodyscan || {}).cal).g);
        });
        const up = () => { BS.drag = null; }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
      });
      const v = root.querySelector('.bs-video'); if (v && BS.cam.stream) { v.srcObject = BS.cam.stream; v.play().catch(() => { /* autoplay */ }); }
      if (BS.cam.n) { const el = root.querySelector('.bs-count'); if (el) { el.hidden = false; el.textContent = String(BS.cam.n); } }
      return () => { alive = false; cancelAnimationFrame(raf); if (location.hash !== '#bodyscan') stopCam(); };
    }
  });
  function edDraw(cv, S) {
    const x = cv.getContext('2d'), k = cv.width / (cv.clientWidth || cv.width);
    x.drawImage(S.cv, 0, 0); if (S.tint) x.drawImage(S.tint, 0, 0);
    (S.segs || []).forEach((sg) => {
      const a = [sg.c[0] + sg.d[0] * sg.t0, sg.c[1] + sg.d[1] * sg.t0], b = [sg.c[0] + sg.d[0] * sg.t1, sg.c[1] + sg.d[1] * sg.t1];
      x.strokeStyle = '#ffffff'; x.lineWidth = 4 * k; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke();
      x.strokeStyle = sg.edited ? '#d95926' : '#1d5fb0'; x.lineWidth = 2 * k; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke();
      [a, b].forEach((p) => { x.fillStyle = '#ffffff'; x.beginPath(); x.arc(p[0], p[1], 7 * k, 0, Math.PI * 2); x.fill(); x.fillStyle = sg.edited ? '#d95926' : '#1d5fb0'; x.beginPath(); x.arc(p[0], p[1], 4.5 * k, 0, Math.PI * 2); x.fill(); });
    });
  }

  /* ── actions ── */
  OS.act('bs-tab', (el) => { BS.tab = el.dataset.t; BS.err = ''; if (BS.tab !== 'photo') stopCam(); OS.render(); window.scrollTo(0, 0); });
  OS.change('bs-h', (el) => { BS.h = el.value; if (BS.front && BS.front.segs) { BS.res = compute(); } });
  OS.act('bs-h-go', (f) => { const i = f.querySelector('input'); if (i) i.blur(); });   // Enter: keep the height, don't reload
  OS.change('bs-use', (el) => { BS.use = !!el.checked; });
  OS.change('bs-file', (el) => {
    const f = el.files && el.files[0], slot = el.dataset.slot; if (!f) return;
    if (!/^image\//.test(f.type)) { BS.err = 'That isn’t a photo.'; return OS.render(); }
    const url = URL.createObjectURL(f), img = new Image();
    img.onload = () => { setSlot(slot, toCanvas(img), f.name.slice(0, 60)); URL.revokeObjectURL(url); BS.err = ''; OS.render(); };
    img.onerror = () => { URL.revokeObjectURL(url); BS.err = 'This photo couldn’t be opened. Try a JPEG or PNG.'; OS.render(); };
    img.src = url;
  });
  OS.act('bs-measure', () => measure());
  OS.act('bs-cam', () => { if (BS.cam.on) { stopCam(); OS.render(); } else startCam(); });
  OS.act('bs-flip', () => { BS.cam.facing = BS.cam.facing === 'user' ? 'environment' : 'user'; startCam(); });
  OS.act('bs-shoot', (el) => timed(el.dataset.slot));
  OS.act('bs-clear', () => { BS.front = BS.side = BS.res = null; BS.ex = false; BS.truth = null; BS.warn = []; OS.render(); });
  OS.act('bs-example', async () => {
    BS.err = ''; BS.busy = 'Photographing Myo’s model…'; OS.render();
    try { const E = await exampleShots(); setSlot('front', E.f, 'Myo’s model, front'); setSlot('side', E.s, 'Myo’s model, side'); BS.h = E.h; BS.ex = true; BS.truth = analyse(E.M.pos, E.h, E.M.index.array); await measure(); BS.ex = true; OS.render(); }
    catch (e) { BS.busy = ''; BS.err = `The example couldn’t run (${(e && e.message) || 'unknown'}).`; OS.render(); }
  });
  OS.change('bs-mesh', async (el) => {
    const f = el.files && el.files[0]; if (!f) return; BS.meshErr = ''; BS.mesh = null;
    if (f.size > 300 * 1048576) { BS.meshErr = 'That file is over 300 MB. Export a lighter version (decimated) from your scanning app.'; return OS.render(); }
    if (!/\.(obj|ply|stl)$/i.test(f.name)) { BS.meshErr = 'Choose an OBJ, PLY or STL file.'; return OS.render(); }
    BS.busy = 'Reading the scan…'; OS.render(); await new Promise((r) => setTimeout(r, 30));
    try {
      const buf = await f.arrayBuffer(), R = /\.stl$/i.test(f.name) ? parseSTL(buf) : /\.ply$/i.test(f.name) ? parsePLY(buf) : parseOBJ(buf);
      BS.busy = 'Slicing…'; OS.render(); await new Promise((r) => setTimeout(r, 30));
      BS.mesh = { ...analyse(R.P, +BS.h || +(OS.state.profile && OS.state.profile.heightCm) || 0, R.T), ex: false };
      if (!Object.keys(BS.mesh.g).length) { BS.meshErr = 'Myo couldn’t find a body to measure in this scan.'; BS.mesh = null; }
    } catch (e) { BS.meshErr = (e && e.message) || 'This file couldn’t be read.'; }
    BS.busy = ''; OS.render();
  });
  OS.act('bs-mesh-ex', async () => {
    BS.meshErr = ''; BS.busy = 'Slicing Myo’s model…'; OS.render();
    try { const M = await model(); BS.mesh = { ...analyse(M.pos, r1(M.H * 100), M.index.array), ex: true }; } catch (e) { BS.meshErr = `The example couldn’t run (${(e && e.message) || 'unknown'}).`; }
    BS.busy = ''; OS.render();
  });
  const useWaist = (s, w) => { if (w && OS.longevity && OS.longevity.ensure) OS.longevity.ensure(s).waist = Math.round(w * 2) / 2; };
  OS.act('bs-save-photo', () => {
    const R = BS.res; if (!R || BS.ex) return; if (!Object.keys(R.g).length) { OS.toast('Nothing to save yet.'); return; }
    const sc = { id: uid(), d: dayKey(), at: new Date().toISOString(), src: 'photo', h: r1(+BS.h), g: R.g, W: R.W, D: R.D, sh: R.sh, lr: R.lr, edited: [...(BS.front.segs || []), ...(BS.side.segs || [])].some((q) => q.edited) };
    OS.update((s) => { const B = ensure(s); B.scans.push(sc); if (BS.use) useWaist(s, fixed(sc, B.cal).g.waist); }, { keepSample: true });
    BS.front = BS.side = BS.res = null; BS.tab = 'shape'; OS.toast('Scan saved. Your twin now has your shape.'); OS.logEvent && OS.logEvent('note', '3D body scan', `Photo scan: waist ${f1(sc.g.waist)} cm`, { go: 'bodyscan' }); OS.render();
  });
  OS.act('bs-save-mesh', () => {
    const M = BS.mesh; if (!M || M.ex) return; const id = uid();
    OS.update((s) => { const B = ensure(s); B.scans.push({ id, d: dayKey(), at: new Date().toISOString(), src: 'mesh', h: M.h, g: M.g, W: M.W, D: M.D, sh: M.sh }); if (BS.use) useWaist(s, M.g.waist); }, { keepSample: true });
    M.savedId = id; BS.tab = 'shape'; OS.toast('Scan saved. Your twin now has your shape.'); OS.render();
  });
  OS.act('bs-tape', (f) => {
    const fd = new FormData(f), g = {}; KEYS.forEach(([k]) => { const v = parseFloat(fd.get(k)); if (Number.isFinite(v) && v >= 10 && v <= 200) g[k] = r1(v); });
    if (!Object.keys(g).length) { OS.toast('Add at least one girth.'); return; }
    const d = fd.get('d') || dayKey(); let note = '';
    OS.update((s) => {
      const B = ensure(s); B.scans.push({ id: uid(), d, at: new Date().toISOString(), src: 'tape', h: +(s.profile && s.profile.heightCm) || null, g });
      const near = B.scans.filter((x) => x.src === 'photo' && Math.abs((new Date(`${x.d}T12:00:00`) - new Date(`${d}T12:00:00`)) / 864e5) <= 7).sort((a, b) => Math.abs(new Date(a.d) - new Date(d)) - Math.abs(new Date(b.d) - new Date(d)))[0];
      if (near) { const cal = { from: d }; KEYS.forEach(([k]) => { if (g[k] && near.g[k]) cal[k] = Math.round(clamp(g[k] / near.g[k], 0.85, 1.15) * 1000) / 1000; }); if (Object.keys(cal).length > 1) { B.cal = cal; note = ' Your photo scans are now corrected by it.'; } }
      if (fd.get('use')) useWaist(s, g.waist);
    }, { keepSample: true });
    BS.tab = 'shape'; OS.toast(`Tape measurements saved.${note}`); OS.render();
  });
  OS.act('bs-del', (el) => { OS.update((s) => { const B = ensure(s); B.scans = B.scans.filter((x) => x.id !== el.dataset.id); }, { keepSample: true }); OS.toast('Scan deleted.'); });
  OS.act('bs-uncal', () => { OS.update((s) => { ensure(s).cal = {}; }, { keepSample: true }); OS.toast('Correction removed.'); });

  OS.bodyscan = {
    latest, analyse, parseOBJ, parsePLY, parseSTL, hull, perim, ell,
    status(s) { const c = latest(s); return c ? [`${c.g.waist != null ? `Waist ${f1(c.g.waist)} cm · ` : ''}${SRC[c.src].toLowerCase()} ${fmt(c.d)}`, 'good'] : ['Measure your shape for your twin', 'muted']; },
    calendar(s) { const c = latest(s); if (!c) return []; const due = dayKey(addDays(new Date(`${c.d}T12:00:00`), 28)), t = dayKey(); return [{ d: due < t ? t : due, title: due < t ? '3D body scan: time to measure again' : '3D body scan: measure again', cat: 'Body' }]; },
    state: BS
  };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — FULL BODY CHECK: your BMI and measured shape, read with every other input Myo has ═══
   Your check   · eight parts of physiological condition: body size and fat, muscle and strength, vital signs, heart and
                  fitness, blood sugar and fats, blood and organs, recovery and sleep, mind and energy. Every reading is set
                  against a published screening cut-off (WHO, NICE, AHA, ADA, EWGSOP2 and others) as Healthy, Watch or
                  Discuss with a clinician, with its source and date. Whatever isn't measured yet says how to measure it.
   BMI and body · the full BMI scan: BMI with the WHO classes (and NICE's lower action points for some ancestries), the
                  healthy weight range, body fat from DEXA > smart scale > US Navy > RFM > CUN-BAE, fat and lean mass, FMI,
                  FFMI, resting energy (Mifflin-St Jeor, Katch-McArdle), body surface area (Mosteller), waist,
                  waist-to-height, waist-to-hip and the body roundness index.
   Phone tests  · five-times sit-to-stand and 4-metre walk timers, and the 3-minute Queens College step test (a metronome
                  on the phone, the pulse counted by hand), plus readings typed from a cuff, oximeter, thermometer, scale,
                  tape or grip meter.
   All inputs   · every input Myo can read for this, how to get it (phone, home device, wearable, clinic) and whether you have it.
   Reads Myo's existing data (profile, 3D body scan, body composition, health record vitals and labs, wearables, Live
   sensors, face scan, Longevity, Human function, Mind on this device); saves only its own test results (s.bodycheck).
   Screening cut-offs and estimates, not a diagnosis. Nothing here suggests, starts or changes a medicine. */
(function () {
  'use strict';
  const { esc, icon, pill, dayKey, addDays, clamp, uid } = OS;
  const fmt = (k) => (OS.fmtDate ? OS.fmtDate(k) : k);
  const num = (x) => (x == null || x === '' || !Number.isFinite(+x) ? null : +x);
  const f0 = (x) => (num(x) == null ? '–' : String(Math.round(x)));
  const f1 = (x) => (num(x) == null ? '–' : (Math.round(x * 10) / 10).toFixed(1));
  const f2 = (x) => (num(x) == null ? '–' : (+x).toFixed(2));
  const TABS = [['check', 'Your check'], ['size', 'BMI and body'], ['tests', 'Phone tests'], ['inputs', 'All inputs'], ['how', 'How it works']];
  const BK = { tab: 'check', run: null, wl: null };
  const LOWER = ['African or Caribbean', 'East Asian', 'South Asian', 'Middle Eastern or North African'];
  const ASIAN = ['East Asian', 'South Asian'];
  const TEST = { sts: ['Five-times sit-to-stand', 's'], walk: ['4-metre walk speed', 'm/s'], step: ['Step test VO₂max', 'mL/kg/min'], grip: ['Grip strength', 'kg'] };

  function ensure(s) { if (!s.bodycheck || typeof s.bodycheck !== 'object') s.bodycheck = {}; if (!Array.isArray(s.bodycheck.tests)) s.bodycheck.tests = []; return s.bodycheck; }
  const tests = (s, t) => ((s.bodycheck && s.bodycheck.tests) || []).filter((x) => x && x.t === t && num(x.v) != null).sort((a, b) => String(a.at || a.d).localeCompare(String(b.at || b.d)));
  const lastTest = (s, t) => { const L = tests(s, t); return L.length ? L[L.length - 1] : null; };
  // the newest dated reading of several sources
  const newest = (...xs) => xs.filter((x) => x && num(x.v) != null).sort((a, b) => String(b.d || '').localeCompare(String(a.d || '')))[0] || null;
  const daysAgo = (d) => (d ? Math.round((Date.now() - new Date(`${d}T12:00:00`).getTime()) / 864e5) : null);
  const mindChecks = () => { try { return (JSON.parse(localStorage.getItem('myo-mind') || '{}') || {}).checks || []; } catch { return []; } };

  /* ── everything Myo knows that bears on physiological condition ── */
  function gather(s) {
    const p = s.profile || {}, set = !p.unset, sex = p.sex === 'F' ? 'F' : 'M', age = set ? num(p.age) : null;
    const anc = (s.record && s.record.intr && s.record.intr.ancestry) || '';
    const scan = OS.bodyscan && OS.bodyscan.latest ? OS.bodyscan.latest(s) : null;
    const h = (set && num(p.heightCm)) || (scan && num(scan.h)) || null;
    const RV = ((s.record && s.record.vitals) || []).filter((v) => v && v.d).slice().sort((a, b) => a.d.localeCompare(b.d));
    const rv = (k) => { for (let i = RV.length - 1; i >= 0; i--) if (num(RV[i][k]) != null) return { v: +RV[i][k], d: RV[i].d, src: 'Health record', go: 'record', row: RV[i] }; return null; };
    if (OS.bodycomp && OS.bodycomp.ensure) OS.bodycomp.ensure(s);
    const bcs = ((s.bodycomp && s.bodycomp.scans) || []).filter((x) => x && x.d).slice().sort((a, b) => a.d.localeCompare(b.d));
    const D = (x) => (OS.bodycomp && OS.bodycomp.derive ? OS.bodycomp.derive(x, h || 175) : null);
    const lastKind = (dexa) => { for (let i = bcs.length - 1; i >= 0; i--) { const x = bcs[i]; if ((x.kind === 'dexa') !== dexa) continue; const d = D(x); if (d && num(d.bf) != null) return { x, D: d }; } return null; };
    const bcW = bcs.filter((x) => num(x.w) != null).pop();
    let w = newest(bcW && { v: +bcW.w, d: bcW.d, src: bcW.kind === 'dexa' ? 'DEXA' : 'Smart scale', go: 'bodycomp' }, rv('w'));
    // a profile weight wins over a dated reading more than a month old (the profile has no date)
    if (set && num(p.weightKg) && (!w || daysAgo(w.d) > 30)) w = { v: +p.weightKg, d: null, src: 'Your profile', go: 'profile' };
    const waist = newest(scan && num(scan.g.waist) ? { v: scan.g.waist, d: scan.d, src: '3D body scan', go: 'bodyscan' } : null, rv('waist'))
      || (num((s.longevity || {}).waist) ? { v: +s.longevity.waist, d: null, src: 'Longevity', go: 'longevity' } : null);
    const bpRow = [...RV].reverse().find((v) => num(v.sbp) && num(v.dbp));
    const enh = (s.enhance && s.enhance.labs) || {};
    const bp = bpRow ? { v: +bpRow.sbp, v2: +bpRow.dbp, d: bpRow.d, src: 'Health record', go: 'record' } : num(enh.sbp) && num(enh.dbp) ? { v: +enh.sbp, v2: +enh.dbp, d: null, src: 'Stack bloodwork', go: 'enhance' } : null;
    const logHr = (L, k, src, go) => { const x = (L || []).filter((r) => r && num(r[k]) && !r.demo).pop(); return x ? { v: +x[k], d: String(x.at || '').slice(0, 10) || null, src, go } : null; };
    const vt = s.vitals || {}, wearOn = s.wearables && Object.values(s.wearables).some(Boolean);
    const wearRhr = num(vt.rhr) ? { v: +vt.rhr, d: dayKey(), src: s.sample ? 'Sample wearable' : wearOn ? 'Wearable' : 'Today', go: 'wearables' } : null;
    const rhr = wearRhr || newest(rv('hr'), logHr(s.sensors && s.sensors.log, 'hr', 'Live sensors', 'stream'), logHr(s.face && s.face.log, 'hr', 'Face scan', 'face'));
    const rr = newest(rv('rr'), logHr(s.sensors && s.sensors.log, 'br', 'Live sensors (breathing)', 'stream'));
    const L = OS.longevity && OS.longevity.summary ? OS.longevity.summary(s, OS.scores(s)) : null;
    const step = lastTest(s, 'step'), lg = s.longevity || {};
    let vo2 = null;
    if (L && L.vo2 && L.vo2.v && L.vo2.src === 'Measured') vo2 = { v: L.vo2.v, d: null, src: 'Measured (Longevity)', go: 'longevity' };
    else if (step) vo2 = { v: +step.v, d: step.d, src: 'Step test', go: 'bodycheck' };
    else if (L && L.vo2 && L.vo2.v) vo2 = { v: L.vo2.v, d: null, src: L.vo2.src, go: 'longevity' };
    const fitAge = vo2 && OS.longevity && OS.longevity.fitnessAge ? OS.longevity.fitnessAge(sex, vo2.v) : null;
    const gripT = lastTest(s, 'grip');
    const grip = gripT ? { v: +gripT.v, d: gripT.d, src: 'Body check', go: 'bodycheck' } : num(lg.grip) ? { v: +lg.grip, d: null, src: 'Longevity', go: 'longevity' } : null;
    const tst = (t, src) => { const x = lastTest(s, t); return x ? { v: +x.v, d: x.d, src: src || 'Phone test', go: 'bodycheck', x } : null; };
    const bal = (((s.fn && s.fn.tests) || []).filter((x) => x.t === 'bal' && num(x.v) != null).sort((a, b) => a.d.localeCompare(b.d)).pop());
    const lab = (id) => { const r = OS.record && OS.record.valueOf ? OS.record.valueOf(s, id) : null; if (!r || num(r.v) == null) return null; if (OS.plausible && OS.PLAUSIBLE && OS.PLAUSIBLE[id] && !OS.plausible(id, r.v)) return null; return { v: +r.v, d: r.d || null, src: 'Lab result', go: 'record', id }; };
    const M = mindChecks(), mind = (tool) => { const x = M.filter((c) => c.tool === tool && num(c.score) != null).pop(); return x ? { v: +x.score, d: String(x.at || '').slice(0, 10), src: 'Mind (this device)', go: 'mind' } : null; };
    const since = dayKey(addDays(new Date(), -14)), ci = ((s.fn && s.fn.checkins) || []).filter((c) => c.d >= since);
    const avg = (k) => { const v = ci.map((c) => num(c[k])).filter((x) => x != null); return v.length ? { v: v.reduce((a, b) => a + b, 0) / v.length, d: ci[ci.length - 1].d, n: v.length, src: `Check-ins, ${v.length} in 2 weeks`, go: 'function' } : null; };
    const sc = OS.scores(s);
    return {
      s, sex, age, h, set, anc, low: LOWER.includes(anc), asian: ASIAN.includes(anc), scan, w, waist, bp, rhr, rr,
      spo2: rv('spo2'), temp: rv('temp'),
      hrv: num(vt.hrv) ? { v: +vt.hrv, base: num(vt.hrvBase), d: dayKey(), src: wearRhr ? wearRhr.src : 'Wearable', go: 'wearables' } : null,
      sleepH: num(vt.sleepH) ? { v: +vt.sleepH, d: dayKey(), src: 'Last night', go: 'sleep' } : null,
      sleepScore: num(vt.sleepScore) ? { v: +vt.sleepScore, d: dayKey(), src: 'Last night', go: 'sleep' } : null,
      steps: num(vt.steps) ? { v: +vt.steps, d: dayKey(), src: 'Today', go: 'wearables' } : null,
      ready: num(sc.readiness) ? { v: +sc.readiness, d: dayKey(), src: 'Myo readiness', go: 'today' } : null,
      vo2, fitAge, grip, sts: tst('sts'), walk: tst('walk'), stepT: step,
      bal: bal ? { v: +bal.v, d: bal.d, src: 'Human function', go: 'function' } : null,
      dexa: lastKind(true), bia: lastKind(false), bcLast: bcs[bcs.length - 1] || null,
      labs: Object.fromEntries(['glu', 'a1c', 'ins', 'tg', 'hdl', 'ldl', 'apob', 'crp', 'egfr', 'alt', 'hgb', 'ferr', 'vitd', 'tsh'].map((id) => [id, lab(id)])),
      who5: mind('who5'), phq9: mind('phq9'), gad7: mind('gad7'), energy: avg('energy'), stress: avg('stress'),
      flags: (sc.redFlags || []).slice(), activity: num(p.activity) || 1.55
    };
  }

  /* ── cut-offs: each returns [status, label] ── */
  function bmiBand(b, low) {
    const o = low ? 23 : 25, ob = low ? 27.5 : 30, c2 = low ? 32.5 : 35, c3 = low ? 37.5 : 40;
    if (b < 18.5) return ['warn', 'Underweight range'];
    if (b < o) return ['good', 'Healthy range'];
    if (b < ob) return ['warn', 'Overweight range'];
    return ['bad', b < c2 ? 'Obesity class I range' : b < c3 ? 'Obesity class II range' : 'Obesity class III range'];
  }
  // Gallagher 2000: [age up to, healthy from, above-healthy from, obesity range from], % body fat
  const GAL = { F: [[39, 21, 33, 39], [59, 23, 34, 40], [200, 24, 36, 42]], M: [[39, 8, 20, 25], [59, 11, 22, 28], [200, 13, 25, 30]] };
  function bfBand(bf, sex, age) { const r = GAL[sex].find((x) => (age || 35) <= x[0]); return bf < r[1] ? ['warn', 'Below the healthy range'] : bf < r[2] ? ['good', 'Healthy range'] : bf < r[3] ? ['warn', 'Above the healthy range'] : ['bad', 'High']; }
  const waistCut = (G) => (G.sex === 'F' ? [80, 88] : [G.asian ? 90 : 94, 102]);
  function waistBand(v, G) { const [a, b] = waistCut(G); return v >= b ? ['bad', 'Substantially raised risk'] : v >= a ? ['warn', 'Raised risk'] : ['good', 'Below the risk cut-off']; }
  const whtrBand = (r) => (r >= 0.6 ? ['bad', 'High risk'] : r >= 0.5 ? ['warn', 'Increased risk'] : ['good', 'Healthy range']);
  const briBand = (b) => (b >= 6.91 ? ['bad', 'Highest-risk band'] : b >= 5.46 ? ['warn', 'Above the lowest-risk band'] : b >= 3.41 ? ['good', 'Lowest-risk bands'] : ['muted', 'Below the middle bands']);
  function bpBand(sb, db) {
    if (sb >= 180 || db >= 120) return ['bad', 'Very high: measure again now'];
    if (sb >= 140 || db >= 90) return ['bad', 'Stage 2 range'];
    if (sb >= 130 || db >= 80) return ['warn', 'Stage 1 range'];
    if (sb >= 120) return ['warn', 'Elevated'];
    if (sb < 90 || db < 60) return ['warn', 'Low'];
    return ['good', 'Normal'];
  }
  const hrBand = (v) => (v > 100 ? ['bad', 'Above 100 at rest'] : v > 90 ? ['warn', 'Higher end'] : v < 40 ? ['warn', 'Very low'] : v < 60 ? ['good', 'Low, common when fit'] : ['good', 'Normal']);
  const spo2Band = (v) => (v < 92 ? ['bad', 'Low'] : v < 95 ? ['warn', 'Below normal'] : ['good', 'Normal']);
  const rrBand = (v) => (v > 24 || v < 10 ? ['bad', 'Out of range'] : v > 20 || v < 12 ? ['warn', 'Edge of normal'] : ['good', 'Normal']);
  const tempBand = (v) => (v >= 38 ? ['bad', 'Fever range'] : v >= 37.3 ? ['warn', 'Slightly raised'] : v < 35 ? ['bad', 'Very low'] : v < 36 ? ['warn', 'Low'] : ['good', 'Normal']);
  // a core marker on Myo's own scale, read clinically: in the normal range is healthy here
  function labBand(s, id, v) {
    if (id === 'glu') return v >= 126 ? ['bad', 'Diabetes range'] : v >= 100 ? ['warn', 'Prediabetes range'] : v < 70 ? ['warn', 'Low'] : ['good', 'Normal'];
    if (id === 'a1c') return v >= 6.5 ? ['bad', 'Diabetes range'] : v >= 5.7 ? ['warn', 'Prediabetes range'] : ['good', 'Normal'];
    if (id === 'tg') return v >= 500 ? ['bad', 'Very high'] : v >= 200 ? ['warn', 'High'] : v >= 150 ? ['warn', 'Borderline high'] : ['good', 'Normal'];
    if (id === 'crp') return v > 10 ? ['warn', 'Very high: often a recent infection'] : v > 3 ? ['warn', 'High-risk band'] : v >= 1 ? ['good', 'Average-risk band'] : ['good', 'Low-risk band'];
    if (id === 'egfr') return v < 60 ? ['bad', 'Reduced'] : v < 90 ? ['warn', 'Mildly reduced'] : ['good', 'Normal'];
    const m = (s.markers || []).find((x) => x.id === id);
    if (m && OS.markerEval) { const e = OS.markerEval(m); return e.tier === 'danger' ? ['bad', 'Plans paused'] : e.tier === 'out' ? ['warn', 'Outside the normal range'] : e.tier === 'error' ? ['warn', 'Check this value'] : e.tier === 'normal' ? ['good', 'In the normal range'] : ['good', e.label]; }
    const r = OS.record && OS.record.status ? OS.record.status(s, id) : null; return r ? [r.st === 'muted' ? 'muted' : r.st, r.label] : ['muted', 'Result'];
  }

  /* ── the full BMI scan: size, fat, lean, energy and shape from whatever is measured ── */
  function bodyOf(G) {
    const B = { list: [] }, hm = G.h ? G.h / 100 : null, w = G.w ? G.w.v : null, F = G.sex === 'F';
    if (hm && w) { B.bmi = w / (hm * hm); B.prime = B.bmi / (G.low ? 23 : 25); B.range = [18.5 * hm * hm, (G.low ? 22.9 : 24.9) * hm * hm]; B.bsa = Math.sqrt((G.h * w) / 3600); }
    const g = G.scan ? G.scan.g || {} : {}, wc = G.waist ? G.waist.v : null, lg = Math.log10, inch = (x) => x / 2.54;
    const fresh = (d, n) => d && daysAgo(d) <= n;
    if (G.dexa) B.list.push({ k: 'dexa', name: 'DEXA scan', v: G.dexa.D.bf, d: G.dexa.x.d, note: 'The reference method for body fat.', go: 'bodycomp', rank: fresh(G.dexa.x.d, 180) ? 1 : 3 });
    if (G.bia) B.list.push({ k: 'bia', name: 'Smart scale', v: G.bia.D.bf, d: G.bia.x.d, note: 'Bioimpedance: changes with hydration; compare at the same time of day.', go: 'bodycomp', rank: fresh(G.bia.x.d, 120) ? 2 : 4 });
    if (G.h && g.waist && g.neck && g.waist > g.neck && (!F || g.hip)) {
      const v = F ? 163.205 * lg(inch(g.waist + g.hip - g.neck)) - 97.684 * lg(inch(G.h)) - 78.387 : 86.01 * lg(inch(g.waist - g.neck)) - 70.041 * lg(inch(G.h)) + 36.76;
      if (v > 3 && v < 60) B.list.push({ k: 'navy', name: 'US Navy formula', v, d: G.scan.d, note: `Neck, waist${F ? ', hips' : ''} and height from your 3D body scan.`, go: 'bodyscan', rank: 5 });
    }
    if (G.h && wc) { const v = (F ? 76 : 64) - 20 * (G.h / wc); if (v > 3 && v < 60) B.list.push({ k: 'rfm', name: 'Relative fat mass (RFM)', v, d: G.waist.d, note: 'Waist and height only.', go: G.waist.go, rank: 6 }); }
    if (B.bmi && G.age) {
      const b = B.bmi, a = G.age, x = F ? 1 : 0;
      const v = -44.988 + 0.503 * a + 10.689 * x + 3.172 * b - 0.026 * b * b + 0.181 * b * x - 0.02 * b * a - 0.005 * b * b * x + 0.00021 * b * b * a;
      if (v > 3 && v < 65) B.list.push({ k: 'cun', name: 'CUN-BAE (from BMI)', v, d: G.w.d, note: 'From BMI, age and sex only: a population average for your BMI.', go: 'bodycheck', rank: 7 });
    }
    B.list.sort((a, b) => a.rank - b.rank); B.best = B.list[0] || null;
    if (B.best && w) {
      const bf = B.best.v; B.fat = (w * bf) / 100; B.ffm = w - B.fat;
      if (hm) { B.fmi = B.fat / (hm * hm); B.ffmi = B.ffm / (hm * hm); }
      B.leanReal = B.best.k !== 'cun';
    }
    if (G.dexa && G.dexa.D.almi != null) B.almi = G.dexa.D.almi;
    if (w && G.h && G.age) B.bmrM = 10 * w + 6.25 * G.h - 5 * G.age + (F ? -161 : 5);
    if (B.ffm && B.leanReal) B.bmrK = 370 + 21.6 * B.ffm;
    const bmr = B.bmrK || B.bmrM; if (bmr) B.tdee = bmr * G.activity;
    if (wc && G.h) { B.whtr = wc / G.h; const r = wc / (2 * Math.PI), q = 1 - (r * r) / ((0.5 * G.h) ** 2); if (q > 0) B.bri = 364.2 - 365.5 * Math.sqrt(q); }
    if (wc && g.hip) B.whr = wc / g.hip;
    if (G.bcLast && num(G.bcLast.vatR) != null) B.vatR = { v: +G.bcLast.vatR, d: G.bcLast.d };
    return B;
  }

  /* ── the eight parts ── */
  const it = (name, x, val, unit, band, note, extra) => ({ name, val, unit, st: band[0], label: band[1], src: x && x.src, d: x && x.d, go: x && x.go, old: x && x.d && daysAgo(x.d) > 365, note, ...(extra || {}) });
  const miss = (name, how, go, test) => ({ name, miss: true, how, go, test });
  function domains(G) {
    const B = bodyOf(G), F = G.sex === 'F', S = G.s, out = [], lab = (id) => G.labs[id];
    const push = (k, title, ic, items) => out.push({ k, title, icon: ic, items });
    // 1 · body size and fat
    const b1 = [];
    if (B.bmi) { const band = bmiBand(B.bmi, G.low); const lean = B.bmi >= (G.low ? 23 : 25) && B.best && B.best.k !== 'cun' && bfBand(B.best.v, G.sex, G.age)[0] === 'good'; b1.push(it('BMI', G.w, f1(B.bmi), 'kg/m²', lean ? ['good', 'Above 25, but lean'] : band, lean ? 'Your body fat is in the healthy range, so the extra weight is likely muscle, not fat.' : G.low ? 'NICE action points for your ancestry: 23 and 27.5.' : '', { src: `${G.w.src}${G.set ? '' : ', with a default height'}` })); }
    else b1.push(miss('BMI', G.h ? 'Add your weight' : 'Add your height and weight', 'bodycheck', 'size'));
    if (G.waist) b1.push(it('Waist', G.waist, f1(G.waist.v), 'cm', waistBand(G.waist.v, G), `Cut-offs ${waistCut(G).join(' and ')} cm (WHO${G.asian && !F ? ', IDF for Asian men' : ''}).`));
    else b1.push(miss('Waist', 'A photo scan, 3D scan file or tape', 'bodyscan'));
    if (B.whtr) b1.push(it('Waist to height', G.waist, f2(B.whtr), '', whtrBand(B.whtr), 'Keep your waist under half your height (NICE).'));
    else b1.push(miss('Waist to height', 'Needs your waist and height', 'bodyscan'));
    if (B.best) b1.push(it('Body fat', { src: B.best.name, d: B.best.d, go: B.best.go }, f1(B.best.v), '%', B.best.k === 'cun' ? ['muted', 'Estimate from BMI'] : bfBand(B.best.v, G.sex, G.age), `Healthy range for your age and sex: ${GAL[G.sex].find((x) => (G.age || 35) <= x[0]).slice(1, 3).map((v, i) => (i ? v - 1 : v)).join('–')}% (Gallagher 2000).`));
    else b1.push(miss('Body fat', 'A smart scale, DEXA or a 3D body scan', 'bodycomp'));
    if (B.bri) b1.push(it('Body roundness index', G.waist, f2(B.bri), '', briBand(B.bri), B.bri < 3.41 ? 'In US adults risk was lowest between about 3.4 and 5.5 (Zhang 2024); the slimmest group’s extra risk was small and likely reflects illness-related weight loss, so a low value alone is not a concern.' : 'In US adults risk of death was lowest between about 3.4 and 5.5 (Zhang 2024).'));
    if (B.vatR) b1.push(it('Visceral fat rating', { src: 'Smart scale', d: B.vatR.d, go: 'bodycomp' }, f0(B.vatR.v), '', ['muted', 'Scale’s own scale'], 'Each brand uses its own scale; follow the change over time.'));
    push('size', 'Body size and fat', 'scale', b1);
    // 2 · muscle and strength
    const b2 = [];
    if (B.ffmi && B.leanReal) b2.push(it('Lean mass index (FFMI)', { src: B.best.name, d: B.best.d, go: B.best.go }, f1(B.ffmi), 'kg/m²', B.ffmi < (F ? 15 : 17) ? ['warn', 'Low'] : ['good', 'Above the low cut-off'], `ESPEN low cut-off: under ${F ? 15 : 17}.`));
    else b2.push(miss('Lean mass index (FFMI)', 'Needs a measured body fat: smart scale, DEXA or a 3D body scan', 'bodycomp'));
    if (B.almi != null) b2.push(it('Limb muscle index (ALMI)', { src: 'DEXA', d: G.dexa.x.d, go: 'bodycomp' }, f2(B.almi), 'kg/m²', B.almi < (F ? 5.5 : 7.0) ? ['warn', 'Low muscle'] : ['good', 'Above the low cut-off'], `EWGSOP2 low cut-off: under ${F ? 5.5 : 7.0}.`));
    if (G.grip) b2.push(it('Grip strength', G.grip, f1(G.grip.v), 'kg', G.grip.v < (F ? 16 : 27) ? ['warn', 'Low strength'] : ['good', 'Above the low cut-off'], `EWGSOP2 low cut-off: under ${F ? 16 : 27} kg.`));
    else b2.push(miss('Grip strength', 'A hand grip meter (dynamometer), typed in', 'bodycheck', 'tests'));
    if (G.sts) b2.push(it('Five-times sit-to-stand', G.sts, f1(G.sts.v), 's', G.sts.v > 15 ? ['warn', 'Slower than 15 s'] : ['good', '15 s or faster'], 'Over 15 seconds suggests low leg strength (EWGSOP2).'));
    else b2.push(miss('Five-times sit-to-stand', 'A one-minute test with a chair and your phone', 'bodycheck', 'tests'));
    if (G.walk) b2.push(it('Walking speed', G.walk, f2(G.walk.v), 'm/s', G.walk.v <= 0.8 ? ['warn', 'Slow'] : ['good', 'Above 0.8 m/s'], '0.8 m/s or slower marks low physical performance (EWGSOP2).'));
    else b2.push(miss('Walking speed', 'A 4-metre walk, timed on your phone', 'bodycheck', 'tests'));
    if (G.bal) b2.push(it('Single-leg balance', G.bal, f0(G.bal.v), 's', G.bal.v < 10 ? ['warn', 'Under 10 s'] : ['good', '10 s or more'], 'Not managing 10 seconds was linked to higher mortality in adults 51 to 75 (Araujo 2022).'));
    else b2.push(miss('Single-leg balance', 'The balance test in Human function', 'function'));
    push('muscle', 'Muscle and strength', 'athlete', b2);
    // 3 · vital signs
    const b3 = [];
    if (G.rhr) b3.push(it('Resting pulse', G.rhr, f0(G.rhr.v), 'bpm', hrBand(G.rhr.v), ''));
    else b3.push(miss('Resting pulse', 'Your phone camera (Live sensors), a face scan or a wearable', 'stream'));
    if (G.bp) b3.push(it('Blood pressure', G.bp, `${f0(G.bp.v)}/${f0(G.bp.v2)}`, 'mmHg', bpBand(G.bp.v, G.bp.v2), 'Categories from the AHA/ACC 2017 guideline.'));
    else b3.push(miss('Blood pressure', 'An upper-arm cuff, typed in or over Bluetooth', 'bodycheck', 'tests'));
    if (G.spo2) b3.push(it('Oxygen saturation', G.spo2, f0(G.spo2.v), '%', spo2Band(G.spo2.v), 'Finger oximeters can read high on darker skin; trust how you feel too.'));
    else b3.push(miss('Oxygen saturation', 'A finger pulse oximeter', 'bodycheck', 'tests'));
    if (G.rr) b3.push(it('Breathing rate', G.rr, f0(G.rr.v), '/min', rrBand(G.rr.v), 'At rest, adults usually breathe 12 to 20 times a minute.'));
    else b3.push(miss('Breathing rate', 'Your phone on your belly (Live sensors), or count for a minute', 'stream'));
    if (G.temp) b3.push(it('Temperature', G.temp, f1(G.temp.v), '°C', tempBand(G.temp.v), ''));
    else b3.push(miss('Temperature', 'A thermometer, typed in', 'bodycheck', 'tests'));
    push('vitals', 'Vital signs', 'heart', b3);
    // 4 · heart and fitness
    const b4 = [];
    if (G.vo2) { const fa = G.fitAge, a = G.age; b4.push(it('VO₂max', G.vo2, f1(G.vo2.v), 'mL/kg/min', fa == null || !a ? ['muted', 'Fitness level'] : fa <= a ? ['good', `Fitness age ${Math.round(fa)}`] : ['warn', `Fitness age ${Math.round(fa)}`], 'The strongest single fitness predictor of a long life.')); }
    else b4.push(miss('VO₂max', 'The 3-minute step test, a watch or a lab test', 'bodycheck', 'tests'));
    if (G.hrv) b4.push(it('Heart rate variability', G.hrv, f0(G.hrv.v), 'ms', G.hrv.base ? (G.hrv.v >= G.hrv.base * 0.9 ? ['good', 'Near your baseline'] : ['warn', 'Below your baseline']) : ['muted', 'Baseline still building'], G.hrv.base ? `Your baseline: ${f0(G.hrv.base)} ms. Compare with yourself, not with others.` : ''));
    else b4.push(miss('Heart rate variability', 'A ring, strap or watch, or a chest strap in Live sensors', 'wearables'));
    if (G.steps) b4.push(it('Steps', G.steps, Math.round(G.steps.v).toLocaleString(), 'today', G.steps.v >= 8000 ? ['good', '8,000 or more'] : ['warn', 'Under 8,000'], 'Benefits level off around 6,000 to 8,000 a day over 60 and 8,000 to 10,000 under 60 (Paluch 2022).'));
    else b4.push(miss('Steps', 'A wearable, or Apple Health or Health Connect in the Myo app', 'wearables'));
    push('fitness', 'Heart and fitness', 'longevity', b4);
    // 5 · blood sugar and fats, with the metabolic syndrome count
    const b5 = [], LB = (id, name, unit, note) => { const x = lab(id); if (x) b5.push(it(name, x, id === 'a1c' ? f1(x.v) : f0(x.v), unit, labBand(S, id, x.v), note)); else b5.push(miss(name, 'A blood test, imported or typed', 'record')); };
    LB('glu', 'Fasting glucose', 'mg/dL', 'ADA: 100 to 125 is the prediabetes range; 126 or more needs a repeat test.');
    LB('a1c', 'HbA1c', '%', 'ADA: 5.7 to 6.4 is the prediabetes range.');
    if (lab('glu') && lab('ins')) { const hm = (lab('glu').v * lab('ins').v) / 405; b5.push(it('Insulin resistance (HOMA-IR)', { src: 'From glucose and insulin', d: lab('ins').d, go: 'record' }, f2(hm), '', hm > 2.5 ? ['warn', 'Suggests insulin resistance'] : ['good', 'Insulin-sensitive range'], 'Glucose × insulin ÷ 405; cut-offs differ between studies.')); }
    LB('tg', 'Triglycerides', 'mg/dL', '');
    const hdl = lab('hdl'); if (hdl) b5.push(it('HDL cholesterol', hdl, f0(hdl.v), 'mg/dL', hdl.v < (F ? 50 : 40) ? ['warn', 'Low'] : ['good', 'Above the low cut-off'], `Low is under ${F ? 50 : 40} mg/dL.`)); else b5.push(miss('HDL cholesterol', 'A blood test, imported or typed', 'record'));
    LB('apob', 'ApoB', 'mg/dL', ''); LB('ldl', 'LDL cholesterol', 'mg/dL', '');
    const ms = msOf(G, B);
    b5.push(ms.n ? it('Metabolic syndrome criteria', { src: `${ms.n} of 5 measured`, d: null, go: 'bodycheck' }, `${ms.met}`, `of ${ms.n}`, ms.met >= 3 ? ['bad', 'Meets the definition'] : ms.met ? ['warn', `${ms.met} criterion${ms.met > 1 ? 'a' : ''} met`] : ms.n === 5 ? ['good', 'None met'] : ['good', 'None met so far'], `Met: ${ms.list.filter((x) => x[1] === true).map((x) => x[0]).join(', ') || 'none'}. ${ms.n < 5 ? `Not measured: ${ms.list.filter((x) => x[1] == null).map((x) => x[0]).join(', ')}.` : ''} Three of five is the definition (2009 joint statement).`) : miss('Metabolic syndrome criteria', 'Waist, blood pressure and a fasting lipid and glucose test', 'record'));
    push('metabolic', 'Blood sugar and fats', 'chem', b5);
    // 6 · blood, liver, kidneys and inflammation
    const b6 = [], LO = (id, name, unit, note) => { const x = lab(id); if (x) b6.push(it(name, x, id === 'hgb' || id === 'tsh' ? f1(x.v) : f0(x.v), unit, labBand(S, id, x.v), note)); else b6.push(miss(name, 'A blood test, imported or typed', 'record')); };
    const crp = lab('crp'); if (crp) b6.push(it('hs-CRP (inflammation)', crp, f1(crp.v), 'mg/L', labBand(S, 'crp', crp.v), 'AHA/CDC: under 1 low, 1 to 3 average, over 3 high cardiovascular risk. Over 10, retest when you are well.')); else b6.push(miss('hs-CRP (inflammation)', 'A blood test, imported or typed', 'record'));
    LO('egfr', 'Kidney filtration (eGFR)', 'mL/min', 'Under 60 for three months defines chronic kidney disease (KDIGO).');
    LO('alt', 'Liver enzyme ALT', 'U/L', ''); LO('hgb', 'Hemoglobin', 'g/dL', ''); LO('ferr', 'Ferritin (iron stores)', 'ng/mL', ''); LO('vitd', 'Vitamin D', 'ng/mL', ''); LO('tsh', 'Thyroid (TSH)', 'mIU/L', '');
    push('organs', 'Blood, organs and inflammation', 'record', b6);
    // 7 · recovery and sleep
    const b7 = [];
    if (G.sleepH) b7.push(it('Sleep', G.sleepH, f1(G.sleepH.v), 'h', G.sleepH.v < 6 ? ['warn', 'Short'] : G.sleepH.v < 7 ? ['warn', 'Under 7 hours'] : G.sleepH.v > 10 ? ['warn', 'Long'] : G.sleepH.v > 9 ? ['warn', 'Over 9 hours'] : ['good', '7 to 9 hours'], 'Adults need 7 to 9 hours (AASM).'));
    else b7.push(miss('Sleep', 'A wearable, or the sleep diary', 'sleep'));
    if (G.sleepScore) b7.push(it('Sleep score', G.sleepScore, f0(G.sleepScore.v), '/100', G.sleepScore.v >= 80 ? ['good', 'Good'] : G.sleepScore.v >= 60 ? ['warn', 'Fair'] : ['warn', 'Low'], 'Your device’s own score.'));
    if (G.ready) b7.push(it('Readiness', G.ready, f0(G.ready.v), '/100', G.ready.v >= 70 ? ['good', 'Ready'] : G.ready.v >= 50 ? ['warn', 'Go easier'] : ['warn', 'Recover today'], 'From HRV, resting pulse and sleep against your own baseline.'));
    else b7.push(miss('Readiness', 'Needs HRV, resting pulse and sleep from a wearable', 'wearables'));
    push('recovery', 'Recovery and sleep', 'sleep', b7);
    // 8 · mind and energy
    const b8 = [];
    if (G.who5) b8.push(it('Well-being (WHO-5)', G.who5, f0(G.who5.v), '%', G.who5.v <= 28 ? ['bad', 'Very low'] : G.who5.v <= 50 ? ['warn', 'Low'] : ['good', 'Good'], G.who5.v <= 28 ? 'A score this low is a reason to talk to your doctor or someone you trust.' : 'Below 50% suggests low well-being (Topp 2015).'));
    else b8.push(miss('Well-being (WHO-5)', 'Five questions, 1 minute', 'mind'));
    if (G.phq9) b8.push(it('Mood (PHQ-9)', G.phq9, f0(G.phq9.v), '/27', G.phq9.v >= 10 ? ['bad', G.phq9.v >= 20 ? 'Severe range' : G.phq9.v >= 15 ? 'Moderately severe range' : 'Moderate range'] : G.phq9.v >= 5 ? ['warn', 'Mild range'] : ['good', 'Minimal'], 'A screening score, not a diagnosis.'));
    if (G.gad7) b8.push(it('Anxiety (GAD-7)', G.gad7, f0(G.gad7.v), '/21', G.gad7.v >= 10 ? ['bad', G.gad7.v >= 15 ? 'Severe range' : 'Moderate range'] : G.gad7.v >= 5 ? ['warn', 'Mild range'] : ['good', 'Minimal'], 'A screening score, not a diagnosis.'));
    if (G.energy) b8.push(it('Energy', G.energy, f1(G.energy.v), '/5', G.energy.v < 2.5 ? ['warn', 'Low'] : ['good', 'Steady'], 'Average of your daily check-ins.'));
    else b8.push(miss('Energy and stress', 'A 20-second daily check-in', 'function'));
    if (G.stress) b8.push(it('Stress', G.stress, f1(G.stress.v), '/5', G.stress.v > 3.5 ? ['warn', 'High'] : ['good', 'Manageable'], 'Average of your daily check-ins.'));
    push('mind', 'Mind and energy', 'mind', b8);
    return { B, out, ms };
  }
  // metabolic syndrome, harmonized definition (Alberti 2009): waist, triglycerides, HDL, blood pressure, fasting glucose
  function msOf(G, B) {
    const F = G.sex === 'F', w = G.waist ? G.waist.v : null, wc = G.asian ? (F ? 80 : 90) : (F ? 88 : 102), L = G.labs;
    const list = [
      ['waist', w == null ? null : w >= wc], ['triglycerides', L.tg ? L.tg.v >= 150 : null], ['HDL', L.hdl ? L.hdl.v < (F ? 50 : 40) : null],
      ['blood pressure', G.bp ? G.bp.v >= 130 || G.bp.v2 >= 85 : null], ['fasting glucose', L.glu ? L.glu.v >= 100 : null]
    ];
    return { list, n: list.filter((x) => x[1] != null).length, met: list.filter((x) => x[1] === true).length, B };
  }
  function worst(items) {
    const have = items.filter((x) => !x.miss);
    if (!have.length) return ['muted', 'Not measured yet'];
    if (have.some((x) => x.st === 'bad')) return ['bad', 'Discuss with a clinician'];
    if (have.some((x) => x.st === 'warn')) return ['warn', 'Watch'];
    if (have.some((x) => x.st === 'good')) return ['good', 'Healthy'];
    return ['muted', 'For information'];
  }

  /* ── the page ── */
  const card = (title, aside, body, cls = '') => `<section class="card ${cls}"><div class="card-h"><h2>${title}</h2>${aside ? `<span class="muted small">${aside}</span>` : ''}</div>${body}</section>`;
  const has = (r) => !!(OS.views && OS.views[r]);
  const go = (x, text) => (x.test ? `<button class="linklike" data-act="bk-tab" data-t="${x.test}">${esc(text)}</button>` : x.go && x.go !== 'bodycheck' && has(x.go) ? `<a class="linklike" href="#${x.go}">${esc(text)}</a>` : '');
  const row = (x) => `<li class="bk-it"><div class="bk-n"><b>${esc(x.name)}</b><span class="fine">${esc(x.src || '')}${x.d ? ` · ${esc(fmt(x.d))}` : ''}${x.old ? ' · over a year old' : ''}</span></div>
    <div class="bk-v"><b class="num">${esc(x.val)}</b>${x.unit ? `<small> ${esc(x.unit)}</small>` : ''}</div><div class="bk-p">${pill(x.st, x.label)}</div>${x.note ? `<p class="fine bk-note">${esc(x.note)}</p>` : ''}</li>`;
  const mrow = (x) => `<li><span>${esc(x.name)}</span><span class="fine">${esc(x.how)}</span>${go(x, x.test ? 'Do it here' : 'Add it')}</li>`;
  function domCard(D) {
    const have = D.items.filter((x) => !x.miss), gaps = D.items.filter((x) => x.miss), st = worst(D.items);
    return `<section class="card bk-dom" id="bk-${D.k}"><div class="card-h"><h2>${icon(D.icon, 16)} ${esc(D.title)}</h2>${pill(st[0], st[1])}</div>
      <p class="fine">${have.length} of ${D.items.length} measured</p>
      ${have.length ? `<ul class="bk-list">${have.map(row).join('')}</ul>` : ''}
      ${gaps.length ? `<details class="bk-gaps" ${have.length ? '' : 'open'}><summary>Not measured yet (${gaps.length})</summary><ul class="bk-misses">${gaps.map(mrow).join('')}</ul></details>` : ''}</section>`;
  }
  const PRIORITY = ['BMI', 'Waist', 'Blood pressure', 'Resting pulse', 'Five-times sit-to-stand', 'VO₂max', 'Fasting glucose', 'HbA1c', 'Body fat', 'Well-being (WHO-5)', 'Oxygen saturation', 'Sleep', 'Grip strength', 'Walking speed'];
  function checkTab(s, G) {
    const { out } = domains(G), all = out.flatMap((D) => D.items.map((x) => ({ ...x, dom: D.title }))), have = all.filter((x) => !x.miss);
    const n = { good: have.filter((x) => x.st === 'good').length, warn: have.filter((x) => x.st === 'warn').length, bad: have.filter((x) => x.st === 'bad').length };
    const cov = Math.round((have.length / all.length) * 100), srcs = new Set(have.map((x) => x.go)).size;
    const look = [...have.filter((x) => x.st === 'bad'), ...have.filter((x) => x.st === 'warn')].slice(0, 6);
    const next = all.filter((x) => x.miss).sort((a, b) => (PRIORITY.indexOf(a.name) + 1 || 99) - (PRIORITY.indexOf(b.name) + 1 || 99)).slice(0, 5);
    const nF = G.flags.length;
    return `${nF ? `<div class="redflag paused" role="note"><div class="rf-h">${icon('alert', 18)}<b>Plans paused for ${nF > 1 ? `${nF} results` : 'one result'}</b></div><ul>${G.flags.map((f) => `<li><b>${esc(f.name)} ${esc(String(f.value))} ${esc(f.unit || '')}</b></li>`).join('')}</ul><p>Outside the range Myo plans around, so Myo won't build plans for ${nF > 1 ? 'them' : 'it'}. A healthcare professional can help you understand ${nF > 1 ? 'them' : 'it'}.</p></div>` : ''}${OS.safetyNote()}
      ${s.sample ? '<p class="small bk-sample">You are looking at the sample member’s data. Start with your own data from Profile to see your check.</p>' : ''}
      <div class="grid g-2-1">
        ${card('Your physiological picture', `${have.length} readings from ${srcs} source${srcs === 1 ? '' : 's'}`, `<div class="bk-sum"><div class="bk-ring">${OS.ring(cov, 112, 9, 'Body check coverage')}<span><b class="num">${cov}%</b><small>measured</small></span></div>
          <ul class="bk-counts"><li>${pill('good', `${n.good} healthy`)}</li><li>${pill('warn', `${n.warn} to watch`)}</li><li>${pill('bad', `${n.bad} to discuss`)}</li><li>${pill('muted', `${all.length - have.length} not measured`)}</li></ul></div>
          <div class="bk-bars">${out.map((D) => { const st = worst(D.items), h = D.items.filter((x) => !x.miss).length; return `<button type="button" class="bk-bar" data-act="bk-jump" data-k="${D.k}" aria-label="${esc(D.title)}: ${h} of ${D.items.length} measured, ${esc(st[1])}"><span>${esc(D.title)}</span><i class="bk-meter" aria-hidden="true"><i class="st-${st[0]}" style="width:${Math.round((h / D.items.length) * 100)}%"></i></i>${pill(st[0], st[1])}</button>`; }).join('')}</div>
          <p class="fine">Each reading is set against a published screening cut-off. Bars show how much of each part is measured. Estimates and screening, not a diagnosis.</p>`)}
        ${card('Look at first', look.length ? `${look.length} reading${look.length > 1 ? 's' : ''}` : '', look.length ? `<ul class="bk-look">${look.map((x) => `<li>${pill(x.st, x.label)} <b>${esc(x.name)}</b> <span class="num">${esc(x.val)}${x.unit ? ' ' + esc(x.unit) : ''}</span><span class="fine">${esc(x.dom)}</span></li>`).join('')}</ul><p class="fine">If a reading surprises you, measure it again before acting on it. Bring anything marked “discuss” to your next appointment${has('care') ? ' (Care can add it to your visit notes)' : ''}.</p>` : `<p class="small">${have.length ? 'Nothing measured is outside its screening cut-off.' : 'Nothing measured yet.'}</p>`)}
      </div>
      ${next.length ? card('Measure next', 'Biggest gaps first', `<ol class="bk-next">${next.map((x) => `<li><b>${esc(x.name)}</b> <span class="fine">${esc(x.how)}</span> ${go(x, x.test ? 'Do it here' : 'Add it')}</li>`).join('')}</ol>`) : ''}
      <div class="grid g-2 bk-doms">${out.map(domCard).join('')}</div>`;
  }

  /* ── BMI and body ── */
  function bmiBar(B, G) {
    const lo = 15, hi = 42, x = (v) => ((clamp(v, lo, hi) - lo) / (hi - lo)) * 100, o = G.low ? 23 : 25, ob = G.low ? 27.5 : 30;
    const seg = [[lo, 18.5, 'warn', 'Under'], [18.5, o, 'good', 'Healthy'], [o, ob, 'warn', 'Over'], [ob, hi, 'bad', 'Obesity']];
    return `<svg class="bk-bmi" viewBox="0 0 100 18" preserveAspectRatio="none" role="img" aria-label="BMI ${f1(B.bmi)} on a scale from ${lo} to ${hi}">${seg.map(([a, b, st]) => `<rect class="st-${st}" x="${x(a) + 0.3}" y="4" width="${x(b) - x(a) - 0.6}" height="7" rx="1.5"/>`).join('')}<path class="bk-mark" d="M${x(B.bmi) - 1.6} 0 L${x(B.bmi) + 1.6} 0 L${x(B.bmi)} 3.6 Z"/><rect class="bk-mark" x="${x(B.bmi) - 0.35}" y="3" width="0.7" height="10"/></svg>
      <div class="bk-bmi-l">${seg.map(([a, b, , l]) => `<span style="left:${x(a)}%;width:${x(b) - x(a)}%">${l}</span>`).join('')}</div>
      <div class="bk-bmi-n">${[18.5, o, ob].map((v) => `<span style="left:${x(v)}%">${v}</span>`).join('')}</div>`;
  }
  const kv = (rows) => `<dl class="bs-kv">${rows.filter(Boolean).map(([n, v, sub, b]) => `<div><dt>${esc(n)}</dt><dd class="num">${esc(v)}</dd>${b ? `<dd>${pill(b[0], b[1])}</dd>` : ''}${sub ? `<dd class="fine">${esc(sub)}</dd>` : ''}</div>`).join('')}</dl>`;
  function sizeTab(s, G) {
    const B = bodyOf(G), F = G.sex === 'F', p = s.profile || {}, g = G.scan ? G.scan.g : {};
    const band = B.bmi ? bmiBand(B.bmi, G.low) : null, bfb = B.best && B.best.k !== 'cun' ? bfBand(B.best.v, G.sex, G.age) : null;
    const leanBmi = B.bmi && band[0] !== 'good' && B.bmi >= 25 && bfb && bfb[0] === 'good';
    const basics = `<form data-submit="bk-basics" class="form-grid bk-basics">
        <label class="field"><span>Age</span><input name="age" type="number" min="18" max="110" step="1" value="${G.set ? esc(String(p.age || '')) : ''}" required></label>
        <label class="field"><span>Height (cm)</span><input name="h" type="number" min="100" max="230" step="0.5" value="${G.set ? esc(String(p.heightCm || '')) : ''}" required inputmode="decimal"></label>
        <label class="field"><span>Weight (kg)</span><input name="w" type="number" min="25" max="350" step="0.1" value="${G.w ? esc(f1(G.w.v)) : ''}" required inputmode="decimal"></label>
        <label class="field"><span>Reference ranges</span><select name="sex"><option value="F" ${F ? 'selected' : ''}>Female physiology</option><option value="M" ${F ? '' : 'selected'}>Male physiology</option></select></label>
        <div class="form-end"><button class="btn">Save</button></div></form><p class="fine">Saved to your profile. Body-fat formulas and cut-offs differ by physiology, so Myo asks which ranges to use.</p>`;
    return `<div class="grid g-2-1">
      ${card('Your BMI', B.bmi ? `${esc(G.w.src)}${G.w.d ? ' · ' + esc(fmt(G.w.d)) : ''}` : 'Body mass index', B.bmi ? `<div class="bk-bmi-top"><b class="num bk-big">${f1(B.bmi)}</b><small>kg/m²</small> ${pill(leanBmi ? 'good' : band[0], leanBmi ? 'Above 25, but lean' : band[1])}</div>${bmiBar(B, G)}
          ${kv([['Weight', `${f1(G.w.v)} kg`, ''], ['Height', `${f1(G.h)} cm`, G.set ? '' : 'From your scan'], ['Healthy weight for your height', `${f0(B.range[0])}–${f0(B.range[1])} kg`, `BMI 18.5 to ${G.low ? '22.9' : '24.9'}`], ['BMI Prime', f2(B.prime), `Your BMI ÷ ${G.low ? 23 : 25}; under 1.00 is in range`]])}
          ${leanBmi ? '<p class="small">Your BMI is over 25 but your measured body fat is in the healthy range: the extra weight is most likely muscle. That is what BMI can’t see.</p>' : ''}${G.low ? '<p class="fine">For your ancestry NICE uses lower action points (23 and 27.5), because health risks start at a lower BMI.</p>' : '<p class="fine">For South Asian, Chinese, other Asian, Middle Eastern, Black African or African-Caribbean family backgrounds NICE uses 23 and 27.5. Set your ancestry in Health record › Intrinsic.</p>'}`
          : `<p class="small">Two numbers make your BMI: height and weight. Add them here; the rest of this page fills in from your scan, scale and tape.</p>${basics}`)}
      ${card('Update', 'Weigh in or correct your details', `<form data-submit="bk-weigh" class="row bk-weigh"><label class="field"><span>Today’s weight (kg)</span><input name="w" type="number" min="25" max="350" step="0.1" required inputmode="decimal"></label><label class="field"><span>Waist (cm, optional)</span><input name="waist" type="number" min="40" max="250" step="0.5" inputmode="decimal"></label><button class="btn">Save</button></form>
        <p class="fine">Weigh at the same time of day, after the toilet, before eating. Saved with your health-record vitals.</p>${B.bmi ? `<details class="bk-gaps"><summary>Age, height and reference ranges</summary>${basics}</details>` : ''}`)}
    </div>
    <div class="grid g-2">
      ${card('Body fat', B.list.length ? `${B.list.length} estimate${B.list.length > 1 ? 's' : ''}` : '', B.list.length ? `<div class="bk-bf">${pill(bfb ? bfb[0] : 'muted', bfb ? bfb[1] : 'Estimate from BMI')} <b class="num bk-big">${f1(B.best.v)}%</b><span class="fine">best estimate: ${esc(B.best.name)}</span></div>
          <table class="cp-tbl bs-tbl"><thead><tr><th scope="col">Method</th><th scope="col" class="num">Body fat</th><th scope="col">Date</th></tr></thead><tbody>${B.list.map((x, i) => `<tr><th scope="row">${esc(x.name)}${i === 0 ? ' ' + pill('good', 'used') : ''}<span class="fine block">${esc(x.note)}</span></th><td class="num">${f1(x.v)}%</td><td>${x.d ? esc(fmt(x.d)) : '–'}</td></tr>`).join('')}</tbody></table>
          <p class="fine">Myo uses the most direct recent method: DEXA, then a smart scale, then your 3D body scan (US Navy, RFM), then BMI alone. Healthy range for your age and sex: ${GAL[G.sex].find((x) => (G.age || 35) <= x[0]).slice(1, 3).map((v, i) => (i ? v - 1 : v)).join('–')}%.</p>`
        : `<p class="small">Add a 3D body scan, a smart-scale reading or a DEXA scan, or your age with your BMI, to estimate body fat.</p><div class="row">${has('bodyscan') ? '<a class="btn sm" href="#bodyscan">3D body scan</a>' : ''}${has('bodycomp') ? '<a class="btn ghost sm" href="#bodycomp">Smart scale or DEXA</a>' : ''}</div>`)}
      ${card('Fat, lean and energy', B.best ? `From ${esc(B.best.name)}` : '', B.best && G.w ? kv([
          ['Fat mass', `${f1(B.fat)} kg`, ''], ['Lean (fat-free) mass', `${f1(B.ffm)} kg`, 'Muscle, organs, bone and water'],
          B.fmi != null ? ['Fat mass index', `${f1(B.fmi)} kg/m²`, F ? 'Kelly 2009: about 5 to 9 is typical for women' : 'Kelly 2009: about 3 to 6 is typical for men'] : null,
          B.ffmi != null ? ['Lean mass index (FFMI)', `${f1(B.ffmi)} kg/m²`, `Low under ${F ? 15 : 17} (ESPEN)`, B.leanReal ? (B.ffmi < (F ? 15 : 17) ? ['warn', 'Low'] : ['good', 'Above the low cut-off']) : null] : null,
          B.almi != null ? ['Limb muscle index (ALMI)', `${f2(B.almi)} kg/m²`, 'From DEXA', B.almi < (F ? 5.5 : 7) ? ['warn', 'Low muscle'] : ['good', 'Above the low cut-off']] : null,
          B.bmrK ? ['Resting energy (Katch-McArdle)', `${f0(B.bmrK)} kcal`, 'From your lean mass'] : null,
          B.bmrM ? ['Resting energy (Mifflin-St Jeor)', `${f0(B.bmrM)} kcal`, 'From weight, height, age and sex'] : null,
          B.tdee ? ['Daily energy use', `${f0(B.tdee)} kcal`, `Resting × ${f2(G.activity)} for your activity`] : null,
          B.bsa ? ['Body surface area', `${f2(B.bsa)} m²`, 'Mosteller'] : null
        ]) + (B.leanReal ? '' : '<p class="fine">Lean mass from a BMI-based estimate is only a guide; a measured body fat makes it yours.</p>') : '<p class="small">Needs your weight and a body-fat estimate.</p>')}
      ${card('Shape and risk', G.waist ? `Waist from ${esc(G.waist.src)}` : '', G.waist ? kv([
          ['Waist', `${f1(G.waist.v)} cm`, `Cut-offs ${waistCut(G).join(' / ')} cm`, waistBand(G.waist.v, G)],
          B.whtr ? ['Waist to height', f2(B.whtr), 'Under 0.50 (NICE)', whtrBand(B.whtr)] : null,
          B.whr ? ['Waist to hip', f2(B.whr), `WHO cut-off ${F ? '0.85' : '0.90'}`, B.whr >= (F ? 0.85 : 0.9) ? ['warn', 'Above the cut-off'] : ['good', 'Below the cut-off']] : null,
          B.bri ? ['Body roundness index', f2(B.bri), 'Lowest risk about 3.4 to 5.5', briBand(B.bri)] : null,
          B.vatR ? ['Visceral fat rating', f0(B.vatR.v), 'Your scale’s own scale'] : null,
          g.neck ? ['Neck', `${f1(g.neck)} cm`, 'From your 3D body scan'] : null
        ]) + '<p class="fine">Fat around the middle carries more risk than the same weight elsewhere, which is why waist measures add to BMI.</p>' : `<p class="small">Measure your waist to see waist-to-height, waist-to-hip and the body roundness index.</p>${has('bodyscan') ? '<a class="btn sm" href="#bodyscan">Scan or tape your waist</a>' : ''}`)}
      ${card('What BMI can and can’t tell you', '', `<ul class="bs-list"><li>BMI is weight for height. It can’t tell muscle from fat, or where the fat sits.</li><li>Waist measures and body fat fill that gap: this page puts them next to your BMI.</li><li>For older adults a BMI a little above 25 is often not a concern; muscle and strength matter more.</li><li>BMI is not for children, pregnancy, or athletes with a lot of muscle without a body-fat measure.</li></ul>`)}
    </div>`;
  }

  /* ── phone tests ── */
  const A = { ctx: null };
  const ac = () => { try { return A.ctx || (A.ctx = new (window.AudioContext || window.webkitAudioContext)()); } catch { return null; } };
  function tone(f, ms, at) { const C = ac(); if (!C) return; try { const o = C.createOscillator(), g = C.createGain(); o.frequency.value = f; g.gain.value = 0.1; o.connect(g); g.connect(C.destination); const t = at || C.currentTime; o.start(t); o.stop(t + ms / 1000); } catch { /* no sound */ } }
  const now = () => performance.now();
  const mmss = (sec) => `${Math.floor(Math.max(0, sec) / 60)}:${String(Math.floor(Math.max(0, sec) % 60)).padStart(2, '0')}`;
  async function lock() { try { if (navigator.wakeLock) BK.wl = await navigator.wakeLock.request('screen'); } catch { BK.wl = null; } }
  function unlock() { try { if (BK.wl) BK.wl.release(); } catch { /* */ } BK.wl = null; }
  function stopRun() { const R = BK.run; if (R && R.timer) clearInterval(R.timer); if (R) R.timer = 0; unlock(); }
  function startRun(t) {
    stopRun(); const C = ac(); if (C && C.state === 'suspended') C.resume();
    const F = (OS.state.profile || {}).sex === 'F', R = BK.run = { t, phase: t === 'step' ? 'step' : 'go', t0: now(), res: null, timer: 0 };
    if (t === 'step') { R.bpm = F ? 88 : 96; R.next = C ? C.currentTime + 0.15 : 0; R.beat = 0; lock(); } else tone(880, 160);
    R.timer = setInterval(() => tick(R), 50); OS.render();
  }
  function tick(R) {
    if (BK.run !== R) { clearInterval(R.timer); return; }
    const el = document.querySelector('.bk-clock'), C = A.ctx, sec = (now() - R.t0) / 1000;
    if (R.phase === 'go') { if (el) el.textContent = `${sec.toFixed(1)} s`; if (sec > 120) { stopRun(); R.phase = 'idle'; OS.render(); } return; }
    if (R.phase === 'step') {
      if (C) while (R.next < C.currentTime + 0.25) { tone(R.beat % 4 === 0 ? 1046 : 740, 55, R.next); R.next += 60 / R.bpm; R.beat++; }
      if (el) el.textContent = mmss(180 - sec);
      const cue = document.querySelector('.bk-cue'); if (cue) cue.textContent = ['Up', 'up', 'down', 'down'][Math.max(0, R.beat - 1) % 4];
      if (sec >= 180) { tone(1320, 450); R.phase = 'rest'; R.t1 = now(); OS.render(); }
      return;
    }
    if (R.phase === 'rest') { const left = 5 - (now() - R.t1) / 1000; if (el) el.textContent = `${Math.ceil(left)}`; if (left <= 0) { tone(990, 250); R.phase = 'count'; R.t2 = now(); OS.render(); } return; }
    if (R.phase === 'count') { const left = 15 - (now() - R.t2) / 1000; if (el) el.textContent = `${Math.ceil(left)} s`; if (left <= 0) { tone(1320, 600); R.phase = 'enter'; stopRun(); OS.render(); } }
  }
  const vo2Step = (hr, F) => (F ? 65.81 - 0.1847 * hr : 111.33 - 0.42 * hr);
  function timerCard(t, title, aside, how, unit) {
    const R = BK.run && BK.run.t === t ? BK.run : null, last = lastTest(OS.state, t);
    const res = R && R.phase === 'done' ? R.res : null, val = res == null ? null : t === 'walk' ? 4 / res : res;
    return card(title, aside, `<ol class="bk-how">${how.map((x) => `<li>${esc(x)}</li>`).join('')}</ol>
      <div class="bk-timer">${R && R.phase === 'go' ? `<b class="bk-clock num" aria-live="off">0.0 s</b><button class="btn bk-stop" data-act="bk-stop">Stop</button>`
        : res != null ? `<p class="bk-res"><b class="num">${t === 'walk' ? `${f2(val)} m/s` : `${f1(res)} s`}</b>${t === 'walk' ? ` <span class="fine">${f1(res)} s for 4 m</span>` : ''}</p><div class="row"><button class="btn" data-act="bk-save" data-t="${t}">Save</button><button class="btn ghost" data-act="bk-go" data-t="${t}">Try again</button></div>`
        : `<button class="btn bk-start" data-act="bk-go" data-t="${t}" ${BK.run && BK.run.timer ? 'disabled' : ''}>${icon('play', 14)} Start</button>`}</div>
      ${last ? `<p class="fine">Last: ${t === 'walk' ? `${f2(last.v)} m/s` : `${f1(last.v)} s`} on ${esc(fmt(last.d))}${unit ? ` · ${esc(unit)}` : ''}</p>` : ''}`);
  }
  function stepCard(G) {
    const R = BK.run && BK.run.t === 'step' ? BK.run : null, F = G.sex === 'F', last = lastTest(G.s, 'step');
    let body;
    if (!R || R.phase === 'idle') body = `<ol class="bk-how"><li>Use a sturdy step or bench about 41 cm (16 in) high: a normal stair is too low.</li><li>Myo beats time at ${F ? 22 : 24} steps a minute: up, up, down, down. Keep going for 3 minutes.</li><li>When it stops, stand still and find your pulse at the wrist or neck. Count the beats in the 15 seconds Myo times for you.</li></ol>
      <label class="bk-ok"><input type="checkbox" data-change="bk-step-ok" ${BK.stepOk ? 'checked' : ''}> I have no heart or lung condition, chest pain, dizziness or injury that makes hard stepping unsafe, and I’m not pregnant.</label>
      <button class="btn bk-start" data-act="bk-go" data-t="step" ${BK.stepOk && !(BK.run && BK.run.timer) ? '' : 'disabled'}>${icon('play', 14)} Start the 3 minutes</button><p class="fine">Stop at once if you feel unwell. Uses ${F ? 'female' : 'male'} reference equations (McArdle 1972); change Reference ranges in BMI and body.</p>`;
    else if (R.phase === 'step') body = `<div class="bk-timer"><b class="bk-clock num">3:00</b><span class="bk-cue" aria-hidden="true">Up</span><button class="btn ghost bk-stop" data-act="bk-cancel">Stop the test</button></div><p class="fine">Keep the screen on. Up, up, down, down with the beat.</p>`;
    else if (R.phase === 'rest') body = `<div class="bk-timer"><b class="bk-clock num">5</b><span>Stand still and find your pulse. Counting starts at the beep.</span></div>`;
    else if (R.phase === 'count') body = `<div class="bk-timer"><b class="bk-clock num">15 s</b><span>Count every beat until the long beep.</span></div>`;
    else body = `<form data-submit="bk-step-hr" class="row"><label class="field"><span>Beats you counted in 15 s</span><input name="n" type="number" min="15" max="55" step="1" required inputmode="numeric" autofocus></label><button class="btn">See my result</button></form>
      ${R.res ? `<p class="bk-res"><b class="num">${f1(R.res.vo2)}</b> mL/kg/min <span class="fine">recovery pulse ${R.res.hr} bpm</span></p><div class="row"><button class="btn" data-act="bk-save" data-t="step">Save</button><button class="btn ghost" data-act="bk-cancel">Discard</button></div>` : ''}`;
    return card('3-minute step test', 'Fitness: VO₂max estimate', `${body}${last ? `<p class="fine">Last: ${f1(last.v)} mL/kg/min on ${esc(fmt(last.d))}.</p>` : ''}`);
  }
  function testsTab(s, G) {
    const L = ((s.bodycheck && s.bodycheck.tests) || []).slice().sort((a, b) => String(b.at || b.d).localeCompare(String(a.at || a.d))).slice(0, 12);
    const phone = [['stream', 'Pulse from your fingertip', 'Live sensors: camera and torch'], ['face', 'Pulse from your face', 'Face and voice: front camera'], ['stream', 'Breathing rate', 'Live sensors: phone on your belly'], ['function', 'Balance and reaction time', 'Human function'], ['senses', 'Vision and hearing checks', 'Senses'], ['mind', 'Well-being and mood', 'Mind: WHO-5, PHQ-9, GAD-7'], ['bodyscan', 'Your body shape', '3D body scan: two photos']].filter((x) => has(x[0]));
    return `<div class="grid g-2">
      ${timerCard('sts', 'Five-times sit-to-stand', 'Leg strength · 1 minute', ['Sit on a firm chair without arms, back against it, arms crossed on your chest.', 'Tap Start and stand up fully, then sit down. Do it 5 times as fast as you safely can.', 'Tap Stop as you sit down the fifth time.'], '15 s or faster is the EWGSOP2 cut-off')}
      ${timerCard('walk', '4-metre walk', 'Walking speed · 1 minute', ['Mark 4 metres on a flat floor, with a metre or two to get going before the start.', 'Walk at your usual pace. Tap Start as your front foot crosses the start line.', 'Tap Stop as it crosses the 4-metre line.'], 'the EWGSOP2 cut-off is 0.8 m/s')}
      ${stepCard(G)}
      ${card('Readings from a device', 'Cuff, oximeter, thermometer, scale, tape, grip meter', `<form data-submit="bk-read" class="form-grid">
          <label class="field"><span>Date</span><input name="d" type="date" max="${dayKey()}" value="${dayKey()}"></label>
          <label class="field"><span>Blood pressure, top (mmHg)</span><input name="sbp" type="number" min="60" max="300" inputmode="numeric"></label><label class="field"><span>Blood pressure, bottom (mmHg)</span><input name="dbp" type="number" min="30" max="200" inputmode="numeric"></label>
          <label class="field"><span>Resting pulse (bpm)</span><input name="hr" type="number" min="20" max="250" inputmode="numeric"></label><label class="field"><span>Oxygen saturation (%)</span><input name="spo2" type="number" min="50" max="100" inputmode="numeric"></label>
          <label class="field"><span>Breaths a minute</span><input name="rr" type="number" min="4" max="60" inputmode="numeric"></label><label class="field"><span>Temperature (°C)</span><input name="temp" type="number" min="30" max="45" step="0.1" inputmode="decimal"></label>
          <label class="field"><span>Grip, best hand (kg)</span><input name="grip" type="number" min="2" max="120" step="0.5" inputmode="decimal"></label>
          <div class="form-end"><button class="btn">Save readings</button></div></form>
        <p class="fine">Blood pressure: sit for 5 minutes, back supported, arm at heart level; take two readings a minute apart and enter the second. Bluetooth cuffs, oximeters and thermometers also connect in ${has('connect') ? '<a href="#connect">Connect</a>' : 'Connect'}.</p>`)}
      ${card('More checks with just your phone', '', `<ul class="bk-phone">${phone.map(([r, n, sub]) => `<li><a href="#${r}"><b>${esc(n)}</b><span class="fine">${esc(sub)}</span></a></li>`).join('')}</ul>`)}
      ${card('Your results', L.length ? `${L.length} recent` : '', L.length ? `<table class="cp-tbl bs-tbl"><thead><tr><th scope="col">Date</th><th scope="col">Test</th><th scope="col" class="num">Result</th><th scope="col"><span class="sr">Delete</span></th></tr></thead><tbody>${L.map((x) => `<tr><td>${esc(fmt(x.d))}</td><td>${esc((TEST[x.t] || [x.t])[0])}</td><td class="num">${x.t === 'walk' ? f2(x.v) : f1(x.v)} ${esc((TEST[x.t] || [, ''])[1])}</td><td><button class="icon-btn" data-act="bk-del" data-id="${esc(x.id)}" aria-label="Delete this result">${icon('x', 14)}</button></td></tr>`).join('')}</tbody></table>` : '<p class="small">Your saved test results appear here.</p>')}
    </div>`;
  }

  /* ── every input ── */
  const INPUTS = [
    ['Your phone', [
      ['3D body scan from two photos', 'Girths, waist, shoulder width, body-fat estimates', 'bodyscan', (G) => G.scan],
      ['Pulse from the camera', 'Resting pulse, pulse variability, perfusion', 'stream', (G) => G.rhr && G.rhr.go === 'stream'],
      ['Face scan', 'Pulse from the face, blink rate', 'face', (G) => G.rhr && G.rhr.go === 'face'],
      ['Breathing with the motion sensors', 'Breaths a minute', 'stream', (G) => G.rr && G.rr.go === 'stream'],
      ['Sit-to-stand, walk and step tests', 'Leg strength, walking speed, VO₂max', 'bodycheck', (G) => G.sts || G.walk || G.stepT],
      ['Balance, reaction and memory tests', 'Single-leg balance, reaction time, digit span', 'function', (G) => G.bal],
      ['Vision and hearing checks', 'Amsler grid, tone check', 'senses', null],
      ['Mood and well-being questionnaires', 'WHO-5, PHQ-9, GAD-7', 'mind', (G) => G.who5 || G.phq9 || G.gad7],
      ['Daily check-in', 'Mood, energy, stress, focus', 'function', (G) => G.energy],
      ['Sleep diary', 'Sleep, naps, caffeine and alcohol timing', 'sleep', null],
      ['Food log and barcode scanner', 'Energy, protein, ultra-processed food', 'food', null]
    ]],
    ['A home device', [
      ['Smart scale', 'Weight, body fat, muscle, water', 'bodycomp', (G) => G.bia],
      ['Blood pressure cuff', 'Blood pressure, pulse', 'connect', (G) => G.bp],
      ['Pulse oximeter', 'Oxygen saturation', 'connect', (G) => G.spo2],
      ['Thermometer', 'Temperature', 'connect', (G) => G.temp],
      ['Heart-rate strap', 'Heart rate, beat-to-beat variability', 'stream', null],
      ['Grip meter (dynamometer)', 'Grip strength', 'bodycheck', (G) => G.grip],
      ['Tape measure', 'Waist, hips, neck, limbs', 'bodyscan', (G) => G.waist],
      ['3D scanning app or body scanner', 'Your full shape (OBJ, PLY, STL)', 'bodyscan', (G) => G.scan && G.scan.src === 'mesh'],
      ...((OS.OMITTED || []).includes('flow-doppler') ? [] : [['Pocket Doppler', 'Blood flow in an artery or vein', 'flow', null]])
    ]],
    ['A wearable', [
      ['Ring, strap or watch', 'HRV, resting pulse, sleep, readiness, steps', 'wearables', (G) => G.hrv || G.sleepH],
      ['Apple Health or Health Connect', 'Steps, sleep, heart rate, weight (Myo phone app)', 'connect', null],
      ['Watch VO₂max', 'Cardio fitness estimate', 'longevity', (G) => G.vo2 && G.vo2.go === 'longevity']
    ]],
    ['A clinic or lab', [
      ['Blood tests', 'Glucose, HbA1c, lipids, CRP, kidney, liver, blood count, hormones', 'record', (G) => Object.values(G.labs).some(Boolean)],
      ['DEXA scan', 'Body fat, lean mass, bone density, visceral fat', 'bodycomp', (G) => G.dexa],
      ['Lab VO₂max test', 'Measured cardio fitness', 'metab', (G) => G.vo2 && /^Measured/.test(G.vo2.src)],
      ['Medical imaging', 'CT, MRI, DEXA and X-ray files', 'imaging', null],
      ...((OS.OMITTED || []).includes('ultrasound') ? [] : [['Ultrasound', 'Live images from a USB probe or capture', 'ultrasound', null]])
    ]]
  ];
  function inputsTab(G) {
    const rows = INPUTS.map(([g, L]) => [g, L.filter((x) => has(x[2]) || x[2] === 'bodycheck')]), total = rows.reduce((a, [, L]) => a + L.length, 0);
    const got = rows.reduce((a, [, L]) => a + L.filter((x) => x[3] && x[3](G)).length, 0);
    return `${card('Everything Myo can read about your body', `${total} inputs · ${got} with data`, `<p class="small">The more of these you add, the fuller your check. Start with what you already own: most people can cover half of the check with just a phone, a tape and a chair.</p>`)}
      <div class="grid g-2">${rows.map(([g, L]) => card(esc(g), `${L.length}`, `<ul class="bk-inputs">${L.map(([n, what, r, fn]) => { const ok = fn ? !!fn(G) : null; return `<li><span class="bk-in-n">${r === 'bodycheck' ? `<button class="linklike" data-act="bk-tab" data-t="tests">${esc(n)}</button>` : `<a href="#${r}">${esc(n)}</a>`}<span class="fine">${esc(what)}</span></span>${ok ? pill('good', 'Have data') : ok === false ? pill('muted', 'Not yet') : ''}</li>`; }).join('')}</ul>`)).join('')}</div>`;
  }

  /* ── how it works ── */
  const SRC = [
    ['WHO. Obesity: preventing and managing the global epidemic (TRS 894), 2000.', 'https://iris.who.int/search?query=Obesity%20preventing%20and%20managing%20the%20global%20epidemic'],
    ['WHO expert consultation. Appropriate body-mass index for Asian populations. Lancet 2004.', 'appropriate body-mass index for Asian populations and its implications for policy and intervention strategies'],
    ['NICE. Overweight and obesity management (waist-to-height ratio; lower BMI thresholds by ethnicity).', 'https://www.nice.org.uk/search?q=overweight+and+obesity+management'],
    ['WHO. Waist circumference and waist-hip ratio: report of a WHO expert consultation, 2008.', 'https://iris.who.int/search?query=Waist%20circumference%20and%20waist-hip%20ratio'],
    ['Thomas DM et al. Relationships between body roundness with body fat and visceral adipose tissue. Obesity 2013.', 'Relationships between body roundness with body fat and visceral adipose tissue emerging from a new geometrical model'],
    ['Zhang X et al. Body roundness index and all-cause mortality among US adults. JAMA Netw Open 2024.', 'Body Roundness Index and All-Cause Mortality Among US Adults'],
    ['Gallagher D et al. Healthy percentage body fat ranges. Am J Clin Nutr 2000.', 'Healthy percentage body fat ranges: an approach for developing guidelines based on body mass index'],
    ['Gómez-Ambrosi J et al. Clinical usefulness of a new equation for estimating body fat (CUN-BAE). Diabetes Care 2012.', 'Clinical usefulness of a new equation for estimating body fat'],
    ['Hodgdon JA, Beckett MB. Prediction of percent body fat for US Navy men and women, 1984.', 'Hodgdon Beckett prediction of percent body fat US Navy'],
    ['Woolcott OO, Bergman RN. Relative fat mass (RFM) as a new estimator of whole-body fat percentage. Sci Rep 2018.', 'Relative fat mass (RFM) as a new estimator of whole-body fat percentage'],
    ['Mifflin MD et al. A new predictive equation for resting energy expenditure. Am J Clin Nutr 1990.', 'A new predictive equation for resting energy expenditure in healthy individuals'],
    ['Mosteller RD. Simplified calculation of body-surface area. N Engl J Med 1987.', 'Simplified calculation of body-surface area'],
    ['Kelly TL et al. Dual energy X-ray absorptiometry body composition reference values from NHANES. PLoS One 2009.', 'Dual energy X-Ray absorptiometry body composition reference values from NHANES'],
    ['Cederholm T et al. Diagnostic criteria for malnutrition: an ESPEN consensus statement. Clin Nutr 2015.', 'Diagnostic criteria for malnutrition - An ESPEN Consensus Statement'],
    ['Cruz-Jentoft AJ et al. Sarcopenia: revised European consensus (EWGSOP2). Age Ageing 2019.', 'Sarcopenia: revised European consensus on definition and diagnosis'],
    ['Whelton PK et al. 2017 ACC/AHA high blood pressure guideline. Hypertension 2018.', '2017 ACC/AHA/AAPA/ABC/ACPM/AGS/APhA/ASH/ASPC/NMA/PCNA Guideline for the Prevention, Detection, Evaluation, and Management of High Blood Pressure in Adults'],
    ['American Diabetes Association. Diagnosis and classification of diabetes: Standards of Care.', 'American Diabetes Association Standards of Care Diagnosis and Classification of Diabetes'],
    ['Alberti KG et al. Harmonizing the metabolic syndrome. Circulation 2009.', 'Harmonizing the metabolic syndrome: a joint interim statement'],
    ['Matthews DR et al. Homeostasis model assessment (HOMA). Diabetologia 1985.', 'Homeostasis model assessment: insulin resistance and beta-cell function from fasting plasma glucose and insulin concentrations in man'],
    ['Pearson TA et al. Markers of inflammation and cardiovascular disease (AHA/CDC). Circulation 2003.', 'Markers of inflammation and cardiovascular disease: application to clinical and public health practice'],
    ['McArdle WD et al. Reliability and interrelationships between maximal oxygen intake, physical work capacity and step-test scores in college women. Med Sci Sports 1972.', 'McArdle reliability step-test scores college women 1972'],
    ['Araujo CG et al. Successful 10-second one-legged stance performance predicts survival. Br J Sports Med 2022.', 'Successful 10-second one-legged stance performance predicts survival in middle-aged and older individuals'],
    ['Paluch AE et al. Daily steps and all-cause mortality: a meta-analysis of 15 international cohorts. Lancet Public Health 2022.', 'Daily steps and all-cause mortality: a meta-analysis of 15 international cohorts'],
    ['Topp CW et al. The WHO-5 Well-Being Index: a systematic review. Psychother Psychosom 2015.', 'The WHO-5 Well-Being Index: a systematic review of the literature'],
    ['Sjoding MW et al. Racial bias in pulse oximetry measurement. N Engl J Med 2020.', 'Racial Bias in Pulse Oximetry Measurement'],
    ['Watson NF et al. Recommended amount of sleep for a healthy adult (AASM/SRS). Sleep 2015.', 'Recommended Amount of Sleep for a Healthy Adult: A Joint Consensus Statement']
  ];
  const link = (x) => (/^https:/.test(x[1]) ? x[1] : `https://pubmed.ncbi.nlm.nih.gov/?term=${encodeURIComponent(x[1])}`);
  function how() {
    return `<div class="grid g-2">${card('How the check works', '', `<ul class="bs-how">
        <li><b>One place for every reading.</b> Myo reads what you have already given it: your profile, 3D body scan, smart scale and DEXA, health-record vitals and labs, wearables, Live sensors, face scans, Longevity, Human function and Mind. It saves only the results of the tests on this page.</li>
        <li><b>Newest first.</b> Each reading is the most recent one, with its source and date. Readings over a year old are marked.</li>
        <li><b>Screening cut-offs.</b> Each reading is set against a published cut-off: Healthy, Watch, or Discuss with a clinician. A part of the body takes its worst reading. These are screening levels for adults, not a diagnosis, and one reading is never the whole story.</li>
        <li><b>BMI.</b> Weight ÷ height². WHO classes 18.5, 25, 30, 35 and 40; for South Asian, Chinese, other Asian, Middle Eastern, Black African or African-Caribbean backgrounds NICE uses 23 and 27.5, set from your ancestry in the health record.</li>
        <li><b>Body fat.</b> DEXA (within 6 months), then a smart scale (within 4 months), then the US Navy formula from your scan’s neck, waist and hips, then relative fat mass from waist and height, then CUN-BAE from BMI, age and sex. Ranges by age and sex from Gallagher 2000.</li>
        <li><b>Lean and energy.</b> Fat-free mass = weight − fat; FFMI and FMI divide by height². Resting energy: Katch-McArdle 370 + 21.6 × lean mass, or Mifflin-St Jeor; daily use multiplies by your activity level. Body surface area: Mosteller.</li>
        <li><b>Shape.</b> Waist cut-offs 94/102 cm (men; 90 for Asian men) and 80/88 cm (women); waist-to-height under 0.5; waist-to-hip 0.90/0.85; body roundness index 364.2 − 365.5 × √(1 − (waist ÷ 2π)² ÷ (½ height)²).</li>
        <li><b>Strength and movement.</b> EWGSOP2: grip under 27/16 kg, sit-to-stand over 15 s, walking 0.8 m/s or slower, limb muscle index under 7.0/5.5 kg/m². Lean mass index under 17/15 kg/m² (ESPEN).</li>
        <li><b>Step test.</b> Queens College: 3 minutes at 24 (male) or 22 (female) steps a minute on a 41 cm step, then the pulse from 5 to 20 seconds after: VO₂max = 111.33 − 0.42 × pulse (male) or 65.81 − 0.1847 × pulse (female). Within about 10% of a lab test on average, and less accurate for people on heart-rate-lowering medicines.</li>
        <li><b>Blood.</b> ADA glucose and HbA1c ranges; HOMA-IR; the 2009 harmonized metabolic syndrome criteria (3 of 5); AHA/CDC hs-CRP bands; KDIGO eGFR; other markers on Myo’s normal ranges.</li>
        <li><b>Not a diagnosis.</b> Nothing here diagnoses a condition or suggests, starts or changes a medicine. Take anything marked “discuss” to a clinician, and anything urgent to urgent care.</li></ul>`)}
      ${card('Sources', `${SRC.length}`, `<ol class="bs-src">${SRC.map((x) => `<li><a href="${esc(link(x))}" target="_blank" rel="noopener">${esc(x[0])}</a></li>`).join('')}</ol>`)}</div>`;
  }

  OS.register('bodycheck', {
    title: 'Full body check', icon: 'target',
    render(s) {
      ensure(s); const G = gather(s);
      const body = { check: () => checkTab(s, G), size: () => sizeTab(s, G), tests: () => testsTab(s, G), inputs: () => inputsTab(G), how }[BK.tab] || (() => checkTab(s, G));
      return `${OS.ui.head('BMI, body and every input', 'Full body check', 'Your BMI and measured shape read together with your vital signs, fitness, strength, blood tests, sleep and mind: each against a published cut-off, with what to measure next.')}
        <div class="seg kt-tabs" role="group" aria-label="Full body check">${TABS.map(([k, l]) => `<button class="${BK.tab === k ? 'on' : ''}" data-act="bk-tab" data-t="${k}" aria-pressed="${BK.tab === k}">${l}</button>`).join('')}</div>
        ${body()}`;
    },
    mount() {
      if (BK.run && BK.run.timer) { const el = document.querySelector('.bk-clock'); if (el) tick(BK.run); }
      return () => { if (location.hash !== '#bodycheck') { stopRun(); BK.run = null; } };
    }
  });

  /* ── actions ── */
  OS.act('bk-tab', (el) => { BK.tab = el.dataset.t; OS.render(); window.scrollTo(0, 0); });
  OS.act('bk-jump', (el) => { const t = document.getElementById(`bk-${el.dataset.k}`); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
  OS.act('bk-go', (el) => startRun(el.dataset.t));
  OS.act('bk-stop', () => { const R = BK.run; if (!R) return; R.res = (now() - R.t0) / 1000; stopRun(); tone(1320, 200); R.phase = R.res < 1 ? 'idle' : 'done'; OS.render(); });
  OS.act('bk-cancel', () => { stopRun(); BK.run = null; OS.render(); });
  OS.change('bk-step-ok', (el) => { BK.stepOk = !!el.checked; OS.render(); });
  OS.act('bk-step-hr', (f) => {
    const R = BK.run, n = +f.elements.n.value; if (!R || !(n >= 15 && n <= 55)) return;
    const hr = n * 4, F = (OS.state.profile || {}).sex === 'F', v = vo2Step(hr, F);
    R.res = { hr, vo2: clamp(v, 10, 90) }; OS.render();
  });
  OS.act('bk-save', (el) => {
    const R = BK.run, t = el.dataset.t; if (!R || R.t !== t || R.res == null) return;
    const v = t === 'step' ? Math.round(R.res.vo2 * 10) / 10 : t === 'walk' ? Math.round((4 / R.res) * 100) / 100 : Math.round(R.res * 10) / 10;
    const extra = t === 'step' ? { hr: R.res.hr } : { s: Math.round(R.res * 10) / 10 };
    OS.update((s) => { ensure(s).tests.push({ id: uid(), t, v, d: dayKey(), at: new Date().toISOString(), ...extra }); ensure(s).tests = s.bodycheck.tests.slice(-300); }, { keepSample: true });
    if (OS.logEvent) OS.logEvent('body', TEST[t][0], `${t === 'walk' ? v.toFixed(2) : v} ${TEST[t][1]}`, { route: 'bodycheck' });
    BK.run = null; OS.toast(`${TEST[t][0]} saved.`); OS.render();
  });
  OS.act('bk-del', (el) => { OS.update((s) => { const B = ensure(s); B.tests = B.tests.filter((x) => x.id !== el.dataset.id); }, { keepSample: true }); OS.toast('Result deleted.'); });
  OS.act('bk-basics', (f) => {
    const E = f.elements, age = num(E.age.value), h = num(E.h.value), w = num(E.w.value), sex = E.sex.value === 'F' ? 'F' : 'M';
    if (!age || !h || !w || age < 18 || age > 110 || h < 100 || h > 230 || w < 25 || w > 350) { OS.toast('Check the numbers: age 18 to 110, height 100 to 230 cm, weight 25 to 350 kg.'); return; }
    OS.update((s) => { Object.assign(s.profile, { age: Math.round(age), heightCm: h, weightKg: w, sex }); delete s.profile.unset; }, { keepSample: true });
    OS.toast('Saved to your profile.');
  });
  OS.act('bk-weigh', (f) => {
    const E = f.elements, w = num(E.w.value), waist = num(E.waist.value);
    if (!w || w < 25 || w > 350) { OS.toast('Type a weight between 25 and 350 kg.'); return; }
    const v = { d: dayKey(), sbp: null, dbp: null, hr: null, temp: null, spo2: null, rr: null, waist: waist && waist >= 40 && waist <= 250 ? waist : null, w };
    OS.update((s) => { if (OS.record && OS.record.addVital) OS.record.addVital(s, v); else s.profile.weightKg = w; }, { keepSample: true });
    if (OS.logEvent) OS.logEvent('body', 'Weigh-in', `${w} kg${v.waist ? ` · waist ${v.waist} cm` : ''}`, { route: 'bodycheck' });
    OS.toast('Weight saved.');
  });
  OS.act('bk-read', (f) => {
    const E = f.elements, n = (k, lo, hi) => { const x = num(E[k].value); return x != null && x >= lo && x <= hi ? x : null; };
    const v = { d: E.d.value || dayKey(), sbp: n('sbp', 60, 300), dbp: n('dbp', 30, 200), hr: n('hr', 20, 250), temp: n('temp', 30, 45), spo2: n('spo2', 50, 100), rr: n('rr', 4, 60), waist: null, w: null }, grip = n('grip', 2, 120);
    const anyV = ['sbp', 'dbp', 'hr', 'temp', 'spo2', 'rr'].some((k) => v[k] != null);
    if (!anyV && grip == null) { OS.toast('Type at least one reading.'); return; }
    OS.update((s) => {
      if (anyV && OS.record && OS.record.addVital) OS.record.addVital(s, v);
      if (grip != null) { ensure(s).tests.push({ id: uid(), t: 'grip', v: grip, d: v.d, at: new Date().toISOString() }); if (OS.longevity && OS.longevity.ensure) OS.longevity.ensure(s).grip = grip; }
    }, { keepSample: true });
    if (OS.logEvent) OS.logEvent('body', 'Readings', [v.sbp && `BP ${v.sbp}/${v.dbp || '–'}`, v.hr && `pulse ${v.hr}`, v.spo2 && `SpO₂ ${v.spo2}%`, v.temp && `${v.temp} °C`, v.rr && `${v.rr} breaths/min`, grip != null && `grip ${grip} kg`].filter(Boolean).join(' · '), { route: 'bodycheck' });
    const fl = OS.record && OS.record.flags ? OS.record.flags(OS.state) : [];
    OS.toast(fl.length ? `${fl[0].name} needs urgent assessment.` : 'Readings saved.');
    f.reset();
  });

  OS.bodycheck = {
    gather, body: bodyOf, domains, msOf, vo2Step, bmiBand, bfBand, state: BK, TEST,
    // read-only views for the engines (Aging, Optimize, the learning model, Myo AI): the newest phone result of each
    // test, and one test's dated results, oldest first
    latest(s) { return Object.fromEntries(Object.keys(TEST).map((t) => { const x = lastTest(s, t); return [t, x ? { v: +x.v, d: x.d, name: TEST[t][0], unit: TEST[t][1] } : null]; })); },
    series: (s, t) => tests(s, t).map((x) => ({ d: x.d, v: +x.v })),
    status(s) {
      const G = gather(s), B = bodyOf(G), D = domains(G).out.flatMap((x) => x.items).filter((x) => !x.miss), watch = D.filter((x) => x.st === 'warn' || x.st === 'bad').length;
      return B.bmi ? [`BMI ${f1(B.bmi)} · ${watch ? `${watch} to watch` : 'nothing flagged'}`, watch ? 'warn' : 'good'] : ['Add height and weight for your BMI', 'muted'];
    }
  };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — NEUROMOTOR LAB: how the nervous system learns, controls and adapts movement, measured and modelled ═══
   Your nervous system · today's state of the nervous system for learning, speed and heavy work, from finger tapping,
                  reaction time, jump height, bar speed, HRV and sleep against your own baseline, and where each lift is in
                  its nerves-first, muscle-later adaptation.
   Capture      · the phone's motion sensors in the hand, on the bar or strapped to a limb: reps counted as you move, each
                  rep's speed, range, tempo and smoothness, speed loss across the set, consistency, and a guess at the
                  movement family. A demo set runs without sensors.
   Learn        · a tracker for any movement skill: stage of learning (Fitts and Posner), learning curve (exponential law
                  of practice), retention checks, and a practice plan set by stage and today's state (practice order,
                  feedback, focus of attention, spacing, sleep, interference, fatigue, mental rehearsal).
   Adaptation model · the two-state model of motor adaptation (Smith, Ghazizadeh and Shadmehr 2006) as a live simulator,
                  and a one-rate model fitted to your own practice scores.
   Muscle and force · EMG and force-plate files (CSV or text: time plus channels): RMS envelopes, onsets, co-contraction,
                  median-frequency fatigue, left-right balance; countermovement-jump height by impulse, peak force and
                  power, time to take-off and modified RSI. Demo recordings included.
   Sensing and Myo Chip · the movement loop from brain to muscle to motion and back, what Myo reads at each link today,
                  and where the Myo Chip (a needle-free, skin-worn concept: sensing only, in design) fits.
   Saves only its own data (s.neuromotor). Estimates for training, not a diagnosis. Myo never stimulates nerves or muscles. */
(function () {
  'use strict';
  const { esc, icon, pill, dayKey, addDays, clamp, uid } = OS;
  const fmt = (k) => (OS.fmtDate ? OS.fmtDate(k) : k);
  const num = (x) => (x == null || x === '' || !Number.isFinite(+x) ? null : +x);
  const f0 = (x) => (num(x) == null ? '–' : String(Math.round(x)));
  const f1 = (x) => (num(x) == null ? '–' : (Math.round(x * 10) / 10).toFixed(1));
  const f2 = (x) => (num(x) == null ? '–' : (+x).toFixed(2));
  const r2 = (x) => (num(x) == null ? null : Math.round(x * 100) / 100);
  const mean = (a) => (a.length ? a.reduce((s, x) => s + x, 0) / a.length : NaN);
  const sdev = (a) => { if (a.length < 2) return 0; const m = mean(a); return Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / (a.length - 1)); };
  const median = (a) => { if (!a.length) return NaN; const b = Array.from(a).sort((x, y) => x - y), h = b.length >> 1; return b.length % 2 ? b[h] : (b[h - 1] + b[h]) / 2; };
  const cvPct = (a) => (a.length > 1 && mean(a) ? (sdev(a) / Math.abs(mean(a))) * 100 : null);
  const G0 = 9.80665;
  const daysBetween = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
  const TABS = [['today', 'Your nervous system'], ['capture', 'Capture'], ['learn', 'Learn a movement'], ['model', 'Adaptation model'], ['signals', 'Muscle and force'], ['sense', 'Sensing and Myo Chip'], ['how', 'How it works']];
  const chipOn = () => !!OS.views.chip && !(OS.OMITTED || []).includes('chip');   // the Myo Chip appears only in builds that carry the Myo chip page
  const NX = { tab: 'today', cap: null, capName: '', sk: null, preset: 'overnight', P: { af: 0.59, bf: 0.21, as: 0.992, bs: 0.02, rd: 0.97 }, sig: null };

  /* ── stored data ── */
  function ensure(s) {
    if (!s.neuromotor || typeof s.neuromotor !== 'object') s.neuromotor = {};
    const N = s.neuromotor;
    ['sets', 'skills', 'signals'].forEach((k) => { if (!Array.isArray(N[k])) N[k] = []; });
    if (s.sample && !N.seeded) {
      N.seeded = true;
      const k = (n) => dayKey(addDays(new Date(), n));
      const sc = [[-20, 30, 42], [-17, 30, 51], [-14, 36, 57], [-10, 36, 61, 1], [-7, 40, 69], [-3, 40, 74, 0, 1], [-1, 40, 77, 1, 1]];
      N.skills.push({ id: 'sk-sample', name: 'Power clean', kind: 'closed', start: k(-20), sessions: sc.map(([d, n, score, ret, dual]) => ({ id: uid(), d: k(d), n, score, ret: !!ret, dual: !!dual })) });
      const A = analyse(demoSamples(7), 'demo'); if (A.ok) N.sets.push(setRecord(A, 'Back squat', k(-1), 'demo'));
    }
    return N;
  }

  /* ── signal helpers ── */
  function lpfb(x, fc, fs) {   // first-order low-pass forwards then backwards: no phase lag
    const n = x.length, y = new Float64Array(n); if (!n) return y;
    const a = 1 - Math.exp((-2 * Math.PI * fc) / fs); let v = x[0];
    for (let i = 0; i < n; i++) { v += a * (x[i] - v); y[i] = v; }
    v = y[n - 1]; for (let i = n - 1; i >= 0; i--) { v += a * (y[i] - v); y[i] = v; }
    return y;
  }
  const hpfb = (x, fc, fs) => { const l = lpfb(x, fc, fs); return Float64Array.from(x, (v, i) => v - l[i]); };
  function cumint(x, dt) { const y = new Float64Array(x.length); let s = 0; for (let i = 0; i < x.length; i++) { s += x[i] * dt; y[i] = s; } return y; }
  function peakdet(x, delta) {   // alternating maxima and minima that stand out by at least delta
    const mx = [], mn = []; let hi = -Infinity, lo = Infinity, hiI = 0, loI = 0, lookMax = true;
    for (let i = 0; i < x.length; i++) {
      const v = x[i];
      if (v > hi) { hi = v; hiI = i; }
      if (v < lo) { lo = v; loI = i; }
      if (lookMax) { if (v < hi - delta) { mx.push(hiI); lo = v; loI = i; lookMax = false; } }
      else if (v > lo + delta) { mn.push(loI); hi = v; hiI = i; lookMax = true; }
    }
    // the last turning point is never confirmed by a later reversal, and a set that starts at the bottom (a deadlift)
    // has no minimum before the first maximum: keep both when the signal moved far enough
    if (lookMax && mn.length && hi - x[mn[mn.length - 1]] >= delta && hiI > mn[mn.length - 1]) mx.push(hiI);
    else if (!lookMax && mx.length && x[mx[mx.length - 1]] - lo >= delta && loI > mx[mx.length - 1]) mn.push(loI);
    if (mx.length && (!mn.length || mn[0] > mx[0])) { let j = 0; for (let i = 1; i < mx[0]; i++) if (x[i] < x[j]) j = i; if (x[mx[0]] - x[j] >= delta && j < mx[0]) mn.unshift(j); }
    return { mx, mn };
  }
  function pca3(x, y, z) {   // main direction of a 3-axis signal (power iteration on the covariance)
    const mx = mean(x), my = mean(y), mz = mean(z); let c = [0, 0, 0, 0, 0, 0];
    for (let i = 0; i < x.length; i++) { const a = x[i] - mx, b = y[i] - my, d = z[i] - mz; c[0] += a * a; c[1] += a * b; c[2] += a * d; c[3] += b * b; c[4] += b * d; c[5] += d * d; }
    let e = [0.577, 0.577, 0.577];
    for (let k = 0; k < 40; k++) { const v = [c[0] * e[0] + c[1] * e[1] + c[2] * e[2], c[1] * e[0] + c[3] * e[1] + c[4] * e[2], c[2] * e[0] + c[4] * e[1] + c[5] * e[2]], m = Math.hypot(...v); if (!m) return [0, 0, 1]; e = v.map((q) => q / m); }
    return e;
  }
  function resample(S, fs) {
    const t0 = S[0].t, T = (S[S.length - 1].t - t0) / 1000, n = Math.floor(T * fs) + 1, out = [];
    let j = 0;
    for (let i = 0; i < n; i++) {
      const t = t0 + (i * 1000) / fs;
      while (j < S.length - 2 && S[j + 1].t < t) j++;
      const a = S[j], b = S[j + 1] || a, f = b.t > a.t ? clamp((t - a.t) / (b.t - a.t), 0, 1) : 0;
      const L = (k) => (a[k] == null || b[k] == null ? null : a[k] + (b[k] - a[k]) * f);
      out.push({ ax: L('ax'), ay: L('ay'), az: L('az'), lx: L('lx'), ly: L('ly'), lz: L('lz'), gx: L('gx'), gy: L('gy'), gz: L('gz') });
    }
    return out;
  }
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function gauss(r) { let u = 0; while (!u) u = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r()); }

  /* ── movement capture: reps, speed, range, tempo and smoothness from the phone's motion sensors ── */
  const ZONES = [[1.3, 'Starting strength', 'very light and very fast'], [1.0, 'Speed-strength', 'light and fast'], [0.75, 'Strength-speed', 'moderate and fast'], [0.5, 'Accelerative strength', 'fairly heavy'], [0, 'Absolute strength', 'heavy and slow']];
  const zoneOf = (v) => ZONES.find((z) => v >= z[0]) || ZONES[ZONES.length - 1];
  const vlBand = (v) => (v == null ? ['muted', 'Needs 3 or more reps'] : v <= 10 ? ['good', 'Low fatigue'] : v <= 20 ? ['good', 'Moderate: the usual strength target'] : v <= 30 ? ['warn', 'High fatigue'] : ['warn', 'Very high: close to failure']);
  function guess(x) {
    if (x.peakG > 2.2 && x.vertical) return ['jump', 'Jumps or hops', 'Big landing impacts on an up-and-down path'];
    if (x.per && x.per < 1.0 && x.rom < 0.2 && x.perCv != null && x.perCv < 15) return ['gait', 'Walking or running steps', 'Short, very regular cycles'];
    if (x.gyro != null && x.gyro > 2.5 && x.rom > 0.35) return ['swing', 'A swing (kettlebell, bat or club)', 'Large arcs with fast turning'];
    if (x.gyro != null && x.gyro > 1.0 && x.vertical) return ['curl', 'A curl or raise', 'The phone turns as it rises and falls, as the forearm does'];
    if (x.vertical) return ['vert', 'A vertical push or pull', 'An up-and-down path: squat, deadlift, press, pull-up or push-up'];
    return ['horiz', 'A horizontal push or pull', 'Mostly forwards and back: rows, or presses on a cable or machine'];
  }
  function analyse(raw, src) {
    const S = (raw || []).filter((r) => r && Number.isFinite(r.t) && Number.isFinite(r.ax) && Number.isFinite(r.ay) && Number.isFinite(r.az));
    for (let i = S.length - 1; i > 0; i--) if (S[i].t <= S[i - 1].t) S.splice(i, 1);
    if (S.length < 30) return { ok: false, why: 'Too little motion data was recorded.' };
    const dur = (S[S.length - 1].t - S[0].t) / 1000;
    if (dur < 3) return { ok: false, why: 'Record for at least 3 seconds.' };
    const fs = 50, dt = 1 / fs, R = resample(S, fs), n = R.length;
    const hasLin = R.every((r) => r.lx != null && r.ly != null && r.lz != null), col = (k) => Float64Array.from(R, (r) => r[k] || 0);
    const ax = col('ax'), ay = col('ay'), az = col('az');
    let gyro = null;
    if (R.every((r) => r.gx != null)) { let q = 0; R.forEach((r) => { q += (r.gx ** 2 + r.gy ** 2 + r.gz ** 2) * (Math.PI / 180) ** 2; }); gyro = Math.sqrt(q / n); }
    let gx, gy, gz, lx, ly, lz;
    if (hasLin) { lx = col('lx'); ly = col('ly'); lz = col('lz'); gx = lpfb(ax.map((v, i) => v - lx[i]), 0.5, fs); gy = lpfb(ay.map((v, i) => v - ly[i]), 0.5, fs); gz = lpfb(az.map((v, i) => v - lz[i]), 0.5, fs); }
    else {
      // no separate gravity from the phone: if it hardly turns, gravity is the average reading (a set starts and ends at rest); otherwise a slow low-pass
      if (gyro == null || gyro < 0.6) { const m = [mean(ax), mean(ay), mean(az)]; gx = new Float64Array(n).fill(m[0]); gy = new Float64Array(n).fill(m[1]); gz = new Float64Array(n).fill(m[2]); }
      else { gx = lpfb(ax, 0.3, fs); gy = lpfb(ay, 0.3, fs); gz = lpfb(az, 0.3, fs); }
      lx = ax.map((v, i) => v - gx[i]); ly = ay.map((v, i) => v - gy[i]); lz = az.map((v, i) => v - gz[i]);
    }
    const av = new Float64Array(n); let vv = 0, hh = 0, peakA = 0;
    for (let i = 0; i < n; i++) {
      const g = Math.hypot(gx[i], gy[i], gz[i]) || 1, d = (lx[i] * gx[i] + ly[i] * gy[i] + lz[i] * gz[i]) / g, m2 = lx[i] ** 2 + ly[i] ** 2 + lz[i] ** 2;
      av[i] = d; vv += d * d; hh += Math.max(0, m2 - d * d); peakA = Math.max(peakA, Math.sqrt(m2));
    }
    const vShare = vv / ((vv + hh) || 1), vertical = vShare >= 0.55;
    let a = av;
    if (!vertical) { const e = pca3(lx, ly, lz); a = Float64Array.from(lx, (v, i) => v * e[0] + ly[i] * e[1] + lz[i] * e[2]); }
    a = lpfb(a, 6, fs); const am = mean(a); a = a.map((v) => v - am);
    const v = hpfb(cumint(a, dt), 0.1, fs), p = hpfb(cumint(v, dt), 0.1, fs);
    const sorted = Array.from(p).sort((x, y) => x - y), rng95 = sorted[Math.floor((n - 1) * 0.95)] - sorted[Math.floor((n - 1) * 0.05)];
    if (!(rng95 > 0.02)) return { ok: false, why: 'Hardly any movement was found. Hold the phone firmly and move through your full range.' };
    const { mx, mn } = peakdet(p, 0.3 * rng95);
    const ext = [...mx.map((i) => [i, 1]), ...mn.map((i) => [i, -1])].sort((x, y) => x[0] - y[0]);
    // the filtered position's peaks drift a little early or late: move each turning point into the pause there (still
    // stretches of at least 0.2 s at low speed), or, with no pause, to where speed crosses zero
    const QA = 0.3, minRun = Math.round(0.2 * fs), quiet = (i) => Math.abs(a[i]) < QA;
    ext.forEach((e, k) => {
      const lo = Math.max(1, k ? Math.round((ext[k - 1][0] + e[0]) / 2) : e[0] - 30), hi = Math.min(n - 1, k < ext.length - 1 ? Math.round((e[0] + ext[k + 1][0]) / 2) : e[0] + 30);
      let run = null, vMax = 0; for (let i = lo; i <= hi; i++) vMax = Math.max(vMax, Math.abs(v[i]));
      for (let i = lo; i <= hi; i++) {
        if (!quiet(i)) continue; let j = i, vr = Math.abs(v[i]); while (j < hi && quiet(j + 1)) { j++; vr = Math.max(vr, Math.abs(v[j])); }
        if (j - i + 1 >= minRun && vr < 0.25 * vMax) { const mid = Math.round((i + j) / 2); if (run == null || Math.abs(mid - e[0]) < Math.abs(run - e[0])) run = mid; }
        i = j;
      }
      if (run != null) { e[0] = run; return; }
      let bestI = -1, bestD = Infinity, minI = e[0], minV = Infinity;
      for (let i = lo; i <= hi; i++) {
        if (Math.abs(v[i]) < minV) { minV = Math.abs(v[i]); minI = i; }
        if ((e[1] === 1 ? v[i - 1] > 0 && v[i] <= 0 : v[i - 1] < 0 && v[i] >= 0) && Math.abs(i - e[0]) < bestD) { bestD = Math.abs(i - e[0]); bestI = i; }
      }
      e[0] = bestI >= 0 ? bestI : minI;
    });
    const ph = [];
    for (let k = 1; k < ext.length; k++) if (ext[k - 1][1] !== ext[k][1]) ph.push({ i0: ext[k - 1][0], i1: ext[k][0], up: ext[k - 1][1] === -1, amp: Math.abs(p[ext[k][0]] - p[ext[k - 1][0]]) });
    if (!ph.length) return { ok: false, why: 'No full repetitions were found. Do at least three reps through your full range.' };
    const medAmp = median(ph.map((x) => x.amp)), good = ph.filter((x) => x.amp >= 0.45 * medAmp);
    // one phase: integrate the acceleration with zero speed at both ends (the turning points), then trim the still part
    function phase(i0, i1) {
      const L = i1 - i0; if (L < 5) return null;
      // still stretches at either end are held at zero speed; the moving part between them is integrated
      let s0 = 0, s1 = L;
      if (quiet(i0)) { while (s0 < L && quiet(i0 + s0 + 1)) s0++; if (s0 + 1 < minRun / 2) s0 = 0; }
      if (quiet(i1)) { while (s1 > s0 && quiet(i0 + s1 - 1)) s1--; if (L - s1 + 1 < minRun / 2) s1 = L; }
      if (s1 - s0 < 5) { s0 = 0; s1 = L; }
      const vel = new Float64Array(L + 1), M = s1 - s0; let s = 0;
      for (let i = s0 + 1; i <= s1; i++) { s += ((a[i0 + i - 1] + a[i0 + i]) / 2) * dt; vel[i] = s; }
      const end = vel[s1]; for (let i = s0; i <= s1; i++) vel[i] -= (end * (i - s0)) / M;
      const sg = Math.sign(mean(vel)) || 1; for (let i = 0; i <= L; i++) vel[i] *= sg;
      let disp = 0, pk = 0; for (let i = 0; i <= L; i++) { disp += vel[i] * dt; if (vel[i] > pk) pk = vel[i]; }
      if (!(pk > 0) || !(disp > 0)) return null;
      let first = 0, last = L; while (first < L && vel[first] < 0.05 * pk) first++; while (last > first && vel[last] < 0.05 * pk) last--;
      const T = Math.max(dt, (last - first) * dt), sm = lpfb(vel, 5, fs);
      const mxs = []; for (let i = Math.max(1, first); i < Math.min(L, last + 1); i++) if (sm[i] > sm[i - 1] && sm[i] >= sm[i + 1] && sm[i] > 0.4 * pk) mxs.push(i);
      // a second speed peak after a clear dip (at least 15% of the smaller peak and 8% of the top speed) = slowed mid-way
      let peaks = mxs.length ? 1 : 0, prev = mxs[0];
      for (let k = 1; k < mxs.length; k++) { let lo = Infinity; for (let i = prev; i <= mxs[k]; i++) lo = Math.min(lo, sm[i]); const small = Math.min(sm[prev], sm[mxs[k]]); if (small - lo >= Math.max(0.15 * small, 0.08 * pk)) { peaks++; prev = mxs[k]; } else if (sm[mxs[k]] > sm[prev]) prev = mxs[k]; }
      let dj = 0; for (let i = first + 1; i < last; i++) { const j = (sm[i + 1] - 2 * sm[i] + sm[i - 1]) / (dt * dt); dj += j * j * dt; }
      const ldlj = dj > 0 ? -Math.log((T ** 3 / (pk * pk)) * dj) : null;
      return { T, mcv: disp / T, pv: pk, rom: disp, peaks, ldlj, t: (i0 + first) * dt };
    }
    let workUp = true;
    if (!vertical) { const d = (up) => median(good.filter((x) => x.up === up).map((x) => x.i1 - x.i0)); const du = d(true), dd = d(false); workUp = !(dd < du); }
    const work = good.filter((x) => x.up === workUp), back = good.filter((x) => x.up !== workUp);
    const reps = work.map((w) => {
      const P = phase(w.i0, w.i1); if (!P || P.rom < 0.03) return null;
      const b = back.find((x) => x.i1 === w.i0) || back.find((x) => x.i0 === w.i1), Q = b ? phase(b.i0, b.i1) : null;
      return { mcv: P.mcv, pv: P.pv, rom: P.rom, con: P.T, ecc: Q ? Q.T : null, peaks: P.peaks, ldlj: P.ldlj, t: P.t };
    }).filter(Boolean);
    if (!reps.length) return { ok: false, why: 'No full repetitions were found. Do at least three reps through your full range.' };
    const mcvs = reps.map((r) => r.mcv), best = Math.max(...mcvs.slice(0, 3)), lastV = mcvs[mcvs.length - 1];
    const gaps = reps.slice(1).map((r, k) => r.t - reps[k].t), per = gaps.length ? median(gaps) : null;
    const rom = median(reps.map((r) => r.rom)), fam = guess({ vertical, peakG: peakA / G0, per, perCv: cvPct(gaps), gyro, rom });
    const eccs = reps.map((r) => r.ecc).filter((x) => x != null);
    return {
      ok: true, src, dur, n: reps.length, vertical, vShare, reps, mcv: mean(mcvs), best, last: lastV, rom,
      vloss: reps.length >= 3 ? clamp(((best - lastV) / best) * 100, 0, 100) : null,
      romCv: cvPct(reps.map((r) => r.rom)), conCv: cvPct(reps.map((r) => r.con)), con: median(reps.map((r) => r.con)), ecc: eccs.length ? median(eccs) : null,
      hitches: reps.filter((r) => r.peaks >= 2).length, per, gyro, fam
    };
  }
  function setRecord(A, name, d, src) {
    return {
      id: uid(), d, at: new Date().toISOString(), name: (name || '').slice(0, 60) || A.fam[1], src, n: A.n, mcv: r2(A.mcv), best: r2(A.best), vloss: A.vloss == null ? null : Math.round(A.vloss),
      rom: r2(A.rom), con: r2(A.con), ecc: r2(A.ecc), romCv: A.romCv == null ? null : Math.round(A.romCv), hitches: A.hitches, vertical: A.vertical, fam: A.fam[1],
      reps: A.reps.map((r) => [r2(r.mcv), r2(r.rom), r2(r.con), r2(r.ecc), r.peaks])
    };
  }
  // a demo set: eight squats with speed falling from 0.66 to 0.47 m/s and a sticking point on the last two reps
  function demoSamples(seed = 3) {
    const r = rng(seed), fs = 60, dt = 1 / fs, ROM = 0.55, pos = [0];
    const still = (sec) => { for (let i = 0; i < sec * fs; i++) pos.push(pos[pos.length - 1]); };
    still(1.5);
    [0.66, 0.65, 0.63, 0.6, 0.57, 0.54, 0.5, 0.47].forEach((m, k) => {
      const top = pos[pos.length - 1], Ne = Math.round(1.5 * fs);
      for (let i = 1; i <= Ne; i++) pos.push(top - (ROM * (1 - Math.cos((Math.PI * i) / Ne))) / 2);
      still(0.25);
      const N = Math.round((ROM / m) * fs), prof = [];
      for (let i = 0; i <= N; i++) { const u = i / N; prof.push(Math.sin(Math.PI * u) * (k >= 6 ? 1 - 0.55 * Math.exp(-(((u - 0.5) / 0.09) ** 2)) : 1)); }
      let tot = 0; for (let i = 1; i <= N; i++) tot += (prof[i - 1] + prof[i]) / 2;
      const base = pos[pos.length - 1]; let acc = 0;
      for (let i = 1; i <= N; i++) { acc += (prof[i - 1] + prof[i]) / 2; pos.push(base + (ROM * acc) / tot); }
      still(0.6);
    });
    still(1.5);
    const n = pos.length, U = [0.12, 0.31, 0.94], un = Math.hypot(...U), u = U.map((x) => x / un), out = [];
    for (let i = 0; i < n; i++) {
      const acc = (pos[Math.min(n - 1, i + 1)] - 2 * pos[i] + pos[Math.max(0, i - 1)]) / (dt * dt), lin = u.map((q) => q * acc + gauss(r) * 0.06);
      out.push({ t: (i * 1000) / fs, ax: u[0] * G0 + lin[0], ay: u[1] * G0 + lin[1], az: u[2] * G0 + lin[2], lx: lin[0], ly: lin[1], lz: lin[2], gx: gauss(r) * 3, gy: gauss(r) * 3, gz: gauss(r) * 3 });
    }
    return out;
  }

  /* ── the nervous system today: signs against your own baseline ── */
  function readiness(s) {
    const today = dayKey(), F = s.fn && Array.isArray(s.fn.tests) ? s.fn.tests : [], vt = s.vitals || {}, N = ensure(s), out = [];
    const ago = (d) => (d ? daysBetween(d, today) : 99);
    const judge = (row, ch, warnPct, lowPct) => Object.assign(row, { chg: ch, lv: ch >= -warnPct ? 1 : ch >= -lowPct ? 0.5 : 0, st: ch >= -warnPct ? 'good' : 'warn', label: ch >= -warnPct ? (ch > warnPct ? 'Better than usual' : 'Near your usual') : ch >= -lowPct ? 'A little below your usual' : 'Well below your usual' });
    function fromList(key, name, unit, go, how, L, higher, warnPct, lowPct) {
      const row = { k: key, name, unit, go, how };
      if (!L.length) return Object.assign(row, { miss: true });
      const last = L[L.length - 1], prev = L.slice(0, -1).slice(-10).map((x) => x.v), base = prev.length >= 2 ? median(prev) : null;
      Object.assign(row, { v: last.v, d: last.d, base });
      if (ago(last.d) > 1) return Object.assign(row, { st: 'muted', label: 'Not today', old: true });
      if (base == null || !base) return Object.assign(row, { st: 'muted', label: 'Baseline still building' });
      return judge(row, ((higher ? last.v - base : base - last.v) / base) * 100, warnPct, lowPct);
    }
    const tests = (t) => F.filter((x) => x && x.t === t && num(x.v) != null && x.d).map((x) => ({ v: +x.v, d: x.d })).sort((a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : 0));
    out.push(fromList('tap', 'Finger tapping speed', 'taps / 10 s', 'function', 'The 10-second tapping test in Human function', tests('tap'), true, 5, 10));
    out.push(fromList('rt', 'Reaction time', 'ms', 'function', 'The reaction test in Human function', tests('rt'), false, 5, 10));
    const jumps = ((s.motion && s.motion.log) || []).filter((l) => l && l.test === 'cmj' && l.src !== 'demo' && l.data && l.data.best && num(l.data.best.h)).map((l) => ({ v: l.data.best.h * 100, d: l.d })).sort((a, b) => (a.d < b.d ? -1 : 1));
    out.push(fromList('jump', 'Jump height', 'cm', 'motion', 'A countermovement jump in Motion lab', jumps, true, 5, 10));
    const sets = N.sets.filter((x) => x.src !== 'demo' && num(x.best)), lastSet = sets[sets.length - 1];
    if (lastSet) {
      const same = sets.filter((x) => x.name === lastSet.name).map((x) => ({ v: +x.best, d: x.d }));
      const row = fromList('bar', `Bar speed, ${lastSet.name}`, 'm/s', null, 'Capture a set on this page, at a load you have used before', same, true, 6, 12);
      row.v = r2(row.v); if (row.base) row.base = r2(row.base); out.push(row);
    } else out.push({ k: 'bar', name: 'Bar speed', unit: 'm/s', go: null, how: 'Capture a set on this page, at a load you have used before', miss: true });
    const hrv = num(vt.hrv), hb = num(vt.hrvBase);
    if (hrv) { const row = { k: 'hrv', name: 'Heart rate variability', unit: 'ms', go: 'wearables', v: hrv, base: hb, d: today }; out.push(hb ? judge(row, ((hrv - hb) / hb) * 100, 5, 15) : Object.assign(row, { st: 'muted', label: 'Baseline still building' })); }
    else out.push({ k: 'hrv', name: 'Heart rate variability', unit: 'ms', go: 'wearables', how: 'A ring, strap or watch', miss: true });
    const sl = num(vt.sleepH);
    if (sl) out.push({ k: 'sleep', name: 'Sleep last night', unit: 'h', go: 'sleep', v: sl, d: today, lv: sl >= 7 ? 1 : sl >= 6 ? 0.5 : 0, st: sl >= 7 ? 'good' : 'warn', label: sl >= 7 ? '7 hours or more' : sl >= 6 ? 'Under 7 hours' : 'Under 6 hours' });
    else out.push({ k: 'sleep', name: 'Sleep last night', unit: 'h', go: 'sleep', how: 'A wearable, or log it on the Sleep page', miss: true });
    const m = out.filter((x) => x.lv != null), score = m.length ? mean(m.map((x) => x.lv)) : null;
    const state = score == null ? null : score >= 0.8 ? 'go' : score >= 0.55 ? 'steady' : 'rest';
    return { rows: out, n: m.length, score, state };
  }
  const STATE = {
    go: ['good', 'Ready to learn and go fast', ['A good day for new or hard skills and for fast, explosive work: your nervous system looks fresh.', 'Move every rep with full intent, as fast as you can, and end the set when bar speed has dropped 10 to 20%.', 'Do skill practice first in the session, before tiring conditioning work.']],
    steady: ['warn', 'Practise, don’t max', ['Practise technique at moderate loads; leave maximal attempts and brand-new complex skills for a fresher day.', 'End sets at about 10% speed loss.', 'Keep sessions short: practice done while tired is learned less well, and the effect lasts.']],
    rest: ['warn', 'Recover and keep it light', ['Easy aerobic work, mobility or a walk; no maximal or high-skill work today.', 'Mental rehearsal (imagining the movement in detail, at its real speed) keeps a skill going without load.', 'Sleep 7 to 9 hours tonight: the brain stores much of the day’s practice during sleep.']]
  };
  function liftPhases(s) {
    const H = (s.training && s.training.hist) || {}, today = dayKey(), out = [];
    Object.entries(H).forEach(([name, arr]) => {
      const L = (Array.isArray(arr) ? arr : []).filter((h) => h && h.d).sort((a, b) => (a.d < b.d ? -1 : 1)); if (!L.length) return;
      const first = num(L[0].best), last = num(L[L.length - 1].best);
      out.push({ name, wk: Math.max(0, daysBetween(L[0].d, today) / 7), n: L.length, gain: first && last && L.length > 1 ? ((last - first) / first) * 100 : null });
    });
    return out.sort((a, b) => b.n - a.n).slice(0, 6);
  }
  const phaseOf = (wk) => (wk < 4 ? ['Mostly your nervous system', 'Coordination, recruiting more motor units and firing them faster.'] : wk < 8 ? ['Nervous system and muscle', 'Nerve gains level off as muscle growth starts to count.'] : ['Muscle growth adds more', 'Most new strength now comes from bigger muscle fibres; skill still matters on new variations.']);

  /* ── learning a movement skill ── */
  const STAGES = {
    new: ['muted', 'Not started', 'Log your first practice session.'],
    cognitive: ['warn', 'Working it out', 'You think about each step; errors are big and so are the gains.'],
    associative: ['muted', 'Refining', 'Fewer errors, the movement is linking up; fine-tuning now.'],
    autonomous: ['good', 'Automatic', 'Steady even while you talk or count; gains are small now.']
  };
  function stage(sk) {
    const S = (sk && sk.sessions) || []; if (!S.length) return 'new';
    const lv = mean(S.slice(-3).map((x) => +x.score || 0)), dual = !!S[S.length - 1].dual;
    return lv >= 85 && dual ? 'autonomous' : lv >= 60 || (S.length >= 6 && lv >= 50) ? 'associative' : 'cognitive';
  }
  // exponential law of practice: score = A − (A − s0)·e^(−n/τ), fitted by a grid over A and τ (s0 solved exactly)
  function fitCurve(sk) {
    const y = ((sk && sk.sessions) || []).map((x) => num(x.score)).filter((x) => x != null); if (y.length < 4) return null;
    let best = null; const top = Math.max(...y);
    for (let A = Math.ceil(top); A <= 100; A++) for (let k = 0; k < 40; k++) {
      const tau = 0.5 * Math.pow(60, k / 39), e = y.map((_, n) => Math.exp(-n / tau));
      let num1 = 0, den = 0; y.forEach((v, n) => { num1 += e[n] * (v - A * (1 - e[n])); den += e[n] * e[n]; });
      const s0 = den ? num1 / den : y[0]; let sse = 0; y.forEach((v, n) => { const f = A - (A - s0) * e[n]; sse += (v - f) ** 2; });
      if (!best || sse < best.sse) best = { A, tau, s0, sse };
    }
    const nNear = best.tau * Math.log(20), left = Math.max(0, Math.ceil(nNear - (y.length - 1)));
    return { ...best, rmse: Math.sqrt(best.sse / y.length), left, f: (n) => best.A - (best.A - best.s0) * Math.exp(-n / best.tau) };
  }
  function retention(sk) {
    const S = (sk && sk.sessions) || [], out = [];
    S.forEach((x, i) => { if (x.ret && i > 0 && num(x.score) != null && num(S[i - 1].score) != null) out.push({ d: x.d, gap: daysBetween(S[i - 1].d, x.d), diff: x.score - S[i - 1].score }); });
    return out;
  }
  function plan(st, rd) {
    const tired = rd && rd.state === 'rest', mid = rd && rd.state === 'steady', L = [];
    if (tired) L.push(['Today', 'Your signs say recover. Keep it to 10 easy minutes or mental rehearsal only: practice under fatigue is learned less well, and the effect lasts.']);
    else if (mid) L.push(['Today', 'A moderate day: a short, focused session at a level you can mostly succeed at.']);
    if (st === 'cognitive' || st === 'new') L.push(
      ['Practice order', 'Blocked: repeat one version of the movement until it starts to feel familiar, then add small variations.'],
      ['Feedback', 'Get feedback (a coach, video or Myo’s capture) on about half your attempts, not every one, and fade it as you improve: too much feedback becomes a crutch.'],
      ['Focus', 'Think about the effect of the movement, not your body: “push the floor away”, “drive the bar to the ceiling”, not “straighten your knees”.'],
      ['Session', 'Short and frequent: 15 to 30 minutes, 3 or 4 days a week, with rests between sets so each attempt is your best.']);
    else if (st === 'associative') L.push(
      ['Practice order', 'Mix it up: switch between variations (loads, speeds, targets) instead of repeating one. It feels harder today and sticks better later.'],
      ['Feedback', 'A summary every 5 attempts, or only when an error is outside your tolerance (for example, more than 10% off).'],
      ['Challenge', 'Aim for about 70 to 80% success: hard enough to make errors, easy enough to learn from them.'],
      ['Check', 'Start one session a week with a retention check: your first few tries, no warm-up, a day or more after the last session.']);
    else L.push(
      ['Practice order', 'Random and game-like: unpredictable order, real speed, real pressure.'],
      ['Feedback', 'Let yourself choose when you want feedback; check video now and then for drift.'],
      ['Push', 'Add a second task (talking, counting, reacting to a signal) or time pressure to make the skill robust.'],
      ['Keep', 'One or two short sessions a week keep an automatic skill; more practice now goes into speed and power.']);
    L.push(['Sleep', 'Sleep 7 to 9 hours the night after practice: the brain stores much of a new movement during sleep.'],
      ['Interference', 'Don’t practise a conflicting version of the same movement straight after (for example a new and an old technique): give it about 6 hours.'],
      ['Fatigue', 'Practise skills before hard conditioning, not after.']);
    return L;
  }

  /* ── adaptation model ── */
  const PRESETS = {
    overnight: ['A night off', 'Practise 120 tries, sleep on it, then practise again the next day.'],
    savings: ['Learn, unlearn, relearn', 'Learn, practise the opposite until it seems gone, then learn again.'],
    recovery: ['Hidden, not erased', 'Learn, practise the opposite until performance is back to zero, then keep moving with no feedback.'],
    interfere: ['Two conflicting versions', 'Learn version A, then straight away the opposite version B, then test A the next day.']
  };
  function schedule(k) {
    if (k === 'overnight') return [{ k: 'p', n: 120, f: 1 }, { k: 'b', days: 1 }, { k: 'p', n: 60, f: 1 }];
    if (k === 'savings') return [{ k: 'p', n: 150, f: 1 }, { k: 'p', n: 15, f: -1 }, { k: 'p', n: 100, f: 1 }];
    if (k === 'recovery') return [{ k: 'p', n: 150, f: 1 }, { k: 'p', n: 80, f: -1, stopAt: 0 }, { k: 'c', n: 60 }];
    if (k === 'interfere') return [{ k: 'p', n: 120, f: 1 }, { k: 'p', n: 120, f: -1 }, { k: 'b', days: 1 }, { k: 'p', n: 30, f: 1 }];
    return [];
  }
  // x = fast + slow; each try, both learn from the error (target − x) and keep a share of what they had.
  // 'c' tries give no error to learn from (no feedback), so both processes only fade.
  function twoState(sched, P) {
    let xf = 0, xs = 0, blk = 0; const pts = [];
    for (const b of sched) {
      if (b.k === 'b') { xf = 0; xs *= Math.pow(P.rd, b.days); pts.push({ gap: b.days, xf, xs, x: xf + xs }); continue; }
      for (let i = 0; i < b.n; i++) {
        const x = xf + xs; if (b.stopAt != null && i > 0 && (b.f < 0 ? x <= b.stopAt : x >= b.stopAt)) break;
        const e = b.k === 'c' ? 0 : b.f - x;
        pts.push({ xf, xs, x, f: b.k === 'c' ? null : b.f, blk }); xf = P.af * xf + P.bf * e; xs = P.as * xs + P.bs * e;
      }
      blk++;
    }
    return pts;
  }
  function keptAfter(pts) {   // share of the best total adaptation still there on the first try after the last break
    const iGap = pts.map((p) => !!p.gap).lastIndexOf(true); if (iGap < 1) return null;
    const peak = Math.max(...pts.slice(0, iGap).filter((p) => !p.gap).map((p) => p.x)), after = pts[iGap + 1];
    return peak > 0 && after ? (after.x / peak) * 100 : null;
  }
  function triesTo(pts, blk, frac) { const B = pts.filter((p) => p.blk === blk && !p.gap); const i = B.findIndex((p) => p.x >= frac * (B[0].f || 1)); return i < 0 ? null : i; }
  // one-rate fit to your own practice: next = (score + β·(100 − score))·ρ^days
  function fitOneRate(sk) {
    const S = ((sk && sk.sessions) || []).filter((x) => num(x.score) != null); if (S.length < 4) return null;
    let best = null;
    for (let bi = 0; bi <= 40; bi++) for (let ri = 0; ri <= 25; ri++) {
      const beta = 0.01 + (0.6 * bi) / 40, rho = 0.95 + (0.05 * ri) / 25; let x = +S[0].score, sse = 0;
      for (let k = 1; k < S.length; k++) { x = (x + beta * (100 - x)) * Math.pow(rho, Math.max(0, daysBetween(S[k - 1].d, S[k].d))); sse += (S[k].score - x) ** 2; }
      if (!best || sse < best.sse) best = { beta, rho, sse };
    }
    const last = +S[S.length - 1].score, ahead = (gap) => { let x = last; const o = []; for (let k = 0; k < 4; k++) { x = (x + best.beta * (100 - x)) * Math.pow(best.rho, gap); o.push(x); } return o; };
    return { ...best, rmse: Math.sqrt(best.sse / (S.length - 1)), n: S.length, last, daily: ahead(1), every3: ahead(3), weekly: ahead(7) };
  }

  /* ── muscle (EMG) and force files ── */
  function biquad(type, fc, fs, Q = Math.SQRT1_2) {
    const w = (2 * Math.PI * fc) / fs, c = Math.cos(w), sn = Math.sin(w), al = sn / (2 * Q), a0 = 1 + al;
    let b = type === 'lp' ? [(1 - c) / 2, 1 - c, (1 - c) / 2] : type === 'hp' ? [(1 + c) / 2, -(1 + c), (1 + c) / 2] : [al, 0, -al];
    return [b[0] / a0, b[1] / a0, b[2] / a0, (-2 * c) / a0, (1 - al) / a0];
  }
  function filt(x, k) { const [b0, b1, b2, a1, a2] = k, y = new Float64Array(x.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let i = 0; i < x.length; i++) { const v = x[i], o = b0 * v + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = v; y2 = y1; y1 = o; y[i] = o; } return y; }
  const filtfilt = (x, k) => filt(filt(x, k).reverse(), k).reverse();
  function movRms(x, w) { const n = x.length, c = new Float64Array(n + 1), y = new Float64Array(n), h = w >> 1; for (let i = 0; i < n; i++) c[i + 1] = c[i] + x[i] * x[i]; for (let i = 0; i < n; i++) { const a = Math.max(0, i - h), b = Math.min(n, i + h + 1); y[i] = Math.sqrt((c[b] - c[a]) / (b - a)); } return y; }
  function power(re) {   // radix-2 FFT → power spectrum (first half)
    const n = re.length, r = Float64Array.from(re), im = new Float64Array(n);
    for (let i = 1, j = 0; i < n; i++) { let bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { const t = r[i]; r[i] = r[j]; r[j] = t; } }
    for (let len = 2; len <= n; len <<= 1) {
      const ang = (-2 * Math.PI) / len, wr = Math.cos(ang), wi = Math.sin(ang), h = len >> 1;
      for (let i = 0; i < n; i += len) { let cr = 1, ci = 0; for (let k = 0; k < h; k++) { const p = i + k, q = p + h, vr = r[q] * cr - im[q] * ci, vi = r[q] * ci + im[q] * cr; r[q] = r[p] - vr; im[q] = im[p] - vi; r[p] += vr; im[p] += vi; const nc = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = nc; } }
    }
    const P = new Float64Array(n >> 1); for (let i = 0; i < P.length; i++) P[i] = r[i] * r[i] + im[i] * im[i]; return P;
  }
  function parseTable(text) {
    const lines = String(text || '').split(/\r?\n/).filter((l) => l.trim() && !/^\s*[#;%]/.test(l));
    if (lines.length < 3) return { ok: false, why: 'The file has fewer than 3 rows of data.' };
    // separator: the first that splits the header and the first data rows into the same number (2 or more) of fields;
    // semicolons go before commas so files with decimal commas ("1,25;3,50") read correctly
    const probe = lines.slice(1, 6), cnt = (l, c) => (c === ' ' ? l.trim().split(/\s+/) : l.split(c)).length;
    const fits = (c, rows) => { const k = cnt(rows[0], c); return k > 1 && rows.every((l) => cnt(l, c) === k); };
    const cands = ['\t', ';', ',', ' '], sep = cands.find((c) => fits(c, [lines[0], ...probe])) || cands.find((c) => fits(c, probe)) || ',';
    const split = (l) => (sep === ' ' ? l.trim().split(/\s+/) : l.split(sep)).map((x) => x.trim().replace(/^"|"$/g, ''));
    const toNum = (x) => { const v = parseFloat(sep === ';' || sep === '\t' ? x.replace(',', '.') : x); return Number.isFinite(v) ? v : NaN; };
    const first = split(lines[0]), header = first.some((x) => x !== '' && Number.isNaN(toNum(x))), w = cnt(probe[0], sep);
    const body = header ? lines.slice(1) : lines, names = header && first.length === w ? first.map((x, i) => x || `Column ${i + 1}`) : Array.from({ length: w }, (_, i) => `Column ${i + 1}`);
    if (body.length * w > 4e6) return { ok: false, why: 'The file is too large (over 4 million values). Export a shorter section.' };
    const cols = names.map(() => new Float64Array(body.length)); let rows = 0;
    body.forEach((l) => { const c = split(l); if (c.length < w) return; for (let j = 0; j < w; j++) cols[j][rows] = toNum(c[j]); rows++; });
    return { ok: true, names, cols: cols.map((c) => c.slice(0, rows)), rows };
  }
  function inspect(T, fsGiven) {
    let tcol = -1, fs = num(fsGiven);
    const c0 = T.cols[0], d = []; for (let i = 1; i < Math.min(c0.length, 2000); i++) d.push(c0[i] - c0[i - 1]);
    const md = median(d), steady = d.length > 5 && md > 0 && d.every((x) => Math.abs(x - md) <= md * 0.05 + 1e-9);
    if (/time|^t$|^sec|^ms|frame/i.test(T.names[0]) || steady) {
      tcol = 0;
      if (!fs && md > 0) { fs = 1 / md; if (/\bms\b|millisec|\(ms\)/i.test(T.names[0]) || fs < 20) fs *= 1000; fs = Math.round(fs * 100) / 100; if (/frame/i.test(T.names[0])) fs = null; }
    }
    const ch = T.names.map((name, i) => {
      if (i === tcol) return null;
      const x = T.cols[i], fin = Array.from(x.slice(0, 5000)).filter(Number.isFinite); if (!fin.length) return null;
      const m = mean(fin), mn = Math.min(...fin);
      const kind = /force|fz|grf|newton|\(n\)|load|kgf/i.test(name) ? 'force' : /emg|muscle|rms|µv|uv|mv/i.test(name) ? 'emg' : mn >= 0 && m > 150 ? 'force' : 'emg';
      return { i, name, kind };
    }).filter(Boolean);
    return { tcol, fs, ch };
  }
  function emgAnalyse(raw, fs, name) {
    const x0 = Float64Array.from(raw, (v) => (Number.isFinite(v) ? v : 0)), n = x0.length;
    if (n < fs) return { ok: false, name, why: 'Shorter than one second.' };
    const fin = Array.from(x0), mn = Math.min(...fin);
    let ac = 0, a0 = 0; const m0 = mean(fin); for (let i = 1; i < n; i++) { ac += (x0[i] - m0) * (x0[i - 1] - m0); a0 += (x0[i] - m0) ** 2; }
    const envOnly = mn >= 0 && a0 > 0 && ac / a0 > 0.95;
    let env, filtered = null;
    if (envOnly) env = lpfb(x0, 6, fs);
    else {
      let y = x0.map((v) => v - m0);
      if (fs >= 500) { y = filtfilt(y, biquad('hp', 20, fs)); y = filtfilt(y, biquad('lp', Math.min(450, fs * 0.45), fs)); }
      else if (fs >= 100) y = filtfilt(y, biquad('hp', 10, fs));
      filtered = y; env = movRms(y, Math.max(3, Math.round(0.1 * fs)));
    }
    const peak = Math.max(...env), win = Math.max(4, Math.round(0.5 * fs));
    let bI = 0, bM = Infinity; for (let i = 0; i + win <= n; i += Math.max(1, win >> 2)) { let s = 0; for (let j = i; j < i + win; j++) s += env[j]; if (s / win < bM) { bM = s / win; bI = i; } }
    // onset: 3 standard deviations above the quietest half-second, and at least a tenth of the way from there to the peak
    const base = Array.from(env.slice(bI, bI + win)), bMean = mean(base), thr = bMean + Math.max(3 * sdev(base), 0.1 * (peak - bMean));
    const bursts = []; let st = -1;
    for (let i = 0; i <= n; i++) { const on = i < n && env[i] > thr; if (on && st < 0) st = i; else if (!on && st >= 0) { if (i - st >= 0.03 * fs) bursts.push([st, i]); st = -1; } }
    const merged = []; bursts.forEach((b) => { const L = merged[merged.length - 1]; if (L && b[0] - L[1] < 0.1 * fs) L[1] = b[1]; else merged.push([...b]); });
    const B = merged.filter((b) => b[1] - b[0] >= 0.1 * fs);
    const activeMean = B.length ? mean(B.map((b) => mean(Array.from(env.slice(b[0], b[1]))))) : mean(Array.from(env));
    const mdf = [];
    if (filtered && fs >= 500) {
      let N = 256; while (N * 2 <= 0.5 * fs) N *= 2;
      // median frequency of each burst: Hann windows, half-overlapped across the burst, power averaged (Welch)
      const hann = Float64Array.from({ length: N }, (_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (N - 1))), df = fs / N, lo = Math.ceil(20 / df), hi = Math.min(N / 2 - 1, Math.floor(Math.min(450, fs / 2) / df));
      B.filter((b) => b[1] - b[0] >= N).forEach((b) => {
        const P = new Float64Array(N >> 1); let segs = 0;
        for (let s0 = b[0]; s0 + N <= b[1]; s0 += N >> 1) { const Q = power(Float64Array.from({ length: N }, (_, i) => filtered[s0 + i] * hann[i])); for (let k = 0; k < P.length; k++) P[k] += Q[k]; segs++; }
        let tot = 0; for (let k = lo; k <= hi; k++) tot += P[k]; if (!tot) return;
        let c = 0, k = lo; for (; k <= hi; k++) { c += P[k]; if (c >= tot / 2) break; }
        mdf.push({ t: (b[0] + b[1]) / 2 / fs, f: k * df, segs });
      });
    }
    let slope = null, change = null;
    if (mdf.length >= 3) {
      const tx = mdf.map((q) => q.t / 60), fy = mdf.map((q) => q.f), mt = mean(tx), mf = mean(fy); let sxy = 0, sxx = 0;
      tx.forEach((t, i) => { sxy += (t - mt) * (fy[i] - mf); sxx += (t - mt) ** 2; });
      slope = sxx ? sxy / sxx : 0; const fA = mf + slope * (tx[0] - mt), fB = mf + slope * (tx[tx.length - 1] - mt); change = fA ? ((fB - fA) / fA) * 100 : null;
    }
    const pts = 480, step = Math.max(1, Math.floor(n / pts)), trace = []; for (let i = 0; i < n; i += step) { let m = 0; for (let j = i; j < Math.min(n, i + step); j++) m = Math.max(m, env[j]); trace.push(peak ? (m / peak) * 100 : 0); }
    return { ok: true, kind: 'emg', name, fs, dur: n / fs, envOnly, peak, activeMean, activePct: peak ? (activeMean / peak) * 100 : null, onset: B.length ? B[0][0] / fs : null, bursts: B.map((b) => [b[0] / fs, b[1] / fs]), mdf, slope, change, trace, env, n };
  }
  function coContraction(A, B) {   // Falconer and Winter: 2 × shared area ÷ total area, on envelopes scaled to their own peak
    const n = Math.min(A.env.length, B.env.length); let sh = 0, tot = 0;
    for (let i = 0; i < n; i++) { const a = A.env[i] / A.peak, b = B.env[i] / B.peak; sh += Math.min(a, b); tot += a + b; }
    return tot ? (2 * sh * 100) / tot : null;
  }
  const sideKey = (name) => {
    const s = String(name).replace(/\([^)]*\)|\[[^\]]*\]/g, ' '), m = s.match(/(^|[\s_\-])(left|right|l|r)([\s_\-]|$)/i); if (!m) return null;
    const k = s.replace(m[0], ' ').replace(/[\s_\-]+/g, ' ').trim();   // keeps acronyms such as EMG as written
    return k ? [k.charAt(0).toUpperCase() + k.slice(1), /^l/i.test(m[2]) ? 'L' : 'R'] : null;
  };
  function cmjForce(raw, fs, unit) {
    let F = Float64Array.from(raw, (v) => (Number.isFinite(v) ? v : 0)); if (unit === 'kg') F = F.map((v) => v * G0);
    if (fs >= 200) F = filtfilt(F, biquad('lp', 50, fs));
    const n = F.length; if (n < 2 * fs) return { ok: false, why: 'The force recording is shorter than 2 seconds.' };
    const q = Math.round(fs), lim = Math.min(n - q, Math.round(3 * fs)); let s0 = 0, sBest = Infinity;
    for (let i = 0; i <= lim; i += Math.max(1, q >> 3)) { const w = Array.from(F.slice(i, i + q)), sdv = sdev(w); if (mean(w) > 200 && sdv < sBest) { sBest = sdv; s0 = i; } }
    if (!Number.isFinite(sBest)) return { ok: false, why: 'No standing body weight was found (at least 200 N in the first seconds). If the file is in kilograms, choose kilograms.' };
    const W = Array.from(F.slice(s0, s0 + q)), BW = mean(W), sq = Math.max(2, sdev(W)), m = BW / G0, dt = 1 / fs, fl = Math.max(20, 0.05 * BW);
    let on = -1; const need = Math.max(2, Math.round(0.02 * fs));
    for (let i = s0 + q, run = 0; i < n; i++) { run = Math.abs(F[i] - BW) > Math.max(5 * sq, 10) ? run + 1 : 0; if (run >= need) { on = Math.max(0, i - need + 1 - Math.round(0.03 * fs)); break; } }
    if (on < 0) return { ok: false, why: 'No movement was found after standing still.' };
    let to = -1; for (let i = on, run = 0; i < n; i++) { run = F[i] < fl ? run + 1 : 0; if (run >= Math.round(0.06 * fs)) { to = i - run + 1; break; } }
    if (to < 0) return { ok: false, why: 'No take-off was found: the file needs standing still, a jump and the landing.' };
    let land = -1; for (let i = to; i < n; i++) if (F[i] > fl) { land = i; break; }
    let v = 0, z = 0, zMin = 0, pkF = 0, pkP = 0, rfd = 0; const vs = [0], w20 = Math.max(1, Math.round(0.02 * fs));
    for (let i = on + 1; i <= to; i++) { v += (((F[i - 1] + F[i]) / 2 - BW) / m) * dt; z += v * dt; zMin = Math.min(zMin, z); vs.push(v); pkF = Math.max(pkF, F[i]); pkP = Math.max(pkP, F[i] * v); if (i - w20 >= on) rfd = Math.max(rfd, (F[i] - F[i - w20]) / (w20 * dt)); }
    if (!(v > 0.3)) return { ok: false, why: 'The take-off speed came out too low: check the units and that the file starts with standing still.' };
    const hImp = (v * v) / (2 * G0), ft = land > to ? (land - to) / fs : null, hFt = ft ? (G0 * ft * ft) / 8 : null, ttt = (to - on) / fs;
    let landPk = 0; if (land > 0) for (let i = land; i < Math.min(n, land + Math.round(0.5 * fs)); i++) landPk = Math.max(landPk, F[i]);
    const pts = 480, step = Math.max(1, Math.floor(n / pts)), trace = []; for (let i = 0; i < n; i += step) trace.push(F[i] / BW);
    return { ok: true, kind: 'force', BW, mass: m, on: on / fs, to: to / fs, land: land > 0 ? land / fs : null, vto: v, hImp, hFt, ft, ttt, mrsi: hImp / ttt, pkF, pkFrel: pkF / BW, pkP: pkP / m, rfd, depth: -zMin, landRel: landPk ? landPk / BW : null, trace, dur: n / fs, step: step / fs };
  }
  function demoEmg() {
    const fs = 1000, T = 18, n = fs * T, r = rng(11), reps = [2.2, 4.8, 7.4, 10.0, 12.6, 15.2];
    // the quadriceps drive each rep (the right side a little less); the hamstrings switch on later and briefly, near the bottom
    const act = (t, amp, lag, wid) => { let a = 0.03; reps.forEach((c) => { const u = (t - c - lag) / wid; if (Math.abs(u) < 2.5) a += amp * Math.exp(-u * u); }); return a; };
    const chan = (amp, lag, wid, f0, f1, seed) => {
      const rr = rng(seed), y = new Float64Array(n); let x1 = 0, x2 = 0, y1 = 0, y2 = 0, k = biquad('bp', f0, fs, 0.8);
      for (let i = 0; i < n; i++) {
        if (i % 100 === 0) k = biquad('bp', f0 + ((f1 - f0) * i) / n, fs, 0.8);
        const v = gauss(rr), o = k[0] * v + k[1] * x1 + k[2] * x2 - k[3] * y1 - k[4] * y2; x2 = x1; x1 = v; y2 = y1; y1 = o;
        y[i] = o * 260 * act(i / fs, amp, lag, wid) + gauss(r) * 3;
      }
      return y;
    };
    const t = Float64Array.from({ length: n }, (_, i) => i / fs);
    return { name: 'Demo: three muscles, six squats (1000 Hz)', T: { names: ['Time (s)', 'Quadriceps left (µV)', 'Quadriceps right (µV)', 'Hamstrings left (µV)'], cols: [t, chan(1.0, 0, 0.55, 125, 92, 21), chan(0.8, 0.02, 0.55, 122, 95, 22), chan(0.4, 0.45, 0.3, 110, 100, 23)], rows: n } };
  }
  function demoForce() {
    // stand, unweight (a smooth dip), then brake and push in one smooth hump that ends at zero force: take-off at 2.6 m/s
    const fs = 1000, m = 80, BW = m * G0, r = rng(5), F = [];
    const quiet = (sec) => { for (let i = 0; i < sec * fs; i++) F.push(BW + gauss(r) * 3); };
    quiet(1.5);
    const Tu = 0.35, A1 = 5, T2 = 0.45, kk = 4, vTo = 2.6, v1 = (-2 * A1 * Tu) / Math.PI, A2 = ((vTo - v1 + (G0 * T2) / (kk + 1)) * Math.PI) / (2 * T2), acc = [];
    for (let i = 1; i <= Tu * fs; i++) acc.push(-A1 * Math.sin((Math.PI * i) / (Tu * fs)));
    for (let i = 1; i <= T2 * fs; i++) { const u = i / (T2 * fs); acc.push(A2 * Math.sin(Math.PI * u) - G0 * u ** kk); }
    acc.forEach((a) => F.push(Math.max(0, m * (G0 + a) + gauss(r) * 3)));
    let vel = 0; acc.forEach((a) => { vel += a / fs; });
    for (let i = 0; i < ((2 * vel) / G0) * fs; i++) F.push(Math.abs(gauss(r)) * 2);
    for (let i = 0; i < 0.6 * fs; i++) { const t = i / fs, tau = 0.04; F.push(BW * (1 + 2.2 * (t / tau) * Math.exp(1 - t / tau)) + BW * 0.15 * Math.exp(-t / 0.15) * Math.sin(t * 25) + gauss(r) * 4); }
    quiet(1.2);
    const t = Float64Array.from({ length: F.length }, (_, i) => i / fs);
    return { name: 'Demo: countermovement jump on a force plate (1000 Hz)', T: { names: ['Time (s)', 'Force (N)'], cols: [t, Float64Array.from(F)], rows: F.length } };
  }
  function runSignals(src) {
    const T = src.T, I = inspect(T, src.fsOverride), kinds = src.kinds || {};
    const ch = I.ch.map((c) => ({ ...c, kind: kinds[c.i] || c.kind }));
    const res = [];
    if (!I.fs) return { ...src, I, ch, res, why: 'Myo couldn’t find a time column. Type the sample rate in hertz.' };
    ch.forEach((c) => { if (c.kind === 'emg') res.push(emgAnalyse(T.cols[c.i], I.fs, c.name)); else if (c.kind === 'force') res.push({ ...cmjForce(T.cols[c.i], I.fs, src.unit || 'N'), name: c.name }); });
    const E = res.filter((x) => x.ok && x.kind === 'emg'), cc = [];
    for (let i = 0; i < Math.min(E.length, 4); i++) for (let j = i + 1; j < Math.min(E.length, 4); j++) cc.push([E[i].name, E[j].name, coContraction(E[i], E[j])]);
    const sides = []; const byK = {}; E.forEach((e) => { const k = sideKey(e.name); if (k) { const g = k[0].toLowerCase(); (byK[g] = byK[g] || { name: k[0] })[k[1]] = e; } });
    Object.values(byK).forEach((o) => { if (o.L && o.R) { const L = o.L.activeMean, R = o.R.activeMean; sides.push([o.name, ((L - R) / Math.max(L, R)) * 100, o.L.name, o.R.name]); } });
    return { ...src, I, ch, res, cc, sides };
  }

  /* ── charts ── */
  function repBars(R, best) {
    const W = 340, H = 160, l = 30, rr = 38, top = 14, bot = 22, mx = Math.max(0.2, ...R.map((x) => x[0] || 0)) * 1.15, slot = (W - l - rr) / R.length, bw = Math.min(26, slot - 4);
    const y = (v) => top + (1 - v / mx) * (H - top - bot), base = H - bot;
    const ref = [[0.9, '−10%'], [0.8, '−20%']].filter(() => best).map(([k, t]) => `<line class="nml-ref" x1="${l}" x2="${W - rr}" y1="${y(best * k).toFixed(1)}" y2="${y(best * k).toFixed(1)}"/><text class="nml-ax" x="${W - rr + 4}" y="${(y(best * k) + 3.5).toFixed(1)}">${t}</text>`).join('');
    const bars = R.map((x, i) => { const v = x[0] || 0, cx = l + slot * i + (slot - bw) / 2, yy = y(v), h = Math.max(1, base - yy), rad = Math.min(4, bw / 2, h);
      return `<g><title>Rep ${i + 1}: ${f2(v)} m/s${x[4] >= 2 ? ', slowed mid-rep' : ''}</title><path class="nml-bar${x[4] >= 2 ? ' nml-bar-hitch' : ''}" d="M${cx.toFixed(1)} ${base} V${(yy + rad).toFixed(1)} Q${cx.toFixed(1)} ${yy.toFixed(1)} ${(cx + rad).toFixed(1)} ${yy.toFixed(1)} H${(cx + bw - rad).toFixed(1)} Q${(cx + bw).toFixed(1)} ${yy.toFixed(1)} ${(cx + bw).toFixed(1)} ${(yy + rad).toFixed(1)} V${base}Z"/><text class="nml-ax" x="${(cx + bw / 2).toFixed(1)}" y="${H - 6}" text-anchor="middle">${i + 1}</text></g>`; }).join('');
    const ends = R.length ? [0, R.length - 1].filter((v, i, a) => a.indexOf(v) === i).map((i) => `<text class="nml-val" x="${(l + slot * i + slot / 2).toFixed(1)}" y="${(y(R[i][0] || 0) - 4).toFixed(1)}" text-anchor="middle">${f2(R[i][0])}</text>`).join('') : '';
    return `<svg class="nml-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Mean speed of each rep, in metres per second, ${R.length} reps"><line class="nml-base" x1="${l}" x2="${W - rr}" y1="${base}" y2="${base}"/><text class="nml-ax" x="2" y="${top + 8}">m/s</text>${ref}${bars}${ends}</svg>`;
  }
  function curveChart(sk, fit) {
    const S = sk.sessions.filter((x) => num(x.score) != null), W = 340, H = 150, l = 28, r = 10, t = 10, b = 22, N = Math.max(S.length, fit ? S.length + fit.left : 0, 2);
    const x = (i) => l + (i / Math.max(1, N - 1)) * (W - l - r), y = (v) => t + (1 - v / 100) * (H - t - b);
    const grid = [0, 50, 100].map((v) => `<line class="nml-grid" x1="${l}" x2="${W - r}" y1="${y(v)}" y2="${y(v)}"/><text class="nml-ax" x="${l - 4}" y="${y(v) + 3}" text-anchor="end">${v}</text>`).join('');
    const fitP = fit ? `<path class="nml-fit" d="${Array.from({ length: N * 4 }, (_, k) => { const i = (k / (N * 4 - 1)) * (N - 1); return `${k ? 'L' : 'M'}${x(i).toFixed(1)} ${y(clamp(fit.f(i), 0, 100)).toFixed(1)}`; }).join(' ')}"/>` : '';
    const dots = S.map((s, i) => `<g><title>${esc(fmt(s.d))}: ${f0(s.score)}${s.ret ? ' (retention check)' : ''}</title><circle class="nml-dot${s.ret ? ' nml-dot-ret' : ''}" cx="${x(i).toFixed(1)}" cy="${y(s.score).toFixed(1)}" r="4.5"/></g>`).join('');
    return `<svg class="nml-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Practice scores by session${fit ? ', with the fitted learning curve' : ''}">${grid}${fitP}${dots}<text class="nml-ax" x="${W - r}" y="${H - 6}" text-anchor="end">sessions →</text></svg>`;
  }
  function modelChart(pts) {
    const W = 340, H = 170, l = 26, r = 8, t = 10, b = 20, gapW = 14, tries = pts.filter((p) => !p.gap).length, gaps = pts.filter((p) => p.gap).length, per = (W - l - r - gaps * gapW) / Math.max(1, tries - 1);
    const lo = Math.min(-0.2, ...pts.map((p) => Math.min(p.x, p.xf, p.xs, p.f == null ? 0 : p.f))) - 0.05, hi = 1.05, y = (v) => t + ((hi - v) / (hi - lo)) * (H - t - b);
    let xc = l; const X = []; pts.forEach((p) => { if (p.gap) { xc += gapW; X.push(null); } else { X.push(xc); xc += per; } });
    const line = (k) => { let d = '', pen = false; pts.forEach((p, i) => { if (p.gap) { pen = false; return; } d += `${pen ? 'L' : 'M'}${X[i].toFixed(1)} ${y(p[k]).toFixed(1)} `; pen = true; }); return d; };
    const target = (() => { let d = ''; pts.forEach((p, i) => { if (p.gap || p.f == null) return; const prev = pts[i - 1]; d += `${!prev || prev.gap || prev.f !== p.f ? 'M' : 'L'}${X[i].toFixed(1)} ${y(p.f).toFixed(1)} `; }); return d; })();
    const gapsSvg = pts.map((p, i) => (p.gap ? (() => { const xs = (X[i - 1] || l) + gapW / 2; return `<line class="nml-gapln" x1="${xs.toFixed(1)}" x2="${xs.toFixed(1)}" y1="${t}" y2="${H - b}"/><text class="nml-ax" x="${xs.toFixed(1)}" y="${H - 6}" text-anchor="middle">${p.gap}d</text>`; })() : '')).join('');
    return `<svg class="nml-chart nml-model" viewBox="0 0 ${W} ${H}" role="img" aria-label="Simulated adaptation over practice tries: total, fast process and slow process">
      <line class="nml-grid" x1="${l}" x2="${W - r}" y1="${y(0)}" y2="${y(0)}"/><text class="nml-ax" x="${l - 4}" y="${y(0) + 3}" text-anchor="end">0</text><text class="nml-ax" x="${l - 4}" y="${y(1) + 3}" text-anchor="end">1</text>${lo <= -1 ? `<text class="nml-ax" x="${l - 4}" y="${y(-1) + 3}" text-anchor="end">−1</text>` : ''}
      <path class="nml-target" d="${target}"/>${gapsSvg}<path class="nml-ln c3" d="${line('xs')}"/><path class="nml-ln c2" d="${line('xf')}"/><path class="nml-ln c1" d="${line('x')}"/></svg>`;
  }
  function traceChart(series, labels, marks, yMax, unit) {
    const W = 340, H = 150, l = 30, r = 8, t = 10, b = 20, n = Math.max(...series.map((s) => s.length), 2), hi = yMax || Math.max(1, ...series.flat()), y = (v) => t + (1 - clamp(v, 0, hi) / hi) * (H - t - b), x = (i) => l + (i / (n - 1)) * (W - l - r);
    const paths = series.map((s, k) => `<path class="nml-ln c${k + 1}" d="${s.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(' ')}"/>`).join('');
    const mk = (marks || []).map(([i, txt]) => `<line class="nml-gapln" x1="${x(i).toFixed(1)}" x2="${x(i).toFixed(1)}" y1="${t}" y2="${H - b}"/><text class="nml-ax" x="${(x(i) + 3).toFixed(1)}" y="${t + 9}">${esc(txt)}</text>`).join('');
    return `<svg class="nml-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(labels.join(', '))}"><line class="nml-base" x1="${l}" x2="${W - r}" y1="${y(0)}" y2="${y(0)}"/><text class="nml-ax" x="${l - 4}" y="${y(hi) + 3}" text-anchor="end">${esc(String(Math.round(hi * 10) / 10))}</text><text class="nml-ax" x="${l - 4}" y="${y(0) + 3}" text-anchor="end">0</text><text class="nml-ax" x="2" y="${H - 6}">${esc(unit || '')}</text>${mk}${paths}</svg>`;
  }
  const legend = (L) => `<ul class="nml-legend">${L.map((x, i) => `<li><i class="c${i + 1}"></i>${esc(x)}</li>`).join('')}</ul>`;

  /* ── page parts ── */
  const card = (title, aside, body, cls = '') => `<section class="card ${cls}"><div class="card-h"><h2>${title}</h2>${aside ? `<span class="muted small">${aside}</span>` : ''}</div>${body}</section>`;
  const go = (route, text) => (route && OS.views[route] ? `<a class="linklike" href="#${route}">${esc(text)}</a>` : esc(text));
  const kv = (rows) => `<dl class="nml-kv">${rows.filter(Boolean).map(([k, v, note]) => `<div><dt>${esc(k)}</dt><dd class="num">${v}</dd>${note ? `<dd class="fine">${note}</dd>` : ''}</div>`).join('')}</dl>`;

  function todayTab(s) {
    const N = ensure(s), RD = readiness(s), st = RD.state ? STATE[RD.state] : null, lifts = liftPhases(s), lastSet = N.sets[N.sets.length - 1];
    const rows = RD.rows.map((x) => `<li class="nml-sig"><span class="nml-sig-n"><b>${esc(x.name)}</b><span class="fine">${x.miss ? esc(x.how || '') : `${x.v != null ? `${esc(String(x.k === 'bar' ? f2(x.v) : x.k === 'jump' || x.k === 'sleep' ? f1(x.v) : f0(x.v)))} ${esc(x.unit)}` : ''}${x.base ? ` · usual ${esc(String(x.k === 'bar' ? f2(x.base) : x.k === 'jump' ? f1(x.base) : f0(x.base)))}` : ''}${x.d && x.old ? ` · ${esc(fmt(x.d))}` : ''}`}</span></span>
      ${x.miss ? `<span>${x.go ? go(x.go, 'Measure') : x.k === 'bar' ? '<button class="linklike" data-act="nml-tab" data-t="capture">Capture</button>' : ''}</span>` : pill(x.st || 'muted', x.label || '')}</li>`).join('');
    const top = card('Your nervous system today', RD.n ? `${RD.n} of ${RD.rows.length} signs measured today` : 'No signs measured today', `
      ${st ? `<div class="nml-state"><b>${esc(st[1])}</b> ${pill(st[0], RD.n < 3 ? 'Few signs: a rough read' : `From ${RD.n} signs`)}</div><ul class="nml-adv">${st[2].map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : '<p class="small">Measure two or three of the signs below today and Myo will say whether your nervous system is ready to learn, go fast or recover.</p>'}
      <ul class="nml-sigs">${rows}</ul>
      <p class="fine">Signs against your own usual (the median of your last 10), not a measurement of your brain. One low result can be chance: act when two or more point the same way.</p>`);
    const ph = lifts.length ? card('Where each lift is in its adaptation', 'From your Training log', `<ul class="nml-lifts">${lifts.map((L) => { const P = phaseOf(L.wk); return `<li><span class="nml-sig-n"><b>${esc(L.name)}</b><span class="fine">${f0(L.wk)} week${Math.round(L.wk) === 1 ? '' : 's'} of logs${L.gain != null ? ` · best ${L.gain >= 0 ? '+' : ''}${f0(L.gain)}%` : ''}</span></span>${pill(L.wk < 4 ? 'good' : 'muted', P[0])}</li>`; }).join('')}</ul>
      <p class="small">In the first weeks of a new lift, most strength comes from the nervous system: better coordination, more motor units recruited, faster firing, less braking from opposing muscles. Muscle growth takes over from about week 6 to 8. In the nerve phase, practise the lift often at moderate loads and move each rep with full intent.</p>`) : card('Your lifts', '', `<p class="small">Log workouts in ${go('training', 'Training')} and Myo shows where each lift is: nerve-driven early gains or muscle growth.</p>`);
    const recent = card('Lately', '', `<ul class="nml-lifts">
      <li><span class="nml-sig-n"><b>Last captured set</b><span class="fine">${lastSet ? `${esc(lastSet.name)} · ${lastSet.n} reps · ${f2(lastSet.mcv)} m/s average · ${lastSet.vloss == null ? 'speed loss –' : `${lastSet.vloss}% speed loss`} · ${esc(fmt(lastSet.d))}${lastSet.src === 'demo' ? ' (demo)' : ''}` : 'None yet'}</span></span><button class="linklike" data-act="nml-tab" data-t="capture">Capture</button></li>
      <li><span class="nml-sig-n"><b>Skills you’re learning</b><span class="fine">${N.skills.length ? N.skills.map((k) => `${esc(k.name)} (${esc(STAGES[stage(k)][1].toLowerCase())})`).join(' · ') : 'None yet'}</span></span><button class="linklike" data-act="nml-tab" data-t="learn">Open</button></li></ul>`);
    return `<div class="nml">${top}${ph}${recent}</div>`;
  }

  function captureTab(s) {
    const N = ensure(s), C = NX.cap, names = [...new Set([...Object.keys((s.training && s.training.hist) || {}), ...N.sets.map((x) => x.name)])].slice(0, 30);
    let live = '';
    if (C && C.phase === 'count') live = `<div class="nml-live"><b class="nml-big num">${C.count}</b><span>Get ready…</span><button class="btn ghost" data-act="nml-cap-cancel">Cancel</button></div>`;
    else if (C && C.phase === 'rec') live = `<div class="nml-live"><b class="nml-big num" id="nml-reps">0</b><span id="nml-live-t">reps · 0 s</span><button class="btn bk-stop" data-act="nml-cap-stop">Stop</button></div><p class="fine" id="nml-live-note">${C.note ? esc(C.note) : 'Move now. Myo counts as you go and stops by itself after 90 seconds.'}</p>`;
    const A = C && C.phase === 'done' ? C.res : null;
    const res = A ? (A.ok ? resultCard(A, C.src) : card('No result', '', `<p class="small">${esc(A.why)}</p><div class="row"><button class="btn" data-act="nml-cap-clear">Try again</button></div>`)) : '';
    const intro = card('Capture a set', 'Phone motion sensors', `
      <ol class="bk-how"><li>Hold the phone firmly against the bar or dumbbell, in your hand, or strap it to your forearm or thigh. Keep it still in your grip.</li><li>Tap Start, wait for three beeps, then do your set.</li><li>Tap Stop when you rack the weight. Myo counts reps and measures each one.</li></ol>
      <div class="form-grid"><label class="field"><span>Exercise (optional)</span><input data-change="nml-cap-name" list="nml-names" maxlength="60" value="${esc(NX.capName)}" placeholder="Back squat"></label></div>
      <datalist id="nml-names">${names.map((x) => `<option value="${esc(x)}">`).join('')}</datalist>
      ${live || `<div class="row"><button class="btn bk-start" data-act="nml-cap-go">${icon('play', 14)} Start</button><button class="btn ghost" data-act="nml-cap-demo">Run a demo set</button></div>`}
      <p class="fine">Motion data stays on this phone. It needs a phone with motion sensors and, on iPhone, your permission.</p>`);
    const hist = N.sets.length ? card('Saved sets', `${N.sets.length}`, `<div class="tbl-wrap"><table class="tbl compact"><thead><tr><th>Date</th><th>Exercise</th><th class="num">Reps</th><th class="num">m/s</th><th class="num">Speed loss</th><th class="num">Range</th><th></th></tr></thead><tbody>${N.sets.slice(-10).reverse().map((x) => `<tr><td>${esc(fmt(x.d))}</td><td>${esc(x.name)}${x.src === 'demo' ? ' <span class="fine">demo</span>' : ''}</td><td class="num">${x.n}</td><td class="num">${f2(x.mcv)}</td><td class="num">${x.vloss == null ? '–' : `${x.vloss}%`}</td><td class="num">${x.rom == null ? '–' : `${f0(x.rom * 100)} cm`}</td><td><button class="linklike" data-act="nml-set-del" data-id="${esc(x.id)}" aria-label="Delete this set">Delete</button></td></tr>`).join('')}</tbody></table></div>`) : '';
    return `<div class="nml">${intro}${res}${hist}</div>`;
  }
  function resultCard(A, src) {
    const z = zoneOf(A.mcv), vl = vlBand(A.vloss), R = A.reps.map((r) => [r.mcv, r.rom, r.con, r.ecc, r.peaks]);
    return card(`${A.n} rep${A.n === 1 ? '' : 's'}${src === 'demo' ? ' (demo)' : ''}`, A.fam ? `Looks like: ${esc(A.fam[1].toLowerCase())}` : '', `
      ${repBars(R, A.best)}${A.hitches ? legend(['Smooth rep', 'Slowed mid-way']) : ''}
      ${kv([
        ['Average speed', `${f2(A.mcv)} m/s`, A.vertical ? `${esc(z[1])} zone (${esc(z[2])}) on the common speed zones for barbell lifts` : 'Along the main direction of movement'],
        ['Speed loss', A.vloss == null ? '–' : `${f0(A.vloss)}%`, `${pill(vl[0], vl[1])} Fastest of the first 3 reps to the last`],
        ['Range', `${f0(A.rom * 100)} cm`, A.romCv == null ? '' : `Varies ${f0(A.romCv)}% rep to rep${A.romCv <= 8 ? ': consistent' : A.romCv <= 15 ? '' : ': inconsistent depth'}`],
        ['Tempo', `${A.ecc == null ? '–' : f1(A.ecc)} s down · ${f1(A.con)} s up`, A.conCv == null ? '' : `Up phase varies ${f0(A.conCv)}%`],
        ['Smoothness', A.hitches ? `${A.hitches} rep${A.hitches === 1 ? '' : 's'} slowed mid-way` : 'One smooth push per rep', A.hitches ? 'A dip in speed partway up: a sticking point, often where fatigue or technique breaks first.' : '']
      ])}
      <p class="fine">${esc(A.fam ? A.fam[2] : '')}. Myo guesses the movement family from the phone’s motion, not the exact exercise. Speeds from a phone are estimates: within about 0.1 m/s of a lab device for steady lifts, less accurate if the phone turns in your hand.</p>
      <div class="row"><button class="btn" data-act="nml-cap-save">Save set</button><button class="btn ghost" data-act="nml-cap-clear">Discard</button></div>`);
  }

  function learnTab(s) {
    const N = ensure(s), RD = readiness(s); if (NX.sk && !N.skills.some((k) => k.id === NX.sk)) NX.sk = null;
    const sk = N.skills.find((k) => k.id === NX.sk) || N.skills[0];
    const add = `<form data-submit="nml-sk-add" class="row nml-add"><label class="field"><span>A movement you’re learning</span><input name="name" maxlength="60" required placeholder="Power clean, golf swing, handstand"></label><label class="field"><span>Kind</span><select name="kind"><option value="closed">Same every time (a lift, a throw, a shot)</option><option value="open">Reacting to others (sport, martial arts)</option></select></label><button class="btn">Add</button></form>`;
    if (!sk) return `<div class="nml">${card('Learn a movement', '', `<p class="small">Track any movement you want to learn or improve. Log each practice session with a score out of 100 (the share of good attempts, or your coach’s rating) and Myo shows your stage of learning, your learning curve, whether it holds between sessions, and how to practise next.</p>${add}`)}${neural()}</div>`;
    const stg = stage(sk), S = STAGES[stg], fit = fitCurve(sk), ret = retention(sk), last = sk.sessions[sk.sessions.length - 1];
    const chips = N.skills.length > 1 ? `<div class="seg kt-tabs" role="group" aria-label="Your skills">${N.skills.map((k) => `<button class="${k.id === sk.id ? 'on' : ''}" data-act="nml-sk-pick" data-id="${esc(k.id)}" aria-pressed="${k.id === sk.id}">${esc(k.name)}</button>`).join('')}</div>` : '';
    const sum = card(esc(sk.name), `${sk.sessions.length} session${sk.sessions.length === 1 ? '' : 's'}`, `
      <div class="nml-state"><b>${esc(S[1])}</b> ${pill(S[0], `Stage: ${stg === 'new' ? 'not started' : stg}`)}</div><p class="small">${esc(S[2])}</p>
      ${sk.sessions.length ? curveChart(sk, fit) : ''}
      ${kv([
        last ? ['Last score', `${f0(last.score)}`, `${esc(fmt(last.d))}${last.n ? ` · ${last.n} attempts` : ''}`] : null,
        fit ? ['Where your curve levels off', `about ${f0(fit.A)}`, fit.left ? `About ${fit.left} more session${fit.left === 1 ? '' : 's'} to get most of the way there. Then change the task (load, speed, a harder version) to keep learning.` : 'You’re near the top of this curve: make the task harder to keep improving.'] : ['Learning curve', '–', 'Appears after 4 sessions with a score.'],
        ret.length ? ['Retention checks', `${ret.filter((x) => x.diff >= -5).length} of ${ret.length} held`, ret.slice(-1).map((x) => `Last: ${x.diff >= 0 ? '+' : ''}${f0(x.diff)} after ${x.gap} day${x.gap === 1 ? '' : 's'} away. ${x.diff >= -5 ? 'It held: that’s learning, not just a good day.' : 'Some faded: shorten the gap or add a session.'}`).join('')] : ['Retention checks', 'none yet', 'Tick “retention check” when a session starts with cold first tries a day or more after the last one.']
      ])}`);
    const pl = card('How to practise next', RD.state ? `Today: ${esc(STATE[RD.state][1].toLowerCase())}` : 'Today: not measured', `<dl class="nml-plan">${plan(stg, RD).map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`);
    const log = card('Log a practice session', '', `<form data-submit="nml-ses-add" class="form-grid nml-ses"><input type="hidden" name="id" value="${esc(sk.id)}">
      <label class="field"><span>Date</span><input name="d" type="date" value="${dayKey()}" max="${dayKey()}" required></label>
      <label class="field"><span>Attempts</span><input name="n" type="number" min="1" max="2000" step="1" inputmode="numeric"></label>
      <label class="field"><span>Score (0 to 100)</span><input name="score" type="number" min="0" max="100" step="1" required inputmode="numeric"></label>
      <label class="bk-ok"><input type="checkbox" name="dual"> I could do it while talking or counting backwards</label>
      <label class="bk-ok"><input type="checkbox" name="ret"> Retention check: first tries, no warm-up, a day or more since the last session</label>
      <button class="btn">Save session</button></form>
      <p class="fine">Score: the share of attempts that met your standard, or a coach’s rating out of 100. Use the same standard every time.</p><p class="row"><button class="linklike" data-act="nml-sk-del" data-id="${esc(sk.id)}">Delete ${esc(sk.name)}</button></p>`);
    const list = sk.sessions.length ? card('Sessions', '', `<div class="tbl-wrap"><table class="tbl compact"><thead><tr><th>Date</th><th class="num">Score</th><th class="num">Attempts</th><th>Notes</th><th></th></tr></thead><tbody>${sk.sessions.slice().reverse().map((x) => `<tr><td>${esc(fmt(x.d))}</td><td class="num">${f0(x.score)}</td><td class="num">${x.n || '–'}</td><td class="fine">${[x.ret && 'retention check', x.dual && 'with a second task'].filter(Boolean).join(' · ')}</td><td><button class="linklike" data-act="nml-ses-del" data-sk="${esc(sk.id)}" data-id="${esc(x.id)}" aria-label="Delete this session">Delete</button></td></tr>`).join('')}</tbody></table></div>
      `) : '';
    return `<div class="nml">${chips}${sum}${pl}${log}${list}${card('Add another movement', '', add)}${neural()}</div>`;
  }
  function neural() {
    return card('Getting stronger through the nervous system', '', `<ul class="bk-how">
      <li><b>Intent.</b> Trying to move a load as fast as possible, even a heavy one that moves slowly, trains the nervous system to fire muscles harder and sooner.</li>
      <li><b>Stop before you slow down a lot.</b> Ending sets at 10 to 20% speed loss gave similar or better strength and power than grinding to 40%, with less fatigue.</li>
      <li><b>Practise the lift.</b> Frequent, crisp, submaximal sets build the coordination that drives the first weeks of strength gains.</li>
      <li><b>Cross-education.</b> Training one arm or leg also makes the untrained one stronger (on average about 8 to 12%): useful when one side is injured.</li>
      <li><b>Mental practice.</b> Vividly imagining a movement improves skill, and in studies it raised strength modestly; physical practice is much stronger.</li></ul>`);
  }

  function modelTab(s) {
    const N = ensure(s), P = NX.P, k = NX.preset;
    let chart = '', note = '';
    const pts = twoState(schedule(k), P), blk = (b) => pts.filter((p) => !p.gap && p.blk === b), pct = (x) => `${f0(x * 100)}%`;
    chart = modelChart(pts);
    if (k === 'overnight') {
      const A0 = blk(0), B1 = blk(1), end = A0[A0.length - 1].x, next = B1[0].x, back = B1.findIndex((p) => p.x >= end - 0.01);
      note = `By the end of the first session the model reaches <b>${pct(end)}</b> of the target. The next day it starts at <b>${pct(next)}</b>: the fast process is gone and only the slow one held. It is back where it ended ${back < 0 ? 'later in the session' : `within <b>${back + 1}</b> tries`}. That first-tries dip is normal, which is why retention checks use your first tries of the day.`;
    } else if (k === 'savings') { const a = triesTo(pts, 0, 0.5), b = triesTo(pts, 2, 0.5); note = `Reaching half of the target took <b>${a == null ? '–' : a + 1}</b> tries the first time and <b>${b == null ? '–' : b + 1}</b> after unlearning. The movement looked gone, but the slow process still held most of it: relearning is faster (“savings”).`; }
    else if (k === 'recovery') {
      const B1 = blk(1), C2 = blk(2), reb = C2.length ? Math.max(...C2.map((p) => p.x)) : 0;
      note = `The opposite practice brought performance back to zero in <b>${B1.length}</b> tries, but only because the fast process was pulling one way and the slow one the other. With no feedback the fast one fades first, and <b>${pct(reb)}</b> of the target comes back by itself (“spontaneous recovery”). The old learning was hidden, not erased.`;
    } else { const K = keptAfter(pts); note = `Learning the opposite version straight after wiped out most of version A: the next day this model keeps <b>${f0(Math.max(0, K))}%</b> of it${K < 0 ? ' (it even pulls the wrong way)' : ''}. Leave about 6 hours, or a night’s sleep, between conflicting versions.`; }
    const fitSk = N.skills.find((x) => x.id === NX.sk && x.sessions.length >= 4) || N.skills.find((x) => x.sessions.length >= 4), F = fitSk ? fitOneRate(fitSk) : null, noFade = F && F.rho >= 0.998;
    const yours = card('Your own learning rate', fitSk ? esc(fitSk.name) : '', F ? `${kv([
      ['Learning per session', `${f0(F.beta * 100)}%`, 'Of the gap to a perfect score closed by each session'],
      ['Kept per day', noFade ? 'no fading seen yet' : `${f1(F.rho * 100)}%`, noFade ? 'Your scores haven’t dropped between sessions. Retention checks after longer gaps show how much fades.' : 'Of your level carried over to the next day'],
      ['Fit', `± ${f0(F.rmse)} points`, `From ${F.n} sessions`]
    ])}<p class="small">${noFade ? `If you keep practising, this one-rate model expects your score after 4 more sessions to be about <b>${f0(F.daily[3])}</b>.` : `If you keep practising, this one-rate model expects your score after 4 more sessions to be about <b>${f0(F.daily[3])}</b> practising daily, <b>${f0(F.every3[3])}</b> every 3 days and <b>${f0(F.weekly[3])}</b> once a week.`}</p><p class="fine">A simple model fitted to your own scores; it gets better with more sessions and retention checks.</p>` : `<p class="small">Log at least 4 practice sessions with a score in ${'<button class="linklike" data-act="nml-tab" data-t="learn">Learn a movement</button>'} and Myo fits your own learning and forgetting rates.</p>`);
    const sl = (key, label, lo, hi, st, fmtv) => `<label class="field nml-sl"><span>${label} <b class="num">${fmtv(P[key])}</b></span><input type="range" min="${lo}" max="${hi}" step="${st}" value="${P[key]}" data-change="nml-p" data-k="${key}"></label>`;
    return `<div class="nml">${card('How the nervous system adapts', '', `<p class="small">When a movement meets a new demand (a heavier load, a new technique, a changed surface), the nervous system corrects for the error on every try. Research shows at least two processes doing this at once: a <b>fast</b> one that learns quickly and forgets within minutes to hours, and a <b>slow</b> one that learns slowly and holds for days. What you can do is the sum of both. This simulator runs the published two-state model so you can see how practice schedules change what lasts.</p>`)}
      ${card('Try a schedule', '', `<div class="seg kt-tabs" role="group" aria-label="Schedules">${Object.entries(PRESETS).map(([key, [l]]) => `<button class="${k === key ? 'on' : ''}" data-act="nml-preset" data-k="${key}" aria-pressed="${k === key}">${esc(l)}</button>`).join('')}</div>
        <p class="small">${esc(PRESETS[k][1])}</p>${chart}${legend(['What you can do (total)', 'Fast process', 'Slow process'])}<p class="fine">Dashed line: the target (none during tries without feedback). Gaps: days off (the fast process resets; the slow one fades a little each day).</p><p class="small">${note}</p>
        <details class="nml-det"><summary>Change the model</summary>${sl('bf', 'Fast learning per try', 0.05, 0.5, 0.01, (v) => v.toFixed(2))}${sl('af', 'Fast memory per try', 0.3, 0.95, 0.01, (v) => v.toFixed(2))}${sl('bs', 'Slow learning per try', 0.005, 0.1, 0.005, (v) => v.toFixed(3))}${sl('as', 'Slow memory per try', 0.95, 0.999, 0.001, (v) => v.toFixed(3))}${sl('rd', 'Slow memory per day off', 0.85, 1, 0.005, (v) => v.toFixed(3))}<button class="btn ghost sm" data-act="nml-p-reset">Back to the published values</button></details>`)}
      ${yours}</div>`;
  }

  function signalsTab(s) {
    const N = ensure(s), X = NX.sig;
    const load = card('Muscle and force recordings', 'EMG and force plates', `<p class="small">Open a recording exported from any surface EMG system or force plate as CSV or text: a time column (or a sample rate) and one column per channel. Myo works out each muscle’s activity, timing, co-contraction and fatigue, and a countermovement jump from vertical force. The file is read on this device and not uploaded.</p>
      <div class="row"><label class="field bs-file"><span>Choose a file</span><input type="file" accept=".csv,.txt,.tsv,text/csv,text/plain" data-change="nml-file"></label><button class="btn ghost" data-act="nml-demo" data-k="emg">Muscle demo</button><button class="btn ghost" data-act="nml-demo" data-k="force">Jump demo</button></div>`);
    let body = '';
    if (X) {
      if (X.error) body = card('Couldn’t read the file', '', `<p class="small">${esc(X.error)}</p>`);
      else {
        const cfg = `<div class="nml-cfg">${X.ch.map((c) => `<label class="field"><span>${esc(c.name)}</span><select data-change="nml-kind" data-i="${c.i}"><option value="emg" ${c.kind === 'emg' ? 'selected' : ''}>Muscle (EMG)</option><option value="force" ${c.kind === 'force' ? 'selected' : ''}>Vertical force</option><option value="skip" ${c.kind === 'skip' ? 'selected' : ''}>Leave out</option></select></label>`).join('')}
          <label class="field"><span>Sample rate (Hz)</span><input type="number" min="10" max="20000" step="1" value="${X.I.fs ? Math.round(X.I.fs) : ''}" data-change="nml-fs" inputmode="numeric"></label>
          ${X.ch.some((c) => c.kind === 'force') ? `<label class="field"><span>Force units</span><select data-change="nml-unit"><option value="N" ${X.unit !== 'kg' ? 'selected' : ''}>Newtons</option><option value="kg" ${X.unit === 'kg' ? 'selected' : ''}>Kilograms</option></select></label>` : ''}</div>`;
        const E = X.res.filter((r) => r.ok && r.kind === 'emg'), Fo = X.res.filter((r) => r.ok && r.kind === 'force'), bad = X.res.filter((r) => !r.ok);
        const emgCard = E.length ? card('Muscle activity', `${E.length} channel${E.length === 1 ? '' : 's'}`, `${traceChart(E.slice(0, 3).map((e) => e.trace), E.slice(0, 3).map((e) => e.name), [], 100, '% of peak')}${legend(E.slice(0, 3).map((e) => e.name))}
          <div class="tbl-wrap"><table class="tbl compact"><thead><tr><th>Muscle</th><th class="num">Bursts</th><th class="num">First onset</th><th class="num">Active level</th><th class="num">Fatigue sign</th></tr></thead><tbody>${E.map((e) => `<tr><td>${esc(e.name)}${e.envOnly ? ' <span class="fine">already an envelope</span>' : ''}</td><td class="num">${e.bursts.length}</td><td class="num">${e.onset == null ? '–' : `${f2(e.onset)} s`}</td><td class="num">${f0(e.activePct)}% of peak</td><td class="num">${e.change == null ? '–' : `${e.change >= 0 ? '+' : ''}${f0(e.change)}%`}</td></tr>`).join('')}</tbody></table></div>
          <p class="fine">Fatigue sign: the change in median frequency across the active bursts. A fall of more than about 8 to 10% during repeated efforts is the classic sign of muscle fatigue (the signal shifts to slower waves). Levels are % of each channel’s own peak in this file; for comparisons between days, record a maximal effort the same way.</p>
          ${X.cc && X.cc.length ? `<h3 class="nml-h3">Timing overlap</h3><ul class="nml-lifts">${X.cc.map(([a, b, v]) => `<li><span class="nml-sig-n"><b>${esc(a)} and ${esc(b)}</b><span class="fine">Co-contraction index</span></span><b class="num">${f0(v)}%</b></li>`).join('')}</ul><p class="fine">How much two muscles’ activity overlaps in time, each scaled to its own peak (0 = never on together, 100 = identical timing). It shows timing, not how hard each works: for that, record a maximal effort for each muscle. Opposing muscles overlap more when a movement is new, fast or unstable, and less as it becomes skilled.</p>` : ''}
          ${X.sides && X.sides.length ? `<h3 class="nml-h3">Left and right</h3><ul class="nml-lifts">${X.sides.map(([k, d]) => `<li><span class="nml-sig-n"><b>${esc(k)}</b><span class="fine">${d >= 0 ? 'Left' : 'Right'} works ${f0(Math.abs(d))}% harder</span></span>${pill(Math.abs(d) <= 10 ? 'good' : Math.abs(d) <= 20 ? 'muted' : 'warn', Math.abs(d) <= 10 ? 'Balanced' : Math.abs(d) <= 20 ? 'Some difference' : 'Large difference')}</li>`).join('')}</ul><p class="fine">Compares the active level of matching channels. Electrode placement changes EMG amplitude a lot, so confirm a difference with strength or jump tests before acting on it.</p>` : ''}`) : '';
        const forceCard = Fo.map((F) => card('Countermovement jump', esc(F.name), `${traceChart([F.trace], ['Force, multiples of body weight'], [[F.on / F.step, 'start'], [F.to / F.step, 'take-off']].concat(F.land ? [[F.land / F.step, 'landing']] : []), Math.max(2, ...F.trace) * 1.05, '× body weight')}
          ${kv([
            ['Jump height', `${f1(F.hImp * 100)} cm`, `From take-off speed ${f2(F.vto)} m/s (impulse)${F.hFt ? `; flight time ${Math.round(F.ft * 1000)} ms gives ${f1(F.hFt * 100)} cm` : ''}`],
            ['Body weight', `${f1(F.mass)} kg`, 'From the steadiest second of standing'],
            ['Peak force', `${f2(F.pkFrel)} × body weight`, `${f0(F.pkF)} N`],
            ['Peak power', `${f1(F.pkP)} W/kg`, ''],
            ['Time to take-off', `${Math.round(F.ttt * 1000)} ms`, `Countermovement depth ${f0(F.depth * 100)} cm`],
            ['Modified RSI', f2(F.mrsi), 'Jump height ÷ time to take-off: higher means a quicker, springier jump. A drop against your usual is a sign of neuromuscular fatigue.'],
            F.landRel ? ['Landing', `${f1(F.landRel)} × body weight`, 'Peak force in the first half-second after landing'] : null
          ])}`)).join('');
        body = card(esc(X.name), `${X.T.rows.toLocaleString('en-GB')} rows${X.I.fs ? ` · ${Math.round(X.I.fs)} Hz` : ''}`, `${cfg}${X.why ? `<p class="small">${esc(X.why)}</p>` : ''}${bad.map((b) => `<p class="small">${esc(b.name || 'A channel')}: ${esc(b.why)}</p>`).join('')}${E.length || Fo.length ? `<div class="row"><button class="btn" data-act="nml-sig-save">Save summary</button></div>` : ''}`) + emgCard + forceCard;
      }
    }
    const saved = N.signals.length ? card('Saved summaries', `${N.signals.length}`, `<ul class="nml-lifts">${N.signals.slice(-10).reverse().map((x) => `<li><span class="nml-sig-n"><b>${esc(x.name)}</b><span class="fine">${esc(fmt(x.d))} · ${esc(x.text)}</span></span><button class="linklike" data-act="nml-sig-del" data-id="${esc(x.id)}" aria-label="Delete this summary">Delete</button></li>`).join('')}</ul>`) : '';
    return `<div class="nml">${load}${body}${saved}</div>`;
  }

  function senseTab(s) {
    const N = ensure(s), F = (s.fn && s.fn.tests) || [], vt = s.vitals || {}, has = (b) => (b ? '<span class="nml-have" title="You have data here">●</span>' : '');
    const chipOk = chipOn();
    const L = [
      ['Brain: plan and choose', 'The motor cortex plans; the basal ganglia pick and reward; the cerebellum predicts and corrects errors.', [['bci', 'Brain signals (EEG) in BCI lab'], ['function', 'Reaction time and tapping'], ['neuro', 'Brain chemistry model']], F.some((x) => x.t === 'rt' || x.t === 'tap'), 'The ear dock is designed for ear EEG: sleep stages and drowsiness. Detailed brain signals stay with headsets in BCI lab.'],
      ['Spinal cord and nerves: send and reflex', 'Motor neurons carry the command; reflexes act in milliseconds without the brain.', [['motion', 'Drop jump and reactive strength'], ['function', 'Balance']], ((s.motion && s.motion.log) || []).length > 0, 'Not planned.'],
      ['Muscles: switch on', 'Motor units are recruited and fire faster as force rises; opposing muscles brake.', [['__signals', 'EMG files on this page'], ['bci', 'EMG through BCI lab hardware']], N.signals.length > 0, 'Designed for: surface muscle activity (EMG) from the limb dock.'],
      ['Force and power', 'What the muscles produce: force, rate of force development, power.', [['__signals', 'Force-plate files on this page'], ['motion', 'Jump height from video'], ['bodycheck', 'Grip strength']], ((s.motion && s.motion.log) || []).some((x) => x.test === 'cmj'), 'Not planned.'],
      ['Movement', 'The result: path, speed, range, timing and smoothness.', [['__capture', 'Phone motion sensors on this page'], ['ar', 'Camera form check (AR-Vision)'], ['motion', 'Camera motion lab'], ['bodyscan', '3D body shape']], N.sets.length > 0, 'Designed for: a motion sensor in the core for all-day activity and movement context.'],
      ['Senses: feed back', 'Muscle and joint sense, balance organs, vision and touch tell the brain what happened.', [['function', 'Single-leg balance'], ['senses', 'Vision and hearing checks']], F.some((x) => x.t === 'bal'), 'Not planned.'],
      ['Body state: ready or not', 'Sleep, the autonomic nervous system and fuel decide how well all of the above works today.', [['wearables', 'HRV, resting pulse, sleep'], ['stream', 'Live sensors'], ['record', 'Blood tests']], !!(num(vt.hrv) || num(vt.sleepH)), 'Designed for: heart rhythm (ECG) and HRV from the chest dock, skin temperature and bio-impedance.']
    ];
    const link = ([r, t]) => (r === '__signals' ? `<button class="linklike" data-act="nml-tab" data-t="signals">${esc(t)}</button>` : r === '__capture' ? `<button class="linklike" data-act="nml-tab" data-t="capture">${esc(t)}</button>` : OS.views[r] && !(OS.OMITTED || []).includes(r) ? `<a class="linklike" href="#${r}">${esc(t)}</a>` : '');
    const chain = card('The movement loop, and what Myo reads at each link', '', `<ol class="nml-chain">${L.map(([t, d, links, have, imp]) => `<li><div class="nml-chain-h"><b>${esc(t)}</b>${has(have)}</div><p class="small">${esc(d)}</p><p class="nml-chain-l">${links.map(link).filter(Boolean).join(' · ')}</p>${chipOk ? `<p class="fine">Myo Chip: ${esc(imp)}</p>` : ''}</li>`).join('')}</ol><p class="fine">● you already have data at this link. The loop runs both ways: every movement sends information back up, and that error signal is what the nervous system learns from.</p>`);
    const chip = chipOk ? card('The Myo Chip', 'Needle-free concept · in design', `<p class="small">The Myo Chip is a core product Myo is designing: one small sealed chip, about the size of a coin, that clicks into soft docks on the skin of the chest, behind the ear, on a limb and on the belly, and feeds this lab and the rest of Myo. Nothing goes under the skin: no needle, insertion or injection. For movement and the nervous system, the limb dock is designed for surface muscle activity (EMG) and motion, the chest dock for heart rhythm (ECG) and HRV, and the ear dock for sleep and drowsiness from ear EEG.</p>
      <ul class="bk-how"><li><b>Sensing only.</b> It reads; it never stimulates nerves or muscles and never delivers anything.</li><li><b>Not available.</b> It is a design, not a product. It is a concept. Each signal would have to be checked against a reference device before Myo shows it as a measurement.</li><li><b>Your data.</b> In the design, raw signals stay on the chip and in your app; Myo’s servers hold only the daily summaries you choose to sync, which you can download or delete.</li></ul>
      <p class="row"><a class="btn ghost sm" href="#chip">${icon('chip', 14)} See the Myo Chip design</a></p>`) : '';
    return `<div class="nml">${chain}${chip}</div>`;
  }

  const SRC = [
    ['Fitts PM, Posner MI. Human Performance. 1967', 'https://openlibrary.org/search?q=Fitts+Posner+Human+Performance'],
    ['Smith MA, Ghazizadeh A, Shadmehr R. Interacting adaptive processes with different timescales underlie short-term motor learning. PLoS Biol 2006', 'Smith Ghazizadeh Shadmehr interacting adaptive processes different timescales 2006'],
    ['Brashers-Krug T, Shadmehr R, Bizzi E. Consolidation in human motor memory. Nature 1996', 'Brashers-Krug Shadmehr Bizzi consolidation human motor memory 1996'],
    ['Walker MP et al. Practice with sleep makes perfect: sleep-dependent motor skill learning. Neuron 2002', 'Walker practice with sleep makes perfect sleep-dependent motor skill learning'],
    ['Heathcote A, Brown S, Mewhort DJ. The power law repealed: the case for an exponential law of practice. Psychon Bull Rev 2000', 'Heathcote power law repealed exponential law of practice'],
    ['Shea JB, Morgan RL. Contextual interference effects on the acquisition, retention, and transfer of a motor skill. J Exp Psychol 1979', 'Shea Morgan contextual interference acquisition retention transfer motor skill'],
    ['Winstein CJ, Schmidt RA. Reduced frequency of knowledge of results enhances motor skill learning. J Exp Psychol Learn Mem Cogn 1990', 'Winstein Schmidt reduced frequency knowledge of results motor skill learning'],
    ['Guadagnoli MA, Lee TD. Challenge point: a framework for conceptualizing the effects of various practice conditions in motor learning. J Mot Behav 2004', 'Guadagnoli Lee challenge point framework motor learning'],
    ['Wulf G. Attentional focus and motor learning: a review of 15 years. Int Rev Sport Exerc Psychol 2013', 'https://doi.org/10.1080/1750984X.2012.723728'],
    ['Branscheidt M et al. Fatigue induces long-lasting detrimental changes in motor-skill learning. eLife 2019', 'Branscheidt fatigue induces long-lasting detrimental changes motor-skill learning'],
    ['Driskell JE, Copper C, Moran A. Does mental practice enhance performance? J Appl Psychol 1994', 'https://doi.org/10.1037/0021-9010.79.4.481'],
    ['Moritani T, deVries HA. Neural factors versus hypertrophy in the time course of muscle strength gain. Am J Phys Med 1979', 'Moritani deVries neural factors versus hypertrophy time course muscle strength gain'],
    ['Carroll TJ, Riek S, Carson RG. Neural adaptations to resistance training: implications for movement control. Sports Med 2001', 'Carroll Riek Carson neural adaptations resistance training movement control'],
    ['Manca A et al. Cross-education of muscular strength following unilateral resistance training: a meta-analysis. Eur J Appl Physiol 2017', 'Manca cross-education muscular strength unilateral resistance training meta-analysis'],
    ['Ranganathan VK et al. From mental power to muscle power: gaining strength by using the mind. Neuropsychologia 2004', 'Ranganathan from mental power to muscle power gaining strength using the mind'],
    ['González-Badillo JJ, Sánchez-Medina L. Movement velocity as a measure of loading intensity in resistance training. Int J Sports Med 2010', 'Gonzalez-Badillo Sanchez-Medina movement velocity measure of loading intensity'],
    ['Sánchez-Medina L, González-Badillo JJ. Velocity loss as an indicator of neuromuscular fatigue during resistance training. Med Sci Sports Exerc 2011', 'Sanchez-Medina velocity loss indicator neuromuscular fatigue resistance training'],
    ['Pareja-Blanco F et al. Effects of velocity loss during resistance training on athletic performance, strength gains and muscle adaptations. Scand J Med Sci Sports 2017', 'Pareja-Blanco effects of velocity loss during resistance training athletic performance strength gains'],
    ['Balasubramanian S et al. On the analysis of movement smoothness. J Neuroeng Rehabil 2015', 'Balasubramanian analysis of movement smoothness 2015'],
    ['Claudino JG et al. The countermovement jump to monitor neuromuscular status: a meta-analysis. J Sci Med Sport 2017', 'Claudino countermovement jump monitor neuromuscular status meta-analysis'],
    ['Linthorne NP. Analysis of standing vertical jumps using a force platform. Am J Phys 2001', 'https://doi.org/10.1119/1.1396887'],
    ['Owen NJ et al. Development of a criterion method to determine peak mechanical power output in a countermovement jump. J Strength Cond Res 2014', 'Owen criterion method peak mechanical power output countermovement jump'],
    ['Ebben WP, Petushek EJ. Using the reactive strength index modified to evaluate plyometric performance. J Strength Cond Res 2010', 'Ebben Petushek reactive strength index modified plyometric performance'],
    ['Hermens HJ et al. Development of recommendations for SEMG sensors and sensor placement procedures (SENIAM). J Electromyogr Kinesiol 2000', 'Hermens development of recommendations SEMG sensors sensor placement procedures'],
    ['Hodges PW, Bui BH. A comparison of computer-based methods for the determination of onset of muscle contraction using electromyography. Electroencephalogr Clin Neurophysiol 1996', 'Hodges Bui comparison computer-based methods onset muscle contraction electromyography'],
    ['Falconer K, Winter DA. Quantitative assessment of co-contraction at the ankle joint in walking. Electromyogr Clin Neurophysiol 1985', 'Falconer Winter quantitative assessment co-contraction ankle joint walking'],
    ['De Luca CJ. The use of surface electromyography in biomechanics. J Appl Biomech 1997', 'https://doi.org/10.1123/jab.13.2.135']
  ];
  const srcLink = (x) => (/^https:/.test(x[1]) ? x[1] : `https://pubmed.ncbi.nlm.nih.gov/?term=${encodeURIComponent(x[1])}`);
  function how() {
    return `<div class="nml">${card('How it works', '', `<ul class="bk-how">
      <li><b>Your nervous system today.</b> Finger tapping and reaction time (Human function), jump height (Motion lab), bar speed (Capture), HRV and sleep (wearables), each against your own median of the last 10. Near your usual counts as ready; 5 to 10% worse as a little low; more than 10% as well below (15% for HRV). Two or more signs together give the day’s advice.</li>
      <li><b>Capture.</b> The phone’s accelerometer and gyroscope at their own rate, resampled to 50 Hz. Gravity is separated from movement, and the movement is measured along gravity (or along its main direction for horizontal work). Turning points split the set into reps; each phase is integrated from zero speed to zero speed, so drift can’t build up. Speed loss is the fastest of the first three reps against the last. Speed zones are the common zones for barbell lifts; your own load-speed profile is more exact.</li>
      <li><b>Stages of learning.</b> Fitts and Posner’s three stages, read from your last three scores and whether you can do the movement with a second task. Learning curve: an exponential law of practice fitted to your scores.</li>
      <li><b>Adaptation model.</b> Smith, Ghazizadeh and Shadmehr’s two-state model: on each try both processes learn from the error and keep a share of what they had (fast: 0.21 and 0.59; slow: 0.02 and 0.992). Between days the fast process resets and the slow one keeps 97% a day: a simplification for showing schedules, not a fitted model of you. The model explains savings, spontaneous recovery and interference; it does not by itself explain why spreading practice over days helps, which comes mostly from consolidation during sleep. Your own rates come from a one-rate model fitted to your scores.</li>
      <li><b>Muscle (EMG).</b> Band-pass 20 to 450 Hz, full-wave RMS over 100 ms, onset at 3 standard deviations above the quietest half-second, bursts of at least 100 ms, median frequency of each burst’s middle half-second, co-contraction by Falconer and Winter’s index. Follow SENIAM for electrode placement.</li>
      <li><b>Force.</b> Body weight from the steadiest second of standing; movement starts when force leaves body weight by more than 5 standard deviations; take-off below 20 N. Speed by impulse and momentum, height from take-off speed, cross-checked with flight time.</li>
      ${chipOn() ? '<li><b>The Myo Chip.</b> A needle-free, skin-worn core Myo product, in design. It is not available, it senses only, and it never stimulates.</li>' : ''}
      <li><b>Not a diagnosis.</b> Training estimates. Pain, numbness, weakness on one side, or a sudden change in coordination need a clinician, and sudden ones need urgent care.</li></ul>`)}
      ${card('Sources', `${SRC.length}`, `<ol class="bs-src">${SRC.map((x) => `<li><a href="${esc(srcLink(x))}" target="_blank" rel="noopener">${esc(x[0])}</a></li>`).join('')}</ol>`)}</div>`;
  }

  /* ── motion capture runtime ── */
  const A = {};
  const ac = () => { try { return A.ctx || (A.ctx = new (window.AudioContext || window.webkitAudioContext)()); } catch { return null; } };
  function tone(f, ms) { const c = ac(); if (!c) return; try { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = f; g.gain.setValueAtTime(0.0001, c.currentTime); g.gain.exponentialRampToValueAtTime(0.25, c.currentTime + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + ms / 1000); o.connect(g).connect(c.destination); o.start(); o.stop(c.currentTime + ms / 1000 + 0.02); } catch { /* no sound */ } }
  async function lock() { try { if (navigator.wakeLock) A.wl = await navigator.wakeLock.request('screen'); } catch { A.wl = null; } }
  function unlock() { try { if (A.wl) A.wl.release(); } catch { /* released */ } A.wl = null; }
  function stopCap() {
    const C = NX.cap; if (!C) return;
    if (C.onm) window.removeEventListener('devicemotion', C.onm);
    [C.timer, C.liveT, C.noT, C.maxT].forEach((t) => t && clearTimeout(t)); if (C.liveT) clearInterval(C.liveT);
    C.onm = null; C.timer = C.liveT = C.noT = C.maxT = null; unlock();
  }
  function finishCap() {
    const C = NX.cap; if (!C) return; stopCap();
    C.res = analyse(C.S, C.src); C.phase = 'done'; tone(1320, 180); OS.render();
  }
  function beginRec() {
    const C = NX.cap; if (!C) return;
    C.phase = 'rec'; C.S = []; C.t0 = performance.now(); C.seen = false;
    C.onm = (e) => { const g = e.accelerationIncludingGravity; if (!g || g.x == null) return; C.seen = true; const l = e.acceleration, r = e.rotationRate; C.S.push({ t: performance.now(), ax: g.x, ay: g.y, az: g.z, lx: l && l.x != null ? l.x : null, ly: l && l.y != null ? l.y : null, lz: l && l.z != null ? l.z : null, gx: r && r.alpha != null ? r.alpha : null, gy: r && r.beta != null ? r.beta : null, gz: r && r.gamma != null ? r.gamma : null }); };
    window.addEventListener('devicemotion', C.onm);
    C.noT = setTimeout(() => { if (NX.cap === C && !C.seen) { stopCap(); C.phase = 'done'; C.res = { ok: false, why: 'No motion data arrived: this device has no motion sensors, or the browser blocks them. Try the demo set, or open Myo on your phone.' }; OS.render(); } }, 2500);
    C.maxT = setTimeout(() => { if (NX.cap === C && C.phase === 'rec') finishCap(); }, 90000);
    C.liveT = setInterval(() => {
      if (NX.cap !== C || C.phase !== 'rec') return;
      const t = (performance.now() - C.t0) / 1000, el = document.getElementById('nml-reps'), tl = document.getElementById('nml-live-t');
      let n = 0; if (C.S.length > 150) { const R = analyse(C.S, 'phone'); n = R.ok ? R.n : 0; }
      if (el) el.textContent = String(n); if (tl) tl.textContent = `rep${n === 1 ? '' : 's'} · ${Math.round(t)} s`;
    }, 700);
    tone(1320, 220); OS.render();
  }
  function countdown() {
    const C = NX.cap; if (!C) return;
    if (C.count <= 0) { beginRec(); return; }
    tone(880, 120); OS.render(); C.timer = setTimeout(() => { if (NX.cap !== C) return; C.count--; countdown(); }, 1000);
  }

  /* ── page ── */
  OS.register('neuromotor', {
    title: 'Neuromotor lab', icon: 'neural',
    render(s) {
      ensure(s);
      const body = { today: () => todayTab(s), capture: () => captureTab(s), learn: () => learnTab(s), model: () => modelTab(s), signals: () => signalsTab(s), sense: () => senseTab(s), how }[NX.tab] || (() => todayTab(s));
      return `${OS.ui.head('Nervous system and movement', 'Neuromotor lab', 'How your nervous system learns, controls and adapts movement: measured from your phone, wearables and recordings, modelled from the research, and turned into how to practise and train.')}
        <div class="seg kt-tabs" role="group" aria-label="Neuromotor lab">${TABS.map(([k, l]) => `<button class="${NX.tab === k ? 'on' : ''}" data-act="nml-tab" data-t="${k}" aria-pressed="${NX.tab === k}">${k === 'sense' && !chipOn() ? 'Sensing' : l}</button>`).join('')}</div>
        ${body()}`;
    },
    mount() {
      return () => { if (location.hash !== '#neuromotor' && NX.cap && (NX.cap.phase === 'rec' || NX.cap.phase === 'count')) { stopCap(); NX.cap = null; } };
    }
  });

  /* ── actions ── */
  OS.act('nml-tab', (el) => { NX.tab = el.dataset.t; OS.render(); window.scrollTo(0, 0); });
  OS.change('nml-cap-name', (el) => { NX.capName = String(el.value || '').trim().slice(0, 60); });
  OS.act('nml-cap-go', () => {
    const start = () => { stopCap(); NX.cap = { phase: 'count', count: 3, src: 'phone', S: [] }; lock(); countdown(); };
    ac();
    if (typeof DeviceMotionEvent === 'undefined') { NX.cap = { phase: 'done', src: 'phone', res: { ok: false, why: 'This browser has no motion sensors. Open Myo on your phone, or try the demo set.' } }; OS.render(); return; }
    if (typeof DeviceMotionEvent.requestPermission === 'function') {
      DeviceMotionEvent.requestPermission().then((p) => { if (p === 'granted') start(); else { NX.cap = { phase: 'done', src: 'phone', res: { ok: false, why: 'Motion access wasn’t allowed. Allow it when asked, or in Settings → Safari → Motion & Orientation Access.' } }; OS.render(); } })
        .catch(() => { NX.cap = { phase: 'done', src: 'phone', res: { ok: false, why: 'Motion access couldn’t be requested here.' } }; OS.render(); });
    } else start();
  });
  OS.act('nml-cap-stop', () => finishCap());
  OS.act('nml-cap-cancel', () => { stopCap(); NX.cap = null; OS.render(); });
  OS.act('nml-cap-clear', () => { stopCap(); NX.cap = null; OS.render(); });
  OS.act('nml-cap-demo', () => { stopCap(); NX.cap = { phase: 'done', src: 'demo', S: [], res: analyse(demoSamples(Math.floor(Math.random() * 1000) + 1), 'demo') }; OS.render(); });
  OS.act('nml-cap-save', () => {
    const C = NX.cap; if (!C || !C.res || !C.res.ok) return;
    const rec = setRecord(C.res, NX.capName || '', dayKey(), C.src);
    NX.cap = null;   // cleared first: the update below re-renders the page
    OS.update((s) => { const N = ensure(s); N.sets.push(rec); N.sets = N.sets.slice(-200); }, { keepSample: true });
    if (OS.logEvent && C.src !== 'demo') OS.logEvent('training', `${rec.name}: ${rec.n} reps captured`, `${f2(rec.mcv)} m/s average${rec.vloss == null ? '' : ` · ${rec.vloss}% speed loss`}`, { route: 'neuromotor' });
    OS.toast('Set saved.');
  });
  OS.act('nml-set-del', (el) => { OS.update((s) => { const N = ensure(s); N.sets = N.sets.filter((x) => x.id !== el.dataset.id); }, { keepSample: true }); OS.toast('Set deleted.'); });
  OS.act('nml-sk-add', (f) => {
    const name = String(f.elements.name.value || '').trim().slice(0, 60); if (!name) return;
    const id = uid(); NX.sk = id;   // set first: the update below re-renders the page with the new skill open
    OS.update((s) => { ensure(s).skills.push({ id, name, kind: f.elements.kind.value === 'open' ? 'open' : 'closed', start: dayKey(), sessions: [] }); }, { keepSample: true });
    OS.toast(`${name} added.`);
  });
  OS.act('nml-sk-pick', (el) => { NX.sk = el.dataset.id; OS.render(); });
  OS.act('nml-sk-del', (el) => {
    const s0 = OS.state, sk = ensure(s0).skills.find((x) => x.id === el.dataset.id); if (!sk) return;
    if (!window.confirm(`Delete ${sk.name} and its ${sk.sessions.length} session${sk.sessions.length === 1 ? '' : 's'}?`)) return;
    OS.update((s) => { const N = ensure(s); N.skills = N.skills.filter((x) => x.id !== el.dataset.id); }, { keepSample: true }); NX.sk = null; OS.toast('Deleted.');
  });
  OS.act('nml-ses-add', (f) => {
    const E = f.elements, score = num(E.score.value), d = /^\d{4}-\d{2}-\d{2}$/.test(E.d.value) ? E.d.value : dayKey(), n = num(E.n.value);
    if (score == null || score < 0 || score > 100) { OS.toast('Type a score from 0 to 100.'); return; }
    OS.update((s) => {
      const sk = ensure(s).skills.find((x) => x.id === E.id.value); if (!sk) return;
      sk.sessions.push({ id: uid(), d, n: n && n > 0 ? Math.round(n) : null, score: Math.round(score), dual: !!E.dual.checked, ret: !!E.ret.checked });
      sk.sessions.sort((a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : 0)); sk.sessions = sk.sessions.slice(-300);
    }, { keepSample: true });
    OS.toast('Session saved.');
  });
  OS.act('nml-ses-del', (el) => { OS.update((s) => { const sk = ensure(s).skills.find((x) => x.id === el.dataset.sk); if (sk) sk.sessions = sk.sessions.filter((x) => x.id !== el.dataset.id); }, { keepSample: true }); OS.toast('Session deleted.'); });
  OS.act('nml-preset', (el) => { NX.preset = el.dataset.k; OS.render(); });
  OS.change('nml-p', (el) => { const v = parseFloat(el.value); if (Number.isFinite(v)) NX.P[el.dataset.k] = v; OS.render(); });
  OS.act('nml-p-reset', () => { NX.P = { af: 0.59, bf: 0.21, as: 0.992, bs: 0.02, rd: 0.97 }; OS.render(); });
  function setSig(src) { try { NX.sig = runSignals(src); } catch (e) { NX.sig = { error: 'Myo couldn’t analyse this file.' }; } OS.render(); }
  OS.change('nml-file', (el) => {
    const file = el.files && el.files[0]; if (!file) return;
    if (file.size > 60 * 1024 * 1024) { NX.sig = { error: 'The file is over 60 MB. Export a shorter section.' }; OS.render(); return; }
    const rd = new FileReader();
    rd.onload = () => { const T = parseTable(rd.result); if (!T.ok) { NX.sig = { error: T.why }; OS.render(); return; } setSig({ name: file.name, T, rows: T.rows, kinds: {}, unit: 'N' }); };
    rd.onerror = () => { NX.sig = { error: 'The file couldn’t be read.' }; OS.render(); };
    rd.readAsText(file);
  });
  OS.act('nml-demo', (el) => { const D = el.dataset.k === 'force' ? demoForce() : demoEmg(); setSig({ name: D.name, T: D.T, rows: D.T.rows, kinds: {}, unit: 'N', demo: true }); });
  OS.change('nml-kind', (el) => { const X = NX.sig; if (!X || !X.T) return; X.kinds = { ...(X.kinds || {}), [el.dataset.i]: el.value }; setSig(X); });
  OS.change('nml-fs', (el) => { const X = NX.sig; if (!X || !X.T) return; const v = num(el.value); X.fsOverride = v && v >= 10 && v <= 20000 ? v : null; setSig(X); });
  OS.change('nml-unit', (el) => { const X = NX.sig; if (!X || !X.T) return; X.unit = el.value === 'kg' ? 'kg' : 'N'; setSig(X); });
  OS.act('nml-sig-save', () => {
    const X = NX.sig; if (!X || !X.res) return;
    const E = X.res.filter((r) => r.ok && r.kind === 'emg'), Fo = X.res.filter((r) => r.ok && r.kind === 'force');
    const text = [E.length && `${E.length} muscle${E.length === 1 ? '' : 's'}${E.some((e) => e.change != null) ? `, fatigue sign ${E.filter((e) => e.change != null).map((e) => `${f0(e.change)}%`).join(' / ')}` : ''}`, ...Fo.map((F) => `jump ${f1(F.hImp * 100)} cm, mRSI ${f2(F.mrsi)}, peak ${f2(F.pkFrel)} × BW`)].filter(Boolean).join(' · ');
    OS.update((s) => { const N = ensure(s); N.signals.push({ id: uid(), d: dayKey(), name: X.name.slice(0, 80), text, demo: !!X.demo, jump: Fo[0] ? r2(Fo[0].hImp) : null, mrsi: Fo[0] ? r2(Fo[0].mrsi) : null }); N.signals = N.signals.slice(-100); }, { keepSample: true });
    OS.toast('Summary saved.');
  });
  OS.act('nml-sig-del', (el) => { OS.update((s) => { const N = ensure(s); N.signals = N.signals.filter((x) => x.id !== el.dataset.id); }, { keepSample: true }); OS.toast('Deleted.'); });

  OS.neuromotor = {
    ensure, record: setRecord,   // Lift coach (js/liftcoach.js) saves its sets in the same place
    analyse, demoSamples, readiness, liftPhases, stage, fitCurve, retention, plan, twoState, schedule, keptAfter, triesTo, fitOneRate,
    parseTable, inspect, emg: emgAnalyse, coContraction, cmj: cmjForce, demoEmg, demoForce, runSignals, state: NX,
    // read-only views for the engines (Insights, Optimize, the learning model, Myo AI); demo data never counts.
    // Jump height in cm from force-plate files on this page and countermovement jumps in Motion lab, oldest first.
    jumps(s) {
      const N = s.neuromotor || {}, out = [];
      (N.signals || []).forEach((x) => { if (x && !x.demo && x.d && num(x.jump) && x.jump > 0) out.push({ d: x.d, v: r2(x.jump * 100), src: 'force file' }); });
      ((s.motion && s.motion.log) || []).forEach((l) => { if (l && l.test === 'cmj' && l.src !== 'demo' && l.d && l.data && l.data.best && num(l.data.best.h)) out.push({ d: String(l.d).slice(0, 10), v: r2(l.data.best.h * 100), src: 'Motion lab' }); });
      return out.sort((a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : 0));
    },
    // the best bar speed of each captured set, for the lift captured most often (speeds of different lifts don't compare)
    barSpeeds(s) {
      const sets = ((s.neuromotor && s.neuromotor.sets) || []).filter((x) => x && x.src !== 'demo' && x.d && num(x.best)), n = {};
      sets.forEach((x) => { n[x.name] = (n[x.name] || 0) + 1; });
      const name = Object.keys(n).sort((a, b) => n[b] - n[a])[0];
      return name ? { name, list: sets.filter((x) => x.name === name).map((x) => ({ d: x.d, v: +x.best })).sort((a, b) => (a.d < b.d ? -1 : 1)) } : null;
    },
    status(s) {
      const RD = readiness(s), N = ensure(s);
      if (RD.state) return [`${STATE[RD.state][1]} · ${RD.n} sign${RD.n === 1 ? '' : 's'} today`, RD.state === 'go' ? 'good' : 'warn'];
      return N.skills.length ? [`Learning ${N.skills.map((k) => k.name).slice(0, 2).join(', ')}`, 'muted'] : ['Capture a set or track a skill', 'muted'];
    }
  };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — SYMMETRY LAB: left-right imbalances, dominant and non-dominant sides, and neural retraining ═══
   Your sides · which hand, foot and eye lead (Edinburgh Handedness Inventory short form), every left-right measure
                in one chart with the weaker side, the gap and a symmetry score.
   Test       · phone tests (finger tapping per hand on the touch screen, one-leg sway with the motion sensors) and
                typed tests (grip, hops, reach, ankle, calf raises, bridges, side plank, one-leg stand). It also reads
                left and right from the 3D body scan (girths) and Motion lab (knee tracking).
   Plan       · the gaps worth working on, turned into a week: weaker side first with matched reps, balance, ankle
                mobility, knee control, non-dominant skill practice and mental rehearsal, with a retest date.
   Retrain    · non-dominant skill practice built on the principles of experience-dependent plasticity, a practice
                log and the non-dominant hand's progress against the dominant one.
   Saves only its own data (s.symmetry); camera and sensor samples are never stored, only the numbers they give.
   Training estimates, not a diagnosis. A sudden weakness, numbness or droop on one side is an emergency.
   Paused after surgery until the member records their surgical team's go-ahead. Myo never suggests medicines,
   hormones or peptides, and never tries to change anyone's handedness. */
(function () {
  'use strict';
  const { esc, icon, pill, dayKey, fmtDate } = OS;
  const uid = () => (OS.uid ? OS.uid() : Math.random().toString(36).slice(2, 10));
  const num = (v) => v !== '' && v != null && Number.isFinite(+v);
  const r1 = (v) => Math.round(v * 10) / 10;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const card = (title, aside, body, cls = '') => `<section class="card ${cls}"><div class="card-h"><h2>${title}</h2>${aside ? `<span class="muted small">${aside}</span>` : ''}</div>${body}</section>`;
  const SIDE = { L: 'left', R: 'right' };
  const Cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
  const now = () => performance.now();

  /* ── sources: every claim on the page links to its PubMed record ── */
  const SRC = {
    bishop18: ['Bishop C, Turner A, Read P. Effects of inter-limb asymmetries on physical and sports performance: a systematic review. J Sports Sci 2018', 28767317],
    bishop20: ['Bishop C et al. Comparing the magnitude and direction of asymmetry during the squat, countermovement and drop jump tests in elite youth female soccer players. J Sports Sci 2020', 31354103],
    helme21: ['Helme M et al. Does lower-limb asymmetry increase injury risk in sport? A systematic review. Phys Ther Sport 2021', 33770741],
    croisier08: ['Croisier JL et al. Strength imbalances and prevention of hamstring injury in professional soccer players: a prospective study. Am J Sports Med 2008', 18448578],
    kleim08: ['Kleim JA, Jones TA. Principles of experience-dependent neural plasticity: implications for rehabilitation after brain damage. J Speech Lang Hear Res 2008', 18230848],
    manca17: ['Manca A et al. Cross-education of muscular strength following unilateral resistance training: a meta-analysis. Eur J Appl Physiol 2017', 28936703],
    green18: ['Green LA, Gabriel DA. The cross education of strength and skill following unilateral strength training in the upper and lower limbs. J Neurophysiol 2018', 29668382],
    hendy12: ['Hendy AM, Spittle M, Kidgell DJ. Cross education and immobilisation: mechanisms and implications for injury rehabilitation. J Sci Med Sport 2012', 21924681],
    farthing09: ['Farthing JP et al. Strength training the free limb attenuates strength loss during unilateral immobilization. J Appl Physiol 2009', 19150859],
    magnus13: ['Magnus CR et al. Cross-education for improving strength and mobility after distal radius fractures: a randomized controlled trial. Arch Phys Med Rehabil 2013', 23529145],
    rang04: ['Ranganathan VK et al. From mental power to muscle power: gaining strength by using the mind. Neuropsychologia 2004', 14998709],
    paravlic18: ['Paravlic AH et al. Effects and dose-response relationships of motor imagery practice on strength development in healthy adult populations: a systematic review and meta-analysis. Sports Med 2018', 29541965],
    walker02: ['Walker MP et al. Practice with sleep makes perfect: sleep-dependent motor skill learning. Neuron 2002', 12123620],
    roig12: ['Roig M et al. A single bout of exercise improves motor memory. PLoS One 2012', 22973462],
    szuhany15: ['Szuhany KL et al. A meta-analytic review of the effects of exercise on brain-derived neurotrophic factor. J Psychiatr Res 2015', 25455510],
    gonzalo17: ['Gonzalo-Skok O et al. Single-leg power output and between-limbs imbalances in team-sport players: unilateral versus bilateral combined resistance training. Int J Sports Physiol Perform 2017', 27140680],
    speirs16: ['Speirs DE et al. Unilateral vs. bilateral squat training for strength, sprints, and agility in academy rugby players. J Strength Cond Res 2016', 26200193],
    skarabot16: ['Škarabot J et al. Bilateral deficit in maximal force production. Eur J Appl Physiol 2016', 27582260],
    plisky06: ['Plisky PJ et al. Star Excursion Balance Test as a predictor of lower extremity injury in high school basketball players. J Orthop Sports Phys Ther 2006', 17193868],
    noyes91: ['Noyes FR et al. Abnormal lower limb symmetry determined by function hop tests after anterior cruciate ligament rupture. Am J Sports Med 1991', 1962720],
    hupperets09: ['Hupperets MD et al. Effect of unsupervised home based proprioceptive training on recurrences of ankle sprain: randomised controlled trial. BMJ 2009', 19589822],
    lauersen14: ['Lauersen JB et al. The effectiveness of exercise interventions to prevent sports injuries: a systematic review and meta-analysis of randomised controlled trials. Br J Sports Med 2014', 24100287],
    petersen89: ['Petersen P et al. Grip strength and hand dominance: challenging the 10% rule. Am J Occup Ther 1989', 2750859],
    veale14: ['Veale JF. Edinburgh Handedness Inventory – Short Form: a revised version based on confirmatory factor analysis. Laterality 2014', 23659650],
    oldfield71: ['Oldfield RC. The assessment and analysis of handedness: the Edinburgh inventory. Neuropsychologia 1971', 5146491],
    ruff93: ['Ruff RM, Parker SB. Gender- and age-specific changes in motor speed and eye-hand coordination in adults: normative values for the Finger Tapping and Grooved Pegboard Tests. Percept Mot Skills 1993', 8337069],
    springer07: ['Springer BA et al. Normative values for the unipedal stance test with eyes open and closed. J Geriatr Phys Ther 2007', 19839175],
    bennell98: ['Bennell KL et al. Intra-rater and inter-rater reliability of a weight-bearing lunge measure of ankle dorsiflexion. Aust J Physiother 1998', 11676731],
    kosse15: ['Kosse NM et al. Validity and reliability of gait and postural control analysis using the tri-axial accelerometer of the iPod touch. Ann Biomed Eng 2015', 25549774],
    thieme18: ['Thieme H et al. Mirror therapy for improving motor function after stroke. Cochrane Database Syst Rev 2018', 29993119],
    morton18: ['Morton RW et al. A systematic review, meta-analysis and meta-regression of the effect of protein supplementation on resistance training-induced gains in muscle mass and strength in healthy adults. Br J Sports Med 2018', 28698222],
    avgerinos18: ['Avgerinos KI et al. Effects of creatine supplementation on cognitive function of healthy individuals: a systematic review of randomized controlled trials. Exp Gerontol 2018', 29704637]
  };
  const pm = (k) => `https://pubmed.ncbi.nlm.nih.gov/${SRC[k][1]}/`;
  const short = (k) => { const t = SRC[k][0], a = t.split(/[ ,.]/)[0], y = (t.match(/(19|20)\d\d(?!.*(19|20)\d\d)/) || [''])[0]; return `${a} ${y}`; };
  const cite = (keys) => (keys && keys.length ? ` <span class="sy-cite">(${keys.map((k) => `<a href="${pm(k)}" target="_blank" rel="noopener">${esc(short(k))}</a>`).join('; ')})</span>` : '');
  const EXAMINE = [['Creatine: evidence summary', 'https://examine.com/supplements/creatine/'], ['Protein intake guide', 'https://examine.com/guides/protein-intake/']];

  /* ── the tests ──
     kind: what it measures; limb: arm, leg or trunk; better: 'hi' (more is better) or 'lo';
     gap: percent of the better side, or 'abs' in the test's own unit; ok and flag: Myo's working limits for the gap
     (typical up to ok, worth working on from flag); dom: extra allowance when the non-dominant side is the weaker one,
     because the dominant hand is normally a little stronger and faster. */
  const TESTS = {
    tap: { n: 'Finger tapping', u: 'taps / 10 s', kind: 'dexterity', limb: 'arm', better: 'hi', ok: 10, flag: 20, dom: 5, phone: true, src: ['ruff93'],
      how: 'On this page: tap the pad with your index finger as fast as you can for 10 seconds, one hand, then the other. Rest the hand on the table.' },
    grip: { n: 'Grip strength', u: 'kg', kind: 'strength', limb: 'arm', better: 'hi', ok: 10, flag: 20, dom: 5, src: ['petersen89'],
      how: 'A hand grip meter (dynamometer): sit, elbow bent at a right angle by your side, squeeze as hard as you can for 3 seconds. Best of 3 on each hand, a minute apart.' },
    sway: { n: 'One-leg sway (phone)', u: 'mg', kind: 'balance', limb: 'leg', better: 'lo', ok: 15, flag: 30, phone: true, src: ['kosse15'],
      how: 'On this page: hold the phone flat against your chest with both hands and stand on one leg for 20 seconds. Lower sway is steadier.' },
    stance: { n: 'One-leg stand, eyes closed', u: 's', kind: 'balance', limb: 'leg', better: 'hi', ok: 15, flag: 30, cap: 60, src: ['springer07'],
      how: 'Next to a wall, arms crossed, lift one foot. Start timing when you close your eyes; stop when the foot touches down, the arms uncross or at 60 s. Best of 3. The left result is standing on your left leg.' },
    hop: { n: 'Single-leg hop for distance', u: 'cm', kind: 'power', limb: 'leg', better: 'hi', ok: 10, flag: 15, load: true, src: ['noyes91'],
      how: 'Toes at a line, hop forward as far as you can and land on the same leg. Hold the landing for 2 seconds or it doesn’t count. Measure to the heel, best of 3. Skip it if a knee or ankle hurts.' },
    thop: { n: 'Triple hop for distance', u: 'cm', kind: 'power', limb: 'leg', better: 'hi', ok: 10, flag: 15, load: true, src: ['noyes91'],
      how: 'Three hops in a row on the same leg, as far as you can, holding the last landing for 2 seconds. Measure to the heel, best of 2. Skip it if a knee or ankle hurts.' },
    reach: { n: 'Forward reach on one leg', u: 'cm', kind: 'balance', limb: 'leg', better: 'hi', gap: 'abs', ok: 2, flag: 4, load: true, src: ['plisky06'],
      how: 'Shoes off, stand on one leg with the toes at a line. Reach the other foot straight forward along the floor as far as you can, touch lightly and come back without putting weight on it. Best of 3. The left result is standing on your left leg.' },
    ktw: { n: 'Knee to wall (ankle bend)', u: 'cm', kind: 'mobility', limb: 'leg', better: 'hi', gap: 'abs', ok: 1.5, flag: 3, src: ['bennell98'],
      how: 'Face a wall in a half-kneel, front foot pointing at the wall. Bend the knee to touch the wall with the heel down; slide the foot back until it’s the furthest you can still touch. Measure big toe to wall.' },
    calf: { n: 'Single-leg calf raises', u: 'reps', kind: 'strength', limb: 'leg', better: 'hi', ok: 10, flag: 15, load: true,
      how: 'Fingertips on a wall, on one foot: rise all the way up and down, one every 2 seconds, until you can’t reach full height. Count the full ones.' },
    bridge: { n: 'Single-leg glute bridge', u: 'reps', kind: 'strength', limb: 'leg', better: 'hi', ok: 10, flag: 15, load: true,
      how: 'On your back, one knee bent, the other leg straight in the air. Lift the hips until the body is straight, lower, repeat to the last full rep. The left result is pushing through your left foot.' },
    splank: { n: 'Side plank hold', u: 's', kind: 'strength', limb: 'trunk', better: 'hi', ok: 10, flag: 15, load: true,
      how: 'On one forearm, body in a straight line, until the hips drop. The left result is lying on your left side.' },
    // read from other pages
    valgus: { n: 'Knee tracking (Motion lab)', u: '° inward', kind: 'control', limb: 'leg', better: 'lo', gap: 'abs', ok: 5, flag: 10, from: 'motion',
      how: 'From Motion lab’s overhead squat, or a single-leg squat on each leg: how far each knee drifts inside the foot.' },
    armG: { n: 'Upper arm girth (3D scan)', u: 'cm', kind: 'size', limb: 'arm', better: 'hi', ok: 4, flag: 8, w: 0.5, from: 'bodyscan', how: 'From your 3D body scan.' },
    thighG: { n: 'Thigh girth (3D scan)', u: 'cm', kind: 'size', limb: 'leg', better: 'hi', ok: 4, flag: 8, w: 0.5, from: 'bodyscan', how: 'From your 3D body scan.' },
    calfG: { n: 'Calf girth (3D scan)', u: 'cm', kind: 'size', limb: 'leg', better: 'hi', ok: 4, flag: 8, w: 0.5, from: 'bodyscan', how: 'From your 3D body scan.' }
  };
  const TYPED = ['grip', 'stance', 'hop', 'thop', 'reach', 'ktw', 'calf', 'bridge', 'splank'];

  /* ── Edinburgh Handedness Inventory, short form (Veale 2014): four items, laterality quotient −100 to +100 ── */
  const EHI = [['write', 'Writing'], ['throw', 'Throwing'], ['brush', 'Toothbrush'], ['spoon', 'Spoon']];
  const EHI_A = [[100, 'Right, always'], [50, 'Right, usually'], [0, 'Both equally'], [-50, 'Left, usually'], [-100, 'Left, always']];
  function handedness(P) {
    const v = EHI.map(([k]) => P.ehi && P.ehi[k]).filter(num).map(Number);
    if (v.length < 4) return null;
    const lq = Math.round(v.reduce((a, b) => a + b, 0) / 4);
    return { lq, hand: lq >= 61 ? 'R' : lq <= -61 ? 'L' : 'M', label: lq >= 61 ? 'Right-handed' : lq <= -61 ? 'Left-handed' : 'Mixed-handed' };
  }

  /* ── state ── */
  function ensure(s) {
    if (!s.symmetry || typeof s.symmetry !== 'object') s.symmetry = {};
    const S = s.symmetry;
    if (!S.profile || typeof S.profile !== 'object') S.profile = { ehi: {}, foot: '', eye: '', goal: 'even' };
    if (!S.profile.ehi) S.profile.ehi = {};
    if (!Array.isArray(S.tests)) S.tests = [];
    if (!Array.isArray(S.practice)) S.practice = [];
    if (!Array.isArray(S.skills)) S.skills = [];
    if (!S.ticks || typeof S.ticks !== 'object') S.ticks = {};
    return S;
  }
  const domHand = (s) => { const H = handedness(ensure(s).profile); return H && H.hand !== 'M' ? H.hand : null; };
  const domFoot = (s) => ((ensure(s).profile.foot === 'L' || ensure(s).profile.foot === 'R') ? ensure(s).profile.foot : null);
  const domOf = (s, limb) => (limb === 'arm' ? domHand(s) : limb === 'leg' ? domFoot(s) : null);
  const recovering = (s) => { const R = OS.procedure ? OS.procedure.recovery(s) : null; return R && R.phase === 'recovering' ? R : null; };

  /* ── the gap between sides ── */
  function gapOf(T, L, R, dom, goal) {
    if (!num(L) || !num(R)) return null;
    L = +L; R = +R;
    const hi = Math.max(L, R), lo = Math.min(L, R);
    const weak = L === R ? null : T.better === 'hi' ? (L < R ? 'L' : 'R') : (L > R ? 'L' : 'R');
    const v = T.gap === 'abs' ? hi - lo : hi > 0 ? ((hi - lo) / hi) * 100 : 0;
    // the better side's performance taken as 100%: how far the weaker side reaches
    const share = T.better === 'hi' ? (hi > 0 ? (lo / hi) * 100 : 100) : (hi > 0 ? (lo / hi) * 100 : 100);
    let ok = T.ok, flag = T.flag;
    const nonDomWeaker = dom && weak && weak !== dom;
    if (nonDomWeaker && T.dom) { ok += T.dom; flag += T.dom; }
    // a one-sided sport: the dominant arm's edge is part of the sport, so only a big gap or a weaker dominant arm counts
    if (goal === 'sport' && T.limb === 'arm' && nonDomWeaker) { ok += 10; flag += 10; }
    const status = v <= ok ? 'good' : v < flag ? 'warn' : 'bad';
    return { v: r1(v), weak, share: Math.round(share), ok, flag, status, expected: nonDomWeaker && status === 'good' && v > 0 };
  }
  function partScore(g) {
    const v = g.v, ok = g.ok, flag = g.flag;
    if (v <= ok) return 100;
    if (v <= flag) return 100 - (30 * (v - ok)) / (flag - ok);
    if (v <= 2 * flag) return 70 - (50 * (v - flag)) / flag;
    return Math.max(0, 20 - (20 * (v - 2 * flag)) / flag);
  }

  /* ── every left-right measure Myo has, newest of each, as of a day ── */
  function measures(s, asOf) {
    const S = ensure(s), P = S.profile, out = {}, until = asOf || dayKey();
    const put = (t, L, R, d, src, go, extra) => {
      const T = TESTS[t]; if (!T || !num(L) || !num(R) || (d && d > until)) return;
      if (out[t] && d && out[t].d && d < out[t].d) return;
      out[t] = { t, L: +L, R: +R, d, src, go, extra: extra || null, g: gapOf(T, L, R, domOf(s, T.limb), P.goal) };
    };
    S.tests.forEach((x) => { if (x && x.t && x.d) put(x.t, x.L, x.R, x.d, 'Symmetry lab', 'symmetry', x.extra); });
    // 3D body scan girths [left, right]
    try {
      if (OS.bodyscan && OS.bodyscan.latest) {
        const c = OS.bodyscan.latest(s);
        if (c && c.lr) [['arm', 'armG'], ['thigh', 'thighG'], ['calf', 'calfG']].forEach(([k, t]) => { const v = c.lr[k]; if (v && num(v[0]) && num(v[1])) put(t, v[0], v[1], c.d || null, '3D body scan', 'bodyscan'); });
      }
    } catch { /* no scan */ }
    // Motion lab: knees in an overhead squat, or one single-leg squat on each leg within two weeks
    const log = ((s.motion && s.motion.log) || []).filter((l) => l && l.src !== 'demo' && l.d && l.data && String(l.d).slice(0, 10) <= until);
    const ohs = log.filter((l) => l.test === 'ohs' && num(l.data.vL) && num(l.data.vR)).pop();
    if (ohs) put('valgus', r1(ohs.data.vL), r1(ohs.data.vR), String(ohs.d).slice(0, 10), 'Motion lab', 'motion', { test: 'Overhead squat' });
    const sl = (side) => log.filter((l) => l.test === 'sls' && l.data.stance === side && num(side === 'left' ? l.data.vL : l.data.vR)).pop();
    const a = sl('left'), b = sl('right');
    if (a && b) {
      const da = String(a.d).slice(0, 10), db = String(b.d).slice(0, 10), gapDays = Math.abs(Date.parse(da) - Date.parse(db)) / 864e5;
      const d = da > db ? da : db;
      if (gapDays <= 14 && (!out.valgus || d >= out.valgus.d)) { delete out.valgus; put('valgus', r1(a.data.vL), r1(b.data.vR), d, 'Motion lab', 'motion', { test: 'Single-leg squat' }); }
    }
    // only measures from the last 6 months count
    const d0 = dayKey(OS.addDays(new Date(`${until}T12:00:00`), -183));
    Object.keys(out).forEach((k) => { if (out[k].d && out[k].d < d0) delete out[k]; });
    return out;
  }
  function score(s, asOf) {
    const M = Object.values(measures(s, asOf)).filter((m) => m.g);
    if (M.length < 2) return { score: null, n: M.length, M };
    let w = 0, t = 0;
    M.forEach((m) => { const k = TESTS[m.t].w || 1; w += k; t += k * partScore(m.g); });
    return { score: Math.round(t / w), n: M.length, M };
  }
  // the score on each day a test was saved, for Insights
  function history(s) {
    const days = [...new Set(ensure(s).tests.map((x) => x && x.d).filter(Boolean))].sort();
    return days.map((d) => ({ d, v: score(s, d).score })).filter((x) => x.v != null);
  }
  const gapsToWork = (s) => Object.values(measures(s)).filter((m) => m.g && m.g.status !== 'good').sort((a, b) => partScore(a.g) - partScore(b.g));

  /* ── the plan: each gap worth working on becomes training aimed at the weaker side ── */
  const ACT = {
    legs: { title: 'Single-leg strength, weaker side first', ex: ['split-squat', 'single-leg-rdl', 'step-up', 'single-leg-glute-bridge'], days: 2,
      dose: 'Two or three times a week. Start every exercise on the weaker side, do the same reps on the stronger side, then one extra set on the weaker side only.', src: ['gonzalo17', 'speirs16'] },
    calves: { title: 'Single-leg calf work', ex: ['calf-raise'], days: 3, dose: 'Three times a week: 3 sets of single-leg calf raises, weaker side first, same reps on both, slow on the way down.', src: ['gonzalo17'] },
    arms: { title: 'One-arm strength, weaker side first', ex: ['dumbbell-row', 'dumbbell-shoulder-press', 'hammer-curl', 'farmer-carry'], days: 2,
      dose: 'Two or three times a week with dumbbells, one arm at a time. Weaker arm first, match its reps with the stronger arm, one extra set for the weaker arm.', src: ['gonzalo17'] },
    trunk: { title: 'Side-to-side trunk strength', ex: ['side-plank', 'pallof-press'], days: 3, dose: 'Three times a week: side planks and anti-rotation presses, the weaker side first and held as long as the stronger side.', src: [] },
    balance: { title: 'Single-leg balance training', ex: [], days: 3, dose: 'Three times a week, about 10 minutes: 30-second holds on each leg, eyes open, then eyes closed, then on a cushion. Finish on the less steady leg.', src: ['hupperets09', 'lauersen14'] },
    ankle: { title: 'Ankle bend on the tighter side', ex: ['ankle-rock'], days: 7, dose: 'Every day: 2 sets of 15 slow knee-to-wall rocks on the tighter ankle, 1 set on the other.', src: ['bennell98'] },
    knees: { title: 'Knee control on one leg', ex: ['single-leg-squat', 'step-up'], days: 3, dose: 'Three times a week: slow single-leg squats to a box and step-ups, knee over the middle toes, weaker side first. Film one set in Form check or Motion lab.', src: ['lauersen14'] },
    hands: { title: 'Non-dominant hand skill practice', ex: [], days: 7, dose: 'Every day, about 10 minutes in short blocks: the skills you chose in Retrain. Hard enough that you make some mistakes.', src: ['kleim08', 'walker02'] },
    imagery: { title: 'Mental rehearsal for the weaker side', ex: [], days: 3, dose: 'Three times a week, about 15 minutes: picture slow, hard contractions of the weaker side in detail, 2 or 3 sets of about 25. It adds to training; it doesn’t replace it.', src: ['paravlic18', 'rang04'] },
    retest: { title: 'Retest in 4 weeks', ex: [], days: 0, dose: 'The same tests, at the same time of day, in the same shoes, with the same warm-up.', src: [] }
  };
  function actionFor(T) {
    if (T.kind === 'dexterity') return 'hands';
    if (T.kind === 'balance') return 'balance';
    if (T.kind === 'mobility') return 'ankle';
    if (T.kind === 'control') return 'knees';
    if (T.limb === 'arm') return 'arms';
    if (T.limb === 'trunk') return 'trunk';
    return T === TESTS.calf || T === TESTS.calfG ? 'calves' : 'legs';
  }
  function plan(s) {
    const S = ensure(s), R = recovering(s);
    if (R) return { paused: true, rec: R, items: [] };
    const G = gapsToWork(s), by = {};
    G.forEach((m) => { const k = actionFor(TESTS[m.t]); (by[k] = by[k] || []).push(m); });
    const items = Object.keys(ACT).filter((k) => by[k]).map((k) => ({ id: k, ...ACT[k], why: by[k] }));
    if (items.some((i) => ['legs', 'arms', 'calves', 'trunk'].includes(i.id))) items.push({ id: 'imagery', ...ACT.imagery, why: [] });
    if (S.skills.length && !items.some((i) => i.id === 'hands')) items.push({ id: 'hands', ...ACT.hands, why: [] });
    const last = S.tests.map((x) => x.d).sort().pop();
    if (items.length) items.push({ id: 'retest', ...ACT.retest, why: [], due: last ? dayKey(OS.addDays(new Date(`${last}T12:00:00`), 28)) : null });
    return { paused: false, items, n: Object.keys(measures(s)).length };
  }

  /* ── phone tests: pure maths, so they can be checked without a phone ── */
  // taps: times in ms from the first tap; the first 10 s count
  function tapStats(times, dur = 10000) {
    const T = times.filter((t) => t >= 0 && t <= dur);
    const iv = T.slice(1).map((t, i) => t - T[i]).filter((x) => x > 0);
    const m = iv.length ? iv.reduce((a, b) => a + b, 0) / iv.length : null;
    const sd = iv.length > 1 ? Math.sqrt(iv.reduce((a, b) => a + (b - m) ** 2, 0) / (iv.length - 1)) : null;
    return { taps: T.length, cv: m && sd != null ? r1((sd / m) * 100) : null, rate: m ? r1(1000 / m) : null };
  }
  // sway: samples {t (ms), x, y, z} of movement acceleration in m/s², phone flat on the chest (y up the screen);
  // root mean square of the two horizontal axes after the first second, in milli-g
  function swayStats(samples, held) {
    const S = samples.filter((p) => p.t >= 1000 && (held == null || p.t <= held * 1000));
    if (S.length < 20) return null;
    const mx = S.reduce((a, p) => a + p.x, 0) / S.length, mz = S.reduce((a, p) => a + p.z, 0) / S.length;
    const ms = S.reduce((a, p) => a + (p.x - mx) ** 2 + (p.z - mz) ** 2, 0) / S.length;
    const dur = (S[S.length - 1].t - S[0].t) / 1000;
    return { mg: Math.round((Math.sqrt(ms) / 9.80665) * 1000 * 10) / 10, n: S.length, hz: dur > 0 ? Math.round(S.length / dur) : null };
  }

  /* ── run-time state for the phone tests (lives across re-renders of this page) ── */
  const SY = { tab: 'sides', open: '', tap: { hand: 'R', phase: 'idle', times: [], t0: 0, res: {} }, sway: { leg: 'R', phase: 'idle', samples: [], t0: 0, res: {}, eyes: 'open' } };
  const TABS = [['sides', 'Your sides'], ['test', 'Test'], ['plan', 'Plan'], ['retrain', 'Retrain'], ['how', 'How it works']];

  /* ── chart: each side as a share of the better side, so tests in different units sit together ── */
  function chart(s, M) {
    const rows = M.filter((m) => m.g);
    if (!rows.length) return '<p class="muted small">No left and right results yet. Start with the tests on the Test tab.</p>';
    // each side as a share of the better side (100%), so tests in different units sit together
    const share = (m, side) => { const T = TESTS[m.t], v = m[side], o = m[side === 'L' ? 'R' : 'L'], hi = Math.max(v, o), lo = Math.min(v, o); return Math.round((T.better === 'hi' ? (hi > 0 ? v / hi : 1) : (v > 0 ? lo / v : 1)) * 100); };
    const body = rows.map((m) => {
      const T = TESTS[m.t], D = domOf(s, T.limb), l = share(m, 'L'), r = share(m, 'R');
      const mark = (sd) => `${D === sd ? ' <abbr title="Dominant side">D</abbr>' : ''}${m.g.weak === sd && m.g.status !== 'good' ? ' <span title="Weaker side, worth working on">▼</span>' : ''}`;
      const tip = `${T.n}: left ${r1(m.L)}, right ${r1(m.R)} ${T.u}. ${m.g.weak ? `${Cap(SIDE[m.g.weak])} side weaker by ${m.g.v}${T.gap === 'abs' ? ` ${T.u}` : '%'}` : 'Even'}.`;
      return `<div class="sy-bf-row" title="${esc(tip)}"><span class="sy-bf-lab">${esc(T.n)}</span>
        <span class="sy-bf-l"><b class="num">${r1(m.L)}${mark('L')}</b><span class="sy-bf-track"><i style="width:${l}%"></i></span></span>
        <span class="sy-bf-r"><span class="sy-bf-track"><i style="width:${r}%"></i></span><b class="num">${r1(m.R)}${mark('R')}</b></span></div>`;
    }).join('');
    return `<div class="sy-bf" role="group" aria-label="Left and right results"><div class="sy-bf-row sy-bf-hd" aria-hidden="true"><span class="sy-bf-lab"></span><span class="sy-bf-l"><b>Left</b></span><span class="sy-bf-r"><b>Right</b></span></div>${body}</div>
      <p class="fine">Each bar is that side as a share of the better side, so tests in different units can sit together; the numbers are your results. D marks your dominant side and ▼ a weaker side worth working on. Hover a row for the gap.</p>`;
  }
  function table(s, M) {
    if (!M.length) return '';
    return `<div class="tbl-wrap"><table class="tbl compact sy-tbl"><thead><tr><th>Test</th><th class="r">Left</th><th class="r">Right</th><th class="r">Gap</th><th>Weaker</th><th></th><th>From</th></tr></thead><tbody>${M.map((m) => {
      const T = TESTS[m.t], g = m.g, D = domOf(s, T.limb);
      const gap = `${g.v}${T.gap === 'abs' ? ` ${T.u.replace(/ inward$/, '')}` : '%'}`;
      const st = g.status === 'good' ? pill('good', g.expected ? 'Expected' : 'Typical') : g.status === 'warn' ? pill('warn', 'Watch') : pill('bad', 'Work on it');
      return `<tr><td>${esc(T.n)}<span class="muted small"> · ${esc(T.u)}</span></td><td class="r num">${r1(m.L)}${D === 'L' ? ' <abbr title="Dominant side">D</abbr>' : ''}</td><td class="r num">${r1(m.R)}${D === 'R' ? ' <abbr title="Dominant side">D</abbr>' : ''}</td><td class="r num">${esc(gap)}</td><td>${g.weak ? `${SIDE[g.weak]}${D && g.weak !== D ? ' (non-dominant)' : D ? ' (dominant)' : ''}` : 'even'}</td><td>${st}</td><td class="small">${m.go && m.go !== 'symmetry' ? `<a href="#${m.go}">${esc(m.src)}</a>` : esc(m.src)}${m.d ? ` · ${esc(fmtDate(m.d))}` : ''}</td></tr>`;
    }).join('')}</tbody></table></div>`;
  }

  const stroke = () => `<p class="banner bad sy-stroke" role="note">${icon('sos', 15)} <b>A sudden weakness, numbness or droop on one side, or sudden trouble speaking or seeing, is an emergency.</b> Call emergency services now; don’t test or train it. <a href="#emergency">Emergency</a></p>`;

  /* ── tabs ── */
  function sidesTab(s) {
    const S = ensure(s), P = S.profile, H = handedness(P), sc = score(s), M = Object.values(sc.M).sort((a, b) => partScore(a.g) - partScore(b.g));
    const sel = (k) => `<label class="field"><span>${esc(EHI.find((x) => x[0] === k)[1])}</span><select data-change="sy-ehi" data-k="${k}"><option value="">Choose</option>${EHI_A.map(([v, l]) => `<option value="${v}" ${String(P.ehi[k]) === String(v) ? 'selected' : ''}>${l}</option>`).join('')}</select></label>`;
    const work = M.filter((m) => m.g.status !== 'good');
    return `<div class="grid g-2">
      ${card(`${icon('mirror', 16)} Your sides`, H ? `Laterality quotient ${H.lq > 0 ? '+' : ''}${H.lq}` : '', `
        <p class="small">${H ? `<b>${H.label}</b>` : 'Which hand do you use for each of these?'}${domFoot(s) ? ` · <b>${SIDE[domFoot(s)]}-footed</b>` : ''}${P.eye ? ` · <b>${SIDE[P.eye]} eye</b> leads` : ''}</p>
        <div class="form-grid sy-ehi">${EHI.map(([k]) => sel(k)).join('')}</div>
        <div class="form-grid">
          <label class="field"><span>Foot you kick a ball with</span><select data-change="sy-prof" data-k="foot"><option value="">Choose</option><option value="R" ${P.foot === 'R' ? 'selected' : ''}>Right</option><option value="L" ${P.foot === 'L' ? 'selected' : ''}>Left</option></select></label>
          <label class="field"><span>Eye that leads</span><select data-change="sy-prof" data-k="eye"><option value="">Not checked</option><option value="R" ${P.eye === 'R' ? 'selected' : ''}>Right</option><option value="L" ${P.eye === 'L' ? 'selected' : ''}>Left</option></select></label>
          <label class="field"><span>Your aim</span><select data-change="sy-prof" data-k="goal"><option value="even" ${P.goal !== 'sport' ? 'selected' : ''}>Even out both sides</option><option value="sport" ${P.goal === 'sport' ? 'selected' : ''}>One-sided sport: keep my dominant arm’s edge</option></select></label>
        </div>
        <p class="fine">Eye check: make a small triangle with your hands at arm’s length around a distant object, then close one eye. The eye that still sees the object in the triangle leads. Handedness by the Edinburgh inventory short form${cite(['veale14', 'oldfield71'])}.</p>`)}
      ${card('Symmetry score', sc.score != null ? `${sc.n} tests` : '', sc.score != null ? `
        <div class="sy-score"><b class="num">${sc.score}</b><span>/100</span></div>
        <p class="small">${work.length ? `${work.length} gap${work.length === 1 ? '' : 's'} worth working on: ${work.slice(0, 3).map((m) => `${esc(TESTS[m.t].n.toLowerCase())} (${SIDE[m.g.weak]} weaker)`).join(', ')}.` : 'Every gap is within the typical range.'}</p>
        <div class="row"><button class="btn sm" data-act="sy-tab" data-t="plan">See the plan</button><button class="btn ghost sm" data-act="sy-tab" data-t="test">Test again</button></div>
        <p class="fine">100 means every gap is within the typical range. Myo calls a gap typical up to about 10% (a little more when your non-dominant hand is the weaker one) and worth working on from about 15%. These are working limits, not proven injury thresholds: studies disagree on how much asymmetry matters${cite(['bishop18', 'helme21'])}.</p>` : `<p class="small">Run at least two tests to get a score. Four good ones to start: finger tapping and one-leg sway on this phone, grip strength if you have a grip meter, and the single-leg calf raise.</p><button class="btn sm" data-act="sy-tab" data-t="test">Start testing</button>`)}
    </div>
    ${card('Left and right', M.length ? `${M.length} measures` : '', `${chart(s, M)}${table(s, M)}`)}
    ${stroke()}`;
  }

  function tapPanel() {
    const T = SY.tap, other = T.hand === 'L' ? 'R' : 'L', res = T.res;
    const pad = T.phase === 'run' ? `<b class="num" id="sy-tap-n">${T.times.length}</b><span id="sy-tap-left">10.0 s</span>` : T.phase === 'done' ? `<b class="num">${res[T.hand] ? res[T.hand].taps : 0}</b><span>${Cap(SIDE[T.hand])} hand done. ${res[other] ? 'Both hands done: save below.' : `Now the ${SIDE[other]} hand.`}</span>` : `<b>Tap to start</b><span>${Cap(SIDE[T.hand])} index finger, as fast as you can for 10 seconds.</span>`;
    return `<div class="seg" role="group" aria-label="Hand"><button class="${T.hand === 'L' ? 'on' : ''}" data-act="sy-tap-hand" data-h="L" aria-pressed="${T.hand === 'L'}">Left hand</button><button class="${T.hand === 'R' ? 'on' : ''}" data-act="sy-tap-hand" data-h="R" aria-pressed="${T.hand === 'R'}">Right hand</button></div>
      <button class="fn-pad sy-pad ${T.phase}" id="sy-pad" type="button" aria-live="polite">${pad}</button>
      <p class="small">${['L', 'R'].map((h) => `${Cap(SIDE[h])}: ${res[h] ? `<b class="num">${res[h].taps}</b> taps${res[h].cv != null ? `, rhythm varies ${res[h].cv}%` : ''}` : '—'}`).join(' · ')}</p>
      <div class="row"><button class="btn sm" data-act="sy-tap-save" ${res.L && res.R ? '' : 'disabled'}>Save both hands</button>${res.L || res.R ? '<button class="btn ghost sm" data-act="sy-tap-reset">Start over</button>' : ''}</div>`;
  }
  function swayPanel() {
    const W = SY.sway, other = W.leg === 'L' ? 'R' : 'L', res = W.res;
    const has = typeof DeviceMotionEvent !== 'undefined';
    const body = W.phase === 'count' ? `<b class="num" id="sy-sw-t">3</b><span>Lift the ${SIDE[W.leg] === 'left' ? 'right' : 'left'} foot and hold still.</span>`
      : W.phase === 'run' ? `<b class="num" id="sy-sw-t">20</b><span>Standing on your ${SIDE[W.leg]} leg. Tap if your foot touches down.</span>`
      : W.phase === 'done' && W.err ? `<b>Couldn’t measure</b><span>${esc(W.err)}</span>`
      : W.phase === 'done' ? `<b class="num">${res[W.leg] ? res[W.leg].mg : '—'} mg</b><span>${Cap(SIDE[W.leg])} leg done${res[W.leg] && res[W.leg].held < 20 ? `, foot down at ${res[W.leg].held} s` : ''}. ${res[other] ? 'Both legs done: save below.' : `Now the ${SIDE[other]} leg.`}</span>`
      : `<b>Start</b><span>Phone flat against your chest, screen out, both hands on it. Stand next to a wall. A 3-second count, then 20 seconds on your ${SIDE[W.leg]} leg.</span>`;
    return `${has ? '' : '<p class="small muted">This device has no motion sensors. Open Myo on your phone, or use the one-leg stand with a timer below.</p>'}
      <div class="row"><div class="seg" role="group" aria-label="Leg"><button class="${W.leg === 'L' ? 'on' : ''}" data-act="sy-sw-leg" data-l="L" aria-pressed="${W.leg === 'L'}">Left leg</button><button class="${W.leg === 'R' ? 'on' : ''}" data-act="sy-sw-leg" data-l="R" aria-pressed="${W.leg === 'R'}">Right leg</button></div>
      <div class="seg" role="group" aria-label="Eyes"><button class="${W.eyes === 'open' ? 'on' : ''}" data-act="sy-sw-eyes" data-e="open">Eyes open</button><button class="${W.eyes === 'closed' ? 'on' : ''}" data-act="sy-sw-eyes" data-e="closed">Eyes closed</button></div></div>
      <button class="fn-pad sy-pad ${W.phase}" data-act="sy-sw-go" type="button" aria-live="polite" ${has ? '' : 'disabled'}>${body}</button>
      <p class="small">${['L', 'R'].map((h) => `${Cap(SIDE[h])}: ${res[h] ? `<b class="num">${res[h].mg}</b> mg${res[h].held < 20 ? ` (${res[h].held} s)` : ''}` : '—'}`).join(' · ')}</p>
      <div class="row"><button class="btn sm" data-act="sy-sw-save" ${res.L && res.R ? '' : 'disabled'}>Save both legs</button>${res.L || res.R ? '<button class="btn ghost sm" data-act="sy-sw-reset">Start over</button>' : ''}</div>`;
  }
  function testTab(s) {
    const S = ensure(s), R = recovering(s), M = measures(s);
    const last = (t) => { const m = M[t]; return m ? `L ${r1(m.L)} · R ${r1(m.R)} ${TESTS[t].u}, ${fmtDate(m.d)}` : 'not tested'; };
    if (R) return `${card(`${icon('alert', 16)} Tests paused`, '', `<p class="small">You are recovering from ${esc(R.name || 'your procedure')}${R.daysSince != null ? ` (day ${R.daysSince})` : ''}. Hops, one-leg tests and strength tests load the healing area, so Myo pauses them until you record that your surgical team has cleared you to train, ${esc(OS.procedure.where ? OS.procedure.where() : 'in Procedure care')}. Follow the rehab plan your team gave you.</p>`)}${stroke()}`;
    const typed = TYPED.map((t) => { const T = TESTS[t]; return `<details class="sy-test" ${SY.open === t ? 'open' : ''}><summary><b>${esc(T.n)}</b> <span class="muted small">${esc(last(t))}</span></summary>
      <p class="small">${esc(T.how)}${cite(T.src)}</p>
      <form data-submit="sy-typed" data-t="${t}" class="form-grid"><label class="field"><span>Left (${esc(T.u)})</span><input name="L" type="number" min="0" max="${T.cap || 999}" step="0.1" inputmode="decimal" required></label><label class="field"><span>Right (${esc(T.u)})</span><input name="R" type="number" min="0" max="${T.cap || 999}" step="0.1" inputmode="decimal" required></label><label class="field"><span>Date</span><input name="d" type="date" value="${dayKey()}" max="${dayKey()}"></label><div class="form-end"><button class="btn sm">Save</button></div></form></details>`; }).join('');
    const hist = S.tests.slice().sort((a, b) => (a.d < b.d ? 1 : -1)).slice(0, 30);
    return `<p class="small">Warm up for 5 minutes first. Test both sides the same way, and stop any test that hurts.</p>
      <div class="grid g-2">
        ${card(`${icon('target', 16)} Finger tapping`, last('tap'), `<p class="small">${esc(TESTS.tap.how)}${cite(TESTS.tap.src)}</p>${tapPanel()}`)}
        ${card(`${icon('motion', 16)} One-leg sway`, last('sway'), `<p class="small">${esc(TESTS.sway.how)}${cite(TESTS.sway.src)}</p>${swayPanel()}`)}
      </div>
      ${card('Typed tests', `${TYPED.filter((t) => M[t]).length} of ${TYPED.length} done`, `<p class="small">Tests with a tape, a timer or a grip meter. Open one to see how to do it.</p>${typed}`)}
      ${card('From other pages', '', `<ul class="sy-from small">
        <li><b>Knee tracking</b> · ${esc(last('valgus'))}. <a href="#motion">Motion lab</a>: an overhead squat, or a single-leg squat on each leg.</li>
        <li><b>Arm, thigh and calf girths</b> · ${esc(M.armG || M.thighG || M.calfG ? 'from your latest scan' : 'no scan yet')}. <a href="#bodyscan">3D body scan</a>.</li>
        <li><b>Form check</b> reads each arm separately on raises and presses filmed from the front: <a href="#ar">Form check</a>.</li></ul>`)}
      ${hist.length ? card('Saved results', `${S.tests.length}`, `<div class="tbl-wrap"><table class="tbl compact"><thead><tr><th>Date</th><th>Test</th><th class="r">Left</th><th class="r">Right</th><th></th></tr></thead><tbody>${hist.map((x) => `<tr><td class="num">${esc(fmtDate(x.d))}</td><td>${esc((TESTS[x.t] || { n: x.t }).n)}${x.extra && x.extra.eyes ? ` <span class="muted small">eyes ${esc(x.extra.eyes)}</span>` : ''}</td><td class="r num">${r1(x.L)}</td><td class="r num">${r1(x.R)}</td><td class="r"><button class="link small" data-act="sy-del" data-id="${esc(x.id)}" aria-label="Delete this result">Delete</button></td></tr>`).join('')}</tbody></table></div>`) : ''}
      ${stroke()}`;
  }

  function planTab(s) {
    const S = ensure(s), PL = plan(s), k = dayKey(), tk = S.ticks[k] || {};
    if (PL.paused) return `${card(`${icon('alert', 16)} Plan paused`, '', `<p class="small">You are recovering from ${esc(PL.rec.name || 'your procedure')}${PL.rec.daysSince != null ? ` (day ${PL.rec.daysSince})` : ''}. Myo won’t plan training until you record that your surgical team has cleared you to train, ${esc(OS.procedure.where ? OS.procedure.where() : 'in Procedure care')}.</p>
      <p class="small">If one arm or leg can’t be trained, training the other side helped keep strength in it in studies (cross-education)${cite(['farthing09', 'magnus13', 'hendy12'])}. Ask your surgeon or physiotherapist whether that’s right for you before you try it.</p>`)}${nutrition()}${stroke()}`;
    if (!PL.items.length) return `${card('Plan', '', PL.n ? '<p class="small">Every gap Myo has is within the typical range, so there’s nothing to even out. Keep training both sides and retest in a month. To keep improving your non-dominant hand anyway, pick skills on the Retrain tab.</p>' : '<p class="small">Run a few tests first: the plan is built from your own gaps.</p><button class="btn sm" data-act="sy-tab" data-t="test">Start testing</button>')}${nutrition()}${stroke()}`;
    const week = []; for (let i = 0; i < 7; i++) { const d = dayKey(OS.addDays(new Date(), -i)); week.push(S.ticks[d] || {}); }
    const items = PL.items.map((it) => {
      const done = week.filter((w) => w[it.id]).length;
      const why = it.why.map((m) => { const T = TESTS[m.t]; return `${esc(T.n)}: ${SIDE[m.g.weak]} weaker by ${m.g.v}${T.gap === 'abs' ? ` ${esc(T.u.replace(/ inward$/, ''))}` : '%'}`; }).join(' · ');
      const ex = it.ex.map((id) => OS.exlib && OS.exlib.byId(id)).filter(Boolean);
      return `<li class="sy-item"><label class="sy-tick"><input type="checkbox" data-change="sy-tick" data-id="${it.id}" ${tk[it.id] ? 'checked' : ''} ${it.id === 'retest' ? 'disabled' : ''}> <b>${esc(it.title)}</b></label>
        ${why ? `<p class="small muted">${why}</p>` : ''}<p class="small">${esc(it.dose)}${it.due ? ` Due ${esc(fmtDate(it.due))}.` : ''}${cite(it.src)}</p>
        ${ex.length ? `<p class="small">${ex.map((e) => `<span class="chip-btn">${esc(e.name)}</span>`).join(' ')} <button class="link small" data-act="sy-add" data-id="${it.id}">Add to today’s session</button></p>` : ''}
        ${it.days ? `<p class="fine">This week: ${done} of ${it.days} day${it.days === 1 ? '' : 's'}</p>` : ''}</li>`;
    }).join('');
    return `${card(`${icon('target', 16)} Your plan`, `${PL.items.length - 1} part${PL.items.length === 2 ? '' : 's'}`, `<p class="small">Built from the gaps worth working on. Tick each part on the days you do it.</p><ol class="sy-plan">${items}</ol>
      <p class="fine">Training one side on its own evened out the legs better than two-legged training in a trial with basketball players${cite(['gonzalo17'])}; the extra sets for the weaker side follow that idea. Two-legged lifts still build strength well, so keep them too${cite(['speirs16'])}. Keep the stronger side training: the aim is to bring the weaker side up, not the stronger side down.</p>`)}
      ${nutrition()}${stroke()}`;
  }
  function nutrition() {
    return card('Supplements, peptides and drugs', '', `<p class="small"><b>No supplement, peptide or drug evens out your two sides; practice and training do.</b> Getting enough protein supports the strength you gain from training${cite(['morton18'])}. For creatine, trials on memory and thinking are mixed${cite(['avgerinos18'])}.</p>
      <p class="small">Clinics online sell compounded peptides such as sermorelin and NAD+ shots as performance treatments. These are prescription treatments: Myo doesn’t recommend, start or dose them, and none has been shown to fix a left-right imbalance. If you’re considering one, talk with your own doctor.</p>
      <p class="fine">Further reading on supplement evidence: ${EXAMINE.map(([l, u]) => `<a href="${u}" target="_blank" rel="noopener">${esc(l)}</a>`).join(' · ')} (Examine.com, an independent research summary site).</p>`);
  }

  const SKILLS = [['write', 'Writing', 'A sentence a day with the non-dominant hand: slowly and neatly first, then a little faster.'], ['brush', 'Brushing teeth', 'Every morning and night with the non-dominant hand.'], ['eat', 'Eating', 'One meal a day with the fork or spoon in the non-dominant hand.'],
    ['throw', 'Throw and catch', 'Against a wall, 5 minutes: underarm first, then overarm.'], ['dribble', 'Dribbling', 'A ball, standing then walking, non-dominant hand or foot only.'], ['mouse', 'Mouse', 'Switch the mouse to the other side for an hour of easy work.'],
    ['kick', 'Kicking', 'Pass a ball against a wall with the other foot, 5 minutes.'], ['tap', 'Tapping drill', 'Three 10-second tapping rounds with the non-dominant hand on the Test tab.'], ['sport', 'Your sport skill', 'A skill from your sport, done on the non-dominant side at an easy pace.']];
  function retrainTab(s) {
    const S = ensure(s), k = dayKey(), D = domHand(s), nd = D ? (D === 'R' ? 'L' : 'R') : null;
    const taps = S.tests.filter((x) => x.t === 'tap' && num(x.L) && num(x.R)).sort((a, b) => (a.d < b.d ? -1 : 1));
    const prog = nd && taps.length ? taps.map((x) => ({ d: x.d, v: Math.round((x[nd] / Math.max(1, x[D])) * 100) })) : [];
    const d7 = dayKey(OS.addDays(new Date(), -6)), wk = S.practice.filter((p) => p.d >= d7), mins = wk.reduce((a, p) => a + (+p.min || 0), 0);
    const days = new Set(wk.map((p) => p.d)).size;
    const weeks = []; for (let i = 7; i >= 0; i--) { const a = dayKey(OS.addDays(new Date(), -7 * i - 6)), b = dayKey(OS.addDays(new Date(), -7 * i)); weeks.push(S.practice.filter((p) => p.d >= a && p.d <= b).reduce((x, p) => x + (+p.min || 0), 0)); }
    const mx = Math.max(30, ...weeks);
    const bars = `<svg viewBox="0 0 320 90" class="sy-wk" role="img" aria-label="Practice minutes per week, last 8 weeks">${weeks.map((m, i) => `<g><title>${m} minutes</title><rect x="${8 + i * 39}" y="${70 - (m / mx) * 60}" width="28" height="${Math.max(1, (m / mx) * 60)}" rx="4" class="sy-L"/><text x="${22 + i * 39}" y="84" text-anchor="middle" class="sy-v">${m}</text></g>`).join('')}</svg>`;
    const R = recovering(s);
    return `<div class="grid g-2">
      ${card(`${icon('neural', 16)} Retrain your non-dominant side`, nd ? `Non-dominant: ${SIDE[nd]} hand` : '', `
        <p class="small">Practice makes the non-dominant hand and leg faster, steadier and stronger, and some of what one side learns carries across to the other${cite(['manca17', 'green18'])}. It doesn’t switch which hand leads, and Myo never tries to change your handedness.</p>
        <p class="small"><b>Pick the skills you’ll practise:</b></p>
        <div class="sy-skills">${SKILLS.map(([id, n, h]) => `<label class="sy-skill"><input type="checkbox" data-change="sy-skill" data-id="${id}" ${S.skills.includes(id) ? 'checked' : ''}> <b>${esc(n)}</b> <span class="muted small">${esc(h)}</span></label>`).join('')}</div>
        <form data-submit="sy-practice" class="form-grid"><label class="field"><span>Skill</span><select name="skill">${SKILLS.filter(([id]) => !S.skills.length || S.skills.includes(id)).map(([id, n]) => `<option value="${id}">${esc(n)}</option>`).join('')}</select></label>
          <label class="field"><span>Minutes</span><input name="min" type="number" min="1" max="180" value="10" inputmode="numeric" required></label>
          <label class="field"><span>How hard</span><select name="hard"><option value="1">Too easy</option><option value="2" selected>Just right: some mistakes</option><option value="3">Too hard</option></select></label>
          <div class="form-end"><button class="btn sm">Log practice</button></div></form>
        <p class="small">This week: <b class="num">${mins}</b> minutes on <b class="num">${days}</b> day${days === 1 ? '' : 's'}.${wk.length && wk.filter((p) => +p.hard === 1).length > wk.length / 2 ? ' Most sessions felt too easy: make them harder (faster, smaller targets, eyes off the hand).' : wk.length && wk.filter((p) => +p.hard === 3).length > wk.length / 2 ? ' Most sessions felt too hard: slow down until you make only a few mistakes.' : ''}</p>${bars}`)}
      ${card('Non-dominant hand progress', prog.length ? `${prog.length} tapping test${prog.length === 1 ? '' : 's'}` : '', prog.length ? `
        <p class="small">Your ${SIDE[nd]} hand taps at <b class="num">${prog[prog.length - 1].v}%</b> of your ${SIDE[D]} hand${prog.length > 1 ? `, from ${prog[0].v}% on ${esc(fmtDate(prog[0].d))}` : ''}.</p>
        <ul class="sy-prog small">${prog.slice(-6).map((p) => `<li><span class="num">${esc(fmtDate(p.d))}</span><span class="sy-bar"><i style="width:${clamp(p.v, 0, 120) / 1.2}%"></i></span><b class="num">${p.v}%</b></li>`).join('')}</ul>
        <p class="fine">The dominant hand is usually a little faster${cite(['ruff93'])}, so the aim is to close the gap, not to pass it. Retest weekly at the same time of day.</p>` : `<p class="small">${D ? 'Do the finger tapping test on the Test tab to track your non-dominant hand.' : 'Answer the handedness questions on Your sides, then do the finger tapping test.'}</p>`)}
    </div>
    ${card('How the nervous system rewires with practice', '', `<ul class="bk-how">
      <li><b>Use it and it improves; skip it and it fades.</b> Skills change the brain’s wiring only when practised, and they fade without practice${cite(['kleim08'])}.</li>
      <li><b>Specific, repeated, hard enough.</b> You get better at what you practise, it takes many repetitions over weeks, and practice should be challenging enough to make some mistakes${cite(['kleim08'])}.</li>
      <li><b>Sleep sets it in.</b> After a night’s sleep, a practised finger sequence was about 20% faster with no loss of accuracy; the same hours awake gave no gain${cite(['walker02'])}. Practise in the evening when you can.</li>
      <li><b>A short hard effort after practice.</b> One bout of intense exercise right after practice improved how well a skill was kept a week later${cite(['roig12'])}; exercise also raises BDNF, a growth factor for nerve cells${cite(['szuhany15'])}.${R ? ' <i>Paused while you recover from surgery.</i>' : ''}</li>
      <li><b>Rehearse in your head.</b> Imagining strong contractions built strength in trials, less than real training but more than nothing: about 15 minutes, 3 times a week${cite(['paravlic18', 'rang04'])}.</li>
      </ul>`)}
    ${card('If one side can’t train', '', `<p class="small">Training one limb also made the untrained limb stronger, by about 12% on average across 31 studies${cite(['manca17'])}. With an arm in a cast, training the free arm kept the cast arm’s strength, and after wrist fractures it sped up recovery of strength and movement${cite(['farthing09', 'magnus13'])}. After an injury or surgery, ask your doctor or physiotherapist before you do this.</p>
      <p class="small">Mirror therapy, where a mirror makes the moving hand look like the other one, is a clinical treatment after stroke with moderate-quality evidence${cite(['thieme18'])}. Do it with a therapist.</p>`)}
    ${stroke()}`;
  }

  function howTab() {
    return `${card('How it works', '', `<ul class="bk-how">
      <li><b>The gap.</b> For each test, the difference between sides as a percentage of the better side (in centimetres or degrees for reach, ankle bend and knee tracking). The weaker side is the lower score, or the higher one where less is better (sway, knee drift).</li>
      <li><b>Typical or worth working on.</b> Myo’s working limits: up to about 10% is typical and from about 15% is worth working on. Grip and tapping allow more (worth working on from 20%, and 5 points more again when the non-dominant hand is the weaker one), because the dominant hand is normally ahead: grip was about 13% stronger in right-handers, with left-handers about even${cite(['petersen89'])}. Reach on one leg uses 4 cm, the difference linked to more leg injuries in high-school basketball players${cite(['plisky06'])}. After knee ligament injuries, hop scores under 85% of the other leg were classed as abnormal${cite(['noyes91'])}.</li>
      <li><b>How much it matters.</b> Strength differences have been linked to poorer jumping, kicking and cycling, but only in associative studies${cite(['bishop18'])}. Across 31 studies, the link between leg asymmetry and injury was moderate to low quality and inconsistent${cite(['helme21'])}. In professional footballers, correcting hamstring strength imbalances brought injury rates back to normal${cite(['croisier08'])}. Asymmetry also changes from test to test, so Myo looks across several${cite(['bishop20'])}.</li>
      <li><b>Both legs together.</b> Many people produce less force with both limbs at once than their two single limbs add up to, though it varies from person to person (the bilateral deficit), so single-limb tests are the fair comparison${cite(['skarabot16'])}.</li>
      <li><b>Symmetry score.</b> Each test scores 100 inside the typical range, 70 at the working limit and less beyond it; scan girths count half. Results older than 6 months are left out.</li>
      <li><b>Phone tests.</b> Tapping counts touches in 10 seconds and how much the rhythm varies. Sway uses the phone’s motion sensors: the root mean square of side-to-side and front-to-back movement after the first second, in thousandths of g. Phone accelerometers measure standing sway validly${cite(['kosse15'])}; compare yourself with yourself, on the same phone. Nothing but the numbers is saved.</li>
      <li><b>Not a diagnosis.</b> Training estimates. A new difference between sides with pain, swelling, numbness or tingling needs a clinician, and a sudden one needs emergency care.</li></ul>`)}
      ${card('Sources', `${Object.keys(SRC).length}`, `<ol class="bs-src">${Object.keys(SRC).map((k) => `<li><a href="${pm(k)}" target="_blank" rel="noopener">${esc(SRC[k][0])}</a></li>`).join('')}</ol>`)}
      ${stroke()}`;
  }

  OS.register('symmetry', {
    title: 'Symmetry lab', icon: 'mirror',
    render(s) {
      ensure(s);
      const body = { sides: sidesTab, test: testTab, plan: planTab, retrain: retrainTab, how: howTab }[SY.tab] || sidesTab;
      return `${OS.ui.head('Left, right and the nervous system', 'Symmetry lab', 'Find the differences between your left and right sides, train the weaker side, and build skill on your non-dominant side, with every step linked to its research.')}
        <div class="seg kt-tabs" role="group" aria-label="Symmetry lab">${TABS.map(([k, l]) => `<button class="${SY.tab === k ? 'on' : ''}" data-act="sy-tab" data-t="${k}" aria-pressed="${SY.tab === k}">${l}</button>`).join('')}</div>
        ${body(s)}`;
    },
    mount(root) {
      const pad = root.querySelector('#sy-pad');
      const onDown = (e) => { if (e.isPrimary === false) return; e.preventDefault(); tapHit(); };
      if (pad) pad.addEventListener('pointerdown', onDown);
      return () => { if (pad) pad.removeEventListener('pointerdown', onDown); if (location.hash !== '#symmetry') { stopTap(); stopSway(); } };
    }
  });

  /* ── tapping run-time ── */
  function stopTap() { const T = SY.tap; if (T.iv) clearInterval(T.iv); T.iv = 0; if (T.phase === 'run') T.phase = 'idle'; }
  function tapHit() {
    const T = SY.tap;
    if (T.phase === 'run') { T.times.push(now() - T.t0); const n = document.getElementById('sy-tap-n'); if (n) n.textContent = T.times.length; return; }
    if (T.phase === 'done' && T.res[T.hand] && T.res[T.hand === 'L' ? 'R' : 'L']) return;
    if (T.phase === 'done') T.hand = T.hand === 'L' ? 'R' : 'L';
    T.phase = 'run'; T.times = [0]; T.t0 = now(); OS.render();
    T.iv = setInterval(() => {
      const left = 10 - (now() - T.t0) / 1000, el = document.getElementById('sy-tap-left');
      if (el) el.textContent = `${Math.max(0, left).toFixed(1)} s`;
      if (left <= 0) tapEnd();
    }, 100);
  }
  function tapEnd() { const T = SY.tap; clearInterval(T.iv); T.iv = 0; T.res[T.hand] = tapStats(T.times); T.phase = 'done'; OS.render(); }
  OS.act('sy-tap-hand', (el) => { stopTap(); SY.tap.hand = el.dataset.h; SY.tap.phase = 'idle'; OS.render(); });
  OS.act('sy-tap-reset', () => { stopTap(); SY.tap.res = {}; SY.tap.phase = 'idle'; OS.render(); });
  OS.act('sy-tap-save', () => {
    const r = SY.tap.res; if (!r.L || !r.R) return;
    OS.update((s) => {
      ensure(s).tests.push({ id: uid(), t: 'tap', d: dayKey(), L: r.L.taps, R: r.R.taps, extra: { cvL: r.L.cv, cvR: r.R.cv } });
      // the dominant hand's count also feeds Human function's tapping test (nervous system readiness)
      const D = domHand(s) || (r.L.taps > r.R.taps ? 'L' : 'R');
      if (!s.fn && !s.sample) s.fn = { checkins: [], tests: [], analysis: null, shareNotes: false };   // same shape as Human function makes
      if (s.fn && Array.isArray(s.fn.tests)) s.fn.tests.push({ t: 'tap', v: r[D].taps, d: dayKey() });
    });
    if (OS.logEvent) OS.logEvent('training', 'Finger tapping, both hands', `left ${r.L.taps}, right ${r.R.taps} taps in 10 s`, { route: 'symmetry' });
    SY.tap.res = {}; SY.tap.phase = 'idle'; OS.toast('Saved: finger tapping, both hands.'); OS.render();
  });

  /* ── sway run-time ── */
  function stopSway() { const W = SY.sway; if (W.on) window.removeEventListener('devicemotion', W.on); W.on = null; if (W.iv) clearInterval(W.iv); W.iv = 0; if (W.phase === 'run' || W.phase === 'count') W.phase = 'idle'; }
  function tone(f, ms) { try { const c = SY.ac || (SY.ac = new (window.AudioContext || window.webkitAudioContext)()); const o = c.createOscillator(), g = c.createGain(); o.frequency.value = f; g.gain.value = 0.08; o.connect(g); g.connect(c.destination); o.start(); o.stop(c.currentTime + ms / 1000); } catch { /* no audio */ } }
  async function swayGo() {
    const W = SY.sway;
    if (W.phase === 'run') { swayEnd(r1((now() - W.t0) / 1000)); return; }
    if (W.phase === 'count') return;
    if (W.phase === 'done' && W.res[W.leg] && !W.res[W.leg === 'L' ? 'R' : 'L']) W.leg = W.leg === 'L' ? 'R' : 'L';
    W.err = '';
    if (typeof DeviceMotionEvent === 'undefined') return;
    if (typeof DeviceMotionEvent.requestPermission === 'function') {
      try { const p = await DeviceMotionEvent.requestPermission(); if (p !== 'granted') { W.phase = 'done'; W.err = 'Motion access wasn’t allowed. Allow it in your browser settings and try again.'; OS.render(); return; } } catch { W.phase = 'done'; W.err = 'Motion access wasn’t allowed.'; OS.render(); return; }
    }
    W.samples = []; W.phase = 'count'; W.t0 = now(); OS.render(); tone(660, 120);
    let gx = null, gy = null, gz = null;
    W.on = (e) => {
      if (W.phase !== 'run') return;
      let a = e.acceleration;
      if (!a || a.x == null) {   // no gravity-free signal: take gravity out with a slow running mean
        const g = e.accelerationIncludingGravity; if (!g || g.x == null) return;
        if (gx == null) { gx = g.x; gy = g.y; gz = g.z; }
        gx += 0.02 * (g.x - gx); gy += 0.02 * (g.y - gy); gz += 0.02 * (g.z - gz);
        a = { x: g.x - gx, y: g.y - gy, z: g.z - gz };
      }
      W.samples.push({ t: now() - W.t0, x: +a.x || 0, y: +a.y || 0, z: +a.z || 0 });
    };
    window.addEventListener('devicemotion', W.on);
    W.iv = setInterval(() => {
      const el = document.getElementById('sy-sw-t'), t = (now() - W.t0) / 1000;
      if (W.phase === 'count') { if (el) el.textContent = Math.max(1, Math.ceil(3 - t)); if (t >= 3) { W.phase = 'run'; W.t0 = now(); tone(880, 200); OS.render(); } return; }
      if (el) el.textContent = Math.max(0, Math.ceil(20 - t));
      if (t >= 20) swayEnd(20);
    }, 100);
  }
  function swayEnd(held) {
    const W = SY.sway; const samples = W.samples; stopSway(); tone(1320, 200);
    const st = swayStats(samples, held);
    if (!st) { W.phase = 'done'; W.err = held < 3 ? 'The foot touched down too early to measure. Try again next to a wall.' : 'No motion data arrived. Check that motion access is allowed.'; OS.render(); return; }
    W.res[W.leg] = { mg: st.mg, held: Math.min(20, held), hz: st.hz }; W.phase = 'done'; OS.render();
  }
  OS.act('sy-sw-go', () => { swayGo(); });
  OS.act('sy-sw-leg', (el) => { stopSway(); SY.sway.leg = el.dataset.l; SY.sway.phase = 'idle'; OS.render(); });
  OS.act('sy-sw-eyes', (el) => { stopSway(); SY.sway.eyes = el.dataset.e; SY.sway.res = {}; SY.sway.phase = 'idle'; OS.render(); });
  OS.act('sy-sw-reset', () => { stopSway(); SY.sway.res = {}; SY.sway.phase = 'idle'; OS.render(); });
  OS.act('sy-sw-save', () => {
    const W = SY.sway, r = W.res; if (!r.L || !r.R) return;
    OS.update((s) => { ensure(s).tests.push({ id: uid(), t: 'sway', d: dayKey(), L: r.L.mg, R: r.R.mg, extra: { eyes: W.eyes, heldL: r.L.held, heldR: r.R.held } }); });
    if (OS.logEvent) OS.logEvent('training', 'One-leg sway, both legs', `left ${r.L.mg} mg, right ${r.R.mg} mg, eyes ${W.eyes}`, { route: 'symmetry' });
    W.res = {}; W.phase = 'idle'; OS.toast('Saved: one-leg sway, both legs.'); OS.render();
  });

  /* ── other actions ── */
  OS.act('sy-tab', (el) => { SY.tab = el.dataset.t; OS.render(); window.scrollTo(0, 0); });
  OS.change('sy-ehi', (el) => { const v = el.value; OS.update((s) => { const P = ensure(s).profile; if (v === '') delete P.ehi[el.dataset.k]; else P.ehi[el.dataset.k] = +v; }); });
  OS.change('sy-prof', (el) => { const v = el.value; OS.update((s) => { ensure(s).profile[el.dataset.k] = v; }); });
  OS.act('sy-typed', (f) => {
    const t = f.dataset.t, T = TESTS[t]; if (!T) return;
    const L = +f.elements.L.value, R = +f.elements.R.value, d = f.elements.d.value || dayKey();
    if (!(L >= 0 && R >= 0) || (T.cap && (L > T.cap || R > T.cap))) { OS.toast('Type a result for each side.'); return; }
    if (d > dayKey()) { OS.toast('The date can’t be in the future.'); return; }
    SY.open = t;
    OS.update((s) => { ensure(s).tests.push({ id: uid(), t, d, L: r1(L), R: r1(R) }); });
    if (OS.logEvent) OS.logEvent('training', T.n, `left ${r1(L)}, right ${r1(R)} ${T.u}`, { route: 'symmetry' });
    OS.toast(`Saved: ${T.n.toLowerCase()}.`);
  });
  OS.act('sy-del', (el) => { if (!confirm('Delete this result?')) return; OS.update((s) => { const S = ensure(s); S.tests = S.tests.filter((x) => x.id !== el.dataset.id); }); });
  OS.change('sy-tick', (el) => { const on = !!el.checked; OS.update((s) => { const S = ensure(s), k = dayKey(); S.ticks[k] = S.ticks[k] || {}; if (on) S.ticks[k][el.dataset.id] = true; else delete S.ticks[k][el.dataset.id]; const keep = dayKey(OS.addDays(new Date(), -60)); Object.keys(S.ticks).forEach((d) => { if (d < keep) delete S.ticks[d]; }); }); });
  OS.act('sy-add', (el) => {
    const a = ACT[el.dataset.id]; if (!a || !OS.exlib) return;
    const ex = a.ex.slice(0, 2).map((id) => OS.exlib.byId(id)).filter(Boolean);
    ex.forEach((e) => OS.exlib.addToSession(e));
    if (ex.length) OS.toast(`Added ${ex.map((e) => e.name).join(' and ')} to today’s session. Weaker side first.`);
  });
  OS.change('sy-skill', (el) => { const on = !!el.checked; OS.update((s) => { const S = ensure(s); S.skills = S.skills.filter((x) => x !== el.dataset.id); if (on) S.skills.push(el.dataset.id); }); });
  OS.act('sy-practice', (f) => {
    const min = +f.elements.min.value; if (!(min >= 1 && min <= 180)) return;
    OS.update((s) => { const S = ensure(s); S.practice.push({ d: dayKey(), skill: f.elements.skill.value, min: Math.round(min), hard: +f.elements.hard.value }); S.practice = S.practice.slice(-400); });
    OS.toast(`Logged ${Math.round(min)} minutes of practice.`);
  });

  /* ── read-only views for the engines (Insights, Myo AI) ── */
  OS.symmetry = {
    // the four-week retest, for the calendar in Care (none while recovering from surgery)
    calendar(s) { const r = plan(s).items.find((i) => i.id === 'retest'), on = dayKey(); return r && r.due ? [{ d: r.due < on ? on : r.due, title: 'Repeat your symmetry tests', cat: 'Training' }] : []; },
    TESTS, SRC, ensure, handedness, gapOf, measures, score, history, plan, tapStats, swayStats,
    // for Myo AI: dominance, the score and the largest gaps
    summary(s) {
      const S = ensure(s), H = handedness(S.profile), sc = score(s);
      const gaps = Object.values(measures(s)).filter((m) => m.g).sort((a, b) => partScore(a.g) - partScore(b.g)).slice(0, 5)
        .map((m) => ({ test: TESTS[m.t].n, left: m.L, right: m.R, unit: TESTS[m.t].u, weakerSide: m.g.weak ? SIDE[m.g.weak] : 'even', gap: `${m.g.v}${TESTS[m.t].gap === 'abs' ? ` ${TESTS[m.t].u}` : '%'}`, status: m.g.status === 'good' ? 'typical' : m.g.status === 'warn' ? 'watch' : 'work on it', date: m.d }));
      const d7 = dayKey(OS.addDays(new Date(), -6));
      if (!gaps.length && !H && !S.practice.length) return null;
      return { score: sc.score, dominantHand: H ? H.label : null, lateralityQuotient: H ? H.lq : null, dominantFoot: domFoot(s) ? SIDE[domFoot(s)] : null, aim: S.profile.goal === 'sport' ? 'one-sided sport' : 'even out both sides', gaps, nonDominantPracticeMinutes7d: S.practice.filter((p) => p.d >= d7).reduce((a, p) => a + (+p.min || 0), 0) };
    },
    status(s) {
      const sc = score(s);
      return sc.score != null ? [`Symmetry ${sc.score}/100 · ${sc.n} tests`, sc.score >= 85 ? 'good' : 'warn'] : ['Test your left and right sides', 'muted'];
    }
  };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — DOCTOR MODE: every body system in clinical depth, from the cell to the body after death ═══
   Systems        · each of the body atlas's twelve systems: cell → tissue → organ → system, typical adult values,
                    what a clinician asks (review of systems), examines and tests (with the member's own results where
                    Myo holds them), red flags, the system across a life (from the atlas), and what happens to it after death
   Cell to corpse · levels of organisation, how many cells the body has and replaces, the life course, the signs of
                    dying, how death is determined, the changes after death and decomposition, autopsy, donation
   Your chart     · the member's own record laid out the way a clinician reads it: alerts, problem list, medicines as
                    taken, allergies, procedures, family history, vitals, results by system, symptoms by system;
                    printable to take to an appointment
   How it works   · who it is for, its limits, sources (each linked to PubMed)
   Doctor mode on (a setting kept on this device) adds the clinical card to every system in the body atlas and asks
   Myo AI to answer in clinical language. Education plus a summary of the member's own data: never a diagnosis, never
   a prescription, and Myo never starts, stops or doses a medicine. */
(function () {
  'use strict';
  const { esc, icon, pill, dayKey, fmtDate } = OS;
  const KEY = 'myo-doctor-mode';
  const DM = { tab: 'systems', sys: 'nervous' };
  const TABS = [['systems', 'Systems'], ['life', 'Cell to corpse'], ['chart', 'Your chart'], ['how', 'How it works']];
  const read = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
  const write = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch { /* memory only */ } };
  let MEM = null;   // when storage is blocked
  const on = () => (MEM != null ? MEM : read(KEY) === '1');
  function setOn(v) { MEM = null; write(KEY, v ? '1' : null); if (on() !== !!v) MEM = !!v; }

  /* ── sources: [title, PMID, short label] ── */
  const SRC = {
    sender16: ['Revised estimates for the number of human and bacteria cells in the body', 27541692, 'Sender 2016'],
    sender21: ['The distribution of cellular turnover in the human body', 33432173, 'Sender 2021'],
    sender23: ['The total mass, number, and distribution of immune cells in the human body', 37871201, 'Sender 2023'],
    grider: ['Physiology, Action Potential (StatPearls)', 30844170, 'StatPearls: action potential'],
    campbell: ['Physiology, Endocrine Hormones (StatPearls)', 30860733, 'StatPearls: endocrine hormones'],
    shahid: ['Physiology, Thyroid Hormone (StatPearls)', 29763182, 'StatPearls: thyroid hormone'],
    king: ['Physiology, Cardiac Output (StatPearls)', 29262215, 'StatPearls: cardiac output'],
    singh: ['Physiology, Blood Pressure Age Related Changes (StatPearls)', 30725982, 'StatPearls: blood pressure'],
    delgado: ['Physiology, Lung Capacity (StatPearls)', 31082073, 'StatPearls: lung capacity'],
    sabir: ['Physiology, Immune Response (StatPearls)', 30969623, 'StatPearls: immune response'],
    patricia: ['Physiology, Digestion (StatPearls)', 31334962, 'StatPearls: digestion'],
    kalra: ['Physiology, Liver (StatPearls)', 30571059, 'StatPearls: liver'],
    kaufman: ['Physiology, Glomerular Filtration Rate (StatPearls)', 29763208, 'StatPearls: glomerular filtration'],
    mcculler: ['Physiology, Skeletal Muscle (StatPearls)', 30725824, 'StatPearls: skeletal muscle'],
    rowe: ['Physiology, Bone Remodeling (StatPearls)', 29763038, 'StatPearls: bone remodelling'],
    yousef: ['Anatomy, Skin (Integument), Epidermis (StatPearls)', 29262154, 'StatPearls: epidermis'],
    rosner: ['Physiology, Female Reproduction (StatPearls)', 30725817, 'StatPearls: reproduction (ovaries)'],
    gurung: ['Physiology, Male Reproductive System (StatPearls)', 30860700, 'StatPearls: reproduction (testes)'],
    vision: ['Physiology, Vision (StatPearls)', 30860728, 'StatPearls: vision'],
    ear: ['Physiology, Ear (StatPearls)', 31082036, 'StatPearls: ear'],
    hui14: ['Clinical signs of impending death in cancer patients', 24760709, 'Hui 2014'],
    blundon20: ['Electrophysiological evidence of preserved hearing at the end of life', 32587364, 'Blundon 2020'],
    greer23: ['Pediatric and Adult Brain Death/Death by Neurologic Criteria Consensus Guideline', 37821233, 'Greer 2023'],
    shemie23: ['A brain-based definition of death and criteria for its determination after arrest of circulation or neurologic function in Canada: a 2023 clinical practice guideline', 37131020, 'Shemie 2023'],
    shedge: ['Postmortem Changes (StatPearls)', 30969563, 'StatPearls: postmortem changes'],
    eden: ['Algor Mortis (StatPearls)', 30521296, 'StatPearls: algor mortis'],
    megyesi05: ['Using accumulated degree-days to estimate the postmortem interval from decomposed human remains', 15932096, 'Megyesi 2005'],
    menezes: ['Forensic Autopsy (StatPearls)', 30969723, 'StatPearls: forensic autopsy']
  };
  const pm = (k) => `https://pubmed.ncbi.nlm.nih.gov/${SRC[k][1]}/`;
  const cite = (keys) => ` <span class="dm-cite">(${keys.map((k) => `<a href="${pm(k)}" target="_blank" rel="noopener">${esc(SRC[k][2])}</a>`).join('; ')})</span>`;

  /* ── the twelve systems in clinical depth (keys match the body atlas) ──
     cell [type, what it does] · tissue · organ · vals [measure, typical adult value] · ros (what a clinician asks)
     · exam · tests [test, what it shows, record ids Myo can show] · vit (vitals Myo can show) · flags · after · src */
  const D = {
    nervous: {
      cell: [['Neurons', 'carry signals as electrical impulses along the cell and chemical messages across synapses'], ['Astrocytes', 'feed neurons, keep their chemical surroundings steady and help form the blood-brain barrier'], ['Oligodendrocytes and Schwann cells', 'wrap axons in myelin (brain and spinal cord; nerves) so signals travel faster'], ['Microglia', 'the brain\'s own immune cells']],
      tissue: 'Grey matter (cell bodies and synapses) and white matter (myelinated tracts). Nerves are bundles of axons wrapped in connective tissue.',
      organ: 'Brain, spinal cord, cranial and spinal nerves, ganglia and the gut\'s own enteric nervous system. The autonomic nervous system (sympathetic and parasympathetic) runs the organs.',
      vals: [['Resting membrane potential', 'about −70 mV'], ['Action potential', 'peaks at about +30 to +40 mV and lasts 1–2 ms'], ['Fastest conduction', 'up to about 120 m/s in large myelinated fibres'], ['Brain blood flow', 'about 50 mL per 100 g of brain per minute, about 15% of cardiac output'], ['Glasgow Coma Scale', '15 is fully alert; 3 is the lowest score']],
      ros: ['Headache: new, the worst ever, or a changed pattern', 'Dizziness or vertigo (a spinning feeling)', 'Fainting (syncope) or seizures', 'Weakness, numbness or tingling (paraesthesia), and on which side', 'Changes in speech, vision or swallowing', 'Memory, concentration or confusion', 'Mood, anxiety and sleep'],
      exam: ['Level of consciousness (Glasgow Coma Scale) and orientation', 'Cranial nerves: eyes, face, hearing, swallowing, tongue', 'Tone, power (graded 0–5), reflexes and the plantar response in all four limbs', 'Sensation: light touch, pain, vibration and joint position', 'Coordination (finger-nose, heel-shin), gait and the Romberg test', 'A mental state and memory screen'],
      tests: [['Blood tests that mimic nerve disease', 'vitamin B12, methylmalonic acid, glucose, sodium, thyroid', ['b12', 'mma', 'glu', 'na', 'tsh']], ['Brain imaging', 'CT for bleeding and stroke; MRI for detail'], ['EEG', 'electrical activity, for seizures'], ['Nerve conduction studies and EMG', 'how well nerves and muscles carry signals'], ['Lumbar puncture', 'spinal fluid, for infection, bleeding or inflammation']],
      flags: ['Face drooping, arm weakness or speech trouble: possible stroke. Call emergency services and note the time it started', 'A sudden, severe, "worst ever" headache', 'A first seizure, or one lasting more than 5 minutes', 'Headache with fever and a stiff neck, or a rash that doesn\'t fade', 'New confusion or drowsiness', 'New weakness in both legs, or loss of bladder or bowel control'],
      after: 'Neurons are the most oxygen-hungry cells: when blood flow stops, consciousness goes within seconds and lasting brain damage starts within minutes. After death the brain softens early through self-digestion (autolysis). Death by neurologic criteria means the permanent loss of all brain function, including the brainstem, confirmed by a set examination.',
      src: ['grider', 'greer23']
    },
    endocrine: {
      cell: [['Pancreatic beta cells', 'release insulin when blood sugar rises (alpha cells release glucagon when it falls)'], ['Thyroid follicular cells', 'make thyroxine (T4) and triiodothyronine (T3)'], ['Adrenal cortex cells', 'make cortisol and aldosterone (the adrenal medulla makes adrenaline)'], ['Pituitary cells', 'release the hormones that run the other glands: TSH, ACTH, growth hormone, LH, FSH, prolactin']],
      tissue: 'Glandular epithelium with a dense capillary network. Hormones go straight into the blood, not through ducts.',
      organ: 'Hypothalamus, pituitary, pineal, thyroid, parathyroids, adrenals, pancreatic islets and the ovaries or testes, plus hormone-making cells in fat, gut, kidney, heart and bone.',
      vals: [['Fasting glucose', '70–99 mg/dL (3.9–5.5 mmol/L)'], ['HbA1c', 'under 5.7% (39 mmol/mol); 5.7–6.4% is prediabetes'], ['TSH', 'about 0.4–4.0 mIU/L (lab ranges vary)'], ['Free T4', 'about 0.8–1.8 ng/dL (10–23 pmol/L)'], ['Cortisol', 'highest just after waking and lowest around midnight; read it against the lab\'s range for the time of the draw']],
      ros: ['Tiredness, or weight change without trying', 'Heat or cold intolerance, sweating, tremor, palpitations', 'Thirst, passing a lot of urine (polyuria), blurred vision', 'Changes in periods, libido, hair or skin', 'A swelling or lump in the neck (goitre)', 'Salt craving, dizziness on standing'],
      exam: ['Weight, BMI, waist, and blood pressure lying and standing', 'Thyroid: look, feel and listen; eye signs', 'Skin, hair and fat distribution', 'Tremor and reflexes', 'In diabetes, the feet: sensation, pulses and skin'],
      tests: [['Blood sugar', 'glucose, HbA1c, insulin, C-peptide', ['glu', 'a1c', 'ins', 'cpep']], ['Thyroid', 'TSH, free T4, free T3, antibodies', ['tsh', 'ft4', 'ft3', 'tpo']], ['Adrenal and growth', 'morning cortisol, DHEA-S, IGF-1', ['cort', 'dheas', 'igf1']], ['Dynamic tests', 'stimulation and suppression tests when a gland seems over- or under-active']],
      flags: ['Very high blood sugar with vomiting, deep fast breathing or drowsiness (possible diabetic ketoacidosis)', 'Low blood sugar with confusion, sweating or passing out', 'Collapse, vomiting and very low blood pressure in someone on long-term steroids (possible adrenal crisis)', 'Fever, a racing heart and confusion with an overactive thyroid (possible thyroid storm)'],
      after: 'Hormone release stops with the circulation. Blood sugar can\'t be read reliably after death, so forensic labs test the clear fluid inside the eye (vitreous) when diabetes may have played a part. The pancreas is one of the first organs to self-digest.',
      src: ['campbell', 'shahid', 'shedge']
    },
    cardio: {
      cell: [['Cardiomyocytes', 'heart muscle cells, joined so that they contract as one'], ['Pacemaker cells', 'in the sinoatrial node; they fire on their own and set the heart rate'], ['Endothelial cells', 'line every vessel and control its tone and clotting'], ['Red cells and platelets', 'red cells carry oxygen on haemoglobin and are about 84% of the body\'s own cells; platelets start clots']],
      tissue: 'Heart muscle (myocardium) between the endocardium and pericardium; vessel walls in three layers (intima, a media of smooth muscle, adventitia); blood, a fluid connective tissue.',
      organ: 'The heart (four chambers, four valves), arteries, arterioles, capillaries, venules and veins, and the blood.',
      vals: [['Resting heart rate', '60–100 a minute; lower in trained people'], ['Blood pressure', 'under 120/80 mmHg is normal; high from 130/80 in US guidelines (140/90 in many others)'], ['Cardiac output', 'about 4–8 L a minute at rest (heart rate × stroke volume)'], ['Stroke volume', 'about 60–100 mL a beat'], ['Ejection fraction', 'about 50–70%']],
      ros: ['Chest pain or pressure: on effort or at rest', 'Palpitations', 'Breathlessness on effort, when lying flat (orthopnoea) or waking you at night', 'Ankle swelling', 'Fainting or near-fainting', 'Calf pain on walking (claudication), cold or discoloured feet'],
      exam: ['Pulse: rate, rhythm and character; blood pressure in both arms', 'Jugular venous pressure', 'Heart sounds and murmurs', 'Peripheral pulses, ankle swelling and capillary refill', 'The lung bases, for crackles'],
      tests: [['Lipids', 'cholesterol, LDL, HDL, triglycerides, ApoB, Lp(a)', ['tc', 'ldl', 'hdl', 'tg', 'apob', 'lpa']], ['Heart strain and vessels', 'NT-proBNP, homocysteine', ['ntpro', 'hcy']], ['Blood count and iron', 'haemoglobin, haematocrit, platelets, ferritin', ['hgb', 'hct', 'plt', 'ferr']], ['ECG and echocardiogram', 'rhythm and ischaemia; the heart\'s structure and pumping'], ['Ambulatory blood pressure', 'blood pressure over 24 hours']],
      vit: ['bp', 'hr'],
      flags: ['Chest pain or pressure lasting more than a few minutes, especially with sweating, breathlessness or pain spreading to the arm, jaw or back (possible heart attack)', 'Fainting during exercise', 'New breathlessness at rest', 'A very fast or irregular heartbeat with dizziness or chest pain', 'A painful, swollen calf (possible clot)', 'Blood pressure of 180/120 or higher with symptoms'],
      after: 'When the heart stops, blood settles under gravity: the purple-red discoloration of the lowest skin (livor mortis) appears from about 20–30 minutes to 2 hours after death and becomes fixed after about 8–12 hours. Blood clots after death. Heart valves and vessels can be donated as tissue.',
      src: ['king', 'singh', 'sender16', 'shedge']
    },
    resp: {
      cell: [['Type I pneumocytes', 'very thin cells where oxygen and carbon dioxide cross'], ['Type II pneumocytes', 'make surfactant and repair the air-sac lining'], ['Ciliated and goblet cells', 'the mucus escalator that clears particles from the airways'], ['Alveolar macrophages', 'eat dust and microbes']],
      tissue: 'Respiratory epithelium in the airways; air-sac (alveolar) walls thinner than a micrometre, wrapped in capillaries; cartilage rings and smooth muscle in the bronchi.',
      organ: 'Nose and sinuses, pharynx, larynx, trachea, bronchi, bronchioles, alveoli and pleura. The diaphragm and the muscles between the ribs drive breathing.',
      vals: [['Breathing rate', '12–20 a minute at rest'], ['Oxygen saturation', '95–100% at sea level (lower targets in some lung diseases)'], ['Tidal volume', 'about 500 mL a breath'], ['Total lung capacity', 'about 6 L'], ['Arterial CO₂ and pH', 'CO₂ 35–45 mmHg; pH 7.35–7.45']],
      ros: ['Breathlessness (dyspnoea): how far you can walk, and when lying flat', 'Cough: how long, dry or with phlegm, any blood (haemoptysis)', 'Wheeze', 'Chest pain on breathing in (pleuritic)', 'Snoring, pauses in breathing at night, daytime sleepiness', 'Smoking, vaping and dust or fumes at work'],
      exam: ['Breathing rate and effort; oxygen saturation', 'Chest shape and expansion', 'Percussion', 'Breath sounds and added sounds (wheeze, crackles)', 'Finger clubbing and the colour of the lips (cyanosis)'],
      tests: [['Spirometry', 'FEV1, FVC and their ratio, for asthma and COPD'], ['Chest X-ray and CT', 'the lungs and pleura'], ['Peak flow', 'tracks asthma at home'], ['Arterial blood gas', 'oxygen, carbon dioxide and acidity'], ['Sleep study', 'pauses in breathing at night']],
      vit: ['spo2', 'rr'],
      flags: ['Severe breathlessness, unable to finish a sentence, or blue lips', 'Oxygen saturation of 92% or lower at rest, or well below your usual', 'Coughing up more than a little blood', 'Sudden sharp chest pain with breathlessness (possible clot or collapsed lung)', 'Asthma not helped by the reliever inhaler'],
      after: 'Breathing stops. Fluid settles into the lowest parts of the lungs. During decomposition, gas and fluid can be pushed out of the mouth and nose (purge fluid), which can be mistaken for injury.',
      src: ['delgado', 'shedge']
    },
    immune: {
      cell: [['Neutrophils', 'the first responders and the most numerous white cells in blood'], ['Lymphocytes', 'T cells (killing and coordination), B cells (antibodies) and natural killer cells'], ['Macrophages and dendritic cells', 'eat microbes and debris and show what they find to lymphocytes'], ['Haematopoietic stem cells', 'in the bone marrow; they make every blood and immune cell']],
      tissue: 'Bone marrow, lymphoid tissue (lymph nodes, spleen, tonsils, patches in the gut wall) and lymph vessels.',
      organ: 'Bone marrow, thymus, spleen, lymph nodes, tonsils and adenoids, gut-associated lymphoid tissue, and the barriers of the skin and mucous membranes.',
      vals: [['Immune cells in the body', 'about 1.8 trillion, weighing about 1.2 kg'], ['White cells', '4.0–11.0 × 10⁹/L'], ['Neutrophils', 'about 2.0–7.5 × 10⁹/L'], ['Lymphocytes', 'about 1.0–4.0 × 10⁹/L'], ['CRP', 'normally under about 5–10 mg/L, depending on the lab; under 1 mg/L on a high-sensitivity test']],
      ros: ['Fevers, night sweats, weight loss', 'Frequent, severe or unusual infections', 'Swollen glands', 'Rashes, joint pains, mouth ulcers', 'Allergies and past reactions', 'Vaccines'],
      exam: ['Temperature', 'Lymph nodes in the neck, armpits and groin', 'Spleen and liver size', 'Skin, mouth and throat', 'Joints'],
      tests: [['Blood count with differential', 'white cells, neutrophils, lymphocytes', ['wbc', 'neut', 'lymph']], ['Inflammation', 'CRP, ESR', ['crp', 'esr']], ['Immunoglobulins, autoantibodies, allergy tests', 'when a cause is being looked for'], ['Blood cultures', 'in suspected sepsis']],
      vit: ['temp'],
      flags: ['Signs of sepsis: fever or a very low temperature with fast breathing, a fast heart rate, confusion, mottled skin or very little urine', 'A fever during chemotherapy or with a weakened immune system', 'Swelling of the lips, tongue or throat, or wheeze after a trigger (anaphylaxis): use an adrenaline pen if one is prescribed, and call emergency services', 'Fever with a rash that doesn\'t fade under a glass'],
      after: 'Immune defences stop at death. Over hours to days, bacteria from the gut spread into the blood and organs, and they drive most of the decomposition that follows.',
      src: ['sender23', 'sabir', 'shedge']
    },
    digestive: {
      cell: [['Enterocytes', 'absorb nutrients across the gut lining; the lining is replaced every few days'], ['Parietal cells', 'make stomach acid and intrinsic factor, needed to absorb vitamin B12'], ['Goblet cells', 'make protective mucus'], ['Hepatocytes', 'the liver\'s working cells: fuel storage, bile, blood proteins, clearing drugs and toxins'], ['Pancreatic acinar cells', 'make digestive enzymes']],
      tissue: 'Four layers along the gut: mucosa, submucosa, muscle and an outer serosa; liver lobules; pancreatic acini.',
      organ: 'Mouth, oesophagus, stomach, small intestine, large intestine, rectum and anus, with the liver, gallbladder and pancreas.',
      vals: [['Transit, mouth to anus', 'about 1–3 days'], ['Gut lining', 'renewed every few days; with blood cells, it accounts for most of the cells the body replaces each day'], ['Albumin', '3.5–5.0 g/dL (35–50 g/L)'], ['ALT', 'up to about 35–55 U/L, depending on the lab'], ['Total bilirubin', 'about 0.1–1.2 mg/dL (2–21 µmol/L)']],
      ros: ['Appetite, weight, trouble swallowing (dysphagia)', 'Heartburn, nausea, vomiting, any blood', 'Abdominal pain: where, when, and its link to food', 'A change in bowel habit, diarrhoea or constipation', 'Blood in the stool, or black stool', 'Yellow skin or eyes (jaundice), dark urine, pale stool', 'Alcohol'],
      exam: ['Mouth, teeth and tongue', 'Abdomen: look, feel for tenderness and masses, liver and spleen size, listen for bowel sounds', 'Signs of liver disease: jaundice, spider veins, fluid in the belly', 'A rectal examination when needed, with consent'],
      tests: [['Liver', 'ALT, AST, ALP, GGT, bilirubin, albumin', ['alt', 'ast', 'alp', 'ggt', 'tbil', 'alb']], ['Absorption', 'vitamin B12, folate, ferritin', ['b12', 'folate', 'ferr']], ['Coeliac antibodies and stool tests', 'faecal immunochemical test (blood), calprotectin (inflammation)'], ['Ultrasound, endoscopy, colonoscopy', 'looking directly at the organs']],
      flags: ['Vomiting blood or material like coffee grounds', 'Black, tarry stool or heavy bleeding from the rectum', 'Severe abdominal pain, especially with a rigid belly or fever', 'Yellow skin or eyes', 'Unable to keep fluids down, or signs of dehydration', 'Swallowing that keeps getting harder, or weight loss without trying'],
      after: 'Decomposition usually starts in the gut. Digestive enzymes begin to self-digest the pancreas and stomach lining early, and gut bacteria make the gas and the greenish discoloration of the lower right abdomen that is often the first visible sign, typically within the first few days.',
      src: ['patricia', 'kalra', 'sender21', 'shedge']
    },
    urinary: {
      cell: [['Podocytes', 'wrap the glomerular capillaries and form the filter'], ['Proximal tubule cells', 'reclaim most of the filtered water and salt and all the glucose and amino acids'], ['Collecting duct cells', 'fine-tune water balance under antidiuretic hormone'], ['Urothelium', 'the stretchy, waterproof lining of the ureters and bladder']],
      tissue: 'About a million nephrons in each kidney (a glomerulus and its tubule), the tissue between them, and urothelium.',
      organ: 'Kidneys, ureters, bladder and urethra.',
      vals: [['GFR', '90 mL/min/1.73 m² or more is normal; under 60 for 3 months is chronic kidney disease'], ['Creatinine', 'about 0.6–1.3 mg/dL; depends on muscle mass'], ['Urine output', 'at least about 0.5 mL per kg an hour; under 400 mL a day is low (oliguria)'], ['Sodium and potassium', 'sodium 135–145 mmol/L; potassium 3.5–5.0 mmol/L'], ['Urine albumin-to-creatinine ratio', 'under 30 mg/g']],
      ros: ['How often you pass urine, by day and at night (nocturia)', 'Burning (dysuria), blood (haematuria) or foamy urine', 'A weak stream, leaking (incontinence) or being unable to empty', 'Pain in the side or back (loin)', 'Swelling of the legs or face', 'How much you drink'],
      exam: ['Blood pressure', 'Fluid status: swelling, weight change, mouth moisture', 'Tenderness in the loins; a full bladder', 'Urine dipstick'],
      tests: [['Kidney function', 'creatinine, eGFR, urea, cystatin C', ['creat', 'egfr', 'bun', 'cysc']], ['Urine albumin', 'albumin-to-creatinine ratio', ['acr']], ['Electrolytes', 'sodium, potassium, chloride, bicarbonate', ['na', 'k', 'cl', 'co2']], ['Urinalysis and culture', 'infection, blood, protein'], ['Ultrasound', 'kidneys and bladder']],
      flags: ['Little or no urine for 12 hours or more', 'Fever with pain in the side and burning on passing urine (possible kidney infection)', 'Visible blood in the urine without an obvious cause', 'Unable to pass urine with a painful, full bladder', 'Potassium above about 6 mmol/L, which is dangerous for the heart'],
      after: 'Filtration stops with the circulation. As the muscles relax at death the bladder may empty. At autopsy, urine is often tested for drugs because it concentrates them.',
      src: ['kaufman', 'menezes']
    },
    muscle: {
      cell: [['Skeletal muscle fibres', 'long cells with many nuclei: type I (slow, endurance) and type II (fast, power)'], ['Satellite cells', 'muscle stem cells that repair and grow fibres'], ['Motor neurons', 'each one and the fibres it drives form a motor unit']],
      tissue: 'Fibres bundled into fascicles inside connective-tissue sheaths, joined to bone by tendons. Heart and smooth muscle are covered with the organs they move.',
      organ: 'About 600 skeletal muscles.',
      vals: [['Skeletal muscle', 'about 30–40% of body weight in adults; more in trained people'], ['Creatine kinase (CK)', 'roughly 30–200 U/L at rest; higher after hard exercise, and it varies with sex and ancestry'], ['Strength on examination', 'graded 0 (no movement) to 5 (normal) on the MRC scale'], ['With age', 'mass and especially power fall from about 40 unless trained (sarcopenia)']],
      ros: ['Weakness: where (near the trunk, or the hands and feet), getting up from a chair, climbing stairs', 'Muscle pain, cramps or stiffness', 'Wasting or twitching', 'Dark urine after exercise', 'Medicines such as statins or steroids, as you take them'],
      exam: ['Bulk and wasting', 'Tone', 'Power by muscle group (MRC 0–5)', 'Reflexes', 'Function: sit-to-stand, gait, grip strength'],
      tests: [['Muscle enzymes', 'CK, LDH', ['ck', 'ldh']], ['Electrolytes and thyroid', 'potassium, TSH', ['k', 'tsh']], ['EMG and nerve conduction', 'muscle and nerve signals'], ['MRI and biopsy', 'when a muscle disease is suspected']],
      flags: ['Severe muscle pain and weakness with dark, cola-coloured urine, especially after extreme exercise, heat or a crush injury (possible rhabdomyolysis)', 'Weakness that spreads quickly, or affects breathing or swallowing', 'A tense, very painful, swollen limb after an injury (possible compartment syndrome)'],
      after: 'Muscles go slack at death, then stiffen as their energy store (ATP) runs out: rigor mortis usually starts within about 2–6 hours, often in the jaw and face first, is complete by about 12 hours and passes off over about 24–48 hours as the fibres break down. Heat and hard exertion before death speed it up.',
      src: ['mcculler', 'shedge']
    },
    skeletal: {
      cell: [['Osteoblasts', 'lay down new bone'], ['Osteoclasts', 'dissolve old bone'], ['Osteocytes', 'buried in bone; they sense load and direct remodelling'], ['Chondrocytes', 'make and maintain cartilage']],
      tissue: 'Compact (cortical) and spongy (trabecular) bone, cartilage, bone marrow and ligaments.',
      organ: '206 bones in an adult (about 270 at birth; many fuse), with joints, cartilage and ligaments.',
      vals: [['Calcium', 'about 8.5–10.5 mg/dL (2.1–2.6 mmol/L)'], ['Vitamin D (25-OH)', '20 ng/mL (50 nmol/L) or more is generally enough for bone'], ['Remodelling', 'about 10% of the skeleton is replaced each year'], ['Peak bone mass', 'reached around the late 20s to early 30s']],
      ros: ['Bone or joint pain, swelling and stiffness (morning stiffness lasting more than 30 minutes points to inflammation)', 'Fractures from minor falls', 'Height loss or back pain', 'Falls', 'Medicines that affect bone, such as steroids'],
      exam: ['Each joint: look, feel, move', 'Spine shape and movement', 'Gait', 'Height', 'Joint stability tests'],
      tests: [['Bone chemistry', 'calcium, phosphate, vitamin D, alkaline phosphatase', ['ca', 'phos', 'vitd', 'alp']], ['Inflammation', 'CRP, with rheumatoid factor and other antibodies when needed', ['crp']], ['X-ray', 'fractures, joints, alignment'], ['DEXA scan', 'bone density']],
      flags: ['A suspected fracture: deformity, or unable to bear weight', 'A hot, swollen, very painful joint with fever (possible joint infection)', 'Back pain with fever, a history of cancer, weight loss, or new leg weakness or bladder problems', 'Bone pain at night that doesn\'t settle'],
      after: 'Bone outlasts every other tissue. Once the soft tissues are gone (skeletonisation, which takes weeks to years depending on the climate), bones and teeth can still show age, height, old fractures and some diseases. Bone and tendon can be donated as tissue, usually within about a day.',
      src: ['rowe', 'megyesi05']
    },
    skin: {
      cell: [['Keratinocytes', 'most of the epidermis; they mature upwards and are shed as a barrier'], ['Melanocytes', 'make pigment'], ['Langerhans cells', 'immune sentinels in the epidermis'], ['Fibroblasts', 'make collagen and elastin in the dermis'], ['Sweat and oil gland cells', 'cooling and protection']],
      tissue: 'The epidermis (renewed about monthly), the dermis (collagen, vessels and nerves) and the fat beneath.',
      organ: 'Skin, hair, nails, and sweat and oil glands: the largest organ, about 1.5–2 m².',
      vals: [['Epidermal turnover', 'about 4 weeks'], ['Epidermis thickness', 'about 0.05 mm on the eyelids to 1.5 mm on the palms and soles'], ['Core temperature', 'about 36.5–37.5 °C'], ['Capillary refill', 'under 2–3 seconds']],
      ros: ['Rashes, itch, dryness', 'Moles that are new or changing in size, shape or colour, or that bleed', 'Sores that don\'t heal', 'Hair or nail changes', 'Sweating', 'Sun exposure and sunburn'],
      exam: ['A whole-skin check in good light', 'Moles by the ABCDE rule: asymmetry, border, colour, diameter, evolving', 'Dermatoscopy', 'Hair and nails', 'Pressure areas in people who can\'t move much'],
      tests: [['Skin biopsy', 'the definitive test for a suspicious lesion'], ['Swabs and scrapings', 'infection and fungus'], ['Patch testing', 'contact allergy'], ['Mole photography', 'tracking change over time']],
      flags: ['A rash that doesn\'t fade under a glass, with fever', 'Redness, heat and pain spreading fast, especially with fever', 'Blistering or peeling skin with fever, or after a new medicine', 'A mole that changes, bleeds or itches (see a doctor soon)', 'Burns larger than the person\'s palm, or on the face, hands or genitals'],
      after: 'The skin shows most of the visible changes after death: pallor within minutes, cooling (algor mortis: roughly 1 °C an hour after a plateau, but very variable), livor mortis, then a green-black marbling as the veins discolour, and later slippage of the outer layer. Skin can be donated, often for burns care.',
      src: ['yousef', 'eden', 'shedge']
    },
    repro: {
      cell: [['Germ cells', 'eggs (oocytes) or sperm, each carrying half the chromosomes'], ['Supporting cells', 'granulosa and theca cells around eggs, or Sertoli and Leydig cells in the testes; they make hormones and nurture the germ cells'], ['Endometrial cells', 'the lining of the womb, which builds up and sheds with each cycle']],
      tissue: 'Gonadal tissue (ovaries or testes), the glandular and muscular tissue of the reproductive tract, and erectile tissue.',
      organ: 'Depending on anatomy: ovaries, fallopian tubes, uterus, cervix and vagina; or testes, epididymis, prostate, seminal vesicles and penis. The hypothalamus and pituitary run them, and the breasts respond to the same hormones.',
      vals: [['Menstrual cycle', 'about 21–35 days in adults, with 2–7 days of bleeding'], ['Ovulation', 'about 14 days before the next period'], ['Sperm production', 'about 2–2.5 months from start to finish'], ['Sex hormones', 'testosterone, oestradiol, LH and FSH ranges differ by sex, age and cycle phase: read them against the lab\'s range']],
      ros: ['Periods: regularity, heaviness, pain, bleeding between periods, after sex or after menopause', 'Menopause symptoms', 'Erection, ejaculation or libido changes', 'Fertility and contraception', 'Pelvic or testicular pain, lumps or discharge', 'Sexual health and screening'],
      exam: ['Only with consent, and with a chaperone offered: breast, testicular, pelvic or genital examination as relevant', 'Signs of puberty and hormone effects', 'The abdomen, for masses'],
      tests: [['Reproductive hormones', 'LH, FSH, oestradiol, progesterone, testosterone, SHBG, prolactin, AMH, PSA', ['lh', 'fsh', 'e2', 'prog', 'tt', 'ft', 'shbg', 'prl', 'amh', 'psa']], ['Pregnancy test', 'urine or blood hCG'], ['Cervical screening and semen analysis', 'as relevant'], ['Pelvic or scrotal ultrasound', 'structure'], ['Sexually transmitted infection tests', 'swabs, urine and blood']],
      flags: ['Sudden severe pain in a testicle (possible torsion: an emergency)', 'Severe pain low in the abdomen or on one side with a missed period or a positive pregnancy test (possible ectopic pregnancy)', 'Very heavy bleeding (soaking a pad an hour), or bleeding with fainting', 'Bleeding after menopause, or a new breast or testicular lump (see a doctor soon)'],
      after: 'The uterus and prostate are among the slowest organs to decompose, so they can sometimes still be identified at autopsy when other soft tissues have broken down.',
      src: ['rosner', 'gurung', 'shedge']
    },
    senses: {
      cell: [['Photoreceptors', 'rods for dim light, cones for colour and detail'], ['Hair cells', 'in the cochlea for hearing and the vestibular organs for balance; in humans they don\'t grow back'], ['Olfactory receptor neurons', 'detect smells and are replaced throughout life'], ['Taste receptor cells', 'replaced every couple of weeks'], ['Touch receptors', 'in the skin, for pressure, vibration, stretch, temperature and pain']],
      tissue: 'The retina, cornea and lens; the organ of Corti in the inner ear; the olfactory lining of the nose; taste buds.',
      organ: 'Eyes, ears (outer, middle and inner), nose, tongue and skin, with the brain areas that read them.',
      vals: [['Visual acuity', '6/6 (20/20) is standard normal vision'], ['Hearing threshold', '20 dB or better is normal'], ['Hearing range', 'about 20–20,000 Hz; the top end falls with age'], ['Eye pressure', 'about 10–21 mmHg']],
      ros: ['Vision: blurring, double vision, flashes, floaters or a curtain; eye pain or redness', 'Hearing loss, ringing (tinnitus), ear pain or discharge', 'Dizziness or spinning (vertigo)', 'Loss of smell or taste', 'Numbness'],
      exam: ['Visual acuity chart, visual fields, pupils, eye movements, fundoscopy', 'Otoscopy and a whisper test', 'Rinne and Weber tuning-fork tests', 'Balance tests'],
      tests: [['Eye examination', 'pressure check and retinal imaging'], ['Audiometry', 'a hearing test by frequency'], ['Vestibular tests', 'the balance organs'], ['Smell tests', 'smell loss']],
      flags: ['Sudden loss of vision in one or both eyes, or a curtain over your vision', 'A painful red eye with blurred vision, or a chemical splash in the eye', 'Sudden hearing loss in one ear (it needs treatment within days)', 'New double vision, especially with headache or weakness'],
      after: 'Hearing may be one of the last senses to go: in one study, the brain still responded to sounds in some unresponsive people close to death. After death the corneas cloud within hours (faster if the eyes are open), and potassium in the fluid inside the eye rises steadily, which forensic doctors use to help estimate the time since death. Corneas can be donated, usually within about a day.',
      src: ['vision', 'ear', 'blundon20', 'shedge']
    }
  };
  const ORDER = ['nervous', 'endocrine', 'cardio', 'resp', 'immune', 'digestive', 'urinary', 'muscle', 'skeletal', 'skin', 'repro', 'senses'];
  const SYS = () => { const A = (OS.atlas && OS.atlas.SYS) || []; return ORDER.map((k) => ({ ...(A.find((x) => x.k === k) || { k, n: k }), ...D[k] })); };
  const sysOf = (k) => SYS().find((x) => x.k === k) || SYS()[0];

  /* ── the member's own results and symptoms, by system ── */
  function result(s, id) {
    const R = OS.record; if (!R) return null;
    const m = (s.markers || []).find((x) => x.id === id);
    if (!m && !R.X[id]) return null;
    if (!m && R.forSex && !R.forSex(id, s.profile && s.profile.sex)) return null;
    let v; try { v = R.valueOf(s, id); } catch { return null; } if (!v) return null;
    let st; try { st = R.status(s, id); } catch { st = { st: 'muted', label: '' }; }
    const r = m ? m.normal : R.rangeOf(id, R.ctxOf(s, v.c || {}));
    // a clinical chart reads against the reference range; Myo's own optimal scale stays on the scoring pages
    const lo = r && r[0] != null && v.v < r[0], hi = r && r[1] != null && v.v > r[1];
    const cl = st.st === 'bad' ? st : lo ? { st: 'warn', label: 'Below range' } : hi ? { st: 'warn', label: 'Above range' } : r ? { st: 'good', label: 'In range' } : { st: 'muted', label: 'Lab range applies' };
    return { id, name: R.nameOf(s, id), unit: R.unitOf(s, id), v: v.v, d: v.d, st: cl, r };
  }
  const fmtRange = (r) => (!r ? 'lab range' : r[0] == null ? `under ${r[1]}` : r[1] == null ? `over ${r[0]}` : `${r[0]}–${r[1]}`);
  const vitalsOf = (s) => ((s.record && s.record.vitals) || []).slice().sort((a, b) => String(a.d).localeCompare(String(b.d)));
  function vital(s, key) {
    const V = vitalsOf(s).filter((v) => (key === 'bp' ? v.sbp && v.dbp : v[key] != null && v[key] !== '')).pop(); if (!V) return null;
    const L = { bp: ['Blood pressure', `${V.sbp}/${V.dbp}`, 'mmHg', V.sbp >= 140 || V.dbp >= 90 ? 'warn' : V.sbp >= 130 || V.dbp >= 80 ? 'warn' : 'good'], hr: ['Pulse', V.hr, 'bpm', V.hr > 100 || V.hr < 50 ? 'warn' : 'good'], spo2: ['Oxygen saturation', V.spo2, '%', V.spo2 < 92 ? 'bad' : V.spo2 < 95 ? 'warn' : 'good'], rr: ['Breathing rate', V.rr, '/min', V.rr > 20 || V.rr < 12 ? 'warn' : 'good'], temp: ['Temperature', V.temp, '°C', V.temp >= 38 ? 'warn' : 'good'] }[key];
    return L ? { name: L[0], v: L[1], unit: L[2], tone: L[3], d: V.d } : null;
  }
  const SYM = [['nervous', /headache|dizz|light-head|numb|tingl|weakness|speech|droop|memory|brain fog|confus|seiz|low mood|anxiety|harming|irritab|poor sleep/i], ['cardio', /palpit|chest pain|faint/i], ['resp', /breath|cough|wheez/i], ['immune', /fever|sore throat|gland|chill/i], ['digestive', /nausea|stomach|vomit|diarr|constip|bloat|reflux|heartburn/i], ['urinary', /urin|bladder|\bpee/i], ['muscle', /muscle|cramp/i], ['skeletal', /joint|back pain|bone/i], ['skin', /rash|itch|acne|skin/i], ['repro', /breast|vaginal|period|libido|erect|hot flush|night sweat/i], ['senses', /vision|eye|hearing|\bear|tinnitus|smell|taste/i]];
  const symSys = (name) => { const h = SYM.find(([, re]) => re.test(name)); return h ? h[0] : 'general'; };
  function symptoms(s, days = 30) {
    const since = dayKey(new Date(Date.now() - days * 864e5)), out = {};
    (s.symptoms || []).filter((r) => r && r.sym && String(r.at || '').slice(0, 10) >= since).forEach((r) => {
      const k = symSys(r.sym), o = (out[k] = out[k] || {}), x = (o[r.sym] = o[r.sym] || { n: 0, worst: null, last: '' });
      x.n += 1; if (Number.isFinite(+r.sev)) x.worst = Math.max(x.worst == null ? 0 : x.worst, +r.sev); const d = String(r.at).slice(0, 10); if (d > x.last) x.last = d;
    });
    return out;
  }

  /* ── pages ── */
  const list = (xs, cls = 'small dm-list') => `<ul class="${cls}">${xs.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;
  const stroke = () => `<p class="small dm-sos">${icon('sos', 14)} <b>If someone collapses, stops breathing normally, or has face drooping, arm weakness or speech trouble, call emergency services now.</b> Doctor mode is for learning and for talking with your clinicians, not for emergencies. <a href="#emergency">Emergency</a></p>`;

  function myResults(s, x) {
    const rows = [];
    (x.tests || []).forEach(([, , ids]) => (ids || []).forEach((id) => { if (rows.some((r) => r.id === id)) return; const r = result(s, id); if (r) rows.push(r); }));
    const vs = (x.vit || []).map((k) => vital(s, k)).filter(Boolean);
    if (!rows.length && !vs.length) {
      const can = (x.tests || []).some(([, , ids]) => ids && ids.length) || (x.vit || []).length;
      return `<p class="muted small">${can ? 'No results for this system in your record yet.' : 'Myo holds no lab tests for this system: these are done in clinic.'} ${can ? '<a href="#record">Add results to your record</a>.' : ''}</p>`;
    }
    return `<div class="tbl-wrap"><table class="tbl compact"><thead><tr><th>Result</th><th>Value</th><th>Range</th><th>Status</th><th>Date</th></tr></thead><tbody>
      ${vs.map((v) => `<tr><td>${esc(v.name)}</td><td class="num">${esc(v.v)} ${esc(v.unit)}</td><td class="muted">—</td><td>${pill(v.tone, v.tone === 'good' ? 'Typical' : v.tone === 'bad' ? 'Get care now' : 'Outside typical')}</td><td>${esc(fmtDate(v.d))}</td></tr>`).join('')}
      ${rows.map((r) => `<tr><td>${esc(r.name)}</td><td class="num">${esc(r.v)} ${esc(r.unit || '')}</td><td class="muted">${esc(fmtRange(r.r))}</td><td>${pill(r.st.st, r.st.label || '')}</td><td>${r.d ? esc(fmtDate(r.d)) : '—'}</td></tr>`).join('')}
    </tbody></table></div><p class="fine">From your health record. Ranges are typical adult ranges; your own lab's range comes first.</p>`;
  }

  function systemsTab(s) {
    const x = sysOf(DM.sys), A = OS.atlas || {}, KID = A.KID || {}, END = A.END || {};
    const ladder = [['Cell', x.cell.map(([n, t]) => `<b>${esc(n)}</b>: ${esc(t)}`).join('<br>')], ['Tissue', esc(x.tissue)], ['Organ', esc(x.organ)], ['System', esc(x.job || '')]];
    const arc = [['Before birth', x.dev], ['Childhood and teens', KID[x.k]], ['Adult years and ageing', x.ages], ['Dying', END[x.k]], ['After death', x.after]].filter(([, t]) => t);
    return `<div class="at-pick" role="group" aria-label="Body systems">${SYS().map((y) => `<button class="chip-btn ${y.k === x.k ? 'on' : ''}" data-act="dm-sys" data-k="${y.k}" aria-pressed="${y.k === x.k}">${esc(y.n)}</button>`).join('')}</div>
      <div class="grid g-2">
        <section class="card"><div class="card-h"><h2>${esc(x.n)}: cell to system</h2>${x.go && OS.views[x.go] ? `<a class="btn ghost sm" href="#${x.go}">${icon('link', 14)} Open in Myo</a>` : ''}</div>
          <ol class="dm-ladder">${ladder.map(([h, t]) => `<li><h3 class="bc-h3">${h}</h3><p class="small">${t}</p></li>`).join('')}</ol>
          <h3 class="bc-h3">Typical adult values</h3>
          <div class="tbl-wrap"><table class="tbl compact"><tbody>${x.vals.map(([m, v]) => `<tr><th scope="row">${esc(m)}</th><td>${esc(v)}</td></tr>`).join('')}</tbody></table></div>
          <p class="fine">Children, pregnancy and older age have their own ranges, and every lab sets its own.${cite(x.src.filter((k) => !['shedge', 'menezes', 'megyesi05', 'blundon20', 'greer23', 'eden'].includes(k)).slice(0, 3))}</p>
        </section>
        <section class="card"><div class="card-h"><h2>What a clinician does</h2></div>
          <h3 class="bc-h3">Asks (review of systems)</h3>${list(x.ros)}
          <h3 class="bc-h3">Examines</h3>${list(x.exam)}
          <h3 class="bc-h3">Tests</h3><ul class="small dm-list">${x.tests.map(([t, w]) => `<li><b>${esc(t)}</b>: ${esc(w)}</li>`).join('')}</ul>
        </section>
      </div>
      <div class="grid g-2">
        <section class="card"><div class="card-h"><h2>Your results for this system</h2></div>${myResults(s, x)}</section>
        <section class="card dm-flags"><div class="card-h"><h2>${icon('alert', 16)} Red flags</h2></div>${list(x.flags)}<p class="fine">Any of these: get medical help the same day, or call emergency services if it is severe or sudden.</p></section>
      </div>
      <section class="card"><div class="card-h"><h2>${esc(x.n)}: from embryo to after death</h2></div>
        <ol class="at-arc dm-arc">${arc.map(([h, t]) => `<li class="${h === 'After death' ? 'dm-after' : ''}"><h3 class="bc-h3">${h}</h3><p class="small">${esc(t)}</p></li>`).join('')}</ol>
        <p class="fine">The first four stages come from the body atlas. After death:${cite(x.src.filter((k) => ['shedge', 'menezes', 'megyesi05', 'blundon20', 'greer23', 'eden'].includes(k)))}</p>
      </section>`;
  }

  const LEVELS = [['Atoms', 'Mostly oxygen, carbon, hydrogen and nitrogen, with calcium, phosphorus and traces of others.'], ['Molecules', 'Water (about 60% of an adult\'s weight), proteins, fats, carbohydrates and DNA.'], ['Organelles', 'The cell\'s working parts: the nucleus, mitochondria, ribosomes, endoplasmic reticulum and others.'], ['Cells', 'About 30 trillion of the body\'s own cells, about 84% of them red blood cells, living alongside about 38 trillion bacteria.'], ['Tissues', 'Four kinds: epithelial (linings), connective (bone, blood, fat, tendon), muscle and nervous.'], ['Organs', 'Two or more tissues working together: the heart, liver, skin, a bone.'], ['Systems', 'Twelve systems of organs working together, each covered on the Systems tab.'], ['The person', 'All of it together, from the first cell to the last.']];
  const AFTER = [['Minutes', 'Cells run out of oxygen, brain cells first. Self-digestion (autolysis) begins inside cells. Muscles relax completely and the skin goes pale.'], ['20 minutes to 2 hours', 'Livor mortis: blood settles into the lowest parts of the body as a purple-red discoloration.'], ['The first hours', 'The body cools (algor mortis), roughly 1 °C an hour after an initial plateau. Rigor mortis begins at about 2–6 hours, often in the jaw first.'], ['About 8–12 hours', 'Livor becomes fixed and no longer moves if the body is turned. Rigor is complete by about 12 hours.'], ['About 24–48 hours', 'Rigor mortis passes off as muscle proteins break down.'], ['Days', 'Putrefaction: gut bacteria spread, the lower right abdomen turns greenish, veins show as a marbled pattern, gas causes bloating, the outer skin loosens.'], ['Weeks to months', 'Active and then advanced decay: the soft tissues break down.'], ['Months to years', 'Skeletal remains: bone, teeth, hair and cartilage last longest.']];

  function lifeTab() {
    return `<div class="grid g-2">
        <section class="card"><div class="card-h"><h2>From atoms to a person</h2></div>
          <ol class="dm-ladder">${LEVELS.map(([h, t]) => `<li><h3 class="bc-h3">${h}</h3><p class="small">${esc(t)}</p></li>`).join('')}</ol>
          <p class="fine">Cell counts are for a 70 kg reference adult.${cite(['sender16'])}</p>
        </section>
        <section class="card"><div class="card-h"><h2>Renewal</h2></div>
          <p>The body replaces about 330 billion cells a day, about 80 g of tissue. Close to 90% of them are blood cells; most of the rest are the lining of the gut.${cite(['sender21'])}</p>
          <p class="small">Some cells last a lifetime: most neurons, the egg cells present at birth, the lens of the eye and most heart muscle cells are replaced little or not at all, which is part of why injuries to them matter so much.</p>
          <h3 class="bc-h3">The life course</h3>
          <p class="small">Fertilisation, the embryo (every organ starts from three germ layers in weeks 3–8), the fetus, birth, childhood, puberty, the adult years and ageing are covered stage by stage in the body atlas.</p>
          <div class="st-go"><button class="btn ghost sm" data-act="dm-atlas" data-t="life">${icon('link', 14)} Embryo to end of life</button></div>
        </section>
      </div>
      <div class="grid g-2">
        <section class="card"><div class="card-h"><h2>Dying</h2></div>
          <p class="small">Dying from a long illness is usually gradual: more sleep, less eating and drinking, and trouble swallowing in the last days. In a study of people dying of cancer, signs that mostly appeared in the last 3 days were pauses in breathing and a waxing-and-waning pattern (Cheyne-Stokes), noisy breathing (the "death rattle"), the jaw moving with each breath, bluish cool hands and feet, no pulse at the wrist, and less urine.${cite(['hui14'])}</p>
          <p class="small">Hearing may last longest: brain responses to sound were recorded in some people who were no longer responding.${cite(['blundon20'])} Palliative care keeps the focus on comfort, and on the person and their family.</p>
          <div class="st-go"><button class="btn ghost sm" data-act="dm-atlas" data-t="eol">${icon('link', 14)} End of life, care and planning</button></div>
        </section>
        <section class="card"><div class="card-h"><h2>How death is determined</h2></div>
          <p class="small">Death is the permanent loss of brain function. Clinicians determine it in one of two ways:</p>
          <ul class="small dm-list"><li><b>Circulatory criteria</b>: the circulation has stopped permanently. In organ donation protocols there is a set observation period with no circulation (5 minutes in the Canadian guideline) before death is declared.${cite(['shemie23'])}</li>
            <li><b>Neurologic criteria</b> (brain death): in a person on a ventilator with a known catastrophic brain injury, once sedatives, low body temperature and severe metabolic problems are excluded: coma, no brainstem reflexes, and no breathing when the ventilator is paused for an apnoea test.${cite(['greer23'])}</li></ul>
          <p class="fine">These are formal medical procedures. If you find someone who isn't responding or breathing normally, call emergency services straight away and follow the call handler, including CPR. Don't try to decide for yourself whether someone has died.</p>
        </section>
      </div>
      <section class="card"><div class="card-h"><h2>The body after death</h2><span class="muted small">Typical timings; they vary a lot · <a class="link" href="#afterdeath">Caring for the body, rites and wishes</a></span></div>
        <ol class="dm-time">${AFTER.map(([h, t]) => `<li><b>${h}</b><span class="small">${esc(t)}</span></li>`).join('')}</ol>
        <p class="small">The stages of decomposition are usually named fresh, bloat, active decay, advanced decay and skeletal. All the timings change a great deal with temperature, clothing, body size, the cause of death and where the body is. Forensic experts combine several methods; decomposition follows the accumulated warmth (degree-days) far better than the calendar.${cite(['shedge', 'eden', 'megyesi05'])}</p>
      </section>
      <div class="grid g-2">
        <section class="card"><div class="card-h"><h2>Autopsy</h2></div>
          <p class="small">Deaths that are sudden, unexpected, violent or unexplained are reported to the coroner or medical examiner, who may order a forensic autopsy to find the cause and manner of death. A hospital autopsy to learn more about an illness needs the family's consent.${cite(['menezes'])}</p>
        </section>
        <section class="card"><div class="card-h"><h2>Donation</h2></div>
          <p class="small">Organs need a circulation, so they are donated after death by neurologic criteria or within minutes of circulatory death in a hospital. Tissues such as corneas, skin, bone, tendons and heart valves can often be donated in the hours after death, usually within about a day, even when organs can't. The donation service decides what is possible. Record your wishes and tell your family.</p>
          <div class="st-go"><button class="btn ghost sm" data-act="dm-atlas" data-t="eol">${icon('link', 14)} Plan ahead and donation</button></div>
        </section>
      </div>`;
  }

  function chartTab(s) {
    const R = OS.record; if (!R) return '<section class="card"><p class="muted">The health record isn\'t available in this build.</p></section>';
    const r = R.R(s), h = r.hist, P = s.profile || {}, rec = OS.procedure && OS.procedure.recovery ? OS.procedure.recovery(s) : null;
    let flags = []; try { flags = OS.redFlags(s) || []; } catch { flags = []; }
    const active = h.conditions.filter((c) => c.status !== 'resolved'), past = h.conditions.filter((c) => c.status === 'resolved'), meds = h.meds.filter((m) => !m.stopped);
    const V = vitalsOf(s).slice(-3).reverse(), SY = symptoms(s), E = r.extr || {};
    const sec = (title, body) => `<section class="card dm-sec"><div class="card-h"><h2>${title}</h2></div>${body}</section>`;
    const none = (t) => `<p class="muted small">${t}</p>`;
    const items = (xs, f) => (xs.length ? `<ul class="small dm-list">${xs.map((x) => `<li>${f(x)}</li>`).join('')}</ul>` : none('None recorded.'));
    // in the chart each result appears once, under its home system
    const HOME = { glu: 'endocrine', tsh: 'endocrine', na: 'urinary', k: 'urinary', b12: 'digestive', crp: 'immune', alp: 'digestive', ferr: 'cardio' }, seen = new Set();
    const bySys = SYS().map((x) => {
      const rows = []; (x.tests || []).forEach(([, , ids]) => (ids || []).forEach((id) => { if (seen.has(id) || (HOME[id] && HOME[id] !== x.k)) return; const q = result(s, id); if (q) { rows.push(q); seen.add(id); } }));
      const vs = (x.vit || []).map((k) => vital(s, k)).filter(Boolean), sy = SY[x.k];
      if (!rows.length && !vs.length && !sy) return '';
      return `<tr class="dm-sysrow"><th colspan="4">${esc(x.n)}</th></tr>
        ${vs.map((v) => `<tr><td>${esc(v.name)}</td><td class="num">${esc(v.v)} ${esc(v.unit)}</td><td>${pill(v.tone, v.tone === 'good' ? 'Typical' : v.tone === 'bad' ? 'Get care now' : 'Outside typical')}</td><td>${esc(fmtDate(v.d))}</td></tr>`).join('')}
        ${rows.map((q) => `<tr><td>${esc(q.name)} <span class="muted">(${esc(fmtRange(q.r))})</span></td><td class="num">${esc(q.v)} ${esc(q.unit || '')}</td><td>${pill(q.st.st, q.st.label || '')}</td><td>${q.d ? esc(fmtDate(q.d)) : '—'}</td></tr>`).join('')}
        ${sy ? Object.entries(sy).map(([n, o]) => `<tr><td>Symptom: ${esc(n)}</td><td>${o.n}× in 30 days${o.worst != null ? `, worst ${o.worst}/10` : ''}</td><td>${pill('muted', 'Logged')}</td><td>${esc(fmtDate(o.last))}</td></tr>`).join('') : ''}`;
    }).join('');
    const gen = SY.general ? Object.entries(SY.general).map(([n, o]) => `${esc(n)} (${o.n}×)`).join(', ') : '';
    return `<section class="card dm-head"><div class="card-h"><h2>${icon('record', 18)} Chart</h2><div class="row dm-noprint"><button class="btn sm" data-act="dm-print">${icon('download', 14)} Print or save as PDF</button><a class="btn ghost sm" href="#record">Edit your record</a></div></div>
        <p>${P.age ? `${esc(P.age)} years` : 'Age not recorded'} · sex recorded for lab ranges: ${P.sex === 'F' ? 'female' : P.sex === 'M' ? 'male' : 'not recorded'}${P.heightCm ? ` · ${esc(P.heightCm)} cm` : ''}${P.weightKg ? ` · ${esc(P.weightKg)} kg` : ''}</p>
        <p class="fine">Prepared by the member from their own Myo data on ${esc(fmtDate(dayKey()))}. Some values are self-entered or from consumer devices. A summary to discuss with a clinician, not a diagnosis.${h.reviewed ? ` History last reviewed ${esc(fmtDate(h.reviewed))}.` : ' History not yet reviewed.'}</p></section>
      ${flags.length || h.allergies.length || (rec && rec.phase === 'recovering') ? `<section class="card dm-alerts"><div class="card-h"><h2>${icon('alert', 16)} Alerts</h2></div><ul class="small dm-list">
        ${flags.map((f) => `<li><b>${esc(f.name)} ${esc(f.value)} ${esc(f.unit || '')}</b>: ${esc(f.why || 'needs medical assessment')}</li>`).join('')}
        ${h.allergies.map((a) => `<li><b>Allergy: ${esc(a.what || a.name || '')}</b>${a.reaction ? ` (${esc(a.reaction)})` : ''}</li>`).join('')}
        ${rec && rec.phase === 'recovering' ? `<li><b>Recovering from ${esc(rec.name)}</b>, day ${esc(rec.daysSince)}; not yet cleared by the surgical team.</li>` : ''}</ul></section>` : ''}
      <div class="grid g-2">
        ${sec('Problem list', `${items(active, (c) => `${esc(c.name)}${c.since ? ` · since ${esc(c.since)}` : ''}`)}${past.length ? `<p class="small muted">Past: ${past.map((c) => esc(c.name)).join(', ')}</p>` : ''}`)}
        ${sec('Medicines, as taken', `${items(meds, (m) => `${esc(m.name)}${m.dose ? ` · ${esc(m.dose)}` : ''}${m.why ? ` · for ${esc(m.why)}` : ''}`)}<p class="fine">As the member reports taking them. Myo never starts, stops or doses a medicine.</p>`)}
        ${sec('Procedures', items(h.procedures, (p) => `${esc(p.what || '')}${p.year ? ` · ${esc(p.year)}` : ''}`))}
        ${sec('Family history', items(h.family, (f) => `${esc(f.rel || '')}: ${esc(f.cond || '')}${f.age ? ` at ${esc(f.age)}` : ''}`))}
        ${sec('Vitals', V.length ? `<div class="tbl-wrap"><table class="tbl compact"><thead><tr><th>Date</th><th>BP</th><th>Pulse</th><th>Temp</th><th>SpO₂</th><th>Weight</th></tr></thead><tbody>${V.map((v) => `<tr><td>${esc(fmtDate(v.d))}</td><td class="num">${v.sbp ? `${esc(v.sbp)}/${esc(v.dbp)}` : '—'}</td><td class="num">${v.hr != null ? esc(v.hr) : '—'}</td><td class="num">${v.temp != null ? esc(v.temp) : '—'}</td><td class="num">${v.spo2 != null ? esc(v.spo2) : '—'}</td><td class="num">${v.w != null ? esc(v.w) : '—'}</td></tr>`).join('')}</tbody></table></div>` : none('No vitals recorded.'))}
        ${sec('Lifestyle', `<ul class="small dm-list"><li>Tobacco: ${esc(E.tobacco || 'not recorded')}</li><li>Alcohol: ${E.alcohol != null && E.alcohol !== '' ? esc(E.alcohol) : 'not recorded'}</li><li>Work: ${esc(E.work || 'not recorded')}</li>${E.steps ? `<li>Steps: ${esc(E.steps)} a day</li>` : ''}</ul>`)}
      </div>
      <section class="card dm-sec"><div class="card-h"><h2>Results and symptoms by system</h2></div>
        ${bySys ? `<div class="tbl-wrap"><table class="tbl compact dm-chart"><thead><tr><th>Item</th><th>Value</th><th>Status</th><th>Date</th></tr></thead><tbody>${bySys}</tbody></table></div>` : none('No results or symptoms logged yet.')}
        ${gen ? `<p class="small">Other symptoms in the last 30 days: ${gen}.</p>` : ''}
        <p class="fine">Lab statuses use typical adult ranges; the lab's own range comes first. Symptoms are from the Log book.</p></section>`;
  }

  function howTab() {
    return `<div class="grid g-2">
        <section class="card"><div class="card-h"><h2>What Doctor mode is</h2></div>
          <p>Every body system in the depth a doctor learns it, from its cells to what happens to it after death, and your own record laid out the way a clinician reads a chart.</p>
          <ul class="small dm-list"><li><b>Systems</b>: cell, tissue, organ and system; typical adult values; what a clinician asks, examines and tests; your results; red flags; the system from embryo to after death.</li>
            <li><b>Cell to corpse</b>: the levels of the body, how many cells it has and replaces, dying, how death is determined, the changes after death, autopsy and donation.</li>
            <li><b>Your chart</b>: alerts, problems, medicines as you take them, allergies, procedures, family history, vitals, and results and symptoms by system. Print it for an appointment.</li></ul>
          <h3 class="bc-h3">When it's switched on</h3>
          <p class="small">The body atlas shows the clinical card for every system, and Myo AI answers in clinical language. The setting stays on this device.</p>
        </section>
        <section class="card"><div class="card-h"><h2>Limits</h2></div>
          <ul class="small dm-list"><li>This is education and a summary of your own data. It is not a diagnosis, and it doesn't replace an examination.</li>
            <li>Myo never starts, stops or doses a medicine, and never suggests one.</li>
            <li>Typical values are for adults. Children, pregnancy and older age differ, and every lab sets its own ranges.</li>
            <li>The after-death timings are typical and vary a lot. Estimating the time since death is a job for forensic experts.</li>
            <li>The chart shows what you have recorded. It may be incomplete, and some values come from consumer devices.</li></ul>
        </section>
      </div>
      <section class="card"><div class="card-h"><h2>Sources</h2><span class="muted small">${Object.keys(SRC).length} PubMed records</span></div>
        <ol class="small bs-src">${Object.keys(SRC).map((k) => `<li><a href="${pm(k)}" target="_blank" rel="noopener">${esc(SRC[k][0])}</a> <span class="muted">PMID ${SRC[k][1]}</span></li>`).join('')}</ol>
        <p class="fine">The StatPearls chapters are peer-reviewed clinical summaries on the US National Library of Medicine's bookshelf, indexed in PubMed.</p></section>`;
  }

  /* ── the clinical card the body atlas shows when Doctor mode is on ── */
  function atlasCard(k) {
    const x = D[k]; if (!x) return '';
    return `<section class="card dm-atlas"><div class="card-h"><h2>${icon('record', 16)} Doctor mode</h2><button class="btn ghost sm" data-act="dm-open" data-k="${k}">Full clinical view</button></div>
      <div class="grid g-2"><div><h3 class="bc-h3">Cells</h3><p class="small">${x.cell.map(([n]) => esc(n)).join(' · ')}</p>
        <h3 class="bc-h3">Typical adult values</h3><ul class="small dm-list">${x.vals.slice(0, 3).map(([m, v]) => `<li><b>${esc(m)}</b>: ${esc(v)}</li>`).join('')}</ul></div>
      <div><h3 class="bc-h3">First-line tests</h3><p class="small">${x.tests.slice(0, 3).map(([t]) => esc(t)).join(' · ')}</p>
        <h3 class="bc-h3">After death</h3><p class="small">${esc(x.after.split('. ')[0])}.</p></div></div></section>`;
  }

  OS.register('doctor', {
    title: 'Doctor mode', icon: 'record',
    render(s) {
      const tab = TABS.some(([k]) => k === DM.tab) ? DM.tab : 'systems', ON = on();
      const body = tab === 'life' ? lifeTab() : tab === 'chart' ? chartTab(s) : tab === 'how' ? howTab() : systemsTab(s);
      return `${OS.ui.head('Clinical depth, cell to corpse', 'Doctor mode', 'Every body system the way a doctor learns it, from its cells to what happens after death, and your own record as a clinician reads it. With PubMed sources.')}
        <div class="dm-bar"><button class="btn ${ON ? '' : 'ghost'} sm" data-act="dm-toggle" aria-pressed="${ON}">${icon('record', 14)} Doctor mode ${ON ? 'on' : 'off'}</button>
          <span class="small muted">${ON ? 'The body atlas shows clinical cards and Myo AI answers in clinical language.' : 'Switch on to add clinical cards to the body atlas and clinical language to Myo AI.'}</span></div>
        <div class="seg kt-tabs dm-noprint" role="tablist" aria-label="Doctor mode">${TABS.map(([k, l]) => `<button role="tab" aria-selected="${tab === k}" data-act="dm-tab" data-t="${k}">${l}</button>`).join('')}</div>
        ${body}${stroke()}`;
    }
  });

  OS.act('dm-tab', (el) => { DM.tab = el.dataset.t; OS.render(); });
  OS.act('dm-sys', (el) => { if (D[el.dataset.k]) DM.sys = el.dataset.k; OS.render(); });
  OS.act('dm-toggle', () => {
    const v = !on(); setOn(v);
    if (OS.logEvent) OS.logEvent('settings', `Doctor mode ${v ? 'on' : 'off'}`, '', { route: 'doctor' });
    OS.toast(v ? 'Doctor mode on: clinical cards in the body atlas, clinical language in Myo AI.' : 'Doctor mode off.'); OS.render();
  });
  OS.act('dm-open', (el) => { if (D[el.dataset.k]) DM.sys = el.dataset.k; DM.tab = 'systems'; OS.go('doctor'); });
  OS.act('dm-atlas', (el) => { if (OS.atlas && OS.atlas.state) OS.atlas.state.tab = el.dataset.t; OS.go('atlas'); });
  OS.act('dm-print', () => { try { window.print(); } catch { OS.toast('Printing isn\'t available here.'); } });

  OS.doctor = {
    D, SRC, on, setOn, atlasCard, symptoms, result,
    status() { return on() ? ['Doctor mode is on', 'good'] : ['Every system in clinical depth', 'muted']; },
    summary() { return on() ? { doctorMode: true } : null; }
  };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — MIND-BODY PRACTICE: consciousness, meditation, yoga, breath and sound in one daily protocol ═══
   Today          · a session built from the goal and minutes the member picks, fitted to today's stress (Mind
                    check-in), readiness, time of day, recovery after surgery, pregnancy and a safety check; a guided
                    player with a breath pacer, pose figures, bowl bells, an optional drone, cues read aloud and
                    mind-wandering checks; calm rated before and after
   Meditation     · nine techniques (focused attention, body scan, deep rest, open awareness, noting, kindness, walking,
                    awareness of awareness, silent sitting), six breath patterns and an eight-week course
   Yoga           · 24 poses drawn as simple stick figures, with cues, easier options and who should skip them; six
                    sequences that leave out what the safety check rules out
   Sound          · humming, toning, a bell timer, singing bowls (Sonosphere on Recovery), music and binaural beats,
                    each graded by the evidence behind it
   Consciousness  · level and content of consciousness, a day of states, the wandering mind, two kinds of attention
                    practice, the main scientific theories and what the 2025 adversarial test found; the member's own
                    attention checks
   Progress       · minutes, sessions, calm before and after, attention, the course, safety and sources
   Privacy: sessions, ratings, notes and the safety check stay on this device (localStorage "myo-practice"); they are in
   "Download my data" and removed by "Delete my data". Myo AI gets numbers only (minutes, sessions, calm change,
   attention, course week, the physical safety-check items), never notes or the mental-health items. Myo never suggests medicines or drugs to change consciousness. */
(function () {
  'use strict';
  const { esc, icon, pill, dayKey, addDays } = OS;
  const KEY = 'myo-practice';
  let MEM = null;   // when storage is blocked
  const read = () => { if (MEM) return MEM; try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { return {}; } };
  const write = (d) => { try { localStorage.setItem(KEY, JSON.stringify(d)); MEM = null; } catch { MEM = d; } };
  function data() {
    const d = read();
    d.log = Array.isArray(d.log) ? d.log.filter((x) => x && typeof x.d === 'string') : [];
    d.screen = d.screen && typeof d.screen === 'object' ? d.screen : {};
    d.prefs = Object.assign({ goal: 'calm', min: 10, bells: true, drone: true, voice: false, probes: true, weekGoal: 70 }, d.prefs || {});
    return d;
  }
  const save = (fn) => { const d = data(); fn(d); d.log = d.log.slice(-400); write(d); };

  /* ── sources: [title, PMID, short label] ── */
  const SRC = {
    goyal: ['Meditation programs for psychological stress and well-being: a systematic review and meta-analysis', 24395196, 'Goyal 2014'],
    khoury: ['Mindfulness-based stress reduction for healthy individuals: a meta-analysis', 25818837, 'Khoury 2015'],
    kuyken: ['Efficacy of mindfulness-based cognitive therapy in prevention of depressive relapse: an individual patient data meta-analysis', 27119968, 'Kuyken 2016'],
    farias: ['Adverse events in meditation practices and meditation-based therapies: a systematic review', 32820538, 'Farias 2020'],
    pascoe: ['Mindfulness mediates the physiological markers of stress: systematic review and meta-analysis', 28863392, 'Pascoe 2017'],
    tang: ['The neuroscience of mindfulness meditation', 25783612, 'Tang 2015'],
    lutz: ['Attention regulation and monitoring in meditation', 18329323, 'Lutz 2008'],
    galante: ['Effect of kindness-based meditation on health and well-being: a systematic review and meta-analysis', 24979314, 'Galante 2014'],
    kjaer: ['Increased dopamine tone during meditation-induced change of consciousness', 11958969, 'Kjaer 2002'],
    balban: ['Brief structured respiration practices enhance mood and reduce physiological arousal', 36630953, 'Balban 2023'],
    laborde: ['Effects of voluntary slow breathing on heart rate and heart rate variability: a systematic review and meta-analysis', 35623448, 'Laborde 2022'],
    zaccaro: ['How breath-control can change your life: a systematic review on psycho-physiological correlates of slow breathing', 30245619, 'Zaccaro 2018'],
    lehrer: ['Heart rate variability biofeedback improves emotional and physical health and performance: a systematic review and meta analysis', 32385728, 'Lehrer 2020'],
    weitzberg: ['Humming greatly increases nasal nitric oxide', 12119224, 'Weitzberg 2002'],
    kalyani: ["Neurohemodynamic correlates of 'OM' chanting: a pilot functional magnetic resonance imaging study", 21654968, 'Kalyani 2011'],
    wieland: ['Yoga for chronic non-specific low back pain (Cochrane review)', 36398843, 'Wieland 2022'],
    cramerSafe: ['The safety of yoga: a systematic review and meta-analysis of randomized controlled trials', 26116216, 'Cramer 2015'],
    cramerAnx: ['Yoga for anxiety: a systematic review and meta-analysis of randomized controlled trials', 29697885, 'Cramer 2018'],
    cramerDep: ['Yoga for depression: a systematic review and meta-analysis', 23922209, 'Cramer 2013'],
    cramerNeck: ['Effects of yoga on chronic neck pain: a systematic review and meta-analysis', 29050510, 'Cramer 2017'],
    hagins: ['Effectiveness of yoga for hypertension: systematic review and meta-analysis', 23781266, 'Hagins 2013'],
    youkhana: ['Yoga-based exercise improves balance and mobility in people aged 60 and over: a systematic review and meta-analysis', 26707903, 'Youkhana 2016'],
    jasien: ['Intraocular pressure rise in subjects with and without glaucoma during four common yoga positions', 26698309, 'Jasien 2015'],
    acog: ['Physical activity and exercise during pregnancy and the postpartum period: ACOG Committee Opinion 804', 32217980, 'ACOG 2020'],
    goldsby: ['Effects of singing bowl sound meditation on mood, tension, and well-being: an observational study', 27694559, 'Goldsby 2017'],
    argibay: ['Efficacy of binaural auditory beats in cognition, anxiety, and pain perception: a meta-analysis', 30073406, 'Garcia-Argibay 2019'],
    bradt: ['Music interventions for preoperative anxiety (Cochrane review)', 23740695, 'Bradt 2013'],
    dewitte: ['Music therapy for stress reduction: a systematic review and meta-analysis', 33176590, 'de Witte 2022'],
    killingsworth: ['A wandering mind is an unhappy mind', 21071660, 'Killingsworth 2010'],
    smallwood: ['The science of mind wandering: empirically navigating the stream of consciousness', 25293689, 'Smallwood 2015'],
    brewer: ['Meditation experience is associated with differences in default mode network activity and connectivity', 22114193, 'Brewer 2011'],
    mashour: ['Conscious processing and the global neuronal workspace hypothesis', 32135090, 'Mashour 2020'],
    tononi: ['Integrated information theory: from consciousness to its physical substrate', 27225071, 'Tononi 2016'],
    cogitate: ['Adversarial testing of global neuronal workspace and integrated information theories of consciousness', 40307561, 'Cogitate 2025'],
    giacino: ['Practice guideline update recommendations summary: disorders of consciousness', 30098791, 'Giacino 2018']
  };
  const pm = (k) => `https://pubmed.ncbi.nlm.nih.gov/${SRC[k][1]}/`;
  const cite = (keys) => ` <span class="pr-cite">(${keys.map((k) => `<a href="${pm(k)}" target="_blank" rel="noopener">${esc(SRC[k][2])}</a>`).join('; ')})</span>`;

  /* ── breath patterns: phases [cue, seconds, shape in | out | hold] ── */
  const BREATH = {
    sigh: { n: 'Cyclic sighing', ph: [['Breathe in through the nose', 2, 'in'], ['Top up with a short second breath in', 1, 'in'], ['Long, slow breath out through the mouth', 6, 'out']],
      use: 'Two breaths in, one long breath out. In a month-long trial, 5 minutes a day of this lifted mood more than the same time spent in mindfulness meditation.', src: ['balban'] },
    slow: { n: 'Slow breathing, 6 a minute', ph: [['Breathe in', 5, 'in'], ['Breathe out', 5, 'out']],
      use: 'Five seconds in, five out. Raises heart rate variability, a sign of the calming branch of the nervous system, during and after practice.', src: ['laborde', 'zaccaro', 'lehrer'] },
    long: { n: 'Long breath out', ph: [['Breathe in', 4, 'in'], ['Breathe out slowly', 7, 'out']],
      use: 'A longer out-breath for winding down before sleep.', src: ['zaccaro'] },
    box: { n: 'Box breathing', hold: true, ph: [['Breathe in', 4, 'in'], ['Hold', 4, 'hold'], ['Breathe out', 4, 'out'], ['Hold', 4, 'hold']],
      use: 'In, hold, out, hold, four counts each. Steadying before focused work. Breath holds are left out with heart disease, blood pressure that isn\'t controlled, or pregnancy.', src: ['balban'] },
    hum: { n: 'Humming breath (bee breath)', ph: [['Breathe in through the nose', 4, 'in'], ['Hum softly as you breathe out', 8, 'out']],
      use: 'Humming moves air through the sinuses: nasal nitric oxide rose 15-fold in one study. A calming practice, not a treatment.', src: ['weitzberg'] },
    om: { n: 'Toning "Om"', ph: [['Breathe in', 4, 'in'], ['Sound a long "Ommm" as you breathe out', 10, 'out']],
      use: 'A long vowel sound on the out-breath. A small brain-imaging pilot saw changes in calming networks; the evidence is early.', src: ['kalyani'] }
  };
  const breathTxt = (k) => BREATH[k].ph.map(([, s, sh]) => `${sh === 'in' ? 'in' : sh === 'out' ? 'out' : 'hold'} ${s}`).join(' · ');

  /* ── meditation techniques: how-to, and timed cues for the player [fraction of the step, cue] ── */
  const MED = {
    breath: { n: 'Breath focus', fam: 'Focused attention', post: 'Sitting', probes: true, src: ['lutz', 'goyal', 'tang'],
      what: 'Rest attention on the breath and come back each time it wanders. The most studied form of meditation.',
      how: ['Sit upright and relaxed. Close your eyes or rest your gaze on the floor.', 'Feel the breath where it is clearest: nostrils, chest or belly.', 'When you notice the mind has wandered, note where it went and come back. Noticing is the practice.', 'Counting breaths from 1 to 10, then starting again, can help.'],
      cues: [[0, 'Settle. Feel where your body touches the seat.'], [0.08, 'Find the breath where it is clearest.'], [0.3, 'If the mind has wandered, notice where it went, and come back.'], [0.55, 'Count breaths one to ten, then start again, if it helps.'], [0.8, 'Rest with the breath. Nothing to fix.']] },
    bodyscan: { n: 'Body scan', fam: 'Body awareness', post: 'Lying or sitting', probes: false, src: ['goyal', 'khoury'],
      what: 'Move attention slowly through the body, noticing sensation without changing it. The first practice of most eight-week courses.',
      how: ['Lie on your back or sit comfortably.', 'Start at the toes and move attention slowly up through the body.', 'Notice warmth, pressure, tingling or nothing at all. All of it counts.', 'If a part is painful, notice the edges of the feeling, or move on.'],
      cues: [[0, 'Feel the whole body resting and supported.'], [0.08, 'Bring attention to your feet and toes.'], [0.2, 'Lower legs and knees.'], [0.32, 'Thighs and hips.'], [0.44, 'Belly and lower back. Notice the breath moving here.'], [0.56, 'Chest and upper back.'], [0.66, 'Hands, arms and shoulders.'], [0.78, 'Neck, jaw, face and the top of the head.'], [0.9, 'The whole body, breathing.']] },
    nidra: { n: 'Yoga nidra (deep rest)', fam: 'Guided rest', post: 'Lying', probes: false, src: ['kjaer'],
      what: 'A guided rest lying down, between waking and sleep. A small brain-scan study measured a rise in the reward chemical dopamine during it.',
      how: ['Lie on your back (on your side in later pregnancy) with a blanket.', 'Set a short intention in your own words.', 'Follow the cues around the body, then the breath, then feelings of heavy and light.', 'Falling asleep is fine. Before driving, take a minute to wake up fully.'],
      cues: [[0, 'Lie still and let the floor take your weight.'], [0.06, 'Say a short intention to yourself, in your own words.'], [0.14, 'Right hand, right arm, right side of the body.'], [0.26, 'Left hand, left arm, left side of the body.'], [0.38, 'The back of the body, then the front.'], [0.5, 'Count breaths backwards from twenty-seven.'], [0.66, 'Feel the body heavy, sinking. Now light, floating.'], [0.8, 'Picture a calm place you know well.'], [0.92, 'Return to your intention. Then slowly move the fingers and toes.']] },
    open: { n: 'Open awareness', fam: 'Open monitoring', post: 'Sitting', probes: true, src: ['lutz'],
      what: 'Instead of one anchor, rest in awareness of whatever comes: sounds, sensations, thoughts, without following them.',
      how: ['Start with a few breaths to settle.', 'Let attention widen to everything you can hear and feel.', 'When a thought comes, let it pass like a sound in the room.', 'If you get lost, come back to the breath for a moment, then widen again.'],
      cues: [[0, 'A few breaths to settle.'], [0.12, 'Let attention widen to the sounds around you.'], [0.3, 'Include sensations in the body.'], [0.5, 'Thoughts too: let them come and go like sounds.'], [0.75, 'Rest as the space where all of this appears.']] },
    noting: { n: 'Noting', fam: 'Open monitoring', post: 'Sitting', probes: true, src: ['lutz', 'tang'],
      what: 'Label what is happening with a soft word: thinking, hearing, feeling. Labelling helps you step back from thoughts.',
      how: ['Sit comfortably and breathe naturally.', 'Each time something takes your attention, name it softly: "thinking", "hearing", "itching", "planning".', 'Then let it go and wait for the next thing.', 'One word is enough. No need to explain.'],
      cues: [[0, 'Settle with the breath.'], [0.1, 'When something takes your attention, name it softly.'], [0.4, 'Thinking, hearing, feeling. One word, then let go.'], [0.75, 'Notice the space between labels.']] },
    metta: { n: 'Loving-kindness', fam: 'Kindness', post: 'Sitting', probes: false, src: ['galante'],
      what: 'Offer good wishes in silent phrases: to yourself, someone you love, someone neutral, someone difficult, everyone.',
      how: ['Sit comfortably and bring someone you love to mind.', 'Repeat silently: "May you be safe. May you be well. May you live with ease."', 'Move the wishes to yourself, then a neutral person, then someone difficult, then all beings.', 'If a feeling doesn\'t come, that\'s fine. The intention is the practice.'],
      cues: [[0, 'Bring to mind someone you love.'], [0.06, 'May you be safe. May you be well. May you live with ease.'], [0.25, 'Now offer the same wishes to yourself.'], [0.45, 'Someone you neither like nor dislike.'], [0.62, 'Someone you find difficult, as far as feels right today.'], [0.8, 'Everyone, everywhere.']] },
    walking: { n: 'Walking meditation', fam: 'Movement', post: 'Walking', probes: false, src: ['goyal'],
      what: 'Walk slowly, feeling each step. Good when sitting still is hard or the mind is restless.',
      how: ['Find ten to twenty steps of clear space.', 'Walk slower than usual, feeling lift, move, place in each foot.', 'At the end, pause, turn, and start again.', 'Eyes open, looking a few steps ahead.'],
      cues: [[0, 'Stand still. Feel your feet on the ground.'], [0.08, 'Begin walking slowly. Lift, move, place.'], [0.4, 'If the mind wanders, come back to the soles of the feet.'], [0.8, 'Slow down a little more.']] },
    aware: { n: 'Awareness of awareness', fam: 'Consciousness', post: 'Sitting', probes: true, src: ['lutz', 'tang'],
      what: 'Notice not only what you are aware of, but the fact of being aware. A contemplative practice, not a scientific claim.',
      how: ['Settle with a few breaths.', 'Notice a sound. Then notice that you are aware of the sound.', 'Let attention rest on the knowing itself rather than its objects.', 'When it slips into thinking, notice that too, and rest again.'],
      cues: [[0, 'Settle with a few breaths.'], [0.12, 'Notice a sound. Now notice that you are aware of it.'], [0.35, 'Rest in the knowing itself, not in what is known.'], [0.6, 'When thinking returns, notice that you noticed.'], [0.85, 'Simply aware.']] },
    silent: { n: 'Silent sitting', fam: 'Unguided', post: 'Sitting', probes: false, src: ['goyal'],
      what: 'Sit in silence with a bell to start and end, and optional interval bells.', how: ['Choose your anchor: breath, sound or the body.', 'Sit until the closing bells.'], cues: [] }
  };

  /* ── an eight-week course, built on the structure of the courses studied in trials (not a licensed program) ── */
  const COURSE = [
    ['Stepping out of autopilot', 'bodyscan', 10, 'Do one routine task each day (brushing teeth, a coffee) with full attention.'],
    ['Coming back to the body', 'bodyscan', 15, 'Notice one pleasant moment each day and what you felt in the body.'],
    ['Moving with awareness', 'yoga', 20, 'Ten minutes of gentle yoga, then ten of breath focus.'],
    ['Staying present', 'breath', 20, 'Three times a day, pause for three breaths.'],
    ['Making room for what is here', 'open', 20, 'When something is hard, notice where you feel it in the body.'],
    ['Thoughts are events, not facts', 'noting', 20, 'Write down one thought a day and ask: is this a fact?'],
    ['Kindness, including to yourself', 'metta', 20, 'Each day, do one thing purely because it is good for you.'],
    ['Your practice for life', 'choose', 25, 'Pick the practice that helped most and plan when you will keep it.']
  ];

  /* ── poses: stick figures [head, neck, pelvis, elbow1, wrist1, elbow2, wrist2, knee1, foot1, knee2, foot2] in a
     100 × 100 box with the ground at 93; flags say who should skip them; alt is the pose used instead ── */
  const POSE = {
    mountain: { n: 'Mountain', s: 'Tadasana', f: [[50, 13], [50, 25], [50, 53], [44, 38], [42, 52], [56, 38], [58, 52], [47, 72], [46, 92], [53, 72], [54, 92]], flags: [],
      cue: ['Feet hip-width apart, weight even through both feet.', 'Lengthen up through the crown of the head; shoulders soft.', 'Breathe slowly through the nose.'], mod: 'Stand with your back near a wall if balance is unsteady.' },
    reach: { n: 'Upward reach', s: 'Urdhva Hastasana', f: [[50, 15], [50, 27], [50, 55], [42, 16], [46, 3], [58, 16], [54, 3], [47, 73], [46, 92], [53, 73], [54, 92]], flags: [],
      cue: ['Breathe in as the arms rise.', 'Keep the ribs soft rather than arching the low back.'], mod: 'Raise the arms only as high as the shoulders allow.' },
    tree: { n: 'Tree', s: 'Vrksasana', f: [[50, 13], [50, 25], [50, 53], [40, 16], [49, 2], [60, 16], [51, 2], [49, 72], [49, 92], [66, 63], [51, 74]], flags: ['bal'], alt: 'mountain',
      cue: ['Stand on one foot and rest the other on the ankle, calf or inner thigh, never on the knee.', 'Fix your gaze on one still point.', 'Hands at the chest or overhead.'], mod: 'Keep the toes of the lifted foot on the floor, or touch a wall.' },
    chair: { n: 'Chair', s: 'Utkatasana', f: [[59, 28], [54, 38], [42, 64], [63, 27], [70, 14], [64, 28], [71, 15], [64, 72], [56, 92], [65, 73], [57, 92]], flags: ['knee'], alt: 'mountain',
      cue: ['Sit the hips back as if into a chair.', 'Knees track over the toes; weight in the heels.', 'Arms up beside the ears, or hands at the chest.'], mod: 'Bend the knees only a little, with your back against a wall.' },
    warrior2: { n: 'Warrior II', s: 'Virabhadrasana II', f: [[50, 16], [50, 28], [50, 58], [36, 28], [22, 28], [64, 28], [78, 28], [28, 70], [28, 92], [66, 75], [82, 92]], flags: ['knee'], alt: 'mountain',
      cue: ['Wide stance; front knee bends over the ankle.', 'Back leg straight and strong.', 'Arms long at shoulder height; look past the front hand.'], mod: 'Shorten the stance and bend the front knee less.' },
    triangle: { n: 'Triangle', s: 'Trikonasana', f: [[13, 39], [22, 44], [44, 56], [24, 58], [26, 72], [22, 30], [22, 16], [32, 74], [22, 92], [62, 74], [76, 92]], flags: [],
      cue: ['Both legs straight, wide stance.', 'Reach forward, then tip the body sideways over the front leg.', 'Lower hand on the shin or a block, upper arm to the sky.'], mod: 'Rest the lower hand higher on the leg or on a chair.' },
    fold: { n: 'Standing forward bend', s: 'Uttanasana', f: [[66, 86], [62, 76], [52, 52], [60, 85], [56, 92], [62, 86], [58, 92], [52, 72], [52, 92], [53, 72], [53, 92]], flags: ['inv', 'flex'],
      cue: ['Fold from the hips with soft knees.', 'Let the head and arms hang heavy.', 'Roll up slowly, head last.'], mod: 'Bend the knees deeply, or rest the hands on the thighs.' },
    lowlunge: { n: 'Low lunge', s: 'Anjaneyasana', f: [[50, 35], [49, 46], [46, 72], [56, 34], [61, 21], [57, 35], [62, 22], [66, 72], [66, 92], [30, 92], [12, 92]], flags: ['knee'], alt: 'mountain',
      cue: ['Front knee over the ankle, back knee on a folded blanket.', 'Sink the hips forward to stretch the front of the back hip.', 'Arms up, or hands on the front thigh.'], mod: 'Keep the hands on a chair or blocks for balance.' },
    downdog: { n: 'Downward-facing dog', s: 'Adho Mukha Svanasana', f: [[23, 74], [30, 66], [50, 42], [23, 79], [16, 92], [25, 80], [18, 92], [63, 67], [76, 92], [65, 67], [78, 92]], flags: ['inv', 'wrist'], alt: 'catcow',
      cue: ['Hands shoulder-width, hips high, heels reaching down.', 'Bend the knees to keep the back long.', 'Head relaxed between the arms.'], mod: 'Do it with hands on a wall or a table instead of the floor.' },
    catcow: { n: 'Cat-cow', s: 'Marjaryasana-Bitilasana', f: [[18, 57], [26, 62], [66, 62], [26, 77], [26, 92], [27, 77], [27, 92], [66, 92], [88, 92], [67, 92], [89, 92]], flags: ['wrist'], alt: 'chaircat',
      cue: ['Hands under shoulders, knees under hips.', 'Breathe in: let the belly sink and look up.', 'Breathe out: round the back and tuck the chin.'], mod: 'Rest on the forearms, or do it seated in a chair.' },
    child: { n: "Child's pose", s: 'Balasana', f: [[37, 87], [46, 85], [72, 80], [28, 89], [14, 92], [29, 90], [15, 92], [54, 92], [78, 92], [55, 92], [79, 92]], flags: ['knee'], alt: 'corpse',
      cue: ['Sit back towards the heels, knees wide or together.', 'Rest the forehead on the floor or a cushion.', 'Breathe into the back of the ribs.'], mod: 'Put a cushion between the heels and the hips.' },
    cobra: { n: 'Low cobra', s: 'Bhujangasana', f: [[24, 68], [32, 74], [56, 90], [37, 83], [35, 92], [38, 83], [36, 92], [72, 92], [90, 92], [73, 92], [91, 92]], flags: ['prone'], alt: 'catcow',
      cue: ['Lie on the front, hands under the shoulders.', 'Lift the chest a little using the back muscles, not the arms.', 'Keep the neck long and the elbows bent.'], mod: 'Prop up on the forearms instead (sphinx).' },
    bridge: { n: 'Bridge', s: 'Setu Bandha Sarvangasana', f: [[11, 87], [22, 90], [46, 72], [32, 92], [44, 92], [33, 92], [45, 92], [62, 66], [66, 92], [63, 66], [67, 92]], flags: ['supine'], alt: 'catcow',
      cue: ['Lie on the back, knees bent, feet flat.', 'Press through the feet and lift the hips.', 'Lower one vertebra at a time.'], mod: 'Lift the hips only a little, or keep them down and just press the feet.' },
    supinetwist: { n: 'Lying twist', s: 'Supta Matsyendrasana', top: true, f: [[14, 50], [24, 50], [54, 50], [24, 36], [24, 22], [24, 64], [24, 78], [64, 66], [54, 78], [66, 70], [56, 82]], flags: ['supine', 'twist'], alt: 'sidebend',
      cue: ['Lie on the back with the knees bent.', 'Let both knees fall to one side; arms out wide.', 'Keep both shoulders heavy.'], mod: 'Put a cushion under the knees.' },
    legswall: { n: 'Legs up the wall', s: 'Viparita Karani', prop: 'wall', f: [[12, 87], [22, 90], [56, 90], [34, 92], [46, 92], [35, 92], [47, 92], [57, 64], [57, 36], [58, 64], [58, 36]], flags: ['inv', 'supine'], alt: 'corpse',
      cue: ['Sit side-on to a wall, then swing the legs up as you lie back.', 'Hips close to the wall or a little away.', 'Arms rest wherever they are comfortable.'], mod: 'Rest the calves on a chair seat instead of the wall.' },
    seatedfold: { n: 'Seated forward bend', s: 'Paschimottanasana', f: [[66, 74], [56, 78], [30, 88], [66, 84], [76, 88], [67, 85], [77, 89], [56, 89], [82, 90], [57, 90], [83, 91]], flags: ['flex'], alt: 'easy',
      cue: ['Sit with the legs long; bend the knees as much as you need.', 'Fold from the hips, not the upper back.', 'Rest the hands wherever they reach.'], mod: 'Sit on a folded blanket and keep the knees bent.' },
    boundangle: { n: 'Bound angle', s: 'Baddha Konasana', f: [[50, 44], [50, 56], [50, 84], [40, 70], [46, 88], [60, 70], [54, 88], [27, 80], [46, 90], [73, 80], [54, 90]], flags: ['hip'], alt: 'easy',
      cue: ['Soles of the feet together, knees falling open.', 'Sit tall on the sit bones.', 'Hold the feet or ankles.'], mod: 'Put cushions under the knees.' },
    easy: { n: 'Easy seat', s: 'Sukhasana', f: [[50, 44], [50, 56], [50, 84], [38, 70], [32, 82], [62, 70], [68, 82], [30, 85], [58, 90], [70, 85], [42, 90]], flags: [],
      cue: ['Sit cross-legged on a cushion so the hips are above the knees.', 'Hands rest on the knees.', 'Let the breath settle.'], mod: 'Sit on a chair if crossing the legs is uncomfortable, or not allowed after hip surgery.' },
    sidebend: { n: 'Seated side stretch', s: 'Parsva Sukhasana', f: [[61, 46], [58, 57], [50, 84], [70, 66], [78, 82], [52, 42], [64, 28], [30, 85], [58, 90], [70, 85], [42, 90]], flags: [],
      cue: ['Sit tall, one hand on the floor beside you.', 'Reach the other arm up and over.', 'Breathe into the stretched side.'], mod: 'Do it seated on a chair.' },
    corpse: { n: 'Rest', s: 'Savasana', f: [[11, 87], [22, 90], [54, 90], [36, 92], [48, 92], [37, 92], [49, 92], [70, 91], [88, 91], [71, 91], [89, 91]], flags: ['supine'], alt: 'sidelying',
      cue: ['Lie on the back, arms by the sides, palms up.', 'Let the whole body be heavy.', 'Breathe naturally.'], mod: 'Put a cushion under the knees.' },
    sidelying: { n: 'Side-lying rest', s: 'Parsva Savasana', f: [[14, 81], [24, 86], [52, 88], [34, 78], [42, 70], [34, 80], [42, 72], [66, 76], [82, 87], [67, 79], [83, 89]], flags: [],
      cue: ['Lie on your left side, head on a pillow.', 'Put a pillow between the knees.', 'Let the breath slow down.'], mod: 'Add a pillow under the belly or behind the back.' },
    chairsit: { n: 'Seated on a chair', s: 'Upavistha on a chair', prop: 'chair', f: [[44, 21], [44, 33], [44, 62], [50, 47], [58, 60], [51, 48], [59, 61], [64, 62], [64, 92], [65, 62], [65, 92]], flags: [],
      cue: ['Sit near the front of the chair, feet flat.', 'Stack the head over the shoulders over the hips.', 'Hands rest on the thighs.'], mod: 'Lean against the backrest if you need support.' },
    chaircat: { n: 'Seated cat-cow', s: 'Marjaryasana on a chair', prop: 'chair', f: [[47, 21], [45, 33], [42, 62], [52, 46], [62, 60], [53, 47], [63, 61], [64, 62], [64, 92], [65, 62], [65, 92]], flags: [],
      cue: ['Hands on the knees.', 'Breathe in: lift the chest and look slightly up.', 'Breathe out: round the back and drop the chin.'], mod: 'Make the movement small.' },
    chairtwist: { n: 'Seated twist', s: 'Bharadvajasana on a chair', prop: 'chair', f: [[44, 21], [44, 33], [44, 62], [54, 44], [60, 54], [34, 44], [37, 58], [64, 62], [64, 92], [65, 62], [65, 92]], flags: ['twist'], alt: 'chaircat',
      cue: ['Sit tall, then turn the chest to one side.', 'Hands on the backrest or the thigh.', 'Grow taller on the breath in; turn a little on the breath out.'], mod: 'Turn only halfway.' }
  };
  const FLAG = {
    inv: 'Head below the heart: skip with glaucoma, blood pressure that isn\'t controlled, or dizziness',
    prone: 'Lying on the front: skip in pregnancy',
    supine: 'Lying flat on the back: skip later in pregnancy',
    flex: 'Forward bending under load: skip with osteoporosis or a back injury',
    twist: 'Deep twisting: skip in pregnancy, with osteoporosis or with a back injury',
    hip: 'Deep hip bending: skip after hip replacement unless your surgeon allows it',
    knee: 'Deep knee bending: go gently with knee pain or after knee replacement',
    bal: 'Balance: use a wall or a chair',
    wrist: 'Weight on the hands: skip with wrist or shoulder pain'
  };
  const SUN = [['reach', 8], ['fold', 8], ['lowlunge', 10, 'R'], ['downdog', 15], ['cobra', 10], ['downdog', 15], ['lowlunge', 10, 'L'], ['fold', 8], ['reach', 8], ['mountain', 6]];
  const SEQ = {
    morning: { n: 'Morning wake-up', d: 'Standing poses and two rounds of a sun flow.', steps: [['mountain', 40], ['reach', 20], ...SUN, ...SUN, ['warrior2', 30, 1], ['triangle', 30, 1], ['tree', 30, 1], ['child', 45], ['easy', 60]], src: ['cramerAnx'] },
    desk: { n: 'Desk reset', d: 'Five minutes for a stiff neck and back, mostly from a chair.', steps: [['chairsit', 30], ['chaircat', 60], ['chairtwist', 30, 1], ['reach', 20], ['sidebend', 30, 1], ['mountain', 20]], src: ['cramerNeck'] },
    evening: { n: 'Evening wind-down', d: 'Slow floor poses, ending with legs up the wall and rest.', steps: [['catcow', 60], ['child', 60], ['seatedfold', 60], ['boundangle', 60], ['supinetwist', 45, 1], ['legswall', 120], ['corpse', 90]], src: ['cramerAnx', 'cramerDep'] },
    back: { n: 'Kind to the back', d: 'Gentle movement for an everyday stiff low back. Not a treatment for an injury.', steps: [['catcow', 90], ['child', 60], ['cobra', 30], ['child', 30], ['cobra', 30], ['bridge', 30], ['bridge', 30], ['supinetwist', 45, 1], ['corpse', 90]], src: ['wieland'] },
    balance: { n: 'Balance and steadiness', d: 'Standing poses that train balance, with a wall or chair close by.', steps: [['mountain', 30], ['tree', 30, 1], ['chair', 30], ['warrior2', 30, 1], ['lowlunge', 30, 1], ['mountain', 30]], src: ['youkhana'] },
    gentle: { n: 'Gentle and pregnancy-friendly', d: 'No lying flat on the back or front, no deep twists, a wall for balance.', steps: [['mountain', 40], ['catcow', 60], ['sidebend', 30, 1], ['boundangle', 60], ['lowlunge', 30, 1], ['child', 60], ['sidelying', 120]], src: ['acog'] }
  };

  /* ── the safety check (kept on this device) ── */
  const SCREEN = [
    ['glaucoma', 'Glaucoma or high eye pressure'], ['bp', 'High blood pressure that isn\'t controlled'], ['heart', 'Heart disease or a heart rhythm problem'],
    ['preg', 'Pregnant'], ['spine', 'Osteoporosis, or a back or neck injury'], ['hip', 'Hip or knee replacement'], ['balance', 'Dizziness, vertigo or falls'],
    ['wrist', 'Wrist or shoulder pain'], ['trauma', 'Trauma or PTSD, now or in the past'], ['psych', 'Psychosis or bipolar disorder, now or in the past']
  ];

  /* ── goals ── */
  const GOALS = {
    calm: { n: 'Calm', breath: 'sigh', seq: 'evening', med: 'breath', sound: 'hum', share: [0.2, 0.25, 0.1, 0.4] },
    sleep: { n: 'Sleep', breath: 'long', seq: 'evening', med: 'nidra', sound: 'hum', share: [0.2, 0.3, 0.1, 0.35] },
    focus: { n: 'Focus', breath: 'box', seq: 'balance', med: 'breath', sound: 'om', share: [0.15, 0.25, 0.1, 0.45] },
    energy: { n: 'Energy', breath: 'slow', seq: 'morning', med: 'open', sound: 'om', share: [0.15, 0.45, 0.1, 0.25] },
    mobility: { n: 'Mobility', breath: 'slow', seq: 'back', med: 'bodyscan', sound: null, share: [0.1, 0.65, 0, 0.2] },
    kindness: { n: 'Kindness', breath: 'slow', seq: 'evening', med: 'metta', sound: 'hum', share: [0.15, 0.15, 0.1, 0.55] },
    insight: { n: 'Awareness', breath: 'slow', seq: 'desk', med: 'aware', sound: 'om', share: [0.15, 0.15, 0.1, 0.55] }
  };
  const MINS = [5, 10, 20, 30, 45];

  /* ── context and plan ── */
  function context(s) {
    const d = data(), sc = d.screen, pg = !!(sc.preg || (OS.pregnancy && OS.pregnancy.status && (() => { try { return OS.pregnancy.status(s); } catch { return null; } })()));
    const rec = OS.procedure ? OS.procedure.recovery(s) : null, avoid = new Set();
    if (sc.glaucoma || sc.bp || sc.balance) avoid.add('inv');
    if (sc.spine) { avoid.add('flex'); avoid.add('twist'); }
    if (sc.hip) { avoid.add('hip'); avoid.add('knee'); }
    if (sc.wrist) avoid.add('wrist');
    if (pg) ['prone', 'supine', 'twist', 'inv'].forEach((x) => avoid.add(x));
    const mood = ((s.life && s.life.mood) || {})[dayKey()] || {};
    let ready = null; try { ready = OS.scores(s).readiness; } catch { /* none */ }
    return { d, preg: pg, recovering: !!(rec && rec.phase === 'recovering'), rec, avoid, noHold: !!(sc.bp || sc.heart || pg), wall: !!(sc.balance || pg), trauma: !!sc.trauma, psych: !!sc.psych, stress: Number.isFinite(+mood.stress) && mood.stress ? +mood.stress : null, ready: Number.isFinite(ready) ? ready : null, hour: new Date().getHours() };
  }
  // the pose to use for k: itself, or its alternative (up to three steps), or null when nothing fits
  function fit(k, avoid) {
    let p = k;
    for (let i = 0; i < 4 && p; i++) { const Q = POSE[p]; if (!Q) return null; if (!Q.flags.some((f) => avoid.has(f))) return p; p = Q.alt || null; }
    return null;
  }
  function poseSteps(seqKey, avoid) {
    const out = [];
    SEQ[seqKey].steps.forEach(([k, sec, side]) => {
      const p = fit(k, avoid); if (!p) return;
      if (side === 1) { out.push({ k: 'pose', key: p, sec, side: 'R' }); out.push({ k: 'pose', key: p, sec, side: 'L' }); }
      else out.push({ k: 'pose', key: p, sec, side: side === 'R' || side === 'L' ? side : null });
    });
    // the same pose twice in a row (after substitutions) becomes one longer hold
    return out.reduce((a, x) => { const l = a[a.length - 1]; if (l && l.key === x.key && l.side === x.side && !x.side) l.sec += x.sec; else a.push(x); return a; }, []);
  }
  function fitTo(steps, sec) {
    if (!steps.length || sec <= 0) return [];
    const T = steps.reduce((a, x) => a + x.sec, 0), f = Math.max(0.4, Math.min(2, sec / T));
    let out = steps.map((x) => ({ ...x, sec: Math.max(10, Math.round((x.sec * f) / 5) * 5) }));
    while (out.length > 2 && out.reduce((a, x) => a + x.sec, 0) > sec * 1.2) out.splice(out.length - 2, 1);   // keep the closing rest
    return out;
  }
  const r15 = (x) => Math.max(0, Math.round(x / 15) * 15);
  function plan(s, opts = {}) {
    const C = context(s), d = C.d, goal = GOALS[opts.goal || d.prefs.goal] ? (opts.goal || d.prefs.goal) : 'calm', G = GOALS[goal], min = opts.min || d.prefs.min, total = min * 60, notes = [];
    let breath = G.breath, seq = G.seq, med = opts.med || G.med, sound = G.sound, [sb, sy, ss, sm] = G.share;
    if (goal === 'mobility' && C.hour < 12) seq = 'morning';
    if (goal === 'calm' && C.hour < 12) seq = 'desk';
    if (C.stress >= 4 && (breath === 'box' || breath === 'slow')) { breath = 'sigh'; notes.push('Stress is high in today\'s check-in, so the breath practice uses long breaths out.'); }
    if (C.noHold && BREATH[breath].hold) { breath = 'slow'; notes.push('No breath holds: you ticked heart disease or blood pressure, or you are pregnant.'); }
    if (C.ready != null && C.ready < 50 && (seq === 'morning' || seq === 'balance')) { seq = 'evening'; notes.push(`Readiness is ${C.ready}, so the yoga is the gentle floor sequence.`); }
    if (C.preg) { seq = 'gentle'; if (med === 'nidra' || med === 'bodyscan') notes.push('Pregnancy: lie on your side for lying practices.'); notes.push('Pregnancy-friendly poses only. Ask your maternity team before starting something new.'); }
    if (C.avoid.has('inv')) notes.push('Head-down poses are left out (glaucoma, blood pressure or dizziness).');
    if (C.recovering) { sb += sy * 0.4; sm += sy * 0.6; sy = 0; notes.push(`Yoga is paused while you recover from ${C.rec.name}: breath and meditation only, until you record your surgical team's go-ahead ${OS.procedure ? OS.procedure.where() : ''}.`.replace(/\s+\./, '.')); }
    if (opts.noYoga) { sm += sy; sy = 0; }
    if (min <= 5 && goal !== 'mobility') { sm += sy + ss; sy = 0; ss = 0; }
    if (!sound) { sm += ss; ss = 0; }
    let yogaSec = r15(total * sy), soundSec = ss ? Math.max(60, r15(total * ss)) : 0, closeSec = min >= 20 ? 60 : 30, breathSec = Math.max(60, r15(total * sb));
    if (yogaSec && yogaSec < 90) { yogaSec = 0; }
    let medSec = total - yogaSec - soundSec - closeSec - breathSec;
    if (C.psych && medSec > 600) { medSec = 600; notes.push('Meditation is kept to 10 minutes at a time, so this session is shorter. Intensive practice can bring on symptoms for some people with psychosis or bipolar disorder; talk with your clinician.'); }
    if (C.trauma) notes.push('Trauma-sensitive: keep your eyes open if you prefer, move whenever you need to, and skip any instruction that doesn\'t feel right.');
    const steps = [{ k: 'breath', key: breath, sec: breathSec }];
    if (yogaSec) steps.push(...fitTo(poseSteps(seq, C.avoid), yogaSec));
    if (soundSec) steps.push({ k: 'sound', key: sound, sec: soundSec });
    if (medSec >= 60) steps.push({ k: 'med', key: med, sec: r15(medSec) || 60 });
    steps.push({ k: 'close', key: 'close', sec: closeSec });
    const why = [C.stress ? `Stress ${C.stress}/5 today` : null, C.ready != null ? `readiness ${C.ready}` : null, C.hour < 12 ? 'morning' : C.hour < 18 ? 'afternoon' : 'evening'].filter(Boolean).join(' · ');
    return { goal, min, steps, notes, why, seq: yogaSec ? seq : null, probes: !!(d.prefs.probes && MED[med] && MED[med].probes), total: steps.reduce((a, x) => a + x.sec, 0) };
  }
  // one-practice plans from the library tabs
  function single(kind, key, min, opts = {}) {
    const C = context(OS.state), steps = [], total = Math.round(min * 60);
    if (kind === 'med') { steps.push({ k: 'breath', key: 'slow', sec: 60 }); steps.push({ k: 'med', key, sec: Math.max(60, total - 90) }); steps.push({ k: 'close', key: 'close', sec: 30 }); }
    if (kind === 'breath' || kind === 'sound') { steps.push({ k: kind, key, sec: total }); steps.push({ k: 'close', key: 'close', sec: 30 }); }
    if (kind === 'seq') { const ps = poseSteps(key, C.avoid); steps.push(...ps); steps.push({ k: 'close', key: 'close', sec: 30 }); }
    return { goal: opts.goal || 'calm', min: Math.round(steps.reduce((a, x) => a + x.sec, 0) / 60), steps, notes: [], why: '', probes: !!(data().prefs.probes && kind === 'med' && MED[key] && MED[key].probes), interval: opts.interval || 0, total: steps.reduce((a, x) => a + x.sec, 0), label: opts.label || null };
  }

  /* ── stick figure ── */
  function fig(k, side, cls = '') {
    const p = POSE[k]; if (!p) return '';
    const [h, n, pe, e1, w1, e2, w2, k1, f1, k2, f2] = p.f, L = (a, b) => `M${a[0]} ${a[1]}L${b[0]} ${b[1]}`;
    const prop = p.prop === 'wall' ? '<path class="pr-prop" d="M61 18V93"/>' : p.prop === 'chair' ? '<path class="pr-prop" d="M34 28V93M34 64H60M58 64V93"/>' : '';
    const ground = p.top ? '<rect class="pr-mat" x="4" y="14" width="92" height="72" rx="4"/>' : '<path class="pr-ground" d="M3 93H97"/>';
    const body = `${prop}<path class="pr-limb" d="${[L(n, pe), L(n, e1), L(e1, w1), L(n, e2), L(e2, w2), L(pe, k1), L(k1, f1), L(pe, k2), L(k2, f2)].join('')}"/><circle class="pr-head" cx="${h[0]}" cy="${h[1]}" r="6"/>`;
    return `<svg class="pr-fig ${cls}" viewBox="0 0 100 100" role="img" aria-label="${esc(p.n)}${side === 'L' ? ', left side' : side === 'R' ? ', right side' : ''}${p.top ? ', seen from above' : ''}">${ground}${side === 'L' ? `<g transform="translate(100 0) scale(-1 1)">${body}</g>` : body}</svg>`;
  }

  /* ── sound: bowl bells and a soft drone (Web Audio, started from a tap) ── */
  const AU = { ctx: null, master: null, drone: [] };
  function actx() {
    if (AU.ctx) { if (AU.ctx.state === 'suspended') AU.ctx.resume().catch(() => {}); return AU.ctx; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
    try { const c = new AC(), m = c.createGain(); m.gain.value = 0.55; m.connect(c.destination); AU.ctx = c; AU.master = m; return c; } catch { return null; }
  }
  function bell(f = 392, vol = 1, at = 0) {
    const c = actx(); if (!c) return;
    const t = c.currentTime + at;
    [[1, 0.22], [2.76, 0.08], [5.4, 0.03], [8.93, 0.012]].forEach(([m, a]) => {
      const o = c.createOscillator(), g = c.createGain();
      o.type = 'sine'; o.frequency.value = f * m; o.detune.value = (Math.random() - 0.5) * 6;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(a * vol, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + 7 / Math.sqrt(m));
      o.connect(g).connect(AU.master); o.start(t); o.stop(t + 7.5);
    });
  }
  function drone(on) {
    const c = on ? actx() : AU.ctx; if (!c) return;
    if (on && !AU.drone.length) {
      const g = c.createGain(); g.gain.value = 0; g.connect(AU.master); g.gain.linearRampToValueAtTime(0.05, c.currentTime + 6);
      [[110, 0.07], [165, 0.11], [220.5, 0.05]].forEach(([f, r], i) => {
        const o = c.createOscillator(), og = c.createGain(), l = c.createOscillator(), lg = c.createGain();
        o.type = i ? 'sine' : 'triangle'; o.frequency.value = f; og.gain.value = 0.5 / (i + 1); l.frequency.value = r; lg.gain.value = 0.2 / (i + 1);
        l.connect(lg).connect(og.gain); o.connect(og).connect(g); o.start(); l.start(); AU.drone.push(o, l);
      });
      AU.drone.push(g);
    }
    if (!on && AU.drone.length) {
      const g = AU.drone[AU.drone.length - 1], list = AU.drone; AU.drone = [];
      try { g.gain.cancelScheduledValues(c.currentTime); g.gain.setTargetAtTime(0, c.currentTime, 0.8); } catch { /* closed */ }
      setTimeout(() => list.forEach((n) => { try { if (n.stop) n.stop(); } catch { /* stopped */ } }), 3500);
    }
  }
  function audioOff() {
    drone(false);
    const c = AU.ctx; AU.ctx = null; AU.master = null;
    if (c) setTimeout(() => { try { c.close(); } catch { /* closed */ } }, 4000);
  }
  const say = (t) => { const d = data(); if (d.prefs.voice && OS.voice && OS.voice.say) OS.voice.say(t); };

  /* ── the session player ── */
  let P = null;   // { plan, i, stage run | post | done, end, left, paused, doneMs, pre, post, probes, probeAt, probeOpen, timer, wake, ph, cue, lastBell }
  const PR = { tab: 'today', pre: null, post: null, info: null };
  const fmt = (sec) => { sec = Math.max(0, Math.round(sec)); return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`; };
  const minTxt = (sec) => sec >= 60 ? `${Math.round(sec / 60)} min` : `${sec} s`;
  function stepTitle(st) {
    if (st.k === 'pose') { const p = POSE[st.key]; return `${p.n}${st.side ? (st.side === 'R' ? ' · right side' : ' · left side') : ''}`; }
    if (st.k === 'breath' || st.k === 'sound') return BREATH[st.key].n;
    if (st.k === 'med') return MED[st.key].n;
    return 'Closing';
  }
  const KIND = { breath: 'Breath', pose: 'Yoga', sound: 'Sound', med: 'Meditation', close: 'Close' };
  async function wakeOn() {
    try {
      if (!navigator.wakeLock || document.hidden || !P) return;
      const w = await navigator.wakeLock.request('screen');
      if (P) { P.wake = w; w.addEventListener('release', () => { if (P && P.wake === w) P.wake = null; }); } else w.release();
    } catch { /* not allowed */ }
  }
  function wakeOff() { try { if (P && P.wake) P.wake.release(); } catch { /* released */ } if (P) P.wake = null; }

  function start(pl) {
    if (P && P.stage === 'run') stop(true);
    const d = data();
    P = { plan: pl, i: 0, stage: 'run', paused: false, doneMs: 0, pre: PR.pre, probes: { on: 0, off: 0, drowsy: 0, missed: 0 }, probeAt: 0, probeOpen: 0, ph: -1, cue: -1, at: new Date().toISOString(), lastInterval: 0 };
    PR.pre = null;
    actx();
    if (d.prefs.drone) drone(true);
    if (d.prefs.bells) bell(261.6, 1);
    wakeOn();
    P.timer = setInterval(tick, 250);
    begin();
    if (OS.current === 'practice') OS.render();
    const el = document.getElementById('pr-player'); if (el) el.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }
  function begin() {
    const st = P.plan.steps[P.i];
    P.end = Date.now() + st.sec * 1000; P.ph = -1; P.cue = -1; P.probeOpen = 0; P.lastInterval = Date.now();
    P.probeAt = st.k === 'med' && P.plan.probes && st.sec >= 90 ? Date.now() + (45 + Math.random() * 45) * 1000 : 0;
    const d = data();
    if (P.i > 0 && d.prefs.bells) bell(392, 0.55);
    const lead = st.k === 'pose' ? POSE[st.key].cue[0] : st.k === 'med' ? ((MED[st.key].cues[0] || [])[1] || '') : st.k === 'close' ? 'Notice how you feel now.' : '';
    say(`${stepTitle(st)}. ${lead}`);
    paint(true);
  }
  function next() {
    const st = P.plan.steps[P.i];
    P.doneMs += Math.max(0, st.sec * 1000 - Math.max(0, P.end - Date.now()));
    P.i++;
    if (P.i >= P.plan.steps.length) finish(false); else begin();
  }
  function finish(early) {
    if (!P) return;
    if (early && P.stage === 'run') { const st = P.plan.steps[P.i]; P.doneMs += Math.max(0, st.sec * 1000 - Math.max(0, P.paused ? P.left : P.end - Date.now())); P.paused = false; }
    if (P.stage === 'run' && !early) { const d = data(); if (d.prefs.bells) { bell(261.6, 0.9); bell(329.6, 0.8, 2.2); bell(392, 0.8, 4.4); } say('Session complete.'); }
    clearInterval(P.timer); P.timer = null; drone(false); wakeOff();
    P.stage = 'post'; PR.post = null;
    if (OS.current === 'practice') OS.render(); else stop(true);
  }
  function elapsedSec() { if (!P) return 0; let ms = P.doneMs; if (P.stage === 'run') { const st = P.plan.steps[P.i]; ms += Math.max(0, st.sec * 1000 - Math.max(0, (P.paused ? P.left : P.end - Date.now()))); } return ms / 1000; }
  function record(post, note) {
    const sec = elapsedSec(); if (sec < 60) return null;
    const pl = P.plan, kinds = [...new Set(pl.steps.slice(0, P.i + 1).map((x) => x.k))].filter((k) => k !== 'close');
    const e = { at: P.at, d: P.at.slice(0, 10), goal: pl.goal, label: pl.label || null, planMin: Math.round(pl.total / 60), min: Math.round(sec / 60), kinds, med: (pl.steps.find((x) => x.k === 'med') || {}).key || null,
      seq: pl.seq || null, pre: P.pre, post: post == null ? null : post, probes: P.probes, note: note ? String(note).slice(0, 200) : '' };
    e.d = dayKey(new Date(P.at));
    save((d) => { d.log.push(e); });
    return e;
  }
  // stop: from leaving the page (keep = log what was done) or from "End"
  function stop(keep) {
    if (!P) return;
    if (P.timer) clearInterval(P.timer);
    drone(false); wakeOff(); audioOff();
    if (keep && (P.stage === 'run' || P.stage === 'post')) record(null, '');
    P = null;
  }
  function tick() {
    if (!P || P.stage !== 'run' || P.paused) return;
    const now = Date.now(), st = P.plan.steps[P.i], left = P.end - now;
    if (left <= 0) { next(); return; }
    const el = (id) => document.getElementById(id);
    const clock = el('pr-clock'); if (clock) clock.textContent = fmt(left / 1000);
    const tot = el('pr-total'); if (tot) tot.textContent = `${fmt(elapsedSec())} of ${fmt(P.plan.total)}`;
    const bar = el('pr-bar'); if (bar) bar.style.width = `${Math.min(100, (elapsedSec() / P.plan.total) * 100).toFixed(1)}%`;
    const into = st.sec - left / 1000;
    if (st.k === 'breath' || st.k === 'sound') {
      const ph = BREATH[st.key].ph, cyc = ph.reduce((a, x) => a + x[1], 0); let t = into % cyc, i = 0;
      while (i < ph.length - 1 && t >= ph[i][1]) { t -= ph[i][1]; i++; }
      if (i !== P.ph) {
        P.ph = i; const [txt, sec, shape] = ph[i], orb = el('pr-orb'), cue = el('pr-cue');
        if (orb && shape !== 'hold') { orb.style.transitionDuration = `${sec}s`; orb.dataset.phase = shape; }
        if (cue) cue.textContent = txt;
      }
    } else if (st.k === 'med') {
      const C = MED[st.key].cues, f = into / st.sec; let i = -1; C.forEach((c, j) => { if (f >= c[0]) i = j; });
      if (i !== P.cue && i >= 0) { P.cue = i; const cue = el('pr-cue'); if (cue) cue.textContent = C[i][1]; if (i > 0) say(C[i][1]); }
      if (P.plan.interval && now - P.lastInterval >= P.plan.interval * 1000 && left > 20000) { P.lastInterval = now; bell(523.3, 0.45); }
      if (P.probeAt && now >= P.probeAt && !P.probeOpen && left > 15000) { P.probeOpen = now; P.probeAt = 0; bell(880, 0.3); paintProbe(); }
      if (P.probeOpen && now - P.probeOpen > 12000) { P.probes.missed++; P.probeOpen = 0; P.probeAt = left > 60000 ? now + (50 + Math.random() * 50) * 1000 : 0; paintProbe(); }
    }
  }
  function paintProbe() {
    const box = document.getElementById('pr-probe'); if (!box || !P) return;
    box.hidden = !P.probeOpen;
    if (P.probeOpen) { const b = box.querySelector('button'); if (b) b.focus({ preventScroll: true }); }
  }
  function paint(full) {
    const box = document.getElementById('pr-player'); if (!box) return;
    if (full) box.innerHTML = playerInner(); else tick();
  }
  function playerInner() {
    if (!P) return '';
    const pl = P.plan;
    if (P.stage === 'post' || P.stage === 'done') {
      const sec = elapsedSec(), pr = P.probes, n = pr.on + pr.off + pr.drowsy;
      if (P.stage === 'done') {
        const e = P.saved;
        return `<div class="pr-done"><h2>Session saved</h2><p>${e ? `${e.min} min${e.pre != null && e.post != null ? ` · calm ${e.pre} → ${e.post} (${e.post - e.pre >= 0 ? '+' : ''}${e.post - e.pre})` : ''}${n ? ` · on the practice at ${Math.round((pr.on / n) * 100)}% of checks` : ''}` : 'Under a minute, so nothing was logged.'}</p>
          <div class="row"><button class="btn" data-act="pr-close">Done</button><button class="btn ghost" data-act="pr-tab" data-t="progress">See progress</button></div></div>`;
      }
      return `<div class="pr-post"><h2>${sec >= 60 ? `${Math.round(sec / 60)} min practised` : 'Ended early'}</h2>
        ${sec >= 60 ? `<fieldset class="pr-rate"><legend>How calm do you feel now? (1 = very tense, 10 = very calm)</legend><div class="pr-chips">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((v) => `<button type="button" aria-pressed="${PR.post === v}" data-act="pr-post" data-v="${v}">${v}</button>`).join('')}</div></fieldset>
        <label class="field" for="pr-note"><span>A note for yourself (optional, stays on this device)</span><input id="pr-note" maxlength="200" placeholder="What did you notice?"></label>` : '<p class="small muted">Sessions under a minute are not logged.</p>'}
        <div class="row"><button class="btn" data-act="pr-save">${sec >= 60 ? 'Save session' : 'Close'}</button>${sec >= 60 ? '<button class="btn ghost" data-act="pr-save" data-skip="1">Save without rating</button>' : ''}</div></div>`;
    }
    const st = pl.steps[P.i], left = P.paused ? P.left / 1000 : (P.end - Date.now()) / 1000;
    const visual = st.k === 'pose' ? fig(st.key, st.side, 'pr-fig-lg')
      : `<div class="pr-orb-wrap"><div class="pr-orb" id="pr-orb" data-phase="${st.k === 'breath' || st.k === 'sound' ? 'out' : 'rest'}"></div></div>`;
    const firstCue = st.k === 'pose' ? '' : st.k === 'med' ? ((MED[st.key].cues[0] || [])[1] || MED[st.key].what) : st.k === 'close' ? 'Notice how you feel now: body, breath, mood.' : BREATH[st.key].ph[0][0];
    const poseCues = st.k === 'pose' ? `<ul class="pr-cues">${POSE[st.key].cue.map((c) => `<li>${esc(c)}</li>`).join('')}</ul><p class="fine">Easier: ${esc(POSE[st.key].mod)}</p>` : '';
    const nxt = pl.steps[P.i + 1];
    return `<div class="pr-run">
        <div class="pr-run-h"><span class="chip">${KIND[st.k]}</span><span class="muted small">Step ${P.i + 1} of ${pl.steps.length}</span><span class="num muted small" id="pr-total">${fmt(elapsedSec())} of ${fmt(pl.total)}</span></div>
        <div class="pr-prog" aria-hidden="true"><i id="pr-bar" style="width:${Math.min(100, (elapsedSec() / pl.total) * 100).toFixed(1)}%"></i></div>
        <div class="pr-stage">${visual}
          <div class="pr-now"><h2>${esc(stepTitle(st))}</h2><b class="num pr-clock" id="pr-clock">${fmt(left)}</b>
            ${st.k === 'pose' ? poseCues : `<p class="pr-cue" id="pr-cue" aria-live="polite">${esc(firstCue)}</p>`}
            ${nxt ? `<p class="fine">Next: ${esc(stepTitle(nxt))}</p>` : ''}</div></div>
        <div class="pr-probe" id="pr-probe" role="group" aria-label="Attention check" ${P.probeOpen ? '' : 'hidden'}><b>Where was your attention just now?</b>
          <div class="row"><button class="btn sm" data-act="pr-probe" data-v="on">On the practice</button><button class="btn ghost sm" data-act="pr-probe" data-v="off">Mind wandered</button><button class="btn ghost sm" data-act="pr-probe" data-v="drowsy">Drowsy</button></div></div>
        <div class="row pr-ctl"><button class="btn ghost sm" data-act="pr-pause">${P.paused ? `${icon('play', 14)} Resume` : `${icon('pause', 14)} Pause`}</button><button class="btn ghost sm" data-act="pr-skip">Skip step</button><button class="btn ghost sm" data-act="pr-end">End session</button></div>
      </div>`;
  }

  /* ── numbers ── */
  const since = (n) => dayKey(addDays(new Date(), -(n - 1)));
  function days(d0) { const d = d0 || data(), m = {}; d.log.forEach((x) => { m[x.d] = (m[x.d] || 0) + (+x.min || 0); }); return Object.entries(m).map(([d1, min]) => ({ d: d1, min })).sort((a, b) => a.d.localeCompare(b.d)); }
  const weekMin = (d) => d.log.filter((x) => x.d >= since(7)).reduce((a, x) => a + (+x.min || 0), 0);
  function calmChange(d) { const L = d.log.filter((x) => x.pre != null && x.post != null).slice(-10); if (!L.length) return null; return { avg: L.reduce((a, x) => a + (x.post - x.pre), 0) / L.length, n: L.length }; }
  function attention(d, last = 10) {
    const L = d.log.filter((x) => x.probes && x.probes.on + x.probes.off + x.probes.drowsy > 0).slice(-last); if (!L.length) return null;
    const t = L.reduce((a, x) => ({ on: a.on + x.probes.on, off: a.off + x.probes.off, drowsy: a.drowsy + x.probes.drowsy }), { on: 0, off: 0, drowsy: 0 }), n = t.on + t.off + t.drowsy;
    return { on: Math.round((t.on / n) * 100), off: Math.round((t.off / n) * 100), drowsy: Math.round((t.drowsy / n) * 100), n, sessions: L.length };
  }
  function streak(d) { const set = new Set(d.log.map((x) => x.d)); let n = 0, day = new Date(); if (!set.has(dayKey(day))) day = addDays(day, -1); while (set.has(dayKey(day))) { n++; day = addDays(day, -1); } return n; }
  function courseWeek(d) { if (!d.course || !d.course.start) return null; const w = Math.floor((new Date(dayKey()) - new Date(d.course.start)) / (7 * 864e5)) + 1; return Math.max(1, Math.min(8, w)); }
  const minutesOn = (day) => { const x = days().find((y) => y.d === day); return x && x.min ? x.min : null; };

  /* ── views ── */
  const TABS = [['today', 'Today'], ['meditate', 'Meditation'], ['yoga', 'Yoga'], ['sound', 'Sound'], ['mind', 'Consciousness'], ['progress', 'Progress']];
  const chips = (act, list, cur, label) => `<div class="pr-chips" role="group" aria-label="${esc(label)}">${list.map(([v, l]) => `<button type="button" aria-pressed="${cur === v}" data-act="${act}" data-v="${v}">${esc(l)}</button>`).join('')}</div>`;
  const sw = (k, label, on) => `<label class="pr-sw"><button type="button" class="toggle" role="switch" aria-checked="${!!on}" data-act="pr-pref" data-k="${k}"><span></span></button>${esc(label)}</label>`;
  const help = () => '<p class="fine pr-help">If practice brings up panic, distressing memories or feeling unreal, stop, open your eyes and feel your feet on the floor. <a href="#mind">Support and crisis lines are on Mind</a>; in an emergency call your local emergency number.</p>';

  function todayTab(s) {
    const d = data(), pl = plan(s), C = context(s), w = weekMin(d), cw = courseWeek(d);
    const steps = pl.steps.map((st) => `<li class="k-${st.k}"><span class="pr-k">${KIND[st.k]}</span><span>${esc(stepTitle(st))}</span><span class="num muted small">${minTxt(st.sec)}</span></li>`).join('');
    const canVoice = !!(OS.voice && (OS.voice.canSpeak || (OS.caps && OS.caps.tts)));
    return `<div class="grid g-2-1">
      <section class="card pr-build"><div class="card-h"><h2>Today's practice</h2><span class="muted small">${esc(pl.why)}</span></div>
        <div class="pr-opt"><span class="small muted">Goal</span>${chips('pr-goal', Object.entries(GOALS).map(([k, g]) => [k, g.n]), pl.goal, 'Goal')}</div>
        <div class="pr-opt"><span class="small muted">Minutes</span>${chips('pr-min', MINS.map((m) => [m, String(m)]), pl.min, 'Minutes')}</div>
        ${pl.notes.length ? `<ul class="pr-notes">${pl.notes.map((n) => `<li>${esc(n)}</li>`).join('')}</ul>` : ''}
        <ol class="pr-steps">${steps}</ol>
        <div class="pr-sws">${sw('bells', 'Bells', d.prefs.bells)}${sw('drone', 'Soft drone', d.prefs.drone)}${canVoice ? sw('voice', 'Read cues aloud', d.prefs.voice) : ''}${sw('probes', 'Attention checks', d.prefs.probes)}</div>
        <fieldset class="pr-rate"><legend>How calm do you feel right now? (1 = very tense, 10 = very calm)</legend>${chips('pr-pre', [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((v) => [v, String(v)]), PR.pre, 'Calm before')}</fieldset>
        <div class="row"><button class="btn" data-act="pr-start">${icon('play', 15)} Start · ${Math.round(pl.total / 60)} min</button></div>
        ${help()}</section>
      <div class="stack">
        <section class="card"><div class="card-h"><h2>This week</h2><span class="muted small">Last 7 days</span></div>
          <p class="pr-big"><b class="num">${w}</b> <span class="muted">of ${d.prefs.weekGoal} min</span></p>
          <span class="pr-meter"><i style="width:${Math.min(100, Math.round((w / d.prefs.weekGoal) * 100))}%"></i></span>
          <p class="fine">Trials that helped stress, anxiety and low mood mostly used 20–45 minutes a day for eight weeks.${cite(['goyal', 'khoury'])} Ten minutes a day is a good start.</p></section>
        <section class="card"><div class="card-h"><h2>Eight-week course</h2><span class="muted small">${cw ? `Week ${cw} of 8` : 'Not started'}</span></div>
          ${cw ? `<p class="small"><b>${esc(COURSE[cw - 1][0])}</b>: ${esc(COURSE[cw - 1][3])}</p><div class="row"><button class="btn sm" data-act="pr-course-go">Practise week ${cw} · ${COURSE[cw - 1][2]} min</button></div>`
            : '<p class="small">One theme and practice a week, built on the structure of the courses studied in trials.</p><div class="row"><button class="btn ghost sm" data-act="pr-tab" data-t="meditate">See the course</button></div>'}</section>
        <section class="card"><div class="card-h"><h2>Safety check</h2><span class="muted small">Tick anything that applies</span></div>
          <ul class="pr-screen">${SCREEN.map(([k, l]) => `<li><label class="pr-check"><input type="checkbox" data-change="pr-screen" data-k="${k}" ${d.screen[k] ? 'checked' : ''}> ${esc(l)}</label></li>`).join('')}</ul>
          <p class="fine">Myo leaves out the poses and breath holds that don't suit what you tick. ${C.recovering ? 'Yoga is paused during recovery from your procedure.' : ''} Yoga's side effects in trials were no more common than with usual care or other exercise.${cite(['cramerSafe'])}</p></section>
      </div></div>`;
  }

  function meditateTab(s) {
    const d = data(), cw = courseWeek(d), C = context(s);
    const card = (k) => { const m = MED[k]; return `<article class="card pr-tech"><div class="card-h"><h3>${esc(m.n)}</h3>${pill('muted', m.fam)}</div>
        <p class="small">${esc(m.what)}${cite(m.src)}</p>
        <details><summary class="small">How to</summary><ol class="small">${m.how.map((h) => `<li>${esc(h)}</li>`).join('')}</ol><p class="fine">Position: ${esc(m.post)}${m.probes ? ' · includes attention checks if switched on' : ''}</p></details>
        <div class="row">${[5, 10, 20].map((n) => `<button class="btn ${n === 10 ? '' : 'ghost'} sm" data-act="pr-one" data-kind="med" data-k="${k}" data-min="${n}">${n} min</button>`).join('')}</div></article>`; };
    const br = (k) => { const b = BREATH[k], off = b.hold && C.noHold; return `<article class="card pr-tech"><div class="card-h"><h3>${esc(b.n)}</h3><span class="num muted small">${esc(breathTxt(k))}</span></div>
        <p class="small">${esc(b.use)}${cite(b.src)}</p>
        ${off ? '<p class="fine">Left out for you: breath holds aren\'t advised with what you ticked in the safety check.</p>' : `<div class="row">${[3, 5].map((n) => `<button class="btn ${n === 5 ? '' : 'ghost'} sm" data-act="pr-one" data-kind="${k === 'hum' || k === 'om' ? 'sound' : 'breath'}" data-k="${k}" data-min="${n}">${n} min</button>`).join('')}</div>`}</article>`; };
    return `<h2 class="pr-h">Meditation</h2>
      <p class="small pr-lead">Meditation programs give small to moderate improvements in anxiety, low mood and pain, about as much as other active treatments, not more.${cite(['goyal'])} For people who have had depression more than once, an eight-week mindfulness course lowered the chance of it coming back.${cite(['kuyken'])} Effects on stress hormones and blood pressure are modest.${cite(['pascoe'])}</p>
      <div class="pr-grid">${Object.keys(MED).filter((k) => k !== 'silent').map(card).join('')}</div>
      <h2 class="pr-h">Breath</h2>
      <div class="pr-grid">${['sigh', 'slow', 'long', 'box'].map(br).join('')}</div>
      <section class="card pr-course"><div class="card-h"><h2>Eight-week course</h2><span class="muted small">${cw ? `You are in week ${cw}` : 'About 20 minutes a day'}</span></div>
        <p class="small">One theme and practice a week, built on the structure of the mindfulness courses studied in trials.${cite(['khoury', 'kuyken'])} Myo's course is a self-guided practice plan, not a licensed or therapist-led program.</p>
        <ol class="pr-weeks">${COURSE.map(([t, k, min, home], i) => `<li class="${cw === i + 1 ? 'on' : ''}"><span class="num">Week ${i + 1}</span><div><b>${esc(t)}</b><span class="small block">${k === 'yoga' ? 'Gentle yoga and breath' : k === 'choose' ? 'Your choice of practice' : esc(MED[k].n)} · ${min} min a day</span><span class="fine block">${esc(home)}</span></div></li>`).join('')}</ol>
        <div class="row">${cw ? `<button class="btn sm" data-act="pr-course-go">Practise week ${cw}</button><button class="btn ghost sm" data-act="pr-course" data-v="0">Stop the course</button>` : '<button class="btn sm" data-act="pr-course" data-v="1">Start the course today</button>'}</div></section>
      <p class="fine">About 8 in 100 people in meditation studies reported an unwanted effect, most often anxiety or low mood, sometimes in people with no history of mental health problems.${cite(['farias'])} Shorter sessions, eyes open and movement practices are gentler options.</p>${help()}`;
  }

  function yogaTab(s) {
    const C = context(s);
    const seqCard = (k) => {
      const S = SEQ[k], ps = poseSteps(k, C.avoid), sec = ps.reduce((a, x) => a + x.sec, 0), uniq = [...new Set(ps.map((x) => x.key))];
      return `<article class="card pr-seq"><div class="card-h"><h3>${esc(S.n)}</h3><span class="num muted small">${Math.round(sec / 60)} min</span></div>
        <p class="small">${esc(S.d)}${cite(S.src)}</p>
        <div class="pr-thumbs">${uniq.slice(0, 8).map((p) => fig(p, null, 'pr-fig-sm')).join('')}</div>
        <div class="row"><button class="btn sm" data-act="pr-one" data-kind="seq" data-k="${k}" ${C.recovering ? 'disabled' : ''}>${icon('play', 14)} Start</button></div></article>`;
    };
    const poseCard = (k) => {
      const p = POSE[k], out = p.flags.some((f) => C.avoid.has(f));
      return `<article class="card pr-pose ${out ? 'out' : ''}">${fig(k, null)}<div><h3>${esc(p.n)}</h3><p class="fine pr-sk">${esc(p.s)}</p>
        <ul class="small pr-cues">${p.cue.map((c) => `<li>${esc(c)}</li>`).join('')}</ul><p class="fine">Easier: ${esc(p.mod)}</p>
        ${p.flags.length ? `<p class="fine pr-flags">${p.flags.map((f) => esc(FLAG[f])).join('. ')}.</p>` : ''}
        ${out ? `<p class="fine"><b>Not for you right now</b> because of your safety check${p.alt && fit(k, C.avoid) ? `; Myo uses ${esc(POSE[fit(k, C.avoid)].n)} instead` : ''}.</p>` : ''}</div></article>`;
    };
    return `${C.recovering ? `<div class="banner warn" role="note"><strong>Yoga is paused while you recover from ${esc(C.rec.name)}.</strong> Breath, meditation and sound practices are still open. Myo shows poses again once you record your surgical team's go-ahead ${esc(OS.procedure.where())}.</div>` : ''}
      <p class="small pr-lead">Yoga helps an everyday stiff low back about as much as other exercise,${cite(['wieland'])} eases neck pain,${cite(['cramerNeck'])} anxiety${cite(['cramerAnx'])} and low mood,${cite(['cramerDep'])} improves balance in older adults${cite(['youkhana'])} and lowers blood pressure a little.${cite(['hagins'])} Head-down poses raise eye pressure within a minute, so they are left out with glaucoma.${cite(['jasien'])}</p>
      <h2 class="pr-h">Sequences</h2><div class="pr-grid">${Object.keys(SEQ).map(seqCard).join('')}</div>
      <h2 class="pr-h">Poses</h2><div class="pr-poses">${Object.keys(POSE).map(poseCard).join('')}</div>
      <p class="fine">Move within a comfortable range and never into sharp pain. Pregnant? Pick the pregnancy-friendly sequence and ask your maternity team before starting something new.${cite(['acog'])}</p>`;
  }

  function soundTab() {
    return `<p class="small pr-lead">Sound works mainly through attention, breath and relaxation. Myo uses tones and bells for comfort and timing, never as a treatment.</p>
      <div class="pr-grid">
        <article class="card pr-tech"><div class="card-h"><h3>${esc(BREATH.hum.n)}</h3>${pill('good', 'Try it')}</div><p class="small">${esc(BREATH.hum.use)}${cite(['weitzberg'])}</p>
          <div class="row"><button class="btn sm" data-act="pr-one" data-kind="sound" data-k="hum" data-min="3">3 min</button><button class="btn ghost sm" data-act="pr-one" data-kind="sound" data-k="hum" data-min="5">5 min</button></div></article>
        <article class="card pr-tech"><div class="card-h"><h3>${esc(BREATH.om.n)}</h3>${pill('warn', 'Early evidence')}</div><p class="small">${esc(BREATH.om.use)}${cite(['kalyani'])}</p>
          <div class="row"><button class="btn sm" data-act="pr-one" data-kind="sound" data-k="om" data-min="3">3 min</button><button class="btn ghost sm" data-act="pr-one" data-kind="sound" data-k="om" data-min="5">5 min</button></div></article>
        <article class="card pr-tech"><div class="card-h"><h3>Bell timer</h3>${pill('good', 'Silent sitting')}</div><p class="small">A bell to start, soft bells every five minutes if you like, and three bells to finish.</p>
          <div class="row">${[5, 10, 20, 30].map((n) => `<button class="btn ${n === 10 ? '' : 'ghost'} sm" data-act="pr-bell" data-min="${n}">${n} min</button>`).join('')}</div>
          ${sw('interval', 'Bell every 5 minutes', data().prefs.interval)}</article>
        <article class="card pr-tech"><div class="card-h"><h3>Singing bowls</h3>${pill('warn', 'Small studies')}</div><p class="small">After a bowl sound meditation, 62 people reported less tension, anger, fatigue and low mood; there was no comparison group.${cite(['goldsby'])}</p>
          ${OS.views.recovery ? '<div class="row"><a class="btn ghost sm" href="#recovery">Open the Sonosphere bowls</a></div>' : ''}</article>
        <article class="card pr-tech"><div class="card-h"><h3>Music you like</h3>${pill('good', 'Good evidence')}</div><p class="small">Listening to calm music lowered anxiety before surgery,${cite(['bradt'])} and music therapy reduced stress in many trials.${cite(['dewitte'])} Choose music you enjoy; there is no single best frequency.</p></article>
        <article class="card pr-tech"><div class="card-h"><h3>Binaural beats</h3>${pill('warn', 'Mixed evidence')}</div><p class="small">Slightly different tones in each ear. One meta-analysis found a medium effect on memory, attention, anxiety and pain across small, varied studies; treat them as optional background.${cite(['argibay'])}</p>
          ${OS.views.recovery ? '<p class="fine">Try the Focus program in the Sonosphere with headphones.</p>' : ''}</article>
      </div>
      <section class="card"><div class="card-h"><h2>What sound can't do</h2></div>
        <p class="small">Claims that particular frequencies (528 Hz, 432 Hz, "solfeggio" tones) repair DNA, cleanse organs or cure disease are not supported by evidence. Keep the volume low enough to hear the room around you, especially with headphones.</p></section>`;
  }

  function mindTab(s) {
    const d = data(), A = attention(d), L = d.log.filter((x) => x.probes && x.probes.on + x.probes.off + x.probes.drowsy > 0).slice(-12);
    const tip = !A ? '' : A.drowsy >= 30 ? 'Drowsiness is common in your checks: try practising earlier in the day, sitting upright or with the eyes slightly open.' : A.off >= 50 ? 'Your mind wanders often, like most people\'s. Noticing it is the skill: each check you answer honestly is a rep.' : 'Your attention stays with the practice in most checks. Try Open awareness or Awareness of awareness next.';
    const hist = L.length ? `<div class="pr-att">${L.map((x) => { const n = x.probes.on + x.probes.off + x.probes.drowsy, p = (v) => Math.round((v / n) * 100); return `<div class="pr-att-row" title="${esc(x.d)}"><span class="num small muted">${esc(x.d.slice(5))}</span><span class="pr-att-bar"><i class="on" style="width:${p(x.probes.on)}%"></i><i class="off" style="width:${p(x.probes.off)}%"></i><i class="dz" style="width:${p(x.probes.drowsy)}%"></i></span><span class="num small">${p(x.probes.on)}%</span></div>`; }).join('')}</div>
      <p class="fine pr-key"><i class="on"></i> On the practice <i class="off"></i> Mind wandered <i class="dz"></i> Drowsy</p>` : '';
    return `<div class="grid g-2">
      <section class="card"><div class="card-h"><h2>What consciousness is</h2></div>
        <p class="small">Clinicians separate two things: the <b>level</b> of consciousness (how awake you are) and its <b>content</b> (what you are aware of). After a severe brain injury, people can pass through coma, an awake but unresponsive state and a minimally conscious state; guidelines ask for repeated expert assessment because these are easy to mistake for one another.${cite(['giacino'])}</p>
        ${OS.views.doctor ? '<p class="small"><button class="link" data-act="dm-open" data-k="nervous">The nervous system in Doctor mode</button></p>' : ''}</section>
      <section class="card"><div class="card-h"><h2>A day of states</h2></div>
        <ul class="pr-states small">
          <li><b>Alert</b> Clear, focused attention on the task in front of you.</li>
          <li><b>Absorbed</b> Deep focus where time seems to pass quickly, often called flow.</li>
          <li><b>Mind-wandering</b> Thoughts drift to the past, the future or daydreams.</li>
          <li><b>Drowsy</b> Attention fades; the step before light sleep.</li>
          <li><b>Light and deep sleep</b> Awareness of the outside world switches off; deep sleep restores the body.</li>
          <li><b>Dreaming</b> Vivid experience during REM sleep, with the body still.</li>
          <li><b>Meditative</b> Alert but relaxed, with more awareness of where attention is.</li></ul>
        ${OS.views.sleep ? '<a class="link small" href="#sleep">Your sleep</a>' : ''}</section>
      <section class="card"><div class="card-h"><h2>The wandering mind</h2></div>
        <p class="small">When thousands of people were asked through their phones what they were thinking, their minds were off the task about as often as on it, and they were less happy when wandering.${cite(['killingsworth'])} A set of brain areas called the default mode network is active during mind-wandering;${cite(['smallwood'])} experienced meditators showed less activity there.${cite(['brewer'])}</p></section>
      <section class="card"><div class="card-h"><h2>Two kinds of attention practice</h2></div>
        <p class="small"><b>Focused attention</b> holds one anchor, such as the breath, and returns to it. <b>Open monitoring</b> rests in awareness of whatever arises without holding on. They train different skills and often come in that order.${cite(['lutz', 'tang'])}</p></section>
    </div>
    <section class="card"><div class="card-h"><h2>Your attention</h2><span class="muted small">${A ? `${A.n} checks across ${A.sessions} sessions` : 'From attention checks during meditation'}</span></div>
      ${A ? `<div class="pr-hst"><div class="hstat"><span>On the practice</span><b class="num">${A.on}%</b></div><div class="hstat"><span>Mind wandered</span><b class="num">${A.off}%</b></div><div class="hstat"><span>Drowsy</span><b class="num">${A.drowsy}%</b></div></div>${hist}<p class="small">${esc(tip)}</p>`
        : '<p class="small muted">Switch on attention checks and do a Breath focus, Open awareness, Noting or Awareness of awareness session. A soft chime asks where your attention was, a few times a session.</p>'}
      <p class="fine">These checks measure attention, one part of consciousness. Myo doesn't claim to measure consciousness itself.</p></section>
    <section class="card"><div class="card-h"><h2>How science explains consciousness</h2><span class="muted small">No settled answer yet</span></div>
      <p class="small"><b>Global workspace:</b> information becomes conscious when it is broadcast widely across the brain, with the front of the brain playing a large part.${cite(['mashour'])} <b>Integrated information:</b> consciousness corresponds to how much a system integrates information, centred on the back of the brain.${cite(['tononi'])}</p>
      <p class="small">In 2025, both camps agreed on a test in advance. With 256 people and three kinds of brain recording, the results matched some predictions of each theory and challenged key claims of both.${cite(['cogitate'])}</p></section>
    <section class="card"><div class="card-h"><h2>What Myo won't do</h2></div>
      <ul class="small pr-wont"><li>Guide the use of any drug or substance to change consciousness.</li><li>Teach fast breathing with breath holds: it can cause fainting, and is dangerous in water or while driving.</li><li>Claim that sounds or frequencies heal, or change your brain waves to treat anything.</li><li>Diagnose. If you notice changes in memory, awareness or confusion, see a clinician; sudden confusion is an emergency.</li></ul>${help()}</section>`;
  }

  function progressTab(s) {
    const d = data(), w = weekMin(d), cc = calmChange(d), A = attention(d), st = streak(d), n7 = d.log.filter((x) => x.d >= since(7)).length;
    const last14 = Array.from({ length: 14 }, (_, i) => dayKey(addDays(new Date(), i - 13))), byDay = Object.fromEntries(days(d).map((x) => [x.d, x.min])), mx = Math.max(10, ...last14.map((k) => byDay[k] || 0));
    const recent = d.log.slice(-10).reverse();
    const groups = [['Meditation', ['goyal', 'khoury', 'kuyken', 'farias', 'pascoe', 'tang', 'lutz', 'galante', 'kjaer']], ['Breath', ['balban', 'laborde', 'zaccaro', 'lehrer', 'weitzberg', 'kalyani']],
      ['Yoga', ['wieland', 'cramerSafe', 'cramerAnx', 'cramerDep', 'cramerNeck', 'hagins', 'youkhana', 'jasien', 'acog']], ['Sound and music', ['goldsby', 'argibay', 'bradt', 'dewitte']], ['Consciousness', ['killingsworth', 'smallwood', 'brewer', 'mashour', 'tononi', 'cogitate', 'giacino']]];
    return `<div class="pr-hst"><div class="hstat"><span>This week</span><b class="num">${w} min</b></div><div class="hstat"><span>Sessions, 7 days</span><b class="num">${n7}</b></div><div class="hstat"><span>Streak</span><b class="num">${st} d</b></div>
        <div class="hstat"><span>Calm change</span><b class="num">${cc ? `${cc.avg >= 0 ? '+' : ''}${cc.avg.toFixed(1)}` : '–'}</b></div><div class="hstat"><span>Attention</span><b class="num">${A ? A.on + '%' : '–'}</b></div></div>
      <div class="grid g-2-1">
        <section class="card"><div class="card-h"><h2>Last 14 days</h2><span class="muted small">Minutes a day</span></div>
          <div class="pr-days" role="img" aria-label="Minutes of practice on each of the last 14 days">${last14.map((k) => `<div class="pr-day" title="${esc(k)}: ${byDay[k] || 0} min"><span class="pr-day-bar"><i style="height:${Math.round(((byDay[k] || 0) / mx) * 100)}%"></i></span><span class="num fine">${esc(k.slice(8))}</span></div>`).join('')}</div>
          <div class="pr-opt"><span class="small muted">Weekly goal</span>${chips('pr-wgoal', [[35, '35 min'], [70, '70 min'], [140, '140 min'], [210, '210 min']], d.prefs.weekGoal, 'Weekly goal')}</div>
          ${cc ? `<p class="small">Across your last ${cc.n} rated sessions, calm moved ${cc.avg >= 0 ? 'up' : 'down'} by ${Math.abs(cc.avg).toFixed(1)} points on average (1–10 scale). Ratings straight after a session show the short-term effect, not a lasting one.</p>` : '<p class="small muted">Rate your calm before and after a session to see the change here.</p>'}
          ${OS.proof ? '<p class="small"><button class="link" data-act="pf-open" data-k="practice">Is practice changing your stress, sleep or HRV? Check it in Insights</button></p>' : ''}</section>
        <section class="card"><div class="card-h"><h2>Recent sessions</h2><span class="muted small">${d.log.length} logged on this device</span></div>
          ${recent.length ? `<ul class="pr-log">${recent.map((x) => `<li><span class="num muted small">${esc(x.d)}</span><b>${esc(x.label || (GOALS[x.goal] || {}).n || 'Practice')}</b><span class="small">${x.min} min${x.pre != null && x.post != null ? ` · calm ${x.pre}→${x.post}` : ''}</span>${x.note ? `<span class="fine block">${esc(x.note)}</span>` : ''}</li>`).join('')}</ul>
            <button class="link small" data-act="pr-clear">Clear practice history on this device</button>` : '<p class="small muted">No sessions yet. Start one from Today.</p>'}</section>
      </div>
      <section class="card"><div class="card-h"><h2>Sources</h2><span class="muted small">${Object.keys(SRC).length} studies and reviews, each linked to PubMed</span></div>
        <div class="pr-src">${groups.map(([t, ks]) => `<div><h3>${esc(t)}</h3><ul class="small">${ks.map((k) => `<li><a href="${pm(k)}" target="_blank" rel="noopener">${esc(SRC[k][0])}</a> <span class="muted">${esc(SRC[k][2])}</span></li>`).join('')}</ul></div>`).join('')}</div>
        <p class="fine">Practice sessions, ratings, notes and your safety check stay on this device. They are in Download my data and removed by Delete my data. Myo AI sees totals only, never your notes.</p></section>`;
  }

  OS.register('practice', {
    title: 'Mind-body practice', icon: 'mind',
    render(s) {
      const d = data(), w = weekMin(d), cc = calmChange(d);
      const body = { today: todayTab, meditate: meditateTab, yoga: yogaTab, sound: soundTab, mind: mindTab, progress: progressTab }[PR.tab](s);
      return `${OS.ui.head('Mind · practice', 'Mind-body practice', 'Meditation, yoga, breath and sound in one daily practice, fitted to your stress, sleep and readiness, with every method linked to its research.',
        `<div class="hstat"><span>This week</span><b class="num">${w} min</b></div><div class="hstat"><span>Calm change</span><b class="num">${cc ? `${cc.avg >= 0 ? '+' : ''}${cc.avg.toFixed(1)}` : '–'}</b></div>`)}
        ${P ? `<section class="card pr-player" id="pr-player" aria-label="Practice session">${playerInner()}</section>` : ''}
        <div class="seg kt-tabs pr-tabs" role="tablist" aria-label="Practice">${TABS.map(([k, l]) => `<button role="tab" aria-selected="${PR.tab === k}" class="${PR.tab === k ? 'on' : ''}" data-act="pr-tab" data-t="${k}">${l}</button>`).join('')}</div>
        ${body}`;
    },
    mount() {
      if (P && P.stage === 'run') { P.ph = -1; P.cue = -1; tick(); }
      const vis = () => { if (document.hidden) return; if (P && P.stage === 'run' && !P.wake) wakeOn(); };
      document.addEventListener('visibilitychange', vis);
      return () => { document.removeEventListener('visibilitychange', vis); if (location.hash.slice(1).split('?')[0] !== 'practice') stop(true); };   // a re-render keeps the session going
    }
  });

  /* ── actions ── */
  const setPref = (k, v) => save((d) => { d.prefs[k] = v; });
  OS.act('pr-tab', (el) => { PR.tab = el.dataset.t; OS.render(); window.scrollTo({ top: 0 }); });
  OS.act('pr-goal', (el) => { setPref('goal', el.dataset.v); OS.render(); });
  OS.act('pr-min', (el) => { setPref('min', +el.dataset.v); OS.render(); });
  OS.act('pr-wgoal', (el) => { setPref('weekGoal', +el.dataset.v); OS.render(); });
  OS.act('pr-pref', (el) => { const k = el.dataset.k, v = el.getAttribute('aria-checked') !== 'true'; setPref(k, v); el.setAttribute('aria-checked', String(v)); if (k === 'drone' && P && P.stage === 'run') drone(v); if (k === 'voice' && !v && OS.voice && OS.voice.hush) OS.voice.hush(); });
  OS.act('pr-pre', (el) => { PR.pre = +el.dataset.v; OS.render(); });
  OS.act('pr-post', (el) => { PR.post = +el.dataset.v; document.querySelectorAll('[data-act="pr-post"]').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.v === PR.post))); });
  OS.act('pr-start', () => start(plan(OS.state)));
  OS.act('pr-one', (el) => {
    const kind = el.dataset.kind, k = el.dataset.k, min = +el.dataset.min || 5;
    if (kind === 'seq' && context(OS.state).recovering) { OS.toast('Yoga is paused during recovery from your procedure.'); return; }
    const label = kind === 'seq' ? SEQ[k].n : kind === 'med' ? MED[k].n : BREATH[k].n;
    start(single(kind, k, min, { label, goal: kind === 'med' && k === 'metta' ? 'kindness' : kind === 'seq' ? 'mobility' : 'calm' }));
  });
  OS.act('pr-bell', (el) => { const min = +el.dataset.min || 10; start(single('med', 'silent', min, { label: `Bell timer · ${min} min`, interval: data().prefs.interval ? 300 : 0 })); });
  OS.act('pr-course', (el) => { save((d) => { if (el.dataset.v === '1') d.course = { start: dayKey() }; else delete d.course; }); OS.render(); });
  OS.act('pr-course-go', () => {
    const d = data(), w = courseWeek(d); if (!w) return;
    const [t, k, min] = COURSE[w - 1];
    if (k === 'yoga') { const pl = plan(OS.state, { goal: 'calm', min: 20, med: 'breath' }); pl.label = `Course week ${w}: ${t}`; start(pl); return; }
    if (k === 'choose') { PR.tab = 'meditate'; OS.render(); OS.toast('Pick the practice that helped you most.'); return; }
    start(single('med', k, min, { label: `Course week ${w}: ${t}` }));
  });
  OS.act('pr-pause', () => {
    if (!P || P.stage !== 'run') return;
    if (P.paused) { P.paused = false; P.end = Date.now() + P.left; P.ph = -1; if (data().prefs.drone) drone(true); }
    else { P.paused = true; P.left = P.end - Date.now(); drone(false); }
    paint(true);
  });
  OS.act('pr-skip', () => { if (P && P.stage === 'run' && !P.paused) next(); else if (P && P.paused) { P.paused = false; P.end = Date.now(); next(); } });
  OS.act('pr-end', () => { if (P && P.stage === 'run') finish(true); });
  OS.act('pr-probe', (el) => {
    if (!P || !P.probeOpen) return;
    const v = el.dataset.v; P.probes[v] = (P.probes[v] || 0) + 1; P.probeOpen = 0;
    const left = P.end - Date.now(); P.probeAt = left > 70000 ? Date.now() + (50 + Math.random() * 50) * 1000 : 0;
    paintProbe();
  });
  OS.act('pr-save', (el) => {
    if (!P) return;
    const note = (document.getElementById('pr-note') || {}).value || '', e = record(el.dataset.skip ? null : PR.post, note);
    audioOff();
    P.saved = e; P.stage = 'done'; PR.post = null;
    if (e) OS.toast(`Saved ${e.min} min of practice`);
    OS.render();
  });
  OS.act('pr-close', () => { P = null; OS.render(); });
  OS.act('pr-clear', () => { if (!window.confirm('Clear all practice sessions saved on this device?')) return; save((d) => { d.log = []; }); OS.render(); OS.toast('Practice history cleared'); });
  OS.change('pr-screen', (el) => { save((d) => { d.screen[el.dataset.k] = el.checked; if (!el.checked) delete d.screen[el.dataset.k]; }); OS.render(); });

  /* ── for Insights, Myo AI, the hub, Brain chemistry and data rights ── */
  OS.practice = {
    SRC, POSE, SEQ, MED, BREATH, GOALS, read, write: (d) => write(d), plan: (s, o) => plan(s || OS.state, o), fig, days: () => days(), minutesOn,
    status() { const d = data(), w = weekMin(d); return w ? [`${w} min this week`, w >= d.prefs.weekGoal ? 'good' : 'muted'] : ['Meditation, yoga, breath and sound', 'muted']; },
    summary() {
      const d = data(); if (!d.log.length && !Object.keys(d.screen).length) return null;
      const last = d.log[d.log.length - 1], cc = calmChange(d), A = attention(d);
      return { minutesLast7Days: weekMin(d), sessionsLast7Days: d.log.filter((x) => x.d >= since(7)).length, weeklyGoalMin: d.prefs.weekGoal, streakDays: streak(d),
        lastSession: last ? { date: last.d, goal: last.goal, minutes: last.min, practice: last.label || null } : null,
        calmChangeAvg: cc ? +cc.avg.toFixed(1) : null, calmRatedSessions: cc ? cc.n : 0, attentionOnPracticePct: A ? A.on : null, mindWanderedPct: A ? A.off : null, drowsyPct: A ? A.drowsy : null,
        courseWeek: courseWeek(d), safetyCheck: Object.keys(d.screen).filter((k) => d.screen[k] && k !== 'trauma' && k !== 'psych') };   // the mental-health items stay on this device, like Mind
    },
    get session() { return P ? { stage: P.stage, step: P.i, steps: P.plan.steps.length } : null; },
    _stop: () => stop(false)
  };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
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
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — BRAIN RECORDINGS: five ways to record the brain, one model across them, and your own EEG file ═══
   Devices    · EEG, MEG, intracranial EEG, fMRI and fNIRS: what each measures, from where, how fast and how sharp,
                what it costs and whether it works at home; a speed-against-detail chart; what Myo reads today
   One model  · how a brain foundation model learns: cut every recording into short patches, hide three quarters,
                predict them. The figures a 2026 open model reported from 113,000 hours of recordings (preprint, not
                yet peer reviewed), and a demo that runs on this device: hide 3/4 of an EEG trace and fill it in three
                ways, with a model-size control that also shows overfitting
   Your file  · an EDF, EDF+ or BDF recording read on this device: pick a channel, see a spectrogram of the whole
                session or night, the average spectrum, the alpha peak, slow-wave and artefact share. Raw signals are
                never stored or sent; only summary numbers are saved, on this device
   Limits     · what consumer headbands can and cannot measure, why nobody can read thoughts from a headband, what
                clinical EEG is for, neural-data rights, what Myo won't do, and sources
   Education and simulation, not diagnosis: Myo does not score sleep stages, detect seizures or diagnose anything from
   brain recordings. Saved summaries live in localStorage "myo-brainrec" (in Download my data, removed by Delete my
   data) and are never sent to your account or to Myo AI. The patient field of an EDF header is never read. */
(function () {
  'use strict';
  const { esc, icon, pill, dayKey } = OS;
  const KEY = 'myo-brainrec';
  let MEM = null;
  const read = () => { if (MEM) return MEM; try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { return {}; } };
  const write = (d) => { try { localStorage.setItem(KEY, JSON.stringify(d)); MEM = null; } catch { MEM = d; } };
  const data = () => { const d = read(); d.log = Array.isArray(d.log) ? d.log.filter((x) => x && typeof x.d === 'string') : []; return d; };
  const save = (fn) => { const d = data(); fn(d); d.log = d.log.slice(-50); write(d); };

  /* ── sources: [title, PMID, short label] ── */
  const SRC = {
    cohen: ['Where does EEG come from and what does it mean?', 28314445, 'Cohen 2017'],
    baillet: ['Magnetoencephalography for brain electrophysiology and imaging', 28230841, 'Baillet 2017'],
    parvizi: ['Promises and limitations of human intracranial electroencephalography', 29507407, 'Parvizi 2018'],
    logo: ['What we can do and what we cannot do with fMRI', 18548064, 'Logothetis 2008'],
    pinti: ['The present and future use of functional near-infrared spectroscopy (fNIRS) for cognitive neuroscience', 30085354, 'Pinti 2020'],
    pinti18: ['A review on the use of wearable functional near-infrared spectroscopy in naturalistic environments', 30643322, 'Pinti 2018'],
    sej: ['Putting big data to good use in neuroscience', 25349909, 'Sejnowski 2014'],
    krig: ['Choosing MUSE: validation of a low-cost, portable EEG system for ERP research', 28344546, 'Krigolson 2017'],
    klim: ['EEG alpha and theta oscillations reflect cognitive and memory performance: a review and analysis', 10209231, 'Klimesch 1999'],
    bendr: ['BENDR: using transformers and a contrastive self-supervised learning task to learn from massive amounts of EEG data', 34248521, 'Kostas 2021'],
    berry: ['AASM scoring manual updates for 2017 (version 2.4)', 28416048, 'Berry 2017'],
    perslev: ['U-Sleep: resilient high-frequency sleep staging', 33859353, 'Perslev 2021'],
    phan: ['Automatic sleep staging of EEG signals: recent development, challenges, and future directions', 35320788, 'Phan 2022'],
    benic: ['Automated seizure detection using wearable devices: a clinical practice guideline of the ILAE and IFCN', 33666944, 'Beniczky 2021'],
    tang: ['Semantic reconstruction of continuous language from non-invasive brain recordings', 37127759, 'Tang 2023'],
    willett: ['A high-performance speech neuroprosthesis', 37612500, 'Willett 2023'],
    yuste: ['Four ethical priorities for neurotechnologies and AI', 29120438, 'Yuste 2017'],
    ienca: ['Towards new human rights in the age of neuroscience and neurotechnology', 28444626, 'Ienca 2017']
  };
  const pm = (k) => `https://pubmed.ncbi.nlm.nih.gov/${SRC[k][1]}/`;
  const cite = (keys) => ` <span class="pr-cite">(${keys.map((k) => `<a href="${pm(k)}" target="_blank" rel="noopener">${esc(SRC[k][2])}</a>`).join('; ')})</span>`;

  /* ── the five devices. t: time resolution in seconds, s: spatial resolution in mm (typical, for the chart) ── */
  const DEV = {
    eeg: { n: 'EEG', long: 'Electroencephalography', t: 0.001, s: 20, home: 'Yes',
      what: 'Electric fields from large groups of cortical neurons firing in step, picked up through the scalp.', where: 'Electrodes on the scalp: gel, saline or dry.',
      speed: 'Milliseconds', detail: 'Several centimetres; the skull blurs the signal', deep: 'Mostly the outer cortex. Deep structures are hard to see.',
      cost: 'Consumer headbands cost a few hundred dollars; clinical systems tens of thousands.', use: 'Sleep studies, epilepsy, anaesthesia depth, brain–computer interfaces, research.',
      myo: 'Reads EDF, EDF+ and BDF files on the Your file tab, and streams from supported headbands in the BCI lab where that page is part of the app.', src: ['cohen', 'krig'] },
    meg: { n: 'MEG', long: 'Magnetoencephalography', t: 0.001, s: 6, home: 'No',
      what: 'The tiny magnetic fields made by the same neural currents EEG picks up.', where: 'A helmet of sensors in a magnetically shielded room. Newer optically pumped sensors can be worn.',
      speed: 'Milliseconds', detail: 'About 5 mm to 1 cm for sources near the surface', deep: 'Locates surface sources better than EEG; weaker for deep sources.',
      cost: 'Millions of dollars per system; a few hundred exist worldwide.', use: 'Locating seizure sources and language areas before surgery, research.',
      myo: 'Not something you can use at home. You can keep a clinic report in your Health record.', src: ['baillet'] },
    ieeg: { n: 'iEEG', long: 'Intracranial EEG', t: 0.001, s: 1, home: 'No',
      what: 'Electric activity recorded on the brain surface or inside it.', where: 'Electrodes placed during surgery, usually for people with epilepsy being assessed for an operation.',
      speed: 'Milliseconds', detail: 'Millimetres, but only where electrodes were placed for medical reasons', deep: 'Can reach deep structures where a depth electrode is placed.',
      cost: 'Part of an epilepsy surgery assessment.', use: 'Finding where seizures start, mapping function before surgery, speech neuroprostheses in clinical trials.',
      myo: 'Not at home, and never through Myo: these electrodes are placed by surgeons for medical reasons. Myo\'s own chip is needle-free and worn on the skin.', src: ['parvizi', 'willett'] },
    fmri: { n: 'fMRI', long: 'Functional MRI', t: 2, s: 2, home: 'No',
      what: 'Changes in blood oxygen that follow neural activity a few seconds later (the BOLD signal).', where: 'Lying still inside an MRI scanner.',
      speed: 'An image every 1–2 seconds; the blood response itself peaks about 5 seconds after activity', detail: '1–3 mm across the whole brain', deep: 'Sees the whole brain, deep structures included, but indirectly and slowly.',
      cost: 'Hundreds of dollars per scanner hour.', use: 'Research, and mapping language and movement areas before surgery.',
      myo: 'Not at home. MRI reports and DICOM images can be kept on the Imaging page.', src: ['logo'] },
    fnirs: { n: 'fNIRS', long: 'Functional near-infrared spectroscopy', t: 0.5, s: 25, home: 'Some',
      what: 'Changes in blood oxygen measured with near-infrared light shone through the scalp.', where: 'A cap or headband of light sources and detectors; some are wearable and wireless.',
      speed: 'Samples many times a second, but the blood response takes seconds', detail: '1–3 cm', deep: 'Only the outer 1–2 cm of cortex.',
      cost: 'Thousands to tens of thousands of dollars.', use: 'Research in everyday settings, with infants, and in movement and rehabilitation studies.',
      myo: 'Not supported yet.', src: ['pinti', 'pinti18'] }
  };

  const BANDS = [['delta', 'Delta', 0.5, 4], ['theta', 'Theta', 4, 8], ['alpha', 'Alpha', 8, 12], ['sigma', 'Sigma', 12, 15], ['beta', 'Beta', 15, 30]];
  const BAND_NOTE = { delta: 'deep sleep, and eye movements or sweat', theta: 'drowsiness and light sleep', alpha: 'relaxed wakefulness with the eyes closed', sigma: 'sleep spindles in light sleep', beta: 'alert thinking, and muscle tension' };

  const BR = { tab: 'devices', dev: 'eeg', file: null, H: null, chan: 0, res: null, busy: false, prog: 0, err: '', demo: null, method: 'rhythm', K: 1, snip: null };
  const TABS = [['devices', 'Devices'], ['model', 'One model'], ['file', 'Your file'], ['limits', 'Limits and rights']];

  /* ── small maths ── */
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function fft(re, im) {
    const n = re.length;
    for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
    for (let len = 2; len <= n; len <<= 1) {
      const a = -2 * Math.PI / len, wr = Math.cos(a), wi = Math.sin(a);
      for (let i = 0; i < n; i += len) {
        let cr = 1, ci = 0;
        for (let k = 0; k < len / 2; k++) {
          const p = i + k, q = p + len / 2, tr = re[q] * cr - im[q] * ci, ti = re[q] * ci + im[q] * cr;
          re[q] = re[p] - tr; im[q] = im[p] - ti; re[p] += tr; im[p] += ti;
          const ncr = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = ncr;
        }
      }
    }
  }
  const pow2 = (n) => 2 ** Math.floor(Math.log2(Math.max(2, n)));
  const fmtDur = (sec) => { const h = Math.floor(sec / 3600), m = Math.round((sec % 3600) / 60); return h ? `${h} h ${m} min` : `${Math.max(1, Math.round(sec / 60))} min`; };
  const clock = (sec) => { const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = Math.floor(sec % 60); return h ? `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}` : `${m}:${String(s).padStart(2, '0')}`; };

  /* ── demo trace: eyes-closed EEG, where alpha dominates: alpha that waxes and wanes, a little theta, a small
        1/f background and noise (µV). Tested over 60 traces: the 1-rhythm model misses about 26% of the hidden
        signal, a flat line about 103%, a straight line about 183%; more rhythms do worse (too little data) ── */
  function synth(seed, fs = 128, sec = 2) {
    const R = rng(seed), N = fs * sec, x = new Float32Array(N), fa = 9 + R() * 2.5, pa = R() * 6.28, pt = R() * 6.28, comps = [];
    for (let f = 1; f <= 40; f += 1.5) comps.push([f, 4 / Math.sqrt(f) * (0.5 + R()), R() * 6.28]);
    for (let i = 0; i < N; i++) {
      const t = i / fs; let v = (28 + 8 * Math.sin(2 * Math.PI * 0.45 * t + pa)) * Math.sin(2 * Math.PI * fa * t + pa) + 5 * Math.sin(2 * Math.PI * 5.5 * t + pt);
      for (const [f, a, p] of comps) v += a * Math.sin(2 * Math.PI * f * t + p);
      x[i] = v + (R() - 0.5) * 3;
    }
    return { x, fs, label: `Demo trace: eyes-closed EEG with alpha near ${fa.toFixed(1)} Hz` };
  }
  function newDemo(seed) {
    const src = BR.snip || synth(seed || Math.floor(Math.random() * 1e9));
    const P = 16, N = src.x.length, per = Math.floor(N / P);
    BR.demo = { src, P, per, hidden: null, seed: seed || 0 };
  }
  function hide() {
    const D = BR.demo, idx = Array.from({ length: D.P }, (_, i) => i);
    for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
    D.hidden = new Set(idx.slice(0, Math.round(D.P * 0.75)));
  }
  const visMask = (D) => { const N = D.per * D.P, m = new Uint8Array(N); for (let i = 0; i < N; i++) m[i] = D.hidden && D.hidden.has(Math.floor(i / D.per)) ? 0 : 1; return m; };
  function fillFlat(x, vis) { let s = 0, n = 0; for (let i = 0; i < vis.length; i++) if (vis[i]) { s += x[i]; n++; } const m = n ? s / n : 0; return Array.from(vis, () => m); }
  function fillLine(x, vis) {
    const N = vis.length, out = new Array(N);
    for (let i = 0; i < N; i++) {
      if (vis[i]) { out[i] = x[i]; continue; }
      let l = i - 1, r = i + 1; while (l >= 0 && !vis[l]) l--; while (r < N && !vis[r]) r++;
      out[i] = l < 0 && r >= N ? 0 : l < 0 ? x[r] : r >= N ? x[l] : x[l] + (x[r] - x[l]) * (i - l) / (r - l);
    }
    return out;
  }
  // a tiny "rhythm model": greedily fits K sine waves (1–40 Hz) to the visible samples, then predicts the hidden ones
  function fillRhythm(x, vis, fs, K) {
    const idx = []; for (let i = 0; i < vis.length; i++) if (vis[i]) idx.push(i);
    if (!idx.length) return Array.from(vis, () => 0);
    let mu = 0; idx.forEach((i) => { mu += x[i]; }); mu /= idx.length;
    const r = idx.map((i) => x[i] - mu), comps = [], fmax = Math.min(40, fs / 2 - 1);
    for (let k = 0; k < K; k++) {
      let best = null;
      for (let f = 1; f <= fmax; f += 0.25) {
        const w = 2 * Math.PI * f / fs; let ss = 0, cc = 0, sc = 0, ys = 0, yc = 0;
        for (let j = 0; j < idx.length; j++) { const s = Math.sin(w * idx[j]), c = Math.cos(w * idx[j]); ss += s * s; cc += c * c; sc += s * c; ys += r[j] * s; yc += r[j] * c; }
        const det = ss * cc - sc * sc; if (det < 1e-9) continue;
        const a = (ys * cc - yc * sc) / det, b = (yc * ss - ys * sc) / det, g = a * ys + b * yc;
        if (!best || g > best.g) best = { w, a, b, g, f };
      }
      if (!best) break;
      comps.push(best);
      for (let j = 0; j < idx.length; j++) r[j] -= best.a * Math.sin(best.w * idx[j]) + best.b * Math.cos(best.w * idx[j]);
    }
    return Array.from(vis, (_, i) => mu + comps.reduce((s, c) => s + c.a * Math.sin(c.w * i) + c.b * Math.cos(c.w * i), 0));
  }
  function missed(x, p, vis) {
    let m = 0, n = 0; for (let i = 0; i < vis.length; i++) if (!vis[i]) { m += x[i]; n++; }
    if (!n) return null; m /= n; let e = 0, v = 0;
    for (let i = 0; i < vis.length; i++) if (!vis[i]) { e += (x[i] - p[i]) ** 2; v += (x[i] - m) ** 2; }
    return v ? (e / v) * 100 : null;
  }
  function fills(D) {
    const vis = visMask(D), x = D.src.x, fs = D.src.fs;
    return { vis, flat: fillFlat(x, vis), line: fillLine(x, vis), rhythm: fillRhythm(x, vis, fs, BR.K) };
  }
  const METHODS = [['flat', 'Flat line', 'Guesses the average of what it can see. The baseline every model must beat.'], ['line', 'Straight line', 'Joins the visible edges with a straight line. Knows nothing about brain rhythms.'], ['rhythm', 'Rhythm model', 'Learns the rhythms in the visible quarter and continues them into the gaps.']];

  /* ── EDF / EDF+ / BDF on this device ── */
  async function header(file) {
    const u = new Uint8Array(await file.slice(0, 256).arrayBuffer());
    if (u.length < 256) throw new Error('This file is too small to be EDF or BDF.');
    const A = (b, o, n) => { let s = ''; for (let i = o; i < o + n; i++) s += String.fromCharCode(b[i]); return s.trim(); };
    const bdf = u[0] === 255;
    if (!bdf && A(u, 0, 8) !== '0') throw new Error('This is not an EDF, EDF+ or BDF file.');
    // bytes 8–88 (patient identification) are never read
    const hb = parseInt(A(u, 184, 8), 10), nRec0 = parseInt(A(u, 236, 8), 10), dur = parseFloat(A(u, 244, 8)) || 1, ns = parseInt(A(u, 252, 4), 10);
    if (!(ns > 0 && ns < 1024) || hb !== 256 * (ns + 1)) throw new Error('This file\'s header cannot be read as EDF or BDF.');
    const h = new Uint8Array(await file.slice(256, hb).arrayBuffer()); let o = 0;
    const fld = (w) => { const a = []; for (let i = 0; i < ns; i++) a.push(A(h, o + i * w, w)); o += w * ns; return a; };
    const labels = fld(16); fld(80); const dim = fld(8), pmin = fld(8).map(Number), pmax = fld(8).map(Number), dmin = fld(8).map(Number), dmax = fld(8).map(Number); fld(80); const spr = fld(8).map(Number);
    const bps = bdf ? 3 : 2, rec = spr.reduce((a, b) => a + b, 0) * bps;
    if (!(rec > 0)) throw new Error('This file has no signal samples.');
    const avail = Math.floor((file.size - hb) / rec), nRec = nRec0 > 0 ? Math.min(nRec0, avail) : avail;
    if (nRec < 1) throw new Error('This file has a header but no data records.');
    const offs = []; let p = 0; spr.forEach((n) => { offs.push(p); p += n * bps; });
    const chans = labels.map((l, i) => ({ i, label: l || `Signal ${i + 1}`, fs: spr[i] / dur })).filter((c) => !/annotation|status/i.test(c.label) && c.fs >= 64);
    if (!chans.length) throw new Error('No brain-rate signals (64 samples a second or faster) in this file.');
    const pick = chans.findIndex((c) => /eeg|fpz|fp1|fp2|\bfz|\bcz|\bpz|\boz|\bc3|\bc4|\bo1|\bo2|\bf3|\bf4|\bt7|\bt8|\bp3|\bp4|af7|af8|tp9|tp10/i.test(c.label));
    return { name: file.name, bdf, hb, nRec, dur, spr, offs, rec, bps, pmin, pmax, dmin, dmax, dim, chans, pick: pick < 0 ? 0 : pick, seconds: nRec * dur };
  }

  const HANN = {};
  const hann = (n) => HANN[n] || (HANN[n] = Float64Array.from({ length: n }, (_, i) => 0.5 - 0.5 * Math.cos(2 * Math.PI * i / (n - 1))));
  function epochStats(x, fs, wl) {
    const N = x.length; let m = 0; for (let i = 0; i < N; i++) m += x[i]; m /= N;
    let mn = Infinity, mx = -Infinity, ss = 0;
    for (let i = 0; i < N; i++) { const v = x[i] - m; if (v < mn) mn = v; if (v > mx) mx = v; ss += v * v; }
    const sd = Math.sqrt(ss / N), w = hann(wl), P = new Float64Array(wl / 2 + 1); let segs = 0, U = 0;
    for (let j = 0; j < wl; j++) U += w[j] * w[j];
    const re = new Float64Array(wl), im = new Float64Array(wl);
    for (let s0 = 0; s0 + wl <= N; s0 += wl / 2) {
      for (let j = 0; j < wl; j++) { re[j] = (x[s0 + j] - m) * w[j]; im[j] = 0; }
      fft(re, im);
      for (let b = 0; b <= wl / 2; b++) P[b] += re[b] * re[b] + im[b] * im[b];
      segs++;
    }
    const df = fs / wl, k = segs ? 1 / (segs * U * fs) : 0;
    for (let b = 0; b <= wl / 2; b++) P[b] *= k * (b && b < wl / 2 ? 2 : 1);   // one-sided PSD, µV²/Hz
    const bp = {}; let tot = 0;
    BANDS.forEach(([key, , lo, hi]) => { let s = 0; for (let b = Math.ceil(lo / df); b * df < hi && b <= wl / 2; b++) s += P[b] * df; bp[key] = s; tot += s; });
    const rel = {}; BANDS.forEach(([key]) => { rel[key] = tot ? bp[key] / tot : 0; });
    const row = new Float32Array(60);
    for (let r = 0; r < 60; r++) { const lo = 0.5 + r * 0.5, hi = lo + 0.5; let s = 0, n = 0; for (let b = Math.ceil(lo / df); b * df < hi && b <= wl / 2; b++) { s += P[b]; n++; } row[r] = Math.log10((n ? s / n : 0) + 1e-6); }
    return { rel, tot, row, P, df, flat: sd < 0.5, art: mx - mn > 500, ptp: mx - mn };
  }

  async function analyse(file, H, ci) {
    const c = H.chans[ci], i = c.i, n = H.spr[i], fs = c.fs;
    const g = (H.pmax[i] - H.pmin[i]) / ((H.dmax[i] - H.dmin[i]) || 1), off = H.pmin[i] - g * H.dmin[i];
    const u = (H.dim[i] || '').toLowerCase(), unitK = u === 'v' ? 1e6 : u === 'mv' ? 1000 : u === 'nv' ? 0.001 : 1;
    const total = Math.min(H.nRec, Math.floor((12 * 3600) / H.dur) || 1);
    const epochSec = total * H.dur < 1200 ? 4 : 30, eN = Math.max(64, Math.round(epochSec * fs)), wl = pow2(Math.min(2 * fs, eN));
    const ep = new Float32Array(eN), epochs = []; let fill = 0, snip = null, Psum = null, nClean = 0, df = 0;
    const CH = Math.max(1, Math.floor(4e6 / H.rec));
    for (let r0 = 0; r0 < total; r0 += CH) {
      const m = Math.min(CH, total - r0), u8 = new Uint8Array(await file.slice(H.hb + r0 * H.rec, H.hb + (r0 + m) * H.rec).arrayBuffer()), dv = new DataView(u8.buffer);
      for (let r = 0; r < m; r++) {
        const base = r * H.rec + H.offs[i];
        for (let s = 0; s < n; s++) {
          let d;
          if (H.bdf) { const b = base + s * 3; if (b + 2 >= u8.length) break; d = u8[b] | (u8[b + 1] << 8) | (u8[b + 2] << 16); if (d & 0x800000) d -= 0x1000000; }
          else { const b = base + s * 2; if (b + 1 >= u8.length) break; d = dv.getInt16(b, true); }
          ep[fill++] = (d * g + off) * unitK;
          if (fill === eN) {
            const st = epochStats(ep, fs, wl);
            epochs.push({ rel: st.rel, row: st.row, art: st.art || st.flat, flat: st.flat });
            if (!st.art && !st.flat) {
              if (!Psum) { Psum = new Float64Array(st.P.length); df = st.df; }
              for (let b = 0; b < st.P.length; b++) Psum[b] += st.P[b];
              nClean++;
              if (!snip) { const k = Math.min(eN, Math.round(2 * fs)); snip = { x: Float32Array.from(ep.subarray(0, k)), fs, label: `2 seconds of ${c.label} from your file` }; }
            }
            fill = 0;
          }
        }
      }
      BR.prog = Math.min(1, (r0 + m) / total);
      const pe = document.getElementById('br-prog'); if (pe) pe.textContent = `Reading… ${Math.round(BR.prog * 100)}%`;
      await new Promise((res) => setTimeout(res, 0));
    }
    if (!epochs.length) throw new Error('The recording is shorter than one analysis window.');
    const mean = Psum ? Array.from(Psum, (v) => v / nClean) : null;
    let alphaPeak = null;
    if (mean) {
      let bi = -1, bv = 0; for (let b = Math.ceil(7 / df); b * df <= 13; b++) if (mean[b] > bv && mean[b] > mean[b - 1] && mean[b] >= mean[b + 1]) {   // a real bump, not the slope at the edge of the range
        bv = mean[b]; bi = b; }
      const edge = []; for (let b = Math.ceil(4.5 / df); b * df < 6.5; b++) edge.push(mean[b]); for (let b = Math.ceil(14 / df); b * df < 17; b++) edge.push(mean[b]);
      const base = edge.reduce((a, b) => a + b, 0) / (edge.length || 1);
      if (bi > 0 && base > 0 && bv / base >= 1.3) {
        // the steps between bins can be a full 1 Hz, so read the top of a curve through the peak and its two neighbours
        const l = Math.log(mean[bi - 1] + 1e-12), c0 = Math.log(bv + 1e-12), r = Math.log(mean[bi + 1] + 1e-12), k = l - 2 * c0 + r, sh = k < 0 ? Math.max(-0.5, Math.min(0.5, (l - r) / (2 * k))) : 0;
        alphaPeak = +((bi + sh) * df).toFixed(1);
      }
    }
    const clean = epochs.filter((e) => !e.art), relMean = {};
    BANDS.forEach(([k]) => { relMean[k] = clean.length ? clean.reduce((a, e) => a + e.rel[k], 0) / clean.length : null; });
    const slow = clean.length ? clean.filter((e) => e.rel.delta >= 0.5).length / clean.length : null;
    return { name: H.name, chan: c.label, fs, epochSec, epochs, seconds: total * H.dur, cut: total < H.nRec, mean, df, alphaPeak, artPct: (epochs.length - clean.length) / epochs.length * 100, slowPct: slow == null ? null : slow * 100, relMean, snip };
  }

  /* ── charts ── */
  function speedChart() {
    const X0 = 64, X1 = 500, Y0 = 18, Y1 = 250, lx = (t) => X0 + (Math.log10(t) + 3) / 4 * (X1 - X0), ly = (s) => Y0 + (Math.log10(s) - Math.log10(0.5)) / 2 * (Y1 - Y0);
    const xt = [[0.001, '1 ms'], [0.01, '10 ms'], [0.1, '100 ms'], [1, '1 s'], [10, '10 s']], yt = [[1, '1 mm'], [10, '1 cm'], [50, '5 cm']];
    const off = { eeg: [10, 4], meg: [10, -6], ieeg: [10, 4], fmri: [10, 4], fnirs: [10, 4] };
    return `<svg class="brc-chart" viewBox="0 0 520 290" role="img" aria-label="How fast and how sharp each method is: EEG, MEG and intracranial EEG are fastest; intracranial EEG and fMRI are sharpest; fNIRS and EEG are the most portable">
      ${xt.map(([t, l]) => `<line class="br-grid" x1="${lx(t)}" x2="${lx(t)}" y1="${Y0}" y2="${Y1}"/><text class="br-ax" x="${lx(t)}" y="${Y1 + 16}" text-anchor="middle">${l}</text>`).join('')}
      ${yt.map(([s, l]) => `<line class="br-grid" x1="${X0}" x2="${X1}" y1="${ly(s)}" y2="${ly(s)}"/><text class="br-ax" x="${X0 - 6}" y="${ly(s) + 4}" text-anchor="end">${l}</text>`).join('')}
      <text class="br-ax" x="${(X0 + X1) / 2}" y="284" text-anchor="middle">Speed: how quickly it can follow a change (faster to the left)</text>
      <text class="br-ax" transform="translate(12 ${(Y0 + Y1) / 2}) rotate(-90)" text-anchor="middle">Detail (sharper higher)</text>
      ${Object.entries(DEV).map(([k, d]) => `<g class="br-dot${BR.dev === k ? ' on' : ''}" data-act="br-dev" data-k="${k}" tabindex="0" role="button" aria-label="${d.n}: ${esc(d.speed)}; ${esc(d.detail)}"><title>${d.n}: ${esc(d.speed)} · ${esc(d.detail)}</title>
        <circle cx="${lx(d.t)}" cy="${ly(d.s)}" r="14" class="br-hit"/><circle cx="${lx(d.t)}" cy="${ly(d.s)}" r="${BR.dev === k ? 7 : 5.5}"/>
        <text x="${lx(d.t) + off[k][0]}" y="${ly(d.s) + off[k][1]}">${d.n}</text></g>`).join('')}
    </svg>`;
  }
  function demoSvg() {
    const D = BR.demo; if (!D) return '';
    const x = D.src.x, N = D.per * D.P, W = 520, H = 170, pad = 8;
    const F = D.hidden && D.filled ? fills(D) : null, pred = F ? F[BR.method] : null;
    let lo = Infinity, hi = -Infinity; for (let i = 0; i < N; i++) { lo = Math.min(lo, x[i]); hi = Math.max(hi, x[i]); }
    if (pred) for (let i = 0; i < N; i++) { lo = Math.min(lo, pred[i]); hi = Math.max(hi, pred[i]); }
    const sx = (i) => pad + i / (N - 1) * (W - 2 * pad), sy = (v) => H - pad - (v - lo) / ((hi - lo) || 1) * (H - 2 * pad);
    const seg = (arr, keep) => { let d = '', on = false; for (let i = 0; i < N; i++) { if (keep(i)) { d += `${on ? 'L' : 'M'}${sx(i).toFixed(1)} ${sy(arr[i]).toFixed(1)}`; on = true; } else on = false; } return d; };
    const isHid = (i) => D.hidden && D.hidden.has(Math.floor(i / D.per));
    const rects = D.hidden ? [...D.hidden].map((p) => `<rect class="br-mask" x="${sx(p * D.per)}" y="2" width="${sx((p + 1) * D.per - 1) - sx(p * D.per)}" height="${H - 4}"/>`).join('') : '';
    return `<svg class="brc-chart br-demo" viewBox="0 0 ${W} ${H}" role="img" aria-label="EEG trace in 16 patches${D.hidden ? ', 12 of them hidden' : ''}${pred ? `, filled by the ${BR.method} method` : ''}">
      ${rects}
      <path class="br-sig" d="${seg(x, (i) => !isHid(i))}"/>
      ${pred ? `<path class="br-true" d="${seg(x, isHid)}"/><path class="br-pred" d="${seg(pred, isHid)}"/>` : ''}
    </svg>`;
  }
  function specCanvas() { return BR.res ? `<canvas id="br-spec" class="br-spec" width="720" height="150" role="img" aria-label="Spectrogram: time left to right, frequency 0.5 to 30 Hz bottom to top, brighter means more power"></canvas>` : ''; }
  function rgbOf(v, fb) {
    const c = document.createElement('canvas').getContext('2d'); if (!c) return [0, 170, 190];
    c.fillStyle = fb; c.fillStyle = (v || '').trim() || fb; const s = c.fillStyle;
    if (/^#[0-9a-f]{6}$/i.test(s)) return [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
    const m = String(s).match(/[\d.]+/g); return m ? m.slice(0, 3).map(Number) : [0, 170, 190];
  }
  function drawSpec() {
    const cv = document.getElementById('br-spec'); if (!cv || !BR.res) return;
    const R = BR.res, E = R.epochs, ctx = cv.getContext('2d'); if (!ctx) return;
    const cs = getComputedStyle(document.body), lo = rgbOf(cs.getPropertyValue('--card'), '#ffffff'), hi = rgbOf(cs.getPropertyValue('--accent'), '#0aa5b8'), bad = rgbOf(cs.getPropertyValue('--dim'), '#888888');
    const vals = []; E.forEach((e) => { if (!e.art) for (let r = 0; r < 60; r += 3) vals.push(e.row[r]); });
    vals.sort((a, b) => a - b);
    const q = (p) => vals.length ? vals[Math.min(vals.length - 1, Math.floor(p * vals.length))] : 0, v0 = q(0.05), v1 = q(0.97);
    const W = cv.width, Ht = cv.height, cols = Math.min(W, E.length), img = ctx.createImageData(W, Ht);
    for (let x = 0; x < W; x++) {
      const e0 = Math.floor(x / W * E.length), e1 = Math.max(e0 + 1, Math.floor((x + 1) / W * E.length)), grp = E.slice(e0, e1), art = grp.every((e) => e.art);
      for (let y = 0; y < Ht; y++) {
        const r = Math.min(59, Math.floor((Ht - 1 - y) / Ht * 60)); let v = 0, n = 0;
        grp.forEach((e) => { if (!e.art) { v += e.row[r]; n++; } });
        const t = art || !n ? null : Math.max(0, Math.min(1, ((v / n) - v0) / ((v1 - v0) || 1))), o = (y * W + x) * 4;
        const col = t == null ? ((x + y) % 6 < 3 ? bad : lo) : lo.map((c, k) => Math.round(c + (hi[k] - c) * t));
        img.data[o] = col[0]; img.data[o + 1] = col[1]; img.data[o + 2] = col[2]; img.data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    void cols;
  }
  function meanSpecSvg() {
    const R = BR.res; if (!R || !R.mean) return '<p class="fine">No clean stretches to average: every window looked like an artefact or a flat line.</p>';
    const W = 520, H = 190, X0 = 46, X1 = 510, Y0 = 22, Y1 = 160, pts = [];
    for (let b = Math.ceil(0.5 / R.df); b * R.df <= 30; b++) pts.push([b * R.df, Math.log10(R.mean[b] + 1e-6)]);
    const ys = pts.map((p) => p[1]), lo = Math.min(...ys), hi = Math.max(...ys);
    const sx = (f) => X0 + (f - 0.5) / 29.5 * (X1 - X0), sy = (v) => Y1 - (v - lo) / ((hi - lo) || 1) * (Y1 - Y0 - 16);
    const d = pts.map((p, i) => `${i ? 'L' : 'M'}${sx(p[0]).toFixed(1)} ${sy(p[1]).toFixed(1)}`).join('');
    BR._ms = { pts, sx, sy, X0, X1 };
    return `<svg class="brc-chart" id="br-ms" viewBox="0 0 ${W} ${H}" role="img" aria-label="Average spectrum of the clean parts of the recording${R.alphaPeak ? `, with an alpha peak at ${R.alphaPeak} Hz` : ''}">
      ${BANDS.map(([k, l, a, b], i) => `<rect class="br-band${i % 2 ? '' : ' alt'}" x="${sx(a)}" y="${Y0 - 14}" width="${sx(b) - sx(a)}" height="${Y1 - Y0 + 14}"/><text class="br-ax" x="${(sx(a) + sx(b)) / 2}" y="${Y0 - 3}" text-anchor="middle">${l}</text>`).join('')}
      ${[1, 4, 8, 12, 15, 20, 25, 30].map((f) => `<text class="br-ax" x="${sx(f)}" y="${Y1 + 15}" text-anchor="middle">${f}</text>`).join('')}
      <text class="br-ax" x="${(X0 + X1) / 2}" y="${H - 4}" text-anchor="middle">Frequency (Hz)</text>
      <text class="br-ax" transform="translate(12 ${(Y0 + Y1) / 2}) rotate(-90)" text-anchor="middle">Power (log)</text>
      <path class="br-line" d="${d}"/>
      ${R.alphaPeak ? `<circle class="br-peak" cx="${sx(R.alphaPeak)}" cy="${sy(Math.log10(R.mean[Math.round(R.alphaPeak / R.df)] + 1e-6))}" r="4.5"/>` : ''}
      <line id="br-ms-x" class="br-cross" x1="0" x2="0" y1="${Y0}" y2="${Y1}" visibility="hidden"/>
    </svg><p class="fine br-tip" id="br-ms-tip" aria-live="polite">Point at the line to read a frequency.</p>`;
  }

  /* ── tabs ── */
/* ── the open release of the 2026 brain model: sizes, inputs, licence, a study path ── */
  const REL_SIZES = [['Extra tiny', '6 layers', '1.6 million', '46 million'], ['Tiny', '12 layers', '5.3 million', '50 million'], ['Small', '12 layers', '21 million', '66 million'], ['Base', '12 layers', '85 million', '130 million'], ['Large, not out yet', '24 layers', '308 million', '354 million']];
  const REL_IN = [['EEG', '200', '0.1–75 Hz, mains hum removed', '8 s', 'Half a second of one channel', 'Where each electrode sits on the head'],
    ['MEG', '200', 'As EEG', '8 s', 'Half a second of one sensor', 'Where each sensor sits, which way it faces, and its type'],
    ['Intracranial EEG', '500', '0.1–200 Hz, mains hum removed', '8 s', 'Half a second of one contact', 'Where each contact sits; its brain region if known'],
    ['fMRI', '1', 'Slow drift removed', '16 s', 'Two seconds of one cortex region', 'A standard map of the cortex'],
    ['fNIRS', '5', '0.01–0.5 Hz', '16 s', 'Two seconds of one light path', 'Where each light source and detector pair sits']];
  function releaseCard() {
    return `<section class="card"><h3 class="pr-h" style="margin-top:0">What the open release includes</h3>
      <p class="fine">The same 2026 model was released in the open in December 2026: its code, its trained weights in four sizes, and tutorial notebooks. Myo has no affiliation with its authors.</p>
      <table class="br-tab"><caption class="fine">Sizes. Parts are the numbers the model learned; the last column adds the input layer for each kind of device.</caption>
        <thead><tr><th scope="col">Size</th><th scope="col">Depth</th><th scope="col">Parts</th><th scope="col">With input layers</th></tr></thead>
        <tbody>${REL_SIZES.map(([a, b, c, d]) => `<tr><th scope="row">${a}</th><td>${b}</td><td class="num">${c}</td><td class="num">${d}</td></tr>`).join('')}</tbody></table>
      <p class="fine" style="margin:10px 0 2px">What it expects from each device. Each recording is cut into short pieces, and each piece of one channel becomes one token the model reads.</p>
      <div class="br-scroll" tabindex="0" role="region" aria-label="What the model expects from each device"><table class="br-tab">
        <thead><tr><th scope="col">Device</th><th scope="col">Samples a second</th><th scope="col">Filter</th><th scope="col">Window</th><th scope="col">One token</th><th scope="col">It also needs</th></tr></thead>
        <tbody>${REL_IN.map(([a, b, c, d, e, f]) => `<tr><th scope="row">${a}</th><td class="num">${b}</td><td>${c}</td><td class="num">${d}</td><td>${e}</td><td>${f}</td></tr>`).join('')}</tbody></table></div>
      <ul class="pr-notes">
        <li><b>Code:</b> open under the MIT licence, so anyone may use and change it, commercial use included.</li>
        <li><b>Trained weights:</b> CC BY-NC 4.0, which allows non-commercial use only. Myo is a commercial product, so it does not run or ship them. You can run them yourself for research or study.</li>
        <li>The first released weights were trained on part of the data; the authors say updated ones and the large size are coming.</li>
        <li>The tutorial notebooks run on an ordinary laptop processor in a few minutes, with the tiny size.</li>
        <li>Its sleep and seizure results are research figures. The weights are not cleared for diagnosis or any medical use, and neither is anything Myo shows here.</li>
      </ul>
      <h3 class="pr-h">Learn it in three steps</h3>
      <ol class="br-steps">
        <li><b>Here, about 10 minutes.</b> The Devices tab, then this tab's demo: hide three quarters of a trace and watch three ways of filling it in.</li>
        <li><b>The release's notebooks, about 15 minutes.</b> Decoding from EEG and MEG, intracranial EEG, fNIRS and fMRI, each on a laptop processor.</li>
        <li><b>The paper.</b> How hiding pieces of recordings from five devices teaches one model a shared space. Then open Your file: Myo can prepare an EEG recording in the format the model expects.</li>
      </ol></section>`;
  }

  /* ── model-ready EEG: the published EEG steps, done on this device, saved as a NumPy .npz ── */
  const MR_MAX_SEC = 600, MR_MAX_CH = 64, MR_FS = 200, MR_WIN = 1600;
  const SITE = /^(fp|af|f|fc|ft|c|cp|tp|t|p|po|o|i|n)(z|[1-9]|10)$/i;
  function siteOf(label) {
    const parts = String(label || '').replace(/^\s*(eeg|eog)\s*/i, '').split(/\s*[-–:/]\s*/);
    const a = (parts[0] || '').replace(/[^a-z0-9]/gi, ''), b = (parts[1] || '').replace(/[^a-z0-9]/gi, '');
    if (!SITE.test(a)) return null;
    return { site: a.slice(0, -1).toUpperCase().replace('FP', 'Fp') + a.slice(-1).toLowerCase().replace(/^(\d)$/, '$1'), bipolar: SITE.test(b) };
  }
  function readyInfo(H) {
    const named = H.chans.map((c) => ({ c, s: siteOf(c.label) })).filter((x) => x.s).slice(0, MR_MAX_CH);
    const sec = Math.min(H.seconds, MR_MAX_SEC), windows = Math.floor(sec / 8);
    return { named, bip: named.filter((x) => x.s.bipolar).length, low: named.filter((x) => x.c.fs < MR_FS).length, sec, windows, tokens: named.length * 16, cut: H.seconds > MR_MAX_SEC };
  }
  function readyCard(H) {
    const R = readyInfo(H), ok = R.named.length && R.windows;
    const row = (k, v, st) => `<li><span class="pill pill-${st}">${st === 'good' ? 'Ready' : st === 'warn' ? 'Check' : 'Missing'}</span><div><b>${k}</b><small>${v}</small></div></li>`;
    return `<section class="card"><div class="card-h"><h3 class="pr-h" style="margin:0">Model-ready check</h3>${BR.mr ? `<span class="muted small">${esc(BR.mr)}</span>` : ''}</div>
      <p class="fine">Whether this recording fits the EEG input of the 2026 open brain model described on the One model tab, worked out from the file's header on this device.</p>
      <ul class="br-ready">
        ${row('Channels it can place', R.named.length ? `${R.named.length} of ${H.chans.length} signals have a standard electrode name${R.bip ? `; ${R.bip === 1 ? '1 of them is a difference between two sites, so its position is' : `${R.bip} of them are differences between two sites, so their positions are`} approximate` : ''}${H.chans.length > MR_MAX_CH && R.named.length === MR_MAX_CH ? `; Myo takes the first ${MR_MAX_CH}` : ''}` : 'No signal has a standard electrode name such as Fp1, Cz or O2, so the model cannot place them', R.named.length ? (R.bip ? 'warn' : 'good') : 'bad')}
        ${row('Samples a second', R.low ? `${R.low} channel${R.low === 1 ? ' records' : 's record'} below 200 a second; Myo stretches them to 200, but they carry nothing above half their own rate` : 'All at 200 a second or more; Myo brings them to exactly 200', R.low ? 'warn' : 'good')}
        ${row('Length', R.windows ? `${R.windows} eight-second window${R.windows === 1 ? '' : 's'}${R.cut ? ` from the first ${MR_MAX_SEC / 60} minutes` : ''}, ${R.tokens} tokens in each` : 'Shorter than one eight-second window', R.windows ? 'good' : 'bad')}
      </ul>
      <p class="fine">Preparing follows the published EEG steps: band-pass 0.1–75 Hz, remove 50 and 60 Hz mains hum, bring to 200 samples a second, scale each channel by its median and middle half (clipped at ±20), and cut into eight-second windows. It saves one NumPy file to your downloads, holding the windows, the electrode names and these settings. Nothing is uploaded or stored in Myo, and the patient part of the file header is never read.</p>
      <p class="fine">To run the model you still add each electrode's 3D position, which standard EEG software gives by name. The release's own processor is the reference; check Myo's output against it before relying on it. This is for research and study, not diagnosis.</p>
      <div class="pr-chips"><button type="button" data-act="br-ready" ${ok && !BR.busy ? '' : 'disabled'}>${icon('download', 14)} ${BR.busy === 'mr' ? 'Preparing…' : 'Prepare model-ready windows'}</button> <span class="fine" id="br-mr-prog" aria-live="polite"></span></div>
    </section>`;
  }
  // second-order sections (RBJ cookbook), run forward then backward so nothing shifts in time
  function biquad(type, f0, fs, Q) {
    const w = 2 * Math.PI * f0 / fs, c = Math.cos(w), al = Math.sin(w) / (2 * Q);
    let b0, b1, b2; const a0 = 1 + al, a1 = -2 * c, a2 = 1 - al;
    if (type === 'hp') { b0 = (1 + c) / 2; b1 = -(1 + c); b2 = (1 + c) / 2; }
    else if (type === 'lp') { b0 = (1 - c) / 2; b1 = 1 - c; b2 = (1 - c) / 2; }
    else { b0 = 1; b1 = -2 * c; b2 = 1; }
    return [b0 / a0, b1 / a0, b2 / a0, a1 / a0, a2 / a0];
  }
  function runBq(x, k, back) {
    const [b0, b1, b2, a1, a2] = k, n = x.length; let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    for (let j = 0; j < n; j++) { const i = back ? n - 1 - j : j, v = x[i], y = b0 * v + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = v; y2 = y1; y1 = y; x[i] = y; }
  }
  function prepChannel(raw, fs) {
    const x = Float64Array.from(raw); const s0 = Float64Array.from(x).sort(), med0 = s0[s0.length >> 1];
    for (let i = 0; i < x.length; i++) x[i] -= med0;
    const ks = [biquad('hp', 0.1, fs, Math.SQRT1_2), biquad('lp', Math.min(75, 0.45 * fs), fs, Math.SQRT1_2)];
    [50, 60].forEach((f) => { if (f < 0.48 * fs) ks.push(biquad('notch', f, fs, 30)); });
    ks.forEach((k) => { runBq(x, k, false); runBq(x, k, true); });
    const n = Math.floor(x.length / fs * MR_FS), y = new Float32Array(n), r = fs / MR_FS;
    for (let k = 0; k < n; k++) { const t = k * r, i = Math.floor(t), f = t - i; y[k] = i + 1 < x.length ? x[i] * (1 - f) + x[i + 1] * f : x[Math.min(i, x.length - 1)]; }
    const s = Float32Array.from(y).sort(), q = (p) => s[Math.min(s.length - 1, Math.floor(p * (s.length - 1)))], med = q(0.5), iqr = (q(0.75) - q(0.25)) || 1;
    for (let k = 0; k < n; k++) { const v = (y[k] - med) / iqr; y[k] = v > 20 ? 20 : v < -20 ? -20 : v; }
    return y;
  }
  async function readChannels(file, H, idx, sec) {
    const out = idx.map((i) => new Float64Array(Math.round(sec / H.dur) * H.spr[i])), fill = idx.map(() => 0);
    const G = idx.map((i) => { const g = (H.pmax[i] - H.pmin[i]) / ((H.dmax[i] - H.dmin[i]) || 1); return [g, H.pmin[i] - g * H.dmin[i]]; });
    const total = Math.min(H.nRec, Math.round(sec / H.dur)), CH = Math.max(1, Math.floor(4e6 / H.rec));
    for (let r0 = 0; r0 < total; r0 += CH) {
      const m = Math.min(CH, total - r0), u8 = new Uint8Array(await file.slice(H.hb + r0 * H.rec, H.hb + (r0 + m) * H.rec).arrayBuffer()), dv = new DataView(u8.buffer);
      for (let r = 0; r < m; r++) idx.forEach((i, j) => {
        const base = r * H.rec + H.offs[i], [g, off] = G[j];
        for (let s = 0; s < H.spr[i]; s++) {
          let d;
          if (H.bdf) { const b = base + s * 3; if (b + 2 >= u8.length) return; d = u8[b] | (u8[b + 1] << 8) | (u8[b + 2] << 16); if (d & 0x800000) d -= 0x1000000; }
          else { const b = base + s * 2; if (b + 1 >= u8.length) return; d = dv.getInt16(b, true); }
          if (fill[j] < out[j].length) out[j][fill[j]++] = d * g + off;
        }
      });
      const pe = document.getElementById('br-mr-prog'); if (pe) pe.textContent = `Reading… ${Math.round(Math.min(1, (r0 + m) / total) * 60)}%`;
      await new Promise((res) => setTimeout(res, 0));
    }
    return out.map((a, j) => a.subarray(0, fill[j]));
  }
  // a NumPy .npy inside an uncompressed zip (.npz), so one download holds data, names and settings
  function npy(descr, shape, bytes) {
    let h = `{'descr': '${descr}', 'fortran_order': False, 'shape': (${shape.join(', ')}${shape.length === 1 ? ',' : ''}), }`;
    const pad = 64 - ((10 + h.length + 1) % 64); h += ' '.repeat(pad % 64) + '\n';
    const out = new Uint8Array(10 + h.length + bytes.length);
    out.set([0x93, 78, 85, 77, 80, 89, 1, 0, h.length & 255, h.length >> 8]); for (let i = 0; i < h.length; i++) out[10 + i] = h.charCodeAt(i);
    out.set(bytes, 10 + h.length); return out;
  }
  function utf32(strs, w) { const b = new Uint8Array(strs.length * w * 4), dv = new DataView(b.buffer); strs.forEach((s, i) => { [...s].slice(0, w).forEach((ch, j) => dv.setUint32((i * w + j) * 4, ch.codePointAt(0), true)); }); return b; }
  let CRC = null;
  function crc32(u) { if (!CRC) { CRC = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; CRC[n] = c >>> 0; } } let c = 0xFFFFFFFF; for (let i = 0; i < u.length; i++) c = CRC[(c ^ u[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
  function zipStore(files) {
    const parts = [], cen = []; let off = 0;
    files.forEach(([name, data]) => {
      const nm = new TextEncoder().encode(name), crc = crc32(data), lh = new Uint8Array(30 + nm.length), dv = new DataView(lh.buffer);
      dv.setUint32(0, 0x04034b50, true); dv.setUint16(4, 20, true); dv.setUint32(14, crc, true); dv.setUint32(18, data.length, true); dv.setUint32(22, data.length, true); dv.setUint16(26, nm.length, true); lh.set(nm, 30);
      const ch = new Uint8Array(46 + nm.length), cv = new DataView(ch.buffer);
      cv.setUint32(0, 0x02014b50, true); cv.setUint16(4, 20, true); cv.setUint16(6, 20, true); cv.setUint32(16, crc, true); cv.setUint32(20, data.length, true); cv.setUint32(24, data.length, true); cv.setUint16(28, nm.length, true); cv.setUint32(42, off, true); ch.set(nm, 46);
      parts.push(lh, data); cen.push(ch); off += lh.length + data.length;
    });
    const cs = cen.reduce((a, c) => a + c.length, 0), end = new Uint8Array(22), ev = new DataView(end.buffer);
    ev.setUint32(0, 0x06054b50, true); ev.setUint16(8, files.length, true); ev.setUint16(10, files.length, true); ev.setUint32(12, cs, true); ev.setUint32(16, off, true);
    return new Blob([...parts, ...cen, end], { type: 'application/zip' });
  }
  async function prepareReady(file, H) {
    const R = readyInfo(H), sec = R.windows * 8, idx = R.named.map((x) => x.c.i);
    const raw = await readChannels(file, H, idx, sec), C = idx.length, W = R.windows, X = new Float32Array(W * C * MR_WIN);
    for (let j = 0; j < C; j++) {
      const y = prepChannel(raw[j], H.chans.find((c) => c.i === idx[j]).fs);
      for (let w = 0; w < W; w++) X.set(y.subarray(w * MR_WIN, Math.min((w + 1) * MR_WIN, y.length)), (w * C + j) * MR_WIN);
      const pe = document.getElementById('br-mr-prog'); if (pe) pe.textContent = `Preparing… ${60 + Math.round((j + 1) / C * 40)}%`;
      await new Promise((res) => setTimeout(res, 0));
    }
    const names = R.named.map((x) => x.s.site), labels = R.named.map((x) => x.c.label);
    const info = JSON.stringify({ made_by: 'Myo Brain recordings', made: dayKey(), sfreq: MR_FS, window_s: 8, token_s: 0.5, shape: 'windows x channels x samples', windows: W, channels: C,
      steps: ['median removed', 'band-pass 0.1-75 Hz (2nd-order high- and low-pass, forward and backward)', 'notch 50 and 60 Hz (Q 30) where below Nyquist', 'linear resampling to 200 Hz', 'robust scaling per channel: (x - median) / interquartile range', 'clipped at +/-20'],
      positions: 'not included: add 3D positions from a standard 10-20 montage by electrode name', bipolar_channels: R.bip, note: 'For research and study, not diagnosis. Check against the reference processor before use.' });
    const W16 = Math.max(4, ...names.map((s) => s.length)), WL = Math.max(4, ...labels.map((s) => s.length)), WI = info.length;
    return zipStore([
      ['x.npy', npy('<f4', [W, C, MR_WIN], new Uint8Array(X.buffer))],
      ['ch_names.npy', npy(`<U${W16}`, [C], utf32(names, W16))],
      ['ch_labels.npy', npy(`<U${WL}`, [C], utf32(labels, WL))],
      ['info.npy', npy(`<U${WI}`, [], utf32([info], WI))]
    ]);
  }

  function devicesTab() {
    const d = DEV[BR.dev];
    return `<p class="pr-lead">Doctors and researchers record the brain in five main ways. Each sees it at its own speed and sharpness, which is why brain science has been split across different datasets, models and methods.${cite(['sej'])}</p>
      <div class="br-two">
        <section class="card"><h3 class="pr-h" style="margin-top:0">Speed against detail</h3>${speedChart()}<p class="fine">Typical values; real systems vary. Tap a method to read about it.</p></section>
        <section class="card br-dev" aria-live="polite">
          <div class="pr-chips" role="group" aria-label="Method">${Object.entries(DEV).map(([k, x]) => `<button type="button" aria-pressed="${BR.dev === k}" data-act="br-dev" data-k="${k}">${x.n}</button>`).join('')}</div>
          <h2 style="margin:12px 0 2px">${d.n} <span class="muted" style="font-weight:400;font-size:14px">${esc(d.long)}</span></h2>
          <p>${esc(d.what)}${cite(d.src)}</p>
          <dl class="br-dl"><dt>Where</dt><dd>${esc(d.where)}</dd><dt>Speed</dt><dd>${esc(d.speed)}</dd><dt>Detail</dt><dd>${esc(d.detail)}</dd><dt>Depth</dt><dd>${esc(d.deep)}</dd><dt>At home</dt><dd>${esc(d.home)}</dd><dt>Cost</dt><dd>${esc(d.cost)}</dd><dt>Used for</dt><dd>${esc(d.use)}</dd><dt>In Myo</dt><dd>${esc(d.myo)}</dd></dl>
        </section>
      </div>
      <section class="card"><h3 class="pr-h" style="margin-top:0">The rhythms EEG picks up</h3>
        <ul class="br-bands">${BANDS.map(([k, l, a, b]) => `<li><b>${l}</b> <span class="num muted">${a}–${b} Hz</span> <span>${esc(BAND_NOTE[k])}</span></li>`).join('')}</ul>
        <p class="fine">Alpha grows when the eyes close and fades when they open or when attention turns outward; its peak frequency differs between people.${cite(['klim', 'cohen'])}</p></section>`;
  }
  function modelTab() {
    if (!BR.demo) newDemo(7);
    const D = BR.demo, F = D.hidden && D.filled ? fills(D) : null;
    const errs = F ? METHODS.map(([k]) => [k, missed(D.src.x, F[k], F.vis)]) : null;
    const best = errs ? errs.reduce((a, b) => (b[1] != null && (a[1] == null || b[1] < a[1]) ? b : a)) : null;
    return `<p class="pr-lead">A foundation model learns from huge amounts of unlabelled data first, then adapts to many tasks. Brain models do this by hiding parts of recordings and learning to fill them in, the way text models learn by predicting missing words. An earlier EEG model learned this way from thousands of hours of recordings.${cite(['bendr'])}</p>
      <section class="card"><h3 class="pr-h" style="margin-top:0">How one model reads every device</h3>
        <ol class="br-steps"><li><b>Gather</b> recordings from EEG, MEG, intracranial EEG, fMRI and fNIRS.</li><li><b>Cut</b> each recording into short patches.</li><li><b>Hide</b> three quarters of the patches.</li><li><b>Predict</b> the hidden patches, and what the person was seeing or hearing.</li><li><b>Adapt</b> the trained model to each task: scoring sleep, spotting seizures, decoding what someone typed or saw.</li></ol>
        <p class="fine">Bigger versions fill in the hidden activity more accurately, and the better they fill in, the better they do on tasks.</p></section>
      <section class="card"><h3 class="pr-h" style="margin-top:0">Try it: hide three quarters, then fill them in</h3>
        <p class="fine">${esc(D.src.label)}. 16 patches${D.hidden ? `, ${D.hidden.size} hidden` : ''}. This is a small teaching demo that runs on this device, not the research model.</p>
        ${demoSvg()}
        ${F ? `<p class="br-key"><i class="k-sig"></i>What the model could see <i class="k-true"></i>The hidden truth <i class="k-pred"></i>The model's guess</p>` : ''}
        <div class="pr-chips" role="group" aria-label="Demo" style="margin:8px 0">
          <button type="button" data-act="br-new">${icon('rotate', 14)} New trace</button>
          <button type="button" data-act="br-hide">${D.hidden ? 'Hide a different 3/4' : 'Hide 3/4'}</button>
          <button type="button" data-act="br-fill" ${D.hidden ? '' : 'disabled'} aria-pressed="${!!D.filled}">Fill in</button>
          ${BR.snip ? `<button type="button" data-act="br-snip-off">Use a demo trace</button>` : ''}
        </div>
        ${F ? `<div class="pr-opt"><span class="fine">Method</span><div class="pr-chips" role="group" aria-label="Method">${METHODS.map(([k, l]) => `<button type="button" aria-pressed="${BR.method === k}" data-act="br-method" data-k="${k}">${l}</button>`).join('')}</div>
          <p class="fine">${esc(METHODS.find((m) => m[0] === BR.method)[2])}</p></div>
          ${BR.method === 'rhythm' ? `<div class="pr-opt"><span class="fine">Model size: how many rhythms it may learn</span><div class="pr-chips" role="group" aria-label="Model size">${[1, 2, 6, 24].map((k) => `<button type="button" aria-pressed="${BR.K === k}" data-act="br-k" data-k="${k}">${k}</button>`).join('')}</div></div>` : ''}
          <table class="br-tab"><caption class="fine">Share of the hidden signal each method got wrong (lower is better)</caption><thead><tr><th scope="col">Method</th><th scope="col">Missed</th></tr></thead><tbody>
            ${errs.map(([k, e]) => `<tr${best && best[0] === k ? ' class="on"' : ''}><th scope="row">${METHODS.find((m) => m[0] === k)[1]}${k === 'rhythm' ? ` (${BR.K})` : ''}</th><td class="num">${e == null ? '—' : `${Math.min(e, 999).toFixed(0)}%`}</td></tr>`).join('')}
          </tbody></table>
          <p class="fine">Try a bigger model here: it usually gets worse. A quarter of two seconds is too little data, so the extra rhythms fit noise. Research models can grow to hundreds of millions of parts only because they learn from more than 100,000 hours of recordings first.</p>` : ''}
      </section>
      <section class="card"><h3 class="pr-h" style="margin-top:0">What one 2026 open model reported</h3>
        <p class="fine">Figures from the authors' preprint. It has not been peer reviewed or independently repeated yet, and the recordings come from research and clinical equipment, not consumer headbands.</p>
        <table class="br-tab"><tbody>
          <tr><th scope="row">Learned from</th><td>113,000 hours of recordings from 526 studies and over 35,000 people, on all five kinds of device</td></tr>
          <tr><th scope="row">Tested on</th><td>74 tasks in 7 areas (vision, hearing and language, movement, executive function, brain states, clinical, traits). Ranked first on each device among 60 models the authors compared.</td></tr>
          <tr><th scope="row">Sleep</th><td>Scored 30-second windows of a night's EEG in agreement with a sleep expert 79% of the time over 31 nights, against 69% for a read-out of band power</td></tr>
          <tr><th scope="row">Seizures</th><td>Caught 82% of each patient's seizures at one false alarm an hour, in 9 patients, against 63% for a specialised detector</td></tr>
          <tr><th scope="row">Typing</th><td>Got 71% of typed characters right from MEG alone, in a shielded lab room, with a language model helping</td></tr>
          <tr><th scope="row">Seeing</th><td>From one brain response, ranked the image a person saw first among 100 images 15.9% of the time (chance is 1%)</td></tr>
        </tbody></table>
        <p class="fine">For comparison: automatic sleep scoring trained on thousands of nights agrees with experts about as often as experts agree with each other${cite(['perslev', 'phan'])}. Decoding needs the person's own lab data and cooperation${cite(['tang'])}. Myo does none of this from your recordings.</p></section>
      ${releaseCard()}`;
  }
  function fileTab() {
    const R = BR.res, H = BR.H, d = data();
    const tiles = R ? [
      ['Length', fmtDur(R.seconds) + (R.cut ? ' (first 12 h)' : '')], ['Channel', R.chan], ['Samples a second', String(Math.round(R.fs))],
      ['Alpha peak', R.alphaPeak ? `${R.alphaPeak} Hz` : 'None clear'], ['Slow-wave windows', R.slowPct == null ? '—' : `${Math.round(R.slowPct)}%`], ['Artefact or flat', `${Math.round(R.artPct)}%`]
    ] : [];
    return `<p class="pr-lead">Open an EEG recording saved as EDF, EDF+ or BDF: from a sleep study, a research headset, or OpenBCI and Muse export tools. It is read on this device. The signal is never uploaded or stored; Myo keeps only the summary numbers you choose to save, on this device.</p>
      <section class="card">
        <label class="btn" style="display:inline-flex;gap:6px;align-items:center;cursor:pointer">${icon('upload', 15)} Open a recording<input type="file" id="br-file" accept=".edf,.bdf,.rec,.EDF,.BDF" hidden data-change="br-file"></label>
        ${BR.err ? `<p class="pill pill-bad" role="alert" style="margin-top:10px">${esc(BR.err)}</p>` : ''}
        ${H ? `<div class="pr-opt" style="margin-top:12px"><span class="fine">${esc(H.name)} · ${fmtDur(H.seconds)} · ${H.chans.length} signal${H.chans.length === 1 ? '' : 's'} at brain rate</span>
          <label class="field"><span>Channel to read</span><select data-change="br-chan" ${BR.busy ? 'disabled' : ''}>${H.chans.map((c, i) => `<option value="${i}"${i === BR.chan ? ' selected' : ''}>${esc(c.label)} · ${Math.round(c.fs)}/s</option>`).join('')}</select></label>
          <div><button class="btn primary" data-act="br-run" ${BR.busy ? 'disabled' : ''}>${BR.busy === true ? 'Reading…' : R && R.chan === H.chans[BR.chan].label ? 'Read again' : 'Read this channel'}</button> <span class="fine" id="br-prog">${BR.busy ? `Reading… ${Math.round(BR.prog * 100)}%` : ''}</span></div></div>` : '<p class="fine" style="margin-top:10px">No file open. Sleep-study EDF files work too; their expert sleep stages can be read on the Sleep page.</p>'}
      </section>
      ${R ? `<section class="card"><h3 class="pr-h" style="margin-top:0">What this recording shows</h3>
        <div class="br-tiles">${tiles.map(([l, v]) => `<div class="hstat"><span>${l}</span><b class="num">${esc(v)}</b></div>`).join('')}</div>
        <h3 class="pr-h">Spectrogram, ${R.epochSec}-second windows</h3>${specCanvas()}
        <div class="br-specax fine"><span>0:00</span><span>${clock(R.seconds / 2)}</span><span>${clock(R.seconds)}</span></div>
        <p class="fine br-tip" id="br-spec-tip" aria-live="polite">Brighter means more power. Frequency runs from 0.5 Hz at the bottom to 30 Hz at the top; striped windows were artefacts or flat. Point at the picture to read a moment.</p>
        <h3 class="pr-h">Average spectrum of the clean parts</h3>${meanSpecSvg()}
        <table class="br-tab"><caption class="fine">Share of 0.5–30 Hz power in each band, clean windows</caption><thead><tr><th scope="col">Band</th><th scope="col">Share</th><th scope="col">Often linked with</th></tr></thead><tbody>
          ${BANDS.map(([k, l, a, b]) => `<tr><th scope="row">${l} <span class="muted num">${a}–${b} Hz</span></th><td class="num">${R.relMean[k] == null ? '—' : `${Math.round(R.relMean[k] * 100)}%`}</td><td>${esc(BAND_NOTE[k])}</td></tr>`).join('')}
        </tbody></table>
        <ul class="pr-notes">
          <li>${R.alphaPeak ? `An alpha peak at ${R.alphaPeak} Hz: typical of relaxed wakefulness, most of all with the eyes closed. Adults usually sit between 8 and 12 Hz.` : 'No clear alpha peak. That is common with the eyes open, in sleep, or on forehead-only channels.'}</li>
          <li>Slow-wave windows have half or more of their power below 4 Hz. Deep sleep does this, but so do eye movements, sweat and loose electrodes.</li>
          <li>This is a description of the signal, not sleep stages and not a diagnosis.${cite(['berry'])}</li>
        </ul>
        <div class="pr-chips"><button type="button" data-act="br-save">${icon('check', 14)} Save these numbers on this device</button>${R.snip ? `<button type="button" data-act="br-snip">Use 2 seconds in the One model demo</button>` : ''}</div>
      </section>` : ''}
      ${H ? readyCard(H) : ''}
      ${d.log.length ? `<section class="card"><h3 class="pr-h" style="margin-top:0">Saved on this device</h3><ul class="pr-log">${d.log.slice().reverse().map((e, i) => `<li><b>${esc(e.d)}</b> <span>${esc(e.chan || '')}</span> <span class="num">${esc(fmtDur(e.sec || 0))}</span> <span class="fine">alpha ${e.alpha ? `${e.alpha} Hz` : 'none clear'} · slow ${e.slow == null ? '—' : `${e.slow}%`} · artefact ${e.art}%</span> <button class="btn ghost sm" data-act="br-del" data-i="${d.log.length - 1 - i}" aria-label="Delete the saved summary from ${esc(e.d)}">Delete</button></li>`).join('')}</ul></section>` : ''}`;
  }
  function limitsTab() {
    const groups = [['Devices', ['cohen', 'baillet', 'parvizi', 'logo', 'pinti', 'pinti18', 'sej', 'krig', 'klim']], ['Models and decoding', ['bendr', 'perslev', 'phan', 'tang', 'willett']], ['Clinical use', ['berry', 'benic']], ['Rights', ['yuste', 'ienca']]];
    return `<div class="pr-grid">
      <section class="card"><h3 style="margin-top:0">Can a headband read my thoughts?</h3><p>No. Decoding studies use MRI, MEG or electrodes inside the head, many hours of the same person's data, and that person's cooperation. In one study people could stop the decoder by thinking about something else.${cite(['tang'])} Implanted devices can restore speech in clinical trials for people who cannot speak.${cite(['willett'])}</p></section>
      <section class="card"><h3 style="margin-top:0">What consumer headbands can do</h3><p>A few dry electrodes on the forehead and behind the ears can pick up eyes-closed alpha, blinks and rough changes in sleep depth, and one was good enough for some lab-style tests.${cite(['krig'])} Muscle tension, movement and loose contact make large artefacts, and four electrodes cannot show where in the brain something happens.</p></section>
      <section class="card"><h3 style="margin-top:0">Checked against real recordings</h3><p>In December 2026 we ran Myo’s calculations on 60 public recordings of 20 healthy adults, made in a lab with their eyes open or closed. Alpha was higher with eyes closed in all 20, and band shares matched a separate calculation. Every alpha peak Myo reported was within 1 Hz of a finer method, and it came out almost the same on a second visit.</p><p class="small">These were clean lab recordings, not a home headband, and it doesn’t show that Myo can detect any condition. Data: Wang and colleagues, <a href="https://doi.org/10.18112/openneuro.ds004148.v1.0.0" target="_blank" rel="noopener">OpenNeuro ds004148<span class="sr"> (opens a new tab)</span></a>, public domain.</p></section>
      <section class="card"><h3 style="margin-top:0">Sleep stages and seizures</h3><p>Sleep stages are scored by trained people following a manual${cite(['berry'])}; automatic scoring of clinical recordings is now close to expert agreement in studies.${cite(['perslev'])} Only a few wearables are recommended for detecting certain seizure types, by guideline.${cite(['benic'])} Myo does neither. If you have epilepsy or a sleep disorder, follow your care team's plan.</p></section>
      <section class="card"><h3 style="margin-top:0">Your brain data, your rights</h3><p>Brain recordings can reveal more over time than people expect, so ethicists call for mental privacy and consent by default.${cite(['yuste', 'ienca'])} In Myo, recordings are read on your device, never uploaded, never sold and never sent to Myo AI. Saved summaries go with Delete my data.</p></section>
    </div>
    <section class="card"><h3 class="pr-h" style="margin-top:0">What Myo won't do</h3><ul class="pr-wont"><li>Diagnose anything from a brain recording.</li><li>Score your sleep stages from raw EEG, or detect seizures.</li><li>Claim to read thoughts, emotions or intentions.</li><li>Upload, share or sell brain recordings.</li><li>Sell brain stimulation or claim a headband can change your brain.</li></ul></section>
    <section class="card"><h3 class="pr-h" style="margin-top:0">Sources</h3><div class="pr-src">${groups.map(([h, ks]) => `<div><h3>${h}</h3><ul>${ks.map((k) => `<li><a href="${pm(k)}" target="_blank" rel="noopener">${esc(SRC[k][0])}</a> <span class="fine">${esc(SRC[k][2])}</span></li>`).join('')}</ul></div>`).join('')}</div>
      <p class="fine">The 2026 brain foundation model figures come from its authors' preprint and project page; Myo has no affiliation with them.</p></section>`;
  }

  /* ── page ── */
  OS.register('brainrec', {
    title: 'Brain recordings', icon: 'neural',
    render() {
      const d = data(), body = { devices: devicesTab, model: modelTab, file: fileTab, limits: limitsTab }[BR.tab]();
      return `${OS.ui.head('Brain · recordings', 'Brain recordings', 'Five ways to record the brain, how one AI model learns from all of them, and what your own EEG file shows. Education and simulation, not diagnosis.',
        `<div class="hstat"><span>Methods</span><b class="num">5</b></div><div class="hstat"><span>Saved</span><b class="num">${d.log.length}</b></div>`)}
        <div class="seg kt-tabs pr-tabs" role="tablist" aria-label="Brain recordings">${TABS.map(([k, l]) => `<button role="tab" aria-selected="${BR.tab === k}" class="${BR.tab === k ? 'on' : ''}" data-act="br-tab" data-t="${k}">${l}</button>`).join('')}</div>
        ${body}
        ${BR.tab === 'devices' && OS.outsideCard ? OS.outsideCard('neurounknown', 'See where each EEG electrode sits and which cortex lies under it, how evoked potentials travel along their pathways, and what DaTscan and FDG-PET scans show, all on a 3D brain.') : ''}`;
    },
    mount(root) {
      drawSpec();
      const ms = root.querySelector('#br-ms'), spec = root.querySelector('#br-spec'), off = [];
      const svgX = (svg, e) => { const r = svg.getBoundingClientRect(); return (e.clientX - r.left) / r.width * 520; };
      if (ms && BR._ms) {
        const tip = root.querySelector('#br-ms-tip'), cross = root.querySelector('#br-ms-x'), M = BR._ms;
        const mv = (e) => {
          const x = svgX(ms, e); if (x < M.X0 || x > M.X1) return;
          let best = M.pts[0]; M.pts.forEach((p) => { if (Math.abs(M.sx(p[0]) - x) < Math.abs(M.sx(best[0]) - x)) best = p; });
          cross.setAttribute('x1', M.sx(best[0])); cross.setAttribute('x2', M.sx(best[0])); cross.setAttribute('visibility', 'visible');
          const band = BANDS.find((b) => best[0] >= b[2] && best[0] < b[3]);
          tip.textContent = `${best[0].toFixed(1)} Hz${band ? ` (${band[1].toLowerCase()})` : ''}: ${(10 ** best[1]).toPrecision(3)} µV²/Hz`;
        };
        const lv = () => cross.setAttribute('visibility', 'hidden');
        ms.addEventListener('pointermove', mv); ms.addEventListener('pointerleave', lv);
        off.push(() => { ms.removeEventListener('pointermove', mv); ms.removeEventListener('pointerleave', lv); });
      }
      if (spec && BR.res) {
        const tip = root.querySelector('#br-spec-tip'), R = BR.res;
        const mv = (e) => {
          const r = spec.getBoundingClientRect(), fx = (e.clientX - r.left) / r.width, fy = 1 - (e.clientY - r.top) / r.height;
          const ep = R.epochs[Math.max(0, Math.min(R.epochs.length - 1, Math.floor(fx * R.epochs.length)))], f = 0.5 + fy * 29.5;
          if (!ep) return;
          if (ep.art) { tip.textContent = `At ${clock(fx * R.seconds)}: ${ep.flat ? 'flat signal' : 'artefact (too large to be brain activity)'}`; return; }
          const top = BANDS.map(([k, l]) => [l, ep.rel[k]]).sort((a, b) => b[1] - a[1])[0];
          tip.textContent = `At ${clock(fx * R.seconds)}, ${f.toFixed(1)} Hz: this window was mostly ${top[0].toLowerCase()} (${Math.round(top[1] * 100)}% of its power)`;
        };
        spec.addEventListener('pointermove', mv);
        off.push(() => spec.removeEventListener('pointermove', mv));
      }
      return () => off.forEach((f) => f());
    }
  });

  /* ── actions ── */
  OS.act('br-tab', (el) => { BR.tab = el.dataset.t; OS.render(); window.scrollTo({ top: 0 }); });
  OS.act('br-dev', (el) => { BR.dev = el.dataset.k; OS.render(); });
  OS.act('br-new', () => { newDemo(); OS.render(); });
  OS.act('br-hide', () => { if (!BR.demo) newDemo(); hide(); BR.demo.filled = false; OS.render(); });
  OS.act('br-fill', () => { if (BR.demo && BR.demo.hidden) { BR.demo.filled = true; OS.render(); } });
  OS.act('br-method', (el) => { BR.method = el.dataset.k; OS.render(); });
  OS.act('br-k', (el) => { BR.K = +el.dataset.k || 1; OS.render(); });
  OS.act('br-snip', () => { if (BR.res && BR.res.snip) { BR.snip = BR.res.snip; newDemo(); BR.tab = 'model'; OS.render(); window.scrollTo({ top: 0 }); } });
  OS.act('br-snip-off', () => { BR.snip = null; newDemo(); OS.render(); });
  OS.change('br-file', async (el) => {
    const f = el.files && el.files[0]; if (!f) return;
    BR.err = ''; BR.res = null; BR.H = null;
    try { BR.H = await header(f); BR.file = f; BR.chan = BR.H.pick; }
    catch (e) { BR.err = (e && e.message) || 'This file could not be read.'; BR.file = null; }
    OS.render();
  });
  OS.change('br-chan', (el) => { BR.chan = +el.value || 0; });
  OS.act('br-run', async () => {
    if (!BR.file || !BR.H || BR.busy) return;
    BR.busy = true; BR.prog = 0; BR.err = ''; OS.render();
    try { BR.res = await analyse(BR.file, BR.H, BR.chan); }
    catch (e) { BR.err = (e && e.message) || 'This recording could not be read.'; BR.res = null; }
    BR.busy = false; if (OS.current === 'brainrec') OS.render();
  });
  OS.act('br-save', () => {
    const R = BR.res; if (!R) return;
    save((d) => d.log.push({ d: dayKey(), chan: R.chan, sec: Math.round(R.seconds), fs: Math.round(R.fs), alpha: R.alphaPeak, slow: R.slowPct == null ? null : Math.round(R.slowPct), art: Math.round(R.artPct), rel: Object.fromEntries(BANDS.map(([k]) => [k, R.relMean[k] == null ? null : +R.relMean[k].toFixed(3)])) }));
    OS.toast('Saved the summary on this device'); OS.render();
  });
  OS.act('br-ready', async () => {
    if (!BR.file || !BR.H || BR.busy) return;
    BR.busy = 'mr'; BR.mr = ''; BR.err = ''; OS.render();
    try {
      const blob = await prepareReady(BR.file, BR.H), a = document.createElement('a'), base = String(BR.H.name || 'recording').replace(/\.[^.]+$/, '').replace(/[^a-z0-9_-]+/gi, '-').slice(0, 40);
      a.href = URL.createObjectURL(blob); a.download = `${base}-model-ready.npz`; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
      const R = readyInfo(BR.H); BR.mr = `Saved ${R.windows} windows × ${R.named.length} channels`; OS.toast('Saved the model-ready file to your downloads');
    } catch (e) { BR.err = (e && e.message) || 'This recording could not be prepared.'; }
    BR.busy = false; if (OS.current === 'brainrec') OS.render();
  });
  OS.act('br-del', (el) => { const i = +el.dataset.i; save((d) => { if (i >= 0 && i < d.log.length) d.log.splice(i, 1); }); OS.render(); });

  OS.brainrec = {
    SRC, DEV, BANDS, read, write: (d) => write(d), header, analyse, readyInfo, prepChannel, prepareReady, siteOf, synth, fillRhythm, fillLine, fillFlat, missed,
    status() { const n = data().log.length; return n ? [`${n} recording${n === 1 ? '' : 's'} summarised`, 'muted'] : ['EEG, MEG, fMRI and fNIRS explained', 'muted']; },
    get state() { return BR; }
  };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — MOVEMENT ANATOMY: inside five lifts, the levers that decide how hard a muscle works ═══
   Pick a movement (biceps curl, push-up, calf raise, squat, hip hinge) and drag the joint, press Play, or let the
   camera follow your own joint (MoveNet, js/ar.js; frames are analysed on the device and never stored). A schematic
   joint shows the bones, the working muscle and its tendon, the muscle's lever (its moment arm) and the load's lever,
   and the numbers update as the joint moves: joint angle, both levers, joint torque, the muscle or tendon force in
   newtons and in body weights, and how far the muscle has shortened or lengthened. A force curve across the range
   shows where the movement is hardest. Tap a muscle, tendon, bone, joint or the load for its card.
   The model: segment lengths and masses scaled from height and weight with standard anthropometric ratios, moment
   arms from published curves (Murray 1995 elbow, Maganaris 1998 Achilles, Krevolin 2004 patellar tendon, Nemeth
   1985 hip extensors), static and planar. A teaching model, not a measurement of your body; OpenSim-style models do
   the full job. Saved ranges stay on this device (localStorage "myo-moveanat"); Myo AI gets numbers only.
   After surgery, camera tracking is paused until the surgical team's go-ahead is recorded; the diagrams stay open. */
(function () {
  'use strict';
  const { esc, icon, dayKey } = OS;
  const KEY = 'myo-moveanat';
  let MEM = null;
  const read = () => { if (MEM) return MEM; try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { return {}; } };
  const write = (d) => { try { localStorage.setItem(KEY, JSON.stringify(d)); MEM = null; } catch { MEM = d; } };
  function data() {
    const d = read();
    d.log = Array.isArray(d.log) ? d.log.filter((x) => x && typeof x.d === 'string' && MOVES[x.move]) : [];
    d.prefs = Object.assign({ move: 'curl', kg: {}, legs: 1 }, d.prefs || {});
    return d;
  }
  const save = (fn) => { const d = data(); fn(d); d.log = d.log.slice(-100); write(d); };
  const G = 9.81, R = Math.PI / 180;

  const SRC = {
    murray95: ['Variation of muscle moment arms with elbow and forearm position', 7775488, 'Murray 1995'],
    murray02: ['Scaling of peak moment arms of elbow muscles with upper extremity bone dimensions', 11747879, 'Murray 2002'],
    magan98: ['Changes in Achilles tendon moment arm from rest to maximum isometric plantarflexion: in vivo observations in man', 9660906, 'Maganaris 1998'],
    magan00: ['In vivo measurement-based estimations of the human Achilles tendon moment arm', 11138576, 'Maganaris 2000'],
    finni: ['Achilles tendon loading during walking: application of a novel optic fiber technique', 9535592, 'Finni 1998'],
    hebert: ['Scientific bases and clinical utilisation of the calf-raise test', 19897168, 'Hébert-Losier 2009'],
    krev: ['Moment arm of the patellar tendon in the human knee', 15047009, 'Krevolin 2004'],
    escam: ['Knee biomechanics of the dynamic squat exercise', 11194098, 'Escamilla 2001'],
    bryan: ['Effect of squat depth and barbell load on relative muscular effort in squatting', 22797000, 'Bryanton 2012'],
    ebben: ['Kinetic analysis of several variations of push-ups', 21873902, 'Ebben 2011'],
    nemeth: ['In vivo moment arm lengths for hip extensor muscles at different angles of hip flexion', 3988782, 'Németh 1985'],
    gordon: ['The variation in isometric tension with sarcomere length in vertebrate muscle fibres', 5921536, 'Gordon 1966'],
    lieber: ['Clinical significance of skeletal muscle architecture', 11210948, 'Lieber 2001'],
    delp: ['OpenSim: open-source software to create and analyze dynamic simulations of movement', 18018689, 'Delp 2007'],
    pedrosa: ['Training in the initial range of motion promotes greater muscle adaptations than at final in the arm curl', 36828324, 'Pedrosa 2023']
  };
  const pm = (k) => `https://pubmed.ncbi.nlm.nih.gov/${SRC[k][1]}/`;
  const cite = (keys) => ` <span class="pr-cite">(${keys.map((k) => `<a href="${pm(k)}" target="_blank" rel="noopener">${esc(SRC[k][2])}</a>`).join('; ')})</span>`;

  /* ── body: segment lengths (m) and masses from height (m) and weight (kg), standard anthropometric ratios ── */
  function body(h, w) {
    const s = h / 1.75;
    return { h, w, s, upper: 0.186 * h, fore: 0.146 * h, grip: 0.2 * h, palm: 0.16 * h, thigh: 0.245 * h, shank: 0.246 * h, fore2ball: 0.074 * h, heel2ball: 0.106 * h, trunk: 0.288 * h, arm: 0.386 * h, midfoot: 0.035 * h };
  }

  /* ── the five movements. a = joint angle in degrees; B = body; kg = added load; legs (calf raise) ── */
  const MOVES = {
    curl: {
      n: 'Biceps curl', joint: 'Elbow', what: 'Elbow bend', lo: 0, hi: 145, from: 10, to: 135, muscle: 'Biceps', grows: 'shortens', loadN: 'Dumbbell', kgs: [0, 5, 10, 15, 20], kg0: 10,
      marm: (a, B) => (0.016 + 0.030 * Math.sin(Math.PI * a / 200)) * B.s,
      larm: (a, B) => B.grip * Math.sin(a * R),
      torque: (a, B, kg) => G * (kg * B.grip + 0.022 * B.w * 0.682 * B.fore) * Math.sin(a * R),
      cam: ['shoulder', 'elbow', 'wrist'], camTip: 'Stand side-on to the camera with your whole arm in frame.',
      parts: {
        muscle: ['Biceps brachii', 'Two heads start on the shoulder blade and join into one muscle that bends the elbow and turns the palm up. Brachialis, underneath, bends the elbow whatever the palm does.'],
        tendon: ['Distal biceps tendon', 'Carries the biceps\' pull to the radius, a few centimetres below the elbow. It can tear with a sudden heavy load on a bent elbow.'],
        bone: ['Humerus, radius and ulna', 'The upper arm bone stays still; the forearm bones swing around the elbow like a door on its hinge.'],
        joint: ['Elbow', 'A hinge joint: the ulna wraps around a spool on the end of the humerus, so it moves in one plane.'],
        load: ['Dumbbell and forearm', 'Their weight acts straight down. Its lever is the horizontal distance from the elbow, longest when the forearm is level.']
      },
      facts: () => [`The biceps attaches about 4–5 cm from the elbow at its best angle and under 2 cm with the arm straight, and its lever scales with arm size.${cite(['murray95', 'murray02'])}`,
        'The dumbbell\'s lever is 20 cm or more when the forearm is level, so the biceps pulls many times the weight in your hand.',
        `The curl is hardest around 90–100°, where the dumbbell's lever is longest. One trial found curls in the first, arm-straighter half of the range built more muscle than the last half.${cite(['pedrosa'])}`]
    },
    pushup: {
      n: 'Push-up', joint: 'Elbow', what: 'Elbow bend', lo: 0, hi: 100, from: 5, to: 90, muscle: 'Triceps', grows: 'lengthens', loadN: 'Weight vest', kgs: [0, 5, 10, 20], kg0: 0,
      marm: (a, B) => (0.021 - 0.003 * a / 100) * B.s,
      larm: (a, B) => { const f = (180 - a) * R, D = Math.sqrt(B.upper ** 2 + B.palm ** 2 - 2 * B.upper * B.palm * Math.cos(f)); return D ? B.upper * B.palm * Math.sin(f) / D : 0; },
      torque(a, B, kg) { return 0.32 * (B.w + kg) * G * this.larm(a, B); },
      cam: ['shoulder', 'elbow', 'wrist'], camTip: 'Put the phone on the floor side-on, about 2 m away, with your whole body in frame.',
      parts: {
        muscle: ['Triceps brachii', 'Three heads on the back of the arm straighten the elbow. In a push-up it works with the chest and the front of the shoulder.'],
        tendon: ['Triceps tendon', 'Attaches to the point of the elbow (the olecranon), only about 2 cm behind the hinge.'],
        bone: ['Humerus and forearm', 'The hand is planted, so the forearm stays near upright while the upper arm swings back as you lower.'],
        joint: ['Elbow', 'The same hinge as in the curl, now pushed open by the triceps.'],
        load: ['Push through the hand', 'About two thirds of body weight goes through the hands. The further the elbow sits behind the line of that push, the harder the triceps works.']
      },
      facts: () => [`In a standard push-up the hands carry about two thirds of body weight.${cite(['ebben'])}`,
        `The triceps pulls on the point of the elbow about 2 cm from the hinge.${cite(['murray95'])} At the bottom the elbow sits around 20 cm behind the line of the push, so the triceps pulls about ten times the push of each hand.`,
        'Hands on a bench move weight to the feet and make it easier; feet raised does the opposite.']
    },
    calf: {
      n: 'Calf raise', joint: 'Ankle', what: 'Heel lift (ankle pointing)', lo: 0, hi: 40, from: 0, to: 30, muscle: 'Calf', grows: 'shortens', loadN: 'Extra weight', kgs: [0, 10, 20], kg0: 0,
      marm: (a, B) => (0.05 + 0.01 * a / 40) * B.s,
      larm: (a, B) => B.fore2ball * Math.cos(a * R),
      torque(a, B, kg, legs) { return (B.w + kg) * G / (legs || 1) * this.larm(a, B); },
      cam: ['knee', 'ankle'], camTip: 'Stand side-on with your feet and knees in frame and hold still for a second first.',
      parts: {
        muscle: ['Gastrocnemius and soleus', 'The two calf muscles. Gastrocnemius crosses the knee as well; soleus, underneath, does more with the knee bent.'],
        tendon: ['Achilles tendon', 'The thickest tendon in the body, joining both calf muscles to the heel bone. It stretches and recoils like a spring when you walk and run.'],
        bone: ['Tibia and foot', 'The shin bone carries body weight down to the ankle; the foot acts as a lever that tips over the ball of the foot.'],
        joint: ['Ankle', 'The talus sits in a socket made by the tibia and fibula and rocks up and down.'],
        load: ['Body weight over the ball of the foot', 'You tip up around the ball of the foot, so the load\'s lever is the distance from the ankle to the ball of the foot, 12–13 cm in an adult.']
      },
      facts: (legs) => [`The Achilles tendon's lever is about 5 cm, and it gets longer as the foot points and the calf contracts.${cite(['magan98', 'magan00'])}`,
        `${legs === 2 ? 'On two feet each Achilles shares the load; on one foot' : 'On one foot'} it pulls around twice body weight or more, and even walking loads it substantially.${cite(['finni'])}`,
        `Clinicians count single-leg raises to fatigue as a test of calf endurance.${cite(['hebert'])}`]
    },
    squat: {
      n: 'Squat', joint: 'Knee', what: 'Knee bend', lo: 0, hi: 130, from: 5, to: 100, muscle: 'Quadriceps', grows: 'lengthens', loadN: 'Barbell', kgs: [0, 20, 40, 60, 100], kg0: 0,
      marm: (a, B) => (0.04 + 0.008 * Math.sin(Math.PI * Math.min(a, 120) / 120)) * B.s,
      larm: (a, B) => Math.max(0, B.shank * Math.sin(0.4 * a * R) - B.midfoot),
      torque(a, B, kg) { return (0.439 * B.w + kg / 2) * G * this.larm(a, B); },
      cam: ['hip', 'knee', 'ankle'], camTip: 'Film side-on at hip height with your whole body in frame.',
      parts: {
        muscle: ['Quadriceps', 'Four muscles on the front of the thigh that straighten the knee. Rectus femoris also crosses the hip.'],
        tendon: ['Patellar tendon', 'Runs from the kneecap to the top of the shin. The kneecap holds the pull away from the joint, which lengthens its lever.'],
        bone: ['Femur, tibia and patella', 'The thigh and shin bones; the kneecap is a bone that grows inside the quadriceps tendon.'],
        joint: ['Knee', 'Mostly a hinge, with a little rolling and gliding as it bends.'],
        load: ['Body weight above the knees', 'Your centre of mass stays over the middle of the foot. As the knees travel forward, the horizontal distance from knee to that line grows, and so does knee torque.']
      },
      facts: () => [`The patellar tendon's lever is about 4–5 cm across the squat.${cite(['krev'])}`,
        `Knee load rises with depth and with how far the knees travel forward; leaning forward moves load to the hips.${cite(['escam'])}`,
        `Deeper squats ask more of the hip extensors relative to their maximum, at the same load.${cite(['bryan'])}`]
    },
    hinge: {
      n: 'Hip hinge', joint: 'Hip', what: 'Forward lean at the hip', lo: 0, hi: 90, from: 5, to: 80, muscle: 'Hamstrings and glutes', grows: 'lengthens', loadN: 'Barbell', kgs: [0, 20, 40, 60, 100], kg0: 20,
      marm: (a, B) => (0.065 - 0.01 * a / 90) * B.s,
      larm: (a, B) => B.trunk * Math.sin(a * R),
      torque: (a, B, kg) => G * (0.678 * B.w * 0.626 + kg) * B.trunk * Math.sin(a * R) / 2,
      cam: ['shoulder', 'hip', 'knee'], camTip: 'Film side-on at hip height with your whole body in frame.',
      parts: {
        muscle: ['Hamstrings and gluteus maximus', 'The hamstrings run from the sit bone to below the knee; the glutes from the pelvis to the top of the thigh. Both pull the trunk back up.'],
        tendon: ['Hamstring tendons', 'Start at the sit bone (ischial tuberosity), behind and below the hip joint.'],
        bone: ['Pelvis, femur and spine', 'The pelvis tips forward over the thighs while the spine stays long.'],
        joint: ['Hip', 'A ball and socket. In a hinge it moves like a hinge, bending forward and back.'],
        load: ['Bar and upper body', 'The bar hangs from the shoulders. Its horizontal distance from the hip, and the trunk\'s own weight, set the hip torque. Keep the bar close to the legs.']
      },
      facts: () => [`Hip extensor levers change with hip angle.${cite(['nemeth'])}`,
        'The bar\'s horizontal distance from the hip decides the hip torque, which is why a bar that drifts forward feels so much heavier.',
        'The back muscles work hard in a hinge too; this model does not include the spine.']
    }
  };
  const ORDER = ['curl', 'pushup', 'calf', 'squat', 'hinge'];

  const MA = { move: null, ang: null, part: 'muscle', play: false, raf: 0, dir: 1, cam: null, stream: null, camLo: null, camHi: null, camErr: '', base: null };
  const PARTS = [['muscle', 'Muscle'], ['tendon', 'Tendon'], ['bone', 'Bones'], ['joint', 'Joint'], ['load', 'Load']];

  /* ── who and what ── */
  function who(s) {
    const p = (s && s.profile) || {}, set = !p.unset, d = data();
    const h = Number(d.prefs.h) || (set && Number(p.heightCm)) || 175, w = Number(d.prefs.w) || (set && Number(p.weightKg)) || 75;
    return { h: Math.min(220, Math.max(120, h)), w: Math.min(250, Math.max(30, w)), fromProfile: !d.prefs.h && set && !!p.heightCm };
  }
  function recovering(s) { try { const r = OS.procedure && OS.procedure.recovery ? OS.procedure.recovery(s) : null; return r && r.phase === 'recovering' ? r : null; } catch { return null; } }
  const cur = () => { const d = data(); if (!MA.move) MA.move = MOVES[d.prefs.move] ? d.prefs.move : 'curl'; return MOVES[MA.move]; };
  const kgOf = (k) => { const d = data(), v = d.prefs.kg[k]; return Number.isFinite(+v) && v !== null && v !== '' ? +v : MOVES[k].kg0; };
  const legsOf = () => (data().prefs.legs === 2 ? 2 : 1);

  function calc(k, a, B, kg, legs) {
    const M = MOVES[k], r = M.marm(a, B), L = M.larm(a, B), T = M.torque.call(M, a, B, kg, legs), F = r ? T / r : 0;
    let dl = 0; const lo = Math.min(a, M.from), hi = Math.max(a, M.from);
    for (let x = lo; x < hi; x += 0.5) dl += M.marm(x + 0.25, B) * 0.5 * R;
    if (a < M.from) dl = -dl;
    return { r, L, T, F, bw: F / (B.w * G), dl, rise: k === 'calf' ? B.heel2ball * Math.sin(a * R) : null };
  }
  function curve(k, B, kg, legs) { const M = MOVES[k], pts = []; for (let a = M.lo; a <= M.hi; a += 1) pts.push([a, calc(k, a, B, kg, legs).bw]); return pts; }

  /* ── drawing helpers (SVG, 360 × 300) ── */
  const add = (p, v, s = 1) => [p[0] + v[0] * s, p[1] + v[1] * s], sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
  const len = (v) => Math.hypot(v[0], v[1]), unit = (v) => { const l = len(v) || 1; return [v[0] / l, v[1] / l]; }, nrm = (v) => [-v[1], v[0]];
  const foot = (p, a, b) => { const ab = sub(b, a), t = ((p[0] - a[0]) * ab[0] + (p[1] - a[1]) * ab[1]) / ((ab[0] ** 2 + ab[1] ** 2) || 1); return [a[0] + ab[0] * t, a[1] + ab[1] * t]; };
  const f1 = (n) => n.toFixed(1);
  const part = (p, title, inner) => `<g class="ma-part${MA.part === p ? ' on' : ''}" data-act="ma-part" data-p="${p}" role="button" tabindex="0" aria-label="${esc(title)}"><title>${esc(title)}</title>${inner}</g>`;
  const ln = (a, b, cls, w) => `<line class="${cls}" x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(b[0])}" y2="${f1(b[1])}"${w ? ` stroke-width="${w}"` : ''}/>`;
  const bone = (a, b, w) => ln(a, b, 'ma-bone', w) + ln(a, b, 'ma-hit', Math.max(w, 18));
  const belly = (o, i, bulge, w, side = 1) => { const m = [(o[0] + i[0]) / 2, (o[1] + i[1]) / 2], c = add(m, nrm(unit(sub(i, o))), bulge * side); return `<path class="ma-muscle" d="M${f1(o[0])} ${f1(o[1])}Q${f1(c[0])} ${f1(c[1])} ${f1(i[0])} ${f1(i[1])}" stroke-width="${f1(w)}"/><path class="ma-hit" d="M${f1(o[0])} ${f1(o[1])}Q${f1(c[0])} ${f1(c[1])} ${f1(i[0])} ${f1(i[1])}" stroke-width="${f1(Math.max(w, 18))}"/>`; };
  const arrow = (from, to, cls = 'ma-force') => `<line class="${cls}" x1="${f1(from[0])}" y1="${f1(from[1])}" x2="${f1(to[0])}" y2="${f1(to[1])}" marker-end="url(#ma-arr)"/>`;
  const txt = (p, t, cls = 'ma-lab', anchor = 'start') => `<text class="${cls}" x="${f1(p[0])}" y="${f1(p[1])}" text-anchor="${anchor}">${esc(t)}</text>`;
  const jointC = (j, title) => part('joint', title, `<circle class="ma-joint" cx="${f1(j[0])}" cy="${f1(j[1])}" r="7"/><circle class="ma-hit" cx="${f1(j[0])}" cy="${f1(j[1])}" r="13"/>`);
  // the muscle's lever: perpendicular from the joint to the line of pull, and the load's lever: horizontal from the joint to the load's line
  function levers(J, ins, org, loadX, C) {
    const F = foot(J, ins, org), dirL = unit(sub(org, ins)), far = add(ins, dirL, len(sub(org, ins)) * 1.15), near = add(ins, dirL, -16);
    // the lines only: their lengths are in the key under the figure, so no label lands on a joint name
    return `${ln(near, far, 'ma-pull')}${loadX == null ? '' : ln(J, [loadX, J[1]], 'ma-L')}${ln(J, F, 'ma-r')}`;
  }
  const muscleW = (C, k) => { const g = MOVES[k].grows === 'shortens' ? Math.max(0, C.dl) : Math.max(0, -C.dl); return [8 + g * 260, 12 + g * 140]; };   // a shorter muscle looks thicker

  function fig(k, a, B, C) {
    const M = MOVES[k]; let out = '';
    if (k === 'curl') {
      const s = 360, S = [150, 22], J = [150, 22 + s * B.upper * 0.96], d = [Math.sin(a * R), Math.cos(a * R)], H = add(J, d, s * B.grip * 0.92);
      const O = [S[0] + 12, S[1] + 14], I = add(J, d, s * 0.05), T = add(O, sub(I, O), 0.74), [bul, w] = muscleW(C, k);
      out += part('bone', 'Humerus, radius and ulna', bone(S, J, 14) + bone(J, H, 11));
      out += part('muscle', 'Biceps', belly(O, T, bul, w, -1));
      out += part('tendon', 'Distal biceps tendon', ln(T, I, 'ma-tendon') + ln(T, I, 'ma-hit', 14));
      out += jointC(J, 'Elbow');
      out += part('load', 'Dumbbell', `<rect class="ma-weight" x="${f1(H[0] - 14)}" y="${f1(H[1] - 9)}" width="28" height="18" rx="5"/>${arrow(add(H, [0, 12]), add(H, [0, 46]))}`);
      out += levers(J, I, O, H[0], C);
      out += txt(add(S, [-12, 40]), 'Humerus', 'ma-lab', 'end') + txt(add(add(J, d, s * B.grip * 0.55), nrm(d), 16), 'Forearm', 'ma-lab', 'middle') + txt(add(O, [14, 34]), 'Biceps') + txt(add(J, [-12, 4]), 'Elbow', 'ma-lab', 'end');
    } else if (k === 'pushup') {
      const s = 380, Hh = [205, 268], f = (180 - a) * R, D = Math.sqrt(B.upper ** 2 + B.palm ** 2 - 2 * B.upper * B.palm * Math.cos(f)), S = [Hh[0], Hh[1] - s * D];
      const p = (B.palm ** 2 - B.upper ** 2 + D ** 2) / (2 * D), e = Math.sqrt(Math.max(0, B.palm ** 2 - p ** 2)), J = [Hh[0] - s * e, Hh[1] - s * p];
      const Ol = add(J, unit(sub(J, Hh)), 10), Or = add(add(S, unit(sub(J, S)), 26), nrm(unit(sub(J, S))), 9), T = add(Or, sub(Ol, Or), 0.7), [bul, w] = muscleW(C, k);
      out += `<line class="ma-floor" x1="10" y1="${Hh[1] + 1}" x2="350" y2="${Hh[1] + 1}"/>${ln(S, [24, Hh[1] - 8], 'ma-body')}`;
      out += part('bone', 'Humerus and forearm', bone(Hh, J, 11) + bone(J, S, 14));
      out += part('muscle', 'Triceps', belly(Or, T, bul, w, 1));
      out += part('tendon', 'Triceps tendon', ln(T, Ol, 'ma-tendon') + ln(T, Ol, 'ma-hit', 14));
      out += jointC(J, 'Elbow');
      out += part('load', 'Push through the hand', arrow(add(Hh, [0, 30]), add(Hh, [0, 4]), 'ma-force up'));
      out += levers(J, Ol, Or, Hh[0], C);
      out += txt(add(S, [10, -6]), 'Shoulder') + txt(add(J, [-12, -8]), 'Elbow', 'ma-lab', 'end') + txt(add(Hh, [10, -4]), 'Hand');
    } else if (k === 'calf') {
      const s = 520, Bl = [230, 262], h = s * B.heel2ball, fa = s * B.fore2ball, ah = s * 0.04 * B.s, c = Math.cos(a * R), sn = Math.sin(a * R);
      const heel = [Bl[0] - h * c, Bl[1] - h * sn], J = [Bl[0] - fa * c + ah * sn, Bl[1] - (fa * sn + ah * c)], K = [J[0], Math.max(20, J[1] - s * B.shank * 0.42)];
      const Ci = add(heel, [2, -8]), MTJ = [J[0] - 18, J[1] - 78], top = [K[0] - 12, K[1] + 8], [bul, w] = muscleW(C, k);
      out += `<line class="ma-floor" x1="10" y1="${Bl[1] + 1}" x2="350" y2="${Bl[1] + 1}"/>`;
      out += part('bone', 'Tibia and foot', bone(K, J, 14) + `<path class="ma-bone" d="M${f1(heel[0])} ${f1(heel[1])}L${f1(J[0])} ${f1(J[1] + 6)}L${f1(Bl[0])} ${f1(Bl[1] - 4)}" stroke-width="10" fill="none"/>` + ln(heel, Bl, 'ma-hit', 18));
      out += part('muscle', 'Calf muscles', belly(top, MTJ, bul * 1.1, w * 1.2, 1));
      out += part('tendon', 'Achilles tendon', ln(MTJ, Ci, 'ma-tendon') + ln(MTJ, Ci, 'ma-hit', 14));
      out += jointC(J, 'Ankle');
      out += part('load', 'Body weight over the ball of the foot', arrow(add(K, [26, 30]), add(J, [26, -6])) + arrow(add(Bl, [0, 30]), add(Bl, [0, 4]), 'ma-force up'));
      out += levers(J, Ci, MTJ, Bl[0], C);
      out += txt(add(K, [10, 40]), 'Shin') + txt(add(top, [-14, 40]), 'Calf', 'ma-lab', 'end') + txt(add(Ci, [-8, -20]), 'Achilles', 'ma-lab', 'end') + txt(add(Bl, [8, -8]), 'Ball of foot');
    } else if (k === 'squat') {
      const s = 170, A = [150, 268], tau = 0.4 * a * R, beta = 0.6 * a * R, K = add(A, [Math.sin(tau), -Math.cos(tau)], s * B.shank), Hp = add(K, [-Math.sin(beta), -Math.cos(beta)], s * B.thigh);
      const Sh = add(Hp, [Math.sin(tau), -Math.cos(tau)], s * B.trunk * 0.9), td = unit(sub(Hp, K)), front = nrm(td);
      const P = add(K, unit(add(front, [0.4, 0])), 12), Qo = add(add(Hp, td, -s * B.thigh * 0.2), front, 8), Tt = add(add(K, unit(sub(A, K)), 18), [6, 0]), [bul, w] = muscleW(C, k), mf = A[0] + s * B.midfoot;
      out += `<line class="ma-floor" x1="10" y1="${A[1] + 6}" x2="350" y2="${A[1] + 6}"/>${ln(Hp, Sh, 'ma-body')}`;
      out += part('bone', 'Femur, tibia and patella', bone(A, K, 13) + bone(K, Hp, 15) + ln([A[0] - 10, A[1] + 3], [A[0] + 30, A[1] + 3], 'ma-bone', 8));
      out += part('muscle', 'Quadriceps', belly(Qo, P, bul, w, 1));
      out += part('tendon', 'Patellar tendon', ln(P, Tt, 'ma-tendon') + `<circle class="ma-pat" cx="${f1(P[0])}" cy="${f1(P[1])}" r="5"/>` + ln(P, Tt, 'ma-hit', 14));
      out += jointC(K, 'Knee');
      out += part('load', 'Body weight above the knees', `<line class="ma-com" x1="${f1(mf)}" y1="${f1(Math.min(Hp[1], Sh[1]) - 10)}" x2="${f1(mf)}" y2="${A[1]}"/>${arrow([mf, Hp[1] - 30], [mf, Hp[1] + 6])}`);
      out += levers(K, Tt, P, mf, C);
      out += txt(add(K, [12, 4]), 'Knee') + txt(add(Hp, [-10, -6]), 'Hip', 'ma-lab', 'end') + txt(add(Qo, [10, 22]), 'Quadriceps');
    } else {
      const s = 170, A = [175, 268], K = add(A, [Math.sin(8 * R), -Math.cos(8 * R)], s * B.shank), Hp = add(K, [-Math.sin(7 * R), -Math.cos(7 * R)], s * B.thigh);
      const tdir = [Math.sin(a * R), -Math.cos(a * R)], Sh = add(Hp, tdir, s * B.trunk), bar = add(Sh, [0, s * B.arm * 0.95]), back = nrm(tdir).map((v) => -v);
      const Is = add(Hp, [-9, 8]), Hi = add(K, [-7, 16]), Sa = add(add(Hp, tdir, 18), back, 12), Gi = add(Hp, unit(sub(K, Hp)), 30), [bul, w] = muscleW(C, k);
      out += `<line class="ma-floor" x1="10" y1="${A[1] + 6}" x2="350" y2="${A[1] + 6}"/>${ln(Sh, bar, 'ma-body')}`;
      out += part('bone', 'Pelvis, femur and spine', bone(A, K, 13) + bone(K, Hp, 15) + bone(Hp, Sh, 12));
      out += part('muscle', 'Hamstrings and gluteus maximus', belly(Is, Hi, bul, w, 1) + belly(Sa, add(Gi, back, 6), bul * 0.6, w * 0.8, 1));
      out += part('tendon', 'Hamstring tendons', `<circle class="ma-pat" cx="${f1(Is[0])}" cy="${f1(Is[1])}" r="4"/>` + ln(Is, add(Is, unit(sub(Hi, Is)), 14), 'ma-tendon'));
      out += jointC(Hp, 'Hip');
      out += part('load', 'Bar and upper body', `<rect class="ma-weight" x="${f1(bar[0] - 16)}" y="${f1(bar[1] - 6)}" width="32" height="12" rx="5"/>${arrow(add(bar, [0, 8]), add(bar, [0, 40]))}`);
      out += levers(Hp, Hi, Is, bar[0], C);
      out += txt(add(Hp, [-14, -4]), 'Hip', 'ma-lab', 'end') + txt(add(Is, [-12, 46]), 'Hamstrings', 'ma-lab', 'end') + txt(add(Sh, [10, 0]), 'Shoulders');
    }
    out += `<g class="ma-key"><line class="ma-r" x1="14" y1="311" x2="34" y2="311"/><text class="ma-lab" x="40" y="315">Muscle lever ${(C.r * 100).toFixed(1)} cm</text>
      <line class="ma-L" x1="186" y1="311" x2="206" y2="311"/><text class="ma-lab" x="212" y="315">Load lever ${(C.L * 100).toFixed(1)} cm</text></g>`;
    return `<svg class="ma-fig" viewBox="0 0 360 326" role="img" aria-label="${esc(M.n)} at ${Math.round(a)}°: schematic ${esc(M.joint.toLowerCase())} with the ${esc(M.muscle.toLowerCase())}, its lever and the load's lever">
      <defs><marker id="ma-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="ma-arrhead"/></marker></defs>${out}</svg>`;
  }

  function chart(k, B, kg, legs, a) {
    const pts = curve(k, B, kg, legs), M = MOVES[k], W = 520, H = 170, X0 = 44, X1 = 510, Y0 = 14, Y1 = 136;
    const hi = Math.max(0.5, ...pts.map((p) => p[1])) * 1.1, sx = (x) => X0 + (x - M.lo) / (M.hi - M.lo) * (X1 - X0), sy = (v) => Y1 - v / hi * (Y1 - Y0);
    const peak = pts.reduce((m, p) => (p[1] > m[1] ? p : m), pts[0]), c = calc(k, a, B, kg, legs), step = hi > 8 ? 2 : hi > 4 ? 1 : 0.5;
    const yt = []; for (let v = 0; v <= hi; v += step) yt.push(v);
    MA._ch = { sx, sy, X0, X1, lo: M.lo, hi: M.hi };
    return `<svg class="brc-chart ma-chart" id="ma-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(M.muscle)} force across the range: hardest at ${peak[0]}°, ${peak[1].toFixed(1)} times body weight">
      ${yt.map((v) => `<line class="br-grid" x1="${X0}" x2="${X1}" y1="${f1(sy(v))}" y2="${f1(sy(v))}"/><text class="br-ax" x="${X0 - 6}" y="${f1(sy(v) + 4)}" text-anchor="end">${v}×</text>`).join('')}
      ${[0, 0.25, 0.5, 0.75, 1].map((t) => { const x = Math.round(M.lo + t * (M.hi - M.lo)); return `<text class="br-ax" x="${f1(sx(x))}" y="${Y1 + 15}" text-anchor="middle">${x}°</text>`; }).join('')}
      <text class="br-ax" x="${(X0 + X1) / 2}" y="${H - 2}" text-anchor="middle">${esc(M.what)}</text>
      <path class="br-line" d="${pts.map((p, i) => `${i ? 'L' : 'M'}${f1(sx(p[0]))} ${f1(sy(p[1]))}`).join('')}"/>
      <g class="ma-peak"><circle cx="${f1(sx(peak[0]))}" cy="${f1(sy(peak[1]))}" r="4"/><text class="br-ax" x="${f1(sx(peak[0]))}" y="${f1(sy(peak[1]) - 8)}" text-anchor="middle">hardest ${peak[0]}°</text></g>
      <g id="ma-now"><line class="br-cross" x1="${f1(sx(a))}" x2="${f1(sx(a))}" y1="${Y0}" y2="${Y1}"/><circle class="br-peak" cx="${f1(sx(a))}" cy="${f1(sy(c.bw))}" r="5"/></g>
      ${MA.camLo != null ? `<rect class="ma-range" x="${f1(sx(MA.camLo))}" y="${Y1 - 4}" width="${f1(Math.max(2, sx(MA.camHi) - sx(MA.camLo)))}" height="4"/>` : ''}
    </svg>`;
  }

  function nums(k, a, B, kg, legs) {
    const M = MOVES[k], c = calc(k, a, B, kg, legs), N = Math.round(c.F), ratio = c.r ? c.L / c.r : 0;
    const dl = Math.abs(c.dl * 100), way = (c.dl >= 0) === (M.grows === 'shortens') ? 'shorter' : 'longer';
    const rows = [[M.what, `${Math.round(a)}°`], ['Muscle lever', `${(c.r * 100).toFixed(1)} cm`], ['Load lever', `${(c.L * 100).toFixed(1)} cm`], ['Joint torque', `${Math.round(c.T)} N·m`],
      [`${k === 'calf' ? 'Achilles' : M.muscle} force`, `${N.toLocaleString()} N · ${c.bw.toFixed(1)}× body weight`], ['Length change', `${dl.toFixed(1)} cm ${way} than at ${M.from}°`]];
    if (k === 'calf') rows.push(['Heel rise', `${Math.round(c.rise * 1000)} mm`]);
    return `<dl class="ma-nums">${rows.map(([l, v]) => `<dt>${esc(l)}</dt><dd class="num">${esc(v)}</dd>`).join('')}</dl>
      <p class="fine">${ratio > 0.5 ? `The load's lever is ${ratio.toFixed(1)} times the muscle's, so the muscle pulls about ${ratio.toFixed(1)} times the load.` : 'Here the load sits almost over the joint, so the muscle barely has to pull.'}</p>`;
  }
  function card(k) { const [t, x] = MOVES[k].parts[MA.part]; return `<h3 style="margin:0 0 4px">${esc(t)}</h3><p style="margin:0">${esc(x)}</p>`; }

  /* ── live painting without a full render (slider, play, camera) ── */
  function paint() {
    const k = MA.move, B = body(who(OS.state).h / 100, who(OS.state).w), kg = kgOf(k), legs = legsOf(), a = MA.ang;
    const f = document.getElementById('ma-figbox'), n = document.getElementById('ma-numbox'), sl = document.getElementById('ma-ang'), now = document.getElementById('ma-now');
    const c = calc(k, a, B, kg, legs);
    if (f) f.innerHTML = fig(k, a, B, c);
    if (n) n.innerHTML = nums(k, a, B, kg, legs);
    if (sl && +sl.value !== Math.round(a)) sl.value = Math.round(a);
    if (sl) sl.setAttribute('aria-valuetext', `${Math.round(a)} degrees`);
    if (now && MA._ch) { const x = MA._ch.sx(a), y = MA._ch.sy(c.bw); now.innerHTML = `<line class="br-cross" x1="${f1(x)}" x2="${f1(x)}" y1="14" y2="136"/><circle class="br-peak" cx="${f1(x)}" cy="${f1(y)}" r="5"/>`; }
  }
  function stopPlay() { MA.play = false; if (MA.raf) cancelAnimationFrame(MA.raf); MA.raf = 0; const b = document.getElementById('ma-play'); if (b) { b.innerHTML = `${icon('play', 14)} Play`; b.setAttribute('aria-pressed', 'false'); } }
  function startPlay() {
    const M = MOVES[MA.move]; MA.play = true; let last = performance.now();
    const b = document.getElementById('ma-play'); if (b) { b.innerHTML = `${icon('pause', 14)} Pause`; b.setAttribute('aria-pressed', 'true'); }
    const step = (t) => {
      if (!MA.play) return;
      const dt = Math.min(0.05, (t - last) / 1000); last = t;
      MA.ang += MA.dir * (M.to - M.from) / 1.6 * dt;
      if (MA.ang >= M.to) { MA.ang = M.to; MA.dir = -1; } if (MA.ang <= M.from) { MA.ang = M.from; MA.dir = 1; }
      paint(); MA.raf = requestAnimationFrame(step);
    };
    MA.raf = requestAnimationFrame(step);
  }

  /* ── camera: follow the member's own joint with the pose model (frames never leave the device) ── */
  const ang3 = (a, b, c) => { const v1 = sub(a, b), v2 = sub(c, b), d = (v1[0] * v2[0] + v1[1] * v2[1]) / ((len(v1) * len(v2)) || 1); return Math.acos(Math.max(-1, Math.min(1, d))) / R; };
  function angleFrom(kp, k) {
    const M = MOVES[k], side = ['left', 'right'].map((sd) => [sd, Math.min(...M.cam.map((j) => (kp[`${sd}_${j}`] || {}).score || 0))]).sort((x, y) => y[1] - x[1])[0];
    if (side[1] < 0.3) return null;
    const P = (j) => { const q = kp[`${side[0]}_${j}`]; return [q.x, q.y]; };
    if (k === 'curl' || k === 'pushup') return 180 - ang3(P('shoulder'), P('elbow'), P('wrist'));
    if (k === 'squat') return 180 - ang3(P('hip'), P('knee'), P('ankle'));
    if (k === 'hinge') { const v = sub(P('shoulder'), P('hip')); return Math.abs(Math.atan2(v[0], -v[1])) / R; }
    // calf raise: the ankle rises by (ankle to ball of foot) × sin(angle); scale pixels with the shin
    const kn = P('knee'), an = P('ankle'), shin = len(sub(kn, an)); if (!shin) return null;
    if (!MA.base || MA.base.n < 15) { MA.base = MA.base || { y: 0, n: 0 }; MA.base.y = (MA.base.y * MA.base.n + an[1]) / (MA.base.n + 1); MA.base.n++; return 0; }
    const B = body(who(OS.state).h / 100, 75), rise = (MA.base.y - an[1]) / shin * B.shank;
    return Math.asin(Math.max(0, Math.min(1, rise / B.fore2ball))) / R;
  }
  async function camStart() {
    if (recovering(OS.state)) { OS.toast('Camera tracking is paused while you recover from your procedure.'); return; }
    if (!OS.Pose) { MA.camErr = 'The pose model is not part of this build.'; OS.render(); return; }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { MA.camErr = 'This browser cannot open the camera.'; OS.render(); return; }
    stopPlay(); MA.camErr = ''; MA.cam = { status: 'Opening the camera…', ema: null, busy: false, last: 0 }; MA.camLo = MA.camHi = null; MA.base = null; OS.render();
    try { MA.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } }, audio: false }); }
    catch { MA.cam = null; MA.camErr = 'The camera did not open. Check that Myo is allowed to use it.'; OS.render(); return; }
    attach();
    try { await OS.Pose.load((t) => { if (MA.cam) { MA.cam.status = t; const el = document.getElementById('ma-camstat'); if (el) el.textContent = t; } }); }
    catch (e) { camStop(); MA.camErr = (e && e.message) || 'The pose model did not load.'; OS.render(); return; }
    if (!MA.cam) return;
    MA.cam.status = `Tracking. ${MOVES[MA.move].camTip}`; const el = document.getElementById('ma-camstat'); if (el) el.textContent = MA.cam.status;
    loop();
  }
  function attach() { const v = document.getElementById('ma-video'); if (v && MA.stream && v.srcObject !== MA.stream) { v.srcObject = MA.stream; v.play().catch(() => {}); } }
  function loop() {
    if (!MA.cam || !MA.stream) return;
    MA.raf = requestAnimationFrame(async (t) => {
      const v = document.getElementById('ma-video'), cv = document.getElementById('ma-cam');
      if (MA.cam && !MA.cam.busy && v && v.readyState >= 2 && t - MA.cam.last > 66 && OS.Pose.model) {
        MA.cam.busy = true; MA.cam.last = t;
        try {
          const w = v.videoWidth, h = v.videoHeight, kp = await OS.Pose.estimate(v, w, h);
          if (cv && MA.cam) {
            cv.width = w; cv.height = h; const ctx = cv.getContext('2d');
            ctx.save(); ctx.translate(w, 0); ctx.scale(-1, 1); ctx.drawImage(v, 0, 0, w, h); ctx.restore();
            const M = MOVES[MA.move], side = ['left', 'right'].map((sd) => [sd, Math.min(...M.cam.map((j) => (kp[`${sd}_${j}`] || {}).score || 0))]).sort((x, y) => y[1] - x[1])[0];
            if (side[1] >= 0.3) {
              const pts = M.cam.map((j) => kp[`${side[0]}_${j}`]).map((q) => [w - q.x, q.y]);
              ctx.strokeStyle = getComputedStyle(document.body).getPropertyValue('--accent').trim() || '#0aa5b8'; ctx.lineWidth = Math.max(3, w / 160); ctx.beginPath();
              pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.stroke();
              ctx.fillStyle = '#fff'; pts.forEach((p) => { ctx.beginPath(); ctx.arc(p[0], p[1], Math.max(4, w / 110), 0, 7); ctx.fill(); });
            }
          }
          const raw = MA.cam ? angleFrom(kp, MA.move) : null;
          if (raw != null && MA.cam) {
            const M = MOVES[MA.move], v2 = Math.max(M.lo, Math.min(M.hi, raw));
            MA.cam.ema = MA.cam.ema == null ? v2 : MA.cam.ema * 0.6 + v2 * 0.4; MA.ang = MA.cam.ema;
            MA.camLo = MA.camLo == null ? MA.ang : Math.min(MA.camLo, MA.ang); MA.camHi = MA.camHi == null ? MA.ang : Math.max(MA.camHi, MA.ang);
            paint();
            const rg = document.getElementById('ma-camrange'); if (rg) rg.textContent = `This set: ${Math.round(MA.camLo)}° to ${Math.round(MA.camHi)}°`;
          }
        } catch { /* skip a frame */ }
        if (MA.cam) MA.cam.busy = false;
      }
      loop();
    });
  }
  function camStop() { if (MA.stream) MA.stream.getTracks().forEach((tr) => tr.stop()); MA.stream = null; MA.cam = null; if (MA.raf) cancelAnimationFrame(MA.raf); MA.raf = 0; }

  /* ── page ── */
  function sourcesBlock() {
    const groups = [['Elbow', ['murray95', 'murray02', 'ebben', 'pedrosa']], ['Ankle', ['magan98', 'magan00', 'finni', 'hebert']], ['Knee and hip', ['krev', 'escam', 'bryan', 'nemeth']], ['Muscle and models', ['gordon', 'lieber', 'delp']]];
    return `<div class="pr-src">${groups.map(([h, ks]) => `<div><h3>${h}</h3><ul>${ks.map((k) => `<li><a href="${pm(k)}" target="_blank" rel="noopener">${esc(SRC[k][0])}</a> <span class="fine">${esc(SRC[k][2])}</span></li>`).join('')}</ul></div>`).join('')}</div>`;
  }
  OS.register('moveanat', {
    title: 'Movement anatomy', icon: 'atlas',
    render(s) {
      const M = cur(), k = MA.move, W = who(s), B = body(W.h / 100, W.w), kg = kgOf(k), legs = legsOf(), rec = recovering(s), d = data();
      if (MA.ang == null || MA.ang < M.lo || MA.ang > M.hi) MA.ang = Math.round((M.from + M.to) / 2);
      const pts = curve(k, B, kg, legs), peak = pts.reduce((m, p) => (p[1] > m[1] ? p : m), pts[0]);
      const recent = d.log.filter((x) => x.move === k).slice(-5).reverse();
      return `${OS.ui.head('Training · anatomy', 'Movement anatomy', 'See inside a lift: the muscle, its tendon and the levers that decide how hard it works, live as the joint moves. Drag the joint, press Play, or let the camera follow your own.',
        `<div class="hstat"><span>Hardest point</span><b class="num">${peak[0]}°</b></div><div class="hstat"><span>Peak pull</span><b class="num">${peak[1].toFixed(1)}×</b></div>`)}
        <div class="seg kt-tabs pr-tabs" role="tablist" aria-label="Movement">${ORDER.map((m) => `<button role="tab" aria-selected="${k === m}" class="${k === m ? 'on' : ''}" data-act="ma-move" data-k="${m}">${MOVES[m].n}</button>`).join('')}</div>
        ${rec ? `<p class="pr-notes" style="list-style:none;padding-left:10px">You are recovering from ${esc(rec.name || 'a procedure')}. The diagrams stay open to learn from; camera tracking is paused, and Myo does not clear exercise after surgery. Check with your surgical team before loading this movement.</p>` : ''}
        <div class="ma-wrap">
          <section class="card ma-stage">
            <div id="ma-figbox">${fig(k, MA.ang, B, calc(k, MA.ang, B, kg, legs))}</div>
            <label class="ma-slider"><span class="fine">${esc(M.what)}</span><input type="range" id="ma-ang" min="${M.lo}" max="${M.hi}" step="1" value="${Math.round(MA.ang)}" aria-label="${esc(M.what)} in degrees"></label>
            <div class="pr-chips"><button type="button" id="ma-play" data-act="ma-play" aria-pressed="${MA.play}">${icon(MA.play ? 'pause' : 'play', 14)} ${MA.play ? 'Pause' : 'Play'}</button>
              <button type="button" data-act="ma-set" data-v="${M.from}">Start position</button><button type="button" data-act="ma-set" data-v="${peak[0]}">Hardest point</button><button type="button" data-act="ma-set" data-v="${M.to}">End position</button></div>
            <p class="fine">Schematic drawing. The numbers come from published lever curves and your height and weight, not from your own scan.</p>
          </section>
          <section class="card">
            <div id="ma-numbox">${nums(k, MA.ang, B, kg, legs)}</div>
            <div class="pr-opt"><span class="fine">${esc(M.loadN)}${k === 'calf' ? '' : ' (kg)'}</span><div class="pr-chips" role="group" aria-label="${esc(M.loadN)}">${M.kgs.map((v) => `<button type="button" aria-pressed="${kg === v}" data-act="ma-kg" data-v="${v}">${v ? `${v} kg` : 'None'}</button>`).join('')}</div></div>
            ${k === 'calf' ? `<div class="pr-opt"><span class="fine">Feet</span><div class="pr-chips" role="group" aria-label="Feet"><button type="button" aria-pressed="${legs === 1}" data-act="ma-legs" data-v="1">One foot</button><button type="button" aria-pressed="${legs === 2}" data-act="ma-legs" data-v="2">Two feet</button></div></div>` : ''}
            <div class="ma-who"><label class="field"><span>Height (cm)</span><input type="number" min="120" max="220" step="1" value="${Math.round(W.h)}" data-change="ma-h" inputmode="numeric"></label><label class="field"><span>Weight (kg)</span><input type="number" min="30" max="250" step="1" value="${Math.round(W.w)}" data-change="ma-w" inputmode="numeric"></label></div>
            <p class="fine">${W.fromProfile ? 'From your profile.' : 'Change these to match you; they stay on this device.'}</p>
            <div class="pr-chips" role="group" aria-label="Parts">${PARTS.map(([p, l]) => `<button type="button" aria-pressed="${MA.part === p}" data-act="ma-part" data-p="${p}">${l}</button>`).join('')}</div>
            <div class="ma-card" id="ma-card" aria-live="polite">${card(k)}</div>
          </section>
        </div>
        <section class="card"><h3 class="pr-h" style="margin-top:0">${esc(k === 'calf' ? 'Achilles' : M.muscle)} force across the movement, in body weights</h3>${chart(k, B, kg, legs, MA.ang)}
          <p class="fine br-tip" id="ma-tip" aria-live="polite">Point at or tap the curve to move the joint there.</p></section>
        <section class="card"><h3 class="pr-h" style="margin-top:0">Follow your own ${esc(M.joint.toLowerCase())}</h3>
          ${MA.cam ? `<div class="ma-camwrap"><video id="ma-video" playsinline muted hidden></video><canvas id="ma-cam" class="ma-cam" aria-label="Camera view with the tracked joint"></canvas></div>
            <p class="fine" id="ma-camstat" aria-live="polite">${esc(MA.cam.status)}</p><p class="fine" id="ma-camrange">${MA.camLo != null ? `This set: ${Math.round(MA.camLo)}° to ${Math.round(MA.camHi)}°` : ''}</p>
            <div class="pr-chips"><button type="button" data-act="ma-cam-stop">Stop the camera</button>${MA.camLo != null ? `<button type="button" data-act="ma-save">${icon('check', 14)} Save this range</button>` : ''}</div>`
          : `<p class="fine">${esc(M.camTip)} The pose model runs on this device; frames are never stored or sent.</p>
            ${MA.camErr ? `<p class="pill bad" role="alert">${esc(MA.camErr)}</p>` : ''}
            <button class="btn" data-act="ma-cam" ${rec ? 'disabled' : ''}>${icon('ar', 15)} Track with the camera</button>`}
          ${recent.length ? `<h3 class="pr-h">Saved ranges</h3><ul class="pr-log">${recent.map((e) => `<li><b>${esc(e.d)}</b> <span class="num">${e.lo}° to ${e.hi}°</span> <span class="fine">${e.kg ? `${e.kg} kg · ` : ''}peak pull ${e.peak}× body weight</span></li>`).join('')}</ul>` : ''}
        </section>
        <section class="card"><h3 class="pr-h" style="margin-top:0">What the numbers mean</h3><ul class="ma-facts">${M.facts(legs).map((f) => `<li>${f}</li>`).join('')}</ul></section>
        <div class="pr-grid">
          <section class="card"><h3 style="margin-top:0">Levers in one line</h3><p>Torque is force times lever. Muscles attach close to joints, so their levers are short: they pull many times the load, and in return a small shortening swings the hand or foot a long way, fast.</p></section>
          <section class="card"><h3 style="margin-top:0">Why the hard part moves</h3><p>Both levers change as the joint turns, and a muscle is strongest in the middle of its length.${cite(['gordon', 'lieber'])} Where the load's lever is long and the muscle's is short is where a lift sticks.</p></section>
          <section class="card"><h3 style="margin-top:0">What this model leaves out</h3><p>Other muscles sharing the work, opposing muscles, speed, momentum and your own bone sizes. Research models such as OpenSim simulate all of this.${cite(['delp'])} Myo's is a teaching model.</p></section>
        </div>
        <section class="card"><h3 class="pr-h" style="margin-top:0">Sources</h3>${sourcesBlock()}</section>`;
    },
    mount(root) {
      const off = [], sl = root.querySelector('#ma-ang'), ch = root.querySelector('#ma-chart');
      if (sl) { const on = () => { stopPlay(); MA.ang = +sl.value; paint(); }; sl.addEventListener('input', on); off.push(() => sl.removeEventListener('input', on)); }
      if (ch && MA._ch) {
        const tip = root.querySelector('#ma-tip'), C = MA._ch;
        const at = (e) => { const r = ch.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 520; return Math.round(Math.max(C.lo, Math.min(C.hi, C.lo + (x - C.X0) / (C.X1 - C.X0) * (C.hi - C.lo)))); };
        const mv = (e) => { const a = at(e), W = who(OS.state), c = calc(MA.move, a, body(W.h / 100, W.w), kgOf(MA.move), legsOf()); tip.textContent = `${a}°: ${c.bw.toFixed(1)}× body weight (${Math.round(c.F).toLocaleString()} N)`; if (e.buttons || e.pointerType === 'touch') { stopPlay(); MA.ang = a; paint(); } };
        const dn = (e) => { stopPlay(); MA.ang = at(e); paint(); };
        ch.addEventListener('pointermove', mv); ch.addEventListener('pointerdown', dn);
        off.push(() => { ch.removeEventListener('pointermove', mv); ch.removeEventListener('pointerdown', dn); });
      }
      if (MA.cam) attach();
      if (MA.play) startPlay();
      return () => {
        off.forEach((f) => f());
        if (MA.raf && !MA.cam) { cancelAnimationFrame(MA.raf); MA.raf = 0; }
        if (location.hash.slice(1).split('?')[0] !== 'moveanat') { camStop(); stopPlay(); }
      };
    }
  });

  /* ── actions ── */
  OS.act('ma-move', (el) => { if (MA.cam) camStop(); stopPlay(); MA.move = el.dataset.k; MA.ang = null; MA.camLo = MA.camHi = null; MA.part = 'muscle'; save((d) => { d.prefs.move = MA.move; }); OS.render(); });
  OS.act('ma-part', (el) => { MA.part = el.dataset.p; const c = document.getElementById('ma-card'); if (c) c.innerHTML = card(MA.move); document.querySelectorAll('[data-act="ma-part"]').forEach((b) => { if (b.tagName === 'BUTTON') b.setAttribute('aria-pressed', String(b.dataset.p === MA.part)); else b.classList.toggle('on', b.dataset.p === MA.part); }); });
  OS.act('ma-play', () => { if (MA.cam) return; if (MA.play) stopPlay(); else startPlay(); });
  OS.act('ma-set', (el) => { stopPlay(); MA.ang = +el.dataset.v; paint(); });
  OS.act('ma-kg', (el) => { const v = +el.dataset.v; save((d) => { d.prefs.kg[MA.move] = v; }); OS.render(); });
  OS.act('ma-legs', (el) => { save((d) => { d.prefs.legs = +el.dataset.v === 2 ? 2 : 1; }); OS.render(); });
  OS.change('ma-h', (el) => { const v = +el.value; save((d) => { if (v >= 120 && v <= 220) d.prefs.h = v; else delete d.prefs.h; }); OS.render(); });
  OS.change('ma-w', (el) => { const v = +el.value; save((d) => { if (v >= 30 && v <= 250) d.prefs.w = v; else delete d.prefs.w; }); OS.render(); });
  OS.act('ma-cam', () => { camStart(); });
  OS.act('ma-cam-stop', () => { camStop(); OS.render(); });
  OS.act('ma-save', () => {
    if (MA.camLo == null) return;
    const k = MA.move, W = who(OS.state), B = body(W.h / 100, W.w), kg = kgOf(k), lo = Math.round(MA.camLo), hi = Math.round(MA.camHi);
    let peak = 0; for (let a = lo; a <= hi; a++) peak = Math.max(peak, calc(k, a, B, kg, legsOf()).bw);
    save((d) => d.log.push({ d: dayKey(), move: k, lo, hi, kg, peak: +peak.toFixed(1) }));
    OS.toast(`Saved ${MOVES[k].n.toLowerCase()} range ${lo}° to ${hi}°`); MA.camLo = MA.camHi = null; OS.render();
  });

  OS.moveanat = {
    SRC, MOVES, read, write: (d) => write(d), body, calc: (k, a, h, w, kg, legs) => calc(k, a, body((h || 175) / 100, w || 75), kg || 0, legs || 1), curve,
    status() { const d = data(), n = d.log.length; return n ? [`${n} range${n === 1 ? '' : 's'} saved`, 'muted'] : ['Levers inside five lifts', 'muted']; },
    summary() {
      const d = data(); if (!d.log.length) return null;
      return { savedRanges: d.log.length, recent: d.log.slice(-5).map((e) => ({ date: e.d, movement: MOVES[e.move].n, rangeDeg: [e.lo, e.hi], loadKg: e.kg || 0, peakMuscleForceBodyWeights: e.peak })) };
    },
    get state() { return MA; }
  };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — MINDSET TRAINING: change the beliefs and habits that hold you back, with methods that have evidence ═══
   Today    · a short daily rep on one belief: how true it feels (0–100) and how sure you are of today's step, one
              exercise (test the evidence, a believable reframe, values, rehearse the steps, an if-then plan, one small
              approach step, rethink the situation, best possible self, expressive writing, effort and growth, kind
              self-talk), the smallest real step for today, then how true it feels now. Next day Myo asks whether the
              step happened: actions count more than ratings
   Plan     · a start check (Myo's own questions, not a validated test) that points the plan at where you feel stuck,
              suggested exercises per area, and an eight-week course with one focus a week
   Progress · reps, steps done, belief strength over time, start-check retakes, and an honest note on self-ratings
   Science  · what "rewiring" means, each method graded by its evidence, what does not hold up (brain-training games,
              big growth-mindset claims, testimonials and member surveys), how long habits take, what Myo won't do
   Privacy: beliefs, notes, plans and the start check stay on this device (localStorage "myo-mindset"); they are in
   "Download my data" and removed by "Delete my data". Myo AI gets numbers only (reps, steps done, average change in
   belief strength, course week), never the words or the start check. Not therapy and not a crisis service: a
   hopeless or can't-cope answer points to Mind and crisis lines at once. No promises of money, weight or
   "unstoppable" results. */
(function () {
  'use strict';
  const { esc, icon, dayKey, addDays, uid } = OS;
  const KEY = 'myo-mindset';
  let MEM = null;
  const read = () => { if (MEM) return MEM; try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { return {}; } };
  const write = (d) => { try { localStorage.setItem(KEY, JSON.stringify(d)); MEM = null; } catch { MEM = d; } };
  const id = () => (typeof uid === 'function' ? uid() : `m${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`);
  function data() {
    const d = read();
    d.beliefs = Array.isArray(d.beliefs) ? d.beliefs.filter((b) => b && b.id && typeof b.text === 'string') : [];
    d.reps = Array.isArray(d.reps) ? d.reps.filter((r) => r && typeof r.d === 'string' && EX[r.ex]) : [];
    d.checks = Array.isArray(d.checks) ? d.checks.filter((c) => c && typeof c.d === 'string' && c.a) : [];
    d.prefs = Object.assign({ weekGoal: 5 }, d.prefs || {});
    return d;
  }
  const save = (fn) => { const d = data(); fn(d); d.reps = d.reps.slice(-600); d.checks = d.checks.slice(-24); write(d); };

  /* ── sources: [title, PMID or URL, short label] ── */
  const SRC = {
    hofm: ['The efficacy of cognitive behavioral therapy: a review of meta-analyses', 23459093, 'Hofmann 2012'],
    carp: ['Cognitive behavioral therapy for anxiety and related disorders: a meta-analysis of randomized placebo-controlled trials', 29451967, 'Carpenter 2018'],
    wood: ['Positive self-statements: power for some, peril for others', 19493324, 'Wood 2009'],
    cohen: ['The psychology of change: self-affirmation and social psychological intervention', 24405362, 'Cohen 2014'],
    epton: ['The impact of self-affirmation on health-behavior change: a meta-analysis', 25133846, 'Epton 2015'],
    taylor: ['Harnessing the imagination: mental simulation, self-regulation, and coping', 9572006, 'Taylor 1998'],
    wang: ['A meta-analysis of the effects of mental contrasting with implementation intentions on goal attainment', 34054628, 'Wang 2021'],
    webb: ['Dealing with feeling: a meta-analysis of the effectiveness of strategies derived from the process model of emotion regulation', 22582737, 'Webb 2012'],
    carrillo: ['Effects of the Best Possible Self intervention: a systematic review and meta-analysis', 31545815, 'Carrillo 2019'],
    fratt: ['Experimental disclosure and its moderators: a meta-analysis', 17073523, 'Frattaroli 2006'],
    kirby: ['A meta-analysis of compassion-based interventions: current state of knowledge and future directions', 29029675, 'Kirby 2017'],
    sisk: ['To what extent and under which circumstances are growth mind-sets important to academic achievement? Two meta-analyses', 29505339, 'Sisk 2018'],
    yeager: ['A national experiment reveals where a growth mindset improves achievement', 31391586, 'Yeager 2019'],
    burn: ['A systematic review and meta-analysis of growth mindset interventions: for whom, how, and why might such interventions work?', 36227318, 'Burnette 2023'],
    simons: ['Do "brain-training" programs work?', 27697851, 'Simons 2016'],
    sala: ['Does far transfer exist? Negative evidence from chess, music, and working memory training', 29276344, 'Sala 2017'],
    gobet: ['Cognitive training: a field in search of a phenomenon', 35939827, 'Gobet 2023'],
    drag: ['Neuroplasticity: changes in grey matter induced by training', 14737157, 'Draganski 2004'],
    bandura: ['Self-efficacy: toward a unifying theory of behavioral change', 847061, 'Bandura 1977'],
    steel: ['The nature of procrastination: a meta-analytic and theoretical review of quintessential self-regulatory failure', 17201571, 'Steel 2007'],
    lally: ['How are habits formed: modelling habit formation in the real world (Eur J Soc Psychol)', 'https://doi.org/10.1002/ejsp.674', 'Lally 2010']
  };
  const href = (k) => (typeof SRC[k][1] === 'string' ? SRC[k][1] : `https://pubmed.ncbi.nlm.nih.gov/${SRC[k][1]}/`);
  const cite = (keys) => ` <span class="pr-cite">(${keys.map((k) => `<a href="${href(k)}" target="_blank" rel="noopener">${esc(SRC[k][2])}</a>`).join('; ')})</span>`;

  /* ── areas and the start check (Myo's own wording, not a validated scale) ── */
  const AREAS = {
    confidence: ['Self-doubt', 'Self-doubt stops me from going for things I want.', ['test', 'reframe', 'approach']],
    delay: ['Putting things off', 'I put off important things until the last minute.', ['ifthen', 'rehearse', 'test']],
    stress: ['Stress and overwhelm', 'Stress takes over my day.', ['reappraise', 'compassion', 'write']],
    fear: ['Avoiding what scares me', 'I avoid things that make me anxious, even when they matter to me.', ['approach', 'test', 'rehearse']],
    habits: ['Habits that don\'t stick', 'New habits fall apart within a couple of weeks.', ['ifthen', 'rehearse', 'values']],
    selftalk: ['Harsh self-talk', 'I talk to myself more harshly than I would to a friend.', ['compassion', 'reframe', 'test']],
    health: ['Health habits', 'I know what would help my health but don\'t do it.', ['ifthen', 'values', 'rehearse']],
    work: ['Work and money worries', 'Worry about work or money crowds out other things.', ['reappraise', 'write', 'ifthen']]
  };
  const DISTRESS = 'Lately I\'ve felt hopeless or that I can\'t cope.';
  const SCALE = ['Not at all', 'A little', 'Somewhat', 'Quite a lot', 'Very much'];

  /* ── the exercises. f: fields [key, label, kind]; t: timer seconds ── */
  const EX = {
    test: { n: 'Test the evidence', min: 6, g: 'Strong as part of CBT', what: 'Write the thought, then the evidence for it and against it, as a fair judge would, and a fairer way to see it.', why: 'Weighing the evidence for a thought is the core of cognitive behavioural therapy, which has strong trial support for anxiety and depression.', src: ['hofm', 'carp'],
      f: [['for', 'Evidence that it is true', 'area'], ['against', 'Evidence that it is not the whole truth', 'area'], ['fair', 'A fairer way to see it', 'text']] },
    reframe: { n: 'A believable reframe', min: 4, g: 'Moderate', what: 'Swap the belief for a statement that is specific and that you can actually believe, not a slogan.', why: 'Big positive statements can backfire for people with low self-esteem, because they clash with what they believe; believable, specific ones avoid that.', src: ['wood'],
      f: [['alt', 'Your new statement, in words you believe', 'text']] },
    values: { n: 'Values check', min: 5, g: 'Small, varies between studies', what: 'Pick a value that matters to you and write a few sentences about a time you acted on it.', why: 'Reflecting on values can make people more open to change and less defensive, with small effects that vary between studies.', src: ['cohen', 'epton'],
      f: [['value', 'The value', 'value'], ['story', 'A time you acted on it', 'area']] },
    rehearse: { n: 'Rehearse the steps', min: 3, g: 'Moderate', what: 'Close your eyes for a minute and picture doing the steps: where you are, what you do first, what gets in the way and how you handle it. Picture the process, not the trophy.', why: 'Imagining the steps helped people plan and act more than imagining the result, which can sap the drive to act.', src: ['taylor'],
      f: [['where', 'Where and when', 'text'], ['first', 'The first thing you will do', 'text']], t: 60 },
    ifthen: { n: 'If-then plan', min: 3, g: 'Moderate to strong', what: 'Name the wish and the main inner obstacle, then decide in advance: "If [situation], then I will [action]."', why: 'Mental contrasting with if-then plans improved goal attainment across many trials.', src: ['wang'],
      f: [['obstacle', 'The obstacle inside you', 'text'], ['if', 'If…', 'text'], ['then', '…then I will', 'text']] },
    approach: { n: 'One small approach step', min: 5, g: 'Strong as part of CBT', what: 'Choose the smallest version of something you avoid that still matters, do it today, and stay with it until the fear starts to fall.', why: 'Gradual, repeated approach is how exposure-based treatment reduces fear, one of the best-supported methods in psychology.', src: ['carp'],
      f: [['fear', 'How scary does it feel now? 0–10', 'n10']] },
    reappraise: { n: 'Rethink the situation', min: 4, g: 'Moderate', what: 'Write what happened, then another way to see it: what else could it mean, what would you tell a friend, how will it look in a year?', why: 'Changing how a situation is appraised helps feelings more than pushing them down.', src: ['webb'],
      f: [['what', 'What happened', 'text'], ['angle', 'Another way to see it', 'area']] },
    compassion: { n: 'Kind self-talk', min: 4, g: 'Moderate', what: 'Write what you would say to a good friend in the same spot: that it is hard, that others struggle with it too, and what would help right now.', why: 'Compassion-based programmes improved well-being and reduced distress across trials, though many were small.', src: ['kirby'],
      f: [['kind', 'What you would say to a friend', 'area']] },
    bestself: { n: 'Best possible self', min: 10, g: 'Small to moderate', what: 'Write for 10 minutes about a future in which things have gone as well as they realistically could, then note one step toward it.', why: 'Raised optimism and positive mood in a meta-analysis of trials.', src: ['carrillo'],
      f: [['future', 'Your best realistic future', 'area']], t: 600 },
    write: { n: 'Expressive writing', min: 15, g: 'Small', what: 'Write freely for 15 minutes about a worry or a hard event, for yourself only. Don\'t edit.', why: 'Small benefits on average across many studies.', src: ['fratt'],
      f: [['free', 'Write here (stays on this device)', 'area']], t: 900, noStep: true },
    growth: { n: 'Effort and growth', min: 5, g: 'Small, for some people', what: 'Read how abilities grow with practice and strategy, then write about one ability of yours that grew and what made it grow.', why: 'Growth-mindset programmes have small effects on average, larger for people facing setbacks.', src: ['sisk', 'yeager', 'burn'],
      f: [['grew', 'An ability that grew, and what grew it', 'area']] }
  };
  const VALUES = ['Family', 'Health', 'Honesty', 'Learning', 'Courage', 'Kindness', 'Craft', 'Freedom', 'Faith', 'Friendship', 'Fairness', 'Creativity'];
  const COURSE = [
    ['Name it', 'Write down one to three beliefs that hold you back and rate how true each feels.', 'test'],
    ['Test the evidence', 'Weigh each belief like a fair judge.', 'test'],
    ['Believable reframes', 'Swap slogans for statements you can believe.', 'reframe'],
    ['Values', 'Tie the change to what matters to you.', 'values'],
    ['Rehearse the steps', 'Picture the process, not the trophy.', 'rehearse'],
    ['If-then plans', 'Decide in advance what you will do when the obstacle shows up.', 'ifthen'],
    ['Face one avoided thing', 'Small, repeated approach steps.', 'approach'],
    ['Keep it going', 'Look at what worked, keep two exercises and a weekly goal.', null]
  ];
  // wording check for reframes: hype and absolutes tend to backfire
  const HYPE = /\b(always|never|perfect(ly)?|unstoppable|limitless|billion(aire)?|millionaire|rich|everyone|nothing can|100%|best in the world|fearless|no matter what)\b/i;

  const MS = { tab: 'today', ex: null, bid: null, before: 60, eff: 60, after: null, fields: {}, timer: null, newBelief: false, check: null };
  const TABS = [['today', 'Today'], ['plan', 'Plan'], ['progress', 'Progress'], ['science', 'The science']];

  /* ── helpers ── */
  const since = (n) => dayKey(addDays(new Date(), -n + 1));
  const courseWeek = (d) => { if (!d.prefs.course) return null; const w = Math.floor((new Date(`${dayKey()}T12:00:00`) - new Date(`${d.prefs.course}T12:00:00`)) / (7 * 864e5)) + 1; return w >= 1 && w <= 8 ? w : w > 8 ? 9 : null; };
  const lastCheck = (d) => d.checks[d.checks.length - 1] || null;
  function topAreas(c) { if (!c) return []; return Object.keys(AREAS).filter((k) => Number.isFinite(c.a[k])).sort((a, b) => c.a[b] - c.a[a]).filter((k) => c.a[k] >= 3).slice(0, 3); }
  function suggest(d) {
    const w = courseWeek(d); if (w && w <= 7) return COURSE[w - 1][2];
    const top = topAreas(lastCheck(d)), recent = d.reps.slice(-3).map((r) => r.ex);
    const pool = top.length ? top.flatMap((k) => AREAS[k][2]) : ['test', 'ifthen', 'reframe', 'rehearse'];
    return pool.find((e) => !recent.includes(e)) || pool[0];
  }
  const pending = (d) => d.reps.filter((r) => r.step && r.done == null && r.d < dayKey()).slice(-5);
  function stats(d) {
    const wk = d.reps.filter((r) => r.d >= since(7)), withStep = d.reps.filter((r) => r.step && r.done != null);
    const done = withStep.filter((r) => r.done === 'yes').length, part = withStep.filter((r) => r.done === 'part').length;
    const ch = d.reps.filter((r) => Number.isFinite(r.before) && Number.isFinite(r.after)).map((r) => r.before - r.after);
    let streak = 0; for (let i = 0; i < 400; i++) { const k = dayKey(addDays(new Date(), -i)); if (d.reps.some((r) => r.d === k)) streak++; else if (i) break; }
    return { week: wk.length, total: d.reps.length, steps: withStep.length, done, part, donePct: withStep.length ? Math.round((done + part * 0.5) / withStep.length * 100) : null, avgDrop: ch.length ? ch.reduce((a, b) => a + b, 0) / ch.length : null, streak };
  }
  function beliefTrend(d, b) {
    const rs = d.reps.filter((r) => r.bid === b.id && Number.isFinite(r.before)), first = rs[0], last = rs[rs.length - 1];
    if (!first) return null;
    return { first: first.before, now: Number.isFinite(last.after) ? last.after : last.before, n: rs.length, pts: rs.map((r) => [r.d, Number.isFinite(r.after) ? r.after : r.before]) };
  }
  const crisisBar = () => `<div class="mind-crisis" role="note"><b>In crisis or thinking about suicide?</b> Call or text <a href="tel:988">988</a> (US Suicide &amp; Crisis Lifeline), or call your local emergency number. Outside the US, find a helpline at <a href="https://findahelpline.com" target="_blank" rel="noopener">findahelpline.com</a>.</div>`;

  /* ── today ── */
  function slider(key, label, val, max = 100) {
    return `<label class="ms-range"><span>${esc(label)} <b class="num" id="ms-${key}-v">${val == null ? '–' : val}</b></span><input type="range" min="0" max="${max}" step="${max === 10 ? 1 : 5}" value="${val == null ? Math.round(max / 2) : val}" data-ms="${key}" aria-label="${esc(label)}"></label>`;
  }
  function field([k, label, kind]) {
    const v = MS.fields[k] || '';
    if (kind === 'area') return `<label class="field"><span>${esc(label)}</span><textarea rows="3" data-msf="${k}" maxlength="2000">${esc(v)}</textarea></label>`;
    if (kind === 'value') return `<div class="pr-opt"><span class="fine">${esc(label)}</span><div class="pr-chips" role="group" aria-label="${esc(label)}">${VALUES.map((x) => `<button type="button" aria-pressed="${v === x}" data-act="ms-val" data-v="${x}">${x}</button>`).join('')}</div></div>`;
    if (kind === 'n10') return slider(`f-${k}`, label, Number.isFinite(+v) && v !== '' ? +v : null, 10);
    return `<label class="field"><span>${esc(label)}</span><input type="text" data-msf="${k}" maxlength="240" value="${esc(v)}"></label>`;
  }
  function todayTab(s) {
    const d = data(), st = stats(d), pend = pending(d), beliefs = d.beliefs.filter((b) => !b.archived), w = courseWeek(d);
    if (!MS.ex) MS.ex = suggest(d);
    if (!MS.bid || !beliefs.some((b) => b.id === MS.bid)) MS.bid = beliefs.length ? beliefs[beliefs.length - 1].id : null;
    const E = EX[MS.ex], b = beliefs.find((x) => x.id === MS.bid), doneToday = d.reps.filter((r) => r.d === dayKey()).length;
    const lc = lastCheck(d), distress = lc && lc.distress >= 4 && lc.d >= since(14);
    return `${distress ? `<section class="card ms-support"><h3 style="margin-top:0">You said you have been feeling hopeless or unable to cope</h3><p>That deserves real support, not just exercises. The Mind page has check-ins and ways to find help, and a doctor or therapist can help a lot.</p>${crisisBar()}<button class="btn ghost" data-act="ms-go" data-to="mind">${icon('mind', 14)} Open Mind</button></section>` : ''}
      ${pend.length ? `<section class="card"><h3 class="pr-h" style="margin-top:0">Did your step happen?</h3><ul class="ms-pend">${pend.map((r) => `<li><span><b>${esc(r.d)}</b> ${esc(r.step)}</span><span class="pr-chips"><button type="button" data-act="ms-done" data-id="${r.id}" data-v="yes">Yes</button><button type="button" data-act="ms-done" data-id="${r.id}" data-v="part">Partly</button><button type="button" data-act="ms-done" data-id="${r.id}" data-v="no">Not yet</button></span></li>`).join('')}</ul><p class="fine">What you do changes beliefs more than what you rate. Confidence grows mostly from doing.${cite(['bandura'])}</p></section>` : ''}
      <section class="card">
        <h3 class="pr-h" style="margin-top:0">${doneToday ? `Another rep today (${doneToday} done)` : 'Today\'s rep'} <span class="muted" style="font-weight:400">${w && w <= 8 ? `· course week ${w}: ${esc(COURSE[w - 1][0])}` : ''}</span></h3>
        ${!beliefs.length || MS.newBelief ? `<div class="ms-new"><p class="fine">Start with one thought that holds you back, in your own words: "I'm not someone who…", "If I try I'll…", "I always…".</p>
            <label class="field"><span>Area</span><select id="ms-area">${Object.entries(AREAS).map(([k, a]) => `<option value="${k}"${topAreas(lc)[0] === k ? ' selected' : ''}>${esc(a[0])}</option>`).join('')}</select></label>
            <label class="field"><span>The thought</span><input type="text" id="ms-belief" maxlength="240" placeholder="I'm just not a disciplined person"></label>
            <div class="pr-chips"><button type="button" data-act="ms-add">${icon('plus', 14)} Add it</button>${beliefs.length ? '<button type="button" data-act="ms-new-x">Cancel</button>' : ''}</div></div>`
          : `<div class="ms-row"><label class="field"><span>Working on</span><select data-change="ms-bid">${beliefs.map((x) => `<option value="${x.id}"${x.id === MS.bid ? ' selected' : ''}>${esc(x.text)}</option>`).join('')}</select></label><button type="button" class="btn ghost sm" data-act="ms-new">${icon('plus', 13)} New thought</button></div>
          ${b && b.alt ? `<p class="fine">Your reframe: "${esc(b.alt)}"</p>` : ''}
          <div class="pr-opt"><span class="fine">Exercise${MS.ex === suggest(d) ? ' (suggested)' : ''}</span><div class="pr-chips" role="group" aria-label="Exercise">${Object.entries(EX).map(([k, x]) => `<button type="button" aria-pressed="${MS.ex === k}" data-act="ms-ex" data-k="${k}">${esc(x.n)}</button>`).join('')}</div></div>
          <div class="ms-ex"><h3 style="margin:0 0 4px">${esc(E.n)} <span class="pill muted">${E.min} min</span></h3><p style="margin:0 0 4px">${esc(E.what)}</p><p class="fine" style="margin:0 0 10px">${esc(E.why)}${cite(E.src)} Evidence: ${esc(E.g)}.</p></div>
          <form data-submit="ms-save" class="ms-form">
            ${slider('before', 'How true does the thought feel right now? (0–100)', MS.before)}
            ${E.f.map(field).join('')}
            ${MS.ex === 'reframe' ? `<p class="fine" id="ms-hype" aria-live="polite">${HYPE.test(MS.fields.alt || '') ? 'Words like "always", "never" or "unstoppable" tend to backfire. Try "I\'m learning to…" or "I can… when I…".' : 'Specific and believable beats big and shiny.'}</p>` : ''}
            ${E.t ? `<div class="ms-timer"><button type="button" class="btn ghost" data-act="ms-timer" data-t="${E.t}">${icon(MS.timer ? 'pause' : 'play', 14)} <span id="ms-timer-l">${MS.timer ? 'Stop' : `Start ${E.t >= 120 ? `${E.t / 60} minutes` : `${E.t} seconds`}`}</span></button> <b class="num" id="ms-clock">${MS.timer ? '' : ''}</b></div>` : ''}
            ${E.noStep ? '' : `<label class="field"><span>The smallest real step you will take today</span><input type="text" data-msf="step" maxlength="200" value="${esc(MS.fields.step || '')}" placeholder="Send the one email I've been avoiding"></label>
            ${slider('eff', 'How sure are you that you will do it? (0–100)', MS.eff)}`}
            ${slider('after', 'How true does the thought feel now? (0–100)', MS.after)}
            <div class="pr-chips"><button class="btn" type="submit">${icon('check', 14)} Save this rep</button></div>
          </form>`}
      </section>
      <p class="fine">Not therapy. If a belief is tied to trauma, depression or anxiety that is hard to live with, a therapist trained in CBT is the best-supported route.${cite(['hofm'])}</p>`;
  }

  /* ── plan ── */
  function planTab() {
    const d = data(), lc = lastCheck(d), top = topAreas(lc), w = courseWeek(d), C = MS.check;
    return `<section class="card"><h3 class="pr-h" style="margin-top:0">Start check</h3>
        <p class="fine">Nine of Myo's own questions, not a validated test. They point the plan at where you feel stuck. Retake it each month to compare. Answers stay on this device.</p>
        ${C ? `<form data-submit="ms-check" class="ms-check">${Object.entries(AREAS).map(([k, a]) => `<fieldset class="pr-rate"><legend>${esc(a[1])}</legend><div class="pr-chips">${SCALE.map((l, i) => `<button type="button" aria-pressed="${C[k] === i + 1}" data-act="ms-ans" data-k="${k}" data-v="${i + 1}">${l}</button>`).join('')}</div></fieldset>`).join('')}
            <fieldset class="pr-rate"><legend>${esc(DISTRESS)}</legend><div class="pr-chips">${SCALE.map((l, i) => `<button type="button" aria-pressed="${C.distress === i + 1}" data-act="ms-ans" data-k="distress" data-v="${i + 1}">${l}</button>`).join('')}</div></fieldset>
            <div class="pr-chips"><button class="btn" type="submit">Save my answers</button><button type="button" data-act="ms-check-x">Cancel</button></div></form>`
          : `${lc ? `<p>Last taken ${esc(lc.d)}. ${top.length ? `Where you feel most stuck: <b>${top.map((k) => esc(AREAS[k][0].toLowerCase())).join(', ')}</b>.` : 'No area stood out.'}</p>` : ''}<button class="btn${lc ? ' ghost' : ''}" data-act="ms-check-go">${lc ? 'Retake the start check' : 'Take the start check'}</button>`}
      </section>
      ${top.length ? `<div class="pr-grid">${top.map((k) => `<section class="card"><h3 style="margin-top:0">${esc(AREAS[k][0])}</h3><ul class="ms-sug">${AREAS[k][2].map((e) => `<li><button type="button" class="ms-link" data-act="ms-try" data-k="${e}">${esc(EX[e].n)}</button> <span class="fine">${EX[e].min} min · ${esc(EX[e].g)}</span></li>`).join('')}</ul>${k === 'habits' ? `<p class="fine">New habits took a median of about 66 days to feel automatic in one study, from 18 to 254.${cite(['lally'])}</p>` : k === 'delay' ? `<p class="fine">Putting things off is tied most to impulsiveness and to how unpleasant the task feels, so make the first step tiny and specific.${cite(['steel'])}</p>` : k === 'stress' ? '<p class="fine">Breathing and meditation help here too: see Mind-body practice.</p>' : ''}</section>`).join('')}</div>` : ''}
      <section class="card"><h3 class="pr-h" style="margin-top:0">Eight-week course</h3>
        <p class="fine">One focus a week, a rep most days. ${w ? (w > 8 ? 'Finished. Keep the two exercises that worked best.' : `You're in week ${w}.`) : 'Start it whenever you like.'}</p>
        <ol class="pr-weeks">${COURSE.map(([t, x, e], i) => `<li class="${w === i + 1 ? 'on' : ''}"><span class="num">Week ${i + 1}</span><span><b>${esc(t)}</b> ${esc(x)}${e ? ` <span class="fine">· ${esc(EX[e].n)}</span>` : ''}</span></li>`).join('')}</ol>
        <div class="pr-chips">${d.prefs.course ? '<button type="button" data-act="ms-course" data-v="0">Stop the course</button>' : '<button type="button" data-act="ms-course" data-v="1">Start the course today</button>'}
          <span class="fine" style="align-self:center">Weekly goal</span>${[3, 5, 7].map((n) => `<button type="button" aria-pressed="${d.prefs.weekGoal === n}" data-act="ms-goal" data-v="${n}">${n} reps</button>`).join('')}</div>
      </section>`;
  }

  /* ── progress ── */
  function spark(pts) {
    if (pts.length < 2) return '';
    const W = 160, H = 36, xs = (i) => 4 + i / (pts.length - 1) * (W - 8), ys = (v) => H - 4 - v / 100 * (H - 8);
    return `<svg class="ms-spark" viewBox="0 0 ${W} ${H}" role="img" aria-label="How true it felt, from ${pts[0][1]} to ${pts[pts.length - 1][1]} out of 100"><path class="br-line" d="${pts.map((p, i) => `${i ? 'L' : 'M'}${xs(i).toFixed(1)} ${ys(p[1]).toFixed(1)}`).join('')}"/><circle class="br-peak" cx="${xs(pts.length - 1).toFixed(1)}" cy="${ys(pts[pts.length - 1][1]).toFixed(1)}" r="3"/></svg>`;
  }
  function progressTab() {
    const d = data(), st = stats(d), first = d.checks[0], last = lastCheck(d);
    const days = Array.from({ length: 14 }, (_, i) => { const k = dayKey(addDays(new Date(), i - 13)); return [k, d.reps.filter((r) => r.d === k).length]; }), mx = Math.max(1, ...days.map((x) => x[1]));
    return `<div class="br-tiles">
        <div class="hstat"><span>All reps</span><b class="num">${st.total}</b></div><div class="hstat"><span>Thoughts worked on</span><b class="num">${d.beliefs.length}</b></div><div class="hstat"><span>Change per rep</span><b class="num">${st.avgDrop == null ? '–' : `${st.avgDrop >= 0 ? '−' : '+'}${Math.abs(st.avgDrop).toFixed(0)} pts`}</b></div></div>
      <section class="card"><h3 class="pr-h" style="margin-top:0">Reps, last 14 days</h3>
        <div class="pr-days" role="img" aria-label="Reps per day for the last 14 days">${days.map(([k, n]) => `<div class="pr-day" title="${k}: ${n} rep${n === 1 ? '' : 's'}"><div class="pr-day-bar"><i style="height:${Math.round(n / mx * 100)}%"></i></div><span class="fine">${k.slice(8)}</span></div>`).join('')}</div></section>
      <section class="card"><h3 class="pr-h" style="margin-top:0">How true each thought feels</h3>
        ${d.beliefs.length ? `<ul class="ms-beliefs">${d.beliefs.map((b) => { const t = beliefTrend(d, b); return `<li${b.archived ? ' class="muted"' : ''}><div><b>${esc(b.text)}</b> <span class="fine">${esc((AREAS[b.area] || ['Other'])[0])}${b.archived ? ' · put aside' : ''}</span>${b.alt ? `<br><span class="fine">Reframe: "${esc(b.alt)}"</span>` : ''}</div><div class="ms-trend">${t ? `${spark(t.pts)}<span class="num">${t.first} → ${t.now}</span><span class="fine">${t.n} rep${t.n === 1 ? '' : 's'}</span>` : '<span class="fine">No reps yet</span>'}</div><button type="button" class="btn ghost sm" data-act="ms-arch" data-id="${b.id}">${b.archived ? 'Bring back' : 'Put aside'}</button></li>`; }).join('')}</ul>` : '<p class="fine">No thoughts named yet. Start on the Today tab.</p>'}
      </section>
      ${first && last && first !== last ? `<section class="card"><h3 class="pr-h" style="margin-top:0">Start check: ${esc(first.d)} against ${esc(last.d)}</h3><table class="br-tab"><thead><tr><th scope="col">Area</th><th scope="col">Then</th><th scope="col">Now</th></tr></thead><tbody>${Object.entries(AREAS).map(([k, a]) => `<tr><th scope="row">${esc(a[0])}</th><td>${first.a[k] ? esc(SCALE[first.a[k] - 1]) : '–'}</td><td>${last.a[k] ? esc(SCALE[last.a[k] - 1]) : '–'}</td></tr>`).join('')}</tbody></table></section>` : ''}
      <section class="card"><h3 class="pr-h" style="margin-top:0">Is it working for you?</h3>
        ${st.total < 6 ? '<p>Give it at least six reps over two weeks before judging.</p>' : `<p>${st.avgDrop != null && st.avgDrop >= 5 ? `Within a rep, the thought feels about ${st.avgDrop.toFixed(0)} points less true on average.` : 'Ratings are not moving much within a rep yet.'} ${st.donePct != null ? `You did ${st.donePct >= 60 ? 'most' : st.donePct >= 30 ? 'some' : 'few'} of the steps you planned.` : ''}</p>`}
        <p class="fine">Self-ratings drift down when people expect them to, so the stronger sign is what you actually did: steps taken, things no longer avoided. The "Does it work?" check in Insights can test mindset training against mood and stress.</p>
        ${d.reps.length || d.beliefs.length ? '<button type="button" class="btn ghost danger sm" data-act="ms-clear">Clear mindset data on this device</button>' : ''}</section>`;
  }

  /* ── the science ── */
  function scienceTab() {
    const grade = Object.entries(EX).map(([, x]) => [x.n, x.g, x.src]);
    const groups = [['Methods', ['hofm', 'carp', 'wood', 'cohen', 'epton', 'taylor', 'wang', 'webb', 'kirby', 'carrillo', 'fratt']], ['Mindset and training claims', ['sisk', 'yeager', 'burn', 'simons', 'sala', 'gobet']], ['Change and habits', ['drag', 'bandura', 'steel', 'lally']]];
    return `<div class="pr-grid">
      <section class="card"><h3 style="margin-top:0">What "rewiring" really means</h3><p>Brains do change with practice: in one study, three months of juggling changed grey matter in areas that track motion.${cite(['drag'])} Beliefs and habits change the same way, through what you repeatedly think and do. There is no shortcut that skips the repetitions.</p></section>
      <section class="card"><h3 style="margin-top:0">Confidence comes from doing</h3><p>The strongest source of belief in yourself is having done the thing, in small steps. Watching others, encouragement and calming your body help less.${cite(['bandura'])} That is why every rep ends in a real step.</p></section>
      <section class="card"><h3 style="margin-top:0">Brain-training games</h3><p>Games get you better at the games. Large reviews found little evidence that this spreads to everyday memory, focus or intelligence.${cite(['simons', 'sala', 'gobet'])}</p></section>
      <section class="card"><h3 style="margin-top:0">Growth mindset</h3><p>Teaching that abilities can grow helps a little on average, mostly for people facing setbacks, and much less than early claims.${cite(['sisk', 'yeager', 'burn'])}</p></section>
      <section class="card"><h3 style="margin-top:0">Testimonials and member surveys</h3><p>Stories of big wins, and surveys where nearly everyone says they feel more confident within a week, are not evidence. There is no comparison group, people who quit don't answer, and expecting to improve changes how people rate themselves. Trials with a control group are what count.</p></section>
      <section class="card"><h3 style="margin-top:0">Habits take time</h3><p>In one real-world study, a new daily habit took a median of about 66 days to feel automatic, from 18 to 254. Missing a day now and then did not undo progress.${cite(['lally'])}</p></section>
    </div>
    <section class="card"><h3 class="pr-h" style="margin-top:0">Every method in Myo, graded</h3><table class="br-tab"><thead><tr><th scope="col">Method</th><th scope="col">Evidence</th><th scope="col">Sources</th></tr></thead><tbody>${grade.map(([n, g, s]) => `<tr><th scope="row">${esc(n)}</th><td>${esc(g)}</td><td>${cite(s)}</td></tr>`).join('')}</tbody></table>
      <p class="fine">"Strong as part of CBT" means the method is a core part of a therapy with strong trial support; a self-guided version in an app is likely to help less.</p></section>
    <section class="card"><h3 class="pr-h" style="margin-top:0">What Myo won't do</h3><ul class="pr-wont"><li>Promise money, a promotion, weight loss or "unstoppable" results.</li><li>Claim to remove subconscious blocks or reprogram your brain.</li><li>Replace therapy, or act as a crisis service.</li><li>Send your beliefs, notes or answers to Myo AI or anyone else.</li></ul></section>
    <section class="card"><h3 class="pr-h" style="margin-top:0">Sources</h3><div class="pr-src">${groups.map(([h, ks]) => `<div><h3>${h}</h3><ul>${ks.map((k) => `<li><a href="${href(k)}" target="_blank" rel="noopener">${esc(SRC[k][0])}</a> <span class="fine">${esc(SRC[k][2])}</span></li>`).join('')}</ul></div>`).join('')}</div></section>`;
  }

  /* ── page ── */
  OS.register('mindset', {
    title: 'Mindset training', icon: 'target',
    render(s) {
      const d = data(), st = stats(d), body = { today: todayTab, plan: planTab, progress: progressTab, science: scienceTab }[MS.tab](s);
      return `${OS.ui.head('Mind · mindset', 'Mindset training', 'Change the beliefs and habits that hold you back, a few minutes a day, with methods that have evidence behind them and real steps you take.',
        `<div class="hstat"><span>Reps this week</span><b class="num">${st.week} / ${d.prefs.weekGoal}</b></div><div class="hstat"><span>Steps done</span><b class="num">${st.donePct == null ? '–' : `${st.donePct}%`}</b></div><div class="hstat"><span>Days in a row</span><b class="num">${st.streak}</b></div>`)}
        <div class="seg kt-tabs pr-tabs" role="tablist" aria-label="Mindset training">${TABS.map(([k, l]) => `<button role="tab" aria-selected="${MS.tab === k}" class="${MS.tab === k ? 'on' : ''}" data-act="ms-tab" data-t="${k}">${l}</button>`).join('')}</div>
        ${body}`;
    },
    mount(root) {
      const onInput = (e) => {
        const t = e.target;
        if (t.dataset.ms) {
          const v = +t.value, k = t.dataset.ms;
          if (k.startsWith('f-')) MS.fields[k.slice(2)] = v; else MS[k] = v;
          const out = root.querySelector(`#ms-${k}-v`); if (out) out.textContent = v;
        } else if (t.dataset.msf) {
          MS.fields[t.dataset.msf] = t.value;
          if (t.dataset.msf === 'alt') { const h = root.querySelector('#ms-hype'); if (h) h.textContent = HYPE.test(t.value) ? 'Words like "always", "never" or "unstoppable" tend to backfire. Try "I\'m learning to…" or "I can… when I…".' : 'Specific and believable beats big and shiny.'; }
        }
      };
      root.addEventListener('input', onInput);
      if (MS.timer) tickTimer();
      return () => { root.removeEventListener('input', onInput); if (location.hash.slice(1).split('?')[0] !== 'mindset') stopTimer(); };
    }
  });

  /* ── timer for rehearse and writing ── */
  function tickTimer() {
    const el = document.getElementById('ms-clock'); if (!MS.timer) return;
    const left = Math.max(0, MS.timer.end - Date.now());
    if (el) el.textContent = `${Math.floor(left / 60000)}:${String(Math.ceil((left % 60000) / 1000) % 60).padStart(2, '0')}`;
    if (left <= 0) { stopTimer(); if (el) el.textContent = 'Done'; try { navigator.vibrate && navigator.vibrate(200); } catch { /* none */ } OS.toast('Time is up'); return; }
    MS.timer.h = setTimeout(tickTimer, 250);
  }
  function stopTimer() { if (MS.timer && MS.timer.h) clearTimeout(MS.timer.h); MS.timer = null; const l = document.getElementById('ms-timer-l'); if (l) l.textContent = 'Start again'; }

  /* ── actions ── */
  OS.act('ms-tab', (el) => { MS.tab = el.dataset.t; OS.render(); window.scrollTo({ top: 0 }); });
  OS.act('ms-go', (el) => OS.go(el.dataset.to));
  OS.act('ms-ex', (el) => { MS.ex = el.dataset.k; MS.fields = { step: MS.fields.step || '' }; stopTimer(); OS.render(); });
  OS.act('ms-try', (el) => { MS.ex = el.dataset.k; MS.tab = 'today'; MS.fields = {}; OS.render(); window.scrollTo({ top: 0 }); });
  OS.act('ms-val', (el) => { MS.fields.value = el.dataset.v; document.querySelectorAll('[data-act="ms-val"]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === MS.fields.value))); });
  OS.act('ms-new', () => { MS.newBelief = true; OS.render(); });
  OS.act('ms-new-x', () => { MS.newBelief = false; OS.render(); });
  OS.act('ms-add', () => {
    const t = ((document.getElementById('ms-belief') || {}).value || '').trim(), area = (document.getElementById('ms-area') || {}).value || 'confidence';
    if (t.length < 3) { OS.toast('Write the thought in a few words first.'); return; }
    const b = { id: id(), area: AREAS[area] ? area : 'confidence', text: t.slice(0, 240), created: dayKey() };
    save((d) => d.beliefs.push(b)); MS.bid = b.id; MS.newBelief = false; OS.render();
  });
  OS.change('ms-bid', (el) => { MS.bid = el.value; OS.render(); });
  OS.act('ms-timer', (el) => { if (MS.timer) { stopTimer(); OS.render(); return; } MS.timer = { end: Date.now() + (+el.dataset.t || 60) * 1000 }; const l = document.getElementById('ms-timer-l'); if (l) l.textContent = 'Stop'; tickTimer(); });
  OS.act('ms-save', () => {
    const E = EX[MS.ex], d = data(); if (!E || !MS.bid || !d.beliefs.some((b) => b.id === MS.bid)) { OS.toast('Name the thought you are working on first.'); return; }
    const f = {}; E.f.forEach(([k]) => { if (MS.fields[k] !== undefined && MS.fields[k] !== '') f[k] = typeof MS.fields[k] === 'string' ? MS.fields[k].slice(0, 2000) : MS.fields[k]; });
    const step = E.noStep ? '' : String(MS.fields.step || '').trim().slice(0, 200);
    if (!Object.keys(f).length && !step) { OS.toast('Fill in at least one part of the exercise.'); return; }
    const rep = { id: id(), d: dayKey(), at: new Date().toISOString(), bid: MS.bid, ex: MS.ex, before: MS.before, after: MS.after == null ? null : MS.after, eff: step ? MS.eff : null, step: step || null, done: null, min: E.min, f };
    save((dd) => {
      dd.reps.push(rep);
      if (MS.ex === 'reframe' && f.alt) { const b = dd.beliefs.find((x) => x.id === MS.bid); if (b) b.alt = f.alt.slice(0, 240); }
    });
    stopTimer(); MS.fields = {}; MS.after = null; MS.ex = suggest(data());
    OS.toast(step ? 'Rep saved. Tomorrow Myo will ask how the step went.' : 'Rep saved'); OS.render();
  });
  OS.act('ms-done', (el) => { const v = el.dataset.v; save((d) => { const r = d.reps.find((x) => x.id === el.dataset.id); if (r) r.done = v === 'yes' || v === 'part' ? v : 'no'; }); OS.toast(v === 'yes' ? 'Nice. That counts most.' : v === 'part' ? 'Partly still counts.' : 'Noted. Make the next step smaller.'); OS.render(); });
  OS.act('ms-check-go', () => { MS.check = {}; OS.render(); });
  OS.act('ms-check-x', () => { MS.check = null; OS.render(); });
  OS.act('ms-ans', (el) => { if (!MS.check) return; MS.check[el.dataset.k] = +el.dataset.v; el.parentElement.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b === el))); });
  OS.act('ms-check', () => {
    const C = MS.check || {}, a = {}; Object.keys(AREAS).forEach((k) => { if (C[k] >= 1 && C[k] <= 5) a[k] = C[k]; });
    if (Object.keys(a).length < 6) { OS.toast('Answer at least six of the questions.'); return; }
    save((d) => d.checks.push({ d: dayKey(), a, distress: C.distress >= 1 && C.distress <= 5 ? C.distress : null }));
    MS.check = null; if (C.distress >= 4) { MS.tab = 'today'; OS.toast('Thank you for saying so. There is support on the Today tab.'); } else OS.toast('Saved. Your plan is below.');
    OS.render();
  });
  OS.act('ms-course', (el) => { save((d) => { if (el.dataset.v === '1') d.prefs.course = dayKey(); else delete d.prefs.course; }); MS.ex = null; OS.render(); });
  OS.act('ms-goal', (el) => { save((d) => { d.prefs.weekGoal = +el.dataset.v || 5; }); OS.render(); });
  OS.act('ms-arch', (el) => { save((d) => { const b = d.beliefs.find((x) => x.id === el.dataset.id); if (b) b.archived = !b.archived; }); OS.render(); });
  OS.act('ms-clear', () => { if (!window.confirm('Clear all mindset thoughts, reps and start checks saved on this device?')) return; write({ prefs: data().prefs }); MS.bid = null; OS.render(); OS.toast('Mindset data cleared'); });

  /* ── for Insights, the "Does it work?" check, Myo AI, the hub and data rights ── */
  OS.mindset = {
    SRC, EX, AREAS, read, write: (d) => write(d),
    days() { const d = data(), m = {}; d.reps.forEach((r) => { m[r.d] = (m[r.d] || 0) + 1; }); return Object.entries(m).map(([k, n]) => ({ d: k, reps: n })); },
    status() { const d = data(), st = stats(d); return st.week ? [`${st.week} rep${st.week === 1 ? '' : 's'} this week`, st.week >= d.prefs.weekGoal ? 'good' : 'muted'] : ['Beliefs, habits and real steps', 'muted']; },
    summary() {
      const d = data(); if (!d.reps.length) return null;
      const st = stats(d);
      // numbers only: never the words of a belief, a note, a plan or the start check
      return { repsLast7Days: st.week, weeklyGoal: d.prefs.weekGoal, totalReps: st.total, streakDays: st.streak, stepsPlanned: st.steps, stepsDonePct: st.donePct, avgBeliefDropPerRep: st.avgDrop == null ? null : +st.avgDrop.toFixed(1), courseWeek: courseWeek(d), activeThoughts: d.beliefs.filter((b) => !b.archived).length };
    }
  };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — EPHEMERIS: where the Sun, Moon, lunar node and planets were, seen from Earth, at any moment ═══
   Geocentric ecliptic longitudes for the equinox of date (tropical zodiac), from the low-precision orbital
   elements and perturbation terms in Paul Schlyter's "How to compute planetary positions" (public method),
   with the true lunar node from Meeus, Astronomical Algorithms (2nd ed.), chapter 47. Accuracy is about one to
   two arcminutes for the Sun, Moon and planets between 1900 and 2100 (Pluto a few arcminutes), checked against
   NASA JPL Horizons (tools/test.mjs). Runs on the device; used by the Design chart (js/design.js).
   Usage: MyoEphem.positions(dateUTC) → { sun, earth, moon, node, snode, mercury, venus, mars, jupiter, saturn,
   uranus, neptune, pluto } in degrees 0–360; MyoEphem.sunBefore(dateUTC, arc) → the moment the Sun stood
   `arc` degrees earlier on the ecliptic. */
(function (root) {
  'use strict';
  const RAD = Math.PI / 180;
  const sin = (x) => Math.sin(x * RAD), cos = (x) => Math.cos(x * RAD);
  const norm = (x) => ((x % 360) + 360) % 360;
  const atan2 = (y, x) => norm(Math.atan2(y, x) / RAD);
  // days from 2000 Jan 0.0 UT (Schlyter's day number)
  const dayNo = (t) => t.getTime() / 86400000 + 2440587.5 - 2451543.5;

  // eccentric anomaly by iteration; M and the result in degrees
  function kepler(M, e) {
    let E = M + (e / RAD) * sin(M) * (1 + e * cos(M));
    for (let i = 0; i < 12; i++) { const dE = (E - (e / RAD) * sin(E) - M) / (1 - e * cos(E)); E -= dE; if (Math.abs(dE) < 1e-7) break; }
    return E;
  }
  // heliocentric (or geocentric, for the Moon) ecliptic rectangular coordinates from orbital elements
  function rect(el) {
    const E = kepler(norm(el.M), el.e);
    const xv = el.a * (cos(E) - el.e), yv = el.a * Math.sqrt(1 - el.e * el.e) * sin(E);
    const v = atan2(yv, xv), r = Math.sqrt(xv * xv + yv * yv), u = v + el.w;
    return { x: r * (cos(el.N) * cos(u) - sin(el.N) * sin(u) * cos(el.i)), y: r * (sin(el.N) * cos(u) + cos(el.N) * sin(u) * cos(el.i)), z: r * sin(u) * sin(el.i), r, v };
  }
  const ELEMENTS = {
    mercury: (d) => ({ N: 48.3313 + 3.24587e-5 * d, i: 7.0047 + 5.0e-8 * d, w: 29.1241 + 1.01444e-5 * d, a: 0.387098, e: 0.205635 + 5.59e-10 * d, M: 168.6562 + 4.0923344368 * d }),
    venus: (d) => ({ N: 76.6799 + 2.4659e-5 * d, i: 3.3946 + 2.75e-8 * d, w: 54.891 + 1.38374e-5 * d, a: 0.72333, e: 0.006773 - 1.302e-9 * d, M: 48.0052 + 1.6021302244 * d }),
    mars: (d) => ({ N: 49.5574 + 2.11081e-5 * d, i: 1.8497 - 1.78e-8 * d, w: 286.5016 + 2.92961e-5 * d, a: 1.523688, e: 0.093405 + 2.516e-9 * d, M: 18.6021 + 0.5240207766 * d }),
    jupiter: (d) => ({ N: 100.4542 + 2.76854e-5 * d, i: 1.303 - 1.557e-7 * d, w: 273.8777 + 1.64505e-5 * d, a: 5.20256, e: 0.048498 + 4.469e-9 * d, M: 19.895 + 0.0830853001 * d }),
    saturn: (d) => ({ N: 113.6634 + 2.3898e-5 * d, i: 2.4886 - 1.081e-7 * d, w: 339.3939 + 2.97661e-5 * d, a: 9.55475, e: 0.055546 - 9.499e-9 * d, M: 316.967 + 0.0334442282 * d }),
    uranus: (d) => ({ N: 74.0005 + 1.3978e-5 * d, i: 0.7733 + 1.9e-8 * d, w: 96.6612 + 3.0565e-5 * d, a: 19.18171 - 1.55e-8 * d, e: 0.047318 + 7.45e-9 * d, M: 142.5905 + 0.011725806 * d }),
    neptune: (d) => ({ N: 131.7806 + 3.0173e-5 * d, i: 1.77 - 2.55e-7 * d, w: 272.8461 - 6.027e-6 * d, a: 30.05826 + 3.313e-8 * d, e: 0.008606 + 2.15e-9 * d, M: 260.2471 + 0.005995147 * d })
  };

  function sun(d) {
    const w = 282.9404 + 4.70935e-5 * d, e = 0.016709 - 1.151e-9 * d, M = norm(356.047 + 0.9856002585 * d);
    const E = kepler(M, e), xv = cos(E) - e, yv = Math.sqrt(1 - e * e) * sin(E);
    const v = atan2(yv, xv), r = Math.sqrt(xv * xv + yv * yv), lon = norm(v + w);
    return { lon, r, x: r * cos(lon), y: r * sin(lon), M, L: norm(M + w) };
  }
  function moon(d, S) {
    const el = { N: 125.1228 - 0.0529538083 * d, i: 5.1454, w: 318.0634 + 0.1643573223 * d, a: 60.2666, e: 0.0549, M: 115.3654 + 13.0649929509 * d };
    const p = rect(el);
    let lon = atan2(p.y, p.x);
    const Mm = norm(el.M), Ms = S.M, Lm = norm(el.M + el.w + el.N), D = norm(Lm - S.L), F = norm(Lm - el.N);
    lon += -1.274 * sin(Mm - 2 * D) + 0.658 * sin(2 * D) - 0.186 * sin(Ms) - 0.059 * sin(2 * Mm - 2 * D) - 0.057 * sin(Mm - 2 * D + Ms)
      + 0.053 * sin(Mm + 2 * D) + 0.046 * sin(2 * D - Ms) + 0.041 * sin(Mm - Ms) - 0.035 * sin(D) - 0.031 * sin(Mm + Ms)
      - 0.015 * sin(2 * F - 2 * D) + 0.011 * sin(Mm - 4 * D);
    return norm(lon);
  }
  // the Moon's true ascending node (Meeus 47.7 and the periodic terms that follow it)
  function trueNode(t) {
    const T = (t.getTime() / 86400000 + 2440587.5 - 2451545.0) / 36525;
    const D = 297.8501921 + 445267.1114034 * T, M = 357.5291092 + 35999.0502909 * T, Mp = 134.9633964 + 477198.8675055 * T, F = 93.272095 + 483202.0175233 * T;
    const mean = 125.0445479 - 1934.1362891 * T + 0.0020754 * T * T;
    return norm(mean - 1.4979 * sin(2 * (D - F)) - 0.15 * sin(M) - 0.1226 * sin(2 * D) + 0.1176 * sin(2 * F) - 0.0801 * sin(2 * (Mp - F)));
  }
  function pluto(d) {
    const S = 50.03 + 0.033459652 * d, P = 238.95 + 0.003968789 * d;
    const lon = 238.9508 + 0.00400703 * d - 19.799 * sin(P) + 19.848 * cos(P) + 0.897 * sin(2 * P) - 4.956 * cos(2 * P) + 0.61 * sin(3 * P) + 1.211 * cos(3 * P)
      - 0.341 * sin(4 * P) - 0.19 * cos(4 * P) + 0.128 * sin(5 * P) - 0.034 * cos(5 * P) - 0.038 * sin(6 * P) + 0.031 * cos(6 * P) + 0.02 * sin(S - P) - 0.01 * cos(S - P);
    const lat = -3.9082 - 5.453 * sin(P) - 14.975 * cos(P) + 3.527 * sin(2 * P) + 1.673 * cos(2 * P) - 1.051 * sin(3 * P) + 0.328 * cos(3 * P) + 0.179 * sin(4 * P)
      - 0.292 * cos(4 * P) + 0.019 * sin(5 * P) + 0.1 * cos(5 * P) - 0.031 * sin(6 * P) - 0.026 * cos(6 * P) + 0.011 * cos(S - P);
    const r = 40.72 + 6.68 * sin(P) + 6.9 * cos(P) - 1.18 * sin(2 * P) - 0.03 * cos(2 * P) + 0.15 * sin(3 * P) - 0.14 * cos(3 * P);
    // the linear term already carries precession (checked against JPL Horizons, 1955–2026)
    return { x: r * cos(lat) * cos(lon), y: r * cos(lat) * sin(lon), z: r * sin(lat) };
  }
  function planet(k, d) {
    if (k === 'pluto') return pluto(d);
    const p = rect(ELEMENTS[k](d));
    if (k === 'jupiter' || k === 'saturn' || k === 'uranus') {
      const Mj = norm(ELEMENTS.jupiter(d).M), Ms = norm(ELEMENTS.saturn(d).M), Mu = norm(ELEMENTS.uranus(d).M);
      const lat = Math.asin(p.z / p.r) / RAD;
      let lon = atan2(p.y, p.x);
      if (k === 'jupiter') lon += -0.332 * sin(2 * Mj - 5 * Ms - 67.6) - 0.056 * sin(2 * Mj - 2 * Ms + 21) + 0.042 * sin(3 * Mj - 5 * Ms + 21) - 0.036 * sin(Mj - 2 * Ms) + 0.022 * cos(Mj - Ms) + 0.023 * sin(2 * Mj - 3 * Ms + 52) - 0.016 * sin(Mj - 5 * Ms - 69);
      if (k === 'saturn') lon += 0.812 * sin(2 * Mj - 5 * Ms - 67.6) - 0.229 * cos(2 * Mj - 4 * Ms - 2) + 0.119 * sin(Mj - 2 * Ms - 3) + 0.046 * sin(2 * Mj - 6 * Ms - 69) + 0.014 * sin(Mj - 3 * Ms + 32);
      if (k === 'uranus') lon += 0.04 * sin(Ms - 2 * Mu + 6) + 0.035 * sin(Ms - 3 * Mu + 33) - 0.015 * sin(Mj - Mu + 20);
      return { x: p.r * cos(lat) * cos(lon), y: p.r * cos(lat) * sin(lon), z: p.r * sin(lat) };
    }
    return p;
  }
  const BODIES = ['mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto'];
  function positions(t) {
    const d = dayNo(t), S = sun(d), out = { sun: S.lon, earth: norm(S.lon + 180) };
    out.moon = moon(d, S);
    out.node = trueNode(t); out.snode = norm(out.node + 180);
    BODIES.forEach((k) => { const p = planet(k, d); out[k] = atan2(p.y + S.y, p.x + S.x); });
    return out;
  }
  const sunAt = (t) => sun(dayNo(t)).lon;
  // the moment the Sun was `arc` degrees of longitude earlier (Human Design's design moment: 88°, about 88 days)
  function sunBefore(t, arc = 88) {
    const target = norm(sunAt(t) - arc);
    let ms = t.getTime() - arc * 1.0146 * 86400000;
    for (let i = 0; i < 40; i++) {
      const diff = ((sunAt(new Date(ms)) - target + 540) % 360) - 180;   // degrees ahead of the target
      if (Math.abs(diff) < 1e-6) break;
      ms -= (diff / 0.9856) * 86400000;
    }
    return new Date(ms);
  }
  // local wall time in an IANA time zone → the UTC instant (the browser's own time-zone database, including past daylight time)
  function zonedToUTC(y, mo, da, h, mi, tz) {
    const guess = Date.UTC(y, mo - 1, da, h, mi);
    const off = (ms) => {
      const p = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' }).formatToParts(new Date(ms));
      const g = (k) => +p.find((x) => x.type === k).value;
      return Date.UTC(g('year'), g('month') - 1, g('day'), g('hour') % 24, g('minute'), g('second')) - ms;
    };
    let ms = guess - off(guess);
    ms = guess - off(ms);
    return new Date(ms);
  }
  root.MyoEphem = { positions, sunBefore, zonedToUTC, norm, dayNo };
})(typeof window !== 'undefined' ? window : globalThis);
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — DESIGN CHART: a Human Design–style chart from your birth date, time and place ═══
   A self-discovery map, for reflection. Human Design is a modern system (1987) that blends astrology, the I Ching,
   Kabbalah and the chakras; it has not been tested scientifically. Myo says so plainly, leaves out the system's
   claims about organs and health, and never uses the chart in scores, plans or Myo AI.
   How it is calculated
   · Birth moment: the local date and time in the chosen IANA time zone (the browser's own time-zone database,
     past daylight-saving time included) → UTC. Birthplace is kept as a label only; nothing is looked up online.
   · Design moment: when the Sun stood 88° of longitude earlier (about 88 days before birth).
   · At both moments: geocentric tropical longitudes of the Sun, Earth, true lunar nodes, Moon and planets
     (js/ephem.js, within about 2.5 arcminutes of NASA JPL Horizons, 1955–2026).
   · The wheel: 64 gates of 5.625° from gate 41 at 2°00′ Aquarius (302°), six lines of 0.9375° each.
   · Nine centers and 36 channels: a channel is defined when both of its gates are active; a center is defined
     when it is part of a defined channel. Type, authority, profile, definition and the incarnation cross follow
     the system's published rules.
   Birth details and the chart stay on this device (localStorage "myo-design"): never synced, never sent. */
(function () {
  'use strict';
  const { esc, icon, pill } = OS;
  const KEY = 'myo-design';
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { return null; } };
  const write = (d) => { try { if (d) localStorage.setItem(KEY, JSON.stringify(d)); else localStorage.removeItem(KEY); } catch { /* memory only */ } };

  /* ── the system's tables ── */
  const WHEEL = [41, 19, 13, 49, 30, 55, 37, 63, 22, 36, 25, 17, 21, 51, 42, 3, 27, 24, 2, 23, 8, 20, 16, 35, 45, 12, 15, 52, 39, 53, 62, 56, 31, 33, 7, 4, 29, 59, 40, 64, 47, 6, 46, 18, 48, 57, 32, 50, 28, 44, 1, 43, 14, 34, 9, 5, 26, 11, 10, 58, 38, 54, 61, 60];
  const HEX = ['', 'The Creative', 'The Receptive', 'Difficulty at the Beginning', 'Youthful Folly', 'Waiting', 'Conflict', 'The Army', 'Holding Together', 'Taming Power of the Small', 'Treading', 'Peace', 'Standstill', 'Fellowship', 'Possession in Great Measure', 'Modesty', 'Enthusiasm', 'Following', 'Work on What Has Been Spoiled', 'Approach', 'Contemplation', 'Biting Through', 'Grace', 'Splitting Apart', 'Return', 'Innocence', 'Taming Power of the Great', 'Nourishment', 'Preponderance of the Great', 'The Abysmal', 'The Clinging', 'Influence', 'Duration', 'Retreat', 'Power of the Great', 'Progress', 'Darkening of the Light', 'The Family', 'Opposition', 'Obstruction', 'Deliverance', 'Decrease', 'Increase', 'Breakthrough', 'Coming to Meet', 'Gathering Together', 'Pushing Upward', 'Oppression', 'The Well', 'Revolution', 'The Cauldron', 'The Arousing', 'Keeping Still', 'Development', 'The Marrying Maiden', 'Abundance', 'The Wanderer', 'The Gentle', 'The Joyous', 'Dispersion', 'Limitation', 'Inner Truth', 'Preponderance of the Small', 'After Completion', 'Before Completion'];
  const CENTERS = {
    head: ['Head', [64, 61, 63], 'Inspiration, questions and mental pressure'],
    ajna: ['Ajna', [47, 24, 4, 17, 43, 11], 'Thinking, concepts and making sense of things'],
    throat: ['Throat', [62, 23, 56, 35, 12, 45, 33, 8, 31, 20, 16], 'Speaking, expressing and acting'],
    g: ['G', [1, 13, 25, 46, 2, 15, 10, 7], 'Identity, direction and love'],
    heart: ['Heart (Ego)', [21, 40, 26, 51], 'Willpower, promises and self-worth'],
    spleen: ['Spleen', [48, 57, 44, 50, 32, 28, 18], 'Instinct and body awareness in the moment'],
    sp: ['Solar plexus', [6, 37, 22, 36, 30, 55, 49], 'Emotions, moods and the emotional wave'],
    sacral: ['Sacral', [5, 14, 29, 59, 9, 3, 42, 27, 34], 'Life force, work energy and gut response'],
    root: ['Root', [53, 60, 52, 19, 39, 41, 58, 38, 54], 'Drive and pressure to get things moving']
  };
  const CENTER_OF = {}; Object.entries(CENTERS).forEach(([k, [, gs]]) => gs.forEach((g) => { CENTER_OF[g] = k; }));
  const CHANNELS = [[1, 8, 'Inspiration'], [2, 14, 'The Beat'], [3, 60, 'Mutation'], [4, 63, 'Logic'], [5, 15, 'Rhythm'], [6, 59, 'Intimacy'], [7, 31, 'The Alpha'], [9, 52, 'Concentration'], [10, 20, 'Awakening'], [10, 34, 'Exploration'], [10, 57, 'Perfected Form'], [11, 56, 'Curiosity'], [12, 22, 'Openness'], [13, 33, 'The Prodigal'], [16, 48, 'The Wavelength'], [17, 62, 'Acceptance'], [18, 58, 'Judgment'], [19, 49, 'Synthesis'], [20, 34, 'Charisma'], [20, 57, 'The Brainwave'], [21, 45, 'Money'], [23, 43, 'Structuring'], [24, 61, 'Awareness'], [25, 51, 'Initiation'], [26, 44, 'Surrender'], [27, 50, 'Preservation'], [28, 38, 'Struggle'], [29, 46, 'Discovery'], [30, 41, 'Recognition'], [32, 54, 'Transformation'], [34, 57, 'Power'], [35, 36, 'Transitoriness'], [37, 40, 'Community'], [39, 55, 'Emoting'], [42, 53, 'Maturation'], [47, 64, 'Abstraction']];
  const BODIES = [['sun', 'Sun'], ['earth', 'Earth'], ['node', 'North node'], ['snode', 'South node'], ['moon', 'Moon'], ['mercury', 'Mercury'], ['venus', 'Venus'], ['mars', 'Mars'], ['jupiter', 'Jupiter'], ['saturn', 'Saturn'], ['uranus', 'Uranus'], ['neptune', 'Neptune'], ['pluto', 'Pluto']];
  const MOTORS = ['sacral', 'heart', 'sp', 'root'];
  const TYPES = {
    Generator: ['To respond', 'Satisfaction', 'Frustration', 'Steady, renewable energy for work you love. In the system, life goes best when you wait for something to respond to, and let a gut yes or no decide.'],
    'Manifesting Generator': ['To respond, then inform', 'Satisfaction and peace', 'Frustration and anger', 'Fast, multi-track energy. In the system, you respond first, then tell the people affected before you move, and skipping steps is part of how you work.'],
    Manifestor: ['To inform', 'Peace', 'Anger', 'Energy to start things on your own. In the system, telling people before you act removes resistance.'],
    Projector: ['Wait for the invitation', 'Success', 'Bitterness', 'A gift for seeing and guiding others and systems. In the system, your insight lands best when you are recognised and invited, and rest matters.'],
    Reflector: ['Wait a lunar cycle', 'Surprise', 'Disappointment', 'Open to everything around you, mirroring the health of your community. In the system, big decisions wait about 28 days, and where you live matters most.']
  };
  const AUTH = {
    Emotional: 'Ride your emotional wave: clarity comes over time, not in the moment. Sleep on big decisions.',
    Sacral: 'Your gut response in the moment, the "uh-huh" or "un-un", before your mind weighs in.',
    Splenic: 'A quiet, one-time instinct in the moment. It speaks once and does not repeat.',
    'Ego manifested': 'What you truly want and will commit to, said out loud.',
    'Ego projected': 'What you want, heard in your own words when you talk it through with someone you trust.',
    'Self-projected': 'Hear yourself talk it through: your direction shows in what you say.',
    'Mental (none inside)': 'No inner authority: talk decisions through with trusted people and notice how the places feel.',
    Lunar: 'Take a full moon cycle, about 28 days, and talk it through before deciding.'
  };
  const LINES = ['', 'Investigator', 'Hermit', 'Martyr', 'Opportunist', 'Heretic', 'Role model'];

  /* ── calculation ── */
  const gateOf = (lon) => {
    const x = ((lon - 302) % 360 + 360) % 360, i = Math.floor(x / 5.625), into = x - i * 5.625, line = Math.floor(into / 0.9375) + 1;
    const edge = Math.min(into % 0.9375, 0.9375 - (into % 0.9375)) * 60;   // arcminutes to the nearest line boundary
    return { gate: WHEEL[i], line, edge };
  };
  function activations(t) {
    const P = window.MyoEphem.positions(t);
    return BODIES.map(([k, n]) => ({ k, n, lon: P[k], ...gateOf(P[k]) }));
  }
  function chart(d) {
    const E = window.MyoEphem;
    const [y, mo, da] = d.date.split('-').map(Number), [h, mi] = (d.time || '12:00').split(':').map(Number);
    const birth = E.zonedToUTC(y, mo, da, h, mi, d.tz || 'UTC'), design = E.sunBefore(birth, 88);
    const pers = activations(birth), des = activations(design);
    const active = {}; pers.forEach((a) => { active[a.gate] = (active[a.gate] || '') + 'p'; }); des.forEach((a) => { active[a.gate] = (active[a.gate] || '') + 'd'; });
    const defined = CHANNELS.filter(([a, b]) => active[a] && active[b]);
    const centers = new Set(defined.flatMap(([a, b]) => [CENTER_OF[a], CENTER_OF[b]]));
    // connected groups of defined centers
    const adj = {}; defined.forEach(([a, b]) => { const x = CENTER_OF[a], z = CENTER_OF[b]; (adj[x] = adj[x] || new Set()).add(z); (adj[z] = adj[z] || new Set()).add(x); });
    const seen = new Set(), groups = [];
    centers.forEach((c) => { if (seen.has(c)) return; const g = [], st = [c]; seen.add(c); while (st.length) { const x = st.pop(); g.push(x); (adj[x] || []).forEach((z) => { if (!seen.has(z)) { seen.add(z); st.push(z); } }); } groups.push(g); });
    const groupOf = (c) => groups.find((g) => g.includes(c)) || [];
    const motorToThroat = centers.has('throat') && groupOf('throat').some((c) => MOTORS.includes(c));
    const type = !centers.size ? 'Reflector' : centers.has('sacral') ? (motorToThroat ? 'Manifesting Generator' : 'Generator') : motorToThroat ? 'Manifestor' : 'Projector';
    const linked = (a, b) => defined.some(([x, z]) => (CENTER_OF[x] === a && CENTER_OF[z] === b) || (CENTER_OF[x] === b && CENTER_OF[z] === a));
    const authority = centers.has('sp') ? 'Emotional' : centers.has('sacral') ? 'Sacral' : centers.has('spleen') ? 'Splenic'
      : centers.has('heart') ? (linked('heart', 'throat') ? 'Ego manifested' : 'Ego projected')
      : centers.has('g') && linked('g', 'throat') ? 'Self-projected' : type === 'Reflector' ? 'Lunar' : 'Mental (none inside)';
    const pSun = pers[0], dSun = des[0], profile = `${pSun.line}/${dSun.line}`;
    const angle = profile === '4/1' ? 'Juxtaposition' : ['5/1', '5/2', '6/2', '6/3'].includes(profile) ? 'Left angle' : 'Right angle';
    const def = ['No definition', 'Single definition', 'Split definition', 'Triple split', 'Quadruple split'][groups.length] || `${groups.length} groups`;
    const cusp = [...pers, ...des].filter((a) => a.edge < (a.k === 'node' || a.k === 'snode' ? 8 : a.k === 'moon' ? 4 : 3));
    return { birth, design, pers, des, active, defined, centers, type, authority, profile, angle, def, cross: [pers[0].gate, pers[1].gate, des[0].gate, des[1].gate], cusp };
  }

  /* ── the drawing ── */
  const POS = { head: [160, 40], ajna: [160, 108], throat: [160, 178], g: [160, 250], heart: [222, 274], spleen: [58, 322], sp: [262, 322], sacral: [160, 332], root: [160, 404] };
  function shape(k, on) {
    const [x, y] = POS[k], cls = `dc-c ${on ? 'on' : ''}`;
    const tri = (pts) => `<polygon class="${cls}" points="${pts.map((p) => p.join(',')).join(' ')}"/>`;
    if (k === 'head') return tri([[x, y - 24], [x + 26, y + 20], [x - 26, y + 20]]);
    if (k === 'ajna') return tri([[x - 26, y - 20], [x + 26, y - 20], [x, y + 24]]);
    if (k === 'g') return `<polygon class="${cls}" points="${x},${y - 28} ${x + 28},${y} ${x},${y + 28} ${x - 28},${y}"/>`;
    if (k === 'heart') return tri([[x - 14, y + 12], [x + 16, y - 16], [x + 16, y + 14]]);
    if (k === 'spleen') return tri([[x - 22, y - 28], [x + 26, y], [x - 22, y + 28]]);
    if (k === 'sp') return tri([[x + 22, y - 28], [x - 26, y], [x + 22, y + 28]]);
    const s = k === 'throat' ? 22 : 24;
    return `<rect class="${cls}" x="${x - s}" y="${y - s}" width="${s * 2}" height="${s * 2}" rx="5"/>`;
  }
  function svg(c) {
    const pairs = {};
    CHANNELS.forEach((ch) => { const k = [CENTER_OF[ch[0]], CENTER_OF[ch[1]]].sort().join('-'); (pairs[k] = pairs[k] || []).push(ch); });
    const col = (g) => { const a = c.active[g] || ''; return a.includes('p') && a.includes('d') ? 'both' : a.includes('p') ? 'p' : a.includes('d') ? 'd' : ''; };
    let lines = '', labels = '';
    Object.values(pairs).forEach((list) => list.forEach((ch, i) => {
      const [ga, gb] = ch, [x1, y1] = POS[CENTER_OF[ga]], [x2, y2] = POS[CENTER_OF[gb]];
      const len = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / len, ny = (x2 - x1) / len, off = (i - (list.length - 1) / 2) * 7;
      const ax = x1 + nx * off, ay = y1 + ny * off, bx = x2 + nx * off, by = y2 + ny * off, mx = (ax + bx) / 2, my = (ay + by) / 2;
      const seg = (sx, sy, ex, ey, g) => { const k = col(g); if (k === 'both') return `<line class="dc-l p" x1="${sx + nx * 1.4}" y1="${sy + ny * 1.4}" x2="${ex + nx * 1.4}" y2="${ey + ny * 1.4}"/><line class="dc-l d" x1="${sx - nx * 1.4}" y1="${sy - ny * 1.4}" x2="${ex - nx * 1.4}" y2="${ey - ny * 1.4}"/>`; return `<line class="dc-l ${k || 'off'}" x1="${sx}" y1="${sy}" x2="${ex}" y2="${ey}"><title>Gate ${g}</title></line>`; };
      lines += seg(ax, ay, mx, my, ga) + seg(mx, my, bx, by, gb);
      [[ga, ax, ay, bx, by], [gb, bx, by, ax, ay]].forEach(([g, sx, sy, ex, ey]) => { if (!c.active[g]) return; const f = 34 / len; labels += `<text class="dc-g" x="${sx + (ex - sx) * f}" y="${sy + (ey - sy) * f + 3}">${g}</text>`; });
    }));
    const shapes = Object.keys(POS).map((k) => shape(k, c.centers.has(k))).join('');
    return `<svg class="dc-svg" viewBox="0 0 320 440" role="img" aria-label="Chart: ${c.centers.size} of 9 centers defined, ${c.defined.length} channels">${lines}${shapes}${labels}</svg>`;
  }

  /* ── page ── */
  const D = { edit: false };
  const zones = () => { try { return Intl.supportedValuesOf('timeZone'); } catch { return ['UTC']; } };
  const hereTz = () => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'; } catch { return 'UTC'; } };
  const fmtWhen = (t, tz) => { try { return t.toLocaleString(undefined, { timeZone: tz, dateStyle: 'medium', timeStyle: 'short' }); } catch { return t.toISOString(); } };
  function form(d) {
    const tz = (d && d.tz) || hereTz();
    return `<section class="card"><div class="card-h"><h2>${d ? 'Change your birth details' : 'Your birth details'}</h2><span class="muted small">Kept on this device only</span></div>
      <form data-submit="dc-save" class="form-grid">
        <label class="field" for="dc-name"><span>Chart name (optional)</span><input id="dc-name" name="name" maxlength="40" value="${esc((d && d.name) || '')}" placeholder="Me"></label>
        <label class="field" for="dc-date"><span>Date of birth</span><input id="dc-date" name="date" type="date" required min="1900-01-01" max="2099-12-31" value="${esc((d && d.date) || '')}"></label>
        <label class="field" for="dc-time"><span>Time of birth, as on your birth record</span><input id="dc-time" name="time" type="time" value="${esc((d && d.time) || '')}"></label>
        <label class="field" for="dc-tz"><span>Time zone where you were born</span><select id="dc-tz" name="tz">${zones().map((z) => `<option ${z === tz ? 'selected' : ''}>${esc(z)}</option>`).join('')}</select><small class="su-why">Pick the nearest city in the same zone. Past daylight-saving time is applied automatically.</small></label>
        <label class="field" for="dc-place"><span>Birthplace (optional)</span><input id="dc-place" name="place" maxlength="60" value="${esc((d && d.place) || '')}" placeholder="City, country"><small class="su-why">A label for you. Myo doesn’t look it up.</small></label>
        <label class="dc-unk"><input type="checkbox" name="unk" ${d && d.unknown ? 'checked' : ''}> I don’t know my birth time</label>
        <div class="form-end"><button class="btn">${d ? 'Update chart' : 'Draw my chart'}</button>${d ? '<button type="button" class="btn ghost" data-act="dc-cancel">Cancel</button>' : ''}</div></form>
      <p class="fine">The exact time matters: the Moon moves through a gate in about ten hours, and the line can change in under two. Without a time, Myo uses noon and marks what could differ.</p></section>`;
  }
  function honest() {
    return `<section class="card dc-honest" role="note"><div class="card-h"><h2>What this is, honestly</h2>${pill('muted', 'Reflection, not science')}</div>
      <p class="small">Human Design was created in 1987. It combines astrology (where the Sun, Moon and planets were at your birth and about 88 days before), the I Ching’s 64 hexagrams, the Kabbalah tree of life and the chakra system. It has not been tested in scientific studies, and there is no evidence it predicts personality, health or success.</p>
      <ul class="small"><li>Use it as a prompt to reflect on how you make decisions and use your energy, the way people use a personality quiz.</li><li>Myo leaves out the system’s claims about organs and health, and never uses your chart in scores, plans, insights or Myo AI.</li><li>Don’t use it for medical, money, relationship or work decisions on its own.</li></ul>
      <p class="fine">The positions are real astronomy: the Sun, Moon, lunar nodes and planets at your birth, within about 2.5 arcminutes of NASA JPL’s ephemeris. The meanings layered on top are the system’s, summarised in Myo’s own words.</p></section>`;
  }
  function table(c, which) {
    const A = which === 'p' ? c.pers : c.des;
    return `<table class="tbl dc-tbl"><thead><tr><th>Body</th><th class="num">Gate.line</th><th>Hexagram</th><th>Center</th></tr></thead><tbody>${A.map((a) => `<tr><td>${esc(a.n)}</td><td class="num"><b>${a.gate}.${a.line}</b>${c.cusp.includes(a) ? ' <span class="chip" title="Within a few arcminutes of the next line">near a line edge</span>' : ''}</td><td>${esc(HEX[a.gate])}</td><td>${esc(CENTERS[CENTER_OF[a.gate]][0])}</td></tr>`).join('')}</tbody></table>`;
  }
  function result(d) {
    let c; try { c = chart(d); } catch (e) { return `<section class="card"><p class="acct-err">Couldn’t draw the chart: ${esc(e.message || e)}</p></section>`; }
    const T = TYPES[c.type], open = Object.keys(CENTERS).filter((k) => !c.centers.has(k));
    const timeNote = d.unknown ? '<div class="banner warn" role="note"><strong>No birth time.</strong> Noon was used. Your Moon, and any position marked “near a line edge”, could differ; type and authority may differ too if a channel depends on the Moon.</div>' : '';
    return `${timeNote}<section class="card dc-sum"><div class="card-h"><h2>${esc(d.name || 'Your chart')}</h2><span class="muted small">${esc(fmtWhen(c.birth, d.tz))}${d.place ? ` · ${esc(d.place)}` : ''}</span></div>
        <dl class="dc-dl"><div><dt>Type</dt><dd>${esc(c.type)}</dd></div><div><dt>Strategy</dt><dd>${esc(T[0])}</dd></div><div><dt>Authority</dt><dd>${esc(c.authority)}</dd></div><div><dt>Profile</dt><dd>${esc(c.profile)} <span class="muted small">${esc(LINES[c.pers[0].line])} / ${esc(LINES[c.des[0].line])}</span></dd></div><div><dt>Definition</dt><dd>${esc(c.def)}</dd></div><div><dt>Incarnation cross</dt><dd>${esc(c.angle)} · ${c.cross[0]}/${c.cross[1]} | ${c.cross[2]}/${c.cross[3]}</dd></div></dl>
        <p class="small">${esc(T[3])}</p>
        <p class="small"><b>Decide by:</b> ${esc(AUTH[c.authority])} <b>Signs you’re on track:</b> ${esc(T[1])}. <b>Signs you’re not:</b> ${esc(T[2])}.</p></section>
      <div class="grid g-2 dc-grid"><section class="card"><div class="card-h"><h2>Your chart</h2><span class="dc-key small"><i class="p"></i>Birth (personality) <i class="d"></i>Design, 88° before</span></div>${svg(c)}
          <p class="fine">Filled shapes are defined centers; lines are channels, drawn where a gate is active. Design moment: ${esc(fmtWhen(c.design, d.tz))}.</p></section>
        <section class="card"><div class="card-h"><h2>Centers</h2><span class="muted small">${c.centers.size} defined, ${open.length} open</span></div>
          <ul class="dc-centers">${Object.entries(CENTERS).map(([k, [n, , m]]) => `<li class="${c.centers.has(k) ? 'on' : ''}"><b>${esc(n)}</b> ${pill(c.centers.has(k) ? 'good' : 'muted', c.centers.has(k) ? 'Defined' : 'Open')}<span class="small muted block">${esc(m)}. ${c.centers.has(k) ? 'In the system, a consistent way you work.' : 'In the system, where you take in and amplify others.'}</span></li>`).join('')}</ul>
          ${c.defined.length ? `<h3 class="dc-h3">Channels</h3><ul class="dc-ch">${c.defined.map(([a, b, n]) => `<li><b class="num">${a}–${b}</b> ${esc(n)}</li>`).join('')}</ul>` : '<p class="small muted">No defined channels.</p>'}</section></div>
      <div class="grid g-2"><section class="card"><div class="card-h"><h2>Birth (personality)</h2><span class="muted small">Conscious, in the system</span></div>${table(c, 'p')}</section>
        <section class="card"><div class="card-h"><h2>Design</h2><span class="muted small">Unconscious, in the system</span></div>${table(c, 'd')}</section></div>
      <div class="row"><button class="btn ghost sm" data-act="dc-edit">Change birth details</button><button class="link small" data-act="dc-del">Delete my chart from this device</button></div>`;
  }
  OS.register('design', {
    title: 'Design chart', icon: 'model',
    render() {
      const d = read();
      return `${OS.ui.head('Self-discovery', 'Design chart', 'A Human Design–style chart from your birth date, time and place: your type, strategy, authority and profile. For reflection, not health.')}
        ${!d || D.edit ? form(d) : result(d)}${honest()}`;
    }
  });
  OS.act('dc-save', (f) => {
    const E = f.elements, date = E.date.value, unk = E.unk.checked, time = unk ? '12:00' : E.time.value;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) { OS.toast('Enter your date of birth'); return; }
    if (!unk && !time) { OS.toast('Enter your birth time, or tick “I don’t know my birth time”'); return; }
    const y = +date.slice(0, 4); if (y < 1900 || y > 2099) { OS.toast('Myo draws charts for births from 1900 to 2099'); return; }
    write({ name: E.name.value.trim().slice(0, 40), date, time, tz: E.tz.value, place: E.place.value.trim().slice(0, 60), unknown: unk, at: new Date().toISOString() });
    D.edit = false; OS.render(); OS.toast('Chart drawn. It stays on this device.');
  });
  OS.act('dc-edit', () => { D.edit = true; OS.render(); });
  OS.act('dc-cancel', () => { D.edit = false; OS.render(); });
  OS.act('dc-del', () => { write(null); D.edit = false; OS.render(); OS.toast('Your chart and birth details were deleted from this device'); });
  OS.design = { read, chart, gateOf, WHEEL, CENTERS, CHANNELS };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — AFTER DEATH: caring for the body, the first hours, the choices, faith traditions and your wishes ═══
   First hours  · expected and unexpected deaths, who confirms a death, what not to disturb, the legal steps in
                  general terms, and the time-critical choices (tissue and organ donation)
   Caring       · what happens to the body in the first days (Doctor mode has the biology), gentle care, keeping the
                  body cool, the real infection risks and the myths, embalming and home funerals
   Options      · burial, natural burial, cremation, water cremation, human composting, body donation, at sea
   Faiths       · how twelve traditions care for the dead: timing, washing and preparing, burial or cremation, embalming
                  and autopsy, organ donation. Summaries of widely described practice; families and communities differ
   My wishes    · what you want, kept on this device only (localStorage "myo-afterdeath"), printable
   Practical guidance and education, not legal or religious advice: rules differ by country, state and faith. */
(function () {
  'use strict';
  const { esc, icon, pill } = OS;
  const KEY = 'myo-afterdeath';
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { return null; } };
  const write = (d) => { try { if (d) localStorage.setItem(KEY, JSON.stringify(d)); else localStorage.removeItem(KEY); } catch { /* memory only */ } };
  const A = { tab: 'hours', faith: 'islam' };
  const TABS = [['hours', 'The first hours'], ['care', 'Caring for the body'], ['options', 'Options for the body'], ['faith', 'Faith traditions'], ['wishes', 'My wishes'], ['sources', 'Sources']];
  const li = (xs) => `<ul class="aft-list">${xs.map((x) => `<li>${x}</li>`).join('')}</ul>`;

  /* ── the first hours ── */
  function hours() {
    return `<div class="grid g-2">
      <section class="card"><div class="card-h"><h2>If the death was expected</h2>${pill('muted', 'At home, with hospice or palliative care')}</div>
        ${li(['There is no emergency. Unless your care plan says otherwise, you don’t need to call emergency services.', 'Call the hospice team or the doctor. A nurse or doctor confirms the death and tells you what happens next.', 'Take your time. Many families sit with the person for hours, pray, or invite others to say goodbye.', 'Tell the team straight away about religious needs, such as who may touch the body, washing, or a burial within a day.'])}</section>
      <section class="card"><div class="card-h"><h2>If it was sudden or you’re not sure</h2>${pill('warn', 'Call your emergency number')}</div>
        ${li(['Call your local emergency number. If the person could still be alive, start CPR: <a href="#emergency">Emergency</a> has a CPR coach.', 'If the death was sudden, unexplained, violent or after an injury, don’t move, wash or tidy the body. The police, coroner or medical examiner may need to see things as they were.', 'Keep the medicines, notes and anything else that may explain what happened.'])}</section></div>
      <section class="card"><div class="card-h"><h2>The legal steps, in general</h2><span class="muted small">Rules and deadlines differ by country, state and county</span></div>
        <ol class="aft-steps"><li><b>Confirming the death.</b> A doctor, nurse or other authorised professional confirms it.</li><li><b>The cause of death.</b> A doctor completes a medical certificate. Sudden, unexplained, violent and some other deaths are reported to a coroner or medical examiner, who may order a post-mortem.</li><li><b>Registering the death.</b> It is registered with the authorities within a set time (in England and Wales, five days; in the US, the funeral director usually files the death certificate).</li><li><b>Permission for burial or cremation</b> follows registration. Then the funeral can go ahead.</li><li><b>Copies of the death certificate</b> are needed for banks, insurers, pensions and the will.</li></ol></section>
      <div class="grid g-2"><section class="card"><div class="card-h"><h2>Time-critical choices</h2></div>
        ${li(['<b>Organ donation</b> happens only in hospital, usually in intensive care, within minutes to hours. The hospital team raises it.', '<b>Tissue donation</b> (corneas, skin, bone, heart valves) is often possible within about a day of death, even after a death at home. Call your donation service quickly.', '<b>Whole-body donation</b> to a medical school usually has to be arranged in advance, and the school decides at the time whether it can accept.'])}</section>
      <section class="card"><div class="card-h"><h2>Find these early</h2></div>
        ${li(['The will, and who the executor is', 'An advance directive, funeral plan or written wishes (<button class="link" data-act="aft-tab" data-t="wishes">My wishes</button> in Myo)', 'Donor registration', 'The faith leader or community to call', 'Who must be told first'])}</section></div>`;
  }

  /* ── caring for the body ── */
  function care() {
    return `<section class="card"><div class="card-h"><h2>What happens in the first days</h2><a class="link small" href="#doctor">The biology in Doctor mode</a></div>
        ${li(['The body cools by roughly 1 °C an hour at first, depending on the room and clothing.', 'Blood settles to the lowest parts within hours, leaving purple-red patches. This is normal.', 'Muscles stiffen from about 2 to 6 hours, most by 12 hours, and relax again over the next one to two days.', 'At room temperature, changes from decomposition start within a day or two, faster in heat. Cooling slows them.'])}
        <p class="fine">Typical timings; they vary a lot with temperature, illness and body size.</p></section>
      <div class="grid g-2"><section class="card"><div class="card-h"><h2>Gentle care at home</h2><span class="muted small">Only if your tradition allows it, and only if the death isn’t being investigated</span></div>
        <ol class="aft-steps"><li>Wear disposable gloves and wash your hands afterwards.</li><li>Close the eyes with light pressure for a moment. A small damp cotton pad on each eyelid helps them stay closed.</li><li>Close the mouth. A rolled towel under the chin holds it until the jaw sets.</li><li>Lay the person flat on their back, with one pillow under the head. Straighten the legs and lay the arms by the sides before stiffness sets in.</li><li>Clean any soiling with a damp cloth. An incontinence pad underneath helps.</li><li>Remove jewellery only if the family wishes, and write down what was removed.</li><li>Cover with a sheet to the shoulders, or as your custom asks.</li></ol></section>
      <section class="card"><div class="card-h"><h2>Keeping the body cool</h2></div>
        ${li(['Turn the heating off, close curtains in sun, and open a window or use air conditioning.', 'A funeral home keeps the body refrigerated.', 'For a vigil at home, families use cooling pads or dry ice wrapped in cloth, never touching the skin. Dry ice gives off carbon dioxide: keep the room ventilated, handle it with gloves, and keep children and pets away.'])}
        <h3 class="aft-h3">Embalming and home funerals</h3>
        ${li(['Embalming is not required by law in most places for an ordinary death; it may be required for some transport across borders or long delays. Several faiths avoid it.', 'In the US, the FTC Funeral Rule says a funeral provider must give you an itemised price list and must not say embalming is required by law when it isn’t.', 'In many places families may keep the body at home for a few days and arrange the funeral themselves. Some places require a licensed funeral director for some steps.'])}</section></div>
      <section class="card aft-myth"><div class="card-h"><h2>Infection: the real risks and the myths</h2></div>
        <div class="grid g-2"><div>${li(['Most bodies carry no special infection risk to the people caring for them. The germs that cause most illnesses don’t survive long after death.', 'The main risk is contact with blood and body fluids (hepatitis B and C, HIV, gut infections): wear gloves, cover cuts, wash hands, and wash soiled linen on a hot cycle.', 'A few infections need trained teams and public-health rules for the body, such as Ebola and other viral haemorrhagic fevers, and cholera. Follow the instructions you are given.'])}</div>
          <div>${li(['<b>Myth:</b> dead bodies after a disaster cause epidemics. They don’t (WHO, ICRC). Rushed mass graves aren’t needed for health and make identifying people harder.', '<b>Myth:</b> you must not touch someone who has died. In ordinary deaths, holding a hand or kissing goodbye is safe; washing your hands afterwards is enough.'])}</div></div></section>`;
  }

  /* ── options for the body ── */
  const OPTIONS = [
    ['Burial', 'A coffin or casket in a cemetery, often with a vault or liner. Embalming is optional in most places.', 'Uses land; embalming fluids and vaults add materials.', 'Everywhere'],
    ['Natural (green) burial', 'No embalming, a shroud or biodegradable coffin, no vault; sometimes in protected woodland or meadow.', 'The body returns to the soil; some sites protect land.', 'Many countries; dedicated sites'],
    ['Cremation', 'About 1 to 3 hours at roughly 760–980 °C; bone fragments are processed into the ashes returned to the family.', 'Uses fuel and releases carbon dioxide.', 'Everywhere'],
    ['Water cremation', 'Alkaline hydrolysis: warm water and an alkali over several hours; the bones are returned like ashes.', 'Much less energy than flame cremation.', 'Some countries and a growing number of US states'],
    ['Human composting', 'Natural organic reduction: the body becomes soil over about one to two months in a vessel with plant material.', 'Low energy; the soil can be returned to the family.', 'A growing number of US states (Washington was first, in 2019)'],
    ['Body donation', 'Given to a medical school for teaching or research; remains are usually cremated and returned later.', 'Helps train doctors.', 'Usually arranged in advance'],
    ['Burial at sea', 'A body or ashes committed to the sea under rules on distance and depth.', 'Varies.', 'Allowed under national rules (in the US, set by the EPA)']
  ];
  function options() {
    return `<section class="card"><div class="card-h"><h2>Ways the body can be laid to rest</h2><span class="muted small">Check what’s legal where the person died</span></div>
      <div class="tbl-wrap"><table class="tbl aft-tbl"><thead><tr><th>Option</th><th>What happens</th><th>Environment</th><th>Where</th></tr></thead><tbody>${OPTIONS.map(([n, w, e, x]) => `<tr><th scope="row">${esc(n)}</th><td>${esc(w)}</td><td>${esc(e)}</td><td>${esc(x)}</td></tr>`).join('')}</tbody></table></div>
      <p class="fine">Organ and tissue donation can come before any of these. Some faiths allow only some options: see <button class="link" data-act="aft-tab" data-t="faith">Faith traditions</button>.</p></section>`;
  }

  /* ── faith traditions: [key, name, timing, preparing, burial or cremation, embalming and autopsy, organ donation] ── */
  const FAITHS = [
    ['islam', 'Islam', 'Burial as soon as possible, usually within 24 hours.', 'The body is washed (ghusl) by Muslims of the same sex (a spouse may wash a spouse), wrapped in plain white cloth (kafan), and the funeral prayer (salat al-janazah) is said.', 'Burial; cremation is not permitted. The body is laid on its right side facing the qibla, and where the law allows, in a shroud without a coffin.', 'Usually avoided unless the law requires them; ask for a prompt release.', 'Many scholars and Islamic councils permit it to save a life; views differ.'],
    ['judaism', 'Judaism', 'Burial quickly, traditionally within a day, but not on the Sabbath or major holy days.', 'The burial society (chevra kadisha) performs a ritual washing (tahara), by people of the same sex, and dresses the body in plain white shrouds. Someone stays with the body until burial (shmira).', 'Burial, traditionally in a plain wooden coffin. Orthodox and Conservative Judaism don’t permit cremation; Reform Judaism allows it.', 'Traditionally avoided unless the law requires them.', 'Widely supported across movements to save a life, often with a rabbi’s guidance.'],
    ['catholic', 'Catholic Christianity', 'No fixed time; a vigil, funeral Mass and committal are usual.', 'Anointing of the sick and prayers before death where possible; the family may wash and dress the body or leave it to the funeral director.', 'Burial is preferred; cremation is permitted if not chosen against the faith. Ashes should rest in a sacred place such as a cemetery, not be scattered or kept at home (Vatican, 2016).', 'Allowed; embalming is a family choice.', 'Supported; the Church calls it an act of love.'],
    ['orthodox', 'Orthodox Christianity', 'Usually within a few days, after prayers and a vigil.', 'The body is washed and dressed by family or the funeral director; prayers are read beside it.', 'Burial; cremation is generally not permitted.', 'Embalming varies by country and church.', 'Generally accepted as a gift; ask your priest.'],
    ['protestant', 'Protestant Christianity', 'No fixed time.', 'Usually left to the funeral director; practice varies by church.', 'Burial or cremation, both widely accepted. Latter-day Saints generally prefer burial.', 'A family choice.', 'Supported by most churches.'],
    ['hindu', 'Hinduism', 'Cremation usually within a day.', 'The family washes the body and dresses it, often in new white clothes, and lays it with the head to the south; a lamp is lit and prayers are said.', 'Cremation; young children and some holy people may be buried. The chief mourner, traditionally the eldest son, today often any close relative, begins the cremation. Ashes are later placed in a river, for many the Ganges.', 'Usually avoided unless the law requires them.', 'Generally accepted; giving is seen as a virtue. Views vary.'],
    ['buddhist', 'Buddhism', 'Varies widely by tradition and country.', 'Many prefer the body be left undisturbed for some hours while prayers or chanting continue; some Tibetan traditions ask for up to three days where possible.', 'Cremation is common; burial is also practised.', 'Varies; ask the family’s teacher.', 'Often seen as generosity; some traditions worry about disturbing the body soon after death.'],
    ['sikh', 'Sikhism', 'Cremation as soon as practical.', 'The family washes and dresses the body and keeps the five articles of faith (kakaars) on it, with uncut hair covered by a turban for men. Kirtan Sohila and Ardas are recited.', 'Cremation; burial or other means are acceptable where cremation isn’t possible. Ashes go into flowing water; no monuments.', 'Avoided unless the law requires them.', 'Supported by Sikh bodies as selfless service (seva).'],
    ['bahai', 'Bahá’í Faith', 'Burial without undue delay.', 'The body is washed and wrapped in a shroud of silk or cotton; a burial ring is placed on the finger of those over 15, and the Prayer for the Dead is said.', 'Burial, not cremation, within an hour’s journey of the place of death.', 'Embalming avoided unless the law requires it.', 'Permitted.'],
    ['jain', 'Jainism', 'Cremation, usually quickly.', 'Simple washing and dressing by the family, with prayers.', 'Cremation; ashes are placed in water.', 'Usually avoided.', 'Views vary; ask your community.'],
    ['zoro', 'Zoroastrianism', 'Prompt, with prayers over several days.', 'The body is tended by trained bearers, with prayers and traditional rites.', 'Traditionally placed in a tower of silence (dakhma) so as not to defile earth or fire; today many communities use burial or cremation where towers aren’t available.', 'Varies.', 'Views vary; ask your priest.'],
    ['secular', 'Humanist and secular', 'No fixed time.', 'As the family wishes.', 'Any option; often a celebrant-led ceremony about the person’s life.', 'A personal choice.', 'A personal choice; many support it.']
  ];
  function faith() {
    const F = FAITHS.find((x) => x[0] === A.faith) || FAITHS[0];
    const row = (h, t) => `<div class="aft-f"><dt>${h}</dt><dd>${esc(t)}</dd></div>`;
    return `<div class="seg sm aft-faiths" role="tablist" aria-label="Traditions">${FAITHS.map(([k, n]) => `<button role="tab" class="${A.faith === k ? 'on' : ''}" aria-selected="${A.faith === k}" data-act="aft-faith" data-k="${k}">${esc(n)}</button>`).join('')}</div>
      <section class="card"><div class="card-h"><h2>${esc(F[1])}</h2></div>
        <dl class="aft-dl">${row('Timing', F[2])}${row('Preparing the body', F[3])}${row('Burial or cremation', F[4])}${row('Embalming and post-mortem', F[5])}${row('Organ donation', F[6])}</dl>
        <p class="fine">A summary of widely described practice. Communities, countries and families differ: ask your faith leader or community. If a coroner or medical examiner must examine the body, tell them about religious needs early; many work to release the body quickly.</p></section>
      <section class="card"><p class="small">Japan: almost everyone is cremated, and most funerals are Buddhist; family members pass the bones into the urn with chopsticks. Indigenous peoples: practices differ by nation and community, and some return remains to ancestral land; follow the family and the elders.</p></section>`;
  }

  /* ── my wishes ── */
  const BODY = [['', 'Choose…'], ['burial', 'Burial'], ['natural', 'Natural (green) burial'], ['cremation', 'Cremation'], ['water', 'Water cremation'], ['compost', 'Human composting'], ['donate', 'Body donation to a medical school'], ['sea', 'Burial at sea'], ['undecided', 'Not decided yet']];
  function wishes() {
    const W = read() || {};
    const f = (id, label, input) => `<label class="field" for="${id}"><span>${label}</span>${input}</label>`;
    const t = (k, ph = '') => `<input id="aft-${k}" name="${k}" maxlength="200" value="${esc(W[k] || '')}" placeholder="${esc(ph)}">`;
    return `<section class="card"><div class="card-h"><h2>My wishes</h2><span class="muted small">Kept on this device only${W.at ? ` · saved ${esc(new Date(W.at).toLocaleDateString())}` : ''}</span></div>
      <p class="small">Writing your wishes down spares the people you love from guessing. Fill in only what you want; nothing here is legally binding. Tell someone where to find it, or print it and keep it with your will.</p>
      <form data-submit="aft-save" class="form-grid">
        ${f('aft-body', 'What should happen to my body', `<select id="aft-body" name="body">${BODY.map(([v, l]) => `<option value="${v}" ${W.body === v ? 'selected' : ''}>${l}</option>`).join('')}</select>`)}
        ${f('aft-faith', 'Faith or tradition to follow', t('faith', 'e.g. Muslim, Catholic, humanist'))}
        ${f('aft-rites', 'Rites, and who should prepare my body', t('rites', 'e.g. washing by my community'))}
        ${f('aft-organ', 'Organ and tissue donation', `<select id="aft-organ" name="organ">${[['', 'Choose…'], ['yes', 'Yes'], ['some', 'Only some organs or tissues'], ['no', 'No'], ['undecided', 'Not decided']].map(([v, l]) => `<option value="${v}" ${W.organ === v ? 'selected' : ''}>${l}</option>`).join('')}</select>`)}
        <label class="dc-unk"><input type="checkbox" name="registered" ${W.registered ? 'checked' : ''}> I’m on my country’s donor register</label>
        ${f('aft-first', 'Who should be told first', t('first', 'Name and how to reach them'))}
        ${f('aft-docs', 'Where my will and papers are', t('docs', 'e.g. with my solicitor, top drawer'))}
        ${f('aft-ceremony', 'The ceremony I’d like', t('ceremony', 'Place, music, readings, who leads it'))}
        ${f('aft-rest', 'Where my remains or ashes should go', t('rest', ''))}
        ${f('aft-other', 'Anything else', t('other', ''))}
        <div class="form-end"><button class="btn">Save my wishes</button>${read() ? '<button type="button" class="btn ghost" data-act="aft-print">Print</button>' : ''}</div></form>
      ${read() ? '<p class="fine"><button class="link small" data-act="aft-del">Delete my wishes from this device</button></p>' : ''}
      <p class="fine">An advance directive covers the care you want before death; ask your doctor or local health service how to make one where you live.</p></section>`;
  }

  /* ── sources ── */
  function sources() {
    return `<section class="card"><div class="card-h"><h2>Sources</h2></div><ol class="small aft-src">
      <li>ICRC, PAHO, WHO and IFRC. <i>Management of Dead Bodies after Disasters: A Field Manual for First Responders</i>, 2nd edition, 2016.</li>
      <li>World Health Organization. <i>Infection prevention and control for the safe management of a dead body in the context of COVID-19</i>, interim guidance, 2020.</li>
      <li>US Federal Trade Commission. <i>The FTC Funeral Rule</i> (16 CFR Part 453).</li>
      <li>Congregation for the Doctrine of the Faith. <i>Ad resurgendum cum Christo</i>, on burial and the conservation of ashes, 2016.</li>
      <li>Washington State Senate Bill 5001 (2019): natural organic reduction and alkaline hydrolysis.</li>
      <li>The timings of changes after death follow Doctor mode’s <a href="#doctor">Cell to corpse</a> tab and its sources.</li></ol>
      <p class="fine">Faith summaries describe widely published practice in each tradition and aren’t religious rulings. This page is general guidance, not legal advice: rules differ by country, state and county.</p></section>`;
  }

  OS.register('afterdeath', {
    title: 'After death', icon: 'family',
    render() {
      const body = { hours, care, options, faith, wishes, sources }[A.tab]();
      return `${OS.ui.head('Care and dignity', 'After death', 'What to do in the first hours, how to care for the body, the choices for laying someone to rest, how faiths honour the dead, and your own wishes.')}
        <div class="seg kt-tabs" role="tablist" aria-label="After death">${TABS.map(([k, l]) => `<button role="tab" class="${A.tab === k ? 'on' : ''}" aria-selected="${A.tab === k}" data-act="aft-tab" data-t="${k}">${l}</button>`).join('')}</div>
        <div class="aft">${body}</div>`;
    }
  });
  OS.act('aft-tab', (el) => { A.tab = TABS.some(([k]) => k === el.dataset.t) ? el.dataset.t : 'hours'; OS.render(); const m = document.getElementById('main'); if (m) m.scrollTop = 0; });
  OS.act('aft-faith', (el) => { A.faith = el.dataset.k; OS.render(); });
  OS.act('aft-save', (f) => {
    const E = f.elements, W = { at: new Date().toISOString(), registered: E.registered.checked };
    ['body', 'faith', 'rites', 'organ', 'first', 'docs', 'ceremony', 'rest', 'other'].forEach((k) => { const v = String(E[k].value || '').trim().slice(0, 200); if (v) W[k] = v; });
    write(W); OS.render(); OS.toast('Your wishes are saved on this device');
  });
  OS.act('aft-print', () => { try { window.print(); } catch { /* not available */ } });
  OS.act('aft-del', () => { write(null); OS.render(); OS.toast('Your wishes were deleted from this device'); });
  OS.afterdeath = { read };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — FACILITY OS: Myo for hospitals, clinics, therapy and rehab centers, wellness centers, gyms and clubs ═══
   For the staff who run a facility. Five tabs:
   · Setup         the facility's type, size, hours and services. The type chooses which Myo tools, integrations and
                   compliance items apply (hospital, clinic, therapy and rehab, wellness or spa, gym or club, sports
                   team, longevity clinic, employer)
   · Recovery suite an equipment register (12 modalities: hyperbaric, cryotherapy, cold plunge, sauna, infrared,
                   contrast, red light, compression, percussion, float, PEMF, hot tub) with cleaning and service dates,
                   a live board with session timers against each modality's usual limit, and session logging
   · Members       a roster kept on this device, each member's safety screen (19 questions → for each modality: clear,
                   staff check, a clinician's OK first, or not today), rescreening every 90 days, and the link to the
                   member's own Myo: an integration key the member creates (Integrations › API, scope sessions:write
                   and optionally observations:write), so each logged session, with any vitals taken, goes straight
                   into the member's Myo through the Ingest API (supabase/functions/ingest)
   · Integrations  what connects today and what is planned, for each kind of facility: member link, sessions and vitals
                   in, FHIR R4, HL7 v2 and CSV in, SMART on FHIR record connect, FHIR export, webhooks out, wearables,
                   Bluetooth, Microsoft 365, booking systems, EHR write-back, shared facility accounts (built in)
   · Reports       sessions and minutes by modality, use of each unit against open hours, before-and-after ratings,
                   screening outcomes, a safety incident log, and CSV export
   A screening aid and an operations log, not a medical assessment: the facility's protocols and a clinician's judgment
   come first. Web only (left out of the app-store builds).
   Where records live
   · This device only (localStorage "myo-facility"), until the facility signs in and creates a facility account.
   · A shared facility account (supabase/migrations/20261219120000_facility_accounts.sql): owners, managers and staff
     signed in with their Myo accounts share one roster, board and log. Each device keeps a copy
     (localStorage "myo-facility@<id>") and syncs record by record: every change is sent at once through facility_put
     (queued in "myo-facility-q@<id>" while offline), and changes from other staff are pulled through facility_pull every
     15 seconds while the page is open. The newest write of a record wins; a record with an unsent local change isn't
     overwritten by a pull. Owners and managers change the setup and the staff list; every staff change is audited. */
(function () {
  'use strict';
  const { esc, icon, pill, dayKey, addDays, fmtDate, uid } = OS;
  const KEY = 'myo-facility';
  const EMPTY = () => ({ profile: {}, units: [], members: [], sessions: [], incidents: [], active: [] });
  const ls = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch { return null; } return null; };
  // the facility account in use on this device (null: this device only)
  const FA = { cur: ls('myo-facility-cur') || null, list: null, staff: null, role: null, name: '', err: '', busy: '', lastPull: null, syncAt: null, timer: null, confirm: null };
  const keyOf = () => (FA.cur ? `${KEY}@${FA.cur}` : KEY);
  const read = () => { try { return Object.assign(EMPTY(), JSON.parse(ls(keyOf()) || 'null') || {}); } catch { return EMPTY(); } };
  const write = (d) => { try { localStorage.setItem(keyOf(), JSON.stringify(d)); } catch { OS.toast('This browser couldn’t save. Check its storage settings.'); } };
  const edit = (fn) => { const before = read(), d = read(); fn(d); write(d); OS.render(); if (FA.cur) share(before, d); };
  const F = { tab: 'setup', screenFor: null, endFor: null, memberOpen: null, keyFor: null };

  /* ── sync with a shared facility account ── */
  const KINDS = { unit: 'units', member: 'members', session: 'sessions', incident: 'incidents', active: 'active' };
  // what changed between two copies of the records: one {kind, id, data, deleted} per added, changed or removed record
  function diff(a, b) {
    const out = [];
    Object.entries(KINDS).forEach(([kind, k]) => {
      const A = new Map((a[k] || []).map((x) => [x.id, x])), B = new Map((b[k] || []).map((x) => [x.id, x]));
      B.forEach((x, id) => { if (!A.has(id) || JSON.stringify(A.get(id)) !== JSON.stringify(x)) out.push({ kind, id, data: x, deleted: false }); });
      A.forEach((x, id) => { if (!B.has(id)) out.push({ kind, id, data: x, deleted: true }); });
    });
    return out;
  }
  // records pulled from the account, applied to the device copy; records with an unsent local change are left alone
  function applyRows(d, rows, pending = new Set()) {
    rows.forEach((r) => {
      const k = KINDS[r.kind]; if (!k || pending.has(`${r.kind}:${r.id}`)) return;
      const list = d[k] = d[k] || [], i = list.findIndex((x) => x.id === r.id);
      if (r.deleted) { if (i >= 0) list.splice(i, 1); }
      else { const x = { ...r.data, id: r.id }; if (i >= 0) list[i] = x; else list.push(x); }
    });
    return d;
  }
  const qKey = () => `myo-facility-q@${FA.cur}`;
  const queue = () => { try { return JSON.parse(ls(qKey()) || '[]'); } catch { return []; } };
  const signedIn = () => !!(OS.auth && OS.auth.user);
  const rpc = async (name, args) => { const r = OS.auth && OS.auth.rpc ? await OS.auth.rpc(name, args) : { data: null, error: 'Sign in first.' }; if (r.error && /switched on/.test(r.error)) r.error = 'Shared facility accounts aren’t switched on for this Myo project yet (the facility_accounts migration needs deploying).'; return r; };
  function share(before, after) {
    const ch = diff(before, after); if (!ch.length && JSON.stringify(before.profile) === JSON.stringify(after.profile)) return;
    if (ch.length) { const q = queue().filter((x) => !ch.some((c) => c.kind === x.kind && c.id === x.id)).concat(ch); ls(qKey(), JSON.stringify(q.slice(-5000))); }
    if (JSON.stringify(before.profile) !== JSON.stringify(after.profile) && ['owner', 'manager'].includes(FA.role)) rpc('facility_set_profile', { p_facility: FA.cur, p_name: after.profile.name || FA.name || 'Facility', p_profile: after.profile }).then((r) => { if (r.error) { FA.err = r.error; paint(); } else FA.name = after.profile.name || FA.name; });
    flush();
  }
  async function flush() {
    if (!FA.cur || !signedIn() || FA.busy === 'flush') return;
    let q = queue(); if (!q.length) return;
    FA.busy = 'flush';
    try {
      while (q.length) {
        const batch = q.slice(0, 500), r = await rpc('facility_put', { p_facility: FA.cur, p_items: batch });
        if (r.error) { FA.err = r.error; break; }
        q = queue().filter((x) => !batch.some((b) => b.kind === x.kind && b.id === x.id && JSON.stringify(b) === JSON.stringify(x))); ls(qKey(), JSON.stringify(q));
        FA.err = ''; FA.syncAt = Date.now();
      }
    } finally { FA.busy = ''; paint(); }
  }
  async function pull() {
    if (!FA.cur || !signedIn() || FA.busy) return;
    FA.busy = 'pull';
    try {
      await flush(); FA.busy = 'pull';
      const since = FA.lastPull ? new Date(Date.parse(FA.lastPull) - 30000).toISOString() : null;
      const r = await rpc('facility_pull', { p_facility: FA.cur, p_since: since });
      if (r.error) { FA.err = r.error; return; }
      const rows = r.data || [], pending = new Set(queue().map((x) => `${x.kind}:${x.id}`));
      if (rows.length) { const d = applyRows(read(), rows, pending); write(d); FA.lastPull = rows.reduce((m, x) => (x.updated_at > m ? x.updated_at : m), FA.lastPull || ''); ls(`myo-facility-t@${FA.cur}`, FA.lastPull); }
      FA.err = ''; FA.syncAt = Date.now();
      if (rows.length && OS.current === 'facility' && !F.endFor && !F.screenFor && !F.keyFor) OS.render(); else paint();
    } finally { FA.busy = ''; }
  }
  async function loadAccount() {
    if (!signedIn()) { FA.list = null; return; }
    const r = await rpc('my_facilities');
    if (r.error) { FA.err = r.error; FA.list = []; return paint(); }
    FA.list = r.data || []; FA.err = '';
    const me = FA.list.find((x) => x.id === FA.cur);
    if (FA.cur && !me) { FA.cur = null; ls('myo-facility-cur', null); }   // removed from the facility, or it was deleted
    if (me) { FA.role = me.role; FA.name = me.name; FA.lastPull = FA.lastPull || ls(`myo-facility-t@${FA.cur}`) || null; const d = read(); if (me.profile && Object.keys(me.profile).length) { d.profile = { ...me.profile, name: me.name }; write(d); } const s = await rpc('facility_staff_list', { p_facility: FA.cur }); FA.staff = s.error ? [] : s.data || []; }
    if (OS.current === 'facility') OS.render();
  }
  // repaint the account line without losing what someone is typing
  function paint() { const el = document.getElementById('fac-acct-line'); if (el) el.innerHTML = acctLine(); }
  const ago = (t) => { if (!t) return ''; const s = Math.round((Date.now() - t) / 1000); return s < 10 ? 'just now' : s < 60 ? `${s} s ago` : `${Math.round(s / 60)} min ago`; };
  function acctLine() {
    if (!FA.cur) return `Kept in this browser only. ${signedIn() ? 'Create a facility account on the Setup tab to share it with your staff.' : 'Sign in, then create a facility account on the Setup tab to share it with your staff.'}`;
    const q = queue().length;
    return `<b>${esc(FA.name || 'Facility account')}</b> · shared with ${FA.staff ? FA.staff.length : '…'} staff · you’re ${esc(FA.role || '')} · ${FA.err ? `<span class="acct-err">${esc(FA.err)}</span>` : q ? `${q} change${q === 1 ? '' : 's'} waiting to sync` : FA.syncAt ? `synced ${ago(FA.syncAt)}` : 'syncing…'}`;
  }

  /* ── facility types: what each one uses ── */
  const TYPES = [
    ['hospital', 'Hospital or health system', ['adopt', 'record', 'report', 'care', 'doctor', 'cases', 'pt', 'surgery'], ['fhirIn', 'hl7In', 'smart', 'fhirOut', 'memberLink', 'vitals', 'ehrWrite', 'accounts']],
    ['clinic', 'Clinic or practice', ['record', 'report', 'care', 'cases', 'adopt', 'scorecard', 'cancer'], ['fhirIn', 'hl7In', 'smart', 'fhirOut', 'memberLink', 'vitals', 'csvIn', 'webhooks', 'ehrWrite', 'accounts']],
    ['rehab', 'Therapy and rehab center', ['pt', 'exercises', 'ar', 'symmetry', 'neuromotor', 'surgery', 'function'], ['memberLink', 'sessions', 'vitals', 'smart', 'fhirOut', 'csvIn', 'ble', 'booking', 'accounts']],
    ['wellness', 'Wellness center, spa or recovery studio', ['techlab', 'recovery', 'scorecard', 'wbscan', 'practice', 'consult'], ['memberLink', 'sessions', 'vitals', 'wearables', 'webhooks', 'csvIn', 'booking', 'office', 'accounts']],
    ['gym', 'Gym, fitness club or studio', ['training', 'exercises', 'ar', 'machines', 'gym', 'athlete', 'techlab'], ['memberLink', 'sessions', 'wearables', 'ble', 'booking', 'csvIn', 'office', 'accounts']],
    ['team', 'Sports team or performance center', ['athlete', 'neuromotor', 'symmetry', 'dashboard', 'training', 'techlab'], ['memberLink', 'sessions', 'vitals', 'wearables', 'ble', 'webhooks', 'csvIn', 'accounts']],
    ['longevity', 'Longevity or concierge clinic', ['consult', 'scorecard', 'dna', 'longevity', 'wbscan', 'record'], ['memberLink', 'vitals', 'fhirIn', 'smart', 'fhirOut', 'webhooks', 'wearables', 'ehrWrite', 'accounts']],
    ['employer', 'Employer or corporate wellness', ['whole', 'practice', 'mind', 'techlab', 'secretary'], ['wearables', 'webhooks', 'csvIn', 'office', 'accounts']],
    ['other', 'Something else', ['techlab', 'recovery', 'record', 'report'], ['memberLink', 'sessions', 'vitals', 'csvIn', 'webhooks', 'accounts']]
  ];
  const typeOf = (k) => TYPES.find((t) => t[0] === k) || null;

  /* ── modalities: [key, name, Ingest API session kind, usual limit in minutes, setup note] ── */
  const MODS = [
    ['hbot', 'Hyperbaric chamber', 'hbot', 90, 'Mild soft chambers run near 1.3 atmospheres; medical hard-shell chambers 2.0–3.0 under a physician. A trained operator stays with every session; follow NFPA 99 chapter 14 where it applies.'],
    ['cryo', 'Whole-body cryotherapy', 'cryo', 3, 'About −110 to −140 °C for 2–3 minutes. Dry skin, gloves, socks and ear cover. Nitrogen-cooled chambers need oxygen monitoring. No FDA clearance for medical use.'],
    ['plunge', 'Cold plunge', 'plunge', 10, 'Usually 10–15 °C for 2–5 minutes. Never alone; a handhold and a timer in view. Cold shock makes the first minute the riskiest.'],
    ['sauna', 'Sauna', 'sauna', 20, 'Usually 80–100 °C, 5–20 minutes a round, with water and a cool-down between rounds. No alcohol before.'],
    ['infrared', 'Infrared sauna', 'infrared', 45, 'Lower air temperature, longer sessions; the same heat precautions.'],
    ['contrast', 'Contrast (heat and cold)', 'contrast', 45, 'Rounds of heat and cold: both sets of precautions apply.'],
    ['redlight', 'Red light / photobiomodulation', 'redlight', 20, 'Eye protection for everyone in the room. Dose by the maker’s manual.'],
    ['compression', 'Compression boots', 'compression', 60, 'Start at low pressure. Never over a suspected clot, open wound or recent fracture.'],
    ['percussion', 'Percussion or massage device', 'percussion', 20, 'Not over bruises, varicose veins, bones or recent surgery.'],
    ['float', 'Float tank', 'float', 90, 'Water sanitation under your local health code; a way to call staff from inside.'],
    ['pemf', 'PEMF mat or device', 'pemf', 30, 'Not with implanted electronic devices or in pregnancy.'],
    ['bath', 'Hot tub or hot bath', 'bath', 20, 'Usually 37–40 °C; the heat precautions apply.']
  ];
  const modOf = (k) => MODS.find((m) => m[0] === k) || null;

  /* ── the safety screen: 19 questions, and for each modality whether a yes means
        c = a clinician's OK first, t = not today, s = a staff check (adjust, supervise) ── */
  const Q = [
    ['heart', 'Heart disease, a heart rhythm problem, or a heart attack or stroke in the last 6 months'],
    ['bp', 'High blood pressure that isn’t controlled'],
    ['implant', 'A pacemaker, defibrillator or other implanted electronic device'],
    ['preg', 'Pregnant, or might be'],
    ['lung', 'Lung disease (such as COPD or emphysema), or a collapsed lung ever'],
    ['ears', 'A cold, blocked sinuses or an ear problem today, or ear surgery in the last 3 months'],
    ['seiz', 'Epilepsy or seizures'],
    ['cold', 'Raynaud’s, a cold allergy (cold urticaria) or cryoglobulinaemia'],
    ['clot', 'A blood clot (DVT) now or in the last 6 months, or leg swelling from heart failure'],
    ['pad', 'Poor circulation in the legs (peripheral artery disease)'],
    ['neuro', 'Numbness in the hands or feet (neuropathy)'],
    ['skin', 'Open wounds, burns, a skin infection, or a tattoo in the last 2 weeks'],
    ['photo', 'A light-sensitive condition (such as lupus) or a medicine that makes skin sensitive to light'],
    ['blood', 'Blood thinners or a bleeding disorder'],
    ['surg', 'Surgery in the last 6 weeks'],
    ['meds', 'Bleomycin ever, or cisplatin, doxorubicin or disulfiram now'],
    ['faint', 'Fainting with heat or standing up, or low blood pressure'],
    ['claus', 'Fear of enclosed spaces'],
    ['today', 'Feeling unwell or feverish today, or alcohol in the last 12 hours']
  ];
  const RULES = {
    hbot: { heart: 'c', lung: 'c', ears: 't', seiz: 'c', implant: 'c', preg: 'c', meds: 'c', surg: 'c', claus: 's', today: 't' },
    cryo: { heart: 'c', bp: 'c', cold: 'c', preg: 'c', clot: 'c', pad: 'c', neuro: 's', skin: 't', seiz: 's', implant: 's', claus: 's', today: 't', surg: 's' },
    plunge: { heart: 'c', bp: 'c', cold: 'c', preg: 'c', pad: 's', neuro: 's', skin: 't', seiz: 's', surg: 's', today: 't' },
    sauna: { heart: 'c', bp: 'c', preg: 'c', faint: 's', neuro: 's', skin: 's', seiz: 's', surg: 'c', today: 't' },
    infrared: { heart: 'c', bp: 'c', preg: 'c', faint: 's', neuro: 's', skin: 's', seiz: 's', photo: 's', surg: 'c', today: 't' },
    contrast: { heart: 'c', bp: 'c', cold: 'c', preg: 'c', clot: 's', pad: 'c', faint: 's', neuro: 's', skin: 't', seiz: 's', surg: 'c', today: 't' },
    redlight: { photo: 'c', preg: 's', seiz: 's', skin: 's' },
    compression: { clot: 'c', pad: 'c', heart: 'c', skin: 't', surg: 'c', neuro: 's', blood: 's', preg: 's' },
    percussion: { clot: 'c', blood: 's', skin: 't', surg: 's', neuro: 's', implant: 's' },
    float: { seiz: 'c', skin: 't', claus: 's', today: 't', faint: 's' },
    pemf: { implant: 'c', preg: 'c', seiz: 's' },
    bath: { heart: 'c', bp: 'c', preg: 'c', faint: 's', skin: 't', seiz: 's', surg: 'c', today: 't' }
  };
  const RANK = { clear: 0, s: 1, t: 2, c: 3 };
  const OUT = { clear: ['good', 'Clear'], s: ['warn', 'Staff check first'], t: ['muted', 'Not today'], c: ['bad', 'Clinician’s OK first'] };
  const RESCREEN_DAYS = 90;
  // one member's result for one modality: the strictest answer wins; a clinician's written OK lifts 'c'
  function verdict(m, mod) {
    const sc = m && m.screen; if (!sc || !sc.at) return { k: 'none', why: [] };
    const R = RULES[mod] || {}, why = Q.filter(([q]) => sc.a && sc.a[q] && R[q]).map(([q, l]) => ({ q, l, r: R[q] }));
    let k = why.reduce((w, x) => (RANK[x.r] > RANK[w] ? x.r : w), 'clear');
    if (k === 'c' && sc.cleared && sc.cleared[mod]) k = why.some((x) => x.r === 't') ? 't' : why.some((x) => x.r === 's') ? 's' : 'clear';
    return { k, why };
  }
  const screenDue = (m) => !m.screen || !m.screen.at || m.screen.at < dayKey(addDays(new Date(), -RESCREEN_DAYS));

  /* ── the link to the member's own Myo: the Ingest API with the member's key ── */
  const ingestBase = () => { const g = window.MYO_CONFIG || {}; const b = g.ingestApi || (OS.auth && OS.auth.url ? OS.auth.url.replace(/\/+$/, '') + '/functions/v1/ingest' : ''); return b.replace(/\/+$/, ''); };
  const validKey = (k) => /^myo_ik_[A-Za-z0-9_-]{16,}$/.test(String(k || '').trim());
  const mask = (k) => (k ? `${k.slice(0, 10)}…${k.slice(-4)}` : '');
  // the exact payloads the server accepts (supabase/functions/ingest/normalize.ts: fromMyo, SESSION_KINDS, VITALS)
  function payloads(fac, x) {
    const mod = modOf(x.mod), unit = (fac.units || []).find((u) => u.id === x.unit), src = { vendor: (fac.profile && fac.profile.name) || 'Facility', device: (unit && unit.label) || mod[1] };
    const session = { type: 'session', kind: mod[2], minutes: Math.max(1, Math.min(600, Math.round(x.min))), device: src.device, start: x.start, source: src };
    const V = x.vitals || {}, at = x.start, obs = [['hr', 'bpm'], ['sys', 'mmHg'], ['dia', 'mmHg'], ['spo2', '%'], ['weight', 'kg']].filter(([k]) => Number.isFinite(+V[k]) && V[k] !== '' && V[k] != null)
      .map(([k, u]) => ({ type: 'observation', code: { system: 'myo', code: k }, value: +V[k], unit: u, at, source: src }));
    return { session, obs };
  }
  async function send(fac, x, m) {
    const base = ingestBase();
    if (!base) return { ok: false, msg: 'This copy of Myo has no Ingest API address.' };
    if (!m || !validKey(m.key)) return { ok: false, msg: 'No integration key for this member.' };
    const P = payloads(fac, x), H = { 'Content-Type': 'application/json', Authorization: `Bearer ${m.key.trim()}` };
    try {
      const r = await fetch(`${base}/v1/sessions`, { method: 'POST', headers: { ...H, 'Idempotency-Key': `fac-${x.id}` }, body: JSON.stringify(P.session) });
      if (r.status === 401) return { ok: false, msg: 'The member’s key was not accepted (revoked or mistyped).' };
      if (r.status === 403) return { ok: false, msg: 'The member’s key can’t send sessions: they need to give it the sessions:write permission.' };
      if (!r.ok) return { ok: false, msg: `The Ingest API answered ${r.status}.` };
      let vit = '';
      if (P.obs.length) { const o = await fetch(`${base}/v1/observations`, { method: 'POST', headers: { ...H, 'Idempotency-Key': `fac-${x.id}-v` }, body: JSON.stringify({ items: P.obs }) }); vit = o.ok ? ' with vitals' : o.status === 403 ? ' (vitals need the observations:write permission)' : ` (vitals: ${o.status})`; }
      return { ok: true, msg: `Sent to the member’s Myo${vit}` };
    } catch (e) { return { ok: false, msg: /fetch/i.test(String(e && e.message)) ? 'Couldn’t reach the Ingest API from this address. It accepts calls from Myo’s own website.' : String(e && e.message || e) }; }
  }

  /* ── integrations: [key, name, standard or route, status, how] ── */
  const INTEG = {
    memberLink: ['Member link', 'Ingest API integration key, chosen permissions', 'live', 'The member creates a key in Integrations › API and gives it to you; they can revoke it any time.'],
    sessions: ['Sessions into the member’s Myo', 'POST /v1/sessions', 'live', 'Every session you log here can go straight to the member’s Recovery page.'],
    vitals: ['Vitals into the member’s Myo', 'POST /v1/observations (heart rate, blood pressure, SpO₂, weight, body fat)', 'live', 'Readings taken at your front desk or before a session.'],
    fhirIn: ['Results from your systems', 'FHIR R4 Observation or Bundle → POST /v1/fhir', 'live', 'Lab and vital results mapped by LOINC; patient demographics are never read.'],
    hl7In: ['HL7 v2 results', 'ORU^R01 → POST /v1/hl7', 'live', 'Numeric results only; identifying segments are never read.'],
    csvIn: ['Spreadsheet uploads', 'CSV: date, code, value, unit; or date, kind, minutes → POST /v1/csv', 'live', 'For systems with no API: export a CSV, post it with the member’s key.'],
    smart: ['The member brings their hospital record', 'SMART on FHIR (patient app launch)', 'live', 'From Myo for organizations › Connect a record. Read-only; the member signs in on the portal.'],
    fhirOut: ['The member shares their record with you', 'FHIR R4 Bundle export, printable report', 'live', 'The member downloads it from Myo and sends it to you.'],
    webhooks: ['Events from the member’s Myo', 'Signed webhooks: session.logged, score.updated, marker.out_of_range', 'live', 'The member subscribes your HTTPS endpoint; HMAC-SHA256 signatures.'],
    wearables: ['Wearables and phone health', 'Oura, WHOOP, Apple Health, Health Connect', 'live', 'On the member’s side; their readiness and sleep reach you through what they share.'],
    ble: ['Bluetooth sensors', 'Heart-rate straps and standard health devices (Web Bluetooth)', 'live', 'Live readings on the member’s device during a session.'],
    office: ['Microsoft 365 files', 'Excel, Word, PowerPoint, Outlook', 'live', 'Import and export from Myo › Microsoft 365 files; CSV exports from this page.'],
    booking: ['Booking and membership systems', 'Your scheduler or club software', 'planned', 'Today: export a roster CSV and log sessions here. A direct connection needs that vendor’s API program.'],
    ehrWrite: ['Writing back to your EHR', 'Epic, Oracle Health and others', 'not', 'Not offered: needs each vendor’s program and a business associate agreement, which Myo doesn’t have yet.'],
    accounts: ['Shared facility accounts', 'Owners, managers and staff, each signed in with their own Myo account', 'live', 'On Setup: create the account and add staff by email; every device stays in sync and staff changes are recorded. Single sign-on with your company directory is planned.']
  };
  const ST = { live: ['good', 'Works today'], planned: ['warn', 'Planned'], not: ['muted', 'Not offered'] };

  /* ── compliance: general items, by type ── */
  const COMPLY = [
    ['all', 'Myo is a wellness and operations tool. It doesn’t diagnose, treat or clear anyone medically; your protocols and clinicians do.'],
    ['all', 'Records on this page stay in this browser. Use a device only staff can open, lock it, and erase the data when you stop using it.'],
    ['clinical', 'Health data you hold may fall under HIPAA (US), GDPR (EU, UK) or local law. Myo can’t yet sign a business associate agreement, so don’t use it as your system of record for patient data.'],
    ['hbot', 'Hyperbaric: chambers under NFPA 99 chapter 14 where it applies, a trained operator at every session (for example a Certified Hyperbaric Technologist), and a physician for medical treatment.'],
    ['cryo', 'Cryotherapy: staff present for every session, strict time limits, and oxygen monitoring for nitrogen-cooled chambers. Whole-body cryotherapy has no FDA clearance for medical use.'],
    ['heat', 'Heat and cold: posted temperatures and limits, an emergency stop or call button, never alone in a plunge, and water to drink.'],
    ['float', 'Float and hot tubs: water treated and tested under your local health code.'],
    ['gym', 'Gyms and clubs: an AED on site and staff trained in CPR.']
  ];

  /* ── tabs ── */
  const TABS = [['setup', 'Setup'], ['suite', 'Recovery suite'], ['members', 'Members'], ['integ', 'Integrations'], ['reports', 'Reports']];
  const f = (id, label, input, why = '') => `<label class="field" for="${id}"><span>${label}</span>${input}${why ? `<small class="su-why">${esc(why)}</small>` : ''}</label>`;
  const mins = (a, b) => Math.max(0, (new Date(b) - new Date(a)) / 60000);
  const hm = (m) => `${Math.floor(m)}:${String(Math.round((m % 1) * 60)).padStart(2, '0')}`;

  function setup(d) {
    const P = d.profile, T = typeOf(P.type), sv = new Set(P.services || []);
    const comply = COMPLY.filter(([w]) => w === 'all' || (w === 'clinical' && ['hospital', 'clinic', 'rehab', 'longevity'].includes(P.type)) || (w === 'gym' && ['gym', 'team'].includes(P.type))
      || (w === 'hbot' && sv.has('hbot')) || (w === 'cryo' && sv.has('cryo')) || (w === 'heat' && ['sauna', 'plunge', 'infrared', 'contrast', 'bath'].some((k) => sv.has(k))) || (w === 'float' && (sv.has('float') || sv.has('bath'))));
    const ro = FA.cur && FA.role === 'staff';
    return `${account(d)}<section class="card"><div class="card-h"><h2>Your facility</h2>${T ? pill('good', T[1]) : pill('muted', 'Not set up')}</div>
        ${ro ? '<p class="small muted">Owners and managers change the setup.</p>' : ''}
        <form data-submit="fac-profile" class="form-grid"><fieldset class="fac-fs" ${ro ? 'disabled' : ''}>
          ${f('fac-name', 'Name', `<input id="fac-name" name="name" maxlength="80" value="${esc(P.name || '')}" autocomplete="organization">`)}
          ${f('fac-type', 'Kind of facility', `<select id="fac-type" name="type"><option value="">Choose…</option>${TYPES.map(([k, l]) => `<option value="${k}" ${P.type === k ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>`)}
          ${f('fac-size', 'Members, clients or patients', `<input id="fac-size" name="size" type="number" min="0" max="1000000" value="${esc(P.size ?? '')}">`)}
          ${f('fac-hours', 'Open hours a day', `<input id="fac-hours" name="hours" type="number" min="1" max="24" step="0.5" value="${esc(P.hours ?? 12)}">`, 'Used to work out how busy each unit is.')}
          ${f('fac-price', 'Average price of a session (optional)', `<input id="fac-price" name="price" type="number" min="0" step="1" value="${esc(P.price ?? '')}">`)}
          <fieldset class="fac-svc"><legend>Recovery services you offer</legend>${MODS.map(([k, n]) => `<label><input type="checkbox" name="svc" value="${k}" ${sv.has(k) ? 'checked' : ''}> ${esc(n)}</label>`).join('')}</fieldset>
          <div class="form-end"><button class="btn">Save</button></div></fieldset></form></section>
      ${T ? `<div class="grid g-2"><section class="card"><div class="card-h"><h2>Myo tools for a ${esc(T[1].toLowerCase())}</h2></div>
          <ul class="su-tools">${T[2].filter((r) => OS.views[r]).map((r) => `<li><a href="#${r}"><span class="su-ic">${icon(OS.views[r].icon, 18)}</span><span><b>${esc(OS.views[r].title)}</b><span class="small muted block">${esc((OS.navDesc || {})[r] || '')}</span></span></a></li>`).join('')}</ul></section>
        <section class="card"><div class="card-h"><h2>Before you start</h2><span class="muted small">General points, not legal advice</span></div>
          <ul class="aft-list">${comply.map(([, t]) => `<li>${esc(t)}</li>`).join('')}</ul></section></div>` : ''}`;
  }

  function account(d) {
    const head = (pillHtml) => `<div class="card-h"><h2>Facility account</h2>${pillHtml}</div>`;
    if (!OS.auth) return '';
    if (!signedIn()) return `<section class="card fac-acct">${head(pill('muted', 'This device only'))}<p class="small">To share this facility with your staff, sign in with your Myo account, then create a facility account. Everyone you add signs in with their own Myo account and sees the same board, members and log.</p><div class="row"><button class="btn sm" data-act="fac-signin">Sign in</button></div></section>`;
    if (FA.list === null) return `<section class="card fac-acct">${head(pill('muted', 'Checking'))}<p class="small muted">Looking for your facility accounts…</p></section>`;
    const others = FA.list.filter((x) => x.id !== FA.cur);
    const pick = FA.list.length ? `<ul class="fac-flist">${FA.list.map((x) => `<li class="${x.id === FA.cur ? 'is-on' : ''}"><span><b>${esc(x.name)}</b><span class="small muted block">You’re ${esc(x.role)} · ${x.staff} staff</span></span>${x.id === FA.cur ? pill('good', 'Open on this device') : `<button class="btn ghost sm" data-act="fac-open" data-id="${esc(x.id)}">Open</button>`}</li>`).join('')}${FA.cur ? '<li><span class="small">Work on this device only instead</span><button class="link small" data-act="fac-open" data-id="">Switch</button></li>' : ''}</ul>` : '';
    if (!FA.cur) {
      const has = d.units.length + d.members.length + d.sessions.length;
      return `<section class="card fac-acct">${head(pill('muted', 'This device only'))}${FA.err ? `<p class="acct-err">${esc(FA.err)}</p>` : ''}${pick}
        <form data-submit="fac-create" class="row fac-add"><label class="field" for="fac-new-name"><span>Create a facility account</span><input id="fac-new-name" name="name" maxlength="80" required value="${esc(d.profile.name || '')}" placeholder="Your facility’s name"></label><button class="btn sm" ${FA.busy ? 'disabled' : ''}>Create</button></form>
        <p class="fine">You become its owner and can add managers and staff by the email of their Myo account. ${has ? `This device’s ${d.units.length} units, ${d.members.length} members and ${d.sessions.length} sessions are copied into it.` : ''} Joining someone else’s? Ask an owner or manager to add the email you signed in with.</p></section>`;
    }
    const me = OS.auth.user && OS.auth.user.id, canAdd = ['owner', 'manager'].includes(FA.role);
    const roles = FA.role === 'owner' ? [['staff', 'Staff'], ['manager', 'Manager'], ['owner', 'Owner']] : [['staff', 'Staff']];
    const staff = FA.staff || [];
    const conf = FA.confirm === 'delete' ? `<div class="confirm" role="group" aria-label="Delete facility"><p><b>Delete ${esc(FA.name)} and every record in it, for every staff member?</b> This can’t be undone. Export the CSVs on Reports first if you need them.</p><div class="row"><button class="btn danger" data-act="fac-del-go">Delete the facility</button><button class="btn ghost" data-act="fac-del-cancel">Keep it</button></div></div>` : '';
    return `<section class="card fac-acct">${head(pill('good', `Shared · you’re ${esc(FA.role || '')}`))}${FA.err ? `<p class="acct-err">${esc(FA.err)}</p>` : ''}${others.length ? pick : ''}
      <h3 class="dc-h3">Staff at ${esc(FA.name)}</h3>
      <ul class="fac-staff">${staff.map((x) => `<li><span><b>${esc(x.email || 'Member')}</b>${x.user_id === me ? ' <span class="small muted">(you)</span>' : ''}</span>${pill(x.role === 'owner' ? 'good' : 'muted', x.role)}${x.user_id === me ? `<button class="link small" data-act="fac-leave">Leave</button>` : (FA.role === 'owner' || (FA.role === 'manager' && x.role === 'staff')) ? `<button class="link small" data-act="fac-rm" data-id="${esc(x.user_id)}">Remove</button>` : ''}</li>`).join('')}</ul>
      ${canAdd ? `<form data-submit="fac-add-staff" class="row fac-add"><label class="field" for="fac-st-email"><span>Add someone by the email of their Myo account</span><input id="fac-st-email" name="email" type="email" required autocomplete="off" spellcheck="false" placeholder="name@yourclub.com"></label><label class="field" for="fac-st-role"><span>Role</span><select id="fac-st-role" name="role">${roles.map(([v, l]) => `<option value="${v}">${l}</option>`).join('')}</select></label><button class="btn sm">Add</button></form>
        <p class="fine">Owners manage everything; managers add and remove staff and change the setup; staff run the board, members and log. They need a Myo account first: they sign in once, then you add them. Staff changes are recorded.</p>` : '<p class="fine">Owners and managers add and remove staff.</p>'}
      <div class="row">${FA.role === 'owner' ? '<button class="link small" data-act="fac-del-ask">Delete this facility</button>' : ''}</div>${conf}</section>`;
  }

  function suite(d) {
    const now = Date.now(), active = d.active || [];
    const unitRow = (u) => {
      const M = modOf(u.mod), run = active.find((a) => a.unit === u.id), mem = run && d.members.find((m) => m.id === run.member);
      const cleanDue = !u.cleaned || u.cleaned < dayKey(), svcDue = u.due && u.due <= dayKey();
      const state = u.status === 'out' ? pill('muted', 'Out of service') : run ? pill('warn', 'In use') : pill('good', 'Free');
      const el = run ? mins(run.start, now) : 0, over = run && el > (u.max || M[3]);
      return `<li class="fac-unit ${run ? 'is-run' : ''} ${over ? 'is-over' : ''}"><div class="fac-u-h"><b>${esc(u.label)}</b><span class="small muted">${esc(M[1])} · limit ${u.max || M[3]} min</span>${state}</div>
        ${run ? `<div class="fac-run"><span>${esc(mem ? mem.label : 'Member')}</span><b class="num" data-fac-timer="${esc(run.id)}" data-start="${esc(run.start)}" data-max="${u.max || M[3]}">${hm(el)}</b>${over ? '<span class="small">Over the usual limit</span>' : ''}<button class="btn sm" data-act="fac-end" data-id="${esc(run.id)}">End session</button></div>`
          : u.status === 'out' ? '' : `<form data-submit="fac-start" data-unit="${esc(u.id)}" class="fac-start"><label class="sr" for="fac-m-${esc(u.id)}">Member</label><select id="fac-m-${esc(u.id)}" name="member"><option value="">Choose a member…</option>${d.members.map((m) => { const v = verdict(m, u.mod); return `<option value="${esc(m.id)}">${esc(m.label)}${v.k === 'none' ? ' · not screened' : v.k === 'clear' ? '' : ` · ${OUT[v.k][1]}`}</option>`; }).join('')}</select><button class="btn sm">Start</button></form>`}
        <div class="fac-u-f small"><span class="${cleanDue ? 'fac-due' : ''}">${u.cleaned ? `Cleaned ${esc(fmtDate(u.cleaned))}` : 'Not cleaned yet'}</span><button class="link small" data-act="fac-clean" data-id="${esc(u.id)}">Cleaned now</button>
          <span class="${svcDue ? 'fac-due' : ''}">${u.due ? `Service due ${esc(fmtDate(u.due))}` : 'No service date'}</span>
          <button class="link small" data-act="fac-out" data-id="${esc(u.id)}">${u.status === 'out' ? 'Back in service' : 'Take out of service'}</button><button class="link small" data-act="fac-unit-del" data-id="${esc(u.id)}" aria-label="Remove ${esc(u.label)}">Remove</button></div></li>`;
    };
    const endForm = F.endFor ? (() => { const a = active.find((x) => x.id === F.endFor); if (!a) return ''; const u = d.units.find((x) => x.id === a.unit) || {}, m = d.members.find((x) => x.id === a.member) || {}, el = Math.max(1, Math.round(mins(a.start, now)));
      const sc = (n, l) => `<fieldset class="fac-rate"><legend>${l}</legend>${[1, 2, 3, 4, 5].map((v) => `<label><input type="radio" name="${n}" value="${v}"> ${v}</label>`).join('')}</fieldset>`;
      return `<section class="card fac-end"><div class="card-h"><h2>End ${esc(u.label || 'session')} for ${esc(m.label || 'member')}</h2></div>
        <form data-submit="fac-log" data-id="${esc(a.id)}" class="form-grid">
          ${f('fac-min', 'Minutes', `<input id="fac-min" name="min" type="number" min="1" max="600" value="${el}">`)}
          ${sc('eb', 'Energy before (1 low – 5 high)')}${sc('ea', 'Energy after')}${sc('sb', 'Soreness before (1 none – 5 a lot)')}${sc('sa', 'Soreness after')}
          ${f('fac-hr', 'Heart rate (optional)', '<input id="fac-hr" name="hr" type="number" min="25" max="230">')}${f('fac-sys', 'Blood pressure, top', '<input id="fac-sys" name="sys" type="number" min="60" max="260">')}${f('fac-dia', 'Blood pressure, bottom', '<input id="fac-dia" name="dia" type="number" min="30" max="160">')}
          ${f('fac-note', 'Notes', '<input id="fac-note" name="note" maxlength="200">')}
          <label class="dc-unk"><input type="checkbox" name="push" ${validKey(m.key) ? 'checked' : 'disabled'}> Send to the member’s Myo ${validKey(m.key) ? '' : '<span class="muted small">(no key from this member)</span>'}</label>
          <div class="form-end"><button class="btn">Save session</button><button type="button" class="btn ghost" data-act="fac-end-cancel">Back</button></div></form></section>`; })() : '';
    return `${endForm}<section class="card"><div class="card-h"><h2>The board</h2><span class="muted small">${d.units.length} unit${d.units.length === 1 ? '' : 's'} · ${active.length} in use</span></div>
        ${d.units.length ? `<ul class="fac-units">${d.units.map(unitRow).join('')}</ul>` : '<p class="small muted">Add your equipment below. Each unit gets a timer, a cleaning record and a service date.</p>'}</section>
      <section class="card"><div class="card-h"><h2>Add equipment</h2></div>
        <form data-submit="fac-unit" class="form-grid">
          ${f('fac-u-mod', 'Kind', `<select id="fac-u-mod" name="mod">${MODS.map(([k, n]) => `<option value="${k}">${esc(n)}</option>`).join('')}</select>`)}
          ${f('fac-u-label', 'Name on the board', '<input id="fac-u-label" name="label" maxlength="40" placeholder="e.g. Cryo 1, Sauna A" required>')}
          ${f('fac-u-max', 'Session limit, minutes', '<input id="fac-u-max" name="max" type="number" min="1" max="600" placeholder="usual limit">', 'Leave blank for the usual limit; follow the maker’s manual.')}
          ${f('fac-u-due', 'Next service due', '<input id="fac-u-due" name="due" type="date">')}
          <div class="form-end"><button class="btn sm">Add to the board</button></div></form>
        <details class="fac-notes"><summary class="small">Usual limits and setup notes</summary><ul class="aft-list small">${MODS.map(([, n, , mx, note]) => `<li><b>${esc(n)}</b> (${mx} min): ${esc(note)}</li>`).join('')}</ul></details></section>`;
  }

  function members(d) {
    const open = d.members.find((m) => m.id === F.screenFor);
    const scr = open ? `<section class="card fac-screen"><div class="card-h"><h2>Safety screen: ${esc(open.label)}</h2><span class="muted small">Ask each question; tick every yes</span></div>
        <form data-submit="fac-screen" data-id="${esc(open.id)}"><ul class="fac-q">${Q.map(([k, l]) => `<li><label><input type="checkbox" name="q" value="${k}" ${open.screen && open.screen.a && open.screen.a[k] ? 'checked' : ''}> ${esc(l)}</label></li>`).join('')}</ul>
          <div class="row"><button class="btn">Save the screen</button><button type="button" class="btn ghost" data-act="fac-screen-cancel">Cancel</button></div></form>
        <p class="fine">A screening aid for staff, not a medical assessment. Rescreen every ${RESCREEN_DAYS} days and whenever the member’s health changes. Your facility’s protocols and a clinician’s judgment come first.</p></section>` : '';
    const keyForm = (m) => F.keyFor === m.id ? `<form data-submit="fac-key" data-id="${esc(m.id)}" class="fac-keyf" autocomplete="off"><label class="field" for="fac-key-${esc(m.id)}"><span>The member’s integration key</span><input id="fac-key-${esc(m.id)}" name="key" spellcheck="false" placeholder="myo_ik_…"></label><button class="btn sm">Save key</button><button type="button" class="link small" data-act="fac-key-cancel">Cancel</button>
        <p class="fine">The member makes it in their Myo: Integrations › API › Connect a system, with the “sessions” permission (and “observations” for vitals). It can only add data, never read it, and they can revoke it any time.</p></form>` : '';
    const row = (m) => {
      const due = screenDue(m), used = MODS.filter(([k]) => d.units.some((u) => u.mod === k)), n = d.sessions.filter((x) => x.member === m.id).length;
      const res = used.map(([k, nm]) => { const v = verdict(m, k); return v.k === 'none' ? '' : `<li>${pill(OUT[v.k][0], OUT[v.k][1])} ${esc(nm)}${v.why.length ? `<span class="small muted block">${esc(v.why.map((w) => w.l).join('; '))}</span>` : ''}${v.k === 'c' || (m.screen && m.screen.cleared && m.screen.cleared[k]) ? `<button class="link small" data-act="fac-clear" data-id="${esc(m.id)}" data-mod="${k}">${m.screen.cleared && m.screen.cleared[k] ? 'Remove the clinician’s OK' : 'Record a clinician’s written OK'}</button>` : ''}</li>`; }).join('');
      return `<li class="fac-mem"><div class="fac-m-h"><b>${esc(m.label)}</b>${due ? pill('warn', m.screen && m.screen.at ? 'Rescreen due' : 'Not screened') : pill('good', `Screened ${fmtDate(m.screen.at)}`)}${validKey(m.key) ? pill('good', 'Linked to their Myo') : pill('muted', 'Not linked')}<span class="muted small">${n} session${n === 1 ? '' : 's'}</span></div>
        ${res ? `<ul class="fac-res">${res}</ul>` : ''}
        <div class="row"><button class="btn ghost sm" data-act="fac-screen-open" data-id="${esc(m.id)}">${m.screen && m.screen.at ? 'Rescreen' : 'Screen now'}</button>${validKey(m.key) ? `<span class="small muted">Key ${esc(mask(m.key))}</span><button class="link small" data-act="fac-key-del" data-id="${esc(m.id)}">Remove key</button>` : `<button class="link small" data-act="fac-key-open" data-id="${esc(m.id)}">Link to their Myo</button>`}<button class="link small" data-act="fac-mem-del" data-id="${esc(m.id)}">Remove member</button></div>${keyForm(m)}</li>`;
    };
    return `${scr}<section class="card"><div class="card-h"><h2>Members</h2><span class="muted small">${d.members.length} on this device</span></div>
        <form data-submit="fac-mem" class="row fac-add"><label class="field" for="fac-mem-label"><span>Member name or ID</span><input id="fac-mem-label" name="label" maxlength="60" required placeholder="A member ID keeps names off this device"></label><button class="btn sm">Add member</button></form>
        ${d.members.length ? `<ul class="fac-mems">${d.members.map(row).join('')}</ul>` : ''}</section>`;
  }

  function integ(d) {
    const T = typeOf(d.profile.type), keys = T ? T[3] : Object.keys(INTEG), rest = Object.keys(INTEG).filter((k) => !keys.includes(k));
    const rowH = (k) => { const [n, std, st, how] = INTEG[k]; return `<tr><th scope="row">${esc(n)}</th><td class="small">${esc(std)}</td><td>${pill(...ST[st])}</td><td class="small">${esc(how)}</td></tr>`; };
    const sample = d.units[0] ? payloads(d, { id: 'example', mod: d.units[0].mod, unit: d.units[0].id, min: 3, start: new Date().toISOString(), vitals: { hr: 72 } }) : payloads({ profile: d.profile, units: [] }, { id: 'example', mod: 'cryo', unit: null, min: 3, start: new Date().toISOString(), vitals: { hr: 72 } });
    return `<section class="card"><div class="card-h"><h2>${T ? `For a ${esc(T[1].toLowerCase())}` : 'What connects'}</h2><span class="muted small">Ingest API ${ingestBase() ? pill('good', 'configured') : pill('muted', 'not configured here')}</span></div>
        <div class="tbl-wrap"><table class="tbl fac-int"><thead><tr><th>Connection</th><th>Standard</th><th>Status</th><th>How</th></tr></thead><tbody>${keys.map(rowH).join('')}</tbody></table></div>
        ${T && rest.length ? `<details><summary class="small">Other connections (${rest.length})</summary><div class="tbl-wrap"><table class="tbl fac-int"><tbody>${rest.map(rowH).join('')}</tbody></table></div></details>` : ''}</section>
      <div class="grid g-2"><section class="card"><div class="card-h"><h2>How a member links to you</h2></div>
          <ol class="aft-steps"><li>In their Myo, the member opens <b>Integrations › API</b> and creates a key for your facility, with the <b>sessions</b> permission (and <b>observations</b> if you take vitals).</li><li>They give you the key (it starts with <span class="mono">myo_ik_</span>). Add it to their row on <button class="link" data-act="fac-tab" data-t="members">Members</button>.</li><li>Every session you log can go straight into their Myo, where it counts toward their Recovery dose and insights.</li><li>They can revoke the key at any time; nothing you send can read their data.</li></ol>
          <p class="fine">The member’s guide: Myo › Integrations › API. Your own systems can use the same key: FHIR R4, HL7 v2 and CSV.</p></section>
        <section class="card"><div class="card-h"><h2>What Myo sends</h2><span class="muted small">Exactly as posted</span></div>
          <pre class="fac-pre">POST /v1/sessions\n${esc(JSON.stringify(sample.session, null, 2))}\n\nPOST /v1/observations\n${esc(JSON.stringify({ items: sample.obs }, null, 2))}</pre></section></div>`;
  }

  function reports(d) {
    const since = dayKey(addDays(new Date(), -30)), S = d.sessions.filter((x) => x.d >= since), P = d.profile;
    const byMod = MODS.map(([k, n]) => { const L = S.filter((x) => x.mod === k); return { k, n, c: L.length, m: L.reduce((a, x) => a + x.min, 0), de: avgDelta(L, 'eb', 'ea'), ds: avgDelta(L, 'sb', 'sa') }; }).filter((x) => x.c);
    const last7 = dayKey(addDays(new Date(), -7)), open = (+P.hours || 12) * 60 * 7;
    const byUnit = d.units.map((u) => { const m = d.sessions.filter((x) => x.unit === u.id && x.d >= last7).reduce((a, x) => a + x.min, 0); return { u, m, pct: Math.round((m / open) * 100) }; });
    const scr = d.members.reduce((a, m) => { const due = screenDue(m); a[due ? 'due' : 'ok']++; return a; }, { ok: 0, due: 0 });
    const sent = S.filter((x) => x.sent === true).length;
    const fmtD = (v) => (v == null ? '—' : `${v > 0 ? '+' : ''}${v.toFixed(1)}`);
    return `<div class="grid g-2"><section class="card"><div class="card-h"><h2>Last 30 days</h2><span class="muted small">${S.length} session${S.length === 1 ? '' : 's'}${P.price ? ` · session fees about ${OS.fmt(S.length * +P.price)}` : ''}</span></div>
          ${byMod.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Modality</th><th class="num">Sessions</th><th class="num">Minutes</th><th class="num">Energy change</th><th class="num">Soreness change</th></tr></thead><tbody>${byMod.map((x) => `<tr><td>${esc(x.n)}</td><td class="num">${x.c}</td><td class="num">${Math.round(x.m)}</td><td class="num">${fmtD(x.de)}</td><td class="num">${fmtD(x.ds)}</td></tr>`).join('')}</tbody></table></div>
          <p class="fine">Changes are the average of after minus before, on 1–5 scales, from sessions where both were asked. Members’ own ratings, not a measured outcome.</p>` : '<p class="small muted">No sessions logged yet.</p>'}
          <p class="small">${sent} of ${S.length} sessions went to members’ own Myo.</p></section>
        <section class="card"><div class="card-h"><h2>Use of each unit, last 7 days</h2><span class="muted small">Against ${P.hours || 12} open hours a day</span></div>
          ${byUnit.length ? `<ul class="fac-bars">${byUnit.map(({ u, m, pct }) => `<li><span>${esc(u.label)}</span><span class="fac-bar"><i style="width:${Math.min(100, pct)}%"></i></span><b class="num">${pct}%</b><span class="small muted">${Math.round(m)} min</span></li>`).join('')}</ul>` : '<p class="small muted">Add equipment on the Recovery suite tab.</p>'}
          <p class="small">Screens: ${scr.ok} current, ${scr.due} due or missing.</p></section></div>
      <section class="card"><div class="card-h"><h2>Safety incidents</h2><span class="muted small">${d.incidents.length} logged</span></div>
        <form data-submit="fac-inc" class="form-grid">
          ${f('fac-i-d', 'Date', `<input id="fac-i-d" name="d" type="date" max="${dayKey()}" value="${dayKey()}">`)}
          ${f('fac-i-unit', 'Unit', `<select id="fac-i-unit" name="unit"><option value="">None</option>${d.units.map((u) => `<option value="${esc(u.id)}">${esc(u.label)}</option>`).join('')}</select>`)}
          ${f('fac-i-what', 'What happened', `<select id="fac-i-what" name="what">${['Felt faint or dizzy', 'Skin redness, burn or cold injury', 'Ear or sinus pain', 'Anxiety or panic', 'Slip or fall', 'Equipment fault', 'Other'].map((x) => `<option>${x}</option>`).join('')}</select>`)}
          ${f('fac-i-act', 'What staff did', '<input id="fac-i-act" name="act" maxlength="200" required>')}
          <div class="form-end"><button class="btn sm">Log incident</button></div></form>
        ${d.incidents.length ? `<ul class="aft-list small">${d.incidents.slice().reverse().slice(0, 20).map((x) => `<li><b>${esc(fmtDate(x.d))}</b> · ${esc(x.what)}${x.unit ? ` · ${esc((d.units.find((u) => u.id === x.unit) || {}).label || '')}` : ''} · ${esc(x.act)}</li>`).join('')}</ul>` : ''}
        <p class="fine">Serious incidents also go to the authority your local law names, and to the equipment maker for device faults.</p></section>
      <section class="card"><div class="card-h"><h2>Export and erase</h2></div>
        <div class="row"><button class="btn ghost sm" data-act="fac-csv" data-k="sessions">Sessions CSV</button><button class="btn ghost sm" data-act="fac-csv" data-k="incidents">Incidents CSV</button><button class="btn ghost sm" data-act="fac-csv" data-k="units">Equipment CSV</button><button class="link small" data-act="fac-erase-ask">${FA.cur ? 'Remove this device’s copy' : 'Erase all facility data from this browser'}</button></div>
        ${F.erase ? `<div class="confirm" role="group" aria-label="Erase"><p><b>${FA.cur ? 'Remove this device’s copy of the facility?' : 'Erase everything on this page from this browser?'}</b> ${FA.cur ? 'The shared account keeps everything; this device goes back to working on its own.' : 'Equipment, members, screens, sessions and incidents. Export first if you need them. This can’t be undone.'}</p><div class="row"><button class="btn danger" data-act="fac-erase">Erase</button><button class="btn ghost" data-act="fac-erase-cancel">Keep</button></div></div>` : ''}</section>`;
  }
  function avgDelta(L, b, a) { const xs = L.filter((x) => x.r && x.r[b] && x.r[a]).map((x) => x.r[a] - x.r[b]); return xs.length ? xs.reduce((p, q) => p + q, 0) / xs.length : null; }

  OS.register('facility', {
    title: 'Facility OS', icon: 'work',
    render() {
      const d = read(), body = { setup, suite, members, integ, reports }[F.tab](d);
      return `${OS.ui.head('For staff', 'Facility OS', 'Run Myo at a hospital, clinic, rehab center, wellness center, gym or club: your recovery suite, member safety screens, sessions that reach members’ own Myo, and every integration.')}
        <div class="banner" role="note" id="fac-acct-line">${acctLine()}</div>
        <div class="seg kt-tabs" role="tablist" aria-label="Facility OS">${TABS.map(([k, l]) => `<button role="tab" class="${F.tab === k ? 'on' : ''}" aria-selected="${F.tab === k}" data-act="fac-tab" data-t="${k}">${l}</button>`).join('')}</div>
        <div class="fac">${body}</div>`;
    },
    mount(root) {
      // live timers on the board
      const tick = () => root.querySelectorAll('[data-fac-timer]').forEach((el) => { const m = mins(el.dataset.start, Date.now()); el.textContent = hm(m); el.closest('.fac-unit').classList.toggle('is-over', m > +el.dataset.max); });
      const t = setInterval(tick, 1000);
      if (signedIn() && FA.list === null && !FA.loading) { FA.loading = true; loadAccount().finally(() => { FA.loading = false; pull(); }); }
      const sy = setInterval(() => { if (FA.cur) pull(); else paint(); }, 15000);
      if (FA.cur && !FA.syncAt) pull();
      return () => { clearInterval(t); clearInterval(sy); };
    }
  });

  /* ── actions ── */
  const go = (t) => { F.tab = t; F.endFor = null; F.screenFor = null; F.keyFor = null; F.erase = false; OS.render(); const m = document.getElementById('main'); if (m) m.scrollTop = 0; };
  OS.act('fac-tab', (el) => go(TABS.some(([k]) => k === el.dataset.t) ? el.dataset.t : 'setup'));
  OS.act('fac-profile', (fm) => {
    const E = fm.elements, svc = [...fm.querySelectorAll('input[name=svc]:checked')].map((x) => x.value), num = (k) => (E[k].value === '' ? null : +E[k].value);
    edit((d) => { d.profile = { name: E.name.value.trim().slice(0, 80), type: typeOf(E.type.value) ? E.type.value : '', size: num('size'), hours: num('hours') || 12, price: num('price'), services: svc }; });
    OS.toast('Facility saved');
  });
  OS.act('fac-unit', (fm) => {
    const E = fm.elements, mod = modOf(E.mod.value), label = E.label.value.trim().slice(0, 40); if (!mod || !label) return;
    const max = +E.max.value || null;
    edit((d) => { d.units.push({ id: uid(), mod: mod[0], label, max: max && max > 0 && max <= 600 ? max : null, due: E.due.value || null, cleaned: null, status: 'in' }); if (d.profile && !(d.profile.services || []).includes(mod[0])) d.profile.services = [...(d.profile.services || []), mod[0]]; });
    OS.toast(`${label} added to the board`);
  });
  OS.act('fac-clean', (el) => edit((d) => { const u = d.units.find((x) => x.id === el.dataset.id); if (u) u.cleaned = dayKey(); }));
  OS.act('fac-out', (el) => edit((d) => { const u = d.units.find((x) => x.id === el.dataset.id); if (u) u.status = u.status === 'out' ? 'in' : 'out'; }));
  OS.act('fac-unit-del', (el) => edit((d) => { d.units = d.units.filter((x) => x.id !== el.dataset.id); d.active = d.active.filter((a) => a.unit !== el.dataset.id); }));
  OS.act('fac-start', (fm) => {
    const d = read(), u = d.units.find((x) => x.id === fm.dataset.unit), m = d.members.find((x) => x.id === fm.elements.member.value);
    if (!u || !m) { OS.toast('Choose a member first'); return; }
    if (screenDue(m)) { OS.toast(`${m.label} needs a safety screen first (Members tab)`); return; }
    const v = verdict(m, u.mod);
    if (v.k === 'c' || v.k === 't') { OS.toast(`${m.label}, ${modOf(u.mod)[1].toLowerCase()}: ${OUT[v.k][1]}. ${v.why.map((w) => w.l).join('; ')}.`); return; }
    edit((x) => { x.active.push({ id: uid(), unit: u.id, member: m.id, start: new Date().toISOString() }); });
    OS.toast(v.k === 's' ? `Started. Staff check: ${v.why.map((w) => w.l).join('; ')}` : `Started ${u.label} for ${m.label}`);
  });
  OS.act('fac-end', (el) => { F.endFor = el.dataset.id; OS.render(); const m = document.getElementById('main'); if (m) m.scrollTop = 0; });
  OS.act('fac-end-cancel', () => { F.endFor = null; OS.render(); });
  OS.act('fac-log', async (fm) => {
    const d = read(), a = d.active.find((x) => x.id === fm.dataset.id); if (!a) return;
    const E = fm.elements, u = d.units.find((x) => x.id === a.unit) || {}, m = d.members.find((x) => x.id === a.member);
    const rv = (n) => { const c = fm.querySelector(`input[name=${n}]:checked`); return c ? +c.value : null; }, nv = (k) => (E[k].value === '' ? null : +E[k].value);
    const x = { id: a.id, unit: a.unit, member: a.member, mod: u.mod, start: a.start, end: new Date().toISOString(), d: dayKey(new Date(a.start)), min: Math.max(1, Math.min(600, +E.min.value || 1)),
      r: { eb: rv('eb'), ea: rv('ea'), sb: rv('sb'), sa: rv('sa') }, vitals: { hr: nv('hr'), sys: nv('sys'), dia: nv('dia') }, note: E.note.value.trim().slice(0, 200), sent: null };
    const push = E.push && E.push.checked;
    edit((z) => { z.sessions.push(x); z.active = z.active.filter((y) => y.id !== a.id); });
    F.endFor = null; OS.render();
    if (!push) { OS.toast('Session saved'); return; }
    const res = await send(d, x, m);
    edit((z) => { const s = z.sessions.find((y) => y.id === x.id); if (s) s.sent = res.ok ? true : res.msg; });
    OS.toast(res.ok ? `Session saved. ${res.msg}.` : `Session saved here. Not sent: ${res.msg}`);
  });
  OS.act('fac-mem', (fm) => { const label = fm.elements.label.value.trim().slice(0, 60); if (!label) return; edit((d) => { d.members.push({ id: uid(), label, screen: null, key: '' }); }); OS.toast(`${label} added. Screen them before their first session.`); });
  OS.act('fac-mem-del', (el) => edit((d) => { d.members = d.members.filter((m) => m.id !== el.dataset.id); d.active = d.active.filter((a) => a.member !== el.dataset.id); }));
  OS.act('fac-screen-open', (el) => { F.screenFor = el.dataset.id; OS.render(); const m = document.getElementById('main'); if (m) m.scrollTop = 0; });
  OS.act('fac-screen-cancel', () => { F.screenFor = null; OS.render(); });
  OS.act('fac-screen', (fm) => {
    const yes = new Set([...fm.querySelectorAll('input[name=q]:checked')].map((x) => x.value));
    F.screenFor = null;
    edit((d) => { const m = d.members.find((x) => x.id === fm.dataset.id); if (m) m.screen = { at: dayKey(), a: Object.fromEntries(Q.map(([k]) => [k, yes.has(k)])), cleared: {} }; });
    OS.toast(yes.size ? 'Screen saved. Results for each modality are on the member’s row.' : 'Screen saved: nothing to note.');
  });
  OS.act('fac-clear', (el) => edit((d) => { const m = d.members.find((x) => x.id === el.dataset.id); if (!m || !m.screen) return; m.screen.cleared = m.screen.cleared || {}; if (m.screen.cleared[el.dataset.mod]) delete m.screen.cleared[el.dataset.mod]; else m.screen.cleared[el.dataset.mod] = dayKey(); }));
  OS.act('fac-key-open', (el) => { F.keyFor = el.dataset.id; OS.render(); });
  OS.act('fac-key-cancel', () => { F.keyFor = null; OS.render(); });
  OS.act('fac-key', (fm) => {
    const k = fm.elements.key.value.trim();
    if (!validKey(k)) { OS.toast('That doesn’t look like a Myo integration key (it starts with myo_ik_)'); return; }
    F.keyFor = null; edit((d) => { const m = d.members.find((x) => x.id === fm.dataset.id); if (m) m.key = k; });
    OS.toast('Linked. Sessions you log can now go to the member’s Myo.');
  });
  OS.act('fac-key-del', (el) => edit((d) => { const m = d.members.find((x) => x.id === el.dataset.id); if (m) m.key = ''; }));
  OS.act('fac-inc', (fm) => { const E = fm.elements; edit((d) => { d.incidents.push({ id: uid(), d: E.d.value || dayKey(), unit: E.unit.value || null, what: E.what.value, act: E.act.value.trim().slice(0, 200) }); }); OS.toast('Incident logged'); });
  OS.act('fac-csv', (el) => {
    const d = read(), k = el.dataset.k, q = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`, U = (id) => (d.units.find((u) => u.id === id) || {}).label || '', M = (id) => (d.members.find((m) => m.id === id) || {}).label || '';
    const rows = k === 'sessions' ? [['date', 'start', 'minutes', 'modality', 'unit', 'member', 'energy_before', 'energy_after', 'soreness_before', 'soreness_after', 'heart_rate', 'systolic', 'diastolic', 'sent_to_member', 'note'], ...d.sessions.map((x) => [x.d, x.start, x.min, (modOf(x.mod) || [])[1], U(x.unit), M(x.member), x.r.eb, x.r.ea, x.r.sb, x.r.sa, x.vitals.hr, x.vitals.sys, x.vitals.dia, x.sent === true ? 'yes' : x.sent ? `no: ${x.sent}` : 'no', x.note])]
      : k === 'incidents' ? [['date', 'unit', 'what', 'action'], ...d.incidents.map((x) => [x.d, U(x.unit), x.what, x.act])]
      : [['unit', 'modality', 'limit_min', 'status', 'last_cleaned', 'service_due'], ...d.units.map((u) => [u.label, (modOf(u.mod) || [])[1], u.max || (modOf(u.mod) || [])[3], u.status, u.cleaned, u.due])];
    const url = URL.createObjectURL(new Blob([rows.map((r) => r.map(q).join(',')).join('\n')], { type: 'text/csv' }));
    const a = document.createElement('a'); a.href = url; a.download = `myo-facility-${k}-${dayKey()}.csv`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000);
  });
  OS.act('fac-erase-ask', () => { F.erase = true; OS.render(); });
  OS.act('fac-erase-cancel', () => { F.erase = false; OS.render(); });
  OS.act('fac-erase', () => { if (FA.cur) { [keyOf(), qKey(), `myo-facility-t@${FA.cur}`].forEach((k) => ls(k, null)); FA.cur = null; ls('myo-facility-cur', null); F.erase = false; go('setup'); OS.toast('This device’s copy was removed. The shared account keeps everything.'); return; } try { localStorage.removeItem(KEY); } catch { /* none */ } F.erase = false; go('setup'); OS.toast('Facility data erased from this browser'); });

  OS.act('fac-signin', () => { if (OS.setup && OS.setup.start) OS.go('profile'); else OS.go('profile'); });
  OS.act('fac-create', async (fm) => {
    const name = fm.elements.name.value.trim().slice(0, 80); if (!name) return;
    FA.busy = 'create'; OS.render();
    const d = read(), r = await rpc('facility_create', { p_name: name, p_profile: { ...d.profile, name } });
    FA.busy = '';
    if (r.error) { FA.err = r.error; OS.render(); return; }
    const fid = r.data, items = diff(EMPTY(), d);
    FA.cur = fid; ls('myo-facility-cur', fid); write({ ...d, profile: { ...d.profile, name } });   // this device's records start the account
    if (items.length) ls(qKey(), JSON.stringify(items));
    FA.list = null; FA.syncAt = null; FA.lastPull = null;
    await loadAccount(); await flush(); OS.render();
    OS.toast(`${name} created. Add your staff below.`);
  });
  OS.act('fac-open', async (el) => {
    FA.cur = el.dataset.id || null; ls('myo-facility-cur', FA.cur); FA.staff = null; FA.syncAt = null; FA.lastPull = FA.cur ? ls(`myo-facility-t@${FA.cur}`) : null; FA.err = '';
    OS.render(); if (FA.cur) { await loadAccount(); await pull(); OS.render(); }
  });
  OS.act('fac-add-staff', async (fm) => {
    const r = await rpc('facility_add_staff', { p_facility: FA.cur, p_email: fm.elements.email.value.trim(), p_role: fm.elements.role.value });
    if (r.error) { FA.err = r.error; OS.render(); return; }
    FA.err = ''; await loadAccount(); OS.toast(`Added as ${r.data}. They’ll see ${FA.name} under Facility OS when they sign in.`);
  });
  const removeStaff = async (uid, self) => {
    const r = await rpc('facility_remove_staff', { p_facility: FA.cur, p_user: uid });
    if (r.error) { FA.err = r.error; OS.render(); return; }
    FA.err = '';
    if (self) { [keyOf(), qKey(), `myo-facility-t@${FA.cur}`].forEach((k) => ls(k, null)); FA.cur = null; ls('myo-facility-cur', null); OS.toast('You left the facility. Its records stay with the other staff.'); }
    FA.list = null; await loadAccount(); OS.render();
  };
  OS.act('fac-rm', (el) => removeStaff(el.dataset.id, false));
  OS.act('fac-leave', () => removeStaff(OS.auth.user.id, true));
  OS.act('fac-del-ask', () => { FA.confirm = 'delete'; OS.render(); });
  OS.act('fac-del-cancel', () => { FA.confirm = null; OS.render(); });
  OS.act('fac-del-go', async () => {
    const r = await rpc('facility_delete', { p_facility: FA.cur }); FA.confirm = null;
    if (r.error) { FA.err = r.error; OS.render(); return; }
    [keyOf(), qKey(), `myo-facility-t@${FA.cur}`].forEach((k) => ls(k, null)); FA.cur = null; ls('myo-facility-cur', null); FA.list = null;
    await loadAccount(); OS.render(); OS.toast('Facility deleted for every staff member');
  });
  // signing in or out changes which facilities this device can open
  OS.on('auth', () => { if (!signedIn()) { FA.list = null; FA.staff = null; } else if (FA.list === null && OS.current === 'facility' && !FA.loading) { FA.loading = true; loadAccount().finally(() => { FA.loading = false; pull(); }); } });

  OS.facility = { read, verdict, payloads, diff, applyRows, MODS, Q, RULES, TYPES, INTEG, validKey };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
//# sourceMappingURL=myo-4.408a2d764c.js.map
