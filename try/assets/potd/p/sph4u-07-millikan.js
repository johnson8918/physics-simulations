/* sph4u-07-millikan (puzzle of the day) */
/* SPH4U Ch 7: a Millikan oil drop (negative) hangs still between plates 1.0 cm apart, + plate on top, so qε = mg at 500 V (ε = V/d = 5.0 × 10⁴ N/C).
   The voltage is turned up to 800 V: the electric force becomes 800/500 = 1.6 mg, a net 0.6 mg up. In air the drop quickly reaches the drift speed where drag = 0.6 mg,
   so it rises at a steady speed; a dashed line marks where it started. Gravity's force does not change. */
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
  const PT = 3.2, PX = 4.4, DX0 = 0.3, DY0 = -0.7, RISE = 1.5, TV = 0.6, TR = 2.2, V0 = 500, V1 = 800;
  const yAt = t => DY0 + RISE * Math.max(0, (t - TV - 0.15) / (TR - 0.15)) ;
  Potd.add({
    id: 'sph4u-07-millikan', course: 'SPH4U', ch: 7, diff: 2, title: 'Millikan drop, voltage up',
    q: 'The voltage is turned up. What does the drop do?', lede: 'A charged oil drop hangs perfectly still between two charged plates.',
    picks: [{ a: 'R', label: 'Rises' }, { a: 'S', label: 'Stays still' }, { a: 'F', label: 'Falls' }], right: 'R',
    ok: 'Right! The drop rises.', no: 'Not quite. The drop rises.',
    mis: 'Balanced forces stay balanced only if nothing changes.', why: 'More voltage makes a stronger field, so the electric force grows while gravity stays the same. The net force is up, so it rises.',
    aria: 'Two horizontal plates, + on top and − below, with field lines pointing down. A small oil drop hangs between them with an electric force arrow up and a gravity arrow down, the same length. The voltage reads 500 V.',
    view: { x: [-8, 8], y: [-5.2, 5.2], nar: { x: [-6.4, 6.4], y: [-5.3, 5.3] } }, T: TV + TR, rate: 1, hold: 1.2, note: '', slow: '',
    still(c, E) {
      K.lab(c, E); const { X, Y, k, nar } = E, th = Math.max(9, k * 0.32);
      for (const x of [-3.9, -2.9, 2.4, 3.6]) fline(c, [[X(x), Y(PT) + th / 2 + 4], [X(x), Y(-PT) - th / 2 - 4]], FLC + '.42)', 1.4, [0.25, 0.75], nar ? 5 : 6);
      plate(c, E, X(-PX), Y(PT) - th / 2, X(PX) - X(-PX), th, 1); plate(c, E, X(-PX), Y(-PT) - th / 2, X(PX) - X(-PX), th, -1);
      vsym(c, E, 'ε', '', X(-3.4), Y(-1.9), { a: 'center', c: '#9fdcff' });
    },
    frame(c, E, S) {
      const { X, Y, k, nar } = E, go = S.st !== 'ask', t = go ? S.t : 0, u = ease(t / TV), V = V0 + (V1 - V0) * u, y = yAt(t), r = nar ? 7 : 8, L = Math.max(26, k * 0.85), w = nar ? 2.4 : 3, px = X(DX0), py = Y(y);
      if (go) { const y0 = Y(DY0), a = px + (nar ? 31 : 37), b = a + (nar ? 32 : 42); /* starts past the F labels, so the drop's force labels never sit on it as it rises */ K.line(c, [[a, y0], [b, y0]], 'rgba(233,238,246,.55)', 1.4, [5, 4]); K.txt(c, E, 'start', b + 6, y0, { w: 600, c: MUTE }); }
      /* the drop: oil coloured, with a small − sign */
      K.disc(c, px, py, r + 1.2, K.INK); K.disc(c, px, py, r, '#f2b33d', '#fff', 1.4); K.line(c, [[px - r * 0.45, py], [px + r * 0.45, py]], '#3a2400', 2);
      K.txt(c, E, 'oil drop', px - r - 10, py, { a: 'right', w: 600, c: MUTE });
      const Le = L * V / V0; K.arrow(c, px, py - r - 3, px, py - r - 3 - Le, OR, w); K.arrow(c, px, py + r + 3, px, py + r + 3 + L, OR, w);
      vsym(c, E, 'F', 'e', px + (nar ? 10 : 12), py - r - 3 - Le * 0.55, { c: OR }); vsym(c, E, 'F', 'g', px + (nar ? 10 : 12), py + r + 3 + L * 0.55, { c: OR });
      K.txt(c, E, 'voltage: ' + Math.round(V / 10) * 10 + ' V', E.W - 12, 10, { a: 'right', b: 'top', c: go ? YE : '#e9eef6' });
    },
  });
}
