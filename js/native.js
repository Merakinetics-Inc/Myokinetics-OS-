/* ═══ MYO — NATIVE: runs only inside the Myo app for iPhone and Android (Capacitor shell, folder "Myo Native") ═══
   - Sign-in hand-off: Google and Apple sign-in open in the system browser (Google refuses in-app web views) and come
     back to the app on com.merakinetics.myo://auth, where js/auth.js finishes the PKCE code exchange.
   - Apple Health (iPhone) and Health Connect (Android), read-only: daily steps, active energy, sleep (with deep and REM),
     resting HR, HRV, SpO₂, breathing rate, weight and body fat, as the same daily rows Oura and WHOOP use
     (js/wearables.js, source "health"). Nothing is written back to the phone's health store.
   - Store builds (tools/build-site.ps1 -Native -Store) mark <html data-build="store"> and leave out the pages listed
     in data-omit; js/core.js reads both.
   On the web this file only sets OS.native.on = false, so every page can ask OS.native safely. */
(function () {
  'use strict';
  const C = window.Capacitor;
  const on = !!(C && typeof C.isNativePlatform === 'function' && C.isNativePlatform());
  const SCHEME = 'com.merakinetics.myo';
  const platform = on ? C.getPlatform() : 'web';
  const N = OS.native = {
    on, platform, scheme: SCHEME,
    redirect: SCHEME + '://auth',
    // what the phone's own health store is called, for labels
    get healthName() { return this.platform === 'android' ? 'Health Connect' : 'Apple Health'; },
    health: null, openAuth: null
  };
  if (!on) return;
  document.documentElement.classList.add('native', 'native-' + platform);

  const plug = (n) => C.registerPlugin(n);
  const App = plug('App'), Browser = plug('Browser'), Health = plug('Health');

  /* ── sign-in hand-off ── */
  N.openAuth = (url) => Browser.open({ url, presentationStyle: 'popover' });
  const handle = async (url) => {
    if (!url || url.indexOf(SCHEME + '://') !== 0) return;
    try { await Browser.close(); } catch { /* already closed */ }
    if (OS.auth && OS.auth.finishRedirect) OS.auth.finishRedirect(url);
  };
  App.addListener('appUrlOpen', (e) => handle(e && e.url));
  // a cold start from a sign-in link: the listener above was not there yet
  App.getLaunchUrl().then((r) => handle(r && r.url)).catch(() => {});

  /* ── Apple Health / Health Connect ── */
  const READ = ['steps', 'calories', 'sleep', 'restingHeartRate', 'heartRateVariability', 'oxygenSaturation', 'respiratoryRate', 'weight', 'bodyFat'];
  const dk = (iso) => OS.dayKey(new Date(iso));
  const mean = (v) => v.reduce((a, b) => a + b, 0) / v.length;
  const safe = async (f) => { try { return await f(); } catch { return null; } };

  async function available() {
    try { const r = await Health.isAvailable(); return { ok: !!(r && r.available), reason: (r && r.reason) || '' }; }
    catch (e) { return { ok: false, reason: (e && e.message) || '' }; }
  }
  // asks once; iPhone never says which types were refused (privacy), so reading simply returns less
  async function connect() {
    const a = await available();
    if (!a.ok) throw new Error(platform === 'android'
      ? 'Health Connect is not set up on this phone. Install "Health Connect by Android" from Google Play (built in from Android 14), then try again.'
      : `Apple Health is not available on this device${a.reason ? ` (${a.reason})` : ''}.`);
    await Health.requestAuthorization({ read: READ, write: [] });
  }
  // the last n days as Myo daily rows: { d, steps, kcal, sleepH, deepH, remH, rhr, hrv, spo2, resp, weightKg, bodyFat }
  async function readDays(n = 30) {
    const start = OS.addDays(new Date(), -n); start.setHours(0, 0, 0, 0);
    const q = { startDate: start.toISOString(), endDate: new Date().toISOString() };
    const days = {}, row = (d) => days[d] || (days[d] = { d });
    // daily totals
    for (const [type, key] of [['steps', 'steps'], ['calories', 'kcal']]) {
      const r = await safe(() => Health.queryAggregated({ ...q, dataType: type, bucket: 'day', aggregation: 'sum' }));
      ((r && r.samples) || []).forEach((x) => { if (x.value != null && x.value > 0) row(dk(x.startDate))[key] = x.value; });
    }
    // one value per day from individual samples
    const perDay = async (type, key, pick) => {
      const r = await safe(() => Health.readSamples({ ...q, dataType: type, limit: 5000, ascending: true }));
      const by = {};
      ((r && r.samples) || []).forEach((x) => { if (x.value == null || !isFinite(x.value)) return; const d = dk(x.endDate || x.startDate); (by[d] = by[d] || []).push(x.value); });
      Object.entries(by).forEach(([d, v]) => { row(d)[key] = pick(v); });
    };
    await perDay('restingHeartRate', 'rhr', (v) => Math.min(...v));
    await perDay('heartRateVariability', 'hrv', mean);   // iPhone reports SDNN, Android RMSSD: compare each with its own baseline
    await perDay('oxygenSaturation', 'spo2', mean);
    await perDay('respiratoryRate', 'resp', mean);
    await perDay('weight', 'weightKg', (v) => v[v.length - 1]);
    await perDay('bodyFat', 'bodyFat', (v) => v[v.length - 1]);
    // sleep: a night belongs to the day you wake up. Several apps can write the same night (watch, ring, phone),
    // so each source is totalled on its own and the fullest one is kept, never added together.
    const sl = await safe(() => Health.readSamples({ ...q, dataType: 'sleep', limit: 5000, ascending: true }));
    const nights = {};
    ((sl && sl.samples) || []).forEach((x) => {
      const d = dk(x.endDate), src = x.sourceId || x.sourceName || 'phone';
      const t = ((nights[d] = nights[d] || {})[src] = nights[d][src] || { asleep: 0, deep: 0, rem: 0 });
      const segs = x.hasStageData && x.stages && x.stages.length ? x.stages.map((st) => [st.stage, st.durationMinutes]) : [[x.sleepState || 'asleep', x.value]];
      segs.forEach(([st, min]) => { if (!min || st === 'awake' || st === 'inBed') return; t.asleep += min; if (st === 'deep') t.deep += min; if (st === 'rem') t.rem += min; });
    });
    Object.entries(nights).forEach(([d, bySrc]) => {
      const best = Object.values(bySrc).sort((a, b) => b.asleep - a.asleep)[0];
      if (!best || best.asleep < 60) return;   // under an hour is a nap, not the night
      const r = row(d); r.sleepH = best.asleep / 60; if (best.deep) r.deepH = best.deep / 60; if (best.rem) r.remH = best.rem / 60;
    });
    return Object.values(days).filter((r) => Object.keys(r).length > 1).sort((a, b) => a.d.localeCompare(b.d));
  }
  N.health = { available, connect, readDays, types: READ };
})();
