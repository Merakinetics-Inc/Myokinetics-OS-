/* ═══ MYO — ONBOARD: the first-week plan engine, shared by start.html (the public start page) and the app ═══
   A visitor picks up to three goals, the time they have most days and what they already own; build() turns that
   into a seven-day plan of small steps, each linked to the Myo page that runs it. No OS dependency, so the start
   page can load it alone. The pick is saved in this browser only (localStorage myo-start) when the visitor taps
   "Start Myo with this plan"; the app then shows the plan on Welcome and the day's steps on Today.
   Nothing here leaves the device. The one exception is the opt-in usage analytics (js/analytics.js): if the member
   allowed analytics, the app sends the channel they came from (a name from SOURCES, never the goals) once.
   Wording rules: small, safe steps; no diagnosis, no medicines, no promises of results. */
(function () {
  'use strict';
  const KEY = 'myo-start';
  const TIMES = [[5, '5 min'], [15, '15 min'], [30, '30 min +']];
  const KIT = [
    ['wear', 'A wearable or phone health app', 'Oura, WHOOP, Apple Health or Health Connect'],
    ['labs', 'Recent lab results', 'A blood test from the last year'],
    ['gym', 'Weights or a gym', 'At home or at a gym'],
    ['aps', 'Merakinetics equipment', 'APS Machine, ISO Flow or Dumbbell Hangers']
  ];
  // channels a start-page link can carry (?src= or ?utm_source=); anything else is saved as "other"
  const SOURCES = ['instagram', 'linkedin', 'facebook', 'tiktok', 'youtube', 'website', 'wefunder', 'email', 'flyer', 'qr',
    'hangers', 'aps', 'event', 'clinic', 'gym', 'coach', 'ambassador', 'friend', 'press'];
  const BODY = [['nervous', 'Nervous'], ['endocrine', 'Endocrine'], ['cardio', 'Heart and blood vessels'], ['resp', 'Respiratory'],
    ['immune', 'Immune and lymphatic'], ['digestive', 'Digestive'], ['urinary', 'Kidneys and urinary'], ['muscle', 'Muscular'],
    ['skeletal', 'Skeletal'], ['skin', 'Skin'], ['repro', 'Reproductive'], ['senses', 'Senses']];
  const LIFE = [['sleep', 'Sleep'], ['move', 'Movement and fitness'], ['food', 'Food and drink'], ['mind', 'Mind and emotions'],
    ['people', 'Relationships'], ['purpose', 'Purpose'], ['work', 'Work and learning'], ['money', 'Money'], ['home', 'Home and environment'],
    ['subst', 'Alcohol and nicotine'], ['sex', 'Sexual health'], ['family', 'Family and caregiving'], ['play', 'Play, rest and nature'],
    ['safety', 'Safety'], ['prevent', 'Check-ups and screening'], ['ahead', 'Ageing and planning ahead']];

  // v(a, b, c): the text for 5, 15 or 30+ minutes a day
  const v = (a, b, c) => (t) => [a, b, c][t];
  const GOALS = [
    { id: 'strength', label: 'Get stronger', sub: 'Build strength and muscle safely', body: ['muscle', 'skeletal'], life: ['move'],
      watch: ['Sessions and training volume', 'Readiness', 'Your main lifts'],
      steps: [
        ['First strength session', (t, k) => (k.gym || k.aps
          ? v('One easy set each of a squat, a push and a pull', 'Three moves, 2 to 3 sets, stopping 2 to 3 reps before failure', 'A full-body session from Training, stopping 2 reps before failure')(t)
          : v('One easy round of squats, wall push-ups and a plank', 'Two rounds of squats, push-ups and backpack rows', 'A full bodyweight session from Training')(t)), 'training'],
        ['Check your form', 'Film one set with the AR form check and fix the one thing it flags', 'ar'],
        ['Second session, one small step up', 'Repeat your first session with one more rep or a little more load', 'training']] },
    { id: 'fat', label: 'Lose fat', sub: 'Steadily, without crash diets', body: ['digestive', 'endocrine'], life: ['food', 'move'],
      watch: ['7-day average weight', 'Protein', 'Steps'],
      steps: [
        ['Log a normal day', 'Log or photograph what you eat without changing anything, so Myo learns your starting point', 'food'],
        ['Protein at every meal', 'Myo sets a protein target from your weight and goal', 'fuel'],
        ['Walk after your biggest meal', v('A 5-minute walk', 'A 10 to 15-minute walk', 'A 20 to 30-minute walk'), 'today']] },
    { id: 'sleep', label: 'Sleep better', sub: 'Fall asleep easier, wake up rested', body: ['nervous'], life: ['sleep'],
      watch: ['Hours slept', 'Bedtime consistency', 'Overnight HRV, with a wearable'],
      steps: [
        ['Pick a fixed wake time', 'The same wake time every day this week, weekends too, with a wind-down reminder', 'sleep'],
        ['Morning light', v('5 minutes outside within an hour of waking', '10 minutes outside soon after waking', 'A 20 to 30-minute morning walk outside'), 'sleep'],
        ['Earlier caffeine cut-off', 'No caffeine after early afternoon, then see what changes in your sleep', 'sleep']] },
    { id: 'energy', label: 'More energy', sub: 'Fewer afternoon slumps', body: ['endocrine', 'cardio'], life: ['sleep', 'food'],
      watch: ['Energy ratings', 'Sleep', 'Water'],
      steps: [
        ['Rate your energy three times', 'Morning, afternoon and evening, 1 to 10, in your Journal', 'journal'],
        ['Water and a protein breakfast', 'Myo sets your water target; start the day with some protein', 'fuel'],
        ['Movement breaks', v('Two 2-minute movement breaks', 'Three 5-minute breaks from long sitting', 'A 10-minute break every couple of hours'), 'today']] },
    { id: 'stress', label: 'Stress less', sub: 'Calmer days, better recovery', body: ['nervous', 'endocrine'], life: ['mind', 'play'],
      watch: ['Stress check-ins', 'Resting heart rate and HRV', 'Sleep'],
      note: 'If you feel unable to cope or think about harming yourself, call or text 988 in the US, or call your local emergency number.',
      steps: [
        ['Two-minute check-in', 'A quick mood and stress check in Mind', 'mind'],
        ['Slow breathing', v('2 minutes of slow breathing', '5 minutes of slow breathing, about six breaths a minute', '10 minutes of slow breathing or a guided session'), 'mind'],
        ['One thing that helped', 'One line in your Journal about what eased the day', 'journal']] },
    { id: 'recover', label: 'Recover from an injury', sub: 'Move again, with a plan', body: ['muscle', 'skeletal'], life: ['move', 'prevent'],
      watch: ['Pain, 0 to 10', 'Range of motion', 'Sessions done'],
      note: 'If a clinician is treating you, follow their plan first. Myo doesn’t diagnose injuries and tells you when to get one checked.',
      steps: [
        ['Map where it hurts', 'Mark the spot and rate it; Myo flags signs that need a clinician', 'pt'],
        ['Gentle range of motion', 'The first stage of your physical therapy plan, in the pain-free range only', 'pt'],
        ['Recovery session', v('5 minutes of heat or a short sound bath', 'A 15-minute recovery session', 'A full session of heat, cold or a sound bath'), 'recovery']] },
    { id: 'heart', label: 'Heart and fitness', sub: 'More stamina, a stronger heart', body: ['cardio', 'resp'], life: ['move'],
      watch: ['Resting heart rate', 'Zone 2 minutes', 'Estimated VO2 max'],
      note: 'If you have chest pain, fainting or a known heart condition, check with a clinician before harder exercise.',
      steps: [
        ['Find your zones', 'Myo works out your heart-rate zones from your age and resting heart rate', 'heart'],
        ['Easy cardio', v('A brisk 5-minute walk', 'A brisk 15-minute walk or ride, easy enough to talk', '30 to 40 minutes of easy cardio, easy enough to talk'), 'training'],
        ['Morning resting heart rate', 'Take it on waking, or let your wearable do it', 'heart']] },
    { id: 'longevity', label: 'Age well', sub: 'Stay strong, sharp and independent', body: ['cardio', 'muscle', 'nervous'], life: ['ahead', 'prevent'],
      watch: ['Pace of aging, with labs', 'Biomarker scorecard', 'Strength and VO2 max'],
      steps: [
        ['See where you stand', 'Your pace of aging and biomarker scorecard from what you have', 'longevity'],
        ['Check your screenings', 'Care and calendar lists the check-ups and screenings for your age', 'care'],
        ['Strength and cardio, both', v('A 5-minute strength round and a brisk walk', 'One short strength session and one brisk walk', 'One strength session and one 30-minute cardio session'), 'training']] },
    { id: 'food', label: 'Eat better', sub: 'Simple meals you actually like', body: ['digestive'], life: ['food'],
      watch: ['Protein', 'Fibre', 'Water'],
      steps: [
        ['Plan three dinners', 'Kitchen builds meals around foods you already like', 'kitchen'],
        ['A plant at two meals', 'A vegetable, fruit, beans or a whole grain; Myo counts your fibre', 'food'],
        ['Gut check', 'A short gut log: comfort, bloating and regularity', 'gut']] },
    { id: 'people', label: 'Feel more connected', sub: 'More time with people who matter', body: ['nervous'], life: ['people', 'purpose', 'play'],
      watch: ['Contact with people you care about', 'Loneliness check', 'Time outdoors and at play'],
      steps: [
        ['Loneliness check', 'Three short questions you can repeat each month', 'social'],
        ['Reach out to one person', 'A message or call to someone you haven’t spoken to in a while', 'social'],
        ['Plan one thing together', 'A walk, a class or a meal with someone this week', 'social']] },
    { id: 'drink', label: 'Drink or smoke less', sub: 'Cut down or quit, at your pace', body: ['digestive', 'resp'], life: ['subst'],
      watch: ['Drinks or cigarettes a week', 'Days without', 'Sleep on those nights'],
      note: 'If you drink heavily every day, don’t stop suddenly: talk to a clinician first, because alcohol withdrawal can be dangerous.',
      steps: [
        ['Count a normal week', 'Log drinks or cigarettes without changing anything yet', 'substances'],
        ['Where do you stand?', 'The three-question AUDIT-C, or the nicotine check', 'substances'],
        ['Two days without', 'Pick two days off and let Myo compare your sleep on those nights', 'substances']] },
    { id: 'event', label: 'Train for an event', sub: 'A race, a game or a big hike', body: ['muscle', 'cardio', 'resp'], life: ['move', 'purpose'],
      watch: ['Readiness', 'Training load', 'Sleep'],
      steps: [
        ['Set the date', 'Add your event and Myo counts the weeks back from it', 'athlete'],
        ['Baseline test', 'A timed effort, or the test your sport uses', 'athlete'],
        ['First planned week', 'Myo spreads hard and easy days around your readiness', 'training']] }
  ];
  const byId = (id) => GOALS.find((g) => g.id === id);
  // "Sleep better, get stronger and drink or smoke less"
  function sentence(ids) {
    const L = ids.map(byId).filter(Boolean).map((g, i) => (i ? g.label.charAt(0).toLowerCase() + g.label.slice(1) : g.label));
    return L.length > 1 ? `${L.slice(0, -1).join(', ')} and ${L[L.length - 1]}` : L[0] || '';
  }
  const txt = (x, t, k) => (typeof x === 'function' ? x(t, k) : x);

  // clean a pick from any source (URL, storage, form): at most three known goals, a time tier and known kit
  function clean(p) {
    p = p || {};
    const goals = [...new Set((Array.isArray(p.goals) ? p.goals : String(p.goals || '').split(',')).map((x) => String(x).trim()))].filter(byId).slice(0, 3);
    const n = parseInt(p.t, 10), t = Number.isFinite(n) ? Math.max(0, Math.min(2, n)) : 1;
    const kit = [...new Set((Array.isArray(p.kit) ? p.kit : String(p.kit || '').split(',')).map((x) => String(x).trim()))].filter((k) => KIT.some((x) => x[0] === k));
    return { goals, t, kit };
  }

  function build(pick) {
    const P = clean(pick), t = P.t, k = {}; P.kit.forEach((x) => { k[x] = true; });
    const G = P.goals.map(byId);
    const days = [];
    const d1 = [{ t: 'Tell Myo about you', d: 'Age, body size and goal set your targets. Then look at your Whole you map.', r: 'welcome' }];
    if (k.wear) d1.push({ t: 'Connect your wearable or phone health', d: 'Sleep, HRV and steps flow in, so Myo can read your recovery.', r: 'wearables' });
    if (k.aps) d1.push({ t: 'See your Merakinetics equipment in Myo', d: 'Machines shows what each unit will track. Live connection to your equipment is on the way.', r: 'machines' });
    days.push({ n: 1, title: 'Start', items: d1 });
    // goal steps, round-robin so each goal gets its first step early
    const queue = k.labs ? [{ t: 'Add your lab results', d: 'Upload a PDF or type in the numbers. Myo scores every marker.', r: 'biology' }] : [];
    for (let i = 0; i < 3; i++) G.forEach((g) => { const s = g.steps[i]; queue.push({ t: s[0], d: txt(s[1], t, k), r: s[2], g: g.label }); });
    // spread evenly over days 2 to 6: at most two steps a day
    const mid = [[], [], [], [], []];
    queue.forEach((q, i) => { mid[Math.floor((i * 5) / queue.length)].push(q); });
    const FILL = [
      { t: 'Ask Myo one question', d: 'For example: what should I focus on this week? Myo answers from your own data.', r: 'coach' },
      { t: 'Rest and recover', d: v('Five easy minutes of stretching', 'A 15-minute walk or easy stretch', 'An easy walk, a stretch or a recovery session')(t), r: 'recovery' },
      { t: 'Look at your Whole you map', d: 'See which parts of your body and life Myo already has data for.', r: 'whole' }
    ];
    let f = 0;
    mid.forEach((items, i) => {
      if (!items.length) items.push(FILL[f++ % FILL.length]);
      days.push({ n: i + 2, title: items[0].g || items[0].t, items });
    });
    days.push({ n: 7, title: 'Look back', items: [{ t: 'See what changed', d: 'Insights compares your week with where you started, and shows whether it’s working for you.', r: 'insights' }] });
    const body = [...new Set(G.flatMap((g) => g.body))], life = [...new Set(G.flatMap((g) => g.life))];
    // what Myo watches: each goal's measures in turn, so every goal is represented
    const watch = [];
    for (let i = 0; i < 3; i++) G.forEach((g) => { const w = g.watch[i]; if (w && !watch.includes(w) && watch.length < 6) watch.push(w); });
    const notes = G.map((g) => g.note).filter(Boolean);
    return { pick: P, days, body, life, watch, notes, minutes: TIMES[t][0] };
  }

  const dayKey = (d) => { d = d || new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  function source(v) { v = String(v || '').toLowerCase().trim(); return !v ? null : SOURCES.includes(v) ? v : 'other'; }
  function ref(v) { v = String(v || '').trim(); return /^[a-z0-9][a-z0-9-]{2,23}$/i.test(v) ? v.toLowerCase() : null; }
  function read() { try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (!s || !s.goals) return null; const c = clean(s); return c.goals.length ? Object.assign({}, s, c) : null; } catch { return null; } }
  function write(p) { try { p == null ? localStorage.removeItem(KEY) : localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* private mode */ } }
  function save(pick, extra) {
    const c = clean(pick);
    if (!c.goals.length) return null;
    const p = Object.assign({ v: 1 }, c, { at: new Date().toISOString(), start: dayKey(), src: (extra && extra.src) || null, ref: (extra && extra.ref) || null });
    write(p);
    return p;
  }
  // which day of the first week today is (1 to 7), or 0 outside it
  function dayNo(p) {
    if (!p || !p.start) return 0;
    const a = p.start.split('-').map(Number), s = new Date(a[0], a[1] - 1, a[2]), n = new Date(); n.setHours(0, 0, 0, 0);
    const d = Math.round((n - s) / 864e5) + 1;
    return d >= 1 && d <= 7 ? d : 0;
  }
  // a start-page link that reopens this pick (for sharing with a friend)
  function link(pick, base, src) {
    const c = clean(pick), q = new URLSearchParams();
    if (c.goals.length) q.set('g', c.goals.join(','));
    q.set('t', String(c.t));
    if (src) q.set('src', src);
    return `${base}?${q.toString()}`;
  }

  window.MyoOnboard = { KEY, TIMES, KIT, GOALS, BODY, LIFE, SOURCES, clean, build, sentence, read, write, save, dayNo, dayKey, source, ref, link };
})();
