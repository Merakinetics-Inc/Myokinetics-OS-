/* ═══ MYO — DOES IT WORK? Personal protocol tracking: before against during (and after), inside and out ═══
   Lives as the fourth tab of Insights (js/insights.js) and reuses its daily table and bootstrap interval.
   Protocol  · anything the member runs: a medicine or supplement, a training block, red light, StemWave, recovery,
               sleep, diet or a custom change. Start date, optional end date, baseline length, measures to watch,
               and an optional 1–10 "how I feel" rating. Saved with the record (s.insights.protocols). A supplement on
               the Kitchen list can be linked: its ticked days give adherence and a taken-versus-missed comparison.
   Measures  · internal: HRV, resting heart rate, camera or strap pulse, sleep, readiness, body fat, Doppler peak
               velocity, lab results (before and after pairs). External: training volume, steps, weight, pain,
               mood, energy, stress, symptoms, the member's own rating.
   Analysis  · baseline block before the start, "during" block, and an "after" block once it ends (A-B-A).
               Difference of means, a bootstrap 90% interval, Cohen's d, days with data. A change is clear when the
               interval excludes zero and |d| ≥ 0.5 (the same rule as Experiments).
   Verdict   · likely helping, no clear change, likely worse, or not enough data yet, with confounders (other protocols
               that changed near the start, illness, travel, training load, missing days) and what would make it stronger.
   Personal tracking, not medical proof. Myo never tells anyone to start, stop or change a medicine. */
