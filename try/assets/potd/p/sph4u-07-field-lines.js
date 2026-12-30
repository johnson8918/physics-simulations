/* sph4u-07-field-lines (puzzle of the day) */
/* SPH4U Ch 7: field lines between a + and a − charge of equal size, three drawings in rows.
   The lines are traced from the real field ε = kq/r² of each charge, added as vectors (equal and opposite charges for drawings 1 and 2; drawing 3 uses the pattern of two like charges).
   Drawing 1 has the arrows backwards. A small + test charge at the midpoint is pushed along the axis toward the − charge, which is the field's direction. */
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
  const KIND = { 1: 'rev', 2: 'dip', 3: 'away' };
  const lay = (E, i) => { const { W, H, nar } = E, sp = H / 3, cy = sp * (i + 0.5); return { cy, sp, xa: W * (nar ? 0.36 : 0.37), xb: W * (nar ? 0.8 : 0.77), bx: nar ? 20 : 30, r: nar ? 9 : 11 }; };
  const field = (Q, x, y) => { let ex = 0, ey = 0; for (const [qx, qy, s] of Q) { const dx = x - qx, dy = y - qy, d2 = dx * dx + dy * dy, d = Math.sqrt(d2); ex += s * dx / (d2 * d); ey += s * dy / (d2 * d); } return [ex, ey]; };
  /* follow the field (dir 1) or against it (dir −1) from a point until it leaves the box or reaches another charge */
  const trace = (Q, x0, y0, dir, box, r) => { const pts = [[x0, y0]]; let x = x0, y = y0; for (let i = 0; i < 900; i++) { const [ex, ey] = field(Q, x, y), m = Math.hypot(ex, ey) || 1; x += dir * 1.5 * ex / m; y += dir * 1.5 * ey / m; pts.push([x, y]); if (x < box[0] || x > box[2] || y < box[1] || y > box[3]) break; if (i > 6 && Q.some(([qx, qy]) => Math.hypot(x - qx, y - qy) < r * 0.8)) break; } return pts; };
  const D = Math.PI / 180;
  Potd.add({
    id: 'sph4u-07-field-lines', course: 'SPH4U', ch: 7, diff: 1, title: 'Field lines from + to −',
    q: 'Which drawing shows the field lines correctly?', lede: 'Each drawing shows the same + and − charges with a different set of field lines.',
    picks: [{ a: '1', label: 'Drawing 1', n: '1' }, { a: '2', label: 'Drawing 2', n: '2' }, { a: '3', label: 'Drawing 3', n: '3' }], right: '2',
    ok: 'Right! The lines run from + to −.', no: 'Not quite. The lines run from + to −.',
    mis: 'Field lines start on + charges and end on − charges.', why: 'A field line points the way a + test charge is pushed: away from the + charge and toward the − charge.',
    aria: 'Three rows, each with a + charge on the left and a − charge on the right. Row 1 has curved lines joining the charges with arrows pointing toward the + charge. Row 2 has the same curved lines with arrows pointing toward the − charge. Row 3 has lines that leave both charges and bend away from each other.',
    view: { x: [-8, 8], y: [-5.2, 5.2] }, T: 2.4, rate: 1, hold: 1, note: '', slow: '',
    setup(E) {
      const L = lay(E, 1), cy = L.cy, d = L.sp * 0.47, box = [-5, cy - d, E.W + 5, cy + d], r = L.r + 1.5, out = [];
      const dip = [[L.xa, cy, 1], [L.xb, cy, -1]], like = [[L.xa, cy, 1], [L.xb, cy, 1]];
      /* equal and opposite: lines leave + at these angles and land on − (or leave the row); lines that reach − from far right are traced backwards from it */
      for (const a of [-150, -110, -70, -32, 32, 70, 110, 150]) out.push(trace(dip, L.xa + r * Math.cos(a * D), cy + r * Math.sin(a * D), 1, box, L.r));
      for (const a of [0, -40, 40]) out.push(trace(dip, L.xb + r * Math.cos(a * D), cy + r * Math.sin(a * D), -1, box, L.r).reverse());
      const aw = [];
      for (const a of [-150, -105, -60, -25, 25, 60, 105, 150]) aw.push(trace(like, L.xa + r * Math.cos(a * D), cy + r * Math.sin(a * D), 1, box, L.r));
      for (const a of [-155, -120, -75, -30, 0, 30, 75, 120, 155]) aw.push(trace(like, L.xb + r * Math.cos(a * D), cy + r * Math.sin(a * D), 1, box, L.r));
      E.lines = { dip: out.filter(p => p.length > 4), away: aw.filter(p => p.length > 4) };
    },
    still(c, E) { K.lab(c, E); for (let i = 1; i < 3; i++) K.line(c, [[0, E.H * i / 3], [E.W, E.H * i / 3]], 'rgba(160,185,230,.16)', 1.2); },
    frame(c, E, S) {
      const fin = S.st === 'done', go = S.st !== 'ask', t = S.t, h = E.nar ? 5.5 : 6.5;
      for (let i = 0; i < 3; i++) {
        const id = String(i + 1), L = lay(E, i), kind = KIND[id], good = id === this.right, dy = L.cy - lay(E, 1).cy, lit = go && good ? ease((t - 1.2) / 0.5) : 0;
        c.save(); c.beginPath(); c.rect(0, L.cy - L.sp / 2 + 1, E.W, L.sp - 2); c.clip(); c.translate(0, dy); c.globalAlpha = fin && !good ? 0.42 : 1;
        const col = FLC + (0.75 + 0.2 * lit) + ')', w = 1.6 + 0.6 * lit;
        for (const p of E.lines[kind === 'away' ? 'away' : 'dip']) { const q = kind === 'rev' ? p.slice().reverse() : p, flowing = lit > 0 ? [((S.now * 0.12) % 0.5) + 0.0, ((S.now * 0.12) % 0.5) + 0.5] : [0.5]; fline(c, q, col, w, flowing.map(f => Math.min(f, 0.999)), h); }
        chg(c, L.xa, lay(E, 1).cy, 1, L.r); chg(c, L.xb, lay(E, 1).cy, -1, L.r); c.restore();
        /* the + test charge at the midpoint and the push on it */
        if (go) { const mx = (L.xa + L.xb) / 2, a = ease(t / 0.4), g = ease((t - 0.4) / 0.6); c.save(); c.globalAlpha = fin && !good ? 0.55 : 1; const rt = tq(c, E, mx, L.cy, a); if (g > 0) K.arrow(c, mx + rt + 3, L.cy, mx + rt + 3 + g * (L.xb - L.xa) * 0.2, L.cy, OR, E.nar ? 2.4 : 3); c.restore(); }
        K.badge(c, E, id, L.bx, L.cy, go && S.pick === id);
      }
    },
    hit(x, y, E) { const i = Math.floor(y / (E.H / 3)); return i >= 0 && i < 3 ? String(i + 1) : null; },
  });
}
