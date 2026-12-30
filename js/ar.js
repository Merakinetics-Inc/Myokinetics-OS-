/* ═══ MYOKINETICS OS v4 — AR-VISION: the camera form check for Training ═══
   Sources: live camera · uploaded video · reference demo rig.
   Pose: Google MoveNet SinglePose Lightning (17 COCO keypoints) on TensorFlow.js, model bundled in models/.
   Every source produces the same keypoint dict, so one rules engine (js/formrules.js) scores all of them. Pick any
   exercise from the directory that has a camera check; the page counts reps, times the lowering and lifting halves,
   checks every rep against the exercise's targets, shows every input it is using (source, keypoints in frame, camera
   view, load, targets), and saves the set to today's session. Frames are analysed on the device and never stored:
   a saved set keeps only its numbers (reps, scores, tempo, faults). */
(function () {
  'use strict';
  const { esc, clamp, lerp, pill, icon, dayKey } = OS;

  const PREF = 'myo-form';
  const prefs = (() => { try { return JSON.parse(localStorage.getItem(PREF) || '{}') || {}; } catch { return {}; } })();
  const savePrefs = () => { try { localStorage.setItem(PREF, JSON.stringify({ ex: AR.ex, ecc: AR.ecc, facing: AR.facing })); } catch { /* private mode */ } };
  const AR = OS.AR = { ex: prefs.ex || 'machine-shoulder-press', src: 'demo', faults: {}, ecc: [2, 3, 4].includes(prefs.ecc) ? prefs.ecc : 3, facing: prefs.facing === 'environment' ? 'environment' : 'user', paused: false, reps: 0, videoURL: null, videoName: '', load: '', unit: 'lb', target: '', presetFor: '' };
  const LEGACY = { press: 'machine-shoulder-press', squat: 'rack-squat' };
  const TFJS = 'https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@4.22.0/dist/tf.min.js';
  const MODEL_URL = 'models/movenet-lightning/model.json';
  const WEIGHTS_URL = 'models/movenet-lightning/weights.b64.txt';
  const NAMES = ['nose', 'left_eye', 'right_eye', 'left_ear', 'right_ear', 'left_shoulder', 'right_shoulder', 'left_elbow', 'right_elbow', 'left_wrist', 'right_wrist', 'left_hip', 'right_hip', 'left_knee', 'right_knee', 'left_ankle', 'right_ankle'];
  const EDGES = [['left_shoulder', 'right_shoulder'], ['left_shoulder', 'left_elbow'], ['left_elbow', 'left_wrist'], ['right_shoulder', 'right_elbow'], ['right_elbow', 'right_wrist'], ['left_shoulder', 'left_hip'], ['right_shoulder', 'right_hip'], ['left_hip', 'right_hip'], ['left_hip', 'left_knee'], ['left_knee', 'left_ankle'], ['right_hip', 'right_knee'], ['right_knee', 'right_ankle']];
  const MIN_SCORE = 0.3;

  /* ── pose engine ─────────────────────────────────────────────────── */
  const Pose = {
    model: null, loading: null, backend: '', canvas: null, ctx: null, error: '',
    load(onStatus) {
      if (this.model) return Promise.resolve(this);
      if (this.loading) return this.loading;
      this.loading = (async () => {
        onStatus('Loading TensorFlow.js…');
        if (!window.tf) await new Promise((res, rej) => { const s = document.createElement('script'); s.src = TFJS; s.onload = res; s.onerror = () => rej(new Error("TensorFlow.js didn't load. Check your connection.")); document.head.appendChild(s); });
        const tf = window.tf;
        try { if (!(await tf.setBackend('webgl'))) throw 0; } catch { await tf.setBackend('cpu'); }
        await tf.ready(); this.backend = tf.getBackend();
        onStatus('Loading MoveNet pose model, 4.8 MB…');
        // weights ship as base64 text (artifact hosting serves text, not .bin), decoded and loaded from memory
        const [spec, b64] = await Promise.all([fetch(MODEL_URL).then((r) => { if (!r.ok) throw new Error('Pose model files are missing.'); return r.json(); }), fetch(WEIGHTS_URL).then((r) => { if (!r.ok) throw new Error('Pose model weights are missing.'); return r.text(); })]);
        const bin = atob(b64.trim()), bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        this.model = await tf.loadGraphModel(tf.io.fromMemory({
          modelTopology: spec.modelTopology, format: spec.format, generatedBy: spec.generatedBy, convertedBy: spec.convertedBy, signature: spec.signature, userDefinedMetadata: spec.userDefinedMetadata,
          weightSpecs: spec.weightsManifest.flatMap((g) => g.weights), weightData: bytes.buffer
        }));
        const warm = this.model.execute(tf.zeros([1, 192, 192, 3], 'int32')); await warm.data(); warm.dispose();
        this.canvas = document.createElement('canvas'); this.canvas.width = this.canvas.height = 192;
        this.ctx = this.canvas.getContext('2d', { willReadFrequently: true });
        return this;
      })();
      this.loading.catch((e) => { this.error = (e && e.message) || 'The pose model failed to load.'; this.loading = null; });
      return this.loading;
    },
    // letterbox the frame into 192×192, run MoveNet, map keypoints back to source pixels
    async estimate(src, w, h) {
      const S = 192, k = Math.min(S / w, S / h), dw = w * k, dh = h * k, ox = (S - dw) / 2, oy = (S - dh) / 2;
      this.ctx.fillStyle = '#000'; this.ctx.fillRect(0, 0, S, S); this.ctx.drawImage(src, ox, oy, dw, dh);
      const tf = window.tf;
      const out = tf.tidy(() => this.model.execute(tf.browser.fromPixels(this.canvas).toInt().expandDims(0)));
      const d = await out.data(); out.dispose();
      const kp = {};
      for (let i = 0; i < 17; i++) kp[NAMES[i]] = { x: (d[i * 3 + 1] * S - ox) / k, y: (d[i * 3] * S - oy) / k, score: d[i * 3 + 2] };
      return kp;
    }
  };
  OS.Pose = Pose;

  const smoothKp = (prev, next, a = 0.55) => {
    if (!prev) return next; const o = {};
    for (const n of NAMES) { const p = prev[n], q = next[n]; o[n] = q.score < MIN_SCORE || !p || p.score < MIN_SCORE ? q : { x: lerp(p.x, q.x, a), y: lerp(p.y, q.y, a), score: q.score }; }
    return o;
  };

  /* ── the exercise being checked, and what Training says about it today ── */
  function exOf() {
    const X = OS.exlib; if (!X) return null;
    let e = X.byId(LEGACY[AR.ex] || AR.ex) || X.find(AR.ex);
    if (!e || !X.checkable(e)) e = X.byId('machine-shoulder-press');
    AR.ex = e.id;
    return e;
  }
  const sesEx = (s, e) => (s.training && s.training.session ? s.training.session.exercises.find((x) => x.xd === e.id || (OS.exlib.find(x.name) === e)) : null);
  // load, unit and target from today's session (the next set not done yet), else the directory's default
  function preset(s, e) {
    if (AR.presetFor === e.id) return;
    const x = sesEx(s, e), next = x && x.sets.find((y) => !y.done);
    AR.presetFor = e.id;
    if (x) { AR.unit = x.target.unit === 's' ? 's' : x.target.unit || 'lb'; AR.load = e.hold ? '' : String(next ? next.w : x.target.load); AR.target = String(e.hold ? (next ? next.w : x.target.load) || e.def[1] : x.target.reps); }
    else { AR.unit = e.hold ? 's' : AR.unit === 's' ? 'lb' : AR.unit; AR.load = ''; AR.target = String(e.def[1]); }
  }
  const tgtN = () => Math.max(0, Math.round(+AR.target || 0));
  const cap = (t) => (t ? t[0].toUpperCase() + t.slice(1) : t);
  const reps = (n) => `${n} rep${n === 1 ? '' : 's'}`;
  const fmt1 = (v) => (v == null || !Number.isFinite(+v) ? '–' : (+v).toFixed(1));

  /* ── view ────────────────────────────────────────────────────────── */
  OS.register('ar', {
    title: 'Form check', icon: 'ar',
    render(s) {
      const X = OS.exlib, e = exOf();
      if (!e) return `${OS.ui.head('Training', 'Form check', 'The exercise directory did not load. Reload the page.')}`;
      preset(s, e);
      const P = X.patternOf(e), live = AR.src !== 'demo', hold = !!P.hold, noTempo = e.x.tempo === false;
      const seg = (act, key, opts) => `<div class="seg" role="group">${opts.map(([v, l]) => `<button class="${AR[key] === v ? 'on' : ''}" data-act="${act}" data-v="${v}" aria-pressed="${AR[key] === v}">${l}</button>`).join('')}</div>`;
      const opts = X.CATS.map(([k, n]) => { const L = X.LIB.filter((x) => x.cat === k && X.checkable(x)); return L.length ? `<optgroup label="${esc(n)}">${L.map((x) => `<option value="${x.id}" ${x.id === e.id ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</optgroup>` : ''; }).join('');
      const inSes = sesEx(s, e);
      return `${OS.ui.head('AR-Vision v2.4 · camera form check', 'Form check', `Rep-by-rep technique feedback for ${X.LIB.filter(X.checkable).length} exercises. MoveNet pose tracking runs on your device; nothing leaves it.`, `<button class="btn ghost" data-act="go" data-to="exercises">${icon('athlete', 16)} Exercise directory</button><button class="btn ghost" data-act="go" data-to="training">${icon('training', 16)} Today's session</button>`)}
      <div class="ar-ctl fc-ctl">
        ${seg('ar-src', 'src', [['camera', 'Live camera'], ['video', 'Your video'], ['demo', 'Reference demo']])}
        <label class="field-inline">Exercise <select id="fc-ex" data-change="fc-ex">${opts}</select></label>
        ${AR.src === 'video' ? `<label class="btn ghost sm file">${icon('upload', 14)} ${AR.videoURL ? 'Change video' : 'Choose video'}<input id="ar-file" type="file" accept="video/*" data-change="ar-file"></label>` : ''}
        ${AR.src === 'camera' ? `<button class="btn ghost sm" data-act="fc-flip">${icon('ar', 14)} ${AR.facing === 'user' ? 'Use back camera' : 'Use front camera'}</button>` : ''}
        <button class="btn ghost sm" data-act="ar-pause" id="ar-pause">${AR.paused ? icon('play', 14) + ' Resume' : icon('pause', 14) + ' Pause'}</button>
      </div>
      <div class="ar-ctl fc-ctl fc-set-in">
        ${hold ? '' : `<label class="field-inline">Load <input class="fc-num" type="number" min="0" step="0.5" inputmode="decimal" value="${esc(AR.load)}" placeholder="${e.eq === 'bodyweight' ? 'bodyweight' : '0'}" data-change="fc-load" aria-label="Load"></label>
        <label class="field-inline"><span class="sr">Unit</span><select data-change="fc-unit">${['lb', 'kg'].map((u) => `<option ${AR.unit === u ? 'selected' : ''}>${u}</option>`).join('')}</select></label>`}
        <label class="field-inline">${hold ? 'Target hold' : 'Target reps'} <input class="fc-num" type="number" min="1" max="${hold ? 600 : 100}" inputmode="numeric" value="${esc(AR.target)}" data-change="fc-target" aria-label="${hold ? 'Target seconds' : 'Target reps'}">${hold ? ' s' : ''}</label>
        ${hold ? '' : `<label class="field-inline" for="ar-ecc">Lowering target <select id="ar-ecc" data-change="ar-ecc" ${noTempo ? 'disabled' : ''}>${[2, 3, 4].map((n) => `<option value="${n}" ${AR.ecc === n ? 'selected' : ''}>${n} s</option>`).join('')}</select></label>`}
        <span class="muted small">${inSes ? `${icon('check', 12)} In today's session` : 'Not in today\'s session yet: saving adds it.'}</span>
      </div>
      ${!live ? `<div class="faults"><span class="muted small">Show a fault</span>${P.demo.map(([id, n]) => `<button class="chip-btn ${AR.faults[id] ? 'on' : ''}" data-act="ar-fault" data-f="${id}" aria-pressed="${!!AR.faults[id]}">${esc(n)}</button>`).join('')}</div>` : ''}
      <div class="grid g-ar">
        <div class="stack">
          <section class="card flush ar-stage">
            <canvas id="arc" aria-label="Pose overlay for ${esc(e.name)}"></canvas>
            <div class="ar-badge"><span class="live" id="ar-status"><i></i>${live ? 'Starting…' : 'Reference demo'}</span></div>
            <div class="ar-msg" id="ar-msg" hidden></div>
            <p class="ar-tip small">${icon('ar', 13)} <b>${esc(P.view)}.</b> ${esc(P.tip)}</p>
          </section>
          <section class="card flush"><div class="card-h pad"><h2>This set</h2><span class="muted small" id="fc-sum-h">${hold ? 'Timed hold' : 'Every rep, scored'}</span></div>
            <div id="fc-set"></div>
            <div class="fc-save pad"><button class="btn" data-act="fc-save">${icon('check', 14)} Save set to session</button><button class="btn ghost" data-act="fc-clear">Clear set</button><span class="muted small" id="fc-save-note">${live ? `Saves to ${esc(e.name)} in today's session.` : 'The reference demo is for practice and isn\'t saved.'}</span></div>
          </section>
        </div>
        <div class="stack">
          <section class="card"><div class="kv4 ar-kv fc-kv" id="ar-kv"></div></section>
          <section class="card"><div class="card-h"><h2>Correction feed</h2><span class="muted small">newest first</span></div><ul class="cues" id="ar-cues"></ul></section>
          <section class="card flush"><div class="card-h pad"><h2>Joint angles</h2><span class="muted small">live</span></div><div class="tbl-wrap"><table class="tbl compact"><thead><tr><th>Joint</th><th class="r">Now</th><th class="r">Target</th><th>Status</th></tr></thead><tbody id="ar-angles"></tbody></table></div></section>
          <section class="card flush"><div class="card-h pad"><h2>Tracked inputs</h2><span class="muted small">what the check is using</span></div><div class="tbl-wrap"><table class="tbl compact fc-inputs"><tbody id="fc-inputs"></tbody></table></div></section>
          <section class="card"><div class="card-h"><h2>What it checks</h2><span class="muted small">${esc(P.name)}</span></div>
            <ul class="fc-checks small">${P.checks.map((c) => `<li>${esc(c.name)}${(c.fix || e.fix[c.id]) && X.fixFor(e, c.id) ? `<span class="muted"> · drill: ${esc(X.fixFor(e, c.id).name)}</span>` : ''}</li>`).join('')}${!hold && !noTempo ? '<li>Lowering speed against your target</li>' : ''}</ul>
            <ol class="xd-cues small">${e.cues.map((c) => `<li>${esc(c)}</li>`).join('')}</ol></section>
        </div>
      </div>
      <p class="fine">Pose model: Google MoveNet SinglePose Lightning, 17 body keypoints, running locally with TensorFlow.js. Video frames are analysed on your device and never recorded or uploaded; a saved set keeps only its numbers (reps, scores, tempo, faults) with your training log. ${live ? '' : 'The reference demo moves a stick figure through the same rules so you can see each fault get caught. '}Angles from one 2D camera are estimates: they change with camera angle and clothing. Form cues are coaching guidance, not a clinical assessment. Stop if anything hurts.</p>`;
    },
    mount(root) { return arMount(root); }
  });

  const rerender = () => { AR.paused = false; OS.render(); };
  OS.act('ar-src', (el) => { AR.src = el.dataset.v; rerender(); });
  OS.change('fc-ex', (el) => { AR.ex = el.value; AR.faults = {}; AR.presetFor = ''; savePrefs(); rerender(); });
  OS.act('ar-fault', (el) => { AR.faults[el.dataset.f] = !AR.faults[el.dataset.f]; el.classList.toggle('on'); el.setAttribute('aria-pressed', !!AR.faults[el.dataset.f]); });
  OS.change('ar-ecc', (el) => { AR.ecc = +el.value; savePrefs(); if (AR._paint) AR._paint(); });
  OS.change('fc-load', (el) => { AR.load = el.value; if (AR._paint) AR._paint(); });
  OS.change('fc-unit', (el) => { AR.unit = el.value === 'kg' ? 'kg' : 'lb'; if (AR._paint) AR._paint(); });
  OS.change('fc-target', (el) => { AR.target = el.value; if (AR._paint) AR._paint(); });
  OS.act('fc-flip', () => { AR.facing = AR.facing === 'user' ? 'environment' : 'user'; savePrefs(); rerender(); });
  OS.change('ar-file', (el) => {
    const f = el.files && el.files[0]; if (!f) return;
    if (AR.videoURL) URL.revokeObjectURL(AR.videoURL);
    AR.videoURL = URL.createObjectURL(f); AR.videoName = f.name; rerender();
  });
  OS.act('ar-pause', (el) => {
    const v = AR._video;
    if (v && v.ended) { if (AR._an) AR._an.reset(); if (AR._paint) AR._paint(true); v.currentTime = 0; AR.paused = false; v.play().catch(() => {}); }
    else { AR.paused = !AR.paused; if (v) { AR.paused ? v.pause() : v.play().catch(() => {}); } }
    el.innerHTML = AR.paused ? icon('play', 14) + ' Resume' : icon('pause', 14) + ' Pause';
  });
  // open the form check from anywhere (Training, the directory, rehab plans) with an exercise picked
  function openCheck(id) {
    const X = OS.exlib, e = id ? (X.byId(LEGACY[id] || id) || X.find(id)) : null;
    if (e && X.checkable(e)) { AR.ex = e.id; AR.presetFor = ''; AR.faults = {}; savePrefs(); }
    else if (e && e.motion) { if (OS.motion && OS.motion.setTest) OS.motion.setTest(e.motion); OS.go('motion'); return; }
    OS.go('ar');
  }
  OS.act('fc-open', (el) => openCheck(el.dataset.ex));
  OS.act('ar-open', (el) => openCheck(el.dataset.ex));
  OS.act('fc-clear', () => { if (AR._an) AR._an.reset(); if (AR._paint) AR._paint(true); });
  OS.act('fc-drill', (el) => { const e = OS.exlib.byId(el.dataset.id); if (e) OS.exlib.addToSession(e); });
  OS.act('fc-save', () => {
    const an = AR._an, e = exOf(); if (!an || !e) return;
    const sum = an.summary(true);
    if (!sum) { OS.toast(an.pattern.hold ? 'Hold the position for at least a second first.' : 'No reps counted yet.'); return; }
    if (AR.src === 'demo') { OS.toast('The reference demo is practice, so it isn\'t saved. Switch to Live camera or Your video to save your own set.'); return; }
    const hold = !!sum.hold, load = hold ? 0 : Math.max(0, +AR.load || 0), unit = hold ? 's' : AR.unit;
    const entry = { d: dayKey(), at: new Date().toISOString(), ex: e.id, src: AR.src, view: sum.view || '', reps: sum.reps, clean: sum.clean, score: sum.score, faults: sum.faults, top: sum.top, load, unit,
      ...(hold ? { sec: sum.sec, good: sum.good } : { ecc: sum.ecc, con: sum.con, pause: sum.pause, rom: sum.rom, slow: sum.slow }) };
    const r = OS.training.logSet(e, hold ? { w: sum.sec, r: 1 } : { w: load, r: sum.reps }, { score: sum.score, clean: sum.clean, reps: sum.reps, top: sum.top }, entry);
    an.reset(); if (AR._paint) AR._paint(true);
    OS.toast(`Saved to ${e.name}: set ${r.set}, ${hold ? `${sum.sec} s hold` : `${reps(sum.reps)}${load ? ` at ${load} ${unit}` : ''}`}, form ${sum.score}/100.`);
    if (r.pr) OS.toast(`New personal record, ${e.name}.`);
  });

  function arMount(root) {
    const cv = root.querySelector('#arc'); if (!cv) return;
    const ctx = cv.getContext('2d'), e = exOf(), X = OS.exlib, P = X.patternOf(e), hold = !!P.hold;
    const kvEl = root.querySelector('#ar-kv'), angEl = root.querySelector('#ar-angles'), cueEl = root.querySelector('#ar-cues'), inEl = root.querySelector('#fc-inputs'), setEl = root.querySelector('#fc-set');
    const statusEl = root.querySelector('#ar-status'), msgEl = root.querySelector('#ar-msg');
    const css = getComputedStyle(document.documentElement), col = (n) => css.getPropertyValue(n).trim();
    const dpr = window.devicePixelRatio || 1, live = AR.src !== 'demo';
    let W = 600, H = 440, view = { k: 1, ox: 0, oy: 0 }, raf, alive = true, stream = null, video = null;
    let kp = null, lastRes = null, busy = false, errored = false, frames = 0, fpsT = performance.now(), fps = 0, scan = 0, lastT = performance.now(), seen = { n: 0, conf: 0 }, analysed = 0, ended = false;

    const cues = [];
    const addCue = (sev, text) => { if (cues[0] && cues[0].text === text && Date.now() - cues[0].at < 4000) return; cues.unshift({ sev, text, at: Date.now() }); cues.length = Math.min(cues.length, 8); renderCues(); };
    const renderCues = () => { cueEl.innerHTML = cues.map((c) => `<li class="cue cue-${c.sev}"><span class="cue-dot"></span><p>${esc(c.text)}</p><span class="muted small num">${Math.round((Date.now() - c.at) / 1000)}s</span></li>`).join('') || `<li class="muted small">${hold ? 'Cues appear once you are in position.' : live ? 'Cues appear after your first full rep.' : 'Watching the first rep…'}</li>`; };
    renderCues();
    const an = AR._an = OS.formRules.makeAnalyzer(e, { target: () => AR.ecc, onCue: addCue, onRep: () => renderSet() });
    const setStatus = (t, ok = true) => { statusEl.innerHTML = `<i></i>${esc(t)}`; statusEl.classList.toggle('off', !ok); };
    const setMsg = (t) => { msgEl.hidden = !t; msgEl.textContent = t || ''; };

    // ── this set: every rep with its score, tempo, range and faults, then the summary and the drill for the top fault ──
    function renderSet() {
      const sum = an.summary(), L = an.st.list, tg = tgtN();
      AR.reps = hold ? 0 : L.length;
      if (!sum) { setEl.innerHTML = `<p class="muted small pad">${hold ? `Get into position and hold${tg ? ` for ${tg} s` : ''}. Myo times the seconds in good form.` : `No reps yet. ${live ? 'Start your set' : 'The demo starts its set'}; each rep is scored when you return to the start position.`}</p>`; return; }
      const top = sum.top && sum.top !== 'tempo' ? X.fixFor(e, sum.top) : null;
      const cleanShare = hold ? sum.good / Math.max(1, sum.sec) : sum.clean / Math.max(1, sum.reps), verdict = sum.score >= 85 && cleanShare >= 0.5 ? ['good', 'Good form'] : sum.score >= 70 ? ['warn', 'Mostly good'] : ['bad', 'Needs work'];
      const sumLine = hold
        ? `<p class="fc-sum">${pill(verdict[0], verdict[1])} <b class="num">${sum.good} of ${sum.sec} s</b> in good form${tg ? ` · target ${tg} s${sum.sec >= tg ? ' reached' : ''}` : ''}${sum.top ? ` · most time lost to: ${esc(X.faultName(e, sum.top).toLowerCase())}` : ''}</p>`
        : `<p class="fc-sum">${pill(verdict[0], verdict[1])} Form <b class="num">${sum.score}/100</b> · <b class="num">${sum.clean} of ${sum.reps}</b> reps clean${tg ? ` · target ${tg}${sum.reps >= tg ? ' reached' : ''}` : ''} · lower <b class="num">${fmt1(sum.ecc)} s</b>, lift <b class="num">${fmt1(sum.con)} s</b>${sum.slow != null ? ` · rep speed loss <b class="num">${sum.slow}%</b>${sum.slow >= 30 ? ' (close to your limit)' : ''}` : ''}${sum.top ? ` · most often: ${esc(X.faultName(e, sum.top).toLowerCase())}` : ''}</p>`;
      const R = OS.procedure ? OS.procedure.recovery(OS.state) : null;
      const drill = top && R && R.phase === 'recovering' ? `<p class="small fc-drill">${icon('alert', 13)} You are recovering from ${esc(R.name)}, so Myo isn't suggesting drills. Follow the rehab plan your surgical team gave you.</p>` : top ? `<p class="small fc-drill">${icon('coach', 13)} Drill for ${esc(X.faultName(e, sum.top).toLowerCase())}: <b>${esc(top.name)}</b>. ${esc(top.cues[0])} <button class="link small" data-act="fc-drill" data-id="${top.id}">Add it to today</button></p>` : '';
      const table = hold ? '' : `<div class="tbl-wrap"><table class="tbl compact fc-reps"><thead><tr><th>Rep</th><th class="r">Score</th><th class="r">Lower</th><th class="r">Lift</th><th class="r">Range</th><th>Measured</th><th>Faults</th></tr></thead><tbody>${L.slice().reverse().map((r) => `<tr><td class="num">${r.n}</td><td class="r num">${pill(r.score >= 85 ? 'good' : r.score >= 70 ? 'warn' : 'bad', String(r.score))}</td><td class="r num">${fmt1(r.ecc)} s</td><td class="r num">${fmt1(r.con)} s</td><td class="r num">${r.rom}%</td><td class="small mono">${esc(r.key)}</td><td class="small">${r.faults.length ? r.faults.map((f) => esc(X.faultName(e, f))).join(', ') : '<span class="muted">none</span>'}</td></tr>`).join('')}</tbody></table></div>`;
      setEl.innerHTML = `<div class="pad">${sumLine}${drill}</div>${table}`;
    }

    // ── tracked inputs: everything the check is reading, live ──
    function renderInputs() {
      const sum = an.summary(), tg = tgtN();
      const rows = [
        ['Source', AR.src === 'demo' ? 'Reference demo (stick figure)' : AR.src === 'camera' ? `Live camera, ${AR.facing === 'user' ? 'front' : 'back'}` : `Video: ${esc(AR.videoName || 'none chosen')}`],
        ['Pose model', AR.src === 'demo' ? 'Not needed for the demo' : Pose.model ? `MoveNet Lightning · ${esc(Pose.backend.toUpperCase())} · ${fps} fps` : Pose.error ? esc(Pose.error) : 'Loading…'],
        ['Body points in frame', `${seen.n} of 17${seen.n ? ` · confidence ${Math.round(seen.conf * 100)}%` : ''}`],
        ['Camera view', lastRes && lastRes.ready ? `${lastRes.view === 'front' ? 'Facing the camera' : 'Side-on'}${lastRes.side ? `, ${lastRes.side} side nearest` : ''}` : lastRes && lastRes.msg ? esc(lastRes.msg) : '—'],
        ['Exercise', `${esc(e.name)} · ${esc(P.name.toLowerCase())} rules`],
        ...(hold ? [['Target', tg ? `${tg} s hold` : '—']] : [['Load', +AR.load ? `${esc(AR.load)} ${esc(AR.unit)}` : e.eq === 'bodyweight' ? 'Bodyweight' : 'Not set'], ['Target', tg ? reps(tg) : '—'], ['Lowering target', e.x.tempo === false ? 'Off for this exercise' : `${AR.ecc} s`]]),
        ['Frames analysed', `${analysed.toLocaleString()}`],
        ['Set so far', sum ? (hold ? `${sum.sec} s held, ${sum.good} s good` : `${reps(sum.reps)}, ${sum.clean} clean`) : 'Nothing yet']
      ];
      inEl.innerHTML = rows.map(([k, v]) => `<tr><th scope="row">${k}</th><td>${v}</td></tr>`).join('');
    }

    function panels(res) {
      const sum = an.summary(), last = an.st.list[an.st.list.length - 1], tg = tgtN();
      if (hold) {
        const h = an.st.hold;
        kvEl.innerHTML = `<div><span>Held</span><b class="num">${Math.round(h.sec)} s${tg ? ` / ${tg}` : ''}</b></div><div><span>In good form</span><b class="num">${Math.round(h.good)} s</b></div><div><span>Status</span><b>${res && res.ready ? cap(res.phase) : 'Out of position'}</b></div><div><span>Form score</span><b class="num">${sum ? sum.score : '–'}</b></div>`;
      } else {
        kvEl.innerHTML = `<div><span>Reps</span><b class="num">${an.st.reps}${tg ? ` / ${tg}` : ''}</b></div><div><span>Phase</span><b>${res && res.ready ? cap(res.phase) : '—'}</b></div><div><span>Last rep lower / lift</span><b class="num">${last ? `${fmt1(last.ecc)} / ${fmt1(last.con)} s` : '–'}</b></div><div><span>Range now</span><b class="num">${res && res.ready ? res.rom.toFixed(0) : 0}%</b></div><div><span>Form score</span><b class="num">${sum ? sum.score : '–'}</b></div><div><span>Clean reps</span><b class="num">${sum ? `${sum.clean} of ${sum.reps}` : '–'}</b></div>`;
      }
      if (res && res.ready) angEl.innerHTML = res.rows.map(([n, v, tgx, st, u]) => `<tr><td>${esc(n)}</td><td class="r num">${(+v).toFixed(0)}${u || '°'}</td><td class="r num muted">${esc(tgx)}</td><td>${pill(st, st === 'good' ? 'OK' : st === 'warn' ? 'Watch' : 'Fix')}</td></tr>`).join('');
      renderInputs();
    }
    AR._paint = (setToo) => { panels(lastRes); if (setToo) renderSet(); };
    panels(null); renderSet();

    // canvas sizing: demo uses a fixed 600×440 stage; video/camera fit the source aspect
    const size = () => {
      const cw = cv.parentElement.clientWidth;
      let srcW = 600, srcH = 440;
      if (video && video.videoWidth) { srcW = video.videoWidth; srcH = video.videoHeight; }
      const ch = Math.min(cw * srcH / srcW, live ? 620 : cw * 440 / 600);
      cv.width = cw * dpr; cv.height = ch * dpr; cv.style.width = cw + 'px'; cv.style.height = ch + 'px';
      W = cw; H = ch;
      const k = Math.min(cw / srcW, ch / srcH); view = { k, ox: (cw - srcW * k) / 2, oy: (ch - srcH * k) / 2 };
    };
    size(); const ro = new ResizeObserver(size); ro.observe(cv.parentElement);

    // ── drawing ──
    const map = (p) => [view.ox + p.x * view.k, view.oy + p.y * view.k];
    function bg() {
      ctx.fillStyle = col('--stage'); ctx.fillRect(0, 0, W, H);
      if (live && video && video.readyState >= 2) { ctx.drawImage(video, view.ox, view.oy, video.videoWidth * view.k, video.videoHeight * view.k); ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(0, 0, W, H); }
      else {
        ctx.strokeStyle = col('--stage-grid'); ctx.lineWidth = 1;
        for (let x = 0; x < W; x += 30) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
        for (let y = 0; y < H; y += 30) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
      }
      scan = (scan + 2.2) % H; const g = ctx.createLinearGradient(0, scan - 40, 0, scan); g.addColorStop(0, 'rgba(56,189,248,0)'); g.addColorStop(1, 'rgba(56,189,248,0.12)'); ctx.fillStyle = g; ctx.fillRect(0, scan - 40, W, 40);
      ctx.strokeStyle = col('--accent'); ctx.lineWidth = 2; const c = 18;
      [[8, 8, 1, 1], [W - 8, 8, -1, 1], [8, H - 8, 1, -1], [W - 8, H - 8, -1, -1]].forEach(([x, y, sx, sy]) => { ctx.beginPath(); ctx.moveTo(x, y + sy * c); ctx.lineTo(x, y); ctx.lineTo(x + sx * c, y); ctx.stroke(); });
    }
    function skeleton(kpts, res) {
      const good = col('--accent'), bad = col('--bad'), hot = an.st.hot;
      const ok = (n) => kpts[n] && kpts[n].score >= MIN_SCORE;
      ctx.lineCap = 'round';
      EDGES.forEach(([a, b]) => { if (!ok(a) || !ok(b)) return; const p = map(kpts[a]), q = map(kpts[b]); ctx.strokeStyle = hot[a] || hot[b] ? bad : good; ctx.globalAlpha = Math.min(kpts[a].score, kpts[b].score) < 0.6 ? 0.45 : 1; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); });
      ctx.globalAlpha = 1;
      if (ok('nose')) { const n = map(kpts.nose); ctx.strokeStyle = hot.nose ? bad : good; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(n[0], n[1], live ? 12 : Math.max(10, 20 * view.k), 0, Math.PI * 2); ctx.stroke(); }
      NAMES.forEach((n) => { if (n.includes('eye') || n.includes('ear') || n === 'nose' || !ok(n)) return; const p = map(kpts[n]); ctx.fillStyle = col('--stage'); ctx.strokeStyle = hot[n] ? bad : good; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(p[0], p[1], 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); });
      if (res && res.ready) res.arcs.forEach(([a, b, c, deg]) => {
        if (!ok(a) || !ok(b) || !ok(c)) return;
        const A = map(kpts[a]), B = map(kpts[b]), C = map(kpts[c]), colr = hot[b] ? bad : good;
        const a1 = Math.atan2(A[1] - B[1], A[0] - B[0]), a2 = Math.atan2(C[1] - B[1], C[0] - B[0]);
        let d = a2 - a1; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
        ctx.strokeStyle = colr; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(B[0], B[1], 22, a1, a1 + d, d < 0); ctx.stroke();
        const mid = a1 + d / 2, tx = B[0] + Math.cos(mid) * 42, ty = B[1] + Math.sin(mid) * 42 + 4, label = (+deg).toFixed(0) + '°';
        ctx.font = '700 12px "Space Mono", ui-monospace, monospace'; ctx.textAlign = 'center';
        const tw = ctx.measureText(label).width + 8; ctx.fillStyle = 'rgba(4,10,9,0.72)'; ctx.fillRect(tx - tw / 2, ty - 12, tw, 16);
        ctx.fillStyle = colr; ctx.fillText(label, tx, ty); ctx.textAlign = 'left';
      });
    }
    function hud(res) {
      ctx.fillStyle = col('--accent'); ctx.font = '11px "Space Mono", ui-monospace, monospace';
      ctx.fillText(`AR-VISION v2.4 · ${e.name.toUpperCase()} · ${(res && res.ready ? res.phase : '—').toUpperCase()}`, 18, 26);
      // the big counter: reps, or seconds held
      const big = hold ? `${Math.round(an.st.hold.sec)} s` : `${an.st.reps}${tgtN() ? '/' + tgtN() : ''}`;
      ctx.font = '700 28px "Space Mono", ui-monospace, monospace'; ctx.textAlign = 'right'; ctx.fillStyle = 'rgba(4,10,9,0.55)'; const tw = ctx.measureText(big).width + 16; ctx.fillRect(W - tw - 14, H - 54, tw, 38);
      ctx.fillStyle = col('--accent'); ctx.fillText(big, W - 22, H - 25); ctx.textAlign = 'left';
      ctx.font = '10px "Space Mono", ui-monospace, monospace'; ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.fillText(hold ? 'HELD' : 'REPS', W - tw - 10, H - 60);
      if (live) { ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.font = '11px "Space Mono", ui-monospace, monospace'; ctx.fillText(Pose.model ? `${Pose.backend.toUpperCase()} · ${fps} fps · ${seen.n}/17 points` : '', 18, H - 16); }
    }
    const count = (k) => { let n = 0, c = 0; NAMES.forEach((nm) => { if (k[nm] && k[nm].score >= MIN_SCORE) { n++; c += k[nm].score; } }); seen = { n, conf: n ? c / n : 0 }; };

    // ── live sources ──
    async function startLive() {
      video = document.createElement('video'); video.muted = true; video.playsInline = true; video.setAttribute('playsinline', ''); AR._video = video;
      if (AR.src === 'camera') {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { setStatus('Camera unavailable', false); setMsg("This view can't use a camera. Choose Your video and upload a recording of your set instead."); return; }
        try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: AR.facing, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false }); }
        catch (err) { setStatus('Camera blocked', false); setMsg(err && err.name === 'NotAllowedError' ? 'Camera access was blocked. Allow it in your browser, or choose Your video and upload a recording.' : "This view can't open a camera. Choose Your video and upload a recording of your set instead."); return; }
        if (!alive) { stream.getTracks().forEach((t) => t.stop()); return; }
        video.srcObject = stream;
      } else {
        if (!AR.videoURL) { setStatus('No video yet', false); setMsg(`Choose a video of one set. ${P.tip}`); return; }
        video.src = AR.videoURL; video.loop = false;
        video.addEventListener('ended', () => { ended = true; AR.paused = true; setStatus('Video finished'); setMsg(''); const b = document.getElementById('ar-pause'); if (b) b.innerHTML = icon('play', 14) + ' Replay'; renderSet(); panels(lastRes); });
        video.addEventListener('play', () => { ended = false; });
      }
      await new Promise((res) => { if (video.readyState >= 1) res(); else video.onloadedmetadata = res; });
      size();
      try { await video.play(); } catch { setMsg('Press Resume to start the video.'); AR.paused = true; }
      setStatus('Loading pose model…');
      try { await Pose.load((t) => setStatus(t)); }
      catch { setStatus('Model failed', false); setMsg(Pose.error || 'The pose model failed to load.'); renderInputs(); return; }
      if (!alive) return;
      setStatus(`Tracking · ${AR.src === 'camera' ? 'live camera' : AR.videoName}`); setMsg('');
    }
    if (live) startLive();

    async function infer() {
      if (busy || !Pose.model || !video || video.readyState < 2 || video.paused || !video.videoWidth) return;
      busy = true;
      try {
        const raw = await Pose.estimate(video, video.videoWidth, video.videoHeight);
        if (!alive) return;
        kp = smoothKp(kp, raw); count(kp); analysed++;
        // a video is timed by its own clock, so a slow device still measures tempo correctly
        lastRes = an.step(kp, AR.src === 'video' ? video.currentTime * 1000 : performance.now());
        if (!lastRes.ready) setMsg(lastRes.msg); else if (!msgEl.hidden && msgEl.textContent !== '') setMsg('');
        frames++; const now = performance.now(); if (now - fpsT > 1000) { fps = Math.round(frames * 1000 / (now - fpsT)); frames = 0; fpsT = now; }
        if (frames % 3 === 0) panels(lastRes);
        if (errored) { errored = false; setStatus(`Tracking · ${AR.src === 'camera' ? 'live camera' : AR.videoName}`); }
      } catch (err) { errored = true; console.warn('AR-Vision inference', err); setStatus('Tracking paused, retrying', false); }
      finally { busy = false; }
    }

    // ── demo clock: the rig runs on its own time so pausing freezes it ──
    let dt = 0, frame = 0;
    const loop = (now) => {
      if (!alive) return;
      raf = requestAnimationFrame(loop); frame++;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (live) {
        infer();
        bg(); if (kp) skeleton(kp, lastRes); hud(lastRes);
      } else {
        if (AR.paused) { lastT = now; return; }
        // a background tab pauses animation frames: cap each step so the demo slows down instead of skipping a rep
        dt += Math.min(100, now - lastT); lastT = now;
        const rig = OS.formRules.rig(e, dt, AR.faults, AR.ecc);
        view = { k: Math.min(W / 600, H / 440), ox: (W - 600 * Math.min(W / 600, H / 440)) / 2, oy: 0 };
        bg();
        ctx.save(); ctx.translate(view.ox, view.oy); ctx.scale(view.k, view.k); rig.scene(ctx, col); ctx.restore();
        count(rig.kp); analysed++;
        lastRes = an.step(rig.kp, dt);
        skeleton(rig.kp, lastRes); hud(lastRes);
        if (frame % 6 === 0) panels(lastRes);
      }
      if (frame % 60 === 0) { renderCues(); if (hold) renderSet(); }
    };
    raf = requestAnimationFrame(loop);
    return () => {
      alive = false; cancelAnimationFrame(raf); ro.disconnect(); AR._paint = null;
      if (stream) stream.getTracks().forEach((t) => t.stop());
      if (video) { video.pause(); video.removeAttribute('src'); video.srcObject = null; }
      AR._video = null;
    };
  }
})();
