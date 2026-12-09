/* ═══ MYO — BRAIN CHEMISTRY: what your inputs push on, risky hours ahead, and help to change behaviour ═══
   A model, not a measurement. No phone, wearable or camera can measure dopamine, serotonin or any other
   neuromodulator in the brain; research uses PET scans or probes in surgery. Myo takes the inputs that reach the
   brain (sleep, light, movement, food, caffeine, alcohol, nicotine, cannabis, screens, people, nature, stress, pain)
   and the body signals Myo already reads (sleep, HRV and resting heart rate from wearables, pulse from the face scan),
   and shows which way each input pushes eight systems, with the reason and a source. It then:
     · Predict  forecasts the next 24 hours of urge risk for the habits you're working on, from your own urge log
                (time of day and day of week) and today's HALT state (hungry, angry or stressed, lonely, tired), and
                checks itself: what share of your urges fell in the hours it rated moderate or high.
     · Guide    intrinsic motivation (your reasons and values, readiness rulers from motivational interviewing) and
                extrinsic levers (cues, friction, rewards, people), if-then plans, a 10-minute urge timer, and an
                8-week rewiring plan.
   Face and voice signals come from Myo's Face and voice page, which is inspired by Q.ai's research areas; Myo isn't
   affiliated with Q.ai. Medicines change brain chemistry in ways this model leaves out on purpose: Myo never
   suggests starting, stopping or changing a medicine, never stimulates the brain, and isn't a treatment for
   addiction. Privacy: everything entered here stays on this device (localStorage "myo-neuro"): never synced, never
   sent to Myo AI. It is in "Download my data" and removed by "Delete my data". */
