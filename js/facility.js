/* ═══ MYO — FACILITY OS: Myo for hospitals, clinics, therapy and rehab centers, wellness centers, gyms and clubs ═══
   For the staff who run a facility. Five tabs:
   · Setup         the facility's type, size, hours and services. The type chooses which Myo tools, integrations and
                   compliance items apply (hospital, clinic, therapy and rehab, wellness or spa, gym or club, sports
                   team, longevity clinic, employer)
   · Recovery suite an equipment register (12 modalities: hyperbaric, cryotherapy, cold plunge, sauna, infrared,
                   contrast, red light, compression, percussion, float, PEMF, hot tub) with cleaning and service dates,
                   a live board with session timers against each modality's usual limit, and session logging
   · Members       a roster kept on this device, each member's safety screen (19 questions → for each modality: clear,
                   staff check, a clinician's OK first, or not today), rescreening every 90 days, and the link to the
                   member's own Myo: an integration key the member creates (Integrations › API, scope sessions:write
                   and optionally observations:write), so each logged session, with any vitals taken, goes straight
                   into the member's Myo through the Ingest API (supabase/functions/ingest)
   · Integrations  what connects today and what is planned, for each kind of facility: member link, sessions and vitals
                   in, FHIR R4, HL7 v2 and CSV in, SMART on FHIR record connect, FHIR export, webhooks out, wearables,
                   Bluetooth, Microsoft 365, booking systems, EHR write-back, shared facility accounts (built in)
   · Reports       sessions and minutes by modality, use of each unit against open hours, before-and-after ratings,
                   screening outcomes, a safety incident log, and CSV export
   A screening aid and an operations log, not a medical assessment: the facility's protocols and a clinician's judgment
   come first. Web only (left out of the app-store builds).
   Where records live
   · This device only (localStorage "myo-facility"), until the facility signs in and creates a facility account.
   · A shared facility account (supabase/migrations/20261219120000_facility_accounts.sql): owners, managers and staff
     signed in with their Myo accounts share one roster, board and log. Each device keeps a copy
     (localStorage "myo-facility@<id>") and syncs record by record: every change is sent at once through facility_put
     (queued in "myo-facility-q@<id>" while offline), and changes from other staff are pulled through facility_pull every
     15 seconds while the page is open. The newest write of a record wins; a record with an unsent local change isn't
     overwritten by a pull. Owners and managers change the setup and the staff list; every staff change is audited. */
