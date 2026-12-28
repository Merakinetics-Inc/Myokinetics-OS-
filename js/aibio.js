/* ═══ MYO — AI IN BIOLOGY: how AI models molecules and cells, explained ═══
   Seven short sections, built from two public sources (cited in the page):
   · Isomorphic Labs, isomorphiclabs.com: AI drug design after AlphaFold, the Isomorphic Labs Drug Design Engine
   · Google, "CellGemma: Predicting cell responses to help accelerate cancer research" (1 December 2026), an open
     model that predicts how human cells respond to drugs, immune signals and gene edits
   1 Why AI for biology · 2 Proteins and their shapes (offline drawing) · 3 Designing a medicine (step-through pipeline)
   4 Cells as sentences (interactive illustration with invented numbers, clearly labelled) · 5 From prediction to the lab
   6 What it means for you (how to read headlines) · 7 In Myo, sources and a three-question check
   Section 3 also lists the open models anyone can download for protein design and structure prediction, with what each
   one does, and one worked example of the whole chain (a designed blocker for the common-cold virus's protease) that
   shows why a design is a long way from a medicine: a drug against that exact target, ruprintrivir, helped in
   deliberate-infection trials but not enough in natural colds, and was dropped (Hayden 2003, Patick 2006).
   Myo is not affiliated with Isomorphic Labs, Google or Google DeepMind, and uses no logos of theirs. Nothing here
   connects to their models: CellGemma's open weights need a GPU and single-cell gene data that Myo does not collect.
   Progress stays in this browser. Education, not medical advice. */
