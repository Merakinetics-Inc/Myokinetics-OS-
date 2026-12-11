/* ═══ MYOKINETICS OS v4 — SYSTEM: architecture map of the whole ecosystem ═══ */
(function () {
  'use strict';
  const { esc, pill } = OS;

  const LAYERS = [
    { n: 'L5', name: 'Experiences', note: 'Where members, coaches and operators work', mods: [
      ['Member app', 'iOS · Android · web. This build.', 'live', 'today'], ['Whole you', 'Coverage map of all 12 body systems and 16 parts of life, with your status for each', 'live', 'whole'], ['X-ray Mirror', 'Face + hand tracking: skull, brain, muscles, hand bones (X-Ray Mirror by Hashem Al-Ghaili)', 'live', 'mirror'], ['Myo avatar', 'Living-cell AI avatar: the nucleus holds Myo\'s neural network; voice in and out', 'live', 'coach'], ['3D body', 'Real anatomy (BodyParts3D): nine systems, tap an organ for your markers', 'live', 'body'], ['Machine HMI', 'On-machine screen, session handoff from phone', 'planned'], ['Coach console', 'Roster, programs, AR clips, messaging', 'planned'], ['Facility console', 'Fleet health, utilization, floor plans', 'live', 'gym'], ['Learn biology', 'Twelve units from cells to aging and cancer biology, quizzes, spaced review, your own labs explained', 'live', 'learn'], ['Optimize', 'Goal-based 12-week processes ranked by goal fit, evidence and your own data', 'live', 'optimize'], ['Cancer screening', 'USPSTF-based plan by age, organs and risk; warning signs; patterns in your data; results log; no diagnosis', 'live', 'cancer']] },
    { n: 'L4', name: 'Intelligence', note: 'Engines that turn data into decisions', mods: [
      ['Myo AI coach', 'LLM with tool access to the health graph', 'live', 'coach'], ['Human function engine', 'Movement, cognition, mood and behaviour tests and scores', 'live', 'function'], ['Ascend tiers', 'Baseline, Peak Human, Exo, Neural, Integrated', 'live', 'augment'], ['Myo Score engine', 'Biology 30 · recovery 20 · training 20 · nutrition 15 · life 15', 'live', 'today'], ['Protocol engine', 'Rules: biomarker + readiness → daily actions', 'live', 'today'], ['Form engine', 'Joint-angle rules on pose data, rep and tempo detection', 'sim', 'ar'], ['Adaptive load', 'RPE + e1RM progression, deload scheduling', 'live', 'training'], ['Facility planner', 'Clearance, reachability, flow score, capacity', 'live', 'gym'], ['Progressive learning model', 'Bayesian personal baselines, lab set points, learned patterns and responses; stages 0 to 4', 'live', 'learning'], ['Lesson attention test', 'Sapient neural response prediction on Myo lesson videos (admins only, content-scan function; not affiliated)', 'planned', 'learn']] },
    { n: 'L3', name: 'Health graph & services', note: 'One record per member, consent-scoped', mods: [
      ['Identity & consent', 'Supabase Auth sign-in (email code, Google, Apple); per-member private row, sharing grants', 'live', 'profile'], ['Biomarker store', 'Values, units, optimal vs lab ranges, history', 'live', 'biology'], ['Training log', 'Sessions, sets, loads, machine telemetry', 'live', 'training'], ['Device registry', 'Machines, firmware, pairing, ownership', 'live', 'machines'], ['Nutrition & life', 'Meals, water, habits, goals, schedule, mood', 'live', 'life'], ['Event stream', 'Rep, set and session events across machines', 'sim', 'machines'], ['Health record', 'All panels: CBC, metabolic, lipids, iron, vitamins, liver, kidney, hormones by cycle phase; history, intrinsic, extrinsic, vitals', 'live', 'record'], ['Staff roles and access', 'Member, coach, clinician, admin in public.staff_roles; admin-only grants; provider pages locked by role', 'live', 'profile']] },
    { n: 'L2', name: 'Ingest & edge', note: 'Every input normalized into the graph', mods: [
      ['Lab ingest', 'CSV / text today; PDF + HL7 FHIR next', 'live', 'biology'], ['Imaging ingest', 'DICOM CT / MRI / DEXA parsed on-device; 3-plane + 3D hologram', 'live', 'imaging'], ['Wearable sync', 'Oura · WHOOP · Apple Health · Garmin', 'sim', 'biology'], ['Machine gateway', 'BLE 5.0 GATT · MQTT over TLS · OTA', 'sim', 'machines'], ['FTMS bridge', 'Third-party bikes, rowers, treadmills', 'planned', 'machines'], ['AR pipeline', 'LiDAR + RGB → 33-joint pose on local edge', 'sim', 'ar'], ['Augmentation gateway', 'Exoskeleton, EEG, prosthesis and implant feeds', 'planned', 'augment']] },
    { n: 'L1', name: 'Devices', note: 'Merakinetics hardware and partner devices', mods: [
      ['APS Machine 2.0', 'Adaptive shoulder press, bilateral load', 'sim', 'machines'], ['ISO Flow', 'Isokinetic cable, torque + speed', 'sim', 'machines'], ['Dumbbell Hangers', 'Smart storage, pair-lifted detection', 'sim', 'machines'], ['MK-Pro Rack', 'Bar path via AR-Vision', 'sim', 'machines'], ['AR-Vision v2.4', 'LiDAR + RGB form camera', 'sim', 'ar'], ['Medivis (partner)', 'FDA-cleared surgical AR imaging · partnership pending', 'planned', 'imaging'], ['Wearables', 'Ring, strap, watch', 'sim', 'biology']] }
  ];
  const CROSS = [['Security & compliance', 'Encryption in transit and at rest, HIPAA-ready data handling, audit trail, consent before any share.'], ['Red-flag escalation', 'Dangerous lab or vital values trigger an urgent in-person-care alert and pause optimisation of that marker. Everything else runs inside the OS.'], ['Multi-tenant B2B', 'Facilities own fleets and floor plans; members own their health graph and choose what a gym sees.']];
  const ST = { live: ['good', 'In this build'], sim: ['warn', 'Sample feed'], planned: ['muted', 'Planned'], out: ['muted', 'Not in this build'] };
  // a page can be left out of a build (X-ray Mirror on hosted sites, $StoreOmit pages in the app): no link, and a live module says so
  const inBuild = (r) => !r || !!OS.views[r];
  const stOf = (st, r) => (st === 'live' && !inBuild(r) ? 'out' : st);
  const LOOP = [['Measure', 'Labs, wearables, machine telemetry, AR form data'], ['Score', 'Myo Score and per-system biology scores'], ['Prescribe', 'Daily protocol and adaptive training'], ['Execute', 'Train on connected machines with AR correction; live the plan'], ['Retest', 'New labs every 90 days, trends update the protocol']];
  const ENTITIES = [['Member', 'profile, goals, consent grants'], ['Biomarker', 'value, unit, lab range, optimal range, weight, history'], ['Protocol item', 'category, time, linked biomarker, done by day'], ['Program → Session → Exercise → Set', 'load, reps, RPE, machine, telemetry ref'], ['Machine', 'model, link, firmware, owner (member or facility)'], ['Rep event', 'machine, force/torque curve, ROM, tempo, form flags'], ['Facility', 'rooms, floor plans, fleet, members'], ['Meal · Habit · Block · Goal', 'life-management records by day']];

  const MVP = [
    ['Welcome and setup', 'live', 'Introduction, six-step setup that ticks itself off, profile and goals', 'welcome'],
    ['Whole body, whole life', 'live', 'All 12 body systems and 16 parts of life, each with a page, your own status and where to start; ten new area pages with free check-ins, logs and when to get help', 'whole'],
    ['Myo hub', 'live', 'The living-cell avatar wired to every function, with a live status line on each', 'myo'],
    ['Find anything', 'live', 'Ctrl K, ⌘K or / searches every page and common action', null],
    ['Myo Mode', 'live', 'Full-screen neuro and body dashboard, full-system scan, procedure care (prep and recovery only)', 'mode'],
    ['Myo Score and QR sharing', 'live', 'Five-system score with a daily trend; records shared by QR inside the link, nothing stored', 'score'],
    ['Motion Lab', 'live', 'XR vector analysis: jump height, drop-jump RSI, squat knee control, from video or camera', 'motion'],
    ['Kitchen', 'live', 'Open Food Facts search and barcodes, recipes with cook mode, week plan, supplement log', 'kitchen'],
    ['Meal-prep partners', 'partial', 'POST /v1/meals on the Ingest API is built and tested; deploy with supabase/deploy.ps1', 'kitchen'],
    ['Biochem', 'live', 'Eight metabolic pathways mapped to the member\'s labs, with graded levers', 'biochem'],
    ['Evidence', 'live', 'PubMed watch for new trials and meta-analyses, with a human review queue', 'evidence'],
    ['Heart', 'live', 'Original schematic anatomy, one heartbeat at your heart rate (Wiggers), ECG rhythm with breathing, coronary C-arm views with foreshortening', 'heart'],
    ['Live sensors', 'live', 'Camera pulse, heart sounds, breathing and Bluetooth RR as an observable operator pipeline; raw signals never stored', 'stream'],
    ['Log book', 'live', 'Every input on one timeline with its source; symptom log with emergency guidance; CSV export', 'logbook'],
    ['Digital twin', 'live', '3D body reshaped from your measurements, eleven systems scored from your data, 12-month what-if run through the app\'s own Myo Score and biological-age models, AI briefing', 'twin'],
    ['Live wearable sync', 'partial', 'Built and tested, database in place (27 Nov 2026): Oura and WHOOP webhooks, a 15-minute catch-up job, the app checking every 3 minutes. Switches on after the Oura and WHOOP developer agreements, by running supabase/deploy.ps1 with their keys', 'wearables'],
    ['Surgery', 'live', 'Member companion (prep, day-of status, recovery red flags) and an operational OR board for teams (stage times, WHO-adapted checklist, counts, turnover)', 'surgery'],
    ['Face and voice', 'live', 'Silent commands from lip and jaw micromovements (MediaPipe Face Landmarker blendshapes, per-user templates, dynamic time warping with rejection), POS camera pulse from facial skin, blink rate and expression signals (not emotions), spectral noise reduction with measured SNR gain; all on device', 'face'],
    ['Health record', 'live', 'Lab panels beyond the 24 scored markers (80 more, sex- and cycle-phase-aware ranges, danger thresholds into red flags, report import routes them), hormones with draw context, medical history synced to the medical ID and cancer risk, intrinsic and extrinsic factors, vitals', 'record'],
    ['Biomarker scorecard', 'live', 'Every marker in one list (122 for a typical profile): labs, calculated ratios, vitals, body, fitness and biological age, with range position, trend, retest dates and a list for the next blood draw', 'scorecard'],
    ['Medicines', 'live', 'Tracking only: how often, dose ticks, adherence on finished days, refills and a visit list; the same list as the Health record and the medical ID. No dosing advice', 'meds'],
    ['Workout logger', 'live', 'Session clock and rest and hold timers pinned on top (chime and vibrate, also from another page); last time for every exercise; the next weight from how the last session went; personal records (e1RM or longest hold); members add their own exercises', 'training'],
    ['Journal', 'live', 'Entries with #tags and [[links]] to other entries, Myo pages, medicines, exercises and lab tests; backlinks; what else Myo recorded that day; search and pins', 'journal'],
    ['Health graph', 'live', 'Force-directed network of the last 14, 30 or 90 days: days, journal entries, tags, labs, daily signals, symptoms, training, doses and habits; pan, zoom, drag; every item also in lists', 'graph'],
    ['Pace of aging', 'live', 'PhenoAge at every complete blood draw and its slope against calendar age; DunedinPACE and other epigenetic results typed in or read from a report PDF on the device', 'longevity'],
    ['Optimize', 'live', 'Up to three goals; safety gates first; 35 evidence-graded levers ranked by goal fit × evidence × personal reasons from the record; Foundations, Build, Refine and Retest phases; baseline-to-target measures; actions on Today with adherence', 'optimize'],
    ['Learning model', 'live', 'Normal–normal Bayesian baselines for eight daily signals, lab set points and trends, Insights patterns, experiment and before-after action responses; learning stages 0 to 4 and what would teach Myo most', 'learning'],
    ['Staff roles and access control', 'live', 'Member, coach, clinician and admin roles from public.staff_roles (admins grant by email, every change recorded); provider pages hidden and locked by role; in Claude the owner is admin; server functions check the role themselves', 'profile'],
    ['Cancer screening', 'live', 'Screening plan from age, organs and risk (USPSTF 2018 to 2024; ACS for higher risk); 14 warning signs and 3 emergency signs; patterns in your data with sources; results log with due dates on the Care calendar; no detection or diagnosis', 'cancer'],
    ['Learn biology', 'live', 'Twelve units: eleven with 34 quiz questions, plus one written from your own labs with its own questions; missed questions come back after 1, 3, 7 and 21 days', 'learn'],
    ['Lesson attention test', 'partial', 'Admins test Myo lesson videos with Sapient neural response prediction through the content-scan function; attention, memory and effort only; needs a Sapient key (not affiliated)', 'learn'],
    ['Case assessment', 'live', 'Six-step provider process (safety, data, sourced findings, priorities, plan and referral, sign-off) on a rule engine; Myo AI drafts inside limits (read-only tools, 8 calls, 90 s, sealed case, decision record, uncited claims removed); PubMed and openFDA evidence with every figure linked to its record', 'cases'],
    ['Myo Academy', 'live', 'Internal training: six lessons with quizzes, five practice cases as real Myo member data, the rule engine and Myo AI graded on the same answer keys, Level 1 certificate', 'academy'],
    ['Insights', 'live', 'Daily table from every log; week-on-week review; Spearman links (|ρ| ≥ 0.3, p < 0.05, same or next day) with scatter plots; n-of-1 experiments with Cohen\'s d and a bootstrap 90% interval', 'insights'],
    ['Cycle health', 'live', 'Period, symptom and temperature calendar; phase and next period from your own average and spread; ovulation estimate (not contraception); history and symptoms by phase; perimenopause and menopause; red flags', 'cycle'],
    ['Environment', 'live', 'Open-Meteo weather, UV, US AQI, PM2.5 and pollen; NWS heat index and wind chill; EPA and WHO categories; best 2-hour window to train outside', 'env'],
    ['Care and calendar', 'live', 'Care team, appointments with after-visit notes, a visit sheet built from your data, routines with reminders, one calendar of dated items across Myo, .ics export', 'care'],
    ['Food system', 'live', 'Planting calendar from your frost dates, plantings, harvests with calories, pantry use-by; Open Food Facts barcode scan with NOVA, Nutri-Score and additives; hand-portion plate builder; photo estimates via Myo AI; additive reference and avoid list; produce residues and garden spray pre-harvest intervals', 'food'],
    ['Emergency', 'live', 'Local emergency number, 16 first-aid protocols, location to read out or text, CPR metronome with wake lock, seizure timer saved to the Log book, medical ID and wallet card, kit checklist; works offline', 'emergency'],
    ['Brain-inspired AI', 'live', 'Spiking-network explainer with cited neuroscience; live embodied brain (about 200 LIF neurons in sensory, command, association, motor, reflex and dopamine regions; 1,536 learning synapses with delays) steering a forager or tracker; six switchable rules (STDP, eligibility traces, dopamine TD error, BCM, homeostatic scaling, acetylcholine-like surprise gate) and command gating; rules, forgetting-twins and growing-up experiments; OS.brain API with body manifests and plugins, person-attached bodies refused. Simulation only', 'brainai'],
    ['Life manager', 'live', 'Personal secretary: tasks captured in plain words (dates, times, repeats, amounts and contexts read on the device, long numbers masked), a life-load score from open loops, room for tasks scaled by sleep, HRV and stress, Lighten today, an urgent/important view, life admin with a starter set and reminders (.ics), bills and subscriptions with a use check, a bank CSV read on the device for spending and repeat payments, habits with if-then cues, an evening brain dump and a 10-step weekly review. No financial advice. Device only', 'secretary'],
    ['Goals and decisions', 'live', 'Goals in all 16 parts of life with WOOP, motive and approach checks, a Myo-read or own measure, weekly actions, goal-gradient progress and a habit clock; week planner (simulated quantum annealing beside classical annealing and greedy, energy curve from chronotype, readiness from HRV and sleep, urge-risk hours, .ics export); decision guide with weighted criteria, a 5,000-run robustness check, the flip point, bias checks, 10/10/10, a pre-mortem, a body-state check and a scored decision journal. Device only', 'compass'],
    ['Brain chemistry', 'live', 'Model of eight systems (dopamine, serotonin, noradrenaline, acetylcholine, endorphins, oxytocin, cortisol, sleep pressure) from 28 cited input rules over sleep, wearables, training, Mind, Substances and Connection logs, meals, face-scan pulse and a daily log; 24-hour urge forecast from your own urge log and HALT state, with a check of its own hit rate; early-warning prompts; values, readiness rulers, cue and friction levers, if-then plans, 10-minute urge timer, 8-week plan. Device only, web only', 'neuro'],
    ['Marketplace', 'live', 'Tests, evidence-graded supplements, devices and people, each with a grade, a price band and ways to get it; For you matches from labs, lab gates, training, wearables, age, blood pressure, Mind and urges; saved list on this device; seller standards and a never-sold list. No store partners or checkout yet; web only', 'market'],
    ['Biocomputing', 'live', 'Organoid intelligence explainer with cited sources; simulated 8-electrode organoid (160 Izhikevich neurons, depression, dopamine-gated plasticity): raster, 30 kHz trace, stimulation, reward; threshold, reward-vs-twin and read-back experiments; OS.biocompute API with in-vitro-only adapters. Simulation only, never stimulates a person', 'biocompute'],
    ['Myo chip', 'planned', 'Implant concept: architecture, neuromorphic event-driven front end (level-crossing ECG simulation, keep-alive against static blindness), power budget, frame format with a Web Crypto simulator (ECDH pairing, AES-GCM, replay and tamper rejection, ECDSA-signed firmware), device API and data model, threat model and regulatory path', 'chip'],
    ['Blood flow', 'live', 'Circulation reference with your blood volume and output; Doppler monitor (spectral display, PSV, EDV, RI, PI, artery or vein pattern) from a pocket Doppler audio; camera perfusion index; vascular ultrasound', 'flow'],
    ['Live ultrasound', 'live', 'USB video capture, screen share or clip; freeze, calibrate on the image ruler, distance and ellipse calipers, snapshots to Imaging, clip recording; general, vascular and pregnancy presets', 'ultrasound'],
    ['Pregnancy', 'live', 'Dates from LMP, due date or dating-scan CRL (Robinson); scans and Hadlock weight; growth chart with the 10th–90th band; movements and red flags; no home fetal monitoring', 'pregnancy'],
    ['Wave therapy', 'live', 'StemWave and radial or focused shockwave sessions by area, with pain and function across the course (not affiliated)', 'wave'],
    ['Does it work?', 'live', 'Insights tab: any protocol (medicine, supplement, training, red light, StemWave, recovery, sleep, diet) charted baseline against during and after, inside and outside measures, effect with 90% interval, confounders, verdict, what would make it stronger', 'insights'],
    ['AI in biology', 'live', 'Explainer on outside research: protein structure (AlphaFold), AI drug design (Isomorphic Labs), cell response models (CellGemma); sources cited, no model connected', 'aibio'],
    ['Human body explorer', 'live', 'Guided tour of the H01 human brain tissue dataset: layers, quick start, controls, gallery views, research tools', 'explorer'],
    ['Body atlas', 'live', 'Twelve systems (with the senses), each from before birth to the end of life; connections, germ layers, life milestones and curves; end-of-life care, planning, donation and grief', 'atlas'],
    ['3D body scan', 'live', 'Neck, chest, waist, hip, thigh, calf and upper-arm girths and shoulder width: from a front and a side photo (MediaPipe Pose Landmarker and its body outline, on the device; every edge draggable; widths and depths to girths by Ramanujan), from OBJ, PLY or STL scans cut by planes (convex girths, like a tape), or by tape. A tape check corrects photo scans. Waist-to-height (NICE), waist-to-hip (WHO), US Navy and RFM body fat, left-right differences. The digital twin is fitted to the measured girths. Photos and files never stored', 'bodyscan'],
    ['DNA plan', 'live', 'Raw DNA files (23andMe, AncestryDNA, MyHeritage, FamilyTreeDNA, Living DNA, VCF; zipped or not) read on this device: 53 variants, giving 39 readings in nine body areas (with evidence and effect size) and seven medicine genes; APOE hidden until you choose, each leaning checked against your blood tests (act, test, fine, tell a doctor), a plan with lab-dosed supplements, habits and a 12-week retest in the Care calendar, a CPIC medicines card for your prescriber (web only), and on-device answers. Device-only storage, never synced or sent to Myo AI', 'dna'],
    ['Neuromotor lab', 'live', 'Nervous system and movement: readiness from tapping, reaction time, jump height, bar speed, HRV and sleep against your own baseline; phone motion-sensor rep capture (speed, speed loss, range, tempo, sticking points, smoothness); skill learning stages, learning curve and practice plan; two-state adaptation simulator and your own learning rate; EMG (envelopes, onsets, timing overlap, median-frequency fatigue, left-right) and force-plate jump analysis from CSV; the sensing architecture with the planned Myo implant (sense-only)', 'neuromotor'],
    ['Full body check', 'live', 'BMI (WHO classes, NICE ancestry action points), healthy weight range, body fat from DEXA, smart scale, US Navy, RFM or CUN-BAE, fat and lean mass, FMI, FFMI, resting energy, body surface area, waist, waist-to-height, waist-to-hip and body roundness index; eight parts of physiological condition from every input (vitals, fitness, strength, labs, sleep, mind) against published cut-offs; sit-to-stand, 4-metre walk and Queens College step-test timers on the phone', 'bodycheck'],
    ['Body composition', 'live', 'Bluetooth Weight Scale and Body Composition services; Apple Health export for app-only scales such as the Hume Pod; CSV; DEXA PDF reports read on-device; scale-to-DEXA offset', 'bodycomp'],
    ['BCI lab', 'live', 'OpenBCI Cyton (Web Serial), Muse (Bluetooth, beta) and EDF/BDF through a timed EEG pipeline; alpha-switch decoder with ITR; implant link and power calculator; OS.neural API', 'bci'],
    ['Scan formats', 'live', 'DICOM uncompressed, JPEG baseline, JPEG lossless, RLE and deflated; NIfTI; ultrasound and angiogram cine; JPEG 2000 planned', 'imaging'],
    ['Mind', 'live', 'PHQ-9, GAD-7 and WHO-5 self-checks, CBT tools, crisis support; answers stay on the device', 'mind'],
    ['Labs, score, protocol', 'live', 'PDF, CSV and pasted lab import; 24 markers scored against optimal and peak; daily protocol', 'biology'],
    ['3D body', 'live', 'Real anatomy of nine systems (BodyParts3D) with organ pop-outs tied to markers', 'body'],
    ['Life dashboard', 'live', 'Body page: every life stage spirals around the 3D body; the log book circles it at the chosen stage, with capacity and Myo pages per stage', 'body'],
    ['Training and AR form', 'live', 'Programs, adaptive load, MoveNet pose coaching on camera or video', 'training'],
    ['Imaging', 'live', 'On-device DICOM viewer: three planes and 3D', 'imaging'],
    ['MedTech integrations', 'partial', 'Bluetooth health profiles and the Console work on the device; the hosted Ingest API is built and tested (deploy with supabase/deploy.ps1); vendor partner keys (Dexcom, Withings, Garmin, Vielight) are next', 'connect'],
    ['Sleep study', 'live', '14-night protocol, sleep diary, PDF report, EDF+ recording and CSV uploads read on the device', 'sleep'],
    ['Recovery and physical therapy', 'live', 'Sonosphere sound studio, heat, cold and light protocols, rehab plans with pain monitoring', 'recovery'],
    ['Myo AI coach', 'partial', 'Live inside Claude. On the hosted app the myo-ai function answers signed-in members once its Anthropic key is set (supabase/MYO_AI.md)', 'coach'],
    ['Data rights', 'live', 'Download, restore and delete; account deletion cascades through delete_my_account()', 'profile'],
    ['Report', 'live', 'A printable one-page summary for the member or a clinician', 'report'],
    ['Wearables', 'partial', 'File import live today; the proxy, webhooks and live sync are built and the database is ready. Waiting on Oura and WHOOP developer agreements, then run supabase/deploy.ps1 with their keys', 'wearables'],
    ['Accounts and sync', 'live', 'Supabase sign-in and cloud sync; device-only data (Mind, body and life areas, private history) never leaves the device', 'profile'],
    ['Machines', 'sim', 'APS, ISO Flow and Hangers run on sample telemetry until BLE hardware pairs', 'machines'],
    ['Brain recordings', 'live', 'EEG, MEG, intracranial EEG, fMRI and fNIRS explained with a speed-against-detail chart, how a brain foundation model learns by hiding and predicting patches (on-device demo), and EDF/BDF files read on the device: spectrogram, average spectrum, alpha peak; summaries never leave the device', 'brainrec'],
    ['Movement anatomy', 'live', 'Five lifts as live schematic joints: muscle and load levers from published curves, torque, muscle or tendon force in body weights, length change and a force curve; camera follows the member\'s own joint on the device', 'moveanat'],
    ['Self-learning engine', 'live', 'Seven forecasters per signal re-weighted every day by their own errors and scored walk-forward against a population guess; Thompson sampling over Optimize levers from evidence grade plus the member\'s own results; a research refinery over Europe PMC (clean, grade, de-duplicate, balance, highlight) and BM25 search; open model card and download', 'engine'],
    ['Digestion lab', 'live', 'Meals with FODMAP groups spotted, gut symptoms and stool form, breath readings typed or imported, a safety check, three phases and three-day food challenges with breath at 0 to 180 minutes; tolerance map and learned links', 'digest'],
    ['Eating out', 'live', 'Good orders in 16 cuisines ranked for five goals and the Digestion lab map, plus a menu checker that scores dishes on the device; never orders', 'eatout'],
    ['Live body scan', 'live', 'Detects the inputs on the device (camera, microphone, motion sensors, Bluetooth, touch, record) and runs a guided live scan: face-camera heart and breathing rate (POS), body sway, hand tremor and its rhythm, tapping speed, reaction time, maximum phonation time, Bluetooth blood pressure, oxygen, weight, temperature and HRV, and skin-spot photos with an ABCDE self-check kept on the device. Eight body systems fill in live with published adult ranges and what needs a clinic; urgent readings show what to do. Web only; estimates, not diagnoses', 'livescan'],
    ['Myo for organizations', 'live', 'Eleven markets that can adopt Myo with the gate and next step for each, a standards readiness table computed from the build, SMART on FHIR patient sign-in (public client with PKCE; token in memory only; no name or identifiers requested) that imports results and record items on the device, and a FHIR R4 export with LOINC codes. Real health systems need Myo registered; nothing is sold to organizations yet', 'adopt'],
    ['Live learning', 'live', 'A scheduler that keeps the self-learning engine reading while Myo is open: new peer-reviewed studies into the library daily (9 strongest and 3 newest per topic), a weekly retraction check of the library and of every PubMed study the pages cite, new trials from ClinicalTrials.gov with their sponsors, openFDA recalls matched on the device against the medicines list and devices, and new FDA device clearances; cursors, back-off, Data Saver; strong new evidence flags rules for human review, advice never changes by itself', 'watch'],
    ['Whole-body scans', 'live', 'Personal guidance that puts due screening first (from the Cancer screening plan), an outcome chart per 100 people scanned, a scan-type comparison with radiation and guideline status, a provider checklist with must-haves, and a results log with follow-up dates; never reads scans or ranks providers', 'wbscan'],
    ['Weight-loss medicine support', 'live', 'For a GLP-1 medicine a clinician prescribed: protein aim from a healthy reference weight, strength sessions, daily side-effect check, warning signs, surgery and pregnancy notes, stopping evidence and visit questions; never doses', 'glp'],
    ['Mindset training', 'live', 'Daily reps on a held-back belief with eleven graded methods (evidence test, believable reframe, if-then plans, approach steps and more), next-day step check, start check, eight-week course and honest science; words stay on the device', 'mindset'],
    ['Mind-body practice', 'live', 'Meditation, yoga, breath and sound in one daily protocol fitted to stress, readiness, pregnancy, surgery and a safety check, an eight-week course, and consciousness explained with sources; sessions stay on the device', 'practice'],
    ['Beta program', 'live', 'Twelve test missions, a feedback and bug report with optional diagnostics, and the list of what is not live yet', 'beta'],
    ['Membership and payments', 'planned', 'Not built: needs a billing provider and plans', null],
    ['Clinician review', 'planned', 'Not built: needs licensed partners for any medical service', null],
    ['Installable and offline', 'live', 'Web app manifest and service worker: install from the browser, open offline', null],
    ['Privacy policy and terms', 'live', 'privacy.html and terms.html, linked from sign-in, Profile and here. Counsel review before launch', null],
    ['App store release', 'partial', 'The iPhone and Android apps build from the Myo Native project. Waiting on the Apple and Google developer accounts, then TestFlight and Play internal testing for beta members, then store review', null]
  ];
  OS.systemMvp = () => MVP.map((r) => r.slice());
  const MVP_ST = { live: ['good', 'In this build'], partial: ['warn', 'Needs backend config'], sim: ['warn', 'Sample feed'], planned: ['muted', 'Planned'] };

  function appCard() {
    const errs = OS.errors || [], sw = (OS.sw && OS.sw.state) || 'off', mode = OS.Persist.mode;
    const swTxt = { ready: 'Ready: Myo opens without a connection', installing: 'Getting ready', starting: 'Starting', failed: "Couldn't start", off: 'Not used in this view' }[sw] || sw;
    const saved = mode === 'cloud' ? 'This device and your Myo account' : mode === 'account' ? 'Your Claude account' : mode === 'device' ? 'This device' : 'Memory only';
    return `<section class="card app-card"><div class="card-h"><h2>This app</h2><span class="muted small">Myo ${esc(OS.VERSION)} · build ${OS.BUILD}${OS.CHANNEL === 'beta' ? ' · beta' : ''}</span></div>
      <dl class="dl"><dt>Offline</dt><dd>${swTxt}</dd><dt>Saved to</dt><dd>${saved}</dd><dt>Storage used</dt><dd id="app-store">Checking…</dd><dt>Errors this session</dt><dd>${errs.length}</dd></dl>
      <div class="row">${OS.installPrompt ? '<button class="btn" data-act="install">Install Myo</button>' : ''}${OS.views.beta ? '<a class="btn" href="#beta">Send feedback</a>' : ''}<button class="btn ghost" data-act="diag-copy">Copy diagnostics</button><a class="btn ghost" href="privacy.html">Privacy policy</a><a class="btn ghost" href="terms.html">Terms</a></div>
      ${errs.length ? `<details class="diag"><summary class="small">Recent errors</summary><ul>${errs.slice(-8).reverse().map((e) => `<li><span class="mono small">${esc(String(e.at).slice(11, 19))}</span> ${esc(e.kind)}: ${esc(e.msg)} <span class="muted small">${esc(e.where)}</span></li>`).join('')}</ul></details>` : ''}
      <p class="fine">Diagnostics hold the app version, browser and error messages, never your health data.</p></section>`;
  }
  OS.act('diag-copy', async () => {
    const d = { app: 'Myo', version: OS.VERSION, build: OS.BUILD, channel: OS.CHANNEL || 'release', at: new Date().toISOString(), ua: navigator.userAgent, online: navigator.onLine, sw: OS.sw && OS.sw.state, saved: OS.Persist.mode, page: OS.current, errors: OS.errors || [] };
    try { await navigator.clipboard.writeText(JSON.stringify(d, null, 2)); OS.toast('Diagnostics copied'); } catch { OS.toast("Couldn't copy here. Open Recent errors instead."); }
  });
  OS.on('install', () => { if (OS.current === 'system') OS.render(); });

  OS.register('system', {
    title: 'System', icon: 'system',
    mount(root) {
      const el = root.querySelector('#app-store');
      if (el && navigator.storage && navigator.storage.estimate) navigator.storage.estimate().then(({ usage, quota }) => { el.textContent = `${(usage / 1e6).toFixed(1)} MB of ${(quota / 1e9).toFixed(1)} GB`; }).catch(() => { el.textContent = 'Unknown'; });
      else if (el) el.textContent = 'Unknown';
    },
    render() {
      const counts = { live: 0, sim: 0, planned: 0, out: 0 }; LAYERS.forEach((l) => l.mods.forEach((m) => counts[stOf(m[2], m[3])]++));
      return `${OS.ui.head('Architecture', 'How Myo runs on Myokinetics OS', 'Five layers from hardware to experience. Each module links to where it runs in this app.',
        `<div class="hstat"><span>In this build</span><b class="num">${counts.live}</b></div><div class="hstat"><span>Sample feed</span><b class="num">${counts.sim}</b></div><div class="hstat"><span>Planned</span><b class="num">${counts.planned}</b></div>${counts.out ? `<div class="hstat"><span>Not in this build</span><b class="num">${counts.out}</b></div>` : ''}`)}
      ${appCard()}
      <section class="card mvp-card"><div class="card-h"><h2>MVP readiness</h2><span class="muted small">${MVP.filter((x) => x[1] === 'live').length} of ${MVP.length} live · the rest need a backend, hardware or partners</span></div>
        <ul class="mvp">${MVP.filter(([, , , r]) => !r || OS.views[r]).map(([n, st, d, r0]) => { const r = r0 && (!OS.canSee || OS.canSee(r0)) ? r0 : null; return `<li><${r ? `a href="#${r}"` : 'div'} class="mvp-i"><span class="mvp-n"><b>${esc(n)}</b><span class="muted small">${esc(d)}</span></span>${pill(...MVP_ST[st])}</${r ? 'a' : 'div'}></li>`; }).join('')}</ul></section>
      <section class="card loop-card">
        <div class="card-h"><h2>The core loop</h2><span class="muted small">Biology layer follows the FitScript pattern: labs → score → protocol → retest. Myokinetics adds machines, AR and life in the middle.</span></div>
        <ol class="loop">${LOOP.map(([a, b], i) => `<li><span class="loop-n num">${i + 1}</span><b>${a}</b><span class="muted small">${b}</span></li>`).join('')}</ol>
      </section>
      <div class="arch">
        <div class="layers">${LAYERS.map((l) => `<section class="layer"><header><span class="mono">${l.n}</span><div><b>${l.name}</b><span class="muted small block">${l.note}</span></div></header>
          <div class="mods">${l.mods.map(([n, d, st0, r0]) => { const st = stOf(st0, r0), r = r0 && inBuild(r0) && (!OS.canSee || OS.canSee(r0)) ? r0 : null; return `<${r ? `button data-act="go" data-to="${r}"` : 'div'} class="mod st-${st}"><span class="mod-top"><b>${esc(n)}</b>${pill(ST[st][0], ST[st][1])}</span><span class="muted small">${esc(d)}</span></${r ? 'button' : 'div'}>`; }).join('')}</div></section>`).join('')}</div>
        <aside class="cross">${CROSS.map(([a, b]) => `<section><b>${a}</b><p class="muted small">${b}</p></section>`).join('')}</aside>
      </div>
      <div class="grid g-2">
        <section class="card"><div class="card-h"><h2>Data model</h2><span class="muted small">Health graph entities</span></div>
          <dl class="dl">${ENTITIES.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl></section>
        <section class="card"><div class="card-h"><h2>Topology</h2><span class="muted small">Matches the shared electronics architecture</span></div>
          <pre class="topo mono">           ┌──────────────────────┐
           │  Merakinetics cloud  │  health graph · AI · fleet
           └─────┬──────────┬─────┘
     HTTPS/MQTT  │          │  HTTPS/MQTT
     ┌───────────┴──┐    ┌──┴───────────┐
     │ APS Machine  │    │   ISO Flow   │   + Hangers · Rack · AR-Vision
     └───────────┬──┘    └──┬───────────┘
          BLE 5.0│          │BLE 5.0
           ┌─────┴──────────┴─────┐
           │   Myo app            │  REST ↔ cloud
           └──────────────────────┘</pre>
        </section>
      </div>`;
    }
  });
})();
