/* ═══ MYO — START PAGE (start.html): the public first-week planner ═══
   Loaded only by start.html, after js/onboard.js. Draws the hero orbit and sample day, the goal / time / kit picker and
   the live plan, and hands the plan to the app: "Start Myo with this plan" saves it in this browser (myo-start) and
   opens Myo on Welcome. Share links carry only the goals and time (?g=&t=&src=friend), never anything about the sharer.
   Reads ?g= ?t= ?k= (a pick), ?src= or ?utm_source= (the channel, from a fixed list) and ?ref= (an ambassador code).
   Sends nothing anywhere: no analytics, cookies or requests on this page. */
(function () {
  'use strict';
  // look first, before the page paints: the member's Myo light/dark choice wins over the system's
  try { const L = JSON.parse(localStorage.getItem('myo-look') || '{}'); if (L && (L.mode === 'light' || L.mode === 'dark')) document.documentElement.setAttribute('data-theme', L.mode); } catch { /* none */ }

  const CONTACT = 'hahmed035@gmail.com';
  const PAGE = { welcome: 'Welcome', wearables: 'Wearables', machines: 'Machines', biology: 'Labs', training: 'Training', ar: 'AR form check',
    food: 'Food log', fuel: 'Fuel', today: 'Today', sleep: 'Sleep', journal: 'Journal', mind: 'Mind', pt: 'Recovery exercise', recovery: 'Recovery',
    heart: 'Heart', longevity: 'Longevity', care: 'Care and calendar', kitchen: 'Kitchen', gut: 'Gut', social: 'Social connection',
    substances: 'Alcohol and nicotine', athlete: 'Athlete', coach: 'Myo coach', whole: 'Whole you', insights: 'Insights' };
  const SAMPLES = [
    ['Sleep better', ['Morning light, 10 minutes', 'Caffeine stops at 1 pm', 'Wind down at 10:15']],
    ['Get stronger', ['Squat, push, pull: 3 × 8', 'Form check on your last set', 'Protein at 3 of 4 meals']],
    ['Stress less', ['5 minutes of slow breathing', 'Two-minute mood check-in', 'Walk outside at lunch']],
    ['Feel more connected', ['Message an old friend', 'Plan a Saturday walk', 'Loneliness check, 1 minute']]
  ];
  const INNER = ['Heart', 'Lungs', 'Muscle', 'Brain', 'Gut', 'Senses'];
  const OUTER = ['Sleep', 'Food', 'Friends', 'Stress', 'Work', 'Money', 'Family', 'Play'];
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reduce = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

  document.addEventListener('DOMContentLoaded', init);

  function init() {
    const O = window.MyoOnboard;
    if (!O) return;
    const $ = (s) => document.querySelector(s);
    const q = new URLSearchParams(location.search);
    const src = O.source(q.get('src') || q.get('utm_source'));
    const ref = O.ref(q.get('ref'));
    const saved = O.read();
    let pick = O.clean(q.get('g') ? { goals: q.get('g'), t: q.get('t'), kit: q.get('k') } : saved || { goals: [], t: 1, kit: [] });

    orbit($);
    day($);

    // a returning visitor: their plan is already saved in this browser
    if (saved && !q.get('g')) {
      $('[data-back]').innerHTML = `<div class="back"><p><b>Welcome back.</b> Your first week is saved in this browser${O.dayNo(saved) ? `, and today is day ${O.dayNo(saved)}` : ''}. Change it below or carry on in Myo.</p><a class="btn sm" href="./#today">Carry on in Myo</a></div>`;
    }

    // the picker
    $('[data-goals]').innerHTML = O.GOALS.map((g) => `<label class="chip"><input type="checkbox" name="g" value="${g.id}"><span><b>${esc(g.label)}</b><small>${esc(g.sub)}</small></span></label>`).join('');
    $('[data-times]').innerHTML = O.TIMES.map(([m, l], i) => `<label class="chip"><input type="radio" name="t" value="${i}"><span><b>${esc(l)}</b><small>${['A tiny start', 'Most people', 'Ready for more'][i]}</small></span></label>`).join('');
    $('[data-kit]').innerHTML = O.KIT.map(([id, l, d]) => `<label class="chip"><input type="checkbox" name="k" value="${id}"><span><b>${esc(l)}</b><small>${esc(d)}</small></span></label>`).join('');
    const form = $('#picker');
    function sync() {
      form.querySelectorAll('input[name="g"]').forEach((el) => { el.checked = pick.goals.includes(el.value); });
      form.querySelectorAll('input[name="t"]').forEach((el) => { el.checked = +el.value === pick.t; });
      form.querySelectorAll('input[name="k"]').forEach((el) => { el.checked = pick.kit.includes(el.value); });
      limit();
    }
    function limit() {
      const n = pick.goals.length, full = n >= 3;
      form.querySelectorAll('input[name="g"]').forEach((el) => { el.disabled = full && !el.checked; });
      $('[data-hint]').textContent = n === 0 ? 'Pick up to three.' : full ? 'That’s three. Untick one to swap it.' : `${n} picked. You can add ${3 - n} more.`;
    }
    form.addEventListener('change', () => {
      const G = [...form.querySelectorAll('input[name="g"]:checked')].map((el) => el.value);
      // keep the order they were picked in, so the first goal leads the week
      const order = pick.goals.filter((g) => G.includes(g)).concat(G.filter((g) => !pick.goals.includes(g)));
      const t = form.querySelector('input[name="t"]:checked');
      pick = O.clean({ goals: order, t: t ? t.value : 1, kit: [...form.querySelectorAll('input[name="k"]:checked')].map((el) => el.value) });
      limit();
      plan();
      try {
        const u = new URLSearchParams(location.search);
        if (pick.goals.length) u.set('g', pick.goals.join(',')); else u.delete('g');
        u.set('t', String(pick.t));
        if (pick.kit.length) u.set('k', pick.kit.join(',')); else u.delete('k');
        history.replaceState(null, '', `${location.pathname}?${u.toString()}${location.hash}`);
      } catch { /* file: pages */ }
    });
    form.addEventListener('submit', (e) => e.preventDefault());
    sync();
    plan();

    // phones: "See my week" floats while the picker is on screen and the plan isn't
    const jump = $('[data-jump]');
    let planSeen = false, pickSeen = false;
    const showJump = () => { if (jump) jump.classList.toggle('on', !!pick.goals.length && pickSeen && !planSeen); };
    if (jump && 'IntersectionObserver' in window) {
      new IntersectionObserver((en) => { en.forEach((x) => { if (x.target.id === 'plan') planSeen = x.isIntersecting; else pickSeen = x.isIntersecting; }); showJump(); }, { threshold: 0.05 })
        .observe($('#plan'));
      new IntersectionObserver((en) => { pickSeen = en[0].isIntersecting; showJump(); }, { threshold: 0 }).observe(form);
    }
    form.addEventListener('change', showJump);

    function plan() {
      const box = $('[data-plan]');
      if (!pick.goals.length) {
        box.innerHTML = `<div class="empty">${ring([], [], 120)}<p><b>Pick a goal to see your first week.</b></p><p class="fine">Your picks stay in this browser. Nothing is sent anywhere.</p></div>`;
        return;
      }
      const P = O.build(pick);
      const name = (L, ids) => ids.map((id) => (L.find((x) => x[0] === id) || [id, id])[1]);
      box.innerHTML = `
        <div class="plan-h"><div><p class="eyebrow">Your first week</p><h3>${esc(O.sentence(pick.goals))}</h3><p>About ${P.minutes === 30 ? '30 minutes or more' : `${P.minutes} minutes`} a day · ${P.days.reduce((a, d) => a + d.items.length, 0)} small steps</p></div></div>
        <div class="cov">${ring(P.body, P.life, 112)}<div><p>This week touches <b>${P.body.length} body system${P.body.length === 1 ? '' : 's'}</b> and <b>${P.life.length} part${P.life.length === 1 ? '' : 's'} of life</b>: ${esc(name(O.BODY, P.body).concat(name(O.LIFE, P.life)).join(', '))}.</p>
          <p style="margin-top:6px"><span class="k"><i style="background:var(--accent)"></i>Body</span><span class="k"><i style="background:var(--life)"></i>Life</span></p></div></div>
        <ol class="days">${P.days.map((d) => `<li><span class="d">Day<b>${d.n}</b></span><ul>${d.items.map((it) => `<li><b>${esc(it.t)}</b><span>${esc(it.d)}</span><em>In ${esc(PAGE[it.r] || it.r)}</em></li>`).join('')}</ul></li>`).join('')}</ol>
        <div><p class="eyebrow" style="color:var(--life)">What Myo will watch</p><div class="watch">${P.watch.map((w) => `<span>${esc(w)}</span>`).join('')}</div></div>
        ${P.notes.map((n) => `<p class="note">${esc(n)}</p>`).join('')}
        <div class="cta"><button class="btn" type="button" data-go>Start Myo with this plan</button><button class="btn ghost" type="button" data-share>Share this plan</button></div>
        <p class="status" data-plan-status role="status"></p>
        <p class="fine">Starting saves your picks in this browser and opens Myo. Free, no account needed. For adults 18 and over; not medical care.</p>`;
    }

    // the introduction video: full HD, or the 720p copy on phones, data saver and slow connections; a switch keeps the place
    (() => {
      const v = document.getElementById('demo-player'), line = document.getElementById('demo-q'); if (!v || !line) return;
      let low = innerWidth < 700; try { const c = navigator.connection; if (c && (c.saveData || /(^|-)(2g|3g)$/.test(c.effectiveType || ''))) low = true; } catch { /* unknown */ }
      let q = low ? 'sd' : 'hd';
      const label = () => { line.innerHTML = `${q === 'hd' ? 'Playing in full HD (1080p).' : 'Playing the lighter 720p copy.'} <button type="button" class="demo-qb" data-vq>${q === 'hd' ? 'Switch to 720p' : 'Switch to full HD'}</button>`; };
      if (q === 'sd') { v.src = v.dataset.sd; label(); }
      line.addEventListener('click', (e) => {
        if (!e.target.closest('[data-vq]')) return;
        q = q === 'hd' ? 'sd' : 'hd';
        const t = v.currentTime, playing = !v.paused;
        v.src = v.dataset[q];
        if (t > 0) v.addEventListener('loadedmetadata', () => { v.currentTime = t; if (playing) v.play().catch(() => {}); }, { once: true });
        label();
      });
    })();

    // hand off to the app
    document.addEventListener('click', (e) => {
      const go = e.target.closest('[data-go]');
      if (go) {
        if (!pick.goals.length) { $('#start').scrollIntoView({ behavior: reduce() ? 'auto' : 'smooth' }); return; }
        O.save(pick, { src, ref });
        location.href = './#setup';
        return;
      }
      const sh = e.target.closest('[data-share]');
      if (sh) { share(sh); return; }
      const r = e.target.closest('[data-rail]');
      if (r) { const box = $('[data-railbox]'); box.scrollBy({ left: (+r.dataset.rail) * box.clientWidth * 0.8, behavior: reduce() ? 'auto' : 'smooth' }); }
    });

    async function share(btn) {
      const status = btn.closest('.plan') ? $('[data-plan-status]') : $('[data-share-status]');
      if (!pick.goals.length) {
        status.textContent = 'Pick at least one goal first, then share it.';
        $('#start').scrollIntoView({ behavior: reduce() ? 'auto' : 'smooth' });
        return;
      }
      const url = O.link(pick, location.origin + location.pathname, 'friend');
      const names = pick.goals.map((id) => O.GOALS.find((g) => g.id === id).label.toLowerCase()).join(', ');
      const data = { title: 'My first week with Myo', text: `I’m starting a week with Myo (${names}). Want to do it with me?`, url };
      if (navigator.share) {
        try { await navigator.share(data); status.textContent = 'Shared.'; return; } catch (err) { if (err && err.name === 'AbortError') return; }
      }
      try { await navigator.clipboard.writeText(url); status.textContent = 'Link copied. Send it to a friend.'; return; } catch { /* no clipboard */ }
      status.innerHTML = `Copy this link: <input class="copybox" readonly value="${esc(url)}" aria-label="Link to your plan">`;
      const box = status.querySelector('input'); if (box) { box.focus(); box.select(); }
    }

    // pilot and ambassador emails: a short template for the sender to fill in, in their own mail app
    const KIND = { coach: 'coach or trainer', gym: 'gym or studio', clinic: 'clinic or physical therapy practice', ambassador: 'ambassador' };
    document.querySelectorAll('[data-mail]').forEach((a) => {
      const k = a.dataset.mail, amb = k === 'ambassador';
      const subject = amb ? 'Myo ambassador' : `Myo pilot: ${KIND[k] || k}`;
      const body = amb
        ? 'Hi Merakinetics,\n\nI would like to be a Myo ambassador.\n\nName:\nWhere people find me (links):\nWho my community is:\nWhy Myo:\n\nThanks,'
        : `Hi Merakinetics,\n\nI'd like to talk about a Myo pilot for a ${KIND[k] || k}.\n\nOrganisation:\nCity:\nHow many people it would serve:\nWhat we'd like Myo to do:\n\nThanks,`;
      a.href = `mailto:${CONTACT}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    });
  }

  // the hero: body labels on the inner ring, life labels on the outer ring
  function orbit($) {
    const fill = (sel, items, rad) => {
      const el = $(sel); if (!el) return;
      el.innerHTML = items.map((t, i) => `<span class="slot" style="--a:${Math.round((360 / items.length) * i + (rad > 40 ? 22 : 0))}deg;--rad:${rad}cqw"><span>${esc(t)}</span></span>`).join('');
    };
    fill('[data-ring="in"]', INNER, 30);
    fill('[data-ring="out"]', OUTER, 46);
  }
  // the hero's sample day, cycling through four example plans
  function day($) {
    const ol = $('[data-today]'), g = $('[data-today-goal]');
    if (!ol) return;
    let i = 0;
    const show = () => { const [goal, items] = SAMPLES[i % SAMPLES.length]; ol.innerHTML = items.map((t) => `<li><i></i><span>${esc(t)}</span></li>`).join(''); g.textContent = goal; };
    show();
    if (reduce()) return;
    setInterval(() => {
      if (document.hidden) return;
      ol.classList.add('fade');
      setTimeout(() => { i++; show(); ol.classList.remove('fade'); }, 360);
    }, 3600);
  }
  // coverage ring: 12 body systems inside, 16 parts of life outside; the plan's areas are lit
  function ring(body, life, size) {
    const O = window.MyoOnboard, c = 60;
    const arc = (r, a0, a1) => {
      const p = (a) => [c + r * Math.cos((a - 90) * Math.PI / 180), c + r * Math.sin((a - 90) * Math.PI / 180)];
      const [x0, y0] = p(a0), [x1, y1] = p(a1);
      return `M${x0.toFixed(2)} ${y0.toFixed(2)}A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`;
    };
    const seg = (L, on, r, col) => L.map(([id], i) => {
      const step = 360 / L.length, a0 = i * step + 1.6, a1 = (i + 1) * step - 1.6;
      return `<path d="${arc(r, a0, a1)}" stroke="${on.includes(id) ? col : 'var(--line)'}" stroke-width="10" fill="none" stroke-linecap="butt"></path>`;
    }).join('');
    return `<svg viewBox="0 0 120 120" width="${size}" height="${size}" role="img" aria-label="Areas this plan covers: ${body.length} of 12 body systems and ${life.length} of 16 parts of life">${seg(O.BODY, body, 34, 'var(--accent)')}${seg(O.LIFE, life, 50, 'var(--life)')}<text x="60" y="58" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="15" font-weight="700" fill="currentColor">${body.length + life.length}</text><text x="60" y="72" text-anchor="middle" font-size="8" fill="currentColor" opacity=".7">of 28</text></svg>`;
  }
  // approved words from beta members (js/quotes.js): only from three up, always with any tie to the company in plain sight
  const Q = (Array.isArray(window.MYO_QUOTES) ? window.MYO_QUOTES : []).filter((x) => x && typeof x.t === 'string' && x.t.trim()).slice(0, 6), said = document.getElementById('said');
  if (said && Q.length >= 3) { said.querySelector('[data-quotes]').innerHTML = Q.map((x) => `<figure><blockquote>“${esc(x.t)}”</blockquote><figcaption>${esc(x.by || 'Myo beta member')}${x.tie ? `<small>${esc(x.tie)}</small>` : ''}</figcaption></figure>`).join(''); said.hidden = false; }
})();
