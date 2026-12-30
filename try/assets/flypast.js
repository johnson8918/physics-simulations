/* A jet flies past at Mach M, and both M and the temperature can change on the way. Load before the page's own script. No drawing here, only the physics.
   Lengths are in widths of the picture. Time is kept as a, the distance that sound has travelled since the start of the pass. In these units a wave front sent out
   at a0 from x0 is always the circle round x0 with the radius a - a0, also when the air warms up on the way: then a itself runs faster, for every wave front at once.
   The flight is kept as pieces of constant M, so that a change of M leaves everything alone that was sent out before it.

   const F = Flypast(); F.start(M, x)     a new pass: the jet has always been flying at M and is now at x
   F.go(dt, c, M)                         dt seconds on, with the speed of sound c. The jet's own M follows the M that is asked for within half a second or so
   F.x, F.M, F.a                          the jet now
   F.fronts                               [{ a, x, m }]: the wave fronts, oldest first. The radius is F.a - a, and m is the M they were sent out at
   F.heard(x, h)                          the sound that reaches them now: { M: the jet's M when it left, up: true if the jet was still coming closer then,
                                          R: how far it came, f: what the pitch is multiplied by, 1 / |1 - M cos a| }, or null.
                                          Above Mach 1 two sounds arrive together after the boom. This is the nearer and so the louder one, from after the boom's own; the other is fainter and runs backwards
   F.coming(x, h)                         how far sound still has to travel until the next boom reaches them, for a jet that goes on like this, or null
   F.shock(top)                           the cone's edge above the line of flight, up to the height top: lines of [x, height, strength 0 to 1]
   F.at(x, h)                             what someone at x, h below the line of flight, hears: { hears, boom: how far the newest boom has gone past them, or -1, s: its strength } */
