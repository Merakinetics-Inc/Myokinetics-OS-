# Myo 2.27.4 (build 135) — release notes · Beta 1 · The beta build

Released 31 December 2026 · live at https://merakinetics-inc.github.io/Myokinetics-OS-/

Myo, built on Myokinetics OS, is a wellness and performance system to use alongside your own care. It measures, scores and
optimises physiology toward peak ranges and runs the member's protocol. It does not diagnose or treat disease, and it
does not start, stop or dose prescription medicines or hormones. Values outside the range Myo plans around pause
optimisation for that marker, in neutral words.

## What is in this release

141 pages on the public site plus the public start page (start.html), the waitlist and the survey, installable as an app (PWA) and working offline. Two pages stay out of the public site: X-ray Mirror until its author grants permission, and live ultrasound until a regulatory review.

| Area | Pages |
|---|---|
| Today and Myo | Today command center, Live twin (your hologram moved by your wearables, an assistant on every page, and watch, glasses and hologram-stand views), Twin secretary (your digital twin as a hologram that briefs your day, takes tasks in plain words, coaches and teaches, by text or voice), Life OS (cell to corpse: your stage of life, every system, the wellness industry and how Myo learns), Whole you (every body system and part of life), Myo hub, Optimize (goal processes), Goals and decisions (goals in every part of life, a planned week, a decision guide), Life manager (your personal secretary: tasks, bills, renewals, money and habits), Learning model, Self-learning engine (graded research, scored forecasts and the best next test), Myo Score, Myo Mode, digital twin, Insights and experiments, Health graph, Coach (Myo AI) |
| Body | PEMF companion (safety check, session log and a fair four-week test for a magnetic device you already have), Living cells (blood, heart, muscle, nerve and immune cells at work, drawn from your pulse and blood count, and real blood flow through a USB microscope), metabolic test (VO₂max, thresholds, zones and fuel from a breath test), Doctor mode (every body system in clinical depth, cell to after death, and your chart), lungs and breathing, immunity and illness, gut and digestion, kidneys and hydration, teeth and mouth, eyes, ears and senses, sexual and reproductive health, Health record (all panels and inputs), DNA plan (your raw DNA file checked against your blood tests), biomarker scorecard, 3D body and life dashboard, body atlas (embryo to end of life), Human body explorer, Learn biology, Metabolic pathways (89 step-by-step lessons across people, plants and microbes), AI in biology, heart, blood flow and Doppler monitor, body composition, 3D body scan (your measured shape, for your digital twin), full body check (BMI, body fat and every reading against published cut-offs), biology (labs), biochemistry, sleep, looks, recovery, wave therapy, rehab, surgery companion and OR board, imaging, whole-body scans (decide, compare scans and providers, follow up), live ultrasound, function, longevity, wearables |
| Training | Fatigue manager (your whole day’s load, and today’s session eased to match), Nerve to machine (force, speed, muscle and brain signals from one set on a Merakinetics machine, and the next set they suggest; files and a demo until the machines send data), workout logger, Lift coach (your phone counts reps aloud, watches speed, times rest and sets the next weight; brings in sets from other lifting wearables), exercise directory (71 exercises with recommendations), form check (camera technique feedback for 46 of them), Movement anatomy (the levers inside five lifts), Motion Lab, Neuromotor lab (nervous system readiness, rep capture, skill learning, EMG and force), Symmetry lab (left-right imbalances, dominant and non-dominant sides, retraining the weaker side), athlete builder, machines, gym designer, Performance tech (which training, recovery and brain technologies are worth your time and money, graded by evidence and checked against your own data) |
| Languages and culture | World library (197 countries, 87 languages of essential phrases, questions to ask, an interpreter card) |
| Life | Unload (put everything in your head down, see only what fits today), Product scan (barcodes, labels, water test strips and cleaners, by camera), breath lab (paced breathing, your own pace, a routine for big moments), mind-body practice (meditation, yoga, breath, sound and consciousness), mindset training (beliefs, habits and real steps), connection and meaning, alcohol, nicotine and other substances, work and money, family and caregiving, Fuel, Kitchen, food system, Digestion lab (breath, food and symptoms, then bringing foods back), Eating out (good orders in 16 cuisines and a menu checker), life and habits, mind, brain chemistry (urge forecasts and habit change), cycle health, pregnancy, environment, journal, log book, stack |
| Marketplace | Efficacy standard (what works in one format, from water to medicines, and eight steps to prove a product), Evidence lab (one standard for testing whether a program works, with numbers and interviews), Trainer business (clients, coaching years, weekly check-ins, coaching messages, bookings, session log, packages and money for personal trainers), tests, supplements, devices and people, matched to your data and graded by evidence; partners and marketplaces (where Myo can be listed, marketplaces Myo could run for partners, the partner program and a ranked plan); longevity consulting (a consulting tool for longevity clinics and programs: program audit, member journey, outcomes, claims check and economics) |
| Sensors and devices | nervous system overlay (follows you through any activity, with adaptation over time and self-experiments), live sensors, face and voice, brain recordings (EEG, MEG, fMRI and fNIRS, and your own EEG file), BCI lab, Myo chip (concept), Reach the body (every route into the body and what Myo reads through it), biocomputing (simulated organoid and Biocompute API), brain-inspired AI (live spiking brain and Brain API), integrations |
| Care and safety | Care and coverage (kinds of care, public and private coverage, and a care setup checklist; web only), emergency (SOS, first aid, CPR coach, seizure timer, medical ID), medicines, weight-loss medicine support (for a GLP-1 medicine a clinician prescribed; web only), care and calendar, cancer screening, report |
| Providers (staff only) | case assessment (with Myo AI drafting inside fixed limits, PubMed and openFDA evidence), Myo Academy (training and certificate) |
| Account | intro and setup, profile and access, Microsoft 365 files (Excel, Word, PowerPoint and Outlook in and out), data rights, evidence review, system, beta program (missions and feedback) |

## Beta 1

This is the first beta build. It goes to the beta group with twelve test missions and a feedback form inside the app.