(function () {
  'use strict';
  const { esc, icon, pill, dayKey, addDays, fmtDate, uid } = OS;
  const KEY = 'myo-facility';
  const EMPTY = () => ({ profile: {}, units: [], members: [], sessions: [], incidents: [], active: [] });
  const ls = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch { return null; } return null; };
  // the facility account in use on this device (null: this device only)
  const FA = { cur: ls('myo-facility-cur') || null, list: null, staff: null, role: null, name: '', err: '', busy: '', lastPull: null, syncAt: null, timer: null, confirm: null };
  const keyOf = () => (FA.cur ? `${KEY}@${FA.cur}` : KEY);
  const read = () => { try { return Object.assign(EMPTY(), JSON.parse(ls(keyOf()) || 'null') || {}); } catch { return EMPTY(); } };
  const write = (d) => { try { localStorage.setItem(keyOf(), JSON.stringify(d)); } catch { OS.toast('This browser couldn’t save. Check its storage settings.'); } };
  const edit = (fn) => { const before = read(), d = read(); fn(d); write(d); OS.render(); if (FA.cur) share(before, d); };
  const F = { tab: 'setup', screenFor: null, endFor: null, memberOpen: null, keyFor: null };

  /* ── sync with a shared facility account ── */
  const KINDS = { unit: 'units', member: 'members', session: 'sessions', incident: 'incidents', active: 'active' };
  // what changed between two copies of the records: one {kind, id, data, deleted} per added, changed or removed record
  function diff(a, b) {
    const out = [];
    Object.entries(KINDS).forEach(([kind, k]) => {
      const A = new Map((a[k] || []).map((x) => [x.id, x])), B = new Map((b[k] || []).map((x) => [x.id, x]));
      B.forEach((x, id) => { if (!A.has(id) || JSON.stringify(A.get(id)) !== JSON.stringify(x)) out.push({ kind, id, data: x, deleted: false }); });
      A.forEach((x, id) => { if (!B.has(id)) out.push({ kind, id, data: x, deleted: true }); });
    });
    return out;
  }
  // records pulled from the account, applied to the device copy; records with an unsent local change are left alone
  function applyRows(d, rows, pending = new Set()) {
    rows.forEach((r) => {
      const k = KINDS[r.kind]; if (!k || pending.has(`${r.kind}:${r.id}`)) return;
      const list = d[k] = d[k] || [], i = list.findIndex((x) => x.id === r.id);
      if (r.deleted) { if (i >= 0) list.splice(i, 1); }
      else { const x = { ...r.data, id: r.id }; if (i >= 0) list[i] = x; else list.push(x); }
    });
    return d;
  }
  const qKey = () => `myo-facility-q@${FA.cur}`;
  const queue = () => { try { return JSON.parse(ls(qKey()) || '[]'); } catch { return []; } };
  const signedIn = () => !!(OS.auth && OS.auth.user);
  const rpc = async (name, args) => { const r = OS.auth && OS.auth.rpc ? await OS.auth.rpc(name, args) : { data: null, error: 'Sign in first.' }; if (r.error && /switched on/.test(r.error)) r.error = 'Shared facility accounts aren’t switched on for this Myo project yet (the facility_accounts migration needs deploying).'; return r; };
  function share(before, after) {
    const ch = diff(before, after); if (!ch.length && JSON.stringify(before.profile) === JSON.stringify(after.profile)) return;
    if (ch.length) { const q = queue().filter((x) => !ch.some((c) => c.kind === x.kind && c.id === x.id)).concat(ch); ls(qKey(), JSON.stringify(q.slice(-5000))); }
    if (JSON.stringify(before.profile) !== JSON.stringify(after.profile) && ['owner', 'manager'].includes(FA.role)) rpc('facility_set_profile', { p_facility: FA.cur, p_name: after.profile.name || FA.name || 'Facility', p_profile: after.profile }).then((r) => { if (r.error) { FA.err = r.error; paint(); } else FA.name = after.profile.name || FA.name; });
    flush();
  }
  async function flush() {
    if (!FA.cur || !signedIn() || FA.busy === 'flush') return;
    let q = queue(); if (!q.length) return;
    FA.busy = 'flush';
    try {
      while (q.length) {
        const batch = q.slice(0, 500), r = await rpc('facility_put', { p_facility: FA.cur, p_items: batch });
        if (r.error) { FA.err = r.error; break; }
        q = queue().filter((x) => !batch.some((b) => b.kind === x.kind && b.id === x.id && JSON.stringify(b) === JSON.stringify(x))); ls(qKey(), JSON.stringify(q));
        FA.err = ''; FA.syncAt = Date.now();
      }
    } finally { FA.busy = ''; paint(); }
  }
  async function pull() {
    if (!FA.cur || !signedIn() || FA.busy) return;
    FA.busy = 'pull';
    try {
      await flush(); FA.busy = 'pull';
      const since = FA.lastPull ? new Date(Date.parse(FA.lastPull) - 30000).toISOString() : null;
      const r = await rpc('facility_pull', { p_facility: FA.cur, p_since: since });
      if (r.error) { FA.err = r.error; return; }
      const rows = r.data || [], pending = new Set(queue().map((x) => `${x.kind}:${x.id}`));
      if (rows.length) { const d = applyRows(read(), rows, pending); write(d); FA.lastPull = rows.reduce((m, x) => (x.updated_at > m ? x.updated_at : m), FA.lastPull || ''); ls(`myo-facility-t@${FA.cur}`, FA.lastPull); }
      FA.err = ''; FA.syncAt = Date.now();
      if (rows.length && OS.current === 'facility' && !F.endFor && !F.screenFor && !F.keyFor) OS.render(); else paint();
    } finally { FA.busy = ''; }
  }
  async function loadAccount() {
    if (!signedIn()) { FA.list = null; return; }
    const r = await rpc('my_facilities');
    if (r.error) { FA.err = r.error; FA.list = []; return paint(); }
    FA.list = r.data || []; FA.err = '';
    const me = FA.list.find((x) => x.id === FA.cur);
    if (FA.cur && !me) { FA.cur = null; ls('myo-facility-cur', null); }   // removed from the facility, or it was deleted
    if (me) { FA.role = me.role; FA.name = me.name; FA.lastPull = FA.lastPull || ls(`myo-facility-t@${FA.cur}`) || null; const d = read(); if (me.profile && Object.keys(me.profile).length) { d.profile = { ...me.profile, name: me.name }; write(d); } const s = await rpc('facility_staff_list', { p_facility: FA.cur }); FA.staff = s.error ? [] : s.data || []; }
    if (OS.current === 'facility') OS.render();
  }
  // repaint the account line without losing what someone is typing
  function paint() { const el = document.getElementById('fac-acct-line'); if (el) el.innerHTML = acctLine(); }
  const ago = (t) => { if (!t) return ''; const s = Math.round((Date.now() - t) / 1000); return s < 10 ? 'just now' : s < 60 ? `${s} s ago` : `${Math.round(s / 60)} min ago`; };
  function acctLine() {
    if (!FA.cur) return `Kept in this browser only. ${signedIn() ? 'Create a facility account on the Setup tab to share it with your staff.' : 'Sign in, then create a facility account on the Setup tab to share it with your staff.'}`;
    const q = queue().length;
    return `<b>${esc(FA.name || 'Facility account')}</b> · shared with ${FA.staff ? FA.staff.length : '…'} staff · you’re ${esc(FA.role || '')} · ${FA.err ? `<span class="acct-err">${esc(FA.err)}</span>` : q ? `${q} change${q === 1 ? '' : 's'} waiting to sync` : FA.syncAt ? `synced ${ago(FA.syncAt)}` : 'syncing…'}`;
  }

  /* ── facility types: what each one uses ── */
  const TYPES = [
    ['hospital', 'Hospital or health system', ['adopt', 'record', 'report', 'care', 'doctor', 'cases', 'pt', 'surgery'], ['fhirIn', 'hl7In', 'smart', 'fhirOut', 'memberLink', 'vitals', 'ehrWrite', 'accounts']],
    ['clinic', 'Clinic or practice', ['record', 'report', 'care', 'cases', 'adopt', 'scorecard', 'cancer'], ['fhirIn', 'hl7In', 'smart', 'fhirOut', 'memberLink', 'vitals', 'csvIn', 'webhooks', 'ehrWrite', 'accounts']],
    ['rehab', 'Therapy and rehab center', ['pt', 'exercises', 'ar', 'symmetry', 'neuromotor', 'surgery', 'function'], ['memberLink', 'sessions', 'vitals', 'smart', 'fhirOut', 'csvIn', 'ble', 'booking', 'accounts']],
    ['wellness', 'Wellness center, spa or recovery studio', ['techlab', 'recovery', 'scorecard', 'wbscan', 'practice', 'consult'], ['memberLink', 'sessions', 'vitals', 'wearables', 'webhooks', 'csvIn', 'booking', 'office', 'accounts']],
    ['gym', 'Gym, fitness club or studio', ['training', 'exercises', 'ar', 'machines', 'gym', 'athlete', 'techlab'], ['memberLink', 'sessions', 'wearables', 'ble', 'booking', 'csvIn', 'office', 'accounts']],
    ['team', 'Sports team or performance center', ['athlete', 'neuromotor', 'symmetry', 'dashboard', 'training', 'techlab'], ['memberLink', 'sessions', 'vitals', 'wearables', 'ble', 'webhooks', 'csvIn', 'accounts']],
    ['longevity', 'Longevity or concierge clinic', ['consult', 'scorecard', 'dna', 'longevity', 'wbscan', 'record'], ['memberLink', 'vitals', 'fhirIn', 'smart', 'fhirOut', 'webhooks', 'wearables', 'ehrWrite', 'accounts']],
    ['employer', 'Employer or corporate wellness', ['whole', 'practice', 'mind', 'techlab', 'secretary'], ['wearables', 'webhooks', 'csvIn', 'office', 'accounts']],
    ['other', 'Something else', ['techlab', 'recovery', 'record', 'report'], ['memberLink', 'sessions', 'vitals', 'csvIn', 'webhooks', 'accounts']]
  ];
  const typeOf = (k) => TYPES.find((t) => t[0] === k) || null;

  /* ── modalities: [key, name, Ingest API session kind, usual limit in minutes, setup note] ── */
  const MODS = [
    ['hbot', 'Hyperbaric chamber', 'hbot', 90, 'Mild soft chambers run near 1.3 atmospheres; medical hard-shell chambers 2.0–3.0 under a physician. A trained operator stays with every session; follow NFPA 99 chapter 14 where it applies.'],
    ['cryo', 'Whole-body cryotherapy', 'cryo', 3, 'About −110 to −140 °C for 2–3 minutes. Dry skin, gloves, socks and ear cover. Nitrogen-cooled chambers need oxygen monitoring. No FDA clearance for medical use.'],
    ['plunge', 'Cold plunge', 'plunge', 10, 'Usually 10–15 °C for 2–5 minutes. Never alone; a handhold and a timer in view. Cold shock makes the first minute the riskiest.'],
    ['sauna', 'Sauna', 'sauna', 20, 'Usually 80–100 °C, 5–20 minutes a round, with water and a cool-down between rounds. No alcohol before.'],
    ['infrared', 'Infrared sauna', 'infrared', 45, 'Lower air temperature, longer sessions; the same heat precautions.'],
    ['contrast', 'Contrast (heat and cold)', 'contrast', 45, 'Rounds of heat and cold: both sets of precautions apply.'],
    ['redlight', 'Red light / photobiomodulation', 'redlight', 20, 'Eye protection for everyone in the room. Dose by the maker’s manual.'],
    ['compression', 'Compression boots', 'compression', 60, 'Start at low pressure. Never over a suspected clot, open wound or recent fracture.'],
    ['percussion', 'Percussion or massage device', 'percussion', 20, 'Not over bruises, varicose veins, bones or recent surgery.'],
    ['float', 'Float tank', 'float', 90, 'Water sanitation under your local health code; a way to call staff from inside.'],
    ['pemf', 'PEMF mat or device', 'pemf', 30, 'Not with implanted electronic devices or in pregnancy.'],
    ['bath', 'Hot tub or hot bath', 'bath', 20, 'Usually 37–40 °C; the heat precautions apply.']
  ];
  const modOf = (k) => MODS.find((m) => m[0] === k) || null;

  /* ── the safety screen: 19 questions, and for each modality whether a yes means
        c = a clinician's OK first, t = not today, s = a staff check (adjust, supervise) ── */
  const Q = [
    ['heart', 'Heart disease, a heart rhythm problem, or a heart attack or stroke in the last 6 months'],
    ['bp', 'High blood pressure that isn’t controlled'],
    ['implant', 'A pacemaker, defibrillator or other implanted electronic device'],
    ['preg', 'Pregnant, or might be'],
    ['lung', 'Lung disease (such as COPD or emphysema), or a collapsed lung ever'],
    ['ears', 'A cold, blocked sinuses or an ear problem today, or ear surgery in the last 3 months'],
    ['seiz', 'Epilepsy or seizures'],
    ['cold', 'Raynaud’s, a cold allergy (cold urticaria) or cryoglobulinaemia'],
    ['clot', 'A blood clot (DVT) now or in the last 6 months, or leg swelling from heart failure'],
    ['pad', 'Poor circulation in the legs (peripheral artery disease)'],
    ['neuro', 'Numbness in the hands or feet (neuropathy)'],
    ['skin', 'Open wounds, burns, a skin infection, or a tattoo in the last 2 weeks'],
    ['photo', 'A light-sensitive condition (such as lupus) or a medicine that makes skin sensitive to light'],
    ['blood', 'Blood thinners or a bleeding disorder'],
    ['surg', 'Surgery in the last 6 weeks'],
    ['meds', 'Bleomycin ever, or cisplatin, doxorubicin or disulfiram now'],
    ['faint', 'Fainting with heat or standing up, or low blood pressure'],
    ['claus', 'Fear of enclosed spaces'],
    ['today', 'Feeling unwell or feverish today, or alcohol in the last 12 hours']
  ];
  const RULES = {
    hbot: { heart: 'c', lung: 'c', ears: 't', seiz: 'c', implant: 'c', preg: 'c', meds: 'c', surg: 'c', claus: 's', today: 't' },
    cryo: { heart: 'c', bp: 'c', cold: 'c', preg: 'c', clot: 'c', pad: 'c', neuro: 's', skin: 't', seiz: 's', implant: 's', claus: 's', today: 't', surg: 's' },
    plunge: { heart: 'c', bp: 'c', cold: 'c', preg: 'c', pad: 's', neuro: 's', skin: 't', seiz: 's', surg: 's', today: 't' },
    sauna: { heart: 'c', bp: 'c', preg: 'c', faint: 's', neuro: 's', skin: 's', seiz: 's', surg: 'c', today: 't' },
    infrared: { heart: 'c', bp: 'c', preg: 'c', faint: 's', neuro: 's', skin: 's', seiz: 's', photo: 's', surg: 'c', today: 't' },
    contrast: { heart: 'c', bp: 'c', cold: 'c', preg: 'c', clot: 's', pad: 'c', faint: 's', neuro: 's', skin: 't', seiz: 's', surg: 'c', today: 't' },
    redlight: { photo: 'c', preg: 's', seiz: 's', skin: 's' },
    compression: { clot: 'c', pad: 'c', heart: 'c', skin: 't', surg: 'c', neuro: 's', blood: 's', preg: 's' },
    percussion: { clot: 'c', blood: 's', skin: 't', surg: 's', neuro: 's', implant: 's' },
    float: { seiz: 'c', skin: 't', claus: 's', today: 't', faint: 's' },
    pemf: { implant: 'c', preg: 'c', seiz: 's' },
    bath: { heart: 'c', bp: 'c', preg: 'c', faint: 's', skin: 't', seiz: 's', surg: 'c', today: 't' }
  };
  const RANK = { clear: 0, s: 1, t: 2, c: 3 };
  const OUT = { clear: ['good', 'Clear'], s: ['warn', 'Staff check first'], t: ['muted', 'Not today'], c: ['bad', 'Clinician’s OK first'] };
  const RESCREEN_DAYS = 90;
  // one member's result for one modality: the strictest answer wins; a clinician's written OK lifts 'c'
  function verdict(m, mod) {
    const sc = m && m.screen; if (!sc || !sc.at) return { k: 'none', why: [] };
    const R = RULES[mod] || {}, why = Q.filter(([q]) => sc.a && sc.a[q] && R[q]).map(([q, l]) => ({ q, l, r: R[q] }));
    let k = why.reduce((w, x) => (RANK[x.r] > RANK[w] ? x.r : w), 'clear');
    if (k === 'c' && sc.cleared && sc.cleared[mod]) k = why.some((x) => x.r === 't') ? 't' : why.some((x) => x.r === 's') ? 's' : 'clear';
    return { k, why };
  }
  const screenDue = (m) => !m.screen || !m.screen.at || m.screen.at < dayKey(addDays(new Date(), -RESCREEN_DAYS));

  /* ── the link to the member's own Myo: the Ingest API with the member's key ── */
  const ingestBase = () => { const g = window.MYO_CONFIG || {}; const b = g.ingestApi || (OS.auth && OS.auth.url ? OS.auth.url.replace(/\/+$/, '') + '/functions/v1/ingest' : ''); return b.replace(/\/+$/, ''); };
  const validKey = (k) => /^myo_ik_[A-Za-z0-9_-]{16,}$/.test(String(k || '').trim());
  const mask = (k) => (k ? `${k.slice(0, 10)}…${k.slice(-4)}` : '');
  // the exact payloads the server accepts (supabase/functions/ingest/normalize.ts: fromMyo, SESSION_KINDS, VITALS)
  function payloads(fac, x) {
    const mod = modOf(x.mod), unit = (fac.units || []).find((u) => u.id === x.unit), src = { vendor: (fac.profile && fac.profile.name) || 'Facility', device: (unit && unit.label) || mod[1] };
    const session = { type: 'session', kind: mod[2], minutes: Math.max(1, Math.min(600, Math.round(x.min))), device: src.device, start: x.start, source: src };
    const V = x.vitals || {}, at = x.start, obs = [['hr', 'bpm'], ['sys', 'mmHg'], ['dia', 'mmHg'], ['spo2', '%'], ['weight', 'kg']].filter(([k]) => Number.isFinite(+V[k]) && V[k] !== '' && V[k] != null)
      .map(([k, u]) => ({ type: 'observation', code: { system: 'myo', code: k }, value: +V[k], unit: u, at, source: src }));
    return { session, obs };
  }
  async function send(fac, x, m) {
    const base = ingestBase();
    if (!base) return { ok: false, msg: 'This copy of Myo has no Ingest API address.' };
    if (!m || !validKey(m.key)) return { ok: false, msg: 'No integration key for this member.' };
    const P = payloads(fac, x), H = { 'Content-Type': 'application/json', Authorization: `Bearer ${m.key.trim()}` };
    try {
      const r = await fetch(`${base}/v1/sessions`, { method: 'POST', headers: { ...H, 'Idempotency-Key': `fac-${x.id}` }, body: JSON.stringify(P.session) });
      if (r.status === 401) return { ok: false, msg: 'The member’s key was not accepted (revoked or mistyped).' };
      if (r.status === 403) return { ok: false, msg: 'The member’s key can’t send sessions: they need to give it the sessions:write permission.' };
      if (!r.ok) return { ok: false, msg: `The Ingest API answered ${r.status}.` };
      let vit = '';
      if (P.obs.length) { const o = await fetch(`${base}/v1/observations`, { method: 'POST', headers: { ...H, 'Idempotency-Key': `fac-${x.id}-v` }, body: JSON.stringify({ items: P.obs }) }); vit = o.ok ? ' with vitals' : o.status === 403 ? ' (vitals need the observations:write permission)' : ` (vitals: ${o.status})`; }
      return { ok: true, msg: `Sent to the member’s Myo${vit}` };
    } catch (e) { return { ok: false, msg: /fetch/i.test(String(e && e.message)) ? 'Couldn’t reach the Ingest API from this address. It accepts calls from Myo’s own website.' : String(e && e.message || e) }; }
  }

  /* ── integrations: [key, name, standard or route, status, how] ── */
  const INTEG = {
    memberLink: ['Member link', 'Ingest API integration key, chosen permissions', 'live', 'The member creates a key in Integrations › API and gives it to you; they can revoke it any time.'],
    sessions: ['Sessions into the member’s Myo', 'POST /v1/sessions', 'live', 'Every session you log here can go straight to the member’s Recovery page.'],
    vitals: ['Vitals into the member’s Myo', 'POST /v1/observations (heart rate, blood pressure, SpO₂, weight, body fat)', 'live', 'Readings taken at your front desk or before a session.'],
    fhirIn: ['Results from your systems', 'FHIR R4 Observation or Bundle → POST /v1/fhir', 'live', 'Lab and vital results mapped by LOINC; patient demographics are never read.'],
    hl7In: ['HL7 v2 results', 'ORU^R01 → POST /v1/hl7', 'live', 'Numeric results only; identifying segments are never read.'],
    csvIn: ['Spreadsheet uploads', 'CSV: date, code, value, unit; or date, kind, minutes → POST /v1/csv', 'live', 'For systems with no API: export a CSV, post it with the member’s key.'],
    smart: ['The member brings their hospital record', 'SMART on FHIR (patient app launch)', 'live', 'From Myo for organizations › Connect a record. Read-only; the member signs in on the portal.'],
    fhirOut: ['The member shares their record with you', 'FHIR R4 Bundle export, printable report', 'live', 'The member downloads it from Myo and sends it to you.'],
    webhooks: ['Events from the member’s Myo', 'Signed webhooks: session.logged, score.updated, marker.out_of_range', 'live', 'The member subscribes your HTTPS endpoint; HMAC-SHA256 signatures.'],
    wearables: ['Wearables and phone health', 'Oura, WHOOP, Apple Health, Health Connect', 'live', 'On the member’s side; their readiness and sleep reach you through what they share.'],
    scanner: ['Body composition scanners', 'ANOVATOR test record (JSON) → member’s Body composition page', 'live', 'By file, one member at a time: save that member’s record with the maker’s developer access and give it to them; they open it in Body composition › Smart scale. An automatic feed isn’t built. Myo isn’t affiliated with the maker.'],
    ble: ['Bluetooth sensors', 'Heart-rate straps and standard health devices (Web Bluetooth)', 'live', 'Live readings on the member’s device during a session.'],
    office: ['Microsoft 365 files', 'Excel, Word, PowerPoint, Outlook', 'live', 'Import and export from Myo › Microsoft 365 files; CSV exports from this page.'],
    booking: ['Booking and membership systems', 'Your scheduler or club software', 'planned', 'Today: export a roster CSV and log sessions here. A direct connection needs that vendor’s API program.'],
    ehrWrite: ['Writing back to your EHR', 'Epic, Oracle Health and others', 'not', 'Not offered: needs each vendor’s program and a business associate agreement, which Myo doesn’t have yet.'],
    accounts: ['Shared facility accounts', 'Owners, managers and staff, each signed in with their own Myo account', 'live', 'On Setup: create the account and add staff by email; every device stays in sync and staff changes are recorded. Single sign-on with your company directory is planned.']
  };
  const ST = { live: ['good', 'Works today'], planned: ['warn', 'Planned'], not: ['muted', 'Not offered'] };

  /* ── compliance: general items, by type ── */
  const COMPLY = [
    ['all', 'Myo is a wellness and operations tool. It doesn’t diagnose, treat or clear anyone medically; your protocols and clinicians do.'],
    ['all', 'Records on this page stay in this browser. Use a device only staff can open, lock it, and erase the data when you stop using it.'],
    ['clinical', 'Health data you hold may fall under HIPAA (US), GDPR (EU, UK) or local law. Myo can’t yet sign a business associate agreement, so don’t use it as your system of record for patient data.'],
    ['hbot', 'Hyperbaric: chambers under NFPA 99 chapter 14 where it applies, a trained operator at every session (for example a Certified Hyperbaric Technologist), and a physician for medical treatment.'],
    ['cryo', 'Cryotherapy: staff present for every session, strict time limits, and oxygen monitoring for nitrogen-cooled chambers. Whole-body cryotherapy has no FDA clearance for medical use.'],
    ['heat', 'Heat and cold: posted temperatures and limits, an emergency stop or call button, never alone in a plunge, and water to drink.'],
    ['float', 'Float and hot tubs: water treated and tested under your local health code.'],
    ['gym', 'Gyms and clubs: an AED on site and staff trained in CPR.']
  ];

  /* ── tabs ── */
  const TABS = [['setup', 'Setup'], ['suite', 'Recovery suite'], ['members', 'Members'], ['integ', 'Integrations'], ['reports', 'Reports']];
  const f = (id, label, input, why = '') => `<label class="field" for="${id}"><span>${label}</span>${input}${why ? `<small class="su-why">${esc(why)}</small>` : ''}</label>`;
  const mins = (a, b) => Math.max(0, (new Date(b) - new Date(a)) / 60000);
  const hm = (m) => `${Math.floor(m)}:${String(Math.round((m % 1) * 60)).padStart(2, '0')}`;

  function setup(d) {
    const P = d.profile, T = typeOf(P.type), sv = new Set(P.services || []);
    const comply = COMPLY.filter(([w]) => w === 'all' || (w === 'clinical' && ['hospital', 'clinic', 'rehab', 'longevity'].includes(P.type)) || (w === 'gym' && ['gym', 'team'].includes(P.type))
      || (w === 'hbot' && sv.has('hbot')) || (w === 'cryo' && sv.has('cryo')) || (w === 'heat' && ['sauna', 'plunge', 'infrared', 'contrast', 'bath'].some((k) => sv.has(k))) || (w === 'float' && (sv.has('float') || sv.has('bath'))));
    const ro = FA.cur && FA.role === 'staff';
    return `${account(d)}<section class="card"><div class="card-h"><h2>Your facility</h2>${T ? pill('good', T[1]) : pill('muted', 'Not set up')}</div>
        ${ro ? '<p class="small muted">Owners and managers change the setup.</p>' : ''}
        <form data-submit="fac-profile" class="form-grid"><fieldset class="fac-fs" ${ro ? 'disabled' : ''}>
          ${f('fac-name', 'Name', `<input id="fac-name" name="name" maxlength="80" value="${esc(P.name || '')}" autocomplete="organization">`)}
          ${f('fac-type', 'Kind of facility', `<select id="fac-type" name="type"><option value="">Choose…</option>${TYPES.map(([k, l]) => `<option value="${k}" ${P.type === k ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>`)}
          ${f('fac-size', 'Members, clients or patients', `<input id="fac-size" name="size" type="number" min="0" max="1000000" value="${esc(P.size ?? '')}">`)}
          ${f('fac-hours', 'Open hours a day', `<input id="fac-hours" name="hours" type="number" min="1" max="24" step="0.5" value="${esc(P.hours ?? 12)}">`, 'Used to work out how busy each unit is.')}
          ${f('fac-price', 'Average price of a session (optional)', `<input id="fac-price" name="price" type="number" min="0" step="1" value="${esc(P.price ?? '')}">`)}
          <fieldset class="fac-svc"><legend>Recovery services you offer</legend>${MODS.map(([k, n]) => `<label><input type="checkbox" name="svc" value="${k}" ${sv.has(k) ? 'checked' : ''}> ${esc(n)}</label>`).join('')}</fieldset>
          <div class="form-end"><button class="btn">Save</button></div></fieldset></form></section>
      ${T ? `<div class="grid g-2"><section class="card"><div class="card-h"><h2>Myo tools for a ${esc(T[1].toLowerCase())}</h2></div>
          <ul class="su-tools">${T[2].filter((r) => OS.views[r]).map((r) => `<li><a href="#${r}"><span class="su-ic">${icon(OS.views[r].icon, 18)}</span><span><b>${esc(OS.views[r].title)}</b><span class="small muted block">${esc((OS.navDesc || {})[r] || '')}</span></span></a></li>`).join('')}</ul></section>
        <section class="card"><div class="card-h"><h2>Before you start</h2><span class="muted small">General points, not legal advice</span></div>
          <ul class="aft-list">${comply.map(([, t]) => `<li>${esc(t)}</li>`).join('')}</ul></section></div>` : ''}`;
  }

  function account(d) {
    const head = (pillHtml) => `<div class="card-h"><h2>Facility account</h2>${pillHtml}</div>`;
    if (!OS.auth) return '';
    if (!signedIn()) return `<section class="card fac-acct">${head(pill('muted', 'This device only'))}<p class="small">To share this facility with your staff, sign in with your Myo account, then create a facility account. Everyone you add signs in with their own Myo account and sees the same board, members and log.</p><div class="row"><button class="btn sm" data-act="fac-signin">Sign in</button></div></section>`;
    if (FA.list === null) return `<section class="card fac-acct">${head(pill('muted', 'Checking'))}<p class="small muted">Looking for your facility accounts…</p></section>`;
    const others = FA.list.filter((x) => x.id !== FA.cur);
    const pick = FA.list.length ? `<ul class="fac-flist">${FA.list.map((x) => `<li class="${x.id === FA.cur ? 'is-on' : ''}"><span><b>${esc(x.name)}</b><span class="small muted block">You’re ${esc(x.role)} · ${x.staff} staff</span></span>${x.id === FA.cur ? pill('good', 'Open on this device') : `<button class="btn ghost sm" data-act="fac-open" data-id="${esc(x.id)}">Open</button>`}</li>`).join('')}${FA.cur ? '<li><span class="small">Work on this device only instead</span><button class="link small" data-act="fac-open" data-id="">Switch</button></li>' : ''}</ul>` : '';
    if (!FA.cur) {
      const has = d.units.length + d.members.length + d.sessions.length;
      return `<section class="card fac-acct">${head(pill('muted', 'This device only'))}${FA.err ? `<p class="acct-err">${esc(FA.err)}</p>` : ''}${pick}
        <form data-submit="fac-create" class="row fac-add"><label class="field" for="fac-new-name"><span>Create a facility account</span><input id="fac-new-name" name="name" maxlength="80" required value="${esc(d.profile.name || '')}" placeholder="Your facility’s name"></label><button class="btn sm" ${FA.busy ? 'disabled' : ''}>Create</button></form>
        <p class="fine">You become its owner and can add managers and staff by the email of their Myo account. ${has ? `This device’s ${d.units.length} units, ${d.members.length} members and ${d.sessions.length} sessions are copied into it.` : ''} Joining someone else’s? Ask an owner or manager to add the email you signed in with.</p></section>`;
    }
    const me = OS.auth.user && OS.auth.user.id, canAdd = ['owner', 'manager'].includes(FA.role);
    const roles = FA.role === 'owner' ? [['staff', 'Staff'], ['manager', 'Manager'], ['owner', 'Owner']] : [['staff', 'Staff']];
    const staff = FA.staff || [];
    const conf = FA.confirm === 'delete' ? `<div class="confirm" role="group" aria-label="Delete facility"><p><b>Delete ${esc(FA.name)} and every record in it, for every staff member?</b> This can’t be undone. Export the CSVs on Reports first if you need them.</p><div class="row"><button class="btn danger" data-act="fac-del-go">Delete the facility</button><button class="btn ghost" data-act="fac-del-cancel">Keep it</button></div></div>` : '';
    return `<section class="card fac-acct">${head(pill('good', `Shared · you’re ${esc(FA.role || '')}`))}${FA.err ? `<p class="acct-err">${esc(FA.err)}</p>` : ''}${others.length ? pick : ''}
      <h3 class="dc-h3">Staff at ${esc(FA.name)}</h3>
      <ul class="fac-staff">${staff.map((x) => `<li><span><b>${esc(x.email || 'Member')}</b>${x.user_id === me ? ' <span class="small muted">(you)</span>' : ''}</span>${pill(x.role === 'owner' ? 'good' : 'muted', x.role)}${x.user_id === me ? `<button class="link small" data-act="fac-leave">Leave</button>` : (FA.role === 'owner' || (FA.role === 'manager' && x.role === 'staff')) ? `<button class="link small" data-act="fac-rm" data-id="${esc(x.user_id)}">Remove</button>` : ''}</li>`).join('')}</ul>
      ${canAdd ? `<form data-submit="fac-add-staff" class="row fac-add"><label class="field" for="fac-st-email"><span>Add someone by the email of their Myo account</span><input id="fac-st-email" name="email" type="email" required autocomplete="off" spellcheck="false" placeholder="name@yourclub.com"></label><label class="field" for="fac-st-role"><span>Role</span><select id="fac-st-role" name="role">${roles.map(([v, l]) => `<option value="${v}">${l}</option>`).join('')}</select></label><button class="btn sm">Add</button></form>
        <p class="fine">Owners manage everything; managers add and remove staff and change the setup; staff run the board, members and log. They need a Myo account first: they sign in once, then you add them. Staff changes are recorded.</p>` : '<p class="fine">Owners and managers add and remove staff.</p>'}
      <div class="row">${FA.role === 'owner' ? '<button class="link small" data-act="fac-del-ask">Delete this facility</button>' : ''}</div>${conf}</section>`;
  }

  function suite(d) {
    const now = Date.now(), active = d.active || [];
    const unitRow = (u) => {
      const M = modOf(u.mod), run = active.find((a) => a.unit === u.id), mem = run && d.members.find((m) => m.id === run.member);
      const cleanDue = !u.cleaned || u.cleaned < dayKey(), svcDue = u.due && u.due <= dayKey();
      const state = u.status === 'out' ? pill('muted', 'Out of service') : run ? pill('warn', 'In use') : pill('good', 'Free');
      const el = run ? mins(run.start, now) : 0, over = run && el > (u.max || M[3]);
      return `<li class="fac-unit ${run ? 'is-run' : ''} ${over ? 'is-over' : ''}"><div class="fac-u-h"><b>${esc(u.label)}</b><span class="small muted">${esc(M[1])} · limit ${u.max || M[3]} min</span>${state}</div>
        ${run ? `<div class="fac-run"><span>${esc(mem ? mem.label : 'Member')}</span><b class="num" data-fac-timer="${esc(run.id)}" data-start="${esc(run.start)}" data-max="${u.max || M[3]}">${hm(el)}</b>${over ? '<span class="small">Over the usual limit</span>' : ''}<button class="btn sm" data-act="fac-end" data-id="${esc(run.id)}">End session</button></div>`
          : u.status === 'out' ? '' : `<form data-submit="fac-start" data-unit="${esc(u.id)}" class="fac-start"><label class="sr" for="fac-m-${esc(u.id)}">Member</label><select id="fac-m-${esc(u.id)}" name="member"><option value="">Choose a member…</option>${d.members.map((m) => { const v = verdict(m, u.mod); return `<option value="${esc(m.id)}">${esc(m.label)}${v.k === 'none' ? ' · not screened' : v.k === 'clear' ? '' : ` · ${OUT[v.k][1]}`}</option>`; }).join('')}</select><button class="btn sm">Start</button></form>`}
        <div class="fac-u-f small"><span class="${cleanDue ? 'fac-due' : ''}">${u.cleaned ? `Cleaned ${esc(fmtDate(u.cleaned))}` : 'Not cleaned yet'}</span><button class="link small" data-act="fac-clean" data-id="${esc(u.id)}">Cleaned now</button>
          <span class="${svcDue ? 'fac-due' : ''}">${u.due ? `Service due ${esc(fmtDate(u.due))}` : 'No service date'}</span>
          <button class="link small" data-act="fac-out" data-id="${esc(u.id)}">${u.status === 'out' ? 'Back in service' : 'Take out of service'}</button><button class="link small" data-act="fac-unit-del" data-id="${esc(u.id)}" aria-label="Remove ${esc(u.label)}">Remove</button></div></li>`;
    };
    const endForm = F.endFor ? (() => { const a = active.find((x) => x.id === F.endFor); if (!a) return ''; const u = d.units.find((x) => x.id === a.unit) || {}, m = d.members.find((x) => x.id === a.member) || {}, el = Math.max(1, Math.round(mins(a.start, now)));
      const sc = (n, l) => `<fieldset class="fac-rate"><legend>${l}</legend>${[1, 2, 3, 4, 5].map((v) => `<label><input type="radio" name="${n}" value="${v}"> ${v}</label>`).join('')}</fieldset>`;
      return `<section class="card fac-end"><div class="card-h"><h2>End ${esc(u.label || 'session')} for ${esc(m.label || 'member')}</h2></div>
        <form data-submit="fac-log" data-id="${esc(a.id)}" class="form-grid">
          ${f('fac-min', 'Minutes', `<input id="fac-min" name="min" type="number" min="1" max="600" value="${el}">`)}
          ${sc('eb', 'Energy before (1 low – 5 high)')}${sc('ea', 'Energy after')}${sc('sb', 'Soreness before (1 none – 5 a lot)')}${sc('sa', 'Soreness after')}
          ${f('fac-hr', 'Heart rate (optional)', '<input id="fac-hr" name="hr" type="number" min="25" max="230">')}${f('fac-sys', 'Blood pressure, top', '<input id="fac-sys" name="sys" type="number" min="60" max="260">')}${f('fac-dia', 'Blood pressure, bottom', '<input id="fac-dia" name="dia" type="number" min="30" max="160">')}
          ${f('fac-note', 'Notes', '<input id="fac-note" name="note" maxlength="200">')}
          <label class="dc-unk"><input type="checkbox" name="push" ${validKey(m.key) ? 'checked' : 'disabled'}> Send to the member’s Myo ${validKey(m.key) ? '' : '<span class="muted small">(no key from this member)</span>'}</label>
          <div class="form-end"><button class="btn">Save session</button><button type="button" class="btn ghost" data-act="fac-end-cancel">Back</button></div></form></section>`; })() : '';
    return `${endForm}<section class="card"><div class="card-h"><h2>The board</h2><span class="muted small">${d.units.length} unit${d.units.length === 1 ? '' : 's'} · ${active.length} in use</span></div>
        ${d.units.length ? `<ul class="fac-units">${d.units.map(unitRow).join('')}</ul>` : '<p class="small muted">Add your equipment below. Each unit gets a timer, a cleaning record and a service date.</p>'}</section>
      <section class="card"><div class="card-h"><h2>Add equipment</h2></div>
        <form data-submit="fac-unit" class="form-grid">
          ${f('fac-u-mod', 'Kind', `<select id="fac-u-mod" name="mod">${MODS.map(([k, n]) => `<option value="${k}">${esc(n)}</option>`).join('')}</select>`)}
          ${f('fac-u-label', 'Name on the board', '<input id="fac-u-label" name="label" maxlength="40" placeholder="e.g. Cryo 1, Sauna A" required>')}
          ${f('fac-u-max', 'Session limit, minutes', '<input id="fac-u-max" name="max" type="number" min="1" max="600" placeholder="usual limit">', 'Leave blank for the usual limit; follow the maker’s manual.')}
          ${f('fac-u-due', 'Next service due', '<input id="fac-u-due" name="due" type="date">')}
          <div class="form-end"><button class="btn sm">Add to the board</button></div></form>
        <details class="fac-notes"><summary class="small">Usual limits and setup notes</summary><ul class="aft-list small">${MODS.map(([, n, , mx, note]) => `<li><b>${esc(n)}</b> (${mx} min): ${esc(note)}</li>`).join('')}</ul></details></section>`;
  }

  function members(d) {
    const open = d.members.find((m) => m.id === F.screenFor);
    const scr = open ? `<section class="card fac-screen"><div class="card-h"><h2>Safety screen: ${esc(open.label)}</h2><span class="muted small">Ask each question; tick every yes</span></div>
        <form data-submit="fac-screen" data-id="${esc(open.id)}"><ul class="fac-q">${Q.map(([k, l]) => `<li><label><input type="checkbox" name="q" value="${k}" ${open.screen && open.screen.a && open.screen.a[k] ? 'checked' : ''}> ${esc(l)}</label></li>`).join('')}</ul>
          <div class="row"><button class="btn">Save the screen</button><button type="button" class="btn ghost" data-act="fac-screen-cancel">Cancel</button></div></form>
        <p class="fine">A screening aid for staff, not a medical assessment. Rescreen every ${RESCREEN_DAYS} days and whenever the member’s health changes. Your facility’s protocols and a clinician’s judgment come first.</p></section>` : '';
    const keyForm = (m) => F.keyFor === m.id ? `<form data-submit="fac-key" data-id="${esc(m.id)}" class="fac-keyf" autocomplete="off"><label class="field" for="fac-key-${esc(m.id)}"><span>The member’s integration key</span><input id="fac-key-${esc(m.id)}" name="key" spellcheck="false" placeholder="myo_ik_…"></label><button class="btn sm">Save key</button><button type="button" class="link small" data-act="fac-key-cancel">Cancel</button>
        <p class="fine">The member makes it in their Myo: Integrations › API › Connect a system, with the “sessions” permission (and “observations” for vitals). It can only add data, never read it, and they can revoke it any time.</p></form>` : '';
    const row = (m) => {
      const due = screenDue(m), used = MODS.filter(([k]) => d.units.some((u) => u.mod === k)), n = d.sessions.filter((x) => x.member === m.id).length;
      const res = used.map(([k, nm]) => { const v = verdict(m, k); return v.k === 'none' ? '' : `<li>${pill(OUT[v.k][0], OUT[v.k][1])} ${esc(nm)}${v.why.length ? `<span class="small muted block">${esc(v.why.map((w) => w.l).join('; '))}</span>` : ''}${v.k === 'c' || (m.screen && m.screen.cleared && m.screen.cleared[k]) ? `<button class="link small" data-act="fac-clear" data-id="${esc(m.id)}" data-mod="${k}">${m.screen.cleared && m.screen.cleared[k] ? 'Remove the clinician’s OK' : 'Record a clinician’s written OK'}</button>` : ''}</li>`; }).join('');
      return `<li class="fac-mem"><div class="fac-m-h"><b>${esc(m.label)}</b>${due ? pill('warn', m.screen && m.screen.at ? 'Rescreen due' : 'Not screened') : pill('good', `Screened ${fmtDate(m.screen.at)}`)}${validKey(m.key) ? pill('good', 'Linked to their Myo') : pill('muted', 'Not linked')}<span class="muted small">${n} session${n === 1 ? '' : 's'}</span></div>
        ${res ? `<ul class="fac-res">${res}</ul>` : ''}
        <div class="row"><button class="btn ghost sm" data-act="fac-screen-open" data-id="${esc(m.id)}">${m.screen && m.screen.at ? 'Rescreen' : 'Screen now'}</button>${validKey(m.key) ? `<span class="small muted">Key ${esc(mask(m.key))}</span><button class="link small" data-act="fac-key-del" data-id="${esc(m.id)}">Remove key</button>` : `<button class="link small" data-act="fac-key-open" data-id="${esc(m.id)}">Link to their Myo</button>`}<button class="link small" data-act="fac-mem-del" data-id="${esc(m.id)}">Remove member</button></div>${keyForm(m)}</li>`;
    };
    return `${scr}<section class="card"><div class="card-h"><h2>Members</h2><span class="muted small">${d.members.length} on this device</span></div>
        <form data-submit="fac-mem" class="row fac-add"><label class="field" for="fac-mem-label"><span>Member name or ID</span><input id="fac-mem-label" name="label" maxlength="60" required placeholder="A member ID keeps names off this device"></label><button class="btn sm">Add member</button></form>
        ${d.members.length ? `<ul class="fac-mems">${d.members.map(row).join('')}</ul>` : ''}</section>`;
  }

  function integ(d) {
    const T = typeOf(d.profile.type), keys = T ? T[3] : Object.keys(INTEG), rest = Object.keys(INTEG).filter((k) => !keys.includes(k));
    const rowH = (k) => { const [n, std, st, how] = INTEG[k]; return `<tr><th scope="row">${esc(n)}</th><td class="small">${esc(std)}</td><td>${pill(...ST[st])}</td><td class="small">${esc(how)}</td></tr>`; };
    const sample = d.units[0] ? payloads(d, { id: 'example', mod: d.units[0].mod, unit: d.units[0].id, min: 3, start: new Date().toISOString(), vitals: { hr: 72 } }) : payloads({ profile: d.profile, units: [] }, { id: 'example', mod: 'cryo', unit: null, min: 3, start: new Date().toISOString(), vitals: { hr: 72 } });
    return `<section class="card"><div class="card-h"><h2>${T ? `For a ${esc(T[1].toLowerCase())}` : 'What connects'}</h2><span class="muted small">Ingest API ${ingestBase() ? pill('good', 'configured') : pill('muted', 'not configured here')}</span></div>
        <div class="tbl-wrap"><table class="tbl fac-int"><thead><tr><th>Connection</th><th>Standard</th><th>Status</th><th>How</th></tr></thead><tbody>${keys.map(rowH).join('')}</tbody></table></div>
        ${T && rest.length ? `<details><summary class="small">Other connections (${rest.length})</summary><div class="tbl-wrap"><table class="tbl fac-int"><tbody>${rest.map(rowH).join('')}</tbody></table></div></details>` : ''}</section>
      <div class="grid g-2"><section class="card"><div class="card-h"><h2>How a member links to you</h2></div>
          <ol class="aft-steps"><li>In their Myo, the member opens <b>Integrations › API</b> and creates a key for your facility, with the <b>sessions</b> permission (and <b>observations</b> if you take vitals).</li><li>They give you the key (it starts with <span class="mono">myo_ik_</span>). Add it to their row on <button class="link" data-act="fac-tab" data-t="members">Members</button>.</li><li>Every session you log can go straight into their Myo, where it counts toward their Recovery dose and insights.</li><li>They can revoke the key at any time; nothing you send can read their data.</li></ol>
          <p class="fine">The member’s guide: Myo › Integrations › API. Your own systems can use the same key: FHIR R4, HL7 v2 and CSV.</p></section>
        <section class="card"><div class="card-h"><h2>What Myo sends</h2><span class="muted small">Exactly as posted</span></div>
          <pre class="fac-pre">POST /v1/sessions\n${esc(JSON.stringify(sample.session, null, 2))}\n\nPOST /v1/observations\n${esc(JSON.stringify({ items: sample.obs }, null, 2))}</pre></section></div>`;
  }

  function reports(d) {
    const since = dayKey(addDays(new Date(), -30)), S = d.sessions.filter((x) => x.d >= since), P = d.profile;
    const byMod = MODS.map(([k, n]) => { const L = S.filter((x) => x.mod === k); return { k, n, c: L.length, m: L.reduce((a, x) => a + x.min, 0), de: avgDelta(L, 'eb', 'ea'), ds: avgDelta(L, 'sb', 'sa') }; }).filter((x) => x.c);
    const last7 = dayKey(addDays(new Date(), -7)), open = (+P.hours || 12) * 60 * 7;
    const byUnit = d.units.map((u) => { const m = d.sessions.filter((x) => x.unit === u.id && x.d >= last7).reduce((a, x) => a + x.min, 0); return { u, m, pct: Math.round((m / open) * 100) }; });
    const scr = d.members.reduce((a, m) => { const due = screenDue(m); a[due ? 'due' : 'ok']++; return a; }, { ok: 0, due: 0 });
    const sent = S.filter((x) => x.sent === true).length;
    const fmtD = (v) => (v == null ? '—' : `${v > 0 ? '+' : ''}${v.toFixed(1)}`);
    return `<div class="grid g-2"><section class="card"><div class="card-h"><h2>Last 30 days</h2><span class="muted small">${S.length} session${S.length === 1 ? '' : 's'}${P.price ? ` · session fees about ${OS.fmt(S.length * +P.price)}` : ''}</span></div>
          ${byMod.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Modality</th><th class="num">Sessions</th><th class="num">Minutes</th><th class="num">Energy change</th><th class="num">Soreness change</th></tr></thead><tbody>${byMod.map((x) => `<tr><td>${esc(x.n)}</td><td class="num">${x.c}</td><td class="num">${Math.round(x.m)}</td><td class="num">${fmtD(x.de)}</td><td class="num">${fmtD(x.ds)}</td></tr>`).join('')}</tbody></table></div>
          <p class="fine">Changes are the average of after minus before, on 1–5 scales, from sessions where both were asked. Members’ own ratings, not a measured outcome.</p>` : '<p class="small muted">No sessions logged yet.</p>'}
          <p class="small">${sent} of ${S.length} sessions went to members’ own Myo.</p></section>
        <section class="card"><div class="card-h"><h2>Use of each unit, last 7 days</h2><span class="muted small">Against ${P.hours || 12} open hours a day</span></div>
          ${byUnit.length ? `<ul class="fac-bars">${byUnit.map(({ u, m, pct }) => `<li><span>${esc(u.label)}</span><span class="fac-bar"><i style="width:${Math.min(100, pct)}%"></i></span><b class="num">${pct}%</b><span class="small muted">${Math.round(m)} min</span></li>`).join('')}</ul>` : '<p class="small muted">Add equipment on the Recovery suite tab.</p>'}
          <p class="small">Screens: ${scr.ok} current, ${scr.due} due or missing.</p></section></div>
      <section class="card"><div class="card-h"><h2>Safety incidents</h2><span class="muted small">${d.incidents.length} logged</span></div>
        <form data-submit="fac-inc" class="form-grid">
          ${f('fac-i-d', 'Date', `<input id="fac-i-d" name="d" type="date" max="${dayKey()}" value="${dayKey()}">`)}
          ${f('fac-i-unit', 'Unit', `<select id="fac-i-unit" name="unit"><option value="">None</option>${d.units.map((u) => `<option value="${esc(u.id)}">${esc(u.label)}</option>`).join('')}</select>`)}
          ${f('fac-i-what', 'What happened', `<select id="fac-i-what" name="what">${['Felt faint or dizzy', 'Skin redness, burn or cold injury', 'Ear or sinus pain', 'Anxiety or panic', 'Slip or fall', 'Equipment fault', 'Other'].map((x) => `<option>${x}</option>`).join('')}</select>`)}
          ${f('fac-i-act', 'What staff did', '<input id="fac-i-act" name="act" maxlength="200" required>')}
          <div class="form-end"><button class="btn sm">Log incident</button></div></form>
        ${d.incidents.length ? `<ul class="aft-list small">${d.incidents.slice().reverse().slice(0, 20).map((x) => `<li><b>${esc(fmtDate(x.d))}</b> · ${esc(x.what)}${x.unit ? ` · ${esc((d.units.find((u) => u.id === x.unit) || {}).label || '')}` : ''} · ${esc(x.act)}</li>`).join('')}</ul>` : ''}
        <p class="fine">Serious incidents also go to the authority your local law names, and to the equipment maker for device faults.</p></section>
      <section class="card"><div class="card-h"><h2>Export and erase</h2></div>
        <div class="row"><button class="btn ghost sm" data-act="fac-csv" data-k="sessions">Sessions CSV</button><button class="btn ghost sm" data-act="fac-csv" data-k="incidents">Incidents CSV</button><button class="btn ghost sm" data-act="fac-csv" data-k="units">Equipment CSV</button><button class="link small" data-act="fac-erase-ask">${FA.cur ? 'Remove this device’s copy' : 'Erase all facility data from this browser'}</button></div>
        ${F.erase ? `<div class="confirm" role="group" aria-label="Erase"><p><b>${FA.cur ? 'Remove this device’s copy of the facility?' : 'Erase everything on this page from this browser?'}</b> ${FA.cur ? 'The shared account keeps everything; this device goes back to working on its own.' : 'Equipment, members, screens, sessions and incidents. Export first if you need them. This can’t be undone.'}</p><div class="row"><button class="btn danger" data-act="fac-erase">Erase</button><button class="btn ghost" data-act="fac-erase-cancel">Keep</button></div></div>` : ''}</section>`;
  }
  function avgDelta(L, b, a) { const xs = L.filter((x) => x.r && x.r[b] && x.r[a]).map((x) => x.r[a] - x.r[b]); return xs.length ? xs.reduce((p, q) => p + q, 0) / xs.length : null; }

  OS.register('facility', {
    title: 'Facility OS', icon: 'work',
    render() {
      const d = read(), body = { setup, suite, members, integ, reports }[F.tab](d);
      return `${OS.ui.head('For staff', 'Facility OS', 'Run Myo at a hospital, clinic, rehab center, wellness center, gym or club: your recovery suite, member safety screens, sessions that reach members’ own Myo, and every integration.')}
        <div class="banner" role="note" id="fac-acct-line">${acctLine()}</div>
        <div class="seg kt-tabs" role="tablist" aria-label="Facility OS">${TABS.map(([k, l]) => `<button role="tab" class="${F.tab === k ? 'on' : ''}" aria-selected="${F.tab === k}" data-act="fac-tab" data-t="${k}">${l}</button>`).join('')}</div>
        <div class="fac">${body}</div>`;
    },
    mount(root) {
      // live timers on the board
      const tick = () => root.querySelectorAll('[data-fac-timer]').forEach((el) => { const m = mins(el.dataset.start, Date.now()); el.textContent = hm(m); el.closest('.fac-unit').classList.toggle('is-over', m > +el.dataset.max); });
      const t = setInterval(tick, 1000);
      if (signedIn() && FA.list === null && !FA.loading) { FA.loading = true; loadAccount().finally(() => { FA.loading = false; pull(); }); }
      const sy = setInterval(() => { if (FA.cur) pull(); else paint(); }, 15000);
      if (FA.cur && !FA.syncAt) pull();
      return () => { clearInterval(t); clearInterval(sy); };
    }
  });

  /* ── actions ── */
  const go = (t) => { F.tab = t; F.endFor = null; F.screenFor = null; F.keyFor = null; F.erase = false; OS.render(); const m = document.getElementById('main'); if (m) m.scrollTop = 0; };
  OS.act('fac-tab', (el) => go(TABS.some(([k]) => k === el.dataset.t) ? el.dataset.t : 'setup'));
  OS.act('fac-profile', (fm) => {
    const E = fm.elements, svc = [...fm.querySelectorAll('input[name=svc]:checked')].map((x) => x.value), num = (k) => (E[k].value === '' ? null : +E[k].value);
    edit((d) => { d.profile = { name: E.name.value.trim().slice(0, 80), type: typeOf(E.type.value) ? E.type.value : '', size: num('size'), hours: num('hours') || 12, price: num('price'), services: svc }; });
    OS.toast('Facility saved');
  });
  OS.act('fac-unit', (fm) => {
    const E = fm.elements, mod = modOf(E.mod.value), label = E.label.value.trim().slice(0, 40); if (!mod || !label) return;
    const max = +E.max.value || null;
    edit((d) => { d.units.push({ id: uid(), mod: mod[0], label, max: max && max > 0 && max <= 600 ? max : null, due: E.due.value || null, cleaned: null, status: 'in' }); if (d.profile && !(d.profile.services || []).includes(mod[0])) d.profile.services = [...(d.profile.services || []), mod[0]]; });
    OS.toast(`${label} added to the board`);
  });
  OS.act('fac-clean', (el) => edit((d) => { const u = d.units.find((x) => x.id === el.dataset.id); if (u) u.cleaned = dayKey(); }));
  OS.act('fac-out', (el) => edit((d) => { const u = d.units.find((x) => x.id === el.dataset.id); if (u) u.status = u.status === 'out' ? 'in' : 'out'; }));
  OS.act('fac-unit-del', (el) => edit((d) => { d.units = d.units.filter((x) => x.id !== el.dataset.id); d.active = d.active.filter((a) => a.unit !== el.dataset.id); }));
  OS.act('fac-start', (fm) => {
    const d = read(), u = d.units.find((x) => x.id === fm.dataset.unit), m = d.members.find((x) => x.id === fm.elements.member.value);
    if (!u || !m) { OS.toast('Choose a member first'); return; }
    if (screenDue(m)) { OS.toast(`${m.label} needs a safety screen first (Members tab)`); return; }
    const v = verdict(m, u.mod);
    if (v.k === 'c' || v.k === 't') { OS.toast(`${m.label}, ${modOf(u.mod)[1].toLowerCase()}: ${OUT[v.k][1]}. ${v.why.map((w) => w.l).join('; ')}.`); return; }
    edit((x) => { x.active.push({ id: uid(), unit: u.id, member: m.id, start: new Date().toISOString() }); });
    OS.toast(v.k === 's' ? `Started. Staff check: ${v.why.map((w) => w.l).join('; ')}` : `Started ${u.label} for ${m.label}`);
  });
  OS.act('fac-end', (el) => { F.endFor = el.dataset.id; OS.render(); const m = document.getElementById('main'); if (m) m.scrollTop = 0; });
  OS.act('fac-end-cancel', () => { F.endFor = null; OS.render(); });
  OS.act('fac-log', async (fm) => {
    const d = read(), a = d.active.find((x) => x.id === fm.dataset.id); if (!a) return;
    const E = fm.elements, u = d.units.find((x) => x.id === a.unit) || {}, m = d.members.find((x) => x.id === a.member);
    const rv = (n) => { const c = fm.querySelector(`input[name=${n}]:checked`); return c ? +c.value : null; }, nv = (k) => (E[k].value === '' ? null : +E[k].value);
    const x = { id: a.id, unit: a.unit, member: a.member, mod: u.mod, start: a.start, end: new Date().toISOString(), d: dayKey(new Date(a.start)), min: Math.max(1, Math.min(600, +E.min.value || 1)),
      r: { eb: rv('eb'), ea: rv('ea'), sb: rv('sb'), sa: rv('sa') }, vitals: { hr: nv('hr'), sys: nv('sys'), dia: nv('dia') }, note: E.note.value.trim().slice(0, 200), sent: null };
    const push = E.push && E.push.checked;
    edit((z) => { z.sessions.push(x); z.active = z.active.filter((y) => y.id !== a.id); });
    F.endFor = null; OS.render();
    if (!push) { OS.toast('Session saved'); return; }
    const res = await send(d, x, m);
    edit((z) => { const s = z.sessions.find((y) => y.id === x.id); if (s) s.sent = res.ok ? true : res.msg; });
    OS.toast(res.ok ? `Session saved. ${res.msg}.` : `Session saved here. Not sent: ${res.msg}`);
  });
  OS.act('fac-mem', (fm) => { const label = fm.elements.label.value.trim().slice(0, 60); if (!label) return; edit((d) => { d.members.push({ id: uid(), label, screen: null, key: '' }); }); OS.toast(`${label} added. Screen them before their first session.`); });
  OS.act('fac-mem-del', (el) => edit((d) => { d.members = d.members.filter((m) => m.id !== el.dataset.id); d.active = d.active.filter((a) => a.member !== el.dataset.id); }));
  OS.act('fac-screen-open', (el) => { F.screenFor = el.dataset.id; OS.render(); const m = document.getElementById('main'); if (m) m.scrollTop = 0; });
  OS.act('fac-screen-cancel', () => { F.screenFor = null; OS.render(); });
  OS.act('fac-screen', (fm) => {
    const yes = new Set([...fm.querySelectorAll('input[name=q]:checked')].map((x) => x.value));
    F.screenFor = null;
    edit((d) => { const m = d.members.find((x) => x.id === fm.dataset.id); if (m) m.screen = { at: dayKey(), a: Object.fromEntries(Q.map(([k]) => [k, yes.has(k)])), cleared: {} }; });
    OS.toast(yes.size ? 'Screen saved. Results for each modality are on the member’s row.' : 'Screen saved: nothing to note.');
  });
  OS.act('fac-clear', (el) => edit((d) => { const m = d.members.find((x) => x.id === el.dataset.id); if (!m || !m.screen) return; m.screen.cleared = m.screen.cleared || {}; if (m.screen.cleared[el.dataset.mod]) delete m.screen.cleared[el.dataset.mod]; else m.screen.cleared[el.dataset.mod] = dayKey(); }));
  OS.act('fac-key-open', (el) => { F.keyFor = el.dataset.id; OS.render(); });
  OS.act('fac-key-cancel', () => { F.keyFor = null; OS.render(); });
  OS.act('fac-key', (fm) => {
    const k = fm.elements.key.value.trim();
    if (!validKey(k)) { OS.toast('That doesn’t look like a Myo integration key (it starts with myo_ik_)'); return; }
    F.keyFor = null; edit((d) => { const m = d.members.find((x) => x.id === fm.dataset.id); if (m) m.key = k; });
    OS.toast('Linked. Sessions you log can now go to the member’s Myo.');
  });
  OS.act('fac-key-del', (el) => edit((d) => { const m = d.members.find((x) => x.id === el.dataset.id); if (m) m.key = ''; }));
  OS.act('fac-inc', (fm) => { const E = fm.elements; edit((d) => { d.incidents.push({ id: uid(), d: E.d.value || dayKey(), unit: E.unit.value || null, what: E.what.value, act: E.act.value.trim().slice(0, 200) }); }); OS.toast('Incident logged'); });
  OS.act('fac-csv', (el) => {
    const d = read(), k = el.dataset.k, q = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`, U = (id) => (d.units.find((u) => u.id === id) || {}).label || '', M = (id) => (d.members.find((m) => m.id === id) || {}).label || '';
    const rows = k === 'sessions' ? [['date', 'start', 'minutes', 'modality', 'unit', 'member', 'energy_before', 'energy_after', 'soreness_before', 'soreness_after', 'heart_rate', 'systolic', 'diastolic', 'sent_to_member', 'note'], ...d.sessions.map((x) => [x.d, x.start, x.min, (modOf(x.mod) || [])[1], U(x.unit), M(x.member), x.r.eb, x.r.ea, x.r.sb, x.r.sa, x.vitals.hr, x.vitals.sys, x.vitals.dia, x.sent === true ? 'yes' : x.sent ? `no: ${x.sent}` : 'no', x.note])]
      : k === 'incidents' ? [['date', 'unit', 'what', 'action'], ...d.incidents.map((x) => [x.d, U(x.unit), x.what, x.act])]
      : [['unit', 'modality', 'limit_min', 'status', 'last_cleaned', 'service_due'], ...d.units.map((u) => [u.label, (modOf(u.mod) || [])[1], u.max || (modOf(u.mod) || [])[3], u.status, u.cleaned, u.due])];
    const url = URL.createObjectURL(new Blob([rows.map((r) => r.map(q).join(',')).join('\n')], { type: 'text/csv' }));
    const a = document.createElement('a'); a.href = url; a.download = `myo-facility-${k}-${dayKey()}.csv`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000);
  });
  OS.act('fac-erase-ask', () => { F.erase = true; OS.render(); });
  OS.act('fac-erase-cancel', () => { F.erase = false; OS.render(); });
  OS.act('fac-erase', () => { if (FA.cur) { [keyOf(), qKey(), `myo-facility-t@${FA.cur}`].forEach((k) => ls(k, null)); FA.cur = null; ls('myo-facility-cur', null); F.erase = false; go('setup'); OS.toast('This device’s copy was removed. The shared account keeps everything.'); return; } try { localStorage.removeItem(KEY); } catch { /* none */ } F.erase = false; go('setup'); OS.toast('Facility data erased from this browser'); });

  OS.act('fac-signin', () => { if (OS.setup && OS.setup.start) OS.go('profile'); else OS.go('profile'); });
  OS.act('fac-create', async (fm) => {
    const name = fm.elements.name.value.trim().slice(0, 80); if (!name) return;
    FA.busy = 'create'; OS.render();
    const d = read(), r = await rpc('facility_create', { p_name: name, p_profile: { ...d.profile, name } });
    FA.busy = '';
    if (r.error) { FA.err = r.error; OS.render(); return; }
    const fid = r.data, items = diff(EMPTY(), d);
    FA.cur = fid; ls('myo-facility-cur', fid); write({ ...d, profile: { ...d.profile, name } });   // this device's records start the account
    if (items.length) ls(qKey(), JSON.stringify(items));
    FA.list = null; FA.syncAt = null; FA.lastPull = null;
    await loadAccount(); await flush(); OS.render();
    OS.toast(`${name} created. Add your staff below.`);
  });
  OS.act('fac-open', async (el) => {
    FA.cur = el.dataset.id || null; ls('myo-facility-cur', FA.cur); FA.staff = null; FA.syncAt = null; FA.lastPull = FA.cur ? ls(`myo-facility-t@${FA.cur}`) : null; FA.err = '';
    OS.render(); if (FA.cur) { await loadAccount(); await pull(); OS.render(); }
  });
  OS.act('fac-add-staff', async (fm) => {
    const r = await rpc('facility_add_staff', { p_facility: FA.cur, p_email: fm.elements.email.value.trim(), p_role: fm.elements.role.value });
    if (r.error) { FA.err = r.error; OS.render(); return; }
    FA.err = ''; await loadAccount(); OS.toast(`Added as ${r.data}. They’ll see ${FA.name} under Facility OS when they sign in.`);
  });
  const removeStaff = async (uid, self) => {
    const r = await rpc('facility_remove_staff', { p_facility: FA.cur, p_user: uid });
    if (r.error) { FA.err = r.error; OS.render(); return; }
    FA.err = '';
    if (self) { [keyOf(), qKey(), `myo-facility-t@${FA.cur}`].forEach((k) => ls(k, null)); FA.cur = null; ls('myo-facility-cur', null); OS.toast('You left the facility. Its records stay with the other staff.'); }
    FA.list = null; await loadAccount(); OS.render();
  };
  OS.act('fac-rm', (el) => removeStaff(el.dataset.id, false));
  OS.act('fac-leave', () => removeStaff(OS.auth.user.id, true));
  OS.act('fac-del-ask', () => { FA.confirm = 'delete'; OS.render(); });
  OS.act('fac-del-cancel', () => { FA.confirm = null; OS.render(); });
  OS.act('fac-del-go', async () => {
    const r = await rpc('facility_delete', { p_facility: FA.cur }); FA.confirm = null;
    if (r.error) { FA.err = r.error; OS.render(); return; }
    [keyOf(), qKey(), `myo-facility-t@${FA.cur}`].forEach((k) => ls(k, null)); FA.cur = null; ls('myo-facility-cur', null); FA.list = null;
    await loadAccount(); OS.render(); OS.toast('Facility deleted for every staff member');
  });
  // signing in or out changes which facilities this device can open
  OS.on('auth', () => { if (!signedIn()) { FA.list = null; FA.staff = null; } else if (FA.list === null && OS.current === 'facility' && !FA.loading) { FA.loading = true; loadAccount().finally(() => { FA.loading = false; pull(); }); } });

  OS.facility = { read, verdict, payloads, diff, applyRows, MODS, Q, RULES, TYPES, INTEG, validKey };
})();
