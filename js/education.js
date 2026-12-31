/* ═══ MYO — EDUCATION: every way Myo teaches, in one place ═══
   Your learning · progress from Learn biology (s.learn: units passed, cards due for review) and, for staff, Myo Academy
   Paths         · four learning paths, each an ordered list of existing pages: for anyone, for training and movement,
                   for clinicians and staff, for organizations
   Every page    · every teaching page in this build with what it covers
   How Myo teaches · plain language, sources on the page (the PubMed count from js/citations.js), retraction checks,
                   evidence grades, and honest labels where something is a model, a simulation or not science
   Library       · free learning tools on other sites, chosen for quality and grouped by subject, each with who it suits
                   and the Myo page it goes with. Links only: Myo sends nothing to them and isn't affiliated with them.
   A hub: it adds no lessons of its own and stores nothing. */
(function () {
  'use strict';
  const { esc, icon, pill } = OS;
  const PATHS = [
    ['anyone', 'For anyone', 'Start with how the body works, then see it in 3D, understand your emotions and read your own results.', ['learn', 'cells', 'pathways', 'atlas', 'body', 'explorer', 'emotions', 'doctor', 'aibio', 'record']],
    ['move', 'Training and movement', 'How muscles, joints and the nervous system work, how to measure movement, and how to train well.', ['moveanat', 'exercises', 'ar', 'biomech', 'neuromotor', 'symmetry', 'techlab']],
    ['staff', 'Clinicians, coaches and staff', 'The clinical view of each system, the case-assessment process and running a facility safely.', ['doctor', 'academy', 'cases', 'ptbiz', 'facility', 'evidence']],
    ['org', 'Organizations', 'What adopting Myo takes, the standards it uses, and how programs check their own claims.', ['evlab', 'efficacy', 'adopt', 'consult', 'facility', 'governance', 'control']]
  ];
  // [name, address, what it is, who it suits, free?, the Myo page it goes with]
  const LIBRARY = [
    ['Body and anatomy', [
      ['Learn Your Biology', 'https://learnyourbiology.com/', 'Travel from the whole body down to organs, cells, DNA and atoms in 3D. Guided tours are read aloud, with plain words, a focus mode and adjustable speed for different ways of learning. By John Hockinson.', 'Anyone, students', 'Free, no sign-up', 'learn'],
      ['VisualizeBiology', 'https://visualizebiology.com/', 'Biology simulators and 3D models: cells, DNA, the heart, eye, kidney and every body system, a virtual microscope and virtual dissections.', 'Anyone, students', 'Free, no sign-up', 'learn'],
      ['OpenStax Anatomy & Physiology', 'https://openstax.org/details/books/anatomy-and-physiology-2e', 'A full peer-reviewed anatomy and physiology textbook, free to read online or download.', 'Students', 'Free', 'atlas'],
      ['Histology Guide', 'https://histologyguide.com/', 'A virtual microscope with more than 300 scanned tissue slides in 21 chapters, from the University of Minnesota.', 'Students, clinicians', 'Free, no sign-up', 'doctor'],
      ['myPhysione 3D anatomy', 'https://www.myphysione.com/anatomy', 'More than 2,100 bones, muscles, ligaments, nerves and vessels in 3D, with each muscle’s attachments and nerve supply, plus physiotherapy courses.', 'Rehab, students', 'Free learning features', 'moveanat']]],
    ['Brain and emotions', [
      ['NeuroUnknown', 'https://omnivalent.github.io/neurounknown/', 'A 3D brain atlas built from an average of many research MRI brains: 146 structures in 21 systems with MRI slices in three planes, the arteries and the cranial nerves, plus exam-style questions, a 3D lesion game, 18 conditions, how EEG and brain scans see the brain, and brain-disease genes on every chromosome. In 7 languages.', 'Students, clinicians, anyone', 'Free, no sign-up', 'explorer'],
      ['Planum Atlas', 'https://planumatlas.com/', 'A 3D brain atlas built from one real person’s MRI, so the surface, the slices and the wiring all line up. Click a region to see what published studies found there, with sources, or follow a guided tour. By Joshua Duquette. In English and French.', 'Students, researchers', 'Free, no sign-up', 'explorer'],
      ['The Folded Mind', 'https://thefoldedmind.com', 'A 3D brain atlas built from MRI templates: 79 structures, neurotransmitter pathways and the circuits linked to common conditions.', 'Anyone, students', 'Free', 'neuro'],
      ['Neurosynth', 'https://neurosynth.org/', 'Brain maps combined from more than 14,000 published fMRI studies: search a word like “pain” or “memory” and see where it shows up.', 'Students, researchers', 'Free, no sign-up', 'brainrec'],
      ['TRIBE v2 demo', 'https://aidemos.atmeta.com/tribev2', 'A Meta research model that predicts how an average brain responds to video, sound and words, shown beside real brain scans in 3D. It can’t read or diagnose your brain.', 'Students, researchers', 'Free demo', 'brainrec'],
      ['Allen Brain Map', 'https://portal.brain-map.org/', 'Atlases of gene expression, cell types and connections across the human and mouse brain.', 'Researchers', 'Free', 'explorer'],
      ['Atlas of Emotions', 'https://atlasofemotions.org/', 'Paul and Eve Ekman’s interactive map of five emotion families and how an emotional episode runs, from trigger to response.', 'Anyone', 'Free', 'emotions'],
      ['Art Emotions Map', 'https://artsexperiments.withgoogle.com/art-emotions-map/', 'Google Arts & Culture and UC Berkeley: 25 feelings that about 1,300 people reported from roughly 1,500 artworks, mapped.', 'Anyone', 'Free', 'emotions']]],
    ['Cells, molecules and medicines', [
      ['Zell-Atlas', 'https://med.nexframe.de/apps/zelle', 'A human cell in 3D that zooms from the whole cell down to single proteins, with more than 100 parts to turn one by one and a real cell seen by electron microscope. By med.nexframe (Viktor Bossert).', 'Anyone, students', 'Free · in German', 'pathways'],
      ['SciSim', 'https://scisim.org/', 'Nearly 400 interactive 3D simulations across biology, chemistry, physics and neuroscience, with quizzes and worksheets.', 'Anyone, students, teachers', 'Free', 'learn'],
      ['BioMed Explorer', 'https://biomedexplorer.org/', 'Follow 30 medicines through the body in 3D: how each is absorbed, carried, broken down and cleared.', 'Students', 'Free', 'meds'],
      ['AlphaFold Protein Structure Database', 'https://alphafold.ebi.ac.uk/', 'AI-predicted 3D structures for more than 200 million proteins, from Google DeepMind and EMBL-EBI.', 'Students, researchers', 'Free', 'aibio'],
      ['The Human Protein Atlas', 'https://www.proteinatlas.org/', 'Where each protein is made and found, organ by organ and inside the cell.', 'Students, researchers', 'Free', 'aibio'],
      ['AlphaGenome Atlas', 'https://alphagenome.google/atlas', 'Google DeepMind’s AI predictions of what every possible single-letter change in human DNA might do to nearby genes, with one score to compare them. For non-commercial research only: don’t use it to read your own DNA results or make health decisions.', 'Students, researchers', 'Free, Google sign-in needed', 'aibio'],
      ['Cellucid', 'https://www.cellucid.com/', 'A browser viewer for single-cell datasets of up to 100 million cells; files stay on your computer.', 'Researchers', 'Free, open source', 'aibio'],
      ['CZ CELLxGENE Discover', 'https://cellxgene.cziscience.com/', 'Single-cell data from human and animal tissues: look up a cell type, or see which genes a cell uses, in your browser. From the Chan Zuckerberg Initiative.', 'Students, researchers', 'Free', 'cells'],
      ['RCSB Protein Data Bank', 'https://www.rcsb.org/', '3D structures of proteins, DNA and RNA worked out by experiment, to turn and zoom in your browser. Its Molecule of the Month explains one at a time.', 'Students, researchers', 'Free, no sign-up', 'aibio']]],
    ['Chemistry, machines and making', [
      ['NOBOOK Chemistry', 'https://chemistry-en.nobook.com/console/templates/resource', 'A virtual chemistry lab with 138 school experiments you can run on screen, from preparing oxygen to electrolysis, with no real chemicals or flames.', 'Students, teachers', 'Some free, some paid', 'pathways'],
      ['Animagraffs', 'https://www.youtube.com/animagraffs', 'Jake O’Neal’s detailed 3D animations of how machines work, such as car engines, jet airliners and nuclear power stations.', 'Anyone', 'Free videos on YouTube', 'machines'],
      ['Tinkered', 'https://www.tinkered.ai/simulate', 'Learn electronics by building on a virtual breadboard and running real code on simulated Arduino, ESP32, Raspberry Pi Pico and STM32 boards. A teaching tool here: don’t use it to build something you rely on for your health.', 'Makers, students', 'Free simulator, sign-in needed to build', 'machines']]],
    ['Movement and rehab', [
      ['OpenCap', 'https://www.opencap.ai/', 'Stanford and the University of Utah: 3D motion and the forces behind it from smartphone video. Open its files in Myo’s Biomechanics lab.', 'Rehab, coaches, researchers', 'Free for research and education', 'biomech'],
      ['Physiopedia', 'https://www.physio-pedia.com/', 'More than 6,000 free pages on conditions, assessment and rehabilitation.', 'Rehab, students', 'Free pages', 'pt'],
      ['PEDro', 'https://pedro.org.au/', 'More than 60,000 physiotherapy trials, reviews and guidelines, each rated for quality.', 'Rehab, clinicians', 'Free', 'evidence'],
      ['Bein live', 'https://med.nexframe.de/apps/bein', 'A moving side view of the whole leg: bend the hip, knee and ankle with sliders or your own movement on camera, and watch the kneecap glide and the lever arms change. A teaching model, not a measuring tool. By med.nexframe.', 'Students, coaches, rehab', 'Free · English available', 'moveanat'],
      ['Zeigefinger live', 'https://med.nexframe.de/apps/finger', 'How the tendons and pulleys of a finger work together, moved by your own hand on camera. A teaching model, not a measuring tool. By med.nexframe.', 'Students, hand rehab', 'Free · in German', 'moveanat'],
      ['Studien visualisiert', 'https://med.nexframe.de/studien', 'Published trials and reviews in sport, orthopedics, heart health and medicine, each explained as one question, one answer and one picture. By med.nexframe.', 'Rehab, clinicians, students', 'Free · in German', 'evidence']]],
    ['Hormones, pregnancy and development', [
      ['Menstrual Cycle Simulator', 'https://visualizebiology.com/tools/menstrual-cycle-simulator/', 'Watch hormones, ovaries and uterus change through a whole cycle in 3D. Compare a typical cycle with a short or long one, the pill, IVF or fertilization. A model of one typical body, not a fertility calculator. From VisualizeBiology.', 'Anyone, students', 'Free, no sign-up', 'cycle'],
      ['Human Embryo Development Simulator', 'https://visualizebiology.com/tools/embryo-development/', 'From fertilization to birth in 2D or 3D, through all 23 stages of the embryo and the months that follow, at real size. From VisualizeBiology.', 'Anyone, students', 'Free, no sign-up', 'pregnancy'],
      ['Human Body Simulators', 'https://visualizebiology.com/human-body/', '30 working models of organs and systems. Look under “Hormones & homeostasis” for insulin, thyroid, stress and growth. From VisualizeBiology.', 'Anyone, students', 'Free, no sign-up', 'atlas'],
      ['IVF Simulator', 'https://peebedu.com/interactive/ivf-simulator/', 'A 3D lab bench that follows eggs and sperm to the embryos chosen for transfer, and shows the genetics behind each choice. From PEEBEDU Interactives.', 'Students, teachers', 'Free to open, terms shown at launch', 'pregnancy'],
      ['The Human Atlas', 'https://human-atlas.co/explore/', 'Go from the whole body into an organ and, on some paths, down to a single cell. Try the ovary to a follicle, or the thyroid to a cell.', 'Anyone, students', 'Free, no sign-in', 'atlas'],
      ['The Virtual Human Embryo', 'https://www.ehd.org/virtual-human-embryo/', 'An illustrated atlas of the first eight weeks: 14,250 pages of labeled sections from preserved embryos, led by embryologist Dr. Raymond Gasser. Hosted by the Endowment for Human Development. It shows real human embryos.', 'Students, clinicians, researchers', 'Free', 'learn']]],
    ['Clinical skills', [
      ['CardioRender', 'https://cardiorender.com/', '21 heart simulators for ECGs, heart rhythms, heart ultrasound and pacemakers: block an artery and watch the heart and its ECG change together. By cardiologist Dr Dinesh Raja Palanisamy.', 'Clinicians, students', 'Free', 'heart'],
      ['Medara', 'https://medaralearning.com/', 'Practise listening to the heart and lungs, of people and dogs: place a stethoscope on a 3D chest, hear teaching sounds and take quizzes. The sounds are computer-made, not patient recordings.', 'Clinicians, students, vets', 'Some free, most paid', 'heart'],
      ['Open Sim Lab', 'https://opensimlab.com/', '256 clinical simulation scenarios across 16 specialties, from emergency medicine to oncology. No account; works offline.', 'Clinicians, students', 'Free', 'cases'],
      ['OcuLearning', 'https://www.oculearning.com/', 'A virtual eye exam, the visual pathways shown with what the patient sees, and guides to more than 200 eye conditions.', 'Clinicians, students', 'Free', 'senses'],
      ['WebPath', 'https://webpath.med.utah.edu/', 'Pathology images and tutorials from the University of Utah.', 'Students, clinicians', 'Free', 'doctor']]],
    ['Research data and models', [
      ['Frontiers', 'https://www.frontiersin.org/', 'Open-access research journals in health, neuroscience, sport and more, free to read. Quality varies from paper to paper, so judge each one on its own.', 'Students, clinicians, researchers', 'Free to read', 'evidence'],
      ['OpenNeuro', 'https://openneuro.org/', 'Brain recordings shared by research teams, including MRI, EEG and MEG, to download and study.', 'Researchers', 'Free', 'brainrec'],
      ['MedSeg', 'https://www.medseg.ai/', 'Outline organs and other structures on CT and MRI scans in your browser, by hand or with AI models. Practise on its public cases rather than uploading your own scans. Not a medical device.', 'Researchers, students', 'Free for research, some parts need sign-in', 'aibio'],
      ['Google Dataset Search', 'https://datasetsearch.research.google.com/', 'A search engine for datasets published anywhere on the web. Each one has its own terms.', 'Researchers, students', 'Free to search', 'evidence'],
      ['UCI Machine Learning Repository', 'https://archive.ics.uci.edu/', 'Hundreds of datasets for learning and testing machine learning, including well-known heart disease data. From the University of California, Irvine.', 'Students, researchers', 'Free', 'aibio'],
      ['Kaggle', 'https://www.kaggle.com/', 'Public datasets, short courses and machine-learning competitions. Anyone can upload, so check where the data came from and its licence.', 'Students, researchers', 'Free, sign-in to download', 'aibio'],
      ['Hugging Face', 'https://huggingface.co/', 'A library of AI models and datasets, many for biology and medicine. Anyone can upload, and each has its own licence. A model there isn’t checked for medical use.', 'Developers, researchers', 'Mostly free', 'aibio']]]
  ];
  /* outside tools Myo points to from its own pages (not only the Library): name, links and a line on why it helps there.
     Run by others under their own terms: Myo links to them, credits them and sends them nothing. NeuroUnknown's terms
     allow free use and linking with credit; its texts, questions, 3D models and data are for non-commercial reuse only,
     so Myo never copies or embeds them. */
  const OUTSIDE = {
    neurounknown: {
      name: 'NeuroUnknown', by: 'Built by the NeuroUnknown project', home: 'https://omnivalent.github.io/neurounknown/',
      links: [['Open the 3D brain atlas', 'https://omnivalent.github.io/neurounknown/index.html#/atlas'], ['Open NeuroUnknown', 'https://omnivalent.github.io/neurounknown/index.html#/']],
      what: 'A free 3D brain atlas and study tool, built from an average of many research MRI brains. No sign-up; it runs in your browser and keeps your scores on your device. In English, German, French, Spanish, Italian, Arabic and Chinese.',
      note: 'For learning only: NeuroUnknown says it is not a medical device and not for the care of a patient. Myo isn’t affiliated with it, doesn’t copy its content and sends it nothing.'
    }
  };
  OS.outsideCard = (id, why) => {
    const T = OUTSIDE[id]; if (!T) return '';
    return `<section class="card outside-card"><div class="card-h"><h2>Go further: ${esc(T.name)}</h2><span class="chip">Outside tool · free</span></div>
      ${why ? `<p>${esc(why)}</p>` : ''}<p class="small muted">${esc(T.what)}</p>
      <div class="row">${T.links.map(([l, u], i) => `<a class="btn ${i ? 'ghost' : ''} sm" href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(l)} <span aria-hidden="true">↗</span></a>`).join('')}</div>
      <p class="fine">${esc(T.by)} · <a href="${esc(T.home)}" target="_blank" rel="noopener noreferrer">${esc(T.home.replace(/^https:\/\//, '').replace(/\/$/, ''))}</a>. ${esc(T.note)}</p></section>`;
  };
  function library() {
    const go = (r) => (have(r) ? `<a class="link small" href="#${r}">With ${esc(OS.views[r].title)} →</a>` : '');
    return `<section class="card" id="edu-library"><div class="card-h"><h2>Library</h2><span class="muted small">${LIBRARY.reduce((a, [, L]) => a + L.length, 0)} tools on other sites, most of them free</span></div>
      <p class="small">Some of the best science learning on the web, chosen for quality. Each entry says what it costs. Each opens in a new tab.</p>
      ${LIBRARY.map(([sec, L]) => `<h3 class="edu-lib-h">${esc(sec)}</h3><ul class="edu-lib">${L.map(([n, url, d, who, free, r]) => `<li><a class="edu-lib-a" href="${esc(url)}" target="_blank" rel="noopener noreferrer"><b>${esc(n)}</b> <span aria-hidden="true">↗</span></a><span class="small">${esc(d)}</span><span class="edu-lib-m"><span class="chip">${esc(who)}</span><span class="chip">${esc(free)}</span>${go(r)}</span></li>`).join('')}</ul>`).join('')}
      <p class="fine">Run by others: Myo isn’t affiliated with them, doesn’t endorse them and sends them nothing. Check each site’s own terms, especially for commercial use.</p></section>`;
  }
  const TEACH = ['biomech', 'emotions', 'learn', 'cells', 'pathways', 'atlas', 'explorer', 'doctor', 'aibio', 'moveanat', 'exercises', 'brainrec', 'brainai', 'biocompute', 'biochem', 'practice', 'mindset', 'academy', 'evidence', 'watch', 'engine', 'techlab', 'consult', 'adopt', 'lifeos', 'whole'];
  const have = (r) => !!OS.views[r] && (!OS.canSee || OS.canSee(r)) && !(OS.OMITTED || []).includes(r);
  const link = (r) => `<a href="#${r}"><span class="su-ic">${icon(OS.views[r].icon, 18)}</span><span><b>${esc(OS.views[r].title)}</b><span class="small muted block">${esc((OS.navDesc || {})[r] || '')}</span></span></a>`;

  function progress(s) {
    const L = OS.learn && OS.learn.status ? OS.learn.status(s) : null, A = OS.academy && OS.academy.status && have('academy') ? OS.academy.status() : null;
    const row = (t, st, r) => `<li><a href="#${r}"><span><b>${esc(t)}</b></span>${st ? pill(st[1], st[0]) : pill('muted', 'Not started')}</a></li>`;
    return `<section class="card"><div class="card-h"><h2>Your learning</h2></div>
      <ul class="edu-prog">${L ? row('Learn biology', L, 'learn') : ''}${OS.pathways && have('pathways') ? row('Metabolic pathways', OS.pathways.status(s), 'pathways') : ''}${have('academy') ? row('Myo Academy (staff)', A, 'academy') : ''}</ul>
      <p class="fine">Learn biology brings back every question you missed on a spaced schedule (1, 3, 7, then 21 days) until it sticks.</p></section>`;
  }

  OS.register('education', {
    title: 'Education', icon: 'learn',
    render(s) {
      const cited = (OS.CITED && OS.CITED.total) || 0, pages = OS.CITED ? Object.keys(OS.CITED.pages || {}).length : 0;
      const all = TEACH.filter(have);
      return `${OS.ui.head('Learn', 'Education', 'Everything Myo teaches, from how a cell works to running a facility safely: learning paths, your progress, and how Myo keeps what it teaches honest.')}
        <div class="grid g-2">${progress(s)}
          <section class="card"><div class="card-h"><h2>How Myo teaches</h2></div>
            <ul class="aft-list small"><li>Plain language first; the clinical terms are explained, not assumed.</li>
              <li>Sources on the page: ${cited ? `${cited} PubMed studies are cited across ${pages} pages, ` : ''}and Live learning checks them every week for retractions.</li>
              <li>Evidence is graded, so a well-tested habit and an unproven gadget never look the same.</li>
              <li>Simulations, models and self-reflection tools say what they are: a spiking-brain simulator isn’t a brain, and the design chart isn’t science.</li>
              <li>Learning is for understanding. It never replaces a clinician, and Myo never diagnoses.</li></ul></section></div>
        <section class="card"><div class="card-h"><h2>Learning paths</h2><span class="muted small">Open them in order, or jump in anywhere</span></div>
          <div class="edu-paths">${PATHS.map(([k, t, d, list]) => { const L = list.filter(have); return L.length ? `<div class="edu-path"><h3>${esc(t)}</h3><p class="small muted">${esc(d)}</p><ol class="su-tools edu-steps">${L.map((r) => `<li>${link(r)}</li>`).join('')}</ol></div>` : ''; }).join('')}</div></section>
        ${library()}
        <section class="card"><div class="card-h"><h2>Every teaching page</h2><span class="muted small">${all.length} in this version of Myo</span></div>
          <ul class="su-tools edu-all">${all.map((r) => `<li>${link(r)}</li>`).join('')}</ul></section>`;
    }
  });
  OS.education = { PATHS, TEACH, LIBRARY };
})();
