/* ═══ MYO — BARCODE READER: reads the barcodes on food, drinks, supplements and medicines from a camera or a photo ═══
   Reads EAN-13, UPC-A, EAN-8 and UPC-E with Myo's own code, so it works on iPhone and Android, where the browser's own
   reader is often missing, and with no connection. Pictures stay in memory and are never stored or sent.
   How: takes lines across the picture (and down it, for sideways codes), finds the light and dark bars against their
   surroundings, measures them between pixels, and matches each group of bars to a digit. A code counts only when its
   check digit is right and more than one line agrees.
   OS.barcode: decode(gray, w, h) → { code, type, votes } or null · fromImage(source) · watch(video, found) → stop() */
(function () {
  'use strict';
  const L = ['3211', '2221', '2122', '1411', '1132', '1231', '1114', '1312', '1213', '3112'].map((p) => [...p].map(Number)), G = L.map((p) => p.slice().reverse());
  const PAR = ['LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG', 'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL'], EPAR = ['GGGLLL', 'GGLGLL', 'GGLLGL', 'GGLLLG', 'GLGGLL', 'GLLGGL', 'GLLLGG', 'GLGLGL', 'GLGLLG', 'GLLGLG'];
  function valid(c) { if (!/^(\d{8}|\d{12,14})$/.test(c)) return false; let s = 0; for (let i = c.length - 2, w = 3; i >= 0; i--, w = 4 - w) s += +c[i] * w; return (10 - (s % 10)) % 10 === +c[c.length - 1]; }
  // a short UPC-E code written out in full
  function fromE(d, sys, chk) { const l = +d[5], m = l < 3 ? `${d.slice(0, 2)}${l}0000${d.slice(2, 5)}` : l === 3 ? `${d.slice(0, 3)}00000${d.slice(3, 5)}` : l === 4 ? `${d.slice(0, 4)}00000${d[4]}` : `${d.slice(0, 5)}0000${l}`; return `${sys}${m}${chk}`; }

  // one line of brightness → the widths of its bars and gaps, first one light
  function runs(a, n, win, bias) {
    const S = new Float64Array(n + 1); for (let i = 0; i < n; i++) S[i + 1] = S[i] + a[i]; const E = [0]; let dark = false, pd = 0;
    for (let i = 0; i < n; i++) { const lo = Math.max(0, i - win), hi = Math.min(n, i + win + 1), d = (S[hi] - S[lo]) / (hi - lo) - bias - a[i]; if (i && (d > 0) !== dark) { E.push(i - 1 + Math.min(1, Math.abs(pd) / (Math.abs(pd) + Math.abs(d) || 1)) + 0.5); dark = !dark; } else if (!i && d > 0) { E.push(0); dark = true; } pd = d; }
    E.push(n); const W = []; for (let i = 1; i < E.length; i++) W.push(E[i] - E[i - 1]); return W;
  }
  function digit(W, i, two) {
    const t = W[i] + W[i + 1] + W[i + 2] + W[i + 3]; let b = null, e1 = 9, e2 = 9; for (let s = 0; s < (two ? 2 : 1); s++) for (let d = 0; d < 10; d++) { const p = (s ? G : L)[d]; let e = 0; for (let k = 0; k < 4; k++) { const x = (W[i + k] / t) * 7 - p[k]; e += x * x; } if (e < e1) { e2 = e1; e1 = e; b = [d, s]; } else if (e < e2) e2 = e; }
    return e1 < 0.9 && e2 - e1 > 0.2 ? b : null;
  }
  const even = (W, i, n, m, tol) => { for (let k = 0; k < n; k++) if (Math.abs(W[i + k] - m) > m * tol) return false; return true; };
  function side(W, i, n, two) { let c = '', p = ''; for (let k = 0; k < n; k++) { const d = digit(W, i + k * 4, two); if (!d) return null; c += d[0]; p += d[1] ? 'G' : 'L'; } return [c, p]; }
  const sum = (W, i, n) => { let s = 0; for (let k = 0; k < n; k++) s += W[i + k]; return s; };
  function line(W) {
    for (let i = 1; i < W.length - 26; i += 2) {
      const m = (W[i] + W[i + 1] + W[i + 2]) / 3; if (W[i - 1] < m * 4 || !even(W, i, 3, m, 0.6)) continue;
      if (i + 59 < W.length) { const u = sum(W, i, 59) / 95; if (Math.abs(u - m) < m * 0.45 && even(W, i + 27, 5, u, 0.75) && even(W, i + 56, 3, u, 0.75) && W[i + 59] > u * 3) { const a = side(W, i + 3, 6, true), b = a && side(W, i + 32, 6, false), f = a ? PAR.indexOf(a[1]) : -1; if (b && f >= 0) { const c = `${f}${a[0]}${b[0]}`; if (valid(c)) return [c, f ? 'EAN-13' : 'UPC-A']; } } }
      if (i + 43 < W.length) { const u = sum(W, i, 43) / 67; if (Math.abs(u - m) < m * 0.45 && even(W, i + 19, 5, u, 0.7) && even(W, i + 40, 3, u, 0.7) && W[i + 43] > u * 4) { const a = side(W, i + 3, 4, false), b = a && side(W, i + 24, 4, false); if (b && valid(a[0] + b[0])) return [a[0] + b[0], 'EAN-8']; } }
      if (i + 33 < W.length) { const u = sum(W, i, 33) / 51; if (Math.abs(u - m) < m * 0.4 && even(W, i + 27, 6, u, 0.6) && W[i + 33] > u * 5) { const a = side(W, i + 3, 6, true); if (a) { const k = EPAR.indexOf(a[1]), inv = EPAR.indexOf([...a[1]].map((q) => (q === 'G' ? 'L' : 'G')).join('')), c = k >= 0 ? fromE(a[0], 0, k) : inv >= 0 ? fromE(a[0], 1, inv) : ''; if (c && valid(c)) return [`0${c}`, 'UPC-E']; } } }
    } return null;
  }
  // undoes some blur along the line
  function sharp(a, n, r) { const o = new Float32Array(n); for (let i = 0; i < n; i++) o[i] = a[i] * 2.2 - 0.6 * (a[Math.max(0, i - r)] + a[Math.min(n - 1, i + r)]); return o; }
  function decode(g, w, h, opt = {}) {
    const V = {}, N = opt.lines || 48; let best = null; const need = opt.votes || 2, vote = (r) => { if (!r) return; const q = V[r[0]] = V[r[0]] || { code: r[0], type: r[1], votes: 0 }; q.votes++; if (!best || q.votes > best.votes) best = q; };
    for (const turn of [0, 1]) {
      const n = turn ? h : w, m = turn ? w : h, a = new Float32Array(n); if (n < 60) continue;
      for (let k = 0; k < N; k++) {
        const o = (k % 2 ? -1 : 1) * Math.ceil(k / 2), y = Math.round(m / 2 + (o * m) / (N + 2)); if (y < 3 || y >= m - 3) continue;
        for (let i = 0; i < n; i++) a[i] = turn ? (g[i * w + y - 1] + 2 * g[i * w + y] + g[i * w + y + 1]) / 4 : (g[(y - 1) * w + i] + 2 * g[y * w + i] + g[(y + 1) * w + i]) / 4;
        const b1 = sharp(a, n, 1), b2 = sharp(a, n, 2); if (!k || k % 3 === 0) { for (let i = 0; i < n; i++) { let q = 0; for (let z = -3; z <= 3; z++) q += turn ? g[i * w + y + z] : g[(y + z) * w + i]; b2[i] = q / 7; } }
        for (const [src, win, bias] of [[a, n / 24, 4], [a, n / 12, 6], [b1, n / 24, 4], [b2, n / 24, 3], [a, n / 48, 3], [b1, n / 60, 2]]) { const W = runs(src, n, Math.max(6, Math.round(win)), bias); if (W.length < 34) continue; const r = line(W) || line(W.length % 2 ? W.slice().reverse() : [n, ...W.slice().reverse()]); if (r) { vote(r); break; } }
        if (best && best.votes >= need + 1) return best;
      }
    }
    const O = Object.values(V).sort((p, q) => q.votes - p.votes); return O[0] && O[0].votes >= need && (!O[1] || O[0].votes >= O[1].votes * 2) ? O[0] : null;
  }
  function gray(src, sw, sh, max) { const k = Math.min(1, max / Math.max(sw, sh)), w = Math.round(sw * k), h = Math.round(sh * k), c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(src, 0, 0, w, h); const d = x.getImageData(0, 0, w, h).data, g = new Uint8Array(w * h); for (let i = 0, j = 0; i < g.length; i++, j += 4) g[i] = (d[j] * 77 + d[j + 1] * 150 + d[j + 2] * 29) >> 8; return [g, w, h]; }
  function fromImage(img) { const w = img.naturalWidth || img.width, h = img.naturalHeight || img.height; for (const m of [1200, 700, 2000]) { if (m > 1200 && Math.max(w, h) <= 1200) break; const r = decode(...gray(img, w, h, m)); if (r) return r; } return null; }
  // looks at a playing video about six times a second until it finds a code twice in a row
  function watch(video, found) {
    let on = true, last = ''; const see = () => { if (!on) return; if (video.videoWidth) { let r = null; try { r = decode(...gray(video, video.videoWidth, video.videoHeight, 960), { lines: 28 }); } catch { /* frame not ready */ } if (r) { if (r.code === last) { on = false; found(r.code, r.type); return; } last = r.code; } } setTimeout(see, 160); }; see(); return () => { on = false; };
  }
  OS.barcode = { decode, fromImage, watch, valid };
})();
