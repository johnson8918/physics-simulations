/* sph4u-09-what-stays (puzzle of the day) */
/* SPH4U Ch 9: light goes from air into glass (n = 1.50). Its frequency stays the same; its speed and wavelength drop by 1.50.
   Real numbers shown: λ = 600 nm in air, 600 / 1.50 = 400 nm in glass; v = 3.00 × 10⁸ m/s and 2.00 × 10⁸ m/s; f = v/λ = 5.0 × 10¹⁴ Hz in both.
   Picture: λ = 1.2 units in air and 0.8 in glass, f = 0.5 crest per second of puzzle time, so v = 0.6 and 0.4 units/s. The two counting gates
   (x = 2.4 in air, x = 6.333 in glass) sit at the same phase of the wave, so crests pass them at the same moments: 3 crests each in 6 s. */
{
  const XG = 4.6, LA = 1.2, LG = 0.8, F = 0.5, A = 0.62, WY = 0.3, X0 = 0.7, GA = 2.4, GG = XG + (2 + 1 / 6) * LG, T = 6;
  const ph = x => (x < XG ? x / LA : XG / LA + (x - XG) / LG);
  const laser = (c, E, x, y) => window.PotdArt.laser(c, x, y, E.nar ? 42 : 52, 0, { col: '#ffd60a' }); /* PotdArt's laser box, its aperture at (x, y) */
  const cross = (x, tau) => Math.floor(F * tau - ph(x) + 0.25);
  Potd.add({
    id: 'sph4u-09-what-stays', course: 'SPH4U', ch: 9, diff: 3, title: 'What stays the same in glass',
    q: 'As the light enters the glass, what stays the same?', lede: 'A light wave passes from air into glass. Two gates count the crests that go by.',
    picks: [{ a: 'V', label: 'Speed' }, { a: 'L', label: 'Wavelength' }, { a: 'F', label: 'Frequency' }], right: 'F',
    ok: 'Right! The frequency stays the same.', no: 'Not quite. The frequency stays the same.',
    mis: 'The source sets the frequency, not the material.', why: 'Every crest that reaches the glass goes in, so crests pass both gates at the same rate. The wave slows, so its crests bunch up.',
    aria: 'A laser on the left sends a light wave, drawn as a wavy line, to the right. Halfway across it enters a glass block. A dashed gate stands across the wave in the air and another in the glass, each with a crest counter at zero.',
    view: { x: [-0.4, 10], y: [-2.3, 2.5], nar: { x: [-0.4, 8.0], y: [-2.3, 2.5] } }, T, rate: 0.8, note: '',
    still(c, E) {
      const K = E.K, { W, H, X, Y } = E;
      K.lab(c, E);
      c.fillStyle = 'rgba(150,205,255,.15)'; c.fillRect(X(XG), -2, W - X(XG) + 4, H + 4); K.line(c, [[X(XG), -2], [X(XG), H + 2]], '#cfe6ff', 2);
      K.txt(c, E, 'Air', X(XG) - 10, Y(2.1), { a: 'right' }); K.txt(c, E, 'Glass', X(XG) + 10, Y(2.1));
    },
    frame(c, E, S) {
      const K = E.K, { X, Y, k, nar, W } = E, going = S.st !== 'ask';
      if (S.st === 'ask') this._tau = S.now * 0.4; const tau0 = this._tau || 0, tau = tau0 + (going ? S.t : 0);
      const xr = (W + 4 - E.X(0)) / k, pts = []; for (let x = X0; x <= xr; x += 0.02) pts.push([X(x), Y(WY + A * Math.sin(2 * Math.PI * (ph(x) - F * tau)))]);
      /* the gates, then the wave over them */
      for (const g of [GA, GG]) { K.line(c, [[X(g), Y(WY + A + 0.12)], [X(g), Y(WY - A - 0.3)]], 'rgba(255,255,255,.55)', 1.5, [5, 5]); }
      K.line(c, pts, K.INK, 5.2); K.line(c, pts, '#ffd60a', 3);
      laser(c, E, X(X0), Y(WY));
      for (const [i, g] of [GA, GG].entries()) {
        const n = going ? cross(g, tau) - cross(g, tau0) : 0, f = F * tau - ph(g) + 0.25, flash = going && f - Math.floor(f) < 0.12 && S.t > 0.1;
        K.disc(c, X(g), Y(WY + A * Math.sin(2 * Math.PI * (ph(g) - F * tau))), nar ? 4.5 : 5.5, flash ? '#ffffff' : '#22b8f0', K.INK, 1.4);
        K.txt(c, E, 'Crests: ' + n, X(g), Y(WY - A - 0.65), { a: 'center', c: flash ? '#ffffff' : '#9fe0ff' });
      }
      /* at the end: one wavelength and the speed on each side */
      if (S.after >= 0) { c.globalAlpha = K.clamp(S.after * 2, 0, 1); const yy = Y(WY + A + 0.42), fs = nar ? 13 : 15;
        /* crest positions: phase - F tau = 0.25 + whole number */
        const crestA = []; for (let x = X0 + 0.3; x < XG - 0.1; x += 0.005) { const q = ph(x) - F * tau - 0.25, q2 = ph(x + 0.005) - F * tau - 0.25; if (Math.floor(q) !== Math.floor(q2)) crestA.push(x); }
        const crestG = []; for (let x = XG + 0.1; x < xr - 0.2; x += 0.005) { const q = ph(x) - F * tau - 0.25, q2 = ph(x + 0.005) - F * tau - 0.25; if (Math.floor(q) !== Math.floor(q2)) crestG.push(x); }
        const br = (a, b, s0) => { if (a == null || b == null) return; const l = X(a), q = X(b); K.line(c, [[l, yy], [q, yy]], '#fff', 1.8); K.line(c, [[l, yy - 5], [l, yy + 5]], '#fff', 1.8); K.line(c, [[q, yy - 5], [q, yy + 5]], '#fff', 1.8); K.txt(c, E, s0, (l + q) / 2, yy - (nar ? 13 : 15), { a: 'center', s: fs }); };
        const ia = Math.max(0, crestA.length - 3); br(crestA[ia], crestA[ia + 1], 'λ = 600 nm'); br(crestG[1], crestG[2], 'λ = 400 nm');
        K.txt(c, E, 'v = 3.00 × 10⁸ m/s', X(XG) - 10, Y(-1.85), { a: 'right', s: fs }); K.txt(c, E, 'v = 2.00 × 10⁸ m/s', X(XG) + 10, Y(-1.85), { s: fs });
        c.globalAlpha = 1; }
    },
  });
}
