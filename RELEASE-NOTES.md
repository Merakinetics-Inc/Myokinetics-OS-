# Myo 1.31.0 (build 65) — release notes · life manager

Released 7 December 2026 · live at https://merakinetics-inc.github.io/Myokinetics-OS-/

Myo, built on Myokinetics OS, is a physician-optional wellness and performance system. It measures, scores and
optimises physiology toward peak ranges and runs the member's protocol. It does not diagnose or treat disease, and it
does not start, stop or dose prescription medicines or hormones. Dangerous values pause optimisation and send the
member to care.

## What is in this release

84 pages on the public site plus the public start page (start.html), installable as an app (PWA) and working offline. (X-ray Mirror, the 85th, stays out of the public site until its author grants permission.)

| Area | Pages |
|---|---|
| Today and Myo | Today command center, Whole you (every body system and part of life), Myo hub, Optimize (goal processes), Goals and decisions (goals in every part of life, a planned week, a decision guide), Life manager (your personal secretary: tasks, bills, renewals, money and habits), Learning model, Myo Score, Myo Mode, digital twin, Insights and experiments, Health graph, Coach (Myo AI) |
| Body | lungs and breathing, immunity and illness, gut and digestion, kidneys and hydration, eyes, ears and senses, sexual and reproductive health, Health record (all panels and inputs), biomarker scorecard, 3D body and life dashboard, body atlas (embryo to end of life), Human body explorer, Learn biology, AI in biology, heart, blood flow and Doppler monitor, body composition, biology (labs), biochemistry, sleep, looks, recovery, wave therapy, rehab, surgery companion and OR board, imaging, live ultrasound, function, longevity, wearables |
| Training | workout logger, Motion Lab, athlete builder, AR-Vision, machines, gym designer |
| Life | connection and meaning, alcohol, nicotine and other substances, work and money, family and caregiving, Fuel, Kitchen, food system, life and habits, mind, brain chemistry (urge forecasts and habit change), cycle health, pregnancy, environment, journal, log book, stack |
| Marketplace | tests, supplements, devices and people, matched to your data and graded by evidence |
| Sensors and devices | live sensors, face and voice, BCI lab, Myo chip (concept), biocomputing (simulated organoid and Biocompute API), brain-inspired AI (live spiking brain and Brain API), integrations |
| Care and safety | emergency (SOS, first aid, CPR coach, seizure timer, medical ID), medicines, care and calendar, cancer screening, report |
| Providers (staff only) | case assessment (with Myo AI drafting inside fixed limits, PubMed and openFDA evidence), Myo Academy (training and certificate) |
| Account | intro and setup, profile and access, data rights, evidence review, system |

## New in 1.31 (build 65): life manager

- **Life manager** (in the Myo menu, after Goals and decisions). A personal secretary for the running of a life: tasks, bills, renewals, money and habits in one place, with a daily briefing that pulls in what Myo already knows (Care and calendar, medicines, habits, goals, sleep and stress). Six tabs: Today, Tasks, Life admin, Money, Weekly review and How it works.
- **Add anything in plain words.** "Pay rent on the 1st of every month $1,200", "call the dentist tomorrow at 10am", "renew passport by March 1 !". Myo reads the date, time, repeat (every day, weekday, week, month, quarter or year, a set weekday or a day of the month), amount, how long it takes, a fixed deadline, importance, who you're waiting on, where it gets done (calls, errands, computer, home) and the part of life it belongs to, and shows what it understood before you add it. The reading is simple rules on the device, not AI. A card or account number typed by mistake is masked to its last four digits.
- **Today.** A briefing (tasks due, overdue, bills and renewals this week, appointments and routines, a medicines warning, habits ticked, goals), a life-load score from 0 to 100 built from open loops (overdue, due soon, the inbox, things you're waiting on, and today's tasks against the room you have), today's top three and what would lighten the load. Room for tasks shrinks after short sleep, a low HRV or a high-stress day, and estimates get a 25% buffer because people underestimate how long tasks take. **Lighten today** moves flexible tasks (not fixed-date, important or starred ones) to the quietest days this week. Habits from the Life page can be ticked here and tied to an if-then cue, and in the evening a "Tomorrow, out of your head" box turns tomorrow's to-dos into tasks before bed.
- **Tasks.** Filter by where things get done, switch between a list and an urgent/important view, star what matters today, move, edit or delete. A repeating task rolls to its next date when ticked; a task moved three times is flagged; a task of two minutes or less says "do it now".
- **Life admin.** One register for the things that come round again: bills, subscriptions, renewals, upkeep, health admin, people and pets, each with a repeat, an amount, who looks after it and how early to be reminded. A starter set of 34 common items (renting, owning a home, utilities and phone, a car, health admin, money and documents, family and pets) adds the ones you tick. Ticking one off rolls it on to its next date. **Add to my calendar** downloads them as an .ics file with reminders, and dated tasks and admin appear on Care and calendar.
- **Money.** Your own numbers, organised: fixed costs a month (from bills, subscriptions and repeating tasks with amounts, without counting the same thing twice), their share of take-home pay if you enter it, subscriptions a year and your buffer in months. Each subscription asks how much you use it; "rarely" or "not at all" offers **Plan to cancel**, which adds a task the day before it renews. **Import a bank or card statement** as a CSV: it is read in the browser and never uploaded; long numbers are masked and only the date, a short description and the amount are kept. Myo shows spending by category for the last 30 days of the file against the 30 before (bars, or a table), and spots charges that repeat (same merchant, similar amount, regular gap), leaving out everyday spending like groceries. Myo gives no financial, legal or tax advice and never asks for bank logins, account numbers or passwords.
- **Weekly review.** Ten steps, about twenty minutes: empty your head, sort the inbox, wins, overdue, the next two weeks, waiting on others, bills and admin, habits, goals and the week's focus. Ticks are kept for the week.
- **Honest about the evidence.** How it works explains what the research supports (a written plan stops unfinished tasks from nagging, offloading reminders frees the mind, a to-do list before bed helped people fall asleep faster, people underestimate how long tasks take, if-then cues help habits) and says plainly that the urgent/important matrix and the two-minute rule are planning tools, not study findings. 14 sources, linked to PubMed or Google Scholar.
- **Private by design.** Everything stays on the device (myo-secretary): never synced, never sent to Myo AI. It is in Download my data and restore, and removed by Delete my data. Habits stay on the Life page; only their cues are kept here.
- **On the website and in the phone-app builds.** The hub ("6 due today · load manageable"), Find (Ctrl K: "bills", "to do", "subscriptions", "life admin"), the System page and Care and calendar know the page.

