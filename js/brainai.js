/* ═══ MYO — BRAIN-INSPIRED AI: spiking networks that learn like brains do, a live embodied lab, and OS.brain ═══
   What it is   · spiking, brain-inspired AI in plain words: the sense → encode → think → act → learn loop, the six
                  learning rules and where each comes from in neuroscience, how it differs from deep learning, one company
                  building it for robots (OSCEN, its own figures, cited, no affiliation), and what it means for your brain
   Learning lab · a live spiking brain (js/spikebrain.js) steering a body: Forager (arena, seek or flee a light, wall
                  reflex) or Tracker (slide to follow or evade a target). Command buttons, the six rules, command gating,
                  speed; spikes by region, a learning curve, what each command has learned, live learning signals
   Experiments  · which rules matter (each switched off in turn), does it forget (shared synapses against command gating,
                  twins), growing up (overproduce, critical period, prune, myelinate, consolidate) next to the human timeline.
                  Results stay in this browser and accumulate, so one lucky run never stands alone
   Brain API    · OS.brain reference, try-it calls on the live session, event console, the body plugin contract
   Limits       · what a 200-neuron model can and cannot show, Myo's boundaries, sources
   Myo is not affiliated with OSCEN or any company named here and uses none of their code, data or logos. Nothing here
   drives anything on a person. Education software, not medical advice. */
