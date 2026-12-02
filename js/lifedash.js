/* ═══ MYO — LIFE DASHBOARD: the whole life in 3D, wrapped around the body, with the log book circling it ═══
   Lives on the Body page (route "body", view "Life dashboard"), on top of the same BodyParts3D model (js/anatomy3d.js).
   Life spiral · every stage from the Body atlas (js/atlas.js), fertilisation at the feet to end of life above the head.
                 The part already lived is solid, the part ahead is dashed, and a marker shows where the member is now.
   Log ring    · a ring around the body at the chosen stage. Each spike is a slice of time, stacked by category, built
                 from every log book entry (js/logbook.js). Current stage: the last 12 months. Past stages: the whole stage.
   Side panel  · the stage, what changes in the body, typical capacity at that age, the member's log for it, Myo pages.
   Ages of log entries are worked out from the profile age, so they are approximate. Education, not medical advice. */
(function () {
  'use strict';
  const { esc, icon, pill, clamp } = OS;
  const LD = { stage: null, bin: null };
  const YR = 365.25 * 864e5, END_AGE = 105, NB = 48;
  // categories on a dark 3D stage: fixed bright colours, the same in every colour scheme
  const CAT = { body: ['Body signals', '#ff7a8a'], symptom: ['Symptoms', '#ffb547'], labs: ['Labs', '#5fb4ff'], training: ['Training', '#7cf0a8'], food: ['Food', '#d4f56e'], sleep: ['Sleep', '#a98bff'], mind: ['Mind', '#ff8fd8'], scan: ['Scans', '#6fe3e3'], note: ['Notes and system', '#cfd8e8'] };
  const CAT_KEYS = Object.keys(CAT);
  // the spiral: 2.5 turns from the feet to above the head
  const R = 0.56, Y0 = -0.05, Y1 = 1.95, TURNS = 2.5, RING = 0.8;

  /* ── life model ── */
  const STG = () => (OS.atlas ? OS.atlas.STAGES : []);
  function spans() {
    const S = STG();
    return S.map((x, i) => ({ i, a: x[0], b: i < S.length - 1 ? S[i + 1][0] : END_AGE, n: x[1], t: x[2], go: x[3] || [], w: x[0] < 0 ? 0.45 : 1 }));
  }
  function life(s) {
    const set = !(s.profile && s.profile.unset) && +(s.profile && s.profile.age) > 0;
    const age = clamp(+(s.profile && s.profile.age) || 35, 0, END_AGE - 1);
    const sp = spans(), tot = sp.reduce((a, x) => a + x.w, 0);
    let c = 0; sp.forEach((x) => { x.c = c; c += x.w; });
    const here = sp.reduce((h, x) => (x.a <= age ? x.i : h), 0);
    const u = (g) => { g = clamp(g, sp[0].a, END_AGE); const x = sp.find((q) => g >= q.a && g < q.b) || sp[sp.length - 1]; return (x.c + x.w * clamp((g - x.a) / (x.b - x.a), 0, 1)) / tot; };
    const now = Date.now();
    const entries = OS.logbook ? OS.logbook.entries(s).map((e) => ({ ...e, age: age - (now - new Date(e.day + 'T12:00:00').getTime()) / YR })) : [];
    return { age, set, sp, here, u, entries, now };
  }
  // the slice of life the ring shows for a stage: [lo, hi] in years of age, or null for a stage still ahead
  function windowOf(L, i) {
    const x = L.sp[i];
    if (x.a > L.age) return null;
    if (i === L.here) return { lo: Math.max(x.a, L.age - 1), hi: L.age, label: x.a > L.age - 1 ? 'since this stage began' : 'the last 12 months' };
    return { lo: x.a, hi: x.b, label: 'the whole stage' };
  }
  function bins(L, i) {
    const W = windowOf(L, i); if (!W) return { W, B: [], n: 0, list: [] };
    const list = L.entries.filter((e) => e.age >= W.lo - 1e-6 && e.age <= W.hi + 1e-6);
    const B = Array.from({ length: NB }, (_, k) => ({ k, lo: W.lo + ((W.hi - W.lo) * k) / NB, hi: W.lo + ((W.hi - W.lo) * (k + 1)) / NB, n: 0, by: {}, list: [] }));
    list.forEach((e) => { const k = clamp(Math.floor(((e.age - W.lo) / (W.hi - W.lo || 1)) * NB), 0, NB - 1), b = B[k]; b.n++; b.by[e.cat] = (b.by[e.cat] || 0) + 1; b.list.push(e); });
    return { W, B, n: list.length, list };
  }
  const ageLabel = (a) => (a < 0 ? 'before birth' : a === 0 ? 'birth' : `${a}`);
  const spanLabel = (x) => (x.a < 0 ? 'Before birth' : x.b >= END_AGE ? `${x.a}+` : x.a === 0 ? 'Birth to 1' : `${x.a} to ${x.b}`);
  const dateAt = (L, a) => new Date(L.now - (L.age - a) * YR);
  const fmtD = (d) => d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });

  /* ── side panel (HTML, updated in place so the 3D scene keeps running) ── */
  function side(s) {
    const L = life(s), i = LD.stage == null ? L.here : clamp(LD.stage, 0, L.sp.length - 1), x = L.sp[i], { W, B, n, list } = bins(L, i);
    const state = i === L.here ? pill('good', 'You are here') : x.a > L.age ? pill('muted', 'Ahead') : pill('muted', 'Lived');
    const at = i === L.here ? L.age : Math.max(0, Math.min(x.b, (x.a + x.b) / 2));
    const A = OS.atlas || {}, sys = (A.SYS || []).slice(0, 12);
    const changes = x.a < 0 ? [] : sys.map((y) => [y, x.a < 20 ? (A.KID || {})[y.k] : x.a >= 90 ? (A.END || {})[y.k] : y.ages]).filter(([, t]) => t);
    const meters = x.a < 0 ? '' : `<ul class="ld-meters">${(A.CURVES || []).map(([nm, fn, note]) => { const v = Math.round(clamp(fn(at), 0, 100)); return `<li title="${esc(note)}"><span>${esc(nm)}</span><i style="--v:${v}%"></i><b class="num">${v}%</b></li>`; }).join('')}</ul><p class="fine">Typical % of peak at age ${Math.round(at)} for someone who does not train. Training lifts these at every age.</p>`;
    const cnt = {}; list.forEach((e) => { cnt[e.cat] = (cnt[e.cat] || 0) + 1; });
    const max = Math.max(1, ...Object.values(cnt));
    const sel = LD.bin != null && B[LD.bin] && B[LD.bin].n ? B[LD.bin] : null, shown = (sel ? sel.list : list).slice(0, 6);
    const links = x.go.map((r) => (r === '@eol' ? '<a href="#atlas" data-act="ld-eol">End of life in the atlas</a>' : OS.views[r] ? `<a href="#${r}">${esc(OS.views[r].title)}</a>` : '')).filter(Boolean).join(' · ');
    const lived = L.sp.filter((q) => q.a <= L.age).length;
    return `<section class="card ld-tiles-card"><div class="lb-tiles ld-tiles">
        <div><span>Age</span><b class="num">${L.age}</b><em>${L.set ? 'from your profile' : '<a href="#profile">set it in Profile</a>'}</em></div>
        <div><span>Stage</span><b class="num">${lived} / ${L.sp.length}</b><em>${esc(L.sp[L.here].n)}</em></div>
        <div><span>Log entries</span><b class="num">${L.entries.length.toLocaleString()}</b><em>all time</em></div></div></section>
      <section class="card ld-stage-card"><div class="card-h"><div><span class="ld-eyebrow">${esc(spanLabel(x))}${x.a >= 0 && x.b < END_AGE ? ' years' : ''}</span><h2>${esc(x.n)}</h2></div>${state}</div>
        <p class="small">${esc(x.t)}</p>
        <div class="ld-step"><button class="btn ghost sm" data-act="ld-step" data-d="-1" ${i === 0 ? 'disabled' : ''} aria-label="Earlier stage"><span aria-hidden="true">←</span> Earlier</button><button class="btn ghost sm" data-act="ld-here" ${i === L.here ? 'disabled' : ''}>Now</button><button class="btn ghost sm" data-act="ld-step" data-d="1" ${i === L.sp.length - 1 ? 'disabled' : ''} aria-label="Later stage">Later <span aria-hidden="true">→</span></button></div>
        ${links ? `<p class="small at-go">In Myo: ${links}</p>` : ''}</section>
      <section class="card"><div class="card-h"><h2>Your log ${W ? `<span class="muted small">· ${esc(W.label)}</span>` : ''}</h2>${W ? `<span class="muted small">${n.toLocaleString()} entr${n === 1 ? 'y' : 'ies'}</span>` : ''}</div>
        ${!W ? `<p class="small">This stage is still ahead of you. What you log now builds the record you will bring to it.</p>`
          : !n ? `<p class="small">Nothing in your log book from this stage${x.a < 0 || L.age - x.b > 3 ? '. Records from before you joined Myo can be added as notes, files or past lab results.' : ' yet.'}</p>`
          : `<ul class="ld-cats">${CAT_KEYS.filter((k) => cnt[k]).map((k) => `<li><i class="ld-sw" style="--c:${CAT[k][1]}"></i><span>${esc(CAT[k][0])}</span><i class="ld-bar" style="--v:${Math.round((cnt[k] / max) * 100)}%"></i><b class="num">${cnt[k]}</b></li>`).join('')}</ul>
            ${sel ? `<p class="small ld-sel"><b>${esc(fmtD(dateAt(L, sel.lo)))} to ${esc(fmtD(dateAt(L, sel.hi)))}</b> · ${sel.n} entr${sel.n === 1 ? 'y' : 'ies'} <button class="link small" data-act="ld-bin" data-k="">Show all</button></p>` : '<p class="fine">Tap a spike on the ring to see that stretch of time.</p>'}
            <ul class="ld-list">${shown.map((e) => `<li><i class="ld-sw" style="--c:${(CAT[e.cat] || CAT.note)[1]}"></i><div><b>${esc(e.title)}</b><span class="small muted">${esc(fmtD(new Date(e.day + 'T12:00:00')))}${e.detail ? ' · ' + esc(e.detail) : ''}</span></div></li>`).join('')}</ul>`}
        <div class="ld-acts"><a class="btn sm" href="#logbook">${icon('logbook', 14)} Open log book</a></div></section>
      ${changes.length ? `<section class="card"><div class="card-h"><h2>What changes in the body</h2></div><ul class="at-links ld-changes">${changes.slice(0, 5).map(([y, t]) => `<li><b>${esc(y.n)}</b><span class="small">${esc(t)}</span></li>`).join('')}</ul><p class="small at-go"><a href="#atlas" data-act="ld-atlas">All twelve systems in the Body atlas</a></p></section>` : ''}
      ${meters ? `<section class="card"><div class="card-h"><h2>Typical capacity at this age</h2></div>${meters}</section>` : ''}
      <section class="card"><div class="card-h"><h2>Every stage</h2></div>
        <ol class="ld-stages">${L.sp.map((q) => `<li><button class="chip-btn ${q.i === i ? 'on' : ''} ${q.i === L.here ? 'here' : ''}" aria-pressed="${q.i === i}" data-act="ld-stage" data-i="${q.i}">${esc(q.n)}</button></li>`).join('')}</ol>
        <p class="fine">Education, not medical advice. Stages and capacity curves are typical values; people vary. Ages of log entries are worked out from your profile age, so they are approximate.</p></section>`;
  }

  /* ── the 3D layer ── */
  let V = null;
  function layer(box) {
    const st = { T: null, G: null, L: null, ringY: 0, ringGoal: 0, spikes: null, map: [], nodes: [], you: null, sel: null, pts: [] };
    box.insertAdjacentHTML('beforeend', `<div class="ld-labels" aria-hidden="false"></div>
      <div class="ld-hud"><b class="ld-hud-t"></b><span class="ld-hud-s"></span><ul class="ld-legend">${CAT_KEYS.map((k) => `<li><i style="--c:${CAT[k][1]}"></i>${esc(CAT[k][0])}</li>`).join('')}</ul></div>`);
    const labels = box.querySelector('.ld-labels'), hudT = box.querySelector('.ld-hud-t'), hudS = box.querySelector('.ld-hud-s');
    const P = (u, r = R) => { const a = u * TURNS * Math.PI * 2 - Math.PI / 2; return [Math.cos(a) * r, Y0 + u * (Y1 - Y0), Math.sin(a) * r]; };

    function build(T, scene) {
      st.T = T; const L = st.L = life(OS.state), G = st.G = new T.Group(); scene.add(G);
      const uNow = L.u(L.age), N = 720;
      // lived part: a glowing tube; ahead: a dashed line
      const curve = (u0, u1) => { const pts = []; for (let k = 0; k <= N; k++) { const u = u0 + ((u1 - u0) * k) / N; pts.push(new T.Vector3(...P(u))); } return pts; };
      const lived = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(curve(0, uNow)), 480, 0.0065, 6, false), new T.MeshBasicMaterial({ color: 0x9fd8ff, transparent: true, opacity: 0.95, blending: T.AdditiveBlending, depthWrite: false }));
      G.add(lived);
      const ahead = new T.Line(new T.BufferGeometry().setFromPoints(curve(uNow, 1)), new T.LineDashedMaterial({ color: 0x7f9cc8, dashSize: 0.025, gapSize: 0.018, transparent: true, opacity: 0.7 }));
      ahead.computeLineDistances(); G.add(ahead);
      // a stage node at the start of each stage
      const sg = new T.SphereGeometry(1, 16, 12);
      st.nodes = L.sp.map((x) => { const p = P(L.u(x.a)), m = new T.Mesh(sg, new T.MeshBasicMaterial({ color: x.a <= L.age ? 0xbfe6ff : 0x7f9cc8, transparent: true, opacity: 0.95 })); m.position.set(...p); m.scale.setScalar(0.016); G.add(m); return { m, p, x }; });
      // you are here
      st.you = new T.Mesh(sg, new T.MeshBasicMaterial({ color: 0xffffff })); st.you.position.set(...P(uNow)); st.you.scale.setScalar(0.028); G.add(st.you);
      st.halo = new T.Mesh(new T.RingGeometry(0.04, 0.048, 40), new T.MeshBasicMaterial({ color: 0x7cf0a8, transparent: true, opacity: 0.9, side: T.DoubleSide, depthWrite: false })); st.halo.position.copy(st.you.position); G.add(st.halo);
      // the log ring and its spikes
      st.ring = new T.Group(); G.add(st.ring);
      const base = new T.Mesh(new T.RingGeometry(RING - 0.003, RING + 0.003, 128), new T.MeshBasicMaterial({ color: 0x9fd8ff, transparent: true, opacity: 0.55, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending }));
      base.rotation.x = -Math.PI / 2; st.ring.add(base);
      const tick = new T.BoxGeometry(0.004, 0.02, 0.004), tm = new T.MeshBasicMaterial({ color: 0x9fd8ff, transparent: true, opacity: 0.6 });
      for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2 - Math.PI / 2, t = new T.Mesh(tick, tm); t.position.set(Math.cos(a) * RING, 0.01, Math.sin(a) * RING); st.ring.add(t); }
      // the start of the ring's time window
      st.start = new T.Mesh(new T.BoxGeometry(0.006, 0.09, 0.006), new T.MeshBasicMaterial({ color: 0xffffff })); st.start.position.set(0, 0.045, -RING); st.ring.add(st.start);
      labels.innerHTML = L.sp.map((x) => `<button type="button" class="ld-lab ${x.i === L.here ? 'here' : ''}" data-act="ld-stage" data-i="${x.i}" aria-label="${esc(x.n)}, ${esc(spanLabel(x))}"><i></i><span>${esc(x.n)}</span></button>`).join('');
      setStage(LD.stage == null ? L.here : LD.stage, true);
    }
    function spikes() {
      const T = st.T, L = st.L, i = LD.stage == null ? L.here : LD.stage, { B } = bins(L, i);
      if (st.spikes) { st.ring.remove(st.spikes); st.spikes.geometry.dispose(); st.spikes.material.dispose(); st.spikes.dispose(); st.spikes = null; }
      st.map = [];
      const max = Math.max(1, ...B.map((b) => b.n)), segs = [];
      B.forEach((b) => { let y = 0; const h = (b.n / max) * 0.3; CAT_KEYS.forEach((k) => { if (!b.by[k]) return; const hh = Math.max(0.006, h * (b.by[k] / b.n)); segs.push({ b: b.k, k, y, hh }); y += hh; }); });
      if (!segs.length) return;
      const mesh = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial({ color: 0xffffff }), segs.length), m = new T.Matrix4(), q = new T.Quaternion(), sc = new T.Vector3(), ps = new T.Vector3(), col = new T.Color();
      segs.forEach((g, n) => {
        const a = ((g.b + 0.5) / NB) * Math.PI * 2 - Math.PI / 2, on = LD.bin == null || LD.bin === g.b;
        q.setFromAxisAngle(new T.Vector3(0, 1, 0), -a); sc.set(0.022, g.hh, 0.022); ps.set(Math.cos(a) * RING, 0.004 + g.y + g.hh / 2, Math.sin(a) * RING);
        m.compose(ps, q, sc); mesh.setMatrixAt(n, m); col.set(CAT[g.k][1]); if (!on) col.multiplyScalar(0.35); mesh.setColorAt(n, col); st.map[n] = g.b;
      });
      mesh.instanceMatrix.needsUpdate = true; if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      st.spikes = mesh; st.ring.add(mesh);
    }
    function setStage(i, first) {
      const L = st.L; if (!L) return; i = clamp(i, 0, L.sp.length - 1);
      const x = L.sp[i], W = windowOf(L, i), at = i === L.here ? L.age : W ? (W.lo + W.hi) / 2 : (x.a + Math.min(x.b, END_AGE)) / 2;
      st.ringGoal = P(L.u(at))[1]; if (first) st.ringY = st.ringGoal;
      st.nodes.forEach((n) => { const on = n.x.i === i; n.m.scale.setScalar(on ? 0.026 : 0.016); n.m.material.color.set(on ? 0xffffff : n.x.a <= L.age ? 0xbfe6ff : 0x7f9cc8); });
      spikes();
      const { n } = bins(L, i);
      hudT.textContent = `${x.n} · ${spanLabel(x)}`;
      hudS.textContent = !W ? 'Ahead of you' : n ? `Your log, ${W.label}: ${n.toLocaleString()} entr${n === 1 ? 'y' : 'ies'}` : `Your log, ${W.label}: nothing recorded`;
      labels.querySelectorAll('.ld-lab').forEach((b) => b.classList.toggle('on', +b.dataset.i === i));
    }
    function frame(t, dt, cam, w, h, calm) {
      if (!st.G) return;
      st.ringY += (st.ringGoal - st.ringY) * (1 - Math.pow(0.004, dt)); st.ring.position.y = st.ringY;
      const p = calm ? 1 : 1 + 0.35 * Math.sin(t * 2.6); st.halo.scale.setScalar(p); st.halo.lookAt(cam.position);
      cam.updateMatrixWorld();
      const v = new st.T.Vector3(), ax = new st.T.Vector3();
      labels.querySelectorAll('.ld-lab').forEach((b) => {
        const n = st.nodes[+b.dataset.i]; if (!n) return;
        v.set(...n.p).project(cam);
        const x = (v.x * 0.5 + 0.5) * w, y = (-v.y * 0.5 + 0.5) * h;
        ax.set(0, n.p[1], 0); const behind = cam.position.distanceTo(new st.T.Vector3(...n.p)) > cam.position.distanceTo(ax) + 0.05;
        b.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`; b.classList.toggle('back', behind); b.hidden = v.z > 1;
      });
    }
    function pick(ray) {
      if (!st.spikes) return false;
      const hit = ray.intersectObject(st.spikes, false)[0]; if (!hit) return false;
      const b = st.map[hit.instanceId]; LD.bin = LD.bin === b ? null : b; spikes(); paint(); return true;
    }
    return { build, frame, pick, setStage, destroy() { st.G = null; } };
  }

  function paint() { const el = document.querySelector('.ld-side'); if (el) el.innerHTML = side(OS.state); }
  function go(i) { LD.stage = i; LD.bin = null; if (V) V.setStage(i); paint(); }

  OS.act('ld-stage', (el) => go(+el.dataset.i));
  OS.act('ld-step', (el) => { const L = life(OS.state), i = LD.stage == null ? L.here : LD.stage; go(clamp(i + +el.dataset.d, 0, L.sp.length - 1)); });
  OS.act('ld-here', () => go(life(OS.state).here));
  OS.act('ld-bin', (el) => { LD.bin = el.dataset.k === '' ? null : +el.dataset.k; if (V) V.setStage(LD.stage == null ? life(OS.state).here : LD.stage); paint(); });
  OS.act('ld-atlas', () => { if (OS.atlas) { OS.atlas.state.tab = 'you'; } OS.go('atlas'); });
  OS.act('ld-open', () => { LD.stage = null; LD.bin = null; if (OS.bodyView) OS.bodyView('life'); });
  OS.act('ld-eol', () => { if (OS.atlas) { OS.atlas.state.tab = 'eol'; } OS.go('atlas'); });

  OS.lifedash = {
    render(s) {
      return `<div class="body-grid ld">
        <section class="a3d-stage a3d-full ld-stage" aria-label="3D life dashboard: your body with every life stage spiralling around it, and your log book as a ring at the chosen stage. The same information is in the panel beside it."></section>
        <aside class="body-side ld-side" aria-live="polite">${side(s)}</aside></div>`;
    },
    mount(root) {
      const box = root.querySelector('.ld-stage'); if (!box || !OS.Anatomy) return;
      let lay = null;
      const v = OS.Anatomy.viewer(box, { mode: 'full', view: 'life', systems: OS.Anatomy.PRESETS.organs,
        onScene: (T, scene) => { if (lay) lay.build(T, scene); },
        onFrame: (...a) => { if (lay) lay.frame(...a); },
        onPick: (ray) => !!(lay && lay.pick(ray)),
        onDestroy: () => { if (lay) lay.destroy(); } });
      lay = layer(box); V = lay;
      return () => { v.destroy(); V = null; };
    },
    life, bins, state: LD
  };
})();
