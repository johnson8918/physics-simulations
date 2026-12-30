/* sph3u-04-walking-friction (puzzle of the day) */
/* SPH3U Ch 4: walking to the right, the back shoe pushes off a path by the Rideau River. Which way is friction on the shoe?
   Physics: the shoe pushes back on the path (cyan, on the path); by the third law the path pushes the shoe forward with static friction F_f (orange, on the shoe), the same size.
   That forward friction is what speeds the walker up. No numbers to work out; the two arrows are drawn the same length. */
{
  const OR = '#ff9f43';
  const flab = (c, E, s, sub, x, y, o = {}) => { const K = E.K, fs = E.nar ? 14 : 16, ss = E.nar ? 12 : 13; c.font = `700 ${fs}px "Hanken Grotesk",system-ui`; const w1 = c.measureText(s).width; c.font = `700 ${ss}px "Hanken Grotesk",system-ui`; const w = w1 + 1 + c.measureText(sub).width, x0 = o.a === 'right' ? x - w : o.a === 'center' ? x - w / 2 : x; K.txt(c, E, s, x0, y, { s: fs, c: o.c }); K.txt(c, E, sub, x0 + w1 + 1, y + fs * 0.32, { s: ss, c: o.c }); return w; };
  /* a sneaker facing right, its toe at the origin on the ground, L long (heel at -L), drawn like the demos: flat fills, a darker band, a light strip,
     a light outline. The jeans leg, with a folded hem and a ribbed sock, rises out of the collar. A point with four numbers is a curve. */
  const shoe = (c, K, L) => { const A = PotdArt, EDGE = '#f4f7fb', P = q => q.map(p => p.map(v => v * L)), UP = '#22b8f0', UPD = '#1683b3', UPL = '#7fd6f7';
    /* the leg: a straight jeans tube from the ankle up past the top of the picture */
    const an = [-0.7, -0.5], tp = [-0.28, -2.1], ux = tp[0] - an[0], uy = tp[1] - an[1], ul = Math.hypot(ux, uy), u = [ux / ul, uy / ul], n = [-u[1], u[0]];
    const at = (d, w) => [an[0] + u[0] * d + n[0] * w, an[1] + u[1] * d + n[1] * w], band = (d0, d1, w0, w1) => [at(d0, w0), at(d1, w0), at(d1, w1), at(d0, w1)];
    A.poly(c, P(band(-0.05, 0.2, -0.13, 0.13)), '#eef2f7', EDGE, 1.4); c.strokeStyle = '#b9c3d2'; c.lineWidth = 1; c.beginPath(); for (const w of [-0.07, 0, 0.07]) { const [p0, p1] = [at(0.0, w), at(0.18, w)]; c.moveTo(p0[0] * L, p0[1] * L); c.lineTo(p1[0] * L, p1[1] * L); } c.stroke();
    A.poly(c, P(band(0.17, 1.8, -0.19, 0.2)), '#38578c', null); A.poly(c, P(band(0.17, 1.8, -0.19, -0.1)), '#2b4472', null); A.poly(c, P(band(0.17, 1.8, 0.13, 0.17)), '#5576b0', null);
    A.seg(c, P([at(0.32, 0.08), at(1.8, 0.08)]), 'rgba(233,208,140,.7)', 1.2, 'butt', [4, 3]);
    A.poly(c, P(band(0.17, 1.8, -0.19, 0.2)), null, EDGE, 1.5);
    A.poly(c, P(band(0.15, 0.29, -0.2, 0.21)), '#4a6aa3', EDGE, 1.4); A.seg(c, P([at(0.25, -0.18), at(0.25, 0.19)]), 'rgba(233,208,140,.7)', 1, 'butt', [3, 3]);
    /* the sole: a white midsole with a grey stripe on a dark rubber outsole with tread */
    A.poly(c, P([[-1.04, 0], [-1.05, -0.04], [0.03, -0.04], [0.05, -0.02], [0.03, 0]]), '#2b3242', EDGE, 1.3);
    c.fillStyle = '#4a5468'; for (let q = -0.98; q < 0; q += 0.085) c.fillRect(q * L, -0.022 * L, 0.04 * L, 0.014 * L);
    A.poly(c, P([[-1.05, -0.04], [-1.06, -0.12], [-0.6, -0.125], [0.0, -0.11], [0.06, -0.1, 0.06, -0.06], [0.04, -0.04]]), '#eef2f7', EDGE, 1.3);
    A.seg(c, P([[-1.04, -0.075], [0.035, -0.07]]), '#b9c3d2', 1.6, 'butt');
    /* the upper */
    const up = P([[-1.0, -0.12], [-1.02, -0.38], [-1.02, -0.52, -0.9, -0.53], [-0.79, -0.48, -0.68, -0.48], [-0.62, -0.62], [-0.53, -0.64, -0.5, -0.55], [-0.31, -0.38, -0.13, -0.31], [0.04, -0.26, 0.03, -0.13], [0.0, -0.11]]);
    A.poly(c, up, UP); c.save(); A.path(c, up, true); c.clip();
    c.fillStyle = UPD; c.fillRect(-1.1 * L, -0.19 * L, 1.2 * L, 0.08 * L);
    A.poly(c, P([[-1.05, -0.1], [-1.05, -0.42], [-0.86, -0.36], [-0.78, -0.1]]), UPD);
    A.poly(c, P([[-0.26, -0.1], [-0.24, -0.3, -0.1, -0.33], [0.06, -0.3], [0.06, -0.1]]), UPD);
    A.seg(c, P([[-0.49, -0.57], [-0.31, -0.42, -0.14, -0.35], [0.0, -0.31]]), UPL, 2.2);
    A.poly(c, P([[-0.66, -0.5], [-0.5, -0.56], [-0.3, -0.39, -0.14, -0.33], [-0.18, -0.24], [-0.34, -0.29, -0.5, -0.4], [-0.62, -0.34]]), '#3fc4f4');
    A.seg(c, P([[-0.62, -0.31], [-0.5, -0.37, -0.36, -0.26], [-0.2, -0.21]]), UPD, 1.1, 'butt', [3, 2.5]); A.seg(c, P([[-0.95, -0.25], [-0.8, -0.24]]), UPL, 1.1, 'butt', [3, 2.5]);
    c.restore(); A.poly(c, up, null, EDGE, 1.6);
    A.seg(c, P([[-0.955, -0.5], [-0.975, -0.57]]), EDGE, 0.045 * L + 2.6); A.seg(c, P([[-0.955, -0.5], [-0.975, -0.57]]), UPD, 0.045 * L);
    /* laces criss-crossing over the tongue, with eyelets */
    const ey = [0, 1, 2, 3].map(i => { const t = i / 3; return [-0.49 + 0.22 * t, -0.46 + 0.16 * t]; });
    c.strokeStyle = '#eef2f7'; c.lineWidth = Math.max(1.4, 0.022 * L); c.lineCap = 'round'; c.beginPath(); for (let i = 0; i < 3; i++) { const [p0, p1] = [ey[i], ey[i + 1]]; c.moveTo((p0[0] - 0.04) * L, (p0[1] + 0.03) * L); c.lineTo((p1[0] + 0.03) * L, (p1[1] - 0.04) * L); c.moveTo((p0[0] + 0.03) * L, (p0[1] - 0.04) * L); c.lineTo((p1[0] - 0.04) * L, (p1[1] + 0.03) * L); } c.stroke();
    for (const [x, y] of ey) for (const [dx, dy] of [[-0.04, 0.03], [0.03, -0.04]]) K.disc(c, (x + dx) * L, (y + dy) * L, Math.max(1.2, 0.012 * L), '#0b1220', '#9fb3c9', 0.8); };
  Potd.add({
    id: 'sph3u-04-walking-friction', course: 'SPH3U', ch: 4, diff: 4, title: 'Friction when you walk',
    q: 'Which way is friction on the shoe?', lede: 'You are walking to the right. Your back shoe pushes off the path.',
    picks: [{ a: 'B', label: 'Backward' }, { a: 'F', label: 'Forward' }, { a: 'N', label: 'No friction' }], right: 'F',
    ok: 'Right! Friction on the shoe points forward.', no: 'Not quite. Friction on the shoe points forward.',
    mis: 'Friction doesn’t always hold you back. It moves you.', why: 'Your shoe pushes the path backward, so the path pushes your shoe forward. That forward friction is what moves you along.',
    aria: 'A close-up at night of a walker’s back shoe on a path by the Rideau River, about to push off. A green arrow shows the walker moving to the right.',
    view: { x: [0, 10], y: [0, 6.5] }, T: 2.6, rate: 0.6, hold: 1.4, note: '', slow: '',
    still(c, E) {
      const K = E.K, { W, H, nar } = E, gy = H * 0.74;
      K.night(c, E, { fb: H * 0.46, river: H * 0.6, moon: [W * 0.85, nar ? 34 : 42], clouds: [[0.32, nar ? 30 : 32, nar ? 0.4 : 0.6, 1, 1], [0.1, nar ? 92 : 112, nar ? 0.32 : 0.5, 2, 0]] });
      K.lawn(c, E, H * 0.6); K.box(c, -2, gy, W + 4, H - gy + 2, '#7d8796', null); c.fillStyle = '#6c7586'; c.fillRect(-2, gy + (H - gy) * 0.55, W + 4, H); c.fillStyle = '#929bab'; c.fillRect(-2, gy + 2, W + 4, 3); K.line(c, [[0, gy], [W, gy]], '#c2cad6', 2);
      c.strokeStyle = '#5a6272'; c.lineWidth = 1.4; c.beginPath(); for (let x = 40; x < W; x += nar ? 90 : 130) { c.moveTo(x, gy + 1); c.lineTo(x - 14, H); } c.stroke();
      for (let i = 0; i < (nar ? 40 : 70); i++) K.disc(c, W * K.sd(i * 3 + 7), gy + 6 + (H - gy - 8) * K.sd(i * 5 + 1), 0.7 + 0.6 * K.sd(i), 'rgba(40,46,58,.5)');
    },
    frame(c, E, S) {
      const K = E.K, { W, H, nar } = E, go = S.st !== 'ask', t = S.t, gy = H * 0.74, L = nar ? 112 : 150, tx = W * (nar ? 0.56 : 0.5), mid = tx - L * 0.3, A = (nar ? 64 : 84);
      const lift = go ? K.clamp((t - 1.7) / 0.8, 0, 1) : 0;
      c.save(); c.translate(tx, gy); c.rotate(0.3 * lift); shoe(c, K, L); c.restore();
      /* the walker's velocity */
      K.arrow(c, tx + L * 0.55, H * 0.3, tx + L * 0.55 + (nar ? 70 : 90), H * 0.3); K.txt(c, E, 'Walking', tx + L * 0.55 + (nar ? 35 : 45), H * 0.3 - (nar ? 16 : 19), { a: 'center' });
      if (go) { const p = K.clamp(t / 0.6, 0, 1), q = K.clamp((t - 0.8) / 0.6, 0, 1);
        if (p > 0) { c.globalAlpha = p; K.arrow(c, tx - 6, gy + (nar ? 14 : 18), tx - 6 - A * p, gy + (nar ? 14 : 18), '#22b8f0'); K.txt(c, E, 'Shoe pushes path', tx - 6 - A / 2, gy + (nar ? 36 : 44), { a: 'center', s: nar ? 13 : 15 }); c.globalAlpha = 1; }
        if (q > 0) { c.globalAlpha = q; const y = gy - (nar ? 8 : 10), x0 = tx + 6; K.arrow(c, x0, y, x0 + A * q, y, OR); flab(c, E, 'F', 'f', x0 + A + 8, y - (nar ? 24 : 28)); K.txt(c, E, 'on shoe', x0 + A + 8, y - (nar ? 6 : 7), { s: nar ? 13 : 15 }); c.globalAlpha = 1; } }
    },
  });
}
