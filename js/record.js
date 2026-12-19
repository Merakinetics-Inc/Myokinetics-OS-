/* ═══ MYO — HEALTH RECORD: every input Myo can use, in one place ═══
   Lab panels  · CBC, metabolic, lipids, blood sugar, inflammation, iron, vitamins, liver, kidney, muscle. The 24 scored
                 markers stay in s.markers (and score); the rest live in s.record.labs with reference ranges by sex
   Hormones    · sex hormones (ranges by cycle phase or menopause), thyroid, adrenal and growth; the context of the draw
   History     · conditions, procedures, medicines (as the member takes them), allergies, family history, vaccines
   Intrinsic   · what you're born with or can't change quickly: ancestry, blood type, chronotype, genetics, life stage
   Extrinsic   · the exposome: work, movement, sleep timing, diet pattern, alcohol, smoking, stress, environment
   Vitals      · blood pressure, pulse, temperature, oxygen, breathing rate, waist, weight
   Medicines, allergies and conditions keep the medical ID up to date; family history fills cancer screening risk;
   dangerous values join Myo's red flags. Myo never interprets a result as a diagnosis and never advises doses. */
(function () {
  'use strict';
  const { esc, icon, pill, dayKey, fmtDate, uid } = OS;
  const TABS = [['over', 'Overview'], ['labs', 'Lab panels'], ['horm', 'Hormones'], ['hist', 'Medical history'], ['intr', 'Intrinsic'], ['extr', 'Extrinsic'], ['vitals', 'Vitals']];
  const RC = { tab: 'over', panel: 'cbc', hpanel: 'sex', phase: '', time: 'am' };

  /* ── the extended marker catalogue: [name, unit, normal range, optimal, plausible, danger, aliases] ──
     a range is [lo, hi], {M, F} by sex, or a function of the draw context; null = the lab's own range applies */
  const PH = (o) => (c) => (c.sex === 'M' ? o.M : o[c.phase] || null);
  const X = {
    wbc: ['White blood cells', '10³/µL', [4.0, 11.0], null, [0.1, 200], [2, 30], ['wbc', 'white blood cell count', 'white blood cells', 'leukocytes', 'white cell count']],
    rbc: ['Red blood cells', '10⁶/µL', { M: [4.5, 5.9], F: [4.1, 5.1] }, null, [1, 9], null, ['rbc', 'red blood cell count', 'red blood cells', 'erythrocytes']],
    hct: ['Hematocrit', '%', { M: [41, 53], F: [36, 46] }, null, [10, 80], [20, 60], ['hematocrit', 'hct']],
    mcv: ['MCV (red cell size)', 'fL', [80, 100], null, [40, 150], null, ['mcv', 'mean corpuscular volume']],
    mch: ['MCH', 'pg', [27, 33], null, [10, 50], null, ['mch', 'mean corpuscular hemoglobin']],
    mchc: ['MCHC', 'g/dL', [32, 36], null, [20, 45], null, ['mchc', 'mean corpuscular hemoglobin concentration']],
    rdw: ['RDW', '%', [11.5, 14.5], null, [5, 40], null, ['rdw', 'red cell distribution width', 'rdw cv']],
    plt: ['Platelets', '10³/µL', [150, 450], null, [1, 2000], [50, 1000], ['platelets', 'platelet count', 'plt']],
    neut: ['Neutrophils (absolute)', '10³/µL', [1.8, 7.7], null, [0, 100], [0.5, null], ['neutrophils absolute', 'absolute neutrophils', 'anc', 'neutrophils']],
    lymph: ['Lymphocytes (absolute)', '10³/µL', [1.0, 4.8], null, [0, 100], null, ['lymphocytes absolute', 'absolute lymphocytes', 'lymphocytes']],
    lymp: ['Lymphocytes (%)', '%', [20, 40], null, [0, 100], null, ['lymphocytes percent', 'lymphocyte percent', 'lymphocytes percentage', 'lymphocyte percentage']],
    mono: ['Monocytes (absolute)', '10³/µL', [0.2, 0.9], null, [0, 50], null, ['monocytes absolute', 'absolute monocytes', 'monocytes']],
    eos: ['Eosinophils (absolute)', '10³/µL', [0, 0.5], null, [0, 50], null, ['eosinophils absolute', 'absolute eosinophils', 'eosinophils']],
    baso: ['Basophils (absolute)', '10³/µL', [0, 0.2], null, [0, 10], null, ['basophils absolute', 'absolute basophils', 'basophils']],
    mpv: ['MPV (platelet size)', 'fL', [7.5, 11.5], null, [3, 20], null, ['mpv', 'mean platelet volume']],
    retic: ['Reticulocytes', '%', [0.5, 2.5], null, [0, 40], null, ['reticulocytes', 'reticulocyte count', 'retic']],
    na: ['Sodium', 'mmol/L', [135, 145], null, [90, 200], [125, 155], ['sodium']],
    k: ['Potassium', 'mmol/L', [3.5, 5.1], null, [1, 10], [3.0, 6.0], ['potassium']],
    cl: ['Chloride', 'mmol/L', [98, 107], null, [60, 140], null, ['chloride']],
    co2: ['Bicarbonate (CO₂)', 'mmol/L', [22, 29], null, [5, 50], null, ['co2', 'carbon dioxide', 'bicarbonate', 'total co2']],
    bun: ['Urea nitrogen (BUN)', 'mg/dL', [7, 20], null, [1, 200], null, ['bun', 'blood urea nitrogen', 'urea nitrogen']],
    creat: ['Creatinine', 'mg/dL', { M: [0.74, 1.35], F: [0.59, 1.04] }, null, [0.1, 20], [null, 4], ['creatinine', 'creatinine serum']],
    ca: ['Calcium', 'mg/dL', [8.6, 10.3], null, [3, 20], [7, 12], ['calcium', 'calcium serum']],
    alb: ['Albumin', 'g/dL', [3.5, 5.0], null, [1, 8], null, ['albumin', 'albumin serum']],
    tp: ['Total protein', 'g/dL', [6.0, 8.3], null, [2, 15], null, ['total protein', 'protein total']],
    glob: ['Globulin', 'g/dL', [1.9, 3.7], null, [0.5, 10], null, ['globulin', 'globulin total']],
    agr: ['Albumin/globulin ratio', 'ratio', [1.0, 2.5], null, [0.1, 10], null, ['albumin globulin ratio', 'a/g ratio', 'ag ratio']],
    bcr: ['BUN/creatinine ratio', 'ratio', [6, 22], null, [1, 100], null, ['bun creatinine ratio', 'bun/creatinine ratio']],
    phos: ['Phosphorus', 'mg/dL', [2.5, 4.5], null, [0.3, 20], null, ['phosphorus', 'phosphate', 'phosphorus inorganic']],
    mgs: ['Magnesium (serum)', 'mg/dL', [1.6, 2.4], null, [0.3, 10], [1.0, null], ['magnesium serum', 'serum magnesium']],
    ast: ['AST', 'U/L', [10, 40], null, [1, 10000], [null, 200], ['ast', 'sgot', 'aspartate aminotransferase']],
    alp: ['Alkaline phosphatase', 'U/L', [44, 147], null, [5, 3000], null, ['alp', 'alkaline phosphatase', 'alk phos']],
    tbil: ['Total bilirubin', 'mg/dL', [0.1, 1.2], null, [0, 40], [null, 5], ['total bilirubin', 'bilirubin total', 'bilirubin']],
    ggt: ['GGT', 'U/L', { M: [8, 61], F: [5, 36] }, null, [1, 3000], null, ['ggt', 'gamma gt', 'gamma glutamyl transferase']],
    dbil: ['Direct bilirubin', 'mg/dL', [0, 0.3], null, [0, 30], null, ['direct bilirubin', 'bilirubin direct', 'conjugated bilirubin']],
    ldh: ['LDH', 'U/L', [140, 280], null, [10, 10000], null, ['ldh', 'lactate dehydrogenase', 'ld']],
    tc: ['Total cholesterol', 'mg/dL', [null, 200], [null, 180], [40, 1000], null, ['total cholesterol', 'cholesterol total', 'cholesterol']],
    nonhdl: ['Non-HDL cholesterol', 'mg/dL', [null, 130], [null, 100], [10, 1000], null, ['non hdl cholesterol', 'non-hdl', 'nonhdl']],
    ldlp: ['LDL particle number', 'nmol/L', [null, 1300], [null, 1000], [100, 5000], null, ['ldl particle number', 'ldl-p', 'ldl particles']],
    apoa1: ['ApoA1', 'mg/dL', { M: [94, 176], F: [101, 198] }, null, [10, 500], null, ['apolipoprotein a1', 'apolipoprotein a-1', 'apolipoprotein a-i', 'apo a1', 'apoa1']],
    vldl: ['VLDL cholesterol', 'mg/dL', [5, 40], null, [0, 1000], null, ['vldl', 'vldl cholesterol', 'vldl cholesterol cal']],
    ntpro: ['NT-proBNP', 'pg/mL', (c) => [null, c.age < 75 ? 125 : 450], null, [0, 100000], null, ['nt-probnp', 'nt probnp', 'ntprobnp', 'n-terminal pro b-type natriuretic peptide']],
    tmao: ['TMAO', 'µmol/L', [null, 6.2], null, [0, 200], null, ['tmao', 'trimethylamine n-oxide', 'trimethylamine oxide']],
    cpep: ['C-peptide', 'ng/mL', [0.8, 3.1], null, [0, 30], null, ['c-peptide', 'c peptide']],
    fruct: ['Fructosamine', 'µmol/L', [200, 285], null, [50, 2000], null, ['fructosamine']],
    uric: ['Uric acid', 'mg/dL', { M: [3.4, 7.0], F: [2.4, 6.0] }, [null, 6], [0.5, 25], null, ['uric acid', 'urate']],
    esr: ['ESR (sed rate)', 'mm/h', { M: [0, 15], F: [0, 20] }, null, [0, 150], null, ['esr', 'sed rate', 'sedimentation rate', 'erythrocyte sedimentation rate']],
    fib: ['Fibrinogen', 'mg/dL', [200, 400], null, [30, 1500], null, ['fibrinogen']],
    iron: ['Iron', 'µg/dL', [60, 170], null, [5, 600], null, ['iron', 'serum iron', 'iron total']],
    tibc: ['TIBC', 'µg/dL', [250, 450], null, [50, 900], null, ['tibc', 'total iron binding capacity', 'iron binding capacity']],
    tsat: ['Transferrin saturation', '%', [20, 50], null, [1, 100], null, ['transferrin saturation', 'iron saturation', 'tsat', 'transferrin sat']],
    transf: ['Transferrin', 'mg/dL', [200, 360], null, [20, 1000], null, ['transferrin']],
    folate: ['Folate', 'ng/mL', [3, null], null, [0.5, 60], null, ['folate', 'folic acid', 'serum folate']],
    zinc: ['Zinc', 'µg/dL', [60, 120], null, [10, 400], null, ['zinc']],
    cu: ['Copper', 'µg/dL', [70, 155], null, [5, 1000], null, ['copper', 'copper serum']],
    se: ['Selenium', 'µg/L', [70, 150], null, [5, 2000], null, ['selenium']],
    vita: ['Vitamin A (retinol)', 'µg/dL', [38, 98], null, [1, 500], null, ['vitamin a', 'retinol']],
    vite: ['Vitamin E (alpha-tocopherol)', 'mg/L', [5.7, 19.9], null, [0.1, 100], null, ['vitamin e', 'alpha tocopherol', 'tocopherol alpha']],
    b6: ['Vitamin B6 (PLP)', 'ng/mL', [2.1, 21.7], null, [0, 1000], null, ['vitamin b6', 'pyridoxal 5 phosphate', 'pyridoxal phosphate', 'plp']],
    mma: ['Methylmalonic acid', 'nmol/L', [null, 378], null, [0, 100000], null, ['methylmalonic acid', 'mma']],
    o6o3: ['Omega-6 to omega-3 ratio', 'ratio', null, null, [0, 100], null, ['omega 6 omega 3 ratio', 'omega-6:omega-3 ratio', 'omega 6 to omega 3 ratio']],
    pb: ['Lead (blood)', 'µg/dL', [null, 3.5], null, [0, 500], [null, 45], ['lead', 'lead blood', 'blood lead']],
    hg: ['Mercury (blood)', 'µg/L', [null, 10], null, [0, 1000], null, ['mercury', 'mercury blood', 'blood mercury']],
    cysc: ['Cystatin C', 'mg/L', [0.6, 1.0], null, [0.2, 10], null, ['cystatin c', 'cystatin']],
    acr: ['Urine albumin/creatinine ratio', 'mg/g', [null, 30], null, [0, 10000], null, ['albumin creatinine ratio', 'urine albumin creatinine ratio', 'uacr', 'acr']],
    e2: ['Estradiol', 'pg/mL', PH({ M: [10, 40], fol: [19, 144], mid: [64, 357], lut: [56, 214], post: [null, 32] }), null, [1, 5000], null, ['estradiol', 'oestradiol', 'e2']],
    prog: ['Progesterone', 'ng/mL', PH({ M: [null, 1], fol: [null, 1], mid: [null, 3], lut: [5, 20], post: [null, 0.5] }), null, [0, 500], null, ['progesterone']],
    lh: ['LH', 'mIU/mL', PH({ M: [1.7, 8.6], fol: [2.4, 12.6], mid: [14, 96], lut: [1.0, 11.4], post: [7.7, 58.5] }), null, [0, 300], null, ['lh', 'luteinizing hormone', 'luteinising hormone']],
    fsh: ['FSH', 'mIU/mL', PH({ M: [1.5, 12.4], fol: [3.5, 12.5], mid: [4.7, 21.5], lut: [1.7, 7.7], post: [25.8, 134.8] }), null, [0, 300], null, ['fsh', 'follicle stimulating hormone']],
    shbg: ['SHBG', 'nmol/L', { M: [10, 57], F: [18, 144] }, null, [1, 500], null, ['shbg', 'sex hormone binding globulin']],
    prl: ['Prolactin', 'ng/mL', { M: [4, 15], F: [4.8, 23.3] }, null, [0.5, 5000], null, ['prolactin']],
    dheas: ['DHEA-S', 'µg/dL', { M: [80, 560], F: [35, 430] }, null, [5, 2000], null, ['dhea-s', 'dhea sulfate', 'dheas', 'dehydroepiandrosterone sulfate']],
    igf1: ['IGF-1', 'ng/mL', null, null, [10, 2000], null, ['igf-1', 'igf 1', 'insulin-like growth factor']],
    amh: ['AMH', 'ng/mL', null, null, [0, 50], null, ['amh', 'anti-mullerian hormone', 'anti mullerian hormone']],
    psa: ['PSA', 'ng/mL', (c) => (c.sex !== 'M' ? null : [null, c.age < 50 ? 2.5 : c.age < 60 ? 3.5 : c.age < 70 ? 4.5 : 6.5]), null, [0, 5000], null, ['psa', 'prostate specific antigen', 'psa total']],
    ft4: ['Free T4', 'ng/dL', [0.8, 1.8], null, [0.1, 10], null, ['free t4', 'ft4', 'free thyroxine', 't4 free']],
    tt3: ['Total T3', 'ng/dL', [71, 180], null, [10, 1000], null, ['total t3', 't3 total', 'triiodothyronine total', 't3']],
    rt3: ['Reverse T3', 'ng/dL', [9.2, 24.1], null, [1, 100], null, ['reverse t3', 'rt3']],
    tpo: ['TPO antibodies', 'IU/mL', [null, 35], null, [0, 10000], null, ['tpo antibodies', 'thyroid peroxidase antibodies', 'anti-tpo', 'tpo ab']],
    tgab: ['Thyroglobulin antibodies', 'IU/mL', null, null, [0, 10000], null, ['thyroglobulin antibodies', 'thyroglobulin antibody', 'tgab', 'anti-thyroglobulin', 'tg ab']]
  };
  const NOTE = { igf1: 'Age-specific: use your lab’s range.', amh: 'Age-specific: use your lab’s range. It reflects egg reserve, not fertility on its own.', psa: 'Ranges rise with age; a PSA test is a choice to make with your clinician.', e2: 'Depends on cycle phase.', prog: 'Depends on cycle phase.', lh: 'Depends on cycle phase.', fsh: 'Depends on cycle phase.',
    ntpro: 'Upper limit rises after 75.', tgab: 'Assays differ a lot: use your lab’s range.', o6o3: 'Lower is generally better; labs set their own targets.', pb: 'No level of lead is known to be safe; 3.5 is the CDC reference value.' };
  const PANELS = [
    ['cbc', 'Complete blood count', ['hgb', 'wbc', 'rbc', 'hct', 'mcv', 'mch', 'mchc', 'rdw', 'plt', 'mpv', 'neut', 'lymph', 'lymp', 'mono', 'eos', 'baso', 'retic']],
    ['cmp', 'Metabolic panel', ['glu', 'na', 'k', 'cl', 'co2', 'bun', 'creat', 'bcr', 'egfr', 'ca', 'phos', 'mgs', 'alb', 'glob', 'agr', 'tp']],
    ['lipid', 'Lipids', ['tc', 'ldl', 'hdl', 'tg', 'vldl', 'nonhdl', 'apob', 'apoa1', 'lpa', 'ldlp']],
    ['heart', 'Heart and vessels', ['ntpro', 'tmao', 'lpa', 'hcy']],
    ['sugar', 'Blood sugar and insulin', ['glu', 'a1c', 'ins', 'cpep', 'fruct', 'uric']],
    ['inflam', 'Inflammation', ['crp', 'hcy', 'esr', 'fib']],
    ['iron', 'Iron studies', ['ferr', 'iron', 'tibc', 'tsat', 'transf']],
    ['nutr', 'Vitamins and minerals', ['vitd', 'b12', 'mma', 'folate', 'b6', 'vita', 'vite', 'mg', 'zinc', 'cu', 'se', 'o3', 'o6o3']],
    ['liver', 'Liver', ['alt', 'ast', 'alp', 'ggt', 'tbil', 'dbil', 'alb']],
    ['kidney', 'Kidney', ['creat', 'egfr', 'bun', 'cysc', 'acr']],
    ['muscle', 'Muscle', ['ck', 'ldh']],
    ['metals', 'Metals', ['pb', 'hg']]
  ];
  const HPANELS = [['sex', 'Sex hormones', ['tt', 'ft', 'e2', 'prog', 'lh', 'fsh', 'shbg', 'prl', 'amh', 'psa']], ['thyroid', 'Thyroid', ['tsh', 'ft4', 'ft3', 'tt3', 'rt3', 'tpo', 'tgab']], ['adrenal', 'Adrenal and growth', ['cort', 'dheas', 'igf1']]];
  const PHASES = [['', 'Not sure'], ['fol', 'Follicular (days 1–13)'], ['mid', 'Mid-cycle (ovulation)'], ['lut', 'Luteal (after ovulation)'], ['post', 'After menopause'], ['hc', 'On hormonal contraception or HRT']];
  const forSex = (id, sex) => !((sex === 'M' && (id === 'amh' || id === 'prog')) || (sex === 'F' && id === 'psa'));

  /* ── state ── */
  function R(s) {
    if (!s.record) s.record = { labs: {}, hist: { conditions: [], procedures: [], meds: [], allergies: [], family: [], vaccines: [], reviewed: '' }, intr: {}, extr: {}, vitals: [] };
    const r = s.record; r.labs = r.labs || {}; r.hist = r.hist || {}; ['conditions', 'procedures', 'meds', 'allergies', 'family', 'vaccines'].forEach((k) => { r.hist[k] = r.hist[k] || []; }); r.intr = r.intr || {}; r.extr = r.extr || {}; r.vitals = r.vitals || [];
    return r;
  }
  const core = (s, id) => s.markers.find((m) => m.id === id);
  const ctxOf = (s, extra = {}) => ({ sex: (s.profile && s.profile.sex) || 'M', age: +(s.profile && s.profile.age) || 40, phase: '', ...extra });
  function rangeOf(id, c) { const d = X[id]; if (!d) return null; const r = d[2]; return !r ? null : typeof r === 'function' ? r(c) : Array.isArray(r) ? r : r[c.sex] || null; }
  const latest = (s, id) => { const h = R(s).labs[id] || []; return h.length ? h[h.length - 1] : null; };   // [d, v, ctx]
  function valueOf(s, id) { const m = core(s, id); if (m) return OS.hasValue(m) ? { v: Number(m.value), d: (m.history && m.history.length && m.history[m.history.length - 1][0]) || s.labsDate, core: true } : null; const L = latest(s, id); return L ? { v: L[1], d: L[0], c: L[2] || {} } : null; }
  function status(s, id) {
    const m = core(s, id);
    if (m) { const e = OS.markerEval(m); return { st: e.status, label: e.label }; }
    const L = latest(s, id); if (!L) return { st: 'muted', label: 'No result' };
    const d = X[id], v = L[1], c = ctxOf(s, L[2] || {}), r = rangeOf(id, c), dg = d[5], o = d[3];
    if (dg && ((dg[0] != null && v < dg[0]) || (dg[1] != null && v > dg[1]))) return { st: 'bad', label: 'Get care now' };
    if (!r) return { st: 'muted', label: c.sex === 'F' && typeof d[2] === 'function' && !c.phase ? 'Add cycle phase' : 'Lab range applies' };
    if (r[0] != null && v < r[0]) return { st: 'warn', label: 'Below range' };
    if (r[1] != null && v > r[1]) return { st: 'warn', label: 'Above range' };
    if (o && ((o[0] != null && v < o[0]) || (o[1] != null && v > o[1]))) return { st: 'good', label: 'In range' };
    return { st: 'good', label: o ? 'Optimal' : 'In range' };
  }
  const fmtR = (r) => (!r ? 'lab range' : r[0] == null ? `under ${r[1]}` : r[1] == null ? `over ${r[0]}` : `${r[0]}–${r[1]}`);
  const nameOf = (s, id) => (core(s, id) ? core(s, id).name : X[id][0]);
  const unitOf = (s, id) => (core(s, id) ? core(s, id).unit : X[id][1]);

  // a lab report row that the 24 scored markers didn't match: try the panel catalogue (labs-import in health.js)
  const norm = (x) => String(x).toLowerCase().replace(/[^a-z0-9]/g, '');
  function match(label, exactOnly) {
    const key = norm(label); if (!key) return null;
    const ids = Object.keys(X);
    const eq = ids.find((id) => norm(X[id][0]) === key || X[id][6].some((a) => norm(a) === key)); if (eq || exactOnly) return eq || null;
    let best = null, len = 0;
    ids.forEach((id) => X[id][6].forEach((a) => { const n = norm(a); if (n.length > 4 && key.includes(n) && n.length > len) { best = id; len = n.length; } }));
    return best;
  }
  // reports list white-cell types twice, as a percentage and as a count, often under the same name: a value too big
  // to be a count is the percentage (lymphocyte % feeds PhenoAge; the other percentages are set aside for checking)
  const PCT_CAP = { lymph: 12, neut: 40, mono: 5, eos: 5, baso: 2 };
  function importRow(s, label, v, d) {
    let id = match(label); if (!id) return null;
    if (PCT_CAP[id] != null && v > PCT_CAP[id] && v <= 100 && !/abs/i.test(label)) { if (id !== 'lymph') return { odd: `${X[id][0]} ${v} (looks like a percentage)` }; id = 'lymp'; }
    const p = X[id][4]; if (p && (v < p[0] || v > p[1])) return { odd: `${X[id][0]} ${v}` };
    put(s, id, v, d); return { hit: X[id][0] };
  }
  function put(s, id, v, d, c) {
    const m = core(s, id);
    if (m) { m.value = v; const h = m.history; const i = h.findIndex((x) => x[0] === d); if (i >= 0) h[i][1] = v; else h.push([d, v]); h.sort((a, b) => a[0].localeCompare(b[0])); if (!s.labsDate || d > s.labsDate) s.labsDate = d; return; }
    const L = (R(s).labs[id] = R(s).labs[id] || []), i = L.findIndex((x) => x[0] === d), row = c ? [d, v, c] : [d, v];
    if (i >= 0) L[i] = row; else L.push(row);
    L.sort((a, b) => a[0].localeCompare(b[0]));
  }

  /* ── derived values ── */
  function derived(s) {
    const g = (id) => { const x = valueOf(s, id); return x ? x.v : null; }, out = [];
    const glu = g('glu'), ins = g('ins'), tg = g('tg'), hdl = g('hdl'), tc = g('tc'), tt = g('tt'), shbg = g('shbg');
    if (glu != null && ins != null) { const h = (glu * ins) / 405; out.push(['HOMA-IR', h.toFixed(2), h < 1.5 ? 'good' : h <= 2.5 ? 'warn' : 'warn', 'Fasting glucose × insulin ÷ 405. Lower is better; above about 2.5 is often used as a sign of insulin resistance.']); }
    if (tg != null && hdl) { const r = tg / hdl; out.push(['Triglyceride/HDL ratio', r.toFixed(2), r < 2 ? 'good' : 'warn', 'A rough marker of insulin sensitivity; under 2 is favourable.']); }
    if (tc != null && hdl != null && !valueOf(s, 'nonhdl')) { const n = tc - hdl; out.push(['Non-HDL cholesterol', `${Math.round(n)} mg/dL`, n < 130 ? 'good' : 'warn', 'Total cholesterol minus HDL: all the cholesterol in particles that can lodge in arteries.']); }
    if (tt != null && shbg) { const fai = (tt * 0.0347 * 100) / shbg; out.push(['Free androgen index', fai.toFixed(1), 'muted', 'Total testosterone (nmol/L) × 100 ÷ SHBG. Reference values differ by sex; read it with your clinician.']); }
    return out;
  }

  /* ── red flags from panels and vitals (joins core red flags through OS.flagHooks) ── */
  function flags(s) {
    if (!s.record) return [];
    const out = [];
    Object.keys(X).forEach((id) => { const d = X[id], L = latest(s, id); if (!d[5] || !L) return; const v = L[1]; if ((d[5][0] != null && v < d[5][0]) || (d[5][1] != null && v > d[5][1])) out.push({ id, name: d[0], value: v, unit: d[1], why: `${d[0]} this far out of range can be dangerous and needs medical assessment today` }); });
    const V = (s.record.vitals || []).slice(-1)[0];
    if (V && V.d >= dayKey(new Date(Date.now() - 2 * 864e5))) {
      if (V.spo2 != null && V.spo2 >= 50 && V.spo2 < 90) out.push({ id: 'spo2', name: 'Oxygen saturation', value: V.spo2, unit: '%', why: 'Oxygen this low needs urgent assessment' });
      if (V.temp != null && V.temp >= 40 && V.temp <= 45) out.push({ id: 'temp', name: 'Temperature', value: V.temp, unit: '°C', why: 'A temperature this high needs urgent assessment' });
      if (V.rr != null && (V.rr > 30 || (V.rr > 0 && V.rr < 8))) out.push({ id: 'rr', name: 'Breathing rate', value: V.rr, unit: '/min', why: 'A breathing rate this far out of range needs urgent assessment' });
    }
    return out;
  }
  (OS.flagHooks = OS.flagHooks || []).push(flags);

  /* ── how complete the record is, and what each part unlocks ── */
  const INTR = [['ancestry', 'Ancestry'], ['blood', 'Blood type'], ['chrono', 'Chronotype'], ['apoe', 'APOE'], ['stage', 'Life stage'], ['birth', 'Born early or small']];
  const EXTR = [['work', 'Work'], ['shift', 'Night shifts'], ['sitH', 'Sitting hours'], ['steps', 'Steps'], ['bed', 'Bedtime'], ['wake', 'Wake time'], ['wkShift', 'Weekend shift'], ['diet', 'Diet pattern'], ['upf', 'Ultra-processed share'], ['alcohol', 'Alcohol'], ['tobacco', 'Tobacco'], ['caffeine', 'Caffeine'], ['stress', 'Stress'], ['social', 'Social connection'], ['sun', 'Daylight'], ['screen', 'Screen time'], ['air', 'Home air'], ['water', 'Drinking water'], ['exposure', 'Work exposures']];
  function completeness(s) {
    const r = R(s), labIds = PANELS.flatMap((p) => p[2]).filter((v, i, a) => a.indexOf(v) === i), hIds = HPANELS.flatMap((p) => p[2]).filter((id) => forSex(id, s.profile.sex));
    const have = (ids) => ids.filter((id) => valueOf(s, id)).length;
    const parts = [
      ['labs', 'Lab panels', have(labIds), labIds.length, 'Scores, red flags, Biochem pathways, Longevity, case assessment'],
      ['horm', 'Hormones', have(hIds), hIds.length, 'Hormone context for training, recovery, cycle and menopause'],
      ['hist', 'Medical history', r.hist.reviewed ? 1 : 0, 1, 'Medical ID, visit prep, cancer screening risk, safety gates in goal plans'],
      ['intr', 'Intrinsic', INTR.filter(([k]) => r.intr[k]).length, INTR.length, 'Personal ranges, sleep timing, genetics in plans'],
      ['extr', 'Extrinsic', EXTR.filter(([k]) => r.extr[k] != null && r.extr[k] !== '').length, EXTR.length, 'Goal plans, insights, the biggest modifiable risks'],
      ['vitals', 'Vitals', r.vitals.filter((v) => v.d >= dayKey(new Date(Date.now() - 90 * 864e5))).length ? 1 : 0, 1, 'Blood pressure red flags, heart and metabolic goals']
    ];
    const pct = Math.round((parts.reduce((a, p) => a + Math.min(1, p[2] / p[3]), 0) / parts.length) * 100);
    return { parts, pct };
  }

  /* ── keeping the rest of Myo in step with history ── */
  function syncHistory(s) {
    const h = R(s).hist;
    s.emergency = s.emergency || {}; s.emergency.id = s.emergency.id || {};
    s.emergency.id.conditions = h.conditions.filter((c) => c.status !== 'resolved').map((c) => c.name).join(', ');
    s.emergency.id.meds = h.meds.filter((m) => !m.stopped).map((m) => `${m.name}${m.dose ? ` ${m.dose}` : ''}`).join(', ');
    s.emergency.id.allergies = h.allergies.map((a) => `${a.what}${a.reaction ? ` (${a.reaction})` : ''}`).join(', ');
    if (OS.cancer && OS.cancer.ensure) {
      const r = OS.cancer.ensure(s).risk, F = h.family, first = (x) => ['mother', 'father', 'sister', 'brother', 'daughter', 'son'].includes(x.rel);
      if (F.some((f) => /breast|ovar/i.test(f.cond))) r.famBreast = true;
      const crc = F.filter((f) => /colorectal|colon|bowel|rectal/i.test(f.cond) && first(f) && +f.age).map((f) => +f.age);
      if (crc.length && !r.famCrc) r.famCrc = String(Math.min(...crc));
      if (F.some((f) => /prostate/i.test(f.cond) && (f.rel === 'father' || f.rel === 'brother'))) r.famProstate = true;
      if (h.conditions.some((c) => /crohn|colitis|inflammatory bowel/i.test(c.name))) r.ibd = true;
      if (h.conditions.some((c) => /cirrhosis|hepatitis b/i.test(c.name))) r.liver = true;
    }
  }

  /* ── view ── */
  const field = (id, label, input) => `<label class="field" for="${id}"><span>${label}</span>${input}</label>`;
  function overTab(s) {
    const C = completeness(s), D = derived(s), F = flags(s);
    return `${F.length ? `<div class="banner bad" role="alert"><strong>Get care first.</strong> ${F.map((f) => `${esc(f.name)} ${esc(f.value)} ${esc(f.unit)}`).join('; ')}. ${esc(F[0].why)}. <a href="#emergency">Emergency</a></div>` : ''}
      <section class="card"><div class="card-h"><h2>Your record is ${C.pct}% complete</h2><span class="muted small">The more Myo knows, the more personal every plan gets</span></div>
        <div class="rc-meter" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${C.pct}" aria-label="Record complete"><i style="width:${C.pct}%"></i></div>
        <ul class="rc-parts">${C.parts.map(([k, l, n, t, u]) => `<li><button class="rc-part" data-act="rc-tab" data-t="${k}"><span class="rc-part-h"><b>${l}</b>${pill(n >= t ? 'good' : n ? 'warn' : 'muted', t > 1 ? `${n} of ${t}` : n ? 'Done' : 'To do')}</span><span class="muted small">Unlocks: ${esc(u)}</span></button></li>`).join('')}</ul></section>
      <div class="grid g-2"><section class="card"><div class="card-h"><h2>Calculated from your labs</h2></div>
        ${D.length ? `<ul class="rc-derived">${D.map(([n, v, st, t]) => `<li><span class="rc-dv"><b>${esc(n)}</b>${pill(st, esc(v))}</span><span class="muted small">${esc(t)}</span></li>`).join('')}</ul>` : '<p class="small muted">Add glucose with insulin, or triglycerides with HDL, to see these.</p>'}</section>
      <section class="card"><div class="card-h"><h2>Bring in a whole report</h2></div><p class="small">Upload a PDF or paste the rows. The 24 scored markers go to Biology; every other result Myo recognises lands in the right panel here.</p>
        ${importForm()}</section></div>
      <p class="fine">Reference ranges are typical adult ranges and vary by lab; your report’s own range wins. A result outside a range is a reason to talk to a clinician, not a diagnosis.</p>`;
  }
  const importForm = () => `<form data-submit="labs-import" class="stack-sm"><label class="field" for="rc-lab-file"><span>Lab report (PDF, CSV or text)</span><input id="rc-lab-file" type="file" accept=".pdf,.csv,.txt,text/plain,application/pdf" data-change="labs-file"></label>
      <label class="field" for="labs-text"><span>Or paste rows, one per line: name, value</span><textarea id="labs-text" rows="4" placeholder="Sodium, 139&#10;Platelets, 245&#10;Estradiol, 88"></textarea></label>
      ${field('rc-lab-d', 'Date of the blood draw', `<input id="rc-lab-d" type="date" max="${dayKey()}" value="${dayKey()}">`)}<button class="btn">Import</button></form>`;
  function markerRows(s, ids, c) {
    return ids.filter((id) => forSex(id, s.profile.sex)).map((id) => {
      const v = valueOf(s, id), st = status(s, id), m = core(s, id), r = m ? m.normal : rangeOf(id, c), n = m ? (m.history || []).length : (R(s).labs[id] || []).length;
      return `<li class="rc-row st-${st.st}"><div class="rc-name"><b>${esc(nameOf(s, id))}</b><span class="muted small">${esc(unitOf(s, id))} · ${m ? `normal ${esc(fmtR(r))}` : esc(fmtR(r))}${NOTE[id] ? ` · ${esc(NOTE[id])}` : ''}</span></div>
        <div class="rc-val">${v ? `<b class="num">${esc(v.v)}</b><span class="muted small">${esc(fmtDate(v.d))}${n > 1 ? ` · ${n} results` : ''}</span>` : '<span class="muted small">—</span>'}${pill(st.st, esc(st.label))}</div>
        <label class="sr" for="rc-in-${id}">New ${esc(nameOf(s, id))}</label><input id="rc-in-${id}" class="rc-in" name="${id}" type="number" step="any" inputmode="decimal" placeholder="new value"></li>`;
    }).join('');
  }
  function labsTab(s) {
    const P = PANELS.find((p) => p[0] === RC.panel) || PANELS[0];
    return `<div class="seg sm rc-sub" role="tablist" aria-label="Lab panels">${PANELS.map(([k, l]) => `<button role="tab" aria-selected="${P[0] === k}" data-act="rc-panel" data-k="${k}">${l}</button>`).join('')}</div>
      <section class="card"><div class="card-h"><h2>${esc(P[1])}</h2><span class="muted small">Type any results you have, then save. Scored markers update Biology too.</span></div>
        <form data-submit="rc-save" class="rc-form"><ul class="rc-list">${markerRows(s, P[2], ctxOf(s))}</ul>
        <div class="row rc-foot">${field('rc-d', 'Date of the blood draw', `<input id="rc-d" name="d" type="date" max="${dayKey()}" value="${dayKey()}">`)}<button class="btn">Save results</button></div></form></section>`;
  }
  function hormTab(s) {
    const P = HPANELS.find((p) => p[0] === RC.hpanel) || HPANELS[0], f = s.profile.sex === 'F';
    const cyc = f && OS.cycle && s.cycle ? (() => { try { const M = OS.cycle.model(s.cycle); return M && M.phase; } catch { return null; } })() : null;
    return `<div class="banner" role="note"><strong>Context changes hormone results.</strong> Time of day, cycle phase, sleep, illness and medicines all move them. Myo shows where a result sits; it never suggests hormone treatment or doses. Talk to your clinician about any result outside the range.</div>
      <div class="seg sm rc-sub" role="tablist" aria-label="Hormone panels">${HPANELS.map(([k, l]) => `<button role="tab" aria-selected="${P[0] === k}" data-act="rc-hpanel" data-k="${k}">${l}</button>`).join('')}</div>
      <section class="card"><div class="card-h"><h2>${esc(P[1])}</h2>${cyc ? `<span class="muted small">Cycle health says you're in the ${esc(cyc)} phase today</span>` : ''}</div>
        <form data-submit="rc-save" data-h="1" class="rc-form"><ul class="rc-list">${markerRows(s, P[2], ctxOf(s, { phase: RC.phase }))}</ul>
        <div class="row rc-foot">${field('rc-d', 'Date of the blood draw', `<input id="rc-d" name="d" type="date" max="${dayKey()}" value="${dayKey()}">`)}
          ${field('rc-time', 'Time of the draw', `<select id="rc-time" name="time">${[['am', 'Before 10 am'], ['pm', 'Later in the day']].map(([v, l]) => `<option value="${v}" ${RC.time === v ? 'selected' : ''}>${l}</option>`).join('')}</select>`)}
          ${f ? field('rc-phase', 'Cycle phase at the draw', `<select id="rc-phase" name="phase" data-change="rc-phase">${PHASES.map(([v, l]) => `<option value="${v}" ${RC.phase === v ? 'selected' : ''}>${l}</option>`).join('')}</select>`) : ''}
          <button class="btn">Save results</button></div></form>
        <p class="fine">Testosterone and cortisol are best measured before 10 am. ${f ? 'On hormonal contraception or HRT, the usual phase ranges don’t apply: read results with your prescriber.' : ''}</p></section>`;
  }
  const COMMON = ['High blood pressure', 'Prediabetes', 'Type 2 diabetes', 'High cholesterol', 'Asthma', 'Sleep apnea', 'Underactive thyroid', 'Overactive thyroid', 'PCOS', 'Endometriosis', 'Depression', 'Anxiety', 'ADHD', 'Migraine', 'Fatty liver', 'IBS', "Crohn's disease", 'Ulcerative colitis', 'Coeliac disease', 'GERD (reflux)', 'Osteoarthritis', 'Osteoporosis', 'Eczema', 'Psoriasis', 'Kidney disease', 'Heart disease', 'Atrial fibrillation', 'Eating disorder'];
  const LISTS = {
    conditions: ['Conditions', [['name', 'Condition', 'text'], ['since', 'Since (year)', 'number'], ['status', 'Status', ['active', 'resolved']]], (x) => `${x.name}${x.since ? ` · since ${x.since}` : ''}${x.status === 'resolved' ? ' · resolved' : ''}`],
    procedures: ['Surgery and procedures', [['what', 'What', 'text'], ['year', 'Year', 'number']], (x) => `${x.what}${x.year ? ` · ${x.year}` : ''}`],
    meds: ['Medicines you take', [['name', 'Medicine', 'text'], ['dose', 'As on the label', 'text'], ['why', 'What for', 'text']], (x) => `${x.name}${x.dose ? ` · ${x.dose}` : ''}${x.why ? ` · for ${x.why}` : ''}${x.stopped ? ` · stopped ${fmtDate(x.stopped)}` : ''}`],
    allergies: ['Allergies', [['what', 'Allergic to', 'text'], ['reaction', 'Reaction', 'text']], (x) => `${x.what}${x.reaction ? ` · ${x.reaction}` : ''}`],
    family: ['Family history', [['rel', 'Relative', ['mother', 'father', 'sister', 'brother', 'daughter', 'son', 'grandparent', 'aunt or uncle']], ['cond', 'Condition', 'text'], ['age', 'Their age when found', 'number']], (x) => `${x.rel}: ${x.cond}${x.age ? ` at ${x.age}` : ''}`],
    vaccines: ['Vaccines', [['what', 'Vaccine', 'text'], ['d', 'Date', 'date']], (x) => `${x.what}${x.d ? ` · ${fmtDate(x.d)}` : ''}`]
  };
  function histTab(s) {
    const h = R(s).hist;
    const list = (k) => { const [title, fields, show] = LISTS[k], L = h[k]; return `<section class="card"><div class="card-h"><h2>${title}</h2><span class="muted small">${L.length || 'None'} listed</span></div>
      ${L.length ? `<ul class="rc-items">${L.map((x) => `<li><span>${esc(show(x))}</span><button class="lb-del" data-act="rc-del" data-k="${k}" data-id="${x.id}" aria-label="Remove">${icon('x', 12)}</button></li>`).join('')}</ul>` : ''}
      <form data-submit="rc-add" data-k="${k}" class="rc-add">${fields.map(([f, l, t]) => field(`rc-${k}-${f}`, l, Array.isArray(t) ? `<select id="rc-${k}-${f}" name="${f}">${t.map((o) => `<option value="${o}">${o[0].toUpperCase() + o.slice(1)}</option>`).join('')}</select>` : `<input id="rc-${k}-${f}" name="${f}" type="${t}" ${t === 'number' ? 'min="0" max="2100"' : 'maxlength="80"'} ${f === 'name' || f === 'what' || f === 'cond' ? 'required' : ''}>`)).join('')}<button class="btn ghost sm">Add</button></form>
      ${k === 'conditions' ? `<div class="chips rc-chips">${COMMON.filter((c) => !L.some((x) => x.name === c)).slice(0, 18).map((c) => `<button class="chip-btn" data-act="rc-quick" data-v="${esc(c)}">+ ${esc(c)}</button>`).join('')}</div>` : ''}
      ${k === 'meds' ? '<p class="fine">Write the dose as it is on the label. Myo keeps it for your medical ID and visit sheet; it never suggests starting, stopping or changing a medicine. Tick doses and track refills on <a href="#meds">Medicines</a>.</p>' : ''}</section>`; };
    const local = !!R(s).localOnly;
    return `<section class="card rc-priv"><label class="rc-switch" for="rc-local"><input id="rc-local" type="checkbox" data-change="rc-local" ${local ? 'checked' : ''}><span><b>Keep my medical history on this device only</b><span class="small muted block">${local ? 'Conditions, procedures, medicines, allergies, family history and vaccines, and the same details on your medical ID, never leave this device. They won’t appear on your other devices, and deleting this browser’s data deletes them.' : 'Off: when you’re signed in, your history syncs to your private account, which only you can read. Turn this on to keep it here instead.'}</span></span></label></section>
      <div class="row rc-rev"><p class="small">${h.reviewed ? `Reviewed ${esc(fmtDate(h.reviewed))}.` : 'Go through each list once, even if it’s empty, then mark it reviewed.'} Medicines, allergies and conditions keep your <a href="#emergency">medical ID</a> current; family history fills <a href="#cancer">cancer screening</a>.</p><button class="btn sm" data-act="rc-reviewed">${h.reviewed ? 'Reviewed again today' : 'Mark history reviewed'}</button></div>
      <div class="grid g-2">${Object.keys(LISTS).map(list).join('')}</div>`;
  }
  const sel = (k, base, opts, cur) => `<select id="rc-${base}-${k}" data-change="rc-set" data-k="${base}.${k}"><option value="">Choose…</option>${opts.map((o) => { const [v, l] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(v)}" ${String(cur) === String(v) ? 'selected' : ''}>${esc(l)}</option>`; }).join('')}</select>`;
  const num = (k, base, cur, min, max, step = 1) => `<input id="rc-${base}-${k}" type="number" inputmode="decimal" min="${min}" max="${max}" step="${step}" value="${cur ?? ''}" data-change="rc-set" data-k="${base}.${k}">`;
  function intrTab(s) {
    const I = R(s).intr, p = s.profile, snps = (s.athlete && s.athlete.dna && Object.keys(s.athlete.dna).length) || 0, dnaN = OS.dna ? ((G) => (G.mine ? G.n : 0))(OS.dna.genes(null)) : 0;
    return `<section class="card"><div class="card-h"><h2>What you were born with</h2><span class="muted small">Optional; changes ranges, risks and plans</span></div>
        <p class="small">Age ${esc(p.age)}, ${p.sex === 'F' ? 'female' : 'male'} reference ranges, ${esc(p.heightCm)} cm. <a href="#profile">Change on Profile</a>.</p>
        <div class="form-grid">
          ${field('rc-intr-ancestry', 'Ancestry (for risks that differ by ancestry)', sel('ancestry', 'intr', ['African or Caribbean', 'East Asian', 'South Asian', 'European', 'Hispanic or Latino', 'Middle Eastern or North African', 'Indigenous', 'Pacific Islander', 'Mixed', ['none', 'Prefer not to say']], I.ancestry))}
          ${field('rc-intr-blood', 'Blood type', sel('blood', 'intr', ['O+', 'O−', 'A+', 'A−', 'B+', 'B−', 'AB+', 'AB−'], I.blood))}
          ${field('rc-intr-chrono', 'Chronotype: when you feel best', sel('chrono', 'intr', [['lark', 'Morning (lark)'], ['mid', 'In between'], ['owl', 'Evening (owl)']], I.chrono))}
          ${field('rc-intr-apoe', 'APOE result, if you know it', sel('apoe', 'intr', ['e2/e2', 'e2/e3', 'e2/e4', 'e3/e3', 'e3/e4', 'e4/e4', ['unknown', 'Not tested']], I.apoe))}
          ${field('rc-intr-stage', 'Life stage', sel('stage', 'intr', p.sex === 'F' ? [['cycling', 'Regular periods'], ['peri', 'Perimenopause'], ['post', 'After menopause'], ['preg', 'Pregnant'], ['pp', 'Postpartum'], ['none', 'Not applicable']] : [['adult', 'Adult'], ['older', 'Over 65']], I.stage))}
          ${field('rc-intr-birth', 'Born early or small for dates', sel('birth', 'intr', [['no', 'No'], ['yes', 'Yes'], ['unknown', 'Don’t know']], I.birth))}
        </div>
        <p class="fine">${dnaN ? `${dnaN} variants from your DNA file are in the <a href="#dna">DNA plan</a>, on this device only.` : OS.dna ? 'Have a raw DNA file? The <a href="#dna">DNA plan</a> reads it on this device and checks it against your blood tests.' : ''}${snps ? ` ${snps} performance genes are in the <a href="#athlete">Athlete builder</a>.` : ''} APOE e4 raises the risk of heart disease and Alzheimer’s; it is not a diagnosis, and genetic counselling helps.</p></section>`;
  }
  function extrTab(s) {
    const E = R(s).extr, sj = E.bed && E.wake && E.wkShift != null ? +E.wkShift : null;
    const alc = +E.alcohol || 0, notes = [];
    if (alc > 14) notes.push(`${alc} drinks a week is above the low-risk limit most guidelines use; less is better for sleep, blood pressure and cancer risk.`);
    if (+E.sitH >= 9) notes.push(`${E.sitH} hours of sitting a day: break it up every 30–60 minutes.`);
    if (sj != null && sj >= 2) notes.push(`A ${sj}-hour weekend shift in sleep timing (social jet lag) is linked to poorer metabolic health.`);
    if (+E.shift > 0) notes.push('Night shifts change the best times to eat, train and sleep: goal plans adjust for it.');
    return `<section class="card"><div class="card-h"><h2>Your exposome</h2><span class="muted small">How you live and what you’re exposed to; saved as you go</span></div>
      <div class="rc-groups">
        <fieldset><legend>Work and movement</legend><div class="form-grid">${field('rc-extr-work', 'Work', sel('work', 'extr', [['desk', 'Mostly sitting'], ['stand', 'Mostly standing'], ['manual', 'Physical work'], ['mixed', 'Mixed'], ['none', 'Not working']], E.work))}${field('rc-extr-shift', 'Night shifts a week', num('shift', 'extr', E.shift, 0, 7))}${field('rc-extr-sitH', 'Hours sitting a day', num('sitH', 'extr', E.sitH, 0, 20))}${field('rc-extr-steps', 'Usual steps a day', num('steps', 'extr', E.steps, 0, 60000, 500))}</div></fieldset>
        <fieldset><legend>Sleep timing</legend><div class="form-grid">${field('rc-extr-bed', 'Usual bedtime', `<input id="rc-extr-bed" type="time" value="${esc(E.bed || '')}" data-change="rc-set" data-k="extr.bed">`)}${field('rc-extr-wake', 'Usual wake time', `<input id="rc-extr-wake" type="time" value="${esc(E.wake || '')}" data-change="rc-set" data-k="extr.wake">`)}${field('rc-extr-wkShift', 'Hours later on weekends', num('wkShift', 'extr', E.wkShift, 0, 8, 0.5))}</div></fieldset>
        <fieldset><legend>Food and drink</legend><div class="form-grid">${field('rc-extr-diet', 'Diet pattern', sel('diet', 'extr', ['Omnivore', 'Mediterranean', 'Pescatarian', 'Vegetarian', 'Vegan', 'Low-carb or keto', 'Other'], E.diet))}${field('rc-extr-upf', 'Share of ultra-processed food', sel('upf', 'extr', [['low', 'Under a quarter'], ['mid', 'About half'], ['high', 'Most of it']], E.upf))}${field('rc-extr-alcohol', 'Alcoholic drinks a week', num('alcohol', 'extr', E.alcohol, 0, 100))}${field('rc-extr-caffeine', 'Cups of coffee or tea a day', num('caffeine', 'extr', E.caffeine, 0, 20))}</div></fieldset>
        <fieldset><legend>Habits and mind</legend><div class="form-grid">${field('rc-extr-tobacco', 'Tobacco or vaping', sel('tobacco', 'extr', [['never', 'Never'], ['former', 'Quit'], ['current', 'Smoke'], ['vape', 'Vape'], ['both', 'Both']], E.tobacco))}${field('rc-extr-stress', 'Stress, most days (1–10)', num('stress', 'extr', E.stress, 1, 10))}${field('rc-extr-social', 'Feeling connected to people (1–10)', num('social', 'extr', E.social, 1, 10))}${field('rc-extr-screen', 'Screen hours outside work', num('screen', 'extr', E.screen, 0, 18, 0.5))}</div></fieldset>
        <fieldset><legend>Environment</legend><div class="form-grid">${field('rc-extr-sun', 'Daylight outdoors a day', sel('sun', 'extr', [['lt15', 'Under 15 minutes'], ['15-60', '15 to 60 minutes'], ['gt60', 'Over an hour']], E.sun))}${field('rc-extr-air', 'Home air', sel('air', 'extr', [['clean', 'No known issues'], ['gas', 'Gas stove, no extractor'], ['mold', 'Damp or mould'], ['smoke', 'Someone smokes indoors'], ['traffic', 'Busy road nearby']], E.air))}${field('rc-extr-water', 'Drinking water', sel('water', 'extr', [['mains', 'Mains tap'], ['filtered', 'Filtered tap'], ['well', 'Private well'], ['bottled', 'Bottled']], E.water))}${field('rc-extr-exposure', 'At work you’re exposed to', sel('exposure', 'extr', [['none', 'Nothing notable'], ['dust', 'Dust or fumes'], ['chem', 'Chemicals or solvents'], ['noise', 'Loud noise'], ['heat', 'Heat'], ['sun', 'Strong sun']], E.exposure))}</div></fieldset>
      </div>
      ${notes.length ? `<ul class="rc-notes">${notes.map((n) => `<li>${esc(n)}</li>`).join('')}</ul>` : ''}
      <p class="fine">Air quality and UV where you are come live from <a href="#env">Environment</a>. Smoking history for screening is on <a href="#cancer">Cancer screening</a>.</p></section>`;
  }
  function vitalsTab(s) {
    const V = R(s).vitals.slice().sort((a, b) => b.d.localeCompare(a.d)).slice(0, 12);
    const bp = (v) => (v.sbp && v.dbp ? (v.sbp >= 140 || v.dbp >= 90 ? ['warn', 'High'] : v.sbp >= 130 || v.dbp >= 80 ? ['warn', 'Raised'] : v.sbp >= 120 ? ['muted', 'Elevated'] : ['good', 'Normal']) : null);
    return `<div class="grid g-2"><section class="card"><div class="card-h"><h2>Add a reading</h2></div>
        <form data-submit="rc-vital" class="form-grid">
          ${field('rv-d', 'Date', `<input id="rv-d" name="d" type="date" max="${dayKey()}" value="${dayKey()}">`)}
          ${field('rv-sbp', 'Blood pressure, top (mmHg)', '<input id="rv-sbp" name="sbp" type="number" min="60" max="300">')}${field('rv-dbp', 'Blood pressure, bottom (mmHg)', '<input id="rv-dbp" name="dbp" type="number" min="30" max="200">')}
          ${field('rv-hr', 'Resting pulse (bpm)', '<input id="rv-hr" name="hr" type="number" min="20" max="250">')}${field('rv-temp', 'Temperature (°C)', '<input id="rv-temp" name="temp" type="number" step="0.1" min="30" max="45">')}
          ${field('rv-spo2', 'Oxygen saturation (%)', '<input id="rv-spo2" name="spo2" type="number" min="50" max="100">')}${field('rv-rr', 'Breaths a minute', '<input id="rv-rr" name="rr" type="number" min="4" max="60">')}
          ${field('rv-waist', 'Waist at the navel (cm)', '<input id="rv-waist" name="waist" type="number" step="0.5" min="40" max="250">')}${field('rv-w', 'Weight (kg)', '<input id="rv-w" name="w" type="number" step="0.1" min="25" max="350">')}
          <div class="form-end"><button class="btn">Save reading</button></div></form>
        <p class="fine">Blood pressure: sit for 5 minutes, back supported, arm at heart level; take two readings a minute apart and enter the second. Categories follow the AHA 2017 guideline.</p></section>
      <section class="card"><div class="card-h"><h2>Recent readings</h2><span class="muted small">${R(s).vitals.length} saved</span></div>
        ${V.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Date</th><th>BP</th><th>Pulse</th><th>Temp</th><th>SpO₂</th><th>Waist</th><th>Weight</th></tr></thead><tbody>${V.map((v) => { const b = bp(v); return `<tr><td>${esc(fmtDate(v.d))}</td><td>${v.sbp ? `${v.sbp}/${v.dbp || '–'} ${b ? pill(...b) : ''}` : '–'}</td><td>${v.hr ?? '–'}</td><td>${v.temp ?? '–'}</td><td>${v.spo2 ?? '–'}</td><td>${v.waist ?? '–'}</td><td>${v.w ?? '–'}</td></tr>`; }).join('')}</tbody></table></div>` : '<p class="small muted">No readings yet.</p>'}</section></div>`;
  }

  OS.register('record', {
    title: 'Health record', icon: 'record',
    render(s) {
      R(s);
      const body = { over: overTab, labs: labsTab, horm: hormTab, hist: histTab, intr: intrTab, extr: extrTab, vitals: vitalsTab }[RC.tab](s);
      return `${OS.ui.head('Labs · hormones · history · intrinsic · extrinsic · vitals', 'Health record', 'Every input Myo can use, in one place. Fill in what you have: each part makes your scores, plans and safety checks more personal.')}
        <div class="rc bc fl"><div class="seg kt-tabs" role="tablist" aria-label="Health record">${TABS.map(([k, l]) => `<button role="tab" aria-selected="${RC.tab === k}" data-act="rc-tab" data-t="${k}">${l}</button>`).join('')}</div>${body}</div>`;
    }
  });

  const save = (fn, o) => OS.update((s) => { fn(R(s), s); }, o);
  OS.act('rc-tab', (el) => { RC.tab = TABS.some(([k]) => k === el.dataset.t) ? el.dataset.t : 'over'; OS.render(); });
  OS.act('rc-panel', (el) => { RC.panel = el.dataset.k; OS.render(); });
  OS.act('rc-hpanel', (el) => { RC.hpanel = el.dataset.k; OS.render(); });
  OS.change('rc-phase', (el) => { RC.phase = el.value; OS.render(); });
  OS.act('rc-save', (f) => {
    const d = (f.elements.d && f.elements.d.value) || dayKey(), hormone = !!f.dataset.h, ctx = hormone ? { tm: f.elements.time ? f.elements.time.value : 'am', ...(f.elements.phase && f.elements.phase.value ? { phase: f.elements.phase.value } : {}) } : null;
    if (hormone && f.elements.time) RC.time = f.elements.time.value;
    const vals = [...f.querySelectorAll('.rc-in')].filter((i) => i.value !== '').map((i) => [i.name, parseFloat(i.value)]).filter(([, v]) => Number.isFinite(v));
    if (!vals.length) { OS.toast('Type at least one result first'); return; }
    const bad = vals.filter(([id, v]) => (core(OS.state, id) ? !OS.plausible(id, v) : (X[id][4] && (v < X[id][4][0] || v > X[id][4][1]))));
    if (bad.length) { OS.toast(`Check ${bad.map(([id]) => nameOf(OS.state, id)).join(', ')}: that value isn’t possible.`); return; }
    OS.update((s) => { vals.forEach(([id, v]) => put(s, id, v, d, ctx && !core(s, id) ? ctx : null)); s.sample = false; });
    OS.logEvent('labs', `${vals.length} result${vals.length > 1 ? 's' : ''} added`, vals.map(([id, v]) => `${nameOf(OS.state, id)} ${v}`).join(', ').slice(0, 300), { route: 'record' });
    const fl = flags(OS.state); OS.toast(fl.length ? `Saved. ${fl[0].name} needs medical attention today.` : `Saved ${vals.length} result${vals.length > 1 ? 's' : ''}`);
  });
  OS.act('rc-add', (f) => {
    const k = f.dataset.k; if (!LISTS[k]) return;
    const item = { id: uid() }; LISTS[k][1].forEach(([n]) => { const v = f.elements[n].value.trim(); if (v) item[n] = v; });
    if (!item.name && !item.what && !item.cond) return;
    save((r, s) => { r.hist[k].push(item); r.hist.reviewed = dayKey(); syncHistory(s); });
  });
  OS.act('rc-quick', (el) => save((r, s) => { r.hist.conditions.push({ id: uid(), name: el.dataset.v, status: 'active' }); r.hist.reviewed = dayKey(); syncHistory(s); }));
  OS.act('rc-del', (el) => save((r, s) => { r.hist[el.dataset.k] = r.hist[el.dataset.k].filter((x) => x.id !== el.dataset.id); syncHistory(s); }));
  OS.act('rc-reviewed', () => { save((r, s) => { r.hist.reviewed = dayKey(); syncHistory(s); }); OS.toast('History marked reviewed. Medical ID updated.'); });
  OS.change('rc-set', (el) => {
    const [base, key] = el.dataset.k.split('.'); if (!['intr', 'extr'].includes(base)) return;
    const v = el.type === 'number' ? (el.value === '' ? null : Math.max(+el.min || 0, Math.min(+el.max || 1e9, +el.value))) : el.value;
    save((r) => { if (v === null || v === '') delete r[base][key]; else r[base][key] = v; });
  });
  // one dated set of vitals, copied to where other pages read them (also used by the Full body check)
  function addVital(s, v) {
    // today's resting pulse moves readiness at once; the baseline is your own average of the 30 days before it
    if (v.hr && OS.typedVital(s, 'rhr', v.hr, v.d)) {
      const from = dayKey(OS.addDays(new Date(v.d + 'T12:00:00'), -30)), prior = R(s).vitals.filter((x) => x.hr && x.d < v.d && x.d >= from).map((x) => +x.hr);
      if (prior.length) s.vitals.rhrBase = Math.round(prior.reduce((a, b) => a + b, 0) / prior.length);
      else if (s.vitals.rhrBase == null) s.vitals.rhrBase = +v.hr;
    }
    R(s).vitals.push(v);
    if (v.sbp && v.dbp) { s.enhance = s.enhance || { using: {}, tested: false, labs: {} }; s.enhance.labs = s.enhance.labs || {}; s.enhance.labs.sbp = v.sbp; s.enhance.labs.dbp = v.dbp; }
    if (v.waist && OS.longevity && OS.longevity.ensure) OS.longevity.ensure(s).waist = v.waist;
    if (v.w) s.profile.weightKg = v.w;
  }
  OS.act('rc-vital', (f) => {
    const E = f.elements, n = (k) => (E[k].value === '' ? null : +E[k].value), v = { d: E.d.value || dayKey(), sbp: n('sbp'), dbp: n('dbp'), hr: n('hr'), temp: n('temp'), spo2: n('spo2'), rr: n('rr'), waist: n('waist'), w: n('w') };
    if (Object.entries(v).every(([k, x]) => k === 'd' || x == null)) { OS.toast('Type at least one reading'); return; }
    save((r, s) => addVital(s, v));
    OS.logEvent('body', 'Vitals', [v.sbp && `BP ${v.sbp}/${v.dbp || '–'}`, v.hr && `pulse ${v.hr}`, v.spo2 && `SpO₂ ${v.spo2}%`, v.temp && `${v.temp} °C`].filter(Boolean).join(' · ') || 'Measurements', { route: 'record' });
    const fl = flags(OS.state); OS.toast(fl.length ? `${fl[0].name} needs urgent assessment.` : 'Reading saved');
  });

  /* ── device-only medical history: every copy that leaves the device (Supabase sync, the Claude account) is stripped,
     and a copy that arrives keeps this device's own history ── */
  const EMPTY_HIST = () => ({ conditions: [], procedures: [], meds: [], allergies: [], family: [], vaccines: [], reviewed: '' });
  const ID_KEYS = ['conditions', 'meds', 'allergies'];
  // the same for basic details and lab results when the member keeps them on this device (js/setup.js, s.consent)
  const NEUTRAL = (p) => ({ name: '', initials: '', age: 35, sex: 'M', weightKg: 75, heightCm: 175, goal: (p && p.goal) || 'recomp', activity: (p && p.activity) || 1.55, unset: true });
  const devOnly = (s, k) => !!(s && s.consent && s.consent[k] === 'device');
  OS.privacy = {
    strip(state) {
      if (!state) return state;
      const hist = !!(state.record && state.record.localOnly), basics = devOnly(state, 'basics'), labs = devOnly(state, 'labs');
      if (!hist && !basics && !labs) return state;
      let out = { ...state };
      if (hist) {
        out.record = { ...state.record, hist: EMPTY_HIST(), localOnly: true };
        if (state.emergency && state.emergency.id) { out.emergency = { ...state.emergency, id: { ...state.emergency.id } }; ID_KEYS.forEach((k) => { delete out.emergency.id[k]; }); }
      }
      if (basics) out.profile = NEUTRAL(state.profile);
      if (labs) {
        out.markers = (state.markers || []).map((m) => ({ ...m, value: null, history: [] }));
        out.labsDate = null;
        if (out.record) out.record = { ...out.record, labs: {} };
      }
      return out;
    },
    merge(remote, local) {
      if (!remote || !local) return remote;
      const hist = !!(local.record && local.record.localOnly), basics = devOnly(local, 'basics'), labs = devOnly(local, 'labs');
      if (!hist && !basics && !labs) return remote;
      let out = { ...remote };
      if (hist) {
        out.record = { ...(remote.record || {}), hist: local.record.hist, localOnly: true };
        if (local.emergency && local.emergency.id) { out.emergency = { ...(remote.emergency || {}), id: { ...((remote.emergency && remote.emergency.id) || {}) } }; ID_KEYS.forEach((k) => { if (local.emergency.id[k] != null) out.emergency.id[k] = local.emergency.id[k]; }); }
      }
      if (basics && local.profile) out.profile = local.profile;
      if (labs) {
        const mine = new Map((local.markers || []).map((m) => [m.id, m]));
        out.markers = (remote.markers || local.markers || []).map((m) => (mine.has(m.id) ? { ...m, value: mine.get(m.id).value, history: mine.get(m.id).history } : m));
        out.labsDate = local.labsDate;
        out.record = { ...(out.record || {}), labs: (local.record && local.record.labs) || {} };
      }
      out.consent = { ...(remote.consent || {}), ...(basics ? { basics: 'device' } : {}), ...(labs ? { labs: 'device' } : {}) };
      return out;
    }
  };
  OS.change('rc-local', (el) => { save((r) => { r.localOnly = el.checked; }); OS.toast(el.checked ? 'Your medical history now stays on this device' : 'Your medical history will sync to your account when you’re signed in'); });

  // every dated result for one marker, oldest first: [day, value]
  const historyOf = (s, id) => { const m = core(s, id); return (m ? (m.history || []).filter((h) => OS.plausible(id, h[1])) : (R(s).labs[id] || [])).map((h) => [h[0], Number(h[1])]).sort((a, b) => a[0].localeCompare(b[0])); };
  OS.record = { X, PANELS, HPANELS, NOTE, match, importRow, put, addVital, valueOf, status, rangeOf, completeness, derived, flags, R, syncHistory, ctxOf, forSex, historyOf, nameOf, unitOf,
    openTab(t) { if (TABS.some(([k]) => k === t)) RC.tab = t; },
    hubStatus(s) { const c = completeness(s); return [`Record ${c.pct}% complete`, c.pct >= 60 ? 'good' : c.pct ? 'warn' : 'muted']; } };
})();
