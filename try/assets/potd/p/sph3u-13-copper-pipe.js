/* sph3u-13-copper-pipe (puzzle of the day) */
/* SPH3U Ch 13: two identical magnets dropped 1.0 m at the same moment, one down a copper pipe (cut away to show inside) and one beside it. g = 9.81 m/s².
   Beside the pipe: free fall, t = √(2 × 1.0 / 9.81) = 0.45 s. In the pipe the eddy currents' drag grows with speed (Lenz's law), giving a terminal speed of 0.50 m/s:
   v = vt (1 − e^(−t/τ)), τ = vt / g = 0.051 s, so the fall takes about 1.0 / 0.50 + 0.051 = 2.05 s. The drawing uses 6 units to the metre. */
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

  const G = 9.81, VT = 0.5, TAU = VT / G, HM = 1.0, U = 6, Y0 = 3.3, TF = Math.sqrt(2 * HM / G);
  const dPipe = t => VT * (t - TAU * (1 - Math.exp(-t / TAU)));
  let TP = 0; while (dPipe(TP) < HM) TP += 0.0005;
  const yAt = (t, pipe) => Y0 - U * Math.min(HM, pipe ? dPipe(t) : G * t * t / 2);
  const XP = -2.0, XF = 2.4, MW = 0.62, MH = 0.76;
  /* the art library's bar magnet stood on end, N up; letters only where the poles are big enough to read */
  const AR = window.PotdArt;
  const mag = (c, E, x, y, a = 1) => { const { k, nar } = E, w = MW * k, h = MH * k; AR.magnet(c, x, y, h, w, { left: 'N', ang: Math.PI / 2, letters: false, a, lw: 1.6 });
    if (!nar && a > 0.5) { c.save(); c.globalAlpha *= a; c.font = '800 12px "Hanken Grotesk",system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText('N', x, y - h / 4 + 0.5); c.fillText('S', x, y + h / 4 + 0.5); c.restore(); } };
  /* lab stand pieces like the spring bench demo's: a base with a light strip, a steel rod with a light edge, steel arms and boss clamps */
  const rodBox = (c, l, t, w, h) => { AR.rbox(c, l, t, w, h, 2, '#8b9ab3', '#d6dfec', 1); c.fillStyle = '#c3cfe2'; if (w > h) c.fillRect(l + 2, t + 1.5, w - 4, 1.3); else c.fillRect(l + 1.5, t + 2, 1.3, h - 4); };
  Potd.add({
    id: 'sph3u-13-copper-pipe', course: 'SPH3U', ch: 13, diff: 5, title: 'A magnet down a copper pipe',
    q: 'How does the magnet in the copper pipe fall?', lede: 'Two identical magnets are let go together, one down a copper pipe and one beside it.',
    picks: [{ a: 'F', label: 'Faster' }, { a: 'S', label: 'Slower' }, { a: 'E', label: 'Same speed' }], right: 'S',
    ok: 'Right! It falls much slower.', no: 'Not quite. It falls much slower.',
    mis: 'A moving magnet makes currents that push back.', why: 'The falling magnet induces eddy currents in the copper, and by Lenz’s law their field opposes its fall. Copper is not magnetic.',
    aria: 'A copper pipe 1.0 metre tall, cut away to show inside, stands on a bench in a clamp. One small magnet sits at the top inside the pipe, and an identical magnet is held level with it beside the pipe.',
    view: { x: [-8, 8], y: [-5.2, 5.2], nar: { x: [-6.4, 6.4], y: [-5.3, 5.3] } }, T: TP + 0.05, rate: 0.5, hold: 1.2, note: '',
    still(c, E) { const { X, Y, k, nar } = E, gy = Y(Y0 - U * HM - MH / 2); K.lab(c, E); K.bench(c, E, gy);
      /* the stand and clamps, then the back of the pipe */
      const m = nar ? 0.9 : 1.15, px = X(-4.6), w = k * 0.55, top = Y(3.7);
      AR.rbox(c, px - 18 * m, gy - 7 * m, 36 * m, 7 * m, 2, '#46556e', '#a9b8ce', 1.2); c.fillStyle = '#5a6b86'; c.fillRect(px - 16 * m, gy - 5.8 * m, 32 * m, 1.6); rodBox(c, px - 4 * m, Y(3.2), 8 * m, gy - 7 * m - Y(3.2));
      for (const y of [2.2, -1.4]) { rodBox(c, px, Y(y) - 3.5 * m, X(XP) - w - px, 7 * m); AR.rbox(c, px - 7 * m, Y(y) - 7 * m, 14 * m, 14 * m, 2.5, '#39465d', '#c3cfe2', 1.2); AR.disc(c, px - 10 * m, Y(y), 2.6 * m, '#566a88', '#c3cfe2', 1); }
      /* the clamps' bands go round the pipe, so their back half is hidden by the pipe's back wall: drawn first, only the ends show */
      for (const y of [2.2, -1.4]) { AR.rbox(c, X(XP) - w - 5 * m, Y(y) - 7 * m, 2 * w + 10 * m, 14 * m, 2.5, '#39465d', '#c3cfe2', 1.3); c.fillStyle = '#56637e'; c.fillRect(X(XP) - w - 3 * m, Y(y) - 5.5 * m, 2 * w + 6 * m, 1.6); }
      /* the inside back of the cut-away copper pipe: dark copper with a shadow down one side and faint rings */
      AR.rbox(c, X(XP) - w, top, 2 * w, gy - top, 1, '#6b4326'); c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(X(XP) - w, top, w * 0.55, gy - top); c.fillStyle = 'rgba(255,190,130,.10)'; c.fillRect(X(XP) + w * 0.35, top, w * 0.25, gy - top);
      },
    frame(c, E, S) {
      const { X, Y, k, nar } = E, t = S.st === 'ask' ? 0 : S.t, w = k * 0.55, top = Y(3.7), gy = Y(Y0 - U * HM - MH / 2), wall = Math.max(4, k * 0.13);
      /* faint copies every 0.1 s */
      if (S.st !== 'ask') for (let s = 0.1; s <= t + 1e-9; s += 0.1) { if (s < TP) mag(c, E, X(XP), Y(yAt(s, 1)), 0.28); if (s < TF) mag(c, E, X(XF), Y(yAt(s, 0)), 0.28); }
      const yp = Y(yAt(t, 1)), yf = Y(yAt(t, 0)); mag(c, E, X(XP), yp); mag(c, E, X(XF), yf);
      /* eddy currents: rings in the copper just above and below the magnet, circling opposite ways */
      if (S.st !== 'ask' && t < TP - 0.02) for (const [d, dir] of [[-1, 1], [1, -1]]) { const y = yp + d * k * 0.55; c.strokeStyle = 'rgba(34,184,240,.85)'; c.lineWidth = 1.8; c.beginPath(); c.ellipse(X(XP), y, w + 2, k * 0.14, 0, 0, K.TAU); c.stroke();
        const ax = X(XP) + dir * w * 0.2, ay = y + k * 0.14; K.poly(c, [[ax + dir * 7, ay], [ax - dir * 2, ay - 4.5], [ax - dir * 2, ay + 4.5]], CY); }
      /* the cut pipe's walls and rims, in front */
      for (const s of [-1, 1]) { const l = X(XP) + s * w - (s > 0 ? wall : 0); AR.rbox(c, l, top, wall, gy - top, 1, '#d08a4a', '#0a101d', 1.2); c.fillStyle = s < 0 ? '#f0b27a' : '#a8642f'; c.fillRect(l + wall * 0.25, top + 2, Math.max(1.2, wall * 0.25), gy - top - 4); }
      c.strokeStyle = '#0a101d'; c.lineWidth = 3.4; c.beginPath(); c.ellipse(X(XP), top, w, k * 0.13, 0, Math.PI, K.TAU); c.stroke(); c.strokeStyle = '#e3a56a'; c.lineWidth = 1.8; c.stroke();
      /* the clamps' front jaws hold the pipe's walls */
      for (const y of [2.2, -1.4]) for (const s of [-1, 1]) AR.rbox(c, X(XP) + s * w - (s > 0 ? wall + 1 : 1) - 1, Y(y) - 4, wall + 4, 8, 1.5, '#39465d', '#c3cfe2', 1);
      K.txt(c, E, 'copper', X(XP) - w - (nar ? 8 : 10), Y(3.75), { a: 'right', w: 700 });
      if (S.st !== 'ask' && t < TP - 0.02 && t > 0.15) K.txt(c, E, 'eddy currents', X(XP) + w + (nar ? 8 : 10), yp, { w: 700, c: CY, s: nar ? 12 : 14 });
      if (S.st === 'ask') K.line(c, [[X(XP) + w + 6, Y(Y0)], [X(XF) - MW * k / 2 - 6, Y(Y0)]], 'rgba(255,255,255,.5)', 1.5, [5, 5]);
      /* landing times */
      for (const [x, T0] of [[XP, TP], [XF, TF]]) if (t >= T0 - 1e-6) K.txt(c, E, T0.toFixed(2) + ' s', X(x), gy + (nar ? 24 : 30), { a: 'center', w: 800, c: YE });
      K.txt(c, E, 't = ' + Math.min(t, TP).toFixed(2) + ' s', E.W - 12, 10, { a: 'right', b: 'top' });
      K.txt(c, E, '1.0 m', X(XF) + (nar ? 22 : 30), Y(Y0 - U * HM / 2), { w: 600, c: MUTE, s: nar ? 12 : 14 }); K.line(c, [[X(XF) + (nar ? 14 : 18), Y(Y0)], [X(XF) + (nar ? 14 : 18), Y(Y0 - U * HM)]], 'rgba(163,175,194,.6)', 1.4, [3, 4]);
    },
  });
}
