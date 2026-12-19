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
