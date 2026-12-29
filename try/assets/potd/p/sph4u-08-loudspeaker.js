/* sph4u-08-loudspeaker (puzzle of the day) */
/* SPH4U Ch 8: a loudspeaker in cross-section. The magnet's centre pole is N and its outer ring S, so in the gap the field points out from the axis (up above it, down below it).
   The voice coil sits in the gap. With current [in] at the top (⊗) and [out] at the bottom (⊙), RHR #3 gives F = IL × B to the right on both sides: the coil and cone are pushed out.
   Reverse the current and every force reverses: the cone is pulled in. (Coil displacement drawn as ±0.3 units, far bigger than real.) */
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
  const D0 = 0.3, FLIP = 0.4, AR = 0.9, MV = 1.0, CN = [-1.2, 2.3], CH = [1.0, 3.3], RIM = [2.6, 3.7];
  Potd.add({
    id: 'sph4u-08-loudspeaker', course: 'SPH4U', ch: 8, diff: 1, title: 'Reversing a loudspeaker’s current',
    q: 'The current is reversed. What does the cone do?', lede: 'In this loudspeaker, the current in the coil makes the magnet push the coil and cone out.',
    picks: [{ a: 'S', label: 'Same way' }, { a: 'P', label: 'Stays put' }, { a: 'O', label: 'Other way' }], right: 'O',
    ok: 'Right! It moves the other way.', no: 'Not quite. It moves the other way.',
    mis: 'Reverse the current and the force reverses.', why: 'The magnet’s field stays the same, so reversing the current reverses the force on the coil (RHR #3) and the cone is pulled in.',
    aria: 'A loudspeaker cut in half, seen from the side. A magnet on the left has an N centre pole and an S outer ring, with field arrows across the gap. The coil sits in the gap, current into the page at the top and out of it at the bottom. A force arrow points right, and the cone is pushed out to the right.',
    view: { x: [-8, 8], y: [-5.2, 5.2], nar: { x: [-6.4, 6.4], y: [-5.3, 5.3] } }, T: FLIP + AR + MV + 0.2, rate: 1, hold: 1.2, note: '', slow: '',
    still(c, E) {
      K.lab(c, E); const { X, Y, k, nar } = E, A = window.PotdArt, lw = nar ? 1.3 : 1.6, rect = (x0, y0, x1, y1, col, r = 2) => A.rbox(c, X(x0), Y(y1), (x1 - x0) * k, (y1 - y0) * k, r, col, A.INK, lw);
      /* drawn like the loudspeaker demo (speaker.js): a steel frame (basket) to the rim, a steel back plate and centre pole, a purple ring magnet under steel top plates */
      for (const sg of [-1, 1]) { A.seg(c, [[X(-1.9), Y(sg * 2.1)], [X(RIM[0]), Y(sg * RIM[1])]], A.INK, nar ? 4.4 : 5.6); A.seg(c, [[X(-1.9), Y(sg * 2.1)], [X(RIM[0]), Y(sg * RIM[1])]], '#6d7a92', nar ? 2.4 : 3.2); }
      for (const sg of [-1, 1]) { rect(-4.6, sg > 0 ? 1.45 : -2.3, -3.55, sg > 0 ? 2.3 : -1.45, '#7a6fa8'); rect(-3.55, sg > 0 ? 1.45 : -2.3, -1.7, sg > 0 ? 2.3 : -1.45, '#8f9db4'); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(X(-4.5), Y(sg > 0 ? 2.22 : -1.53), (2.7) * k, 1.4); }
      rect(-5.2, -2.3, -4.6, 2.3, '#8f9db4');
      const P = [[X(-4.6), Y(0.6)], [X(-1.9), Y(0.6)], [X(-1.62), Y(0.6), X(-1.62), Y(0)], [X(-1.62), Y(-0.6), X(-1.9), Y(-0.6)], [X(-4.6), Y(-0.6)]]; A.poly(c, P, '#a9b6ca', A.INK, lw); c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(X(-4.5), Y(0.5), 2.6 * k, 1.4);
      K.txt(c, E, 'N', X(-4.0), Y(0), { a: 'center', w: 800, c: '#ff8a93' }); for (const sg of [-1, 1]) K.txt(c, E, 'S', X(-2.62), Y(sg * 1.875), { a: 'center', w: 800, c: '#8fb4ff' });
      /* the field across the gap, out from the N pole */
      for (const x of [-4.05]) for (const sg of [-1, 1]) K.arrow(c, X(x), Y(sg * 0.66), X(x), Y(sg * 1.39), LIL, 1.6);
      K.txt(c, E, 'magnet', X(-3.4), Y(-2.3) + (nar ? 14 : 16), { a: 'center', w: 600, c: MUTE });
      for (const sg of [-1, 1]) A.rbox(c, X(RIM[0]) - 6, Y(sg * RIM[1]) - 5, 12, 10, 2, '#6d7a92', A.INK, 1.2);
    },
    frame(c, E, S) {
      const { X, Y, k, nar } = E, go = S.st !== 'ask', t = go ? S.t : 0, flip = go ? ease(t / FLIP) : 0, fa = go ? 1 - 2 * ease((t - FLIP) / AR) : 1, d = go ? D0 - 2 * D0 * ease((t - FLIP - AR) / MV) : D0;
      const cone = q => [[X(CN[0] + q), Y(CH[0])], [X(CN[1] + q), Y(CH[1])], [X(CN[1] + q), Y(-CH[1])], [X(CN[0] + q), Y(-CH[0])]];
      if (go && t > FLIP + AR) { c.save(); c.setLineDash([5, 5]); K.poly(c, cone(D0), null, 'rgba(233,238,246,.45)', 1.4); c.restore(); }
      /* the cone, its surround to the fixed rim, and the coil's former */
      /* the cone as in the demo: its far side dark, its cut edges pale and thick, a dust cap, a rubber surround to the rim, a paper former to the coil */
      const A = window.PotdArt, ew = nar ? 2.4 : 3.2, L2 = (pts, w, col) => { A.seg(c, pts, A.INK, w + 2.4); A.seg(c, pts, col, w); };
      K.poly(c, cone(d), '#5a6880');
      for (const sg of [-1, 1]) L2([[X(-3.05 + d), Y(sg * 1.0)], [X(CN[0] + d), Y(sg * 1.0)]], nar ? 1.6 : 2, '#e8d9b8');
      for (const sg of [-1, 1]) { L2([[X(CN[1] + d), Y(sg * CH[1])], [X(CN[1] + d + 0.5), Y(sg * (CH[1] + 0.45)), X(RIM[0]), Y(sg * RIM[1])]], ew, '#39455c'); L2([[X(CN[0] + d), Y(sg * CH[0])], [X((CN[0] + CN[1]) / 2 + d + 0.12), Y(sg * (CH[0] + CH[1]) / 2 - sg * 0.12), X(CN[1] + d), Y(sg * CH[1])]], ew, '#d9dfe8'); }
      L2([[X(CN[0] + d), Y(CH[0])], [X(CN[0] + d + 0.85), Y(0), X(CN[0] + d), Y(-CH[0])]], ew * 0.8, '#d9dfe8');
      /* the coil's wires, current [in] (⊗) or [out] (⊙); reversed after the pick */
      const rw = Math.max(6, k * 0.22);
      for (const x of [-2.75, -2.2]) for (const s of [-1, 1]) { const px = X(x + d), py = Y(s * 1.0), dir0 = s > 0 ? -1 : 1; K.disc(c, px, py, rw, '#d9603e', K.INK, 1.5); /* a copper turn, as the demo draws it */
        c.save(); c.globalAlpha = 1 - flip; bsym(c, px, py, rw * 0.6, dir0, '#fff', 1.7); c.globalAlpha = flip; bsym(c, px, py, rw * 0.6, -dir0, '#fff', 1.7); c.restore(); }
      /* the force on the coil, above the speaker */
      const ay = Y(3.0), ax = X(-3.2), L = Math.max(34, k * 1.4) * fa; if (Math.abs(L) > 6) K.arrow(c, ax - L / 2, ay, ax + L / 2, ay, OR, nar ? 2.6 : 3.2);
      K.txt(c, E, 'force on coil', ax, ay - (nar ? 17 : 20), { a: 'center', w: 600, c: OR });
      K.txt(c, E, 'cone', X(CN[1] + Math.max(d, D0)) + 10, Y(0), { w: 600, c: MUTE });
      K.txt(c, E, go && t > FLIP * 0.5 ? 'current reversed' : 'current on', E.W - 12, 10, { a: 'right', b: 'top', c: go ? YE : '#e9eef6' });
    },
  });
}
