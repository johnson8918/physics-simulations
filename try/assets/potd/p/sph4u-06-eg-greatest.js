/* sph4u-06-eg-greatest (puzzle of the day) */
/* SPH4U Ch 6: where is a 1000 kg probe's gravitational potential energy greatest: at A (2 Earth radii from the centre) or at B (5 Earth radii)?
   Numbers: E_g = −GMm/r with GMm/R = 3.986 × 10¹⁴ × 1000 / 6.371 × 10⁶ = 62.6 GJ. At A: E_g = −62.6/2 = −31.3 GJ. At B: −62.6/5 = −12.5 GJ.
   −12.5 GJ is greater (closer to zero) than −31.3 GJ, so B has more E_g: moving the probe out from A to B takes 18.8 GJ of work.
   The graph's r axis lines up with the picture above it; its vertical scale is 1 Earth radius of height per 26 GJ, and E_g = 0 is at the top. */
{
  const EG = 62.6, SC = 26, ZY = -1.65, RA = 2, RB = 5, RM = 6.0, YE = '#ffd60a', CY = '#22b8f0', AX = '#cfd8e6';
  const K = Potd.kit, gy = r => ZY - EG / r / SC;
  const stars = (c, W, H, n = 40) => { for (let i = 0; i < n; i++) K.disc(c, W * K.sd(i + 3.1), H * K.sd(i + 71.7), 0.7 + 0.7 * K.sd(i + 5.5), `rgba(225,234,255,${0.14 + 0.26 * K.sd(i + 19.3)})`); };
  const earth = (c, x, y, r) => window.PotdArt.earth(c, x, y, r); /* the demos' Earth (things.js): continents, ice caps, a pale rim */
  const sub = (c, E, m, s, x, y, o = {}) => { const fs = o.s || (E.nar ? 13 : 15), f2 = Math.max(12, Math.round(fs * 0.8)), wd = (z, q) => (c.font = `${o.w || 800} ${z}px "Hanken Grotesk",system-ui`, c.measureText(q).width), w1 = wd(fs, m), w2 = s ? wd(f2, s) + 1 : 0, l = o.a === 'left' ? x : o.a === 'right' ? x - w1 - w2 : x - (w1 + w2) / 2; K.txt(c, E, m, l, y, { s: fs, w: o.w || 800, c: o.c }); if (s) K.txt(c, E, s, l + w1 + 1, y + fs * 0.34, { s: f2, w: o.w || 800, c: o.c }); return w1 + w2; };
  Potd.add({
    id: 'sph4u-06-eg-greatest', course: 'SPH4U', ch: 6, diff: 4, title: 'Where is Eg greatest?',
    q: 'Where does the probe have more gravitational energy?', lede: 'The same 1000 kg probe could be at A, 2 Earth radii from Earth’s centre, or at B, 5 Earth radii away.',
    picks: [{ a: 'A', label: 'Near (A)', dot: YE }, { a: 'B', label: 'Far (B)', dot: CY }, { a: 'S', label: 'The same' }], right: 'B',
    ok: 'Right! It has more at B, far away.', no: 'Not quite. It has more at B, far away.',
    mis: 'Eg is negative, so closer to zero means more.', why: 'Eg = −GMm/r rises toward zero as r grows: −12.5 GJ at B is more than −31.3 GJ at A. Moving out takes work.',
    aria: 'Earth on the left with two places for a probe on a line out from it: yellow A, near Earth, and cyan B, farther out. Below is an empty graph of gravitational energy against distance from Earth’s centre, with zero at the top.',
    view: { x: [-1.25, 6.8], y: [-4.25, 1.8] }, T: 2.2, rate: 0.6, hold: 1.5, note: '', slow: '',
    still(c, E) {
      const { W, H, X, Y, k, nar } = E; K.lab(c, E, { grid: false }); stars(c, W, H); earth(c, X(0), Y(0), k);
      K.line(c, [[X(1) + 2, Y(0)], [X(RM), Y(0)]], 'rgba(255,255,255,.22)', 1.4, [4, 6]);
      /* the graph: E_g = 0 along the top, the r axis lined up with the picture */
      K.line(c, [[X(0), Y(ZY)], [X(RM) + 4, Y(ZY)]], AX, 1.6); K.poly(c, [[X(RM) + 12, Y(ZY)], [X(RM) + 3, Y(ZY) - 4.5], [X(RM) + 3, Y(ZY) + 4.5]], AX);
      K.line(c, [[X(0), Y(-4.15)], [X(0), Y(ZY + 0.22)]], AX, 1.6); K.poly(c, [[X(0), Y(ZY + 0.22) - 8], [X(0) - 4.5, Y(ZY + 0.22) + 1], [X(0) + 4.5, Y(ZY + 0.22) + 1]], AX);
      for (let r = 1; r <= 5; r++) K.line(c, [[X(r), Y(ZY) - 3], [X(r), Y(ZY) + 3]], AX, 1.2);
      K.txt(c, E, '0', X(0) - 8, Y(ZY), { a: 'right', s: 12, w: 600, c: '#aab6c8' }); K.txt(c, E, 'r', X(RM) + 18, Y(ZY), { w: 'italic 700' });
      sub(c, E, 'E', 'g', X(0) + 10, Y(ZY + 0.3) - 2, { a: 'left', w: 'italic 700' });
    },
    frame(c, E, S) {
      const { X, Y, k, nar, W } = E, go = S.st !== 'ask', t = go ? S.t : 0, p = K.clamp(t / 1.0, 0, 1), q = K.clamp((t - 1.0) / 0.5, 0, 1), u = K.clamp((t - 1.5) / 0.4, 0, 1);
      /* the curve, drawn out from the surface */
      if (p > 0) { const pts = []; for (let r = 1; r <= 1 + (RM - 1) * p + 1e-9; r += 0.04) pts.push([X(r), Y(gy(r))]); K.line(c, pts, '#e9eef6', 2.4); }
      /* lines down from A and B to the curve, then their levels across to the axis */
      for (const [r, col] of [[RA, YE], [RB, CY]]) {
        if (q > 0) { const y0 = Y(0) + E.r + 3, y1 = Y(gy(r)); K.line(c, [[X(r), y0], [X(r), y0 + (y1 - y0) * q]], col, 1.6, [5, 4]); }
        if (u > 0) { c.globalAlpha = u; K.line(c, [[X(0) + 2, Y(gy(r))], [X(r), Y(gy(r))]], col, 1.4, [3, 4]); K.disc(c, X(r), Y(gy(r)), nar ? 4.5 : 5.5, col, K.INK, 1.4); c.globalAlpha = 1; }
      }
      K.ball(c, E, X(RA), Y(0), YE, 'A'); K.ball(c, E, X(RB), Y(0), CY, 'B');
      if (u > 0) { c.globalAlpha = u; const g = nar ? 18 : 21, o = { a: 'right', b: 'top' }; K.txt(c, E, 'At A: −31.3 GJ', W - 12, 10, Object.assign({ c: YE }, o)); K.txt(c, E, 'At B: −12.5 GJ', W - 12, 10 + g, Object.assign({ c: CY }, o)); c.globalAlpha = 1; }
    },
    hit(x, y, E) { const d = r => Math.hypot(x - E.X(r), y - E.Y(0)); return d(RA) < E.r + 12 ? 'A' : d(RB) < E.r + 12 ? 'B' : null; },
  });
}
