/* sph3u-12-earth-pole (puzzle of the day) */
/* SPH3U Ch 12: which magnetic pole sits at Earth's geographic North Pole. Earth is drawn as a magnet with its magnetic south pole up north (the small tilt of the real poles is left out).
   Field lines are a dipole's, r = C sin²θ with θ from the axis; the compasses point along B ∝ 3(m·r̂)r̂ − m with m pointing south (down), so outside Earth the field runs from the south (N pole) round to the north (S pole). */
{
  /* small circuit and magnet helpers for this puzzle (pixel coordinates), in the circuit pages' look */
  const K = Potd.kit, WIRE = '#cfd8e6', DARK = '#0c1526', GN = '#3ddc84', CY = '#22b8f0', YE = '#ffd60a', NRED = '#e5484d', SBLUE = '#4f8cff', MUTE = '#a3afc2';
  /* a wire path through pixel points: total length, point and direction at distance s, and the piece between two distances */
  const route = pts => { const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); const tot = L[L.length - 1];
    const at = s => { s = K.clamp(s, 0, tot); let i = 0; while (i < pts.length - 2 && L[i + 1] < s) i++; const d = L[i + 1] - L[i] || 1, u = (s - L[i]) / d, [a, b] = pts[i], [p, q] = pts[i + 1]; return [a + (p - a) * u, b + (q - b) * u, Math.atan2(q - b, p - a)]; };
    const sub = (a, b) => { const o = [at(a)]; for (let i = 1; i < pts.length - 1; i++) if (L[i] > a && L[i] < b) o.push(pts[i]); o.push(at(b)); return o.map(p => [p[0], p[1]]); };
    return { pts, L, tot, at, sub }; };
  /* the wire, left open over each gap [a, b] where a part sits */
  const wires = (c, E, P, gaps = [], col = WIRE, w = E.nar ? 2.2 : 2.6) => { let s = 0; for (const [a, b] of gaps.slice().sort((p, q) => p[0] - q[0])) { if (a > s) K.line(c, P.sub(s, a), col, w); s = Math.max(s, b); } if (s < P.tot) K.line(c, P.sub(s, P.tot), col, w); };
  /* a + charge like the circuit pages' conventional current */
  const plus = (c, x, y, r) => { K.disc(c, x, y, r + 1.3, '#0a101d'); K.disc(c, x, y, r, '#d92b45', '#fff', 1.1); const k = r * 0.56; c.strokeStyle = '#fff'; c.lineWidth = Math.max(1.3, r * 0.32); c.lineCap = 'butt'; c.beginPath(); c.moveTo(x - k, y); c.lineTo(x + k, y); c.moveTo(x, y - k); c.lineTo(x, y + k); c.stroke(); c.lineCap = 'round'; };
  const dotR = E => E.nar ? 3.4 : 4.2, dotGap = E => E.nar ? 19 : 24;
  /* + charges along a path, shifted by ph pixels, skipping the gaps; loop: spacing evened so the seam doesn't show */
  const flow = (c, E, P, gaps = [], ph = 0, o = {}) => { const r = o.r || dotR(E); let sp = o.sp || dotGap(E); if (o.loop) sp = P.tot / Math.max(1, Math.round(P.tot / sp)); c.save(); c.globalAlpha *= o.a ?? 1;
    for (let m = ((ph % sp) + sp) % sp; m < P.tot - (o.loop ? 0.5 : 0); m += sp) { if (gaps.some(([a, b]) => m > a - r - 2.5 && m < b + r + 2.5)) continue; const [x, y] = P.at(m); plus(c, x, y, r); } c.restore(); };
  const cap = (c, E, x = 12, y = E.H - 13) => { const r = dotR(E); plus(c, x + r, y, r); K.txt(c, E, 'conventional current', x + 2 * r + 6, y + 0.5, { s: 12, w: 600, c: MUTE }); };
  /* a bulb symbol (circle with a cross); b = brightness 0 to 1 from its power, with a soft flat halo like the moon's */
  const bulb = (c, E, x, y, r, b = 0, o = {}) => { b = K.clamp(b, 0, 1); c.save(); c.globalAlpha *= o.a ?? 1;
    if (b > 0.02) { K.disc(c, x, y, r * (1.45 + 0.6 * b), `rgba(255,214,10,${0.07 + 0.08 * b})`); K.disc(c, x, y, r * (1.15 + 0.25 * b), `rgba(255,224,110,${0.12 + 0.16 * b})`); }
    K.disc(c, x, y, r, DARK); K.disc(c, x, y, r, `rgba(255,220,90,${0.04 + 0.92 * b})`, '#fff', E.nar ? 2 : 2.3);
    const k = r * 0.6, col = b > 0.45 ? '#5a3a00' : b > 0.03 ? '#ffd98a' : '#8a9ab5'; K.line(c, [[x - k, y - k], [x + k, y + k]], col, 2.2); K.line(c, [[x - k, y + k], [x + k, y - k]], col, 2.2); c.restore(); };
  /* one cell on the wire at (x, y) along angle ang: the long thin plate (+) is on the forward side; h is half its gap */
  const cellH = E => E.nar ? 5 : 6.5;
  const cell = (c, E, x, y, ang, o = {}) => { const h = cellH(E), q = E.nar ? 11 : 14; c.save(); c.translate(x, y); c.rotate(ang); c.globalAlpha *= o.a ?? 1;
    K.line(c, [[h, -q], [h, q]], '#fff', E.nar ? 2.4 : 2.8); K.line(c, [[-h, -q * 0.52], [-h, q * 0.52]], '#fff', E.nar ? 5 : 6); c.restore();
    if (o.plus !== false) { const s = o.side ?? -1, ax = Math.cos(ang), ay = Math.sin(ang), d = q + (E.nar ? 7 : 9); c.save(); c.globalAlpha *= o.a ?? 1; K.txt(c, E, '+', x + ax * (h + 5) - ay * d * s, y + ay * (h + 5) + ax * d * s, { a: 'center', w: 800, c: YE }); c.restore(); } };
  /* a meter: a dark disc with a coloured ring and its letter */
  const meter = (c, E, x, y, r, lab = 'A', col = GN) => { K.disc(c, x, y, r, DARK, col, E.nar ? 2.2 : 2.6); K.txt(c, E, lab, x, y + 1, { a: 'center', s: Math.round(r * 1.05), w: 800, c: col }); };
  /* a switch across the gap [s - h, s + h] of path P; lev 0 closed, 1 open; side flips which way the lever lifts */
  const swtch = (c, E, P, s, h, lev, side = -1) => { const [a, b, ang] = P.at(s - h), [p, q] = P.at(s + h), L = 2 * h, t = ang + side * 0.6 * lev;
    K.line(c, [[a, b], [a + Math.cos(t) * L * (1 - 0.05 * lev), b + Math.sin(t) * L * (1 - 0.05 * lev)]], '#fff', E.nar ? 2.6 : 3); K.disc(c, p, q, E.nar ? 3.6 : 4.2, DARK, '#fff', 1.8); K.disc(c, a, b, E.nar ? 3.6 : 4.2, '#fff', '#0a101d', 1.4); };
  const ease = u => { u = K.clamp(u, 0, 1); return u * u * (3 - 2 * u); };
  /* a bar magnet centred at (x, y), len by th pixels, turned to ang (N end forward); o.n, o.s letters, o.split puts the N/S line elsewhere (0 to 1 from the S end) */
  const barMag = (c, E, x, y, len, th, ang = 0, o = {}) => { c.save(); c.translate(x, y); c.rotate(ang); c.globalAlpha *= o.a ?? 1; const sp = -len / 2 + len * (o.split ?? 0.5), r = Math.min(3, th * 0.12);
    /* drawn like the art library's magnet (lenzs-law demo look): each pole flat with a darker lower band and a light top strip, rounded corners, a white edge */
    const AR = window.PotdArt, pole = (a, w, col) => { if (w <= 0) return; c.fillStyle = col; c.fillRect(a, -th / 2, w, th); c.fillStyle = AR.shade(col, -0.25); c.fillRect(a, th * 0.22, w, th * 0.28); c.fillStyle = AR.shade(col, 0.38); c.fillRect(a, -th / 2 + 1.5, w, Math.max(1.5, th * 0.1)); };
    c.save(); AR.rbox(c, -len / 2, -th / 2, len, th, r); c.clip(); pole(-len / 2, sp + len / 2, o.sc || SBLUE); pole(sp, len / 2 - sp, o.nc || NRED); AR.seg(c, [[sp, -th / 2], [sp, th / 2]], 'rgba(10,16,29,.35)', 1, 'butt'); c.restore();
    AR.rbox(c, -len / 2, -th / 2, len, th, r, null, '#fff', 2);
    c.restore(); const f = (lab, d) => { if (lab) K.txt(c, E, lab, x + Math.cos(ang) * d, y + Math.sin(ang) * d + 1, { a: 'center', s: o.fs || (E.nar ? 13 : 15), w: 800, c: '#fff' }); };
    c.save(); c.globalAlpha *= o.a ?? 1; f(o.s ?? 'S', -len / 2 + Math.min(len * 0.22, 16)); f(o.n ?? 'N', len / 2 - Math.min(len * 0.22, 16)); c.restore(); };
  /* a small compass: a face and a needle pointing at angle ang (screen radians), red N end */
  const compass = (c, E, x, y, R, ang, o = {}) => { if (o.face !== false) K.disc(c, x, y, R, o.fc || '#16213a', K.EDGE, 1.4); const L = R * 0.8, w = R * 0.26, ux = Math.cos(ang), uy = Math.sin(ang);
    K.poly(c, [[x + ux * L, y + uy * L], [x - uy * w, y + ux * w], [x + uy * w, y - ux * w]], NRED, '#0a101d', 1); K.poly(c, [[x - ux * L, y - uy * L], [x - uy * w, y + ux * w], [x + uy * w, y - ux * w]], '#e9eef6', '#0a101d', 1); K.disc(c, x, y, Math.max(1.5, R * 0.1), '#0a101d'); };
  /* turn angle a toward b by fraction u the short way */
  const turn = (a, b, u) => { let d = ((b - a + Math.PI) % K.TAU + K.TAU) % K.TAU - Math.PI; return a + d * u; };
  /* real seconds since the answer started playing, less d; -1 while asking. Lets the charges keep flowing smoothly after the end */
  const since = (o, S, d = 0) => { if (S.st === 'ask') return -1; if (S.st === 'play') o._t0 = S.now - S.t; return S.now - (o._t0 ?? S.now - 99) - d; };
  /* how far the charges on a wire have moved: current i0 until the change at time u0 (seconds after play), then i1; v pixels a second per ampere */
  const shift = (S, u, i0, i1, v) => v * (i0 * S.now + (i1 - i0) * Math.max(0, u));

  const R = 2.2, CY0 = -0.4, IN = 0.6;
  const dip = (x, y) => { const dx = x, dy = y - CY0, r = Math.hypot(dx, dy), ux = dx / r, uy = dy / r, md = -uy; return [3 * md * ux, 3 * md * uy + 1]; };
  const LAND = [[[-0.78, 0.5], [-0.55, 0.78], [-0.2, 0.86], [-0.05, 0.62], [-0.28, 0.42], [-0.3, 0.12], [-0.5, -0.1], [-0.72, 0.1]], [[0.2, 0.5], [0.5, 0.62], [0.75, 0.45], [0.7, 0.15], [0.42, -0.05], [0.25, 0.18]], [[-0.25, -0.25], [0.02, -0.18], [0.12, -0.5], [-0.05, -0.8], [-0.3, -0.62]], [[0.45, -0.38], [0.72, -0.3], [0.7, -0.58], [0.48, -0.62]]];
  const SPOTS = [[-3.9, CY0], [3.9, CY0], [3.2, CY0 + 2.1], [-2.6, CY0 - 2.5], [2.6, CY0 - 2.5]];
  Potd.add({
    id: 'sph3u-12-earth-pole', course: 'SPH3U', ch: 12, diff: 4, title: 'Earth’s North Pole',
    q: 'Earth’s geographic North Pole is which kind of magnetic pole?', lede: 'A compass needle’s N end points toward the geographic North Pole.',
    picks: [{ a: 'N', label: 'A north pole' }, { a: 'S', label: 'A south pole' }, { a: 'X', label: 'Not a pole' }], right: 'S',
    ok: 'Right! It is a south magnetic pole.', no: 'Not quite. It is a south magnetic pole.',
    mis: 'Earth’s north end is a magnetic south pole.', why: 'Opposite poles attract. The compass’s N end is pulled north, so the magnetic pole up there must be a south pole.',
    aria: 'Earth with its spin axis, the geographic North Pole at the top. Inside is a bar magnet with question marks at both ends. A compass by Ottawa points its N end toward the North Pole.',
    view: { x: [-8, 8], y: [-5.2, 5.2], nar: { x: [-6.4, 6.4], y: [-5.3, 5.3] } }, T: 2.4, rate: 1, hold: 1.2, note: '', slow: '',
    still(c, E) { K.lab(c, E); },
    frame(c, E, S) {
      const { X, Y, k, nar } = E, u = since(this, S), cx = X(0), cy = Y(CY0), rp = R * k, q = u < 0 ? 0 : ease(u / IN), grow = u < 0 ? 0 : ease((u - 0.3) / 1.3), more = u < 0 ? 0 : K.clamp((u - 0.9) / 0.6, 0, 1);
      /* field lines outside Earth, drawn from the south (N pole) round to the north (S pole) */
      if (grow > 0) for (const C of nar ? [3.0, 3.9, 5.0] : [3.0, 4.2, 5.8]) for (const s of [-1, 1]) { const a0 = Math.asin(Math.sqrt(R / C)), pts = [];
        for (let i = 0; i <= 40; i++) { const th = Math.PI - a0 - (Math.PI - 2 * a0) * i / 40, r = C * Math.sin(th) ** 2; pts.push([cx + s * r * Math.sin(th) * k, cy - r * Math.cos(th) * k]); }
        const n = Math.max(2, Math.round(pts.length * grow)), part = pts.slice(0, n); K.line(c, part, 'rgba(34,184,240,.7)', 1.8);
        if (grow > 0.55) { const [a, b] = pts[19], [p, w] = pts[21], ang = Math.atan2(w - b, p - a), m = [pts[20][0], pts[20][1]], h = nar ? 6 : 7; K.poly(c, [[m[0] + Math.cos(ang) * h, m[1] + Math.sin(ang) * h], [m[0] - Math.cos(ang) * h - Math.sin(ang) * h * 0.7, m[1] - Math.sin(ang) * h + Math.cos(ang) * h * 0.7], [m[0] - Math.cos(ang) * h + Math.sin(ang) * h * 0.7, m[1] - Math.sin(ang) * h - Math.cos(ang) * h * 0.7]], CY); } }
      /* Earth: flat ocean, simple land, ice caps */
      K.disc(c, cx, cy, rp, '#2a64a0'); c.save(); c.beginPath(); c.arc(cx, cy, rp, 0, K.TAU); c.clip();
      for (const L of LAND) K.poly(c, L.map(([a, b]) => [cx + a * rp, cy - b * rp]), '#3f8a5a', '#1f4a33', 1.2);
      for (const s of [-1, 1]) { c.fillStyle = '#e6eef7'; c.beginPath(); c.ellipse(cx, cy + s * rp, rp * 0.42, rp * 0.16, 0, 0, K.TAU); c.fill(); } c.restore(); K.disc(c, cx, cy, rp, null, K.EDGE, 1.8);
      /* the magnet inside: unknown in the ask, then S at the top and N at the bottom */
      const ml = rp * 1.25, mw = nar ? 16 : 20; c.save(); c.globalAlpha = 0.92;
      if (q < 1) barMag(c, E, cx, cy, ml, mw, -Math.PI / 2, { sc: '#7b8798', nc: '#7b8798', n: q > 0.5 ? '' : '?', s: q > 0.5 ? '' : '?', a: 1 - q });
      if (q > 0) barMag(c, E, cx, cy, ml, mw, Math.PI / 2, { a: q }); c.restore();
      /* the spin axis and its label */
      K.line(c, [[cx, cy - rp - (nar ? 14 : 18)], [cx, cy - rp + 2]], '#e9eef6', 2); K.line(c, [[cx, cy + rp - 2], [cx, cy + rp + (nar ? 10 : 14)]], '#e9eef6', 2);
      K.txt(c, E, 'Geographic North Pole', cx, cy - rp - (nar ? 26 : 32), { a: 'center', w: 700 });
      /* the compass by Ottawa (held level, so it shows the field's part along the ground, toward the pole), and dip needles around Earth once the field shows */
      const ot = 47 * Math.PI / 180, ox = -Math.sin(ot) * (R + 0.75), oy = CY0 + Math.cos(ot) * (R + 0.75), [bx, by] = [Math.cos(ot), Math.sin(ot)];
      compass(c, E, X(ox), Y(oy), nar ? 13 : 16, Math.atan2(-by, bx)); K.txt(c, E, 'Ottawa', X(ox) - (nar ? 17 : 21), Y(oy) - (nar ? 7 : 9), { a: 'right', w: 700, s: nar ? 12 : 14 });
      if (more > 0) { c.save(); c.globalAlpha = more; for (const [x, y] of SPOTS) { const [fx, fy] = dip(x, y); compass(c, E, X(x), Y(y), nar ? 12 : 15, Math.atan2(-fy, fx)); } c.restore(); }
    },
  });
}
