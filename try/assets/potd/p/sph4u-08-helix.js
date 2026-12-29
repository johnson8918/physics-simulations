/* sph4u-08-helix (puzzle of the day) */
/* SPH4U Ch 8: a + charge moves at 70° to a uniform field pointing right. Split the velocity: the part along the field feels no force and stays the same;
   the part across it (v sin 70°) is turned in a circle of radius r = m v sin 70° / qB (1.3 units here). Together: a helix along the field, with pitch
   2πr / tan 70° = 2π × 1.3 / 2.75 = 3.0 units per turn. Drawn in an oblique view (depth z shifts the picture sideways by 0.85 z); the back of each turn is dashed.
   At the start the charge is nearest you and moving up; v × B = up × right = into the page, so it first swings away from you. */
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
  const X0 = -5.6, YC = -0.3, R = 1.3, TAN = Math.tan(70 * Math.PI / 180), PITCH = K.TAU * R / TAN, TURNS = 3, TT = 1.25, OB = 0.85, LY = [2.6, -3.2];
  const at = t => { const w = K.TAU / TT, x = X0 + PITCH * t / TT, y = YC + R * Math.sin(w * t), z = R * Math.cos(w * t); return [x + OB * z, y, z]; };
  Potd.add({
    id: 'sph4u-08-helix', course: 'SPH4U', ch: 8, diff: 4, title: 'Moving at an angle to the field',
    q: 'What path does the + charge follow?', lede: 'A + charge moves at an angle to a uniform magnetic field that points to the right.',
    picks: [{ a: 'C', label: 'A circle' }, { a: 'L', label: 'A straight line' }, { a: 'H', label: 'A helix' }], right: 'H',
    ok: 'Right! It spirals along the field in a helix.', no: 'Not quite. It spirals along the field in a helix.',
    mis: 'Along the field it drifts, across it it circles.', why: 'The velocity along the field feels no force, while the part across it goes round in a circle. Together they make a helix.',
    aria: 'Horizontal magnetic field lines point to the right. A + charge on the left has a velocity arrow pointing up and to the right, at a steep angle to the field.',
    view: { x: [-8, 8], y: [-5.2, 5.2], nar: { x: [-6.4, 6.4], y: [-5.3, 5.3] } }, T: TT * TURNS, rate: 1, hold: 1.2, note: '', slow: '',
    still(c, E) {
      K.lab(c, E); const { X, Y, W, nar } = E;
      for (const y of LY) fline(c, [[0, Y(y)], [W, Y(y)]], 'rgba(190,170,255,.6)', 1.6, [0.22, 0.5, 0.78], nar ? 6 : 7);
      vsym(c, E, 'B', '', X(nar ? -5.9 : -7.2), Y(LY[0]) - (nar ? 16 : 19), { c: LIL });
    },
    frame(c, E, S) {
      const { X, Y, k, nar } = E, go = S.st !== 'ask', fin = S.st === 'done', t = go ? S.t : 0, r = nar ? 10 : 12, w = nar ? 2.4 : 3;
      /* the trail: bright where the charge is nearer you (z > 0), faint and dashed behind */
      if (go) { const n = Math.max(2, Math.ceil(t * 90)); let run = [], front = null; const flush = () => { if (run.length > 1) K.line(c, run, front ? 'rgba(229,72,77,.9)' : 'rgba(229,72,77,.4)', front ? 2.3 : 1.6, front ? null : [4, 4]); };
        for (let i = 0; i <= n; i++) { const [x, y, z] = at(t * i / n), f = z >= 0, p = E.P([x, y]); if (front !== null && f !== front) { run.push(p); flush(); run = [p]; } else run.push(p); front = f; } flush(); }
      const [x, y, z] = at(t), px = X(x), py = Y(y), sz = r * (1 + 0.12 * z / R);
      if (!go) { const a = 70 * Math.PI / 180, L = Math.max(36, k * 1.5); K.line(c, [[px + r + 3, py], [px + r + 3 + L * 0.9, py]], 'rgba(233,238,246,.45)', 1.3, [4, 4]); c.strokeStyle = 'rgba(233,238,246,.7)'; c.lineWidth = 1.3; c.beginPath(); c.arc(px, py, r + 16, -a, 0); c.stroke(); K.txt(c, E, '70°', px + r + 20, py - (nar ? 14 : 16), { s: 12, w: 700, c: MUTE });
        K.arrow(c, px + Math.cos(a) * (r + 3), py - Math.sin(a) * (r + 3), px + Math.cos(a) * (r + 3 + L), py - Math.sin(a) * (r + 3 + L), GN, w); }
      chg(c, px, py, 1, sz, go && z < 0 ? 0.75 : 1);
    },
  });
}
