/* sph4u-10-narrow-slit (puzzle of the day) */
/* SPH4U Ch 10: red laser light (λ = 650 nm) through one slit onto a screen L = 2.0 m away. The slit narrows from a = 0.20 mm to 0.10 mm.
   The central bright band runs between the first dark fringes at sin θ = λ/a, so its width is 2Lλ/a = 2 × 2.0 × 650e-9 / 0.20e-3 = 13 mm,
   then 26 mm: half the slit, twice the band. Picture (seen from above, not to scale): slit gap drawn 0.40 then 0.20 units, band half-width
   0.65 then 1.30 units. Brightness I = sinc²(180° y / half-width) on the screen, and drawn as a graph beside it. */
{
  const XS = 3.4, XC = 7.4, SW = 0.5, HS = 2.55, A0 = 0.2, A1 = 0.1, W0 = 0.65, GX = 8.25, GL = 1.5, T = 3, RED = '#ff5a4f';
  const ease = q => q * q * (3 - 2 * q);
  const half = t => A0 + (A1 - A0) * ease(Math.min(1, Math.max(0, (t - 0.4) / 1.8)));
  const inten = (y, w) => { const u = Math.PI * y / w; return Math.abs(u) < 1e-6 ? 1 : (Math.sin(u) / u) ** 2; };
  const laser = (c, E, x, y) => window.PotdArt.laser(c, x, y, E.nar ? 40 : 50, 0, { col: RED }); /* PotdArt's laser box, its aperture at (x, y) */
  Potd.add({
    id: 'sph4u-10-narrow-slit', course: 'SPH4U', ch: 10, diff: 4, title: 'A narrower single slit',
    q: 'The slit gets narrower. What does the central bright band do?', lede: 'Red laser light passes through one narrow slit and makes a bright band on a screen.',
    picks: [{ a: 'N', label: 'Narrower' }, { a: 'S', label: 'The same' }, { a: 'W', label: 'Wider' }], right: 'W',
    ok: 'Right! The central band gets wider.', no: 'Not quite. The central band gets wider.',
    mis: 'A narrower slit spreads light out more.', why: 'Light bends more through a smaller gap. The first dark fringe is at sin θ = λ/a, so half the width gives about twice the band.',
    aria: 'Seen from above: a red laser on the left shines on a single narrow slit between two metal jaws. Light spreads to a screen on the right that shows one bright central band with faint bands beside it. A graph of the brightness is drawn beside the screen.',
    view: { x: [0, 10], y: [-3.15, 3.15] }, T, rate: 0.6, note: '', slow: '',
    still(c, E) { E.K.lab(c, E); },
    frame(c, E, S) {
      const K = E.K, { X, Y, k, nar } = E, m = nar ? 0.8 : 1, going = S.st !== 'ask', a = going ? half(S.t) : A0, w = W0 * A0 / a, pw = 9 * m;
      /* the light: laser to slit, then a spread to the screen as wide as the band */
      K.poly(c, [[X(1.6), Y(0) - 2.5 * m], [X(XS), Y(A0 + 0.1)], [X(XS), Y(-A0 - 0.1)], [X(1.6), Y(0) + 2.5 * m]], 'rgba(255,90,79,.6)');
      K.poly(c, [[X(XS), Y(a)], [X(XC), Y(w * 1.6)], [X(XC), Y(-w * 1.6)], [X(XS), Y(-a)]], 'rgba(255,90,79,.11)');
      laser(c, E, X(1.6), Y(0));
      /* the jaws */
      K.box(c, X(XS) - pw / 2, Y(2.45), pw, Y(a) - Y(2.45), '#8fa2c2', K.INK, 1.2); K.box(c, X(XS) - pw / 2, Y(-a), pw, Y(-2.45) - Y(-a), '#8fa2c2', K.INK, 1.2);
      K.txt(c, E, 'Slit', X(XS), Y(2.95), { a: 'center' }); K.txt(c, E, 'Screen', X(XC + SW / 2), Y(2.95), { a: 'center' });
      K.txt(c, E, 'a = ' + (a * 0.20 / A0).toFixed(2) + ' mm', X(XS), Y(-2.95), { a: 'center' });
      /* the screen */
      const l = X(XC), sw = SW * k, t0 = Y(HS), b0 = Y(-HS); K.box(c, l, t0, sw, b0 - t0, '#1a2234', K.EDGE, 1.6);
      for (let py = t0 + 1; py < b0 - 1; py += 1) { const y = (Y(0) - py) / k, I = Math.min(1, inten(y, w) * 1.6); if (I < 0.02) continue; c.fillStyle = `rgba(255,90,79,${I.toFixed(3)})`; c.fillRect(l + 1, py, sw - 2, 1.05); }
      /* the brightness graph beside it */
      const gx = X(GX); K.line(c, [[gx, t0], [gx, b0]], 'rgba(255,255,255,.55)', 1.4); const g = []; for (let py = t0; py <= b0; py += 1.5) { const y = (Y(0) - py) / k; g.push([gx + GL * k * inten(y, w), py]); }
      K.line(c, g, K.INK, 4.4); K.line(c, g, RED, 2.4);
      /* where the band's edges were, and how wide it is now */
      if (going) { c.strokeStyle = 'rgba(255,255,255,.65)'; c.lineWidth = 1.8; c.setLineDash([]); c.beginPath(); for (const s of [-1, 1]) { const py = Y(s * W0); c.moveTo(l - 12 * m, py); c.lineTo(l - 2, py); } c.stroke(); c.setLineDash([]); }
      if (S.after >= 0) { c.globalAlpha = K.clamp(S.after * 2, 0, 1); const r = l - 17 * m, p = Y(w), q = Y(-w);
        K.line(c, [[r, p], [r - 6 * m, p], [r - 6 * m, q], [r, q]], '#fff', 1.8); K.txt(c, E, '26 mm', r - 6 * m - 5, Y(0), { a: 'right' }); c.globalAlpha = 1; }
    },
  });
}
