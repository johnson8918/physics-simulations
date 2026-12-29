/* sph4u-11-flashlight-ship (puzzle of the day) */
/* SPH4U Ch 11: a ship flying at 0.50c flashes its headlight forward just as its nose passes a lamp on Earth, which flashes at the same moment.
   Measured on Earth: a detector 300 m ahead. Light from both sources moves at c = 3.00 × 10⁸ m/s, so both flashes take 300 / 3.00 × 10⁸ = 1.00 µs.
   In that time the ship moves 0.50 × 300 = 150 m. Picture units: 11.1 units = 300 m, so c = 11.1 units per µs and the ship moves 5.55 units.
   Light slowed down a great deal for the eye. */
{
  const X0 = 2.9, XD = 14.0, CU = XD - X0, V = 0.5, YS = 7.25, YL = 3.7, TT = 1.0;
  const YEL = '#ffd60a', CY = '#22b8f0';
  function ship(c, E, x, y, len, ht) {
    const K = E.K, P = (u, v) => [x + u * len, y + v * ht];
    for (const s of [-1, 1]) K.poly(c, [P(-0.44, 0.2 * s), P(-0.5, 0.5 * s), P(-0.33, 0.5 * s), P(-0.16, 0.2 * s)], '#c4513f', K.INK, 1.2);
    K.poly(c, [P(-0.44, -0.24), P(0.2, -0.24), P(0.38, -0.15), P(0.5, 0), P(0.38, 0.15), P(0.2, 0.24), P(-0.44, 0.24)], '#aab8cf', K.INK, 1.4);
    K.poly(c, [P(-0.44, 0.05), P(0.42, 0.05), P(0.42, 0.11), P(-0.44, 0.11)], '#5d7196');
    K.poly(c, [P(-0.5, -0.14), P(-0.44, -0.14), P(-0.44, 0.14), P(-0.5, 0.14)], '#3a4b68', K.INK, 1.1);
    const [wx, wy] = P(0.12, -0.06); K.disc(c, wx, wy, Math.max(2.5, 0.12 * ht), CY, K.INK, 1.2);
    const [hx, hy] = P(0.5, 0); K.disc(c, hx, hy, Math.max(3, 0.1 * ht), '#fff2a8', K.INK, 1.2);
  }
  function earth(c, E) { const K = E.K, { X, Y, k } = E, cx = X(8), cy = Y(-34), R = 35.6 * k; c.save(); c.beginPath(); c.arc(cx, cy, R, 0, K.TAU); c.fillStyle = '#2f6fae'; c.fill(); c.clip();
    c.fillStyle = '#3f9a5c'; for (const [u, w, h] of [[2.2, 2.6, 0.7], [7.6, 3.4, 0.9], [13.4, 2.2, 0.6]]) { c.beginPath(); c.ellipse(X(u), Y(1.55), w * k / 2, h * k, 0, 0, K.TAU); c.fill(); } c.restore();
    c.beginPath(); c.arc(cx, cy, R, 0, K.TAU); c.strokeStyle = '#9fc4ea'; c.lineWidth = 1.6; c.stroke(); K.txt(c, E, 'Earth', X(8), Y(0.55), { a: 'center', c: '#dfe6f2', w: 600 }); }
  /* a light flash: a short bright streak whose front is at pixel x */
  function flash(c, E, x, y, col) { const K = E.K, l = E.nar ? 16 : 24; K.line(c, [[x - l, y], [x, y]], K.INK, E.nar ? 7 : 8); K.line(c, [[x - l, y], [x, y]], col, E.nar ? 4 : 5); K.disc(c, x, y, E.nar ? 4 : 5, '#fffbe0', K.INK, 1.2); }
  Potd.add({
    id: 'sph4u-11-flashlight-ship', course: 'SPH4U', ch: 11, diff: 2, title: 'Light from a fast ship',
    q: 'Measured on Earth, how fast does the ship’s light travel?', lede: 'The ship flies at 0.5c and flashes its headlight forward just as it passes a lamp on Earth that flashes too.',
    picks: [{ a: 'C', label: 'c' }, { a: 'F', label: '1.5c' }, { a: 'H', label: '0.5c' }], right: 'C',
    ok: 'Right! It travels at c.', no: 'Not quite. It travels at c.',
    mis: 'Light’s speed does not add to its source’s speed.', why: 'Light moves at c = 3.00 × 10⁸ m/s for every observer, whatever its source does, so both flashes reach the detector together.',
    aria: 'Above Earth, a ship flying right at 0.5c is about to flash its headlight forward just as its nose passes a lamp on a tower on Earth, which flashes at the same moment. A detector tower on Earth stands 300 m ahead.',
    view: { x: [0, 16], y: [0, 10.4] }, T: TT, rate: 0.3, hold: 1.4, note: '', slow: 'Light slowed down',
    still(c, E) {
      const K = E.K, { W, H, X, Y, k, nar } = E; K.lab(c, E); for (let i = 0; i < 40; i++) K.disc(c, K.sd(i * 3.1) * W, K.sd(i * 7.7 + 2) * H * 0.7, 1 + K.sd(i), 'rgba(220,230,255,.3)');
      /* the lamp tower and the detector tower, both standing on Earth: drawn before Earth so their feet go into the ground instead of hanging over it */
      const w = Math.max(8, 0.24 * k); K.box(c, X(X0) - w / 2, Y(YL), w, Y(0.9) - Y(YL), '#3a4b68'); K.box(c, X(X0) - w * 1.1, Y(YL) - w * 0.7, w * 2.2, w * 1.4, '#4b5f80');
      const dw = Math.max(12, 0.4 * k); K.box(c, X(XD), Y(YS + 0.9), dw, Y(0.9) - Y(YS + 0.9), '#3a4b68');
      earth(c, E);
      K.txt(c, E, 'Detector', X(XD) + dw / 2, Y(YS + 0.9) - 6, { a: 'center', b: 'bottom', c: '#b9c6da', w: 600 });
      const yb = Y(YL) + (nar ? 30 : 42); K.line(c, [[X(X0), yb], [X(XD), yb]], '#56627a', 1.2); for (const x of [X0, XD]) K.line(c, [[X(x), yb - 4], [X(x), yb + 4]], '#56627a', 1.2); K.txt(c, E, '300 m', X((X0 + XD) / 2), yb - 4, { a: 'center', b: 'bottom', c: '#b9c6da', w: 600 });
    },
    frame(c, E, S) {
      const K = E.K, { X, Y, k, nar, W } = E, t = S.st === 'ask' ? 0 : S.t, len = 2.3 * k, ht = 0.82 * k, xn = X0 + V * CU * t, xp = X0 + CU * t, dw = Math.max(12, 0.4 * k);
      ship(c, E, X(xn) - len / 2, Y(YS), len, ht);
      const ay = Y(YS) - ht / 2 - (nar ? 12 : 16), ax = X(xn) - len * 0.6; K.arrow(c, ax, ay, ax + 0.5 * 2.4 * k, ay, '#3ddc84', nar ? 2.5 : 3); K.txt(c, E, '0.5c', ax + 1.2 * k + 6, ay);
      /* the two flashes; a dashed line joins their fronts to show they stay level */
      const on = t >= TT - 1e-6;
      for (const [y, col] of [[YS, YEL], [YL, CY]]) { K.disc(c, X(XD) + dw / 2, Y(y), nar ? 6 : 8, on ? col : '#16213a', K.EDGE, 1.5); }
      if (t > 0 && !on) { K.line(c, [[X(xp), Y(YS) + 7], [X(xp), Y(YL) - 7]], 'rgba(255,255,255,.55)', 1.4, [4, 5]); flash(c, E, X(xp), Y(YS), YEL); flash(c, E, X(xp), Y(YL), CY); }
      if (on) { for (const [y, col] of [[YS, '#ffe680'], [YL, '#8fdcff']]) K.txt(c, E, '1.00 µs', X(XD) - 8, Y(y) - (nar ? 13 : 16), { a: 'right', c: col }); }
      /* the lamp's label after the flashes, so the dashed line and the flash never cross over it */
      { const w = Math.max(8, 0.24 * k); K.txt(c, E, 'Lamp on Earth', X(X0) - w * 1.1, Y(YL) - w * 0.7 - 6, { b: 'bottom', c: '#8fdcff', w: 600 }); }
      K.txt(c, E, 't = ' + t.toFixed(2) + ' µs', W - 12, 10, { a: 'right', b: 'top' });
    },
  });
}
