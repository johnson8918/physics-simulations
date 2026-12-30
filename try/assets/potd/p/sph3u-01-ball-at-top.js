/* sph3u-01-ball-at-top (puzzle of the day) */
/* SPH3U Ch 1: a ball launched straight up, frozen at the top. Its acceleration there?
   Numbers: v_i = 9.81 m/s up, a = 9.81 m/s² down the whole time. It stops at the top at t = 1.00 s, 4.91 m above the cup,
   and is back in the cup at t = 2.00 s moving 9.81 m/s down. The answer holds 0.7 s of puzzle time at the top.
   Arrows: velocity (green) grows with speed, 72 px at 9.81 m/s on a laptop; acceleration (cyan) is one fixed length the whole way. */
{
  const G = 9.81, V0 = 9.81, TT = V0 / G, PZ = 0.7, TF = 2 * TT;
  const phys = t => (t < TT ? t : t < TT + PZ ? TT : Math.min(TF, t - PZ));
  Potd.add({
    id: 'sph3u-01-ball-at-top', course: 'SPH3U', ch: 1, diff: 4, title: 'Frozen at the top',
    q: 'At the top, what is the ball’s acceleration?', lede: 'The launcher fires the ball straight up. At the very top it stops for an instant.',
    picks: [{ a: 'Z', label: 'Zero' }, { a: 'D', label: 'Down' }, { a: 'U', label: 'Up' }], right: 'D',
    ok: 'Right! It is 9.81 m/s² down, even at the top.', no: 'Not quite. It is 9.81 m/s² down, even at the top.',
    mis: 'Zero velocity does not mean zero acceleration.', why: 'Gravity never switches off, so the velocity keeps changing by 9.81 m/s down every second, right through the top.',
    aria: 'At night on a lawn by the Rideau River, a launcher points straight up. The ball hangs at the top of its flight, high above the launcher, with a velocity of zero.',
    view: { x: [-4.6, 6.4], y: [-0.9, 7.1], nar: { x: [-3.5, 5.3], y: [-0.9, 7.1] } }, T: TF + PZ, rate: 0.5, hold: 1.4,
    setup(E) { E.m = E.nar ? 0.95 : 1.2; E.by = E.Y(0) - (E.nar ? 30 : 36); E.h0 = (E.Y(0) - E.by) / E.k; },
    y(E, s) { return E.h0 + V0 * s - G * s * s / 2; },
    still(c, E) {
      const K = E.K, { W, nar, k, X, Y } = E, gy = Y(0);
      K.night(c, E, { fb: Y(1.35), river: gy, moon: [W * (nar ? 0.13 : 0.12), nar ? 70 : 84], clouds: [[0.66, nar ? 104 : 126, nar ? 0.38 : 0.6, 1, 1], [0.88, nar ? 168 : 196, nar ? 0.3 : 0.48, 2, 0]] });
      K.lawn(c, E, gy); K.oak(c, X(nar ? -2.4 : -3.3), gy + 1, Math.max(k * 2.6, nar ? 62 : 0) / 38); K.bush(c, X(nar ? 4.3 : 5.0), gy + 1, k / 32);
      K.launcher(c, E, X(0), E.by, Math.PI / 2, { floor: gy + 1 });
    },
    frame(c, E, S) {
      const K = E.K, { X, Y, r, nar, k } = E, s = S.st === 'ask' ? TT : phys(S.t), x = X(0), y = Y(this.y(E, s)), v = V0 - G * s;
      const fs = nar ? 13 : 15, gap = nar ? 18 : 21, LV = nar ? 54 : 72, LA = nar ? 40 : 50, top = Y(this.y(E, TT));
      /* the path, and faint copies every 0.25 s (going up and coming down pass through the same points) */
      K.line(c, [[x, E.by - r - 8], [x, top + r + 2]], 'rgba(255,255,255,.28)', 1.4, [4, 6]);
      if (S.st !== 'ask') for (let q = 0.25; q < s - 1e-6; q += 0.25) if (Math.abs(q - TT) > 1e-6) K.ball(c, E, x, Y(this.y(E, q)), '#ffd60a', '', 0.22);
      /* in 'done' the stop at the top stays as a faint copy with its arrow */
      if (S.st === 'done') { K.ball(c, E, x, top, '#ffd60a', '', 0.45); K.arrow(c, x + r + 9, top - 2, x + r + 9, top - 2 + LA, '#22b8f0'); K.txt(c, E, 'v = 0', x - r - 8, top, { a: 'right', c: '#3ddc84' }); }
      const inCup = S.st === 'done';
      K.ball(c, E, x, inCup ? E.by : y);
      if (!inCup) {
        if (Math.abs(v) > 0.15) { const L = Math.abs(v) / V0 * LV, ax = x - r - 9, d = v > 0 ? -1 : 1; K.arrow(c, ax, y, ax, y + d * L, '#3ddc84'); K.txt(c, E, 'v', ax - 12, y + d * L * 0.6, { a: 'right', w: 'italic 700', c: '#3ddc84' }); }
        else K.txt(c, E, 'v = 0', x - r - 8, y, { a: 'right', c: '#3ddc84' });
        if (S.st !== 'ask') { const ax = x + r + 9; K.arrow(c, ax, y - 2, ax, y - 2 + LA, '#22b8f0'); K.txt(c, E, 'a', ax + 9, y - 2 + LA * 0.55, { w: 'italic 700', c: '#22b8f0' }); }
      }
      /* readings */
      const R = E.W - 12, sv = Math.abs(v) < 0.005 ? '0 m/s' : Math.abs(v).toFixed(2) + ' m/s ' + (v > 0 ? 'up' : 'down');
      K.txt(c, E, 't = ' + s.toFixed(2) + ' s', R, 10, { a: 'right', b: 'top' });
      K.txt(c, E, 'v = ' + sv, R, 10 + gap, { a: 'right', b: 'top', c: '#3ddc84' });
      K.txt(c, E, S.st === 'ask' ? 'a = ?' : 'a = 9.81 m/s² down', R, 10 + 2 * gap, { a: 'right', b: 'top', c: '#22b8f0' });
    },
  });
}
