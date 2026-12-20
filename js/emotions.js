/* ═══ MYO — EMOTIONS: understand an emotion as it happens, notice your patterns, and steer what you do next ═══
   Families · five widely studied emotion families (enjoyment, sadness, fear, anger, disgust): what each usually signals,
              what tends to help and what to watch for, in Myo's own words. Research also finds many more blended
              categories (Cowen and Keltner 2017), so the log takes your own word too.
   Log      · one emotional episode at a time: what set it off, the feeling and how strong, where you felt it, what you did
              and whether it helped. Kept on this device only (localStorage "myo-emotions"): never synced, never sent to
              Myo AI.
   Patterns · over 30 days: which families come up, how strong, what helped, common triggers and times of day
   Steer it · methods with evidence behind them: naming the feeling, rethinking the situation, changing the situation or
              your focus, calming the body, talking it through; and when to get help
   Self-awareness, not diagnosis or therapy. */
(function () {
  'use strict';
  const { esc, pill, dayKey } = OS;
  const KEY = 'myo-emotions';
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || 'null') || { log: [] }; } catch { return { log: [] }; } };
  const write = (d) => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { OS.toast('This browser couldn’t save.'); } };
  const E = { tab: 'now', fam: null };
  const FAM = [
    ['enjoyment', 'Enjoyment', '#e0a321', 'Something good: pleasure, connection, achievement, relief, wonder.', 'Notice what caused it, savour it, share it.', 'Chasing it in ways that cost you later.'],
    ['sadness', 'Sadness', '#4f7fd1', 'A loss: of a person, a hope, your health or a role.', 'Let it run its course, rest, reach out and accept comfort.', 'Shutting people out for weeks, or sadness that doesn’t lift.'],
    ['fear', 'Fear', '#8b5bd6', 'A threat, real or imagined, now or ahead.', 'Check how real and how likely it is, prepare, act on what you can control.', 'Avoiding more and more of your life.'],
    ['anger', 'Anger', '#d0453f', 'Something in your way, or something unfair.', 'Name the problem, ask for what you need, set a clear limit.', 'Attacking, holding grudges, or saying what you can’t take back.'],
    ['disgust', 'Disgust', '#3f9c6d', 'Something to reject: spoiled, harmful, or morally wrong.', 'Step back and protect yourself or others.', 'Turning it into contempt for people.'],
    ['mixed', 'Mixed or other', '#7a8699', 'Many feelings blend: awe, nostalgia, shame, pride, confusion.', 'Name it in your own words; that alone helps.', 'Forcing it into one box.']
  ];
  const famOf = (k) => FAM.find((f) => f[0] === k) || FAM[5];
  const BODY = ['Chest', 'Stomach', 'Throat', 'Face', 'Jaw', 'Shoulders', 'Hands', 'Whole body'];
  const SRC = [['Putting feelings into words: affect labeling disrupts amygdala activity', 17576282, 'Lieberman 2007'], ['Two emotion regulation processes: reappraisal and suppression', 12916575, 'Gross 2003'],
    ['Dealing with feeling: a meta-analysis of emotion regulation strategies', 22582737, 'Webb 2012'], ['Self-report captures 27 distinct categories of emotion', 28874542, 'Cowen 2017']];
  const cite = (i) => `<a href="https://pubmed.ncbi.nlm.nih.gov/${SRC[i][1]}/" target="_blank" rel="noopener noreferrer">${esc(SRC[i][2])}</a>`;

  function now() {
    const nowISO = (() => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 16); })();
    return `<section class="card"><div class="card-h"><h2>What’s happening?</h2>${pill('muted', 'On this device only')}</div>
      <p class="small">An emotion runs like a short story: something sets it off, you feel it in your body and mind, then you do something. Catching each part makes the next one easier to choose.</p>
      <form data-submit="emo-save" class="form-grid emo-form">
        <label class="field" for="emo-trig"><span>1 · What set it off?</span><input id="emo-trig" name="trig" maxlength="120" placeholder="e.g. a message from work, a late train" required></label>
        <fieldset class="emo-fams"><legend>2 · Which feeling is closest?</legend>${FAM.map(([k, n, c]) => `<label class="emo-f"><input type="radio" name="fam" value="${k}" ${E.fam === k ? 'checked' : ''} required><span style="--c:${c}">${esc(n)}</span></label>`).join('')}</fieldset>
        <label class="field" for="emo-word"><span>In your own word (optional)</span><input id="emo-word" name="word" maxlength="30" placeholder="e.g. irritated, dread, proud"></label>
        <label class="field" for="emo-int"><span>How strong, 1 to 10</span><input id="emo-int" name="int" type="range" min="1" max="10" value="5"></label>
        <fieldset class="emo-body"><legend>Where do you feel it? (optional)</legend>${BODY.map((b) => `<label><input type="checkbox" name="body" value="${b}"> ${b}</label>`).join('')}</fieldset>
        <label class="field" for="emo-resp"><span>3 · What did you do, or what do you feel like doing?</span><input id="emo-resp" name="resp" maxlength="120"></label>
        <label class="field" for="emo-help"><span>Did it help?</span><select id="emo-help" name="help"><option value="">Not yet / not sure</option><option value="yes">Yes</option><option value="some">Somewhat</option><option value="no">No</option></select></label>
        <label class="field" for="emo-at"><span>When</span><input id="emo-at" name="at" type="datetime-local" value="${nowISO}" max="${nowISO}"></label>
        <div class="form-end"><button class="btn">Save</button></div></form>
      <p class="fine">If you’re thinking about harming yourself, or feel unsafe, call your local emergency number now; in the US, call or text 988. <a href="#mind">Mind</a> has support and self-checks.</p></section>`;
  }

  function families() {
    return `<section class="card"><div class="card-h"><h2>Five emotion families</h2><span class="muted small">What each usually tells you</span></div>
      <div class="emo-grid">${FAM.map(([k, n, c, sig, help, watch]) => `<article class="emo-card" style="--c:${c}"><h3>${esc(n)}</h3><p class="small"><b>Signals:</b> ${esc(sig)}</p><p class="small"><b>Helps:</b> ${esc(help)}</p><p class="small"><b>Watch for:</b> ${esc(watch)}</p></article>`).join('')}</div>
      <p class="fine">Scientists still debate how many emotions there are. These five families are widely studied; one large study found 27 distinct categories that blend into each other (${cite(3)}). Emotions aren’t good or bad: each carries information, and what you do with it is the part you can steer. Explore further: <a href="https://atlasofemotions.org/" target="_blank" rel="noopener noreferrer">Atlas of Emotions ↗</a>, Paul and Eve Ekman’s interactive map, and Google and UC Berkeley’s <a href="https://artsexperiments.withgoogle.com/art-emotions-map/" target="_blank" rel="noopener noreferrer">Art Emotions Map ↗</a> of 25 feelings people found in art.</p></section>`;
  }

  function patterns() {
    const since = dayKey(new Date(Date.now() - 30 * 864e5)), L = read().log.filter((x) => x.d >= since);
    if (L.length < 3) return `<section class="card"><div class="card-h"><h2>Your patterns</h2></div><p class="small muted">Log three or more moments to see your patterns. ${L.length ? `${L.length} so far this month.` : ''}</p></section>`;
    const by = FAM.map(([k, n, c]) => { const x = L.filter((e) => e.fam === k); return { k, n, c, count: x.length, avg: x.length ? x.reduce((a, e) => a + e.int, 0) / x.length : 0 }; }).filter((x) => x.count);
    const max = Math.max(...by.map((x) => x.count)), rated = L.filter((e) => e.help), helped = rated.filter((e) => e.help === 'yes' || e.help === 'some').length;
    const STOP = new Set('a an the to of and or in on at for with from my me i was is it this that be by about after before when then got get just'.split(' '));
    const words = {}; L.forEach((e) => String(e.trig || '').toLowerCase().split(/[^a-z']+/).filter((w) => w.length > 2 && !STOP.has(w)).forEach((w) => { words[w] = (words[w] || 0) + 1; }));
    const top = Object.entries(words).filter(([, n]) => n > 1).sort((a, b) => b[1] - a[1]).slice(0, 6);
    const tod = { Morning: 0, Afternoon: 0, Evening: 0, Night: 0 }; L.forEach((e) => { const h = +String(e.at || '').slice(11, 13); tod[h >= 5 && h < 12 ? 'Morning' : h >= 12 && h < 17 ? 'Afternoon' : h >= 17 && h < 22 ? 'Evening' : 'Night']++; });
    const worked = L.filter((e) => e.help === 'yes' && e.resp).slice(-3).reverse();
    return `<section class="card"><div class="card-h"><h2>Your patterns</h2><span class="muted small">${L.length} moments in 30 days</span></div>
      <ul class="emo-bars">${by.map((x) => `<li><span>${esc(x.n)}</span><span class="emo-bar"><i style="width:${(x.count / max) * 100}%;background:${x.c}"></i></span><b class="num">${x.count}</b><span class="small muted">avg ${x.avg.toFixed(1)}/10</span></li>`).join('')}</ul>
      <p class="small">${rated.length ? `What you did helped in ${helped} of ${rated.length} moments you rated.` : 'Rate whether what you did helped, to see which responses work for you.'} Most often: ${esc(Object.entries(tod).sort((a, b) => b[1] - a[1])[0][0].toLowerCase())}.</p>
      ${top.length ? `<p class="small"><b>Words that keep coming up in what set it off:</b> ${top.map(([w, n]) => `${esc(w)} (${n})`).join(', ')}</p>` : ''}
      ${worked.length ? `<p class="small"><b>Responses that helped:</b> ${worked.map((e) => `“${esc(e.resp)}”`).join('; ')}</p>` : ''}
      <ul class="aft-list small emo-log">${L.slice().reverse().slice(0, 8).map((e) => `<li><b style="color:${famOf(e.fam)[2]}">${esc(e.word || famOf(e.fam)[1])}</b> ${e.int}/10 · ${esc(String(e.at || '').replace('T', ' '))} · ${esc(e.trig)}${e.help ? ` · helped: ${esc(e.help === 'some' ? 'somewhat' : e.help)}` : ''}</li>`).join('')}</ul>
      <p class="row"><button class="link small" data-act="emo-clear-ask">Delete my emotion log</button></p>${E.confirm ? '<div class="confirm" role="group" aria-label="Delete the log"><p><b>Delete every moment you logged?</b> It can’t be undone.</p><div class="row"><button class="btn danger" data-act="emo-clear">Delete</button><button class="btn ghost" data-act="emo-clear-cancel">Keep</button></div></div>' : ''}</section>`;
  }

  function steer() {
    const S = [
      ['Name it', `Put the feeling into words, even just to yourself: in brain scans, naming a feeling calmed the brain’s alarm centre (${cite(0)}).`],
      ['Rethink it', `Look at the situation another way: what else could explain it, what would you tell a friend, how much will it matter in a month? People who rethink situations more often report more positive feeling and well-being than people who bottle feelings up (${cite(1)}).`],
      ['Change the situation or your focus', `Step away, change what you can, or turn your attention to something else for a while. In a large meta-analysis, rethinking a situation shifted emotions reliably, while hiding a feeling changed what showed more than what was felt (${cite(2)}).`],
      ['Calm the body', 'Slow your breathing to about six breaths a minute for a few minutes, walk, or loosen your jaw and shoulders. <a href="#practice">Mind-body practice</a> has guided breathing.'],
      ['Talk it through', 'Tell someone you trust what happened and what you felt. Saying it out loud often makes the next step clearer.'],
      ['Get help when it’s too much', 'If a feeling won’t lift for two weeks or more, gets in the way of daily life, or you think about harming yourself, talk to a doctor or counsellor. In an emergency, call your local emergency number; in the US, call or text 988.']
    ];
    return `<section class="card"><div class="card-h"><h2>Steer what happens next</h2></div><ol class="gov-rules">${S.map(([t, d]) => `<li><b>${esc(t)}</b><span class="small muted block">${d}</span></li>`).join('')}</ol>
      <p class="fine">Sources: ${SRC.map((x, i) => cite(i)).join(', ')}. More for your mind: <a href="#mind">Mind</a> (check-ins and self-checks), <a href="#mindset">Mindset training</a>, <a href="#neuro">Brain chemistry</a>.</p></section>`;
  }

  OS.register('emotions', {
    title: 'Emotions', icon: 'mind',
    render() {
      const TABS = [['now', 'Log a moment'], ['patterns', 'Your patterns'], ['learn', 'Families and methods']];
      const body = E.tab === 'patterns' ? patterns() : E.tab === 'learn' ? families() + steer() : now() + steer();
      return `${OS.ui.head('Life · mind', 'Emotions', 'Understand an emotion as it happens, see your own patterns over time, and steer what you do next. Your log stays on this device.')}
        <div class="seg kt-tabs" role="tablist" aria-label="Emotions">${TABS.map(([k, l]) => `<button role="tab" class="${E.tab === k ? 'on' : ''}" aria-selected="${E.tab === k}" data-act="emo-tab" data-t="${k}">${l}</button>`).join('')}</div>
        <div class="aft">${body}</div>
        <p class="fine">For self-awareness, not diagnosis or therapy. Your log is never synced and never sent to Myo AI.</p>`;
    }
  });
  OS.act('emo-tab', (el) => { E.tab = el.dataset.t; E.confirm = false; OS.render(); });
  OS.act('emo-save', (f) => {
    const X = f.elements, fam = (f.querySelector('input[name=fam]:checked') || {}).value;
    if (!fam) { OS.toast('Pick the feeling that’s closest'); return; }
    const at = X.at.value || new Date().toISOString().slice(0, 16), e = { at, d: at.slice(0, 10), trig: X.trig.value.trim().slice(0, 120), fam, word: X.word.value.trim().slice(0, 30), int: Math.max(1, Math.min(10, +X.int.value || 5)),
      body: [...f.querySelectorAll('input[name=body]:checked')].map((x) => x.value), resp: X.resp.value.trim().slice(0, 120), help: X.help.value };
    const d = read(); d.log = d.log.concat([e]).slice(-1000); write(d);
    E.fam = null; OS.render();
    const n = d.log.filter((x) => x.fam === fam && x.d >= dayKey(new Date(Date.now() - 30 * 864e5))).length;
    OS.toast(`Saved on this device. ${n > 1 ? `${famOf(fam)[1]} ${n} times in 30 days.` : 'Naming it is the first step.'}`);
  });
  OS.act('emo-clear-ask', () => { E.confirm = true; OS.render(); });
  OS.act('emo-clear-cancel', () => { E.confirm = false; OS.render(); });
  OS.act('emo-clear', () => { write({ log: [] }); E.confirm = false; OS.render(); OS.toast('Your emotion log was deleted from this device'); });
  OS.emotions = { read, FAM };
})();
