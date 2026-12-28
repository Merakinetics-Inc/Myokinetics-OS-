/* ═══ MYO — BRAIN RECORDINGS: five ways to record the brain, one model across them, and your own EEG file ═══
   Devices    · EEG, MEG, intracranial EEG, fMRI and fNIRS: what each measures, from where, how fast and how sharp,
                what it costs and whether it works at home; a speed-against-detail chart; what Myo reads today
   One model  · how a brain foundation model learns: cut every recording into short patches, hide three quarters,
                predict them. The figures a 2026 open model reported from 113,000 hours of recordings (preprint, not
                yet peer reviewed), and a demo that runs on this device: hide 3/4 of an EEG trace and fill it in three
                ways, with a model-size control that also shows overfitting
   Your file  · an EDF, EDF+ or BDF recording read on this device: pick a channel, see a spectrogram of the whole
                session or night, the average spectrum, the alpha peak, slow-wave and artefact share. Raw signals are
                never stored or sent; only summary numbers are saved, on this device
   Limits     · what consumer headbands can and cannot measure, why nobody can read thoughts from a headband, what
                clinical EEG is for, neural-data rights, what Myo won't do, and sources
   Education and simulation, not diagnosis: Myo does not score sleep stages, detect seizures or diagnose anything from
   brain recordings. Saved summaries live in localStorage "myo-brainrec" (in Download my data, removed by Delete my
   data) and are never sent to your account or to Myo AI. The patient field of an EDF header is never read. */
