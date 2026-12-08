/* ═══ MYO — DNA PLAN: your raw DNA file, read on this device, checked against your blood, turned into a plan ═══
   At a glance · ten areas (heart and blood fats, weight and blood sugar, nutrients, food and drink, brain, hormones,
                 fitness, clearing toxins, iron and clotting, medicines): what your genes lean towards, what your blood
                 tests say, and whether to act, test, tell a doctor or leave it.
   Areas       · every variant with your genotype, what it means, how sure the science is and how big the effect is,
                 beside the blood tests that show whether the leaning is real in you. Results can be typed in by hand.
   Your plan   · food, supplements only where your blood calls for them, caffeine and alcohol, training, mind, tests now
                 and a 12-week check-in, and what to tell a clinician. Any item can become a habit.
   Medicines   · how your genes may change how some medicines work (CPIC guidance), as a card for your prescriber.
                 Web only: left out of the phone-app builds.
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
  const store = () => !!OS.STORE;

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
    ['blood', 'Iron, clotting and inflammation', 'immune', 'Iron overload, clotting, alpha-1 antitrypsin and CRP'],
    ['meds', 'Medicines', 'meds', 'How your body may handle some medicines: for your prescriber']
  ];
  const AREA = Object.fromEntries(AREAS.map((a) => [a[0], a]));
  const EV = { A: ['Strong evidence', 'Replicated in large studies, or used in clinical guidelines'], B: ['Moderate evidence', 'Shown in several studies; details still debated'], C: ['Early evidence', 'Small or mixed studies: treat as a hint'] };
  const FX = { large: 'Large effect', medium: 'Medium effect', small: 'Small effect' };
  const PS = [['food', 'Food and nutrients'], ['supp', 'Supplements, only where your blood calls for them'], ['drink', 'Caffeine and alcohol'], ['move', 'Training and recovery'], ['mind', 'Mind and sleep'], ['test', 'Tests to get'], ['doc', 'Tell a clinician']];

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
    // medicines: read together below
    { id: 'c19_2', g: 'CYP2C19 *2', rs: 'rs4244285', e: 'A', o: 'G', hide: true },
    { id: 'c19_3', g: 'CYP2C19 *3', rs: 'rs4986893', e: 'A', o: 'G', hide: true },
    { id: 'c19_17', g: 'CYP2C19 *17', rs: 'rs12248560', e: 'T', o: 'C', hide: true },
    { id: 'c9_2', g: 'CYP2C9 *2', rs: 'rs1799853', e: 'T', o: 'C', hide: true },
    { id: 'c9_3', g: 'CYP2C9 *3', rs: 'rs1057910', e: 'C', o: 'A', hide: true },
    { id: 'vkorc1', g: 'VKORC1', rs: 'rs9923231', e: 'T', o: 'C', hide: true },
    { id: 'slco1b1', g: 'SLCO1B1', rs: 'rs4149056', e: 'C', o: 'T', hide: true },
    { id: 'dpyd', g: 'DPYD *2A', rs: 'rs3918290', e: 'T', o: 'C', hide: true },
    { id: 'tpmt3b', g: 'TPMT *3B', rs: 'rs1800460', e: 'T', o: 'C', hide: true },
    { id: 'tpmt3c', g: 'TPMT *3C', rs: 'rs1142345', e: 'C', o: 'T', hide: true },
    { id: 'nudt15', g: 'NUDT15', rs: 'rs116855232', e: 'T', o: 'C', hide: true }
  ];
  const VI = Object.fromEntries(V.map((v) => [v.id, v]));
  const areasOfV = (v) => (Array.isArray(v.a) ? v.a : v.a ? [v.a] : []);
  const SHOWN = V.filter((v) => !v.hide);
  // the Athlete builder's genes and how they map onto its own ids
  const ATH = { actn3: 'actn3', ace: 'ace', ppargc1a: 'ppargc1a', col5a1: 'col5a1', mct1: 'mct1', ampd1: 'ampd1', cyp1a2: 'cyp1a2', comt: 'comt', mthfr677: 'mthfr', gc: 'gc', fto: 'fto' };
  const SAMPLE = { apoe4: 0, apoe2: 1, lpa1: 0, lpa2: 0, cad9p21: 1, apoa5: 0, fto: 1, mc4r: 0, tcf7l2: 1, mthfr677: 1, mthfr1298: 1, gc: 1, fads1: 2, bco1: 1, pemt: 1,
    lct: 0, dq25: 0, dq8: 0, aldh2: 0, adh1b: 0, cyp1a2: 1, adora2a: 1, comt: 1, bdnf: 1, shbg: 0, pde8b: 1, dio2: 1, actn3: 0, ppargc1a: 1, col5a1: 2, ampd1: 0,
    gstp1: 1, nqo1: 0, hfe282: 0, hfe63: 1, f5: 0, f2: 0, serpz: 0, serps: 0, crp: 1, c19_2: 0, c19_3: 0, c19_17: 1, c9_2: 1, c9_3: 0, vkorc1: 1, slco1b1: 1,
    dpyd: 0, tpmt3b: 0, tpmt3c: 0, nudt15: 0, ace: 1, mct1: 1 };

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
    if (key === 'meds') { const M = medRows(D.G).filter((r) => r.r); if (!M.length) return { k: 'none', n: 0, rows: [], M }; const bad = M.filter((r) => r.r.st !== 'good'); return { k: bad.length ? 'rx' : 'typical', n: bad.length, rows: [], M }; }
    const R = rows(s, D, key), found = R.filter((r) => r.n != null);
    let ap = null; if (key === 'heart' || key === 'brain') ap = apoe(D.G);
    if (!found.length && !ap) return { k: 'none', n: 0, rows: R };
    const nb = R.filter((r) => notable(r.v, r.n));
    const ks = nb.map((r) => r.ver.k); if (ap && revealed() && ap.e4) ks.push(ap.e4 === 2 ? 'doc' : 'act');
    const k = ['doc', 'act', 'test', 'know', 'ok'].find((x) => ks.includes(x)) || 'typical';
    return { k, n: nb.length + (ap && revealed() && ap.e4 ? 1 : 0), rows: R, ap };
  }

  /* ── medicines (CPIC phenotypes from unphased chip calls) ── */
  function c19(G) {
    const a = G.c19_2, b = G.c19_3, c = G.c19_17; if (a == null && b == null) return null;
    const lof = (a || 0) + (b || 0), inc = c || 0; if (lof + inc > 2) return { label: 'Unclear', st: 'warn', tell: 'The file gives an unusual combination: ask for a clinical test.' };
    const dip = [...Array(a || 0).fill('*2'), ...Array(b || 0).fill('*3'), ...Array(inc).fill('*17')]; while (dip.length < 2) dip.unshift('*1');
    const P = lof >= 2 ? ['Poor metaboliser', 'bad', 'Clopidogrel may not work well; some antidepressants and acid reducers build up higher.']
      : lof === 1 ? ['Intermediate metaboliser', 'warn', 'Clopidogrel may work less well.']
      : inc === 2 ? ['Ultrarapid metaboliser', 'warn', 'Some antidepressants and acid reducers may clear faster and work less well.']
      : inc === 1 ? ['Rapid metaboliser', 'warn', 'Some antidepressants and acid reducers may clear a little faster.'] : ['Normal metaboliser', 'good', 'Typical.'];
    return { label: P[0], st: P[1], tell: P[2], dip: dip.join('/') + (c == null ? ' (*17 not in your file)' : '') };
  }
  function c9(G) {
    const a = G.c9_2, b = G.c9_3; if (a == null && b == null) return null;
    if ((a || 0) + (b || 0) > 2) return { label: 'Unclear', st: 'warn', tell: 'Ask for a clinical test.' };
    const as = 2 - 0.5 * (a || 0) - (b || 0), dip = [...Array(a || 0).fill('*2'), ...Array(b || 0).fill('*3')]; while (dip.length < 2) dip.unshift('*1');
    const P = as >= 2 ? ['Normal metaboliser', 'good', 'Typical.'] : as >= 1 ? ['Intermediate metaboliser', 'warn', 'Warfarin, phenytoin and some anti-inflammatory painkillers may build up: doses may need adjusting.'] : ['Poor metaboliser', 'bad', 'Warfarin, phenytoin and some anti-inflammatory painkillers can build up: doses may need adjusting.'];
    return { label: `${P[0]} (activity score ${as})`, st: P[1], tell: P[2], dip: dip.join('/') };
  }
  const one = (n, P) => (n == null ? null : { label: P[n][0], st: P[n][1], tell: P[n][2] });
  function tpmt(G) {
    const b = G.tpmt3b, c = G.tpmt3c; if (b == null && c == null) return null;
    if ((b || 0) === 2 || (c || 0) === 2) return { label: 'Poor metaboliser', st: 'bad', tell: 'Azathioprine and mercaptopurine can dangerously lower blood counts at standard doses.' };
    if ((b || 0) + (c || 0) >= 1) return { label: (b === 1 && c === 1) ? 'Intermediate (likely one *3A copy)' : 'Intermediate metaboliser', st: 'warn', tell: 'Azathioprine and mercaptopurine may need lower doses.' };
    return { label: 'Normal metaboliser', st: 'good', tell: 'Typical.' };
  }
  function medRows(G) {
    return [
      { g: 'CYP2C19', r: c19(G), drugs: 'Clopidogrel (blood thinner); citalopram, escitalopram and sertraline (antidepressants); omeprazole, lansoprazole and pantoprazole (stomach acid); voriconazole', src: ['cpic19', 'cpicssri', 'cpicppi'] },
      { g: 'CYP2C9', r: c9(G), drugs: 'Warfarin; phenytoin; celecoxib, ibuprofen, meloxicam and other anti-inflammatory painkillers', src: ['cpicwarf'] },
      { g: 'VKORC1', r: one(G.vkorc1, [['Typical warfarin sensitivity', 'good', 'Typical.'], ['More sensitive to warfarin', 'warn', 'A lower warfarin dose is often needed.'], ['Highly sensitive to warfarin', 'bad', 'A much lower warfarin dose is often needed.']]), drugs: 'Warfarin', src: ['cpicwarf'] },
      { g: 'SLCO1B1', r: one(G.slco1b1, [['Normal function', 'good', 'Typical.'], ['Decreased function', 'warn', 'More chance of muscle aches with some statins, especially simvastatin.'], ['Poor function', 'bad', 'Much more chance of muscle problems with some statins, especially simvastatin.']]), drugs: 'Statins, especially simvastatin', src: ['cpicslco'] },
      { g: 'DPYD', r: one(G.dpyd, [['No *2A variant', 'good', 'Typical (other DPYD variants aren’t read here).'], ['Intermediate metaboliser (*2A carrier)', 'bad', 'Serious, sometimes life-threatening side effects from standard doses: the cancer team must know before treatment.'], ['Poor metaboliser', 'bad', 'These medicines are usually avoided: the cancer team must know before treatment.']]), drugs: 'Fluorouracil and capecitabine (chemotherapy)', src: ['cpicdpyd'] },
      { g: 'TPMT', r: tpmt(G), drugs: 'Azathioprine, mercaptopurine and thioguanine', src: ['cpictpmt'] },
      { g: 'NUDT15', r: one(G.nudt15, [['Normal metaboliser', 'good', 'Typical.'], ['Intermediate metaboliser', 'warn', 'Azathioprine and mercaptopurine may need lower doses.'], ['Poor metaboliser', 'bad', 'Azathioprine and mercaptopurine can dangerously lower blood counts at standard doses.']]), drugs: 'Azathioprine, mercaptopurine and thioguanine', src: ['cpictpmt'] }
    ];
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
    // supplements: dosed to your blood, nudged by your genes
    const G = D.G, vd = val(s, 'vitd'), hc = val(s, 'hcy'), o3 = val(s, 'o3');
    const gw = (id) => (G[id] != null && notable(VI[id], G[id]) ? `, ${VI[id].g} ${gtOf(VI[id], G[id])}` : '');
    if (vd) {
      if (vd.v < 20) add('supp', 'Vitamin D3, 2,000 IU a day with a meal; retest in 12 weeks. Aim for 30 to 60 ng/mL.', `Vitamin D ${vd.v} ng/mL${gw('gc')}`, gw('gc') ? 'act' : 'lab', { re: 'vitd' });
      else if (vd.v < 30 || (vd.v < 40 && notable(VI.gc, G.gc))) add('supp', 'Vitamin D3, 1,000 to 2,000 IU a day through autumn and winter; retest in 12 weeks. Aim for 30 to 60 ng/mL.', `Vitamin D ${vd.v} ng/mL${gw('gc')}`, gw('gc') ? 'act' : 'lab', { re: 'vitd' });
      else if (vd.v > 80) add('supp', 'Pause any vitamin D supplement until you retest: your level is high.', `Vitamin D ${vd.v} ng/mL`, 'lab', { re: 'vitd' });
    } else if (notable(VI.gc, G.gc)) add('test', 'Test vitamin D (25-OH) before taking any: dose to your result, not your gene.', `GC: ${gtOf(VI.gc, G.gc)}`, 'test');
    if (hc && (hc.v > 10 || (hc.v > 8 && G.mthfr677 === 2))) add('supp', 'A B-complex with 400 mcg folate (folic acid or methylfolate), B6 and B12; retest homocysteine in 8 to 12 weeks.', `Homocysteine ${hc.v} µmol/L${gw('mthfr677')}`, gw('mthfr677') ? 'act' : 'lab', { re: 'hcy' });
    else if (!hc && G.mthfr677 === 2) add('test', 'Test homocysteine, with folate and B12.', `MTHFR C677T: TT`, 'test');
    if (o3 && o3.v < 8) add('supp', 'EPA and DHA, 1 to 2 g a day with food (fish oil or algae oil); retest the omega-3 index in 4 months.', `Omega-3 index ${o3.v}%${gw('fads1')}`, gw('fads1') ? 'act' : 'lab', { re: 'o3' });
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
    const hits = SHOWN.filter((v) => !(store() && areasOfV(v).includes('meds'))).map((v) => {
      const hay = `${v.g} ${v.w} ${v.k || ''} ${areasOfV(v).map((a) => AREA[a][1]).join(' ')}`.toLowerCase();
      return { v, sc: words.reduce((t, w) => t + (hay.includes(w) ? (v.g.toLowerCase().includes(w) ? 3 : 1) : 0), 0) };
    }).filter((x) => x.sc > 0).sort((a, b) => b.sc - a.sc).slice(0, 5).map((x) => x.v);
    const faq = FAQ.filter((f) => f[0].test(ql));
    const apo = /apoe|alzheimer|dementia/.test(ql);
    const med = !store() && /medic|drug|statin|warfarin|clopidogrel|pharmaco|antidepress|ssri|omeprazole|chemo|azathioprine/.test(ql);
    return { hits, faq, apo, med };
  }

  /* ── UI pieces ── */
  const card = (title, aside, body, cls = '') => `<section class="card ${cls}"><div class="card-h"><h2>${title}</h2>${aside ? `<span class="muted small">${aside}</span>` : ''}</div>${body}</section>`;
  const go = (route, text) => (route && OS.views && OS.views[route] && !(OS.OMITTED || []).includes(route) ? `<a class="linklike" href="#${route}">${esc(text)}</a>` : esc(text));
  const vp = (k) => pill(VK[k][0], VK[k][1]);
  const evTag = (v) => `<span class="dna-ev" title="${esc(EV[v.ev][1])}">${esc(EV[v.ev][0])} · ${esc(FX[v.fx].toLowerCase())}</span>`;
  const BASIS = { act: ['warn', 'Gene + your blood'], lab: ['muted', 'Your blood'], test: ['muted', 'Gene: test to confirm'], ok: ['good', 'Gene; blood looks fine'], know: ['muted', 'Gene'], doc: ['warn', 'Gene: confirm with a doctor'] };
  const habitHave = (s, name) => ((s.life && s.life.habits) || []).some((h) => String(h.name).toLowerCase() === name.toLowerCase());
  const visibleAreas = () => AREAS.filter((a) => !(a[0] === 'meds' && store()));
  const TABS = () => [['over', 'At a glance'], ['areas', 'Areas'], ['plan', 'Your plan'], ...(store() ? [] : [['meds', 'Medicines']]), ['ask', 'Ask'], ['file', 'Your file'], ['how', 'How it works']];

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
      let line = A.k === 'none' ? 'Not in your file' : A.n ? `${A.n} ${k === 'meds' ? 'gene' : 'notable gene'}${A.n === 1 ? '' : 's'}${k === 'meds' ? ' to share' : ''}` : 'Nothing notable';
      if (k !== 'meds' && A.rows) { const L = A.rows.filter((r) => notable(r.v, r.n)).flatMap((r) => r.ver.labs || []).find((x) => x.v != null && (x.st === 'warn' || x.st === 'bad')); if (L) line += ` · ${labTxt(L)}, ${L.label.toLowerCase()}`; }
      return `<button class="dna-tile" data-act="dna-area" data-a="${k}"><span class="dna-tile-h"><b>${esc(name)}</b>${vp(A.k)}</span><span class="fine">${esc(line)}</span></button>`;
    }).join('');
    const P = planOf(s, D), order = { act: 0, doc: 1, test: 2, lab: 3, ok: 4, know: 5 };
    const top = PS.flatMap(([k]) => P[k].map((x) => ({ ...x, sec: k }))).sort((a, b) => (order[a.basis] ?? 9) - (order[b.basis] ?? 9)).slice(0, 6);
    const M = store() ? [] : medRows(D.G).filter((r) => r.r && r.r.st !== 'good');
    return `<div class="dna">${srcLine(D)}${steps()}
      ${card('Your ten areas', 'Tap one for the detail', `<div class="dna-tiles">${tiles}</div>`)}
      ${card('Start here', `${top.length} of your plan`, top.length ? `<ul class="dna-plan">${top.map((x) => planLi(s, x)).join('')}</ul><div class="row"><button class="btn ghost" data-act="dna-tab" data-t="plan">See the whole plan</button></div>` : '<p class="small">Nothing in your DNA calls for a change right now. Keep testing your blood yearly.</p>')}
      ${M.length ? card('Medicines', `${M.length} gene${M.length === 1 ? '' : 's'} to share`, `<p class="small">Your file suggests ${M.map((r) => `${esc(r.g)} (${esc(r.r.label.toLowerCase())})`).join(', ')}. Show the medicines card to your prescriber or pharmacist. Never change a medicine yourself.</p><div class="row"><button class="btn ghost" data-act="dna-tab" data-t="meds">Open the medicines card</button></div>`) : ''}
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
    if (A[0] === 'meds') return medsTab(s, D, chips);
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
  function medsTab(s, D, pre = '') {
    if (store()) return `<div class="dna">${pre}${card('Medicines', '', '<p class="small">This version of Myo doesn’t read medicine genes.</p>')}</div>`;
    if (!D.n) return `<div class="dna">${importCard(false)}</div>`;
    const M = medRows(D.G);
    const tr = M.map((r) => `<tr><td><b>${esc(r.g)}</b>${r.r && r.r.dip ? `<span class="fine block">${esc(r.r.dip)}</span>` : ''}</td><td>${r.r ? pill(r.r.st, r.r.label) : '<span class="muted small">Not in your file</span>'}</td><td class="small" data-l="Medicines">${esc(r.drugs)}</td><td class="small">${r.r ? esc(r.r.tell) : '—'}</td></tr>`).join('');
    return `<div class="dna">${srcLine(D)}${pre}
      <div class="dna-rule" role="note">${icon('alert', 16)} <span><b>Never start, stop or change a medicine because of this page.</b> Show it to your prescriber or pharmacist. Raw DNA files can be wrong for these genes, so a clinical pharmacogenomic test confirms them before they guide care.</span></div>
      ${card('Medicines card', 'For your prescriber', `<div class="tbl-wrap"><table class="tbl compact dna-tbl"><thead><tr><th>Gene</th><th>Your likely result</th><th>Medicines it affects</th><th>What it can mean</th></tr></thead><tbody>${tr}</tbody></table></div>
        <div class="row dna-noprint"><button class="btn ghost sm" data-act="dna-print">${icon('download', 14)} Print for your prescriber</button></div>
        <p class="fine">From CPIC guidelines. Chip files can’t read CYP2D6 (codeine, tramadol, tamoxifen and many antidepressants) or the HLA genes behind some severe drug reactions; those need a clinical test. Your ${go('meds', 'Medicines')} list stays as you take them.</p>`)}</div>`;
  }
  function askTab(s, D) {
    const R = ask(NX.q, D), ap = apoe(D.G);
    const cardOf = (v) => { const n = D.G[v.id]; return `<li><span class="nml-sig-n"><b>${esc(v.g)}: ${esc(v.w)}</b><span class="fine">${n == null ? 'Not in your file' : `You: ${esc(gtOf(v, n))}. ${esc(v.say[n])}`}${n != null && notable(v, n) && v.act[n] ? ` ${esc(v.act[n])}` : ''}</span></span>${n == null ? '' : vp(verdict(s, v, n).k)}</li>`; };
    const sugg = ['coffee', 'alcohol', 'vitamin D', 'omega-3', 'weight', 'lactose', 'gluten', 'iron', 'clots', 'stress', 'tendons', ...(store() ? [] : ['statins']), 'privacy', 'accuracy'];
    const ans = !NX.q ? '' : (R.hits.length || R.faq.length || R.apo || R.med) ? `
      ${R.faq.map((f) => `<div class="dna-faq"><b>${esc(f[1])}</b><p class="small">${esc(f[2])}${/BRCA/.test(f[1]) ? ` ${go('cancer', 'Open Cancer screening')}` : ''}</p></div>`).join('')}
      ${R.apo && ap ? `<div class="dna-faq"><b>APOE</b><p class="small">${revealed() ? `You: ${esc(ap.label)}. ${esc((APOE_SAY[ap.label] || [''])[0])}` : 'Your APOE result is hidden. Open Heart and blood fats in Areas if you want to see it.'}</p></div>` : ''}
      ${R.med ? `<div class="dna-faq"><b>Medicines</b><p class="small">Open the <button class="linklike" data-act="dna-tab" data-t="meds">medicines card</button> for your likely results, to show your prescriber.</p></div>` : ''}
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
    cpic19: 'Lee CR et al. Clinical Pharmacogenetics Implementation Consortium guideline for CYP2C19 genotype and clopidogrel therapy: 2022 update. Clin Pharmacol Ther 2022;112:959–67.',
    cpicssri: 'Bousman CA et al. CPIC guideline for CYP2D6, CYP2C19, CYP2B6, SLC6A4, and HTR2A genotypes and serotonin reuptake inhibitor antidepressants. Clin Pharmacol Ther 2023;114:51–68.',
    cpicppi: 'Lima JJ et al. CPIC guideline for CYP2C19 and proton pump inhibitor dosing. Clin Pharmacol Ther 2021;109:1417–23.',
    cpicwarf: 'Johnson JA et al. CPIC guideline for pharmacogenetics-guided warfarin dosing: 2017 update. Clin Pharmacol Ther 2017;102:397–404.',
    cpicslco: 'Cooper-DeHoff RM et al. CPIC guideline for SLCO1B1, ABCG2, and CYP2C9 genotypes and statin-associated musculoskeletal symptoms. Clin Pharmacol Ther 2022;111:1007–21.',
    cpicdpyd: 'Amstutz U et al. CPIC guideline for dihydropyrimidine dehydrogenase genotype and fluoropyrimidine dosing: 2017 update. Clin Pharmacol Ther 2018;103:210–6.',
    cpictpmt: 'Relling MV et al. CPIC guideline for thiopurine dosing based on TPMT and NUDT15 genotypes: 2018 update. Clin Pharmacol Ther 2019;105:1095–105.',
    nam: 'Institute of Medicine. Dietary Reference Intakes for Calcium and Vitamin D. Washington DC: National Academies Press, 2011.',
    gina: 'Genetic Information Nondiscrimination Act of 2008, Public Law 110-233 (US).',
    ens: 'Ensembl Variation (GRCh38): forward-strand alleles for every variant read here.'
  };
  const MED_SRC = ['cpic19', 'cpicssri', 'cpicppi', 'cpicwarf', 'cpicslco', 'cpicdpyd', 'cpictpmt'];
  function how() {
    const keys = Object.keys(SRC).filter((k) => !(store() && MED_SRC.includes(k)));
    return `<div class="dna">${card('How Myo reads your DNA', '', `<ol class="bk-how">
        <li><b>Reading the file.</b> Myo looks for ${V.length} variants by their rs numbers and reads your two letters at each, on either DNA strand (A/T and C/G variants on the forward strand only, as 23andMe and AncestryDNA report them). APOE comes from two variants read together; medicine genes are read as CPIC star alleles. Chip results are unphased, so a few combinations are best guesses, and are labelled.</li>
        <li><b>Leanings, not verdicts.</b> Each variant shows how sure the science is (strong, moderate or early) and how big the effect is (large, medium or small). Most diet and fitness genes are small effects: a strong link can still matter little.</li>
        <li><b>Your blood decides.</b> Where a gene has a blood test that shows it (Lp(a), vitamin D, homocysteine, omega-3, ferritin, HbA1c, TSH and more), Myo reads your latest result from the health record. Gene and blood both off: act. Gene off, blood fine: no change needed. No result: test first.</li>
        <li><b>The plan.</b> Supplements appear only when a blood result calls for one, at standard doses, with a retest date. Variants that matter medically (iron overload, clotting, alpha-1 antitrypsin, APOE, medicine genes) point to a clinician and a confirmed test.</li>
        <li><b>What it can’t do.</b> It doesn’t find rare disease variants (BRCA, Lynch), read CYP2D6, or work out polygenic risk. Most studies behind it are in people of European ancestry, so some leanings are less certain for others.</li></ol>`)}
      ${card('Does DNA-guided advice work?', '', `<p class="small">Honestly: a little, and mostly when it leads to testing. In the Food4Me trial, adding genes to personalised diet advice worked no better than advice from diet and measurements alone. In DIETFITS, a gene pattern didn’t predict who lost more weight on low-fat or low-carb. A review of 18 trials found that learning your genetic risk barely changes what people do. So Myo uses DNA to decide what to measure, and lets your measured results drive the plan.</p>`)}
      ${card('Sources', `${keys.length}`, `<ol class="small dna-src-list">${keys.map((k) => `<li>${esc(SRC[k])}</li>`).join('')}</ol>`)}</div>`;
  }

  /* ── page ── */
  OS.register('dna', {
    title: 'DNA plan', icon: 'dna',
    render(s) {
      const D = genes(s);
      if (store() && NX.tab === 'meds') NX.tab = 'over';
      const body = { over: () => overTab(s, D), areas: () => areasTab(s, D), plan: () => planTab(s, D), meds: () => medsTab(s, D), ask: () => askTab(s, D), file: () => fileTab(s, D), how }[NX.tab] || (() => overTab(s, D));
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
    V, AREAS, SAMPLE, count, parseRaw, readGenome, unzip, fileText, genes, apoe, verdict, areaState, medRows, c19, c9, tpmt, planOf, testsOf, ask, state: NX,
    read, write(d) { write(d && typeof d === 'object' ? d : {}); },
    calendar(s) { const D = genes(s); const C = D.mine ? checkinOf(s, D) : null; return C ? [{ d: C.at, title: `DNA plan check-in: retest ${C.re.length ? C.re.map((L) => L.name).join(', ') : 'your markers'}`, cat: 'Lab test' }] : []; },
    status(s) {
      const D = genes(s); if (!D.n) return ['Load a raw DNA file', 'muted'];
      const act = visibleAreas().filter(([k]) => ['act', 'doc'].includes(areaState(s, D, k).k)).length;
      return [`${D.sample ? 'Example · ' : ''}${act ? `${act} area${act === 1 ? '' : 's'} to act on` : 'Nothing urgent'} · ${D.n} variants`, act ? 'warn' : 'good'];
    }
  };
})();
