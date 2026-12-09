/* ═══ MYO — MIND-BODY PRACTICE: consciousness, meditation, yoga, breath and sound in one daily protocol ═══
   Today          · a session built from the goal and minutes the member picks, fitted to today's stress (Mind
                    check-in), readiness, time of day, recovery after surgery, pregnancy and a safety check; a guided
                    player with a breath pacer, pose figures, bowl bells, an optional drone, cues read aloud and
                    mind-wandering checks; calm rated before and after
   Meditation     · nine techniques (focused attention, body scan, deep rest, open awareness, noting, kindness, walking,
                    awareness of awareness, silent sitting), six breath patterns and an eight-week course
   Yoga           · 24 poses drawn as simple stick figures, with cues, easier options and who should skip them; six
                    sequences that leave out what the safety check rules out
   Sound          · humming, toning, a bell timer, singing bowls (Sonosphere on Recovery), music and binaural beats,
                    each graded by the evidence behind it
   Consciousness  · level and content of consciousness, a day of states, the wandering mind, two kinds of attention
                    practice, the main scientific theories and what the 2025 adversarial test found; the member's own
                    attention checks
   Progress       · minutes, sessions, calm before and after, attention, the course, safety and sources
   Privacy: sessions, ratings, notes and the safety check stay on this device (localStorage "myo-practice"); they are in
   "Download my data" and removed by "Delete my data". Myo AI gets numbers only (minutes, sessions, calm change,
   attention, course week, the physical safety-check items), never notes or the mental-health items. Myo never suggests medicines or drugs to change consciousness. */
