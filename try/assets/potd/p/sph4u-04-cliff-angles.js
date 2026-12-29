/* sph4u-04-cliff-angles (puzzle of the day) */
/* SPH4U Ch 4: one launcher 20 m above the Ottawa River fires three balls at 12.0 m/s, 0.6 s apart: at 70°, then 45°, then level (0°).
   Energy per kg: ½v_f^2 = ½(12.0)^2 + 9.81 x 20, v_f = √(144 + 392.4) = 23.2 m/s for all three, whatever the angle; only the direction differs.
   Flight times and ranges: 70°: 3.47 s, 14.3 m; 45°: 3.06 s, 26.0 m; 0°: 2.02 s, 24.2 m. The launcher sits 1.6 m back from x = 0. */
{
  const K = Potd.kit, G = 9.81, H = 20, V = 12, EX = 0.6;
  const X0 = -1.6, BALLS = [{ a: 70, t0: 0, col: '#ff7eb6' }, { a: 45, t0: 0.6, col: '#22b8f0' }, { a: 0, t0: 1.2, col: '#ffd60a' }];
  BALLS.forEach(b => { const q = b.a * Math.PI / 180; b.vx = V * Math.cos(q); b.vy = V * Math.sin(q); b.tl = (b.vy + Math.sqrt(b.vy * b.vy + 2 * G * H)) / G; b.xl = X0 + b.vx * b.tl; });
  const T = Math.max(...BALLS.map(b => b.t0 + b.tl)), D2R = Math.PI / 180;
  /* each ball's flight time so far (negative before it is fired), place and speed */
  const fl = (b, t) => t - b.t0, pos = (b, t) => { const q = K.clamp(fl(b, t), 0, b.tl); return [X0 + b.vx * q, H + b.vy * q - G * q * q / 2]; }, spd = (b, t) => { const q = K.clamp(fl(b, t), 0, b.tl); return Math.hypot(b.vx, b.vy - G * q); };
  /* the launcher turns from 70° to 45° and then to 0° between shots */
  const ease = q => q * q * (3 - 2 * q), aim = t => t < 0.6 ? 70 - 25 * ease(K.clamp((t - 0.12) / 0.4, 0, 1)) : 45 - 45 * ease(K.clamp((t - 0.72) / 0.4, 0, 1));
  Potd.add({
    id: 'sph4u-04-cliff-angles', course: 'SPH4U', ch: 4, diff: 3, title: 'Three angles off a cliff',
    q: 'Which ball hits the water fastest?', lede: 'One launcher fires three balls at the same speed, one after another: at 70°, at 45° and level.',
    picks: [{ a: 'L', label: 'Level ball', dot: '#ffd60a' }, { a: 'S', label: 'All the same' }, { a: 'U', label: 'Steepest ball', dot: '#ff7eb6' }], right: 'S',
    ok: 'Right! All three hit at 23.2 m/s.', no: 'Not quite. All three hit at 23.2 m/s.',
    mis: 'The angle changes the direction, not the landing speed.', why: 'Each ball starts with the same kinetic energy and drops the same 20 m, so each gains the same amount. They land at the same speed.',
    aria: 'At night, a launcher stands on top of a cliff over the Ottawa River, aimed at 70 degrees with a pink ball in it. Faint lines show its other two aims, 45 degrees for a blue ball and level for a yellow ball.',
    view: { x: [-14, 32], y: [-3.6, 29.5], nar: { x: [-13.4, 29], y: [-3.6, 29.5] } }, T, rate: 0.5, hold: 1.5,
    setup(E) { E.EX = EX; E.br = E.nar ? 8 : 10; },
    still(c, E) {
      const { W, H: Hc, nar, k, X, Y } = E, fb = Y(3.6), top = Y(18.5);
      K.night(c, E, { fb, moon: [W * (nar ? 0.88 : 0.68), nar ? 100 : 50], tower: X(27), water: x => x > X(E.EX), clouds: [[0.2, nar ? 34 : 30, nar ? 0.38 : 0.55, 1, 1], [0.66, Y(12), nar ? 0.3 : 0.5, 2, 1]] });
      /* the cliff: rock in flat planes with an outline, ledges with shrubs, rocks at its foot */
      const F = [[0, 18.5], [0.3, 16.4], [-0.2, 14], [0.1, 11.6], [-0.6, 9], [-0.3, 6.2], [-0.8, 3.2], [-0.5, -0.4], [-0.7, -6]].map(([a, b]) => [X(E.EX + a), Y(b)]), body = [[-20, top], ...F, [F[8][0], Hc + 20], [-20, Hc + 20]];
      K.poly(c, body, '#56627a', K.INK, 1.6); c.save(); K.poly(c, body); c.clip();
      for (let i = 0; i < F.length - 1; i++) { const [a, b] = F[i], [p, q] = F[i + 1], w = k * (1 + 0.5 * K.sd(i + 4)); K.poly(c, [[a, b], [p, q], [p - w, q], [a - w, b]], i % 2 ? '#65728a' : '#6e7c94'); if (i % 2 === 0) K.poly(c, [[a, b], [a - w * 1.6, b], [a - w * 0.6, b + k * 0.5]], '#8492a8'); }
      c.strokeStyle = '#444f64'; c.lineWidth = 2; for (const [y, s0] of [[15.4, 1], [11.1, 2], [7.4, 3], [2.8, 4]]) { c.beginPath(); for (let x = -2; x <= F[3][0] + 4; x += 6) c.lineTo(x, Y(y) + 2.2 * Math.sin(x / 23 + s0)); c.stroke(); }
      c.strokeStyle = '#3a4357'; c.lineWidth = 1.2; for (let i = 0; i < 9; i++) { const a = X(E.EX - 2 - 7 * K.sd(i + 30)), b = Y(17 - 16 * K.sd(i + 40)); c.beginPath(); c.moveTo(a, b); c.lineTo(a + k * 0.5, b + k * 0.9); c.lineTo(a + k * 0.2, b + k * 1.7); c.stroke(); }
      c.restore(); K.poly(c, body, null, K.INK, 1.6);
      const sh = k / 16; K.bush(c, F[2][0] - k * 1.1, F[2][1] + 1, sh * 0.9); K.bush(c, F[4][0] - k * 1.2, F[4][1] + 1, sh * 0.8);
      K.boulder(c, F[7][0] + k * 0.4, Y(-0.5), sh * 1.3); K.boulder(c, F[7][0] - k * 1.2, Y(-0.6), sh);
      c.strokeStyle = 'rgba(214,236,255,.55)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(F[7][0] - k * 2.6, Y(-0.55)); c.quadraticCurveTo(F[7][0], Y(-0.75), F[7][0] + k * 2.2, Y(-0.55)); c.stroke();
      /* trees and grass on top */
      const ex = F[0][0], ph = nar ? 46 : 66, lx = X(-12.6) + ph * 0.2; K.pine(c, lx - ph * 1.05, top + 1, Math.max(k * 7.2, ph * 1.05) / 44); K.oak(c, lx - ph * 0.35, top + 1, Math.max(k * 5.4, ph * 0.85) / 38);
      c.fillStyle = '#2c6b40'; c.beginPath(); c.moveTo(-5, top - 1); for (let q = -5, i = 0; q <= ex + 1; q += 6, i++) c.lineTo(Math.min(q, ex), top + 6 + 2 * Math.sin(i * 2.1) + 1.5 * K.sd(i + 20)); c.lineTo(ex, top - 1); c.closePath(); c.fill(); c.strokeStyle = '#163722'; c.lineWidth = 1.2; c.stroke();
      K.grass(c, -5, ex, top);
    },
    frame(c, E, S) {
      const { X, Y, k, nar, W, br } = E, go = S.st !== 'ask', t = S.t, top = Y(18.5), m = nar ? 0.85 : 1, lx = X(X0), ly = Y(H), R = br + 13 * m;
      /* the three aims, faint, before the answer */
      if (!go) for (const b of BALLS) { const q = b.a * D2R, L = nar ? 36 : 58; K.line(c, [[lx + Math.cos(q) * (R + 3), ly - Math.sin(q) * (R + 3)], [lx + Math.cos(q) * (R + L), ly - Math.sin(q) * (R + L)]], b.col, 2, [4, 4]); K.disc(c, lx + Math.cos(q) * (R + L + 9), ly - Math.sin(q) * (R + L + 9), nar ? 5 : 6, b.col, '#fff', 1.4); }
      K.launcher(c, E, lx, ly, (go ? aim(t) : 70) * D2R, { r: br, m, floor: top });
      /* the ball waiting in the cup */
      const next = BALLS.find(b => fl(b, t) <= 0 && !(go && fl(b, t) === 0 && b.t0 === 0)); if (next && (!go || fl(next, t) < 0)) K.ball(c, E, lx, ly, next.col, '', 1, br); else if (!go) K.ball(c, E, lx, ly, BALLS[0].col, '', 1, br);
      if (go) for (const b of BALLS) { c.globalAlpha = 0.7; for (let s = 0.15; s < Math.min(fl(b, t), b.tl) - 0.05; s += 0.15) { const [x, y] = pos(b, b.t0 + s); K.disc(c, X(x), Y(y), nar ? 2.2 : 2.6, b.col); } c.globalAlpha = 1; }
      if (go) for (const b of BALLS) {
        const f = fl(b, t); if (f <= 0) continue; const [x, y] = pos(b, t), px = X(b.xl), wy = Y(0);
        if (f < b.tl) K.ball(c, E, X(x), Y(y), b.col, '', 1, br);
        else { K.splash(c, E, px, wy, Math.min(f - b.tl + (S.after >= 0 ? S.after : 0), 3));
          /* its velocity as it hits: the same length for all three, in different directions */
          const s = nar ? 1.9 : 2.4, vy = b.vy - G * b.tl; K.arrow(c, px - b.vx * s, wy + vy * s, px, wy - 2, '#3ddc84', nar ? 2.4 : 2.8); }
      }
      /* each ball's speed, top right */
      BALLS.forEach((b, i) => { const y = 10 + i * (nar ? 20 : 24), v = go ? spd(b, t) : V; const w = K.txt(c, E, v.toFixed(1) + ' m/s', W - 12, y, { a: 'right', b: 'top' }); K.disc(c, W - 12 - w - 10, y + (nar ? 8 : 9), nar ? 5 : 6, b.col, '#fff', 1.4); });
    },
      });
}
