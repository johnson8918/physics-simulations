/* sph3u-03-ball-going-up (puzzle of the day) */
/* SPH3U Ch 3: a ball fired from a launcher on a lawn by the Ottawa River, shown on its way up. Which forces act on it?
   Numbers: v = 14 m/s at 55° from 0.9 m up: v_x = 8.03 m/s, v_y = 11.47 m/s, g = 9.81 m/s^2, no air resistance.
   Shown first at t = 0.45 s (still rising, v_y = 7.06 m/s). The answer stops at about 2.2 s, 1.6 m above the lawn, before it lands (once it touches the lawn, the lawn pushes too).
   Once it leaves the launcher the only force is gravity, F_g, the same size and direction at every point. */
{
  const OR = '#ff9f43', G = 9.81, V = 14, A = 55 * Math.PI / 180, VX = V * Math.cos(A), VY = V * Math.sin(A), H0 = 0.9, T0 = 0.45;
  const flab = (c, E, s, sub, x, y, o = {}) => { const K = E.K, fs = E.nar ? 14 : 16, ss = E.nar ? 12 : 13; c.font = `700 ${fs}px "Hanken Grotesk",system-ui`; const w1 = c.measureText(s).width; c.font = `700 ${ss}px "Hanken Grotesk",system-ui`; const w = w1 + 1 + c.measureText(sub).width, x0 = o.a === 'right' ? x - w : o.a === 'center' ? x - w / 2 : x; K.txt(c, E, s, x0, y, { s: fs, c: o.c }); K.txt(c, E, sub, x0 + w1 + 1, y + fs * 0.32, { s: ss, c: o.c }); return w; };
  const pos = t => [VX * t, H0 + VY * t - G * t * t / 2];
  Potd.add({
    id: 'sph3u-03-ball-going-up', course: 'SPH3U', ch: 3, diff: 4, title: 'Forces on a ball going up',
    q: 'Which forces act on the ball now?', lede: 'The launcher has fired the ball. Here it is partway up, still rising.',
    picks: [{ a: 'G', label: 'Gravity only' }, { a: 'B', label: 'Gravity and launch' }, { a: 'L', label: 'Launch force only' }], right: 'G',
    ok: 'Right! Only gravity acts on it.', no: 'Not quite. Only gravity acts on it.',
    mis: 'No force of the launch travels with the ball.', why: 'The push ended when the ball left the launcher. It keeps moving up because of its velocity, and gravity slows it.',
    aria: 'At night on a lawn by the Ottawa River, a launcher tilted up and to the right has just fired a yellow ball. The ball is partway up, with a green arrow showing its velocity up and to the right.',
    view: { x: [-3.4, 21.2], y: [-1.4, 10.4] },
    setup(E) { const g = E.r / E.k; let t = T0; while (pos(t)[1] > g + 1.6 || t < 1) t += 0.002; E.TL = t; this.T = t - T0; },
    T: 2, rate: 0.5, hold: 1.3,
    still(c, E) {
      const K = E.K, { W, nar, k, X, Y } = E, gy = Y(0);
      K.night(c, E, { fb: Y(2.4), river: gy, moon: [W * 0.62, nar ? 34 : 44], clouds: [[0.36, nar ? 30 : 32, nar ? 0.4 : 0.62, 1, 1], [0.86, nar ? 70 : 92, nar ? 0.36 : 0.56, 2, 0]] });
      K.lawn(c, E, gy); K.oak(c, X(20.4), gy + 1, Math.max(k * 3.6, nar ? 52 : 74) / 38); K.bush(c, X(-1.6), gy + 1, k / 26);
    },
    frame(c, E, S) {
      const K = E.K, { X, Y, r, nar, k } = E, P = this, go = S.st !== 'ask', t = go ? Math.min(T0 + S.t, E.TL) : T0, L = nar ? 26 : 34;
      /* the faint path the ball has taken so far */
      const trail = []; for (let s = 0; s <= T0 + 1e-9; s += 0.03) trail.push(E.P(pos(s))); K.line(c, trail, 'rgba(255,255,255,.35)', 1.6, [4, 6]);
      K.launcher(c, E, X(0), Y(H0), A, { floor: Y(0) });
      /* ghosts every 0.3 s, each with the same F_g arrow */
      if (go) for (let s = T0 + 0.3; s < t - 0.05; s += 0.3) { const [x, y] = E.P(pos(s)); c.globalAlpha = 0.45; K.arrow(c, x, y + r + 2, x, y + r + 2 + L, OR, 2.6); c.globalAlpha = 1; K.ball(c, E, x, y, '#ffd60a', '', 0.32); }
      const [x, y] = E.P(pos(t)), vy = VY - G * t, sp = Math.hypot(VX, vy), q = Math.max(24, sp * k * (nar ? 0.2 : 0.17));
      if (go) { K.arrow(c, x, y + r + 2, x, y + r + 2 + L, OR); flab(c, E, 'F', 'g', x, y + r + L + (nar ? 13 : 15), { a: 'center' }); }
      { const ux = VX / sp, uy = -vy / sp; K.arrow(c, x + ux * (r + 3), y + uy * (r + 3), x + ux * (r + 3 + q), y + uy * (r + 3 + q)); }
      K.ball(c, E, x, y);
      if (S.after >= 0) { c.globalAlpha = K.clamp(S.after * 2, 0, 1); const [ax, ay] = E.P(pos(VY / G)); K.txt(c, E, 'Only gravity, the whole way', ax, ay - r - (nar ? 18 : 22), { a: 'center' }); c.globalAlpha = 1; }
      K.txt(c, E, 't = ' + t.toFixed(2) + ' s', E.W - 12, 10, { a: 'right', b: 'top' });
    },
  });
}
