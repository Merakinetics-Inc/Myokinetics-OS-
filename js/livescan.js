/* ═══ MYO — LIVE BODY SCAN: every input this device has, read live and mapped onto the body's systems ═══
   Inputs    · detected when the page opens: camera, microphone, motion sensors, Bluetooth, touch screen and the
               member's own record (labs, vitals, wearables). Each input lights up the readings it can make.
   Scan      · a guided scan of about eight minutes, one station at a time, all computed on the device:
               Face (camera): heart rate from the colour changes the pulse makes in facial skin (POS method,
                 Wang et al. 2017, via OS.face) and breathing rate from the slow rise and fall of the same signal
               Stand still (motion sensors): body sway        Hand out (motion sensors): hand steadiness and tremor rhythm
               Taps and reaction (touch): tapping speed and reaction time
               Voice (microphone): how long a steady "ahh" lasts (maximum phonation time) and how steady it is
               Devices (Bluetooth): blood pressure, oxygen, weight, temperature, heart rate and HRV from standard
                 health devices (the GATT parsers in OS.connect)
               Skin (camera): photos of skin spots by body region with an ABCDE self-check, kept to compare over time
   Systems   · a live panel of eight body systems fills in as readings arrive: what was measured now, what comes
               from the record, and what only a clinic can check (ECG rhythm, spirometry, blood tests, skin exam)
   Limits    · no phone can read every function of the body. Camera and motion readings are wellness estimates,
               not diagnoses; Myo never judges a skin spot. Video and audio are processed in memory and never stored
               or sent; skin photos stay on this device (IndexedDB); a scan's numbers are saved only when the member
               chooses. Demo mode runs the same pipeline on a synthetic signal and is never saved. */
