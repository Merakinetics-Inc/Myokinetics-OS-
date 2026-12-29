/* ═══ MYO — USAGE ANALYTICS (PostHog), opt-in only ═══
   Off until the member taps Allow; nothing loads or sends before that. Hosted copies only: never inside Claude,
   never on localhost (localStorage myo-analytics-debug=1 runs a dry run there that logs and sends nothing).
   What is sent: an anonymous device id, the app version, browser/OS/screen size, and which screen was opened.
   Screens that could reveal health information (Cycle, Pregnancy, Mind, Cancer, labs, imaging and the like)
   are all reported as "health". Never sent: health values, form inputs, page text or titles, query strings
   (sign-in codes), referrers, the member's email or Member ID. One exception for growth: a member who started from the
   start page (start.html) sends, once, the channel the link named (a word from MyoOnboard.SOURCES such as instagram
   or flyer, or "direct"), never the goals they picked. No session replay, autocapture, heatmaps,
   console logs, surveys or feature flags, and the SDK build used cannot download extra scripts. Every event carries
   $geoip_disable, so PostHog doesn't work out a location from the IP address (it also drops the IP itself).
   Do Not Track and Global Privacy Control are honoured. Settings: localStorage myo-analytics = 'yes' | 'no'. */
(function () {
  'use strict';
  const { esc } = OS;
  const cfg = window.MYO_CONFIG || {};
  const KEY = 'myo-analytics', DEBUG = 'myo-analytics-debug';
  const LIB = 'https://cdn.jsdelivr.net/npm/posthog-js@1.455.4/dist/array.no-external.js';
  const SRI = 'sha384-HtKKUIynp41St17v9R/wgk6wjB259vYQVj4gJrkgNO7phXC1kDyvZkGjJNmiah7y';
  // screens whose names say nothing about a member's health; every other screen is reported as "health"
  const OPEN = new Set(['welcome', 'setup', 'facility', 'education', 'governance', 'control', 'biomech', 'today', 'profile', 'training', 'machines', 'ar', 'athlete', 'gym', 'coach', 'system', 'myo',
    'kitchen', 'food', 'fuel', 'life', 'motion', 'evidence', 'atlas', 'body', 'learn', 'academy', 'cases', 'connect', 'wearables',
    'env', 'augment', 'chip', 'twin', 'insights', 'function', 'recovery', 'optimize', 'learning', 'mode', 'score', 'report']);
  // the only properties that leave the browser; everything else the SDK adds is dropped
  const KEEP = new Set(['token', 'distinct_id', '$device_id', '$session_id', '$window_id', '$insert_id', '$time', '$lib', '$lib_version',
    '$browser', '$browser_version', '$os', '$os_version', '$device_type', '$screen_height', '$screen_width', '$viewport_height',
    '$viewport_width', '$timezone', '$is_identified', '$process_person_profile', '$current_url', '$host', '$pathname',
    'screen', 'app_version', 'app_build', 'installed', 'signed_in', 'source']);

  const read = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
  const write = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { /* private mode */ } };
  const local = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  const dry = local && read(DEBUG) === '1';
  const host = cfg.analyticsHost || 'merakinetics-inc.github.io';
  const available = !!(cfg.posthogKey && cfg.posthogHost) && !window.claude && (location.hostname === host || dry);
  const privacySignal = navigator.doNotTrack === '1' || window.doNotTrack === '1' || navigator.globalPrivacyControl === true;

  let ph = null, loading = null, lastScreen = null;
  const sent = [];   // dry-run log, for testing

  const screenOf = (route) => (OPEN.has(route) ? route : 'health');
  const base = () => location.origin + location.pathname;

  function scrub(ev) {
    if (!ev) return null;
    const p = ev.properties || {}, out = {};
    Object.keys(p).forEach((k) => { if (KEEP.has(k)) out[k] = p[k]; });
    const scr = (p.screen && (OPEN.has(p.screen) || p.screen === 'health')) ? p.screen : screenOf(OS.current || 'today');
    out.$current_url = base() + '#' + scr;
    out.$host = location.host; out.$pathname = location.pathname;
    out.$geoip_disable = true;   // no city, postal code or coordinates derived from the IP address
    ev.properties = out;
    delete ev.$set; delete ev.$set_once;
    if (dry) { sent.push(JSON.parse(JSON.stringify(ev))); console.info('[Myo analytics dry run]', ev.event, out); return null; }
    return ev;
  }

  function load() {
    if (loading) return loading;
    loading = new Promise((res, rej) => {
      if (window.posthog && window.posthog.init) return res(window.posthog);
      const s = document.createElement('script');
      s.src = LIB; s.integrity = SRI; s.crossOrigin = 'anonymous'; s.async = true;
      s.onload = () => (window.posthog ? res(window.posthog) : rej(new Error('PostHog did not load')));
      s.onerror = () => rej(new Error('PostHog could not load'));
      document.head.appendChild(s);
    }).then((lib) => {
      lib.init(cfg.posthogKey, {
        api_host: cfg.posthogHost,
        person_profiles: 'identified_only',
        persistence: 'localStorage',
        autocapture: false, capture_pageview: false, capture_pageleave: false, rageclick: false, capture_dead_clicks: false,
        disable_session_recording: true, enable_heatmaps: false, capture_performance: false, capture_exceptions: false,
        enable_recording_console_log: false, disable_surveys: true, disable_external_dependency_loading: true,
        advanced_disable_flags: true, advanced_disable_feature_flags: true, advanced_disable_feature_flags_on_first_load: true,
        mask_all_text: true, mask_all_element_attributes: true, save_referrer: false, property_denylist: ['$referrer', '$referring_domain', '$title'],
        before_send: scrub
      });
      ph = lib;
      return lib;
    }).catch((e) => { loading = null; OS.logError && OS.logError('analytics', e.message || String(e), 'analytics'); return null; });
    return loading;
  }

  function capture(event, props = {}) {
    if (!ph || read(KEY) !== 'yes') return;
    const p = {};
    Object.keys(props).forEach((k) => { if (KEEP.has(k)) p[k] = props[k]; });
    p.app_version = OS.VERSION; p.app_build = OS.BUILD;
    ph.capture(event, p);
  }
  function pageview() {
    const scr = screenOf(OS.current || 'today');
    if (scr === lastScreen) return;
    lastScreen = scr;
    capture('$pageview', { screen: scr });
  }
  async function start() {
    if (!available || privacySignal || read(KEY) !== 'yes') return;
    const lib = await load();
    if (!lib) return;
    if (lib.has_opted_out_capturing && lib.has_opted_out_capturing()) lib.opt_in_capturing();
    lastScreen = null;
    capture('app_opened', {
      installed: !!(window.matchMedia && matchMedia('(display-mode: standalone)').matches),
      signed_in: !!(OS.auth && OS.auth.user)
    });
    pageview();
    // a start-page plan: which channel brought this member, sent once per plan
    const MO = window.MyoOnboard, pl = MO && MO.read();
    if (pl && !pl.sent) {
      const src = pl.src && (MO.SOURCES.includes(pl.src) || pl.src === 'other') ? pl.src : 'direct';
      capture('onboard_from_start', { source: src });
      MO.write(Object.assign({}, pl, { sent: true }));
    }
  }
  function stop() {
    if (ph) { try { ph.opt_out_capturing(); ph.reset(); } catch { /* none */ } }
    lastScreen = null;
  }
  function set(on) {
    write(KEY, on ? 'yes' : 'no');
    if (on) start(); else stop();
    OS.render();
  }

  // the one-time ask: never on the intro or emergency screens, never when the browser says do not track
  function askHTML() {
    if (!available || privacySignal || read(KEY)) return '';
    if (['welcome', 'emergency'].includes(OS.current)) return '';
    return `<div class="an-ask" role="region" aria-label="Usage analytics">
      <p><b>Help improve Myo?</b> Allow anonymous usage analytics: which screens get opened, so we know what to fix first. Never your health data, inputs or account. <a href="privacy.html#analytics">Details</a></p>
      <div class="row"><button class="btn sm" data-act="an-allow">Allow</button><button class="btn sm ghost" data-act="an-deny">No thanks</button></div></div>`;
  }
  function paintAsk() {
    let el = document.getElementById('an-ask');
    const html = askHTML();
    if (!html) { if (el) el.remove(); return; }
    if (!el) { el = document.createElement('div'); el.id = 'an-ask'; document.body.appendChild(el); }
    el.innerHTML = html;
  }

  // the switch on Profile › Your data rights
  function row() {
    if (!available) return '';
    const on = read(KEY) === 'yes';
    const note = privacySignal ? 'Your browser asks sites not to track you, so analytics stay off.' : on
      ? 'On: anonymous screen views and the app version. Never health data.' : 'Off. Nothing is sent.';
    return `<div class="an-row"><div><b>Usage analytics</b> <span class="muted small">(optional)</span><p class="fine">${esc(note)} <a href="privacy.html#analytics">What's sent</a></p></div>
      ${privacySignal ? '' : `<button class="btn sm ${on ? 'ghost' : ''}" data-act="an-toggle" aria-pressed="${on}">${on ? 'Turn off' : 'Turn on'}</button>`}</div>`;
  }

  OS.act('an-allow', () => { set(true); OS.toast('Thanks. Anonymous analytics are on; turn them off any time in Profile.'); });
  OS.act('an-deny', () => { set(false); });
  OS.act('an-toggle', () => set(read(KEY) !== 'yes'));

  // follow every page change
  const render = OS.render;
  OS.render = function () {
    const r = render.apply(this, arguments);
    try { paintAsk(); if (ph) pageview(); } catch (e) { OS.logError && OS.logError('analytics', e.message || String(e), 'analytics'); }
    return r;
  };

  OS.analytics = { available, row, capture, state: () => read(KEY), screenOf, sent, dry };
  start();
})();
