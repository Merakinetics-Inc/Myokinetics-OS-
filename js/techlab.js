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
