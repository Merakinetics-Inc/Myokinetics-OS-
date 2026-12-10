/* ═══ MYO — EATING OUT: order well from any restaurant, for your goals and your gut ═══
   Picks    · 16 cuisines, four good orders each plus what to watch and what to ask for, ranked for your goals (more
              protein, lighter, gut-friendly, less salt, plant-based). Gut-friendly uses your Digestion lab map.
   Menu     · paste a menu (or a few lines of it): Myo scores every dish here on the device from the words used
              (grilled vs fried, protein, vegetables, salty foods, your trigger foods) and explains each score.
   Science  · what restaurant meals hold, portion size, menu labels, and the sources.
   Myo never places orders, shows prices, or takes a cut from a restaurant. Estimates from dish names, not nutrition
   facts. Menu text is read here and not stored. Choices you mark stay on this device (localStorage "myo-eatout"). */
(function () {
  'use strict';
  const { esc, icon, pill, dayKey } = OS;
  const KEY = 'myo-eatout';
  let MEM = null;
  const read = () => { if (MEM) return MEM; try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { return {}; } };
  const write = (d) => { try { localStorage.setItem(KEY, JSON.stringify(d)); MEM = null; } catch { MEM = d; } };
  function data() { const d = read(); d.goals = Array.isArray(d.goals) ? d.goals : ['protein']; d.log = Array.isArray(d.log) ? d.log : []; return d; }
  const EO = { tab: 'picks', c: 'mexican', menu: '', scored: null };
  const GOALS = [['protein', 'More protein'], ['light', 'Lighter'], ['gut', 'Gut-friendly'], ['salt', 'Less salt'], ['plant', 'Plant-based']];
  // cuisine: [key, name, picks [dish, tags (P protein, L lighter, S salty, V plant), FODMAP groups], watch, ask]
  const C = [
    ['mexican', 'Mexican', [['Chicken or fish fajitas, corn tortillas on the side', 'PL', ['fructO']], ['Burrito bowl: chicken or tofu, half rice, salsa, lettuce', 'P', ['fructO', 'gos']], ['Grilled fish tacos on corn tortillas', 'PL', ['fructO']], ['Black bean soup', 'V', ['gos', 'fructO']]], 'Chimichangas, nachos and queso: fried and heavy on cheese.', 'Corn tortillas, salsa instead of sour cream, beans or rice rather than both.'],
    ['indian', 'Indian', [['Tandoori chicken or fish with salad', 'PL', ['fructO', 'lactose']], ['Chana masala or dal with half rice', 'V', ['gos', 'fructO']], ['Chicken tikka (dry) with raita', 'P', ['lactose', 'fructO']], ['Vegetable sabzi with one roti', 'VL', ['fructW', 'fructO']]], 'Korma, butter chicken, pakoras and naan: cream, ghee and frying add up.', 'Tandoor or dry dishes, plain rice over pilau, one bread to share.'],
    ['italian', 'Italian', [['Grilled fish or chicken with vegetables', 'PL', ['fructO']], ['Minestrone', 'VL', ['gos', 'fructO', 'fructW']], ['Starter-size pasta in tomato sauce with a side salad', 'V', ['fructW', 'fructO']], ['Seafood or chicken salad, dressing on the side', 'PL', []]], 'Carbonara, alfredo, lasagne and fried calamari. Italian meals were among the highest in energy in a US study.', 'Starter-size pasta, tomato rather than cream sauces, the bread basket away.'],
    ['pizza', 'Pizza', [['Thin crust with chicken and vegetables, two slices', 'P', ['fructW', 'fructO']], ['Half a pizza plus a large salad', 'L', ['fructW']], ['Margherita, thin crust', 'V', ['fructW']], ['Gluten-free base with vegetables (lower in wheat fructans)', 'V', ['fructO']]], 'Stuffed crust, extra cheese, pepperoni and sausage are salt-heavy.', 'Thin crust, half the cheese, vegetables on top.'],
    ['burgers', 'Burgers', [['Grilled chicken burger with a side salad', 'PL', ['fructW']], ['Single beef patty in a lettuce wrap', 'PL', []], ['Bean or veggie burger', 'V', ['gos', 'fructW']], ['Junior burger with a side salad', 'L', ['fructW']]], 'Double patties, bacon, cheese and large fries.', 'One patty, salad or fruit as the side, water to drink.'],
    ['med', 'Mediterranean', [['Chicken or fish souvlaki plate with salad', 'PL', ['fructO', 'lactose']], ['Lentil soup', 'VL', ['gos', 'fructO']], ['Greek salad with grilled chicken or halloumi', 'P', []], ['Falafel bowl with tabbouleh', 'V', ['gos', 'fructW', 'fructO']]], 'Gyros with fries in a pita, moussaka.', 'A plate rather than a wrap, extra salad, hummus as the dip.'],
    ['sandwich', 'Sandwiches', [['Turkey or chicken on wholegrain with salad', 'P', ['fructW']], ['Half a tuna or egg sandwich with a soup', 'P', ['fructW']], ['Hummus and roast vegetable wrap', 'V', ['gos', 'fructW', 'fructO']], ['The same fillings as a salad bowl', 'L', []]], 'Cured meats (salami, ham), melts and paninis with extra cheese.', 'Wholegrain bread, mustard rather than mayo, add salad.'],
    ['bakery', 'Bakery and café', [['Egg and vegetable frittata', 'P', ['fructO']], ['Greek yogurt pot with fruit', 'P', ['lactose']], ['Sourdough toast with eggs', 'P', ['fructW']], ['Oat porridge', 'VL', []]], 'Pastries, muffins and cakes: mostly sugar and refined flour.', 'Share a sweet, or have it after a meal with protein.'],
    ['healthy', 'Healthy and salads', [['Grain bowl with chicken, tofu or salmon', 'P', []], ['Big salad with eggs or beans, dressing on the side', 'PV', ['gos']], ['Poke bowl with brown rice', 'P', []], ['Soup and a side salad', 'L', ['fructO']]], 'Salads with crispy toppings, candied nuts and creamy dressings can out-eat a burger.', 'Extra protein or extra greens, dressing on the side.'],
    ['breakfast', 'Breakfast', [['Eggs with wholegrain toast and tomatoes', 'P', ['fructW']], ['Greek yogurt with berries and nuts', 'P', ['lactose']], ['Vegetable omelette', 'PL', ['fructO', 'mannitol']], ['Oatmeal with fruit', 'V', []]], 'Pancakes with syrup; fry-ups with sausage and bacon.', 'Swap hash browns for fruit or grilled tomatoes.'],
    ['sushi', 'Sushi and Japanese', [['Sashimi with seaweed salad', 'PL', []], ['Salmon or tuna rolls with brown rice', 'P', []], ['Chicken teriyaki, sauce on the side, and miso soup', 'PS', []], ['Vegetable and tofu rolls', 'V', []]], 'Tempura, spicy-mayo and cream-cheese rolls. Soy sauce is very salty.', 'Low-salt soy sauce, sashimi or nigiri, one tempura item to share.'],
    ['chinese', 'Chinese', [['Steamed fish or chicken with vegetables', 'PL', ['fructO']], ['Stir-fried tofu and greens with plain rice', 'V', ['fructO']], ['Chicken and broccoli, sauce on the side', 'P', ['fructO']], ['Hot and sour soup', 'LS', ['fructO']]], 'Sweet and sour, crispy duck, fried rice and noodles: fried and salty. Chinese meals were among the highest in energy in a US study.', 'Steamed rather than fried, plain rice, sauces on the side.'],
    ['thai', 'Thai', [['Chicken or prawn stir-fry with vegetables', 'P', ['fructO']], ['Tom yum soup', 'LS', ['fructO']], ['Larb or grilled meat salad', 'PL', ['fructO']], ['Tofu and vegetable curry, half rice', 'V', ['fructO']]], 'Pad thai and coconut curries are rich; fish sauce is salty.', 'Clear soups and salads, steamed rice, less sauce.'],
    ['chicken', 'Chicken', [['Rotisserie chicken, skin off, with salad', 'PL', []], ['Grilled chicken wrap', 'P', ['fructW']], ['Chicken soup', 'L', ['fructO']], ['Quarter chicken with corn and greens', 'P', []]], 'Fried and breaded chicken; wings in sauce.', 'Grilled, skin off, vegetable sides.'],
    ['bbq', 'Barbecue', [['Smoked chicken or turkey breast with slaw', 'P', []], ['Small lean brisket with greens', 'PS', []], ['Grilled vegetables and corn', 'VL', []], ['Pulled pork, sauce on the side', 'PS', ['fructose', 'fructO']]], 'Ribs, burnt ends, sausages and mac and cheese.', 'Sauce on the side, vegetable sides, a half portion.'],
    ['seafood', 'Seafood', [['Grilled or baked fish with vegetables', 'PL', []], ['Steamed mussels or prawns', 'PL', ['fructO']], ['Tomato-based fish stew', 'P', ['fructO']], ['Salmon with salad', 'PL', []]], 'Fish and chips, battered seafood, creamy chowders.', 'Grilled or steamed, lemon rather than tartare sauce.']
  ];
  const triggers = () => { try { return OS.gut ? OS.gut.triggers() : []; } catch { return []; } };
  const GNAME = { lactose: 'lactose', fructose: 'fructose', fructW: 'wheat', fructO: 'onion or garlic', gos: 'beans or lentils', sorbitol: 'sorbitol', mannitol: 'mushrooms or cauliflower' };
  function rankPicks(cu, goals) {
    const T = triggers(), tk = T.map((t) => t.k);
    return cu[2].map(([dish, tags, groups]) => {
      let sc = 0; const why = [], warn = [];
      if (goals.includes('protein')) { if (tags.includes('P')) { sc += 2; why.push('Protein-rich'); } }
      if (goals.includes('light')) { if (tags.includes('L')) { sc += 2; why.push('Lighter'); } }
      if (goals.includes('plant')) { if (tags.includes('V')) { sc += 2; why.push('Plant-based'); } else sc -= 1; }
      if (goals.includes('salt') && tags.includes('S')) { sc -= 2; warn.push('Salty'); }
      if (goals.includes('gut')) { const hit = groups.filter((g) => (tk.length ? tk.includes(g) : true)); if (hit.length) { sc -= tk.length ? 2 * hit.length : 0.5 * hit.length; warn.push(`Often has ${hit.map((g) => GNAME[g]).join(', ')}${tk.length ? ' (on your trigger list)' : ''}`); } else { sc += 1; why.push(tk.length ? 'Clear of your triggers' : 'Lower in FODMAPs'); } }
      return { dish, tags, groups, sc, why, warn };
    }).sort((a, b) => b.sc - a.sc);
  }
  // menu check: scored from the words, never sent anywhere
  const RX = {
    light: /\b(grilled|baked|steamed|roasted|poached|broiled|seared|raw|fresh|salad|sashimi|nigiri|tandoori|rotisserie|charred|plancha)\b/i,
    heavy: /\b(fried|deep[- ]fried|crispy|crunchy|battered|breaded|tempura|creamy|cream sauce|alfredo|carbonara|loaded|smothered|stuffed crust|double|triple|cheese sauce|queso|mayo|aioli|korma|butter chicken|tikka masala|mac and cheese|fries|chips|nachos)\b/i,
    protein: /\b(chicken|fish|salmon|tuna|cod|haddock|halibut|shrimp|prawns?|scallops?|mussels|beef|steak|sirloin|turkey|eggs?|omelette|tofu|tempeh|lentils?|chickpeas?|beans?|paneer|yogurt|yoghurt|lamb|pork loin|seafood|octopus|squid|edamame)\b/i,
    veg: /\b(vegetables?|veg|salad|greens|spinach|broccoli|kale|tomato(es)?|peppers?|zucchini|courgette|aubergine|eggplant|cabbage|carrots?|asparagus|green beans|bok choy|salsa|slaw)\b/i,
    salt: /\b(soy sauce|soy|teriyaki|bacon|ham|salami|pepperoni|chorizo|sausages?|cured|pickled|miso|gravy|ramen|parmesan|anchov(y|ies)|fish sauce|hot dog|jerky|smoked)\b/i,
    animal: /\b(chicken|fish|salmon|tuna|cod|shrimp|prawns?|beef|steak|turkey|eggs?|lamb|pork|bacon|ham|salami|pepperoni|sausages?|cheese|paneer|yogurt|cream|butter|anchov|seafood|mussels|duck)\b/i
  };
  function scoreLine(line, goals, T) {
    const t = ` ${line.toLowerCase()} `, why = [], warn = []; let sc = 0;
    if (RX.light.test(t)) { sc += goals.includes('light') ? 2 : 1; why.push('Cooked lighter'); }
    if (RX.heavy.test(t)) { sc -= goals.includes('light') ? 2.5 : 1.5; warn.push(`${(t.match(RX.heavy) || [''])[0].trim()}: heavier`); }
    if (RX.protein.test(t)) { sc += goals.includes('protein') ? 2 : 1; why.push(`Protein: ${(t.match(RX.protein) || [''])[0].trim()}`); }
    if (RX.veg.test(t)) { sc += 1; why.push('Vegetables'); }
    if (RX.salt.test(t)) { sc -= goals.includes('salt') ? 2 : 0.5; warn.push(`${(t.match(RX.salt) || [''])[0].trim()}: salty`); }
    if (goals.includes('plant')) { if (RX.animal.test(t)) sc -= 2; else if (RX.veg.test(t) || /\b(tofu|tempeh|lentil|chickpea|bean)/.test(t)) { sc += 2; why.push('Plant-based'); } }
    const hits = T.filter((g) => g.words.some((w) => t.includes(w)));
    if (hits.length) { sc -= 2 * hits.length; warn.push(`May have ${hits.map((h) => h.name.toLowerCase()).join(', ')} (your trigger)`); }
    else if (goals.includes('gut') && !T.length && OS.gut) { const g = OS.gut.spot(line); if (g.length) { sc -= 0.5 * g.length; warn.push(`Common FODMAP sources: ${g.map((k) => GNAME[k]).join(', ')}`); } }
    return { line, sc: Math.round(sc * 10) / 10, why, warn };
  }
  function scoreMenu(text, goals) {
    const T = triggers();
    const lines = String(text || '').split(/\r?\n/).map((l) => l.replace(/[$£€]\s?\d+([.,]\d{1,2})?/g, '').replace(/\s{2,}/g, ' ').trim()).filter((l) => l.length >= 4 && l.length <= 200 && /[a-z]/i.test(l));
    return lines.slice(0, 120).map((l) => scoreLine(l, goals, T));
  }
  const SRC = [['26803805', 'Urban et al. 2016', 'Energy contents of frequently ordered restaurant meals', 'J Acad Nutr Diet'], ['23700076', 'Urban et al. 2013', 'The energy content of restaurant foods without stated calorie information', 'JAMA Intern Med'],
    ['22106948', 'Lachat et al. 2012', 'Eating out of home and its association with dietary intake: a systematic review', 'Obes Rev'], ['26368271', 'Hollands et al. 2015', 'Portion, package or tableware size for changing selection and consumption', 'Cochrane Database Syst Rev'],
    ['29482264', 'Crockett et al. 2018', 'Nutritional labelling for healthier food purchasing and consumption', 'Cochrane Database Syst Rev'], ['24499144', 'Nago et al. 2014', 'Out-of-home eating and changes in body weight: a systematic review of prospective studies', 'Crit Rev Food Sci Nutr']];

  function goalChips(d) { return `<div class="gt-chips" role="group" aria-label="Your goals for eating out">${GOALS.map(([k, l]) => `<button class="chip" data-act="eo-goal" data-k="${k}" aria-pressed="${d.goals.includes(k)}">${l}</button>`).join('')}</div>`; }
  function picksTab() {
    const d = data(), cu = C.find((c) => c[0] === EO.c) || C[0], P = rankPicks(cu, d.goals), T = triggers();
    return `<section class="card"><div class="card-h"><h2>Where are you eating?</h2></div>
        <div class="eo-cuis" role="group" aria-label="Cuisine">${C.map(([k, n]) => `<button class="chip" data-act="eo-c" data-k="${k}" aria-pressed="${EO.c === k}">${esc(n)}</button>`).join('')}</div>
        <h3 class="small muted">Your goals</h3>${goalChips(d)}
        ${d.goals.includes('gut') ? `<p class="fine">${T.length ? `Using your Digestion lab map: ${esc(T.map((t) => t.name).join(', '))}.` : 'No trigger map yet, so Myo flags the common FODMAP sources. <a class="link" href="#digest">Build your map</a>'}</p>` : ''}</section>
      <section class="card"><div class="card-h"><h2>${esc(cu[1])}: good orders for you</h2></div>
        <ol class="eo-picks">${P.map((x) => `<li><div><b>${esc(x.dish)}</b><span class="small block">${x.why.map((w) => pill('good', w)).join(' ')} ${x.warn.map((w) => pill('warn', w)).join(' ')}</span></div><button class="btn ghost sm" data-act="eo-had" data-t="${esc(x.dish)}">I had this</button></li>`).join('')}</ol>
        <p class="small"><b>Watch:</b> ${esc(cu[3])}</p><p class="small"><b>Ask for:</b> ${esc(cu[4])}</p></section>
      <section class="card"><div class="card-h"><h2>Anywhere</h2></div>
        <ul class="small"><li>Decide before you open the menu or app: a plan beats a hungry scroll.</li><li>Protein and vegetables first; one starch, not two.</li><li>Sauces and dressings on the side.</li><li>Box half when it arrives, or share a main and add a side salad.</li><li>Water or unsweetened drinks; share dessert.</li></ul>
        <p class="fine">Myo doesn't place orders, show prices or take anything from restaurants. Dishes are general guides: recipes differ, so ask if you need to know.</p></section>`;
  }
  function menuTab() {
    const d = data(), R = EO.scored, best = R ? R.filter((x) => x.sc >= 1).sort((a, b) => b.sc - a.sc).slice(0, 6) : [], watch = R ? R.filter((x) => x.sc < 0).sort((a, b) => a.sc - b.sc).slice(0, 6) : [], mid = R ? R.length - best.length - watch.length : 0;
    return `<section class="card"><div class="card-h"><h2>Check a menu</h2></div>
        <form data-submit="eo-menu"><label class="small" for="eo-m">Paste the menu, one dish per line</label><textarea id="eo-m" name="m" rows="7" maxlength="8000" placeholder="Grilled salmon, quinoa, greens&#10;Crispy chicken sandwich, fries&#10;Mushroom risotto">${esc(EO.menu)}</textarea>
          <h3 class="small muted">Your goals</h3>${goalChips(d)}<div class="row"><button class="btn">${icon('search', 16)} Score the dishes</button></div></form>
        <p class="fine">Read here on your device and not saved or sent. Scores come from the words in each dish name, so they are rough guides.</p></section>
      ${R ? `<div class="grid g-2"><section class="card"><div class="card-h"><h2>Best fits</h2></div>${best.length ? `<ol class="eo-picks">${best.map((x) => `<li><div><b>${esc(x.line)}</b><span class="small block">${x.why.map((w) => pill('good', w)).join(' ')} ${x.warn.map((w) => pill('warn', w)).join(' ')}</span></div><span class="num small">+${x.sc}</span></li>`).join('')}</ol>` : '<p class="small muted">Nothing stood out. Look for grilled, steamed or roasted dishes with a protein and vegetables.</p>'}</section>
        <section class="card"><div class="card-h"><h2>Think twice</h2></div>${watch.length ? `<ol class="eo-picks">${watch.map((x) => `<li><div><b>${esc(x.line)}</b><span class="small block">${x.warn.map((w) => pill('warn', w)).join(' ')}</span></div><span class="num small">${x.sc}</span></li>`).join('')}</ol>` : '<p class="small muted">No dish raised a flag.</p>'}</section></div>${mid > 0 ? `<p class="fine">${mid} other dish${mid === 1 ? '' : 'es'} came out in between, or the name gave too little to go on.</p>` : ''}` : ''}`;
  }
  function scienceTab() {
    return `<section class="card"><div class="card-h"><h2>What the research says</h2></div>
        <ul class="small"><li>Frequently ordered meals at small US restaurants held about 1,200 kcal on average, measured in a lab; 92% held more than a typical meal's energy needs. American, Italian and Chinese meals were the highest.</li>
          <li>Eating out is linked with more energy and fat and fewer vitamins and minerals across the day (reviews of mostly cross-sectional studies).</li>
          <li>People reliably eat more when served bigger portions, which is why boxing half or sharing works.</li>
          <li>Calorie labels on menus may cut calories ordered a little (low-quality evidence).</li></ul>
        <p class="small">Eating out isn't the problem; portion and cooking method are. A plan, a protein, vegetables and one starch get most of the way.</p></section>
      <section class="card"><div class="card-h"><h2>Sources</h2></div><ol class="small bc-ref">${SRC.map(([p, a, t, j]) => `<li><a href="https://pubmed.ncbi.nlm.nih.gov/${p}/" target="_blank" rel="noopener">${esc(a)}</a>. ${esc(t)}. <i>${esc(j)}</i>.</li>`).join('')}</ol></section>`;
  }
  OS.register('eatout', {
    title: 'Eating out', icon: 'fuel',
    render() {
      const TABS = [['picks', 'What to order'], ['menu', 'Check a menu'], ['science', 'Science']], d = data(), wk = d.log.filter((x) => x.d >= OS.dayKey(OS.addDays(new Date(), -6))).length;
      return `${OS.ui.head('Restaurants · takeaway · delivery', 'Eating out', 'Order well anywhere: good picks for your goals in 16 cuisines, a menu checker that runs on your device, and your gut triggers flagged.')}
        <div class="eo bc fl"><div class="row"><div class="seg kt-tabs" role="tablist" aria-label="Eating out">${TABS.map(([k, l]) => `<button role="tab" aria-selected="${EO.tab === k}" data-act="eo-tab" data-t="${k}">${l}</button>`).join('')}</div>${wk ? `<span class="small muted">${wk} meal${wk === 1 ? '' : 's'} out this week</span>` : ''}</div>
          ${{ picks: picksTab, menu: menuTab, science: scienceTab }[EO.tab]()}</div>`;
    }
  });
  OS.act('eo-tab', (el) => { EO.tab = ['picks', 'menu', 'science'].includes(el.dataset.t) ? el.dataset.t : 'picks'; OS.render(); });
  OS.act('eo-c', (el) => { if (C.some((c) => c[0] === el.dataset.k)) EO.c = el.dataset.k; OS.render(); });
  OS.act('eo-goal', (el) => { const k = el.dataset.k; if (!GOALS.some((g) => g[0] === k)) return; const d = data(); d.goals = d.goals.includes(k) ? d.goals.filter((x) => x !== k) : d.goals.concat(k); write(d); if (EO.menu) EO.scored = scoreMenu(EO.menu, d.goals); OS.render(); });
  OS.act('eo-menu', (f) => { EO.menu = String(f.elements.m.value || '').slice(0, 8000); EO.scored = scoreMenu(EO.menu, data().goals); OS.render(); });
  OS.act('eo-had', (el) => { const d = data(); d.log.push({ d: dayKey(new Date()), c: EO.c, dish: String(el.dataset.t || '').slice(0, 120) }); d.log = d.log.slice(-400); write(d); OS.toast('Logged. Add it to Fuel if you track meals.'); OS.render(); });
  OS.eatout = { KEY, C, read, write, data, rankPicks, scoreMenu, scoreLine,
    status() { const d = data(), wk = d.log.filter((x) => x.d >= OS.dayKey(OS.addDays(new Date(), -6))).length; return wk ? [`${wk} meal${wk === 1 ? '' : 's'} out this week`, 'muted'] : ['Order well anywhere', 'muted']; },
    summary() { const d = data(), wk = d.log.filter((x) => x.d >= OS.dayKey(OS.addDays(new Date(), -6))); return d.log.length ? { mealsOutLast7d: wk.length, goals: d.goals } : null; } };
})();
