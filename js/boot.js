/* ═══ MYOKINETICS OS v4 — BOOT: shell, nav, delegation, capabilities, persistence ═══ */
(function () {
  'use strict';
  const { icon, esc } = OS;
  // navigation: groups for the top pill bar (menus on desktop), four tabs + a menu sheet on phones
  const GROUPS = [
    { k: 'intro', label: 'Intro', items: ['welcome'] },
    { k: 'today', label: 'Today', items: ['today'] },
    { k: 'body', label: 'Body', items: ['whole', 'record', 'dna', 'scorecard', 'body', 'atlas', 'doctor', 'cells', 'explorer', 'aibio', 'learn', 'pathways', 'heart', 'flow', 'lungs', 'immune', 'gut', 'kidneys', 'oral', 'senses', 'sexual', 'bodycomp', 'bodyscan', 'bodycheck', 'livescan', 'biology', 'biochem', 'metab', 'sleep', 'looks', 'recovery', 'pemf', 'wave', 'pt', 'surgery', 'imaging', 'wbscan', 'ultrasound', 'mirror', 'function', 'longevity', 'wearables'] },
    { k: 'training', label: 'Training', items: [ 'training', 'fatigue', 'liftcoach', 'exercises', 'ar', 'moveanat', 'motion', 'biomech', 'neuromotor', 'symmetry', 'athlete', 'machines', 'rig', 'gym', 'techlab'] },
    { k: 'myo', label: 'Myo', items: ['myo', 'dashboard', 'twinlive', 'twinsec', 'lifeos', 'optimize', 'compass', 'unload', 'secretary', 'learning', 'engine', 'watch', 'twin', 'insights', 'graph', 'mode', 'score', 'stream', 'face', 'cnslab', 'brainrec', 'tdcs', 'bci', 'chip', 'reach', 'biocompute', 'brainai', 'coach'] },
    { k: 'life', label: 'Life', items: ['fuel', 'kitchen', 'food', 'digest', 'eatout', 'prodscan', 'life', 'mind', 'emotions', 'practice', 'breathlab', 'mindset', 'design', 'neuro', 'social', 'substances', 'work', 'family', 'cycle', 'pregnancy', 'env', 'journal', 'logbook', 'enhance'] },
    { k: 'more', label: 'More', items: ['education', 'world', 'governance', 'control', 'emergency', 'afterdeath', 'meds', 'glp', 'care', 'careplan', 'market', 'cancer', 'cases', 'academy', 'connect', 'office', 'adopt', 'ptbiz', 'facility', 'partners', 'consult', 'evlab', 'efficacy', 'evidence', 'report', 'augment', 'system', 'beta', 'waitlist', 'fit'] }
  ];
  const DESC = { fatigue: 'Your whole day’s load, from sleep and work to soreness, and today’s training eased to match', careplan: 'Which kind of care fits, public and private ways to pay for it, and what’s still missing from your setup', world: 'Languages, essential phrases, days that matter and what is worth asking, for 197 countries', unload: 'Put everything on your mind down in any order, and see only the one to three things that fit today', rig: 'Force, speed, muscle and brain signals from one set on a Merakinetics machine, and the load, reps, rest and side bias for the next one', fit: 'For admins: whether people would miss Myo, who it fits, what to fix next, and reviews they let you share', control: 'Steer, limit or stop every model in Myo, approve what it learns from, run safety checks and hand a reviewer the record', tdcs: 'For a brain stimulation (tDCS) headset you already own, such as Mave: a safety check, session notes, your days with and without it, and what trials found', waitlist: 'For admins: who is waiting for the Myo beta, and inviting them in groups through 2027', prodscan: 'Scan a barcode, a label, a water test strip or a cleaner with your camera, and see what’s known about what’s in it and what a picture can’t tell you', efficacy: 'What works, in one format, for water, food, nutrients, supplements, medicines and performance drugs, and an eight-step process to prove a product before you make a claim', evlab: 'Find out whether a health or wellness program works: measures you can trust, fair group studies, interviews, data checks, and what you may honestly claim', pemf: 'For a pulsed magnetic field (PEMF) device you already have: a safety check, a session timer and log, a fair four-week test, and what trials found', ptbiz: 'For personal trainers: clients, coaching years, weekly check-ins, coaching messages, bookings, a session log, packages, payments, invoices and business numbers, kept on your device', cnslab: 'A nervous system overlay that follows you through any activity: heart nerves, brain waves, movement and reactions, with adaptation over time and self-experiments', cells: 'Watch blood, heart, muscle, nerve and immune cells at work, moving with your pulse and blood count, and see real blood flow through a USB microscope', pathways: 'Every metabolic pathway, step by step: sugars, fats, amino acids, vitamins, photosynthesis and microbes, with quizzes', reach: 'Every route into and out of the body, what Myo reads through each one, and what reaching further would take', liftcoach: 'A coach in your ear: your phone counts reps and speed, times your rest and sets the next weight; brings in sets from other lifting wearables', metab: 'VO₂max, thresholds, fat and carbohydrate use and resting calories, from a mask test file or report', breathlab: 'Paced breathing by eye, ear or clock, your own best pace, and a routine for big moments', twinlive: 'Your hologram twin, moved by your wearables and with you on every page; watch, glasses and hologram-stand views', biomech: 'Joint angles from an OpenCap or OpenSim motion file: every joint’s range, charts, and left against right', emotions: 'Log an emotion as it happens, see your patterns, and steer what you do next; stays on this device', education: 'Learning paths, your progress, every teaching page and how Myo keeps what it teaches honest', governance: 'Where your data lives, who can see it, the safety rules every page follows, how AI is used and how Myo checks itself', facility: 'For staff at hospitals, clinics, rehab and wellness centers, gyms and clubs: the recovery suite, member safety screens, sessions sent to members’ own Myo, and integrations', design: 'A Human Design–style chart from your birth date, time and place, for reflection; kept on this device', afterdeath: 'The first hours, caring for the body, burial and cremation choices, how faiths honour the dead, and your own wishes', dashboard: 'Vitals, sleep, glucose, training load, biomarkers and readiness on one screen, each number with where it came from', twinsec: 'Your digital twin as a hologram and life secretary: a briefing from every desk, tasks in plain words, coaching, learning and your week, by text or voice', techlab: 'Which training, recovery and brain technologies are worth your time and money: a 2-minute plan, 27 technologies graded by evidence, a center-menu grader, and whether each works for you', lifeos: 'One view of everything Myo looks after: where you are in life from the first cell to after death, every body system and part of life, the wellness industry sector by sector, and how Myo learns about you', oral: 'Dental check-ups, gums, your daily routine and the signs that need a dentist', office: 'Export your record to Excel, Word, PowerPoint and Outlook, and import lab results, vitals, appointments and contacts from Microsoft 365 files', consult: 'Myo as a consulting tool for longevity clinics and programs: grade tests, run the member journey, check outcomes and claims, plan the numbers', partners: 'Where Myo can be listed, marketplaces Myo could run for partners, the partner program and a ranked plan to grow', livescan: 'One live scan with every input on this device: face-camera pulse and breathing, balance, hand steadiness, taps, voice, Bluetooth health devices and skin spots, mapped onto your body systems', adopt: 'Markets that can adopt Myo, the health-data standards each asks for, connect a health record (SMART on FHIR) and FHIR export', engine: 'How Myo trains itself: graded research, your own normal, forecasts it scores every day, and what to test next', watch: 'New research, retractions, new trials, recalls and device clearances, read every day and matched to you on this device', digest: 'Breath readings, meals and symptoms, then bring foods back one group at a time', eatout: 'Good orders in 16 cuisines and a menu checker, for your goals and your gut', glp: 'For a GLP-1 medicine your clinician prescribed: keep muscle, eat well, spot warning signs', wbscan: 'Whether a whole-body scan suits you, how scans and providers compare, and your results and follow-ups', brainrec: 'EEG, MEG, fMRI and fNIRS explained, how one AI model learns from them all, and your own EEG file', moveanat: 'Inside five lifts: the muscle, its tendon and the levers, live as the joint moves', mindset: 'Change beliefs and habits that hold you back, with graded methods and real steps', doctor: 'Every body system in clinical depth, cell to after death, and your record as a clinician reads it', whole: 'All 12 body systems and 16 parts of life, and where you have data', lungs: 'Oxygen, breathlessness, cough, air and smoking', immune: 'Illness log, inflammation, vaccines and allergies', gut: 'Stool chart, symptoms, fibre, teeth and gums', kidneys: 'Kidney labs, hydration, urine colour and symptoms', senses: 'Amsler grid, hearing check, eye and ear care', sexual: 'Testing, vaccines, contraception; stays on this device', social: 'Loneliness, well-being, people, nature and purpose', substances: 'AUDIT-C, drinks, nicotine, cannabis and caffeine', work: 'Burnout, hours, money stress and the cost of care', family: 'Caregiving strain, family history, planning ahead', secretary: 'Your personal secretary: tasks, bills, renewals, money and habits', compass: 'Goals in every part of life, a planned week and a guide for big decisions', neuro: 'What your inputs push on in your brain, urge forecasts, habit change', practice: 'Meditation, yoga, breath and sound in one daily practice, and how consciousness works', beta: 'Beta missions, feedback and bug reports, and what is not live yet', market: 'Tests, supplements, devices and people, matched to your data', brainai: 'Spiking networks that learn like synapses, brains that compute with rhythm, a live brain to teach, and an API', biocompute: 'Computing with lab-grown neurons: a simulated organoid and an API', journal: 'Notes with #tags and [[links]] to the rest of Myo', graph: 'Everything you log, drawn as one connected network', scorecard: 'Every marker, where it sits, when to retest', meds: 'Tick doses, see refills; tracking only', explorer: 'Real human brain tissue in 3D, a guided tour', aibio: 'How AI predicts proteins, designs medicines and models cells', mode: 'Full-screen neuro and body dashboard with a full scan', score: 'Your five systems, trend and QR sharing', kitchen: 'Food search, recipes, week plan, supplements, partners', mind: 'Check-ins, self-checks, strategies and support', motion: 'XR vector analysis: jumps and movement screens', dna: 'Your raw DNA file read on this device, checked against your blood tests, turned into a plan', symmetry: 'Left-right imbalances, your dominant and non-dominant sides, and retraining the weaker side', exercises: 'Every exercise with cues, the camera form check and recommendations', neuromotor: 'How your nervous system learns and adapts movement: readiness, rep capture, skill learning, EMG and force', biochem: 'Metabolic pathways mapped to your labs', evidence: 'New studies and the review queue', myo: 'Every function around the living cell', coach: 'Ask Myo by voice or text', report: 'A printable summary for you or your clinician', profile: 'Account, sync and your data rights', today: "Today's protocol and scores", connect: 'MedTech devices, Bluetooth and the Ingest API', looks: 'Physique, skin, face and procedures build', sleep: '14-night study, sleep reports and recordings', recovery: 'Sonosphere sound, heat, cold, red light', pt: 'Exercise plans for common aches, with pain monitoring', body: 'Real 3D anatomy, and your life dashboard from embryo to end of life', biology: 'Biomarkers against optimal ranges', imaging: 'CT, MRI, X-ray, ultrasound and DEXA viewer', heart: 'Anatomy, one heartbeat, ECG rhythm, coronary views', stream: 'Camera pulse, heart sounds, breathing, Bluetooth strap', logbook: 'Every input on one timeline, plus symptoms', bodycomp: 'Smart scale, DEXA and your scale-to-DEXA offset', bodyscan: 'Measure your shape from two photos or a 3D scan; it shapes your twin', bodycheck: 'Your BMI, body fat and every vital, fitness, blood and mind reading against published cut-offs', twin: 'A 3D model of you: systems, what-if plans, AI', surgery: 'Surgery companion and OR workflow board', atlas: 'Every system, how they connect, embryo to end of life', flow: 'Circulation, Doppler monitor, perfusion, vascular scans', ultrasound: 'Live view, freeze and measure from any scanner', pregnancy: 'Dates, scans, growth chart and red flags', wave: 'StemWave and shockwave sessions by area', food: 'Grow, harvest, pantry, barcode scanner, additives and pesticides', chip: 'Implant concept: architecture, power, protocol, server, safety', emergency: 'Call, first-aid steps, CPR coach, seizure timer, medical ID', insights: 'Your week, what moves together, experiments, does a protocol work', cycle: 'Periods, phases, symptoms and menopause', env: 'Air quality, UV, heat and the best time to train outside', care: 'Care team, appointments, visit prep, routines, one calendar', cases: 'For providers: assess a member step by step, with sources', academy: 'Internal training: lessons, practice cases, certificate', face: 'Silent commands, face scan, voice in noise', bci: 'EEG lab, decoders, implant design, neural API', mirror: 'Live x-ray of head and hands', function: 'Movement, cognition and mood tests', longevity: 'Biological age and healthspan plan', wearables: 'Oura and WHOOP sync', training: "Today's session and program", athlete: 'Build toward an athlete type', ar: 'Form coaching on camera', machines: 'APS Machine, ISO Flow and connected gear', gym: 'Plan a facility', fuel: 'Meals, protein and water', life: 'Habits, schedule and goals', enhance: 'Supplements, graded by evidence', augment: 'Ascend tiers and devices', system: 'How Myo is built and MVP status', welcome: 'Introduction and setup', record: 'Every panel and input: labs, hormones, history, intrinsic, extrinsic, vitals', optimize: 'Goals turned into a 12-week personal process', learning: 'How Myo learns you: baselines, patterns, responses, stages', learn: 'Twelve biology units with quizzes and spaced review', cancer: 'Screening plan, warning signs, results; no diagnosis' };
  OS.navDesc = DESC;
  const TABS = ['today', 'myo', 'body', 'training'];
  const chev = '<svg class="chev" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M3 4.5l3 3 3-3"/></svg>';
  const groups = () => GROUPS.map((g) => ({ ...g, items: g.items.filter((n) => OS.views[n] && (!OS.canSee || OS.canSee(n))) })).filter((g) => g.items.length);
  OS.navGroups = groups;
  OS.caps = { sample: null, downloads: null, tts: null, dictation: null };
  // state: device copy first so the first frame is real, then the account copy when it answers
  const local = OS.Persist.loadLocal();
  OS.state = local && local.v === 4 ? OS.fixMachines(local) : OS.seed();

  function closeMenus(except) { document.querySelectorAll('.tn-i[aria-expanded="true"]').forEach((b) => { if (b !== except) { b.setAttribute('aria-expanded', 'false'); const m = document.getElementById(b.getAttribute('aria-controls')); if (m) m.hidden = true; } }); }
  // the menus follow your role (js/roles.js): staff pages appear when the role allows them
  function paintNav() {
    const top = document.getElementById('topnav'), tab = document.getElementById('tabbar');
    closeMenus();
    top.innerHTML = groups().map((g) => g.items.length === 1
      ? `<a class="tn-i" href="#${g.items[0]}" data-group="${g.k}" data-route="${g.items[0]}">${g.label}</a>`
      : `<button type="button" class="tn-i" data-group="${g.k}" aria-expanded="false" aria-controls="tn-${g.k}">${g.label}${chev}</button><div class="tn-menu" id="tn-${g.k}" hidden>${g.items.map((n) => `<a href="#${n}" data-route="${n}"><span>${icon(OS.views[n].icon, 18)}</span><b>${esc(OS.views[n].title)}</b><small>${esc(DESC[n] || '')}</small></a>`).join('')}</div>`).join('');
    tab.innerHTML = TABS.filter((n) => OS.views[n]).map((n) => `<a href="#${n}" data-route="${n}">${icon(OS.views[n].icon, 20)}<span>${esc(OS.views[n].title)}</span></a>`).join('') + `<button type="button" data-act="nav-sheet" aria-haspopup="dialog">${icon('system', 20)}<span>Menu</span></button>`;
    if (OS.current) markRoute(OS.current);
  }
  function buildNav() {
    const top = document.getElementById('topnav');
    paintNav();
    top.addEventListener('click', (e) => {
      const b = e.target.closest('button.tn-i'); if (b) { const open = b.getAttribute('aria-expanded') !== 'true'; closeMenus(b); b.setAttribute('aria-expanded', String(open)); document.getElementById(b.getAttribute('aria-controls')).hidden = !open; return; }
      if (e.target.closest('a')) closeMenus();
    });
    document.addEventListener('click', (e) => { if (!e.target.closest('#topnav')) closeMenus(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { closeMenus(); const sh = document.getElementById('sheet'); if (sh && !sh.hidden) sh.hidden = true; } });
  }
  OS.act('skip', () => { const h = document.querySelector('#view h1') || document.getElementById('main'); h.setAttribute('tabindex', '-1'); h.focus(); });
  OS.act('nav-sheet', () => {
    const sh = document.getElementById('sheet'), cur = OS.current;
    sh.innerHTML = `<div class="sheet-in" role="dialog" aria-label="All of Myo"><span class="sheet-grip"></span>${groups().map((g) => `<section><h3>${g.label}</h3><div class="sheet-grid">${g.items.map((n) => `<a href="#${n}" ${n === cur ? 'aria-current="page"' : ''}><span>${icon(OS.views[n].icon, 18)}</span>${esc(OS.views[n].title)}</a>`).join('')}</div></section>`).join('')}</div>`;
    sh.hidden = false;
  });
  document.addEventListener('click', (e) => { const sh = document.getElementById('sheet'); if (sh && !sh.hidden && (e.target === sh || e.target.closest('.sheet a'))) sh.hidden = true; });
  function header() {
    const sc = OS.scores(OS.state);
    document.getElementById('hdr-score').textContent = OS.dash(sc.mk);
    document.getElementById('hdr-ready').textContent = OS.dash(sc.readiness);
    const u = OS.auth && OS.auth.user, av = document.getElementById('avatar');
    av.textContent = u ? OS.auth.initials() : (OS.state.profile.initials || 'MK');
    av.dataset.auth = u ? 'in' : 'out';
    av.title = u ? `Signed in as ${u.email || 'member'}` : 'Profile and sign-in';
    const mode = OS.Persist.mode;
    document.getElementById('save-state').textContent = mode === 'cloud' ? 'Synced to your Myo account' : mode === 'account' ? 'Synced to your account' : mode === 'device' ? 'Saved on this device' : 'Not saved';
  }
  OS.on('header', header);
  OS.on('nav', paintNav);
  OS.on('saved', header);
  // live feedback: the header score pulses and shows how far a save moved it (the words go in the toast, core.js moved)
  OS.on('delta', ({ was, now, text }) => {
    const chip = document.querySelector('.chip-score'), sc = document.getElementById('hdr-score'); if (!chip || !sc) return;
    let b = chip.querySelector('.hdr-delta');
    if (!b) { b = document.createElement('i'); b.className = 'hdr-delta'; b.setAttribute('aria-hidden', 'true'); sc.after(b); }
    const d = was.mk != null && now.mk != null ? now.mk - was.mk : 0;
    b.textContent = d ? (d > 0 ? '+' : '−') + Math.abs(d) : ''; b.dataset.dir = d > 0 ? 'up' : 'down'; b.hidden = !d;
    chip.title = `Myo Score and readiness · ${text}`;
    chip.classList.remove('bump'); void chip.offsetWidth; chip.classList.add('bump');
    clearTimeout(chip._dt); chip._dt = setTimeout(() => { chip.classList.remove('bump'); b.hidden = true; chip.title = 'Myo Score and readiness'; }, 4000);
  });
  function markRoute(name) {
    document.querySelectorAll('#topnav [data-route], #tabbar [data-route]').forEach((a) => a.setAttribute('aria-current', a.dataset.route === name ? 'page' : 'false'));
    const g = groups().find((x) => x.items.includes(name));
    document.querySelectorAll('#topnav .tn-i[data-group]').forEach((b) => b.classList.toggle('on', !!g && b.dataset.group === g.k));
    const mb = document.querySelector('#tabbar [data-act="nav-sheet"]'); if (mb) mb.setAttribute('aria-current', TABS.includes(name) ? 'false' : 'page');
  }
  OS.on('route', (name) => { markRoute(name); closeMenus(); });

  // event delegation: data-act (click), data-change (change), data-submit (forms)
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]');
    if (!el || el.tagName === 'FORM') return;
    const fn = OS.acts[el.dataset.act];
    if (fn) { e.preventDefault(); fn(el, e); }
  });
  document.addEventListener('change', (e) => { const el = e.target.closest('[data-change]'); if (el && OS.changes[el.dataset.change]) OS.changes[el.dataset.change](el, e); });
  document.addEventListener('submit', (e) => { const f = e.target.closest('form[data-submit]'); if (!f) return; e.preventDefault(); const fn = OS.acts[f.dataset.submit]; if (fn) fn(f, e); });
  window.addEventListener('hashchange', () => OS.render());

  buildNav();
  // first open: Get started (js/setup.js) introduces Myo and asks how the member wants to use it, simplest first
  if (!location.hash && !OS.state.welcomed) location.hash = OS.views.setup ? 'setup' : 'welcome';
  OS.render();
  if (OS.Avatar) OS.Avatar.mount(document.getElementById('orb-cv'), { small: true });
  if (OS.Avatar) OS.Avatar.on((st) => { const o = document.getElementById('orb'); if (o) { o.dataset.st = st; o.title = 'Myo · ' + OS.Avatar.label(st); } });

  // capabilities light up when the viewer answers; the app works without them
  // voice: Claude's dictation and tts when the viewer has them, otherwise the browser's own (js/voice.js)
  const browserVoice = (k) => { if (OS.voice) OS.voice.install(k); };
  if (window.claude && window.claude.use) {
    window.claude.use('sample').then((s) => { OS.caps.sample = s; if (OS.current === 'coach') OS.render(); }).catch(() => {});
    window.claude.use('downloads').then((d) => { OS.caps.downloads = d; }).catch(() => {});
    window.claude.use('tts').then((t) => {
      if (!t) { browserVoice('tts'); return; }
      OS.caps.tts = t;
      t.onState(({ state }) => {
        if (OS.voice) { OS.voice.speaking = state === 'speaking'; if (state !== 'speaking') OS.voice.quietUntil = Date.now() + 1200; }
        if (OS.Avatar) { if (state === 'speaking') OS.Avatar.set('speaking'); else if (OS.Avatar.state === 'speaking') OS.Avatar.set('idle'); }
      });
      if (OS.current === 'coach') OS.render();
    }).catch(() => browserVoice('tts'));
    window.claude.use('dictation').then((d) => { if (!d) { browserVoice('dictation'); return; } OS.caps.dictation = d; if (OS.Avatar) OS.Avatar.wireDictation(d); if (OS.current === 'coach') OS.render(); }).catch(() => browserVoice('dictation'));
  } else { browserVoice('tts'); browserVoice('dictation'); }
  if (OS.sos) OS.sos.boot();
  OS.Persist.connect().then((remote) => {
    if (remote && remote.v === 4) { OS.fixMachines(remote); OS.state = OS.privacy ? OS.privacy.merge(remote, OS.state) : remote; OS.render(); }
    header();
  });

  // installable and offline-capable on hosted copies (sw.js). Claude's viewer and file:// pages skip it.
  OS.sw = { state: 'off' };
  if ('serviceWorker' in navigator && !(window.claude && window.claude.use) && !(OS.native && OS.native.on) && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    OS.sw.state = 'starting';
    navigator.serviceWorker.register('sw.js').then((reg) => {
      OS.sw.state = navigator.serviceWorker.controller ? 'ready' : 'installing';
      navigator.serviceWorker.ready.then(() => { OS.sw.state = 'ready'; });
      setInterval(() => reg.update().catch(() => {}), 60 * 60 * 1000);
    }).catch((e) => { OS.sw.state = 'failed'; OS.logError('sw', e && e.message, 'register'); });
  }
  // install prompt (Chromium): offered from the System page, never popped up unasked
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); OS.installPrompt = e; OS.emit('install'); });
  window.addEventListener('appinstalled', () => { OS.installPrompt = null; OS.toast('Myo is installed. Open it from your home screen or app list.'); });
  OS.act('install', async () => { const p = OS.installPrompt; if (!p) return; p.prompt(); try { await p.userChoice; } catch { /* dismissed */ } OS.installPrompt = null; OS.render(); });
  const offline = () => document.documentElement.toggleAttribute('data-offline', !navigator.onLine);
  window.addEventListener('online', () => { offline(); OS.toast('Back online'); });
  window.addEventListener('offline', () => { offline(); OS.toast("You're offline. Myo keeps working on this device and syncs when you're back."); });
  offline();
})();
