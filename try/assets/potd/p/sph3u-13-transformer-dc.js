/* sph3u-13-transformer-dc (puzzle of the day) */
/* SPH3U Ch 13: a transformer (an iron ring with a primary and a secondary coil) with its primary on a steady battery through a switch, and its secondary on a bulb. Numbers below. */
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
  /* a switch across the gap [s - h, s + h] of path P; lev 0 closed, 1 open; side flips which way the lever lifts */
  const swtch = (c, E, P, s, h, lev, side = -1) => { const [a, b, ang] = P.at(s - h), [p, q] = P.at(s + h), L = 2 * h, t = ang + side * 0.6 * lev;
    K.line(c, [[a, b], [a + Math.cos(t) * L * (1 - 0.05 * lev), b + Math.sin(t) * L * (1 - 0.05 * lev)]], '#fff', E.nar ? 2.6 : 3); K.disc(c, p, q, E.nar ? 3.6 : 4.2, DARK, '#fff', 1.8); K.disc(c, a, b, E.nar ? 3.6 : 4.2, '#fff', '#0a101d', 1.4); };
  const ease = u => { u = K.clamp(u, 0, 1); return u * u * (3 - 2 * u); };
  /* real seconds since the answer started playing, less d; -1 while asking. Lets the charges keep flowing smoothly after the end */
  const since = (o, S, d = 0) => { if (S.st === 'ask') return -1; if (S.st === 'play') o._t0 = S.now - S.t; return S.now - (o._t0 ?? S.now - 99) - d; };

  /* the numbers: a 6.0 V battery on a primary of 3.0 Ω gives a steady 2.0 A. When the switch closes (at 0.8 s) the primary current rises as I₁ = 2.0 (1 − e^(−t/τ)) with τ = L/R = 0.35 s (drawing value).
     The core's field is in step with I₁. The secondary's voltage follows the rate of change, so its current is a short pulse I₂ = 0.30 e^(−t/τ) A that dies away; once I₁ is steady, I₂ = 0.
     The bulb's brightness follows its power, I₂², so it gives one faint flick and then stays dark. The charge moved in the secondary, ∫I₂ dt, is in step with I₁, so its charges shift once and stop. */
  const TC = 0.8, TAU = 0.35, I0 = 2.0, I2P = 0.30;
  const e1 = t => t < TC ? 0 : Math.exp(-(t - TC) / TAU), i1 = t => t < TC ? 0 : I0 * (1 - e1(t)), q1 = t => t < TC ? 0 : I0 * ((t - TC) - TAU * (1 - e1(t))), i2 = t => t < TC ? 0 : I2P * e1(t);
  const OX = 2.7, OT = 2.7, OB = -1.9, TH = 0.9, LX = OX - TH / 2, CY0 = -0.9, CY1 = 1.7, NT = 7, RX = 0.72, RY = 0.17, WX = 5.2;
  const lay = E => { const { X, Y } = E, e = LX + RX;
    return { P: route([[X(-e), Y(CY1)], [X(-WX), Y(CY1)], [X(-WX), Y(CY0)], [X(-e), Y(CY0)]]), Q: route([[X(e), Y(CY1)], [X(WX), Y(CY1)], [X(WX), Y(CY0)], [X(e), Y(CY0)]]) }; };
  /* half of every turn of both coils: back = the far half (top of each ellipse) */
  const coils = (c, E, back) => { const { X, Y, k } = E; for (const s of [-1, 1]) for (let i = 0; i < NT; i++) { const x = X(s * LX), y = Y(CY0 + (CY1 - CY0) * i / (NT - 1)), a = back ? Math.PI : 0;
    for (const [col, w] of [['#0a101d', 3.4], [back ? '#8a5a32' : '#d08a4a', 2]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.ellipse(x, y, RX * k, RY * k, 0, a, a + Math.PI); c.stroke(); } } };
  Potd.add({
    id: 'sph3u-13-transformer-dc', course: 'SPH3U', ch: 13, diff: 4, title: 'A transformer on a battery',
    q: 'On the battery, how does the bulb compare with AC?', lede: 'On AC from a wall outlet this transformer lights the bulb. Now its primary coil runs from a steady battery.',
    picks: [{ a: 'B', label: 'Brighter' }, { a: 'S', label: 'The same' }, { a: 'N', label: 'No light' }], right: 'N',
    ok: 'Right! It stays dark.', no: 'Not quite. It stays dark.',
    mis: 'A transformer needs a changing current.', why: 'Steady DC gives the core a steady field, so nothing is induced. The bulb only flicks once as the switch closes.',
    aria: 'An iron ring with a coil wound on each side. The left coil is joined through an open switch to a battery. The right coil is joined to a bulb.',
    view: { x: [-6.6, 6.6], y: [-3.9, 4.5], nar: { x: [-6.2, 6.2], y: [-4.6, 5.4] } }, T: 3.2, rate: 1, hold: 1, note: '', slow: '',
    still(c, E) { const { X, Y, k } = E; K.lab(c, E); coils(c, E, true);
      c.beginPath(); c.rect(X(-OX), Y(OT), 2 * OX * k, (OT - OB) * k); c.rect(X(-OX + TH), Y(OT - TH), 2 * (OX - TH) * k, (OT - OB - 2 * TH) * k); c.fillStyle = '#5b6678'; c.fill('evenodd'); c.strokeStyle = K.EDGE; c.lineWidth = 1.6; c.stroke(); },
    frame(c, E, S) {
      const { X, Y, k, nar } = E, L = lay(E), u = since(this, S), t = u < 0 ? 0 : u, I1 = i1(t), I2 = i2(t), f = I1 / I0, r = dotR(E);
      /* the field in the core: a cyan loop whose strength follows I₁ (it grows, then holds) */
      if (f > 0.01) { c.save(); c.globalAlpha = 0.25 + 0.75 * f; const fy0 = Y(OB + TH / 2), fy1 = Y(OT - TH / 2), fx0 = X(-LX), fx1 = X(LX), a = nar ? 9 : 12;
        K.line(c, [[fx0, fy1], [fx1, fy1], [fx1, fy0], [fx0, fy0], [fx0, fy1]], CY, nar ? 1.8 : 2.2, [6, 5]);
        K.arrow(c, X(0) - a, fy1, X(0) + a, fy1, CY, nar ? 2.2 : 2.6); K.arrow(c, X(0) + a, fy0, X(0) - a, fy0, CY, nar ? 2.2 : 2.6); c.restore(); }
      coils(c, E, false);
      /* primary: battery and switch; secondary: bulb */
      const lp = L.P.L, sc = (lp[1] + lp[2]) / 2, ss = (lp[2] + lp[3]) / 2, sh = nar ? 10 : 13, ch = cellH(E) + 2, lq = L.Q.L, sb = (lq[1] + lq[2]) / 2, br = k * 0.5;
      const lev = t < TC - 0.15 ? 1 : 1 - ease((t - TC + 0.15) / 0.15);
      wires(c, E, L.P, [[sc - ch, sc + ch], [ss - sh, ss + sh]]); wires(c, E, L.Q, [[sb - br, sb + br]]);
      flow(c, E, L.P, [[-9, r + 2], [sc - ch - 3, sc + ch + 3], [ss - sh - 5, ss + sh + 5], [L.P.tot - r - 2, L.P.tot + 9]], q1(t) * k * 0.5);
      flow(c, E, L.Q, [[-9, r + 2], [sb - br, sb + br], [L.Q.tot - r - 2, L.Q.tot + 9]], -(I1 / I0) * k * 0.6);
      const [cx, cy] = L.P.at(sc); cell(c, E, cx, cy, Math.PI / 2, { side: -1 }); swtch(c, E, L.P, ss, sh, lev, -1);
      const [bx, by] = L.Q.at(sb); bulb(c, E, bx, by, br, 0.7 * Math.pow(I2 / I2P, 2));
      /* labels */
      K.txt(c, E, 'battery', (X(-WX) + X(-LX - RX)) / 2, Y(CY1) - (nar ? 13 : 16), { a: 'center', c: MUTE });
      K.txt(c, E, 'primary', X(-LX), Y(OB) + (nar ? 14 : 17), { a: 'center', c: MUTE }); K.txt(c, E, 'secondary', X(LX), Y(OB) + (nar ? 14 : 17), { a: 'center', c: MUTE });
      const hy = Y((OT + OB) / 2), hole = (s, o) => { if (!nar) return K.txt(c, E, s, X(0), hy, { a: 'center', ...o }); const w = s.split(' '); K.txt(c, E, w[0], X(0), hy - 8, { a: 'center', ...o }); K.txt(c, E, w[1], X(0), hy + 8, { a: 'center', ...o }); };
      if (S.st === 'ask') { hole('iron core', { c: MUTE }); K.txt(c, E, '?', (X(LX + RX) + bx - br) / 2, by, { a: 'center', w: 800, s: nar ? 18 : 22 }); }
      else { const grow = t >= TC && f < 0.97; hole(t < TC ? 'no field' : grow ? 'field growing' : 'steady field', { c: grow ? YE : '#e9eef6' });
        K.txt(c, E, t < TC ? 'switch open' : 'switch closed', E.W - 12, 10, { a: 'right', b: 'top', c: t < TC ? '#e9eef6' : YE });
        K.txt(c, E, 'primary: ' + I1.toFixed(1) + ' A', E.W - 12, nar ? 28 : 32, { a: 'right', b: 'top' });
        K.txt(c, E, 'secondary: ' + (I2 < 0.005 ? '0' : I2.toFixed(2)) + ' A', E.W - 12, nar ? 46 : 54, { a: 'right', b: 'top' }); }
      cap(c, E);
    },
  });
}
