/* sph4u-11-ship-length (puzzle of the day) */
/* SPH4U Ch 11: a ship 100 m long and 30 m tall (at rest) speeds up to 0.80c as it passes Earth. Seen from Earth.
   L_m = L_s/γ with γ = 1/√(1 − v²/c²): at 0.80c, γ = 1/√(1 − 0.64) = 1.67, so L_m = 100 / 1.67 = 60 m. Height across the motion is not changed: 30 m.
   The length shown at every moment uses the speed at that moment. Picture units: 20 m per unit (100 m = 5 units, 30 m = 1.5 units).
   The ship's motion across the picture is slowed and not to scale; only its shape is. */
{
  const LS = 5, HS = 1.5, VM = 0.8, X0 = 4.0, YC = 6.0, TT = 2.6;
  const gam = v => 1 / Math.sqrt(1 - v * v), ease = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
  const vAt = t => VM * ease(t / 1.5);
  /* position of the ship's centre: 5.1 picture units per time unit at full speed */
  const POS = (() => { const a = [X0]; let x = X0; for (let i = 1; i <= 400; i++) { const t = i * TT / 400; x += 5.1 * vAt(t) * TT / 400; a.push(x); } return a; })();
  const xAt = t => POS[Math.round(Math.max(0, Math.min(1, t / TT)) * 400)];
  /* a ship facing right, centred at pixel (x, y), len by ht pixels (fins included); f squashes round parts along the motion; flame 0 to 1 */
  function ship(c, E, x, y, len, ht, f = 1, flame = 0, a = 1) {
    const K = E.K, P = (u, v) => [x + u * len, y + v * ht]; c.save(); c.globalAlpha *= a;
    if (flame > 0) { const q = flame * (0.5 + 0.08 * Math.sin(performance.now() / 60)); K.poly(c, [P(-0.43, -0.12), P(-0.43 - 0.2 * q / f * f, 0), P(-0.43, 0.12)], '#ff9f43', K.INK, 1.2); K.poly(c, [P(-0.43, -0.06), P(-0.43 - 0.1 * q, 0), P(-0.43, 0.06)], '#ffe680'); }
    for (const s of [-1, 1]) K.poly(c, [P(-0.44, 0.2 * s), P(-0.5, 0.5 * s), P(-0.33, 0.5 * s), P(-0.16, 0.2 * s)], '#c4513f', K.INK, 1.3);
    K.poly(c, [P(-0.44, -0.24), P(0.2, -0.24), P(0.38, -0.15), P(0.5, 0), P(0.38, 0.15), P(0.2, 0.24), P(-0.44, 0.24)], '#aab8cf', K.INK, 1.5);
    K.poly(c, [P(-0.44, 0.06), P(0.44, 0.06), P(0.47, 0.03), P(0.47, 0.03), P(-0.44, 0.03)], '#5d7196');
    c.fillStyle = '#5d7196'; c.fillRect(x - 0.44 * len, y + 0.05 * ht, 0.86 * len, 0.06 * ht);
    K.box(c, x - 0.5 * len, y - 0.14 * ht, 0.06 * len, 0.28 * ht, '#3a4b68', K.INK, 1.2);
    c.beginPath(); c.ellipse(x + 0.2 * len, y - 0.06 * ht, Math.max(1, 0.12 * ht * f), 0.12 * ht, 0, 0, K.TAU); c.fillStyle = '#22b8f0'; c.fill(); c.strokeStyle = K.INK; c.lineWidth = 1.3; c.stroke();
    c.restore();
  }
  /* a dimension line between two pixel points with end ticks, and its label */
  function dim(c, E, a, b, s, o) { const K = E.K, [x1, y1] = a, [x2, y2] = b, vert = Math.abs(x2 - x1) < 1, t = 5; K.line(c, [a, b], '#b9c6da', 1.4); for (const [x, y] of [a, b]) K.line(c, vert ? [[x - t, y], [x + t, y]] : [[x, y - t], [x, y + t]], '#b9c6da', 1.4); K.txt(c, E, s, ...o.at, o); }
  function earth(c, E) { const K = E.K, { X, Y, k } = E, cx = X(8), cy = Y(-34), R = 35.6 * k; c.save(); c.beginPath(); c.arc(cx, cy, R, 0, K.TAU); c.fillStyle = '#2f6fae'; c.fill(); c.clip();
    c.fillStyle = '#3f9a5c'; for (const [u, w, h] of [[2.2, 2.6, 0.7], [7.6, 3.4, 0.9], [13.4, 2.2, 0.6]]) { c.beginPath(); c.ellipse(X(u), Y(1.55), w * k / 2, h * k, 0, 0, K.TAU); c.fill(); } c.restore();
    c.beginPath(); c.arc(cx, cy, R, 0, K.TAU); c.strokeStyle = '#9fc4ea'; c.lineWidth = 1.6; c.stroke(); K.txt(c, E, 'Earth', X(8), Y(0.55), { a: 'center', c: '#dfe6f2', w: 600 }); }
  Potd.add({
    id: 'sph4u-11-ship-length', course: 'SPH4U', ch: 11, diff: 2, title: 'What shrinks on a fast ship?',
    q: 'Seen from Earth, what shrinks?', lede: 'At rest the ship is 100 m long and 30 m tall, and it is about to pass Earth at 0.8c.',
    picks: [{ a: 'H', label: 'Its height' }, { a: 'L', label: 'Its length' }, { a: 'B', label: 'Both' }], right: 'L',
    ok: 'Right! Only its length shrinks.', no: 'Not quite. Only its length shrinks.',
    mis: 'Length contraction is only along the motion.', why: 'At 0.8c, γ = 1.67, so the ship is 100 m / 1.67 = 60 m long. Its height, across the motion, stays 30 m.',
    aria: 'A rocket ship 100 m long and 30 m tall sits at rest above Earth, with its length and height marked. It is about to speed up to the right.',
    view: { x: [0, 16], y: [0, 10.4] }, T: TT, rate: 0.6, hold: 1.4, note: '', slow: 'Slow motion',
    still(c, E) { const K = E.K, { W, H } = E; K.lab(c, E); for (let i = 0; i < 46; i++) K.disc(c, K.sd(i * 3.1) * W, K.sd(i * 7.7 + 2) * H * 0.8, 1 + K.sd(i), 'rgba(220,230,255,.35)'); earth(c, E); },
    frame(c, E, S) {
      const K = E.K, { X, Y, k, nar, W } = E, t = S.st === 'ask' ? 0 : S.t, v = vAt(t), g = gam(v), xc = xAt(t), len = LS * k / g, ht = HS * k, fs = nar ? 13 : 15;
      const top = Y(YC) - ht / 2, bot = Y(YC) + ht / 2, gx = X(X0);
      /* the ship's size at rest stays behind as a dashed outline */
      if (S.st !== 'ask') { c.save(); c.setLineDash([6, 5]); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1.6; c.strokeRect(gx - LS * k / 2, top, LS * k, ht); c.restore(); K.txt(c, E, 'At rest', gx, top - 8, { a: 'center', b: 'bottom', c: '#b9c6da', w: 600 });
        /* level lines: the top and bottom carry straight across */
        for (const y of [top, bot]) K.line(c, [[gx + LS * k / 2 + 4, y], [W - 4, y]], 'rgba(34,184,240,.5)', 1.3, [4, 6]); }
      ship(c, E, X(xc), Y(YC), len, ht, 1 / g, t > 0 && t < 1.6 ? 1 - t / 1.6 : 0);
      const ly = bot + (nar ? 14 : 18);
      dim(c, E, [X(xc) - len / 2, ly], [X(xc) + len / 2, ly], Math.round(100 / g) + ' m', { at: [X(xc), ly + (nar ? 14 : 16)], a: 'center', c: '#ffe680' });
      const hx = X(xc) + len / 2 + (nar ? 8 : 12); dim(c, E, [hx, top], [hx, bot], '30 m', { at: [hx + 8, Y(YC)], a: 'left', c: '#8fdcff' });
      /* the velocity arrow rides a row above the 'At rest' label, so it never passes over the label */
      if (v > 0.02) { const ay = top - (nar ? 31 : 38); K.arrow(c, X(xc) - len / 2, ay, X(xc) - len / 2 + 1.6 * k * v / VM + 12, ay, '#3ddc84', nar ? 2.5 : 3); }
      K.txt(c, E, 'v = ' + v.toFixed(2) + 'c', W - 12, 10, { a: 'right', b: 'top' });
      K.txt(c, E, 'γ = ' + g.toFixed(2), W - 12, 10 + fs + 8, { a: 'right', b: 'top', c: '#b9c6da' });
    },
  });
}
