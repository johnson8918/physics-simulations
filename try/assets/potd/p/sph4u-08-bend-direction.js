/* sph4u-08-bend-direction (puzzle of the day) */
/* SPH4U Ch 8: a + charge moving right enters a uniform field into the page (⊗). F = qv × B: right × [in] = up (RHR #3: thumb along v, fingers into the page, palm pushes up).
   The force is always at 90° to the velocity, so the path is an arc of a circle (radius r = mv/qB, 3.0 units here) at a steady speed of 5.0 units a second. */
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
  const XS = -6.0, XB = -2.5, Y0 = -0.3, R = 3.0, V = 5.0, TIN = (XB - XS) / V, TARC = Math.PI / 2 * R / V;
  /* path 1 bends down, path 2 up, path 3 straight on */
  const PATHS = {
    1: q => q <= 0 ? [XS + (XB - XS) * (1 + q), Y0] : [XB + R * Math.sin(q * Math.PI / 2), Y0 - R + R * Math.cos(q * Math.PI / 2)],
    2: q => q <= 0 ? [XS + (XB - XS) * (1 + q), Y0] : [XB + R * Math.sin(q * Math.PI / 2), Y0 + R - R * Math.cos(q * Math.PI / 2)],
    3: (q, E) => q <= 0 ? [XS + (XB - XS) * (1 + q), Y0] : [XB + ((E && E.nar ? 4.9 : 6.0) - XB) * q, Y0],
  };
  const path = (E, id, n = 48) => Array.from({ length: n + 1 }, (_, i) => E.P(PATHS[id](-1 + 2 * i / n, E)));
  const ends = E => { const o = (E.nar ? 10 : 12) * 2 + 9; return { 1: [E.X(XB + R), E.Y(Y0 - R) + o], 2: [E.X(XB + R), E.Y(Y0 + R) - o], 3: [E.X(E.nar ? 4.9 : 6.0) + o, E.Y(Y0)] }; };
  /* where the charge is t seconds after the pick, and its direction (radians, y up) */
  const at = t => { if (t < TIN) return [XS + V * t, Y0, 0]; const q = Math.min(1, (t - TIN) / TARC), a = q * Math.PI / 2; return [XB + R * Math.sin(a), Y0 + R - R * Math.cos(a), a]; };
  Potd.add({
    id: 'sph4u-08-bend-direction', course: 'SPH4U', ch: 8, diff: 3, title: 'Which way does it bend?',
    q: 'Which path does the + charge take?', lede: 'A + charge moving right enters a uniform magnetic field that points into the page.',
    picks: [{ a: '1', label: 'Path 1', n: '1' }, { a: '2', label: 'Path 2', n: '2' }, { a: '3', label: 'Path 3', n: '3' }], right: '2',
    ok: 'Right! It bends up.', no: 'Not quite. It bends up.',
    mis: 'The force is across the motion, set by RHR #3.', why: 'RHR #3: thumb along the velocity, fingers into the page with the field, and your palm pushes up, so the force bends it up.',
    aria: 'A + charge moves right toward a region of magnetic field into the page, drawn as crosses in circles. Three dashed paths leave the edge of the field: 1 curves down, 2 curves up, 3 goes straight on.',
    view: { x: [-8, 8], y: [-5.2, 5.2], nar: { x: [-6.4, 6.4], y: [-5.3, 5.3] } }, T: TIN + TARC, rate: 0.55, hold: 1.2, note: '', slow: '',
    still(c, E) { K.lab(c, E); const l = E.X(XB), pp = ['1', '2', '3'].flatMap(id => path(E, id, 80)), e2 = Object.values(ends(E)); bgrid(c, E, l, 0, E.W - l, E.H, -1, { skip: (x, y) => K.near(x, y, pp) < 13 || K.near(x, y, e2) < 22 || (y < 36 && x < l + 90) }); K.line(c, [[l, 0], [l, E.H]], 'rgba(190,170,255,.35)', 1.2, [5, 5]); btag(c, E, -1, l + 10); },
    frame(c, E, S) {
      const { X, Y, k, nar } = E, go = S.st !== 'ask', fin = S.st === 'done', t = go ? S.t : 0, r = nar ? 10 : 12, E2 = ends(E), w = nar ? 2.4 : 3;
      for (const id of ['1', '2', '3']) K.dashed(c, path(E, id), fin ? (id === this.right ? 0.75 : 0.22) : 0.6);
      for (const id of ['1', '2', '3']) { c.globalAlpha = fin && id !== this.right && id !== S.pick ? 0.45 : 1; K.badge(c, E, id, ...E2[id], go && id === S.pick); c.globalAlpha = 1; }
      if (go) for (let s = 0.2; s < t - 1e-6; s += 0.2) { const [gx, gy] = at(s); chg(c, X(gx), Y(gy), 1, r, 0.3); }
      const [x, y, a] = at(t), px = X(x), py = Y(y), L = Math.max(28, k * 1.0);
      /* the velocity arrow is shortened as the charge nears a badge, so its tip never runs onto the badge */
      let Lv = L; const br = (nar ? 10 : 12) + 4; for (const id of ['1', '2', '3']) { const [bx, by] = E2[id], dx = bx - px, dy = by - py, along = dx * Math.cos(a) - dy * Math.sin(a), off = Math.abs(dx * Math.sin(a) + dy * Math.cos(a)); if (along > 0 && off < br + 6) Lv = Math.min(Lv, along - Math.sqrt(Math.max(0, br * br - off * off)) - (r + 3)); }
      if (!fin && Lv > 6) K.arrow(c, px + Math.cos(a) * (r + 3), py - Math.sin(a) * (r + 3), px + Math.cos(a) * (r + 3 + Lv), py - Math.sin(a) * (r + 3 + Lv), GN, w);
      if (go && t > TIN) { const ux = -Math.sin(a), uy = Math.cos(a); K.arrow(c, px + ux * (r + 3), py - uy * (r + 3), px + ux * (r + 3 + L), py - uy * (r + 3 + L), OR, w); }
      chg(c, px, py, 1, r);
    },
    hit(x, y, E) { const E2 = ends(E); let best = null, d0 = 18; for (const id of ['1', '2', '3']) { const d = E.K.near(x, y, [...path(E, id).slice(26), E2[id]]); if (d < d0) { d0 = d; best = id; } } return best; },
  });
}
