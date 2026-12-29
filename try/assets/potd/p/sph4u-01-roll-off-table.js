/* sph4u-01-roll-off-table (puzzle of the day) */
/* SPH4U Ch 1: two balls roll off the same 0.90 m high lab table at 0.80 m/s and 2.0 m/s, leaving the edge at the same moment. Which lands first?
   Numbers: g = 9.81 m/s^2. Fall time t = sqrt(2 x 0.90 / 9.81) = 0.428 s for both, since both start with no vertical velocity.
   Landing: 0.80 x 0.428 = 0.34 m and 2.0 x 0.428 = 0.86 m from the edge. Before that each rolls 0.70 s along the table (0.56 m and 1.40 m). */
{
  const G = 9.81, HT = 0.9, VS = 0.8, VF = 2.0, TR = 0.7, TF = Math.sqrt(2 * HT / G), T = TR + TF;
  /* the ball's centre: q is puzzle time from the start of the roll */
  const pos = (E, v, q) => { const h = HT + E.r / E.k; if (q <= TR) return [v * (q - TR), h]; const s = Math.min(q - TR, TF); return [v * s, h - G * s * s / 2]; };
  Potd.add({
    id: 'sph4u-01-roll-off-table', course: 'SPH4U', ch: 1, diff: 2, title: 'Rolling off a table',
    q: 'Which ball hits the floor first?', lede: 'Two balls roll toward the edge of a lab table at different speeds and leave it at the same moment.',
    picks: [{ a: 'F', label: 'Faster ball', dot: '#22b8f0' }, { a: 'S', label: 'Same time' }, { a: 'W', label: 'Slower ball', dot: '#ffd60a' }], right: 'S',
    ok: 'Right! They land at the same time.', no: 'Not quite. They land at the same time.',
    mis: 'A faster ball off the edge doesn’t fall faster.', why: 'Both leave with no vertical velocity and the same 9.81 m/s² down, so they drop side by side and only land at different distances.',
    aria: 'In the lab, a yellow ball and a cyan ball roll along the top of a table toward its right edge. The cyan ball is farther back but has a longer velocity arrow. The floor is below the edge.',
    view: { x: [-1.75, 1.35], y: [-0.18, 1.42], nar: { x: [-1.55, 1.25], y: [-0.2, 1.62] } }, T, rate: 0.32, hold: 1.4,
    setup(E) { E.u = E.nar ? 28 : 40; },
    still(c, E) {
      const K = E.K, { W, H, nar, k, X, Y } = E, fy = Y(0);
      K.lab(c, E); K.box(c, -2, fy, W + 4, H - fy + 2, '#1d2a40', null); K.line(c, [[0, fy], [W, fy]], '#8fa2c2', 1.6);
      /* the cart demo's wooden lab table (PotdArt.table), its top edge at the drop */
      const lw = nar ? 10 : 13, tb = nar ? 9 : 11; window.PotdArt.table(c, X(-2.4), X(0), Y(HT), tb, fy, [X(nar ? -1.3 : -1.45), X(0) - lw - (nar ? 6 : 9)], lw, nar ? 7 : 9);
      /* a faint metre scale on the floor from the edge */
      for (let q = 0; q <= 1.0001; q += 0.1) { const x = X(q), big = Math.round(q * 10) % 5 === 0; K.line(c, [[x, fy], [x, fy + (big ? 7 : 4)]], '#aab6c8', 1.2); if (big) K.txt(c, E, (q ? q.toFixed(1) : '0') + ' m', x, fy + (nar ? 17 : 19), { a: 'center', s: 12, w: 600, c: '#aab6c8' }); }
      K.line(c, [[X(0), Y(HT)], [X(0), fy]], 'rgba(255,255,255,.18)', 1.2, [4, 6]);
    },
    frame(c, E, S) {
      const K = E.K, { X, Y, r, nar, W, u } = E, going = S.st !== 'ask', q = going ? S.t : 0, P = (v, s) => { const [x, y] = pos(E, v, s); return [X(x), Y(y)]; };
      /* during the fall: faint copies every 0.1 s, joined by level lines */
      if (going) { for (let s = TR + 0.1; s <= q + 1e-9 && s < T - 0.06; s += 0.1) { const a = P(VS, s), b = P(VF, s); if (b[0] - a[0] > 2 * r + 4) K.line(c, [[a[0] + r, a[1]], [b[0] - r, b[1]]], 'rgba(255,255,255,.55)', 1.5, [5, 5]); }
        for (let s = TR + 0.1; s <= q + 1e-9 && s < T - 0.06; s += 0.1) { const a = P(VS, s), b = P(VF, s); if (b[0] - a[0] < 2 * r + 2) continue; K.ball(c, E, ...a, '#ffd60a', '', 0.32); K.ball(c, E, ...b, '#22b8f0', '', 0.32); } }
      const a = P(VS, q), b = P(VF, q);
      if (going && q > TR && b[0] - a[0] > 2 * r + 4 && S.after < 0) K.line(c, [[a[0] + r, a[1]], [b[0] - r, b[1]]], '#fff', 2, [7, 5]);
      K.ball(c, E, ...a, '#ffd60a'); K.ball(c, E, ...b, '#22b8f0');
      /* before: the two velocities */
      if (!going) for (const [p, v] of [[a, VS], [b, VF]]) K.arrow(c, p[0] + r + 4, p[1], p[0] + r + 4 + v * u, p[1], '#3ddc84', nar ? 2.5 : 3);
      /* when each landed */
      if (S.after >= 0) { c.globalAlpha = K.clamp(S.after * 2, 0, 1); for (const p of [a, b]) K.txt(c, E, TF.toFixed(2) + ' s', p[0], p[1] - r - (nar ? 12 : 14), { a: 'center' }); c.globalAlpha = 1; }
      const ft = Math.max(0, Math.min(q, T) - TR); K.txt(c, E, 'Fall time ' + ft.toFixed(2) + ' s', W - 12, 10, { a: 'right', b: 'top' });
    },
    hit(x, y, E) { const d = v => Math.hypot(x - E.X(pos(E, v, 0)[0]), y - E.Y(pos(E, v, 0)[1])); return d(VF) < E.r + 14 ? 'F' : d(VS) < E.r + 14 ? 'W' : null; },
  });
}
