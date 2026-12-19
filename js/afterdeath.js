/* ═══ MYO — AFTER DEATH: caring for the body, the first hours, the choices, faith traditions and your wishes ═══
   First hours  · expected and unexpected deaths, who confirms a death, what not to disturb, the legal steps in
                  general terms, and the time-critical choices (tissue and organ donation)
   Caring       · what happens to the body in the first days (Doctor mode has the biology), gentle care, keeping the
                  body cool, the real infection risks and the myths, embalming and home funerals
   Options      · burial, natural burial, cremation, water cremation, human composting, body donation, at sea
   Faiths       · how twelve traditions care for the dead: timing, washing and preparing, burial or cremation, embalming
                  and autopsy, organ donation. Summaries of widely described practice; families and communities differ
   My wishes    · what you want, kept on this device only (localStorage "myo-afterdeath"), printable
   Practical guidance and education, not legal or religious advice: rules differ by country, state and faith. */
(function () {
  'use strict';
  const { esc, icon, pill } = OS;
  const KEY = 'myo-afterdeath';
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { return null; } };
  const write = (d) => { try { if (d) localStorage.setItem(KEY, JSON.stringify(d)); else localStorage.removeItem(KEY); } catch { /* memory only */ } };
  const A = { tab: 'hours', faith: 'islam' };
  const TABS = [['hours', 'The first hours'], ['care', 'Caring for the body'], ['options', 'Options for the body'], ['faith', 'Faith traditions'], ['wishes', 'My wishes'], ['sources', 'Sources']];
  const li = (xs) => `<ul class="aft-list">${xs.map((x) => `<li>${x}</li>`).join('')}</ul>`;

  /* ── the first hours ── */
  function hours() {
    return `<div class="grid g-2">
      <section class="card"><div class="card-h"><h2>If the death was expected</h2>${pill('muted', 'At home, with hospice or palliative care')}</div>
        ${li(['There is no emergency. Unless your care plan says otherwise, you don’t need to call emergency services.', 'Call the hospice team or the doctor. A nurse or doctor confirms the death and tells you what happens next.', 'Take your time. Many families sit with the person for hours, pray, or invite others to say goodbye.', 'Tell the team straight away about religious needs, such as who may touch the body, washing, or a burial within a day.'])}</section>
      <section class="card"><div class="card-h"><h2>If it was sudden or you’re not sure</h2>${pill('warn', 'Call your emergency number')}</div>
        ${li(['Call your local emergency number. If the person could still be alive, start CPR: <a href="#emergency">Emergency</a> has a CPR coach.', 'If the death was sudden, unexplained, violent or after an injury, don’t move, wash or tidy the body. The police, coroner or medical examiner may need to see things as they were.', 'Keep the medicines, notes and anything else that may explain what happened.'])}</section></div>
      <section class="card"><div class="card-h"><h2>The legal steps, in general</h2><span class="muted small">Rules and deadlines differ by country, state and county</span></div>
        <ol class="aft-steps"><li><b>Confirming the death.</b> A doctor, nurse or other authorised professional confirms it.</li><li><b>The cause of death.</b> A doctor completes a medical certificate. Sudden, unexplained, violent and some other deaths are reported to a coroner or medical examiner, who may order a post-mortem.</li><li><b>Registering the death.</b> It is registered with the authorities within a set time (in England and Wales, five days; in the US, the funeral director usually files the death certificate).</li><li><b>Permission for burial or cremation</b> follows registration. Then the funeral can go ahead.</li><li><b>Copies of the death certificate</b> are needed for banks, insurers, pensions and the will.</li></ol></section>
      <div class="grid g-2"><section class="card"><div class="card-h"><h2>Time-critical choices</h2></div>
        ${li(['<b>Organ donation</b> happens only in hospital, usually in intensive care, within minutes to hours. The hospital team raises it.', '<b>Tissue donation</b> (corneas, skin, bone, heart valves) is often possible within about a day of death, even after a death at home. Call your donation service quickly.', '<b>Whole-body donation</b> to a medical school usually has to be arranged in advance, and the school decides at the time whether it can accept.'])}</section>
      <section class="card"><div class="card-h"><h2>Find these early</h2></div>
        ${li(['The will, and who the executor is', 'An advance directive, funeral plan or written wishes (<button class="link" data-act="aft-tab" data-t="wishes">My wishes</button> in Myo)', 'Donor registration', 'The faith leader or community to call', 'Who must be told first'])}</section></div>`;
  }

  /* ── caring for the body ── */
  function care() {
    return `<section class="card"><div class="card-h"><h2>What happens in the first days</h2><a class="link small" href="#doctor">The biology in Doctor mode</a></div>
        ${li(['The body cools by roughly 1 °C an hour at first, depending on the room and clothing.', 'Blood settles to the lowest parts within hours, leaving purple-red patches. This is normal.', 'Muscles stiffen from about 2 to 6 hours, most by 12 hours, and relax again over the next one to two days.', 'At room temperature, changes from decomposition start within a day or two, faster in heat. Cooling slows them.'])}
        <p class="fine">Typical timings; they vary a lot with temperature, illness and body size.</p></section>
      <div class="grid g-2"><section class="card"><div class="card-h"><h2>Gentle care at home</h2><span class="muted small">Only if your tradition allows it, and only if the death isn’t being investigated</span></div>
        <ol class="aft-steps"><li>Wear disposable gloves and wash your hands afterwards.</li><li>Close the eyes with light pressure for a moment. A small damp cotton pad on each eyelid helps them stay closed.</li><li>Close the mouth. A rolled towel under the chin holds it until the jaw sets.</li><li>Lay the person flat on their back, with one pillow under the head. Straighten the legs and lay the arms by the sides before stiffness sets in.</li><li>Clean any soiling with a damp cloth. An incontinence pad underneath helps.</li><li>Remove jewellery only if the family wishes, and write down what was removed.</li><li>Cover with a sheet to the shoulders, or as your custom asks.</li></ol></section>
      <section class="card"><div class="card-h"><h2>Keeping the body cool</h2></div>
        ${li(['Turn the heating off, close curtains in sun, and open a window or use air conditioning.', 'A funeral home keeps the body refrigerated.', 'For a vigil at home, families use cooling pads or dry ice wrapped in cloth, never touching the skin. Dry ice gives off carbon dioxide: keep the room ventilated, handle it with gloves, and keep children and pets away.'])}
        <h3 class="aft-h3">Embalming and home funerals</h3>
        ${li(['Embalming is not required by law in most places for an ordinary death; it may be required for some transport across borders or long delays. Several faiths avoid it.', 'In the US, the FTC Funeral Rule says a funeral provider must give you an itemised price list and must not say embalming is required by law when it isn’t.', 'In many places families may keep the body at home for a few days and arrange the funeral themselves. Some places require a licensed funeral director for some steps.'])}</section></div>
      <section class="card aft-myth"><div class="card-h"><h2>Infection: the real risks and the myths</h2></div>
        <div class="grid g-2"><div>${li(['Most bodies carry no special infection risk to the people caring for them. The germs that cause most illnesses don’t survive long after death.', 'The main risk is contact with blood and body fluids (hepatitis B and C, HIV, gut infections): wear gloves, cover cuts, wash hands, and wash soiled linen on a hot cycle.', 'A few infections need trained teams and public-health rules for the body, such as Ebola and other viral haemorrhagic fevers, and cholera. Follow the instructions you are given.'])}</div>
          <div>${li(['<b>Myth:</b> dead bodies after a disaster cause epidemics. They don’t (WHO, ICRC). Rushed mass graves aren’t needed for health and make identifying people harder.', '<b>Myth:</b> you must not touch someone who has died. In ordinary deaths, holding a hand or kissing goodbye is safe; washing your hands afterwards is enough.'])}</div></div></section>`;
  }

  /* ── options for the body ── */
  const OPTIONS = [
    ['Burial', 'A coffin or casket in a cemetery, often with a vault or liner. Embalming is optional in most places.', 'Uses land; embalming fluids and vaults add materials.', 'Everywhere'],
    ['Natural (green) burial', 'No embalming, a shroud or biodegradable coffin, no vault; sometimes in protected woodland or meadow.', 'The body returns to the soil; some sites protect land.', 'Many countries; dedicated sites'],
    ['Cremation', 'About 1 to 3 hours at roughly 760–980 °C; bone fragments are processed into the ashes returned to the family.', 'Uses fuel and releases carbon dioxide.', 'Everywhere'],
    ['Water cremation', 'Alkaline hydrolysis: warm water and an alkali over several hours; the bones are returned like ashes.', 'Much less energy than flame cremation.', 'Some countries and a growing number of US states'],
    ['Human composting', 'Natural organic reduction: the body becomes soil over about one to two months in a vessel with plant material.', 'Low energy; the soil can be returned to the family.', 'A growing number of US states (Washington was first, in 2019)'],
    ['Body donation', 'Given to a medical school for teaching or research; remains are usually cremated and returned later.', 'Helps train doctors.', 'Usually arranged in advance'],
    ['Burial at sea', 'A body or ashes committed to the sea under rules on distance and depth.', 'Varies.', 'Allowed under national rules (in the US, set by the EPA)']
  ];
  function options() {
    return `<section class="card"><div class="card-h"><h2>Ways the body can be laid to rest</h2><span class="muted small">Check what’s legal where the person died</span></div>
      <div class="tbl-wrap"><table class="tbl aft-tbl"><thead><tr><th>Option</th><th>What happens</th><th>Environment</th><th>Where</th></tr></thead><tbody>${OPTIONS.map(([n, w, e, x]) => `<tr><th scope="row">${esc(n)}</th><td>${esc(w)}</td><td>${esc(e)}</td><td>${esc(x)}</td></tr>`).join('')}</tbody></table></div>
      <p class="fine">Organ and tissue donation can come before any of these. Some faiths allow only some options: see <button class="link" data-act="aft-tab" data-t="faith">Faith traditions</button>.</p></section>`;
  }

  /* ── faith traditions: [key, name, timing, preparing, burial or cremation, embalming and autopsy, organ donation] ── */
  const FAITHS = [
    ['islam', 'Islam', 'Burial as soon as possible, usually within 24 hours.', 'The body is washed (ghusl) by Muslims of the same sex (a spouse may wash a spouse), wrapped in plain white cloth (kafan), and the funeral prayer (salat al-janazah) is said.', 'Burial; cremation is not permitted. The body is laid on its right side facing the qibla, and where the law allows, in a shroud without a coffin.', 'Usually avoided unless the law requires them; ask for a prompt release.', 'Many scholars and Islamic councils permit it to save a life; views differ.'],
    ['judaism', 'Judaism', 'Burial quickly, traditionally within a day, but not on the Sabbath or major holy days.', 'The burial society (chevra kadisha) performs a ritual washing (tahara), by people of the same sex, and dresses the body in plain white shrouds. Someone stays with the body until burial (shmira).', 'Burial, traditionally in a plain wooden coffin. Orthodox and Conservative Judaism don’t permit cremation; Reform Judaism allows it.', 'Traditionally avoided unless the law requires them.', 'Widely supported across movements to save a life, often with a rabbi’s guidance.'],
    ['catholic', 'Catholic Christianity', 'No fixed time; a vigil, funeral Mass and committal are usual.', 'Anointing of the sick and prayers before death where possible; the family may wash and dress the body or leave it to the funeral director.', 'Burial is preferred; cremation is permitted if not chosen against the faith. Ashes should rest in a sacred place such as a cemetery, not be scattered or kept at home (Vatican, 2016).', 'Allowed; embalming is a family choice.', 'Supported; the Church calls it an act of love.'],
    ['orthodox', 'Orthodox Christianity', 'Usually within a few days, after prayers and a vigil.', 'The body is washed and dressed by family or the funeral director; prayers are read beside it.', 'Burial; cremation is generally not permitted.', 'Embalming varies by country and church.', 'Generally accepted as a gift; ask your priest.'],
    ['protestant', 'Protestant Christianity', 'No fixed time.', 'Usually left to the funeral director; practice varies by church.', 'Burial or cremation, both widely accepted. Latter-day Saints generally prefer burial.', 'A family choice.', 'Supported by most churches.'],
    ['hindu', 'Hinduism', 'Cremation usually within a day.', 'The family washes the body and dresses it, often in new white clothes, and lays it with the head to the south; a lamp is lit and prayers are said.', 'Cremation; young children and some holy people may be buried. The chief mourner, traditionally the eldest son, today often any close relative, begins the cremation. Ashes are later placed in a river, for many the Ganges.', 'Usually avoided unless the law requires them.', 'Generally accepted; giving is seen as a virtue. Views vary.'],
    ['buddhist', 'Buddhism', 'Varies widely by tradition and country.', 'Many prefer the body be left undisturbed for some hours while prayers or chanting continue; some Tibetan traditions ask for up to three days where possible.', 'Cremation is common; burial is also practised.', 'Varies; ask the family’s teacher.', 'Often seen as generosity; some traditions worry about disturbing the body soon after death.'],
    ['sikh', 'Sikhism', 'Cremation as soon as practical.', 'The family washes and dresses the body and keeps the five articles of faith (kakaars) on it, with uncut hair covered by a turban for men. Kirtan Sohila and Ardas are recited.', 'Cremation; burial or other means are acceptable where cremation isn’t possible. Ashes go into flowing water; no monuments.', 'Avoided unless the law requires them.', 'Supported by Sikh bodies as selfless service (seva).'],
    ['bahai', 'Bahá’í Faith', 'Burial without undue delay.', 'The body is washed and wrapped in a shroud of silk or cotton; a burial ring is placed on the finger of those over 15, and the Prayer for the Dead is said.', 'Burial, not cremation, within an hour’s journey of the place of death.', 'Embalming avoided unless the law requires it.', 'Permitted.'],
    ['jain', 'Jainism', 'Cremation, usually quickly.', 'Simple washing and dressing by the family, with prayers.', 'Cremation; ashes are placed in water.', 'Usually avoided.', 'Views vary; ask your community.'],
    ['zoro', 'Zoroastrianism', 'Prompt, with prayers over several days.', 'The body is tended by trained bearers, with prayers and traditional rites.', 'Traditionally placed in a tower of silence (dakhma) so as not to defile earth or fire; today many communities use burial or cremation where towers aren’t available.', 'Varies.', 'Views vary; ask your priest.'],
    ['secular', 'Humanist and secular', 'No fixed time.', 'As the family wishes.', 'Any option; often a celebrant-led ceremony about the person’s life.', 'A personal choice.', 'A personal choice; many support it.']
  ];
  function faith() {
    const F = FAITHS.find((x) => x[0] === A.faith) || FAITHS[0];
    const row = (h, t) => `<div class="aft-f"><dt>${h}</dt><dd>${esc(t)}</dd></div>`;
    return `<div class="seg sm aft-faiths" role="tablist" aria-label="Traditions">${FAITHS.map(([k, n]) => `<button role="tab" class="${A.faith === k ? 'on' : ''}" aria-selected="${A.faith === k}" data-act="aft-faith" data-k="${k}">${esc(n)}</button>`).join('')}</div>
      <section class="card"><div class="card-h"><h2>${esc(F[1])}</h2></div>
        <dl class="aft-dl">${row('Timing', F[2])}${row('Preparing the body', F[3])}${row('Burial or cremation', F[4])}${row('Embalming and post-mortem', F[5])}${row('Organ donation', F[6])}</dl>
        <p class="fine">A summary of widely described practice. Communities, countries and families differ: ask your faith leader or community. If a coroner or medical examiner must examine the body, tell them about religious needs early; many work to release the body quickly.</p></section>
      <section class="card"><p class="small">Japan: almost everyone is cremated, and most funerals are Buddhist; family members pass the bones into the urn with chopsticks. Indigenous peoples: practices differ by nation and community, and some return remains to ancestral land; follow the family and the elders.</p></section>`;
  }

  /* ── my wishes ── */
  const BODY = [['', 'Choose…'], ['burial', 'Burial'], ['natural', 'Natural (green) burial'], ['cremation', 'Cremation'], ['water', 'Water cremation'], ['compost', 'Human composting'], ['donate', 'Body donation to a medical school'], ['sea', 'Burial at sea'], ['undecided', 'Not decided yet']];
  function wishes() {
    const W = read() || {};
    const f = (id, label, input) => `<label class="field" for="${id}"><span>${label}</span>${input}</label>`;
    const t = (k, ph = '') => `<input id="aft-${k}" name="${k}" maxlength="200" value="${esc(W[k] || '')}" placeholder="${esc(ph)}">`;
    return `<section class="card"><div class="card-h"><h2>My wishes</h2><span class="muted small">Kept on this device only${W.at ? ` · saved ${esc(new Date(W.at).toLocaleDateString())}` : ''}</span></div>
      <p class="small">Writing your wishes down spares the people you love from guessing. Fill in only what you want; nothing here is legally binding. Tell someone where to find it, or print it and keep it with your will.</p>
      <form data-submit="aft-save" class="form-grid">
        ${f('aft-body', 'What should happen to my body', `<select id="aft-body" name="body">${BODY.map(([v, l]) => `<option value="${v}" ${W.body === v ? 'selected' : ''}>${l}</option>`).join('')}</select>`)}
        ${f('aft-faith', 'Faith or tradition to follow', t('faith', 'e.g. Muslim, Catholic, humanist'))}
        ${f('aft-rites', 'Rites, and who should prepare my body', t('rites', 'e.g. washing by my community'))}
        ${f('aft-organ', 'Organ and tissue donation', `<select id="aft-organ" name="organ">${[['', 'Choose…'], ['yes', 'Yes'], ['some', 'Only some organs or tissues'], ['no', 'No'], ['undecided', 'Not decided']].map(([v, l]) => `<option value="${v}" ${W.organ === v ? 'selected' : ''}>${l}</option>`).join('')}</select>`)}
        <label class="dc-unk"><input type="checkbox" name="registered" ${W.registered ? 'checked' : ''}> I’m on my country’s donor register</label>
        ${f('aft-first', 'Who should be told first', t('first', 'Name and how to reach them'))}
        ${f('aft-docs', 'Where my will and papers are', t('docs', 'e.g. with my solicitor, top drawer'))}
        ${f('aft-ceremony', 'The ceremony I’d like', t('ceremony', 'Place, music, readings, who leads it'))}
        ${f('aft-rest', 'Where my remains or ashes should go', t('rest', ''))}
        ${f('aft-other', 'Anything else', t('other', ''))}
        <div class="form-end"><button class="btn">Save my wishes</button>${read() ? '<button type="button" class="btn ghost" data-act="aft-print">Print</button>' : ''}</div></form>
      ${read() ? '<p class="fine"><button class="link small" data-act="aft-del">Delete my wishes from this device</button></p>' : ''}
      <p class="fine">An advance directive covers the care you want before death; ask your doctor or local health service how to make one where you live.</p></section>`;
  }

  /* ── sources ── */
  function sources() {
    return `<section class="card"><div class="card-h"><h2>Sources</h2></div><ol class="small aft-src">
      <li>ICRC, PAHO, WHO and IFRC. <i>Management of Dead Bodies after Disasters: A Field Manual for First Responders</i>, 2nd edition, 2016.</li>
      <li>World Health Organization. <i>Infection prevention and control for the safe management of a dead body in the context of COVID-19</i>, interim guidance, 2020.</li>
      <li>US Federal Trade Commission. <i>The FTC Funeral Rule</i> (16 CFR Part 453).</li>
      <li>Congregation for the Doctrine of the Faith. <i>Ad resurgendum cum Christo</i>, on burial and the conservation of ashes, 2016.</li>
      <li>Washington State Senate Bill 5001 (2019): natural organic reduction and alkaline hydrolysis.</li>
      <li>The timings of changes after death follow Doctor mode’s <a href="#doctor">Cell to corpse</a> tab and its sources.</li></ol>
      <p class="fine">Faith summaries describe widely published practice in each tradition and aren’t religious rulings. This page is general guidance, not legal advice: rules differ by country, state and county.</p></section>`;
  }

  OS.register('afterdeath', {
    title: 'After death', icon: 'family',
    render() {
      const body = { hours, care, options, faith, wishes, sources }[A.tab]();
      return `${OS.ui.head('Care and dignity', 'After death', 'What to do in the first hours, how to care for the body, the choices for laying someone to rest, how faiths honour the dead, and your own wishes.')}
        <div class="seg kt-tabs" role="tablist" aria-label="After death">${TABS.map(([k, l]) => `<button role="tab" class="${A.tab === k ? 'on' : ''}" aria-selected="${A.tab === k}" data-act="aft-tab" data-t="${k}">${l}</button>`).join('')}</div>
        <div class="aft">${body}</div>`;
    }
  });
  OS.act('aft-tab', (el) => { A.tab = TABS.some(([k]) => k === el.dataset.t) ? el.dataset.t : 'hours'; OS.render(); const m = document.getElementById('main'); if (m) m.scrollTop = 0; });
  OS.act('aft-faith', (el) => { A.faith = el.dataset.k; OS.render(); });
  OS.act('aft-save', (f) => {
    const E = f.elements, W = { at: new Date().toISOString(), registered: E.registered.checked };
    ['body', 'faith', 'rites', 'organ', 'first', 'docs', 'ceremony', 'rest', 'other'].forEach((k) => { const v = String(E[k].value || '').trim().slice(0, 200); if (v) W[k] = v; });
    write(W); OS.render(); OS.toast('Your wishes are saved on this device');
  });
  OS.act('aft-print', () => { try { window.print(); } catch { /* not available */ } });
  OS.act('aft-del', () => { write(null); OS.render(); OS.toast('Your wishes were deleted from this device'); });
  OS.afterdeath = { read };
})();