(function () {
  'use strict';
  const { esc, icon, pill, dayKey } = OS;
  const KEY = 'myo-brainrec';
  let MEM = null;
  const read = () => { if (MEM) return MEM; try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { return {}; } };
  const write = (d) => { try { localStorage.setItem(KEY, JSON.stringify(d)); MEM = null; } catch { MEM = d; } };
  const data = () => { const d = read(); d.log = Array.isArray(d.log) ? d.log.filter((x) => x && typeof x.d === 'string') : []; return d; };
  const save = (fn) => { const d = data(); fn(d); d.log = d.log.slice(-50); write(d); };

  /* ── sources: [title, PMID, short label] ── */
  const SRC = {
    cohen: ['Where does EEG come from and what does it mean?', 28314445, 'Cohen 2017'],
    baillet: ['Magnetoencephalography for brain electrophysiology and imaging', 28230841, 'Baillet 2017'],
    parvizi: ['Promises and limitations of human intracranial electroencephalography', 29507407, 'Parvizi 2018'],
    logo: ['What we can do and what we cannot do with fMRI', 18548064, 'Logothetis 2008'],
    pinti: ['The present and future use of functional near-infrared spectroscopy (fNIRS) for cognitive neuroscience', 30085354, 'Pinti 2020'],
    pinti18: ['A review on the use of wearable functional near-infrared spectroscopy in naturalistic environments', 30643322, 'Pinti 2018'],
    sej: ['Putting big data to good use in neuroscience', 25349909, 'Sejnowski 2014'],
    krig: ['Choosing MUSE: validation of a low-cost, portable EEG system for ERP research', 28344546, 'Krigolson 2017'],
    klim: ['EEG alpha and theta oscillations reflect cognitive and memory performance: a review and analysis', 10209231, 'Klimesch 1999'],
    bendr: ['BENDR: using transformers and a contrastive self-supervised learning task to learn from massive amounts of EEG data', 34248521, 'Kostas 2021'],
    berry: ['AASM scoring manual updates for 2017 (version 2.4)', 28416048, 'Berry 2017'],
    perslev: ['U-Sleep: resilient high-frequency sleep staging', 33859353, 'Perslev 2021'],
    phan: ['Automatic sleep staging of EEG signals: recent development, challenges, and future directions', 35320788, 'Phan 2022'],
    benic: ['Automated seizure detection using wearable devices: a clinical practice guideline of the ILAE and IFCN', 33666944, 'Beniczky 2021'],
    tang: ['Semantic reconstruction of continuous language from non-invasive brain recordings', 37127759, 'Tang 2023'],
    willett: ['A high-performance speech neuroprosthesis', 37612500, 'Willett 2023'],
    yuste: ['Four ethical priorities for neurotechnologies and AI', 29120438, 'Yuste 2017'],
    ienca: ['Towards new human rights in the age of neuroscience and neurotechnology', 28444626, 'Ienca 2017']
  };
  const pm = (k) => `https://pubmed.ncbi.nlm.nih.gov/${SRC[k][1]}/`;
  const cite = (keys) => ` <span class="pr-cite">(${keys.map((k) => `<a href="${pm(k)}" target="_blank" rel="noopener">${esc(SRC[k][2])}</a>`).join('; ')})</span>`;

  /* ── the five devices. t: time resolution in seconds, s: spatial resolution in mm (typical, for the chart) ── */
  const DEV = {
    eeg: { n: 'EEG', long: 'Electroencephalography', t: 0.001, s: 20, home: 'Yes',
      what: 'Electric fields from large groups of cortical neurons firing in step, picked up through the scalp.', where: 'Electrodes on the scalp: gel, saline or dry.',
      speed: 'Milliseconds', detail: 'Several centimetres; the skull blurs the signal', deep: 'Mostly the outer cortex. Deep structures are hard to see.',
      cost: 'Consumer headbands cost a few hundred dollars; clinical systems tens of thousands.', use: 'Sleep studies, epilepsy, anaesthesia depth, brain–computer interfaces, research.',
      myo: 'Reads EDF, EDF+ and BDF files on the Your file tab, and streams from supported headbands in the BCI lab where that page is part of the app.', src: ['cohen', 'krig'] },
    meg: { n: 'MEG', long: 'Magnetoencephalography', t: 0.001, s: 6, home: 'No',
      what: 'The tiny magnetic fields made by the same neural currents EEG picks up.', where: 'A helmet of sensors in a magnetically shielded room. Newer optically pumped sensors can be worn.',
      speed: 'Milliseconds', detail: 'About 5 mm to 1 cm for sources near the surface', deep: 'Locates surface sources better than EEG; weaker for deep sources.',
      cost: 'Millions of dollars per system; a few hundred exist worldwide.', use: 'Locating seizure sources and language areas before surgery, research.',
      myo: 'Not something you can use at home. You can keep a clinic report in your Health record.', src: ['baillet'] },
    ieeg: { n: 'iEEG', long: 'Intracranial EEG', t: 0.001, s: 1, home: 'No',
      what: 'Electric activity recorded on the brain surface or inside it.', where: 'Electrodes placed during surgery, usually for people with epilepsy being assessed for an operation.',
      speed: 'Milliseconds', detail: 'Millimetres, but only where electrodes were placed for medical reasons', deep: 'Can reach deep structures where a depth electrode is placed.',
      cost: 'Part of an epilepsy surgery assessment.', use: 'Finding where seizures start, mapping function before surgery, speech neuroprostheses in clinical trials.',
      myo: 'Not at home, and never through Myo: these electrodes are placed by surgeons for medical reasons. Myo\'s own chip is needle-free and worn on the skin.', src: ['parvizi', 'willett'] },
    fmri: { n: 'fMRI', long: 'Functional MRI', t: 2, s: 2, home: 'No',
      what: 'Changes in blood oxygen that follow neural activity a few seconds later (the BOLD signal).', where: 'Lying still inside an MRI scanner.',
      speed: 'An image every 1–2 seconds; the blood response itself peaks about 5 seconds after activity', detail: '1–3 mm across the whole brain', deep: 'Sees the whole brain, deep structures included, but indirectly and slowly.',
      cost: 'Hundreds of dollars per scanner hour.', use: 'Research, and mapping language and movement areas before surgery.',
      myo: 'Not at home. MRI reports and DICOM images can be kept on the Imaging page.', src: ['logo'] },
    fnirs: { n: 'fNIRS', long: 'Functional near-infrared spectroscopy', t: 0.5, s: 25, home: 'Some',
      what: 'Changes in blood oxygen measured with near-infrared light shone through the scalp.', where: 'A cap or headband of light sources and detectors; some are wearable and wireless.',
      speed: 'Samples many times a second, but the blood response takes seconds', detail: '1–3 cm', deep: 'Only the outer 1–2 cm of cortex.',
      cost: 'Thousands to tens of thousands of dollars.', use: 'Research in everyday settings, with infants, and in movement and rehabilitation studies.',
      myo: 'Not supported yet.', src: ['pinti', 'pinti18'] }
  };

  const BANDS = [['delta', 'Delta', 0.5, 4], ['theta', 'Theta', 4, 8], ['alpha', 'Alpha', 8, 12], ['sigma', 'Sigma', 12, 15], ['beta', 'Beta', 15, 30]];
  const BAND_NOTE = { delta: 'deep sleep, and eye movements or sweat', theta: 'drowsiness and light sleep', alpha: 'relaxed wakefulness with the eyes closed', sigma: 'sleep spindles in light sleep', beta: 'alert thinking, and muscle tension' };

  const BR = { tab: 'devices', dev: 'eeg', file: null, H: null, chan: 0, res: null, busy: false, prog: 0, err: '', demo: null, method: 'rhythm', K: 1, snip: null };
  const TABS = [['devices', 'Devices'], ['model', 'One model'], ['file', 'Your file'], ['limits', 'Limits and rights']];

  /* ── small maths ── */
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function fft(re, im) {
    const n = re.length;
    for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
    for (let len = 2; len <= n; len <<= 1) {
      const a = -2 * Math.PI / len, wr = Math.cos(a), wi = Math.sin(a);
      for (let i = 0; i < n; i += len) {
        let cr = 1, ci = 0;
        for (let k = 0; k < len / 2; k++) {
          const p = i + k, q = p + len / 2, tr = re[q] * cr - im[q] * ci, ti = re[q] * ci + im[q] * cr;
          re[q] = re[p] - tr; im[q] = im[p] - ti; re[p] += tr; im[p] += ti;
          const ncr = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = ncr;
        }
      }
    }
  }
  const pow2 = (n) => 2 ** Math.floor(Math.log2(Math.max(2, n)));
  const fmtDur = (sec) => { const h = Math.floor(sec / 3600), m = Math.round((sec % 3600) / 60); return h ? `${h} h ${m} min` : `${Math.max(1, Math.round(sec / 60))} min`; };
  const clock = (sec) => { const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = Math.floor(sec % 60); return h ? `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}` : `${m}:${String(s).padStart(2, '0')}`; };

  /* ── demo trace: eyes-closed EEG, where alpha dominates: alpha that waxes and wanes, a little theta, a small
        1/f background and noise (µV). Tested over 60 traces: the 1-rhythm model misses about 26% of the hidden
        signal, a flat line about 103%, a straight line about 183%; more rhythms do worse (too little data) ── */
  function synth(seed, fs = 128, sec = 2) {
    const R = rng(seed), N = fs * sec, x = new Float32Array(N), fa = 9 + R() * 2.5, pa = R() * 6.28, pt = R() * 6.28, comps = [];
    for (let f = 1; f <= 40; f += 1.5) comps.push([f, 4 / Math.sqrt(f) * (0.5 + R()), R() * 6.28]);
    for (let i = 0; i < N; i++) {
      const t = i / fs; let v = (28 + 8 * Math.sin(2 * Math.PI * 0.45 * t + pa)) * Math.sin(2 * Math.PI * fa * t + pa) + 5 * Math.sin(2 * Math.PI * 5.5 * t + pt);
      for (const [f, a, p] of comps) v += a * Math.sin(2 * Math.PI * f * t + p);
      x[i] = v + (R() - 0.5) * 3;
    }
    return { x, fs, label: `Demo trace: eyes-closed EEG with alpha near ${fa.toFixed(1)} Hz` };
  }
  function newDemo(seed) {
    const src = BR.snip || synth(seed || Math.floor(Math.random() * 1e9));
    const P = 16, N = src.x.length, per = Math.floor(N / P);
    BR.demo = { src, P, per, hidden: null, seed: seed || 0 };
  }
  function hide() {
    const D = BR.demo, idx = Array.from({ length: D.P }, (_, i) => i);
    for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
    D.hidden = new Set(idx.slice(0, Math.round(D.P * 0.75)));
  }
  const visMask = (D) => { const N = D.per * D.P, m = new Uint8Array(N); for (let i = 0; i < N; i++) m[i] = D.hidden && D.hidden.has(Math.floor(i / D.per)) ? 0 : 1; return m; };
  function fillFlat(x, vis) { let s = 0, n = 0; for (let i = 0; i < vis.length; i++) if (vis[i]) { s += x[i]; n++; } const m = n ? s / n : 0; return Array.from(vis, () => m); }
  function fillLine(x, vis) {
    const N = vis.length, out = new Array(N);
    for (let i = 0; i < N; i++) {
      if (vis[i]) { out[i] = x[i]; continue; }
      let l = i - 1, r = i + 1; while (l >= 0 && !vis[l]) l--; while (r < N && !vis[r]) r++;
      out[i] = l < 0 && r >= N ? 0 : l < 0 ? x[r] : r >= N ? x[l] : x[l] + (x[r] - x[l]) * (i - l) / (r - l);
    }
    return out;
  }
  // a tiny "rhythm model": greedily fits K sine waves (1–40 Hz) to the visible samples, then predicts the hidden ones
  function fillRhythm(x, vis, fs, K) {
    const idx = []; for (let i = 0; i < vis.length; i++) if (vis[i]) idx.push(i);
    if (!idx.length) return Array.from(vis, () => 0);
    let mu = 0; idx.forEach((i) => { mu += x[i]; }); mu /= idx.length;
    const r = idx.map((i) => x[i] - mu), comps = [], fmax = Math.min(40, fs / 2 - 1);
    for (let k = 0; k < K; k++) {
      let best = null;
      for (let f = 1; f <= fmax; f += 0.25) {
        const w = 2 * Math.PI * f / fs; let ss = 0, cc = 0, sc = 0, ys = 0, yc = 0;
        for (let j = 0; j < idx.length; j++) { const s = Math.sin(w * idx[j]), c = Math.cos(w * idx[j]); ss += s * s; cc += c * c; sc += s * c; ys += r[j] * s; yc += r[j] * c; }
        const det = ss * cc - sc * sc; if (det < 1e-9) continue;
        const a = (ys * cc - yc * sc) / det, b = (yc * ss - ys * sc) / det, g = a * ys + b * yc;
        if (!best || g > best.g) best = { w, a, b, g, f };
      }
      if (!best) break;
      comps.push(best);
      for (let j = 0; j < idx.length; j++) r[j] -= best.a * Math.sin(best.w * idx[j]) + best.b * Math.cos(best.w * idx[j]);
    }
    return Array.from(vis, (_, i) => mu + comps.reduce((s, c) => s + c.a * Math.sin(c.w * i) + c.b * Math.cos(c.w * i), 0));
  }
  function missed(x, p, vis) {
    let m = 0, n = 0; for (let i = 0; i < vis.length; i++) if (!vis[i]) { m += x[i]; n++; }
    if (!n) return null; m /= n; let e = 0, v = 0;
    for (let i = 0; i < vis.length; i++) if (!vis[i]) { e += (x[i] - p[i]) ** 2; v += (x[i] - m) ** 2; }
    return v ? (e / v) * 100 : null;
  }
  function fills(D) {
    const vis = visMask(D), x = D.src.x, fs = D.src.fs;
    return { vis, flat: fillFlat(x, vis), line: fillLine(x, vis), rhythm: fillRhythm(x, vis, fs, BR.K) };
  }
  const METHODS = [['flat', 'Flat line', 'Guesses the average of what it can see. The baseline every model must beat.'], ['line', 'Straight line', 'Joins the visible edges with a straight line. Knows nothing about brain rhythms.'], ['rhythm', 'Rhythm model', 'Learns the rhythms in the visible quarter and continues them into the gaps.']];

  /* ── EDF / EDF+ / BDF on this device ── */
  async function header(file) {
    const u = new Uint8Array(await file.slice(0, 256).arrayBuffer());
    if (u.length < 256) throw new Error('This file is too small to be EDF or BDF.');
    const A = (b, o, n) => { let s = ''; for (let i = o; i < o + n; i++) s += String.fromCharCode(b[i]); return s.trim(); };
    const bdf = u[0] === 255;
    if (!bdf && A(u, 0, 8) !== '0') throw new Error('This is not an EDF, EDF+ or BDF file.');
    // bytes 8–88 (patient identification) are never read
    const hb = parseInt(A(u, 184, 8), 10), nRec0 = parseInt(A(u, 236, 8), 10), dur = parseFloat(A(u, 244, 8)) || 1, ns = parseInt(A(u, 252, 4), 10);
    if (!(ns > 0 && ns < 1024) || hb !== 256 * (ns + 1)) throw new Error('This file\'s header cannot be read as EDF or BDF.');
    const h = new Uint8Array(await file.slice(256, hb).arrayBuffer()); let o = 0;
    const fld = (w) => { const a = []; for (let i = 0; i < ns; i++) a.push(A(h, o + i * w, w)); o += w * ns; return a; };
    const labels = fld(16); fld(80); const dim = fld(8), pmin = fld(8).map(Number), pmax = fld(8).map(Number), dmin = fld(8).map(Number), dmax = fld(8).map(Number); fld(80); const spr = fld(8).map(Number);
    const bps = bdf ? 3 : 2, rec = spr.reduce((a, b) => a + b, 0) * bps;
    if (!(rec > 0)) throw new Error('This file has no signal samples.');
    const avail = Math.floor((file.size - hb) / rec), nRec = nRec0 > 0 ? Math.min(nRec0, avail) : avail;
    if (nRec < 1) throw new Error('This file has a header but no data records.');
    const offs = []; let p = 0; spr.forEach((n) => { offs.push(p); p += n * bps; });
    const chans = labels.map((l, i) => ({ i, label: l || `Signal ${i + 1}`, fs: spr[i] / dur })).filter((c) => !/annotation|status/i.test(c.label) && c.fs >= 64);
    if (!chans.length) throw new Error('No brain-rate signals (64 samples a second or faster) in this file.');
    const pick = chans.findIndex((c) => /eeg|fpz|fp1|fp2|\bfz|\bcz|\bpz|\boz|\bc3|\bc4|\bo1|\bo2|\bf3|\bf4|\bt7|\bt8|\bp3|\bp4|af7|af8|tp9|tp10/i.test(c.label));
    return { name: file.name, bdf, hb, nRec, dur, spr, offs, rec, bps, pmin, pmax, dmin, dmax, dim, chans, pick: pick < 0 ? 0 : pick, seconds: nRec * dur };
  }

  const HANN = {};
  const hann = (n) => HANN[n] || (HANN[n] = Float64Array.from({ length: n }, (_, i) => 0.5 - 0.5 * Math.cos(2 * Math.PI * i / (n - 1))));
  function epochStats(x, fs, wl) {
    const N = x.length; let m = 0; for (let i = 0; i < N; i++) m += x[i]; m /= N;
    let mn = Infinity, mx = -Infinity, ss = 0;
    for (let i = 0; i < N; i++) { const v = x[i] - m; if (v < mn) mn = v; if (v > mx) mx = v; ss += v * v; }
    const sd = Math.sqrt(ss / N), w = hann(wl), P = new Float64Array(wl / 2 + 1); let segs = 0, U = 0;
    for (let j = 0; j < wl; j++) U += w[j] * w[j];
    const re = new Float64Array(wl), im = new Float64Array(wl);
    for (let s0 = 0; s0 + wl <= N; s0 += wl / 2) {
      for (let j = 0; j < wl; j++) { re[j] = (x[s0 + j] - m) * w[j]; im[j] = 0; }
      fft(re, im);
      for (let b = 0; b <= wl / 2; b++) P[b] += re[b] * re[b] + im[b] * im[b];
      segs++;
    }
    const df = fs / wl, k = segs ? 1 / (segs * U * fs) : 0;
    for (let b = 0; b <= wl / 2; b++) P[b] *= k * (b && b < wl / 2 ? 2 : 1);   // one-sided PSD, µV²/Hz
    const bp = {}; let tot = 0;
    BANDS.forEach(([key, , lo, hi]) => { let s = 0; for (let b = Math.ceil(lo / df); b * df < hi && b <= wl / 2; b++) s += P[b] * df; bp[key] = s; tot += s; });
    const rel = {}; BANDS.forEach(([key]) => { rel[key] = tot ? bp[key] / tot : 0; });
    const row = new Float32Array(60);
    for (let r = 0; r < 60; r++) { const lo = 0.5 + r * 0.5, hi = lo + 0.5; let s = 0, n = 0; for (let b = Math.ceil(lo / df); b * df < hi && b <= wl / 2; b++) { s += P[b]; n++; } row[r] = Math.log10((n ? s / n : 0) + 1e-6); }
    return { rel, tot, row, P, df, flat: sd < 0.5, art: mx - mn > 500, ptp: mx - mn };
  }

  async function analyse(file, H, ci) {
    const c = H.chans[ci], i = c.i, n = H.spr[i], fs = c.fs;
    const g = (H.pmax[i] - H.pmin[i]) / ((H.dmax[i] - H.dmin[i]) || 1), off = H.pmin[i] - g * H.dmin[i];
    const u = (H.dim[i] || '').toLowerCase(), unitK = u === 'v' ? 1e6 : u === 'mv' ? 1000 : u === 'nv' ? 0.001 : 1;
    const total = Math.min(H.nRec, Math.floor((12 * 3600) / H.dur) || 1);
    const epochSec = total * H.dur < 1200 ? 4 : 30, eN = Math.max(64, Math.round(epochSec * fs)), wl = pow2(Math.min(2 * fs, eN));
    const ep = new Float32Array(eN), epochs = []; let fill = 0, snip = null, Psum = null, nClean = 0, df = 0;
    const CH = Math.max(1, Math.floor(4e6 / H.rec));
    for (let r0 = 0; r0 < total; r0 += CH) {
      const m = Math.min(CH, total - r0), u8 = new Uint8Array(await file.slice(H.hb + r0 * H.rec, H.hb + (r0 + m) * H.rec).arrayBuffer()), dv = new DataView(u8.buffer);
      for (let r = 0; r < m; r++) {
        const base = r * H.rec + H.offs[i];
        for (let s = 0; s < n; s++) {
          let d;
          if (H.bdf) { const b = base + s * 3; if (b + 2 >= u8.length) break; d = u8[b] | (u8[b + 1] << 8) | (u8[b + 2] << 16); if (d & 0x800000) d -= 0x1000000; }
          else { const b = base + s * 2; if (b + 1 >= u8.length) break; d = dv.getInt16(b, true); }
          ep[fill++] = (d * g + off) * unitK;
          if (fill === eN) {
            const st = epochStats(ep, fs, wl);
            epochs.push({ rel: st.rel, row: st.row, art: st.art || st.flat, flat: st.flat });
            if (!st.art && !st.flat) {
              if (!Psum) { Psum = new Float64Array(st.P.length); df = st.df; }
              for (let b = 0; b < st.P.length; b++) Psum[b] += st.P[b];
              nClean++;
              if (!snip) { const k = Math.min(eN, Math.round(2 * fs)); snip = { x: Float32Array.from(ep.subarray(0, k)), fs, label: `2 seconds of ${c.label} from your file` }; }
            }
            fill = 0;
          }
        }
      }
      BR.prog = Math.min(1, (r0 + m) / total);
      const pe = document.getElementById('br-prog'); if (pe) pe.textContent = `Reading… ${Math.round(BR.prog * 100)}%`;
      await new Promise((res) => setTimeout(res, 0));
    }
    if (!epochs.length) throw new Error('The recording is shorter than one analysis window.');
    const mean = Psum ? Array.from(Psum, (v) => v / nClean) : null;
    let alphaPeak = null;
    if (mean) {
      let bi = -1, bv = 0; for (let b = Math.ceil(7 / df); b * df <= 13; b++) if (mean[b] > bv && mean[b] > mean[b - 1] && mean[b] >= mean[b + 1]) {   // a real bump, not the slope at the edge of the range
        bv = mean[b]; bi = b; }
      const edge = []; for (let b = Math.ceil(4.5 / df); b * df < 6.5; b++) edge.push(mean[b]); for (let b = Math.ceil(14 / df); b * df < 17; b++) edge.push(mean[b]);
      const base = edge.reduce((a, b) => a + b, 0) / (edge.length || 1);
      if (bi > 0 && base > 0 && bv / base >= 1.3) {
        // the steps between bins can be a full 1 Hz, so read the top of a curve through the peak and its two neighbours
        const l = Math.log(mean[bi - 1] + 1e-12), c0 = Math.log(bv + 1e-12), r = Math.log(mean[bi + 1] + 1e-12), k = l - 2 * c0 + r, sh = k < 0 ? Math.max(-0.5, Math.min(0.5, (l - r) / (2 * k))) : 0;
        alphaPeak = +((bi + sh) * df).toFixed(1);
      }
    }
    const clean = epochs.filter((e) => !e.art), relMean = {};
    BANDS.forEach(([k]) => { relMean[k] = clean.length ? clean.reduce((a, e) => a + e.rel[k], 0) / clean.length : null; });
    const slow = clean.length ? clean.filter((e) => e.rel.delta >= 0.5).length / clean.length : null;
    return { name: H.name, chan: c.label, fs, epochSec, epochs, seconds: total * H.dur, cut: total < H.nRec, mean, df, alphaPeak, artPct: (epochs.length - clean.length) / epochs.length * 100, slowPct: slow == null ? null : slow * 100, relMean, snip };
  }

  /* ── charts ── */
  function speedChart() {
    const X0 = 64, X1 = 500, Y0 = 18, Y1 = 250, lx = (t) => X0 + (Math.log10(t) + 3) / 4 * (X1 - X0), ly = (s) => Y0 + (Math.log10(s) - Math.log10(0.5)) / 2 * (Y1 - Y0);
    const xt = [[0.001, '1 ms'], [0.01, '10 ms'], [0.1, '100 ms'], [1, '1 s'], [10, '10 s']], yt = [[1, '1 mm'], [10, '1 cm'], [50, '5 cm']];
    const off = { eeg: [10, 4], meg: [10, -6], ieeg: [10, 4], fmri: [10, 4], fnirs: [10, 4] };
    return `<svg class="brc-chart" viewBox="0 0 520 290" role="img" aria-label="How fast and how sharp each method is: EEG, MEG and intracranial EEG are fastest; intracranial EEG and fMRI are sharpest; fNIRS and EEG are the most portable">
      ${xt.map(([t, l]) => `<line class="br-grid" x1="${lx(t)}" x2="${lx(t)}" y1="${Y0}" y2="${Y1}"/><text class="br-ax" x="${lx(t)}" y="${Y1 + 16}" text-anchor="middle">${l}</text>`).join('')}
      ${yt.map(([s, l]) => `<line class="br-grid" x1="${X0}" x2="${X1}" y1="${ly(s)}" y2="${ly(s)}"/><text class="br-ax" x="${X0 - 6}" y="${ly(s) + 4}" text-anchor="end">${l}</text>`).join('')}
      <text class="br-ax" x="${(X0 + X1) / 2}" y="284" text-anchor="middle">Speed: how quickly it can follow a change (faster to the left)</text>
      <text class="br-ax" transform="translate(12 ${(Y0 + Y1) / 2}) rotate(-90)" text-anchor="middle">Detail (sharper higher)</text>
      ${Object.entries(DEV).map(([k, d]) => `<g class="br-dot${BR.dev === k ? ' on' : ''}" data-act="br-dev" data-k="${k}" tabindex="0" role="button" aria-label="${d.n}: ${esc(d.speed)}; ${esc(d.detail)}"><title>${d.n}: ${esc(d.speed)} · ${esc(d.detail)}</title>
        <circle cx="${lx(d.t)}" cy="${ly(d.s)}" r="14" class="br-hit"/><circle cx="${lx(d.t)}" cy="${ly(d.s)}" r="${BR.dev === k ? 7 : 5.5}"/>
        <text x="${lx(d.t) + off[k][0]}" y="${ly(d.s) + off[k][1]}">${d.n}</text></g>`).join('')}
    </svg>`;
  }
  function demoSvg() {
    const D = BR.demo; if (!D) return '';
    const x = D.src.x, N = D.per * D.P, W = 520, H = 170, pad = 8;
    const F = D.hidden && D.filled ? fills(D) : null, pred = F ? F[BR.method] : null;
    let lo = Infinity, hi = -Infinity; for (let i = 0; i < N; i++) { lo = Math.min(lo, x[i]); hi = Math.max(hi, x[i]); }
    if (pred) for (let i = 0; i < N; i++) { lo = Math.min(lo, pred[i]); hi = Math.max(hi, pred[i]); }
    const sx = (i) => pad + i / (N - 1) * (W - 2 * pad), sy = (v) => H - pad - (v - lo) / ((hi - lo) || 1) * (H - 2 * pad);
    const seg = (arr, keep) => { let d = '', on = false; for (let i = 0; i < N; i++) { if (keep(i)) { d += `${on ? 'L' : 'M'}${sx(i).toFixed(1)} ${sy(arr[i]).toFixed(1)}`; on = true; } else on = false; } return d; };
    const isHid = (i) => D.hidden && D.hidden.has(Math.floor(i / D.per));
    const rects = D.hidden ? [...D.hidden].map((p) => `<rect class="br-mask" x="${sx(p * D.per)}" y="2" width="${sx((p + 1) * D.per - 1) - sx(p * D.per)}" height="${H - 4}"/>`).join('') : '';
    return `<svg class="brc-chart br-demo" viewBox="0 0 ${W} ${H}" role="img" aria-label="EEG trace in 16 patches${D.hidden ? ', 12 of them hidden' : ''}${pred ? `, filled by the ${BR.method} method` : ''}">
      ${rects}
      <path class="br-sig" d="${seg(x, (i) => !isHid(i))}"/>
      ${pred ? `<path class="br-true" d="${seg(x, isHid)}"/><path class="br-pred" d="${seg(pred, isHid)}"/>` : ''}
    </svg>`;
  }
  function specCanvas() { return BR.res ? `<canvas id="br-spec" class="br-spec" width="720" height="150" role="img" aria-label="Spectrogram: time left to right, frequency 0.5 to 30 Hz bottom to top, brighter means more power"></canvas>` : ''; }
  function rgbOf(v, fb) {
    const c = document.createElement('canvas').getContext('2d'); if (!c) return [0, 170, 190];
    c.fillStyle = fb; c.fillStyle = (v || '').trim() || fb; const s = c.fillStyle;
    if (/^#[0-9a-f]{6}$/i.test(s)) return [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
    const m = String(s).match(/[\d.]+/g); return m ? m.slice(0, 3).map(Number) : [0, 170, 190];
  }
  function drawSpec() {
    const cv = document.getElementById('br-spec'); if (!cv || !BR.res) return;
    const R = BR.res, E = R.epochs, ctx = cv.getContext('2d'); if (!ctx) return;
    const cs = getComputedStyle(document.body), lo = rgbOf(cs.getPropertyValue('--card'), '#ffffff'), hi = rgbOf(cs.getPropertyValue('--accent'), '#0aa5b8'), bad = rgbOf(cs.getPropertyValue('--dim'), '#888888');
    const vals = []; E.forEach((e) => { if (!e.art) for (let r = 0; r < 60; r += 3) vals.push(e.row[r]); });
    vals.sort((a, b) => a - b);
    const q = (p) => vals.length ? vals[Math.min(vals.length - 1, Math.floor(p * vals.length))] : 0, v0 = q(0.05), v1 = q(0.97);
    const W = cv.width, Ht = cv.height, cols = Math.min(W, E.length), img = ctx.createImageData(W, Ht);
    for (let x = 0; x < W; x++) {
      const e0 = Math.floor(x / W * E.length), e1 = Math.max(e0 + 1, Math.floor((x + 1) / W * E.length)), grp = E.slice(e0, e1), art = grp.every((e) => e.art);
      for (let y = 0; y < Ht; y++) {
        const r = Math.min(59, Math.floor((Ht - 1 - y) / Ht * 60)); let v = 0, n = 0;
        grp.forEach((e) => { if (!e.art) { v += e.row[r]; n++; } });
        const t = art || !n ? null : Math.max(0, Math.min(1, ((v / n) - v0) / ((v1 - v0) || 1))), o = (y * W + x) * 4;
        const col = t == null ? ((x + y) % 6 < 3 ? bad : lo) : lo.map((c, k) => Math.round(c + (hi[k] - c) * t));
        img.data[o] = col[0]; img.data[o + 1] = col[1]; img.data[o + 2] = col[2]; img.data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    void cols;
  }
  function meanSpecSvg() {
    const R = BR.res; if (!R || !R.mean) return '<p class="fine">No clean stretches to average: every window looked like an artefact or a flat line.</p>';
    const W = 520, H = 190, X0 = 46, X1 = 510, Y0 = 22, Y1 = 160, pts = [];
    for (let b = Math.ceil(0.5 / R.df); b * R.df <= 30; b++) pts.push([b * R.df, Math.log10(R.mean[b] + 1e-6)]);
    const ys = pts.map((p) => p[1]), lo = Math.min(...ys), hi = Math.max(...ys);
    const sx = (f) => X0 + (f - 0.5) / 29.5 * (X1 - X0), sy = (v) => Y1 - (v - lo) / ((hi - lo) || 1) * (Y1 - Y0 - 16);
    const d = pts.map((p, i) => `${i ? 'L' : 'M'}${sx(p[0]).toFixed(1)} ${sy(p[1]).toFixed(1)}`).join('');
    BR._ms = { pts, sx, sy, X0, X1 };
    return `<svg class="brc-chart" id="br-ms" viewBox="0 0 ${W} ${H}" role="img" aria-label="Average spectrum of the clean parts of the recording${R.alphaPeak ? `, with an alpha peak at ${R.alphaPeak} Hz` : ''}">
      ${BANDS.map(([k, l, a, b], i) => `<rect class="br-band${i % 2 ? '' : ' alt'}" x="${sx(a)}" y="${Y0 - 14}" width="${sx(b) - sx(a)}" height="${Y1 - Y0 + 14}"/><text class="br-ax" x="${(sx(a) + sx(b)) / 2}" y="${Y0 - 3}" text-anchor="middle">${l}</text>`).join('')}
      ${[1, 4, 8, 12, 15, 20, 25, 30].map((f) => `<text class="br-ax" x="${sx(f)}" y="${Y1 + 15}" text-anchor="middle">${f}</text>`).join('')}
      <text class="br-ax" x="${(X0 + X1) / 2}" y="${H - 4}" text-anchor="middle">Frequency (Hz)</text>
      <text class="br-ax" transform="translate(12 ${(Y0 + Y1) / 2}) rotate(-90)" text-anchor="middle">Power (log)</text>
      <path class="br-line" d="${d}"/>
      ${R.alphaPeak ? `<circle class="br-peak" cx="${sx(R.alphaPeak)}" cy="${sy(Math.log10(R.mean[Math.round(R.alphaPeak / R.df)] + 1e-6))}" r="4.5"/>` : ''}
      <line id="br-ms-x" class="br-cross" x1="0" x2="0" y1="${Y0}" y2="${Y1}" visibility="hidden"/>
    </svg><p class="fine br-tip" id="br-ms-tip" aria-live="polite">Point at the line to read a frequency.</p>`;
  }

  /* ── tabs ── */
/* ── the open release of the 2026 brain model: sizes, inputs, licence, a study path ── */
  const REL_SIZES = [['Extra tiny', '6 layers', '1.6 million', '46 million'], ['Tiny', '12 layers', '5.3 million', '50 million'], ['Small', '12 layers', '21 million', '66 million'], ['Base', '12 layers', '85 million', '130 million'], ['Large, not out yet', '24 layers', '308 million', '354 million']];
  const REL_IN = [['EEG', '200', '0.1–75 Hz, mains hum removed', '8 s', 'Half a second of one channel', 'Where each electrode sits on the head'],
    ['MEG', '200', 'As EEG', '8 s', 'Half a second of one sensor', 'Where each sensor sits, which way it faces, and its type'],
    ['Intracranial EEG', '500', '0.1–200 Hz, mains hum removed', '8 s', 'Half a second of one contact', 'Where each contact sits; its brain region if known'],
    ['fMRI', '1', 'Slow drift removed', '16 s', 'Two seconds of one cortex region', 'A standard map of the cortex'],
    ['fNIRS', '5', '0.01–0.5 Hz', '16 s', 'Two seconds of one light path', 'Where each light source and detector pair sits']];
  function releaseCard() {
    return `<section class="card"><h3 class="pr-h" style="margin-top:0">What the open release includes</h3>
      <p class="fine">The same 2026 model was released in the open in December 2026: its code, its trained weights in four sizes, and tutorial notebooks. Myo has no affiliation with its authors.</p>
      <table class="br-tab"><caption class="fine">Sizes. Parts are the numbers the model learned; the last column adds the input layer for each kind of device.</caption>
        <thead><tr><th scope="col">Size</th><th scope="col">Depth</th><th scope="col">Parts</th><th scope="col">With input layers</th></tr></thead>
        <tbody>${REL_SIZES.map(([a, b, c, d]) => `<tr><th scope="row">${a}</th><td>${b}</td><td class="num">${c}</td><td class="num">${d}</td></tr>`).join('')}</tbody></table>
      <p class="fine" style="margin:10px 0 2px">What it expects from each device. Each recording is cut into short pieces, and each piece of one channel becomes one token the model reads.</p>
      <div class="br-scroll" tabindex="0" role="region" aria-label="What the model expects from each device"><table class="br-tab">
        <thead><tr><th scope="col">Device</th><th scope="col">Samples a second</th><th scope="col">Filter</th><th scope="col">Window</th><th scope="col">One token</th><th scope="col">It also needs</th></tr></thead>
        <tbody>${REL_IN.map(([a, b, c, d, e, f]) => `<tr><th scope="row">${a}</th><td class="num">${b}</td><td>${c}</td><td class="num">${d}</td><td>${e}</td><td>${f}</td></tr>`).join('')}</tbody></table></div>
      <ul class="pr-notes">
        <li><b>Code:</b> open under the MIT licence, so anyone may use and change it, commercial use included.</li>
        <li><b>Trained weights:</b> CC BY-NC 4.0, which allows non-commercial use only. Myo is a commercial product, so it does not run or ship them. You can run them yourself for research or study.</li>
        <li>The first released weights were trained on part of the data; the authors say updated ones and the large size are coming.</li>
        <li>The tutorial notebooks run on an ordinary laptop processor in a few minutes, with the tiny size.</li>
        <li>Its sleep and seizure results are research figures. The weights are not cleared for diagnosis or any medical use, and neither is anything Myo shows here.</li>
      </ul>
      <h3 class="pr-h">Learn it in three steps</h3>
      <ol class="br-steps">
        <li><b>Here, about 10 minutes.</b> The Devices tab, then this tab's demo: hide three quarters of a trace and watch three ways of filling it in.</li>
        <li><b>The release's notebooks, about 15 minutes.</b> Decoding from EEG and MEG, intracranial EEG, fNIRS and fMRI, each on a laptop processor.</li>
        <li><b>The paper.</b> How hiding pieces of recordings from five devices teaches one model a shared space. Then open Your file: Myo can prepare an EEG recording in the format the model expects.</li>
      </ol></section>`;
  }

  /* ── model-ready EEG: the published EEG steps, done on this device, saved as a NumPy .npz ── */
  const MR_MAX_SEC = 600, MR_MAX_CH = 64, MR_FS = 200, MR_WIN = 1600;
  const SITE = /^(fp|af|f|fc|ft|c|cp|tp|t|p|po|o|i|n)(z|[1-9]|10)$/i;
  function siteOf(label) {
    const parts = String(label || '').replace(/^\s*(eeg|eog)\s*/i, '').split(/\s*[-–:/]\s*/);
    const a = (parts[0] || '').replace(/[^a-z0-9]/gi, ''), b = (parts[1] || '').replace(/[^a-z0-9]/gi, '');
    if (!SITE.test(a)) return null;
    return { site: a.slice(0, -1).toUpperCase().replace('FP', 'Fp') + a.slice(-1).toLowerCase().replace(/^(\d)$/, '$1'), bipolar: SITE.test(b) };
  }
  function readyInfo(H) {
    const named = H.chans.map((c) => ({ c, s: siteOf(c.label) })).filter((x) => x.s).slice(0, MR_MAX_CH);
    const sec = Math.min(H.seconds, MR_MAX_SEC), windows = Math.floor(sec / 8);
    return { named, bip: named.filter((x) => x.s.bipolar).length, low: named.filter((x) => x.c.fs < MR_FS).length, sec, windows, tokens: named.length * 16, cut: H.seconds > MR_MAX_SEC };
  }
  function readyCard(H) {
    const R = readyInfo(H), ok = R.named.length && R.windows;
    const row = (k, v, st) => `<li><span class="pill pill-${st}">${st === 'good' ? 'Ready' : st === 'warn' ? 'Check' : 'Missing'}</span><div><b>${k}</b><small>${v}</small></div></li>`;
    return `<section class="card"><div class="card-h"><h3 class="pr-h" style="margin:0">Model-ready check</h3>${BR.mr ? `<span class="muted small">${esc(BR.mr)}</span>` : ''}</div>
      <p class="fine">Whether this recording fits the EEG input of the 2026 open brain model described on the One model tab, worked out from the file's header on this device.</p>
      <ul class="br-ready">
        ${row('Channels it can place', R.named.length ? `${R.named.length} of ${H.chans.length} signals have a standard electrode name${R.bip ? `; ${R.bip === 1 ? '1 of them is a difference between two sites, so its position is' : `${R.bip} of them are differences between two sites, so their positions are`} approximate` : ''}${H.chans.length > MR_MAX_CH && R.named.length === MR_MAX_CH ? `; Myo takes the first ${MR_MAX_CH}` : ''}` : 'No signal has a standard electrode name such as Fp1, Cz or O2, so the model cannot place them', R.named.length ? (R.bip ? 'warn' : 'good') : 'bad')}
        ${row('Samples a second', R.low ? `${R.low} channel${R.low === 1 ? ' records' : 's record'} below 200 a second; Myo stretches them to 200, but they carry nothing above half their own rate` : 'All at 200 a second or more; Myo brings them to exactly 200', R.low ? 'warn' : 'good')}
        ${row('Length', R.windows ? `${R.windows} eight-second window${R.windows === 1 ? '' : 's'}${R.cut ? ` from the first ${MR_MAX_SEC / 60} minutes` : ''}, ${R.tokens} tokens in each` : 'Shorter than one eight-second window', R.windows ? 'good' : 'bad')}
      </ul>
      <p class="fine">Preparing follows the published EEG steps: band-pass 0.1–75 Hz, remove 50 and 60 Hz mains hum, bring to 200 samples a second, scale each channel by its median and middle half (clipped at ±20), and cut into eight-second windows. It saves one NumPy file to your downloads, holding the windows, the electrode names and these settings. Nothing is uploaded or stored in Myo, and the patient part of the file header is never read.</p>
      <p class="fine">To run the model you still add each electrode's 3D position, which standard EEG software gives by name. The release's own processor is the reference; check Myo's output against it before relying on it. This is for research and study, not diagnosis.</p>
      <div class="pr-chips"><button type="button" data-act="br-ready" ${ok && !BR.busy ? '' : 'disabled'}>${icon('download', 14)} ${BR.busy === 'mr' ? 'Preparing…' : 'Prepare model-ready windows'}</button> <span class="fine" id="br-mr-prog" aria-live="polite"></span></div>
    </section>`;
  }
  // second-order sections (RBJ cookbook), run forward then backward so nothing shifts in time
  function biquad(type, f0, fs, Q) {
    const w = 2 * Math.PI * f0 / fs, c = Math.cos(w), al = Math.sin(w) / (2 * Q);
    let b0, b1, b2; const a0 = 1 + al, a1 = -2 * c, a2 = 1 - al;
    if (type === 'hp') { b0 = (1 + c) / 2; b1 = -(1 + c); b2 = (1 + c) / 2; }
    else if (type === 'lp') { b0 = (1 - c) / 2; b1 = 1 - c; b2 = (1 - c) / 2; }
    else { b0 = 1; b1 = -2 * c; b2 = 1; }
    return [b0 / a0, b1 / a0, b2 / a0, a1 / a0, a2 / a0];
  }
  function runBq(x, k, back) {
    const [b0, b1, b2, a1, a2] = k, n = x.length; let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    for (let j = 0; j < n; j++) { const i = back ? n - 1 - j : j, v = x[i], y = b0 * v + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = v; y2 = y1; y1 = y; x[i] = y; }
  }
  function prepChannel(raw, fs) {
    const x = Float64Array.from(raw); const s0 = Float64Array.from(x).sort(), med0 = s0[s0.length >> 1];
    for (let i = 0; i < x.length; i++) x[i] -= med0;
    const ks = [biquad('hp', 0.1, fs, Math.SQRT1_2), biquad('lp', Math.min(75, 0.45 * fs), fs, Math.SQRT1_2)];
    [50, 60].forEach((f) => { if (f < 0.48 * fs) ks.push(biquad('notch', f, fs, 30)); });
    ks.forEach((k) => { runBq(x, k, false); runBq(x, k, true); });
    const n = Math.floor(x.length / fs * MR_FS), y = new Float32Array(n), r = fs / MR_FS;
    for (let k = 0; k < n; k++) { const t = k * r, i = Math.floor(t), f = t - i; y[k] = i + 1 < x.length ? x[i] * (1 - f) + x[i + 1] * f : x[Math.min(i, x.length - 1)]; }
    const s = Float32Array.from(y).sort(), q = (p) => s[Math.min(s.length - 1, Math.floor(p * (s.length - 1)))], med = q(0.5), iqr = (q(0.75) - q(0.25)) || 1;
    for (let k = 0; k < n; k++) { const v = (y[k] - med) / iqr; y[k] = v > 20 ? 20 : v < -20 ? -20 : v; }
    return y;
  }
  async function readChannels(file, H, idx, sec) {
    const out = idx.map((i) => new Float64Array(Math.round(sec / H.dur) * H.spr[i])), fill = idx.map(() => 0);
    const G = idx.map((i) => { const g = (H.pmax[i] - H.pmin[i]) / ((H.dmax[i] - H.dmin[i]) || 1); return [g, H.pmin[i] - g * H.dmin[i]]; });
    const total = Math.min(H.nRec, Math.round(sec / H.dur)), CH = Math.max(1, Math.floor(4e6 / H.rec));
    for (let r0 = 0; r0 < total; r0 += CH) {
      const m = Math.min(CH, total - r0), u8 = new Uint8Array(await file.slice(H.hb + r0 * H.rec, H.hb + (r0 + m) * H.rec).arrayBuffer()), dv = new DataView(u8.buffer);
      for (let r = 0; r < m; r++) idx.forEach((i, j) => {
        const base = r * H.rec + H.offs[i], [g, off] = G[j];
        for (let s = 0; s < H.spr[i]; s++) {
          let d;
          if (H.bdf) { const b = base + s * 3; if (b + 2 >= u8.length) return; d = u8[b] | (u8[b + 1] << 8) | (u8[b + 2] << 16); if (d & 0x800000) d -= 0x1000000; }
          else { const b = base + s * 2; if (b + 1 >= u8.length) return; d = dv.getInt16(b, true); }
          if (fill[j] < out[j].length) out[j][fill[j]++] = d * g + off;
        }
      });
      const pe = document.getElementById('br-mr-prog'); if (pe) pe.textContent = `Reading… ${Math.round(Math.min(1, (r0 + m) / total) * 60)}%`;
      await new Promise((res) => setTimeout(res, 0));
    }
    return out.map((a, j) => a.subarray(0, fill[j]));
  }
  // a NumPy .npy inside an uncompressed zip (.npz), so one download holds data, names and settings
  function npy(descr, shape, bytes) {
    let h = `{'descr': '${descr}', 'fortran_order': False, 'shape': (${shape.join(', ')}${shape.length === 1 ? ',' : ''}), }`;
    const pad = 64 - ((10 + h.length + 1) % 64); h += ' '.repeat(pad % 64) + '\n';
    const out = new Uint8Array(10 + h.length + bytes.length);
    out.set([0x93, 78, 85, 77, 80, 89, 1, 0, h.length & 255, h.length >> 8]); for (let i = 0; i < h.length; i++) out[10 + i] = h.charCodeAt(i);
    out.set(bytes, 10 + h.length); return out;
  }
  function utf32(strs, w) { const b = new Uint8Array(strs.length * w * 4), dv = new DataView(b.buffer); strs.forEach((s, i) => { [...s].slice(0, w).forEach((ch, j) => dv.setUint32((i * w + j) * 4, ch.codePointAt(0), true)); }); return b; }
  let CRC = null;
  function crc32(u) { if (!CRC) { CRC = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; CRC[n] = c >>> 0; } } let c = 0xFFFFFFFF; for (let i = 0; i < u.length; i++) c = CRC[(c ^ u[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
  function zipStore(files) {
    const parts = [], cen = []; let off = 0;
    files.forEach(([name, data]) => {
      const nm = new TextEncoder().encode(name), crc = crc32(data), lh = new Uint8Array(30 + nm.length), dv = new DataView(lh.buffer);
      dv.setUint32(0, 0x04034b50, true); dv.setUint16(4, 20, true); dv.setUint32(14, crc, true); dv.setUint32(18, data.length, true); dv.setUint32(22, data.length, true); dv.setUint16(26, nm.length, true); lh.set(nm, 30);
      const ch = new Uint8Array(46 + nm.length), cv = new DataView(ch.buffer);
      cv.setUint32(0, 0x02014b50, true); cv.setUint16(4, 20, true); cv.setUint16(6, 20, true); cv.setUint32(16, crc, true); cv.setUint32(20, data.length, true); cv.setUint32(24, data.length, true); cv.setUint16(28, nm.length, true); cv.setUint32(42, off, true); ch.set(nm, 46);
      parts.push(lh, data); cen.push(ch); off += lh.length + data.length;
    });
    const cs = cen.reduce((a, c) => a + c.length, 0), end = new Uint8Array(22), ev = new DataView(end.buffer);
    ev.setUint32(0, 0x06054b50, true); ev.setUint16(8, files.length, true); ev.setUint16(10, files.length, true); ev.setUint32(12, cs, true); ev.setUint32(16, off, true);
    return new Blob([...parts, ...cen, end], { type: 'application/zip' });
  }
  async function prepareReady(file, H) {
    const R = readyInfo(H), sec = R.windows * 8, idx = R.named.map((x) => x.c.i);
    const raw = await readChannels(file, H, idx, sec), C = idx.length, W = R.windows, X = new Float32Array(W * C * MR_WIN);
    for (let j = 0; j < C; j++) {
      const y = prepChannel(raw[j], H.chans.find((c) => c.i === idx[j]).fs);
      for (let w = 0; w < W; w++) X.set(y.subarray(w * MR_WIN, Math.min((w + 1) * MR_WIN, y.length)), (w * C + j) * MR_WIN);
      const pe = document.getElementById('br-mr-prog'); if (pe) pe.textContent = `Preparing… ${60 + Math.round((j + 1) / C * 40)}%`;
      await new Promise((res) => setTimeout(res, 0));
    }
    const names = R.named.map((x) => x.s.site), labels = R.named.map((x) => x.c.label);
    const info = JSON.stringify({ made_by: 'Myo Brain recordings', made: dayKey(), sfreq: MR_FS, window_s: 8, token_s: 0.5, shape: 'windows x channels x samples', windows: W, channels: C,
      steps: ['median removed', 'band-pass 0.1-75 Hz (2nd-order high- and low-pass, forward and backward)', 'notch 50 and 60 Hz (Q 30) where below Nyquist', 'linear resampling to 200 Hz', 'robust scaling per channel: (x - median) / interquartile range', 'clipped at +/-20'],
      positions: 'not included: add 3D positions from a standard 10-20 montage by electrode name', bipolar_channels: R.bip, note: 'For research and study, not diagnosis. Check against the reference processor before use.' });
    const W16 = Math.max(4, ...names.map((s) => s.length)), WL = Math.max(4, ...labels.map((s) => s.length)), WI = info.length;
    return zipStore([
      ['x.npy', npy('<f4', [W, C, MR_WIN], new Uint8Array(X.buffer))],
      ['ch_names.npy', npy(`<U${W16}`, [C], utf32(names, W16))],
      ['ch_labels.npy', npy(`<U${WL}`, [C], utf32(labels, WL))],
      ['info.npy', npy(`<U${WI}`, [], utf32([info], WI))]
    ]);
  }

  function devicesTab() {
    const d = DEV[BR.dev];
    return `<p class="pr-lead">Doctors and researchers record the brain in five main ways. Each sees it at its own speed and sharpness, which is why brain science has been split across different datasets, models and methods.${cite(['sej'])}</p>
      <div class="br-two">
        <section class="card"><h3 class="pr-h" style="margin-top:0">Speed against detail</h3>${speedChart()}<p class="fine">Typical values; real systems vary. Tap a method to read about it.</p></section>
        <section class="card br-dev" aria-live="polite">
          <div class="pr-chips" role="group" aria-label="Method">${Object.entries(DEV).map(([k, x]) => `<button type="button" aria-pressed="${BR.dev === k}" data-act="br-dev" data-k="${k}">${x.n}</button>`).join('')}</div>
          <h2 style="margin:12px 0 2px">${d.n} <span class="muted" style="font-weight:400;font-size:14px">${esc(d.long)}</span></h2>
          <p>${esc(d.what)}${cite(d.src)}</p>
          <dl class="br-dl"><dt>Where</dt><dd>${esc(d.where)}</dd><dt>Speed</dt><dd>${esc(d.speed)}</dd><dt>Detail</dt><dd>${esc(d.detail)}</dd><dt>Depth</dt><dd>${esc(d.deep)}</dd><dt>At home</dt><dd>${esc(d.home)}</dd><dt>Cost</dt><dd>${esc(d.cost)}</dd><dt>Used for</dt><dd>${esc(d.use)}</dd><dt>In Myo</dt><dd>${esc(d.myo)}</dd></dl>
        </section>
      </div>
      <section class="card"><h3 class="pr-h" style="margin-top:0">The rhythms EEG picks up</h3>
        <ul class="br-bands">${BANDS.map(([k, l, a, b]) => `<li><b>${l}</b> <span class="num muted">${a}–${b} Hz</span> <span>${esc(BAND_NOTE[k])}</span></li>`).join('')}</ul>
        <p class="fine">Alpha grows when the eyes close and fades when they open or when attention turns outward; its peak frequency differs between people.${cite(['klim', 'cohen'])}</p></section>`;
  }
  function modelTab() {
    if (!BR.demo) newDemo(7);
    const D = BR.demo, F = D.hidden && D.filled ? fills(D) : null;
    const errs = F ? METHODS.map(([k]) => [k, missed(D.src.x, F[k], F.vis)]) : null;
    const best = errs ? errs.reduce((a, b) => (b[1] != null && (a[1] == null || b[1] < a[1]) ? b : a)) : null;
    return `<p class="pr-lead">A foundation model learns from huge amounts of unlabelled data first, then adapts to many tasks. Brain models do this by hiding parts of recordings and learning to fill them in, the way text models learn by predicting missing words. An earlier EEG model learned this way from thousands of hours of recordings.${cite(['bendr'])}</p>
      <section class="card"><h3 class="pr-h" style="margin-top:0">How one model reads every device</h3>
        <ol class="br-steps"><li><b>Gather</b> recordings from EEG, MEG, intracranial EEG, fMRI and fNIRS.</li><li><b>Cut</b> each recording into short patches.</li><li><b>Hide</b> three quarters of the patches.</li><li><b>Predict</b> the hidden patches, and what the person was seeing or hearing.</li><li><b>Adapt</b> the trained model to each task: scoring sleep, spotting seizures, decoding what someone typed or saw.</li></ol>
        <p class="fine">Bigger versions fill in the hidden activity more accurately, and the better they fill in, the better they do on tasks.</p></section>
      <section class="card"><h3 class="pr-h" style="margin-top:0">Try it: hide three quarters, then fill them in</h3>
        <p class="fine">${esc(D.src.label)}. 16 patches${D.hidden ? `, ${D.hidden.size} hidden` : ''}. This is a small teaching demo that runs on this device, not the research model.</p>
        ${demoSvg()}
        ${F ? `<p class="br-key"><i class="k-sig"></i>What the model could see <i class="k-true"></i>The hidden truth <i class="k-pred"></i>The model's guess</p>` : ''}
        <div class="pr-chips" role="group" aria-label="Demo" style="margin:8px 0">
          <button type="button" data-act="br-new">${icon('rotate', 14)} New trace</button>
          <button type="button" data-act="br-hide">${D.hidden ? 'Hide a different 3/4' : 'Hide 3/4'}</button>
          <button type="button" data-act="br-fill" ${D.hidden ? '' : 'disabled'} aria-pressed="${!!D.filled}">Fill in</button>
          ${BR.snip ? `<button type="button" data-act="br-snip-off">Use a demo trace</button>` : ''}
        </div>
        ${F ? `<div class="pr-opt"><span class="fine">Method</span><div class="pr-chips" role="group" aria-label="Method">${METHODS.map(([k, l]) => `<button type="button" aria-pressed="${BR.method === k}" data-act="br-method" data-k="${k}">${l}</button>`).join('')}</div>
          <p class="fine">${esc(METHODS.find((m) => m[0] === BR.method)[2])}</p></div>
          ${BR.method === 'rhythm' ? `<div class="pr-opt"><span class="fine">Model size: how many rhythms it may learn</span><div class="pr-chips" role="group" aria-label="Model size">${[1, 2, 6, 24].map((k) => `<button type="button" aria-pressed="${BR.K === k}" data-act="br-k" data-k="${k}">${k}</button>`).join('')}</div></div>` : ''}
          <table class="br-tab"><caption class="fine">Share of the hidden signal each method got wrong (lower is better)</caption><thead><tr><th scope="col">Method</th><th scope="col">Missed</th></tr></thead><tbody>
            ${errs.map(([k, e]) => `<tr${best && best[0] === k ? ' class="on"' : ''}><th scope="row">${METHODS.find((m) => m[0] === k)[1]}${k === 'rhythm' ? ` (${BR.K})` : ''}</th><td class="num">${e == null ? '—' : `${Math.min(e, 999).toFixed(0)}%`}</td></tr>`).join('')}
          </tbody></table>
          <p class="fine">Try a bigger model here: it usually gets worse. A quarter of two seconds is too little data, so the extra rhythms fit noise. Research models can grow to hundreds of millions of parts only because they learn from more than 100,000 hours of recordings first.</p>` : ''}
      </section>
      <section class="card"><h3 class="pr-h" style="margin-top:0">What one 2026 open model reported</h3>
        <p class="fine">Figures from the authors' preprint. It has not been peer reviewed or independently repeated yet, and the recordings come from research and clinical equipment, not consumer headbands.</p>
        <table class="br-tab"><tbody>
          <tr><th scope="row">Learned from</th><td>113,000 hours of recordings from 526 studies and over 35,000 people, on all five kinds of device</td></tr>
          <tr><th scope="row">Tested on</th><td>74 tasks in 7 areas (vision, hearing and language, movement, executive function, brain states, clinical, traits). Ranked first on each device among 60 models the authors compared.</td></tr>
          <tr><th scope="row">Sleep</th><td>Scored 30-second windows of a night's EEG in agreement with a sleep expert 79% of the time over 31 nights, against 69% for a read-out of band power</td></tr>
          <tr><th scope="row">Seizures</th><td>Caught 82% of each patient's seizures at one false alarm an hour, in 9 patients, against 63% for a specialised detector</td></tr>
          <tr><th scope="row">Typing</th><td>Got 71% of typed characters right from MEG alone, in a shielded lab room, with a language model helping</td></tr>
          <tr><th scope="row">Seeing</th><td>From one brain response, ranked the image a person saw first among 100 images 15.9% of the time (chance is 1%)</td></tr>
        </tbody></table>
        <p class="fine">For comparison: automatic sleep scoring trained on thousands of nights agrees with experts about as often as experts agree with each other${cite(['perslev', 'phan'])}. Decoding needs the person's own lab data and cooperation${cite(['tang'])}. Myo does none of this from your recordings.</p></section>
      ${releaseCard()}`;
  }
  function fileTab() {
    const R = BR.res, H = BR.H, d = data();
    const tiles = R ? [
      ['Length', fmtDur(R.seconds) + (R.cut ? ' (first 12 h)' : '')], ['Channel', R.chan], ['Samples a second', String(Math.round(R.fs))],
      ['Alpha peak', R.alphaPeak ? `${R.alphaPeak} Hz` : 'None clear'], ['Slow-wave windows', R.slowPct == null ? '—' : `${Math.round(R.slowPct)}%`], ['Artefact or flat', `${Math.round(R.artPct)}%`]
    ] : [];
    return `<p class="pr-lead">Open an EEG recording saved as EDF, EDF+ or BDF: from a sleep study, a research headset, or OpenBCI and Muse export tools. It is read on this device. The signal is never uploaded or stored; Myo keeps only the summary numbers you choose to save, on this device.</p>
      <section class="card">
        <label class="btn" style="display:inline-flex;gap:6px;align-items:center;cursor:pointer">${icon('upload', 15)} Open a recording<input type="file" id="br-file" accept=".edf,.bdf,.rec,.EDF,.BDF" hidden data-change="br-file"></label>
        ${BR.err ? `<p class="pill pill-bad" role="alert" style="margin-top:10px">${esc(BR.err)}</p>` : ''}
        ${H ? `<div class="pr-opt" style="margin-top:12px"><span class="fine">${esc(H.name)} · ${fmtDur(H.seconds)} · ${H.chans.length} signal${H.chans.length === 1 ? '' : 's'} at brain rate</span>
          <label class="field"><span>Channel to read</span><select data-change="br-chan" ${BR.busy ? 'disabled' : ''}>${H.chans.map((c, i) => `<option value="${i}"${i === BR.chan ? ' selected' : ''}>${esc(c.label)} · ${Math.round(c.fs)}/s</option>`).join('')}</select></label>
          <div><button class="btn primary" data-act="br-run" ${BR.busy ? 'disabled' : ''}>${BR.busy === true ? 'Reading…' : R && R.chan === H.chans[BR.chan].label ? 'Read again' : 'Read this channel'}</button> <span class="fine" id="br-prog">${BR.busy ? `Reading… ${Math.round(BR.prog * 100)}%` : ''}</span></div></div>` : '<p class="fine" style="margin-top:10px">No file open. Sleep-study EDF files work too; their expert sleep stages can be read on the Sleep page.</p>'}
      </section>
      ${R ? `<section class="card"><h3 class="pr-h" style="margin-top:0">What this recording shows</h3>
        <div class="br-tiles">${tiles.map(([l, v]) => `<div class="hstat"><span>${l}</span><b class="num">${esc(v)}</b></div>`).join('')}</div>
        <h3 class="pr-h">Spectrogram, ${R.epochSec}-second windows</h3>${specCanvas()}
        <div class="br-specax fine"><span>0:00</span><span>${clock(R.seconds / 2)}</span><span>${clock(R.seconds)}</span></div>
        <p class="fine br-tip" id="br-spec-tip" aria-live="polite">Brighter means more power. Frequency runs from 0.5 Hz at the bottom to 30 Hz at the top; striped windows were artefacts or flat. Point at the picture to read a moment.</p>
        <h3 class="pr-h">Average spectrum of the clean parts</h3>${meanSpecSvg()}
        <table class="br-tab"><caption class="fine">Share of 0.5–30 Hz power in each band, clean windows</caption><thead><tr><th scope="col">Band</th><th scope="col">Share</th><th scope="col">Often linked with</th></tr></thead><tbody>
          ${BANDS.map(([k, l, a, b]) => `<tr><th scope="row">${l} <span class="muted num">${a}–${b} Hz</span></th><td class="num">${R.relMean[k] == null ? '—' : `${Math.round(R.relMean[k] * 100)}%`}</td><td>${esc(BAND_NOTE[k])}</td></tr>`).join('')}
        </tbody></table>
        <ul class="pr-notes">
          <li>${R.alphaPeak ? `An alpha peak at ${R.alphaPeak} Hz: typical of relaxed wakefulness, most of all with the eyes closed. Adults usually sit between 8 and 12 Hz.` : 'No clear alpha peak. That is common with the eyes open, in sleep, or on forehead-only channels.'}</li>
          <li>Slow-wave windows have half or more of their power below 4 Hz. Deep sleep does this, but so do eye movements, sweat and loose electrodes.</li>
          <li>This is a description of the signal, not sleep stages and not a diagnosis.${cite(['berry'])}</li>
        </ul>
        <div class="pr-chips"><button type="button" data-act="br-save">${icon('check', 14)} Save these numbers on this device</button>${R.snip ? `<button type="button" data-act="br-snip">Use 2 seconds in the One model demo</button>` : ''}</div>
      </section>` : ''}
      ${H ? readyCard(H) : ''}
      ${d.log.length ? `<section class="card"><h3 class="pr-h" style="margin-top:0">Saved on this device</h3><ul class="pr-log">${d.log.slice().reverse().map((e, i) => `<li><b>${esc(e.d)}</b> <span>${esc(e.chan || '')}</span> <span class="num">${esc(fmtDur(e.sec || 0))}</span> <span class="fine">alpha ${e.alpha ? `${e.alpha} Hz` : 'none clear'} · slow ${e.slow == null ? '—' : `${e.slow}%`} · artefact ${e.art}%</span> <button class="btn ghost sm" data-act="br-del" data-i="${d.log.length - 1 - i}" aria-label="Delete the saved summary from ${esc(e.d)}">Delete</button></li>`).join('')}</ul></section>` : ''}`;
  }
  function limitsTab() {
    const groups = [['Devices', ['cohen', 'baillet', 'parvizi', 'logo', 'pinti', 'pinti18', 'sej', 'krig', 'klim']], ['Models and decoding', ['bendr', 'perslev', 'phan', 'tang', 'willett']], ['Clinical use', ['berry', 'benic']], ['Rights', ['yuste', 'ienca']]];
    return `<div class="pr-grid">
      <section class="card"><h3 style="margin-top:0">Can a headband read my thoughts?</h3><p>No. Decoding studies use MRI, MEG or electrodes inside the head, many hours of the same person's data, and that person's cooperation. In one study people could stop the decoder by thinking about something else.${cite(['tang'])} Implanted devices can restore speech in clinical trials for people who cannot speak.${cite(['willett'])}</p></section>
      <section class="card"><h3 style="margin-top:0">What consumer headbands can do</h3><p>A few dry electrodes on the forehead and behind the ears can pick up eyes-closed alpha, blinks and rough changes in sleep depth, and one was good enough for some lab-style tests.${cite(['krig'])} Muscle tension, movement and loose contact make large artefacts, and four electrodes cannot show where in the brain something happens.</p></section>
      <section class="card"><h3 style="margin-top:0">Checked against real recordings</h3><p>In December 2026 we ran Myo’s calculations on 60 public recordings of 20 healthy adults, made in a lab with their eyes open or closed. Alpha was higher with eyes closed in all 20, and band shares matched a separate calculation. Every alpha peak Myo reported was within 1 Hz of a finer method, and it came out almost the same on a second visit.</p><p class="small">These were clean lab recordings, not a home headband, and it doesn’t show that Myo can detect any condition. Data: Wang and colleagues, <a href="https://doi.org/10.18112/openneuro.ds004148.v1.0.0" target="_blank" rel="noopener">OpenNeuro ds004148<span class="sr"> (opens a new tab)</span></a>, public domain.</p></section>
      <section class="card"><h3 style="margin-top:0">Sleep stages and seizures</h3><p>Sleep stages are scored by trained people following a manual${cite(['berry'])}; automatic scoring of clinical recordings is now close to expert agreement in studies.${cite(['perslev'])} Only a few wearables are recommended for detecting certain seizure types, by guideline.${cite(['benic'])} Myo does neither. If you have epilepsy or a sleep disorder, follow your care team's plan.</p></section>
      <section class="card"><h3 style="margin-top:0">Your brain data, your rights</h3><p>Brain recordings can reveal more over time than people expect, so ethicists call for mental privacy and consent by default.${cite(['yuste', 'ienca'])} In Myo, recordings are read on your device, never uploaded, never sold and never sent to Myo AI. Saved summaries go with Delete my data.</p></section>
    </div>
    <section class="card"><h3 class="pr-h" style="margin-top:0">What Myo won't do</h3><ul class="pr-wont"><li>Diagnose anything from a brain recording.</li><li>Score your sleep stages from raw EEG, or detect seizures.</li><li>Claim to read thoughts, emotions or intentions.</li><li>Upload, share or sell brain recordings.</li><li>Sell brain stimulation or claim a headband can change your brain.</li></ul></section>
    <section class="card"><h3 class="pr-h" style="margin-top:0">Sources</h3><div class="pr-src">${groups.map(([h, ks]) => `<div><h3>${h}</h3><ul>${ks.map((k) => `<li><a href="${pm(k)}" target="_blank" rel="noopener">${esc(SRC[k][0])}</a> <span class="fine">${esc(SRC[k][2])}</span></li>`).join('')}</ul></div>`).join('')}</div>
      <p class="fine">The 2026 brain foundation model figures come from its authors' preprint and project page; Myo has no affiliation with them.</p></section>`;
  }

  /* ── page ── */
  OS.register('brainrec', {
    title: 'Brain recordings', icon: 'neural',
    render() {
      const d = data(), body = { devices: devicesTab, model: modelTab, file: fileTab, limits: limitsTab }[BR.tab]();
      return `${OS.ui.head('Brain · recordings', 'Brain recordings', 'Five ways to record the brain, how one AI model learns from all of them, and what your own EEG file shows. Education and simulation, not diagnosis.',
        `<div class="hstat"><span>Methods</span><b class="num">5</b></div><div class="hstat"><span>Saved</span><b class="num">${d.log.length}</b></div>`)}
        <div class="seg kt-tabs pr-tabs" role="tablist" aria-label="Brain recordings">${TABS.map(([k, l]) => `<button role="tab" aria-selected="${BR.tab === k}" class="${BR.tab === k ? 'on' : ''}" data-act="br-tab" data-t="${k}">${l}</button>`).join('')}</div>
        ${body}
        ${BR.tab === 'devices' && OS.outsideCard ? OS.outsideCard('neurounknown', 'See where each EEG electrode sits and which cortex lies under it, how evoked potentials travel along their pathways, and what DaTscan and FDG-PET scans show, all on a 3D brain.') : ''}`;
    },
    mount(root) {
      drawSpec();
      const ms = root.querySelector('#br-ms'), spec = root.querySelector('#br-spec'), off = [];
      const svgX = (svg, e) => { const r = svg.getBoundingClientRect(); return (e.clientX - r.left) / r.width * 520; };
      if (ms && BR._ms) {
        const tip = root.querySelector('#br-ms-tip'), cross = root.querySelector('#br-ms-x'), M = BR._ms;
        const mv = (e) => {
          const x = svgX(ms, e); if (x < M.X0 || x > M.X1) return;
          let best = M.pts[0]; M.pts.forEach((p) => { if (Math.abs(M.sx(p[0]) - x) < Math.abs(M.sx(best[0]) - x)) best = p; });
          cross.setAttribute('x1', M.sx(best[0])); cross.setAttribute('x2', M.sx(best[0])); cross.setAttribute('visibility', 'visible');
          const band = BANDS.find((b) => best[0] >= b[2] && best[0] < b[3]);
          tip.textContent = `${best[0].toFixed(1)} Hz${band ? ` (${band[1].toLowerCase()})` : ''}: ${(10 ** best[1]).toPrecision(3)} µV²/Hz`;
        };
        const lv = () => cross.setAttribute('visibility', 'hidden');
        ms.addEventListener('pointermove', mv); ms.addEventListener('pointerleave', lv);
        off.push(() => { ms.removeEventListener('pointermove', mv); ms.removeEventListener('pointerleave', lv); });
      }
      if (spec && BR.res) {
        const tip = root.querySelector('#br-spec-tip'), R = BR.res;
        const mv = (e) => {
          const r = spec.getBoundingClientRect(), fx = (e.clientX - r.left) / r.width, fy = 1 - (e.clientY - r.top) / r.height;
          const ep = R.epochs[Math.max(0, Math.min(R.epochs.length - 1, Math.floor(fx * R.epochs.length)))], f = 0.5 + fy * 29.5;
          if (!ep) return;
          if (ep.art) { tip.textContent = `At ${clock(fx * R.seconds)}: ${ep.flat ? 'flat signal' : 'artefact (too large to be brain activity)'}`; return; }
          const top = BANDS.map(([k, l]) => [l, ep.rel[k]]).sort((a, b) => b[1] - a[1])[0];
          tip.textContent = `At ${clock(fx * R.seconds)}, ${f.toFixed(1)} Hz: this window was mostly ${top[0].toLowerCase()} (${Math.round(top[1] * 100)}% of its power)`;
        };
        spec.addEventListener('pointermove', mv);
        off.push(() => spec.removeEventListener('pointermove', mv));
      }
      return () => off.forEach((f) => f());
    }
  });

  /* ── actions ── */
  OS.act('br-tab', (el) => { BR.tab = el.dataset.t; OS.render(); window.scrollTo({ top: 0 }); });
  OS.act('br-dev', (el) => { BR.dev = el.dataset.k; OS.render(); });
  OS.act('br-new', () => { newDemo(); OS.render(); });
  OS.act('br-hide', () => { if (!BR.demo) newDemo(); hide(); BR.demo.filled = false; OS.render(); });
  OS.act('br-fill', () => { if (BR.demo && BR.demo.hidden) { BR.demo.filled = true; OS.render(); } });
  OS.act('br-method', (el) => { BR.method = el.dataset.k; OS.render(); });
  OS.act('br-k', (el) => { BR.K = +el.dataset.k || 1; OS.render(); });
  OS.act('br-snip', () => { if (BR.res && BR.res.snip) { BR.snip = BR.res.snip; newDemo(); BR.tab = 'model'; OS.render(); window.scrollTo({ top: 0 }); } });
  OS.act('br-snip-off', () => { BR.snip = null; newDemo(); OS.render(); });
  OS.change('br-file', async (el) => {
    const f = el.files && el.files[0]; if (!f) return;
    BR.err = ''; BR.res = null; BR.H = null;
    try { BR.H = await header(f); BR.file = f; BR.chan = BR.H.pick; }
    catch (e) { BR.err = (e && e.message) || 'This file could not be read.'; BR.file = null; }
    OS.render();
  });
  OS.change('br-chan', (el) => { BR.chan = +el.value || 0; });
  OS.act('br-run', async () => {
    if (!BR.file || !BR.H || BR.busy) return;
    BR.busy = true; BR.prog = 0; BR.err = ''; OS.render();
    try { BR.res = await analyse(BR.file, BR.H, BR.chan); }
    catch (e) { BR.err = (e && e.message) || 'This recording could not be read.'; BR.res = null; }
    BR.busy = false; if (OS.current === 'brainrec') OS.render();
  });
  OS.act('br-save', () => {
    const R = BR.res; if (!R) return;
    save((d) => d.log.push({ d: dayKey(), chan: R.chan, sec: Math.round(R.seconds), fs: Math.round(R.fs), alpha: R.alphaPeak, slow: R.slowPct == null ? null : Math.round(R.slowPct), art: Math.round(R.artPct), rel: Object.fromEntries(BANDS.map(([k]) => [k, R.relMean[k] == null ? null : +R.relMean[k].toFixed(3)])) }));
    OS.toast('Saved the summary on this device'); OS.render();
  });
  OS.act('br-ready', async () => {
    if (!BR.file || !BR.H || BR.busy) return;
    BR.busy = 'mr'; BR.mr = ''; BR.err = ''; OS.render();
    try {
      const blob = await prepareReady(BR.file, BR.H), a = document.createElement('a'), base = String(BR.H.name || 'recording').replace(/\.[^.]+$/, '').replace(/[^a-z0-9_-]+/gi, '-').slice(0, 40);
      a.href = URL.createObjectURL(blob); a.download = `${base}-model-ready.npz`; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
      const R = readyInfo(BR.H); BR.mr = `Saved ${R.windows} windows × ${R.named.length} channels`; OS.toast('Saved the model-ready file to your downloads');
    } catch (e) { BR.err = (e && e.message) || 'This recording could not be prepared.'; }
    BR.busy = false; if (OS.current === 'brainrec') OS.render();
  });
  OS.act('br-del', (el) => { const i = +el.dataset.i; save((d) => { if (i >= 0 && i < d.log.length) d.log.splice(i, 1); }); OS.render(); });

  OS.brainrec = {
    SRC, DEV, BANDS, read, write: (d) => write(d), header, analyse, readyInfo, prepChannel, prepareReady, siteOf, synth, fillRhythm, fillLine, fillFlat, missed,
    status() { const n = data().log.length; return n ? [`${n} recording${n === 1 ? '' : 's'} summarised`, 'muted'] : ['EEG, MEG, fMRI and fNIRS explained', 'muted']; },
    get state() { return BR; }
  };
})();
