/* sph4u-03-bus-brakes (puzzle of the day) */
/* SPH4U Ch 3: a ball sits on the floor of a city bus moving at 4.5 m/s. The bus brakes at 3.0 m/s^2 and stops in 4.5 / 3.0 = 1.50 s, after 4.5^2 / (2 x 3.0) = 3.38 m.
   The floor is smooth (no friction on the ball), so nothing pushes on the ball sideways: it keeps 4.5 m/s. In 1.8 s it goes 8.1 m while the bus goes 3.38 m,
   so it ends up 4.7 m farther forward inside the bus. Seen from the roadside (the ground frame). */
{
  const K = Potd.kit, V0 = 4.5, A = 3, TS = V0 / A, DS = V0 * V0 / (2 * A), T = 1.8, BX0 = 0, U0 = 2.4, FL = 0.9;
  const bus = t => { const q = Math.min(t, TS); return BX0 + V0 * q - A * q * q / 2; }, vb = t => Math.max(0, V0 - A * t);
  /* a city bus seen from the side with its near wall cut away, rear at x0 (m): shell, far windows, seats, floor, wheels. turn = the wheels' angle */
  function cityBus(c, E, x0, turn, skip = [99, 99]) {
    /* restyled after the ball-on-a-bus demo: red shell, see-through near side, light window frames on the far wall, blue seats, yellow grab poles, the demos' tyres */
    const { X, Y, k } = E, P = (a, b) => [X(x0 + a), Y(b)], A = window.PotdArt, RED = '#c03a48', RDK = '#8f2533', RLT = '#e0606c';
    /* the far wall inside: dark blue, a lighter band under the windows */
    K.poly(c, [P(0, FL), P(0, 3.05), P(9.55, 3.05), P(9.95, 2.7), P(10, FL)], '#1d2a44', K.INK, 1.4); K.poly(c, [P(0.05, FL + 0.05), P(9.95, FL + 0.05), P(9.95, 1.62), P(0.05, 1.62)], '#24344f');
    /* far windows: night sky seen through them, a glare stripe, and light frames */
    for (let i = 0; i < 5; i++) { const [l, t] = P(0.5 + i * 1.75, 2.62), [r, b] = P(1.98 + i * 1.75, 1.72), rad = Math.min(5, 0.12 * k); A.rbox(c, l, t, r - l, b - t, rad, '#2b5a8a', null);
      c.save(); A.rbox(c, l, t, r - l, b - t, rad, null, null); c.clip(); c.fillStyle = '#356b9a'; c.fillRect(l, (t + b) / 2, r - l, b - t); c.fillStyle = 'rgba(255,255,255,.14)'; c.beginPath(); c.moveTo(l + (r - l) * 0.25, b); c.lineTo(l + (r - l) * 0.42, b); c.lineTo(l + (r - l) * 0.7, t); c.lineTo(l + (r - l) * 0.53, t); c.closePath(); c.fill(); c.restore();
      A.rbox(c, l, t, r - l, b - t, rad, null, '#9fb4d8', 1.4); }
    /* the ceiling rail, grab poles and blue seats facing forward */
    K.line(c, [P(0.3, 2.78), P(9.3, 2.78)], '#aebacb', 2); for (const u of [1.05, 3.65, 6.2, 8.3]) { if (u > skip[0] && u < skip[1]) continue; K.line(c, [P(u, FL + 0.04), P(u, 2.78)], K.INK, 3.6); K.line(c, [P(u, FL + 0.04), P(u, 2.78)], '#e0b04a', 2); }
    for (const u of [1.35, 2.95, 4.5, 6.6]) { if (u > skip[0] && u < skip[1]) continue; const lw = Math.max(1.6, 0.06 * k); K.line(c, [P(u + 0.32, FL + 0.48), P(u + 0.32, FL + 0.04)], '#3a4b68', Math.max(2, 0.07 * k)); K.line(c, [P(u + 0.12, FL + 0.04), P(u + 0.52, FL + 0.04)], '#3a4b68', lw);
      K.poly(c, [P(u, FL + 0.44), P(u + 0.62, FL + 0.44), P(u + 0.66, FL + 0.56), P(u + 0.02, FL + 0.58)], '#2f63c8', '#cfe0ff', 1); K.poly(c, [P(u - 0.06, FL + 0.5), P(u + 0.1, FL + 0.5), P(u + 0.06, FL + 1.32), P(u - 0.12, FL + 1.3)], '#2f63c8', '#cfe0ff', 1); }
    /* the driver's area: windshield, dash and the steering wheel */
    K.poly(c, [P(9.55, 3.0), P(9.92, 2.7), P(9.96, 1.5), P(9.6, 1.5)], '#9fb6d6', '#4b5f80', 1.2); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.moveTo(...P(9.66, 2.4)); c.lineTo(...P(9.74, 2.4)); c.lineTo(...P(9.86, 1.9)); c.lineTo(...P(9.78, 1.9)); c.closePath(); c.fill();
    A.rbox(c, ...P(8.6, 1.45), 1.35 * k, 0.55 * k, 3, '#3a4b68', '#8fa2c2', 1); K.line(c, [P(8.75, 1.45), P(9.1, 1.95)], '#cfd8e6', 2.4); K.disc(c, ...P(9.12, 1.97), Math.max(2.5, 0.12 * k), null, '#cfd8e6', 2);
    /* shell: roof with a darker edge and a route sign, the lower body with a white stripe, lamps, and the cut edges in white */
    K.box(c, ...P(0, 3.2), 9.6 * k, 0.17 * k, RED, K.INK, 1.2); c.fillStyle = RDK; c.fillRect(X(x0), Y(3.07), 9.6 * k, 0.05 * k); c.fillStyle = RLT; c.fillRect(X(x0) + 1, Y(3.2) + 1, 9.6 * k - 2, Math.max(1.4, 0.04 * k));
    A.rbox(c, ...P(8.55, 3.02), 0.75 * k, 0.24 * k, 2, '#0b1220', '#8fa3c2', 1);
    K.poly(c, [P(0, FL), P(10, FL), P(10, 0.62), P(9.6, 0.38), P(0.15, 0.38), P(0, 0.5)], RED, K.INK, 1.4); c.save(); K.poly(c, [P(0, FL), P(10, FL), P(10, 0.62), P(9.6, 0.38), P(0.15, 0.38), P(0, 0.5)]); c.clip();
    c.fillStyle = '#16233a'; c.fillRect(X(x0), Y(0.52), 10 * k, 0.14 * k); c.fillStyle = '#e9eef6'; c.fillRect(X(x0), Y(0.68), 10 * k, Math.max(1.4, 0.04 * k)); c.fillStyle = RDK; c.fillRect(X(x0), Y(0.78), 10 * k, 0.06 * k); c.restore();
    K.box(c, ...P(0, FL + 0.06), 10 * k, 0.08 * k, '#e9eef6', null);
    K.line(c, [P(0, 0.5), P(0, 3.2)], K.EDGE, 2); K.line(c, [P(9.55, 3.2), P(10, 2.7), P(10, 0.62)], K.EDGE, 2);
    K.poly(c, [P(9.86, 0.95), P(10, 0.95), P(10, 0.75), P(9.86, 0.75)], '#fff6c2', K.INK, 1); K.poly(c, [P(0, 0.95), P(0.1, 0.95), P(0.1, 0.72), P(0, 0.72)], '#ff5a6a', K.INK, 1);
    for (const w of [2.1, 7.9]) { const [a, b] = P(w, 0.45); c.fillStyle = '#0b1220'; c.beginPath(); c.arc(a, b, 0.5 * k + 1, Math.PI, 0); c.fill(); A.wheel(c, a, b, 0.43 * k, turn); }
  }
  Potd.add({
    id: 'sph4u-03-bus-brakes', course: 'SPH4U', ch: 3, diff: 2, title: 'A ball on a braking bus',
    q: 'Which way does the ball roll on the bus floor?', lede: 'A ball sits still on the floor of a bus moving at a steady speed. Then the driver brakes hard.',
    picks: [{ a: 'F', label: 'Forward' }, { a: 'S', label: 'Stays put' }, { a: 'B', label: 'Backward' }], right: 'F',
    ok: 'Right! It rolls forward.', no: 'Not quite. It rolls forward.',
    mis: 'Nothing pushes the ball forward. The bus slows under it.', why: 'The ball keeps the speed it had, while the brakes slow the bus, so the ball moves ahead of the floor beneath it.',
    aria: 'At night on a road by the Ottawa River, a bus drives to the right, drawn with its near side cut away. A ball sits on the floor near the back of the bus. The bus is about to brake.',
    view: { x: [-1.0, 14.6], y: [-1.5, 8.6], nar: { x: [-0.6, 14.4], y: [-1.4, 9.6] } }, T, rate: 0.45, hold: 1.4, note: 'No friction on the ball',
    setup(E) { E.br = E.nar ? 9 : 11; },
    still(c, E) {
      const { W, nar, k, X, Y } = E, top = Y(0), bot = Y(-0.75);
      K.night(c, E, { fb: Y(1.9), river: top, tower: X(12.4), moon: [W * (nar ? 0.22 : 0.18), nar ? 44 : 52], clouds: [[0.55, nar ? 34 : 34, nar ? 0.4 : 0.6, 1, 1], [0.86, nar ? 96 : 104, nar ? 0.32 : 0.5, 2, 0]] });
      c.fillStyle = '#2a3242'; c.fillRect(0, top, W, bot - top + 2); K.line(c, [[0, top], [W, top]], K.INK, 1.4); c.fillStyle = '#3a4456'; c.fillRect(0, top + 1, W, 3);
      K.line(c, [[-4, Y(-0.4)], [W + 4, Y(-0.4)]], 'rgba(214,222,232,.5)', 2, [k * 1.2, k * 1.2]);
      K.lawn(c, E, bot, { edge: false });
    },
    frame(c, E, S) {
      const { X, Y, k, nar, W, br } = E, go = S.st !== 'ask', t = S.t, xb = bus(t), xball = BX0 + U0 + V0 * t, by = Y(FL + 0.08) - br;
      /* where the bus's front and the ball were every 0.3 s: the bus's gaps shrink, the ball's stay equal */
      if (go) for (let s = 0.3; s <= t + 1e-9; s += 0.3) { const fx = X(bus(s) + 10); K.line(c, [[fx, Y(0) + 4], [fx, Y(0) + 12]], 'rgba(255,255,255,.75)', 1.8); }
      cityBus(c, E, xb, (V0 * Math.min(t, TS) - A * Math.min(t, TS) ** 2 / 2) / 0.42);
      if (go) { const fx = X(BX0 + 10); K.line(c, [[fx, Y(0) + 4], [fx, Y(0) + 12]], 'rgba(255,255,255,.75)', 1.8); for (let s = 0.3; s < t - 0.05; s += 0.3) K.ball(c, E, X(BX0 + U0 + V0 * s), by, '#ffd60a', '', 0.32, br); }
      /* the ball's starting spot, marked on the bus floor: it moves with the bus */
      const mx = X(xb + U0); K.line(c, [[mx, Y(FL + 0.08) + 1], [mx, Y(FL + 0.08) - 7]], '#ffd60a', 2.2);
      K.ball(c, E, X(xball), by, '#ffd60a', '', 1, br);
      /* velocities: the bus's (shrinking) above the roof, the ball's beside it */
      const ux = nar ? 6 : 8, ay = Y(3.6);
      if (vb(t) * ux > 12) K.arrow(c, X(xb + 10) - vb(t) * ux - 4, ay, X(xb + 10) - 4, ay, '#3ddc84', nar ? 2.5 : 3);
      if (go) K.arrow(c, X(xball) + br + 3, by - br - 6, X(xball) + br + 3 + V0 * ux, by - br - 6, '#3ddc84', nar ? 2.2 : 2.6);
      K.txt(c, E, 'Bus  ' + vb(t).toFixed(1) + ' m/s', W - 12, 10, { a: 'right', b: 'top' });
      K.txt(c, E, 'Ball  ' + V0.toFixed(1) + ' m/s', W - 12, nar ? 30 : 34, { a: 'right', b: 'top', c: '#ffd60a' });
      if (S.after >= 0) { c.globalAlpha = K.clamp(S.after * 2, 0, 1); K.txt(c, E, 'Bus stopped', X(BX0 + DS + 10) - 4, ay, { a: 'right' }); c.globalAlpha = 1; }
    },
  });
}
