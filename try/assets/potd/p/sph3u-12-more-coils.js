/* sph3u-12-more-coils (puzzle of the day) */
/* SPH3U Ch 12: two electromagnets with the same 1.0 A current, one with 10 turns on its nail and one with 20. The field inside a coil goes up with the number of turns times the current,
   so the 20-turn nail is about twice as strong: drawn lifting 6 paper clips against 3 for the 10-turn nail. */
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

  const ON = 0.25, NA = 3, NB = 6, PILE = 7;
  const lay = E => { const { X, Y, k, nar } = E; return { gy: Y(-3.35), xs: [X(-3.2), X(3.2)], top: Y(3.0), tip: Y(-0.5), c0: Y(2.35), c1: Y(0.15), arm: Y(3.55), post: [X(-5.7), X(5.7)], sup: [X(-1.15), X(1.15)], ch: k * 0.42, cw: k * 0.24 }; };
  /* a paper clip, h tall, turned to ang */
  const clip = (c, x, y, w, h, ang) => { c.save(); c.translate(x, y); c.rotate(ang); const rr = (a, b, p, q) => { const r = p / 2; c.beginPath(); c.moveTo(a + r, b); c.lineTo(a + p - r, b); c.arc(a + p - r, b + r, r, -Math.PI / 2, 0); c.lineTo(a + p, b + q - r); c.arc(a + p - r, b + q - r, r, 0, Math.PI / 2); c.lineTo(a + r, b + q); c.arc(a + r, b + q - r, r, Math.PI / 2, Math.PI); c.lineTo(a, b + r); c.arc(a + r, b + r, r, Math.PI, Math.PI * 1.5); };
    for (const [col, lw] of [['#0a101d', 3.2], ['#c9d2df', 1.5]]) { c.strokeStyle = col; c.lineWidth = lw; rr(-w / 2, -h / 2, w, h); c.stroke(); rr(-w / 2 + w * 0.22, -h / 2 + h * 0.16, w * 0.56, h * 0.62); c.stroke(); } c.restore(); };
  /* lab stand pieces like the spring bench demo's (base with a light strip, steel rods with a light edge, boss clamps), and a bench power supply */
  const AR = window.PotdArt;
  const rodBox = (c, l, t, w, h) => { AR.rbox(c, l, t, w, h, 2, '#8b9ab3', '#d6dfec', 1); c.fillStyle = '#c3cfe2'; if (w > h) c.fillRect(l + 2, t + 1.5, w - 4, 1.3); else c.fillRect(l + 1.5, t + 2, 1.3, h - 4); };
  const supply = (c, l, t, w, h) => { AR.rbox(c, l, t, w, h, 4, '#3c4a63'); c.save(); AR.rbox(c, l, t, w, h, 4); c.clip(); c.fillStyle = '#2c374b'; c.fillRect(l, t + h * 0.8, w, h); c.fillStyle = '#5b6c88'; c.fillRect(l + 3, t + 2, w - 6, 2); c.restore(); AR.rbox(c, l, t, w, h, 4, null, '#dfe6f2', 1.5);
    AR.rbox(c, l + w * 0.06, t + h * 0.18, w * 0.88, h * 0.6, 3, '#0b1220', '#75869f', 1); };
  Potd.add({
    id: 'sph3u-12-more-coils', course: 'SPH3U', ch: 12, diff: 1, title: 'More coils on an electromagnet',
    q: 'Which electromagnet is stronger?', lede: 'Both nails carry the same 1.0 A current, one wrapped with 10 turns of wire and one with 20.',
    picks: [{ a: '10', label: '10 turns' }, { a: 'S', label: 'Same' }, { a: '20', label: '20 turns' }], right: '20',
    ok: 'Right! The 20 turn nail is stronger.', no: 'Not quite. The 20 turn nail is stronger.',
    mis: 'More turns of wire make a stronger magnet.', why: 'Each turn adds its own field, so with the same current, twice the turns makes the magnet about twice as strong.',
    aria: 'Two steel nails hang from stands above piles of paper clips on a bench. The left nail has 10 turns of wire, the right nail 20 turns. Each coil is joined to a power supply that reads 0.0 amperes.',
    view: { x: [-8, 8], y: [-5.2, 5.2], nar: { x: [-6.4, 6.4], y: [-5.3, 5.3] } }, T: ON + 0.12 * NB + 1.0, rate: 1, hold: 1, note: '', slow: '',
    still(c, E) { const L = lay(E), { k, nar } = E; K.lab(c, E); K.bench(c, E, L.gy);
      for (let i = 0; i < 2; i++) { const p = L.post[i], s = i ? -1 : 1, m = nar ? 0.9 : 1.15; AR.rbox(c, p - 16 * m, L.gy - 7 * m, 32 * m, 7 * m, 2, '#46556e', '#a9b8ce', 1.2); c.fillStyle = '#5a6b86'; c.fillRect(p - 14 * m, L.gy - 5.8 * m, 28 * m, 1.6); rodBox(c, p - 4 * m, L.arm, 8 * m, L.gy - 7 * m - L.arm); rodBox(c, Math.min(p, L.xs[i]) - 4 * m, L.arm - 3.5 * m, Math.abs(L.xs[i] - p) + 8 * m, 7 * m); AR.rbox(c, p - 7 * m, L.arm - 7 * m, 14 * m, 14 * m, 2.5, '#39465d', '#c3cfe2', 1.2); AR.disc(c, p - s * 10 * m, L.arm, 2.6 * m, '#566a88', '#c3cfe2', 1); } },
    frame(c, E, S) {
      const L = lay(E), { k, nar } = E, u = since(this, S, ON), on = u >= 0, m = nar ? 0.9 : 1.15;
      for (let i = 0; i < 2; i++) {
        const x = L.xs[i], n = i ? 20 : 10, keep = i ? NB : NA, nw = k * 0.18, sx = L.sup[i], s = i ? -1 : 1;
        /* the leads to the power supply on the bench, drawn under the nail */
        const bw = k * 1.7, bh = k * 1.0, by = L.gy - bh, tx = [sx - bw * 0.25, sx + bw * 0.25];
        const tt = i ? tx[0] : tx[1], tb = i ? tx[1] : tx[0]; K.line(c, [[x + s * nw, L.c0], [tt, L.c0], [tt, by]], '#d08a4a', 2); K.line(c, [[x + s * nw, L.c1], [tb, L.c1], [tb, by]], '#d08a4a', 2);
        supply(c, sx - bw / 2, by, bw, bh); for (const [j, col] of [[0, '#e23b4e'], [1, '#0b0f18']]) K.disc(c, tx[j], by, nar ? 3.2 : 4, col, '#fff', 1.2);
        K.txt(c, E, (on ? 1.0 : 0).toFixed(1) + ' A', sx, by + bh * 0.48, { a: 'center', w: 800, c: GN, s: nar ? 13 : 15 });
        /* the nail, its clamp and its coil */
        AR.nail(c, x, L.top - k * 0.12, x, L.tip, { w: 2 * nw });
        rodBox(c, x - 4 * m, L.arm - 3 * m, 8 * m, L.top - k * 0.12 - L.arm + 3 * m); AR.rbox(c, x - 7 * m, L.top - k * 0.12 - 9 * m, 14 * m, 9 * m, 2, '#39465d', '#c3cfe2', 1.2);
        c.strokeStyle = '#0a101d'; c.lineWidth = 3.4; const wr = () => { c.beginPath(); for (let j = 0; j < n; j++) { const y = L.c0 + (L.c1 - L.c0) * (j + 0.5) / n, d = (L.c1 - L.c0) / n * 0.6; c.moveTo(x - nw - 2.5, y - d / 2); c.lineTo(x + nw + 2.5, y + d / 2); } c.stroke(); }; wr(); c.strokeStyle = '#d08a4a'; c.lineWidth = 1.8; wr();
        K.txt(c, E, n + ' turns', x, L.arm - (nar ? 16 : 20), { a: 'center', w: 700 });
        /* the clips: a pile on the bench, then some jump up and hang from the tip */
        for (let j = 0; j < PILE; j++) { const px = x + (j % 4 - 1.5) * L.ch * 0.95 + (j > 3 ? L.ch * 0.45 : 0), py = L.gy - L.cw * (j > 3 ? 1.35 : 0.55), up = j < keep, q = up && on ? ease((u - j * 0.12) / 0.4) : 0;
          const hx = x + (j % 2 ? 1 : -1) * L.cw * 0.12, hy = L.tip + L.ch * (j + 0.5) * 0.86, cx = K.mix(px, hx, q), cy = K.mix(py, hy, q) - Math.sin(q * Math.PI) * k * 0.3;
          clip(c, cx, cy, L.cw, L.ch, K.mix(Math.PI / 2, (j % 2 ? 0.1 : -0.1), q)); }
        if (on && u > 0.12 * keep + 0.4) { c.globalAlpha = K.clamp((u - 0.12 * keep - 0.4) * 3, 0, 1); K.txt(c, E, keep + ' clips', x - s * (L.cw + (nar ? 10 : 14)), L.tip + L.ch * keep * 0.43, { a: i ? 'left' : 'right', w: 800, c: YE }); c.globalAlpha = 1; }
      }
    },
  });
}
