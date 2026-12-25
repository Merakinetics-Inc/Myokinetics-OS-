/* ═══ MYO — PATHWAY DATA: the lessons behind the Metabolic pathways page (js/pathways.js) ═══
   One entry per pathway. steps: one line each, "from > to | enzyme | EC number | note | key", where "key" marks a main
   control point. EC numbers are checked against the ExPASy ENZYME database with tools/check-pathways.mjs.
   life: h = people, p = plants, m = microbes. kegg: the KEGG reference map numbers it belongs to.
   quiz: [question, options, index of the right answer, why]. Education only: disorders are named, never treated here. */
(function () {
  'use strict';
  const GROUPS = [
    ['energy', 'Core energy'], ['carb', 'Sugars'], ['lipid', 'Fats and steroids'], ['amino', 'Amino acids'],
    ['nuc', 'DNA building blocks'], ['cof', 'Vitamins, heme and cofactors'], ['detox', 'Defence and detox'],
    ['plant', 'Plants and light'], ['micro', 'Microbes and the planet']
  ];
  const D = [];
  const P = (id, group, life, kegg, name, where, why, net, steps, on, off, wrong, next, labs, quiz) => D.push({
    id, group, life, kegg: kegg.split(' '), name, where, why, net,
    steps: steps.trim().split('\n').map((l) => { const [r, enzyme, ec, note, key] = l.split('|').map((x) => x.trim()), [from, to] = r.split(' > '); return { from, to, enzyme, ec: ec || '', note: note || '', key: key === 'key' }; }),
    on, off, wrong, next: next.split(' ').filter(Boolean), labs: labs.split(' ').filter(Boolean), quiz
  });

  /* ═══ core energy ═══ */
  P('glycolysis', 'energy', 'hpm', '00010', 'Glycolysis', 'Cytosol of every cell',
    'Splits one glucose into two pyruvate. It needs no oxygen, so it powers sprints, and it is the only energy source red blood cells have.',
    'Glucose + 2 NAD⁺ + 2 ADP + 2 Pi → 2 pyruvate + 2 NADH + 2 ATP', `
Glucose > Glucose 6-phosphate | Hexokinase (glucokinase in liver) | 2.7.1.1 | Uses 1 ATP and traps glucose in the cell | key
Glucose 6-phosphate > Fructose 6-phosphate | Glucose-6-phosphate isomerase | 5.3.1.9
Fructose 6-phosphate > Fructose 1,6-bisphosphate | 6-phosphofructokinase | 2.7.1.11 | Uses 1 ATP. The main control point | key
Fructose 1,6-bisphosphate > Glyceraldehyde 3-phosphate + DHAP | Fructose-bisphosphate aldolase | 4.1.2.13 | Six carbons become two threes
DHAP > Glyceraldehyde 3-phosphate | Triose-phosphate isomerase | 5.3.1.1 | From here everything happens twice
Glyceraldehyde 3-phosphate > 1,3-bisphosphoglycerate | Glyceraldehyde-3-phosphate dehydrogenase | 1.2.1.12 | Makes NADH
1,3-bisphosphoglycerate > 3-phosphoglycerate | Phosphoglycerate kinase | 2.7.2.3 | Makes ATP
3-phosphoglycerate > 2-phosphoglycerate | Phosphoglycerate mutase | 5.4.2.11
2-phosphoglycerate > Phosphoenolpyruvate | Phosphopyruvate hydratase (enolase) | 4.2.1.11 | Releases water
Phosphoenolpyruvate > Pyruvate | Pyruvate kinase | 2.7.1.40 | Makes ATP | key`,
    'Low energy (AMP), insulin and fructose 2,6-bisphosphate', 'Plenty of ATP, citrate, acid, and glucagon in the liver',
    'Pyruvate kinase deficiency starves red blood cells of ATP and causes anemia. Many cancers run glycolysis fast even with oxygen, called the Warburg effect.',
    'pdh lactate ppp gluconeogenesis glycogenesis', 'glu',
    [['What is the net ATP made directly by glycolysis from one glucose?', ['1', '2', '4', '30'], 1, 'Four are made and two are spent, so the net is two.']]);

  P('pdh', 'energy', 'hpm', '00620', 'Pyruvate to acetyl-CoA', 'Mitochondrial matrix',
    'The one-way gate from sugar to the citric acid cycle. Once pyruvate becomes acetyl-CoA, animals cannot turn it back into glucose.',
    'Pyruvate + CoA + NAD⁺ → acetyl-CoA + CO₂ + NADH', `
Pyruvate > Hydroxyethyl group on E1 + CO₂ | Pyruvate dehydrogenase (E1) | 1.2.4.1 | Needs thiamine (vitamin B1) | key
Hydroxyethyl group > Acetyl-CoA | Dihydrolipoyllysine-residue acetyltransferase (E2) | 2.3.1.12 | Needs lipoic acid and CoA (vitamin B5)
Reduced lipoamide > Lipoamide | Dihydrolipoyl dehydrogenase (E3) | 1.8.1.4 | Needs FAD (B2) and NAD⁺ (B3), makes NADH`,
    'Insulin, calcium during exercise, and plenty of pyruvate', 'Acetyl-CoA, NADH and ATP; fasting and fat burning switch it off through a kinase',
    'Severe thiamine deficiency (beriberi, Wernicke encephalopathy) stalls this step, and nerves and heart suffer first. Inherited deficiency causes lactic acidosis.',
    'tca glycolysis fasynth', '',
    [['Why can’t people make glucose from most fat?', ['Pyruvate dehydrogenase cannot run backwards', 'Fat contains no carbon', 'The liver has no mitochondria', 'Insulin blocks it at all times'], 0, 'Fatty acids become acetyl-CoA, and there is no route from acetyl-CoA back to pyruvate in animals.']]);

  P('tca', 'energy', 'hpm', '00020', 'Citric acid cycle (Krebs, TCA)', 'Mitochondrial matrix',
    'The hub where sugar, fat and protein meet. Each turn burns one acetyl group to CO₂ and hands the energy to electron carriers.',
    'Acetyl-CoA + 3 NAD⁺ + FAD + GDP + Pi + 2 H₂O → 2 CO₂ + 3 NADH + FADH₂ + GTP + CoA', `
Oxaloacetate + acetyl-CoA > Citrate | Citrate (Si)-synthase | 2.3.3.1 | | key
Citrate > Isocitrate | Aconitate hydratase (aconitase) | 4.2.1.3 | An iron-sulfur enzyme
Isocitrate > 2-oxoglutarate + CO₂ | Isocitrate dehydrogenase (NAD⁺) | 1.1.1.41 | Makes NADH. The main control point | key
2-oxoglutarate > Succinyl-CoA + CO₂ | Oxoglutarate dehydrogenase | 1.2.4.2 | Makes NADH, needs thiamine | key
Succinyl-CoA > Succinate | Succinate-CoA ligase (GDP-forming) | 6.2.1.4 | Makes GTP, equal to one ATP
Succinate > Fumarate | Succinate dehydrogenase | 1.3.5.1 | Makes FADH₂. Also complex II of the respiratory chain
Fumarate > Malate | Fumarate hydratase (fumarase) | 4.2.1.2
Malate > Oxaloacetate | Malate dehydrogenase | 1.1.1.37 | Makes NADH and closes the loop`,
    'ADP, calcium and NAD⁺: signs that energy is being spent', 'ATP, NADH and succinyl-CoA',
    'Inherited faults in fumarase or succinate dehydrogenase let fumarate or succinate build up, which can drive rare tumours.',
    'oxphos pdh gluconeogenesis transamination heme fasynth', '',
    [['How many NADH does one turn of the cycle make?', ['1', '2', '3', '6'], 2, 'Three NADH, one FADH₂ and one GTP per acetyl-CoA.']]);

  P('oxphos', 'energy', 'hpm', '00190', 'Oxidative phosphorylation', 'Inner mitochondrial membrane',
    'Makes most of your ATP. Electrons from food flow to the oxygen you breathe, the flow pumps protons, and the protons turn a tiny rotary motor.',
    'About 2.5 ATP per NADH and 1.5 per FADH₂: roughly 30 to 32 ATP from one glucose in total', `
NADH + ubiquinone > NAD⁺ + ubiquinol | NADH:ubiquinone reductase (complex I) | 7.1.1.2 | Pumps 4 protons
Succinate + ubiquinone > Fumarate + ubiquinol | Succinate dehydrogenase (complex II) | 1.3.5.1 | Pumps none
Ubiquinol + cytochrome c > Ubiquinone + reduced cytochrome c | Quinol–cytochrome-c reductase (complex III) | 7.1.1.8 | Moves 4 protons across
Reduced cytochrome c + O₂ > Water | Cytochrome-c oxidase (complex IV) | 7.1.1.9 | Pumps 2 protons per pair of electrons. This is why you breathe | key
ADP + Pi > ATP | H⁺-transporting two-sector ATPase (ATP synthase) | 7.1.2.2 | Spins as protons flow back`,
    'ADP: the faster you spend ATP, the faster it runs', 'Lack of oxygen or ADP. Cyanide and carbon monoxide block complex IV',
    'Mitochondrial diseases hit the brain, muscle and heart hardest. Brown fat uncouples the chain on purpose to make heat.',
    'tca shuttles ros coq', '',
    [['What does the oxygen you breathe end up as in this pathway?', ['Carbon dioxide', 'Water', 'Glucose', 'ATP'], 1, 'Oxygen takes the electrons at complex IV and becomes water. The CO₂ you breathe out comes from earlier steps.']]);

  P('gluconeogenesis', 'energy', 'hm', '00010', 'Gluconeogenesis', 'Liver, and kidney in longer fasts',
    'Builds new glucose from lactate, amino acids and glycerol, so the brain and red blood cells stay fed between meals.',
    '2 pyruvate + 4 ATP + 2 GTP + 2 NADH → glucose + 4 ADP + 2 GDP + 6 Pi + 2 NAD⁺', `
Pyruvate + CO₂ > Oxaloacetate | Pyruvate carboxylase | 6.4.1.1 | Uses ATP and biotin; needs acetyl-CoA to switch on | key
Oxaloacetate > Phosphoenolpyruvate + CO₂ | Phosphoenolpyruvate carboxykinase (GTP) | 4.1.1.32 | Uses GTP | key
Fructose 1,6-bisphosphate > Fructose 6-phosphate | Fructose-bisphosphatase | 3.1.3.11 | Bypasses phosphofructokinase | key
Glucose 6-phosphate > Glucose | Glucose-6-phosphatase | 3.1.3.9 | Only liver, kidney and gut have it, so muscle cannot release glucose`,
    'Glucagon, cortisol, adrenaline and fat burning', 'Insulin, AMP and fructose 2,6-bisphosphate; alcohol slows it',
    'In type 2 diabetes the liver keeps making glucose when it should stop. Glucose-6-phosphatase deficiency (von Gierke disease) causes low blood sugar.',
    'glycolysis lactate transamination lipolysis', 'glu a1c',
    [['Why can’t muscle send its glucose out to the blood?', ['It lacks glucose-6-phosphatase', 'It has no glycogen', 'It has no mitochondria', 'Insulin destroys the glucose'], 0, 'Without that enzyme, glucose stays phosphorylated and trapped in the fibre.']]);

  P('lactate', 'energy', 'hm', '00620', 'Lactate and the Cori cycle', 'Muscle and red cells make it; liver, heart and slow fibres use it',
    'When glycolysis outruns the mitochondria, pyruvate becomes lactate, which frees NAD⁺ so glycolysis can continue. Lactate is a fuel, not a waste product.',
    'Glucose → 2 lactate (+2 ATP) in muscle; 2 lactate → glucose (−6 ATP) in liver', `
Pyruvate + NADH > Lactate + NAD⁺ | L-lactate dehydrogenase | 1.1.1.27 | Runs both ways | key
Lactate > Pyruvate | L-lactate dehydrogenase | 1.1.1.27 | In heart, slow muscle and liver
Pyruvate > Alanine | Alanine transaminase | 2.6.1.2 | The parallel glucose–alanine cycle carries nitrogen to the liver`,
    'Hard exercise and low oxygen', 'Trained mitochondria, which clear lactate faster',
    'Lactate does not cause next-day soreness. Very high resting lactate is a sign of poor oxygen delivery in serious illness.',
    'glycolysis gluconeogenesis transamination', 'alt',
    [['What does making lactate do for a hard-working muscle?', ['Recycles NAD⁺ so glycolysis can go on', 'Stores fat', 'Makes oxygen', 'Builds protein'], 0, 'Glycolysis stops without NAD⁺. Making lactate gives it back.']]);

  P('shuttles', 'energy', 'h', '00190', 'NADH shuttles', 'Between cytosol and mitochondria',
    'NADH made in glycolysis cannot cross into mitochondria. Two shuttles carry its electrons in instead.',
    'Malate–aspartate shuttle: about 2.5 ATP per NADH. Glycerol phosphate shuttle: about 1.5', `
Oxaloacetate + NADH > Malate + NAD⁺ | Malate dehydrogenase (cytosol) | 1.1.1.37 | Malate crosses into the mitochondrion
Malate + NAD⁺ > Oxaloacetate + NADH | Malate dehydrogenase (mitochondria) | 1.1.1.37 | The electrons are now inside
Oxaloacetate + glutamate > Aspartate + 2-oxoglutarate | Aspartate transaminase | 2.6.1.1 | Aspartate goes back out
DHAP + NADH > Glycerol 3-phosphate + NAD⁺ | Glycerol-3-phosphate dehydrogenase (NAD⁺) | 1.1.1.8 | Fast shuttle in muscle and brain
Glycerol 3-phosphate + ubiquinone > DHAP + ubiquinol | Glycerol-3-phosphate dehydrogenase (membrane) | 1.1.5.3 | Enters the chain at ubiquinone`,
    'High glycolysis', 'A backlog of NADH inside the mitochondria',
    'Which shuttle a tissue uses is why textbooks give 30 or 32 ATP per glucose rather than one number.',
    'oxphos glycolysis tca', '',
    [['Why do shuttles exist?', ['NADH cannot cross the inner mitochondrial membrane', 'ATP is too heavy', 'Oxygen blocks it', 'Glucose is toxic'], 0, 'Only its electrons get in, carried by malate or glycerol 3-phosphate.']]);

  P('creatine', 'energy', 'h', '00330', 'Creatine and phosphocreatine', 'Made in kidney and liver, used in muscle and brain',
    'A rechargeable battery beside the muscle machinery. It refills ATP within a fraction of a second, for about the first 10 seconds of all-out effort.',
    'Phosphocreatine + ADP ⇌ creatine + ATP', `
Arginine + glycine > Guanidinoacetate + ornithine | Glycine amidinotransferase | 2.1.4.1 | In the kidney | key
Guanidinoacetate + SAM > Creatine | Guanidinoacetate N-methyltransferase | 2.1.1.2 | In the liver; uses a methyl group
Creatine + ATP > Phosphocreatine + ADP | Creatine kinase | 2.7.3.2 | Charges at rest, discharges in effort`,
    'Rest and recovery recharge it', 'Creatine itself turns down the first enzyme',
    'Creatine breaks down without an enzyme to creatinine at a steady rate, so blood creatinine estimates kidney function and rises with muscle mass.',
    'arginine methionine oxphos', 'ck egfr',
    [['Which effort leans most on phosphocreatine?', ['A 5-second sprint', 'A marathon', 'Sleep', 'A 40-minute jog'], 0, 'The store is small and fast, and is largely spent within about 10 seconds.']]);

  /* ═══ sugars ═══ */
  P('glycogenesis', 'carb', 'hm', '00500', 'Glycogen building', 'Cytosol of liver and muscle',
    'Stores glucose as a branched chain. An adult holds very roughly 100 g in the liver, for the whole body, and 400 g in muscle, for that muscle only.',
    'Glucose + ATP + UTP → glycogen (one unit longer) + ADP + UDP + 2 Pi', `
Glucose 6-phosphate > Glucose 1-phosphate | Phosphoglucomutase | 5.4.2.2
Glucose 1-phosphate + UTP > UDP-glucose | UTP–glucose-1-phosphate uridylyltransferase | 2.7.7.9
UDP-glucose > First short chain | Glycogenin glucosyltransferase | 2.4.1.186 | The protein at the core
UDP-glucose + chain > Longer chain | Glycogen(starch) synthase | 2.4.1.11 | Adds α-1,4 links | key
Straight chain > Branched chain | 1,4-α-glucan branching enzyme | 2.4.1.18 | Adds α-1,6 branches, giving more ends to work on`,
    'Insulin, a high glucose 6-phosphate, and emptied muscle after training', 'Glucagon and adrenaline',
    'Branching enzyme deficiency (Andersen disease) makes long, poorly soluble chains that damage the liver.',
    'glycogenolysis glycolysis', 'glu',
    [['Which hormone switches on glycogen building?', ['Insulin', 'Glucagon', 'Adrenaline', 'Cortisol only'], 0, 'Insulin signals plenty, so glucose is stored.']]);

  P('glycogenolysis', 'carb', 'hm', '00500', 'Glycogen breakdown', 'Cytosol of liver and muscle',
    'Releases stored glucose within seconds: the liver to steady blood sugar, muscle to power itself.',
    'Glycogen + Pi → glucose 1-phosphate + shorter glycogen', `
Glycogen + Pi > Glucose 1-phosphate | Glycogen phosphorylase | 2.4.1.1 | Needs vitamin B6 | key
Branch point > Free glucose + straight chain | Amylo-α-1,6-glucosidase (debranching enzyme) | 3.2.1.33
Glucose 1-phosphate > Glucose 6-phosphate | Phosphoglucomutase | 5.4.2.2
Glucose 6-phosphate > Glucose | Glucose-6-phosphatase | 3.1.3.9 | Liver only, for the blood`,
    'Glucagon (liver), adrenaline, calcium and AMP (muscle)', 'Insulin, ATP and glucose 6-phosphate',
    'McArdle disease, a missing muscle phosphorylase, causes cramps early in exercise that ease with a “second wind”. Pompe disease is a lysosome fault.',
    'glycogenesis glycolysis gluconeogenesis', 'glu ck',
    [['What makes muscle glycogen break down the moment you start to move?', ['Calcium from contraction and rising AMP', 'Insulin', 'Vitamin C', 'Bile'], 0, 'The same calcium that triggers contraction switches on breakdown.']]);

  P('ppp', 'carb', 'hpm', '00030', 'Pentose phosphate pathway', 'Cytosol; busy in liver, fat, adrenal and red blood cells',
    'A side road from glycolysis that makes NADPH, for building fats and fighting oxidation, and ribose for DNA and RNA.',
    'Glucose 6-phosphate + 2 NADP⁺ + H₂O → ribulose 5-phosphate + 2 NADPH + CO₂', `
Glucose 6-phosphate > 6-phosphogluconolactone | Glucose-6-phosphate dehydrogenase (NADP⁺) | 1.1.1.49 | Makes NADPH | key
6-phosphogluconolactone > 6-phosphogluconate | 6-phosphogluconolactonase | 3.1.1.31
6-phosphogluconate > Ribulose 5-phosphate + CO₂ | Phosphogluconate dehydrogenase (NADP⁺, decarboxylating) | 1.1.1.44 | Makes NADPH
Ribulose 5-phosphate > Ribose 5-phosphate | Ribose-5-phosphate isomerase | 5.3.1.6 | For DNA and RNA
Pentoses > Seven- and three-carbon sugars | Transketolase | 2.2.1.1 | Needs thiamine
Seven + three carbons > Fructose 6-phosphate + four carbons | Transaldolase | 2.2.1.2 | Returns carbon to glycolysis`,
    'A shortage of NADPH, and insulin', 'Plenty of NADPH',
    'G6PD deficiency affects several hundred million people. Red cells can burst after fava beans, some infections or certain medicines.',
    'glutathione fasynth nucsynth glycolysis', 'hgb',
    [['What are the two main products of this pathway?', ['NADPH and ribose 5-phosphate', 'ATP and lactate', 'Ketones and CO₂', 'Urea and water'], 0, 'NADPH for building and defence, ribose for DNA and RNA. It makes no ATP directly.']]);

  P('fructose', 'carb', 'h', '00051', 'Fructose metabolism', 'Mainly small intestine and liver',
    'Turns fructose from fruit, honey and table sugar into glycolysis intermediates. It joins below the main control point, so large loads are pushed towards fat.',
    'Fructose + 2 ATP → glyceraldehyde 3-phosphate + DHAP + 2 ADP', `
Fructose > Fructose 1-phosphate | Ketohexokinase (fructokinase) | 2.7.1.3 | Fast, with little braking | key
Fructose 1-phosphate > DHAP + glyceraldehyde | Fructose-bisphosphate aldolase (aldolase B) | 4.1.2.13
Glyceraldehyde > Glyceraldehyde 3-phosphate | Triokinase | 2.7.1.28`,
    'Fructose itself', 'Little feedback control',
    'Hereditary fructose intolerance (aldolase B) causes vomiting and low blood sugar after fruit or sugar. Fructokinase deficiency is harmless.',
    'glycolysis fasynth polyol', 'tg alt',
    [['Why can a large fructose load turn into liver fat more easily?', ['It enters after the main control point of glycolysis', 'It has more calories than fat', 'It blocks insulin fully', 'It cannot be absorbed'], 0, 'It skips phosphofructokinase, the step that normally limits the flow.']]);

  P('galactose', 'carb', 'hm', '00052', 'Galactose (Leloir pathway)', 'Mainly liver',
    'Converts galactose, half of milk sugar, into glucose.',
    'Galactose + ATP → glucose 1-phosphate + ADP', `
Lactose > Glucose + galactose | Lactase | 3.2.1.108 | On the gut lining; falls after childhood in most people
Galactose > Galactose 1-phosphate | Galactokinase | 2.7.1.6
Galactose 1-phosphate + UDP-glucose > Glucose 1-phosphate + UDP-galactose | UDP-glucose–hexose-1-phosphate uridylyltransferase | 2.7.7.12 | Missing in classic galactosemia | key
UDP-galactose > UDP-glucose | UDP-glucose 4-epimerase | 5.1.3.2`,
    'Galactose arriving from milk', 'Product build-up',
    'Classic galactosemia is found by newborn screening, because it harms the liver, eyes and brain early. Lactose intolerance is different: undigested lactose feeds gut bacteria.',
    'glycolysis glycogenesis polyol', '',
    [['Lactose intolerance is a shortage of which enzyme?', ['Lactase', 'Galactokinase', 'Amylase', 'Pepsin'], 0, 'Lactase splits lactose at the gut wall. Galactosemia is a fault further on.']]);

  P('polyol', 'carb', 'h', '00051', 'Polyol (sorbitol) pathway', 'Lens, nerve, retina, kidney, seminal vesicles',
    'Turns extra glucose into sorbitol and then fructose. It is quiet at normal blood sugar and busy when blood sugar is high.',
    'Glucose + NADPH + NAD⁺ → fructose + NADP⁺ + NADH', `
Glucose + NADPH > Sorbitol | Aldose reductase | 1.1.1.21 | Uses up NADPH | key
Sorbitol + NAD⁺ > Fructose | L-iditol 2-dehydrogenase (sorbitol dehydrogenase) | 1.1.1.14`,
    'High glucose in tissues that do not need insulin to take it up', 'Normal blood glucose',
    'Sorbitol build-up and lost NADPH are part of how long-term high blood sugar harms the lens, nerves and retina.',
    'fructose glutathione', 'glu a1c',
    [['When does the polyol pathway matter most?', ['When blood sugar stays high', 'During sleep', 'In vitamin C deficiency', 'After a protein meal'], 0, 'Aldose reductase binds glucose weakly, so it only gets busy at high levels.']]);

  P('uronic', 'carb', 'hp', '00040 00053', 'Glucuronate and vitamin C', 'Liver; vitamin C is made in most animals and plants, but not in people',
    'Makes glucuronic acid, the tag the liver uses to clear bilirubin, hormones and medicines. Most animals carry on to vitamin C. People lost the last enzyme.',
    'UDP-glucose + 2 NAD⁺ + H₂O → UDP-glucuronate + 2 NADH', `
UDP-glucose > UDP-glucuronate | UDP-glucose 6-dehydrogenase | 1.1.1.22 | | key
Glucuronate > L-gulonate | Glucuronate reductase | 1.1.1.19
L-gulono-1,4-lactone > Vitamin C (ascorbate) | L-gulonolactone oxidase | 1.1.3.8 | Broken gene in people, other apes and guinea pigs`,
    'Demand for detox tags', 'Product build-up',
    'Because the last enzyme is missing, people without vitamin C in food develop scurvy: bleeding gums and poor wound healing.',
    'bilirubin xeno gag', '',
    [['Why do people need vitamin C in food when dogs don’t?', ['We lost a working L-gulonolactone oxidase', 'Dogs do not use vitamin C', 'We have no liver', 'We cannot absorb glucose'], 0, 'The gene is still in our genome, but it is broken.']]);

  P('hexosamine', 'carb', 'hpm', '00520', 'Amino sugars (hexosamine pathway)', 'Cytosol',
    'Diverts a few percent of glucose into UDP-GlcNAc, the building block for sugar chains on proteins, for cartilage, and for chitin in fungi and insects.',
    'Fructose 6-phosphate + glutamine + acetyl-CoA + UTP → UDP-GlcNAc + glutamate + CoA + PPi', `
Fructose 6-phosphate + glutamine > Glucosamine 6-phosphate | Glutamine–fructose-6-phosphate transaminase (isomerizing) | 2.6.1.16 | | key
Glucosamine 6-phosphate + acetyl-CoA > N-acetylglucosamine 6-phosphate | Glucosamine-phosphate N-acetyltransferase | 2.3.1.4
N-acetylglucosamine 6-phosphate > N-acetylglucosamine 1-phosphate | Phosphoacetylglucosamine mutase | 5.4.2.3
N-acetylglucosamine 1-phosphate + UTP > UDP-GlcNAc | UDP-N-acetylglucosamine diphosphorylase | 2.7.7.23`,
    'Plenty of glucose, glutamine and acetyl-CoA', 'UDP-GlcNAc',
    'UDP-GlcNAc also tags proteins inside the cell, a nutrient sensor that is studied in diabetes.',
    'nglycan gag glycolysis', '',
    [['UDP-GlcNAc is mainly used to…', ['Build sugar chains and structural sugars', 'Make ATP', 'Carry oxygen', 'Burn fat'], 0, 'It feeds glycoproteins, cartilage and chitin.']]);

  P('nglycan', 'carb', 'hpm', '00510 00513', 'N-glycan building', 'Endoplasmic reticulum, then Golgi',
    'Attaches a ready-made tree of 14 sugars to new proteins, then trims it. The tree helps folding and acts as an address label.',
    'Protein + dolichol-linked tree → glycoprotein', `
Dolichol phosphate + UDP-GlcNAc > First sugar on dolichol | UDP-GlcNAc–dolichyl-phosphate N-acetylglucosaminephosphotransferase | 2.7.8.15 | Blocked by tunicamycin | key
14-sugar tree > Protein asparagine | Dolichyl-diphosphooligosaccharide–protein glycotransferase | 2.4.99.18 | Moves the whole tree at once
Tree on protein > Trimmed tree | Mannosyl-oligosaccharide glucosidase | 3.2.1.106 | Starts the folding check
Trimmed tree > Complex glycan | Alpha-1,3-mannosyl-glycoprotein 2-β-N-acetylglucosaminyltransferase | 2.4.1.101 | In the Golgi`,
    'Protein production', 'A shortage of dolichol or sugar donors',
    'Congenital disorders of glycosylation affect many organs at once, because so many proteins carry these trees.',
    'hexosamine cholesterol', '',
    [['Where is the sugar tree first attached to a new protein?', ['Endoplasmic reticulum', 'Mitochondria', 'Nucleus', 'Outside the cell'], 0, 'It is attached in the ER and remodelled in the Golgi.']]);

  P('gag', 'carb', 'h', '00532 00534 00533 00531', 'Glycosaminoglycans', 'Golgi and cell surface; broken down in lysosomes',
    'Builds long, water-holding sugar chains: chondroitin in cartilage, heparan on cell surfaces, hyaluronan in joints and skin.',
    'Alternating amino sugar + uronic acid units, most of them sulfated', `
Core protein + UDP-xylose > Xylose on serine | Protein xylosyltransferase | 2.4.2.26 | Starts chondroitin and heparan chains | key
UDP-GlcNAc + UDP-glucuronate > Hyaluronan | Hyaluronan synthase | 2.4.1.212 | Made at the cell membrane, with no core protein
Chondroitin + PAPS > Chondroitin 4-sulfate | Chondroitin 4-sulfotransferase | 2.8.2.5 | Sulfate holds water
Old chains > Shorter chains | L-iduronidase | 3.2.1.76 | In lysosomes`,
    'Growth signals and loading of cartilage', 'Age and inflammation',
    'Missing lysosomal enzymes cause the mucopolysaccharidoses, such as Hurler syndrome (iduronidase).',
    'hexosamine uronic sulfur', '',
    [['Why does cartilage resist squashing?', ['Its sulfated sugar chains hold water', 'It is full of air', 'It is made of calcium only', 'It contains muscle'], 0, 'Negative charges draw in water, which pushes back under load.']]);

  /* ═══ fats and steroids ═══ */
  P('lipolysis', 'lipid', 'h', '00561', 'Lipolysis: releasing stored fat', 'Fat cells, and droplets inside muscle',
    'Breaks stored triglyceride into three fatty acids and glycerol, which travel to muscle, heart and liver.',
    'Triglyceride + 3 H₂O → 3 fatty acids + glycerol', `
Triglyceride > Diacylglycerol + fatty acid | Triacylglycerol lipase (ATGL) | 3.1.1.3 | | key
Diacylglycerol > Monoacylglycerol + fatty acid | Hormone-sensitive lipase | 3.1.1.79 | Switched on by adrenaline
Monoacylglycerol > Glycerol + fatty acid | Acylglycerol lipase | 3.1.1.23
Glycerol > Glycerol 3-phosphate | Glycerol kinase | 2.7.1.30 | In the liver; can become glucose`,
    'Adrenaline, noradrenaline, fasting and exercise', 'Insulin, even at low levels',
    'In insulin resistance, fat cells keep releasing fatty acids, which raises liver fat and triglycerides.',
    'betaox tagsynth gluconeogenesis', 'tg ins',
    [['Which hormone most strongly stops fat release?', ['Insulin', 'Adrenaline', 'Glucagon', 'Growth hormone'], 0, 'Even a small rise in insulin slows lipolysis.']]);

  P('betaox', 'lipid', 'hpm', '00071', 'Beta-oxidation: burning fat', 'Mitochondrial matrix; very long chains start in peroxisomes',
    'Cuts fatty acids two carbons at a time into acetyl-CoA. It is the main fuel at rest and in easy exercise.',
    'Palmitate (16 carbons) → 8 acetyl-CoA + 7 FADH₂ + 7 NADH, about 106 ATP net', `
Fatty acid + CoA + ATP > Acyl-CoA | Long-chain-fatty-acid–CoA ligase | 6.2.1.3 | Costs the equal of 2 ATP
Acyl-CoA + carnitine > Acylcarnitine | Carnitine O-palmitoyltransferase (CPT1) | 2.3.1.21 | The gate into the mitochondrion | key
Acyl-CoA > Trans-2-enoyl-CoA | Medium-chain acyl-CoA dehydrogenase (one of a set by length) | 1.3.8.7 | Makes FADH₂
Trans-2-enoyl-CoA > 3-hydroxyacyl-CoA | Enoyl-CoA hydratase | 4.2.1.17 | Adds water
3-hydroxyacyl-CoA > 3-oxoacyl-CoA | 3-hydroxyacyl-CoA dehydrogenase | 1.1.1.35 | Makes NADH
3-oxoacyl-CoA + CoA > Acetyl-CoA + shorter acyl-CoA | Acetyl-CoA C-acyltransferase (thiolase) | 2.3.1.16 | Then round again`,
    'Fasting, easy steady exercise, and training that adds mitochondria', 'Malonyl-CoA, made when carbohydrate is plentiful, closes the CPT1 gate',
    'MCAD deficiency is on newborn screening: fasting can cause dangerous low blood sugar with few ketones.',
    'tca ketogenesis lipolysis propionate', 'tg',
    [['What carries long-chain fatty acids into the mitochondrion?', ['Carnitine', 'Insulin', 'Hemoglobin', 'Bile'], 0, 'CPT1 swaps CoA for carnitine so the fatty acid can cross.']]);

  P('ketogenesis', 'lipid', 'h', '00650', 'Ketogenesis: making ketones', 'Liver mitochondria',
    'In a fast or on very low carbohydrate, the liver turns acetyl-CoA into ketones, a water-soluble fuel the brain can use.',
    '2 acetyl-CoA → acetoacetate + 2 CoA', `
2 acetyl-CoA > Acetoacetyl-CoA | Acetyl-CoA C-acetyltransferase | 2.3.1.9
Acetoacetyl-CoA + acetyl-CoA > HMG-CoA | Hydroxymethylglutaryl-CoA synthase | 2.3.3.10 | | key
HMG-CoA > Acetoacetate + acetyl-CoA | Hydroxymethylglutaryl-CoA lyase | 4.1.3.4
Acetoacetate + NADH > β-hydroxybutyrate | 3-hydroxybutyrate dehydrogenase | 1.1.1.30 | The main ketone in blood`,
    'Low insulin, high glucagon and plenty of fatty acids', 'Insulin and carbohydrate',
    'Nutritional ketosis is mild. Diabetic ketoacidosis is an emergency in which, without insulin, ketones rise far enough to make the blood acidic.',
    'ketolysis betaox cholesterol', 'glu ins',
    [['Which organ makes ketones but cannot burn them?', ['Liver', 'Brain', 'Heart', 'Muscle'], 0, 'The liver lacks the transferase that turns acetoacetate back into fuel.']]);

  P('ketolysis', 'lipid', 'h', '00650', 'Ketolysis: burning ketones', 'Mitochondria of brain, heart and muscle',
    'Turns ketones back into acetyl-CoA. After a few days of fasting, ketones can supply more than half of the brain’s energy.',
    'Acetoacetate + succinyl-CoA + CoA → 2 acetyl-CoA + succinate', `
β-hydroxybutyrate + NAD⁺ > Acetoacetate + NADH | 3-hydroxybutyrate dehydrogenase | 1.1.1.30
Acetoacetate + succinyl-CoA > Acetoacetyl-CoA + succinate | 3-oxoacid CoA-transferase | 2.8.3.5 | Missing in liver | key
Acetoacetyl-CoA + CoA > 2 acetyl-CoA | Acetyl-CoA C-acetyltransferase | 2.3.1.9`,
    'Ketones in the blood', 'Low ketones',
    'Deficiency of the transferase causes repeated bouts of ketoacidosis from childhood.',
    'ketogenesis tca', '',
    [['Why does ketone use spare muscle in a long fast?', ['The brain needs less glucose made from amino acids', 'Ketones build protein', 'Ketones stop breathing', 'Muscle stops working'], 0, 'Less demand for new glucose means less muscle protein broken down to make it.']]);

  P('fasynth', 'lipid', 'hpm', '00061', 'Making fatty acids', 'Cytosol of liver and fat cells; plastids in plants',
    'Turns extra carbohydrate into fat, two carbons at a time, using NADPH.',
    '8 acetyl-CoA + 7 ATP + 14 NADPH → palmitate + 7 ADP + 7 Pi + 14 NADP⁺ + 8 CoA + 6 H₂O', `
Citrate + CoA + ATP > Acetyl-CoA + oxaloacetate | ATP citrate synthase (citrate lyase) | 2.3.3.8 | Brings carbon out of the mitochondrion
Acetyl-CoA + CO₂ > Malonyl-CoA | Acetyl-CoA carboxylase | 6.4.1.2 | Uses biotin and ATP | key
Malonyl-CoA + acetyl-CoA > Palmitate | Fatty-acid synthase system | 2.3.1.85 | One large enzyme that runs seven rounds`,
    'Insulin, citrate and a carbohydrate surplus', 'Glucagon, AMP-activated kinase (exercise) and palmitoyl-CoA',
    'When this runs high in the liver, fat builds up there and more triglyceride leaves in VLDL.',
    'tagsynth elongation ppp betaox', 'tg alt',
    [['Malonyl-CoA builds fat. What else does it do?', ['Blocks fat from entering mitochondria to be burned', 'Makes glucose', 'Carries oxygen', 'Raises ketones'], 0, 'It shuts the CPT1 gate, so a cell does not build and burn fat at the same time.']]);

  P('elongation', 'lipid', 'hpm', '00062 01040 00591 00592', 'Longer and unsaturated fats (omega-3 and omega-6)', 'Endoplasmic reticulum',
    'Adds carbons and double bonds. People cannot place the double bonds that define omega-3 and omega-6, so those two must come from food.',
    'α-linolenic acid (18:3) → EPA (20:5) → DHA (22:6), a slow conversion in people', `
Stearoyl-CoA > Oleoyl-CoA | Stearoyl-CoA 9-desaturase | 1.14.19.1 | Makes the main fat in olive oil
α-linolenoyl-CoA > Stearidonoyl-CoA | Acyl-CoA 6-desaturase | 1.14.19.3 | Omega-3 and omega-6 compete here | key
18-carbon acyl-CoA + malonyl-CoA > 20-carbon acyl-CoA | Very-long-chain 3-oxoacyl-CoA synthase | 2.3.1.199 | Adds two carbons
20:4 omega-3 acyl-CoA > EPA-CoA | Acyl-CoA (8-3)-desaturase | 1.14.19.44`,
    'Insulin and a low intake of ready-made long fats', 'Long-chain polyunsaturated fats from food',
    'Conversion of plant omega-3 to DHA is low in most adults, which is why fish or algae raise the omega-3 index more.',
    'eicosanoids fasynth phospholipid', 'o3',
    [['Why are omega-3 and omega-6 called essential?', ['People lack the enzymes to make them', 'They contain protein', 'They cannot be stored', 'They hold vitamins'], 0, 'Plants can add those double bonds. Animals cannot.']]);

  P('tagsynth', 'lipid', 'hpm', '00561', 'Making triglyceride', 'Endoplasmic reticulum of liver, fat and gut cells',
    'Joins three fatty acids to glycerol, the densest way the body stores energy.',
    'Glycerol 3-phosphate + 3 acyl-CoA + H₂O → triglyceride + 3 CoA + Pi', `
Glycerol 3-phosphate + acyl-CoA > Lysophosphatidate | Glycerol-3-phosphate 1-O-acyltransferase | 2.3.1.15 | | key
Lysophosphatidate + acyl-CoA > Phosphatidate | 1-acylglycerol-3-phosphate O-acyltransferase | 2.3.1.51
Phosphatidate > Diacylglycerol | Phosphatidate phosphatase (lipin) | 3.1.3.4
Diacylglycerol + acyl-CoA > Triglyceride | Diacylglycerol O-acyltransferase | 2.3.1.20`,
    'Insulin and a supply of fatty acids', 'Glucagon and adrenaline',
    'When fat cells cannot expand enough, triglyceride settles in liver and muscle, where it goes with insulin resistance.',
    'lipolysis fasynth phospholipid', 'tg',
    [['Gram for gram, how does fat compare with carbohydrate as an energy store?', ['More than double the energy', 'The same', 'Half', 'It holds none'], 0, 'About 9 kcal per gram against 4, and fat is stored with almost no water.']]);

  P('phospholipid', 'lipid', 'hpm', '00564 00565', 'Membrane phospholipids', 'Endoplasmic reticulum',
    'Makes the molecules that form every cell membrane, and choline-based signals.',
    'Choline + ATP + CTP + diacylglycerol → phosphatidylcholine + ADP + CMP + PPi', `
Choline + ATP > Phosphocholine | Choline kinase | 2.7.1.32
Phosphocholine + CTP > CDP-choline | Choline-phosphate cytidylyltransferase | 2.7.7.15 | | key
CDP-choline + diacylglycerol > Phosphatidylcholine | Diacylglycerol cholinephosphotransferase | 2.7.8.2
Phosphatidylethanolamine + 3 SAM > Phosphatidylcholine | Phosphatidylethanolamine N-methyltransferase | 2.1.1.17 | Liver backup route
Phosphatidylcholine > Lysophospholipid + arachidonate | Phospholipase A2 | 3.1.1.4 | Starts eicosanoid signals`,
    'Cell growth and a membrane short of phosphatidylcholine', 'Enough phosphatidylcholine',
    'Too little choline lets fat build up in the liver, because VLDL needs phosphatidylcholine to leave.',
    'eicosanoids sphingolipid methionine tagsynth', 'alt',
    [['What are cell membranes mostly built from?', ['Phospholipids', 'Triglycerides', 'Glycogen', 'Collagen'], 0, 'Their water-loving heads and water-avoiding tails line up into a double layer.']]);

  P('sphingolipid', 'lipid', 'hpm', '00600 00601 00603 00604', 'Sphingolipids', 'Endoplasmic reticulum and Golgi; broken down in lysosomes',
    'Makes ceramide, myelin’s sphingomyelin, and the sugar-tipped fats on nerve cells and red blood cells.',
    'Serine + palmitoyl-CoA → → ceramide → sphingomyelin or glycolipids', `
Serine + palmitoyl-CoA > 3-ketosphinganine | Serine C-palmitoyltransferase | 2.3.1.50 | Needs vitamin B6 | key
Sphinganine + acyl-CoA > Dihydroceramide | Sphingosine N-acyltransferase (ceramide synthase) | 2.3.1.24
Ceramide + phosphatidylcholine > Sphingomyelin | Sphingomyelin synthase | 2.7.8.27
Ceramide + UDP-glucose > Glucosylceramide | Ceramide glucosyltransferase | 2.4.1.80
Glucosylceramide > Ceramide + glucose | Glucosylceramidase | 3.2.1.45 | In lysosomes`,
    'Supply of palmitate and serine', 'Ceramide sensors (ORMDL proteins)',
    'Lysosome faults cause Gaucher, Tay-Sachs, Niemann-Pick, Fabry and Krabbe diseases. High ceramides go with insulin resistance and heart risk.',
    'phospholipid serine', '',
    [['Which tissue is richest in sphingomyelin?', ['Myelin around nerves', 'Bone mineral', 'Hair', 'Blood plasma'], 0, 'It insulates nerve fibres and speeds up signals.']]);

  P('cholesterol', 'lipid', 'hpm', '00900 00100', 'Cholesterol (mevalonate pathway)', 'Cytosol and endoplasmic reticulum, mostly liver',
    'Builds cholesterol from acetyl-CoA in about 30 steps. The same road makes coenzyme Q, dolichol, and the anchors that hold signalling proteins to membranes.',
    '18 acetyl-CoA + 18 ATP + 16 NADPH + 11 O₂ → 1 cholesterol, approximately', `
Acetoacetyl-CoA + acetyl-CoA > HMG-CoA | Hydroxymethylglutaryl-CoA synthase | 2.3.3.10
HMG-CoA + 2 NADPH > Mevalonate | Hydroxymethylglutaryl-CoA reductase (NADPH) | 1.1.1.34 | The step statins block | key
Mevalonate > Mevalonate 5-phosphate | Mevalonate kinase | 2.7.1.36
Isopentenyl-PP + dimethylallyl-PP > Farnesyl-PP | (2E,6E)-farnesyl diphosphate synthase | 2.5.1.10 | Branch point to CoQ and dolichol
2 farnesyl-PP > Squalene | Squalene synthase | 2.5.1.21 | Now committed to sterols
Squalene > Squalene epoxide | Squalene monooxygenase | 1.14.14.17 | Needs oxygen
Squalene epoxide > Lanosterol | Lanosterol synthase | 5.4.99.7 | Closes the four rings
7-dehydrocholesterol > Cholesterol | 7-dehydrocholesterol reductase | 1.3.1.21`,
    'Low cholesterol in the cell (SREBP-2), and insulin', 'Cholesterol itself, glucagon and AMP-activated kinase',
    'Familial hypercholesterolemia is a fault in clearing LDL, not in making cholesterol. Smith-Lemli-Opitz syndrome is a fault in the last step.',
    'bile steroid vitd coq mep', 'ldl apob hdl',
    [['Which enzyme do statins block?', ['HMG-CoA reductase', 'Lipase', 'Hexokinase', 'Squalene synthase'], 0, 'Blocking it lowers the liver’s own cholesterol, so the liver pulls more LDL from the blood.']]);

  P('bile', 'lipid', 'hm', '00120 00121', 'Bile acids', 'Liver, then gut bacteria',
    'Turns cholesterol into detergents that let you absorb fat. It is the main way cholesterol leaves the body.',
    'Cholesterol → cholic and chenodeoxycholic acid; about 95% is reabsorbed and reused', `
Cholesterol > 7α-hydroxycholesterol | Cholesterol 7α-monooxygenase | 1.14.14.23 | | key
Cholesterol > 27-hydroxycholesterol | Cholestanetriol 26-monooxygenase (CYP27A1) | 1.14.15.15 | The alternative route
Choloyl-CoA + glycine or taurine > Bile salt | Bile acid-CoA:amino acid N-acyltransferase | 2.3.1.65 | Makes it a better detergent
Bile salt > Free bile acid | Choloylglycine hydrolase | 3.5.1.24 | By gut bacteria, which go on to make secondary bile acids`,
    'Cholesterol in the liver', 'Returning bile acids, through FXR and FGF19',
    'Soluble fibre and bile-acid binders lower LDL because lost bile acids must be replaced from cholesterol. Gallstones form when bile holds too much cholesterol.',
    'cholesterol scfa', 'ldl',
    [['How does soluble fibre help lower LDL?', ['It carries bile acids out, so the liver uses cholesterol to make more', 'It dissolves plaque', 'It blocks insulin', 'It burns fat directly'], 0, 'The liver takes LDL from the blood to replace the bile acids.']]);

  P('steroid', 'lipid', 'h', '00140', 'Steroid hormones', 'Adrenal glands, testes, ovaries, placenta',
    'Turns cholesterol into cortisol, aldosterone, testosterone, estradiol and progesterone.',
    'Cholesterol → pregnenolone → all steroid hormones', `
Cholesterol > Pregnenolone | Cholesterol monooxygenase (side-chain-cleaving, CYP11A1) | 1.14.15.6 | In mitochondria | key
Pregnenolone > Progesterone | 3β-hydroxy-Δ5-steroid dehydrogenase | 1.1.1.145
Progesterone > 17α-hydroxyprogesterone | Steroid 17α-monooxygenase (CYP17A1) | 1.14.14.19 | Leads to cortisol and sex hormones
17α-hydroxyprogesterone > 11-deoxycortisol | Steroid 21-monooxygenase (CYP21A2) | 1.14.14.16
11-deoxycortisol > Cortisol | Steroid 11β-monooxygenase (CYP11B1) | 1.14.15.4
Androstenedione > Testosterone | 17β-hydroxysteroid dehydrogenase | 1.1.1.51
Testosterone > Estradiol | Aromatase | 1.14.14.14 | Also in fat tissue
Testosterone > Dihydrotestosterone | 3-oxo-5α-steroid 4-dehydrogenase (5α-reductase) | 1.3.1.22 | In skin and prostate`,
    'ACTH (adrenal) and LH (testes and ovaries)', 'The hormones themselves, by feedback on the brain',
    '21-hydroxylase deficiency is the commonest cause of congenital adrenal hyperplasia and is on newborn screening.',
    'cholesterol catechol', 'tt ft cort',
    [['Every steroid hormone starts from…', ['Cholesterol', 'Tyrosine', 'Glucose', 'Vitamin C'], 0, 'Cutting cholesterol’s side chain gives pregnenolone, the parent of them all.']]);

  P('eicosanoids', 'lipid', 'h', '00590', 'Eicosanoids: prostaglandins and leukotrienes', 'Most cells, close to where they act',
    'Turns 20-carbon fats from membranes into short-lived local signals for pain, fever, clotting and airway tone.',
    'Arachidonate + 2 O₂ → prostaglandins, thromboxane or leukotrienes', `
Membrane phospholipid > Arachidonate | Phospholipase A2 | 3.1.1.4 | Blocked indirectly by cortisol | key
Arachidonate > Prostaglandin H2 | Prostaglandin-endoperoxide synthase (COX-1, COX-2) | 1.14.99.1 | Blocked by aspirin and ibuprofen | key
Prostaglandin H2 > Prostaglandin E2 | Prostaglandin-E synthase | 5.3.99.3 | Pain, fever, stomach protection
Prostaglandin H2 > Thromboxane A2 | Thromboxane-A synthase | 5.3.99.5 | In platelets; promotes clotting
Prostaglandin H2 > Prostacyclin | Prostaglandin-I synthase | 5.3.99.4 | In vessel walls; opposes clotting
Arachidonate > Leukotriene A4 | Arachidonate 5-lipoxygenase | 1.13.11.34 | Tightens airways in asthma`,
    'Injury, infection and immune signals', 'Cortisol; omega-3 fats compete and give milder signals',
    'Some people with asthma react to aspirin: blocking COX pushes more arachidonate towards leukotrienes.',
    'elongation phospholipid', 'crp o3',
    [['Aspirin and ibuprofen act on which enzyme?', ['Cyclooxygenase (COX)', 'Lipoxygenase', 'Lactase', 'Aromatase'], 0, 'COX makes prostaglandin H2, the parent of prostaglandins and thromboxane.']]);

  P('propionate', 'lipid', 'hm', '00640', 'Propionate: odd-chain fats', 'Mitochondria',
    'Handles the three-carbon piece left from odd-chain fats, some amino acids and gut fermentation, and feeds it into the citric acid cycle.',
    'Propionyl-CoA + CO₂ + ATP → succinyl-CoA + ADP + Pi', `
Propionyl-CoA + CO₂ > (S)-methylmalonyl-CoA | Propionyl-CoA carboxylase | 6.4.1.3 | Needs biotin | key
(S)-methylmalonyl-CoA > (R)-methylmalonyl-CoA | Methylmalonyl-CoA epimerase | 5.1.99.1
(R)-methylmalonyl-CoA > Succinyl-CoA | Methylmalonyl-CoA mutase | 5.4.99.2 | Needs vitamin B12`,
    'Supply of propionyl-CoA', 'Lack of biotin or B12',
    'In B12 deficiency, methylmalonic acid builds up, so it is used as a test when a B12 result is borderline.',
    'tca bcaa betaox methionine', 'b12',
    [['Which vitamin does the last step need?', ['B12', 'C', 'D', 'K'], 0, 'Only two human enzymes need B12: this one and methionine synthase.']]);

  /* ═══ amino acids ═══ */
  P('transamination', 'amino', 'hpm', '00250', 'Moving nitrogen: transamination and glutamine', 'Liver, muscle, brain',
    'Passes amino groups between molecules, so spare amino acids can be burned and new ones built. Glutamine carries ammonia safely in the blood.',
    'Amino acid + 2-oxoglutarate ⇌ keto acid + glutamate', `
Alanine + 2-oxoglutarate > Pyruvate + glutamate | Alanine transaminase (ALT) | 2.6.1.2 | Needs vitamin B6
Aspartate + 2-oxoglutarate > Oxaloacetate + glutamate | Aspartate transaminase (AST) | 2.6.1.1 | Needs vitamin B6
Glutamate + NAD⁺ > 2-oxoglutarate + NH₄⁺ | Glutamate dehydrogenase | 1.4.1.3 | Releases ammonia for urea | key
Glutamate + NH₄⁺ + ATP > Glutamine | Glutamine synthetase | 6.3.1.2 | Mops up ammonia
Glutamine > Glutamate + NH₄⁺ | Glutaminase | 3.5.1.2 | In kidney and gut
Aspartate + glutamine > Asparagine + glutamate | Asparagine synthase (glutamine-hydrolysing) | 6.3.5.4`,
    'A protein surplus, fasting and ADP', 'GTP and ATP',
    'ALT and AST leak into blood when liver or muscle cells are damaged, so hard training can raise them too.',
    'urea tca lactate glutathione', 'alt',
    [['Which vitamin do transaminases need?', ['B6', 'B12', 'C', 'E'], 0, 'Its active form, pyridoxal phosphate, holds the amino group during the swap.']]);

  P('urea', 'amino', 'h', '00220', 'Urea cycle', 'Liver: starts in mitochondria, finishes in cytosol',
    'Turns toxic ammonia from protein into harmless urea for the kidneys to remove.',
    'NH₄⁺ + HCO₃⁻ + aspartate + 3 ATP → urea + fumarate + 2 ADP + AMP + 4 Pi', `
NH₄⁺ + HCO₃⁻ + 2 ATP > Carbamoyl phosphate | Carbamoyl-phosphate synthase (ammonia) | 6.3.4.16 | | key
Carbamoyl phosphate + ornithine > Citrulline | Ornithine carbamoyltransferase | 2.1.3.3
Citrulline + aspartate > Argininosuccinate | Argininosuccinate synthase | 6.3.4.5 | Brings the second nitrogen
Argininosuccinate > Arginine + fumarate | Argininosuccinate lyase | 4.3.2.1 | Links to the citric acid cycle
Arginine > Urea + ornithine | Arginase | 3.5.3.1 | Ornithine goes round again`,
    'A high protein intake, fasting, and N-acetylglutamate', 'Low protein intake',
    'Ornithine carbamoyltransferase deficiency is the commonest inherited fault: ammonia rises and affects the brain. Liver failure does the same.',
    'transamination arginine tca pyrimidine', 'egfr',
    [['What is the point of making urea?', ['To remove ammonia safely', 'To store energy', 'To make glucose', 'To carry oxygen'], 0, 'Ammonia is toxic to the brain. Urea is not, and it dissolves well in urine.']]);

  P('bcaa', 'amino', 'hm', '00280', 'Branched-chain amino acid breakdown', 'Starts in muscle, finishes in liver and other tissues',
    'Burns leucine, isoleucine and valine. Leucine is also a signal that switches on muscle protein building.',
    'Leucine → acetyl-CoA + acetoacetate; valine → succinyl-CoA; isoleucine → both kinds', `
Leucine, isoleucine, valine > Branched-chain keto acids | Branched-chain-amino-acid transaminase | 2.6.1.42 | Needs vitamin B6
Branched-chain keto acids > Branched-chain acyl-CoA + CO₂ | 3-methyl-2-oxobutanoate dehydrogenase (BCKDH) | 1.2.4.4 | Needs thiamine | key
Isovaleryl-CoA (from leucine) > 3-methylcrotonyl-CoA | Isovaleryl-CoA dehydrogenase | 1.3.8.4
3-methylcrotonyl-CoA + CO₂ > 3-methylglutaconyl-CoA | Methylcrotonoyl-CoA carboxylase | 6.4.1.4 | Needs biotin`,
    'Exercise and a high intake', 'A kinase that switches BCKDH off when intake is low',
    'Maple syrup urine disease is a missing BCKDH; it is on newborn screening. Higher blood levels of these amino acids go with insulin resistance.',
    'propionate ketogenesis tca', 'ins',
    [['Which amino acid is the strongest signal for muscle building?', ['Leucine', 'Glycine', 'Proline', 'Alanine'], 0, 'Leucine activates mTORC1, but all the essential amino acids are needed to build.']]);

  P('phetyr', 'amino', 'hm', '00360 00350', 'Phenylalanine and tyrosine breakdown', 'Liver',
    'Turns phenylalanine into tyrosine, then burns tyrosine for energy.',
    'Phenylalanine → tyrosine → fumarate + acetoacetate', `
Phenylalanine + O₂ > Tyrosine | Phenylalanine 4-monooxygenase | 1.14.16.1 | Needs tetrahydrobiopterin (BH4) | key
Tyrosine > 4-hydroxyphenylpyruvate | Tyrosine transaminase | 2.6.1.5
4-hydroxyphenylpyruvate > Homogentisate | 4-hydroxyphenylpyruvate dioxygenase | 1.13.11.27
Homogentisate > 4-maleylacetoacetate | Homogentisate 1,2-dioxygenase | 1.13.11.5 | Missing in alkaptonuria
4-fumarylacetoacetate > Fumarate + acetoacetate | Fumarylacetoacetase | 3.7.1.2 | Missing in tyrosinemia type 1`,
    'Phenylalanine itself', 'Lack of BH4',
    'Phenylketonuria (PKU) is found by newborn screening. A low-phenylalanine diet started early protects the brain. It is why diet drinks with aspartame carry a warning.',
    'catechol melanin thyroid tca', '',
    [['What builds up in PKU?', ['Phenylalanine', 'Urea', 'Glycogen', 'Cholesterol'], 0, 'The enzyme that turns it into tyrosine is missing or weak.']]);

  P('catechol', 'amino', 'h', '00350', 'Dopamine, noradrenaline and adrenaline', 'Brain, nerve endings and the adrenal medulla',
    'Builds the messengers of drive, focus and fight-or-flight from tyrosine.',
    'Tyrosine → L-DOPA → dopamine → noradrenaline → adrenaline', `
Tyrosine + O₂ > L-DOPA | Tyrosine 3-monooxygenase | 1.14.16.2 | Needs BH4 and iron | key
L-DOPA > Dopamine + CO₂ | Aromatic-L-amino-acid decarboxylase | 4.1.1.28 | Needs vitamin B6
Dopamine > Noradrenaline | Dopamine β-monooxygenase | 1.14.17.1 | Needs vitamin C and copper
Noradrenaline + SAM > Adrenaline | Phenylethanolamine N-methyltransferase | 2.1.1.28 | Switched on by cortisol
Catecholamines + SAM > Methylated products | Catechol O-methyltransferase | 2.1.1.6 | Clearance
Monoamines + O₂ > Aldehydes | Monoamine oxidase | 1.4.3.4 | Clearance`,
    'Stress, nerve firing and cortisol', 'The catecholamines themselves',
    'Parkinson’s disease is a loss of dopamine-making cells. L-DOPA is used because it crosses into the brain and dopamine does not.',
    'phetyr melanin methionine', 'cort',
    [['Which is the slowest, controlling step?', ['Tyrosine to L-DOPA', 'L-DOPA to dopamine', 'Dopamine to noradrenaline', 'Noradrenaline to adrenaline'], 0, 'Tyrosine monooxygenase sets the pace, so extra tyrosine changes little in a rested person.']]);

  P('melanin', 'amino', 'hpm', '00350', 'Melanin', 'Pigment cells of skin, hair and eyes',
    'Makes the pigments that absorb UV light and colour skin and hair.',
    'Tyrosine → dopaquinone → eumelanin (brown-black) or pheomelanin (red-yellow)', `
Tyrosine + O₂ > Dopaquinone | Tyrosinase | 1.14.18.1 | A copper enzyme | key
Dopachrome > DHICA | L-dopachrome isomerase | 5.3.3.12
Dopaquinone + cysteine > Pheomelanin | No enzyme needed | | Red and blond pigment`,
    'UV light and melanocyte-stimulating hormone', 'Lack of tyrosinase activity',
    'Albinism is most often a fault in tyrosinase or in the transport that feeds pigment cells. It raises the risk of sunburn and skin cancer.',
    'phetyr catechol', '',
    [['Which metal does tyrosinase need?', ['Copper', 'Iron', 'Zinc', 'Magnesium'], 0, 'Two copper atoms at its core bind oxygen.']]);

  P('tryptophan', 'amino', 'h', '00380', 'Tryptophan: serotonin, melatonin and kynurenine', 'Gut, brain, pineal gland and liver',
    'A small share becomes serotonin and melatonin. Most of what is broken down goes along the kynurenine route, which can make NAD⁺.',
    'Tryptophan → serotonin → melatonin, or → kynurenine → NAD⁺', `
Tryptophan + O₂ > 5-hydroxytryptophan | Tryptophan 5-monooxygenase | 1.14.16.4 | Needs BH4 | key
5-hydroxytryptophan > Serotonin + CO₂ | Aromatic-L-amino-acid decarboxylase | 4.1.1.28 | Needs vitamin B6
Serotonin + acetyl-CoA > N-acetylserotonin | Aralkylamine N-acetyltransferase | 2.3.1.87 | Rises in the dark
N-acetylserotonin + SAM > Melatonin | Acetylserotonin O-methyltransferase | 2.1.1.4
Tryptophan + O₂ > N-formylkynurenine | Tryptophan 2,3-dioxygenase | 1.13.11.11 | In liver; cortisol raises it | key
Tryptophan + O₂ > N-formylkynurenine | Indoleamine 2,3-dioxygenase | 1.13.11.52 | In immune cells; inflammation raises it`,
    'Darkness (melatonin), inflammation and cortisol (kynurenine)', 'Light at night stops melatonin',
    'Around 90% of the body’s serotonin is made in the gut, and it does not cross into the brain.',
    'nad catechol folate', '',
    [['What does bright light in the evening do to this pathway?', ['Cuts melatonin production', 'Raises melatonin', 'Turns it into insulin', 'Nothing'], 0, 'The enzyme that starts melatonin from serotonin falls quickly in light.']]);

  P('methionine', 'amino', 'hpm', '00270', 'Methionine, methylation and homocysteine', 'All cells; clearance mainly in liver and kidney',
    'Makes SAM, the universal methyl donor for DNA, hormones and creatine, then recycles or clears the homocysteine left behind.',
    'Methionine → SAM → homocysteine → methionine again, or → cysteine', `
Methionine + ATP > S-adenosylmethionine (SAM) | Methionine adenosyltransferase | 2.5.1.6
S-adenosylhomocysteine > Homocysteine + adenosine | Adenosylhomocysteinase | 3.13.2.1 | After SAM gives its methyl group away
Homocysteine + 5-methyl-THF > Methionine + THF | Methionine synthase | 2.1.1.13 | Needs B12 and folate | key
Homocysteine + betaine > Methionine | Betaine–homocysteine S-methyltransferase | 2.1.1.5 | Backup route in liver and kidney
Homocysteine + serine > Cystathionine | Cystathionine β-synthase | 4.2.1.22 | Needs vitamin B6 | key
Cystathionine > Cysteine + 2-oxobutanoate | Cystathionine γ-lyase | 4.4.1.1 | Needs vitamin B6`,
    'SAM pushes homocysteine towards cysteine', 'Lack of folate, B12 or B6',
    'Homocystinuria, usually a cystathionine β-synthase fault, causes clots and lens problems. Mildly raised homocysteine is a marker of B-vitamin status and heart risk.',
    'folate glutathione creatine catechol', 'hcy b12',
    [['Which two vitamins does methionine synthase depend on?', ['B12 and folate', 'C and D', 'A and E', 'B1 and K'], 0, 'Folate carries the methyl group and B12 hands it over.']]);

  P('serine', 'amino', 'hpm', '00260', 'Serine, glycine and threonine', 'Cytosol and mitochondria',
    'Makes serine from glycolysis and glycine from serine. The leftover carbon feeds folate. Glycine is every third amino acid in collagen.',
    '3-phosphoglycerate + glutamate + NAD⁺ → serine + 2-oxoglutarate + NADH + Pi', `
3-phosphoglycerate > 3-phosphohydroxypyruvate | Phosphoglycerate dehydrogenase | 1.1.1.95 | | key
3-phosphohydroxypyruvate + glutamate > Phosphoserine | Phosphoserine transaminase | 2.6.1.52
Phosphoserine > Serine | Phosphoserine phosphatase | 3.1.3.3
Serine + THF > Glycine + 5,10-methylene-THF | Glycine hydroxymethyltransferase | 2.1.2.1 | Main source of one-carbon units
Glycine + THF > CO₂ + NH₃ + 5,10-methylene-THF | Glycine dehydrogenase (glycine cleavage system) | 1.4.4.2`,
    'Cell growth', 'Serine',
    'Nonketotic hyperglycinemia, a fault in glycine cleavage, causes severe seizures in newborns.',
    'folate glycolysis glutathione heme sphingolipid', '',
    [['Which protein is one-third glycine?', ['Collagen', 'Hemoglobin', 'Insulin', 'Keratin'], 0, 'Only glycine is small enough to fit inside collagen’s triple helix.']]);

  P('histidine', 'amino', 'h', '00340', 'Histidine and histamine', 'Mast cells, stomach, brain and liver',
    'Makes histamine, the signal behind allergy, stomach acid and wakefulness. The rest is broken down to glutamate.',
    'Histidine → histamine + CO₂, or → glutamate + a one-carbon unit', `
Histidine > Histamine + CO₂ | Histidine decarboxylase | 4.1.1.22 | Needs vitamin B6 | key
Histamine + SAM > N-methylhistamine | Histamine N-methyltransferase | 2.1.1.8 | Clearance in tissues
Histamine + O₂ > Imidazole acetaldehyde | Diamine oxidase | 1.4.3.22 | Clearance in the gut
Histidine > Urocanate + NH₃ | Histidine ammonia-lyase | 4.3.1.3 | The breakdown route
Formiminoglutamate + THF > Glutamate | Glutamate formimidoyltransferase | 2.1.2.5 | Needs folate`,
    'Allergens on mast cells, and gastrin in the stomach', 'Clearance enzymes; antihistamines block the receptor instead',
    'Histidinemia, a missing ammonia-lyase, is usually harmless. Spoiled fish can contain enough histamine to cause flushing.',
    'folate transamination', '',
    [['Why do older antihistamines make people sleepy?', ['Histamine in the brain keeps you awake', 'They raise melatonin', 'They lower blood sugar', 'They block oxygen'], 0, 'They cross into the brain and block histamine’s wakefulness signal.']]);

  P('arginine', 'amino', 'hpm', '00330', 'Arginine, nitric oxide, polyamines and proline', 'Blood vessels, immune cells and dividing cells',
    'One amino acid, several jobs: it relaxes blood vessels, fuels cell growth, and helps supply collagen.',
    '2 arginine + 3 NADPH + 4 O₂ → 2 citrulline + 2 nitric oxide', `
Arginine + O₂ > Citrulline + nitric oxide | Nitric-oxide synthase (NADPH) | 1.14.13.39 | Needs BH4 | key
Ornithine > Putrescine + CO₂ | Ornithine decarboxylase | 4.1.1.17 | Starts polyamines, needed for growth | key
Putrescine > Spermidine | Spermidine synthase | 2.5.1.16
Ornithine > Glutamate 5-semialdehyde | Ornithine aminotransferase | 2.6.1.13
Pyrroline 5-carboxylate > Proline | Pyrroline-5-carboxylate reductase | 1.5.1.2 | For collagen
Collagen proline > Hydroxyproline | Procollagen-proline 4-dioxygenase | 1.14.11.2 | Needs vitamin C and iron`,
    'Blood flow along the vessel wall (exercise), and growth signals', 'ADMA, a natural blocker, and too little BH4',
    'Low nitric oxide in vessel walls is an early step in artery disease. Weak collagen from lack of vitamin C is scurvy.',
    'urea creatine transamination', 'egfr',
    [['What does nitric oxide do to blood vessels?', ['Relaxes and widens them', 'Hardens them', 'Fills them with fat', 'Nothing'], 0, 'It signals the muscle in the vessel wall to relax.']]);

  P('lysine', 'amino', 'h', '00310', 'Lysine breakdown and carnitine', 'Liver mitochondria',
    'Burns lysine to acetyl-CoA. A little of it, once methylated in proteins, becomes carnitine for fat burning.',
    'Lysine → glutaryl-CoA → crotonyl-CoA → 2 acetyl-CoA', `
Lysine + 2-oxoglutarate > Saccharopine | Saccharopine dehydrogenase (NADP⁺, L-lysine-forming) | 1.5.1.8 | | key
Saccharopine > 2-aminoadipate semialdehyde + glutamate | Saccharopine dehydrogenase (NAD⁺, L-glutamate-forming) | 1.5.1.9
Glutaryl-CoA > Crotonyl-CoA + CO₂ | Glutaryl-CoA dehydrogenase | 1.3.8.6 | Missing in glutaric aciduria type 1
γ-butyrobetaine + O₂ > Carnitine | γ-butyrobetaine dioxygenase | 1.14.11.1 | Needs vitamin C and iron`,
    'Lysine intake', 'Low lysine intake',
    'Lysine is the amino acid most often short in grain-based diets. Beans supply it, which is why grains and beans go well together.',
    'betaox ketogenesis', '',
    [['Which food pairing fixes the low lysine in grains?', ['Beans or lentils', 'Butter', 'Sugar', 'Tea'], 0, 'Legumes are rich in lysine, and grains supply the methionine beans lack.']]);

  P('gaba', 'amino', 'hpm', '00250 00410', 'GABA shunt', 'Brain; also plants and bacteria',
    'Turns glutamate, the brain’s main exciter, into GABA, its main calmer, then returns the carbon to the citric acid cycle.',
    'Glutamate → GABA + CO₂ → succinate', `
Glutamate > GABA + CO₂ | Glutamate decarboxylase | 4.1.1.15 | Needs vitamin B6 | key
GABA + 2-oxoglutarate > Succinate semialdehyde + glutamate | 4-aminobutyrate–2-oxoglutarate transaminase | 2.6.1.19
Succinate semialdehyde > Succinate | Succinate-semialdehyde dehydrogenase (NAD⁺) | 1.2.1.24`,
    'Nerve activity', 'Lack of vitamin B6',
    'Severe B6 deficiency in infants can cause seizures. Antibodies to glutamate decarboxylase are a marker of type 1 diabetes.',
    'transamination tca', '',
    [['GABA is made from which amino acid?', ['Glutamate', 'Tyrosine', 'Leucine', 'Cysteine'], 0, 'One step removes a carbon and turns the brain’s main “go” signal into its main “slow” signal.']]);

  /* ═══ DNA building blocks ═══ */
  P('nucsynth', 'nuc', 'hpm', '00230', 'Building purines (A and G)', 'Cytosol, mostly liver',
    'Builds adenine and guanine step by step on a ribose, from amino acids, folate units and CO₂.',
    'Ribose 5-phosphate → PRPP → IMP (10 steps from PRPP) → AMP and GMP', `
Ribose 5-phosphate + ATP > PRPP | Ribose-phosphate diphosphokinase | 2.7.6.1 | | key
PRPP + glutamine > 5-phosphoribosylamine | Amidophosphoribosyltransferase | 2.4.2.14 | The committed step | key
Late ring intermediate > IMP | IMP cyclohydrolase | 3.5.4.10 | Folate supplies two of the carbons on the way
IMP + aspartate > Adenylosuccinate, then AMP | Adenylosuccinate synthase | 6.3.4.4 | Uses GTP
IMP > XMP, then GMP | IMP dehydrogenase | 1.1.1.205 | GMP is then made with ATP, so the two stay balanced`,
    'PRPP and cell growth', 'AMP, GMP and IMP',
    'Dividing cells depend on this, so several cancer, transplant and arthritis medicines act here.',
    'uricacid folate ppp dntp', '',
    [['Making AMP uses GTP, and making GMP uses ATP. Why is that useful?', ['It keeps the two in balance', 'It saves water', 'It makes heat', 'It has no use'], 0, 'If one runs high, it helps the other to be made.']]);

  P('uricacid', 'nuc', 'hpm', '00230', 'Purine salvage and uric acid', 'All tissues; uric acid mainly in liver and gut',
    'Most used purines are recycled. The rest become uric acid, the end point in people because we lost the next enzyme.',
    'Hypoxanthine + PRPP → IMP (recycled), or → xanthine → uric acid', `
Adenosine > Inosine + NH₃ | Adenosine deaminase | 3.5.4.4 | Missing in one form of severe immune deficiency
Inosine > Hypoxanthine | Purine-nucleoside phosphorylase | 2.4.2.1
Hypoxanthine + PRPP > IMP | Hypoxanthine phosphoribosyltransferase (HPRT) | 2.4.2.8 | Salvage | key
Hypoxanthine, then xanthine > Uric acid | Xanthine oxidase | 1.17.3.2 | Blocked by allopurinol | key`,
    'High cell turnover, fructose, alcohol and purine-rich food', 'Kidney clearance lowers the level',
    'Gout is uric acid crystals in a joint. Lesch-Nyhan syndrome is a missing HPRT. Most high uric acid comes from too little leaving through the kidneys.',
    'nucsynth fructose', 'egfr',
    [['Why do people get gout when most mammals don’t?', ['We lost a working uricase enzyme', 'We eat no plants', 'We have no kidneys', 'Our joints are colder'], 0, 'Most mammals turn uric acid into the more soluble allantoin.']]);

  P('pyrimidine', 'nuc', 'hpm', '00240', 'Building pyrimidines (C, T and U)', 'Cytosol, with one step in mitochondria',
    'Builds the ring first and then adds the ribose, the opposite order to purines.',
    'Glutamine + CO₂ + aspartate + PRPP → → UMP → UTP → CTP', `
Glutamine + HCO₃⁻ + 2 ATP > Carbamoyl phosphate | Carbamoyl-phosphate synthase (glutamine-hydrolysing) | 6.3.5.5 | | key
Carbamoyl phosphate + aspartate > Carbamoyl aspartate | Aspartate carbamoyltransferase | 2.1.3.2 | The control point in bacteria
Dihydroorotate > Orotate | Dihydroorotate dehydrogenase (quinone) | 1.3.5.2 | On the mitochondrial membrane
Orotate + PRPP > OMP | Orotate phosphoribosyltransferase | 2.4.2.10
OMP > UMP + CO₂ | Orotidine-5′-phosphate decarboxylase | 4.1.1.23 | One of the most powerful enzymes known
UTP + glutamine > CTP | CTP synthase (glutamine hydrolysing) | 6.3.4.2`,
    'PRPP and ATP', 'UTP',
    'Orotic aciduria is a rare fault that causes anemia. Orotic acid also rises in ornithine carbamoyltransferase deficiency.',
    'dntp urea nucsynth', '',
    [['How does pyrimidine building differ from purine building?', ['The ring is made before ribose is added', 'It needs no ATP', 'It happens in the nucleus', 'It makes uric acid'], 0, 'Purines are built on the ribose from the start.']]);

  P('dntp', 'nuc', 'hpm', '00230 00240', 'From RNA letters to DNA letters', 'Cytosol of dividing cells',
    'Removes one oxygen from ribose to make DNA’s building blocks, and makes thymine, the letter only DNA uses.',
    'NDP + thioredoxin (reduced) → dNDP; dUMP + methylene-THF → dTMP + DHF', `
Ribonucleotide (NDP) > Deoxyribonucleotide (dNDP) | Ribonucleoside-diphosphate reductase | 1.17.4.1 | An iron enzyme in people | key
dUTP > dUMP + PPi | dUTP diphosphatase | 3.6.1.23 | Keeps uracil out of DNA
dUMP + 5,10-methylene-THF > dTMP + DHF | Thymidylate synthase | 2.1.1.45 | Blocked by fluorouracil | key
DHF + NADPH > THF | Dihydrofolate reductase | 1.5.1.3 | Blocked by methotrexate`,
    'Cell division', 'dATP',
    'Low folate or B12 slows dTMP, so blood cells grow large but divide late: megaloblastic anemia.',
    'folate pyrimidine nucsynth', 'b12 hgb',
    [['Which letter is found in DNA but not normally in RNA?', ['Thymine', 'Adenine', 'Guanine', 'Cytosine'], 0, 'RNA uses uracil in its place.']]);

  /* ═══ vitamins, heme and cofactors ═══ */
  P('folate', 'cof', 'hpm', '00670 00790', 'Folate and one-carbon units', 'Cytosol and mitochondria',
    'Carries single carbons for DNA, for amino acids and for methylation. Bacteria and plants make folate. People must eat it.',
    'Serine + THF → 5,10-methylene-THF → DNA, or → 5-methyl-THF → methionine', `
Folic acid or DHF > Tetrahydrofolate (THF) | Dihydrofolate reductase | 1.5.1.3
Serine + THF > 5,10-methylene-THF + glycine | Glycine hydroxymethyltransferase | 2.1.2.1 | Loads the carbon | key
5,10-methylene-THF > 5-methyl-THF | Methylenetetrahydrofolate reductase (MTHFR, NADPH) | 1.5.1.53 | One-way, needs riboflavin (B2) | key
5-methyl-THF + homocysteine > THF + methionine | Methionine synthase | 2.1.1.13 | Needs B12
Pteridine + p-aminobenzoate > Dihydropteroate | Dihydropteroate synthase | 2.5.1.15 | Only in microbes and plants; blocked by sulfa antibiotics`,
    'Cell growth', 'SAM slows MTHFR',
    'Too little folate early in pregnancy raises the risk of neural tube defects, so many countries fortify flour. Without B12, folate gets stuck as 5-methyl-THF, the “methyl trap”.',
    'methionine dntp serine nucsynth', 'hcy b12',
    [['Why do sulfa antibiotics harm bacteria but not our folate?', ['We don’t make folate, so we lack the enzyme they block', 'They are destroyed in the mouth', 'We have thicker cells', 'Folate protects us'], 0, 'Bacteria must make their own. We get ours from food.']]);

  P('heme', 'cof', 'hpm', '00860', 'Heme building', 'Starts and ends in mitochondria, middle in cytosol; bone marrow and liver',
    'Makes the iron-holding ring in hemoglobin, myoglobin and many enzymes. Plants use the same road to make chlorophyll.',
    '8 glycine + 8 succinyl-CoA + Fe²⁺ → → heme', `
Glycine + succinyl-CoA > 5-aminolevulinate (ALA) | 5-aminolevulinate synthase | 2.3.1.37 | Needs vitamin B6 | key
2 ALA > Porphobilinogen | Porphobilinogen synthase | 4.2.1.24 | A zinc enzyme, blocked by lead
4 porphobilinogen > Hydroxymethylbilane | Hydroxymethylbilane synthase | 2.5.1.61
Uroporphyrinogen III > Coproporphyrinogen III | Uroporphyrinogen decarboxylase | 4.1.1.37
Protoporphyrinogen IX > Protoporphyrin IX | Protoporphyrinogen oxidase | 1.3.3.4
Protoporphyrin IX + Fe²⁺ > Heme | Protoporphyrin ferrochelatase | 4.98.1.1 | Adds the iron; also blocked by lead`,
    'Low heme, and erythropoietin in the marrow', 'Heme itself, and lack of iron',
    'Porphyrias are faults along this road that cause belly pain, nerve symptoms or skin that blisters in sun. Lead poisoning blocks two steps.',
    'bilirubin tca', 'hgb ferr',
    [['Lead poisoning causes anemia because it…', ['Blocks enzymes that build heme', 'Eats red cells', 'Removes oxygen from air', 'Raises insulin'], 0, 'Porphobilinogen synthase and ferrochelatase are both sensitive to lead.']]);

  P('bilirubin', 'cof', 'h', '00860', 'Heme breakdown and bilirubin', 'Spleen, then liver, then gut',
    'Recycles about 6 g of hemoglobin a day. Iron is saved, and the ring becomes bilirubin and leaves in bile.',
    'Heme → biliverdin + CO + Fe²⁺ → bilirubin → bilirubin glucuronide', `
Heme + 3 O₂ > Biliverdin + CO + Fe²⁺ | Heme oxygenase (biliverdin-producing) | 1.14.14.18 | The green of an old bruise | key
Biliverdin + NADPH > Bilirubin | Biliverdin reductase | 1.3.1.24 | The yellow
Bilirubin + UDP-glucuronate > Bilirubin glucuronide | Glucuronosyltransferase (UGT1A1) | 2.4.1.17 | Makes it soluble for bile`,
    'Worn-out or bursting red cells', 'Weak UGT1A1',
    'Gilbert syndrome, a slower UGT1A1, is common and harmless: bilirubin rises a little with fasting or illness. Jaundice can also mean liver or bile duct disease and needs a clinician.',
    'heme uronic', 'hgb alt',
    [['What do a bruise’s changing colours show?', ['Heme being broken down', 'Infection', 'Vitamin loss', 'New blood vessels'], 0, 'Red-purple heme turns to green biliverdin and then yellow bilirubin.']]);

  P('nad', 'cof', 'hpm', '00760', 'NAD⁺ (vitamin B3)', 'All cells',
    'Makes and recycles the electron carrier behind hundreds of reactions. Repair enzymes and sirtuins use it up, so it must be rebuilt every day.',
    'Nicotinamide → NMN → NAD⁺ (the main recycling route)', `
Nicotinamide + PRPP > NMN | Nicotinamide phosphoribosyltransferase (NAMPT) | 2.4.2.12 | | key
NMN + ATP > NAD⁺ | Nicotinamide-nucleotide adenylyltransferase | 2.7.7.1
Nicotinate + PRPP > Nicotinate mononucleotide | Nicotinate phosphoribosyltransferase | 6.3.4.21 | From niacin
Quinolinate + PRPP > Nicotinate mononucleotide | Nicotinate-nucleotide diphosphorylase (carboxylating) | 2.4.2.19 | From tryptophan
NAD⁺ + ATP > NADP⁺ | NAD⁺ kinase | 2.7.1.23`,
    'Exercise and fasting raise NAMPT', 'NAD⁺ itself',
    'Lack of B3 and tryptophan causes pellagra: diarrhea, dermatitis and dementia. NAD⁺ falls with age in several tissues; whether raising it with supplements helps people is still being tested.',
    'tryptophan oxphos', '',
    [['Which amino acid can the body turn into some NAD⁺?', ['Tryptophan', 'Glycine', 'Lysine', 'Alanine'], 0, 'The kynurenine route makes it, slowly: roughly 60 mg of tryptophan for 1 mg of niacin.']]);

  P('coa', 'cof', 'hpm', '00770', 'Coenzyme A (vitamin B5)', 'Cytosol and mitochondria',
    'Turns pantothenate into CoA, the handle that carries acetyl and fatty acid groups through metabolism.',
    'Pantothenate + cysteine + 4 ATP → coenzyme A', `
Pantothenate + ATP > 4′-phosphopantothenate | Pantothenate kinase | 2.7.1.33 | | key
4′-phosphopantothenate + cysteine > Phosphopantothenoylcysteine | Phosphopantothenate–cysteine ligase (ATP) | 6.3.2.51
Phosphopantothenoylcysteine > 4′-phosphopantetheine | Phosphopantothenoylcysteine decarboxylase | 4.1.1.36
4′-phosphopantetheine + ATP > Dephospho-CoA | Pantetheine-phosphate adenylyltransferase | 2.7.7.3
Dephospho-CoA + ATP > Coenzyme A | Dephospho-CoA kinase | 2.7.1.24`,
    'Fasting raises CoA in the liver', 'Acetyl-CoA',
    'Deficiency is very rare, because B5 is in most foods. Faults in one pantothenate kinase cause iron build-up in the brain.',
    'pdh betaox fasynth', '',
    [['Coenzyme A is built from which vitamin?', ['B5 (pantothenate)', 'B12', 'C', 'K'], 0, 'The vitamin forms the flexible arm that ends in a reactive sulfur.']]);

  P('bvit', 'cof', 'hpm', '00730 00740 00750 00780 00785', 'Switching on B1, B2, B6 and biotin', 'Liver and all cells',
    'B vitamins do nothing until enzymes turn them into coenzymes. These are the switch-on steps.',
    'Vitamin + ATP → working coenzyme', `
Thiamine (B1) + ATP > Thiamine diphosphate | Thiamine diphosphokinase | 2.7.6.2 | Used by pyruvate dehydrogenase and transketolase
Riboflavin (B2) + ATP > FMN | Riboflavin kinase | 2.7.1.26
FMN + ATP > FAD | FAD synthase | 2.7.7.2 | Used by complex II and MTHFR
Pyridoxal (B6) + ATP > Pyridoxal phosphate | Pyridoxal kinase | 2.7.1.35 | Used by more than 100 enzymes
Biotin (B7) + enzyme > Active carboxylase | Biotin–[propionyl-CoA-carboxylase (ATP-hydrolysing)] ligase | 6.3.4.10
Biocytin > Biotin + lysine | Biotinidase | 3.5.1.12 | Recycles biotin; on newborn screening`,
    'Supply of the vitamin', 'Alcohol impairs thiamine uptake and use',
    'High-dose biotin supplements can distort some blood tests, including thyroid and troponin tests, so tell the lab.',
    'pdh transamination folate propionate', 'tsh',
    [['Why might a lab ask whether you take biotin?', ['High doses can distort some test results', 'It turns blood blue', 'It thins blood', 'It raises HbA1c in everyone'], 0, 'Many test kits use biotin to hold their parts together.']]);

  P('retinoid', 'cof', 'hm', '00830', 'Vitamin A and vision', 'Gut, liver and the retina',
    'Turns plant beta-carotene into vitamin A, and recycles the light-catching molecule in your eye.',
    'β-carotene + O₂ → 2 retinal ⇌ retinol → retinoic acid', `
β-carotene + O₂ > 2 retinal | β-carotene 15,15′-dioxygenase | 1.13.11.63 | | key
Retinal + NADPH > Retinol | NADP-retinol dehydrogenase | 1.1.1.300 | Retinol is stored in the liver as an ester
Retinyl ester > 11-cis-retinol | Retinoid isomerohydrolase (RPE65) | 3.1.1.64 | Resets the eye’s light sensor
Retinal > Retinoic acid | Retinal dehydrogenase | 1.2.1.36 | Controls genes for growth and skin; one-way`,
    'Low vitamin A stores', 'Good stores slow the conversion from beta-carotene',
    'Lack of vitamin A causes night blindness first and is a leading preventable cause of childhood blindness. Too much preformed vitamin A is toxic and harms a pregnancy.',
    'carotenoid', '',
    [['What is often the first sign of vitamin A deficiency?', ['Poor night vision', 'Bleeding gums', 'Bone pain', 'Hair growth'], 0, 'Rod cells, which work in dim light, run short of retinal.']]);

  P('vitd', 'cof', 'h', '00100', 'Vitamin D activation', 'Skin, then liver, then kidney',
    'UV-B light makes vitamin D in skin. Two enzymes then switch it on, so it can raise calcium absorption.',
    '7-dehydrocholesterol → vitamin D3 → 25-OH D → 1,25-(OH)₂ D', `
7-dehydrocholesterol > Vitamin D3 | UV-B light and warmth, no enzyme | | In the skin
Vitamin D3 > 25-hydroxyvitamin D | Vitamin D 25-hydroxylase (CYP2R1) | 1.14.14.24 | In the liver. This is the form labs measure
25-hydroxyvitamin D > 1,25-dihydroxyvitamin D | 25-hydroxyvitamin D 1α-hydroxylase (CYP27B1) | 1.14.15.18 | In the kidney; the active hormone | key
25-hydroxyvitamin D > 24,25-dihydroxyvitamin D | Vitamin D 24-hydroxylase (CYP24A1) | 1.14.15.16 | Clearance`,
    'Parathyroid hormone and low phosphate or calcium', 'FGF23, high calcium and the active hormone itself',
    'Lack of vitamin D causes rickets in children and soft bones in adults. In kidney disease the last activation step weakens.',
    'cholesterol', 'vitd mg egfr',
    [['Which form does a standard vitamin D blood test measure?', ['25-hydroxyvitamin D', '1,25-dihydroxyvitamin D', '7-dehydrocholesterol', 'Vitamin D2 only'], 0, 'It reflects stores over weeks. The active form is held steady and can look normal in deficiency.']]);

  P('coq', 'cof', 'hpm', '00130', 'Coenzyme Q and the vitamin K cycle', 'Mitochondria (CoQ); liver endoplasmic reticulum (vitamin K)',
    'Two quinones: CoQ carries electrons in the respiratory chain, and vitamin K switches on clotting and bone proteins, then gets recycled.',
    'Vitamin K hydroquinone + glutamate residue + CO₂ + O₂ → Gla residue + vitamin K epoxide', `
4-hydroxybenzoate + polyprenyl-PP > Polyprenyl-hydroxybenzoate | 4-hydroxybenzoate polyprenyltransferase | 2.5.1.39 | Starts CoQ; the tail comes from the mevalonate pathway | key
Clotting protein + vitamin K hydroquinone > Active clotting protein | Peptidyl-glutamate 4-carboxylase | 4.1.1.90 | Factors II, VII, IX and X
Vitamin K epoxide > Vitamin K | Vitamin-K-epoxide reductase (warfarin-sensitive) | 1.17.4.4 | Blocked by warfarin | key`,
    'Demand for clotting proteins', 'Warfarin blocks recycling',
    'Newborns have little vitamin K, so they are given it at birth to prevent bleeding. People on warfarin are told to keep their vitamin K intake steady.',
    'oxphos cholesterol', '',
    [['How does warfarin slow clotting?', ['It stops vitamin K from being recycled', 'It destroys platelets', 'It dilutes blood', 'It removes iron'], 0, 'Without recycled vitamin K, clotting factors are made but do not work.']]);

  P('thyroid', 'cof', 'h', '00350', 'Thyroid hormone', 'Thyroid gland, then liver, muscle and brain',
    'Adds iodine to tyrosine to make T4, which tissues trim to active T3, the hormone that sets metabolic rate.',
    '2 tyrosine + 4 iodide → T4; T4 − 1 iodine → T3', `
Iodide + tyrosine in thyroglobulin > Iodotyrosines, then T4 | Iodide peroxidase (thyroid peroxidase) | 1.11.1.8 | An iron (heme) enzyme | key
T4 > T3 (active) | Thyroxine 5′-deiodinase | 1.21.99.4 | A selenium enzyme
T4 > Reverse T3 (inactive) | Thyroxine 5-deiodinase | 1.21.99.3 | Rises in illness and starvation
Iodotyrosine > Tyrosine + iodide | Iodotyrosine deiodinase | 1.21.1.1 | Saves iodine`,
    'TSH from the pituitary', 'T3 and T4 by feedback; very high iodine for a short time',
    'Hashimoto disease (low) and Graves disease (high) are autoimmune. Lack of iodine is the main cause of goitre worldwide.',
    'phetyr', 'tsh ft3',
    [['Which mineral do the enzymes that make T3 contain?', ['Selenium', 'Calcium', 'Sodium', 'Zinc only'], 0, 'Deiodinases carry selenium as selenocysteine at their core.']]);

  /* ═══ defence and detox ═══ */
  P('glutathione', 'detox', 'hpm', '00480', 'Glutathione', 'All cells, most in liver',
    'Makes and recycles the cell’s main antioxidant, a tripeptide that neutralises peroxides and tags toxins.',
    'Glutamate + cysteine + glycine + 2 ATP → glutathione (GSH)', `
Glutamate + cysteine + ATP > γ-glutamylcysteine | Glutamate–cysteine ligase | 6.3.2.2 | Cysteine is usually the limit | key
γ-glutamylcysteine + glycine + ATP > Glutathione (GSH) | Glutathione synthase | 6.3.2.3
2 GSH + H₂O₂ > GSSG + 2 H₂O | Glutathione peroxidase | 1.11.1.9 | A selenium enzyme
GSSG + NADPH > 2 GSH | Glutathione-disulfide reductase | 1.8.1.7 | Needs B2; NADPH comes from the pentose pathway
GSH + toxin > Tagged toxin | Glutathione transferase | 2.5.1.18`,
    'Oxidative stress, through the Nrf2 switch', 'Glutathione itself',
    'An acetaminophen (paracetamol) overdose uses up liver glutathione. It is an emergency even if the person feels well; hospitals give a cysteine source.',
    'ppp methionine ros xeno', 'alt',
    [['Which building block usually limits glutathione?', ['Cysteine', 'Glycine', 'Glutamate', 'Glucose'], 0, 'That is why N-acetylcysteine, a cysteine source, is the hospital antidote for acetaminophen.']]);

  P('ros', 'detox', 'hpm', '00190', 'Clearing reactive oxygen', 'Mitochondria, cytosol and peroxisomes',
    'A small share of oxygen turns into reactive forms. Three enzyme teams make them safe, while leaving enough for signalling.',
    '2 O₂⁻ + 2 H⁺ → H₂O₂ + O₂; 2 H₂O₂ → 2 H₂O + O₂', `
Superoxide > Hydrogen peroxide + O₂ | Superoxide dismutase | 1.15.1.1 | Copper-zinc or manganese | key
2 hydrogen peroxide > 2 water + O₂ | Catalase | 1.11.1.6 | In peroxisomes
Hydrogen peroxide + reduced thioredoxin > Water | Thioredoxin-dependent peroxiredoxin | 1.11.1.24
O₂ + NADPH > Superoxide | NAD(P)H oxidase (H₂O₂-forming) | 1.6.3.1 | Immune cells make a burst of oxidants on purpose`,
    'Exercise, which trains these enzymes up', 'Lack of their metals',
    'Very high antioxidant supplement intake around training can blunt some training gains in studies. In chronic granulomatous disease the immune burst is missing.',
    'glutathione oxphos ppp', '',
    [['Are reactive oxygen species always bad?', ['No, cells use them as signals and weapons', 'Yes, always', 'Only at night', 'Only in plants'], 0, 'White blood cells make them to kill microbes, and muscle uses them as a training signal.']]);

  P('xeno', 'detox', 'hpm', '00980 00982 00983', 'How the body clears medicines and toxins', 'Mostly liver, also gut and kidney',
    'Phase I exposes a handle on a fat-soluble molecule. Phase II attaches a water-soluble tag. Then kidney or bile removes it.',
    'Fat-soluble drug → oxidised drug → tagged drug → urine or bile', `
Drug + O₂ + NADPH > Oxidised drug | Cytochrome P450 (unspecific monooxygenase) | 1.14.14.1 | Phase I; a large family, with CYP3A4 the busiest | key
Drug + UDP-glucuronate > Drug glucuronide | Glucuronosyltransferase | 2.4.1.17 | Phase II
Drug + PAPS > Drug sulfate | Aryl sulfotransferase | 2.8.2.1 | Phase II
Drug + acetyl-CoA > Acetylated drug | Arylamine N-acetyltransferase | 2.3.1.5 | Phase II; people are fast or slow by their genes
Drug + glutathione > Drug conjugate | Glutathione transferase | 2.5.1.18 | Phase II`,
    'Smoking, St John’s wort and some medicines speed it up', 'Grapefruit and some medicines slow it down',
    'This is why medicines interact and why the same dose acts differently in two people. Ask a pharmacist before mixing medicines, herbs or grapefruit. “Detox” products don’t speed this up in any proven way.',
    'glutathione uronic caffeine ethanol', 'alt',
    [['Why do some medicines warn against grapefruit?', ['It blocks a gut enzyme (CYP3A4) that breaks them down', 'It is acidic', 'It has caffeine', 'It speeds up the kidneys'], 0, 'More of the medicine then reaches the blood.']]);

  P('ethanol', 'detox', 'hm', '00010', 'Alcohol breakdown', 'Liver, a little in stomach',
    'Turns ethanol into toxic acetaldehyde and then acetate. It runs at a nearly fixed rate, so only time sobers you up.',
    'Ethanol + 2 NAD⁺ + H₂O → acetate + 2 NADH', `
Ethanol + NAD⁺ > Acetaldehyde + NADH | Alcohol dehydrogenase | 1.1.1.1 | | key
Acetaldehyde + NAD⁺ > Acetate + NADH | Aldehyde dehydrogenase (NAD⁺) | 1.2.1.3 | A weak form causes flushing
Ethanol + O₂ + NADPH > Acetaldehyde | Cytochrome P450 2E1 (unspecific monooxygenase) | 1.14.14.1 | Grows with heavy drinking
Acetate + CoA + ATP > Acetyl-CoA | Acetate–CoA ligase | 6.2.1.1 | Burned in muscle and other tissues`,
    'Heavy drinking raises CYP2E1', 'A limited supply of NAD⁺',
    'The flood of NADH blocks new glucose and fat burning, so drinking can cause low blood sugar and fatty liver. Acetaldehyde is a carcinogen.',
    'xeno gluconeogenesis tagsynth', 'alt tg',
    [['What causes the flush some people get from alcohol?', ['Acetaldehyde building up', 'Too much vitamin C', 'Low blood pressure only', 'Sugar in the drink'], 0, 'A common gene variant makes aldehyde dehydrogenase weak. It also raises cancer risk in people who drink.']]);

  P('caffeine', 'detox', 'hp', '00232', 'Caffeine breakdown', 'Liver',
    'One liver enzyme does most of the work, and its speed differs widely between people. The usual half-life is about 5 hours.',
    'Caffeine → paraxanthine (about 80%), theobromine, theophylline → uric acid relatives', `
Caffeine > Paraxanthine | Cytochrome P450 1A2 (unspecific monooxygenase) | 1.14.14.1 | | key
Paraxanthine products > Methylated uric acids | Xanthine oxidase | 1.17.3.2 | These do not cause gout
Paraxanthine products > Acetylated uracil (AFMU) | Arylamine N-acetyltransferase | 2.3.1.5`,
    'Smoking speeds it up', 'Pregnancy and oral contraceptives slow it a lot',
    'With a 5-hour half-life, a quarter of a 2 pm coffee is still there at midnight.',
    'xeno uricacid', '',
    [['If the half-life is 5 hours, how much caffeine is left after 10 hours?', ['A quarter', 'Half', 'None', 'Three-quarters'], 0, 'Half after 5 hours, then half of that after 10.']]);

  /* ═══ plants and light ═══ */
  P('light', 'plant', 'pm', '00195 00196', 'Photosynthesis: the light reactions', 'Thylakoid membranes in chloroplasts; cyanobacteria',
    'Uses sunlight to split water, releasing the oxygen we breathe and making ATP and NADPH.',
    '2 H₂O + 2 NADP⁺ + about 3 ADP + 3 Pi + light → O₂ + 2 NADPH + about 3 ATP', `
2 water + light > O₂ + 4 H⁺ + electrons | Photosystem II | 1.10.3.9 | A manganese-calcium cluster splits the water | key
Plastoquinol > Plastocyanin (reduced) | Plastoquinol–plastocyanin reductase (cytochrome b6f) | 7.1.1.6 | Pumps protons
Plastocyanin + light > Reduced ferredoxin | Photosystem I | 1.97.1.12 | A second push from light
Reduced ferredoxin + NADP⁺ > NADPH | Ferredoxin–NADP⁺ reductase | 1.18.1.2
ADP + Pi > ATP | H⁺-transporting two-sector ATPase (ATP synthase) | 7.1.2.2 | The same motor as in mitochondria`,
    'Light', 'Too much light: plants then release the extra as heat',
    'Several weedkillers, such as atrazine, block photosystem II.',
    'calvin oxphos', '',
    [['Where does the oxygen from photosynthesis come from?', ['Water', 'Carbon dioxide', 'Soil', 'Glucose'], 0, 'Photosystem II splits water and releases its oxygen.']]);

  P('calvin', 'plant', 'pm', '00710', 'Calvin cycle: turning CO₂ into sugar', 'Chloroplast stroma; cyanobacteria and many bacteria',
    'Fixes carbon dioxide into sugar with the ATP and NADPH from light. Nearly all food starts here.',
    '3 CO₂ + 9 ATP + 6 NADPH → glyceraldehyde 3-phosphate + 9 ADP + 8 Pi + 6 NADP⁺', `
CO₂ + ribulose 1,5-bisphosphate > 2 × 3-phosphoglycerate | Ribulose-bisphosphate carboxylase (Rubisco) | 4.1.1.39 | Among the most abundant proteins on Earth | key
3-phosphoglycerate + ATP > 1,3-bisphosphoglycerate | Phosphoglycerate kinase | 2.7.2.3
1,3-bisphosphoglycerate + NADPH > Glyceraldehyde 3-phosphate | Glyceraldehyde-3-phosphate dehydrogenase (NADP⁺, phosphorylating) | 1.2.1.13 | One in six leaves as product
Fructose 1,6-bisphosphate > Fructose 6-phosphate | Fructose-bisphosphatase | 3.1.3.11 | Switched on by light
Sedoheptulose 1,7-bisphosphate > Sedoheptulose 7-phosphate | Sedoheptulose-bisphosphatase | 3.1.3.37
Ribulose 5-phosphate + ATP > Ribulose 1,5-bisphosphate | Phosphoribulokinase | 2.7.1.19 | Resets the cycle`,
    'Light, through thioredoxin and rising pH and magnesium', 'Darkness',
    'Rubisco is slow and sometimes grabs oxygen instead of CO₂, which starts photorespiration.',
    'light photoresp c4 starch', '',
    [['Which enzyme captures CO₂ in this cycle?', ['Rubisco', 'Hexokinase', 'Catalase', 'Nitrogenase'], 0, 'It joins CO₂ to a five-carbon sugar.']]);

  P('photoresp', 'plant', 'p', '00630', 'Photorespiration', 'Chloroplast, peroxisome and mitochondrion working together',
    'Rescues carbon when Rubisco binds oxygen by mistake. It costs energy and releases some CO₂, more so in hot, dry weather.',
    '2 phosphoglycolate → → 3-phosphoglycerate + CO₂ + NH₃', `
O₂ + ribulose 1,5-bisphosphate > 3-phosphoglycerate + 2-phosphoglycolate | Ribulose-bisphosphate carboxylase (Rubisco) | 4.1.1.39 | The mistake | key
2-phosphoglycolate > Glycolate | Phosphoglycolate phosphatase | 3.1.3.18
Glycolate + O₂ > Glyoxylate + H₂O₂ | (S)-2-hydroxy-acid oxidase (glycolate oxidase) | 1.1.3.15 | In peroxisomes
2 glycine > Serine + CO₂ + NH₃ | Glycine dehydrogenase (glycine cleavage system) | 1.4.4.2 | In mitochondria
Hydroxypyruvate + NADH > Glycerate | Glycerate dehydrogenase | 1.1.1.29`,
    'Heat, drought and low CO₂', 'High CO₂',
    'It can cost crops such as wheat and rice a fifth or more of their potential yield, so scientists are engineering shortcuts.',
    'calvin c4 serine', '',
    [['When is photorespiration worst?', ['Hot, dry days', 'Cold nights', 'In deep water', 'In winter snow'], 0, 'Leaves close their pores to save water, so CO₂ runs low and oxygen builds up.']]);

  P('c4', 'plant', 'p', '00710', 'C4 and CAM: beating the heat', 'C4: two leaf cell types. CAM: the same cell, day and night',
    'Concentrates CO₂ around Rubisco. C4 plants (maize, sugarcane) do it in separate cells. CAM plants (cacti, pineapple) do it at separate times.',
    'CO₂ is first caught as a four-carbon acid, then released beside Rubisco', `
HCO₃⁻ + phosphoenolpyruvate > Oxaloacetate | Phosphoenolpyruvate carboxylase | 4.1.1.31 | Ignores oxygen | key
Oxaloacetate + NADPH > Malate | Malate dehydrogenase (NADP⁺) | 1.1.1.82
Malate > Pyruvate + CO₂ | Malate dehydrogenase (oxaloacetate-decarboxylating, NADP⁺) | 1.1.1.40 | Releases CO₂ at Rubisco
Pyruvate + ATP + Pi > Phosphoenolpyruvate | Pyruvate, phosphate dikinase | 2.7.9.1 | Costs the equal of 2 ATP`,
    'Heat and bright light (C4); night (CAM)', 'Cool, shaded conditions, where the extra ATP is not worth it',
    'C4 plants are about 3% of flowering plant species but do close to a quarter of land photosynthesis.',
    'calvin photoresp', '',
    [['How does a cactus save water?', ['It takes in CO₂ at night', 'It has no pores', 'It does not use CO₂', 'It absorbs oxygen only'], 0, 'Its pores open in the cool of night, and the CO₂ is stored as acid until daylight.']]);

  P('starch', 'plant', 'pm', '00500', 'Starch, sucrose and cellulose', 'Chloroplasts and storage organs; sucrose in cytosol; cellulose at the cell membrane',
    'Turns new sugar into sucrose for transport, starch for storage and cellulose for structure.',
    'Glucose 1-phosphate + ATP → ADP-glucose → starch', `
Glucose 1-phosphate + ATP > ADP-glucose | Glucose-1-phosphate adenylyltransferase | 2.7.7.27 | | key
ADP-glucose + chain > Longer starch | Starch synthase | 2.4.1.21
UDP-glucose + fructose 6-phosphate > Sucrose 6-phosphate | Sucrose-phosphate synthase | 2.4.1.14
Sucrose 6-phosphate > Sucrose | Sucrose-phosphate phosphatase | 3.1.3.24 | Table sugar
UDP-glucose > Cellulose | Cellulose synthase (UDP-forming) | 2.4.1.12 | The most abundant organic polymer on Earth
Starch > Maltose + shorter chains | α-amylase | 3.2.1.1 | In your saliva and pancreas too`,
    'Light and high sugar', 'Low sugar and phosphate build-up',
    'People digest starch but not cellulose. The only difference is how the glucose units are linked.',
    'calvin glycolysis scfa', 'glu',
    [['Starch and cellulose are both glucose chains. Why can’t we digest cellulose?', ['Our enzymes cannot cut its β-links', 'It contains nitrogen', 'It is toxic', 'It is too sweet'], 0, 'Amylase cuts α-links only. Gut bacteria ferment some fibre for us.']]);

  P('shikimate', 'plant', 'pm', '00400', 'Shikimate pathway: aromatic amino acids', 'Plastids in plants; bacteria and fungi',
    'Makes phenylalanine, tyrosine and tryptophan. Animals lack it, so phenylalanine and tryptophan are essential in our diet.',
    'Phosphoenolpyruvate + erythrose 4-phosphate → → chorismate → Phe, Tyr, Trp', `
Phosphoenolpyruvate + erythrose 4-phosphate > DAHP | 3-deoxy-7-phosphoheptulonate synthase | 2.5.1.54 | | key
3-dehydroshikimate + NADPH > Shikimate | Shikimate dehydrogenase (NADP⁺) | 1.1.1.25
Shikimate 3-phosphate + phosphoenolpyruvate > EPSP | 3-phosphoshikimate 1-carboxyvinyltransferase (EPSP synthase) | 2.5.1.19 | Blocked by glyphosate | key
EPSP > Chorismate | Chorismate synthase | 4.2.3.5 | The branch point
Chorismate > Prephenate | Chorismate mutase | 5.4.99.5 | To phenylalanine and tyrosine
Chorismate + glutamine > Anthranilate | Anthranilate synthase | 4.1.3.27 | To tryptophan`,
    'Demand for protein and lignin', 'The finished amino acids',
    'Glyphosate targets an enzyme people don’t have. Many gut bacteria do have it, and what that means for health is still being studied.',
    'phenylprop tryptophan phetyr', '',
    [['Why are phenylalanine and tryptophan essential for people?', ['We lack the shikimate pathway', 'We destroy them', 'They are vitamins', 'They are made only in sunlight'], 0, 'Only plants and microbes can build the ring from scratch.']]);

  P('mep', 'plant', 'pm', '00900 00902 00904 00909', 'MEP pathway and terpenes', 'Plastids; most bacteria; the malaria parasite',
    'A second route to the five-carbon unit behind scents, rubber, carotenoids and the tail of chlorophyll.',
    'Pyruvate + glyceraldehyde 3-phosphate → → isopentenyl-PP + dimethylallyl-PP', `
Pyruvate + glyceraldehyde 3-phosphate > DXP + CO₂ | 1-deoxy-D-xylulose-5-phosphate synthase | 2.2.1.7 | Needs thiamine | key
DXP + NADPH > MEP | 1-deoxy-D-xylulose-5-phosphate reductoisomerase | 1.1.1.267 | Blocked by fosmidomycin
HMBPP > Isopentenyl-PP + dimethylallyl-PP | 4-hydroxy-3-methylbut-2-enyl diphosphate reductase | 1.17.7.4
Isopentenyl-PP + dimethylallyl-PP > Geranyl-PP | Dimethylallyltranstransferase | 2.5.1.1 | Leads to menthol, limonene and other scents`,
    'Light', 'Its own products',
    'Because people use the mevalonate pathway instead, this one is a target for malaria and antibacterial research.',
    'cholesterol carotenoid light', '',
    [['Why is this pathway a good drug target?', ['Many microbes need it and people don’t have it', 'It makes ATP', 'It is in our nucleus', 'It is found only in animals'], 0, 'Blocking it should spare human cells.']]);

  P('carotenoid', 'plant', 'pm', '00906', 'Carotenoids', 'Plastids, algae, fungi and bacteria',
    'Makes the yellow, orange and red pigments that protect leaves from too much light and give us vitamin A.',
    '2 geranylgeranyl-PP → phytoene → lycopene → β-carotene → zeaxanthin', `
2 geranylgeranyl-PP > Phytoene | 15-cis-phytoene synthase | 2.5.1.32 | | key
Phytoene > ζ-carotene | 15-cis-phytoene desaturase | 1.3.5.5 | Bleaching herbicides block it
Lycopene > β-carotene | Lycopene β-cyclase | 5.5.1.19 | Red tomatoes to orange carrots
β-carotene > Zeaxanthin | β-carotene 3-hydroxylase | 1.14.15.24 | Found in the centre of your retina`,
    'Bright light and fruit ripening', 'Darkness',
    'Golden Rice was given two of these genes so that the grain makes beta-carotene.',
    'mep retinoid', '',
    [['Which pigment makes tomatoes red?', ['Lycopene', 'Chlorophyll', 'Heme', 'Melanin'], 0, 'It is one step before beta-carotene.']]);

  P('phenylprop', 'plant', 'p', '00940 00941 00942 00943 00944 00945', 'Phenylpropanoids: lignin, flavonoids and polyphenols', 'Plant cytosol and cell walls',
    'Turns phenylalanine into lignin, which makes wood stiff, and into the flavonoids that colour berries, tea and red wine.',
    'Phenylalanine → cinnamate → p-coumaroyl-CoA → lignin or flavonoids', `
Phenylalanine > Cinnamate + NH₃ | Phenylalanine ammonia-lyase | 4.3.1.24 | | key
Cinnamate + O₂ > p-coumarate | Trans-cinnamate 4-monooxygenase | 1.14.14.91
p-coumarate + CoA > p-coumaroyl-CoA | 4-coumarate–CoA ligase | 6.2.1.12 | The branch point
p-coumaroyl-CoA + 3 malonyl-CoA > Naringenin chalcone | Chalcone synthase | 2.3.1.74 | To flavonoids and anthocyanins
Coumaroyl aldehyde + NADPH > Lignin building block | Cinnamyl-alcohol dehydrogenase | 1.1.1.195 | To lignin`,
    'UV light, wounding and infection', 'Cinnamate',
    'Diets rich in polyphenol foods go with better heart health. Most are changed by gut bacteria before they reach the blood.',
    'shikimate', '',
    [['What gives wood its stiffness?', ['Lignin', 'Starch', 'Chlorophyll', 'Sucrose'], 0, 'It fills the spaces between cellulose fibres, like concrete around steel.']]);

  P('glyoxylate', 'plant', 'pm', '00630', 'Glyoxylate cycle: fat into sugar', 'Glyoxysomes of seeds; bacteria and fungi',
    'A shortcut across the citric acid cycle that skips the two CO₂-losing steps, so oily seeds can turn fat into sugar.',
    '2 acetyl-CoA + NAD⁺ + 2 H₂O → succinate + 2 CoA + NADH', `
Isocitrate > Succinate + glyoxylate | Isocitrate lyase | 4.1.3.1 | | key
Glyoxylate + acetyl-CoA > Malate | Malate synthase | 2.3.3.9
Malate > Oxaloacetate | Malate dehydrogenase | 1.1.1.37 | On to sugar by gluconeogenesis`,
    'Growth on fat or acetate', 'Glucose',
    'The tuberculosis bacterium uses this cycle to live on fat inside our cells.',
    'tca betaox gluconeogenesis', '',
    [['What can a sprouting sunflower seed do that you can’t?', ['Turn fat into sugar', 'Burn glucose', 'Make ATP', 'Use oxygen'], 0, 'The glyoxylate cycle saves both carbons of acetyl-CoA. Animals lose them as CO₂.']]);

  /* ═══ microbes and the planet ═══ */
  P('ferment', 'micro', 'pm', '00620 00010 00650', 'Fermentation', 'Yeast and bacteria without oxygen',
    'Regenerates NAD⁺ without oxygen by turning pyruvate into alcohol, lactic acid or other products. It gives us bread, yogurt, beer and kimchi.',
    'Glucose + 2 ADP + 2 Pi → 2 ethanol + 2 CO₂ + 2 ATP', `
Pyruvate > Acetaldehyde + CO₂ | Pyruvate decarboxylase | 4.1.1.1 | The bubbles in bread; needs thiamine | key
Acetaldehyde + NADH > Ethanol + NAD⁺ | Alcohol dehydrogenase | 1.1.1.1
Pyruvate + NADH > D-lactate or L-lactate | L-lactate dehydrogenase | 1.1.1.27 | Yogurt, sauerkraut and kimchi
Pyruvate + CoA > Acetyl-CoA + formate | Formate C-acetyltransferase | 2.3.1.54 | Mixed-acid route in gut bacteria`,
    'No oxygen; in yeast, high sugar as well', 'Oxygen',
    'It yields only 2 ATP per glucose, against about 30 with oxygen, so microbes run it fast.',
    'glycolysis lactate scfa', '',
    [['What makes bread rise?', ['CO₂ from yeast fermentation', 'Oxygen from flour', 'Steam only', 'Lactic acid'], 0, 'Pyruvate decarboxylase releases CO₂, and the dough traps it.']]);

  P('scfa', 'micro', 'hm', '00650 00640', 'Gut fibre to short-chain fatty acids', 'Bacteria in the large intestine',
    'Bacteria ferment fibre into acetate, propionate and butyrate. Butyrate is the main fuel of the cells lining your colon.',
    'Fibre → pyruvate → acetyl-CoA → butyrate, acetate and propionate', `
2 acetyl-CoA > Acetoacetyl-CoA | Acetyl-CoA C-acetyltransferase | 2.3.1.9
Acetoacetyl-CoA > 3-hydroxybutyryl-CoA | 3-hydroxybutyryl-CoA dehydrogenase | 1.1.1.157
Crotonyl-CoA > Butyryl-CoA | Butanoyl-CoA dehydrogenase complex (NAD⁺, ferredoxin) | 1.3.1.109 | Stores energy as well | key
Butyryl-CoA + acetate > Butyrate + acetyl-CoA | Butyryl-CoA:acetate CoA-transferase | 2.8.3.8 | The main last step in the gut`,
    'A varied, high-fibre diet', 'Low fibre and some antibiotics',
    'Low fibre means less butyrate, and a gut barrier with less fuel. Most human evidence is about eating fibre, not about taking butyrate.',
    'ferment propionate bile', '',
    [['What do the cells lining your colon mainly burn?', ['Butyrate made by bacteria', 'Caffeine', 'Bilirubin', 'Lactose'], 0, 'It supplies most of their energy.']]);

  P('ed', 'micro', 'pm', '00030', 'Entner–Doudoroff pathway', 'Many bacteria and archaea, some algae and plants',
    'An alternative to glycolysis with only four special steps. It makes half the ATP but needs far less enzyme protein.',
    'Glucose + NADP⁺ + NAD⁺ + ADP + Pi → 2 pyruvate + NADPH + NADH + ATP', `
Glucose 6-phosphate > 6-phosphogluconolactone | Glucose-6-phosphate dehydrogenase (NADP⁺) | 1.1.1.49
6-phosphogluconolactone > 6-phosphogluconate | 6-phosphogluconolactonase | 3.1.1.31
6-phosphogluconate > KDPG | Phosphogluconate dehydratase | 4.2.1.12 | | key
KDPG > Pyruvate + glyceraldehyde 3-phosphate | 2-dehydro-3-deoxy-phosphogluconate aldolase | 4.1.2.14`,
    'Gluconate and oxygen-rich conditions', 'Depends on the species',
    'Zymomonas, which ferments agave sap into pulque, uses it instead of glycolysis.',
    'glycolysis ppp ferment', '',
    [['What is the trade-off of this pathway?', ['Less ATP but less enzyme to build', 'More ATP but slower', 'It needs light', 'It needs no sugar'], 0, 'It gives 1 ATP per glucose instead of 2, at a lower protein cost.']]);

  P('nfix', 'micro', 'm', '00910', 'Nitrogen fixation', 'Soil and ocean bacteria, and nodules on bean roots',
    'Turns nitrogen gas into ammonia that life can use. Only some bacteria and archaea can do it, and it is costly.',
    'N₂ + 8 H⁺ + 8 e⁻ + 16 ATP → 2 NH₃ + H₂ + 16 ADP + 16 Pi', `
N₂ + 16 ATP > 2 NH₃ + H₂ | Nitrogenase | 1.18.6.1 | Iron-molybdenum core, destroyed by oxygen | key
NH₄⁺ + glutamate + ATP > Glutamine | Glutamine synthetase | 6.3.1.2
Glutamine + 2-oxoglutarate + NADPH > 2 glutamate | Glutamate synthase (NADPH) | 1.4.1.13 | Nitrogen now enters amino acids`,
    'A shortage of fixed nitrogen', 'Ammonia and oxygen',
    'Rotating crops with beans feeds the soil. Industry does the same reaction (Haber–Bosch) at high heat and pressure, using about 1 to 2% of the world’s energy.',
    'ncycle transamination', '',
    [['Why do farmers rotate crops with beans?', ['Bacteria in their roots fix nitrogen into the soil', 'Beans repel rain', 'Beans make iron', 'Beans need no water'], 0, 'The nodules hold rhizobia, protected from oxygen by a plant hemoglobin.']]);

  P('ncycle', 'micro', 'pm', '00910', 'Nitrification, denitrification and nitrate use', 'Soil, water and wastewater; nitrate use also in plants',
    'Moves nitrogen between ammonia, nitrate and gas. Some bacteria live on the energy.',
    'NH₃ → NO₂⁻ → NO₃⁻ (nitrification); NO₃⁻ → NO₂⁻ → NO → N₂O → N₂ (denitrification)', `
Ammonia + O₂ > Hydroxylamine | Ammonia monooxygenase | 1.14.99.39 | | key
Nitrite > Nitrate | Nitrite oxidoreductase (a nitrate reductase working in reverse) | 1.7.5.1 | Completes nitrification
Nitrate > Nitrite | Nitrate reductase (NADH) | 1.7.1.1 | In plants
Nitrite > Nitric oxide | Nitrite reductase (NO-forming) | 1.7.2.1
Nitrous oxide > N₂ | Nitrous-oxide reductase | 1.7.2.4 | A copper enzyme; without it, a greenhouse gas escapes`,
    'Ammonia with oxygen (nitrification); nitrate without oxygen (denitrification)', 'Oxygen stops denitrification',
    'Extra fertiliser feeds these bacteria, which release nitrous oxide, a strong greenhouse gas. Bacteria in your mouth turn nitrate from beets into nitrite, which can become nitric oxide.',
    'nfix arginine', '',
    [['Which greenhouse gas can this pathway release?', ['Nitrous oxide', 'Methane', 'Ozone', 'Helium'], 0, 'It escapes when the last step is incomplete.']]);

  P('sulfur', 'micro', 'hpm', '00920', 'Sulfur metabolism', 'Plants, bacteria and archaea; people only activate sulfate',
    'Plants and microbes turn sulfate into sulfide and then cysteine. Other microbes breathe sulfate instead of oxygen.',
    'SO₄²⁻ → APS → SO₃²⁻ → S²⁻ → cysteine', `
Sulfate + ATP > APS | Sulfate adenylyltransferase | 2.7.7.4 | Activates sulfate; people have it too | key
APS + ATP > PAPS | Adenylyl-sulfate kinase | 2.7.1.25 | The sulfate donor for cartilage and detox
Sulfite > Sulfide | Assimilatory sulfite reductase (ferredoxin) | 1.8.7.1 | In plants
Sulfide + O-acetylserine > Cysteine | Cysteine synthase | 2.5.1.47
Sulfite > Sulfate | Sulfite oxidase | 1.8.3.1 | In people; a molybdenum enzyme`,
    'Demand for cysteine', 'Cysteine and sulfide',
    'The rotten-egg smell of marshes is hydrogen sulfide from sulfate-breathing bacteria.',
    'gag methionine glutathione', '',
    [['What makes the rotten-egg smell of a marsh?', ['Hydrogen sulfide from bacteria', 'Ammonia', 'Oxygen', 'Carbon dioxide'], 0, 'Without oxygen, some bacteria breathe sulfate and give off sulfide.']]);

  P('methane', 'micro', 'm', '00680', 'Methane: making it and eating it', 'Archaea in wetlands, cows and guts; methane-eating bacteria',
    'Some archaea live by making methane. Other microbes eat it before it reaches the air.',
    'CO₂ + 4 H₂ → CH₄ + 2 H₂O (making); CH₄ + 2 O₂ → CO₂ + 2 H₂O (eating)', `
CO₂ + reduced ferredoxin > Formylmethanofuran | Formylmethanofuran dehydrogenase | 1.2.7.12 | The first step from CO₂
Methyl-coenzyme M + coenzyme B > Methane | Coenzyme-B sulfoethylthiotransferase (methyl-CoM reductase) | 2.8.4.1 | A nickel enzyme that makes nearly all biological methane | key
Methane + O₂ > Methanol | Methane monooxygenase (soluble) | 1.14.13.25 | The first step of eating it
Methanol > Formaldehyde | Methanol dehydrogenase (cytochrome c) | 1.1.2.7`,
    'Hydrogen, acetate and no oxygen', 'Oxygen stops methane-making',
    'Methane from cattle, rice fields and wetlands warms the climate. In breath tests, methane shows that these archaea live in the gut.',
    'acetogenesis ferment', '',
    [['Which living things make methane?', ['Archaea', 'Plants', 'Yeasts', 'Viruses'], 0, 'The cow does not make it. The archaea in its rumen do.']]);

  P('acetogenesis', 'micro', 'm', '00720', 'Other ways to fix carbon', 'Bacteria and archaea in vents, sediments and guts',
    'Life has at least six other ways besides the Calvin cycle to build carbon from CO₂. The Wood–Ljungdahl route may be the oldest.',
    'Wood–Ljungdahl: 2 CO₂ + 4 H₂ + CoA → acetyl-CoA + 3 H₂O', `
CO₂ > CO | Carbon-monoxide dehydrogenase (ferredoxin) | 1.2.7.4 | A nickel-iron enzyme
CO + methyl group + CoA > Acetyl-CoA | CO-methylating acetyl-CoA synthase | 2.3.1.169 | Wood–Ljungdahl | key
Citrate + ATP + CoA > Acetyl-CoA + oxaloacetate | ATP citrate synthase | 2.3.3.8 | Reverse citric acid cycle
Acetyl-CoA + CO₂ > Pyruvate | Pyruvate synthase | 1.2.7.1 | Reverse of burning pyruvate
Acetyl-CoA + HCO₃⁻ > Malonyl-CoA | Acetyl-CoA carboxylase | 6.4.1.2 | 3-hydroxypropionate cycle`,
    'Hydrogen and no oxygen', 'Oxygen, which destroys several of these enzymes',
    'These routes feed whole ecosystems at deep-sea vents without any sunlight, and industry uses them to turn waste gas into fuel.',
    'calvin tca methane', '',
    [['Can life build itself from CO₂ without sunlight?', ['Yes, using chemical energy such as hydrogen', 'No, never', 'Only in animals', 'Only in deserts'], 0, 'Microbes at deep-sea vents do it, and animals there live on them.']]);

  P('bcaasynth', 'micro', 'pm', '00290 00660', 'Making leucine, isoleucine and valine', 'Plastids; bacteria and fungi',
    'Builds the branched-chain amino acids that people must get from food.',
    '2 pyruvate → → valine; plus acetyl-CoA → leucine', `
2 pyruvate > 2-acetolactate + CO₂ | Acetolactate synthase | 2.2.1.6 | Target of several weedkillers | key
2-acetolactate + NADPH > 2,3-dihydroxyisovalerate | Ketol-acid reductoisomerase (NADP⁺) | 1.1.1.86
2,3-dihydroxyisovalerate > 2-ketoisovalerate | Dihydroxy-acid dehydratase | 4.2.1.9
2-ketoisovalerate + acetyl-CoA > 2-isopropylmalate | 2-isopropylmalate synthase | 2.3.3.13 | To leucine
Threonine > 2-oxobutanoate + NH₃ | Threonine ammonia-lyase | 4.3.1.19 | To isoleucine`,
    'Demand for protein', 'The finished amino acids',
    'Because animals lack it, blockers of this pathway kill weeds with low toxicity to people.',
    'bcaa aspfamily', '',
    [['People get leucine from…', ['Food', 'Sunlight', 'Their own liver', 'Water'], 0, 'Only plants, fungi and bacteria can build it.']]);

  P('aspfamily', 'micro', 'pm', '00300 00260 00270', 'Making lysine, threonine and methionine', 'Plastids and bacteria',
    'One starting point, aspartate, gives three amino acids that are essential for people.',
    'Aspartate → aspartate semialdehyde → lysine, threonine and methionine', `
Aspartate + ATP > Aspartyl phosphate | Aspartate kinase | 2.7.2.4 | | key
Aspartyl phosphate + NADPH > Aspartate semialdehyde | Aspartate-semialdehyde dehydrogenase | 1.2.1.11
Aspartate semialdehyde + pyruvate > Dihydrodipicolinate precursor | 4-hydroxy-tetrahydrodipicolinate synthase | 4.3.3.7 | To lysine | key
meso-diaminopimelate > Lysine + CO₂ | Diaminopimelate decarboxylase | 4.1.1.20
Aspartate semialdehyde + NADPH > Homoserine | Homoserine dehydrogenase | 1.1.1.3 | To threonine and methionine`,
    'Demand for protein', 'Lysine and threonine',
    'Industry grows bacteria tuned for this pathway to make lysine for animal feed, millions of tonnes a year.',
    'bcaasynth peptidoglycan lysine methionine', '',
    [['Lysine, threonine and methionine all start from which amino acid?', ['Aspartate', 'Glycine', 'Tyrosine', 'Proline'], 0, 'They are called the aspartate family.']]);

  P('hisynth', 'micro', 'pm', '00340', 'Making histidine', 'Plastids, bacteria and fungi',
    'A ten-reaction route that borrows its ring atoms from ATP itself.',
    'PRPP + ATP + glutamine → → histidine', `
PRPP + ATP > Phosphoribosyl-ATP | ATP phosphoribosyltransferase | 2.4.2.17 | | key
Imidazole glycerol phosphate > Imidazole acetol phosphate | Imidazoleglycerol-phosphate dehydratase | 4.2.1.19
Histidinol phosphate > Histidinol | Histidinol-phosphatase | 3.1.3.15
Histidinol + 2 NAD⁺ > Histidine | Histidinol dehydrogenase | 1.1.1.23`,
    'Demand for protein', 'Histidine',
    'In bacteria these genes sit side by side and switch on together, one of the first such groups (operons) to be studied.',
    'histidine nucsynth', '',
    [['Which molecule donates part of histidine’s ring?', ['ATP', 'Cholesterol', 'Urea', 'Heme'], 0, 'It is an unusual use of ATP: as building material, not as energy.']]);

  P('peptidoglycan', 'micro', 'm', '00550 00552', 'Bacterial cell wall', 'Bacterial cytosol and membrane',
    'Builds the mesh that stops bacteria from bursting. People have nothing like it, so it is the target of penicillin and many other antibiotics.',
    'UDP-GlcNAc + phosphoenolpyruvate + amino acids → cross-linked wall', `
UDP-GlcNAc + phosphoenolpyruvate > UDP-GlcNAc-enolpyruvate | UDP-N-acetylglucosamine 1-carboxyvinyltransferase (MurA) | 2.5.1.7 | Blocked by fosfomycin | key
2 D-alanine + ATP > D-alanyl-D-alanine | D-alanine–D-alanine ligase | 6.3.2.4
Lipid II > Longer sugar strand | Peptidoglycan glycosyltransferase | 2.4.99.28
Neighbouring strands > Cross-linked wall | Serine-type D-Ala-D-Ala carboxypeptidase (penicillin-binding protein) | 3.4.16.4 | Blocked by penicillin; vancomycin hides its target | key`,
    'Growth and division', 'Antibiotics',
    'MRSA carries a changed cross-linking enzyme that penicillins cannot block. Antibiotics do nothing against viruses, which have no wall.',
    'hexosamine aspfamily antibiotic', '',
    [['Why does penicillin not harm human cells?', ['We have no peptidoglycan wall', 'We digest it first', 'Our cells are bigger', 'It only works in soil'], 0, 'Its target enzyme does not exist in our cells.']]);

  P('lps', 'micro', 'm', '00540', 'Lipopolysaccharide (endotoxin)', 'Outer membrane of Gram-negative bacteria',
    'Builds the outer coat of bacteria such as E. coli. Your immune system reads it as an alarm.',
    'UDP-GlcNAc + fatty acids + Kdo → lipid A → lipopolysaccharide', `
UDP-GlcNAc + acyl carrier > Acyl-UDP-GlcNAc | Acyl-[acyl-carrier-protein]–UDP-N-acetylglucosamine O-acyltransferase (LpxA) | 2.3.1.129
Acyl-UDP-GlcNAc > Deacetylated product | UDP-3-O-acyl-N-acetylglucosamine deacetylase (LpxC) | 3.5.1.108 | The committed step | key
Disaccharide + ATP > Lipid IVA | Tetraacyldisaccharide 4′-kinase | 2.7.1.130
Lipid IVA + Kdo > Kdo-lipid IVA | Lipid IVA 3-deoxy-D-manno-octulosonic acid transferase | 2.4.99.12`,
    'Bacterial growth', 'A protease that removes LpxC when there is enough',
    'In sepsis, lipopolysaccharide in the blood can set off a dangerous whole-body reaction. Sepsis is an emergency.',
    'peptidoglycan hexosamine', 'crp',
    [['Which part of lipopolysaccharide triggers the immune alarm?', ['Lipid A', 'Water', 'Glycogen', 'DNA'], 0, 'The receptor TLR4 on immune cells recognises it.']]);

  P('antibiotic', 'micro', 'pm', '00311 00998 01054 00522', 'Penicillin and other natural medicines', 'Fungi and soil bacteria',
    'Large enzymes join amino acids or small acids like an assembly line, giving penicillin, erythromycin and many cancer medicines.',
    'Aminoadipate + cysteine + valine → isopenicillin N → penicillin', `
Aminoadipate + cysteine + valine > ACV tripeptide | N-(5-amino-5-carboxypentanoyl)-L-cysteinyl-D-valine synthase | 6.3.2.26 | An assembly-line enzyme | key
ACV + O₂ > Isopenicillin N | Isopenicillin-N synthase | 1.21.3.1 | Closes both rings at once
Isopenicillin N + phenylacetyl-CoA > Penicillin G | Isopenicillin-N N-acyltransferase | 2.3.1.164
Propionyl-CoA + 6 methylmalonyl-CoA > 6-deoxyerythronolide B | 6-deoxyerythronolide-B synthase | 2.3.1.94 | A polyketide line, towards erythromycin`,
    'Crowding and shortage of food', 'Easy sugar, such as glucose',
    'About two-thirds of antibiotics in use come from natural products or are based on them. Bacteria fight back with enzymes that cut the penicillin ring.',
    'peptidoglycan fasynth', '',
    [['What kind of enzyme builds the penicillin backbone?', ['An assembly-line peptide synthase', 'A ribosome', 'Hemoglobin', 'Amylase'], 0, 'It joins three amino acids without a ribosome or messenger RNA.']]);

  P('aromatic', 'micro', 'm', '00362 00623 00622 00624 00626', 'Breaking down pollutants', 'Soil and water bacteria',
    'Opens the tough rings in oil, solvents and lignin, so bacteria can eat them. This is how oil spills are cleaned by nature.',
    'Benzoate → catechol → ring opened → acetyl-CoA + succinyl-CoA', `
Toluene + O₂ > Toluene cis-dihydrodiol | Toluene dioxygenase | 1.14.12.11
Benzoate + O₂ > Benzoate dihydrodiol | Benzoate 1,2-dioxygenase | 1.14.12.10
Catechol + O₂ > cis,cis-muconate | Catechol 1,2-dioxygenase | 1.13.11.1 | Opens the ring | key
Catechol + O₂ > 2-hydroxymuconate semialdehyde | Catechol 2,3-dioxygenase | 1.13.11.2 | Opens it at another place`,
    'The pollutant itself switches the genes on', 'Easier food nearby',
    'Bioremediation adds air and nutrients to help these bacteria. Heavily chlorinated chemicals resist them and last for decades.',
    'tca shikimate', '',
    [['What is the hardest part of eating an oil molecule like benzene?', ['Opening its ring', 'Finding water', 'Making DNA', 'Moving it'], 0, 'The ring is very stable. Dioxygenases use oxygen to split it.']]);

  /* ═══ every other KEGG metabolic map, in one line: [number, name, what it does, the taught pathway it sits nearest (or '')] ═══ */
  const MORE = [
    ['00073', 'Cutin, suberine and wax biosynthesis', 'Makes the waxy skin that keeps leaves from drying out.', 'elongation'],
    ['00074', 'Mycolic acid biosynthesis', 'Makes the very long waxy fats around the tuberculosis bacterium; isoniazid blocks it.', 'fasynth'],
    ['00232', 'Caffeine metabolism', '', 'caffeine'],
    ['00253', 'Tetracycline biosynthesis', 'Soil bacteria make the four-ring tetracycline antibiotics.', 'antibiotic'],
    ['00254', 'Aflatoxin biosynthesis', 'Moulds on nuts and grain make aflatoxin, a strong liver carcinogen.', 'antibiotic'],
    ['00261', 'Monobactam biosynthesis', 'Bacteria make single-ring relatives of penicillin.', 'antibiotic'],
    ['00331', 'Clavulanic acid biosynthesis', 'Makes the partner that protects amoxicillin from bacterial enzymes.', 'antibiotic'],
    ['00332', 'Carbapenem biosynthesis', 'Makes carbapenems, antibiotics kept for hard-to-treat infections.', 'antibiotic'],
    ['00333', 'Prodigiosin biosynthesis', 'Makes the blood-red pigment of Serratia bacteria.', 'antibiotic'],
    ['00361', 'Chlorocyclohexane and chlorobenzene degradation', 'Bacteria strip chlorine from old pesticides such as lindane.', 'aromatic'],
    ['00363', 'Bisphenol degradation', 'Bacteria break down BPA from plastics.', 'aromatic'],
    ['00364', 'Fluorobenzoate degradation', 'Bacteria break down fluorine-carrying ring compounds.', 'aromatic'],
    ['00365', 'Furfural degradation', 'Microbes clear furfural, which forms when plant sugars are heated.', 'aromatic'],
    ['00401', 'Novobiocin biosynthesis', 'Makes an antibiotic that blocks a DNA-winding enzyme.', 'antibiotic'],
    ['00402', 'Benzoxazinoid biosynthesis', 'Maize, wheat and rye make these against insects.', 'shikimate'],
    ['00403', 'Indole diterpene alkaloid biosynthesis', 'Fungi make nerve toxins that cause staggers in grazing animals.', 'mep'],
    ['00404', 'Staurosporine biosynthesis', 'Makes a molecule that inspired kinase-blocking cancer medicines.', 'tryptophan'],
    ['00405', 'Phenazine biosynthesis', 'Pseudomonas makes coloured electron carriers that help it invade.', 'shikimate'],
    ['00430', 'Taurine and hypotaurine metabolism', 'Makes taurine from cysteine. It tags bile acids and is plentiful in heart, muscle and retina.', 'bile'],
    ['00440', 'Phosphonate and phosphinate metabolism', 'Handles molecules with a carbon-phosphorus bond, a phosphorus source for ocean microbes.', ''],
    ['00450', 'Selenocompound metabolism', 'Turns dietary selenium into selenocysteine, the 21st amino acid, for thyroid and antioxidant enzymes.', 'glutathione'],
    ['00460', 'Cyanoamino acid metabolism', 'Cassava and bitter almonds store cyanide in sugar-linked form. Correct preparation removes it.', ''],
    ['00470', 'D-Amino acid metabolism', 'Mirror-image amino acids: D-alanine in bacterial walls, D-serine as a brain signal.', 'peptidoglycan'],
    ['00511', 'Other glycan degradation', 'Lysosomes take sugar trees apart. Missing enzymes cause storage diseases.', 'nglycan'],
    ['00512', 'Mucin type O-glycan biosynthesis', 'Adds the sugars that make mucus slippery.', 'nglycan'],
    ['00514', 'Other types of O-glycan biosynthesis', 'Adds single sugars to proteins such as Notch, which steer development.', 'nglycan'],
    ['00515', 'Mannose type O-glycan biosynthesis', 'Links muscle fibres to their surroundings. Faults cause some muscular dystrophies.', 'nglycan'],
    ['00521', 'Streptomycin biosynthesis', 'Makes the first antibiotic that worked against tuberculosis.', 'antibiotic'],
    ['00523', 'Polyketide sugar unit biosynthesis', 'Makes the unusual sugars that switch on antibiotics such as erythromycin.', 'antibiotic'],
    ['00524', 'Neomycin, kanamycin and gentamicin biosynthesis', 'Makes the aminoglycoside antibiotics.', 'antibiotic'],
    ['00525', 'Acarbose and validamycin biosynthesis', 'Bacteria make acarbose, which slows starch digestion and is used in diabetes.', 'starch'],
    ['00541', 'Biosynthesis of various nucleotide sugars', 'Makes the activated sugars for bacterial coats.', 'hexosamine'],
    ['00542', 'O-Antigen repeat unit structures', 'The outer sugar pattern that gives E. coli types names such as O157.', 'lps'],
    ['00543', 'Exopolysaccharide biosynthesis', 'Makes the slime that holds biofilms together, including dental plaque.', 'lps'],
    ['00562', 'Inositol phosphate metabolism', 'Makes signals that release calcium in cells, and phytate, the phosphorus store of seeds.', 'phospholipid'],
    ['00563', 'GPI-anchor biosynthesis', 'Makes the fat-and-sugar anchors that hold many proteins to the cell surface.', 'nglycan'],
    ['00566', 'Sulfoquinovose metabolism', 'Breaks down the sulfur sugar found in every green leaf.', 'sulfur'],
    ['00571', 'Lipoarabinomannan biosynthesis', 'Makes a coat molecule that helps tuberculosis hide in immune cells.', 'lps'],
    ['00572', 'Arabinogalactan biosynthesis (Mycobacterium)', 'Makes the middle layer of the tuberculosis cell wall; ethambutol blocks it.', 'peptidoglycan'],
    ['00621', 'Dioxin degradation', 'A few bacteria can slowly break down dioxins.', 'aromatic'],
    ['00625', 'Chloroalkane and chloroalkene degradation', 'Bacteria strip chlorine from dry-cleaning and degreasing solvents.', 'aromatic'],
    ['00627', 'Aminobenzoate degradation', 'Bacteria break down nitrogen-carrying ring compounds and some dyes.', 'aromatic'],
    ['00633', 'Nitrotoluene degradation', 'Microbes break down TNT at old weapons sites.', 'aromatic'],
    ['00642', 'Ethylbenzene degradation', 'Bacteria eat this part of petrol, with or without oxygen.', 'aromatic'],
    ['00643', 'Styrene degradation', 'Bacteria and fungi eat the building block of polystyrene.', 'aromatic'],
    ['00791', 'Atrazine degradation', 'Soil bacteria evolved within decades to eat this weedkiller.', 'aromatic'],
    ['00901', 'Indole alkaloid biosynthesis', 'Plants make vincristine-type cancer medicines and others from tryptophan.', 'tryptophan'],
    ['00903', 'Limonene degradation', 'Microbes eat the scent of citrus peel.', 'mep'],
    ['00905', 'Brassinosteroid biosynthesis', 'Makes the plant’s own steroid growth hormones.', 'cholesterol'],
    ['00907', 'Pinene, camphor and geraniol degradation', 'Microbes eat pine and camphor scents.', 'mep'],
    ['00908', 'Zeatin biosynthesis', 'Makes cytokinins, the plant hormones that keep leaves young.', 'mep'],
    ['00930', 'Caprolactam degradation', 'Bacteria eat the building block of nylon.', 'aromatic'],
    ['00946', 'Degradation of flavonoids', 'Gut bacteria turn plant polyphenols into the forms that reach your blood.', 'phenylprop'],
    ['00950', 'Isoquinoline alkaloid biosynthesis', 'The opium poppy makes morphine and codeine from tyrosine.', 'phetyr'],
    ['00960', 'Tropane, piperidine and pyridine alkaloid biosynthesis', 'Plants make atropine, cocaine and nicotine.', 'arginine'],
    ['00965', 'Betalain biosynthesis', 'Makes the red of beets.', 'phetyr'],
    ['00966', 'Glucosinolate metabolism', 'Makes the bite of mustard and broccoli. Chopping releases sulforaphane.', 'methionine'],
    ['00970', 'Aminoacyl-tRNA biosynthesis', 'Loads each amino acid onto its carrier for protein building: where metabolism meets the genetic code.', ''],
    ['00975', 'Biosynthesis of various siderophores', 'Bacteria make iron-grabbing molecules to steal iron from us.', 'heme'],
    ['00981', 'Insect hormone biosynthesis', 'Makes the hormones that time moulting and adulthood in insects.', 'cholesterol'],
    ['00984', 'Steroid degradation', 'Bacteria eat cholesterol. Tuberculosis does it inside our cells.', 'cholesterol'],
    ['00996', 'Biosynthesis of various alkaloids', 'A group of smaller alkaloid routes in plants and fungi.', 'phetyr'],
    ['00997', 'Biosynthesis of various other secondary metabolites', 'A group of smaller routes to defensive and signalling molecules.', 'antibiotic'],
    ['00999', 'Biosynthesis of various plant secondary metabolites', 'A group of smaller plant routes, many with useful drugs or flavours.', 'phenylprop'],
    ['01051', 'Biosynthesis of ansamycins', 'Makes rifamycins, the parents of the tuberculosis medicine rifampicin.', 'antibiotic'],
    ['01052', 'Type I polyketide structures', 'Structures made by large assembly-line enzymes, including erythromycin.', 'antibiotic'],
    ['01053', 'Biosynthesis of siderophore group nonribosomal peptides', 'Assembly lines for iron-grabbing peptides.', 'heme'],
    ['01055', 'Biosynthesis of vancomycin group antibiotics', 'Makes vancomycin, used against resistant infections.', 'antibiotic'],
    ['01056', 'Biosynthesis of type II polyketide backbone', 'Makes the ringed backbones behind several antibiotics.', 'antibiotic'],
    ['01057', 'Biosynthesis of type II polyketide products', 'Finishes those backbones into products such as the cancer medicine doxorubicin.', 'antibiotic'],
    ['01059', 'Biosynthesis of enediyne antibiotics', 'Makes some of the most potent DNA-cutting molecules known.', 'antibiotic']
  ].filter((x) => x[2]);

  /* the crossroads: [molecule, what it is, pathways that make it, pathways that use it] */
  const HUBS = [
    ['Glucose 6-phosphate', 'The first form of glucose inside a cell. Four roads leave from here.', 'glycogenolysis gluconeogenesis', 'glycolysis glycogenesis ppp'],
    ['Pyruvate', 'The end of glycolysis and the fork between using oxygen or not.', 'glycolysis ed c4', 'pdh lactate gluconeogenesis ferment'],
    ['Acetyl-CoA', 'The meeting point of sugar, fat and protein.', 'pdh betaox ketolysis bcaa', 'tca fasynth ketogenesis cholesterol'],
    ['Oxaloacetate', 'Keeps the citric acid cycle turning and starts new glucose.', 'tca gluconeogenesis', 'tca gluconeogenesis transamination'],
    ['2-oxoglutarate and glutamate', 'The exchange desk for nitrogen.', 'tca transamination', 'transamination gaba glutathione arginine'],
    ['NADPH', 'Power for building and for defence.', 'ppp light', 'fasynth cholesterol glutathione dntp'],
    ['PRPP', 'Activated ribose, the start of DNA and RNA letters.', 'nucsynth', 'nucsynth uricacid pyrimidine nad hisynth'],
    ['SAM', 'The methyl donor for more than 100 reactions.', 'methionine', 'creatine catechol phospholipid tryptophan'],
    ['Succinyl-CoA', 'Links odd-chain fats and some amino acids to heme.', 'tca propionate', 'heme ketolysis'],
    ['Chorismate', 'The plant and microbe branch point for ring-shaped molecules.', 'shikimate', 'shikimate folate']
  ];
  /* what runs when: [state, what is happening, on, off] */
  const STATES = [
    ['Just after a meal', 'Insulin is high. Sugar is burned and stored, and extra becomes fat.', 'glycolysis glycogenesis fasynth tagsynth cholesterol', 'lipolysis ketogenesis gluconeogenesis glycogenolysis'],
    ['Overnight', 'Insulin falls and glucagon rises. The liver feeds the brain from glycogen, then from new glucose.', 'glycogenolysis gluconeogenesis lipolysis betaox', 'glycogenesis fasynth'],
    ['Days without food', 'Fat supplies most energy, and ketones feed the brain and spare muscle.', 'lipolysis betaox ketogenesis ketolysis gluconeogenesis', 'glycolysis fasynth'],
    ['A 10-second sprint', 'Stored phosphocreatine and fast glycolysis. Oxygen plays a small part.', 'creatine glycogenolysis glycolysis lactate', 'fasynth'],
    ['An easy hour of exercise', 'Mitochondria do the work, burning fat and some carbohydrate.', 'betaox tca oxphos lipolysis pdh', 'fasynth glycogenesis'],
    ['Recovery with carbohydrate and protein', 'Muscle refills glycogen and builds protein.', 'glycogenesis nucsynth serine', 'glycogenolysis'],
    ['Growth and wound healing', 'Cells copy DNA and build membranes and collagen.', 'ppp nucsynth pyrimidine dntp folate phospholipid arginine', '']
  ];
  const SOURCES = [
    ['KEGG PATHWAY', 'https://www.kegg.jp/kegg/pathway.html', 'The reference maps this page is organised by. Each pathway links to its map.'],
    ['ExPASy ENZYME', 'https://enzyme.expasy.org/', 'The enzyme names and EC numbers, from the SIB Swiss Institute of Bioinformatics.'],
    ['Reactome', 'https://reactome.org/', 'Free, peer-reviewed human pathways with their literature.'],
    ['Zell-Atlas, med.nexframe', 'https://med.nexframe.de/apps/zelle', 'The “See it in 3D” links: enzyme models you can turn, made from published structures by Viktor Bossert. The pages are in German.'],
    ['OpenStax Biology 2e', 'https://openstax.org/details/books/biology-2e', 'A free textbook for metabolism and photosynthesis.'],
    ['StatPearls, NCBI Bookshelf', 'https://www.ncbi.nlm.nih.gov/books/NBK430685/', 'Free clinical chapters on biochemistry and inherited disorders.'],
    ['MedlinePlus Genetics', 'https://medlineplus.gov/genetics/condition/', 'Plain-language pages on inherited conditions, from the US National Library of Medicine.']
  ];
  /* 3D enzyme models in the Zell-Atlas by med.nexframe (Viktor Bossert), by EC number. Links only: its content may not be
     copied without written permission. Human or animal enzymes, so they are shown only in lessons that include people. */
  const MODELS = { '2.7.1.1': 'hexokinase', '2.7.1.11': 'pfk', '4.1.2.13': 'aldolase', '1.2.1.12': 'gapdh', '2.7.2.3': 'pgk', '4.2.1.11': 'enolase', '2.7.1.40': 'pkm2', '1.1.1.27': 'ldh',
    '2.3.1.12': 'pdh-core', '2.3.3.1': 'citrate-synthase', '4.2.1.3': 'aconitase', '1.1.1.37': 'mdh2', '7.1.1.2': 'complex1', '1.3.5.1': 'complex2', '7.1.1.8': 'complex3', '7.1.1.9': 'complex4',
    '7.1.2.2': 'atp-synthase', '2.7.3.2': 'creatine-kinase', '1.11.1.6': 'catalase', '2.4.99.18': 'ost' };
  const MODEL_URL = 'https://med.nexframe.de/apps/zelle/3d/';
  OS.pathdata = { MODELS, MODEL_URL, GROUPS, PATHWAYS: D, MORE, HUBS, STATES, SOURCES };
})();
