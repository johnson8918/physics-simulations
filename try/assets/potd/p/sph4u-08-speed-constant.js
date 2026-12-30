/* sph4u-08-speed-constant (puzzle of the day) */
/* SPH4U Ch 8: a + charge circling in a uniform field into the page (⊗). The magnetic force is always at 90° to the velocity, so it does no work (W = Fd cos 90° = 0):
   the kinetic energy and the speed (2.0 × 10⁶ m/s here) never change. Faint copies every 30° of turn, at equal times, are evenly spaced. 1.25 laps in 3.75 s. */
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
  const CX = -1.8, CY0 = -0.3, R = 2.4, TL = 3.0, LAPS = 1.25, GX = 4.3, GY = 0.4, GR = 1.25, FRAC = 0.62;
  const at = t => { const a = -Math.PI / 2 + K.TAU * t / TL; return [CX + R * Math.cos(a), CY0 + R * Math.sin(a), a]; };
  Potd.add({
    id: 'sph4u-08-speed-constant', course: 'SPH4U', ch: 8, diff: 2, title: 'Does the magnetic force change the speed?',
    q: 'As the charge goes round, what happens to its speed?', lede: 'A + charge moves on a circle in a uniform magnetic field that points into the page.',
    picks: [{ a: 'U', label: 'Speeds up' }, { a: 'D', label: 'Slows down' }, { a: 'S', label: 'Stays the same' }], right: 'S',
    ok: 'Right! Its speed stays the same.', no: 'Not quite. Its speed stays the same.',
    mis: 'A magnetic force changes direction, never speed.', why: 'The force is always at 90° to the motion, so it does no work. The kinetic energy, and so the speed, never change.',
    aria: 'A magnetic field into the page, drawn as crosses in circles. A + charge sits at the bottom of a dashed circle with a velocity arrow to the right. A speed gauge stands on the right.',
    view: { x: [-8, 8], y: [-5.2, 5.2], nar: { x: [-6.4, 6.4], y: [-5.3, 5.3] } }, T: TL * LAPS, rate: 1, hold: 1, note: '', slow: '',
    still(c, E) {
      K.lab(c, E); const { X, Y, k, nar } = E; const pp = Array.from({ length: 97 }, (_, i) => E.P(at(TL * i / 96))); bgrid(c, E, 0, 0, X(GX - GR - 0.6), E.H, -1, { skip: (x, y) => K.near(x, y, pp) < 15 || (y < 36 && (x < (nar ? 74 : 86) || x > E.W - (nar ? 200 : 240))) }); btag(c, E, -1);
      c.setLineDash([4, 6]); K.disc(c, X(CX), Y(CY0), R * k, null, 'rgba(233,238,246,.3)', 1.4); c.setLineDash([]);
      /* the speed gauge */
      const gx = X(GX), gy = Y(GY), gr = GR * k; c.beginPath(); c.arc(gx, gy, gr, Math.PI, K.TAU); c.lineTo(gx - gr, gy); c.fillStyle = DARK; c.fill(); c.strokeStyle = K.EDGE; c.lineWidth = 1.8; c.stroke();
      c.strokeStyle = '#8fa2c2'; c.lineWidth = 1.4; c.beginPath(); for (let i = 0; i <= 10; i++) { const a = Math.PI + Math.PI * i / 10, l = i % 5 ? 5 : 9; c.moveTo(gx + Math.cos(a) * (gr - 2), gy + Math.sin(a) * (gr - 2)); c.lineTo(gx + Math.cos(a) * (gr - 2 - l), gy + Math.sin(a) * (gr - 2 - l)); } c.stroke();
      K.txt(c, E, 'speed', gx, gy + (nar ? 14 : 16), { a: 'center', w: 600, c: MUTE }); K.txt(c, E, '2.0 × 10⁶ m/s', gx, gy + (nar ? 31 : 36), { a: 'center', w: 700 });
    },
    frame(c, E, S) {
      const { X, Y, k, nar } = E, go = S.st !== 'ask', fin = S.st === 'done', t = go ? S.t : 0, r = nar ? 10 : 12, w = nar ? 2.4 : 3, L = Math.max(28, k * 1.0);
      if (go) for (let s = TL / 12; s < t - 1e-6 && s < TL - 1e-6; s += TL / 12) { const [gx, gy] = at(s); chg(c, X(gx), Y(gy), 1, r, 0.28); }
      const [x, y, a] = at(t), px = X(x), py = Y(y), tx = -Math.sin(a), ty = -Math.cos(a), ux = -Math.cos(a), uy = Math.sin(a);
      K.arrow(c, px + tx * (r + 3), py + ty * (r + 3), px + tx * (r + 3 + L), py + ty * (r + 3 + L), GN, w);
      if (go) { K.arrow(c, px + ux * (r + 3), py + uy * (r + 3), px + ux * (r + 3 + L * 0.85), py + uy * (r + 3 + L * 0.85), OR, w); const q = r + 7; K.line(c, [[px + ux * q, py + uy * q], [px + ux * q + tx * q, py + uy * q + ty * q], [px + tx * q, py + ty * q]], '#e9eef6', 1.3); }
      chg(c, px, py, 1, r);
      /* the gauge's needle never moves */
      const gx = X(GX), gy = Y(GY), na = Math.PI + Math.PI * FRAC, nl = GR * k - 12; K.line(c, [[gx, gy], [gx + Math.cos(na) * nl, gy + Math.sin(na) * nl]], go ? YE : '#e9eef6', 2.4); K.disc(c, gx, gy, 3.5, '#e9eef6');
      if (go) { c.globalAlpha = ease((t - 0.8) / 0.4); K.txt(c, E, 'work done by the force: 0 J', E.W - 12, 10, { a: 'right', b: 'top', c: YE }); c.globalAlpha = 1; }
    },
  });
}
