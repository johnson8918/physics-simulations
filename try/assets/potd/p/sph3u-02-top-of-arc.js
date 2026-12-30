/* sph3u-02-top-of-arc (puzzle of the day) */
/* SPH3U Ch 2: a ball fired at 50 degrees on a lawn by the Rideau River. Is its speed zero at the top of its arc?
   Numbers: 14 m/s at 50 degrees, g = 9.81 m/s^2. vx = 9.00 m/s the whole way, vy = 10.72 m/s at launch, 0 at the top.
   Top after 1.093 s, 5.86 m above the launch; back to launch height after 2.186 s, 19.7 m away. Speed at the top = 9.0 m/s. */
{
  const G = 9.81, V = 14, A = 50 * Math.PI / 180, VX = V * Math.cos(A), VY = V * Math.sin(A), TT = VY / G, T = 2 * TT, STEP = TT / 4;
  const at = q => [VX * q, VY * q - G * q * q / 2], vel = q => [VX, VY - G * q];
  Potd.add({
    id: 'sph3u-02-top-of-arc', course: 'SPH3U', ch: 2, diff: 2, title: 'Speed at the top',
    q: 'What is the ball’s speed at the top of its arc?', lede: 'The launcher fires the ball at an angle, and it follows the dashed path across the lawn.',
    picks: [{ a: 'Z', label: 'Zero' }, { a: 'X', label: 'Sideways speed' }, { a: 'L', label: 'Launch speed' }], right: 'X',
    ok: 'Right! It still has its sideways speed.', no: 'Not quite. It still has its sideways speed.',
    mis: 'Only the up and down speed is zero at the top.', why: 'Gravity changes only the vertical speed, so the sideways speed stays the same the whole way, even at the top.',
    aria: 'At night on a lawn by the Rideau River, a launcher has fired a ball at an angle. A dashed arc runs from the launcher across the lawn, and the ball is shown at the top of the arc.',
    view: { x: [-2.6, 22.4], y: [-1.4, 12.4], nar: { x: [-2.1, 21.6], y: [-1.8, 13.6] } }, T, rate: 0.45, hold: 1.4,
    setup(E) { E.h0 = (E.r + 3) / E.k; E.m = E.nar ? 0.95 : 1.2; E.u = E.nar ? 2.6 : 3.6; },
    still(c, E) {
      const K = E.K, { W, nar, k, X, Y } = E, gy = Y(0);
      K.night(c, E, { fb: Y(2.1), river: gy, moon: [W * (nar ? 0.86 : 0.88), nar ? 36 : 44], clouds: [[0.3, nar ? 34 : 34, nar ? 0.4 : 0.6, 1, 1], [0.62, nar ? 110 : 128, nar ? 0.3 : 0.46, 2, 0]] });
      K.lawn(c, E, gy); K.oak(c, X(-2.1), gy + 1, Math.max(k * 3.4, nar ? 58 : 0) / 38); K.bush(c, X(21.6), gy + 1, nar ? 0.8 : 1.1);
    },
    frame(c, E, S) {
      const K = E.K, { X, Y, r, nar, u, h0, W } = E, going = S.st !== 'ask', P = q => { const [a, b] = at(q); return [X(a), Y(h0 + b)]; };
      /* the whole path, dashed */
      K.dashed(c, Array.from({ length: 41 }, (_, i) => P(T * i / 40)), going ? 0.35 : 0.6);
      K.launcher(c, E, X(0), Y(h0), A);
      /* velocity parts drawn on a ball: sideways (green) and up or down (cyan), from its edge */
      const parts = (x, y, q, a = 1) => { const [vx, vy] = vel(q); c.save(); c.globalAlpha *= a; K.arrow(c, x + r + 3, y, x + r + 3 + vx * u, y, '#3ddc84', nar ? 2.5 : 3); if (Math.abs(vy) * u > 8) { const s = Math.sign(vy); K.arrow(c, x, y - s * (r + 3), x, y - s * (r + 3 + Math.abs(vy) * u), '#22b8f0', nar ? 2.5 : 3); } c.restore(); };
      if (!going) { const [x, y] = P(TT); K.ball(c, E, x, y); }
      else {
        /* faint copies at equal times; three of them keep their arrows once the ball is well past */
        for (let n = 1; n < 16; n++) { const q = n * STEP / 2; if (q > S.t + 1e-9) break; if (n % 6 === 2) continue; const [x, y] = P(q); K.disc(c, x, y, nar ? 3 : 3.6, '#ffd60a', K.INK, 1); }
        for (const n of [1, 4, 7]) { const q = n * STEP; if (q > S.t + 1e-9) break; const [x, y] = P(q); K.ball(c, E, x, y, '#ffd60a', '', 0.32); }
        for (const n of [1, 4, 7]) { const q = n * STEP; if (S.t < q + 0.35 && S.st !== 'done') continue; const [x, y] = P(q); parts(x, y, q, 0.85);
          if (n === 4) { c.globalAlpha = K.clamp((S.t - q - 0.35) * 4, 0, 1); K.txt(c, E, VX.toFixed(1) + ' m/s', x + r + 3 + VX * u / 2, y - (nar ? 14 : 17), { a: 'center', c: '#9ff0c2' }); c.globalAlpha = 1; } }
        const q = Math.min(S.t, T), [x, y] = P(q); K.ball(c, E, x, y); if (S.t < T - 0.02) parts(x, y, q);
      }
      const q = going ? Math.min(S.t, T) : 0, [vx, vy] = vel(q);
      if (going) K.txt(c, E, 'speed = ' + Math.hypot(vx, vy).toFixed(1) + ' m/s', W - 12, 10, { a: 'right', b: 'top' });
    },
  });
}
