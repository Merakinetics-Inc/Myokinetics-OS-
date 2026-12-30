/* ═══ MYO — EXERCISE DIRECTORY: every exercise Myo knows, how to do it, and how the camera checks it ═══
   Each entry has the muscles it trains (for the 3D body on Training), its equipment, a default prescription, three
   coaching points, and the movement pattern the camera form check (AR-Vision) uses for it, with any limits that
   differ from the pattern's (a goblet squat may stay more upright than a back squat, a deadlift starts from the floor).
   A few movements are measured in Motion Lab instead (jumps, overhead and single-leg squats).
   Recommendations come from the member's own record: the drill for the fault their last form checks found most,
   the movement patterns they have not trained for two weeks, and their goals. They pause while recovering from surgery
   until the member records their surgical team's go-ahead. */
(function () {
  'use strict';
  const { esc, icon, pill, dayKey, fmtDate } = OS;

  const CATS = [['squat', 'Squat and legs'], ['hinge', 'Hinge'], ['single', 'Lunge and single-leg'], ['push', 'Push'], ['shoulders', 'Shoulders'], ['pull', 'Pull'], ['arms', 'Arms'], ['glutes', 'Glutes'], ['core', 'Core'], ['power', 'Jumps and power'], ['mobility', 'Mobility']];
  const EQ = { barbell: 'Barbell', dumbbell: 'Dumbbells', kettlebell: 'Kettlebell', cable: 'Cable', machine: 'Machine', band: 'Band', bodyweight: 'Bodyweight', bar: 'Pull-up bar', box: 'Box or bench' };

  // [id, name, category, equipment, muscles, [sets, reps or seconds], pattern or {motion}, cues, extras]
  const RAW = [
    // squat and legs
    ['back-squat', 'Back squat', 'squat', 'barbell', { quads: 1, glutes: 0.8, adductors: 0.6, back: 0.4, core: 0.4 }, [3, 5], 'squat', ['Brace the trunk before each rep, as if about to be pushed.', 'Sit down between the heels with the knees following the toes.', 'Drive up with the chest and hips rising together.']],
    ['front-squat', 'Front squat', 'squat', 'barbell', { quads: 1, glutes: 0.6, core: 0.7, upperback: 0.4 }, [3, 5], 'squat', ['Elbows high so the bar rests on the shoulders, not the hands.', 'Stay tall: the torso is more upright than in a back squat.', 'Knees travel forward over the toes.'], { x: { torso: 38 } }],
    ['goblet-squat', 'Goblet squat', 'squat', 'dumbbell', { quads: 1, glutes: 0.6, core: 0.5, adductors: 0.4 }, [3, 10], 'squat', ['Hold the weight against the chest with the elbows pointing down.', 'Let the elbows slide inside the knees at the bottom.', 'Keep the chest tall the whole way.'], { x: { torso: 42 } }],
    ['box-squat', 'Box squat', 'squat', 'box', { quads: 0.8, glutes: 0.9, hamstrings: 0.4, adductors: 0.4 }, [3, 6], 'squat', ['Sit back to touch the box with control, no plopping.', 'Pause briefly, stay braced.', 'Drive the chest and hips up together off the box.']],
    ['rack-squat', 'Rack Squat', 'squat', 'barbell', { quads: 1, adductors: 0.6, core: 0.5, calves: 0.3, glutes: 0.7 }, [3, 6], 'squat', ['Set the safeties just below your bottom position.', 'Brace, sit down between the heels, knees over the toes.', 'Stand all the way up and reset the breath each rep.'], { machine: 'rack', alias: ['squat'] }],
    ['band-squat', 'Banded squat', 'squat', 'band', { quads: 0.8, glutes: 0.9, adductors: 0.3 }, [2, 12], 'squat', ['Loop a mini band just above the knees.', 'Push the knees out against the band the whole rep.', 'Squat only as deep as the knees stay over the toes.']],
    ['bodyweight-squat', 'Bodyweight squat', 'squat', 'bodyweight', { quads: 0.8, glutes: 0.6, core: 0.3 }, [3, 15], 'squat', ['Feet shoulder-width, toes turned out a little.', 'Arms forward for balance as you sit down.', 'Heels stay on the floor.'], { alias: ['air squat'] }],
    ['wall-sit', 'Wall sit', 'squat', 'bodyweight', { quads: 1, glutes: 0.4 }, [3, 30], 'wallsit', ['Back flat on the wall, feet a stride away from it.', 'Slide down until the thighs are level with the floor.', 'Breathe steadily; stop if the knees hurt.'], { hold: true }],
    ['leg-press', 'Leg press', 'squat', 'machine', { quads: 1, glutes: 0.6, adductors: 0.4 }, [3, 10], null, ['Feet hip-width in the middle of the platform.', 'Lower until the knees are near 90° without the low back lifting off the pad.', 'Do not lock the knees hard at the top.']],
    ['calf-raise', 'Calf raise', 'squat', 'bodyweight', { calves: 1 }, [3, 15], null, ['Rise as high as you can onto the balls of the feet.', 'Pause one second at the top.', 'Lower slowly to a full stretch.']],
    ['overhead-squat', 'Overhead squat', 'squat', 'bodyweight', { quads: 0.8, delts: 0.5, core: 0.6, upperback: 0.4 }, [2, 5], { motion: 'ohs' }, ['Arms straight overhead, biceps by the ears.', 'Squat slowly, keeping the arms in line with the body.', 'Knees track over the toes.']],
    // hinge
    ['deadlift', 'Deadlift', 'hinge', 'barbell', { hamstrings: 0.9, glutes: 1, back: 0.8, upperback: 0.5, forearms: 0.5, quads: 0.4 }, [3, 5], 'hinge', ['Bar over the middle of the foot, shins touch the bar.', 'Push the floor away and keep the bar against the legs.', 'Stand tall at the top without leaning back.'], { x: { start: 'lo' } }],
    ['trap-bar-deadlift', 'Trap bar deadlift', 'hinge', 'barbell', { quads: 0.7, glutes: 0.9, hamstrings: 0.6, back: 0.6, forearms: 0.5 }, [3, 5], 'hinge', ['Stand in the centre of the bar, handles beside the ankles.', 'Chest up, hips a little lower than a straight-bar deadlift.', 'Drive through the whole foot to stand tall.'], { x: { start: 'lo', noPath: true } }],
    ['romanian-deadlift', 'Romanian deadlift', 'hinge', 'barbell', { hamstrings: 1, glutes: 0.8, back: 0.6, forearms: 0.4 }, [3, 8], 'hinge', ['Soft knees, then push the hips back.', 'Slide the bar down the thighs, back flat.', 'Stop when the hamstrings are stretched; squeeze the glutes to stand.'], { x: { kneeMin: 125 }, alias: ['rdl'] }],
    ['dumbbell-rdl', 'Dumbbell Romanian deadlift', 'hinge', 'dumbbell', { hamstrings: 1, glutes: 0.8, back: 0.5, forearms: 0.4 }, [3, 10], 'hinge', ['Dumbbells in front of the thighs.', 'Hips back, the weights stay close to the legs.', 'Back flat; lower until the hamstrings stretch.'], { x: { kneeMin: 125 } }],
    ['good-morning', 'Good morning', 'hinge', 'barbell', { hamstrings: 1, back: 0.8, glutes: 0.6 }, [3, 8], 'hinge', ['Bar on the upper back, soft knees.', 'Push the hips back until the torso is near level.', 'Light weight; the back stays flat throughout.'], { x: { kneeMin: 130, noPath: true } }],
    ['hinge-drill', 'Hip hinge drill (dowel)', 'hinge', 'bodyweight', { hamstrings: 0.6, glutes: 0.5, back: 0.3 }, [2, 10], 'hinge', ['Hold a broomstick on your back: it touches the head, upper back and tailbone.', 'Push the hips back without losing any of the three contacts.', 'Stand up by squeezing the glutes.'], { x: { kneeMin: 130, noPath: true }, alias: ['dowel hinge'] }],
    ['kettlebell-swing', 'Kettlebell swing', 'hinge', 'kettlebell', { glutes: 1, hamstrings: 0.8, back: 0.5, core: 0.5, forearms: 0.4 }, [3, 15], 'hinge', ['Hike the bell back between the legs, hips back.', 'Snap the hips forward; the arms just guide the bell.', 'Stand tall and brace at the top, chest height at most.'], { x: { tempo: false, noPath: true, kneeMin: 110 } }],
    ['single-leg-rdl', 'Single-leg Romanian deadlift', 'hinge', 'dumbbell', { hamstrings: 0.9, glutes: 0.9, core: 0.5 }, [3, 8], null, ['Hinge on one leg, the free leg reaching straight back.', 'Hips stay square to the floor.', 'Use a wall for balance at first.']],
    // lunge and single-leg
    ['split-squat', 'Split squat', 'single', 'bodyweight', { quads: 1, glutes: 0.7, adductors: 0.4 }, [3, 10], 'lunge', ['Long stance, both feet pointing forward.', 'Drop the back knee straight down.', 'Push through the front foot to rise.']],
    ['bulgarian-split-squat', 'Bulgarian split squat', 'single', 'dumbbell', { quads: 1, glutes: 0.8, adductors: 0.4 }, [3, 8], 'lunge', ['Back foot on a bench, front foot a long stride ahead.', 'Lower until the front thigh is near level.', 'A slight forward lean is fine.'], { x: { torso: 35 } }],
    ['reverse-lunge', 'Reverse lunge', 'single', 'dumbbell', { quads: 0.9, glutes: 0.8, adductors: 0.3 }, [3, 10], 'lunge', ['Step back into the lunge.', 'Both knees near 90° at the bottom.', 'Drive through the front heel to step back up.']],
    ['walking-lunge', 'Walking lunge', 'single', 'dumbbell', { quads: 0.9, glutes: 0.8, core: 0.3 }, [3, 12], 'lunge', ['Take long, controlled steps.', 'Back knee drops near the floor each step.', 'Walk across the camera view to check form.']],
    ['step-up', 'Step-up', 'single', 'box', { quads: 0.9, glutes: 0.8 }, [3, 10], null, ['Whole foot on a knee-height box.', 'Push through the top leg; do not spring off the floor leg.', 'Lower slowly.']],
    ['single-leg-squat', 'Single-leg squat', 'single', 'bodyweight', { quads: 0.9, glutes: 0.8, core: 0.4 }, [3, 5], { motion: 'sls' }, ['Squat on one leg to a box or about 60° of knee bend.', 'Knee stays over the middle of the foot.', 'Hips stay level.']],
    ['aps-pistol-squat', 'APS Pistol Squat', 'single', 'machine', { quads: 1, glutes: 0.8, adductors: 0.3, core: 0.3 }, [3, 6], null, ['Whole foot down, free leg held out in front.', 'Lower under control with the knee over the middle of the foot.', 'Stand up with as little help from the machine as you can.'], { machine: 'aps', assist: true, alias: ['pistol squat', 'assisted pistol squat'] }],
    ['lateral-lunge', 'Lateral lunge', 'single', 'bodyweight', { adductors: 1, quads: 0.7, glutes: 0.6 }, [3, 8], null, ['Step wide to the side and sit into that hip.', 'Other leg stays straight, both feet flat.', 'Push back to the middle.']],
    // push
    ['push-up', 'Push-up', 'push', 'bodyweight', { chest: 1, triceps: 0.7, delts: 0.5, core: 0.5 }, [3, 12], 'pushup', ['Hands just wider than the shoulders.', 'Body in one straight line from head to heels.', 'Chest to a fist from the floor, then press to straight arms.'], { alias: ['press-up'] }],
    ['incline-push-up', 'Incline push-up', 'push', 'box', { chest: 0.9, triceps: 0.6, delts: 0.5, core: 0.4 }, [3, 12], 'pushup', ['Hands on a bench or counter.', 'Body straight from head to heels.', 'Lower the chest to the edge.']],
    ['knee-push-up', 'Knee push-up', 'push', 'bodyweight', { chest: 0.9, triceps: 0.6, delts: 0.4 }, [3, 12], 'pushup', ['Knees on the floor, body straight from knees to head.', 'Lower the chest between the hands.', 'Press to straight arms.'], { x: { knees: true } }],
    ['bench-press', 'Bench press', 'push', 'barbell', { chest: 1, triceps: 0.7, delts: 0.6 }, [3, 5], 'bench', ['Shoulder blades pinched, feet planted.', 'Lower the bar to the lower chest with forearms vertical.', 'Press up and slightly back toward the face.']],
    ['dumbbell-bench-press', 'Dumbbell bench press', 'push', 'dumbbell', { chest: 1, triceps: 0.6, delts: 0.6 }, [3, 10], 'bench', ['Wrists stacked over the elbows.', 'Lower until the dumbbells are beside the chest.', 'Press up together.']],
    ['incline-dumbbell-press', 'Incline Dumbbell Press', 'push', 'dumbbell', { chest: 1, delts: 0.6, triceps: 0.5 }, [4, 10], 'bench', ['Bench at 30 to 45 degrees.', 'Lower to the upper chest, elbows a little below the shoulders.', 'Press up without clanking the weights.'], { machine: 'hangers' }],
    ['dips', 'Dips', 'push', 'bodyweight', { chest: 0.8, triceps: 1, delts: 0.6 }, [3, 8], null, ['Shoulders down, away from the ears.', 'Lower until the upper arms are level with the floor.', 'Stop short if the front of the shoulder pinches.']],
    ['cable-fly', 'Cable Fly', 'push', 'cable', { chest: 0.9, delts: 0.3, biceps: 0.2 }, [3, 12], null, ['Slight bend in the elbows, fixed through the rep.', 'Hug a wide tree: the hands meet in front of the chest.', 'Open slowly to a stretch.'], { alias: ['ISO Flow Cable Fly'] }],
    // shoulders
    ['machine-shoulder-press', 'Machine Shoulder Press', 'shoulders', 'machine', { delts: 1, triceps: 0.7, chest: 0.3, core: 0.3 }, [4, 8], 'press', ['Set the seat so the handles start at chin height.', 'Shoulder blades down before you press.', 'Lock out both arms evenly.'], { alias: ['shoulder press', 'press', 'APS Shoulder Press'] }],
    ['dumbbell-shoulder-press', 'Dumbbell shoulder press', 'shoulders', 'dumbbell', { delts: 1, triceps: 0.6, core: 0.3 }, [3, 10], 'press', ['Dumbbells at shoulder height, palms forward.', 'Press straight up until the arms are straight.', 'Ribs down; no leaning back.']],
    ['overhead-press', 'Overhead press', 'shoulders', 'barbell', { delts: 1, triceps: 0.7, core: 0.5, upperback: 0.3 }, [3, 5], 'press', ['Bar on the front of the shoulders, grip just outside them.', 'Head back a little to let the bar pass, then through under it.', 'Squeeze glutes; finish with the bar over the mid-foot.'], { alias: ['military press', 'ohp'] }],
    ['lateral-raise', 'Lateral raise', 'shoulders', 'dumbbell', { delts: 1, upperback: 0.2 }, [3, 12], 'raise', ['Slight bend in the elbows.', 'Raise out to the side to shoulder height.', 'Lower slowly; no swinging.']],
    ['band-pull-apart', 'Band pull-apart', 'shoulders', 'band', { upperback: 1, rotator: 0.7, delts: 0.4 }, [3, 15], null, ['Arms straight in front at shoulder height.', 'Pull the band apart until it touches the chest.', 'Shoulders stay down.']],
    ['face-pull', 'Face pull', 'shoulders', 'cable', { upperback: 0.9, rotator: 0.9, delts: 0.6 }, [3, 15], null, ['Rope at face height.', 'Pull toward the forehead, hands finishing beside the ears.', 'Pause and squeeze the shoulder blades.']],
    // pull
    ['pull-up', 'Pull-up', 'pull', 'bar', { lats: 1, biceps: 0.6, upperback: 0.6, forearms: 0.5, core: 0.3 }, [3, 6], 'pull', ['Start from a full hang, palms away.', 'Pull the elbows down to the ribs.', 'Chin over the bar, then lower with control.'], { x: { kip: true } }],
    ['chin-up', 'Chin-up', 'pull', 'bar', { lats: 0.9, biceps: 0.9, upperback: 0.5, forearms: 0.5 }, [3, 6], 'pull', ['Palms facing you, shoulder-width.', 'Lead with the chest.', 'Chin over the bar, legs quiet.'], { x: { kip: true } }],
    ['assisted-pull-up', 'Assisted pull-up', 'pull', 'band', { lats: 0.9, biceps: 0.5, upperback: 0.5 }, [3, 8], 'pull', ['Loop a band over the bar under one knee or both feet.', 'Full hang to chin over the bar.', 'Use a lighter band as you get stronger.']],
    ['lat-pulldown', 'Lat pulldown', 'pull', 'cable', { lats: 1, biceps: 0.5, upperback: 0.5 }, [3, 10], 'pull', ['Thighs locked under the pad.', 'Pull the bar to the top of the chest, elbows down and back.', 'Let the arms straighten fully overhead.'], { x: { top: 'chest' } }],
    ['barbell-row', 'Barbell row', 'pull', 'barbell', { lats: 0.9, upperback: 1, back: 0.6, biceps: 0.5, forearms: 0.4 }, [3, 8], 'row', ['Hinge to about 45°, back flat.', 'Pull the bar to the lower ribs.', 'Lower under control; the torso stays still.'], { x: { torsoMin: 35 } }],
    ['dumbbell-row', 'One-arm dumbbell row', 'pull', 'dumbbell', { lats: 1, upperback: 0.8, biceps: 0.5 }, [3, 10], 'row', ['One hand and knee on a bench, back flat.', 'Pull the dumbbell toward the hip.', 'Full stretch at the bottom.'], { x: { swing: 10 } }],
    ['seated-cable-row', 'Seated cable row', 'pull', 'cable', { lats: 0.9, upperback: 1, biceps: 0.5 }, [3, 12], 'row', ['Sit tall, knees soft.', 'Pull the handle to the stomach, elbows close.', 'Reach forward slowly without rounding.'], { x: { swing: 15 } }],
    ['chest-supported-row', 'Chest-supported row', 'pull', 'dumbbell', { upperback: 1, lats: 0.8, biceps: 0.4 }, [3, 10], 'row', ['Chest on an incline bench.', 'Row the dumbbells up and back.', 'Squeeze the shoulder blades for a second.'], { x: { swing: 8 } }],
    ['inverted-row', 'Inverted row', 'pull', 'bodyweight', { upperback: 1, lats: 0.7, biceps: 0.5, core: 0.4 }, [3, 10], null, ['Hang under a bar or rings, body straight.', 'Pull the chest to the bar.', 'Lower to straight arms.']],
    // arms
    ['biceps-curl', 'Dumbbell biceps curl', 'arms', 'dumbbell', { biceps: 1, forearms: 0.5 }, [3, 12], 'curl', ['Elbows pinned to the sides.', 'Curl all the way up, palms up.', 'Lower slowly to straight arms.'], { alias: ['curl'] }],
    ['hammer-curl', 'Hammer curl', 'arms', 'dumbbell', { biceps: 0.8, forearms: 0.9 }, [3, 12], 'curl', ['Palms facing each other.', 'Elbows stay at the sides.', 'Full range, no swing.']],
    ['barbell-curl', 'Barbell curl', 'arms', 'barbell', { biceps: 1, forearms: 0.5 }, [3, 10], 'curl', ['Shoulder-width grip.', 'Stand still; only the forearms move.', 'Lower all the way.']],
    ['rope-triceps-extension', 'Rope Triceps Extension', 'arms', 'cable', { triceps: 1, forearms: 0.3 }, [3, 12], 'triceps', ['Elbows tucked at the sides.', 'Push the rope down and spread the ends at the bottom.', 'Let the forearms come up slowly.'], { alias: ['rope pushdown'] }],
    ['triceps-pushdown', 'Triceps pushdown', 'arms', 'cable', { triceps: 1 }, [3, 12], 'triceps', ['Upper arms still at the sides.', 'Straighten the arms fully.', 'Control the way up.']],
    ['overhead-triceps-extension', 'Overhead triceps extension', 'arms', 'dumbbell', { triceps: 1, core: 0.2 }, [3, 12], null, ['Hold one dumbbell overhead with both hands.', 'Lower it behind the head, elbows pointing up.', 'Straighten the arms fully.']],
    // glutes
    ['hip-thrust', 'Hip thrust', 'glutes', 'barbell', { glutes: 1, hamstrings: 0.5, quads: 0.3 }, [3, 10], 'bridge', ['Upper back on a bench, bar over the hips with a pad.', 'Drive the hips up until shoulders, hips and knees line up.', 'Shins vertical at the top; chin tucked.']],
    ['glute-bridge', 'Glute bridge', 'glutes', 'bodyweight', { glutes: 1, hamstrings: 0.5 }, [3, 15], 'bridge', ['Lie on your back, feet flat, knees bent.', 'Press through the heels to lift the hips.', 'Squeeze for a second at the top; ribs down.']],
    ['single-leg-glute-bridge', 'Single-leg glute bridge', 'glutes', 'bodyweight', { glutes: 1, hamstrings: 0.6, core: 0.3 }, [3, 10], 'bridge', ['One foot on the floor, the other knee pulled in.', 'Lift the hips level.', 'Both sides the same number of reps.']],
    // core
    ['plank', 'Plank', 'core', 'bodyweight', { core: 1, obliques: 0.5, delts: 0.3 }, [3, 30], 'plank', ['Elbows under the shoulders.', 'One straight line from head to heels.', 'Squeeze the glutes and breathe.'], { hold: true }],
    ['side-plank', 'Side plank', 'core', 'bodyweight', { obliques: 1, core: 0.6, glutes: 0.4 }, [3, 25], null, ['Elbow under the shoulder, feet stacked.', 'Lift the hips into a straight line.', 'Hold both sides.'], { hold: true }],
    ['dead-bug', 'Dead bug', 'core', 'bodyweight', { core: 1, obliques: 0.4 }, [3, 10], null, ['On your back, arms up, knees over hips.', 'Lower the opposite arm and leg slowly.', 'Low back stays pressed to the floor.']],
    ['pallof-press', 'Pallof press', 'core', 'cable', { obliques: 1, core: 0.8 }, [3, 10], null, ['Stand side-on to the cable, handle at the chest.', 'Press straight out and resist the twist.', 'Hold 2 seconds, then bring it back.']],
    ['iso-flow-hold', 'ISO Flow Hold', 'core', 'machine', { obliques: 1, core: 1 }, [3, 20], null, ['Stand tall with your hips square and both hands on the bar.', 'Push into the bar without letting it or your trunk turn.', 'Breathe the whole time. Do both directions.'], { machine: 'isoflow', hold: true, alias: ['isometric rotation hold'] }],
    ['iso-flow-rotation', 'ISO Flow Rotation', 'core', 'machine', { core: 1, obliques: 1 }, [3, 10], null, ['Set your feet and keep your hips still.', 'Turn through the upper back, not the arms.', 'Come back slowly and stop before the bar pulls you.'], { machine: 'isoflow', alias: ['ISO Flow Rotational Press'] }],
    ['hanging-knee-raise', 'Hanging knee raise', 'core', 'bar', { core: 1, forearms: 0.5 }, [3, 10], null, ['Hang still from the bar.', 'Curl the knees up toward the chest.', 'Lower without swinging.']],
    ['farmer-carry', 'Farmer carry', 'core', 'dumbbell', { forearms: 1, upperback: 0.6, core: 0.6 }, [3, 30], null, ['Heavy weight in each hand.', 'Walk tall with short, quick steps.', 'Shoulders down and back.'], { hold: true }],
    // jumps and power
    ['countermovement-jump', 'Countermovement jump', 'power', 'bodyweight', { quads: 0.8, glutes: 0.8, calves: 0.6 }, [3, 3], { motion: 'cmj' }, ['Dip quickly and jump straight up.', 'Swing the arms.', 'Land softly on the balls of the feet.'], { alias: ['vertical jump'] }],
    ['drop-jump', 'Drop jump', 'power', 'box', { calves: 0.9, quads: 0.7, glutes: 0.5 }, [3, 3], { motion: 'drop' }, ['Step off a low box, do not jump off it.', 'Touch down and rebound as fast as you can.', 'Land stiff and quiet.']],
    ['box-jump', 'Box jump', 'power', 'box', { quads: 0.8, glutes: 0.8, calves: 0.5 }, [3, 5], null, ['Jump up onto the box and land softly.', 'Stand up fully on top.', 'Step down; do not jump down.']],
    // mobility
    ['ankle-rock', 'Ankle rock', 'mobility', 'bodyweight', { calves: 0.6, tibialis: 0.5 }, [2, 10], null, ['Half-kneel, front foot flat.', 'Push the knee forward over the toes, heel down.', 'Hold a breath at the end, then back.']],
    ['hip-flexor-stretch', 'Hip flexor stretch', 'mobility', 'bodyweight', { core: 0.3, quads: 0.4 }, [2, 30], null, ['Half-kneel, squeeze the glute of the back leg.', 'Shift forward until the front of the hip stretches.', 'Keep the ribs down.'], { hold: true }],
    ['thoracic-rotation', 'Open book rotation', 'mobility', 'bodyweight', { upperback: 0.5, obliques: 0.4 }, [2, 8], null, ['Lie on your side, knees bent and stacked.', 'Open the top arm across to the other side.', 'Follow the hand with your eyes.']]
  ];
  // a fault on an exercise → the drill that fixes it, where it differs from the pattern's default
  const FIX = {
    'back-squat': { lean: 'goblet-squat', valgus: 'band-squat' }, 'front-squat': { lean: 'goblet-squat' }, 'goblet-squat': { depth: 'box-squat', lean: 'box-squat' }, 'rack-squat': { valgus: 'band-squat' },
    'deadlift': { lockout: 'hip-thrust', hipsfirst: 'trap-bar-deadlift' }, 'romanian-deadlift': { knees: 'hinge-drill' },
    'push-up': { depth: 'incline-push-up' }, 'incline-push-up': { depth: 'knee-push-up' },
    'pull-up': { top: 'assisted-pull-up' }, 'chin-up': { top: 'assisted-pull-up' }, 'lat-pulldown': { top: 'chest-supported-row' },
    'barbell-row': { swing: 'chest-supported-row' }, 'seated-cable-row': { swing: 'chest-supported-row' }
  };

  const LIB = RAW.map(([id, name, cat, eq, mus, def, pat, cues, ex = {}]) => ({ id, name, cat, eq, mus, def, pat: typeof pat === 'string' ? pat : null, motion: pat && pat.motion ? pat.motion : null, cues, hold: !!ex.hold, assist: !!ex.assist, x: ex.x || {}, machine: ex.machine || null, alias: ex.alias || [], fix: FIX[id] || {} }));
  const BY = Object.fromEntries(LIB.map((e) => [e.id, e]));
  // ids used before 2.24.1, when these were listed under the wrong machine
  Object.entries({ 'aps-shoulder-press': 'machine-shoulder-press', 'iso-flow-cable-fly': 'cable-fly', 'iso-flow-rotational-press': 'iso-flow-rotation' }).forEach(([o, n]) => { BY[o] = BY[n]; });
  const norm = (t) => String(t || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const BYNAME = {}; LIB.forEach((e) => { BYNAME[norm(e.name)] = e; e.alias.forEach((a) => { if (!BYNAME[norm(a)]) BYNAME[norm(a)] = e; }); });
  // an exercise from its id, its name or a common alias
  const find = (q) => (q ? BY[q] || BYNAME[norm(q)] || null : null);
  const checkable = (e) => !!(e && e.pat && OS.formRules && OS.formRules.PATTERNS[e.pat]);
  const patternOf = (e) => (checkable(e) ? OS.formRules.PATTERNS[e.pat] : null);
  // the drill for a fault: the exercise's own choice, else the pattern's
  function fixFor(e, fault) {
    if (!e) return null;
    const id = e.fix[fault] || (e.pat && OS.formRules ? (OS.formRules.describe(e.pat, fault) || {}).fix : null);
    return id && BY[id] && id !== e.id ? BY[id] : null;
  }
  const faultName = (e, id) => (e && e.pat && OS.formRules ? OS.formRules.describe(e.pat, id).name : id);
  const MUSC = (e) => Object.entries(e.mus).sort((a, b) => b[1] - a[1]).map(([k]) => (OS.anatomy && OS.anatomy.MUSCLE_NAMES[k]) || k);

  /* ── saved form checks: numbers only (reps, scores, tempo, faults), never images or keypoints ── */
  const formLog = (s) => (s.training && s.training.form && typeof s.training.form === 'object' ? s.training.form : {});
  const formOf = (s, name) => { const L = formLog(s)[name]; return L && L.length ? L[L.length - 1] : null; };
  const daysAgo = (d) => Math.round((new Date(dayKey() + 'T12:00:00') - new Date(d + 'T12:00:00')) / 864e5);

  /* ── recommendations from the member's record ── */
  function trainedRecently(s, days) {
    const T = s.training || {}, out = {};
    Object.entries(T.hist || {}).forEach(([n, H]) => { const e = find(n); if (!e || !H || !H.length) return; const last = H[H.length - 1].d; if (last && daysAgo(last) <= days) out[e.cat] = true; });
    (T.session && T.session.exercises || []).forEach((x) => { const e = find(x.name); if (e && x.sets.some((y) => y.done)) out[e.cat] = true; });
    return out;
  }
  function recommend(s) {
    const R = OS.procedure ? OS.procedure.recovery(s) : null;
    if (R && R.phase === 'recovering') return { paused: true, rec: R, list: [] };
    const cand = [], seen = new Set(), add = (e, kind, why) => { if (!e || seen.has(e.id)) return; seen.add(e.id); cand.push({ e, kind, why }); };
    // 1. form: the drill for the fault found most in the last 30 days
    const issues = [];
    Object.entries(formLog(s)).forEach(([n, L]) => {
      const e = find(n), recent = (L || []).filter((x) => x && x.d && daysAgo(x.d) <= 30); if (!e || !recent.length) return;
      const reps = recent.reduce((a, x) => a + (x.reps || 0), 0), cnt = {};
      recent.forEach((x) => Object.entries(x.faults || {}).forEach(([k, v]) => { if (k !== 'tempo') cnt[k] = (cnt[k] || 0) + v; }));
      Object.entries(cnt).forEach(([k, v]) => issues.push({ e, k, v, share: reps ? v / reps : 1, reps }));
    });
    issues.sort((a, b) => b.share - a.share || b.v - a.v).forEach((i) => { const d = fixFor(i.e, i.k); if (d && i.share >= 0.25) add(d, 'fix', `${faultName(i.e, i.k)} showed on ${i.reps ? `${i.v} of ${i.reps} reps` : `${i.v} s`} of your ${i.e.name.toLowerCase()} form checks this month.`); });
    // 2. balance: main movement patterns with nothing logged in 14 days
    const done = trainedRecently(s, 14), STAPLE = { squat: 'goblet-squat', hinge: 'romanian-deadlift', single: 'split-squat', push: 'push-up', pull: 'dumbbell-row', core: 'plank' };
    const any = Object.keys(done).length;
    if (any) Object.entries(STAPLE).forEach(([c, id]) => { if (!done[c]) add(BY[id], 'balance', `No ${CATS.find((x) => x[0] === c)[1].toLowerCase()} work logged in the last 14 days.`); });
    // 3. goals from Optimize
    const goals = (s.optimize && s.optimize.goals) || [];
    const G = { strength: ['back-squat', 'deadlift', 'bench-press', 'overhead-press', 'pull-up'], muscle: ['bulgarian-split-squat', 'incline-dumbbell-press', 'dumbbell-row', 'romanian-deadlift', 'lateral-raise'], fatloss: ['goblet-squat', 'kettlebell-swing', 'push-up', 'reverse-lunge'], longevity: ['trap-bar-deadlift', 'farmer-carry', 'split-squat', 'push-up'], endurance: ['walking-lunge', 'step-up', 'plank'], brain: ['split-squat', 'farmer-carry'], cardio: ['kettlebell-swing', 'walking-lunge'] };
    const GN = { strength: 'Get stronger', muscle: 'Build muscle', fatloss: 'Lose body fat', longevity: 'Healthspan and longevity', endurance: 'Build endurance', brain: 'Brain health', cardio: 'Heart and metabolic health' };
    goals.forEach((g) => (G[g] || []).slice(0, 3).forEach((id) => add(BY[id], 'goal', `For your goal: ${GN[g]}.`)));
    if (!cand.length && !any) ['goblet-squat', 'push-up', 'dumbbell-row', 'romanian-deadlift'].forEach((id) => add(BY[id], 'start', 'A good first set of movements, each with a camera form check.'));
    // up to two of each kind first, so one kind never crowds out the others, then fill to six
    const list = [], per = {};
    cand.forEach((c) => { if (list.length < 6 && (per[c.kind] = (per[c.kind] || 0) + 1) <= 2) list.push(c); });
    cand.forEach((c) => { if (list.length < 6 && !list.includes(c)) list.push(c); });
    return { paused: false, rec: R, list };
  }

  /* ── the page ── */
  const F = { cat: '', q: '', eq: '', check: false };
  const matches = (e) => (!F.cat || e.cat === F.cat) && (!F.eq || e.eq === F.eq) && (!F.check || checkable(e) || e.motion);
  const textOf = (e) => norm([e.name, ...e.alias, ...MUSC(e), EQ[e.eq], (CATS.find((c) => c[0] === e.cat) || [])[1]].join(' '));
  function badge(e) {
    const p = patternOf(e);
    if (p) return `<span class="xd-badge" title="${esc(p.tip)}">${icon('ar', 12)} Form check · ${esc(p.view.split(',')[0].toLowerCase())}</span>`;
    if (e.motion) return `<span class="xd-badge ml">${icon('motion', 12)} Motion Lab test</span>`;
    return '';
  }
  function card(s, e) {
    const f = formOf(s, e.name), u = e.hold ? 's' : 'reps';
    const fl = f ? `<p class="xd-form small">${icon('history', 12)} Last form check ${f.d === dayKey() ? 'today' : fmtDate(f.d)}: <b class="num">${f.score}/100</b> · ${f.hold ? `${f.good} of ${f.sec} s in good form` : `${f.clean} of ${f.reps} reps clean`}${f.top ? ` · most often: ${esc(faultName(e, f.top).toLowerCase())}` : ''}</p>` : '';
    const acts = [`<button class="btn sm" data-act="xd-add" data-id="${e.id}">${icon('plus', 13)} Add to today</button>`,
      checkable(e) ? `<button class="btn ghost sm" data-act="fc-open" data-ex="${e.id}">${icon('ar', 13)} Form check</button>` : '',
      e.motion ? `<button class="btn ghost sm" data-act="xd-motion" data-t="${e.motion}">${icon('motion', 13)} Motion Lab</button>` : '',
      OS.Videos && OS.Videos.connected() ? OS.Videos.videoBtn(e.name) : ''].join('');
    return `<article class="xd-card" data-k="${esc(textOf(e))}">
      <div class="xd-h"><b>${esc(e.name)}</b><span class="chip">${esc(EQ[e.eq] || e.eq)}</span></div>
      <p class="muted small">${esc(MUSC(e).slice(0, 4).join(' · '))} · ${e.def[0]} × ${e.def[1]} ${u}</p>
      ${badge(e)}
      <ol class="xd-cues small">${e.cues.map((c) => `<li>${esc(c)}</li>`).join('')}</ol>
      ${fl}
      <div class="xd-acts">${acts}</div>
    </article>`;
  }
  function recCard(s) {
    const r = recommend(s);
    if (r.paused) return `<section class="card xd-rec"><div class="card-h"><h2>${icon('alert', 16)} Recommendations paused</h2></div><p class="small">You are recovering from ${esc(r.rec.name || "your procedure")}${r.rec.daysSince != null ? ` (day ${r.rec.daysSince})` : ''}. Myo won't suggest exercises until you record that your surgical team has cleared you to train, ${esc(OS.procedure.where ? OS.procedure.where() : "in Procedure care")}. Follow the rehab plan your team gave you.</p></section>`;
    if (!r.list.length) return '';
    const K = { fix: ['warn', 'Form fix'], balance: ['muted', 'Balance'], goal: ['good', 'Goal'], start: ['muted', 'Start here'] };
    return `<section class="card xd-rec"><div class="card-h"><h2>${icon('target', 16)} Recommended for you</h2><span class="muted small">From your form checks, training log and goals</span></div>
      <ul class="xd-recs">${r.list.map(({ e, kind, why }) => `<li><div><span class="xd-rk">${pill(K[kind][0], K[kind][1])}</span> <b>${esc(e.name)}</b><span class="muted small block">${esc(why)}</span></div><span class="xd-acts"><button class="btn sm" data-act="xd-add" data-id="${e.id}">${icon('plus', 13)} Add</button>${checkable(e) ? `<button class="btn ghost sm" data-act="fc-open" data-ex="${e.id}">${icon('ar', 13)} Check</button>` : ''}</span></li>`).join('')}</ul>
      <p class="fine">Suggestions, not a prescription. Stop any exercise that causes pain and talk to a clinician.</p></section>`;
  }

  OS.register('exercises', {
    title: 'Exercise directory', icon: 'athlete',
    render(s) {
      const shown = LIB.filter(matches), nCheck = LIB.filter(checkable).length;
      const chips = [['', 'All'], ...CATS].map(([k, n]) => `<button class="chip-btn ${F.cat === k ? 'on' : ''}" data-act="xd-cat" data-v="${k}" aria-pressed="${F.cat === k}">${esc(n)}</button>`).join('');
      const groups = CATS.filter(([k]) => shown.some((e) => e.cat === k)).map(([k, n]) => `<section class="xd-group" data-cat="${k}"><h2 class="xd-gh">${esc(n)}</h2><div class="xd-grid">${shown.filter((e) => e.cat === k).map((e) => card(s, e)).join('')}</div></section>`).join('');
      return `${OS.ui.head('Training', 'Exercise directory', `${LIB.length} exercises · ${nCheck} with a camera form check · ${LIB.filter((e) => e.motion).length} measured in Motion Lab`, `<button class="btn ghost" data-act="go" data-to="training">${icon('training', 16)} Today's session</button><button class="btn" data-act="fc-open" data-ex="">${icon('ar', 16)} Form check</button>`)}
      ${recCard(s)}
      <div class="xd-bar">
        <label class="xd-search"><span class="sr">Search exercises</span>${icon('search', 14)}<input id="xd-q" type="search" placeholder="Search by name or muscle" value="${esc(F.q)}" autocomplete="off"></label>
        <label class="field-inline">Equipment <select data-change="xd-eq"><option value="">Any</option>${Object.entries(EQ).map(([k, n]) => `<option value="${k}" ${F.eq === k ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></label>
        <label class="field-inline"><input type="checkbox" data-change="xd-check" ${F.check ? 'checked' : ''}> Camera or Motion Lab check</label>
      </div>
      <div class="faults xd-cats" role="group" aria-label="Category">${chips}</div>
      <p class="muted small" id="xd-none" hidden>No exercise matches. Try another word, or add your own on Training.</p>
      ${groups}
      <p class="fine">The camera form check runs on your device: video frames are never recorded or uploaded. When you save a set, Myo keeps only its numbers (reps, scores, tempo, faults) with your training log. Form checks are 2D coaching estimates, not a clinical assessment.</p>`;
    },
    mount(root) {
      const q = root.querySelector('#xd-q'); if (!q) return;
      const apply = () => {
        const t = norm(q.value); F.q = q.value; let any = false;
        root.querySelectorAll('.xd-group').forEach((g) => { let n = 0; g.querySelectorAll('.xd-card').forEach((c) => { const on = !t || t.split(' ').every((w) => c.dataset.k.includes(w)); c.hidden = !on; if (on) n++; }); g.hidden = !n; if (n) any = true; });
        const none = root.querySelector('#xd-none'); if (none) none.hidden = any;
      };
      q.addEventListener('input', apply); if (F.q) apply();
    }
  });
  OS.act('xd-cat', (el) => { F.cat = el.dataset.v || ''; OS.render(); });
  OS.change('xd-eq', (el) => { F.eq = el.value; OS.render(); });
  OS.change('xd-check', (el) => { F.check = el.checked; OS.render(); });
  OS.act('xd-motion', (el) => { if (OS.motion && OS.motion.setTest) OS.motion.setTest(el.dataset.t); OS.go('motion'); });
  // add an exercise from the directory to today's session, at last time's weight if there is one
  function addToSession(e) {
    const T = OS.training.ensure(OS.state), S = T.session;
    if (S.exercises.some((x) => find(x.name) === e)) { OS.toast(`${e.name} is already in today's session.`); return false; }
    const last = OS.training.histOf(T, e.name).slice(-1)[0], unit = e.hold ? 's' : last && last.unit && last.unit !== 's' ? last.unit : 'lb';
    const load = last ? (e.assist ? Math.min : Math.max)(...last.sets.map((x) => +x[0] || 0)) : e.hold ? e.def[1] : 0;
    const machine = e.machine && OS.state.machines.some((m) => m.id === e.machine) ? e.machine : 'free';
    OS.update((s) => { const S2 = OS.training.ensure(s).session; if (!S2.exercises.length && /no session/i.test(S2.name)) S2.name = 'My session'; S2.exercises.push({ id: OS.uid(), name: e.name, xd: e.id, machine, target: { sets: e.def[0], reps: e.hold ? 1 : e.def[1], load, unit }, sets: Array.from({ length: e.def[0] }, () => ({ w: e.assist && !last ? '' : load, r: '', rpe: '', done: false })) }); }, { render: OS.current !== 'exercises' });
    OS.toast(`${e.name} added to today's session${load ? '' : e.assist ? '. Set your help on Training' : '. Set the weight on Training'}.`);
    return true;
  }
  OS.act('xd-add', (el) => { const e = BY[el.dataset.id]; if (e) addToSession(e); });

  OS.exlib = { LIB, CATS, EQ, find, byId: (id) => BY[id] || null, checkable, patternOf, fixFor, faultName, formOf, recommend, addToSession, muscles: MUSC };
})();
