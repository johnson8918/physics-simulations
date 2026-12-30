/* sph4u-07-hollow-sphere (puzzle of the day) */
/* SPH4U Ch 7: a hollow metal sphere with + charge spread over its outer surface, and a probe inside it.
   Gauss's law (or adding the pushes of all the surface charges): the field is zero everywhere inside, and outside it is ε = kQ/r², radial and outward. The probe reads 0 N/C wherever it goes inside. */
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
  const CX = -0.6, CY0 = -0.2, R = 2.6, NQ = 14;
  /* the probe's route inside the sphere, s from 0 to 1 */
  const route = s => [CX + 1.25 * Math.cos(K.TAU * s + 0.6), CY0 + 0.85 * Math.sin(2 * K.TAU * s + 1.2)];
  const probe = (c, E, x, y, a = 1) => { const r = E.nar ? 6 : 7; c.save(); c.globalAlpha *= a; K.disc(c, x, y, r, null, K.INK, 4.4); K.disc(c, x, y, r, null, YE, 2); K.line(c, [[x - r - 4, y], [x - r + 2, y]], YE, 1.6); K.line(c, [[x + r - 2, y], [x + r + 4, y]], YE, 1.6); K.line(c, [[x, y - r - 4], [x, y - r + 2]], YE, 1.6); K.line(c, [[x, y + r - 2], [x, y + r + 4]], YE, 1.6); c.restore(); };
  const GROW = 0.8, MOVE = 2.4;
  Potd.add({
    id: 'sph4u-07-hollow-sphere', course: 'SPH4U', ch: 7, diff: 4, title: 'Inside a hollow charged sphere',
    q: 'What is the electric field inside the sphere?', lede: 'A hollow metal sphere is charged +, and a field probe sits inside it.',
    picks: [{ a: 'O', label: 'Points outward' }, { a: 'Z', label: 'Zero' }, { a: 'I', label: 'Points inward' }], right: 'Z',
    ok: 'Right! The field inside is zero.', no: 'Not quite. The field inside is zero.',
    mis: 'A charged shell has no field inside it.', why: 'The charge sits on the outer surface, and its pushes cancel at every point inside. Outside, the field points away from the sphere.',
    aria: 'A hollow metal sphere with + charges spread around its surface. A field probe sits inside it, off centre.',
    view: { x: [-8, 8], y: [-5.2, 5.2], nar: { x: [-6.4, 6.4], y: [-5.3, 5.3] } }, T: GROW + MOVE, rate: 1, hold: 1, note: '', slow: '',
    still(c, E) {
      K.lab(c, E); const { X, Y, k } = E, w = Math.max(7, k * 0.26);
      K.disc(c, X(CX), Y(CY0), R * k, null, K.INK, w + 3); K.disc(c, X(CX), Y(CY0), R * k, null, '#5d7196', w); K.disc(c, X(CX), Y(CY0), R * k + w / 2, null, '#8fa2c2', 1.4); K.disc(c, X(CX), Y(CY0), R * k - w / 2, null, '#8fa2c2', 1.4);
      for (let i = 0; i < NQ; i++) { const a = K.TAU * (i + 0.5) / NQ; chg(c, X(CX) + Math.cos(a) * (R * k), Y(CY0) - Math.sin(a) * (R * k), 1, E.nar ? 5.5 : 6.5); }
      K.txt(c, E, 'metal shell', X(CX), Y(CY0 - R) - (E.nar ? 22 : 26), { a: 'center', w: 600, c: MUTE });
    },
    frame(c, E, S) {
      const { X, Y, k, nar } = E, go = S.st !== 'ask', t = go ? S.t : 0, g = ease(t / GROW), len = (nar ? 1.45 : 1.75) * g;
      /* the field outside: radial lines, between the surface charges */
      if (g > 0) for (let i = 0; i < 16; i++) { const a = K.TAU * i / 16, ux = Math.cos(a), uy = -Math.sin(a), r0 = R * k + (nar ? 9 : 11), r1 = r0 + len * k; if (r1 - r0 < 6) continue; fline(c, [[X(CX) + ux * r0, Y(CY0) + uy * r0], [X(CX) + ux * r1, Y(CY0) + uy * r1]], FLC + '.8)', 1.6, [0.6], nar ? 5 : 6); }
      const s = go ? ease((t - GROW) / MOVE) : 0, [px, py] = route(s);
      if (s > 0.01) { const n = Math.ceil(s * 80); K.line(c, Array.from({ length: n + 1 }, (_, i) => E.P(route(s * i / n))), 'rgba(255,214,10,.45)', 1.5, [4, 5]); }
      probe(c, E, X(px), Y(py));
      K.txt(c, E, 'field at probe: ' + (go && t > GROW * 0.6 ? '0 N/C' : '?'), E.W - 12, 10, { a: 'right', b: 'top', c: go ? YE : '#e9eef6' });
    },
  });
}
