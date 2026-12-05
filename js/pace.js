/* ═══ MYO — PACE OF AGING: how many biological years pass for each calendar year ═══
   Blood: Levine PhenoAge (2018) at every complete draw. A draw is one day with all 7 panel labs (from the Health
   record or the PhenoAge form on Longevity) plus fasting glucose and hs-CRP from Biology within 45 days of it.
   Pace = the slope of PhenoAge against calendar age across the draws (two draws: the change between them), shown
   only once the draws span 6 months, because one draw during an infection moves PhenoAge for weeks.
   Epigenetic: results the member types in, or reads from a report PDF, from a DNA-methylation test (DunedinPACE,
   GrimAge, other clocks), each with its test date and lab. Myo never converts one clock into another and only
   compares results from the same test. It doesn't sell, order or interpret these tests beyond this. */
(function () {
  'use strict';
  const { esc, pill, dayKey, fmtDate, uid } = OS;
  const YEAR = 365.25 * 864e5, DAY = 864e5, WIN = 45, SPAN = 180;
  const t = (d) => Date.parse(d + 'T12:00:00Z');
  const f2 = (x) => (x == null || !Number.isFinite(x) ? '—' : x.toFixed(2));
  const f1 = (x) => (x == null || !Number.isFinite(x) ? '—' : x.toFixed(1));
  const sgn = (x, d = 1) => (x == null || !Number.isFinite(x) ? '—' : `${x > 0 ? '+' : x < 0 ? '−' : '±'}${Math.abs(x).toFixed(d)}`);
  const KEYS = ['alb', 'cr', 'lym', 'mcv', 'rdw', 'alp', 'wbc'];
  const NAME = { alb: 'albumin', cr: 'creatinine', lym: 'lymphocyte %', mcv: 'MCV', rdw: 'RDW', alp: 'alkaline phosphatase', wbc: 'white cells' };
  // epigenetic tests: [id, name, kind (pace | age), about]
  const EPI = [
    ['dunedinpace', 'DunedinPACE', 'pace', 'Pace of aging from one blood sample (Belsky et al., 2022), trained on 20 years of change in the Dunedin Study. 1.00 is the study’s average pace; 0.80 means 20% slower.'],
    ['grimage', 'GrimAge', 'age', 'A clock trained on time to death (Lu et al., 2019). Read it against your age on the test day.'],
    ['dnampheno', 'DNAm PhenoAge', 'age', 'The DNA-methylation version of PhenoAge (Levine et al., 2018).'],
    ['horvath', 'Horvath clock', 'age', 'The first multi-tissue clock (2013). Tracks calendar age closely and moves little with lifestyle.'],
    ['otherage', 'Another clock (an age)', 'age', ''],
    ['otherpace', 'Another pace measure', 'pace', '']
  ];
  const epiOf = (id) => EPI.find((e) => e[0] === id) || EPI[4];
  // sample member only: two earlier draws, so the example shows a pace (dates follow the sample's glucose results)
  // (glucose and hs-CRP improved over the year while RDW crept up, so PhenoAge moves slower than the calendar: about 0.8)
  const SAMPLE_HIST = [{ alb: 4.6, cr: 1.0, lym: 32, mcv: 89, rdw: 12.6, alp: 66, wbc: 6.1 }, { alb: 4.6, cr: 1.0, lym: 32, mcv: 89, rdw: 12.9, alp: 65, wbc: 5.9 }];
  const P = { file: '' };
  // a date with its year when it isn't this year
  const fmtY = (d) => (d && d.slice(0, 4) !== dayKey().slice(0, 4) ? new Date(d + 'T12:00:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : fmtDate(d));

  function ensure(s) {
    const G = OS.longevity.ensure(s);
    if (!Array.isArray(G.epi)) G.epi = [];
    if (!Array.isArray(G.phHist)) {
      G.phHist = [];
      const glu = s.sample && s.markers.find((m) => m.id === 'glu'), gd = ((glu && glu.history) || []).map((h) => h[0]).sort();
      if (gd.length >= 3) {
        G.phHist = [[gd[0], SAMPLE_HIST[0]], [gd[1], SAMPLE_HIST[1]], [gd[gd.length - 1], { ...OS.longevity.SAMPLE_PH }]];
        if (!G.epi.length) G.epi = [{ id: uid(), test: 'dunedinpace', value: 0.93, d: gd[0], lab: 'Sample lab', sample: true }, { id: uid(), test: 'dunedinpace', value: 0.88, d: gd[gd.length - 1], lab: 'Sample lab', sample: true }];
      }
    }
    return G;
  }

  /* ── blood draws: one entry per day that has any PhenoAge lab ── */
  function draws(s) {
    const G = ensure(s), byDay = new Map(), labs = (s.record && s.record.labs) || {}, REC = OS.longevity.REC;
    const add = (d, k, v) => { if (!d || v == null || !Number.isFinite(+v)) return; const o = byDay.get(d) || {}; o[k] = +v; byDay.set(d, o); };
    G.phHist.forEach(([d, o]) => KEYS.forEach((k) => add(d, k, o && o[k])));
    Object.entries(REC).forEach(([k, id]) => (labs[id] || []).forEach(([d, v]) => add(d, k, v)));   // the record wins on the same day
    (labs.lymph || []).forEach(([d, v]) => { const o = byDay.get(d); if (o && o.lym == null && o.wbc > 0) o.lym = Math.round((1000 * v) / o.wbc) / 10; });
    const today = dayKey(), age = s.profile.age, ageAt = (d) => age - (t(today) - t(d)) / YEAR;
    const near = (id, d) => {
      const m = s.markers.find((x) => x.id === id); if (!m) return null;
      let h = (m.history || []).filter((x) => OS.plausible(id, x[1]));
      if (!h.length && OS.hasValue(m) && s.labsDate) h = [[s.labsDate, m.value]];
      h = h.filter((x) => Math.abs(t(x[0]) - t(d)) <= WIN * DAY).sort((a, b) => Math.abs(t(a[0]) - t(d)) - Math.abs(t(b[0]) - t(d)));
      return h.length ? { v: +h[0][1], d: h[0][0] } : null;
    };
    return [...byDay.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([d, ph]) => {
      const missing = KEYS.filter((k) => ph[k] == null), glu = near('glu', d), crp = near('crp', d), cal = ageAt(d);
      if (!glu) missing.push('fasting glucose'); if (!crp) missing.push('hs-CRP');
      const pheno = missing.length ? null : OS.longevity.phenoCalc(ph, glu.v, crp.v, cal);
      return { d, ph, glu, crp, cal, pheno, missing: missing.map((k) => NAME[k] || k) };
    });
  }
  // the full panel from the draw nearest a day (within 45 days), for charts that rebuild PhenoAge on that day
  function panelAt(s, d) {
    const xs = draws(s).filter((x) => KEYS.every((k) => x.ph[k] != null) && Math.abs(t(x.d) - t(d)) <= WIN * DAY);
    if (!xs.length) return null;
    xs.sort((a, b) => Math.abs(t(a.d) - t(d)) - Math.abs(t(b.d) - t(d)));
    return xs[0].ph;
  }
  // least-squares slope of PhenoAge on calendar age; null until the draws span 6 months
  function bloodPace(ds) {
    const xs = ds.filter((x) => x.pheno != null);
    if (xs.length < 2 || t(xs[xs.length - 1].d) - t(xs[0].d) < SPAN * DAY) return null;
    const mx = xs.reduce((a, p) => a + p.cal, 0) / xs.length, my = xs.reduce((a, p) => a + p.pheno, 0) / xs.length;
    const num = xs.reduce((a, p) => a + (p.cal - mx) * (p.pheno - my), 0), den = xs.reduce((a, p) => a + (p.cal - mx) ** 2, 0);
    return den ? { v: num / den, n: xs.length, from: xs[0].d, to: xs[xs.length - 1].d } : null;
  }
  function epiLatest(s, kind) {
    const L = ensure(s).epi.filter((e) => epiOf(e.test)[2] === kind && Number.isFinite(+e.value)).sort((a, b) => a.d.localeCompare(b.d));
    return L.length ? L[L.length - 1] : null;
  }
  function summary(s) {
    const ds = draws(s), bp = bloodPace(ds), full = ds.filter((x) => x.pheno != null), last = full[full.length - 1] || null;
    const dp = ensure(s).epi.filter((e) => e.test === 'dunedinpace' && Number.isFinite(+e.value)).sort((a, b) => a.d.localeCompare(b.d));
    return { ds, full, last, blood: bp, dunedin: dp.length ? dp[dp.length - 1] : null, dunedinAll: dp, pace: epiLatest(s, 'pace') };
  }

  /* ── view ── */
  const paceWord = (v) => (v == null ? '' : v < 0 ? 'falling: biologically younger with time' : v < 0.95 ? 'slower than the calendar' : v <= 1.05 ? 'about the calendar’s pace' : 'faster than the calendar');
  const paceSt = (v) => (v == null ? 'muted' : v < 0.95 ? 'good' : v <= 1.05 ? 'muted' : 'warn');
  // a 0–2 scale: 1.00 is one biological year per calendar year
  function scale(items) {
    const W = 600, H = 74, L = 18, R = 18, X = (v) => L + (Math.max(0, Math.min(2, v)) / 2) * (W - L - R);
    const ticks = [0, 0.5, 1, 1.5, 2];
    return `<svg class="pc-scale" viewBox="0 0 ${W} ${H}" role="img" aria-label="Pace of aging scale from 0 to 2 years per year. ${items.map((i) => `${i.label} ${f2(i.v)}`).join('. ')}.">
      <rect x="${L}" y="26" width="${X(1) - L}" height="10" rx="5" class="pc-slow"/><rect x="${X(1)}" y="26" width="${W - R - X(1)}" height="10" rx="5" class="pc-fast"/>
      ${ticks.map((v) => `<line x1="${X(v)}" x2="${X(v)}" y1="38" y2="44" class="pc-tk"/><text x="${X(v)}" y="58" text-anchor="middle" class="pc-tt">${v.toFixed(1)}</text>`).join('')}
      <line x1="${X(1)}" x2="${X(1)}" y1="16" y2="46" class="pc-one"/><text x="${X(1)}" y="12" text-anchor="middle" class="pc-tt b">calendar pace</text>
      <text x="${L}" y="${H - 2}" class="pc-tt">slower</text><text x="${W - R}" y="${H - 2}" text-anchor="end" class="pc-tt">faster</text>
      ${items.map((i) => `<g class="pc-pt pc-${i.k}">${i.k === 'blood' ? `<path d="M${X(i.v)} 22L${X(i.v) + 9} 31L${X(i.v)} 40L${X(i.v) - 9} 31Z"/>` : `<circle cx="${X(i.v)}" cy="31" r="8"/>`}<title>${esc(i.label)} ${f2(i.v)}${i.v < 0 || i.v > 2 ? ' (off the scale)' : ''}</title></g>`).join('')}
    </svg>`;
  }
  function card(s) {
    if (!OS.longevity) return '';
    const S = summary(s), G = ensure(s), age = s.profile.age, today = dayKey();
    const ageAt = (d) => age - (t(today) - t(d)) / YEAR;
    const tile = (label, val, sub, cls = '') => `<div class="ls-tile ${cls}"><span>${label}</span><b class="num">${val}</b><em>${sub}</em></div>`;
    const bv = S.blood && S.blood.v, ev = S.pace ? +S.pace.value : null;
    const partial = S.ds.filter((x) => x.pheno == null && x.missing.length && x.missing.length < 9).slice(-2);
    const items = [bv != null ? { k: 'blood', v: bv, label: 'From blood tests' } : null, ev != null ? { k: 'epi', v: ev, label: epiOf(S.pace.test)[1] } : null].filter(Boolean);
    const drawRows = S.full.slice().reverse().map((x) => `<tr><th scope="row">${esc(fmtY(x.d))}</th><td class="num">${f1(x.cal)}</td><td class="num">${f1(x.pheno)}</td><td class="num">${sgn(x.pheno - x.cal)} y</td><td class="small muted">glucose ${esc(x.glu.v)}${x.glu.d !== x.d ? ` (${esc(fmtY(x.glu.d))})` : ''} · hs-CRP ${esc(x.crp.v)}${x.crp.d !== x.d ? ` (${esc(fmtY(x.crp.d))})` : ''}</td></tr>`).join('');
    const epiRows = G.epi.slice().sort((a, b) => b.d.localeCompare(a.d)).map((e) => {
      const T = epiOf(e.test), v = +e.value, name = e.name && T[0].startsWith('other') ? e.name : T[1];
      const read = T[2] === 'pace' ? `${f2(v)} y/y` : `${f1(v)} y · ${sgn(v - ageAt(e.d))} vs your age then`;
      return `<li><span><b>${esc(name)}</b> <span class="num">${esc(read)}</span><span class="muted small block">${esc(fmtY(e.d))}${e.lab ? ` · ${esc(e.lab)}` : ''}${e.sample ? ' · sample' : ''}</span></span><button class="lb-del" data-act="pc-del" data-id="${esc(e.id)}" aria-label="Remove ${esc(name)} result from ${esc(fmtY(e.d))}">${OS.icon('x', 12)}</button></li>`;
    }).join('');
    const dTrend = S.dunedinAll.length > 1 ? +S.dunedinAll[S.dunedinAll.length - 1].value - +S.dunedinAll[0].value : null;
    return `<section class="card pc" aria-labelledby="pc-h">
      <div class="card-h"><div><h2 id="pc-h">Pace of aging</h2><span class="muted small">Biological years per calendar year · 1.00 means ageing at the calendar’s speed</span></div></div>
      <div class="ls-tiles">
        ${tile('From blood tests', bv == null ? '—' : f2(bv), bv == null ? (S.full.length >= 2 ? 'needs draws 6 months apart' : `needs 2 complete draws · you have ${S.full.length}`) : `${paceWord(bv)} · ${S.blood.n} draws`, bv == null ? '' : paceSt(bv))}
        ${tile('From an epigenetic test', ev == null ? '—' : f2(ev), ev == null ? 'add a DunedinPACE result' : `${esc(epiOf(S.pace.test)[1])} · ${esc(fmtY(S.pace.d))}`, ev == null ? '' : paceSt(ev))}
        ${tile('PhenoAge at your last draw', S.last ? f1(S.last.pheno) : '—', S.last ? `${sgn(S.last.pheno - S.last.cal)} y vs your age · ${esc(fmtY(S.last.d))}` : 'needs one complete draw')}
        ${tile('DunedinPACE change', dTrend == null ? '—' : sgn(dTrend, 2), dTrend == null ? 'needs two results' : `since ${esc(fmtY(S.dunedinAll[0].d))}`, dTrend == null ? '' : dTrend < 0 ? 'good' : dTrend > 0 ? 'warn' : '')}
      </div>
      ${items.length ? scale(items) + `<div class="pc-key" aria-hidden="true">${items.map((i) => `<span><i class="pc-k pc-${i.k}"></i>${esc(i.label)} ${f2(i.v)}</span>`).join('')}</div>` : ''}
      <div class="grid g-2 pc-grid">
        <div><h3 class="ls-sub">Blood draws</h3>
          ${S.full.length ? `<div class="tbl-wrap"><table class="tbl compact"><caption class="sr">PhenoAge at each complete blood draw</caption><thead><tr><th scope="col">Draw</th><th scope="col">Your age</th><th scope="col">PhenoAge</th><th scope="col">Gap</th><th scope="col">Inputs</th></tr></thead><tbody>${drawRows}</tbody></table></div>` : '<p class="small muted">No complete draw yet. Enter the 7 PhenoAge labs below with the draw date, or import a full report on the Health record, with fasting glucose and hs-CRP from the same draw.</p>'}
          ${partial.length ? `<ul class="pc-miss">${partial.map((x) => `<li>${esc(fmtY(x.d))}: missing ${esc(x.missing.join(', '))}</li>`).join('')}</ul>` : ''}</div>
        <div><h3 class="ls-sub">Epigenetic tests</h3>
          ${epiRows ? `<ul class="rc-items pc-epi">${epiRows}</ul>` : '<p class="small muted">No results yet. If you’ve had a DNA-methylation test, add the numbers from its report.</p>'}
          <form class="pc-form" data-submit="pc-add">
            <label class="field" for="pc-test"><span>Test</span><select id="pc-test" name="test">${EPI.map(([id, n]) => `<option value="${id}">${esc(n)}</option>`).join('')}</select></label>
            <label class="field" for="pc-val"><span>Result <em>years per year, or years for a clock</em></span><input id="pc-val" name="value" type="number" step="0.01" min="0" max="150" required></label>
            <label class="field" for="pc-d"><span>Sample date</span><input id="pc-d" name="d" type="date" max="${dayKey()}" value="${dayKey()}" required></label>
            <label class="field" for="pc-lab"><span>Lab or company</span><input id="pc-lab" name="lab" type="text" maxlength="60" autocomplete="off"></label>
            <label class="field" for="pc-name"><span>Name of the measure <em>only for “another”</em></span><input id="pc-name" name="name" type="text" maxlength="40" autocomplete="off"></label>
            <label class="field" for="pc-file"><span>Or read the report <em>PDF, on this device</em></span><input id="pc-file" type="file" accept=".pdf,application/pdf" data-change="pc-file"></label>
            <div class="form-end"><button class="btn sm">Add result</button></div>
          </form>
          ${P.file ? `<p class="small" role="status">${esc(P.file)}</p>` : ''}</div>
      </div>
      <p class="fine">Blood pace is the trend of PhenoAge across your draws, so it steadies with more draws over a longer time; a single draw during an infection, after hard training or after a poor night can lift PhenoAge for a few weeks. Compare draws taken when you’re well. Epigenetic clocks differ by several years for the same sample, so Myo compares results from the same test and lab only. Ages on past dates count back from your age today. Both are estimates to guide your plan, not a prediction of lifespan or a diagnosis.</p>
    </section>`;
  }

  /* ── actions ── */
  OS.act('pc-add', (f) => {
    const E = f.elements, test = EPI.some((e) => e[0] === E.test.value) ? E.test.value : 'otherage', v = parseFloat(E.value.value), d = E.d.value;
    const kind = epiOf(test)[2];
    if (!Number.isFinite(v) || (kind === 'pace' ? v <= 0 || v > 3 : v < 1 || v > 150)) { OS.toast(kind === 'pace' ? 'A pace is usually between 0.5 and 1.5 years per year: check the report.' : 'A clock result is an age in years: check the report.'); return; }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d) || d > dayKey()) { OS.toast('Add the date the sample was taken'); return; }
    const item = { id: uid(), test, value: Math.round(v * 1000) / 1000, d, lab: E.lab.value.trim().slice(0, 60) };
    if (test.startsWith('other') && E.name.value.trim()) item.name = E.name.value.trim().slice(0, 40);
    P.file = '';
    OS.update((s) => { const G = ensure(s); G.epi = G.epi.filter((e) => !e.sample).concat([item]); });
    OS.logEvent('labs', `${item.name || epiOf(test)[1]} ${kind === 'pace' ? f2(item.value) : f1(item.value)}`, `Epigenetic test${item.lab ? ` · ${item.lab}` : ''}`, { route: 'longevity' });
    OS.toast('Result added to your pace of aging');
  });
  OS.act('pc-del', (el) => { OS.update((s) => { const G = ensure(s); G.epi = G.epi.filter((e) => e.id !== el.dataset.id); }); });
  // read a report PDF on this device and fill the form; the member checks the numbers and saves
  const FIND = [
    ['dunedinpace', /dunedin\s*-?\s*pace[^0-9\n]{0,60}?(\d\.\d{1,3})/i],
    ['grimage', /grim\s*age\s*2?[^0-9\n]{0,60}?(\d{2,3}(?:\.\d{1,2})?)/i],
    ['dnampheno', /dnam\s*pheno\s*age[^0-9\n]{0,60}?(\d{2,3}(?:\.\d{1,2})?)/i],
    ['otherpace', /pace\s+of\s+aging[^0-9\n]{0,60}?(\d\.\d{1,3})/i]
  ];
  OS.change('pc-file', async (el) => {
    const file = el.files && el.files[0], form = el.form; if (!file || !form) return;
    if (!OS.pdfText) { OS.toast('Reading PDFs isn’t available here. Type the numbers from the report.'); return; }
    if (file.size > 25e6) { OS.toast('That file is too big to read here. Type the numbers from the report.'); return; }
    let text = '';
    try { text = await OS.pdfText(await file.arrayBuffer()); } catch (e) { OS.toast((e && e.message) || 'Couldn’t read that PDF. Type the numbers from the report.'); return; }
    const hit = FIND.map(([id, re]) => { const m = re.exec(text); return m ? [id, parseFloat(m[1])] : null; }).filter(Boolean);
    const dm = /(?:collect(?:ion|ed)|sample|specimen)\s*(?:date)?[^0-9\n]{0,20}(\d{4}-\d{2}-\d{2}|\d{1,2}\/\d{1,2}\/\d{4})/i.exec(text);
    if (!hit.length) { P.file = `Couldn’t find a DunedinPACE or clock result in “${file.name}”. Type the numbers from the report.`; OS.render(); return; }
    const [id, v] = hit[0];
    form.elements.test.value = id; form.elements.value.value = String(v);
    if (dm) { const raw = dm[1], iso = /^\d{4}/.test(raw) ? raw : (() => { const [a, b, c] = raw.split('/'); return `${c}-${a.padStart(2, '0')}-${b.padStart(2, '0')}`; })(); if (/^\d{4}-\d{2}-\d{2}$/.test(iso) && iso <= dayKey()) form.elements.d.value = iso; }
    const msg = `Found ${epiOf(id)[1]} ${v}${hit.length > 1 ? ` (and ${hit.length - 1} more: add each one)` : ''}. Check it against the report, add the lab, then press Add result.`;
    const live = form.parentElement.querySelector('[role="status"]');
    if (live) live.textContent = msg; else form.insertAdjacentHTML('afterend', `<p class="small" role="status">${esc(msg)}</p>`);
  });

  OS.pace = { card, draws, panelAt, bloodPace, summary, ensure, EPI, status(s) { const S = summary(s), v = S.blood ? S.blood.v : S.pace ? +S.pace.value : null; return v == null ? null : [`Pace of aging ${f2(v)}`, paceSt(v)]; } };
})();
