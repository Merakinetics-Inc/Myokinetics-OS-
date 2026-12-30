/* ═══ MYO — LIFE MANAGER: a personal secretary for tasks, life admin, money and habits ═══
   Today   · a briefing from across Myo (tasks due, overdue, bills and renewals this week, appointments and routines,
             medicine refills, habits, goals, how your body is today), a life-load meter that turns open loops into one
             number with what to do about each, today's top three, capture in plain words ("pay rent on the 1st of
             every month $1,200"), habits with if-then cues, and an evening list for tomorrow.
   Tasks   · inbox, overdue, today, next 7 days, later, no date and waiting on others; an urgent/important matrix;
             batches by context (calls, errands, computer, home); repeats; "Lighten today" moves flexible tasks to the
             quietest days when today holds more than the room you have (less after short sleep or a low HRV).
   Life admin · the register of things that come round again: bills, subscriptions, renewals and documents, home and
             car upkeep, health admin, people's dates and pets; a starter set; a reminder lead time; one calendar file
             with repeats and alarms.
   Money   · your own numbers, organised: fixed costs a month, their share of take-home pay, subscriptions a year with
             a "still worth it?" check, a buffer in months, bills due in 30 days; a bank or card CSV read on this device
             for spending by category and charges that look recurring. No advice, no bank logins, long numbers masked.
   Review  · a weekly review: empty your head, inbox, wins, overdue, the next two weeks, waiting on, admin and money,
             habits, goals and the week's focus.
   Privacy: everything here stays on this device (localStorage "myo-secretary"): never synced, never sent to Myo AI.
   It is in "Download my data" and removed by "Delete my data". Habits stay where they live (the Life page); only
   their if-then cues are kept here. Myo gives no financial, legal or tax advice. */
