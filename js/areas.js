/* ═══ MYO — BODY AND LIFE AREAS: the body systems and parts of life that had no page of their own ═══
   One engine, eleven pages. Body systems: Lungs, Immunity, Gut, Kidneys, Teeth and mouth, Senses, Sexual and reproductive health.
   Life: Connection and meaning, Substances, Work and money, Family and caregiving. Each page has an overview of
   what Myo tracks with your own values, free check-ins, a log, plain-language guides with sources, and when to
   get help. Original text throughout; no third-party content is copied.
   Instruments (free to use, cited on the page):
     · mMRC breathlessness scale (Medical Research Council; Bestall et al., Thorax 1999)
     · AUDIT-C (Bush et al., Arch Intern Med 1998; from the WHO AUDIT; public domain)
     · Heaviness of Smoking Index (Heatherton et al., Br J Addict 1989)
     · ONS personal well-being questions and the ONS loneliness question (Office for National Statistics,
       Open Government Licence v3.0)
     · Single-item burnout measure, adapted (Rohland, Kruse and Rohrer, Stress and Health 2004)
   The money and caregiving checks are Myo's own short reflections and say so: they are not validated scales.
   A check-in screens; it never diagnoses. The hearing and Amsler checks track change on your own device only.
   Privacy: everything entered here stays on this device (localStorage "myo-areas"): never synced, never sent to
   Myo AI, never written to the Log book. It is in "Download my data" and removed by "Delete my data". */
