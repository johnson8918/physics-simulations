/* sph4u-11-speed-limit (puzzle of the day) */
/* SPH4U Ch 11: a rocket's engine gives it the same push F the whole time. Its momentum grows steadily, p = Ft, and p = γmv.
   Solving for v: v/c = τ/√(1 + τ²) with τ = Ft/(mc). Shown for τ = 0 to 4: v = 0.707c at τ = 1, 0.894c at τ = 2, 0.970c at τ = 4. Never c.
   The faint dashed line is the speed if v kept rising at its starting rate (v/c = τ), which would pass c at τ = 1. */
{
  const TT = 4, GX0 = 1.9, GX1 = 14.7, GY0 = 1.0, CS = 4.3, GY1 = 6.95, YR = 8.75;
  const vAt = q => q / Math.sqrt(1 + q * q);
  const YEL = '#ffd60a', CY = '#22b8f0';
  function ship(c, E, x, y, len, ht, flame = 0) {
    const K = E.K, P = (u, v) => [x + u * len, y + v * ht];
    if (flame > 0) { K.poly(c, [P(-0.47, -0.13), P(-0.47 - 0.32 * flame, 0), P(-0.47, 0.13)], '#ff9f43', K.INK, 1.1); K.poly(c, [P(-0.47, -0.06), P(-0.47 - 0.15 * flame, 0), P(-0.47, 0.06)], '#ffe680'); }
    for (const s of [-1, 1]) K.poly(c, [P(-0.44, 0.2 * s), P(-0.5, 0.5 * s), P(-0.33, 0.5 * s), P(-0.16, 0.2 * s)], '#c4513f', K.INK, 1.2);
    K.poly(c, [P(-0.44, -0.24), P(0.2, -0.24), P(0.38, -0.15), P(0.5, 0), P(0.38, 0.15), P(0.2, 0.24), P(-0.44, 0.24)], '#aab8cf', K.INK, 1.4);
    K.poly(c, [P(-0.44, 0.05), P(0.42, 0.05), P(0.42, 0.11), P(-0.44, 0.11)], '#5d7196');
    K.poly(c, [P(-0.5, -0.14), P(-0.44, -0.14), P(-0.44, 0.14), P(-0.5, 0.14)], '#3a4b68', K.INK, 1.1);
    const [wx, wy] = P(0.2, -0.06); K.disc(c, wx, wy, Math.max(2.5, 0.12 * ht), CY, K.INK, 1.2);
  }
  const gx = (E, q) => E.X(GX0 + (GX1 - GX0 - 0.5) * q / TT), gy = (E, v) => E.Y(GY0 + CS * v);
  Potd.add({
    id: 'sph4u-11-speed-limit', course: 'SPH4U', ch: 11, diff: 3, title: 'A rocket that keeps pushing',
    q: 'What happens to the rocket’s speed?', lede: 'The rocket starts at rest, and its engine gives it the same push the whole time, for as long as it likes.',
    picks: [{ a: 'P', label: 'Passes c' }, { a: 'N', label: 'Never reaches c' }, { a: 'R', label: 'Stops at c' }], right: 'N',
    ok: 'Right! It gets closer to c but never reaches it.', no: 'Not quite. It gets closer to c but never reaches it.',
    mis: 'Nothing with mass can reach the speed of light.', why: 'The same push keeps adding momentum, p = γmv, but γ grows without limit near c, so the speed only creeps closer to c.',
    aria: 'A rocket at rest above a graph of its speed against time. A cyan line on the graph marks the speed of light, c. The graph is empty.',
    view: { x: [0, 16], y: [0, 10.4] }, T: TT, rate: 0.8, hold: 1.4, note: '', slow: '',
    still(c, E) {
      const K = E.K, { W, X, Y, nar } = E; K.lab(c, E);
      const o = [X(GX0), Y(GY0)];
      K.line(c, [[X(GX0), Y(GY1)], o, [X(GX1), Y(GY0)]], '#8fa2c2', 1.8);
      K.poly(c, [[X(GX1) + 8, Y(GY0)], [X(GX1), Y(GY0) - 4.5], [X(GX1), Y(GY0) + 4.5]], '#8fa2c2'); K.poly(c, [[X(GX0), Y(GY1) - 8], [X(GX0) - 4.5, Y(GY1)], [X(GX0) + 4.5, Y(GY1)]], '#8fa2c2');
      K.txt(c, E, 't', X(GX1) + 14, Y(GY0), { c: '#b9c6da', s: nar ? 14 : 16, w: 700 }); K.txt(c, E, 'v', X(GX0), Y(GY1) - 14, { a: 'center', b: 'bottom', c: '#b9c6da', s: nar ? 14 : 16 });
      K.txt(c, E, '0', X(GX0) - 8, Y(GY0) + 2, { a: 'right', c: '#b9c6da', w: 600 });
      K.line(c, [[X(GX0), gy(E, 1)], [X(GX1), gy(E, 1)]], CY, 1.8); K.txt(c, E, 'c', X(GX0) - 8, gy(E, 1), { a: 'right', c: '#8fdcff', w: 800 });
      K.txt(c, E, 'Speed of light', X(GX1), gy(E, 1) - 6, { a: 'right', b: 'bottom', c: '#8fdcff', w: 600 });
    },
    frame(c, E, S) {
      const K = E.K, { X, Y, k, nar, W } = E, q = S.st === 'ask' ? 0 : S.t, v = vAt(q), going = S.st !== 'ask';
      /* the rocket, with stars streaming past it faster as it speeds up */
      const yr = Y(YR), xr = X(4.2), len = Math.max(nar ? 44 : 0, 2.2 * k), ht = len * 0.36, sh = this._sh || 0;
      if (going) { const dt = this._last ? Math.min(0.05, S.now - this._last) : 0; this._sh = sh + dt * v * 14; } this._last = S.now;
      c.save(); c.beginPath(); c.rect(0, yr - 1.1 * k, W, 2.2 * k); c.clip(); for (let i = 0; i < 26; i++) { const sx = ((K.sd(i * 2.3) * 18 - (this._sh || 0) * 1.2 * k / k) % 18 + 18) % 18 - 1, sy = yr - 0.95 * k + K.sd(i * 5.1 + 1) * 1.9 * k, l = 2 + v * 18; K.line(c, [[X(sx), sy], [X(sx) + l, sy]], 'rgba(220,230,255,.4)', 1.3); } c.restore();
      ship(c, E, xr, yr, len, ht, going ? 0.9 : 0);
      const fy = yr - ht / 2 - (nar ? 11 : 14); K.arrow(c, xr - len * 0.2, fy, xr - len * 0.2 + 1.3 * k, fy, '#ff9f43', nar ? 2.5 : 3); K.txt(c, E, 'Same push', xr - len * 0.2 + 1.3 * k + 8, fy, { c: '#ffc58a', w: 600 });
      /* the speed if it kept rising at its starting rate, then the real speed, drawn as time goes */
      if (going) { const q1 = Math.min(q, (GY1 - GY0 - 0.15) / CS); K.line(c, [[gx(E, 0), gy(E, 0)], [gx(E, q1), gy(E, q1)]], 'rgba(255,255,255,.35)', 1.6, [5, 6]);
        if (q > 0.9) { c.save(); c.globalAlpha = Math.min(1, (q - 0.9) / 0.4); const qe = (GY1 - GY0 - 0.15) / CS; /* at the dashed line's final end, so it never sits on the speed-of-light line while the line grows */ K.txt(c, E, 'If it kept rising steadily', gx(E, qe) + 10, gy(E, qe) + 4, { c: '#9aa6b8', w: 600, s: nar ? 12 : 14 }); c.restore(); }
        const pts = []; for (let s = 0; s <= q + 1e-9; s += 0.02) pts.push([gx(E, s), gy(E, vAt(s))]); pts.push([gx(E, q), gy(E, v)]); K.line(c, pts, YEL, 3); }
      K.disc(c, gx(E, q), gy(E, v), nar ? 5 : 6.5, YEL, K.INK, 1.4);
      K.txt(c, E, 'v = ' + v.toFixed(3) + 'c', W - 12, 10, { a: 'right', b: 'top' });
    },
  });
}
