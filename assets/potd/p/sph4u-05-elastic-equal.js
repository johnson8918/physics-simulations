/* sph4u-05-elastic-equal (puzzle of the day) */
/* SPH4U Ch 5: cart A (0.50 kg) at 0.80 m/s runs into cart B (0.50 kg) at rest. A spring bumper makes the collision elastic.
   Numbers: the bumper is a spring; the contact is half a cycle of the two-cart oscillation, τ = 0.10 s (ω = π/τ, k = μω² = 0.25 × 31.4² = 247 N/m),
   max squeeze v/ω = 2.5 cm. During contact vA = v(1 + cos ωs)/2 and vB = v(1 − cos ωs)/2, so momentum stays 0.40 kg·m/s and after the
   contact A has 0 and B has 0.80 m/s, with the same Ek (0.16 J). Dots on the track mark each cart's centre every 0.25 s. */
{
  const V = 0.8, TAU = 0.1, W0 = Math.PI / TAU, XA = 0.3, XB = 1.25, CL = 0.4, CH = 0.13, TY = 0.07, BL = 0.12, CY = '#22b8f0', YE = '#ffd60a';
  const TC = ((XB - CL / 2) - (XA + CL / 2 + BL)) / V, AFTER = 1.0;
  const pos = t => { if (t <= TC) return [XA + V * t, XB, V, 0]; const s = Math.min(t - TC, TAU), g = t - TC - s, xa = XA + V * TC;
    return [xa + V / 2 * (s + Math.sin(W0 * s) / W0), XB + V / 2 * (s - Math.sin(W0 * s) / W0) + V * g, s < TAU ? V * (1 + Math.cos(W0 * s)) / 2 : 0, s < TAU ? V * (1 - Math.cos(W0 * s)) / 2 : V]; };
  /* the demos' lab cart (carts.js, through PotdArt), 0.85 of the cart's length for the body so its plunger and hook fit inside the 0.40 m.
     B is mirrored so its hook faces A; A's own front hook sits under its spring bumper */
  const A = window.PotdArt;
  function cart(c, E, xc, col, lab, flip) { const { X, Y, k } = E, L = CL * k, w = L * 0.85, h = Math.min(CH * k, w * 0.3), cx = X(xc) + (flip ? 0.1 : -0.075) * L, y = Y(TY);
    c.save(); if (flip) { c.translate(cx, 0); c.scale(-1, 1); c.translate(-cx, 0); } const d = A.cart(c, cx, y, w, { h, col }); c.restore();
    c.fillStyle = A.INK; c.font = `900 ${Math.max(12, Math.min(16, h * 0.5))}px "Hanken Grotesk",system-ui`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(lab, cx, d.deck + h * 0.36); return d.deck - 4; }
  Potd.add({
    id: 'sph4u-05-elastic-equal', course: 'SPH4U', ch: 5, diff: 3, title: 'Equal carts, elastic hit',
    q: 'What happens after they collide?', lede: 'Cart A rolls into cart B, which has the same mass and is at rest. The spring bumper makes the collision elastic.',
    picks: [{ a: 'R', label: 'Both roll on' }, { a: 'K', label: 'A bounces back' }, { a: 'S', label: 'A stops' }], right: 'S',
    ok: 'Right! A stops and B moves off at A’s speed.', no: 'Not quite. A stops and B moves off at A’s speed.',
    mis: 'Equal masses swap velocities in an elastic hit.', why: 'Only A stopping and B taking all 0.80 m/s keeps both the total momentum and the total kinetic energy the same.',
    aria: 'On an air track on a lab bench, cyan cart A with a spring bumper rolls right at 0.80 m/s toward yellow cart B, which sits still.',
    view: { x: [-0.05, 2.45], y: [-0.22, 0.6], nar: { x: [-0.05, 2.45], y: [-0.26, 0.82] } }, T: TC + TAU + AFTER, rate: 0.5, hold: 1.5, note: 'No friction',
    still(c, E) { const K = E.K, { X, Y, k } = E; K.lab(c, E); A.table(c, -4, E.W + 4, Y(0), Math.max(11, k * 0.035), E.H + 12, [14, E.W - 28], 13, 6); A.airTrack(c, X(0), X(2.4), Y(TY), (Y(0) - Y(TY) - 4) / 9); },
    frame(c, E, S) {
      const K = E.K, { X, Y, k, nar, W } = E, t = S.st === 'ask' ? 0 : S.t, [xa, xb, va, vb] = pos(t), ym = Y(TY / 2);
      /* dots on the track's side every 0.25 s */
      if (S.st !== 'ask') for (let s = 0.25; s <= t + 1e-6; s += 0.25) { const p = pos(s); K.disc(c, X(p[0]), ym, 3.2, CY, K.INK, 1); K.disc(c, X(p[1]), ym, 3.2, YE, K.INK, 1); }
      /* A's spring bumper: a short coil ending in a plate, squeezed while the carts touch */
      const fa = X(xa + CL / 2), fb = X(xb - CL / 2), len = Math.min(BL * k, fb - fa), yc = Y(TY) - CH * k * 0.5, ph = CH * k * 0.34;
      A.spring(c, fa - 2, yc, fa + len - 3, yc, { r: Math.max(3.5, CH * k * 0.16), w: 1.6, n: 5 }); A.rbox(c, fa + len - 4, yc - ph, 4, 2 * ph, 1.2, '#8b9ab3', A.EDGE, 1);
      const tb = cart(c, E, xb, YE, 'B', true), ta = cart(c, E, xa, CY, 'A');
      /* velocity arrows, to scale, with their size */
      const u = (nar ? 50 : 70) / V, ay = Math.min(ta, tb) - (nar ? 11 : 14), o = { a: 'center', s: nar ? 13 : 14 };
      for (const [x, v] of [[xa, va], [xb, vb]]) if (v > 0.06) { K.arrow(c, X(x) - v * u / 2, ay, X(x) + v * u / 2, ay); if (v > 0.79 || S.st === 'ask') K.txt(c, E, '0.80 m/s', X(x), ay - (nar ? 15 : 17), o); }
      if (S.st === 'done' || (S.st === 'play' && t > TC + TAU + 0.15)) K.txt(c, E, 'at rest', X(xa), ay - (nar ? 15 : 17), o);
      const g = nar ? 18 : 21; K.txt(c, E, 'A: ' + va.toFixed(2) + ' m/s', W - 12, 10, { a: 'right', b: 'top', c: CY }); K.txt(c, E, 'B: ' + vb.toFixed(2) + ' m/s', W - 12, 10 + g, { a: 'right', b: 'top', c: YE });
    },
  });
}
