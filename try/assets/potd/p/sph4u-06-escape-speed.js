/* sph4u-06-escape-speed (puzzle of the day) */
/* SPH4U Ch 6: a ball leaves Earth's surface straight up at escape speed, with no air. Does it come back?
   Numbers: GM = 3.986 × 10¹⁴ m³/s², R = 6.371 × 10⁶ m, v_esc = √(2GM/R) = 11.19 km/s. Per kilogram, Ek = ½v² = 62.6 MJ and
   E_g = −GM/r = −62.6 MJ at the surface, so ΣE = 0. With ΣE = 0 the speed at any r is v = √(2GM/r): it shrinks but never reaches zero.
   Distance against time (from dr/dt = √(2GM/r)): r^(3/2) = R^(3/2) + (3/2)√(2GM) t. It reaches 6.5R after 5910 s (1.64 h), still at 4.39 km/s.
   Dots on its path every 600 s. The energy bars are drawn to scale (1 Earth radius of bar = 62.6 MJ/kg). */
{
  const GM = 3.986e14, R = 6.371e6, S2 = Math.sqrt(2 * GM), R32 = R ** 1.5, TT = (6.5 ** 1.5 - 1) * R32 / (1.5 * S2), EK0 = GM / R, YE = '#ffd60a';
  const rr = t => (R32 + 1.5 * S2 * t) ** (2 / 3) / R, vv = t => Math.sqrt(2 * GM / (rr(t) * R)) / 1000;
  const K = Potd.kit;
  const stars = (c, W, H, n = 44) => { for (let i = 0; i < n; i++) K.disc(c, W * K.sd(i + 3.1), H * K.sd(i + 71.7), 0.7 + 0.7 * K.sd(i + 5.5), `rgba(225,234,255,${0.16 + 0.3 * K.sd(i + 19.3)})`); };
  const earth = (c, x, y, r) => window.PotdArt.earth(c, x, y, r); /* the demos' Earth (things.js): continents, ice caps, a pale rim */
  const sub = (c, E, m, s, x, y, o = {}) => { const fs = o.s || (E.nar ? 13 : 15), f2 = Math.max(12, Math.round(fs * 0.8)), wd = (z, q) => (c.font = `800 ${z}px "Hanken Grotesk",system-ui`, c.measureText(q).width), w1 = wd(fs, m), w2 = s ? wd(f2, s) + 1 : 0, l = o.a === 'left' ? x : x - (w1 + w2) / 2; K.txt(c, E, m, l, y, { s: fs, w: 800, c: o.c }); if (s) K.txt(c, E, s, l + w1 + 1, y + fs * 0.34, { s: f2, w: 800, c: o.c }); };
  Potd.add({
    id: 'sph4u-06-escape-speed', course: 'SPH4U', ch: 6, diff: 4, title: 'Leaving at escape speed',
    q: 'Does the ball ever come back?', lede: 'A ball leaves Earth straight up at exactly escape speed, 11.2 km/s.',
    picks: [{ a: 'N', label: 'Never returns' }, { a: 'B', label: 'Falls back' }, { a: 'O', label: 'Orbits Earth' }], right: 'N',
    ok: 'Right! It never comes back.', no: 'Not quite. It never comes back.',
    mis: 'At escape speed, gravity never stops the ball.', why: 'Ek exactly cancels the negative Eg, so ΣE = 0. As Eg rises toward zero, Ek shrinks too but never runs out.',
    aria: 'Earth on the left, in space. A ball sits on Earth’s right edge with an arrow pointing straight out, away from Earth. A bar chart shows the ball’s kinetic energy above a zero line and its gravitational energy below it.',
    view: { x: [-1.3, 7.75], y: [-1.55, 3.3] }, T: TT, rate: TT / 6, hold: 1.5, note: 'No air resistance', slow: 'Sped up',
    setup(E) { E.rr = E.r / E.k; },
    still(c, E) { const { W, H, X, Y, k } = E; K.lab(c, E, { grid: false }); stars(c, W, H); earth(c, X(0), Y(0), k); K.line(c, [[X(1), Y(0)], [X(7.7), Y(0)]], 'rgba(255,255,255,.18)', 1.4, [4, 6]); },
    frame(c, E, S) {
      const { X, Y, k, r, rr: br, nar, W } = E, go = S.st !== 'ask', t = go ? S.t : 0, x = rr(t), v = vv(t);
      if (go) for (let q = 600; q < t - 1; q += 600) K.disc(c, X(rr(q) + br), Y(0), nar ? 3 : 3.6, YE, K.INK, 1);
      K.ball(c, E, X(x + br), Y(0), YE); const L = (nar ? 36 : 46) * v / 11.19; if (L > 5) K.arrow(c, X(x + br) + r + 3, Y(0), X(x + br) + r + 3 + L, Y(0));
      /* the energy bars per kilogram: Ek above the line, E_g below it, ΣE = 0 */
      const z = Y(2.05), bw = (nar ? 0.62 : 0.5) * k, xs = [X(nar ? 3.0 : 3.2), X(nar ? 4.1 : 4.15)], ek = 1 / x, s = k * 0.95;
      K.box(c, xs[0] - bw / 2, z - ek * s, bw, ek * s, '#46e08a', K.INK, 1.2); K.box(c, xs[1] - bw / 2, z, bw, ek * s, '#5b9bff', K.INK, 1.2);
      K.line(c, [[xs[0] - bw / 2 - 8, z], [xs[1] + bw / 2 + 8, z]], K.EDGE, 1.6);
      sub(c, E, 'E', 'k', xs[0], z + (nar ? 12 : 14)); sub(c, E, 'E', 'g', xs[1], z - (nar ? 14 : 16)); K.txt(c, E, 'ΣE = 0', xs[1] + bw / 2 + 14, z, { c: YE });
      const g = nar ? 18 : 21, o = { a: 'right', b: 'top' }; K.txt(c, E, 'v = ' + v.toFixed(2) + ' km/s', W - 12, 10, o); K.txt(c, E, 't = ' + (t / 3600).toFixed(2) + ' h', W - 12, 10 + g, o);
      if (S.after >= 0) { c.globalAlpha = K.clamp(S.after * 2, 0, 1); K.txt(c, E, 'still moving out', X(x + br) + r, Y(0) - r - (nar ? 13 : 15), { a: 'right' }); c.globalAlpha = 1; }
    },
  });
}
