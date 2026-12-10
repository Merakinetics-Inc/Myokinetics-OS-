/* ═══ MYO — WHOLE-BODY SCANS: decide, compare, prepare and follow up ═══
   An honest guide to self-pay whole-body imaging (mostly MRI): whether it suits you, how the scan types compare
   (what each sees, misses, costs and the radiation), a side-by-side checklist for the providers you are weighing,
   and a log of your results with follow-up dates. Proven screening comes first: Myo shows what is due from the
   Cancer screening plan before anything optional. Myo never reads a scan or diagnoses a finding, and never sells
   or recommends a provider. Everything here stays on this device (localStorage "myo-wbscan"). */
(function () {
  'use strict';
  const { esc, icon, pill, dayKey, addDays, fmtDate, clamp } = OS;
  const KEY = 'myo-wbscan';
  let MEM = null;
  const read = () => { if (MEM) return MEM; try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { return {}; } };
  const write = (d) => { try { localStorage.setItem(KEY, JSON.stringify(d)); MEM = null; } catch { MEM = d; } };
  function data() { const d = read(); d.ask = d.ask && typeof d.ask === 'object' ? d.ask : {}; d.quotes = Array.isArray(d.quotes) ? d.quotes : []; d.scans = Array.isArray(d.scans) ? d.scans : []; return d; }
  const save = (fn) => { const d = data(); fn(d); write(d); OS.render(); };
  const uid = () => (OS.uid ? OS.uid() : Math.random().toString(36).slice(2, 10));
  const WB = { tab: 'decide', add: null };

  /* ── should I? ── */
  const ASK = [
    ['syndrome', 'Has a genetics team told you that you carry Li-Fraumeni syndrome (a TP53 change) or another inherited cancer syndrome?'],
    ['symptoms', 'Do you have a symptom that worries you right now (a new lump, weight loss you can’t explain, bleeding, pain that won’t go away)?'],
    ['device', 'Do you have a pacemaker, defibrillator, nerve stimulator, cochlear implant, insulin pump or other implanted device?'],
    ['metal', 'Metal fragments in your eyes or body, aneurysm clips, or an older heart valve or implant?'],
    ['preg', 'Are you pregnant, or could you be?'],
    ['claus', 'Do tight spaces make you very anxious?'],
    ['aneur', 'Have two or more close relatives (parent, sibling, child) had a brain aneurysm?']
  ];
  function verdict(s, d) {
    const a = d.ask, age = +(s.profile && s.profile.age) || null;
    let due = []; try { due = OS.cancer ? OS.cancer.plan(s).filter((p) => p.st === 'due' || p.st === 'follow') : []; } catch { due = []; }
    if (age != null && age < 18) return { k: 'minor', tone: 'muted', t: 'Not for screening under 18', x: 'Whole-body scans aren’t used to screen children or teenagers. If there’s a worry, a doctor chooses the right test.', due };
    if (a.symptoms === 'yes') return { k: 'symptoms', tone: 'warn', t: 'See a doctor first', x: 'A symptom needs a targeted test chosen by a doctor, which is often more accurate than a general scan and usually covered. Book an appointment rather than a screening scan.', due };
    if (a.syndrome === 'yes') return { k: 'syndrome', tone: 'good', t: 'Part of your recommended surveillance', x: 'For Li-Fraumeni syndrome, a yearly whole-body MRI is part of the recommended cancer surveillance, alongside other tests. Arrange it through your genetics team, so it is read and followed up as part of that plan.', due };
    if (a.preg === 'yes') return { k: 'preg', tone: 'muted', t: 'Not during pregnancy', x: 'Screening scans aren’t done in pregnancy. If a scan is needed for a medical reason, your care team arranges it.', due };
    if (a.device === 'yes' || a.metal === 'yes') return { k: 'safety', tone: 'warn', t: 'Check MRI safety first', x: 'Many implants can be scanned safely, but only with the exact model known and a supervised plan. Tell any provider before booking; screening centres often decline. A clinician who knows your device decides.', due };
    if (due.length) return { k: 'due', tone: 'warn', t: 'Proven screening first', x: 'You have screening that is due or needs follow-up. These tests are shown in trials to catch cancer early and save lives; a whole-body scan does not replace any of them.', due };
    return { k: 'optional', tone: 'muted', t: 'Optional: your choice', x: 'No medical group recommends whole-body scans for people with no symptoms and average risk, and no trial yet shows they help people live longer. Some people still choose one for peace of mind. If you do, go in knowing what to expect and with a plan for findings.', due };
  }
  // per 100 people with no symptoms: about 1 to 2 cancers confirmed (pooled 1.57%), about a third with a finding that needs more checks or is unclear (pooled 32%)
  function waffle() {
    const cells = Array.from({ length: 100 }, (_, i) => (i < 2 ? 'ca' : i < 32 ? 'fu' : 'ok'));
    const T = { ca: 'Cancer confirmed: about 1 to 2 in 100', fu: 'A finding that needs more checks or is unclear: about 30 more', ok: 'Nothing that needs acting on: about 68' };
    return `<svg class="wb-waffle" viewBox="0 0 230 230" role="img" aria-label="Out of 100 people scanned: about 1 to 2 have cancer confirmed, about 30 more have a finding that needs checks or is unclear, about 68 have nothing to act on">
      ${cells.map((c, i) => `<rect class="wb-c wb-${c}" x="${(i % 10) * 23 + 1}" y="${Math.floor(i / 10) * 23 + 1}" width="20" height="20" rx="4"><title>${T[c]}</title></rect>`).join('')}</svg>
      <ul class="wb-leg small"><li><span class="wb-sw wb-ca"></span><b class="num">1–2</b> cancer confirmed</li><li><span class="wb-sw wb-fu"></span><b class="num">~30</b> finding that needs checks or is unclear</li><li><span class="wb-sw wb-ok"></span><b class="num">~68</b> nothing to act on</li></ul>`;
  }
  function decideTab(s) {
    const d = data(), v = verdict(s, d), yn = (k, t) => `<li><span class="small">${esc(t)}</span><div class="seg sm" role="group" aria-label="${esc(t)}">${['yes', 'no'].map((x) => `<button type="button" data-act="wb-ask" data-k="${k}" data-v="${x}" aria-pressed="${d.ask[k] === x}">${x === 'yes' ? 'Yes' : 'No'}</button>`).join('')}</div></li>`;
    return `<div class="grid g-2"><section class="card"><div class="card-h"><h2>A few questions</h2><span class="muted small">Stay on this device</span></div><ul class="wb-ask">${ASK.map(([k, t]) => yn(k, t)).join('')}</ul></section>
      <section class="card wb-verdict"><div class="card-h"><h2>For you</h2>${pill(v.tone, v.t)}</div><p class="small">${esc(v.x)}</p>
        ${v.due.length ? `<h3 class="small muted">Do these first</h3><ul class="wb-due">${v.due.map((p) => `<li><b>${esc(p.name)} screening</b> ${pill(p.st === 'follow' ? 'bad' : 'warn', p.st === 'follow' ? 'Needs follow-up' : 'Due')}</li>`).join('')}</ul><a class="btn ghost sm" href="#cancer">${icon('cancer', 16)} Cancer screening plan</a>` : ''}
        ${d.ask.aneur === 'yes' ? `<p class="small">${pill('warn', 'Family history')} With two or more close relatives who had a brain aneurysm, ask your doctor about a targeted brain blood-vessel scan. That is a different, focused test.</p>` : ''}
        ${d.ask.claus === 'yes' ? '<p class="small">Tight spaces: ask about a wide-bore scanner, music, a mirror to see out, and whether a short sedative is an option through your doctor.</p>' : ''}</section></div>
      <section class="card"><div class="card-h"><h2>What happens to 100 people with no symptoms who get a whole-body MRI</h2></div>
        <div class="wb-wrap">${waffle()}<div class="small"><p>Pooled from studies of over 9,000 people with no symptoms: about <b>1.6 in 100</b> had a cancer confirmed, and about <b>a third</b> had a finding that was serious, uncertain or needed more tests. Most of those turned out not to be serious, but finding out meant more scans, specialist visits and waiting.</p>
          <p>In one population study, people who had a scan went on to spend about 12% more on outpatient care over the next two years, mostly on more imaging and specialists. Findings rise with age, and many, such as worn spinal discs, are part of normal ageing.</p>
          <p class="fine">There is no long-term follow-up yet showing whether scanned people live longer, or how many cancers the scan misses.</p></div></div></section>`;
  }

  /* ── compare scan types ── [name, time, radiation, sees well, misses, guideline status, rough US self-pay] */
  const TYPES = [
    ['Whole-body MRI', '45–60 min', 'None', 'Solid organs (liver, kidneys, pancreas), brain, spine, pelvis, bones; larger tumours, aneurysms, fatty liver', 'Small lung nodules, colon polyps, skin cancer, early breast changes, coronary plaque, blood cancers', 'Not recommended for average-risk people with no symptoms; recommended yearly in Li-Fraumeni syndrome', '$1,000–4,500'],
    ['Head-to-thigh MRI (shorter)', '20–30 min', 'None', 'Most of the same organs, faster', 'The same gaps, plus less detail and no legs', 'As above', '$1,000–1,500'],
    ['Whole-body CT', '10–15 min', 'High: about 10–20 mSv', 'Lungs, bones, many organs', 'Fine soft-tissue detail; adds radiation each time', 'Advised against for screening: repeated yearly scans carry a real cancer risk', 'Rarely offered'],
    ['Low-dose lung CT', '5 min', 'Low: about 1–2 mSv', 'Small lung nodules', 'Everything outside the chest', 'Recommended yearly for people 50–80 with a heavy smoking history', 'Usually covered if eligible'],
    ['Heart calcium CT score', '10 min', 'Low: about 1 mSv', 'Calcium in the heart’s arteries, a guide to heart risk', 'Soft plaque, other organs', 'Used to guide heart-risk decisions in some adults 40–75', '$75–200'],
    ['DEXA body scan', '10 min', 'Tiny', 'Bone density, fat, lean mass by region', 'Organs and disease', 'Bone density test recommended for women 65+ and others at risk', '$75–300'],
    ['Abdominal aorta ultrasound', '15 min', 'None', 'A widened main artery in the belly (aneurysm)', 'Other organs', 'Recommended once for men 65–75 who have ever smoked', 'Usually covered if eligible'],
    ['Brain MRI with volume analysis', '30 min', 'None', 'Brain structure and volume over time', 'Everything below the neck', 'Not recommended as a screen; findings are common and usually harmless', '$400–1,500'],
    ['Heart MRI', '45 min', 'None', 'Heart muscle, pumping, scarring', 'The arteries’ plaque, other organs', 'Used when a heart problem is suspected', '$1,000–3,000']
  ];
  function typesTab() {
    return `<section class="card"><div class="card-h"><h2>How the scans compare</h2><span class="muted small">Prices are rough US self-pay ranges and vary a lot</span></div>
        <div class="tbl-wrap"><table class="tbl wb-tbl"><thead><tr><th>Scan</th><th>Time</th><th>Radiation</th><th>Sees well</th><th>Misses</th><th>Guidelines</th><th>Rough price</th></tr></thead><tbody>
          ${TYPES.map((r) => `<tr><td><b>${esc(r[0])}</b></td><td class="num">${esc(r[1])}</td><td>${r[2].startsWith('High') ? pill('bad', r[2]) : esc(r[2])}</td><td class="small">${esc(r[3])}</td><td class="small">${esc(r[4])}</td><td class="small">${esc(r[5])}</td><td class="num">${esc(r[6])}</td></tr>`).join('')}</tbody></table></div>
        <p class="fine">Add-ons such as AI brain-volume reports, heart-strain analysis and body-composition numbers are measurements, not diagnoses: ask what each changes in your care. A full-body blood panel is a separate test; see <a class="link" href="#market">Marketplace</a> and your <a class="link" href="#record">Health record</a>.</p></section>`;
  }

  /* ── compare providers ── */
  const REG = [['brain', 'Brain'], ['neck', 'Neck'], ['chest', 'Chest'], ['abd', 'Abdomen'], ['pelvis', 'Pelvis'], ['spine', 'Spine'], ['legs', 'Legs'], ['heart', 'Heart']];
  const FEAT = [
    ['rad', 'Read by a board-certified radiologist', true], ['consult', 'A clinician explains your results with you', true], ['plan', 'A clear plan and referrals for anything found', true],
    ['images', 'You get the full report and your images (DICOM)', true], ['accred', 'MRI accreditation from a recognised body', true], ['dwi', 'Diffusion-weighted images (help show tumours)', false],
    ['struct', 'Structured cancer reporting on a standard 1–5 scale', false], ['prior', 'Compares with your earlier scans', false], ['nocon', 'No injected contrast unless needed', false], ['consent', 'Your images used for research or AI only if you agree', false]
  ];
  const MUST = FEAT.filter((f) => f[2]).length;
  const mark = (v) => (v === 'yes' ? `<span class="wb-y" aria-label="Yes">${icon('check', 14)}</span>` : v === 'no' ? '<span class="wb-n" aria-label="No">✕</span>' : '<span class="muted" aria-label="Not known">?</span>');
  function providersTab() {
    const d = data(), Q = d.quotes;
    return `<section class="card"><div class="card-h"><h2>Weigh up to four providers</h2><span class="muted small">Tap a cell to cycle yes, no, not known</span></div>
        ${Q.length ? `<div class="tbl-wrap"><table class="tbl wb-tbl wb-q"><thead><tr><th></th>${Q.map((q) => `<th><b>${esc(q.name)}</b><button class="lb-del" data-act="wb-qdel" data-id="${q.id}" aria-label="Remove ${esc(q.name)}">${icon('x', 14)}</button></th>`).join('')}</tr></thead><tbody>
          <tr><td>Price</td>${Q.map((q) => `<td class="num">${q.price ? `$${Number(q.price).toLocaleString()}` : '—'}</td>`).join('')}</tr>
          <tr><td>Scan time</td>${Q.map((q) => `<td class="num">${q.mins ? `${q.mins} min` : '—'}</td>`).join('')}</tr>
          <tr><td>Areas covered</td>${Q.map((q) => `<td class="small">${q.reg.length ? esc(REG.filter((r) => q.reg.includes(r[0])).map((r) => r[1]).join(', ')) : '—'}</td>`).join('')}</tr>
          ${FEAT.map(([k, l, must]) => `<tr><td class="small">${esc(l)}${must ? ` ${pill('warn', 'Must')}` : ''}</td>${Q.map((q) => `<td><button class="wb-cell" data-act="wb-feat" data-id="${q.id}" data-k="${k}" aria-label="${esc(l)}: ${q.f[k] || 'not known'}">${mark(q.f[k])}</button></td>`).join('')}</tr>`).join('')}
          <tr class="wb-sum"><td><b>Musts met</b></td>${Q.map((q) => { const n = FEAT.filter((f) => f[2] && q.f[f[0]] === 'yes').length; return `<td>${pill(n === MUST ? 'good' : n >= MUST - 1 ? 'warn' : 'bad', `${n} of ${MUST}`)}</td>`; }).join('')}</tr></tbody></table></div>` : '<p class="small muted">No providers yet. Add the ones you are considering, then ask each one the questions below.</p>'}
        ${Q.length < 4 ? `<form class="wb-add" data-submit="wb-qadd"><div class="row"><label class="small">Name <input name="name" required maxlength="60"></label><label class="small">Price ($) <input name="price" type="number" min="0" max="100000" step="1"></label><label class="small">Scan minutes <input name="mins" type="number" min="0" max="300" step="1"></label></div>
          <fieldset class="wb-reg"><legend class="small">Areas covered</legend>${REG.map(([k, l]) => `<label class="small"><input type="checkbox" name="reg" value="${k}"> ${l}</label>`).join('')}</fieldset><button class="btn sm">${icon('plus', 16)} Add provider</button></form>` : ''}</section>
      <section class="card"><div class="card-h"><h2>Questions to ask before you book</h2></div><ol class="small wb-qs">
        <li>Who reads my scan, and are they a board-certified radiologist? Is there a second read for anything unclear?</li>
        <li>What happens if you find something: who explains it, who refers me, and is that included in the price?</li>
        <li>Do I get the full report and my images to keep and share with my own doctor?</li>
        <li>Which parts of the body are covered, which sequences are used (including diffusion-weighted images), and what can’t this scan see?</li>
        <li>What share of your clients are told about a finding, and how many of those turn out to be nothing?</li>
        <li>Is the scanner accredited, and will you compare future scans with this one?</li>
        <li>Will my images or data be used for research, AI training or marketing, and can I say no?</li></ol>
        <p class="fine">Myo doesn’t recommend, rank or sell any provider. Names you type stay on this device.</p></section>`;
  }

  /* ── your results ── */
  const AREAS = ['Brain', 'Neck and thyroid', 'Chest and lungs', 'Heart and blood vessels', 'Liver and gallbladder', 'Kidneys and adrenals', 'Pancreas and spleen', 'Bowel', 'Pelvis', 'Spine', 'Bones and joints', 'Breast', 'Other'];
  const RECS = [['none', 'No action', 'good'], ['repeat', 'Repeat scan later', 'warn'], ['spec', 'See a specialist', 'warn'], ['urgent', 'Urgent', 'bad']];
  const COMMON = [
    ['Simple kidney or liver cysts', 'Very common, more so with age. Simple, fluid-filled cysts are almost always harmless; the radiologist says if one looks complex.'],
    ['Liver haemangioma', 'A common tangle of blood vessels, usually harmless and often left alone.'],
    ['Thyroid nodules', 'Very common. Most are harmless; an ultrasound is the usual next step for larger ones.'],
    ['Adrenal nodules', 'Found on a few percent of scans. Most are harmless; blood or urine tests check whether one makes hormones.'],
    ['Lung nodules', 'MRI sees lungs less clearly than CT. Small nodules are usually checked with a CT later rather than treated.'],
    ['Worn spinal discs, bulges', 'Present in over a third of 20-year-olds and almost everyone by 80 without pain. On their own they rarely need anything.'],
    ['Small bright spots in the brain', 'White-matter spots become common with age and are linked with blood pressure and other heart risks, which is what to work on.']
  ];
  function followUps(d) {
    const out = []; d.scans.forEach((sc) => sc.f.forEach((f) => { if (f.done || f.rec === 'none') return; const due = f.rec === 'repeat' && f.months ? dayKey(addDays(new Date(`${sc.d}T12:00:00`), Math.round(f.months * 30.4))) : null; out.push({ sc, f, due }); }));
    return out.sort((a, b) => (a.f.rec === 'urgent' ? -1 : 0) - (b.f.rec === 'urgent' ? -1 : 0) || String(a.due || '9').localeCompare(String(b.due || '9')));
  }
  function resultsTab() {
    const d = data(), F = followUps(d), today = dayKey(new Date());
    return `${F.length ? `<section class="card"><div class="card-h"><h2>Open follow-ups</h2><button class="btn ghost sm" data-act="wb-care">Add questions to Care</button></div><ul class="wb-fu">${F.map(({ sc, f, due }) => `<li><div><b>${esc(f.area)}</b> <span class="small muted">from the ${esc(fmtDate(sc.d))} scan</span>${f.text ? `<span class="small block">${esc(f.text)}</span>` : ''}</div>
          ${f.rec === 'urgent' ? pill('bad', 'Urgent: contact your doctor now') : due ? pill(due <= today ? 'bad' : 'warn', `${due <= today ? 'Due' : 'Repeat by'} ${fmtDate(due)}`) : pill('warn', RECS.find((r) => r[0] === f.rec)[1])}<button class="btn ghost sm" data-act="wb-done" data-s="${sc.id}" data-id="${f.id}">Done</button></li>`).join('')}</ul></section>` : ''}
      <section class="card"><div class="card-h"><h2>Your scans</h2><a class="btn ghost sm" href="#imaging">${icon('imaging', 16)} Open images</a></div>
        ${d.scans.length ? `<ul class="wb-scans">${d.scans.slice().sort((a, b) => b.d.localeCompare(a.d)).map((sc) => `<li><div class="row"><b>${esc(fmtDate(sc.d))} · ${esc(sc.type)}</b>${sc.where ? `<span class="small muted">${esc(sc.where)}</span>` : ''}<button class="lb-del" data-act="wb-sdel" data-id="${sc.id}" aria-label="Delete this scan">${icon('x', 14)}</button></div>
            ${sc.f.length ? `<ul class="small wb-f">${sc.f.map((f) => `<li>${esc(f.area)}${f.text ? `: ${esc(f.text)}` : ''} ${pill(RECS.find((r) => r[0] === f.rec)[2], RECS.find((r) => r[0] === f.rec)[1] + (f.rec === 'repeat' && f.months ? ` in ${f.months} mo` : ''))}${f.done ? ` ${pill('good', 'Done')}` : ''}</li>`).join('')}</ul>` : '<p class="small muted">No findings logged.</p>'}
            <form class="wb-addf" data-submit="wb-fadd" data-id="${sc.id}"><div class="row"><label class="small">Area <select name="area">${AREAS.map((a) => `<option>${a}</option>`).join('')}</select></label><label class="small">What the report says <input name="text" maxlength="160" placeholder="In your words or the report’s"></label>
              <label class="small">Report advises <select name="rec">${RECS.map(([k, l]) => `<option value="${k}">${l}</option>`).join('')}</select></label><label class="small">Repeat in (months) <input name="months" type="number" min="0" max="60" step="1"></label><button class="btn sm">Add finding</button></div></form></li>`).join('')}</ul>` : '<p class="small muted">No scans logged yet.</p>'}
        <form class="wb-add" data-submit="wb-sadd"><div class="row"><label class="small">Date <input name="d" type="date" required max="${today}" value="${today}"></label><label class="small">Scan <select name="type">${TYPES.map((t) => `<option>${esc(t[0])}</option>`).join('')}</select></label><label class="small">Where <input name="where" maxlength="60"></label><button class="btn sm">${icon('plus', 16)} Log a scan</button></div></form>
        <p class="fine">Copy what the report recommends. Myo doesn’t read scans or decide what a finding means: your radiologist and doctor do.</p></section>
      <section class="card"><div class="card-h"><h2>Common findings, in plain words</h2><span class="muted small">General information, not about your scan</span></div><dl class="wb-common">${COMMON.map(([t, x]) => `<dt>${esc(t)}</dt><dd class="small">${esc(x)}</dd>`).join('')}</dl></section>`;
  }

  const SRC = [['40884613', 'Martins da Fonseca et al. 2026', 'Whole-body MRI for opportunistic cancer detection in asymptomatic individuals: systematic review and meta-analysis', 'Eur Radiol'],
    ['30932247', 'Kwee and Kwee 2019', 'Whole-body MRI for preventive health screening: a systematic review of the literature', 'J Magn Reson Imaging'],
    ['30467245', 'Gibson et al. 2018', 'Potentially serious incidental findings on brain and body MRI of apparently asymptomatic adults: systematic review and meta-analysis', 'BMJ'],
    ['22911290', 'Hegenscheid et al. 2013', 'Potentially relevant incidental findings on research whole-body MRI in the general adult population', 'Eur Radiol'],
    ['34996801', 'Schmidt et al. 2022', 'Effects of whole-body MRI on outpatient health service costs: a general-population cohort study', 'BMJ Open'],
    ['19687093', 'Morris et al. 2009', 'Incidental findings on brain MRI: systematic review and meta-analysis', 'BMJ'],
    ['17978290', 'Vernooij et al. 2007', 'Incidental findings on brain MRI in the general population', 'N Engl J Med'],
    ['25430861', 'Brinjikji et al. 2015', 'Imaging features of spinal degeneration in asymptomatic populations: systematic review', 'AJNR Am J Neuroradiol'],
    ['15273333', 'Brenner and Elliston 2004', 'Estimated radiation risks potentially associated with full-body CT screening', 'Radiology'],
    ['33904776', 'Petralia et al. 2021', 'ONCO-RADS: guidelines for the acquisition, interpretation and reporting of whole-body MRI for cancer screening', 'Radiology'],
    ['28572266', 'Kratz et al. 2017', 'Cancer screening recommendations for individuals with Li-Fraumeni syndrome', 'Clin Cancer Res'],
    ['40072304', 'Achatz et al. 2025', 'Update on cancer screening recommendations for individuals with Li-Fraumeni syndrome', 'Clin Cancer Res'],
    ['39075300', 'Dacoregio et al. 2025', 'Baseline surveillance in Li-Fraumeni syndrome using whole-body MRI: systematic review and meta-analysis', 'Eur Radiol']];
  function scienceTab() {
    return `<div class="grid g-2"><section class="card"><div class="card-h"><h2>What the evidence says</h2></div><ul class="small">
        <li><b>Cancers found:</b> about 1.6 per 100 people with no symptoms (10 studies, 9,024 people). Most studies had a moderate to serious risk of bias.</li>
        <li><b>Other findings:</b> about 32 in 100 have a finding that is serious or uncertain; in one review about 16% of reported findings proved false alarms.</li>
        <li><b>Outcomes:</b> no study has followed scanned people long enough to show fewer deaths, and almost none checked how many cancers were missed.</li>
        <li><b>Where it works:</b> in Li-Fraumeni syndrome, yearly whole-body MRI finds most cancers at an early stage and is part of recommended surveillance.</li>
        <li><b>Radiation:</b> whole-body CT gives an estimated 0.08% lifetime risk of a fatal cancer per scan at age 45, rising to about 1.9% with yearly scans to 75. MRI uses no radiation.</li></ul></section>
      <section class="card"><div class="card-h"><h2>What Myo does and doesn’t do</h2></div><ul class="small"><li>Shows proven screening first, from your Cancer screening plan.</li><li>Helps you compare providers on the things that protect you, not on marketing.</li><li>Keeps your results and follow-up dates so nothing is lost.</li><li>Never reads a scan, explains your specific finding, or recommends a provider.</li></ul></section></div>
      <section class="card"><div class="card-h"><h2>Sources</h2></div><ol class="small bc-ref">${SRC.map(([p, a, t, j]) => `<li><a href="https://pubmed.ncbi.nlm.nih.gov/${p}/" target="_blank" rel="noopener">${esc(a)}</a>. ${esc(t)}. <i>${esc(j)}</i>.</li>`).join('')}</ol></section>`;
  }

  OS.register('wbscan', {
    title: 'Whole-body scans', icon: 'imaging',
    render(s) {
      const TABS = [['decide', 'Should I?'], ['types', 'Compare scans'], ['prov', 'Compare providers'], ['results', 'Your results'], ['science', 'Science']];
      return `${OS.ui.head('Decide · compare · follow up', 'Whole-body scans', 'Whether a whole-body scan suits you, how scan types and providers compare, and a place to keep your results and follow-ups.')}
        <div class="wb bc fl"><div class="seg kt-tabs" role="tablist" aria-label="Whole-body scans">${TABS.map(([k, l]) => `<button role="tab" aria-selected="${WB.tab === k}" data-act="wb-tab" data-t="${k}">${l}</button>`).join('')}</div>
          ${{ decide: decideTab, types: typesTab, prov: providersTab, results: resultsTab, science: scienceTab }[WB.tab](s)}
          <p class="fine">Information to help you decide with your doctor. Myo doesn’t diagnose, read images or recommend providers.</p></div>`;
    }
  });
  OS.act('wb-tab', (el) => { WB.tab = ['decide', 'types', 'prov', 'results', 'science'].includes(el.dataset.t) ? el.dataset.t : 'decide'; OS.render(); });
  OS.act('wb-ask', (el) => { const k = el.dataset.k, v = el.dataset.v; if (!ASK.some((a) => a[0] === k) || !['yes', 'no'].includes(v)) return; save((d) => { d.ask[k] = d.ask[k] === v ? undefined : v; }); });
  OS.act('wb-qadd', (f) => { const E = f.elements, name = String(E.name.value || '').trim().slice(0, 60); if (!name) return; const reg = [...f.querySelectorAll('input[name="reg"]:checked')].map((x) => x.value).filter((x) => REG.some((r) => r[0] === x));
    save((d) => { if (d.quotes.length >= 4) return; d.quotes.push({ id: uid(), name, price: E.price.value === '' ? null : clamp(Math.round(+E.price.value), 0, 100000), mins: E.mins.value === '' ? null : clamp(Math.round(+E.mins.value), 0, 300), reg, f: {} }); }); });
  OS.act('wb-qdel', (el) => save((d) => { d.quotes = d.quotes.filter((q) => q.id !== el.dataset.id); }));
  OS.act('wb-feat', (el) => save((d) => { const q = d.quotes.find((x) => x.id === el.dataset.id), k = el.dataset.k; if (!q || !FEAT.some((f) => f[0] === k)) return; q.f[k] = q.f[k] === 'yes' ? 'no' : q.f[k] === 'no' ? undefined : 'yes'; }));
  OS.act('wb-sadd', (f) => { const E = f.elements, dd = String(E.d.value || ''); if (!/^\d{4}-\d{2}-\d{2}$/.test(dd) || dd > dayKey(new Date())) return; const type = TYPES.some((t) => t[0] === E.type.value) ? E.type.value : TYPES[0][0];
    save((d) => { d.scans.push({ id: uid(), d: dd, type, where: String(E.where.value || '').trim().slice(0, 60), f: [] }); }); });
  OS.act('wb-sdel', (el) => { if (!confirm('Delete this scan and its findings from Myo?')) return; save((d) => { d.scans = d.scans.filter((x) => x.id !== el.dataset.id); }); });
  OS.act('wb-fadd', (f) => { const E = f.elements, rec = RECS.some((r) => r[0] === E.rec.value) ? E.rec.value : 'none', area = AREAS.includes(E.area.value) ? E.area.value : 'Other';
    save((d) => { const sc = d.scans.find((x) => x.id === f.dataset.id); if (!sc) return; sc.f.push({ id: uid(), area, text: String(E.text.value || '').trim().slice(0, 160), rec, months: rec === 'repeat' && E.months.value !== '' ? clamp(Math.round(+E.months.value), 1, 60) : null, done: false }); });
    if (rec === 'urgent') OS.toast('Marked urgent: contact your doctor now. If you feel unwell, call your emergency number.'); });
  OS.act('wb-done', (el) => save((d) => { const sc = d.scans.find((x) => x.id === el.dataset.s), f = sc && sc.f.find((x) => x.id === el.dataset.id); if (f) f.done = true; }));
  OS.act('wb-care', () => { const F = followUps(data()); if (!F.length) return; OS.update((s) => { s.care = s.care || {}; s.care.questions = Array.isArray(s.care.questions) ? s.care.questions : []; F.forEach(({ sc, f }) => { const q = `About the ${f.area.toLowerCase()} finding on my ${fmtDate(sc.d)} scan: what is it, does it need follow-up, and when?`; if (!s.care.questions.includes(q)) s.care.questions.push(q); }); }); OS.toast('Added to Care: Visit prep'); });

  OS.wbscan = { KEY, read, write, data, verdict, followUps, TYPES,
    status(s) { const d = data(), F = followUps(d); if (F.length) return [`${F.length} follow-up${F.length === 1 ? '' : 's'} open`, F.some((x) => x.f.rec === 'urgent') ? 'bad' : 'warn']; return d.scans.length ? [`${d.scans.length} scan${d.scans.length === 1 ? '' : 's'} logged`, 'muted'] : ['Decide, compare, follow up', 'muted']; },
    // for Myo AI: counts and dates only, never what a finding says or which provider
    summary(s) { const d = data(); if (!d.scans.length && !Object.keys(d.ask).length && !d.quotes.length) return null; const F = followUps(d), v = verdict(s, d);
      return { guidance: v.k, scansLogged: d.scans.length, lastScan: d.scans.length ? d.scans.map((x) => x.d).sort().pop() : null, openFollowUps: F.length, urgentOpen: F.filter((x) => x.f.rec === 'urgent').length, nextFollowUp: F.map((x) => x.due).filter(Boolean).sort()[0] || null, providersCompared: d.quotes.length }; }
  };
})();
