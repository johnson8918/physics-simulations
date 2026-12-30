/* sph4u-10-red-or-blue (puzzle of the day) */
/* SPH4U Ch 10: red (650 nm) and blue (450 nm) lasers through identical double slits, d = 0.25 mm, screens L = 2.0 m away.
   Δy = Lλ/d: red 2.0 × 650e-9 / 0.25e-3 = 5.2 mm, blue 2.0 × 450e-9 / 0.25e-3 = 3.6 mm. Longer wavelength, wider spacing.
   Picture (seen from above, not to scale): fringes drawn 0.72 and 0.72 × 450/650 = 0.50 units apart. Brightness cos²(180° y/Δy) times a
   single-slit envelope whose first zero also scales with λ (2.4 units for red, 1.66 for blue). */
{
  const XS = 3.4, XC = 8.35, SW = 0.55, HS = 1.25, GAP = 0.3, T = 2.2, R = [[1.55, '#ff5a4f', '255,90,79', 0.72, 2.4, 'Red laser', '5.2 mm'], [-1.55, '#4d8dff', '77,141,255', 0.72 * 450 / 650, 2.4 * 450 / 650, 'Blue laser', '3.6 mm']];
  const inten = (y, dy, ez) => { const u = Math.PI * y / ez, env = Math.abs(u) < 1e-6 ? 1 : (Math.sin(u) / u) ** 2; return Math.cos(Math.PI * y / dy) ** 2 * env; };
  const laser = (c, E, x, y, col) => window.PotdArt.laser(c, x, y, E.nar ? 40 : 50, 0, { col: col }); /* PotdArt's laser box, its aperture at (x, y) */
  Potd.add({
    id: 'sph4u-10-red-or-blue', course: 'SPH4U', ch: 10, diff: 2, title: 'Red or blue fringes',
    q: 'Which colour makes fringes that are farther apart?', lede: 'A red laser and a blue laser shine on identical double slits, the same distance from their screens.',
    picks: [{ a: 'B', label: 'Blue', dot: '#4d8dff' }, { a: 'R', label: 'Red', dot: '#ff5a4f' }, { a: 'S', label: 'The same' }], right: 'R',
    ok: 'Right! Red fringes are farther apart.', no: 'Not quite. Red fringes are farther apart.',
    mis: 'A longer wavelength spreads the fringes more.', why: 'Red light needs a bigger angle to get one whole wavelength of path difference. Δy = Lλ/d, and red’s λ is longer than blue’s.',
    aria: 'Seen from above: two identical setups, one above the other. Each has a laser on the left, a plate with two narrow slits, and a blank screen on the right. The top laser is red and the bottom laser is blue.',
    view: { x: [0, 10], y: [-3.15, 3.15] }, T, rate: 0.55, note: '', slow: '',
    still(c, E) { E.K.lab(c, E); },
    frame(c, E, S) {
      const K = E.K, { X, Y, k, nar } = E, m = nar ? 0.8 : 1, going = S.st !== 'ask', on = going ? K.clamp(S.t / 0.5, 0, 1) : 0, glow = going ? K.clamp((S.t - 0.5) / 0.8, 0, 1) : 0, pw = 7 * m, gp = 0.06;
      for (const [y0, col, rgb, dy, ez, name, mm] of R) {
        /* beam, spread and laser */
        if (on > 0) { const xe = 1.6 + (XS - 1.6) * on; K.poly(c, [[X(1.6), Y(y0) - 2.5 * m], [X(xe), Y(y0 + (GAP + 0.12) * on)], [X(xe), Y(y0 - (GAP + 0.12) * on)], [X(1.6), Y(y0) + 2.5 * m]], `rgba(${rgb},.6)`); }
        if (glow > 0) K.poly(c, [[X(XS), Y(y0 + GAP)], [X(XC), Y(y0 + HS)], [X(XC), Y(y0 - HS)], [X(XS), Y(y0 - GAP)]], `rgba(${rgb},${(0.09 * glow).toFixed(3)})`);
        laser(c, E, X(1.6), Y(y0), col); K.txt(c, E, name, Math.max(10, X(1.6) - 50 * m), Y(y0 + 0.5), { a: 'left', c: col === '#ff5a4f' ? '#ffb3ad' : '#b5ceff' });
        for (const [a, b] of [[HS + 0.1, GAP + gp], [GAP - gp, -GAP + gp], [-GAP - gp, -HS - 0.1]]) K.box(c, X(XS) - pw / 2, Y(y0 + a), pw, Y(y0 + b) - Y(y0 + a), '#8fa2c2', K.INK, 1.2);
        /* the screen, its fringes once lit, and the spacing at the end */
        const l = X(XC), w = SW * k, t0 = Y(y0 + HS), b0 = Y(y0 - HS); K.box(c, l, t0, w, b0 - t0, '#1a2234', K.EDGE, 1.6);
        if (glow > 0) for (let py = t0 + 1; py < b0 - 1; py += 1) { const y = (Y(y0) - py) / k, I = inten(y, dy, ez) * glow; if (I < 0.02) continue; c.fillStyle = `rgba(${rgb},${Math.min(1, I * 1.15).toFixed(3)})`; c.fillRect(l + 1, py, w - 2, 1.05); }
        if (S.after >= 0) { c.globalAlpha = K.clamp(S.after * 2, 0, 1); const r = l - 5 * m, a = Y(y0), b = Y(y0 + dy);
          K.line(c, [[r, a], [r - 6 * m, a], [r - 6 * m, b], [r, b]], '#fff', 1.8); K.txt(c, E, mm, r - 6 * m - 5, (a + b) / 2, { a: 'right' }); c.globalAlpha = 1; }
      }
      K.txt(c, E, 'Same slits', X(XS) - 10 * m, Y(0), { a: 'right' });
    },
  });
}
