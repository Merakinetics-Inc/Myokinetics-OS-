/* ═══ MYO — HUMAN BODY EXPLORER: a guided tour of real human tissue in 3D, starting with the H01 brain sample ═══
   Seven short sections, in the order of the H01 Explorer guide this module is built from:
   1 What it is      · the H01 human cortex dataset: what was imaged, how big it is, where the tissue came from
   2 What you can see· the six data layers (neurons, glia, synapses, cortical layers, myelin, blood vessels) on an
                       offline drawing of a cortical column; tap a layer to read about it and jump to it in Myo
   3 Quick start     · six steps to open your first 3D scene (ticks kept on this device)
   4 Controls        · mouse, trackpad and keyboard controls for the Neuroglancer viewer
   5 Try these first · five views from the H01 gallery and what to look for in each
   6 Go deeper       · the research tools: embeddings map, proofreading, CREST, open data, layer search
   7 Who it is for   · students, educators and coaches, computational biology; a three-question check
   The guide works offline. The H01 viewer itself is a free Google Cloud site and needs an internet connection.
   Myo is not affiliated with Harvard or Google. Progress stays in this browser; it is not member data.
   Education, not medical advice. */
(function () {
  'use strict';
  const { esc, icon, pill, clamp } = OS;
  const KEY = 'myo-explorer';
  const HX = { sec: 0, feat: 'neurons', quiz: null };
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
  const store = (fn) => { const p = load(); fn(p); try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* private mode: progress lasts this visit */ } };

  const H01 = 'https://h01-release.storage.googleapis.com/';
  const LINKS = { explore: `${H01}explore.html`, gallery: `${H01}gallery.html`, embed: `${H01}embeddings.html`, proof: `${H01}proofreading.html`, crest: `${H01}crest.html`, data: `${H01}data.html`, crestGit: 'https://github.com/ashapsoncoe/CREST' };
  const ext = (k, label, cls = 'btn ghost sm') => `<a class="${cls}" href="${LINKS[k]}" target="_blank" rel="noopener">${esc(label)} <span aria-hidden="true">↗</span><span class="sr"> (opens a new tab)</span></a>`;

  const SECTIONS = [['what', 'What it is'], ['layers', 'What you can see'], ['start', 'Quick start'], ['controls', 'Controls'], ['try', 'Try these first'], ['deeper', 'Go deeper'], ['who', 'Who it is for']];

  // links into the rest of Myo: [label, kind, target]
  const toAtlas = (sys) => ['Body atlas: nervous system', 'atlas', sys];
  const toLearn = (u, t) => [`Learn: ${t}`, 'learn', u];
  const toPage = (r) => [null, 'page', r];
  // the six data layers: [key, name, what you can see, why it helps, in your body]
  const FEATS = [
    { k: 'neurons', n: '3D neurons', see: 'Excitatory pyramidal neurons and inhibitory interneurons, with their full dendrite trees and spines.', why: 'See the real shape of human neurons: how they branch and how densely their spines are packed, in 3D.',
      you: 'Pyramidal neurons are the cortex\'s main output cells. Interneurons act as brakes that keep activity in balance.', go: [toAtlas('nervous'), toLearn('brain', 'Brain and nerves')] },
    { k: 'glia', n: 'Glial cells', see: 'Astrocytes, oligodendrocytes (which make myelin), microglia and their precursor cells.', why: 'See how support and immune cells wrap around neurons and blood vessels.',
      you: 'Glia are roughly as numerous as neurons. Astrocytes feed neurons and help control blood flow; microglia are the brain\'s own immune cells.', go: [toLearn('immunity', 'Immunity'), toLearn('cells', 'Cells')] },
    { k: 'synapses', n: 'Synapses', see: 'Sending and receiving sites, coloured by type: excitatory (green) and inhibitory (red).', why: 'Trace the exact points where one axon connects to one dendrite.',
      you: 'Practice strengthens synapses; sleep helps the brain keep the useful ones. That is the biology behind learning.', go: [toLearn('brain', 'Brain and nerves'), toPage('sleep')] },
    { k: 'layers', n: 'Cortical layers', see: 'Colour-coded borders for the six layers of the cortex (L1 to L6) and the white matter (WM) below.', why: 'Filter and search cells by layer, for example "L4 interneurons".',
      you: 'Layer 4 mostly receives input; layers 5 and 6 send output to the rest of the brain and the spinal cord.', go: [toAtlas('nervous'), toPage('body')] },
    { k: 'myelin', n: 'Myelin and cell parts', see: 'Separate labels for the cell body, axon, dendrites, cilia, the axon start zone and myelin sheaths.', why: 'Study how signals are insulated and how each cell is organised, at nanometre scale.',
      you: 'Myelin lets a nerve signal jump along the axon, up to about 100 times faster than without it.', go: [toLearn('brain', 'Brain and nerves')] },
    { k: 'vessels', n: 'Blood vessels', see: 'Arteries, arterioles, veins and capillaries, with their lining cells and pericytes.', why: 'Explore how blood vessels, glia and neurons work together, and the blood-brain barrier.',
      you: 'The brain is about 2% of body weight but uses about 20% of resting energy, delivered by this network.', go: [['Body atlas: heart and blood vessels', 'atlas', 'cardio'], toPage('flow')] }
  ];
  const STEPS = [
    ['Use a computer if you can', 'The site opens on a phone, but the 3D streaming runs best in Chrome, Safari, Edge or Firefox on a laptop or desktop.'],
    ['Open a ready-made scene', 'On the H01 Explore page, pick a cell type (for example pyramidal neurons or astrocytes) and click one of its blue example links.'],
    ['Give it a few seconds', 'The 3D shapes stream in over 3 to 5 seconds. You will see four panels: three grey microscope slices (XY, XZ, YZ) and one large 3D view.'],
    ['Show or hide cells', 'Double-click any cell, in a slice or in the 3D view, to switch its 3D shape on or off.'],
    ['Switch layers on and off', 'Use the layer tabs along the top (such as seg, synapses, myelin or layers) to show or hide synapse dots and layer borders.'],
    ['Go full screen', 'Double-click the header bar of the 3D panel to fill the screen, which is good for teaching or presenting.']
  ];
  const CONTROLS = [
    ['Rotate the 3D model', 'Click and drag inside the 3D panel', 'Arrow keys'],
    ['Zoom in and out', 'Scroll wheel or two-finger pinch', '= to zoom in, - to zoom out'],
    ['Move across the tissue', 'Shift + click and drag, or middle-click and drag', 'W A S D'],
    ['Step through microscope slices', 'Hover over a grey slice and scroll', ', and .'],
    ['Select or hide a cell', 'Double-click the cell', 'C clears all selected cells'],
    ['Show the slice planes in 3D', 'Click the slice icon in the panel\'s top-right bar', 'S']
  ];
  const VIEWS = [
    ['ei', 'Excitatory and inhibitory synapses', 'Incoming synapses glow across see-through neurons: green for excitatory, red for inhibitory.', 'Notice how inhibitory synapses cluster near the cell body, where they have the most control.'],
    ['chandelier', 'Chandelier cell', 'A rare interneuron shown with the pyramidal neurons it inhibits.', 'Its endings line up like candles on the start of each target\'s axon, the spot where signals begin.'],
    ['twoaxons', 'Neuron with two axons', 'A human cortical neuron that sends out two separate axons, each making outgoing synapses.', 'Textbooks say one axon per neuron. Real tissue has exceptions.'],
    ['tunnel', 'Dendrite inside a cell body', 'A dendrite from one neuron passes straight through the cell body of another.', 'A reminder of how tightly packed the cortex is.'],
    ['wrap', 'Cell body wrapped around a blood vessel', 'An unusually shaped pyramidal neuron curled around a nearby vessel.', 'Shows how closely neurons and blood supply sit together.']
  ];
  const DEEPER = [
    ['gallery', 'Gallery of rare findings', 'One-click views of the key discoveries, including a single pyramidal neuron receiving about 4,000 incoming connections.', 'Everyone'],
    ['embed', 'AI embedding map (SegCLR)', 'Google trained a self-supervised network to describe small pieces of tissue, then plotted a sample as a coloured 3D map. Click any point to open that exact spot in the viewer.', 'AI and data science'],
    ['proof', 'Community proofreading (CAVE)', 'Apply for a free account (usually approved within a day), practise in a sandbox, then fix AI tracing errors in real tissue by joining split branches or cutting wrong merges.', 'Students and volunteers'],
    ['crest', 'Pathway tracing (CREST)', 'A free, open-source desktop tool that works with the browser viewer to follow synaptic pathways step by step.', 'Researchers'],
    ['data', 'Open data and notebooks', '104 hand-checked neurons to download as .swc 3D files, the raw 4 nm microscope data on Google Cloud, and Python notebooks in Google Colab, all under CC BY 4.0.', 'Researchers and coders'],
    [null, 'Search by layer and cell part', 'In the viewer\'s search bar, combine a layer (L1 to L6, WM) with a cell type, such as "L4 interneurons", and switch on the six-part cell model (cell body, axon, dendrite, astrocyte, axon start, cilia).', 'Students']
  ];
  const WHO = [
    ['Neuroscience and medical students', 'Study cortical layers, glial shapes and how synapses are organised in real human tissue instead of flat diagrams.'],
    ['Psychologists, therapists, educators and coaches', 'Show real 3D human neural networks when explaining how the brain changes with practice, sleep and exercise.'],
    ['AI and computational biology', 'See how machine learning traced brain cells and their connections through 1.4 petabytes of images.']
  ];
  const QUIZ = [
    ['How much tissue does H01 map?', ['A whole brain', 'About one cubic millimetre of cortex', 'One single neuron'], 1, 'One cubic millimetre, about the size of half a grain of rice, imaged at nanometre detail.'],
    ['In the synapse view, red marks…', ['Excitatory synapses', 'Inhibitory synapses', 'Blood vessels'], 1, 'Green is excitatory, red is inhibitory.'],
    ['What does myelin do?', ['Stores memories', 'Insulates axons so signals travel faster', 'Carries oxygen'], 1, 'Myelin wraps axons and speeds up signals.']
  ];

  /* ── the cortical column drawing: offline, drawn in the scheme's own colours ── */
  const BANDS = [['L1', 14, 40], ['L2', 54, 30], ['L3', 84, 70], ['L4', 154, 46], ['L5', 200, 78], ['L6', 278, 70], ['WM', 348, 60]];
  function column(on) {
    const g = (k, label, inner) => `<g class="hx-f${on === k ? ' on' : ''}" data-f="${k}" data-act="hx-feat" data-k="${k}" role="button" tabindex="0" aria-pressed="${on === k}" aria-label="${esc(label)}">${inner}</g>`;
    const syn = (x, y, inh) => `<circle cx="${x}" cy="${y}" r="3.2" class="${inh ? 'hx-inh' : 'hx-exc'}"/>`;
    return `<svg class="hx-col" viewBox="0 0 320 416" role="group" aria-label="Drawing of a cortical column. Choose a layer to highlight it.">
      <rect x="0" y="0" width="320" height="416" rx="12" class="hx-bg"/>
      ${g('layers', 'Cortical layers', BANDS.map(([n, y, h], i) => `<rect x="34" y="${y}" width="278" height="${h}" class="hx-band" style="--b:${6 + i * 3}%"/><text x="10" y="${y + h / 2 + 4}" class="hx-lab">${n}</text>`).join(''))}
      ${g('vessels', 'Blood vessels', '<path class="hx-ves" d="M70 14 C 60 80, 82 140, 66 200 S 74 330, 62 408"/><path class="hx-ves thin" d="M68 150 C 100 160, 120 150, 140 168"/>')}
      ${g('glia', 'Glial cells', '<g transform="translate(108 120)"><circle r="7" class="hx-glia"/>' + [0, 50, 100, 150, 200, 250, 300].map((a) => `<path class="hx-glia-p" d="M0 0 L ${Math.round(Math.cos(a * Math.PI / 180) * 20)} ${Math.round(Math.sin(a * Math.PI / 180) * 20)}"/>`).join('') + '<path class="hx-glia-p" d="M-6 4 L -38 34"/></g><circle cx="262" cy="320" r="6" class="hx-glia"/>')}
      ${g('neurons', 'Neurons', '<path class="hx-den" d="M170 226 L 170 40 M170 40 l -24 -20 M170 40 l 22 -22 M170 70 l -18 -16 M170 110 l 20 -18 M170 230 l -36 30 M170 230 l 34 28 M162 244 l -26 40"/><path class="hx-soma" d="M170 214 l 14 26 h -28 z"/><g transform="translate(250 176)"><circle r="7" class="hx-soma"/><path class="hx-den" d="M0 -7 v -22 M6 4 l 20 12 M-6 4 l -18 16 M0 7 v 20"/></g>')}
      ${g('myelin', 'Myelin and the axon', '<path class="hx-axon" d="M170 240 L 170 408"/>' + [292, 318, 344, 370].map((y) => `<rect x="165" y="${y}" width="10" height="20" rx="4" class="hx-mye"/>`).join(''))}
      ${g('synapses', 'Synapses', [syn(170, 60), syn(170, 96), syn(158, 120), syn(186, 82), syn(178, 228, 1), syn(162, 232, 1), syn(144, 254), syn(196, 252), syn(250, 160, 1), syn(268, 186)].join(''))}
    </svg>`;
  }

  const myoLink = ([label, kind, t]) => kind === 'page'
    ? (OS.views[t] ? `<a class="chip-btn" href="#${t}">${esc(OS.views[t].title)}</a>` : '')
    : `<button type="button" class="chip-btn" data-act="hx-${kind}" data-k="${t}">${esc(label)}</button>`;
  const nextBtn = (i) => i < SECTIONS.length - 1 ? `<button type="button" class="btn sm" data-act="hx-sec" data-i="${i + 1}">Next: ${esc(SECTIONS[i + 1][1])}</button>` : '';

  /* ── sections ── */
  function what() {
    return `<p>H01 is one of the most detailed 3D maps of human brain tissue ever made, and anyone can explore it free in a web browser. It was built by the Lichtman Lab at Harvard University with the Connectomics team at Google, and published in the journal <i>Science</i>.</p>
      <p>It maps one cubic millimetre of human cerebral cortex, about half a grain of rice, at nanometre detail. The tissue was removed from the temporal lobe of a person during epilepsy surgery, with consent, then cut into thousands of thin slices and imaged with an electron microscope. Software and people traced each cell through the slices to rebuild it in 3D.</p>
      <div class="lb-tiles"><div><span>Tissue</span><b>1 mm³</b><em>Human cerebral cortex</em></div><div><span>Images</span><b>1.4 PB</b><em>Electron microscope slices</em></div><div><span>Cells rebuilt</span><b>50,000+</b><em>Plus millions of fragments</em></div><div><span>Synapses</span><b>130M+</b><em>Each one labelled</em></div></div>
      <p>Unlike textbook diagrams, you can switch between the raw microscope slices and full 3D shapes of real human cells. There is nothing to install and no sign-up.</p>
      <div class="st-go">${ext('explore', 'Open H01 Explore')}${ext('gallery', 'Open the gallery')}</div>
      <p class="small">In Myo: ${[toAtlas('nervous'), toLearn('brain', 'Brain and nerves'), toPage('body')].map(myoLink).join(' ')}</p>`;
  }
  function layers() {
    const F = FEATS.find((x) => x.k === HX.feat) || FEATS[0];
    return `<p>H01 stacks several kinds of data on the same piece of tissue. Choose one to see where it sits in a column of cortex. This drawing is a simplified guide; the real data is in the viewer.</p>
      <div class="hx-chips" role="group" aria-label="Data layers">${FEATS.map((x) => `<button type="button" class="chip-btn${x.k === F.k ? ' on' : ''}" aria-pressed="${x.k === F.k}" data-act="hx-feat" data-k="${x.k}">${esc(x.n)}</button>`).join('')}</div>
      <div class="hx-layer"><figure class="hx-fig">${column(F.k)}<figcaption class="fine">L1 to L6: the six layers of the cortex. WM: white matter. <span class="hx-key"><i class="hx-exc"></i> excitatory <i class="hx-inh"></i> inhibitory</span></figcaption></figure>
        <div class="hx-detail" aria-live="polite"><h3>${esc(F.n)}</h3><dl><dt>What you can see</dt><dd>${esc(F.see)}</dd><dt>Why it helps</dt><dd>${esc(F.why)}</dd><dt>In your body</dt><dd>${esc(F.you)}</dd></dl>
          <p class="small">See it in Myo: ${F.go.map(myoLink).join(' ')}</p></div></div>`;
  }
  function start(P) {
    const done = P.steps || {};
    return `<p>Six steps to your first 3D scene. Tick each one as you go.</p>
      <ol class="hx-steps">${STEPS.map(([t, d], i) => `<li><button type="button" class="check" aria-pressed="${!!done[i]}" data-act="hx-step" data-i="${i}" aria-label="Mark step ${i + 1} done">✓</button><div><b>${i + 1}. ${esc(t)}</b><p>${esc(d)}</p></div></li>`).join('')}</ol>
      <div class="st-go">${ext('explore', 'Open H01 Explore')}</div>`;
  }
  function controls() {
    return `<p>The viewer is called Neuroglancer. These controls work in every H01 scene.</p>
      <div class="tbl-wrap"><table class="tbl hx-ctl"><caption class="sr">Neuroglancer controls</caption><thead><tr><th scope="col">To do this</th><th scope="col">Mouse or trackpad</th><th scope="col">Keyboard</th></tr></thead>
        <tbody>${CONTROLS.map(([a, m, k]) => `<tr><th scope="row">${esc(a)}</th><td data-l="Mouse or trackpad">${esc(m)}</td><td data-l="Keyboard"><kbd>${esc(k)}</kbd></td></tr>`).join('')}</tbody></table></div>
      <p class="small">On a phone: drag with one finger to rotate and pinch to zoom. Keyboard shortcuts need a computer.</p>`;
  }
  function tryFirst(P) {
    const seen = P.views || {};
    return `<p>Open the H01 gallery and look for these five views, picked by the Harvard and Google researchers.</p>
      <ul class="cs-list">${VIEWS.map(([k, t, d, look]) => `<li><button type="button" class="check" aria-pressed="${!!seen[k]}" data-act="hx-view" data-k="${k}" aria-label="Mark ${esc(t)} seen">✓</button><b>${esc(t)}</b><span class="small">${esc(d)} <em>Look for:</em> ${esc(look)}</span></li>`).join('')}</ul>
      <div class="st-go">${ext('gallery', 'Open the gallery')}</div>`;
  }
  function deeper() {
    return `<p>For students, researchers and data scientists who want more, H01 comes with analysis and proofreading tools.</p>
      <ul class="cs-list">${DEEPER.map(([k, t, d, who]) => `<li><b>${esc(t)}</b> ${pill('muted', who)}<span class="small">${esc(d)}</span>${k ? `<span class="hx-out">${ext(k, k === 'data' ? 'Released data' : `Open ${t.split(' (')[0].toLowerCase()}`, 'link small')}${k === 'crest' ? ` ${ext('crestGit', 'Source on GitHub', 'link small')}` : ''}</span>` : ''}</li>`).join('')}</ul>`;
  }
  function who(P) {
    const q = HX.quiz, best = P.quiz;
    return `<ul class="cs-list">${WHO.map(([t, d]) => `<li><b>${esc(t)}</b><span class="small">${esc(d)}</span></li>`).join('')}</ul>
      <h3>Check yourself</h3>
      <form data-submit="hx-quiz">${QUIZ.map(([qq, opts, a], i) => `<fieldset class="ac-q"><legend>${i + 1}. ${esc(qq)}</legend>${opts.map((o, j) => `<label class="${q ? (j === a ? 'ac-right' : q.picks[i] === j ? 'ac-wrong' : '') : ''}"><input type="radio" name="q${i}" value="${j}" required ${q && q.picks[i] === j ? 'checked' : ''}> ${esc(o)}</label>`).join('')}${q && q.picks[i] !== a ? `<p class="small">${esc(QUIZ[i][3])}</p>` : ''}</fieldset>`).join('')}
        <div class="st-go"><button class="btn sm">Check answers</button>${q ? pill(q.right === QUIZ.length ? 'good' : 'warn', `${q.right} of ${QUIZ.length} right`) : best != null ? pill('muted', `Best so far: ${best} of ${QUIZ.length}`) : ''}</div></form>`;
  }

  OS.register('explorer', {
    title: 'Human body explorer', icon: 'explorer',
    render() {
      const i = HX.sec, [k, t] = SECTIONS[i];
      if (!(load().seen || {})[k]) store((p) => { p.seen = { ...(p.seen || {}), [k]: true }; });
      const P = load(), seen = P.seen || {};
      const body = { what, layers, start, controls, try: tryFirst, deeper, who }[k](P);
      const online = typeof navigator === 'undefined' || navigator.onLine !== false;
      return `${OS.ui.head('Real human tissue in 3D', 'Human body explorer', 'A guided tour of real human tissue you can explore in 3D, starting with H01: one cubic millimetre of human brain, mapped cell by cell.', `<a class="btn ghost" href="#aibio">${icon('aibio', 16)} AI in biology</a> <a class="btn ghost" href="#atlas">${icon('atlas', 16)} Body atlas</a>`)}
        <div class="hx">${online ? '' : '<div class="banner warn" role="status">You are offline. The guide works, but the H01 viewer needs an internet connection.</div>'}
        <div class="ac-wrap"><nav class="ac-nav" aria-label="Explorer sections"><ol>${SECTIONS.map(([sk, st], j) => `<li><button class="${j === i ? 'on' : ''}" ${j === i ? 'aria-current="step"' : ''} data-act="hx-sec" data-i="${j}"><b>${j + 1}</b> ${esc(st)} ${seen[sk] ? '<span class="hx-tick" aria-label="read">✓</span>' : ''}</button></li>`).join('')}</ol></nav>
          <section class="card ac-lesson"><div class="card-h"><h2>${i + 1} · ${esc(t)}</h2><span class="muted small">${Object.keys(seen).length} of ${SECTIONS.length} read</span></div>${body}
            <div class="st-go">${nextBtn(i)}</div></section></div>
        ${OS.outsideCard ? OS.outsideCard('neurounknown', 'Zoom out from this tissue to the whole brain: pick any structure, system or condition and it lights up while the rest turns see-through, with MRI slices in three planes, the arteries and the cranial nerves.') : ''}
        <p class="fine">Education, not medical advice. The H01 viewer is a free site run by Google Research; it needs an internet connection and works best on a computer. H01 data by the Lichtman Lab (Harvard) and Connectomics at Google, shared under CC BY 4.0. Myo is not affiliated with either.</p></div>`;
    },
    mount(root) {
      const keys = (e) => { const g = e.target.closest && e.target.closest('.hx-f'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); g.dispatchEvent(new MouseEvent('click', { bubbles: true })); } };
      root.addEventListener('keydown', keys); return () => root.removeEventListener('keydown', keys);
    }
  });

  const top = () => { const m = document.getElementById('main'); if (m) m.scrollTop = 0; };
  OS.act('hx-sec', (el) => { HX.sec = clamp(+el.dataset.i || 0, 0, SECTIONS.length - 1); HX.quiz = null; OS.render(); top(); });
  OS.act('hx-feat', (el) => { if (FEATS.some((x) => x.k === el.dataset.k)) HX.feat = el.dataset.k; OS.render(); });
  OS.act('hx-step', (el) => { store((p) => { p.steps = p.steps || {}; p.steps[el.dataset.i] = !p.steps[el.dataset.i]; }); OS.render(); });
  OS.act('hx-view', (el) => { store((p) => { p.views = p.views || {}; p.views[el.dataset.k] = !p.views[el.dataset.k]; }); OS.render(); });
  OS.act('hx-quiz', (f) => { const picks = QUIZ.map((_, i) => { const x = f.querySelector(`input[name="q${i}"]:checked`); return x ? +x.value : -1; });
    if (picks.some((p) => p < 0)) { OS.toast('Answer every question first'); return; }
    const right = picks.filter((p, i) => p === QUIZ[i][2]).length; HX.quiz = { picks, right }; store((p) => { p.quiz = Math.max(p.quiz || 0, right); }); OS.render(); });
  OS.act('hx-atlas', (el) => { if (OS.atlas) { OS.atlas.state.sys = el.dataset.k; OS.atlas.state.tab = 'systems'; } OS.go('atlas'); });
  OS.act('hx-learn', (el) => { if (OS.learn && OS.learn.open) OS.learn.open(el.dataset.k); else OS.go('learn'); });

  OS.explorer = { SECTIONS, FEATS, progress: load,
    status() { const n = Object.keys(load().seen || {}).length; return n ? [`${n} of ${SECTIONS.length} sections read`, n === SECTIONS.length ? 'good' : 'muted'] : ['Real human brain tissue in 3D', 'muted']; } };
})();
