/* sph3u-01-left-speeding-up (puzzle of the day) */
/* SPH3U Ch 1: a car moves left and speeds up. Which way is its acceleration?
   Numbers: v_i = 3.0 m/s left, a = 2.0 m/s² left, for 3.0 s, so v = 3, 5, 7, 9 m/s left at t = 0, 1, 2, 3 s.
   The car's centre is at d = 19.5 m - (3.0 m/s)t - (1.0 m/s²)t²: 19.5, 15.5, 9.5, 1.5 m. Velocity arrows are 0.4 m long per m/s in the picture. */
{
  const V0 = 3, AC = 2, TE = 3, X0 = 19.5, CL = 3.6, AS = 0.4;
  const xc = t => X0 - V0 * t - AC * t * t / 2, vv = t => V0 + AC * t;
  /* the motion-graphs demo's sports car (PotdArt.car), facing left; its wheels turn with the distance driven */
  const car = (c, E, x, a = 1) => PotdArt.car(c, x, E.yb, E.L, { col: '#ffd60a', dir: -1, a, roll: (E.X(X0) - x) / (6.8 * E.L / 73) });
  Potd.add({
    id: 'sph3u-01-left-speeding-up', course: 'SPH3U', ch: 1, diff: 3, title: 'Moving left, speeding up',
    q: 'Which way is the car’s acceleration?', lede: 'The car is moving left and speeding up.',
    picks: [{ a: 'R', label: 'Right' }, { a: 'L', label: 'Left' }, { a: 'N', label: 'Neither' }], right: 'L',
    ok: 'Right! It points left, the same way as the motion.', no: 'Not quite. It points left, the same way as the motion.',
    mis: 'Acceleration points the way the velocity changes.', why: 'Each second the velocity to the left grows by the same amount, so the change, and the acceleration, point left.',
    aria: 'At night, a car on a road by a lawn faces left, with a green arrow showing its velocity to the left.',
    view: { x: [-2.8, 22], y: [-1.6, 9] }, T: TE, rate: 0.5, hold: 1.4, note: '',
    setup(E) { E.L = CL * E.k; E.yb = E.Y(-0.75); E.vy = E.Y(1.75); E.ay = E.vy - (E.nar ? 22 : 28); },
    still(c, E) {
      const K = E.K, { W, nar, k, X, Y } = E, gy = Y(1.6);
      K.night(c, E, { fb: gy, river: gy, moon: [W * 0.5, nar ? 50 : 54], clouds: [[0.2, nar ? 44 : 46, nar ? 0.36 : 0.56, 1, 1], [0.78, nar ? 120 : 112, nar ? 0.3 : 0.48, 2, 0]] });
      K.lawn(c, E, gy, { edge: false }); K.oak(c, X(5.6), gy + 1, k * 3.4 / 38); K.pine(c, X(13.6), gy + 1, k * 4.6 / 44); K.bush(c, X(17.2), gy + 1, k / 26);
      /* the road: asphalt with edge lines and a dashed centre line */
      /* the road as on the motion-graphs page (scenery.js Road.lane): asphalt, light edges, yellow dashes */
      c.fillStyle = '#303b50'; c.fillRect(0, Y(0.9), W, 2 * k); c.fillStyle = '#6d7c95'; c.fillRect(0, Y(0.9), W, 1.6); c.fillStyle = '#8c9ab1'; c.fillRect(0, Y(-1.1) - 1.6, W, 1.6);
      c.fillStyle = '#131d30'; c.fillRect(0, Y(-1.1), W, nar ? 4 : 6);
      c.fillStyle = 'rgba(232,206,120,.75)'; for (let a = 8; a < W; a += nar ? 30 : 40) c.fillRect(a, Y(0.2) - 0.9, nar ? 15 : 20, 1.8);
    },
    frame(c, E, S) {
      const K = E.K, { X, nar, k } = E, s = S.st === 'ask' ? 0 : Math.min(S.t, TE), w = nar ? 2.6 : 3, done = S.st === 'done';
      /* faint copies each second, then (at the end) the velocity at each of those moments */
      for (let q = 0; q < s - 1e-6; q += 1) car(c, E, X(xc(q)), 0.3);
      if (done) for (let q = 0; q < TE; q += 1) { const x = X(xc(q)); c.globalAlpha = 0.6; K.arrow(c, x, E.vy, x - vv(q) * AS * k, E.vy, '#3ddc84', w); c.globalAlpha = 1; }
      const x = X(xc(s)); car(c, E, x);
      K.arrow(c, x, E.vy, x - vv(s) * AS * k, E.vy, '#3ddc84', w); K.txt(c, E, 'v', x + 8, E.vy, { w: 'italic 700', c: '#3ddc84' });
      if (S.st !== 'ask') { K.arrow(c, x, E.ay, x - 1.6 * k, E.ay, '#22b8f0', w); K.txt(c, E, 'a', x + 8, E.ay, { w: 'italic 700', c: '#22b8f0' }); }
      const R = E.W - 12, gap = nar ? 18 : 21; K.txt(c, E, 't = ' + s.toFixed(1) + ' s', R, 10, { a: 'right', b: 'top' });
      K.txt(c, E, 'v = ' + vv(s).toFixed(1) + ' m/s left', R, 10 + gap, { a: 'right', b: 'top', c: '#3ddc84' });
    },
  });
}