(function () {
  'use strict';
  const { esc, icon, pill } = OS;
  const E = window.MyoBrain;
  const KEY = 'myo-brainai';
  const TABS = [['about', 'What it is'], ['lab', 'Learning lab'], ['exp', 'Experiments'], ['api', 'Brain API'], ['limits', 'Limits and sources']];
  const BA = { polAt: 0, tab: 'about', body: 'forager', sess: null, opening: null, err: '', run: null, con: [], raf: 0, frame: 0, unsub: null, tries: [], curve: [], marks: [], flash: 0, stats: null, speed: 1 };
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
  const store = (fn) => { const p = load(); fn(p); try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* private mode */ } };

  const SRC = {
    oscen: ['OSCEN, home page', 'https://oscen.ai/', 'Read 5 December 2026'],
    arch: ['OSCEN, architecture page', 'https://oscen.ai/architecture/', 'Read 5 December 2026'],
    res: ['OSCEN, research page', 'https://oscen.ai/research/', 'Read 5 December 2026'],
    bipoo: ['Bi G-Q, Poo M-M. "Synaptic modifications in cultured hippocampal neurons: dependence on spike timing, synaptic strength, and postsynaptic cell type." Journal of Neuroscience 18(24) (1998)', 'https://doi.org/10.1523/JNEUROSCI.18-24-10464.1998', 'Spike timing (STDP)'],
    iz07: ['Izhikevich EM. "Solving the distal reward problem through linkage of STDP and dopamine signaling." Cerebral Cortex 17(10) (2007)', 'https://doi.org/10.1093/cercor/bhl152', 'Eligibility traces with dopamine'],
    yag: ['Yagishita S, et al. "A critical time window for dopamine actions on the structural plasticity of dendritic spines." Science 345 (2014)', 'https://doi.org/10.1126/science.1255514', 'Dopamine works within about 2 s of the spikes'],
    schultz: ['Schultz W, Dayan P, Montague PR. "A neural substrate of prediction and reward." Science 275 (1997)', 'https://doi.org/10.1126/science.275.5306.1593', 'Dopamine as a prediction error'],
    bcm: ['Bienenstock EL, Cooper LN, Munro PW. "Theory for the development of neuron selectivity." Journal of Neuroscience 2(1) (1982)', 'https://doi.org/10.1523/JNEUROSCI.02-01-00032.1982', 'Sliding threshold (BCM)'],
    turr: ['Turrigiano GG, et al. "Activity-dependent scaling of quantal amplitude in neocortical neurons." Nature 391 (1998)', 'https://doi.org/10.1038/36103', 'Homeostatic scaling'],
    hass: ['Hasselmo ME. "The role of acetylcholine in learning and memory." Current Opinion in Neurobiology 16(6) (2006)', 'https://doi.org/10.1016/j.conb.2006.09.002', 'Acetylcholine and learning'],
    mcc: ['McCloskey M, Cohen NJ. "Catastrophic interference in connectionist networks: the sequential learning problem." Psychology of Learning and Motivation 24 (1989)', 'https://doi.org/10.1016/S0079-7421(08)60536-8', 'Catastrophic forgetting'],
    masse: ['Masse NY, Grant GD, Freedman DJ. "Alleviating catastrophic forgetting using context-dependent gating and synaptic stabilization." PNAS 115(44) (2018)', 'https://doi.org/10.1073/pnas.1803839115', 'Command (context) gating'],
    frey: ['Frey U, Morris RGM. "Synaptic tagging and long-term potentiation." Nature 385 (1997)', 'https://doi.org/10.1038/385533a0', 'Tagging and consolidation'],
    hutt: ['Huttenlocher PR, Dabholkar AS. "Regional differences in synaptogenesis in human cerebral cortex." Journal of Comparative Neurology 387(2) (1997)', 'https://pubmed.ncbi.nlm.nih.gov/9336221/', 'Synapse overproduction and pruning'],
    hensch: ['Hensch TK. "Critical period plasticity in local cortical circuits." Nature Reviews Neuroscience 6 (2005)', 'https://doi.org/10.1038/nrn1787', 'Critical periods'],
    lebel: ['Lebel C, Beaulieu C. "Longitudinal development of human brain wiring continues from childhood into adulthood." Journal of Neuroscience 31(30) (2011)', 'https://doi.org/10.1523/JNEUROSCI.5302-10.2011', 'Myelination into adulthood'],
    born: ['Diekelmann S, Born J. "The memory function of sleep." Nature Reviews Neuroscience 11 (2010)', 'https://doi.org/10.1038/nrn2762', 'Sleep and consolidation'],
    loihi: ['Davies M, et al. "Loihi: a neuromorphic manycore processor with on-chip learning." IEEE Micro 38(1) (2018)', 'https://doi.org/10.1109/MM.2018.112130359', 'Neuromorphic hardware'],
    blouw: ['Blouw P, Choo X, Hunsberger E, Eliasmith C. "Benchmarking keyword spotting efficiency on neuromorphic hardware." arXiv:1812.01739 (2018)', 'https://arxiv.org/abs/1812.01739', 'Energy per inference']
  };
  const cite = (k, label) => `<sup class="ai-cite"><a href="${SRC[k][1]}" target="_blank" rel="noopener" title="${esc(SRC[k][0])}">${esc(label)}<span class="sr"> (source, opens a new tab)</span></a></sup>`;
  const bodyDef = () => (E ? (BA.body === 'tracker' ? E.TRACKER : E.FORAGER) : null);
  const cmdLabel = (c) => { const d = bodyDef(); return (d && d.manifest.command_labels && d.manifest.command_labels[c]) || c; };
  const pct = (v) => (v == null ? '—' : `${Math.round(v * 100)}%`);
  const short = (nm) => nm.replace(/ \(.*\)$/, '');
  const RULE_SRC = { stdp: 'bipoo', trace: 'yag', reward: 'schultz', bcm: 'bcm', homeo: 'turr', neuromod: 'hass' };
  const RULE_BRAIN = { stdp: 'Measured in cultured rat hippocampal neurons: input a few milliseconds before output strengthens a synapse, input just after weakens it.',
    trace: 'In mouse striatum, dopamine still strengthened synapses when it arrived within about two seconds after the spikes.', reward: 'Dopamine neurons fire more when things go better than predicted and pause when worse.',
    bcm: 'Proposed for how visual cortex neurons become selective; the threshold slides with recent activity.', homeo: 'Neurons in culture scale all their synapses up or down to keep their firing near a set point.',
    neuromod: 'Acetylcholine is high during active, attentive waking and favours taking in new information.' };

  /* ── session: the page uses the same public API any app would ── */
  async function ensureSession() {
    if (BA.sess || BA.opening || !OS.brain) return;
    BA.opening = OS.brain.open({ body: BA.body, speed: BA.speed }).then((s) => {
      BA.sess = s; BA.opening = null; BA.err = ''; BA.curve = []; BA.marks = [{ t: 0, cmd: s.info().command }];
      BA.unsub = s.on('*', (m) => {
        if (m.type === 'rate') { BA.stats = m; if (m.accuracy != null) BA.curve.push({ t: m.t_ms / 1000, a: m.accuracy, cmd: m.command }); if (BA.curve.length > 600) BA.curve.shift(); paintStats(); return; }
        if (m.type === 'catch' || m.type === 'escape' || m.type === 'caught') BA.flash = performance.now();
        if (m.type === 'progress') return;
        BA.con.unshift(m); BA.con = BA.con.slice(0, 16); paintCon();
      });
      if (location.hash.slice(1) === 'brainai') OS.render();
    }).catch((e) => { BA.opening = null; BA.err = e.message; OS.render(); });
  }
  function closeSession() { if (BA.unsub) BA.unsub(); BA.unsub = null; if (BA.sess) BA.sess.close(); BA.sess = null; BA.stats = null; }
  function paintCon() { const el = document.getElementById('ba-con'); if (el) el.textContent = BA.con.map((m) => JSON.stringify(m)).join('\n'); }
  function paintStats() {
    const S = BA.stats; if (!S || location.hash.slice(1) !== 'brainai') return;
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    const sc = S.score || {};
    set('ba-acc', pct(S.accuracy)); set('ba-time', `${Math.round(S.t_ms / 1000)} s`);
    set('ba-score', BA.body === 'tracker' ? `${sc.on_target_pct || 0}% of the time on target` : `${sc.catches || 0} reached · ${sc.escapes || 0} escaped · ${sc.caught || 0} caught`);
    set('ba-da', S.dopamine.toFixed(2)); set('ba-ach', S.surprise.toFixed(2)); set('ba-elig', S.eligibility.toFixed(3)); set('ba-bcm', `${S.bcm_threshold_hz} Hz`); set('ba-scale', `×${S.scaling.toFixed(3)}`); set('ba-rate', `${S.motor_rate_hz} Hz`);
    set('ba-ev', S.events_per_s.toLocaleString()); set('ba-dense', S.dense_updates_per_s.toLocaleString()); set('ba-ratio', S.events_per_s ? `${Math.max(1, Math.round(S.dense_updates_per_s / S.events_per_s))}× fewer` : '—');
    const now = performance.now(); if (now - (BA.polAt || 0) > 2000) { BA.polAt = now; const p = document.getElementById('ba-policy'); if (p && BA.sess && !p.matches(':hover')) p.innerHTML = policyChart(BA.sess.policy()); }
  }

  /* ══ tab: what it is ══ */
  function aboutTab() {
    const loop = [['Sense', 'Sensors fire spikes: neurons tuned to a direction or a value fire faster the closer the input is to their favourite.'],
      ['Encode', 'Association neurons combine what is sensed with the current command, such as "seek" or "flee".'],
      ['Think', 'Spikes travel along synapses with real delays; neurons add them up, leak, and fire when they cross a threshold.'],
      ['Act', 'Two opposing motor pools race each other, and the difference steers the body. A hard-wired reflex can take over near danger.'],
      ['Learn', 'Every synapse updates itself from local signals only: spike timing, a short memory trace, dopamine and a few slower rules.']];
    const nums = [['1,156,800', 'spiking neurons in its network', 'oscen'], ['814 M', 'synapses across 15 brain regions', 'arch'], ['6', 'learning rules running at once, no backpropagation', 'arch'], ['5', 'developmental phases, infant to adult', 'arch'], ['Under 5 W', 'the power it targets for robots; it trains on an ordinary server today', 'oscen'], ['1 ms', 'one sense-to-learn cycle', 'oscen']];
    const vs = [['How it learns', 'Backpropagation: errors flow backwards through every layer during a big training run', 'Local rules: each synapse changes from timing, a trace and a reward signal, all the time'],
      ['When it learns', 'Mostly before release; retraining is a separate job', 'While it runs, from its own experience'],
      ['What it computes', 'Every unit, every step, dense numbers', 'Only when a spike happens (event-driven)'],
      ['New tasks', 'Tends to overwrite old skills unless retrained on everything', 'Can keep old skills if new learning uses other synapses, as the experiments show'],
      ['Where it stands', 'Proven at scale: language, vision, proteins', 'Promising for low-power robots and sensors; far less proven']];
    const cmp = [['Myo chip', 'chip', 'Event-driven (neuromorphic) sensing for an implant concept'], ['BCI lab', 'bci', 'Reading your own brain signals (EEG)'], ['Biocomputing', 'biocompute', 'Computing with living neurons grown in a dish'],
      ['Learning model', 'learning', 'How Myo learns your baselines with statistics, not spikes'], ['Body atlas', 'atlas', 'The human brain from embryo to end of life'], ['Brain-inspired AI', 'brainai', 'This page: silicon that learns the way synapses do']];
    return `<section class="card"><div class="card-h"><h2>AI built from spikes</h2></div>
        <p>Brain-inspired AI copies how real brains compute: neurons send brief spikes, synapses carry them with small delays, and each synapse learns from what happens locally instead of from one giant training run. Engineers hope this gives robots and sensors that keep learning on very little power.</p>
        <p class="small">The idea is decades old. What is new is chips designed for it${cite('loihi', 'Loihi')} and companies building whole spiking "brains" for robots. On one published keyword-spotting benchmark, a spiking network on a neuromorphic chip used less energy per answer than the conventional chips it was compared with, at the same accuracy.${cite('blouw', 'benchmark')} That is one small task, not a general result.</p></section>
      <section class="card"><div class="card-h"><h2>The loop, every millisecond</h2></div>
        <ol class="bx-steps ba-loop">${loop.map(([t, d], i) => `<li><span class="bx-n">${i + 1}</span><div><b>${t}</b><p class="small">${esc(d)}</p></div></li>`).join('')}</ol>
        <p class="fine">This is how the model in the learning lab works. It has about 200 neurons and 1,536 learning synapses.</p></section>
      <section class="card"><div class="card-h"><h2>Six learning rules, and where they come from</h2></div>
        <div class="tbl-wrap"><table class="tbl compact"><caption class="sr">The six learning rules, what each does in the model, and the neuroscience behind it</caption>
        <thead><tr><th scope="col">Rule</th><th scope="col">What it does here</th><th scope="col">In a real brain</th></tr></thead>
        <tbody>${E.RULES.map((r) => `<tr><th scope="row">${esc(r.name)}</th><td class="small">${esc(r.does)}</td><td class="small">${esc(RULE_BRAIN[r.id])}${cite(RULE_SRC[r.id], 'source')}</td></tr>`).join('')}</tbody></table></div>
        <p class="small">Switch any of them off in the lab, or run "Which rules matter?" in Experiments to measure what each one adds.</p></section>
      <section class="card"><div class="card-h"><h2>Next to deep learning</h2></div><div class="tbl-wrap"><table class="tbl compact"><caption class="sr">Deep learning compared with spiking, brain-inspired AI</caption>
        <thead><tr><th scope="col"></th><th scope="col">Deep learning</th><th scope="col">Spiking, brain-inspired</th></tr></thead>
        <tbody>${vs.map((r) => `<tr><th scope="row" class="small">${esc(r[0])}</th><td class="small">${esc(r[1])}</td><td class="small">${esc(r[2])}</td></tr>`).join('')}</tbody></table></div></section>
      <section class="card"><div class="card-h"><h2>One robot brain, by the numbers</h2><span class="muted small">OSCEN, the company's own figures</span></div>
        <p class="small">OSCEN is building a spiking brain for robots, including humanoids. It describes one network that can drive different bodies and that is designed to keep learning without forgetting old skills.${cite('oscen', 'site')}${cite('arch', 'architecture')}</p>
        <div class="bx-nums">${nums.map(([n, l, k]) => `<div><b>${n}</b><span>${esc(l)}${cite(k, 'site')}</span></div>`).join('')}</div>
        <p class="fine">Myo is not affiliated with OSCEN and uses none of its code or data. Figures are the company's own, from its website, and are not independently verified. The model on this page is Myo's own and far smaller.</p></section>
      <section class="card"><div class="card-h"><h2>Next to Myo's other neuro pages</h2></div><div class="tbl-wrap"><table class="tbl compact"><caption class="sr">Related Myo pages</caption>
        <tbody>${cmp.map(([n, r, d]) => `<tr><th scope="row">${r === 'brainai' ? n : `<a href="#${r}">${n}</a>`}</th><td class="small">${esc(d)}</td></tr>`).join('')}</tbody></table></div></section>
      <section class="card"><div class="card-h"><h2>What it means for your brain</h2></div><ul class="small bc-ref">
        <li>The same rules run in you. Dopamine reports "better or worse than expected", which is part of how habits form.${cite('schultz', 'source')}</li>
        <li>Your brain overproduces synapses in infancy and prunes them through childhood and adolescence, at different times in different regions.${cite('hutt', 'source')} Its wiring keeps maturing into your twenties and beyond.${cite('lebel', 'source')}</li>
        <li>Sleep helps lock in what you learned during the day.${cite('born', 'source')} Myo's <a href="#sleep">Sleep</a> page tracks yours.</li>
        <li>This page is about machines. It is not a brain test and says nothing about your own brain's health.</li></ul>
        <div class="st-go"><button class="btn" data-act="ba-tab" data-t="lab">${icon('play', 16)} Open the learning lab</button><button class="btn ghost" data-act="ba-tab" data-t="api">See the API</button></div></section>`;
  }

  /* ══ tab: learning lab ══ */
  function labTab() {
    const S = BA.sess, I = S ? S.info() : null, def = bodyDef(), cmds = def.manifest.commands;
    const ruleOn = (id) => !I || I.rules[id];
    return `<div class="bx-orgs" role="group" aria-label="Choose a body">${[E.FORAGER, E.TRACKER].map((b) => `<button class="st-src ${b.id === BA.body ? 'on' : ''}" data-act="ba-body" data-b="${b.id}" aria-pressed="${b.id === BA.body}"><b>${b.name}</b><span>${esc(b.about)}</span></button>`).join('')}</div>
      <p class="small muted">Same brain code, two bodies: only the manifest changes (${def.manifest.sensors.length} sensor${def.manifest.sensors.length > 1 ? 's' : ''}, ${def.manifest.motors.length} motor, ${cmds.length} commands). The brain starts with random synapses, so it steers about as often the wrong way as the right way.</p>
      <div class="grid g-2">
        <section class="card"><div class="card-h"><h2>${esc(def.name)}</h2>${S ? pill('good', 'Live · simulated') : pill(BA.err ? 'bad' : 'muted', BA.err ? 'Error' : 'Starting')}</div>
          ${BA.err ? `<p class="small bx-bad">${esc(BA.err)}</p>` : ''}
          <div class="seg ba-cmd" role="group" aria-label="Command">${cmds.map((c) => { const on = I ? I.command === c : c === cmds[0]; return `<button class="${on ? 'on' : ''}" data-act="ba-cmd" data-c="${c}" aria-pressed="${on}" ${S ? '' : 'disabled'}>${esc(cmdLabel(c))}</button>`; }).join('')}</div>
          <div class="ba-world-wrap"><canvas id="ba-world" class="ba-world ${BA.body}" role="img" aria-label="${BA.body === 'tracker' ? 'The tracker: a cursor and a moving target on a line, with the last few seconds drawn below' : 'The arena: the creature, its recent path, and the light'}"></canvas></div>
          <dl class="bx-dl"><div><dt>Right way, last 10 s</dt><dd id="ba-acc">—</dd></div><div><dt>Simulated time</dt><dd id="ba-time">—</dd></div><div class="ba-wide"><dt>Score</dt><dd id="ba-score">—</dd></div></dl></section>
        <section class="card"><div class="card-h"><h2>Brain</h2><span class="muted small">${I ? `${I.neurons.sensory + I.neurons.command + I.neurons.association + I.neurons.motor + I.neurons.dopamine} neurons · ${I.synapses.alive.toLocaleString()} learning synapses` : ''}</span></div>
          <fieldset class="ba-rules"><legend class="small">Learning rules</legend>${E.RULES.map((r) => `<label class="bx-chk"><input type="checkbox" data-change="ba-rule" data-r="${r.id}" ${ruleOn(r.id) ? 'checked' : ''} ${S ? '' : 'disabled'}> ${esc(r.name)}</label>`).join('')}</fieldset>
          <div class="bx-ctl row"><label class="bx-chk"><input type="checkbox" data-change="ba-gate" ${!I || I.gating ? 'checked' : ''} ${S ? '' : 'disabled'}> Command gating</label>
            <label class="bx-chk"><input type="checkbox" data-change="ba-plastic" ${!I || I.plasticity ? 'checked' : ''} ${S ? '' : 'disabled'}> Learning on</label>
            <label>Speed <select data-change="ba-speed">${[0.5, 1, 4, 16].map((v) => `<option value="${v}" ${BA.speed === v ? 'selected' : ''}>${v}×</option>`).join('')}</select></label></div>
          <div class="bx-ctl row"><button class="btn ghost sm" data-act="ba-pause" ${S ? '' : 'disabled'}>${I && I.paused ? 'Resume' : 'Pause'}</button><button class="btn ghost sm" data-act="ba-reset" ${S ? '' : 'disabled'}>Reset learning</button></div>
          <p class="fine">Command gating: association neurons that prefer the other command are silenced, so each command learns on its own synapses. Try teaching one command, switching, then switching back, with gating on and off. At 16× a minute of learning takes about 4 seconds.</p></section></div>
      <section class="card"><div class="card-h"><h2>Spikes by region</h2><span class="muted small">Last 2 simulated seconds, newest on the right</span></div>
        <div class="bx-plot ba-live" data-kind="raster"><canvas id="ba-raster" class="ba-raster" role="img" aria-label="Spike raster: one row per neuron, grouped by region: sensory, command, association, motor and dopamine"></canvas><div class="bx-tip" hidden></div></div>
        <ul class="bx-leg"><li><i class="bx-k spike"></i>Spike</li><li><i class="ba-k left"></i>Motor: ${esc(def.manifest.motors[0].neg)}</li><li><i class="ba-k right"></i>Motor: ${esc(def.manifest.motors[0].pos)}</li><li><i class="ba-k da"></i>Dopamine</li></ul></section>
      <div class="grid g-2">
        <section class="card"><div class="card-h"><h2>Learning curve</h2><span class="muted small">Share of turns the right way</span></div>
          <div class="bx-plot ba-live" data-kind="curve"><canvas id="ba-curve" class="ba-curve" role="img" aria-label="Share of moments the body moved the right way, each second since the brain was reset, with a 50 percent chance line"></canvas><div class="bx-tip" hidden></div></div>
          <p class="fine">Counted only when the goal is clearly to one side${BA.body === 'forager' ? ' and no wall is close' : ''}. 50% is chance.</p></section>
        <section class="card"><div class="card-h"><h2>What it has learned</h2><span class="muted small">Pull of each direction, per command</span></div>
          <div id="ba-policy">${S ? policyChart(S.policy()) : ''}</div></section></div>
      <section class="card"><div class="card-h"><h2>Learning signals</h2><span class="muted small">Updated each simulated second</span></div>
        <dl class="bx-dl ba-sig"><div><dt>Dopamine (error)</dt><dd id="ba-da">—</dd></div><div><dt>Surprise</dt><dd id="ba-ach">—</dd></div><div><dt>Eligibility, mean</dt><dd id="ba-elig">—</dd></div><div><dt>BCM threshold</dt><dd id="ba-bcm">—</dd></div>
          <div><dt>Homeostatic scaling</dt><dd id="ba-scale">—</dd></div><div><dt>Motor firing</dt><dd id="ba-rate">—</dd></div><div><dt>Synaptic events per second</dt><dd id="ba-ev">—</dd></div><div><dt>Dense updates it would need</dt><dd id="ba-dense">—</dd></div><div><dt>Event-driven saving</dt><dd id="ba-ratio">—</dd></div></dl>
        <p class="fine">Event-driven chips only do work when a spike arrives. "Dense updates" counts one update per synapse per millisecond, as a clocked network would. These are operation counts in this model, not measured energy.</p></section>`;
  }

  /* ── policy chart: one row of bars per command; up pulls toward the positive motor pool ── */
  function policyChart(P) {
    const def = bodyDef(), m = def.manifest.motors[0], bear = P.kind === 'bearing';
    const order = bear ? [5, 6, 7, 0, 1, 2, 3, 4] : [0, 1, 2, 3, 4, 5, 6, 7];
    const W = 600, rowH = 110, l = 44, r = 12, t = 18, b = 34, H = t + rowH * P.commands.length + b, bw = 34, step = (W - l - r) / 8;
    const lab = (i) => (bear ? `${P.bins[i] > 0 ? '+' : ''}${P.bins[i]}°` : `${P.bins[i] > 0 ? '+' : ''}${P.bins[i]}`);
    const want = (ci, i) => { const v = bear ? P.bins[i] : P.bins[i]; const s = Math.abs(v) < 1e-6 || Math.abs(Math.abs(v) - 180) < 1e-6 ? 0 : Math.sign(v); return (P.commands[ci] === 'flee' ? -1 : 1) * s; };
    let svg = '';
    P.commands.forEach((c, ci) => {
      const y0 = t + ci * rowH, mid = y0 + rowH / 2 - 6, Y = (v) => mid - v * (rowH / 2 - 14);
      svg += `<text x="${l}" y="${y0 + 4}" class="bx-lab">${esc(cmdLabel(c))}</text><line x1="${l}" x2="${W - r}" y1="${mid}" y2="${mid}" class="bx-grid"/>`
        + `<text x="${l - 6}" y="${(Y(1) + 4).toFixed(1)}" text-anchor="end" class="bx-ax">${esc(m.pos.slice(0, 1))}</text><text x="${l - 6}" y="${(Y(-1) + 4).toFixed(1)}" text-anchor="end" class="bx-ax">${esc(m.neg.slice(0, 1))}</text>`;
      order.forEach((i, k) => {
        const v = Math.max(-1, Math.min(1, P.pull[ci][i])), x = l + step * k + (step - bw) / 2, y = Math.min(Y(v), mid), h = Math.max(1, Math.abs(Y(v) - mid)), w = want(ci, i), ok = w === 0 ? null : Math.sign(v) === w;
        const dir = v > 0.02 ? m.pos.toLowerCase() : v < -0.02 ? m.neg.toLowerCase() : 'neither way';
        svg += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw}" height="${h.toFixed(1)}" rx="3" class="ba-bar ${v >= 0 ? 'pos' : 'neg'}"/>`
          + `<text x="${(x + bw / 2).toFixed(1)}" y="${(mid + rowH / 2 - 2).toFixed(1)}" text-anchor="middle" class="ba-want">${w > 0 ? '▲' : w < 0 ? '▼' : '·'}</text>`
          + `<rect x="${(x - 6).toFixed(1)}" y="${y0 + 8}" width="${bw + 12}" height="${rowH - 8}" class="bx-col" data-tip="${esc(`<b>${cmdLabel(c)} · goal at ${lab(i)}</b>Pulls ${dir} (${v.toFixed(2)})<span>${w === 0 ? 'Either way is fine here' : `Should turn ${(w > 0 ? m.pos : m.neg).toLowerCase()}: ${ok ? 'learned' : 'not yet'}`}</span>`)}"/>`;
      });
    });
    svg += order.map((i, k) => `<text x="${(l + step * k + step / 2).toFixed(1)}" y="${H - b + 18}" text-anchor="middle" class="bx-ax">${lab(i)}</text>`).join('')
      + `<text x="${(l + W - r) / 2}" y="${H - 2}" text-anchor="middle" class="bx-ax">${bear ? 'Where the goal is, relative to heading' : 'Where the target is, relative to the cursor'}</text>`;
    const rows = []; P.commands.forEach((c, ci) => order.forEach((i) => rows.push([`${cmdLabel(c)}, ${lab(i)}`, P.pull[ci][i].toFixed(2), want(ci, i) > 0 ? m.pos : want(ci, i) < 0 ? m.neg : 'Either'])));
    return `<div class="bx-plot"><svg viewBox="0 0 ${W} ${H}" class="bx-svg" role="img" aria-label="Learned pull for each goal direction and command; bars above the line pull ${esc(m.pos.toLowerCase())}, below pull ${esc(m.neg.toLowerCase())}; triangles show the right answer">${svg}</svg><div class="bx-tip" hidden></div></div>
      <p class="fine">Bars above the line pull ${esc(m.pos.toLowerCase())}, below pull ${esc(m.neg.toLowerCase())}. ▲ or ▼ under each bar is the right answer; a bar on the same side means it has learned that direction.</p>
      ${table(['Command and goal', 'Pull', 'Right answer'], rows)}`;
  }

  /* ══ tab: experiments ══ */
  const runBtn = (p, label) => BA.run ? (BA.run.p === p ? `<div class="bx-prog" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(BA.run.f * 100)}" aria-label="${label} progress"><i id="ba-prog-${p}" style="width:${Math.round(BA.run.f * 100)}%"></i></div><button class="btn ghost sm" data-act="ba-abort">Stop</button>` : `<button class="btn" disabled>${label}</button>`) : `<button class="btn" data-act="ba-run" data-p="${p}" ${BA.sess ? '' : 'disabled'}>${label}</button>`;
  function expTab() {
    const R = load(), def = bodyDef(), rr = ((R.rules || {})[BA.body]) || [], fg = ((R.forgetting || {})[BA.body]) || [], dv = ((R.development || {})[BA.body]) || null, c = def.manifest.commands;
    return `<p class="small muted">Experiments run on fresh brains with the ${esc(def.name.toLowerCase())} body, faster than real time, while the live lab pauses. Switch bodies in the learning lab. Results stay in this browser.</p>
      <section class="card"><div class="card-h"><h2>1 · Which rules matter?</h2></div>
        <p class="small">Trains a brain to ${esc(cmdLabel(c[0]).toLowerCase())} for 40 simulated seconds with all six rules, then again with each rule switched off in turn, on three seeds each, and tests it for 10 seconds with learning frozen. Takes about 20 seconds.</p>
        <div class="st-go">${runBtn('rules', rr.length ? 'Run again' : 'Run the comparison')}</div>
        ${rr.length ? rulesChart(rr) : ''}</section>
      <section class="card"><div class="card-h"><h2>2 · Does it forget?</h2></div>
        <p class="small">Learning something new can wipe out something old: neural networks are known for this "catastrophic forgetting".${cite('mcc', 'source')} Two identical brains learn to ${esc(cmdLabel(c[0]).toLowerCase())} for a minute, then to ${esc(cmdLabel(c[1]).toLowerCase())} for a minute. One shares every synapse between the two commands. The other uses command gating, silencing the neurons that prefer the other command, an idea from research on context-dependent gating.${cite('masse', 'source')} Takes about 10 seconds.</p>
        <div class="st-go">${runBtn('forgetting', fg.length ? 'Run again' : 'Run with twins')}</div>
        ${fg.length ? forgetChart(fg, c) : ''}</section>
      <section class="card"><div class="card-h"><h2>3 · Growing up</h2></div>
        <p class="small">One brain goes through five phases, training to ${esc(cmdLabel(c[0]).toLowerCase())} for 30 seconds in each: born with every possible synapse and slow wiring, a high-plasticity critical period, pruning of the weakest half, myelination that speeds signals up, then consolidation, which tags the strongest synapses so they stop changing.${cite('frey', 'tagging')} A twin trains for the same total time only as an adult. Takes about 10 seconds.</p>
        <div class="st-go">${runBtn('development', dv ? 'Run again' : 'Grow a brain')}</div>
        ${dv ? devChart(dv) : ''}
        <h3 class="ba-h3">The human timeline</h3>
        <div class="tbl-wrap"><table class="tbl compact"><caption class="sr">The model's phases next to human brain development</caption><thead><tr><th scope="col">Phase in the model</th><th scope="col">In a human brain</th></tr></thead><tbody>
          <tr><th scope="row">Newborn: every synapse</th><td class="small">Synapses are overproduced in infancy, then eliminated. Timing differs by region: earlier in hearing areas, later in the prefrontal cortex.${cite('hutt', 'source')}</td></tr>
          <tr><th scope="row">Infant: critical period</th><td class="small">Windows of heightened plasticity in early life, best known for vision, when experience shapes circuits most.${cite('hensch', 'source')}</td></tr>
          <tr><th scope="row">Child: pruning</th><td class="small">High synapse density lasts into late childhood or adolescence in some regions before pruning brings it to adult levels.${cite('hutt', 'source')}</td></tr>
          <tr><th scope="row">Adolescent: myelination</th><td class="small">White-matter wiring keeps maturing through adolescence and into adulthood.${cite('lebel', 'source')}</td></tr>
          <tr><th scope="row">Adult: consolidation</th><td class="small">Strengthened synapses can be tagged and stabilised; sleep helps consolidate memories.${cite('frey', 'tagging')}${cite('born', 'sleep')}</td></tr></tbody></table></div>
        <p class="small">See the life stages in the <a href="#atlas">Body atlas</a>.</p></section>
      <p class="fine">Simulated results from a 200-neuron model, not measurements of any brain or any company's system.</p>`;
  }
  const sign = (v) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v)}`;
  const table = (head, rows) => `<details class="bx-tbl"><summary class="small">Show as a table</summary><div class="tbl-wrap"><table class="tbl compact"><thead><tr>${head.map((h) => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c, i) => i ? `<td class="num">${esc(String(c))}</td>` : `<th scope="row">${esc(String(c))}</th>`).join('')}</tr>`).join('')}</tbody></table></div></details>`;
  const barPath = (x, y, w, base) => { const h = Math.max(0, base - y), rad = Math.min(4, h); return `M${x} ${base}V${y + rad}Q${x} ${y} ${x + rad} ${y}H${x + w - rad}Q${x + w} ${y} ${x + w} ${y + rad}V${base}Z`; };

  function rulesChart(runs) {
    const names = runs[0].rows.map((r) => r.name), n = runs.length, avg = names.map((_, i) => E.mean(runs.map((x) => x.rows[i].accuracy))), all = avg[0];
    const W = 600, rowH = 30, l = 196, r = 56, t = 8, b = 34, H = t + rowH * names.length + b, X = (v) => l + v * (W - l - r);
    const bars = names.map((nm, i) => { const y = t + i * rowH + 6, w = X(avg[i]) - l, lbl = i ? `Without ${short(nm).toLowerCase()}` : nm;
      return `<text x="${l - 8}" y="${y + 13}" text-anchor="end" class="bx-lab${i ? ' muted' : ''}">${esc(lbl)}</text><rect x="${l}" y="${y}" width="${Math.max(1, w).toFixed(1)}" height="18" rx="4" class="ba-hbar${i ? '' : ' all'}"/>
        <text x="${(X(avg[i]) + 6).toFixed(1)}" y="${y + 13}" class="bx-lab">${pct(avg[i])}</text>
        <rect x="${l}" y="${y - 6}" width="${W - l - r}" height="${rowH}" class="bx-col" data-tip="${esc(`<b>${lbl}</b>${pct(avg[i])} right on average<span>${n} run${n > 1 ? 's' : ''} × 3 seeds</span>${i ? `<em>${sign(Math.round((avg[i] - all) * 100))} points against all six rules</em>` : ''}`)}"/>`; }).join('');
    const ticks = [0, 0.25, 0.5, 0.75, 1].map((v) => `<line x1="${X(v).toFixed(1)}" x2="${X(v).toFixed(1)}" y1="${t}" y2="${H - b}" class="bx-grid"/><text x="${X(v).toFixed(1)}" y="${H - b + 16}" text-anchor="middle" class="bx-ax">${v * 100}%</text>`).join('');
    const worst = names.map((nm, i) => [nm, avg[i]]).slice(1).sort((a, b2) => a[1] - b2[1]);
    return `<div class="bx-plot"><svg viewBox="0 0 ${W} ${H}" class="bx-svg" role="img" aria-label="Test accuracy with all six rules and with each rule switched off; 50 percent is chance">${ticks}
        <line x1="${X(0.5).toFixed(1)}" x2="${X(0.5).toFixed(1)}" y1="${t}" y2="${H - b}" class="bx-ref"/>${bars}
        <text x="${(l + W - r) / 2}" y="${H - 2}" text-anchor="middle" class="bx-ax">Turned the right way in the test (50% is chance)</text></svg><div class="bx-tip" hidden></div></div>
      <p class="small">Across your <b>${n} run${n > 1 ? 's' : ''}</b>: all six rules reached <b>${pct(all)}</b>. The biggest losses came without ${esc(short(worst[0][0]).toLowerCase())} (${pct(worst[0][1])}) and without ${esc(short(worst[1][0]).toLowerCase())} (${pct(worst[1][1])}). Spike timing, traces and reward work as one chain: break any link and the brain cannot learn the task. The slower rules matter less in a 40-second test; their job is keeping long runs stable.</p>
      ${n < 3 ? '<p class="small muted">Run it a few more times: three seeds per run still leave room for luck.</p>' : ''}
      ${table(['Condition', 'Right, mean', 'Runs'], names.map((nm, i) => [i ? `Without ${short(nm).toLowerCase()}` : nm, pct(avg[i]), n * 3]))}`;
  }

  function forgetChart(runs, c) {
    const n = runs.length, m = (tw, k) => E.mean(runs.map((x) => x.twins[tw][k]));
    const groups = [['first_after_first', `${cmdLabel(c[0])}, after learning it`], ['first_after_second', `${cmdLabel(c[0])}, after learning to ${cmdLabel(c[1]).toLowerCase()}`], ['second_after_second', `${cmdLabel(c[1])}, after learning it`]];
    const tw = [['shared', 'Shared synapses', 's2'], ['gated', 'Command gating', 's1']];
    const W = 600, H = 250, l = 44, t = 22, r = 12, b = 52, Y = (v) => t + (1 - v) * (H - t - b), base = Y(0), gw = (W - l - r) / 3, bw = 40;
    let svg = [0, 0.5, 1].map((v) => `<line x1="${l}" x2="${W - r}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}" class="bx-grid"/><text x="${l - 6}" y="${(Y(v) + 3.5).toFixed(1)}" text-anchor="end" class="bx-ax">${v * 100}%</text>`).join('');
    groups.forEach(([k, lbl], gi) => {
      const gx = l + gi * gw, words = lbl.split(', ');
      svg += `<text x="${(gx + gw / 2).toFixed(1)}" y="${H - b + 16}" text-anchor="middle" class="bx-ax">${esc(words[0])}</text><text x="${(gx + gw / 2).toFixed(1)}" y="${H - b + 30}" text-anchor="middle" class="bx-ax">${esc(words[1] || '')}</text>`;
      tw.forEach(([id, name, s], ti) => { const v = m(id, k), x = gx + gw / 2 - bw - 2 + ti * (bw + 4), y = Y(v);
        svg += `<path d="${barPath(x, y, bw, base)}" class="ba-gbar ${s}"/><text x="${x + bw / 2}" y="${(y - 6).toFixed(1)}" text-anchor="middle" class="bx-lab">${pct(v)}</text>
          <rect x="${x - 2}" y="${t}" width="${bw + 4}" height="${base - t}" class="bx-col" data-tip="${esc(`<b>${name}</b>${lbl}<span>${pct(v)} right, mean of ${n} run${n > 1 ? 's' : ''}</span>`)}"/>`; });
    });
    svg += `<line x1="${l}" x2="${W - r}" y1="${Y(0.5).toFixed(1)}" y2="${Y(0.5).toFixed(1)}" class="bx-ref"/>`;
    const s1 = m('shared', 'first_after_second'), g1 = m('gated', 'first_after_second'), s2 = m('shared', 'second_after_second'), g2 = m('gated', 'second_after_second'), s0 = m('shared', 'first_after_first'), g0 = m('gated', 'first_after_first');
    return `<ul class="bx-leg"><li><i class="wv-key wv-whoop"></i>Shared synapses</li><li><i class="wv-key wv-oura"></i>Command gating</li></ul>
      <div class="bx-plot"><svg viewBox="0 0 ${W} ${H}" class="bx-svg" role="img" aria-label="Test accuracy for each twin: the first command after learning it, the first command after learning the second, and the second command; dashed line at 50 percent chance">${svg}</svg><div class="bx-tip" hidden></div></div>
      <p class="small">Across your <b>${n} run${n > 1 ? 's' : ''}</b>: with shared synapses, "${esc(cmdLabel(c[0]).toLowerCase())}" went from <b>${pct(s0)}</b> to <b>${pct(s1)}</b> after the second lesson, and "${esc(cmdLabel(c[1]).toLowerCase())}" reached <b>${pct(s2)}</b>: the two commands fight over the same synapses. With gating it went from <b>${pct(g0)}</b> to <b>${pct(g1)}</b>, and the new command reached <b>${pct(g2)}</b>. Gating protects most of the old skill, not all of it: slow homeostatic scaling still nudges synapses that are not in use.</p>
      ${n < 3 ? '<p class="small muted">Single runs vary a lot. Run it a few more times to see the average.</p>' : ''}
      ${table(['Test', 'Shared synapses', 'Command gating'], groups.map(([k, lbl]) => [lbl, pct(m('shared', k)), pct(m('gated', k))]))}`;
  }

  function devChart(d) {
    const rows = d.rows, ao = d.adult_only, W = 600, H = 210, l = 56, t = 18, r = 12, b = 40, n = rows.length + 1, step = (W - l - r) / n, bw = 40;
    const top = Math.max(...rows.map((x) => x.events_per_s), ao.events_per_s || 0) * 1.12, Y = (v) => t + (1 - v / top) * (H - t - b), base = Y(0);
    const items = rows.map((x) => [x.name, x]).concat([['Adult only', ao]]);
    const ev = items.map(([nm, x], i) => { const cx = l + step * i + (step - bw) / 2, y = Y(x.events_per_s);
      return `<path d="${barPath(cx, y, bw, base)}" class="ba-gbar ${i === rows.length ? 'ref' : 's1'}"/><text x="${cx + bw / 2}" y="${(y - 6).toFixed(1)}" text-anchor="middle" class="bx-lab">${(x.events_per_s / 1000).toFixed(1)}k</text>
        <text x="${cx + bw / 2}" y="${H - b + 16}" text-anchor="middle" class="bx-ax">${esc(nm)}</text>
        <rect x="${cx - 8}" y="${t}" width="${bw + 16}" height="${base - t}" class="bx-col" data-tip="${esc(`<b>${nm}</b>${x.events_per_s.toLocaleString()} synaptic events a second<span>${x.synapses.toLocaleString()} synapses${x.tagged ? `, ${x.tagged} tagged` : ''}</span><span>Right ${pct(x.accuracy)} · reaction ${x.reaction_ms == null ? '—' : `${x.reaction_ms} ms`}</span>`)}"/>`; }).join('');
    const grid = [0, top / 2].map((v) => `<line x1="${l}" x2="${W - r}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}" class="bx-grid"/><text x="${l - 6}" y="${(Y(v) + 3.5).toFixed(1)}" text-anchor="end" class="bx-ax">${(v / 1000).toFixed(0)}k</text>`).join('');
    const A = rows[rows.length - 1], first = rows[0], gap = (ao.accuracy || 0) - A.accuracy, work = Math.round((100 * A.events_per_s) / Math.max(1, ao.events_per_s));
    const verdict = gap > 0.05 ? `a little less skill (${Math.round(gap * 100)} points lower) for about ${work}% of the work` : gap < -0.05 ? `in this run more skill as well, for about ${work}% of the work` : `similar skill for about ${work}% of the work`;
    return `<div class="bx-plot"><svg viewBox="0 0 ${W} ${H}" class="bx-svg" role="img" aria-label="Synaptic events per second after each phase of growing up, and for a twin trained only as an adult">${grid}${ev}
        <text x="${(l + W - r) / 2}" y="${H - 2}" text-anchor="middle" class="bx-ax">Synaptic events per second after each phase (the work the network does)</text></svg><div class="bx-tip" hidden></div></div>
      <p class="small">Pruning halved the synapses (${first.synapses.toLocaleString()} to ${A.synapses.toLocaleString()}) and myelination cut the average signal delay from ${first.mean_delay_ms} to ${A.mean_delay_ms} ms. The grown-up brain turned the right way <b>${pct(A.accuracy)}</b> of the time using <b>${A.events_per_s.toLocaleString()}</b> synaptic events a second; the adult-only twin reached <b>${pct(ao.accuracy)}</b> with <b>${ao.events_per_s.toLocaleString()}</b>. In this model, growing up does not reliably make the brain more skilled than plain adult training. What it buys is efficiency: ${verdict}.</p>
      ${table(['Phase', 'Synapses', 'Tagged', 'Mean delay (ms)', 'Plasticity', 'Right', 'Events per s', 'Reaction (ms)'], items.map(([nm, x]) => [nm, x.synapses, x.tagged || 0, x.mean_delay_ms == null ? '—' : x.mean_delay_ms, x.plasticity == null ? '0.4' : x.plasticity, pct(x.accuracy), x.events_per_s, x.reaction_ms == null ? '—' : x.reaction_ms]))}`;
  }

  /* ══ tab: API ══ */
  const API_SAMPLE = `const brain = OS.brain;                          // version ${E && E.api ? E.api.version : '1.0'}
brain.bodies();                                   // forager, tracker, and any you register

const s = await brain.open({ body: 'forager' });  // seed, speed and rules are optional
s.on('catch', (e) => console.log('reached the light at', e.t_ms));
s.command('flee');                                // switch goal; each body lists its commands
s.set({ rules: { reward: false }, gating: true, speed: 4 });
s.stats();       // accuracy, dopamine, surprise, eligibility, synaptic events…
s.policy();      // what each command has learned, per direction
const r = await s.run('forgetting');              // or 'rules', 'development'
s.close();`;
  const PLUGIN = `OS.brain.registerBody({
  id: 'line-bot', name: 'Line-following robot', kind: 'robot',   // 'simulated' or 'robot' only
  manifest: {
    sensors:  [{ id: 'line', kind: 'scalar' }],                 // or 'bearing' (an angle)
    motors:   [{ id: 'steer', kind: 'opponent', neg: 'Left', pos: 'Right' }],
    commands: ['seek']
  },
  create(rand) {           // called once per session
    return {
      reset() {}, sense: () => ({ line: { value: readLineSensor() } }),
      act(m, dt) { setSteering(m.steer); },                     // m.steer is −1…1
      reward: (cmd) => progressSinceLastCall(),                  // better than before: positive
      want: (cmd) => 0, score: () => ({}), state: () => ({})
    };
  }
});`;
  function apiTab() {
    const M = [['bodies()', 'Lists bodies and their manifests.'], ['registerBody(plugin)', 'Adds a body: a manifest plus create(). Only kind "simulated" or "robot"; anything worn by or attached to a person is refused.'],
      ['open({ body, seed, speed, rules, gating })', 'Starts a brain sized from the body\'s manifest and runs it in real time (speed 0.25–16×).'], ['session.info()', 'Body, manifest, command, rules, gating, neurons per region, synapses.'],
      ['session.command(name)', 'Switches the goal, e.g. "seek" or "flee".'], ['session.set({ speed, paused, plasticity, gating, rules, phase, reset_learning, reset_body })', 'Changes how the brain runs; phase applies a growing-up step.'],
      ['session.advance({ ms })', 'Runs a paused session for ms of simulated time at full speed.'], ['session.stats()', 'Accuracy, score, motor output, dopamine, surprise, eligibility, BCM threshold, scaling, synaptic events.'],
      ['session.recent({ ms })', 'Recent spikes by row with region ranges, and the body\'s state, for live views.'], ['session.policy()', 'For each command and direction bin, the learned pull between the two motor pools.'],
      ['session.run(protocol, { seed, signal })', "Runs 'rules', 'forgetting' or 'development' on fresh brains; emits progress; accepts an AbortSignal."], ['session.on(type, fn) / off', 'Events: rate (each second), command, state, progress, result, error, plus body events such as catch, escape, caught.']];
    return `<section class="card"><div class="card-h"><h2>OS.brain</h2><span class="muted small">One brain, any body that ships a manifest</span></div>
        <pre class="bci-code"><code>${esc(API_SAMPLE)}</code></pre>
        <p class="small">Times are simulated milliseconds since the session opened. Errors are thrown as <code>OS.brain.Error</code> with a <code>code</code>: ${OS.brain.errors.map((c) => `<code>${c}</code>`).join(', ')}.</p></section>
      <div class="grid g-2">
        <section class="card"><div class="card-h"><h2>Try it</h2><span class="muted small">${BA.sess ? `Live session ${BA.sess.id}` : 'Starting a session…'}</span></div>
          <div class="bx-try">${[['info', 'info()'], ['stats', 'stats()'], ['cmd', "command('flee')"], ['policy', 'policy()'], ['noreward', 'set({ rules: { reward: false } })'], ['person', "registerBody({ kind: 'wearable' })"]].map(([k, l]) => `<button class="btn ghost sm" data-act="ba-try" data-k="${k}" ${BA.sess ? '' : 'disabled'}><code>${esc(l)}</code></button>`).join('')}</div>
          <pre class="bci-con" id="ba-out" aria-live="polite">${esc(BA.tries.join('\n\n')) || 'Results appear here.'}</pre></section>
        <section class="card"><div class="card-h"><h2>Live events</h2><span class="muted small">Newest first</span></div><pre class="bci-con" id="ba-con" aria-live="off">${esc(BA.con.map((m) => JSON.stringify(m)).join('\n'))}</pre></section></div>
      <section class="card"><div class="card-h"><h2>Methods</h2></div><div class="tbl-wrap"><table class="tbl compact"><caption class="sr">OS.brain methods</caption><thead><tr><th scope="col">Call</th><th scope="col">What it does</th></tr></thead>
        <tbody>${M.map(([c, d]) => `<tr><th scope="row"><code>${esc(c)}</code></th><td class="small">${esc(d)}</td></tr>`).join('')}</tbody></table></div></section>
      <div class="grid g-2">
        <section class="card"><div class="card-h"><h2>A body is a manifest and a plugin</h2></div><pre class="bci-code small"><code>${esc(PLUGIN)}</code></pre></section>
        <section class="card"><div class="card-h"><h2>What the brain builds from a manifest</h2></div><ul class="small bc-ref">
          <li>Each learnable sensor: 8 tuned groups of 6 sensory neurons, and 8 groups of 8 association neurons.</li>
          <li>Each reflex sensor (a bearing marked <code>reflex</code>): 8 groups of 3 neurons wired straight to the motor pools, away from the side that fires. Reflexes never learn.</li>
          <li>Each command: 6 neurons; association neurons each prefer one command.</li>
          <li>Each motor: two pools of 12 neurons that inhibit each other; the output is their difference, −1 to 1.</li>
          <li>Your <code>reward(cmd)</code> becomes dopamine after the brain subtracts what it has come to expect.</li></ul>
          <p class="fine">Myo ships no plugin for any company's robot. A learning controller is never connected to anything on a person: kinds such as wearable, implant, prosthesis and exoskeleton are refused.</p></section></div>`;
  }

  /* ══ tab: limits and sources ══ */
  function limitsTab() {
    return `<div class="grid g-2">
        <section class="card"><div class="card-h"><h2>What this model can show</h2></div><ul class="small bc-ref"><li>That local rules alone, with no backpropagation, can learn a simple steering skill in under a minute.</li><li>Why each rule exists, by switching it off.</li><li>How shared synapses cause forgetting, and one way to prevent it.</li><li>How pruning trades synapses for efficiency.</li></ul></section>
        <section class="card"><div class="card-h"><h2>What it cannot</h2></div><ul class="small bc-ref"><li>About 200 neurons cannot show what a network of a million can do, or cannot.</li><li>The tasks are tiny: one direction, two commands. Real robots need vision, balance and planning.</li><li>Its parameters were tuned so the demonstrations work; other settings learn worse.</li><li>Event counts are not energy measurements, and nothing here runs on neuromorphic hardware.</li></ul></section>
        <section class="card"><div class="card-h"><h2>Hype check</h2></div><ul class="small bc-ref"><li>Spiking networks are not yet competitive with deep learning on most benchmarks.</li><li>Company figures, including neuron counts and power targets, are their own claims until independently tested.</li><li>"Learns like a brain" describes the rules, not intelligence or awareness.</li></ul></section>
        <section class="card"><div class="card-h"><h2>Myo's boundaries</h2></div><ul class="small bc-ref"><li>Everything here is a simulation in your browser.</li><li>OS.brain refuses bodies worn by, attached to or implanted in a person. Myo never stimulates or moves a person.</li><li>Myo is not affiliated with OSCEN or any company named here, and uses none of their code, data or logos.</li><li>Education software, not medical advice, and not a test of your brain.</li></ul></section></div>
      <section class="card"><div class="card-h"><h2>Sources</h2></div><ol class="ai-src">${Object.keys(SRC).map((k) => `<li><a href="${SRC[k][1]}" target="_blank" rel="noopener">${esc(SRC[k][0])}<span class="sr"> (opens a new tab)</span></a>${SRC[k][2] ? ` <span class="muted small">· ${esc(SRC[k][2])}</span>` : ''}</li>`).join('')}</ol></section>`;
  }

  /* ── live drawing: world, raster, learning curve ── */
  function colors() { const cs = getComputedStyle(document.documentElement); const g = (n, d) => (cs.getPropertyValue(n) || d).trim() || d; return { fg: g('--fg', '#1f2a44'), muted: g('--muted', '#6b7280'), line: g('--line', '#e5e7eb'), card2: g('--card-2', '#f3f4f6'), accent: g('--accent', '#7c5cff'), left: g('--wv-oura', '#2a78d6'), right: g('--wv-whoop', '#d9711c'), da: g('--wv-health', '#0f8a68') }; }
  function fit(c, h) { const r = window.devicePixelRatio || 1, w = c.clientWidth; if (!w) return null; if (c.width !== Math.round(w * r) || c.height !== Math.round(h * r)) { c.width = Math.round(w * r); c.height = Math.round(h * r); } const x = c.getContext('2d'); x.setTransform(r, 0, 0, r, 0, 0); x.clearRect(0, 0, w, h); return { x, w, h }; }
  function drawWorld(C, rec) {
    const c = document.getElementById('ba-world'); if (!c) return; const s = rec.body;
    if (BA.body === 'forager') {
      const R = fit(c, c.clientWidth); if (!R) return; const { x, w } = R, pad = 6, S = w - 2 * pad, P = (u, v) => [pad + u * S, pad + v * S];
      x.fillStyle = C.card2; x.fillRect(pad, pad, S, S); x.strokeStyle = C.line; x.lineWidth = 1; x.strokeRect(pad + 0.5, pad + 0.5, S - 1, S - 1);
      x.setLineDash([3, 4]); x.strokeRect(pad + 0.14 * S, pad + 0.14 * S, S * 0.72, S * 0.72); x.setLineDash([]);
      x.strokeStyle = C.muted; x.globalAlpha = 0.5; x.lineWidth = 1.5; x.beginPath(); s.trail.forEach(([u, v], i) => { const [a, b] = P(u, v); if (i) x.lineTo(a, b); else x.moveTo(a, b); }); x.stroke(); x.globalAlpha = 1;
      const [lx, ly] = P(s.tx, s.ty), [cx, cy] = P(s.x, s.y), fl = Math.max(0, 1 - (performance.now() - BA.flash) / 600);
      x.fillStyle = C.accent; x.globalAlpha = 0.18; x.beginPath(); x.arc(lx, ly, 18, 0, 7); x.fill(); x.globalAlpha = 1; x.beginPath(); x.arc(lx, ly, 7, 0, 7); x.fill();
      if (fl) { x.strokeStyle = C.accent; x.globalAlpha = fl; x.lineWidth = 2; x.beginPath(); x.arc(cx, cy, 14 + 20 * (1 - fl), 0, 7); x.stroke(); x.globalAlpha = 1; }
      x.strokeStyle = C.muted; x.setLineDash([2, 4]); x.beginPath(); x.moveTo(cx, cy); x.lineTo(lx, ly); x.stroke(); x.setLineDash([]);
      x.save(); x.translate(cx, cy); x.rotate(s.h); x.fillStyle = C.fg; x.beginPath(); x.moveTo(11, 0); x.lineTo(-7, 6.5); x.lineTo(-4, 0); x.lineTo(-7, -6.5); x.closePath(); x.fill(); x.restore();
    } else {
      const H = 200, R = fit(c, H); if (!R) return; const { x, w } = R, l = 12, X = (v) => l + ((v + 1) / 2) * (w - 2 * l), top = 30;
      const hist = s.trail || [];   // kept by the body in simulated time, so the trace is smooth at any frame rate or speed
      x.strokeStyle = C.line; x.lineWidth = 2; x.beginPath(); x.moveTo(l, 16); x.lineTo(w - l, 16); x.stroke();
      const line = (k, col) => { x.strokeStyle = col; x.lineWidth = 2; x.beginPath(); for (let i = hist.length - 1, y = top; i >= 0; i--, y += (H - top - 4) / 140) { const px = X(hist[i][k]); if (i === hist.length - 1) x.moveTo(px, y); else x.lineTo(px, y); } x.stroke(); };
      line(1, C.accent); line(0, C.fg);
      x.fillStyle = C.accent; x.beginPath(); x.arc(X(s.q), 16, 7, 0, 7); x.fill(); x.fillStyle = C.fg; x.fillRect(X(s.p) - 3, 6, 6, 20);
      x.fillStyle = C.muted; x.font = '11px ui-monospace, monospace'; x.fillText('target', Math.min(w - 50, X(s.q) + 10), 12); x.fillText('↓ older', w - 52, H - 6);
    }
  }
  function draw() {
    BA.raf = requestAnimationFrame(draw);
    if (++BA.frame % 3) return;
    const S = BA.sess; if (!S || location.hash.slice(1) !== 'brainai' || BA.tab !== 'lab') return;
    const rc = document.getElementById('ba-raster'); if (!rc) return;
    const C = colors(), rec = S.recent({ ms: 2000 }), now = rec.t_ms, lab = 86, H = 236, top = 4, rows = rec.n_rows, rh = (H - top - 18) / rows;
    drawWorld(C, rec);
    const R = fit(rc, H); if (!R) return; const { x, w } = R, X = (t) => lab + ((t - (now - 2000)) / 2000) * (w - lab - 4);
    const RG = [['sensory', 'Sensory'], ['command', 'Command'], ['association', 'Association'], ['motor', 'Motor'], ['dopamine', 'Dopamine']];
    x.font = '11px ui-monospace, SFMono-Regular, Menlo, monospace'; x.textBaseline = 'middle';
    RG.forEach(([k, name], i) => { const [a, b] = rec.rows[k], y0 = top + a * rh, y1 = top + b * rh; if (i % 2) { x.fillStyle = C.card2; x.fillRect(lab, y0, w - lab - 4, y1 - y0); } x.fillStyle = C.muted; x.fillText(name, 2, (y0 + y1) / 2); x.strokeStyle = C.line; x.beginPath(); x.moveTo(lab, Math.round(y1) + 0.5); x.lineTo(w - 4, Math.round(y1) + 0.5); x.stroke(); });
    x.textBaseline = 'alphabetic'; x.fillStyle = C.muted; [0, 1, 2].forEach((s2) => x.fillText(s2 ? `−${s2} s` : 'now', Math.min(w - 30, Math.max(lab, X(now - s2 * 1000) - 10)), H - 3));
    const [m0, m1] = rec.rows.motor, half = m0 + (m1 - m0) / 2, [d0] = rec.rows.dopamine, hh = Math.max(1, rh);
    const paint = (col, test) => { x.fillStyle = col; rec.spikes.forEach(([t, n]) => { if (test(n)) x.fillRect(Math.round(X(t)), top + n * rh, 1.5, hh); }); };
    x.globalAlpha = 0.8; paint(C.fg, (n) => n < m0); paint(C.left, (n) => n >= m0 && n < half); paint(C.right, (n) => n >= half && n < m1); paint(C.da, (n) => n >= d0); x.globalAlpha = 1;
    BA.rasterX = { lab, w, top, rh, now, rows: rec.rows };
    drawCurve(C);
  }
  function drawCurve(C) {
    const c = document.getElementById('ba-curve'); if (!c) return; const H = 180, R = fit(c, H); if (!R) return;
    const { x, w } = R, l = 38, r = 8, t = 10, b = 24, pts = BA.curve, t1 = Math.max(30, pts.length ? pts[pts.length - 1].t : 0), t0 = Math.max(0, t1 - 300);
    const X = (s) => l + ((s - t0) / (t1 - t0)) * (w - l - r), Y = (v) => t + (1 - v) * (H - t - b);
    x.strokeStyle = C.line; x.fillStyle = C.muted; x.font = '11px ui-monospace, monospace'; x.lineWidth = 1;
    [0, 0.5, 1].forEach((v) => { x.beginPath(); x.moveTo(l, Math.round(Y(v)) + 0.5); x.lineTo(w - r, Math.round(Y(v)) + 0.5); x.stroke(); x.fillText(`${v * 100}%`, 2, Y(v) + 4); });
    x.fillText(`${Math.round(t0)} s`, l, H - 6); x.fillText(`${Math.round(t1)} s`, w - r - 36, H - 6);
    x.setLineDash([4, 4]); x.strokeStyle = C.muted; x.beginPath(); x.moveTo(l, Y(0.5)); x.lineTo(w - r, Y(0.5)); x.stroke();
    BA.marks.forEach((m) => { if (m.t <= t0 || m.t > t1) return; x.beginPath(); x.moveTo(X(m.t), t); x.lineTo(X(m.t), H - b); x.stroke(); x.fillText(cmdLabel(m.cmd).split(' ')[0], X(m.t) + 3, t + 10); });
    x.setLineDash([]);
    const vis = pts.filter((p) => p.t >= t0); if (vis.length > 1) { x.strokeStyle = C.left; x.lineWidth = 2; x.lineJoin = 'round'; x.beginPath(); vis.forEach((p, i) => { if (i) x.lineTo(X(p.t), Y(p.a)); else x.moveTo(X(p.t), Y(p.a)); }); x.stroke(); }
    const last = vis[vis.length - 1]; if (last) { x.fillStyle = C.left; x.beginPath(); x.arc(X(last.t), Y(last.a), 4, 0, 7); x.fill(); }
    BA.curveX = { l, r, t, b, w, H, t0, t1 };
  }

  /* ── tooltips: SVG charts by data-tip, canvases by position ── */
  function onMove(ev) {
    const plot = ev.target.closest && ev.target.closest('.bx-plot'); if (!plot || !plot.closest('.ba')) return;
    const tip = plot.querySelector('.bx-tip'), box = plot.getBoundingClientRect(), px = ev.clientX - box.left, py = ev.clientY - box.top;
    if (plot.dataset.kind === 'raster') {
      const R = BA.rasterX; if (!R) return; const row = Math.floor((py - R.top) / R.rh); if (px < R.lab || row < 0) { tip.hidden = true; return; }
      const reg = Object.entries(R.rows).find(([, [a, b]]) => row >= a && row < b); if (!reg) { tip.hidden = true; return; }
      const name = { sensory: 'Sensory', command: 'Command', association: 'Association', motor: 'Motor', dopamine: 'Dopamine' }[reg[0]], n = reg[1][1] - reg[1][0];
      tip.innerHTML = `<b>${name}</b><span>${n} neurons</span><em>${((R.now - (R.now - 2000 + ((px - R.lab) / (R.w - R.lab - 4)) * 2000)) / 1000).toFixed(1)} s ago</em>`;
    } else if (plot.dataset.kind === 'curve') {
      const K = BA.curveX; if (!K || !BA.curve.length || px < K.l) { tip.hidden = true; return; }
      const s = K.t0 + ((px - K.l) / (K.w - K.l - K.r)) * (K.t1 - K.t0); let best = null; BA.curve.forEach((p) => { if (!best || Math.abs(p.t - s) < Math.abs(best.t - s)) best = p; });
      tip.innerHTML = `<b>${Math.round(best.t)} s</b><span>${pct(best.a)} the right way</span><em>${esc(cmdLabel(best.cmd))}, last 10 s</em>`;
    } else {
      const el = ev.target.closest('[data-tip]'); if (!el) { tip.hidden = true; return; } tip.innerHTML = el.dataset.tip;
    }
    tip.hidden = false; const tw = tip.offsetWidth, x = px + 14; tip.style.left = `${Math.max(0, x + tw > box.width ? x - tw - 28 : x)}px`; tip.style.top = `${Math.max(0, py - 10)}px`;
  }
  function onLeave(ev) { const plot = ev.target.closest && ev.target.closest('.bx-plot'); if (!plot || plot.contains(ev.relatedTarget)) return; const tip = plot.querySelector('.bx-tip'); if (tip) tip.hidden = true; }

  /* ── register ── */
  OS.register('brainai', {
    title: 'Brain-inspired AI', icon: 'neural',
    render() {
      if (!E || !OS.brain) return `${OS.ui.head('Brain-inspired AI', 'Brain-inspired AI', '')}<section class="card"><p>The spiking brain engine did not load. Reload the page.</p></section>`;
      const body = BA.tab === 'lab' ? labTab() : BA.tab === 'exp' ? expTab() : BA.tab === 'api' ? apiTab() : BA.tab === 'limits' ? limitsTab() : aboutTab();
      return `${OS.ui.head('Science · spiking neural networks', 'Brain-inspired AI', 'How AI built from spiking neurons learns the way synapses do, a small brain you can teach live, and the Myo Brain API.')}
        <div class="ba bx"><div class="seg kt-tabs" role="tablist" aria-label="Brain-inspired AI">${TABS.map(([k, l]) => `<button role="tab" aria-selected="${BA.tab === k}" data-act="ba-tab" data-t="${k}">${l}</button>`).join('')}</div>${body}
        <p class="fine">Simulation and education. Myo is not affiliated with any company named here, and nothing here drives anything on a person.</p></div>`;
    },
    mount(root) {
      if (!E || !OS.brain) return;
      ensureSession();
      if (!BA.raf) BA.raf = requestAnimationFrame(draw);
      root.addEventListener('pointermove', onMove); root.addEventListener('pointerout', onLeave);
      if (BA.stats) setTimeout(paintStats, 0);
      return () => {
        root.removeEventListener('pointermove', onMove); root.removeEventListener('pointerout', onLeave);
        if (location.hash.slice(1) !== 'brainai') { cancelAnimationFrame(BA.raf); BA.raf = 0; if (BA.run && BA.run.ac) BA.run.ac.abort(); closeSession(); }
      };
    }
  });

  OS.act('ba-tab', (el) => { BA.tab = TABS.some(([k]) => k === el.dataset.t) ? el.dataset.t : 'about'; OS.render(); window.scrollTo(0, 0); const m = document.getElementById('main'); if (m) m.scrollTop = 0; });
  OS.act('ba-body', (el) => { const b = el.dataset.b === 'tracker' ? 'tracker' : 'forager'; if (b === BA.body || BA.run) return; BA.body = b; BA.con = []; BA.tries = []; closeSession(); OS.render(); });
  OS.act('ba-cmd', (el) => { if (!BA.sess) return; try { BA.sess.command(el.dataset.c); BA.marks.push({ t: BA.sess.info().t_ms / 1000, cmd: el.dataset.c }); OS.render(); } catch (e) { OS.toast(e.message); } });
  OS.change('ba-rule', (el) => { if (BA.sess) BA.sess.set({ rules: { [el.dataset.r]: el.checked } }); });
  OS.change('ba-gate', (el) => { if (BA.sess) BA.sess.set({ gating: el.checked }); });
  OS.change('ba-plastic', (el) => { if (BA.sess) BA.sess.set({ plasticity: el.checked }); });
  OS.change('ba-speed', (el) => { BA.speed = +el.value || 1; if (BA.sess) BA.sess.set({ speed: BA.speed }); });
  OS.act('ba-pause', () => { if (!BA.sess) return; BA.sess.set({ paused: !BA.sess.info().paused }); OS.render(); });
  OS.act('ba-reset', () => { if (!BA.sess) return; BA.sess.set({ reset_learning: true }); BA.curve = []; BA.marks = [{ t: BA.sess.info().t_ms / 1000, cmd: BA.sess.info().command }]; OS.toast('Learning reset: synapses are back to where they started'); OS.render(); });
  OS.act('ba-run', async (el) => {
    const p = el.dataset.p; if (!BA.sess || BA.run || !['rules', 'forgetting', 'development'].includes(p)) return;
    const ac = new AbortController(), body = BA.body, R = load(), ck = `${p}:${body}`, cnt = ((R.count || {})[ck]) || 0, seed = { rules: 31, forgetting: 11, development: 21 }[p] + cnt * (p === 'rules' ? 3 : 1);
    BA.run = { p, f: 0, ac };
    const off = BA.sess.on('progress', (m) => { if (!BA.run) return; BA.run.f = m.fraction; const bar = document.getElementById(`ba-prog-${p}`); if (bar) { bar.style.width = `${Math.round(m.fraction * 100)}%`; bar.parentElement.setAttribute('aria-valuenow', Math.round(m.fraction * 100)); } });
    OS.render();
    try {
      const res = await BA.sess.run(p, { seed, signal: ac.signal });
      store((d) => { d.count = d.count || {}; d.count[ck] = cnt + 1; d[p] = d[p] || {}; if (p === 'development') d[p][body] = res; else d[p][body] = (d[p][body] || []).concat([res]).slice(-30); });
      OS.toast(p === 'rules' ? 'Comparison finished' : p === 'forgetting' ? 'Twin run finished' : 'The brain has grown up');
    } catch (e) { if (e.code !== 'aborted') OS.toast(e.message); } finally { off(); BA.run = null; if (location.hash.slice(1) === 'brainai') OS.render(); }
  });
  OS.act('ba-abort', () => { if (BA.run) BA.run.ac.abort(); });
  OS.act('ba-try', (el) => {
    const S = BA.sess; if (!S) return; const k = el.dataset.k;
    const call = { info: 's.info()', stats: 's.stats()', cmd: "s.command('flee')", policy: 's.policy()', noreward: 's.set({ rules: { reward: false } })', person: "OS.brain.registerBody({ id: 'my-suit', kind: 'wearable', … })" }[k];
    let out;
    try {
      const r = k === 'info' ? S.info() : k === 'stats' ? S.stats() : k === 'cmd' ? S.command(S.info().manifest.commands[1]) : k === 'policy' ? S.policy() : k === 'noreward' ? S.set({ rules: { reward: false } }) : OS.brain.registerBody({ id: 'my-suit', kind: 'wearable', manifest: {}, create() { return {}; } });
      const show = k === 'info' || k === 'noreward' ? { ...r, manifest: `{ ${r.manifest.sensors.length} sensors, ${r.manifest.motors.length} motor, commands: ${r.manifest.commands.join(', ')} }` } : k === 'policy' ? { ...r, pull: r.pull.map((a) => `[${a.map((v) => v.toFixed(2)).join(', ')}]`) } : r;
      out = `> ${call}\n${JSON.stringify(show, null, 1)}`;
      if (k === 'noreward') out += '\n// reward is off now: the brain stops improving. Tick "Reward (dopamine)" in the lab to turn it back on.';
      if (k === 'cmd') BA.marks.push({ t: S.info().t_ms / 1000, cmd: S.info().command });
    } catch (e) { out = `> ${call}\n${e.name} (${e.code}): ${e.message}`; }
    BA.tries.unshift(out); BA.tries = BA.tries.slice(0, 4);
    const pre = document.getElementById('ba-out'); if (pre) pre.textContent = BA.tries.join('\n\n');
  });

  OS.brainaiPage = { status() { const R = load(); let n = 0; ['rules', 'forgetting'].forEach((p) => Object.values(R[p] || {}).forEach((a) => { n += a.length; })); n += Object.keys(R.development || {}).length; return n ? [`${n} simulated experiment${n > 1 ? 's' : ''} run`, 'good'] : null; } };
})();
