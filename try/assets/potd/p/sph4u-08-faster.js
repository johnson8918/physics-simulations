/* sph4u-08-faster (puzzle of the day) */
/* SPH4U Ch 8: two protons in the same field into the page (⊗); B moves twice as fast as A. r = mv/qB, so B's circle has twice the radius (1.7 and 3.4 units here).
   The time for one lap, T = 2πm/qB, does not depend on speed, so both finish a lap together (3.0 s in the drawing). Both curve up at the start: right × [in] = up. */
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
  const A = { x: -3.4, y: -4.0, r: 1.7 }, B = { x: 2.2, y: -4.0, r: 3.4 }, TL = 3.0;
  const at = (P, t) => { const a = -Math.PI / 2 + K.TAU * t / TL; return [P.x + P.r * Math.cos(a), P.y + P.r + P.r * Math.sin(a), a]; };
  Potd.add({
    id: 'sph4u-08-faster', course: 'SPH4U', ch: 8, diff: 3, title: 'A faster charge in the same field',
    q: 'How does B’s circle compare?', lede: 'Two protons, A and B, move right into the same magnetic field, which points into the page. B moves twice as fast.',
    picks: [{ a: 'S', label: 'The same' }, { a: 'B', label: 'Bigger' }, { a: 'M', label: 'Smaller' }], right: 'B',
    ok: 'Right! Its circle is twice as big.', no: 'Not quite. Its circle is twice as big.',
    mis: 'A faster charge turns in a bigger circle.', why: 'The radius is r = mv/qB, so twice the speed gives twice the radius. Both still take the same time for one lap.',
    aria: 'A magnetic field into the page, drawn as crosses in circles. Two protons sit near the bottom: A on the left with a short velocity arrow to the right, and B on the right with an arrow twice as long.',
    view: { x: [-8, 8], y: [-5.2, 5.2], nar: { x: [-6.4, 6.4], y: [-5.3, 5.3] } }, T: TL, rate: 1, hold: 1.4, note: '', slow: '',
    still(c, E) { K.lab(c, E); const pp = [A, B].flatMap(P => [...Array.from({ length: 97 }, (_, i) => E.P(at(P, TL * i / 96))), ...Array.from({ length: 18 }, (_, i) => E.P([P.x + 0.6 * (i % 2), P.y + P.r * (Math.floor(i / 2) / 8)]))]); bgrid(c, E, 0, 0, E.W, E.H, -1, { skip: (x, y) => K.near(x, y, pp) < 15 || (y < 36 && (x < (E.nar ? 74 : 86) || x > E.W - (E.nar ? 190 : 225))) }); btag(c, E, -1); },
    frame(c, E, S) {
      const { X, Y, k, nar } = E, go = S.st !== 'ask', fin = S.st === 'done', t = go ? S.t : 0, w = nar ? 2.4 : 3;
      for (const [P, col, lab, v] of [[A, '#ffd60a', 'A', 1], [B, '#22b8f0', 'B', 2]]) {
        if (go) { const n = Math.max(2, Math.ceil(t / TL * 96)); K.line(c, Array.from({ length: n + 1 }, (_, i) => E.P(at(P, t * i / n))), col, 2.2); }
        if (fin) { const cx = X(P.x), cy = Y(P.y + P.r), by = Y(P.y) - E.r - 2; K.line(c, [[cx, cy], [cx, by]], 'rgba(233,238,246,.7)', 1.4, [4, 4]); K.disc(c, cx, cy, 2.6, '#e9eef6'); K.txt(c, E, lab === 'A' ? 'r' : '2r', cx + 7, (cy + by) / 2, { w: 700, c: col }); }
        const [x, y, a] = at(P, t), px = X(x), py = Y(y), L = Math.max(22, k * 0.9) * v;
        if (!fin) K.arrow(c, px - Math.sin(a) * (E.r + 3), py - Math.cos(a) * (E.r + 3), px - Math.sin(a) * (E.r + 3 + L), py - Math.cos(a) * (E.r + 3 + L), GN, w);
        K.ball(c, E, px, py, col, lab);
      }
      if (fin) K.txt(c, E, 'same time for one lap', E.W - 12, 10, { a: 'right', b: 'top', c: YE });
    },
  });
}