(function () {
  'use strict';
  const { esc, icon, pill, dayKey, addDays, clamp } = OS;
  const KEY = 'myo-neuro';
  const read = () => { try { const d = JSON.parse(localStorage.getItem(KEY) || '{}'); return d && typeof d === 'object' ? d : {}; } catch { return {}; } };
  const write = (d) => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* private mode: lasts for this visit */ } };
  const TABS = [['now', 'Now'], ['log', 'Log today'], ['predict', 'Predict'], ['guide', 'Guide'], ['how', 'How it works']];
  const N = { tab: 'now', timer: null };

  // the eight systems: [key, name, plain role, what it does]
  const SYS = [
    ['da', 'Dopamine', 'Drive and reward', 'Wanting, motivation and learning what pays off. Fast, easy rewards spike it, and a dip follows.'],
    ['5ht', 'Serotonin', 'Mood and patience', 'Steadiness, patience and the ability to wait. Daylight, sleep, movement and regular meals support it.'],
    ['ne', 'Noradrenaline', 'Alertness and stress response', 'Arousal and focus under pressure. Useful in bursts; high all day means tension and poor sleep.'],
    ['ach', 'Acetylcholine', 'Focus and learning', 'Attention and laying down new memories, much of it while you sleep.'],
    ['op', 'Endorphins', 'Comfort and pain relief', 'The body’s own opioids: pain relief and warmth from movement, laughter and closeness.'],
    ['ot', 'Oxytocin', 'Bonding and trust', 'Closeness and trust, and the calm that comes from people you feel safe with.'],
    ['cort', 'Cortisol', 'Stress hormone', 'A hormone rather than a neuromodulator, included because it shapes all the others.'],
    ['clock', 'Sleep pressure and clock', 'Adenosine and melatonin', 'How sleepy you are, and when your body expects night.']
  ];
  const SYSN = Object.fromEntries(SYS.map(([k, n]) => [k, n]));
  const LIFT = {
    da: ['Do one hard thing first, then enjoy something', 'Train or walk for 20 minutes', 'Put your phone in another room for an hour'],
    '5ht': ['Get 10 to 30 minutes of daylight', 'Eat regular meals', 'Move your body'],
    ne: ['Five minutes of slow breathing, out longer than in', 'A walk outside'],
    ach: ['One 25-minute focus block with the phone away', 'Protect tonight’s sleep'],
    op: ['Move for 20 minutes', 'Laugh with someone'],
    ot: ['Call or see someone you trust', 'A hug'],
    cort: ['Twenty minutes in nature', 'Slow breathing', 'No caffeine after midday'],
    clock: ['Daylight soon after waking', 'No caffeine in the 8 hours before bed', 'The same wake time every day']
  };
  const TARGETS = [['alcohol', 'Alcohol'], ['nicotine', 'Nicotine or vaping'], ['cannabis', 'Cannabis'], ['gambling', 'Gambling or betting'], ['scroll', 'Scrolling and social media'], ['gaming', 'Gaming'], ['food', 'Sugar or binge eating'], ['shopping', 'Shopping'], ['other', 'Something else']];
  const TNAME = Object.fromEntries(TARGETS);
  const TRIG = ['Stress', 'Boredom', 'Tired', 'Lonely', 'Hungry', 'A place', 'Certain people', 'Time of day', 'Something I saw', 'After a drink', 'Celebrating'];
  const VALUES = ['Health', 'Family', 'Freedom', 'Being present', 'Strength', 'A clear mind', 'Faith', 'Money', 'Self-respect', 'Adventure', 'A craft or skill', 'Helping others'];
  const ENV = ['Remove it from home, or make it harder to reach', 'Move apps that pull at you off your home screen, or delete them', 'Turn off notifications from feeds, games and betting', 'Change the route or routine that leads to it', 'Tell one person what you’re working on', 'Plan a small reward for each good day or week', 'Put the money you save somewhere you can see it'];
  const WEEKS = [
    ['Notice', 'Log every urge, even the small ones, with what set it off. No need to change anything yet.'],
    ['Map your loop', 'For your top three urges, write the cue, what you do, and what you get from it.'],
    ['Swap the routine', 'Keep the cue and the reward, change the action in the middle. A walk, a call, a drink of water, ten push-ups.'],
    ['Shape your space', 'Make three of the changes in Shape your surroundings.'],
    ['Build the base', 'Sleep, daylight and movement on most days. A rested brain resists urges better.'],
    ['Add people', 'Tell someone, join a group or book a session with a professional.'],
    ['Practise the hard moments', 'Write an if-then plan for your riskiest window on the Predict tab, and use it.'],
    ['Review and keep', 'Look back at your urge log and keep what worked. Insights can test it properly.']
  ];

  /* ── inputs: what Myo already holds, plus today's log on this device ── */
  const num = (x) => (x == null || x === '' || !Number.isFinite(+x) ? null : +x);
  function gather(s) {
    const today = dayKey(), yday = dayKey(addDays(new Date(), -1));
    const vt = s.vitals || {}, mood = ((s.life && s.life.mood) || {})[today] || {};
    const A = OS.areas ? OS.areas.read() : {}, L = A.logs || {};
    const on = (arr, d) => (arr || []).filter((e) => e && e.d === d);
    const tot = (arr, k) => arr.reduce((a, e) => a + (num(e[k]) || 0), 0);
    const subT = on(L.substances, today), subY = on(L.substances, yday), soc = on(L.social, today);
    const tlog = (s.training && s.training.log) || [], ses = (s.training && s.training.session && s.training.session.exercises) || [];
    const trainedToday = tlog.some((l) => l.date === today) || (s.training && s.training.session && s.training.session.date === today && ses.some((e) => (e.sets || []).some((x) => x.done)));
    const face = ((s.face && s.face.log) || []).slice(-1)[0], faceDay = face && (face.d || (face.at && String(face.at).slice(0, 10)));
    const meals = ((s.nutrition && s.nutrition.meals) || {})[today] || [];
    const D = (read().days || {})[today] || {};
    const people = soc.filter((e) => /people|call|video/i.test(e.kind || '')).reduce((a, e) => a + (num(e.mins) || 0), 0);
    const nature = soc.filter((e) => /nature/i.test(e.kind || '')).reduce((a, e) => a + (num(e.mins) || 0), 0);
    return {
      today, sleepH: num(vt.sleepH), hrv: num(vt.hrv), hrvBase: num(vt.hrvBase), rhr: num(vt.rhr), rhrBase: num(vt.rhrBase), steps: num(vt.steps),
      trained: trainedToday ? 'today' : tlog.some((l) => l.date === yday) ? 'yesterday' : null,
      mood: num(mood.mood), stress: num(mood.stress), energy: num(mood.energy),
      drinksT: subT.length ? tot(subT, 'drinks') : null, drinksY: subY.length ? tot(subY, 'drinks') : null,
      nic: subT.length ? tot(subT, 'nic') : null, can: subT.length || subY.length ? tot(subT, 'can') + tot(subY, 'can') : null, caf: subT.length ? tot(subT, 'caf') : null,
      faceHr: face && faceDay === today ? num(face.hr) : null,
      meals: meals.length,
      people: num(D.people) != null || people ? (num(D.people) || 0) + people : null,
      nature: num(D.nature) != null || nature ? (num(D.nature) || 0) + nature : null,
      light: num(D.light), screen: num(D.screen), calm: num(D.calm) != null ? num(D.calm) : (OS.practice && OS.practice.minutesOn ? OS.practice.minutesOn(today) : null), focus: num(D.focus), pain: num(D.pain),
      cold: !!D.cold, music: !!D.music, touch: !!D.touch, win: !!D.win, lonely: !!D.lonely, hungry: !!D.hungry, bet: !!D.bet,
      logged: Object.keys(D).length > 0
    };
  }

  // each rule: [label, source route, fn(G) → null | [strength 0..1, {system: weight}, note]]
  const RULES = [
    ['Sleep', 'sleep', (G) => G.sleepH == null ? null : G.sleepH < 7
      ? [clamp((7 - G.sleepH) / 2.5, 0.25, 1), { da: -1, '5ht': -0.8, ach: -0.8, cort: -0.8, clock: -1, ne: -0.5 }, `Slept ${G.sleepH} h. Short sleep lowers dopamine receptor availability, makes mood more reactive and raises cortisol the next evening.`]
      : [0.7, { da: 0.6, '5ht': 0.6, ach: 0.8, cort: 0.5, clock: 0.8 }, `Slept ${G.sleepH} h. Enough sleep resets sleep pressure and lets the brain store what you learned.`]],
    ['Heart rate variability', 'wearables', (G) => { if (G.hrv == null || !G.hrvBase) return null; const r = G.hrv / G.hrvBase;
      return r < 0.9 ? [clamp((0.9 - r) / 0.2, 0.3, 1), { ne: -1, cort: -0.8 }, `HRV ${Math.round((1 - r) * 100)}% under your baseline: your nervous system is carrying more load.`]
        : r >= 1 ? [clamp((r - 1) / 0.15, 0.3, 1), { ne: 0.6, cort: 0.5 }, `HRV at or above your baseline: well recovered.`] : null; }],
    ['Resting heart rate', 'wearables', (G) => { if (G.rhr == null || G.rhrBase == null) return null; const d = G.rhr - G.rhrBase;
      return d >= 3 ? [clamp(d / 8, 0.3, 1), { ne: -0.6, cort: -0.5 }, `Resting heart rate ${d} bpm above your baseline, often a sign of stress, illness, alcohol or short sleep.`] : null; }],
    ['Face scan pulse', 'face', (G) => { if (G.faceHr == null || G.rhrBase == null) return null; const d = G.faceHr - G.rhrBase;
      return d >= 10 ? [clamp(d / 25, 0.3, 1), { ne: -0.6, cort: -0.4 }, `Today’s face scan read ${G.faceHr} bpm, ${d} above your resting rate while sitting still: a sign of arousal or stress.`] : null; }],
    ['Training', 'training', (G) => G.trained ? [G.trained === 'today' ? 1 : 0.5, { da: 0.8, op: 0.8, '5ht': 0.5, ne: 0.3, cort: 0.4 }, `Trained ${G.trained}. Exercise lifts dopamine and the brain’s own cannabinoids (the runner’s high), and lowers stress reactivity over weeks.`] : null],
    ['Steps', 'wearables', (G) => !G.trained && G.steps != null && G.steps >= 8000 ? [0.5, { da: 0.3, '5ht': 0.3, op: 0.2 }, `${G.steps.toLocaleString()} steps: everyday movement helps mood.`] : null],
    ['Stress', 'mind', (G) => G.stress == null ? null : G.stress >= 4 ? [(G.stress - 3) / 2, { cort: -1, ne: -1, '5ht': -0.4, da: -0.3 }, `Stress logged at ${G.stress} of 5: cortisol and noradrenaline run high.`]
      : G.stress <= 2 ? [0.5, { cort: 0.6, ne: 0.5 }, `Stress logged low (${G.stress} of 5).`] : null],
    ['Mood', 'mind', (G) => G.mood != null && G.mood <= 2 ? [(3 - G.mood) / 2, { da: -0.5, '5ht': -0.7 }, `Mood logged at ${G.mood} of 5.`] : G.mood != null && G.mood >= 4 ? [0.5, { da: 0.4, '5ht': 0.5 }, `Mood logged at ${G.mood} of 5.`] : null],
    ['Energy', 'mind', (G) => G.energy != null && G.energy <= 2 ? [(3 - G.energy) / 2, { da: -0.4, clock: -0.3 }, `Energy logged at ${G.energy} of 5.`] : null],
    ['Alcohol yesterday', 'substances', (G) => G.drinksY != null && G.drinksY >= 2 ? [clamp(G.drinksY / 5, 0.3, 1), { clock: -0.8, ne: -0.7, cort: -0.6, '5ht': -0.4, da: -0.5 }, `${G.drinksY} drinks yesterday. Alcohol gives a quick dopamine and calming lift, then a rebound: lighter sleep, more anxiety and lower mood the next day.`] : null],
    ['Alcohol today', 'substances', (G) => G.drinksT ? [clamp(G.drinksT / 4, 0.3, 1), { da: -0.6, clock: -0.6, ne: -0.3 }, `${G.drinksT} drinks today: tonight’s sleep will be lighter, with less REM.`] : null],
    ['Nicotine', 'substances', (G) => G.nic ? [clamp(G.nic / 10, 0.3, 1), { da: -0.8, ach: -0.4, ne: -0.4 }, `Nicotine ${G.nic} times today. It hits dopamine and acetylcholine receptors fast; between doses, withdrawal shows up as irritability and craving.`] : null],
    ['Cannabis', 'substances', (G) => G.can ? [clamp(G.can / 3, 0.3, 1), { da: -0.5, ach: -0.5, clock: -0.4 }, `Cannabis ${G.can} times today or yesterday. Frequent use blunts the brain’s own cannabinoid and dopamine signalling and affects sleep and memory.`] : null],
    ['Caffeine', 'substances', (G) => G.caf ? [clamp(G.caf / 400, 0.2, 1), G.caf > 400 ? { clock: -0.8, ne: -0.5 } : { clock: -0.4, ne: 0.2 }, `${G.caf} mg caffeine. It blocks adenosine, so you feel less sleep pressure than you really have${G.caf > 400 ? '; above 400 mg it strains sleep and nerves' : ''}.`] : null],
    ['Morning daylight', 'neuro', (G) => G.light == null ? null : G.light >= 10 ? [clamp(G.light / 30, 0.3, 1), { clock: 1, '5ht': 0.8, ne: 0.3 }, `${G.light} min of daylight. Light early in the day sets your body clock, and brain serotonin turnover is higher on brighter days.`]
      : [0.5, { clock: -0.4, '5ht': -0.3 }, 'Little daylight today: your body clock gets a weaker signal.']],
    ['Screens for fun', 'neuro', (G) => G.screen == null ? null : G.screen >= 3 ? [clamp((G.screen - 2) / 4, 0.25, 1), { da: -0.9, clock: -0.5, ach: -0.5 }, `${G.screen} h of feeds, games or betting. They pay out on unpredictable schedules, the pattern the dopamine learning system responds to most, and they push back sleep.`]
      : G.screen <= 1 ? [0.5, { da: 0.3, ach: 0.3 }, `Only ${G.screen} h of screens for fun.`] : null],
    ['Cold exposure', 'recovery', (G) => G.cold ? [0.8, { ne: 0.8, da: 0.7 }, 'Cold water. In one study an hour in 14 °C water raised blood noradrenaline about five-fold and dopamine about 2.5-fold. Ask your doctor first if you have a heart condition.'] : null],
    ['Time in nature', 'neuro', (G) => G.nature != null && G.nature >= 20 ? [clamp(G.nature / 40, 0.4, 1), { cort: 0.8, ne: 0.4, '5ht': 0.3 }, `${G.nature} min in nature. 20 to 30 minutes outdoors lowered salivary cortisol in a daily-life study.`] : null],
    ['Slow breathing or meditation', 'neuro', (G) => G.calm != null && G.calm >= 5 ? [clamp(G.calm / 15, 0.4, 1), { ne: 0.7, cort: 0.6 }, `${G.calm} min of slow breathing or meditation calms the stress response.`] : null],
    ['Focused learning', 'neuro', (G) => G.focus != null && G.focus >= 25 ? [clamp(G.focus / 90, 0.4, 1), { ach: 0.8, da: 0.4 }, `${G.focus} min of focused work or practice trains attention.`] : null],
    ['Music', 'neuro', (G) => G.music ? [0.6, { da: 0.6, op: 0.3 }, 'Music you love. The peak moments of a favourite piece release dopamine.'] : null],
    ['Time with people', 'social', (G) => G.people != null && G.people >= 30 ? [clamp(G.people / 90, 0.4, 1), { ot: 1, op: 0.6, cort: 0.5, '5ht': 0.3 }, `${G.people} min with people. Closeness raises oxytocin, and laughing together releases endorphins.`] : null],
    ['Physical closeness', 'neuro', (G) => G.touch ? [0.8, { ot: 0.8, cort: 0.3 }, 'A hug or physical closeness.'] : null],
    ['Loneliness', 'social', (G) => G.lonely ? [0.8, { ot: -0.8, cort: -0.5, '5ht': -0.4 }, 'You felt lonely today. Loneliness keeps the stress system switched on.'] : null],
    ['Finished something hard', 'neuro', (G) => G.win ? [0.7, { da: 0.7 }, 'You finished something hard. Effort followed by progress is the steadiest kind of dopamine.'] : null],
    ['Meals', 'fuel', (G) => G.hungry || (G.meals === 0 && new Date().getHours() >= 15) ? [0.6, { da: -0.4, cort: -0.4, ne: -0.3 }, 'Skipped meals or went hungry. Hunger turns up the brain’s reward response to food and other cues.']
      : G.meals >= 2 ? [0.5, { '5ht': 0.3, da: 0.2 }, `${G.meals} meals logged.`] : null],
    ['Pain', 'pt', (G) => G.pain != null && G.pain >= 4 ? [clamp(G.pain / 10, 0.4, 1), { op: -1, cort: -0.5, clock: -0.4 }, `Pain at ${G.pain} of 10 uses up the body’s own pain relief and disturbs sleep.`] : null],
    ['Gambling or betting', 'neuro', (G) => G.bet ? [0.9, { da: -1 }, 'Gambling or betting. Near-misses and random wins drive the dopamine learning signal harder than any steady reward.'] : null]
  ];
  const SRC = { sleep: 'Sleep', wearables: 'Wearables', face: 'Face scan', training: 'Training', mind: 'Mind check-in', substances: 'Substances log', neuro: 'Logged here', recovery: 'Logged here', social: 'Connection log', fuel: 'Fuel', pt: 'Logged here' };

  function model(s) {
    const G = gather(s), hits = [];
    RULES.forEach(([label, src, fn]) => { let r = null; try { r = fn(G); } catch { r = null; } if (r) hits.push({ label, src, m: r[0], w: r[1], note: r[2] }); });
    const sys = SYS.map(([k]) => {
      const parts = hits.filter((h) => h.w[k]).map((h) => ({ label: h.label, v: h.m * h.w[k], note: h.note, src: h.src }));
      const net = parts.reduce((a, p) => a + p.v, 0), score = Math.round(50 + 50 * Math.tanh(net / 1.6));
      return { k, score, net, parts: parts.sort((a, b) => Math.abs(b.v) - Math.abs(a.v)), band: !parts.length ? ['muted', 'No data yet'] : score >= 62 ? ['good', 'Supported'] : score < 40 ? ['warn', 'Under strain'] : ['muted', 'Mixed'] };
    });
    return { G, hits, sys, used: hits.length, total: RULES.length };
  }

  /* ── Now ── */
  function now(s) {
    const M = model(s), strained = M.sys.filter((x) => x.band[0] === 'warn').sort((a, b) => a.score - b.score);
    const conf = M.used >= 10 ? 'good' : M.used >= 5 ? 'fair' : 'low';
    const lifts = strained.slice(0, 3).map((x) => [x.k, LIFT[x.k][0]]);
    return `<div class="banner nr-honest"><strong>A model, not a measurement.</strong> No phone, wearable or camera can measure brain chemicals. Myo shows which way today’s inputs push each system, with the reason. Based on ${M.used} of ${M.total} inputs (${conf} coverage)${M.G.logged ? '' : ': <a href="#neuro" data-act="nr-tab" data-t="log">log today</a> to add more'}.</div>
      <div class="nr-grid">${M.sys.map((x) => { const S = SYS.find((y) => y[0] === x.k); return `<article class="card nr-sys"><div class="card-h"><h3>${esc(S[1])}</h3>${pill(x.band[0], x.band[1])}</div>
        <p class="small muted">${esc(S[2])}</p>
        <div class="nr-meter" role="img" aria-label="${esc(S[1])}: ${x.parts.length ? `${x.score} out of 100, ${x.band[1].toLowerCase()}` : 'no data yet'}"><span class="nr-mid"></span><i style="width:${x.parts.length ? x.score : 50}%" class="nr-${x.band[0]}"></i></div>
        ${x.parts.length ? `<ul class="nr-why">${x.parts.slice(0, 3).map((p) => `<li><span class="nr-sign ${p.v > 0 ? 'up' : 'down'}" aria-hidden="true">${p.v > 0 ? '+' : '−'}</span><span>${esc(p.label)}<span class="sr"> ${p.v > 0 ? 'supports' : 'strains'}</span></span></li>`).join('')}</ul>` : '<p class="fine">Nothing logged yet that reaches this system.</p>'}</article>`; }).join('')}</div>
      <div class="grid g-2"><section class="card"><div class="card-h"><h2>What would help most today</h2></div>
        ${lifts.length ? `<ul class="nr-list">${lifts.map(([k, t]) => `<li><b>${esc(t)}</b><span class="muted small">for ${esc(SYSN[k])}</span></li>`).join('')}</ul>` : '<p class="small">No system is under strain from what you’ve logged. Keep the basics: sleep, daylight, movement and people.</p>'}
        <p class="fine">Myo never suggests starting, stopping or changing a medicine. Medicines are left out of this model on purpose.</p></section>
      <section class="card"><div class="card-h"><h2>Why, input by input</h2><span class="muted small">${M.used} inputs today</span></div>
        ${M.hits.length ? `<ul class="nr-inputs">${M.hits.map((h) => `<li><b>${esc(h.label)}</b> <span class="pill pill-muted">${esc(SRC[h.src] || h.src)}</span><span class="small block">${esc(h.note)}</span></li>`).join('')}</ul>` : '<p class="small muted">Nothing yet. Connect a wearable, check in on Mind, or log today here.</p>'}</section></div>`;
  }

  /* ── Log today ── */
  function logTab(s) {
    const G = gather(s), D = (read().days || {})[dayKey()] || {};
    const n = (k, label, max, step, hint) => `<label class="field" for="nr-${k}"><span>${label}</span><input id="nr-${k}" name="${k}" type="number" inputmode="decimal" min="0" max="${max}" step="${step}" value="${D[k] != null ? esc(String(D[k])) : ''}"${hint ? ` placeholder="${hint}"` : ''}></label>`;
    const c = (k, label) => `<label class="nr-check"><input type="checkbox" name="${k}" ${D[k] ? 'checked' : ''}> ${label}</label>`;
    const auto = [['Sleep last night', G.sleepH != null ? `${G.sleepH} h` : null, 'sleep'], ['HRV and resting heart rate', G.hrv != null ? `${G.hrv} ms · ${G.rhr ?? '–'} bpm` : null, 'wearables'], ['Training', G.trained, 'training'], ['Mood, stress, energy', G.mood != null ? `${G.mood} · ${G.stress ?? '–'} · ${G.energy ?? '–'} of 5` : null, 'mind'],
      ['Alcohol, nicotine, cannabis, caffeine', [G.drinksT != null ? `${G.drinksT} drinks` : '', G.nic ? `nicotine ${G.nic}` : '', G.can ? `cannabis ${G.can}` : '', G.caf ? `${G.caf} mg caffeine` : ''].filter(Boolean).join(' · ') || null, 'substances'], ['Meals', G.meals ? `${G.meals} logged` : null, 'fuel'], ['Face scan pulse', G.faceHr != null ? `${G.faceHr} bpm` : null, 'face']];
    return `<div class="grid g-2"><section class="card"><div class="card-h"><h2>Today’s inputs</h2><span class="muted small">Stays on this device</span></div>
        <form data-submit="nr-save" class="stack-sm"><div class="form-grid">
          ${n('light', 'Daylight before midday (minutes)', 600, 5)}${n('screen', 'Feeds, games or betting (hours)', 24, 0.5)}
          ${n('people', 'Time with people, in person or on a call (minutes)', 1440, 5)}${n('nature', 'Time in nature (minutes)', 1440, 5)}
          ${n('calm', 'Slow breathing or meditation (minutes)', 600, 1)}${n('focus', 'Focused work, study or practice (minutes)', 1440, 5)}
          ${n('pain', 'Pain right now (0 to 10)', 10, 1)}</div>
          <fieldset class="nr-checks"><legend>Today I…</legend>${c('cold', 'had a cold shower or swim')}${c('music', 'listened to music I love')}${c('touch', 'had a hug or physical closeness')}${c('win', 'finished something hard')}${c('lonely', 'felt lonely')}${c('hungry', 'skipped meals or went hungry')}${c('bet', 'gambled or placed a bet')}</fieldset>
          <div class="row"><button class="btn sm">Save today</button></div></form></section>
      <section class="card"><div class="card-h"><h2>Already in Myo</h2><span class="muted small">Read automatically</span></div>
        <ul class="nr-auto">${auto.map(([l, v, r]) => `<li><span>${esc(l)}</span>${v ? `<b>${esc(String(v))}</b>` : `<a href="#${r}" class="small">Add</a>`}</li>`).join('')}</ul>
        <p class="fine">Face scan pulse comes from the Face and voice page, which reads the colour changes your pulse makes in facial skin on this device.</p></section></div>`;
  }

  /* ── Predict: urge risk for the next 24 hours ── */
  const BLOCKS = 8, bOf = (d) => Math.floor(d.getHours() / 3);
  const GENERAL = [1.2, 0.6, 0.6, 0.8, 0.9, 1.1, 1.4, 1.4]; // 0-3, 3-6, … 21-24: evenings and late night carry more risk
  function personal(urges) {
    const since = Date.now() - 60 * 864e5, U = urges.filter((u) => Date.parse(u.at) >= since);
    if (U.length < 7) return null;
    const w = Array(BLOCKS).fill(0), wk = Array(BLOCKS).fill(0);
    U.forEach((u) => { const d = new Date(u.at), b = bOf(d), x = (num(u.n) || 5) / 10; w[b] += x; if ([0, 5, 6].includes(d.getDay())) wk[b] += x; });
    const W = w.reduce((a, b) => a + b, 0);
    return { rel: w.map((x) => ((x + 0.5) / (W + 4)) * BLOCKS), wkShare: W ? wk.reduce((a, b) => a + b, 0) / W : 0, n: U.length };
  }
  function forecast(s) {
    const d = read(), urges = d.urges || [], M = model(s), G = M.G, P = personal(urges);
    const st = [];
    if (G.hungry || (G.meals === 0 && new Date().getHours() >= 13)) st.push(['Hungry', 0.25]);
    if (G.stress != null && G.stress >= 4) st.push(['Stressed', 0.35]);
    if (G.lonely) st.push(['Lonely', 0.3]);
    if (G.sleepH != null && G.sleepH < 6.5) st.push(['Tired', 0.3]);
    if (G.mood != null && G.mood <= 2) st.push(['Low mood', 0.2]);
    if ((G.drinksY || 0) >= 5 || (G.drinksT || 0) > 0) st.push(['Alcohol lowers your guard', 0.25]);
    const da = M.sys.find((x) => x.k === 'da'); if (da && da.parts.length && da.score < 40) st.push(['Dopamine system under strain', 0.2]);
    if (G.trained === 'today') st.push(['Trained today', -0.15]);
    if ((G.people || 0) >= 30) st.push(['Time with people', -0.15]);
    if ((G.calm || 0) >= 5) st.push(['Calm practice', -0.1]);
    const sum = st.reduce((a, x) => a + x[1], 0), start = new Date(); start.setMinutes(0, 0, 0); start.setHours(Math.floor(start.getHours() / 3) * 3);
    const blocks = Array.from({ length: BLOCKS }, (_, i) => {
      const t = new Date(start.getTime() + i * 3 * 36e5), b = bOf(t), wkend = [0, 5, 6].includes(t.getDay());
      const base = P ? P.rel[b] : GENERAL[b] * (wkend && b >= 6 ? 1.2 : 1), decay = Math.max(0, 1 - i / 6);
      const r = base * (1 + sum * decay);
      return { t, b, r, band: r >= 1.6 ? 'bad' : r >= 1.0 ? 'warn' : 'good' };
    });
    return { blocks, st, P, n: urges.length };
  }
  function calibration(urges) {
    const P = personal(urges); if (!P) return null;
    const hot = P.rel.map((r, b) => (r >= 1 ? b : -1)).filter((b) => b >= 0), since = Date.now() - 28 * 864e5, U = urges.filter((u) => Date.parse(u.at) >= since);
    if (U.length < 5 || !hot.length || hot.length === BLOCKS) return null;
    const inHot = U.filter((u) => hot.includes(bOf(new Date(u.at)))).length;
    return { pct: Math.round((inHot / U.length) * 100), cover: Math.round((hot.length / BLOCKS) * 100), n: U.length };
  }
  function warnings(s) {
    const d = read(), out = [], keys = (n) => Array.from({ length: n }, (_, i) => dayKey(addDays(new Date(), -i)));
    const mood = (s.life && s.life.mood) || {}, k14 = keys(14).filter((k) => mood[k]), k7 = keys(7).filter((k) => mood[k]);
    const low = k14.filter((k) => num(mood[k].mood) != null && mood[k].mood <= 2).length;
    if (low >= 5) out.push(['warn', `Low mood on ${low} of the last 14 days you checked in.`, 'mind', 'Take the PHQ-9 on Mind']);
    const hi = k7.filter((k) => num(mood[k].stress) != null && mood[k].stress >= 4).length;
    if (hi >= 4) out.push(['warn', `High stress on ${hi} of the last 7 days.`, 'mind', 'Strategies on Mind']);
    const U = d.urges || [], w1 = U.filter((u) => Date.parse(u.at) >= Date.now() - 7 * 864e5), w2 = U.filter((u) => { const t = Date.parse(u.at); return t < Date.now() - 7 * 864e5 && t >= Date.now() - 14 * 864e5; });
    if (w1.length >= 4 && w1.length >= w2.length * 1.5 && w1.length > w2.length) out.push(['warn', `Urges went up from ${w2.length} to ${w1.length} this week.`, 'neuro', null]);
    const acted = w1.filter((u) => u.acted).length;
    if (w1.length >= 4 && acted / w1.length >= 0.5) out.push(['warn', `You acted on ${acted} of ${w1.length} urges this week. That’s a good moment to bring in support: a doctor, a counsellor or the SAMHSA helpline below.`, null, null]);
    const A = OS.areas ? OS.areas.read() : {}, L = (A.logs || {}).substances || [], k7s = keys(7);
    const drinks = L.filter((e) => k7s.includes(e.d)).reduce((a, e) => a + (num(e.drinks) || 0), 0), lim = s.profile && s.profile.sex === 'F' ? 7 : 14;
    if (drinks > lim) out.push(['warn', `${drinks} drinks in the last 7 days, above the heavy-drinking line of ${lim} a week.`, 'substances', 'Substances']);
    const nicDays = new Set(L.filter((e) => k7s.includes(e.d) && num(e.nic) > 0).map((e) => e.d)).size;
    if (nicDays >= 5) out.push(['warn', `Nicotine on ${nicDays} of the last 7 days. Free quit support doubles your chances.`, 'substances', 'Substances']);
    return out;
  }
  function predict(s) {
    const d = read(), T = d.targets || [], F = forecast(s), C = calibration(d.urges || []), W = warnings(s);
    const fmt = (t) => t.toLocaleTimeString([], { hour: 'numeric' }), lbl = (b) => `${fmt(b.t)}–${fmt(new Date(b.t.getTime() + 3 * 36e5))}`;
    const top = F.blocks.slice().sort((a, b) => b.r - a.r)[0], plans = (d.plan && d.plan.ifthen) || [];
    const recent = (d.urges || []).slice(-6).reverse(), BL = { good: 'Low', warn: 'Moderate', bad: 'High' };
    return `<section class="card"><div class="card-h"><h2>What are you working on?</h2><span class="muted small">Pick any</span></div>
        <div class="nr-chips">${TARGETS.map(([k, l]) => `<button type="button" class="chip-btn${T.includes(k) ? ' on' : ''}" aria-pressed="${T.includes(k)}" data-act="nr-target" data-k="${k}">${esc(l)}</button>`).join('')}</div></section>
      <div class="grid g-2"><section class="card"><div class="card-h"><h2>Urge risk, next 24 hours</h2><span class="muted small">${F.P ? `From your ${F.P.n} logged urges` : 'General pattern until you log 7 urges'}</span></div>
        <div class="nr-fc" role="img" aria-label="Urge risk in 3-hour blocks for the next 24 hours">${F.blocks.map((b) => `<div class="nr-fc-b"><i class="nr-${b.band}" style="height:${Math.round(clamp(b.r / 2.2, 0.08, 1) * 100)}%"></i><span>${esc(fmt(b.t))}</span></div>`).join('')}</div>
        <ul class="sr">${F.blocks.map((b) => `<li>${esc(lbl(b))}: ${BL[b.band]}</li>`).join('')}</ul>
        <p class="small">Highest: <b>${esc(lbl(top))}</b> ${pill(top.band === 'good' ? 'good' : top.band, BL[top.band])}</p>
        ${F.st.length ? `<p class="small">Today: ${F.st.map(([l, v]) => `<span class="pill pill-${v > 0 ? 'warn' : 'good'}">${esc(l)}</span>`).join(' ')}</p>` : '<p class="small muted">No HALT signals today (hungry, angry or stressed, lonely, tired).</p>'}
        <p class="small"><b>Your plan for that window:</b> ${plans.length ? esc(`If ${plans[0].if}, then I will ${plans[0].then}.`) : 'Add an if-then plan on the Guide tab. Until then: delay 10 minutes, change the room, drink water, message someone.'}</p>
        ${C ? `<p class="fine">Is it right? ${C.pct}% of your last ${C.n} urges fell in the hours Myo rates moderate or high, which cover ${C.cover}% of the day${C.pct > C.cover ? '' : ', so it isn’t picking up much yet'}. It learned from these same urges, so trust it more after a few weeks of logs.</p>` : '<p class="fine">Once you’ve logged a few urges, Myo shows how often they land in the hours it flags.</p>'}</section>
      <section class="card"><div class="card-h"><h2>Log an urge</h2><span class="muted small">Takes 15 seconds</span></div>
        <form data-submit="nr-urge" class="stack-sm"><div class="form-grid">
          <label class="field" for="nr-ut"><span>What for?</span><select id="nr-ut" name="t">${(T.length ? TARGETS.filter(([k]) => T.includes(k)) : TARGETS).map(([k, l]) => `<option value="${k}">${esc(l)}</option>`).join('')}</select></label>
          <label class="field" for="nr-un"><span>How strong (1 to 10)</span><input id="nr-un" name="n" type="number" min="1" max="10" step="1" value="5" required></label></div>
          <fieldset class="nr-checks"><legend>What set it off?</legend>${TRIG.map((x, i) => `<label class="nr-check"><input type="checkbox" name="g${i}"> ${esc(x)}</label>`).join('')}</fieldset>
          <fieldset class="nr-checks"><legend>Did you act on it?</legend><label class="nr-check"><input type="radio" name="a" value="0" checked> No, it passed</label><label class="nr-check"><input type="radio" name="a" value="1"> Yes</label></fieldset>
          <label class="field" for="nr-uh"><span>What helped, if anything</span><input id="nr-uh" name="h" maxlength="120"></label>
          <div class="row"><button class="btn sm">Save</button><button type="button" class="btn ghost sm" data-act="nr-tab" data-t="guide">Ride it out with the timer</button></div></form>
        ${recent.length ? `<ul class="mind-hist">${recent.map((u) => `<li><span>${esc(new Date(u.at).toLocaleString([], { weekday: 'short', hour: 'numeric', minute: '2-digit' }))}</span><b>${esc(TNAME[u.t] || u.t)}</b><span class="num">${esc(String(u.n))}/10</span>${pill(u.acted ? 'warn' : 'good', u.acted ? 'acted' : 'passed')}</li>`).join('')}</ul><button class="btn ghost sm" data-act="nr-urge-clear">Clear urge log</button>` : ''}</section></div>
      <section class="card"><div class="card-h"><h2>Early warning signs</h2><span class="muted small">Last 7 to 14 days</span></div>
        ${W.length ? `<ul class="nr-list">${W.map(([st, t, r, l]) => `<li>${pill(st, 'Check in')} <span>${esc(t)}</span>${r && l ? ` <a class="small" href="#${r}">${esc(l)}</a>` : ''}</li>`).join('')}</ul>` : '<p class="small">Nothing stands out in what you’ve logged.</p>'}
        <p class="fine">These are prompts to check in, not diagnoses. Myo can’t tell whether something is an illness or an addiction; a clinician can.</p></section>
      ${help()}`;
  }

  /* ── Guide: intrinsic and extrinsic, if-then plans, urge timer, 8 weeks ── */
  function guide() {
    const d = read(), P = d.plan || {}, V = P.values || [], E = P.env || {}, Wk = P.weeks || {}, I = P.ifthen || [];
    const imp = num(P.imp), conf = num(P.conf), doneW = Object.values(Wk).filter(Boolean).length;
    return `<div class="grid g-2"><section class="card"><div class="card-h"><h2>Your reasons</h2><span class="muted small">Intrinsic motivation</span></div>
        <p class="small">Change lasts longest when it comes from your own reasons and values, not pressure. Pick up to three values this change serves.</p>
        <div class="nr-chips">${VALUES.map((v) => `<button type="button" class="chip-btn${V.includes(v) ? ' on' : ''}" aria-pressed="${V.includes(v)}" data-act="nr-value" data-v="${esc(v)}">${esc(v)}</button>`).join('')}</div>
        <form data-submit="nr-why" class="stack-sm">
          <label class="field" for="nr-why"><span>Why does this matter to you?</span><textarea id="nr-why" name="why" rows="3" maxlength="400">${esc(P.why || '')}</textarea></label>
          <div class="form-grid"><label class="field" for="nr-imp"><span>How important is it, 0 to 10?</span><input id="nr-imp" name="imp" type="number" min="0" max="10" value="${imp ?? ''}"></label>
          <label class="field" for="nr-conf"><span>How confident are you, 0 to 10?</span><input id="nr-conf" name="conf" type="number" min="0" max="10" value="${conf ?? ''}"></label></div>
          <button class="btn sm">Save</button></form>
        ${imp != null && imp >= 2 ? `<p class="small">Why a ${imp} and not a ${imp - 2}? Your answer is your own best reason.</p>` : ''}
        ${conf != null && conf < 7 ? '<p class="small">What would move your confidence up one point? Often it’s a smaller first step or one person on your side.</p>' : ''}</section>
      <section class="card"><div class="card-h"><h2>Shape your surroundings</h2><span class="muted small">Extrinsic levers</span></div>
        <p class="small">Cues, friction, rewards and people steer behaviour more than willpower. Tick what you’ve done.</p>
        <ul class="nr-env">${ENV.map((t, i) => `<li><label class="nr-check"><input type="checkbox" data-change="nr-env" data-i="${i}" ${E[i] ? 'checked' : ''}> ${esc(t)}</label></li>`).join('')}</ul></section></div>
      <div class="grid g-2"><section class="card"><div class="card-h"><h2>If-then plans</h2><span class="muted small">Decide before the moment</span></div>
        <p class="small">Plans in the form “if this happens, then I will do that” roughly double the follow-through of a plain goal across many studies.</p>
        ${I.length ? `<ul class="nr-list">${I.map((x, i) => `<li><span>If <b>${esc(x.if)}</b>, then I will <b>${esc(x.then)}</b>.</span><button class="btn ghost sm" data-act="nr-ifthen-x" data-i="${i}" aria-label="Remove this plan">Remove</button></li>`).join('')}</ul>` : ''}
        <form data-submit="nr-ifthen" class="form-grid"><label class="field" for="nr-if"><span>If…</span><input id="nr-if" name="if" maxlength="80" required placeholder="it’s 9 pm and I’m bored"></label>
          <label class="field" for="nr-then"><span>then I will…</span><input id="nr-then" name="then" maxlength="80" required placeholder="make tea and call Sam"></label><div class="form-end"><button class="btn sm">Add plan</button></div></form></section>
      <section class="card"><div class="card-h"><h2>Ride out an urge</h2><span class="muted small">10 minutes</span></div>
        <p class="small">Urges rise, peak and fade if you don’t feed them. Notice where you feel it, breathe, and watch it change.</p>
        <div class="nr-timer" id="nr-timer" aria-live="polite">${N.timer ? '' : '<b class="num">10:00</b><span class="small muted">Ready</span>'}</div>
        <div class="row">${N.timer ? '<button class="btn ghost sm" data-act="nr-timer-stop">Stop</button>' : '<button class="btn sm" data-act="nr-timer">Start the timer</button>'}</div></section></div>
      <section class="card"><div class="card-h"><h2>Rewire in 8 weeks</h2><span class="muted small">${doneW} of 8 done</span></div>
        <p class="small">Habits are learned loops of cue, routine and reward. With repetition, sleep and a better routine in the middle, the brain rebuilds the loop. One focus a week:</p>
        <ol class="nr-weeks">${WEEKS.map(([t, b], i) => `<li class="${Wk[i] ? 'done' : ''}"><label class="nr-check"><input type="checkbox" data-change="nr-week" data-i="${i}" ${Wk[i] ? 'checked' : ''}> <b>Week ${i + 1}: ${esc(t)}</b></label><span class="small block">${esc(b)}</span></li>`).join('')}</ol></section>`;
  }

  const SOURCES = [
    ['Volkow et al. 2012: sleep deprivation lowers dopamine D2/D3 receptor availability (J Neurosci)', 'Evidence that sleep deprivation downregulates dopamine D2R in ventral striatum in the human brain'],
    ['Leproult et al. 1997: sleep loss raises cortisol the next evening (Sleep)', 'Sleep loss results in an elevation of cortisol levels the next evening'],
    ['Lambert et al. 2002: sunlight, season and brain serotonin turnover (Lancet)', 'Effect of sunlight and season on serotonin turnover in the brain'],
    ['Schultz, Dayan and Montague 1997: dopamine as a reward-prediction signal (Science)', 'A neural substrate of prediction and reward'],
    ['Salimpoor et al. 2011: dopamine release at peak emotion in music (Nat Neurosci)', 'Anatomically distinct dopamine release during anticipation and experience of peak emotion to music'],
    ['Šrámek et al. 2000: cold water immersion, noradrenaline and dopamine (Eur J Appl Physiol)', 'Human physiological responses to immersion into water of different temperatures'],
    ['Siebers et al. 2021: exercise euphoria and endocannabinoids (Psychoneuroendocrinology)', 'Exercise-induced euphoria and anxiolysis do not depend on endogenous opioids in humans'],
    ['Manninen et al. 2017: social laughter releases endogenous opioids (J Neurosci)', 'Social laughter triggers endogenous opioid release in humans'],
    ['Hunter, Gillespie and Chen 2019: nature experiences lower salivary cortisol (Front Psychol)', 'Urban nature experiences reduce stress in the context of daily life based on salivary biomarkers'],
    ['Koob and Volkow 2016: the neurobiology of addiction (Lancet Psychiatry)', 'Neurobiology of addiction: a neurocircuitry analysis'],
    ['Ryan and Deci 2000: self-determination theory, intrinsic motivation (Am Psychol)', 'Self-determination theory and the facilitation of intrinsic motivation, social development, and well-being'],
    ['Gollwitzer and Sheeran 2006: if-then plans, a meta-analysis', 'Implementation intentions and goal achievement: a meta-analysis of effects and processes'],
    ['Bowen and Marlatt 2009: urge surfing (Psychol Addict Behav)', 'Surfing the urge: brief mindfulness-based intervention for college student smokers']
  ];
  const how = () => `<div class="grid g-2"><section class="card"><div class="card-h"><h2>How the model works</h2></div>
      <p class="small">Everything that reaches your brain is an input: light through your eyes, sound, touch, food, caffeine, alcohol and other substances, movement, sleep, the people around you and the stress you carry. Myo reads the inputs it already holds (sleep, HRV and resting heart rate from wearables, training, Mind check-ins, the Substances and Connection logs, meals, the face-scan pulse) plus what you log here.</p>
      <p class="small">Each input has a direction and a size for each system, taken from human studies, listed below. A system’s gauge adds them up: the middle is neutral, right is supported, left is under strain. The list under each gauge shows the inputs behind it.</p>
      <p class="small">The face-scan pulse comes from Myo’s Face and voice page, inspired by research on reading facial skin micro-movements (Q.ai’s field). Myo isn’t affiliated with Q.ai. Video stays on your device.</p></section>
    <section class="card"><div class="card-h"><h2>What it can’t do</h2></div>
      <ul class="nr-list"><li>It can’t measure dopamine, serotonin or any brain chemical. Nothing you can wear or hold can; research uses PET scans or probes during surgery.</li>
      <li>It can’t diagnose depression, addiction or any other condition, and it isn’t a treatment.</li>
      <li>It leaves medicines out on purpose. Myo never suggests starting, stopping or changing one.</li>
      <li>It never stimulates your brain or body.</li>
      <li>Urge forecasts learn from your own log; with few entries they use a general evening-heavy pattern.</li></ul>
      <p class="fine">Stopping alcohol, benzodiazepines or opioids suddenly after daily use can be dangerous. Talk to a doctor first.</p></section></div>
    <section class="card"><div class="card-h"><h2>Sources</h2><span class="muted small">Opens a PubMed search for each paper</span></div>
      <ul class="nr-src">${SOURCES.map(([l, t]) => `<li><a href="https://pubmed.ncbi.nlm.nih.gov/?term=${encodeURIComponent(t)}" target="_blank" rel="noopener">${esc(l)}</a></li>`).join('')}</ul></section>`;

  const help = () => `<section class="card"><div class="card-h"><h2>Support</h2><span class="muted small">United States, free</span></div>
      <ul class="mind-help"><li><b>SAMHSA National Helpline</b><span><a href="tel:18006624357">1-800-662-4357</a>: treatment referral for substance use and mental health, 24/7, confidential.</span></li>
      <li><b>Gambling</b><span>Call or text <a href="tel:18005224700">1-800-GAMBLER</a> (1-800-522-4700).</span></li>
      <li><b>Quitline</b><span><a href="tel:18007848669">1-800-QUIT-NOW</a>: free help to stop smoking or vaping.</span></li>
      <li><b>In crisis</b><span>Call or text <a href="tel:988">988</a>. In an emergency call <a href="tel:911">911</a>.</span></li>
      <li><b>Find treatment</b><span><a href="https://findtreatment.gov" target="_blank" rel="noopener">findtreatment.gov</a></span></li></ul></section>`;

  /* ── urge timer: 10 minutes, paced breathing (in 4, out 6) ── */
  function paintTimer() {
    const el = document.getElementById('nr-timer'), T = N.timer;
    if (!T) return;
    if (!el) { clearInterval(T.id); N.timer = null; return; }
    const left = Math.max(0, T.end - Date.now()), m = Math.floor(left / 6e4), sec = Math.floor((left % 6e4) / 1e3);
    const ph = Math.floor((Date.now() - T.start) / 1e3) % 10;
    if (!left) { clearInterval(T.id); N.timer = null; el.innerHTML = '<b>Ten minutes done.</b><span class="small">Did it pass?</span><div class="row"><button class="btn sm" data-act="nr-timer-done" data-a="0">It passed</button><button class="btn ghost sm" data-act="nr-timer-done" data-a="1">I acted on it</button></div>'; return; }
    el.innerHTML = `<b class="num">${m}:${String(sec).padStart(2, '0')}</b><span class="nr-breath ${ph < 4 ? 'in' : 'out'}">${ph < 4 ? 'Breathe in…' : 'Breathe out slowly…'}</span>`;
  }

  OS.register('neuro', {
    title: 'Brain chemistry', icon: 'chem',
    render(s) {
      const body = { now, log: logTab, predict, guide, how }[N.tab](s);
      return `${OS.ui.head('Neuromodulators · urges · behaviour', 'Brain chemistry', 'What today’s inputs push on in your brain, the hours when urges are most likely, and help to change habits for good. A model built from your data, not a brain scan. It stays on this device.')}
        <div class="seg kt-tabs" role="tablist" aria-label="Brain chemistry">${TABS.map(([k, l]) => `<button role="tab" aria-selected="${N.tab === k}" data-act="nr-tab" data-t="${k}">${l}</button>`).join('')}</div>
        ${body}`;
    }
  });
  const save = (fn) => { const d = read(); fn(d); write(d); };
  OS.act('nr-tab', (el, e) => { if (e) e.preventDefault(); N.tab = el.dataset.t; OS.render(); if (N.tab === 'guide' && N.timer) paintTimer(); });
  OS.act('nr-save', (f) => {
    const fd = new FormData(f), rec = {};
    ['light', 'screen', 'people', 'nature', 'calm', 'focus', 'pain'].forEach((k) => { const v = num(fd.get(k)); if (v != null) rec[k] = k === 'pain' ? clamp(Math.round(v), 0, 10) : Math.max(0, v); });
    ['cold', 'music', 'touch', 'win', 'lonely', 'hungry', 'bet'].forEach((k) => { if (fd.get(k)) rec[k] = true; });
    save((d) => { d.days = d.days || {}; d.days[dayKey()] = rec; const keep = Object.keys(d.days).sort().slice(-180); d.days = Object.fromEntries(keep.map((k) => [k, d.days[k]])); });
    N.tab = 'now'; OS.render(); OS.toast('Saved on this device');
  });
  OS.act('nr-target', (el) => save((d) => { const T = new Set(d.targets || []); T.has(el.dataset.k) ? T.delete(el.dataset.k) : T.add(el.dataset.k); d.targets = [...T]; }) || OS.render());
  OS.act('nr-urge', (f) => {
    const fd = new FormData(f), trig = TRIG.filter((_, i) => fd.get('g' + i));
    const u = { at: new Date().toISOString(), t: String(fd.get('t') || 'other'), n: clamp(Math.round(num(fd.get('n')) || 5), 1, 10), trig, acted: fd.get('a') === '1', h: String(fd.get('h') || '').trim().slice(0, 120) };
    save((d) => { d.urges = (d.urges || []).concat([u]).slice(-1000); });
    OS.render(); OS.toast(u.acted ? 'Logged. Every log makes the forecast sharper.' : 'Logged. Well done riding it out.');
  });
  OS.act('nr-urge-clear', () => { if (!confirm('Delete your urge log from this device?')) return; save((d) => { d.urges = []; }); OS.render(); });
  OS.act('nr-value', (el) => save((d) => { d.plan = d.plan || {}; const V = new Set(d.plan.values || []), v = el.dataset.v; if (V.has(v)) V.delete(v); else if (V.size < 3) V.add(v); else OS.toast('Pick up to three'); d.plan.values = [...V]; }) || OS.render());
  OS.act('nr-why', (f) => { const fd = new FormData(f); save((d) => { d.plan = d.plan || {}; d.plan.why = String(fd.get('why') || '').trim().slice(0, 400); const i = num(fd.get('imp')), c = num(fd.get('conf')); d.plan.imp = i == null ? null : clamp(Math.round(i), 0, 10); d.plan.conf = c == null ? null : clamp(Math.round(c), 0, 10); }); OS.render(); OS.toast('Saved on this device'); });
  OS.act('nr-ifthen', (f) => { const fd = new FormData(f), a = String(fd.get('if') || '').trim(), b = String(fd.get('then') || '').trim(); if (!a || !b) return; save((d) => { d.plan = d.plan || {}; d.plan.ifthen = (d.plan.ifthen || []).concat([{ if: a.slice(0, 80), then: b.slice(0, 80) }]).slice(-12); }); OS.render(); });
  OS.act('nr-ifthen-x', (el) => { save((d) => { d.plan = d.plan || {}; (d.plan.ifthen || []).splice(+el.dataset.i, 1); }); OS.render(); });
  OS.change('nr-env', (el) => save((d) => { d.plan = d.plan || {}; d.plan.env = d.plan.env || {}; d.plan.env[el.dataset.i] = el.checked; }));
  OS.change('nr-week', (el) => { save((d) => { d.plan = d.plan || {}; d.plan.weeks = d.plan.weeks || {}; d.plan.weeks[el.dataset.i] = el.checked; }); OS.render(); });
  OS.act('nr-timer', () => { const t = Date.now(); N.timer = { start: t, end: t + 6e5, id: setInterval(paintTimer, 500) }; OS.render(); paintTimer(); });
  OS.act('nr-timer-stop', () => { if (N.timer) clearInterval(N.timer.id); N.timer = null; OS.render(); });
  OS.act('nr-timer-done', (el) => {
    const acted = el.dataset.a === '1';
    save((d) => { const U = d.urges || [], last = U[U.length - 1]; if (last && Date.now() - Date.parse(last.at) < 30 * 6e4) { last.acted = acted; last.h = last.h || 'Urge timer'; } else U.push({ at: new Date().toISOString(), t: (d.targets || [])[0] || 'other', n: 5, trig: [], acted, h: 'Urge timer' }); d.urges = U.slice(-1000); });
    OS.render(); OS.toast(acted ? 'Logged. Tomorrow is a new try.' : 'It passed. That’s the loop getting weaker.');
  });

  OS.neuro = {
    read, model, forecast,
    status(s) {
      try { const M = model(s), n = M.sys.filter((x) => x.band[0] === 'warn').length; return !M.used ? ['Log today to see your brain chemistry', 'muted'] : n ? [`${n} system${n > 1 ? 's' : ''} under strain today`, 'warn'] : ['No system under strain today', 'good']; } catch { return null; }
    }
  };
})();
