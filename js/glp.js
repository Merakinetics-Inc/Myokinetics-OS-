/* ═══ MYO — WEIGHT-LOSS MEDICINE SUPPORT: for people whose clinician has already prescribed one ═══
   For GLP-1-type medicines (semaglutide, tirzepatide and others) that a prescriber chose. Myo helps with what sits
   around the medicine: protecting muscle (protein at every meal, strength training two or three days a week), eating
   well with a small appetite, a daily side-effect check, warning signs that need the prescriber or urgent care, what
   to tell a surgical team, what the trials say about stopping, and questions for the next visit.
   Myo never suggests, starts, stops, changes or doses a medicine, never says where to get one, and never talks about
   compounded versions. Its daily log stays on this device (localStorage "myo-glp"). */
(function () {
  'use strict';
  const { esc, icon, pill, dayKey, addDays, fmtDate, clamp } = OS;
  const KEY = 'myo-glp';
  let MEM = null;
  const read = () => { if (MEM) return MEM; try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { return {}; } };
  const write = (d) => { try { localStorage.setItem(KEY, JSON.stringify(d)); MEM = null; } catch { MEM = d; } };
  function data() { const d = read(); d.logs = d.logs && typeof d.logs === 'object' && !Array.isArray(d.logs) ? d.logs : {}; return d; }
  const GL = { tab: 'week' };
  const NAMES = /\b(semaglutide|tirzepatide|liraglutide|dulaglutide|exenatide|orforglipron|retatrutide|wegovy|ozempic|rybelsus|zepbound|mounjaro|saxenda|victoza|trulicity|foundayo)\b/i;
  const SE = [['nausea', 'Nausea'], ['constip', 'Constipation'], ['reflux', 'Heartburn or reflux'], ['full', 'Too full to eat']];
  const RED = [
    ['Severe stomach pain that won’t go away, sometimes spreading to your back, with or without vomiting', 'Urgent care now'],
    ['Pain in the upper right of your belly, fever, or yellow skin or eyes', 'Urgent care now'],
    ['Vomiting or diarrhoea that stops you keeping fluids down, or very little urine', 'Call your prescriber today'],
    ['Shaky, sweaty or confused, if you also take insulin or another medicine that lowers blood sugar', 'Treat the low, then call your prescriber'],
    ['A lump or swelling in your neck, trouble swallowing, or a hoarse voice that lasts', 'Call your prescriber'],
    ['Swelling of the face or throat, or trouble breathing', 'Emergency: call your local emergency number'],
    ['Low mood that won’t lift, or thoughts of harming yourself', 'Tell your prescriber; if you are in danger, call a crisis line now']
  ];
  function onIt(s) { try { const M = OS.record ? OS.record.R(s).hist.meds : []; return M.filter((m) => m && NAMES.test(String(m.name || ''))).map((m) => m.name); } catch { return []; } }
  function protein(s) {
    const p = s.profile || {}, w = +p.weightKg || 75, h = +p.heightCm || 0, ref = h ? Math.min(w, Math.round(25 * (h / 100) ** 2)) : w;
    return { ref, lo: Math.round(1.2 * ref), hi: Math.round(1.6 * ref), meal: Math.round((1.2 * ref) / 3) };
  }
  function week(d) { const out = []; for (let i = 6; i >= 0; i--) { const k = dayKey(addDays(new Date(), -i)); out.push([k, d.logs[k] || null]); } return out; }
  function stats(d) {
    const W = week(d), logged = W.filter(([, x]) => x), str = logged.filter(([, x]) => x.strength).length, prot = logged.filter(([, x]) => x.prot != null).map(([, x]) => +x.prot);
    const se = Object.fromEntries(SE.map(([k]) => [k, logged.length ? logged.reduce((a, [, x]) => a + (+x[k] || 0), 0) / logged.length : null]));
    return { logged: logged.length, strength: str, protAvg: prot.length ? Math.round(prot.reduce((a, b) => a + b, 0) / prot.length) : null, se };
  }
  function weekTab(s) {
    const d = data(), today = dayKey(new Date()), t = d.logs[today] || {}, P = protein(s), st = stats(d), names = onIt(s);
    const rec = OS.procedure && OS.procedure.recovery ? OS.procedure.recovery(s) : null;
    return `${names.length ? `<p class="small">${pill('good', 'In your medicines')} ${esc(names.join(', '))}</p>` : `<p class="small muted">No GLP-1-type medicine in your <a class="link" href="#meds">medicines list</a>. This page is for people whose clinician has already prescribed one.</p>`}
      ${rec && rec.phase === 'before' && rec.daysTo <= 21 ? `<p class="small" role="alert">${pill('warn', 'Procedure soon')} These medicines slow the stomach. Tell your surgical and anaesthesia team you take one: they decide if and when to pause it.</p>` : ''}
      <div class="en-tiles">
        <div class="en-tile"><span class="small muted">Protein a day</span><b class="num">${P.lo}–${P.hi} g</b><span class="small muted">About ${P.meal} g a meal</span></div>
        <div class="en-tile"><span class="small muted">Strength sessions</span><b class="num">${st.strength} of 2–3</b><span class="small muted">This week</span></div>
        <div class="en-tile"><span class="small muted">Protein so far</span><b class="num">${st.protAvg == null ? '—' : `${st.protAvg} g`}</b><span class="small muted">Average on logged days</span></div>
        <div class="en-tile"><span class="small muted">Days logged</span><b class="num">${st.logged} of 7</b><span class="small muted">Last 7 days</span></div></div>
      <section class="card"><div class="card-h"><h2>Today</h2></div>
        <form data-submit="gl-log">${SE.map(([k, l]) => `<fieldset class="gt-scale"><legend class="small">${l}</legend>${['None', 'Mild', 'Moderate', 'Severe'].map((x, i) => `<label><input type="radio" name="${k}" value="${i}" ${(+t[k] || 0) === i ? 'checked' : ''}><span>${x}</span></label>`).join('')}</fieldset>`).join('')}
          <div class="row"><label class="small">Protein today (g) <input name="prot" type="number" min="0" max="400" step="5" value="${t.prot != null ? t.prot : ''}"></label><label class="small">Water (glasses) <input name="water" type="number" min="0" max="30" step="1" value="${t.water != null ? t.water : ''}"></label>
            <label class="en-sw2 small"><input type="checkbox" name="strength" ${t.strength ? 'checked' : ''} ${rec && rec.phase === 'recovering' ? 'disabled' : ''}> Strength session done</label><button class="btn">Save today</button></div></form>
        ${rec && rec.phase === 'recovering' ? '<p class="fine">Strength training is paused while you recover from surgery, until your surgical team clears you.</p>' : ''}</section>
      <section class="card"><div class="card-h"><h2>This week</h2></div>
        <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Day</th>${SE.map(([, l]) => `<th>${l}</th>`).join('')}<th>Protein</th><th>Strength</th></tr></thead><tbody>
          ${week(d).map(([k, x]) => `<tr><td>${esc(fmtDate(k))}</td>${x ? SE.map(([key]) => `<td>${['—', 'Mild', 'Moderate', 'Severe'][+x[key] || 0]}</td>`).join('') + `<td class="num">${x.prot != null ? `${x.prot} g` : '—'}</td><td>${x.strength ? 'Yes' : '—'}</td>` : `<td colspan="${SE.length + 2}" class="muted small">Not logged</td>`}</tr>`).join('')}</tbody></table></div>
        ${Object.values(st.se).some((v) => v != null && v >= 1.5) ? `<p class="small">${pill('warn', 'Worth raising')} Side effects have been moderate on average this week. Tell your prescriber: they decide what to change.</p>` : ''}</section>`;
  }
  function muscleTab(s) {
    const P = protein(s);
    return `<div class="grid g-2"><section class="card"><div class="card-h"><h2>Protect your muscle</h2></div>
        <p class="small">When weight comes off quickly, some of it is lean mass. In trials of these medicines, lean mass made up anywhere from about 15% to over 40% of the weight lost, depending on the study. Lean mass includes organs and water, not just muscle.</p>
        <ul class="small"><li><b>Protein at every meal:</b> Myo aims for ${P.lo} to ${P.hi} g a day for you (1.2 to 1.6 g per kg of ${P.ref} kg, a healthy reference weight), about ${P.meal} g a meal. Your clinician or dietitian may set a different number.</li>
          <li><b>Strength training</b> two or three days a week, working the big muscles. <a class="link" href="#training">Training</a> builds the sessions.</li>
          <li><b>Check, don't guess:</b> grip strength, sit-to-stand and a body composition scan show whether muscle is holding. <a class="link" href="#bodycheck">Full body check</a> · <a class="link" href="#bodycomp">Body composition</a></li></ul></section>
      <section class="card"><div class="card-h"><h2>Eating with a small appetite</h2></div>
        <ul class="small"><li>Protein first at each meal, then vegetables, then the rest.</li><li>Smaller meals, eaten slowly; stop at the first sign of fullness.</li><li>Greasy, fried and very sweet foods often make nausea worse.</li><li>Fibre and plenty of fluids help with constipation; so does walking.</li><li>Alcohol hits harder on an empty stomach.</li><li>Not hungry is not the same as not needing food: aim for the protein even on low days.</li></ul></section></div>`;
  }
  function safeTab(s) {
    return `<section class="card"><div class="card-h"><h2>Warning signs</h2><span class="muted small">Don't wait for your next visit</span></div>
        <ul class="gl-red">${RED.map(([t, a]) => `<li><span class="small">${esc(t)}</span>${pill(a.startsWith('Emergency') || a.startsWith('Urgent') ? 'bad' : 'warn', a)}</li>`).join('')}</ul>
        <div class="row"><a class="btn ghost sm" href="#emergency">${icon('sos', 16)} Emergency and SOS</a></div>
        <p class="fine">In a large health-records study, these medicines were linked with higher rates of pancreatitis, bowel obstruction and slowed stomach emptying than another weight-loss medicine. These are uncommon, which is why they are easy to miss.</p></section>
      <div class="grid g-2"><section class="card"><div class="card-h"><h2>Before surgery or a scope</h2></div><p class="small">These medicines slow the stomach, which matters for anaesthesia. Tell your surgical and anaesthesia team you take one, as early as you can. They decide whether and when to pause it.</p></section>
        <section class="card"><div class="card-h"><h2>Pregnancy</h2></div><p class="small">If you are pregnant, could be, or are planning to be, tell your prescriber now. These medicines are not used in pregnancy.</p></section></div>
      <section class="card"><div class="card-h"><h2>If it stops</h2></div>
        <p class="small">In the trials, most people regained much of the weight after stopping: about two-thirds within a year for semaglutide, and switching to placebo after tirzepatide brought substantial regain. Strength, protein, sleep and food habits built while on the medicine are what you keep. Plan the long term with your prescriber.</p></section>`;
  }
  function visitTab(s) {
    const d = data(), st = stats(d), P = protein(s);
    const facts = [`Side effects this week: ${SE.map(([k, l]) => `${l.toLowerCase()} ${st.se[k] == null ? 'not logged' : ['none', 'mild', 'moderate', 'severe'][Math.round(st.se[k])]}`).join(', ')}.`, `Protein: ${st.protAvg == null ? 'not logged' : `about ${st.protAvg} g a day`} (aim ${P.lo}–${P.hi} g).`, `Strength sessions this week: ${st.strength}.`];
    const Q = ['Are my side effects something to act on?', 'How will we check I am keeping muscle (strength, body composition)?', 'What is the long-term plan, and what happens if I stop?', 'Is there anything about my other medicines or conditions to watch?', 'Should I see a dietitian?'];
    return `<section class="card"><div class="card-h"><h2>For your next visit</h2><button class="btn ghost sm" data-act="gl-q">Add questions to Care</button></div>
        <ul class="small">${facts.map((f) => `<li>${esc(f)}</li>`).join('')}</ul><h3 class="small muted">Questions to ask</h3><ol class="small">${Q.map((q) => `<li>${esc(q)}</li>`).join('')}</ol>
        <p class="fine">Myo records; your prescriber decides. Myo never suggests a medicine, a dose or a change.</p></section>`;
  }
  const SRC = [['33567185', 'Wilding et al. 2021', 'Once-weekly semaglutide in adults with overweight or obesity (STEP 1)', 'N Engl J Med'], ['35441470', 'Wilding et al. 2022', 'Weight regain after withdrawal of semaglutide: STEP 1 extension', 'Diabetes Obes Metab'],
    ['35658024', 'Jastreboff et al. 2022', 'Tirzepatide once weekly for the treatment of obesity (SURMOUNT-1)', 'N Engl J Med'], ['38078870', 'Aronne et al. 2024', 'Continued tirzepatide for maintenance of weight reduction (SURMOUNT-4)', 'JAMA'],
    ['37952131', 'Lincoff et al. 2023', 'Semaglutide and cardiovascular outcomes in obesity without diabetes (SELECT)', 'N Engl J Med'], ['37796527', 'Sodhi et al. 2023', 'Risk of gastrointestinal adverse events with GLP-1 receptor agonists for weight loss', 'JAMA'],
    ['38937282', 'Neeland et al. 2024', 'Changes in lean body mass with GLP-1-based therapies and mitigation strategies', 'Diabetes Obes Metab'], ['40450457', 'Mozaffarian et al. 2025', 'Nutritional priorities to support GLP-1 therapy for obesity: a joint advisory', 'Am J Clin Nutr']];
  OS.register('glp', {
    title: 'Weight-loss medicine support', icon: 'meds',
    render(s) {
      const TABS = [['week', 'This week'], ['muscle', 'Muscle and food'], ['safe', 'Safety'], ['visit', 'Next visit']];
      return `${OS.ui.head('Prescribed by your clinician · supported by Myo', 'Weight-loss medicine support', 'If your clinician has prescribed a GLP-1-type medicine, Myo helps you keep muscle, eat well, spot warning signs and get the most from each visit.')}
        <div class="gl bc fl"><div class="seg kt-tabs" role="tablist" aria-label="Weight-loss medicine support">${TABS.map(([k, l]) => `<button role="tab" aria-selected="${GL.tab === k}" data-act="gl-tab" data-t="${k}">${l}</button>`).join('')}</div>
          ${{ week: weekTab, muscle: muscleTab, safe: safeTab, visit: visitTab }[GL.tab](s)}
          <section class="card"><div class="card-h"><h2>Sources</h2></div><ol class="small bc-ref">${SRC.map(([p, a, t, j]) => `<li><a href="https://pubmed.ncbi.nlm.nih.gov/${p}/" target="_blank" rel="noopener">${esc(a)}</a>. ${esc(t)}. <i>${esc(j)}</i>.</li>`).join('')}</ol></section>
          <p class="fine">Myo never suggests, starts, stops or doses a medicine, and never says where to get one. Your prescriber decides.</p></div>`;
    }
  });
  OS.act('gl-tab', (el) => { GL.tab = ['week', 'muscle', 'safe', 'visit'].includes(el.dataset.t) ? el.dataset.t : 'week'; OS.render(); });
  OS.act('gl-log', (f) => {
    const E = f.elements, d = data(), k = dayKey(new Date()), num = (n, max) => (E[n].value === '' ? null : clamp(Math.round(+E[n].value), 0, max));
    d.logs[k] = { ...Object.fromEntries(SE.map(([key]) => [key, clamp(+E[key].value || 0, 0, 3)])), prot: num('prot', 400), water: num('water', 30), strength: !!(E.strength && E.strength.checked && !E.strength.disabled) };
    const keys = Object.keys(d.logs).sort(); if (keys.length > 400) keys.slice(0, keys.length - 400).forEach((x) => delete d.logs[x]);
    write(d); OS.toast(Object.values(d.logs[k]).some((v, i) => i < SE.length && v >= 3) ? 'Saved. Severe side effects: check the warning signs and tell your prescriber.' : 'Saved'); OS.render();
  });
  OS.act('gl-q', () => { const Q = ['Are my side effects something to act on?', 'How will we check I am keeping muscle?', 'What is the long-term plan, and what happens if I stop?']; OS.update((s) => { s.care = s.care || {}; s.care.questions = Array.isArray(s.care.questions) ? s.care.questions : []; Q.forEach((q) => { if (!s.care.questions.includes(q)) s.care.questions.push(q); }); }); OS.toast('Added to Care: Visit prep'); });
  OS.glp = { KEY, read, write, data, onIt, protein, stats,
    status(s) { const n = onIt(s), st = stats(data()); return st.logged ? [`${st.strength} strength session${st.strength === 1 ? '' : 's'} this week`, st.strength >= 2 ? 'good' : 'muted'] : n.length ? ['Support for your medicine', 'muted'] : ['For a prescribed GLP-1 medicine', 'muted']; },
    summary(s) { const st = stats(data()); if (!st.logged) return null; return { daysLogged7d: st.logged, strengthSessions7d: st.strength, proteinAvgG: st.protAvg, proteinAimG: [protein(s).lo, protein(s).hi], sideEffectsAvg0to3: Object.fromEntries(Object.entries(st.se).map(([k, v]) => [k, v == null ? null : Math.round(v * 10) / 10])) }; }
  };
})();
