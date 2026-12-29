/* sph4u-05-stick-ke (puzzle of the day) */
/* SPH4U Ch 5: cart A (1.0 kg) at 1.2 m/s runs into cart B (1.0 kg) at rest. Velcro pads make them stick together.
   Numbers: Σp = 1.0 × 1.2 = 1.2 kg·m/s before and after, so they move off together at 1.2 / 2.0 = 0.60 m/s.
   Ek before = ½(1.0)(1.2²) = 0.72 J; after = ½(2.0)(0.60²) = 0.36 J; the other 0.36 J becomes thermal energy and sound in the pads.
   The pads squash over τ = 0.05 s: vA = 0.60 + 0.60q, vB = 0.60 − 0.60q with q = (1 + cos(πs/τ))/2, so Σp stays 1.2 the whole time
   and Ek = ½(vA² + vB²) falls smoothly from 0.72 J to 0.36 J. */
{
  const V = 1.2, VF = 0.6, TAU = 0.05, XA = 0.3, XB = 1.25, CL = 0.4, CH = 0.13, TY = 0.07, PD = 0.04, EK0 = 0.72, CY = '#22b8f0', YE = '#ffd60a';
  const TC = ((XB - CL / 2 - PD) - (XA + CL / 2 + PD)) / V, AFTER = 1.0;
  const pos = t => { if (t <= TC) return [XA + V * t, XB, V, 0]; const s = Math.min(t - TC, TAU), g = t - TC - s, I = (s + TAU / Math.PI * Math.sin(Math.PI * s / TAU)) / 2, q = s < TAU ? (1 + Math.cos(Math.PI * s / TAU)) / 2 : 0, xa = XA + V * TC;
    return [xa + VF * s + VF * I + VF * g, XB + VF * s - VF * I + VF * g, VF + VF * q, VF - VF * q]; };
  const K = Potd.kit;
  /* words with a subscript, like E with k, centred on x */
  const sub = (c, E, m, s, x, y, o = {}) => { const fs = o.s || (E.nar ? 13 : 15), f2 = Math.max(12, Math.round(fs * 0.8)), wd = (z, q) => (c.font = `800 ${z}px "Hanken Grotesk",system-ui`, c.measureText(q).width), w1 = wd(fs, m), w2 = s ? wd(f2, s) + 1 : 0, l = x - (w1 + w2) / 2; K.txt(c, E, m, l, y, { s: fs, w: 800, c: o.c }); if (s) K.txt(c, E, s, l + w1 + 1, y + fs * 0.34, { s: f2, w: 800, c: o.c }); };
  /* the demos' lab cart (carts.js, through PotdArt), 0.85 of the cart's length so its hook fits inside the 0.40 m, under the velcro pad; B is mirrored to face A */
  const A = window.PotdArt, CHH = E => Math.min(CH * E.k, CL * E.k * 0.255);
  function cart(c, E, xc, col, lab, flip) { const { X, Y, k } = E, L = CL * k, w = L * 0.85, h = CHH(E), cx = X(xc), y = Y(TY);
    c.save(); if (flip) { c.translate(cx, 0); c.scale(-1, 1); c.translate(-cx, 0); } const d = A.cart(c, cx, y, w, { h, col }); c.restore();
    c.fillStyle = A.INK; c.font = `900 ${Math.max(12, Math.min(16, h * 0.5))}px "Hanken Grotesk",system-ui`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(lab, cx, d.deck + h * 0.36); return d.deck - 4; }
  Potd.add({
    id: 'sph4u-05-stick-ke', course: 'SPH4U', ch: 5, diff: 2, title: 'Carts that stick together',
    q: 'Is kinetic energy kept when they stick?', lede: 'Cart A rolls into cart B, which has the same mass and is at rest. Velcro pads make them stick together.',
    picks: [{ a: 'S', label: 'Some is lost' }, { a: 'K', label: 'All is kept' }, { a: 'A', label: 'All is lost' }], right: 'S',
    ok: 'Right! Half the kinetic energy is lost.', no: 'Not quite. Half the kinetic energy is lost.',
    mis: 'Momentum is kept, but kinetic energy is not.', why: 'Sticking makes the pads squash and warm up. Σp stays 1.2 kg·m/s, but only 0.36 J of the 0.72 J of Ek is left.',
    aria: 'On a track on a lab bench, cyan cart A with a velcro pad rolls right toward yellow cart B, which has a velcro pad facing it. A bar chart at the top right shows A’s kinetic energy.',
    view: { x: [-0.05, 2.45], y: [-0.22, 1.18], nar: { x: [-0.05, 2.45], y: [-0.26, 1.42] } }, T: TC + TAU + AFTER, rate: 0.5, hold: 1.5, note: 'No friction',
    setup(E) { const { nar } = E; E.ch = { x: [nar ? 1.45 : 1.55, nar ? 2.0 : 2.05], w: nar ? 0.26 : 0.22, z: nar ? 0.74 : 0.62, h: nar ? 0.5 : 0.42 }; },
    still(c, E) { const { X, Y, k } = E; K.lab(c, E); A.table(c, -4, E.W + 4, Y(0), Math.max(11, k * 0.035), E.H + 12, [14, E.W - 28], 13, 6); A.airTrack(c, X(0), X(2.4), Y(TY), (Y(0) - Y(TY) - 4) / 9); },
    frame(c, E, S) {
      const { X, Y, k, nar, W } = E, t = S.st === 'ask' ? 0 : S.t, [xa, xb, va, vb] = pos(t), ym = Y(TY / 2);
      if (S.st !== 'ask') for (let s = 0.25; s <= t + 1e-6; s += 0.25) { const p = pos(s); K.disc(c, X(p[0]), ym, 3.2, CY, K.INK, 1); K.disc(c, X(p[1]), ym, 3.2, YE, K.INK, 1); }
      const ta = cart(c, E, xa, CY, 'A'), tb = cart(c, E, xb, YE, 'B', true);
      /* the velcro pads: dark fuzz that squashes as the carts press together */
      const yc = Y(TY) - CHH(E) * 0.55, gap = X(xb - CL / 2) - X(xa + CL / 2), pw = Math.min(PD * k, gap / 2), ph = CHH(E) * 0.78;
      for (const [x0, d] of [[X(xa + CL / 2), 1], [X(xb - CL / 2), -1]]) { const l = d > 0 ? x0 : x0 - pw;
        A.rbox(c, d > 0 ? x0 - 3 : x0, yc - ph / 2 - 1, 3, ph + 2, 1, '#8b9ab3', A.INK, 1); /* the backing plate */
        A.rbox(c, l, yc - ph / 2, pw, ph, 1.5, '#2a3446', A.INK, 1); c.save(); c.beginPath(); c.rect(l, yc - ph / 2, pw, ph); c.clip();
        c.strokeStyle = '#6b7894'; c.lineWidth = 1; c.beginPath(); for (let j = 0; j < 9; j++) { const yy = yc - ph / 2 + ph * (j + 0.5) / 9, q = l + pw * (j % 2 ? 0.25 : 0.55); c.moveTo(q, yy); c.arc(q, yy, 1.4, Math.PI, 1.9 * Math.PI); c.moveTo(q + pw * 0.35, yy + 1); c.arc(q + pw * 0.35, yy + 1, 1.2, 0.1, 1.2 * Math.PI); } c.stroke(); c.restore(); }
      const u = (nar ? 44 : 60) / V, ay = Math.min(ta, tb) - (nar ? 11 : 14);
      for (const [x, v] of [[xa, va], [xb, vb]]) if (v > 0.06) K.arrow(c, X(x) - v * u / 2, ay, X(x) + v * u / 2, ay);
      /* the energy bars: Ek, and what went to heat and sound; a dashed mark keeps Ek's starting height */
      const C = E.ch, ek = (va * va + vb * vb) / 2, bw = C.w * k, z = Y(C.z), s = C.h * k / EK0, o = { a: 'center', s: nar ? 13 : 14 };
      [[ek, '#46e08a'], [EK0 - ek, '#ff9f43']].forEach(([v, col], i) => { const x = X(C.x[i]) - bw / 2; if (v * s > 0.6) K.box(c, x, z - v * s, bw, v * s, col, K.INK, 1.2); K.txt(c, E, v.toFixed(2) + ' J', x + bw / 2, z - v * s - (nar ? 11 : 12), o); });
      K.line(c, [[X(C.x[0]) - bw / 2 - 5, z - EK0 * s], [X(C.x[0]) + bw / 2 + 5, z - EK0 * s]], 'rgba(255,255,255,.6)', 1.4, [4, 3]);
      if (S.st !== 'ask') K.txt(c, E, 'before', X(C.x[0]) - bw / 2 - 10, z - EK0 * s, { a: 'right', s: nar ? 12 : 13, w: 600, c: '#aab6c8' });
      K.line(c, [[X(C.x[0]) - bw / 2 - 8, z], [X(C.x[1]) + bw / 2 + 8, z]], K.EDGE, 1.6);
      sub(c, E, 'E', 'k', X(C.x[0]), z + (nar ? 12 : 14)); K.txt(c, E, 'Heat,', X(C.x[1]), z + (nar ? 11 : 13), o); K.txt(c, E, 'sound', X(C.x[1]), z + (nar ? 25 : 29), o);
      K.txt(c, E, 'Σp = ' + (va + vb).toFixed(2) + ' kg·m/s', W - 12, 10, { a: 'right', b: 'top' });
    },
  });
}
