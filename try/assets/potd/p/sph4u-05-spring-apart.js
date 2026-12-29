/* sph4u-05-spring-apart (puzzle of the day) */
/* SPH4U Ch 5: a squeezed spring between a 2.0 kg cart and a 1.0 kg cart, held by a thread. The thread is cut and the spring pushes them apart.
   Numbers: Σp = 0 before, so after 2.0 vH = 1.0 vL. The spring gives 0.75 J: relative speed u = 1.5 m/s, so vH = 0.50 m/s left, vL = 1.00 m/s right.
   The push is a quarter cycle of the two-cart oscillation: reduced mass μ = 2/3 kg, τ = 0.15 s, ω = π/(2τ) = 10.5 /s, squeeze x0 = u/ω = 14.3 cm
   (k = μω² = 73 N/m, ½kx0² = ½μu² = 0.75 J = ½(2.0)(0.50²) + ½(1.0)(1.00²)).
   The gap grows as x0(1 − cos ωt); the light cart takes 2/3 of it and the heavy cart 1/3. Dots on the track every 0.25 s. */
{
  const U = 1.5, TAU = 0.15, W0 = Math.PI / (2 * TAU), X0 = U / W0, CL = 0.4, CH = 0.13, TY = 0.07, SC = 0.1, XH = -(CL / 2 + SC / 2), XL = CL / 2 + SC / 2, CY = '#22b8f0', YE = '#ffd60a';
  const gap = t => t < TAU ? X0 * (1 - Math.cos(W0 * t)) : X0 + U * (t - TAU), spd = t => t < TAU ? U * Math.sin(W0 * t) : U;
  const pos = t => { const e = gap(t), v = spd(t); return [XH - e / 3, XL + 2 * e / 3, v / 3, 2 * v / 3]; };
  const K = Potd.kit;
  /* the demos' lab cart (carts.js, through PotdArt) in each cart's colour, 0.85 of the cart's length so its plunger and hook fit inside the 0.40 m;
     each carries a steel mass block marked with the cart's mass (the heavy cart's block is the bigger one). The light cart is mirrored so its hook faces the spring */
  const A = window.PotdArt;
  function cart(c, E, xc, col, lab, heavy) { const { X, Y, k, nar } = E, L = CL * k, w = L * 0.85, h = Math.min(CH * k, w * 0.3), cx = X(xc), y = Y(TY);
    c.save(); if (!heavy) { c.translate(cx, 0); c.scale(-1, 1); c.translate(-cx, 0); } const d = A.cart(c, cx, y, w, { h, col }); c.restore();
    const bh = (heavy ? 0.85 : 0.55) * Math.max(nar ? 20 : 22, h * 1.15); A.block(c, cx, d.deck, w * (heavy || nar ? 0.8 : 0.72), bh, { col: '#c6d1e0', label: lab, ls: nar ? 12 : 13, lw: 1.5 }); return d.deck - bh; }
  Potd.add({
    id: 'sph4u-05-spring-apart', course: 'SPH4U', ch: 5, diff: 1, title: 'A spring pushes carts apart',
    q: 'Which cart moves faster?', lede: 'A squeezed spring sits between a 2.0 kg cart and a 1.0 kg cart, held by a thread. The thread is cut.',
    picks: [{ a: 'H', label: 'Heavy cart', dot: CY }, { a: 'L', label: 'Light cart', dot: YE }, { a: 'S', label: 'Same speed' }], right: 'L',
    ok: 'Right! The light cart moves twice as fast.', no: 'Not quite. The light cart moves twice as fast.',
    mis: 'Equal momentum doesn’t mean equal speed.', why: 'Σp starts at zero, so the carts get equal and opposite momentum. Half the mass needs twice the speed.',
    aria: 'On a track on a lab bench, a cyan cart carrying a big block marked 2.0 kg and a yellow cart carrying a small block marked 1.0 kg sit face to face, with a squeezed spring between them held by a thread.',
    view: { x: [-1.02, 1.62], y: [-0.22, 0.66], nar: { x: [-1.02, 1.62], y: [-0.26, 0.86] } }, T: TAU + 0.9, rate: 0.5, hold: 1.5, note: 'No friction',
    still(c, E) { const { X, Y, k } = E; K.lab(c, E); A.table(c, -4, E.W + 4, Y(0), Math.max(11, k * 0.035), E.H + 12, [14, E.W - 28], 13, 6); A.airTrack(c, X(-1.0), X(1.6), Y(TY), (Y(0) - Y(TY) - 4) / 9); },
    frame(c, E, S) {
      const { X, Y, k, nar, W } = E, go = S.st !== 'ask', t = go ? S.t : 0, [xh, xl, vh, vl] = pos(t), ym = Y(TY / 2), yc = Y(TY) - Math.min(CH * k, CL * k * 0.255) * 0.55;
      if (go) for (let s = 0.25; s <= t + 1e-6; s += 0.25) { const p = pos(s); K.disc(c, X(p[0]), ym, 3.2, CY, K.INK, 1); K.disc(c, X(p[1]), ym, 3.2, YE, K.INK, 1); }
      /* the spring, fixed to the heavy cart, at its squeezed length or longer until it is back to its own length */
      const fa = X(xh + CL / 2), len = Math.min(gap(t), X0) * k + SC * k, ph = CH * k * 0.34;
      A.spring(c, fa - 0.08 * CL * k, yc, fa + len - 3, yc, { r: Math.max(3.5, CH * k * 0.2), w: 1.6, n: 8 }); A.rbox(c, fa + len - 4, yc - ph, 4, 2 * ph, 1.2, '#8b9ab3', A.EDGE, 1);
      const th = cart(c, E, xh, CY, '2.0 kg', true), tl = cart(c, E, xl, YE, '1.0 kg');
      /* the thread over the spring: tight before, two loose ends once it is cut */
      const ty = Y(TY) - Math.min(CH * k, CL * k * 0.255) - 4, a = X(xh + CL / 2) - 4, b = X(xl - CL / 2) + 4;
      if (!go) K.line(c, [[a, ty + 5], [a, ty], [b, ty], [b, ty + 5]], '#e9eef6', 1.4);
      else if (t < 0.6) { const d = Math.min(1, t / 0.2) * 7; K.line(c, [[a, ty + 5], [a, ty], [a + 9, ty + d]], '#e9eef6', 1.4); K.line(c, [[X(xl - CL / 2) + 4, ty + 5], [X(xl - CL / 2) + 4, ty], [X(xl - CL / 2) - 5, ty + d]], '#e9eef6', 1.4); }
      /* velocity arrows, to scale, with their size once the push is over */
      if (go) { const u = (nar ? 44 : 60), o = { a: 'center', s: nar ? 13 : 14 }, ah = th - (nar ? 11 : 13), al = tl - (nar ? 11 : 13);
        if (vh > 0.03) K.arrow(c, X(xh) + vh * u / 2, ah, X(xh) - vh * u / 2, ah); if (vl > 0.03) K.arrow(c, X(xl) - vl * u / 2, al, X(xl) + vl * u / 2, al);
        if (t >= TAU) { K.txt(c, E, '0.50 m/s', X(xh), ah - (nar ? 15 : 17), o); K.txt(c, E, '1.00 m/s', X(xl), al - (nar ? 15 : 17), o); } }
      K.txt(c, E, 't = ' + t.toFixed(2) + ' s', W - 12, 10, { a: 'right', b: 'top' });
    },
    hit(x, y, E) { const { X, Y, k } = E; if (y < Y(TY) + 4 && y > Y(TY) - 0.35 * k) { if (Math.abs(x - X(XH)) < CL * k / 2 + 4) return 'H'; if (Math.abs(x - X(XL)) < CL * k / 2 + 4) return 'L'; } return null; },
  });
}
