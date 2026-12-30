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
    /* the site's spaceship (PotdArt.ship, from things.js, as on the length contraction page): fins included it fills len by ht */
    c.save(); c.translate(x, y); PotdArt.ship(c, -0.01 * len, 0, len / 1.02, ht / 1.76, false, 0); c.restore();
    const [hx, hy] = P(0.5, 0); K.disc(c, hx, hy, Math.max(3, 0.1 * ht), '#fff2a8', K.INK, 1.2);
  }
  /* Earth along the bottom: the site's shared detailed Earth (earth.js), its top at Y(1.6). ground(E)(px) is its surface row at px */
  const ground = E => { const cx = E.X(8), cy = E.Y(-34), R = 35.6 * E.k; return px => cy - Math.sqrt(Math.max(0, R * R - (px - cx) * (px - cx))); };
  function earth(c, E) { const K = E.K, { X, Y, k } = E; window.PotdArt.earthHorizon(c, X(8), Y(-34), 35.6 * k); K.txt(c, E, 'Earth', E.nar ? X(7.65) : X(9.25), E.nar ? Y(-0.25) : Y(1.05), { a: 'center', c: '#dfe6f2', w: 600 }); }
  /* sizes and places of the lamp and the detector, in px. The lamp's lens is at X(X0), the detector's lenses face left with their fronts at X(XD) */
  function kit(E) {
    const { X, Y, k, nar } = E, s = Math.max(8.5, 0.44 * k), px = X(X0) - s - 2.5, r = nar ? 7 : 9, lx = X(XD) + 0.62 * r, back = lx + 2.85 * r;
    const mw = Math.max(10, 0.34 * k), mx = back + mw * 0.3 + 2;
    return { s, px, r, lx, back, mw, mx, top: Y(YS + 0.9), ltop: Y(YL) + 0.65 * s };
  }
  /* a light flash: a short bright streak whose front is at pixel x, its tail never behind x0 (the lens or the nose it leaves from) */
  function flash(c, E, x, y, col, x0 = -1e9) { const K = E.K, l = Math.min(E.nar ? 16 : 24, x - x0); if (l > 0) { K.line(c, [[x - l, y], [x, y]], K.INK, E.nar ? 7 : 8); K.line(c, [[x - l, y], [x, y]], col, E.nar ? 4 : 5); } K.disc(c, x, y, E.nar ? 4 : 5, '#fffbe0', K.INK, 1.2); }
  /* half the detector mast's width at row py (PotdArt.mast's own geometry, nothing drawn) */
  const mw = (E, G, py) => window.PotdArt.mast(null, G.mx, G.top, 0, G.mw, { ground: ground(E) }).half(py);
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
      /* the lamp's mast and the detector's mast stand on Earth: their footings follow its curved surface into the ground (PotdArt.mast) */
      earth(c, E);
      const A = window.PotdArt, G = kit(E), g = ground(E);
      A.mast(c, G.px, G.ltop, g(G.px), Math.max(11, 0.4 * k), { ground: g });
      const D = A.mast(c, G.mx, G.top, g(G.mx), G.mw, { ground: g, beacon: true });
      c.font = `600 ${nar ? 13 : 15}px "Hanken Grotesk",system-ui`; const dl = c.measureText('Detector').width;
      K.txt(c, E, 'Detector', Math.min(G.mx, W - dl / 2 - 8), G.top - (nar ? 12 : 14), { a: 'center', b: 'bottom', c: '#b9c6da', w: 600 });
      const yb = Y(YL) + (nar ? 30 : 42); K.line(c, [[X(X0), yb], [X(XD), yb]], '#56627a', 1.2); for (const x of [X0, XD]) K.line(c, [[X(x), yb - 4], [X(x), yb + 4]], '#56627a', 1.2); K.txt(c, E, '300 m', X((X0 + XD) / 2), yb - 4, { a: 'center', b: 'bottom', c: '#b9c6da', w: 600 });
    },
    frame(c, E, S) {
      const K = E.K, { X, Y, k, nar, W } = E, t = S.st === 'ask' ? 0 : S.t, len = 2.3 * k, ht = 0.82 * k, xn = X0 + V * CU * t, xp = X0 + CU * t;
      ship(c, E, X(xn) - len / 2, Y(YS), len, ht);
      const ay = Y(YS) - ht / 2 - (nar ? 12 : 16), ax = X(xn) - len * 0.6; K.arrow(c, ax, ay, ax + 0.5 * 2.4 * k, ay, '#3ddc84', nar ? 2.5 : 3); K.txt(c, E, '0.5c', ax + 1.2 * k + 6, ay);
      /* the lamp head on its mast: its lens lights cyan as it flashes, then fades */
      const G = kit(E), lit = t > 0 ? Math.max(0, 1 - t / 0.35) : 0;
      window.PotdArt.lamp(c, G.px, Y(YL), G.s, 0, { col: '#8fdcff', on: lit > 0 ? 0.55 + 0.45 * lit : 0, glow: lit });
      /* the detector's two sensor heads on the mast's left side: a lens lights in its flash's colour when the flash arrives, its status light blinks green, then stays on */
      const on = t >= TT - 1e-6, blink = on && (S.st === 'done' || S.after > 1.2 || Math.floor(Math.max(0, S.after) * 6) % 2 === 0);
      for (const [y, col] of [[YS, YEL], [YL, CY]]) { const py = Y(y); window.PotdArt.sensor(c, G.lx, py, G.r, { dir: -1, col, lit: on ? 1 : 0, led: blink, arm: G.mx - mw(E, G, py) - G.back }); }
      /* the two flashes; a dashed line joins their fronts to show they stay level. It breaks round the lamp's label */
      c.font = `600 ${nar ? 13 : 15}px "Hanken Grotesk",system-ui`; const lw = c.measureText('Lamp on Earth').width, lx0 = G.px - G.s, lb = Y(YL) - 0.65 * G.s - 6, lt = lb - (nar ? 15 : 18);
      if (t > 0 && !on) { const x = X(xp), y0 = Y(YS) + 7, y1 = Y(YL) - 7; const parts = x > lx0 - 3 && x < lx0 + lw + 3 ? [[y0, lt - 3], [lb + 3, y1]] : [[y0, y1]]; for (const [a, b] of parts) if (b > a) K.line(c, [[x, a], [x, b]], 'rgba(255,255,255,.55)', 1.4, [4, 5]);
        flash(c, E, x, Y(YS), YEL, X(xn) + 0.1 * ht); flash(c, E, x, Y(YL), CY, X(X0)); }
      if (on) { for (const [y, col] of [[YS, '#ffe680'], [YL, '#8fdcff']]) K.txt(c, E, '1.00 µs', G.lx - 0.62 * G.r - 8, Y(y) - (nar ? 13 : 16), { a: 'right', c: col }); }
      /* the lamp's label after the flashes, so the dashed line and the flash never cross over it */
      K.txt(c, E, 'Lamp on Earth', lx0, lb, { b: 'bottom', c: '#8fdcff', w: 600 });
      K.txt(c, E, 't = ' + t.toFixed(2) + ' µs', W - 12, 10, { a: 'right', b: 'top' });
    },
  });
}
