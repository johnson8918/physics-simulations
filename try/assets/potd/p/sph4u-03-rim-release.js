/* sph4u-03-rim-release (puzzle of the day) */
/* SPH4U Ch 3: seen from above, a merry-go-round (radius 2.0 m) spins counterclockwise at 1.2 rad/s. A holder on its rim lets go of a ball at the bottom of the picture.
   The rim moves at v = ωr = 1.2 x 2.0 = 2.4 m/s, along the tangent (to the right there). Once it is let go, nothing pushes the ball sideways (no friction, seen from the ground),
   so it goes straight along that tangent: 2.4 m/s for 1.8 s = 4.3 m, while the holder turns on round 1.2 x 1.8 = 2.2 rad (124°). */
{
  const K = Potd.kit, R = 2.0, W0 = 1.2, V = W0 * R, T = 1.8, XE = V * T;
  /* the three choices, as paths from the release point: 1 straight out from the centre, 2 along the tangent, 3 curving on round */
  const bez = (q, a, b, c2, d) => [0, 1].map(i => (1 - q) ** 3 * a[i] + 3 * (1 - q) ** 2 * q * b[i] + 3 * (1 - q) * q * q * c2[i] + q ** 3 * d[i]);
  const PATHS = { 1: q => [0, -R - 1.6 * q], 2: q => [XE * q, -R], 3: q => bez(q, [0, -R], [2.3, -R - 0.05], [3.6, -0.9], [3.7, 0.7]) };
  const path = (E, id, n = 40) => Array.from({ length: n + 1 }, (_, i) => E.P(PATHS[id](0.1 + 0.9 * i / n)));
  const ends = E => { const o = E.nar ? 18 : 22, e = id => E.P(PATHS[id](1)); return { 1: [e(1)[0] + o, e(1)[1] + 2], 2: [e(2)[0] + o + (E.nar ? 10 : 14), e(2)[1]], 3: [e(3)[0] + o, e(3)[1] + 2] }; };
  /* a lawn seen from above, with a sand pad */
  function ground(c, E) { const { W, H, nar, k } = E; c.fillStyle = '#245a37'; c.fillRect(0, 0, W, H); c.fillStyle = '#2a6440'; for (let i = 0; i < 60; i++) { const a = W * K.sd(i + 3), b = H * K.sd(i + 71), r = (nar ? 5 : 7) * (0.6 + K.sd(i + 9)); c.beginPath(); c.ellipse(a, b, r * 1.6, r, 0, 0, K.TAU); c.fill(); }
    const [cx, cy] = E.P([0, 0]); K.disc(c, cx, cy, (R + 0.45) * k, '#5f5444', '#3d3528', 1.4); c.fillStyle = '#6b5f4c'; for (let i = 0; i < 40; i++) { const a = K.TAU * K.sd(i + 5), r = (R + 0.1 + 0.3 * K.sd(i + 8)) * k; c.beginPath(); c.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 1.5, 0, K.TAU); c.fill(); } }
  /* the merry-go-round from above, turned by phi (rad, counterclockwise): six panels, a white rim, three hand bars and a painted line along phi */
  function mgr(c, E, phi, stripe) {
    const [cx, cy] = E.P([0, 0]), r = R * E.k, at = (a, q) => [cx + Math.cos(a) * q, cy - Math.sin(a) * q];
    for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(cx, cy); c.arc(cx, cy, r, -(phi + i * Math.PI / 3), -(phi + (i + 1) * Math.PI / 3), true); c.closePath(); c.fillStyle = i % 2 ? '#3a4b68' : '#4b5f80'; c.fill(); }
    c.strokeStyle = 'rgba(15,21,32,.5)'; c.lineWidth = 1; c.beginPath(); for (let i = 0; i < 6; i++) { c.moveTo(cx, cy); c.lineTo(...at(phi + i * Math.PI / 3, r)); } c.stroke();
    K.disc(c, cx, cy, r, null, K.EDGE, 2.4); K.disc(c, cx, cy, r + 1.5, null, K.INK, 1);
    for (let i = 0; i < 3; i++) { const a = phi + Math.PI / 6 + i * K.TAU / 3; K.line(c, [at(a - 0.12, r * 0.45), at(a - 0.12, r * 0.85)], K.INK, 5); K.line(c, [at(a - 0.12, r * 0.45), at(a - 0.12, r * 0.85)], '#cfd8e6', 3); for (const q of [0.45, 0.85]) K.disc(c, ...at(a - 0.12, r * q), 3, '#8fa2c2', K.INK, 1); }
    if (stripe) { K.line(c, [at(phi, r * 0.16), at(phi, r * 0.97)], K.INK, 6); K.line(c, [at(phi, r * 0.16), at(phi, r * 0.97)], '#ffd60a', 3.6); }
    K.disc(c, cx, cy, r * 0.14, '#5d7196', K.EDGE, 1.6);
  }
  /* a curved arrow just outside the rim: the way it turns */
  function turning(c, E, a0, a1) { const [cx, cy] = E.P([0, 0]), q = R * E.k + (E.nar ? 13 : 16), pts = []; for (let i = 0; i <= 20; i++) { const a = a0 + (a1 - a0) * i / 20; pts.push([cx + Math.cos(a) * q, cy - Math.sin(a) * q]); }
    K.line(c, pts.slice(0, -2), K.INK, 5); K.line(c, pts.slice(0, -2), '#cfd8e6', 2.6); const [x, y] = pts[20], [x0, y0] = pts[17], g = Math.atan2(y - y0, x - x0), s = E.nar ? 6 : 7; K.poly(c, [[x + Math.cos(g) * 2, y + Math.sin(g) * 2], [x - Math.cos(g) * 2 * s + Math.sin(g) * s, y - Math.sin(g) * 2 * s - Math.cos(g) * s], [x - Math.cos(g) * 2 * s - Math.sin(g) * s, y - Math.sin(g) * 2 * s + Math.cos(g) * s]], '#cfd8e6', K.INK, 1.2); }
  /* the holder on the rim at angle a: a little post with two prongs, open once it has let go */
  function holder(c, E, a, open) { const [cx, cy] = E.P([0, 0]), q = R * E.k, x = cx + Math.cos(a) * q, y = cy - Math.sin(a) * q, s = E.nar ? 0.8 : 1, ux = -Math.cos(a), uy = Math.sin(a), tx = -Math.sin(a), ty = -Math.cos(a), w = (E.nar ? 9 : 11) + 3;
    for (const g of [1, -1]) { const sp = open ? 1.7 : 1; K.line(c, [[x + ux * 8 * s + tx * g * 5 * s, y + uy * 8 * s + ty * g * 5 * s], [x + tx * g * w * sp, y + ty * g * w * sp]], K.INK, 5); K.line(c, [[x + ux * 8 * s + tx * g * 5 * s, y + uy * 8 * s + ty * g * 5 * s], [x + tx * g * w * sp, y + ty * g * w * sp]], '#cfd8e6', 2.8); }
    K.disc(c, x + ux * 9 * s, y + uy * 9 * s, 5 * s, '#5d7196', K.EDGE, 1.4); }
  Potd.add({
    id: 'sph4u-03-rim-release', course: 'SPH4U', ch: 3, diff: 2, title: 'A ball let go from a merry-go-round',
    q: 'Seen from above, which path does the ball take?', lede: 'A merry-go-round spins counterclockwise. A holder on its rim lets go of the ball at the spot shown.',
    picks: [{ a: '1', label: 'Path 1', n: '1' }, { a: '2', label: 'Path 2', n: '2' }, { a: '3', label: 'Path 3', n: '3' }], right: '2',
    ok: 'Right! It goes straight along the tangent.', no: 'Not quite. It goes straight along the tangent.',
    mis: 'Once let go, it doesn’t fly outward or keep curving.', why: 'At that moment it is moving along the tangent, and with nothing pulling it to the centre it keeps that velocity.',
    aria: 'Seen from above at night, a merry-go-round on a sand pad in a park spins counterclockwise. A ball sits in a holder on its rim at the bottom, with a green arrow pointing right along the rim. Three dashed paths start at the ball: 1 goes straight down away from the centre, 2 goes straight right, 3 curves up to the right.',
    view: { x: [-2.7, 5.4], y: [-4.05, 2.95], nar: { x: [-2.65, 5.6], y: [-4.05, 2.95] } }, T, rate: 0.5, hold: 1.4, note: 'No friction',
    still(c, E) { ground(c, E); },
    frame(c, E, S) {
      const { X, Y, k, nar, W } = E, go = S.st !== 'ask', t = S.t, phi = W0 * t, E2 = ends(E), br = nar ? 9 : 11;
      mgr(c, E, phi + 0.75, false); holder(c, E, -Math.PI / 2 + phi, go);
      if (!go) turning(c, E, 0.4, 1.3);
      for (const id of ['1', '2', '3']) K.dashed(c, path(E, id), S.st === 'done' ? (id === this.right ? 0.7 : 0.25) : 0.62);
      for (const id of ['1', '2', '3']) { c.globalAlpha = S.st === 'done' && id !== this.right && id !== S.pick ? 0.45 : 1; K.badge(c, E, id, ...E2[id], go && id === S.pick); c.globalAlpha = 1; }
      if (go) for (let s = 0.3; s < t - 0.05; s += 0.3) K.ball(c, E, X(V * s), Y(-R), '#ffd60a', '', 0.32, br);
      const bx = X(V * t), by = Y(-R); K.ball(c, E, bx, by, '#ffd60a', '', 1, br);
      if (t < T - 0.1) K.arrow(c, bx + br + 3, by, bx + br + 3 + V * k * 0.38, by, '#3ddc84', nar ? 2.5 : 3);
      K.txt(c, E, 'v = ' + V.toFixed(1) + ' m/s', W - 12, 10, { a: 'right', b: 'top' });
    },
    hit(x, y, E) { const E2 = ends(E); let best = null, d0 = 18; for (const id of ['1', '2', '3']) { const d = E.K.near(x, y, [...path(E, id).slice(10), E2[id]]); if (d < d0) { d0 = d; best = id; } } return best; },
  });
}
