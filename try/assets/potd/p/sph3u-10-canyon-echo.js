/* sph3u-10-canyon-echo (puzzle of the day) */
/* SPH3U Ch 10: you shout once between two canyon walls, 172 m and 343 m away. The far echo comes back later, at the same pitch.
   Numbers: v = 343 m/s. Near wall 171.5 m: echo back after 2(171.5) / 343 = 1.00 s. Far wall 343 m: 2(343) / 343 = 2.00 s.
   Each echo is drawn as the shout's wavefronts mirrored in the wall (centred at the mirror image of your mouth), so it travels at the same
   speed with the same spacing between fronts: the same frequency. The shout is three fronts 0.045 s apart. At the end the far echo (t = 2.25 s) is
   86 m past you, and a faint copy of the near echo at t = 1.25 s (also 86 m past you) sits on the other side for comparison. */
{
  const V = 343, XL = -171.5, XR = 343, T = 2.25, GAP = 0.045, TOPW = 215;
  function wall(c, E, xf, dir) {
    const K = E.K, { X, Y, W, k } = E, out = dir < 0 ? -12 : W + 12, ys = [0, 30, 64, 96, 132, 166, 196, TOPW];
    const F = ys.map((y, i) => [X(xf - dir * (i % 2 ? 6 : 1) - dir * 5 * K.sd(i + (dir > 0 ? 9 : 2))), Y(y)]), body = [[out, Y(TOPW)], ...F.slice().reverse(), [out, Y(0) + 3]];
    K.poly(c, body, '#56627a', K.INK, 1.6); c.save(); K.poly(c, body); c.clip();
    for (let i = 0; i < F.length - 1; i++) { const [a, b] = F[i], [p, q] = F[i + 1], w = -dir * k * (14 + 8 * K.sd(i + 4)); K.poly(c, [[a, b], [p, q], [p + w, q], [a + w, b]], i % 2 ? '#65728a' : '#6e7c94'); if (i % 2 === 0) K.poly(c, [[a, b], [a + w * 1.6, b], [a + w * 0.6, b - k * 7]], '#8492a8'); }
    c.strokeStyle = '#444f64'; c.lineWidth = 2; for (const [y, s0] of [[180, 1], [125, 2], [70, 3], [25, 4]]) { c.beginPath(); for (let x = Math.min(out, F[3][0]); x <= Math.max(out, F[3][0]); x += 6) c.lineTo(x, Y(y) + 2.2 * Math.sin(x / 23 + s0)); c.stroke(); }
    c.restore(); K.poly(c, body, null, K.INK, 1.6);
    const ex = F[F.length - 1][0], a = Math.min(out, ex), b = Math.max(out, ex); c.fillStyle = '#2c6b40'; c.fillRect(a, Y(TOPW) - 1, b - a, 6); K.grass(c, a, b, Y(TOPW));
  }
  Potd.add({
    id: 'sph3u-10-canyon-echo', course: 'SPH3U', ch: 10, diff: 3, title: 'An echo from a farther wall',
    q: 'How does the far wall’s echo compare to the near one?', lede: 'You shout once between two canyon walls. One wall is twice as far away as the other.',
    picks: [{ a: 'S', label: 'At the same time' }, { a: 'L', label: 'Later, lower pitch' }, { a: 'P', label: 'Later, same pitch' }], right: 'P',
    ok: 'Right! It comes later, at the same pitch.', no: 'Not quite. It comes later, at the same pitch.',
    mis: 'Distance delays an echo but doesn’t change its pitch.', why: 'Twice the distance takes twice as long, and the reflected sound keeps the same frequency all the way back.',
    aria: 'At night on the grassy floor of a canyon, a person stands between two rock walls, 172 m from the left wall and 343 m from the right wall, ready to shout.',
    view: { x: [-215, 375], y: [-45, 330], nar: { x: [-205, 368], y: [-45, 330] } }, T, rate: 0.5, note: '',
    setup(E) { E.h = E.nar ? 50 : 64; E.sx = E.X(0); E.sy = E.Y(0) - 0.84 * E.h; },
    still(c, E) {
      const K = E.K, { X, Y, nar, W } = E;
      K.night(c, E, { fb: Y(0) + 2, river: Y(0) + 2, moon: [W * 0.47, nar ? 40 : 50], clouds: [[0.3, nar ? 40 : 40, nar ? 0.4 : 0.6, 1, 1], [0.66, nar ? 80 : 96, nar ? 0.3 : 0.48, 2, 0]] });
      K.lawn(c, E, Y(0), { edge: false }); wall(c, E, XL, -1); wall(c, E, XR, 1);
      /* distances along the canyon floor */
      const y = Y(-26), tk = (x) => K.line(c, [[x, y - 6], [x, y + 6]], 'rgba(255,255,255,.7)', 1.4);
      for (const [a, b, s] of [[XL, 0, '172 m'], [0, XR, '343 m']]) { const xa = X(a) + 4, xb = X(b) - (b ? 4 : 0), m = (X(a) + X(b)) / 2, tw = nar ? 24 : 28; tk(xa); tk(b ? xb : X(0) - 4); K.line(c, [[xa, y], [m - tw, y]], 'rgba(255,255,255,.6)', 1.4, [5, 4]); K.line(c, [[m + tw, y], [b ? xb : X(0) - 4, y]], 'rgba(255,255,255,.6)', 1.4, [5, 4]); K.txt(c, E, s, m, y, { a: 'center' }); }
    },
    frame(c, E, S) {
      const K = E.K, { X, Y, k, nar, sx, sy } = E, t = S.t, going = S.st !== 'ask';
      /* the shout's fronts, and each wall's echo as the same fronts mirrored in that wall */
      if (going) { c.save(); c.beginPath(); c.rect(X(XL), 0, X(XR) - X(XL), Y(0)); const bw = nar ? 178 : 215; c.rect(X(XR), 0, E.W - bw - X(XR), 12 + 4 * (nar ? 18 : 21)); c.clip('evenodd'); /* keep the fronts out from under the readings */
        /* the near echo just after it passed you, kept faintly so its spacing can be compared with the far echo's */
        if (t >= 1.25) { c.globalAlpha = 0.45; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(2 * X(XL) - sx, sy, V * (1.25 - i * GAP) * k, 0, K.TAU); c.strokeStyle = '#ffd60a'; c.lineWidth = 2; c.stroke(); } c.globalAlpha = 1; }
        for (const [cx, col] of [[sx, 'rgba(233,238,246,.85)'], [2 * X(XL) - sx, 'rgba(255,214,10,.95)'], [2 * X(XR) - sx, 'rgba(34,184,240,.95)']]) for (let i = 0; i < 3; i++) { const r = V * (t - i * GAP) * k; if (r <= 2) continue; c.beginPath(); c.arc(cx, sy, r, 0, K.TAU); c.strokeStyle = col; c.lineWidth = 2; c.stroke(); }
        c.restore();
        /* the rock walls go back over the fronts, so each front meets the jagged face instead of running in front of it */
        wall(c, E, XL, -1); wall(c, E, XR, 1); }
      People.stand(c, sx, Y(0) + 1, E.h, 0, { mood: going && t < 0.2 ? 'wow' : 'smile', top: '#2f6fb0' });
      K.txt(c, E, 't = ' + t.toFixed(2) + ' s', E.W - 12, 10, { a: 'right', b: 'top' });
      const lh = nar ? 18 : 21;
      if (t >= 1.0) K.txt(c, E, 'Near echo: 1.00 s', E.W - 12, 10 + lh, { a: 'right', b: 'top', c: '#ffd60a' });
      if (t >= 2.0) K.txt(c, E, 'Far echo: 2.00 s', E.W - 12, 10 + 2 * lh, { a: 'right', b: 'top', c: '#22b8f0' });
      if (S.st === 'done') K.txt(c, E, 'Same spacing, same pitch', E.W - 12, 10 + 3 * lh, { a: 'right', b: 'top' });
    },
  });
}
