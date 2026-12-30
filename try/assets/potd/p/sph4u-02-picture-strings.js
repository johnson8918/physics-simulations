/* sph4u-02-picture-strings (puzzle of the day) */
/* SPH4U Ch 2: a 2.0 kg picture hangs from two strings. The nails slide apart so the strings get flatter. What happens to the tension?
   Numbers: F_g = 2.0 x 9.81 = 19.6 N. Each string's up part is F_T sin(theta) = 19.6 / 2 = 9.81 N, so F_T = 9.81 / sin(theta).
   55°: 12.0 N.  30°: 19.6 N.  15°: 37.9 N. The strings are 1.4 m long; the nails sit on a rail 2.0 m up, so the picture rises as they part.
   Arrows: 3 px per N on a laptop, 2 on a phone. Each tension arrow's height (its up part, 29 px) stays the same while it grows longer. */
{
  const OR = '#ff9f43', G = 9.81, M = 2.0, FG = M * G, L = 1.4, YR = 2.0, A0 = 55, A1 = 15, TA = 2.4, T = 2.7, FW = 0.9, FH = 0.62;
  const ease = u => u * u * (3 - 2 * u), ang = t => (A0 + (A1 - A0) * ease(Math.min(1, t / TA))) * Math.PI / 180;
  const flab = (c, E, s, sub, x, y, o = {}) => { const K = E.K, fs = E.nar ? 14 : 16, ss = E.nar ? 12 : 13; c.font = `700 ${fs}px "Hanken Grotesk",system-ui`; const w1 = c.measureText(s).width; c.font = `700 ${ss}px "Hanken Grotesk",system-ui`; const w = w1 + 1 + c.measureText(sub).width, x0 = o.a === 'right' ? x - w : o.a === 'center' ? x - w / 2 : x; K.txt(c, E, s, x0, y, { s: fs, c: o.c }); K.txt(c, E, sub, x0 + w1 + 1, y + fs * 0.32, { s: ss, c: o.c }); return w; };
  Potd.add({
    id: 'sph4u-02-picture-strings', course: 'SPH4U', ch: 2, diff: 4, title: 'A picture on two strings',
    q: 'As the strings get flatter, what happens to their tension?', lede: 'A 2.0 kg picture hangs from two strings. The nails slide apart along a rail, so the strings get flatter.',
    picks: [{ a: 'M', label: 'More tension' }, { a: 'S', label: 'Same tension' }, { a: 'L', label: 'Less tension' }], right: 'M',
    ok: 'Right! The tension grows.', no: 'Not quite. The tension grows.',
    mis: 'Flatter strings have to pull harder, not softer.', why: 'Only the up part of each pull holds the picture, so as the strings flatten, each must pull harder to keep that up part the same.',
    aria: 'In the lab, a framed picture hangs from two strings tied to nails on a rail above it. The strings are steep, at 55° above the horizontal. Orange arrows along them show their tension.',
    view: { x: [-1.95, 1.95], y: [-0.12, 2.6], nar: { x: [-1.75, 1.75], y: [-0.12, 2.85] } }, T, rate: 1, hold: 1.4, note: '', slow: '',
    setup(E) { E.s = E.nar ? 2 : 3; },
    still(c, E) {
      const K = E.K, { W, X, Y } = E;
      K.lab(c, E);
      /* a steel picture rail: a channel with a light top lip, a dark slot and screw heads every so often */
      const ry = Y(YR); K.box(c, -2, ry - 9, W + 4, 10, '#4b5f80', K.EDGE, 1.2); c.fillStyle = '#7d92b4'; c.fillRect(0, ry - 8, W, 2); c.fillStyle = '#16213a'; c.fillRect(0, ry - 3, W, 2.4);
      for (let x = 30; x < W; x += 92) { K.disc(c, x, ry - 5, 2, '#aebacb', K.INK, 0.8); K.line(c, [[x - 1.2, ry - 5], [x + 1.2, ry - 5]], '#3a4b68', 0.9); }
    },
    frame(c, E, S) {
      const K = E.K, { X, Y, k, nar, W, s } = E, going = S.st !== 'ask', t = going ? S.t : 0, th = ang(t), dx = L * Math.cos(th), hy = YR - L * Math.sin(th), FT = FG / 2 / Math.sin(th);
      const [hx, hp] = [X(0), Y(hy)], nl = [X(-dx), Y(YR)], nr = [X(dx), Y(YR)];
      /* strings, nails and the picture */
      K.line(c, [nl, [hx, hp], nr], '#e9eef6', 1.6); for (const n of [nl, nr]) K.disc(c, ...n, nar ? 3.5 : 4.5, '#cfd8e6', K.INK, 1.2);
      const l = X(-FW / 2), r = X(FW / 2), tp = Y(hy - 0.07), bt = Y(hy - 0.07 - FH), fw = Math.max(6, 0.07 * k);
      /* a wooden frame with bevelled sides (lit top and left, shaded bottom and right), a cream mat and a night painting of the river */
      const ml = l + fw, mt = tp + fw, mw = r - l - 2 * fw, mh = bt - tp - 2 * fw;
      K.box(c, l, tp, r - l, bt - tp, '#946a45', K.INK, 1.4);
      K.poly(c, [[l + 1, tp + 1], [r - 1, tp + 1], [r - fw, mt], [ml, mt]], '#b88a5c'); K.poly(c, [[l + 1, tp + 1], [ml, mt], [ml, bt - fw], [l + 1, bt - 1]], '#a67a4e');
      K.poly(c, [[r - 1, tp + 1], [r - 1, bt - 1], [r - fw, bt - fw], [r - fw, mt]], '#7a5536'); K.poly(c, [[l + 1, bt - 1], [r - 1, bt - 1], [r - fw, bt - fw], [ml, bt - fw]], '#6b4a2e');
      const m = Math.max(2.5, fw * 0.45); K.box(c, ml, mt, mw, mh, '#efe4cc', K.INK, 1); const pl = ml + m, pt = mt + m, iw = mw - 2 * m, ih = mh - 2 * m;
      c.save(); c.beginPath(); c.rect(pl, pt, iw, ih); c.clip(); K.bands(c, E.W, pt, pt + ih, ['#1b3a66', '#21497a', '#2b5a8a']); c.fillStyle = 'rgba(0,0,0,0)';
      K.disc(c, pl + iw * 0.76, pt + ih * 0.28, ih * 0.11, '#ffe09a'); c.fillStyle = '#2f5c86'; c.fillRect(pl, pt + ih * 0.68, iw, ih * 0.32); c.strokeStyle = 'rgba(200,228,255,.35)'; c.lineWidth = 1; c.beginPath(); c.moveTo(pl + iw * 0.6, pt + ih * 0.8); c.lineTo(pl + iw * 0.78, pt + ih * 0.8); c.moveTo(pl + iw * 0.15, pt + ih * 0.9); c.lineTo(pl + iw * 0.3, pt + ih * 0.9); c.stroke();
      c.fillStyle = '#2c6b40'; c.beginPath(); c.moveTo(pl, pt + ih * 0.72); c.quadraticCurveTo(pl + iw * 0.3, pt + ih * 0.3, pl + iw * 0.62, pt + ih * 0.7); c.lineTo(pl, pt + ih * 0.75); c.closePath(); c.fill(); c.fillStyle = '#3c8a55'; c.beginPath(); c.moveTo(pl + iw * 0.05, pt + ih * 0.6); c.quadraticCurveTo(pl + iw * 0.25, pt + ih * 0.36, pl + iw * 0.4, pt + ih * 0.5); c.quadraticCurveTo(pl + iw * 0.22, pt + ih * 0.46, pl + iw * 0.05, pt + ih * 0.6); c.fill();
      c.fillStyle = '#1c3d47'; for (let i = 0; i < 5; i++) { const x = pl + iw * (0.66 + i * 0.07), h = ih * (0.1 + 0.05 * (i % 2)); c.beginPath(); c.moveTo(x, pt + ih * 0.69 - h); c.lineTo(x + ih * 0.05, pt + ih * 0.69); c.lineTo(x - ih * 0.05, pt + ih * 0.69); c.closePath(); c.fill(); } c.restore();
      K.disc(c, hx, tp + 1.5, 2.2, '#aebacb', K.INK, 0.9);
      K.line(c, [[hx, hp], [hx, tp]], '#e9eef6', 1.6); K.disc(c, hx, hp, nar ? 3 : 3.5, '#cfd8e6', K.INK, 1);
      /* the forces on the picture: two tensions along the strings, gravity from its centre */
      const Lt = FT * s, w = nar ? 2.6 : 3, ux = Math.cos(th), uy = Math.sin(th), up = FG / 2 * s;
      K.line(c, [[X(-dx) - 6, hp], [X(dx) + 6, hp]], 'rgba(255,255,255,.28)', 1.2, [4, 5]);
      for (const sg of [-1, 1]) { const tx = hx + sg * ux * Lt, ty = hp - uy * Lt; K.line(c, [[tx, ty], [tx, hp]], 'rgba(255,159,67,.8)', 1.8, [4, 4]); K.arrow(c, hx, hp, tx, ty, OR, w); }
      const lx = hx + ux * Lt, ly = hp - uy * Lt; flab(c, E, 'F', 'T', lx + 8, ly + (nar ? 12 : 14));
      const gx = X(0), g0 = (tp + bt) / 2; K.arrow(c, gx, g0, gx, g0 + FG * s, OR, w); flab(c, E, 'F', 'g', gx + 9, Math.max(g0 + FG * s - 10, bt + (nar ? 11 : 12)));
      const gap = nar ? 18 : 21, Rr = W - 12; K.txt(c, E, 'Strings at ' + Math.round(th * 180 / Math.PI) + '°', Rr, 10, { a: 'right', b: 'top' });
      K.txt(c, E, 'Each string ' + FT.toFixed(1) + ' N', Rr, 10 + gap, { a: 'right', b: 'top', c: going ? '#ffd60a' : '#e9eef6' }); K.txt(c, E, 'Weight ' + FG.toFixed(1) + ' N', Rr, 10 + 2 * gap, { a: 'right', b: 'top' });
    },
  });
}