(function () {
  'use strict';
  const { esc, icon, pill, dayKey, addDays, clamp, uid } = OS;
  const KEY = 'myo-secretary';
  const read = () => { try { const d = JSON.parse(localStorage.getItem(KEY) || '{}'); return d && typeof d === 'object' ? d : {}; } catch { return {}; } };
  const write = (d) => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { OS.toast('This device is out of room, so Myo couldn’t save that.'); } };
  const save = (fn) => { const d = read(); const r = fn(d); write(d); return r; };
  const num = (v) => { if (v == null || v === '') return null; const x = +String(v).replace(/[$,\s]/g, ''); return Number.isFinite(x) ? x : null; };
  const r2 = (v) => Math.round(v * 100) / 100;
  const pad = (n) => String(n).padStart(2, '0');
  const TABS = [['today', 'Today'], ['tasks', 'Tasks'], ['admin', 'Life admin'], ['money', 'Money'], ['review', 'Weekly review'], ['how', 'How it works']];
  const X = { tab: 'today', view: 'list', ctx: 'all', edit: null, redit: null, tip: '' };

  /* ── dates ── */
  const DAYMS = 864e5;
  const Dt = (k) => new Date(`${k}T12:00:00`);
  const diff = (a, b) => Math.round((Dt(a) - Dt(b)) / DAYMS);
  const plus = (k, n) => dayKey(addDays(Dt(k), n));
  // how long you have been waiting, from the local day the task was added
  const waited = (x, k) => { const n = x.at ? diff(k, dayKey(new Date(x.at))) : 0; return n <= 0 ? "since today" : n === 1 ? "for 1 day" : `for ${n} days`; };
  const fmt = (k) => { const d = Dt(k); return d.toLocaleDateString(undefined, d.getFullYear() !== new Date().getFullYear() ? { month: 'short', day: 'numeric', year: 'numeric' } : { month: 'short', day: 'numeric' }); };
  const dueLbl = (k) => { const n = diff(k, dayKey()); return n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : n === -1 ? 'Yesterday' : n < 0 ? `${-n} days late` : n < 7 ? Dt(k).toLocaleDateString(undefined, { weekday: 'long' }) : fmt(k); };
  // for sentences: "today", "tomorrow", "on Friday", "on Jan 5", "2 days late"
  const when = (k) => { const n = diff(k, dayKey()); return n === 0 ? 'today' : n === 1 ? 'tomorrow' : n === -1 ? 'yesterday' : n < 0 ? `${-n} days late` : `on ${dueLbl(k)}`; };
  const money = (v, cents) => { if (v == null || !Number.isFinite(+v)) return '–'; const a = Math.abs(+v); return `${v < 0 ? '−' : ''}$${a.toLocaleString(undefined, { minimumFractionDigits: cents && a % 1 ? 2 : 0, maximumFractionDigits: cents ? 2 : 0 })}`; };
  const mins = (m) => (m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}` : `${m} min`);
  const weekOf = (k) => { const d = Dt(k); return plus(k, -((d.getDay() + 6) % 7)); };

  /* ── repeats: { n, u: d|w|m|y, dom } ── */
  const REPS = [['', 'Does not repeat'], ['1d', 'Every day'], ['1k', 'Every weekday'], ['1w', 'Every week'], ['2w', 'Every 2 weeks'], ['1m', 'Every month'], ['3m', 'Every 3 months'], ['6m', 'Every 6 months'], ['1y', 'Every year'], ['2y', 'Every 2 years'], ['5y', 'Every 5 years'], ['10y', 'Every 10 years']];
  const repOf = (c) => { const m = /^(\d+)([dkwmy])$/.exec(c || ''); return m ? { n: +m[1], u: m[2] } : null; };
  const repCode = (r) => (r ? `${r.n}${r.u}` : '');
  const repTxt = (r) => { if (!r) return ''; const U = { d: ['day', 'days'], k: ['weekday', 'weekdays'], w: ['week', 'weeks'], m: ['month', 'months'], y: ['year', 'years'] }[r.u]; return r.n === 1 ? `Every ${U[0]}` : `Every ${r.n} ${U[1]}`; };
  const perMonth = (r) => (!r ? 0 : r.u === 'd' ? 30.44 / r.n : r.u === 'k' ? 21.74 / r.n : r.u === 'w' ? 4.348 / r.n : r.u === 'm' ? 1 / r.n : 1 / (12 * r.n));
  const RRULE = (r) => (!r ? '' : r.u === 'k' ? 'FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR' : `FREQ=${{ d: 'DAILY', w: 'WEEKLY', m: 'MONTHLY', y: 'YEARLY' }[r.u]};INTERVAL=${r.n}`);
  const isWd = (k) => ![0, 6].includes(Dt(k).getDay());
  function step(k, r) {
    if (!r) return k;
    if (r.u === 'd') return plus(k, r.n);
    if (r.u === 'k') { let c = k, left = r.n; while (left > 0) { c = plus(c, 1); if (isWd(c)) left--; } return c; }
    if (r.u === 'w') return plus(k, 7 * r.n);
    const d = Dt(k), dom = r.dom || d.getDate(), t = new Date(d.getFullYear(), d.getMonth() + (r.u === 'y' ? 12 : 1) * r.n, 1, 12);
    t.setDate(Math.min(dom, new Date(t.getFullYear(), t.getMonth() + 1, 0).getDate()));
    return dayKey(t);
  }
  const anchor = (r, k) => (r && (r.u === 'm' || r.u === 'y') && k ? { ...r, dom: r.dom || Dt(k).getDate() } : r);

  /* ── privacy: long digit runs look like card or account numbers; keep the last four ── */
  const mask = (t) => String(t || '').replace(/\d[\d -]{10,}\d/g, (m) => { const d = m.replace(/\D/g, ''); return d.length >= 12 ? `••••${d.slice(-4)}` : m; });

  /* ── parts of life and contexts ── */
  const LIFE = () => (OS.whole && OS.whole.LIFE) || [];
  const areaName = (k) => (LIFE().find((x) => x[0] === k) || [null, 'General'])[1];
  const CTX = [['calls', 'Calls', /\b(call|phone|ring|text|voicemail|whatsapp)\b/i], ['errands', 'Errands', /\b(buy|pick ?up|drop ?off|return|collect|groceries|grocery|pharmacy|post office|shop for)\b/i], ['computer', 'Computer', /\b(e-?mail|online|pay|book|order|form|apply|renew|file|submit|update|sign up|cancel|reply|invoice|upload|print|transfer)\b/i], ['home', 'Home', /\b(clean|fix|laundry|tidy|repair|wash|vacuum|cook|declutter|garden|mow|dishes|bins?)\b/i]];
  const ctxName = (k) => (CTX.find((c) => c[0] === k) || [null, 'Anywhere'])[1];
  const AREA_RX = [
    ['money', /\b(pay|bill|rent|mortgage|tax(es)?|bank|budget|insurance|invoice|loan|credit|debt|savings?|refund|subscription)\b|\$/i],
    ['prevent', /\b(doctor|dentist|gp|clinic|appointment|prescription|refill|check-?up|screening|vaccine|physio|optician|eye exam)\b/i],
    ['family', /\b(kids?|son|daughter|school|daycare|childcare|parents?|mum|mom|dad|grandma|grandpa|family)\b/i],
    ['people', /\b(friend|birthday|gift|anniversary|wedding|party|catch up)\b/i],
    ['home', /\b(clean|fix|laundry|tidy|repair|vacuum|declutter|garden|mow|dishes|landlord|plumber|boiler|hvac|filter)\b/i],
    ['work', /\b(work|meeting|report|boss|client|deadline|project|presentation|slides|interview|resume|course|study|exam)\b/i],
    ['move', /\b(gym|run|walk|workout|train|swim|yoga|bike)\b/i],
    ['food', /\b(groceries|meal|cook|recipe)\b/i],
    ['ahead', /\b(will|estate|pension|retirement|power of attorney)\b/i],
    ['play', /\b(holiday|vacation|trip|concert|museum|hike)\b/i]
  ];

  /* ── capture in plain words ── */
  const WD = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  const MON = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
  const WORDN = { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 };
  const U = { day: 'd', days: 'd', week: 'w', weeks: 'w', month: 'm', months: 'm', year: 'y', years: 'y' };
  const nextWd = (k, w, incl) => { const g = (w - Dt(k).getDay() + 7) % 7; return plus(k, g === 0 && !incl ? 7 : g); };
  const nextDom = (k, dom) => { const d = Dt(k); for (let i = 0; i < 3; i++) { const t = new Date(d.getFullYear(), d.getMonth() + i, 1, 12); t.setDate(Math.min(dom, new Date(t.getFullYear(), t.getMonth() + 1, 0).getDate())); const c = dayKey(t); if (c >= k) return c; } return k; };
  const ymd = (y, m, dd) => { const t = new Date(y, m, dd, 12); return t.getMonth() === m && t.getDate() === dd ? dayKey(t) : null; };
  const nextMD = (k, m, dd) => { const y = Dt(k).getFullYear(), a = ymd(y, m, dd); return a && a >= k ? a : ymd(y + 1, m, dd); };
  const PRE = '(?:(on|by|before|due(?: on| by)?|from)\\s+)?';
  const MONRX = '(january|february|march|april|may|june|july|august|september|october|november|december|sept|jan|feb|mar|apr|jun|jul|aug|sep|oct|nov|dec)\\b\\.?';
  function parse(raw, base) {
    const k = base || dayKey(), plain = String(raw || '').replace(/\s+/g, ' ').trim(), src = mask(plain);
    let t = ` ${src} `, m, wdRep = null, domRep = null;
    const o = { t: '', due: '', time: '', rep: null, amt: null, imp: false, hard: false, est: null, wait: '', ctx: '', area: '', masked: src !== plain };
    const take = (re) => { const x = re.exec(t); if (x) t = `${t.slice(0, x.index)} ${t.slice(x.index + x[0].length)}`; return x; };
    const hardIf = (p) => { if (p && /by|before|due/i.test(p)) o.hard = true; };
    if (/!/.test(t)) { o.imp = true; t = t.replace(/!+/g, ' '); }
    if (take(/\b(urgent|asap|important|high priority)\b/i)) o.imp = true;
    if (take(/\b(hard deadline|fixed date|deadline)\b/i)) o.hard = true;
    if ((m = take(/\$\s?(\d[\d,]*(?:\.\d{1,2})?)(?!\d)/))) o.amt = num(m[1]);
    else if ((m = take(/\b(\d[\d,]*(?:\.\d{1,2})?)\s?(?:dollars|usd)\b/i))) o.amt = num(m[1]);
    // time of day
    if ((m = take(/(?:\bat |@ ?)?\b(\d{1,2})(?::(\d{2}))?\s?(am|pm|a\.m\.|p\.m\.)(?=[\s,.;]|$)/i)) && +m[1] >= 1 && +m[1] <= 12) { let h = +m[1] % 12; if (/p/i.test(m[3])) h += 12; o.time = `${pad(h)}:${m[2] || '00'}`; }
    else if ((m = take(/(?:\bat |@ ?)?\b([01]?\d|2[0-3]):([0-5]\d)\b/i))) o.time = `${pad(+m[1])}:${m[2]}`;
    else if (take(/\b(?:at )?noon\b/i)) o.time = '12:00';
    else if ((m = take(/\bat (\d{1,2})\b(?!\s*(?:days?|weeks?|%|[/.:]))/i)) && +m[1] >= 1 && +m[1] <= 12) o.time = `${pad(+m[1] <= 7 ? +m[1] + 12 : +m[1])}:00`;
    // how long it takes
    if ((m = take(/\b(?:for |takes |~)?(\d+(?:\.\d+)?)\s?(?:h|hr|hrs|hours?)\b/i))) o.est = clamp(Math.round(+m[1] * 60), 5, 960);
    else if ((m = take(/\b(?:for |takes |~)?(\d+)\s?(?:m|min|mins|minutes?)\b/i))) o.est = clamp(+m[1], 1, 960);
    // repeats
    if ((m = take(/\bevery (\d+|other) (days?|weeks?|months?|years?)\b/i))) o.rep = { n: m[1].toLowerCase() === 'other' ? 2 : clamp(+m[1], 1, 99), u: U[m[2].toLowerCase()] };
    else if ((m = take(/\b(?:on )?the (\d{1,2})(?:st|nd|rd|th)?(?: day)? of (?:every|each|the) month\b/i))) { o.rep = { n: 1, u: 'm' }; domRep = clamp(+m[1], 1, 31); }
    else if ((m = take(/\b(?:every (sunday|monday|tuesday|wednesday|thursday|friday|saturday)s?|(?:on )?(sunday|monday|tuesday|wednesday|thursday|friday|saturday)s)\b/i))) { o.rep = { n: 1, u: 'w' }; wdRep = WD.indexOf((m[1] || m[2]).toLowerCase()); }
    if (!o.rep && (m = take(/\bevery (day|week|month|year|quarter|weekday)\b/i))) { const w = m[1].toLowerCase(); o.rep = w === 'quarter' ? { n: 3, u: 'm' } : w === 'weekday' ? { n: 1, u: 'k' } : { n: 1, u: U[w] }; }
    else if (!o.rep && (m = take(/\b(daily|weekly|fortnightly|biweekly|monthly|quarterly|yearly|annually)\b/i))) o.rep = { daily: { n: 1, u: 'd' }, weekly: { n: 1, u: 'w' }, fortnightly: { n: 2, u: 'w' }, biweekly: { n: 2, u: 'w' }, monthly: { n: 1, u: 'm' }, quarterly: { n: 3, u: 'm' }, yearly: { n: 1, u: 'y' }, annually: { n: 1, u: 'y' } }[m[1].toLowerCase()];
    // dates
    const R = (s) => new RegExp(s, 'i');
    if ((m = take(R(`\\b${PRE}(\\d{4})-(\\d{2})-(\\d{2})\\b`)))) { o.due = ymd(+m[2], +m[3] - 1, +m[4]) || ''; hardIf(m[1]); }
    else if ((m = take(R(`\\b${PRE}(\\d{1,2})/(\\d{1,2})(?:/(\\d{2,4}))?\\b`)))) { let y = m[4] ? +m[4] : null; if (y && y < 100) y += 2000; o.due = (y ? ymd(y, +m[2] - 1, +m[3]) : nextMD(k, +m[2] - 1, +m[3])) || ''; hardIf(m[1]); }
    else if ((m = take(R(`\\b${PRE}${MONRX} (\\d{1,2})(?:st|nd|rd|th)?(?:,? (\\d{4}))?\\b`)))) { const mo = MON.indexOf(m[2].slice(0, 3).toLowerCase()); o.due = (m[4] ? ymd(+m[4], mo, +m[3]) : nextMD(k, mo, +m[3])) || ''; hardIf(m[1]); }
    else if ((m = take(R(`\\b${PRE}(?:the )?(\\d{1,2})(?:st|nd|rd|th)? (?:of )?${MONRX}(?:,? (\\d{4}))?\\b`)))) { const mo = MON.indexOf(m[3].slice(0, 3).toLowerCase()); o.due = (m[4] ? ymd(+m[4], mo, +m[2]) : nextMD(k, mo, +m[2])) || ''; hardIf(m[1]); }
    else if ((m = take(R(`\\b${PRE}(today|tonight|this evening)\\b`)))) { o.due = k; if (/night|evening/i.test(m[2]) && !o.time) o.time = '19:00'; hardIf(m[1]); }
    else if ((m = take(R(`\\b${PRE}(?:the )?day after tomorrow\\b`)))) { o.due = plus(k, 2); hardIf(m[1]); }
    else if ((m = take(R(`\\b${PRE}(tomorrow|tmrw|tmr)\\b`)))) { o.due = plus(k, 1); hardIf(m[1]); }
    else if ((m = take(/\bin (\d+|a|an|one|two|three|four|five|six|seven|eight|nine|ten) (days?|weeks?|months?)\b/i))) { const n = WORDN[m[1].toLowerCase()] || +m[1], u = U[m[2].toLowerCase()]; o.due = u === 'd' ? plus(k, n) : u === 'w' ? plus(k, 7 * n) : step(k, { n, u: 'm' }); }
    else if ((m = take(R(`\\b${PRE}(?:the )?end of (?:the )?month\\b`)))) { const d = Dt(k); o.due = dayKey(new Date(d.getFullYear(), d.getMonth() + 1, 0, 12)); hardIf(m[1]); }
    else if ((m = take(R(`\\b${PRE}(?:the )?end of (?:the )?week\\b`)))) { o.due = nextWd(k, 5, true); hardIf(m[1]); }
    else if (take(/\bnext week\b/i)) o.due = nextWd(k, 1, false);
    else if (take(/\bnext month\b/i)) { const d = Dt(k); o.due = dayKey(new Date(d.getFullYear(), d.getMonth() + 1, 1, 12)); }
    else if (take(/\b(?:this |at the |on the |over the )?weekend\b/i)) o.due = nextWd(k, 6, true);
    else if ((m = take(R(`\\b${PRE}(?:(?:this|next) )?(sunday|monday|tuesday|wednesday|thursday|friday|saturday)\\b`)))) { o.due = nextWd(k, WD.indexOf(m[2].toLowerCase()), false); hardIf(m[1]); }
    else if ((m = take(/\b(on|by|before|next|this) (mon|tue|tues|wed|thu|thur|thurs|fri|sat|sun)\b\.?/i))) { o.due = nextWd(k, ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'].indexOf(m[2].slice(0, 3).toLowerCase()), false); hardIf(m[1]); }
    else if ((m = take(R(`\\b${PRE}the (\\d{1,2})(?:st|nd|rd|th)\\b`)))) { o.due = nextDom(k, clamp(+m[2], 1, 31)); hardIf(m[1]); }
    // the rest of the sentence
    const C = CTX.find((c) => c[2].test(src)), A = AREA_RX.find((a) => a[1].test(src));
    o.ctx = C ? C[0] : ''; o.area = A ? A[0] : o.amt != null ? 'money' : '';
    if ((m = /\bwaiting (?:on|for) @?([^\s,.;]+)/i.exec(src))) o.wait = m[1];
    let ti = t.replace(/\s+/g, ' ').trim().replace(/[\s,;:–-]+$/, '').replace(/^(on|by|at|due|the|and)\s+/i, '');
    while (/\s(on|by|at|every|due|before|from|in|for|the|and|of|is|are)$/i.test(ti)) ti = ti.replace(/\s+\S+$/, '');
    ti = ti.replace(/[\s,;:–-]+$/, '').trim() || src;
    o.t = ti.charAt(0).toUpperCase() + ti.slice(1);
    if (domRep) { o.due = o.due || nextDom(k, domRep); o.rep.dom = domRep; }
    else if (wdRep != null) o.due = o.due || nextWd(k, wdRep, true);
    else if (o.rep && !o.due) o.due = o.rep.u === 'k' && !isWd(k) ? step(k, o.rep) : k;
    if (o.time && !o.due) { const now = new Date(), [hh, mm] = o.time.split(':').map(Number); o.due = hh * 60 + mm > now.getHours() * 60 + now.getMinutes() ? k : plus(k, 1); }
    o.rep = anchor(o.rep, o.due);
    return o;
  }
  const describe = (o) => [o.due ? `${dueLbl(o.due)}${o.time ? ` at ${o.time}` : ''}` : 'no date, so it goes to the inbox', o.rep ? repTxt(o.rep).toLowerCase() : '', o.amt != null ? money(o.amt, true) : '', o.est ? mins(o.est) : '', o.imp ? 'important' : '', o.hard ? 'fixed date' : '', o.ctx ? ctxName(o.ctx) : '', o.area ? areaName(o.area) : '', o.wait ? `waiting on ${o.wait}` : ''].filter(Boolean).join(' · ');
  const mkTask = (o, extra = {}) => ({ id: uid(), t: String(o.t || '').slice(0, 120), due: o.due || '', time: o.time || '', rep: o.rep || null, amt: o.amt ?? null, est: o.est ?? null, imp: !!o.imp, hard: !!o.hard, wait: o.wait || '', ctx: o.ctx || '', area: o.area || '', note: '', inbox: !o.due && !o.ctx && !o.wait, star: false, moved: 0, at: new Date().toISOString(), done: null, ...extra });

  /* ── tasks ── */
  const tasks = (d) => d.tasks || [];
  const open = (d) => tasks(d).filter((x) => !x.done);
  const est = (x) => x.est || 15;
  function score(x, k) {
    let v = 0; const dd = x.due ? diff(x.due, k) : null;
    if (dd != null) v += dd < 0 ? 50 + Math.min(20, -dd * 2) : dd === 0 ? 40 : dd <= 2 ? 22 : dd <= 7 ? 10 : 2;
    if (x.imp) v += 25; if (x.hard) v += 10; if (x.star) v += 100; if (x.wait) v -= 40; if (x.est && x.est <= 2) v += 6;
    return v;
  }
  const byDue = (a, b) => (a.due || '9999').localeCompare(b.due || '9999') || (a.time || '99').localeCompare(b.time || '99') || score(b, dayKey()) - score(a, dayKey());
  function complete(x) {
    const k = dayKey(); x.log = (x.log || []).concat([k]).slice(-60);
    if (x.rep && x.due) { let n = step(x.due, x.rep); while (n <= k) n = step(n, x.rep); x.due = n; x.moved = 0; return 'next'; }
    x.done = k; return 'done';
  }
  const urgent = (x, k) => !!x.due && x.due <= plus(k, 2);

  /* ── how much room today ── */
  function body(s) {
    const V = s.vitals || {}, M = ((s.life && s.life.mood) || {})[dayKey()] || {}, why = []; let f = 1;
    if (num(V.sleepH) != null && V.sleepH < 6) { f = Math.min(f, 0.75); why.push(`you slept ${V.sleepH} h`); }
    if (num(V.hrv) != null && num(V.hrvBase) && V.hrv < V.hrvBase * 0.85) { f = Math.min(f, 0.8); why.push('your HRV is below your baseline'); }
    if (num(M.stress) != null && M.stress >= 4) { f = Math.min(f, 0.85); why.push('stress is high today'); }
    return { f, why };
  }
  const ROOM = { wd: 90, we: 150 };
  function room(s, d, k = dayKey()) {
    const C = d.room || ROOM, base = [0, 6].includes(Dt(k).getDay()) ? C.we : C.wd;
    if (k !== dayKey()) return base;
    const H = new Date().getHours() + new Date().getMinutes() / 60, left = H < 8 ? 1 : clamp((22 - H) / 14, 0, 1);
    return Math.round((base * left * body(s).f) / 5) * 5;
  }
  function load(s, d) {
    const k = dayKey(), T = open(d), act = T.filter((x) => !x.wait && !x.inbox);
    const late = act.filter((x) => x.due && x.due < k), today = act.filter((x) => x.due === k), inbox = T.filter((x) => x.inbox), wait = T.filter((x) => x.wait);
    const Rs = (d.resp || []).filter((r) => !r.off && r.next), rlate = Rs.filter((r) => r.next < k), rsoon = Rs.filter((r) => r.next >= k && diff(r.next, k) <= 7);
    const need = Math.round([...late, ...today].reduce((t, x) => t + est(x), 0) * 1.25), cap = room(s, d);
    const rev = d.review && d.review.last ? diff(k, d.review.last) : null;
    const pts = late.length * 8 + rlate.length * 8 + today.length * 3 + rsoon.length * 3 + inbox.length * 2 + wait.length + Math.max(0, T.length - 25) * 0.5 + (rev == null ? (T.length > 8 ? 6 : 0) : rev > 10 ? 6 : 0) + Math.max(0, need - cap) / 10;
    const v = Math.round(clamp(pts, 0, 100)), band = v < 15 ? ['Light', 'good'] : v < 35 ? ['Manageable', 'good'] : v < 60 ? ['Heavy', 'warn'] : ['Overloaded', 'bad'];
    const two = act.filter((x) => x.est && x.est <= 2), batch = CTX.map(([c, n]) => [n, act.filter((x) => x.ctx === c && x.due && x.due <= plus(k, 7)).length]).filter(([, n]) => n >= 3);
    const flex = [...late, ...today].filter((x) => !x.hard && !x.imp && !x.star), stuck = act.filter((x) => (x.moved || 0) >= 3);
    return { v, band, late, today, inbox, wait, rlate, rsoon, need, cap, rev, two, batch, flex, stuck, n: T.length };
  }
  function lighten(s, d) {
    const k = dayKey(), L = load(s, d); let over = L.need - L.cap;
    const flex = L.flex.sort((a, b) => score(a, k) - score(b, k)), dayMin = {}, moved = [];
    for (let i = 1; i <= 7; i++) { const dk = plus(k, i); dayMin[dk] = open(d).filter((x) => x.due === dk).reduce((t, x) => t + est(x), 0); }
    for (const x of flex) {
      if (over <= 0) break;
      const tgt = Object.keys(dayMin).sort((a, b) => dayMin[a] / Math.max(30, room(s, d, a)) - dayMin[b] / Math.max(30, room(s, d, b)) || a.localeCompare(b))[0];
      x.due = tgt; x.moved = (x.moved || 0) + 1; dayMin[tgt] += est(x); over -= est(x) * 1.25; moved.push(x);
    }
    return moved;
  }
  function top3(d) {
    const k = dayKey();
    return open(d).filter((x) => !x.wait && !x.inbox && (x.star || x.imp || (x.due && x.due <= plus(k, 2)))).sort((a, b) => score(b, k) - score(a, k) || byDue(a, b)).slice(0, 3);
  }

  /* ── life admin ── */
  const KINDS = [['bill', 'Bills'], ['sub', 'Subscriptions'], ['renew', 'Renewals and documents'], ['upkeep', 'Home and car upkeep'], ['health', 'Health admin'], ['people', 'Birthdays and dates'], ['pets', 'Pets'], ['other', 'Other']];
  const kindName = (k) => (KINDS.find((x) => x[0] === k) || KINDS[7])[1];
  const LEADS = [[0, 'On the day'], [1, '1 day before'], [3, '3 days before'], [7, 'A week before'], [14, 'Two weeks before'], [30, 'A month before'], [60, 'Two months before']];
  const WHO = [['me', 'Me'], ['shared', 'Shared'], ['other', 'Someone else']];
  const STARTER = [
    ['Renting', [['Rent', 'bill', '1m'], ['Renters insurance', 'renew', '1y'], ['Lease renewal', 'renew', '1y'], ['Test the smoke alarms', 'upkeep', '1m']]],
    ['Owning a home', [['Mortgage', 'bill', '1m'], ['Home insurance', 'renew', '1y'], ['Property tax', 'bill', '6m'], ['Change the HVAC filter', 'upkeep', '3m'], ['Clean the gutters', 'upkeep', '6m'], ['Smoke alarm batteries', 'upkeep', '1y']]],
    ['Utilities and phone', [['Electricity', 'bill', '1m'], ['Water', 'bill', '1m'], ['Internet', 'bill', '1m'], ['Phone plan', 'bill', '1m']]],
    ['A car', [['Car insurance', 'renew', '6m'], ['Car registration', 'renew', '1y'], ['Oil change', 'upkeep', '6m'], ['Tire rotation', 'upkeep', '6m'], ['Driver’s license renewal', 'renew', '']]],
    ['Health admin', [['Dental check-up', 'health', '6m'], ['Eye exam', 'health', '1y'], ['Yearly physical', 'health', '1y'], ['Health insurance open enrollment', 'renew', '1y'], ['Use FSA money before it expires', 'health', '1y']]],
    ['Money and documents', [['File taxes', 'renew', '1y'], ['Check my credit reports', 'renew', '1y'], ['Review my subscriptions', 'renew', '6m'], ['Passport renewal', 'renew', '10y'], ['Review my will and beneficiaries', 'renew', '2y'], ['Back up my phone photos', 'upkeep', '1m']]],
    ['Family and pets', [['School forms and fees', 'other', '1y'], ['Vet check-up', 'pets', '1y'], ['Flea and tick treatment', 'pets', '1m'], ['Pet insurance', 'pets', '1y']]]
  ];
  const resp = (d) => (d.resp || []).filter((r) => !r.off);
  function occur(r, days) {
    if (!r.next) return [];
    const k = dayKey(), until = plus(k, days), out = []; let n = r.next, i = 0;
    while (n <= until && i < 12) { out.push(n); if (!r.rep) break; n = step(n, r.rep); i++; }
    return out;
  }
  function paid(r) {
    const k = dayKey(); r.log = (r.log || []).concat([k]).slice(-60);
    if (!r.rep || !r.next) { r.off = k; return 'off'; }
    let n = step(r.next, r.rep); while (n < k) n = step(n, r.rep); r.next = n; return 'next';
  }

  /* ── money ── */
  // repeating costs: life-admin items with an amount, plus repeating tasks with an amount ("pay rent every month $1,200")
  // unless a life-admin item with an amount already covers the same thing
  const words = (t) => new Set(String(t).toLowerCase().split(/[^a-z]+/).filter((w) => w.length > 2 && !["pay", "the", "for", "bill", "and", "my"].includes(w)));
  const fixedMonth = (d) => {
    const R = resp(d).filter((r) => r.amt != null && r.rep && !r.cancel), RW = R.map((r) => words(r.n));
    const T = open(d).filter((x) => x.amt != null && x.rep && !RW.some((w) => [...words(x.t)].some((v) => w.has(v))));
    return R.reduce((t, r) => t + r.amt * perMonth(r.rep), 0) + T.reduce((t, x) => t + x.amt * perMonth(x.rep), 0);
  };
  const subsYear = (d) => resp(d).filter((r) => r.kind === 'sub' && r.amt != null && r.rep).reduce((t, r) => t + r.amt * perMonth(r.rep) * 12, 0);
  const USED = [['often', 'Often'], ['some', 'Sometimes'], ['rarely', 'Rarely'], ['never', 'Not at all']];
  const CATS = [
    ['housing', 'Rent and housing', /\b(rent|mortgage|landlord|property|hoa|letting)\b/i],
    ['utilities', 'Utilities and phone', /\b(electric|energy|power|water|utility|utilities|internet|broadband|comcast|xfinity|verizon|at&t|t-mobile|tmobile|spectrum|phone)\b/i],
    ['subs', 'Subscriptions', /\b(netflix|spotify|hulu|disney|hbo|apple\.com|icloud|google storage|youtube|prime video|amazon prime|audible|patreon|adobe|microsoft|dropbox|chatgpt|openai|subscription|membership|gym|fitness)\b/i],
    ['groceries', 'Groceries', /\b(grocery|groceries|supermarket|whole foods|trader joe|kroger|safeway|aldi|lidl|costco|publix|wegmans|heb|food lion|tesco|sainsbury)\b/i],
    ['eating', 'Eating out and coffee', /\b(restaurant|cafe|café|coffee|starbucks|dunkin|mcdonald|burger|pizza|chipotle|subway|doordash|uber eats|ubereats|grubhub|deliveroo|bar|pub|grill|taco|sushi|bakery)\b/i],
    ['transport', 'Transport and fuel', /\b(uber|lyft|taxi|transit|metro|mta|rail|amtrak|bus|parking|toll|shell|chevron|exxon|mobil|bp|fuel|gas station|petrol|ev charg)\b/i],
    ['health', 'Health and pharmacy', /\b(pharmacy|cvs|walgreens|rite aid|doctor|dental|dentist|clinic|hospital|medical|health|optician|vision|therapy|lab)\b/i],
    ['insurance', 'Insurance', /\b(insurance|geico|progressive|state farm|allstate|aetna|cigna|blue cross|lemonade)\b/i],
    ['shopping', 'Shopping', /\b(amazon|amzn|ebay|etsy|walmart|target|store|shop|best buy|ikea|home depot|lowe'?s|apparel|clothing)\b/i],
    ['fun', 'Fun and entertainment', /\b(cinema|movie|theatre|theater|concert|ticketmaster|tickets?|steam|playstation|xbox|nintendo)\b/i],
    ['travel', 'Travel', /\b(airline|airlines|hotel|airbnb|booking\.com|expedia|delta|united air|american air|southwest|jetblue|marriott|hilton)\b/i],
    ['cash', 'Cash and transfers out', /\b(atm|cash|withdrawal|transfer|zelle|venmo|paypal|cash app|wire)\b/i],
    ['fees', 'Fees and interest', /\b(fee|interest|overdraft|late charge)\b/i]
  ];
  const catName = (c) => (c === 'income' ? 'Money in' : (CATS.find((x) => x[0] === c) || [null, 'Other'])[1]);
  const catOf = (desc, amt) => (amt > 0 ? 'income' : (CATS.find((c) => c[2].test(desc)) || ['other'])[0]);
  function csvRows(text) {
    const first = (text.split(/\r?\n/).find((l) => l.trim()) || ''), dl = [',', ';', '\t'].map((c) => [c, first.split(c).length]).sort((a, b) => b[1] - a[1])[0][0];
    const rows = []; let row = [], f = '', q = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) { if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
      else if (c === '"') q = true;
      else if (c === dl) { row.push(f); f = ''; }
      else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(f); rows.push(row); row = []; f = ''; }
      else f += c;
    }
    if (f || row.length) { row.push(f); rows.push(row); }
    return rows.filter((r) => r.some((c) => c.trim()));
  }
  const amtOf = (v) => { if (v == null) return null; let s = String(v).trim(); if (!s) return null; let neg = /^\(.*\)$/.test(s) || /-$/.test(s) || /\bDR\b/i.test(s); s = s.replace(/[()$£€,\s]|CR|DR/gi, '').replace(/-$/, ''); if (s.startsWith('-')) { neg = !neg; s = s.slice(1); } const x = +s; return Number.isFinite(x) && s !== '' ? (neg ? -x : x) : null; };
  function dateOf(v) {
    const s = String(v || '').trim(); let m;
    if ((m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(s))) return ymd(+m[1], +m[2] - 1, +m[3]);
    if ((m = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2,4})/.exec(s))) { let y = +m[3]; if (y < 100) y += 2000; const a = +m[1], b = +m[2]; return a > 12 ? ymd(y, b - 1, a) : ymd(y, a - 1, b); }
    const t = Date.parse(s); return Number.isFinite(t) ? dayKey(new Date(t)) : null;
  }
  function importCSV(text) {
    const rows = csvRows(text), hi = rows.slice(0, 20).findIndex((r) => r.some((c) => /date/i.test(c)) && r.some((c) => /amount|debit|credit|withdraw|deposit|paid out|paid in|money out|money in/i.test(c)));
    if (hi < 0) return { err: 'Myo couldn’t find a header row with a date and an amount. Export the file as CSV from your bank’s website and try again.' };
    const H = rows[hi].map((c) => c.trim().toLowerCase()), col = (re, not) => H.findIndex((h) => re.test(h) && !(not && not.test(h)));
    const cd = col(/date/, /value date|post(ed|ing) date/) >= 0 ? col(/date/, /value date|post(ed|ing) date/) : col(/date/);
    const cs = col(/description|merchant|payee|details|memo|narrative|name|reference|transaction/, /date|type|id$|amount|category|balance/);
    const ca = col(/amount/, /balance/), cdb = col(/debit|withdraw|paid out|money out/), ccr = col(/credit|deposit|paid in|money in/, /card|limit/);
    if (cd < 0 || (ca < 0 && cdb < 0 && ccr < 0)) return { err: 'Myo found the header but not a date and an amount column.' };
    let tx = rows.slice(hi + 1).map((r) => {
      const d = dateOf(r[cd]); if (!d) return null;
      const a = ca >= 0 ? amtOf(r[ca]) : (amtOf(r[ccr]) || 0) - Math.abs(amtOf(r[cdb]) || 0); if (a == null || a === 0) return null;
      const desc = mask(String(cs >= 0 ? r[cs] : r.filter((_, i) => i !== cd && i !== ca).join(' ')).replace(/\s+/g, ' ').trim()).replace(/\d{6,}/g, (x) => `••${x.slice(-4)}`).slice(0, 70);
      return { d, desc, amt: r2(a) };
    }).filter(Boolean);
    if (!tx.length) return { err: 'Myo read the file but found no transactions in it.' };
    // card statements list spending as positive amounts: if most are positive and there's a single amount column, flip
    const flip = ca >= 0 && tx.filter((x) => x.amt > 0).length / tx.length > 0.7;
    if (flip) tx = tx.map((x) => ({ ...x, amt: -x.amt }));
    const last = tx.reduce((a, x) => (x.d > a ? x.d : a), '0000'), from = plus(last, -400);
    tx = tx.filter((x) => x.d >= from).sort((a, b) => a.d.localeCompare(b.d)).slice(-3000).map((x) => ({ ...x, cat: catOf(x.desc, x.amt) }));
    return { tx, flip };
  }
  const merch = (s) => String(s).split(',')[0].toLowerCase().replace(/••\d+|\d+/g, ' ').replace(/[^a-z& ]/g, ' ').replace(/\b(pos|debit|card|purchase|recurring|payment|online|ach|www|com|inc|llc|ltd|co|us|usa|sq|tst|pp)\b/g, ' ').replace(/\s+/g, ' ').trim().split(' ').slice(0, 3).join(' ');
  const median = (a) => { const s = [...a].sort((x, y) => x - y), n = s.length; return n ? (n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2) : 0; };
  // everyday spending repeats too (groceries every week) but is not a bill to be reminded of
  const HABIT = new Set(['groceries', 'eating', 'transport', 'shopping', 'cash', 'fun', 'income']);
  function recurring(d) {
    const M = d.money || {}, tx = M.tx || [], G = {}, have = resp(d).map((r) => r.n.toLowerCase()), skip = new Set(M.dismiss || []);
    tx.filter((x) => x.amt < 0).forEach((x) => { const k = merch(x.desc); if (k.length >= 3) (G[k] = G[k] || []).push(x); });
    return Object.entries(G).map(([k, L]) => {
      if (L.length < 2 || skip.has(k) || L.filter((x) => HABIT.has(x.cat)).length > L.length / 2 || have.some((h) => h.includes(k) || k.includes(h))) return null;
      const gaps = L.slice(1).map((x, i) => diff(x.d, L[i].d)).filter((g) => g > 0), med = median(gaps), amts = L.map((x) => -x.amt), mean = amts.reduce((a, b) => a + b, 0) / amts.length;
      const sd = Math.sqrt(amts.reduce((a, b) => a + (b - mean) ** 2, 0) / amts.length);
      let rep = null;
      if (med >= 26 && med <= 35) rep = { n: 1, u: 'm' }; else if (med >= 6 && med <= 8 && L.length >= 3) rep = { n: 1, u: 'w' }; else if (med >= 13 && med <= 16 && L.length >= 3) rep = { n: 2, u: 'w' }; else if (med >= 350 && med <= 380) rep = { n: 1, u: 'y' };
      if (!rep || !gaps.length || sd / mean > 0.2 || gaps.some((g) => Math.abs(g - med) > med * 0.4)) return null;
      const last = L[L.length - 1], name = k.replace(/\b\w/g, (c) => c.toUpperCase());
      return { k, name, amt: r2(-last.amt), rep: anchor(rep, last.d), last: last.d, next: step(last.d, anchor(rep, last.d)), n: L.length, kind: last.cat === 'subs' ? 'sub' : 'bill' };
    }).filter(Boolean).sort((a, b) => b.amt * perMonth(b.rep) - a.amt * perMonth(a.rep)).slice(0, 12);
  }
  function spend(d) {
    const tx = ((d.money || {}).tx) || []; if (!tx.length) return null;
    const end = tx[tx.length - 1].d, start = plus(end, -29), pstart = plus(end, -59), first = tx[0].d;
    const cur = tx.filter((x) => x.d >= start && x.amt < 0), prev = first <= pstart ? tx.filter((x) => x.d >= pstart && x.d < start && x.amt < 0) : null;
    const by = {}; cur.forEach((x) => { by[x.cat] = (by[x.cat] || 0) + -x.amt; });
    const total = cur.reduce((t, x) => t - x.amt, 0), inn = tx.filter((x) => x.d >= start && x.amt > 0).reduce((t, x) => t + x.amt, 0);
    return { start, end, total, inn, prev: prev ? prev.reduce((t, x) => t - x.amt, 0) : null, cats: Object.entries(by).sort((a, b) => b[1] - a[1]), n: tx.length, first };
  }

  /* ── what else Myo knows today ── */
  function brief(s, d) {
    const k = dayKey(), L = load(s, d), out = [];
    const tm = L.today.reduce((t, x) => t + est(x), 0);
    out.push(['check', L.today.length ? `${L.today.length} task${L.today.length > 1 ? 's' : ''} due today, about ${mins(tm)}` : 'Nothing due today', 'tasks']);
    if (L.late.length) out.push(['alert', `${L.late.length} overdue`, 'tasks', 'warn']);
    const R = resp(d).filter((r) => r.next && r.next <= plus(k, 7)).sort((a, b) => a.next.localeCompare(b.next));
    if (R.length) out.push(['calendar', `${R.slice(0, 3).map((r) => `${r.n}${r.amt != null ? ` ${money(r.amt)}` : ''} ${r.next < k ? `(${when(r.next)})` : when(r.next)}`).join(', ')}${R.length > 3 ? ` and ${R.length - 3} more` : ''}`, 'admin', R.some((r) => r.next < k) ? 'warn' : null]);
    if (OS.care) { try { const E = OS.care.upcoming(s, 0).filter((e) => e.d === k && e.go !== 'secretary'); const ap = E.filter((e) => e.cat !== 'Routine'), ro = E.filter((e) => e.cat === 'Routine'); if (ap.length) out.push(['calendar', ap.slice(0, 3).map((e) => `${e.title}${e.time ? ` at ${e.time}` : ''}`).join(', '), 'care']); if (ro.length) out.push(['rotate', `${ro.length} routine${ro.length > 1 ? 's' : ''} today`, 'care']); } catch { /* the calendar never blocks the brief */ } }
    if (OS.meds) { try { const m = OS.meds.status(s); if (m && m[1] === 'warn') out.push(['meds', m[0], 'meds', 'warn']); } catch { /* optional */ } }
    const H = (s.life && s.life.habits) || []; if (H.length) { const n = H.filter((h) => (h.log || {})[k]).length; out.push(['target', `${n} of ${H.length} habit${H.length > 1 ? 's' : ''} ticked today`, null]); }
    if (OS.compass) { try { const c = OS.compass.status(s); if (c && !/^Set a goal/.test(c[0])) out.push(['compass', `Goals: ${c[0]}`, 'compass']); } catch { /* optional */ } }
    const B = body(s); if (B.why.length) out.push(['heart', `Go easier today: ${B.why.join(', ')}. Myo counts less room for tasks.`, null, 'warn']);
    return out;
  }

  /* ── pieces ── */
  const chip = (t, cls = '') => `<span class="sx-chip${cls ? ` ${cls}` : ''}">${t}</span>`;
  function taskRow(x, k, opts = {}) {
    const late = x.due && x.due < k, chips = [
      x.due ? chip(`${esc(dueLbl(x.due))}${x.time ? ` ${esc(x.time)}` : ''}`, late ? 'late' : '') : '',
      x.rep ? chip(`${icon('rotate', 11)} ${esc(repTxt(x.rep))}`) : '', x.amt != null ? chip(esc(money(x.amt, true))) : '', x.est ? chip(esc(mins(x.est))) : '',
      x.imp ? chip('Important', 'imp') : '', x.hard ? chip('Fixed date') : '', x.ctx ? chip(esc(ctxName(x.ctx))) : '', x.area ? chip(esc(areaName(x.area))) : '',
      x.wait ? chip(`Waiting on ${esc(x.wait)} ${waited(x, k)}`) : '', (x.moved || 0) >= 3 ? chip(`Moved ${x.moved} times`, 'late') : '', x.est && x.est <= 2 ? chip('Two minutes: do it now', 'imp') : ''
    ].filter(Boolean).join('');
    return `<li class="sx-task${x.star ? ' star' : ''}"><button class="sx-tick" data-act="sx-done" data-id="${esc(x.id)}" aria-label="Done: ${esc(x.t)}">${icon('check', 14)}</button>
      <div class="sx-tb"><span class="sx-tt">${esc(x.t)}</span>${chips ? `<span class="sx-chips">${chips}</span>` : ''}${x.note ? `<span class="fine block">${esc(x.note)}</span>` : ''}</div>
      ${opts.min ? '' : `<span class="sx-ta"><button class="icon-btn" data-act="sx-star" data-id="${esc(x.id)}" aria-pressed="${!!x.star}" aria-label="${x.star ? 'Remove from' : 'Add to'} today’s top three">${x.star ? '★' : '☆'}</button>
      ${x.due === k && !x.inbox ? `<button class="btn ghost sm" data-act="sx-move" data-id="${esc(x.id)}" data-n="1">Tomorrow</button>` : `<button class="btn ghost sm" data-act="sx-move" data-id="${esc(x.id)}" data-n="0">Today</button>`}
      <button class="btn ghost sm" data-act="sx-edit" data-id="${esc(x.id)}">Edit</button><button class="icon-btn" data-act="sx-del" data-id="${esc(x.id)}" aria-label="Delete ${esc(x.t)}">${icon('x', 14)}</button></span>`}</li>`;
  }
  const capture = (id, ph) => `<form data-submit="sx-cap" class="sx-cap"><label class="sr" for="${id}">Add anything, the way you’d say it</label>
      <input id="${id}" name="q" class="sx-q" autocomplete="off" maxlength="200" placeholder="${esc(ph)}"><button class="btn">${icon('plus', 16)} Add</button></form>
      <p class="fine sx-prev" aria-live="polite">Try “pay rent on the 1st of every month $1,200”, “call the dentist tomorrow at 10am” or “renew passport by March 1 !”.</p>`;
  function roomForm(d) {
    const C = d.room || ROOM;
    return `<form data-submit="sx-room" class="sx-room"><span class="small">Room for tasks each day</span>
      <label class="field" for="sx-rwd"><span>Weekdays (minutes)</span><input id="sx-rwd" name="wd" type="number" min="0" max="720" step="15" value="${C.wd}"></label>
      <label class="field" for="sx-rwe"><span>Weekends (minutes)</span><input id="sx-rwe" name="we" type="number" min="0" max="720" step="15" value="${C.we}"></label>
      <button class="btn ghost sm">Save</button></form>`;
  }

  /* ── Today ── */
  function todayTab(s, d) {
    const k = dayKey(), L = load(s, d), B = brief(s, d), T3 = top3(d), F = d.focus && d.focus.w === weekOf(k) ? open(d).filter((x) => (d.focus.ids || []).includes(x.id)) : [];
    const h = new Date().getHours(), hi = h < 5 ? 'Late night' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
    const tips = [];
    if (L.late.length) tips.push(`<li><b>${L.late.length} overdue.</b> For each one: do it, give it an honest new date, or drop it. Unfinished tasks keep tugging at attention until they have a plan.</li>`);
    if (L.rlate.length) tips.push(`<li><b>${L.rlate.map((r) => esc(r.n)).slice(0, 3).join(', ')}</b> ${L.rlate.length > 1 ? 'are' : 'is'} past due on <button class="linklike" data-act="sx-tab" data-t="admin">Life admin</button>.</li>`);
    if (L.need > L.cap && L.flex.length) tips.push(`<li>${L.cap ? `<b>Today holds about ${mins(L.need)}</b> (estimates plus a 25% buffer) against about ${mins(L.cap)} of room.` : `<b>The day is nearly done</b> and about ${mins(L.need)} is still on it.`} <button class="btn sm" data-act="sx-lighten">Lighten today</button> moves ${L.flex.length > 1 ? 'flexible tasks' : 'the flexible task'} to the quietest days this week.</li>`);
    if (L.inbox.length) tips.push(`<li><b>Inbox: ${L.inbox.length}.</b> Give each a date, a place (calls, errands, computer, home) or delete it. <button class="linklike" data-act="sx-tab" data-t="tasks">Sort the inbox</button></li>`);
    if (L.two.length) tips.push(`<li><b>${L.two.length} take two minutes or less.</b> Doing them now is quicker than tracking them.</li>`);
    L.batch.forEach(([n, c]) => tips.push(`<li><b>${c} ${n.toLowerCase()} this week.</b> Do them in one block: switching between kinds of task costs attention.</li>`));
    if (L.stuck.length) tips.push(`<li><b>${esc(L.stuck[0].t)}</b>${L.stuck.length > 1 ? ` and ${L.stuck.length - 1} more have` : ' has'} been moved three times or more. Make it smaller, ask for help, or let it go.</li>`);
    if (L.wait.length >= 3) tips.push(`<li><b>Waiting on others: ${L.wait.length}.</b> A short nudge to each clears your head.</li>`);
    if (L.rev == null ? L.n > 8 : L.rev > 7) tips.push(`<li><b>Weekly review ${L.rev == null ? 'not done yet' : `last done ${L.rev} days ago`}.</b> Twenty minutes to clear the decks. <button class="linklike" data-act="sx-tab" data-t="review">Start it</button></li>`);
    return `<div class="banner sx-intro"><strong>${hi}. Here’s your day.</strong> Myo gathers what’s due across your tasks, bills and renewals, calendar, medicines, habits and goals, so you don’t have to hold it all in your head. What you add here stays on this device.</div>
      <div class="grid g-2-1"><section class="card"><div class="card-h"><h2>Your briefing</h2><span class="muted small">${esc(new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' }))}</span></div>
        <ul class="sx-brief">${B.map(([ic, txt, go, st]) => `<li${st ? ` class="${st}"` : ''}>${icon(ic, 16)}<span>${go === 'tasks' || go === 'admin' ? `<button class="linklike" data-act="sx-tab" data-t="${go}">${esc(txt)}</button>` : go ? `<a href="#${go}">${esc(txt)}</a>` : esc(txt)}</span></li>`).join('')}</ul></section>
      <section class="card sx-loadc"><div class="card-h"><h2>Life load</h2>${pill(L.band[1], L.band[0])}</div>
        <div class="sx-load"><b class="num">${L.v}</b><span class="muted small">of 100</span></div>
        <span class="cp-bar sx-lbar" role="img" aria-label="Life load ${L.v} of 100, ${L.band[0]}"><i class="${L.band[1]}" style="width:${L.v}%"></i></span>
        <p class="fine">Open loops, overdue and due-soon items, the inbox, things you’re waiting on, and today’s tasks against your room${body(s).f < 1 ? ', which is lower today' : ''}.</p></section></div>
      ${tips.length ? `<section class="card"><div class="card-h"><h2>What would lighten the load</h2></div><ul class="sx-tips">${tips.join('')}</ul></section>` : ''}
      <div class="grid g-2"><section class="card"><div class="card-h"><h2>Today’s top three</h2><span class="muted small">Star a task to put it here</span></div>
        ${T3.length ? `<ul class="sx-list">${T3.map((x) => taskRow(x, k, { min: true })).join('')}</ul>` : '<p class="small">Nothing pressing. Star a task (☆) to make it one of today’s three.</p>'}
        ${F.length ? `<h3 class="cp-sub">This week’s focus</h3><ul class="sx-list">${F.map((x) => taskRow(x, k, { min: true })).join('')}</ul>` : ''}</section>
      <section class="card"><div class="card-h"><h2>Add anything</h2><span class="muted small">Plain words work</span></div>${capture('sx-q1', 'Pay rent on the 1st of every month $1,200')}</section></div>
      <div class="grid g-2">${habitsCard(s, d)}${h >= 18 || h < 4 ? `<section class="card"><div class="card-h"><h2>Tomorrow, out of your head</h2><span class="muted small">Before bed</span></div>
        <p class="small">Write tomorrow’s to-dos, one per line. In a sleep-lab study, people who wrote a specific to-do list before bed fell asleep faster than people who wrote about what they’d done.</p>
        <form data-submit="sx-dump" data-due="1" class="stack-sm"><label class="field" for="sx-dump1"><span class="sr">Tomorrow’s to-dos, one per line</span><textarea id="sx-dump1" name="lines" rows="4" maxlength="2000" placeholder="Email Sam the quote&#10;Pick up dry cleaning&#10;Book the vet"></textarea></label>
        <div class="row"><button class="btn sm">Add for tomorrow</button></div></form></section>` : `<section class="card"><div class="card-h"><h2>Room today</h2><span class="muted small">${mins(L.cap)} left</span></div>
        <p class="small">Myo compares today’s tasks with the time you have for them, and plans for a quarter more than your estimates: people underestimate how long tasks take, even ones they’ve done before.${body(s).why.length ? ` Less today because ${esc(body(s).why.join(' and '))}.` : ''}</p>${roomForm(d)}</section>`}</div>`;
  }
  function habitsCard(s, d) {
    const H = (s.life && s.life.habits) || [], k = dayKey(), cue = d.cue || {};
    const streak = (h) => { let n = 0; for (let i = 0; i < 400; i++) { if ((h.log || {})[dayKey(addDays(new Date(), -i))]) n++; else if (i > 0) break; } return n; };
    const wk = (h) => Array.from({ length: 7 }, (_, i) => dayKey(addDays(new Date(), -i))).filter((x) => (h.log || {})[x]).length;
    return `<section class="card"><div class="card-h"><h2>Habits today</h2><a class="small" href="#life">On the Life page</a></div>
      ${H.length ? `<ul class="sx-habs">${H.map((h) => { const on = !!(h.log || {})[k]; return `<li><button class="sx-tick${on ? ' on' : ''}" data-act="habit" data-id="${esc(h.id)}" data-day="${k}" aria-pressed="${on}" aria-label="${esc(h.name)} today">${icon('check', 14)}</button>
        <div class="sx-tb"><span class="sx-tt">${esc(h.name)}</span><span class="fine block">${cue[h.id] ? `${esc(cue[h.id])} · ` : ''}${wk(h)} of the last 7 days · streak ${streak(h)}</span>
        <details class="sx-cue"><summary>${cue[h.id] ? 'Change the cue' : 'Tie it to something you already do'}</summary><form data-submit="sx-cue" data-id="${esc(h.id)}" class="row"><label class="sr" for="sx-cue-${esc(h.id)}">Cue for ${esc(h.name)}</label><input id="sx-cue-${esc(h.id)}" name="c" maxlength="80" value="${esc(cue[h.id] || '')}" placeholder="After I pour my morning coffee"><button class="btn ghost sm">Save</button></form></details></div></li>`; }).join('')}</ul>` : '<p class="small">No habits yet.</p>'}
      <form data-submit="habit-add" class="row sx-hadd"><label class="sr" for="sx-hab-n">New habit</label><input id="sx-hab-n" name="n" maxlength="60" placeholder="New habit" required><button class="btn ghost sm">${icon('plus', 14)} Add habit</button></form>
      <p class="fine">An if-then cue (“after I pour my coffee, I’ll take my vitamins”) links a new habit to one you already have, and makes it more likely to happen.</p></section>`;
  }

  /* ── Tasks ── */
  function taskForm(d) {
    const x = X.edit ? tasks(d).find((y) => y.id === X.edit) : null, v = (f, dflt = '') => esc(String(x && x[f] != null ? x[f] : dflt)), sel = (a, b) => (a === b ? 'selected' : '');
    return `<details class="sx-more" id="sx-form" ${x ? 'open' : ''}><summary>${x ? `Edit “${esc(x.t)}”` : 'Add with all the details'}</summary>
      <form data-submit="sx-save" ${x ? `data-id="${esc(x.id)}"` : ''} class="stack-sm cp-form"><div class="form-grid">
        <label class="field sx-wide" for="sx-t"><span>Task</span><input id="sx-t" name="t" maxlength="120" required value="${v('t')}"></label>
        <label class="field" for="sx-due"><span>Date</span><input id="sx-due" name="due" type="date" value="${v('due')}"></label>
        <label class="field" for="sx-time"><span>Time (optional)</span><input id="sx-time" name="time" type="time" value="${v('time')}"></label>
        <label class="field" for="sx-est"><span>Takes about (minutes)</span><input id="sx-est" name="est" type="number" min="1" max="960" value="${v('est')}"></label>
        <label class="field" for="sx-rep"><span>Repeats</span><select id="sx-rep" name="rep">${REPS.map(([c, l]) => `<option value="${c}" ${sel(c, repCode(x && x.rep))}>${l}</option>`).join('')}</select></label>
        <label class="field" for="sx-area"><span>Part of life</span><select id="sx-area" name="area"><option value="">General</option>${LIFE().map(([a, n]) => `<option value="${esc(a)}" ${sel(a, x && x.area)}>${esc(n)}</option>`).join('')}</select></label>
        <label class="field" for="sx-ctx"><span>Where or how</span><select id="sx-ctx" name="ctx"><option value="">Anywhere</option>${CTX.map(([c, n]) => `<option value="${c}" ${sel(c, x && x.ctx)}>${n}</option>`).join('')}</select></label>
        <label class="field" for="sx-wait"><span>Waiting on (name)</span><input id="sx-wait" name="wait" maxlength="40" value="${v('wait')}"></label>
        <label class="field" for="sx-amt"><span>Amount ($, optional)</span><input id="sx-amt" name="amt" type="number" step="0.01" min="0" value="${v('amt')}"></label></div>
        <div class="row"><label class="nr-check"><input type="checkbox" name="imp" ${x && x.imp ? 'checked' : ''}> Important</label><label class="nr-check"><input type="checkbox" name="hard" ${x && x.hard ? 'checked' : ''}> Fixed date (Myo won’t move it)</label></div>
        <label class="field" for="sx-note"><span>Note</span><input id="sx-note" name="note" maxlength="200" value="${v('note')}"></label>
        <div class="row"><button class="btn sm">${x ? 'Save changes' : 'Add task'}</button>${x ? '<button type="button" class="btn ghost sm" data-act="sx-edit-x">Cancel</button>' : ''}</div></form></details>`;
  }
  function tasksTab(s, d) {
    const k = dayKey(), T = open(d), F = X.ctx === 'all' ? T : T.filter((x) => (x.ctx || 'any') === X.ctx), q = (fn) => F.filter(fn).sort(byDue);
    const act = (x) => !x.inbox && !x.wait;
    const G = [['Inbox', 'To sort: give each a date or a place, or delete it.', q((x) => x.inbox)], ['Overdue', '', q((x) => act(x) && x.due && x.due < k)], ['Today', '', q((x) => act(x) && x.due === k)], ['Next 7 days', '', q((x) => act(x) && x.due > k && x.due <= plus(k, 7))], ['Later', '', q((x) => act(x) && x.due > plus(k, 7))], ['No date', 'Someday, maybe. Give one a date when it matters.', q((x) => act(x) && !x.due)], ['Waiting on others', '', q((x) => x.wait)]];
    const done = tasks(d).filter((x) => x.done && diff(k, x.done) <= 7).sort((a, b) => b.done.localeCompare(a.done));
    const cnt = (c) => T.filter((x) => (x.ctx || 'any') === c).length;
    const isImp = (x) => x.imp || x.star; // a starred task is one you have said matters today
    const quad = [['Do now', 'Important and due within two days', (x) => isImp(x) && urgent(x, k)], ['Schedule', 'Important but not urgent: give it a date', (x) => isImp(x) && !urgent(x, k)], ['Batch or hand off', 'Urgent but not important: batch it, or ask someone', (x) => !isImp(x) && urgent(x, k)], ['Later or drop', 'Neither: does it need doing at all?', (x) => !isImp(x) && !urgent(x, k)]];
    return `<section class="card"><div class="card-h"><h2>Add a task</h2><span class="muted small">${T.length} open</span></div>${capture('sx-q2', 'Call the dentist tomorrow at 10am')}${taskForm(d)}</section>
      <div class="sx-bar"><div class="sx-filters" role="group" aria-label="Show tasks for">${[['all', 'All', T.length], ...CTX.map(([c, n]) => [c, n, cnt(c)]), ['any', 'Anywhere', cnt('any')]].map(([c, n, m]) => `<button class="chip-btn${X.ctx === c ? ' on' : ''}" data-act="sx-ctx" data-c="${c}" aria-pressed="${X.ctx === c}">${n} <span class="muted">${m}</span></button>`).join('')}</div>
        <div class="seg" role="group" aria-label="View"><button class="${X.view === 'list' ? 'on' : ''}" data-act="sx-view" data-v="list" aria-pressed="${X.view === 'list'}">List</button><button class="${X.view === 'matrix' ? 'on' : ''}" data-act="sx-view" data-v="matrix" aria-pressed="${X.view === 'matrix'}">Urgent / important</button></div></div>
      ${X.view === 'matrix' ? `<div class="sx-matrix">${quad.map(([h, sub, fn]) => { const L = F.filter((x) => !x.wait && fn(x)).sort(byDue); return `<section class="card sx-q4"><div class="card-h"><h2>${h}</h2><span class="muted small">${L.length}</span></div><p class="fine">${sub}</p>${L.length ? `<ul class="sx-list">${L.map((x) => taskRow(x, k, { min: true })).join('')}</ul>` : '<p class="small muted">Nothing here.</p>'}</section>`; }).join('')}</div><p class="fine">Urgent means due within two days. Important means starred, or marked Important in its details.</p>`
        : G.filter(([, , L]) => L.length).map(([h, sub, L]) => `<section class="card"><div class="card-h"><h2>${h}</h2><span class="muted small">${L.length}${h === 'Today' ? ` · about ${mins(L.reduce((t, x) => t + est(x), 0))}` : ''}</span></div>${sub ? `<p class="fine">${sub}</p>` : ''}<ul class="sx-list">${L.map((x) => taskRow(x, k)).join('')}</ul></section>`).join('') || `<section class="card"><p class="small">${T.length ? 'Nothing in this group.' : 'No tasks yet. Add one above, the way you’d say it.'}</p></section>`}
      ${done.length ? `<details class="card sx-done"><summary>Done in the last 7 days (${done.length})</summary><ul class="sx-list">${done.map((x) => `<li class="sx-task done"><button class="sx-tick on" data-act="sx-undo" data-id="${esc(x.id)}" aria-label="Not done: ${esc(x.t)}">${icon('check', 14)}</button><div class="sx-tb"><span class="sx-tt">${esc(x.t)}</span><span class="fine block">${esc(fmt(x.done))}</span></div></li>`).join('')}</ul></details>` : ''}
      <section class="card">${roomForm(d)}<p class="fine">Myo uses this to warn when a day holds more than it can, and gives you less room after short sleep, a low HRV or a high-stress day.</p></section>`;
  }

  /* ── Life admin ── */
  function respRow(r, k) {
    const late = r.next && r.next < k;
    return `<li class="sx-task"><button class="sx-tick" data-act="sx-r-done" data-id="${esc(r.id)}" aria-label="${r.kind === 'bill' || r.kind === 'sub' ? 'Paid' : 'Done'}: ${esc(r.n)}">${icon('check', 14)}</button>
      <div class="sx-tb"><span class="sx-tt">${esc(r.n)}</span><span class="sx-chips">${r.next ? chip(esc(dueLbl(r.next)), late ? 'late' : '') : ''}${r.rep ? chip(`${icon('rotate', 11)} ${esc(repTxt(r.rep))}`) : ''}${r.amt != null ? chip(esc(money(r.amt, true))) : ''}${chip(esc(kindName(r.kind)))}${r.who && r.who !== 'me' ? chip(esc((WHO.find((w) => w[0] === r.who) || [0, ''])[1])) : ''}${r.lead ? chip(`Reminder ${esc((LEADS.find((l) => l[0] === r.lead) || [0, `${r.lead} days before`])[1].toLowerCase())}`) : ''}${r.cancel ? chip('Cancelling', 'late') : ''}</span>${r.note ? `<span class="fine block">${esc(r.note)}</span>` : ''}</div>
      <span class="sx-ta">${r.next ? '' : `<form data-submit="sx-r-date" data-id="${esc(r.id)}" class="row"><label class="sr" for="sx-rd-${esc(r.id)}">Next date for ${esc(r.n)}</label><input id="sx-rd-${esc(r.id)}" name="d" type="date" required><button class="btn ghost sm">Set</button></form>`}<button class="btn ghost sm" data-act="sx-r-edit" data-id="${esc(r.id)}">Edit</button><button class="icon-btn" data-act="sx-r-del" data-id="${esc(r.id)}" aria-label="Delete ${esc(r.n)}">${icon('x', 14)}</button></span></li>`;
  }
  function respForm(d) {
    const r = X.redit ? (d.resp || []).find((y) => y.id === X.redit) : null, v = (f) => esc(String(r && r[f] != null ? r[f] : '')), sel = (a, b) => (String(a) === String(b) ? 'selected' : '');
    return `<details class="sx-more" id="sx-rform" ${r ? 'open' : ''}><summary>${r ? `Edit “${esc(r.n)}”` : 'Add a bill, renewal or date'}</summary>
      <form data-submit="sx-r-save" ${r ? `data-id="${esc(r.id)}"` : ''} class="stack-sm cp-form"><div class="form-grid">
        <label class="field sx-wide" for="sx-rn"><span>Name</span><input id="sx-rn" name="n" maxlength="80" required value="${v('n')}" placeholder="Car insurance"></label>
        <label class="field" for="sx-rk"><span>Kind</span><select id="sx-rk" name="kind">${KINDS.map(([c, l]) => `<option value="${c}" ${sel(c, r ? r.kind : 'bill')}>${l}</option>`).join('')}</select></label>
        <label class="field" for="sx-rnx"><span>Next due</span><input id="sx-rnx" name="next" type="date" value="${v('next')}"></label>
        <label class="field" for="sx-rr"><span>Repeats</span><select id="sx-rr" name="rep">${REPS.map(([c, l]) => `<option value="${c}" ${sel(c, r ? repCode(r.rep) : '1m')}>${l}</option>`).join('')}</select></label>
        <label class="field" for="sx-ra"><span>Amount ($, optional)</span><input id="sx-ra" name="amt" type="number" step="0.01" min="0" value="${v('amt')}"></label>
        <label class="field" for="sx-rw"><span>Whose job</span><select id="sx-rw" name="who">${WHO.map(([c, l]) => `<option value="${c}" ${sel(c, r ? r.who : 'me')}>${l}</option>`).join('')}</select></label>
        <label class="field" for="sx-rl"><span>Remind me</span><select id="sx-rl" name="lead">${LEADS.map(([c, l]) => `<option value="${c}" ${sel(c, r ? r.lead : 3)}>${l}</option>`).join('')}</select></label></div>
        <label class="field" for="sx-rnt"><span>Note (no account numbers or passwords)</span><input id="sx-rnt" name="note" maxlength="160" value="${v('note')}" placeholder="Paid from the joint account; documents in the blue folder"></label>
        <div class="row"><button class="btn sm">${r ? 'Save changes' : 'Add'}</button>${r ? '<button type="button" class="btn ghost sm" data-act="sx-r-edit-x">Cancel</button>' : ''}</div></form></details>`;
  }
  function adminTab(s, d) {
    const k = dayKey(), R = resp(d), soon = R.filter((r) => r.next && diff(r.next, k) <= 30).sort((a, b) => a.next.localeCompare(b.next)), nod = R.filter((r) => !r.next), have = new Set(R.map((r) => r.n.toLowerCase()));
    const groups = KINDS.map(([c, l]) => [l, R.filter((r) => r.kind === c && r.next && diff(r.next, k) > 30).sort((a, b) => a.next.localeCompare(b.next))]).filter(([, L]) => L.length);
    return `<div class="banner sx-intro"><strong>The things that come round again.</strong> Bills, renewals, upkeep and the dates that matter, in one register with reminders, so none of it lives only in your head. Keep names and dates here, never account numbers or passwords.</div>
      <section class="card"><div class="card-h"><h2>Due in the next 30 days</h2><span class="muted small">${soon.length}${soon.some((r) => r.amt != null) ? ` · ${money(soon.reduce((t, r) => t + (r.amt || 0), 0))}` : ''}</span></div>
        ${soon.length ? `<ul class="sx-list">${soon.map((r) => respRow(r, k)).join('')}</ul>` : '<p class="small">Nothing due in the next 30 days.</p>'}
        <div class="row">${respForm(d)}</div></section>
      ${nod.length ? `<section class="card"><div class="card-h"><h2>Needs a date</h2><span class="muted small">${nod.length}</span></div><p class="fine">Set when each is next due and Myo will remind you and roll it on after you tick it off.</p><ul class="sx-list">${nod.map((r) => respRow(r, k)).join('')}</ul></section>` : ''}
      ${groups.map(([l, L]) => `<section class="card"><div class="card-h"><h2>${l}</h2><span class="muted small">${L.length}</span></div><ul class="sx-list">${L.map((r) => respRow(r, k)).join('')}</ul></section>`).join('')}
      <section class="card"><div class="card-h"><h2>Starter set</h2><span class="muted small">Things adults most often forget</span></div>
        <form data-submit="sx-starter" class="stack-sm"><div class="sx-starter">${STARTER.map(([g, L], gi) => `<fieldset class="nr-checks"><legend>${g}</legend>${L.map(([n, , rp], ii) => `<label class="nr-check"><input type="checkbox" name="s${gi}_${ii}" ${have.has(n.toLowerCase()) ? 'checked disabled' : ''}> ${esc(n)}${rp ? ` <span class="muted small">${esc(repTxt(repOf(rp)).toLowerCase())}</span>` : ''}</label>`).join('')}</fieldset>`).join('')}</div>
        <div class="row"><button class="btn sm">Add the ones I picked</button></div></form></section>
      <section class="card"><div class="card-h"><h2>In your phone’s calendar</h2></div><p class="small">One file with every bill, renewal and dated task: repeats included, each with its reminder. Open it to add them to any calendar. Bills and dates also show on <a href="#care">Care and calendar</a>.</p>
        <button class="btn ghost" data-act="sx-ics" ${R.some((r) => r.next) || open(d).some((x) => x.due) ? '' : 'disabled'}>${icon('calendar', 16)} Add to my calendar</button></section>`;
  }

  /* ── Money ── */
  function moneyTab(s, d) {
    const k = dayKey(), M = d.money || {}, inc = num(M.income), sav = num(M.savings), fx = fixedMonth(d), sy = subsYear(d), R = resp(d);
    const subs = R.filter((r) => r.kind === 'sub'), save$ = subs.filter((r) => (r.used === 'rarely' || r.used === 'never') && r.amt != null && r.rep).reduce((t, r) => t + r.amt * perMonth(r.rep) * 12, 0);
    const due = [...R.filter((r) => r.amt != null).flatMap((r) => occur(r, 30).map((x) => ({ d: x, n: r.n, amt: r.amt }))), ...open(d).filter((x) => x.amt != null && x.due && diff(x.due, k) <= 30).map((x) => ({ d: x.due, n: x.t, amt: x.amt }))].sort((a, b) => a.d.localeCompare(b.d));
    const S = spend(d), C = recurring(d), mx = S && S.cats.length ? S.cats[0][1] : 1;
    const tile = (l, v, sub) => `<div class="sx-tile"><span>${l}</span><b class="num">${v}</b>${sub ? `<small class="muted">${sub}</small>` : ''}</div>`;
    return `<div class="banner sx-intro"><strong>Your own numbers, organised.</strong> Myo doesn’t give financial advice, never asks for bank logins, account numbers or passwords, and reads any bank file you import on this device only.</div>
      <div class="sx-tiles">${tile('Fixed costs a month', money(fx), fx ? 'repeating bills, subscriptions and tasks' : 'add amounts on Life admin')}
        ${tile('Share of take-home', inc && fx ? `${Math.round((fx / inc) * 100)}%` : '–', inc ? `of ${money(inc)} a month` : 'add your monthly take-home below')}
        ${tile('Subscriptions a year', money(sy), save$ ? `${money(save$)} on ones you rarely use` : `${subs.length} tracked`)}
        ${tile('Buffer', sav != null && fx ? `${(sav / fx).toFixed(1)} months` : '–', sav != null ? `${money(sav)} set aside, against fixed costs` : 'add what you have set aside')}</div>
      <div class="grid g-2"><section class="card"><div class="card-h"><h2>Bills in the next 30 days</h2><span class="muted small">${due.length ? money(due.reduce((t, x) => t + x.amt, 0)) : ''}</span></div>
        ${due.length ? `<ul class="sx-due">${due.map((x) => `<li><span class="small muted">${esc(dueLbl(x.d))}</span><span>${esc(x.n)}</span><b class="num">${esc(money(x.amt, true))}</b></li>`).join('')}</ul>` : `<p class="small">No amounts due in the next 30 days. Add amounts to bills on <button class="linklike" data-act="sx-tab" data-t="admin">Life admin</button>.</p>`}</section>
      <section class="card"><div class="card-h"><h2>Your numbers</h2><span class="muted small">Optional, on this device</span></div>
        <form data-submit="sx-m-set" class="stack-sm"><div class="form-grid"><label class="field" for="sx-inc"><span>Take-home pay a month ($)</span><input id="sx-inc" name="income" type="number" min="0" step="1" value="${inc ?? ''}"></label>
          <label class="field" for="sx-sav"><span>Set aside for emergencies ($)</span><input id="sx-sav" name="savings" type="number" min="0" step="1" value="${sav ?? ''}"></label></div>
          <div class="row"><button class="btn ghost sm">Save</button></div></form>
        <p class="fine">A buffer of a few months of essential costs is a common guideline; what’s right depends on your job, health and family. Money stress affects sleep and health: the <a href="#work">money stress check</a> on Work and money is three minutes.</p></section></div>
      <section class="card"><div class="card-h"><h2>Subscriptions</h2><span class="muted small">${subs.length ? `${money(sy)} a year` : ''}</span></div>
        ${subs.length ? `<ul class="sx-subs">${subs.map((r) => { const yr = r.amt != null && r.rep ? r.amt * perMonth(r.rep) * 12 : null; return `<li><span><b>${esc(r.n)}</b><span class="fine block">${r.amt != null ? `${esc(money(r.amt, true))} ${esc(repTxt(r.rep).toLowerCase())}${yr != null ? ` · ${esc(money(yr))} a year` : ''}` : 'No amount yet'}</span></span>
          <label class="field sx-used" for="sx-u-${esc(r.id)}"><span class="sr">How much do you use ${esc(r.n)}?</span><select id="sx-u-${esc(r.id)}" data-change="sx-used" data-id="${esc(r.id)}"><option value="">How much do you use it?</option>${USED.map(([c, l]) => `<option value="${c}" ${r.used === c ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
          ${r.cancel ? pill('warn', 'Cancel task added') : r.used === 'rarely' || r.used === 'never' ? `<button class="btn ghost sm" data-act="sx-cancel" data-id="${esc(r.id)}">Plan to cancel</button>` : '<span></span>'}</li>`; }).join('')}</ul>${save$ ? `<p class="small">Cancelling the ones you rarely or never use would free about <b>${money(save$)} a year</b>.</p>` : ''}` : '<p class="small">None yet. Add them on Life admin, or import a bank file below and Myo will spot charges that repeat.</p>'}
        <p class="fine">Subscriptions renew by default, and people keep paying for ones they don’t use. A twice-yearly check is in the starter set.</p></section>
      <section class="card"><div class="card-h"><h2>Import a bank or card statement</h2><span class="muted small">CSV, read on this device</span></div>
        ${S ? `<p class="small">${S.n} transactions from ${esc(fmt(S.first))} to ${esc(fmt(S.end))}. Money out is shown as spending${M.flipped ? ' (signs flipped)' : ''}. <button class="linklike" data-act="sx-flip">Flip money in and out</button> · <button class="linklike" data-act="sx-tx-x">Remove imported transactions</button></p>` : '<p class="small">Download a CSV of your transactions from your bank’s or card’s website (most have “Export” or “Download”), then choose it here. Myo reads it in your browser: the file isn’t uploaded anywhere, long numbers are masked, and only the date, a short description and the amount are kept.</p>'}
        <label class="field sx-file" for="sx-csv"><span>${S ? 'Import another file (replaces this one)' : 'Choose a CSV file'}</span><input id="sx-csv" type="file" accept=".csv,text/csv,text/plain" data-change="sx-csv"></label>
        ${X.tip ? `<p class="small" role="status">${esc(X.tip)}</p>` : ''}</section>
      ${S ? `<section class="card"><div class="card-h"><h2>Spending, last 30 days of the file</h2><span class="muted small">${esc(fmt(S.start))} to ${esc(fmt(S.end))}</span></div>
        <p class="small">Out <b>${esc(money(S.total))}</b>${S.inn ? ` · in ${esc(money(S.inn))}` : ''}${S.prev != null ? ` · the 30 days before: ${esc(money(S.prev))} (${S.total >= S.prev ? '+' : '−'}${esc(money(Math.abs(S.total - S.prev)))})` : ''}</p>
        <ul class="sx-bars">${S.cats.map(([c, v]) => `<li title="${esc(catName(c))}: ${esc(money(v))}, ${Math.round((v / S.total) * 100)}% of spending"><span class="sx-bl">${esc(catName(c))}</span><span class="sx-bt"><i style="width:${Math.max(1, Math.round((v / mx) * 100))}%"></i></span><span class="num small">${esc(money(v))}</span></li>`).join('')}</ul>
        <details><summary class="small">Show as a table</summary><table class="cp-tbl"><thead><tr><th scope="col">Category</th><th scope="col">Spent</th><th scope="col">Share</th></tr></thead><tbody>${S.cats.map(([c, v]) => `<tr><td>${esc(catName(c))}</td><td>${esc(money(v, true))}</td><td>${Math.round((v / S.total) * 100)}%</td></tr>`).join('')}</tbody></table></details>
        <p class="fine">Categories come from words in each description, so some will land in Other or the wrong group. Myo doesn’t judge the spending; it only shows where it went.</p></section>` : ''}
      ${C.length ? `<section class="card"><div class="card-h"><h2>Charges that look recurring</h2><span class="muted small">${C.length}</span></div><p class="fine">Same merchant, similar amount, at a regular gap. Add the real ones so Myo can remind you and count them.</p>
        <ul class="sx-subs">${C.map((c) => `<li><span><b>${esc(c.name)}</b><span class="fine block">${esc(money(c.amt, true))} ${esc(repTxt(c.rep).toLowerCase())} · seen ${c.n} times · last ${esc(fmt(c.last))}</span></span><button class="btn ghost sm" data-act="sx-rec-add" data-k="${esc(c.k)}">Add as ${c.kind === 'sub' ? 'subscription' : 'bill'}</button><button class="btn ghost sm" data-act="sx-rec-x" data-k="${esc(c.k)}">Not recurring</button></li>`).join('')}</ul></section>` : ''}`;
  }

  /* ── Weekly review ── */
  function reviewTab(s, d) {
    const k = dayKey(), L = load(s, d), Rv = d.review || {}, cur = Rv.w === weekOf(k) ? Rv.steps || {} : {}, T = open(d);
    const done7 = tasks(d).filter((x) => (x.log || []).some((y) => diff(k, y) <= 7)), H = (s.life && s.life.habits) || [];
    let up = []; if (OS.care) { try { up = OS.care.upcoming(s, 14).filter((e) => e.cat !== 'Routine').slice(0, 14); } catch { /* optional */ } }
    const R30 = resp(d).filter((r) => r.next && diff(r.next, k) <= 30), subsChk = resp(d).filter((r) => r.kind === 'sub' && !r.used);
    const stepH = (i, h, body) => `<li class="sx-step${cur[i] ? ' done' : ''}"><label class="nr-check"><input type="checkbox" data-change="sx-step" data-i="${i}" ${cur[i] ? 'checked' : ''}> <b>${h}</b></label><div class="sx-sb">${body}</div></li>`;
    const steps = [
      ['Empty your head', `<p class="small">Everything on your mind, one per line: tasks, worries, ideas, things to buy. It all goes to the inbox.</p><form data-submit="sx-dump" data-due="0" class="stack-sm"><label class="field" for="sx-dump2"><span class="sr">Everything on your mind, one per line</span><textarea id="sx-dump2" name="lines" rows="4" maxlength="4000"></textarea></label><div class="row"><button class="btn ghost sm">Add to the inbox</button></div></form>`],
      [`Sort the inbox (${L.inbox.length})`, L.inbox.length ? `<ul class="sx-list">${L.inbox.map((x) => taskRow(x, k)).join('')}</ul>` : '<p class="small">Inbox empty.</p>'],
      [`Wins this week (${done7.length})`, done7.length ? `<p class="small">${done7.slice(0, 10).map((x) => esc(x.t)).join(' · ')}${done7.length > 10 ? ' …' : ''}</p>` : '<p class="small">Nothing ticked off this week yet. That happens; pick one small thing for next week.</p>'],
      [`Overdue (${L.late.length})`, L.late.length ? `<p class="fine">Do it, give it an honest new date, or drop it.</p><ul class="sx-list">${L.late.map((x) => taskRow(x, k)).join('')}</ul>` : '<p class="small">Nothing overdue.</p>'],
      ['The next two weeks', up.length ? `<ul class="sx-due">${up.map((e) => `<li><span class="small muted">${esc(dueLbl(e.d))}</span><span>${esc(e.title)}</span><span class="small muted">${esc(e.cat)}</span></li>`).join('')}</ul>` : '<p class="small">Nothing dated in the next two weeks.</p>'],
      [`Waiting on others (${L.wait.length})`, L.wait.length ? `<ul class="sx-list">${L.wait.map((x) => `<li class="sx-task"><div class="sx-tb"><span class="sx-tt">${esc(x.t)}</span><span class="fine block">Waiting on ${esc(x.wait)} ${waited(x, k)}</span></div><span class="sx-ta"><button class="btn ghost sm" data-act="sx-nudge" data-id="${esc(x.id)}">Follow up today</button><button class="btn ghost sm" data-act="sx-done" data-id="${esc(x.id)}">Got it</button></span></li>`).join('')}</ul>` : '<p class="small">Not waiting on anyone.</p>'],
      [`Bills and admin in the next 30 days (${R30.length})`, `${R30.length ? `<p class="small">${R30.sort((a, b) => a.next.localeCompare(b.next)).map((r) => `${esc(r.n)} ${esc(when(r.next))}${r.amt != null ? ` (${esc(money(r.amt))})` : ''}`).join(' · ')}</p>` : '<p class="small">Nothing due.</p>'}${subsChk.length ? `<p class="small">${subsChk.length} subscription${subsChk.length > 1 ? 's' : ''} without a “how much do you use it?” answer on <button class="linklike" data-act="sx-tab" data-t="money">Money</button>.</p>` : ''}`],
      ['Habits', H.length ? `<p class="small">${H.map((h) => `${esc(h.name)}: ${Array.from({ length: 7 }, (_, i) => dayKey(addDays(new Date(), -i))).filter((x) => (h.log || {})[x]).length} of 7`).join(' · ')}</p>` : '<p class="small">No habits yet. Add one on the Today tab.</p>'],
      ['Goals', `<p class="small">${OS.compass ? `${esc((OS.compass.status(s) || [''])[0])}. <a href="#compass">Plan your week of goal actions</a>.` : 'Goals live on Goals and decisions.'}</p>`],
      ['Pick the week’s focus', T.filter((x) => !x.wait).length ? `<form data-submit="sx-focus" class="stack-sm"><fieldset class="nr-checks"><legend class="sr">Up to three tasks to focus on this week</legend>${T.filter((x) => !x.wait).sort((a, b) => score(b, k) - score(a, k)).slice(0, 12).map((x) => `<label class="nr-check"><input type="checkbox" name="f_${esc(x.id)}" ${d.focus && d.focus.w === weekOf(k) && (d.focus.ids || []).includes(x.id) ? 'checked' : ''}> ${esc(x.t)}</label>`).join('')}</fieldset><div class="row"><button class="btn ghost sm">Set the focus (up to three)</button></div></form>` : '<p class="small">No open tasks to pick from.</p>']
    ];
    const n = steps.filter((_, i) => cur[i]).length;
    return `<div class="banner sx-intro"><strong>Twenty minutes, once a week.</strong> Clearing every open loop and choosing what matters next is what lets a list be trusted, so your mind can let go of it. ${Rv.last ? `Last review: ${diff(k, Rv.last) === 0 ? 'today' : diff(k, Rv.last) === 1 ? 'yesterday' : `${esc(fmt(Rv.last))}, ${diff(k, Rv.last)} days ago`}.` : 'You haven’t done one yet.'}</div>
      <section class="card"><div class="card-h"><h2>This week’s review</h2><span class="muted small">${n} of ${steps.length} steps</span></div>
        <ol class="sx-steps">${steps.map(([h, b], i) => stepH(i, h, b)).join('')}</ol>
        <div class="row"><button class="btn" data-act="sx-review-done">Finish the review</button></div></section>`;
  }

  /* ── How it works ── */
  const SOURCES = [
    ['Masicampo EJ, Baumeister RF. Consider it done! Plan making can eliminate the cognitive effects of unfulfilled goals. J Pers Soc Psychol 2011.', 'pm'],
    ['Scullin MK, Krueger ML, Ballard HK, Pruett N, Bliwise DL. The effects of bedtime writing on difficulty falling asleep: a polysomnographic study comparing to-do lists and completed activity lists. J Exp Psychol Gen 2018.', 'pm'],
    ['Gollwitzer PM, Sheeran P. Implementation intentions and goal achievement: a meta-analysis of effects and processes. Adv Exp Soc Psychol 2006.', 'gs'],
    ['Buehler R, Griffin D, Ross M. Exploring the "planning fallacy": why people underestimate their task completion times. J Pers Soc Psychol 1994.', 'gs'],
    ['Risko EF, Gilbert SJ. Cognitive offloading. Trends Cogn Sci 2016.', 'pm'],
    ['Heylighen F, Vidal C. Getting Things Done: the science behind stress-free productivity. Long Range Planning 2008.', 'gs'],
    ['Leroy S. Why is it so hard to do my work? The challenge of attention residue when switching between work tasks. Organ Behav Hum Decis Process 2009.', 'gs'],
    ['Steel P. The nature of procrastination: a meta-analytic and theoretical review of quintessential self-regulatory failure. Psychol Bull 2007.', 'pm'],
    ['Lally P, van Jaarsveld CHM, Potts HWW, Wardle J. How are habits formed: modelling habit formation in the real world. Eur J Soc Psychol 2010.', 'gs'],
    ['Wood W, Rünger D. Psychology of habit. Annu Rev Psychol 2016.', 'pm'],
    ['Daminger A. The cognitive dimension of household labor. Am Sociol Rev 2019.', 'gs'],
    ['Mani A, Mullainathan S, Shafir E, Zhao J. Poverty impedes cognitive function. Science 2013.', 'pm'],
    ['Sweet E, Nandi A, Adam EK, McDade TW. The high price of debt: household financial debt and its impact on mental and physical health. Soc Sci Med 2013.', 'pm'],
    ['Thaler RH, Benartzi S. Save More Tomorrow: using behavioral economics to increase employee saving. J Polit Econ 2004.', 'gs']
  ];
  function how() {
    const link = ([t, w]) => { const q = encodeURIComponent(t.replace(/^[^.]+\.\s*/, '').replace(/\.\s*[^.]*\d{4}\.$/, '')); return w === 'pm' ? `https://pubmed.ncbi.nlm.nih.gov/?term=${q}` : `https://scholar.google.com/scholar?q=${q}`; };
    return `<div class="grid g-2"><section class="card"><div class="card-h"><h2>Why a secretary helps</h2></div><ul class="sx-how">
        <li><span><b>Open loops cost attention.</b> Unfinished tasks keep coming back to mind until there’s a plan for them. Writing down a specific plan, even without doing the task, stops most of the intrusions. That is why everything you capture gets a date, a place or the inbox.</span></li>
        <li><span><b>Offloading frees the mind.</b> Storing reminders outside your head (a list, a calendar) is a normal, effective strategy. The aim is one trusted place, which is why Myo pulls tasks, bills, appointments, medicines, habits and goals together.</span></li>
        <li><span><b>A list before bed.</b> In a sleep-lab study, writing a specific to-do list for tomorrow helped people fall asleep faster than writing about what they had already done. Myo offers it in the evening.</span></li>
        <li><span><b>We all underestimate.</b> People expect tasks to take less time than they do, even familiar ones (the planning fallacy). Myo adds a quarter to your estimates and warns when a day holds more than your room.</span></li>
        <li><span><b>Body first.</b> After short sleep, a low HRV or a high-stress day, Myo counts less room for tasks, and “Lighten today” moves flexible ones, never fixed dates or important ones.</span></li>
        <li><span><b>Batching.</b> Switching between kinds of task leaves attention behind on the last one, so Myo groups calls, errands, computer jobs and home jobs.</span></li>
        <li><span><b>Moved three times?</b> A task that keeps slipping is usually too big, unclear or unwanted. Myo flags it so you can make it smaller, ask for help or drop it.</span></li>
        <li><span><b>Habits on cues.</b> If-then plans tied to something you already do make new habits more likely; habits take weeks to months to feel automatic.</span></li>
        <li><span><b>Invisible work.</b> Anticipating, planning and remembering household needs is real work, and often falls to one person. Life admin can mark a job as shared or someone else’s.</span></li>
        <li><span><b>Money and bandwidth.</b> Money worries take up mental capacity and are linked with worse health. Seeing your fixed costs, a buffer and forgotten subscriptions in one place makes the picture smaller.</span></li></ul></section>
      <section class="card"><div class="card-h"><h2>What Myo does and doesn’t do</h2></div><ul class="sx-how">
        <li><span><b>Plain words, read on your device.</b> “Pay rent on the 1st of every month $1,200” becomes a monthly task with an amount. The reading is simple rules, not AI, and you can correct anything in the details.</span></li>
        <li><span><b>Tools, not research.</b> The urgent/important matrix and the two-minute rule are planning tools from productivity writing, not study findings; use them if they help.</span></li>
        <li><span><b>No financial, legal or tax advice.</b> Money shows your own numbers. For decisions about debt, taxes or investments, talk to a qualified professional.</span></li>
        <li><span><b>No bank connection.</b> Myo never asks for bank logins, account numbers, card numbers or passwords. A bank file you import is read in your browser; long numbers are masked and only the date, a short description and the amount are kept.</span></li>
        <li><span><b>Private.</b> Tasks, life admin, money and reviews stay on this device. They aren’t synced or sent to Myo AI, are in Download my data, and are removed by Delete my data. Habits are the ones on your Life page.</span></li>
        <li><span><b>Reminders.</b> Myo shows what’s due while it’s open; for alerts when it’s closed, add the calendar file from Life admin to your phone.</span></li></ul>
        <h3 class="cp-sub">Sources</h3><ol class="sx-src">${SOURCES.map((x) => `<li><a href="${link(x)}" target="_blank" rel="noopener noreferrer">${esc(x[0])}</a></li>`).join('')}</ol></section></div>`;
  }

  OS.register('secretary', {
    title: 'Life manager', icon: 'secretary',
    render(s) {
      const calm = OS.views.unload ? '<p class="small pf-link"><a href="#unload">Too much on your mind? Unload it, and see only what fits today</a></p>' : '';
      const d = read(), body = { today: todayTab, tasks: tasksTab, admin: adminTab, money: moneyTab, review: reviewTab, how }[X.tab](s, d);
      return `${OS.ui.head('Your personal secretary', 'Life manager', 'Tasks, bills, renewals, money and habits in one place, with a daily briefing from everything Myo knows, so you can stop carrying it all in your head. It stays on this device.')}${calm}
        <div class="seg kt-tabs" role="tablist" aria-label="Life manager">${TABS.map(([k, l]) => `<button role="tab" aria-selected="${X.tab === k}" data-act="sx-tab" data-t="${k}">${l}</button>`).join('')}</div>
        ${body}`;
    },
    mount(root) {
      const ins = [...root.querySelectorAll('.sx-q')], fns = ins.map((inp) => {
        const out = inp.closest('form').nextElementSibling, f = () => { const v = inp.value.trim(); if (out) out.textContent = v ? `Myo reads: ${parse(v).t} · ${describe(parse(v))}${parse(v).masked ? ' · a long number was hidden' : ''}` : 'Try “pay rent on the 1st of every month $1,200”, “call the dentist tomorrow at 10am” or “renew passport by March 1 !”.'; };
        inp.addEventListener('input', f); return [inp, f];
      });
      return () => fns.forEach(([inp, f]) => inp.removeEventListener('input', f));
    }
  });

  /* ── actions ── */
  const go = (t) => { X.tab = t; X.tip = ''; OS.render(); window.scrollTo({ top: 0 }); };
  OS.act('sx-tab', (el, e) => { if (e) e.preventDefault(); go(el.dataset.t); });
  OS.act('sx-cap', (f) => {
    const q = String(new FormData(f).get('q') || '').trim(); if (!q) return;
    const o = parse(q), x = mkTask(o);
    save((d) => { d.tasks = tasks(d).concat([x]).slice(-800); });
    OS.render(); OS.toast(`Added: ${x.t}${x.due ? ` · ${dueLbl(x.due)}` : ' · to the inbox'}${x.rep ? ` · ${repTxt(x.rep).toLowerCase()}` : ''}${o.masked ? ' (a long number was hidden)' : ''}`);
    const n = document.getElementById(f.querySelector('input').id); if (n) n.focus();
  });
  OS.act('sx-dump', (f) => {
    const lines = String(new FormData(f).get('lines') || '').split(/\r?\n/).map((l) => l.replace(/^[\s•*-]+/, '').trim()).filter(Boolean).slice(0, 60), tm = f.dataset.due === '1' ? plus(dayKey(), 1) : '';
    if (!lines.length) return;
    save((d) => { d.tasks = tasks(d).concat(lines.map((l) => { const o = parse(l); if (tm && !o.due) o.due = tm; return mkTask(o, tm ? {} : { inbox: !o.due }); })).slice(-800); });
    OS.render(); OS.toast(`${lines.length} added${tm ? ' for tomorrow' : ' to the inbox'}. Now let it go until then.`);
  });
  OS.act('sx-done', (el) => {
    let msg = 'Done';
    save((d) => {
      const x = tasks(d).find((y) => y.id === el.dataset.id); if (!x) return;
      const r = complete(x); msg = r === 'next' ? `Done. Next: ${dueLbl(x.due)}` : 'Done. One less thing to hold.';
      if (x.respId && r === 'done') { const rp = (d.resp || []).find((y) => y.id === x.respId); if (rp) { rp.off = dayKey(); msg = `Cancelled ${rp.n}${rp.amt != null && rp.rep ? `: about ${money(rp.amt * perMonth(rp.rep) * 12)} a year back` : ''}`; } }
    });
    OS.render(); OS.toast(msg);
  });
  OS.act('sx-undo', (el) => { save((d) => { const x = tasks(d).find((y) => y.id === el.dataset.id); if (x) { x.done = null; x.log = (x.log || []).slice(0, -1); } }); OS.render(); });
  OS.act('sx-star', (el) => { save((d) => { const x = tasks(d).find((y) => y.id === el.dataset.id); if (x) x.star = !x.star; }); OS.render(); });
  OS.act('sx-move', (el) => { save((d) => { const x = tasks(d).find((y) => y.id === el.dataset.id); if (!x) return; const was = x.due; x.due = plus(dayKey(), +el.dataset.n || 0); x.inbox = false; if (was && was <= dayKey() && x.due > was) x.moved = (x.moved || 0) + 1; }); OS.render(); });
  OS.act('sx-del', (el) => { if (!confirm('Delete this task?')) return; save((d) => { d.tasks = tasks(d).filter((y) => y.id !== el.dataset.id); }); OS.render(); });
  OS.act('sx-edit', (el) => { X.edit = el.dataset.id; X.tab = 'tasks'; OS.render(); const f = document.getElementById('sx-form'); if (f) { f.scrollIntoView({ block: 'start' }); const t = document.getElementById('sx-t'); if (t) t.focus(); } });
  OS.act('sx-edit-x', () => { X.edit = null; OS.render(); });
  OS.act('sx-save', (f) => {
    const fd = new FormData(f), g = (k, n) => String(fd.get(k) || '').trim().slice(0, n), t = mask(g('t', 120)); if (!t) return;
    const due = /^\d{4}-\d{2}-\d{2}$/.test(g('due', 10)) ? g('due', 10) : '', time = /^\d{2}:\d{2}$/.test(g('time', 5)) ? g('time', 5) : '';
    const v = { t, due, time, rep: anchor(repOf(g('rep', 4)), due), est: num(fd.get('est')) != null ? clamp(Math.round(num(fd.get('est'))), 1, 960) : null, area: g('area', 20), ctx: CTX.some((c) => c[0] === g('ctx', 12)) ? g('ctx', 12) : '', wait: g('wait', 40), amt: num(fd.get('amt')) != null ? r2(Math.abs(num(fd.get('amt')))) : null, imp: !!fd.get('imp'), hard: !!fd.get('hard'), note: mask(g('note', 200)) };
    v.inbox = !v.due && !v.ctx && !v.wait;
    save((d) => { const x = f.dataset.id && tasks(d).find((y) => y.id === f.dataset.id); if (x) Object.assign(x, v); else d.tasks = tasks(d).concat([{ ...mkTask({ t }), ...v }]).slice(-800); });
    X.edit = null; OS.render(); OS.toast(f.dataset.id ? 'Saved' : 'Task added');
  });
  OS.act('sx-ctx', (el) => { X.ctx = el.dataset.c; OS.render(); });
  OS.act('sx-view', (el) => { X.view = el.dataset.v; OS.render(); });
  OS.act('sx-room', (f) => { const fd = new FormData(f), g = (k) => clamp(Math.round((num(fd.get(k)) ?? 0) / 5) * 5, 0, 720); save((d) => { d.room = { wd: g('wd'), we: g('we') }; }); OS.render(); OS.toast('Saved'); });
  OS.act('sx-lighten', () => {
    const s = OS.state; let moved = [];
    save((d) => { moved = lighten(s, d).map((x) => `${x.t} → ${dueLbl(x.due)}`); });
    OS.render(); OS.toast(moved.length ? `Moved ${moved.length}: ${moved.slice(0, 3).join('; ')}${moved.length > 3 ? '…' : ''}` : 'Nothing flexible to move. Fixed-date and important tasks stay put.');
  });
  OS.act('sx-nudge', (el) => { save((d) => { const x = tasks(d).find((y) => y.id === el.dataset.id); if (x) d.tasks.push(mkTask({ t: `Follow up with ${x.wait}: ${x.t}`.slice(0, 120), due: dayKey(), ctx: 'calls', area: x.area })); }); OS.render(); OS.toast('Follow-up added for today'); });
  OS.act('sx-cue', (f) => { const c = String(new FormData(f).get('c') || '').trim().slice(0, 80); save((d) => { d.cue = d.cue || {}; if (c) d.cue[f.dataset.id] = c; else delete d.cue[f.dataset.id]; }); OS.render(); OS.toast('Cue saved'); });
  // life admin
  OS.act('sx-r-save', (f) => {
    const fd = new FormData(f), g = (k, n) => String(fd.get(k) || '').trim().slice(0, n), n = mask(g('n', 80)); if (!n) return;
    const next = /^\d{4}-\d{2}-\d{2}$/.test(g('next', 10)) ? g('next', 10) : '';
    const v = { n, kind: KINDS.some((x) => x[0] === g('kind', 10)) ? g('kind', 10) : 'other', next, rep: anchor(repOf(g('rep', 4)), next), amt: num(fd.get('amt')) != null ? r2(Math.abs(num(fd.get('amt')))) : null, who: WHO.some((w) => w[0] === g('who', 8)) ? g('who', 8) : 'me', lead: clamp(Math.round(num(fd.get('lead')) ?? 3), 0, 60), note: mask(g('note', 160)) };
    save((d) => { const r = f.dataset.id && (d.resp || []).find((y) => y.id === f.dataset.id); if (r) Object.assign(r, v); else d.resp = (d.resp || []).concat([{ id: uid(), ...v, log: [], at: new Date().toISOString() }]).slice(-400); });
    X.redit = null; OS.render(); OS.toast(f.dataset.id ? 'Saved' : `Added ${n}`);
  });
  OS.act('sx-r-done', (el) => { let msg = ''; save((d) => { const r = (d.resp || []).find((y) => y.id === el.dataset.id); if (!r) return; const w = paid(r); msg = w === 'next' ? `${r.n}: next due ${when(r.next)}` : `${r.n}: done`; }); OS.render(); OS.toast(msg); });
  OS.act('sx-r-date', (f) => { const v = String(new FormData(f).get('d') || ''); if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return; save((d) => { const r = (d.resp || []).find((y) => y.id === f.dataset.id); if (r) { r.next = v; r.rep = anchor(r.rep, v); } }); OS.render(); });
  OS.act('sx-r-edit', (el) => { X.redit = el.dataset.id; OS.render(); const f = document.getElementById('sx-rform'); if (f) { f.scrollIntoView({ block: 'start' }); const n = document.getElementById('sx-rn'); if (n) n.focus(); } });
  OS.act('sx-r-edit-x', () => { X.redit = null; OS.render(); });
  OS.act('sx-r-del', (el) => { if (!confirm('Delete this from Life admin?')) return; save((d) => { d.resp = (d.resp || []).filter((y) => y.id !== el.dataset.id); }); OS.render(); });
  OS.act('sx-starter', (f) => {
    const fd = new FormData(f), add = [];
    STARTER.forEach(([, L], gi) => L.forEach(([n, kind, rp], ii) => { if (fd.get(`s${gi}_${ii}`)) add.push({ id: uid(), n, kind, next: '', rep: repOf(rp), amt: null, who: 'me', lead: kind === 'renew' ? 30 : 3, note: '', log: [], at: new Date().toISOString() }); }));
    if (!add.length) { OS.toast('Tick the ones that apply to you first'); return; }
    save((d) => { const have = new Set((d.resp || []).filter((r) => !r.off).map((r) => r.n.toLowerCase())); d.resp = (d.resp || []).concat(add.filter((a) => !have.has(a.n.toLowerCase()))).slice(-400); });
    OS.render(); OS.toast(`${add.length} added. Give each its next date under “Needs a date”.`);
  });
  OS.act('sx-ics', () => {
    if (!OS.care) return;
    const d = read(), evs = [];
    // all-day items: a reminder "N days before" fires at 9:00 that day (the trigger counts back from midnight)
    resp(d).filter((r) => r.next).forEach((r) => evs.push({ d: r.next, title: `${r.n}${r.amt != null ? ` · ${money(r.amt, true)}` : ''}`, desc: `${kindName(r.kind)}${r.note ? ` · ${r.note}` : ''} · from Myo Life manager`, rrule: RRULE(r.rep), alarm: r.lead ? r.lead * 1440 - 540 : 0, uid: `sx-${r.id}` }));
    open(d).filter((x) => x.due).forEach((x) => evs.push({ d: x.due, time: x.time || '', dur: est(x), title: x.t, rrule: RRULE(x.rep), alarm: x.time ? 15 : 0, uid: `sx-${x.id}` }));
    const text = OS.care.ics(evs), dl = OS.caps && OS.caps.downloads;
    if (dl) { dl.save({ filename: 'myo-life-admin.ics', data: text }).then(() => OS.toast('Calendar file saved'), () => {}); return; }
    const url = URL.createObjectURL(new Blob([text], { type: 'text/calendar' })), a = document.createElement('a'); a.href = url; a.download = 'myo-life-admin.ics'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000);
    OS.toast(`Calendar file downloaded: ${evs.length} item${evs.length > 1 ? 's' : ''}. Open it to add them.`);
  });
  // money
  OS.act('sx-m-set', (f) => { const fd = new FormData(f), a = num(fd.get('income')), b = num(fd.get('savings')); save((d) => { d.money = { ...(d.money || {}), income: a != null ? Math.abs(a) : null, savings: b != null ? Math.abs(b) : null }; }); OS.render(); OS.toast('Saved on this device'); });
  OS.change('sx-used', (el) => { save((d) => { const r = (d.resp || []).find((y) => y.id === el.dataset.id); if (r) r.used = el.value || null; }); OS.render(); });
  OS.act('sx-cancel', (el) => {
    save((d) => { const r = (d.resp || []).find((y) => y.id === el.dataset.id); if (!r || r.cancel) return; r.cancel = true; const yr = r.amt != null && r.rep ? ` (about ${money(r.amt * perMonth(r.rep) * 12)} a year)` : ''; d.tasks = tasks(d).concat([mkTask({ t: `Cancel ${r.n}${yr}`, due: r.next && r.next > dayKey() ? plus(r.next, -1) : dayKey(), ctx: 'computer', area: 'money', imp: true }, { respId: r.id })]); });
    OS.render(); OS.toast('Added a task to cancel it before it renews');
  });
  OS.change('sx-csv', async (el) => {
    const file = el.files && el.files[0]; if (!file) return;
    if (file.size > 8 * 1024 * 1024) { X.tip = 'That file is over 8 MB. Export a shorter date range and try again.'; OS.render(); return; }
    let res; try { res = importCSV(await file.text()); } catch (e) { res = { err: 'Myo couldn’t read that file.' }; }
    if (res.err) { X.tip = res.err; OS.render(); return; }
    save((d) => { d.money = { ...(d.money || {}), tx: res.tx, flipped: res.flip, imported: dayKey() }; });
    X.tip = `Read ${res.tx.length} transactions on this device${res.flip ? '. Most amounts were positive, so Myo treated them as spending (a card statement?); flip them if that’s wrong.' : '.'}`;
    OS.render();
  });
  OS.act('sx-flip', () => { save((d) => { const M = d.money || {}; M.tx = (M.tx || []).map((x) => ({ ...x, amt: -x.amt, cat: catOf(x.desc, -x.amt) })); M.flipped = !M.flipped; d.money = M; }); OS.render(); });
  OS.act('sx-tx-x', () => { if (!confirm('Remove the imported transactions from this device?')) return; save((d) => { if (d.money) { delete d.money.tx; delete d.money.flipped; delete d.money.imported; } }); X.tip = ''; OS.render(); });
  OS.act('sx-rec-add', (el) => {
    let nm = '';
    save((d) => { const c = recurring(d).find((x) => x.k === el.dataset.k); if (!c) return; nm = c.name; d.resp = (d.resp || []).concat([{ id: uid(), n: c.name, kind: c.kind, next: c.next < dayKey() ? (() => { let n = c.next; while (n < dayKey()) n = step(n, c.rep); return n; })() : c.next, rep: c.rep, amt: c.amt, who: 'me', lead: 3, note: 'From your bank file', log: [], at: new Date().toISOString() }]); });
    OS.render(); if (nm) OS.toast(`Added ${nm} to Life admin`);
  });
  OS.act('sx-rec-x', (el) => { save((d) => { d.money = d.money || {}; d.money.dismiss = (d.money.dismiss || []).concat([el.dataset.k]).slice(-200); }); OS.render(); });
  // review
  OS.change('sx-step', (el) => { save((d) => { const w = weekOf(dayKey()); if (!d.review || d.review.w !== w) d.review = { ...(d.review || {}), w, steps: {} }; d.review.steps[el.dataset.i] = el.checked; }); OS.render(); });
  OS.act('sx-focus', (f) => { const fd = new FormData(f), ids = [...fd.keys()].filter((k) => k.startsWith('f_')).map((k) => k.slice(2)).slice(0, 3); save((d) => { d.focus = { w: weekOf(dayKey()), ids }; }); OS.render(); OS.toast(ids.length ? `Focus set: ${ids.length} for this week` : 'Focus cleared'); });
  OS.act('sx-review-done', () => { save((d) => { d.review = { ...(d.review || {}), last: dayKey() }; }); OS.render(); OS.toast('Review done. Your list can be trusted again.'); });

  OS.secretary = {
    read, parse, mkTask, complete, score, body, areaName, edit: save,   // Unload (js/unload.js) works on the same task list
    // plain words in, a task out (the Twin secretary captures with this)
    capture(q) {
      const o = parse(q), x = mkTask(o); if (!x.t) return null;
      save((d) => { d.tasks = tasks(d).concat([x]).slice(-800); });
      return { t: x.t, due: x.due ? dueLbl(x.due) : '', time: x.time || '', rep: x.rep ? repTxt(x.rep).toLowerCase() : '', amt: x.amt, masked: o.masked };
    },
    // the top open tasks right now: overdue and today first, then by importance (titles and due labels only)
    next(n = 3) {
      const k = dayKey(); return open(read()).filter((x) => !x.wait && !x.inbox).sort((a, b) => score(b, k) - score(a, k)).slice(0, n).map((x) => ({ t: x.t, due: x.due ? dueLbl(x.due) : '', late: !!x.due && x.due < k }));
    },
    status(s) {
      const d = read(), T = open(d); if (!T.length && !resp(d).length) return ['Tasks, bills and life admin', 'muted'];
      const L = load(s, d), late = L.late.length + L.rlate.length;
      return [late ? `${late} overdue · ${L.today.length} due today` : L.today.length ? `${L.today.length} due today · load ${L.band[0].toLowerCase()}` : `Nothing due today · ${T.length} open`, late ? 'warn' : L.band[1] === 'bad' ? 'warn' : 'good'];
    },
    // dated items for the Care calendar
    calendar() {
      const d = read(), out = [];
      open(d).forEach((x) => { if (x.due) out.push({ d: x.due, title: x.t, cat: 'Task', time: x.time || undefined }); });
      resp(d).forEach((r) => occur(r, 120).forEach((k) => out.push({ d: k, title: `${r.n}${r.amt != null ? ` · ${money(r.amt, true)}` : ''}`, cat: r.kind === 'bill' || r.kind === 'sub' ? 'Bill' : 'Life admin' })));
      return out;
    }
  };
})();
