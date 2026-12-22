/* ═══ MYO — STRAP: one live connection to a Bluetooth heart-rate strap or watch, shared by every page ═══
   Live sensors (js/stream.js) runs its own recording session. This is the lighter link that stays up while the member
   moves between pages, so the live twin (js/twinlive.js) can beat in time with them and the Breath lab
   (js/breathlab.js) can see how far their pulse swings with each breath.
   Standard Bluetooth Heart Rate service (GATT 0x180D). Needs a browser with Web Bluetooth (Chrome or Edge on a computer
   or Android); iPhone browsers don't have it. Beats are kept in memory for ten minutes and never stored or sent. */
(function () {
  'use strict';
  const subs = [];
  const L = { hr: null, at: 0, name: '', state: 'off', beats: [] };   // beats: [seconds, RR in ms]
  let dev = null, ch = null;
  const now = () => performance.now() / 1000;
  const tell = () => subs.slice().forEach((f) => { try { f(L); } catch (e) { if (OS.logError) OS.logError('strap', e && e.message, 'listener'); } });
  function take(m) {
    if (!m || m.contact === false || !(m.hr > 25 && m.hr < 240)) return;
    const t = now(); L.hr = Math.round(m.hr); L.at = t;
    // several RR intervals can arrive together: the last one ends now, earlier ones end before it
    let end = t; const add = [];
    for (let i = m.rr.length - 1; i >= 0; i--) { const rr = m.rr[i]; if (rr > 270 && rr < 2200) add.unshift([end, rr]); end -= rr / 1000; }
    L.beats = L.beats.concat(add).filter((b) => b[0] > t - 600);
    tell();
  }
  const onVal = (e) => take(OS.stream.parseHRM(e.target.value));
  function gone() { L.state = 'off'; L.hr = null; dev = null; ch = null; tell(); }
  OS.strap = {
    get ok() { return !!(navigator.bluetooth && navigator.bluetooth.requestDevice && OS.stream && OS.stream.parseHRM); },
    get on() { return L.state === 'on'; },
    get name() { return L.name; },
    get state() { return L.state; },
    // the live pulse, or null when nothing has arrived for eight seconds
    get hr() { return L.state === 'on' && L.hr && now() - L.at < 8 ? L.hr : null; },
    beats: (sinceSec) => L.beats.filter((b) => b[0] >= now() - sinceSec),
    now,
    onChange(f) { subs.push(f); return () => { const i = subs.indexOf(f); if (i >= 0) subs.splice(i, 1); }; },
    async connect() {
      if (!this.ok) throw new Error('This browser can’t connect to a strap. Use Chrome or Edge on a computer or an Android phone.');
      if (L.state === 'on') return L.name;
      L.state = 'connecting'; tell();
      try {
        dev = await navigator.bluetooth.requestDevice({ filters: [{ services: ['heart_rate'] }] });
        const gatt = await dev.gatt.connect(), svc = await gatt.getPrimaryService('heart_rate');
        ch = await svc.getCharacteristic('heart_rate_measurement');
        ch.addEventListener('characteristicvaluechanged', onVal); await ch.startNotifications();
        dev.addEventListener('gattserverdisconnected', gone);
        L.name = dev.name || 'Heart-rate strap'; L.state = 'on'; L.beats = []; tell();
        return L.name;
      } catch (e) {
        gone();
        if (e && e.name === 'NotFoundError') throw new Error('No strap chosen.');
        throw new Error('The strap didn’t connect. Check it is on your skin and not connected to another app.');
      }
    },
    disconnect() {
      try { if (ch) { ch.removeEventListener('characteristicvaluechanged', onVal); ch.stopNotifications().catch(() => {}); } if (dev) { dev.removeEventListener('gattserverdisconnected', gone); if (dev.gatt.connected) dev.gatt.disconnect(); } } catch { /* already gone */ }
      gone();
    },
    _take: take
  };
})();
