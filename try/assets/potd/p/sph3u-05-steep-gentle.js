/* sph3u-05-steep-gentle (puzzle of the day) */
/* SPH3U Ch 5: two balls start from rest 3.0 m up, one on a steep curved slide and one on a gentle curved slide, no friction.
   Energy: mgh = ½mv², so v = √(2(9.81)(3.0)) = 7.67 m/s at the bottom of both. The steep one gets there first (about 0.9 s against 1.7 s, from adding ds / v along each curve). */
{
  const K = Potd.kit, H0 = 3.25, YB = 0.25, VB = Math.sqrt(2 * 9.81 * (H0 - YB));
  /* a frictionless run along a curve f(u), u from 0 to 1 in metres: speed from energy at each point, time by adding ds / v. at(t) gives the place, the table index and the speed */
  const glide = (f, v0, n = 800) => { const P = [], T = [0]; for (let i = 0; i <= n; i++) P.push(f(i / n)); const y0 = P[0][1], sp = y => Math.sqrt(Math.max(1e-9, v0 * v0 + 2 * 9.81 * (y0 - y)));
    for (let i = 1; i <= n; i++) T.push(T[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]) / sp((P[i][1] + P[i - 1][1]) / 2));
    const at = t => { if (t >= T[n]) return { p: P[n], i: n, v: sp(P[n][1]) }; let a = 0, b = n; while (b - a > 1) { const m = (a + b) >> 1; T[m] <= t ? a = m : b = m; } const q = (t - T[a]) / (T[b] - T[a] || 1), p = [K.mix(P[a][0], P[b][0], q), K.mix(P[a][1], P[b][1], q)]; return { p, i: a, v: sp(p[1]) }; };
    return { P, T, end: T[n], at, n }; };
  /* the track's direction at table index i, in pixels (y down) */
  const tilt = (E, g, i) => { const a = E.P(g.P[Math.max(0, i - 2)]), b = E.P(g.P[Math.min(g.n, i + 2)]); return Math.atan2(b[1] - a[1], b[0] - a[0]); };
  /* where a ball of pixel radius r sits on a track table at index i, point p: pushed off the rail toward the curve's inside (up on a flat part) */
  const ride = (E, g, i, p, r) => { const a = E.P(g.P[Math.max(0, i - 3)]), b = E.P(g.P[Math.min(g.n, i + 3)]), m = E.P(g.P[i]), tx = b[0] - a[0], ty = b[1] - a[1], l = Math.hypot(tx, ty) || 1; let nx = ty / l, ny = -tx / l; const cx = a[0] + b[0] - 2 * m[0], cy = a[1] + b[1] - 2 * m[1];
    if (Math.hypot(cx, cy) > 0.02 ? nx * cx + ny * cy < 0 : ny > 0) { nx = -nx; ny = -ny; } const [x, y] = E.P(p); return [x + nx * (r + 3), y + ny * (r + 3)]; };
  /* steep: part of an ellipse from 20° below its right end round to its bottom, then flat. gentle: a long parabola, then flat */
  const f0 = -32 * Math.PI / 180, ax = 1.6, ay = (H0 - YB) / (1 - Math.sin(-f0) * 0), CX = -1.0 - ax * Math.cos(f0);
  const steep = u => { const s1 = 0.5; if (u > s1) return [CX - (u - s1) / (1 - s1) * 5, YB]; const f = f0 + (-Math.PI / 2 - f0) * (u / s1), ry = (H0 - YB) / (1 + Math.sin(f0)); return [CX + ax * Math.cos(f), YB + ry + ry * Math.sin(f)]; };
  const gentle = u => { const s1 = 0.7, L = 5.9; if (u > s1) return [1.0 + L + (u - s1) / (1 - s1) * 4, YB]; const q = u / s1; return [1.0 + L * q, YB + (H0 - YB) * (1 - q) ** 2]; };
  const gS = glide(steep, 0), gG = glide(gentle, 0), bot = g => { for (let i = 0; i <= g.n; i++) if (g.P[i][1] <= YB + 1e-6) return g.T[i]; return g.end; }, TS = bot(gS), TG = bot(gG), GS = -2.75, GG = 7.05;
  const pass = (g, x, dir) => { for (let i = 0; i <= g.n; i++) if (dir * (g.P[i][0] - x) >= 0) return g.T[i]; return g.end; }, PS = pass(gS, GS, -1), PG = pass(gG, GG, 1);
  /* a painted steel bar, as the demos draw stands: flat fill, a darker band, a light strip, a light outline */
  const bar = (c, l, t, w, h, col = '#4b5f80') => { const A = PotdArt, v = h > w; A.rbox(c, l, t, w, h, 1.5, col, null); c.fillStyle = A.shade(col, -0.3); if (v) c.fillRect(l + w * 0.62, t + 1, w * 0.38 - 1, h - 2); else c.fillRect(l + 1, t + h * 0.62, w - 2, h * 0.38 - 1); c.fillStyle = A.shade(col, 0.4); if (v) c.fillRect(l + 1.5, t + 2, Math.max(1.2, w * 0.16), h - 4); else c.fillRect(l + 2, t + 1.5, w - 4, Math.max(1.2, h * 0.16)); A.rbox(c, l, t, w, h, 1.5, null, '#dfe6f2', 1.2); };
  Potd.add({
    id: 'sph3u-05-steep-gentle', course: 'SPH3U', ch: 5, diff: 3, title: 'Steep slide or gentle slide',
    q: 'Which ball is faster at the bottom?', lede: 'Both balls start from rest at the same height. A gate at the bottom of each slide reads the speed.',
    picks: [{ a: 'Y', label: 'Steep slide', dot: '#ffd60a' }, { a: 'C', label: 'Gentle slide', dot: '#22b8f0' }, { a: 'S', label: 'Same speed' }], right: 'S',
    ok: 'Right! Both reach the bottom at 7.7 m/s.', no: 'Not quite. Both reach the bottom at 7.7 m/s.',
    mis: 'The speed at the bottom depends only on the drop.', why: 'With no friction, every joule of Eg lost becomes Ek. The same 3.0 m drop gives the same speed, whatever the shape.',
    aria: 'At night in a park by the Rideau River, a tower holds two curved slides from the same height. The yellow ball sits at the top of a short, steep slide going left. The blue ball sits at the top of a long, gentle slide going right. A speed gate stands at the bottom of each.',
    view: { x: [-4.1, 7.9], y: [-0.85, 6.9] }, T: Math.max(PS, PG) + 0.25, rate: 0.5, hold: 1.4, note: 'No friction',
    still(c, E) {
      const { W, nar, k, X, Y } = E, gy = Y(0);
      K.night(c, E, { fb: Y(1.5), river: gy, moon: [W * 0.62, nar ? 32 : 40], clouds: [[0.3, nar ? 32 : 36, nar ? 0.38 : 0.55, 1, 1], [0.86, Y(4.4), nar ? 0.3 : 0.45, 2, 0]] });
      K.lawn(c, E, gy); K.pine(c, X(-3.45), gy + 1, k * 3.2 / 44); K.bush(c, X(3.6), gy + 1, k / 34);
      /* the tower */
      const post = (x, y, w = 0.16) => bar(c, X(x) - w * k / 2, Y(y), w * k, gy - Y(y) - 2, '#3a4b68');
      for (let y = 0.6; y < H0 - 0.5; y += 0.55) { K.line(c, [[X(-0.7), Y(y)], [X(0.7), Y(y)]], K.INK, 4.4); K.line(c, [[X(-0.7), Y(y)], [X(0.7), Y(y)]], '#8fa2c2', 2.4); }
      post(-0.8, H0 - 0.1, 0.2); post(0.8, H0 - 0.1, 0.2); bar(c, X(-1.0), Y(H0 + 0.02), 2.0 * k, 0.2 * k);
      for (const [g, xs] of [[gS, [-1.9, -2.4]], [gG, [1.5, 3, 4.6, 6.2]]]) for (const x of xs) { let i = 0; while (i < g.n && Math.abs(g.P[i][0] - x) > 0.03) i++; post(x, g.P[i][1] - 0.05, 0.12); }
      for (const g of [gS, gG]) { const pts = g.P.filter((_, i) => i % 6 === 0).map(E.P); K.line(c, pts, K.INK, 8); K.line(c, pts, '#b8c6dc', 4.6); }
      /* the level line through both starts */
      K.line(c, [[X(-3.9), Y(H0 + 0.05)], [X(7.7), Y(H0 + 0.05)]], 'rgba(255,255,255,.4)', 1.4, [6, 6]);
      K.txt(c, E, '3.0 m drop', X(7.7), Y(H0 + 0.05) - (nar ? 13 : 16), { a: 'right' });
      /* the speed gates: two posts and a beam over each bottom */
      for (const x of [GS, GG]) { const h = nar ? 34 : 42; bar(c, X(x) - 3, gy - h, 6, h - 2); PotdArt.rbox(c, X(x) - 10, gy - h - 9, 20, 10, 2.5, '#24344f', '#c3cfe2', 1.3); c.fillStyle = '#3a4b68'; c.fillRect(X(x) - 8, gy - h - 4, 16, 3); K.disc(c, X(x) - 4, gy - h - 4.5, 2.4, '#ff6b60', '#0a101d', 0.8); K.disc(c, X(x) + 4, gy - h - 4.5, 1.6, '#3ddc84'); }
    },
    frame(c, E, S) {
      const { X, Y, r, nar, k, W } = E, go = S.st !== 'ask', t = S.t, gy = Y(0);
      const put = (g, q, col, a, lab) => { const s = g.at(q); if (s.p[0] < (a < 1 ? -3.7 : -4.6) || s.p[0] > (a < 1 ? 7.5 : 8.4)) return; const [x, y] = ride(E, g, s.i, s.p, r); K.ball(c, E, x, y, col, lab, a); };
      if (go) for (let s = 0.2; s < t; s += 0.2) { put(gS, s, '#ffd60a', 0.3); put(gG, s, '#22b8f0', 0.3); }
      put(gS, t, '#ffd60a', 1, 'A'); put(gG, t, '#22b8f0', 1, 'B');
      /* each gate's reading, on the lawn under it, once its ball has gone through */
      const h = nar ? 34 : 42, rd = (x, on, a) => { const s = on ? VB.toFixed(1) + ' m/s' : '0.0 m/s'; K.txt(c, E, s, Math.max(10 + 40, Math.min(W - 44, X(x))), gy + (nar ? 12 : 16), { a: 'center', c: on ? '#ffffff' : 'rgba(233,238,246,.6)' }); };
      rd(GS, go && t >= PS); rd(GG, go && t >= PG);
      K.txt(c, E, 't = ' + t.toFixed(2) + ' s', W - 12, 10, { a: 'right', b: 'top' });
    },
    hit(x, y, E) { const d = (g) => { const [a, b] = ride(E, g, 0, g.P[0], E.r); return Math.hypot(x - a, y - b); }; return d(gS) < E.r + 16 ? 'Y' : d(gG) < E.r + 16 ? 'C' : null; },
  });
}
