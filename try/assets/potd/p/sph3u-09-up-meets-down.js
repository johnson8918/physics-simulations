/* sph3u-09-up-meets-down (puzzle of the day) */
/* SPH3U Ch 9: a 3 cm up pulse meets an equal 3 cm down pulse. The rope is flat for one instant, then both carry on unchanged.
   Numbers: shapes ±1.2 exp(-(u/0.55)^2) picture units (0.4 units per cm), both at 1.1 units/s from centres 2.0 and 8.0, so they line up at x = 5.0
   at t = 3.0 / 1.1 = 2.73 s, where 1.2 + (-1.2) = 0 everywhere: a flat rope. By t = 5.2 s the up pulse is at 7.72 and the down pulse at 2.28. */
{
  const W0 = 0.55, A = 1.2, V = 1.1, XA = 2.0, XB = 8.0, TM = (XB - XA) / 2 / V, T = 5.2, L0 = 0.62, L1 = 9.38, BY = -2.5;
  const ca = t => XA + V * t, cb = t => XB - V * t;
  const yA = (x, t) => A * Math.exp(-(((x - ca(t)) / W0) ** 2)), yB = (x, t) => -A * Math.exp(-(((x - cb(t)) / W0) ** 2));
  const pts = (E, f, a = L0, b = L1, n = 220) => Array.from({ length: n + 1 }, (_, i) => { const x = a + (b - a) * i / n; return [E.X(x), E.Y(f(x))]; });
  /* a lab stand (the spring bench demo's stand) that holds a rope end: base on the bench, rod, a boss clamp at the rope's height and an eye the rope ties to.
     side -1 mirrors it for the right end */
  const AR = window.PotdArt;
  const post = (c, E, x, side = 1) => { const { X, Y, nar } = E, k = nar ? 0.8 : 1, top = Y(BY), y0 = Y(0), qx = X(x) + 5 * k;
    c.save(); if (side < 0) { c.translate(2 * X(x), 0); c.scale(-1, 1); }
    AR.stand(c, qx, y0, top, top - y0 + 22 * k, k); AR.disc(c, qx + 5 * k, y0, 3.6 * k, null, AR.INK, 3.6 * k); AR.disc(c, qx + 5 * k, y0, 3.6 * k, null, '#aebacb', 2 * k);
    c.restore(); };
  /* the demos' braided rope with red tape (things.js), between the two ends */
  const ropeAt = (c, E, f) => AR.rope(c, px => E.Y(f((px - E.X(0)) / E.k)), E.X(L0) - 2, E.X(L1) + 2);
  Potd.add({
    id: 'sph3u-09-up-meets-down', course: 'SPH3U', ch: 9, diff: 4, title: 'An up pulse meets a down pulse',
    q: 'What happens after the pulses meet?', lede: 'A 3 cm up pulse and a 3 cm down pulse run toward each other on a stretched rope.',
    picks: [{ a: 'C', label: 'They cancel out' }, { a: 'B', label: 'They bounce back' }, { a: 'G', label: 'Both carry on' }], right: 'G',
    ok: 'Right! Both carry on unchanged.', no: 'Not quite. Both carry on unchanged.',
    mis: 'Pulses pass through each other unchanged.', why: 'The rope is flat for just an instant, when the up and down pulses add to zero. Then each carries on as before.',
    aria: 'A rope is stretched between two posts on a lab bench. A 3 cm upward pulse on the left and a 3 cm downward pulse on the right travel toward each other.',
    view: { x: [0, 10], y: [-3.4, 3.2], nar: { x: [0, 10], y: [-3.4, 3.2] } }, T, rate: 0.6, note: '',
    still(c, E) {
      const K = E.K, { X, Y, nar } = E, m = nar ? 0.8 : 1, top = Y(BY);
      K.lab(c, E); K.bench(c, E, top);
      post(c, E, 0.42); post(c, E, 9.58, -1);
    },
    frame(c, E, S) {
      const K = E.K, { X, Y, nar, k } = E, t = S.t, going = S.st !== 'ask', sep = cb(t) - ca(t), own = (f, cx, n = 70) => pts(E, f, Math.max(L0, cx - 1.25), Math.min(L1, cx + 1.25), n);
      /* the instant they lined up: both pulses' own shapes kept faintly where the flat rope was */
      if (t >= TM) { c.globalAlpha = 0.5; K.line(c, own(x => yA(x, TM), 5), '#ffd60a', 1.6, [5, 4]); K.line(c, own(x => yB(x, TM), 5), '#22b8f0', 1.6, [5, 4]); c.globalAlpha = 1;
        K.txt(c, E, 'Flat for an instant', X(5), Y(A) - (nar ? 16 : 20), { a: 'center' }); }
      ropeAt(c, E, x => yA(x, t) + yB(x, t));
      if (going) { K.line(c, own(x => yA(x, t), ca(t)), 'rgba(255,214,10,.95)', 1.8, [5, 4]); K.line(c, own(x => yB(x, t), cb(t)), 'rgba(34,184,240,.95)', 1.8, [5, 4]); }
      K.disc(c, X(ca(t)), Y(A), nar ? 4 : 5, '#ffd60a', K.INK, 1.4); K.disc(c, X(cb(t)), Y(-A), nar ? 4 : 5, '#22b8f0', K.INK, 1.4);
      /* after they pass, the 3 cm labels wait until they clear the 'Flat for an instant' label */
      c.font = `700 ${nar ? 13 : 15}px "Hanken Grotesk",system-ui`; const fw = c.measureText('Flat for an instant').width / 2 + c.measureText('3 cm').width / 2 + 8;
      if (Math.abs(sep) > 1.7 && (t < TM || X(ca(t)) - X(5) > fw)) { K.txt(c, E, '3 cm', X(ca(t)), Y(A) - (nar ? 15 : 19), { a: 'center', c: '#ffd60a' }); K.txt(c, E, '3 cm', X(cb(t)), Y(-A) + (nar ? 15 : 19), { a: 'center', c: '#22b8f0' }); }
      /* velocity arrows until just before they meet: the up pulse's below the rope, the down pulse's above it */
      const L = Math.max(30, k * 0.95) / 2;
      if (t < TM - 0.9) { K.arrow(c, X(ca(t)) - L, Y(-0.75), X(ca(t)) + L, Y(-0.75)); K.arrow(c, X(cb(t)) + L, Y(0.75), X(cb(t)) - L, Y(0.75)); }
    },
  });
}