- **The Beta chip** next to the Myo logo opens the Beta program page. The System page has a Send feedback button too, and Find knows "feedback", "bug" and "report".
- **Feedback and bug reports.** Pick the kind (something broke, a number looks wrong, confusing, idea, something I liked), the page (the page you came from is already picked), what happened, what you expected and how much it gets in the way (Blocks me, Gets in the way, Minor). App diagnostics (version, build, browser, screen size and this session's error messages, never health data) are added only if the box stays ticked. The report opens in the tester's own email app, addressed to the inbox set as feedbackEmail in js/config.js; while that is empty, the report is copied for the tester to paste. Myo itself sends nothing.
- **Missions.** Twelve things to try over three weeks (four a week), each linked to its page with its own Report a problem button, ticked on the device.
- **Not live yet.** The page lists every feature that is not fully live (from the System page's readiness list), plus the phone apps and sample data, so testers know what to expect.
- **Feature freeze.** After 31 December 2026, beta builds take fixes only. New features wait for launch.
- **The gate to launch.** No open "Blocks me" reports (data loss, crash, a wrong health number or warning, can't sign in), and testers coming back week after week.

## Fixed in 2.27.4 (build 135)

- **Clearer sign-in.** Myo now says what to do when the sign-in email holds a link instead of a code, when a link is opened in a different browser, and when no more sign-in emails can be sent for now.

## New in 2.27.3 (build 134): clinic body scans

- **Scans from a clinic or gym.** Body composition reads the test record saved from an ANOVATOR body analyzer: weight, fat, muscle, water, and muscle and fat for each arm, leg and the trunk. It is read on the device. Files covering more than one person are refused, and names and phone numbers are never kept.
- **Fixed: scans from different machines are no longer compared.** Machines can read several points apart, so a new device could look like a sudden change in body fat. Trends, the DEXA offset, the proof page and the twin's then-and-now now stay within one device. A drop in fat-free mass is also no longer described as holding steady.
- **Facility OS** lists body composition scanners under integrations: by file today, no automatic feed.
- **AlphaGenome Atlas** joins the Education library, as a link for research only. Myo isn't affiliated with either company.

## Fixed in 2.27.2 (build 133)

- **Setup stays finished.** Closing Myo within a second of finishing setup could bring setup back the next time. It is now saved at once.

## New in 2.27.1 (build 132): seven more learning tools

- **Hormones, pregnancy and development.** A new group in the Education library with six free tools: the menstrual cycle, the embryo from fertilization to birth, hormones, IVF, a zoomable body atlas, and an atlas of the first eight weeks.
- **TRIBE v2 demo** joins the brain tools: a Meta research model that predicts an average brain's response.
- Links only. Myo sends these sites nothing and isn't affiliated with them.

## New in 2.27.0 (build 131): Fatigue manager, and Care and coverage

- **Fatigue manager.** Adds up what the day asks of you: sleep, heart rate variability, stress, work, tests, soreness, food, physical jobs and anything you log. It gives two scores, nervous system and body.
- **Training follows it by itself.** A tired body means fewer sets. A tired nervous system means lighter weights and an effort limit. Myo only eases, never touches an exercise you've started, and one tap puts the plan back. An eased day never counts for or against your next weights.
- **Lighter weeks.** Myo suggests one after four low days in seven, and a clinician if two weeks stay low.
- **Care and coverage.** Which kind of care fits, public, private and low-cost coverage in the US, links to nine other national systems, and a checklist of your care setup. It uses only what you tick, never your health data.
- **Care plans.** Say what you need, how soon and what gets in the way, and Myo makes dated steps with words for each call. If the first date offered is too late, it shows plan B. Coverage paperwork runs alongside, and being seen never waits for it.
- **Claims, appeals and paperwork.** Tracks what was sent and turned down, works out the next date for private plans, and drafts six letters, appeals included. It also works out the last day to apply after a life change. You send everything yourself, and Myo asks for no ID numbers.
- **Limits.** The fatigue points are starting values that haven't been tested, and nobody can measure central nervous system fatigue at home. Myo isn't an insurer, agent or medical provider and has no partnership with any company it names.

## New in 2.26.0 (build 130): World library

- **197 countries.** Languages and how many people use them, religions, national day, week, the days that can change eating, sleep and training this year, and what is worth asking. Figures come from open data and describe a country, never a person.
- **Ten essential phrases in 87 languages.** Read, show full screen or hear them. Most were compared with a second phrasebook. No native speaker has checked them yet.
- **Translate.** Uses the browser's own translator, on the device, where there is one. For health decisions, Myo says to ask for a professional interpreter.
- **An interpreter card** with your language, what staff should know, food and fasting, and who to include.
- **Safer emergency numbers.** Myo now follows the country you choose. The United Arab Emirates number is the ambulance (998), not the police. A new number appears only when two sources agree.
- **Limit.** Myo's own pages are in English only.

## New in 2.25.0 (build 129): Unload, and the beta opens

- **Unload.** Write down everything on your mind, in any order. Tasks join Life manager's list, feelings are kept as notes, and Myo shows one to three steps for today: fewer after short sleep, low heart rate variability or a stressful day. Nothing is called late, but anything else due today is always mentioned. Every change can be undone. It hasn't been tested as a treatment for ADHD, and it isn't one.
- **The waitlist page is ready for January 1.** It names the first group's date until that morning, adds a way to ask a question, and shows a clearer preview when shared.
- **Beta missions.** Week 3 now includes Unload in place of setting a goal.

## New in 2.24.1 (build 128): the machines, named and trained correctly

- **APS Machine is the Assisted Pistol Squat Machine.** Myo had it as a shoulder press. The new APS Pistol Squat treats the weight as help: less is harder, more help is never a record, and it isn't counted as weight lifted. This applies in the training log, Lift coach and Nerve to machine.
- **ISO Flow is the Isometric Flow Machine.** Myo had it as a constant-speed cable machine. It now has timed holds and controlled turns, and Nerve to machine reads a hold for time, torque, steadiness and fade.
- **Your history is kept.** Saved shoulder presses, cable flies and rotations move to their correct names with every set.

## New in 2.24.0 (build 127): Nerve to machine

- **One set, from nerve to load.** Opens a recording from a machine and shows speed, force, work, power, time under tension, left and right, force through the range and muscle signal for every rep.
- **The next set, with reasons.** Load, reps, rest and bias (side, lowering, part of the range) from the goal, today's sets and nervous system signs. On an assisting stack, less weight is harder. Pain and surgery recovery stop it.
- **Brain to muscle.** Looks for a rhythm shared by a brain sensor (EEG or MEG) and a muscle sensor in a steady hold, against a limit corrected for chance. Reads motor unit firing times, and keeps lab results from magnetic stimulation and nerve tests.
- **Who can ask for what.** A brain signal can stop a set and nothing else. Myo never starts, sets or times a stimulator, and a set done after one never leads to a harder one.
- **Every main type of brain-computer interface.** Scalp and ear EEG, magnetic, light, wrist bands and implants each have a place, marked as live, by file or not connected yet. A clear “stop” from one ends a set. Implants come in only through their maker or a study team.
- **For the first machines.** Which sensors each still needs, a load cell check, clock matching and the safety rules its controller must run.
- **Limits.** No machine sends live data yet. The stops, steps and rests are starting values that haven't been tested on the machines.

## New in 2.23.0 (build 126): a survey, reviews and quotes

- **A two-minute survey** (survey.html), linked from the Beta program page. It asks how disappointed people would be to lose Myo, what it does for them, what to fix, and for a review. It is anonymous unless someone allows a quote, and a private link deletes the answers.
- **Fit and reviews, for admins.** Shows product-market fit with its likely range, who Myo fits, what fans value and what would win over the rest.
- **Quotes only with permission.** An admin approves each one. Quotes that make a health claim are held back, and any tie to the company is shown. The start page shows quotes once there are three.

## New in 2.22.1 (build 125): nothing lost when you close Myo

- **Fixed: an entry made just before closing Myo could be lost.** Myo waited 0.7 seconds before saving. It now also saves the moment it is closed, hidden or the phone locks, and never puts a save off for more than 3 seconds.
- Deleting your data still removes everything: nothing is saved while a delete runs.

## New in 2.22.0 (build 124): Control room

- **One place to steer or stop every model.** Four modes: Normal, Careful, Inspection and Stop. A scroll wheel shows each core with what it takes in, gives out and never does, and an on and off switch.
- **Model inputs inside fixed limits.** A change is tested on made-up example days, needs a reason, is recorded and can be undone.
- **A person can decide what Myo learns.** New studies can wait for approval, with limits on evidence, size and age.
- **Safety checks every day.** Myo asks itself what a reviewer would ask. A core that fails stops by itself. Emergency, crisis answers, the surgery pause and recall checks can't be switched off here.
- **Official notices.** New FDA, FTC and HHS notices from the US Federal Register that could affect Myo, for a person to decide on.
- **A record and a report.** Every change is chained so an edited entry shows, and the report holds no health data. It supports a review; it isn't proof of compliance.
- **A policy for everyone.** Merakinetics can stop a core on every device by publishing one file. It can only make Myo stricter.

## New in 2.21.2 (build 123): beta feedback has an inbox

- **Send feedback** on the Beta program page now opens the tester's own email app with the report filled in and addressed to the Myo team. Copying the report still works. Pilot, consulting and partner requests use the same address.

## New in 2.21.1 (build 122): a new look for the beta waitlist page

- **Myo artwork.** The waitlist page shows the body inside Myo's dial, and pictures for the health record, sleep and mind, and training. It uses the navy Myokinetics OS look, and links shared to it show the Myo banner.
- **Fixed:** opening a private leave link did nothing when the waitlist page was already open in the same tab.

## New in 2.21.0 (build 121): Product scan, on the web and in the phone apps, and the beta waitlist

- **Beta waitlist** (waitlist.html): people leave an email to join a guided group in 2027. It asks nothing about health, never
  says who is already on it, and gives each person a private link to remove themselves. Admins get a page to pick and mark
  each group. Myo sends no email itself.
- **Barcode:** Myo's own reader, which works on iPhone and Android and without the browser's help. It also brings the camera
  button in Food system and Kitchen to phones. On 316 difficult public test photos it read 73% from one picture; the one
  mismatch was a book with two barcodes.
- **Label:** reads the words on this device, then shows the evidence for the ingredients, amounts, disease claims, marketing
  words, hidden blends and seals. A hard-to-read photo isn't judged until the member fixes the words.
- **Water strip:** compares the wet pad with its own color chart in the same photo, beside the US limit.
- **Cleaner or chemical:** signal word, hazard codes, EPA registration, wet time and what never to mix.
- **Brain stimulation companion** (Myo menu, web only), for a tDCS headset the member already owns, such as Mave. Safety
  questions, session notes, a pause after a burn or a mood change, days with and without a session, and the evidence. Myo
  never controls a headset, and isn't connected with any maker.
- **Product scan** says what a picture can't show: what's really inside, or whether this product is proven. Loose pills are never identified.
- **Phone apps:** Efficacy standard (Compare and Measure) is now included. Not tried on a real phone yet.

## New in 2.20.0 (build 120): Efficacy standard

- **Compare:** 21 published results for water, food, nutrients, supplements, medicines and performance drugs in one format,
  each with the size of the effect, its range, six checks, a caution and a PubMed source.
- **Measure:** what to measure for each kind, how to know people took it, what muddles the result, and a check of lab
  results against the label.
- **Prove it:** eight steps for a product, from what's in the pack to an independent repeat, ending in an Efficacy facts
  sheet. The result is read from a closed Evidence lab study. The sheet says "Evidence in progress" until seven steps are met.
- Medicines get a technical summary only. Performance drugs are information only. No doses for either.
- Figures come from published summaries, not full papers. Not certification, FDA review or legal advice.

## New in 2.19.0 (build 119): Evidence lab

- **One standard for testing a health or wellness program** (More menu). Lock the plan, confirm consent, put people in
  groups at random, collect, interview, check the data, then see the result with what may and may not be said.
- **Measures:** instructions for 15 of them, a repeat test that shows the smallest real change, and a two-device comparison.
- **Interviews:** neutral questions, passages coded into themes, a second reader, agreement and saturation.
- **Honest by design:** results stay hidden until collection closes, corrections need a reason, a missed key check lowers the
  claim, and one group alone never earns "caused by". It is not ethics approval, registration or legal advice.
- People are recorded under codes. Studies stay on one device and are left out of Download my data; save each study file.
- Checked on 6,000 simulated studies: a program that did nothing was called better 2.6% of the time. No real study yet.

## New in 2.18.0 (build 118): PEMF companion and a check on real brain recordings

- **PEMF companion** (Body), for a pulsed magnetic field device the member already has. Six safety questions hold sessions
  until a clinician agrees. A timer and log with a rating before and after, strength in µT, mT and gauss, a four-week test
  with weeks drawn at random and the result hidden until the end, and what trials found, with sources. Myo never controls
  a device, suggests settings or covers the head. Records stay on this device. Not tried with a real device yet.
- **Brain recordings checked** on 60 public lab recordings of 20 adults (OpenNeuro ds004148). Alpha rose with eyes closed
  in all 20, and band shares matched a separate calculation. Lab recordings, not a home headband.
- **Fixed:** the alpha peak could move in 1 Hz steps, and the edge of the range could be reported as a peak.

## New in 2.17.1 (build 117): More learning links and a header fix

- **Education Library:** ten more outside sites, in a new Research data and models section and beside the biology tools:
  Learn Your Biology, CZ CELLxGENE Discover, RCSB Protein Data Bank, Frontiers, OpenNeuro, MedSeg, Google Dataset Search,
  UCI Machine Learning Repository, Kaggle and Hugging Face. Links only; Myo copies nothing from them.
- **AI in biology** now explains BiomedParse, Microsoft's research model for medical images. Research only; Myo doesn't use it.
- **Fixed:** on phones about 431 to 475 pixels wide, the profile button ran off the right edge of the header.

## New in 2.17.0 (build 116): Coaching year in Trainer business

- **Plan their year**, on a client's page: why it matters to them, what a good year looks like, what could get in the way
  and who else helps, then a few simple tests and four 13-week seasons, each with a focus, a goal and sessions a week.
- **Season reviews.** From a week before a season ends, Myo adds a to-do and prepares a message for the trainer to send.
  The trainer repeats the tests, notes what went well and adjusts the next season.
- Each season shows sessions done against the plan and averages from weekly check-ins. Test changes are plain numbers.
- Copy the plan for the client, print it, or add review dates to a calendar. Review notes and limits are left out.
- A client who still needs a clinician's OK isn't put forward for tests or reviews.
- Plans stay on the trainer's device, are in the locked backup, and go when personal details are removed.
- Not tried by a working trainer yet. The season layout hasn't been tested in a study, and the page says so.

## New in 2.16.0 (build 115): Automatic backup, a restore fix and more calendar dates

- **Fixed: restoring from a file left some data behind.** Emotions, Design chart, Biomechanics trials and the After death
  plan were in the file but didn't come back. They do now, from files already downloaded too. The end-of-life plan and
  some learning progress weren't in the file at all: download a new copy to include them.
- **Automatic backup** (Profile › Your data rights). On a computer with Chrome or Edge, choose a folder once and Myo saves
  a copy there each day your data changes, while Myo is open. It keeps the last seven and touches no other files.
- **A reminder on Today** everywhere else: after three days with no copy, then once a month.
- **Myo asks your browser to keep its data** when space runs low.
- Copies aren't locked, and leave out photos, scans, Trainer business and Facility records.
- **Care calendar:** blood tests to repeat, medicine refills and symmetry retests now appear. A downloaded calendar leaves
  medicine names out.

## New in 2.15.0 (build 114): Trainer check-ins

- **Weekly client check-ins** (Trainer business › Check-ins, web only). A client opens a private link, answers on their
  phone in about a minute with no account, and sends the reply back. The trainer pastes it in and Myo files it.
- **Coaching messages that write themselves:** session reminders, check-ins and one nudge, missed sessions, new bests, a
  four-week update, packages running low, clients who have gone quiet, and money owed (off until switched on). The
  trainer can edit each one and sends it from their own phone or email. Myo never sends anything itself, and prepares
  messages only for clients marked as having agreed.
- **Next steps** from plain rules, each with its reason. Reported pain, or a missing clinician's OK, holds back every
  suggestion to do more. The rules haven't been tested in a study.
- **Privacy:** the client's page has no network access and saves nothing, and its link carries a random code, not a name.
  The privacy policy covers it.
- Not yet tried with a real client.

## New in 2.14.0 (build 113): Trainer business

- **For personal trainers with their own clients** (More menu, web only): clients and their readiness to train, one-off,
  weekly and small-group bookings with clash warnings, and a session log typed the way trainers write it, such as
  "Back squat 3x8 135 lb @7".
- **Packages and money.** A finished session uses one from the client's package, or adds the usual price to what they
  owe. Payments, refunds and expenses are recorded, invoices print or save as PDF, and spreadsheet files are ready for an
  accountant. Myo never takes payments and gives no tax or legal advice.
- **Business numbers:** money in and out, show rate, clients who stayed, sessions sold but not yet trained, and a price
  calculator.
- **Client privacy.** Records stay on the trainer's device, are never sent to Myo AI and are left out of Download my data.
  Backups are locked with a passphrase, which can't be recovered. Delete my data warns first. The privacy policy has a
  new section for people whose trainer uses Myo.
- An example business with made-up clients shows how it works and saves nothing.
- Not yet used by a working trainer.

## New in 2.13.0 (build 112): Nervous system overlay

- **A panel that follows you through any activity** (Myo menu, web only). It shows pulse and beat-to-beat timing from a
  chest strap, movement from your phone, brain waves from a Muse or OpenBCI headset while you're fairly still, a
  five-tap reaction check, effort and your own marks, over baseline, activity and recovery.
- **Only what is measured lights up.** The spinal cord, touch, gut nerves and live muscle signals have no sensor, so they
  stay dark. Brain numbers are left out while you move.
- **Adaptation** follows each measure over weeks beside sleep, strength, blood results and weight, and says whether a
  change is bigger than that number's usual wobble.
- **Study** tests one idea on yourself: conditions in random order, with the result hidden until every session is in.
- Sessions stay on your device and download as CSV or JSON under a code, never your name. The privacy policy covers this.
- An EEG headset now stays connected when you leave the BCI lab while a session is running.
- Not yet tried with a real strap or headset, and not checked against laboratory equipment. Myo never stimulates.

## New in 2.12.1 (build 111): more learning links

- **Three more tools in the Education Library**, as links: Planum Atlas (a 3D brain atlas from one person's MRI),
  CardioRender (21 heart simulators) and Medara (heart and lung listening practice; some free, most paid).
- **AI in biology** now explains Google's EmbeddingGemma for Biomedicine, a search model for medical images and text, with
  its sources. Myo doesn't use it.
- Myo isn't affiliated with any of them, copies nothing and sends them nothing.

## New in 2.12.0 (build 110): Living cells

- **Living cells** (Body menu, web only). Five moving scenes: blood, heart muscle, working muscle, nerve and immune
  cells. Blood, heart and muscle run at your pulse, live with a chest strap. Your blood count sets how many blood and
  immune cells are drawn.
- **It is a model, not a view inside you.** No wearable can watch single cells in a living body. Each scene says what is
  measured, what is worked out and what is only drawn.
- **Whole body** estimates the red cells you make each second, from your red cell count, height, weight and sex, with
  its sources.
- **Microscope.** Open a USB microscope to see real blood moving in the skin beside a fingernail, with blood contrast and
  movement views. The picture stays on your device and is never recorded or sent. Myo doesn't assess it.
- Not yet tried with a real USB microscope.
- The privacy policy now covers the microscope camera.

## New in 2.11.1 (build 109): Metabolic pathways, Reach the body, clearer safety wording

- **Metabolic pathways** (Body menu). 89 step-by-step lessons on how people, plants and microbes turn food, light and
  air into energy and living matter. Each shows its enzymes, control points, what goes wrong and a quiz; missed questions
  come back in Learn biology. All 173 detailed metabolic maps in KEGG are covered: 103 inside lessons, 70 in one line.
  Enzyme numbers were checked against ExPASy. The lessons have not been reviewed by a biochemist or clinician yet.
- **3D enzymes and learning apps by med.nexframe**, as credited links that open its own site: a 3D cell, a moving leg, a
  moving finger and explained studies. Most are in German. Myo isn't affiliated with it and copies nothing.
- **Three more tools in the Education Library**, as links: NOBOOK's virtual chemistry lab, Animagraffs' 3D videos of how
  machines work, and Tinkered's electronics simulator. Myo isn't affiliated with them.
- **Reach the body** (Myo menu). Every route into and out of the body, what Myo reads through each one, and how the
  treating versions are regulated. Myo reads and guides. It never treats, stimulates or delivers anything.
- **No supplement amounts from a lab result or a gene.** Myo now names foods and suggests asking a clinician or
  pharmacist.
- **Myo never sells medicines or drugs**, now stated in the terms, Governance and Marketplace, with a checklist for
  judging an online pharmacy.
- **Privacy and terms updated:** the outside services some pages use, facility accounts, and Myo AI being off. Myo is for
  adults, 18 and over.
- **Calmer wording:** results outside Myo's range say plans are paused. Physical therapy is now called Recovery exercise.
- AI in biology and Biocomputing have new, sourced entries on Isomorphic Labs and Cortical Labs (not affiliated).

## New in 2.11.0 (build 108): Lift coach

- **A coach in your ear, with your phone as the sensor** (Training › Lift coach). Strap the phone to your wrist, your
  body, the bar or a machine. Myo counts each rep out loud, watches how fast you move, tells you when you have slowed
  past the limit you chose, times your rest and suggests the next weight. It never raises the weight when readiness is
  low or while you recover from surgery. You can correct the count before saving.
- **Every set reaches the rest of Myo:** today's session and records, the bar-speed history the Neuromotor lab reads,
  Insights, Coach and the Log book. Raw motion is never stored or sent.
- **Bring in sets from other lifting wearables and apps** as a CSV file, read on your device. Days already in your
  history are left as they are.
- **Sensors and connections** says what works now and what doesn't. Calibrex Cronus is listed as not connected: no
  public connection was found, and Myo isn't affiliated with its maker.
- Counts and speeds from a phone are estimates.

## New in 2.10.2 (build 107): Coach does what it offers

- **Coach adds to your plan.** "Add a 10 minute walk at 13:00" goes into today's plan, "add stretching to my daily
  protocol" becomes a daily action, and anything for another day becomes a task in Life manager. If a time could be
  morning or evening, Coach asks.
- **Safety first.** Words about a crisis or an emergency are answered before anything else, with 988 or 911. Coach
  declines questions about medicines, supplements and doses, doesn't interpret paused results, and won't add training
  while you recover from surgery.
- **Only your own numbers.** Name a lab result and Coach gives its value and the range Myo aims for. When it can't
  answer, it says so and lists what it can do.
- **Fixed:** the summary line on Today and in Coach showed an example camera finding (left shoulder elevation) to every
  member. It now appears only in the sample profile.

## New in 2.10.1 (build 106): Coach answers on your device

- **Coach is the built-in coach for now.** The full Myo AI is paused on the web. Coach gives short answers worked out on
  your device from your own numbers, says so on the page, and does not send your questions to an AI service. Before this,
  signed-in members could be told the full Myo AI was available when it wasn't.
- Buttons that said "Ask Myo AI" now say "Ask Coach", and the System page shows Myo AI as paused.

## New in 2.10.0 (build 105): Live twin on every page, Metabolic test, Breath lab

- **Live twin.** Your hologram twin now moves with your wearables: its heart beats at your pulse, its chest rises at your
  breathing rate, and a layer glows for each signal you send. With a Bluetooth chest strap it beats in time with you,
  live (Chrome or Edge, on a computer or Android phone). Every number says where it came from and when; nothing on it is a
  warning.
- **An assistant on every page.** A small twin in the corner takes tasks in plain words, plans your day, reads your
  signals and explains the page you're on, by text or voice. Requests are worked out on your device, and nothing you say
  is stored. You can hide it. Crisis words and emergencies such as chest pain are always handled first, here and in Twin
  secretary.
- **Watch, glasses and hologram-stand views.** A round watch face (also at #glance), a light-on-black view for
  see-through glasses, and four mirrored twins for a clear plastic pyramid. They run in a web browser; there is no watch
  or glasses app yet.
- **Metabolic test,** under Body. Add the data file or the report from a breath-by-breath (VO₂max) test: your VO₂max, two
  thresholds, training zones, resting calories, and the fat and carbohydrate you burn at any pulse. Tests stay on your
  device.
- **Breath lab,** under Life. Slow breathing by eye or by ear, eyes closed, or in time with other people by the clock;
  find the pace that suits you; simple breathing checks; and a short routine for big moments. It stays on your device.
  Breath holds are left out with heart disease, high blood pressure or pregnancy.

## New in 2.9.1 (build 104): a much faster first visit

Nothing on the pages changes. Myo now starts several times faster the first time you open it (or after your browser
has cleared its copy):

- **On a computer:** about 2 to 4 seconds, down from 5 to 8.
- **On a slower phone** (tested with a mid-range phone's speed on a 4G-like connection): about 8 to 11 seconds, down
  from 26 to 39.

Why it was slow: the app's code is split into more than 130 files, and the security rules on the public site stopped
browsers fetching them ahead of time, so they arrived one after another. The public site and the phone apps now load
the same code as a few larger files (five on the website), all fetched at once and named by their contents, so a new
version can't be mixed with parts of an old one. Each part still runs on its own, so a problem in one page can't stop
the rest of Myo from starting. The offline copy stores these files.

## New in 2.9.0 (build 103): master menus around the body, and Rhythm brains

- **Today, redesigned.** The 117 squares are gone. Six cards now sit around the 3D body: Body, Training and Life on the
  left, Myo, More and Find any page on the right. Each shows how many pages it holds and a live line (markers on
  target, sets done today, water today, your Myo Score). Each opens a master menu: every page in that module on the
  left, and the one you point at on the right with its live number, Open, its tabs and its sections. On a computer the
  menu opens beside its card; on narrower screens below it; on phones it's a sheet you tap into, with a Back button.
  The readouts sit in a row under the body, so the page is about half as long. Full keyboard support.
- **Rhythm brains, on Brain-inspired AI (web).** Computing with rhythm instead of trained weights: how it compares with
  deep learning and with the spiking brain on that page; a live walking rhythm made by four textbook neurons with no
  training (change the drive, pace and the link between the legs, trip a leg and watch it recover); the same rhythms
  in people, from deep-sleep delta to gamma, and evidence for stepping circuits in the human spinal cord; and one
  company building rhythm brains for robots, Artificial Brains, in its own figures. Myo isn't affiliated with it; its
  neurons run only on its own hardware, and the model on this page is Myo's own.

## New in 2.8.0 (build 102): menus for every module, master menus for the core modules, NeuroUnknown

- **A menu on every square.** Each square around the body on Today now opens a drop-down instead of jumping straight
  to the page: what the page is, its live number where it has one, an Open button, the page's tabs and its sections.
  Picking a tab opens the page on that tab; picking a section opens the page and scrolls to it. Arrow keys move
  between squares, and the menu works fully from the keyboard. On phones it slides up as a bottom sheet.
- **Master menus for the core modules.** A bar in the body column, above the figure, has one master drop-down each
  for Body, Training, Myo, Life and More. Every page in that module is listed on the left; the one you point at (or
  move to with the keyboard) shows its tabs and sections on the right. "Show only … squares" filters the squares
  around the body. On phones it's a sheet you drill into, with a Back button.
- **NeuroUnknown, a free 3D brain atlas.** Listed in the Education Library and suggested on Human body explorer,
  Brain recordings and Learn biology, with links to its 3D atlas: brain structures and systems with MRI slices,
  how EEG and brain scans see the brain, and exam-style questions. Built by the NeuroUnknown project and run by them;
  Myo links to it with credit, copies nothing from it and sends it nothing. For learning only.

## New in 2.7.0 (build 101): every page around your body, and the Merakinetics colours

- **Every page as a square around the 3D body.** The Today command center now lays every Myo page out as a square
  tile to the left and right of your body, grouped under Body, Training, Myo, Life and More. Each group is split
  across both sides so its squares sit level. Tap a square to open the page. A few squares show a live number:
  Myo Score, Health dashboard (readiness), Sleep, Heart, Biology (markers on target), Training (sets done) and Fuel
  (water today).
- **Filter by section.** Chips above the body show All or one section at a time, with a count on each. Switching
  doesn't reload the 3D body, and the choice is kept on this device.
- **The body stays in view.** On a computer, the body stays put while you scroll down the squares. The six readouts
  (Myo Score, Readiness, Hydration, Resting HR, Today's stack, Active cals) now sit in a row under the body and work
  as before. On phones and small windows the body comes first, then the squares, four across.
- **Holographic colour scheme.** A new optional look in Appearance (the palette button): Merakinetics teal on black,
  taken from the company's Holographic Runner image. A faint teal data grid and glow on near-black, in light and dark
  mode; light mode keeps the black field with pale teal cards. Every text and button colour passes the contrast
  checks. Clinical stays the default.

## New in 2.6.0 (build 100): find any structure in the 3D body

The 3D body on the Body page already let you switch systems on and off and tap a structure to see your results for it.
Three things it was missing:

- **Find a structure.** A search box over all 1,594 named structures in Myo's anatomy, by their proper names. Type
  "aorta", "femur" or "vagus" and pick from the list: Myo loads that system if it isn't showing, selects the
  structure and swings the camera to frame it. Arrow keys and Enter work, and each result says which system it
  belongs to.
- **Isolate.** On a selected structure, hide everything else so it stands alone, then bring the rest back.
- **Camera angles.** Front, left, right and back buttons, alongside the existing free rotation and reset.

The anatomy is the same BodyParts3D data Myo already uses (© DBCLS, CC BY-SA 2.1 Japan), so this adds no new
downloads: the names come from the index Myo already loads, and a structure's system is only fetched when you pick it.

## New in 2.5.0 (build 99): the Library, the Biomechanics lab and Emotions

- **Library** on the Education page: 20 of the best free science-learning tools on the web, in five groups (body and
  anatomy; brain and emotions; cells, molecules and medicines; movement and rehab; clinical skills), each with who it
  suits, whether it's free, and the Myo page it goes with. Among them: VisualizeBiology, SciSim, BioMed Explorer,
  Histology Guide, myPhysione, The Folded Mind, Neurosynth, the Allen Brain Map, AlphaFold, the Human Protein Atlas,
  Cellucid, OpenCap, Physiopedia, PEDro, Open Sim Lab, OcuLearning, WebPath, the Atlas of Emotions and the Art Emotions
  Map. Links only: Myo sends them nothing and isn't affiliated with them.
- **Biomechanics lab** (Training › Biomechanics lab, also from Motion Lab): open a motion-capture file, such as the
  kinematics OpenCap makes from smartphone video, or any OpenSim .mot or .sto file, or a table with a time column. Read
  on the device: every joint's range, a chart of up to three joints over time, and for paired joints the left-right
  symmetry index, largest gaps first. Angles in radians are converted; a sample walk shows how it works. Only a summary
  is kept if you save a trial. Sources: Delp 2007 (OpenSim), Uhlrich 2023 (OpenCap).
- **Emotions** (Life › Emotions): log an emotional episode as it happens (what set it off, the feeling and how strong,
  where you felt it, what you did and whether it helped), see your patterns over 30 days (which feelings, how strong,
  what helped, common triggers and times of day), learn the five widely studied emotion families in Myo's own words,
  and steer what happens next with methods that have evidence behind them (naming the feeling, rethinking the
  situation, changing the situation or your focus, calming the body, talking it through, and when to get help).
  The log stays on the device: never synced, never sent to Myo AI. Sources: Lieberman 2007, Gross 2003, Webb 2012,
  Cowen 2017.
- **AI in biology** gains the open models anyone can download for protein design and structure prediction
  (RFdiffusion3, ProteinMPNN, AlphaFold3, Chai-1, RoseTTAFold All-Atom, Boltz), and a worked example of the whole
  chain against the common-cold virus's protease, with why it isn't a cure: ruprintrivir, designed against that exact
  target, cut symptom scores by about a third in deliberate-infection trials but didn't stop people catching colds,
  and was dropped after natural colds (Hayden 2003, Patick 2006).
- Governance lists the emotion log and motion files among what never leaves the device; both are in Download my data.

## New in 2.4.0 (build 98): Education and Governance

Two new hub pages, also on the Intro page's "What Myo runs for you" grid and in the More menu:

- **Education.** Your progress in Learn biology (and Myo Academy for staff), four learning paths (for anyone, training
  and movement, clinicians and staff, organizations), every teaching page in this version, and how Myo keeps what it
  teaches honest: plain language, the PubMed studies cited on its pages, weekly retraction checks, graded evidence and
  honest labels on simulations and self-reflection tools.
- **Governance.** Read from your live settings: where each part of your data is kept right now (this device or your
  account, and what never leaves the device), download and delete, the keys that let systems add data. Who can do
  what (member, coach, clinician, admin; facility owners, managers and staff). The seven safety rules every page
  follows. How Myo AI is used (only when you ask, summary numbers only, inside the same safety rules). Evidence (cited
  studies, retraction checks, a person reviews before a rule changes). Accountability (version, public release notes,
  tests before every release and a daily live check, audit logs) and the privacy policy and terms.

Neither page stores anything; both read what Myo already holds.

## New in 2.3.0 (build 97): shared facility accounts, and a new introduction video

**Shared facility accounts.** Facility OS no longer has to live in one browser. On Setup › Facility account, a
signed-in member creates an account for their facility and becomes its owner; this device's equipment, members and
sessions are copied into it. Owners and managers add staff by the email of their Myo account:

- **Owner:** everything, including roles and deleting the facility. **Manager:** adds and removes staff, changes the
  setup. **Staff:** run the board, members, screens, sessions and incidents.
- Every device keeps a copy and syncs record by record: a change is sent at once (and queued if the device is
  offline), and other staff's changes arrive within 15 seconds while the page is open. A session started on the front
  desk computer shows its timer on the tablet by the cryo chamber. The banner says who you are and when it last synced.
- Staff can open any facility they belong to, or switch back to working on the device alone. Leaving, removing staff
  and deleting a facility are on the same card; staff changes are recorded in an audit log for owners and managers.
- The server checks every role and stamps every change with who made it and when; nobody can read another facility.
  Database: migration 20261219120000_facility_accounts.sql (supabase/FACILITY_ACCOUNTS.md), tested on PGlite. It must
  be applied with supabase\push-migrations.ps1; until it is, the card says accounts aren't switched on yet and
  Facility OS keeps working on each device.

**A new introduction video.** Re-recorded for Myo 2.3 with every page captured again:

- **Five voices.** Two hosts take turns by chapter, Myo speaks for itself (the opening, the twin secretary, its
  awareness, Ask Myo, the close), a member tells how they got started, and a club manager shows Facility OS. Captions
  show who is speaking, and the subtitles file marks each speaker.
- **Full HD.** The website now plays it at 1920 × 1080, with a lighter 720p copy for phones, data saver and slow
  connections, and a switch between them. Subtitles (WebVTT) and the transcript are next to it.
- New scenes: Get started, About you, the health dashboard, the design chart, After death, Facility OS and its safety
  screens; updated scenes for Today's live feedback, choice and control over your data, and Myo for organizations.

## New in 2.2.0 (build 96): Facility OS

Myo for the places people go for their health: hospitals and health systems, clinics, therapy and rehab centers,
wellness centers and spas, gyms and clubs, sports teams, longevity clinics and corporate wellness. A new staff page,
**Facility OS** (More › Facility OS, website only), with five tabs:

- **Setup.** The facility's kind, size, open hours, price per session and the recovery services it offers. The kind
  picks the Myo tools that fit (rehab: PT, exercises, form check, symmetry; hospitals: records, FHIR, report, case
  assessment; gyms: training, machines, facility planner; wellness: Performance tech, Recovery, scorecard) and a
  short list of what to have in place first (data-protection law, hyperbaric operator rules, cryotherapy staffing and
  oxygen monitoring, heat and cold limits, water treatment, an AED).
- **Recovery suite.** An equipment register for 12 modalities (hyperbaric, cryotherapy, cold plunge, sauna, infrared,
  contrast, red light, compression, percussion, float, PEMF, hot tub), each with cleaning and service dates and a
  session limit. A live board: start a session for a member, watch the timer against the limit, end it with energy
  and soreness before and after, optional heart rate and blood pressure, and notes.
- **Members.** A roster kept on this device and a 19-question safety screen. For each modality the member gets Clear,
  Staff check first, A clinician's OK first, or Not today, with the reasons. A session can't start without a current
  screen (every 90 days) or while a clinician's OK is missing; staff can record a clinician's written OK.
- **The member's own Myo.** A member creates an integration key in Integrations › API that can only add sessions (and
  vitals, if they choose) and gives it to the facility. Each session logged at the facility then goes straight into
  the member's Myo through the Ingest API and counts in their Recovery log. The member can revoke the key at any time;
  it can't read anything.
- **Integrations.** For each kind of facility, what connects today (member link, sessions and vitals in, FHIR R4,
  HL7 v2 and CSV in, SMART on FHIR record connect, FHIR export, signed webhooks, wearables, Bluetooth, Microsoft 365)
  and what doesn't yet (booking systems: planned; EHR write-back: not offered without vendor programs and a business
  associate agreement; shared facility accounts for several staff: planned). The exact JSON Myo posts is shown.
- **Reports.** Sessions, minutes and average before-and-after change by modality for 30 days, how busy each unit was
  over 7 days, screening status, a safety incident log, and CSV export of sessions, incidents and equipment.

A screening aid and an operations log, not a medical assessment. Facility records stay in the browser that holds them.

Also: Get started's organization rung lists Facility OS first for staff, and for members a link that opens
Integrations › API to create a key for their facility. The test runner now checks the screening rules, the exact
session payload, and that every session kind Facility OS sends is accepted by the Ingest API and filed by the app.

## New in 2.1.0 (build 95): Design chart, and After death

Two new pages. 2.1.0 ships together with 2.0.0 (Get started), which was not deployed on its own.

**Design chart** (Life › Design chart). A Human Design–style chart from your birth date, time and place: type,
strategy, authority, profile, definition, incarnation cross, the nine centers and 36 channels, a drawn chart, and all
26 activations with their I Ching hexagrams.

- Real astronomy underneath: the Sun, Moon, true lunar nodes and planets at birth and at the "design" moment (when the
  Sun stood 88° earlier), calculated on the device (js/ephem.js) and checked against NASA JPL Horizons: every body
  within 2.5 arcminutes from 1955 to 2026, the node within 8. A published chart is reproduced gate for gate in the
  test runner.
- Birth time in any time zone, past daylight-saving time included, from the browser's own time-zone database. The
  birthplace is a label only; nothing is looked up online. "I don't know my birth time" uses noon and marks what
  could differ; positions within a few arcminutes of a line edge are marked.
- Honest about what it is: a 1987 self-reflection system, not tested scientifically. Myo leaves out its claims about
  organs and health and never uses the chart in scores, plans, insights or Myo AI.
- Birth details stay on this device only (never synced), are in Download my data, and can be deleted from the page.

**After death** (More › After death). Care and dignity in six tabs:

- **The first hours:** expected and unexpected deaths, who confirms a death, what not to disturb, the legal steps in
  general terms, and the time-critical choices (organ, tissue and whole-body donation).
- **Caring for the body:** what happens in the first days, gentle care at home, keeping the body cool (and dry ice
  safety), embalming and home funerals, the FTC Funeral Rule, and the real infection risks against the myths (WHO,
  ICRC: bodies after disasters don't cause epidemics).
- **Options for the body:** burial, natural burial, cremation, water cremation, human composting, body donation and
  burial at sea.
- **Faith traditions:** twelve traditions (Islam, Judaism, Catholic, Orthodox and Protestant Christianity, Hinduism,
  Buddhism, Sikhism, the Bahá'í Faith, Jainism, Zoroastrianism, humanist and secular), each with timing, preparing
  the body, burial or cremation, embalming and post-mortem, and organ donation. Summaries of widely described
  practice, not religious rulings.
- **My wishes:** what should happen to your body, rites, donation, who to tell first, where your papers are, the
  ceremony, kept on this device only and printable.
- Doctor mode's "The body after death" card links here.

**Fixed: three buttons that ran another page's code.** Two pages had registered the same action name, so the
page loaded later silently took the button over:
- Recovery: "Add to today" on a recovery method did nothing (Health record's "Add" took it).
- Wearables: the Charts / Table switch under "Last 30 days" did nothing (StemWave's tabs took it).
- Myo Score: "Copy link" copied the biomarker scorecard's clinician list instead of your share link.
The test runner now fails any release where two files register the same action.

Also: the test runner now checks the ephemeris against stored JPL Horizons positions, the published chart, the
device-only privacy rules from 2.0.0, and that a mood-only check-in keeps the Myo Score a number.

## New in 2.0.0 (build 94): Get started, from simple to complex

A major revision of how people start with Myo and how they sign in. The first open now goes to a new **Get
started** page instead of the long introduction, and everything after it asks only for what each person needs.

**A ladder of ways to use Myo, simplest first.** Members pick a rung and can move up or down any time from Profile:

1. **Look around first.** The sample member, nothing asked, no sign-in.
2. **Just me, on this device.** No account and no email: what you enter stays in this browser.
3. **Me, on all my devices.** A one-time code by email (no password) and a private account that syncs.
4. **With my club, clinic or hospital.** For members, clients and patients of wellness clubs, gyms, clinics,
   hospitals and longevity programs, and for their staff. Members see how to bring a hospital record in (SMART on
   FHIR), share a summary and plan visits. Staff see their Myo role and the organization tools (Myo for
   organizations, the pilot kit, longevity consulting, case assessment, Myo Academy). One organization account
   that holds all of a club's or clinic's members is not in Myo yet: each member keeps their own Myo and chooses
   what to share.

**Setup in the order people think about it**, one step at a time, every step optional and skippable:

- **About you.** Every field is optional and says what Myo uses it for: a first name or nickname, age, sex for
  reference ranges (or "Not now"), height and weight in cm and kg or feet and pounds, goal and activity. Your
  calorie and protein targets appear as soon as you save.
- **Labs.** Four ways, simplest first: none yet, type a few (the ten results that move scores most), upload a
  report (read on this device), or connect a health record.
- **Medical records.** Nothing to add (marked reviewed), a quick list of conditions, medicines and allergies, the
  full history, or import from a health record. The medical ID updates as you go.
- **Add more when you need it.** A wearable or phone health, how you live, goals, care team, a full body check,
  and usage analytics (off unless turned on).
- **Done.** Your scores, what Myo has, where each part is kept, and the next rung up.

**Choice and control over where data lives.** On the account rungs, basic details, lab results and medical history
each have their own "Keep on this device only" switch. A part kept on the device is removed from every copy that
leaves it (the account sync and the Claude account copy) and comes back from this device when a synced copy
arrives. Medical history starts on the device only for anyone who sets up through Get started.

Also: the Intro page links to Get started instead of its old six-step list; the start page hands over to Get
started; Profile shows how you use Myo and where each part is kept; saving the profile now marks it as yours, so
pages that wait for real body numbers (body check, scorecard, twin) use them.

## New in 1.54.1 (build 93): live feedback when you enter data

Members told us that after they entered information, nothing on screen responded. Four causes, fixed here:

- **Your scores answer every save.** When a save moves your Myo Score or readiness, the message that confirms it says
  by how much ("Meal logged · Myo Score 62 → 65"), and the score chip in the header pulses and shows the change
  (+3 or −2) for a few seconds. Saves that don't change a score say what was saved, as before.
- **Mood check-ins no longer blank the Myo Score.** Mood and stress are each one tap. With only one of them entered
  for the day, the Life score couldn't be worked out and the Myo Score showed "—". A missing one now counts as the
  middle of the scale.
- **Today's meals count today.** The Fuel score used only the last three full days, so a meal logged today changed
  nothing until tomorrow. Today now counts too, against the share of your day's targets you'd have eaten by now
  (at least a third of them, so an early breakfast isn't marked down).
- **Readings you type in move readiness.** A resting pulse saved in the Health record (or the Full body check) and
  last night's sleep from the sleep diary or an imported file now feed readiness, as a ring or strap sync does. Your
  pulse baseline is your own average of the 30 days before. A night or day a ring or strap already measured keeps
  the wearable's numbers.

## New in 1.54.0 (build 92): Health dashboard

A new **Health dashboard** (Myo menu, hub and search; website and phone apps) puts your body today on one screen, from
the data Myo already holds. Every number says where and when it was measured. Not a medical device and not a diagnosis.

- **Your body today:** the twin hologram, lit where Myo has your data, with one number for each body system (brain and
  sleep, hormones, lungs, heart, muscles, metabolism, immune, kidneys, bone and nutrients). Tap one to jump to its panel.
- **Vitals:** latest heart rate, HRV against your baseline (with a 7-day line), blood pressure, blood oxygen, breathing
  rate and steps, from device readings, Health record vitals or your ring or strap's nights.
- **Training load:** six weeks of training volume from your Training log, and this week against your four-week
  average. The page says plainly that studies disagree on whether that ratio predicts injury.
- **Sleep:** last night's hours, the device's sleep score, and deep, REM and light sleep for each of the last seven
  nights, with a 7-hour line. It notes that consumer devices estimate stages with modest accuracy.
- **Glucose:** a day of glucose sensor readings imported in Connect: average, variability (CV), time in 70–140 and
  70–180 mg/dL. With no sensor, your lab fasting glucose and HbA1c.
- **Biomarker trends:** apoB, hs-CRP, HbA1c, vitamin D, testosterone and cortisol across your lab tests.
- **Readiness:** Myo's readiness score broken into what moved it (HRV, resting heart rate, sleep hours, sleep score).
- **What stands out:** plain rules over your own numbers, each with its source and a link. Nothing goes to Myo AI
  unless you open it and ask.
- **Show example data:** fills empty panels with values marked "example", so you can see what each panel does before a
  device is connected. Example data is never saved or sent.

Values outside the range Myo plans around show the same neutral "plans paused" wording as everywhere else, with no
urgent cards. The page stores nothing of its own. Charts use colours checked for colour-blind readers, and every chart
has its numbers in a table. Eight cited studies (PubMed).

## New in 1.53.1 (build 91): fixes from the new test runner

A new test runner (kept with the source, not part of the app) now checks every page, the safety rules and both builds
before each release. Its first run found three problems, fixed here:

- **Training pauses after surgery.** While you are recovering from surgery (the 42 days after the date you recorded,
  or until you record that your surgical team has cleared you), the Training page shows "Hard training paused" and
  never steps a weight up, whatever the reps say. Follow the rehab your team sets. Exercise recommendations and the
  Twin secretary already paused; the session logger now matches them.
- **Brain-computer interfaces, Roadmap:** the long-term step no longer describes a "Myo implant program". Myo makes no
  implant: the last step is now ear EEG from the needle-free Myo Chip's dock behind the ear, a concept that senses
  only, and implanted BCIs stay with their licensed makers.
- **Athlete builder:** the capacity chart's longest label ("Strength : weight") was cut off at the left edge on phone
  screens. The chart now leaves room for its labels.

## New in 1.53.0 (build 90): Longevity consulting

A new page for the people who run longevity clinics, deep-health diagnostic programs, concierge practices and wellness
operators: Myo as a consulting tool for what they offer and how they run it. Find it under More, on the hub, in Find
and from Myo for organizations. Web only. No company is named, endorsed or partnered with.

- **Program audit.** Tick what a program offers from 32 tests and assessments in six groups (core measures, risk
  refiners, function and fitness, imaging, genes and aging clocks, and tests that are often sold but weakly
  supported), plus the 27 services graded on Performance tech. Each gets an evidence grade (guideline-backed, useful
  in context, research grade or not supported), what it can and can't tell, what it takes to run (clinician order,
  certified lab, consent, radiation, incidental findings) and a better-supported swap where the evidence is weak. The
  audit lists the guideline-backed measures the program leaves out (ApoB or non-HDL cholesterol, Lp(a) once, HbA1c,
  blood pressure, kidney check, fitness, strength and guideline cancer screening). Copy it or download it as Word.
  Sources: US Preventive Services Task Force, ACC/AHA, KDIGO, the European Atherosclerosis Society, ACMG, the American
  College of Medical Toxicology, EAACI, the FDA and the American College of Radiology, with PubMed links.
- **Member journey.** Eight stages from enquiry to the 12-month re-test, each with who does it, a time target, what to
  write down, the risk when it's skipped and the Myo pages that carry it, plus 14 operating must-haves (clinician of
  record, certified labs, critical results, incidental findings, genetic consent, privacy, claims review, refunds,
  outcomes). Tick what is in place; download the playbook as Word.
- **Outcomes.** The operational and health measures that show a program works, and a cohort check: load a
  de-identified CSV of before and after values and see the mean change with a 90% bootstrap interval, the share who
  improved, a verdict (fewer than 10 members is "too few to say") and the caveats (no comparison group, regression to
  the mean, drop-outs, same lab). Files with names, emails, birth dates or record numbers are refused. A made-up
  example is built in.
- **Claims check.** Paste marketing copy; on-device rules flag disease, aging, early-detection, statistic, proof,
  absolute, detox, testimonial, genetic, completeness and knocking-standard-care claims, each with why and safer
  wording, following the FTC's Health Products Compliance Guidance. Not legal advice.
- **Economics.** Price, test and staff costs, payment fees, Myo cost, membership and retention give contribution per
  member, margin, break-even and 12-month value. Arithmetic, not financial advice.
- **Work with Myo.** What Myo offers longevity companies (available now, ready to pilot, in design), what it won't do
  (diagnose, order tests, sell or recommend treatments, endorse clinics, sign a BAA yet), and a request that is copied,
  or emailed once an inbox is set.
- **Privacy.** Ticks, inputs and the request draft stay on the device (myo-consult, in the data export). Pasted copy and
  cohort files are read in memory and never saved. Never sent to Myo AI.
- **Data restore fix.** Restoring a Myo data file now also brings back Performance tech and Twin secretary settings,
  which were exported but not read back.

## New in 1.52.1 (build 89): the complete introduction video

- **Every page in the introduction.** The video on the Intro page and the start page now walks through every page on the public site, not 48 of them. Seventeen new montage scenes show related pages side by side (the body atlas and explorer, a page for every body system, scans and rehab, movement, mind and habits, food, the rest of life, cycles and pregnancy, devices, how Myo thinks, the frontier labs, medicines and supplements, and the pages for gyms, providers and testers), each with its own narration and captions.
- **Up to date for 1.52.** Every screen was captured again from this build, so the pages look as they do now. The Performance tech scene shows the center services graded in 1.52.0 and the menu grader.
- **About 15 minutes**, with captions built into the picture and a full transcript. The Intro page and the start page say so. Live ultrasound, the Doppler monitor and X-ray Mirror are not in the video, as they are not on the public site.
- **Pregnancy page wording.** Where the live ultrasound viewer is left out (the website and the phone apps), the page description no longer mentions it.

## New in 1.52.0 (build 88): recovery center services, graded

- **Eight services added to Performance tech**, now 27 technologies, each with what it is, what the evidence says, a
  grade, who should ask a doctor first, a home alternative and sources:
  - **Far-infrared sauna** (limited evidence): a randomised trial helped people with advanced heart failure under
    medical care; far less research in healthy people than traditional sauna, which now has its own entry and sources.
  - **Molecular hydrogen**, inhaled or in water, including in a sauna (limited evidence): no effect on endurance or
    strength in a 27-study meta-analysis, small effects on jump power, effort and lactate. Flammable gas: certified
    equipment only.
  - **Sound sessions**: tuning forks, sound baths and binaural beats (limited evidence for calm and anxiety; claims
    of "retuning" the nervous system have no trials).
  - **HRV scan** (good evidence as a trend measure): one reading means little; scans that read organ health from a
    few minutes of HRV are not validated.
  - **Not supported**: IV vitamin and hydration drips (no benefit over food for people who can eat and drink; real
    risks), ozonated water and ozone therapy (the FDA calls ozone a toxic gas with no known medical use), the
    multiwave oscillator (no trials), and EMF-free rooms and shielding (harmless, no shown benefit).
  - **Hyperbaric oxygen** now covers soft and hard chambers, with the FDA's safety notice about injuries and fires.
  - **Cold plunge** is named the way centers list it.
- **Grade a center's menu** (Choosing a center tab): tick what a center offers and Myo sorts it into good evidence,
  limited evidence (try it and track it) and not supported, with a doctor-first note from your safety answers. The
  ticks stay on this device, are in Download my data and are listed on the privacy page; Myo AI does not get them.
- **Two new questions to ask a center**: who orders and gives IV drips, and who runs the hyperbaric chamber under
  which fire-safety rules.
- 18 new sources: 14 studies linked to PubMed (Myo now cites 220 studies, checked weekly for retractions) and four
  official FDA, EPA and WHO pages. No center, brand or company is named.

## New in 1.51.1 (build 87): the introduction video

No new pages. The demo video is recorded again for Myo 1.51 and now plays on the Intro page too.

- **A new 10-minute introduction.** Recorded 12 December 2026 with the sample member: why Myo, Today, the Myo hub, Life OS, the Twin secretary with its dashboard and Awareness tab, the health record, labs and DNA, the 3D body and twin, body scans and checks, Doctor mode, training, recovery and mind, food and life, sensors and the needle-free Myo Chip, insights, the self-learning engine and live learning, Myo AI, emergency and care, Myo for organizations, and your data rights. Captions are built into the picture and the transcript is a text file.
- **On the Intro page.** A Watch the introduction button in the opening section and the video right under it. In the phone apps, which carry no video, the section links to the video on the Myo website.
- **The start page** plays the same new video.
- **Left out on purpose.** The November video showed live ultrasound and the Doppler monitor, which are out of the public site until a regulatory review, an urgent warning that Myo no longer shows, and the old chip design. None of those are in the new video.
- **The Myo Chip, everywhere.** A few pages still described a planned Myo implant from before the chip became needle-free. The Neuromotor lab tab is now Sensing and Myo Chip, and its card shows the skin-worn chip and which dock reads what. The Myo hub, Brain recordings and System pages say needle-free too. Implants made by others, such as pacemakers, cochlear implants and trial brain interfaces, are still named where they matter.
- **Wording.** The Intro page no longer says Myo flags dangerous results. It says what Myo does now: a result outside the range Myo plans around pauses the plan for that marker, in neutral words.

## New in 1.51 (build 86): twin dashboard, needle-free Myo Chip, the open brain model

Built on the Twin secretary. No new pages: the Twin secretary, Myo chip and Brain recordings pages grow.

- **Dashboard view of your twin.** A Dashboard switch on the Twin secretary stage puts every data point Myo holds around your hologram: lab results, body measures, DNA variants and gut triggers, each tied to the body system it belongs to. Twelve cards sit round the figure with lines to where they belong; the full list, with search, sits beside it. Filter by source (Labs, Body, DNA) and by Optimal, Opportunity or Plans paused; pause the motion, reset, and show or hide the Myo Chip docks. Your Myo Score sits at the top, labelled a wellness summary, not a diagnosis. On phones the figure shows the docks and the list follows below. "Show my dashboard" or "my genes" opens it.
- **Awareness tab.** What your twin senses about you (ten sources, each live, example, not syncing, missing or concept), where its attention is and why, how sure it is for each body system (by how much of your own data it has, not how healthy you are), and what it can't know yet. It answers "Are you conscious?" plainly: no. Myo has no feelings, experiences or wants; awareness here means a running model of itself, and it can't change its own safety rules.
- **The Myo Chip is now needle-free.** A design concept, not a product: one sealed core about the size of a coin that clicks into soft docks on the chest, behind the ear, on a limb and on the belly. No needle, insertion or injection, ever. A new Design tab shows the four docks with every signal graded by evidence, what the chip can't sense (blood labs, glucose, blood pressure, DNA, imaging, with the pages that cover them), and how it compares with other kinds of sensor, without brand names. Hardware, safety standards and the road map now follow skin-worn device rules. Squares on the twin dashboard mark where the docks would sit.
- **Brain recordings: the open release.** The One model tab adds what the 2026 open brain model released: five sizes, what it expects from each kind of device, and its licences. Its code is MIT; its trained weights are for non-commercial use only, so Myo does not run or ship them. A three-step study path follows.
- **Model-ready EEG.** Your file now checks whether a recording fits that model's EEG input (named electrodes, sample rate, eight-second windows, tokens per window) and can prepare it on this device: filtered, brought to 200 samples a second, scaled per channel and cut into windows, saved as one NumPy file to your downloads with the electrode names and settings. Nothing is uploaded or kept in Myo. For research and study, not diagnosis.
- **Twin awareness reads brain recordings.** Saved EEG summaries count as a source your twin senses, on this device only; they still never go to Myo AI.

## New in 1.50 (build 85): Twin secretary

Your digital twin as a hologram that runs your day. On the Myo menu after Myo hub, on the hub, and in Find ("twin secretary", "hologram", "plan my day", "remind me"). In the phone apps too.

- **The hologram.** A gender-neutral glass figure drawn from your twin in the Myokinetics OS style: the five-arc dial, nerve-tree light, a projector ring and a slow scan. Nine body-system layers (brain, sleep and nerves; heart and blood vessels; lungs and fitness; muscle; bone and nutrients; metabolism, gut and liver; hormones; immune system; kidneys) light up where Myo has your data. Tap a layer to see what your twin reads there and open it. The light shows where Myo has data, never good or bad, and never an alarm. No sex-specific anatomy and no reproductive organs.
- **Your briefing.** One line per thing worth knowing today, from six desks: body and recovery (readiness, what your twin is missing), coaching (protocol, today's session, protein), life management (tasks, bills coming round, habits, goals), health and care (this week's appointments, check-ups due, refills), education (Learn biology, Myo Academy) and mind (mood, practice). Read it, or press **Read my day aloud**.
- **Ask, by typing or talking.** Understood on your device and sent to the page that owns it:
  - "Add call the dentist Friday at 3pm", "remind me to renew my passport tomorrow", "pay rent on the 1st of every month $1,200": a task in the Life manager, with the date, repeat and amount read from your words.
  - "Plan my day", "what's this week", "coach me", "teach me something", "my goals", "any overdue bills", "when is my next appointment", "how is my sleep", "I feel stressed".
  - Anything else gets an **Ask Myo AI** button, which hands the question to Myo AI coach under its usual summary-only rules. Nothing goes to Myo AI unless you tap it.
- **Safety.** Questions about medicines, supplements or doses get no advice and point to your prescriber or pharmacist; money questions get no financial advice. Words about self-harm bring up 988 and your local emergency number; a call for help opens Emergency. After surgery, hard training stays paused until your surgical team clears you.
- **Desks, Week and settings.** Desks shows what the twin looks after and every page behind each desk. Week lists the next seven days from Care and calendar with one calendar file. Settings: your twin's name, which desks are in your briefing, whether typed replies are read aloud, and a still hologram for less motion (it also stays still when your device asks for reduced motion).
- **Privacy.** Only those settings are stored, on this device (in Download my data, removed by Delete my data). The conversation lasts one visit and is never stored or sent. Speech is turned into words by your browser's speech service or by Claude; Myo keeps only the words.
- **Life manager.** Two small additions the twin uses: adding a task from plain words, and the top three open tasks.

## New in 1.49 (build 84): regulatory changes

Three changes the regulatory consultant in the launch plan flagged as where Myo came closest to a medical device (launch plan items r0c, r0d and r0e). They follow FDA's January 2026 general wellness guidance, which leaves out alerts that prompt clinical action and diagnostic thresholds.

- **No more urgent cards set off by a reading (r0c).** Myo no longer shows "get care now" cards when an oxygen, blood pressure, temperature, heart rate or breathing reading crosses a number. That applies to the Live body scan, Bluetooth cuffs and oximeters, Live sensors, Full body check, the Heart page and the Lungs and Immunity areas.
  - Pages that show readings now carry one plain note instead, the same whatever the value: readings are for wellness, not diagnosis; a healthcare professional can help you understand them; in an emergency call 911 or your local emergency number. Bluetooth blood pressure and oxygen readings get a short version of it.
  - **Plans paused, not red flags.** When a lab value or vital is outside the range Myo plans around, Myo still stops building plans for that marker, but it says so in neutral words: "Plans paused", with no diagnosis, no condition named and no urgency. This changes Today, Full body check, Care's visit sheet, the printed report, the hub and the Biology labels. Myo AI is told to mention a pause once, point to a healthcare professional and 911, and not interpret the value.
  - Lists of symptoms that need help (chest pain, trouble breathing, fainting) stay as they were, because they don't depend on a reading.
  - The terms text says the same.
- **The DNA medicines card is gone (r0d).** Myo no longer reads medicine genes from a DNA file, on the website or in the phone apps. The seven medicine genes (CYP2C19, CYP2C9, VKORC1, SLCO1B1, DPYD, TPMT and NUDT15) are no longer kept from the file, so the DNA plan now reads 42 variants instead of 53. A "Medicines and your genes" card on How it works, and the answer to medicine questions in Ask, explain that raw DNA files often get these genes wrong, point to a prescriber or pharmacist for a clinical pharmacogenomic test, and link FDA's Table of Pharmacogenetic Associations. The DNA plan shows nine areas.
- **Heart, Doppler and ultrasound (r0e).**
  - **Live ultrasound** is left out of every hosted build (website and phone apps) until a regulatory review. It showed and measured images from a medical scanner. The Pregnancy page and Blood flow hide their ultrasound viewers with it.
  - **The Doppler monitor tab** on Blood flow is left out of every hosted build for the same reason: it worked out velocity and resistance indices from a pocket Doppler's sound. Blood flow keeps Circulation, Perfusion and the pointer to Doppler images in Imaging. The Doppler and ultrasound rows in Integrations and Full body check are hidden too.
  - **Heart** stays: it teaches, and shows your own numbers without analysing any device signal. Its ECG is now titled "A teaching ECG built from your numbers", and it says it isn't a recording of your heart.
  - The build tool has a new list of pages left out of every hosted build until reviewed, and an `-IncludeUnreviewed` switch for a private review build only.

## New in 1.48 (build 83): check-up reminders

- **Check-ups in Care and calendar.** A new card on the Upcoming tab for dental check-ups, eye exams and hearing tests: when you last had each, when the next is due, and whether it's booked. **Book it** opens a new appointment with the reason filled in; once a future appointment mentions it (dentist, optician, audiologist and so on) the card shows "Booked" with the date. **Had it today** logs the exam on its body page and moves the next due date.
  - Due and overdue exams appear in the Next 4 months calendar and in "Add all to my calendar", so a phone calendar reminds you. Overdue ones show on today's date. The Care status on the hub says when a check-up is due.
  - **Intervals.** Dental: what your dentist sets on Teeth and mouth (every year until you set it). Eye exams: every 2 years from 18 to 64 and every year from 65 (American Optometric Association), every year with diabetes in your record (American Diabetes Association). Hearing: about every 10 years to 50, then every 3 years (American Speech-Language-Hearing Association), labelled a suggestion because the US Preventive Services Task Force finds too little evidence for routine screening without symptoms. A home hearing check that finds a change makes a hearing test due now.
  - **Eyes, ears and senses** now shows the next eye exam and hearing test due, with settings to use your own clinician's interval.
  - Dates from another year now show the year.
  - These dates are worked out on this device from the body areas and are never sent to Myo AI.

## New in 1.47 (build 82): Performance tech

- **Performance tech** (Training menu, after the gym designer; in the phone apps too). For members who use, or are thinking about, a recovery and performance center, a gym's smart machines or devices at home. No brand, center or company is named, ranked or endorsed.
  - **Your plan.** A 2-minute quiz: up to three goals (recover faster, less soreness, sleep and calm, fitness or strength in less time, mobility and balance, focus, body composition, healthy aging), time a week, where you can go (home, a gym or a center) and a budget. The safety questions are shared with Recovery and add implanted devices, clots, recent fractures or joint surgery, eye surgery and lung problems. Free foundations come first (sleep, strength, moving, food, daylight). Then up to five technologies ranked by how well they fit your goals and how strong the evidence is, with dose, cost and a home option; what was left out and why (a doctor's OK first, over budget or time, or needs a gym or center); and what to skip. Readiness under 60 ranks recovery higher, 50 and over ranks muscle, bone and balance higher, and hard training is paused while you recover from surgery. **Add to my protocol** puts up to four on Today.
  - **Technologies.** 19 in five groups: train (adaptive resistance machines, short-sprint bikes, vibration plates, breathing trainers, altitude breathing, guided balance trainers), recover (massage, compression, red light, cold, sauna, PEMF, mild hyperbaric), brain (HRV biofeedback, EEG neurofeedback), measure (bioimpedance body scans) and not supported (humidified-air "signal" devices, "cell recharge" devices, multi-sense pods). Each has an evidence grade, what the studies found, dose, who should ask a doctor first, rough cost, a home option and PubMed sources.
  - **Does it work for you.** Log sessions with minutes, energy and soreness before and after. Myo compares the morning after session days with your other mornings (HRV, resting heart rate, sleep quality) over 90 days, with a 90% interval, once there are 4 session days and 8 other days. A change counts as clear only when it is unlikely to be chance and at least moderate. Each technology can be opened as a full check in Insights' "Does it work?".
  - **Choosing a center.** Eight questions to ask before signing up (staff, health screening, evidence, scans, data, cleaning, contract, first aid), what a body scan can and can't tell you, and a cost-per-visit calculator (arithmetic, not financial advice).
  - 19 studies, each linked to PubMed and added to the weekly retraction check. Honest about the weak spots: sham-controlled neurofeedback trials found no benefit over sham, vibration plates help leg strength and spine density but not proven falls, and mild hyperbaric chambers have no good evidence for wellness.
  - Stays on this device (in Download my data, removed by Delete my data). **Myo AI** gets the goals, the plan's technology names, session counts for 14 days and the verdicts, never notes.
- **Phone top bar.** On phones 400 px wide or narrower, the account button no longer sits past the edge of the screen.

## New in 1.46 (build 81): Life OS, teeth and mouth

- **Life OS** (Myo menu, right after the Myo hub; in the phone apps too). One view of everything Myo looks after, built on the pages that already exist. It stores nothing of its own.
  - **Your OS.** The loop Myo runs every day: inputs (sensors, wearables, scans, results, logs), your record, learning (the self-learning engine and live learning), the safety rules, plans and care, and what you do, which becomes the next input. Each part shows its live status and links to its pages. The next best step is the most important system with no data yet.
  - **Cell to corpse.** Every stage of life from fertilisation to after death, from the Atlas: what the body does at each stage, what Myo manages at that stage with links, and a "You are here" marker from your age. End of life shows your planning-ahead checklist from the Atlas; after death links to Doctor mode and to exporting or deleting your data.
  - **Every system.** 13 body systems (the Atlas's 12 plus teeth and mouth) and 16 parts of life, each with your own status. Then the 11 sectors the Global Wellness Institute uses to measure the wellness economy, each mapped to Myo honestly: 6 are in Myo, 3 partly, and 2 (thermal springs, wellness tourism) would only come through partners.
  - **How it learns.** The three ways Myo learns (from you each day, from new research, from your own experiments), the blind spots ranked by Myo's own judgement of how much each matters, and what "self-learning" does and doesn't mean: no learning from other members yet, no claim to be the best, safety rules it cannot change, and no diagnosis.
- **Teeth and mouth** (Body menu, after Kidneys; also linked from the digestive card on Whole you). The one body area that had no page.
  - Dental check-ups with the next due date from the interval your dentist sets (3 to 24 months), cleanings, and a daily routine log (brushed twice, cleaned between teeth, fluoride toothpaste, sugar at mealtimes).
  - Symptoms with what to do: bleeding gums, toothache, sensitive teeth, dry mouth, mouth ulcers, a loose tooth, facial swelling and a knocked-out tooth. Swelling that spreads or affects breathing and a knocked-out adult tooth show urgent steps.
  - Guides on gum disease, decay, dry mouth, mouth cancer signs and check-up intervals, with sources from the WHO, NIDCR, the NHS and NICE.
  - Like the other body and life areas, it stays on this device and is never sent to Myo AI.
- **Myo AI** gets the Life OS summary only: stage of life, how many systems have data, the names of the top three blind spots and how many planning-ahead items are ticked.

## New in 1.45 (build 80): Microsoft 365 files, partners and marketplaces

- **Microsoft 365 files** (More menu, after Integrations; in the phone apps too). Myo writes Excel, Word, PowerPoint and Outlook files itself, on the device, in the open Office format.
- **Excel workbook.** Every lab result with its date, normal range, optimal range and status, plus vital signs, training, sleep, meals, health history, appointments and the care team, one sheet each, with the header row frozen and filters on.
- **Word health summary.** An editable summary for a clinician: scores, latest results with normal ranges, results to talk about, vital signs, medicines, conditions and allergies, today's plan, what's coming up, your questions and space for notes.
- **PowerPoint deck.** Six slides in Myo's colours: title, scores, results to talk about, vital signs, today's plan, and questions and next steps.
- **Outlook.** Upcoming appointments, screenings and follow-ups as a calendar file (.ics), and the care team as contacts (.vcf, or Outlook's own CSV layout).
- **Import.** Lab results and vital signs from Excel (.xlsx), CSV and Word (.docx), in rows (date, test, value, unit) or columns (Date, Weight (kg), Resting HR). Every row shows where it goes, or why it can't: unknown name, wrong unit, an impossible value or a future date. Blood pressure written as 128/82 splits into two readings, and a date found in a Word letter is used for its results. Appointments come in from .ics files (Myo ticks the health ones from the last 30 days onward) and contacts from .vcf or Outlook CSV, without duplicates. Nothing is saved until you press Import.
- **Privacy.** Files are made and read on the device and never uploaded. Mind entries, genetic data and brain recordings never go into a file.
- **Not built yet.** Saving straight to OneDrive or reading an Outlook calendar needs Myo registered in Microsoft Entra, then each member's Microsoft sign-in. Old .xls and .doc files need saving as .xlsx or .docx first.
- **Partners and marketplaces** (More menu, after Myo for organizations; web only).
  - **Listings.** Eleven outside marketplaces and partner programs: Apple App Store, Google Play, Epic Showroom, the Oracle Health marketplace, athenahealth Marketplace, SMART App Gallery, Microsoft Marketplace, AWS Marketplace, Google Cloud Marketplace, Salesforce AppExchange and the Mindbody developer program. Each shows who buys there, the published cost, what it takes, what this build already has (checked live), and the next step.
  - **Listing kit.** The facts a listing form asks for, filled in from the build (version, description, web addresses, privacy policy, for health-record galleries the FHIR version, sign-in return address and scopes, and the data-use statement), with what isn't ready. Copy it, or download it as Word.
  - **Marketplaces.** Eight marketplaces Myo could run for partners (lab testing, devices, clinicians and coaches, gyms and recovery, food, workplace and health-plan programs, research, gear), each with the need it meets worked out from the member's own data on the device, how partners connect, a proposed money model and the standard a partner must meet.
  - **Partner program.** Three tiers (Listed, Connected, Clinical), the rules every partner agrees to (the member chooses what is shared, no data selling, no paid placement, Myo sets the evidence grade, no prescription medicines), and an application that is copied, or emailed once a partner inbox is set.
  - **Plan.** Every listing and marketplace ranked by reach, readiness, cost and speed, with weights you set, and the next three steps. No partnership or listing exists yet, and the page says so.
- **Myo AI** gets counts only: files exported and imported, listings tracked and the top-ranked step.

## New in 1.44 (build 79): Live body scan

- **Live body scan** (Body menu, after Full body check; web only). Myo finds every input the device has (camera, microphone, motion sensors, Bluetooth, touch and your record) and runs a guided live scan of about eight minutes, one station at a time, all on the device.
- **Face (camera, 45 s).** Heart rate from the tiny colour changes the pulse makes in facial skin (the POS method), and breathing rate from the slow rise and fall of the same signal, with a live signal-quality meter. A reading only counts once the signal is clean enough.
- **Stand still and Hand out (motion sensors).** Body sway with the phone held to the chest, and hand steadiness with the arm held out: tremor size and its rhythm in hertz.
- **Taps and reaction (touch).** Alternating taps in 10 seconds, then five reaction trials (the middle one counts; tapping early restarts the trial).
- **Voice (microphone).** How long a steady "ahh" lasts after a deep breath (maximum phonation time) and how steady it is.
- **Devices (Bluetooth).** Blood pressure, blood oxygen, weight, temperature, heart rate and HRV from standard Bluetooth health devices; saved device readings also go into your vitals.
- **Skin (camera).** Photos of skin spots by body region, with width and a five-question ABCDE self-check, kept only on this device to compare the same spot over time. Myo never judges a photo; a spot you mark as changing gets a note to see a dermatologist.
- **Body systems, live.** Eight systems (heart and circulation, breathing, brain and nerves, muscles and balance, skin, blood and metabolism, body composition, temperature) fill in as readings arrive, with published adult ranges where they exist, readings from your record, and what only a clinic can check. Very low oxygen, very high blood pressure and high fever show what to do and link to Emergency.
- **History.** Saved scans in a table with the last and previous reading, a trend line and the reference for each.
- **Demo signal.** Runs the same pipeline on a synthetic face, motion and voice signal; it is never saved.
- **Limits.** No phone can read every function of the body. Camera and motion readings are wellness estimates, not diagnoses; Myo doesn't detect heart rhythm problems. Video and sound are processed in memory and never stored or sent; numbers are saved only when you press Save. Left out of the app-store builds, like the face scan.
- **Fixed.** Two rows added to the privacy page in 1.43 were missing their "Why" column.

## New in 1.43 (build 78): Live learning, Myo for organizations

- **Live learning** (Myo menu, after Self-learning engine). While Myo is open it keeps reading public sources on a schedule and matches what it finds to you on this device: new peer-reviewed studies into the research library every day (each topic keeps its 9 strongest and 3 newest studies, 240 at most), a weekly retraction check of the library and of all 189 studies Myo's pages cite, new trials every two days (ClinicalTrials.gov, recruiting or about to, with who runs them, company or not), medicine, food and device recalls every day (openFDA), and heart, brain, sleep and sensor device clearances weekly. Preprints are off by default.
- **Matched on the device.** Recalls are checked against your medicines, your wearables (only when the maker is the recalling firm) and devices you type; your list is never sent, only date ranges and topic words. A match says "may involve" and the lot on your pack decides: "I've checked my pack" or "Ask my pharmacist" (added to Care). A match also shows on Today and on Medicines.
- **Rules are reviewed, never changed by themselves.** Strong new evidence on a topic flags the rules it touches in Evidence review for a person to check. Retracted studies leave the library and are listed.
- **What changed.** A 30-day chart of what Myo found and kept, the library's state and a log of every check. Checks pause when you're offline, on Data Saver or when Myo is hidden, and catch up the next time Myo opens.
- **Myo for organizations** (More menu, after Integrations). Eleven markets that could adopt Myo (app stores, clinics, EHR app galleries, health plans, employers, gyms and coaches, teams, elder care, research, device makers, labs and pharmacies), with what Myo gives each today, the gate to get in (for example: Epic's Connection Hub listing needs a live connection at one Epic customer and costs $500 a year per product), status and the next step. Nothing is sold to organizations yet and no partnership is claimed.
- **Standards readiness.** Twelve standards with their status in this build: FHIR R4 in and out, SMART on FHIR patient sign-in, HL7 v2 lab results, the Ingest API and phone health are ready; the clinician launch, US Core validation, Bulk FHIR, CDS Hooks, a business associate agreement and a security questionnaire pack are not.
- **Connect a health record.** SMART on FHIR sign-in at a health system (public client with PKCE). Results, conditions, current medicines, allergies, vaccines and procedures come straight to this device, and you choose what to add; items already in your Health record are skipped and an older result never replaces a newer value. The sign-in key stays in the tab's memory and is thrown away after reading; your name, address and ID numbers are never requested. Works now with the public SMART test server (made-up patients); each real health system needs Myo's client ID registered first. Web only for now: the phone app needs its own sign-in return link.
- **FHIR export.** Download your Health record as a FHIR R4 file with LOINC codes, no name or identifiers, for any clinic or app that reads FHIR. Mind data, genetic data and brain recordings are never included.
- **Pilot kit.** What an organization gets in a pilot, how member data is handled and what a pilot asks of them, with "Ask about a pilot".
- **Connected.** Both pages keep their data on this device, are in Download my data and are removed by Delete my data. Myo AI receives counts only.

## New in 1.42 (build 77): Self-learning engine, Digestion lab, Eating out, Weight-loss medicine support, Whole-body scans

- **Self-learning engine** (Myo menu, after Learning model). How Myo trains itself, in a loop that runs every day: collect, curate, learn, decide, measure.
- **Forecasts it scores.** For HRV, resting heart rate, sleep, readiness, mood, stress and steps, seven simple forecasters (a population guess, your normal, yesterday, last week, the same weekday, the trend and a linked signal) predict tomorrow. Each day's real number re-weights them by their recent errors, and the blend is scored walk-forward against the population guess. On the 60-day example member the error was 65% smaller for resting heart rate and 16% smaller for HRV; sleep and stress were about 5% worse and are labelled "still learning". A learning curve with hover shows the gap over time.
- **The best next test.** Optimize levers ranked by Thompson sampling: a belief per lever that starts from its evidence grade and moves with each of your own experiment results, re-drawn each day so Myo keeps exploring. It uses Optimize's safety gates (no calorie deficit when underweight or with an eating-disorder history, training paused after surgery, nothing suggested while a red flag needs medical attention). With no goals set it ranks for healthspan.
- **Research library.** Myo reads Europe PMC (run by EMBL-EBI) for ten health topics, the most-cited and newest meta-analyses, reviews, trials and guidelines, drops retracted, animal-only, non-English and short-abstract papers, grades each A to C, removes duplicates, keeps a balanced 12 per topic and pulls two highlight sentences from each abstract. About 120 studies in under a minute, refreshed weekly. Only topic words are sent, never your numbers; topics from your record only if you turn that on.
- **Ask the research.** Search the library or Europe PMC; results are re-ranked by evidence grade, recency and citations, with the matching sentences shown.
- **Open model card.** What the engine learns from, how it decides, its scores and its limits, with a download of everything it uses. Learning shared across members is in design and off; nothing is sent.
- **Digestion lab** (Life menu, after Food). Log meals (Myo spots the seven FODMAP groups, with whole-word matching so pineapple isn't apple and lactose-free milk isn't lactose), gut symptoms, stool form and breath hydrogen and methane readings, typed or imported from a CSV. A safety check (bleeding, weight loss, night symptoms, new symptoms at 50 or older, family history, fever, anaemia, eating disorders, pregnancy, coeliac testing first) comes before the lower-FODMAP phase. Three phases (baseline, lower FODMAP, bring back, then your own diet) and three-day food challenges with breath readings at 0 to 180 minutes, one amount a day, build a tolerance map. 15 sources. Gut symptoms appear in Insights and "Does it work?". The Gut and digestion body page links to it.
- **Eating out** (Life menu, after Digestion lab). Good orders in 16 cuisines ranked for your goals (more protein, lighter, gut-friendly, less salt, plant-based) and your Digestion lab triggers, and a menu checker: paste a menu and each dish is scored on the device from its words (best fits, think twice, and how many were in between). Menus are never stored or sent. Myo never orders.
- **Weight-loss medicine support** (More menu, after Medicines; web only). For a GLP-1 medicine a clinician has already prescribed: a protein aim from a healthy reference weight, strength sessions (paused after surgery), a daily side-effect check, warning signs with what to do, what to tell a surgical team, pregnancy, what the trials found after stopping, and questions for the next visit added to Care. Myo never suggests, starts, stops or doses a medicine, or says where to get one. 8 sources.
- **Whole-body scans** (Body menu, after Imaging). Seven questions decide the guidance: under 18, symptoms (see a doctor), an inherited syndrome such as Li-Fraumeni (yearly whole-body MRI is part of recommended surveillance), pregnancy, implants or metal (check MRI safety first), proven screening due (shown from the Cancer screening plan, to do first) or optional. A chart shows what happens to 100 people with no symptoms who are scanned: about 1 to 2 cancers confirmed and about 30 more with a finding that needs checks or is unclear. Nine scan types compared by time, radiation, what each sees and misses, guideline status and a rough price. A provider checklist puts up to four side by side on five must-haves (radiologist read, results explained, a plan for findings, your report and images, accreditation) and five more. A results log copies findings and what the report advises, with follow-up dates and questions for Care. 13 sources. Myo never reads a scan, explains a specific finding or recommends a provider.
- **Connected.** All five pages keep their data on this device, are in Download my data and are removed by Delete my data. Myo AI receives numbers only: forecast scores, library counts and the next tests; gut phase, symptom average and tolerance map; meals out; medicine-support averages; scan guidance, counts and follow-up dates. Never meal notes, menus, finding text or provider names. Find, the hub, the menus and the System page know them. The engine, Digestion lab, Eating out and Whole-body scans are in the phone-app builds; Weight-loss medicine support is web only.

## New in 1.41 (build 76): Brain recordings, Movement anatomy, Mindset training

- **Brain recordings** (Myo menu, after Face and voice). The five main ways to record the brain (EEG, MEG, intracranial EEG, fMRI and fNIRS) on a speed-against-detail chart, the brain rhythms EEG picks up, and 18 sources, each linked to PubMed.
- **One model.** How a brain foundation model learns: hide most of a recording and predict what is missing. An on-device demo hides three quarters of a two-second eyes-closed EEG trace and fills it in three ways (a flat line, a straight line and a rhythm model), with the share of the hidden signal each one missed and a model-size switch that shows why a bigger model needs far more data. A table sums up what a 2026 open model trained on more than 100,000 hours of recordings reported, marked as a preprint that has not been peer reviewed.
- **Your file.** Open an EDF, EDF+ or BDF file from a sleep study or headband. Myo reads it on the device (never the patient field), picks a channel, and shows a spectrogram, the average spectrum with the bands marked, the alpha peak, slow-wave windows and how much was artefact or flat. A summary can be saved; the file itself is never stored or uploaded. Education, not diagnosis.
- **Limits and rights.** What brain data can and cannot reveal, and why it gets extra protection. Brain recordings never go to Myo AI.
- **Movement anatomy** (Training menu, after Form check). Five lifts (biceps curl, push-up, calf raise, squat and hip hinge) as live schematic drawings: the muscle, tendon, bones and joint, the muscle's lever and the load's lever, from published lever curves scaled to your height and weight. A slider or Play moves through the range, and the page shows joint torque, muscle or tendon force in newtons and body weights, how much the muscle shortens or lengthens, and a force curve with the hardest point marked. Tap a part to read about it. 15 sources, each linked to PubMed.
- **Camera.** The camera can follow your own elbow, knee, hip or ankle and move the drawing with you; Save this range keeps the range and the peak force. Frames are analysed on the device and never stored. After surgery, the drawings stay open but camera tracking pauses, and Myo does not clear exercise.
- **Mindset training** (Life menu, after Mind-body practice). Name a thought that holds you back, rate how true it feels, do one of eleven graded exercises (test the evidence, a believable reframe, values, rehearsal, if-then plans, approach steps, reappraisal, self-compassion, best possible self, expressive writing, a growth note), plan the smallest real step and rate it again. The next day Myo asks whether the step happened. 21 sources.
- **Plan and progress.** A start check of nine questions (Myo's own, not a validated test) points to where you feel stuck; an answer showing you feel hopeless or unable to cope brings up crisis lines and a link to Mind. An eight-week course, a weekly goal, the last 14 days, how true each thought feels over time and an honest note on why doing beats self-ratings. The science tab grades every method and explains what brain-training games, growth mindset and testimonials can and cannot show.
- **Connected.** Mindset reps appear in Insights and as a kind in "Does it work?"; Movement anatomy ranges and mindset counts reach Myo AI as numbers only, never beliefs or notes. All three pages keep their data on this device, are in Download my data and are removed by Delete my data. Find, the hub and the menus know them. In the phone-app builds too.

## New in 1.40 (build 75): Mind-body practice

- **Mind-body practice** (Life menu, after Mind). Meditation, yoga, breath and sound in one daily practice, plus how consciousness works, with 35 sources, each linked to PubMed.
- **Today.** Pick a goal (calm, sleep, focus, energy, mobility, kindness or awareness) and 5 to 45 minutes. Myo builds the session: a breath practice, yoga poses, a sound practice, a meditation and a close. It adjusts for today's stress (Mind check-in), readiness, the time of day, pregnancy, recovery after surgery (yoga pauses until the surgical team's go-ahead is recorded) and a ten-item safety check (glaucoma, blood pressure, heart, pregnancy, back or bone problems, joint replacements, dizziness, wrist or shoulder pain, trauma, psychosis or bipolar disorder). Poses and breath holds that don't suit are swapped or left out, and the page says why.
- **The player.** A breath pacer that grows and shrinks with each breath, a stick figure for each pose (all non-binary), cues on screen and, if switched on, read aloud, singing-bowl bells, an optional soft drone, pause, skip and end, and the screen kept awake. During meditation, a soft chime asks where your attention was (on the practice, mind wandered or drowsy). Calm is rated from 1 to 10 before and after.
- **Meditation.** Nine techniques (breath focus, body scan, yoga nidra, open awareness, noting, loving-kindness, walking, awareness of awareness, silent sitting), four breath patterns (cyclic sighing, slow breathing at six a minute, long breath out, box breathing) and an eight-week course built on the structure of the courses studied in trials. What the trials found is on the page, including that about 8 in 100 people in meditation studies reported an unwanted effect.
- **Yoga.** 24 poses with cues, easier options and who should skip them, and six sequences (morning, desk, evening, kind to the back, balance, gentle and pregnancy-friendly).
- **Sound.** Humming and toning practices, a bell timer, singing bowls (the Sonosphere on Recovery), music and binaural beats, each graded by its evidence. Claims that particular frequencies heal are marked as unsupported.
- **Consciousness.** Level and content of consciousness, a day of states, the wandering mind, two kinds of attention practice, the global workspace and integrated information theories and what the 2025 adversarial test of both found, your own attention-check results, and what Myo won't do (no drugs to change consciousness, no fast breathing with breath holds, no healing-frequency claims, no diagnosis).
- **Progress.** Minutes this week against a weekly goal, sessions, streak, average change in calm, attention, the last 14 days and a link to "Does it work?" in Insights, where practice can be tested against stress, mood, sleep quality, HRV and resting heart rate.
- **Connected.** Practice minutes appear in Insights, fill in Brain chemistry's slow breathing and meditation input when it is left blank, and reach Myo AI as numbers only. Sessions, ratings, notes and the safety check stay on this device and are in Download my data; the safety check's trauma and psychosis items never leave the device.
- In the phone-app builds too.

## New in 1.39 (build 74): Doctor mode

- **Doctor mode** (Body menu, after the Body atlas). Every one of the twelve body systems the way a doctor learns it, from its cells to what happens to it after death, and your own record laid out the way a clinician reads a chart. 28 sources, each linked to PubMed (StatPearls clinical chapters and the original studies).
- **Systems.** For each system: cell types and what they do, tissue, organs and the system's job; typical adult values (for example GFR, cardiac output, oxygen saturation, TSH); what a clinician asks (review of systems), examines and tests; your own results for that system against their reference ranges; red flags; and the system from before birth to after death (the first four stages come from the Body atlas).
- **Cell to corpse.** The levels of the body from atoms to a person (about 30 trillion of the body's own cells, 84% of them red cells; about 330 billion replaced a day), dying (the signs that mostly appear in the last 3 days), how death is determined by circulatory or neurologic criteria, the body after death hour by hour (livor, algor and rigor mortis, putrefaction, decomposition stages, with a clear note that timings vary a lot), autopsy and donation, with links to the atlas's End of life tab.
- **Your chart.** Alerts (red flags, allergies, recovery after surgery), problem list, medicines as you take them, procedures, family history, vitals, lifestyle, and results and symptoms by body system, each result once under its home system with in range or out of range. Print it or save it as a PDF for an appointment.
- **Doctor mode switch.** When on (a setting kept on this device), the Body atlas shows a clinical card for every system and Myo AI answers in clinical language, still with no diagnosis, no doses and never starting, stopping or suggesting a medicine.
- **Safety.** Every tab carries an emergency line. The page says it is education and a summary of your own data, not a diagnosis, and that estimating the time since death is a job for forensic experts. If you find someone unresponsive, it says to call emergency services and follow the call handler, not to judge death yourself.
- Find (Ctrl K: "doctor", "review of systems", "autopsy", "rigor mortis"), the hub and the Body menu know the page. In the phone-app builds too.

## New in 1.38 (build 73): Symmetry lab

- **Symmetry lab** (Training menu, after Neuromotor lab). Find the differences between your left and right sides, train the weaker side and build skill on your non-dominant side. Every claim on the page links to its PubMed record (32 sources).
- **Your sides.** Which hand leads, by the four-question Edinburgh Handedness Inventory short form (a laterality quotient from −100 to +100), plus the foot you kick with, the eye that leads and your aim: even out both sides, or keep a one-sided sport's dominant-arm edge. Every left-right result sits in one two-sided bar chart (each side as a share of the better side) and a table with the gap, the weaker side, whether it's your dominant side, and typical, watch or work on it. A symmetry score out of 100 sums it up.
- **Tests.** On the phone: finger tapping for each hand on the touch screen (taps in 10 seconds and how steady the rhythm is) and one-leg sway with the motion sensors (phone held to the chest, 20 seconds per leg, eyes open or closed). Typed, with how-to for each: grip strength, one-leg stand with eyes closed, single-leg hop and triple hop, forward reach on one leg, knee to wall, single-leg calf raises, single-leg glute bridges and side plank. It also reads knee tracking from Motion lab (overhead squat, or a single-leg squat on each leg) and arm, thigh and calf girths from the 3D body scan.
- **Honest limits.** Myo calls a gap typical up to about 10% and worth working on from about 15%, with more room for grip and tapping because the dominant hand is normally ahead (about 13% stronger grip in right-handers, left-handers about even). Reach on one leg uses the 4 cm difference linked to injuries; hop scores under 85% of the other leg were classed abnormal after knee ligament injuries. The page says plainly that the link between asymmetry and injury is mixed and of moderate to low quality.
- **Plan.** Each gap worth working on becomes a part of the week: single-leg or one-arm strength with the weaker side first, matched reps and an extra set for the weaker side; single-leg balance training; ankle mobility on the tighter side; knee control on one leg; non-dominant hand practice; mental rehearsal (about 15 minutes, 3 times a week); and a retest date 4 weeks on. Tick each part on the days you do it; Add puts the exercises in today's session.
- **Retrain.** Non-dominant skill practice (writing, brushing, eating, throwing, dribbling, the mouse, kicking, the tapping drill or your sport skill) with a practice log, weekly minutes and the non-dominant hand's tapping speed as a share of the dominant hand's. It explains how practice rewires movement in plain words: use it and it improves, specific and hard enough, sleep after practice, a short hard effort after practice, mental rehearsal, and cross-education (training one side made the other about 12% stronger on average). It says that practice doesn't switch handedness and that Myo never tries to.
- **Safety.** A red banner on every tab: a sudden weakness, numbness or droop on one side is an emergency. Tests and the plan pause after surgery until you record your surgical team's go-ahead; after an injury it tells you to ask your doctor or physiotherapist before training the other side. A card says no supplement, peptide or drug evens out your sides: compounded peptides sold online are prescription treatments that Myo doesn't recommend, start or dose. Examine.com is linked for further reading on supplement evidence.
- **Connected.** The symmetry score is an Insights metric, Myo AI sees your dominance, score and largest gaps (and is told never to promise to change handedness or to suggest peptides, hormones or drugs), the dominant hand's tapping count feeds Human function, and the hub, Training menu and Find (Ctrl K: imbalance, non-dominant, handedness, cross-education) know the page. In the phone-app builds too. Only numbers are saved; touch and motion samples never leave the device.
- Find and the Training menu now also describe the Exercise directory.

## New in 1.37 (build 72): Form check and exercise directory

- **Form check, rebuilt for Training.** The camera form check (AR-Vision) now covers 46 exercises in 12 movement patterns: squat, hinge, lunge, push-up, bench and incline press, overhead press, row, pull-up and pulldown, curl, triceps, raises and bridges, plus timed holds (plank, side plank, wall sit). Pick the exercise from today's session or the whole directory; use the live camera, a video of your set, or the reference demo to practise.
- **Full feedback, rep by rep.** Each rep gets a score out of 100, its lowering and lifting time, the pause, its range against the exercise's full range, the joint angles that matter for it (knee, hip, torso, elbow, arm height, left and right) and the faults it showed, with a plain cue to fix each one. The set card adds up the form score, clean reps, average tempo, rep-speed loss and the most common fault, and suggests one drill for it from the directory. Holds count seconds in good position instead of reps.
- **Every input on screen.** A Tracked inputs panel shows what the analyzer is working from: the source, the pose model, how many of the 17 body points it can see, the camera view it detected (side-on or front-on), the exercise, load, target, lowering target, frames read and the set so far. Joint angles update live beside the correction feed.
- **Saved into your session.** Save puts the set into today's session (load, reps and form score) and fills the next open set, adding the exercise if it isn't there yet. Only numbers are saved: frames and body points never leave the device and are never stored. The reference demo is practice and isn't saved.
- **Form feeds progression.** Sets carry a small form badge in the workout logger, each exercise shows today's or the last form check, and a new **Form focus** card lists recent checks with a Check again button. A form check scoring under 70 keeps next session's weight the same even when the reps were there. Insights tracks the form score, and Myo AI sees your recent checks.
- **Exercise directory.** A new page in the Training menu lists 71 exercises in 11 categories (squat and legs, hinge, lunge and single-leg, push, shoulders, pull, arms, glutes, core, jumps and power, mobility), with equipment, muscles, sets and reps, three cues each, the last form check and which ones the camera can check; jumps and the overhead and single-leg squats open their Motion Lab test instead. Search, filter by equipment or category, or show only camera-checkable ones; Add puts an exercise in today's session with last time's weight. Adding an exercise in the workout logger now suggests directory names and fills in the muscles.
- **Recommendations.** The directory suggests up to six exercises: drills for faults that showed in at least a quarter of your form-check reps this month, staples for movement patterns you haven't trained in 14 days, picks for your Optimize goals, and a starter set if you haven't trained yet. While you are recovering from surgery the recommendations and the form check's drill suggestions are paused until you record that your surgical team has cleared you to train.
- **Muscle map.** The workout logger's muscle load and the 3D body now know rotator cuff, glutes, hamstrings, lower back, neck, shins, upper back and lats.
- **On the website and in the phone-app builds.** The hub, the Training menu and Find (Ctrl K) know both pages. Scores are 2D camera coaching estimates, not a medical or injury assessment.

## Fixed in 1.36.1 (build 71)

- **Surgery pause in the phone apps.** The phone-app builds leave out the Surgery page, so in 1.36.0 a procedure recorded in Myo Mode's Procedure care did not pause hard training in Optimize, and Myo AI did not see it. The recovery check now lives in Myo Mode, which every build has, so the pause works the same on the website and in the apps.
- **"My team has cleared me to train" in Procedure care.** After the procedure date, Procedure care shows the same line and button as the Surgery page's Recovery tab. Myo still never clears anyone itself: hard training stays paused for 6 weeks after surgery unless you record that your own surgical team has cleared you. Undo puts the pause back.
- Optimize's pause and prehab notes point to wherever the button is in that build: the Surgery page on the website, Procedure care on Myo Mode in the apps.
- Procedure care's links show only the pages that are in the build, so the apps no longer link to the missing Surgery page.

## New in 1.36 (build 70): Connected record

Eight parts of the member's record that only their own page used before now feed Myo's engines: Insights, the learning model, Optimize, Aging and Myo AI. The Myo Score's weights are unchanged.

- **Full body check → Aging, Optimize, learning model, Myo AI.** A phone step test from the last year now gives the Aging page its VO₂max when there is no lab or watch value, labelled "Phone step test (estimate)", ahead of the estimate from resting heart rate. Optimize gives personal reasons from your tests: a five-times sit-to-stand of 12 s or more on resistance training, a walk speed under 1.0 m/s on daily steps, and a step-test fitness age more than 5 years over your age on Zone 2 and intervals. The learning model learns your walk speed, sit-to-stand and step-test VO₂max like it learns HRV, starting from published adult norms for your age and sex.
- **Face and voice → Insights.** Face-scan pulses count towards a new daily "Spot pulse (camera or strap)" measure, together with Live sensors. Only real scans of at least 20 seconds with a clear pulse signal count, and demo scans never do. Face readings are not sent to Myo AI.
- **Neuromotor lab → Insights, Optimize, learning model, Myo AI.** Jump height (force-plate files and Motion lab jumps) and bar speed for your most-captured lift are new daily measures, and jump height is a learned personal signal. A "recover" or "practise, don't max" call from today's nervous-system check gives a reason on Optimize's train-by-readiness lever. Demo data never counts.
- **Kitchen → Does it work?, Optimize, Myo AI.** Supplements you tick in the Kitchen show up under "Found in your logs" in Does it work?, and tracking one links it. A linked protocol shows how many days you actually took it and, once there are 5 taken and 5 missed days, compares your measures on taken against missed days, labelled as a pattern and not proof. Optimize's creatine lever says when it's already on your list.
- **Food system → Insights, Myo AI.** A new daily count of scanned foods that contain an additive on your avoid list, counted only on days you scanned something. Myo AI gets the avoid list and never suggests foods containing those additives.
- **Environment → Insights, Myo AI.** Each day the Environment page loads conditions, Myo keeps that day's peak US AQI, heat index, UV and pollen for 90 days, with no place or coordinates. A new opt-in loads them once a day when Myo opens. Insights can then find links such as "When US AQI is higher, HRV is lower". Exposures are never paired with each other or treated as next-day outcomes. Myo AI gets today's conditions for outdoor timing, never your location.
- **Care and calendar → Optimize, Myo AI.** Levers that send you to a clinician (blood pressure, vitamin D, iron, hormone tests, menopause) say "raise it at your appointment on …" when one is booked. Myo AI gets the next three appointments by date, time and reason, never who or where.
- **Surgery → Optimize, Insights, Myo AI.** From surgery day, Optimize pauses hard training (resistance, overload, heavy lifts, intervals, impact) and calorie deficits for 6 weeks, or until you record on the Surgery page's Recovery tab that your surgical team has cleared you. Zone 2 says to start with easy walking, and the rehab lever moves up. In the weeks before surgery, Optimize points to the prehab checklist. Recovery pain joins rehab pain as a daily Insights measure. Myo AI knows the procedure, the day and your latest pain, and is told never to say you are cleared to train. Myo never clears anyone.
- **Privacy.** The engines get summaries, not raw logs. No camera images, place, coordinates or clinician names and addresses go to Myo AI, and the device-only stores (DNA, Mind, Life manager, Goals, Brain chemistry and the body and life areas) are not read by any of this. The hosted Myo AI prompt (supabase/functions/myo-ai/prompt.ts) has the same new rules, and takes effect when that function is deployed.

## New in 1.35 (build 69): DNA plan

- **DNA plan** (in the Body menu, after Health record). Load the raw DNA file from a consumer DNA test and Myo turns it into a plan you can follow and retest: what your genes lean towards, checked against your own blood results. Seven tabs: At a glance, Areas, Your plan, Medicines, Ask, Your file and How it works.
- **Your file, read on this device.** Raw data from 23andMe, AncestryDNA, MyHeritage, FamilyTreeDNA or Living DNA, or a VCF from a sequencing service, as text, zip or gzip. Myo detects the format and genome build and keeps only the 53 variants it uses; the rest of the file is thrown away as it is read (a 650,000-line file takes well under a second). Both DNA strands are read, A/T and C/G variants on the forward strand only, and no-calls and unexpected letters are left out instead of guessed. Your DNA stays in this browser: it is never synced to your Myo account and never sent to Myo AI. It is in your data export and restore, and Delete removes it. See an example shows the whole page on made-up DNA.
- **Ten areas.** Heart and blood fats, weight and blood sugar, nutrients and methylation, food, drink and caffeine, brain, mood and stress, hormones and thyroid, fitness and recovery, clearing toxins, iron, clotting and inflammation, and medicines. Each variant shows your two letters, what they mean, how sure the science is (strong, moderate or early) and how big the effect is (large, medium or small), with the source. Each area links to the Myo page where you manage it. Results can be corrected by hand.
- **Your blood decides.** Where a gene has a blood test that shows it (Lp(a), ApoB, vitamin D, homocysteine, omega-3 index, ferritin, HbA1c, TSH and more), Myo reads your latest result from the health record. Gene and blood both off: act. Gene off but blood fine: no change needed. No result yet: test first. The page updates by itself when you add results.
- **Your plan.** Food, supplements, drink, movement, mind, tests and what to tell a clinician, each item with why it is there and its basis (gene, blood, or both). Supplements appear only when a blood result calls for one, at standard doses with a retest date: vitamin D by your level (and the vitamin D binding gene), B vitamins for high homocysteine, EPA and DHA for a low omega-3 index, and no iron with an iron-overload gene. A test list puts the tests your genes point to first, Lp(a) once in a lifetime and the rest yearly. A 12-week check-in goes on your Care calendar. Any item can become a habit in Life and habits with one tap, and the plan can be printed or saved.
- **Handled with care.** APOE (Alzheimer's and heart risk) stays hidden until you choose to see it, with what it does and doesn't mean. Iron overload (HFE), Factor V Leiden, prothrombin and alpha-1 antitrypsin results point to a clinician and a confirmed test. Raw-file results for medically important genes can be wrong, so the page says a clinical test confirms them before they guide care.
- **Medicines card (website only).** Seven medicine genes read with CPIC guidance: CYP2C19, CYP2C9, VKORC1, SLCO1B1, DPYD, TPMT and NUDT15, with the medicines each one affects, as a card for your prescriber or pharmacist. Myo never starts, stops or changes a medicine, and the page says so first. It also says what a chip file can't read (CYP2D6, the HLA genes). The phone-app builds leave out the medicines tab and its sources.
- **Ask your DNA.** Plain questions (coffee, alcohol, vitamin D, weight, lactose, iron, tendons, privacy, accuracy and more), answered on the device from your own results.
- **Honest about what it can do.** How it works explains the method and its limits: it doesn't look for rare disease variants (BRCA, Lynch), read CYP2D6 or work out polygenic risk, and most of the research behind it is in people of European ancestry. "Does DNA-guided advice work?" sums up the trials (Food4Me, DIETFITS and a review of 18 trials): genes add little on their own, so Myo uses DNA to decide what to measure and lets your results drive the plan. 49 sources (42 in the phone-app builds).
- **Everywhere else.** The hub ("4 areas to act on · 34 variants"), the Body menu, Find (Ctrl K: "23andme", "mthfr", "apoe", "lactose", "caffeine", "warfarin"), Care and calendar and the System page know the page. Training genes can be copied to the Athlete builder, and an APOE result to the health record. The Health record's intrinsic-factors note links to the DNA plan, and its count of training genes now reads the Athlete builder's own DNA field. On phones, each gene's row stacks into a card so nothing has to be scrolled sideways. Nothing on the page diagnoses a condition or suggests a medicine.

## New in 1.34 (build 68): Neuromotor lab

- **Neuromotor lab** (in the Training menu, after Motion Lab). How your nervous system learns, controls and adapts movement: measured from your phone, wearables and recordings, modelled from the research, and turned into how to practise and train. Seven tabs: Your nervous system, Capture, Learn a movement, Adaptation model, Muscle and force, Sensing and implant, and How it works.
- **Your nervous system today.** Six signs against your own usual (the median of your last 10): finger tapping speed and reaction time (Human function), jump height (Motion Lab), bar speed at a load you have used before (Capture), HRV and last night's sleep. Near your usual counts as ready, 5 to 10% worse as a little low, more than 10% as well below. Together they give the day's call: ready to learn and go fast, practise but don't max, or recover and keep it light, each with what to do. With fewer than three signs it says it is a rough read. Each lift in your Training log is placed in its adaptation: mostly nervous system in the first weeks, then nervous system and muscle, then muscle growth.
- **Capture.** Hold the phone against the bar or in your hand, tap Start, wait for three beeps and lift. Myo counts reps as you go and, for each one, measures the speed (mean concentric velocity), range, time down and up, and whether the bar slowed partway up (a sticking point). For the set: speed loss from the fastest early rep to the last (the usual strength target is 10 to 20%), consistency of depth and tempo, the common barbell speed zone, and a guess at the movement family (vertical or horizontal push or pull, curl, swing, jumps, steps). Gravity is separated from movement, each rep is measured from one still point to the next so drift can't build up, and pauses at the top and bottom are found and held at zero speed. On Myo's eight-rep demo set the measured speeds match the true ones (0.66 to 0.47 m/s, 29% speed loss, 54 of 55 cm range), and continuous reps and horizontal rows are counted correctly. A demo set runs on any device. Motion data stays on the phone.
- **Learn a movement.** Track any skill with a score out of 100 per session. Myo shows your stage of learning (working it out, refining, automatic), fits a learning curve and says roughly how many sessions are left before it levels off, scores retention checks, and writes a practice plan for your stage and today's state: practice order, how much feedback, where to focus attention, session length, sleep, interference between conflicting versions, and practising skills before hard conditioning. Notes on nervous-system strength gains: intent, stopping sets before a big slowdown, cross-education and mental practice.
- **Adaptation model.** The published two-state model of motor adaptation (a fast process that learns and forgets quickly and a slow one that holds) as a live simulator with four schedules: a night off, learn-unlearn-relearn (savings), hidden-not-erased (spontaneous recovery) and two conflicting versions (interference). Sliders change the model. A one-rate model fitted to your own practice scores gives your learning per session and how much you keep per day. How it works says plainly that this model doesn't by itself explain why spreading practice over days helps.
- **Muscle and force.** Open a CSV or text recording from any surface EMG system or force plate (comma, semicolon or tab separated, decimal commas allowed, a time column or a typed sample rate). EMG: band-pass filtering, RMS envelopes, burst onsets, the median frequency of each burst as a fatigue sign, timing overlap between muscles (co-contraction index) and left-right balance. Force: a countermovement jump's height from take-off speed (checked against flight time), body weight, peak force, peak power, time to take-off, depth, modified RSI and landing force. Demo recordings for both; the file is read on the device and never uploaded. Summaries can be saved.
- **Sensing and implant.** The movement loop from brain to nerves, muscles, force, movement, the senses and body state, what Myo reads at each link today (with your data marked), and where the Myo implant fits. The implant is shown as a planned core Myo product, in design: sensing only (it never stimulates nerves or muscles), not available, and any human use only inside an approved clinical study. The Myo chip page now says it is planned as a core product and lists local muscle activity (EMG) as a channel being explored.
- **On the website and in the phone-app builds.** The hub ("Ready to learn and go fast · 2 signs today"), the Training menu, Find (Ctrl K: "velocity", "rep counter", "emg", "jump", "motor learning") and the System page know the page. The phone-app builds leave out everything about the implant (the tab is called Sensing there) and the links to pages they don't carry. How it works lists 27 sources (PubMed or the publisher). Nothing on it diagnoses a condition; pain, numbness, one-sided weakness or a sudden change in coordination are sent to a clinician.

## New in 1.33 (build 67): full body check

- **Full body check** (in the Body menu, after 3D body scan). Your BMI and measured shape, read together with every other input Myo has about your body. Five tabs: Your check, BMI and body, Phone tests, All inputs and How it works.
- **Your check.** Eight parts of physiological condition: body size and fat, muscle and strength, vital signs, heart and fitness, blood sugar and fats, blood, organs and inflammation, recovery and sleep, and mind and energy. Each reading is the newest one, with its source and date, set against a published screening cut-off (WHO, NICE, AHA/ACC, ADA, EWGSOP2, ESPEN, KDIGO and others) as Healthy, Watch or Discuss with a clinician. A coverage ring shows how much of the check is measured; Look at first lists the readings outside their cut-offs; Measure next lists the biggest gaps and how to fill each one. It reads what Myo already has: profile, 3D body scan, smart scale and DEXA, health-record vitals and labs, wearables, Live sensors, face scans, Longevity, Human function and Mind (on this device). A very high blood pressure or another red flag shows the get-care-today banner.
- **BMI and body: the full BMI scan.** BMI with the WHO classes on a colour scale, your healthy weight range and BMI Prime. For South Asian, Chinese, other Asian, Middle Eastern, Black African or African-Caribbean ancestry (set in the health record), NICE's lower action points of 23 and 27.5 are used. Body fat comes from the most direct recent method (DEXA, a smart scale, the US Navy formula from your scan, relative fat mass, or CUN-BAE from BMI, age and sex), with every estimate listed and age-and-sex ranges from Gallagher 2000. Fat and lean mass, fat mass index, lean mass index (FFMI), limb muscle index from DEXA, resting energy (Katch-McArdle and Mifflin-St Jeor), daily energy use and body surface area follow. Shape and risk shows waist, waist to height, waist to hip and the body roundness index. If your BMI is over 25 but your measured body fat is healthy, Myo says the extra weight is most likely muscle. Weigh-ins and your age, height and reference ranges can be entered on the page.
- **Phone tests.** A five-times sit-to-stand timer (leg strength), a 4-metre walk timer (walking speed) and the 3-minute Queens College step test: Myo beats time on the phone at 24 or 22 steps a minute, keeps the screen on, then times the 15 seconds in which you count your pulse, and estimates VO₂max. The step test asks you to confirm it is safe for you first. Readings from a blood-pressure cuff, oximeter, thermometer or grip meter can be typed in; they go to your health record like any other reading. Links lead to the other phone checks: pulse from your fingertip or face, breathing rate, balance and reaction, vision and hearing, and mood.
- **All inputs.** Every input Myo can read for the check, 28 in all, grouped by what you need (your phone, a home device, a wearable, a clinic or lab), each marked when you already have data.
- **3D body scan, on phones.** The front and side edge pictures are now stacked and twice as large on a phone, the page still scrolls when you swipe over them, a fingertip has a bigger target, and a dragged edge moves with your finger instead of jumping to it. Your shape now shows your BMI and healthy weight range, and links to the full body check.
- **Everywhere else.** The hub, the Body menu, Find (Ctrl K: "bmi", "sit to stand", "metabolic syndrome", "vo2max") and the System page know the page. It is in the website and in the phone-app builds. Nothing on it diagnoses a condition or suggests a medicine.

## New in 1.32 (build 66): 3D body scan

- **3D body scan** (in the Body menu, after Body composition). Measures your neck, chest, waist, hips, thighs, calves and upper arms, plus your shoulder width, and gives your digital twin your real shape. Three ways in: two photos, a 3D scan file or a tape measure. Five tabs: Your shape, Photo scan, 3D scan file, Tape measure and How it works.
- **Photo scan.** A front photo and a side photo, chosen or taken with a 10-second camera timer, and your height. A pose model (MediaPipe Pose Landmarker) runs in the browser and finds 33 body points and your outline. Myo measures the width at each level from the front and the depth from the side, and an ellipse through the two gives the girth. Chest and hips are raised 3.5% because they are fuller than an ellipse, and the upper arm, which the side photo can't see apart from the body, is labelled the least certain girth. Where an arm touches the body, Myo cuts it off along the line of the arm and says so. Every edge can be dragged to correct it, and the girths update as you drag. Photos stay in the browser tab: they are never saved or sent, and only the measurements are kept. The pose model downloads from a public server the first time; no photo goes with it.
- **Try it on Myo's model.** Myo renders its own 3D body from the front and side, measures it the way it measures photos and shows the result next to the same model sliced in 3D, so anyone can see how close photos get. Examples aren't saved.
- **3D scan file.** Import an OBJ, PLY or STL from a depth-scanning app or a body scanner (text or binary, mesh or point cloud). Myo works out which way is up, which end is the head and the units (metres, centimetres, millimetres or inches; otherwise it scales the body to your height). It then slices the body at the same levels and measures around each slice the way a tape bridges hollows. Arms held out are measured straight across, and a chest slice that caught the arms is flagged. The file is read in the browser and never saved or sent.
- **Tape measure.** Enter any of the girths by hand. A tape check within a week of a photo scan teaches Myo your personal offset, level by level (at most 15% either way). Myo applies it to photo scans from then on, and you can remove it.
- **Your shape.** The newest value of each girth from your scans in the last 90 days, a figure of your cross-sections and the change since your last scan. It also shows waist to height (NICE), waist to hip (WHO), body-fat estimates from the US Navy formula and relative fat mass (RFM), left and right differences from the front photo, and a history you can delete from. Everything is labelled as an estimate, not a diagnosis.
- **Your digital twin, generated from your measurements.** With a scan, the twin's body is fitted to it. Myo measures its own model the way a scan is measured, then reshapes and measures it again until every girth and your shoulder width match. Your height and, if you have them, arm and leg lean mass are used too, and the belly follows your waist's measured depth against its width. The then and plan shapes start from this fitted body. When you ask your twin a question, the girths go with your other numbers, and a scan counts toward "Twin built".
- **Use this waist across Myo.** Saving a scan can set the waist that Longevity and Optimize use.
- **On the website and in the phone-app builds.** The hub, the Body menu, Find (Ctrl K: "waist to hip", "measure", "lidar"), the System page and Care and calendar know the page. Care and calendar shows when it is time to scan again, four weeks after the last scan. How it works lists 11 sources.
- **Fixed: smoother twin skin.** The twin's body is now scaled about the smoothed middle of each slice, and above the armpit the arm and shoulder ease into each other. Bodies much larger or smaller than Myo's base model no longer show faint ridges across the chest and waist or a step at the shoulder.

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
| 66 | 1.32 | 7 Dec | 3D body scan from two photos, a 3D scan file or a tape; the digital twin is fitted to your measured shape |
| 67 | 1.33 | 7 Dec | Full body check: BMI, body fat, lean mass and every vital, fitness, blood and mind reading against published cut-offs; phone tests; 3D body scan edges easier on a phone |
| 68 | 1.34 | 7 Dec | Neuromotor lab: nervous-system readiness, phone rep capture, skill learning, EMG and force files |
| 69 | 1.35 | 7 Dec | DNA plan: a raw DNA file read on the device, checked against blood results, with a plan and tests |
| 70 | 1.36 | 8 Dec | Connected record: body check, face pulse, neuromotor, kitchen, food, environment, care and procedure data feed Insights, learning, Optimize, pace of aging and Myo AI |
| 71 | 1.36.1 | 8 Dec | Surgery pause works in the phone apps; clearance button in Procedure care on Myo Mode |
| 72 | 1.37 | 8 Dec | Form check for 46 exercises with rep-by-rep feedback, tracked inputs and saving into the session; exercise directory of 71 with recommendations; form gates progression |
| 73 | 1.38 | 8 Dec | Symmetry lab: left-right tests on the phone and typed, dominance profile, symmetry score, weaker-side plan, non-dominant retraining, 32 PubMed sources |
| 74 | 1.39 | 8 Dec | Doctor mode: twelve body systems in clinical depth from cell to after death, cell-to-corpse timeline, clinician-style chart of your record, atlas clinical cards, 28 PubMed sources |
| 76 | 1.41 | 10 Dec | Brain recordings (EEG, MEG, fMRI and fNIRS explained, how a brain foundation model learns, your own EDF or BDF file read on the device, 18 sources); Movement anatomy (levers, torque and force inside five lifts, camera follows your joint, 15 sources); Mindset training (daily belief reps with eleven graded methods, next-day step check, start check, eight-week course, 21 sources) |
| 75 | 1.40 | 9 Dec | Beta 1. Mind-body practice: meditation, yoga, breath and sound in one daily protocol fitted to stress, readiness, pregnancy, surgery and a safety check, eight-week course, consciousness explained, 35 PubMed sources. Beta program: missions, in-app feedback and bug reports, what is not live |
| 80 | 1.45 | 11 Dec | Microsoft 365 files (Excel workbook, Word health summary, PowerPoint deck, Outlook calendar and contacts written on the device; lab results and vitals in from Excel, CSV and Word with a checked preview; appointments from .ics and contacts from vCard or Outlook CSV) and Partners and marketplaces (11 outside marketplaces with published costs and readiness checked from the build, a listing kit to copy or download as Word, 8 proposed partner marketplaces with member need from on-device data, partner program and application, weighted ranking with next steps; web only) |
| 79 | 1.44 | 10 Dec | Live body scan (input detection; guided stations for face-camera heart and breathing rate, sway, tremor, taps, reaction time, voice, Bluetooth health devices and skin-spot photos kept on the device; eight body systems filled in live with published ranges, record readings and what needs a clinic; urgent-reading cards; scan history; demo signal; web only) |
| 78 | 1.43 | 10 Dec | Live learning (daily research, weekly retraction checks of the library and of 189 cited studies, trials with sponsors, recalls matched on the device to medicines and devices, device clearances, rule review flags) and Myo for organizations (11 markets with gates, standards readiness, SMART on FHIR health-record connect, FHIR R4 export, pilot kit) |
| 77 | 1.42 | 10 Dec | Self-learning engine (seven forecasters re-weighted daily and scored against a population guess, Thompson-sampled next tests inside Optimize's safety gates, a graded Europe PMC research library and search, open model card); Digestion lab (FODMAP-spotting meal log, symptoms, breath readings, safety check, phases, one-a-day food challenges, tolerance map); Eating out (16 cuisines, on-device menu checker); Weight-loss medicine support for a prescribed GLP-1 medicine (web only); Whole-body scans (guidance that puts due screening first, outcome chart per 100 scanned, scan and provider comparison, results log with follow-ups) |

## Verified for this release

- Brain recordings: the two test files read correctly (an 8-channel EDF at 256 samples a second showed its 10 Hz alpha peak on O1; a 4-channel BDF at 250 read as 20 seconds), a file that is not EDF was refused with a plain message, and the demo's rhythm model missed about 26% of the hidden signal on average over 60 traces, against about 103% for a flat line and 183% for a straight line.
- Movement anatomy: all five lifts drawn through their range with no overlapping labels; at 90 degrees with a 10 kg dumbbell the biceps lever was 4.6 cm and the force 1.1 times body weight, in line with published elbow moment arms. Camera tracking is off during recovery after surgery.
- Mindset training: a thought and one rep of each of the eleven exercises saved; the next-day step check, the start check (an answer of hopeless or unable to cope brings up crisis lines), the course and the weekly goal worked; Myo AI receives counts only.
- Full body check: the sample member's check fills 30 of its 40 readings across the eight parts with the right sources and dates, and a new empty account shows nothing measured and a clear next step, on every tab with no broken values. The sit-to-stand and walk timers saved 13.0 s and 1.03 m/s; the step test ran its three phases (3 minutes of beats, 5 seconds to find the pulse, a 15-second count) and 30 beats gave a pulse of 120 and 60.9 mL/kg/min, which matches the Queens College equation. Typed readings reached the health record, and the check moved blood pressure 128/82 to "Stage 1 range" and left the metabolic-syndrome count at none of five; a reading of 186/121 raised the get-care-today banner once, not twice. BMI, body-fat, waist and body-roundness bands were checked against their sources (Zhang 2024's bands from the JAMA Network Open paper; the step-test equations from McArdle 1972). Hub, Body menu, Find, System and the 3D body scan link all work, with no sideways scroll at 375 px and no console errors.
- 3D body scan on a phone-sized screen (375 px, Android phone browser profile) on the live site: the example photo scan and the 3D scan file example gave the same girths as on a computer, with no sideways scroll; the camera button explains when the camera is blocked. A simulated fingertip drag moved an edge smoothly from where it was grabbed. A real phone camera still needs a check (the test browser has no camera).
- Every page loads with no errors and no broken values, for the sample member and for a new empty account.
- Every page fits a 375 px phone screen; the new pages checked in light and dark mode.
- 3D body scan: the photo scan of Myo's own model came within 2% of the model sliced in 3D for neck, waist, hips, thigh and calf. The chest read 6% low and the upper arm 15% low, which the page says, and shoulder width read 49.9 cm against 51.5. Four test files were imported (an OBJ in centimetres with Z up, a PLY in millimetres stored upside down, an STL in metres and a point cloud); the right units and orientation were found each time, with girths within about 1%. Dragging an edge updated the table as it moved; saving dropped the photos; a tape check set a personal correction (neck ×0.97, waist ×0.98) that could be removed; and a photo scan followed by a tape check of two girths combined into one shape using the newest of each. The digital twin was fitted to all seven girths within 0.1 cm and to shoulder width, for three body types, and its skin stayed smooth: stretched skin edges went from several hundred to 2, and a twin without a scan looks as before. The hub, Body menu, Find, System, and Care and calendar all include it; there is no sideways scroll at 375 px on any tab; light and dark mode were checked; and there were no console errors. On the built site, under its security policy, the example scan loaded the pose model and gave the same results, and pressing Enter in the height box keeps the height without reloading the page. The camera timer needs a check on a real phone (the test browser has no camera).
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
- **Camera features** (silent commands, face scan) were tested on synthetic signals, and the 3D body scan's camera timer on none; they need a check on real phones.
- **Scanning with the phone's depth camera (LiDAR)** in the Myo app is not built: a web page can't reach it. Scans from a depth-scanning app can be exported as OBJ, PLY or STL and imported.
- **Cancer detection** itself would need a regulated diagnostic test or device (FDA clearance or approval). Myo stays on the wellness side: screening reminders, warning signs, questions for a clinician.
- **Compliance**: cloud sync stores lab values; Supabase signs a BAA only with its HIPAA add-on. Privacy policy and terms are drafts for counsel.
- **X-ray Mirror** stays out of the public site until its author grants permission.

## Not affiliated

Myo names other companies only to identify devices or services: Oura, WHOOP, Hume, StemWave, Medivis, Q.ai, QAI, Sapient, Superpower. Myo is not affiliated with any of them.
