/* sph3u-02-truck-toss (puzzle of the day) */
/* SPH3U Ch 2: a pickup drives at a steady 5.0 m/s along the Ottawa River while a launcher in its bed fires a ball straight up at 8.0 m/s (relative to the truck).
   Numbers: g = 9.81 m/s^2. Up and back down in 2 x 8.0 / 9.81 = 1.63 s, 3.26 m high. The ball keeps 5.0 m/s forward the whole time,
   so it moves 5.0 x 1.63 = 8.15 m forward, the same as the truck, and comes back into the launcher. Seen from the road. */
{
  const G = 9.81, VT = 5, VU = 8, T = 2 * VU / G, XT0 = -1;
  const xt = q => XT0 + VT * Math.min(q, T);
  /* the site's pickup (PotdArt.pickup), 5.7 m long, its bed centred under the launcher at x0 (metres); the bed floor is 1.25 m up. turn is the wheels' angle */
  const LM = 5.7, BC = 23.5 / 80 * LM;
  function truck(c, E, x0, turn) { return PotdArt.pickup(c, E.X(x0 + BC), E.Y(0), LM * E.k, { col: '#d9485f', roll: turn }); }
  Potd.add({
    id: 'sph3u-02-truck-toss', course: 'SPH3U', ch: 2, diff: 4, title: 'A ball fired up from a truck',
    q: 'Where does the ball come down?', lede: 'The pickup drives along the Ottawa River at a steady speed, and a launcher in its bed fires a ball straight up.',
    picks: [{ a: 'B', label: 'Behind it' }, { a: 'L', label: 'In the launcher' }, { a: 'A', label: 'Ahead of it' }], right: 'L',
    ok: 'Right! It lands back in the launcher.', no: 'Not quite. It lands back in the launcher.',
    mis: 'A ball fired up in a moving truck isn’t left behind.', why: 'The ball already moves forward at the truck’s speed and keeps it in the air, so it stays right above the launcher.',
    aria: 'At night on a road along the Ottawa River, a pickup truck drives to the right at a steady speed. A launcher in the truck bed points straight up with a ball in it.',
    view: { x: [-4, 14], y: [-1.2, 8.2], nar: { x: [-3.0, 14.4], y: [-1.3, 9.4] } }, T, rate: 0.5, hold: 1.3,
    setup(E) { E.y0 = 1.25 + (E.r + 2) / E.k; E.u = E.nar ? 7 : 10; },
    still(c, E) {
      const K = E.K, { W, H, nar, k, X, Y } = E, top = Y(0.32), bot = Y(-0.55);
      K.night(c, E, { fb: Y(2.4), river: top, tower: X(11.6), moon: [W * (nar ? 0.2 : 0.16), nar ? 44 : 54], clouds: [[0.5, nar ? 34 : 36, nar ? 0.4 : 0.6, 1, 1], [0.86, nar ? 92 : 110, nar ? 0.32 : 0.5, 2, 0]] });
      /* the road: asphalt with a dashed centre line, then the lawn in front */
      /* the motion-graphs page's road (scenery.js Road.lane): asphalt, light edges, yellow dashes */
      c.fillStyle = '#303b50'; c.fillRect(0, top, W, bot - top + 2); c.fillStyle = '#6d7c95'; c.fillRect(0, top, W, 1.6); c.fillStyle = '#8c9ab1'; c.fillRect(0, bot - 1.6, W, 1.6);
      c.fillStyle = 'rgba(232,206,120,.75)'; for (let a = 8; a < W; a += nar ? 30 : 40) c.fillRect(a, Y(0.16) - 0.9, nar ? 15 : 20, 1.8);
      K.lawn(c, E, bot, { edge: false });
    },
    frame(c, E, S) {
      const K = E.K, { X, Y, r, k, u, y0, nar, W } = E, going = S.st !== 'ask', t = going ? Math.min(S.t, T) : 0, x = xt(t), ball = q => [X(xt(q)), Y(y0 + VU * Math.min(q, T) - G * Math.min(q, T) ** 2 / 2)];
      /* the launcher sits in the bed, the truck in front of its foot */
      const R = K.launcher(c, E, X(x), Y(y0), Math.PI / 2);
      truck(c, E, x, (VT * t) / (7 / 80 * LM));
      /* the truck's own velocity, ahead of its bumper */
      const bx = X(x + BC + LM / 2) + 6, by = Y(0.78); K.arrow(c, bx, by, bx + VT * u, by, '#3ddc84', nar ? 2.5 : 3);
      if (going) {
        for (let n = 1; n < 8; n++) { const q = n * T / 8; if (q > S.t + 1e-9) break; const [a, b] = ball(q); K.ball(c, E, a, b, '#ffd60a', '', 0.32); }
        const [a, b] = ball(t), lip = Y(y0) - R;
        if (b + r < lip - 4) K.line(c, [[a, lip], [a, b + r + 3]], 'rgba(255,255,255,.7)', 1.6, [5, 5]);
        K.ball(c, E, a, b);
        if (t < T - 0.12) K.arrow(c, a + r + 3, b, a + r + 3 + VT * u, b, '#3ddc84', nar ? 2.5 : 3);
      } else { K.ball(c, E, X(x), Y(y0)); }
      K.txt(c, E, 't = ' + t.toFixed(2) + ' s', W - 12, 10, { a: 'right', b: 'top' });
    },
  });
}
