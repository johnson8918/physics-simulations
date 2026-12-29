/* sph3u-03-puck-on-ice (puzzle of the day) */
/* SPH3U Ch 3: a puck leaves the stick on frictionless ice (an ideal sheet on an outdoor rink on the frozen Rideau River) at 1.5 m/s.
   Numbers: no friction or air resistance, so F_net = 0 and a = 0. v stays 1.5 m/s; in 3.5 s it goes 5.25 m, 0.75 m in every 0.5 s.
   The puck is drawn larger than life so it can be seen. */
{
  const V = 1.5, T = 3.5, X0 = 0.2;
  /* the site's puck from the side (PotdArt.puck), w wide, sitting on (x, y) */
  const puck = (c, K, x, y, w, a = 1) => PotdArt.puck(c, x, y, w / 2, { a });
  Potd.add({
    id: 'sph3u-03-puck-on-ice', course: 'SPH3U', ch: 3, diff: 2, title: 'A puck on frictionless ice',
    q: 'What does the puck do after the push ends?', lede: 'A stick pushes a puck across perfectly smooth ice. Now the puck has left the stick.',
    picks: [{ a: 'D', label: 'Slows and stops' }, { a: 'S', label: 'Same speed' }, { a: 'X', label: 'Stops at once' }], right: 'S',
    ok: 'Right! It keeps the same speed.', no: 'Not quite. It keeps the same speed.',
    mis: 'Moving things don’t need a force to keep going.', why: 'With no friction there is no net force, so the puck keeps its velocity: equal distances in equal times.',
    aria: 'At night on an outdoor rink on the frozen Rideau River, a hockey stick has just pushed a puck to the right. A green arrow shows the puck moving right. The ice is perfectly smooth.',
    view: { x: [-1.8, 6.9], y: [-1.6, 3.6] }, T, rate: 0.6, hold: 1.3, note: 'No friction', slow: '',
    still(c, E) {
      const K = E.K, { W, H, nar, k, X, Y } = E, fb = Y(1.3);
      K.night(c, E, { fb, river: fb, moon: [W * 0.6, nar ? 36 : 44], clouds: [[0.3, nar ? 30 : 32, nar ? 0.4 : 0.6, 1, 1], [0.14, nar ? 80 : 96, nar ? 0.32 : 0.5, 2, 0]] });
      /* rink ice (PotdArt.ice) with low boards along the far side, then the stick (PotdArt.stick), held by a player out of the picture */
      PotdArt.ice(c, 0, W, fb + (nar ? 16 : 22), H - fb - (nar ? 16 : 22), { boards: true, bh: nar ? 16 : 22 });
      PotdArt.stick(c, X(nar ? -0.95 : -0.85), Y(0), nar ? 100 : 150, 1.05);
    },
    frame(c, E, S) {
      const K = E.K, { X, Y, k, nar, W } = E, go = S.st !== 'ask', t = S.t, gy = Y(0), w = nar ? 26 : 34, x = X(X0 + V * t);
      if (go) { for (let s = 0.5; s <= t + 1e-6; s += 0.5) { const a = X(X0 + V * s); K.line(c, [[a, gy + 8], [a, gy + 16]], '#4b5f80', 1.6); if (s < t - 0.05) puck(c, K, a, gy, w, 0.3); }
        K.line(c, [[X(X0), gy + 8], [X(X0), gy + 16]], '#4b5f80', 1.6); }
      puck(c, K, x, gy, w); K.arrow(c, x + w / 2 + 6, gy - w * 0.2, x + w / 2 + 6 + V * k * (nar ? 0.5 : 0.42), gy - w * 0.2);
      if (S.after >= 0) { c.globalAlpha = K.clamp(S.after * 2, 0, 1); K.txt(c, E, 'Equal gaps every 0.5 s', X(X0 + V * T / 2), gy + (nar ? 32 : 38), { a: 'center' }); c.globalAlpha = 1; }
      K.txt(c, E, 'v = ' + V.toFixed(2) + ' m/s', W - 12, 10, { a: 'right', b: 'top' }); K.txt(c, E, 't = ' + t.toFixed(1) + ' s', W - 12, nar ? 30 : 34, { a: 'right', b: 'top' });
    },
  });
}
