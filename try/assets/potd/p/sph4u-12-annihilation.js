/* sph4u-12-annihilation (puzzle of the day) */
/* SPH4U Ch 12: an electron and a positron, moving slowly, meet and annihilate. Their total momentum is about zero, so the energy
   leaves as two gamma photons going in opposite directions. Each photon: E = mc² = 0.511 MeV (the electron's rest energy), 1.022 MeV in all;
   their momenta are equal and opposite and add to zero. One photon alone could not carry zero momentum, so it can't be one.
   The photons fly off along a line at 30° (any direction is possible; they are always back to back). Slowed down a great deal. */
{
  const TM = 1.4, TT = 3.3, XC = 8, YC = 5.3, D0 = 4.4, VG = 2.3, ANG = 30 * Math.PI / 180;
  const CY = '#22b8f0', YEL = '#ffd60a', GAM = '#d9c7ff';
  const sign = (c, x, y, r, s) => { c.strokeStyle = '#0f1520'; c.lineWidth = Math.max(2, r * 0.26); c.lineCap = 'butt'; c.beginPath(); c.moveTo(x - r * 0.5, y); c.lineTo(x + r * 0.5, y); if (s > 0) { c.moveTo(x, y - r * 0.5); c.lineTo(x, y + r * 0.5); } c.stroke(); c.lineCap = 'round'; };
  /* a gamma photon: a short-wavelength packet along unit direction (ux, uy) with its front at pixel (x, y) */
  function packet(c, E, x, y, ux, uy, ph) { const K = E.K, L = E.nar ? 40 : 56, A = E.nar ? 4 : 5.5, lam = E.nar ? 6.5 : 8, pts = []; for (let u = 0; u <= L; u += 1) { const env = Math.sin(Math.PI * u / L), w = A * env * Math.sin(2 * Math.PI * u / lam + ph), s = u - L; pts.push([x + ux * s - uy * w, y + uy * s + ux * w]); } K.line(c, pts, K.INK, E.nar ? 4.4 : 5); K.line(c, pts, GAM, E.nar ? 2.2 : 2.6); }
  Potd.add({
    id: 'sph4u-12-annihilation', course: 'SPH4U', ch: 12, diff: 3, title: 'Electron meets positron',
    q: 'An electron meets a positron. What comes out?', lede: 'An electron and its antiparticle, a positron, drift slowly toward each other.',
    picks: [{ a: 'T', label: 'Two photons' }, { a: 'O', label: 'One photon' }, { a: 'N', label: 'Nothing at all' }], right: 'T',
    ok: 'Right! Two gamma photons, going opposite ways.', no: 'Not quite. Two gamma photons, going opposite ways.',
    mis: 'Annihilation doesn’t make matter vanish into nothing.', why: 'Their mass becomes energy, 2 × 0.511 MeV, carried by two photons that fly apart in opposite directions so momentum stays zero.',
    aria: 'An electron on the left and a positron on the right drift slowly toward each other along a line.',
    view: { x: [0, 16], y: [0, 10.4] }, T: TT, rate: 0.7, hold: 1.4, note: '', slow: 'Slow motion',
    still(c, E) { E.K.lab(c, E); },
    frame(c, E, S) {
      const K = E.K, { X, Y, k, nar, W } = E, t = S.st === 'ask' ? 0 : S.t, r = E.r, fs = nar ? 13 : 15;
      if (t < TM) {
        const d = D0 * (1 - t / TM), xe = X(XC - d) - (t > 0 ? 0 : 0), xp = X(XC + d), y = Y(YC), aL = nar ? 22 : 30;
        K.line(c, [[xe + r + 4, y], [xp - r - 4, y]], 'rgba(255,255,255,.16)', 1.2, [4, 7]);
        /* each arrow sits over its own particle and never reaches past the middle, and the two names are pushed apart, so nothing crosses as they meet */
        const mid = (xe + xp) / 2, ay = y - r - 10, ae = Math.max(xe + r + 3, xe - aL / 2), ap = Math.min(xp - r - 3, xp + aL / 2), be = Math.min(ae + aL, mid - 3), bp = Math.max(ap - aL, mid + 3);
        if (be - ae > 8) K.arrow(c, ae, ay, be, ay, '#3ddc84', nar ? 2.5 : 3); if (ap - bp > 8) K.arrow(c, ap, ay, bp, ay, '#3ddc84', nar ? 2.5 : 3);
        K.disc(c, xe, y, r, CY, '#fff', Math.max(1.6, r * 0.18)); sign(c, xe, y, r, -1); K.disc(c, xp, y, r, YEL, '#fff', Math.max(1.6, r * 0.18)); sign(c, xp, y, r, 1);
        c.font = `700 ${fs}px "Hanken Grotesk",system-ui`; const we = c.measureText('Electron').width / 2, wp = c.measureText('Positron').width / 2;
        K.txt(c, E, 'Electron', Math.min(xe, mid - we - 4), y + r + 8, { a: 'center', b: 'top', c: '#8fdcff' }); K.txt(c, E, 'Positron', Math.max(xp, mid + wp + 4), y + r + 8, { a: 'center', b: 'top', c: '#ffe680' });
      } else {
        const e = t - TM, x0 = X(XC), y0 = Y(YC);
        /* the flash where they met: rings spreading and fading */
        for (let i = 0; i < 2; i++) { const p = K.clamp((e - i * 0.12) / 0.7, 0, 1); if (p <= 0 || p >= 1) continue; c.save(); c.globalAlpha = 1 - p; c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.arc(x0, y0, r * 0.6 + p * 2.2 * k, 0, K.TAU); c.stroke(); c.restore(); }
        K.disc(c, x0, y0, 3, 'rgba(255,255,255,.7)');
        /* the two photons, back to back */
        const s = VG * e * k, ux = Math.cos(ANG), uy = -Math.sin(ANG);
        K.line(c, [[x0 - ux * s, y0 - uy * s], [x0 + ux * s, y0 + uy * s]], 'rgba(217,199,255,.25)', 1.3, [4, 6]);
        for (const g of [1, -1]) { const fx = x0 + g * ux * s, fy = y0 + g * uy * s; if (s > 8) packet(c, E, fx, fy, g * ux, g * uy, -e * 25);
          if (e > 0.5) { const m = nar ? 20 : 28, n = nar ? 25 : 34, lx = fx - g * ux * m + g * uy * n, ly = fy - g * uy * m - g * ux * n; K.txt(c, E, 'γ, 0.511 MeV', lx, ly, { a: 'center', c: '#e6dcff' }); } }
        if (e > 0.5) { K.txt(c, E, 'Total momentum: 0', W - 12, 10, { a: 'right', b: 'top' }); K.txt(c, E, 'Energy out: 2 × 0.511 MeV', W - 12, 10 + fs + 8, { a: 'right', b: 'top', c: '#b9c6da' }); }
      }
    },
  });
}
