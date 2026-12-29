/* sph4u-03-roll-outward (puzzle of the day) */
/* SPH4U Ch 3: seen from above, a merry-go-round (radius 2.0 m) turns counterclockwise at 0.90 rad/s. A ball rolls from the very centre at 1.5 m/s along a painted line.
   At the centre the floor isn't moving, so the ball's velocity seen from the ground is just 1.5 m/s along the line's first direction. With no friction nothing pushes it sideways,
   so from the ground it goes straight: 1.5 m/s for 2.1 s = 3.2 m, while the platform turns 0.90 x 2.1 = 1.9 rad (110°) under it. A rider would see it curve, but that is the platform turning. */
{
  const K = Potd.kit, R = 2.0, W0 = 0.9, V = 1.5, XE = 3.2, T = XE / V;
  /* the three choices, as ground paths from the centre: 1 straight, 2 bending with the turn, 3 bending against it (the bends are drawn gentler than the turn) */
  const PATHS = { 1: q => [XE * q, 0], 2: q => { const t = q * 2.4 / V; return [V * t * Math.cos(0.55 * t), V * t * Math.sin(0.55 * t)]; }, 3: q => { const t = q * 2.4 / V; return [V * t * Math.cos(0.55 * t), -V * t * Math.sin(0.55 * t)]; } };
  const path = (E, id, n = 40) => Array.from({ length: n + 1 }, (_, i) => E.P(PATHS[id](0.12 + 0.88 * i / n)));
  const ends = E => { const o = E.nar ? 16 : 20; const e = id => E.P(PATHS[id](1)); return { 1: [E.P([XE, 0])[0] + o + (E.nar ? 18 : 22), E.P([XE, 0])[1]], 2: out(2), 3: out(3) }; function out(id) { const [cx, cy] = E.P([0, 0]), [x, y] = e(id), d = Math.hypot(x - cx, y - cy), L = (R + 0.45) * E.k + (E.nar ? 16 : 19); return [cx + (x - cx) / d * L, cy + (y - cy) / d * L]; } };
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
  Potd.add({
    id: 'sph4u-03-roll-outward', course: 'SPH4U', ch: 3, diff: 5, title: 'A ball rolled out on a merry-go-round',
    q: 'Seen from the ground, which path does the ball take?', lede: 'A merry-go-round turns counterclockwise. A ball starts at the centre and rolls out along the painted yellow line.',
    picks: [{ a: '1', label: 'Path 1', n: '1' }, { a: '2', label: 'Path 2', n: '2' }, { a: '3', label: 'Path 3', n: '3' }], right: '1',
    ok: 'Right! It goes straight, and the line turns away.', no: 'Not quite. It goes straight, and the line turns away.',
    mis: 'A turning floor doesn’t steer a rolling ball.', why: 'Nothing pushes the ball sideways, so it keeps going straight while the platform and its line turn underneath it.',
    aria: 'Seen from above at night, a merry-go-round on a sand pad in a park turns counterclockwise. A ball sits at its centre on a painted yellow line that points right, with a green arrow along the line. Three dashed paths start at the ball: 1 goes straight right, 2 curves up, 3 curves down.',
    view: { x: [-2.9, 4.6], y: [-2.75, 2.75], nar: { x: [-2.65, 4.45], y: [-2.85, 2.85] } }, T, rate: 0.5, hold: 1.4, note: 'No friction',
    still(c, E) { ground(c, E); },
    frame(c, E, S) {
      const { X, Y, P, k, nar, W, r } = E, go = S.st !== 'ask', t = S.t, phi = W0 * t, E2 = ends(E), br = nar ? 9 : 11;
      mgr(c, E, phi, true);
      if (!go) turning(c, E, 2.0, 2.9);
      for (const id of ['1', '2', '3']) K.dashed(c, path(E, id), S.st === 'done' ? (id === this.right ? 0.7 : 0.25) : 0.62);
      for (const id of ['1', '2', '3']) { c.globalAlpha = S.st === 'done' && id !== this.right && id !== S.pick ? 0.45 : 1; K.badge(c, E, id, ...E2[id], go && id === S.pick); c.globalAlpha = 1; }
      if (go) for (let s = 0.3; s < t - 0.05; s += 0.3) K.ball(c, E, X(V * s), Y(0), '#ffd60a', '', 0.32, br);
      const bx = X(V * t), by = Y(0); K.ball(c, E, bx, by, '#ffd60a', '', 1, br);
      if (t < T - 0.1) K.arrow(c, bx + br + 3, by - (go ? 0 : 0), bx + br + 3 + V * k * 0.5, by, '#3ddc84', nar ? 2.5 : 3);
      K.txt(c, E, 'Turned ' + Math.round(phi * 180 / Math.PI) + '°', W - 12, 10, { a: 'right', b: 'top' });
    },
    hit(x, y, E) { const E2 = ends(E); let best = null, d0 = 18; for (const id of ['1', '2', '3']) { const d = E.K.near(x, y, [...path(E, id).slice(8), E2[id]]); if (d < d0) { d0 = d; best = id; } } return best; },
  });
}
