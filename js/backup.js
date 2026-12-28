/* ═══ MYO — BACKUP: a copy of the member's data that looks after itself ═══
   Protect    · asks the browser to keep Myo's storage when space runs low (navigator.storage.persist)
   Automatic  · on a computer with Chrome or Edge, the member picks a folder once. Myo then writes their data file there
                each day something changed, while Myo is open, and keeps the last seven. It removes only files it wrote
   Reminder   · everywhere else, a card on Today when the last copy is over 30 days old, or there has never been one
   The file is the one "Download my data" makes (js/rights.js): it isn't locked, photos and scans aren't in it, and neither
   are other people's records (Trainer business, Facility OS). Nothing is sent anywhere. What is kept about backups is in
   localStorage "myo-backup" and the folder permission in IndexedDB "myo-backup"; "Delete my data" removes both, and the
   copies already in the folder stay until the member deletes them. */
(function () {
  'use strict';
  const { esc, icon, dayKey } = OS;
  const KEY = 'myo-backup', KEEP = 7, EVERY = 30, WAIT = 3;
  const read = () => { try { const d = JSON.parse(localStorage.getItem(KEY) || '{}'); return d && typeof d === 'object' ? d : {}; } catch { return {}; } };
  const write = (o) => { const d = { ...read(), ...o }; try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* private mode */ } return d; };
  const gap = (a, b = dayKey()) => Math.round((new Date(`${b}T12:00`) - new Date(`${a}T12:00`)) / 864e5);
  const canFolder = () => typeof window.showDirectoryPicker === 'function';
  const own = (s) => !!(s && !s.sample && !(s.profile && s.profile.unset && !(s.markers || []).some(OS.hasValue)));   // the member's own data, not the example
  const B = { dir: null, need: false, busy: false, err: '', safe: null, sig: '' };

  /* ── the folder permission lives in IndexedDB: a folder can't be kept as text ── */
  const db = () => new Promise((ok, no) => { const q = indexedDB.open('myo-backup', 1); q.onupgradeneeded = () => q.result.createObjectStore('h'); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); });
  async function store(mode, fn) { const d = await db(); try { return await new Promise((ok, no) => { const t = d.transaction('h', mode), r = fn(t.objectStore('h')); t.oncomplete = () => ok(r && r.result); t.onerror = () => no(t.error); }); } finally { d.close(); } }

  // changes when the data does, not when the clock does
  function sign(json) { const t = json.replace(/"(exportedAt|_savedAt)":\s*("[^"]*"|\d+),?/g, ''); let h = 5381; for (let i = 0; i < t.length; i++) h = ((h * 33) ^ t.charCodeAt(i)) >>> 0; return `${t.length}.${h}`; }
  async function save(force) {
    if (!B.dir || B.busy || !own(OS.state)) return false; B.busy = true;
    try {
      if ((await B.dir.queryPermission({ mode: 'readwrite' })) !== 'granted') { B.need = true; return false; }
      B.need = false; const json = OS.rights.exportJSON(), sig = sign(json), m = read(); if (!force && sig === (B.sig || m.sig)) { B.sig = sig; return false; }
      const name = `myo-backup-${dayKey()}.json`, f = await B.dir.getFileHandle(name, { create: true }), w = await f.createWritable(); await w.write(json); await w.close();
      const files = [...new Set((m.files || []).concat(name))].sort(), old = files.slice(0, -KEEP); for (const n of old) { try { await B.dir.removeEntry(n); } catch { /* already gone */ } }
      B.sig = sig; B.err = ''; write({ last: dayKey(), how: 'folder', files: files.slice(-KEEP), sig, snooze: null }); return true;
    } catch (e) { B.err = e && e.name === 'NotFoundError' ? 'The backup folder has moved or been deleted. Choose it again.' : 'Myo couldn’t write to the backup folder. Choose it again.'; return false; } finally { B.busy = false; }
  }
  const show = () => { if (OS.current === 'profile' || OS.current === 'today') OS.render(); };
  async function choose() {
    let dir; try { dir = await window.showDirectoryPicker({ id: 'myo-backup', mode: 'readwrite' }); } catch { return; }   // closed without choosing
    B.dir = dir; B.err = ''; write({ files: [], folder: String(dir.name || 'your folder').slice(0, 80) }); try { await store('readwrite', (o) => o.put(dir, 'dir')); } catch { /* works until Myo closes */ }
    const ok = await save(true); OS.toast(ok ? 'Saved. Myo keeps this folder up to date from now on' : B.err || 'Couldn’t save there'); show();
  }
  async function resume() { if (!B.dir) return; try { if ((await B.dir.requestPermission({ mode: 'readwrite' })) === 'granted') { const ok = await save(true); OS.toast(ok ? 'Automatic backup is on again' : B.err || 'Couldn’t save there'); } } catch { B.err = 'Choose the backup folder again.'; } show(); }
  async function stop() { B.dir = null; B.need = false; B.err = ''; write({ folder: null, files: [], sig: null }); try { await store('readwrite', (o) => o.delete('dir')); } catch { /* none */ } OS.toast('Automatic backup is off. The copies already saved are still in the folder'); show(); }

  /* ── keep the browser from clearing it ── */
  const canPersist = () => !!(navigator.storage && navigator.storage.persist && navigator.storage.persisted);
  async function protect(ask) {
    if (!canPersist()) return; try { B.safe = await navigator.storage.persisted(); if (!B.safe && own(OS.state) && (ask || navigator.userAgentData)) B.safe = await navigator.storage.persist(); } catch { /* not offered */ }   // Chrome and Edge decide without asking; other browsers may ask, so only on a tap
    if (ask) { OS.toast(B.safe ? 'Your browser will keep Myo’s data' : 'Your browser said no for now. Keep a copy instead'); show(); }
  }

  /* ── when to remind ── */
  function due(s, m = read()) { if (!own(s) || B.dir && !B.need && !B.err) return false; if (m.snooze && gap(m.snooze) < 0) return false; if (B.need || B.err) return true; return m.last ? gap(m.last) >= EVERY : !!m.first && gap(m.first) >= WAIT; }
  const note = () => { write({ last: dayKey(), how: 'file', snooze: null }); show(); };
  const btn = (act, l, cls = 'btn sm') => `<button type="button" class="${cls}" data-act="${act}">${l}</button>`;
  function todayCard(s) {
    const m = read(); if (!due(s, m)) return ''; const signed = !!(OS.auth && OS.auth.user);
    const t = B.err ? [B.err, 'bk2-choose', 'Choose the folder'] : B.need ? ['Automatic backup is paused until you say yes again.', 'bk2-resume', 'Carry on'] : [m.last ? `Your last copy is ${gap(m.last)} days old.` : signed ? 'Some of your data is only on this device, and you have no copy of it.' : 'Your data is only in this browser, and you have no copy of it.', 'data-export', 'Save a copy'];
    return `<section class="card bk2" aria-label="Backup"><div><b>Keep a copy of your data</b><p class="small">${esc(t[0])}</p></div><div class="row">${btn(t[1], t[2])}${!B.dir && canFolder() ? btn('bk2-choose', 'Do it automatically', 'btn ghost sm') : ''}${btn('bk2-later', 'Later', 'btn ghost sm')}</div></section>`;
  }
  // inside "Your data rights" on Profile
  function section(s) {
    const m = read(); return `<div class="bk2-set"><h3>Backup</h3><p class="small">${m.last ? `Last copy: ${esc(OS.fmtDate(m.last))}${m.how === 'folder' ? `, saved to ${esc(m.folder || 'your folder')}` : ''}.` : 'No copy yet.'} ${B.safe ? 'Your browser has agreed to keep Myo’s data when space runs low.' : ''}</p>
      ${B.err ? `<p class="small" role="alert"><b>${esc(B.err)}</b></p>` : ''}<div class="row">${B.dir ? `${B.need ? btn('bk2-resume', 'Carry on with automatic backup') : ''}${btn('bk2-choose', 'Change folder', 'btn ghost sm')}${btn('bk2-stop', 'Turn off automatic backup', 'btn ghost sm')}` : canFolder() ? btn('bk2-choose', 'Back up automatically') : ''}${B.safe === false && own(s) ? btn('bk2-protect', 'Ask my browser to protect it', 'btn ghost sm') : ''}</div>
      <p class="fine">${canFolder() ? 'Choose a folder once, and Myo saves a copy there each day your data changes while Myo is open, keeping the last seven.' : 'Myo reminds you on Today once a month. Automatic copies need Chrome or Edge on a computer.'} Copies aren’t locked, so don’t use a folder other people can open. Photos and scans aren’t in them${OS.ptbiz || OS.facility ? ', and neither are Trainer business or Facility records' : ''}.</p></div>`;
  }

  OS.act('bk2-choose', () => choose()); OS.act('bk2-resume', () => resume()); OS.act('bk2-stop', () => stop()); OS.act('bk2-protect', () => protect(true));
  OS.act('bk2-later', () => { write({ snooze: dayKey(OS.addDays(new Date(), 7)) }); OS.render(); });
  async function begin() {
    if (own(OS.state) && !read().first) write({ first: dayKey() }); await protect(false);
    if (canFolder() && read().folder) { try { B.dir = (await store('readonly', (o) => o.get('dir'))) || null; } catch { B.dir = null; } if (B.dir) await save(false); else B.err = 'Choose the backup folder again.'; if (B.need || B.err) show(); }
  }
  setTimeout(begin, 15000); setInterval(() => { if (own(OS.state) && !read().first) write({ first: dayKey() }); if (B.dir) save(false); }, 10 * 60e3);

  OS.backup = { read, due, own, note, todayCard, section, save, sign, state: B };
})();