## New in 1.30 (build 64): goals and decisions

- **Goals and decisions** (in the Myo menu, after Optimize). One page that sets goals in any of the 16 parts of life, fits them into your week and helps you think big choices through. It reads what Myo already tracks across its pages, so the goals sit on top of real data rather than a blank form.
- **Goals, set the way the research says works.** Each goal follows WOOP (wish, best outcome, the obstacle inside you, an if-then plan), asks why it matters (goals you choose for enjoyment or your values last longer than ones driven by guilt or other people) and up to three values it serves. A goal worded as something to stop gets a tip to say what you'll do instead. Each goal is measured one of three ways: a number Myo already reads (weight, sleep, training sessions, resting heart rate, ApoB and more, with today's value shown), your own number (savings, pages, kilometres) or weekly actions. Progress shows what's done early on and what's left past halfway (the goal-gradient effect), toasts mark 25, 50, 75 and 100%, and a goal already on target when you set it says "keep it there" instead of a false 0%. A habit clock counts days with a tick (66 days on average to feel automatic) and a note from future you sits on the front tab.
- **Compass tab.** A "Big decisions today?" check from your sleep, HRV, stress, mood, alcohol, brain-chemistry strain and the time of day; the parts of life where a goal would help most, from Whole you; your goals at a glance; today's planned actions; and "Myo across your life", a row for each of the 16 parts of life showing what Myo knows and where.
- **Plan my week.** You set free minutes per part of the day for weekdays and weekends; Myo adds your body clock (lark, in between or owl, from the Health record or sleep times), today's readiness and, on the website, the urge-risk hours from Brain chemistry. It then places every weekly action into the next seven days: hard actions when your energy is high, easy wins in risky hours, no day overloaded, nothing repeated in one day. What didn't fit is listed with how to make room. **Add to my calendar** downloads the week as an .ics file, and goal dates and decision look-backs appear on Care and calendar.
- **The quantum part, honestly.** Fitting a week together is a search over an enormous number of arrangements (about 10<sup>34</sup> for a week of 23 actions). Myo runs simulated quantum annealing, a classical algorithm from physics (path-integral Monte Carlo: eight linked copies of the week search together, which helps escape plans that look good but aren't the best). It also runs ordinary simulated annealing with the same number of tries and a simple greedy pass, shows all three scores and a chart of the search, and keeps the best plan. There is no quantum computer involved and nothing about the brain or your goals is quantum; How it works says so, and says neither annealing method always wins.
- **Decide.** Name the choice, two to four options and what matters to you, weighted 0 to 5 (prefilled from your Brain chemistry values). Score each option, and Myo shows which comes out on top and how often across 5,000 plausible re-weightings, plus the closest call ("if family mattered three times as much, Stay would win"). Then check your thinking: six common biases, 10/10/10, a pre-mortem and a regret test, which flags when your scores and your regret point different ways. Before saving, Myo shows the same body-and-mind check and suggests sleeping on choices that are hard to undo.
- **Decision journal.** Save the choice with how sure you are and a date to look back (30 days, or 90 if it's hard to undo). After three decisions have played out Myo shows your calibration: how sure you were against how often things worked out, with a Brier score.
- **Limits.** Decide lays out your own reasoning; it isn't a prediction, and Myo gives no financial, legal or medical advice. Optimize stays Myo's 12-week body process, with its safety pause; the Compass tab links to it.
- **Private by design.** Goals, plans and decisions stay on the device (myo-compass): never synced, never sent to Myo AI. They are in Download my data and restore, and removed by Delete my data.
- **On the website and in the phone-app builds.** The hub, Find (Ctrl K: "goals", "decision", "quantum"), the System page and Care and calendar know the page. How it works lists 22 sources (PubMed or Google Scholar).

## New in 1.29 (build 63): brain chemistry and marketplace

- **Brain chemistry** (in the Life menu, after Mind). A model of eight brain systems: dopamine (drive and reward), serotonin (mood and patience), noradrenaline (alertness), acetylcholine (focus and learning), endorphins (comfort and pain relief), oxytocin (closeness and trust), cortisol (the stress hormone) and sleep pressure with the body clock. It reads everything Myo already has (sleep, HRV, resting heart rate, the face-scan pulse, training, steps, stress, mood and energy check-ins, alcohol, nicotine, cannabis and caffeine, time with people, meals) plus a 30-second Log today for light, screens, cold, nature, calm practice, focused learning, music, touch, loneliness, pain and betting. 28 rules, each cited, say which way each input pushes each system and why; every card lists its reasons, and "What would help most today" picks the cheapest lifts.
- **A model, not a measurement.** The page says so at the top, with how many of the 28 inputs it had today. No phone, wearable or camera can measure brain chemicals, and Myo never claims to.
- **Predict.** Pick what you're working on (alcohol, nicotine, cannabis, gambling, scrolling, gaming, food, shopping or your own). Myo forecasts urge risk across the day in three-hour blocks: a general pattern at first, then your own once you have logged 7 urges, adjusted for today's state (hungry, stressed, lonely, tired, low mood, a drink, an under-strain reward system) and for what protects you (training, time with people, a calm practice). "Is it right?" checks the forecast against your last urges. Early warnings flag low mood on many days, rising stress, urges going up, acting on most urges, drinking over the weekly guideline and daily nicotine, each with what to do. Help lines are always on the tab (SAMHSA, 1-800-GAMBLER, the quitline, 988 and 911, findtreatment.gov).
- **Guide.** Intrinsic: pick up to three values, write your reason, and rate importance and confidence, with motivational-interviewing follow-ups. Extrinsic: seven changes to your surroundings (put it out of reach, move or delete apps, turn off notifications, change the route that leads to it, tell someone, plan rewards, watch the money you save), if-then plans, a 10-minute urge timer with paced breathing, and an 8-week rewire plan.
- **What it never does.** Brain chemistry never suggests, changes or checks medicines, never stimulates the body, and is not a treatment. It warns that stopping alcohol, benzodiazepines or opioids suddenly after daily use can be dangerous and points to a doctor and to treatment services.
- **Marketplace** (in the More menu). Tests (blood panel, ApoB and Lp(a), glucose sensor, DEXA, VO2 max, coronary calcium score, sleep test, DNA, gut and multi-cancer tests), evidence-graded supplements from the Stack, devices (ring, strap, chest strap, a validated blood-pressure cuff, scale, light box, oximeter and Merakinetics equipment) and people (Myo-certified coaches, dietitians, therapists, treatment services, physical therapists, sleep doctors, a doctor). Every listing has an evidence grade from A to D, a price band, how to get it today, cautions and a link to the Myo page that uses it. **For you** picks from your data: labs that are due, missing ApoB, supplements whose lab marker is low, creatine if you train, a device if Myo has none, age-based heart tests, a therapist when Mind is struggling and treatment when urges are high and acted on. Save keeps a shortlist on the device.
- **Honest about selling.** Myo doesn't sell anything yet and nothing is paid placement; a banner says so. Supplement tabs remind members to ask a pharmacist, because Myo doesn't check interactions or suggest medicines. **Sell on Myo** lists the standards a partner must meet and what Myo will never sell (prescription medicines, peptides, hormones including testosterone and growth hormone, and SARMs), with an email to apply.
- **Private by design.** Brain chemistry logs, urges, plans and the marketplace shortlist stay on the device (myo-neuro, myo-market): never synced, never sent to Myo AI. Both are in Download my data and restore, and removed by Delete my data.
- **Web only.** Both pages are on the website and left out of the phone-app builds. The hub, Find (Ctrl K) and the System page know them.
- Inspired by Superpower's marketplace and by Q.ai's research areas; Myo is not affiliated with either. The app never names Superpower and uses neither company's branding; Q.ai is named once, on How it works, as the research field behind the face-scan pulse, with a note that Myo isn't affiliated.

## New in 1.28.2 (build 62): demo video on the start page

- **Watch the demo.** The start page now has the 12-minute Myo product demo under "How it works", and a "Watch the 12-minute demo" link in the hero jumps to it. It walks through Myo with a sample member: Today, labs, the 3D body, training, food, sleep, the Myo coach and how Myo keeps you safe. Captions are built into the picture, and a text transcript is linked beside it. The note under the video says it was recorded in November 2026, so a few screens have changed since.
- **Light on data.** The video is a 720p web copy (media/myo-demo.mp4) with a poster image. Nothing downloads until someone presses play.
- **Web only.** The video, poster and transcript ship with the website (media/), not the phone apps, like the start page itself. The service worker never caches media/: the video streams in pieces straight from the network, so it doesn't fill the offline cache.
- The start page's content policy allows video from Myo's own site only (media-src 'self').

## Fixed in 1.28.1 (build 61)

- **3D body when a browser can't draw 3D.** If WebGL is off (hardware acceleration turned off, or the graphics driver crashed), the 3D body used to show the raw error ("Error creating WebGL context"). Myo now checks for WebGL before downloading the 3D engine and says what to do: reload, turn on hardware acceleration in the browser's settings, or use another browser, and that everything else in Myo works without 3D. **Try again** restarts the 3D view in place. Smaller 3D views (Intro, Today, Training and others) show a short version; the Life dashboard and Digital twin show the same help.
- **Graphics resets mid-session.** If the graphics driver resets while the 3D body is open, Myo shows "Graphics reset, restoring the 3D body…" and the body comes back by itself when the browser returns the context.
- **Digital twin** now releases its 3D context when you leave the page, so moving between 3D pages doesn't pile up graphics contexts.
- While 3D is unavailable, the system buttons are hidden and tapping an organ in the side list does nothing instead of raising errors.

## New in 1.28 (build 60): start page and your first week

- **Start page** (start.html, on the website only, not in the phone apps). A public page for new members and partners: a hero with the whole-you orbit and a sample day, a first-week planner, how Myo works, doing your first week with someone, every part of Myo, a section for coaches, gyms, clinics and ambassadors with pilot and ambassador emails, questions and a closing call to action. Light and dark follow the system or the member's Myo look.
- **First-week planner.** Pick up to three of twelve goals, the time you have most days (5, 15 or 30+ minutes) and what you already own (a wearable, lab results, weights, Merakinetics equipment). Myo builds seven days of small steps, each linked to the page that runs it, with what it will watch, a coverage ring over the 12 body systems and 16 parts of life, and safety notes where a goal needs one (alcohol withdrawal, heart symptoms, injuries, crisis lines). Plans are links: ?g=&t=&k= reopen a pick, and Share sends ?g=&t=&src=friend.
- **Hand-off into the app.** "Start Myo with this plan" saves the pick in this browser (myo-start) and opens Myo. Welcome shows your personal first week in place of the generic one, with today marked, Change goals, Share and Remove; the setup form's goal follows the plan (Lose fat → fat loss, Get stronger → muscle gain); Today shows the day's steps while the first week runs. The plan is in Download my data and restores with it; Delete removes it.
- **Channel measurement, opt-in only.** Start-page links can name a channel (?src= or ?utm_source=, from a fixed list such as instagram, flyer, qr, friend or ambassador; anything else is "other") and an ambassador code (?ref=, kept on the device). If the member has allowed usage analytics, Myo sends one event, onboard_from_start, with only that channel word. Goals are never sent. The privacy policy says so.
- **Shared engine.** js/onboard.js (no app dependency) builds plans for both the start page and the app, so the page and Myo always agree.

## New in 1.27 (build 59): whole body, whole life

- **Whole you.** A new page (first in the Body menu) maps all 12 body systems, the same twelve as the Atlas, and 16 parts of life. For each it shows what Myo measures, the pages that cover it, and whether you have data there yet (tracked, partly tracked or not started). A coverage ring draws both at a glance and every segment is a link. Rate each part of life from 0 to 10; **Start here** lists your lowest-rated parts of life and any body system with no data, each with one next step.
- **Six body-system pages** for systems that only had a general page before: Lungs and breathing (oxygen, breathing rate, the mMRC breathlessness scale, cough and peak-flow log), Immunity and illness (illness and fever log, inflammation markers, vaccines and allergies), Gut and digestion (Bristol stool chart, symptoms, liver marker, teeth and gums), Kidneys and hydration (eGFR, creatinine, urine albumin, water, urine-colour chart, urinary symptoms), Eyes, ears and senses (an Amsler grid for central vision and a two-ear tone hearing check that tracks change on the same headphones), and Sexual and reproductive health (tests, HPV vaccine doses, cervical screening, contraception and PrEP reviews, and when the next test is due).
- **Four life pages** for parts of life Myo did not cover: Connection and meaning (the ONS loneliness question and ONS4 well-being questions, time with people and in nature, play, volunteering, faith and purpose), Alcohol, nicotine and other substances (AUDIT-C, the Heaviness of Smoking Index, a daily log of drinks, nicotine, cannabis and caffeine), Work and money (an adapted one-question burnout measure, a money-stress reflection, hours and stress log, paying for care) and Family and caregiving (a caregiving-strain reflection, care hours and time for yourself, family health history, planning ahead).
- **Every area page** has an overview of what Myo tracks with your own values, check-ins, a log, plain-language guides with sources, and Get help: the signs that need an emergency number now, the ones that need a doctor soon, and helplines. Saving a log entry with a warning sign (coughing up blood, oxygen of 92% or lower, blood in stool or urine, a sudden change in vision or hearing, pain on peeing with fever) shows what to do at once. The money and caregiving checks are Myo's own reflections and say so; the rest are free published instruments, cited on the page. A check-in screens; it never diagnoses.
- **Private by design.** Everything entered on these pages, and your life ratings, stays on the device (like Mind): never synced, never sent to Myo AI and never written to the Log book. It is included in Download my data and restore, and removed by Delete my data. The privacy policy lists it.
- **Connected.** The Atlas now sends Respiratory, Immune, Digestive, Kidneys, Reproductive and Senses to their new pages; the hub shows a live status line for each new page; Find (Ctrl K) knows them; the System page lists Whole you.

## Fixed in 1.27 (build 59)

- **System page:** Accounts and sync is shown as live (Supabase sign-in and cloud sync are configured), and says that device-only data never leaves the device.

## Fixed in 1.26.1 (build 58)

- **System page shows only what is in this build.** The readiness list now links Brain-inspired AI and Biocomputing to their pages, and hides them where they are left out (the phone app). In the architecture map, a module whose page is not in this build (X-ray Mirror on the public site; pages kept out of the phone app) now says "Not in this build" instead of linking to a page that is not there.

## New in 1.26 (build 57): brain-inspired AI

- **Brain-inspired AI.** A new page in the Myo menu explains AI built from spiking neurons that learns the way synapses do, with no backpropagation: the sense, encode, think, act, learn loop; six learning rules and the neuroscience behind each (cited); how it compares with deep learning; one company building spiking brains for robots, by its own figures (no affiliation); and what it means for your own brain, from synapse pruning to sleep.
- **Learning lab.** A live brain of about 200 neurons in six regions (sensory, command, association, motor, a hard-wired reflex, and dopamine) steers a body. Forager turns toward or away from a light in an arena; Tracker slides to follow or evade a moving target. Same brain code, different manifest. Switch the command, switch any of the six rules off, turn command gating on or off, and run up to 16× speed. Watch spikes by region, the learning curve, what each command has learned per direction, and the learning signals, with synaptic events counted against what a clocked network would need.
- **Experiments.** Three tests that run in seconds on fresh brains, with results that add up across runs. Which rules matter: in testing, all six rules turned the right way about 90% of the time after 40 s; without spike timing, the trace or the reward it stayed near chance. Does it forget: with shared synapses, learning to flee cut seeking from about 84% to 35% over 8 seeds, and fleeing itself only reached about 43%; with command gating seeking held at about 83% and fleeing reached about 85%. Growing up: overproduce, critical period, prune, myelinate, consolidate, next to the human timeline. Pruning halved the synapses and cut synaptic events by about 65% at similar skill (92% right against 93% for a twin trained only as an adult, over 8 seeds), so the page presents growing up as an efficiency gain, not a skill gain.
- **Brain API.** OS.brain opens a brain for any body that ships a manifest (sensors, motors, commands) and a plugin (sense, act, reward). Sessions switch commands, change rules, gating, speed and growing-up phase, report stats and the learned policy, stream events, and run the three experiments. Bodies must be simulated or robots: anything worn by, attached to or implanted in a person is refused.
- **App-store builds** leave the Brain-inspired AI page out, like Biocomputing.

## New in 1.25 (build 56): biocomputing

- **Biocomputing.** A new page in the Myo menu explains how labs compute with lab-grown human neurons (brain organoids on electrode arrays), with one remote research platform by the numbers, how it differs from the Myo chip and the BCI lab, and sources. Myo is not affiliated with any biocomputing company.
- **Organoid lab.** A simulated organoid on 8 electrodes, live: spikes on every electrode, the raw signal at 30 kHz, network bursts. Choose an electrode, set a pulse and stimulate; release simulated dopamine; switch learning on or off. Four organoids of different culture ages; older ones need more current. No living cells are involved, and nothing here stimulates a person.
- **Experiments.** Three tests that run in seconds: how much current makes the network answer; whether a reward teaches it, against an identical twin with no reward (runs add up, because one run proves little); and whether an input can be read back out (it can, for about 25 ms). Charts with hover details and table views; results stay in your browser.
- **Biocompute API.** OS.biocompute lets any part of Myo open a session, stimulate, reward, record, read raw traces and run the three experiments, with events, limits checked before any device sees a call (charge-balanced pulses, up to 4 nC per phase) and clear error codes. Lab platforms for cells in a dish can plug in later through adapters; anything attached to a person is refused. Reference, live try-it calls and an event console are on the page.
- **App-store builds** leave the Biocomputing page out, like the Myo chip and BCI lab.

## New in 1.24 (build 55): workout logger, journal, health graph

- **Workout logger.** Training now keeps a session clock and a rest timer pinned at the top while you scroll. Rest starts after each set (60 s to 3 min, with −15 s, +15 s and Skip) and chimes and vibrates when it's up, even on another page. Holds such as planks are timed in seconds. Every exercise shows what you did last time, today's weight with the reason for it (up a step when every set hit its reps at RPE 8 or less, down 5% when half the sets fell short, otherwise the same), its history and your personal records. You can add your own exercises.
- **Journal.** Notes in your own words. The first line is the title; #tags group entries; [[links]] open another entry, a Myo page, a medicine, an exercise or a lab test. Each entry shows what else Myo recorded that day and which entries link to it. Search, tag filter and pins. Entries also appear in the log book.
- **Health graph.** The last 14, 30 or 90 days drawn as one network: days, journal entries and tags, lab tests, check-ins and meals, symptoms, training, medicine doses and habits. Pan, zoom, drag and select; colour shows the family and shape shows the kind, and every item is also in a list. A link means two things share a day or a mention, not that one caused the other.
- **Log book.** Training volume is now labelled in lb, the unit it is recorded in.

## New in 1.23 (build 54): pace of aging, biomarker scorecard, medicines

- **Pace of aging.** A new card on the Longevity page shows how fast your biological age is moving per year. With blood tests at least six months apart, Myo fits a trend through your PhenoAge results (1.0 is the average pace, below 1.0 is slower). You can also add an epigenetic test result such as DunedinPACE or GrimAge, typed in or read from the lab's PDF. Saving PhenoAge labs now also files them, dated, in the Health record, so every blood draw adds a point.
- **Biomarker scorecard.** A new page lists every marker Myo tracks — labs, calculated ratios, vitals, body, fitness and biological age — with its status, where it sits in its range, and when to retest. The Health record gains 30 more lab tests (blood count detail, minerals, vitamins A, E and B6, NT-proBNP, TMAO, heavy metals, thyroid antibodies and more). Filter to what needs work, what is due or what you have never tested, and copy a list for your next blood draw. "Where you sit" is a position within the target range, not a population percentile.
- **Medicines.** A new page to track the medicines you already take: today's doses, doses taken over the last two weeks, refill countdowns, stopping and restarting, and a list to copy for a visit. Medicines you have stopped drop off your medical ID. Tracking only: Myo gives no dosing advice and does no interaction checks.

## New in 1.22 (build 53): groundwork for the Myo app on iPhone and Android

- **Apple Health and Health Connect.** Inside the coming Myo app, Wearables gets a third source next to Oura and WHOOP: the phone's own health store. Myo reads steps, active energy, sleep (with deep and REM), resting heart rate, HRV, blood oxygen, breathing rate, weight and body fat for the last 30 days, and never writes anything back. Readiness, sleep and the digital twin use it like any other wearable. On the website nothing changes; the card only appears in the app.
- **Privacy policy.** A new section, "Apple Health and Health Connect": read-only access; never sold; never used for advertising, marketing or AI training; never stored in iCloud; and how to switch access off.
- **Signing in inside the app.** Google and Apple sign-in open the phone's browser and come back to the app. Email codes work as before. On the website sign-in is unchanged.
- **App-store builds.** The build tool can now make a store version that leaves out nine pages app reviewers are likely to treat as medical-device features: case assessment, Myo Academy, face and voice, live ultrasound, blood flow, surgery companion, Myo chip, BCI lab and augment. A link to one of them opens Today with a short note. The website keeps every page.

## New in 1.21 (build 52): gender-neutral holograms

- **Every 3D body is non-binary.** Sex-specific structures are left out of the holograms and the body surface is reshaped to a neutral form, on every page that shows the 3D body.

## New in 1.20 (build 51): AI in biology and "Does it work?"

- **AI in biology.** A new page on how AI is changing biology and drug discovery, with sources (Isomorphic Labs, CellGemma and others). Myo has no partnership with the companies named.
- **Does it work?** A proof tab in Insights that checks whether a change you made actually moved your numbers.
- **Readable status colours.** Good, warning and bad colours in light mode now meet 4.5:1 contrast.

## New in 1.18 (build 49): your life dashboard in 3D

- **Your whole life around your body.** The Body page has a second view, Life dashboard. Every stage from fertilisation to the end of life spirals around the 3D body, from the feet to above the head. The years lived are solid, the years ahead dashed, and a marker shows your age.
- **Your log book as a ring.** A ring of your log book entries circles the body at the stage you pick: the last 12 months for your current stage, the whole stage for earlier ones. Spikes are stacked by category; tap one to see the entries for that stretch of time.
- **A panel for every stage.** What happens in it, what changes in each body system, typical capacity at that age, your log by category, and the Myo pages for it. Every stage is also a button, so the 3D view is never required.
- **Linked in.** Open it from the log book ("See it in 3D across your life") and from the atlas's Your stage tab. Ages of log entries are worked out from your profile age, so they are approximate. Education, not medical advice.

## New in 1.17 (build 48): the whole body, embryo to end of life

- **Twelve systems, every one across a whole life.** The Body atlas adds the senses (eyes, ears and balance, smell, taste, touch) as a twelfth system. Every system now shows four stages: before birth, childhood and teens, adult years and ageing, and the end of life.
- **Every life stage, linked into Myo.** The timeline runs from fertilisation through the newborn weeks, toddler years, teens, midlife and menopause to the end of life, and each stage links to the Myo pages for it (Pregnancy, Cycle, Sleep, Longevity, Function, Care and more). Your stage reads childhood changes for members under 20.
- **End of life.** A new atlas tab explains what dying usually looks like, how palliative care differs from hospice care, a plan-ahead checklist (talking with family, a healthcare proxy, an advance directive, donation, Medical ID, a will, and what happens to your Myo data; ticks stay on the device), organ, tissue and whole-body donation, and grief, with a link to Mind and the 988 line. Education, not medical or legal advice; forms and laws differ by country and state.

## New in 1.16 (build 47): Human body explorer

- **A guided tour of real human brain tissue in 3D.** Body › Human body explorer walks through H01, one cubic millimetre of human cortex mapped cell by cell by the Lichtman Lab at Harvard and Connectomics at Google, and free to explore in a browser. Seven short sections: what it is, what you can see, quick start, controls, five views to try first, research tools, and who it is for, ending in a three-question check.
- **Tap a layer to see it.** An offline drawing of a cortical column highlights neurons, glial cells, synapses, the six cortical layers, myelin or blood vessels, explains each in plain words, and links to the matching place in the Body atlas, Learn biology, Blood flow or Sleep. Learn biology's "Brain and nerves" unit links back.
- **Works offline, stays on your device.** The guide opens offline; the H01 viewer itself needs the internet and works best on a computer. Ticks and quiz results stay in this browser. Education, not medical advice. Myo is not affiliated with Harvard or Google.

## Fixed in 1.15.1 (build 46)

- **No location from analytics.** PostHog was adding city, postal code and coordinates worked out from the IP address before dropping it. Every analytics event now carries `$geoip_disable`, so no location is derived or stored.

## New in 1.15 (build 45): opt-in usage analytics

- **Anonymous usage analytics, only if the member allows it.** Myo asks once (never on the intro or Emergency screens) whether to share anonymous usage analytics, sent to PostHog (US cloud). Nothing loads or is sent before the member taps Allow, and a switch on Profile › Your data rights turns it off again. Do Not Track and Global Privacy Control keep it off without asking. It runs only on the public site, never inside Claude or on a local preview.
- **What is sent:** a random browser ID, the app version and build, browser, OS and screen size, whether Myo is installed and whether the member is signed in (yes/no), an `app_opened` event and a pageview per screen. Screens whose names could reveal health information (cycle, pregnancy, mind, cancer, labs, imaging and others) are all reported as `health`.
- **What is never sent:** health values, form inputs, page text or titles, query strings (so sign-in codes can't leak), referrers, email or Member ID. No session replay, autocapture, heatmaps, console logs, surveys or feature flags; the SDK build (`posthog-js` 1.455.4 `array.no-external.js`, pinned with an SRI hash) can't download extra scripts. Every event passes an allowlist filter before it leaves the browser.
- **Privacy policy** gains a Usage analytics section and lists PostHog as a provider (effective 29 November 2026, still a draft pending legal review).

## New in 1.14 (build 44): voice and Voice SOS

- **Talk to Myo in any supported browser.** On the public site and the installed app, Coach now uses the browser’s own speech recognition (Chrome, Edge, Safari) to hear you and its speech voices to answer aloud. Inside Claude it still uses Claude’s dictation and voice. Firefox can speak answers but not listen.
- **Hands-free conversation.** A Hands-free switch on Coach: talk, pause, and Myo sends what you said, answers (aloud when Voice is on), then listens again.
- **Voice SOS.** Emergency › Prepare › Voice SOS. With it on, saying “Myo, help” (or, unless you choose “Myo, help” only, a plain “Help me”, “I need help”, “Call an ambulance”, “Call 911”, “I’ve fallen” or “I can’t breathe”) while Myo is open brings up a full-screen call card. Myo reads it out, shows your location to read to the dispatcher, offers to call or text your emergency contacts, and after 10 seconds sounds a loud two-tone alarm so people nearby can hear. “I’m OK” or “No” cancels; “Yes” sounds the alarm at once. Myo never dials: every call and text is one tap by you. Each event is noted in the Log book. A practice run shows how it works without saving anything. The SOS button in the header shows a dot while it listens.
- **Coach catches clear calls for help** (“Myo, help”, “Call an ambulance”) while you are talking to it, even with Voice SOS off.
- **What Voice SOS is not.** It listens only while Myo is open on screen, so it can’t hear anyone when the phone is locked or Myo is closed. It doesn’t detect falls and nobody monitors it. A monitored medical alert service or a watch with fall detection is the right tool for round-the-clock cover. Myo and Merakinetics are not affiliated with Life Alert or any other medical alert company.
- **Privacy policy:** new Voice section. Browser speech recognition is run by the browser maker (Google in Chrome, Microsoft in Edge, Apple in Safari); Myo receives only the text and keeps no recording.

## New in 1.13 (build 43): production release candidate

The feature set is complete for launch. What remains is outside the code: the items under “Not yet switched on”, and the production and commercialization SOP.

- **Next steps on Today.** Up to three next actions, chosen from the Health record’s completeness, the goal process and what would teach Myo most.
- **Keep medical history on this device.** A switch in Health record › Medical history. With it on, conditions, procedures, medicines, allergies, family history and vaccines, and the same details on the medical ID, are left out of every copy that leaves the device (Supabase sync and the Claude account), and a copy arriving from the account keeps this device’s history.
- **Privacy policy draft updated** for the Health record, consumer health data, staff roles, the learning model and the new switch. Still a draft for counsel.

## New in 1.12 (build 42)

- **Health record: every input in one place.** Lab panels beyond the 24 scored markers: 50 more across a complete blood count, metabolic panel, lipids, blood sugar, inflammation, iron studies, vitamins and minerals, liver, kidney and muscle, with reference ranges by sex. Hormones (sex hormones with ranges by cycle phase or after menopause, thyroid, adrenal and growth) with the context of each draw. Medical history: conditions, procedures, medicines as the member takes them, allergies, family history and vaccines, which keep the medical ID current and fill cancer-screening risk. Intrinsic factors (ancestry, blood type, chronotype, APOE, life stage) and extrinsic factors, the exposome (work, sitting, sleep timing, diet, alcohol, tobacco, caffeine, stress, connection, daylight, home air, water, work exposures). Vitals: blood pressure, pulse, temperature, oxygen, breathing rate, waist and weight. A lab report import now routes rows the scored markers don’t match into the right panel, and an exact panel name wins over a loose match (Non-HDL cholesterol no longer overwrites HDL). Dangerous panel values and vitals join Myo’s red flags. Derived values: HOMA-IR, triglyceride/HDL ratio, non-HDL cholesterol, free androgen index.
- **Optimize: personal processes by goal.** Up to three of 13 goals. Safety gates come first (red flags, underweight, pregnancy, eating disorder history, heart conditions, high blood pressure). 35 evidence-graded levers are ranked by goal fit × evidence × the member’s own data, each with the personal reason, then staged into Foundations (weeks 1–4), Build (5–8), Refine (9–12) and Retest. Conflicts are resolved (fat loss with muscle gain becomes recomposition; endurance with strength separates sessions). Measures run from a baseline taken at the start to a target, actions go to Today, and adherence comes from Today’s checkmarks. No medicine or hormone prescribing.
- **Learning model: Myo OS as a progressive learning system.** Population priors become personal baselines for eight daily signals through a Bayesian update, with confidence that needs about two weeks of days; lab set points after three results and trends after two; patterns from Insights; responses from experiments and from 14 days before and after each Optimize action. Members move through five stages (Population, Baseline, Personal norms, Responses, Adaptive) by what Myo has actually learned, and the page shows what would teach Myo most next. An architecture tab shows the six-layer loop with guardrails and people in the loop. A shareable architecture page describes the same model for partners and investors.

## New in 1.11 (build 41)

- **Staff roles and access control.** Four roles: member, coach, clinician, admin. Case assessment and Myo Academy need coach or higher; they are hidden from menus, the hub and search for members, and show a locked page if opened directly. Admins grant and remove roles by email on Profile → Your access; every change records who made it, and admins can't change their own role. Roles live in `public.staff_roles` (migration `20261128090000_staff_roles.sql`, tested on PGlite). Inside Claude, the owner of the Myo copy is admin. See `supabase/STAFF_ROLES.md`.
- **Cancer screening.** Early-detection support, not detection: a screening plan from age, organs and risk (USPSTF 2018 to 2024, ACS for higher risk), with due dates from the member's own results on the Care calendar; 14 warning signs that need a clinician within two weeks and 3 that need emergency care; patterns in Myo data worth raising (iron-deficiency anemia, weight loss without trying, new diabetes with weight loss after 50, persistent inflammation), each with its source; the tests explained, including the limits of multi-cancer blood tests; a results log. Warning signs go to the Log book and Visit prep.
- **Learn biology.** Twelve units from cells to aging and cancer biology, 34 quiz questions, and a unit written from the member's own labs. Missed questions come back after 1, 3, 7 and 21 days.
- **Lesson attention test (admins).** Tests Myo's own lesson videos with Sapient's neural response prediction through a new server function, `content-scan`, which checks the admin role on every call, accepts only listed lesson-video hosts, and returns attention, memory and effort only. Shows an example readout until deployed. See `supabase/CONTENT_SCAN.md`.
- **Header fit.** The top bar no longer runs off the screen between 900 and 1080 px wide.

### Deliberately left out of the Sapient integration

Face or beauty ratings; any use on members' photos, faces, voices or video; and purchase-intent ("buy moment") or persuasion scoring. These conflict with Myo's rules that Looks never rates faces and that Myo doesn't manipulate members. The server drops those fields.

## Builds since production

| Build | Version | Date | Highlights |
|---|---|---|---|
| 29 | 1.0 | 24–25 Nov | Production: Myo hub, PWA, data rights, report, search |
| 30–31 | 1.1 | 25–26 Nov | Myo Mode, Myo Score with QR sharing, Motion Lab, Kitchen, Mind; lab-import fix |
| 32 | 1.2 | 26 Nov | Lifespan dashboard |
| 33 | 1.3 | 26 Nov | Heart, live sensors, log book, more scan formats |
| 34 | 1.4 | 26 Nov | Body composition (smart scales, Hume via Apple Health, DEXA), BCI lab |
| 35 | 1.5 | 26–27 Nov | Oura and WHOOP live sync (built), digital twin, surgery, body atlas |
| 36 | 1.6 | 27 Nov | Blood flow and Doppler monitor, live ultrasound, pregnancy, wave therapy |
| 37 | 1.7 | 27 Nov | Food system, emergency and SOS, Myo chip concept |
| 38 | 1.8 | 27 Nov | Insights and experiments, cycle health, environment, care and calendar, neuromorphic chip sensing |
| 39 | 1.9 | 27 Nov | Case assessment, Myo Academy |
| 40 | 1.10 | 27 Nov | Face and voice: silent commands, face scan, voice in noise |
| 41 | 1.11 | 27 Nov | Staff roles and access control, cancer screening, Learn biology, lesson attention test (Sapient) |
| 42 | 1.12 | 28 Nov | Health record (all panels and inputs), Optimize goal processes, progressive learning model |
| 43 | 1.13 | 28 Nov | Release candidate: next steps on Today, device-only medical history, privacy policy update |
| 44 | 1.14 | 28 Nov | Browser voice for Coach, hands-free conversation, Voice SOS (“Myo, help”) |
| 45 | 1.15 | 29 Nov | Opt-in, privacy-limited usage analytics (PostHog); privacy policy update |
| 46 | 1.15.1 | 29 Nov | Analytics events no longer get a location derived from the IP address |
| 47 | 1.16 | 1 Dec | Human body explorer |
| 48 | 1.17 | 1 Dec | Body atlas from embryo to end of life, senses system |
| 49 | 1.18 | 1 Dec | Life dashboard in 3D on the Body page |
| 50–51 | 1.20 | 2 Dec | AI in biology, "Does it work?" proof tab, readable status colours |
| 52 | 1.21 | 2 Dec | Gender-neutral holograms |
| 53 | 1.22 | 3 Dec | Groundwork for the phone app: Apple Health and Health Connect (read-only), app sign-in, store builds, privacy policy section |
| 54 | 1.23 | 4 Dec | Pace of aging, biomarker scorecard, medicines log |
| 55 | 1.24 | 5 Dec | Workout logger, journal, health graph |
| 56 | 1.25 | 5 Dec | Biocomputing and the Biocompute API |
| 57 | 1.26 | 5 Dec | Brain-inspired AI and the Brain API |
| 58 | 1.26.1 | 5 Dec | System page shows only what is in this build |
| 59 | 1.27 | 5 Dec | Whole you, six body-system pages, four life pages |
| 60 | 1.28 | 5 Dec | Start page, first-week planner, plan on Welcome and Today |
| 61 | 1.28.1 | 6 Dec | 3D body explains WebGL problems, Try again, recovers from graphics resets |
| 62 | 1.28.2 | 6 Dec | Demo video on the start page |
| 63 | 1.29 | 6 Dec | Brain chemistry (model of eight systems, urge forecast, habit change) and Marketplace |
| 64 | 1.30 | 6 Dec | Goals and decisions: goals in every part of life, a week planned by quantum-inspired search, a decision guide and journal |
| 65 | 1.31 | 7 Dec | Life manager: a personal secretary for tasks, bills, renewals, money and habits |

## Verified for this release

- Every page loads with no errors and no broken values, for the sample member and for a new empty account.
- Every page fits a 375 px phone screen; the new pages checked in light and dark mode.
- Life manager: 22 plain-words phrases read correctly in a test (dates, times, every kind of repeat, amounts, deadlines, a masked card number, no false date in "Decide 3 things"); ten tasks added in the browser, ticked, starred, moved, edited and filtered; the urgent/important view sorted starred and important tasks correctly; Lighten today moved two flexible tasks; the evening list added three tasks for tomorrow; a habit ticked and unticked. Life admin: nine starter items added, dates set, a monthly item ticked off rolled to the same day next month, the .ics file had the right dates, repeats and reminders, and items appeared on Care and calendar. Money: a 56-row test statement imported with the card number masked, spending bars matched the file, Netflix, Spotify and a gym were spotted as repeating while groceries and taxi rides were not, and Plan to cancel added a task the day before renewal. Weekly review steps, focus and Finish saved. Hub, Myo menu, Find, System, Care and calendar, and export and restore all include it; no sideways scroll at 375 px on any tab; light and dark mode checked; no console errors. It uses no page that the phone-app builds leave out.
- Goals and decisions: six test goals across body, sleep, mind, learning, money and people saved with WOOP, values and all three measure types; a Myo-read goal already past its target showed "keep it there", an own-number goal showed "Only 45% to go" and milestone toasts at 25 and 50%. Plan my week placed 23 actions in 0.6 seconds (all three methods scored 89), listed nothing as unfit, drew the search chart with hover and a table view, and exported 23 calendar events; late at night Today reads "No free time left today". Decide ran all five steps: 80 against 58 with the winner on top in 93% of re-weightings, the correct closest call, the regret warning, the late-night check, and a journal entry with a 30-day look-back; three resolved test decisions gave the right Brier score (0.46). Hub, Myo menu, Find, System, Care and calendar, and data export all include it; no sideways scroll at 375 px on any tab; light and dark mode checked; no console errors on an empty account. With Brain chemistry and Marketplace removed, as in the phone-app builds, every tab still works and the plan still runs.
- Brain chemistry: one Log today raised coverage from 3 to 12 of 28 inputs; nine test urges gave a personal forecast (highest 9 PM to 12 AM), the "Is it right?" check and a rising-urges warning; values stop at three, if-then plans add and remove, the urge timer starts and stops, and week ticks save.
- Marketplace: For you picked omega-3, vitamin D, magnesium and creatine for the sample member from their labs and training; Save kept a shortlist on the device; no outside links other than the listed help and finder sites.
- Health record: a dangerous sodium raised a red flag and the corrected value cleared it; a pasted report sent Non-HDL cholesterol, Free T4, estradiol and platelets to their panels without touching HDL, and left “Vitamin K” unmatched rather than guessing potassium; medicines and conditions reached the medical ID; family history and Crohn’s disease reached cancer-screening risk; blood pressure, waist and a low oxygen reading flowed to the right places.
- Optimize: fat loss with muscle gain switched to recomposition and left out the calorie surplus; the safety pause showed while a red flag was active; actions reached Today and measures read from a baseline.
- Learning model: the sample member is at stage 1; the 60-day example reaches stage 3 with six learned patterns.
- The staff lock: a member sees no provider pages in menus, the hub, search or System, and gets the locked page by address; a coach gets case assessment; only admins see the lesson attention tab.
- Cancer screening rules checked on ten test profiles (ages 25 to 80, smoking, family history, BRCA, Lynch, liver disease, a result needing follow-up).
- Staff roles database: grants, reads and refusals tested on PGlite against the real migration. `content-scan`: 5 tests with a fake Sapient (admins only, only the video address sent, only learning signals returned).
- Case-assessment engine: 15 of 15 on the Academy's practice cases.

## Not yet switched on, or waiting on others

- **Staff roles** are live on the hosted site (both migrations applied 28 November 2026; the first admin is set).
- **Lesson attention test**: paused until a Sapient subscription; then a key, `CONTENT_SCAN_HOSTS`, and `supabase functions deploy content-scan` (`supabase/CONTENT_SCAN.md`). Sapient's response fields come from its public API description; check them on the first real scan.
- **Oura and WHOOP live sync**: built and its database is in place; needs the Oura and WHOOP developer agreements, then `supabase/deploy.ps1` with their keys and `supabase/cron-live-sync.sql`. File import works today.
- **Hosted Myo AI**: built, not deployed; needs an Anthropic API key and `supabase/deploy.ps1`. Inside Claude, Myo AI works through Claude.
- **Ingest API meals endpoint**: built; the deployed ingest function predates it.
- **Camera features** (silent commands, face scan) were tested on synthetic signals; they need a check on real phones.
- **Cancer detection** itself would need a regulated diagnostic test or device (FDA clearance or approval). Myo stays on the wellness side: screening reminders, warning signs, questions for a clinician.
- **Compliance**: cloud sync stores lab values; Supabase signs a BAA only with its HIPAA add-on. Privacy policy and terms are drafts for counsel.
- **X-ray Mirror** stays out of the public site until its author grants permission.

## Not affiliated

Myo names other companies only to identify devices or services: Oura, WHOOP, Hume, StemWave, Medivis, Q.ai, QAI, Sapient, Superpower. Myo is not affiliated with any of them.
