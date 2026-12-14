/* ═══ MYO — FOR ORGANIZATIONS: where Myo can be adopted, the standards each market asks for, and the member's own health-record link ═══
   Markets   · 11 markets (app stores, clinics, EHR app galleries, health plans, employers, gyms and coaches, teams, elder care,
               research, device makers, labs and pharmacies): what Myo gives each one today (linked pages), the gate to get in,
               status and the next step. Nothing is sold to organizations yet and no partnership is claimed.
   Standards · readiness computed from this build: FHIR R4 in and out, SMART on FHIR, HL7 v2, the Ingest API, phone health,
               and what isn't done yet (US Core validation, clinician launch, Bulk FHIR, CDS Hooks, BAA, security pack)
   Connect   · SMART on FHIR standalone patient launch (public client, PKCE S256). The member signs in at the health system;
               results come straight to this device; the access token lives in memory only and is dropped after reading;
               names, addresses and identifiers (the Patient resource) are never requested. Works with the public SMART
               test server today; each real health system needs Myo's client ID registered first.
   Export    · the member's record as a FHIR R4 Bundle (labs and vitals with LOINC codes, conditions, medicines, allergies,
               vaccines, procedures) with no name or identifiers, for any clinic or app that reads FHIR
   Pilot     · what an organization gets in a pilot and how member data is handled */
