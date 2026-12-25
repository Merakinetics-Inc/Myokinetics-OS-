/* ═══ MYO — BIOCOMPUTING: computing with lab-grown neurons, a simulated organoid lab, and the Myo Biocompute API ═══
   What it is   · wetware computing / organoid intelligence in plain words, one remote research platform by the
                  numbers (FinalSpark's Neuroplatform, from its 2024 paper and site, cited), how it sits next to the Myo
                  chip and the BCI lab, and what it means for health
   Organoid lab · a live simulated organoid (js/organoid.js) on 8 electrodes: spike raster, a 30 kHz trace, rates,
                  stimulation (charge-balanced biphasic pulses), simulated dopamine reward, plasticity, speed
   Experiments  · three protocols run on copies of the organoid: stimulus–response threshold, closed-loop reward
                  against a no-reward twin, and read-back (which input was given, by time window). Results stay in this
                  browser; reward runs accumulate so one lucky run never stands alone
   API          · OS.biocompute reference, try-it calls against the live session, event console, adapter contract
   Ethics       · donors and consent, the awareness question, hype check, Myo's boundaries, sources
   Myo is not affiliated with FinalSpark, Cortical Labs or any lab named here and uses no logos or data of theirs. Nothing here
   involves living cells, and nothing stimulates a person. Education and research software, not medical advice. */
