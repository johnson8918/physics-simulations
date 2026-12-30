/* sph4u-07-twice-distance (puzzle of the day) */
/* SPH4U Ch 7: a probe moves from r to 2r away from a + point charge. ε = kq/r². Drawn at 1 unit = 0.1 m.
   q = 3.0 × 10⁻⁹ C and r = 0.26 m give ε = 8.99 × 10⁹ × 3.0 × 10⁻⁹ / 0.26² = 400 N/C; at 2r = 0.52 m it is 400 × (1/2)² = 100 N/C. The arrow and the bar both scale as 1/r². */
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
  const QX = -5.4, QY = 1.2, RR = 2.6, L1 = 1.75, BX = [3.2, 4.7], BY = -1.8, BH = 3.6, BW = 0.7, E1 = 400, MOVE = 1.5;
  const probe = (c, E, x, y, a = 1, dash) => { const r = E.nar ? 6 : 7; c.save(); c.globalAlpha *= a; if (dash) { c.setLineDash([3, 3]); K.disc(c, x, y, r, null, 'rgba(255,214,10,.6)', 1.6); c.setLineDash([]); c.restore(); return r; } K.disc(c, x, y, r, null, K.INK, 4.4); K.disc(c, x, y, r, null, YE, 2); c.restore(); return r; };
  Potd.add({
    id: 'sph4u-07-twice-distance', course: 'SPH4U', ch: 7, diff: 1, title: 'Twice as far from a charge',
    q: 'The probe moves out to 2r. What is the field there?', lede: 'A field probe sits at distance r from a + point charge.',
    picks: [{ a: 'H', label: 'Half' }, { a: 'S', label: 'The same' }, { a: 'Q', label: 'One quarter' }], right: 'Q',
    ok: 'Right! It drops to one quarter.', no: 'Not quite. It drops to one quarter.',
    mis: 'A point charge’s field falls with distance squared.', why: 'The field is ε = kq/r². Doubling r makes r² four times bigger, so the field is one quarter as strong.',
    aria: 'A + point charge on the left and a field probe at distance r, with a field arrow pointing away from the charge. A dashed circle marks the spot at 2r. On the right, a bar shows the field strength at r and an empty bar is for 2r.',
    view: { x: [-8, 8], y: [-5.2, 5.2], nar: { x: [-6.4, 6.4], y: [-5.3, 5.3] } }, T: MOVE + 0.8, rate: 1, hold: 1.2, note: '', slow: '',
    still(c, E) { K.lab(c, E); },
    frame(c, E, S) {
      const { X, Y, k, nar } = E, go = S.st !== 'ask', t = go ? S.t : 0, u = ease(t / MOVE), d = RR * (1 + u), px = QX + d, f = (RR / d) ** 2, fin = S.st === 'done';
      /* distance marks under the axis */
      const dy = Y(QY - 1.0); K.line(c, [[X(QX), dy], [X(px), dy]], 'rgba(233,238,246,.55)', 1.4); for (const x of [X(QX), X(px)]) K.line(c, [[x, dy - 5], [x, dy + 5]], 'rgba(233,238,246,.55)', 1.4);
      if (go && u > 0.02) { K.line(c, [[X(QX + RR), dy - 4], [X(QX + RR), dy + 4]], 'rgba(233,238,246,.35)', 1.2); }
      K.txt(c, E, u > 0.98 ? '2r' : 'r', X(QX + d / 2), dy + (nar ? 13 : 15), { a: 'center', w: 700 });
      chg(c, X(QX), Y(QY), 1, nar ? 11 : 13);
      if (!go) probe(c, E, X(QX + 2 * RR), Y(QY), 1, true); else if (u < 0.98) probe(c, E, X(QX + RR), Y(QY), 0.35);
      const rp = probe(c, E, X(px), Y(QY)), L = L1 * f * k; if (L > 4) K.arrow(c, X(px) + rp + 3, Y(QY), X(px) + rp + 3 + Math.max(L, 10), Y(QY), YE, nar ? 2.4 : 3);
      vsym(c, E, 'ε', '', X(px) + rp + 3 + Math.max(L, 10) / 2, Y(QY) - (nar ? 15 : 18), { a: 'center', c: YE });
      /* the field-strength bars, with level lines at one half and one quarter of the first */
      const b0 = Y(BY), hp = BH * k;
      for (const [q, lab] of [[0.5, '½'], [0.25, '¼']]) { const y = b0 - hp * q; K.line(c, [[X(BX[0] - BW), y], [X(BX[1] + BW), y]], 'rgba(233,238,246,' + (fin && q === 0.25 ? '.75' : '.28') + ')', 1.2, [4, 4]); K.txt(c, E, lab, X(BX[1] + BW) + 5, y, { w: 700, c: fin && q === 0.25 ? YE : MUTE }); }
      const bar = (x, h, hollow) => { const l = X(x - BW / 2), w = BW * k; if (hollow) { c.setLineDash([4, 4]); c.strokeStyle = 'rgba(233,238,246,.5)'; c.lineWidth = 1.4; c.strokeRect(l, b0 - hp, w, hp); c.setLineDash([]); } if (h > 0.5) K.box(c, l, b0 - h, w, h, YE, K.EDGE, 1.4); };
      bar(BX[0], hp, false); bar(BX[1], go ? hp * f : 0, true); if (!go) K.txt(c, E, '?', X(BX[1]), b0 - hp / 2, { a: 'center', w: 800 });
      K.line(c, [[X(BX[0] - BW), b0], [X(BX[1] + BW), b0]], K.EDGE, 1.6);
      K.txt(c, E, 'at r', X(BX[0]), b0 + (nar ? 13 : 15), { a: 'center', w: 700 }); K.txt(c, E, 'at 2r', X(BX[1]), b0 + (nar ? 13 : 15), { a: 'center', w: 700 });
      K.txt(c, E, 'field: ' + Math.round(E1 * f) + ' N/C', E.W - 12, 10, { a: 'right', b: 'top' });
    },
  });
}
