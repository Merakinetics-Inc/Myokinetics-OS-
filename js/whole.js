/* ═══ MYO — WHOLE YOU: every system of the body and every part of life, with your own status for each ═══
   Twelve body systems (the same twelve as the Atlas) and sixteen parts of life. For each one: what Myo measures,
   which pages cover it, and whether you have data there yet: tracked (every measure has your data), partly
   tracked, or not started. A coverage ring draws both at a glance; every segment is a link.
   Life ratings (0 to 10 for each part of life, the "wheel of life" idea) stay on this device in
   localStorage "myo-areas" with the other area data: never synced, never sent to Myo AI. */
(function () {
  'use strict';
  const { esc, icon, pill, dayKey, addDays } = OS;
  const W = { tab: 'body', rate: false };
  const AR = () => OS.areas;
  const atDay = (iso) => dayKey(new Date(iso));
  const since = (n) => dayKey(addDays(new Date(), -n + 1));
  const lab = (s, id) => { try { const x = OS.record && OS.record.valueOf(s, id); if (!x || !Number.isFinite(x.v)) return null; let u = ''; try { u = OS.record.unitOf(s, id) || ''; } catch { /* no unit */ } return `${x.v} ${u}`.trim(); } catch { return null; } };
  const vital = (s, k) => { const V = (s.record && s.record.vitals) || []; for (let i = V.length - 1; i >= 0; i--) { const v = V[i] && V[i][k]; if (v != null && v !== '' && Number.isFinite(+v)) return +v; } return null; };
  const areaRows = (r, s, idx) => { try { const rows = AR().trackCount(r, s).rows; return idx.map((i) => rows[i]).filter(Boolean).map((x) => [x[0], x[1]]); } catch { return []; } };
  const isData = (v) => v != null && !/^See /.test(String(v));
  const sessions7 = (s) => ((s.training && s.training.log) || []).filter((l) => (l.date || l.d || '') >= since(7)).length;
  const scans = (s, kind) => ((s.bodycomp && s.bodycomp.scans) || []).filter((x) => !kind || x.kind === kind);
  const moodDays = (s) => Object.keys((s.life && s.life.mood) || {}).filter((d) => d >= since(14)).length;

  /* ── the twelve body systems: keys match the Atlas ── */
  const BODY = [
    ['nervous', 'Nervous', ['body', 'function', 'sleep', 'mind'], (s) => { const L = OS.mind && OS.mind.latest(); return [['Sleep last night', s.vitals && s.vitals.sleepH != null ? `${s.vitals.sleepH} h` : null], ['Mood check-ins, last 14 days', moodDays(s) ? `${moodDays(s)} days` : null], ['Mental health check', L ? `${L.label}: ${L.band}` : null]]; }],
    ['endocrine', 'Endocrine', ['biochem', 'record', 'cycle'], (s) => [['Thyroid (TSH)', lab(s, 'tsh')], ['HbA1c', lab(s, 'a1c')], ['Cortisol', lab(s, 'cort')]]],
    ['cardio', 'Heart and blood vessels', ['heart', 'flow', 'biology'], (s) => { const sb = vital(s, 'sbp'), db = vital(s, 'dbp'); return [['Resting heart rate', s.vitals && s.vitals.rhr ? `${s.vitals.rhr} bpm` : null], ['Blood pressure', sb && db ? `${sb}/${db} mmHg` : null], ['ApoB', lab(s, 'apob')]]; }],
    ['resp', 'Respiratory', ['lungs', 'stream', 'env'], (s) => areaRows('lungs', s, [0, 1, 2])],
    ['immune', 'Immune and lymphatic', ['immune', 'record', 'biology'], (s) => areaRows('immune', s, [0, 1, 2])],
    ['digestive', 'Digestive', ['gut', 'oral', 'fuel', 'kitchen'], (s) => areaRows('gut', s, [0, 1, 2])],
    ['urinary', 'Kidneys and urinary', ['kidneys', 'record'], (s) => areaRows('kidneys', s, [0, 3, 4])],
    ['muscle', 'Muscular', ['training', 'bodycomp', 'motion'], (s) => [['Training sessions, last 7 days', sessions7(s) ? `${sessions7(s)}` : null], ['Creatine kinase', lab(s, 'ck')], ['Body composition scans', scans(s).length ? `${scans(s).length}` : null]]],
    ['skeletal', 'Skeletal', ['bodycomp', 'motion', 'imaging'], (s) => [['Bone density (DEXA)', scans(s, 'dexa').length ? `${scans(s, 'dexa').length} scan${scans(s, 'dexa').length > 1 ? 's' : ''}` : null], ['Vitamin D', lab(s, 'vitd')], ['Calcium', lab(s, 'ca')]]],
    ['skin', 'Skin', ['looks', 'cancer', 'env'], (s) => [['Physique and skin measurements', s.looks && s.looks.meas && s.looks.meas.length ? `${s.looks.meas.length}` : null], ['Place set for UV and heat', s.env && s.env.place ? 'Yes' : null]]],
    ['repro', 'Reproductive', ['sexual', 'cycle', 'pregnancy'], (s) => [...areaRows('sexual', s, [0, 5]), ['Sex hormones', lab(s, 'tt') || lab(s, 'e2')]]],
    ['senses', 'Senses', ['senses', 'function', 'atlas'], (s) => areaRows('senses', s, [0, 1, 2])]
  ];

  /* ── sixteen parts of life ── */
  const ck = (t, s) => { const c = AR() && AR().lastCheck(t); return c ? AR().bandOf(c, s)[0] : null; };
  const wk = (r, k) => { try { const w = AR().week(r); return w.length ? AR().sum(w, k) : null; } catch { return null; } };
  const lastL = (r) => (AR() ? AR().lastLog(r) : null);
  const LIFE = [
    ['sleep', 'Sleep', ['sleep'], (s) => (s.vitals && s.vitals.sleepH != null ? `${s.vitals.sleepH} h last night` : null), 'Keep the same wake time every day, weekends included'],
    ['move', 'Movement and fitness', ['training', 'function', 'motion'], (s) => (sessions7(s) ? `${sessions7(s)} sessions this week` : s.vitals && s.vitals.steps ? `${s.vitals.steps} steps` : null), 'Get 150 minutes of moderate activity and two strength sessions a week'],
    ['food', 'Food and drink', ['fuel', 'kitchen', 'food'], (s) => { const m = ((s.nutrition && s.nutrition.meals) || {})[dayKey()] || []; return m.length ? `${m.length} meal${m.length > 1 ? 's' : ''} logged today` : null; }, 'Log today’s meals and reach your protein and water targets'],
    ['mind', 'Mind and emotions', ['mind', 'journal'], (s) => { const L = OS.mind && OS.mind.latest(); return L ? `${L.label}: ${L.band}` : moodDays(s) ? `${moodDays(s)} check-ins in 14 days` : null; }, 'Take the 10-second check-in on the Mind page'],
    ['people', 'Relationships and connection', ['social'], (s) => ck('lonely', s) || (wk('social', 'mins') != null ? 'Logged this week' : null), 'Have one unhurried conversation with someone you care about'],
    ['purpose', 'Purpose and meaning', ['social', 'optimize', 'life'], (s) => { const c = AR() && AR().lastCheck('ons4'); return c ? `Worthwhile ${c.answers[1]}/10` : s.life && (s.life.goals || []).length ? `${s.life.goals.length} goal${s.life.goals.length > 1 ? 's' : ''}` : null; }, 'Write down one thing that matters to you, and one step toward it'],
    ['work', 'Work and learning', ['work', 'learn'], (s) => ck('burnout', s) || (lastL('work') ? 'Logged' : null), 'Take the one-question burnout check'],
    ['money', 'Money', ['work'], (s) => ck('money', s) || (lastL('work') && lastL('work').money ? `Money stress ${lastL('work').money}/5` : null), 'Take the money stress check and pick one small step'],
    ['home', 'Home and environment', ['env'], (s) => (s.env && s.env.place ? 'Place set for air, UV and heat' : null), 'Set your place to see air quality, UV and heat'],
    ['subst', 'Alcohol, nicotine and substances', ['substances'], (s) => ck('auditc', s) || (lastL('substances') ? 'Logged' : null), 'Take AUDIT-C, and plan two alcohol-free days a week'],
    ['sex', 'Sexual and reproductive health', ['sexual', 'cycle', 'pregnancy'], (s) => (lastL('sexual') ? 'Logged' : Object.keys((s.cycle && s.cycle.days) || {}).length ? 'Cycle tracked' : null), 'Note your last STI test, and when the next one is due'],
    ['family', 'Family and caregiving', ['family', 'record'], (s) => ck('carer', s) || (lastL('family') ? 'Logged' : (s.record && s.record.hist && (s.record.hist.family || []).length) ? 'Family history recorded' : null), 'Write down your family health history'],
    ['play', 'Play, rest and nature', ['social', 'recovery'], () => { try { const w = AR().week('social').filter((e) => /nature|Play/.test(e.kind || '')); return w.length ? `${AR().sum(w, 'mins')} min this week` : null; } catch { return null; } }, 'Spend 120 minutes in nature this week, in any number of visits'],
    ['safety', 'Safety and emergencies', ['emergency'], (s) => { const E = s.emergency || {}; return (E.contacts || []).length || (E.id && Object.keys(E.id).length) ? 'Medical ID or contacts set' : null; }, 'Add an emergency contact and your medical ID'],
    ['prevent', 'Check-ups and screening', ['care', 'cancer', 'record'], (s) => { try { const st = OS.care && OS.care.status(s); return st && st[1] !== 'muted' ? st[0] : null; } catch { return null; } }, 'Book your next check-up and see which screenings are due'],
    ['ahead', 'Ageing and planning ahead', ['longevity', 'atlas'], (s, sc) => { try { const L = OS.longevity.summary(s, sc); return L.myoAge != null && Number.isFinite(L.myoAge) ? `Myo age ${L.myoAge.toFixed(1)}` : null; } catch { return null; } }, 'Choose who would speak for you if you couldn’t (a healthcare proxy)']
  ];

  /* ── status ── */
  const ST = { all: ['good', 'Tracked'], some: ['muted', 'Partly tracked'], none: ['muted', 'Not started'] };
  function bodyOf(s) {
    const SYS = (OS.atlas && OS.atlas.SYS) || [];
    return BODY.map(([k, n, pages, data]) => {
      let rows = []; try { rows = data(s); } catch { rows = []; }
      const have = rows.filter((x) => isData(x[1])).length, a = SYS.find((x) => x.k === k);
      return { k, n: (a && a.n) || n, job: (a && a.job) || '', pages: pages.filter((p) => OS.views[p]), rows, have, st: !rows.length || !have ? 'none' : have === rows.length ? 'all' : 'some' };
    });
  }
  function lifeOf(s, sc) {
    const R = latestRating();
    return LIFE.map(([k, n, pages, data, act]) => { let v = null; try { v = data(s, sc); } catch { v = null; } return { k, n, pages: pages.filter((p) => OS.views[p]), v, act, rate: R ? R.r[k] : null, st: v ? 'all' : 'none' }; });
  }
  const latestRating = () => { const d = AR() ? AR().read() : {}; return (d.wheel || []).slice(-1)[0] || null; };
  function summary(s, sc) {
    const b = bodyOf(s), l = lifeOf(s, sc);
    return { b, l, bodyOn: b.filter((x) => x.st !== 'none').length, lifeOn: l.filter((x) => x.st !== 'none').length };
  }
  function status(s, sc) { const S = summary(s, sc); return [`Tracking ${S.bodyOn} of 12 systems · ${S.lifeOn} of 16 life areas`, S.bodyOn + S.lifeOn >= 20 ? 'good' : 'muted']; }

  /* ── the coverage ring: inner ring body systems, outer ring parts of life ── */
  function ring(S) {
    const cx = 160, cy = 160, P = (r, a) => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
    const seg = (r0, r1, a0, a1) => { const g = 0.012, [x0, y0] = P(r1, a0 + g), [x1, y1] = P(r1, a1 - g), [x2, y2] = P(r0, a1 - g), [x3, y3] = P(r0, a0 + g), lg = a1 - a0 > Math.PI ? 1 : 0; return `M${x0.toFixed(1)} ${y0.toFixed(1)}A${r1} ${r1} 0 ${lg} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}A${r0} ${r0} 0 ${lg} 0 ${x3.toFixed(1)} ${y3.toFixed(1)}Z`; };
    const fill = { all: 'var(--good)', some: 'color-mix(in srgb, var(--accent) 55%, var(--card))', none: 'var(--line)' };
    const draw = (xs, r0, r1) => xs.map((x, i) => { const a0 = -Math.PI / 2 + (i * 2 * Math.PI) / xs.length, a1 = a0 + (2 * Math.PI) / xs.length, go = x.pages[0]; const p = `<path d="${seg(r0, r1, a0, a1)}" fill="${fill[x.st]}" stroke="var(--card)" stroke-width="2"><title>${esc(x.n)}: ${esc(ST[x.st][1])}</title></path>`; return go ? `<a href="#${go}" aria-label="${esc(x.n)}: ${esc(ST[x.st][1])}">${p}</a>` : p; }).join('');
    return `<svg class="wh-ring" viewBox="0 0 320 320" role="img" aria-label="Coverage ring: ${S.bodyOn} of 12 body systems and ${S.lifeOn} of 16 life areas have your data">
      ${draw(S.l, 118, 156)}${draw(S.b, 72, 112)}
      <text x="160" y="152" text-anchor="middle" class="wh-ring-n">${S.bodyOn + S.lifeOn}</text><text x="160" y="174" text-anchor="middle" class="wh-ring-l">of 28 tracked</text></svg>`;
  }
  const legend = `<ul class="wh-legend"><li><i style="background:var(--good)"></i>Tracked</li><li><i style="background:color-mix(in srgb, var(--accent) 55%, var(--card))"></i>Partly tracked</li><li><i style="background:var(--line)"></i>Not started</li><li class="muted">Inner ring: body · outer ring: life</li></ul>`;
  const pageLinks = (ps) => ps.map((p) => `<a class="btn ghost sm" href="#${p}">${icon(OS.views[p].icon, 14)} ${esc(OS.views[p].title)}</a>`).join('');

  function bodyTab(S) {
    return `<div class="wh-grid">${S.b.map((x) => `<section class="card wh-card"><div class="card-h"><h2>${esc(x.n)}</h2>${pill(ST[x.st][0], x.st === 'some' ? `${ST.some[1]} · ${x.have}/${x.rows.length}` : ST[x.st][1])}</div>
        ${x.job ? `<p class="small muted">${esc(x.job)}</p>` : ''}
        <ul class="ar-track">${x.rows.map(([l, v]) => `<li><span>${esc(l)}</span>${isData(v) ? `<b>${esc(v)}</b>` : `<span class="muted">${v ? esc(v) : 'Not yet'}</span>`}<span></span></li>`).join('')}</ul>
        <div class="ar-links">${pageLinks(x.pages)}</div></section>`).join('')}</div>`;
  }
  function lifeTab(S) {
    const R = latestRating();
    const bars = `<section class="card"><div class="card-h"><h2>How satisfied are you with each part of life?</h2><button class="btn sm" data-act="wh-rate">${R ? 'Rate again' : 'Rate now'}</button></div>
      ${W.rate ? rateForm(R) : R ? `<p class="small muted">Rated ${esc(OS.fmtDate(atDay(R.at)))}. 0 is not at all, 10 is completely.</p><ul class="wh-bars">${S.l.map((x) => `<li><span>${esc(x.n)}</span><span class="wh-bar" aria-hidden="true"><i style="width:${(x.rate == null ? 0 : x.rate) * 10}%"></i></span><b class="num">${x.rate == null ? '—' : x.rate}</b></li>`).join('')}</ul>` : '<p class="small">Rate each part of life from 0 to 10. It takes a minute, shows where to start, and stays on this device.</p>'}</section>`;
    return `${bars}<div class="wh-grid">${S.l.map((x) => `<section class="card wh-card"><div class="card-h"><h2>${esc(x.n)}</h2>${pill(ST[x.st][0], ST[x.st][1])}</div>
        <p class="small">${x.v ? `<b>${esc(x.v)}</b>` : '<span class="muted">No data yet.</span>'}</p><p class="small muted">${esc(x.act)}</p>
        <div class="ar-links">${pageLinks(x.pages)}</div></section>`).join('')}</div>`;
  }
  function rateForm(R) {
    return `<form data-submit="wh-rate-save" class="wh-rate">${LIFE.map(([k, n]) => { const v = R && R.r[k] != null ? R.r[k] : 5; return `<label for="wh-r-${k}"><span>${esc(n)}</span><input id="wh-r-${k}" name="${k}" type="range" min="0" max="10" step="1" value="${v}" data-change="wh-rate-v" aria-valuetext="${v} of 10"><output class="num" id="wh-o-${k}">${v}</output></label>`; }).join('')}
      <div class="row"><button class="btn sm">Save my ratings</button><button type="button" class="btn ghost sm" data-act="wh-rate-x">Cancel</button></div></form>`;
  }
  function nextTab(S) {
    const lowBody = S.b.filter((x) => x.st === 'none'), R = latestRating();
    const lowLife = R ? S.l.filter((x) => x.rate != null).sort((a, b) => a.rate - b.rate).slice(0, 3) : S.l.filter((x) => x.st === 'none').slice(0, 4);
    const item = (n, why, act, go) => `<li><div><b>${esc(n)}</b><span class="small muted block">${esc(why)}</span><span class="small block">${esc(act)}</span></div>${go ? `<a class="btn sm" href="#${go}">Open</a>` : ''}</li>`;
    return `<div class="grid g-2"><section class="card"><div class="card-h"><h2>${R ? 'Your lowest-rated parts of life' : 'Parts of life with no data yet'}</h2></div>
        ${lowLife.length ? `<ul class="wh-next">${lowLife.map((x) => item(x.n, R ? `You rated it ${x.rate} of 10` : 'Nothing logged yet', x.act, x.pages[0])).join('')}</ul>` : '<p class="small muted">Every part of life has some data. Rate them on the Life tab to choose what to work on.</p>'}</section>
      <section class="card"><div class="card-h"><h2>Body systems not started</h2></div>
        ${lowBody.length ? `<ul class="wh-next">${lowBody.map((x) => item(x.n, x.rows.map((r) => r[0]).join(', '), 'Add one measure to start tracking it.', x.pages[0])).join('')}</ul>` : '<p class="small muted">Every body system has some of your data.</p>'}</section></div>`;
  }

  OS.register('whole', {
    title: 'Whole you', icon: 'whole',
    render(s, sc) {
      const S = summary(s, sc), tabs = [['body', 'Body systems'], ['life', 'Life'], ['next', 'Start here']];
      return `${OS.ui.head('Every system, every part of life', 'Whole you', 'All 12 systems of the body and 16 parts of life, what Myo measures for each, and where you have data. Tap any part to go there.')}
        <section class="card wh-top"><div>${ring(S)}</div><div><p class="wh-big"><b class="num">${S.bodyOn}</b> of 12 body systems <span class="muted">have your data</span></p><p class="wh-big"><b class="num">${S.lifeOn}</b> of 16 parts of life <span class="muted">have your data</span></p>${legend}
          <p class="fine">Myo has a page for every one. “Tracked” means you have entered or synced data for it, not that it is healthy.${s.sample ? ' You are looking at the sample member’s data.' : ''}</p></div></section>
        <div class="seg kt-tabs" role="tablist" aria-label="Whole you">${tabs.map(([k, l]) => `<button role="tab" aria-selected="${W.tab === k}" data-act="wh-tab" data-t="${k}">${l}</button>`).join('')}</div>
        ${W.tab === 'life' ? lifeTab(S) : W.tab === 'next' ? nextTab(S) : bodyTab(S)}`;
    }
  });
  OS.act('wh-tab', (el) => { W.tab = el.dataset.t; W.rate = false; OS.render(); });
  OS.act('wh-rate', () => { W.tab = 'life'; W.rate = true; OS.render(); const f = document.querySelector('.wh-rate input'); if (f) f.focus(); });
  OS.act('wh-rate-x', () => { W.rate = false; OS.render(); });
  OS.change('wh-rate-v', (el) => { const o = document.getElementById('wh-o-' + el.name); if (o) o.textContent = el.value; el.setAttribute('aria-valuetext', `${el.value} of 10`); });
  OS.act('wh-rate-save', (f) => {
    const r = {}; LIFE.forEach(([k]) => { const v = Number(f.elements[k] && f.elements[k].value); if (Number.isFinite(v) && v >= 0 && v <= 10) r[k] = v; });
    const d = AR().read(); (d.wheel = d.wheel || []).push({ at: new Date().toISOString(), r }); d.wheel = d.wheel.slice(-100); AR().write(d);
    W.rate = false; OS.render(); OS.toast('Ratings saved on this device');
  });
  // range inputs update their number as they move, not only on release
  document.addEventListener('input', (e) => { const el = e.target; if (el && el.dataset && el.dataset.change === 'wh-rate-v') OS.changes['wh-rate-v'](el, e); });
  OS.whole = { summary, status, BODY, LIFE };
})();