(function () {
  'use strict';
  const { esc, icon, pill, dayKey, addDays, fmtDate, uid } = OS;
  const KEY = 'myo-areas';
  const read = () => { try { const d = JSON.parse(localStorage.getItem(KEY) || '{}'); return d && typeof d === 'object' ? d : {}; } catch { return {}; } };
  const write = (d) => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* private mode: lasts for this visit */ } };

  /* ── reading what Myo already holds ── */
  const lab = (s, id) => { try { const x = OS.record && OS.record.valueOf(s, id); return x && Number.isFinite(x.v) ? x : null; } catch { return null; } };
  const labTxt = (s, id) => { const x = lab(s, id); if (!x) return null; let u = ''; try { u = OS.record.unitOf(s, id) || ''; } catch { /* unknown unit */ } return `${x.v} ${u}`.trim(); };
  const vital = (s, k) => { const V = (s.record && s.record.vitals) || []; for (let i = V.length - 1; i >= 0; i--) { const v = V[i] && V[i][k]; if (v != null && v !== '' && Number.isFinite(+v)) return { v: +v, d: V[i].d }; } return null; };
  const extr = (s, k) => (s.record && s.record.extr && s.record.extr[k]) || null;
  const logs = (r) => (read().logs || {})[r] || [];
  const lastLog = (r) => logs(r).slice(-1)[0] || null;
  const since = (n) => dayKey(addDays(new Date(), -n + 1));
  const week = (r) => logs(r).filter((e) => e.d >= since(7));
  const sum = (xs, k) => xs.reduce((a, e) => a + (Number.isFinite(+e[k]) ? +e[k] : 0), 0);
  const checksOf = (t) => (read().checks || []).filter((c) => c.tool === t);
  const lastCheck = (t) => checksOf(t).slice(-1)[0] || null;
  const when = (d) => { try { return fmtDate(d); } catch { return d; } };
  const today = () => dayKey();
  const whenY = (d) => { try { const x = new Date(`${d}T12:00:00`); return x.toLocaleDateString(undefined, x.getFullYear() === new Date().getFullYear() ? { month: 'short', day: 'numeric' } : { month: 'short', day: 'numeric', year: 'numeric' }); } catch { return d; } };   // with the year when it isn't this year
  const atDay = (iso) => dayKey(new Date(iso));   // local calendar day of a saved timestamp

  /* ── check-ins ── */
  const FREQ4 = ['Never', 'Sometimes', 'Often', 'Always'];
  const TOOLS = {
    mmrc: { name: 'Breathlessness (mMRC)', about: 'How much breathlessness limits you', src: 'Modified Medical Research Council dyspnoea scale (Bestall et al., Thorax 1999).',
      items: [{ q: 'Which one describes you best?', opts: ['I only get breathless with strenuous exercise', 'I get short of breath when hurrying on the level or walking up a slight hill', 'I walk slower than people my age on the level because of breathlessness, or have to stop for breath when walking at my own pace', 'I stop for breath after walking about 100 metres (110 yards), or after a few minutes on the level', 'I am too breathless to leave the house, or breathless when dressing'] }],
      band: (x) => (x === 0 ? ['Grade 0: expected', 'good'] : x === 1 ? ['Grade 1: mild', 'warn'] : [`Grade ${x}: limiting`, 'bad']),
      next: { good: 'Breathlessness only with hard effort is normal. Keep training: fitness is the best protection for your heart and lungs.', warn: 'If this is new or getting worse, mention it to your doctor. Breathlessness can come from the lungs, the heart, a low blood count or fitness.', bad: 'Please see a doctor soon: breathlessness at this level needs a proper check of your lungs and heart. If it came on suddenly, or with chest pain, call your emergency number.' } },
    auditc: { name: 'AUDIT-C', about: 'Alcohol use', src: 'AUDIT-C (Bush et al., Archives of Internal Medicine 1998), from the WHO AUDIT; public domain. Positive at 4 or more for men and 3 or more for women (Bradley et al. 2007); Myo uses 3 unless your profile says male.',
      items: [
        { q: 'How often do you have a drink containing alcohol?', opts: ['Never', 'Monthly or less', '2–4 times a month', '2–3 times a week', '4 or more times a week'] },
        { q: 'How many standard drinks do you have on a typical day when you drink?', opts: ['None, or 1 or 2', '3 or 4', '5 or 6', '7 to 9', '10 or more'] },
        { q: 'How often do you have six or more drinks on one occasion?', opts: ['Never', 'Less than monthly', 'Monthly', 'Weekly', 'Daily or almost daily'] }],
      band: (x, s) => { const cut = s && s.profile && s.profile.sex === 'M' ? 4 : 3; return x === 0 ? ['No alcohol', 'good'] : x < cut ? ['Lower risk', 'good'] : x < 8 ? ['Increased risk', 'warn'] : ['High risk', 'bad']; },
      next: { good: 'Keep it there. Less alcohol is better for sleep, heart rate variability, blood pressure and cancer risk; no amount is good for health.', warn: 'Your drinking is at a level linked with harm. Try two or more alcohol-free days a week, count drinks in the log, and take this again in a month. Your doctor can help.', bad: 'Please talk to a doctor about your drinking: this score suggests a high chance of harm or alcohol use disorder, which is treatable. If you drink heavily every day, don’t stop suddenly on your own: withdrawal can be dangerous, so get medical advice first.' } },
    hsi: { name: 'Heaviness of Smoking Index', about: 'Nicotine dependence, for people who smoke cigarettes', src: 'Heaviness of Smoking Index (Heatherton et al., British Journal of Addiction 1989).',
      items: [
        { q: 'How soon after you wake up do you smoke your first cigarette?', opts: ['After 60 minutes', '31–60 minutes', '6–30 minutes', 'Within 5 minutes'] },
        { q: 'How many cigarettes do you smoke a day?', opts: ['10 or fewer', '11–20', '21–30', '31 or more'] }],
      band: (x) => (x <= 1 ? ['Low dependence', 'warn'] : x <= 4 ? ['Moderate dependence', 'warn'] : ['High dependence', 'bad']),
      next: { warn: 'Stopping smoking is the biggest single thing you can do for your health, at any age, and support doubles your chances: call 1-800-QUIT-NOW in the US or visit smokefree.gov. A pharmacist or doctor can advise on nicotine replacement and other medicines.', bad: 'Higher dependence makes withdrawal harder, so don’t go it alone: counselling plus stop-smoking medicine works best. Call 1-800-QUIT-NOW in the US and ask a pharmacist or doctor about options.' } },
    lonely: { name: 'Loneliness (ONS)', about: 'How often you feel lonely', src: 'Office for National Statistics loneliness question, Open Government Licence v3.0.',
      items: [{ q: 'How often do you feel lonely?', opts: ['Never', 'Hardly ever', 'Occasionally', 'Some of the time', 'Often or always'] }],
      band: (x) => (x <= 1 ? ['Rarely lonely', 'good'] : x === 2 ? ['Occasionally lonely', 'good'] : x === 3 ? ['Lonely some of the time', 'warn'] : ['Often lonely', 'bad']),
      next: { good: 'Keep investing in the people around you: connection protects health as much as exercise does.', warn: 'Plan one real conversation this week and one regular thing with other people: a class, team, faith group or volunteering. Log it below.', bad: 'Feeling lonely often is common and it isn’t your fault, but it affects health as much as smoking. Start small: one message today, one regular group this month. If it comes with low mood, take the PHQ-9 on the Mind page or talk to your doctor.' } },
    ons4: { name: 'Life satisfaction (ONS4)', about: 'Satisfaction, worthwhile, happiness and anxiety', kind: 'ons', src: 'ONS personal well-being questions, Office for National Statistics, Open Government Licence v3.0.',
      intro: 'Answer from 0 to 10, where 0 is “not at all” and 10 is “completely”.',
      items: [{ q: 'Overall, how satisfied are you with your life nowadays?', k: 'Life satisfaction' }, { q: 'Overall, to what extent do you feel that the things you do in your life are worthwhile?', k: 'Worthwhile' }, { q: 'Overall, how happy did you feel yesterday?', k: 'Happiness' }, { q: 'Overall, how anxious did you feel yesterday?', k: 'Anxiety', rev: true }],
      next: { good: 'Your well-being looks strong. Notice what is feeding it and protect that time.', warn: 'One or more areas are in the middle range. The Whole you page shows which parts of life to work on first.', bad: 'One or more answers are low. Pick one small step from this page, and if low mood or anxiety has lasted two weeks, take a check on the Mind page or talk to your doctor.' } },
    burnout: { name: 'Burnout', about: 'One question about work burnout', src: 'Adapted from the single-item burnout measure (Rohland, Kruse and Rohrer, Stress and Health 2004).',
      items: [{ q: 'Thinking about your own idea of burnout, which fits you best?', opts: ['I enjoy my work and have no symptoms of burnout', 'I’m sometimes under stress and have less energy than I used to, but I don’t feel burned out', 'I’m definitely burning out and have one or more symptoms, such as physical and emotional exhaustion', 'My burnout symptoms won’t go away and I think about frustrations at work a lot', 'I feel completely burned out and wonder if I can go on; I may need changes or help'] }],
      band: (x) => (x <= 1 ? ['No burnout', 'good'] : x === 2 ? ['Burning out', 'warn'] : ['Burnout', 'bad']),
      next: { good: 'Protect what is working: breaks, a real end to the work day, and time off that is actually off.', warn: 'This is when changes help most. Look at the load itself (hours, demands, control), not just coping: talk to your manager or an employee assistance programme, and protect sleep and exercise.', bad: 'Burnout this strong deserves real support: talk to your doctor, and to your manager, HR or an employee assistance programme about changes to your work. If you feel hopeless or unsafe, call or text 988 now.' } },
    money: { name: 'Money stress check', about: 'Myo’s own 4-question reflection, not a validated scale', own: true, intro: 'In the last month, how often…', src: 'Myo’s own reflection questions. For a validated measure, use the CFPB Financial Well-Being Scale (consumerfinance.gov).',
      items: ['Did you worry about paying bills or rent?', 'Did money worries affect your sleep?', 'Did you skip care, medicines or healthy food because of cost?', 'Did you feel you had no buffer for an unexpected cost?'].map((q) => ({ q, opts: FREQ4 })),
      band: (x) => (x <= 2 ? ['Low money stress', 'good'] : x <= 6 ? ['Some money stress', 'warn'] : ['High money stress', 'bad']),
      next: { good: 'Keep building a buffer: even a small emergency fund lowers stress.', warn: 'Pick one step this month: list your fixed bills, set up one automatic saving, or check for benefits you qualify for. The CFPB’s free tools help.', bad: 'Money stress this high harms sleep and health, and free help exists: call 211 in the US for local help with bills, food and housing, or a nonprofit credit counsellor (nfcc.org). Tell your clinician if cost stops you getting care.' } },
    carer: { name: 'Caregiving strain check', about: 'Myo’s own 4-question reflection, not a validated scale', own: true, intro: 'In the last month, because of caring for someone, how often…', src: 'Myo’s own reflection questions, not a validated scale.',
      items: ['Did you feel physically or emotionally exhausted?', 'Did you have no time for yourself?', 'Did your own health or appointments get put off?', 'Did you feel alone with it?'].map((q) => ({ q, opts: FREQ4 })),
      band: (x) => (x <= 2 ? ['Low strain', 'good'] : x <= 6 ? ['Some strain', 'warn'] : ['High strain', 'bad']),
      next: { good: 'Keep the supports you have: caring is easier to sustain with regular breaks.', warn: 'Ask for one specific kind of help this week (a meal, a lift, an hour), and look up respite care near you: Eldercare Locator, 1-800-677-1116, in the US.', bad: 'You’re carrying a heavy load, and your health matters too. Book your own check-up and look for respite and carer support (Eldercare Locator 1-800-677-1116, Family Caregiver Alliance). If you feel overwhelmed or unsafe, call or text 988.' } }
  };
  const ONS_BAND = (v, rev) => (rev ? (v <= 1 ? ['Very low', 'good'] : v <= 3 ? ['Low', 'good'] : v <= 5 ? ['Medium', 'warn'] : ['High', 'bad']) : (v <= 4 ? ['Low', 'bad'] : v <= 6 ? ['Medium', 'warn'] : v <= 8 ? ['High', 'good'] : ['Very high', 'good']));
  const RANK = { good: 0, muted: 0, warn: 1, bad: 2 };
  function bandOf(c, s) {
    const T = TOOLS[c.tool]; if (!T) return ['', 'muted'];
    if (T.kind === 'ons') { const bs = T.items.map((it, i) => ONS_BAND(c.answers[i], it.rev)); const worst = bs.reduce((a, b) => (RANK[b[1]] > RANK[a[1]] ? b : a), ['', 'good']); return [`Life satisfaction ${c.answers[0]}/10`, worst[1]]; }
    return T.band(c.score, s);
  }

  /* ── field and summary helpers ── */
  const F = {
    d: { k: 'd', label: 'Date', type: 'date' },
    note: { k: 'note', label: 'Note (optional)', type: 'text' }
  };
  const has = (e, k, v) => Array.isArray(e[k]) && e[k].includes(v);
  const list = (e, k) => (Array.isArray(e[k]) && e[k].length ? e[k].join(', ') : '');
  const BRISTOL = [['1', 'Type 1: separate hard lumps'], ['2', 'Type 2: lumpy and sausage-shaped'], ['3', 'Type 3: sausage-shaped with cracks'], ['4', 'Type 4: smooth, soft sausage'], ['5', 'Type 5: soft blobs with clear edges'], ['6', 'Type 6: fluffy, mushy pieces'], ['7', 'Type 7: watery, no solid pieces']];
  const URINE = [['1', 'Clear', '#f3f6f4'], ['2', 'Pale straw', '#f6efb4'], ['3', 'Light yellow', '#f2e27a'], ['4', 'Yellow', '#e9cf3f'], ['5', 'Dark yellow', '#d9b21e'], ['6', 'Amber or honey', '#c38a12'], ['7', 'Brown or cola-coloured', '#7a4a1c'], ['8', 'Red or pink', '#c9505f']];
  const ckTxt = (t, s) => { const c = lastCheck(t); return c ? `${bandOf(c, s)[0]} · ${when(atDay(c.at))}` : null; };

  /* ── the eleven areas ── */
  const AREAS = {
    lungs: { group: 'body', sys: 'resp', title: 'Lungs and breathing', icon: 'lungs', eyebrow: 'Respiratory system', hint: 'Oxygen, breathlessness, cough',
      sub: 'Oxygen, breathing rate, breathlessness and cough, with air quality and smoking alongside.',
      tools: ['mmrc'],
      track: (s) => {
        const L = lastLog('lungs'), br = (s.sensors && s.sensors.log || []).filter((x) => x.br).slice(-1)[0], rr = vital(s, 'rr'), sp = vital(s, 'spo2');
        return [['Oxygen saturation', sp ? `${sp.v}%` : L && L.spo2 ? `${L.spo2}%` : null, 'record'], ['Breathing rate', rr ? `${rr.v} breaths/min` : br ? `${br.br} breaths/min` : null, 'stream'], ['Breathlessness', ckTxt('mmrc', s), null], ['Last symptoms', L ? `${list(L, 'sym') || 'None'} · ${when(L.d)}` : null, null], ['Smoking or vaping', extr(s, 'tobacco') ? ({ never: 'Never', former: 'Quit', current: 'Smokes', vape: 'Vapes', both: 'Smokes and vapes' }[extr(s, 'tobacco')] || extr(s, 'tobacco')) : null, 'substances']];
      },
      todo: ['Get breathing hard for 150 minutes a week: brisk walks, cycling or training', 'Check air quality before training outside on smoky or polluted days', 'If you smoke or vape, quitting helps your lungs within weeks'],
      log: { fields: [F.d, { k: 'sym', label: 'Symptoms today', type: 'checks', opts: ['Cough', 'Wheeze', 'Breathless', 'Phlegm', 'Chest tightness', 'Coughing up blood'] }, { k: 'weeks', label: 'Cough has lasted (weeks)', type: 'number', min: 0, max: 104, step: 1 }, { k: 'spo2', label: 'Oxygen saturation (%)', type: 'number', min: 50, max: 100, step: 1 }, { k: 'pf', label: 'Peak flow (L/min), if you use a meter', type: 'number', min: 50, max: 900, step: 10 }, F.note],
        sum: (e) => [list(e, 'sym') || 'No symptoms', e.weeks ? `cough ${e.weeks} wk` : '', e.spo2 ? `SpO₂ ${e.spo2}%` : '', e.pf ? `peak flow ${e.pf}` : ''].filter(Boolean).join(' · '),
        flag: (e) => {
          const out = [];
          if (has(e, 'sym', 'Coughing up blood')) out.push(['bad', 'Coughing up blood needs a doctor today. If it’s more than a few teaspoons, or you’re short of breath, call your emergency number.']);
          if (e.spo2 && e.spo2 <= 92) out.push(['bad', 'Oxygen of 92% or lower at rest needs urgent medical advice now. If your usual level is lower because of a lung condition, follow your care plan.']);
          if (has(e, 'sym', 'Chest tightness') && has(e, 'sym', 'Breathless')) out.push(['warn', 'If chest tightness or breathlessness came on suddenly, or with pain spreading to the arm, jaw or back, call your emergency number.']);
          if (e.weeks >= 3) out.push(['warn', 'A cough that has lasted 3 weeks or more should be checked by a doctor.']);
          return out;
        } },
      learn: [
        ['How your lungs work', 'Hundreds of millions of tiny air sacs (alveoli) pass oxygen into the blood and carbon dioxide out. Together your lungs move around 10,000 litres of air a day, driven mostly by the diaphragm.'],
        ['Oxygen saturation', 'A healthy reading at rest is usually 95–100%. Finger oximeters can read high on darker skin and are less accurate with cold hands or nail polish (FDA, 2021), so watch the trend and how you feel.'],
        ['Fitness is lung health', 'Lung function peaks in your mid-20s and slowly declines. Training doesn’t grow new air sacs, but it makes your breathing muscles, heart and circulation use each breath better, and fitness (VO₂max) is one of the strongest predictors of a long life.'],
        ['Air and smoke', 'Fine particles (PM2.5) from traffic, wildfire smoke and cooking reach deep into the lungs. On bad air days train indoors; a HEPA filter helps at home; use the extractor fan when cooking on gas.'],
        ['Asthma and COPD', 'Wheeze, coughing at night or with exercise, or breathlessness that comes and goes are worth a breathing test (spirometry). Both conditions are common and well treated; a peak flow meter helps track asthma.'],
        ['Lung cancer screening', 'In the US, a yearly low-dose CT scan is recommended for adults 50 to 80 who have smoked 20 pack-years or more and still smoke or quit within the last 15 years (USPSTF, 2021).']
      ],
      sources: [['NHS: Cough', 'https://www.nhs.uk/conditions/cough/'], ['FDA: pulse oximeters and their accuracy', 'https://www.fda.gov/medical-devices/products-and-medical-procedures/pulse-oximeters'], ['USPSTF: lung cancer screening', 'https://www.uspreventiveservicestaskforce.org/uspstf/recommendation/lung-cancer-screening'], ['American Lung Association', 'https://www.lung.org/']],
      help: { urgent: ['Severe shortness of breath, or lips or face turning blue or grey', 'Chest pain or pressure', 'Coughing up more than a little blood', 'Oxygen of 92% or lower at rest with breathlessness'],
        soon: ['A cough lasting 3 weeks or more', 'Breathlessness that is new or getting worse', 'Wheeze or chest tightness that keeps coming back', 'Unexplained weight loss with a cough'],
        lines: [['American Lung Association Lung HelpLine', '<a href="tel:18005864872">1-800-586-4872</a>: nurses and respiratory therapists answer questions (US).']] },
      links: ['stream', 'env', 'substances', 'cancer', 'recovery'] },

    immune: { group: 'body', sys: 'immune', title: 'Immunity and illness', icon: 'immune', eyebrow: 'Immune and lymphatic system', hint: 'Illness log, inflammation, vaccines',
      sub: 'Illnesses and fevers, inflammation markers, vaccines and allergies in one place.',
      tools: [],
      track: (s) => {
        const h = (s.record && s.record.hist) || {}, yr = logs('immune').filter((e) => e.d >= since(365)), L = lastLog('immune');
        return [['hs-CRP (inflammation)', labTxt(s, 'crp'), 'biology'], ['White blood cells', labTxt(s, 'wbc'), 'record'], ['Vaccines on record', (h.vaccines || []).length ? `${h.vaccines.length}` : null, 'record'], ['Allergies on record', (h.allergies || []).length ? `${h.allergies.length}` : null, 'record'], ['Illnesses in the last year', yr.length ? `${yr.length}` : null, null], ['Last illness', L ? `${L.type || 'Illness'} · ${when(L.d)}` : null, null]];
      },
      todo: ['Sleep 7–9 hours: short sleep makes colds more likely and vaccines work less well', 'Keep vaccines up to date, including a flu shot every autumn', 'Wash hands with soap for 20 seconds, especially before eating'],
      log: { fields: [F.d, { k: 'type', label: 'What kind of illness?', type: 'select', opts: ['Cold or flu-like', 'Stomach bug', 'Fever', 'Rash', 'Allergy flare', 'Other infection', 'Other'] }, { k: 'temp', label: 'Highest temperature (°C)', type: 'number', min: 34, max: 43.5, step: 0.1 }, { k: 'days', label: 'Days unwell so far', type: 'number', min: 0, max: 90, step: 1 }, { k: 'sym', label: 'Any of these?', type: 'checks', opts: ['Stiff neck', 'Rash that doesn’t fade when pressed with a glass', 'Trouble breathing', 'Confusion or very drowsy', 'Swelling of lips, tongue or throat'] }, F.note],
        sum: (e) => [e.type || 'Illness', e.temp ? `${e.temp} °C` : '', e.days ? `${e.days} day${e.days == 1 ? '' : 's'}` : '', list(e, 'sym')].filter(Boolean).join(' · '),
        flag: (e) => {
          const out = [];
          if ((e.sym || []).length) out.push(['bad', `Call your emergency number now: ${e.sym.join(', ').toLowerCase()} can mean a serious infection or allergic reaction.`]);
          if (e.temp >= 39.4) out.push(['warn', 'A temperature of 39.4 °C (103 °F) or higher: call your doctor today.']);
          else if (e.temp >= 38 && e.days > 3) out.push(['warn', 'A fever lasting more than 3 days needs a doctor’s check.']);
          if (e.type === 'Cold or flu-like' && e.days >= 10) out.push(['warn', 'Cold symptoms that last more than 10 days, or get better then worse, should be checked by a doctor.']);
          return out;
        } },
      learn: [
        ['What your immune system is', 'White blood cells and antibodies, the lymph nodes, spleen, thymus and bone marrow, and barriers like skin and the gut lining. It learns: every infection and vaccine leaves memory cells behind.'],
        ['Inflammation markers', 'hs-CRP rises with infection, injury and long-term inflammation. For heart risk, under 1 mg/L is low and over 3 mg/L is high (AHA and CDC). Test when you’re well: a cold can raise it for weeks.'],
        ['Sleep, stress and immunity', 'In one study, people sleeping under 6 hours were about four times more likely to catch a cold after exposure than those sleeping over 7 (Prather et al., Sleep 2015). Long-term stress also weakens immune responses.'],
        ['Exercise', 'Regular moderate exercise is linked with fewer respiratory infections. Very long, hard efforts can briefly lower defences, so recover well after races.'],
        ['Allergies', 'An allergy is the immune system over-reacting to something harmless. Keep your allergies in your Health record, and if you have been prescribed an adrenaline auto-injector, keep it with you and in date.'],
        ['Vaccines', 'Keep a list in your Health record. The adult schedule includes flu every year, a tetanus booster every 10 years, and others by age and health (CDC).']
      ],
      sources: [['CDC: adult immunization schedule', 'https://www.cdc.gov/vaccines/hcp/imz-schedules/adult-age.html'], ['Prather et al. 2015, Sleep (PubMed)', 'https://pubmed.ncbi.nlm.nih.gov/?term=Prather+2015+behaviorally+assessed+sleep+susceptibility+common+cold'], ['NHS: High temperature (fever) in adults', 'https://www.nhs.uk/conditions/fever-in-adults/']],
      help: { urgent: ['A stiff neck, a rash that doesn’t fade under a glass, or a severe headache with fever', 'Trouble breathing, or swelling of the lips, tongue or throat', 'Confusion, or being very hard to wake', 'Fever while your immune system is weakened, for example during chemotherapy'],
        soon: ['A fever of 39.4 °C (103 °F) or higher, or lasting more than 3 days', 'Getting ill very often, or infections that keep coming back', 'Swollen glands for more than 2 weeks without a cold', 'Night sweats or weight loss you can’t explain'], lines: [] },
      links: ['record', 'biology', 'sleep', 'emergency'] },

    gut: { group: 'body', sys: 'digestive', title: 'Gut and digestion', icon: 'gut', eyebrow: 'Digestive system', hint: 'Stool, symptoms, fibre',
      sub: 'Stool, symptoms, liver markers, fibre and your mouth: the whole tract from teeth to colon.',
      tools: [],
      track: (s) => {
        const m = ((s.nutrition && s.nutrition.meals) || {})[today()] || [], L = lastLog('gut'), wk = week('gut').filter((e) => (e.sym || []).length).length;
        return [['Meals logged today', m.length ? `${m.length}` : null, 'fuel'], ['Liver (ALT)', labTxt(s, 'alt'), 'record'], ['Last stool type', L && L.bristol ? `Type ${L.bristol} · ${when(L.d)}` : null, null], ['Days with symptoms this week', week('gut').length ? `${wk}` : null, null], ['Bowel cancer screening', 'See Cancer screening', 'cancer']];
      },
      todo: ['Aim for 25–38 g of fibre a day from plants, beans and whole grains', 'Brush twice a day with fluoride toothpaste and clean between your teeth', 'Book a dental check-up if it has been more than a year'],
      log: { fields: [F.d, { k: 'bristol', label: 'Stool type (Bristol scale)', type: 'radio', opts: BRISTOL }, { k: 'sym', label: 'Symptoms', type: 'checks', opts: ['Bloating', 'Heartburn or reflux', 'Belly pain', 'Nausea', 'Constipation', 'Diarrhoea', 'Bleeding gums', 'Blood in stool', 'Black, tarry stool', 'Vomiting blood'] }, F.note],
        sum: (e) => [e.bristol ? `Type ${e.bristol}` : '', list(e, 'sym') || 'No symptoms'].filter(Boolean).join(' · '),
        flag: (e) => {
          const out = [];
          if (has(e, 'sym', 'Vomiting blood') || has(e, 'sym', 'Black, tarry stool')) out.push(['bad', 'Call your emergency number or go to an emergency department now: this can mean bleeding in the stomach or gut.']);
          if (has(e, 'sym', 'Blood in stool')) out.push(['warn', 'See a doctor soon about blood in your stool, even if it stops. Most causes are minor, but it always needs checking.']);
          if (has(e, 'sym', 'Bleeding gums')) out.push(['warn', 'Bleeding gums usually mean gum inflammation: keep brushing gently but thoroughly, clean between your teeth, and see a dentist.']);
          if (+e.bristol >= 6) out.push(['muted', 'Loose stools: drink plenty to replace fluids. If they last more than 7 days, see a doctor.']);
          return out;
        } },
      learn: [
        ['From mouth to colon', 'Digestion starts with chewing and saliva, continues with stomach acid and enzymes, and most nutrients are absorbed in the small intestine. The colon absorbs water and hosts trillions of microbes that ferment fibre into short-chain fatty acids that feed the gut lining.'],
        ['Fibre and your microbiome', 'Most adults eat about half the fibre they need. In the American Gut Project, eating 30 or more different plants a week went with a more diverse microbiome (McDonald et al., mSystems 2018).'],
        ['Reading your stool chart', 'Types 3 and 4 are typical. Types 1 and 2 mean slow transit: more water, fibre and movement help. Types 6 and 7 mean fast transit, often an infection that settles in a few days.'],
        ['Reflux', 'Smaller meals, not eating in the 3 hours before bed, raising the head of the bed and less alcohol all help. Heartburn most days, or trouble swallowing, needs a doctor.'],
        ['Teeth and gums', 'Gum disease is linked with heart disease and diabetes. Fluoride toothpaste twice a day, cleaning between teeth, less sugar between meals and regular check-ups prevent most problems.'],
        ['Bowel cancer screening', 'In the US, screening is recommended from 45 to 75 (USPSTF, 2021): a stool test every 1 to 3 years, or a colonoscopy every 10 years. The Cancer screening page tracks it.']
      ],
      sources: [['NHS: Bowel cancer symptoms', 'https://www.nhs.uk/conditions/bowel-cancer/symptoms/'], ['USPSTF: colorectal cancer screening', 'https://www.uspreventiveservicestaskforce.org/uspstf/recommendation/colorectal-cancer-screening'], ['McDonald et al. 2018, American Gut (mSystems)', 'https://doi.org/10.1128/mSystems.00031-18'], ['American Dental Association: MouthHealthy', 'https://www.mouthhealthy.org/']],
      help: { urgent: ['Vomiting blood, or something that looks like coffee grounds', 'Black, tarry stools or heavy bleeding from the bottom', 'Sudden, severe belly pain, or a hard, swollen belly', 'Signs of dehydration: no urine for 12 hours, dizziness or confusion'],
        soon: ['Blood in your stool', 'A change in your bowel habit lasting 3 weeks or more', 'Trouble swallowing, or food sticking', 'Losing weight without trying', 'Heartburn most days for 3 weeks or more', 'Diarrhoea for more than 7 days'], lines: [] },
      links: ['digest', 'oral', 'eatout', 'fuel', 'kitchen', 'food', 'cancer', 'record'] },

    kidneys: { group: 'body', sys: 'urinary', title: 'Kidneys and hydration', icon: 'kidney', eyebrow: 'Kidneys and urinary system', hint: 'Kidney labs, hydration, symptoms',
      sub: 'Kidney function, hydration and urinary symptoms. Your kidneys filter about 180 litres of fluid from your blood every day.',
      tools: [],
      track: (s) => {
        const w = ((s.nutrition && s.nutrition.water) || {})[today()], tgt = (() => { try { return OS.targets(s.profile).water; } catch { return null; } })(), L = lastLog('kidneys'), sb = vital(s, 'sbp'), db = vital(s, 'dbp');
        return [['eGFR (filtering)', labTxt(s, 'egfr'), 'record'], ['Creatinine', labTxt(s, 'creat'), 'record'], ['Urine albumin (ACR)', labTxt(s, 'acr'), 'record'], ['Water today', w ? `${(w / 1000).toFixed(2)} L${tgt ? ` of ${(tgt / 1000).toFixed(1)} L` : ''}` : null, 'fuel'], ['Last urine colour', L && L.colour ? `${(URINE.find((u) => u[0] === String(L.colour)) || [])[1] || L.colour} · ${when(L.d)}` : null, null], ['Blood pressure', sb && db ? `${sb.v}/${db.v} mmHg` : null, 'heart']];
      },
      todo: ['Drink enough that your urine is pale yellow most of the day', 'Keep blood pressure and blood sugar in range: they protect your kidneys', 'Ask your doctor before taking anti-inflammatory painkillers, like ibuprofen, regularly'],
      log: { fields: [F.d, { k: 'colour', label: 'Urine colour', type: 'radio', opts: URINE }, { k: 'sym', label: 'Symptoms', type: 'checks', opts: ['Burning or pain when peeing', 'Needing to go often or urgently', 'Waking at night to pee', 'Pain in the side or back', 'Fever or shivering', 'Hard to start, or a weak flow', 'Leaking'] }, F.note],
        sum: (e) => [e.colour ? (URINE.find((u) => u[0] === String(e.colour)) || [])[1] : '', list(e, 'sym') || 'No symptoms'].filter(Boolean).join(' · '),
        flag: (e) => {
          const out = [], burn = has(e, 'sym', 'Burning or pain when peeing');
          if (burn && (has(e, 'sym', 'Fever or shivering') || has(e, 'sym', 'Pain in the side or back'))) out.push(['bad', 'Pain when peeing with fever or back pain can be a kidney infection: see a doctor today.']);
          else if (burn) out.push(['warn', 'Burning when you pee is often a urinary infection: see a doctor or pharmacist in the next day or two.']);
          if (+e.colour === 8) out.push(['warn', 'Red or pink urine can be blood (or beetroot, or some medicines). If it isn’t food, see a doctor within a few days, even if it goes away.']);
          if (+e.colour === 7) out.push(['warn', 'Brown urine can mean dehydration, a liver problem, or muscle breakdown after very hard exercise. Drink water; if it stays brown, or you have muscle pain and weakness after training, get medical advice today.']);
          if (+e.colour === 5 || +e.colour === 6) out.push(['muted', 'Dark urine usually means you need more water.']);
          return out;
        } },
      learn: [
        ['What your kidneys do', 'They filter waste and extra water from the blood, balance salt, potassium and acid, help set blood pressure, make the hormone that tells bone marrow to build red cells, and activate vitamin D.'],
        ['eGFR and albumin', 'eGFR estimates filtering power: 90 or above is normal, and under 60 for 3 months or more means chronic kidney disease. Urine albumin (ACR) above 30 mg/g is an early sign of kidney damage, often before eGFR falls (KDIGO).'],
        ['Hydration', 'Needs vary with body size, heat and exercise; pale yellow urine is a good everyday guide. Drinking several litres within a few hours can be dangerous.'],
        ['Kidney stones', 'More water, less salt and not too much animal protein lower the risk. Don’t cut calcium from food: it binds oxalate in the gut.'],
        ['Bladder and pelvic floor', 'Leaking when you cough, laugh or exercise is common and treatable with pelvic floor training. Waking more than once a night to pee, or a weak flow, is worth mentioning to your doctor.']
      ],
      sources: [['National Kidney Foundation', 'https://www.kidney.org/'], ['KDIGO: CKD evaluation and management', 'https://kdigo.org/guidelines/ckd-evaluation-and-management/'], ['NHS: Urinary tract infections', 'https://www.nhs.uk/conditions/urinary-tract-infections-utis/']],
      help: { urgent: ['No urine for 12 hours or more', 'Severe pain in the side, back or groin that comes in waves, with vomiting or fever', 'Confusion, fast breathing or feeling very unwell with a urinary infection'],
        soon: ['Blood in your urine, even once', 'Pain when peeing with fever or back pain (see a doctor the same day)', 'Urine infections that keep coming back', 'Swollen ankles or face, or very foamy urine', 'eGFR under 60, or urine albumin over 30 mg/g'], lines: [] },
      links: ['record', 'fuel', 'heart', 'biology'] },

    oral: { group: 'body', sys: 'digestive', title: 'Teeth and mouth', icon: 'tooth', eyebrow: 'Oral health', hint: 'Check-ups, gums, daily routine',
      sub: 'Dental check-ups, gums and your daily routine, with the signs that need a dentist. The mouth is where digestion starts, and gum health is linked with diabetes and the heart.',
      tools: [],
      track: () => {
        const of = (t) => logs('oral').filter((e) => e.type === t).slice(-1)[0], ck = of('Dental check-up'), cl = of('Cleaning (hygienist)'), bl = of('Bleeding gums');
        const days = new Set(week('oral').filter((e) => Array.isArray(e.routine) && e.routine.includes('Brushed twice')).map((e) => e.d)).size;
        return [['Last dental check-up', ck ? when(ck.d) : null, 'care'], ['Next check-up due', nextOral(), null], ['Last cleaning', cl ? when(cl.d) : null, null], ['Days brushed twice, last 7', days ? `${days} of 7` : null, null], ['Last bleeding gums', bl ? when(bl.d) : null, null]];
      },
      todo: ['Brush for two minutes twice a day with fluoride toothpaste, last thing at night and one other time; spit, don’t rinse', 'Clean between your teeth once a day with floss or interdental brushes', 'Keep sugary food and drinks to mealtimes rather than between them', 'See your dentist as often as they advise'],
      extra: () => { const v = ((read().settings || {}).oral || {}).every || 12; return `<label class="field ar-set" for="ar-or-every"><span>How often does your dentist want to see you? They set this from your own risk.</span><select id="ar-or-every" data-change="ar-set" data-r="oral" data-k="every">${[[3, 'Every 3 months'], [6, 'Every 6 months'], [12, 'Every year'], [18, 'Every 18 months'], [24, 'Every 2 years']].map(([m, l]) => `<option value="${m}"${+v === m ? ' selected' : ''}>${l}</option>`).join('')}</select></label>`; },
      log: { fields: [F.d, { k: 'type', label: 'What happened?', type: 'select', opts: ['Daily routine', 'Dental check-up', 'Cleaning (hygienist)', 'Filling or other treatment', 'Bleeding gums', 'Toothache', 'Sensitive teeth', 'Dry mouth', 'Mouth ulcer', 'Loose tooth', 'Swelling in the face or jaw', 'Knocked-out tooth'] },
        { k: 'routine', label: 'Today I…', type: 'checks', opts: ['Brushed twice', 'Cleaned between teeth', 'Used fluoride toothpaste', 'Kept sugar to mealtimes'] }, F.note],
        sum: (e) => [e.type, list(e, 'routine'), e.note].filter(Boolean).join(' · '),
        flag: (e) => {
          if (e.type === 'Swelling in the face or jaw') return [['bad', 'Swelling that spreads to your eye or neck, or makes it hard to breathe, swallow or open your mouth: call your emergency number or go to an emergency department now. Any other swelling from a tooth needs a dentist today.']];
          if (e.type === 'Knocked-out tooth') return [['bad', 'For an adult tooth: hold it by the crown, not the root, rinse it briefly if it is dirty, and push it back into the socket if you can, or keep it in milk. See a dentist or urgent dental service straight away: the sooner, the better the chance it can be saved. Don’t put a baby tooth back.']];
          if (e.type === 'Mouth ulcer') return [['warn', 'Most mouth ulcers heal within two weeks. One that lasts more than three weeks, or a red or white patch or a lump, needs a dentist or doctor to check it.']];
          if (e.type === 'Bleeding gums') return [['warn', 'Gums that bleed when you brush are usually the first sign of gum disease, which can be reversed at this stage. Keep brushing gently, clean between your teeth every day, and book a check-up if it lasts more than a week or two.']];
          if (e.type === 'Toothache') return [['warn', 'A toothache that lasts more than two days, or comes with a fever or swelling, needs a dentist soon.']];
          if (e.type === 'Loose tooth') return [['warn', 'An adult tooth that becomes loose can mean advanced gum disease or an injury: see a dentist.']];
          if (e.type === 'Dry mouth') return [['muted', 'A dry mouth raises the risk of tooth decay, and many medicines cause it: ask your pharmacist. Sipping water and sugar-free gum can help.']];
          if (e.type === 'Sensitive teeth') return [['muted', 'A toothpaste for sensitive teeth often helps within a few weeks. Sudden sensitivity in one tooth is worth a check.']];
          return [];
        } },
      learn: [
        ['Why the mouth matters', 'Tooth decay and gum disease are among the most common diseases in the world: the WHO estimates that oral diseases affect close to 3.5 billion people. Both are largely preventable.'],
        ['Gum disease', 'It starts as gingivitis: red, swollen gums that bleed when you brush. Removing the plaque reverses it. Left alone it can become periodontitis, which destroys the bone that holds teeth and is a major cause of tooth loss in adults. Smoking is a major cause, and diabetes and gum disease make each other worse.'],
        ['Tooth decay', 'Bacteria in plaque turn sugar into acid that dissolves enamel. How often you have sugar matters as much as how much, so keep sweet food and drinks to mealtimes. Fluoride hardens enamel, and spitting out toothpaste instead of rinsing leaves more of it on your teeth.'],
        ['Dry mouth', 'Saliva protects teeth. Hundreds of medicines can reduce it, as can some conditions and radiotherapy to the head and neck. Tell your dentist about the medicines you take.'],
        ['Mouth cancer', 'Tobacco and alcohol, especially together, are the main causes, and HPV causes many cancers at the back of the throat. An ulcer, a red or white patch or a lump that lasts more than three weeks needs checking. Dentists look for these at check-ups.'],
        ['How often to see a dentist', 'There is no single rule: your dentist sets the interval from your own risk. UK guidance (NICE) gives 3 to 24 months for adults and 3 to 12 months for children.']
      ],
      sources: [['WHO: Oral health fact sheet', 'https://www.who.int/news-room/fact-sheets/detail/oral-health'], ['NIDCR: Gum disease', 'https://www.nidcr.nih.gov/health-info/gum-disease'], ['NIDCR: Tooth decay', 'https://www.nidcr.nih.gov/health-info/tooth-decay'], ['NIDCR: Dry mouth', 'https://www.nidcr.nih.gov/health-info/dry-mouth'], ['NHS: How to keep your teeth clean', 'https://www.nhs.uk/live-well/healthy-teeth-and-gums/how-to-keep-your-teeth-clean/'], ['NHS: Mouth cancer', 'https://www.nhs.uk/conditions/mouth-cancer/'], ['NHS: Mouth ulcers', 'https://www.nhs.uk/conditions/mouth-ulcers/'], ['NHS: Dental abscess', 'https://www.nhs.uk/conditions/dental-abscess/'], ['NICE CG19: Dental checks, intervals between oral health reviews', 'https://www.nice.org.uk/guidance/cg19']],
      help: { urgent: ['Swelling of the face, eye or neck from a tooth, especially with a fever or trouble breathing, swallowing or opening your mouth', 'A knocked-out adult tooth: see a dentist straight away', 'Bleeding after a tooth was taken out that doesn’t stop with firm pressure'],
        soon: ['Toothache lasting more than two days', 'A mouth ulcer, a red or white patch, or a lump lasting more than three weeks', 'Gums that keep bleeding, or teeth that feel loose', 'A broken tooth or a lost filling'], lines: [] },
      links: ['gut', 'care', 'meds', 'substances'] },

    senses: { group: 'body', sys: 'senses', title: 'Eyes, ears and senses', icon: 'eye', eyebrow: 'Senses', hint: 'Amsler grid, hearing check',
      sub: 'Check your vision and hearing at home to spot change over time, and know when to get them tested properly.',
      tools: [], widgets: ['amsler', 'hearing'],
      track: (s) => {
        const d = read(), am = (d.amsler || []), hr = (d.hear || []).slice(-1)[0], eye = (k) => am.filter((x) => x.eye === k).slice(-1)[0];
        const ex = (t) => logs('senses').filter((e) => e.type === t).slice(-1)[0];
        const amT = eye('L') || eye('R') ? ['L', 'R'].map((k) => { const x = eye(k); return x ? `${k === 'L' ? 'Left' : 'Right'} ${x.ok ? 'clear' : 'changes'}` : null; }).filter(Boolean).join(' · ') : null;
        const C = checkups(s), nx = (k) => { const c = C.find((x) => x.k === k); return c && c.due ? (c.overdue ? `Due now (${whenY(c.due)})` : whenY(c.due)) : null; };
        return [['Amsler grid', amT, null], ['Hearing check', hr ? `${when(atDay(hr.at))}${hr.note ? ` · ${hr.note}` : ''}` : null, null], ['Last eye exam', ex('Eye exam') ? when(ex('Eye exam').d) : null, 'care'], ['Next eye exam due', nx('eye'), 'care'], ['Last hearing test', ex('Hearing test') ? when(ex('Hearing test').d) : null, 'care'], ['Next hearing test due', nx('hear'), 'care'], ['Balance', 'See Function tests', 'function']];
      },
      extra: (s) => { const S = (read().settings || {}).senses || {}, C = checkups(s), why = (k) => esc((C.find((x) => x.k === k) || {}).why || ''), sel = (id, k, cur, opts) => `<select id="${id}" data-change="ar-set" data-r="senses" data-k="${k}">${opts.map(([m, l]) => `<option value="${m}"${String(cur || '') === String(m) ? ' selected' : ''}>${l}</option>`).join('')}</select>`;
        return `<label class="field ar-set" for="ar-se-eye"><span>How often should you have an eye exam? Now: ${why('eye')}.</span>${sel('ar-se-eye', 'eyeEvery', S.eyeEvery, [['', 'As Myo suggests for my age'], [12, 'Every year'], [24, 'Every 2 years'], [36, 'Every 3 years']])}</label>
          <label class="field ar-set" for="ar-se-hear"><span>How often should you have a hearing test? Now: ${why('hear')}.</span>${sel('ar-se-hear', 'hearEvery', S.hearEvery, [['', 'As Myo suggests for my age'], [12, 'Every year'], [36, 'Every 3 years'], [120, 'Every 10 years']])}</label>
          <p class="fine">Due dates show in Care and calendar. Log each exam below with the date you had it.</p>`; },
      todo: ['At screens, every 20 minutes look at something 20 feet away for 20 seconds', 'Keep headphones under about 60% volume, and wear ear protection at loud events', 'Book an eye exam every 1–2 years, or as your eye doctor advises'],
      log: { fields: [F.d, { k: 'type', label: 'What happened?', type: 'select', opts: ['Eye exam', 'Hearing test', 'Eye strain or dry eyes', 'Ringing in the ears', 'Change in smell or taste', 'Dizziness or vertigo', 'Sudden change in vision', 'Sudden hearing loss'] }, F.note],
        sum: (e) => [e.type, e.note].filter(Boolean).join(' · '),
        flag: (e) => {
          if (e.type === 'Sudden change in vision') return [['bad', 'Sudden loss or change of vision, a curtain or shadow over your sight, or new double vision: call your emergency number or go to an emergency department now.']];
          if (e.type === 'Sudden hearing loss') return [['bad', 'Sudden hearing loss, especially in one ear, needs a doctor today: treatment works best when it starts early.']];
          if (e.type === 'Dizziness or vertigo') return [['warn', 'If dizziness came on suddenly with weakness, numbness, slurred speech or a severe headache, call your emergency number. If it keeps coming back, see your doctor.']];
          if (e.type === 'Ringing in the ears') return [['muted', 'Ringing in one ear only, or with hearing loss, is worth a hearing test.']];
          return [];
        } },
      learn: [
        ['Vision', 'Much of the sight lost to macular degeneration, glaucoma and diabetes can be prevented or slowed when found early. Glaucoma has no early symptoms: only an eye exam finds it. People with diabetes need a dilated eye exam every year, or as advised.'],
        ['The Amsler grid', 'A grid that shows changes in central vision. Check each eye on its own at reading distance, with reading glasses if you use them. New wavy, blurred or missing lines need an eye doctor within a day or two.'],
        ['Hearing', 'Noise damage to hearing is permanent and preventable. Untreated hearing loss in midlife is one of the largest changeable risk factors for dementia (Lancet Commission, 2024), and hearing aids, when needed, help.'],
        ['Smell and taste', 'Smell fades with age and after viral infections. A loss that doesn’t recover is worth mentioning to your doctor.'],
        ['Balance', 'Balance relies on the inner ear, the eyes and sensors in muscles and joints. Standing on one leg is a simple test you can track on the Function page.']
      ],
      sources: [['American Academy of Ophthalmology: the Amsler grid', 'https://www.aao.org/eye-health/tips-prevention/facts-about-amsler-grid-daily-vision-test'], ['NIDCD: Sudden deafness', 'https://www.nidcd.nih.gov/health/sudden-deafness'], ['NIDCD: Noise-induced hearing loss', 'https://www.nidcd.nih.gov/health/noise-induced-hearing-loss'], ['Lancet Commission on dementia prevention, 2024 report', 'https://doi.org/10.1016/S0140-6736(24)01296-0']],
      help: { urgent: ['Sudden loss of vision, a curtain or shadow over your sight, or new flashes with many new floaters', 'Sudden double vision, a drooping face, slurred speech or weakness: possible stroke, call now', 'A painful red eye with blurred vision, headache or vomiting'],
        soon: ['Sudden hearing loss in one ear: see a doctor the same day', 'New wavy, blurred or missing lines on the Amsler grid', 'Ringing in one ear only, or with hearing loss', 'Dizziness that keeps coming back', 'Loss of smell or taste that lasts more than a few weeks'], lines: [] },
      links: ['function', 'atlas', 'care', 'env'] },

    sexual: { group: 'body', sys: 'repro', title: 'Sexual and reproductive health', icon: 'sexual', eyebrow: 'Reproductive system', hint: 'Testing, vaccines, contraception',
      sub: 'Testing, vaccines, contraception and sexual well-being, for every body and every relationship. What you record here stays on this device.',
      tools: [],
      track: (s) => {
        const of = (t) => logs('sexual').filter((e) => e.type === t).slice(-1)[0], sti = of('STI test'), hiv = of('HIV test'), cx = of('Cervical screening'), hpv = logs('sexual').filter((e) => e.type === 'HPV vaccine dose').length;
        const days = Object.keys((s.cycle && s.cycle.days) || {}).length;
        return [['Last STI test', sti ? when(sti.d) : null, null], ['Next test due', nextDue(), null], ['Last HIV test', hiv ? when(hiv.d) : null, null], ['HPV vaccine doses logged', hpv ? `${hpv}` : null, null], ['Cervical screening (if you have a cervix)', cx ? when(cx.d) : null, 'cancer'], ['Cycle days logged', days ? `${days}` : null, 'cycle']];
      },
      todo: ['Agree on testing with new partners, and use condoms to lower STI risk', 'Ask about the HPV vaccine if you’re 26 or under, or 27–45 if your clinician advises', 'If you have a cervix, keep cervical screening up to date'],
      extra: () => { const v = ((read().settings || {}).sexual || {}).every || 12; return `<label class="field ar-set" for="ar-sx-every"><span>How often should you test? Your clinician can advise.</span><select id="ar-sx-every" data-change="ar-set" data-r="sexual" data-k="every">${[[12, 'Every year'], [6, 'Every 6 months'], [3, 'Every 3 months (for example on PrEP)']].map(([m, l]) => `<option value="${m}"${+v === m ? ' selected' : ''}>${l}</option>`).join('')}</select></label>`; },
      log: { fields: [F.d, { k: 'type', label: 'What was it?', type: 'select', opts: ['STI test', 'HIV test', 'Cervical screening', 'HPV vaccine dose', 'Contraception or PrEP review', 'Symptom or concern'] }, { k: 'res', label: 'Result', type: 'select', opts: ['Not applicable', 'Negative or normal', 'Waiting for result', 'Positive or abnormal'] }, F.note],
        sum: (e) => [e.type, e.res && e.res !== 'Not applicable' ? e.res : ''].filter(Boolean).join(' · '),
        flag: (e) => {
          const out = [];
          if (e.type === 'Symptom or concern') out.push(['warn', 'See a sexual health clinic or your doctor: most symptoms have simple, effective treatment, and testing is confidential.']);
          if (e.res === 'Positive or abnormal') out.push(['warn', 'Follow your clinic’s advice and finish any treatment. Recent partners should be tested; many clinics can tell them anonymously.']);
          return out;
        } },
      learn: [
        ['Who should test, and how often', 'The CDC recommends that everyone aged 13 to 64 has an HIV test at least once; that sexually active people with a cervix under 25 test for chlamydia and gonorrhoea every year; and that men who have sex with men test at least yearly, or every 3 to 6 months with more risk. Test between new partners.'],
        ['HPV vaccine', 'Recommended at 11–12, with catch-up to age 26; adults 27 to 45 can decide with their clinician (CDC). It prevents most cancers of the cervix, anus and throat caused by HPV.'],
        ['Cervical screening', 'If you have a cervix: from 21 to 29 a Pap test every 3 years; from 30 to 65 an HPV test every 5 years, or a Pap test every 3 years (USPSTF, 2018).'],
        ['PrEP and PEP', 'PrEP is medicine that prevents HIV. PEP, started within 72 hours of a possible exposure, can stop HIV taking hold. Both need a clinician; Myo only reminds you of tests and reviews.'],
        ['Contraception', 'Options range from condoms to pills, rings, implants and IUDs; the long-acting methods are the most effective. A clinician can help you choose. Emergency contraception works best the sooner it’s used.'],
        ['Sexual function', 'Changes in desire or arousal, erection problems or pain during sex are common and usually treatable. Erection problems can be an early sign of heart or blood vessel disease, so they’re worth raising with your doctor.'],
        ['Consent and safety', 'Sex should always be freely agreed, by everyone, every time. If you’ve been hurt or pressured, the RAINN hotline is free and confidential: 800-656-4673.']
      ],
      sources: [['CDC: STI screening recommendations', 'https://www.cdc.gov/std/treatment-guidelines/screening-recommendations.htm'], ['CDC: HPV vaccine recommendations', 'https://www.cdc.gov/hpv/hcp/vaccination-considerations/index.html'], ['USPSTF: cervical cancer screening', 'https://www.uspreventiveservicestaskforce.org/uspstf/recommendation/cervical-cancer-screening'], ['CDC: PrEP', 'https://www.cdc.gov/hiv/prevention/prep.html']],
      help: { urgent: ['A possible HIV exposure: PEP must start within 72 hours, so go to an emergency department or sexual health clinic now', 'Severe pelvic or belly pain, especially with a missed period, or very heavy bleeding', 'If you’ve been sexually assaulted: emergency care can treat injuries, help prevent HIV and pregnancy, and collect evidence if you choose'],
        soon: ['Unusual discharge, sores, lumps, itching or pain', 'Pain during sex, or bleeding after sex or between periods', 'Erection problems that last, or a change in desire that bothers you', 'Trying to conceive for 12 months (6 months if 35 or older) without success'],
        lines: [['RAINN sexual assault hotline', '<a href="tel:18006564673">800-656-4673</a>: free and confidential, 24/7.'], ['Find free and low-cost testing (US)', '<a href="https://gettested.cdc.gov" target="_blank" rel="noopener">gettested.cdc.gov</a>']] },
      links: ['cycle', 'pregnancy', 'record', 'cancer'] },

    social: { group: 'life', life: ['people', 'purpose', 'play'], title: 'Connection and meaning', icon: 'people', eyebrow: 'Relationships, play and purpose', hint: 'Loneliness, well-being, time with people',
      sub: 'People, time in nature, play and the things that make life feel worthwhile. They shape health as much as food and exercise.',
      tools: ['lonely', 'ons4'],
      track: (s) => {
        const w = week('social'), ppl = w.filter((e) => /people|Call/.test(e.kind || '')), nat = w.filter((e) => e.kind === 'Time in nature'), mean = w.filter((e) => /meaningful|Volunteer|Faith/.test(e.kind || '')), o = lastCheck('ons4');
        return [['Loneliness', ckTxt('lonely', s), null], ['Life satisfaction', o ? `${o.answers[0]}/10 · ${when(atDay(o.at))}` : null, null], ['Feels worthwhile', o ? `${o.answers[1]}/10` : null, null], ['Time with people this week', ppl.length ? `${sum(ppl, 'mins')} min` : null, null], ['Time in nature this week', nat.length ? `${sum(nat, 'mins')} of 120 min` : null, 'env'], ['Meaningful moments this week', mean.length ? `${mean.length}` : null, null]];
      },
      todo: ['Have one unhurried conversation with someone you care about', 'Spend 120 minutes in nature over the week, in any number of visits', 'Do one thing for someone else: helping lifts the helper too'],
      log: { fields: [F.d, { k: 'kind', label: 'What did you do?', type: 'select', opts: ['Time with people in person', 'Call or video with someone', 'Time in nature', 'Play, a hobby or something creative', 'Volunteering or helping someone', 'Faith, spiritual practice or reflection', 'Something meaningful or a goal step'] }, { k: 'mins', label: 'Minutes', type: 'number', min: 0, max: 1440, step: 5 }, F.note],
        sum: (e) => [e.kind, e.mins ? `${e.mins} min` : ''].filter(Boolean).join(' · '), flag: () => [] },
      learn: [
        ['Connection is health', 'Social connection lowers the risk of heart disease, stroke, dementia, depression and early death. Lacking it raises the risk of early death about as much as smoking up to 15 cigarettes a day (US Surgeon General’s advisory, 2023).'],
        ['Nature', 'People who spent at least 120 minutes a week in nature reported better health and well-being than those who spent none, however they split the time (White et al., Scientific Reports 2019).'],
        ['Play and rest', 'Hobbies, games, music and making things lower stress and keep the brain learning. Rest isn’t laziness: it’s when body and mind recover.'],
        ['Purpose', 'A strong sense of purpose is linked with longer life in large studies (Alimujiang et al., JAMA Network Open 2019). Purpose can come from work, family, faith, creativity or helping others.'],
        ['Faith and spirituality', 'For many people a faith or spiritual practice brings community, meaning and calm. Myo respects every belief, and none.'],
        ['Building connection', 'Small, regular contact beats rare big events: a weekly call, a class, a team, a club or a faith group. Saying yes to invitations, and making them, both count.']
      ],
      sources: [['US Surgeon General: Our Epidemic of Loneliness and Isolation (2023)', 'https://www.hhs.gov/sites/default/files/surgeon-general-social-connection-advisory.pdf'], ['White et al. 2019, Scientific Reports', 'https://www.nature.com/articles/s41598-019-44097-3'], ['Alimujiang et al. 2019, JAMA Network Open', 'https://doi.org/10.1001/jamanetworkopen.2019.4270'], ['ONS: personal well-being', 'https://www.ons.gov.uk/peoplepopulationandcommunity/wellbeing']],
      help: { urgent: ['If you feel hopeless or think about ending your life, call or text 988 now'],
        soon: ['Feeling lonely most of the time for weeks', 'Low mood or anxiety lasting more than two weeks: take a check on the Mind page', 'Feeling unsafe in a relationship'],
        lines: [['988 Suicide & Crisis Lifeline', 'Call or text <a href="tel:988">988</a>, 24/7.'], ['National Domestic Violence Hotline', '<a href="tel:18007997233">1-800-799-7233</a>, or text START to 88788.'], ['211', 'Call <a href="tel:211">211</a> for local groups, support and services (US).']] },
      links: ['mind', 'life', 'journal', 'optimize', 'env'] },

    substances: { group: 'life', life: ['subst'], title: 'Alcohol, nicotine and other substances', icon: 'glass', eyebrow: 'Substances', hint: 'AUDIT-C, drinks, nicotine, caffeine',
      sub: 'Honest tracking of alcohol, nicotine, cannabis and caffeine, with free checks and help to cut down. No judgement, and it stays on this device.',
      tools: ['auditc', 'hsi'],
      track: (s) => {
        const w = week('substances'), dry = w.filter((e) => +e.drinks === 0).length, L = lastLog('substances'), alc = extr(s, 'alcohol');
        return [['Alcohol check (AUDIT-C)', ckTxt('auditc', s), null], ['Drinks this week', w.length ? `${sum(w, 'drinks')}` : null, null], ['Alcohol-free days logged this week', w.length ? `${dry}` : null, null], ['Nicotine this week', w.some((e) => e.nic != null && e.nic !== '') ? `${sum(w, 'nic')}` : null, null], ['Caffeine on last log', L && L.caf ? `${L.caf} mg` : null, null], ['Health record: drinks a week', alc != null && alc !== '' ? `${alc}` : null, 'record']];
      },
      todo: ['Have at least two alcohol-free days a week', 'Keep caffeine to 400 mg a day or less, and none in the 8 hours before bed', 'If you smoke or vape, set a quit date and get support: it doubles your chances'],
      log: { fields: [F.d, { k: 'drinks', label: 'Standard drinks', type: 'number', min: 0, max: 60, step: 0.5 }, { k: 'nic', label: 'Cigarettes or vape sessions', type: 'number', min: 0, max: 200, step: 1 }, { k: 'can', label: 'Cannabis uses', type: 'number', min: 0, max: 50, step: 1 }, { k: 'caf', label: 'Caffeine (mg)', type: 'number', min: 0, max: 2000, step: 10 }, F.note],
        sum: (e) => [e.drinks != null && e.drinks !== '' ? `${e.drinks} drink${+e.drinks === 1 ? '' : 's'}` : '', e.nic ? `nicotine ${e.nic}` : '', e.can ? `cannabis ${e.can}` : '', e.caf ? `${e.caf} mg caffeine` : ''].filter(Boolean).join(' · ') || 'Nothing logged',
        flag: (e) => {
          const out = [];
          if (+e.drinks >= 5) out.push(['warn', 'Five or more drinks in a day counts as binge drinking (four or more for many people). It raises the risk of injury and heart rhythm problems, and hurts sleep for days.']);
          if (+e.caf > 400) out.push(['warn', 'More than 400 mg of caffeine a day can cause a racing heart, anxiety and poor sleep.']);
          return out;
        } },
      learn: [
        ['What is a standard drink?', 'In the US it is 14 g of pure alcohol: about 12 oz of 5% beer, 5 oz of 12% wine, or 1.5 oz of 40% spirits. Many pours are bigger: a pint of strong beer can be two.'],
        ['Alcohol and your body', 'Alcohol cuts deep and REM sleep, lowers heart rate variability, raises blood pressure and causes at least seven types of cancer. Less is better; the WHO says no level of drinking is safe for health (2023).'],
        ['Stopping smoking', 'Within weeks circulation and breathing improve; within 1–2 years the risk of a heart attack drops sharply; after about 10 years the risk of lung cancer is about half that of someone who still smokes (CDC). Counselling plus medicine works best: ask a pharmacist or doctor.'],
        ['Vaping', 'Vapes contain nicotine, which is addictive, and aren’t risk-free. For adults who smoke, switching completely is less harmful than smoking, but quitting both is best.'],
        ['Cannabis', 'Cannabis can worsen sleep quality over time and impairs driving for hours. Frequent use is linked with dependence, and in young people with mental health problems. Products today are much stronger than in the past.'],
        ['Caffeine', 'Up to 400 mg a day, about four cups of brewed coffee, isn’t linked with harm for most healthy adults (FDA). During pregnancy the usual advice is 200 mg or less.'],
        ['If you drink heavily every day', 'Stopping suddenly can cause dangerous withdrawal, including seizures. Talk to a doctor first: medical help makes stopping safe.']
      ],
      sources: [['NIAAA: What is a standard drink?', 'https://www.niaaa.nih.gov/alcohols-effects-health/what-standard-drink'], ['WHO Europe: no level of alcohol consumption is safe (2023)', 'https://www.who.int/europe/news/item/04-01-2023-no-level-of-alcohol-consumption-is-safe-for-our-health'], ['CDC: benefits of quitting', 'https://www.cdc.gov/tobacco/about/benefits-of-quitting.html'], ['FDA: how much caffeine is too much?', 'https://www.fda.gov/consumers/consumer-updates/spilling-beans-how-much-caffeine-too-much'], ['smokefree.gov', 'https://smokefree.gov/']],
      help: { urgent: ['Signs of an overdose: very slow or no breathing, blue lips, can’t be woken. Call your emergency number, and give naloxone if you have it (see Emergency)', 'Shaking, confusion, seeing things or a seizure after stopping drinking'],
        soon: ['Drinking or using more than you mean to, or not being able to cut down', 'Needing a drink or drug to start the day or to cope', 'Using while pregnant or trying to conceive'],
        lines: [['SAMHSA National Helpline', '<a href="tel:18006624357">1-800-662-4357</a>: free, confidential treatment referral, 24/7.'], ['Quitline', '<a href="tel:18007848669">1-800-QUIT-NOW</a> (1-800-784-8669): free help to stop smoking or vaping.'], ['Find treatment', '<a href="https://findtreatment.gov" target="_blank" rel="noopener">findtreatment.gov</a> lists licensed treatment near you.']] },
      links: ['record', 'sleep', 'heart', 'emergency', 'mind'] },

    work: { group: 'life', life: ['work', 'money'], title: 'Work and money', icon: 'work', eyebrow: 'Livelihood', hint: 'Burnout, hours, money stress',
      sub: 'Burnout, hours, money stress and the cost of care: what you do all day, and how you pay for life, shape your health.',
      tools: ['burnout', 'money'],
      track: (s) => {
        const L = lastLog('work');
        return [['Burnout', ckTxt('burnout', s), null], ['Hours worked (last log)', L && L.hours != null && L.hours !== '' ? `${L.hours} h · ${when(L.d)}` : null, null], ['Work stress (last log)', L && L.stress ? `${L.stress} of 5` : null, null], ['Money stress check', ckTxt('money', s), null], ['Money stress (last log)', L && L.money ? `${L.money} of 5` : null, null], ['Night shifts', extr(s, 'shift') || null, 'record']];
      },
      todo: ['Take real breaks: a short walk or time outside, away from screens', 'Stand up and move for a few minutes every 30–60 minutes of sitting', 'Know your health costs: check what your plan covers before you need it'],
      log: { fields: [F.d, { k: 'hours', label: 'Hours worked this week', type: 'number', min: 0, max: 120, step: 1 }, { k: 'breaks', label: 'Days with a proper break', type: 'number', min: 0, max: 7, step: 1 }, { k: 'stress', label: 'Work stress', type: 'scale', lo: 'calm', hi: 'overwhelmed' }, { k: 'money', label: 'Money stress', type: 'scale', lo: 'none', hi: 'severe' }, F.note],
        sum: (e) => [e.hours != null && e.hours !== '' ? `${e.hours} h` : '', e.stress ? `work stress ${e.stress}/5` : '', e.money ? `money stress ${e.money}/5` : ''].filter(Boolean).join(' · ') || 'Logged',
        flag: (e) => {
          const out = [];
          if (+e.hours >= 55) out.push(['warn', 'Working 55 or more hours a week is linked with a higher risk of stroke and heart disease (WHO and ILO, 2021). Protect sleep and look at what can change.']);
          if (+e.stress >= 4 && +e.money >= 4) out.push(['warn', 'Work and money stress are both high. Take the burnout and money checks, and see Get help.']);
          return out;
        } },
      learn: [
        ['Burnout', 'The WHO describes burnout as exhaustion, distance from or cynicism about your job, and feeling less effective, caused by long-term workplace stress that hasn’t been managed. It’s about the job, not a personal weakness: change the load, not only the coping.'],
        ['Long hours', 'Working 55 hours or more a week was linked with an estimated 35% higher risk of stroke and 17% higher risk of dying from heart disease, compared with 35–40 hours (WHO and ILO, 2021).'],
        ['Sitting and screens', 'Long, unbroken sitting raises blood sugar and stiffens the body. Break it up, set your screen at eye level, and use the 20-20-20 rule for your eyes.'],
        ['Shift and night work', 'Night shifts disturb the body clock. Keep a steady sleep window on work days, make daytime sleep dark and cool, and plan meals ahead. The Sleep page can study your sleep across shifts.'],
        ['Money and health', 'Money stress is linked with worse sleep, mood and blood pressure, and with skipped care. Small steps help: a buffer for surprises, automatic saving, and knowing what you can claim.'],
        ['Paying for care', 'Ask for prices and generic options, check whether a test is covered before it’s done, and use HSA or FSA money if you have it. US hospitals must publish prices for common services.']
      ],
      sources: [['WHO: burn-out, an occupational phenomenon', 'https://www.who.int/news/item/28-05-2019-burn-out-an-occupational-phenomenon-international-classification-of-diseases'], ['WHO and ILO: long working hours (2021)', 'https://www.who.int/news/item/17-05-2021-long-working-hours-increasing-deaths-from-heart-disease-and-stroke-who-ilo'], ['CFPB: financial well-being tools', 'https://www.consumerfinance.gov/consumer-tools/financial-well-being/'], ['NFCC: nonprofit credit counselling', 'https://www.nfcc.org/']],
      help: { urgent: ['If work or money stress leaves you feeling hopeless or unsafe, call or text 988 now'],
        soon: ['Exhaustion, dread or cynicism about work most days for weeks', 'Skipping medicines, care or food because of cost: tell your clinician', 'Debt you can’t see a way through'],
        lines: [['988 Suicide & Crisis Lifeline', 'Call or text <a href="tel:988">988</a>, 24/7.'], ['211', 'Call <a href="tel:211">211</a> for local help with bills, food, housing and work (US).'], ['Employee assistance programme', 'Many employers offer free, confidential counselling: ask HR or check your benefits.'], ['NFCC', '<a href="https://www.nfcc.org" target="_blank" rel="noopener">nfcc.org</a>: free or low-cost nonprofit credit counselling.']] },
      links: ['learn', 'sleep', 'mind', 'life', 'record'] },

    family: { group: 'life', life: ['family'], title: 'Family and caregiving', icon: 'family', eyebrow: 'Family', hint: 'Caregiving strain, family history',
      sub: 'Caring for children, parents, a partner or anyone else, while keeping your own health on track.',
      tools: ['carer'],
      track: (s) => {
        const L = lastLog('family'), fam = ((s.record && s.record.hist && s.record.hist.family) || []).length;
        return [['Caregiving strain', ckTxt('carer', s), null], ['Hours of care (last log)', L && L.hours != null && L.hours !== '' ? `${L.hours} h · ${when(L.d)}` : null, null], ['Time for yourself (last log)', L && L.me != null && L.me !== '' ? `${L.me} h` : null, null], ['Family health history', fam ? `${fam} entr${fam === 1 ? 'y' : 'ies'}` : null, 'record'], ['Planning ahead', 'See the Atlas end-of-life guide', 'atlas']];
      },
      todo: ['Write down your family health history: it can change when your screening starts', 'Ask for one specific kind of help this week', 'Keep your own appointments: carers often put them off'],
      log: { fields: [F.d, { k: 'who', label: 'Who are you caring for?', type: 'select', opts: ['A child', 'A parent or older relative', 'A partner', 'Someone with a disability or illness', 'Several people'] }, { k: 'hours', label: 'Hours of care this week', type: 'number', min: 0, max: 168, step: 1 }, { k: 'me', label: 'Hours for yourself this week', type: 'number', min: 0, max: 168, step: 1 }, { k: 'strain', label: 'How heavy did it feel?', type: 'scale', lo: 'light', hi: 'too much' }, F.note],
        sum: (e) => [e.who, e.hours != null && e.hours !== '' ? `${e.hours} h care` : '', e.me != null && e.me !== '' ? `${e.me} h for you` : '', e.strain ? `strain ${e.strain}/5` : ''].filter(Boolean).join(' · '),
        flag: (e) => (+e.hours >= 20 && +e.strain >= 4 ? [['warn', 'You’re giving a lot of care. Look into respite, share tasks where you can, and book your own check-up.']] : []) },
      learn: [
        ['Carers need care too', 'Family carers have higher rates of stress, depression and missed health care. Regular breaks (respite), practical help and support groups make caring easier to keep up.'],
        ['Family health history', 'Heart disease, some cancers, diabetes and other conditions run in families and can change when screening should start. Record your parents’, siblings’ and grandparents’ conditions and ages in your Health record.'],
        ['Parenting', 'Children learn health habits by watching: shared meals, active play, screen-free bedtimes and talking about feelings. Your own sleep and stress matter to them too.'],
        ['Ageing parents', 'Talk early about wishes for care, money and medical decisions. Falls, medicines and loneliness are common risks worth checking together.'],
        ['Planning ahead', 'An advance directive and a healthcare proxy make sure wishes are known. The Atlas has an end-of-life guide.'],
        ['Whose data is this?', 'Myo is for your own health. Please don’t enter other people’s medical details here; a child’s health belongs with their own care team.']
      ],
      sources: [['Eldercare Locator (US Administration for Community Living)', 'https://eldercare.acl.gov/'], ['Family Caregiver Alliance', 'https://www.caregiver.org/'], ['CDC: family health history', 'https://www.cdc.gov/family-health-history/about/index.html'], ['ARCH National Respite Network', 'https://archrespite.org/']],
      help: { urgent: ['If someone you care for is in danger, or you fear you might hurt them or yourself, call your emergency number or 988'],
        soon: ['Caring is affecting your sleep, health or work most weeks', 'You’re worried about a child’s or parent’s safety, memory or mood: talk to their doctor'],
        lines: [['Eldercare Locator', '<a href="tel:18006771116">1-800-677-1116</a>: local services for older adults and carers (US).'], ['988 Suicide & Crisis Lifeline', 'Call or text <a href="tel:988">988</a>, 24/7.'], ['Childhelp National Child Abuse Hotline', '<a href="tel:18004224453">1-800-422-4453</a>, 24/7.']] },
      links: ['record', 'atlas', 'care', 'mind'] }
  };

  function nextOral() {
    const L = logs('oral').filter((e) => e.type === 'Dental check-up').slice(-1)[0];
    if (!L) return null;
    const every = +(((read().settings || {}).oral || {}).every) || 12, due = new Date(L.d + 'T12:00:00'); due.setMonth(due.getMonth() + every);
    const k = dayKey(due); return k <= today() ? `Due now (${whenY(k)})` : whenY(k);
  }
  function nextDue() {
    const xs = logs('sexual').filter((e) => e.type === 'STI test' || e.type === 'HIV test'), L = xs.slice(-1)[0];
    if (!L) return null;
    const every = +(((read().settings || {}).sexual || {}).every) || 12, due = new Date(L.d + 'T12:00:00'); due.setMonth(due.getMonth() + every);
    const k = dayKey(due); return k <= today() ? `Due now (${when(k)})` : when(k);
  }

  /* ── check-up reminders for Care and calendar: dental, eye and hearing ──
     Intervals: dental as the member's dentist sets (NICE CG19: 3 to 24 months; 12 until set); eye exams every 2 years
     from 18 to 64 and yearly from 65 (American Optometric Association), yearly with diabetes (American Diabetes
     Association); hearing screening about every 10 years to 50, then every 3 years (ASHA). The USPSTF finds too little
     evidence for routine hearing screening without symptoms, so that one is labelled a suggestion. A home hearing check
     that found a change makes a hearing test due now. Worked out on the device; nothing here is sent to Myo AI. */
  const plusMonths = (d, m) => { const x = new Date(`${d}T12:00:00`); x.setMonth(x.getMonth() + m); return dayKey(x); };
  const hasDiabetes = (s) => ((((s && s.record) || {}).hist || {}).conditions || []).some((c) => c && /diabetes/i.test(c.name || '') && !/pre-?diabetes/i.test(c.name || '') && c.status !== 'resolved');
  const span = (m) => (m === 12 ? 'every year' : m % 12 === 0 ? `every ${m / 12} years` : `every ${m} months`);
  const EXAMS = [['dental', 'Dental check-up', 'oral', 'Dental check-up', /dent|teeth|tooth|hygien|oral/i], ['eye', 'Eye exam', 'senses', 'Eye exam', /eye|optom|ophthalm|vision|optician/i], ['hear', 'Hearing test', 'senses', 'Hearing test', /hear|audiol|ear\b/i]];
  function examEvery(s, k) {
    const set = read().settings || {}, age = +(s && s.profile && s.profile.age) || 0;
    if (k === 'dental') { const v = +((set.oral || {}).every); return v ? { m: v, why: `${span(v)}, as you set` } : { m: 12, why: 'every year until you set your dentist’s interval' }; }
    if (k === 'eye') { const v = +((set.senses || {}).eyeEvery); if (v) return { m: v, why: `${span(v)}, as you set` }; if (hasDiabetes(s)) return { m: 12, why: 'every year with diabetes' }; return age >= 65 ? { m: 12, why: 'every year from 65' } : { m: 24, why: 'every 2 years for adults under 65' }; }
    const v = +((set.senses || {}).hearEvery); if (v) return { m: v, why: `${span(v)}, as you set` };
    return age >= 50 ? { m: 36, why: 'every 3 years from 50' } : { m: 120, why: 'about every 10 years before 50' };
  }
  function checkups(s) {
    const t = today(), D = read();
    return EXAMS.map(([k, label, r, type, match]) => {
      const last = logs(r).filter((e) => e.type === type).slice(-1)[0] || null, E = examEvery(s, k);
      let due = last ? plusMonths(last.d, E.m) : null, flag = null;
      if (k === 'hear') { const h = (D.hear || []).slice(-1)[0], hd = h && h.at ? atDay(h.at) : null; if (hd && /differ|Softer/.test(h.note || '') && (!last || last.d < hd)) { due = t; flag = 'Your last home hearing check found a change'; } }
      return { k, label, area: r, type, match, last: last ? last.d : null, every: E.m, why: E.why, due, overdue: !!due && due <= t, flag };
    });
  }
  function calendar(s) { const t = today(); return checkups(s).filter((c) => c.due).map((c) => ({ d: c.due < t ? t : c.due, title: c.due < t ? `${c.label} overdue (was due ${whenY(c.due)})` : (c.flag ? `${c.label}: ${c.flag.toLowerCase()}` : `${c.label} due`), cat: 'Check-up', area: c.area, k: c.k })); }
  function markExam(k, d) {
    const x = EXAMS.find((e) => e[0] === k); if (!x) return false;
    const dd = /^\d{4}-\d{2}-\d{2}$/.test(d || '') && d <= today() ? d : today(), D = read(); D.logs = D.logs || {};
    (D.logs[x[2]] = D.logs[x[2]] || []).push({ id: uid(), at: new Date().toISOString(), d: dd, type: x[3], note: 'Marked done in Care' });
    D.logs[x[2]].sort((p, q) => (p.d < q.d ? -1 : p.d > q.d ? 1 : p.at < q.at ? -1 : 1)); D.logs[x[2]] = D.logs[x[2]].slice(-500); write(D); return true;
  }

  /* ── page state ── */
  const A = { tab: {}, tool: null, ans: {}, result: null, flash: {}, hear: null };

  const isData = (v) => v != null && !/^See /.test(String(v));   // 'See …' rows point to another page; they aren't your data
  function trackCount(r, s) { const rows = AREAS[r].track(s); return { have: rows.filter((x) => isData(x[1])).length, total: rows.length, rows }; }
  function status(r, s) {
    const a = AREAS[r]; if (!a) return null;
    const cks = a.tools.map(lastCheck).filter(Boolean).sort((x, y) => (x.at < y.at ? -1 : 1)), ck = cks.slice(-1)[0], L = lastLog(r);
    if (ck) { const b = bandOf(ck, s); return [TOOLS[ck.tool].kind === 'ons' ? b[0] : `${TOOLS[ck.tool].name}: ${b[0]}`, b[1]]; }
    if (L) return [`Last log ${when(L.d)}`, 'good'];
    return [a.hint, 'muted'];
  }

  /* ── rendering ── */
  const linkBtn = (n) => (OS.views[n] ? `<a class="btn ghost sm" href="#${n}">${icon(OS.views[n].icon, 14)} ${esc(OS.views[n].title)}</a>` : '');
  const flashBox = (r) => (A.flash[r] || []).map(([st, m]) => `<div class="banner ${st === 'bad' ? 'bad' : st === 'warn' ? 'warn' : ''}" role="${st === 'bad' ? 'alert' : 'status'}">${esc(m)}</div>`).join('');

  function over(r, a, s) {
    const t = trackCount(r, s);
    return `${flashBox(r)}<div class="grid g-2"><section class="card"><div class="card-h"><h2>What Myo tracks</h2><span class="muted small">${t.have} of ${t.total} with your data</span></div>
        <ul class="ar-track">${t.rows.map(([l, v, go]) => `<li><span>${esc(l)}</span>${isData(v) ? `<b>${esc(v)}</b>` : `<span class="muted">${v ? esc(v) : 'Not yet'}</span>`}${go && OS.views[go] ? `<a class="small" href="#${go}">${esc(OS.views[go].title)}</a>` : '<span></span>'}</li>`).join('')}</ul>
        <div class="row">${a.tools.length || a.widgets ? `<button class="btn sm" data-act="ar-tab" data-r="${r}" data-t="check">Take a check</button>` : ''}<button class="btn ghost sm" data-act="ar-tab" data-r="${r}" data-t="log">Add to the log</button></div></section>
      <section class="card"><div class="card-h"><h2>This week</h2></div>
        <ul class="ar-do">${a.todo.map((x) => `<li>${icon('check', 16)}<span>${esc(x)}</span></li>`).join('')}</ul>
        ${a.extra ? a.extra(s) : ''}
        <h3 class="ar-h3">Related in Myo</h3><div class="ar-links">${a.links.map(linkBtn).join('')}${linkBtn('whole')}</div></section></div>
      <section class="card ar-urgent"><div class="card-h"><h2>Get help now if…</h2><button class="btn ghost sm" data-act="ar-tab" data-r="${r}" data-t="help">All signs and helplines</button></div>
        <ul>${a.help.urgent.slice(0, 3).map((x) => `<li>${esc(x)}</li>`).join('')}</ul></section>`;
  }

  function check(r, a, s) {
    if (A.result && A.result.r === r) {
      const c = A.result.c, T = TOOLS[c.tool], b = bandOf(c, s);
      const lines = T.kind === 'ons' ? `<ul class="ar-track">${T.items.map((it, i) => { const ob = ONS_BAND(c.answers[i], it.rev); return `<li><span>${esc(it.k)}</span><b>${c.answers[i]} / 10</b>${pill(ob[1], ob[0])}</li>`; }).join('')}</ul>` : `<p class="mind-score"><b class="num">${c.score} / ${T.items.reduce((m, it) => m + it.opts.length - 1, 0)}</b> ${pill(b[1], b[0])}</p>`;
      const extra = c.tool === 'money' && c.answers[2] > 0 ? '<p class="small"><b>Cost getting in the way of care?</b> Tell your clinician or pharmacist: there are often cheaper options, generics, sliding-scale clinics or patient assistance programmes.</p>' : '';
      return `<section class="card mind-result" aria-live="polite"><div class="card-h"><h2>${esc(T.name)} result</h2><button class="btn ghost sm" data-act="ar-tool-x">Done</button></div>${lines}
        <p>${esc((T.next && (T.next[b[1]] || T.next.warn)) || '')}</p>${extra}
        <p class="fine">${T.own ? 'This is Myo’s own reflection, not a validated scale. ' : 'This is a screening result, not a diagnosis. '}Your answers stay on this device. ${esc(T.src)}</p></section>`;
    }
    if (A.tool && a.tools.includes(A.tool)) {
      const T = TOOLS[A.tool];
      const q = T.kind === 'ons'
        ? T.items.map((it, i) => `<fieldset><legend>${i + 1}. ${esc(it.q)}</legend><div class="ar-11">${Array.from({ length: 11 }, (_, v) => `<label><input type="radio" name="q${i}" value="${v}" required> ${v}</label>`).join('')}</div><span class="small muted">0 not at all → 10 completely</span></fieldset>`).join('')
        : T.items.map((it, i) => `<fieldset><legend>${T.items.length > 1 ? `${i + 1}. ` : ''}${esc(it.q)}</legend><div class="mind-ans">${it.opts.map((o, v) => `<label><input type="radio" name="q${i}" value="${v}" required> ${esc(o)}</label>`).join('')}</div></fieldset>`).join('');
      return `<section class="card"><div class="card-h"><h2>${esc(T.name)}: ${esc(T.about)}</h2><button class="btn ghost sm" data-act="ar-tool-x">Cancel</button></div>
        <form data-submit="ar-submit" data-r="${r}" class="mind-q">${T.intro ? `<p class="small">${esc(T.intro)}</p>` : ''}${q}<div class="row"><button class="btn">See my result</button></div></form></section>`;
    }
    const hist = (read().checks || []).filter((c) => a.tools.includes(c.tool)).slice(-8).reverse();
    return `${a.tools.length ? `<div class="grid g-2"><section class="card"><div class="card-h"><h2>Check-ins</h2><span class="muted small">About a minute each</span></div>
        <ul class="mind-tools">${a.tools.map((k) => `<li><span><b>${esc(TOOLS[k].name)}</b><span class="muted small block">${esc(TOOLS[k].about)} · ${TOOLS[k].items.length} question${TOOLS[k].items.length > 1 ? 's' : ''}</span></span><button class="btn sm" data-act="ar-tool" data-r="${r}" data-k="${k}">Start</button></li>`).join('')}</ul>
        <p class="fine">Check-ins screen; they don’t diagnose. A clinician can tell you what a result means for you.</p></section>
      <section class="card"><div class="card-h"><h2>Your history</h2><span class="muted small">On this device only</span></div>
        ${hist.length ? `<ul class="mind-hist">${hist.map((c) => { const b = bandOf(c, s); return `<li><span>${esc(when(atDay(c.at)))}</span><b>${esc(TOOLS[c.tool].name)}</b>${pill(b[1], b[0])}</li>`; }).join('')}</ul>` : '<p class="muted small">Results appear here so you can see change over time.</p>'}</section></div>` : ''}
      ${(a.widgets || []).includes('amsler') ? amsler() : ''}${(a.widgets || []).includes('hearing') ? hearing() : ''}`;
  }

  function field(r, f) {
    const id = `ar-${r}-${f.k}`;
    if (f.type === 'checks') return `<fieldset class="ar-checks"><legend>${esc(f.label)}</legend><div>${f.opts.map((o) => `<label><input type="checkbox" name="${f.k}" value="${esc(o)}"> ${esc(o)}</label>`).join('')}</div></fieldset>`;
    if (f.type === 'radio') return `<fieldset class="ar-radio"><legend>${esc(f.label)}</legend><div>${f.opts.map(([v, l, sw]) => `<label>${sw ? `<i class="ar-sw" style="background:${sw}" aria-hidden="true"></i>` : ''}<input type="radio" name="${f.k}" value="${esc(v)}"> ${esc(l)}</label>`).join('')}</div></fieldset>`;
    if (f.type === 'select') return `<label class="field" for="${id}"><span>${esc(f.label)}</span><select id="${id}" name="${f.k}">${f.opts.map((o) => `<option>${esc(o)}</option>`).join('')}</select></label>`;
    if (f.type === 'scale') return `<label class="field" for="${id}"><span>${esc(f.label)} (1 ${esc(f.lo)} → 5 ${esc(f.hi)})</span><select id="${id}" name="${f.k}"><option value="">Skip</option>${[1, 2, 3, 4, 5].map((v) => `<option value="${v}">${v}</option>`).join('')}</select></label>`;
    if (f.type === 'number') return `<label class="field" for="${id}"><span>${esc(f.label)}</span><input id="${id}" name="${f.k}" type="number" inputmode="decimal" min="${f.min}" max="${f.max}" step="${f.step}"></label>`;
    if (f.type === 'date') return `<label class="field" for="${id}"><span>${esc(f.label)}</span><input id="${id}" name="d" type="date" required max="${today()}" value="${today()}"></label>`;
    return `<label class="field ar-wide" for="${id}"><span>${esc(f.label)}</span><input id="${id}" name="${f.k}" maxlength="200"></label>`;
  }
  function log(r, a) {
    const xs = logs(r).slice(-10).reverse();
    return `${flashBox(r)}<div class="grid g-2"><section class="card"><div class="card-h"><h2>Add to the log</h2><span class="muted small">Stays on this device</span></div>
        <form data-submit="ar-log" data-r="${r}" class="ar-form">${a.log.fields.map((f) => field(r, f)).join('')}<div class="row"><button class="btn sm">Save</button></div></form></section>
      <section class="card"><div class="card-h"><h2>Recent</h2><span class="muted small">${logs(r).length} entr${logs(r).length === 1 ? 'y' : 'ies'}</span></div>
        ${xs.length ? `<ul class="ar-log">${xs.map((e) => `<li><span class="num">${esc(when(e.d))}</span><span>${esc(a.log.sum(e))}${e.note ? `<span class="muted small block">${esc(e.note)}</span>` : ''}</span><button class="btn ghost sm" data-act="ar-del" data-r="${r}" data-id="${esc(e.id)}" aria-label="Delete the entry from ${esc(when(e.d))}">${icon('x', 14)}</button></li>`).join('')}</ul>` : '<p class="muted small">Nothing logged yet.</p>'}</section></div>`;
  }
  const learn = (r, a) => `<div class="mind-guides">${a.learn.map(([t, b]) => `<details class="card"><summary><b>${esc(t)}</b></summary><p class="small">${esc(b)}</p></details>`).join('')}</div>
    <section class="card"><div class="card-h"><h2>Sources</h2></div><ul class="ar-src">${a.sources.map(([l, u]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(l)}</a></li>`).join('')}</ul></section>`;
  const help = (r, a) => `<div class="grid g-2"><section class="card ar-urgent"><div class="card-h"><h2>Call your emergency number now if…</h2></div><ul>${a.help.urgent.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>${linkBtn('emergency')}</section>
      <section class="card"><div class="card-h"><h2>See a doctor soon if…</h2></div><ul class="ar-soon">${a.help.soon.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>${linkBtn('care')}</section></div>
    ${a.help.lines.length ? `<section class="card"><div class="card-h"><h2>Helplines</h2><span class="muted small">United States, unless noted</span></div><ul class="mind-help">${a.help.lines.map(([n, h]) => `<li><b>${esc(n)}</b><span>${h}</span></li>`).join('')}</ul></section>` : ''}
    <p class="fine">Myo doesn’t diagnose or treat, isn’t monitored in real time, and can’t contact anyone for you.</p>`;

  /* ── Amsler grid: a central-vision self-check (the grid is a public-domain clinical tool; this drawing is Myo's) ── */
  function amsler() {
    const n = 20, c = 12, step = 12, lines = Array.from({ length: n + 1 }, (_, i) => `<path d="M${c + i * step} ${c}V${c + n * step}M${c} ${c + i * step}H${c + n * step}"/>`).join('');
    const hist = (read().amsler || []).slice(-6).reverse();
    return `<section class="card ar-amsler"><div class="card-h"><h2>Amsler grid</h2><span class="muted small">Central vision · 1 minute</span></div>
      <div class="ar-am-wrap"><svg viewBox="0 0 264 264" role="img" aria-label="Amsler grid: a square grid of lines with a dot in the centre"><rect x="0" y="0" width="264" height="264" fill="#fff"/><g stroke="#111" stroke-width="1">${lines}</g><circle cx="132" cy="132" r="4" fill="#111"/></svg>
      <ol class="small"><li>Hold the screen at reading distance, about 35 cm (14 in), in good light. Wear your reading glasses if you use them.</li><li>Cover one eye and look only at the centre dot.</li><li>While you look at the dot, notice whether every line looks straight and every square is there.</li><li>Record the result, then do the other eye.</li></ol></div>
      <div class="ar-am-btns">${['L', 'R'].map((e) => `<div><b>${e === 'L' ? 'Left' : 'Right'} eye</b><button class="btn sm" data-act="ar-amsler" data-eye="${e}" data-ok="1">Lines straight and complete</button><button class="btn ghost sm" data-act="ar-amsler" data-eye="${e}" data-ok="0">Wavy, blurred or missing</button></div>`).join('')}</div>
      ${hist.length ? `<ul class="mind-hist">${hist.map((x) => `<li><span>${esc(when(atDay(x.at)))}</span><b>${x.eye === 'L' ? 'Left' : 'Right'}</b>${pill(x.ok ? 'good' : 'bad', x.ok ? 'Clear' : 'Changes seen')}</li>`).join('')}</ul>` : ''}
      <p class="fine">A home check, not an eye exam. New wavy, blurred or missing lines need an eye doctor within a day or two.</p></section>`;
  }

  /* ── hearing check: pure tones per ear, rising in 5 dB steps until heard. Levels are relative to this
     device and headphones (dB below full scale), so results are for spotting change and left/right differences
     on the same headphones, not for comparing with a clinical audiogram. ── */
  const HZ = [500, 1000, 2000, 4000, 8000], LO = -80, HI = -10;
  function hearing() {
    const hist = (read().hear || []).slice(-3).reverse(), H = A.hear;
    const tbl = (x) => `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Ear</th>${HZ.map((f) => `<th>${f >= 1000 ? f / 1000 + 'k' : f} Hz</th>`).join('')}</tr></thead><tbody>${['L', 'R'].map((e) => `<tr><td>${e === 'L' ? 'Left' : 'Right'}</td>${HZ.map((f) => { const v = x[e] && x[e][f]; return `<td class="num">${v == null ? '—' : v}</td>`; }).join('')}</tr>`).join('')}</tbody></table></div>`;
    return `<section class="card ar-hear"><div class="card-h"><h2>Hearing check</h2><span class="muted small">Headphones · about 3 minutes</span></div>
      <p class="small">Use the same wired or Bluetooth headphones every time, in a quiet room, at a comfortable fixed volume (about half). You’ll hear soft beeps in one ear at a time, getting louder. Press <b>I hear it</b> as soon as you hear one.</p>
      ${H && H.on ? `<div class="ar-hear-live" aria-live="polite"><p id="ar-hear-st" class="small">${esc(hearText())}</p><button class="btn" data-act="ar-hear-yes" id="ar-hear-yes">I hear it</button> <button class="btn ghost sm" data-act="ar-hear-stop">Stop</button></div>` : `<button class="btn sm" data-act="ar-hear-go">Start the hearing check</button>`}
      ${hist.length ? `<h3 class="ar-h3">Your results (dB below full scale; lower numbers mean softer sounds heard)</h3>${hist.map((x) => `<p class="small"><b>${esc(when(atDay(x.at)))}</b>${x.note ? ` · ${esc(x.note)}` : ''}</p>${tbl(x)}`).join('')}` : ''}
      <p class="fine">Not a hearing test: levels depend on your device and headphones. A difference of 15 dB or more between ears at two or more pitches, or a drop since last time on the same headphones, is worth a proper hearing test. Sudden hearing loss in one ear needs a doctor the same day.</p></section>`;
  }
  function hearText() { const H = A.hear; return H ? `${H.ear === 'L' ? 'Left' : 'Right'} ear · ${HZ[H.fi] >= 1000 ? HZ[H.fi] / 1000 + ' kHz' : HZ[H.fi] + ' Hz'} · step ${Math.round((H.lv - LO) / 5) + 1} of ${Math.round((HI - LO) / 5) + 1}` : ''; }
  function hearStop() { const H = A.hear; if (!H) return; clearTimeout(H.t); try { H.ctx && H.ctx.close(); } catch { /* already closed */ } A.hear = null; }
  function tone() {
    const H = A.hear; if (!H || !H.on) return;
    const ctx = H.ctx, o = ctx.createOscillator(), g = ctx.createGain(), p = ctx.createStereoPanner ? ctx.createStereoPanner() : null, t0 = ctx.currentTime, amp = Math.pow(10, H.lv / 20);
    o.frequency.value = HZ[H.fi]; g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(amp, t0 + 0.05); g.gain.setValueAtTime(amp, t0 + 0.75); g.gain.linearRampToValueAtTime(0, t0 + 0.8);
    if (p) { p.pan.value = H.ear === 'L' ? -1 : 1; o.connect(g).connect(p).connect(ctx.destination); } else o.connect(g).connect(ctx.destination);
    o.start(t0); o.stop(t0 + 0.85); H.played = true;
    const st = document.getElementById('ar-hear-st'); if (st) st.textContent = hearText();
    H.t = setTimeout(() => { if (!A.hear || !A.hear.on) return; H.lv += 5; if (H.lv > HI) { H.res[H.ear][HZ[H.fi]] = null; nextTone(); } else tone(); }, 1400 + Math.random() * 600);
  }
  function nextTone() {
    const H = A.hear; clearTimeout(H.t);
    H.fi += 1; if (H.fi >= HZ.length) { if (H.ear === 'L') { H.ear = 'R'; H.fi = 0; } else return hearDone(); }
    H.lv = LO; H.played = false; H.t = setTimeout(tone, 900);
  }
  function hearDone() {
    const H = A.hear, res = H.res, prev = (read().hear || []).slice(-1)[0], notes = [];
    const asym = HZ.filter((f) => res.L[f] != null && res.R[f] != null && Math.abs(res.L[f] - res.R[f]) >= 15).length;
    const miss = HZ.filter((f) => res.L[f] == null || res.R[f] == null).length;
    if (asym >= 2) notes.push('Ears differ by 15 dB or more at 2+ pitches');
    if (prev) { const worse = ['L', 'R'].some((e) => HZ.filter((f) => res[e][f] != null && prev[e] && prev[e][f] != null && res[e][f] - prev[e][f] >= 15).length >= 2); if (worse) notes.push('Softer sounds missed than last time'); }
    if (miss) notes.push(`${miss} pitch${miss > 1 ? 'es' : ''} not heard`);
    const d = read(); (d.hear = d.hear || []).push({ at: new Date().toISOString(), L: res.L, R: res.R, note: notes.join('; ') }); d.hear = d.hear.slice(-30); write(d);
    hearStop();
    A.flash.senses = notes.length && (asym >= 2 || notes.some((n) => n.startsWith('Softer'))) ? [['warn', `${notes.join('. ')}. On the same headphones this is worth a proper hearing test. If it happened suddenly, see a doctor today.`]] : [['muted', notes.length ? `Saved. ${notes.join('. ')}: check your headphones and volume, then try again.` : 'Saved. Your two ears look similar; repeat every few months on the same headphones.']];
    A.tab.senses = 'over'; OS.render();
  }

  /* ── register the pages ── */
  Object.entries(AREAS).forEach(([r, a]) => {
    OS.register(r, {
      title: a.title, icon: a.icon,
      render(s) {
        const tabs = [['over', 'Overview'], ...(a.tools.length || a.widgets ? [['check', 'Check']] : []), ['log', 'Log'], ['learn', 'Learn'], ['help', 'Get help']], tab = tabs.some((x) => x[0] === A.tab[r]) ? A.tab[r] : 'over';
        const body = { over, check, log, learn, help }[tab](r, a, s);
        return `${OS.ui.head(a.eyebrow, a.title, a.sub, `<a class="btn ghost sm" href="#whole">${icon('whole', 14)} Whole you</a>`)}
          ${a.group === 'life' && (r === 'social' || r === 'work' || r === 'family') ? '<div class="mind-crisis" role="note"><b>In crisis?</b> Call or text <a href="tel:988">988</a> (US), or your local emergency number.</div>' : ''}
          <div class="seg kt-tabs" role="tablist" aria-label="${esc(a.title)}">${tabs.map(([k, l]) => `<button role="tab" aria-selected="${tab === k}" data-act="ar-tab" data-r="${r}" data-t="${k}">${l}</button>`).join('')}</div>
          ${body}
          <p class="fine">What you enter on this page stays on this device: it isn’t synced, sent to Myo AI or added to your Log book. Myo doesn’t diagnose; a check-in is a screen, not a diagnosis.</p>`;
      },
      mount() { return () => { if (A.hear && location.hash.slice(1) !== r) hearStop(); }; }
    });
  });

  OS.act('ar-tab', (el, e) => { if (e) e.preventDefault(); A.tab[el.dataset.r] = el.dataset.t; A.tool = null; A.result = null; if (el.dataset.t !== 'log' && el.dataset.t !== 'over') A.flash[el.dataset.r] = null; OS.render(); });
  OS.act('ar-tool', (el) => { A.tool = el.dataset.k; A.result = null; OS.render(); const f = document.querySelector('.mind-q'); if (f) { const l = f.querySelector('legend'); if (l) { l.setAttribute('tabindex', '-1'); l.focus(); } } });
  OS.act('ar-tool-x', () => { A.tool = null; A.result = null; OS.render(); });
  OS.act('ar-submit', (f) => {
    const T = TOOLS[A.tool]; if (!T) return;
    const fd = new FormData(f), vals = T.items.map((_, i) => Number(fd.get('q' + i)));
    if (vals.some((v) => !Number.isFinite(v))) return;
    const score = T.kind === 'ons' ? vals[0] : vals.reduce((x, y) => x + y, 0);
    const c = { at: new Date().toISOString(), tool: A.tool, score, answers: vals };
    const d = read(); (d.checks = d.checks || []).push(c); d.checks = d.checks.slice(-300); write(d);
    A.result = { r: f.dataset.r, c }; A.tool = null; OS.render();
    const el = document.querySelector('.mind-result'); if (el) { el.setAttribute('tabindex', '-1'); el.focus(); }
  });
  OS.act('ar-log', (f) => {
    const r = f.dataset.r, a = AREAS[r]; if (!a) return;
    const fd = new FormData(f), e = { id: uid(), at: new Date().toISOString(), d: fd.get('d') || today() };
    if (e.d > today()) e.d = today();
    a.log.fields.forEach((x) => {
      if (x.k === 'd') return;
      if (x.type === 'checks') { const v = fd.getAll(x.k); if (v.length) e[x.k] = v.map(String).slice(0, 12); return; }
      const v = fd.get(x.k); if (v == null || v === '') return;
      if (x.type === 'number' || x.type === 'scale') { const n = Number(v); if (Number.isFinite(n) && (x.min == null || n >= x.min) && (x.max == null || n <= x.max)) e[x.k] = n; return; }
      e[x.k] = String(v).trim().slice(0, 200);
    });
    const d = read(); d.logs = d.logs || {}; (d.logs[r] = d.logs[r] || []).push(e); d.logs[r].sort((p, q) => (p.d < q.d ? -1 : p.d > q.d ? 1 : p.at < q.at ? -1 : 1)); d.logs[r] = d.logs[r].slice(-500); write(d);
    const fl = a.log.flag(e); A.flash[r] = fl.length ? fl : [['muted', 'Saved on this device.']];
    OS.render();
    const b = document.querySelector('#view .banner'); if (b) { b.setAttribute('tabindex', '-1'); b.focus(); }
  });
  OS.act('ar-del', (el) => { const r = el.dataset.r, d = read(); if (!d.logs || !d.logs[r]) return; d.logs[r] = d.logs[r].filter((e) => e.id !== el.dataset.id); write(d); A.flash[r] = null; OS.render(); OS.toast('Entry deleted'); });
  OS.change('ar-set', (el) => { const d = read(); d.settings = d.settings || {}; d.settings[el.dataset.r] = { ...(d.settings[el.dataset.r] || {}), [el.dataset.k]: el.value }; write(d); OS.render(); });
  OS.act('ar-amsler', (el) => {
    const ok = el.dataset.ok === '1', eye = el.dataset.eye, d = read(); (d.amsler = d.amsler || []).push({ at: new Date().toISOString(), eye, ok }); d.amsler = d.amsler.slice(-60); write(d);
    A.flash.senses = ok ? [['muted', `${eye === 'L' ? 'Left' : 'Right'} eye saved: lines straight and complete.`]] : [['bad', `${eye === 'L' ? 'Left' : 'Right'} eye: wavy, blurred or missing lines. If this is new, see an eye doctor within a day or two, and the same day if it came on suddenly. Early treatment protects central vision.`]];
    A.tab.senses = 'over'; OS.render();
    const b = document.querySelector('#view .banner'); if (b) { b.setAttribute('tabindex', '-1'); b.focus(); }
  });
  OS.act('ar-hear-go', () => {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) { OS.toast('This browser can’t play test tones'); return; }
    hearStop();
    A.hear = { on: true, ctx: new AC(), ear: 'L', fi: 0, lv: LO, res: { L: {}, R: {} }, t: null, played: false }; try { A.hear.ctx.resume(); } catch { /* already running */ }
    OS.render(); A.hear.t = setTimeout(tone, 900);
    const b = document.getElementById('ar-hear-yes'); if (b) b.focus();
  });
  OS.act('ar-hear-yes', () => { const H = A.hear; if (!H || !H.on || !H.played) return; H.res[H.ear][HZ[H.fi]] = H.lv; nextTone(); const st = document.getElementById('ar-hear-st'); if (st && A.hear) st.textContent = hearText(); });
  OS.act('ar-hear-stop', () => { hearStop(); OS.render(); OS.toast('Hearing check stopped; nothing saved'); });

  OS.areas = { read, write, AREAS, TOOLS, status, trackCount, lastCheck, lastLog, logs, week, sum, bandOf, ONS_BAND, checkups, calendar, markExam, EXAMS, whenY };
})();
