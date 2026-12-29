/* ═══ MYO — GOVERNANCE: the rules Myo runs by, and who controls what ═══
   Your data      · where each part of the member's data is kept right now (this device or their private account), from
                    the live settings: sign-in mode, s.consent (basic details, labs), s.record.localOnly (medical history),
                    and the parts that never leave the device; download, delete and integration keys
   Access         · the member's Myo role and what each role opens; facility roles in Facility OS
   Safety rules   · the rules every page follows (no diagnosis or medicine changes, neutral pauses, the surgery pause,
                    what is held back from the public site and why)
   AI             · what Myo AI reads and when
   Evidence       · cited studies, weekly retraction checks, graded evidence, the review queue
   Accountability · version and release notes, tests before every release and a daily live check, audit logs
   A read-out of real settings and rules: it changes nothing itself and stores nothing. */
(function () {
  'use strict';
  const { esc, pill } = OS;
  const have = (r) => !!OS.views[r] && !(OS.OMITTED || []).includes(r);
  const a = (r, t) => (have(r) ? `<a href="#${r}">${esc(t)}</a>` : esc(t));

  function dataCard(s) {
    const mode = OS.Persist.mode, signed = !!(OS.auth && OS.auth.user), syncs = mode === 'cloud' || mode === 'account';
    const C = s.consent || {}, hist = !!(s.record && s.record.localOnly);
    const where = (dev) => (!syncs ? pill('muted', 'This device') : dev ? pill('good', 'This device only') : pill('muted', mode === 'account' ? 'Your Claude account' : 'Your Myo account'));
    const rows = [['Basic details', C.basics === 'device'], ['Lab results', C.labs === 'device'], ['Medical history', hist], ['Everything else you log', false]];
    return `<section class="card"><div class="card-h"><h2>Your data</h2>${pill(syncs ? 'good' : 'muted', mode === 'cloud' ? 'Signed in · syncing' : mode === 'account' ? 'Saved to your Claude account' : mode === 'device' ? 'On this device' : 'Not saved')}</div>
      <ul class="gov-rows">${rows.map(([t, dev]) => `<li><span>${esc(t)}</span>${where(dev)}</li>`).join('')}</ul>
      <p class="small">Always on this device only, never synced: photos and scans, raw DNA files, raw brain recordings (only summary numbers are kept), your design chart and birth details, your after-death wishes, your emotion log, motion files (only their summaries are kept), and Facility OS records unless your facility uses a shared account.</p>
      <ul class="aft-list small"><li>Change where each part is kept: ${a('setup', 'Get started')} or ${a('record', 'Health record')} (medical history).</li>
        <li>Download everything, restore from a file, or delete it all, including your account: ${a('profile', 'Profile › Your data rights')}.</li>
        <li>Systems you let add data (clinics, devices, facilities) use keys you create and can revoke at any time: ${a('connect', 'Integrations › API')}. They can add, never read.</li>
        <li>Usage analytics are off unless you turn them on, never include health data, and respect Do Not Track.</li></ul>
      ${signed ? '' : '<p class="fine">Signed out, nothing leaves this device unless you open Myo inside Claude, where it saves privately to your Claude account.</p>'}</section>`;
  }

  function accessCard() {
    const role = OS.roles ? OS.roles.role : 'member', L = (OS.roles && OS.roles.LABEL) || {};
    const R = [['member', 'Everything for your own health and training'], ['coach', 'Adds case assessment and Myo Academy'], ['clinician', 'A coach, plus clinical sign-off on case assessments'], ['admin', 'Everything, plus staff roles']];
    return `<section class="card"><div class="card-h"><h2>Who can do what</h2>${pill('muted', `You: ${L[role] || role}`)}</div>
      <ul class="gov-rows">${R.map(([k, d]) => `<li class="${k === role ? 'is-on' : ''}"><span><b>${esc(L[k] || k)}</b><span class="small muted block">${esc(d)}</span></span></li>`).join('')}</ul>
      <p class="small">Only admins grant roles, and every change records who made it. Pages a role can’t open stay locked, and the server checks the role again for anything sensitive.</p>
      <p class="small">In ${a('facility', 'Facility OS')}, a shared facility has owners, managers and staff. Each person signs in with their own account, nobody sees another facility’s records, and every staff change goes into an audit log.</p></section>`;
  }

  const RULES = [
    ['No diagnosis, no medicine changes', 'Myo is for wellness and performance. It never diagnoses, and never starts, stops or doses a medicine or hormone. A clinician helps with any reading or result.'],
    ['Guidance, never a seller of medicines', 'Myo gives guidance and points to marketplaces. It never sells a medicine or drug, never picks one for you and earns nothing from one. Sellers of unapproved drugs, such as SARMs and “research” peptides, are kept out.'],
    ['Pauses, not alarms', 'When a result is outside the range Myo plans around, Myo stops planning for it and says so in neutral words. It doesn’t raise urgent warnings from a number.'],
    ['Emergencies go to people', 'Readings and results point to your local emergency number for anything urgent, and the Emergency page has first-aid steps and a CPR coach.'],
    ['Surgery comes first', 'For 42 days after a surgery you record, or until your surgical team clears you, hard training is paused everywhere in Myo.'],
    ['Screen before you heat, chill or pressurise', 'Recovery technologies have a safety screen; Facility OS won’t start a session without a current one, or while a clinician’s OK is missing.'],
    ['Held back until it’s cleared', 'The live ultrasound viewer and the Doppler monitor stay off the public site until a regulatory review. X-ray Mirror stays off until its author gives permission.'],
    ['Honest labels', 'Simulations, models and self-reflection tools say what they are, and estimates from a phone camera say they’re estimates.']
  ];

  OS.register('governance', {
    title: 'Governance', icon: 'shield',
    render(s) {
      const cited = (OS.CITED && OS.CITED.total) || 0;
      return `${OS.ui.head('Trust', 'Governance', 'The rules Myo runs by and who controls what: where your data lives, who can see it, the safety rules every page follows, how AI is used, and how Myo checks itself.')}
        <div class="grid g-2">${dataCard(s)}${accessCard()}</div>
        <section class="card"><div class="card-h"><h2>Safety rules every page follows</h2></div>
          <ol class="gov-rules">${RULES.map(([t, d]) => `<li><b>${esc(t)}</b><span class="small muted block">${esc(d)}</span></li>`).join('')}</ol></section>
        <div class="grid g-2"><section class="card"><div class="card-h"><h2>How AI is used</h2></div>
            <ul class="aft-list small"><li>Myo AI answers only when you ask. It gets a snapshot of summary numbers from your data, never your files, photos, scans or raw recordings.</li>
              <li>It works inside the same safety rules: no diagnosis, no medicine or hormone changes, deferring to your surgical team.</li>
              <li>Hosted Myo AI isn’t switched on for the public site yet; until it is, the coach built into Myo answers on your device. Inside Claude, Claude answers.</li>
              <li>Myo AI is graded against the same answer keys as people in ${a('academy', 'Myo Academy')}: whether it got the work right, not whether it sounded right.</li></ul></section>
          <section class="card"><div class="card-h"><h2>Evidence</h2></div>
            <ul class="aft-list small">${cited ? `<li>${cited} PubMed studies are cited on Myo’s pages, each linked where it’s used.</li>` : ''}
              <li>${a('watch', 'Live learning')} checks those studies every week for retractions, and reads new studies, trials, recalls and device clearances.</li>
              <li>Supplements, technologies and services are graded by evidence, and unproven ones are labelled as such.</li>
              <li>New trials and reviews raise a flag on the rules they touch in the ${a('evidence', 'evidence review queue')}. A rule changes only after a person reviews the evidence, never from an abstract alone.</li></ul></section></div>
        <section class="card"><div class="card-h"><h2>Accountability</h2></div>
          <ul class="aft-list small"><li>This is Myo ${esc(OS.VERSION)} (build ${esc(OS.BUILD)}). Every release is described in public release notes.</li>
            <li>Before every release, an automated test run checks every page, the safety rules, privacy, and the website and app-store builds; a daily check confirms the live site still works.</li>
            <li>The ${a('control', 'Control room')} can stop or limit any model, holds new studies until a person approves them, and keeps a record a reviewer can follow.</li>
            <li>Staff role changes and facility staff changes are recorded with who made them and when.</li>
            <li>How Myo is built, part by part: ${a('system', 'System')}. The rules in full: <a href="privacy.html">privacy policy</a> and <a href="terms.html">terms</a>.</li></ul>
          <p class="fine">${esc(OS.SAFETY)}</p></section>`;
    }
  });
  OS.governance = { RULES };
})();
