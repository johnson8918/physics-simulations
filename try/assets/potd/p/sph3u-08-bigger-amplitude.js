/* sph3u-08-bigger-amplitude (puzzle of the day) */
/* SPH3U Ch 8: a small pulse (0.2 m) and a big pulse (0.5 m) sent at the same moment along two identical ropes, v = 1.2 m/s on both.
   Each driver lifts its end and lowers it again: y(0, t) = A·e^(−((t − 0.4)/0.18)²), so the pulse is y(x, t) = y(0, t − x/v).
   The peaks leave x = 0 at t = 0.40 s and reach the finish line at 2.4 m together at t = 0.40 + 2.4/1.2 = 2.40 s. Wave speed depends on the rope, not the amplitude. */
{
  const V = 1.2, R1 = 0.55, R2 = -1.2, AS = [0.2, 0.5], T0 = 0.4, SG = 0.18, XF = 2.4, ROPE = '#e3c79b';
  const y = (x, t, a) => a * Math.exp(-((((t - x / V) - T0) / SG) ** 2));
  /* a lab wave driver on a stand rod (drawn like the demos' lab gear: flat fills, a dark band, a light strip): a grey housing with vents and a lamp,
     and a steel arm that moves up and down in a slot and clamps the end of the rope at x = 0. lo = how far the housing reaches below the rope */
  const AR = window.PotdArt;
  const driver = (c, E, y0, dy, a, lo = a) => { const { X, Y, nar } = E, k = nar ? 0.8 : 1, l = X(-0.55), r = X(-0.13), t = Y(y0 + a + 0.16), b = Y(y0 - lo - 0.16), py = Y(y0 + dy), m = l + (r - l) * 0.42, x0 = X(0);
    AR.seg(c, [[m, b], [m, E.H + 4]], AR.INK, 8 * k, 'butt'); AR.seg(c, [[m, b], [m, E.H + 4]], '#8b9ab3', 5 * k, 'butt'); AR.seg(c, [[m - 1.3 * k, b], [m - 1.3 * k, E.H + 4]], '#d6dfec', 1.1, 'butt');
    AR.rbox(c, m - 8 * k, b - 1, 16 * k, 10 * k, 2, '#39465d', '#c3cfe2', 1.2); AR.disc(c, m + 10 * k, b + 4 * k, 2.6 * k, '#566a88', '#c3cfe2', 1);
    AR.rbox(c, l, t, r - l, b - t, 5 * k, '#3c4a63'); c.save(); AR.rbox(c, l, t, r - l, b - t, 5 * k); c.clip(); c.fillStyle = '#2c374b'; c.fillRect(l, b - (b - t) * 0.2, r - l, b - t); c.fillStyle = '#5b6c88'; c.fillRect(l + 3, t + 2, r - l - 6, 2.2 * k); c.restore();
    AR.rbox(c, l, t, r - l, b - t, 5 * k, null, '#dfe6f2', 1.6);
    for (let i = 0; i < 4; i++) AR.seg(c, [[l + 7 * k, t + (b - t) * (0.3 + i * 0.1)], [l + (r - l) * 0.45, t + (b - t) * (0.3 + i * 0.1)]], '#1b2436', 1.8 * k);
    AR.disc(c, l + 8 * k, t + 9 * k, 2.6 * k, '#3ddc84', AR.INK, 1); AR.disc(c, l + (r - l) * 0.3, b - (b - t) * 0.1 - 6 * k, 4.2 * k, '#1c2535', '#c3cfe2', 1.1); AR.seg(c, [[l + (r - l) * 0.3, b - (b - t) * 0.1 - 6 * k], [l + (r - l) * 0.3 + 2.6 * k, b - (b - t) * 0.1 - 8.4 * k]], '#fff', 1.4);
    AR.rbox(c, r - 11 * k, t + 7 * k, 6 * k, b - t - 14 * k, 2.5 * k, '#0b1220');
    AR.seg(c, [[r - 8 * k, py], [x0 - 3 * k, py]], AR.INK, 6.6 * k, 'butt'); AR.seg(c, [[r - 8 * k, py], [x0 - 3 * k, py]], '#aebacb', 4.2 * k, 'butt'); AR.seg(c, [[r - 8 * k, py - 1.1 * k], [x0 - 3 * k, py - 1.1 * k]], '#eef3fa', 1, 'butt');
    AR.rbox(c, x0 - 8 * k, py - 6.5 * k, 10 * k, 13 * k, 2, '#2c3950', '#dfe6f2', 1.3); AR.seg(c, [[x0 - 6 * k, py - 1.5 * k], [x0, py - 1.5 * k]], '#4a5d7e', 1.2); AR.disc(c, x0 - 3 * k, py - 8.5 * k, 2.4 * k, '#aebacb', AR.INK, 1); };
  /* the demos' braided rope with red tape (things.js), from x = 0 to the right edge; f(x) is the height in metres */
  const rope = (c, E, f) => AR.rope(c, px => E.Y(f((px - E.X(0)) / E.k)), E.X(0), E.X(E.xr) + 6);
  Potd.add({
    id: 'sph3u-08-bigger-amplitude', course: 'SPH3U', ch: 8, diff: 3, title: 'A bigger pulse on the same rope',
    q: 'How fast does the bigger pulse travel?', lede: 'Two drivers flick identical ropes at the same moment, one with a small pulse and one with a big pulse.',
    picks: [{ a: 'A', label: 'Same speed' }, { a: 'B', label: 'Faster' }, { a: 'C', label: 'Slower' }], right: 'A',
    ok: 'Right! Both travel at the same speed.', no: 'Not quite. Both travel at the same speed.',
    mis: 'A bigger amplitude doesn’t make a wave faster.', why: 'Wave speed depends on the rope, its tension and its mass, not on how big the pulse is, so both arrive together.',
    aria: 'Two identical flat ropes, one above the other, each held by a driver on the left. The top driver will make a small pulse and the bottom one a big pulse. A dashed finish line crosses both ropes on the right.',
    view: { x: [-0.7, 4.5], y: [-1.8, 1.8], nar: { x: [-0.58, 3.3], y: [-1.8, 1.75] } }, T: T0 + XF / V, rate: 0.5, hold: 1.5, note: '',
    setup(E) { E.xr = E.nar ? 3.3 : 4.5; },
    still(c, E) { const K = E.K, { X, Y } = E; K.lab(c, E); K.line(c, [[X(XF), Y(R1 + 0.6)], [X(XF), Y(R2 - 0.3)]], 'rgba(255,255,255,.4)', 1.6, [6, 6]); K.txt(c, E, 'Finish', X(XF), Y(R1 + 0.6) - (E.nar ? 11 : 13), { a: 'center', s: E.nar ? 13 : 15 }); },
    frame(c, E, S) {
      const K = E.K, { X, Y, nar } = E, t = S.t, fs = nar ? 13 : 15;
      [R1, R2].forEach((r, i) => rope(c, E, x => r + y(x, t, AS[i])));
      [R1, R2].forEach((r, i) => driver(c, E, r, y(0, t, AS[i]), AS[i], 0));
      const px = V * (t - T0);
      if (S.st !== 'ask' && px > 0.05) { const x = X(px); K.line(c, [[x, Y(R1 + AS[0]) + 8], [x, Y(R2 + AS[1]) - 8]], 'rgba(255,255,255,.7)', 2, [6, 5]); }
      if (t >= T0 + XF / V - 1e-6) for (const r of [R1, R2]) K.txt(c, E, (T0 + XF / V).toFixed(2) + ' s', X(XF) + 8, Y(r - 0.22), { s: fs, c: '#ffe680' });
      K.txt(c, E, 't = ' + t.toFixed(2) + ' s', E.W - 12, 10, { a: 'right', b: 'top' });
    },
  });
}
