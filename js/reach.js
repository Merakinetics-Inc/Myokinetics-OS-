/* ═══ MYO — REACH THE BODY: every route into and out of the human body, what Myo reads through each one today,
   and what reaching further would take ═══
   Routes   · 18 routes in five regions. For each: what can be read there, what Myo reads today (checked against the
              pages actually in this build), the next reading step, what can be delivered or done through it, and the
              US device class that version sits in, with the regulation linked.
   Reads    · the reading layer Myo already runs, counted live, plus the free next steps
   Treating · the regulated side in one table, and what Myo would need before anyone could use it
   Brain    · the ladder from scalp to implant: what each rung reads, what it cannot do, and who may do it
   Sources  · the Code of Federal Regulations sections and FDA pages cited, each linked
   Myo reads and guides. It never treats, never stimulates and never delivers anything into a body. This page is
   education and engineering planning: nothing here is a treatment, and it stores nothing. */
(function () {
  'use strict';
  const { esc, icon, pill } = OS;
  const TABS = [['routes', 'Routes'], ['reads', 'What Myo reads'], ['treat', 'Treating and delivering'], ['brain', 'The brain ladder'], ['src', 'Sources']];
  const GROUPS = [['surface', 'Surface'], ['air', 'Breath and voice'], ['inside', 'Inside'], ['nerve', 'Nerves and muscle'], ['whole', 'Whole body']];
  const R = { tab: 'routes', group: 'all', open: null };

  const SRC = {
    iont: ['21 CFR 890.5525, Iontophoresis device (Class II)', 'https://www.ecfr.gov/current/title-21/chapter-I/subchapter-H/part-890/subpart-F/section-890.5525', 'Read 24 December 2026'],
    nmes: ['21 CFR 890.5850, Powered muscle stimulator (Class II)', 'https://www.ecfr.gov/current/title-21/chapter-I/subchapter-H/part-890/subpart-F/section-890.5850', 'Read 24 December 2026'],
    tens: ['21 CFR 882.5890, Transcutaneous electrical nerve stimulator for pain relief (Class II)', 'https://www.ecfr.gov/current/title-21/chapter-I/subchapter-H/part-882/subpart-F/section-882.5890', 'Read 24 December 2026'],
    pump: ['21 CFR 880.5725, Infusion pump (Class II)', 'https://www.ecfr.gov/current/title-21/chapter-I/subchapter-H/part-880/subpart-F/section-880.5725', 'Read 24 December 2026'],
    ide: ['FDA, Investigational Device Exemption (IDE)', 'https://www.fda.gov/medical-devices/premarket-submissions-selecting-and-preparing-correct-submission/investigational-device-exemption-ide', 'Read 24 December 2026']
  };
  const cite = (k, label) => `<sup class="ai-cite"><a href="${SRC[k][1]}" target="_blank" rel="noopener" title="${esc(SRC[k][0])}">${esc(label)}<span class="sr"> (source, opens a new tab)</span></a></sup>`;
  const has = (r) => !!(OS.views && OS.views[r]);
  const link = (r) => (has(r) ? `<a class="chip-btn" href="#${r}">${esc(OS.views[r].title)}</a>` : '');
  const links = (list) => { const h = (list || []).map(link).filter(Boolean).join(''); return h ? `<div class="rch-links">${h}</div>` : ''; };

  /* [id, group, name, what can be read there, Myo pages that read it, next reading step, what goes in, class, source key] */
  const L = (id, group, name, reads, pages, next, into, cls, src) => ({ id, group, name, reads, pages, next, into, cls, src });
  const ROUTES = [
    L('skin', 'surface', 'Skin', 'Pulse, heart-rate variability, skin temperature, movement, and chemistry in sweat.', ['heart', 'twinlive', 'recovery'],
      'Sweat patches that read sodium or lactate exist in research. None is a finished consumer product Myo could read.',
      'A patch carries a medicine slowly through the skin. A small current can push it in faster, which is called iontophoresis.',
      'Class II. For general drug delivery it is a prescription device with special controls.', 'iont'),
    L('light', 'surface', 'Light through the skin', 'Pulse waveform, blood oxygen and blood flow, read by shining light through tissue.', ['face', 'livescan', 'flow'],
      'Blood pressure from the pulse waveform, with no cuff. Myo leaves this out: the accuracy is not settled.',
      'Red and near-infrared light is sold for recovery. The evidence is thin, and what the seller claims decides how it is regulated.',
      'Depends on the claim. A wellness lamp is not regulated as a device; a treatment claim makes it one.', null),
    L('ear', 'surface', 'Ear canal and behind the ear', 'Brain waves from the ear, temperature, and pulse. The ear sits close to the brain and holds still.', ['bci', 'chip'],
      'Ear brain waves from the Myo Chip dock behind the ear. That is a concept, it senses only, and nothing is inserted or injected.',
      'A branch of the vagus nerve reaches the outer ear, so some devices send current there.',
      'A nerve stimulator. The class follows the claim and the nerve. Myo never stimulates.', null),
    L('eye', 'surface', 'Eye', 'Pupil response, eye movement, and photographs of the retina, the one place blood vessels can be seen directly.', ['face', 'areas'],
      'Pupil tests with the phone camera. Myo would label the numbers estimates, as it does for every camera measure.',
      'Drops for the surface of the eye. Injections into the eye are done in a clinic.',
      'A medicine, prescribed and dispensed by other people.', null),
    L('mouth', 'surface', 'Mouth and teeth', 'Gum health, and markers in saliva such as cortisol.', ['areas', 'care'],
      'Nothing new is needed. Care already tracks when a dental check-up is due.',
      'A tablet under the tongue reaches the blood quickly and skips the gut.',
      'A medicine. Myo points to where to get one and never supplies it.', null),
    L('nose', 'surface', 'Nose', 'Smell tests. Smell fades early in some brain conditions, years before anything else shows.', [],
      'A simple scratch-and-sniff test a person does themselves. Myo has no such test today.',
      'Sprays treat the nose itself. Research is testing whether some molecules can travel from the nose to the brain along the nerves there.',
      'A medicine. The route to the brain is research, not practice.', null),
    L('breath', 'air', 'Breath', 'Breathing rate and pattern, carbon dioxide, and volatile markers of how the body is burning fuel.', ['breathlab', 'metab'],
      'A cheap carbon-dioxide sensor would let Myo check breath pacing properly instead of counting breaths.',
      'An inhaler puts medicine straight into the lungs. Anaesthetic gases reach the whole body in seconds.',
      'A drug and device together. Gases are given by clinicians only.', null),
    L('voice', 'air', 'Voice', 'Speed, pauses and tremor in speech, which track tiredness and strain.', ['face', 'coach'],
      'Nothing new is needed: the microphone is already there and the processing stays on the device.',
      'Nothing goes in this way. Voice is read-only.',
      'Not a route in.', null),
    L('blood', 'inside', 'Blood', 'Nearly everything measurable: around 100 markers from one draw, from cholesterol to hormones.', ['record', 'aging'],
      'Nothing technical is missing. The work is getting results into the record, which Myo already reads from a PDF.',
      'Injections and drips. The fastest route in, and the least forgiving, because nothing can be taken back out.',
      'Class II for the pump itself. Whatever goes through it is a medicine.', 'pump'),
    L('gut', 'inside', 'Gut', 'What you eat, how digestion feels, markers in stool, and the mix of bacteria living there.', ['gut', 'fuel'],
      'Reading a stool-test PDF into the record, the same way blood results already arrive.',
      'Swallowing is the commonest route of all: slow, variable between people, and safe enough to use at home.',
      'A medicine or a supplement bought from others. Myo guides and never sells them.', null),
    L('urine', 'inside', 'Urine', 'Hydration, kidney markers, and some hormones.', ['record', 'areas'],
      'Home strip tests photographed with the phone. Reading colours from a photo is error-prone, so Myo has held off.',
      'Nothing routine goes in this way.',
      'Not a route in.', null),
    L('muscle', 'nerve', 'Muscle', 'Electrical activity, force, and how fast a muscle tires.', ['neuromotor', 'liftcoach', 'formcheck'],
      'A cheap armband that reads muscle electrical activity would plug into the file reader the Neuromotor lab already has.',
      'An injection into muscle. Electrical stimulation makes a muscle contract without the brain asking it to.',
      'Class II, a powered muscle stimulator.', 'nmes'),
    L('pnerve', 'nerve', 'Peripheral nerve', 'How fast signals travel along a nerve, and how reflexes behave.', ['symmetry', 'neuromotor'],
      'Reaction and tapping tests on the phone, which the Symmetry lab already runs.',
      'Current through the skin, an injection around a nerve, or a stimulator placed under it.',
      'Class II for current through the skin for pain. An implanted stimulator is a higher class.', 'tens'),
    L('scalp', 'nerve', 'Scalp', 'Brain waves through the skin of the head: cheap, safe, and blurry, because the skull spreads the signal out.', ['bci', 'brainrec', 'neuro'],
      'Dry, high-density headsets get better and cheaper every year, and Myo already reads standard recording files.',
      'Current or magnetic pulses through the skull. Myo records brain activity and never stimulates it.',
      'Varies by the claim and the device. Myo carries no protocol for any of it.', null),
    L('skull', 'nerve', 'Inside the skull', 'Electrodes on or in the brain read single cells, and give by far the clearest signal there is.', [],
      'Nothing Myo builds. Myo would be the app on top, connecting through a licensed maker\u2019s own software inside their approved study.',
      'Deep brain stimulation, and medicines put into the fluid around the brain.',
      'Investigational. A study needs an FDA investigational device exemption, a review board, and consent from every participant.', 'ide'),
    L('heart', 'whole', 'Heart and vessels', 'The electrical trace of each beat, blood pressure, and blood flow by ultrasound.', ['heart', 'flow'],
      'Pairing a validated blood pressure cuff, so readings arrive without being typed in.',
      'Catheters reach the heart through an artery, in a hospital.',
      'Clinical procedures, not anything an app does.', null),
    L('bone', 'whole', 'Bone', 'Density and body composition, from a scan that uses two X-ray energies.', ['body', 'bodycheck'],
      'Nothing new: Body composition already reads a DEXA report.',
      'Nothing routine goes in this way.',
      'Not a route in.', null),
    L('image', 'whole', 'Imaging', 'MRI, CT and ultrasound see inside without opening anything.', ['wbscan', 'scan'],
      'Reading more report formats into the record. Myo already takes several.',
      'Focused ultrasound can heat and destroy tissue, and in trials it briefly opens the barrier that keeps medicines out of the brain.',
      'A treatment device used in hospitals and trials.', null),
    L('field', 'whole', 'Around the body', 'Air quality, light, heat, noise and pollen, which change how a body performs without touching it.', ['env'],
      'Nothing new: Environment already reads local air, sun and heat.',
      'Nothing enters the body. Changing the room is the oldest intervention there is, and the only one with no class at all.',
      'Not a device.', null)
  ];
  const byId = Object.fromEntries(ROUTES.map((x) => [x.id, x]));
  const livePages = (x) => (x.pages || []).filter(has);
  const readNow = () => ROUTES.filter((x) => livePages(x).length > 0);

  /* ── routes ── */
  function routeCard(x) {
    const now = livePages(x), open = R.open === x.id;
    return `<article class="card rch-card">
      <div class="card-h"><h3>${esc(x.name)}</h3>${now.length ? pill('good', `Myo reads this`) : pill('muted', 'Not read yet')}</div>
      <p class="small">${esc(x.reads)}</p>
      ${now.length ? links(now.map((p) => p)) : ''}
      <button class="btn ghost sm" data-act="rch-open" data-id="${x.id}" aria-expanded="${open}">${open ? 'Hide' : 'Reaching in through here'}</button>
      ${open ? `<dl class="rch-dl">
        <dt>Next step for reading</dt><dd>${esc(x.next)}</dd>
        <dt>What can go in this way</dt><dd>${esc(x.into)}</dd>
        <dt>How that is regulated in the US</dt><dd>${esc(x.cls)}${x.src ? cite(x.src, 'rule') : ''}</dd>
        <dt>What Myo does</dt><dd>Reads, where it can. It never delivers anything, and never stimulates.</dd></dl>` : ''}</article>`;
  }
  function routesTab() {
    const list = R.group === 'all' ? ROUTES : ROUTES.filter((x) => x.group === R.group);
    const chips = [['all', 'All routes']].concat(GROUPS).map(([k, l]) => `<button role="tab" aria-selected="${R.group === k}" data-act="rch-grp" data-g="${k}">${esc(l)}</button>`).join('');
    return `<section class="card"><div class="card-h"><h2>Every way in and out</h2><span class="muted small">${ROUTES.length} routes · ${readNow().length} Myo reads today</span></div>
        <p class="small">A body is reached through a fixed set of doors: its surface, the air it moves, the fluids inside it, its nerves and muscles, and the fields and waves that pass through it. Each one can be read, and most can also be used to put something in. Myo uses the reading half.</p>
        <p class="fine">Myo reads and guides. It never treats, never stimulates and never delivers anything into a body. The regulation column describes the treating version, which other companies make and clinicians use.</p></section>
      <div class="seg kt-tabs" role="tablist" aria-label="Regions">${chips}</div>
      <div class="grid g-2 rch-grid">${list.map(routeCard).join('')}</div>`;
  }

  /* ── what Myo reads ── */
  function readsTab() {
    const now = readNow(), open = ROUTES.filter((x) => livePages(x).length === 0);
    const rows = now.map((x) => `<tr><th scope="row">${esc(x.name)}</th><td class="small">${esc(x.reads)}</td><td>${links(livePages(x)) || '<span class="muted small">—</span>'}</td></tr>`).join('');
    return `<section class="card"><div class="card-h"><h2>The reading layer Myo runs today</h2><span class="muted small">${now.length} of ${ROUTES.length} routes</span></div>
        <p class="small">Counted from the pages in this build, not from a plan. A route counts only when a page that reads it is here.</p>
        <div class="tbl-wrap"><table class="tbl compact"><caption class="sr">Routes Myo reads, and the pages that read them</caption>
          <thead><tr><th scope="col">Route</th><th scope="col">What it gives</th><th scope="col">Where in Myo</th></tr></thead><tbody>${rows}</tbody></table></div></section>
      <div class="grid g-2">
        <section class="card"><div class="card-h"><h2>Free next steps</h2></div>
          <ul class="nr-list">${ROUTES.filter((x) => x.next && !/^Nothing new/.test(x.next)).slice(0, 8).map((x) => `<li><b>${esc(x.name)}</b><span class="small muted block">${esc(x.next)}</span></li>`).join('')}</ul>
          <p class="fine">Each of these is reading only, needs no clearance, and costs nothing but the work.</p></section>
        <section class="card"><div class="card-h"><h2>Not read yet</h2></div>
          <ul class="nr-list">${open.map((x) => `<li><b>${esc(x.name)}</b><span class="small muted block">${esc(x.next)}</span></li>`).join('') || '<li class="small muted">Every route has a reader in this build.</li>'}</ul></section></div>`;
  }

  /* ── treating and delivering ── */
  function treatTab() {
    const real = ROUTES.filter((x) => x.src || !/^Not a route in\.|^Not a device\./.test(x.cls));
    const rows = real.map((x) => `<tr><th scope="row">${esc(x.name)}</th><td class="small">${esc(x.into)}</td><td class="small">${esc(x.cls)}${x.src ? cite(x.src, 'rule') : ''}</td></tr>`).join('');
    const need = [['A quality system', 'ISO 13485 for how the thing is designed, built and changed, with records that survive an inspection.'],
      ['A software lifecycle', 'IEC 62304 for medical-device software, and ISO 14971 risk management, applied to every release.'],
      ['A cleared or approved device', 'Either a partner\u2019s cleared device that Myo talks to, or Myo\u2019s own submission. Neither exists.'],
      ['A study, for anything investigational', 'An FDA investigational device exemption, a review board, and informed consent from every participant.'],
      ['A clinician who carries the decision', 'Someone licensed who decides, prescribes and is accountable. Software is not that person.'],
      ['Money and time', 'A cleared Class II device is a year or more of work. Class III is several years and a trial.']];
    return `<section class="card"><div class="card-h"><h2>What Myo will not do</h2></div>
        <ul class="nr-list"><li>Deliver, dose, start or stop a medicine, a hormone or anything else that enters a body.</li>
          <li>Stimulate the brain, a nerve or a muscle, or carry a protocol for doing so.</li>
          <li>Diagnose a condition, or treat one.</li>
          <li>Drive a treating device, even a cleared one, or hold the switch while it runs.</li>
          <li>Sell a medicine or a drug. Myo guides and points to marketplaces, and nothing more.</li></ul>
        <p class="fine">These are not limits of the code. They are what keeps Myo a wellness system rather than a regulated medical device, and they hold whatever a page could technically be made to do.</p></section>
      <section class="card"><div class="card-h"><h2>If a route were used to treat</h2></div>
        <p class="small">What already exists for each route, and how the United States regulates it. Every class here is a published classification, linked.</p>
        <div class="tbl-wrap"><table class="tbl compact"><caption class="sr">Delivery and treatment through each route, and its device class</caption>
          <thead><tr><th scope="col">Route</th><th scope="col">What goes in, or what is done</th><th scope="col">How it is regulated</th></tr></thead><tbody>${rows}</tbody></table></div>
        <p class="fine">Classes are the device itself, not the medicine. A medicine is approved separately, and the two together make a combination product.</p></section>
      <section class="card"><div class="card-h"><h2>What Myo would need first</h2></div>
        <ol class="rch-steps">${need.map(([t, d], i) => `<li><span class="rch-n">${i + 1}</span><div><b>${esc(t)}</b><p class="small">${esc(d)}</p></div></li>`).join('')}</ol>
        <p class="small">The honest order is the reverse of the excitement: the quality system and the partner come years before any member touches anything. Until then Myo is the layer that reads, explains and connects.${cite('ide', 'IDE')}</p></section>`;
  }

  /* ── the brain ladder ── */
  function brainTab() {
    const RUNG = [['Now', 'Brain waves from the scalp', 'A headset on the skin of the head. Myo reads live signals and standard recording files, turns them into features, and keeps the raw signal on the device.', 'Reads only. No diagnosis, no stimulation, no flashing lights.', ['bci', 'brainrec']],
      ['Now', 'What the brain does, read indirectly', 'Sleep, heart-rate variability, reaction time, mood and urges are all downstream of the brain, and all already in Myo.', 'A model of the brain, not a measurement of it, and labelled that way.', ['neuro', 'mindset', 'insights']],
      ['Next', 'Better scalp sensing', 'Dry, high-density headsets, more channels, and the same file formats. This is a device purchase, not a new category.', 'Still reading only.', ['bci']],
      ['Concept', 'The ear dock', 'The needle-free Myo Chip could read brain waves from behind the ear, for sleep and alertness. Nothing is inserted or injected, and it senses only.', 'Sense-only by design: a fault can stop data and nothing else.', ['chip']],
      ['Partner only', 'Electrodes inside the skull', 'Myo does not make an implant and never will. It would be the app on top of a licensed maker\u2019s device, inside their approved study, through their own software.', 'Needs an investigational device exemption, a review board and consent. Implanted systems today are for people with paralysis, in trials.', []],
      ['Never', 'Writing to the brain', 'Current, magnetic pulses or deep stimulation. Myo carries no protocol and drives no stimulator, at any rung. If you own a headset from another company, Myo can only keep your notes.', 'Out of scope permanently, not pending.', []]];
    const TONE = { Now: 'good', Next: 'good', Concept: 'muted', 'Partner only': 'warn', Never: 'bad' };
    return `<section class="card"><div class="card-h"><h2>Unlocking the brain, rung by rung</h2></div>
        <p class="small">The brain is reached from outside in: the skin of the head, then the ear, then the skull, then the tissue itself. Each rung gives a clearer signal and costs more in risk, money and permission. Myo climbs the reading side and stops where writing begins.</p>
        <ol class="rch-ladder">${RUNG.map(([w, t, d, b, pages]) => `<li><div class="card-h"><h3>${esc(t)}</h3>${pill(TONE[w] || 'muted', w)}</div>
          <p class="small">${esc(d)}</p><p class="small"><b>Boundary:</b> ${esc(b)}</p>${links(pages)}</li>`).join('')}</ol>
        <p class="fine">Neural data is treated as sensitive everywhere in Myo: raw signals stay on the device, only summaries are saved and only when chosen, and none of it is sold or used for advertising.${cite('ide', 'IDE')}</p></section>`;
  }

  /* ── sources ── */
  const srcTab = () => `<section class="card"><div class="card-h"><h2>Sources</h2></div>
      <ol class="ai-src">${Object.keys(SRC).map((k) => `<li><a href="${SRC[k][1]}" target="_blank" rel="noopener">${esc(SRC[k][0])}<span class="sr"> (opens a new tab)</span></a>${SRC[k][2] ? ` <span class="muted small">· ${esc(SRC[k][2])}</span>` : ''}</li>`).join('')}</ol>
      <p class="small">Device classes come from the Code of Federal Regulations, which is the published classification rather than anyone\u2019s summary of it. Classifications change, so check the linked section before relying on it.</p>
      <p class="fine">Education and engineering planning, not medical or legal advice. Myo is a wellness and performance system to use alongside your own care. Nothing on this page treats anyone, and this page stores nothing on your device.</p></section>`;

  OS.register('reach', {
    title: 'Reach the body', icon: 'link',
    render() {
      const body = { routes: routesTab, reads: readsTab, treat: treatTab, brain: brainTab, src: srcTab }[R.tab]();
      return `${OS.ui.head('Sensing \u00b7 access \u00b7 boundaries', 'Reach the body', 'Every route into and out of a body, what Myo reads through each one today, and exactly what reaching further would take.')}
        <div class="banner"><strong>Myo reads and guides. It never treats, never stimulates and never delivers anything.</strong> The treating column describes what other companies make and what clinicians do, so you can see where Myo stops and why.</div>
        <div class="seg kt-tabs" role="tablist" aria-label="Reach the body">${TABS.map(([k, l]) => `<button role="tab" aria-selected="${R.tab === k}" data-act="rch-tab" data-t="${k}">${esc(l)}</button>`).join('')}</div>
        ${body}`;
    }
  });
  OS.act('rch-tab', (el) => { R.tab = el.dataset.t; R.open = null; OS.render(); });
  OS.act('rch-grp', (el) => { R.group = el.dataset.g; OS.render(); });
  OS.act('rch-open', (el) => { R.open = R.open === el.dataset.id ? null : el.dataset.id; OS.render(); });
  OS.reach = { ROUTES, byId, readNow: () => readNow().map((x) => x.id) };
})();
