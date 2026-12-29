/* sph4u-06-iss-gravity (puzzle of the day) */
/* SPH4U Ch 6: astronauts float on the space station, 400 km up. How strong is gravity there?
   Numbers (drawn to scale, apart from the station's size): R = 6371 km, r = 6771 km, GM = 3.986 × 10¹⁴ m³/s².
   g at the surface = GM/R² = 9.81 N/kg; at the station g = GM/r² = 9.81 × (6371/6771)² = 8.69 N/kg, which is 89% of 9.81.
   Orbital speed v = √(GM/r) = 7.67 km/s. In 360 s the station goes 2761 km round the orbit (23.4°). Going straight with no gravity it would be
   at (2761, 6771) km; really it is at (2689, 6213) km, so in those 6 minutes it has fallen about 540 km toward Earth, and keeps missing it. */
{
  const R = 6371, RO = 6771, V = 7.67, TT = 360, GS = 9.81, GI = GS * (R / RO) ** 2, OR = '#ff9f43';
  const K = Potd.kit;
  const stars = (c, W, H, n = 44) => { for (let i = 0; i < n; i++) K.disc(c, W * K.sd(i + 3.1), H * K.sd(i + 71.7), 0.7 + 0.7 * K.sd(i + 5.5), `rgba(225,234,255,${0.16 + 0.3 * K.sd(i + 19.3)})`); };
  const LAND = [[[-0.45, -0.28, 0.22, 0.13, 0.4], [-0.3, -0.4, 0.14, 0.09, 0], [-0.52, -0.1, 0.1, 0.12, 0.3]], [[-0.22, 0.2, 0.1, 0.19, -0.3], [-0.15, 0.42, 0.06, 0.12, -0.2]], [[0.28, -0.2, 0.2, 0.1, 0.1], [0.45, -0.32, 0.17, 0.09, 0], [0.25, 0.05, 0.12, 0.16, 0.2], [0.3, 0.27, 0.07, 0.1, 0]], [[0.6, 0.42, 0.1, 0.07, 0]]];
  /* Earth, drawn flat: ocean, continents made of overlapping shapes with one outline, an edge line */
  const earth = (c, x, y, r, land = LAND) => { K.disc(c, x, y, r, '#2c64a0'); c.save(); c.beginPath(); c.arc(x, y, r, 0, K.TAU); c.clip();
    const all = land.flat(), sh = ([a, b, rx, ry, q]) => { c.beginPath(); c.ellipse(x + a * r, y + b * r, rx * r, ry * r, q, 0, K.TAU); };
    c.strokeStyle = '#2f7a48'; c.lineWidth = 2.6; for (const e of all) { sh(e); c.stroke(); } c.fillStyle = '#4b9a62'; for (const e of all) { sh(e); c.fill(); }
    c.restore(); K.disc(c, x, y, r, null, '#9fc4ea', 1.6); };
  /* the station, about s px across, turned by a (rad) */
  const station = (c, x, y, s, a = 0, al = 1) => { const A = window.PotdArt, IN = A.INK, lw = Math.max(0.8, s / 32);
    /* drawn in the demos' flat style: a grey truss, four pairs of gold solar wings with cell lines, white radiators, and white pressurized modules with bands */
    c.save(); c.globalAlpha *= al; c.translate(x, y); c.rotate(a);
    for (const d of [-0.42, -0.27, 0.27, 0.42]) for (const v of [-1, 1]) { const l = d * s - s * 0.055, t = v < 0 ? -s * 0.4 : s * 0.05, w = s * 0.11, h = s * 0.35;
      A.rbox(c, l, t, w, h, 1, '#c98a2e', IN, lw); c.fillStyle = '#e3b25a'; c.fillRect(l + w * 0.15, t + 1, w * 0.22, h - 2); c.strokeStyle = '#7a4f17'; c.lineWidth = 0.7; c.beginPath(); for (let q = 1; q < 5; q++) { c.moveTo(l, t + h * q / 5); c.lineTo(l + w, t + h * q / 5); } c.moveTo(l + w / 2, t); c.lineTo(l + w / 2, t + h); c.stroke(); }
    for (const d of [-0.15, 0.15]) A.poly(c, [[d * s - s * 0.03, s * 0.03], [d * s + s * 0.03, s * 0.03], [d * s + s * 0.05, s * 0.2], [d * s - s * 0.01, s * 0.2]], '#eef3fa', IN, lw * 0.9);
    A.rbox(c, -s / 2, -s * 0.03, s, s * 0.06, 1, '#9aa6b8', IN, lw); c.strokeStyle = '#5d6b82'; c.lineWidth = 0.7; c.beginPath(); for (let q = -0.46; q < 0.47; q += 0.04) { c.moveTo(q * s, -s * 0.03); c.lineTo((q + 0.02) * s, s * 0.03); } c.stroke();
    A.rbox(c, -s * 0.05, -s * 0.2, s * 0.1, s * 0.42, s * 0.04, '#e3e9f1', IN, lw); A.rbox(c, -s * 0.17, -s * 0.045, s * 0.34, s * 0.09, s * 0.04, '#e3e9f1', IN, lw);
    c.fillStyle = '#b4c0d0'; for (const q of [-0.13, 0.1]) c.fillRect(q * s, -s * 0.04, s * 0.025, s * 0.08); for (const q of [-0.14, 0.12]) c.fillRect(-s * 0.045, q * s, s * 0.09, s * 0.022);
    c.restore(); };
  const at = t => { const q = V * t / RO; return [RO * Math.sin(q), RO * Math.cos(q), q]; };
  Potd.add({
    id: 'sph4u-06-iss-gravity', course: 'SPH4U', ch: 6, diff: 3, title: 'Gravity on the space station',
    q: 'How strong is gravity where the station orbits?', lede: 'Astronauts float inside the space station, 400 km above Earth.',
    picks: [{ a: 'N', label: 'No gravity' }, { a: 'L', label: 'About 10%' }, { a: 'M', label: 'About 90%' }], right: 'M',
    ok: 'Right! It is about 90% as strong as on the ground.', no: 'Not quite. It is about 90% as strong as on the ground.',
    mis: 'Floating doesn’t mean there is no gravity.', why: 'The station and everyone in it fall around Earth together, so nothing presses on them and they float.',
    aria: 'The top of Earth, drawn to scale, with the space station in orbit just above it, 400 km up, moving to the right.',
    view: { x: [-1500, 3400], y: [5120, 7480] }, T: TT, rate: 60, hold: 1.5, note: '', slow: 'Sped up',
    setup(E) { E.s = E.nar ? 22 : 32; E.ga = E.nar ? 4.2 : 5.4; },
    still(c, E) {
      const { W, H, X, Y, k, nar } = E; K.lab(c, E, { grid: false }); stars(c, W, H);
      earth(c, X(0), Y(0), R * k, [[[-0.12, -0.935, 0.08, 0.03, 0.1], [-0.05, -0.91, 0.06, 0.035, -0.2], [-0.19, -0.92, 0.04, 0.03, 0.4]], [[0.3, -0.89, 0.1, 0.035, -0.3], [0.38, -0.85, 0.06, 0.045, -0.5], [0.24, -0.92, 0.05, 0.025, -0.2]], [[0.12, -0.975, 0.03, 0.01, 0]]]);
      c.setLineDash([3, 6]); c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = 1.4; c.beginPath(); c.arc(X(0), Y(0), RO * k, 0, K.TAU); c.stroke(); c.setLineDash([]);
      /* the height, 400 km */
      const x = X(-520); K.line(c, [[x, Y(R) - 1], [x, Y(RO) + 1]], '#cfd8e6', 1.4); K.line(c, [[x - 4, Y(RO)], [x + 4, Y(RO)]], '#cfd8e6', 1.4); K.txt(c, E, '400 km', x - 7, (Y(R) + Y(RO)) / 2 - 2, { a: 'right' });
    },
    frame(c, E, S) {
      const { X, Y, k, nar, s, ga, W } = E, go = S.st !== 'ask', t = go ? S.t : 0, [x, y, q] = at(t);
      if (go) { /* where it would go with no gravity (faint), and the path it really takes */
        K.line(c, [[X(0), Y(RO)], [X(V * t), Y(RO)]], 'rgba(255,255,255,.55)', 1.6, [6, 6]); station(c, X(V * t), Y(RO), s, 0, 0.35);
        c.strokeStyle = 'rgba(255,214,10,.8)'; c.lineWidth = 2; c.beginPath(); c.arc(X(0), Y(0), RO * k, -Math.PI / 2, -Math.PI / 2 + q); c.stroke();
        if (t > 90) { c.globalAlpha = K.clamp((t - 90) / 60, 0, 1); K.txt(c, E, 'with no gravity', X(V * t * 0.5), Y(RO) - (nar ? 14 : 17), { a: 'center', c: '#cfd8e6' }); c.globalAlpha = 1; }
        if (t > 180) { const gx = X(V * t), a = K.clamp((t - 180) / 60, 0, 1); c.globalAlpha = a; K.line(c, [[gx, Y(RO) + s * 0.4], [X(x) + 2, Y(y) - s * 0.4]], 'rgba(255,255,255,.6)', 1.4, [3, 4]); c.globalAlpha = 1; } }
      station(c, X(x), Y(y), s, q);
      /* the label after the station and clear of both stations' panels, so it is never covered by or drawn on them */
      if (go && t > 180) { c.globalAlpha = K.clamp((t - 180) / 60, 0, 1); K.txt(c, E, 'falls', Math.max(X(V * t), X(x)) + s * 0.55 + 5, (Y(RO) + Y(y)) / 2 + s * 0.15); c.globalAlpha = 1; }
      if (!go) K.arrow(c, X(x) + s * 0.6, Y(y), X(x) + s * 0.6 + (nar ? 34 : 44), Y(y));
      /* g at the station and at the surface, to the same scale */
      if (S.after >= 0) { c.globalAlpha = K.clamp(S.after * 2, 0, 1); const ux = -Math.sin(q), uy = Math.cos(q), L = GI * ga, x0 = X(x), y0 = Y(y), b = Y(R);
        K.arrow(c, x0 + ux * 4, y0 + uy * 4, x0 + ux * (4 + L), y0 + uy * (4 + L), OR); K.txt(c, E, GI.toFixed(2) + ' N/kg', x0 + ux * (4 + L), y0 + uy * (4 + L) + (nar ? 15 : 17), { a: 'center', c: OR });
        K.arrow(c, X(0), b + 2, X(0), b + 2 + GS * ga, OR); K.disc(c, X(0), b, 3, '#e9eef6', K.INK, 1); K.txt(c, E, GS.toFixed(2) + ' N/kg', X(0) - 9, b + 2 + GS * ga / 2, { a: 'right', c: OR }); c.globalAlpha = 1; }
      K.txt(c, E, 't = ' + (t / 60).toFixed(1) + ' min', W - 12, 10, { a: 'right', b: 'top' });
      if (S.after >= 0) { c.globalAlpha = K.clamp(S.after * 2, 0, 1); K.txt(c, E, '89% of g at the surface', W - 12, 10 + (nar ? 18 : 21), { a: 'right', b: 'top', c: OR }); c.globalAlpha = 1; }
    },
  });
}
