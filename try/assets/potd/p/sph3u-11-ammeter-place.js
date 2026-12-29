/* sph3u-11-ammeter-place (puzzle of the day) */
/* SPH3U Ch 11: three ways to wire an ammeter to a bulb. Numbers: 3.0 V battery with 0.50 Ω inside, 6.0 Ω bulb, 0.05 Ω ammeter.
   1 across the bulb: 3.0 / (0.50 + 0.05) = 5.5 A through the meter, the bulb gets about 0.05 A and stays dark.
   2 one lead touching the wire: no path through the meter, 0.00 A; the bulb runs as normal at 3.0 / 6.5 = 0.46 A.
   3 in series: 3.0 / (0.50 + 6.0 + 0.05) = 0.46 A, read 0.46 A, the bulb lit. */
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

  const CLOSE = 0.3, IS = 3.0 / 6.55, IB = 3.0 / 0.55;
  const lay = (E, i) => { const { W, H, nar } = E, cx = W / 2 + (i - 1) * W / 3.05, w = W * (nar ? 0.12 : 0.11), yt = H * 0.4, yb = H * 0.78, rb = nar ? 13 : 16, rm = nar ? 11 : 13, sh = nar ? 9 : 11;
    const P = route([[cx - w, yb], [cx - w, yt], [cx + w, yt], [cx + w, yb], [cx - w, yb]]), H0 = yb - yt, W0 = 2 * w, o = { cx, w, yt, yb, rb, rm, sh, P, H0, W0 };
    o.bat = 2 * H0 + 1.5 * W0; o.sw = H0 * 0.42; o.bs = H0 + W0 / 2; o.ms = H0 + W0 + H0 / 2;
    o.cs = o.H0 + o.W0 + o.H0 * 0.3; o.gaps = [[o.bat - cellH(E), o.bat + cellH(E)], [o.sw - sh, o.sw + sh], [o.bs - rb, o.bs + rb]]; if (i === 2) o.gaps.push([o.ms - rm, o.ms + rm]);
    if (i === 0) { const a = w * 0.66, ym = H * 0.2; o.B = route([[cx - a, yt], [cx - a, ym], [cx + a, ym], [cx + a, yt]]); o.mb = o.B.tot / 2; o.ym = ym; }
    return o; };
  Potd.add({
    id: 'sph3u-11-ammeter-place', course: 'SPH3U', ch: 11, diff: 2, title: 'Where the ammeter goes',
    q: 'Which wiring measures the bulb’s current?', lede: 'Each circuit has the same battery and bulb, with the ammeter connected a different way.',
    picks: [{ a: '1', label: 'Circuit 1', n: '1' }, { a: '2', label: 'Circuit 2', n: '2' }, { a: '3', label: 'Circuit 3', n: '3' }], right: '3',
    ok: 'Right! The ammeter goes in series.', no: 'Not quite. The ammeter goes in series.',
    mis: 'An ammeter must sit in the current’s path.', why: 'Current has to flow through the meter to be counted. Across the bulb it steals the current, and with one lead it reads nothing.',
    aria: 'Three small circuits, each with a battery, an open switch and a bulb. In circuit 1 the ammeter is connected across the bulb. In circuit 2 the ammeter touches the wire with one lead and its other lead hangs loose. In circuit 3 the ammeter sits in the loop on the wire after the bulb.',
    view: { x: [-8, 8], y: [-5.2, 5.2] }, T: 2.8, rate: 1, hold: 1, note: '', slow: '',
    still(c, E) { K.lab(c, E); },
    frame(c, E, S) {
      const u = since(this, S, CLOSE), on = u >= 0, lev = S.st === 'ask' ? 1 : 1 - ease(S.t / CLOSE), v = E.k * 2.2, r = dotR(E), b0 = 0.6, fin = S.st === 'done';
      for (let i = 0; i < 3; i++) {
        const o = lay(E, i), [bx, by] = o.P.at(o.bs), dim = fin && String(i + 1) !== this.right ? 0.75 : 1; c.save(); c.globalAlpha = dim;
        const Imain = i === 0 ? IB : IS, Ibulb = i === 0 ? 0.05 : IS;
        if (i === 0) { const bulbG = [o.bs - o.rb, o.bs + o.rb], top = route([[bx - o.w * 0.66, o.yt], [bx + o.w * 0.66, o.yt]]);
          wires(c, E, o.P, o.gaps); wires(c, E, o.B, [[o.mb - o.rm, o.mb + o.rm]]);
          const a = o.H0 + o.w - o.w * 0.66, b2 = o.H0 + o.w + o.w * 0.66;
          flow(c, E, o.P, [...o.gaps, [a - 1, b2 + 1]], shift(S, u, 0, Imain, v), { loop: true });
          flow(c, E, o.B, [[o.mb - o.rm, o.mb + o.rm], [-9, r], [o.B.tot - r, o.B.tot + 9]], shift(S, u, 0, IB, v));
          flow(c, E, top, [[top.tot / 2 - o.rb, top.tot / 2 + o.rb], [-9, r], [top.tot - r, top.tot + 9]], shift(S, u, 0, Ibulb, v));
          const [mx, my] = o.B.at(o.mb); meter(c, E, mx, my, o.rm);
          K.txt(c, E, on ? IB.toFixed(1) + ' A' : '? A', mx, my - o.rm - (E.nar ? 10 : 13), { a: 'center', w: 800, c: on ? '#ff9f43' : '#e9eef6' });
        } else { wires(c, E, o.P, o.gaps); flow(c, E, o.P, i === 1 ? [...o.gaps, [o.cs - 3, o.cs + 3]] : o.gaps, shift(S, u, 0, Imain, v), { loop: true }); }
        if (i === 1) { const [ax, ay] = o.P.at(o.cs), mx = o.cx + o.w * 0.12, my = o.yt + o.H0 * 0.42, lw = E.nar ? 1.8 : 2.2;
          K.line(c, [[mx + o.rm * 0.7, my - o.rm * 0.7], [ax - 2, ay]], WIRE, lw); K.disc(c, ax, ay, E.nar ? 3 : 3.6, '#fff', '#0a101d', 1.2);
          K.line(c, [[mx - o.rm, my], [mx - o.rm * 1.5, my - o.rm * 0.2], [mx - o.rm * 1.75, my - o.rm * 0.85]], WIRE, lw); K.box(c, mx - o.rm * 1.75 - 3, my - o.rm * 0.85 - 6, 6, 6, '#e23b4e', '#fff', 1.2);
          meter(c, E, mx, my, o.rm); K.txt(c, E, on ? '0.00 A' : '? A', mx, my + o.rm + (E.nar ? 12 : 14), { a: 'center', w: 800, s: E.nar ? 12 : 14, c: on ? '#ff9f43' : '#e9eef6' }); }
        if (i === 2) { const [mx, my] = o.P.at(o.ms); meter(c, E, mx, my, o.rm); K.txt(c, E, on ? IS.toFixed(2) + ' A' : '? A', mx - o.rm - 6, my, { a: 'right', w: 800, s: E.nar ? 12 : 14, c: on ? YE : '#e9eef6' }); }
        const [cx2, cy2, ca] = o.P.at(o.bat); cell(c, E, cx2, cy2, ca, { plus: false }); swtch(c, E, o.P, o.sw, o.sh, lev);
        bulb(c, E, bx, by, o.rb, on ? Math.min(1, u / 0.15) * b0 * (i === 0 ? 0 : 1) : 0);
        c.restore(); K.badge(c, E, String(i + 1), o.cx, o.yb + (E.nar ? 28 : 34), S.st !== 'ask' && S.pick === String(i + 1));
      }
      cap(c, E, 12, 16);
    },
    hit(x, y, E) { for (let i = 0; i < 3; i++) { const o = lay(E, i); if (Math.abs(x - o.cx) < E.W / 6.4) return String(i + 1); } return null; },
  });
}
