/* ═══ MYO — BIOMECHANICS LAB: joint angles from a motion-capture file (OpenCap, OpenSim) ═══
   Open an OpenSim motion file (.mot or .sto: a header ending in "endheader", then a row of column names and one row
   per frame) such as the kinematics OpenCap produces from smartphone video, or a CSV/TSV with a time column. Myo reads it
   on this device and shows, for every joint coordinate: its range over the trial, a chart over time, and for paired
   joints (names ending _r and _l) the limb symmetry index, smaller range ÷ larger range. Angles in radians are converted
   to degrees; pelvis translations (_tx, _ty, _tz) stay in metres and are left out of the angle table.
   Raw frames are never stored or sent; a saved trial keeps only its name, length and the range of each coordinate
   (localStorage "myo-biomech"). A movement summary for coaches and physiotherapists, not a diagnosis. */
(function () {
  'use strict';
  const { esc, pill, dayKey, fmtDate } = OS;
  const KEY = 'myo-biomech';
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || 'null') || { trials: [] }; } catch { return { trials: [] }; } };
  const write = (d) => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { OS.toast('This browser couldn’t save.'); } };
  const B = { trial: null, pick: [], err: '', busy: false };
  const NAMES = { pelvis_tilt: 'Pelvic tilt', pelvis_list: 'Pelvic list', pelvis_rotation: 'Pelvic rotation', hip_flexion: 'Hip flexion', hip_adduction: 'Hip adduction', hip_rotation: 'Hip rotation',
    knee_angle: 'Knee flexion', ankle_angle: 'Ankle dorsiflexion', subtalar_angle: 'Subtalar (inversion)', mtp_angle: 'Big-toe joint', lumbar_extension: 'Lumbar extension', lumbar_bending: 'Lumbar side bend',
    lumbar_rotation: 'Lumbar rotation', arm_flex: 'Shoulder flexion', arm_add: 'Shoulder adduction', arm_rot: 'Shoulder rotation', elbow_flex: 'Elbow flexion', pro_sup: 'Forearm pronation', wrist_flex: 'Wrist flexion', wrist_dev: 'Wrist deviation' };
  const side = (c) => (/_r$/.test(c) ? 'r' : /_l$/.test(c) ? 'l' : '');
  const base = (c) => c.replace(/_(r|l)$/, '');
  const nice = (c) => { const b = base(c), n = NAMES[b] || b.replace(/_/g, ' ').replace(/^./, (x) => x.toUpperCase()); return side(c) ? `${n}, ${side(c) === 'r' ? 'right' : 'left'}` : n; };
  const isTrans = (c) => /_t[xyz]$/.test(c);

  /* ── reading a file ── */
  function parse(text, name) {
    const lines = text.replace(/\r/g, '').split('\n');
    let i = lines.findIndex((l) => /^\s*endheader\s*$/i.test(l)), deg = true;
    const head = i >= 0 ? lines.slice(0, i).join('\n') : '';
    if (/inDegrees\s*=\s*no/i.test(head)) deg = false;
    if (i < 0) i = -1;
    let j = i + 1; while (j < lines.length && !lines[j].trim()) j++;
    const split = (l) => l.trim().split(/[\t,; ]+/);
    const cols = split(lines[j] || '');
    if (!cols.length || !/^time$/i.test(cols[0])) throw new Error('No time column found. Open an OpenSim .mot or .sto file (OpenCap’s kinematics), or a table whose first column is time.');
    const rows = [];
    for (let k = j + 1; k < lines.length; k++) { if (!lines[k].trim()) continue; const v = split(lines[k]).map(Number); if (v.length === cols.length && v.every(Number.isFinite)) rows.push(v); }
    if (rows.length < 5) throw new Error('Fewer than 5 frames of numbers were found in that file.');
    const t = rows.map((r) => r[0]), dur = t[t.length - 1] - t[0], rate = dur > 0 ? Math.round((rows.length - 1) / dur) : null;
    const data = {}, toDeg = 180 / Math.PI;
    cols.slice(1).forEach((c, n) => { data[c] = rows.map((r) => (!deg && !isTrans(c) ? r[n + 1] * toDeg : r[n + 1])); });
    return { name: String(name || 'motion file').slice(0, 80), t, data, dur, rate, frames: rows.length, deg };
  }
  function stats(tr) {
    const out = {};
    Object.entries(tr.data).forEach(([c, v]) => { let mn = Infinity, mx = -Infinity; v.forEach((x) => { if (x < mn) mn = x; if (x > mx) mx = x; }); out[c] = { min: mn, max: mx, range: mx - mn }; });
    return out;
  }
  // paired joints: the limb symmetry index (smaller range ÷ larger range), largest gaps first
  function pairs(st) {
    const out = [];
    Object.keys(st).filter((c) => side(c) === 'r' && !isTrans(c)).forEach((c) => {
      const l = base(c) + '_l'; if (!st[l]) return;
      const R = st[c].range, L = st[l].range, hi = Math.max(R, L);
      if (hi < 2) return;   // a joint that barely moves in this trial
      out.push({ b: base(c), R, L, lsi: Math.round((Math.min(R, L) / hi) * 100), weaker: R < L ? 'right' : L < R ? 'left' : '' });
    });
    return out.sort((a, b) => a.lsi - b.lsi);
  }

  // a labelled example: six seconds of steady walking with a smaller left knee range
  function sample() {
    const hz = 60, n = hz * 6, cols = ['time', 'pelvis_tilt', 'pelvis_list', 'pelvis_rotation', 'pelvis_tx', 'pelvis_ty', 'pelvis_tz', 'hip_flexion_r', 'hip_adduction_r', 'knee_angle_r', 'ankle_angle_r', 'hip_flexion_l', 'hip_adduction_l', 'knee_angle_l', 'ankle_angle_l', 'lumbar_extension'];
    const rows = [];
    for (let k = 0; k < n; k++) {
      const s = k / hz, ph = 2 * Math.PI * s * 0.95, pl = ph + Math.PI, knee = (p, a) => a * Math.max(0, Math.sin(p - 0.6)) ** 2 + 6 * Math.max(0, Math.sin(p + 1.2));
      rows.push([s, -8 + 2 * Math.sin(2 * ph), 3 * Math.sin(ph), 5 * Math.sin(ph + 0.3), s * 1.25, 0.95 + 0.02 * Math.sin(2 * ph), 0.01 * Math.sin(ph),
        12 + 20 * Math.sin(ph), 4 * Math.sin(ph + 0.8), knee(ph, 62), 8 * Math.sin(ph - 1.1), 12 + 19 * Math.sin(pl), 4 * Math.sin(pl + 0.8), knee(pl, 51), 7.5 * Math.sin(pl - 1.1), -3 + 2 * Math.sin(2 * ph)]
        .map((x, i) => (i === 0 ? x.toFixed(4) : x.toFixed(3))));
    }
    return `Coordinates\nversion=1\nnRows=${n}\nnColumns=${cols.length}\ninDegrees=yes\nendheader\n${cols.join('\t')}\n${rows.map((r) => r.join('\t')).join('\n')}\n`;
  }

  /* ── the chart: up to three coordinates over time ── */
  const COL = ['var(--accent)', '#c8413b', '#2e9e6b'];
  function chart(tr) {
    const P = B.pick.filter((c) => tr.data[c]).slice(0, 3); if (!P.length) return '<p class="small muted">Pick a joint below to chart it.</p>';
    const W = 760, H = 260, pad = 36, t0 = tr.t[0], t1 = tr.t[tr.t.length - 1], all = P.flatMap((c) => tr.data[c]), lo = Math.min(...all), hi = Math.max(...all), span = hi - lo || 1;
    const X = (t) => pad + ((t - t0) / (t1 - t0 || 1)) * (W - pad - 10), Y = (v) => H - 24 - ((v - lo) / span) * (H - 44);
    const step = Math.max(1, Math.floor(tr.t.length / 600));
    const lines = P.map((c, i) => `<polyline fill="none" stroke="${COL[i]}" stroke-width="2" points="${tr.t.filter((_, k) => k % step === 0).map((t, k) => `${X(t).toFixed(1)},${Y(tr.data[c][k * step]).toFixed(1)}`).join(' ')}"/>`).join('');
    const ticks = [lo, (lo + hi) / 2, hi].map((v) => `<text x="4" y="${Y(v) + 4}" class="bm-ax">${v.toFixed(0)}°</text><line x1="${pad}" x2="${W - 10}" y1="${Y(v)}" y2="${Y(v)}" class="bm-grid"/>`).join('');
    return `<svg class="bm-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(P.map(nice).join(', '))} over ${tr.dur.toFixed(1)} seconds">${ticks}${lines}<text x="${W - 10}" y="${H - 6}" text-anchor="end" class="bm-ax">${tr.dur.toFixed(1)} s</text></svg>
      <p class="bm-key small">${P.map((c, i) => `<span><i style="background:${COL[i]}"></i>${esc(nice(c))}</span>`).join('')}</p>`;
  }

  function result(tr) {
    const st = stats(tr), pr = pairs(st), coords = Object.keys(st).filter((c) => !isTrans(c));
    const single = coords.filter((c) => !side(c));
    return `<section class="card"><div class="card-h"><h2>${esc(tr.name)}</h2><span class="muted small">${tr.dur.toFixed(1)} s · ${tr.frames} frames${tr.rate ? ` · ${tr.rate} per second` : ''}${tr.deg ? '' : ' · converted from radians'}</span></div>
        ${chart(tr)}
        <div class="chips bm-pick">${coords.map((c) => `<button class="chip-btn ${B.pick.includes(c) ? 'on' : ''}" data-act="bm-pick" data-c="${esc(c)}" aria-pressed="${B.pick.includes(c)}">${esc(nice(c))}</button>`).join('')}</div>
        <div class="row"><button class="btn sm" data-act="bm-save">Save this trial’s summary</button><button class="link small" data-act="bm-close">Close</button></div></section>
      <div class="grid g-2">${pr.length ? `<section class="card"><div class="card-h"><h2>Left and right</h2><span class="muted small">Range in this trial</span></div>
          <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Joint</th><th class="num">Right</th><th class="num">Left</th><th class="num">Symmetry</th></tr></thead><tbody>${pr.map((x) => `<tr><td>${esc(NAMES[x.b] || x.b)}</td><td class="num">${x.R.toFixed(0)}°</td><td class="num">${x.L.toFixed(0)}°</td><td class="num">${pill(x.lsi >= 90 ? 'good' : x.lsi >= 80 ? 'muted' : 'warn', `${x.lsi}%`)}</td></tr>`).join('')}</tbody></table></div>
          <p class="fine">Symmetry is the smaller side’s range as a share of the larger side’s. Largest gaps first. One trial varies; compare like with like, and talk through a lasting gap with a physio or coach. The <a href="#symmetry">Symmetry lab</a> has left-right tests and retraining for the weaker side.</p></section>` : ''}
        <section class="card"><div class="card-h"><h2>Every joint</h2></div>
          <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Coordinate</th><th class="num">Lowest</th><th class="num">Highest</th><th class="num">Range</th></tr></thead><tbody>${[...single, ...coords.filter((c) => side(c))].map((c) => `<tr><td>${esc(nice(c))}</td><td class="num">${st[c].min.toFixed(0)}°</td><td class="num">${st[c].max.toFixed(0)}°</td><td class="num">${st[c].range.toFixed(0)}°</td></tr>`).join('')}</tbody></table></div></section></div>`;
  }

  OS.register('biomech', {
    title: 'Biomechanics lab', icon: 'motion',
    render() {
      const H = read().trials;
      return `${OS.ui.head('Training · movement', 'Biomechanics lab', 'Joint angles from a motion-capture file, read on this device: OpenCap’s smartphone motion capture, OpenSim, or any table with a time column. See every joint’s range, chart it, and compare left with right.')}
        ${B.trial ? result(B.trial) : `<div class="grid g-2"><section class="card"><div class="card-h"><h2>Open a motion file</h2>${pill('muted', 'Read on this device')}</div>
            <label class="field" for="bm-file"><span>OpenSim motion file (.mot or .sto), or CSV with a time column</span><input id="bm-file" type="file" accept=".mot,.sto,.csv,.tsv,.txt" data-change="bm-file"></label>
            ${B.err ? `<p class="acct-err" role="alert">${esc(B.err)}</p>` : ''}
            <div class="row"><button class="btn ghost sm" data-act="bm-sample">Try a sample walk</button></div>
            <p class="fine">The sample is made-up data, labelled as an example. Nothing in the file leaves this device, and only a summary is kept if you save it.</p></section>
          <section class="card"><div class="card-h"><h2>Getting a file from OpenCap</h2></div>
            <ol class="aft-steps small"><li>Record a movement with OpenCap: two iPhones on tripods give the most accurate result; a one-phone mode is in beta.</li>
              <li>In OpenCap’s web app, open the session and download its data.</li>
              <li>In the download, open the OpenSim data, then the kinematics folder: each trial is a .mot file.</li>
              <li>Open that file here.</li></ol>
            <p class="fine">OpenCap is open-source software from Stanford University and the University of Utah, free for research and education; check its terms for commercial use. Myo isn’t affiliated with it. <a href="https://www.opencap.ai/" target="_blank" rel="noopener noreferrer">opencap.ai ↗</a></p></section></div>`}
        ${H.length ? `<section class="card"><div class="card-h"><h2>Saved trials</h2><span class="muted small">On this device</span></div>
          <ul class="aft-list small">${H.slice().reverse().map((x, i) => { const p = pairs(x.st || {}); return `<li><b>${esc(x.name)}</b> · ${esc(fmtDate(x.at))} · ${x.dur.toFixed(1)} s${p.length ? ` · lowest symmetry ${esc(NAMES[p[0].b] || p[0].b)} ${p[0].lsi}%` : ''} <button class="link small" data-act="bm-del" data-i="${H.length - 1 - i}">Remove</button></li>`; }).join('')}</ul></section>` : ''}
        <section class="card"><div class="card-h"><h2>What this is</h2></div>
          <p class="small">OpenSim models the bones, joints and muscles of the body, and OpenCap uses it to turn smartphone video into joint angles and the forces behind them, validated against laboratory motion capture. Myo reads the joint angles. Use them to see how a movement changes over weeks, or how two sides compare; they are not a diagnosis, and Myo doesn’t change training from them on its own.</p>
          <ul class="small bm-src">${[['OpenSim: open-source software to create and analyze dynamic simulations of movement', 18018689, 'Delp 2007'], ['OpenCap: human movement dynamics from smartphone videos', 37856442, 'Uhlrich 2023']].map(([t, id, a]) => `<li><a href="https://pubmed.ncbi.nlm.nih.gov/${id}/" target="_blank" rel="noopener noreferrer">${esc(a)}</a>: ${esc(t)}</li>`).join('')}</ul></section>`;
    }
  });
  const open = (tr) => { B.trial = tr; B.err = ''; const st = stats(tr); const ks = Object.keys(st).filter((c) => base(c) === 'knee_angle'); B.pick = ks.length ? ks : Object.keys(st).filter((c) => !isTrans(c)).slice(0, 2); OS.render(); };
  OS.change('bm-file', async (el) => {
    const f = el.files && el.files[0]; if (!f) return;
    if (f.size > 40 * 1048576) { B.err = 'That file is over 40 MB. Open a single trial’s .mot file.'; OS.render(); return; }
    try { open(parse(await f.text(), f.name)); } catch (e) { B.err = e.message || String(e); OS.render(); }
  });
  OS.act('bm-sample', () => { try { open(parse(sample(), 'Example walk (made-up data)')); } catch (e) { B.err = String(e.message || e); OS.render(); } });
  OS.act('bm-pick', (el) => { const c = el.dataset.c; B.pick = B.pick.includes(c) ? B.pick.filter((x) => x !== c) : [...B.pick, c].slice(-3); OS.render(); });
  OS.act('bm-close', () => { B.trial = null; OS.render(); });
  OS.act('bm-save', () => {
    const tr = B.trial; if (!tr) return;
    const st = stats(tr), keep = Object.fromEntries(Object.entries(st).filter(([c]) => !isTrans(c)).map(([c, v]) => [c, { min: +v.min.toFixed(1), max: +v.max.toFixed(1), range: +v.range.toFixed(1) }]));
    const d = read(); d.trials = d.trials.concat([{ at: dayKey(), name: tr.name, dur: tr.dur, st: keep }]).slice(-30); write(d);
    OS.render(); OS.toast('Saved the summary on this device. The frames themselves weren’t kept.');
  });
  OS.act('bm-del', (el) => { const d = read(); d.trials.splice(+el.dataset.i, 1); write(d); OS.render(); });
  OS.biomech = { read, parse, stats, pairs, sample };
})();
