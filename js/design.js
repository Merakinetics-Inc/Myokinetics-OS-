/* ═══ MYO — DESIGN CHART: a Human Design–style chart from your birth date, time and place ═══
   A self-discovery map, for reflection. Human Design is a modern system (1987) that blends astrology, the I Ching,
   Kabbalah and the chakras; it has not been tested scientifically. Myo says so plainly, leaves out the system's
   claims about organs and health, and never uses the chart in scores, plans or Myo AI.
   How it is calculated
   · Birth moment: the local date and time in the chosen IANA time zone (the browser's own time-zone database,
     past daylight-saving time included) → UTC. Birthplace is kept as a label only; nothing is looked up online.
   · Design moment: when the Sun stood 88° of longitude earlier (about 88 days before birth).
   · At both moments: geocentric tropical longitudes of the Sun, Earth, true lunar nodes, Moon and planets
     (js/ephem.js, within about 2.5 arcminutes of NASA JPL Horizons, 1955–2026).
   · The wheel: 64 gates of 5.625° from gate 41 at 2°00′ Aquarius (302°), six lines of 0.9375° each.
   · Nine centers and 36 channels: a channel is defined when both of its gates are active; a center is defined
     when it is part of a defined channel. Type, authority, profile, definition and the incarnation cross follow
     the system's published rules.
   Birth details and the chart stay on this device (localStorage "myo-design"): never synced, never sent. */