(function () {
  'use strict';
  const { esc, icon, pill, clamp, dayKey } = OS;
  const r1 = (x) => Math.round(x * 10) / 10, mean = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);
  const sd = (a) => { const m = mean(a); return Math.sqrt(mean(a.map((x) => (x - m) ** 2))); };
  const now = () => performance.now() / 1000;

  /* ── stations and readings ── */
  // [id, name, input, seconds (0 = untimed), what it reads, how to do it]
  const STEPS = [
    ['face', 'Face', 'camera', 45, 'Heart rate and breathing rate', 'Sit still in even light, fit your face inside the oval and breathe normally.'],
    ['still', 'Stand still', 'motion', 30, 'Balance (body sway)', 'Stand with your feet together, holding the phone flat against your chest with both hands, eyes open.'],
    ['tremor', 'Hand out', 'motion', 15, 'Hand steadiness', 'Sit down and hold the phone in one hand with your arm straight out in front of you.'],
    ['taps', 'Taps and reaction', 'touch', 0, 'Tapping speed and reaction time', 'Tap the two circles in turn as fast as you can for 10 seconds, then tap when the light turns green, five times.'],
    ['voice', 'Voice', 'mic', 0, 'Breath support and voice steadiness', 'Take a deep breath, then say "ahh" at a comfortable loudness for as long as you can.'],
    ['devices', 'Devices', 'bluetooth', 0, 'Blood pressure, oxygen, weight, temperature, HRV', 'Connect any standard Bluetooth health device you have. Skip if you have none.'],
    ['skin', 'Skin', 'camera', 0, 'Skin spots to track over time', 'Photograph a mole or spot with the back camera and answer five questions about it. Skip if you like.']
  ];
  // key: [name, unit, decimals]
  const R = { hr: ['Heart rate', 'bpm', 0], br: ['Breathing rate', '/min', 0], hrv: ['HRV (RMSSD)', 'ms', 0], sys: ['Blood pressure (top)', 'mmHg', 0], dia: ['Blood pressure (bottom)', 'mmHg', 0], spo2: ['Blood oxygen', '%', 0], temp: ['Temperature', '°C', 1], weight: ['Weight', 'kg', 1], sway: ['Body sway', 'cm/s²', 0], tremor: ['Hand tremor', 'mg', 0], tremorHz: ['Tremor rhythm', 'Hz', 1], taps: ['Finger taps in 10 s', 'taps', 0], rt: ['Reaction time', 'ms', 0], mpt: ['Steady "ahh"', 's', 1], voicecv: ['Voice steadiness (variation)', '%', 0] };
  // published adult resting ranges; readings without solid norms are compared with the member's own earlier scans
  function band(k, v) {
    if (v == null || !Number.isFinite(v)) return null;
    const B = { hr: [[50, 100], [40, 120]], br: [[12, 20], [10, 24]], spo2: [[95, 101], [92, 101]], sys: [[90, 120], [85, 140]], dia: [[60, 80], [55, 90]], temp: [[36.1, 37.3], [35.5, 38]], mpt: [[15, 99], [10, 99]] }[k];
    if (!B) return null;
    return v >= B[0][0] && v < B[0][1] ? 'good' : v >= B[1][0] && v < B[1][1] ? 'warn' : 'bad';
  }
  const REF = { hr: 'Resting adults usually 60–100 bpm; fit people can be lower.', br: '12–20 breaths a minute at rest.', spo2: '95% or more at sea level.', sys: 'Under 120/80 mmHg is the healthy range (ACC/AHA 2017).', dia: 'Under 80 mmHg.', temp: '36.1–37.2 °C.', mpt: 'Adults usually hold a steady "ahh" 15–25 seconds; under 10 seconds is short.', hrv: 'Compared with your own earlier readings.', sway: 'Lower is steadier; compared with your own earlier scans.', tremor: 'Everyone has a small, fast tremor; compared with your own earlier scans.', taps: 'Compared with your own earlier scans.', rt: 'Includes this screen\'s delay; compare with your own earlier scans.' };
  // [id, name, readings, what only a clinic can check, a Myo page for more]
  const SYSTEMS = [
    ['heart', 'Heart and circulation', ['hr', 'hrv', 'sys', 'dia', 'spo2'], 'Heart rhythm (ECG) and heart imaging need a clinic.', 'heart'],
    ['breath', 'Breathing', ['br', 'mpt', 'spo2'], 'Lung function (spirometry) needs a clinic.', 'lungs'],
    ['nerves', 'Brain and nerves', ['rt', 'taps', 'tremor', 'sway'], 'A neurological exam needs a clinician.', 'neuromotor'],
    ['muscle', 'Muscles and balance', ['sway', 'taps'], 'Strength tests are in Full body check.', 'bodycheck'],
    ['skin', 'Skin', ['spots'], 'A full skin check needs a dermatologist.', 'looks'],
    ['blood', 'Blood and metabolism', ['labs'], 'Needs a blood test.', 'record'],
    ['comp', 'Body composition', ['weight'], 'Body fat and muscle need a scale with body composition or a DEXA scan.', 'bodycomp'],
    ['temp', 'Temperature', ['temp'], '', null]
  ];
  const SRC = { camera: 'Camera', motion: 'Motion sensors', touch: 'Touch', mic: 'Microphone', bluetooth: 'Bluetooth', record: 'Your record', demo: 'Demo' };

  /* ── state ── */
  const LS = { tab: 'scan', step: 0, run: null, t0: 0, demo: false, got: {}, inputs: null, msg: '', spots: null, region: 'back', devBusy: '', saved: false, alerts: [] };
  const video = document.createElement('video'); video.muted = true; video.playsInline = true; video.setAttribute('playsinline', ''); video.setAttribute('aria-hidden', 'true');
  video.style.cssText = 'position:fixed;left:-9999px;top:0;width:2px;height:2px;opacity:0;pointer-events:none'; // kept in the page so browsers keep decoding frames; drawn onto the stage canvas
  const work = document.createElement('canvas'); work.width = 160; work.height = 120; const wg = work.getContext('2d', { willReadFrequently: true });
  let camStream = null, micStream = null, audio = null, demoTimer = null, rafId = 0, paintTimer = 0, motionOn = false, bleDevs = [];
  const F = { t: [], rgb: [], g: [], pos: [], lastCalc: 0, lastT: -1 }, M = { a: [] }, V = { rms: [], floor: null }, T = { taps: 0, last: '', t0: 0, rts: [], rtState: '', rtAt: 0 };
  const put = (k, v, src) => { if (v == null || !Number.isFinite(v)) return; LS.got[k] = { v: R[k] ? +v.toFixed(R[k][2]) : v, src: LS.demo ? 'demo' : src, at: Date.now() }; checkAlerts(); };

  /* ── inputs ── */
  async function detect() {
    const I = { camera: 'no', mic: 'no', motion: 'no', bluetooth: 'no', touch: 'no', record: 'no' };
    try { const ds = await navigator.mediaDevices.enumerateDevices(); if (ds.some((d) => d.kind === 'videoinput')) I.camera = 'yes'; if (ds.some((d) => d.kind === 'audioinput')) I.mic = 'yes'; } catch { /* none */ }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { I.camera = 'no'; I.mic = 'no'; }
    if (typeof DeviceMotionEvent !== 'undefined') I.motion = (typeof DeviceMotionEvent.requestPermission === 'function' || matchMedia('(pointer: coarse)').matches) ? 'yes' : 'maybe';
    if (navigator.bluetooth && navigator.bluetooth.requestDevice) I.bluetooth = 'yes';
    if (matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window) I.touch = 'yes'; else I.touch = 'mouse';
    const s = OS.state; if ((s.markers || []).some((m) => m.value != null) || (s.vitals && (s.vitals.rhr || s.vitals.bp))) I.record = 'yes';
    LS.inputs = I; if (OS.current === 'livescan' && !LS.run) OS.render();
  }
  function inputsStrip() {
    const I = LS.inputs || {}, L = [['camera', 'Camera'], ['mic', 'Microphone'], ['motion', 'Motion sensors'], ['bluetooth', 'Bluetooth'], ['touch', 'Touch'], ['record', 'Your record']];
    const lab = (k, v) => v === 'yes' ? pill('good', 'Found') : v === 'mouse' ? pill('muted', 'Mouse') : v === 'maybe' ? pill('muted', 'Needs a phone') : v ? pill('muted', 'Not here') : pill('muted', 'Checking');
    return `<div class="lsc-inputs">${L.map(([k, n]) => `<div class="lsc-in"><span>${n}</span>${lab(k, I[k])}</div>`).join('')}</div>`;
  }

  /* ── camera ── */
  async function openCam(facing) {
    stopCam();
    if (LS.demo) { camStream = demoStream(); } else camStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: facing, width: { ideal: 640 }, height: { ideal: 480 } }, audio: false });
    if (!video.isConnected) document.body.appendChild(video);
    video.srcObject = camStream; await video.play().catch(() => {});
  }
  function stopCam() { if (camStream) camStream.getTracks().forEach((t) => t.stop()); camStream = null; video.srcObject = null; if (demoTimer) { clearInterval(demoTimer); demoTimer = null; } }
  // demo: a synthetic face whose skin colour carries a 66 bpm pulse and 14 breaths a minute, run through the real pipeline
  function demoStream() {
    const c = document.createElement('canvas'); c.width = 320; c.height = 240; const g = c.getContext('2d'), t0 = now();
    demoTimer = setInterval(() => {
      const t = now() - t0, p = Math.sin(2 * Math.PI * 1.1 * t) + 0.3 * Math.sin(4 * Math.PI * 1.1 * t + 0.7), b = Math.sin(2 * Math.PI * (14 / 60) * t), n = () => (Math.random() - 0.5) * 2;
      g.fillStyle = '#20262e'; g.fillRect(0, 0, 320, 240);
      g.fillStyle = `rgb(${Math.round(196 + 1.4 * p + 3 * b + n())},${Math.round(150 + 2.2 * p + 3 * b + n())},${Math.round(128 + 0.6 * p + 3 * b + n())})`;
      g.beginPath(); g.ellipse(160, 115, 62, 86, 0, 0, Math.PI * 2); g.fill();
    }, 1000 / 30);
    return c.captureStream(30);
  }
  const OV = { cx: 0.5, cy: 0.48, rx: 0.2, ry: 0.36 };
  const ROIS = [[-0.35, -0.62, 0.7, 0.2], [-0.6, 0.0, 0.35, 0.25], [0.25, 0.0, 0.35, 0.25]]; // forehead, cheeks: [dx, dy, w, h] in oval radii
  function faceFrame() {
    if (!video.videoWidth) return;
    const ct = video.currentTime; if (ct === F.lastT) return; F.lastT = ct;
    wg.drawImage(video, 0, 0, 160, 120);
    let r = 0, g = 0, b = 0, n = 0;
    ROIS.forEach(([dx, dy, w, h]) => { const x = (OV.cx + dx * OV.rx) * 160, y = (OV.cy + dy * OV.ry) * 120, d = wg.getImageData(x | 0, y | 0, Math.max(1, (w * OV.rx * 160) | 0), Math.max(1, (h * OV.ry * 120) | 0)).data; for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; n++; } });
    if (!n) return; const t = now() - LS.t0, c = [r / n, g / n, b / n];
    F.t.push(t); F.rgb.push(c); F.g.push([t, c[1]]);
    while (F.t.length && F.t[0] < t - 30) { F.t.shift(); F.rgb.shift(); } while (F.g.length && F.g[0][0] < t - 40) F.g.shift();
    if (t - F.lastCalc > 1 && t - F.t[0] > 8 && OS.face) {
      F.lastCalc = t; const i0 = F.t.findIndex((x) => x >= t - 15), u = OS.face.resample(F.t.slice(i0), F.rgb.slice(i0), 30);
      if (u.length > 150) { const H = OS.face.pos(u, 30), p = OS.face.pulseRate(H, 30); F.pos = Array.from(H.slice(-240)); F.q = p.q; if (p.q >= 0.3) put('hr', p.bpm, 'camera'); }
      if (OS.stream && t > 20) { const brt = OS.stream.period(F.g, t, 20, 8, 2.4, 10); if (brt && brt.conf > 0.35) put('br', 60 / brt.sec, 'camera'); }
    }
  }

  /* ── motion sensors ── */
  function onMotion(e) {
    const a = e.acceleration && e.acceleration.x != null ? e.acceleration : e.accelerationIncludingGravity; if (!a || a.x == null) return;
    M.a.push([now() - LS.t0, a.x, a.y, a.z]); if (M.a.length > 6000) M.a.shift();
  }
  async function startMotion() {
    if (LS.demo) { const t0 = now(), tremor = LS.run === 'tremor'; demoTimer = setInterval(() => { const t = now() - t0, n = () => (Math.random() - 0.5); M.a.push([now() - LS.t0, 0.15 * Math.sin(2 * Math.PI * 0.4 * t) + 0.05 * n() + (tremor ? 0.06 * Math.sin(2 * Math.PI * 8.5 * t) : 0), 0.1 * Math.sin(2 * Math.PI * 0.3 * t) + 0.05 * n(), 0.04 * n()]); }, 20); return true; }
    if (typeof DeviceMotionEvent === 'undefined') return false;
    if (typeof DeviceMotionEvent.requestPermission === 'function') { try { if ((await DeviceMotionEvent.requestPermission()) !== 'granted') return false; } catch { return false; } }
    if (!motionOn) { window.addEventListener('devicemotion', onMotion); motionOn = true; } return true;
  }
  function stopMotion() { if (motionOn) { window.removeEventListener('devicemotion', onMotion); motionOn = false; } if (demoTimer) { clearInterval(demoTimer); demoTimer = null; } }
  function hp(sig, t, win) { return sig.map((v, i) => { let s = 0, n = 0; for (let j = i; j >= 0 && t[i] - t[j] <= win; j--) { s += sig[j]; n++; } return v - s / n; }); }
  function finishMotion(kind) {
    const A = M.a.filter((x) => x[0] > 2); if (A.length < 100) { LS.msg = 'No motion readings arrived. This station needs a phone with motion sensors.'; return; }
    const t = A.map((x) => x[0]), ax = [1, 2, 3].map((k) => A.map((x) => x[k]));
    if (kind === 'still') { const h = ax.map((s) => hp(s, t, 1)), mag = h[0].map((_, i) => Math.hypot(h[0][i], h[1][i], h[2][i])); put('sway', Math.sqrt(mean(mag.map((x) => x * x))) * 100, 'motion'); }
    else {
      const h = ax.map((s) => hp(s, t, 0.25)), mag = h[0].map((_, i) => Math.hypot(h[0][i], h[1][i], h[2][i])); put('tremor', Math.sqrt(mean(mag.map((x) => x * x))) / 0.00981, 'motion');
      const dom = h.map((s) => sd(s)).indexOf(Math.max(...h.map((s) => sd(s)))), arr = t.map((x, i) => [x, h[dom][i]]);
      const p = OS.stream ? OS.stream.period(arr, t[t.length - 1], Math.min(10, t[t.length - 1] - t[0] - 1), 60, 1 / 13, 1 / 3) : null; if (p && p.conf > 0.3) put('tremorHz', 1 / p.sec, 'motion');
    }
  }

  /* ── microphone ── */
  async function startMic() {
    V.rms = []; V.floor = null;
    if (LS.demo) { const t0 = now(); demoTimer = setInterval(() => { const t = now() - t0, on = t > 1.5 && t < 18.5; V.rms.push([t, on ? 0.12 + 0.012 * Math.sin(t * 9) + 0.004 * Math.random() : 0.004 + 0.002 * Math.random()]); if (t > 20) stopStep(true); }, 50); return true; }
    micStream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    const ctx = new (window.AudioContext || window.webkitAudioContext)(), src = ctx.createMediaStreamSource(micStream), an = ctx.createAnalyser(); an.fftSize = 2048; src.connect(an);
    const buf = new Float32Array(an.fftSize), t0 = now();
    audio = { ctx, timer: setInterval(() => { an.getFloatTimeDomainData(buf); let q = 0; for (let i = 0; i < buf.length; i++) q += buf[i] * buf[i]; V.rms.push([now() - t0, Math.sqrt(q / buf.length)]); if (now() - t0 > 45) stopStep(true); }, 50) };
    return true;
  }
  function stopMic() { if (audio) { clearInterval(audio.timer); audio.ctx.close().catch(() => {}); audio = null; } if (micStream) micStream.getTracks().forEach((t) => t.stop()); micStream = null; if (demoTimer) { clearInterval(demoTimer); demoTimer = null; } }
  function finishVoice() {
    const X = V.rms; if (X.length < 30) return;
    const floor = mean(X.filter((x) => x[0] < 1).map((x) => x[1])) || 0.003, thr = Math.max(floor * 4, 0.01);
    let best = [0, 0, 0], st = null, lastOn = null;
    X.forEach(([t, v], i) => { if (v > thr) { if (st == null) st = i; lastOn = i; } else if (st != null && t - X[lastOn][0] > 0.15) { const d = X[lastOn][0] - X[st][0]; if (d > best[0]) best = [d, st, lastOn]; st = null; } });
    if (st != null) { const d = X[lastOn][0] - X[st][0]; if (d > best[0]) best = [d, st, lastOn]; }
    if (best[0] < 1) { LS.msg = 'Myo didn\'t hear a steady "ahh". Try again a little louder, or somewhere quieter.'; return; }
    put('mpt', best[0], 'mic'); const run = X.slice(best[1], best[2] + 1).map((x) => x[1]); put('voicecv', (sd(run) / (mean(run) || 1)) * 100, 'mic');
  }

  /* ── taps and reaction ── */
  function tap(side) {
    if (T.rtState) return reactTap();
    if (!T.t0) { T.t0 = now(); T.taps = 0; setTimeout(() => { if (LS.run !== 'taps') return; put('taps', T.taps, 'touch'); T.t0 = 0; T.rtState = 'wait'; T.rts = []; armReact(); paint(); }, 10000); }
    if (side !== T.last) { T.taps++; T.last = side; } paint();
  }
  function armReact() { T.rtState = 'wait'; const d = 1500 + Math.random() * 2500; T.rtTimer = setTimeout(() => { T.rtState = 'go'; T.rtAt = performance.now(); paint(); if (LS.demo) setTimeout(reactTap, 260 + Math.random() * 60); }, d); }
  function reactTap() {
    if (T.rtState === 'wait') { clearTimeout(T.rtTimer); LS.msg = 'Too early: wait for green.'; armReact(); paint(); return; }
    if (T.rtState !== 'go') return;
    T.rts.push(performance.now() - T.rtAt); LS.msg = '';
    if (T.rts.length >= 5) { const s = T.rts.slice().sort((a, b) => a - b); put('rt', s[2], 'touch'); T.rtState = ''; stopStep(true); return; }
    armReact(); paint();
  }

  /* ── Bluetooth devices ── */
  const DEV = { hr: ['Heart-rate strap', 'heart_rate', 'heart_rate_measurement'], bp: ['Blood-pressure cuff', 'blood_pressure', 'blood_pressure_measurement'], plx: ['Pulse oximeter', 0x1822, 0x2a5f], scale: ['Scale', 'weight_scale', 'weight_measurement'], temp: ['Thermometer', 'health_thermometer', 'temperature_measurement'] };
  const RR = [];
  function onValue(k, dv) {
    const C = OS.connect;
    if (k === 'hr') { const x = C.parseHR(dv); put('hr', x.hr, 'bluetooth'); RR.push(...x.rr); if (RR.length > 30) put('hrv', C.rmssd(RR.slice(-120)), 'bluetooth'); }
    if (k === 'bp') { const x = C.parseBP(dv); put('sys', x.sys, 'bluetooth'); put('dia', x.dia, 'bluetooth'); if (x.pulse) put('hr', x.pulse, 'bluetooth'); }
    if (k === 'plx') { const x = C.parsePLX(dv); put('spo2', x.spo2, 'bluetooth'); if (x.pulse) put('hr', x.pulse, 'bluetooth'); }
    if (k === 'scale') { const x = C.parseWeight(dv); put('weight', x.kg, 'bluetooth'); }
    if (k === 'temp') { const x = C.parseTemp(dv); put('temp', x.c, 'bluetooth'); }
    paint();
  }
  async function connectDev(k) {
    const [name, svc, chr] = DEV[k]; LS.devBusy = name; paint();
    try {
      if (LS.demo) { const fake = { hr: () => { put('hr', 64, 'bluetooth'); put('hrv', 48, 'bluetooth'); }, bp: () => { put('sys', 118, 'bluetooth'); put('dia', 76, 'bluetooth'); }, plx: () => put('spo2', 98, 'bluetooth'), scale: () => put('weight', 72.4, 'bluetooth'), temp: () => put('temp', 36.7, 'bluetooth') }; fake[k](); }
      else {
        const dev = await navigator.bluetooth.requestDevice({ filters: [{ services: [svc] }] }), gatt = await dev.gatt.connect(), s = await gatt.getPrimaryService(svc);
        let c; try { c = await s.getCharacteristic(chr); } catch { if (k === 'plx') c = await s.getCharacteristic(0x2a5e); else throw new Error('That device doesn\'t send this reading.'); }
        c.addEventListener('characteristicvaluechanged', (e) => onValue(k, e.target.value)); await c.startNotifications(); bleDevs.push(dev);
        LS.msg = `${name} connected. Take a reading on the device.`;
      }
    } catch (e) { if (!/cancel/i.test(String(e && e.message))) LS.msg = `Couldn't connect: ${String((e && e.message) || e)}`; }
    LS.devBusy = ''; paint();
  }
  function dropDevs() { bleDevs.forEach((d) => { try { d.gatt.disconnect(); } catch { /* gone */ } }); bleDevs = []; }

  /* ── skin spots (photos stay on this device) ── */
  const REGIONS = [['face', 'Face and scalp'], ['neck', 'Neck'], ['chest', 'Chest and belly'], ['back', 'Back'], ['arms', 'Arms and hands'], ['legs', 'Legs and feet']];
  const ABCDE = [['a', 'One half looks different from the other'], ['b', 'The edge is ragged or blurred'], ['c', 'It has more than one colour'], ['d', 'It is wider than 6 mm (a pencil eraser)'], ['e', 'It has changed in size, shape, colour, or itches or bleeds']];
  function db() { return new Promise((res, rej) => { let r; try { r = indexedDB.open('myo-skin', 1); } catch (e) { return rej(e); } r.onupgradeneeded = () => r.result.createObjectStore('spots', { keyPath: 'id' }); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }); }
  async function spots() { try { const d = await db(); return await new Promise((res) => { const q = d.transaction('spots').objectStore('spots').getAll(); q.onsuccess = () => res(q.result || []); q.onerror = () => res([]); }); } catch { return []; } }
  async function saveSpot(rec) { const d = await db(); await new Promise((res, rej) => { const tx = d.transaction('spots', 'readwrite'); tx.objectStore('spots').put(rec); tx.oncomplete = res; tx.onerror = () => rej(tx.error); }); }
  async function delSpot(id) { const d = await db(); await new Promise((res) => { const tx = d.transaction('spots', 'readwrite'); tx.objectStore('spots').delete(id); tx.oncomplete = res; tx.onerror = res; }); }
  async function refreshSpots() { LS.spots = await spots(); if (OS.current === 'livescan' && !LS.run) OS.render(); else paint(); }

  /* ── running a station ── */
  async function startStep() {
    const [id, , input, secs] = STEPS[LS.step]; LS.msg = ''; LS.saved = false;
    try {
      if (input === 'camera' && id === 'face') { F.t = []; F.rgb = []; F.g = []; F.pos = []; F.lastCalc = 0; F.q = 0; await openCam('user'); }
      if (id === 'skin') await openCam('environment');
      if (input === 'motion') { M.a = []; if (!(await startMotion())) { LS.msg = 'Motion sensors aren\'t available here. Open Myo on a phone for this station, or skip it.'; OS.render(); return; } }
      if (input === 'mic') await startMic();
      if (id === 'taps') { T.t0 = 0; T.taps = 0; T.last = ''; T.rtState = ''; T.rts = []; if (LS.demo) { put('taps', 61, 'touch'); T.rtState = 'wait'; armReact(); } }
    } catch (e) { LS.msg = /denied|NotAllowed/i.test(String(e && (e.name + e.message))) ? 'Myo needs permission for this input. Allow it in your browser, or skip this station.' : `This input didn't start: ${String((e && e.message) || e)}`; stopAll(); OS.render(); return; }
    LS.run = id; LS.t0 = now(); OS.render();
    if (secs) LS.timer = setTimeout(() => stopStep(true), secs * 1000);
  }
  function stopStep(done) {
    const id = LS.run; if (!id) return; clearTimeout(LS.timer);
    if (id === 'still' || id === 'tremor') { stopMotion(); if (done) finishMotion(id); }
    if (id === 'voice') { stopMic(); finishVoice(); }
    if (id === 'face' || id === 'skin') stopCam();
    if (id === 'taps') { clearTimeout(T.rtTimer); T.rtState = ''; }
    LS.run = null; if (done && LS.step < STEPS.length - 1 && id !== 'skin' && id !== 'devices') LS.step++;
    if (OS.current === 'livescan') OS.render();
  }
  function stopAll() { clearTimeout(LS.timer); stopCam(); stopMotion(); stopMic(); clearTimeout(T.rtTimer); LS.run = null; }
  window.addEventListener('hashchange', () => { if (location.hash.slice(1) !== 'livescan') { stopAll(); dropDevs(); cancelAnimationFrame(rafId); clearInterval(paintTimer); } });

  /* ── alerts: readings that need care now ── */
  function checkAlerts() {
    const g = (k) => LS.got[k] && LS.got[k].v, A = [];
    if (g('spo2') != null && g('spo2') < 90) A.push('Blood oxygen under 90%. If you feel short of breath, confused or have chest pain, call emergency services now.');
    if ((g('sys') || 0) >= 180 || (g('dia') || 0) >= 120) A.push('Blood pressure at 180/120 or higher. Rest five minutes and measure again; if it stays this high, or you have chest pain, weakness, vision or speech changes, call emergency services.');
    if ((g('temp') || 0) >= 39.5) A.push('Temperature 39.5 °C or higher. Contact a doctor today, sooner if you feel very unwell.');
    LS.alerts = A;
  }

  /* ── values for the systems panel: this scan first, then the record ── */
  function valueOf(s, k) {
    if (LS.got[k]) return { ...LS.got[k], now: true };
    const v = s.vitals || {}, bp = v.bp || {};
    const rec = { hr: v.rhr, hrv: v.hrv, sys: bp.sys, dia: bp.dia, weight: s.profile && !s.profile.unset ? s.profile.weightKg : null }[k];
    if (rec != null) return { v: rec, src: 'record' };
    const last = (s.livescan && s.livescan.scans || []).slice(-1)[0]; if (last && last.r[k]) return { v: last.r[k].v, src: 'record', d: last.d };
    return null;
  }
  function labsLine(s) { const L = (s.markers || []).filter((m) => m.value != null && Number.isFinite(+m.value)); if (!L.length) return null; const out = L.filter((m) => m.normal && ((m.normal[0] != null && m.value < m.normal[0]) || (m.normal[1] != null && m.value > m.normal[1]))).length; return { n: L.length, out, date: s.labsDate }; }
  function systemsPanel(s) {
    return `<div class="lsc-sys">${SYSTEMS.map(([id, name, keys, clinic, page]) => {
      const rows = keys.map((k) => {
        if (k === 'labs') { const L = labsLine(s); return L ? `<li><span>Blood results on file</span><b>${L.n - L.out} of ${L.n} in range</b><i class="lsc-dot ${L.out ? 'warn' : 'good'}"></i><em>${SRC.record}</em></li>` : `<li class="muted"><span>Blood results</span><b>None yet</b><i class="lsc-dot"></i><em>Needs a test</em></li>`; }
        if (k === 'spots') { const n = LS.spots ? LS.spots.length : 0, ch = LS.spots ? LS.spots.filter((x) => x.abcde && x.abcde.e).length : 0; return `<li class="${n ? '' : 'muted'}"><span>Skin spots tracked</span><b>${n}</b><i class="lsc-dot ${ch ? 'warn' : n ? 'good' : ''}"></i><em>${ch ? `${ch} changed` : SRC.camera}</em></li>`; }
        const x = valueOf(s, k), st = x ? band(k, +x.v) : null;
        return `<li class="${x ? '' : 'muted'}"><span>${esc(R[k][0])}</span><b>${x ? `${esc(String(x.v))} ${esc(R[k][1])}` : '—'}</b><i class="lsc-dot ${st || ''}"></i><em>${x ? esc(x.now ? SRC[x.src] + ' · now' : SRC.record) : 'Not measured'}</em></li>`;
      });
      const have = keys.filter((k) => k === 'labs' ? labsLine(s) : k === 'spots' ? LS.spots && LS.spots.length : valueOf(s, k)).length;
      return `<section class="lsc-sys-c"><div class="row lsc-sys-h"><h4>${esc(name)}</h4><span class="small muted">${have} of ${keys.length}</span></div><ul>${rows.join('')}</ul>${clinic ? `<p class="small muted">${esc(clinic)}${page && OS.views[page] ? ` <a href="#${page}">More</a>` : ''}</p>` : ''}</section>`;
    }).join('')}</div>`;
  }

  /* ── live painting (the page isn't re-rendered while a station runs) ── */
  function paint() {
    const root = document.getElementById('lsc-live'); if (!root) return;
    const id = LS.run, el = (q) => root.querySelector(q), t = id ? now() - LS.t0 : 0, secs = id ? STEPS.find((x) => x[0] === id)[3] : 0;
    const hud = el('#lsc-hud'); if (hud) {
      const g = (k) => LS.got[k] ? `${LS.got[k].v}` : '—';
      hud.innerHTML = id === 'face' ? `<div><b>${g('hr')}</b><span>bpm</span></div><div><b>${g('br')}</b><span>breaths/min</span></div><div><b>${F.q ? Math.round(clamp(F.q / 0.6, 0, 1) * 100) : 0}%</b><span>signal</span></div>`
        : id === 'taps' ? (T.rtState ? `<div><b>${T.rts.length}/5</b><span>reactions</span></div>` : `<div><b>${T.taps}</b><span>taps</span></div><div><b>${T.t0 ? Math.max(0, 10 - (now() - T.t0)).toFixed(0) : 10}</b><span>seconds</span></div>`)
        : id === 'voice' ? `<div><b>${V.rms.length ? (V.rms[V.rms.length - 1][1] * 100).toFixed(0) : 0}</b><span>loudness</span></div><div><b>${t.toFixed(0)}</b><span>seconds</span></div>`
        : (id === 'still' || id === 'tremor') ? `<div><b>${M.a.length}</b><span>readings</span></div><div><b>${Math.max(0, secs - t).toFixed(0)}</b><span>seconds left</span></div>` : '';
    }
    const bar = el('#lsc-bar'); if (bar) bar.style.width = secs ? `${clamp((t / secs) * 100, 0, 100)}%` : '0%';
    const sys = document.getElementById('lsc-systems'); if (sys) sys.innerHTML = systemsPanel(OS.state);
    const m = el('#lsc-msg'); if (m) m.textContent = LS.msg || LS.devBusy;
    const al = document.getElementById('lsc-alerts'); if (al) al.innerHTML = alertsHtml();
    const tp = root.querySelector('.lsc-react'); if (tp) { tp.className = `lsc-react ${T.rtState || 'idle'}`; tp.textContent = T.rtState === 'go' ? 'Tap now' : T.rtState === 'wait' ? 'Wait for green…' : 'Reaction test starts after the taps'; }
  }
  function draw() {
    const cv = document.getElementById('lsc-stage'), wv = document.getElementById('lsc-wave'); if (!cv) return;
    const g = cv.getContext('2d'), W = cv.width, H = cv.height, id = LS.run;
    if (id === 'face') faceFrame();
    g.fillStyle = '#0d1117'; g.fillRect(0, 0, W, H);
    if ((id === 'face' || id === 'skin') && video.videoWidth) { g.save(); if (id === 'face') { g.translate(W, 0); g.scale(-1, 1); } g.drawImage(video, 0, 0, W, H); g.restore(); }
    if (id === 'face') {
      g.strokeStyle = F.q >= 0.3 ? 'rgba(52,211,153,.95)' : 'rgba(255,255,255,.7)'; g.lineWidth = 3; g.beginPath(); g.ellipse(OV.cx * W, OV.cy * H, OV.rx * W, OV.ry * H, 0, 0, Math.PI * 2); g.stroke();
      g.strokeStyle = 'rgba(96,165,250,.8)'; g.lineWidth = 1.5; ROIS.forEach(([dx, dy, w, h]) => g.strokeRect((OV.cx + dx * OV.rx) * W, (OV.cy + dy * OV.ry) * H, w * OV.rx * W, h * OV.ry * H));
    } else if (id === 'skin') { g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 2; g.beginPath(); g.arc(W / 2, H / 2, Math.min(W, H) * 0.18, 0, Math.PI * 2); g.stroke(); }
    else if (!id) { g.fillStyle = 'rgba(255,255,255,.55)'; g.font = '15px system-ui, sans-serif'; g.textAlign = 'center'; g.fillText(LS.step < STEPS.length ? `Next: ${STEPS[LS.step][1]}` : 'Scan complete', W / 2, H / 2); }
    else { g.fillStyle = 'rgba(255,255,255,.7)'; g.font = '15px system-ui, sans-serif'; g.textAlign = 'center'; g.fillText(STEPS.find((x) => x[0] === id)[1], W / 2, 28); }
    if (wv) {
      const w = wv.getContext('2d'), WW = wv.width, HH = wv.height; w.clearRect(0, 0, WW, HH); w.strokeStyle = getComputedStyle(wv).color || '#3b82f6'; w.lineWidth = 2; w.beginPath();
      let ys = id === 'face' ? F.pos : (id === 'still' || id === 'tremor') ? M.a.slice(-300).map((x) => Math.hypot(x[1], x[2], x[3])) : id === 'voice' ? V.rms.slice(-160).map((x) => x[1]) : [];
      if (ys.length > 2) { const lo = Math.min(...ys), hi = Math.max(...ys), sp = hi - lo || 1; ys.forEach((y, i) => { const X = (i / (ys.length - 1)) * WW, Y = HH - 4 - ((y - lo) / sp) * (HH - 8); if (i) w.lineTo(X, Y); else w.moveTo(X, Y); }); w.stroke(); }
    }
    rafId = requestAnimationFrame(draw);
  }

  /* ── save ── */
  function saveScan() {
    if (LS.demo) { OS.toast('Demo readings are never saved'); return; }
    const r = {}; Object.entries(LS.got).forEach(([k, x]) => { if (x.src !== 'demo') r[k] = { v: x.v, src: x.src }; });
    if (!Object.keys(r).length) { OS.toast('Nothing measured yet'); return; }
    OS.update((s) => { s.livescan = s.livescan || { scans: [] }; s.livescan.scans = (s.livescan.scans || []).concat([{ d: dayKey(), at: new Date().toISOString(), r }]).slice(-100); }, { keepSample: true, render: false });
    // readings from real health devices also go into vitals, like any Bluetooth reading
    const VMAP = { sys: ['sys', 'mmHg'], dia: ['dia', 'mmHg'], spo2: ['spo2', '%'], weight: ['weight', 'kg'], temp: ['temp', '°C'] }, at = new Date().toISOString();
    const items = Object.entries(r).filter(([k, x]) => VMAP[k] && x.src === 'bluetooth').map(([k, x]) => ({ kind: 'observation', vital: VMAP[k][0], value: x.v, unit: VMAP[k][1], at, d: dayKey(), src: 'Live body scan' }));
    if (items.length && OS.connect) OS.connect.applyItems(items, 'Live body scan');
    LS.saved = true; OS.toast('Saved this scan\'s numbers'); OS.render();
  }

  /* ── page ── */
  function alertsHtml() { return LS.alerts.map((a) => `<div class="card lsc-alert">${icon('alert')} <span>${esc(a)}</span>${OS.views.emergency ? ' <a href="#emergency">Emergency</a>' : ''}</div>`).join(''); }
  function stationBody() {
    const [id, name, input, secs, reads, how] = STEPS[LS.step] || [], run = LS.run;
    if (!id) return '';
    const need = { camera: 'camera', motion: 'motion', touch: 'touch', mic: 'mic', bluetooth: 'bluetooth' }[input], has = LS.demo || !LS.inputs || LS.inputs[need] === 'yes' || (need === 'touch' && LS.inputs.touch === 'mouse') || (need === 'motion' && LS.inputs.motion === 'maybe');
    let extra = '';
    if (id === 'taps' && run) extra = `<div class="lsc-taps"><button class="lsc-tap" data-act="lsc-tap" data-s="l">Left</button><button class="lsc-tap" data-act="lsc-tap" data-s="r">Right</button></div><button class="lsc-react idle" data-act="lsc-react">Reaction test starts after the taps</button>`;
    if (id === 'devices') extra = `<div class="lsc-devs">${Object.entries(DEV).map(([k, [n]]) => `<button class="btn ghost" data-act="lsc-dev" data-k="${k}" ${!LS.demo && !(LS.inputs && LS.inputs.bluetooth === 'yes') ? 'disabled' : ''}>${icon('link')} ${esc(n)}</button>`).join('')}</div>${!LS.demo && !(LS.inputs && LS.inputs.bluetooth === 'yes') ? '<p class="small muted">This browser has no Bluetooth. Chrome on Android, Windows or Mac supports it.</p>' : ''}`;
    if (id === 'skin' && run) extra = `<form class="lsc-skin" data-submit="lsc-shot"><label class="field">Where on your body<select name="region">${REGIONS.map(([k, l]) => `<option value="${k}" ${LS.region === k ? 'selected' : ''}>${l}</option>`).join('')}</select></label><label class="field">Label (optional)<input name="label" maxlength="40" placeholder="e.g. left shoulder blade"></label><label class="field">Width in mm (optional)<input name="mm" type="number" min="0" max="100" step="0.5"></label><fieldset class="lsc-abcde"><legend class="small">Tick what's true (Myo doesn't judge the photo):</legend>${ABCDE.map(([k, l]) => `<label><input type="checkbox" name="${k}"> ${esc(l)}</label>`).join('')}</fieldset><button class="btn primary" type="submit">${icon('check')} Take photo and save</button></form>`;
    const btns = run ? `<button class="btn" data-act="lsc-stop">${id === 'skin' ? 'Close camera' : id === 'voice' ? 'Stop' : 'Stop'}</button>`
      : `${id === 'devices' ? '' : `<button class="btn primary" data-act="lsc-start" ${has ? '' : 'disabled'}>${icon('play')} ${id === 'skin' ? 'Open camera' : 'Start'}</button>`}<button class="btn ghost" data-act="lsc-skip">${LS.step >= STEPS.length - 1 ? 'Finish' : id === 'devices' ? 'Next' : 'Skip'}</button>`;
    return `<div class="lsc-step"><div class="row lsc-step-h"><b>${LS.step + 1}. ${esc(name)}</b><span class="small muted">${esc(SRC[input])}${secs ? ` · ${secs} s` : ''}</span></div>
      <p class="small"><b>Reads:</b> ${esc(reads)}</p><p class="small">${esc(how)}</p>${has ? '' : `<p class="small muted">${esc(SRC[input])} isn't available on this device. Skip this station, or open Myo on a phone.</p>`}
      ${extra}<div class="lsc-prog"><div id="lsc-bar"></div></div><div class="row">${btns}</div><p class="small lsc-msg" id="lsc-msg">${esc(LS.msg)}</p></div>`;
  }
  function scanTab(s) {
    const done = Object.keys(LS.got).length;
    return `${inputsStrip()}<div id="lsc-alerts">${alertsHtml()}</div>
      <div class="lsc-grid" id="lsc-live">
        <section class="card lsc-main"><div class="lsc-stagewrap"><canvas id="lsc-stage" width="480" height="360" aria-label="Live camera and signal view"></canvas><div class="lsc-hud" id="lsc-hud"></div></div>
          <canvas id="lsc-wave" class="lsc-wave" width="480" height="70" aria-label="Live signal trace"></canvas>
          <ol class="lsc-steps">${STEPS.map(([id, n], i) => `<li class="${i === LS.step ? 'on' : ''}"><button data-act="lsc-goto" data-i="${i}" ${LS.run ? 'disabled' : ''}>${esc(n)}</button></li>`).join('')}</ol>
          ${stationBody()}
          <div class="row lsc-foot"><label class="small"><input type="checkbox" data-change="lsc-demo" ${LS.demo ? 'checked' : ''} ${LS.run ? 'disabled' : ''}> Demo signal (never saved)</label>
            <button class="btn primary" data-act="lsc-save" ${done && !LS.run && !LS.demo ? '' : 'disabled'}>${icon('check')} Save this scan</button>${LS.saved ? pill('good', 'Saved') : ''}</div></section>
        <section class="card lsc-side"><h3>Body systems</h3><p class="small muted">Fills in live. Green, amber and red compare with published adult ranges; other readings are compared with your earlier scans.</p><div id="lsc-systems">${systemsPanel(s)}</div></section>
      </div>
      <section class="card"><h3>What this scan can't do</h3><ul class="small"><li>No phone can read every function of the body. The panel shows what this device can read, what comes from your record, and what only a clinic can check.</li><li>Camera and motion readings are wellness estimates, not diagnoses. Myo doesn't detect heart rhythm problems and never judges a skin spot: see a doctor about anything new or changing.</li><li>Video and sound are processed in memory and never stored or sent. Skin photos stay on this device. Numbers are saved only when you press Save.</li></ul></section>`;
  }
  function historyTab(s) {
    const S = (s.livescan && s.livescan.scans) || [];
    if (!S.length) return `<section class="card"><p>No saved scans yet. Run a scan and press Save to start your history.</p></section>`;
    const keys = Object.keys(R).filter((k) => S.some((x) => x.r[k]));
    const spark = (k) => { const pts = S.filter((x) => x.r[k]).map((x) => +x.r[k].v); if (pts.length < 2) return ''; const lo = Math.min(...pts), hi = Math.max(...pts), sp = hi - lo || 1; return `<svg class="lsc-spark" viewBox="0 0 100 24" aria-hidden="true"><polyline fill="none" stroke="currentColor" stroke-width="2" points="${pts.map((v, i) => `${(i / (pts.length - 1)) * 100},${22 - ((v - lo) / sp) * 20}`).join(' ')}"/></svg>`; };
    return `<section class="card"><h3>Your scans</h3><p class="small muted">${S.length} saved, last on ${esc(S[S.length - 1].d)}. Change over time says more than any single reading.</p>
      <table class="lsc-hist"><thead><tr><th>Reading</th><th>Last</th><th>Before</th><th>Trend</th><th>Reference</th></tr></thead><tbody>${keys.map((k) => { const L = S.filter((x) => x.r[k]), a = L[L.length - 1], b = L[L.length - 2]; return `<tr><td>${esc(R[k][0])}</td><td>${esc(String(a.r[k].v))} ${esc(R[k][1])}</td><td>${b ? `${esc(String(b.r[k].v))}` : '—'}</td><td>${spark(k)}</td><td class="small">${esc(REF[k] || '')}</td></tr>`; }).join('')}</tbody></table></section>`;
  }
  function skinTab() {
    const L = LS.spots; if (L == null) { refreshSpots(); return '<section class="card"><p>Loading your skin spots…</p></section>'; }
    const byKey = {}; L.forEach((x) => { const k = x.region + '|' + (x.label || ''); (byKey[k] = byKey[k] || []).push(x); });
    const groups = Object.values(byKey).map((g) => g.sort((a, b) => a.at - b.at));
    return `<section class="card"><h3>Skin spots</h3><p class="small">Photos are kept only on this device so you can compare the same spot over time. Myo doesn't assess them. See a dermatologist about any spot that is new after 30, changing, bleeding, itchy, or different from your other moles.</p>
      ${groups.length ? `<div class="lsc-spots">${groups.map((g) => { const a = g[g.length - 1], b = g.length > 1 ? g[g.length - 2] : null, reg = (REGIONS.find((r) => r[0] === a.region) || [0, a.region])[1], yes = ABCDE.filter(([k]) => a.abcde && a.abcde[k]).map(([k]) => k.toUpperCase()); return `<div class="lsc-spot"><div class="lsc-pair">${b ? `<figure><img src="${esc(b.img)}" alt="Earlier photo"><figcaption>${esc(b.d)}</figcaption></figure>` : ''}<figure><img src="${esc(a.img)}" alt="Latest photo"><figcaption>${esc(a.d)}</figcaption></figure></div><p class="small"><b>${esc(reg)}${a.label ? ` · ${esc(a.label)}` : ''}</b>${a.mm ? ` · ${esc(String(a.mm))} mm` : ''} · ${g.length} photo${g.length > 1 ? 's' : ''}</p>${yes.length ? `<p class="small">${pill(a.abcde.e ? 'warn' : 'muted', 'You ticked ' + yes.join(', '))}${a.abcde.e ? ' A changing spot is worth showing a dermatologist soon.' : ''}</p>` : ''}<button class="btn ghost small" data-act="lsc-del" data-id="${esc(a.id)}">Delete latest photo</button></div>`; }).join('')}</div>` : '<p class="small muted">No spots yet. Use the Skin station on the Scan tab.</p>'}</section>`;
  }
  OS.register('livescan', {
    title: 'Live body scan', icon: 'bodyscan',
    render(s) {
      if (!LS.inputs) setTimeout(detect, 0);
      if (LS.spots == null) setTimeout(refreshSpots, 0);
      const TABS = [['scan', 'Scan'], ['history', 'History'], ['skin', 'Skin spots']];
      const body = { scan: scanTab, history: historyTab, skin: skinTab }[LS.tab](s);
      return `${OS.ui.head('Every input, read live', 'Live body scan', 'Myo opens every input this device has (camera, microphone, motion sensors, Bluetooth health devices, touch and your record) and reads your body\'s systems live, one station at a time.')}
        <div class="lsc"><div class="seg kt-tabs" role="tablist" aria-label="Live body scan">${TABS.map(([k, l]) => `<button role="tab" aria-selected="${LS.tab === k}" data-act="lsc-tab" data-t="${k}" ${LS.run ? 'disabled' : ''}>${l}</button>`).join('')}</div>${body}</div>`;
    },
    mount() { cancelAnimationFrame(rafId); clearInterval(paintTimer); if (LS.tab === 'scan') { rafId = requestAnimationFrame(draw); paintTimer = setInterval(paint, 250); paint(); } }
  });
  OS.act('lsc-tab', (el) => { if (LS.run) return; LS.tab = ['scan', 'history', 'skin'].includes(el.dataset.t) ? el.dataset.t : 'scan'; OS.render(); });
  OS.act('lsc-start', () => startStep());
  OS.act('lsc-stop', () => stopStep(LS.run === 'voice' || LS.run === 'taps'));
  OS.act('lsc-skip', () => { if (LS.run) return; if (LS.step < STEPS.length - 1) LS.step++; else LS.step = STEPS.length - 1; LS.msg = ''; OS.render(); });
  OS.act('lsc-goto', (el) => { if (LS.run) return; LS.step = clamp(+el.dataset.i || 0, 0, STEPS.length - 1); LS.msg = ''; OS.render(); });
  OS.act('lsc-tap', (el) => tap(el.dataset.s));
  OS.act('lsc-react', () => reactTap());
  OS.act('lsc-dev', (el) => connectDev(el.dataset.k));
  OS.change('lsc-demo', (el) => { LS.demo = el.checked; LS.got = {}; LS.alerts = []; LS.saved = false; OS.render(); });
  OS.act('lsc-save', saveScan);
  OS.act('lsc-del', async (el) => { await delSpot(el.dataset.id); refreshSpots(); });
  OS.act('lsc-shot', async (form) => {
    if (!video.videoWidth) { LS.msg = 'The camera isn\'t ready yet.'; paint(); return; }
    const c = document.createElement('canvas'), k = Math.min(1, 640 / video.videoWidth); c.width = Math.round(video.videoWidth * k); c.height = Math.round(video.videoHeight * k); c.getContext('2d').drawImage(video, 0, 0, c.width, c.height);
    const abcde = Object.fromEntries(ABCDE.map(([q]) => [q, !!(form[q] && form[q].checked)])), mm = parseFloat(form.mm.value);
    LS.region = form.region.value;
    try { await saveSpot({ id: 'sp' + Date.now().toString(36), at: Date.now(), d: dayKey(), region: form.region.value, label: form.label.value.trim().slice(0, 40), mm: Number.isFinite(mm) ? mm : null, abcde, img: c.toDataURL('image/jpeg', 0.85), demo: LS.demo }); LS.msg = abcde.e ? 'Saved. A changing spot is worth showing a dermatologist soon.' : 'Saved on this device.'; await refreshSpots(); }
    catch (e) { LS.msg = 'Couldn\'t save the photo on this device.'; paint(); }
  });

  OS.livescan = {
    STEPS, R, SYSTEMS, band, valueOf, put, state: LS, finishVoice, finishMotion, V, M, F, T,
    // numbers only, for Myo AI and the engines: the last saved scan and how many skin spots are tracked (never photos)
    summary(s) { const S = (s.livescan && s.livescan.scans) || [], L = S[S.length - 1]; return L ? { lastScan: L.d, scans: S.length, readings: Object.fromEntries(Object.entries(L.r).map(([k, x]) => [k, x.v])), skinSpotsTracked: LS.spots ? LS.spots.filter((x) => !x.demo).length : null } : null; },
    status(s) { const S = (s.livescan && s.livescan.scans) || [], L = S[S.length - 1]; return L ? [`Last scan ${L.d}`, 'good'] : ['Camera, sensors and devices, live', 'muted']; }
  };
})();