(function () {
  'use strict';
  const { esc, icon, pill, dayKey } = OS;
  const KEY = 'myo-fhirlink', SS = 'myo-smart-pending';
  const NATIVE = document.documentElement.dataset.shell === 'native';
  const A = { tab: 'markets', server: 'test', base: '', client: '', busy: '', err: '', found: null, pick: {} };
  const read = () => { try { const j = JSON.parse(localStorage.getItem(KEY) || 'null'); return j && typeof j === 'object' ? j : {}; } catch { return {}; } };
  const write = (d) => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* private mode */ } };
  const data = () => { const d = read(); d.links = Array.isArray(d.links) ? d.links.slice(-50) : []; return d; };
  const rerender = () => { if (OS.current === 'adopt') OS.render(); };
  const b64url = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const rand = (n) => b64url(crypto.getRandomValues(new Uint8Array(n)));
  const host = (u) => { try { return new URL(u).host; } catch { return 'a health system'; } };

  /* ── markets ── */
  const ST = { live: ['good', 'Live'], pilot: ['good', 'Ready to pilot'], reg: ['warn', 'Needs registration'], design: ['muted', 'In design'] };
  // [key, market, who adopts it, what Myo gives them today [[route, label]], the gate to get in, status, next step]
  const MARKETS = [
    ['stores', 'Public app stores', 'Anyone with a phone', [['today', 'Today'], ['beta', 'Beta program']], 'Apple and Google developer accounts, store review, privacy labels. The phone apps already build and pass checks.', 'reg', 'Open the two store accounts and submit the first build.'],
    ['clinics', 'Physical therapy, sports medicine and longevity clinics', 'Clinic owners and clinicians', [['doctor', 'Doctor mode chart'], ['surgery', 'Procedure care'], ['cases', 'Case assessment'], ['record', 'Health record'], ['consult', 'Longevity consulting']], 'A decision on holding protected health information (a business associate agreement per clinic) and a clinical lead who signs off the safety rules.', 'pilot', 'One clinic or coach running a supervised pilot (launch plan m3b).'],
    ['ehr', 'Hospital and EHR app galleries', 'Health systems on Epic, Oracle Health, athenahealth and others', [['adopt:connect', 'Health-record connect'], ['adopt:export', 'FHIR export']], 'Register Myo\'s app with each EHR vendor (free and self-service for Epic on FHIR). Epic\'s Connection Hub listing needs a live connection at one Epic customer first and costs $500 a year per product. Every health system runs its own security review.', 'reg', 'Register Myo on Epic on FHIR and with Oracle Health, then find a first health system.'],
    ['plans', 'Health plans and insurers', 'Medicare Advantage, Medicaid and marketplace plans', [['cancer', 'Cancer screening plan'], ['scorecard', 'Biomarker scorecard'], ['adopt:connect', 'Health-record connect']], 'US rules require these plans to offer a FHIR Patient Access API that members can connect apps to. Each plan, and Medicare\'s Blue Button 2.0, registers apps first (sandbox, then a production review).', 'design', 'Register on the Blue Button 2.0 sandbox and test claims import.'],
    ['employers', 'Employers and benefits platforms', 'HR and benefits teams', [['whole', 'Whole you'], ['mind', 'Mind'], ['secretary', 'Life manager']], 'Employers would only ever see group totals, never a person\'s data, and only for groups big enough that no one can be picked out. That reporting isn\'t built.', 'design', 'Design group-level reporting with a minimum group size.'],
    ['gyms', 'Gyms, coaches and trainers', 'Facility owners, coaches and personal trainers', [['training', 'Training and form check'], ['exercises', 'Exercise directory'], ['logbook', 'Log book']], 'A facility licence (planned from May 2027) and staff accounts. A member\'s data stays theirs; a coach sees only what the member shares.', 'pilot', 'List target gyms and run the first facility pilots (launch plan g4, m7).'],
    ['teams', 'Sports teams and performance programs', 'Strength coaches and sports scientists', [['neuromotor', 'Neuromotor lab'], ['symmetry', 'Symmetry lab'], ['bodycheck', 'Full body check']], 'Athlete consent for anything shared with staff, and a clear line between wellness numbers and medical decisions.', 'pilot', 'Offer a team pilot alongside the gym pilots.'],
    ['elder', 'Elder care and home health', 'Families, home-care agencies and senior living', [['emergency', 'Emergency and SOS'], ['meds', 'Medicines'], ['bodycheck', 'Sit-to-stand and walk tests']], 'Caregiver sharing (in design). Myo doesn\'t detect falls and isn\'t a medical alert service.', 'design', 'Design caregiver sharing with the member\'s consent.'],
    ['research', 'Research and clinical trials', 'Universities, hospitals and trial sponsors', [['watch', 'Trials feed'], ['profile', 'Data export'], ['bci', 'EEG files']], 'An ethics-approved study, consent for each study, and nothing shared by default. Myo shows trials but never enrolls anyone.', 'design', 'Write a study data-sharing consent and an export for researchers.'],
    ['devices', 'Device and wearable makers', 'Makers of sensors, scales, cuffs and therapy devices', [['connect', 'Integrations and Ingest API'], ['wearables', 'Wearables']], 'API keys issued per maker for the Ingest API; standard Bluetooth health devices already connect without any deal.', 'pilot', 'Issue the first maker keys for the Ingest API.'],
    ['labs', 'Labs and pharmacies', 'Lab networks and pharmacy chains', [['record', 'Lab import'], ['watch', 'Recall checks']], 'Result feeds need an agreement per lab. Today members import their own lab files (PDF, CSV, FHIR or HL7).', 'reg', 'Ask one lab network about a FHIR results feed.']
  ];
  const linkTo = ([r, l]) => { const [route, tab] = r.split(':'); return OS.views[route] ? `<button class="chip-btn" data-act="ad-go" data-r="${route}" data-t="${tab || ''}">${esc(l)}</button>` : ''; };
  function marketsTab() {
    const n = (k) => MARKETS.filter((m) => m[5] === k).length;
    return `<section class="card"><div class="ad-tiles">${[['live', 'Live'], ['pilot', 'Ready to pilot'], ['reg', 'Need registration'], ['design', 'In design']].filter(([k]) => n(k)).map(([k, l]) => `<div class="ad-tile"><b>${n(k)}</b><span>${l}</span></div>`).join('')}</div>
      <p class="small muted">Where Myo can be adopted beyond single members, what each market needs before it can buy, and where Myo stands. Nothing is sold to organizations yet and no partnership is claimed.</p></section>
      <div class="ad-list">${MARKETS.map(([k, name, who, gives, gate, st, next]) => `<section class="card ad-mk" id="ad-${k}">
        <div class="row ad-mk-top"><h3>${esc(name)}</h3>${pill(ST[st][0], ST[st][1])}</div>
        <p class="small muted">${esc(who)}</p>
        <p class="small"><b>Myo today:</b></p><div class="chips">${gives.map(linkTo).join('')}</div>
        <p class="small"><b>To get in:</b> ${esc(gate)}</p>
        <p class="small"><b>Next step:</b> ${esc(next)}</p></section>`).join('')}</div>`;
  }

  /* ── standards ── */
  function standards() {
    const has = (x) => !!x;
    return [
      ['FHIR R4 import (labs and vitals with LOINC codes)', has(OS.connect && OS.connect.parseInput) ? 'live' : 'design', 'Paste or upload a Bundle in Integrations, or connect a health record here.'],
      ['FHIR R4 export of the member\'s record', 'live', 'Labs, vitals, conditions, medicines, allergies, vaccines and procedures, with no name or identifiers.'],
      ['SMART on FHIR patient sign-in (standalone launch, PKCE)', 'live', 'Works with the public SMART test server. Each real health system needs Myo\'s client ID registered.'],
      ['SMART on FHIR clinician launch (Myo opened inside the EHR)', 'design', 'Needed for EHR app galleries; follows the clinic pilots.'],
      ['US Core profile validation', 'design', 'The export uses LOINC codes and US Core categories but hasn\'t been run through a validator yet.'],
      ['HL7 v2 lab results (ORU)', has(OS.connect) ? 'live' : 'design', 'Imported in the Integrations console; patient-identifying segments are never read.'],
      ['Myo Ingest API for device makers', has(OS.connect) ? 'live' : 'design', 'Documented endpoints, scopes and webhooks in Integrations.'],
      ['Apple Health and Health Connect (read-only)', 'live', 'In the phone apps.'],
      ['Bulk FHIR and backend services', 'design', 'For organization-wide data, only with consent; not built.'],
      ['CDS Hooks (suggestions inside the EHR)', 'design', 'Not built; would need the clinical decision support assessment first (launch plan m7b).'],
      ['Business associate agreement for clinics', 'reg', 'Decision pending (launch plan c5). Until then Myo doesn\'t hold clinic patient data.'],
      ['Security questionnaire pack and audit', 'design', 'Not started; health systems and employers ask for it before buying.']
    ];
  }
  function standardsTab() {
    const L = standards(), live = L.filter((x) => x[1] === 'live').length;
    return `<section class="card"><h3>Standards readiness</h3><p class="small muted">${live} of ${L.length} ready in this build. Each market above asks for some of these.</p>
      <table class="ad-std"><thead><tr><th>Standard</th><th>Status</th><th>Notes</th></tr></thead><tbody>${L.map(([n, st, note]) => `<tr><td>${esc(n)}</td><td>${pill(ST[st][0], ST[st][1].replace('Ready to pilot', 'Ready'))}</td><td class="small">${esc(note)}</td></tr>`).join('')}</tbody></table></section>`;
  }

  /* ── SMART on FHIR: connect a health record ── */
  const TEST_BASE = 'https://launch.smarthealthit.org/v/r4/sim/' + btoa(JSON.stringify({ e: '1', f: '1' })).replace(/=+$/, '') + '/fhir';
  const SCOPE = 'launch/patient patient/Observation.read patient/Condition.read patient/MedicationRequest.read patient/AllergyIntolerance.read patient/Immunization.read patient/Procedure.read';
  async function start(base, clientId) {
    base = String(base || '').trim().replace(/\/+$/, '');
    if (!/^https:\/\//.test(base)) throw new Error('The address must start with https://');
    const r = await fetch(base + '/.well-known/smart-configuration', { headers: { Accept: 'application/json' } });
    if (!r.ok) throw new Error("That server doesn't offer SMART sign-in.");
    const conf = await r.json();
    if (!/^https:\/\//.test(conf.authorization_endpoint || '') || !/^https:\/\//.test(conf.token_endpoint || '')) throw new Error("That server doesn't offer SMART sign-in.");
    if (Array.isArray(conf.code_challenge_methods_supported) && !conf.code_challenge_methods_supported.includes('S256')) throw new Error("That server doesn't support secure sign-in for apps like Myo (PKCE).");
    const verifier = rand(48), state = rand(18), redirect = location.origin + location.pathname.replace(/\/$/, '/index.html'); // one exact address to register with each health system
    const challenge = b64url(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier)));
    sessionStorage.setItem(SS, JSON.stringify({ base, clientId, verifier, state, token: conf.token_endpoint, redirect, at: Date.now() }));
    const q = new URLSearchParams({ response_type: 'code', client_id: clientId, redirect_uri: redirect, scope: SCOPE, state, aud: base, code_challenge: challenge, code_challenge_method: 'S256' });
    location.assign(conf.authorization_endpoint + '?' + q.toString());
  }
  const txt = (c) => (c && (c.text || ((c.coding || []).find((x) => x.display) || {}).display)) || '';
  const day = (v) => String(v || '').slice(0, 10);
  function mapRecord(res) {
    const out = { conditions: [], meds: [], allergies: [], vaccines: [], procedures: [], skipped: 0 };
    const bad = (s) => ['entered-in-error', 'not-done', 'cancelled', 'refuted'].includes(s);
    (res.Condition || []).forEach((c) => {
      const v = ((c.verificationStatus || {}).coding || [{}])[0].code, cs = ((c.clinicalStatus || {}).coding || [{}])[0].code, name = txt(c.code);
      if (!name || bad(v)) return void out.skipped++;
      out.conditions.push({ name, status: ['resolved', 'inactive', 'remission'].includes(cs) ? 'resolved' : 'active', since: +(c.onsetDateTime || '').slice(0, 4) || '' });
    });
    (res.MedicationRequest || []).forEach((m) => {
      const name = txt(m.medicationCodeableConcept) || (m.medicationReference && m.medicationReference.display) || '';
      if (!name || !['active', 'on-hold'].includes(m.status)) return void out.skipped++;
      out.meds.push({ name, dose: ((m.dosageInstruction || [])[0] || {}).text || '', why: txt((m.reasonCode || [])[0]) });
    });
    (res.AllergyIntolerance || []).forEach((a) => {
      const what = txt(a.code), vs = ((a.verificationStatus || {}).coding || [{}])[0].code;
      if (!what || bad(vs)) return void out.skipped++;
      out.allergies.push({ what, reaction: txt(((a.reaction || [])[0] || {}).manifestation && a.reaction[0].manifestation[0]) });
    });
    (res.Immunization || []).forEach((i) => { const what = txt(i.vaccineCode); if (!what || bad(i.status)) return void out.skipped++; out.vaccines.push({ what, d: day(i.occurrenceDateTime) }); });
    (res.Procedure || []).forEach((p) => {
      const what = txt(p.code); if (!what || bad(p.status)) return void out.skipped++;
      out.procedures.push({ what, year: +(p.performedDateTime || (p.performedPeriod && p.performedPeriod.start) || '').slice(0, 4) || '' });
    });
    // the same item often appears many times (refills, repeat diagnoses): keep one of each
    const uniq = (L, f) => { const seen = new Set(); return L.filter((x) => { const k = f(x).toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; }); };
    out.conditions = uniq(out.conditions, (x) => x.name); out.meds = uniq(out.meds, (x) => x.name); out.allergies = uniq(out.allergies, (x) => x.what);
    out.vaccines = uniq(out.vaccines, (x) => x.what + x.d); out.procedures = uniq(out.procedures, (x) => x.what + x.year);
    return out;
  }
  async function finish(st, code) {
    A.busy = 'Signing in at ' + host(st.base); A.err = ''; rerender();
    try {
      const body = new URLSearchParams({ grant_type: 'authorization_code', code, redirect_uri: st.redirect, client_id: st.clientId, code_verifier: st.verifier });
      const r = await fetch(st.token, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' }, body });
      let tk = await r.json().catch(() => ({}));
      if (!r.ok || !tk.access_token) throw new Error(tk.error_description || tk.error || 'Sign-in failed');
      const pid = tk.patient; if (!pid) throw new Error("The health system didn't say which record to read.");
      const auth = 'Bearer ' + tk.access_token; tk = null;
      const get = async (path) => {
        let url = st.base + '/' + path, out = [], pages = 0;
        while (url && pages < 5) {
          const res = await fetch(url, { headers: { Authorization: auth, Accept: 'application/fhir+json' } });
          if (!res.ok) { if ([401, 403, 404].includes(res.status)) break; throw new Error(`${path.split('?')[0]}: ${res.status}`); }
          const b = await res.json(); (b.entry || []).forEach((e) => { if (e.resource && e.resource.resourceType !== 'OperationOutcome') out.push(e.resource); });
          const nx = (b.link || []).find((l) => l.relation === 'next'); url = nx && /^https:\/\//.test(nx.url) ? nx.url : null; pages++;
        }
        return out;
      };
      const P = encodeURIComponent(pid), Q = [['Lab', `Observation?patient=${P}&category=laboratory&_count=100`], ['Vital', `Observation?patient=${P}&category=vital-signs&_count=100`], ['Condition', `Condition?patient=${P}&_count=100`], ['MedicationRequest', `MedicationRequest?patient=${P}&_count=100`], ['AllergyIntolerance', `AllergyIntolerance?patient=${P}&_count=100`], ['Immunization', `Immunization?patient=${P}&_count=100`], ['Procedure', `Procedure?patient=${P}&_count=100`]];
      const res = {};
      for (const [k, q] of Q) { A.busy = 'Reading ' + ({ Lab: 'lab results', Vital: 'vital signs', MedicationRequest: 'medicines', AllergyIntolerance: 'allergies', Immunization: 'vaccines' }[k] || k.toLowerCase() + 's'); rerender(); res[k] = await get(q).catch(() => []); }
      // results: through the same LOINC mapping as the Integrations console; vital signs only from the last 30 days
      const src = 'Health record · ' + host(st.base), cut = new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10);
      const parse = (L) => (L.length ? OS.connect.parseInput(JSON.stringify({ resourceType: 'Bundle', entry: L.map((resource) => ({ resource })) }), 'json', src) : []);
      const labs = parse(res.Lab).filter((it) => !it.err && it.marker), vitals = parse(res.Vital).filter((it) => !it.err && it.vital), oldV = vitals.filter((it) => (it.d || '') < cut).length;
      A.found = { host: host(st.base), at: new Date().toISOString(), labs, vitals: vitals.filter((it) => (it.d || '') >= cut), labTotal: res.Lab.length, vitalTotal: res.Vital.length, oldV, ...mapRecord(res) };
      A.pick = { labs: true, vitals: true, conditions: true, meds: true, allergies: true, vaccines: true, procedures: true };
      A.busy = ''; A.tab = 'connect'; rerender();
    } catch (e) { A.busy = ''; A.err = String(e.message || e); rerender(); }
  }
  // back from the health system's sign-in page: ?code=…&state=… (checked against what this tab started)
  (function back() {
    const p = new URLSearchParams(location.search); if (!p.has('state') || !(p.has('code') || p.has('error'))) return;
    let st = null; try { st = JSON.parse(sessionStorage.getItem(SS) || 'null'); } catch { /* none */ }
    history.replaceState(null, '', location.pathname + '#adopt'); A.tab = 'connect';
    if (!st || st.state !== p.get('state') || Date.now() - st.at > 15 * 60e3) { A.err = "That sign-in didn't start in this tab, so Myo ignored it."; return; }
    sessionStorage.removeItem(SS);
    if (p.get('error')) { A.err = 'The health system said: ' + (p.get('error_description') || p.get('error')); return; }
    setTimeout(() => finish(st, p.get('code')), 0);
  })();
  function importFound() {
    const f = A.found; if (!f) return;
    const pick = A.pick, items = [...(pick.labs ? f.labs : []), ...(pick.vitals ? f.vitals : [])].sort((a, b) => String(a.at || a.d || '').localeCompare(String(b.at || b.d || '')));
    const touched = new Set(items.filter((it) => it.marker).map((it) => it.marker));
    const n = items.length ? OS.connect.applyItems(items, 'Health record · ' + f.host) : 0;
    let added = 0;
    OS.update((s) => {
      const h = OS.record.R(s).hist, has = (L, k, v) => L.some((x) => String(x[k] || '').toLowerCase() === String(v).toLowerCase());
      const uid = () => 'fh' + Math.random().toString(36).slice(2, 9);
      if (pick.conditions) f.conditions.forEach((c) => { if (!has(h.conditions, 'name', c.name)) { h.conditions.push({ id: uid(), ...c }); added++; } });
      if (pick.meds) f.meds.forEach((m) => { if (!has(h.meds, 'name', m.name)) { h.meds.push({ id: uid(), ...m }); added++; } });
      if (pick.allergies) f.allergies.forEach((a) => { if (!has(h.allergies, 'what', a.what)) { h.allergies.push({ id: uid(), ...a }); added++; } });
      if (pick.vaccines) f.vaccines.forEach((v) => { if (!h.vaccines.some((x) => x.what === v.what && x.d === v.d)) { h.vaccines.push({ id: uid(), ...v }); added++; } });
      if (pick.procedures) f.procedures.forEach((p) => { if (!h.procedures.some((x) => x.what === p.what && String(x.year) === String(p.year))) { h.procedures.push({ id: uid(), ...p }); added++; } });
      // an older imported result never replaces a newer value already in the record
      s.markers.forEach((m) => { if (touched.has(m.id) && m.history && m.history.length) m.value = m.history[m.history.length - 1][1]; });
      if (OS.record.syncHistory) OS.record.syncHistory(s);
    }, { keepSample: true, render: false });
    const d = data(); d.links.push({ at: f.at, host: f.host, results: n, items: added }); write(d);
    A.found = null; OS.toast(`Added ${n} results and ${added} record items`); OS.render();
  }
  function connectTab() {
    const d = data(), f = A.found;
    if (A.busy) return `<section class="card"><p>${esc(A.busy)}…</p><p class="small muted">Your health record is read straight into this device.</p></section>`;
    if (f) {
      const rows = [['labs', 'Lab results Myo tracks', f.labs.length, `${f.labTotal - f.labs.length} other lab results aren't tracked by Myo yet and were left out`], ['vitals', 'Vital signs from the last 30 days', f.vitals.length, [f.oldV ? `${f.oldV} older readings` : '', f.vitalTotal - f.vitals.length - f.oldV > 0 ? `${f.vitalTotal - f.vitals.length - f.oldV} that Myo doesn't track yet` : ''].filter(Boolean).join(' and ') + (f.vitalTotal > f.vitals.length ? ' were left out' : '')], ['conditions', 'Conditions', f.conditions.length, ''], ['meds', 'Current medicines', f.meds.length, 'Only active prescriptions'], ['allergies', 'Allergies', f.allergies.length, ''], ['vaccines', 'Vaccines', f.vaccines.length, ''], ['procedures', 'Surgery and procedures', f.procedures.length, '']];
      return `<section class="card"><h3>Found in your record at ${esc(f.host)}</h3><p class="small muted">Nothing is added until you choose. Items already in your Health record are skipped.</p>
        <ul class="ad-found">${rows.map(([k, l, n, note]) => `<li><label><input type="checkbox" data-change="ad-pick" data-k="${k}" ${A.pick[k] && n ? 'checked' : ''} ${n ? '' : 'disabled'}> <b>${n}</b> ${esc(l)}</label>${note ? `<span class="small muted"> · ${esc(note)}</span>` : ''}</li>`).join('')}</ul>
        ${f.meds.length ? `<p class="small">Medicines: ${f.meds.slice(0, 6).map((m) => esc(m.name)).join(', ')}${f.meds.length > 6 ? '…' : ''}</p>` : ''}
        <div class="row"><button class="btn primary" data-act="ad-import">${icon('check')} Add to my Health record</button><button class="btn ghost" data-act="ad-discard">Discard</button></div></section>`;
    }
    if (NATIVE) return `<section class="card"><h3>Connect a health record</h3><p class="small">In the phone app this isn't ready yet: the health system's sign-in page needs a way back into the app, which comes with the store release. For now, connect from Myo on the web; your results then come to that browser. The FHIR export works here.</p></section>`;
    const test = A.server === 'test';
    return `${A.err ? `<section class="card ad-err"><p>${esc(A.err)}</p></section>` : ''}
      <section class="card"><h3>Connect a health record</h3>
        <p class="small">Sign in at your health system and Myo reads your lab results, vital signs, conditions, medicines, allergies, vaccines and procedures straight into this device. It uses SMART on FHIR, the standard that patient apps use with hospital records.</p>
        <div class="seg ad-srv" role="radiogroup" aria-label="Server"><button role="radio" aria-checked="${test}" data-act="ad-srv" data-v="test">Test server (made-up patients)</button><button role="radio" aria-checked="${!test}" data-act="ad-srv" data-v="own">My health system</button></div>
        ${test ? `<p class="small muted">The public SMART test server holds made-up patients. You'll pick one on its page, then come back here. Use it to see how a connection works.</p>`
        : `<form class="ad-own" data-submit="ad-own"><label class="field">Your health system's FHIR address<input name="base" type="url" placeholder="https://…/api/FHIR/R4" value="${esc(A.base)}" required></label>
            <label class="field">Myo's client ID for that system<input name="client" type="text" value="${esc(A.client)}" required></label>
            <p class="small muted">Myo isn't registered with health systems yet, so this needs a client ID from a clinic or health system piloting Myo. Your health system's app or patient portal help pages list its FHIR address.</p>
            <button class="btn primary" type="submit">${icon('link')} Connect</button></form>`}
        ${test ? `<button class="btn primary" data-act="ad-test">${icon('link')} Connect to the test server</button>` : ''}
      </section>
      <section class="card"><h3>What Myo asks for and keeps</h3><ul class="small">
        <li>Read-only access to results, conditions, medicines, allergies, vaccines and procedures. Myo never asks for your name, address or ID numbers, and never writes to your health record.</li>
        <li>The sign-in key lives only in this tab's memory and is thrown away once the reading is done. Nothing passes through Merakinetics.</li>
        <li>You choose what to add. Results Myo doesn't track yet are left out.</li></ul>
        ${d.links.length ? `<p class="small muted">Earlier connections: ${d.links.slice(-5).reverse().map((l) => `${esc(l.host)} on ${esc(day(l.at))} (${l.results} results, ${l.items} items)`).join('; ')}</p>` : ''}</section>`;
  }

  /* ── FHIR R4 export ── */
  function exportBundle(s) {
    const C = OS.connect || {}, LO = {}, VLO = {}, entries = [], ref = { reference: 'Patient/member' }, uuid = () => (crypto.randomUUID ? crypto.randomUUID() : rand(16));
    Object.entries(C.LOINC || {}).forEach(([code, id]) => { if (!LO[id]) LO[id] = code; });
    Object.entries(C.VITAL_LOINC || {}).forEach(([code, id]) => { if (!VLO[id]) VLO[id] = code; });
    const cat = (c) => [{ coding: [{ system: 'http://terminology.hl7.org/CodeSystem/observation-category', code: c }] }];
    const obs = (category, code, name, at, value, unit) => ({ resourceType: 'Observation', status: 'final', category: cat(category), code: { coding: code ? [{ system: 'http://loinc.org', code, display: name }] : [], text: name }, subject: ref, effectiveDateTime: at, valueQuantity: { value: Number(value), unit: unit || '' } });
    entries.push({ resourceType: 'Patient', id: 'member', meta: { tag: [{ code: 'no-identifiers', display: 'Exported from Myo without name or identifiers' }] } });
    (s.markers || []).forEach((m) => {
      const H = (m.history || []).filter((x) => x && x[1] != null && Number.isFinite(Number(x[1])));
      if (!H.length && m.value != null && Number.isFinite(Number(m.value)) && s.labsDate) H.push([s.labsDate, m.value]);
      H.forEach(([d, v]) => entries.push(obs('laboratory', LO[m.id], m.name, d, v, m.unit)));
    });
    ((s.medtech || {}).readings || []).forEach((r) => { const V = (C.VITALS || {})[r.k]; if (VLO[r.k] && Number.isFinite(Number(r.v))) entries.push(obs(r.k === 'steps' ? 'activity' : 'vital-signs', VLO[r.k], V ? V[0] : r.k, r.at, r.v, r.u)); });
    const h = OS.record && OS.record.R ? OS.record.R(s).hist : {};
    (h.conditions || []).forEach((c) => entries.push({ resourceType: 'Condition', subject: ref, code: { text: c.name }, clinicalStatus: { coding: [{ system: 'http://terminology.hl7.org/CodeSystem/condition-clinical', code: c.status === 'resolved' ? 'resolved' : 'active' }] }, ...(c.since ? { onsetDateTime: String(c.since) } : {}) }));
    (h.meds || []).forEach((m) => entries.push({ resourceType: 'MedicationStatement', status: m.stopped ? 'stopped' : 'active', subject: ref, medicationCodeableConcept: { text: m.name }, ...(m.dose ? { dosage: [{ text: m.dose }] } : {}), ...(m.why ? { reasonCode: [{ text: m.why }] } : {}) }));
    (h.allergies || []).forEach((a) => entries.push({ resourceType: 'AllergyIntolerance', patient: ref, code: { text: a.what }, ...(a.reaction ? { reaction: [{ manifestation: [{ text: a.reaction }] }] } : {}) }));
    (h.vaccines || []).forEach((v) => entries.push({ resourceType: 'Immunization', status: 'completed', patient: ref, vaccineCode: { text: v.what }, occurrenceDateTime: v.d || dayKey() }));
    (h.procedures || []).forEach((p) => entries.push({ resourceType: 'Procedure', status: 'completed', subject: ref, code: { text: p.what }, ...(p.year ? { performedDateTime: String(p.year) } : {}) }));
    return { resourceType: 'Bundle', type: 'collection', timestamp: new Date().toISOString(), entry: entries.map((resource) => ({ fullUrl: 'urn:uuid:' + uuid(), resource })) };
  }
  function counts(b) { const c = {}; b.entry.forEach((e) => { const t = e.resource.resourceType; c[t] = (c[t] || 0) + 1; }); return c; }
  async function downloadBundle() {
    const json = JSON.stringify(exportBundle(OS.state), null, 1), name = `myo-health-record-${dayKey()}.fhir.json`, dl = OS.caps && OS.caps.downloads;
    if (dl) { try { await dl.save({ filename: name, data: json }); OS.toast('Saved your FHIR file'); } catch { /* declined */ } return; }
    const url = URL.createObjectURL(new Blob([json], { type: 'application/fhir+json' }));
    const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000); OS.toast('Downloaded your FHIR file');
  }
  function exportTab(s) {
    const c = counts(exportBundle(s)), L = [['Observation', 'Lab results and vital signs'], ['Condition', 'Conditions'], ['MedicationStatement', 'Medicines'], ['AllergyIntolerance', 'Allergies'], ['Immunization', 'Vaccines'], ['Procedure', 'Procedures']];
    return `<section class="card"><h3>Take your record anywhere</h3>
      <p class="small">Download your Health record as a FHIR R4 file, the format clinics, hospitals and health apps use to exchange records. Lab results and vital signs carry LOINC codes where Myo knows them.</p>
      <div class="ad-tiles">${L.map(([k, l]) => `<div class="ad-tile"><b>${c[k] || 0}</b><span>${l}</span></div>`).join('')}</div>
      <p class="small muted">The file has no name, birth date, address or ID numbers. Mind data, genetic data and brain recordings are never included. Anyone you give the file to can read it, so share it only with people you trust.</p>
      <button class="btn primary" data-act="ad-export">${icon('download')} Download FHIR file</button>
      ${OS.views.doctor ? `<button class="btn ghost" data-act="ad-go" data-r="doctor" data-t="">Printable chart for a clinician</button>` : ''}</section>`;
  }

  /* ── pilot kit ── */
  function pilotTab() {
    return `<section class="card"><h3>What an organization gets in a pilot</h3><ul class="small">
        <li>Myo for each member on the web and in the phone apps, with the start page and a first-week plan.</li>
        <li>Staff accounts with roles, so a coach or clinician can work alongside members.</li>
        <li>Beta missions, an in-app feedback form and a weekly review of what members report.</li>
        <li>Standard data exchange: FHIR in and out, HL7 lab results, Bluetooth health devices and the Ingest API.</li></ul></section>
      <section class="card"><h3>How member data is handled</h3><ul class="small">
        <li>Each member owns their data. An organization sees only what a member chooses to share, such as a printed chart or a FHIR file.</li>
        <li>Mind data, mental-health answers, genetic data and brain recordings stay on the member's device.</li>
        <li>Member data is never sold. Myo gives wellness guidance and screening estimates, not diagnoses.</li>
        <li>Clinic patient data isn't held until the business associate agreement decision is made.</li></ul></section>
      <section class="card"><h3>What a pilot asks of the organization</h3><ul class="small">
        <li>A named lead, 20 to 50 members and eight weeks.</li>
        <li>Feedback every week through the in-app form.</li></ul>
        <p class="small muted">Pricing for organizations isn't set yet. Facility and clinic licences are planned after the first pilots.</p>
        <button class="btn primary" data-act="ad-pilot">${icon('send')} Ask about a pilot</button></section>`;
  }
  const PILOT_TXT = 'Pilot request for Myo\nOrganization:\nType (clinic, gym, team, employer, other):\nNamed lead and role:\nNumber of members:\nPreferred start:\nWhat you hope to learn:';
  async function askPilot() {
    const to = (window.MYO_CONFIG || {}).feedbackEmail;
    if (to) { location.href = `mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent('Myo pilot request')}&body=${encodeURIComponent(PILOT_TXT)}`; return; }
    try { await navigator.clipboard.writeText(PILOT_TXT); OS.toast('Copied a pilot request to paste into an email to Merakinetics'); } catch { OS.toast("Couldn't copy. Contact Merakinetics through the website."); }
  }

  /* ── page ── */
  OS.register('adopt', {
    title: 'Myo for organizations', icon: 'work',
    render(s) {
      const TABS = [['markets', 'Markets'], ['standards', 'Standards'], ['connect', 'Connect a record'], ['export', 'Export'], ['pilot', 'Pilot kit']];
      const body = { markets: marketsTab, standards: standardsTab, connect: connectTab, export: exportTab, pilot: pilotTab }[A.tab](s);
      return `${OS.ui.head('Where Myo fits', 'Myo for organizations', 'The markets that can adopt Myo, the health-data standards each one asks for, and the tools that let a member bring their record in and take it anywhere.')}
        <div class="ad"><div class="seg kt-tabs" role="tablist" aria-label="Myo for organizations">${TABS.map(([k, l]) => `<button role="tab" aria-selected="${A.tab === k}" data-act="ad-tab" data-t="${k}">${l}</button>`).join('')}</div>${body}</div>`;
    }
  });
  OS.act('ad-tab', (el) => { A.tab = ['markets', 'standards', 'connect', 'export', 'pilot'].includes(el.dataset.t) ? el.dataset.t : 'markets'; OS.render(); });
  OS.act('ad-go', (el) => { const r = el.dataset.r; if (r === 'adopt') { A.tab = el.dataset.t || 'markets'; OS.render(); } else if (OS.views[r]) OS.go(r); });
  OS.act('ad-srv', (el) => { A.server = el.dataset.v === 'own' ? 'own' : 'test'; A.err = ''; OS.render(); });
  OS.act('ad-test', async () => { try { A.err = ''; await start(TEST_BASE, 'myo-test'); } catch (e) { A.err = String(e.message || e); OS.render(); } });
  OS.act('ad-own', async (form) => { A.base = form.base.value.trim(); A.client = form.client.value.trim(); try { A.err = ''; await start(A.base, A.client); } catch (e) { A.err = String(e.message || e); OS.render(); } });
  OS.change('ad-pick', (el) => { A.pick[el.dataset.k] = el.checked; });
  OS.act('ad-import', importFound);
  OS.act('ad-discard', () => { A.found = null; OS.render(); });
  OS.act('ad-export', downloadBundle);
  OS.act('ad-pilot', askPilot);

  OS.adopt = {
    KEY, SCOPE, read, data, MARKETS, standards, exportBundle, mapRecord, start, finish, state: A,
    summary() { const d = data(), last = d.links[d.links.length - 1]; return { recordConnections: d.links.length, lastConnected: last ? day(last.at) : null, marketsReadyToPilot: MARKETS.filter((m) => m[5] === 'pilot').length }; }
  };
})();
