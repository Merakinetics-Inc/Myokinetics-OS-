/* ═══ MYO — DIGESTION LAB: find the foods you digest well, with breath readings, symptoms and careful food challenges ═══
   Today   · log a meal (Myo spots the common FODMAP groups in what you type; you fix them), how your gut feels (bloating,
             pain, gas 0–3, stool form 1–7) and breath readings from any personal hydrogen breath tester (H₂ and CH₄ in
             ppm, typed or imported from a CSV). A 28-day symptom chart.
   Plan    · a safety check first (blood, weight loss, night symptoms, age, family history, fever, anaemia, eating
             disorders, pregnancy, coeliac testing); then the standard three phases: a week of baseline, 2–6 weeks
             lower in FODMAPs, then one group at a time over three days with rising amounts and breath readings at
             0, 60, 120 and 180 minutes, two or three washout days between groups. Symptoms decide; breath explains.
   Your map· each group as tolerated, tolerated in smaller amounts, or a trigger, from your challenges; and what Myo
             has learned from your logs (symptoms the day after a group vs days without; breath rise after meals).
   Science · how breath testing works, what a 20 ppm rise and 10 ppm methane mean in clinics, the FODMAP groups,
             the evidence, what Myo won't do, and 15 sources.
   Never a diagnosis: SIBO and intolerances are diagnosed by clinicians with standard tests. Myo never suggests
   medicines (antibiotics included) or supplements here. Data stays on this device (localStorage "myo-gut"). */
