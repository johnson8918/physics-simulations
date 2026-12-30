/* sph3u-02-plane-crate (puzzle of the day) */
/* SPH3U Ch 2: a plane flying level at 25 m/s over the Ottawa River lets go of a supply crate 80 m above the water.
   Numbers: g = 9.81 m/s^2, no air resistance. Fall time = sqrt(2 x 80 / 9.81) = 4.04 s. The crate keeps 25 m/s forward,
   so it moves 25 x 4.04 = 101 m forward, just like the plane, and stays right under it the whole way down.
   The plane and crate are drawn bigger than to scale so they read; their positions are to scale. */
{
  const G = 9.81, V = 25, H0 = 80, T = Math.sqrt(2 * H0 / G), X0 = -5;
  /* the terminal-speed demo's high-wing plane (PotdArt.plane) with its side door open, centred on (px, py), L pixels long; a for faint copies */
  const plane = (c, K, px, py, L, a = 1) => PotdArt.plane(c, px, py, L, { a, door: true, spin: 0.6 });
  /* the friction demo's wooden crate (PotdArt.crate), side cs pixels, centred on (x, y) */
  const crate = (c, K, x, y, cs, a = 1) => PotdArt.crate(c, x, y + cs / 2, cs, { a, sole: null, nar: true });
  Potd.add({
    id: 'sph3u-02-plane-crate', course: 'SPH3U', ch: 2, diff: 3, title: 'A crate dropped from a plane',
    q: 'Where is the crate while it falls?', lede: 'A plane flying level over the Ottawa River at a steady speed lets go of a supply crate.',
    picks: [{ a: 'B', label: 'Behind the plane' }, { a: 'A', label: 'Ahead of it' }, { a: 'U', label: 'Right under it' }], right: 'U',
    ok: 'Right! It stays right under the plane.', no: 'Not quite. It stays right under the plane.',
    mis: 'A dropped crate doesn’t fall behind the plane.', why: 'The crate leaves with the plane’s forward speed and keeps it, so it moves sideways just as fast as the plane does.',
    aria: 'At night, a cargo plane flies level to the right high above the Ottawa River, with Parliament’s Peace Tower on the far shore. A supply crate has just come loose under its belly.',
    view: { x: [-25, 140], y: [-14, 104], nar: { x: [-22, 132], y: [-14, 110] } }, T, rate: 1, slow: '', hold: 1.4,
    setup(E) { E.L = E.nar ? 66 : 92; E.cs = E.nar ? 15 : 20; E.bl = 0.75 * E.L / 8.45 + 2; E.h = E.cs / 2 / E.k; E.u = E.nar ? 1.2 : 1.6; },
    still(c, E) {
      const K = E.K, { W, nar, X, Y } = E;
      K.night(c, E, { fb: Y(12), tower: X(30), moon: [W * 0.9, Y(36)], clouds: [[0.18, nar ? 126 : 150, nar ? 0.34 : 0.5, 2, 0], [0.66, nar ? 150 : 180, nar ? 0.36 : 0.56, 0, 1]] });
    },
    frame(c, E, S) {
      const K = E.K, { X, Y, L, cs, h, u, nar, W } = E, going = S.st !== 'ask', t = going ? Math.min(S.t, T) : 0;
      const cr = q => [X(X0 + V * q), Y(h + H0 - G * q * q / 2)], pl = q => [X(X0 + V * q), Y(h + H0) - cs / 2 - E.bl];
      if (going) {
        /* the crate's path, dotted every 0.25 s, and faint copies of plane and crate a third and two thirds of the way down */
        for (let q = 0.25; q <= t + 1e-9 && q < T; q += 0.25) { if (Math.min(Math.abs(q - T / 3), Math.abs(q - 2 * T / 3)) < 0.15) continue; const [x, y] = cr(q); K.disc(c, x, y, nar ? 2.6 : 3.2, '#ffd60a', K.INK, 1); }
        for (const q of [T / 3, 2 * T / 3]) { if (q > t) continue; const [a, b] = pl(q), [x, y] = cr(q); K.line(c, [[a, b + E.bl], [x, y - cs / 2 - 2]], 'rgba(255,255,255,.5)', 1.4, [5, 5]); plane(c, K, a, b, L, 0.3); crate(c, K, x, y, cs, 0.4); }
        const [a, b] = pl(t), [x, y] = cr(t); if (y - cs / 2 - 4 > b + E.bl) K.line(c, [[a, b + E.bl], [x, y - cs / 2 - 2]], '#fff', 1.8, [7, 5]);
      }
      const [a, b] = pl(t), [x, y] = cr(t); plane(c, K, a, b, L);
      crate(c, K, x, y, cs);
      if (S.after >= 0) K.splash(c, E, x, Y(0), S.after);
      /* velocities: the plane's ahead of its nose, the crate's on its right side while it falls */
      const ax = a + L / 2 + 6; K.arrow(c, ax, b, ax + V * u, b, '#3ddc84', nar ? 2.5 : 3);
      if (going && t < T - 0.05) K.arrow(c, x + cs / 2 + 4, y, x + cs / 2 + 4 + V * u, y, '#3ddc84', nar ? 2.5 : 3);
      K.txt(c, E, 't = ' + t.toFixed(2) + ' s', W - 12, 10, { a: 'right', b: 'top' });
    },
  });
}
