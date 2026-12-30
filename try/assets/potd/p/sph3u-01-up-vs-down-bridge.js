/* sph3u-01-up-vs-down-bridge (puzzle of the day) */
/* SPH3U Ch 1: from a bridge over the Rideau River, ball A is launched upward and ball B downward at the same speed. Which hits the water faster?
   Numbers: both leave at 6.0 m/s from 10.0 m above the water, A at 70° above the horizontal (out to the left), B at 70° below it (out to the right),
   so neither falls back onto its launcher. No air: A rises 1.62 m, is back at the bridge's height after 1.15 s moving 6.0 m/s, and lands at 2.11 s;
   B lands at 0.96 s. Both hit at sqrt(6.0² + 2 × 9.81 × 10.0) = 15.2 m/s. The answer holds 0.5 s when A is back at the bridge's height. */
{
  const G = 9.81, H = 10, V0 = 6, D = Math.PI / 180, AA = 110 * D, AB = -70 * D, XA = -2, XB = 2;
  const vA = [V0 * Math.cos(AA), V0 * Math.sin(AA)], vB = [V0 * Math.cos(AB), V0 * Math.sin(AB)];
  const land = vy => (vy + Math.sqrt(vy * vy + 2 * G * H)) / G, TA = land(vA[1]), TB = land(vB[1]), TR = 2 * vA[1] / G, PZ = 0.5, VF = Math.sqrt(V0 * V0 + 2 * G * H);
  const phys = t => (t < TR ? t : t < TR + PZ ? TR : Math.min(TA, t - PZ));
  const pos = (x0, v, s) => [x0 + v[0] * s, H + v[1] * s - G * s * s / 2], vel = (v, s) => [v[0], v[1] - G * s];
  Potd.add({
    id: 'sph3u-01-up-vs-down-bridge', course: 'SPH3U', ch: 1, diff: 5, title: 'Thrown up or thrown down',
    q: 'Which ball hits the water faster?', lede: 'From a bridge over the Rideau River, ball A is launched upward and ball B downward, at the same speed.',
    picks: [{ a: 'A', label: 'Ball A', dot: '#ffd60a' }, { a: 'B', label: 'Ball B', dot: '#22b8f0' }, { a: 'S', label: 'Same speed' }], right: 'S',
    ok: 'Right! They hit the water at the same speed.', no: 'Not quite. They hit the water at the same speed.',
    mis: 'Throwing up first does not change the final speed.', why: 'Ball A comes back past the bridge moving down at its launch speed, so from there on it falls just like ball B.',
    aria: 'At night, two launchers sit on the wall of a stone bridge over the Rideau River, 10 m above the water. Launcher A points up and launcher B points down, both from the same height.',
    view: { x: [-12, 12], y: [-2.8, 14.2], nar: { x: [-9, 9], y: [-2.8, 14.2] } }, T: TA + PZ, rate: 0.5, hold: 1.4,
    setup(E) { E.m = E.nar ? 0.95 : 1.2; E.R = E.r + 13 * E.m; },
    still(c, E) {
      const K = E.K, { W, nar, k, X, Y, r } = E, wl = Y(0.15), pt = Y(H) + r + 3, dt = pt + 0.8 * k;
      K.night(c, E, { fb: Y(2.6), moon: false, clouds: [[nar ? 0.06 : 0.04, Y(5.6), nar ? 0.3 : 0.46, 2, 0], [nar ? 0.97 : 0.96, Y(4.6), nar ? 0.3 : 0.46, 2, 1]] });
      /* the stone bridge: deck, a low wall on top, a big arch in the middle and parts of the next ones, piers into the river */
      const arches = [[-14.6, 6], [0, 6], [14.6, 6]], spring = 1.6;
      c.beginPath(); c.rect(X(-30), dt, X(30) - X(-30), wl - dt);
      for (const [cx, R] of arches) { c.moveTo(X(cx - R), wl + 2); c.lineTo(X(cx - R), Y(spring)); c.arc(X(cx), Y(spring), R * k, Math.PI, 0); c.lineTo(X(cx + R), wl + 2); c.closePath(); }
      c.fillStyle = '#56627a'; c.fill('evenodd'); c.strokeStyle = K.INK; c.lineWidth = 1.5; c.stroke();
      c.save(); c.beginPath(); c.rect(X(-30), dt, X(30) - X(-30), wl - dt); for (const [cx, R] of arches) { c.moveTo(X(cx - R), wl + 2); c.lineTo(X(cx - R), Y(spring)); c.arc(X(cx), Y(spring), R * k, Math.PI, 0); c.lineTo(X(cx + R), wl + 2); c.closePath(); } c.clip('evenodd');
      c.strokeStyle = '#4a5568'; c.lineWidth = 1; c.beginPath(); for (let y = 1.2, i = 0; y < 9; y += 1.1, i++) { c.moveTo(X(-30), Y(y)); c.lineTo(X(30), Y(y)); for (let x = -30 + (i % 2) * 1.1; x < 30; x += 2.2) { c.moveTo(X(x), Y(y)); c.lineTo(X(x), Y(y + 1.1)); } } c.stroke();
      for (const [cx, R] of arches) { c.strokeStyle = '#6e7c94'; c.lineWidth = 0.7 * k; c.beginPath(); c.arc(X(cx), Y(spring), (R + 0.35) * k, Math.PI, 0); c.stroke(); c.strokeStyle = '#4a5568'; c.lineWidth = 1; c.beginPath(); for (let a = 0; a <= 18; a++) { const q = Math.PI * (1 + a / 18); c.moveTo(X(cx) + Math.cos(q) * R * k, Y(spring) + Math.sin(q) * R * k); c.lineTo(X(cx) + Math.cos(q) * (R + 0.7) * k, Y(spring) + Math.sin(q) * (R + 0.7) * k); } c.stroke(); }
      c.restore();
      K.box(c, X(-30), dt, X(30) - X(-30), 0.7 * k, '#65728a', K.INK, 1.4); K.box(c, X(-30), pt, X(30) - X(-30), 0.8 * k, '#6e7c94', K.INK, 1.4);
      c.strokeStyle = '#56627a'; c.lineWidth = 1; c.beginPath(); for (let x = -30; x < 30; x += 1.6) { c.moveTo(X(x), pt); c.lineTo(X(x), dt); } c.stroke();
      c.strokeStyle = 'rgba(214,236,255,.35)'; c.lineWidth = 1.4; c.beginPath(); for (const [cx, R] of arches) for (const s of [-1, 1]) { const x = X(cx + s * (R + 1.2)); c.moveTo(x - 1.6 * k, wl + 3); c.lineTo(x + 1.6 * k, wl + 3); } c.stroke();
      /* the launchers sit on the bridge's low wall */
      K.launcher(c, E, X(XA), Y(H), AA); K.launcher(c, E, X(XB), Y(H), AB);
    },
    frame(c, E, S) {
      const K = E.K, { X, Y, r, nar } = E, going = S.st !== 'ask', s = going ? phys(S.t) : 0, sc = nar ? 2.6 : 3.4, y0 = Y(H);
      /* faint copies every 0.25 s */
      if (going) for (let q = 0.25; q < s - 1e-6; q += 0.25) { if (q < TA) K.ball(c, E, ...E.P(pos(XA, vA, q)), '#ffd60a', '', 0.26); if (q < TB) K.ball(c, E, ...E.P(pos(XB, vB, q)), '#22b8f0', '', 0.26); }
      /* once A is back at the bridge's height: a copy there with its velocity, level with B's start */
      if (going && s >= TR - 1e-6) { const p = E.P(pos(XA, vA, TR)); K.line(c, [[p[0] + r + 4, y0], [X(XB) - E.R - 3, y0]], 'rgba(255,255,255,.6)', 1.5, [6, 5]); if (s > TR + 1e-6) { K.ball(c, E, ...p, '#ffd60a', '', 0.5); const v = vel(vA, TR), L = Math.hypot(...v), ux = v[0] / L, uy = -v[1] / L; K.arrow(c, p[0] + ux * (r + 3), p[1] + uy * (r + 3), p[0] + ux * (r + 3 + V0 * sc + 6), p[1] + uy * (r + 3 + V0 * sc + 6), 'rgba(61,220,132,.8)'); } }
      const pt = [[XA, vA, TA, '#ffd60a', 'A'], [XB, vB, TB, '#22b8f0', 'B']];
      for (const [x0, v0, tl, col, lab] of pt) {
        const q = Math.min(s, tl), [px, py] = E.P(pos(x0, v0, q)), v = vel(v0, q), sp = Math.hypot(...v), ux = v[0] / sp, uy = -v[1] / sp;
        if (s < tl) { K.ball(c, E, px, py, col, lab); const a0 = going ? r + 3 : r + 7 * E.m; K.arrow(c, px + ux * a0, py + uy * a0, px + ux * (a0 + sp * sc + 6), py + uy * (a0 + sp * sc + 6)); }
        /* the splash, and the speed it hit at; e = real seconds since it landed */
        const e = S.st === 'done' ? 99 : lab === 'A' ? S.after : (S.t - tl) / this.rate;
        if (s >= tl && e >= 0) { K.splash(c, E, px, Y(0), e); c.globalAlpha = K.clamp(e * 2, 0, 1); K.txt(c, E, VF.toFixed(1) + ' m/s', px, Y(-1.75), { a: 'center', c: col }); c.globalAlpha = 1; }
      }
      const R = E.W - 12, gap = nar ? 18 : 21, spd = (v0, tl) => Math.hypot(...vel(v0, Math.min(s, tl))).toFixed(1) + ' m/s';
      K.txt(c, E, 't = ' + s.toFixed(2) + ' s', R, 10, { a: 'right', b: 'top' });
      K.txt(c, E, 'A: ' + spd(vA, TA), R, 10 + gap, { a: 'right', b: 'top', c: '#ffd60a' }); K.txt(c, E, 'B: ' + spd(vB, TB), R, 10 + 2 * gap, { a: 'right', b: 'top', c: '#22b8f0' });
    },
    hit(x, y, E) { const d = x0 => Math.hypot(x - E.X(x0), y - E.Y(H)); return d(XA) < E.r + 16 ? 'A' : d(XB) < E.r + 16 ? 'B' : null; },
  });
}
