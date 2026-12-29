/* sph4u-06-earth-moon (puzzle of the day) */
/* SPH4U Ch 6: Earth pulls on the Moon and the Moon pulls on Earth. Which pull is bigger?
   Numbers: F = GMm/d² = 6.674 × 10⁻¹¹ × 5.972 × 10²⁴ × 7.348 × 10²² / (3.844 × 10⁸)² = 1.98 × 10²⁰ N, the same on each (third law).
   The same force gives the Moon a = F/m = 2.7 × 10⁻³ m/s² (2.7 mm/s²) but Earth only F/M = 3.3 × 10⁻⁵ m/s² (0.033 mm/s²).
   The sizes of Earth and the Moon are to scale with each other; the distance between them is not (it is really 60 Earth radii). */
{
  const DM = 5.2, RM = 0.273, OR = '#ff9f43';
  const K = Potd.kit, ease = q => 1 - (1 - q) * (1 - q);
  const stars = (c, W, H, n = 44) => { for (let i = 0; i < n; i++) K.disc(c, W * K.sd(i + 3.1), H * K.sd(i + 71.7), 0.7 + 0.7 * K.sd(i + 5.5), `rgba(225,234,255,${0.16 + 0.3 * K.sd(i + 19.3)})`); };
  const earth = (c, x, y, r) => window.PotdArt.earth(c, x, y, r); /* the demos' Earth (things.js): continents, ice caps, a pale rim */
  /* '2.0 × 10' with a raised 20, then ' N', centred on x (the font has no superscript 0) */
  const sci = (c, E, x, y) => { const fs = E.nar ? 13 : 15, f2 = Math.max(12, Math.round(fs * 0.78)), wd = (z, q) => (c.font = `700 ${z}px "Hanken Grotesk",system-ui`, c.measureText(q).width), a = '2.0 × 10', b = '20', d = ' N', w = wd(fs, a) + wd(f2, b) + 1 + wd(fs, d); let l = x - w / 2;
    K.txt(c, E, a, l, y, { s: fs }); l += wd(fs, a) + 1; K.txt(c, E, b, l, y - fs * 0.38, { s: f2 }); l += wd(f2, b); K.txt(c, E, d, l, y, { s: fs }); };
  const moon = (c, x, y, r) => { K.disc(c, x, y, r, '#b9c2cf'); for (const [a, b, q] of [[-0.35, -0.25, 0.22], [0.3, 0.1, 0.28], [-0.1, 0.42, 0.16], [0.2, -0.45, 0.13]]) K.disc(c, x + a * r, y + b * r, q * r, '#9aa5b6'); K.disc(c, x, y, r, null, K.EDGE, 1.5); };
  Potd.add({
    id: 'sph4u-06-earth-moon', course: 'SPH4U', ch: 6, diff: 3, title: 'Earth and Moon pull each other',
    q: 'Which pull is bigger?', lede: 'Earth pulls on the Moon, and the Moon pulls on Earth.',
    picks: [{ a: 'E', label: 'Pull on Earth' }, { a: 'M', label: 'Pull on Moon' }, { a: 'S', label: 'Equal' }], right: 'S',
    ok: 'Right! The two pulls are equal.', no: 'Not quite. The two pulls are equal.',
    mis: 'A bigger body doesn’t pull harder than it is pulled.', why: 'F = GMm/d² is one force pair, the same size on each. The Moon’s small mass just gets a much bigger acceleration.',
    aria: 'Earth on the left and the Moon on the right, in space, both drawn to scale with each other but closer together than they really are.',
    view: { x: [-1.35, 6.0], y: [-1.45, 1.45] }, T: 1.2, rate: 0.5, hold: 1.5, note: 'Distance not to scale', slow: '',
    still(c, E) { const { W, H, X, Y, k } = E; K.lab(c, E, { grid: false }); stars(c, W, H); earth(c, X(0), Y(0), k); moon(c, X(DM), Y(0), RM * k); },
    frame(c, E, S) {
      const { X, Y, k, nar, W } = E, go = S.st !== 'ask', t = go ? S.t : 0, a = ease(K.clamp(t / 0.9, 0, 1)), L = 1.45 * k * a, y = Y(0), o = { a: 'center' }, gy = nar ? 16 : 18;
      if (L > 6) { const xe = X(1) + 6, xm = X(DM - RM) - 6; K.arrow(c, xe, y, xe + L, y, OR); K.arrow(c, xm, y, xm - L, y, OR);
        const F = 1.45 * k / 2; /* labels sit at the full arrows' middles, so they never ride on Earth or the Moon while the arrows grow */
        c.globalAlpha = a; sci(c, E, xe + F, y - gy); sci(c, E, xm - F, y - gy);
        K.txt(c, E, 'on Earth', xe + F, y + gy, Object.assign({ c: '#aab6c8' }, o)); K.txt(c, E, 'on the Moon', xm - F, y + gy, Object.assign({ c: '#aab6c8' }, o)); c.globalAlpha = 1; }
      if (S.after >= 0) { c.globalAlpha = K.clamp(S.after * 2, 0, 1); const g = nar ? 18 : 21, p = { a: 'right', b: 'top' };
        K.txt(c, E, 'Moon’s a: 2.7 mm/s²', W - 12, 10, p); K.txt(c, E, 'Earth’s a: 0.033 mm/s²', W - 12, 10 + g, p); c.globalAlpha = 1; }
    },
  });
}
