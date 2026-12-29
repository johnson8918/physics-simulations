/* sph4u-05-bounce-stick (puzzle of the day) */
/* SPH4U Ch 5: two 0.50 kg balls hit a wall at 4.0 m/s. The yellow one bounces straight back at 4.0 m/s; the cyan one sticks.
   Numbers (right is positive): p before = 0.50 × 4.0 = 2.0 N·s for both. Bouncing: p after = −2.0, so the impulse from the wall is
   Δp = −2.0 − 2.0 = −4.0 N·s (4.0 N·s left). Sticking: p after = 0, so the impulse is 2.0 N·s left. Both reach the wall after 0.60 s;
   the bouncing ball takes 0.60 s to get back. The orange impulse arrows are drawn to the same scale (one 0.4 m per 2.0 N·s). */
{
  const V = 4, TC = 0.6, XW = 2.95, YS = [0.95, 0], OR = '#ff9f43', YE = '#ffd60a', CY = '#22b8f0';
  Potd.add({
    id: 'sph4u-05-bounce-stick', course: 'SPH4U', ch: 5, diff: 4, title: 'Bounce or stick',
    q: 'Which ball gets the bigger impulse?', lede: 'Two 0.50 kg balls hit a wall at 4.0 m/s. The yellow ball bounces straight back at 4.0 m/s. The cyan ball sticks.',
    picks: [{ a: 'B', label: 'Bouncing ball', dot: YE }, { a: 'K', label: 'Sticky ball', dot: CY }, { a: 'S', label: 'The same' }], right: 'B',
    ok: 'Right! The bouncing ball gets twice the impulse.', no: 'Not quite. The bouncing ball gets twice the impulse.',
    mis: 'Bouncing back takes more impulse than stopping.', why: 'Impulse is Δp. Stopping takes 2.0 N·s; the wall must also send the bouncing ball back, so 4.0 N·s.',
    aria: 'In a lab, a yellow ball on a top shelf and a cyan ball on the bench below both roll toward the same wall at the right.',
    view: { x: [0, 3.3], y: [-0.28, 1.75], nar: { x: [0, 3.3], y: [-0.3, 2.0] } }, T: 2 * TC, rate: 0.45, hold: 1.5, note: 'No friction',
    setup(E) { E.rr = E.r / E.k; E.x0 = XW - E.rr - V * TC; },
    still(c, E) {
      const K = E.K, { X, Y, k, W, H } = E, A = window.PotdArt, tb = Math.max(9, 0.06 * k); K.lab(c, E);
      /* the carts.js lab table for the bench, a smaller wooden table standing on it for the top shelf, and the things.js block wall */
      A.table(c, -4, X(XW) + 2, Y(0), Math.max(11, k * 0.07), H + 12, [14, X(XW) - 40], 13, 6);
      A.table(c, X(0.08), X(XW), Y(YS[0]), tb, Y(0), [X(0.1), X(2.55)], 8, 4);
      A.wall(c, X(XW), Y(1.62), Y(0) + 0.5, X(XW) + 0.18 * k, 0, false); A.seg(c, [[X(XW) + 0.18 * k, Y(1.62)], [X(XW) + 0.18 * k, Y(0)]], A.EDGE, 1.4, 'butt'); A.seg(c, [[X(XW), Y(1.62)], [X(XW) + 0.18 * k, Y(1.62)]], A.EDGE, 1.6, 'butt');
    },
    frame(c, E, S) {
      const K = E.K, { X, Y, r, rr, nar, k } = E, t = S.st === 'ask' ? 0 : S.t;
      const xs = [t < TC ? E.x0 + V * t : XW - rr - V * (t - TC), E.x0 + V * Math.min(t, TC)], vs = [t < TC ? V : -V, t < TC ? V : 0];
      /* faint copies every 0.15 s */
      if (S.st !== 'ask') for (let s = 0.15; s < t - 0.02; s += 0.15) { K.ball(c, E, X(s < TC ? E.x0 + V * s : XW - rr - V * (s - TC)), Y(YS[0] + rr), YE, '', 0.28); if (s < TC) K.ball(c, E, X(E.x0 + V * s), Y(YS[1] + rr), CY, '', 0.28); }
      /* the balls: the cyan one squashes against the wall once it sticks */
      K.ball(c, E, X(xs[0]), Y(YS[0] + rr), YE);
      if (t < TC - 0.005) K.ball(c, E, X(xs[1]), Y(YS[1] + rr), CY);
      else { const cx = X(XW) - r * 0.72, cy = Y(YS[1] + rr) + r * 0.05; c.beginPath(); c.ellipse(cx, cy, r * 0.72, r * 1.08, 0, 0, K.TAU); c.fillStyle = CY; c.fill(); c.strokeStyle = '#fff'; c.lineWidth = Math.max(1.6, r * 0.18); c.stroke(); }
      /* velocity arrows above each moving ball */
      for (let i = 0; i < 2; i++) if (vs[i]) { const x = X(xs[i]), y = Y(YS[i] + 2 * rr) - (nar ? 9 : 11), L = (nar ? 34 : 44) * Math.sign(vs[i]); K.arrow(c, x - L / 2, y, x + L / 2, y); }
      /* the impulse from the wall on each ball, to scale, once it has hit */
      if (t >= TC) { const a = K.clamp((t - TC) / 0.15, 0, 1); c.globalAlpha = a;
        for (let i = 0; i < 2; i++) { const L = (i ? 1 : 2) * (nar ? 0.42 : 0.4) * k, y = Y(YS[i] + 2 * rr) - (nar ? 30 : 36), x1 = X(XW) - 4; K.arrow(c, x1, y, x1 - L, y, OR, nar ? 3 : 3.5); K.txt(c, E, (i ? '2.0' : '4.0') + ' N·s', x1 - L - 8, y, { a: 'right', c: OR }); }
        c.globalAlpha = 1; }
      K.txt(c, E, 't = ' + t.toFixed(2) + ' s', E.W - 12, 10, { a: 'right', b: 'top' });
    },
    hit(x, y, E) { const d = i => Math.hypot(x - E.X(E.x0), y - E.Y(YS[i] + E.rr)); return d(0) < E.r + 14 ? 'B' : d(1) < E.r + 14 ? 'K' : null; },
  });
}
