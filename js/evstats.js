/* ═══ MYO — EVIDENCE STATISTICS: the calculations behind Evidence lab (js/evlab.js), with no screens and nothing stored ═══
   Distributions · normal and Student's t (incomplete beta), probabilities and quantiles
   Comparisons   · paired change, two separate groups (Welch), and two groups adjusted for where each person started (ANCOVA)
   Measurement   · repeat tests: typical error, smallest real change, ICC(A,1); two methods: bias and limits of agreement
   Planning      · people needed, for two groups or one group measured twice; random order in balanced blocks from a seed
   Interviews    · agreement between two coders (Cohen's kappa) and new-theme saturation (Guest 2020)
   Every function returns null when there isn't enough data, rather than a number that looks real. */
(function () {
  'use strict';
  const ok = (a) => a.filter((v) => Number.isFinite(v)), sum = (a) => a.reduce((x, y) => x + y, 0), mean = (a) => sum(a) / a.length;
  const vari = (a) => { const m = mean(a); return sum(a.map((x) => (x - m) ** 2)) / (a.length - 1); }, sd = (a) => (a.length > 1 ? Math.sqrt(vari(a)) : null);

  /* ── distributions ── */
  function lgamma(z) { const g = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5]; let y = z, t = z + 5.5, s = 1.000000000190015; t -= (z + 0.5) * Math.log(t); g.forEach((c) => { y += 1; s += c / y; }); return -t + Math.log((2.5066282746310005 * s) / z); }
  function betacf(a, b, x) {
    let c = 1, d = 1 - ((a + b) * x) / (a + 1); if (Math.abs(d) < 1e-30) d = 1e-30; d = 1 / d; let h = d;
    for (let m = 1; m <= 300; m++) { const m2 = 2 * m; let aa = (m * (b - m) * x) / ((a - 1 + m2) * (a + m2)); d = 1 + aa * d; if (Math.abs(d) < 1e-30) d = 1e-30; c = 1 + aa / c; if (Math.abs(c) < 1e-30) c = 1e-30; d = 1 / d; h *= d * c; aa = (-(a + m) * (a + b + m) * x) / ((a + m2) * (a + 1 + m2)); d = 1 + aa * d; if (Math.abs(d) < 1e-30) d = 1e-30; c = 1 + aa / c; if (Math.abs(c) < 1e-30) c = 1e-30; d = 1 / d; const e = d * c; h *= e; if (Math.abs(e - 1) < 1e-12) break; } return h;
  }
  function ibeta(a, b, x) { if (x <= 0) return 0; if (x >= 1) return 1; const f = Math.exp(lgamma(a + b) - lgamma(a) - lgamma(b) + a * Math.log(x) + b * Math.log(1 - x)); return x < (a + 1) / (a + b + 2) ? (f * betacf(a, b, x)) / a : 1 - (f * betacf(b, a, 1 - x)) / b; }
  const tP = (t, df) => ibeta(df / 2, 0.5, df / (df + t * t));                       // two-sided probability
  function tQ(p, df) { let lo = 0, hi = 1e3; const a = 2 * (1 - p); for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (tP(m, df) > a) lo = m; else hi = m; } return (lo + hi) / 2; }   // upper quantile, p > 0.5
  const zQ = (p) => tQ(p, 1e7);

  const est = (e, se, df) => { const t = se > 0 ? e / se : null, h = tQ(0.975, df) * se; return { est: e, se, df, t, p: t == null ? null : tP(t, df), lo: e - h, hi: e + h }; };

  /* ── comparisons ── */
  function paired(a, b) { const d = a.map((x, i) => b[i] - x).filter((v) => Number.isFinite(v)); if (d.length < 3) return null; const s = sd(d); return { n: d.length, sd: s, ...est(mean(d), s / Math.sqrt(d.length), d.length - 1) }; }
  const g = (d, s, df) => (s > 0 ? (d / s) * (1 - 3 / (4 * df - 1)) : null);          // Hedges' small-sample correction
  function welch(a, b) {
    a = ok(a); b = ok(b); if (a.length < 3 || b.length < 3) return null; const va = vari(a) / a.length, vb = vari(b) / b.length, se = Math.sqrt(va + vb), df = se > 0 ? (va + vb) ** 2 / (va ** 2 / (a.length - 1) + vb ** 2 / (b.length - 1)) : a.length + b.length - 2;
    const n = a.length + b.length - 2, sp = Math.sqrt(((a.length - 1) * vari(a) + (b.length - 1) * vari(b)) / n), d = mean(b) - mean(a); return { na: a.length, nb: b.length, sp, g: g(d, sp, n), ...est(d, se, df) };
  }
  // after = b0 + effect × group + slope × before. rows: [group 0 or 1, before, after]
  function ancova(rows) {
    rows = rows.filter((r) => r.every((v) => Number.isFinite(v))); const A = rows.filter((r) => !r[0]), B = rows.filter((r) => r[0]); if (A.length < 3 || B.length < 3) return null;
    const within = (G) => { const mx = mean(G.map((r) => r[1])), my = mean(G.map((r) => r[2])); return { mx, my, sxx: sum(G.map((r) => (r[1] - mx) ** 2)), sxy: sum(G.map((r) => (r[1] - mx) * (r[2] - my))), syy: sum(G.map((r) => (r[2] - my) ** 2)) }; }, a = within(A), b = within(B), sxx = a.sxx + b.sxx; if (!(sxx > 0)) return null;
    const k = (a.sxy + b.sxy) / sxx, df = rows.length - 3, s2 = Math.max(0, (a.syy + b.syy - k * (a.sxy + b.sxy)) / df), dx = b.mx - a.mx, e = b.my - a.my - k * dx, se = Math.sqrt(s2 * (1 / A.length + 1 / B.length + (dx * dx) / sxx));
    const sp = Math.sqrt((a.syy + b.syy) / (rows.length - 2)); return { na: A.length, nb: B.length, slope: k, sp, g: g(e, sp, rows.length - 2), ...est(e, se, df) };
  }
  function wilson(k, n) { if (!n) return null; const z = 1.959964, p = k / n, d = 1 + (z * z) / n, c = p + (z * z) / (2 * n), h = z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n)); return { p, lo: (c - h) / d, hi: (c + h) / d }; }

  /* ── measurement ── */
  // rows: one per person, the same number of repeats in each
  function repeat(rows) {
    rows = rows.filter((r) => r.length >= 2 && r.every((v) => Number.isFinite(v))); const n = rows.length, k = n ? rows[0].length : 0; if (n < 3 || rows.some((r) => r.length !== k)) return null;
    const M = mean(rows.flat()), R = rows.map(mean), C = Array.from({ length: k }, (_, j) => mean(rows.map((r) => r[j]))), msr = (k * sum(R.map((x) => (x - M) ** 2))) / (n - 1), msc = (n * sum(C.map((x) => (x - M) ** 2))) / (k - 1), sse = sum(rows.map((r, i) => sum(r.map((x, j) => (x - R[i] - C[j] + M) ** 2)))), mse = sse / ((n - 1) * (k - 1));
    const den = msr + (k - 1) * mse + (k * (msc - mse)) / n, te = Math.sqrt(mse); return { n, k, mean: M, te, cv: M ? (te / Math.abs(M)) * 100 : null, mdc: 1.959964 * Math.SQRT2 * te, icc: den > 0 ? (msr - mse) / den : null, shift: k === 2 ? paired(rows.map((r) => r[0]), rows.map((r) => r[1])) : null };
  }
  // the second method minus the first
  function agree(rows) { rows = rows.filter((r) => r.length >= 2 && Number.isFinite(r[0]) && Number.isFinite(r[1])); if (rows.length < 3) return null; const P = paired(rows.map((r) => r[0]), rows.map((r) => r[1])), h = 1.959964 * P.sd; return { ...P, bias: P.est, loa: [P.est - h, P.est + h], loaSe: Math.sqrt(3 / P.n) * P.sd, pts: rows.map((r) => [(r[0] + r[1]) / 2, r[1] - r[0]]) }; }

  /* ── planning ── */
  // people needed: normal formula with Guenther's small-sample term. r = how strongly before and after go together
  function need({ kind, sd: s, diff, r = 0, power = 0.8, drop = 0 }) {
    if (!(s > 0) || !(diff > 0) || !(r >= 0 && r < 1) || !(power > 0.5 && power < 1) || !(drop >= 0 && drop < 1)) return null; const za = zQ(0.975), zb = zQ(power), two = kind === 'two', v = two ? 2 * s * s * (1 - r * r) : 2 * s * s * (1 - r);
    const per = Math.ceil(((za + zb) ** 2 * v) / diff ** 2 + (za * za) / (two ? 4 : 2) - 1e-9), up = Math.ceil(per / (1 - drop) - 1e-9); return { per, enrol: two ? up * 2 : up, analysed: two ? per * 2 : per };
  }
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  // balanced blocks of 4 or 6, chosen at random so the next group can't be guessed from the last one
  function order(seed, n) { const R = rng(seed), out = []; while (out.length < n) { const h = R() < 0.5 ? 2 : 3, b = Array.from({ length: h * 2 }, (_, i) => (i < h ? 0 : 1)); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } out.push(...b); } return out.slice(0, n); }

  /* ── interviews ── */
  function kappa(a, b) { const n = a.length; if (!n || n !== b.length) return null; const po = a.filter((x, i) => x === b[i]).length / n, L = [...new Set(a.concat(b))], pe = sum(L.map((l) => (a.filter((x) => x === l).length / n) * (b.filter((x) => x === l).length / n))); return { n, po, k: pe < 1 ? (po - pe) / (1 - pe) : null }; }
  // sets: the codes found in each interview, in order. New codes in the last two, against those found in the first four
  function saturate(sets) { if (sets.length < 6) return null; const seen = new Set(), base = new Set(sets.slice(0, 4).flat()); let fresh = 0; sets.forEach((s, i) => s.forEach((c) => { if (!seen.has(c)) { seen.add(c); if (i >= sets.length - 2) fresh++; } })); return base.size ? { base: base.size, fresh, pct: (fresh / base.size) * 100, done: fresh / base.size <= 0.05 } : null; }

  OS.evstats = { mean, sd, tP, tQ, paired, welch, ancova, wilson, repeat, agree, need, order, kappa, saturate };
})();
