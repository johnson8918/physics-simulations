/* sph4u-12-red-violet-photon (puzzle of the day) */
/* SPH4U Ch 12: one red photon (650 nm) and one violet photon (400 nm). E = hf = hc/λ.
   Red: f = 3.00 × 10⁸ / 650 × 10⁻⁹ = 4.6 × 10¹⁴ Hz, E = 1240 eV·nm / 650 nm = 1.91 eV.
   Violet: f = 3.00 × 10⁸ / 400 × 10⁻⁹ = 7.5 × 10¹⁴ Hz, E = 1240 / 400 = 3.10 eV.
   Both travel at c and reach their meters together. Drawn wavelengths keep the real ratio, 650 : 400 = 1.63 : 1. */
{
  const RED = '#ff5a4e', VIO = '#9b6bff', LANES = [{ y: 7.0, col: RED, lam: 650, e: 1.91, f: '4.6', name: 'Red, 650 nm', a: 'R' }, { y: 3.4, col: VIO, lam: 400, e: 3.10, f: '7.5', name: 'Violet, 400 nm', a: 'V' }];
  const XL = 1.3, XD = 10.6, TA = 1.3, TT = 2.4, EMAX = 3.5;
  /* a photon: a wave packet along x with its front at pixel x0; lam in pixels */
  function packet(c, E, x0, y, lam, col, ph) { const K = E.K, L = E.nar ? 54 : 84, A = E.nar ? 6 : 8.5, pts = []; for (let u = 0; u <= L; u += 1) { const env = Math.sin(Math.PI * u / L), w = A * env * Math.sin(2 * Math.PI * u / lam + ph); pts.push([x0 - L + u, y - w]); } K.line(c, pts, K.INK, E.nar ? 4.6 : 5.4); K.line(c, pts, col, E.nar ? 2.4 : 2.8); return L; }
  Potd.add({
    id: 'sph4u-12-red-violet-photon', course: 'SPH4U', ch: 12, diff: 1, title: 'Red or violet photon',
    q: 'Which photon carries more energy?', lede: 'One red photon and one violet photon fly toward identical energy meters.',
    picks: [{ a: 'R', label: 'Red', dot: RED }, { a: 'S', label: 'Same energy' }, { a: 'V', label: 'Violet', dot: VIO }], right: 'V',
    ok: 'Right! The violet photon has more energy.', no: 'Not quite. The violet photon has more energy.',
    mis: 'A longer wave doesn’t carry more energy.', why: 'E = hf, and violet light has the higher frequency (7.5 × 10¹⁴ Hz against 4.6 × 10¹⁴ Hz), so its photon has 3.10 eV, not 1.91 eV.',
    aria: 'Two lanes: a red photon with a long wavelength on top and a violet photon with a short wavelength below, each heading right toward an identical energy meter that reads 0 eV.',
    view: { x: [0, 16], y: [0, 10.4] }, T: TT, rate: 0.75, hold: 1.4, note: '', slow: 'Slow motion',
    still(c, E) {
      const K = E.K, { X, Y, k, nar } = E; K.lab(c, E);
      for (const L of LANES) { const s = Math.max(nar ? 14 : 0, 0.7 * k);
        window.PotdArt.laser(c, X(XL) + s * 0.4 + 5, Y(L.y), s * 1.4 + 5, 0, { col: L.col }); /* PotdArt's laser box */
        K.txt(c, E, L.name, X(XL) - s, Y(L.y) - s * 0.7 - 8, { b: 'bottom', c: '#b9c6da', w: 600 });
        K.line(c, [[X(XL) + s * 0.4 + 8, Y(L.y)], [X(XD), Y(L.y)]], 'rgba(255,255,255,.14)', 1.2, [4, 7]);
        /* the detector at the lane's end */
        { const A = window.PotdArt, l = X(XD), t = Y(L.y) - s * 0.8, w = s * 0.9, h = s * 1.6; /* a photodetector: a dark case with a light strip and a glass window facing the light */
          A.rbox(c, l, t, w, h, 3, '#2c3950', A.EDGE, 1.5); c.fillStyle = '#4a5d7e'; c.fillRect(l + 2, t + 2, w - 4, 1.8); c.fillStyle = '#243049'; c.fillRect(l + 2, t + h * 0.72, w - 4, h * 0.22);
          A.rbox(c, l - 3, Y(L.y) - s * 0.36, 6, s * 0.72, 2, '#8b9ab3', A.EDGE, 1); c.fillStyle = '#cfe6ff'; c.fillRect(l - 2, Y(L.y) - s * 0.28, 2, s * 0.56); } }
    },
    frame(c, E, S) {
      const K = E.K, { X, Y, k, nar, W } = E, t = S.st === 'ask' ? 0 : S.t, s = Math.max(nar ? 14 : 0, 0.7 * k), x0 = X(XL) + s * 0.4 + 8;
      const scale = nar ? 0.045 : 0.07, mx0 = X(XD) + s * 0.9 + (nar ? 10 : 16), mx1 = W - 14, h = nar ? 10 : 13;
      for (const L of LANES) {
        const front = t < TA ? x0 + (nar ? 54 : 84) + (X(XD) - 4 - x0 - (nar ? 54 : 84)) * (t / TA) : null;
        if (front == null) { c.save(); c.globalAlpha = 0.35; packet(c, E, (x0 + X(XD)) / 2 + (nar ? 27 : 42), Y(L.y), L.lam * scale, L.col, 0); c.restore(); }
        if (front != null) { c.save(); c.beginPath(); c.rect(0, 0, X(XD) - 2, E.H); c.clip(); packet(c, E, front, Y(L.y), L.lam * scale, L.col, -t * 30 + (S.st === 'ask' ? S.now * 3 : 0)); c.restore(); }
        /* the meter: fills once the photon is absorbed */
        const f = t < TA ? 0 : Math.min(1, (t - TA) / 0.6), e = L.e * f;
        K.txt(c, E, 'Energy', mx0, Y(L.y) - h / 2 - 5, { b: 'bottom', c: '#b9c6da', w: 600, s: nar ? 12 : 14 });
        K.box(c, mx0, Y(L.y) - h / 2, mx1 - mx0, h, '#16213a', K.EDGE, 1.2); if (e > 0) K.box(c, mx0, Y(L.y) - h / 2, (mx1 - mx0) * e / EMAX, h, L.col, null); c.strokeStyle = K.EDGE; c.lineWidth = 1.2; c.strokeRect(mx0, Y(L.y) - h / 2, mx1 - mx0, h);
        K.txt(c, E, e.toFixed(2) + ' eV', mx0, Y(L.y) + h / 2 + 5, { b: 'top', w: 800, c: L.col === RED ? '#ff9a90' : '#c7b0ff' });
        if (f >= 1) K.txt(c, E, 'f = ' + L.f + ' × 10¹⁴ Hz', x0, Y(L.y) + s * 0.7 + 8, { b: 'top', c: '#b9c6da', w: 600, s: nar ? 12 : 14 });
      }
      if (t >= TA) K.txt(c, E, 'E = hf', W - 12, 10, { a: 'right', b: 'top' });
    },
    hit(x, y, E) { const { X, Y, k } = E; if (x > X(XD)) return null; for (const L of LANES) if (Math.abs(y - Y(L.y)) < Math.max(22, 0.9 * k)) return L.a; return null; },
  });
}