(function () {
  'use strict';
  const { esc, icon, pill, clamp, dayKey, addDays, fmtDate, uid } = OS;
  const PR = { sel: null, metric: null, form: false, demo: false };
  const DAY = 864e5;
  const KINDS = {
    med: ['Medicine', ['hrv', 'rhr', 'sleepH', 'mood', 'energy', 'sym'], true],
    supp: ['Supplement', ['hrv', 'sleepQ', 'energy', 'mood'], true],
    training: ['Training block', ['vol', 'rhr', 'hrv', 'weight', 'bf', 'energy'], false],
    redlight: ['Red light therapy', ['pain', 'sleepQ', 'hrv', 'energy', 'mood'], false],
    wave: ['StemWave or shockwave', ['pain', 'steps', 'mood'], false],
    recovery: ['Recovery (sauna, cold, massage…)', ['hrv', 'rhr', 'sleepQ', 'pain', 'energy'], false],
    practice: ['Mind-body practice (meditation, yoga, breath)', ['stress', 'mood', 'sleepQ', 'hrv', 'rhr'], false],
    mindset: ['Mindset training (belief tests, if-then plans)', ['stress', 'mood', 'energy', 'feel'], false],
    gut: ['Lower-FODMAP eating or a food challenge', ['gut', 'mood', 'energy', 'sleepQ'], false],
    sleep: ['Sleep change', ['sleepH', 'sleepQ', 'hrv', 'mood', 'energy'], false],
    diet: ['Diet change', ['weight', 'bf', 'energy', 'mood'], true],
    custom: ['Something else', ['hrv', 'sleepQ', 'mood', 'energy'], false]
  };
  // key, label, unit, better direction, decimals, inside or outside
  const MX = [
    ['hrv', 'HRV', 'ms', 'up', 0, 'in'], ['rhr', 'Resting heart rate', 'bpm', 'down', 0, 'in'], ['pulse', 'Pulse (camera or strap)', 'bpm', 'down', 0, 'in'],
    ['sleepH', 'Sleep', 'h', 'up', 1, 'in'], ['sleepQ', 'Sleep quality', '/5', 'up', 1, 'in'], ['ready', 'Readiness', '', 'up', 0, 'in'],
    ['bf', 'Body fat', '%', 'down', 1, 'in'], ['psv', 'Doppler peak velocity', 'cm/s', null, 0, 'in'],
    ['vol', 'Training volume', 'kg', 'up', 0, 'ex'], ['steps', 'Steps', '', 'up', 0, 'ex'], ['weight', 'Weight', 'kg', null, 1, 'ex'], ['pain', 'Pain', '/10', 'down', 1, 'ex'],
    ['mood', 'Mood', '/5', 'up', 1, 'ex'], ['energy', 'Energy', '/5', 'up', 1, 'ex'], ['stress', 'Stress', '/5', 'down', 1, 'ex'], ['sym', 'Symptoms logged', '', 'down', 0, 'ex'],
    ['feel', 'How I feel (my rating)', '/10', 'up', 1, 'ex']
  ];
  const mx = (k) => MX.find((m) => m[0] === k) || [k, k, '', null, 1, 'ex'];
  const fmt = (k, v) => (v == null || !Number.isFinite(v) ? '—' : (Math.round(v * 10 ** mx(k)[4]) / 10 ** mx(k)[4]).toLocaleString());
  const mean = (a) => a.reduce((x, y) => x + y, 0) / (a.length || 1);
  const sd = (a) => { const m = mean(a); return Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / Math.max(1, a.length - 1)); };
  const dk = (d) => dayKey(d), at = (k) => new Date(`${k}T12:00:00`), plus = (k, n) => dk(addDays(at(k), n));
  const span = (a, b) => Math.round((at(b) - at(a)) / DAY);
  const names = (rs) => { const n = rs.map((r, i) => { const t = mx(r.k)[1]; return i ? t.charAt(0).toLowerCase() + t.slice(1) : t; }).map((t) => t.replace(/^hRV/, 'HRV')); return n.length > 1 ? `${n.slice(0, -1).join(', ')} and ${n[n.length - 1]}` : n[0] || ''; };

  /* ── the daily table: Insights' table plus the measures this tool adds ── */
  function daily(s) {
    const D = JSON.parse(JSON.stringify(OS.insights ? OS.insights.daily(s) : {}));
    const put = (d, k, v, avg) => { if (!d || v == null || !Number.isFinite(+v)) return; const key = String(d).slice(0, 10), r = (D[key] = D[key] || {}); if (avg && r[k] != null) { r['_' + k] = (r['_' + k] || 1) + 1; r[k] += (+v - r[k]) / r['_' + k]; } else r[k] = +v; };
    // pulse (camera and live sensors) and pain (surgery recovery and rehab logs) now come from Insights' table
    ((s.flow && s.flow.log) || []).forEach((r) => put(r.at, 'psv', r.psv, true));
    ((s.bodycomp && s.bodycomp.scans) || []).forEach((x) => put(x.d, 'weight', x.w));
    // body fat from one device only: two machines can differ by more than a real change
    if (OS.bodycomp) { const all = ((s.bodycomp && s.bodycomp.scans) || []).slice().sort((a, b) => a.d.localeCompare(b.d)), bia = OS.bodycomp.oneDevice(all.filter((x) => x.kind === 'bia')); (bia.length > 1 ? bia : OS.bodycomp.oneDevice(all)).forEach((x) => put(x.d, 'bf', x.bf)); }
    ((s.wave && s.wave.sessions) || []).forEach((r) => { put(r.d, 'pain', r.before, true); if (r.after != null && r.d) put(plus(String(r.d).slice(0, 10), 1), 'pain', r.after, true); });
    return D;
  }
  function ctxOf(s) {
    return { D: daily(s), protocols: (s.insights && s.insights.protocols) || [], exps: (s.insights && s.insights.exps) || [], symptoms: s.symptoms || [], events: s.events || [], markers: s.markers || [], supps: OS.kitchen && OS.kitchen.taken ? OS.kitchen.taken(s) : [], today: dk(new Date()), demo: false };
  }

  /* ── analysis ── */
  function blocks(p, today) {
    const aEnd = plus(p.start, -1), aStart = plus(p.start, -p.base), bEnd = p.end && p.end < today ? p.end : today;
    const c = p.end && p.end < today ? [plus(p.end, 1), [plus(p.end, 14), today].sort()[0]] : null;
    return { A: [aStart, aEnd], B: [p.start, bEnd], C: c && c[0] <= c[1] ? c : null };
  }
  const valsIn = (C, p, k, [a, b]) => { const out = []; if (!a || a > b) return out; for (let d = a; d <= b; d = plus(d, 1)) { const v = k === 'feel' ? (p.ratings || {})[d] : C.D[d] && C.D[d][k]; if (v != null && Number.isFinite(+v)) out.push([d, +v]); } return out; };
  function metric(C, p, k, BL) {
    const A = valsIn(C, p, k, BL.A), B = valsIn(C, p, k, BL.B), Cc = BL.C ? valsIn(C, p, k, BL.C) : [];
    const la = span(BL.A[0], BL.A[1]) + 1, lb = Math.max(1, span(BL.B[0], BL.B[1]) + 1);
    const r = { k, A, B, C: Cc, covA: A.length / la, covB: B.length / lb, ready: A.length >= 5 && B.length >= 5 };
    if (!r.ready) return r;
    const a = A.map((x) => x[1]), b = B.map((x) => x[1]), ma = mean(a), diff = mean(b) - ma;
    const pooled = Math.sqrt(((a.length - 1) * sd(a) ** 2 + (b.length - 1) * sd(b) ** 2) / (a.length + b.length - 2)) || 1;
    const ci = OS.insights ? OS.insights.bootCI(a, b) : [diff, diff], dir = mx(k)[3], d = diff / pooled;
    const clear = (ci[0] > 0 || ci[1] < 0) && Math.abs(d) >= 0.5, sign = dir === 'down' ? -1 : 1;
    Object.assign(r, { ma, mb: mean(b), diff, ci, d, clear, better: !dir || !clear ? null : diff * sign > 0, base: Math.abs(ma) || 1 });
    if (Cc.length >= 5) { const mc = mean(Cc.map((x) => x[1])); r.mc = mc; r.back = clear && Math.abs(mc - ma) < Math.abs(r.mb - ma) * 0.5; }
    return r;
  }
  function labs(C, p) {
    if (!KINDS[p.kind] || !KINDS[p.kind][2]) return [];
    return C.markers.map((m) => { const h = (m.history || []).filter(([d, v]) => d && Number.isFinite(+v)).slice().sort((x, y) => x[0].localeCompare(y[0]));
      const before = h.filter(([d]) => d < p.start).pop(), after = h.filter(([d]) => d >= plus(p.start, 21)).pop();
      return before && after ? { m, before, after, pct: ((after[1] - before[1]) / (Math.abs(before[1]) || 1)) * 100 } : null; }).filter(Boolean).slice(0, 8);
  }
  // a protocol linked to a supplement on the Kitchen list: the days it was ticked as taken, from the start
  function adherence(C, p, BL) {
    const x = p.supp && (C.supps || []).find((q) => q.id === p.supp); if (!x) return null;
    const on = new Set(x.days.filter((d) => d >= BL.B[0] && d <= BL.B[1])), n = Math.max(1, span(BL.B[0], BL.B[1]) + 1);
    return { name: x.name, on, n, pct: on.size / n };
  }
  // during the block: days it was taken against days it wasn't, per measure (needs 5 of each). A pattern, not proof:
  // the days someone skips a supplement are not random (travel, illness, busy days).
  function onOff(C, p, BL, rows, AD) {
    if (!AD) return [];
    return rows.map((r) => { const on = r.B.filter(([d]) => AD.on.has(d)).map((x) => x[1]), off = r.B.filter(([d]) => !AD.on.has(d)).map((x) => x[1]);
      return on.length >= 5 && off.length >= 5 ? { k: r.k, on: mean(on), off: mean(off), nOn: on.length, nOff: off.length } : null; }).filter(Boolean);
  }
  function confounders(C, p, BL, rows) {
    const out = [], lo = plus(p.start, -14), hi = plus(p.start, 14), inWin = (d) => d && d >= lo && d <= hi, during = (d) => d >= BL.A[0] && d <= BL.B[1];
    C.protocols.filter((q) => q.id !== p.id).forEach((q) => {
      if (inWin(q.start)) out.push(['protocol', `${q.name} started ${Math.abs(span(p.start, q.start))} day${Math.abs(span(p.start, q.start)) === 1 ? '' : 's'} ${q.start < p.start ? 'before' : q.start > p.start ? 'after' : 'on the same day as'} this one.`]);
      else if (inWin(q.end)) out.push(['protocol', `${q.name} ended close to this one's start.`]);
    });
    C.exps.forEach((e) => { if (inWin(e.start)) out.push(['protocol', `The experiment "${e.name}" started close to this one.`]); });
    const ill = C.symptoms.filter((x) => during(String(x.at).slice(0, 10)) && /fever|cough|cold|nausea/i.test(x.sym));
    if (ill.length) out.push(['illness', `${ill.length} illness symptom${ill.length > 1 ? 's' : ''} logged (${[...new Set(ill.map((x) => x.sym.toLowerCase()))].slice(0, 2).join(', ')}). Being unwell moves HRV, heart rate, sleep and mood.`]);
    const trav = C.events.filter((e) => during(String(e.at).slice(0, 10)) && /travel|flight|flew|trip|jet ?lag|time ?zone/i.test(`${e.title || ''} ${e.text || ''}`));
    if (trav.length) out.push(['travel', `Travel noted in your log book (${fmtDate(String(trav[0].at).slice(0, 10))}). Travel and time-zone changes disturb sleep and heart measures.`]);
    if (p.kind !== 'training') { const v = rows.find((r) => r.k === 'vol') || metric(C, p, 'vol', BL); if (v.ready && Math.abs(v.diff) / (v.base || 1) > 0.3) out.push(['load', `Training volume ${v.diff > 0 ? 'rose' : 'fell'} by about ${Math.round((Math.abs(v.diff) / v.base) * 100)}% at the same time.`]); }
    const thin = rows.filter((r) => r.A.length + r.B.length > 0 && (r.covA < 0.6 || r.covB < 0.6)).map((r) => mx(r.k)[1]);
    if (thin.length) out.push(['missing', `Data is missing on many days for ${thin.slice(0, 3).join(', ').toLowerCase()}${thin.length > 3 ? ' and more' : ''}.`]);
    const AD = adherence(C, p, BL);
    if (AD) out.push(['dose', AD.pct >= 0.8 ? `Taken on ${AD.on.size} of ${AD.n} days since the start, from your Kitchen log.` : `Taken on only ${AD.on.size} of ${AD.n} days since the start (Kitchen log). Missed days weaken the comparison.`]);
    else if (p.kind === 'med' || p.kind === 'supp') out.push(['dose', 'Dose changes and missed doses are not tracked here. Note them in the log book so they show up.']);
    return out;
  }
  function verdict(p, rows, conf, BL) {
    const med = p.kind === 'med', ready = rows.filter((r) => r.ready && mx(r.k)[3]), good = ready.filter((r) => r.better === true), bad = ready.filter((r) => r.better === false);
    const baseDays = span(BL.A[0], BL.A[1]) + 1, durDays = span(BL.B[0], BL.B[1]) + 1;
    let v;
    if (!ready.length || durDays < 7) v = ['nodata', 'Not enough data yet', 'muted', durDays < 7 ? `It has been running ${Math.max(0, durDays)} day${durDays === 1 ? '' : 's'}. Give it at least 2 weeks.` : 'None of the chosen measures has 5 days of data in both the baseline and the "during" block.'];
    else if (good.length && !bad.length) v = ['help', 'Likely helping', 'good', `${names(good)} moved in the good direction by more than day-to-day noise.`];
    else if (bad.length && !good.length) v = ['worse', 'Likely worse', 'bad', `${names(bad)} moved in the wrong direction by more than day-to-day noise.`];
    else if (good.length && bad.length) v = ['none', 'No clear change', 'warn', `Mixed: ${names(good)} improved, but ${names(bad).replace(/^(?!HRV)./, (c) => c.toLowerCase())} got worse.`];
    else v = ['none', 'No clear change', 'warn', 'The differences are within your normal day-to-day variation so far.'];
    const tips = [];
    if (baseDays < 14) tips.push('A longer baseline: 14 days or more before a start makes the comparison much fairer.');
    if (rows.some((r) => r.A.length + r.B.length && (r.covA < 0.6 || r.covB < 0.6))) tips.push('More days with data: wear your ring or strap nightly and check in each day.');
    if (v[0] !== 'nodata' && durDays < 28) tips.push('More time: 4 weeks or more evens out good and bad weeks.');
    if (conf.some((c) => c[0] === 'protocol' || c[0] === 'load')) tips.push('Change one thing at a time, and keep training and other protocols steady while you test.');
    if (med) tips.push('Bring this chart to your clinician, and ask whether a lab retest would show the effect. Myo never suggests starting, stopping or changing a medicine.');
    else if (!BL.C && v[0] !== 'nodata') tips.push('An A-B-A test: pause it for 2 weeks after this block. If the measures drift back, that is a stronger sign it was the cause.');
    if (!med && KINDS[p.kind] && KINDS[p.kind][2]) tips.push('A lab retest 8 to 12 weeks in, compared with a result from before you started.');
    if (!rows.some((r) => r.k === 'feel')) tips.push('Rate how you feel each day (1 to 10) so your own sense counts as a measure too.');
    const back = rows.filter((r) => r.back);
    return { k: v[0], label: v[1], tone: v[2], why: v[3], tips, back, lower: conf.some((c) => ['protocol', 'illness', 'travel', 'load'].includes(c[0])) };
  }
  function analyse(C, p) {
    const BL = blocks(p, C.today), keys = (p.metrics && p.metrics.length ? p.metrics : KINDS[p.kind][1]).concat(p.rate ? ['feel'] : []);
    const rows = [...new Set(keys)].map((k) => metric(C, p, k, BL)), conf = confounders(C, p, BL, rows), AD = adherence(C, p, BL);
    return { BL, rows, conf, labs: labs(C, p), v: verdict(p, rows, conf, BL), ad: AD, onoff: onOff(C, p, BL, rows, AD) };
  }

  /* ── pictures ── */
  // forest plot: each measure's change as % of its baseline, 90% interval, right is better
  function forest(R) {
    const rows = R.rows.filter((r) => r.ready); if (!rows.length) return '';
    const pts = rows.map((r) => { const dir = mx(r.k)[3], s = dir === 'down' ? -1 : 1, f = (x) => (x / r.base) * 100 * s; return { r, dir, c: f(r.diff), lo: Math.min(f(r.ci[0]), f(r.ci[1])), hi: Math.max(f(r.ci[0]), f(r.ci[1])) }; });
    const M = clamp(Math.ceil(Math.max(10, ...pts.map((x) => Math.max(Math.abs(x.lo), Math.abs(x.hi)))) / 10) * 10, 10, 80);
    const W = 560, L = 170, Rr = 70, rh = 30, T = 26, H = T + pts.length * rh + 24, X = (v) => L + ((clamp(v, -M, M) + M) / (2 * M)) * (W - L - Rr);
    return `<figure class="pf-forest"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Change in each measure against your baseline, with 90% intervals. Right of the centre line is better.">
      <text class="pf-ax" x="${X(-M)}" y="14">${-M}% worse</text><text class="pf-ax" x="${X(0)}" y="14" text-anchor="middle">no change</text><text class="pf-ax" x="${X(M)}" y="14" text-anchor="end">better +${M}%</text>
      <line class="pf-zero" x1="${X(0)}" x2="${X(0)}" y1="${T - 6}" y2="${H - 20}"/>
      ${pts.map((x, i) => { const y = T + i * rh + rh / 2, cls = !x.dir ? 'neu' : x.r.clear ? (x.r.better ? 'good' : 'bad') : 'unc';
        return `<g class="pf-row ${cls}"><text class="pf-lab" x="${L - 10}" y="${y + 4}" text-anchor="end">${esc(mx(x.r.k)[1])}${x.dir ? '' : ' *'}</text>
          <line class="pf-ci" x1="${X(x.lo).toFixed(1)}" x2="${X(x.hi).toFixed(1)}" y1="${y}" y2="${y}"/><circle class="pf-pt" cx="${X(x.c).toFixed(1)}" cy="${y}" r="6"><title>${esc(mx(x.r.k)[1])}: ${x.c > 0 ? '+' : ''}${x.c.toFixed(0)}% (90% interval ${x.lo.toFixed(0)}% to ${x.hi.toFixed(0)}%), d ${x.r.d.toFixed(2)}</title></circle>
          <text class="pf-val" x="${W - Rr + 8}" y="${y + 4}">${x.c > 0 ? '+' : ''}${x.c.toFixed(0)}%</text></g>`; }).join('')}
      <text class="pf-ax" x="${L}" y="${H - 4}">Dot: average change · bar: 90% interval${pts.some((x) => !x.dir) ? ' · * no good direction, shown as up = right' : ''}</text></svg></figure>`;
  }
  // daily chart for one measure: baseline, during and after shaded, block averages drawn
  function timeline(R, k, p) {
    const r = R.rows.find((x) => x.k === k); if (!r) return '';
    const all = r.A.concat(r.B, r.C); if (!all.length) return `<p class="small muted">No ${esc(mx(k)[1].toLowerCase())} data around this protocol yet.</p>`;
    const d0 = R.BL.A[0], d1 = (R.BL.C ? R.BL.C[1] : R.BL.B[1]), n = Math.max(1, span(d0, d1));
    const vs = all.map((x) => x[1]), lo = Math.min(...vs), hi = Math.max(...vs), pad = (hi - lo) * 0.15 || 1;
    const W = 640, H = 210, L = 44, Rr = 10, T = 22, B = 26, X = (d) => L + (span(d0, d) / n) * (W - L - Rr), Y = (v) => T + (1 - (v - lo + pad) / (hi - lo + 2 * pad)) * (H - T - B);
    const band = ([a, b], cls, label) => `<rect class="pf-band ${cls}" x="${X(a).toFixed(1)}" y="${T}" width="${Math.max(2, X(b) - X(a) + (W - L - Rr) / n).toFixed(1)}" height="${H - T - B}"/><text class="pf-ax" x="${(X(a) + 4).toFixed(1)}" y="${T - 6}">${label}</text>`;
    const avg = (pts, m, cls) => pts.length && m != null ? `<line class="pf-avg ${cls}" x1="${X(pts[0][0]).toFixed(1)}" x2="${X(pts[pts.length - 1][0]).toFixed(1)}" y1="${Y(m).toFixed(1)}" y2="${Y(m).toFixed(1)}"/>` : '';
    return `<figure class="pf-time"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(mx(k)[1])} each day: baseline, during${R.BL.C ? ' and after' : ''}">
      ${band(R.BL.A, 'a', 'Baseline')}${band(R.BL.B, 'b', 'During')}${R.BL.C ? band(R.BL.C, 'c', 'After') : ''}
      <text class="pf-ax" x="${L - 6}" y="${T + 8}" text-anchor="end">${fmt(k, hi)}</text><text class="pf-ax" x="${L - 6}" y="${H - B}" text-anchor="end">${fmt(k, lo)}</text>
      <text class="pf-ax" x="${L}" y="${H - 8}">${esc(fmtDate(d0))}</text><text class="pf-ax" x="${W - Rr}" y="${H - 8}" text-anchor="end">${esc(fmtDate(d1))}</text>
      ${avg(r.A, r.ready ? r.ma : mean(r.A.map((x) => x[1])), 'a')}${avg(r.B, r.ready ? r.mb : r.B.length ? mean(r.B.map((x) => x[1])) : null, 'b')}${avg(r.C, r.mc, 'c')}
      ${all.map(([d, v]) => `<circle class="pf-dot" cx="${X(d).toFixed(1)}" cy="${Y(v).toFixed(1)}" r="3.2"><title>${esc(fmtDate(d))}: ${fmt(k, v)} ${esc(mx(k)[2])}</title></circle>`).join('')}</svg>
      <figcaption class="fine">Each dot is a day. Lines are the average of each block${p && p.start ? `; the protocol started ${esc(fmtDate(p.start))}` : ''}.</figcaption></figure>`;
  }

  /* ── views ── */
  function card(C, p, demo) {
    const R = analyse(C, p), V = R.v, k = PR.metric && R.rows.some((r) => r.k === PR.metric) ? PR.metric : (R.rows.find((r) => r.ready) || R.rows[0] || {}).k;
    const durDays = Math.max(0, span(R.BL.B[0], R.BL.B[1]) + 1), med = p.kind === 'med';
    const grp = (g, t) => { const rs = R.rows.filter((r) => mx(r.k)[5] === g); return rs.length ? `<h3 class="pf-h3">${t}</h3><ul class="pf-rows">${rs.map((r) => `<li><button type="button" class="pf-m ${r.k === k ? 'on' : ''}" aria-pressed="${r.k === k}" data-act="pf-metric" data-k="${r.k}"><span>${esc(mx(r.k)[1])}</span>
        <span class="num small">${r.ready ? `${fmt(r.k, r.ma)} → ${fmt(r.k, r.mb)}${mx(r.k)[2] ? ' ' + esc(mx(r.k)[2]) : ''}` : `${r.A.length} + ${r.B.length} days`}</span>
        ${r.ready ? pill(!mx(r.k)[3] ? 'muted' : r.clear ? (r.better ? 'good' : 'bad') : 'muted', !mx(r.k)[3] ? (r.clear ? 'Changed' : 'No clear change') : r.clear ? (r.better ? 'Better' : 'Worse') : 'No clear change') : pill('muted', 'Need 5 + 5 days')}</button></li>`).join('')}</ul>` : ''; };
    return `<section class="card pf-card"><div class="card-h"><div><span class="pf-eyebrow">${esc(KINDS[p.kind] ? KINDS[p.kind][0] : 'Protocol')}${demo ? ' · example' : ''}</span><h2>${esc(p.name)}</h2></div>${pill(V.tone, V.label)}</div>
        <p class="small muted">Started ${esc(fmtDate(p.start))}${p.end ? `, ended ${esc(fmtDate(p.end))}` : ', still running'} · ${p.base}-day baseline · ${durDays} day${durDays === 1 ? '' : 's'} during${R.BL.C ? ` · ${span(R.BL.C[0], R.BL.C[1]) + 1} days after` : ''}</p>
        ${med ? '<div class="banner"><b>About medicines.</b> This chart is for your own tracking and to share with your clinician. Myo never tells you to start, stop or change a medicine; talk to your prescriber about any of that.</div>' : ''}
        <div class="pf-verdict pf-${V.k}"><b>${esc(V.label)}.</b> ${esc(V.why)}${V.back.length ? ` When you paused, ${esc(V.back.map((r) => mx(r.k)[1].toLowerCase()).join(', '))} moved back toward baseline, which strengthens the case.` : ''}${V.lower && V.k !== 'nodata' ? ' Something else also changed in the same period, so treat this with more caution (see below).' : ''}</div>
        <div class="lb-tiles pf-tiles"><div><span>Baseline</span><b class="num">${span(R.BL.A[0], R.BL.A[1]) + 1}</b><em>days before the start</em></div><div><span>During</span><b class="num">${durDays}</b><em>days so far</em></div>
          <div><span>Measures with enough data</span><b class="num">${R.rows.filter((r) => r.ready).length} / ${R.rows.length}</b><em>5 days in each block</em></div><div><span>Clear changes</span><b class="num">${R.rows.filter((r) => r.clear).length}</b><em>beyond day-to-day noise</em></div></div>
        ${forest(R) || '<p class="small muted">The effect chart appears once a measure has 5 days of data before and during.</p>'}
        <div class="pf-split"><div>${grp('in', 'Inside the body')}${grp('ex', 'Outside: what you do and feel')}</div><div>${k ? timeline(R, k, p) : ''}</div></div>
        ${R.labs.length ? `<h3 class="pf-h3">Lab results before and after</h3><div class="tbl-wrap"><table class="tbl compact"><caption class="sr">Lab results before and after the start</caption><thead><tr><th scope="col">Marker</th><th scope="col">Before</th><th scope="col">After</th><th scope="col">Change</th></tr></thead><tbody>
          ${R.labs.map((x) => { const e = OS.markerEval ? OS.markerEval({ ...x.m, value: x.after[1] }) : null; return `<tr><th scope="row">${esc(x.m.name)}</th><td class="num">${esc(String(x.before[1]))} <span class="muted small">${esc(fmtDate(x.before[0]))}</span></td><td class="num">${esc(String(x.after[1]))} <span class="muted small">${esc(fmtDate(x.after[0]))}</span></td><td><span class="num">${x.pct > 0 ? '+' : ''}${x.pct.toFixed(0)}%</span> ${e ? pill(e.status, e.label) : ''}</td></tr>`; }).join('')}</tbody></table></div>
          <p class="fine">One result before and one after. Lab values vary from test to test, so small changes can be noise; a repeat test confirms a change.</p>` : ''}
        ${R.onoff.length ? `<h3 class="pf-h3">Days taken and days missed</h3><ul class="pf-rows pf-onoff">${R.onoff.map((x) => { const u = mx(x.k)[2] ? ` ${esc(mx(x.k)[2])}` : ''; return `<li><span>${esc(mx(x.k)[1])}</span><span class="num">${fmt(x.k, x.on)}${u} taken · ${fmt(x.k, x.off)}${u} missed</span><span class="muted small">${x.nOn} days taken, ${x.nOff} missed</span></li>`; }).join('')}</ul>
          <p class="fine">From your Kitchen log, during the "during" block. A pattern, not proof: days you skip a supplement often differ in other ways too (travel, illness, busy days).</p>` : ''}
        <h3 class="pf-h3">Other things that could explain it</h3>
        ${R.conf.length ? `<ul class="pf-conf">${R.conf.map(([t, x]) => `<li class="pf-c-${t}">${esc(x)}</li>`).join('')}</ul>` : '<p class="small">Nothing else obvious changed around the start. Things Myo can\'t see, such as stress at work or the season, can still play a part.</p>'}
        <h3 class="pf-h3">What would make it stronger</h3><ul class="pf-tips">${V.tips.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
        ${!demo && p.rate && (!p.end || p.end >= C.today) ? `<form class="row pf-rate" data-submit="pf-rate" data-id="${p.id}"><label>How do you feel today, 1 to 10? <input type="number" name="v" min="1" max="10" required value="${(p.ratings || {})[C.today] || ''}"></label><button class="btn sm">Save</button></form>` : ''}
        ${demo ? '' : `<div class="st-go">${!p.end ? `<button class="btn ghost sm" data-act="pf-end" data-id="${p.id}">Mark it ended today</button>` : ''}<button class="link small" data-act="pf-del" data-id="${p.id}">Delete</button></div>`}</section>`;
  }
  function form(s) {
    const today = dk(new Date()), sug = suggestions(s);
    return `<section class="card"><div class="card-h"><h2>Track a protocol</h2><button class="btn ghost sm" data-act="pf-form" data-v="0">Close</button></div>
      ${sug.length ? `<p class="small">Found in your logs: ${sug.map((x, i) => `<button type="button" class="chip-btn" data-act="pf-sug" data-i="${i}">${esc(x.name)} · from ${esc(fmtDate(x.start))}</button>`).join(' ')}</p>` : ''}
      <form class="lb-grid" data-submit="pf-new">
        <label class="lb-wide">What are you doing?<input name="name" maxlength="80" required placeholder="Red light, 10 min after training" value="${esc((PR.pre && PR.pre.name) || '')}"></label>
        <label>Kind<select name="kind">${Object.entries(KINDS).map(([k, x]) => `<option value="${k}" ${PR.pre && PR.pre.kind === k ? 'selected' : ''}>${esc(x[0])}</option>`).join('')}</select></label>
        <label>Started<input type="date" name="start" required value="${(PR.pre && PR.pre.start) || today}" max="${today}"></label>
        <label>Ended (leave empty if still going)<input type="date" name="end" max="${today}"></label>
        <label>Baseline days before the start<input type="number" name="base" min="7" max="90" value="21"></label>
        <fieldset class="lb-wide pf-pick"><legend>Measures to watch (leave all unticked for the usual ones for this kind)</legend>
          <div><b class="small">Inside</b>${MX.filter((m) => m[5] === 'in').map((m) => `<label class="pf-chk"><input type="checkbox" name="m" value="${m[0]}"> ${esc(m[1])}</label>`).join('')}</div>
          <div><b class="small">Outside</b>${MX.filter((m) => m[5] === 'ex' && m[0] !== 'feel').map((m) => `<label class="pf-chk"><input type="checkbox" name="m" value="${m[0]}"> ${esc(m[1])}</label>`).join('')}</div></fieldset>
        <label class="lb-wide pf-chk"><input type="checkbox" name="rate" checked> Ask me each day how I feel (1 to 10)</label>
        <div class="lb-wide"><button class="btn sm">${icon('plus', 14)} Start tracking</button></div></form>
      <p class="fine">Pick a start date in the past to look back at something you already began; Myo uses the days before it as the baseline. For medicines, record what your clinician prescribed; Myo doesn't advise on doses.</p></section>`;
  }
  // protocols Myo can see in the logs: recovery modalities and wave courses
  function suggestions(s) {
    const out = [], have = new Set(((s.insights && s.insights.protocols) || []).map((p) => p.name.toLowerCase()));
    const by = {}; ((s.recovery && s.recovery.logs) || []).forEach((r) => { (by[r.k] = by[r.k] || []).push(String(r.d).slice(0, 10)); });
    Object.entries(by).forEach(([k, ds]) => { if (ds.length < 3) return; const m = ((OS.recovery && OS.recovery.MODS) || []).find((x) => x.k === k), name = m ? m.name : k; ds.sort(); out.push({ name, kind: k === 'redlight' ? 'redlight' : 'recovery', start: ds[0] }); });
    const ws = ((s.wave && s.wave.sessions) || []).map((r) => String(r.d).slice(0, 10)).sort(); if (ws.length >= 2) out.push({ name: 'Wave therapy course', kind: 'wave', start: ws[0] });
    const linked = new Set(((s.insights && s.insights.protocols) || []).map((p) => p.supp).filter(Boolean));
    (OS.kitchen && OS.kitchen.taken ? OS.kitchen.taken(s) : []).forEach((x) => { if (x.days.length >= 3 && !linked.has(x.id)) out.push({ name: x.name, kind: 'supp', start: x.days[0], supp: x.id }); });
    return out.filter((x) => !have.has(x.name.toLowerCase())).slice(0, 5);
  }

  /* ── example: 56 days, red light from day 29, with a known effect on pain and sleep quality, and a trip ── */
  function demoCtx() {
    let seed = 11; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }, g = () => (rnd() + rnd() + rnd() - 1.5) / 0.5;
    const today = dk(new Date()), start = plus(today, -27), D = {};
    for (let i = -28; i <= 27; i++) {
      const d = plus(start, i), on = i >= 0, trip = i >= 10 && i <= 12;
      D[d] = { hrv: Math.round(58 + (on ? 2.5 : 0) - (trip ? 6 : 0) + g() * 5), rhr: Math.round(57 - (on ? 0.5 : 0) + (trip ? 3 : 0) + g() * 1.6), sleepQ: clamp(Math.round(3.1 + (on ? 0.6 : 0) - (trip ? 1 : 0) + g() * 0.6), 1, 5),
        pain: +clamp(5.2 - (on ? 1.8 * Math.min(1, i / 10) : 0) + g() * 0.8, 0, 10).toFixed(1), energy: clamp(Math.round(3.2 + (on ? 0.3 : 0) + g() * 0.7), 1, 5), mood: clamp(Math.round(3.4 + g() * 0.7), 1, 5), vol: rnd() < 0.5 ? Math.round(7000 + 3000 * rnd()) : 0 };
    }
    const ratings = {}; for (let i = -28; i <= 27; i++) ratings[plus(start, i)] = clamp(Math.round(5 + (i >= 0 ? 1.4 : 0) + g() * 1.1), 1, 10);
    const p = { id: 'demo', name: 'Red light, 10 minutes on sore muscles', kind: 'redlight', start, base: 28, rate: true, ratings, metrics: ['pain', 'sleepQ', 'hrv', 'rhr', 'energy', 'mood'] };
    return { C: { D, protocols: [p], exps: [], symptoms: [], events: [{ at: `${plus(start, 10)}T09:00:00`, title: 'Note', text: 'Flight to Lisbon, back Sunday' }], markers: [], today, demo: true }, p };
  }

  function render(s) {
    const C = ctxOf(s), list = C.protocols.slice().sort((a, b) => b.start.localeCompare(a.start));
    const showDemo = PR.demo || !list.length, sel = list.find((p) => p.id === PR.sel) || list[0];
    const head = `<section class="card pf-intro"><div class="card-h"><h2>Does it work?</h2><button class="btn sm" data-act="pf-form" data-v="1">${icon('plus', 14)} Track a protocol</button></div>
        <p class="small">Pick anything you do, from a supplement or a training block to red light, StemWave or a sleep change. Myo compares your measures inside the body and out, before and during (and after, if you pause), and says whether it is likely helping.</p>
        <p class="fine">Personal tracking, not medical proof. One person's numbers can't rule out everything else that changed. Myo never tells you to start, stop or change a medicine; take medicine questions to your clinician.</p></section>`;
    const tabs = list.length ? `<div class="pf-list" role="group" aria-label="Your protocols">${list.map((p) => { const v = analyse(C, p).v; return `<button type="button" class="chip-btn ${sel && sel.id === p.id && !PR.demo ? 'on' : ''}" aria-pressed="${!!(sel && sel.id === p.id && !PR.demo)}" data-act="pf-sel" data-id="${p.id}">${esc(p.name)} <span class="pf-dot-v pf-${v.k}" aria-label="${esc(v.label)}"></span></button>`; }).join('')}<button type="button" class="chip-btn ${PR.demo ? 'on' : ''}" aria-pressed="${PR.demo}" data-act="pf-demo">Example</button></div>` : '';
    let body;
    if (showDemo) { const X = demoCtx(); body = `<div class="banner warn" role="note"><b>Example data.</b> ${list.length ? '' : 'You are not tracking a protocol yet, so this is '}an invented member trying red light for 4 weeks after a 4-week baseline. It is not your data and is not saved.</div>${card(X.C, X.p, true)}`; }
    else body = card(C, sel, false);
    return `${head}${PR.form ? form(s) : ''}${tabs}${body}`;
  }

  const save = (fn) => OS.update((s) => { s.insights = s.insights || {}; s.insights.protocols = s.insights.protocols || []; fn(s.insights); });
  OS.act('pf-form', (el) => { PR.form = el.dataset.v === '1'; if (!PR.form) PR.pre = null; OS.render(); });
  OS.act('pf-sug', (el) => { PR.pre = suggestions(OS.state)[+el.dataset.i] || null; OS.render(); });
  OS.act('pf-new', (f) => {
    const E = f.elements, today = dk(new Date()), start = E.start.value, end = E.end.value || null;
    if (!E.name.value.trim() || !start) return;
    if (end && end < start) { OS.toast('The end date is before the start'); return; }
    const p = { id: uid(), name: E.name.value.trim().slice(0, 80), kind: KINDS[E.kind.value] ? E.kind.value : 'custom', start: start > today ? today : start, end, base: clamp(+E.base.value || 21, 7, 90), metrics: [...f.querySelectorAll('input[name="m"]:checked')].map((x) => x.value), rate: E.rate.checked, ratings: {} };
    if (PR.pre && PR.pre.supp && p.kind === 'supp') p.supp = PR.pre.supp;   // linked to the Kitchen list, so taken days count
    PR.form = false; PR.pre = null; PR.sel = p.id; PR.demo = false; PR.metric = null;
    save((X) => { X.protocols.push(p); });
    OS.logEvent('note', `Tracking started: ${p.name}`, `${KINDS[p.kind][0]} from ${p.start}`, { go: 'insights', src: 'manual' });
  });
  OS.act('pf-open', (el) => OS.proof.open(el.dataset.k));
  OS.act('pf-sel', (el) => { PR.sel = el.dataset.id; PR.demo = false; PR.metric = null; OS.render(); });
  OS.act('pf-demo', () => { PR.demo = !PR.demo; PR.metric = null; OS.render(); });
  OS.act('pf-metric', (el) => { PR.metric = el.dataset.k; OS.render(); });
  OS.act('pf-rate', (f) => { const v = clamp(+f.elements.v.value, 1, 10), id = f.dataset.id; save((X) => { const p = X.protocols.find((x) => x.id === id); if (p) { p.ratings = p.ratings || {}; p.ratings[dk(new Date())] = v; } }); OS.toast('Saved'); });
  OS.act('pf-end', (el) => { save((X) => { const p = X.protocols.find((x) => x.id === el.dataset.id); if (p) p.end = dk(new Date()); }); OS.toast('Marked as ended. Keep tracking for 2 weeks to see what happens after.'); });
  OS.act('pf-del', (el) => { if (!confirm('Delete this protocol and its ratings? Your other data stays.')) return; save((X) => { X.protocols = X.protocols.filter((p) => p.id !== el.dataset.id); }); PR.sel = null; });

  OS.proof = { render, analyse, daily, ctxOf, demoCtx, KINDS, MX, state: PR,
    open(kind) { PR.form = !!kind; PR.pre = kind ? { kind, name: '' } : null; if (OS.insights) OS.insights.state.tab = 'proof'; OS.go('insights'); },
    status(s) { const P = (s.insights && s.insights.protocols) || []; if (!P.length) return null; const C = ctxOf(s), h = P.filter((p) => analyse(C, p).v.k === 'help').length; return [`${P.length} protocol${P.length > 1 ? 's' : ''} tracked${h ? ` · ${h} likely helping` : ''}`, h ? 'good' : 'muted']; } };
})();
