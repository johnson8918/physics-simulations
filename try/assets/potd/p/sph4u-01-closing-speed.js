/* sph4u-01-closing-speed (puzzle of the day) */
/* SPH4U Ch 1: two cars drive toward each other in opposite lanes at 60 km/h and 40 km/h. How fast does the gap between them close?
   Numbers: 60 km/h = 16.7 m/s, 40 km/h = 11.1 m/s. Relative to either car the other comes at 16.7 + 11.1 = 27.8 m/s = 100 km/h.
   The fronts start 130 m apart and line up after 130 / 27.8 = 4.7 s, 78 m from the yellow car's start. Ticks mark each front every 1 s.
   The cars are drawn bigger than to scale; the positions of their fronts are to scale. Shown 2 times faster. */
{
  const VA = 60 / 3.6, VB = 40 / 3.6, G0 = 130, XA = 12, T = G0 / (VA + VB);
  const fa = t => XA + VA * t, fb = t => XA + G0 - VB * t;
  /* the motion-graphs demo's car (PotdArt.car): x the centre, yb the road under the wheels, L long, dir 1 faces right; d = px driven (turns the wheels) */
  const car = (c, K, x, yb, L, col, dir = 1, a = 1, d = 0) => window.PotdArt.car(c, x, yb, L, { col, dir, a, roll: d / (6.8 * L / 73) });
  Potd.add({
    id: 'sph4u-01-closing-speed', course: 'SPH4U', ch: 1, diff: 1, title: 'Closing speed',
    q: 'How fast does the gap between the cars close?', lede: 'Two cars drive toward each other in opposite lanes, one at 60 km/h and one at 40 km/h.',
    picks: [{ a: '20', label: '20 km/h' }, { a: '100', label: '100 km/h' }, { a: '60', label: '60 km/h' }], right: '100',
    ok: 'Right! The gap closes at 100 km/h.', no: 'Not quite. The gap closes at 100 km/h.',
    mis: 'Coming toward each other, the speeds add, not subtract.', why: 'Each second both cars eat into the same gap, 16.7 m from one side and 11.1 m from the other, so it shrinks by 27.8 m every second.',
    aria: 'At night on a two lane road by the Ottawa River, a yellow car on the left faces right in the far lane, and a cyan car on the right faces left in the near lane. A dashed line marks the 130 m gap between their fronts.',
    view: { x: [-18, 178], y: [-34, 66], nar: { x: [-26, 182], y: [-40, 92] } }, T, rate: 2, hold: 1.6, note: '', slow: '2× faster',
    setup(E) { const { nar } = E; E.L = nar ? 50 : 68; E.rd = Math.max(26, E.k * 10); E.yA = E.Y(0) + E.rd * 0.42; E.yB = E.Y(0) + E.rd * 0.92; E.u = nar ? 0.9 : 1.2; },
    still(c, E) {
      const K = E.K, { W, H, nar, k, X, Y, rd } = E, gy = Y(0);
      K.night(c, E, { fb: gy - (nar ? 34 : 40), river: gy - 4, tower: X(nar ? 166 : 162), moon: [W * (nar ? 0.2 : 0.3), nar ? 40 : 46], clouds: [[0.56, nar ? 80 : 88, nar ? 0.38 : 0.6, 1, 1], [0.1, nar ? 104 : 112, nar ? 0.32 : 0.5, 2, 0]] });
      K.lawn(c, E, gy - 4, { edge: false }); K.box(c, -2, gy, W + 4, rd, '#3b4252', null);
      K.line(c, [[0, gy], [W, gy]], '#8a93a6', 1.6); K.line(c, [[0, gy + rd * 0.5], [W, gy + rd * 0.5]], 'rgba(214,220,232,.55)', 1.6, [12, 12]); K.line(c, [[0, gy + rd], [W, gy + rd]], '#20262f', 1.4);
    },
    frame(c, E, S) {
      const K = E.K, { X, Y, nar, W, L, yA, yB, u, rd } = E, going = S.st !== 'ask', t = going ? Math.min(S.t, T) : 0, a = X(fa(t)), b = X(fb(t));
      /* ticks under each front every second */
      if (going) for (let s = 0; s <= t + 1e-9; s += 1) { K.line(c, [[X(fa(s)), yA + 1], [X(fa(s)), yA + 7]], '#ffd60a', 2.6); K.line(c, [[X(fb(s)), yB + 1], [X(fb(s)), yB + 6]], '#22b8f0', 2.2); }
      car(c, K, a - L / 2, yA, L, '#ffd60a', 1, 1, a - X(fa(0))); car(c, K, b + L / 2, yB, L, '#22b8f0', -1, 1, X(fb(0)) - b);
      /* each car's speed above it, and before the start, its velocity */
      const ly = Y(0) - L * 0.5 - (nar ? 26 : 30);
      K.txt(c, E, '60 km/h', a - L / 2, yA - L * 0.4 - (nar ? 10 : 12), { a: 'center', c: '#ffd60a', s: nar ? 12 : 14 }); K.txt(c, E, '40 km/h', b + L / 2, yB + (nar ? 18 : 21), { a: 'center', c: '#22b8f0', s: nar ? 12 : 14 });
      if (!going) { const y = yA - L * 0.2; K.arrow(c, a + 4, y, a + 4 + 60 * u, y, '#3ddc84', nar ? 2.5 : 3); K.arrow(c, b - 4, yB - L * 0.2, b - 4 - 40 * u, yB - L * 0.2, '#3ddc84', nar ? 2.5 : 3); }
      /* the gap between the fronts */
      const gy = ly - (nar ? 18 : 22), g = (fb(t) - fa(t));
      if (b - a > 6) { K.line(c, [[a, gy], [b, gy]], 'rgba(255,255,255,.75)', 1.6, [6, 5]); for (const x of [a, b]) K.line(c, [[x, gy - 6], [x, gy + 6]], 'rgba(255,255,255,.75)', 1.6);
        if (b - a > (nar ? 70 : 90)) K.txt(c, E, Math.round(g) + ' m', (a + b) / 2, gy - (nar ? 12 : 14), { a: 'center' }); }
      const gap = nar ? 18 : 21, R = W - 12; K.txt(c, E, 't = ' + t.toFixed(1) + ' s', R, 10, { a: 'right', b: 'top' });
      if (S.after >= 0) { c.globalAlpha = K.clamp(S.after * 2, 0, 1); K.txt(c, E, 'Gap shrinks 27.8 m every second', R, 10 + gap, { a: 'right', b: 'top' }); K.txt(c, E, '= 100 km/h', R, 10 + 2 * gap, { a: 'right', b: 'top', c: '#ffd60a' }); c.globalAlpha = 1; }
    },
  });
}
