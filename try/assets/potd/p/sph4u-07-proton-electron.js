/* sph4u-07-proton-electron (puzzle of the day) */
/* SPH4U Ch 7: a proton and an electron let go from rest in the same uniform field (+ plate on the left, so the field points right). Drawn at 1 unit = 1 cm.
   Same charge size, so the same force F = qε: with ε = 1.0 × 10³ N/C, F = 1.6 × 10⁻¹⁶ N on each, opposite ways. a = F/m: electron 1.76 × 10¹⁴ m/s², proton 9.6 × 10¹⁰ m/s² (1836 times less).
   The electron crosses the 4.9 cm to the + plate in t = √(2 × 0.049 / 1.76 × 10¹⁴) = 24 ns; in that time the proton moves 4.9 cm / 1836 = 0.027 mm, far too little to see. */
{
  /* small field helpers for this puzzle (pixel coordinates), in the look of the site's electric and magnetic field pages */
  const K = Potd.kit, RED = '#e5484d', BLUE = '#3b82f6', FLC = 'rgba(120,210,255,', LIL = '#cbbcff', BSY = 'rgba(190,170,255,.5)', GN = '#3ddc84', OR = '#ff9f43', CY = '#22b8f0', YE = '#ffd60a', MUTE = '#a3afc2', DARK = '#0c1526', WIRE = '#cfd8e6';
  const ease = u => { u = K.clamp(u, 0, 1); return u * u * (3 - 2 * u); };
  /* a point charge: red for +, blue for −, with a white sign */
  const chg = (c, x, y, s, r, a = 1) => { c.save(); c.globalAlpha *= a; K.disc(c, x, y, r + 1.2, K.INK); K.disc(c, x, y, r, s > 0 ? RED : BLUE, '#fff', Math.max(1.3, r * 0.13)); const q = r * 0.48; c.strokeStyle = '#fff'; c.lineWidth = Math.max(1.6, r * 0.2); c.lineCap = 'butt'; c.beginPath(); c.moveTo(x - q, y); c.lineTo(x + q, y); if (s > 0) { c.moveTo(x, y - q); c.lineTo(x, y + q); } c.stroke(); c.lineCap = 'round'; c.restore(); };
  /* a small yellow + test charge */
  const tq = (c, E, x, y, a = 1) => { const r = E.nar ? 5.5 : 6.5; c.save(); c.globalAlpha *= a; K.disc(c, x, y, r + 1.2, K.INK); K.disc(c, x, y, r, YE, '#fff', 1.3); const q = r * 0.55; c.strokeStyle = '#3a2a00'; c.lineWidth = 1.8; c.lineCap = 'butt'; c.beginPath(); c.moveTo(x - q, y); c.lineTo(x + q, y); c.moveTo(x, y - q); c.lineTo(x, y + q); c.stroke(); c.lineCap = 'round'; c.restore(); return r; };
  /* a vector's symbol with an arrow over it, and an optional subscript; o.a 'left' | 'center' | 'right' */
  const vsym = (c, E, s, sub, x, y, o = {}) => { const fs = o.s || (E.nar ? 14 : 16), ss = Math.max(12, Math.round(fs * 0.75)), col = o.c || '#e9eef6'; c.font = `700 ${fs}px "Hanken Grotesk",system-ui`; const w1 = c.measureText(s).width; c.font = `700 ${ss}px "Hanken Grotesk",system-ui`; const w2 = sub ? c.measureText(sub).width + 1 : 0;
    const x0 = o.a === 'right' ? x - w1 - w2 : o.a === 'center' ? x - (w1 + w2) / 2 : x; K.txt(c, E, s, x0, y, { s: fs, c: col }); if (sub) K.txt(c, E, sub, x0 + w1 + 1, y + fs * 0.32, { s: ss, c: col });
    const ay = y - fs * 0.66, a0 = x0, a1 = x0 + Math.max(w1, 8); K.line(c, [[a0, ay], [a1, ay]], 'rgba(10,16,29,.6)', 3.6); K.line(c, [[a0, ay], [a1 - 1, ay]], col, 1.4); K.poly(c, [[a1 + 1, ay], [a1 - 3.5, ay - 2.8], [a1 - 3.5, ay + 2.8]], col); return w1 + w2; };
  /* a small arrowhead at (x, y) pointing along ang */
  const head = (c, x, y, ang, h, col) => K.poly(c, [[x + Math.cos(ang) * h, y + Math.sin(ang) * h], [x - Math.cos(ang) * h * 0.7 - Math.sin(ang) * h * 0.72, y - Math.sin(ang) * h * 0.7 + Math.cos(ang) * h * 0.72], [x - Math.cos(ang) * h * 0.7 + Math.sin(ang) * h * 0.72, y - Math.sin(ang) * h * 0.7 - Math.cos(ang) * h * 0.72]], col);
  /* the point and direction a fraction f along a polyline */
  const along = (pts, f) => { let tot = 0; const L = [0]; for (let i = 1; i < pts.length; i++) { tot += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); L.push(tot); } const s = K.clamp(f, 0, 1) * tot; let i = 1; while (i < pts.length - 1 && L[i] < s) i++; const [a, b] = pts[i - 1], [p, q] = pts[i], u = (s - L[i - 1]) / ((L[i] - L[i - 1]) || 1); return [a + (p - a) * u, b + (q - b) * u, Math.atan2(q - b, p - a), tot]; };
  /* a magnetic field symbol: ⊗ into the page (dir < 0) or ⊙ out of it (dir > 0) */
  const bsym = (c, x, y, rb, dir, col = BSY, w = 1.5) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.arc(x, y, rb, 0, K.TAU); if (dir < 0) { const q = rb * 0.62; c.moveTo(x - q, y - q); c.lineTo(x + q, y + q); c.moveTo(x + q, y - q); c.lineTo(x - q, y + q); } c.stroke(); if (dir > 0) K.disc(c, x, y, Math.max(1.6, rb * 0.3), col); };
  /* a uniform field region full of ⊗ or ⊙ symbols, as on the site's charges in a magnetic field page */
  const bgrid = (c, E, l, t, w, h, dir, o = {}) => { c.fillStyle = 'rgba(120,90,255,.07)'; c.fillRect(l, t, w, h); const sp = o.sp || (E.nar ? 30 : 38), rb = E.nar ? 4.5 : 5.5, nx = Math.max(1, Math.round(w / sp)), ny = Math.max(1, Math.round(h / sp));
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const x = l + (i + 0.5) * w / nx, y = t + (j + 0.5) * h / ny; if (o.skip && o.skip(x, y)) continue; bsym(c, x, y, rb, dir); } };
  /* the field's name in the top-left corner: B with its arrow and [in] or [out] */
  const btag = (c, E, dir, x = 12, y = E.nar ? 16 : 19) => { const w = vsym(c, E, 'B', '', x, y, { c: LIL }); K.txt(c, E, dir < 0 ? '[in]' : dir > 0 ? '[out]' : '', x + w + 6, y, { c: LIL, w: 700 }); };
  /* a charged plate: dark red with + signs or dark blue with − signs */
  const plate = (c, E, l, t, w, h, s) => { K.box(c, l, t, w, h, s > 0 ? '#7d2a35' : '#243f75', K.EDGE, 1.4); const along = w > h, L = along ? w : h, n = Math.max(2, Math.floor(L / (E.nar ? 24 : 30))), q = Math.min(along ? h : w, 12) * 0.32; c.strokeStyle = '#fff'; c.lineWidth = 1.6; c.lineCap = 'butt'; c.beginPath();
    for (let i = 0; i < n; i++) { const x = along ? l + (i + 0.5) * w / n : l + w / 2, y = along ? t + h / 2 : t + (i + 0.5) * h / n; c.moveTo(x - q, y); c.lineTo(x + q, y); if (s > 0) { c.moveTo(x, y - q); c.lineTo(x, y + q); } } c.stroke(); c.lineCap = 'round'; };
  /* a field line through pixel points with arrowheads at the fractions given */
  const fline = (c, pts, col, w, at = [0.5], h = 6) => { K.line(c, pts, col, w); for (const f of at) { const [x, y, a] = along(pts, f); head(c, x, y, a, h, col); } };
  const PL = 5.4, YP = 1.3, YE0 = -1.3, X0 = 0, DX = 4.9, TC = 1.6, TNS = 24;
  const xe = t => X0 - DX * Math.min(1, (t / TC) ** 2);
  Potd.add({
    id: 'sph4u-07-proton-electron', course: 'SPH4U', ch: 7, diff: 2, title: 'Proton or electron in a field',
    q: 'Which one has the bigger acceleration?', lede: 'A proton and an electron are let go from rest in the same uniform electric field.',
    picks: [{ a: 'P', label: 'Proton', dot: RED }, { a: 'E', label: 'Electron', dot: BLUE }, { a: 'S', label: 'The same' }], right: 'E',
    ok: 'Right! The electron, by far.', no: 'Not quite. The electron, by far.',
    mis: 'Same force, but the electron’s mass is far smaller.', why: 'Both feel the same size of force, qε. The proton’s mass is 1836 times bigger, so its acceleration is 1836 times smaller.',
    aria: 'Two charged plates stand left and right, + on the left, with field lines pointing right between them. A proton sits in the middle of the upper half and an electron in the middle of the lower half, each with an equal force arrow: the proton’s points right and the electron’s points left.',
    view: { x: [-8, 8], y: [-5.2, 5.2], nar: { x: [-6.4, 6.4], y: [-5.3, 5.3] } }, T: TC, rate: 0.6, hold: 1.2, note: '', slow: '',
    still(c, E) {
      K.lab(c, E); const { X, Y, k, nar } = E, th = Math.max(9, k * 0.32), top = Y(3.9), bot = Y(-3.9);
      for (const y of [3, 0, -3]) fline(c, [[X(-PL) + th / 2 + 4, Y(y)], [X(PL) - th / 2 - 4, Y(y)]], FLC + '.42)', 1.4, [0.18, 0.82], nar ? 5 : 6);
      plate(c, E, X(-PL) - th / 2, top, th, bot - top, 1); plate(c, E, X(PL) - th / 2, top, th, bot - top, -1);
      vsym(c, E, 'ε', '', X(PL - 1.0), Y(3) - (nar ? 13 : 15), { a: 'center', c: '#9fdcff' });
    },
    frame(c, E, S) {
      const { X, Y, k, nar } = E, go = S.st !== 'ask', fin = S.st === 'done', t = go ? S.t : 0, r = nar ? 9 : 11, L = Math.max(26, k * 1.1), w = nar ? 2.4 : 3, x = xe(t);
      if (go) for (let s = 0.4; s < t - 1e-6; s += 0.4) chg(c, X(xe(s)), Y(YE0), -1, r, 0.3);
      chg(c, X(X0), Y(YP), 1, r); K.arrow(c, X(X0) + r + 3, Y(YP), X(X0) + r + 3 + L, Y(YP), OR, w);
      chg(c, X(x), Y(YE0), -1, r); if (!fin || x > -PL + 1.5) K.arrow(c, X(x) - r - 3, Y(YE0), X(x) - r - 3 - L, Y(YE0), OR, w);
      const ty = nar ? 15 : 17; K.txt(c, E, 'proton', X(X0), Y(YP) - r - ty, { a: 'center', w: 600, c: MUTE }); K.txt(c, E, 'electron', X(X0), Y(YE0) + r + ty, { a: 'center', w: 600, c: MUTE });
      if (fin) { K.txt(c, E, 'moved 0.03 mm', X(X0), Y(YP) + r + ty, { a: 'center', c: YE }); K.txt(c, E, 'moved 4.9 cm', X(X0 - DX / 2), Y(YE0) - r - ty, { a: 'center', c: YE }); }
      K.txt(c, E, 't = ' + Math.round(TNS * t / TC) + ' ns', E.W - 12, 10, { a: 'right', b: 'top' });
    },
    hit(x, y, E) { const d = (a, b) => Math.hypot(x - E.X(a), y - E.Y(b)); return d(X0, YP) < 22 ? 'P' : d(X0, YE0) < 22 ? 'E' : null; },
  });
}
