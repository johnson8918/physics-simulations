/* sph3u-04-braking-on-ice (puzzle of the day) */
/* SPH3U Ch 4: the same car brakes from 10 m/s (36 km/h) on dry road and on ice, wheels locked, on a road by the Ottawa River.
   Numbers: kinetic friction a = mu_k g. Dry: mu_k = 0.70, a = 6.87 m/s^2, stops in 1.46 s over v^2 / 2a = 7.3 m.
   Ice: mu_k = 0.20, a = 1.96 m/s^2, stops in 5.10 s over 25.5 m. Ticks under each car every 0.5 s. */
{
  const G = 9.81, V = 10, LANES = [{ y: 6.2, mu: 0.2, name: 'Ice', road: '#9db6cc' }, { y: 0, mu: 0.7, name: 'Dry road', road: '#3b4252' }];
  const stop = L => V / (L.mu * G), dist = L => V * V / (2 * L.mu * G), pos = (L, t) => { const s = Math.min(t, stop(L)); return V * s - L.mu * G * s * s / 2; };
  /* the motion-graphs demo's car (PotdArt sedan) facing right, its front bumper at x1; wheels locked while braking */
  const car = (c, x1, gy, u, col, brake) => PotdArt.car(c, x1 - 2.3 * u, gy, 4.6 * u, { kind: 'sedan', col, brake });
  Potd.add({
    id: 'sph3u-04-braking-on-ice', course: 'SPH3U', ch: 4, diff: 1, title: 'Braking on ice',
    q: 'Where does the car take longer to stop?', lede: 'The same car, at the same speed, brakes hard at the same line: once on ice and once on a dry road.',
    picks: [{ a: 'D', label: 'On dry road' }, { a: 'I', label: 'On ice' }, { a: 'S', label: 'The same' }], right: 'I',
    ok: 'Right! It slides much farther on ice.', no: 'Not quite. It slides much farther on ice.',
    mis: 'Brakes need friction from the road to stop a car.', why: 'Ice gives far less friction, so the car slows down far less each second and needs a much longer distance to stop.',
    aria: 'At night on two roads by the Ottawa River, one icy and one dry, the same yellow car moves right at 10 metres per second. A dashed line marks where both cars brake.',
    view: { x: [-6, 30.5], y: [-4.4, 19], nar: { x: [-6, 30.5], y: [-3.2, 14] } }, T: stop(LANES[0]), rate: 1.2, hold: 1.4, note: '', slow: '',
    still(c, E) {
      const K = E.K, { W, H, nar, k, X, Y } = E, rd = Math.max(8, k * 0.55);
      K.night(c, E, { fb: Y(12.2), river: Y(10.4), tower: X(nar ? 21 : 23), clouds: [[0.3, nar ? 32 : 36, nar ? 0.4 : 0.6, 1, 1], [0.84, nar ? 90 : 110, nar ? 0.32 : 0.5, 2, 0]] });
      K.lawn(c, E, Y(10.4));
      for (const L of LANES) { const gy = Y(L.y); if (L.mu < 0.5) { PotdArt.ice(c, -2, W + 2, gy, rd); K.line(c, [[0, gy + rd], [W, gy + rd]], '#20262f', 1.4); continue; }
        K.box(c, -2, gy, W + 4, rd, L.road, null); c.fillStyle = '#2f3542'; c.fillRect(-2, gy + rd * 0.62, W + 4, rd * 0.38); K.line(c, [[0, gy], [W, gy]], '#8a93a6', 1.6); K.line(c, [[0, gy + rd], [W, gy + rd]], '#20262f', 1.4);
        K.line(c, [[0, gy + rd * 0.5], [W, gy + rd * 0.5]], '#e9d48a', 1.4, [12, 12]); }
      const bx = X(0); K.line(c, [[bx, Y(LANES[0].y) - 2.0 * k], [bx, Y(0) + rd + 2]], 'rgba(255,255,255,.7)', 1.6, [6, 5]); K.txt(c, E, 'Brakes on', bx, Y(LANES[0].y) - 2.0 * k - (nar ? 10 : 12), { a: 'center' });
    },
    frame(c, E, S) {
      const K = E.K, { X, Y, k, nar, W } = E, go = S.st !== 'ask', t = S.t, rd = Math.max(8, k * 0.55);
      for (const L of LANES) { const gy = Y(L.y), x = pos(L, t), v = Math.max(0, V - L.mu * G * t);
        K.txt(c, E, L.name, X(30.2), gy + rd + (nar ? 13 : 15), { a: 'right' });
        if (go) for (let s = 0.5; s < Math.min(t, stop(L)) + 1e-6; s += 0.5) { const a = X(pos(L, s)); K.line(c, [[a, gy + rd + 3], [a, gy + rd + 9]], 'rgba(255,255,255,.75)', 1.6); }
        car(c, X(x), gy, k, '#ffd60a', go && v > 0.05);
        if (v > 0.05) { const L0 = Math.max(10, v * k * 0.32); K.arrow(c, X(x) + 6, gy - 0.6 * k, X(x) + 6 + L0, gy - 0.6 * k); }
        if (go && t >= stop(L) - 1e-6) { c.globalAlpha = K.clamp((t - stop(L)) * 3 + (S.after > 0 ? 1 : 0), 0, 1); const y = gy + rd + (nar ? 30 : 36); K.line(c, [[X(0), y], [X(x), y]], 'rgba(255,255,255,.8)', 1.4); K.line(c, [[X(0), y - 4], [X(0), y + 4]], 'rgba(255,255,255,.8)', 1.4); K.line(c, [[X(x), y - 4], [X(x), y + 4]], 'rgba(255,255,255,.8)', 1.4);
          K.txt(c, E, dist(L).toFixed(1) + ' m', X(0) - 8, y, { a: 'right' }); c.globalAlpha = 1; } }
      K.txt(c, E, 't = ' + t.toFixed(1) + ' s', W - 12, 10, { a: 'right', b: 'top' });
    },
  });
}
