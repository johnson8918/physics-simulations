/* sph4u-12-hotter-star (puzzle of the day) */
/* SPH4U Ch 12: a star heats from 3500 K to 10 000 K. Its spectrum is the blackbody curve B ∝ λ⁻⁵ / (e^(hc/λkT) − 1), hc/k = 1.4388 × 10⁷ nm·K,
   each curve scaled to the same height so the shape and peak can be compared. Peak (from the curve itself, matches λ_peak = 2.898 × 10⁶ nm·K / T):
   3500 K: 828 nm (infrared, the star looks orange); 6000 K: 483 nm; 10 000 K: 290 nm (ultraviolet, the star looks blue-white).
   Star colours follow the usual blackbody colour chart. */
{
  const T0 = 3500, T1 = 10000, TT = 3, HCK = 1.4388e7, LMAX = 1500;
  const ease = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); }, tempAt = t => T0 + (T1 - T0) * ease((t - 0.2) / 2.4);
  const B = (l, T) => Math.pow(l, -5) / (Math.exp(HCK / (l * T)) - 1);
  const peak = T => { let best = 50, bv = 0; for (let l = 50; l <= LMAX; l += 1) { const v = B(l, T); if (v > bv) { bv = v; best = l; } } return [best, bv]; };
  /* blackbody colours, a little richer than the chart so the change reads on a small screen */
  const STOPS = [[3500, [255, 162, 87]], [5000, [255, 210, 161]], [6500, [255, 244, 234]], [8000, [221, 230, 255]], [10000, [168, 192, 255]]];
  const colour = T => { for (let i = 1; i < STOPS.length; i++) if (T <= STOPS[i][0]) { const [a, p] = STOPS[i - 1], [b, q] = STOPS[i], u = (T - a) / (b - a); return 'rgb(' + p.map((v, j) => Math.round(v + (q[j] - v) * u)).join(',') + ')'; } return 'rgb(168,192,255)'; };
  const GX0 = 7.3, GX1 = 14.6, GY0 = 2.3, GY1 = 8.3;
  const gx = (E, l) => E.X(GX0 + (E.gx1 - GX0) * l / LMAX), gy = (E, v) => E.Y(GY0 + (GY1 - GY0 - 0.6) * v);
  Potd.add({
    id: 'sph4u-12-hotter-star', course: 'SPH4U', ch: 12, diff: 1, title: 'A hotter star’s colour',
    q: 'A star gets much hotter. What colour does it glow?', lede: 'An orange star at 3500 K is about to heat up, with its spectrum graphed beside it.',
    picks: [{ a: 'B', label: 'Bluer', dot: '#a8c0ff' }, { a: 'R', label: 'Redder', dot: '#ff6a3d' }, { a: 'S', label: 'Same colour' }], right: 'B',
    ok: 'Right! It glows bluer.', no: 'Not quite. It glows bluer.',
    mis: 'Red is not the hottest colour.', why: 'A hotter object gives off the most light at a shorter wavelength, so its peak slides toward blue and the star looks blue-white.',
    aria: 'An orange star on the left. On the right, a graph of the star’s brightness against wavelength, with the visible colours marked under the wavelength axis. The curve peaks past the red end.',
    view: { x: [0, 16], y: [0, 10.4] }, T: TT, rate: 0.75, hold: 1.4, note: '', slow: '',
    setup(E) { E.gx1 = E.nar ? 12.9 : GX1; },
    still(c, E) {
      const K = E.K, { X, Y, k, nar, gx1 } = E; K.lab(c, E);
      K.line(c, [[X(GX0), Y(GY1)], [X(GX0), Y(GY0)], [X(gx1 + 0.3), Y(GY0)]], '#8fa2c2', 1.8);
      K.poly(c, [[X(gx1 + 0.3) + 8, Y(GY0)], [X(gx1 + 0.3), Y(GY0) - 4.5], [X(gx1 + 0.3), Y(GY0) + 4.5]], '#8fa2c2'); K.poly(c, [[X(GX0), Y(GY1) - 8], [X(GX0) - 4.5, Y(GY1)], [X(GX0) + 4.5, Y(GY1)]], '#8fa2c2');
      K.txt(c, E, 'λ (nm)', X(gx1 + 0.3) + 13, Y(GY0), { c: '#b9c6da', s: nar ? 13 : 15 }); K.txt(c, E, 'Brightness (scaled)', X(GX0) - 4, Y(GY1) - 12, { b: 'bottom', c: '#b9c6da', w: 600, s: nar ? 12 : 14 });
      /* the visible colours under the axis */
      const sy = Y(GY0) + 3, sh = nar ? 6 : 8, g = c.createLinearGradient(gx(E, 400), 0, gx(E, 700), 0);
      [['#7a4dff', 0], ['#3d7dff', 0.18], ['#22c8f0', 0.33], ['#3ddc84', 0.5], ['#ffd60a', 0.66], ['#ff9f43', 0.8], ['#ff4d4d', 1]].forEach(([q, u]) => g.addColorStop(u, q));
      c.fillStyle = g; c.fillRect(gx(E, 400), sy, gx(E, 700) - gx(E, 400), sh);
      for (const l of [500, 1000, 1500]) { K.line(c, [[gx(E, l), Y(GY0)], [gx(E, l), Y(GY0) + 4]], '#8fa2c2', 1.4); K.txt(c, E, String(l), gx(E, l), sy + sh + 4, { a: 'center', b: 'top', c: '#b9c6da', w: 600, s: nar ? 12 : 14 }); }
    },
    frame(c, E, S) {
      const K = E.K, { X, Y, k, nar, W } = E, t = S.st === 'ask' ? 0 : S.t, T = tempAt(t), col = colour(T), [lp, bp] = peak(T);
      /* the star: a flat disc in its colour */
      const R = Math.max(nar ? 40 : 0, 2.1 * k); K.disc(c, X(3.5), Y(5.4), R, col, K.EDGE, 1.8); K.txt(c, E, 'Star', X(3.5), Y(5.4) + R + 8, { a: 'center', b: 'top', c: '#b9c6da', w: 600 });
      /* the spectrum, scaled to the same height, and its peak */
      const pts = []; for (let l = 60; l <= LMAX; l += 8) pts.push([gx(E, l), gy(E, B(l, T) / bp)]);
      c.save(); c.globalAlpha = 0.16; K.poly(c, [[gx(E, 60), Y(GY0)], ...pts, [gx(E, LMAX), Y(GY0)]], col); c.restore(); K.line(c, pts, col, 3);
      K.line(c, [[gx(E, lp), gy(E, 1)], [gx(E, lp), Y(GY0)]], 'rgba(255,255,255,.55)', 1.4, [4, 5]); K.disc(c, gx(E, lp), gy(E, 1), nar ? 4.5 : 5.5, col, K.INK, 1.3);
      K.txt(c, E, 'Peak', gx(E, lp) + 9, gy(E, 1) - 2, { c: '#e9eef6' });
      K.txt(c, E, 'T = ' + (Math.round(T / 100) * 100).toLocaleString('fr-CA') + ' K', W - 12, 10, { a: 'right', b: 'top' });
      K.txt(c, E, 'Peak at ' + Math.round(lp) + ' nm', W - 12, 10 + (nar ? 21 : 23), { a: 'right', b: 'top', c: '#b9c6da' });
    },
  });
}
