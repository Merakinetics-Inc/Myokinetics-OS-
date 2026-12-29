/* ═══ MYO — LIVE LEARNING: the self-learning engine keeps reading the world, every day, while Myo is open ═══
   Sources (public, free, no keys and no accounts):
   · New research   Europe PMC: meta-analyses, systematic reviews, randomised trials and guidelines first published since
                    the last check, on the engine's topics. The engine cleans and grades them and the best join its library
                    (each topic keeps its 9 strongest and 3 newest studies, so the library turns over as science moves).
   · Retractions    Europe PMC, weekly: every study in the library and every PubMed study cited on Myo's pages
                    (js/citations.js, built by tools/build-citations.js). Retracted studies leave the library; a retracted
                    citation is flagged so the page can be corrected in the next version.
   · New trials     ClinicalTrials.gov: trials recruiting now or soon on the same topics, with the sponsor as the registry
                    lists it (university or hospital, company, government). Listing is not an endorsement.
   · Recalls        openFDA enforcement reports (medicines; foods and supplements; devices). The whole recent list is
                    downloaded and matched on this device against the member's medicines list and devices: nothing about
                    the member is sent. A match says "may involve": the lot on the pack decides.
   · Clearances     openFDA 510(k): new FDA clearances for heart, brain, movement, lab, sleep, hearing and imaging devices.
                    Cleared means "like a device already sold", not "proven to improve health".
   · Preprints      Europe PMC (bioRxiv, medRxiv): early and not peer reviewed. Off by default, never used for advice.
   How it runs: each source has its own interval. A scheduler checks what is due 20 seconds after Myo opens, every 15
   minutes while it is open and in view, and when the connection comes back (not on Data Saver unless asked). Each source
   remembers how far it got (a date cursor) so it only asks for what is new; a failing source backs off (15 minutes,
   doubling, up to a day). Browsers and phones pause web apps in the background, so Myo catches up when it next opens.
   What it changes: the library (and so Ask the research, Myo AI's sources and the Evidence review queue, where strong
   new evidence flags the rules it touches for a person to review). Advice, rules and medicines never change by
   themselves. Recalls that may involve the member's list show on Today and Medicines.
   Privacy: only topic words, date ranges and public study ids are sent. Feed, cursors and settings stay on this device
   (localStorage "myo-watch"). Myo AI gets counts only. */
