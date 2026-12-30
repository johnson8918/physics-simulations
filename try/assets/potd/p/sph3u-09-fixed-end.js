/* sph3u-09-fixed-end (puzzle of the day) */
/* SPH3U Ch 9: a 3 cm up pulse runs into a rope end tied to a fixed post and comes back upside down.
   Numbers: shape 1.2 exp(-(u/0.55)^2) picture units, speed 1.6 units/s from x = 3.0. The fixed end is at x = 9.38; the rope is the incoming pulse
   minus its mirror image about the fixed end (so the end never moves). It reaches the end at t = 6.38 / 1.6 = 3.99 s and by t = 6.73 s the
   upside-down pulse is back at x = 2(9.38) - 3.0 - 1.6(6.73) = 5.0, same height and shape. */
{
  const W0 = 0.55, A = 1.2, V = 1.6, X0 = 3.0, LF = 9.38, L0 = 0.62, T = (2 * LF - 5 - X0) / V, TR = (LF - X0) / V, BY = -2.5;
  const cc = t => X0 + V * t, g = u => Math.exp(-((u / W0) ** 2));
  const y = (x, t) => A * g(x - cc(t)) - A * g(2 * LF - x - cc(t));
  const pts = (E, f, a = L0, b = LF, n = 220) => Array.from({ length: n + 1 }, (_, i) => { const x = a + (b - a) * i / n; return [E.X(x), E.Y(f(x))]; });
  /* a lab stand (the spring bench demo's stand) holding the free end of the rope on the left */
  const AR = window.PotdArt;
  const post = (c, E, x) => { const { X, Y, nar } = E, k = nar ? 0.8 : 1, top = Y(BY), y0 = Y(0), qx = X(x) + 5 * k;
    AR.stand(c, qx, y0, top, top - y0 + 22 * k, k); AR.disc(c, qx + 5 * k, y0, 3.6 * k, null, AR.INK, 3.6 * k); AR.disc(c, qx + 5 * k, y0, 3.6 * k, null, '#aebacb', 2 * k); };
  /* the heavy post: the pulses demo's brick wall with its eye bolt (things.js), built as a pillar on the bench with a stone cap */
  const pillar = (c, E) => { const { X, Y, nar } = E, k = nar ? 0.8 : 1, w = X(LF) + 9, top = Y(BY), cap = Y(1.9);
    AR.wall(c, w, cap, top, E.W + 4, Y(0), true); AR.rbox(c, w - 5 * k, cap - 7 * k, E.W - w + 12, 9 * k, 2, '#5d6b82', '#dfe6f2', 1.4); c.fillStyle = '#7d8ba3'; c.fillRect(w - 3 * k, cap - 5.5 * k, E.W - w + 8, 1.8 * k); };
  Potd.add({
    id: 'sph3u-09-fixed-end', course: 'SPH3U', ch: 9, diff: 3, title: 'A pulse hits a fixed end',
    q: 'How does the pulse come back?', lede: 'An upward pulse runs along a rope toward the end that is tied tightly to a heavy post.',
    picks: [{ a: 'U', label: 'Upright' }, { a: 'D', label: 'Upside down' }, { a: 'G', label: 'It is absorbed' }], right: 'D',
    ok: 'Right! It comes back upside down.', no: 'Not quite. It comes back upside down.',
    mis: 'A fixed end sends a pulse back flipped over.', why: 'As the pulse pulls up on the post, the post pulls down on the rope, so the pulse that comes back is inverted.',
    aria: 'A rope runs along a lab bench from a thin post on the left to a heavy post on the right, where it is tied tightly. An upward pulse travels right toward the heavy post.',
    view: { x: [0.05, 10.75], y: [-3.4, 3.2], nar: { x: [0.05, 10.75], y: [-3.4, 3.2] } }, T, rate: 1, note: '', slow: '',
    still(c, E) {
      const K = E.K, { X, Y, nar } = E, m = nar ? 0.8 : 1, top = Y(BY);
      K.lab(c, E); K.bench(c, E, top);
      post(c, E, 0.42); pillar(c, E);
    },
    frame(c, E, S) {
      const K = E.K, { X, Y, nar, k } = E, t = S.t, going = S.st !== 'ask', m = nar ? 0.8 : 1, back = t > TR, L = Math.max(30, k * 0.95) / 2;
      /* the pulse as it was sent, kept faintly once it has moved on */
      if (going && t > 1.1) { c.globalAlpha = 0.55; K.line(c, pts(E, x => A * g(x - X0), X0 - 1.3, X0 + 1.3, 60), '#ffd60a', 1.8, [5, 4]); c.globalAlpha = 1; K.txt(c, E, 'Sent', X(X0), Y(A) - (nar ? 15 : 19), { a: 'center', c: '#ffd60a' }); }
      /* while the pulse arrives, the rope pulls up on the post and the post pulls down on the rope (that pull starts the flipped pulse); kept faintly afterward */
      if (t > TR - 0.6) { const ax = X(LF) + (nar ? 20 : 27), now = t < TR; c.globalAlpha = now ? 1 : 0.6; K.arrow(c, ax, Y(0) + 7, ax, Y(-1.5), '#ff9f43'); K.txt(c, E, now ? 'Post pulls down' : 'Post pulled down', X(LF) - 6, Y(-1.95), { a: 'right', c: '#ff9f43' }); c.globalAlpha = 1; }
      AR.rope(c, px => Y(y((px - X(0)) / k, t)), X(L0) - 2, X(LF));
      /* the eye bolt again, over the rope's tied end */
      AR.disc(c, X(LF), Y(0), 5, null, '#0b1220', 4.6); AR.disc(c, X(LF), Y(0), 5, null, '#aebacb', 2.6);
      const cx = back ? 2 * LF - cc(t) : cc(t), cy = back ? -A : A;
      if (Math.abs(cc(t) - LF) > 0.7) { K.disc(c, X(cx), Y(cy), nar ? 4 : 5, '#ffd60a', K.INK, 1.4); if (back && S.st === 'done') K.txt(c, E, 'Returned', nar ? X(cx) - 9 : X(cx), nar ? Y(cy) + 2 : Y(cy) + 19, { a: nar ? 'right' : 'center', c: '#ffd60a' }); }
      if (S.st !== 'done' && Math.abs(cc(t) - LF) > 1.3) { if (back) K.arrow(c, X(cx) + L, Y(0.75), X(cx) - L, Y(0.75)); else K.arrow(c, X(cx) - L, Y(-0.75), X(cx) + L, Y(-0.75)); }
    },
  });
}