(function () {
  'use strict';
  const { esc, icon, pill, dayKey, addDays, fmtDate, clamp } = OS;
  const KEY = 'myo-gut';
  let MEM = null;
  const read = () => { if (MEM) return MEM; try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { return {}; } };
  const write = (d) => { try { localStorage.setItem(KEY, JSON.stringify(d)); MEM = null; } catch { MEM = d; } };
  const id = () => `g${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
  function data() { const d = read(); ['meals', 'syms', 'breath', 'ch'].forEach((k) => { d[k] = Array.isArray(d[k]) ? d[k] : []; }); d.tol = d.tol || {}; d.phase = d.phase || 'baseline'; return d; }
  const GT = { tab: 'today', mealG: null, safety: {}, msg: '' };
  const now = () => { const t = new Date(); return [dayKey(t), `${String(t.getHours()).padStart(2, '0')}:${String(t.getMinutes()).padStart(2, '0')}`]; };

  // FODMAP groups: [key, name, short, common sources (spotted in text), challenge food and three rising amounts]
  const G = [
    ['lactose', 'Lactose', 'Milk sugar', ['milk', 'yogurt', 'yoghurt', 'ice cream', 'custard', 'ricotta', 'cottage cheese', 'cream cheese', 'latte', 'cappuccino', 'milkshake', 'kefir'], 'Cow’s milk', ['½ cup (125 mL)', '1 cup (250 mL)', '1½ cups (375 mL)']],
    ['fructose', 'Fructose', 'Fruit sugar in excess', ['honey', 'mango', 'apple', 'pear', 'agave', 'asparagus', 'apple juice', 'fruit juice', 'high fructose', 'sugar snap', 'cherries'], 'Honey', ['1 teaspoon', '2 teaspoons', '1 tablespoon']],
    ['fructW', 'Fructans in wheat', 'Wheat, rye, barley', ['bread', 'toast', 'pasta', 'noodle', 'couscous', 'wheat', 'rye', 'barley', 'cracker', 'bagel', 'croissant', 'muffin', 'cereal', 'pizza', 'wrap', 'tortilla', 'bun', 'sandwich', 'pastry', 'cake', 'cookie', 'biscuit', 'naan', 'pita'], 'Wheat bread', ['½ slice', '1 slice', '2 slices']],
    ['fructO', 'Fructans in onion and garlic', 'Onion, garlic, leek', ['onion', 'garlic', 'shallot', 'leek', 'scallion', 'spring onion', 'chive bulb', 'garlic bread', 'aioli', 'salsa', 'curry', 'stock', 'broth', 'gravy'], 'Garlic', ['¼ clove', '½ clove', '1 clove']],
    ['gos', 'GOS', 'Beans and lentils', ['bean', 'beans', 'lentil', 'chickpea', 'hummus', 'falafel', 'dal', 'dahl', 'soy milk', 'edamame', 'pistachio', 'cashew'], 'Chickpeas (cooked)', ['¼ cup', '½ cup', '¾ cup']],
    ['sorbitol', 'Sorbitol', 'Stone fruit, avocado, sugar-free sweets', ['avocado', 'guacamole', 'peach', 'plum', 'prune', 'apricot', 'nectarine', 'blackberr', 'cherry', 'apple', 'pear', 'sugar-free', 'sugar free', 'sorbitol', 'chewing gum'], 'Avocado', ['⅛ of one', '¼ of one', '½ of one']],
    ['mannitol', 'Mannitol', 'Mushrooms, cauliflower', ['mushroom', 'cauliflower', 'celery', 'snow pea', 'watermelon', 'sweet potato', 'mannitol'], 'Button mushrooms', ['½ cup', '1 cup', '1½ cups']]
  ];
  const GK = G.map((g) => g[0]), gName = (k) => (G.find((g) => g[0] === k) || [k, k])[1];
  // lower-FODMAP versions that share a word with a high one; removed before matching so they don't flag
  // the first list also covers the word after it ("lactose-free milk", "almond milk latte", "sourdough toast")
  const SAFE_MOD = ['lactose-free', 'lactose free', 'almond milk', 'rice milk', 'coconut milk', 'macadamia milk', 'gluten-free', 'gluten free', 'sourdough', 'garlic-infused', 'garlic infused'], SAFE = ['green bean', 'spring onion greens', 'chives'];
  const reEsc = (w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  function spot(text) {
    let t = ` ${String(text || '').toLowerCase()} `;
    SAFE_MOD.forEach((w) => { t = t.replace(new RegExp(`${reEsc(w)}(\\s+[a-z]+)?`, 'g'), ' '); });
    SAFE.forEach((w) => { t = t.replace(new RegExp(`${reEsc(w)}[a-z]*`, 'g'), ' '); });
    return G.filter(([, , , src]) => src.some((w) => new RegExp(`\\b${reEsc(w)}`).test(t))).map((g) => g[0]);
  }
  const BRISTOL = ['', 'Separate hard lumps', 'Lumpy sausage', 'Sausage with cracks', 'Smooth, soft sausage', 'Soft blobs', 'Mushy, ragged', 'Watery'];
  const RED = [
    ['blood', 'Blood in your stool, or black, tarry stools'], ['weight', 'Weight loss you can’t explain'], ['night', 'Symptoms that wake you at night'],
    ['age', 'New gut symptoms, and you are 50 or older'], ['family', 'Family history of bowel cancer, coeliac disease or inflammatory bowel disease'],
    ['fever', 'Fever, vomiting that keeps coming back, or trouble swallowing'], ['anaemia', 'Low iron or anaemia on a blood test']
  ];
  const PHASES = [['baseline', 'Baseline', 'Eat as usual for a week and log meals, symptoms and breath. This is your starting point.'],
    ['reduce', 'Lower FODMAP', 'Two to six weeks lower in all seven groups. Stop early once symptoms settle: short is often enough. Not a forever diet.'],
    ['reintro', 'Bring back', 'One group at a time: three days of rising amounts, then two or three normal low-FODMAP days before the next group.'],
    ['personal', 'Your own diet', 'Eat everything you tolerate. Keep triggers in amounts that suit you, and re-test them every few months: tolerance changes.']];

  /* ── numbers ── */
  const symScore = (x) => (+x.bloat || 0) + (+x.pain || 0) + (+x.gas || 0);
  function daySym(d) { const m = {}; d.syms.forEach((x) => { (m[x.d] = m[x.d] || []).push(symScore(x)); }); const out = {}; Object.entries(m).forEach(([k, v]) => { out[k] = Math.max(...v); }); return out; }
  function safety(d, s) {
    const a = d.safety || {}, red = RED.filter(([k]) => a[k] === 'yes').map(([, t]) => t), age = +(s && s.profile && s.profile.age) || null;
    const rec = OS.procedure && OS.procedure.recovery && s ? OS.procedure.recovery(s) : null;
    return { done: RED.every(([k]) => a[k]) && a.ed && a.preg && a.coeliac, red, ed: a.ed === 'yes', preg: a.preg === 'yes', coeliac: a.coeliac, minor: age != null && age < 18, recovering: !!(rec && rec.phase === 'recovering'),
      ok: RED.every(([k]) => a[k] === 'no') && a.ed === 'no' && a.preg === 'no' && !(age != null && age < 18) && !(rec && rec.phase === 'recovering') };
  }
  function challengeResult(c) {
    const doses = c.doses || []; if (!doses.length) return null;
    const bad = doses.findIndex((x) => (x.sym || 0) >= 4 || (x.worst || 0) >= 2);
    const rise = Math.max(0, ...doses.map((x) => (x.peak != null && x.base != null ? x.peak - x.base : 0)));
    if (bad === 0 || bad === 1) return { s: 'trigger', amount: bad === 1 ? 0 : null, rise };
    if (bad === 2) return { s: 'some', amount: 1, rise };
    if (doses.length >= 3) return { s: 'ok', amount: 2, rise };
    return { s: 'testing', rise };
  }
  function learned(d) {
    const S = daySym(d), meals = {}; d.meals.forEach((m) => { (meals[m.d] = meals[m.d] || new Set()); (m.g || []).forEach((g) => meals[m.d].add(g)); });
    return G.map(([k, n]) => {
      const withG = [], without = [];
      Object.keys(meals).forEach((day) => { const next = dayKey(addDays(new Date(`${day}T12:00:00`), 1)), v = S[next] != null ? S[next] : S[day]; if (v == null) return; (meals[day].has(k) ? withG : without).push(v); });
      const avg = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : null);
      // breath: biggest rise within 4 h after a meal with the group, from the reading just before that meal
      const rises = []; d.meals.filter((m) => (m.g || []).includes(k)).forEach((m) => { const t0 = Date.parse(`${m.d}T${m.t || '12:00'}`); const B = d.breath.map((b) => [Date.parse(`${b.d}T${b.t || '12:00'}`), b]); const before = B.filter(([t]) => t <= t0 && t0 - t < 3 * 36e5).sort((a, b) => b[0] - a[0])[0], after = B.filter(([t]) => t > t0 && t - t0 <= 4 * 36e5); if (before && after.length) rises.push(Math.max(...after.map(([, b]) => b.h2)) - before[1].h2); });
      return { k, n, nWith: withG.length, nWithout: without.length, with: avg(withG), without: avg(without), diff: withG.length >= 5 && without.length >= 5 ? avg(withG) - avg(without) : null, rise: rises.length ? Math.max(...rises) : null, nRise: rises.length };
    });
  }
  function tolerance(d) { const out = {}; GK.forEach((k) => { const C = d.ch.filter((c) => c.g === k), last = C[C.length - 1], r = last && challengeResult(last); out[k] = r ? { ...r, at: last.start } : d.tol[k] ? { s: d.tol[k] } : { s: 'untested' }; }); return out; }

  /* ── views ── */
  const tolPill = (t) => ({ ok: pill('good', 'Tolerated'), some: pill('warn', 'Smaller amounts'), trigger: pill('bad', 'Trigger'), testing: pill('muted', 'Testing'), untested: pill('muted', 'Not tested') }[t.s] || pill('muted', 'Not tested'));
  function symChart(d) {
    const S = daySym(d), D = []; for (let i = 27; i >= 0; i--) { const k = dayKey(addDays(new Date(), -i)); D.push([k, S[k]]); }
    if (!D.some(([, v]) => v != null)) return '<p class="small muted">Log how your gut feels and a 28-day chart appears here.</p>';
    const W = 560, H = 120, L = 26, B = 20, bw = (W - L) / 28;
    return `<svg class="gt-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Worst gut symptom score each day, last 28 days, 0 to 9">
      ${[0, 3, 6, 9].map((v) => `<line class="en-gl" x1="${L}" x2="${W}" y1="${H - B - v * ((H - B - 8) / 9)}" y2="${H - B - v * ((H - B - 8) / 9)}"/><text class="en-ax" x="${L - 5}" y="${H - B - v * ((H - B - 8) / 9) + 4}" text-anchor="end">${v}</text>`).join('')}
      ${D.map(([k, v], i) => (v == null ? '' : `<rect class="gt-bar ${v >= 6 ? 'hi' : v >= 3 ? 'mid' : ''}" x="${(L + i * bw + 1).toFixed(1)}" y="${(H - B - Math.max(2, v * ((H - B - 8) / 9))).toFixed(1)}" width="${(bw - 2).toFixed(1)}" height="${Math.max(2, v * ((H - B - 8) / 9)).toFixed(1)}" rx="2"><title>${esc(fmtDate(k))}: ${v} of 9</title></rect>`)).join('')}
      <text class="en-ax" x="${L}" y="${H - 4}">${esc(fmtDate(D[0][0]))}</text><text class="en-ax" x="${W}" y="${H - 4}" text-anchor="end">Today</text></svg>
      <p class="fine">Worst score each day: bloating + pain + gas, each 0 to 3. Taller and darker is worse.</p>`;
  }
  function todayTab(s) {
    const d = data(), [today, tnow] = now(), todays = [...d.meals.filter((x) => x.d === today).map((x) => ['meal', x]), ...d.syms.filter((x) => x.d === today).map((x) => ['sym', x]), ...d.breath.filter((x) => x.d === today).map((x) => ['breath', x])].sort((a, b) => String(a[1].t).localeCompare(String(b[1].t)));
    const ph = PHASES.find((p) => p[0] === d.phase) || PHASES[0], sel = GT.mealG || [];
    return `<section class="card gt-phase"><div class="card-h"><h2>Phase: ${ph[1]}</h2><button class="btn ghost sm" data-act="gt-tab" data-t="plan">See the plan</button></div><p class="small">${ph[2]}</p></section>
      <div class="grid g-2">
        <section class="card"><div class="card-h"><h2>Log a meal</h2></div>
          <form data-submit="gt-meal"><label class="small" for="gt-mt">What did you eat?</label><textarea id="gt-mt" name="text" rows="2" maxlength="300" placeholder="Chicken wrap with garlic mayo, apple" data-change="gt-spot" required></textarea>
            <div class="small muted" id="gt-spotted">Groups Myo spots: tap to fix.</div>
            <div class="gt-chips" role="group" aria-label="FODMAP groups in this meal">${G.map(([k, n]) => `<button type="button" class="chip" data-act="gt-g" data-k="${k}" aria-pressed="${sel.includes(k)}">${esc(n)}</button>`).join('')}</div>
            <div class="row"><label class="small">Time <input type="time" name="t" value="${tnow}"></label><button class="btn">Save meal</button></div></form></section>
        <section class="card"><div class="card-h"><h2>How does your gut feel?</h2></div>
          <form data-submit="gt-sym">${[['bloat', 'Bloating'], ['pain', 'Pain or cramps'], ['gas', 'Gas']].map(([k, l]) => `<fieldset class="gt-scale"><legend class="small">${l}</legend>${['None', 'Mild', 'Moderate', 'Severe'].map((t, i) => `<label><input type="radio" name="${k}" value="${i}" ${i === 0 ? 'checked' : ''}><span>${t}</span></label>`).join('')}</fieldset>`).join('')}
            <label class="small" for="gt-bs">Stool form (optional)</label><select id="gt-bs" name="bristol"><option value="">No stool to log</option>${BRISTOL.slice(1).map((t, i) => `<option value="${i + 1}">Type ${i + 1}: ${t}</option>`).join('')}</select>
            <div class="row"><label class="small">Time <input type="time" name="t" value="${tnow}"></label><button class="btn">Save</button></div></form></section></div>
      <section class="card"><div class="card-h"><h2>Breath reading</h2><span class="muted small">From any personal hydrogen breath tester</span></div>
        <form class="row gt-br" data-submit="gt-breath"><label class="small">H₂ (ppm) <input name="h2" type="number" min="0" max="300" step="1" required></label><label class="small">CH₄ (ppm, if your device reads it) <input name="ch4" type="number" min="0" max="300" step="1"></label>
          <label class="small">Time <input type="time" name="t" value="${tnow}"></label><label class="en-sw2 small"><input type="checkbox" name="fast"> Before eating today</label><button class="btn">Save reading</button></form>
        <details class="small"><summary>Import readings from a file</summary><p class="fine">A CSV or text export with one reading per line: date and time, then H₂ in ppm, then CH₄ if you have it. The file is read on this device only.</p><input type="file" accept=".csv,.txt,text/csv,text/plain" data-change="gt-import" aria-label="Breath readings file"></details></section>
      <section class="card"><div class="card-h"><h2>Today</h2></div>
        ${todays.length ? `<ul class="gt-day">${todays.map(([k, x]) => `<li><span class="num small">${esc(x.t || '')}</span>${k === 'meal' ? `<span><b>Meal</b> ${esc(x.text)} ${(x.g || []).map((g) => `<span class="pill pill-muted">${esc(gName(g))}</span>`).join(' ')}</span>` : k === 'sym' ? `<span><b>Gut</b> ${symScore(x)} of 9${x.bristol ? ` · stool type ${x.bristol}` : ''}</span>` : `<span><b>Breath</b> H₂ ${x.h2} ppm${x.ch4 != null ? ` · CH₄ ${x.ch4} ppm` : ''}${x.fast ? ' · before eating' : ''}</span>`}<button class="lb-del" data-act="gt-del" data-k="${k}" data-id="${x.id}" aria-label="Delete">${icon('x', 12)}</button></li>`).join('')}</ul>` : '<p class="small muted">Nothing logged today.</p>'}</section>
      <section class="card"><div class="card-h"><h2>Last 28 days</h2></div>${symChart(d)}</section>`;
  }
  function planTab(s) {
    const d = data(), sf = safety(d, s), a = d.safety || {}, act = d.ch.find((c) => !c.done), tol = tolerance(d);
    const yn = (k, t) => `<li><span class="small">${esc(t)}</span><span class="seg" role="group" aria-label="${esc(t)}">${[['yes', 'Yes'], ['no', 'No']].map(([v, l]) => `<button data-act="gt-safe" data-k="${k}" data-v="${v}" aria-pressed="${a[k] === v}">${l}</button>`).join('')}</span></li>`;
    const blockers = [...(sf.red.length ? [`${sf.red.length} warning sign${sf.red.length > 1 ? 's' : ''}: see a clinician before changing your diet. These need checking first.`] : []), ...(sf.ed ? ['Cutting out foods can set back recovery from an eating disorder. Do this only with your care team.'] : []), ...(sf.preg ? ['In pregnancy, talk to your midwife, clinician or a dietitian before cutting out food groups.'] : []), ...(sf.minor ? ['Under 18: do this with a clinician or dietitian.'] : []), ...(sf.recovering ? ['You are recovering from surgery: ask your surgical team before an elimination diet.'] : [])];
    return `<section class="card"><div class="card-h"><h2>Safety check</h2>${sf.done ? (sf.ok ? pill('good', 'OK to start') : pill('bad', 'Talk to a clinician first')) : pill('muted', 'Answer all')}</div>
        <ul class="gt-safe">${RED.map(([k, t]) => yn(k, t)).join('')}${yn('ed', 'An eating disorder, now or in the past')}${yn('preg', 'Pregnant')}
          <li><span class="small">Have you had a blood test for coeliac disease?</span><span class="seg" role="group" aria-label="Coeliac test">${[['yes', 'Yes'], ['no', 'No'], ['unsure', 'Not sure']].map(([v, l]) => `<button data-act="gt-safe" data-k="coeliac" data-v="${v}" aria-pressed="${a.coeliac === v}">${l}</button>`).join('')}</span></li></ul>
        ${blockers.map((b) => `<p class="small" role="alert">${pill('bad', 'Stop')} ${esc(b)}</p>`).join('')}
        ${a.coeliac && a.coeliac !== 'yes' ? `<p class="small">${pill('warn', 'First')} Ask for a coeliac blood test before cutting down wheat: the test only works while you are still eating gluten.</p>` : ''}</section>
      <section class="card"><div class="card-h"><h2>The three phases</h2></div>
        <ol class="gt-phases">${PHASES.map(([k, t, x]) => `<li class="${d.phase === k ? 'now' : ''}"><div><b>${t}</b><span class="small muted block">${x}</span></div>${d.phase === k ? pill('good', 'Now') : `<button class="btn ghost sm" data-act="gt-phase" data-k="${k}" ${k !== 'baseline' && !sf.ok ? 'disabled title="Finish the safety check first"' : ''}>Start</button>`}</li>`).join('')}</ol>
        <p class="fine">A dietitian who knows FODMAPs makes this easier and safer. Myo is not a substitute.</p></section>
      <section class="card"><div class="card-h"><h2>Food challenge</h2>${act ? pill('good', `${gName(act.g)}: day ${Math.min(3, act.doses.length + 1)} of 3`) : ''}</div>
        ${act ? challengeCard(act) : `<p class="small">Bring back one group over three days. Each morning: a breath reading before eating, the day's amount of the challenge food, then readings at 60, 120 and 180 minutes and a symptom score. Stop if symptoms are moderate or worse.</p>
          <div class="gt-ch-pick">${G.map(([k, n, , , food, amts]) => `<button class="btn ghost sm" data-act="gt-ch-start" data-k="${k}" ${d.phase !== 'reintro' || !sf.ok ? 'disabled' : ''}><b>${esc(n)}</b><span class="small muted block">${esc(food)}: ${esc(amts.join(', '))}</span><span class="block">${tolPill(tol[k])}</span></button>`).join('')}</div>
          ${d.phase !== 'reintro' ? '<p class="fine">Challenges open in the "Bring back" phase.</p>' : ''}`}</section>`;
  }
  function challengeCard(c) {
    const g = G.find((x) => x[0] === c.g), day = c.doses.length, r = challengeResult(c), today = day && c.doses[day - 1].d === dayKey(new Date());
    return `<p class="small">${today ? 'Next' : 'Today'}: <b>${esc(g[4])}, ${esc(g[5][Math.min(2, day)])}</b>. Keep everything else lower in FODMAPs.</p>
      ${c.doses.length ? `<table class="tbl"><thead><tr><th>Day</th><th>Amount</th><th>Breath before → peak (H₂ ppm)</th><th>Symptoms</th></tr></thead><tbody>${c.doses.map((x, i) => `<tr><td>${i + 1}</td><td>${esc(g[5][i])}</td><td class="num">${x.base == null ? '—' : x.base} → ${x.peak == null ? '—' : x.peak}${x.base != null && x.peak != null && x.peak - x.base >= 20 ? ' ' + pill('warn', `+${x.peak - x.base}`) : ''}</td><td class="num">${x.sym} of 9</td></tr>`).join('')}</tbody></table>` : ''}
      ${r && r.s === 'trigger' ? `<p class="small" role="status">${pill('bad', 'Stopped')} Symptoms came at a low amount. Go back to lower-FODMAP eating until you settle, then try the next group.</p>` : ''}
      ${!c.done && today && day < 3 && !(r && r.s === 'trigger') ? `<p class="small" role="status">${pill('good', `Day ${day} saved`)} Come back tomorrow for the next amount, ${esc(g[5][day])}.</p><div class="row"><button type="button" class="btn ghost sm" data-act="gt-ch-stop" data-id="${c.id}">End this challenge</button></div>` : !c.done && day < 3 && !(r && r.s === 'trigger') ? `<form class="gt-dose" data-submit="gt-dose" data-id="${c.id}">
        <div class="row">${[['base', 'Before eating'], ['r60', '60 min'], ['r120', '120 min'], ['r180', '180 min']].map(([k, l]) => `<label class="small">${l} H₂ <input name="${k}" type="number" min="0" max="300" step="1"></label>`).join('')}<label class="small">CH₄ peak <input name="ch4" type="number" min="0" max="300" step="1"></label></div>
        ${[['bloat', 'Bloating'], ['pain', 'Pain'], ['gas', 'Gas']].map(([k, l]) => `<fieldset class="gt-scale"><legend class="small">${l}, worst today</legend>${['None', 'Mild', 'Moderate', 'Severe'].map((t, i) => `<label><input type="radio" name="${k}" value="${i}" ${i === 0 ? 'checked' : ''}><span>${t}</span></label>`).join('')}</fieldset>`).join('')}
        <div class="row"><button class="btn">Save day ${day + 1}</button><button type="button" class="btn ghost sm" data-act="gt-ch-stop" data-id="${c.id}">End this challenge</button></div></form>` : `<div class="row"><button class="btn sm" data-act="gt-ch-stop" data-id="${c.id}">Finish: ${esc(r ? { ok: 'tolerated', some: 'smaller amounts', trigger: 'trigger', testing: 'not finished' }[r.s] : 'not finished')}</button></div>`}
      <p class="fine">Symptoms decide; breath explains. A rise without symptoms means your gut bacteria fermented the food, which is normal for many people and not an intolerance.</p>`;
  }
  function mapTab() {
    const d = data(), tol = tolerance(d), L = learned(d);
    return `<section class="card"><div class="card-h"><h2>Your tolerance map</h2><span class="muted small">From your food challenges</span></div>
        <ul class="gt-map">${G.map(([k, n, short, , food, amts]) => { const t = tol[k]; return `<li><div><b>${esc(n)}</b> <span class="small muted">${esc(short)}</span><span class="small block">${t.s === 'some' && t.amount != null ? `Fine up to ${esc(food.toLowerCase())}, ${esc(amts[t.amount])}` : t.s === 'ok' ? `Fine at ${esc(food.toLowerCase())}, ${esc(amts[2])}` : t.s === 'trigger' ? 'Symptoms at a small amount' : 'No challenge yet'}${t.rise ? ` · breath rise up to +${t.rise} ppm` : ''}</span></div>${tolPill(t)}
          <span class="seg sm" role="group" aria-label="Set ${esc(n)} by hand">${[['ok', 'OK'], ['some', 'Some'], ['trigger', 'Trigger']].map(([v, l]) => `<button data-act="gt-tol" data-k="${k}" data-v="${v}" aria-pressed="${d.tol[k] === v}">${l}</button>`).join('')}</span></li>`; }).join('')}</ul>
        <p class="fine">Challenge results win over what you set by hand. Eating out uses this map to flag dishes for you.</p></section>
      <section class="card"><div class="card-h"><h2>What Myo has learned from your logs</h2><span class="muted small">Association, not proof</span></div>
        <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Group</th><th>Symptoms after days with it</th><th>Without it</th><th>Difference</th><th>Breath rise after meals</th></tr></thead><tbody>
          ${L.map((x) => `<tr><td>${esc(x.n)}</td><td class="num">${x.with == null ? '—' : `${x.with.toFixed(1)} <small class="muted">(${x.nWith} days)</small>`}</td><td class="num">${x.without == null ? '—' : `${x.without.toFixed(1)} <small class="muted">(${x.nWithout})</small>`}</td><td class="num">${x.diff == null ? '<span class="muted small">Needs 5 days each</span>' : `${x.diff >= 0 ? '+' : ''}${x.diff.toFixed(1)}${x.diff >= 1.5 ? ' ' + pill('warn', 'Worth a challenge') : ''}`}</td><td class="num">${x.rise == null ? '—' : `${x.rise >= 0 ? '+' : ''}${Math.round(x.rise)} ppm <small class="muted">(${x.nRise})</small>`}</td></tr>`).join('')}</tbody></table></div>
        <p class="fine">Symptom score the day after meals with each group (or the same day if the next day has no log), against days without. Many meals mix groups, so a challenge is the fair test.</p></section>`;
  }
  const SRC = [
    ['28323273', 'Rezaie et al. 2017', 'Hydrogen and methane breath testing in GI disorders: the North American Consensus', 'Am J Gastroenterol'],
    ['32023228', 'Pimentel et al. 2020', 'ACG clinical guideline: small intestinal bacterial overgrowth', 'Am J Gastroenterol'],
    ['33315591', 'Lacy et al. 2021', 'ACG clinical guideline: management of irritable bowel syndrome', 'Am J Gastroenterol'],
    ['33903147', 'Vasant et al. 2021', 'British Society of Gastroenterology guidelines on IBS', 'Gut'],
    ['24076059', 'Halmos et al. 2014', 'A diet low in FODMAPs reduces symptoms of IBS (randomised trial)', 'Gastroenterology'],
    ['34376515', 'Black et al. 2022', 'Low FODMAP diet in IBS: systematic review and network meta-analysis', 'Gut'],
    ['40258374', 'Cuffe et al. 2025', 'Dietary interventions in IBS: systematic review and network meta-analysis', 'Lancet Gastroenterol Hepatol'],
    ['35838272', 'Whelan 2022', 'Low FODMAP diet in IBS: recent clinical trials and meta-analyses', 'Curr Opin Clin Nutr Metab Care'],
    ['37375587', 'Dimidi et al. 2023', 'Symptoms during FODMAP restriction and response to food challenges during reintroduction', 'Nutrients'],
    ['34431172', 'Staudacher et al. 2022', 'Long-term personalised low FODMAP diet improves symptoms', 'Neurogastroenterol Motil'],
    ['40622403', 'Pathipati et al. 2025', 'Short FODMAP restriction: breath gases and symptoms', 'Clin Transl Gastroenterol'],
    ['39127844', 'Barahona et al. 2024', 'Validation of a hand-held device to measure breath hydrogen', 'Dig Dis Sci'],
    ['31427404', 'Misselwitz et al. 2019', 'Lactose malabsorption and intolerance: diagnosis and management', 'Gut'],
    ['9299672', 'Lewis & Heaton 1997', 'Stool form scale as a guide to intestinal transit time', 'Scand J Gastroenterol'],
    ['36602836', 'Rubio-Tapia et al. 2023', 'ACG guidelines update: diagnosis and management of coeliac disease', 'Am J Gastroenterol']
  ];
  function scienceTab() {
    return `<div class="grid g-2">
        <section class="card"><div class="card-h"><h2>How breath testing works</h2></div>
          <p class="small">Food your small intestine doesn't absorb reaches the colon, where bacteria ferment it and make hydrogen (and in some people methane). Some of that gas crosses into the blood and leaves in your breath, so a breath reading shows how much fermenting is going on.</p>
          <ul class="small"><li>In clinics, a rise of 20 ppm hydrogen or more above the starting reading counts as a positive test, and 10 ppm methane or more at any point suggests methane-producing microbes (North American Consensus).</li>
            <li>Clinic tests use a set sugar drink and a fixed schedule. Home readings after ordinary food are not the same test and can't diagnose SIBO or an intolerance.</li>
            <li>A rise without symptoms is normal fermentation, not a problem. Symptoms decide; breath explains.</li></ul></section>
        <section class="card"><div class="card-h"><h2>The FODMAP groups</h2></div>
          <ul class="small">${G.map(([, n, short]) => `<li><b>${esc(n)}</b>: ${esc(short)}</li>`).join('')}</ul>
          <p class="small">Fermentable carbohydrates that pull water into the gut and feed gas-making bacteria. They are healthy for most people: the aim is to find your own limits, not to avoid them for good.</p></section></div>
      <div class="grid g-2">
        <section class="card"><div class="card-h"><h2>What the evidence says</h2></div>
          <ul class="small"><li><b>Strong:</b> a lower-FODMAP diet reduces IBS symptoms more than usual diets in trials and meta-analyses, and guidelines recommend it with a dietitian.</li>
            <li><b>Moderate:</b> a short restriction (around a week) can already lower breath gases and symptoms.</li>
            <li><b>Important:</b> bringing foods back matters. Long, strict restriction can reduce helpful gut bacteria and makes eating harder than it needs to be.</li>
            <li><b>Limited:</b> home breath devices measure hydrogen well against lab machines, but their value for choosing foods is still being studied.</li></ul></section>
        <section class="card"><div class="card-h"><h2>What Myo won't do</h2></div>
          <ul class="small"><li>Diagnose IBS, SIBO, coeliac disease or an intolerance.</li><li>Suggest medicines, antibiotics or supplements.</li><li>Start a restrictive diet past a warning sign, an eating disorder, pregnancy or recent surgery.</li><li>Keep you restricted: it pushes you to bring foods back.</li></ul></section></div>
      <section class="card"><div class="card-h"><h2>Sources</h2><span class="muted small">${SRC.length} studies and guidelines</span></div>
        <ol class="small bc-ref">${SRC.map(([p, a, t, j]) => `<li><a href="https://pubmed.ncbi.nlm.nih.gov/${p}/" target="_blank" rel="noopener">${esc(a)}</a>. ${esc(t)}. <i>${esc(j)}</i>.</li>`).join('')}</ol></section>`;
  }

  OS.register('digest', {
    title: 'Digestion lab', icon: 'gut',
    render(s) {
      const TABS = [['today', 'Today'], ['plan', 'Plan and challenges'], ['map', 'Your map'], ['science', 'Science']];
      const body = { today: todayTab, plan: planTab, map: mapTab, science: scienceTab }[GT.tab](s);
      return `${OS.ui.head('Breath · food · symptoms', 'Digestion lab', 'Find which foods you digest well: log meals and symptoms, add breath readings, then bring foods back one group at a time.')}
        <div class="gt bc fl"><div class="seg kt-tabs" role="tablist" aria-label="Digestion lab">${TABS.map(([k, l]) => `<button role="tab" aria-selected="${GT.tab === k}" data-act="gt-tab" data-t="${k}">${l}</button>`).join('')}</div>
          ${body}<p class="fine">Screening and self-tracking only, never a diagnosis. Blood in stool, weight loss, fever or night symptoms: see a clinician.</p></div>`;
    }
  });
  const save = (fn) => { const d = data(); fn(d); write(d); OS.render(); };
  OS.act('gt-tab', (el) => { GT.tab = ['today', 'plan', 'map', 'science'].includes(el.dataset.t) ? el.dataset.t : 'today'; OS.render(); });
  OS.change('gt-spot', (el) => { GT.mealG = spot(el.value); document.querySelectorAll('[data-act="gt-g"]').forEach((b) => b.setAttribute('aria-pressed', String(GT.mealG.includes(b.dataset.k)))); const o = document.getElementById('gt-spotted'); if (o) o.textContent = GT.mealG.length ? `Spotted: ${GT.mealG.map(gName).join(', ')}. Tap to fix.` : 'No common FODMAP sources spotted. Tap to add.'; });
  OS.act('gt-g', (el) => { const k = el.dataset.k, cur = GT.mealG || []; GT.mealG = cur.includes(k) ? cur.filter((x) => x !== k) : cur.concat(k); el.setAttribute('aria-pressed', String(GT.mealG.includes(k))); });
  OS.act('gt-meal', (f) => { const text = String(f.elements.text.value || '').trim().slice(0, 300); if (!text) return; const g = (GT.mealG || spot(text)).filter((k) => GK.includes(k)); GT.mealG = null; save((d) => { d.meals.push({ id: id(), d: dayKey(new Date()), t: f.elements.t.value || now()[1], text, g }); d.meals = d.meals.slice(-1500); }); OS.toast('Meal saved'); });
  OS.act('gt-sym', (f) => { const E = f.elements, v = (k) => clamp(+E[k].value || 0, 0, 3), b = +E.bristol.value || null; save((d) => { d.syms.push({ id: id(), d: dayKey(new Date()), t: E.t.value || now()[1], bloat: v('bloat'), pain: v('pain'), gas: v('gas'), bristol: b && b >= 1 && b <= 7 ? b : null }); d.syms = d.syms.slice(-1500); }); OS.toast('Saved'); });
  OS.act('gt-breath', (f) => { const E = f.elements, h2 = +E.h2.value, ch4 = E.ch4.value === '' ? null : +E.ch4.value; if (!Number.isFinite(h2) || h2 < 0 || h2 > 300) return; save((d) => { d.breath.push({ id: id(), d: dayKey(new Date()), t: E.t.value || now()[1], h2: Math.round(h2), ch4: ch4 != null && Number.isFinite(ch4) ? Math.round(clamp(ch4, 0, 300)) : null, fast: !!E.fast.checked }); d.breath = d.breath.slice(-3000); }); OS.toast(ch4 >= 10 ? 'Saved. Methane at 10 ppm or more: worth mentioning to a clinician if you are often constipated.' : 'Reading saved'); });
  OS.change('gt-import', (el) => {
    const file = el.files && el.files[0]; if (!file) return; if (file.size > 2e6) { OS.toast('That file is too big for a breath export.'); return; }
    const r = new FileReader(); r.onload = () => { const rows = String(r.result || '').split(/\r?\n/), add = [];
      rows.forEach((line) => { const m = line.match(/(\d{4}-\d{2}-\d{2})[ T,;]+(\d{1,2}:\d{2})/); if (!m) return; const rest = line.slice(line.indexOf(m[2]) + m[2].length).match(/-?\d+(?:\.\d+)?/g) || []; const h2 = +rest[0]; if (!Number.isFinite(h2) || h2 < 0 || h2 > 300) return; const ch4 = rest[1] != null && Number.isFinite(+rest[1]) && +rest[1] >= 0 && +rest[1] <= 300 ? Math.round(+rest[1]) : null; add.push({ id: id(), d: m[1], t: m[2].padStart(5, '0'), h2: Math.round(h2), ch4, fast: false }); });
      if (!add.length) { OS.toast('No readings found. Each line needs a date, a time and an H₂ value.'); return; }
      save((d) => { const seen = new Set(d.breath.map((b) => `${b.d} ${b.t} ${b.h2}`)); add.forEach((b) => { if (!seen.has(`${b.d} ${b.t} ${b.h2}`)) d.breath.push(b); }); d.breath = d.breath.slice(-3000); }); OS.toast(`${add.length} reading${add.length === 1 ? '' : 's'} imported`); };
    r.readAsText(file);
  });
  OS.act('gt-del', (el) => { const k = { meal: 'meals', sym: 'syms', breath: 'breath' }[el.dataset.k]; if (!k) return; save((d) => { d[k] = d[k].filter((x) => x.id !== el.dataset.id); }); });
  OS.act('gt-safe', (el) => { const k = el.dataset.k, v = el.dataset.v; if (![...RED.map((r) => r[0]), 'ed', 'preg', 'coeliac'].includes(k) || !['yes', 'no', 'unsure'].includes(v)) return; save((d) => { d.safety = Object.assign({}, d.safety, { [k]: v, at: dayKey(new Date()) }); }); });
  OS.act('gt-phase', (el) => { const k = el.dataset.k, d0 = data(); if (!PHASES.some((p) => p[0] === k)) return; if (k !== 'baseline' && !safety(d0, OS.state).ok) { OS.toast('Finish the safety check first.'); return; } save((d) => { d.phase = k; d.phaseStart = dayKey(new Date()); }); });
  OS.act('gt-ch-start', (el) => { const k = el.dataset.k, d0 = data(); if (!GK.includes(k) || d0.phase !== 'reintro' || !safety(d0, OS.state).ok) return; if (d0.ch.some((c) => !c.done)) { OS.toast('Finish the current challenge first.'); return; } save((d) => { d.ch.push({ id: id(), g: k, start: dayKey(new Date()), doses: [], done: false }); }); });
  OS.act('gt-dose', (f) => {
    const c0 = data().ch.find((x) => x.id === f.dataset.id), last = c0 && c0.doses[c0.doses.length - 1];
    if (last && last.d === dayKey(new Date())) { OS.toast('Today is logged. The next amount is tomorrow.'); return; }
    const E = f.elements, n = (k) => (E[k].value === '' ? null : clamp(Math.round(+E[k].value), 0, 300)), lv = (k) => clamp(+E[k].value || 0, 0, 3);
    const reads = [n('r60'), n('r120'), n('r180')].filter((x) => x != null), sym = lv('bloat') + lv('pain') + lv('gas');
    save((d) => { const c = d.ch.find((x) => x.id === f.dataset.id); if (!c || c.done || c.doses.length >= 3) return; c.doses.push({ d: dayKey(new Date()), base: n('base'), peak: reads.length ? Math.max(...reads) : null, ch4: n('ch4'), sym, worst: Math.max(lv('bloat'), lv('pain'), lv('gas')) }); const r = challengeResult(c); if (r && r.s !== 'testing') { c.result = r.s; if (r.s === 'trigger' || c.doses.length >= 3) c.done = true; } });
  });
  OS.act('gt-ch-stop', (el) => save((d) => { const c = d.ch.find((x) => x.id === el.dataset.id); if (c) { c.done = true; const r = challengeResult(c); c.result = r ? r.s : 'stopped'; } }));
  OS.act('gt-tol', (el) => { const k = el.dataset.k, v = el.dataset.v; if (!GK.includes(k) || !['ok', 'some', 'trigger'].includes(v)) return; save((d) => { d.tol[k] = d.tol[k] === v ? undefined : v; }); });

  OS.gut = { KEY, G, read, write, data, spot, tolerance, learned, safety, challengeResult,
    triggers() { const t = tolerance(data()); return GK.filter((k) => t[k].s === 'trigger' || t[k].s === 'some').map((k) => ({ k, name: gName(k), s: t[k].s, words: G.find((g) => g[0] === k)[3] })); },
    days() { const S = daySym(data()); return Object.entries(S).map(([d, v]) => ({ d, v })); },
    status() { const d = data(), S = daySym(d), wk = Object.entries(S).filter(([k]) => k >= dayKey(addDays(new Date(), -6))).map(([, v]) => v); const ph = PHASES.find((p) => p[0] === d.phase);
      if (!d.meals.length && !d.syms.length && !d.breath.length) return ['Breath, food and symptoms', 'muted'];
      return [wk.length ? `${ph[1]} · gut ${(wk.reduce((a, b) => a + b, 0) / wk.length).toFixed(1)} of 9 this week` : `${ph[1]} phase`, wk.length && wk.reduce((a, b) => a + b, 0) / wk.length >= 4 ? 'warn' : 'muted']; },
    summary() { const d = data(); if (!d.meals.length && !d.syms.length && !d.breath.length) return null; const S = daySym(d), wk = Object.entries(S).filter(([k]) => k >= dayKey(addDays(new Date(), -6))).map(([, v]) => v), t = tolerance(d);
      return { phase: d.phase, symptomAvg7d: wk.length ? Math.round(10 * wk.reduce((a, b) => a + b, 0) / wk.length) / 10 : null, tolerance: Object.fromEntries(GK.map((k) => [gName(k), t[k].s])), breathReadings: d.breath.length, challengesDone: d.ch.filter((c) => c.done).length, safetyOk: safety(d, OS.state).ok }; }
  };
})();
