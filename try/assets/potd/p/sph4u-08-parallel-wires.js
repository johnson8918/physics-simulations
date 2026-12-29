/* sph4u-08-parallel-wires (puzzle of the day) */
/* SPH4U Ch 8: two long parallel wires, both carrying current up the page. RHR #1: the left wire's field circles it, and at the right wire it points into the page (⊗);
   the right wire's field at the left wire points out of the page (⊙). RHR #3: up × [in] = left on the right wire, up × [out] = right on the left wire, so they attract.
   The wires are held at their ends, so they bow toward each other in the middle (drawn far bigger than real). */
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
  const XW = 1.6, YT = 3.9, RG = 0.8, FA = 1.3, BOW = 2.3, BMAX = 0.4, RY = 0.55;
  const plus = (c, x, y, r) => { K.disc(c, x, y, r + 1.3, '#0a101d'); K.disc(c, x, y, r, '#d92b45', '#fff', 1.1); const q = r * 0.56; c.strokeStyle = '#fff'; c.lineWidth = Math.max(1.3, r * 0.32); c.lineCap = 'butt'; c.beginPath(); c.moveTo(x - q, y); c.lineTo(x + q, y); c.moveTo(x, y - q); c.lineTo(x, y + q); c.stroke(); c.lineCap = 'round'; };
  /* the wire's x at height y, bowed by b toward the middle (s = −1 for the left wire, +1 for the right) */
  const wx = (s, y, b) => s * XW - s * b * (1 - (y / YT) ** 2);
  Potd.add({
    id: 'sph4u-08-parallel-wires', course: 'SPH4U', ch: 8, diff: 5, title: 'Parallel currents',
    q: 'What do the two wires do?', lede: 'Two long parallel wires each carry a current up the page, held tight at their ends.',
    picks: [{ a: 'A', label: 'Attract' }, { a: 'R', label: 'Repel' }, { a: 'N', label: 'Nothing' }], right: 'A',
    ok: 'Right! They attract.', no: 'Not quite. They attract.',
    mis: 'Currents in the same direction attract.', why: 'Each wire sits in the other’s magnetic field (RHR #1), and RHR #3 then gives a push toward the other wire.',
    aria: 'Two vertical wires side by side, held at the top and bottom, each with + charges flowing up it.',
    view: { x: [-8, 8], y: [-5.2, 5.2], nar: { x: [-6.4, 6.4], y: [-5.3, 5.3] } }, T: BOW + 1.2, rate: 1, hold: 1, note: '', slow: '',
    still(c, E) { K.lab(c, E); const { X, Y, k, nar } = E, m = nar ? 0.9 : 1.1; for (const s of [-1, 1]) for (const y of [YT, -YT]) K.box(c, X(s * XW) - 14 * m, Y(y) + (y > 0 ? -10 * m : 0), 28 * m, 10 * m, '#3a4b68'); },
    frame(c, E, S) {
      const { X, Y, k, nar } = E, go = S.st !== 'ask', fin = S.st === 'done', t = go ? S.t : 0, b = BMAX * ease((t - BOW) / 1.0), w = nar ? 2.4 : 3, rd = nar ? 3.4 : 4.2, sp = nar ? 19 : 24;
      /* the field rings: one round each wire, reaching the other wire; front half solid, back half dashed, arrows anticlockwise seen from above */
      const g = ease(t / RG);
      /* each ring in two parts: the back half (dashed) behind the wires, the front half (solid, with a dark edge) in front of the wire it circles */
      const ring = front => { if (g > 0) for (const s of [-1, 1]) { const cx = X(s * XW), cy = Y(-s * 1.6), rx = 2 * XW * k, ry = RY * k; c.save(); c.globalAlpha = g; c.lineWidth = 1.6;
        if (front) { c.strokeStyle = 'rgba(10,16,29,.7)'; c.lineWidth = 4; c.beginPath(); c.ellipse(cx, cy, rx, ry, 0, 0.12, Math.PI - 0.12); c.stroke(); c.strokeStyle = 'rgba(190,170,255,.75)'; c.lineWidth = 1.6; c.beginPath(); c.ellipse(cx, cy, rx, ry, 0, 0, Math.PI); c.stroke(); }
        else { c.strokeStyle = 'rgba(190,170,255,.75)'; c.setLineDash([4, 4]); c.beginPath(); c.ellipse(cx, cy, rx, ry, 0, Math.PI, K.TAU); c.stroke(); c.setLineDash([]); }
        const [th, col] = front ? [Math.PI / 2 + 0.55, LIL] : [Math.PI * 1.5 - 0.55, 'rgba(203,188,255,.8)']; head(c, cx + rx * Math.cos(th), cy + ry * Math.sin(th), Math.atan2(-ry * Math.cos(th), rx * Math.sin(th)), 7, col); c.restore(); } };
      ring(false);
      /* the wires and their current: + charges flowing up */
      for (const s of [-1, 1]) { const pts = []; for (let y = -YT; y <= YT + 1e-6; y += YT / 20) pts.push([X(wx(s, y, b)), Y(y)]); K.line(c, pts, WIRE, nar ? 2.4 : 2.8);
        const tot = YT * 2 * k, ph = (S.now * 34) % sp; for (let m = ph; m < tot - 4; m += sp) { const y = -YT + m / k; if (Math.abs(y + s * 1.6) < 0.5 && g > 0) continue; plus(c, X(wx(s, y, b)), Y(y), rd); } }
      ring(true);
      if (g > 0) for (const s of [-1, 1]) { const y = s * 1.6, x = X(wx(s, y, b)), rb = nar ? 7 : 8.5; c.save(); c.globalAlpha = g; K.disc(c, x, Y(y), rb + 2, '#0a101d'); bsym(c, x, Y(y), rb, s > 0 ? -1 : 1, LIL, 1.8); c.restore();
        const f = ease((t - FA) / 0.5); if (f > 0) { const L = Math.max(26, k * 1.0) * f; K.arrow(c, x - s * (rb + 4), Y(y), x - s * (rb + 4 + L), Y(y), OR, w); } }
      const r = rd; plus(c, 12 + r, E.H - 13, r); K.txt(c, E, 'conventional current', 12 + 2 * r + 6, E.H - 12.5, { s: 12, w: 600, c: MUTE });
    },
  });
}
