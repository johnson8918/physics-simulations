/* sph3u-09-pulses-meet (puzzle of the day) */
/* SPH3U Ch 9: two upward pulses (3 cm and 2 cm) meet on a stretched rope and add to one 5 cm pulse, then pass through each other.
   Numbers: pulse shape A exp(-(u/0.55)^2), heights 1.2 and 0.8 picture units (0.4 units per cm), both at 1.1 units/s, centres start at 2.0 and 8.0,
   so they line up at x = 5.0 when t = 3.0 / 1.1 = 2.73 s; there the rope is 1.2 + 0.8 = 2.0 units = 5 cm tall. By t = 5.2 s they are at 7.72 and 2.28, unchanged. */
{
  const W0 = 0.55, A1 = 1.2, A2 = 0.8, V = 1.1, XA = 2.0, XB = 8.0, TM = (XB - XA) / 2 / V, T = 5.2, L0 = 0.62, L1 = 9.38, BY = -2.5;
  const ca = t => XA + V * t, cb = t => XB - V * t;
  const yA = (x, t) => A1 * Math.exp(-(((x - ca(t)) / W0) ** 2)), yB = (x, t) => A2 * Math.exp(-(((x - cb(t)) / W0) ** 2));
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
    id: 'sph3u-09-pulses-meet', course: 'SPH3U', ch: 9, diff: 2, title: 'Two pulses meet',
    q: 'What does the rope look like where they overlap?', lede: 'Two upward pulses, 3 cm and 2 cm tall, run toward each other on a stretched rope.',
    picks: [{ a: 'T', label: 'One taller pulse' }, { a: 'F', label: 'Flat for a moment' }, { a: 'B', label: 'They bounce back' }], right: 'T',
    ok: 'Right! For a moment they make one 5 cm pulse.', no: 'Not quite. For a moment they make one 5 cm pulse.',
    mis: 'Overlapping pulses add their heights.', why: 'Each bit of rope is moved by both pulses at once, so the heights add. Then each pulse carries on unchanged.',
    aria: 'A rope is stretched between two posts on a lab bench. A 3 cm upward pulse on the left and a 2 cm upward pulse on the right travel toward each other.',
    view: { x: [0, 10], y: [-3.4, 3.2], nar: { x: [0, 10], y: [-3.4, 3.2] } }, T, rate: 0.8, note: '', slow: '',
    still(c, E) {
      const K = E.K, { X, Y, nar } = E, m = nar ? 0.8 : 1, top = Y(BY);
      K.lab(c, E); K.bench(c, E, top);
      post(c, E, 0.42); post(c, E, 9.58, -1);
    },
    frame(c, E, S) {
      const K = E.K, { X, Y, nar, k } = E, t = S.t, going = S.st !== 'ask', sep = cb(t) - ca(t);
      /* the moment they lined up, kept faintly */
      if (t >= TM) { c.globalAlpha = 0.42; K.line(c, pts(E, x => yA(x, TM) + yB(x, TM), 3.4, 6.6, 80), '#e9eef6', 2.4); c.globalAlpha = 1;
        const yl = Y(A1 + A2); K.line(c, [[X(4.1), yl], [X(5.9), yl]], 'rgba(255,255,255,.6)', 1.4, [5, 4]); K.txt(c, E, '5 cm', X(5.95) + 4, yl); }
      ropeAt(c, E, x => yA(x, t) + yB(x, t));
      /* each pulse's own shape, dashed, over the rope near that pulse only */
      const own = (f, cx) => pts(E, f, Math.max(L0, cx - 1.25), Math.min(L1, cx + 1.25), 70);
      if (going) { K.line(c, own(x => yA(x, t), ca(t)), 'rgba(255,214,10,.95)', 1.8, [5, 4]); K.line(c, own(x => yB(x, t), cb(t)), 'rgba(34,184,240,.95)', 1.8, [5, 4]); }
      /* dots on each pulse's own peak, labels while they are apart, and velocity arrows on two rows until just before they meet */
      K.disc(c, X(ca(t)), Y(A1), nar ? 4 : 5, '#ffd60a', K.INK, 1.4); K.disc(c, X(cb(t)), Y(A2), nar ? 4 : 5, '#22b8f0', K.INK, 1.4);
      if (Math.abs(sep) > 1.7) { K.txt(c, E, '3 cm', X(ca(t)), Y(A1) - (nar ? 15 : 19), { a: 'center', c: '#ffd60a' }); K.txt(c, E, '2 cm', X(cb(t)), Y(A2) - (nar ? 15 : 19), { a: 'center', c: '#22b8f0' }); }
      const L = Math.max(30, k * 0.95) / 2;
      if (t < TM - 0.9) { K.arrow(c, X(ca(t)) - L, Y(-0.75), X(ca(t)) + L, Y(-0.75)); K.arrow(c, X(cb(t)) + L, Y(-1.3), X(cb(t)) - L, Y(-1.3)); }
    },
  });
}
