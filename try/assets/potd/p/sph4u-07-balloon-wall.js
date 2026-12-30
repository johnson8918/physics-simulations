/* sph4u-07-balloon-wall (puzzle of the day) */
/* SPH4U Ch 7: a balloon rubbed to a − charge is brought near a neutral wall. Each atom's electron cloud (−) is pushed a little away from the balloon, leaving its + nucleus nearer:
   the wall's surface is polarized. The nearer + charges are pulled more strongly (force falls with distance) than the farther − charges are pushed, so the net force is toward the wall and the balloon sticks.
   The clouds' shift is drawn far bigger than real (it is much less than an atom’s size) and grows as 1/d² with the balloon's distance d. */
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
  const WX = 2.6, BR = [1.15, 1.45], BY0 = 0.6, XS = -4.0, XN = 0.0, XT = WX - BR[0] - 0.05, TA = 1.0, TP = 0.5, TS = 0.7;
  const bx = t => t < TA ? XS + (XN - XS) * ease(t / TA) : t < TA + TP ? XN : XN + (XT - XN) * ease((t - TA - TP) / TS);
  const ROWS = [-3.6, -2.7, -1.8, -0.9, 0, 0.9, 1.8, 2.7], COLS = [0.45, 1.3, 2.15, 3.0];
  Potd.add({
    id: 'sph4u-07-balloon-wall', course: 'SPH4U', ch: 7, diff: 4, title: 'Charged balloon and a neutral wall',
    q: 'The balloon is let go near the wall. What happens?', lede: 'A balloon rubbed on hair has a − charge. It is brought close to a neutral wall.',
    picks: [{ a: 'P', label: 'Pushed away' }, { a: 'S', label: 'Sticks' }, { a: 'N', label: 'Nothing' }], right: 'S',
    ok: 'Right! It sticks to the wall.', no: 'Not quite. It sticks to the wall.',
    mis: 'A charged object attracts a neutral one.', why: 'The balloon pushes the wall’s electrons slightly away, so + charges sit nearer. Nearer charges pull harder, so the wall pulls it in.',
    aria: 'A balloon with − charges on it hangs on a string to the left of a neutral wall. The wall is drawn as rows of atoms, each a small + nucleus at the centre of its − electron cloud.',
    view: { x: [-8, 8], y: [-5.2, 5.2], nar: { x: [-6.4, 6.4], y: [-5.3, 5.3] } }, T: TA + TP + TS + 0.3, rate: 1, hold: 1.2, note: '', slow: '',
    still(c, E) {
      K.lab(c, E); const { X, Y, W, H, nar } = E; K.box(c, X(WX), -4, W - X(WX) + 8, H + 8, '#2a3852', K.EDGE, 1.6);
      K.txt(c, E, 'neutral wall', (X(WX) + W) / 2, Y(3.75), { a: 'center', w: 600, c: MUTE });
    },
    frame(c, E, S) {
      const { X, Y, k, nar } = E, go = S.st !== 'ask', t = go ? S.t : 0, x = bx(t), d = WX - (x + BR[0]), sh = Math.min(0.32, 0.09 / Math.max(0.12, d) ** 1.3) * (go ? 1 : 0), rn = nar ? 2.6 : 3.2, rc = nar ? 7 : 8.5;
      /* the wall's atoms: + nuclei, and − clouds shifted away from the balloon (most near the surface and near the balloon's height) */
      for (const yy of ROWS) for (const [j, xx] of COLS.entries()) { const near = Math.exp(-Math.abs(yy - BY0) / 3.2) / (1 + j * 0.6), cx = X(WX + xx) + sh * near * k, cy = Y(yy);
        K.disc(c, cx, cy, rc, 'rgba(59,130,246,.38)', 'rgba(140,180,255,.75)', 1.1); K.disc(c, X(WX + xx), cy, rn, RED, '#fff', 0.9); }
      /* the balloon on its string */
      const px = X(x), py = Y(BY0), rx = BR[0] * k, ry = BR[1] * k;
      c.strokeStyle = '#cfd8e6'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(px, py + ry + 6); c.bezierCurveTo(px - 10, py + ry + 40, px + 12, py + ry + 70, px - 4, E.H + 4); c.stroke();
      /* a latex balloon in the demos' flat style: a slightly pear-shaped body (as wide as the old ellipse, so it meets the wall at the same place),
         a darker side, a curved shine, and a tied knot */
      const body = () => { c.beginPath(); c.moveTo(px, py + ry); c.bezierCurveTo(px + rx * 0.62, py + ry * 0.98, px + rx * 1.01, py + ry * 0.35, px + rx, py - ry * 0.08); c.bezierCurveTo(px + rx * 0.99, py - ry * 0.68, px + rx * 0.56, py - ry, px, py - ry);
        c.bezierCurveTo(px - rx * 0.56, py - ry, px - rx * 0.99, py - ry * 0.68, px - rx, py - ry * 0.08); c.bezierCurveTo(px - rx * 1.01, py + ry * 0.35, px - rx * 0.62, py + ry * 0.98, px, py + ry); c.closePath(); };
      K.poly(c, [[px - 4.5, py + ry + 6], [px - 1.5, py + ry + 1], [px + 1.5, py + ry + 1], [px + 4.5, py + ry + 6], [px + 2, py + ry + 7.5], [px - 2, py + ry + 7.5]], '#b8475a', K.INK, 1.2);
      body(); c.fillStyle = '#d65a6e'; c.fill(); c.save(); body(); c.clip(); c.beginPath(); c.ellipse(px - rx * 0.22, py - ry * 0.16, rx * 1.02, ry * 1.06, 0, 0, K.TAU); c.rect(px + 3 * rx, py - 2 * ry, -6 * rx, 4 * ry); c.fillStyle = '#b8475a'; c.fill('evenodd'); c.restore();
      body(); c.strokeStyle = K.INK; c.lineWidth = 1.6; c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = Math.max(2, rx * 0.09); c.lineCap = 'round'; c.beginPath(); c.ellipse(px, py - ry * 0.05, rx * 0.72, ry * 0.76, 0, Math.PI * 1.12, Math.PI * 1.38); c.stroke();
      K.disc(c, px - rx * 0.62, py - ry * 0.2, Math.max(1.4, rx * 0.06), 'rgba(255,255,255,.55)');
      for (const [a, b] of [[0.45, -0.45], [0.62, 0.05], [0.45, 0.55], [-0.1, -0.1], [0.05, 0.5]]) chg(c, px + a * rx, py + b * ry, -1, nar ? 5 : 6);
      /* the pull toward the wall */
      if (go && t > TA + 0.15) { c.globalAlpha = ease((t - TA - 0.15) / 0.3); const L = Math.max(26, k * 1.0), y0 = py - ry - (nar ? 12 : 14); K.arrow(c, px - L / 2, y0, px + L / 2, y0, OR, nar ? 2.4 : 3); c.globalAlpha = 1; }
    },
  });
}
