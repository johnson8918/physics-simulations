/* sph3u-13-magnet-still (puzzle of the day) */
/* SPH3U Ch 13: a magnet held still inside a coil joined to a centre-zero meter. The flux through the coil is drawn as Φ(x) = 1 / (1 + (x / 1.7)^4) for the magnet's centre x from the coil's centre,
   and the induced current as −dΦ/dt (Faraday's law), so it is zero whenever the magnet is still. The charges on the leads move by an amount set by Φ0 − Φ, the charge that has flowed, so they stop when the magnet stops.
   Timeline: still for 1.2 s, pulled out 4.2 units in 0.7 s, still, pushed back in, still. */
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

  const PH = [[0, 1.2, 0, 0], [1.2, 1.9, 0, 4.2], [1.9, 2.6, 4.2, 4.2], [2.6, 3.3, 4.2, 0], [3.3, 4.2, 0, 0]];
  const pos = t => { for (const [a, b, p, q] of PH) if (t <= b) return p + (q - p) * ease((t - a) / (b - a)); return 0; };
  const flux = x => 1 / (1 + Math.pow(x / 1.7, 4)), emf = t => -(flux(pos(t + 0.005)) - flux(pos(t - 0.005))) / 0.01;
  const CX = -1.8, CZ = 0.9, CL = 4.0, CR = 1.05, ML = 2.6;
  const lay = E => { const { X, Y, k } = E, bx = X(CX), by = Y(-3.25), bw = k * 3.2, bh = k * 1.9, l = X(CX - CL / 2), r = X(CX + CL / 2), cb = Y(CZ - CR), tl = bx - bw * 0.3, tr = bx + bw * 0.3, tb = by - bh / 2;
    return { bx, by, bw, bh, A: route([[l, cb], [l, Y(-1.7)], [tl, Y(-1.7)], [tl, tb]]), B: route([[tr, tb], [tr, Y(-1.7)], [r, Y(-1.7)], [r, cb]]) }; };
  Potd.add({
    id: 'sph3u-13-magnet-still', course: 'SPH3U', ch: 13, diff: 3, title: 'A magnet held still in a coil',
    q: 'The magnet is held still inside the coil. What does the meter read?', lede: 'A bar magnet sits inside a coil joined to a sensitive current meter.',
    picks: [{ a: 'Z', label: 'Zero' }, { a: 'S', label: 'A steady current' }, { a: 'G', label: 'A growing current' }], right: 'Z',
    ok: 'Right! It reads zero.', no: 'Not quite. It reads zero.',
    mis: 'Only a changing field makes a current.', why: 'A still magnet gives the coil a steady field, so nothing is induced. The needle moves only while the magnet moves in or out.',
    aria: 'A bar magnet held still on a rod inside a coil of wire. The two ends of the coil run down to a centre-zero current meter whose reading is hidden.',
    view: { x: [-8, 8], y: [-5.2, 5.2], nar: { x: [-6.4, 6.4], y: [-5.3, 5.3] } }, T: 4.2, rate: 1, hold: 1, note: '', slow: '',
    still(c, E) { K.lab(c, E); },
    frame(c, E, S) {
      const { X, Y, k, nar } = E, L = lay(E), u = since(this, S), t = u < 0 ? 0 : Math.min(u, 4.2), xm = pos(t), e = u < 0 ? 0 : emf(t), turns = 7, rx = k * 0.22, ry = CR * k;
      const xs = Array.from({ length: turns }, (_, i) => X(CX - CL / 2 + CL * i / (turns - 1))), arc = (x, a, b, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.ellipse(x, Y(CZ), rx, ry, 0, a, b); c.stroke(); };
      /* leads and their charges, then the back of the coil, the magnet and its rod, the front of the coil */
      const g = nar ? 2.2 : 2.6; K.line(c, L.A.pts, WIRE, g); K.line(c, L.B.pts, WIRE, g); const ph = (1 - flux(xm)) * k * 6, r = dotR(E);
      for (const P of [L.A, L.B]) flow(c, E, P, [[-9, r + 2], [P.tot - r - 2, P.tot + 9]], ph);
      for (const x of xs) { arc(x, Math.PI / 2, Math.PI * 1.5, '#0a101d', 3.4); arc(x, Math.PI / 2, Math.PI * 1.5, '#8a5a32', 2); }
      const mx = X(CX + xm), th = k * 0.7; const AR = window.PotdArt; AR.rbox(c, mx + ML * k / 2 - 2, Y(CZ) - k * 0.1, E.W, k * 0.2, 2, '#8b9ab3', '#d6dfec', 1); c.fillStyle = '#c3cfe2'; c.fillRect(mx + ML * k / 2, Y(CZ) - k * 0.1 + 1.5, E.W, 1.3); barMag(c, E, mx, Y(CZ), ML * k, th, Math.PI, { n: '', s: '' });
      for (const x of xs) { arc(x, -Math.PI / 2, Math.PI / 2, '#0a101d', 3.4); arc(x, -Math.PI / 2, Math.PI / 2, '#d08a4a', 2); }
      for (const [lab, d] of [['N', -1], ['S', 1]]) K.txt(c, E, lab, mx + d * (ML * k / 2 - (nar ? 12 : 15)), Y(CZ) + 1, { a: 'center', w: 800, c: '#fff' });
      /* the centre-zero meter */
      /* a galvanometer case like the demos' lab gear (dark band, light strip, white edge) with a cream dial face */
      { const l = L.bx - L.bw / 2, t = L.by - L.bh / 2; AR.rbox(c, l, t, L.bw, L.bh, 5, '#3c4a63'); c.save(); AR.rbox(c, l, t, L.bw, L.bh, 5); c.clip(); c.fillStyle = '#2c374b'; c.fillRect(l, t + L.bh * 0.93, L.bw, L.bh); c.restore(); AR.rbox(c, l, t, L.bw, L.bh, 5, null, '#dfe6f2', 1.8); AR.rbox(c, l + 6, t + 6, L.bw - 12, L.bh * 0.86 - 2, 3, '#f4f1e6', '#75869f', 1); }
      const px = L.bx, py = L.by + L.bh * 0.36, R = L.bh * 0.62;
      c.strokeStyle = '#4b5b74'; c.lineWidth = 1.4; c.beginPath(); c.arc(px, py, R, Math.PI * 1.22, Math.PI * 1.78); c.stroke();
      c.beginPath(); for (let d = -40; d <= 40; d += 10) { const a = -Math.PI / 2 + d * Math.PI / 180, q = d % 20 ? 4 : 7; c.moveTo(px + Math.cos(a) * R, py + Math.sin(a) * R); c.lineTo(px + Math.cos(a) * (R - q), py + Math.sin(a) * (R - q)); } c.stroke();
      for (const [x, col] of [[L.bx - L.bw * 0.3, '#e23b4e'], [L.bx + L.bw * 0.3, '#0b0f18']]) K.disc(c, x, L.by - L.bh / 2, nar ? 3.4 : 4, col, '#fff', 1.2);
      if (S.st === 'ask') { c.font = `800 ${nar ? 18 : 22}px "Hanken Grotesk",system-ui`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#1b2436'; c.fillText('?', px, py - R * 0.45); }
      else { const a = -Math.PI / 2 + K.clamp(e * 0.13, -0.8, 0.8); K.line(c, [[px, py], [px + Math.cos(a) * R * 0.92, py + Math.sin(a) * R * 0.92]], '#e5484d', 2.4); K.disc(c, px, py, 3.5, '#1b2436'); }
      if (u >= 0) { const st = t < 1.2 ? 'magnet still' : t < 1.9 ? 'pulling out' : t < 2.6 ? 'magnet still' : t < 3.3 ? 'pushing in' : 'magnet still';
        K.txt(c, E, st, E.W - 12, 10, { a: 'right', b: 'top', c: st === 'magnet still' ? '#e9eef6' : YE }); K.txt(c, E, 'I = ' + (Math.abs(e) < 0.02 ? '0' : (e * 1.6).toFixed(1).replace('-', '−')) + ' mA', E.W - 12, nar ? 28 : 32, { a: 'right', b: 'top' }); }
      cap(c, E);
    },
  });
}