(function () {
  'use strict';
  const { esc, icon, pill } = OS;
  const KEY = 'myo-design';
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { return null; } };
  const write = (d) => { try { if (d) localStorage.setItem(KEY, JSON.stringify(d)); else localStorage.removeItem(KEY); } catch { /* memory only */ } };

  /* ── the system's tables ── */
  const WHEEL = [41, 19, 13, 49, 30, 55, 37, 63, 22, 36, 25, 17, 21, 51, 42, 3, 27, 24, 2, 23, 8, 20, 16, 35, 45, 12, 15, 52, 39, 53, 62, 56, 31, 33, 7, 4, 29, 59, 40, 64, 47, 6, 46, 18, 48, 57, 32, 50, 28, 44, 1, 43, 14, 34, 9, 5, 26, 11, 10, 58, 38, 54, 61, 60];
  const HEX = ['', 'The Creative', 'The Receptive', 'Difficulty at the Beginning', 'Youthful Folly', 'Waiting', 'Conflict', 'The Army', 'Holding Together', 'Taming Power of the Small', 'Treading', 'Peace', 'Standstill', 'Fellowship', 'Possession in Great Measure', 'Modesty', 'Enthusiasm', 'Following', 'Work on What Has Been Spoiled', 'Approach', 'Contemplation', 'Biting Through', 'Grace', 'Splitting Apart', 'Return', 'Innocence', 'Taming Power of the Great', 'Nourishment', 'Preponderance of the Great', 'The Abysmal', 'The Clinging', 'Influence', 'Duration', 'Retreat', 'Power of the Great', 'Progress', 'Darkening of the Light', 'The Family', 'Opposition', 'Obstruction', 'Deliverance', 'Decrease', 'Increase', 'Breakthrough', 'Coming to Meet', 'Gathering Together', 'Pushing Upward', 'Oppression', 'The Well', 'Revolution', 'The Cauldron', 'The Arousing', 'Keeping Still', 'Development', 'The Marrying Maiden', 'Abundance', 'The Wanderer', 'The Gentle', 'The Joyous', 'Dispersion', 'Limitation', 'Inner Truth', 'Preponderance of the Small', 'After Completion', 'Before Completion'];
  const CENTERS = {
    head: ['Head', [64, 61, 63], 'Inspiration, questions and mental pressure'],
    ajna: ['Ajna', [47, 24, 4, 17, 43, 11], 'Thinking, concepts and making sense of things'],
    throat: ['Throat', [62, 23, 56, 35, 12, 45, 33, 8, 31, 20, 16], 'Speaking, expressing and acting'],
    g: ['G', [1, 13, 25, 46, 2, 15, 10, 7], 'Identity, direction and love'],
    heart: ['Heart (Ego)', [21, 40, 26, 51], 'Willpower, promises and self-worth'],
    spleen: ['Spleen', [48, 57, 44, 50, 32, 28, 18], 'Instinct and body awareness in the moment'],
    sp: ['Solar plexus', [6, 37, 22, 36, 30, 55, 49], 'Emotions, moods and the emotional wave'],
    sacral: ['Sacral', [5, 14, 29, 59, 9, 3, 42, 27, 34], 'Life force, work energy and gut response'],
    root: ['Root', [53, 60, 52, 19, 39, 41, 58, 38, 54], 'Drive and pressure to get things moving']
  };
  const CENTER_OF = {}; Object.entries(CENTERS).forEach(([k, [, gs]]) => gs.forEach((g) => { CENTER_OF[g] = k; }));
  const CHANNELS = [[1, 8, 'Inspiration'], [2, 14, 'The Beat'], [3, 60, 'Mutation'], [4, 63, 'Logic'], [5, 15, 'Rhythm'], [6, 59, 'Intimacy'], [7, 31, 'The Alpha'], [9, 52, 'Concentration'], [10, 20, 'Awakening'], [10, 34, 'Exploration'], [10, 57, 'Perfected Form'], [11, 56, 'Curiosity'], [12, 22, 'Openness'], [13, 33, 'The Prodigal'], [16, 48, 'The Wavelength'], [17, 62, 'Acceptance'], [18, 58, 'Judgment'], [19, 49, 'Synthesis'], [20, 34, 'Charisma'], [20, 57, 'The Brainwave'], [21, 45, 'Money'], [23, 43, 'Structuring'], [24, 61, 'Awareness'], [25, 51, 'Initiation'], [26, 44, 'Surrender'], [27, 50, 'Preservation'], [28, 38, 'Struggle'], [29, 46, 'Discovery'], [30, 41, 'Recognition'], [32, 54, 'Transformation'], [34, 57, 'Power'], [35, 36, 'Transitoriness'], [37, 40, 'Community'], [39, 55, 'Emoting'], [42, 53, 'Maturation'], [47, 64, 'Abstraction']];
  const BODIES = [['sun', 'Sun'], ['earth', 'Earth'], ['node', 'North node'], ['snode', 'South node'], ['moon', 'Moon'], ['mercury', 'Mercury'], ['venus', 'Venus'], ['mars', 'Mars'], ['jupiter', 'Jupiter'], ['saturn', 'Saturn'], ['uranus', 'Uranus'], ['neptune', 'Neptune'], ['pluto', 'Pluto']];
  const MOTORS = ['sacral', 'heart', 'sp', 'root'];
  const TYPES = {
    Generator: ['To respond', 'Satisfaction', 'Frustration', 'Steady, renewable energy for work you love. In the system, life goes best when you wait for something to respond to, and let a gut yes or no decide.'],
    'Manifesting Generator': ['To respond, then inform', 'Satisfaction and peace', 'Frustration and anger', 'Fast, multi-track energy. In the system, you respond first, then tell the people affected before you move, and skipping steps is part of how you work.'],
    Manifestor: ['To inform', 'Peace', 'Anger', 'Energy to start things on your own. In the system, telling people before you act removes resistance.'],
    Projector: ['Wait for the invitation', 'Success', 'Bitterness', 'A gift for seeing and guiding others and systems. In the system, your insight lands best when you are recognised and invited, and rest matters.'],
    Reflector: ['Wait a lunar cycle', 'Surprise', 'Disappointment', 'Open to everything around you, mirroring the health of your community. In the system, big decisions wait about 28 days, and where you live matters most.']
  };
  const AUTH = {
    Emotional: 'Ride your emotional wave: clarity comes over time, not in the moment. Sleep on big decisions.',
    Sacral: 'Your gut response in the moment, the "uh-huh" or "un-un", before your mind weighs in.',
    Splenic: 'A quiet, one-time instinct in the moment. It speaks once and does not repeat.',
    'Ego manifested': 'What you truly want and will commit to, said out loud.',
    'Ego projected': 'What you want, heard in your own words when you talk it through with someone you trust.',
    'Self-projected': 'Hear yourself talk it through: your direction shows in what you say.',
    'Mental (none inside)': 'No inner authority: talk decisions through with trusted people and notice how the places feel.',
    Lunar: 'Take a full moon cycle, about 28 days, and talk it through before deciding.'
  };
  const LINES = ['', 'Investigator', 'Hermit', 'Martyr', 'Opportunist', 'Heretic', 'Role model'];

  /* ── calculation ── */
  const gateOf = (lon) => {
    const x = ((lon - 302) % 360 + 360) % 360, i = Math.floor(x / 5.625), into = x - i * 5.625, line = Math.floor(into / 0.9375) + 1;
    const edge = Math.min(into % 0.9375, 0.9375 - (into % 0.9375)) * 60;   // arcminutes to the nearest line boundary
    return { gate: WHEEL[i], line, edge };
  };
  function activations(t) {
    const P = window.MyoEphem.positions(t);
    return BODIES.map(([k, n]) => ({ k, n, lon: P[k], ...gateOf(P[k]) }));
  }
  function chart(d) {
    const E = window.MyoEphem;
    const [y, mo, da] = d.date.split('-').map(Number), [h, mi] = (d.time || '12:00').split(':').map(Number);
    const birth = E.zonedToUTC(y, mo, da, h, mi, d.tz || 'UTC'), design = E.sunBefore(birth, 88);
    const pers = activations(birth), des = activations(design);
    const active = {}; pers.forEach((a) => { active[a.gate] = (active[a.gate] || '') + 'p'; }); des.forEach((a) => { active[a.gate] = (active[a.gate] || '') + 'd'; });
    const defined = CHANNELS.filter(([a, b]) => active[a] && active[b]);
    const centers = new Set(defined.flatMap(([a, b]) => [CENTER_OF[a], CENTER_OF[b]]));
    // connected groups of defined centers
    const adj = {}; defined.forEach(([a, b]) => { const x = CENTER_OF[a], z = CENTER_OF[b]; (adj[x] = adj[x] || new Set()).add(z); (adj[z] = adj[z] || new Set()).add(x); });
    const seen = new Set(), groups = [];
    centers.forEach((c) => { if (seen.has(c)) return; const g = [], st = [c]; seen.add(c); while (st.length) { const x = st.pop(); g.push(x); (adj[x] || []).forEach((z) => { if (!seen.has(z)) { seen.add(z); st.push(z); } }); } groups.push(g); });
    const groupOf = (c) => groups.find((g) => g.includes(c)) || [];
    const motorToThroat = centers.has('throat') && groupOf('throat').some((c) => MOTORS.includes(c));
    const type = !centers.size ? 'Reflector' : centers.has('sacral') ? (motorToThroat ? 'Manifesting Generator' : 'Generator') : motorToThroat ? 'Manifestor' : 'Projector';
    const linked = (a, b) => defined.some(([x, z]) => (CENTER_OF[x] === a && CENTER_OF[z] === b) || (CENTER_OF[x] === b && CENTER_OF[z] === a));
    const authority = centers.has('sp') ? 'Emotional' : centers.has('sacral') ? 'Sacral' : centers.has('spleen') ? 'Splenic'
      : centers.has('heart') ? (linked('heart', 'throat') ? 'Ego manifested' : 'Ego projected')
      : centers.has('g') && linked('g', 'throat') ? 'Self-projected' : type === 'Reflector' ? 'Lunar' : 'Mental (none inside)';
    const pSun = pers[0], dSun = des[0], profile = `${pSun.line}/${dSun.line}`;
    const angle = profile === '4/1' ? 'Juxtaposition' : ['5/1', '5/2', '6/2', '6/3'].includes(profile) ? 'Left angle' : 'Right angle';
    const def = ['No definition', 'Single definition', 'Split definition', 'Triple split', 'Quadruple split'][groups.length] || `${groups.length} groups`;
    const cusp = [...pers, ...des].filter((a) => a.edge < (a.k === 'node' || a.k === 'snode' ? 8 : a.k === 'moon' ? 4 : 3));
    return { birth, design, pers, des, active, defined, centers, type, authority, profile, angle, def, cross: [pers[0].gate, pers[1].gate, des[0].gate, des[1].gate], cusp };
  }

  /* ── the drawing ── */
  const POS = { head: [160, 40], ajna: [160, 108], throat: [160, 178], g: [160, 250], heart: [222, 274], spleen: [58, 322], sp: [262, 322], sacral: [160, 332], root: [160, 404] };
  function shape(k, on) {
    const [x, y] = POS[k], cls = `dc-c ${on ? 'on' : ''}`;
    const tri = (pts) => `<polygon class="${cls}" points="${pts.map((p) => p.join(',')).join(' ')}"/>`;
    if (k === 'head') return tri([[x, y - 24], [x + 26, y + 20], [x - 26, y + 20]]);
    if (k === 'ajna') return tri([[x - 26, y - 20], [x + 26, y - 20], [x, y + 24]]);
    if (k === 'g') return `<polygon class="${cls}" points="${x},${y - 28} ${x + 28},${y} ${x},${y + 28} ${x - 28},${y}"/>`;
    if (k === 'heart') return tri([[x - 14, y + 12], [x + 16, y - 16], [x + 16, y + 14]]);
    if (k === 'spleen') return tri([[x - 22, y - 28], [x + 26, y], [x - 22, y + 28]]);
    if (k === 'sp') return tri([[x + 22, y - 28], [x - 26, y], [x + 22, y + 28]]);
    const s = k === 'throat' ? 22 : 24;
    return `<rect class="${cls}" x="${x - s}" y="${y - s}" width="${s * 2}" height="${s * 2}" rx="5"/>`;
  }
  function svg(c) {
    const pairs = {};
    CHANNELS.forEach((ch) => { const k = [CENTER_OF[ch[0]], CENTER_OF[ch[1]]].sort().join('-'); (pairs[k] = pairs[k] || []).push(ch); });
    const col = (g) => { const a = c.active[g] || ''; return a.includes('p') && a.includes('d') ? 'both' : a.includes('p') ? 'p' : a.includes('d') ? 'd' : ''; };
    let lines = '', labels = '';
    Object.values(pairs).forEach((list) => list.forEach((ch, i) => {
      const [ga, gb] = ch, [x1, y1] = POS[CENTER_OF[ga]], [x2, y2] = POS[CENTER_OF[gb]];
      const len = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / len, ny = (x2 - x1) / len, off = (i - (list.length - 1) / 2) * 7;
      const ax = x1 + nx * off, ay = y1 + ny * off, bx = x2 + nx * off, by = y2 + ny * off, mx = (ax + bx) / 2, my = (ay + by) / 2;
      const seg = (sx, sy, ex, ey, g) => { const k = col(g); if (k === 'both') return `<line class="dc-l p" x1="${sx + nx * 1.4}" y1="${sy + ny * 1.4}" x2="${ex + nx * 1.4}" y2="${ey + ny * 1.4}"/><line class="dc-l d" x1="${sx - nx * 1.4}" y1="${sy - ny * 1.4}" x2="${ex - nx * 1.4}" y2="${ey - ny * 1.4}"/>`; return `<line class="dc-l ${k || 'off'}" x1="${sx}" y1="${sy}" x2="${ex}" y2="${ey}"><title>Gate ${g}</title></line>`; };
      lines += seg(ax, ay, mx, my, ga) + seg(mx, my, bx, by, gb);
      [[ga, ax, ay, bx, by], [gb, bx, by, ax, ay]].forEach(([g, sx, sy, ex, ey]) => { if (!c.active[g]) return; const f = 34 / len; labels += `<text class="dc-g" x="${sx + (ex - sx) * f}" y="${sy + (ey - sy) * f + 3}">${g}</text>`; });
    }));
    const shapes = Object.keys(POS).map((k) => shape(k, c.centers.has(k))).join('');
    return `<svg class="dc-svg" viewBox="0 0 320 440" role="img" aria-label="Chart: ${c.centers.size} of 9 centers defined, ${c.defined.length} channels">${lines}${shapes}${labels}</svg>`;
  }

  /* ── page ── */
  const D = { edit: false };
  const zones = () => { try { return Intl.supportedValuesOf('timeZone'); } catch { return ['UTC']; } };
  const hereTz = () => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'; } catch { return 'UTC'; } };
  const fmtWhen = (t, tz) => { try { return t.toLocaleString(undefined, { timeZone: tz, dateStyle: 'medium', timeStyle: 'short' }); } catch { return t.toISOString(); } };
  function form(d) {
    const tz = (d && d.tz) || hereTz();
    return `<section class="card"><div class="card-h"><h2>${d ? 'Change your birth details' : 'Your birth details'}</h2><span class="muted small">Kept on this device only</span></div>
      <form data-submit="dc-save" class="form-grid">
        <label class="field" for="dc-name"><span>Chart name (optional)</span><input id="dc-name" name="name" maxlength="40" value="${esc((d && d.name) || '')}" placeholder="Me"></label>
        <label class="field" for="dc-date"><span>Date of birth</span><input id="dc-date" name="date" type="date" required min="1900-01-01" max="2099-12-31" value="${esc((d && d.date) || '')}"></label>
        <label class="field" for="dc-time"><span>Time of birth, as on your birth record</span><input id="dc-time" name="time" type="time" value="${esc((d && d.time) || '')}"></label>
        <label class="field" for="dc-tz"><span>Time zone where you were born</span><select id="dc-tz" name="tz">${zones().map((z) => `<option ${z === tz ? 'selected' : ''}>${esc(z)}</option>`).join('')}</select><small class="su-why">Pick the nearest city in the same zone. Past daylight-saving time is applied automatically.</small></label>
        <label class="field" for="dc-place"><span>Birthplace (optional)</span><input id="dc-place" name="place" maxlength="60" value="${esc((d && d.place) || '')}" placeholder="City, country"><small class="su-why">A label for you. Myo doesn’t look it up.</small></label>
        <label class="dc-unk"><input type="checkbox" name="unk" ${d && d.unknown ? 'checked' : ''}> I don’t know my birth time</label>
        <div class="form-end"><button class="btn">${d ? 'Update chart' : 'Draw my chart'}</button>${d ? '<button type="button" class="btn ghost" data-act="dc-cancel">Cancel</button>' : ''}</div></form>
      <p class="fine">The exact time matters: the Moon moves through a gate in about ten hours, and the line can change in under two. Without a time, Myo uses noon and marks what could differ.</p></section>`;
  }
  function honest() {
    return `<section class="card dc-honest" role="note"><div class="card-h"><h2>What this is, honestly</h2>${pill('muted', 'Reflection, not science')}</div>
      <p class="small">Human Design was created in 1987. It combines astrology (where the Sun, Moon and planets were at your birth and about 88 days before), the I Ching’s 64 hexagrams, the Kabbalah tree of life and the chakra system. It has not been tested in scientific studies, and there is no evidence it predicts personality, health or success.</p>
      <ul class="small"><li>Use it as a prompt to reflect on how you make decisions and use your energy, the way people use a personality quiz.</li><li>Myo leaves out the system’s claims about organs and health, and never uses your chart in scores, plans, insights or Myo AI.</li><li>Don’t use it for medical, money, relationship or work decisions on its own.</li></ul>
      <p class="fine">The positions are real astronomy: the Sun, Moon, lunar nodes and planets at your birth, within about 2.5 arcminutes of NASA JPL’s ephemeris. The meanings layered on top are the system’s, summarised in Myo’s own words.</p></section>`;
  }
  function table(c, which) {
    const A = which === 'p' ? c.pers : c.des;
    return `<table class="tbl dc-tbl"><thead><tr><th>Body</th><th class="num">Gate.line</th><th>Hexagram</th><th>Center</th></tr></thead><tbody>${A.map((a) => `<tr><td>${esc(a.n)}</td><td class="num"><b>${a.gate}.${a.line}</b>${c.cusp.includes(a) ? ' <span class="chip" title="Within a few arcminutes of the next line">near a line edge</span>' : ''}</td><td>${esc(HEX[a.gate])}</td><td>${esc(CENTERS[CENTER_OF[a.gate]][0])}</td></tr>`).join('')}</tbody></table>`;
  }
  function result(d) {
    let c; try { c = chart(d); } catch (e) { return `<section class="card"><p class="acct-err">Couldn’t draw the chart: ${esc(e.message || e)}</p></section>`; }
    const T = TYPES[c.type], open = Object.keys(CENTERS).filter((k) => !c.centers.has(k));
    const timeNote = d.unknown ? '<div class="banner warn" role="note"><strong>No birth time.</strong> Noon was used. Your Moon, and any position marked “near a line edge”, could differ; type and authority may differ too if a channel depends on the Moon.</div>' : '';
    return `${timeNote}<section class="card dc-sum"><div class="card-h"><h2>${esc(d.name || 'Your chart')}</h2><span class="muted small">${esc(fmtWhen(c.birth, d.tz))}${d.place ? ` · ${esc(d.place)}` : ''}</span></div>
        <dl class="dc-dl"><div><dt>Type</dt><dd>${esc(c.type)}</dd></div><div><dt>Strategy</dt><dd>${esc(T[0])}</dd></div><div><dt>Authority</dt><dd>${esc(c.authority)}</dd></div><div><dt>Profile</dt><dd>${esc(c.profile)} <span class="muted small">${esc(LINES[c.pers[0].line])} / ${esc(LINES[c.des[0].line])}</span></dd></div><div><dt>Definition</dt><dd>${esc(c.def)}</dd></div><div><dt>Incarnation cross</dt><dd>${esc(c.angle)} · ${c.cross[0]}/${c.cross[1]} | ${c.cross[2]}/${c.cross[3]}</dd></div></dl>
        <p class="small">${esc(T[3])}</p>
        <p class="small"><b>Decide by:</b> ${esc(AUTH[c.authority])} <b>Signs you’re on track:</b> ${esc(T[1])}. <b>Signs you’re not:</b> ${esc(T[2])}.</p></section>
      <div class="grid g-2 dc-grid"><section class="card"><div class="card-h"><h2>Your chart</h2><span class="dc-key small"><i class="p"></i>Birth (personality) <i class="d"></i>Design, 88° before</span></div>${svg(c)}
          <p class="fine">Filled shapes are defined centers; lines are channels, drawn where a gate is active. Design moment: ${esc(fmtWhen(c.design, d.tz))}.</p></section>
        <section class="card"><div class="card-h"><h2>Centers</h2><span class="muted small">${c.centers.size} defined, ${open.length} open</span></div>
          <ul class="dc-centers">${Object.entries(CENTERS).map(([k, [n, , m]]) => `<li class="${c.centers.has(k) ? 'on' : ''}"><b>${esc(n)}</b> ${pill(c.centers.has(k) ? 'good' : 'muted', c.centers.has(k) ? 'Defined' : 'Open')}<span class="small muted block">${esc(m)}. ${c.centers.has(k) ? 'In the system, a consistent way you work.' : 'In the system, where you take in and amplify others.'}</span></li>`).join('')}</ul>
          ${c.defined.length ? `<h3 class="dc-h3">Channels</h3><ul class="dc-ch">${c.defined.map(([a, b, n]) => `<li><b class="num">${a}–${b}</b> ${esc(n)}</li>`).join('')}</ul>` : '<p class="small muted">No defined channels.</p>'}</section></div>
      <div class="grid g-2"><section class="card"><div class="card-h"><h2>Birth (personality)</h2><span class="muted small">Conscious, in the system</span></div>${table(c, 'p')}</section>
        <section class="card"><div class="card-h"><h2>Design</h2><span class="muted small">Unconscious, in the system</span></div>${table(c, 'd')}</section></div>
      <div class="row"><button class="btn ghost sm" data-act="dc-edit">Change birth details</button><button class="link small" data-act="dc-del">Delete my chart from this device</button></div>`;
  }
  OS.register('design', {
    title: 'Design chart', icon: 'model',
    render() {
      const d = read();
      return `${OS.ui.head('Self-discovery', 'Design chart', 'A Human Design–style chart from your birth date, time and place: your type, strategy, authority and profile. For reflection, not health.')}
        ${!d || D.edit ? form(d) : result(d)}${honest()}`;
    }
  });
  OS.act('dc-save', (f) => {
    const E = f.elements, date = E.date.value, unk = E.unk.checked, time = unk ? '12:00' : E.time.value;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) { OS.toast('Enter your date of birth'); return; }
    if (!unk && !time) { OS.toast('Enter your birth time, or tick “I don’t know my birth time”'); return; }
    const y = +date.slice(0, 4); if (y < 1900 || y > 2099) { OS.toast('Myo draws charts for births from 1900 to 2099'); return; }
    write({ name: E.name.value.trim().slice(0, 40), date, time, tz: E.tz.value, place: E.place.value.trim().slice(0, 60), unknown: unk, at: new Date().toISOString() });
    D.edit = false; OS.render(); OS.toast('Chart drawn. It stays on this device.');
  });
  OS.act('dc-edit', () => { D.edit = true; OS.render(); });
  OS.act('dc-cancel', () => { D.edit = false; OS.render(); });
  OS.act('dc-del', () => { write(null); D.edit = false; OS.render(); OS.toast('Your chart and birth details were deleted from this device'); });
  OS.design = { read, chart, gateOf, WHEEL, CENTERS, CHANNELS };
})();
