/* ═══ MYO — YOUR DATA RIGHTS: download a copy, restore from a copy, delete everything ═══
   Download: a JSON file of everything Myo stores for the member (photos and scans stay in IndexedDB and
   are not in it). Restore: accepts that file, or a raw state, after a check and a confirmation.
   Delete: this device (state, settings, photos, scans) and, when signed in, the Myo account through the
   delete_my_account() database function, which cascades to every member table. Two steps, no undo. */
(function () {
  'use strict';
  const { esc, icon } = OS;
  let step = null, pending = null, msg = '', busy = false;
  const LS_PREFIX = /^(myo|myokinetics)/, KEEP = new Set(['myo-look']);
  const IDB = ['mk-imaging', 'mk-scan', 'myo-skin', 'myo-backup'];
  // smaller stores with no reader of their own, copied as they are: the end-of-life plan, learning progress and page notes
  const MORE = ['eol-plan', 'academy', 'aibio', 'brainai', 'biocompute', 'doctor-mode', 'explorer', 'silent', 'control', 'rig', 'unload', 'world', 'fatigue', 'careplan', 'careflow'];
  const rawStore = (k) => { try { return JSON.parse(localStorage.getItem(`myo-${k}`)); } catch { return null; } };

  function exportJSON() {
    const u = OS.auth && OS.auth.user;
    return JSON.stringify({
      app: 'Myo', format: 'myo-export', formatVersion: 1, version: OS.VERSION, exportedAt: new Date().toISOString(),
      account: u ? { id: u.id, email: u.email || null } : null,
      note: 'Everything Myo stores for you. Progress photos and imaging scans stay in your browser and are not in this file.',
      state: OS.state,
      mind: OS.mind ? OS.mind.read() : null,
      areas: OS.areas ? OS.areas.read() : null,
      dna: OS.dna ? OS.dna.read() : null,
      start: window.MyoOnboard ? window.MyoOnboard.read() : null,
      neuro: OS.neuro ? OS.neuro.read() : null,
      market: OS.market ? OS.market.read() : null,
      compass: OS.compass ? OS.compass.read() : null,
      secretary: OS.secretary ? OS.secretary.read() : null,
      practice: OS.practice ? OS.practice.read() : null,
      beta: OS.beta ? OS.beta.read() : null,
      brainrec: OS.brainrec ? OS.brainrec.read() : null,
      moveanat: OS.moveanat ? OS.moveanat.read() : null,
      mindset: OS.mindset ? OS.mindset.read() : null,
      engine: OS.engine ? OS.engine.read() : null,
      gut: OS.gut ? OS.gut.read() : null,
      eatout: OS.eatout ? OS.eatout.read() : null,
      glp: OS.glp ? OS.glp.read() : null,
      wbscan: OS.wbscan ? OS.wbscan.read() : null,
      watch: OS.watch ? OS.watch.read() : null,
      fhirlink: OS.adopt ? OS.adopt.read() : null,
      office: OS.office ? OS.office.read() : null,
      partners: OS.partners ? OS.partners.read() : null,
      consult: OS.consult ? OS.consult.read() : null,
      techlab: OS.techlab ? OS.techlab.read() : null,
      twinsec: OS.twinsec ? OS.twinsec.read() : null,
      design: OS.design ? OS.design.read() : null,
      afterdeath: OS.afterdeath ? OS.afterdeath.read() : null,
      biomech: OS.biomech ? OS.biomech.read() : null,
      emotions: OS.emotions ? OS.emotions.read() : null,
      metab: OS.metab ? OS.metab.read() : null,
      breathlab: OS.breathlab ? OS.breathlab.read() : null,
      twinlive: OS.twinlive ? OS.twinlive.read() : null,
      liftcoach: OS.liftcoach ? OS.liftcoach.read() : null,
      cnslab: OS.cns ? OS.cns.read() : null,
      pemf: OS.pemf ? OS.pemf.read() : null,
      tdcs: OS.tdcs ? OS.tdcs.read() : null,
      prodscan: OS.prodscan ? OS.prodscan.read() : null,
      efficacy: OS.efficacy && !OS.efficacy.demoOn() && OS.efficacy.read().items.length ? OS.efficacy.read() : null,
      more: Object.fromEntries(MORE.map((k) => [k, rawStore(k)]).filter(([, v]) => v != null))
    }, null, 2);
  }
  async function download() {
    const json = exportJSON(), name = `myo-data-${OS.dayKey()}.json`, dl = OS.caps && OS.caps.downloads;
    if (dl) { try { await dl.save({ filename: name, data: json }); if (OS.backup) OS.backup.note(); OS.toast('Saved your data file'); } catch { /* declined */ } return; }
    const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
    const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    if (OS.backup) OS.backup.note(); OS.toast('Downloaded your data file');
  }
  // a file is accepted only if it looks like Myo state
  function parse(text) {
    let j; try { j = JSON.parse(text); } catch { throw new Error("That file isn't valid JSON."); }
    const st = j && j.format === 'myo-export' ? j.state : j;
    const ok = st && st.v === 4 && Array.isArray(st.markers) && st.profile && st.training && st.nutrition && st.life;
    if (!ok) throw new Error("That file isn't a Myo data file.");
    const part = (k) => (j && j.format === 'myo-export' && j[k] && typeof j[k] === 'object' ? j[k] : null);
    return { design: part('design'), afterdeath: part('afterdeath'), biomech: part('biomech'), emotions: part('emotions'), more: part('more'), state: st, at: j.exportedAt || st._savedAt || null, mind: j && j.format === 'myo-export' && j.mind && typeof j.mind === 'object' ? j.mind : null, areas: j && j.format === 'myo-export' && j.areas && typeof j.areas === 'object' ? j.areas : null, start: j && j.format === 'myo-export' && j.start && typeof j.start === 'object' ? j.start : null, neuro: j && j.format === 'myo-export' && j.neuro && typeof j.neuro === 'object' ? j.neuro : null, market: j && j.format === 'myo-export' && j.market && typeof j.market === 'object' ? j.market : null, compass: j && j.format === 'myo-export' && j.compass && typeof j.compass === 'object' ? j.compass : null, secretary: j && j.format === 'myo-export' && j.secretary && typeof j.secretary === 'object' ? j.secretary : null, practice: j && j.format === 'myo-export' && j.practice && typeof j.practice === 'object' ? j.practice : null, beta: j && j.format === 'myo-export' && j.beta && typeof j.beta === 'object' ? j.beta : null, brainrec: j && j.format === 'myo-export' && j.brainrec && typeof j.brainrec === 'object' ? j.brainrec : null, moveanat: j && j.format === 'myo-export' && j.moveanat && typeof j.moveanat === 'object' ? j.moveanat : null, mindset: j && j.format === 'myo-export' && j.mindset && typeof j.mindset === 'object' ? j.mindset : null, engine: j && j.format === 'myo-export' && j.engine && typeof j.engine === 'object' ? j.engine : null, gut: j && j.format === 'myo-export' && j.gut && typeof j.gut === 'object' ? j.gut : null, eatout: j && j.format === 'myo-export' && j.eatout && typeof j.eatout === 'object' ? j.eatout : null, glp: j && j.format === 'myo-export' && j.glp && typeof j.glp === 'object' ? j.glp : null, wbscan: j && j.format === 'myo-export' && j.wbscan && typeof j.wbscan === 'object' ? j.wbscan : null, watch: j && j.format === 'myo-export' && j.watch && typeof j.watch === 'object' ? j.watch : null, fhirlink: j && j.format === 'myo-export' && j.fhirlink && typeof j.fhirlink === 'object' ? j.fhirlink : null, office: j && j.format === 'myo-export' && j.office && typeof j.office === 'object' ? j.office : null, partners: j && j.format === 'myo-export' && j.partners && typeof j.partners === 'object' ? j.partners : null, consult: j && j.format === 'myo-export' && j.consult && typeof j.consult === 'object' ? j.consult : null, techlab: j && j.format === 'myo-export' && j.techlab && typeof j.techlab === 'object' ? j.techlab : null, twinsec: j && j.format === 'myo-export' && j.twinsec && typeof j.twinsec === 'object' ? j.twinsec : null, metab: j && j.format === 'myo-export' && j.metab && typeof j.metab === 'object' ? j.metab : null, breathlab: j && j.format === 'myo-export' && j.breathlab && typeof j.breathlab === 'object' ? j.breathlab : null, twinlive: j && j.format === 'myo-export' && j.twinlive && typeof j.twinlive === 'object' ? j.twinlive : null, liftcoach: j && j.format === 'myo-export' && j.liftcoach && typeof j.liftcoach === 'object' ? j.liftcoach : null, cnslab: j && j.format === 'myo-export' && j.cnslab && typeof j.cnslab === 'object' ? j.cnslab : null, pemf: j && j.format === 'myo-export' && j.pemf && typeof j.pemf === 'object' ? j.pemf : null, efficacy: j && j.format === 'myo-export' && j.efficacy && typeof j.efficacy === 'object' ? j.efficacy : null, prodscan: j && j.format === 'myo-export' && j.prodscan && typeof j.prodscan === 'object' ? j.prodscan : null, tdcs: j && j.format === 'myo-export' && j.tdcs && typeof j.tdcs === 'object' ? j.tdcs : null, dna: j && j.format === 'myo-export' && j.dna && typeof j.dna === 'object' && j.dna.g ? j.dna : null };
  }

  function card(s) {
    const signed = !!(OS.auth && OS.auth.user);
    let confirm = '';
    if (step === 'restore' && pending) {
      const n = pending.state.markers.filter(OS.hasValue).length;
      confirm = `<div class="confirm" role="group" aria-label="Restore from file"><p><b>Replace your data with this file?</b> It holds ${n} lab result${n === 1 ? '' : 's'}${pending.at ? `, saved ${esc(new Date(pending.at).toLocaleDateString())}` : ''}. Everything Myo stores now is replaced${signed ? ', here and in your Myo account' : ''}.</p>
        <div class="row"><button class="btn" data-act="rights-restore-go">Replace with the file</button><button class="btn ghost" data-act="rights-cancel">Cancel</button></div></div>`;
    } else if (step === 'delete') {
      confirm = `<div class="confirm danger-zone" role="group" aria-label="Delete everything"><p><b>Delete everything?</b> This removes your data, settings, progress photos and scans from this browser${signed ? ', and deletes your Myo account with its cloud copy, wearable connections and Ingest API keys' : ''}. You can't undo it. Download a copy first if you might want it.</p>${OS.backup && OS.backup.read().folder ? '<p>Copies already saved in your backup folder stay there. Delete them yourself if you don\'t want them.</p>' : ''}${OS.ptbiz && OS.ptbiz.has() ? '<p><b>This also deletes your Trainer business records.</b> They aren\'t in your data download. <a href="#ptbiz">Make a trainer backup first</a>, on its Setup tab.</p>' : ''}${OS.evlab && OS.evlab.has() ? '<p><b>This also deletes your Evidence lab studies.</b> They aren\'t in your data download. <a href="#evlab">Save each study file first</a>, on its Plan tab.</p>' : ''}
        <div class="row"><button class="btn danger" data-act="rights-delete-go" ${busy ? 'disabled' : ''}>${busy ? 'Deleting…' : signed ? 'Delete my account and data' : 'Delete my data'}</button><button class="btn ghost" data-act="rights-cancel">Keep everything</button></div></div>`;
    }
    return `<section class="card rights" id="rights">
      <div class="card-h"><h2>Your data rights</h2><span class="muted small">Download, restore or delete, any time</span></div>
      <p class="small">Myo keeps your data on this device${signed ? ' and in your private Myo account row' : ''}. Photos and scans never leave this browser. Read the <a href="privacy.html">privacy policy</a> and <a href="terms.html">terms</a>.</p>
      <div class="row">
        <button class="btn ghost" data-act="data-export">${icon('download', 16)} Download my data</button>
        <label class="btn ghost rights-file">${icon('upload', 16)} Restore from a file<input type="file" accept="application/json,.json" data-change="rights-file" class="sr"></label>
        <button class="btn ghost danger-t" data-act="rights-delete">${signed ? 'Delete my account' : 'Delete my data'}</button>
      </div>
      ${OS.backup ? OS.backup.section(s) : ''}
      ${OS.analytics ? OS.analytics.row() : ''}
      ${confirm}
      ${msg ? `<p class="acct-err" role="alert">${esc(msg)}</p>` : ''}
    </section>`;
  }

  async function wipeDevice() {
    try { Object.keys(localStorage).filter((k) => LS_PREFIX.test(k) && !KEEP.has(k)).forEach((k) => localStorage.removeItem(k)); } catch { /* none */ }
    try { Object.keys(sessionStorage).filter((k) => LS_PREFIX.test(k)).forEach((k) => sessionStorage.removeItem(k)); } catch { /* none */ }
    await Promise.all(IDB.map((n) => new Promise((r) => { try { const q = indexedDB.deleteDatabase(n); q.onsuccess = q.onerror = q.onblocked = () => r(); } catch { r(); } })));
    if (OS.Persist.ref) { try { await OS.Persist.ref.delete(); } catch { /* Claude account copy */ } }
  }

  OS.act('data-export', () => download());
  OS.act('rights-cancel', () => { step = null; pending = null; msg = ''; OS.render(); });
  OS.act('rights-delete', () => { step = 'delete'; msg = ''; OS.render(); const b = document.querySelector('[data-act="rights-delete-go"]'); if (b) b.focus(); });
  OS.change('rights-file', (el) => {
    const f = el.files && el.files[0]; el.value = '';
    if (!f) return;
    if (f.size > 20 * 1024 * 1024) { msg = 'That file is too large to be a Myo data file.'; return OS.render(); }
    f.text().then((t) => { pending = parse(t); step = 'restore'; msg = ''; OS.render(); }).catch((e) => { msg = e.message; step = null; OS.render(); });
  });
  OS.act('rights-restore-go', () => {
    if (!pending) return;
    const st = pending.state; st._savedAt = Date.now();
    if (pending.mind) { try { localStorage.setItem('myo-mind', JSON.stringify(pending.mind)); } catch { /* private mode */ } }
    if (pending.areas) { try { localStorage.setItem('myo-areas', JSON.stringify(pending.areas)); } catch { /* private mode */ } }
    if (pending.neuro) { try { localStorage.setItem('myo-neuro', JSON.stringify(pending.neuro)); } catch { /* private mode */ } }
    if (pending.market) { try { localStorage.setItem('myo-market', JSON.stringify(pending.market)); } catch { /* private mode */ } }
    if (pending.compass) { try { localStorage.setItem('myo-compass', JSON.stringify(pending.compass)); } catch { /* private mode */ } }
    if (pending.dna) { try { localStorage.setItem('myo-dna', JSON.stringify(pending.dna)); if (OS.dna) OS.dna.write(pending.dna); } catch { /* private mode */ } }
    if (pending.secretary) { try { localStorage.setItem('myo-secretary', JSON.stringify(pending.secretary)); } catch { /* private mode */ } }
    if (pending.practice) { try { localStorage.setItem('myo-practice', JSON.stringify(pending.practice)); } catch { /* private mode */ } }
    if (pending.beta) { try { localStorage.setItem('myo-beta', JSON.stringify(pending.beta)); } catch { /* private mode */ } }
    ['brainrec', 'moveanat', 'mindset', 'engine', 'gut', 'eatout', 'glp', 'wbscan', 'watch', 'fhirlink', 'office', 'partners', 'consult', 'techlab', 'twinsec', 'metab', 'breathlab', 'twinlive', 'liftcoach', 'cnslab', 'pemf', 'efficacy', 'prodscan', 'tdcs', 'design', 'afterdeath', 'biomech', 'emotions'].forEach((k) => { if (pending[k]) { try { localStorage.setItem(`myo-${k}`, JSON.stringify(pending[k])); } catch { /* private mode */ } } });
    if (pending.more) MORE.forEach((k) => { if (pending.more[k] != null) { try { localStorage.setItem(`myo-${k}`, JSON.stringify(pending.more[k])); } catch { /* private mode */ } } });
    if (pending.start && window.MyoOnboard) { const c = window.MyoOnboard.clean(pending.start); if (c.goals.length) window.MyoOnboard.write(Object.assign({}, pending.start, c)); }
    OS.state = OS.fixMachines(st); step = null; pending = null;
    OS.Persist.save(OS.state); OS.go('today'); OS.toast('Restored your data from the file');
  });
  OS.act('rights-delete-go', async () => {
    if (busy) return;
    busy = true; msg = ''; OS.render();
    try {
      if (OS.auth && OS.auth.user && OS.auth.deleteAccount) await OS.auth.deleteAccount();
    } catch (e) { busy = false; msg = (e && e.message) || "Your account couldn't be deleted. Nothing was removed; try again."; return OS.render(); }
    // nothing may be written back while everything is deleted, not even the save that runs as the page closes
    OS.Persist.off = true; OS.Persist.pending = null; OS.Persist.cloud = null; clearTimeout(OS.Persist.timer);
    await wipeDevice();
    location.hash = 'welcome';
    location.reload();
  });

  OS.on('route', (n) => { if (n !== 'profile' && !busy) { step = null; pending = null; msg = ''; } });
  OS.rights = { card, exportJSON, parse };
})();
