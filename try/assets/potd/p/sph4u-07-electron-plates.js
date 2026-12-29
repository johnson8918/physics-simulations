/* sph4u-07-electron-plates (puzzle of the day) */
/* SPH4U Ch 7: an electron enters sideways between two charged plates (+ on top). Drawn at 1 unit = 1 cm.
   Numbers: 725 V across plates 5.2 cm apart gives ε = 1.39 × 10⁴ N/C down, so the electron's force is up: a = eε/m = 2.45 × 10¹⁵ m/s².
   It enters at 2.0 × 10⁷ m/s and spends 0.070 m / 2.0 × 10⁷ m/s = 3.5 ns between the 7.0 cm plates, rising ½at² = 1.5 cm (a parabola, y ∝ x²),
   then leaves in a straight line at the exit slope 2 × 1.5 / 7.0 = 0.43. Gravity on it is about 10¹⁴ times smaller than the electric force. */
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
  const X0 = -4, X1 = 3, Y1 = 1.5, SL = 2 * Y1 / (X1 - X0), XS = -6.3, PT = 2.6, TIN = 0.7, TF = 1.7;
  /* the right path (1, up toward +), straight on (2), and down toward − (3), as heights y(x) */
  const yOf = (id, x) => { const s = id === '1' ? 1 : id === '3' ? -1 : 0; if (x <= X0) return 0; if (x <= X1) return s * Y1 * ((x - X0) / (X1 - X0)) ** 2; return s * (Y1 + SL * (x - X1)); };
  const xEnd = E => E.nar ? 4.9 : 5.9;
  const path = (E, id, n = 50) => Array.from({ length: n + 1 }, (_, i) => { const x = XS + (xEnd(E) - XS) * i / n; return E.P([x, yOf(id, x)]); });
  const ends = E => { const x = xEnd(E), o = (E.r * 0.8 + (E.nar ? 10 : 12) + 6) / E.k; return Object.fromEntries(['1', '2', '3'].map(id => { const a = Math.atan2(id === '2' ? 0 : (id === '1' ? SL : -SL), 1); return [id, [E.X(x + o * Math.cos(a)), E.Y(yOf(id, x) + o * Math.sin(a))]]; })); };
  /* where the electron is t seconds after the pick: same sideways speed all the way, the field only inside the plates */
  const VX = (X0 - XS) / TIN, xAt = t => XS + VX * t;
  Potd.add({
    id: 'sph4u-07-electron-plates', course: 'SPH4U', ch: 7, diff: 2, title: 'Electron between charged plates',
    q: 'Which path does the electron take?', lede: 'An electron moving sideways enters the space between two charged plates.',
    picks: [{ a: '1', label: 'Path 1', n: '1' }, { a: '2', label: 'Path 2', n: '2' }, { a: '3', label: 'Path 3', n: '3' }], right: '1',
    ok: 'Right! It curves up toward the + plate.', no: 'Not quite. It curves up toward the + plate.',
    mis: 'A − charge is pushed against the field, toward +.', why: 'The field points from + to −, down here. The electron is pushed up, so it curves up in a parabola, like a ball thrown sideways.',
    aria: 'Two long plates, + on top and − on the bottom, with field lines pointing down between them. An electron moves in from the left between them. Three dashed paths: 1 curves up toward the + plate, 2 goes straight on, 3 curves down toward the − plate.',
    view: { x: [-8, 8], y: [-5.2, 5.2], nar: { x: [-6.4, 6.4], y: [-5.3, 5.3] } }, T: TIN + (xEnd({ nar: 0 }) - XS) / VX - TIN, rate: 0.55, hold: 1.2, note: '', slow: '',
    setup(E) { this.T = (xEnd(E) - XS) / VX; },
    still(c, E) {
      K.lab(c, E); const { X, Y, k } = E, th = Math.max(9, k * 0.32);
      for (let x = -3; x <= 2.01; x += 1) { const p = [[X(x), Y(PT) + th / 2 + 4], [X(x), Y(-PT) - th / 2 - 4]]; fline(c, p, FLC + '.42)', 1.4, [0.2, 0.8], E.nar ? 5 : 6); }
      plate(c, E, X(X0), Y(PT) - th / 2, X(X1) - X(X0), th, 1); plate(c, E, X(X0), Y(-PT) - th / 2, X(X1) - X(X0), th, -1);
      vsym(c, E, 'ε', '', X(-3.5), Y(-1.75), { a: 'center', c: '#9fdcff' });
    },
    frame(c, E, S) {
      const { X, Y, P, r, nar, k } = E, go = S.st !== 'ask', fin = S.st === 'done', re = r * 0.8, t = go ? S.t : 0, E2 = ends(E);
      for (const id of ['1', '2', '3']) K.dashed(c, path(E, id), fin ? (id === this.right ? 0.7 : 0.22) : 0.55);
      for (const id of ['1', '2', '3']) { c.globalAlpha = fin && id !== this.right && id !== S.pick ? 0.45 : 1; K.badge(c, E, id, ...E2[id], go && id === S.pick); c.globalAlpha = 1; }
      const x = xAt(t), y = yOf('1', x);
      if (go) { /* the path drawn as it goes, and faint copies every 0.25 s */
        const n = Math.max(2, Math.ceil((x - XS) * 8)); K.line(c, Array.from({ length: n + 1 }, (_, i) => { const q = XS + (x - XS) * i / n; return P([q, yOf('1', q)]); }), 'rgba(59,130,246,.9)', 2.2);
        for (let s = 0.25; s < t - 1e-6; s += 0.25) { const q = xAt(s); chg(c, X(q), Y(yOf('1', q)), -1, re, 0.3); } }
      chg(c, X(x), Y(y), -1, re);
      if (!go) { K.arrow(c, X(x) + re + 4, Y(0), X(x) + re + 4 + Math.max(30, k * 1.2), Y(0)); K.txt(c, E, 'electron', X(x), Y(0) + re + (nar ? 12 : 14), { a: 'center', w: 600, c: MUTE }); }
      else if (x > X0 && x < X1) { const L = Math.max(24, k * 0.9); K.arrow(c, X(x), Y(y) - re - 3, X(x), Y(y) - re - 3 - L, OR, nar ? 2.4 : 3); }
    },
    hit(x, y, E) { const E2 = ends(E); let best = null, d0 = 18; for (const id of ['1', '2', '3']) { const d = E.K.near(x, y, [...path(E, id).slice(28), E2[id]]); if (d < d0) { d0 = d; best = id; } } return best; },
  });
}
