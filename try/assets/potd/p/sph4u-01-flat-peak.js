/* sph4u-01-flat-peak (puzzle of the day) */
/* SPH4U Ch 1: a car's v-t graph rises to a smooth peak and comes back down. At the peak, what is its acceleration?
   Numbers: v = 15 - 0.6 (t - 5)^2 m/s for 0 to 10 s, so a = slope = -1.2 (t - 5) m/s^2: +6.0 at the start, 0 at the peak (t = 5.0 s, v = 15 m/s), -6.0 at the end.
   Position d = 15 t - 0.2 ((t - 5)^3 + 125): 0 m, 50 m at the peak, 100 m at the end. The answer holds 0.8 s at the peak. Shown 2 times faster.
   The cyan line is the tangent at the moving dot; its slope is the acceleration. */
{
  const AX = '#cfd8e6', TK = '#aab6c8', TE = 10, TP = 5, PZ = 0.8, VM = 15, DM = 100;
  const v = t => VM - 0.6 * (t - TP) ** 2, acc = t => -1.2 * (t - TP), dist = t => 15 * t - 0.2 * ((t - TP) ** 3 + 125);
  const phys = t => (t < TP ? t : t < TP + PZ ? TP : Math.min(TE, t - PZ));
  /* the graph kit shared by the Ch 1 graph puzzles: a calm panel, white-ish axes with arrow tips, italic symbols */
  const F = (E, w, s) => `${w} ${s || (E.nar ? 13 : 15)}px "Hanken Grotesk",system-ui`;
  function axl(c, E, s, u, x, y) { c.font = F(E, 'italic 700'); const w1 = c.measureText(s).width; E.K.txt(c, E, s, x, y, { w: 'italic 700' }); E.K.txt(c, E, ' (' + u + ')', x + w1 + 2, y, { w: 600 }); }
  function panel(c, l, t, r, b) { c.beginPath(); c.roundRect(l, t, r - l, b - t, 10); c.fillStyle = 'rgba(140,170,220,.06)'; c.fill(); c.strokeStyle = 'rgba(140,170,220,.24)'; c.lineWidth = 1.2; c.stroke(); }
  function axes(c, E, g) {
    const K = E.K;
    for (const [q, s] of g.xt) { const x = g.x(q); K.line(c, [[x, g.z - 3], [x, g.z + 3]], AX, 1.2); K.txt(c, E, s, x, g.z + 13, { a: 'center', s: 12, w: 600, c: TK }); }
    for (const [q, s] of g.yt) { const y = g.y(q); K.line(c, [[g.l - 3, y], [g.l + 3, y]], AX, 1.2); K.txt(c, E, s, g.l - 7, y, { a: 'right', s: 12, w: 600, c: TK }); }
    K.line(c, [[g.l, g.b], [g.l, g.t - 5]], AX, 1.6); K.poly(c, [[g.l, g.t - 13], [g.l - 4.5, g.t - 4], [g.l + 4.5, g.t - 4]], AX);
    K.line(c, [[g.l, g.z], [g.r + 5, g.z]], AX, 1.6); K.poly(c, [[g.r + 13, g.z], [g.r + 4, g.z - 4.5], [g.r + 4, g.z + 4.5]], AX);
    axl(c, E, g.ys, g.yu, g.l + 11, g.t - 9); axl(c, E, g.xs, g.xu, g.r + 18, g.z);
  }
  /* the motion-graphs demo's car (PotdArt.car): x the centre, yb the road under the wheels, L long, dir 1 faces right; d = px driven (turns the wheels) */
  const car = (c, K, x, yb, L, col, dir = 1, a = 1, d = 0) => window.PotdArt.car(c, x, yb, L, { col, dir, a, roll: d / (6.8 * L / 73) });
  Potd.add({
    id: 'sph4u-01-flat-peak', course: 'SPH4U', ch: 1, diff: 3, title: 'At the peak of a v-t graph',
    q: 'At the peak, what is the car’s acceleration?', lede: 'The graph shows the car’s velocity for 10 s. It is flat right at its peak.',
    picks: [{ a: 'Z', label: 'Zero' }, { a: 'L', label: 'At its largest' }, { a: 'N', label: 'Negative' }], right: 'Z',
    ok: 'Right! It is zero at the peak.', no: 'Not quite. It is zero at the peak.',
    mis: 'The biggest velocity is not the biggest acceleration.', why: 'Acceleration is the slope of the v-t graph, and right at the peak the graph is flat for an instant, so the slope is zero.',
    aria: 'A yellow car on a road with a position scale. Below, its velocity-time graph curves up to a smooth peak of 15 m/s at 5 s and back down to zero at 10 s. A dot marks the peak.',
    view: { x: [0, 1], y: [0, 1] }, T: TE + PZ, rate: 2, hold: 1.4, note: '', slow: '2× faster',
    setup(E) {
      const { W, H, nar } = E, L = nar ? 44 : 58, lh = Math.round(L * 0.42 + 10), rt = nar ? 50 : 58;
      E.rd = { t: rt, lh, L, l: 30, r: W - (nar ? 50 : 62) }; /* the right end leaves room for the velocity arrow ahead of the car near 100 m */ E.rd.x = q => E.rd.l + q / DM * (E.rd.r - E.rd.l);
      const pt = rt + lh + (nar ? 30 : 34), g = { pt, pb: H - 8, l: nar ? 40 : 46, r: W - (nar ? 54 : 60), t: pt + (nar ? 28 : 32), b: H - (nar ? 30 : 32), xs: 't', xu: 's', ys: 'v', yu: 'm/s' };
      g.z = g.b; g.x = t => g.l + t / 10.6 * (g.r - g.l); g.y = q => g.b - q / 17.5 * (g.b - g.t); g.xt = [2, 4, 6, 8, 10].map(q => [q, String(q)]); g.yt = [5, 10, 15].map(q => [q, String(q)]); E.g = g;
    },
    still(c, E) {
      const K = E.K, { W } = E, R = E.rd, g = E.g; K.lab(c, E);
      K.box(c, 8, R.t, W - 16, R.lh, '#1d2a40', null); K.line(c, [[8, R.t], [W - 8, R.t]], '#8fa2c2', 1.4); K.line(c, [[8, R.t + R.lh], [W - 8, R.t + R.lh]], '#8fa2c2', 1.4);
      const y = R.t + R.lh; for (let q = 0; q <= DM; q += 10) { K.line(c, [[R.x(q), y], [R.x(q), y + (q % 50 ? 4 : 7)]], AX, 1.2); if (q % 50 === 0) K.txt(c, E, q + ' m', R.x(q), y + 16, { a: 'center', s: 12, w: 600, c: TK }); }
      panel(c, 8, g.pt, W - 8, g.pb); axes(c, E, g);
      K.line(c, Array.from({ length: 61 }, (_, i) => [g.x(TE * i / 60), g.y(v(TE * i / 60))]), '#ffd60a', 2.6);
    },
    frame(c, E, S) {
      const K = E.K, { nar, W } = E, R = E.rd, g = E.g, going = S.st !== 'ask', s = going && S.st !== 'done' ? phys(S.t) : TP, a = acc(s);
      /* the moment in question: the peak */
      K.line(c, [[g.x(TP), g.b - 1], [g.x(TP), g.y(VM) + 8]], 'rgba(255,255,255,.3)', 1.2, [4, 5]);
      /* the tangent at the dot: its slope is the acceleration */
      if (going) { const dt = 1.5, p = [[g.x(s - dt), g.y(v(s) - a * dt)], [g.x(s + dt), g.y(v(s) + a * dt)]]; c.save(); c.beginPath(); c.rect(g.l + 1, g.pt + 2, g.r + 6 - g.l, g.b - 1 - g.pt - 2); c.clip(); K.line(c, p, '#22b8f0', 2.4); c.restore(); } /* kept inside the panel and above the t-axis */
      K.disc(c, g.x(s), g.y(v(s)), nar ? 4.5 : 5.5, '#ffd60a', K.INK, 1.4);
      if (S.st === 'done') K.txt(c, E, 'slope = 0', g.x(TP), g.y(VM) - (nar ? 14 : 16), { a: 'center', c: '#9fdcf7' });
      /* the car on the road, with its velocity (green) and acceleration (cyan) */
      const x = R.x(dist(s)), yb = R.t + R.lh - 3, cy = yb - R.L * 0.22; car(c, K, x, yb, R.L, '#ffd60a', 1, 1, x - R.x(0));
      const u = nar ? 2.6 : 3.4, ua = nar ? 4.5 : 6; K.arrow(c, x + R.L / 2 + 4, cy, x + R.L / 2 + 4 + v(s) * u, cy, '#3ddc84', nar ? 2.5 : 3);
      if (going && Math.abs(a) > 0.25) { const ay = R.t - (nar ? 9 : 11), x0 = x; K.arrow(c, x0, ay, x0 + a * ua, ay, '#22b8f0', nar ? 2.5 : 3); }
      /* readings */
      const Rr = W - 12, sa = Math.abs(a) < 0.05 ? '0 m/s²' : (a > 0 ? '+' : '−') + Math.abs(a).toFixed(1) + ' m/s²';
      K.txt(c, E, 'v = ' + v(s).toFixed(1) + ' m/s', Rr, 10, { a: 'right', b: 'top', c: '#3ddc84' });
      K.txt(c, E, going ? 'a = ' + sa : 'a = ?', Rr - (nar ? 96 : 116), 10, { a: 'right', b: 'top', c: '#22b8f0' });
    },
  });
}
