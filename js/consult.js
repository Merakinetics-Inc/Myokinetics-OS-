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
