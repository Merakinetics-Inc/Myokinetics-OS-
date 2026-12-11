/* ═══ MYO — LIFE OS: one operating system for the body and the rest of life, from the first cell to after death ═══
   The layer that ties every page together. Four views:
   · Your OS: the loop Myo runs every day (inputs → your record → learning → safety rules → plans and care → what you
     do, which becomes new input), with live status from each part, and the next best step
   · Cell to corpse: every stage of a human life from fertilisation to after death (the Atlas's stages), what the body
     does in each, what Myo manages at that stage, and where you are now
   · Every system: 13 body systems (the Atlas's 12 plus teeth and mouth) and 16 parts of life with your own status,
     and the 11 sectors the wellness industry is measured in (Global Wellness Institute) mapped honestly to Myo
   · How it learns: the three ways Myo learns, the blind spots ranked by how much they matter, and what
     "self-learning" does and doesn't mean here
   Reads what other modules already hold and stores nothing of its own (the open tab lives in memory). Myo AI gets
   counts and names only: stage, systems with data, the top blind spots, planning-ahead items ticked. */
(function () {
  'use strict';
  const { esc, icon, pill } = OS;
  const L = { tab: 'os' };
  const views = (rs) => rs.filter((r) => OS.views[r]);
  const link = (r) => (OS.views[r] ? `<a class="btn ghost sm" href="#${r}">${icon(OS.views[r].icon, 14)} ${esc(OS.views[r].title)}</a>` : '');
  const tryv = (f, d = null) => { try { const v = f(); return v == null ? d : v; } catch { return d; } };

  /* ── what Myo manages at each stage of life (stage names match the Atlas) ── */
  const MANAGES = {
    before: ['If you are pregnant: the weeks, appointments and warning signs. Your own genome was set at fertilisation, and the DNA plan reads it.', ['pregnancy', 'dna', 'atlas']],
    'Birth and the newborn weeks': ['For a new parent: your own recovery, sleep and mood, while the baby’s care stays with your midwife and doctor.', ['pregnancy', 'sleep', 'mind']],
    'Infancy and toddler years': ['For a parent or carer: Family and caregiving keeps the people you look after, appointments and your own strain in one place.', ['family', 'care']],
    Childhood: ['For a parent or carer: check-ups, vaccines and growth belong with the child’s clinician; Myo keeps your side of caring organised.', ['family', 'care']],
    Puberty: ['Cycle tracking can start here, and the body’s biggest gains in bone and muscle are built with food, sleep and play.', ['cycle', 'family']],
    Teens: ['Sleep timing, mood and substances matter most at this stage.', ['sleep', 'mind', 'substances']],
    'Young adult': ['Build the base: fitness, strength and bone, sexual health, teeth and gums, and your first screenings.', ['training', 'sexual', 'oral', 'care']],
    Midlife: ['The prevention years: blood pressure, blood sugar, cholesterol and cancer screening, with training to slow every decline.', ['heart', 'longevity', 'cancer', 'scorecard']],
    'Menopause (average)': ['Protect bone and heart: strength training, a bone scan when advised, and symptoms tracked to talk through with a clinician.', ['cycle', 'bodycomp', 'heart']],
    'Later life': ['Strength, balance, hearing and vision, falls prevention, and the vaccines your clinician advises.', ['function', 'longevity', 'senses', 'care']],
    'Old age': ['A medicines review, an up-to-date Medical ID, the people who help you, and staying active and connected.', ['meds', 'emergency', 'family', 'care']],
    'End of life': ['Planning ahead: say what matters to you, name a healthcare proxy, write an advance directive and decide about donation. The Atlas keeps this checklist on your device.', ['atlas', 'emergency']],
    after: ['What happens to the body after death, autopsy and donation are in Doctor mode. Your Myo data can be exported for your family or deleted from Profile.', ['doctor', 'profile']]
  };
  const AFTER = 'Cells die over hours, at different speeds in different tissues. The body cools, stiffens for a day or two and then relaxes. Donated organs and tissues can help others, and the skeleton is the longest-lasting part of the body.';
  const EOL_KEY = 'myo-eol-plan';
  const planDone = () => { const P = tryv(() => JSON.parse(localStorage.getItem(EOL_KEY)), {}) || {}, all = tryv(() => OS.atlas.PLAN, []) || []; return { done: all.filter(([k]) => P[k]).length, total: all.length }; };

  function stages() {
    const S = tryv(() => OS.atlas.STAGES, []) || [];
    const pre = S.filter((x) => x[0] < 0), post = S.filter((x) => x[0] >= 0);
    return { pre, post };
  }
  function hereIdx(s, post) {
    const age = +(s.profile && s.profile.age); if (!Number.isFinite(age) || age <= 0) return -1;
    // menopause is an event some bodies go through, not a stage everyone is in: the marker stays on Midlife until Later life
    let i = -1; post.forEach((x, k) => { if (x[0] <= age && !x[1].startsWith('Menopause')) i = k; });
    return i;
  }

  /* ── every system: body (Whole you's 12 plus teeth and mouth) and life (Whole you's 16) ── */
  // Myo's own weighting of how much each one matters for long-term health, used to rank blind spots (a judgement, not a score)
  const WEIGHT = { cardio: 10, endocrine: 8, nervous: 8, muscle: 8, resp: 6, skeletal: 6, digestive: 5, urinary: 5, immune: 5, senses: 5, oral: 5, skin: 4, repro: 4,
    sleep: 10, move: 10, food: 9, mind: 9, people: 8, subst: 8, prevent: 8, ahead: 6, safety: 6, purpose: 6, work: 6, money: 5, home: 5, sex: 5, family: 5, play: 5 };
  function systems(s, sc) {
    const W = tryv(() => OS.whole.summary(s, sc), { b: [], l: [] });
    const body = (W.b || []).map((x) => ({ k: x.k, n: x.n, g: 'body', st: x.st, have: x.have, total: x.rows.length, pages: x.pages, why: x.rows.map((r) => r[0]).slice(0, 3).join(', ') }));
    const t = tryv(() => OS.areas.trackCount('oral', s));
    if (t && OS.views.oral) body.push({ k: 'oral', n: 'Teeth and mouth', g: 'body', st: !t.have ? 'none' : t.have === t.total ? 'all' : 'some', have: t.have, total: t.total, pages: ['oral'], why: 'Dental check-ups, gums, daily routine' });
    const life = (W.l || []).map((x) => ({ k: x.k, n: x.n, g: 'life', st: x.st, pages: x.pages, why: x.act || '' }));
    const all = body.concat(life), on = all.filter((x) => x.st !== 'none');
    const blind = all.filter((x) => x.st === 'none').sort((a, b) => (WEIGHT[b.k] || 3) - (WEIGHT[a.k] || 3));
    return { body, life, all, on: on.length, bodyOn: body.filter((x) => x.st !== 'none').length, lifeOn: life.filter((x) => x.st !== 'none').length, blind };
  }

  /* ── the 11 sectors the wellness industry is measured in (Global Wellness Institute), mapped honestly to Myo ── */
  const SECTORS = [
    ['Personal care and beauty', 'in', 'Physique and skin measurements, sun safety and what actually works.', ['looks', 'env']],
    ['Healthy eating, nutrition and weight loss', 'in', 'Targets, meals and recipes, the Digestion lab, eating out, and support for a prescribed weight-loss medicine.', ['fuel', 'kitchen', 'food', 'digest', 'eatout', 'glp']],
    ['Physical activity', 'in', 'Training plans, an exercise directory with form checks, motion and symmetry tests, Myo machines, and which performance technologies are worth your time.', ['training', 'exercises', 'motion', 'symmetry', 'gym', 'techlab']],
    ['Mental wellness', 'in', 'Mind self-checks, mindset training, mind-body practice and brain chemistry.', ['mind', 'mindset', 'practice', 'neuro', 'journal']],
    ['Public health, prevention and personalised medicine', 'in', 'The Health record, screening for your age, the DNA plan, the biomarker scorecard and pace of aging.', ['record', 'care', 'cancer', 'dna', 'scorecard', 'longevity']],
    ['Workplace wellness', 'in', 'Work and money check-ins for you, and pilots for employers through Myo for organizations.', ['work', 'adopt']],
    ['Traditional and complementary medicine', 'part', 'Yoga, meditation, breathing and sound with the evidence graded. Other therapies appear only where research supports them.', ['practice', 'evidence']],
    ['Wellness real estate', 'part', 'Air quality, UV and heat where you live. Myo does not rate buildings.', ['env']],
    ['Spas', 'part', 'Sauna, cold, massage and other recovery tools with what the evidence says, and how to choose a recovery center; spas themselves are places, so they would come through partners.', ['recovery', 'techlab', 'partners']],
    ['Thermal and mineral springs', 'partner', 'Heat and cold exposure are covered in Recovery; springs are places, so they would come through partners.', ['recovery', 'partners']],
    ['Wellness tourism', 'partner', 'Sleep timing and recovery help when you travel. Retreats and travel would come through partners; none are listed yet.', ['sleep', 'partners']]
  ];
  const SEC_ST = { in: ['good', 'In Myo'], part: ['warn', 'Partly'], partner: ['muted', 'Through partners'] };

  /* ── status of each part of the loop ── */
  function loop(s, sc, Y) {
    const rec = tryv(() => OS.record.completeness(s).pct);
    const eng = tryv(() => OS.engine.status(s), ['Learns from research and you', 'muted']);
    const wat = tryv(() => OS.watch.line(), 'Reads new research for you');
    const R = tryv(() => OS.procedure.recovery(s));
    const due = tryv(() => OS.care.screeningsDue(s).length, 0), up = tryv(() => OS.care.upcoming(s, 30).length, 0);
    return [
      ['Inputs', 'Sensors, wearables, scans, lab results and what you log', `${Y.on} of ${Y.all.length} systems sending data`, Y.on >= 20 ? 'good' : 'muted', views(['wearables', 'livescan', 'logbook'])],
      ['Your record', 'Myo’s memory: history, results, vitals and files, kept for you', rec != null ? `${rec}% complete` : 'Start your record', rec >= 60 ? 'good' : 'muted', views(['record'])],
      ['Learning', 'The self-learning engine learns from you each day; live learning reads new research', `${eng[0]} · ${wat}`, eng[1] === 'good' ? 'good' : 'muted', views(['engine', 'watch', 'learning'])],
      ['Safety rules', 'Fixed checks that stop unsafe suggestions: red flags, surgery, pregnancy, medicines', R ? `Surgery ${R.phase === 'before' ? 'coming up' : 'recovery'}: training paused` : 'On', R ? 'warn' : 'good', views(['mode', 'emergency'])],
      ['Plans and care', 'Your day, goals, screening for your age and appointments', `${due} screening${due === 1 ? '' : 's'} for your age · ${up} appointment${up === 1 ? '' : 's'} in 30 days`, 'muted', views(['today', 'optimize', 'care'])],
      ['What you do', 'Every session, meal, night and check-in becomes the next input', 'Back to the start of the loop', 'muted', views(['today', 'insights'])]
    ];
  }

  /* ── tabs ── */
  function osTab(s, sc, Y) {
    const P = loop(s, sc, Y), next = Y.blind.slice(0, 3);
    return `<section class="card"><div class="card-h"><h2>The loop Myo runs for you</h2></div>
        <ol class="lo-loop">${P.map(([n, d, st, tone, rs], i) => `<li><span class="lo-n num">${i + 1}</span><div><b>${esc(n)}</b><span class="small muted block">${esc(d)}</span><span class="block">${pill(tone, st)}</span><div class="ar-links">${rs.map(link).join('')}</div></div></li>`).join('')}</ol>
        <p class="fine">Each part runs on its own page; this view shows how they connect. Learning and plans stay inside the safety rules: nothing Myo learns can switch them off.</p></section>
      <section class="card"><div class="card-h"><h2>Next best step</h2><button class="btn ghost sm" data-act="lo-tab" data-t="learn">All blind spots</button></div>
        ${next.length ? `<ul class="wh-next">${next.map((x) => `<li><div><b>${esc(x.n)}</b><span class="small muted block">No data yet${x.why ? `: ${esc(x.why)}` : ''}</span></div>${x.pages[0] && OS.views[x.pages[0]] ? `<a class="btn sm" href="#${x.pages[0]}">Start</a>` : ''}</li>`).join('')}</ul>` : '<p class="small">Every body system and part of life has some of your data. Keep it current: the loop learns from what is recent.</p>'}</section>`;
  }

  function spanTab(s) {
    const { pre, post } = stages(), here = hereIdx(s, post), age = +(s.profile && s.profile.age), pd = planDone();
    const row = (label, name, text, m, isHere, extra) => `<li class="lo-stage${isHere ? ' lo-here' : ''}"${isHere ? ' aria-current="step"' : ''}><span class="lo-age num">${esc(label)}</span><div class="lo-body">
        <div class="card-h"><h3>${esc(name)}</h3>${isHere ? pill('good', 'You are here') : ''}</div>
        <p class="small">${esc(text)}</p>${extra || ''}
        ${m ? `<p class="small"><b>What Myo manages:</b> ${esc(m[0])}</p><div class="ar-links">${views(m[1]).map(link).join('')}</div>` : ''}</div></li>`;
    const preList = `<ul class="lo-pre">${pre.map(([, n, t]) => `<li><b>${esc(n)}:</b> ${esc(t)}</li>`).join('')}</ul>`;
    const ageLabel = (a) => (a === 0 ? 'Birth' : `${a}+`);
    return `<section class="card"><div class="card-h"><h2>From the first cell to after death</h2>${Number.isFinite(age) && age > 0 ? `<span class="small muted">You are ${age}</span>` : `<a class="small" href="#profile">Add your age to see where you are</a>`}</div>
        <p class="small muted">What the body does at each stage of life, and what Myo looks after at that stage. Stage ages are typical, not rules.</p>
        <ol class="lo-span">
          ${row('Before birth', 'Fertilisation to birth', 'One cell becomes a whole body in about 38 weeks.', MANAGES.before, false, preList)}
          ${post.map(([a, n, t], i) => row(ageLabel(a), n, t, MANAGES[n], i === here, n === 'End of life' && pd.total ? `<p class="small">${pill(pd.done === pd.total ? 'good' : 'muted', `Planning ahead: ${pd.done} of ${pd.total} done`)}</p>` : '')).join('')}
          ${row('After', 'After death', AFTER, MANAGES.after, false)}
        </ol></section>`;
  }

  const ST = { all: ['good', 'Tracked'], some: ['muted', 'Partly tracked'], none: ['muted', 'Not started'] };
  function sysTab(s, sc, Y) {
    const card = (x) => `<li><div><b>${esc(x.n)}</b>${x.why ? `<span class="small muted block">${esc(x.why)}</span>` : ''}</div>${pill(ST[x.st][0], x.st === 'some' && x.total ? `${ST.some[1]} · ${x.have}/${x.total}` : ST[x.st][1])}${x.pages[0] && OS.views[x.pages[0]] ? `<a class="small" href="#${x.pages[0]}">Open</a>` : '<span></span>'}</li>`;
    const sec = SECTORS.map(([n, st, d, rs]) => `<li><div><b>${esc(n)}</b><span class="small muted block">${esc(d)}</span><div class="ar-links">${views(rs).map(link).join('')}</div></div>${pill(SEC_ST[st][0], SEC_ST[st][1])}</li>`).join('');
    const inN = SECTORS.filter((x) => x[1] === 'in').length, partN = SECTORS.filter((x) => x[1] === 'part').length;
    return `<div class="grid g-2">
        <section class="card"><div class="card-h"><h2>Body systems</h2><span class="small muted">${Y.bodyOn} of ${Y.body.length} with your data</span></div><ul class="lo-sys">${Y.body.map(card).join('')}</ul></section>
        <section class="card"><div class="card-h"><h2>Parts of life</h2><span class="small muted">${Y.lifeOn} of ${Y.life.length} with your data</span></div><ul class="lo-sys">${Y.life.map(card).join('')}</ul></section></div>
      <section class="card"><div class="card-h"><h2>The wellness industry, sector by sector</h2><span class="small muted">${inN} in Myo · ${partN} partly · ${SECTORS.length - inN - partN} through partners</span></div>
        <p class="small muted">The 11 sectors the Global Wellness Institute uses to measure the wellness economy, and where each one lives in Myo. Places such as spas and springs are not something an app can be; Myo would reach them through partners.</p>
        <ul class="lo-sec">${sec}</ul></section>`;
  }

  function learnTab(s, sc, Y) {
    const eng = tryv(() => OS.engine.status(s), ['Learns from research and you', 'muted']), wat = tryv(() => OS.watch.line(), '');
    const ways = [
      ['From you, every day', 'The self-learning engine forecasts tomorrow’s signals, scores itself against a simple guess, and shifts weight to whatever predicted you best.', eng[0], 'engine'],
      ['From the world, as it changes', 'Live learning reads new studies, retractions, trials and safety recalls, and matches them to you on this device.', wat, 'watch'],
      ['From what you try', 'Experiments and the “Does it work?” check compare your own before and after, so a habit earns its place with your data.', 'Run an experiment from Insights', 'insights']
    ];
    return `<div class="grid g-3">${ways.map(([n, d, st, r]) => `<section class="card"><div class="card-h"><h2>${esc(n)}</h2></div><p class="small">${esc(d)}</p><p class="small"><b>${esc(st)}</b></p>${link(r)}</section>`).join('')}</div>
      <section class="card"><div class="card-h"><h2>Blind spots, most important first</h2><span class="small muted">${Y.blind.length} with no data</span></div>
        <p class="small muted">Myo can only learn about the parts of you it can see. These have no data yet, ranked by Myo’s own judgement of how much each matters for long-term health.</p>
        ${Y.blind.length ? `<ol class="lo-blind">${Y.blind.slice(0, 8).map((x) => `<li><div><b>${esc(x.n)}</b>${x.why ? `<span class="small muted block">${esc(x.why)}</span>` : ''}</div>${x.pages[0] && OS.views[x.pages[0]] ? `<a class="btn sm" href="#${x.pages[0]}">Add data</a>` : ''}</li>`).join('')}</ol>` : '<p class="small">No blind spots: every system has some of your data.</p>'}</section>
      <section class="card"><div class="card-h"><h2>What “self-learning” means in Myo</h2></div>
        <ul class="ar-do">
          <li>${icon('check', 16)}<span>It learns from your own data on this device and from published research. It does not learn from other members: shared learning is in design and switched off.</span></li>
          <li>${icon('check', 16)}<span>It shows how well it predicts you, measured against a simple population guess, on the Self-learning engine page, instead of claiming to be the best.</span></li>
          <li>${icon('check', 16)}<span>It cannot change its own safety rules. Red flags, surgery and pregnancy pauses and medicine limits are fixed and reviewed by people.</span></li>
          <li>${icon('check', 16)}<span>It does not diagnose. Estimates are labelled as estimates, and anything that needs a clinician says so.</span></li>
        </ul></section>`;
  }

  /* ── public API ── */
  function summary(s, sc) {
    const Y = systems(s, sc), { post } = stages(), i = hereIdx(s, post), pd = planDone();
    return { stage: i >= 0 ? post[i][1] : null, bodyWithData: Y.bodyOn, bodyTotal: Y.body.length, lifeWithData: Y.lifeOn, lifeTotal: Y.life.length, blindSpots: Y.blind.slice(0, 3).map((x) => x.n), planningAhead: pd.total ? `${pd.done} of ${pd.total}` : null };
  }
  function status(s, sc) { const Y = systems(s, sc); return [`${Y.on} of ${Y.all.length} systems with your data`, Y.on >= 20 ? 'good' : 'muted']; }

  OS.register('lifeos', {
    title: 'Life OS', icon: 'lifeos',
    render(s, sc) {
      const Y = systems(s, sc), { post } = stages(), i = hereIdx(s, post);
      const tabs = [['os', 'Your OS'], ['span', 'Cell to corpse'], ['systems', 'Every system'], ['learn', 'How it learns']], tab = tabs.some((x) => x[0] === L.tab) ? L.tab : 'os';
      const body = tab === 'span' ? spanTab(s) : tab === 'systems' ? sysTab(s, sc, Y) : tab === 'learn' ? learnTab(s, sc, Y) : osTab(s, sc, Y);
      return `${OS.ui.head('Cell to corpse, every system', 'Life OS', 'One view of everything Myo looks after: where you are in life, every body system and part of life, how Myo learns about you, and what to add next.', `<a class="btn ghost sm" href="#whole">${icon('whole', 14)} Whole you</a>`)}
        <section class="card lo-top">
          <div><span class="small muted block">Stage of life</span><b>${i >= 0 ? esc(post[i][1]) : 'Add your age'}</b></div>
          <div><span class="small muted block">Body systems with your data</span><b class="num">${Y.bodyOn} of ${Y.body.length}</b></div>
          <div><span class="small muted block">Parts of life with your data</span><b class="num">${Y.lifeOn} of ${Y.life.length}</b></div>
          <div><span class="small muted block">Blind spots</span><b class="num">${Y.blind.length}</b></div>
          <p class="fine">“With your data” means Myo has something to learn from, not that it is healthy.${s.sample ? ' You are looking at the sample member’s data.' : ''}</p></section>
        <div class="seg kt-tabs" role="tablist" aria-label="Life OS">${tabs.map(([k, l]) => `<button role="tab" aria-selected="${tab === k}" data-act="lo-tab" data-t="${k}">${l}</button>`).join('')}</div>
        ${body}`;
    }
  });
  OS.act('lo-tab', (el) => { L.tab = el.dataset.t; OS.render(); window.scrollTo({ top: 0 }); });

  OS.lifeos = { summary, status, systems, SECTORS, MANAGES, WEIGHT };
})();
