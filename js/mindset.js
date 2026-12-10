/* ═══ MYO — MINDSET TRAINING: change the beliefs and habits that hold you back, with methods that have evidence ═══
   Today    · a short daily rep on one belief: how true it feels (0–100) and how sure you are of today's step, one
              exercise (test the evidence, a believable reframe, values, rehearse the steps, an if-then plan, one small
              approach step, rethink the situation, best possible self, expressive writing, effort and growth, kind
              self-talk), the smallest real step for today, then how true it feels now. Next day Myo asks whether the
              step happened: actions count more than ratings
   Plan     · a start check (Myo's own questions, not a validated test) that points the plan at where you feel stuck,
              suggested exercises per area, and an eight-week course with one focus a week
   Progress · reps, steps done, belief strength over time, start-check retakes, and an honest note on self-ratings
   Science  · what "rewiring" means, each method graded by its evidence, what does not hold up (brain-training games,
              big growth-mindset claims, testimonials and member surveys), how long habits take, what Myo won't do
   Privacy: beliefs, notes, plans and the start check stay on this device (localStorage "myo-mindset"); they are in
   "Download my data" and removed by "Delete my data". Myo AI gets numbers only (reps, steps done, average change in
   belief strength, course week), never the words or the start check. Not therapy and not a crisis service: a
   hopeless or can't-cope answer points to Mind and crisis lines at once. No promises of money, weight or
   "unstoppable" results. */