const Flypast = (period = 0.22, RATE = 1.6) => {
  const LONG = 1000, CUT = 4, F = { x: 0, M: 0, a: 0, fronts: [], segs: [] }; let wait = 0, c0 = 0.13;
  F.CUT = CUT;
  F.start = (M, x, c = c0) => {
    Object.assign(F, { x, M, a: 0, fronts: [], segs: [{ a: -LONG, x: x - M * LONG, M, r: 0 }] }); wait = 0; c0 = c;
    for (let i = Math.floor(CUT / (c * period)); i >= 0; i--) { const a = i * c * period; F.fronts.push({ a: -a, x: x - M * a, m: M }); }
  };
  F.go = (dt, c, want) => {
    if (!(dt > 0)) return; const da = c * dt, old = F.M, d = want - old, M = Math.abs(d) <= RATE * dt ? want : old + Math.sign(d) * RATE * dt, m = (M + old) / 2, r = (M - old) / da, z = F.segs[F.segs.length - 1]; c0 = c;
    if (z.M !== m || z.r !== r) F.segs.push({ a: F.a, x: F.x, M: m, r });
    /* every wave front leaves at its own moment, not only at the end of a step */
    for (wait += dt; wait >= period; wait -= period) { const b = da - (wait - period) * c; F.fronts.push({ a: F.a + b, x: F.x + m * b, m }); }
    F.a += da; F.x += m * da; F.M = M; let n = 0; while (n < F.fronts.length && F.a - F.fronts[n].a > CUT) n++; if (n) F.fronts.splice(0, n);
  };
  const end = i => i + 1 < F.segs.length ? F.segs[i + 1].a : F.a;
  const soft = q => q.r > 0 ? 0.3 : 0;
  /* of a piece that is flown at M > 1: when the sound from it that makes the boom reaches (x, h), or null. Speeding up hard, the sound that is sent out later
     gets there first, and there is no boom from that piece */
  const hit = (i, x, h) => { const q = F.segs[i]; if (q.M <= 1) return null; const t = q.a + (x - h / Math.sqrt(q.M * q.M - 1) - q.x) / q.M; if (t < q.a || t > end(i)) return null; const X = q.x + q.M * (t - q.a), R = Math.hypot(x - X, h), k = q.M * q.M - 1, w = k - q.r * R / q.M; return w <= k * soft(q) ? null : { g: t + R, s: Math.min(1, Math.sqrt(k / w)) }; };
  F.at = (x, h) => {
    let first = Infinity, boom = -1, s = 0; const S = F.segs, add = (g, q) => { if (g <= F.a && (boom < 0 || F.a - g < boom)) { boom = F.a - g; s = q; } };
    for (let i = 0; i < S.length; i++) {
      const q = S[i], X = q.x, R = Math.hypot(x - X, h), g = q.a + R, cos = (x - X) / R; first = Math.min(first, g);
      const p = hit(i, x, h); if (p) { first = Math.min(first, p.g); add(p.g, p.s); }
      /* between two pieces while it slows down, or at the start of a flight at exactly Mach 1 */
      const l = i ? S[i - 1].M : q.M >= 1 ? 9 : 0; if (l > 1 && 1 - l * cos < 0 && 1 - q.M * cos >= 0) { const r = Math.min(q.r, i ? S[i - 1].r : 0), k = l * l - 1, w = k - r * R / l; add(g, i ? Math.min(1, Math.sqrt(k / w)) : 1); }
    }
    return { hears: first <= F.a, boom, s };
  };
  F.heard = (x, h) => {
    let best = null; const S = F.segs, A = F.a;
    for (let i = 0; i < S.length; i++) {
      /* left at q.a + u and arrives now: (d - M u)^2 + h^2 = (B - u)^2 */
      const q = S[i], L = end(i) - q.a, d = x - q.x, B = A - q.a, k = q.M * q.M - 1, m = B - d * q.M, n = d * d + h * h - B * B, D = m * m - k * n;
      const U = Math.abs(k) < 1e-9 ? [-n / (2 * m)] : D < 0 ? [] : [(-m + Math.sqrt(D)) / k, (-m - Math.sqrt(D)) / k];
      for (const u of U) { const R = B - u; if (u >= -1e-7 && u <= L + 1e-7 && R > 0 && (!best || R < best.R)) best = { R, M: q.M, up: d - q.M * u > 0, f: R / Math.max(1e-9, Math.abs(R - q.M * (d - q.M * u))) }; }
    }
    return best;
  };
  F.coming = (x, h) => {
    let best = null; F.segs.forEach((q, i) => { if (q.M <= 1 || q.r > 0) return; const n = Math.sqrt(q.M * q.M - 1), t = q.a + (x - h / n - q.x) / q.M; if (t < q.a || i < F.segs.length - 1 && t > end(i)) return; const g = t + h * q.M / n - F.a; if (g > 0 && (best === null || g < best)) best = g; });
    return best;
  };
  F.shock = top => {
    const S = F.segs, out = []; let run = null, from = 0;
    const P = (i, t) => { const q = S[i], R = F.a - t, sn = Math.sqrt(1 - 1 / (q.M * q.M)), w = q.M * q.M - 1 - q.r * R / q.M; return w <= (q.M * q.M - 1) * soft(q) ? null : [q.x + q.M * (t - q.a) + R / q.M, R * sn, Math.min(1, Math.sqrt((q.M * q.M - 1) / w))]; };
    for (let i = 0; i < S.length; i++) {
      if (S[i].M <= 1) { run = null; continue; } if (!run) from = i; let to = from; while (to + 1 < S.length && S[to + 1].M > 1) to++;
      /* where a newer part of the cone has overtaken an older one, only the outer one is drawn */
      const under = p => { for (let j = from; j <= to; j++) { const q = hit(j, p[0], p[1]); if (q && q.g < F.a - 0.0012) return true; } return false; };
      const t1 = end(i), sn = Math.sqrt(1 - 1 / (S[i].M * S[i].M)), t0 = Math.max(S[i].a, F.a - top * 1.3 / sn - 1e-9); if (t0 > t1) continue; const n = S[i].r ? 1 : 40;
      let last = null, lt = 0; for (let k = 0; k <= n; k++) {
        const t = t0 + (t1 - t0) * k / n, p = P(i, t), ok = p && !under(p);
        /* the exact place where the two parts meet */
        if (k && ok !== !!last && P(i, lt) && p) { let u = lt, v = t; for (let z = 0; z < 9; z++) { const m = (u + v) / 2, pm = P(i, m), g = pm && !under(pm); if (g === !!last) u = m; else v = m; } const e = P(i, (u + v) / 2); if (last) { run.push(e); } else { out.push(run = [e]); } }
        if (ok) { if (!run) out.push(run = []); run.push(p); } else run = null;
        last = ok ? p : null; lt = t;
      }
      if (!run) run = null;
    }
    return out.filter(q => q.length > 1);
  };
  F.save = () => { const q = JSON.stringify([F.x, F.M, F.a, F.fronts, F.segs, wait, c0]); return () => { [F.x, F.M, F.a, F.fronts, F.segs, wait, c0] = JSON.parse(q); }; };
  return F;
};
if (typeof module !== 'undefined') module.exports = Flypast;
