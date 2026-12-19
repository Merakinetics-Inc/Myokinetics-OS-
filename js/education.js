/* ═══ MYO — EDUCATION: every way Myo teaches, in one place ═══
   Your learning · progress from Learn biology (s.learn: units passed, cards due for review) and, for staff, Myo Academy
   Paths         · four learning paths, each an ordered list of existing pages: for anyone, for training and movement,
                   for clinicians and staff, for organizations
   Every page    · every teaching page in this build with what it covers
   How Myo teaches · plain language, sources on the page (the PubMed count from js/citations.js), retraction checks,
                   evidence grades, and honest labels where something is a model, a simulation or not science
   A hub: it adds no lessons of its own and stores nothing. */
(function () {
  'use strict';
  const { esc, icon, pill } = OS;
  const PATHS = [
    ['anyone', 'For anyone', 'Start with how the body works, then see it in 3D and read your own results.', ['learn', 'atlas', 'body', 'explorer', 'doctor', 'aibio', 'record']],
    ['move', 'Training and movement', 'How muscles, joints and the nervous system work, and how to train them well.', ['moveanat', 'exercises', 'ar', 'neuromotor', 'symmetry', 'techlab']],
    ['staff', 'Clinicians, coaches and staff', 'The clinical view of each system, the case-assessment process and running a facility safely.', ['doctor', 'academy', 'cases', 'facility', 'evidence']],
    ['org', 'Organizations', 'What adopting Myo takes, the standards it uses, and how programs check their own claims.', ['adopt', 'consult', 'facility', 'governance']]
  ];
  const TEACH = ['learn', 'atlas', 'explorer', 'doctor', 'aibio', 'moveanat', 'exercises', 'brainrec', 'brainai', 'biocompute', 'biochem', 'practice', 'mindset', 'academy', 'evidence', 'watch', 'engine', 'techlab', 'consult', 'adopt', 'lifeos', 'whole'];
  const have = (r) => !!OS.views[r] && (!OS.canSee || OS.canSee(r)) && !(OS.OMITTED || []).includes(r);
  const link = (r) => `<a href="#${r}"><span class="su-ic">${icon(OS.views[r].icon, 18)}</span><span><b>${esc(OS.views[r].title)}</b><span class="small muted block">${esc((OS.navDesc || {})[r] || '')}</span></span></a>`;

  function progress(s) {
    const L = OS.learn && OS.learn.status ? OS.learn.status(s) : null, A = OS.academy && OS.academy.status && have('academy') ? OS.academy.status() : null;
    const row = (t, st, r) => `<li><a href="#${r}"><span><b>${esc(t)}</b></span>${st ? pill(st[1], st[0]) : pill('muted', 'Not started')}</a></li>`;
    return `<section class="card"><div class="card-h"><h2>Your learning</h2></div>
      <ul class="edu-prog">${L ? row('Learn biology', L, 'learn') : ''}${have('academy') ? row('Myo Academy (staff)', A, 'academy') : ''}</ul>
      <p class="fine">Learn biology brings back every question you missed on a spaced schedule (1, 3, 7, then 21 days) until it sticks.</p></section>`;
  }

  OS.register('education', {
    title: 'Education', icon: 'learn',
    render(s) {
      const cited = (OS.CITED && OS.CITED.total) || 0, pages = OS.CITED ? Object.keys(OS.CITED.pages || {}).length : 0;
      const all = TEACH.filter(have);
      return `${OS.ui.head('Learn', 'Education', 'Everything Myo teaches, from how a cell works to running a facility safely: learning paths, your progress, and how Myo keeps what it teaches honest.')}
        <div class="grid g-2">${progress(s)}
          <section class="card"><div class="card-h"><h2>How Myo teaches</h2></div>
            <ul class="aft-list small"><li>Plain language first; the clinical terms are explained, not assumed.</li>
              <li>Sources on the page: ${cited ? `${cited} PubMed studies are cited across ${pages} pages, ` : ''}and Live learning checks them every week for retractions.</li>
              <li>Evidence is graded, so a well-tested habit and an unproven gadget never look the same.</li>
              <li>Simulations, models and self-reflection tools say what they are: a spiking-brain simulator isn’t a brain, and the design chart isn’t science.</li>
              <li>Learning is for understanding. It never replaces a clinician, and Myo never diagnoses.</li></ul></section></div>
        <section class="card"><div class="card-h"><h2>Learning paths</h2><span class="muted small">Open them in order, or jump in anywhere</span></div>
          <div class="edu-paths">${PATHS.map(([k, t, d, list]) => { const L = list.filter(have); return L.length ? `<div class="edu-path"><h3>${esc(t)}</h3><p class="small muted">${esc(d)}</p><ol class="su-tools edu-steps">${L.map((r) => `<li>${link(r)}</li>`).join('')}</ol></div>` : ''; }).join('')}</div></section>
        <section class="card"><div class="card-h"><h2>Every teaching page</h2><span class="muted small">${all.length} in this version of Myo</span></div>
          <ul class="su-tools edu-all">${all.map((r) => `<li>${link(r)}</li>`).join('')}</ul></section>`;
    }
  });
  OS.education = { PATHS, TEACH };
})();
