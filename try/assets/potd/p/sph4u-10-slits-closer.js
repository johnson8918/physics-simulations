/* sph4u-10-slits-closer (puzzle of the day) */
/* SPH4U Ch 10: a red laser (λ = 650 nm) through a double slit onto a screen L = 2.0 m away. The slits move from d = 0.40 mm to 0.20 mm apart.
   Fringe spacing Δy = Lλ/d = 2.0 × 650e-9 / 0.40e-3 = 3.25 mm (shown 3.3 mm), then 6.5 mm: halving d doubles the spacing.
   Picture (seen from above, not to scale): slit gap drawn 0.72 then 0.36 units; fringes drawn 0.55 then 1.10 units apart on the screen.
   Screen brightness I = cos²(180° y/Δy) × (single-slit envelope sinc² with its first zero at 2.4 units), the same envelope before and after. */
{
  const XS = 3.4, XC = 8.35, SW = 0.55, HS = 2.55, D0 = 0.36, D1 = 0.18, DY0 = 0.55, T = 3, RED = '#ff5a4f';
  const ease = q => q * q * (3 - 2 * q);
  const half = t => D0 + (D1 - D0) * ease(Math.min(1, Math.max(0, (t - 0.4) / 1.8)));
  const inten = (y, dy) => { const u = Math.PI * y / 2.4, env = Math.abs(u) < 1e-6 ? 1 : (Math.sin(u) / u) ** 2; return Math.cos(Math.PI * y / dy) ** 2 * env; };
  const laser = (c, E, x, y) => window.PotdArt.laser(c, x, y, E.nar ? 40 : 50, 0, { col: RED }); /* PotdArt's laser box, its aperture at (x, y) */
  Potd.add({
    id: 'sph4u-10-slits-closer', course: 'SPH4U', ch: 10, diff: 3, title: 'Double slits moved closer',
    q: 'The slits move closer together. What do the bright fringes do?', lede: 'Red laser light passes through two narrow slits and makes bright fringes on a screen.',
    picks: [{ a: 'S', label: 'Spread out' }, { a: 'Q', label: 'Squeeze together' }, { a: 'N', label: 'Stay the same' }], right: 'S',
    ok: 'Right! The fringes spread out.', no: 'Not quite. The fringes spread out.',
    mis: 'Closer slits spread the fringes farther apart.', why: 'Closer slits need a bigger angle to make one wavelength of path difference. Δy = Lλ/d, so half the d gives twice the spacing.',
    aria: 'Seen from above: a red laser on the left shines on a plate with two narrow slits. Light spreads from the slits to a screen on the right, which shows a row of evenly spaced bright red fringes.',
    view: { x: [0, 10], y: [-3.15, 3.15] }, T, rate: 0.6, note: '', slow: '',
    still(c, E) { E.K.lab(c, E); },
    frame(c, E, S) {
      const K = E.K, { X, Y, k, nar } = E, m = nar ? 0.8 : 1, going = S.st !== 'ask', s = going ? half(S.t) : D0, dy = DY0 * D0 / s, gp = 0.07;
      /* the light: laser to slits, then a faint spread to the screen */
      K.poly(c, [[X(1.6), Y(0) - 2.5 * m], [X(XS), Y(s + 0.14)], [X(XS), Y(-s - 0.14)], [X(1.6), Y(0) + 2.5 * m]], 'rgba(255,90,79,.6)');
      K.poly(c, [[X(XS), Y(s)], [X(XC), Y(HS)], [X(XC), Y(-HS)], [X(XS), Y(-s)]], 'rgba(255,90,79,.09)');
      laser(c, E, X(1.6), Y(0));
      /* the slit plate: two narrow gaps */
      const pw = 7 * m; for (const [a, b] of [[2.45, s + gp], [s - gp, -s + gp], [-s - gp, -2.45]]) K.box(c, X(XS) - pw / 2, Y(a), pw, Y(b) - Y(a), '#8fa2c2', K.INK, 1.2);
      K.txt(c, E, 'Slits', X(XS), Y(2.95), { a: 'center' }); K.txt(c, E, 'Screen', X(XC + SW / 2), Y(2.95), { a: 'center' });
      /* the screen and its fringes */
      const l = X(XC), w = SW * k, t0 = Y(HS), b0 = Y(-HS); K.box(c, l, t0, w, b0 - t0, '#1a2234', K.EDGE, 1.6);
      for (let py = t0 + 1; py < b0 - 1; py += 1) { const y = (E.Y(0) - py) / k, I = inten(y, dy); if (I < 0.02) continue; c.fillStyle = `rgba(255,90,79,${Math.min(1, I * 1.15).toFixed(3)})`; c.fillRect(l + 1, py, w - 2, 1.05); }
      /* where the bright fringes were, and the spacing now */
      if (going) { c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 1.6; c.beginPath(); for (let n = -4; n <= 4; n++) { const py = Y(n * DY0); c.moveTo(l + w + 2, py); c.lineTo(l + w + 10 * m, py); } c.stroke(); }
      if (S.after >= 0) { c.globalAlpha = K.clamp(S.after * 2, 0, 1); const r = l - 5 * m, a = Y(0), b = Y(dy);
        K.line(c, [[r, a], [r - 6 * m, a], [r - 6 * m, b], [r, b]], '#fff', 1.8); K.txt(c, E, '6.5 mm', r - 6 * m - 5, (a + b) / 2, { a: 'right' }); c.globalAlpha = 1; }
      K.txt(c, E, 'd = ' + (s * 0.40 / D0).toFixed(2) + ' mm', X(XS), Y(-2.95), { a: 'center' });
    },
  });
}
