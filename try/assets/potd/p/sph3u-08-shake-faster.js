/* sph3u-08-shake-faster (puzzle of the day) */
/* SPH3U Ch 8: two identical ropes (same tension and mass, so the same wave speed v = 1.2 m/s), shaken from t = 0 at 1 Hz and at 2 Hz.
   λ = v/f = 1.2 m and 0.6 m. Both fronts are at x = v t at every moment (joined by a dashed line); at t = 2.5 s they are at 3.0 m.
   y(x, t) = A sin(360°(f t − x/λ)) for x < v t. The ropes run off the picture, so there is no reflection. */
{
  const A = 0.28, V = 1.2, R1 = 0.75, R2 = -1.0, FS = [1, 2], ROPE = '#e3c79b', TT = 2.5;
  const y = (x, t, f) => (x < V * t ? A * Math.sin(2 * Math.PI * (f * t - x * f / V)) : 0);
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
    id: 'sph3u-08-shake-faster', course: 'SPH3U', ch: 8, diff: 4, title: 'Shaking a rope faster',
    q: 'You shake the rope faster. What happens to the wave speed?', lede: 'Two identical ropes are shaken, the top one at 1 Hz and the bottom one at 2 Hz, starting together.',
    picks: [{ a: 'A', label: 'Faster' }, { a: 'B', label: 'Slower' }, { a: 'C', label: 'The same' }], right: 'C',
    ok: 'Right! The speed is the same; the wavelength gets shorter.', no: 'Not quite. The speed is the same; the wavelength gets shorter.',
    mis: 'Shaking faster makes waves shorter, not quicker.', why: 'The rope sets the speed. Twice the frequency packs twice as many waves into the same distance, so λ is halved.',
    aria: 'Two identical flat ropes, one above the other, each held by a driver on the left. The top driver is labelled 1 Hz and the bottom one 2 Hz.',
    view: { x: [-0.7, 4.5], y: [-1.8, 1.8], nar: { x: [-0.58, 3.3], y: [-1.8, 1.75] } }, T: TT, rate: 0.5, hold: 1.4, note: '',
    setup(E) { E.xr = E.nar ? 3.3 : 4.5; },
    still(c, E) { E.K.lab(c, E); },
    frame(c, E, S) {
      const K = E.K, { X, Y, nar } = E, t = S.t, fs = nar ? 13 : 15;
      [R1, R2].forEach((r, i) => rope(c, E, x => r + y(x, t, FS[i])));
      [R1, R2].forEach((r, i) => { driver(c, E, r, y(0.0001, t, FS[i]), A); K.txt(c, E, 'f = ' + FS[i] + ' Hz', X(0.08), Y(r + A + 0.26), { s: fs, c: i ? '#9fe0ff' : '#ffe680' }); });
      /* the two fronts, joined */
      if (S.st !== 'ask' && t > 0.25) { const fx = X(V * t); K.line(c, [[fx, Y(R1 + 0.1)], [fx, Y(R2 - 0.1)]], 'rgba(255,255,255,.7)', 2, [6, 5]); for (const r of [R1, R2]) K.disc(c, fx, Y(r), nar ? 4 : 5, '#ffffff', K.INK, 1.2); }
      /* one wavelength marked on each rope at the end */
      if (S.after >= 0) { c.globalAlpha = K.clamp(S.after * 2, 0, 1);
        [[R1, 1.5, 2.7, 'λ = 1.2 m'], [R2, 2.25, 2.85, 'λ = 0.6 m']].forEach(([r, a, b, s0]) => { const yy = Y(r + A + 0.12), l = X(a), q = X(b); K.line(c, [[l, yy], [q, yy]], '#ffffff', 1.8); K.line(c, [[l, yy - 5], [l, yy + 5]], '#ffffff', 1.8); K.line(c, [[q, yy - 5], [q, yy + 5]], '#ffffff', 1.8); K.txt(c, E, s0, (l + q) / 2, yy - (nar ? 12 : 14), { a: 'center', s: fs }); });
        c.globalAlpha = 1; }
      K.txt(c, E, 't = ' + t.toFixed(2) + ' s', E.W - 12, 10, { a: 'right', b: 'top' });
    },
  });
}
