/* ═══ MYO — FIND: one search for every page and the common actions (Ctrl+K, ⌘K or /) ═══
   A modal combobox: type to filter, arrows to move, Enter to open, Esc to close. Focus returns to
   where it was. Pages come from the registered views, so new pages appear here on their own. */
(function () {
  'use strict';
  const { esc, icon } = OS;
  const ACTIONS = [
    { t: 'Send beta feedback', d: 'Report a bug, something confusing or an idea', ic: 'send', go: 'beta', kw: 'feedback bug report problem issue idea beta crash broken wrong' },
    { t: 'Start a practice session', d: 'Meditation, yoga, breath and sound', ic: 'mind', go: 'practice', kw: 'meditate meditation yoga breathe breathing calm relax sound bowls' },
    { t: 'Plan my recovery and performance tech', d: 'Performance tech: a 2-minute plan graded by evidence', ic: 'techlab', go: 'techlab', kw: 'biohacking biohack performance tech technology recovery center centre cryotherapy cryo red light pemf compression boots vibration plate neurofeedback hyperbaric sprint bike smart bike adaptive resistance ai strength breathing trainer body scan bioimpedance worth it membership iv drip iv therapy vitamin drip hydration drip ozone ozonated water ozone therapy molecular hydrogen hydrogen water hydrogen inhalation far infrared sauna infrared sauna emf emf-free shielding electromagnetic multiwave oscillator lakhovsky neuroacoustic biotuning sound bath tuning fork binaural beats sound therapy hrv scan heart rate variability cold plunge ice bath center menu' },
    { t: 'Open my health dashboard', d: 'Health dashboard: vitals, sleep stages, glucose, training load, biomarker trends and readiness on one screen', ic: 'dashboard', go: 'dashboard', kw: 'dashboard health dashboard overview monitor monitoring screen my numbers vitals readiness recovery sleep stages deep rem glucose cgm sensor training load acute chronic ratio biomarkers trends hrv heart rate blood pressure oxygen spo2 breathing steps' },
    { t: 'Count my reps', d: 'Lift coach: your phone counts, coaches out loud and sets the next weight', ic: 'training', go: 'liftcoach', kw: 'lift coach rep reps counter count strength wearable sensor bar speed velocity vbt rest timer calibrex cronus trainer import sets csv' },
    { t: 'Breathe for a few minutes', d: 'Breath lab: a ring and a tone to follow, eyes open or closed', ic: 'wave', go: 'breathlab', kw: 'breath breathe breathing coherence coherent resonance hrv slow breathing calm pressure nerves routine focus pacer' },
    { t: 'Add a VO₂max or metabolic test', d: 'Metabolic test: thresholds, zones and fuel from your mask test', ic: 'flame', go: 'metab', kw: 'vo2 vo2max metabolic test mask cpet rmr resting metabolic rate fat max fatmax zones threshold lactate ventilatory burn carbs calories' },
    { t: 'See my live twin', d: 'Your hologram, moved by your wearables; watch, glasses and hologram-stand views', ic: 'twin', go: 'twinlive', kw: 'hologram twin live wearable watch glasses ar display pyramid stand pulse now assistant' },
    { t: 'Talk to my twin secretary', d: 'Twin secretary: your hologram twin briefs your day, adds tasks, coaches and teaches', ic: 'twinsec', go: 'twinsec', kw: 'twin secretary hologram digital twin assistant life secretary personal assistant brief my day plan my day add task remind me coach me teach me voice talk' },
    { t: 'See my whole Life OS', d: 'Cell to corpse: stage of life, every system, how Myo learns', ic: 'lifeos', go: 'lifeos', kw: 'life os operating system life operating system cell to corpse lifespan life stage stages birth death end of life every system all systems wellness industry sectors blind spots what to add next overview' },
    { t: 'Log a dental check-up', d: 'Teeth and mouth: check-ups, gums, daily routine', ic: 'tooth', go: 'oral', kw: 'teeth tooth dental dentist check-up checkup gums gum bleeding floss flossing brushing toothache mouth ulcer dry mouth hygienist cleaning cavity decay' },
    { t: 'Ask the research', d: 'Search graded studies', ic: 'search', go: 'engine', kw: 'research search studies papers evidence pubmed europe pmc ask science question' },
    { t: 'Log a meal for your gut', d: 'Digestion lab: food, symptoms, breath', ic: 'gut', go: 'digest', kw: 'gut digestion bloating ibs fodmap breath test hydrogen methane sibo food intolerance lactose stool' },
    { t: 'Scan my body live', d: 'Live body scan: camera, sensors and devices read your body systems', ic: 'bodyscan', go: 'livescan', kw: 'scan body scan live scanner camera vitals heart rate breathing pulse balance tremor reaction voice skin mole spots bluetooth blood pressure oxygen' },
    { t: 'Export to Excel, Word or PowerPoint', d: 'Microsoft 365 files: your record as a workbook, a doctor summary or a slide deck', ic: 'office', go: 'office', kw: 'export excel word powerpoint outlook microsoft office 365 xlsx docx pptx spreadsheet document slides deck calendar contacts' },
    { t: 'Import an Excel or Word file', d: 'Microsoft 365 files: lab results, vitals, appointments and contacts', ic: 'upload', go: 'office', kw: 'import excel word outlook spreadsheet lab results csv xlsx docx ics vcf calendar contacts upload file' },
    { t: 'Longevity consulting', d: 'Grade a longevity program, run the member journey, check outcomes and claims', ic: 'consult', go: 'consult', kw: 'longevity consulting consultant consult clinic clinics longevity clinic deep health program executive physical concierge med spa wellness center operator operations program audit test menu biomarkers member journey outcomes cohort claims marketing compliance ftc economics pricing margin break even pilot' },
    { t: 'Partners and marketplaces', d: 'Where Myo can be listed, partner marketplaces and a ranked growth plan', ic: 'partners', go: 'partners', kw: 'partners partnership marketplace marketplaces app store listing appsource aws salesforce epic showroom partner program market share growth' },
    { t: 'Connect my health record', d: 'Myo for organizations: SMART on FHIR sign-in at your health system', ic: 'link', go: 'adopt', kw: 'connect health record hospital ehr epic mychart patient portal fhir smart import records doctor' },
    { t: 'Any recalls on my medicines?', d: 'Live learning: recalls matched on this device', ic: 'alert', go: 'watch', kw: 'recall recalls fda medicine supplement device safety alert lot' },
    { t: 'What\'s new in research', d: 'Live learning: new studies, trials and clearances', ic: 'stream', go: 'watch', kw: 'new research latest studies news updates trials clinical trials industry companies fda clearance retraction' },
    { t: 'Thinking about a full-body scan?', d: 'Whole-body scans: decide and compare', ic: 'imaging', go: 'wbscan', kw: 'full body scan whole body mri scan screening compare providers' },
    { t: 'Check a restaurant menu', d: 'Best dishes for your goals', ic: 'fuel', go: 'eatout', kw: 'restaurant menu takeaway takeout delivery eating out order dinner lunch' },
    { t: 'Do a mindset rep', d: 'Test a belief, plan a real step', ic: 'target', go: 'mindset', kw: 'mindset belief beliefs limiting confidence self-doubt procrastination habit reframe affirmation' },
    { t: 'See inside a lift', d: 'Muscles, tendons and levers in motion', ic: 'atlas', go: 'moveanat', kw: 'anatomy lever moment arm biceps curl push-up calf raise squat hinge deadlift tendon' },
    { t: 'Open the Myo hub', d: 'Every function around the living cell', ic: 'myo', go: 'myo', kw: 'hub map all functions home neural' },
    { t: 'Talk to Myo', d: 'Ask the AI coach by voice or text', ic: 'coach', go: 'coach', kw: 'ai chat ask question voice' },
    { t: 'Import lab results', d: 'PDF, CSV or pasted values on Biology', ic: 'upload', go: 'biology', kw: 'labs blood test pdf csv upload biomarkers' },
    { t: 'Connect a wearable', d: 'Oura or WHOOP', ic: 'wearable', go: 'wearables', kw: 'oura whoop ring strap sync hrv' },
    { t: 'Log a meal', d: 'Protein, calories and water on Fuel', ic: 'fuel', go: 'fuel', kw: 'food protein calories eat water nutrition' },
    { t: 'Start a sleep study', d: '14 nights with a diary', ic: 'sleep', go: 'sleep', kw: 'sleep study diary insomnia' },
    { t: 'Sign in or sync', d: 'Your Myo account', ic: 'user', go: 'profile', kw: 'account login sign in sync email' },
    { t: 'Download my data', d: 'A JSON copy of everything Myo stores for you', ic: 'download', act: 'data-export', kw: 'export backup back up copy save automatic json data rights gdpr ccpa' },
    { t: 'Print my report', d: 'A one-page summary for you or your clinician', ic: 'report', go: 'report', kw: 'pdf print share clinician doctor summary' },
    { t: 'Privacy policy', d: 'How Myo handles your data', ic: 'shield', href: 'privacy.html', kw: 'privacy data policy hipaa' },
    { t: 'Terms of use', d: 'The rules for using Myo', ic: 'shield', href: 'terms.html', kw: 'terms legal conditions' }
  ];
  let open = false, sel = 0, results = [], back = null;

  // extra words people search with, per page
  const KW = {
    whole: 'whole you coverage every body system every part of life wheel of life life areas rate satisfaction balance map what is missing start here gaps',
    livescan: 'live body scan scanner scan my body full body scan health scan check up checkup camera face pulse heart rate breathing rate respiratory rate vitals vital signs balance sway tremor shaking hand steadiness reaction time tapping finger taps voice ahh phonation breath support skin mole moles spots mole mapping skin check abcde bluetooth blood pressure cuff oximeter oxygen spo2 scale weight thermometer temperature hrv strap input sensors devices',
    lungs: 'lungs breathing respiratory oxygen spo2 saturation breathlessness shortness of breath dyspnea mmrc cough wheeze asthma copd peak flow phlegm spirometry lung cancer screening',
    immune: 'immune immunity illness sick cold flu fever temperature infection rash allergy allergies vaccines vaccination crp inflammation white blood cells lymph nodes',
    gut: 'gut digestion digestive stomach bowel stool poop bristol constipation diarrhea diarrhoea bloating reflux heartburn ibs fibre fiber microbiome teeth gums dental dentist oral health colon',
    kidneys: 'kidneys kidney renal urine pee urinary bladder hydration water urine colour color egfr creatinine albumin acr uti infection stones incontinence pelvic floor prostate flow',
    senses: 'senses eyes eye vision sight amsler grid macular degeneration glaucoma eye exam optometrist ears hearing test hearing loss tinnitus ringing smell taste dizziness vertigo balance',
    sexual: 'sexual health reproductive sti std test testing hiv prep pep hpv vaccine cervical screening pap smear contraception birth control condoms erectile dysfunction libido desire consent fertility lgbtq',
    social: 'connection relationships friends family social loneliness lonely isolation purpose meaning worthwhile life satisfaction happiness ons wellbeing well-being nature outdoors play hobby volunteering faith spiritual spirituality religion community',
    substances: 'alcohol drinking drinks audit-c binge sober smoking cigarettes nicotine vaping vape quit smoking cannabis marijuana weed caffeine coffee addiction substance use recovery samhsa quitline',
    work: 'work job career burnout stress hours overtime shift work office desk sitting money finances financial stress debt bills budget savings insurance cost of care hsa fsa',
    family: 'family caregiving caregiver carer parent parenting children kids ageing parents elder care respite family health history advance directive',
    biology: 'labs blood tests biomarkers vitamin cholesterol apob', today: 'protocol plan daily dashboard score', body: '3d anatomy organs muscles life dashboard life stages lifespan timeline embryo childhood ageing my life in 3d log ring',
    sleep: 'insomnia apnea edf hypnogram', recovery: 'sauna cold plunge red light sonosphere sound breath', pt: 'rehab injury pain physio',
    imaging: 'dicom ct mri dexa scan', mirror: 'xray camera skull hands', function: 'reaction memory balance mood cognition tests',
    longevity: 'biological age phenoage vo2max healthspan', wearables: 'oura whoop ring strap hrv', training: 'workout program session sets',
    athlete: 'dna genetics crossfit runner powerlifter', ar: 'form camera pose movenet', machines: 'aps assisted pistol squat iso flow isometric flow rotation core hardware bluetooth',
    gym: 'facility layout floor plan', fuel: 'food meals protein calories water nutrition', life: 'habits schedule goals mood',
    enhance: 'supplements stack peds', looks: 'skin physique face dermatology aesthetics', connect: 'integrations api devices fhir hl7 bluetooth vielight',
    augment: 'ascend implants exoskeleton tiers', system: 'architecture status version diagnostics install offline', profile: 'account sign in sync data delete export',
    coach: 'ai chat ask voice', myo: 'hub map all functions', report: 'pdf print clinician summary', welcome: 'intro setup start onboarding introduction video demo watch tour walkthrough',
    kitchen: 'food calories recipes meal prep plan shopping barcode supplements cook', motion: 'jump plyometrics vertical rsi drop squat valgus movement screen xr vector', biochem: 'metabolism pathways insulin lipids methylation thyroid biochemistry',
    face: 'face voice silent speech mouth lip reading whisper commands hands free camera pulse rppg heart rate blink expression facial cues noise noisy audio enhancement clear voice note q.ai qai', 
    scorecard: 'biomarker scorecard all markers 100 biomarkers results ranges retest when to retest next blood draw due overdue labs panel percentile where you sit tracking',
    journal: 'journal notes note diary write log thoughts tags hashtags links backlinks entries reflection questions for doctor obsidian',
    graph: 'health graph network connections links map obsidian graph view relationships nodes how my data connects',
    meds: 'medicines medications medication log pills tablets prescription doses dose tracker adherence refill pharmacy prescriber supplements reminder taken',
    record: 'health record intake medical history conditions medications medicines allergies family history vaccines surgery procedures lab panels cbc cmp metabolic panel lipids iron thyroid hormones estradiol progesterone lh fsh shbg prolactin dhea igf psa free t4 reverse t3 tpo kidney liver sodium potassium platelets intrinsic extrinsic exposome ancestry blood type chronotype apoe shift work alcohol smoking stress vitals blood pressure oxygen temperature waist',
    optimize: 'optimize optimise goals goal plan process fat loss lose weight muscle gain strength endurance longevity healthspan heart metabolic sleep stress mood energy focus hormone health brain menopause injury recovery protocol actions targets 12 weeks',
    learning: 'learning model progressive learning architecture bayesian baseline personal norms patterns responses stages adaptive how myo learns ai model',
    cancer: 'cancer screening early detection mammogram pap hpv colonoscopy fit stool test lung ct psa prostate breast cervical colorectal skin mole abcde lump warning signs tumor oncology brca lynch mced',
    fatigue: 'fatigue management tired central nervous system cns recovery training volume deload lighter week load rpe soreness ready readiness automatic adjust',
    careplan: 'care and coverage health insurance plan medicaid medicare marketplace obamacare aca virtual visit telehealth doctor clinic urgent care antidote health private public universal cobra afford claim denied denial appeal prior authorization approval external review letter good faith estimate records request special enrollment care plan appointment wait',
    world: 'world library countries country languages language translate translation interpreter interpretation culture cultural customs phrases phrasebook religion ramadan holidays travel abroad ambulance number international',
    unload: 'unload brain dump empty my head overwhelmed too much on my mind adhd focus three things today calm list simple to do not today',
    secretary: 'secretary personal assistant life manager life admin tasks task list to do todo to-do inbox capture reminders errands chores responsibilities overdue deadlines bills due dates subscriptions renewals passport licence license insurance mot registration rent mortgage mental load overwhelm overwhelmed organise organize productivity gtd getting things done eisenhower matrix urgent important weekly review budget spending bank statement csv recurring payments cancel subscriptions emergency fund savings habits habit stacking if then cue brain dump',
    compass: 'goals goal setting goal setter life goals wish outcome obstacle plan woop if then plans values motivation habits life optimizer optimiser life design week plan planner weekly schedule calendar time management energy chronotype quantum annealing quantum optimisation optimization decisions decision making decide choice choose options pros and cons criteria weigh regret pre-mortem premortem 10 10 10 biases sunk cost loss aversion decision journal forecasting calibration future self',
    neuro: 'brain chemistry neuromodulators neurotransmitters dopamine serotonin noradrenaline norepinephrine acetylcholine endorphins oxytocin cortisol melatonin adenosine urges urge cravings craving addiction relapse habit habits change motivation intrinsic extrinsic behaviour behavior halt if then plans urge surfing rewire neuroplasticity gambling scrolling',
    market: 'marketplace market shop store buy tests blood test panel biomarkers lab test apob lpa cgm glucose sensor dexa vo2 max calcium score cac sleep apnea test dna genome microbiome cancer blood test supplements devices ring strap watch blood pressure cuff scale light box oximeter coach dietitian therapist physical therapist sleep specialist doctor sell vendor partner',
    aibio: 'ai in biology alphafold protein structure folding drug discovery drug design medicine molecules isomorphic labs cellgemma cell model gene expression cell sentence crispr cytokine car t cancer research deepmind',
    explorer: 'human body explorer h01 brain tissue cortex connectome neurons glia synapses myelin cortical layers blood vessels 3d electron microscopy neuroglancer harvard google gallery explore',
    rig: 'nerve to machine adaptive training merakinetics aps machine iso flow load cell force velocity power work time under tension rest emg electrodes motor unit recruitment eeg meg magnetic brain interface bci brain computer interface implant ecog fnirs ear eeg neural wristband tms corticomuscular coherence bias loading eccentric calibration',
    pemf: 'pemf pulsed electromagnetic field magnetic field therapy magnet mat coil magnetotherapy recovery device session timer gauss tesla knee back pain',
    fit: 'fit and reviews product market fit pmf survey reviews testimonials quotes very disappointed feedback answers admin nps rating',
    waitlist: 'beta waitlist admin invite group waiting list early access',
    tdcs: 'tdcs brain stimulation headset mave mave health flow halo transcranial direct current neurostimulation neuromodulation focus calm',
    prodscan: 'product scan scanner camera barcode label ingredients supplement facts nutrition facts drug facts medicine water test strip ph nitrate chlorine cleaner chemical disinfectant hazard bleach epa scan food scan supplement',
    control: 'control room control mode kill switch stop off freeze inspection regulator regulatory fda ftc government agency audit report compliance model inputs settings limits engine governance ai safety checks rules federal register record log',
    efficacy: 'efficacy standard does it work water hydration food macros protein carbs fats micros vitamins minerals supplements drugs medicine medicines peds steroids epo product claims label lab assay certificate of analysis placebo proof fact sheet',
    evlab: 'evidence lab study trial research prove efficacy effectiveness outcomes quantitative qualitative interviews themes methodology measurement reliability repeat test icc sample size randomise control group consort protocol data quality pilot claims',
    ptbiz: 'coaching year annual plan yearly plan seasons season review retest periodization purpose check in check-in checkin client check-ins coaching reminders messages recommendations trainer business personal training personal trainer coach clients client list bookings schedule appointments session log packages credits payments invoice invoices expenses income revenue no show cancellation price calculator pt business crm',
    cnslab: 'nervous system overlay cns central nervous system monitor vagus nerve autonomic hrv rmssd dfa alpha eeg brain waves reaction time motor adaptation neural research tool study experiment n of 1 self experiment record session csv',
    cells: 'living cells cell visualizer visualiser cell viewer watch my cells real time live cells red blood cells white blood cells platelets neutrophil lymphocyte neuron heart muscle cell mitochondria atp blood flow capillary microscope nailfold',
    pathways: 'metabolic pathways metabolism biochemistry glycolysis krebs citric acid tca cycle oxidative phosphorylation electron transport atp gluconeogenesis glycogen beta oxidation ketones ketogenesis urea cycle amino acids purine pyrimidine nucleotide cholesterol steroid heme bilirubin photosynthesis calvin cycle nitrogen fixation fermentation enzyme enzymes kegg lessons quiz',
    learn: 'learn biology course lessons units quiz study cells dna genes proteins metabolism tissues systems immunity hormones muscle brain aging cancer biology labs explained review flashcards spaced sapient lesson attention',
    cases: 'case assessment assess member client coach provider intake review findings priorities plan referral sign off record agent qai evidence pubmed openfda medicine label adverse events', academy: 'academy training learn lessons course quiz practice cases certificate staff internal onboarding',
    insights: 'insights patterns correlations trends week review experiment n of 1 test what works analytics data does it work protocol proof is it working effect red light supplement medicine stemwave recovery before after baseline', cycle: 'cycle period menstrual menstruation pms ovulation fertile fertility luteal follicular cramps menopause perimenopause hot flush flashes night sweats women', env: 'environment weather air quality aqi pollution pm2.5 ozone uv sun heat index humidity wind chill cold pollen allergy outdoor', care: 'care team doctor clinician appointment visit calendar ics reminder routine schedule questions prep screening',
    food: 'food farm farming garden grow plant harvest crop pantry storage canning barcode scanner calorie calories scan additives e numbers ultra processed nova nutri score pesticides residues organic spray wash', biocompute: 'biocomputing biocomputer wetware organoid organoids organoid intelligence brain organoid living neurons neurons in a dish multi electrode array mea stimulation spikes dopamine reservoir computing finalspark neuroplatform biocompute api', brainai: 'brain inspired ai brain-inspired neuromorphic spiking neural network snn spikes stdp spike timing eligibility trace dopamine reward bcm homeostatic plasticity acetylcholine catastrophic forgetting continual learning robot brain embodied pruning myelination critical period oscen brain api',
    chip: 'myo chip needle free no needle skin patch dock wearable sensor neuromorphic event driven event-based spiking level crossing implant implantable sensor architecture hardware power battery protocol encryption firmware ota server api bluetooth nfc security regulatory fda', emergency: 'emergency sos help 911 999 112 first aid cpr aed defibrillator heart attack cardiac arrest stroke seizure choking allergy anaphylaxis epipen bleeding overdose naloxone asthma burn heat stroke hypothermia faint head injury crisis medical id',
    flow: 'blood flow blood pressure bp circulation doppler artery arteries vein veins venous arterial capillaries lymph perfusion velocity vascular pulse resistive pulsatility index', ultrasound: 'ultrasound sonography sonogram scanner probe capture hdmi measure caliper calibrate vascular fetal biometry', pregnancy: 'pregnancy pregnant baby fetus fetal due date edd lmp gestational age dating scan crl growth weight percentile trimester movements kicks midwife maternity', wave: 'stemwave stem wave shockwave acoustic wave eswt therapy tendon plantar heel tennis elbow pain sessions provider',
    brainrec: 'brain recordings eeg meg ieeg intracranial fmri fnirs brain scan brain waves alpha theta delta beta spectrogram edf bdf headband muse openbci foundation model universal brain model neural decoding sleep staging seizure neural data rights mental privacy model ready numpy npz export prepare tokens weights licence sizes',
    moveanat: 'movement anatomy anatomy lever levers moment arm torque muscle force tendon force biceps curl push-up pushup triceps calf raise achilles squat quadriceps patellar tendon hip hinge deadlift romanian hamstrings glutes biomechanics joint angle sticking point',
    techlab: 'performance tech biohacking biohack biohacker recovery center centre performance center gym technology machines cryotherapy cryo cold red light infrared pemf compression boots normatec vibration plate whole body vibration neurofeedback brain training hyperbaric chamber sprint bike reduced exertion rehit adaptive resistance eccentric flywheel breathing trainer inspiratory muscle training altitude hypoxic body scan bioimpedance bia massage gun robotic massage membership cost per visit does it work iv drip iv therapy vitamin drip hydration drip ozone ozonated water ozone therapy molecular hydrogen hydrogen water hydrogen inhalation far infrared sauna infrared sauna emf emf-free shielding electromagnetic multiwave oscillator lakhovsky neuroacoustic biotuning sound bath tuning fork binaural beats sound therapy hrv scan heart rate variability cold plunge ice bath center menu',
    dashboard: 'dashboard health dashboard overview monitor monitoring screen vitals readiness sleep stages glucose cgm training load acute chronic biomarkers trends hrv blood pressure spo2 oxygen breathing steps',
    twinsec: 'twin secretary hologram digital twin assistant life secretary personal assistant briefing plan my day tasks reminders coaching education life management voice talk ask dashboard data points blueprint genotype awareness conscious attention confidence blind spots chip docks',
    lifeos: 'life os operating system life operating system cell to corpse lifespan stages of life life stage every system body systems parts of life wellness industry sectors blind spots next best step loop overview everything',
    oral: 'teeth and mouth teeth tooth oral health dental dentist check-up checkup gums gum disease gingivitis periodontitis bleeding gums floss flossing brushing toothpaste fluoride toothache mouth ulcer dry mouth hygienist cleaning cavity decay mouth cancer knocked out tooth',
    engine: 'self-learning engine self learning learning model ai train training forecasts forecast predict prediction research library papers studies evidence curation refinery search open model card bandit',
    digest: 'digestion lab gut digestion bloating gas ibs irritable bowel fodmap low fodmap breath test breath tester hydrogen methane sibo food intolerance lactose fructose challenge reintroduction stool bristol',
    eatout: 'eating out restaurant restaurants takeaway takeout delivery menu order cuisine mexican indian italian pizza burgers sushi chinese thai',
    office: 'microsoft office 365 microsoft 365 excel word powerpoint outlook spreadsheet workbook document slides deck presentation xlsx docx pptx csv ics vcf vcard calendar contacts import export file files onedrive', consult: 'longevity consulting consultant clinic clinics longevity clinic deep health program executive physical concierge med spa wellness operator operations program audit test menu biomarkers panel member journey playbook sop outcomes cohort before after claims marketing copy ftc compliance economics pricing margin break even pilot b2b', partners: 'partners partner partnership partnerships marketplace marketplaces listing listings app store play store appsource azure aws salesforce appexchange google cloud epic showroom oracle athenahealth smart app gallery mindbody partner program referral revenue share market share growth plan go to market', adopt: 'organizations organisation business clinic clinics hospital ehr emr epic oracle cerner athenahealth app gallery marketplace marketplaces market markets insurer insurance health plan payer employer employers benefits gym gyms coach coaches team teams elder care home health research trial device makers lab labs pharmacy pilot b2b enterprise fhir smart on fhir hl7 interoperability export import standards us core blue button',
    watch: 'live learning live updates whats new what is new news latest research new studies retraction retracted clinical trials trials recruiting company companies industry sponsor recall recalls fda openfda device clearance 510k preprint preprints europe pmc clinicaltrials feed continuous',
    wbscan: 'whole-body scans whole body scan full body scan full-body mri whole body mri wbmri body scan screening mri ct scan compare providers incidental findings follow-up radiology',
    glp: 'weight-loss medicine weight loss medicine glp-1 glp1 semaglutide tirzepatide wegovy ozempic zepbound mounjaro injection side effects nausea muscle protein',
    mindset: 'mindset training mindset limiting beliefs belief self-doubt confidence procrastination putting things off fear avoidance habits self-talk reframe affirmation values if-then plan implementation intention woop visualisation visualization rehearsal growth mindset brain training rewire subconscious motivation',
    practice: 'mind-body practice meditation meditate mindfulness mindful yoga asana poses pose sun salutation stretch breathwork breathing breath box breathing cyclic sigh sighing slow breathing humming bee breath om chanting toning sound healing sound bath singing bowl bowls bells gong binaural beats music relaxation yoga nidra nsdr non-sleep deep rest body scan loving kindness metta compassion noting open awareness consciousness awareness attention mind wandering default mode network flow states of consciousness calm stress anxiety eight week course mbsr mbct',
    beta: 'beta program beta test tester testing feedback bug report bug problem issue broken crash idea suggestion missions what is not live known issues',
    doctor: 'doctor mode doctor clinician clinical physician medical professional review of systems history examination physical exam investigations tests reference range normal values chart medical chart print summary appointment cell tissue organ histology physiology pathology red flags dying death determination brain death post-mortem postmortem after death corpse autopsy rigor mortis livor mortis algor mortis decomposition donation', evidence: 'studies research pubmed trials science learning', score: 'myo score qr share record', mode: 'full screen dashboard scan neuro body surgery procedure', mind: 'mental health anxiety depression stress mood phq gad therapy crisis', heart: 'heart blood pressure bp hypertension cardiac cycle ecg ekg rhythm coronary angiography angiogram angio valves anatomy lub dub wiggers rao lao cath', stream: 'live sensors camera pulse ppg microphone heart sounds stethoscope breathing respiration bluetooth strap rr hrv pipeline stream inputs devices', logbook: 'log book timeline history symptoms journal notes events export csv diary', dna: 'dna plan genome genetics genes gene genotype raw data 23andme ancestrydna myheritage familytreedna living dna vcf snp rsid nutrigenomics mthfr apoe alzheimer lpa lp(a) vitamin d gene omega-3 fads1 fto weight gene lactose celiac coeliac gluten alcohol flush aldh2 caffeine cyp1a2 iron haemochromatosis hemochromatosis hfe factor v leiden clotting alpha-1 antitrypsin pharmacogenomics medicine genes cyp2c19 clopidogrel statin slco1b1 warfarin predisposition', symmetry: 'symmetry asymmetry imbalance imbalances left right weaker side dominant non-dominant nondominant handedness left-handed ambidextrous laterality cross-education unilateral single-leg balance sway finger tapping grip hop neuroplasticity plasticity rewire retrain motor imagery mirror therapy', exercises: 'exercise directory library exercises how to cues form check recommendations unilateral', neuromotor: 'neuromotor nervous system cns central nervous system readiness neural fatigue motor learning skill learning practice motor control adaptation two-state model savings velocity based training vbt bar speed rep counter reps velocity loss mean concentric velocity tempo range of motion smoothness sticking point imu accelerometer phone sensor emg electromyography muscle activation onset co-contraction median frequency muscle fatigue force plate countermovement jump cmj rsi modified rsi rfd jump height peak power cross education mental practice imagery sensing', bodycheck: 'full body check bmi body mass index healthy weight ideal weight body fat percentage lean mass ffmi fmi bmr resting energy metabolism tdee body surface area waist to height body roundness index bri metabolic syndrome physical condition physiological condition health check checkup check-up vital signs vitals blood pressure oxygen spo2 temperature breathing rate pulse fitness test sit to stand chair stand walking speed gait speed step test queens college vo2max grip strength sarcopenia balance', bodyscan: '3d body scan scanner scanning body scanner body measurements measure measuring girth girths circumference circumferences tape measure waist hips hip chest neck thigh calf upper arm biceps shoulders shoulder width waist to height waist to hip ratio whtr whr body shape figure silhouette photo photos front side camera timer lidar truedepth depth sensor 3d scanner point cloud mesh obj ply stl avatar digital twin anthropometry anthropometric body fat navy rfm inch loss', bodycomp: 'body composition smart scale hume pod bioimpedance bia dexa dxa body fat lean mass muscle visceral fat bone density t-score almi ffmi segmental apple health weight', twin: 'digital twin 3d avatar model simulation what if plan projection ai ask systems body', surgery: 'surgery operation procedure pre op prehab recovery wound red flags family status or board operating room checklist who time out counts turnover anaesthesia anesthesia', atlas: 'body atlas anatomy systems physiology education embryo fetus development newborn baby child teen puberty aging ageing life stages germ layers connections organs senses eyes ears vision hearing balance smell taste end of life dying death palliative hospice advance directive living will healthcare proxy organ donation body donation grief bereavement', bci: 'bci brain computer interface eeg neural neuro implant openbci cyton muse alpha decoder intent electrodes 10-20 edf bdf neurofeedback itr'
  };
  function index() {
    const pages = Object.keys(OS.views).filter((n) => OS.views[n].title && (!OS.canSee || OS.canSee(n))).map((n) => ({ t: OS.views[n].title, d: (OS.navDesc && OS.navDesc[n]) || '', ic: OS.views[n].icon, go: n, kw: `${n} ${KW[n] || ''}`, page: true }));
    return pages.concat(ACTIONS);
  }
  function search(q) {
    const v = q.trim().toLowerCase(), all = index();
    if (!v) return all.filter((x) => !x.page).concat(all.filter((x) => x.page)).slice(0, 12);
    return all.map((x, i) => {
      const t = x.t.toLowerCase(), rest = `${x.d} ${x.kw || ''}`.toLowerCase();
      const words = v.split(/\s+/);
      const ok = words.every((w) => t.includes(w) || rest.includes(w));
      const score = !ok ? 0 : (t.startsWith(v) ? 4 : t.includes(v) ? 3 : words.every((w) => t.includes(w)) ? 2 : 1) + (x.page ? 0.1 : 0);
      return { x, score, i };
    }).filter((r) => r.score).sort((a, b) => b.score - a.score || a.i - b.i).slice(0, 12).map((r) => r.x);
  }

  function el() {
    let d = document.getElementById('pal');
    if (d) return d;
    d = document.createElement('div'); d.id = 'pal'; d.className = 'pal'; d.hidden = true;
    d.innerHTML = `<div class="pal-in" role="dialog" aria-modal="true" aria-label="Find in Myo">
      <div class="pal-q">${icon('search', 18)}<label class="sr" for="pal-in">Search pages and actions</label><input id="pal-in" role="combobox" aria-expanded="true" aria-controls="pal-list" aria-autocomplete="list" placeholder="Search pages and actions" autocomplete="off" spellcheck="false" enterkeyhint="go"><kbd>Esc</kbd></div>
      <ul id="pal-list" role="listbox" aria-label="Results"></ul>
      <p class="pal-foot" aria-hidden="true"><span>↑ ↓ move</span><span>Enter open</span><span>Esc close</span></p></div>`;
    document.body.appendChild(d);
    const inp = d.querySelector('#pal-in');
    inp.addEventListener('input', () => { sel = 0; paint(); });
    inp.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(results.length - 1, sel + 1); paint(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, sel - 1); paint(); }
      else if (e.key === 'Enter') { e.preventDefault(); if (results[sel]) run(results[sel]); }
      else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); }
      else if (e.key === 'Tab') e.preventDefault();   // one control: keep focus in the dialog
    });
    d.addEventListener('mousedown', (e) => { if (e.target === d) close(); });
    d.querySelector('#pal-list').addEventListener('click', (e) => { const li = e.target.closest('[data-i]'); if (li) run(results[+li.dataset.i]); });
    return d;
  }
  function paint() {
    const d = el(), inp = d.querySelector('#pal-in'), list = d.querySelector('#pal-list');
    results = search(inp.value);
    list.innerHTML = results.length ? results.map((x, i) => `<li role="option" id="pal-o-${i}" data-i="${i}" aria-selected="${i === sel}"><span class="pal-ic">${icon(x.ic, 17)}</span><span class="pal-t"><b>${esc(x.t)}</b>${x.d ? `<small>${esc(x.d)}</small>` : ''}</span><span class="pal-k">${x.page ? 'Page' : 'Action'}</span></li>`).join('')
      : '<li class="pal-none" role="presentation">Nothing matches. Try another word, like “labs” or “sleep”.</li>';
    inp.setAttribute('aria-activedescendant', results.length ? `pal-o-${sel}` : '');
    const cur = list.querySelector(`#pal-o-${sel}`); if (cur) cur.scrollIntoView({ block: 'nearest' });
  }
  function show() {
    if (open) return;
    const d = el(); back = document.activeElement; open = true; sel = 0;
    d.querySelector('#pal-in').value = ''; d.hidden = false; paint();
    setTimeout(() => d.querySelector('#pal-in').focus(), 0);
    const b = document.getElementById('pal-btn'); if (b) b.setAttribute('aria-expanded', 'true');
  }
  function close() {
    const d = document.getElementById('pal'); if (!d || !open) return;
    d.hidden = true; open = false;
    const b = document.getElementById('pal-btn'); if (b) b.setAttribute('aria-expanded', 'false');
    if (back && back.focus && document.contains(back)) try { back.focus(); } catch { /* gone */ }
  }
  function run(x) {
    close();
    if (x.go) OS.go(x.go);
    else if (x.act && OS.acts[x.act]) OS.acts[x.act](document.body);
    else if (x.href) location.href = x.href;
  }

  document.addEventListener('keydown', (e) => {
    const typing = e.target && (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable);
    if ((e.ctrlKey || e.metaKey) && !e.altKey && (e.key === 'k' || e.key === 'K')) { e.preventDefault(); open ? close() : show(); }
    else if (e.key === '/' && !typing && !open && !e.ctrlKey && !e.metaKey) { e.preventDefault(); show(); }
  });
  OS.act('find', () => show());
  OS.find = { open: show, close, search };
})();
