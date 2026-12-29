/* sph4u-07-equipotential (puzzle of the day) */
/* SPH4U Ch 7: a small + test charge carried along an equipotential circle round a + point charge.
   V = kQ/r is the same all round the circle (25 V on it here; 40 V and 18 V on the circles inside and outside), so W = qΔV = 0.
   The field's force is radial (outward) and the motion is along the circle, always at 90° to it, so the force does no work at any moment. */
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
  const CX = -1.2, CY0 = -0.9, RS = [1.6, 2.6, 3.6], VS = ['40 V', '25 V', '18 V'], R = 2.6, A0 = 140, A1 = 40, D = Math.PI / 180, MOVE = 2.6;
  const at = a => [CX + R * Math.cos(a * D), CY0 + R * Math.sin(a * D)];
  Potd.add({
    id: 'sph4u-07-equipotential', course: 'SPH4U', ch: 7, diff: 2, title: 'Moving along an equipotential',
    q: 'How much work does the field do on the test charge?', lede: 'A small + test charge is carried along the 25 V equipotential line.',
    picks: [{ a: 'P', label: 'Positive' }, { a: 'N', label: 'Negative' }, { a: 'Z', label: 'Zero' }], right: 'Z',
    ok: 'Right! The field does zero work.', no: 'Not quite. The field does zero work.',
    mis: 'Along an equipotential, the field does no work.', why: 'The potential stays at 25 V, so ΔV = 0 and W = qΔV = 0. The push is always at 90° to the motion.',
    aria: 'A + point charge with field lines pointing out from it and three dashed circles round it, the equipotential lines, labelled 40 V, 25 V and 18 V. A small + test charge sits on the 25 V circle, and an arrow along the circle shows where it will be carried.',
    view: { x: [-8, 8], y: [-5.2, 5.2], nar: { x: [-6.4, 6.4], y: [-5.3, 5.3] } }, T: MOVE + 0.4, rate: 1, hold: 1.2, note: '', slow: '',
    still(c, E) {
      K.lab(c, E); const { X, Y, k, nar } = E, rq = nar ? 11 : 13;
      for (let i = 0; i < 8; i++) { const a = (i * 45 + 22.5) * D, ux = Math.cos(a), uy = -Math.sin(a), r0 = rq + 4, r1 = 4.6 * k; fline(c, [[X(CX) + ux * r0, Y(CY0) + uy * r0], [X(CX) + ux * r1, Y(CY0) + uy * r1]], FLC + '.4)', 1.3, [0.62], nar ? 5 : 6); }
      RS.forEach((r, i) => { c.setLineDash([5, 5]); K.disc(c, X(CX), Y(CY0), r * k, null, i === 1 ? 'rgba(255,214,10,.75)' : 'rgba(255,214,10,.4)', i === 1 ? 2 : 1.4); c.setLineDash([]); K.txt(c, E, VS[i], X(CX), Y(CY0 - r) + 4, { a: 'center', b: 'top', c: i === 1 ? YE : 'rgba(255,214,10,.8)', s: E.nar ? 12 : 14 }); });
      chg(c, X(CX), Y(CY0), 1, rq);
    },
    frame(c, E, S) {
      const { X, Y, k, nar } = E, go = S.st !== 'ask', fin = S.st === 'done', t = go ? S.t : 0, u = ease(t / MOVE), a = A0 + (A1 - A0) * u, [x, y] = at(a), w = nar ? 2.2 : 2.6;
      /* where it goes: a guide arrow just outside the circle while asking, faint copies once it moves */
      if (!go) { const g = Array.from({ length: 31 }, (_, i) => { const q = (A0 - 10 - (A0 - A1 - 20) * i / 30) * D; return [X(CX) + Math.cos(q) * (R * k + (nar ? 14 : 17)), Y(CY0) - Math.sin(q) * (R * k + (nar ? 14 : 17))]; }); K.line(c, g, 'rgba(233,238,246,.6)', 1.6); const [p, q, h] = along(g, 1); head(c, p, q, h, 7, 'rgba(233,238,246,.8)'); }
      else for (let s = 0.2; s < u - 0.02; s += 0.2) { const [gx, gy] = at(A0 + (A1 - A0) * s); tq(c, E, X(gx), Y(gy), 0.3); }
      const px = X(x), py = Y(y), rt = nar ? 5.5 : 6.5;
      if (go && u < 0.999 || fin) { const ux = Math.cos(a * D), uy = -Math.sin(a * D), tx = Math.sin(a * D), ty = Math.cos(a * D), Lf = Math.max(24, k * 0.95), Lv = Math.max(24, k * 0.95);
        /* the push (outward, orange) and the motion (along the circle, green), with a right-angle mark */
        K.arrow(c, px + ux * (rt + 3), py + uy * (rt + 3), px + ux * (rt + 3 + Lf), py + uy * (rt + 3 + Lf), OR, w);
        if (!fin) { K.arrow(c, px + tx * (rt + 3), py + ty * (rt + 3), px + tx * (rt + 3 + Lv), py + ty * (rt + 3 + Lv), GN, w); const q = rt + 8; K.line(c, [[px + ux * q, py + uy * q], [px + ux * q + tx * q, py + uy * q + ty * q], [px + tx * q, py + ty * q]], '#e9eef6', 1.3); } }
      tq(c, E, px, py);
      K.txt(c, E, 'potential: 25 V', E.W - 12, 10, { a: 'right', b: 'top' });
      if (go) { c.globalAlpha = ease((t - MOVE * 0.5) / 0.4); K.txt(c, E, 'work done by field: 0 J', E.W - 12, nar ? 28 : 32, { a: 'right', b: 'top', c: YE }); c.globalAlpha = 1; }
    },
  });
}
