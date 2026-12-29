/* sph4u-01-top-of-path (puzzle of the day) */
/* SPH4U Ch 1: a ball launched at 55 degrees, frozen at the top of its path. Its acceleration there?
   Numbers: 13 m/s at 55 degrees, g = 9.81 m/s^2. v_x = 7.46 m/s the whole way, v_y = 10.65 m/s up at launch.
   Top at t = 1.09 s, 5.78 m above the launch, moving 7.46 m/s sideways. Back to launch height at t = 2.17 s, 16.2 m away.
   The acceleration is 9.81 m/s^2 down at every point, so the cyan arrow keeps one length the whole way. The answer holds 0.7 s at the top. */
{
  const G = 9.81, V = 13, A = 55 * Math.PI / 180, VX = V * Math.cos(A), VY = V * Math.sin(A), TT = VY / G, TF = 2 * TT, PZ = 0.7;
  const phys = t => (t < TT ? t : t < TT + PZ ? TT : Math.min(TF, t - PZ));
  const at = q => [VX * q, VY * q - G * q * q / 2], vel = q => [VX, VY - G * q];
  Potd.add({
    id: 'sph4u-01-top-of-path', course: 'SPH4U', ch: 1, diff: 1, title: 'Acceleration at the top',
    q: 'At the top of its path, what is the ball’s acceleration?', lede: 'The launcher fires the ball at an angle. Here it is at the very top of its path, moving sideways.',
    picks: [{ a: 'Z', label: 'Zero' }, { a: 'D', label: '9.81 m/s² down' }, { a: 'F', label: 'Forward' }], right: 'D',
    ok: 'Right! It is 9.81 m/s² down, even at the top.', no: 'Not quite. It is 9.81 m/s² down, even at the top.',
    mis: 'The top of the path is not a place with no gravity.', why: 'Gravity pulls down the whole flight, so the vertical velocity keeps changing by 9.81 m/s each second, right through the top.',
    aria: 'At night on a lawn by the Rideau River, a launcher on the left points up at an angle. A dashed arc runs from it across the lawn, and the ball is shown at the top of the arc with a sideways velocity arrow.',
    view: { x: [-4.2, 18.6], y: [-1.5, 10.2], nar: { x: [-3.6, 18.0], y: [-1.5, 11.0] } }, T: TF + PZ, rate: 0.5, hold: 1.4,
    setup(E) { E.h0 = (E.r + 3) / E.k; E.u = E.nar ? 2.6 : 3.6; },
    still(c, E) {
      const K = E.K, { W, nar, k, X, Y } = E, gy = Y(0);
      K.night(c, E, { fb: Y(1.7), river: gy, moon: [W * (nar ? 0.5 : 0.58), nar ? 36 : 44], clouds: [[0.3, nar ? 62 : 70, nar ? 0.36 : 0.58, 1, 1], [0.86, nar ? 92 : 104, nar ? 0.32 : 0.5, 2, 0]] });
      K.lawn(c, E, gy); K.bush(c, X(8.6), gy + 1, k / (nar ? 18 : 26));
      K.launcher(c, E, X(0), Y(E.h0), A, { floor: gy + 1 });
    },
    frame(c, E, S) {
      const K = E.K, { X, Y, r, nar, k, W, u, h0 } = E, going = S.st !== 'ask', s = going ? phys(S.t) : TT, P = q => { const [x, y] = at(q); return [X(x), Y(y + h0)]; };
      const LA = nar ? 34 : 46, gap = nar ? 18 : 21;
      /* the path, and faint copies every 0.2 s */
      K.dashed(c, Array.from({ length: 41 }, (_, i) => P(TF * i / 40)), 0.42);
      if (going) for (let q = 0.2; q < s - 1e-6; q += 0.2) if (S.st !== 'done' || q < TT - 0.15 || q > TT + 0.35) K.ball(c, E, ...P(q), '#ffd60a', '', 0.24);
      /* the velocity (green, from the ball's edge along its motion) and the acceleration (cyan, always one length, straight down) */
      const vecs = (q, al) => { const [x, y] = P(q), [vx, vy] = vel(q), sp = Math.hypot(vx, vy), ux = vx / sp, uy = -vy / sp; c.globalAlpha = al;
        K.arrow(c, x + ux * (r + 3), y + uy * (r + 3), x + ux * (r + 3 + sp * u), y + uy * (r + 3 + sp * u), '#3ddc84', nar ? 2.5 : 3);
        if (going) { K.arrow(c, x, y + r + 4, x, y + r + 4 + LA, '#22b8f0', nar ? 2.5 : 3); K.txt(c, E, 'a', x - 9, y + r + 4 + LA * 0.6, { a: 'right', w: 'italic 700', c: '#22b8f0' }); }
        K.txt(c, E, 'v', x + ux * (r + 3 + sp * u) + 4, y + uy * (r + 3 + sp * u) - (nar ? 11 : 13), { w: 'italic 700', c: '#3ddc84' }); c.globalAlpha = 1; };
      if (S.st === 'done') { K.ball(c, E, ...P(TT), '#ffd60a', '', 0.45); vecs(TT, 0.85); K.ball(c, E, ...P(TF)); }
      else { K.ball(c, E, ...P(s)); vecs(s, 1); }
      /* readings */
      const R = W - 12; K.txt(c, E, 't = ' + s.toFixed(2) + ' s', R, 10, { a: 'right', b: 'top' });
      K.txt(c, E, going ? 'a = 9.81 m/s² down' : 'a = ?', R, 10 + gap, { a: 'right', b: 'top', c: '#22b8f0' });
    },
  });
}
