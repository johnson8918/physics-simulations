/* sph3u-05-two-tracks (puzzle of the day) */
/* SPH3U Ch 5: two frictionless coaster tracks from A to B, one level and one that dips 2.0 m and comes back up. Both cars pass A at 3.0 m/s.
   Level car: t = 8.0 m / 3.0 m/s = 2.67 s. Dipping car (track y = 2.5 - 2.0 sin²(180° (x - 1) / 8) from x = 1 to 9 m): speed from energy, v = √(3.0² + 2(9.81)(drop)), up to 6.9 m/s at the bottom;
   adding ds / v along the track gives about 1.9 s. Both reach B at 3.0 m/s, since B is at the same height as A. */
{
  const K = Potd.kit, V0 = 3, A = 1, B = 9, YT = 5, YB = 2.5, D = 2;
  /* a frictionless run along a curve f(u), u from 0 to 1 in metres: speed from energy at each point, time by adding ds / v. at(t) gives the place, the table index and the speed */
  const glide = (f, v0, n = 800) => { const P = [], T = [0]; for (let i = 0; i <= n; i++) P.push(f(i / n)); const y0 = P[0][1], sp = y => Math.sqrt(Math.max(1e-9, v0 * v0 + 2 * 9.81 * (y0 - y)));
    for (let i = 1; i <= n; i++) T.push(T[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]) / sp((P[i][1] + P[i - 1][1]) / 2));
    const at = t => { if (t >= T[n]) return { p: P[n], i: n, v: sp(P[n][1]) }; let a = 0, b = n; while (b - a > 1) { const m = (a + b) >> 1; T[m] <= t ? a = m : b = m; } const q = (t - T[a]) / (T[b] - T[a] || 1), p = [K.mix(P[a][0], P[b][0], q), K.mix(P[a][1], P[b][1], q)]; return { p, i: a, v: sp(p[1]) }; };
    return { P, T, end: T[n], at, n }; };
  /* the track's direction at table index i, in pixels (y down) */
  const tilt = (E, g, i) => { const a = E.P(g.P[Math.max(0, i - 2)]), b = E.P(g.P[Math.min(g.n, i + 2)]); return Math.atan2(b[1] - a[1], b[0] - a[0]); };
  /* the roller-coaster demo's car (PotdArt.coaster): its two sets of wheels sit on the rail at pixel points [x, y, angle], 16 s px either side of the middle; riders ride along (ghosts go empty) */
  const SC = E => E.nar ? 0.62 : 0.85, RAIL = E => E.nar ? 2.2 : 3;
  function cart(c, E, back, front, col, al = 1, roll = 0) { c.save(); c.globalAlpha *= al; PotdArt.coaster(c, back, front, SC(E), { col, rail: RAIL(E), roll, empty: al < 1, grip: true }); c.restore(); }
  /* the roller-coaster demo's track (PotdArt.tube): a light rail on a red spine, the pixel points given are the rail's top */
  const rail = (c, E, pts) => { const q = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], g = Math.atan2(b[1] - a[1], b[0] - a[0]); return [p[0], p[1], -Math.sin(g), Math.cos(g)]; }); PotdArt.tube(c, q, E.nar ? 4.5 : 7, RAIL(E)); };
  /* the place on a table of pixel points that is l px along it from index i (l may be negative), with the track's angle there */
  const along = (pp, i, l) => { const d = l < 0 ? -1 : 1; let j = i, left = Math.abs(l); while (left > 0 && j + d >= 0 && j + d < pp.length) { const s0 = Math.hypot(pp[j + d][0] - pp[j][0], pp[j + d][1] - pp[j][1]); if (s0 >= left) { const u = left / s0; const p = [K.mix(pp[j][0], pp[j + d][0], u), K.mix(pp[j][1], pp[j + d][1], u)]; const g = d > 0 ? Math.atan2(pp[j + d][1] - pp[j][1], pp[j + d][0] - pp[j][0]) : Math.atan2(pp[j][1] - pp[j + d][1], pp[j][0] - pp[j + d][0]); return [p[0], p[1], g]; } left -= s0; j += d; }
    const e = pp[j], f = pp[Math.max(0, Math.min(pp.length - 1, j - d))], g = d > 0 ? Math.atan2(e[1] - f[1], e[0] - f[0]) : Math.atan2(f[1] - e[1], f[0] - e[0]); return [e[0] + d * left * Math.cos(g), e[1] + d * left * Math.sin(g), g]; };
  /* a painted steel bar, as the demos draw stands: flat fill, a darker band, a light strip, a light outline */
  const bar = (c, l, t, w, h, col = '#4b5f80') => { const A = PotdArt, v = h > w; A.rbox(c, l, t, w, h, 1.5, col, null); c.fillStyle = A.shade(col, -0.3); if (v) c.fillRect(l + w * 0.62, t + 1, w * 0.38 - 1, h - 2); else c.fillRect(l + 1, t + h * 0.62, w - 2, h * 0.38 - 1); c.fillStyle = A.shade(col, 0.4); if (v) c.fillRect(l + 1.5, t + 2, Math.max(1.2, w * 0.16), h - 4); else c.fillRect(l + 2, t + 1.5, w - 4, Math.max(1.2, h * 0.16)); A.rbox(c, l, t, w, h, 1.5, null, '#dfe6f2', 1.2); };
  const low = x => YB - D * Math.sin(Math.PI * (x - A) / (B - A)) ** 2;
  const gD = glide(u => { const x = A + (B - A) * u; return [x, low(x)]; }, V0), TD = gD.end, TL = (B - A) / V0;
  Potd.add({
    id: 'sph3u-05-two-tracks', course: 'SPH3U', ch: 5, diff: 5, title: 'Level track or dip',
    q: 'Which car reaches B first?', lede: 'Both cars pass A at 3.0 m/s. One track is level and the other dips down and back up.',
    picks: [{ a: 'Y', label: 'Yellow car', dot: '#ffd60a' }, { a: 'C', label: 'Blue car', dot: '#22b8f0' }, { a: 'S', label: 'Same time' }], right: 'C',
    ok: 'Right! The blue car wins, and both reach B at 3.0 m/s.', no: 'Not quite. The blue car wins, and both reach B at 3.0 m/s.',
    mis: 'A longer track isn’t always a slower trip.', why: 'Going down the dip trades height for speed, so the blue car is faster most of the way, then slows back to 3.0 m/s at B.',
    aria: 'At night by the Rideau River, two coaster tracks run from line A to line B. The yellow car’s track is level. The blue car’s track lower down dips into a valley and climbs back to its starting height. Both cars are at A, moving right.',
    view: { x: [-0.8, 11.2], y: [-0.8, 6.8] }, T: TL + 0.05, rate: 0.5, hold: 1.4, note: 'No friction',
    still(c, E) {
      const { W, nar, k, X, Y } = E, gy = Y(0);
      K.night(c, E, { fb: Y(1.6), river: gy, moon: [W * 0.5, nar ? 30 : 38], clouds: [[0.68, nar ? 30 : 34, nar ? 0.38 : 0.55, 1, 1], [0.2, Y(3.6), nar ? 0.3 : 0.45, 2, 0]] });
      K.lawn(c, E, gy); K.bush(c, X(10.2), gy + 1, k / 34); K.bush(c, X(-0.3), gy + 1, k / 40);
      /* posts and rails */
      const post = (x, y, w = 0.14) => bar(c, X(x) - w * k / 2, Y(y), w * k, gy - Y(y) - 2, '#3a4b68');
      for (const x of [0.6, 3, 5, 7, 9.4]) post(x, x < A ? YB : x > B ? YB : low(x));
      for (const x of [-0.25, 10.25]) post(x, YT, 0.2);
      bar(c, X(-0.4), Y(YT) + 6, 10.8 * k, 0.12 * k);
      rail(c, E, [[X(-0.4), Y(YT)], [X(10.4), Y(YT)]]);
      rail(c, E, [[X(0.12), Y(YB)], [X(0.7), Y(YB)], ...gD.P.filter((_, i) => i % 8 === 0).map(E.P), E.P([B, YB]), [X(9.4), Y(YB)], [X(9.9), Y(YB)]]);
      for (const x of [0.12, 9.9]) PotdArt.rbox(c, X(x) - 3, Y(YB) - 9, 6, 10, 1.5, '#e5484d', '#dfe6f2', 1.2);
      /* the start and finish lines */
      for (const [x, s] of [[A, 'A'], [B, 'B']]) { K.line(c, [[X(x), Y(5.9)], [X(x), Y(0.1)]], 'rgba(255,255,255,.55)', 1.6, [6, 6]); K.txt(c, E, s, X(x), Y(-0.36), { a: 'center', s: nar ? 15 : 17, w: 800 }); }
    },
    frame(c, E, S) {
      const { X, Y, nar, k } = E, go = S.st !== 'ask', t = S.t, lift = nar ? 5.5 : 7;
      const level = q => [Math.min(B, A + V0 * q), YT], dip = q => gD.at(Math.min(q, TD));
      /* the dip track in pixels, with the flat run in and out, for placing each car's two sets of wheels */
      if (!E.dipPx || E.dipK !== k) { E.dipK = k; E.dipPx = [E.P([A - 0.6, YB]), ...gD.P.map(E.P), E.P([B + 0.6, YB])]; }
      const hw = 16 * SC(E), onLevel = (q, col, al) => { const [x, y] = E.P(level(q)); cart(c, E, [x - hw, y, 0], [x + hw, y, 0], col, al, (x - X(A))); };
      const onDip = (q, col, al) => { const d = dip(q), [x, y] = E.P(d.p), i = d.i + 1, pp = E.dipPx, a0 = pp[i], s0 = Math.hypot(x - a0[0], y - a0[1]), sg = (x >= a0[0] ? 1 : -1); cart(c, E, along(pp, i, sg * s0 - hw), along(pp, i, sg * s0 + hw), col, al, q * 40); };
      if (go) for (let s = 0.5; s < t; s += 0.5) { if (s < TL) onLevel(s, '#ffd60a', 0.3); if (s < TD) onDip(s, '#22b8f0', 0.3); }
      onLevel(t, '#ffd60a', 1); onDip(t, '#22b8f0', 1);
      /* speed arrows: at the start, and at B once each car is there */
      const arr = (p, v, done) => { const [x, y] = E.P(p), L = v * k * 0.3; K.arrow(c, x + (nar ? 22 : 30), y - (nar ? 8 : 10), x + (nar ? 22 : 30) + L, y - (nar ? 8 : 10), '#3ddc84', nar ? 2.5 : 3); };
      if (!go) { arr([A, YT], V0); arr([A, YB], V0); K.txt(c, E, '3.0 m/s', X(A) + (nar ? 22 : 30) + V0 * k * 0.3 + 6, Y(YT) - (nar ? 8 : 10), {}); K.txt(c, E, '3.0 m/s', X(A) + (nar ? 22 : 30) + V0 * k * 0.3 + 6, Y(YB) - (nar ? 8 : 10), {}); }
      if (go && t >= TD) { arr([B, YB], V0); K.txt(c, E, TD.toFixed(2) + ' s', X(B), Y(YB) - (nar ? 34 : 44), { a: 'center' }); }
      if (go && t >= TL) { arr([B, YT], V0); K.txt(c, E, TL.toFixed(2) + ' s', X(B), Y(YT) - (nar ? 34 : 44), { a: 'center' }); }
      K.txt(c, E, 't = ' + t.toFixed(2) + ' s', E.W - 12, 10, { a: 'right', b: 'top' });
    },
    hit(x, y, E) { const d = yy => Math.hypot(x - E.X(A), y - E.Y(yy) + 12); return d(YT) < 30 ? 'Y' : d(YB) < 30 ? 'C' : null; },
  });
}
