/* sph3u-11-short-bulb (puzzle of the day) */
/* SPH3U Ch 11: a plain wire is connected across bulb 1 of two in series. Numbers: 6.0 V battery, two 6.0 Ω bulbs: 0.50 A and 1.5 W each.
   With the wire (about 0 Ω) across bulb 1: bulb 1 gets 0 V and no current; I = 6.0 / 6.0 = 1.0 A through bulb 2, 6.0 W (four times). Brightness drawn from the square root of power. */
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

  const DRAW = 0.7, R0 = 6.0;
  const lay = E => { const { X, Y, nar } = E, rb = nar ? 15 : 19, l = X(-5), r = X(5), t = Y(2.4), b = Y(-2.4), yb = Y(3.65);
    const P = route([[l, b], [l, t], [r, t], [r, b], [l, b]]), H0 = b - t, W0 = r - l, sx = x => H0 + (X(x) - l), jL = sx(-3.1), jR = sx(-0.1), b1 = sx(-1.6), b2 = sx(2.5);
    return { P, rb, jL, jR, b1, b2, B: route([[X(-3.1), t], [X(-3.1), yb], [X(-0.1), yb], [X(-0.1), t]]), seg: route([P.at(jL), P.at(jR)]), gaps: [[H0 / 2 - cellH(E), H0 / 2 + cellH(E)], [b2 - rb, b2 + rb]] }; };
  Potd.add({
    id: 'sph3u-11-short-bulb', course: 'SPH3U', ch: 11, diff: 5, title: 'A wire across one bulb',
    q: 'A wire is connected across bulb 1. Which bulbs light?', lede: 'Two bulbs are lit in series, and a plain wire is about to join the two sides of bulb 1.',
    picks: [{ a: 'T', label: 'Both stay lit' }, { a: '2', label: 'Only bulb 2' }, { a: 'N', label: 'Neither' }], right: '2',
    ok: 'Right! Only bulb 2 lights, and it gets brighter.', no: 'Not quite. Only bulb 2 lights, and it gets brighter.',
    mis: 'A wire across a bulb takes all its current.', why: 'The wire has almost no resistance, so bulb 1 gets no voltage and goes out. Bulb 2 now gets all 6.0 V.',
    aria: 'A 6.0 volt battery and two lit bulbs in one series loop. A plain wire is drawn over bulb 1, about to be joined to the wire on both sides of it.',
    view: { x: [-8, 8], y: [-5.2, 5.2], nar: { x: [-6.4, 6.4], y: [-5.3, 5.3] } }, T: 3, rate: 1, hold: 1, note: '', slow: '',
    still(c, E) { K.lab(c, E); },
    frame(c, E, S) {
      const L = lay(E), u = since(this, S), p = u < 0 ? 0 : ease(u / DRAW), sh = u >= DRAW, v = E.k * 2.2, r = dotR(E), I = sh ? 1.0 : 0.5, end = [[-9, r * 1.2], [L.seg.tot - r * 1.2, L.seg.tot + 9]];
      wires(c, E, L.P, [...L.gaps, [L.b1 - L.rb, L.b1 + L.rb]]);
      flow(c, E, L.P, [...L.gaps, [L.jL - 1, L.jR + 1]], shift(S, u - DRAW, 0.5, 1.0, v), { loop: true });
      flow(c, E, L.seg, [[L.seg.tot / 2 - L.rb, L.seg.tot / 2 + L.rb], ...end], shift(S, u - DRAW, 0.5, 0, v));
      /* the extra wire: hovering in the ask, then laid down over bulb 1 */
      if (S.st === 'ask') { c.save(); c.globalAlpha = 0.45; K.line(c, L.B.pts, WIRE, E.nar ? 2.2 : 2.6, [6, 5]); c.restore(); }
      else { K.line(c, L.B.sub(0, L.B.tot * p), WIRE, E.nar ? 2.2 : 2.6); if (sh) { for (const q of [L.B.pts[0], L.B.pts[3]]) K.disc(c, q[0], q[1], E.nar ? 3.2 : 3.8, WIRE); flow(c, E, L.B, [[-9, r * 1.2], [L.B.tot - r * 1.2, L.B.tot + 9]], shift(S, u - DRAW, 0, 1.0, v)); } }
      const [bx, by, ba] = L.P.at((L.gaps[0][0] + L.gaps[0][1]) / 2); cell(c, E, bx, by, ba); K.txt(c, E, '6.0 V', bx + (E.nar ? 16 : 20), by, { w: 600, c: MUTE, s: E.nar ? 12 : 14 });
      const P1 = I * I * R0 * (sh ? 0 : 1), P2 = I * I * R0, lit = q => 0.5 * Math.sqrt(q / 1.5);
      for (const [s, n, P] of [[L.b1, '1', P1], [L.b2, '2', P2]]) { const [x, y] = L.P.at(s); bulb(c, E, x, y, L.rb, lit(P)); K.txt(c, E, 'Bulb ' + n, x, y + L.rb + (E.nar ? 14 : 17), { a: 'center', w: 600, c: MUTE, s: E.nar ? 12 : 14 }); }
      K.txt(c, E, 'I = ' + I.toFixed(2) + ' A', E.W - 12, 10, { a: 'right', b: 'top', c: sh ? YE : '#e9eef6' });
      cap(c, E);
    },
  });
}