(function () {
  'use strict';
  const { esc, icon, pill } = OS;
  const E = window.MyoOrganoid;
  const KEY = 'myo-biocompute';
  const TABS = [['about', 'What it is'], ['lab', 'Organoid lab'], ['exp', 'Experiments'], ['api', 'Biocompute API'], ['ethics', 'Ethics and sources']];
  const BX = { tab: 'about', org: 1, el: 1, amp: 4, ph: 200, pulses: 1, speed: 1, sess: null, opening: null, err: '', last: null, run: null, con: [], raf: 0, frame: 0, off: null, unsub: null, tries: [] };
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
  const store = (fn) => { const p = load(); fn(p); try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* private mode */ } };

  const SRC = {
    fs: ['FinalSpark, home page', 'https://finalspark.com/', 'Read 5 December 2026'],
    np: ['FinalSpark, Neuroplatform page', 'https://finalspark.com/neuroplatform/', 'Read 5 December 2026'],
    cl: ['Cortical Labs, CL1 page', 'https://corticallabs.com/cl1', 'Read 23 December 2026'],
    clc: ['Cortical Labs, Cortical Cloud page', 'https://corticallabs.com/cloud', 'Read 23 December 2026'],
    clapi: ['Hogan D, et al. "CL API: Real-Time Closed-Loop Interactions with Biological Neural Networks." arXiv:2602.11632 (2026)', 'https://arxiv.org/abs/2602.11632', 'Preprint, not peer reviewed'],
    paper: ['Jordan FD, Kutter M, Comby J-M, Brozzi F, Kurtys E. "Open and remotely accessible Neuroplatform for research in wetware computing." Frontiers in Artificial Intelligence 7:1376042 (2024)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11097343/', 'Open access'],
    docs: ['NeuroPlatform documentation (public copy; its README says the current version is available on request)', 'https://github.com/FinalSpark-np/np-docs', ''],
    oi: ['Smirnova L, et al. "Organoid intelligence (OI): the new frontier in biocomputing and intelligence-in-a-dish." Frontiers in Science 1:1017235 (2023)', 'https://doi.org/10.3389/fsci.2023.1017235', 'Open access'],
    bw: ['Cai H, et al. "Brain organoid reservoir computing for artificial intelligence." Nature Electronics 6 (2023)', 'https://www.nature.com/articles/s41928-023-01069-w', ''],
    kg: ['Kagan BJ, et al. "In vitro neurons learn and exhibit sentience when embodied in a simulated game-world." Neuron 110 (2022)', 'https://doi.org/10.1016/j.neuron.2022.09.001', ''],
    iz03: ['Izhikevich EM. "Simple model of spiking neurons." IEEE Transactions on Neural Networks 14(6) (2003)', 'https://doi.org/10.1109/TNN.2003.820440', 'The neuron model in the simulator'],
    iz07: ['Izhikevich EM. "Solving the distal reward problem through linkage of STDP and dopamine signaling." Cerebral Cortex 17(10) (2007)', 'https://doi.org/10.1093/cercor/bhl152', 'The reward rule in the simulator']
  };
  const cite = (k, label) => `<sup class="ai-cite"><a href="${SRC[k][1]}" target="_blank" rel="noopener" title="${esc(SRC[k][0])}">${esc(label)}<span class="sr"> (source, opens a new tab)</span></a></sup>`;
  const org = () => E.ORGS.find((o) => o.id === BX.org) || E.ORGS[0];
  const fmtMs = (ms) => (ms >= 1000 ? `${(ms / 1000).toFixed(1)} s` : `${Math.round(ms)} ms`);

  /* ── session: the page uses the same public API any app would ── */
  async function ensureSession() {
    if (BX.sess || BX.opening || !OS.biocompute) return;
    BX.opening = OS.biocompute.open({ organoid: BX.org, speed: BX.speed }).then((s) => {
      BX.sess = s; BX.opening = null; BX.err = '';
      BX.unsub = s.on('*', (m) => { if (m.type === 'rate' || m.type === 'progress') return; BX.con.unshift(m); BX.con = BX.con.slice(0, 16); paintCon(); });
      if (location.hash.slice(1) === 'biocompute') OS.render();
    }).catch((e) => { BX.opening = null; BX.err = e.message; OS.render(); });
  }
  function closeSession() { if (BX.unsub) BX.unsub(); BX.unsub = null; if (BX.sess) BX.sess.close(); BX.sess = null; }
  function paintCon() { const el = document.getElementById('bx-con'); if (el) el.textContent = BX.con.map((m) => JSON.stringify(m)).join('\n'); }

  /* ── the array map: organoid disc and its 8 electrodes ── */
  function arrayMap(sel, clickable) {
    const cx = 110, cy = 110, R = 92;
    const pos = Array.from({ length: E.NEL }, (_, e) => { const a = (e / E.NEL) * 2 * Math.PI - Math.PI / 2; return [cx + 0.58 * R * Math.cos(a), cy + 0.58 * R * Math.sin(a)]; });
    return `<svg class="bx-map" viewBox="0 0 220 220" role="group" aria-label="Electrode array: an organoid over 8 electrodes${clickable ? '. Choose an electrode to stimulate' : ''}">
      <circle cx="${cx}" cy="${cy}" r="${R}" class="bx-org"/>
      ${pos.map(([x, y], e) => `<g class="bx-el${sel === e + 1 ? ' on' : ''}"${clickable ? ` data-act="bx-el" data-e="${e + 1}" role="button" tabindex="0" aria-pressed="${sel === e + 1}" aria-label="Electrode ${e + 1}"` : ''}>
        <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="15" class="bx-el-glow" id="bx-g${e + 1}"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="9" class="bx-el-pad"/>
        <text x="${x.toFixed(1)}" y="${(y + 3.5).toFixed(1)}" text-anchor="middle" class="bx-el-t">${e + 1}</text></g>`).join('')}
    </svg>`;
  }

  /* ══ tab: what it is ══ */
  function aboutTab() {
    const steps = [['Grow', 'Stem cells, often reprogrammed from donated skin or blood cells, are turned into neurons that clump into 3D brain organoids over weeks.'],
      ['Connect', 'Each organoid sits on a multi-electrode array inside an incubator, fed by microfluidics that swap its nutrient medium.'],
      ['Write', 'Software sends tiny charge-balanced electrical pulses (microamps, for hundreds of microseconds) to chosen electrodes.'],
      ['Read', 'The neurons answer with spikes. Electrodes record them tens of thousands of times a second and software counts them per electrode.'],
      ['Learn', 'Repeated stimulation and rewards, such as dopamine released by a flash of UV light, change the connections between neurons.'],
      ['Decode', 'A read-out turns the spike pattern into an answer. The organoid is the "processor"; ordinary computers do the rest.']];
    const nums = [['16', 'organoids on 4 electrode arrays', 'paper'], ['8', 'electrodes per organoid', 'paper'], ['30 kHz', 'recording, 16-bit', 'paper'], ['100 days', 'longest organoid lifetimes, up from a few hours', 'paper'], ['1,000', 'organoids studied over three years, with 18 TB of recordings (the site now says over 30 TB)', 'paper'], ['Python', 'remote access for research groups, 24/7', 'np']];
    const cmp = [['Myo chip', 'chip', 'Silicon designed to work like spiking neurons (neuromorphic)', 'Concept in Myo'], ['BCI lab', 'bci', 'Reading signals from a person\'s own brain (EEG today)', 'Live in Myo, wellness only'], ['Biocomputing', 'biocompute', 'Computing with living neurons grown in a dish', 'This page: a simulator and an API']];
    return `<section class="card"><div class="card-h"><h2>Computing with living neurons</h2></div>
        <p>Biocomputing, also called wetware computing or organoid intelligence, uses living human neurons instead of silicon. Labs grow small 3D clusters of neurons called brain organoids, place them on electrodes, and talk to them with tiny electrical pulses. The neurons answer with spikes, and software turns those spikes into results.${cite('oi', 'OI')}</p>
        <p class="small">Why bother: a human brain runs about 86 billion neurons on roughly 20 watts, far less power than silicon needs for brain-scale computing.${cite('fs', 'FinalSpark')} Living networks also rewire themselves as they learn. The honest catch: today's organoids are tiny and can only do simple tasks. Nobody has shown one beating a chip at useful work yet.</p></section>
      <section class="card"><div class="card-h"><h2>How a biocomputer works</h2></div>
        <div class="bx-how">${arrayMap(0, false)}<ol class="bx-steps">${steps.map(([t, d], i) => `<li><span class="bx-n">${i + 1}</span><div><b>${t}</b><p class="small">${esc(d)}</p></div></li>`).join('')}</ol></div></section>
      <section class="card"><div class="card-h"><h2>One remote lab, by the numbers</h2><span class="muted small">FinalSpark's Neuroplatform, Switzerland</span></div>
        <p class="small">Research groups rent remote access to living organoids and program experiments in Python.${cite('np', 'Neuroplatform')}${cite('paper', 'paper')}</p>
        <div class="bx-nums">${nums.map(([n, l, k]) => `<div><b>${n}</b><span>${esc(l)}${cite(k, k === 'paper' ? 'paper' : 'site')}</span></div>`).join('')}</div>
        <p class="fine">Myo is not affiliated with FinalSpark and uses none of its data. Figures are the company's own, from its 2024 paper and its website.</p></section>
      <section class="card"><div class="card-h"><h2>A biocomputer you can buy or rent</h2><span class="muted small">Cortical Labs: CL1 and Cortical Cloud</span></div>
        <p class="small">Cortical Labs grows human neurons across a silicon chip that sends them signals and reads their replies. In 2022 its team reported that neurons linked to a simulated game of Pong got better at it with feedback.${cite('kg', 'Neuron 2022')}</p>
        <ul class="small bc-ref"><li><b>CL1:</b> a self-contained unit with its own life support. The company says it keeps the neurons alive for up to 6 months.${cite('cl', 'CL1')}</li>
          <li><b>Cortical Cloud:</b> code runs on the company’s units over the internet, from a browser, in Python.${cite('clc', 'Cloud')}</li>
          <li><b>Its programming interface</b> is described in a preprint: signals and replies in under a millisecond.${cite('clapi', 'preprint')}</li></ul>
        <p class="small">How it differs from Myo’s organoid lab: theirs is living tissue for researchers and developers. Myo’s is a simulation, so you can try the same ideas free, with no neurons involved.</p>
        <p class="fine">Myo is not affiliated with Cortical Labs, isn’t connected to its devices or cloud, and uses none of its data. Figures are the company’s own.</p></section>
      <section class="card"><div class="card-h"><h2>Next to Myo's other neuro pages</h2></div><div class="tbl-wrap"><table class="tbl compact"><caption class="sr">How biocomputing differs from the Myo chip and the BCI lab</caption>
        <thead><tr><th scope="col">Page</th><th scope="col">What computes</th><th scope="col">Status</th></tr></thead>
        <tbody>${cmp.map(([n, r, d, st]) => `<tr><th scope="row">${r === 'biocompute' ? n : `<a href="#${r}">${n}</a>`}</th><td class="small">${esc(d)}</td><td class="small">${esc(st)}</td></tr>`).join('')}</tbody></table></div></section>
      <section class="card"><div class="card-h"><h2>What it means for your health</h2></div><ul class="small bc-ref">
        <li>Organoids grown from donated cells are also used to study how the brain develops, to model brain diseases, and to test how medicines affect human neurons before people take them.</li>
        <li>Biocomputing is lab research. It is not a treatment, and nothing in it connects to your body.</li>
        <li>Read headlines carefully: energy comparisons describe the human brain, not today's tiny organoid systems.</li></ul>
        <div class="st-go"><button class="btn" data-act="bx-tab" data-t="lab">${icon('play', 16)} Open the organoid lab</button><button class="btn ghost" data-act="bx-tab" data-t="api">See the API</button></div></section>`;
  }

  /* ══ tab: organoid lab ══ */
  function labTab() {
    const o = org(), S = BX.sess, L = BX.last;
    const q = (BX.amp * BX.ph) / 1000, over = q > E.LIMITS.charge;
    return `<div class="bx-orgs" role="group" aria-label="Choose an organoid">${E.ORGS.map((x) => `<button class="st-src ${x.id === BX.org ? 'on' : ''}" data-act="bx-org" data-o="${x.id}" aria-pressed="${x.id === BX.org}"><b>${x.name}</b><span>Day ${x.day} of culture</span><em>Answers at about ${x.amp50} µA</em></button>`).join('')}</div>
      <div class="grid g-2">
        <section class="card"><div class="card-h"><h2>Stimulate</h2><span class="muted small">Electrode ${BX.el} selected</span></div>
          <div class="bx-stim">${arrayMap(BX.el, true)}
            <div class="bx-ctl">
              <label>Strength <b class="num">${BX.amp} µA</b><input type="range" min="0.5" max="15" step="0.5" value="${BX.amp}" data-change="bx-amp" aria-label="Pulse strength in microamps"></label>
              <label>Phase length <select data-change="bx-ph">${[100, 200, 300, 400, 500].map((v) => `<option value="${v}" ${BX.ph === v ? 'selected' : ''}>${v} µs</option>`).join('')}</select></label>
              <label>Pulses <select data-change="bx-pulses">${[[1, 'Single pulse'], [5, '5 at 20 Hz'], [10, '10 at 20 Hz']].map(([v, l]) => `<option value="${v}" ${BX.pulses === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
              <p class="small ${over ? 'bx-bad' : 'muted'}">Charge ${q.toFixed(2)} nC per phase${over ? `, over the ${E.LIMITS.charge} nC limit. Lower the strength or the phase.` : ''}</p>
              <div class="st-go"><button class="btn" data-act="bx-stim" ${!S || over || BX.run ? 'disabled' : ''}>${icon('bolt', 16)} Stimulate</button><button class="btn ghost" data-act="bx-reward" ${!S || BX.run ? 'disabled' : ''}>Reward (dopamine)</button></div>
              ${L ? `<p class="small" aria-live="polite">Last: electrode ${L.electrode}, ${L.amplitude_ua} µA → <b>${L.spikes}</b> spikes in ${L.window_ms} ms${L.first_latency_ms != null ? `, first after ${L.first_latency_ms} ms` : ''}.</p>` : '<p class="small muted">Choose an electrode on the map, set a strength, then stimulate.</p>'}
            </div></div></section>
        <section class="card"><div class="card-h"><h2>Session</h2>${S ? pill('good', 'Live · simulated') : pill(BX.err ? 'bad' : 'muted', BX.err ? 'Error' : 'Starting')}</div>
          ${BX.err ? `<p class="small bx-bad">${esc(BX.err)}</p>` : ''}
          <dl class="bx-dl"><div><dt>Organoid</dt><dd>${o.name}, day ${o.day}</dd></div><div><dt>Time</dt><dd id="bx-time">—</dd></div><div><dt>Bursts</dt><dd id="bx-bursts">—</dd></div><div><dt>Mean rate</dt><dd id="bx-rate">—</dd></div></dl>
          <div class="bx-ctl row"><label>Speed <select data-change="bx-speed">${[0.5, 1, 2, 4].map((v) => `<option value="${v}" ${BX.speed === v ? 'selected' : ''}>${v}×</option>`).join('')}</select></label>
            <label class="bx-chk"><input type="checkbox" data-change="bx-plastic" ${!S || S.info().plasticity ? 'checked' : ''}> Plasticity (learning)</label>
            <button class="btn ghost sm" data-act="bx-pause">${S && S.info().paused ? 'Resume' : 'Pause'}</button><button class="btn ghost sm" data-act="bx-resetw">Reset learning</button></div>
          <p class="fine">A model: 160 simulated neurons (Izhikevich 2003${cite('iz03', 'model')}), 80% excitatory, wired by distance, with synapses that tire during bursts and a dopamine-gated learning rule${cite('iz07', 'rule')}. No living cells are involved.</p></section></div>
      <section class="card"><div class="card-h"><h2>Spikes on each electrode</h2><span class="muted small">Last 4 seconds, newest on the right</span></div>
        <div class="bx-plot bx-live"><canvas id="bx-raster" class="bx-raster" role="img" aria-label="Spike raster: one row per electrode, a tick for each detected spike, lines for stimulation and reward"></canvas><div class="bx-tip" hidden></div></div>
        <ul class="bx-leg"><li><i class="bx-k spike"></i>Spike</li><li><i class="bx-k stim"></i>Stimulation</li><li><i class="bx-k rew"></i>Reward</li><li><i class="bx-k burst"></i>Network burst</li></ul></section>
      <section class="card"><div class="card-h"><h2>Raw signal, electrode ${BX.el}</h2><span class="muted small">Last 100 ms at 30 kHz, ±150 µV</span></div>
        <canvas id="bx-trace" class="bx-trace" role="img" aria-label="Simulated raw voltage on the selected electrode over the last 100 milliseconds"></canvas>
        <p class="fine">Spikes are negative dips of tens of microvolts. Stimulation pulses are far larger and clip off the scale, so real systems blank the first milliseconds after each pulse.</p></section>`;
  }

  /* ══ tab: experiments ══ */
  const runBtn = (p, label) => BX.run ? (BX.run.p === p ? `<div class="bx-prog" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(BX.run.f * 100)}" aria-label="${label} progress"><i id="bx-prog-${p}" style="width:${Math.round(BX.run.f * 100)}%"></i></div><button class="btn ghost sm" data-act="bx-abort">Stop</button>` : `<button class="btn" disabled>${label}</button>`) : `<button class="btn" data-act="bx-run" data-p="${p}" ${BX.sess ? '' : 'disabled'}>${label}</button>`;
  function expTab() {
    const o = org(), R = load(), th = (R.threshold || {})[o.id], rw = (R.reward || {})[o.id], rb = (R.readback || {})[o.id], runs = ((R.rewardRuns || [])).filter((x) => x.org === o.id);
    const wins = runs.filter((x) => x.r > x.c).length;
    return `<p class="small muted">Each experiment runs on fresh copies of ${o.name} (day ${o.day}), faster than real time, and takes about 5 to 15 seconds. Choose another organoid in the lab to compare ages.</p>
      <section class="card"><div class="card-h"><h2>1 · How much current does it take?</h2></div>
        <p class="small">Stimulates electrode 1 twelve times at each of ten strengths and counts how often the network answers (3 or more extra spikes within 50 ms). In living organoids the current needed rises as they age.${cite('paper', 'paper')}</p>
        <div class="st-go">${runBtn('threshold', 'Run the sweep')}</div>
        ${th ? `${thChart(th)}<p class="small">${o.name} answers half the time at <b>${th.threshold_ua == null ? 'more than 15' : th.threshold_ua} µA</b>.</p>${table(['Strength (µA)', 'Answered', 'Extra spikes, mean'], th.points.map((p) => [p.amplitude_ua, `${Math.round(p.p * 100)}%`, p.mean_spikes]))}` : ''}</section>
      <section class="card"><div class="card-h"><h2>2 · Can a reward teach it?</h2></div>
        <p class="small">Stimulates electrode 1 a hundred times. Whenever the far-side electrodes (4, 5 and 6) answer more than their recent average, simulated dopamine is released, as some labs do by uncaging dopamine with UV light.${cite('paper', 'paper')} An identical twin gets the same pulses and no reward. Only a simulation can run a perfect twin.</p>
        <div class="st-go">${runBtn('reward', runs.length ? 'Run again' : 'Run with a twin control')}</div>
        ${rw ? `${rwChart(rw)}<p class="small">This run: far-side spikes changed by <b>${sign(rw.change_rewarded)}</b> with reward and <b>${sign(rw.change_control)}</b> without (last 25 trials against the first 25), after ${rw.rewards_given} rewards. Connection strength ended ${sign(rw.weight_change_pct)}% different from the twin.</p>
          ${runs.length > 1 ? `<p class="small">Across your <b>${runs.length} runs</b> on ${o.name}: rewarded <b>${sign(+E.mean(runs.map((x) => x.r)).toFixed(1))}</b>, control <b>${sign(+E.mean(runs.map((x) => x.c)).toFixed(1))}</b> on average; the rewarded copy came out ahead in ${wins} of ${runs.length}.</p>` : '<p class="small muted">One run proves little. Run it a few more times to see the average.</p>'}
          ${table(['Trials', 'Rewarded, mean far-side spikes', 'Control, mean far-side spikes'], [0, 25, 50, 75].map((a) => [`${a + 1}–${a + 25}`, E.mean(rw.rewarded.slice(a, a + 25)).toFixed(1), E.mean(rw.control.slice(a, a + 25)).toFixed(1)]))}` : ''}</section>
      <section class="card"><div class="card-h"><h2>3 · Can we read back what we wrote?</h2></div>
        <p class="small">Stimulates one of four electrodes (1, 3, 5 or 7) at random, 120 times. A simple decoder learns from the first 80 trials, then guesses which electrode was stimulated in the last 40, using spikes from four time windows. Reading an input back out is the first step of reservoir computing, the approach behind organoid speech-recognition tests.${cite('bw', 'Brainoware')}</p>
        <div class="st-go">${runBtn('readback', 'Run the read-back test')}</div>
        ${rb ? `${rbChart(rb)}<p class="small">The input can be read back <b>${Math.round(rb.windows[0].accuracy * 100)}%</b> of the time in the first 25 ms (chance is 25%), falling to <b>${Math.round(rb.windows[2].accuracy * 100)}%</b> by 75–150 ms as the network's own bursts wash it out. Holding information for longer is one of the field's open problems. In this model, cutting every connection makes the early read-back even more accurate: the network adds noise as well as power.</p>
          ${table(['Window', 'Correct', 'Test trials'], rb.windows.map((w) => [`${w.from_ms}–${w.to_ms} ms`, `${Math.round(w.accuracy * 100)}%`, rb.test]))}` : ''}</section>
      <p class="fine">Simulated results from a 160-neuron model, not measurements of living tissue. Results stay in this browser.</p>`;
  }
  const sign = (v) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v)}`;
  const table = (head, rows) => `<details class="bx-tbl"><summary class="small">Show as a table</summary><div class="tbl-wrap"><table class="tbl compact"><thead><tr>${head.map((h) => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c, i) => i ? `<td class="num">${esc(String(c))}</td>` : `<th scope="row">${esc(String(c))}</th>`).join('')}</tr>`).join('')}</tbody></table></div></details>`;

  /* ── charts (one axis each, thin marks, hover tips, table views) ── */
  function frame(W, H, l, t, r, b, yTicks, Y, xTicks, X, yFmt, xFmt) {
    return yTicks.map((v) => `<line x1="${l}" x2="${W - r}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}" class="bx-grid"/><text x="${l - 6}" y="${(Y(v) + 3.5).toFixed(1)}" text-anchor="end" class="bx-ax">${yFmt(v)}</text>`).join('')
      + xTicks.map((v) => `<text x="${X(v).toFixed(1)}" y="${H - b + 16}" text-anchor="middle" class="bx-ax">${xFmt(v)}</text>`).join('');
  }
  function thChart(r) {
    const W = 600, H = 230, l = 44, t = 12, rr = 16, b = 40, X = (a) => l + (a / 15) * (W - l - rr), Y = (p) => t + (1 - p) * (H - t - b);
    const pts = r.points, path = pts.map((p, i) => `${i ? 'L' : 'M'}${X(p.amplitude_ua).toFixed(1)} ${Y(p.p).toFixed(1)}`).join(' ');
    return `<div class="bx-plot"><svg viewBox="0 0 ${W} ${H}" class="bx-svg" role="img" aria-label="Share of trials the organoid answered at each stimulation strength; half the time at ${r.threshold_ua == null ? 'over 15' : r.threshold_ua} microamps">
      ${frame(W, H, l, t, rr, b, [0, 0.5, 1], Y, [0, 3, 6, 9, 12, 15], X, (v) => `${v * 100}%`, (v) => v)}
      <text x="${(l + W - rr) / 2}" y="${H - 4}" text-anchor="middle" class="bx-ax">Strength (µA)</text>
      ${r.threshold_ua != null ? `<line x1="${X(r.threshold_ua).toFixed(1)}" x2="${X(r.threshold_ua).toFixed(1)}" y1="${t}" y2="${H - b}" class="bx-ref"/><text x="${(X(r.threshold_ua) + 5).toFixed(1)}" y="${t + 11}" class="bx-lab">${r.threshold_ua} µA</text>` : ''}
      <path d="${path}" class="bx-line s1"/>
      ${pts.map((p) => `<circle cx="${X(p.amplitude_ua).toFixed(1)}" cy="${Y(p.p).toFixed(1)}" r="4.5" class="bx-dot s1"/><circle cx="${X(p.amplitude_ua).toFixed(1)}" cy="${Y(p.p).toFixed(1)}" r="13" class="bx-hit" data-tip="${esc(`<b>${p.amplitude_ua} µA</b>Answered ${Math.round(p.p * r.repeats)} of ${r.repeats} (${Math.round(p.p * 100)}%)<br>${p.mean_spikes} ± ${p.sd} extra spikes`)}"/>`).join('')}
    </svg><div class="bx-tip" hidden></div></div>`;
  }
  function roll(a, k) { return a.map((_, i) => E.mean(a.slice(Math.max(0, i - k + 1), i + 1))); }
  function rwChart(r) {
    const W = 600, H = 250, l = 40, t = 26, rr = 78, b = 40, n = r.rewarded.length, A = roll(r.rewarded, 10), B = roll(r.control, 10);
    const top = Math.max(5, Math.ceil(Math.max(...A, ...B) / 5) * 5), X = (i) => l + (i / (n - 1)) * (W - l - rr), Y = (v) => t + (1 - v / top) * (H - t - b);
    const line = (s) => s.map((v, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(v).toFixed(1)}`).join(' ');
    let ya = Y(A[n - 1]), yb = Y(B[n - 1]); if (Math.abs(ya - yb) < 13) { const m = (ya + yb) / 2, s = ya <= yb ? -1 : 1; ya = m + s * 6.5; yb = m - s * 6.5; }
    const cols = A.map((v, i) => `<rect x="${(X(i) - (W - l - rr) / (n - 1) / 2).toFixed(1)}" y="${t}" width="${((W - l - rr) / (n - 1)).toFixed(2)}" height="${H - t - b}" class="bx-col" data-x="${X(i).toFixed(1)}" data-tip="${esc(`<b>Trial ${i + 1}</b><span><i class="wv-key wv-oura"></i>Rewarded ${v.toFixed(1)}</span><span><i class="wv-key wv-whoop"></i>Control ${B[i].toFixed(1)}</span><em>far-side spikes, 10-trial average</em>`)}"/>`).join('');
    return `<ul class="bx-leg"><li><i class="wv-key wv-oura"></i>Rewarded</li><li><i class="wv-key wv-whoop"></i>Control (no reward)</li></ul>
      <div class="bx-plot"><svg viewBox="0 0 ${W} ${H}" class="bx-svg" role="img" aria-label="Far-side spikes per trial, 10-trial average, for the rewarded organoid and its no-reward twin over ${n} trials">
      ${frame(W, H, l, t, rr, b, [0, top / 2, top], Y, [0, 24, 49, 74, 99].filter((i) => i < n), X, (v) => v, (i) => i + 1)}
      <text x="${(l + W - rr) / 2}" y="${H - 4}" text-anchor="middle" class="bx-ax">Trial</text>
      <line class="bx-cross" x1="0" x2="0" y1="${t}" y2="${H - b}" visibility="hidden"/>
      <path d="${line(B)}" class="bx-line s2"/><path d="${line(A)}" class="bx-line s1"/>
      <circle cx="${X(n - 1).toFixed(1)}" cy="${Y(B[n - 1]).toFixed(1)}" r="4" class="bx-dot s2"/><circle cx="${X(n - 1).toFixed(1)}" cy="${Y(A[n - 1]).toFixed(1)}" r="4" class="bx-dot s1"/>
      <text x="${(X(n - 1) + 8).toFixed(1)}" y="${(ya + 4).toFixed(1)}" class="bx-lab">Rewarded</text><text x="${(X(n - 1) + 8).toFixed(1)}" y="${(yb + 4).toFixed(1)}" class="bx-lab">Control</text>
      ${cols}</svg><div class="bx-tip" hidden></div></div>`;
  }
  function rbChart(r) {
    const W = 600, H = 230, l = 44, t = 14, rr = 84, b = 40, n = r.windows.length, bw = 44, step = (W - l - rr) / n, Y = (v) => t + (1 - v) * (H - t - b), base = Y(0);
    const bar = (w, i) => { const x = l + step * i + (step - bw) / 2, y = Y(w.accuracy), h = Math.max(0, base - y), rad = Math.min(4, h);
      const d = `M${x} ${base}V${y + rad}Q${x} ${y} ${x + rad} ${y}H${x + bw - rad}Q${x + bw} ${y} ${x + bw} ${y + rad}V${base}Z`;
      return `<path d="${d}" class="bx-bar"/><text x="${x + bw / 2}" y="${(y - 6).toFixed(1)}" text-anchor="middle" class="bx-lab">${Math.round(w.accuracy * 100)}%</text>
        <text x="${x + bw / 2}" y="${H - b + 16}" text-anchor="middle" class="bx-ax">${w.from_ms}–${w.to_ms} ms</text>
        <rect x="${(x - 10).toFixed(1)}" y="${t}" width="${bw + 20}" height="${H - t - b}" class="bx-col" data-tip="${esc(`<b>${w.from_ms}–${w.to_ms} ms after the pulse</b>${Math.round(w.accuracy * r.test)} of ${r.test} correct (${Math.round(w.accuracy * 100)}%)<em>chance is 25%</em>`)}"/>`; };
    return `<div class="bx-plot"><svg viewBox="0 0 ${W} ${H}" class="bx-svg" role="img" aria-label="Share of test trials where the decoder named the stimulated electrode, for four time windows after the pulse; chance is 25 percent">
      ${frame(W, H, l, t, rr, b, [0, 0.5, 1], Y, [], () => 0, (v) => `${v * 100}%`, () => '')}
      <text x="${(l + W - rr) / 2}" y="${H - 4}" text-anchor="middle" class="bx-ax">Time window after the pulse</text>
      ${r.windows.map(bar).join('')}
      <line x1="${l}" x2="${W - rr}" y1="${Y(0.25).toFixed(1)}" y2="${Y(0.25).toFixed(1)}" class="bx-ref"/><text x="${W - rr + 6}" y="${(Y(0.25) + 4).toFixed(1)}" class="bx-lab muted">Chance 25%</text>
    </svg><div class="bx-tip" hidden></div></div>`;
  }

  /* ══ tab: API ══ */
  const API_SAMPLE = `const bc = OS.biocompute;                       // version ${OS.biocompute ? OS.biocompute.version : '1.0'}
bc.devices();                                   // the simulator, plus any in-vitro adapters

const s = await bc.open({ organoid: 2 });       // device 'sim' by default
s.on('response', (r) => console.log(r.spikes)); // also: burst, stimulus, reward, rate, state, progress, spike

const r = await s.stimulate({ electrode: 1, amplitude_ua: 4, phase_us: 200 });
r.per_electrode;                                // spikes on each of the 8 electrodes in the window

s.reward({ dose: 1 });                          // simulated dopamine
const rec = await s.record({ ms: 1000 });       // spikes, rates, bursts
const raw = s.trace({ electrode: 1, ms: 20 });  // 30 kHz samples in µV
const res = await s.run('threshold');           // or 'reward', 'readback'
s.close();`;
  const ADAPTER = `OS.biocompute.registerAdapter({
  id: 'my-lab', name: 'Our lab platform', kind: 'in-vitro',   // anything else is refused
  organoids: 4, electrodes_per_organoid: 8, sample_rate_hz: 30000,
  async open(opts) {                       // return an object with any of:
    return { info, stimulate, record, trace, reward, close };   // Myo checks limits first
  }
});`;
  function apiTab() {
    const M = [['devices()', 'Lists devices: the simulator and any registered in-vitro adapters.'], ['open({ device, organoid, seed, speed })', 'Starts a session. Organoid 1–4 on the simulator; a seed makes runs repeatable.'],
      ['session.info()', 'Organoid, culture day, electrode positions, sample rate, time, speed, plasticity.'], ['session.stimulate({ electrode, amplitude_ua, phase_us, pulses, frequency_hz, polarity, window_ms })', 'Charge-balanced biphasic pulses. Resolves with spikes per electrode and first latency after the window.'],
      ['session.reward({ dose })', 'Releases simulated dopamine; with plasticity on, recent spike-timing traces become weight changes.'], ['session.record({ ms })', 'Resolves after ms of simulated time with every spike, rates per electrode and bursts.'],
      ['session.trace({ electrode, ms })', 'Synthesised raw voltage at 30 kHz for the last ms, in microvolts.'], ['session.recent({ ms })', 'The last ms of spikes, stimuli, rewards and bursts, for live views.'],
      ['session.run(protocol, options)', "Runs 'threshold', 'reward' or 'readback' on copies of the organoid; emits progress; accepts an AbortSignal."], ['session.set({ speed, paused, plasticity, reset_learning })', 'Changes how the session runs.'],
      ['session.on(type, fn) / off', 'Events: spike, burst, stimulus, response, reward, rate (each second), progress, result, state.'], ['registerAdapter(adapter)', 'Connects a real in-vitro platform behind the same calls. Only kind "in-vitro" is accepted.']];
    const L = OS.biocompute ? OS.biocompute.limits : {};
    const lim = [['Strength', `${L.amplitude_ua[0]}–${L.amplitude_ua[1]} µA`], ['Phase length', `${L.phase_us[0]}–${L.phase_us[1]} µs`], ['Charge per phase', `up to ${L.charge_per_phase_nc} nC`], ['Pulses per call', `${L.pulses[0]}–${L.pulses[1]}`], ['Train frequency', `${L.frequency_hz[0]}–${L.frequency_hz[1]} Hz`], ['Response window', `${L.window_ms[0]}–${L.window_ms[1]} ms`]];
    return `<section class="card"><div class="card-h"><h2>OS.biocompute</h2><span class="muted small">One interface for the simulator today and lab platforms later</span></div>
        <pre class="bci-code"><code>${esc(API_SAMPLE)}</code></pre>
        <p class="small">Times are simulated milliseconds since the session opened. Errors are thrown as <code>OS.biocompute.Error</code> with a <code>code</code>: ${OS.biocompute.errors.map((c) => `<code>${c}</code>`).join(', ')}.</p></section>
      <div class="grid g-2">
        <section class="card"><div class="card-h"><h2>Try it</h2><span class="muted small">${BX.sess ? `Live session ${BX.sess.id}` : 'Starting a session…'}</span></div>
          <div class="bx-try">${[['info', 'info()'], ['stim', `stimulate(${org().amp50 + 1} µA)`], ['rec', 'record(1 s)'], ['trace', 'trace(20 ms)'], ['reward', 'reward()'], ['bad', 'stimulate(15 µA, 500 µs)']].map(([k, l]) => `<button class="btn ghost sm" data-act="bx-try" data-k="${k}" ${BX.sess ? '' : 'disabled'}><code>${esc(l)}</code></button>`).join('')}</div>
          <pre class="bci-con" id="bx-out" aria-live="polite">${esc(BX.tries.join('\n\n')) || 'Results appear here.'}</pre></section>
        <section class="card"><div class="card-h"><h2>Live events</h2><span class="muted small">Newest first</span></div><pre class="bci-con" id="bx-con" aria-live="off">${esc(BX.con.map((m) => JSON.stringify(m)).join('\n'))}</pre></section></div>
      <section class="card"><div class="card-h"><h2>Methods</h2></div><div class="tbl-wrap"><table class="tbl compact"><caption class="sr">OS.biocompute methods</caption><thead><tr><th scope="col">Call</th><th scope="col">What it does</th></tr></thead>
        <tbody>${M.map(([c, d]) => `<tr><th scope="row"><code>${esc(c)}</code></th><td class="small">${esc(d)}</td></tr>`).join('')}</tbody></table></div></section>
      <div class="grid g-2">
        <section class="card"><div class="card-h"><h2>Limits</h2><span class="muted small">Checked before any device sees a call</span></div><div class="tbl-wrap"><table class="tbl compact"><caption class="sr">Stimulation limits</caption><tbody>${lim.map(([a, b]) => `<tr><th scope="row">${a}</th><td class="num">${b}</td></tr>`).join('')}</tbody></table></div>
          <p class="fine">Pulses are always charge-balanced (equal and opposite phases), which protects electrodes and tissue in real systems. These are simulator limits, not a lab safety protocol.</p></section>
        <section class="card"><div class="card-h"><h2>Connecting a lab platform</h2></div><pre class="bci-code small"><code>${esc(ADAPTER)}</code></pre>
          <p class="small">A research group with access to a remote organoid platform can wrap that platform's own client in an adapter and reuse Myo's pages and protocols. Myo ships no adapter for any company's platform.</p></section></div>`;
  }

  /* ══ tab: ethics and sources ══ */
  function ethicsTab() {
    return `<div class="grid g-2">
        <section class="card"><div class="card-h"><h2>Donors and consent</h2></div><p class="small">Organoids start from stem cells, usually reprogrammed from donated skin or blood cells. Donors should know their cells may be used to build computing systems, and be able to say no. Researchers proposing organoid intelligence call for ethics to be built into the work from the start.${cite('oi', 'OI')}</p></section>
        <section class="card"><div class="card-h"><h2>Could an organoid feel anything?</h2></div><p class="small">Today's organoids are a few millimetres across, with no senses, no blood supply and none of the brain structures linked to awareness. There is no evidence they are conscious. A 2022 study that taught neurons in a dish to play a simple game called them "sentient",${cite('kg', 'study')} a word many scientists disputed. As organoids grow more complex, the question needs ongoing, independent review.</p></section>
        <section class="card"><div class="card-h"><h2>Hype check</h2></div><ul class="small bc-ref"><li>The brain's efficiency is real; today's organoid systems are tiny and do simple tasks.</li><li>Learning results in living cultures are small and vary from run to run, so they need controls and repeats.</li><li>Organoids still live for weeks to months, so experiments must be rebuilt as they are replaced.${cite('paper', 'paper')}</li></ul></section>
        <section class="card"><div class="card-h"><h2>Myo's boundaries</h2></div><ul class="small bc-ref"><li>Everything on this page is a simulation. No living cells are involved.</li><li>Myo never stimulates a person. The API accepts adapters for in-vitro platforms only.</li><li>Myo is not affiliated with FinalSpark, Cortical Labs or any lab named here, and uses none of their data or logos.</li><li>Education and research software, not medical advice.</li></ul></section></div>
      <section class="card"><div class="card-h"><h2>Sources</h2></div><ol class="ai-src">${Object.keys(SRC).map((k) => `<li><a href="${SRC[k][1]}" target="_blank" rel="noopener">${esc(SRC[k][0])}<span class="sr"> (opens a new tab)</span></a>${SRC[k][2] ? ` <span class="muted small">· ${esc(SRC[k][2])}</span>` : ''}</li>`).join('')}</ol></section>`;
  }

  /* ── live drawing: raster, trace, map glow, readouts ── */
  function colors() { const cs = getComputedStyle(document.documentElement); const g = (n, d) => (cs.getPropertyValue(n) || d).trim() || d; return { fg: g('--fg', '#1f2a44'), muted: g('--muted', '#6b7280'), line: g('--line', '#e5e7eb'), card2: g('--card-2', '#f3f4f6'), stim: g('--wv-oura', '#2a78d6'), rew: g('--wv-health', '#0f8a68') }; }
  function fit(c, h) { const r = window.devicePixelRatio || 1, w = c.clientWidth; if (!w) return null; if (c.width !== Math.round(w * r) || c.height !== Math.round(h * r)) { c.width = Math.round(w * r); c.height = Math.round(h * r); } const x = c.getContext('2d'); x.setTransform(r, 0, 0, r, 0, 0); x.clearRect(0, 0, w, h); return { x, w, h }; }
  function draw() {
    BX.raf = requestAnimationFrame(draw);
    if (++BX.frame % 3) return;                                   // about 20 fps
    const S = BX.sess; if (!S || location.hash.slice(1) !== 'biocompute') return;
    const rc = document.getElementById('bx-raster'); if (!rc) return;
    const C = colors(), rec = S.recent({ ms: 4000 }), now = rec.t_ms, rowH = 22, top = 6, lab = 30, H = top + rowH * 8 + 20;
    const R = fit(rc, H); if (!R) return; const { x, w } = R, X = (t) => lab + ((t - (now - 4000)) / 4000) * (w - lab - 6);
    x.fillStyle = C.stim; x.globalAlpha = 0.14; rec.bursts.forEach((b) => { const a = Math.max(lab, X(b.t_ms)), z = X(b.t_ms + b.duration_ms); if (z > a) x.fillRect(a, top, z - a, rowH * 8); });
    if (rec.in_burst) { x.fillRect(X(now - 60), top, w - 6 - X(now - 60), rowH * 8); } x.globalAlpha = 1;
    x.strokeStyle = C.line; x.lineWidth = 1; for (let e = 0; e <= 8; e++) { x.beginPath(); x.moveTo(lab, top + e * rowH + 0.5); x.lineTo(w - 6, top + e * rowH + 0.5); x.stroke(); }
    x.fillStyle = C.muted; x.font = '11px ui-monospace, SFMono-Regular, Menlo, monospace'; x.textBaseline = 'middle';
    for (let e = 0; e < 8; e++) x.fillText(`E${e + 1}`, 2, top + e * rowH + rowH / 2);
    x.textBaseline = 'alphabetic'; [0, 1, 2, 3, 4].forEach((s) => { const xx = X(now - s * 1000); x.fillText(s ? `−${s} s` : 'now', Math.min(w - 30, Math.max(lab, xx - 10)), H - 4); });
    x.strokeStyle = C.fg; x.globalAlpha = 0.75; x.beginPath();
    rec.spikes.forEach(([t, e]) => { const xx = Math.round(X(t)) + 0.5, y = top + (e - 1) * rowH; x.moveTo(xx, y + 4); x.lineTo(xx, y + rowH - 4); }); x.stroke(); x.globalAlpha = 1;
    x.lineWidth = 2; x.strokeStyle = C.stim; rec.stimuli.forEach(([t, e]) => { const xx = X(t); x.beginPath(); x.moveTo(xx, top); x.lineTo(xx, top + rowH * 8); x.stroke(); x.fillStyle = C.stim; x.beginPath(); x.arc(xx, top + (e - 0.5) * rowH, 4, 0, 7); x.fill(); });
    x.strokeStyle = C.rew; x.setLineDash([4, 3]); rec.rewards.forEach((t) => { const xx = X(t); x.beginPath(); x.moveTo(xx, top); x.lineTo(xx, top + rowH * 8); x.stroke(); }); x.setLineDash([]);
    BX.rec = rec; BX.rasterX = { lab, w, top, rowH, now };
    // trace
    const tc = document.getElementById('bx-trace');
    if (tc) {
      const T = fit(tc, 120); if (T) { const tr = S.trace({ electrode: BX.el, ms: 100 }), s = tr.samples, n = s.length, cols = Math.max(1, T.w), mid = 60, k = 55 / 150;
        T.x.strokeStyle = C.line; T.x.beginPath(); T.x.moveTo(0, mid + 0.5); T.x.lineTo(T.w, mid + 0.5); T.x.stroke();
        T.x.strokeStyle = C.fg; T.x.lineWidth = 1; T.x.beginPath();
        for (let c = 0; c < cols; c++) { let lo = Infinity, hi = -Infinity; const a = Math.floor((c / cols) * n), z = Math.max(a + 1, Math.floor(((c + 1) / cols) * n)); for (let i = a; i < z; i++) { const v = s[i]; if (v < lo) lo = v; if (v > hi) hi = v; } const cl = (v) => Math.max(-150, Math.min(150, v)); T.x.moveTo(c + 0.5, mid - cl(hi) * k); T.x.lineTo(c + 0.5, mid - cl(lo) * k + 1); }
        T.x.stroke(); T.x.fillStyle = C.muted; T.x.font = '11px ui-monospace, monospace'; T.x.fillText('+150 µV', 4, 12); T.x.fillText('−150 µV', 4, 116); T.x.fillText('100 ms', T.w - 46, 116); }
    }
    // map glow and readouts, once a second is plenty for the numbers
    const per = new Array(8).fill(0); rec.spikes.forEach(([t, e]) => { if (t > now - 1000) per[e - 1]++; });
    per.forEach((r, e) => { const g = document.getElementById(`bx-g${e + 1}`); if (g) g.style.opacity = Math.min(1, r / 40).toFixed(2); });
    if (BX.frame % 30 === 0) {
      const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
      set('bx-time', fmtMs(now)); set('bx-bursts', `${rec.bursts.length} in the last 4 s`); set('bx-rate', `${(E.mean(per)).toFixed(1)} spikes/s per electrode`);
    }
  }

  /* ── tooltips for charts and the raster ── */
  function onMove(ev) {
    const plot = ev.target.closest && ev.target.closest('.bx-plot'); if (!plot) return;
    const tip = plot.querySelector('.bx-tip'), box = plot.getBoundingClientRect();
    if (plot.classList.contains('bx-live')) {
      const R = BX.rasterX, rec = BX.rec; if (!R || !rec) return;
      const px = ev.clientX - box.left, py = ev.clientY - box.top, e = Math.floor((py - R.top) / R.rowH) + 1;
      if (px < R.lab || e < 1 || e > 8) { tip.hidden = true; return; }
      const t = R.now - 4000 + ((px - R.lab) / (R.w - R.lab - 6)) * 4000, n = rec.spikes.filter(([s, el]) => el === e && Math.abs(s - t) <= 50).length;
      tip.innerHTML = `<b>Electrode ${e}</b>${((R.now - t) / 1000).toFixed(1)} s ago<span>${n} spike${n === 1 ? '' : 's'} within ±50 ms</span>`;
    } else {
      const el = ev.target.closest('[data-tip]'); const cross = plot.querySelector('.bx-cross');
      if (!el) { tip.hidden = true; if (cross) cross.setAttribute('visibility', 'hidden'); return; }
      tip.innerHTML = el.dataset.tip;
      if (cross && el.dataset.x) { cross.setAttribute('x1', el.dataset.x); cross.setAttribute('x2', el.dataset.x); cross.setAttribute('visibility', 'visible'); }
    }
    tip.hidden = false; const tw = tip.offsetWidth, x = ev.clientX - box.left + 14; tip.style.left = `${Math.max(0, x + tw > box.width ? x - tw - 28 : x)}px`; tip.style.top = `${Math.max(0, ev.clientY - box.top - 10)}px`;
  }
  function onLeave(ev) { const plot = ev.target.closest && ev.target.closest('.bx-plot'); if (!plot || plot.contains(ev.relatedTarget)) return; const tip = plot.querySelector('.bx-tip'); if (tip) tip.hidden = true; const c = plot.querySelector('.bx-cross'); if (c) c.setAttribute('visibility', 'hidden'); }

  /* ── register ── */
  OS.register('biocompute', {
    title: 'Biocomputing', icon: 'organoid',
    render() {
      if (!E || !OS.biocompute) return `${OS.ui.head('Biocomputing', 'Biocomputing', '')}<section class="card"><p>The organoid engine did not load. Reload the page.</p></section>`;
      const body = BX.tab === 'lab' ? labTab() : BX.tab === 'exp' ? expTab() : BX.tab === 'api' ? apiTab() : BX.tab === 'ethics' ? ethicsTab() : aboutTab();
      return `${OS.ui.head('Biocomputing · living neurons as computers', 'Biocomputing', 'How labs compute with lab-grown human neurons, a simulated organoid you can stimulate and teach, and the Myo Biocompute API.')}
        <div class="bx"><div class="seg kt-tabs" role="tablist" aria-label="Biocomputing">${TABS.map(([k, l]) => `<button role="tab" aria-selected="${BX.tab === k}" data-act="bx-tab" data-t="${k}">${l}</button>`).join('')}</div>${body}
        <p class="fine">Simulation and education. Myo is not affiliated with any biocomputing company, involves no living cells, and never stimulates a person.</p></div>`;
    },
    mount(root) {
      if (!E || !OS.biocompute) return;
      ensureSession();
      if (!BX.raf) BX.raf = requestAnimationFrame(draw);
      root.addEventListener('pointermove', onMove); root.addEventListener('pointerout', onLeave);
      return () => {
        root.removeEventListener('pointermove', onMove); root.removeEventListener('pointerout', onLeave);
        if (location.hash.slice(1) !== 'biocompute') { cancelAnimationFrame(BX.raf); BX.raf = 0; if (BX.run && BX.run.ac) BX.run.ac.abort(); closeSession(); }
      };
    }
  });

  OS.act('bx-tab', (el) => { BX.tab = TABS.some(([k]) => k === el.dataset.t) ? el.dataset.t : 'about'; OS.render(); window.scrollTo(0, 0); const m = document.getElementById('main'); if (m) m.scrollTop = 0; });
  OS.act('bx-org', (el) => { const id = +el.dataset.o; if (id === BX.org || BX.run) return; BX.org = id; BX.last = null; BX.amp = Math.min(15, org().amp50 + 1); closeSession(); OS.render(); });
  OS.act('bx-el', (el) => { BX.el = Math.min(8, Math.max(1, +el.dataset.e || 1)); OS.render(); });
  OS.change('bx-amp', (el) => { BX.amp = +el.value || 4; OS.render(); });
  OS.change('bx-ph', (el) => { BX.ph = +el.value || 200; OS.render(); });
  OS.change('bx-pulses', (el) => { BX.pulses = +el.value || 1; });
  OS.change('bx-speed', (el) => { BX.speed = +el.value || 1; if (BX.sess) BX.sess.set({ speed: BX.speed }); });
  OS.change('bx-plastic', (el) => { if (BX.sess) BX.sess.set({ plasticity: el.checked }); });
  OS.act('bx-pause', () => { if (!BX.sess) return; BX.sess.set({ paused: !BX.sess.info().paused }); OS.render(); });
  OS.act('bx-resetw', () => { if (!BX.sess) return; BX.sess.set({ reset_learning: true }); OS.toast('Learning reset: connections are back to where they started'); });
  OS.act('bx-stim', async () => {
    if (!BX.sess) return;
    try { BX.last = await BX.sess.stimulate({ electrode: BX.el, amplitude_ua: BX.amp, phase_us: BX.ph, pulses: BX.pulses, frequency_hz: 20 }); if (location.hash.slice(1) === 'biocompute' && BX.tab === 'lab') OS.render(); } catch (e) { OS.toast(e.message); }
  });
  OS.act('bx-reward', () => { if (!BX.sess) return; try { const r = BX.sess.reward({ dose: 1 }); OS.toast(r.note); } catch (e) { OS.toast(e.message); } });
  OS.act('bx-run', async (el) => {
    const p = el.dataset.p; if (!BX.sess || BX.run || !['threshold', 'reward', 'readback'].includes(p)) return;
    const ac = new AbortController(), oid = BX.org; BX.run = { p, f: 0, ac };
    const off = BX.sess.on('progress', (m) => { if (!BX.run) return; BX.run.f = m.fraction; const bar = document.getElementById(`bx-prog-${p}`); if (bar) { bar.style.width = `${Math.round(m.fraction * 100)}%`; bar.parentElement.setAttribute('aria-valuenow', Math.round(m.fraction * 100)); } });
    OS.render();
    try {
      const res = await BX.sess.run(p, { electrode: 1, signal: ac.signal });
      store((d) => { d[p] = d[p] || {}; d[p][oid] = res; if (p === 'reward') d.rewardRuns = (d.rewardRuns || []).concat([{ org: oid, r: res.change_rewarded, c: res.change_control, seed: res.seed }]).slice(-60); });
      OS.toast(p === 'threshold' ? 'Sweep finished' : p === 'reward' ? 'Reward run finished' : 'Read-back test finished');
    } catch (e) { if (e.code !== 'aborted') OS.toast(e.message); } finally { off(); BX.run = null; if (location.hash.slice(1) === 'biocompute') OS.render(); }
  });
  OS.act('bx-abort', () => { if (BX.run) BX.run.ac.abort(); });
  OS.act('bx-try', async (el) => {
    const S = BX.sess; if (!S) return; const k = el.dataset.k, a = org().amp50 + 1;
    const call = { info: 's.info()', stim: `await s.stimulate({ electrode: 1, amplitude_ua: ${a} })`, rec: 'await s.record({ ms: 1000 })', trace: 's.trace({ electrode: 1, ms: 20 })', reward: 's.reward({ dose: 1 })', bad: 'await s.stimulate({ electrode: 1, amplitude_ua: 15, phase_us: 500 })' }[k];
    let out;
    try {
      const r = k === 'info' ? S.info() : k === 'stim' ? await S.stimulate({ electrode: 1, amplitude_ua: a }) : k === 'rec' ? await S.record({ ms: 1000 }) : k === 'trace' ? S.trace({ electrode: 1, ms: 20 }) : k === 'reward' ? S.reward({ dose: 1 }) : await S.stimulate({ electrode: 1, amplitude_ua: 15, phase_us: 500 });
      const show = k === 'rec' ? { ...r, spikes: `[${r.spikes.length} spikes] ${JSON.stringify(r.spikes.slice(0, 2))} …` } : k === 'trace' ? { ...r, samples: `Float32Array(${r.samples.length}) [${Array.from(r.samples.slice(0, 4), (v) => v.toFixed(1)).join(', ')}, …]` } : k === 'info' ? { ...r, electrodes: `[${r.electrodes.length} electrodes]` } : r;
      out = `> ${call}\n${JSON.stringify(show, null, 1)}`;
    } catch (e) { out = `> ${call}\n${e.name} (${e.code}): ${e.message}`; }
    BX.tries.unshift(out); BX.tries = BX.tries.slice(0, 4);
    const pre = document.getElementById('bx-out'); if (pre) pre.textContent = BX.tries.join('\n\n');
  });

  OS.biocomputePage = { status() { const R = load(), n = (R.rewardRuns || []).length + Object.keys(R.threshold || {}).length + Object.keys(R.readback || {}).length; return n ? [`${n} simulated experiment${n > 1 ? 's' : ''} run`, 'good'] : null; } };
})();
