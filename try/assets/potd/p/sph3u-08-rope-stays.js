/* sph3u-08-rope-stays (puzzle of the day) */
/* SPH3U Ch 8: a transverse wave on a long rope, f = 1.0 Hz, λ = 1.2 m, so v = fλ = 1.2 m/s, amplitude 0.35 m (drawn big).
   y(x, t) = A sin(360°(f t − x/λ)) for x < v t, flat ahead of the front. The marked bit at x = 1.8 m only moves straight up and down
   once the front reaches it at t = 1.5 s. The rope runs off the picture, so there is no reflection. */
{
  const A = 0.35, LAM = 1.2, F = 1, V = LAM * F, XD = 1.8, ROPE = '#e3c79b';
  const y = (x, t) => (x < V * t ? A * Math.sin(2 * Math.PI * (F * t - x / LAM)) : 0);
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
    id: 'sph3u-08-rope-stays', course: 'SPH3U', ch: 8, diff: 1, title: 'Does the rope travel with the wave',
    q: 'Where does the marked bit of rope go?', lede: 'A driver shakes the left end of a long rope up and down, sending a wave to the right.',
    picks: [{ a: 'A', label: 'Up and down' }, { a: 'B', label: 'To the end' }, { a: 'C', label: 'Forward a bit' }], right: 'A',
    ok: 'Right! It only moves up and down.', no: 'Not quite. It only moves up and down.',
    mis: 'The wave travels, the rope stays where it is.', why: 'Each bit of rope moves up and down and passes the motion on, so energy travels along the rope but the rope does not.',
    aria: 'A wave driver holds the left end of a long, flat rope. One bit of the rope near the middle is marked with a yellow dot, and an arrow shows the wave will travel to the right.',
    view: { x: [-0.7, 4.5], y: [-1.7, 1.7], nar: { x: [-0.58, 3.3], y: [-1.6, 1.55] } }, T: 4, rate: 0.6, hold: 1.3, note: '',
    setup(E) { E.xr = E.nar ? 3.3 : 4.5; },
    still(c, E) { E.K.lab(c, E); },
    frame(c, E, S) {
      const K = E.K, { X, Y, nar } = E, t = S.t, going = S.st !== 'ask', rd = nar ? 7 : 9;
      if (going && t >= XD / V) { K.line(c, [[X(XD), Y(A + 0.16)], [X(XD), Y(-A - 0.16)]], 'rgba(255,255,255,.55)', 1.5, [5, 5]); }
      c.globalAlpha = 1; rope(c, E, x => y(x, t)); driver(c, E, 0, y(0.0001, t), A);
      /* faint copies of the dot along its path, then the dot */
      if (going) { c.globalAlpha = 0.3; for (let s = XD / V; s < Math.min(t - 0.02, XD / V + 1 / F); s += 0.125) K.disc(c, X(XD), Y(y(XD, s)), rd, '#ffd60a', K.INK, 1); c.globalAlpha = 1; }
      K.disc(c, X(XD), Y(y(XD, t)), rd, '#ffd60a', K.INK, 1.6);
      /* the wave's direction, riding over the front */
      const fx = going ? K.clamp(V * t, 0.75, E.xr - 0.12) : 0.75, ay = Y(A + 0.42);
      K.arrow(c, X(fx - 0.55), ay, X(fx), ay, '#22b8f0', 3); K.txt(c, E, 'Wave', X(fx - 0.55) - 8, ay, { a: 'right', s: nar ? 13 : 15 });
      K.txt(c, E, 't = ' + t.toFixed(2) + ' s', E.W - 12, 10, { a: 'right', b: 'top' });
    },
  });
}
