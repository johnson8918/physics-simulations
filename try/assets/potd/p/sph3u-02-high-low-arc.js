/* sph3u-02-high-low-arc (puzzle of the day) */
/* SPH3U Ch 2: the same launcher, at the same speed, hits the same target with a low arc and then a high arc. Which is in the air longer?
   Numbers: 11.5 m/s from the launcher's cup at (0, 0.48 m) to the target's centre at (8 m, 3.0 m), g = 9.81 m/s^2. Solving
   2.52 = 8 tan(a) - 9.81 x 64 / (2 x 11.5^2 cos^2(a)) gives a = 38.8 degrees (low) or 68.7 degrees (high).
   Times: 8 / (11.5 cos a) = 0.89 s (low) and 1.92 s (high), about twice as long. The high arc tops out 6.3 m up.
   After each hit the ball drops straight down from the board to the grass. Dots every 0.1 s. */
{
  const G = 9.81, V = 11.5, P0 = [0, 0.48], TG = [8, 3], D = Math.PI / 180, COL = ['#ffd60a', '#22b8f0'];
  const ANG = (() => { const dx = TG[0] - P0[0], dy = TG[1] - P0[1], a = G * dx * dx / (2 * V * V), q = Math.sqrt(dx * dx - 4 * a * (a + dy)); return [Math.atan((dx - q) / (2 * a)), Math.atan((dx + q) / (2 * a))]; })();
  const TF = ANG.map(a => (TG[0] - P0[0]) / (V * Math.cos(a))), S2 = TF[0] + 0.9, T = S2 + TF[1] + 0.75;
  const fly = (i, q) => { q = Math.max(0, Math.min(q, TF[i])); return [P0[0] + V * Math.cos(ANG[i]) * q, P0[1] + V * Math.sin(ANG[i]) * q - G * q * q / 2]; };
  Potd.add({
    id: 'sph3u-02-high-low-arc', course: 'SPH3U', ch: 2, diff: 3, title: 'High arc or low arc',
    q: 'Which ball is in the air longer?', lede: 'The same launcher, at the same speed, hits the same target twice: once with a low arc and once with a high arc.',
    picks: [{ a: 'H', label: 'High arc', dot: COL[1] }, { a: 'L', label: 'Low arc', dot: COL[0] }, { a: 'S', label: 'Same time' }], right: 'H',
    ok: 'Right! The high arc takes longer.', no: 'Not quite. The high arc takes longer.',
    mis: 'Same target doesn’t mean the same time in the air.', why: 'The high shot has more upward speed, so it climbs higher and needs more time to come back down, about twice as long here.',
    aria: 'At night on a lawn by the Rideau River, a launcher on a stand faces a round target on a post. A yellow dashed low arc and a blue dashed high arc both run from the launcher to the centre of the target.',
    view: { x: [-2, 11], y: [-1.4, 8], nar: { x: [-1.6, 10.6], y: [-1.4, 8.4] } }, T, rate: 0.7, hold: 1.4,
    setup(E) { E.ry = E.nar ? 17 : 23; E.rx = E.ry * 0.42; E.hr = E.r / E.k; },
    still(c, E) {
      const K = E.K, { W, nar, k, X, Y } = E, gy = Y(0);
      K.night(c, E, { fb: Y(1.9), river: gy, moon: [W * (nar ? 0.86 : 0.88), nar ? 38 : 46], clouds: [[0.13, nar ? 100 : 118, nar ? 0.3 : 0.46, 2, 0], [0.78, nar ? 104 : 128, nar ? 0.34 : 0.5, 0, 1]] });
      K.lawn(c, E, gy); K.oak(c, X(10.4), gy + 1, Math.max(k * 1.9, nar ? 56 : 0) / 38); K.bush(c, X(-1.5), gy + 1, nar ? 0.8 : 1.1);
    },
    frame(c, E, S) {
      const K = E.K, { X, Y, r, nar, rx, ry, hr, W, k } = E, going = S.st !== 'ask', t = going ? S.t : 0, gy = Y(0), P = (i, q) => { const [a, b] = fly(i, q); return [X(a), Y(b)]; };
      /* the two paths, dashed in their colours */
      for (let i = 0; i < 2; i++) K.line(c, Array.from({ length: 41 }, (_, n) => P(i, TF[i] * n / 40)), i ? `rgba(34,184,240,${going ? 0.4 : 0.75})` : `rgba(255,214,10,${going ? 0.4 : 0.75})`, 2, [7, 6]);
      /* dots every 0.1 s along each flight so far */
      if (going) for (let i = 0; i < 2; i++) { const q0 = i ? t - S2 : t; for (let s = 0.1; s <= q0 + 1e-9 && s < TF[i] - 0.03; s += 0.1) { const [x, y] = P(i, s); K.disc(c, x, y, nar ? 3 : 3.6, COL[i], K.INK, 1); } }
      /* the target: a round board on a post, turned a little toward the launcher, its face touching where the ball's edge arrives */
      const bx = X(TG[0]) + r + rx, by = Y(TG[1]), m = nar ? 0.95 : 1.2;
      K.box(c, bx - 12 * m, gy - 7 * m, 24 * m, 7 * m, '#3a4b68'); K.box(c, bx - 4.5 * m, by, 9 * m, gy - 7 * m - by, '#3a4b68');
      for (const [f, col] of [[1, '#e9eef6'], [0.72, '#d5402f'], [0.46, '#e9eef6'], [0.22, '#d5402f']]) { c.beginPath(); c.ellipse(bx, by, rx * f, ry * f, 0, 0, K.TAU); c.fillStyle = col; c.fill(); c.strokeStyle = K.INK; c.lineWidth = f === 1 ? 1.6 : 0.8; c.stroke(); }
      /* the launcher: low angle first, then it turns up for the high shot */
      const ang = t < TF[0] + 0.2 ? ANG[0] : t < TF[0] + 0.7 ? ANG[0] + (ANG[1] - ANG[0]) * K.clamp((t - TF[0] - 0.2) / 0.5, 0, 1) : ANG[1];
      K.launcher(c, E, X(P0[0]), Y(P0[1]), ang);
      /* each ball: in the cup, flying, then dropping from the board to the grass */
      const ballAt = (i, q) => { if (q <= TF[i]) return P(i, q); const s = q - TF[i]; return [X(TG[0]), Y(Math.max(hr, TG[1] - G * s * s / 2))]; };
      K.ball(c, E, ...ballAt(0, t), COL[0]);
      if (t > TF[0] + 0.7) K.ball(c, E, ...(t < S2 ? [X(P0[0]), Y(P0[1])] : ballAt(1, t - S2)), COL[1]);
      /* the times, shown once each ball reaches the target */
      const lab = (i, x, y) => { c.globalAlpha = K.clamp(((i ? t - S2 : t) - TF[i]) * 5, 0, 1); K.txt(c, E, TF[i].toFixed(2) + ' s', x, y, { a: 'center', c: i ? '#9fdcf7' : '#ffe27a' }); c.globalAlpha = 1; };
      if (going) { const a0 = V * Math.sin(ANG[0]) / G, a1 = V * Math.sin(ANG[1]) / G, [x0, y0] = P(0, a0), [x1, y1] = P(1, a1); if (t > TF[0]) lab(0, x0, y0 + (nar ? 18 : 22)); if (t - S2 > TF[1]) lab(1, x1, y1 - (nar ? 16 : 20)); }
      if (going) { const i = t < S2 ? 0 : 1, q = Math.min(i ? t - S2 : t, TF[i]); K.txt(c, E, 't = ' + q.toFixed(2) + ' s', W - 12, 10, { a: 'right', b: 'top' }); }
    },
  });
}
