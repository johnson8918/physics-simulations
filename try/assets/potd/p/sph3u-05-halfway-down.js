/* sph3u-05-halfway-down (puzzle of the day) */
/* SPH3U Ch 5: a 2.0 kg ball is dropped from 4.0 m (ground as zero). Halfway down, at 2.0 m: t = √(2(2.0)/9.81) = 0.639 s, v = √(2(9.81)(2.0)) = 6.26 m/s.
   Eg = mgh = 2.0(9.81)(2.0) = 39 J and Ek = ½mv² = 39 J, with ΣE = 78 J all the way. The animation stops at the halfway mark. */
{
  const K = Potd.kit, G = 9.81, M = 2, H = 4, TH = Math.sqrt(2 * (H / 2) / G), ES = M * G * H, BX = 0.3;
  /* words with a subscript, like E with k: centred on x (o.a 'left' or 'right' to align), never smaller than 12 px */
  const sub = (c, E, m, s, x, y, o = {}) => { const fs = o.s || (E.nar ? 13 : 15), f2 = Math.max(12, Math.round(fs * 0.8)), wd = (z, q) => (c.font = `800 ${z}px "Hanken Grotesk",system-ui`, c.measureText(q).width), w1 = wd(fs, m), w2 = s ? wd(f2, s) + 1 : 0, l = o.a === 'left' ? x : o.a === 'right' ? x - w1 - w2 : x - (w1 + w2) / 2; K.txt(c, E, m, l, y, { s: fs, w: 800, c: o.c }); if (s) K.txt(c, E, s, l + w1 + 1, y + fs * 0.34, { s: f2, w: 800, c: o.c }); return w1 + w2; };
  /* an energy bar chart like the roller coaster page's: bars [main, subscript, value, colour] stand on row yb, h pixels tall at value top */
  const BAR = { g: '#5b9bff', k: '#46e08a', s: '#ffd60a', th: '#ff9f43' };
  function bars(c, E, x0, yb, h, items, top, o = {}) { const bw = o.bw || (E.nar ? 22 : 28), gap = o.gap || (E.nar ? 10 : 14), w = items.length * (bw + gap) - gap; items.forEach(([m, s, v, col], i) => { const x = x0 + i * (bw + gap), l = h * K.clamp(v / top, 0, 1.08); if (l > 0.6) K.box(c, x, yb - l, bw, l, col, K.INK, 1.2); sub(c, E, m, s, x + bw / 2, yb + (E.nar ? 12 : 14)); }); K.line(c, [[x0 - 5, yb], [x0 + w + 5, yb]], K.EDGE, 1.6); return w; }
  /* a painted steel bar, as the demos draw stands: flat fill, a darker band, a light strip, a light outline */
  const bar = (c, l, t, w, h, col = '#4b5f80') => { const A = PotdArt, v = h > w; A.rbox(c, l, t, w, h, 1.5, col, null); c.fillStyle = A.shade(col, -0.3); if (v) c.fillRect(l + w * 0.62, t + 1, w * 0.38 - 1, h - 2); else c.fillRect(l + 1, t + h * 0.62, w - 2, h * 0.38 - 1); c.fillStyle = A.shade(col, 0.4); if (v) c.fillRect(l + 1.5, t + 2, Math.max(1.2, w * 0.16), h - 4); else c.fillRect(l + 2, t + 1.5, w - 4, Math.max(1.2, h * 0.16)); A.rbox(c, l, t, w, h, 1.5, null, '#dfe6f2', 1.3); };
  const yAt = t => H - G * t * t / 2;
  Potd.add({
    id: 'sph3u-05-halfway-down', course: 'SPH3U', ch: 5, diff: 2, title: 'Halfway down',
    q: 'Halfway down, which energy is bigger?', lede: 'The ball is dropped from 4.0 m. Take the ground as zero height.',
    picks: [{ a: 'K', label: 'Kinetic' }, { a: 'S', label: 'Equal' }, { a: 'G', label: 'Gravitational' }], right: 'S',
    ok: 'Right! Halfway down, Ek and Eg are equal.', no: 'Not quite. Halfway down, Ek and Eg are equal.',
    mis: 'Halfway down, half the Eg has become Ek.', why: 'Eg falls in step with height, and every joule lost becomes Ek. At 2.0 m, each holds half of ΣE.',
    aria: 'At night on a lawn by the Rideau River, a clamp on a tall stand holds a ball 4.0 m up beside a height scale. A dashed line marks halfway, at 2.0 m. A bar chart shows the ball’s energy.',
    view: { x: [-2.9, 5.7], y: [-0.62, 4.95] }, T: TH, rate: 0.3, hold: 1.6,
    still(c, E) {
      const { W, nar, k, X, Y } = E, gy = Y(0);
      K.night(c, E, { fb: Y(1.2), river: gy, moon: [W * 0.56, nar ? 30 : 38], clouds: [[0.74, nar ? 30 : 34, nar ? 0.36 : 0.5, 1, 1]] });
      K.lawn(c, E, gy); K.oak(c, X(-2.45), gy + 1, k * 2.6 / 38);
      /* the height scale */
      const sx = X(-0.85); bar(c, sx - 4, Y(4.05), 8, gy - Y(4.05), '#d9b36b'); for (let h = 0.5; h < 4; h += 1) K.line(c, [[sx - 3, Y(h)], [sx + 3, Y(h)]], '#5a3f25', 1.2);
      for (let h = 0; h <= 4; h++) { K.line(c, [[sx + 4, Y(h)], [sx + 12, Y(h)]], K.EDGE, 1.6); if (h) K.txt(c, E, h + ' m', sx - 8, Y(h), { a: 'right' }); }
      K.line(c, [[sx + 12, Y(2)], [X(1.5), Y(2)]], 'rgba(255,255,255,.6)', 1.6, [6, 5]);
      K.txt(c, E, 'Halfway', X(1.56), Y(2), {});
    },
    frame(c, E, S) {
      const { X, Y, r, nar, k } = E, go = S.st !== 'ask', t = S.t, y = go ? yAt(t) : H, m = nar ? 0.95 : 1.2, gy = Y(0);
      /* the stand and its clamp, which opens once the ball goes */
      const px = X(0.95), arm = Y(H) - r - 14 * m; bar(c, px - 4.5 * m, arm, 9 * m, gy - 7 * m - arm, '#3a4b68'); bar(c, X(BX) - 3 * m, arm - 4 * m, px - X(BX) + 7.5 * m, 8 * m); K.disc(c, px, arm, 1.6 * m, '#c3cfe2');
      PotdArt.rbox(c, px - 14 * m, gy - 7 * m, 28 * m, 7 * m, 2, '#46556e', '#a9b8ce', 1.2); c.fillStyle = '#5a6b86'; c.fillRect(px - 12 * m, gy - 6 * m, 24 * m, 1.6 * m); for (const q of [-9.5, 9.5]) K.disc(c, px + q * m, gy - 3.2 * m, 1.5 * m, '#c3cfe2');
      const o = go ? r * 0.55 : 0; bar(c, X(BX) - 2.5 * m, arm + 4 * m, 5 * m, Y(H) - r - 4 * m - arm - 4 * m, '#3a4b68');
      for (const s of [-1, 1]) { const p = [[X(BX) + s * 2.5 * m, Y(H) - r - 4 * m], [X(BX) + s * (r * 0.9 + o), Y(H) - r * 0.2 - o * 0.5]]; K.line(c, p, K.EDGE, 3.2 * m); K.line(c, p, '#5d7196', 1.4 * m); }
      if (go) for (let s = 0.1; s < t - 0.02; s += 0.1) K.ball(c, E, X(BX), Y(yAt(s)), '#ffd60a', '', 0.3);
      K.ball(c, E, X(BX), Y(y));
      /* the bars, with their values */
      const eg = M * G * y, ek = ES - eg, hh = Y(0.55) - Y(3.55), bw = nar ? 22 : 28, gap = nar ? 10 : 14, x0 = X(nar ? 4.35 : 4.1) - (3 * bw + 2 * gap) / 2;
      bars(c, E, x0, Y(0.55), hh, [['E', 'g', eg, BAR.g], ['E', 'k', ek, BAR.k], ['ΣE', '', ES, BAR.s]], ES);
      [eg, ek, ES].forEach((v, i) => K.txt(c, E, Math.round(v) + ' J', x0 + i * (bw + gap) + bw / 2, Y(0.55) - hh * v / ES - (nar ? 10 : 12), { a: 'center', s: nar ? 12 : 13 }));
      K.txt(c, E, 'h = ' + y.toFixed(1) + ' m', E.W - 12, 10, { a: 'right', b: 'top' });
    },
  });
}