(function () {
  'use strict';
  const { esc, icon, pill, dayKey, addDays } = OS;
  const KEY = 'myo-practice';
  let MEM = null;   // when storage is blocked
  const read = () => { if (MEM) return MEM; try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { return {}; } };
  const write = (d) => { try { localStorage.setItem(KEY, JSON.stringify(d)); MEM = null; } catch { MEM = d; } };
  function data() {
    const d = read();
    d.log = Array.isArray(d.log) ? d.log.filter((x) => x && typeof x.d === 'string') : [];
    d.screen = d.screen && typeof d.screen === 'object' ? d.screen : {};
    d.prefs = Object.assign({ goal: 'calm', min: 10, bells: true, drone: true, voice: false, probes: true, weekGoal: 70 }, d.prefs || {});
    return d;
  }
  const save = (fn) => { const d = data(); fn(d); d.log = d.log.slice(-400); write(d); };

  /* ── sources: [title, PMID, short label] ── */
  const SRC = {
    goyal: ['Meditation programs for psychological stress and well-being: a systematic review and meta-analysis', 24395196, 'Goyal 2014'],
    khoury: ['Mindfulness-based stress reduction for healthy individuals: a meta-analysis', 25818837, 'Khoury 2015'],
    kuyken: ['Efficacy of mindfulness-based cognitive therapy in prevention of depressive relapse: an individual patient data meta-analysis', 27119968, 'Kuyken 2016'],
    farias: ['Adverse events in meditation practices and meditation-based therapies: a systematic review', 32820538, 'Farias 2020'],
    pascoe: ['Mindfulness mediates the physiological markers of stress: systematic review and meta-analysis', 28863392, 'Pascoe 2017'],
    tang: ['The neuroscience of mindfulness meditation', 25783612, 'Tang 2015'],
    lutz: ['Attention regulation and monitoring in meditation', 18329323, 'Lutz 2008'],
    galante: ['Effect of kindness-based meditation on health and well-being: a systematic review and meta-analysis', 24979314, 'Galante 2014'],
    kjaer: ['Increased dopamine tone during meditation-induced change of consciousness', 11958969, 'Kjaer 2002'],
    balban: ['Brief structured respiration practices enhance mood and reduce physiological arousal', 36630953, 'Balban 2023'],
    laborde: ['Effects of voluntary slow breathing on heart rate and heart rate variability: a systematic review and meta-analysis', 35623448, 'Laborde 2022'],
    zaccaro: ['How breath-control can change your life: a systematic review on psycho-physiological correlates of slow breathing', 30245619, 'Zaccaro 2018'],
    lehrer: ['Heart rate variability biofeedback improves emotional and physical health and performance: a systematic review and meta analysis', 32385728, 'Lehrer 2020'],
    weitzberg: ['Humming greatly increases nasal nitric oxide', 12119224, 'Weitzberg 2002'],
    kalyani: ["Neurohemodynamic correlates of 'OM' chanting: a pilot functional magnetic resonance imaging study", 21654968, 'Kalyani 2011'],
    wieland: ['Yoga for chronic non-specific low back pain (Cochrane review)', 36398843, 'Wieland 2022'],
    cramerSafe: ['The safety of yoga: a systematic review and meta-analysis of randomized controlled trials', 26116216, 'Cramer 2015'],
    cramerAnx: ['Yoga for anxiety: a systematic review and meta-analysis of randomized controlled trials', 29697885, 'Cramer 2018'],
    cramerDep: ['Yoga for depression: a systematic review and meta-analysis', 23922209, 'Cramer 2013'],
    cramerNeck: ['Effects of yoga on chronic neck pain: a systematic review and meta-analysis', 29050510, 'Cramer 2017'],
    hagins: ['Effectiveness of yoga for hypertension: systematic review and meta-analysis', 23781266, 'Hagins 2013'],
    youkhana: ['Yoga-based exercise improves balance and mobility in people aged 60 and over: a systematic review and meta-analysis', 26707903, 'Youkhana 2016'],
    jasien: ['Intraocular pressure rise in subjects with and without glaucoma during four common yoga positions', 26698309, 'Jasien 2015'],
    acog: ['Physical activity and exercise during pregnancy and the postpartum period: ACOG Committee Opinion 804', 32217980, 'ACOG 2020'],
    goldsby: ['Effects of singing bowl sound meditation on mood, tension, and well-being: an observational study', 27694559, 'Goldsby 2017'],
    argibay: ['Efficacy of binaural auditory beats in cognition, anxiety, and pain perception: a meta-analysis', 30073406, 'Garcia-Argibay 2019'],
    bradt: ['Music interventions for preoperative anxiety (Cochrane review)', 23740695, 'Bradt 2013'],
    dewitte: ['Music therapy for stress reduction: a systematic review and meta-analysis', 33176590, 'de Witte 2022'],
    killingsworth: ['A wandering mind is an unhappy mind', 21071660, 'Killingsworth 2010'],
    smallwood: ['The science of mind wandering: empirically navigating the stream of consciousness', 25293689, 'Smallwood 2015'],
    brewer: ['Meditation experience is associated with differences in default mode network activity and connectivity', 22114193, 'Brewer 2011'],
    mashour: ['Conscious processing and the global neuronal workspace hypothesis', 32135090, 'Mashour 2020'],
    tononi: ['Integrated information theory: from consciousness to its physical substrate', 27225071, 'Tononi 2016'],
    cogitate: ['Adversarial testing of global neuronal workspace and integrated information theories of consciousness', 40307561, 'Cogitate 2025'],
    giacino: ['Practice guideline update recommendations summary: disorders of consciousness', 30098791, 'Giacino 2018']
  };
  const pm = (k) => `https://pubmed.ncbi.nlm.nih.gov/${SRC[k][1]}/`;
  const cite = (keys) => ` <span class="pr-cite">(${keys.map((k) => `<a href="${pm(k)}" target="_blank" rel="noopener">${esc(SRC[k][2])}</a>`).join('; ')})</span>`;

  /* ── breath patterns: phases [cue, seconds, shape in | out | hold] ── */
  const BREATH = {
    sigh: { n: 'Cyclic sighing', ph: [['Breathe in through the nose', 2, 'in'], ['Top up with a short second breath in', 1, 'in'], ['Long, slow breath out through the mouth', 6, 'out']],
      use: 'Two breaths in, one long breath out. In a month-long trial, 5 minutes a day of this lifted mood more than the same time spent in mindfulness meditation.', src: ['balban'] },
    slow: { n: 'Slow breathing, 6 a minute', ph: [['Breathe in', 5, 'in'], ['Breathe out', 5, 'out']],
      use: 'Five seconds in, five out. Raises heart rate variability, a sign of the calming branch of the nervous system, during and after practice.', src: ['laborde', 'zaccaro', 'lehrer'] },
    long: { n: 'Long breath out', ph: [['Breathe in', 4, 'in'], ['Breathe out slowly', 7, 'out']],
      use: 'A longer out-breath for winding down before sleep.', src: ['zaccaro'] },
    box: { n: 'Box breathing', hold: true, ph: [['Breathe in', 4, 'in'], ['Hold', 4, 'hold'], ['Breathe out', 4, 'out'], ['Hold', 4, 'hold']],
      use: 'In, hold, out, hold, four counts each. Steadying before focused work. Breath holds are left out with heart disease, blood pressure that isn\'t controlled, or pregnancy.', src: ['balban'] },
    hum: { n: 'Humming breath (bee breath)', ph: [['Breathe in through the nose', 4, 'in'], ['Hum softly as you breathe out', 8, 'out']],
      use: 'Humming moves air through the sinuses: nasal nitric oxide rose 15-fold in one study. A calming practice, not a treatment.', src: ['weitzberg'] },
    om: { n: 'Toning "Om"', ph: [['Breathe in', 4, 'in'], ['Sound a long "Ommm" as you breathe out', 10, 'out']],
      use: 'A long vowel sound on the out-breath. A small brain-imaging pilot saw changes in calming networks; the evidence is early.', src: ['kalyani'] }
  };
  const breathTxt = (k) => BREATH[k].ph.map(([, s, sh]) => `${sh === 'in' ? 'in' : sh === 'out' ? 'out' : 'hold'} ${s}`).join(' · ');

  /* ── meditation techniques: how-to, and timed cues for the player [fraction of the step, cue] ── */
  const MED = {
    breath: { n: 'Breath focus', fam: 'Focused attention', post: 'Sitting', probes: true, src: ['lutz', 'goyal', 'tang'],
      what: 'Rest attention on the breath and come back each time it wanders. The most studied form of meditation.',
      how: ['Sit upright and relaxed. Close your eyes or rest your gaze on the floor.', 'Feel the breath where it is clearest: nostrils, chest or belly.', 'When you notice the mind has wandered, note where it went and come back. Noticing is the practice.', 'Counting breaths from 1 to 10, then starting again, can help.'],
      cues: [[0, 'Settle. Feel where your body touches the seat.'], [0.08, 'Find the breath where it is clearest.'], [0.3, 'If the mind has wandered, notice where it went, and come back.'], [0.55, 'Count breaths one to ten, then start again, if it helps.'], [0.8, 'Rest with the breath. Nothing to fix.']] },
    bodyscan: { n: 'Body scan', fam: 'Body awareness', post: 'Lying or sitting', probes: false, src: ['goyal', 'khoury'],
      what: 'Move attention slowly through the body, noticing sensation without changing it. The first practice of most eight-week courses.',
      how: ['Lie on your back or sit comfortably.', 'Start at the toes and move attention slowly up through the body.', 'Notice warmth, pressure, tingling or nothing at all. All of it counts.', 'If a part is painful, notice the edges of the feeling, or move on.'],
      cues: [[0, 'Feel the whole body resting and supported.'], [0.08, 'Bring attention to your feet and toes.'], [0.2, 'Lower legs and knees.'], [0.32, 'Thighs and hips.'], [0.44, 'Belly and lower back. Notice the breath moving here.'], [0.56, 'Chest and upper back.'], [0.66, 'Hands, arms and shoulders.'], [0.78, 'Neck, jaw, face and the top of the head.'], [0.9, 'The whole body, breathing.']] },
    nidra: { n: 'Yoga nidra (deep rest)', fam: 'Guided rest', post: 'Lying', probes: false, src: ['kjaer'],
      what: 'A guided rest lying down, between waking and sleep. A small brain-scan study measured a rise in the reward chemical dopamine during it.',
      how: ['Lie on your back (on your side in later pregnancy) with a blanket.', 'Set a short intention in your own words.', 'Follow the cues around the body, then the breath, then feelings of heavy and light.', 'Falling asleep is fine. Before driving, take a minute to wake up fully.'],
      cues: [[0, 'Lie still and let the floor take your weight.'], [0.06, 'Say a short intention to yourself, in your own words.'], [0.14, 'Right hand, right arm, right side of the body.'], [0.26, 'Left hand, left arm, left side of the body.'], [0.38, 'The back of the body, then the front.'], [0.5, 'Count breaths backwards from twenty-seven.'], [0.66, 'Feel the body heavy, sinking. Now light, floating.'], [0.8, 'Picture a calm place you know well.'], [0.92, 'Return to your intention. Then slowly move the fingers and toes.']] },
    open: { n: 'Open awareness', fam: 'Open monitoring', post: 'Sitting', probes: true, src: ['lutz'],
      what: 'Instead of one anchor, rest in awareness of whatever comes: sounds, sensations, thoughts, without following them.',
      how: ['Start with a few breaths to settle.', 'Let attention widen to everything you can hear and feel.', 'When a thought comes, let it pass like a sound in the room.', 'If you get lost, come back to the breath for a moment, then widen again.'],
      cues: [[0, 'A few breaths to settle.'], [0.12, 'Let attention widen to the sounds around you.'], [0.3, 'Include sensations in the body.'], [0.5, 'Thoughts too: let them come and go like sounds.'], [0.75, 'Rest as the space where all of this appears.']] },
    noting: { n: 'Noting', fam: 'Open monitoring', post: 'Sitting', probes: true, src: ['lutz', 'tang'],
      what: 'Label what is happening with a soft word: thinking, hearing, feeling. Labelling helps you step back from thoughts.',
      how: ['Sit comfortably and breathe naturally.', 'Each time something takes your attention, name it softly: "thinking", "hearing", "itching", "planning".', 'Then let it go and wait for the next thing.', 'One word is enough. No need to explain.'],
      cues: [[0, 'Settle with the breath.'], [0.1, 'When something takes your attention, name it softly.'], [0.4, 'Thinking, hearing, feeling. One word, then let go.'], [0.75, 'Notice the space between labels.']] },
    metta: { n: 'Loving-kindness', fam: 'Kindness', post: 'Sitting', probes: false, src: ['galante'],
      what: 'Offer good wishes in silent phrases: to yourself, someone you love, someone neutral, someone difficult, everyone.',
      how: ['Sit comfortably and bring someone you love to mind.', 'Repeat silently: "May you be safe. May you be well. May you live with ease."', 'Move the wishes to yourself, then a neutral person, then someone difficult, then all beings.', 'If a feeling doesn\'t come, that\'s fine. The intention is the practice.'],
      cues: [[0, 'Bring to mind someone you love.'], [0.06, 'May you be safe. May you be well. May you live with ease.'], [0.25, 'Now offer the same wishes to yourself.'], [0.45, 'Someone you neither like nor dislike.'], [0.62, 'Someone you find difficult, as far as feels right today.'], [0.8, 'Everyone, everywhere.']] },
    walking: { n: 'Walking meditation', fam: 'Movement', post: 'Walking', probes: false, src: ['goyal'],
      what: 'Walk slowly, feeling each step. Good when sitting still is hard or the mind is restless.',
      how: ['Find ten to twenty steps of clear space.', 'Walk slower than usual, feeling lift, move, place in each foot.', 'At the end, pause, turn, and start again.', 'Eyes open, looking a few steps ahead.'],
      cues: [[0, 'Stand still. Feel your feet on the ground.'], [0.08, 'Begin walking slowly. Lift, move, place.'], [0.4, 'If the mind wanders, come back to the soles of the feet.'], [0.8, 'Slow down a little more.']] },
    aware: { n: 'Awareness of awareness', fam: 'Consciousness', post: 'Sitting', probes: true, src: ['lutz', 'tang'],
      what: 'Notice not only what you are aware of, but the fact of being aware. A contemplative practice, not a scientific claim.',
      how: ['Settle with a few breaths.', 'Notice a sound. Then notice that you are aware of the sound.', 'Let attention rest on the knowing itself rather than its objects.', 'When it slips into thinking, notice that too, and rest again.'],
      cues: [[0, 'Settle with a few breaths.'], [0.12, 'Notice a sound. Now notice that you are aware of it.'], [0.35, 'Rest in the knowing itself, not in what is known.'], [0.6, 'When thinking returns, notice that you noticed.'], [0.85, 'Simply aware.']] },
    silent: { n: 'Silent sitting', fam: 'Unguided', post: 'Sitting', probes: false, src: ['goyal'],
      what: 'Sit in silence with a bell to start and end, and optional interval bells.', how: ['Choose your anchor: breath, sound or the body.', 'Sit until the closing bells.'], cues: [] }
  };

  /* ── an eight-week course, built on the structure of the courses studied in trials (not a licensed program) ── */
  const COURSE = [
    ['Stepping out of autopilot', 'bodyscan', 10, 'Do one routine task each day (brushing teeth, a coffee) with full attention.'],
    ['Coming back to the body', 'bodyscan', 15, 'Notice one pleasant moment each day and what you felt in the body.'],
    ['Moving with awareness', 'yoga', 20, 'Ten minutes of gentle yoga, then ten of breath focus.'],
    ['Staying present', 'breath', 20, 'Three times a day, pause for three breaths.'],
    ['Making room for what is here', 'open', 20, 'When something is hard, notice where you feel it in the body.'],
    ['Thoughts are events, not facts', 'noting', 20, 'Write down one thought a day and ask: is this a fact?'],
    ['Kindness, including to yourself', 'metta', 20, 'Each day, do one thing purely because it is good for you.'],
    ['Your practice for life', 'choose', 25, 'Pick the practice that helped most and plan when you will keep it.']
  ];

  /* ── poses: stick figures [head, neck, pelvis, elbow1, wrist1, elbow2, wrist2, knee1, foot1, knee2, foot2] in a
     100 × 100 box with the ground at 93; flags say who should skip them; alt is the pose used instead ── */
  const POSE = {
    mountain: { n: 'Mountain', s: 'Tadasana', f: [[50, 13], [50, 25], [50, 53], [44, 38], [42, 52], [56, 38], [58, 52], [47, 72], [46, 92], [53, 72], [54, 92]], flags: [],
      cue: ['Feet hip-width apart, weight even through both feet.', 'Lengthen up through the crown of the head; shoulders soft.', 'Breathe slowly through the nose.'], mod: 'Stand with your back near a wall if balance is unsteady.' },
    reach: { n: 'Upward reach', s: 'Urdhva Hastasana', f: [[50, 15], [50, 27], [50, 55], [42, 16], [46, 3], [58, 16], [54, 3], [47, 73], [46, 92], [53, 73], [54, 92]], flags: [],
      cue: ['Breathe in as the arms rise.', 'Keep the ribs soft rather than arching the low back.'], mod: 'Raise the arms only as high as the shoulders allow.' },
    tree: { n: 'Tree', s: 'Vrksasana', f: [[50, 13], [50, 25], [50, 53], [40, 16], [49, 2], [60, 16], [51, 2], [49, 72], [49, 92], [66, 63], [51, 74]], flags: ['bal'], alt: 'mountain',
      cue: ['Stand on one foot and rest the other on the ankle, calf or inner thigh, never on the knee.', 'Fix your gaze on one still point.', 'Hands at the chest or overhead.'], mod: 'Keep the toes of the lifted foot on the floor, or touch a wall.' },
    chair: { n: 'Chair', s: 'Utkatasana', f: [[59, 28], [54, 38], [42, 64], [63, 27], [70, 14], [64, 28], [71, 15], [64, 72], [56, 92], [65, 73], [57, 92]], flags: ['knee'], alt: 'mountain',
      cue: ['Sit the hips back as if into a chair.', 'Knees track over the toes; weight in the heels.', 'Arms up beside the ears, or hands at the chest.'], mod: 'Bend the knees only a little, with your back against a wall.' },
    warrior2: { n: 'Warrior II', s: 'Virabhadrasana II', f: [[50, 16], [50, 28], [50, 58], [36, 28], [22, 28], [64, 28], [78, 28], [28, 70], [28, 92], [66, 75], [82, 92]], flags: ['knee'], alt: 'mountain',
      cue: ['Wide stance; front knee bends over the ankle.', 'Back leg straight and strong.', 'Arms long at shoulder height; look past the front hand.'], mod: 'Shorten the stance and bend the front knee less.' },
    triangle: { n: 'Triangle', s: 'Trikonasana', f: [[13, 39], [22, 44], [44, 56], [24, 58], [26, 72], [22, 30], [22, 16], [32, 74], [22, 92], [62, 74], [76, 92]], flags: [],
      cue: ['Both legs straight, wide stance.', 'Reach forward, then tip the body sideways over the front leg.', 'Lower hand on the shin or a block, upper arm to the sky.'], mod: 'Rest the lower hand higher on the leg or on a chair.' },
    fold: { n: 'Standing forward bend', s: 'Uttanasana', f: [[66, 86], [62, 76], [52, 52], [60, 85], [56, 92], [62, 86], [58, 92], [52, 72], [52, 92], [53, 72], [53, 92]], flags: ['inv', 'flex'],
      cue: ['Fold from the hips with soft knees.', 'Let the head and arms hang heavy.', 'Roll up slowly, head last.'], mod: 'Bend the knees deeply, or rest the hands on the thighs.' },
    lowlunge: { n: 'Low lunge', s: 'Anjaneyasana', f: [[50, 35], [49, 46], [46, 72], [56, 34], [61, 21], [57, 35], [62, 22], [66, 72], [66, 92], [30, 92], [12, 92]], flags: ['knee'], alt: 'mountain',
      cue: ['Front knee over the ankle, back knee on a folded blanket.', 'Sink the hips forward to stretch the front of the back hip.', 'Arms up, or hands on the front thigh.'], mod: 'Keep the hands on a chair or blocks for balance.' },
    downdog: { n: 'Downward-facing dog', s: 'Adho Mukha Svanasana', f: [[23, 74], [30, 66], [50, 42], [23, 79], [16, 92], [25, 80], [18, 92], [63, 67], [76, 92], [65, 67], [78, 92]], flags: ['inv', 'wrist'], alt: 'catcow',
      cue: ['Hands shoulder-width, hips high, heels reaching down.', 'Bend the knees to keep the back long.', 'Head relaxed between the arms.'], mod: 'Do it with hands on a wall or a table instead of the floor.' },
    catcow: { n: 'Cat-cow', s: 'Marjaryasana-Bitilasana', f: [[18, 57], [26, 62], [66, 62], [26, 77], [26, 92], [27, 77], [27, 92], [66, 92], [88, 92], [67, 92], [89, 92]], flags: ['wrist'], alt: 'chaircat',
      cue: ['Hands under shoulders, knees under hips.', 'Breathe in: let the belly sink and look up.', 'Breathe out: round the back and tuck the chin.'], mod: 'Rest on the forearms, or do it seated in a chair.' },
    child: { n: "Child's pose", s: 'Balasana', f: [[37, 87], [46, 85], [72, 80], [28, 89], [14, 92], [29, 90], [15, 92], [54, 92], [78, 92], [55, 92], [79, 92]], flags: ['knee'], alt: 'corpse',
      cue: ['Sit back towards the heels, knees wide or together.', 'Rest the forehead on the floor or a cushion.', 'Breathe into the back of the ribs.'], mod: 'Put a cushion between the heels and the hips.' },
    cobra: { n: 'Low cobra', s: 'Bhujangasana', f: [[24, 68], [32, 74], [56, 90], [37, 83], [35, 92], [38, 83], [36, 92], [72, 92], [90, 92], [73, 92], [91, 92]], flags: ['prone'], alt: 'catcow',
      cue: ['Lie on the front, hands under the shoulders.', 'Lift the chest a little using the back muscles, not the arms.', 'Keep the neck long and the elbows bent.'], mod: 'Prop up on the forearms instead (sphinx).' },
    bridge: { n: 'Bridge', s: 'Setu Bandha Sarvangasana', f: [[11, 87], [22, 90], [46, 72], [32, 92], [44, 92], [33, 92], [45, 92], [62, 66], [66, 92], [63, 66], [67, 92]], flags: ['supine'], alt: 'catcow',
      cue: ['Lie on the back, knees bent, feet flat.', 'Press through the feet and lift the hips.', 'Lower one vertebra at a time.'], mod: 'Lift the hips only a little, or keep them down and just press the feet.' },
    supinetwist: { n: 'Lying twist', s: 'Supta Matsyendrasana', top: true, f: [[14, 50], [24, 50], [54, 50], [24, 36], [24, 22], [24, 64], [24, 78], [64, 66], [54, 78], [66, 70], [56, 82]], flags: ['supine', 'twist'], alt: 'sidebend',
      cue: ['Lie on the back with the knees bent.', 'Let both knees fall to one side; arms out wide.', 'Keep both shoulders heavy.'], mod: 'Put a cushion under the knees.' },
    legswall: { n: 'Legs up the wall', s: 'Viparita Karani', prop: 'wall', f: [[12, 87], [22, 90], [56, 90], [34, 92], [46, 92], [35, 92], [47, 92], [57, 64], [57, 36], [58, 64], [58, 36]], flags: ['inv', 'supine'], alt: 'corpse',
      cue: ['Sit side-on to a wall, then swing the legs up as you lie back.', 'Hips close to the wall or a little away.', 'Arms rest wherever they are comfortable.'], mod: 'Rest the calves on a chair seat instead of the wall.' },
    seatedfold: { n: 'Seated forward bend', s: 'Paschimottanasana', f: [[66, 74], [56, 78], [30, 88], [66, 84], [76, 88], [67, 85], [77, 89], [56, 89], [82, 90], [57, 90], [83, 91]], flags: ['flex'], alt: 'easy',
      cue: ['Sit with the legs long; bend the knees as much as you need.', 'Fold from the hips, not the upper back.', 'Rest the hands wherever they reach.'], mod: 'Sit on a folded blanket and keep the knees bent.' },
    boundangle: { n: 'Bound angle', s: 'Baddha Konasana', f: [[50, 44], [50, 56], [50, 84], [40, 70], [46, 88], [60, 70], [54, 88], [27, 80], [46, 90], [73, 80], [54, 90]], flags: ['hip'], alt: 'easy',
      cue: ['Soles of the feet together, knees falling open.', 'Sit tall on the sit bones.', 'Hold the feet or ankles.'], mod: 'Put cushions under the knees.' },
    easy: { n: 'Easy seat', s: 'Sukhasana', f: [[50, 44], [50, 56], [50, 84], [38, 70], [32, 82], [62, 70], [68, 82], [30, 85], [58, 90], [70, 85], [42, 90]], flags: [],
      cue: ['Sit cross-legged on a cushion so the hips are above the knees.', 'Hands rest on the knees.', 'Let the breath settle.'], mod: 'Sit on a chair if crossing the legs is uncomfortable, or not allowed after hip surgery.' },
    sidebend: { n: 'Seated side stretch', s: 'Parsva Sukhasana', f: [[61, 46], [58, 57], [50, 84], [70, 66], [78, 82], [52, 42], [64, 28], [30, 85], [58, 90], [70, 85], [42, 90]], flags: [],
      cue: ['Sit tall, one hand on the floor beside you.', 'Reach the other arm up and over.', 'Breathe into the stretched side.'], mod: 'Do it seated on a chair.' },
    corpse: { n: 'Rest', s: 'Savasana', f: [[11, 87], [22, 90], [54, 90], [36, 92], [48, 92], [37, 92], [49, 92], [70, 91], [88, 91], [71, 91], [89, 91]], flags: ['supine'], alt: 'sidelying',
      cue: ['Lie on the back, arms by the sides, palms up.', 'Let the whole body be heavy.', 'Breathe naturally.'], mod: 'Put a cushion under the knees.' },
    sidelying: { n: 'Side-lying rest', s: 'Parsva Savasana', f: [[14, 81], [24, 86], [52, 88], [34, 78], [42, 70], [34, 80], [42, 72], [66, 76], [82, 87], [67, 79], [83, 89]], flags: [],
      cue: ['Lie on your left side, head on a pillow.', 'Put a pillow between the knees.', 'Let the breath slow down.'], mod: 'Add a pillow under the belly or behind the back.' },
    chairsit: { n: 'Seated on a chair', s: 'Upavistha on a chair', prop: 'chair', f: [[44, 21], [44, 33], [44, 62], [50, 47], [58, 60], [51, 48], [59, 61], [64, 62], [64, 92], [65, 62], [65, 92]], flags: [],
      cue: ['Sit near the front of the chair, feet flat.', 'Stack the head over the shoulders over the hips.', 'Hands rest on the thighs.'], mod: 'Lean against the backrest if you need support.' },
    chaircat: { n: 'Seated cat-cow', s: 'Marjaryasana on a chair', prop: 'chair', f: [[47, 21], [45, 33], [42, 62], [52, 46], [62, 60], [53, 47], [63, 61], [64, 62], [64, 92], [65, 62], [65, 92]], flags: [],
      cue: ['Hands on the knees.', 'Breathe in: lift the chest and look slightly up.', 'Breathe out: round the back and drop the chin.'], mod: 'Make the movement small.' },
    chairtwist: { n: 'Seated twist', s: 'Bharadvajasana on a chair', prop: 'chair', f: [[44, 21], [44, 33], [44, 62], [54, 44], [60, 54], [34, 44], [37, 58], [64, 62], [64, 92], [65, 62], [65, 92]], flags: ['twist'], alt: 'chaircat',
      cue: ['Sit tall, then turn the chest to one side.', 'Hands on the backrest or the thigh.', 'Grow taller on the breath in; turn a little on the breath out.'], mod: 'Turn only halfway.' }
  };
  const FLAG = {
    inv: 'Head below the heart: skip with glaucoma, blood pressure that isn\'t controlled, or dizziness',
    prone: 'Lying on the front: skip in pregnancy',
    supine: 'Lying flat on the back: skip later in pregnancy',
    flex: 'Forward bending under load: skip with osteoporosis or a back injury',
    twist: 'Deep twisting: skip in pregnancy, with osteoporosis or with a back injury',
    hip: 'Deep hip bending: skip after hip replacement unless your surgeon allows it',
    knee: 'Deep knee bending: go gently with knee pain or after knee replacement',
    bal: 'Balance: use a wall or a chair',
    wrist: 'Weight on the hands: skip with wrist or shoulder pain'
  };
  const SUN = [['reach', 8], ['fold', 8], ['lowlunge', 10, 'R'], ['downdog', 15], ['cobra', 10], ['downdog', 15], ['lowlunge', 10, 'L'], ['fold', 8], ['reach', 8], ['mountain', 6]];
  const SEQ = {
    morning: { n: 'Morning wake-up', d: 'Standing poses and two rounds of a sun flow.', steps: [['mountain', 40], ['reach', 20], ...SUN, ...SUN, ['warrior2', 30, 1], ['triangle', 30, 1], ['tree', 30, 1], ['child', 45], ['easy', 60]], src: ['cramerAnx'] },
    desk: { n: 'Desk reset', d: 'Five minutes for a stiff neck and back, mostly from a chair.', steps: [['chairsit', 30], ['chaircat', 60], ['chairtwist', 30, 1], ['reach', 20], ['sidebend', 30, 1], ['mountain', 20]], src: ['cramerNeck'] },
    evening: { n: 'Evening wind-down', d: 'Slow floor poses, ending with legs up the wall and rest.', steps: [['catcow', 60], ['child', 60], ['seatedfold', 60], ['boundangle', 60], ['supinetwist', 45, 1], ['legswall', 120], ['corpse', 90]], src: ['cramerAnx', 'cramerDep'] },
    back: { n: 'Kind to the back', d: 'Gentle movement for an everyday stiff low back. Not a treatment for an injury.', steps: [['catcow', 90], ['child', 60], ['cobra', 30], ['child', 30], ['cobra', 30], ['bridge', 30], ['bridge', 30], ['supinetwist', 45, 1], ['corpse', 90]], src: ['wieland'] },
    balance: { n: 'Balance and steadiness', d: 'Standing poses that train balance, with a wall or chair close by.', steps: [['mountain', 30], ['tree', 30, 1], ['chair', 30], ['warrior2', 30, 1], ['lowlunge', 30, 1], ['mountain', 30]], src: ['youkhana'] },
    gentle: { n: 'Gentle and pregnancy-friendly', d: 'No lying flat on the back or front, no deep twists, a wall for balance.', steps: [['mountain', 40], ['catcow', 60], ['sidebend', 30, 1], ['boundangle', 60], ['lowlunge', 30, 1], ['child', 60], ['sidelying', 120]], src: ['acog'] }
  };

  /* ── the safety check (kept on this device) ── */
  const SCREEN = [
    ['glaucoma', 'Glaucoma or high eye pressure'], ['bp', 'High blood pressure that isn\'t controlled'], ['heart', 'Heart disease or a heart rhythm problem'],
    ['preg', 'Pregnant'], ['spine', 'Osteoporosis, or a back or neck injury'], ['hip', 'Hip or knee replacement'], ['balance', 'Dizziness, vertigo or falls'],
    ['wrist', 'Wrist or shoulder pain'], ['trauma', 'Trauma or PTSD, now or in the past'], ['psych', 'Psychosis or bipolar disorder, now or in the past']
  ];

  /* ── goals ── */
  const GOALS = {
    calm: { n: 'Calm', breath: 'sigh', seq: 'evening', med: 'breath', sound: 'hum', share: [0.2, 0.25, 0.1, 0.4] },
    sleep: { n: 'Sleep', breath: 'long', seq: 'evening', med: 'nidra', sound: 'hum', share: [0.2, 0.3, 0.1, 0.35] },
    focus: { n: 'Focus', breath: 'box', seq: 'balance', med: 'breath', sound: 'om', share: [0.15, 0.25, 0.1, 0.45] },
    energy: { n: 'Energy', breath: 'slow', seq: 'morning', med: 'open', sound: 'om', share: [0.15, 0.45, 0.1, 0.25] },
    mobility: { n: 'Mobility', breath: 'slow', seq: 'back', med: 'bodyscan', sound: null, share: [0.1, 0.65, 0, 0.2] },
    kindness: { n: 'Kindness', breath: 'slow', seq: 'evening', med: 'metta', sound: 'hum', share: [0.15, 0.15, 0.1, 0.55] },
    insight: { n: 'Awareness', breath: 'slow', seq: 'desk', med: 'aware', sound: 'om', share: [0.15, 0.15, 0.1, 0.55] }
  };
  const MINS = [5, 10, 20, 30, 45];

  /* ── context and plan ── */
  function context(s) {
    const d = data(), sc = d.screen, pg = !!(sc.preg || (OS.pregnancy && OS.pregnancy.status && (() => { try { return OS.pregnancy.status(s); } catch { return null; } })()));
    const rec = OS.procedure ? OS.procedure.recovery(s) : null, avoid = new Set();
    if (sc.glaucoma || sc.bp || sc.balance) avoid.add('inv');
    if (sc.spine) { avoid.add('flex'); avoid.add('twist'); }
    if (sc.hip) { avoid.add('hip'); avoid.add('knee'); }
    if (sc.wrist) avoid.add('wrist');
    if (pg) ['prone', 'supine', 'twist', 'inv'].forEach((x) => avoid.add(x));
    const mood = ((s.life && s.life.mood) || {})[dayKey()] || {};
    let ready = null; try { ready = OS.scores(s).readiness; } catch { /* none */ }
    return { d, preg: pg, recovering: !!(rec && rec.phase === 'recovering'), rec, avoid, noHold: !!(sc.bp || sc.heart || pg), wall: !!(sc.balance || pg), trauma: !!sc.trauma, psych: !!sc.psych, stress: Number.isFinite(+mood.stress) && mood.stress ? +mood.stress : null, ready: Number.isFinite(ready) ? ready : null, hour: new Date().getHours() };
  }
  // the pose to use for k: itself, or its alternative (up to three steps), or null when nothing fits
  function fit(k, avoid) {
    let p = k;
    for (let i = 0; i < 4 && p; i++) { const Q = POSE[p]; if (!Q) return null; if (!Q.flags.some((f) => avoid.has(f))) return p; p = Q.alt || null; }
    return null;
  }
  function poseSteps(seqKey, avoid) {
    const out = [];
    SEQ[seqKey].steps.forEach(([k, sec, side]) => {
      const p = fit(k, avoid); if (!p) return;
      if (side === 1) { out.push({ k: 'pose', key: p, sec, side: 'R' }); out.push({ k: 'pose', key: p, sec, side: 'L' }); }
      else out.push({ k: 'pose', key: p, sec, side: side === 'R' || side === 'L' ? side : null });
    });
    // the same pose twice in a row (after substitutions) becomes one longer hold
    return out.reduce((a, x) => { const l = a[a.length - 1]; if (l && l.key === x.key && l.side === x.side && !x.side) l.sec += x.sec; else a.push(x); return a; }, []);
  }
  function fitTo(steps, sec) {
    if (!steps.length || sec <= 0) return [];
    const T = steps.reduce((a, x) => a + x.sec, 0), f = Math.max(0.4, Math.min(2, sec / T));
    let out = steps.map((x) => ({ ...x, sec: Math.max(10, Math.round((x.sec * f) / 5) * 5) }));
    while (out.length > 2 && out.reduce((a, x) => a + x.sec, 0) > sec * 1.2) out.splice(out.length - 2, 1);   // keep the closing rest
    return out;
  }
  const r15 = (x) => Math.max(0, Math.round(x / 15) * 15);
  function plan(s, opts = {}) {
    const C = context(s), d = C.d, goal = GOALS[opts.goal || d.prefs.goal] ? (opts.goal || d.prefs.goal) : 'calm', G = GOALS[goal], min = opts.min || d.prefs.min, total = min * 60, notes = [];
    let breath = G.breath, seq = G.seq, med = opts.med || G.med, sound = G.sound, [sb, sy, ss, sm] = G.share;
    if (goal === 'mobility' && C.hour < 12) seq = 'morning';
    if (goal === 'calm' && C.hour < 12) seq = 'desk';
    if (C.stress >= 4 && (breath === 'box' || breath === 'slow')) { breath = 'sigh'; notes.push('Stress is high in today\'s check-in, so the breath practice uses long breaths out.'); }
    if (C.noHold && BREATH[breath].hold) { breath = 'slow'; notes.push('No breath holds: you ticked heart disease or blood pressure, or you are pregnant.'); }
    if (C.ready != null && C.ready < 50 && (seq === 'morning' || seq === 'balance')) { seq = 'evening'; notes.push(`Readiness is ${C.ready}, so the yoga is the gentle floor sequence.`); }
    if (C.preg) { seq = 'gentle'; if (med === 'nidra' || med === 'bodyscan') notes.push('Pregnancy: lie on your side for lying practices.'); notes.push('Pregnancy-friendly poses only. Ask your maternity team before starting something new.'); }
    if (C.avoid.has('inv')) notes.push('Head-down poses are left out (glaucoma, blood pressure or dizziness).');
    if (C.recovering) { sb += sy * 0.4; sm += sy * 0.6; sy = 0; notes.push(`Yoga is paused while you recover from ${C.rec.name}: breath and meditation only, until you record your surgical team's go-ahead ${OS.procedure ? OS.procedure.where() : ''}.`.replace(/\s+\./, '.')); }
    if (opts.noYoga) { sm += sy; sy = 0; }
    if (min <= 5 && goal !== 'mobility') { sm += sy + ss; sy = 0; ss = 0; }
    if (!sound) { sm += ss; ss = 0; }
    let yogaSec = r15(total * sy), soundSec = ss ? Math.max(60, r15(total * ss)) : 0, closeSec = min >= 20 ? 60 : 30, breathSec = Math.max(60, r15(total * sb));
    if (yogaSec && yogaSec < 90) { yogaSec = 0; }
    let medSec = total - yogaSec - soundSec - closeSec - breathSec;
    if (C.psych && medSec > 600) { medSec = 600; notes.push('Meditation is kept to 10 minutes at a time, so this session is shorter. Intensive practice can bring on symptoms for some people with psychosis or bipolar disorder; talk with your clinician.'); }
    if (C.trauma) notes.push('Trauma-sensitive: keep your eyes open if you prefer, move whenever you need to, and skip any instruction that doesn\'t feel right.');
    const steps = [{ k: 'breath', key: breath, sec: breathSec }];
    if (yogaSec) steps.push(...fitTo(poseSteps(seq, C.avoid), yogaSec));
    if (soundSec) steps.push({ k: 'sound', key: sound, sec: soundSec });
    if (medSec >= 60) steps.push({ k: 'med', key: med, sec: r15(medSec) || 60 });
    steps.push({ k: 'close', key: 'close', sec: closeSec });
    const why = [C.stress ? `Stress ${C.stress}/5 today` : null, C.ready != null ? `readiness ${C.ready}` : null, C.hour < 12 ? 'morning' : C.hour < 18 ? 'afternoon' : 'evening'].filter(Boolean).join(' · ');
    return { goal, min, steps, notes, why, seq: yogaSec ? seq : null, probes: !!(d.prefs.probes && MED[med] && MED[med].probes), total: steps.reduce((a, x) => a + x.sec, 0) };
  }
  // one-practice plans from the library tabs
  function single(kind, key, min, opts = {}) {
    const C = context(OS.state), steps = [], total = Math.round(min * 60);
    if (kind === 'med') { steps.push({ k: 'breath', key: 'slow', sec: 60 }); steps.push({ k: 'med', key, sec: Math.max(60, total - 90) }); steps.push({ k: 'close', key: 'close', sec: 30 }); }
    if (kind === 'breath' || kind === 'sound') { steps.push({ k: kind, key, sec: total }); steps.push({ k: 'close', key: 'close', sec: 30 }); }
    if (kind === 'seq') { const ps = poseSteps(key, C.avoid); steps.push(...ps); steps.push({ k: 'close', key: 'close', sec: 30 }); }
    return { goal: opts.goal || 'calm', min: Math.round(steps.reduce((a, x) => a + x.sec, 0) / 60), steps, notes: [], why: '', probes: !!(data().prefs.probes && kind === 'med' && MED[key] && MED[key].probes), interval: opts.interval || 0, total: steps.reduce((a, x) => a + x.sec, 0), label: opts.label || null };
  }

  /* ── stick figure ── */
  function fig(k, side, cls = '') {
    const p = POSE[k]; if (!p) return '';
    const [h, n, pe, e1, w1, e2, w2, k1, f1, k2, f2] = p.f, L = (a, b) => `M${a[0]} ${a[1]}L${b[0]} ${b[1]}`;
    const prop = p.prop === 'wall' ? '<path class="pr-prop" d="M61 18V93"/>' : p.prop === 'chair' ? '<path class="pr-prop" d="M34 28V93M34 64H60M58 64V93"/>' : '';
    const ground = p.top ? '<rect class="pr-mat" x="4" y="14" width="92" height="72" rx="4"/>' : '<path class="pr-ground" d="M3 93H97"/>';
    const body = `${prop}<path class="pr-limb" d="${[L(n, pe), L(n, e1), L(e1, w1), L(n, e2), L(e2, w2), L(pe, k1), L(k1, f1), L(pe, k2), L(k2, f2)].join('')}"/><circle class="pr-head" cx="${h[0]}" cy="${h[1]}" r="6"/>`;
    return `<svg class="pr-fig ${cls}" viewBox="0 0 100 100" role="img" aria-label="${esc(p.n)}${side === 'L' ? ', left side' : side === 'R' ? ', right side' : ''}${p.top ? ', seen from above' : ''}">${ground}${side === 'L' ? `<g transform="translate(100 0) scale(-1 1)">${body}</g>` : body}</svg>`;
  }

  /* ── sound: bowl bells and a soft drone (Web Audio, started from a tap) ── */
  const AU = { ctx: null, master: null, drone: [] };
  function actx() {
    if (AU.ctx) { if (AU.ctx.state === 'suspended') AU.ctx.resume().catch(() => {}); return AU.ctx; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
    try { const c = new AC(), m = c.createGain(); m.gain.value = 0.55; m.connect(c.destination); AU.ctx = c; AU.master = m; return c; } catch { return null; }
  }
  function bell(f = 392, vol = 1, at = 0) {
    const c = actx(); if (!c) return;
    const t = c.currentTime + at;
    [[1, 0.22], [2.76, 0.08], [5.4, 0.03], [8.93, 0.012]].forEach(([m, a]) => {
      const o = c.createOscillator(), g = c.createGain();
      o.type = 'sine'; o.frequency.value = f * m; o.detune.value = (Math.random() - 0.5) * 6;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(a * vol, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + 7 / Math.sqrt(m));
      o.connect(g).connect(AU.master); o.start(t); o.stop(t + 7.5);
    });
  }
  function drone(on) {
    const c = on ? actx() : AU.ctx; if (!c) return;
    if (on && !AU.drone.length) {
      const g = c.createGain(); g.gain.value = 0; g.connect(AU.master); g.gain.linearRampToValueAtTime(0.05, c.currentTime + 6);
      [[110, 0.07], [165, 0.11], [220.5, 0.05]].forEach(([f, r], i) => {
        const o = c.createOscillator(), og = c.createGain(), l = c.createOscillator(), lg = c.createGain();
        o.type = i ? 'sine' : 'triangle'; o.frequency.value = f; og.gain.value = 0.5 / (i + 1); l.frequency.value = r; lg.gain.value = 0.2 / (i + 1);
        l.connect(lg).connect(og.gain); o.connect(og).connect(g); o.start(); l.start(); AU.drone.push(o, l);
      });
      AU.drone.push(g);
    }
    if (!on && AU.drone.length) {
      const g = AU.drone[AU.drone.length - 1], list = AU.drone; AU.drone = [];
      try { g.gain.cancelScheduledValues(c.currentTime); g.gain.setTargetAtTime(0, c.currentTime, 0.8); } catch { /* closed */ }
      setTimeout(() => list.forEach((n) => { try { if (n.stop) n.stop(); } catch { /* stopped */ } }), 3500);
    }
  }
  function audioOff() {
    drone(false);
    const c = AU.ctx; AU.ctx = null; AU.master = null;
    if (c) setTimeout(() => { try { c.close(); } catch { /* closed */ } }, 4000);
  }
  const say = (t) => { const d = data(); if (d.prefs.voice && OS.voice && OS.voice.say) OS.voice.say(t); };

  /* ── the session player ── */
  let P = null;   // { plan, i, stage run | post | done, end, left, paused, doneMs, pre, post, probes, probeAt, probeOpen, timer, wake, ph, cue, lastBell }
  const PR = { tab: 'today', pre: null, post: null, info: null };
  const fmt = (sec) => { sec = Math.max(0, Math.round(sec)); return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`; };
  const minTxt = (sec) => sec >= 60 ? `${Math.round(sec / 60)} min` : `${sec} s`;
  function stepTitle(st) {
    if (st.k === 'pose') { const p = POSE[st.key]; return `${p.n}${st.side ? (st.side === 'R' ? ' · right side' : ' · left side') : ''}`; }
    if (st.k === 'breath' || st.k === 'sound') return BREATH[st.key].n;
    if (st.k === 'med') return MED[st.key].n;
    return 'Closing';
  }
  const KIND = { breath: 'Breath', pose: 'Yoga', sound: 'Sound', med: 'Meditation', close: 'Close' };
  async function wakeOn() {
    try {
      if (!navigator.wakeLock || document.hidden || !P) return;
      const w = await navigator.wakeLock.request('screen');
      if (P) { P.wake = w; w.addEventListener('release', () => { if (P && P.wake === w) P.wake = null; }); } else w.release();
    } catch { /* not allowed */ }
  }
  function wakeOff() { try { if (P && P.wake) P.wake.release(); } catch { /* released */ } if (P) P.wake = null; }

  function start(pl) {
    if (P && P.stage === 'run') stop(true);
    const d = data();
    P = { plan: pl, i: 0, stage: 'run', paused: false, doneMs: 0, pre: PR.pre, probes: { on: 0, off: 0, drowsy: 0, missed: 0 }, probeAt: 0, probeOpen: 0, ph: -1, cue: -1, at: new Date().toISOString(), lastInterval: 0 };
    PR.pre = null;
    actx();
    if (d.prefs.drone) drone(true);
    if (d.prefs.bells) bell(261.6, 1);
    wakeOn();
    P.timer = setInterval(tick, 250);
    begin();
    if (OS.current === 'practice') OS.render();
    const el = document.getElementById('pr-player'); if (el) el.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }
  function begin() {
    const st = P.plan.steps[P.i];
    P.end = Date.now() + st.sec * 1000; P.ph = -1; P.cue = -1; P.probeOpen = 0; P.lastInterval = Date.now();
    P.probeAt = st.k === 'med' && P.plan.probes && st.sec >= 90 ? Date.now() + (45 + Math.random() * 45) * 1000 : 0;
    const d = data();
    if (P.i > 0 && d.prefs.bells) bell(392, 0.55);
    const lead = st.k === 'pose' ? POSE[st.key].cue[0] : st.k === 'med' ? ((MED[st.key].cues[0] || [])[1] || '') : st.k === 'close' ? 'Notice how you feel now.' : '';
    say(`${stepTitle(st)}. ${lead}`);
    paint(true);
  }
  function next() {
    const st = P.plan.steps[P.i];
    P.doneMs += Math.max(0, st.sec * 1000 - Math.max(0, P.end - Date.now()));
    P.i++;
    if (P.i >= P.plan.steps.length) finish(false); else begin();
  }
  function finish(early) {
    if (!P) return;
    if (early && P.stage === 'run') { const st = P.plan.steps[P.i]; P.doneMs += Math.max(0, st.sec * 1000 - Math.max(0, P.paused ? P.left : P.end - Date.now())); P.paused = false; }
    if (P.stage === 'run' && !early) { const d = data(); if (d.prefs.bells) { bell(261.6, 0.9); bell(329.6, 0.8, 2.2); bell(392, 0.8, 4.4); } say('Session complete.'); }
    clearInterval(P.timer); P.timer = null; drone(false); wakeOff();
    P.stage = 'post'; PR.post = null;
    if (OS.current === 'practice') OS.render(); else stop(true);
  }
  function elapsedSec() { if (!P) return 0; let ms = P.doneMs; if (P.stage === 'run') { const st = P.plan.steps[P.i]; ms += Math.max(0, st.sec * 1000 - Math.max(0, (P.paused ? P.left : P.end - Date.now()))); } return ms / 1000; }
  function record(post, note) {
    const sec = elapsedSec(); if (sec < 60) return null;
    const pl = P.plan, kinds = [...new Set(pl.steps.slice(0, P.i + 1).map((x) => x.k))].filter((k) => k !== 'close');
    const e = { at: P.at, d: P.at.slice(0, 10), goal: pl.goal, label: pl.label || null, planMin: Math.round(pl.total / 60), min: Math.round(sec / 60), kinds, med: (pl.steps.find((x) => x.k === 'med') || {}).key || null,
      seq: pl.seq || null, pre: P.pre, post: post == null ? null : post, probes: P.probes, note: note ? String(note).slice(0, 200) : '' };
    e.d = dayKey(new Date(P.at));
    save((d) => { d.log.push(e); });
    return e;
  }
  // stop: from leaving the page (keep = log what was done) or from "End"
  function stop(keep) {
    if (!P) return;
    if (P.timer) clearInterval(P.timer);
    drone(false); wakeOff(); audioOff();
    if (keep && (P.stage === 'run' || P.stage === 'post')) record(null, '');
    P = null;
  }
  function tick() {
    if (!P || P.stage !== 'run' || P.paused) return;
    const now = Date.now(), st = P.plan.steps[P.i], left = P.end - now;
    if (left <= 0) { next(); return; }
    const el = (id) => document.getElementById(id);
    const clock = el('pr-clock'); if (clock) clock.textContent = fmt(left / 1000);
    const tot = el('pr-total'); if (tot) tot.textContent = `${fmt(elapsedSec())} of ${fmt(P.plan.total)}`;
    const bar = el('pr-bar'); if (bar) bar.style.width = `${Math.min(100, (elapsedSec() / P.plan.total) * 100).toFixed(1)}%`;
    const into = st.sec - left / 1000;
    if (st.k === 'breath' || st.k === 'sound') {
      const ph = BREATH[st.key].ph, cyc = ph.reduce((a, x) => a + x[1], 0); let t = into % cyc, i = 0;
      while (i < ph.length - 1 && t >= ph[i][1]) { t -= ph[i][1]; i++; }
      if (i !== P.ph) {
        P.ph = i; const [txt, sec, shape] = ph[i], orb = el('pr-orb'), cue = el('pr-cue');
        if (orb && shape !== 'hold') { orb.style.transitionDuration = `${sec}s`; orb.dataset.phase = shape; }
        if (cue) cue.textContent = txt;
      }
    } else if (st.k === 'med') {
      const C = MED[st.key].cues, f = into / st.sec; let i = -1; C.forEach((c, j) => { if (f >= c[0]) i = j; });
      if (i !== P.cue && i >= 0) { P.cue = i; const cue = el('pr-cue'); if (cue) cue.textContent = C[i][1]; if (i > 0) say(C[i][1]); }
      if (P.plan.interval && now - P.lastInterval >= P.plan.interval * 1000 && left > 20000) { P.lastInterval = now; bell(523.3, 0.45); }
      if (P.probeAt && now >= P.probeAt && !P.probeOpen && left > 15000) { P.probeOpen = now; P.probeAt = 0; bell(880, 0.3); paintProbe(); }
      if (P.probeOpen && now - P.probeOpen > 12000) { P.probes.missed++; P.probeOpen = 0; P.probeAt = left > 60000 ? now + (50 + Math.random() * 50) * 1000 : 0; paintProbe(); }
    }
  }
  function paintProbe() {
    const box = document.getElementById('pr-probe'); if (!box || !P) return;
    box.hidden = !P.probeOpen;
    if (P.probeOpen) { const b = box.querySelector('button'); if (b) b.focus({ preventScroll: true }); }
  }
  function paint(full) {
    const box = document.getElementById('pr-player'); if (!box) return;
    if (full) box.innerHTML = playerInner(); else tick();
  }
  function playerInner() {
    if (!P) return '';
    const pl = P.plan;
    if (P.stage === 'post' || P.stage === 'done') {
      const sec = elapsedSec(), pr = P.probes, n = pr.on + pr.off + pr.drowsy;
      if (P.stage === 'done') {
        const e = P.saved;
        return `<div class="pr-done"><h2>Session saved</h2><p>${e ? `${e.min} min${e.pre != null && e.post != null ? ` · calm ${e.pre} → ${e.post} (${e.post - e.pre >= 0 ? '+' : ''}${e.post - e.pre})` : ''}${n ? ` · on the practice at ${Math.round((pr.on / n) * 100)}% of checks` : ''}` : 'Under a minute, so nothing was logged.'}</p>
          <div class="row"><button class="btn" data-act="pr-close">Done</button><button class="btn ghost" data-act="pr-tab" data-t="progress">See progress</button></div></div>`;
      }
      return `<div class="pr-post"><h2>${sec >= 60 ? `${Math.round(sec / 60)} min practised` : 'Ended early'}</h2>
        ${sec >= 60 ? `<fieldset class="pr-rate"><legend>How calm do you feel now? (1 = very tense, 10 = very calm)</legend><div class="pr-chips">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((v) => `<button type="button" aria-pressed="${PR.post === v}" data-act="pr-post" data-v="${v}">${v}</button>`).join('')}</div></fieldset>
        <label class="field" for="pr-note"><span>A note for yourself (optional, stays on this device)</span><input id="pr-note" maxlength="200" placeholder="What did you notice?"></label>` : '<p class="small muted">Sessions under a minute are not logged.</p>'}
        <div class="row"><button class="btn" data-act="pr-save">${sec >= 60 ? 'Save session' : 'Close'}</button>${sec >= 60 ? '<button class="btn ghost" data-act="pr-save" data-skip="1">Save without rating</button>' : ''}</div></div>`;
    }
    const st = pl.steps[P.i], left = P.paused ? P.left / 1000 : (P.end - Date.now()) / 1000;
    const visual = st.k === 'pose' ? fig(st.key, st.side, 'pr-fig-lg')
      : `<div class="pr-orb-wrap"><div class="pr-orb" id="pr-orb" data-phase="${st.k === 'breath' || st.k === 'sound' ? 'out' : 'rest'}"></div></div>`;
    const firstCue = st.k === 'pose' ? '' : st.k === 'med' ? ((MED[st.key].cues[0] || [])[1] || MED[st.key].what) : st.k === 'close' ? 'Notice how you feel now: body, breath, mood.' : BREATH[st.key].ph[0][0];
    const poseCues = st.k === 'pose' ? `<ul class="pr-cues">${POSE[st.key].cue.map((c) => `<li>${esc(c)}</li>`).join('')}</ul><p class="fine">Easier: ${esc(POSE[st.key].mod)}</p>` : '';
    const nxt = pl.steps[P.i + 1];
    return `<div class="pr-run">
        <div class="pr-run-h"><span class="chip">${KIND[st.k]}</span><span class="muted small">Step ${P.i + 1} of ${pl.steps.length}</span><span class="num muted small" id="pr-total">${fmt(elapsedSec())} of ${fmt(pl.total)}</span></div>
        <div class="pr-prog" aria-hidden="true"><i id="pr-bar" style="width:${Math.min(100, (elapsedSec() / pl.total) * 100).toFixed(1)}%"></i></div>
        <div class="pr-stage">${visual}
          <div class="pr-now"><h2>${esc(stepTitle(st))}</h2><b class="num pr-clock" id="pr-clock">${fmt(left)}</b>
            ${st.k === 'pose' ? poseCues : `<p class="pr-cue" id="pr-cue" aria-live="polite">${esc(firstCue)}</p>`}
            ${nxt ? `<p class="fine">Next: ${esc(stepTitle(nxt))}</p>` : ''}</div></div>
        <div class="pr-probe" id="pr-probe" role="group" aria-label="Attention check" ${P.probeOpen ? '' : 'hidden'}><b>Where was your attention just now?</b>
          <div class="row"><button class="btn sm" data-act="pr-probe" data-v="on">On the practice</button><button class="btn ghost sm" data-act="pr-probe" data-v="off">Mind wandered</button><button class="btn ghost sm" data-act="pr-probe" data-v="drowsy">Drowsy</button></div></div>
        <div class="row pr-ctl"><button class="btn ghost sm" data-act="pr-pause">${P.paused ? `${icon('play', 14)} Resume` : `${icon('pause', 14)} Pause`}</button><button class="btn ghost sm" data-act="pr-skip">Skip step</button><button class="btn ghost sm" data-act="pr-end">End session</button></div>
      </div>`;
  }

  /* ── numbers ── */
  const since = (n) => dayKey(addDays(new Date(), -(n - 1)));
  function days(d0) { const d = d0 || data(), m = {}; d.log.forEach((x) => { m[x.d] = (m[x.d] || 0) + (+x.min || 0); }); return Object.entries(m).map(([d1, min]) => ({ d: d1, min })).sort((a, b) => a.d.localeCompare(b.d)); }
  const weekMin = (d) => d.log.filter((x) => x.d >= since(7)).reduce((a, x) => a + (+x.min || 0), 0);
  function calmChange(d) { const L = d.log.filter((x) => x.pre != null && x.post != null).slice(-10); if (!L.length) return null; return { avg: L.reduce((a, x) => a + (x.post - x.pre), 0) / L.length, n: L.length }; }
  function attention(d, last = 10) {
    const L = d.log.filter((x) => x.probes && x.probes.on + x.probes.off + x.probes.drowsy > 0).slice(-last); if (!L.length) return null;
    const t = L.reduce((a, x) => ({ on: a.on + x.probes.on, off: a.off + x.probes.off, drowsy: a.drowsy + x.probes.drowsy }), { on: 0, off: 0, drowsy: 0 }), n = t.on + t.off + t.drowsy;
    return { on: Math.round((t.on / n) * 100), off: Math.round((t.off / n) * 100), drowsy: Math.round((t.drowsy / n) * 100), n, sessions: L.length };
  }
  function streak(d) { const set = new Set(d.log.map((x) => x.d)); let n = 0, day = new Date(); if (!set.has(dayKey(day))) day = addDays(day, -1); while (set.has(dayKey(day))) { n++; day = addDays(day, -1); } return n; }
  function courseWeek(d) { if (!d.course || !d.course.start) return null; const w = Math.floor((new Date(dayKey()) - new Date(d.course.start)) / (7 * 864e5)) + 1; return Math.max(1, Math.min(8, w)); }
  const minutesOn = (day) => { const x = days().find((y) => y.d === day); return x && x.min ? x.min : null; };

  /* ── views ── */
  const TABS = [['today', 'Today'], ['meditate', 'Meditation'], ['yoga', 'Yoga'], ['sound', 'Sound'], ['mind', 'Consciousness'], ['progress', 'Progress']];
  const chips = (act, list, cur, label) => `<div class="pr-chips" role="group" aria-label="${esc(label)}">${list.map(([v, l]) => `<button type="button" aria-pressed="${cur === v}" data-act="${act}" data-v="${v}">${esc(l)}</button>`).join('')}</div>`;
  const sw = (k, label, on) => `<label class="pr-sw"><button type="button" class="toggle" role="switch" aria-checked="${!!on}" data-act="pr-pref" data-k="${k}"><span></span></button>${esc(label)}</label>`;
  const help = () => '<p class="fine pr-help">If practice brings up panic, distressing memories or feeling unreal, stop, open your eyes and feel your feet on the floor. <a href="#mind">Support and crisis lines are on Mind</a>; in an emergency call your local emergency number.</p>';

  function todayTab(s) {
    const d = data(), pl = plan(s), C = context(s), w = weekMin(d), cw = courseWeek(d);
    const steps = pl.steps.map((st) => `<li class="k-${st.k}"><span class="pr-k">${KIND[st.k]}</span><span>${esc(stepTitle(st))}</span><span class="num muted small">${minTxt(st.sec)}</span></li>`).join('');
    const canVoice = !!(OS.voice && (OS.voice.canSpeak || (OS.caps && OS.caps.tts)));
    return `<div class="grid g-2-1">
      <section class="card pr-build"><div class="card-h"><h2>Today's practice</h2><span class="muted small">${esc(pl.why)}</span></div>
        <div class="pr-opt"><span class="small muted">Goal</span>${chips('pr-goal', Object.entries(GOALS).map(([k, g]) => [k, g.n]), pl.goal, 'Goal')}</div>
        <div class="pr-opt"><span class="small muted">Minutes</span>${chips('pr-min', MINS.map((m) => [m, String(m)]), pl.min, 'Minutes')}</div>
        ${pl.notes.length ? `<ul class="pr-notes">${pl.notes.map((n) => `<li>${esc(n)}</li>`).join('')}</ul>` : ''}
        <ol class="pr-steps">${steps}</ol>
        <div class="pr-sws">${sw('bells', 'Bells', d.prefs.bells)}${sw('drone', 'Soft drone', d.prefs.drone)}${canVoice ? sw('voice', 'Read cues aloud', d.prefs.voice) : ''}${sw('probes', 'Attention checks', d.prefs.probes)}</div>
        <fieldset class="pr-rate"><legend>How calm do you feel right now? (1 = very tense, 10 = very calm)</legend>${chips('pr-pre', [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((v) => [v, String(v)]), PR.pre, 'Calm before')}</fieldset>
        <div class="row"><button class="btn" data-act="pr-start">${icon('play', 15)} Start · ${Math.round(pl.total / 60)} min</button></div>
        ${help()}</section>
      <div class="stack">
        <section class="card"><div class="card-h"><h2>This week</h2><span class="muted small">Last 7 days</span></div>
          <p class="pr-big"><b class="num">${w}</b> <span class="muted">of ${d.prefs.weekGoal} min</span></p>
          <span class="pr-meter"><i style="width:${Math.min(100, Math.round((w / d.prefs.weekGoal) * 100))}%"></i></span>
          <p class="fine">Trials that helped stress, anxiety and low mood mostly used 20–45 minutes a day for eight weeks.${cite(['goyal', 'khoury'])} Ten minutes a day is a good start.</p></section>
        <section class="card"><div class="card-h"><h2>Eight-week course</h2><span class="muted small">${cw ? `Week ${cw} of 8` : 'Not started'}</span></div>
          ${cw ? `<p class="small"><b>${esc(COURSE[cw - 1][0])}</b>: ${esc(COURSE[cw - 1][3])}</p><div class="row"><button class="btn sm" data-act="pr-course-go">Practise week ${cw} · ${COURSE[cw - 1][2]} min</button></div>`
            : '<p class="small">One theme and practice a week, built on the structure of the courses studied in trials.</p><div class="row"><button class="btn ghost sm" data-act="pr-tab" data-t="meditate">See the course</button></div>'}</section>
        <section class="card"><div class="card-h"><h2>Safety check</h2><span class="muted small">Tick anything that applies</span></div>
          <ul class="pr-screen">${SCREEN.map(([k, l]) => `<li><label class="pr-check"><input type="checkbox" data-change="pr-screen" data-k="${k}" ${d.screen[k] ? 'checked' : ''}> ${esc(l)}</label></li>`).join('')}</ul>
          <p class="fine">Myo leaves out the poses and breath holds that don't suit what you tick. ${C.recovering ? 'Yoga is paused during recovery from your procedure.' : ''} Yoga's side effects in trials were no more common than with usual care or other exercise.${cite(['cramerSafe'])}</p></section>
      </div></div>`;
  }

  function meditateTab(s) {
    const d = data(), cw = courseWeek(d), C = context(s);
    const card = (k) => { const m = MED[k]; return `<article class="card pr-tech"><div class="card-h"><h3>${esc(m.n)}</h3>${pill('muted', m.fam)}</div>
        <p class="small">${esc(m.what)}${cite(m.src)}</p>
        <details><summary class="small">How to</summary><ol class="small">${m.how.map((h) => `<li>${esc(h)}</li>`).join('')}</ol><p class="fine">Position: ${esc(m.post)}${m.probes ? ' · includes attention checks if switched on' : ''}</p></details>
        <div class="row">${[5, 10, 20].map((n) => `<button class="btn ${n === 10 ? '' : 'ghost'} sm" data-act="pr-one" data-kind="med" data-k="${k}" data-min="${n}">${n} min</button>`).join('')}</div></article>`; };
    const br = (k) => { const b = BREATH[k], off = b.hold && C.noHold; return `<article class="card pr-tech"><div class="card-h"><h3>${esc(b.n)}</h3><span class="num muted small">${esc(breathTxt(k))}</span></div>
        <p class="small">${esc(b.use)}${cite(b.src)}</p>
        ${off ? '<p class="fine">Left out for you: breath holds aren\'t advised with what you ticked in the safety check.</p>' : `<div class="row">${[3, 5].map((n) => `<button class="btn ${n === 5 ? '' : 'ghost'} sm" data-act="pr-one" data-kind="${k === 'hum' || k === 'om' ? 'sound' : 'breath'}" data-k="${k}" data-min="${n}">${n} min</button>`).join('')}</div>`}</article>`; };
    return `<h2 class="pr-h">Meditation</h2>
      <p class="small pr-lead">Meditation programs give small to moderate improvements in anxiety, low mood and pain, about as much as other active treatments, not more.${cite(['goyal'])} For people who have had depression more than once, an eight-week mindfulness course lowered the chance of it coming back.${cite(['kuyken'])} Effects on stress hormones and blood pressure are modest.${cite(['pascoe'])}</p>
      <div class="pr-grid">${Object.keys(MED).filter((k) => k !== 'silent').map(card).join('')}</div>
      <h2 class="pr-h">Breath</h2>
      <div class="pr-grid">${['sigh', 'slow', 'long', 'box'].map(br).join('')}</div>
      <section class="card pr-course"><div class="card-h"><h2>Eight-week course</h2><span class="muted small">${cw ? `You are in week ${cw}` : 'About 20 minutes a day'}</span></div>
        <p class="small">One theme and practice a week, built on the structure of the mindfulness courses studied in trials.${cite(['khoury', 'kuyken'])} Myo's course is a self-guided practice plan, not a licensed or therapist-led program.</p>
        <ol class="pr-weeks">${COURSE.map(([t, k, min, home], i) => `<li class="${cw === i + 1 ? 'on' : ''}"><span class="num">Week ${i + 1}</span><div><b>${esc(t)}</b><span class="small block">${k === 'yoga' ? 'Gentle yoga and breath' : k === 'choose' ? 'Your choice of practice' : esc(MED[k].n)} · ${min} min a day</span><span class="fine block">${esc(home)}</span></div></li>`).join('')}</ol>
        <div class="row">${cw ? `<button class="btn sm" data-act="pr-course-go">Practise week ${cw}</button><button class="btn ghost sm" data-act="pr-course" data-v="0">Stop the course</button>` : '<button class="btn sm" data-act="pr-course" data-v="1">Start the course today</button>'}</div></section>
      <p class="fine">About 8 in 100 people in meditation studies reported an unwanted effect, most often anxiety or low mood, sometimes in people with no history of mental health problems.${cite(['farias'])} Shorter sessions, eyes open and movement practices are gentler options.</p>${help()}`;
  }

  function yogaTab(s) {
    const C = context(s);
    const seqCard = (k) => {
      const S = SEQ[k], ps = poseSteps(k, C.avoid), sec = ps.reduce((a, x) => a + x.sec, 0), uniq = [...new Set(ps.map((x) => x.key))];
      return `<article class="card pr-seq"><div class="card-h"><h3>${esc(S.n)}</h3><span class="num muted small">${Math.round(sec / 60)} min</span></div>
        <p class="small">${esc(S.d)}${cite(S.src)}</p>
        <div class="pr-thumbs">${uniq.slice(0, 8).map((p) => fig(p, null, 'pr-fig-sm')).join('')}</div>
        <div class="row"><button class="btn sm" data-act="pr-one" data-kind="seq" data-k="${k}" ${C.recovering ? 'disabled' : ''}>${icon('play', 14)} Start</button></div></article>`;
    };
    const poseCard = (k) => {
      const p = POSE[k], out = p.flags.some((f) => C.avoid.has(f));
      return `<article class="card pr-pose ${out ? 'out' : ''}">${fig(k, null)}<div><h3>${esc(p.n)}</h3><p class="fine pr-sk">${esc(p.s)}</p>
        <ul class="small pr-cues">${p.cue.map((c) => `<li>${esc(c)}</li>`).join('')}</ul><p class="fine">Easier: ${esc(p.mod)}</p>
        ${p.flags.length ? `<p class="fine pr-flags">${p.flags.map((f) => esc(FLAG[f])).join('. ')}.</p>` : ''}
        ${out ? `<p class="fine"><b>Not for you right now</b> because of your safety check${p.alt && fit(k, C.avoid) ? `; Myo uses ${esc(POSE[fit(k, C.avoid)].n)} instead` : ''}.</p>` : ''}</div></article>`;
    };
    return `${C.recovering ? `<div class="banner warn" role="note"><strong>Yoga is paused while you recover from ${esc(C.rec.name)}.</strong> Breath, meditation and sound practices are still open. Myo shows poses again once you record your surgical team's go-ahead ${esc(OS.procedure.where())}.</div>` : ''}
      <p class="small pr-lead">Yoga helps an everyday stiff low back about as much as other exercise,${cite(['wieland'])} eases neck pain,${cite(['cramerNeck'])} anxiety${cite(['cramerAnx'])} and low mood,${cite(['cramerDep'])} improves balance in older adults${cite(['youkhana'])} and lowers blood pressure a little.${cite(['hagins'])} Head-down poses raise eye pressure within a minute, so they are left out with glaucoma.${cite(['jasien'])}</p>
      <h2 class="pr-h">Sequences</h2><div class="pr-grid">${Object.keys(SEQ).map(seqCard).join('')}</div>
      <h2 class="pr-h">Poses</h2><div class="pr-poses">${Object.keys(POSE).map(poseCard).join('')}</div>
      <p class="fine">Move within a comfortable range and never into sharp pain. Pregnant? Pick the pregnancy-friendly sequence and ask your maternity team before starting something new.${cite(['acog'])}</p>`;
  }

  function soundTab() {
    return `<p class="small pr-lead">Sound works mainly through attention, breath and relaxation. Myo uses tones and bells for comfort and timing, never as a treatment.</p>
      <div class="pr-grid">
        <article class="card pr-tech"><div class="card-h"><h3>${esc(BREATH.hum.n)}</h3>${pill('good', 'Try it')}</div><p class="small">${esc(BREATH.hum.use)}${cite(['weitzberg'])}</p>
          <div class="row"><button class="btn sm" data-act="pr-one" data-kind="sound" data-k="hum" data-min="3">3 min</button><button class="btn ghost sm" data-act="pr-one" data-kind="sound" data-k="hum" data-min="5">5 min</button></div></article>
        <article class="card pr-tech"><div class="card-h"><h3>${esc(BREATH.om.n)}</h3>${pill('warn', 'Early evidence')}</div><p class="small">${esc(BREATH.om.use)}${cite(['kalyani'])}</p>
          <div class="row"><button class="btn sm" data-act="pr-one" data-kind="sound" data-k="om" data-min="3">3 min</button><button class="btn ghost sm" data-act="pr-one" data-kind="sound" data-k="om" data-min="5">5 min</button></div></article>
        <article class="card pr-tech"><div class="card-h"><h3>Bell timer</h3>${pill('good', 'Silent sitting')}</div><p class="small">A bell to start, soft bells every five minutes if you like, and three bells to finish.</p>
          <div class="row">${[5, 10, 20, 30].map((n) => `<button class="btn ${n === 10 ? '' : 'ghost'} sm" data-act="pr-bell" data-min="${n}">${n} min</button>`).join('')}</div>
          ${sw('interval', 'Bell every 5 minutes', data().prefs.interval)}</article>
        <article class="card pr-tech"><div class="card-h"><h3>Singing bowls</h3>${pill('warn', 'Small studies')}</div><p class="small">After a bowl sound meditation, 62 people reported less tension, anger, fatigue and low mood; there was no comparison group.${cite(['goldsby'])}</p>
          ${OS.views.recovery ? '<div class="row"><a class="btn ghost sm" href="#recovery">Open the Sonosphere bowls</a></div>' : ''}</article>
        <article class="card pr-tech"><div class="card-h"><h3>Music you like</h3>${pill('good', 'Good evidence')}</div><p class="small">Listening to calm music lowered anxiety before surgery,${cite(['bradt'])} and music therapy reduced stress in many trials.${cite(['dewitte'])} Choose music you enjoy; there is no single best frequency.</p></article>
        <article class="card pr-tech"><div class="card-h"><h3>Binaural beats</h3>${pill('warn', 'Mixed evidence')}</div><p class="small">Slightly different tones in each ear. One meta-analysis found a medium effect on memory, attention, anxiety and pain across small, varied studies; treat them as optional background.${cite(['argibay'])}</p>
          ${OS.views.recovery ? '<p class="fine">Try the Focus program in the Sonosphere with headphones.</p>' : ''}</article>
      </div>
      <section class="card"><div class="card-h"><h2>What sound can't do</h2></div>
        <p class="small">Claims that particular frequencies (528 Hz, 432 Hz, "solfeggio" tones) repair DNA, cleanse organs or cure disease are not supported by evidence. Keep the volume low enough to hear the room around you, especially with headphones.</p></section>`;
  }

  function mindTab(s) {
    const d = data(), A = attention(d), L = d.log.filter((x) => x.probes && x.probes.on + x.probes.off + x.probes.drowsy > 0).slice(-12);
    const tip = !A ? '' : A.drowsy >= 30 ? 'Drowsiness is common in your checks: try practising earlier in the day, sitting upright or with the eyes slightly open.' : A.off >= 50 ? 'Your mind wanders often, like most people\'s. Noticing it is the skill: each check you answer honestly is a rep.' : 'Your attention stays with the practice in most checks. Try Open awareness or Awareness of awareness next.';
    const hist = L.length ? `<div class="pr-att">${L.map((x) => { const n = x.probes.on + x.probes.off + x.probes.drowsy, p = (v) => Math.round((v / n) * 100); return `<div class="pr-att-row" title="${esc(x.d)}"><span class="num small muted">${esc(x.d.slice(5))}</span><span class="pr-att-bar"><i class="on" style="width:${p(x.probes.on)}%"></i><i class="off" style="width:${p(x.probes.off)}%"></i><i class="dz" style="width:${p(x.probes.drowsy)}%"></i></span><span class="num small">${p(x.probes.on)}%</span></div>`; }).join('')}</div>
      <p class="fine pr-key"><i class="on"></i> On the practice <i class="off"></i> Mind wandered <i class="dz"></i> Drowsy</p>` : '';
    return `<div class="grid g-2">
      <section class="card"><div class="card-h"><h2>What consciousness is</h2></div>
        <p class="small">Clinicians separate two things: the <b>level</b> of consciousness (how awake you are) and its <b>content</b> (what you are aware of). After a severe brain injury, people can pass through coma, an awake but unresponsive state and a minimally conscious state; guidelines ask for repeated expert assessment because these are easy to mistake for one another.${cite(['giacino'])}</p>
        ${OS.views.doctor ? '<p class="small"><button class="link" data-act="dm-open" data-k="nervous">The nervous system in Doctor mode</button></p>' : ''}</section>
      <section class="card"><div class="card-h"><h2>A day of states</h2></div>
        <ul class="pr-states small">
          <li><b>Alert</b> Clear, focused attention on the task in front of you.</li>
          <li><b>Absorbed</b> Deep focus where time seems to pass quickly, often called flow.</li>
          <li><b>Mind-wandering</b> Thoughts drift to the past, the future or daydreams.</li>
          <li><b>Drowsy</b> Attention fades; the step before light sleep.</li>
          <li><b>Light and deep sleep</b> Awareness of the outside world switches off; deep sleep restores the body.</li>
          <li><b>Dreaming</b> Vivid experience during REM sleep, with the body still.</li>
          <li><b>Meditative</b> Alert but relaxed, with more awareness of where attention is.</li></ul>
        ${OS.views.sleep ? '<a class="link small" href="#sleep">Your sleep</a>' : ''}</section>
      <section class="card"><div class="card-h"><h2>The wandering mind</h2></div>
        <p class="small">When thousands of people were asked through their phones what they were thinking, their minds were off the task about as often as on it, and they were less happy when wandering.${cite(['killingsworth'])} A set of brain areas called the default mode network is active during mind-wandering;${cite(['smallwood'])} experienced meditators showed less activity there.${cite(['brewer'])}</p></section>
      <section class="card"><div class="card-h"><h2>Two kinds of attention practice</h2></div>
        <p class="small"><b>Focused attention</b> holds one anchor, such as the breath, and returns to it. <b>Open monitoring</b> rests in awareness of whatever arises without holding on. They train different skills and often come in that order.${cite(['lutz', 'tang'])}</p></section>
    </div>
    <section class="card"><div class="card-h"><h2>Your attention</h2><span class="muted small">${A ? `${A.n} checks across ${A.sessions} sessions` : 'From attention checks during meditation'}</span></div>
      ${A ? `<div class="pr-hst"><div class="hstat"><span>On the practice</span><b class="num">${A.on}%</b></div><div class="hstat"><span>Mind wandered</span><b class="num">${A.off}%</b></div><div class="hstat"><span>Drowsy</span><b class="num">${A.drowsy}%</b></div></div>${hist}<p class="small">${esc(tip)}</p>`
        : '<p class="small muted">Switch on attention checks and do a Breath focus, Open awareness, Noting or Awareness of awareness session. A soft chime asks where your attention was, a few times a session.</p>'}
      <p class="fine">These checks measure attention, one part of consciousness. Myo doesn't claim to measure consciousness itself.</p></section>
    <section class="card"><div class="card-h"><h2>How science explains consciousness</h2><span class="muted small">No settled answer yet</span></div>
      <p class="small"><b>Global workspace:</b> information becomes conscious when it is broadcast widely across the brain, with the front of the brain playing a large part.${cite(['mashour'])} <b>Integrated information:</b> consciousness corresponds to how much a system integrates information, centred on the back of the brain.${cite(['tononi'])}</p>
      <p class="small">In 2025, both camps agreed on a test in advance. With 256 people and three kinds of brain recording, the results matched some predictions of each theory and challenged key claims of both.${cite(['cogitate'])}</p></section>
    <section class="card"><div class="card-h"><h2>What Myo won't do</h2></div>
      <ul class="small pr-wont"><li>Guide the use of any drug or substance to change consciousness.</li><li>Teach fast breathing with breath holds: it can cause fainting, and is dangerous in water or while driving.</li><li>Claim that sounds or frequencies heal, or change your brain waves to treat anything.</li><li>Diagnose. If you notice changes in memory, awareness or confusion, see a clinician; sudden confusion is an emergency.</li></ul>${help()}</section>`;
  }

  function progressTab(s) {
    const d = data(), w = weekMin(d), cc = calmChange(d), A = attention(d), st = streak(d), n7 = d.log.filter((x) => x.d >= since(7)).length;
    const last14 = Array.from({ length: 14 }, (_, i) => dayKey(addDays(new Date(), i - 13))), byDay = Object.fromEntries(days(d).map((x) => [x.d, x.min])), mx = Math.max(10, ...last14.map((k) => byDay[k] || 0));
    const recent = d.log.slice(-10).reverse();
    const groups = [['Meditation', ['goyal', 'khoury', 'kuyken', 'farias', 'pascoe', 'tang', 'lutz', 'galante', 'kjaer']], ['Breath', ['balban', 'laborde', 'zaccaro', 'lehrer', 'weitzberg', 'kalyani']],
      ['Yoga', ['wieland', 'cramerSafe', 'cramerAnx', 'cramerDep', 'cramerNeck', 'hagins', 'youkhana', 'jasien', 'acog']], ['Sound and music', ['goldsby', 'argibay', 'bradt', 'dewitte']], ['Consciousness', ['killingsworth', 'smallwood', 'brewer', 'mashour', 'tononi', 'cogitate', 'giacino']]];
    return `<div class="pr-hst"><div class="hstat"><span>This week</span><b class="num">${w} min</b></div><div class="hstat"><span>Sessions, 7 days</span><b class="num">${n7}</b></div><div class="hstat"><span>Streak</span><b class="num">${st} d</b></div>
        <div class="hstat"><span>Calm change</span><b class="num">${cc ? `${cc.avg >= 0 ? '+' : ''}${cc.avg.toFixed(1)}` : '–'}</b></div><div class="hstat"><span>Attention</span><b class="num">${A ? A.on + '%' : '–'}</b></div></div>
      <div class="grid g-2-1">
        <section class="card"><div class="card-h"><h2>Last 14 days</h2><span class="muted small">Minutes a day</span></div>
          <div class="pr-days" role="img" aria-label="Minutes of practice on each of the last 14 days">${last14.map((k) => `<div class="pr-day" title="${esc(k)}: ${byDay[k] || 0} min"><span class="pr-day-bar"><i style="height:${Math.round(((byDay[k] || 0) / mx) * 100)}%"></i></span><span class="num fine">${esc(k.slice(8))}</span></div>`).join('')}</div>
          <div class="pr-opt"><span class="small muted">Weekly goal</span>${chips('pr-wgoal', [[35, '35 min'], [70, '70 min'], [140, '140 min'], [210, '210 min']], d.prefs.weekGoal, 'Weekly goal')}</div>
          ${cc ? `<p class="small">Across your last ${cc.n} rated sessions, calm moved ${cc.avg >= 0 ? 'up' : 'down'} by ${Math.abs(cc.avg).toFixed(1)} points on average (1–10 scale). Ratings straight after a session show the short-term effect, not a lasting one.</p>` : '<p class="small muted">Rate your calm before and after a session to see the change here.</p>'}
          ${OS.proof ? '<p class="small"><button class="link" data-act="pf-open" data-k="practice">Is practice changing your stress, sleep or HRV? Check it in Insights</button></p>' : ''}</section>
        <section class="card"><div class="card-h"><h2>Recent sessions</h2><span class="muted small">${d.log.length} logged on this device</span></div>
          ${recent.length ? `<ul class="pr-log">${recent.map((x) => `<li><span class="num muted small">${esc(x.d)}</span><b>${esc(x.label || (GOALS[x.goal] || {}).n || 'Practice')}</b><span class="small">${x.min} min${x.pre != null && x.post != null ? ` · calm ${x.pre}→${x.post}` : ''}</span>${x.note ? `<span class="fine block">${esc(x.note)}</span>` : ''}</li>`).join('')}</ul>
            <button class="link small" data-act="pr-clear">Clear practice history on this device</button>` : '<p class="small muted">No sessions yet. Start one from Today.</p>'}</section>
      </div>
      <section class="card"><div class="card-h"><h2>Sources</h2><span class="muted small">${Object.keys(SRC).length} studies and reviews, each linked to PubMed</span></div>
        <div class="pr-src">${groups.map(([t, ks]) => `<div><h3>${esc(t)}</h3><ul class="small">${ks.map((k) => `<li><a href="${pm(k)}" target="_blank" rel="noopener">${esc(SRC[k][0])}</a> <span class="muted">${esc(SRC[k][2])}</span></li>`).join('')}</ul></div>`).join('')}</div>
        <p class="fine">Practice sessions, ratings, notes and your safety check stay on this device. They are in Download my data and removed by Delete my data. Myo AI sees totals only, never your notes.</p></section>`;
  }

  OS.register('practice', {
    title: 'Mind-body practice', icon: 'mind',
    render(s) {
      const d = data(), w = weekMin(d), cc = calmChange(d);
      const body = { today: todayTab, meditate: meditateTab, yoga: yogaTab, sound: soundTab, mind: mindTab, progress: progressTab }[PR.tab](s);
      return `${OS.ui.head('Mind · practice', 'Mind-body practice', 'Meditation, yoga, breath and sound in one daily practice, fitted to your stress, sleep and readiness, with every method linked to its research.',
        `<div class="hstat"><span>This week</span><b class="num">${w} min</b></div><div class="hstat"><span>Calm change</span><b class="num">${cc ? `${cc.avg >= 0 ? '+' : ''}${cc.avg.toFixed(1)}` : '–'}</b></div>`)}
        ${P ? `<section class="card pr-player" id="pr-player" aria-label="Practice session">${playerInner()}</section>` : ''}
        <div class="seg kt-tabs pr-tabs" role="tablist" aria-label="Practice">${TABS.map(([k, l]) => `<button role="tab" aria-selected="${PR.tab === k}" class="${PR.tab === k ? 'on' : ''}" data-act="pr-tab" data-t="${k}">${l}</button>`).join('')}</div>
        ${body}`;
    },
    mount() {
      if (P && P.stage === 'run') { P.ph = -1; P.cue = -1; tick(); }
      const vis = () => { if (document.hidden) return; if (P && P.stage === 'run' && !P.wake) wakeOn(); };
      document.addEventListener('visibilitychange', vis);
      return () => { document.removeEventListener('visibilitychange', vis); if (location.hash.slice(1).split('?')[0] !== 'practice') stop(true); };   // a re-render keeps the session going
    }
  });

  /* ── actions ── */
  const setPref = (k, v) => save((d) => { d.prefs[k] = v; });
  OS.act('pr-tab', (el) => { PR.tab = el.dataset.t; OS.render(); window.scrollTo({ top: 0 }); });
  OS.act('pr-goal', (el) => { setPref('goal', el.dataset.v); OS.render(); });
  OS.act('pr-min', (el) => { setPref('min', +el.dataset.v); OS.render(); });
  OS.act('pr-wgoal', (el) => { setPref('weekGoal', +el.dataset.v); OS.render(); });
  OS.act('pr-pref', (el) => { const k = el.dataset.k, v = el.getAttribute('aria-checked') !== 'true'; setPref(k, v); el.setAttribute('aria-checked', String(v)); if (k === 'drone' && P && P.stage === 'run') drone(v); if (k === 'voice' && !v && OS.voice && OS.voice.hush) OS.voice.hush(); });
  OS.act('pr-pre', (el) => { PR.pre = +el.dataset.v; OS.render(); });
  OS.act('pr-post', (el) => { PR.post = +el.dataset.v; document.querySelectorAll('[data-act="pr-post"]').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.v === PR.post))); });
  OS.act('pr-start', () => start(plan(OS.state)));
  OS.act('pr-one', (el) => {
    const kind = el.dataset.kind, k = el.dataset.k, min = +el.dataset.min || 5;
    if (kind === 'seq' && context(OS.state).recovering) { OS.toast('Yoga is paused during recovery from your procedure.'); return; }
    const label = kind === 'seq' ? SEQ[k].n : kind === 'med' ? MED[k].n : BREATH[k].n;
    start(single(kind, k, min, { label, goal: kind === 'med' && k === 'metta' ? 'kindness' : kind === 'seq' ? 'mobility' : 'calm' }));
  });
  OS.act('pr-bell', (el) => { const min = +el.dataset.min || 10; start(single('med', 'silent', min, { label: `Bell timer · ${min} min`, interval: data().prefs.interval ? 300 : 0 })); });
  OS.act('pr-course', (el) => { save((d) => { if (el.dataset.v === '1') d.course = { start: dayKey() }; else delete d.course; }); OS.render(); });
  OS.act('pr-course-go', () => {
    const d = data(), w = courseWeek(d); if (!w) return;
    const [t, k, min] = COURSE[w - 1];
    if (k === 'yoga') { const pl = plan(OS.state, { goal: 'calm', min: 20, med: 'breath' }); pl.label = `Course week ${w}: ${t}`; start(pl); return; }
    if (k === 'choose') { PR.tab = 'meditate'; OS.render(); OS.toast('Pick the practice that helped you most.'); return; }
    start(single('med', k, min, { label: `Course week ${w}: ${t}` }));
  });
  OS.act('pr-pause', () => {
    if (!P || P.stage !== 'run') return;
    if (P.paused) { P.paused = false; P.end = Date.now() + P.left; P.ph = -1; if (data().prefs.drone) drone(true); }
    else { P.paused = true; P.left = P.end - Date.now(); drone(false); }
    paint(true);
  });
  OS.act('pr-skip', () => { if (P && P.stage === 'run' && !P.paused) next(); else if (P && P.paused) { P.paused = false; P.end = Date.now(); next(); } });
  OS.act('pr-end', () => { if (P && P.stage === 'run') finish(true); });
  OS.act('pr-probe', (el) => {
    if (!P || !P.probeOpen) return;
    const v = el.dataset.v; P.probes[v] = (P.probes[v] || 0) + 1; P.probeOpen = 0;
    const left = P.end - Date.now(); P.probeAt = left > 70000 ? Date.now() + (50 + Math.random() * 50) * 1000 : 0;
    paintProbe();
  });
  OS.act('pr-save', (el) => {
    if (!P) return;
    const note = (document.getElementById('pr-note') || {}).value || '', e = record(el.dataset.skip ? null : PR.post, note);
    audioOff();
    P.saved = e; P.stage = 'done'; PR.post = null;
    if (e) OS.toast(`Saved ${e.min} min of practice`);
    OS.render();
  });
  OS.act('pr-close', () => { P = null; OS.render(); });
  OS.act('pr-clear', () => { if (!window.confirm('Clear all practice sessions saved on this device?')) return; save((d) => { d.log = []; }); OS.render(); OS.toast('Practice history cleared'); });
  OS.change('pr-screen', (el) => { save((d) => { d.screen[el.dataset.k] = el.checked; if (!el.checked) delete d.screen[el.dataset.k]; }); OS.render(); });

  /* ── for Insights, Myo AI, the hub, Brain chemistry and data rights ── */
  OS.practice = {
    SRC, POSE, SEQ, MED, BREATH, GOALS, read, write: (d) => write(d), plan: (s, o) => plan(s || OS.state, o), fig, days: () => days(), minutesOn,
    status() { const d = data(), w = weekMin(d); return w ? [`${w} min this week`, w >= d.prefs.weekGoal ? 'good' : 'muted'] : ['Meditation, yoga, breath and sound', 'muted']; },
    summary() {
      const d = data(); if (!d.log.length && !Object.keys(d.screen).length) return null;
      const last = d.log[d.log.length - 1], cc = calmChange(d), A = attention(d);
      return { minutesLast7Days: weekMin(d), sessionsLast7Days: d.log.filter((x) => x.d >= since(7)).length, weeklyGoalMin: d.prefs.weekGoal, streakDays: streak(d),
        lastSession: last ? { date: last.d, goal: last.goal, minutes: last.min, practice: last.label || null } : null,
        calmChangeAvg: cc ? +cc.avg.toFixed(1) : null, calmRatedSessions: cc ? cc.n : 0, attentionOnPracticePct: A ? A.on : null, mindWanderedPct: A ? A.off : null, drowsyPct: A ? A.drowsy : null,
        courseWeek: courseWeek(d), safetyCheck: Object.keys(d.screen).filter((k) => d.screen[k] && k !== 'trauma' && k !== 'psych') };   // the mental-health items stay on this device, like Mind
    },
    get session() { return P ? { stage: P.stage, step: P.i, steps: P.plan.steps.length } : null; },
    _stop: () => stop(false)
  };
})();
