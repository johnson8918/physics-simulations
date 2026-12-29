/* sph3u-12-can-or-nail (puzzle of the day) */
/* SPH3U Ch 12: a magnet between an aluminum can and a steel nail. Steel is ferromagnetic, so the nail is pulled and slides in, faster as it gets closer (the pull grows quickly as the gap shrinks); drawn as gap = g0 (1 − (t / 0.55 s)³) until it touches.
   Aluminum is not ferromagnetic: its pull is far too small to see, so the can stays put. */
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

  const G0 = 1.25, SLIDE = 0.55, WAIT = 0.25, ML = 3.2;
  const gapAt = u => u <= 0 ? G0 : Math.max(0, G0 * (1 - Math.pow(Math.min(1, u / SLIDE), 3)));
  const lay = E => ({ gy: E.Y(-2.4), th: E.k * 0.95 });
  /* the art library's steel nail, lying on the bench: point at x (toward the magnet), head 1.9 units to the right resting on the bench at gy */
  const AR = window.PotdArt;
  const nail = (c, E, x, gy, a = 1) => { const { k } = E, t = k * 0.3, hw = t * 2.1; AR.nail(c, x + k * 1.9, gy - hw / 2 - 0.5, x, gy - t * 0.5 - 0.5, { w: t, a }); };
  Potd.add({
    id: 'sph3u-12-can-or-nail', course: 'SPH3U', ch: 12, diff: 2, title: 'Aluminum can or steel nail',
    q: 'Which one does the magnet pull?', lede: 'A strong magnet sits on the bench between an aluminum can and a steel nail.',
    picks: [{ a: 'C', label: 'The can' }, { a: 'N', label: 'The nail' }, { a: 'B', label: 'Both' }], right: 'N',
    ok: 'Right! Only the steel nail is pulled.', no: 'Not quite. Only the steel nail is pulled.',
    mis: 'Magnets attract only some metals.', why: 'Steel has iron in it, which is ferromagnetic, so its domains line up with the magnet. Aluminum is not, so the can stays put.',
    aria: 'On a lab bench, a bar magnet lies between an aluminum drink can on its left and a steel nail on its right, a short gap from each end.',
    view: { x: [-6, 6], y: [-3.6, 4.2], nar: { x: [-5.6, 5.6], y: [-4.0, 5.25] } }, T: WAIT + SLIDE + 0.6, rate: 1, hold: 1, note: '', slow: '',
    still(c, E) { const { gy } = lay(E); K.lab(c, E); K.bench(c, E, gy);
      /* the can: the art library's drink can (brushed aluminum with a green label), standing on the bench */
      const { X, k } = E; AR.can(c, X(-3.4), gy, k * 1.36, k * 2.3, { kind: 'soda', col: '#2f9a7e' }); },
    frame(c, E, S) {
      const { X, k, nar } = E, { gy, th } = lay(E), u = since(this, S, WAIT), g = gapAt(u), hit = u >= SLIDE, ny = gy - k * 0.17 - 1, mx = X(0), tip0 = X(ML / 2 + G0);
      AR.magnet(c, mx, gy - th / 2, ML * k, th, { left: 'S' });
      /* a faint copy where the nail started, and a dashed line along its slide */
      if (u > 0) { nail(c, E, tip0, gy, 0.25); K.line(c, [[tip0 + k * 0.1, ny - k * 0.45], [X(ML / 2 + g) + k * 0.1, ny - k * 0.45]], 'rgba(255,255,255,.5)', 1.5, [5, 5]); }
      const tip = X(ML / 2 + g); nail(c, E, tip, gy);
      if (u > 0 && !hit) { const f = Math.min(1, 0.35 + 0.65 * Math.pow(G0 / Math.max(g, 0.35), 2) / Math.pow(G0 / 0.35, 2)), a = tip + k * 1.9, y = ny - k * 0.75; K.arrow(c, a, y, a - k * (0.6 + 1.2 * f), y, '#ff9f43', 3); }
      if (hit && u < SLIDE + 0.6) { const p = (u - SLIDE) / 0.6; c.globalAlpha = 1 - p; c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.arc(tip, ny, 6 + p * k * 0.8, 0, K.TAU); c.stroke(); c.globalAlpha = 1; }
      const fin = u > SLIDE + 0.15, ly = gy - k * 2.3 - (nar ? 22 : 26);
      K.txt(c, E, 'aluminum', X(-3.4), ly, { a: 'center', w: 700 }); K.txt(c, E, 'steel', X(ML / 2 + 0.95), gy - k * 1.35, { a: 'center', w: 700 });
      if (fin) { c.globalAlpha = K.clamp((u - SLIDE - 0.15) * 4, 0, 1); K.txt(c, E, 'not pulled', X(-3.4), ly - (nar ? 18 : 21), { a: 'center', w: 800, c: MUTE }); K.txt(c, E, 'pulled in', X(ML / 2 + 0.95), gy - k * 1.35 - (nar ? 18 : 21), { a: 'center', w: 800, c: YE }); c.globalAlpha = 1; }
    },
  });
}