(function () {
  'use strict';
  const { esc, icon, dayKey, addDays, uid } = OS;
  const KEY = 'myo-mindset';
  let MEM = null;
  const read = () => { if (MEM) return MEM; try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { return {}; } };
  const write = (d) => { try { localStorage.setItem(KEY, JSON.stringify(d)); MEM = null; } catch { MEM = d; } };
  const id = () => (typeof uid === 'function' ? uid() : `m${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`);
  function data() {
    const d = read();
    d.beliefs = Array.isArray(d.beliefs) ? d.beliefs.filter((b) => b && b.id && typeof b.text === 'string') : [];
    d.reps = Array.isArray(d.reps) ? d.reps.filter((r) => r && typeof r.d === 'string' && EX[r.ex]) : [];
    d.checks = Array.isArray(d.checks) ? d.checks.filter((c) => c && typeof c.d === 'string' && c.a) : [];
    d.prefs = Object.assign({ weekGoal: 5 }, d.prefs || {});
    return d;
  }
  const save = (fn) => { const d = data(); fn(d); d.reps = d.reps.slice(-600); d.checks = d.checks.slice(-24); write(d); };

  /* ── sources: [title, PMID or URL, short label] ── */
  const SRC = {
    hofm: ['The efficacy of cognitive behavioral therapy: a review of meta-analyses', 23459093, 'Hofmann 2012'],
    carp: ['Cognitive behavioral therapy for anxiety and related disorders: a meta-analysis of randomized placebo-controlled trials', 29451967, 'Carpenter 2018'],
    wood: ['Positive self-statements: power for some, peril for others', 19493324, 'Wood 2009'],
    cohen: ['The psychology of change: self-affirmation and social psychological intervention', 24405362, 'Cohen 2014'],
    epton: ['The impact of self-affirmation on health-behavior change: a meta-analysis', 25133846, 'Epton 2015'],
    taylor: ['Harnessing the imagination: mental simulation, self-regulation, and coping', 9572006, 'Taylor 1998'],
    wang: ['A meta-analysis of the effects of mental contrasting with implementation intentions on goal attainment', 34054628, 'Wang 2021'],
    webb: ['Dealing with feeling: a meta-analysis of the effectiveness of strategies derived from the process model of emotion regulation', 22582737, 'Webb 2012'],
    carrillo: ['Effects of the Best Possible Self intervention: a systematic review and meta-analysis', 31545815, 'Carrillo 2019'],
    fratt: ['Experimental disclosure and its moderators: a meta-analysis', 17073523, 'Frattaroli 2006'],
    kirby: ['A meta-analysis of compassion-based interventions: current state of knowledge and future directions', 29029675, 'Kirby 2017'],
    sisk: ['To what extent and under which circumstances are growth mind-sets important to academic achievement? Two meta-analyses', 29505339, 'Sisk 2018'],
    yeager: ['A national experiment reveals where a growth mindset improves achievement', 31391586, 'Yeager 2019'],
    burn: ['A systematic review and meta-analysis of growth mindset interventions: for whom, how, and why might such interventions work?', 36227318, 'Burnette 2023'],
    simons: ['Do "brain-training" programs work?', 27697851, 'Simons 2016'],
    sala: ['Does far transfer exist? Negative evidence from chess, music, and working memory training', 29276344, 'Sala 2017'],
    gobet: ['Cognitive training: a field in search of a phenomenon', 35939827, 'Gobet 2023'],
    drag: ['Neuroplasticity: changes in grey matter induced by training', 14737157, 'Draganski 2004'],
    bandura: ['Self-efficacy: toward a unifying theory of behavioral change', 847061, 'Bandura 1977'],
    steel: ['The nature of procrastination: a meta-analytic and theoretical review of quintessential self-regulatory failure', 17201571, 'Steel 2007'],
    lally: ['How are habits formed: modelling habit formation in the real world (Eur J Soc Psychol)', 'https://doi.org/10.1002/ejsp.674', 'Lally 2010']
  };
  const href = (k) => (typeof SRC[k][1] === 'string' ? SRC[k][1] : `https://pubmed.ncbi.nlm.nih.gov/${SRC[k][1]}/`);
  const cite = (keys) => ` <span class="pr-cite">(${keys.map((k) => `<a href="${href(k)}" target="_blank" rel="noopener">${esc(SRC[k][2])}</a>`).join('; ')})</span>`;

  /* ── areas and the start check (Myo's own wording, not a validated scale) ── */
  const AREAS = {
    confidence: ['Self-doubt', 'Self-doubt stops me from going for things I want.', ['test', 'reframe', 'approach']],
    delay: ['Putting things off', 'I put off important things until the last minute.', ['ifthen', 'rehearse', 'test']],
    stress: ['Stress and overwhelm', 'Stress takes over my day.', ['reappraise', 'compassion', 'write']],
    fear: ['Avoiding what scares me', 'I avoid things that make me anxious, even when they matter to me.', ['approach', 'test', 'rehearse']],
    habits: ['Habits that don\'t stick', 'New habits fall apart within a couple of weeks.', ['ifthen', 'rehearse', 'values']],
    selftalk: ['Harsh self-talk', 'I talk to myself more harshly than I would to a friend.', ['compassion', 'reframe', 'test']],
    health: ['Health habits', 'I know what would help my health but don\'t do it.', ['ifthen', 'values', 'rehearse']],
    work: ['Work and money worries', 'Worry about work or money crowds out other things.', ['reappraise', 'write', 'ifthen']]
  };
  const DISTRESS = 'Lately I\'ve felt hopeless or that I can\'t cope.';
  const SCALE = ['Not at all', 'A little', 'Somewhat', 'Quite a lot', 'Very much'];

  /* ── the exercises. f: fields [key, label, kind]; t: timer seconds ── */
  const EX = {
    test: { n: 'Test the evidence', min: 6, g: 'Strong as part of CBT', what: 'Write the thought, then the evidence for it and against it, as a fair judge would, and a fairer way to see it.', why: 'Weighing the evidence for a thought is the core of cognitive behavioural therapy, which has strong trial support for anxiety and depression.', src: ['hofm', 'carp'],
      f: [['for', 'Evidence that it is true', 'area'], ['against', 'Evidence that it is not the whole truth', 'area'], ['fair', 'A fairer way to see it', 'text']] },
    reframe: { n: 'A believable reframe', min: 4, g: 'Moderate', what: 'Swap the belief for a statement that is specific and that you can actually believe, not a slogan.', why: 'Big positive statements can backfire for people with low self-esteem, because they clash with what they believe; believable, specific ones avoid that.', src: ['wood'],
      f: [['alt', 'Your new statement, in words you believe', 'text']] },
    values: { n: 'Values check', min: 5, g: 'Small, varies between studies', what: 'Pick a value that matters to you and write a few sentences about a time you acted on it.', why: 'Reflecting on values can make people more open to change and less defensive, with small effects that vary between studies.', src: ['cohen', 'epton'],
      f: [['value', 'The value', 'value'], ['story', 'A time you acted on it', 'area']] },
    rehearse: { n: 'Rehearse the steps', min: 3, g: 'Moderate', what: 'Close your eyes for a minute and picture doing the steps: where you are, what you do first, what gets in the way and how you handle it. Picture the process, not the trophy.', why: 'Imagining the steps helped people plan and act more than imagining the result, which can sap the drive to act.', src: ['taylor'],
      f: [['where', 'Where and when', 'text'], ['first', 'The first thing you will do', 'text']], t: 60 },
    ifthen: { n: 'If-then plan', min: 3, g: 'Moderate to strong', what: 'Name the wish and the main inner obstacle, then decide in advance: "If [situation], then I will [action]."', why: 'Mental contrasting with if-then plans improved goal attainment across many trials.', src: ['wang'],
      f: [['obstacle', 'The obstacle inside you', 'text'], ['if', 'If…', 'text'], ['then', '…then I will', 'text']] },
    approach: { n: 'One small approach step', min: 5, g: 'Strong as part of CBT', what: 'Choose the smallest version of something you avoid that still matters, do it today, and stay with it until the fear starts to fall.', why: 'Gradual, repeated approach is how exposure-based treatment reduces fear, one of the best-supported methods in psychology.', src: ['carp'],
      f: [['fear', 'How scary does it feel now? 0–10', 'n10']] },
    reappraise: { n: 'Rethink the situation', min: 4, g: 'Moderate', what: 'Write what happened, then another way to see it: what else could it mean, what would you tell a friend, how will it look in a year?', why: 'Changing how a situation is appraised helps feelings more than pushing them down.', src: ['webb'],
      f: [['what', 'What happened', 'text'], ['angle', 'Another way to see it', 'area']] },
    compassion: { n: 'Kind self-talk', min: 4, g: 'Moderate', what: 'Write what you would say to a good friend in the same spot: that it is hard, that others struggle with it too, and what would help right now.', why: 'Compassion-based programmes improved well-being and reduced distress across trials, though many were small.', src: ['kirby'],
      f: [['kind', 'What you would say to a friend', 'area']] },
    bestself: { n: 'Best possible self', min: 10, g: 'Small to moderate', what: 'Write for 10 minutes about a future in which things have gone as well as they realistically could, then note one step toward it.', why: 'Raised optimism and positive mood in a meta-analysis of trials.', src: ['carrillo'],
      f: [['future', 'Your best realistic future', 'area']], t: 600 },
    write: { n: 'Expressive writing', min: 15, g: 'Small', what: 'Write freely for 15 minutes about a worry or a hard event, for yourself only. Don\'t edit.', why: 'Small benefits on average across many studies.', src: ['fratt'],
      f: [['free', 'Write here (stays on this device)', 'area']], t: 900, noStep: true },
    growth: { n: 'Effort and growth', min: 5, g: 'Small, for some people', what: 'Read how abilities grow with practice and strategy, then write about one ability of yours that grew and what made it grow.', why: 'Growth-mindset programmes have small effects on average, larger for people facing setbacks.', src: ['sisk', 'yeager', 'burn'],
      f: [['grew', 'An ability that grew, and what grew it', 'area']] }
  };
  const VALUES = ['Family', 'Health', 'Honesty', 'Learning', 'Courage', 'Kindness', 'Craft', 'Freedom', 'Faith', 'Friendship', 'Fairness', 'Creativity'];
  const COURSE = [
    ['Name it', 'Write down one to three beliefs that hold you back and rate how true each feels.', 'test'],
    ['Test the evidence', 'Weigh each belief like a fair judge.', 'test'],
    ['Believable reframes', 'Swap slogans for statements you can believe.', 'reframe'],
    ['Values', 'Tie the change to what matters to you.', 'values'],
    ['Rehearse the steps', 'Picture the process, not the trophy.', 'rehearse'],
    ['If-then plans', 'Decide in advance what you will do when the obstacle shows up.', 'ifthen'],
    ['Face one avoided thing', 'Small, repeated approach steps.', 'approach'],
    ['Keep it going', 'Look at what worked, keep two exercises and a weekly goal.', null]
  ];
  // wording check for reframes: hype and absolutes tend to backfire
  const HYPE = /\b(always|never|perfect(ly)?|unstoppable|limitless|billion(aire)?|millionaire|rich|everyone|nothing can|100%|best in the world|fearless|no matter what)\b/i;

  const MS = { tab: 'today', ex: null, bid: null, before: 60, eff: 60, after: null, fields: {}, timer: null, newBelief: false, check: null };
  const TABS = [['today', 'Today'], ['plan', 'Plan'], ['progress', 'Progress'], ['science', 'The science']];

  /* ── helpers ── */
  const since = (n) => dayKey(addDays(new Date(), -n + 1));
  const courseWeek = (d) => { if (!d.prefs.course) return null; const w = Math.floor((new Date(`${dayKey()}T12:00:00`) - new Date(`${d.prefs.course}T12:00:00`)) / (7 * 864e5)) + 1; return w >= 1 && w <= 8 ? w : w > 8 ? 9 : null; };
  const lastCheck = (d) => d.checks[d.checks.length - 1] || null;
  function topAreas(c) { if (!c) return []; return Object.keys(AREAS).filter((k) => Number.isFinite(c.a[k])).sort((a, b) => c.a[b] - c.a[a]).filter((k) => c.a[k] >= 3).slice(0, 3); }
  function suggest(d) {
    const w = courseWeek(d); if (w && w <= 7) return COURSE[w - 1][2];
    const top = topAreas(lastCheck(d)), recent = d.reps.slice(-3).map((r) => r.ex);
    const pool = top.length ? top.flatMap((k) => AREAS[k][2]) : ['test', 'ifthen', 'reframe', 'rehearse'];
    return pool.find((e) => !recent.includes(e)) || pool[0];
  }
  const pending = (d) => d.reps.filter((r) => r.step && r.done == null && r.d < dayKey()).slice(-5);
  function stats(d) {
    const wk = d.reps.filter((r) => r.d >= since(7)), withStep = d.reps.filter((r) => r.step && r.done != null);
    const done = withStep.filter((r) => r.done === 'yes').length, part = withStep.filter((r) => r.done === 'part').length;
    const ch = d.reps.filter((r) => Number.isFinite(r.before) && Number.isFinite(r.after)).map((r) => r.before - r.after);
    let streak = 0; for (let i = 0; i < 400; i++) { const k = dayKey(addDays(new Date(), -i)); if (d.reps.some((r) => r.d === k)) streak++; else if (i) break; }
    return { week: wk.length, total: d.reps.length, steps: withStep.length, done, part, donePct: withStep.length ? Math.round((done + part * 0.5) / withStep.length * 100) : null, avgDrop: ch.length ? ch.reduce((a, b) => a + b, 0) / ch.length : null, streak };
  }
  function beliefTrend(d, b) {
    const rs = d.reps.filter((r) => r.bid === b.id && Number.isFinite(r.before)), first = rs[0], last = rs[rs.length - 1];
    if (!first) return null;
    return { first: first.before, now: Number.isFinite(last.after) ? last.after : last.before, n: rs.length, pts: rs.map((r) => [r.d, Number.isFinite(r.after) ? r.after : r.before]) };
  }
  const crisisBar = () => `<div class="mind-crisis" role="note"><b>In crisis or thinking about suicide?</b> Call or text <a href="tel:988">988</a> (US Suicide &amp; Crisis Lifeline), or call your local emergency number. Outside the US, find a helpline at <a href="https://findahelpline.com" target="_blank" rel="noopener">findahelpline.com</a>.</div>`;

  /* ── today ── */
  function slider(key, label, val, max = 100) {
    return `<label class="ms-range"><span>${esc(label)} <b class="num" id="ms-${key}-v">${val == null ? '–' : val}</b></span><input type="range" min="0" max="${max}" step="${max === 10 ? 1 : 5}" value="${val == null ? Math.round(max / 2) : val}" data-ms="${key}" aria-label="${esc(label)}"></label>`;
  }
  function field([k, label, kind]) {
    const v = MS.fields[k] || '';
    if (kind === 'area') return `<label class="field"><span>${esc(label)}</span><textarea rows="3" data-msf="${k}" maxlength="2000">${esc(v)}</textarea></label>`;
    if (kind === 'value') return `<div class="pr-opt"><span class="fine">${esc(label)}</span><div class="pr-chips" role="group" aria-label="${esc(label)}">${VALUES.map((x) => `<button type="button" aria-pressed="${v === x}" data-act="ms-val" data-v="${x}">${x}</button>`).join('')}</div></div>`;
    if (kind === 'n10') return slider(`f-${k}`, label, Number.isFinite(+v) && v !== '' ? +v : null, 10);
    return `<label class="field"><span>${esc(label)}</span><input type="text" data-msf="${k}" maxlength="240" value="${esc(v)}"></label>`;
  }
  function todayTab(s) {
    const d = data(), st = stats(d), pend = pending(d), beliefs = d.beliefs.filter((b) => !b.archived), w = courseWeek(d);
    if (!MS.ex) MS.ex = suggest(d);
    if (!MS.bid || !beliefs.some((b) => b.id === MS.bid)) MS.bid = beliefs.length ? beliefs[beliefs.length - 1].id : null;
    const E = EX[MS.ex], b = beliefs.find((x) => x.id === MS.bid), doneToday = d.reps.filter((r) => r.d === dayKey()).length;
    const lc = lastCheck(d), distress = lc && lc.distress >= 4 && lc.d >= since(14);
    return `${distress ? `<section class="card ms-support"><h3 style="margin-top:0">You said you have been feeling hopeless or unable to cope</h3><p>That deserves real support, not just exercises. The Mind page has check-ins and ways to find help, and a doctor or therapist can help a lot.</p>${crisisBar()}<button class="btn ghost" data-act="ms-go" data-to="mind">${icon('mind', 14)} Open Mind</button></section>` : ''}
      ${pend.length ? `<section class="card"><h3 class="pr-h" style="margin-top:0">Did your step happen?</h3><ul class="ms-pend">${pend.map((r) => `<li><span><b>${esc(r.d)}</b> ${esc(r.step)}</span><span class="pr-chips"><button type="button" data-act="ms-done" data-id="${r.id}" data-v="yes">Yes</button><button type="button" data-act="ms-done" data-id="${r.id}" data-v="part">Partly</button><button type="button" data-act="ms-done" data-id="${r.id}" data-v="no">Not yet</button></span></li>`).join('')}</ul><p class="fine">What you do changes beliefs more than what you rate. Confidence grows mostly from doing.${cite(['bandura'])}</p></section>` : ''}
      <section class="card">
        <h3 class="pr-h" style="margin-top:0">${doneToday ? `Another rep today (${doneToday} done)` : 'Today\'s rep'} <span class="muted" style="font-weight:400">${w && w <= 8 ? `· course week ${w}: ${esc(COURSE[w - 1][0])}` : ''}</span></h3>
        ${!beliefs.length || MS.newBelief ? `<div class="ms-new"><p class="fine">Start with one thought that holds you back, in your own words: "I'm not someone who…", "If I try I'll…", "I always…".</p>
            <label class="field"><span>Area</span><select id="ms-area">${Object.entries(AREAS).map(([k, a]) => `<option value="${k}"${topAreas(lc)[0] === k ? ' selected' : ''}>${esc(a[0])}</option>`).join('')}</select></label>
            <label class="field"><span>The thought</span><input type="text" id="ms-belief" maxlength="240" placeholder="I'm just not a disciplined person"></label>
            <div class="pr-chips"><button type="button" data-act="ms-add">${icon('plus', 14)} Add it</button>${beliefs.length ? '<button type="button" data-act="ms-new-x">Cancel</button>' : ''}</div></div>`
          : `<div class="ms-row"><label class="field"><span>Working on</span><select data-change="ms-bid">${beliefs.map((x) => `<option value="${x.id}"${x.id === MS.bid ? ' selected' : ''}>${esc(x.text)}</option>`).join('')}</select></label><button type="button" class="btn ghost sm" data-act="ms-new">${icon('plus', 13)} New thought</button></div>
          ${b && b.alt ? `<p class="fine">Your reframe: "${esc(b.alt)}"</p>` : ''}
          <div class="pr-opt"><span class="fine">Exercise${MS.ex === suggest(d) ? ' (suggested)' : ''}</span><div class="pr-chips" role="group" aria-label="Exercise">${Object.entries(EX).map(([k, x]) => `<button type="button" aria-pressed="${MS.ex === k}" data-act="ms-ex" data-k="${k}">${esc(x.n)}</button>`).join('')}</div></div>
          <div class="ms-ex"><h3 style="margin:0 0 4px">${esc(E.n)} <span class="pill muted">${E.min} min</span></h3><p style="margin:0 0 4px">${esc(E.what)}</p><p class="fine" style="margin:0 0 10px">${esc(E.why)}${cite(E.src)} Evidence: ${esc(E.g)}.</p></div>
          <form data-submit="ms-save" class="ms-form">
            ${slider('before', 'How true does the thought feel right now? (0–100)', MS.before)}
            ${E.f.map(field).join('')}
            ${MS.ex === 'reframe' ? `<p class="fine" id="ms-hype" aria-live="polite">${HYPE.test(MS.fields.alt || '') ? 'Words like "always", "never" or "unstoppable" tend to backfire. Try "I\'m learning to…" or "I can… when I…".' : 'Specific and believable beats big and shiny.'}</p>` : ''}
            ${E.t ? `<div class="ms-timer"><button type="button" class="btn ghost" data-act="ms-timer" data-t="${E.t}">${icon(MS.timer ? 'pause' : 'play', 14)} <span id="ms-timer-l">${MS.timer ? 'Stop' : `Start ${E.t >= 120 ? `${E.t / 60} minutes` : `${E.t} seconds`}`}</span></button> <b class="num" id="ms-clock">${MS.timer ? '' : ''}</b></div>` : ''}
            ${E.noStep ? '' : `<label class="field"><span>The smallest real step you will take today</span><input type="text" data-msf="step" maxlength="200" value="${esc(MS.fields.step || '')}" placeholder="Send the one email I've been avoiding"></label>
            ${slider('eff', 'How sure are you that you will do it? (0–100)', MS.eff)}`}
            ${slider('after', 'How true does the thought feel now? (0–100)', MS.after)}
            <div class="pr-chips"><button class="btn" type="submit">${icon('check', 14)} Save this rep</button></div>
          </form>`}
      </section>
      <p class="fine">Not therapy. If a belief is tied to trauma, depression or anxiety that is hard to live with, a therapist trained in CBT is the best-supported route.${cite(['hofm'])}</p>`;
  }

  /* ── plan ── */
  function planTab() {
    const d = data(), lc = lastCheck(d), top = topAreas(lc), w = courseWeek(d), C = MS.check;
    return `<section class="card"><h3 class="pr-h" style="margin-top:0">Start check</h3>
        <p class="fine">Nine of Myo's own questions, not a validated test. They point the plan at where you feel stuck. Retake it each month to compare. Answers stay on this device.</p>
        ${C ? `<form data-submit="ms-check" class="ms-check">${Object.entries(AREAS).map(([k, a]) => `<fieldset class="pr-rate"><legend>${esc(a[1])}</legend><div class="pr-chips">${SCALE.map((l, i) => `<button type="button" aria-pressed="${C[k] === i + 1}" data-act="ms-ans" data-k="${k}" data-v="${i + 1}">${l}</button>`).join('')}</div></fieldset>`).join('')}
            <fieldset class="pr-rate"><legend>${esc(DISTRESS)}</legend><div class="pr-chips">${SCALE.map((l, i) => `<button type="button" aria-pressed="${C.distress === i + 1}" data-act="ms-ans" data-k="distress" data-v="${i + 1}">${l}</button>`).join('')}</div></fieldset>
            <div class="pr-chips"><button class="btn" type="submit">Save my answers</button><button type="button" data-act="ms-check-x">Cancel</button></div></form>`
          : `${lc ? `<p>Last taken ${esc(lc.d)}. ${top.length ? `Where you feel most stuck: <b>${top.map((k) => esc(AREAS[k][0].toLowerCase())).join(', ')}</b>.` : 'No area stood out.'}</p>` : ''}<button class="btn${lc ? ' ghost' : ''}" data-act="ms-check-go">${lc ? 'Retake the start check' : 'Take the start check'}</button>`}
      </section>
      ${top.length ? `<div class="pr-grid">${top.map((k) => `<section class="card"><h3 style="margin-top:0">${esc(AREAS[k][0])}</h3><ul class="ms-sug">${AREAS[k][2].map((e) => `<li><button type="button" class="ms-link" data-act="ms-try" data-k="${e}">${esc(EX[e].n)}</button> <span class="fine">${EX[e].min} min · ${esc(EX[e].g)}</span></li>`).join('')}</ul>${k === 'habits' ? `<p class="fine">New habits took a median of about 66 days to feel automatic in one study, from 18 to 254.${cite(['lally'])}</p>` : k === 'delay' ? `<p class="fine">Putting things off is tied most to impulsiveness and to how unpleasant the task feels, so make the first step tiny and specific.${cite(['steel'])}</p>` : k === 'stress' ? '<p class="fine">Breathing and meditation help here too: see Mind-body practice.</p>' : ''}</section>`).join('')}</div>` : ''}
      <section class="card"><h3 class="pr-h" style="margin-top:0">Eight-week course</h3>
        <p class="fine">One focus a week, a rep most days. ${w ? (w > 8 ? 'Finished. Keep the two exercises that worked best.' : `You're in week ${w}.`) : 'Start it whenever you like.'}</p>
        <ol class="pr-weeks">${COURSE.map(([t, x, e], i) => `<li class="${w === i + 1 ? 'on' : ''}"><span class="num">Week ${i + 1}</span><span><b>${esc(t)}</b> ${esc(x)}${e ? ` <span class="fine">· ${esc(EX[e].n)}</span>` : ''}</span></li>`).join('')}</ol>
        <div class="pr-chips">${d.prefs.course ? '<button type="button" data-act="ms-course" data-v="0">Stop the course</button>' : '<button type="button" data-act="ms-course" data-v="1">Start the course today</button>'}
          <span class="fine" style="align-self:center">Weekly goal</span>${[3, 5, 7].map((n) => `<button type="button" aria-pressed="${d.prefs.weekGoal === n}" data-act="ms-goal" data-v="${n}">${n} reps</button>`).join('')}</div>
      </section>`;
  }

  /* ── progress ── */
  function spark(pts) {
    if (pts.length < 2) return '';
    const W = 160, H = 36, xs = (i) => 4 + i / (pts.length - 1) * (W - 8), ys = (v) => H - 4 - v / 100 * (H - 8);
    return `<svg class="ms-spark" viewBox="0 0 ${W} ${H}" role="img" aria-label="How true it felt, from ${pts[0][1]} to ${pts[pts.length - 1][1]} out of 100"><path class="br-line" d="${pts.map((p, i) => `${i ? 'L' : 'M'}${xs(i).toFixed(1)} ${ys(p[1]).toFixed(1)}`).join('')}"/><circle class="br-peak" cx="${xs(pts.length - 1).toFixed(1)}" cy="${ys(pts[pts.length - 1][1]).toFixed(1)}" r="3"/></svg>`;
  }
  function progressTab() {
    const d = data(), st = stats(d), first = d.checks[0], last = lastCheck(d);
    const days = Array.from({ length: 14 }, (_, i) => { const k = dayKey(addDays(new Date(), i - 13)); return [k, d.reps.filter((r) => r.d === k).length]; }), mx = Math.max(1, ...days.map((x) => x[1]));
    return `<div class="br-tiles">
        <div class="hstat"><span>All reps</span><b class="num">${st.total}</b></div><div class="hstat"><span>Thoughts worked on</span><b class="num">${d.beliefs.length}</b></div><div class="hstat"><span>Change per rep</span><b class="num">${st.avgDrop == null ? '–' : `${st.avgDrop >= 0 ? '−' : '+'}${Math.abs(st.avgDrop).toFixed(0)} pts`}</b></div></div>
      <section class="card"><h3 class="pr-h" style="margin-top:0">Reps, last 14 days</h3>
        <div class="pr-days" role="img" aria-label="Reps per day for the last 14 days">${days.map(([k, n]) => `<div class="pr-day" title="${k}: ${n} rep${n === 1 ? '' : 's'}"><div class="pr-day-bar"><i style="height:${Math.round(n / mx * 100)}%"></i></div><span class="fine">${k.slice(8)}</span></div>`).join('')}</div></section>
      <section class="card"><h3 class="pr-h" style="margin-top:0">How true each thought feels</h3>
        ${d.beliefs.length ? `<ul class="ms-beliefs">${d.beliefs.map((b) => { const t = beliefTrend(d, b); return `<li${b.archived ? ' class="muted"' : ''}><div><b>${esc(b.text)}</b> <span class="fine">${esc((AREAS[b.area] || ['Other'])[0])}${b.archived ? ' · put aside' : ''}</span>${b.alt ? `<br><span class="fine">Reframe: "${esc(b.alt)}"</span>` : ''}</div><div class="ms-trend">${t ? `${spark(t.pts)}<span class="num">${t.first} → ${t.now}</span><span class="fine">${t.n} rep${t.n === 1 ? '' : 's'}</span>` : '<span class="fine">No reps yet</span>'}</div><button type="button" class="btn ghost sm" data-act="ms-arch" data-id="${b.id}">${b.archived ? 'Bring back' : 'Put aside'}</button></li>`; }).join('')}</ul>` : '<p class="fine">No thoughts named yet. Start on the Today tab.</p>'}
      </section>
      ${first && last && first !== last ? `<section class="card"><h3 class="pr-h" style="margin-top:0">Start check: ${esc(first.d)} against ${esc(last.d)}</h3><table class="br-tab"><thead><tr><th scope="col">Area</th><th scope="col">Then</th><th scope="col">Now</th></tr></thead><tbody>${Object.entries(AREAS).map(([k, a]) => `<tr><th scope="row">${esc(a[0])}</th><td>${first.a[k] ? esc(SCALE[first.a[k] - 1]) : '–'}</td><td>${last.a[k] ? esc(SCALE[last.a[k] - 1]) : '–'}</td></tr>`).join('')}</tbody></table></section>` : ''}
      <section class="card"><h3 class="pr-h" style="margin-top:0">Is it working for you?</h3>
        ${st.total < 6 ? '<p>Give it at least six reps over two weeks before judging.</p>' : `<p>${st.avgDrop != null && st.avgDrop >= 5 ? `Within a rep, the thought feels about ${st.avgDrop.toFixed(0)} points less true on average.` : 'Ratings are not moving much within a rep yet.'} ${st.donePct != null ? `You did ${st.donePct >= 60 ? 'most' : st.donePct >= 30 ? 'some' : 'few'} of the steps you planned.` : ''}</p>`}
        <p class="fine">Self-ratings drift down when people expect them to, so the stronger sign is what you actually did: steps taken, things no longer avoided. The "Does it work?" check in Insights can test mindset training against mood and stress.</p>
        ${d.reps.length || d.beliefs.length ? '<button type="button" class="btn ghost danger sm" data-act="ms-clear">Clear mindset data on this device</button>' : ''}</section>`;
  }

  /* ── the science ── */
  function scienceTab() {
    const grade = Object.entries(EX).map(([, x]) => [x.n, x.g, x.src]);
    const groups = [['Methods', ['hofm', 'carp', 'wood', 'cohen', 'epton', 'taylor', 'wang', 'webb', 'kirby', 'carrillo', 'fratt']], ['Mindset and training claims', ['sisk', 'yeager', 'burn', 'simons', 'sala', 'gobet']], ['Change and habits', ['drag', 'bandura', 'steel', 'lally']]];
    return `<div class="pr-grid">
      <section class="card"><h3 style="margin-top:0">What "rewiring" really means</h3><p>Brains do change with practice: in one study, three months of juggling changed grey matter in areas that track motion.${cite(['drag'])} Beliefs and habits change the same way, through what you repeatedly think and do. There is no shortcut that skips the repetitions.</p></section>
      <section class="card"><h3 style="margin-top:0">Confidence comes from doing</h3><p>The strongest source of belief in yourself is having done the thing, in small steps. Watching others, encouragement and calming your body help less.${cite(['bandura'])} That is why every rep ends in a real step.</p></section>
      <section class="card"><h3 style="margin-top:0">Brain-training games</h3><p>Games get you better at the games. Large reviews found little evidence that this spreads to everyday memory, focus or intelligence.${cite(['simons', 'sala', 'gobet'])}</p></section>
      <section class="card"><h3 style="margin-top:0">Growth mindset</h3><p>Teaching that abilities can grow helps a little on average, mostly for people facing setbacks, and much less than early claims.${cite(['sisk', 'yeager', 'burn'])}</p></section>
      <section class="card"><h3 style="margin-top:0">Testimonials and member surveys</h3><p>Stories of big wins, and surveys where nearly everyone says they feel more confident within a week, are not evidence. There is no comparison group, people who quit don't answer, and expecting to improve changes how people rate themselves. Trials with a control group are what count.</p></section>
      <section class="card"><h3 style="margin-top:0">Habits take time</h3><p>In one real-world study, a new daily habit took a median of about 66 days to feel automatic, from 18 to 254. Missing a day now and then did not undo progress.${cite(['lally'])}</p></section>
    </div>
    <section class="card"><h3 class="pr-h" style="margin-top:0">Every method in Myo, graded</h3><table class="br-tab"><thead><tr><th scope="col">Method</th><th scope="col">Evidence</th><th scope="col">Sources</th></tr></thead><tbody>${grade.map(([n, g, s]) => `<tr><th scope="row">${esc(n)}</th><td>${esc(g)}</td><td>${cite(s)}</td></tr>`).join('')}</tbody></table>
      <p class="fine">"Strong as part of CBT" means the method is a core part of a therapy with strong trial support; a self-guided version in an app is likely to help less.</p></section>
    <section class="card"><h3 class="pr-h" style="margin-top:0">What Myo won't do</h3><ul class="pr-wont"><li>Promise money, a promotion, weight loss or "unstoppable" results.</li><li>Claim to remove subconscious blocks or reprogram your brain.</li><li>Replace therapy, or act as a crisis service.</li><li>Send your beliefs, notes or answers to Myo AI or anyone else.</li></ul></section>
    <section class="card"><h3 class="pr-h" style="margin-top:0">Sources</h3><div class="pr-src">${groups.map(([h, ks]) => `<div><h3>${h}</h3><ul>${ks.map((k) => `<li><a href="${href(k)}" target="_blank" rel="noopener">${esc(SRC[k][0])}</a> <span class="fine">${esc(SRC[k][2])}</span></li>`).join('')}</ul></div>`).join('')}</div></section>`;
  }

  /* ── page ── */
  OS.register('mindset', {
    title: 'Mindset training', icon: 'target',
    render(s) {
      const d = data(), st = stats(d), body = { today: todayTab, plan: planTab, progress: progressTab, science: scienceTab }[MS.tab](s);
      return `${OS.ui.head('Mind · mindset', 'Mindset training', 'Change the beliefs and habits that hold you back, a few minutes a day, with methods that have evidence behind them and real steps you take.',
        `<div class="hstat"><span>Reps this week</span><b class="num">${st.week} / ${d.prefs.weekGoal}</b></div><div class="hstat"><span>Steps done</span><b class="num">${st.donePct == null ? '–' : `${st.donePct}%`}</b></div><div class="hstat"><span>Days in a row</span><b class="num">${st.streak}</b></div>`)}
        <div class="seg kt-tabs pr-tabs" role="tablist" aria-label="Mindset training">${TABS.map(([k, l]) => `<button role="tab" aria-selected="${MS.tab === k}" class="${MS.tab === k ? 'on' : ''}" data-act="ms-tab" data-t="${k}">${l}</button>`).join('')}</div>
        ${body}`;
    },
    mount(root) {
      const onInput = (e) => {
        const t = e.target;
        if (t.dataset.ms) {
          const v = +t.value, k = t.dataset.ms;
          if (k.startsWith('f-')) MS.fields[k.slice(2)] = v; else MS[k] = v;
          const out = root.querySelector(`#ms-${k}-v`); if (out) out.textContent = v;
        } else if (t.dataset.msf) {
          MS.fields[t.dataset.msf] = t.value;
          if (t.dataset.msf === 'alt') { const h = root.querySelector('#ms-hype'); if (h) h.textContent = HYPE.test(t.value) ? 'Words like "always", "never" or "unstoppable" tend to backfire. Try "I\'m learning to…" or "I can… when I…".' : 'Specific and believable beats big and shiny.'; }
        }
      };
      root.addEventListener('input', onInput);
      if (MS.timer) tickTimer();
      return () => { root.removeEventListener('input', onInput); if (location.hash.slice(1).split('?')[0] !== 'mindset') stopTimer(); };
    }
  });

  /* ── timer for rehearse and writing ── */
  function tickTimer() {
    const el = document.getElementById('ms-clock'); if (!MS.timer) return;
    const left = Math.max(0, MS.timer.end - Date.now());
    if (el) el.textContent = `${Math.floor(left / 60000)}:${String(Math.ceil((left % 60000) / 1000) % 60).padStart(2, '0')}`;
    if (left <= 0) { stopTimer(); if (el) el.textContent = 'Done'; try { navigator.vibrate && navigator.vibrate(200); } catch { /* none */ } OS.toast('Time is up'); return; }
    MS.timer.h = setTimeout(tickTimer, 250);
  }
  function stopTimer() { if (MS.timer && MS.timer.h) clearTimeout(MS.timer.h); MS.timer = null; const l = document.getElementById('ms-timer-l'); if (l) l.textContent = 'Start again'; }

  /* ── actions ── */
  OS.act('ms-tab', (el) => { MS.tab = el.dataset.t; OS.render(); window.scrollTo({ top: 0 }); });
  OS.act('ms-go', (el) => OS.go(el.dataset.to));
  OS.act('ms-ex', (el) => { MS.ex = el.dataset.k; MS.fields = { step: MS.fields.step || '' }; stopTimer(); OS.render(); });
  OS.act('ms-try', (el) => { MS.ex = el.dataset.k; MS.tab = 'today'; MS.fields = {}; OS.render(); window.scrollTo({ top: 0 }); });
  OS.act('ms-val', (el) => { MS.fields.value = el.dataset.v; document.querySelectorAll('[data-act="ms-val"]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === MS.fields.value))); });
  OS.act('ms-new', () => { MS.newBelief = true; OS.render(); });
  OS.act('ms-new-x', () => { MS.newBelief = false; OS.render(); });
  OS.act('ms-add', () => {
    const t = ((document.getElementById('ms-belief') || {}).value || '').trim(), area = (document.getElementById('ms-area') || {}).value || 'confidence';
    if (t.length < 3) { OS.toast('Write the thought in a few words first.'); return; }
    const b = { id: id(), area: AREAS[area] ? area : 'confidence', text: t.slice(0, 240), created: dayKey() };
    save((d) => d.beliefs.push(b)); MS.bid = b.id; MS.newBelief = false; OS.render();
  });
  OS.change('ms-bid', (el) => { MS.bid = el.value; OS.render(); });
  OS.act('ms-timer', (el) => { if (MS.timer) { stopTimer(); OS.render(); return; } MS.timer = { end: Date.now() + (+el.dataset.t || 60) * 1000 }; const l = document.getElementById('ms-timer-l'); if (l) l.textContent = 'Stop'; tickTimer(); });
  OS.act('ms-save', () => {
    const E = EX[MS.ex], d = data(); if (!E || !MS.bid || !d.beliefs.some((b) => b.id === MS.bid)) { OS.toast('Name the thought you are working on first.'); return; }
    const f = {}; E.f.forEach(([k]) => { if (MS.fields[k] !== undefined && MS.fields[k] !== '') f[k] = typeof MS.fields[k] === 'string' ? MS.fields[k].slice(0, 2000) : MS.fields[k]; });
    const step = E.noStep ? '' : String(MS.fields.step || '').trim().slice(0, 200);
    if (!Object.keys(f).length && !step) { OS.toast('Fill in at least one part of the exercise.'); return; }
    const rep = { id: id(), d: dayKey(), at: new Date().toISOString(), bid: MS.bid, ex: MS.ex, before: MS.before, after: MS.after == null ? null : MS.after, eff: step ? MS.eff : null, step: step || null, done: null, min: E.min, f };
    save((dd) => {
      dd.reps.push(rep);
      if (MS.ex === 'reframe' && f.alt) { const b = dd.beliefs.find((x) => x.id === MS.bid); if (b) b.alt = f.alt.slice(0, 240); }
    });
    stopTimer(); MS.fields = {}; MS.after = null; MS.ex = suggest(data());
    OS.toast(step ? 'Rep saved. Tomorrow Myo will ask how the step went.' : 'Rep saved'); OS.render();
  });
  OS.act('ms-done', (el) => { const v = el.dataset.v; save((d) => { const r = d.reps.find((x) => x.id === el.dataset.id); if (r) r.done = v === 'yes' || v === 'part' ? v : 'no'; }); OS.toast(v === 'yes' ? 'Nice. That counts most.' : v === 'part' ? 'Partly still counts.' : 'Noted. Make the next step smaller.'); OS.render(); });
  OS.act('ms-check-go', () => { MS.check = {}; OS.render(); });
  OS.act('ms-check-x', () => { MS.check = null; OS.render(); });
  OS.act('ms-ans', (el) => { if (!MS.check) return; MS.check[el.dataset.k] = +el.dataset.v; el.parentElement.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b === el))); });
  OS.act('ms-check', () => {
    const C = MS.check || {}, a = {}; Object.keys(AREAS).forEach((k) => { if (C[k] >= 1 && C[k] <= 5) a[k] = C[k]; });
    if (Object.keys(a).length < 6) { OS.toast('Answer at least six of the questions.'); return; }
    save((d) => d.checks.push({ d: dayKey(), a, distress: C.distress >= 1 && C.distress <= 5 ? C.distress : null }));
    MS.check = null; if (C.distress >= 4) { MS.tab = 'today'; OS.toast('Thank you for saying so. There is support on the Today tab.'); } else OS.toast('Saved. Your plan is below.');
    OS.render();
  });
  OS.act('ms-course', (el) => { save((d) => { if (el.dataset.v === '1') d.prefs.course = dayKey(); else delete d.prefs.course; }); MS.ex = null; OS.render(); });
  OS.act('ms-goal', (el) => { save((d) => { d.prefs.weekGoal = +el.dataset.v || 5; }); OS.render(); });
  OS.act('ms-arch', (el) => { save((d) => { const b = d.beliefs.find((x) => x.id === el.dataset.id); if (b) b.archived = !b.archived; }); OS.render(); });
  OS.act('ms-clear', () => { if (!window.confirm('Clear all mindset thoughts, reps and start checks saved on this device?')) return; write({ prefs: data().prefs }); MS.bid = null; OS.render(); OS.toast('Mindset data cleared'); });

  /* ── for Insights, the "Does it work?" check, Myo AI, the hub and data rights ── */
  OS.mindset = {
    SRC, EX, AREAS, read, write: (d) => write(d),
    days() { const d = data(), m = {}; d.reps.forEach((r) => { m[r.d] = (m[r.d] || 0) + 1; }); return Object.entries(m).map(([k, n]) => ({ d: k, reps: n })); },
    status() { const d = data(), st = stats(d); return st.week ? [`${st.week} rep${st.week === 1 ? '' : 's'} this week`, st.week >= d.prefs.weekGoal ? 'good' : 'muted'] : ['Beliefs, habits and real steps', 'muted']; },
    summary() {
      const d = data(); if (!d.reps.length) return null;
      const st = stats(d);
      // numbers only: never the words of a belief, a note, a plan or the start check
      return { repsLast7Days: st.week, weeklyGoal: d.prefs.weekGoal, totalReps: st.total, streakDays: st.streak, stepsPlanned: st.steps, stepsDonePct: st.donePct, avgBeliefDropPerRep: st.avgDrop == null ? null : +st.avgDrop.toFixed(1), courseWeek: courseWeek(d), activeThoughts: d.beliefs.filter((b) => !b.archived).length };
    }
  };
})();
