/* ═══ MYO — WELCOME: introduction to the platform and first-run setup ═══
   Shown on first open (no route yet and setup not finished), and from More › Welcome at any time.
   Hero with the live 3D body, the introduction video, the core loop, everything Myo runs, and a pointer to
   Get started (js/setup.js), where the member chooses how to use Myo and adds their details step by step. */
(function () {
  'use strict';
  const { esc, icon, pill } = OS;
  const LOOP = [['Measure', 'Labs, wearables, scans, machine telemetry and AR form data', 'biology'], ['Score', 'Myo Score and a score for every body system', 'today'], ['Prescribe', 'A daily protocol and adaptive training', 'today'], ['Execute', 'Train on connected machines with AR correction', 'training'], ['Retest', 'New labs every 90 days; the plan updates itself', 'biology']];
  const RUNS = [
    ['body', 'Body', 'See every system in 3D and pull out any organ with your results.', ['body', 'biology', 'imaging', 'longevity', 'function']],
    ['recovery', 'Recovery and rehab', 'Sonosphere sound baths, heat, cold and red light, and physical therapy plans.', ['recovery', 'pt']],
    ['training', 'Training', 'Programs that adapt to readiness, with AR form coaching.', ['training', 'ar', 'athlete', 'machines']],
    ['coach', 'Myo coach', 'An AI performance physiologist that reads all of it.', ['coach']],
    ['fuel', 'Life', 'Food, water, habits, schedule and supplements.', ['fuel', 'life', 'enhance']],
    ['wearable', 'Wearables', 'Oura and WHOOP sleep, HRV and recovery.', ['wearables']],
    ['augment', 'Ascend', 'From peak human to exoskeletons and neural links.', ['augment', 'mirror']],
    ['learn', 'Education', 'Learn how your body works, from a single cell to every system, with quizzes, 3D tissue and the science behind Myo.', ['education', 'learn', 'atlas', 'explorer', 'doctor']],
    ['shield', 'Governance', 'Where your data lives, who can see it, the safety rules every page follows and how Myo checks itself.', ['governance', 'profile', 'evidence', 'system']]
  ];
  const WEEK = [['Set up and baseline', 'Profile, sign-in and a look at your 3D body', 'welcome'], ['Labs', 'Upload a recent panel and get your Myo Score', 'biology'], ['Train', 'First adaptive session with AR form checks', 'training'], ['Recover', 'A Sonosphere session and your heat and cold plan', 'recovery'], ['Fuel', 'Hit your protein and water targets', 'fuel'], ['Function', 'Reaction, memory and balance tests', 'function'], ['Review with Myo', 'Ask Myo what moved and what to change', 'coach']];
  const ASK = ['What should I focus on this week?', 'Why is my readiness lower today?', 'Plan my recovery after a heavy leg day'];

  // ── the personal first week from the start page (start.html → localStorage myo-start, see js/onboard.js) ──
  const MO = window.MyoOnboard || null;
  const store = () => document.documentElement.getAttribute('data-build') === 'store';
  const plan = () => (MO ? MO.read() : null);
  const goalNames = (p) => p.goals.map((id) => (MO.GOALS.find((g) => g.id === id) || {}).label).filter(Boolean);
  const startLink = (p, src) => (MO ? MO.link(p, new URL('start.html', location.href).href.split('?')[0], src) : 'start.html');
  function weekSection(pl) {
    const P = MO.build(pl), n = MO.dayNo(pl), mins = P.minutes === 30 ? '30 minutes or more' : `${P.minutes} minutes`;
    const started = pl.start ? OS.fmtDate(pl.start) : '';
    return `<section class="wl-sec" aria-labelledby="wl-week"><div class="wl-sec-h ob-head"><div><p class="eyebrow">Your first week</p><h2 id="wl-week">${esc(MO.sentence(pl.goals))}</h2>
        <p class="small muted">About ${mins} a day${started ? ` · started ${esc(started)}` : ''}${n ? ` · today is day ${n}` : ''}</p></div>
        <div class="ob-acts">${store() ? '' : `<a class="btn ghost sm" href="${esc(startLink(pl))}">Change goals</a><button class="btn ghost sm" data-act="ob-share">Share this plan</button>`}<button class="link small" data-act="ob-clear">Remove plan</button></div></div>
      <ol class="ob-week">${P.days.map((d) => `<li class="${d.n === n ? 'is-today' : ''}"><span class="wl-day">Day ${d.n}${d.n === n ? ' · today' : ''}</span>${d.items.map((it) => `<a href="#${esc(it.r)}"><b>${esc(it.t)}</b><span>${esc(it.d)}</span></a>`).join('')}</li>`).join('')}</ol>
      ${P.notes.map((x) => `<p class="ob-note small">${esc(x)}</p>`).join('')}
      <p class="small muted ob-status" role="status" data-ob-status></p></section>`;
  }
  // Today: the day's steps while the first week runs
  function todayCard() {
    const pl = plan(), n = MO && MO.dayNo(pl);
    if (!pl || !n || pl.hideToday) return '';
    const d = MO.build(pl).days[n - 1];
    return `<section class="card nx ob-card" aria-label="Your first week"><div class="card-h"><h2>Day ${n} of your first week</h2><a class="link small" href="#welcome">See the week</a></div>
      <p class="small muted">${esc(goalNames(pl).join(' · '))}</p>
      <ol class="nx-list">${d.items.map((it, i) => `<li><a href="#${esc(it.r)}"><span class="nx-n num">${i + 1}</span><span><b>${esc(it.t)}</b><span class="small muted block">${esc(it.d)}</span></span></a></li>`).join('')}</ol></section>`;
  }
  OS.onboard = { plan, todayCard };
  const SITE = 'https://merakinetics-inc.github.io/Myokinetics-OS-/';
  // the introduction video: full HD (media/myo-demo.mp4) or the lighter 720p copy (media/myo-demo-720.mp4) for phones,
  // data saver and slow connections; subtitles name each speaker (media/myo-demo.vtt)
  const VID = { min: '16', ver: '2.3' };
  const SRC = { hd: 'media/myo-demo.mp4', sd: 'media/myo-demo-720.mp4' };
  const lowData = () => { try { const c = navigator.connection; return !!(c && (c.saveData || /(^|-)(2g|3g)$/.test(c.effectiveType || ''))) || innerWidth < 700; } catch { return false; } };
  let vq = null;
  const vqLine = (q) => `${q === 'hd' ? 'Playing in full HD (1080p).' : 'Playing the lighter 720p copy.'} <button class="link small" data-act="wl-vq">${q === 'hd' ? 'Switch to 720p' : 'Switch to full HD'}</button>`;
  function introVideo() {
    const head = `<div class="wl-sec-h"><p class="eyebrow">Introduction</p><h2 id="wl-vid">Watch the ${VID.min}-minute introduction</h2></div>`;
    const about = `Myo ${VID.ver}, told in five voices: two hosts, Myo itself, a member who just started, and a club manager. Every public page with a sample member: getting started, Today, your twin secretary, your labs and DNA, the 3D body and every body system, training, recovery and mind, food and life, sensors, insights and AI, care, Facility OS, and how Myo keeps your data yours.`;
    if (store()) return `<section class="wl-sec wl-vid" id="wl-video" aria-labelledby="wl-vid">${head}<p class="wl-p">${about}</p><p><a class="btn ghost sm" href="${SITE}#welcome" target="_blank" rel="noopener">Watch it on the Myo website</a></p></section>`;
    if (!vq) vq = lowData() ? 'sd' : 'hd';
    return `<section class="wl-sec wl-vid" id="wl-video" aria-labelledby="wl-vid">${head}
        <figure class="wl-video"><video id="wl-player" controls preload="none" playsinline poster="media/myo-demo-poster.jpg" width="1920" height="1080" src="${SRC[vq]}" aria-describedby="wl-vid-note">
          <track kind="subtitles" src="media/myo-demo.vtt" srclang="en" label="English, with speakers">
          <p>Your browser can’t play this video. <a href="${SRC.hd}">Download it</a> or <a href="media/myo-demo-transcript.txt">read the transcript</a>.</p></video>
          <figcaption id="wl-vid-note" class="small muted">${about} Captions with the speaker’s name are built into the picture. <span id="wl-vq-line">${vqLine(vq)}</span> <a href="media/myo-demo-transcript.txt">Read the transcript</a>.</figcaption></figure></section>`;
  }
  // switch quality and carry on from the same moment
  OS.act('wl-vq', () => {
    const v = document.getElementById('wl-player'); if (!v) return;
    vq = vq === 'hd' ? 'sd' : 'hd';
    const t = v.currentTime, playing = !v.paused;
    v.src = SRC[vq];
    if (t > 0) v.addEventListener('loadedmetadata', () => { v.currentTime = t; if (playing) v.play().catch(() => {}); }, { once: true });
    const l = document.getElementById('wl-vq-line'); if (l) l.innerHTML = vqLine(vq);
  });
  OS.register('welcome', {
    title: 'Intro', icon: 'home', hidden: true,
    render(s, sc) {
      const pl = plan();
      return `<section class="wl-hero" aria-label="Welcome to Myo">
        <div class="wl-copy">
          <p class="wl-eyebrow">Myo · built on Myokinetics OS</p>
          <h1>Welcome to the master operating system for your body.</h1>
          <p class="wl-lead">Myo reads your labs, wearables, scans, training and daily life, scores every system of your body, and runs a plan each day that moves you toward peak range. For wellness, alongside your own care.</p>
          <div class="wl-cta"><a class="btn wl-btn" href="#setup">${s.access && s.access.done ? 'Review Get started' : 'Get started'}</a><a class="btn ghost wl-btn-ghost" href="#wl-video" data-act="wl-video">Watch the introduction</a><a class="btn ghost wl-btn-ghost" href="#body">Explore your body in 3D</a></div>
          <dl class="wl-stats"><div><dt>Myo Score</dt><dd class="num">${OS.dash(sc.mk)}</dd></div><div><dt>Readiness</dt><dd class="num">${OS.dash(sc.readiness)}</dd></div><div><dt>Biomarkers</dt><dd class="num">${s.markers.length}</dd></div><div><dt>Body systems</dt><dd class="num">9</dd></div></dl>
        </div>
        <div class="wl-figure"><div class="a3d" data-a3d="compact" data-systems="skin,cardiovascular,nervous" aria-label="3D body"></div></div>
      </section>

      ${introVideo()}

      <section class="wl-sec wl-myo" aria-labelledby="wl-meet"><div class="wl-myo-grid">
          <div class="wl-myo-av">${OS.Avatar ? '<canvas id="wl-av" aria-label="Myo, drawn as a living cell"></canvas>' : ''}</div>
          <div class="wl-myo-copy"><p class="eyebrow">Meet Myo</p><h2 id="wl-meet">Your AI performance physiologist</h2>
            <p class="wl-p">Myo is the intelligence inside the app, drawn as a living cell: its nucleus is a neural network. It reads every number here (labs, sleep, training, recovery, scans) and tells you what to do next, in plain language.</p>
            <ul class="wl-can"><li>Adjusts today's training to your readiness</li><li>Explains each biomarker against optimal and peak ranges</li><li>Builds your recovery and rehab plans</li><li>Listens and talks where your browser allows voice</li></ul>
            <div class="wl-ask">${ASK.map((q) => `<button class="chip-btn" data-act="wl-ask" data-q="${esc(q)}">${esc(q)}</button>`).join('')}</div>
            <p class="fine">Myo does not diagnose or prescribe medicines. When a result sits outside the range Myo plans around, it pauses the plan for that marker and says so in neutral words.</p></div></div></section>

      <section class="wl-sec" aria-labelledby="wl-how"><div class="wl-sec-h"><p class="eyebrow">How it works</p><h2 id="wl-how">One loop, run every day</h2></div>
        <ol class="wl-loop">${LOOP.map(([t, d, r], i) => `<li><a href="#${r}"><span class="wl-n num">${i + 1}</span><b>${t}</b><span>${d}</span></a></li>`).join('')}</ol>
      </section>

      <section class="wl-sec" aria-labelledby="wl-runs"><div class="wl-sec-h"><p class="eyebrow">Everything in one OS</p><h2 id="wl-runs">What Myo runs for you</h2></div>
        <div class="wl-runs">${RUNS.map(([ic, t, d, items]) => `<article class="wl-run"><span class="wl-ic">${icon(ic, 20)}</span><h3>${t}</h3><p>${d}</p><div class="wl-links">${items.filter((n) => OS.views[n]).map((n) => `<a href="#${n}">${esc(OS.views[n].title)} →</a>`).join('')}</div></article>`).join('')}</div>
      </section>

      ${pl ? weekSection(pl) : `<section class="wl-sec" aria-labelledby="wl-week"><div class="wl-sec-h"><p class="eyebrow">Your first week</p><h2 id="wl-week">Seven days to know your body</h2>${MO && !store() ? '<p class="small muted">Want a week built around your own goals? <a href="start.html#start">Pick up to three</a> and Myo plans it.</p>' : ''}</div>
        <ol class="wl-week">${WEEK.map(([t, d, r], i) => `<li><a href="#${r}"><span class="wl-day">Day ${i + 1}</span><b>${t}</b><span>${d}</span></a></li>`).join('')}</ol>
      </section>`}

      ${OS.setup ? `<section class="wl-sec" id="wl-setup" aria-labelledby="wl-set"><div class="wl-sec-h"><p class="eyebrow">Get started</p><h2 id="wl-set">Start simple. Add more only when you need it.</h2>
          <p class="small muted">About you, then labs, then medical records, then anything else. Every step is optional, and you choose where each part is kept.</p></div>
        <ol class="wl-steps">${OS.setup.levels.map((L) => `<li class="${(s.access && s.access.level) === L.k ? 'is-done' : ''}"><span class="wl-check" aria-hidden="true"><span class="num">${L.n}</span></span>
            <div class="wl-step"><b>${esc(L.t)}</b><p>${esc(L.d)}</p></div><div class="wl-act">${(s.access && s.access.level) === L.k ? pill('good', 'Your choice') : ''}</div></li>`).join('')}</ol>
        <div class="wl-finish"><p class="fine">${esc(OS.TERMS)}</p><a class="btn" href="#setup">${s.access && s.access.done ? 'Review Get started' : 'Get started'}</a></div>
      </section>` : ''}`;
    },
    mount(root) {
      const a = OS.Anatomy ? OS.Anatomy.mountAll(root) : null;
      const av = OS.Avatar ? OS.Avatar.mount(root.querySelector('#wl-av')) : null;
      return () => { if (a) a(); if (av) av(); };
    }
  });
  OS.act('wl-ask', (el) => { const q = el.dataset.q; OS.go('coach'); setTimeout(() => { if (OS.coachSend) OS.coachSend(q); }, 80); });
  OS.act('wl-done', () => { OS.update((s) => { s.welcomed = new Date().toISOString(); }, { keepSample: true, render: false }); OS.Persist.flush(); OS.go('today'); });
  OS.act('ob-clear', () => { if (MO) MO.write(null); OS.render(); });
  OS.act('ob-share', async () => {
    const pl = plan(), st = document.querySelector('[data-ob-status]');
    if (!pl) return;
    const url = startLink(pl, 'friend'), data = { title: 'My first week with Myo', text: `I'm doing a week with Myo (${goalNames(pl).join(', ').toLowerCase()}). Want to do it with me?`, url };
    if (navigator.share) { try { await navigator.share(data); if (st) st.textContent = 'Shared.'; return; } catch (e) { if (e && e.name === 'AbortError') return; } }
    try { await navigator.clipboard.writeText(url); if (st) st.textContent = 'Link copied. Send it to a friend.'; } catch { if (st) st.textContent = url; }
  });
  OS.act('wl-video', (el, e) => { if (e) e.preventDefault(); const v = document.getElementById('wl-video'); if (v) v.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
  OS.act('wl-scroll', () => { const el = document.getElementById('wl-setup'); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
})();