(function () {
  'use strict';
  const { esc, icon, pill, dayKey, addDays, fmtDate } = OS;
  const KEY = 'myo-watch', H = 36e5;
  let MEM = null;
  const read = () => { if (MEM) return MEM; try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { return {}; } };
  const write = (d) => { try { localStorage.setItem(KEY, JSON.stringify(d)); MEM = null; } catch { MEM = d; } };
  const PREFS = { on: true, research: true, retract: true, trials: true, recalls: true, clear: true, preprints: false };
  function data() {
    const d = read(); d.prefs = Object.assign({}, PREFS, d.prefs || {});
    ['cur', 'last', 'fail', 'stat'].forEach((k) => { d[k] = d[k] && typeof d[k] === 'object' ? d[k] : {}; });
    d.feed = Array.isArray(d.feed) ? d.feed : []; d.log = Array.isArray(d.log) ? d.log : []; d.done = Array.isArray(d.done) ? d.done : [];
    d.mine = typeof d.mine === 'string' ? d.mine : ''; return d;
  }
  const W = { busy: '', tab: 'feed', kind: 'all', prev: null, ticking: false, lastTick: 0, all: false };

  // [id, label, every (hours), first look-back (days), what it reads, what is sent]
  const SOURCES = [
    ['research', 'New research', 24, 7, 'Europe PMC (EMBL-EBI): new meta-analyses, systematic reviews, randomised trials and guidelines on Myo\'s topics', 'Topic words and a date range'],
    ['retract', 'Retraction check', 168, 0, 'Europe PMC: every study in your library and every PubMed study Myo\'s pages cite', 'Public PubMed ID numbers'],
    ['trials', 'New trials', 48, 14, 'ClinicalTrials.gov (US National Library of Medicine): trials recruiting now or soon, and who runs them', 'Topic words and a date range'],
    ['recalls', 'Recalls', 24, 60, 'openFDA (US FDA) enforcement reports for medicines, foods and supplements, and devices, matched on this device', 'A date range only'],
    ['clear', 'Device clearances', 168, 30, 'openFDA (US FDA) 510(k) decisions for heart, brain, movement, lab, sleep, hearing and imaging devices', 'A date range only'],
    ['preprints', 'Preprints', 72, 7, 'Europe PMC: bioRxiv and medRxiv preprints, not peer reviewed (off unless you turn it on)', 'Topic words and a date range']
  ];
  const SRC = (id) => SOURCES.find((x) => x[0] === id);
  const EP = 'https://www.ebi.ac.uk/europepmc/webservices/rest/search', CT = 'https://clinicaltrials.gov/api/v2/studies', FDA = 'https://api.fda.gov';
  const iso = () => new Date().toISOString();
  const ymd = (k) => String(k).replace(/-/g, '');                       // 2026-12-10 → 20261210 for openFDA
  const fromYmd = (x) => (/^\d{8}$/.test(String(x)) ? `${String(x).slice(0, 4)}-${String(x).slice(4, 6)}-${String(x).slice(6, 8)}` : String(x || '').slice(0, 10));
  const back = (days) => dayKey(addDays(new Date(), -days));
  const words = (t) => String(t || '').toLowerCase().match(/[a-z0-9][a-z0-9-]*/g) || [];
  const clip = (t, n) => { const s = String(t || '').replace(/\s+/g, ' ').trim(); return s.length > n ? `${s.slice(0, n - 1).trim()}…` : s; };
  const strip = (t) => (OS.engine && OS.engine.strip ? OS.engine.strip(t) : String(t || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim());
  async function getJSON(url, ms, notFoundOk) {
    const ctl = typeof AbortController === 'function' ? new AbortController() : null, t = ctl ? setTimeout(() => ctl.abort(), ms || 20000) : null;
    try {
      const r = await fetch(url, ctl ? { signal: ctl.signal } : {});
      if (notFoundOk && r.status === 404) return null;
      if (!r.ok) throw new Error(`${new URL(url).hostname} answered ${r.status}`);
      return await r.json();
    } catch (e) { if (e && e.name === 'AbortError') throw new Error(`${new URL(url).hostname} took too long`); throw e; } finally { if (t) clearTimeout(t); }
  }

  /* ── which Evidence-review rules a topic's strong new studies flag (js/research.js keeps the rules) ── */
  const TOPIC_RULES = { sleep: ['p-cort', 'p-light'], protein: ['p-prot'], cardio: ['p-z2'], fibre: ['p-fiber'], stress: ['p-breath'],
    'm-apob': ['p-fiber', 'p-z2'], 'm-ldl': ['p-fiber', 'p-z2'], 'm-a1c': ['p-z2'], 'm-glu': ['p-z2'], 'm-ins': ['p-z2'], 'm-crp': ['p-crp', 'p-o3'], 'm-tg': ['p-o3'], 'm-vitd': ['p-vitd'], 'm-hcy': ['p-hcy'] };
  const ruleName = (id) => { const R = OS.evidence && OS.evidence.RULES; return R && R[id] ? R[id][0] : id; };

  /* ── sources ── */
  async function runResearch(s, d, put) {
    const E = OS.engine; if (!E || !E.epmc) throw new Error('The engine isn\'t in this build');
    if (E.state.busy || (OS.control && !OS.control.on('library'))) return { skip: true };
    const T = E.topics(s, E.data()), a = d.cur.research || back(7), b = dayKey(), items = [], seen = new Set();
    let n = 0, next = 0;
    // three topics at a time, like the engine's full read: gentle on Europe PMC, about a third of the time
    const one = async ([key, label, q]) => {
      const R = await E.epmc(`(${q}) AND ${E.DESIGNQ} AND SRC:MED AND LANG:eng AND FIRST_PDATE:[${a} TO ${b}]`, 8, '');
      n += R.length; const terms = E.termsOf(q);
      R.forEach((r) => {
        if (E.clean(r)) return; const x = E.calibrate(r, terms, key); if (!x.id || seen.has(x.id)) return; seen.add(x.id);
        const types = ((r.pubTypeList && r.pubTypeList.pubType) || []).map((t) => String(t).toLowerCase());
        items.push({ x, gl: types.some((t) => t.includes('guideline')), label });
      });
    };
    const worker = async () => { while (next < T.length) await one(T[next++]); };
    await Promise.all([worker(), worker(), worker()]);
    if (E.state.busy) return { skip: true };   // a full library rebuild started meanwhile: try again later
    const { kept } = E.absorb(items.map((i) => i.x)), K = new Set(kept);
    put(items.map(({ x, gl, label }) => ({ id: `r:${x.id}`, k: gl ? 'guideline' : 'research', d: x.pd || '', t: x.t, sub: `${x.j}${x.j ? ' · ' : ''}${x.y} · Grade ${x.g}${x.n ? ` · ${x.n.toLocaleString()} people` : ''}`,
      link: E.linkOf(x), topic: label, tk: x.topic, g: x.g, kept: K.has(x.id), rules: x.g === 'A' ? (TOPIC_RULES[x.topic] || []) : [] })));
    return { cur: b, n, found: items.length, kept: kept.length, note: `${items.length} new stud${items.length === 1 ? 'y' : 'ies'} read, ${kept.length} kept in the library` };
  }
  async function runRetract(s, d, put) {
    const E = OS.engine, lib = E ? E.data().kb.map((x) => String(x.pmid || '')).filter((x) => /^\d{6,9}$/.test(x)) : [], where = {};
    Object.entries((OS.CITED && OS.CITED.pages) || {}).forEach(([route, ids]) => ids.forEach((id) => { (where[id] = where[id] || []).push(route); }));
    const all = [...new Set(lib.concat(Object.keys(where)))], hits = [];
    for (let i = 0; i < all.length; i += 40) {
      const q = `(${all.slice(i, i + 40).map((id) => `EXT_ID:${id}`).join(' OR ')}) AND SRC:MED AND PUB_TYPE:"retracted publication"`;
      const j = await getJSON(`${EP}?query=${encodeURIComponent(q)}&format=json&resultType=lite&pageSize=100`, 45000);
      ((j && j.resultList && j.resultList.result) || []).forEach((r) => { if (r.pmid) hits.push({ pmid: String(r.pmid), t: strip(r.title) }); });
    }
    const gone = E && E.remove ? E.remove(hits.map((h) => h.pmid)) : [];
    put(hits.map((h) => { const on = (where[h.pmid] || []).filter((r) => !OS.views || OS.views[r]); return { id: `x:${h.pmid}`, k: on.length ? 'cited' : 'retracted', d: dayKey(), t: h.t,
      sub: on.length ? `Cited on: ${on.map((r) => (OS.views[r] && OS.views[r].title) || r).join(', ')}` : 'Removed from your library', link: `https://pubmed.ncbi.nlm.nih.gov/${h.pmid}/`, routes: on }; }));
    return { n: all.length, found: hits.length, removed: gone.length, note: `${all.length} studies checked, ${hits.length} retracted${gone.length ? `, ${gone.length} removed from the library` : ''}` };
  }
  // ClinicalTrials.gov wording for the engine's topics (personal topics use their marker or goal)
  const CTQ = { sleep: 'insomnia OR sleep quality', protein: 'protein supplementation AND muscle', strength: 'resistance training', cardio: 'aerobic exercise OR interval training', fibre: 'dietary fiber',
    stress: 'mindfulness OR breathing exercises OR stress reduction', gut: 'irritable bowel syndrome OR FODMAP OR bloating', glp1: 'semaglutide OR tirzepatide', habits: 'habit formation OR behavior change',
    'g-fatloss': 'weight loss AND lifestyle', 'g-muscle': 'sarcopenia OR muscle mass', 'g-brain': 'cognitive decline prevention', 'g-longevity': 'healthy aging', 'g-endurance': 'endurance training', 'g-stress': 'burnout OR stress management',
    'm-apob': 'LDL cholesterol AND lifestyle', 'm-ldl': 'LDL cholesterol AND lifestyle', 'm-a1c': 'prediabetes', 'm-glu': 'prediabetes', 'm-ins': 'insulin resistance', 'm-crp': 'inflammation AND diet', 'm-vitd': 'vitamin D', 'm-tg': 'hypertriglyceridemia', 'm-ferr': 'iron deficiency', 'm-hcy': 'homocysteine' };
  const SPONSOR = { INDUSTRY: 'Company', NIH: 'US government (NIH)', FED: 'US government', OTHER_GOV: 'Government', NETWORK: 'Research network', INDIV: 'Individual researcher', OTHER: 'University or hospital' };
  async function runTrials(s, d, put) {
    const E = OS.engine, T = E ? E.topics(s, E.data()) : [], a = d.cur.trials || back(14), list = [], seen = new Set();
    let total = 0;
    for (const [key, label] of T) {
      const q = CTQ[key]; if (!q) continue;
      const u = `${CT}?${new URLSearchParams({ 'query.term': q, 'filter.overallStatus': 'RECRUITING|NOT_YET_RECRUITING', 'filter.advanced': `AREA[StudyFirstPostDate]RANGE[${a},MAX]`, sort: 'StudyFirstPostDate:desc', pageSize: '4', countTotal: 'true',
        fields: 'NCTId,BriefTitle,OverallStatus,LeadSponsorName,LeadSponsorClass,Phase,StudyFirstPostDate,StudyType,LocationCountry' })}`;
      const j = await getJSON(u); total += +(j && j.totalCount) || 0;
      ((j && j.studies) || []).forEach((x) => {
        const p = x.protocolSection || {}, id = (p.identificationModule || {}).nctId || ''; if (!/^NCT\d{8}$/.test(id) || seen.has(id)) return; seen.add(id);
        const sp = (p.sponsorCollaboratorsModule || {}).leadSponsor || {}, dm = p.designModule || {}, ph = (dm.phases || []).filter((z) => z !== 'NA').map((z) => z.replace('EARLY_PHASE1', 'Early phase 1').replace(/^PHASE(\d)$/, 'Phase $1')).join('/');
        const cs = [...new Set(((p.contactsLocationsModule || {}).locations || []).map((l) => l.country).filter(Boolean))];
        list.push({ id: `t:${id}`, k: 'trial', d: ((p.statusModule || {}).studyFirstPostDateStruct || {}).date || '', t: clip((p.identificationModule || {}).briefTitle, 200),
          sub: [clip(sp.name, 80), SPONSOR[sp.class] || '', ph || (dm.studyType === 'OBSERVATIONAL' ? 'Observational' : ''), (p.statusModule || {}).overallStatus === 'NOT_YET_RECRUITING' ? 'Not recruiting yet' : 'Recruiting',
            cs.length ? `${cs.slice(0, 3).join(', ')}${cs.length > 3 ? ` +${cs.length - 3}` : ''}` : ''].filter(Boolean).join(' · '), link: `https://clinicaltrials.gov/study/${id}`, topic: label, ind: sp.class === 'INDUSTRY' });
      });
    }
    put(list); const ind = list.filter((x) => x.ind).length;
    return { cur: dayKey(), n: total, found: list.length, ind, note: `${list.length} new trial${list.length === 1 ? '' : 's'} shown of ${total} posted (${ind} run by companies)` };
  }

  /* ── recalls: download the recent list, match on this device ── */
  const STOPW = new Set('mg mcg g ml iu units tablet tablets tab tabs capsule capsules caps softgel softgels oral daily once twice weekly extended release er xr sr dr ec hcl hydrochloride sodium potassium vitamin vitamins supplement supplements powder gummies gummy liquid drops cream gel spray patch injection pen solution suspension plus with and the of for organic natural extract complex formula my generic brand'.split(' '));
  const COMMON = new Set('magnesium calcium potassium zinc iron copper selenium iodine chromium omega fish krill protein whey collagen creatine caffeine fiber fibre probiotic probiotics melatonin turmeric curcumin glycinate citrate oxide sulfate'.split(' '));
  const sig = (name) => words(name).filter((w) => w.length >= 3 && !STOPW.has(w) && !/^\d/.test(w));
  function matches(item, text, names) {
    const W = sig(item); if (!W.length || !W.some((w) => w.length >= 5)) return false;
    const T = ` ${words(text).join(' ')} `;
    if (W.every((w) => T.includes(` ${w} `))) return true;
    // a medicine's own name in the FDA's drug fields is enough on its own (not a common mineral or supplement word)
    const N = ` ${words(names).join(' ')} `;
    return W.length > 1 && W.some((w) => w.length >= 5 && !COMMON.has(w) && N.includes(` ${w} `));
  }
  const medNames = (s) => { try { return (OS.record ? OS.record.R(s).hist.meds : []).filter((m) => m && m.name && !m.stopped).map((m) => String(m.name)); } catch { return []; } };
  // connected wearables match only when their maker is the recalling company (another maker's app that mentions a watch isn't a watch recall)
  const WEAR = { oura: ['Oura ring', 'oura'], whoop: ['WHOOP', 'whoop'], apple: ['Apple Watch', 'apple'], garmin: ['Garmin', 'garmin'] };
  const wearOn = (s) => Object.entries((s && s.wearables) || {}).filter(([k, on]) => on && WEAR[k]).map(([k]) => WEAR[k]);
  const typed = (d) => String(d.mine || '').split(/[,;\n]+/).map((x) => x.trim()).filter((x) => x.length >= 3).slice(0, 25);
  const deviceNames = (s, d) => wearOn(s).map((w) => w[0]).concat(typed(d));
  const hash = (a) => a.map((x) => x.toLowerCase()).sort().join('|');
  async function fdaRecent(path, a, b, extra, limit) {
    const q = `report_date:[${ymd(a)} TO ${ymd(b)}]${extra ? ` AND ${extra}` : ''}`;
    const j = await getJSON(`${FDA}/${path}.json?search=${encodeURIComponent(q)}&sort=report_date:desc&limit=${limit}`, 30000, true);
    return j ? { total: (j.meta && j.meta.results && j.meta.results.total) || 0, list: j.results || [] } : { total: 0, list: [] };
  }
  async function runRecalls(s, d, put) {
    const meds = medNames(s), devs = deviceNames(s, d), key = hash(meds.concat(devs)), b = dayKey();
    // look back two weeks past the last check (reports land late); a new medicine or device re-checks the last 60 days
    const a = d.cur.recalls && d.stat.recallsKey === key ? dayKey(addDays(new Date(`${d.cur.recalls}T12:00:00`), -14)) : back(60);
    const out = []; let n = 0;
    const take = (r, kind, item) => out.push({ id: `f:${r.recall_number || `${r.recalling_firm}-${r.report_date}`}`, k: 'recall', d: fromYmd(r.report_date), t: clip(r.product_description, 160),
      sub: [r.classification, clip(r.recalling_firm, 60), r.status].filter(Boolean).join(' · '), why: clip(r.reason_for_recall, 260), match: item, kind, num: r.recall_number || '',
      sev: r.classification === 'Class I' ? 'bad' : 'warn', link: 'https://www.fda.gov/safety/recalls-market-withdrawals-safety-alerts' });
    if (meds.length) {
      const [dr, fo] = [await fdaRecent('drug/enforcement', a, b, '', 400), await fdaRecent('food/enforcement', a, b, '', 400)]; n += dr.list.length + fo.list.length;
      dr.list.forEach((r) => { const o = r.openfda || {}, names = [].concat(o.brand_name || [], o.generic_name || [], o.substance_name || []).join(' ');
        const m = meds.find((x) => matches(x, `${r.product_description} ${names}`, names)); if (m) take(r, 'Medicine', m); });
      fo.list.forEach((r) => { const m = meds.find((x) => matches(x, `${r.product_description} ${r.recalling_firm}`, '')); if (m) take(r, 'Food or supplement', m); });
    }
    if (devs.length) {
      const dv = await fdaRecent('device/enforcement', a, b, '', 400); n += dv.list.length;
      const W2 = wearOn(s), T2 = typed(d);
      dv.list.forEach((r) => { const firm = ` ${words(r.recalling_firm).join(' ')} `, w = W2.find(([, maker]) => firm.includes(` ${maker} `)), m = w ? w[0] : T2.find((x) => matches(x, `${r.product_description} ${r.recalling_firm}`, '')); if (m) take(r, 'Device', m); });
    }
    put(out);
    return { cur: b, n, found: out.length, key, note: meds.length || devs.length ? `${n} recent recalls checked against ${meds.length} medicine${meds.length === 1 ? '' : 's'} and ${devs.length} device${devs.length === 1 ? '' : 's'}: ${out.length} may involve your list` : 'Nothing on your medicines list or devices yet, so nothing to match' };
  }
  const CLEAR_RX = /wearable|watch\b|\bring\b|sleep|apnea|apnoea|electrocardio|\becg\b|\bekg\b|arrhythm|atrial|heart rate|blood pressure|sphygmo|glucose|oximet|spo2|activity|stimulat|\btens\b|neuromusc|software|algorithm|machine learning|artificial intelligence|monitor|thermomet|body composition|hearing|\beeg\b|electroenceph|\bcgm\b|magnetic resonance|\bmri\b|ultraso|computed tomography|x-ray|radiolog/i;
  async function runClear(s, d, put) {
    const a = dayKey(addDays(new Date(`${(d.cur.clear || back(16))}T12:00:00`), -14)), b = dayKey();   // decisions are posted late: look back two weeks past the last check
    const q = `decision_date:[${ymd(a)} TO ${ymd(b)}] AND advisory_committee:(CV NE PM CH AN RA EN HO)`;
    const j = await getJSON(`${FDA}/device/510k.json?search=${encodeURIComponent(q)}&sort=decision_date:desc&limit=300`, 30000, true);
    const R = ((j && j.results) || []).filter((r) => /^K\d{6}$/.test(r.k_number || '') && CLEAR_RX.test(`${r.device_name} ${(r.openfda && r.openfda.device_name) || ''}`));
    const list = R.slice(0, 25).map((r) => ({ id: `k:${r.k_number}`, k: 'clear', d: String(r.decision_date || '').slice(0, 10), t: clip(r.device_name, 140),
      sub: [clip(r.applicant, 70), r.advisory_committee_description, clip(r.openfda && r.openfda.device_name, 80)].filter(Boolean).join(' · '),
      link: `https://www.accessdata.fda.gov/scripts/cdrh/cfdocs/cfpmn/pmn.cfm?ID=${r.k_number}` }));
    put(list);
    return { cur: b, n: (j && j.results && j.results.length) || 0, found: list.length, note: `${list.length} relevant clearance${list.length === 1 ? '' : 's'} among ${(j && j.results && j.results.length) || 0} decisions` };
  }
  async function runPreprints(s, d, put) {
    const E = OS.engine; if (!E) throw new Error('The engine isn\'t in this build');
    const T = E.TOPICS.slice(0, 8), a = d.cur.preprints || back(7), b = dayKey(), list = [], seen = new Set();
    for (const [key, label, q] of T) {
      const j = await getJSON(`${EP}?query=${encodeURIComponent(`(${q}) AND SRC:PPR AND FIRST_PDATE:[${a} TO ${b}]`)}&format=json&resultType=lite&pageSize=3`);
      ((j && j.resultList && j.resultList.result) || []).forEach((r) => {
        if (!/^PPR\d+$/.test(r.id || '') || seen.has(r.id)) return; seen.add(r.id);
        list.push({ id: `p:${r.id}`, k: 'preprint', d: String(r.firstPublicationDate || '').slice(0, 10), t: clip(strip(r.title), 200),
          sub: `${(r.bookOrReportDetails && r.bookOrReportDetails.publisher) || 'Preprint server'} · not peer reviewed`, link: `https://europepmc.org/article/PPR/${r.id}`, topic: label, tk: key });
      });
    }
    put(list);
    return { cur: b, n: list.length, found: list.length, note: `${list.length} new preprint${list.length === 1 ? '' : 's'}` };
  }
  const RUN = { research: runResearch, retract: runRetract, trials: runTrials, recalls: runRecalls, clear: runClear, preprints: runPreprints };

  /* ── the scheduler ── */
  const isOn = (d, id) => !!(d.prefs.on && d.prefs[id]);
  function nextAt(d, id) { const f = d.fail[id]; if (f && f.next) return Date.parse(f.next); const l = d.last[id]; return l ? Date.parse(l) + SRC(id)[2] * H : 0; }
  const isDue = (d, id) => isOn(d, id) && Date.now() >= nextAt(d, id);
  const typing = () => { const a = document.activeElement; return !!(a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && a.type !== 'checkbox'); };
  function paint() { if (['watch', 'engine', 'today', 'meds', 'evidence'].includes(OS.current) && !typing()) OS.render(); }
  async function runOne(id) {
    const s = OS.state; if (!s || !RUN[id]) return;
    W.busy = SRC(id)[1]; paint();
    const t0 = Date.now(), fresh = []; let r = null, err = null;
    try { r = await RUN[id](s, data(), (items) => { fresh.push(...items); }); } catch (e) { err = e; }
    // read the store again: the member may have changed a setting while this ran
    const d = data(), at = iso();
    if (err) {
      const f = d.fail[id] || { n: 0 }; f.n = Math.min(8, f.n + 1); f.at = at; f.msg = clip((err && err.message) || err, 140);
      f.next = new Date(Date.now() + Math.min(24 * H, 15 * 60e3 * 2 ** (f.n - 1))).toISOString(); d.fail[id] = f;
    } else if (r && !r.skip) {
      const have = new Set(d.feed.map((x) => x.id)), add = fresh.filter((x) => x && x.id && !have.has(x.id)).map((x) => ({ ...x, at }));
      const keep = (x) => (x.k === 'recall' || x.k === 'cited') ? !d.done.includes(x.id) || Date.parse(x.at) > Date.now() - 180 * 864e5 : Date.parse(x.at) > Date.now() - 120 * 864e5;
      d.feed = add.concat(d.feed).filter(keep).slice(0, 400);
      d.last[id] = at; if (r.cur) d.cur[id] = r.cur; delete d.fail[id];
      if (id === 'recalls') d.stat.recallsKey = r.key;
      d.stat[id] = { at, n: r.n || 0, found: r.found || 0, added: add.length, kept: r.kept, removed: r.removed, ind: r.ind, note: r.note || '', ms: Date.now() - t0 };
      d.log.unshift({ at, src: id, found: r.found || 0, added: add.length, kept: r.kept || 0, removed: r.removed || 0 }); d.log = d.log.slice(0, 300);
    }
    write(d); W.busy = ''; paint();
  }
  async function tick(force) {
    if (W.ticking || !OS.state || typeof fetch !== 'function') return;
    const d = data();
    if (!force && !d.prefs.on) return;
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
    const c = typeof navigator !== 'undefined' && navigator.connection;
    if (!force && ((c && c.saveData) || document.visibilityState === 'hidden')) return;
    const ids = (force && force !== true ? [force] : SOURCES.map((x) => x[0]).filter((id) => (force ? isOn(d, id) : isDue(d, id)))).filter((id) => !OS.control || OS.control.reads(id));   // the Control room can stop reading
    if (!ids.length) return;
    W.ticking = true; W.lastTick = Date.now();
    try { for (const id of force ? ids : ids.slice(0, 2)) await runOne(id); } finally { W.ticking = false; W.busy = ''; }
    paint();
  }
  setTimeout(() => { tick(); }, 20000);
  setInterval(() => { tick(); }, 15 * 60e3);
  window.addEventListener('online', () => setTimeout(() => tick(), 3000));
  window.addEventListener('hashchange', () => { if (location.hash.slice(1) !== 'watch') W.prev = null; });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && Date.now() - W.lastTick > 5 * 60e3) setTimeout(() => tick(), 2000); });

  /* ── reading the feed ── */
  const GROUPS = [['all', 'All'], ['research', 'Research'], ['trials', 'Trials'], ['safety', 'Recalls'], ['devices', 'Device clearances'], ['preprints', 'Preprints']];
  const inGroup = (x, g) => g === 'all' || (g === 'research' ? ['research', 'guideline', 'retracted', 'cited'].includes(x.k) : g === 'trials' ? x.k === 'trial' : g === 'safety' ? x.k === 'recall' : g === 'devices' ? x.k === 'clear' : x.k === 'preprint');
  const KIND = { research: ['muted', 'Study'], guideline: ['good', 'Guideline'], retracted: ['warn', 'Retracted'], cited: ['bad', 'Retracted source'], trial: ['muted', 'Trial'], recall: ['bad', 'Recall'], clear: ['muted', 'FDA clearance'], preprint: ['muted', 'Preprint'] };
  const ORDER = { cited: 0, retracted: 1, guideline: 2, research: 3, recall: 4, trial: 5, clear: 6, preprint: 7 };
  const since = (d, days) => d.feed.filter((x) => Date.parse(x.at) > Date.now() - days * 864e5);
  const openRecalls = (d) => d.feed.filter((x) => x.k === 'recall' && !d.done.includes(x.id));
  const openCited = (d) => d.feed.filter((x) => x.k === 'cited' && !d.done.includes(x.id));
  const when = (t) => { if (!t) return 'never'; const ms = Date.now() - Date.parse(t); if (ms < 60e3) return 'just now'; if (ms < H) return `${Math.round(ms / 60e3)} min ago`; if (ms < 24 * H) return `${Math.round(ms / H)} h ago`; return fmtDate(t.slice(0, 10)); };
  const nextWhen = (d, id) => { if (!isOn(d, id)) return 'Off'; const t = nextAt(d, id); if (t <= Date.now()) return 'Due now'; const ms = t - Date.now(); return ms < 24 * H ? `in ${Math.max(1, Math.round(ms / H))} h` : `in ${Math.round(ms / (24 * H))} days`; };
  function lastAny(d) { return Object.values(d.last).filter(Boolean).sort().pop() || ''; }
  function itemHtml(x, d) {
    const [st, lab] = KIND[x.k] || ['muted', x.k], isNew = W.prev != null && Date.parse(x.at) > W.prev, done = d.done.includes(x.id);
    const title = x.link ? `<a href="${esc(x.link)}" target="_blank" rel="noopener">${esc(x.t)}</a>` : esc(x.t);
    const extra = [];
    if (x.k === 'research' || x.k === 'guideline') extra.push(x.kept ? pill('good', 'Kept in your library') : '<span class="small muted">Read; the library already holds stronger studies on this</span>');
    if (x.rules && x.rules.length) extra.push(`<span class="small">Flags for review: ${x.rules.map((r) => esc(ruleName(r))).join(', ')} · <a class="link" href="#evidence">Evidence review</a></span>`);
    if (x.k === 'trial') extra.push(`<span class="small muted">${x.ind ? 'Run by a company. ' : ''}Listed from the registry, not an endorsement. Ask your clinician before joining.</span>`);
    if (x.k === 'clear') extra.push('<span class="small muted">Cleared means the FDA found it like a device already on sale. It doesn\'t mean it\'s proven to improve health.</span>');
    if (x.k === 'preprint') extra.push('<span class="small muted">Not peer reviewed. Myo never uses preprints for advice.</span>');
    if (x.k === 'cited') extra.push(`<span class="small">Myo's team corrects the page in the next version. ${OS.views && OS.views.beta ? '<a class="link" href="#beta">Report it</a> to speed that up.' : ''}</span>`);
    return `<li class="wt-it${done ? ' done' : ''}"><div class="wt-ih">${pill(x.k === 'recall' ? x.sev : st, lab)}${isNew ? pill('warn', 'New') : ''}<span class="small muted">${esc(x.topic || x.kind || '')}${x.d ? ` · ${esc(fmtDate(String(x.d).slice(0, 10)))}` : ''}</span></div>
      <b class="wt-t">${title}</b>${x.sub ? `<span class="small muted block">${esc(x.sub)}</span>` : ''}${x.why ? `<span class="small block">${esc(x.why)}</span>` : ''}${extra.length ? `<div class="wt-x">${extra.join('')}</div>` : ''}</li>`;
  }
  function recallCard(d) {
    const R = openRecalls(d); if (!R.length) return '';
    return `<section class="card wt-alert" role="alert"><div class="card-h"><h2>${icon('alert', 18)} ${R.length === 1 ? 'A recall may involve your list' : `${R.length} recalls may involve your list`}</h2></div>
      <ul class="wt-list">${R.map((x) => `<li class="wt-it"><div class="wt-ih">${pill(x.sev, esc(x.sub.split(' · ')[0] || 'Recall'))}<span class="small muted">${esc(x.kind)} · reported ${esc(fmtDate(x.d))}</span></div>
        <b class="wt-t">${esc(x.t)}</b><span class="small block">Your list: <b>${esc(x.match)}</b></span><span class="small block">${esc(x.why)}</span><span class="small muted block">${esc(x.sub)}${x.num ? ` · recall ${esc(x.num)}` : ''}</span>
        <div class="row"><button class="btn ghost sm" data-act="wt-done" data-id="${esc(x.id)}">${icon('check', 14)} I've checked my pack</button><button class="btn ghost sm" data-act="wt-care" data-id="${esc(x.id)}">Ask my pharmacist (add to Care)</button><a class="link small" href="${esc(x.link)}" target="_blank" rel="noopener">FDA recalls</a></div></li>`).join('')}</ul>
      <p class="fine">"May involve" means the name matched. Whether your pack is affected depends on the strength, maker and lot number, so check them against the recall or ask your pharmacist. Don't stop a prescribed medicine without talking to your prescriber or pharmacist.</p></section>`;
  }
  function citedCard(d) {
    const C = openCited(d); if (!C.length) return '';
    return `<section class="card"><div class="card-h"><h2>A study Myo cites was retracted</h2></div><ul class="wt-list">${C.map((x) => itemHtml(x, d)).join('')}</ul>
      <div class="row">${C.map((x) => `<button class="btn ghost sm" data-act="wt-done" data-id="${esc(x.id)}">Noted</button>`).join('')}</div></section>`;
  }
  function feedTab(s, d) {
    const wk = since(d, 7), n = (k) => wk.filter((x) => (Array.isArray(k) ? k.includes(x.k) : x.k === k)).length;
    const kept = wk.filter((x) => x.kept).length, rs = d.stat.recalls || {};
    const tiles = [['New studies', n(['research', 'guideline']), `${kept} kept in your library`], ['Retracted', n(['retracted', 'cited']), 'Found this week'], ['New trials', n('trial'), `${wk.filter((x) => x.ind).length} run by companies`],
      ['Recalls checked', rs.n || 0, `${openRecalls(d).length} may involve your list`], ['Device clearances', n('clear'), 'New this week']];
    const groups = GROUPS.filter(([k]) => k !== 'preprints' || d.prefs.preprints || d.feed.some((x) => x.k === 'preprint'));
    // newest check first; within a day, guidelines and studies before trials and clearances, then by the item's own date
    const F = d.feed.filter((x) => inGroup(x, W.kind) && !(x.k === 'recall' && !d.done.includes(x.id)) && !(x.k === 'cited' && !d.done.includes(x.id)))
      .sort((a, b) => b.at.slice(0, 10).localeCompare(a.at.slice(0, 10)) || (ORDER[a.k] - ORDER[b.k]) || String(b.d || '').localeCompare(String(a.d || '')));
    const shown = W.all ? F : F.slice(0, 40);
    return `${recallCard(d)}${citedCard(d)}
      <div class="en-tiles wt-tiles">${tiles.map(([t, v, x]) => `<div class="en-tile"><span class="small muted">${t}</span><b class="num">${v}</b><span class="small muted">${x}</span></div>`).join('')}</div>
      <section class="card"><div class="card-h"><h2>What Myo found</h2><span class="muted small">${d.feed.length} item${d.feed.length === 1 ? '' : 's'} · newest first</span></div>
        <div class="seg wt-seg" role="group" aria-label="Show">${groups.map(([k, l]) => `<button data-act="wt-kind" data-k="${k}" aria-pressed="${W.kind === k}">${l}</button>`).join('')}</div>
        ${shown.length ? `<ul class="wt-list">${shown.map((x) => itemHtml(x, d)).join('')}</ul>${F.length > shown.length ? `<button class="btn ghost sm" data-act="wt-all">Show all ${F.length}</button>` : ''}`
          : `<p class="small muted">${d.feed.length ? 'Nothing of this kind yet.' : d.prefs.on ? (W.busy ? `Reading: ${esc(W.busy)}…` : 'Nothing yet. The first check runs a few seconds after Myo opens, or check now.') : 'Live learning is off. Turn it on under Sources.'}</p>`}
        <p class="fine">Myo lists what it found; it doesn't endorse trials, companies or devices. Studies change advice only after a person reviews them.</p></section>`;
  }
  function sourcesTab(s, d) {
    const devs = deviceNames(s, d), meds = medNames(s);
    return `<section class="card"><div class="card-h"><h2>Sources</h2><span class="muted small">${d.prefs.on ? `On · last check ${esc(when(lastAny(d)))}` : 'Off'}</span></div>
        <label class="en-sw2"><input type="checkbox" data-act="wt-pref" data-k="on" ${d.prefs.on ? 'checked' : ''}> <b>Keep learning while Myo is open</b></label>
        <div class="tbl-wrap"><table class="tbl compact wt-src"><thead><tr><th scope="col">Source</th><th scope="col">How often</th><th scope="col">Last checked</th><th scope="col">Next</th><th scope="col">Result</th><th scope="col"><span class="sr">On</span></th></tr></thead><tbody>
          ${SOURCES.map(([id, label, every, , reads, sent]) => { const f = d.fail[id], st = d.stat[id];
            return `<tr><td><b>${esc(label)}</b><span class="small muted block">${esc(reads)}</span><span class="fine block">Sent: ${esc(sent)}</span></td><td class="small">${every >= 168 ? 'Weekly' : every >= 48 ? `Every ${every / 24} days` : 'Daily'}</td>
              <td class="small">${esc(when(d.last[id]))}</td><td class="small">${esc(nextWhen(d, id))}</td>
              <td class="small">${f ? `${pill('warn', 'Retrying')} <span class="block">${esc(f.msg)}</span>` : st ? esc(st.note) : '—'}</td>
              <td><label class="en-sw2 small"><input type="checkbox" data-act="wt-pref" data-k="${id}" ${d.prefs[id] ? 'checked' : ''} aria-label="${esc(label)} on"> On</label>
                <button class="btn ghost sm" data-act="wt-now" data-id="${id}" ${W.busy || !d.prefs[id] ? 'disabled' : ''}>Check now</button></td></tr>`; }).join('')}
        </tbody></table></div>
        <div class="row"><button class="btn" data-act="wt-now" data-id="all" ${W.busy || !d.prefs.on ? 'disabled' : ''}>${icon('rotate', 16)} ${W.busy ? `Reading: ${esc(W.busy)}` : 'Check everything now'}</button></div>
        <p class="fine">Each source remembers how far it got, so it only asks for what's new. A source that fails waits 15 minutes and tries again, waiting longer each time (up to a day). Browsers and phones pause web apps in the background, so Myo catches up when you next open it. On Data Saver it waits until you check by hand.</p></section>
      <section class="card"><div class="card-h"><h2>What recalls are matched against</h2></div>
        <p class="small">Your medicines list: ${meds.length ? meds.map(esc).join(', ') : '<span class="muted">empty</span>'} <a class="link" href="#meds">Medicines</a></p>
        <form data-submit="wt-mine" class="wt-mine"><label for="wt-mine-in" class="small"><b>Your devices</b> (connected wearables are added for you${devs.length ? `: ${devs.slice(0, 4).map(esc).join(', ')}` : ''})</label>
          <textarea id="wt-mine-in" name="mine" rows="2" maxlength="400" placeholder="For example: blood pressure cuff brand and model, glucose sensor, CPAP machine, hearing aids">${esc(d.mine)}</textarea>
          <button class="btn ghost sm">Save devices</button></form>
        <p class="fine">Myo downloads the recent recall list and compares it on this device. Your medicines and devices are never sent.</p></section>`;
  }
  function changesTab(s, d) {
    const E = OS.engine, ed = E ? E.data() : { kb: [] }, days = [];
    for (let i = 29; i >= 0; i--) { const k = dayKey(addDays(new Date(), -i)), L = d.log.filter((x) => x.at.slice(0, 10) === k); days.push({ k, kept: L.reduce((t, x) => t + (x.kept || 0), 0), found: L.reduce((t, x) => t + (x.added || 0), 0) }); }
    const max = Math.max(1, ...days.map((x) => x.found)), Wd = 600, Hh = 150, L = 34, B = 22, bw = (Wd - L - 8) / days.length;
    const y = (v) => Hh - B - (v / max) * (Hh - B - 10);
    const bars = days.map((x, i) => { const cx = L + i * bw; return `<g><title>${esc(fmtDate(x.k))}: ${x.found} new item${x.found === 1 ? '' : 's'} found, ${x.kept} stud${x.kept === 1 ? 'y' : 'ies'} kept</title><rect class="wt-hit" x="${cx}" y="0" width="${bw}" height="${Hh - B}"></rect>${x.found ? `<rect class="wt-bar" x="${cx + 1}" y="${y(x.found)}" width="${Math.max(1, bw - 2)}" height="${Hh - B - y(x.found)}" rx="2"></rect>` : ''}${x.kept ? `<rect class="wt-bar2" x="${cx + 1}" y="${y(x.kept)}" width="${Math.max(1, bw - 2)}" height="${Hh - B - y(x.kept)}" rx="2"></rect>` : ''}</g>`; }).join('');
    const gone = (ed.removed || []).slice(-5).reverse();
    return `<section class="card"><div class="card-h"><h2>What Myo found, last 30 days</h2><span class="muted small">Hover a day for numbers</span></div>
        <svg class="wt-chart" viewBox="0 0 ${Wd} ${Hh}" role="img" aria-label="New items found per day over the last 30 days, ${days.reduce((t, x) => t + x.found, 0)} in all, ${days.reduce((t, x) => t + x.kept, 0)} studies kept">
          <line class="wt-axis" x1="${L}" x2="${Wd - 8}" y1="${Hh - B}" y2="${Hh - B}"></line><text class="wt-lab" x="${L - 6}" y="${y(max) + 4}" text-anchor="end">${max}</text><text class="wt-lab" x="${L - 6}" y="${Hh - B}" text-anchor="end">0</text>
          <text class="wt-lab" x="${L}" y="${Hh - 6}">${esc(fmtDate(days[0].k))}</text><text class="wt-lab" x="${Wd - 8}" y="${Hh - 6}" text-anchor="end">Today</text>${bars}</svg>
        <p class="small wt-key"><span class="wt-sw"></span> New items found <span class="wt-sw wt-sw2"></span> Studies kept in your library</p></section>
      <section class="card"><div class="card-h"><h2>The library now</h2><a class="link small" href="#engine">Self-learning engine</a></div>
        <p class="small">${ed.kb.length} studies, ${ed.kb.filter((x) => x.g === 'A').length} of them strong (meta-analyses, reviews or guidelines). ${ed.live ? `Last new study added ${esc(when(ed.live))}.` : 'No studies added by Live learning yet.'}</p>
        ${gone.length ? `<p class="small"><b>Removed as retracted:</b></p><ul class="small">${gone.map((x) => `<li>${esc(x.t)} <span class="muted">(${esc(fmtDate(x.at))})</span></li>`).join('')}</ul>` : '<p class="small muted">No retracted studies found in your library.</p>'}</section>
      <section class="card"><div class="card-h"><h2>How Myo uses what it reads</h2></div>
        <ul class="lm-list"><li><b>New studies</b><span class="small muted">Graded and added to the library, which answers Ask the research and gives Myo AI its sources. Strong new evidence flags the rules it touches on <a class="link" href="#evidence">Evidence review</a> for a person to check.</span></li>
          <li><b>Retractions</b><span class="small muted">Retracted studies leave the library at once. A retracted study cited on a Myo page is flagged so the page is corrected in the next version.</span></li>
          <li><b>Trials and clearances</b><span class="small muted">Shown so you know what's being tested and what's newly on sale. Not endorsements, and not used for advice.</span></li>
          <li><b>Recalls</b><span class="small muted">Matched on this device against your medicines and devices, and shown on Today and Medicines.</span></li>
          <li><b>Never automatic</b><span class="small muted">Myo doesn't change advice, rules or medicines on its own, buy anything or contact any company. People review; you decide.</span></li></ul></section>
      <section class="card"><div class="card-h"><h2>Recent checks</h2></div>
        ${d.log.length ? `<ul class="wt-log small">${d.log.slice(0, 20).map((x) => `<li><span class="muted">${esc(when(x.at))}</span> <b>${esc((SRC(x.src) || [, x.src])[1])}</b> · ${x.added} new${x.kept ? ` · ${x.kept} kept` : ''}${x.removed ? ` · ${x.removed} removed` : ''}</li>`).join('')}</ul>` : '<p class="small muted">No checks yet.</p>'}</section>`;
  }

  OS.register('watch', {
    title: 'Live learning', icon: 'stream',
    render(s) {
      const d = data(), TABS = [['feed', 'What\'s new'], ['sources', 'Sources'], ['changes', 'What changed']];
      const body = { feed: feedTab, sources: sourcesTab, changes: changesTab }[W.tab](s, d);
      const state = !d.prefs.on ? pill('muted', 'Off') : W.busy ? pill('warn', `Reading: ${esc(W.busy)}`) : pill('good', `On · last check ${esc(when(lastAny(d)))}`);
      return `${OS.ui.head('Self-learning engine · live', 'Live learning', 'Myo keeps reading the world for you: new research, retractions, new trials, recalls and device clearances, checked every day while Myo is open and matched to you on this device.')}${OS.control ? OS.control.note('live') : ''}
        <div class="wt"><div class="row en-top"><div class="seg kt-tabs" role="tablist" aria-label="Live learning">${TABS.map(([k, l]) => `<button role="tab" aria-selected="${W.tab === k}" data-act="wt-tab" data-t="${k}">${l}</button>`).join('')}</div>
          <span class="wt-state">${state}</span></div>${body}</div>`;
    },
    // a visit starts when the page opens (every re-render mounts again): items found since the last visit are marked New;
    // on the first visit ever, only what arrives from then on
    mount() { const d = data(); if (W.prev == null) { W.prev = d.seen ? Date.parse(d.seen) : Date.now(); d.seen = iso(); write(d); } }
  });
  OS.act('wt-tab', (el) => { W.tab = ['feed', 'sources', 'changes'].includes(el.dataset.t) ? el.dataset.t : 'feed'; OS.render(); });
  OS.act('wt-kind', (el) => { W.kind = GROUPS.some(([k]) => k === el.dataset.k) ? el.dataset.k : 'all'; W.all = false; OS.render(); });
  OS.act('wt-all', () => { W.all = true; OS.render(); });
  OS.act('wt-pref', (el) => { const d = data(), k = el.dataset.k; if (!(k in PREFS)) return; d.prefs[k] = !!el.checked; write(d); OS.render(); if (d.prefs.on && el.checked) setTimeout(() => tick(), 500); });
  OS.act('wt-now', (el) => { const id = el.dataset.id; if (id === 'all') tick(true); else if (RUN[id]) tick(id); });
  OS.act('wt-done', (el) => { const d = data(), id = el.dataset.id; if (!d.feed.some((x) => x.id === id)) return; d.done = [...new Set(d.done.concat(id))].slice(-400); write(d); OS.toast('Marked as checked'); OS.render(); });
  OS.act('wt-care', (el) => {
    const x = data().feed.find((z) => z.id === el.dataset.id); if (!x) return;
    const q = `A ${x.kind.toLowerCase()} recall${x.num ? ` (${x.num})` : ''} may involve my ${x.match}. Is my pack affected, and what should I do?`;
    OS.update((s) => { s.care = s.care || {}; s.care.questions = Array.isArray(s.care.questions) ? s.care.questions : []; if (!s.care.questions.includes(q)) s.care.questions.push(q); }, { keepSample: true });
    OS.toast('Added to your Care questions');
  });
  OS.act('wt-mine', (f) => { const d = data(); d.mine = String(f.elements.mine.value || '').replace(/[<>]/g, ' ').slice(0, 400); d.stat.recallsKey = ''; write(d); OS.toast('Devices saved. Myo re-checks recent recalls next.'); OS.render(); if (d.prefs.on && d.prefs.recalls) setTimeout(() => tick('recalls'), 300); });

  OS.watch = { KEY, read, write, data, tick, SOURCES, matches, state: W,
    line() { const d = data(); if (!d.prefs.on) return 'Off: turn it on to keep learning every day'; const on = SOURCES.filter(([id]) => isOn(d, id)).length; return `${on} sources · last check ${when(lastAny(d))}`; },
    // strong new studies since each rule's last review, for the Evidence review queue
    ruleFlags(reviews) {
      const R = (OS.evidence && OS.evidence.RULES) || {}, out = {};
      data().feed.filter((x) => (x.k === 'research' || x.k === 'guideline') && x.rules && x.rules.length).forEach((x) => x.rules.forEach((r) => {
        const since = (reviews && reviews[r] && reviews[r].at) || (R[r] && R[r][2]) || ''; if (x.at.slice(0, 10) > since) out[r] = (out[r] || 0) + 1; }));
      return out;
    },
    banner(s, where) {
      try { const R = openRecalls(data()); if (!R.length) return '';
        return `<div class="banner warn wt-banner" role="alert"><div><b>${R.length === 1 ? 'A recall may involve something on your list' : `${R.length} recalls may involve things on your list`}:</b> ${esc(R.slice(0, 2).map((x) => x.match).join(', '))}. Check the lot on your pack.</div>${where === 'watch' ? '' : '<a class="btn ghost sm" href="#watch">See the recall</a>'}</div>`;
      } catch { return ''; }
    },
    status() {
      try { const d = data(), R = openRecalls(d).length; if (R) return [`${R} recall${R === 1 ? '' : 's'} may involve your list`, 'bad'];
        if (!d.prefs.on) return ['Off', 'muted']; const l = lastAny(d); return l ? [`Checked ${when(l)}`, 'good'] : ['Starts when Myo opens', 'muted'];
      } catch { return ['Reads the world for you', 'muted']; }
    },
    summary() {
      try { const d = data(), wk = since(d, 7), n = (k) => wk.filter((x) => k.includes(x.k)).length;
        return { on: d.prefs.on, sourcesOn: SOURCES.filter(([id]) => isOn(d, id)).map(([id]) => id), lastChecked: lastAny(d).slice(0, 16) || null,
          last7Days: { newStudiesRead: n(['research', 'guideline']), keptInLibrary: wk.filter((x) => x.kept).length, guidelines: n(['guideline']), retractionsFound: n(['retracted', 'cited']), newTrials: n(['trial']), companyTrials: wk.filter((x) => x.ind).length, deviceClearances: n(['clear']), preprints: n(['preprint']) },
          recallsChecked: (d.stat.recalls && d.stat.recalls.n) || 0, openRecallMatches: openRecalls(d).length, citedStudiesRetracted: openCited(d).length };
      } catch { return null; }
    }
  };
})();
