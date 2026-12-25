/* ═══ MYO — METABOLIC PATHWAYS: how life moves energy and matter, in people, plants and microbes ═══
   Pathways    · every taught pathway (js/pathdata.js): where it runs, why it matters, each step with its enzyme and EC number,
                 control points, what switches it on and off, what goes wrong, the member's own related labs, and a quiz
   Connections · the crossroad molecules, and which pathways run when (fed, fasting, sprinting, recovering)
   Every map   · every KEGG metabolic map, each either taught here or explained in one line, with a link to KEGG
   Sources     · the references; enzyme numbers are checked with tools/check-pathways.mjs
   Missed questions join Learn biology's spaced review (s.learn.cards, ids "pw:<pathway>:<n>"). Best scores: s.learn.paths.
   Education only: nothing here diagnoses or treats. */
(function () {
  'use strict';
  const { esc, icon, pill, dayKey, addDays } = OS;
  const { GROUPS, PATHWAYS, MORE, HUBS, STATES, SOURCES, MODELS, MODEL_URL } = OS.pathdata;
  const byId = Object.fromEntries(PATHWAYS.map((p) => [p.id, p])), PASS = 0.66;
  const TABS = [['all', 'Pathways'], ['links', 'How they connect'], ['maps', 'Every map'], ['src', 'Sources']];
  const LIFE = { h: 'People', p: 'Plants', m: 'Microbes' };
  const W = { tab: 'all', group: 'all', open: null, res: null, q: '' };
  const kegg = (n) => `https://www.kegg.jp/pathway/map${n}`;
  const ext = (href, label) => `<a href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(label)}<span class="sr"> (opens a new tab)</span></a>`;
  const model = (p, x) => (p.life.includes('h') && MODELS[x.ec] && !x.enzyme.includes('(cytosol)') ? ` · ${ext(MODEL_URL + MODELS[x.ec], 'See it in 3D (German)')}` : '');
  const best = (s, id) => { const x = s.learn && s.learn.paths && s.learn.paths[id]; return x ? x.best : null; };
  const done = (s) => PATHWAYS.filter((p) => best(s, p.id) >= PASS).length;
  const short = (e) => e.replace(/\s*\([^()]*\)\s*$/, '');

  /* ── quizzes: the written question, then two made from the steps, always in the same order for a pathway ── */
  const hash = (t) => { let h = 7; for (const c of t) h = (h * 31 + c.codePointAt(0)) >>> 0; return h; };
  function options(right, pool, seed) {
    const wrong = []; for (let i = 0; wrong.length < 3 && i < pool.length; i++) { const o = pool[(seed + i * 37) % pool.length]; if (o !== right && !wrong.includes(o)) wrong.push(o); }
    const at = seed % (wrong.length + 1), out = wrong.slice(); out.splice(at, 0, right); return [out, at];
  }
  function quiz(p) {
    const out = p.quiz.map(([q, o, a, why], i) => { const seed = hash(p.id + i), n = o.length, rot = seed % n, r = o.slice(rot).concat(o.slice(0, rot)); return [q, r, r.indexOf(o[a]), why]; });
    const mine = new Set(p.steps.map((x) => x.ec)), names = new Set(p.steps.map((x) => short(x.enzyme))), K = p.steps.find((x) => x.key && x.ec);
    const others = PATHWAYS.filter((x) => x.id !== p.id && x.group === p.group).concat(PATHWAYS.filter((x) => x.group !== p.group)).flatMap((x) => x.steps).filter((x) => x.ec && !mine.has(x.ec) && !names.has(short(x.enzyme)));
    if (K) { const [o, a] = options(short(K.enzyme), others.filter((x) => x.key).map((x) => short(x.enzyme)), hash(p.id + 'key')); out.push([`Which enzyme is a main control point of this pathway?`, o, a, `${short(K.enzyme)} controls the step from ${K.from} to ${K.to}.`]); }
    const S = p.steps.filter((x) => x.ec && x !== K), x = S[hash(p.id) % (S.length || 1)];
    if (x) { const say = (y) => `${y.from} → ${y.to}`, [o, a] = options(say(x), others.map(say), hash(p.id + 'step')); out.push([`Which step does ${short(x.enzyme)} carry out here?`, o, a, `${short(x.enzyme)}: ${say(x)}.`]); }
    return out;
  }
  // used by Learn biology's review tab
  function question(id) { const [, p, i] = id.split(':'); return byId[p] ? quiz(byId[p])[+i] || null : null; }

  /* ── the list ── */
  const text = (p) => [p.name, p.where, p.why, p.wrong, p.steps.map((x) => `${x.from} ${x.to} ${x.enzyme} ${x.ec}`).join(' ')].join(' ').toLowerCase();
  const card = (s, p) => { const b = best(s, p.id); return `<button class="le-unit pw-card" data-act="pw-open" data-p="${p.id}" data-find="${esc(text(p))}"><b>${esc(p.name)}</b><span class="muted small">${esc(p.where)}</span><span class="small pw-life">${[...p.life].map((l) => LIFE[l]).join(' · ')}</span>${b == null ? pill('muted', 'New') : b >= PASS ? pill('good', `Done · ${Math.round(b * 100)}%`) : pill('warn', `Best ${Math.round(b * 100)}%`)}</button>`; };
  function listTab(s) {
    const n = done(s), due = OS.learn ? OS.learn.dueCards(s).length : 0;
    const chips = [['all', 'All']].concat(GROUPS).map(([k, l]) => `<button aria-pressed="${W.group === k}" data-act="pw-grp" data-g="${k}">${esc(l)}</button>`).join('');
    return `<section class="card le-sum"><div class="le-prog"><b class="num">${n}<small>/${PATHWAYS.length}</small></b><span>pathways learned</span></div>
        <div class="le-bar" role="progressbar" aria-valuemin="0" aria-valuemax="${PATHWAYS.length}" aria-valuenow="${n}" aria-label="Pathways learned"><i style="width:${Math.round((n / PATHWAYS.length) * 100)}%"></i></div>
        <p class="small">${due ? `${due} question${due === 1 ? '' : 's'} to review today in <a href="#learn">Learn biology</a>.` : 'New to this? Start with glycolysis, then follow “Leads to” at the end of each lesson.'}</p></section>
      <label class="field pw-find"><span>Find a pathway, molecule, enzyme or condition</span><input type="search" id="pw-q" value="${esc(W.q)}" placeholder="For example: lactate, gout, vitamin B6" autocomplete="off"></label>
      <div class="seg kt-tabs" role="group" aria-label="Kind of pathway">${chips}</div>
      ${GROUPS.filter(([k]) => W.group === 'all' || W.group === k).map(([k, l]) => `<section class="pw-group"><h2>${esc(l)}</h2><div class="le-grid">${PATHWAYS.filter((p) => p.group === k).map((p) => card(s, p)).join('')}</div></section>`).join('')}
      <p class="small" id="pw-none" role="status" hidden>Nothing matches. Try another word, or look in <button class="link" data-act="pw-tab" data-t="maps">Every map</button>.</p>`;
  }

  /* ── one pathway ── */
  function labs(s, p) {
    const xs = p.labs.map((id) => s.markers.find((m) => m.id === id)).filter((m) => m && OS.hasValue(m));
    if (!xs.length || !OS.views.biology) return '';
    return `<section class="card"><div class="card-h"><h2>Your related labs</h2></div><div class="chips">${xs.map((m) => { const e = OS.markerEval(m); return `<a class="chip" href="#biology">${esc(m.name)}: ${esc(m.value)} ${esc(m.unit)} ${pill(e.status, e.label)}</a>`; }).join('')}</div>
      <p class="fine">These results touch this pathway. One result can’t show how a pathway is working, and this isn’t a diagnosis.</p></section>`;
  }
  const jump = (ids) => ids.filter((i) => byId[i]).map((i) => `<button class="chip-btn" data-act="pw-open" data-p="${i}">${esc(byId[i].name)}</button>`).join('');
  function lesson(s, p) {
    const qs = quiz(p), R = W.res && W.res.id === p.id ? W.res : null;
    return `<button class="link small le-back" data-act="pw-back">← All pathways</button>
      <section class="card"><div class="card-h"><h2>${icon('pathway', 20)} ${esc(p.name)}</h2><span class="muted small">${[...p.life].map((l) => LIFE[l]).join(' · ')}</span></div>
        <p>${esc(p.why)}</p>
        <dl class="rch-dl"><dt>Where</dt><dd>${esc(p.where)}</dd><dt>Overall</dt><dd class="pw-net">${esc(p.net)}</dd></dl></section>
      <section class="card"><div class="card-h"><h2>Step by step</h2><span class="muted small">${p.steps.length} steps shown</span></div>
        <ol class="pw-steps">${p.steps.map((x) => `<li class="${x.key ? 'key' : ''}"><div class="pw-rx"><b>${esc(x.from)}</b><span class="pw-ar" aria-label="becomes">→</span><b>${esc(x.to)}</b>${x.key ? pill('info', 'Control point') : ''}</div>
          <p class="small">${esc(x.enzyme)}${x.ec ? ` · ${ext(`https://enzyme.expasy.org/EC/${x.ec}`, `EC ${x.ec}`)}` : ''}${model(p, x)}</p>${x.note ? `<p class="small muted">${esc(x.note)}</p>` : ''}</li>`).join('')}</ol>
        <p class="fine">Some lessons show the main steps rather than all of them. Full map at KEGG: ${p.kegg.map((k) => ext(kegg(k), `map${k}`)).join(', ')}.</p></section>
      <section class="card"><div class="card-h"><h2>Control and what goes wrong</h2></div>
        <dl class="rch-dl"><dt>Turned up by</dt><dd>${esc(p.on)}</dd><dt>Turned down by</dt><dd>${esc(p.off)}</dd><dt>Why it matters</dt><dd>${esc(p.wrong)}</dd></dl>
        <p class="small"><b>Leads to</b></p><div class="rch-links">${jump(p.next)}</div></section>
      ${labs(s, p)}
      <section class="card le-quiz" id="pw-quiz"><div class="card-h"><h2>Check yourself</h2><span class="muted small">${qs.length} questions${R ? ` · ${R.right} of ${qs.length} right` : ''}</span></div>
        <form data-submit="pw-quiz" data-p="${p.id}">${qs.map((q, i) => { const pick = R ? R.picks[i] : null; return `<fieldset class="le-q ${R ? (pick === q[2] ? 'ok' : 'no') : ''}"><legend>${i + 1}. ${esc(q[0])}</legend>${q[1].map((o, j) => `<label class="le-o ${R && j === q[2] ? 'right' : ''}"><input type="radio" name="q${i}" value="${j}" ${pick === j ? 'checked' : ''} ${R ? 'disabled' : ''} required> ${esc(o)}</label>`).join('')}${R ? `<p class="small le-why">${pick === q[2] ? '✓' : '✗'} ${esc(q[3])}</p>` : ''}</fieldset>`; }).join('')}
          <div class="row">${R ? `<button type="button" class="btn ghost" data-act="pw-retry">Try again</button>${next(p) ? `<button type="button" class="btn" data-act="pw-open" data-p="${next(p).id}">Next: ${esc(next(p).name)}</button>` : ''}` : '<button class="btn" type="submit">Check answers</button>'}</div></form>
        ${R && R.right < qs.length ? '<p class="fine">Missed questions come back tomorrow in Learn biology’s review.</p>' : ''}</section>`;
  }
  const next = (p) => PATHWAYS[PATHWAYS.indexOf(p) + 1] || null;

  /* ── connections, index, sources ── */
  const ids = (t) => t.split(' ').filter(Boolean);
  function linksTab() {
    return `<section class="card"><div class="card-h"><h2>What runs when</h2></div><p class="small">The body never runs everything at once. Hormones and energy use decide which pathways are busy.</p>
        <div class="pw-states">${STATES.map(([n, d, on, off]) => `<article><h3>${esc(n)}</h3><p class="small">${esc(d)}</p><p class="small muted">Busy</p><div class="rch-links">${jump(ids(on))}</div>${off ? `<p class="small muted">Quiet</p><div class="rch-links">${jump(ids(off))}</div>` : ''}</article>`).join('')}</div></section>
      <section class="card"><div class="card-h"><h2>The crossroads</h2></div><p class="small">A few molecules join most of metabolism together. Learn these ten and the map makes sense.</p>
        <div class="pw-states">${HUBS.map(([n, d, from, to]) => `<article><h3>${esc(n)}</h3><p class="small">${esc(d)}</p><p class="small muted">Comes from</p><div class="rch-links">${jump(ids(from))}</div><p class="small muted">Used by</p><div class="rch-links">${jump(ids(to))}</div></article>`).join('')}</div></section>`;
  }
  const taught = () => new Set(PATHWAYS.flatMap((p) => p.kegg));
  function mapsTab() {
    const T = [...taught()].sort();
    return `<section class="card"><div class="card-h"><h2>Every metabolic map</h2><span class="muted small">${T.length} taught here · ${MORE.length} in one line</span></div>
        <p class="small">KEGG, a reference used by biologists worldwide, sorts known metabolism into ${T.length + MORE.length} detailed maps. Each one is either part of a lesson above or explained here in one line. Living things still hold reactions nobody has mapped.</p></section>
      <section class="card"><div class="card-h"><h2>Taught step by step</h2></div><ul class="pw-maps">${T.map((k) => `<li><span class="num small">${ext(kegg(k), k)}</span><div class="rch-links">${jump(PATHWAYS.filter((p) => p.kegg.includes(k)).map((p) => p.id))}</div></li>`).join('')}</ul></section>
      <section class="card"><div class="card-h"><h2>In one line</h2></div><ul class="pw-maps">${MORE.map(([k, n, d, near]) => `<li><span class="num small">${ext(kegg(k), k)}</span><div><b>${esc(n)}</b><p class="small">${esc(d)}</p>${near ? `<p class="small muted">Closest lesson: <button class="link" data-act="pw-open" data-p="${near}">${esc(byId[near].name)}</button></p>` : ''}</div></li>`).join('')}</ul></section>`;
  }
  function srcTab() {
    return `<section class="card"><div class="card-h"><h2>Where this comes from</h2></div><ul class="pw-maps one">${SOURCES.map(([n, u, d]) => `<li><div><b>${ext(u, n)}</b><p class="small">${esc(d)}</p></div></li>`).join('')}</ul>
      <p class="small">Every enzyme number was checked against ExPASy ENZYME, and the list of maps against KEGG, on 25 December 2026. The explanations are Myo’s own words, written from standard biochemistry. They have not been reviewed by a biochemist or clinician yet.</p>
      <p class="fine">Myo isn’t affiliated with these sites and sends them nothing. This page is education. It doesn’t diagnose or treat, and medicines are named only to show which step they act on: questions about yours belong with your clinician or pharmacist.</p></section>`;
  }

  OS.register('pathways', {
    title: 'Metabolic pathways', icon: 'pathway',
    render(s) {
      const p = W.tab === 'all' && W.open && byId[W.open];
      const body = p ? lesson(s, p) : W.tab === 'links' ? linksTab() : W.tab === 'maps' ? mapsTab() : W.tab === 'src' ? srcTab() : listTab(s);
      return `${OS.ui.head('Body · Biochemistry', 'Metabolic pathways', `${PATHWAYS.length} lessons on how people, plants and microbes turn food, light and air into energy and living matter.`, OS.views.biochem ? `<a class="btn ghost" href="#biochem">${icon('biology', 16)} Your labs on pathways</a>` : '')}
        <div class="le bc fl pw"><div class="seg kt-tabs" role="tablist" aria-label="Metabolic pathways">${TABS.map(([k, l]) => `<button role="tab" aria-selected="${W.tab === k}" data-act="pw-tab" data-t="${k}">${esc(l)}</button>`).join('')}</div>${body}</div>`;
    },
    mount(root) {
      const q = root.querySelector('#pw-q'); if (!q) return;
      const run = () => {
        W.q = q.value; const words = q.value.toLowerCase().split(/\s+/).filter(Boolean); let n = 0;
        root.querySelectorAll('.pw-group').forEach((g) => { let k = 0; g.querySelectorAll('.pw-card').forEach((c) => { const on = words.every((w) => c.dataset.find.includes(w)); c.hidden = !on; if (on) k++; }); g.hidden = !k; n += k; });
        root.querySelector('#pw-none').hidden = n > 0;
      };
      q.addEventListener('input', run); if (W.q) run();
    }
  });
  const top = () => { const m = document.getElementById('main'); if (m) m.scrollTop = 0; window.scrollTo(0, 0); };
  OS.act('pw-tab', (el) => { W.tab = el.dataset.t; W.open = null; W.res = null; OS.render(); });
  OS.act('pw-grp', (el) => { W.group = el.dataset.g; OS.render(); });
  OS.act('pw-open', (el) => { if (!byId[el.dataset.p]) return; W.tab = 'all'; W.open = el.dataset.p; W.res = null; OS.render(); top(); });
  OS.act('pw-back', () => { W.open = null; W.res = null; OS.render(); top(); });
  OS.act('pw-retry', () => { W.res = null; OS.render(); });
  OS.act('pw-quiz', (f) => {
    const p = byId[f.dataset.p]; if (!p) return;
    const qs = quiz(p), picks = qs.map((_, i) => { const el = f.querySelector(`input[name="q${i}"]:checked`); return el ? +el.value : -1; });
    if (picks.some((x) => x < 0)) { OS.toast('Answer every question first'); return; }
    const right = picks.filter((x, i) => x === qs[i][2]).length, score = right / qs.length;
    W.res = { id: p.id, picks, right };
    OS.update((s) => {
      const L = s.learn = s.learn || {}; L.units = L.units || {}; L.cards = L.cards || {}; L.paths = L.paths || {};
      const was = L.paths[p.id]; L.paths[p.id] = { best: Math.max(score, was ? was.best : 0), at: dayKey(new Date()), n: (was ? was.n : 0) + 1 };
      qs.forEach((q, i) => { if (picks[i] !== q[2]) L.cards[`pw:${p.id}:${i}`] = { box: 1, due: dayKey(addDays(new Date(), 1)) }; });
    }, { keepSample: true });
  });

  OS.pathways = {
    PATHWAYS, byId, quiz, question,
    open(id) { W.tab = 'all'; W.open = byId[id] ? id : null; W.res = null; OS.go('pathways'); },
    status(s) { const n = done(s); return n ? [`${n} of ${PATHWAYS.length} pathways learned`, 'good'] : [`${PATHWAYS.length} lessons`, 'muted']; }
  };
})();
