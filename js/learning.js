/* ═══ MYO — LEARNING MODEL: Myo OS as a progressive learning system ═══
   Myo starts every member from population knowledge and replaces it with theirs as data arrives:
   · Personal baselines: each daily signal (HRV, resting heart rate, sleep, readiness, mood, stress, steps, protein),
     and each repeated test (walk speed, sit-to-stand and step-test VO₂max from Full body check, jump height from
     Motion lab and Neuromotor lab), is a normal–normal Bayesian update. Prior = population mean and between-person spread; each day adds
     evidence weighted by that signal's day-to-day noise. The "personal share" is how much of the estimate is the
     member's own data rather than the population's.
   · Lab set points: markers with 3+ results get a personal mean and spread; 2+ give a trend per year.
   · Patterns: Insights' significant links (Spearman, same or next day) become learned rules.
   · Responses: finished n-of-1 experiments, and 14 days before vs after each Optimize action, become learned
     responses (association, not proof).
   · Stages 0–4: Population → Baseline → Personal norms → Responses → Adaptive, from what Myo has actually learned.
   Nothing leaves the device for this; it runs on the member's own record. */
(function () {
  'use strict';
  const { esc, icon, pill, dayKey, addDays, fmtDate, clamp } = OS;
  const LM = { tab: 'model', example: false };
  // [key, label, unit, prior mean (age, weight, sex) → μ0, between-person SD σ0, day-to-day SD σw, decimals, better
  // direction, optional source (state → dated results) for tests that are not in Insights' daily table]
  const bk = (t) => (s) => (OS.bodycheck && OS.bodycheck.series ? OS.bodycheck.series(s, t) : []);
  const vo2Med = (a, sex) => { const t = sex === 'F' ? [[20, 38], [30, 34], [40, 30.5], [50, 27], [60, 24], [70, 21], [80, 18]] : [[20, 48], [30, 43], [40, 38.5], [50, 34], [60, 30], [70, 26], [80, 22]]; const r = [...t].reverse().find((x) => (a || 40) >= x[0]) || t[0]; return r[1]; };
  const SIG = [
    ['hrv', 'HRV', 'ms', (a) => clamp(85 - 0.9 * (a || 40), 20, 80), 20, 10, 0, 'up'],
    ['rhr', 'Resting heart rate', 'bpm', () => 62, 8, 3, 0, 'down'],
    ['sleepH', 'Sleep', 'h', () => 7.0, 0.8, 0.8, 1, 'up'],
    ['ready', 'Readiness', '', () => 70, 10, 10, 0, 'up'],
    ['mood', 'Mood', '/5', () => 3.5, 0.7, 0.8, 1, 'up'],
    ['stress', 'Stress', '/5', () => 2.8, 0.8, 0.8, 1, 'down'],
    ['steps', 'Steps', '', () => 7000, 3000, 2500, 0, 'up'],
    ['prot', 'Protein', 'g', (a, w) => Math.round((w || 75) * 1.1), 30, 25, 0, 'up'],
    // repeated tests: priors from published adult norms by age (gait speed falls about 0.06 m/s a decade; five-times
    // sit-to-stand about 11 s at 60–69 and 13 s at 70–79; VO₂max medians as on the Aging page; countermovement jump
    // about 40 cm in young men and 28 cm in young women); σw is test–retest noise
    ['walk', 'Walk speed', 'm/s', (a) => clamp(1.45 - 0.006 * (a || 40), 0.8, 1.4), 0.2, 0.08, 2, 'up', bk('walk')],
    ['sts', 'Sit-to-stand (5 times)', 's', (a) => clamp(5 + 0.1 * (a || 40), 7, 15), 2.5, 1, 1, 'down', bk('sts')],
    ['vo2', 'VO₂max (step test)', 'mL/kg/min', (a, w, sex) => vo2Med(a, sex), 7, 3.5, 0, 'up', bk('step')],
    ['jump', 'Jump height', 'cm', (a, w, sex) => (sex === 'F' ? clamp(36 - 0.3 * (a || 40), 10, 36) : clamp(50 - 0.4 * (a || 40), 15, 50)), 7, 2, 1, 'up']
  ];
  const STAGES = [
    ['Population', 'Myo uses what is true for people like you: age, sex and published research.'],
    ['Baseline', 'Your intake and first labs place you; plans start to fit you.'],
    ['Personal norms', 'Two weeks of daily data teach Myo your own normal, so it reacts to changes from your baseline, not the average.'],
    ['Responses', 'Myo sees how your body responds to changes: experiments, actions and retests.'],
    ['Adaptive', 'Three months of data and repeated retests: plans adjust from your own response history.']
  ];
  const LEVER_SIG = { sleep7: 'sleepH', wake: 'sleepH', light: 'sleepH', caffeine: 'sleepH', screens: 'sleepH', shift: 'sleepH', alcohol: 'hrv', breath: 'stress', steps: 'steps', protein: 'prot', zone2: 'rhr', social: 'mood', mindcheck: 'mood' };
  const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
  const sd = (a) => { if (a.length < 2) return 0; const m = mean(a); return Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / (a.length - 1)); };

  function days(s) {
    if (LM.example && OS.insights) return OS.insights.exampleDays();
    if (!OS.insights) return {};
    const st = OS.insights.state, was = st.example; st.example = false;
    try { return OS.insights.daily(s); } finally { st.example = was; }
  }
  // normal–normal update: posterior mean, sd, and the share of the estimate that is the member's own data
  function posterior(mu0, s0, sw, xs) {
    const n = xs.length, t0 = 1 / (s0 * s0), tw = n / (sw * sw), tau = t0 + tw;
    return { mu: (mu0 * t0 + (n ? xs.reduce((a, b) => a + b, 0) : 0) / (sw * sw)) / tau, sd: Math.sqrt(1 / tau), share: tw / tau, n };
  }
  function model(s) {
    const D = days(s), keys = Object.keys(D).sort(), age = +(s.profile && s.profile.age) || 40, w = +(s.profile && s.profile.weightKg) || 75, sex = s.profile && s.profile.sex;
    const sig = SIG.map(([k, label, unit, mu0f, s0, sw, dp, dir, src]) => {
      const raw = src ? (LM.example ? [] : src(s).map((x) => x.v)) : keys.map((d) => D[d][k]);
      const xs = raw.filter((v) => v != null && Number.isFinite(+v)).map(Number), mu0 = mu0f(age, w, sex), p = posterior(mu0, s0, sw, xs);
      const conf = (n) => ((n / (sw * sw)) / (1 / (s0 * s0) + n / (sw * sw))) * Math.min(1, n / 14);   // your mean × enough days to know your spread
      const curve = [0, 1, 2, 3, 5, 7, 10, 14, 21, 30].map((n) => [n, conf(n)]);
      return { k, label, unit, dp, dir, mu0, s0, sw, test: !!src || k === 'jump', ...p, own: xs.length >= 7 ? { m: mean(xs), sd: sd(xs) } : null, curve, conf: conf(xs.length), level: conf(xs.length) >= 0.8 ? 'Personal' : conf(xs.length) >= 0.3 ? 'Learning' : 'Population' };
    });
    // lab set points and trends
    const labs = s.markers.map((m) => { const h = (m.history || []).filter((x) => x[1] != null && Number.isFinite(+x[1])); if (!h.length) return null;
      const v = h.map((x) => +x[1]), t = h.map((x) => new Date(`${x[0]}T12:00:00`).getTime() / (365.25 * 864e5));
      let slope = null; if (h.length >= 2) { const mt = mean(t), mv = mean(v), den = t.reduce((a, x) => a + (x - mt) ** 2, 0); slope = den ? t.reduce((a, x, i) => a + (x - mt) * (v[i] - mv), 0) / den : null; }
      return { id: m.id, name: m.name, unit: m.unit, n: h.length, mean: mean(v), sd: sd(v), slope, last: h[h.length - 1][0] }; }).filter(Boolean);
    // patterns from Insights, responses from experiments and Optimize actions
    const M = OS.insights ? OS.insights.M : [], label = (k) => ((M.find((x) => x[0] === k) || [])[1] || k);
    let patterns = []; try { patterns = OS.insights ? OS.insights.pairs(D).map((p) => ({ r: p.r, n: p.n, lag: p.lag, a: p.a, b: p.b })) : []; } catch { patterns = []; }
    const responses = [];
    ((s.insights && s.insights.exps) || []).forEach((e) => { try { const r = OS.insights.analyse(e, D); if (r && r.ready && r.phase === 'Finished') responses.push({ src: 'Experiment', name: e.name, metric: label(e.metric), diff: r.diff, d: r.d, clear: r.clear }); } catch { /* skip */ } });
    const added = (s.optimize && s.optimize.added) || {};
    Object.entries(added).forEach(([lever, d0]) => { const k = LEVER_SIG[lever]; if (!k) return; const before = [], after = [];
      for (let i = 1; i <= 14; i++) { const b = D[dayKey(addDays(new Date(`${d0}T12:00:00`), -i))], a = D[dayKey(addDays(new Date(`${d0}T12:00:00`), i - 1))]; if (b && b[k] != null) before.push(+b[k]); if (a && a[k] != null) after.push(+a[k]); }
      if (before.length >= 5 && after.length >= 5) { const act = OS.optimize && OS.optimize.L.find((x) => x[0] === lever); responses.push({ src: 'Action', name: act ? act[2] : lever, metric: label(k), diff: mean(after) - mean(before), d: (mean(after) - mean(before)) / (Math.sqrt((sd(before) ** 2 + sd(after) ** 2) / 2) || 1), clear: false }); } });
    // the stage
    const labN = s.markers.filter((m) => OS.hasValue(m)).length, rec = OS.record ? OS.record.completeness(s).pct : 0;
    const personal = sig.filter((x) => x.conf >= 0.8).length, retested = labs.filter((l) => l.n >= 2).length, span = keys.length ? (Date.parse(keys[keys.length - 1]) - Date.parse(keys[0])) / 864e5 : 0;
    let stage = 0;
    if (labN >= 8 || rec >= 30) stage = 1;
    if (stage >= 1 && personal >= 3) stage = 2;
    if (stage >= 2 && (responses.length >= 1 || retested >= 5)) stage = 3;
    if (stage >= 3 && span >= 90 && (responses.length >= 2 || retested >= 5)) stage = 4;
    // what would teach Myo the most next
    const next = [];
    const n = (k) => (sig.find((x) => x.k === k) || {}).n || 0;
    if (labN < 8) next.push(['A baseline blood panel', `Myo has ${labN} of 24 markers.`, 'biology', 3]);
    if (n('hrv') < 14) next.push(['Two weeks of wearable data', `HRV: ${n('hrv')} of 14 days. Your own normal replaces the population’s.`, 'wearables', 3]);
    if (n('mood') < 14) next.push(['A daily mood check-in', `${n('mood')} of 14 days so far.`, 'life', 2]);
    if (rec < 60) next.push(['Finish your Health record', `It’s ${rec}% complete: history and exposome shape every plan.`, 'record', 2]);
    if (!((s.insights && s.insights.exps) || []).length) next.push(['One experiment on yourself', 'Teaches Myo how you respond, with statistics.', 'insights', 2]);
    if (!(s.optimize && s.optimize.start)) next.push(['Start a goal process', 'Each action you add is compared before and after.', 'optimize', 2]);
    if (labN >= 8 && retested < 5) next.push(['Retest your labs at 12 weeks', 'Two results per marker show your trend; three give a personal set point.', 'care', 2]);
    return { sig, labs, patterns, responses, stage, next: next.sort((a, b) => b[3] - a[3]).slice(0, 5), days: keys.length, span: Math.round(span), labN, rec };
  }

  /* ── view ── */
  const fmt = (v, dp) => (v == null ? '—' : (Math.round(v * 10 ** dp) / 10 ** dp).toLocaleString());
  function bar(x) {
    // prior band (population) and posterior band (now), on one scale per signal
    const lo = Math.min(x.mu0 - 2 * x.s0, x.mu - 2 * x.sd), hi = Math.max(x.mu0 + 2 * x.s0, x.mu + 2 * x.sd), W = (v) => clamp(((v - lo) / (hi - lo)) * 100, 0, 100);
    return `<div class="lm-bar" role="img" aria-label="Population ${fmt(x.mu0, x.dp)} ± ${fmt(2 * x.s0, x.dp)}; yours ${fmt(x.mu, x.dp)} ± ${fmt(2 * x.sd, x.dp)}">
      <i class="lm-pop" style="left:${W(x.mu0 - 2 * x.s0)}%; width:${W(x.mu0 + 2 * x.s0) - W(x.mu0 - 2 * x.s0)}%"></i>
      ${x.n ? `<i class="lm-you" style="left:${W(x.mu - 2 * x.sd)}%; width:${Math.max(1.5, W(x.mu + 2 * x.sd) - W(x.mu - 2 * x.sd))}%"></i>` : ''}
      <i class="lm-mark" style="left:${W(x.mu)}%"></i></div>`;
  }
  function curve(x) {
    const Wd = 300, H = 90, P = 6, X = (n) => P + (n / 30) * (Wd - 2 * P), Y = (v) => H - P - v * (H - 2 * P), now = Math.min(30, x.n);
    return `<svg class="lm-curve" viewBox="0 0 ${Wd} ${H}" role="img" aria-label="${esc(x.label)}: confidence in your own normal rises with days of data; ${Math.round(x.conf * 100)}% now">
      <line class="lm-gl" x1="${P}" x2="${Wd - P}" y1="${Y(0.8)}" y2="${Y(0.8)}"/><path class="lm-cv" d="${x.curve.map(([n, v], i) => `${i ? 'L' : 'M'}${X(n).toFixed(1)},${Y(v).toFixed(1)}`).join('')}"/>
      <circle class="lm-now" cx="${X(now)}" cy="${Y(x.conf)}" r="5"/></svg>`;
  }
  function modelTab(s) {
    const m = model(s);
    return `<section class="card lm-stage"><div class="card-h"><h2>Stage ${m.stage}: ${STAGES[m.stage][0]}</h2><span class="muted small">${m.days} days of data · ${m.labN} lab markers · record ${m.rec}%</span></div>
        <ol class="lm-ladder">${STAGES.map(([t, d], i) => `<li class="${i < m.stage ? 'past' : i === m.stage ? 'now' : ''}"><span class="lm-n num">${i}</span><b>${t}</b><span class="small muted">${esc(d)}</span></li>`).join('')}</ol></section>
      <section class="card"><div class="card-h"><h2>Your baselines</h2><span class="muted small">Grey: people like you. Blue: Myo’s estimate for you now (95% range).</span></div>
        <ul class="lm-sigs">${m.sig.map((x) => `<li><div class="lm-sh"><b>${esc(x.label)}</b>${pill(x.level === 'Personal' ? 'good' : x.level === 'Learning' ? 'warn' : 'muted', `${x.level} · ${Math.round(x.conf * 100)}%`)}</div>
          ${bar(x)}<p class="small muted">${x.n ? `${x.n} ${x.test ? 'result' : 'day'}${x.n === 1 ? '' : 's'}${x.test ? ' so far' : ' of data'}. Your estimate ${fmt(x.mu, x.dp)}${esc(x.unit ? ` ${x.unit}` : '')}${x.own ? `; your ${x.test ? 'results' : 'days'} usually run ${fmt(x.own.m - x.own.sd, x.dp)}–${fmt(x.own.m + x.own.sd, x.dp)}` : ''}.` : `No data yet: Myo uses ${fmt(x.mu0, x.dp)}${esc(x.unit ? ` ${x.unit}` : '')} from people like you.`}</p></li>`).join('')}</ul>
        <p class="fine">Each estimate blends the population’s value with your days, weighted by how noisy that signal is from day to day; the percentage also needs about two weeks of days (or 14 results for a test) to know your usual spread. Over 80%, Myo judges your days against your own normal.</p></section>
      <div class="grid g-2">
        <section class="card"><div class="card-h"><h2>How fast Myo learns you</h2><span class="muted small">Confidence in your own normal, by days of data</span></div>
          <div class="lm-curves">${m.sig.filter((x) => ['hrv', 'sleepH', 'mood'].includes(x.k)).map((x) => `<figure><figcaption class="small"><b>${esc(x.label)}</b> · ${Math.round(x.conf * 100)}% now</figcaption>${curve(x)}</figure>`).join('')}</div>
          <p class="fine">The dashed line is 80%. Myo needs your average and your usual spread, so every signal takes about two weeks; noisier ones like mood take longer.</p></section>
        <section class="card"><div class="card-h"><h2>What would teach Myo most</h2></div>
          ${m.next.length ? `<ol class="lm-next">${m.next.map(([t, d, r]) => `<li><a href="#${r}"><b>${esc(t)}</b></a><span class="small muted">${esc(d)}</span></li>`).join('')}</ol>` : '<p class="small">Myo has a full picture. Keep retesting to stay adaptive.</p>'}</section>
      </div>
      <div class="grid g-2">
        <section class="card"><div class="card-h"><h2>Patterns learned</h2><span class="muted small">From Insights, |ρ| ≥ 0.3 and p &lt; 0.05</span></div>
          ${m.patterns.length ? `<ul class="lm-list">${m.patterns.slice(0, 6).map((p) => `<li><b>${esc(OS.insights.M.find((x) => x[0] === p.a)[1])} → ${p.lag ? 'next day’s ' : ''}${esc(OS.insights.M.find((x) => x[0] === p.b)[1])}</b><span class="small muted">${p.r > 0 ? 'Move together' : 'Move in opposite directions'} · ρ ${p.r.toFixed(2)} over ${p.n} days</span></li>`).join('')}</ul>` : '<p class="small muted">Needs 14+ days with two or more signals.</p>'}</section>
        <section class="card"><div class="card-h"><h2>Responses learned</h2><span class="muted small">Experiments, and 14 days before and after each action</span></div>
          ${m.responses.length ? `<ul class="lm-list">${m.responses.map((r) => `<li><b>${esc(r.name)}</b><span class="small muted">${esc(r.src)} · ${esc(r.metric)} ${r.diff >= 0 ? '+' : ''}${fmt(r.diff, 1)} (effect size ${fmt(r.d, 2)})${r.clear ? ' · clear result' : ' · association, not proof'}</span></li>`).join('')}</ul>` : '<p class="small muted">None yet. Finish an experiment, or add Optimize actions and give them two weeks.</p>'}</section>
      </div>
      <section class="card"><div class="card-h"><h2>Lab set points</h2><span class="muted small">Two results give a trend; three give your own normal</span></div>
        ${m.labs.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Marker</th><th>Results</th><th>Your average</th><th>Trend a year</th></tr></thead><tbody>${m.labs.slice(0, 24).map((l) => `<tr><td>${esc(l.name)}</td><td>${l.n}</td><td>${l.n >= 3 ? `${fmt(l.mean, 1)} ± ${fmt(l.sd, 1)} ${esc(l.unit)}` : '<span class="muted small">needs 3</span>'}</td><td>${l.slope != null ? `${l.slope >= 0 ? '+' : ''}${fmt(l.slope, 1)} ${esc(l.unit)}` : '–'}</td></tr>`).join('')}</tbody></table></div>` : '<p class="small muted">No lab results yet.</p>'}</section>`;
  }
  const LAYERS = [
    ['1', 'Inputs', 'Health record, labs, wearables, sensors, scans, check-ins, partners (Ingest API)', 'record'],
    ['2', 'Member state', 'One private record: values, history, context, consent', 'profile'],
    ['3', 'Learning', 'Population priors → personal baselines, set points, patterns, responses', 'learning'],
    ['4', 'Decisions', 'Scores, red flags, goal processes, evidence-graded levers', 'optimize'],
    ['5', 'Actions', 'Today’s protocol, Ask Myo, care and calendar', 'today'],
    ['6', 'Outcomes', 'Retests, adherence, experiments, how you feel', 'insights']
  ];
  function archTab() {
    return `<section class="card"><div class="card-h"><h2>Myo OS as a progressive learning system</h2><span class="muted small">Every loop teaches it more about one person</span></div>
        <div class="lm-guard" role="note"><b>Guardrails on every layer</b><span>Red flags pause the loop · no diagnosis · no medicine or hormone dosing · photos and scans stay on the device · member-owned data</span></div>
        <ol class="lm-flow">${LAYERS.map(([n, t, d, r]) => `<li><a href="#${r}"><span class="lm-fn num">${n}</span><b>${t}</b><span class="small muted">${esc(d)}</span></a></li>`).join('')}</ol>
        <p class="lm-loop small">${icon('rotate', 16)} Outcomes feed back into Learning: each retest, experiment and week of data moves the member up the stages.</p>
        <div class="lm-guard lm-people" role="note"><b>People in the loop</b><span>The member decides · coaches and clinicians review cases and sign off · Myo AI drafts inside fixed limits</span></div></section>
      <div class="grid g-2">
        <section class="card"><div class="card-h"><h2>The five stages</h2></div><ol class="lm-ladder">${STAGES.map(([t, d], i) => `<li><span class="lm-n num">${i}</span><b>${t}</b><span class="small muted">${esc(d)}</span></li>`).join('')}</ol></section>
        <section class="card"><div class="card-h"><h2>How learning works here</h2></div>
          <ul class="lm-list">
            <li><b>Personal baselines</b><span class="small muted">A Bayesian update per signal: the population prior, weighted against your days by each signal’s day-to-day noise.</span></li>
            <li><b>Set points and trends</b><span class="small muted">Your own average and spread for each marker after three results; slope per year after two.</span></li>
            <li><b>Patterns</b><span class="small muted">Rank correlations between your signals, same day and next day, kept only when strong and significant.</span></li>
            <li><b>Responses</b><span class="small muted">N-of-1 experiments with effect sizes and bootstrap intervals; before-and-after windows for each action.</span></li>
            <li><b>Decisions</b><span class="small muted">Goal processes rank actions by goal fit × evidence × what your own data says; safety gates come first.</span></li>
            <li><b>On the device</b><span class="small muted">All of this runs in the app on your own record. Nothing is sent to train a shared model.</span></li>
          </ul></section></div>`;
  }

  OS.register('learning', {
    title: 'Learning model', icon: 'model',
    render(s) {
      return `${OS.ui.head('Population → personal → adaptive', 'Learning model', 'How Myo OS learns you over time: what it knows about you now, how sure it is, and what would teach it most.')}
        <div class="lm bc fl"><div class="row lm-top"><div class="seg kt-tabs" role="tablist" aria-label="Learning model">${[['model', 'Your model'], ['arch', 'Architecture']].map(([k, l]) => `<button role="tab" aria-selected="${LM.tab === k}" data-act="lm-tab" data-t="${k}">${l}</button>`).join('')}</div>
          <a class="btn ghost sm" href="#engine">Self-learning engine</a>${LM.tab === 'model' ? `<button class="btn ghost sm" data-act="lm-example">${LM.example ? 'Back to your data' : 'See a member with 60 days of data'}</button>` : ''}</div>
          ${LM.example && LM.tab === 'model' ? '<p class="small muted">Example daily data, not saved and not yours.</p>' : ''}
          ${LM.tab === 'arch' ? archTab() : modelTab(s)}</div>`;
    }
  });
  OS.act('lm-tab', (el) => { LM.tab = el.dataset.t === 'arch' ? 'arch' : 'model'; OS.render(); });
  OS.act('lm-example', () => { LM.example = !LM.example; OS.render(); });

  // Today's "next steps": up to three, from the record, the goal process and what would teach Myo most
  function nextSteps(s) {
    const out = [], rec = OS.record ? OS.record.completeness(s).pct : 100, O = s.optimize || {};
    if (rec < 60) out.push(['record', 'Fill in your Health record', `${rec}% complete. History, hormones and the exposome make every plan more personal.`]);
    if (!O.goals || !O.goals.length) out.push(['optimize', 'Pick a goal', 'Myo builds a 12-week process for it from your own data.']);
    else if (OS.optimize) { try { const P = OS.optimize.plan(s), ph = P.phases[P.phaseIdx], miss = ph && ph[2].filter((a) => !(s.customProtocol || []).some((x) => x.id === `opt-${a.id}`)); if (O.start && miss && miss.length) out.push(['optimize', `Add this phase’s ${miss.length} action${miss.length > 1 ? 's' : ''}`, `${ph[0]}: ${miss[0].t}.`]); else if (!O.start) out.push(['optimize', 'Start your 12 weeks', 'Starting records today’s measures as your baseline.']); } catch { /* skip */ } }
    try { model(s).next.forEach(([t, d, r]) => { if (out.length < 3 && !out.some((x) => x[0] === r)) out.push([r, t, d]); }); } catch { /* skip */ }
    return out.slice(0, 3);
  }
  function nextCard(s) {
    const N = nextSteps(s); if (!N.length) return '';
    return `<section class="card nx" aria-label="Your next steps"><div class="card-h"><h2>Your next steps</h2><a class="link small" href="#learning">Why these</a></div>
      <ol class="nx-list">${N.map(([r, t, d], i) => `<li><a href="#${r}"><span class="nx-n num">${i + 1}</span><span><b>${esc(t)}</b><span class="small muted block">${esc(d)}</span></span></a></li>`).join('')}</ol></section>`;
  }

  OS.learning = { model, posterior, SIG, STAGES, LAYERS, nextSteps, nextCard,
    baseline(s, k) { const x = model(s).sig.find((y) => y.k === k); return x ? { mean: x.mu, sd: x.sd, share: x.share } : null; },
    status(s) { try { const m = model(s); return [`Stage ${m.stage}: ${STAGES[m.stage][0]}`, m.stage >= 3 ? 'good' : m.stage ? 'warn' : 'muted']; } catch { return ['How Myo learns you', 'muted']; } } };
})();