(function () {
  'use strict';
  const { esc, icon, pill, clamp } = OS;
  const KEY = 'myo-aibio';
  const AI = { sec: 0, step: 0, iv: 'drug', quiz: null };
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
  const store = (fn) => { const p = load(); fn(p); try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* private mode */ } };

  const SRC = {
    iso: ['Isomorphic Labs, home page', 'https://www.isomorphiclabs.com/', 'Read 23 December 2026'],
    msd: ['Isomorphic Labs, research collaboration with MSD', 'https://www.isomorphiclabs.com/articles/isomorphic-labs-enters-into-a-research-collaboration-with-msd', 'Read 23 December 2026'],
    vbi: ['Isomorphic Labs, Virtual Biology Initiative', 'https://www.isomorphiclabs.com/articles/isomorphic-labs-joins-the-virtual-biology-initiative', 'Read 23 December 2026'],
    cg: ['Google, "CellGemma: Predicting cell responses to help accelerate cancer research" (S. Azizi and J. Barral, Google DeepMind)', 'https://blog.google/innovation-and-ai/models-and-research/google-deepmind/cellgemma/', 'Published 1 December 2026'],
    pre: ['CellGemma preprint: "Predicting Transcriptional Responses to Diverse Perturbations with CellGemma"', 'https://storage.googleapis.com/deepmind-media/gemma/cellgemma-report.pdf', 'PDF'],
    card: ['CellGemma model card and benchmarks', 'https://gemma.ai/models/cellgemma/model-card/', ''],
    eg: ['Google, “Introducing EmbeddingGemma for Biomedicine” (P. Palleti and S. Zhang, Google DeepMind)', 'https://blog.google/innovation-and-ai/technology/health/embeddinggemma-biomed/', 'Published 17 December 2026'],
    bp: ['BiomedParse, Microsoft (code, terms and links)', 'https://github.com/microsoft/BiomedParse', 'Read 28 December 2026'],
    bpn: ['A foundation model for joint segmentation, detection and recognition of biomedical objects across nine modalities. Nature Methods', 'https://doi.org/10.1038/s41592-024-02499-w', 'Published 18 November 2024'],
    egc: ['EmbeddingGemma for Biomedicine model card', 'https://developers.google.com/health-ai-developer-foundations/embeddinggemma-biomed/model-card', 'Read 26 December 2026'],
    hf: ['CellGemma weights on Hugging Face (google/cellgemma-e4b)', 'https://huggingface.co/google/cellgemma-e4b', 'Apache 2.0']
  };
  const ext = (k, label, cls = 'btn ghost sm') => `<a class="${cls}" href="${SRC[k][1]}" target="_blank" rel="noopener">${esc(label)} <span aria-hidden="true">↗</span><span class="sr"> (opens a new tab)</span></a>`;
  const cite = (k) => `<sup class="ai-cite"><a href="${SRC[k][1]}" target="_blank" rel="noopener" title="${esc(SRC[k][0])}">${['iso', 'msd', 'vbi'].includes(k) ? 'Isomorphic Labs' : ['bp', 'bpn'].includes(k) ? 'Microsoft' : 'Google'}<span class="sr"> (source, opens a new tab)</span></a></sup>`;

  const SECTIONS = [['why', 'Why AI for biology'], ['proteins', 'Proteins and their shapes'], ['design', 'Designing a medicine'], ['cells', 'Cells as sentences'], ['lab', 'From prediction to the lab'], ['you', 'What it means for you'], ['myo', 'In Myo, sources and a check']];

  // links into Myo: [label, kind, target]
  const learn = (u, t) => [`Learn: ${t}`, 'learn', u];
  const page = (r) => [null, 'page', r];
  const atlas = (k, t) => [`Body atlas: ${t}`, 'atlas', k];
  const myoLink = ([label, kind, t]) => kind === 'page'
    ? (OS.views[t] ? `<a class="chip-btn" href="#${t}">${esc(OS.views[t].title)}</a>` : '')
    : `<button type="button" class="chip-btn" data-act="ai-${kind}" data-k="${t}">${esc(label)}</button>`;
  const inMyo = (xs) => `<p class="small ai-in">In Myo: ${xs.map(myoLink).filter(Boolean).join(' ')}</p>`;

  /* the ruprintrivir trials, cited in section 3: [label, PubMed id] */
  const COLD = [['Hayden 2003', 14638501], ['Patick 2006', 16675037]];
  const pm = (i) => `<a href="https://pubmed.ncbi.nlm.nih.gov/${COLD[i][1]}/" target="_blank" rel="noopener noreferrer">${esc(COLD[i][0])}</a>`;

  /* open models for protein design and structure prediction: [name, who made it, what it does, code] */
  const OPEN = [
    ['RFdiffusion3', 'Baker Lab, Institute for Protein Design', 'Grows a new protein shape out of noise until it clamps onto the spots you point at.', 'https://github.com/RosettaCommons/foundry'],
    ['ProteinMPNN', 'Baker Lab', 'Reads a shape and works out which amino acids fold into it.', 'https://github.com/dauparas/ProteinMPNN'],
    ['AlphaFold3', 'Google DeepMind', 'Predicts whether a sequence folds into the shape you wanted and binds the target. Free for non-commercial research.', 'https://github.com/google-deepmind/alphafold3'],
    ['Chai-1', 'Chai Discovery', 'A second opinion: open structure and interaction prediction, used to cross-check designs.', 'https://github.com/chaidiscovery/chai-lab'],
    ['RoseTTAFold All-Atom', 'Baker Lab', 'Models the protein with small molecules and ions in place, so the pocket is modelled as it really is.', 'https://github.com/baker-laboratory/RoseTTAFold-All-Atom'],
    ['Boltz', 'MIT', 'Ranks surviving designs by how tightly they should hold on.', 'https://github.com/jwohlwend/boltz']
  ];

  /* the drug design pipeline: [title, what happens, where AI helps] */
  const PIPE = [
    ['Pick a target', 'Find a molecule in the body, usually a protein, whose activity drives a disease.', 'Models that read biology at scale help suggest which targets matter.'],
    ['Know its shape', 'A protein\'s 3D shape decides what can bind to it. Lab methods to measure shapes can take months or years.', 'AlphaFold showed AI can predict the 3D structure of proteins and how they interact.'],
    ['Design candidates', 'Chemists look for a molecule that fits the target. The number of possible drug-like molecules is far too large to test one by one.', 'Generative models propose new molecules and learn how to search that huge chemical space.'],
    ['Predict how they behave', 'A good candidate must act on its target, leave similar molecules in the body alone, and be safe.', 'Predictive models estimate binding, selectivity and other properties before anything is made.'],
    ['Make and test them', 'The best candidates are made and tested on cells and in animal studies.', 'Lab results go back into the models so the next round of designs is better.'],
    ['Clinical trials', 'People take part in trials in three phases to show safety and benefit. Most candidates do not make it, and this takes years.', 'AI can help choose candidates and design studies, but trials still decide.']
  ];

  /* the cell-sentence illustration. Gene names are real; every change is invented to show the idea. */
  const GENES = ['ACTB', 'GAPDH', 'EEF1A1', 'VIM', 'B2M', 'HLA-A', 'MKI67', 'TOP2A', 'CDK1', 'GPNMB', 'IFIT1', 'BCL2'];
  const IV = {
    drug: { n: 'A small-molecule drug', d: 'A chemical medicine. The model reads its molecular structure.', up: ['GPNMB', 'HLA-A'], down: ['MKI67', 'TOP2A'] },
    cyto: { n: 'An immune signal (cytokine)', d: 'A protein immune cells use to talk to each other. The model reads the local protein network around its target.', up: ['IFIT1', 'HLA-A', 'B2M'], down: ['MKI67'] },
    crispr: { n: 'A CRISPR gene edit', d: 'Switching one gene off. The model reads the protein network around that gene.', up: ['BCL2'], down: ['CDK1', 'MKI67', 'TOP2A'] },
    real: { n: 'A treatment seen in patient tumour data', d: 'Real-world treatments recorded in patient tumour datasets.', up: ['BCL2', 'VIM'], down: ['HLA-A'] }
  };
  function sentence(iv) {
    const I = IV[iv], rank = GENES.map((g, i) => ({ g, v: 100 - i * 7 + (I.up.includes(g) ? 38 : 0) - (I.down.includes(g) ? 38 : 0) })).sort((a, b) => b.v - a.v);
    return rank;
  }

  /* ── offline drawing: from a chain to a folded protein with a pocket and a small molecule ── */
  function foldSVG() {
    const beads = Array.from({ length: 14 }, (_, i) => `<circle class="ai-bead" cx="${18 + i * 14}" cy="${60 + Math.sin(i * 1.1) * 10}" r="5"/>`).join('');
    return `<svg class="ai-fold" viewBox="0 0 520 150" role="img" aria-label="A protein starts as a chain of amino acids, folds into a 3D shape with a pocket, and a small molecule designed to fit binds in the pocket.">
      <g>${beads}<text class="ai-lab" x="110" y="118" text-anchor="middle">1 · Chain of amino acids</text></g>
      <path class="ai-arrow" d="M218 64 h28 m-8 -7 l8 7 l-8 7"/>
      <g transform="translate(330 66)"><path class="ai-prot" d="M-58 -10 C -62 -46, -14 -56, 8 -40 C 26 -54, 64 -40, 58 -8 C 70 18, 40 50, 6 44 C -26 56, -64 34, -58 -10 Z"/>
        <path class="ai-pocket" d="M30 -18 C 14 -14, 12 6, 30 10"/><path class="ai-helix" d="M-40 -14 q8 -10 16 0 t16 0 t16 0 M-36 18 q8 -10 16 0 t16 0"/>
        <text class="ai-lab" x="0" y="72" text-anchor="middle">2 · Folded 3D shape</text></g>
      <g transform="translate(470 58)"><path class="ai-mol" d="M0 -14 l12 7 v14 l-12 7 l-12 -7 v-14 z"/><circle class="ai-mol-dot" cx="0" cy="0" r="3"/>
        <text class="ai-lab" x="-6" y="80" text-anchor="middle">3 · A molecule that fits</text></g>
      <path class="ai-arrow dash" d="M452 60 C 420 58, 400 50, 372 52"/></svg>`;
  }

  /* ── sections ── */
  function why() {
    return `<p>Your body runs on molecules and cells. Tens of thousands of different proteins do most of the work, and each cell switches thousands of genes up and down to respond to what is around it. That is far more than people can test one at a time in a lab.</p>
      <p>AI research groups are building models that learn these patterns from huge datasets, so scientists can test ideas on a computer first and take only the most promising ones to the lab bench. This page explains two public examples, in plain language:</p>
      <ul class="cs-list"><li><b>Molecules: designing medicines</b><span class="small">Isomorphic Labs, founded in 2021 after AlphaFold, builds AI models to design new medicines.${cite('iso')}</span></li>
        <li><b>Cells: predicting how they respond</b><span class="small">CellGemma, an open model from Google DeepMind, predicts how human cells respond to drugs, immune signals and gene edits.${cite('cg')}</span></li></ul>
      <div class="banner"><b>Research, not medical care.</b> These are research tools for scientists. They do not diagnose anyone, and nothing here is a treatment you can get.</div>
      ${inMyo([learn('cells', 'Cells'), learn('dna', 'DNA, genes and proteins'), page('explorer')])}`;
  }
  function proteins() {
    return `<p>Proteins are chains of building blocks called amino acids. Each chain folds into a precise 3D shape, and the shape decides what the protein does and what can bind to it. Many medicines work by fitting into a pocket on a protein, like a key in a lock.</p>
      <figure class="ai-fig">${foldSVG()}<figcaption class="fine">A simplified drawing, not a real protein.</figcaption></figure>
      <p>Working out a protein's shape in the lab can take months or years. When Google DeepMind researchers built AlphaFold, they showed that AI could predict the 3D structure of proteins and how they interact.${cite('iso')}</p>
      <p>Isomorphic Labs makes a point that matters: a predicted structure is not a medicine. A medicine has to change what its target does, leave similar molecules in the body alone, and in the end safely change the course of a disease.${cite('iso')}</p>
      ${inMyo([learn('dna', 'DNA, genes and proteins'), page('biochem'), atlas('digestive', 'how food becomes building blocks')])}`;
  }
  function design() {
    const i = clamp(AI.step, 0, PIPE.length - 1), [t, d, ai] = PIPE[i];
    return `<p>Making a medicine is a long chain of steps. Isomorphic Labs combines its own AI with lab science, and brings its predictive and generative models together in what it calls the Isomorphic Labs Drug Design Engine (IsoDDE).${cite('iso')} It says its lead internal programmes are now advancing towards the clinic, which means they have not yet been tested in people.${cite('iso')}</p>
      <p>Two recent steps, in the company’s own words: a research collaboration with the drug maker MSD, pairing its AI with MSD’s data and lab experience,${cite('msd')} and joining the Virtual Biology Initiative, a shared effort to create open biology data for training AI models.${cite('vbi')} Neither is a medicine you can get today.</p>
      <ol class="ai-pipe" aria-label="Steps in making a medicine">${PIPE.map(([pt], j) => `<li><button type="button" class="${j === i ? 'on' : ''} ${j < i ? 'past' : ''}" aria-current="${j === i ? 'step' : 'false'}" data-act="ai-step" data-i="${j}"><b>${j + 1}</b><span>${esc(pt)}</span></button></li>`).join('')}</ol>
      <div class="ai-stepcard" aria-live="polite"><h3>${i + 1} · ${esc(t)}</h3><dl><dt>What happens</dt><dd>${esc(d)}</dd><dt>Where AI helps</dt><dd>${esc(ai)}</dd></dl>
        <div class="st-go"><button type="button" class="btn ghost sm" data-act="ai-step" data-i="${i - 1}" ${i === 0 ? 'disabled' : ''}><span aria-hidden="true">←</span> Back</button><button type="button" class="btn ghost sm" data-act="ai-step" data-i="${i + 1}" ${i === PIPE.length - 1 ? 'disabled' : ''}>Next step <span aria-hidden="true">→</span></button></div></div>
      <p class="small">The company says it works across modalities, meaning different kinds of medicine, not only small chemical drugs.${cite('iso')}</p>
      <h3 class="ai-h3">The open models anyone can download</h3>
      <p class="small">Several of the models behind this work are published openly, with code on GitHub. They run on one strong graphics card. They are research tools for scientists, not apps: the output is a predicted molecule that still has to be built and tested.</p>
      <ul class="ai-models">${OPEN.map(([n, by, d, url]) => `<li><a href="${esc(url)}" target="_blank" rel="noopener noreferrer"><b>${esc(n)}</b> <span aria-hidden="true">↗</span></a> <span class="muted small">${esc(by)}</span><span class="small block">${esc(d)}</span></li>`).join('')}</ul>
      <h3 class="ai-h3">A worked example, and why it isn’t a cure</h3>
      <p class="small">People use these models on real targets. One that circulates online: the viruses behind most common colds (rhinoviruses, with more than 160 types) all need a protease, a molecular pair of scissors that cuts one long viral protein into working parts. Block the scissors and the virus can’t assemble. The chain is: swab, read the virus’s RNA, design a blocker with the models above, print the DNA, build the protein, test it on human airway cells.</p>
      <p class="small">Each step is real, and the first three now run on a laptop. But the last step is where medicines usually stop. Ruprintrivir, a nasal spray designed against exactly this rhinovirus protease, blocked the virus strongly in the laboratory. In trials where volunteers were deliberately infected, it cut daily symptom scores by about a third and lowered how much virus people carried, yet it did not stop them catching colds (${pm(0)}). In people with ordinary, naturally caught colds the benefit was not enough, and development was dropped (${pm(1)}). A design that binds its target is the beginning of a medicine, not the end of one: safety, dose, reaching the right place in the nose, and whether people actually feel better all come after.</p>
      ${inMyo([page('evidence'), page('enhance'), page('immune')])}`;
  }
  function cells() {
    const I = IV[AI.iv] || IV.drug, rank = sentence(AI.iv);
    return `<p>Every cell keeps some genes busy and others quiet. CellGemma describes a cell as a <b>cell sentence</b>: its active genes listed in order, from most to least active. It has a dedicated token for each of nearly 20,000 human genes, so it reads each gene as one whole word.${cite('cg')}</p>
      <p>Given a starting cell (from a patient tumour, an immune cell or a lab cell line) and a treatment, it predicts how that particular cell will respond differently from the average response. Its output is a short list of the genes that go up or down.${cite('cg')}</p>
      <div class="ai-demo"><div class="hx-chips" role="group" aria-label="Choose a kind of treatment">${Object.entries(IV).map(([k, x]) => `<button type="button" class="chip-btn${k === AI.iv ? ' on' : ''}" aria-pressed="${k === AI.iv}" data-act="ai-iv" data-k="${k}">${esc(x.n)}</button>`).join('')}</div>
        <p class="small">${esc(I.d)}</p>
        <div class="ai-sent" aria-live="polite"><div><h4>Cell sentence after the treatment</h4><ol class="ai-genes">${rank.map((x) => `<li class="${I.up.includes(x.g) ? 'up' : I.down.includes(x.g) ? 'down' : ''}"><code>${esc(x.g)}</code><i style="--v:${clamp(x.v, 8, 100)}%"></i></li>`).join('')}</ol></div>
          <div><h4>What the model reports</h4><p class="small">Only the genes that shift compared with the average response:</p>
            <ul class="ai-shift">${I.up.map((g) => `<li class="up"><span aria-hidden="true">▲</span> <code>${esc(g)}</code> <span class="sr">goes</span> up</li>`).join('')}${I.down.map((g) => `<li class="down"><span aria-hidden="true">▼</span> <code>${esc(g)}</code> <span class="sr">goes</span> down</li>`).join('')}</ul></div></div>
        <p class="fine"><b>Illustration only.</b> The gene names are real, but every change shown here is invented to explain the idea. This is not output from CellGemma and says nothing about you or any treatment.</p></div>
      <div class="lb-tiles"><div><span>Trained on</span><b>564M+</b><em>cell states</em></div><div><span>Treatment types</span><b>4</b><em>drugs, cytokines, CRISPR, real-world</em></div><div><span>Runs on</span><b>1 GPU</b><em>a single workstation</em></div></div>
      <p class="small">It is built on the Gemma 4 E4B architecture, about one-sixth the size of Google's 27B cell model from last year. Google reports it captures nearly 50% more true biological signal than a simple average, and was the only model in its study to beat the population average on all 32 benchmark tests.${cite('cg')} It can also model several genetic changes at once, to explore how cancer finds backup routes to survive treatment.${cite('cg')}</p>
      ${inMyo([learn('cells', 'Cells'), learn('dna', 'DNA, genes and proteins'), learn('immunity', 'Immunity')])}`;
  }
  function lab() {
    return `<p>A prediction only counts if it holds up in real cells. Google and its academic partners gave CellGemma a cancer research problem and checked the answer in the lab.${cite('cg')}</p>
      <ol class="ai-story">
        <li><b>The problem</b><span class="small">CAR T therapy engineers a person's immune cells to find cancer cells that carry a particular marker on their surface. It has transformed treatment of some blood cancers, but tumour cells with too little of the marker can escape.</span></li>
        <li><b>The search</b><span class="small">The team ran over a million virtual experiments: switching off each of nearly 20,000 genes and trying 15,000 drugs, looking for ways to raise a surface marker called GPNMB.</span></li>
        <li><b>The lab test</b><span class="small">Researchers tried the top-ranked drugs on thyroid cancer cells grown in the lab that had little or no GPNMB. Several raised it.</span></li>
        <li><b>The result</b><span class="small">Tumour cells treated first with one of these drugs were cleared by GPNMB CAR T cells in the dish. CAR T cells alone could not clear them.</span></li></ol>
      <div class="banner warn"><b>What this is, and is not.</b> This is an early lab result in cells in a dish, a proof of concept. It is not a treatment, it has not been tested in people, and it does not tell anyone what to take.</div>
      ${inMyo([learn('cancer', 'Cancer biology'), learn('immunity', 'Immunity'), page('cancer')])}`;
  }
  function you() {
    return `<p>You will see more headlines like "AI finds a new drug" or "AI predicts how cancer responds". These questions help you read them:</p>
      <ul class="cs-list ai-check">
        <li><b>Where was it tested?</b><span class="small">On a computer, in cells in a dish, in animals, or in people? Only results in people tell you about real benefit and safety.</span></li>
        <li><b>How far along is it?</b><span class="small">Lab results usually take years of trials to become a medicine, if they ever do. Most candidates stop along the way.</span></li>
        <li><b>Who checked it?</b><span class="small">A company blog, a preprint and a peer-reviewed paper are different levels of checking. Independent repeats count most.</span></li>
        <li><b>Is it a tool or a treatment?</b><span class="small">Models like these help scientists choose what to test next. They are not something you can take, and they do not diagnose you.</span></li></ul>
      <p>For your own health, the basics in Myo still matter most: screening on time, sleep, movement, food and your lab results reviewed with a clinician. If you have cancer, ask your care team about clinical trials that fit you.</p>
      ${inMyo([page('cancer'), page('biology'), page('evidence'), page('care')])}`;
  }
  function myo(P) {
    const q = AI.quiz, best = P.quiz;
    return `<h3>Can Myo connect to these models?</h3>
      <ul class="cs-list">
        <li><b>Isomorphic Labs</b><span class="small">Its drug design engine is used inside the company. There is no public tool to connect, and Myo does not claim any link to it. Myo never sells medicines, from this company or any other.</span></li>
        <li><b>CellGemma</b> ${pill('muted', 'Open model, Apache 2.0')}<span class="small">The weights are free to download, and Google offers demos on Hugging Face, Google Colab and Google AI Studio.${cite('cg')} Wiring it into Myo would need three things Myo does not have today: gene-activity data from single cells (Myo stores blood test results, which are not cell sentences), a GPU server to run it (it cannot run in a phone or browser tab), and a research setting with ethics approval, because predicting treatment responses for a real person would be a medical claim. For now Myo explains it and links to it; nothing is sent to any model.</span></li>
        <li><b>EmbeddingGemma for Biomedicine</b> ${pill('muted', 'Open model, Google health AI terms')}<span class="small">A search model, not one that answers questions. It turns medical images, clinical text and single-cell data into lists of numbers, so similar things can be found together.${cite('eg')} It is small enough to run on a phone or a hospital computer, so records need not leave the building. It is made for developers and must be tested before any real use.${cite('egc')} Myo doesn’t use it.</span></li>
        <li><b>BiomedParse</b> ${pill('muted', 'Open code, research only')}<span class="small">From Microsoft Research and partners. Describe what to look for in plain words and it outlines it on a medical image. The published version covers nine kinds of image, including CT, MRI, X-ray and ultrasound.${cite('bpn')} It is for research only. Microsoft says it isn’t for clinical decisions, and how well it works in care hasn’t been established.${cite('bp')} Myo doesn’t use it.</span></li></ul>
      <div class="st-go">${ext('hf', 'CellGemma on Hugging Face')}${ext('card', 'Model card')}${ext('eg', 'About EmbeddingGemma for Biomedicine')}${ext('bp', 'BiomedParse on GitHub')}</div>
      <h3>Sources</h3>
      <ol class="ai-src">${['iso', 'msd', 'vbi', 'cg', 'pre', 'eg', 'egc'].map((k) => `<li><a href="${SRC[k][1]}" target="_blank" rel="noopener">${esc(SRC[k][0])}<span class="sr"> (opens a new tab)</span></a>${SRC[k][2] ? ` <span class="muted small">· ${esc(SRC[k][2])}</span>` : ''}</li>`).join('')}</ol>
      <p class="fine">Myo is not affiliated with, endorsed by or partnered with Isomorphic Labs, Google, Google DeepMind or Microsoft. Their names are used only to describe their published research.</p>
      <h3>Check yourself</h3>
      <form data-submit="ai-quiz">${QUIZ.map(([qq, opts, a], i) => `<fieldset class="ac-q"><legend>${i + 1}. ${esc(qq)}</legend>${opts.map((o, j) => `<label class="${q ? (j === a ? 'ac-right' : q.picks[i] === j ? 'ac-wrong' : '') : ''}"><input type="radio" name="q${i}" value="${j}" ${q && q.picks[i] === j ? 'checked' : ''}> ${esc(o)}</label>`).join('')}${q ? `<p class="small">${esc(QUIZ[i][3])}</p>` : ''}</fieldset>`).join('')}
        <div class="st-go"><button class="btn sm">Check answers</button>${q ? pill(q.right === QUIZ.length ? 'good' : 'warn', `${q.right} of ${QUIZ.length} right`) : best != null ? pill('muted', `Best so far: ${best} of ${QUIZ.length}`) : ''}</div></form>`;
  }
  const QUIZ = [
    ['What did AlphaFold show AI could do?', ['Cure a disease', 'Predict the 3D structure of proteins', 'Replace clinical trials'], 1, 'AlphaFold predicts protein structures and how proteins interact. A structure is a starting point, not a medicine.'],
    ['In CellGemma, a "cell sentence" is…', ['A doctor\'s note about a cell', 'The cell\'s active genes, listed in order', 'The cell\'s full DNA sequence'], 1, 'It lists a cell\'s active genes from most to least active, so the model can read the cell like text.'],
    ['CellGemma\'s CAR T result was in cells in a lab dish. What does that mean for patients today?', ['It is a new approved treatment', 'It is an early lab result; it would still need trials in people', 'It means CAR T now works for every cancer'], 1, 'A lab proof of concept is an early step. Treatments must be tested in clinical trials before anyone can use them.']
  ];

  OS.register('aibio', {
    title: 'AI in biology', icon: 'aibio',
    render() {
      const i = AI.sec, [k, t] = SECTIONS[i];
      if (!(load().seen || {})[k]) store((p) => { p.seen = { ...(p.seen || {}), [k]: true }; });
      const P = load(), seen = P.seen || {};
      const body = { why, proteins, design, cells, lab, you, myo }[k](P);
      return `${OS.ui.head('Molecules and cells · outside research, explained', 'AI in biology', 'How AI is learning to predict protein shapes, design medicines and forecast how human cells respond, and what that does and does not mean for you.', `<a class="btn ghost" href="#explorer">${icon('explorer', 16)} Human body explorer</a>`)}
        <div class="hx ai"><div class="ac-wrap"><nav class="ac-nav" aria-label="AI in biology sections"><ol>${SECTIONS.map(([sk, st], j) => `<li><button class="${j === i ? 'on' : ''}" ${j === i ? 'aria-current="step"' : ''} data-act="ai-sec" data-i="${j}"><b>${j + 1}</b> ${esc(st)} ${seen[sk] ? '<span class="hx-tick" aria-label="read">✓</span>' : ''}</button></li>`).join('')}</ol></nav>
          <section class="card ac-lesson"><div class="card-h"><h2>${i + 1} · ${esc(t)}</h2><span class="muted small">${Object.keys(seen).length} of ${SECTIONS.length} read</span></div>${body}
            <div class="st-go">${i < SECTIONS.length - 1 ? `<button type="button" class="btn sm" data-act="ai-sec" data-i="${i + 1}">Next: ${esc(SECTIONS[i + 1][1])}</button>` : ''}</div></section></div>
        <p class="fine">Education, not medical advice. This page describes published outside research from Isomorphic Labs and Google DeepMind. Myo is not affiliated with either, and no data leaves your device here.</p></div>`;
    }
  });

  const top = () => { const m = document.getElementById('main'); if (m) m.scrollTop = 0; };
  OS.act('ai-sec', (el) => { AI.sec = clamp(+el.dataset.i || 0, 0, SECTIONS.length - 1); AI.quiz = null; OS.render(); top(); });
  OS.act('ai-step', (el) => { AI.step = clamp(+el.dataset.i || 0, 0, PIPE.length - 1); OS.render(); });
  OS.act('ai-iv', (el) => { if (IV[el.dataset.k]) AI.iv = el.dataset.k; OS.render(); });
  OS.act('ai-quiz', (f) => { const picks = QUIZ.map((_, i) => { const x = f.querySelector(`input[name="q${i}"]:checked`); return x ? +x.value : -1; });
    if (picks.some((p) => p < 0)) { OS.toast('Answer every question first'); return; }
    const right = picks.filter((p, i) => p === QUIZ[i][2]).length; AI.quiz = { picks, right }; store((p) => { p.quiz = Math.max(p.quiz || 0, right); }); OS.render(); });
  OS.act('ai-learn', (el) => { if (OS.learn && OS.learn.open) OS.learn.open(el.dataset.k); else OS.go('learn'); });
  OS.act('ai-atlas', (el) => { if (OS.atlas) { OS.atlas.state.sys = el.dataset.k; OS.atlas.state.tab = 'systems'; } OS.go('atlas'); });

  OS.aibio = { SECTIONS, SRC, progress: load, open(sec) { const i = SECTIONS.findIndex(([k]) => k === sec); AI.sec = i < 0 ? 0 : i; OS.go('aibio'); },
    status() { const n = Object.keys(load().seen || {}).length; return n ? [`${n} of ${SECTIONS.length} sections read`, n === SECTIONS.length ? 'good' : 'muted'] : ['Proteins, medicines and cell models', 'muted']; } };
})();
