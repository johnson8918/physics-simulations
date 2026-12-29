/* sph3u-10-tighten-string (puzzle of the day) */
/* SPH3U Ch 10: a guitar string is tightened with its tuning key and its pitch rises.
   Numbers: vibrating length 0.65 m, f = v / 2L for the lowest mode, v = sqrt(tension / mass per metre), mass per metre 0.924 g/m.
   Before: tension 60 N, v = 254.8 m/s, f = 196 Hz. After: tension 86.4 N (x1.44), v = 305.8 m/s (x1.2), f = 235 Hz (x1.2).
   On screen the string swings 1.5 then 1.8 times a second of puzzle time (the same x1.2), slowed and exaggerated. */
{
  /* The guitar is the site's (PotdArt.guitar, from assets/guitar.js), laid out as in the guitar strings simulation: the saddle at x = 0, the nut at x = 1
     (one scale length), the head to the right. The G string (index 3) is the one that is tightened; its peg is the one on the lower edge of the head farthest from the nut. */
  const HI = 3, F1 = 1.5, F2 = 1.8, T1 = 1.2, T2 = 2.2, T = 4.4;
  const amp = E => E.nar ? 0.075 : 0.07;
  const gtr = (c, E, o) => PotdArt.guitar(c, E.X(0), E.Y(0), E.k, { lw: E.nar ? 1.4 : 1.8, ...o });
  const fr = t => t < T1 ? F1 : t < T2 ? F1 + (F2 - F1) * (t - T1) / (T2 - T1) : F2;
  const ph = t => t < T1 ? F1 * t : t < T2 ? F1 * t + 0.5 * (F2 - F1) / (T2 - T1) * (t - T1) ** 2 : F1 * T2 + 0.5 * (F2 - F1) * (T2 - T1) + F2 * (t - T2);
  Potd.add({
    id: 'sph3u-10-tighten-string', course: 'SPH3U', ch: 10, diff: 2, title: 'Tightening a guitar string',
    q: 'The string is tightened. What happens to its pitch?', lede: 'A guitarist plucks a string, then turns its tuning key to make the string tighter.',
    picks: [{ a: 'L', label: 'Lower' }, { a: 'S', label: 'Same' }, { a: 'H', label: 'Higher' }], right: 'H',
    ok: 'Right! The pitch goes higher.', no: 'Not quite. The pitch goes higher.',
    mis: 'Pitch depends on tension, not only on length.', why: 'A tighter string carries waves faster. Its length still sets the wavelength, so the frequency goes up.',
    aria: 'A guitar lies flat. Its G string is marked in yellow, and a curved arrow by that string’s tuning key shows it being turned to tighten the string. Readings show the tension and the pitch.',
    view: { x: [-0.345, 1.315], y: [-0.5, 0.58], nar: { x: [-0.11, 1.31], y: [-0.52, 0.653] } }, T, rate: 0.5, note: 'Vibration exaggerated',
    still(c, E) { E.K.lab(c, E); gtr(c, E, { skip: HI, skipPeg: HI }); },
    frame(c, E, S) {
      const K = E.K, { W, nar, k } = E, t = S.t, going = S.st !== 'ask', f = going ? fr(t) : F1, q = f / F1, turning = going && t > T1 && t < T2, G = gtr(null, E), A = amp(E) * k;
      /* the tuning peg turns about its own shaft: its button shows its broad face, then its edge (as on the site) */
      const rot = going ? Math.PI * 3 * K.clamp((t - T1) / (T2 - T1), 0, 1) : 0; G.peg(c, HI, rot, '#ffe07f');
      /* where the peg's button is, and a curved arrow across its face while it turns (the site's arrow round a turning peg) */
      const h = 0.285 * k, hy = G.half(1) * 1.62, [a] = G.post(HI), by = E.Y(0) + hy * 1.05 + h * 0.075 + h * 0.085, bot = by + h * 0.085;
      if (!going || turning) { const rx = h * 0.12, ry = h * 0.045, D = Math.PI / 180, cy = bot + 1, P = d => [a + rx * Math.cos(d * D), cy + ry * Math.sin(d * D)], pts = Array.from({ length: 17 }, (_, j) => P(30 + 105 * j / 16)), z = nar ? 5 : 6;
        const [ex, ey] = P(135), tx = -Math.sin(135 * D) * rx, ty = Math.cos(135 * D) * ry, tl = Math.hypot(tx, ty), ux = tx / tl, uy = ty / tl;
        for (const [col, w] of [[K.INK, 5], ['#22b8f0', 2.8]]) K.line(c, pts, col, w); K.poly(c, [[ex + ux * z * 1.3, ey + uy * z * 1.3], [ex - uy * z * 0.85, ey + ux * z * 0.85], [ex + uy * z * 0.85, ey - ux * z * 0.85]], '#22b8f0', K.INK, 1.2);
        K.txt(c, E, 'Tighten', a + 4, bot + (nar ? 21 : 25), { a: 'right', c: '#22b8f0' }); }
      else if (t >= T2) K.txt(c, E, 'Tighter', a + 4, bot + (nar ? 21 : 25), { a: 'right', c: '#22b8f0' });
      /* faint copies of the string as it swings, then the string itself, clear yellow from its bridge pin to its peg */
      const wave = (s, b) => u => s * b * Math.sin(Math.PI * u);
      if (going) { c.globalAlpha = 0.3; for (const s of [1, -1]) K.line(c, Array.from({ length: 81 }, (_, j) => { const u = j / 80, [px, py] = G.at(HI, u); return [px, py - wave(s, A)(u)]; }), '#ffd60a', 1.5); c.globalAlpha = 1; }
      const now = going ? Math.cos(2 * Math.PI * ph(t)) : 0; G.string(c, HI, '#ffd60a', nar ? 2.2 : 2.6, wave(now, A));
      /* readings top right, under the corner note's line on a phone */
      const x0 = W - 12, y0 = nar ? 36 : 22, lh = nar ? 17 : 22;
      K.txt(c, E, 'Tension ' + Math.round(60 * q * q) + ' N', x0, y0, { a: 'right' }); K.txt(c, E, 'Wave speed ' + Math.round(254.8 * q) + ' m/s', x0, y0 + lh, { a: 'right' }); K.txt(c, E, 'Pitch ' + Math.round(196 * q) + ' Hz', x0, y0 + 2 * lh, { a: 'right', c: '#ffd60a' });
    },
  });
}
