/* sph4u-02-atwood-moving (puzzle of the day) */
/* SPH4U Ch 2: two equal 1.0 kg masses hang over a light, frictionless pulley (an Atwood machine). They are already moving at 0.50 m/s. What happens?
   Numbers: F_g on each = 1.0 x 9.81 = 9.81 N. a = (m1 - m2) g / (m1 + m2) = 0, so the tension is 9.81 N on both sides and F_net = 0 on each mass.
   With no net force they keep 0.50 m/s: 1.00 m in 2.0 s. Faint copies every 1.0 s are evenly spaced, 0.50 m apart. Real time. */
{
  const OR = '#ff9f43', G = 9.81, V = 0.5, T = 2.0, PY = 2.25, PR = 0.27, BW = 0.47, BH = 0.34, LT = 1.55, RT = 0.62;
  const flab = (c, E, s, sub, x, y, o = {}) => { const K = E.K, fs = E.nar ? 14 : 16, ss = E.nar ? 12 : 13; c.font = `700 ${fs}px "Hanken Grotesk",system-ui`; const w1 = c.measureText(s).width; c.font = `700 ${ss}px "Hanken Grotesk",system-ui`; const w = w1 + 1 + c.measureText(sub).width, x0 = o.a === 'right' ? x - w : o.a === 'center' ? x - w / 2 : x; K.txt(c, E, s, x0, y, { s: fs, c: o.c }); K.txt(c, E, sub, x0 + w1 + 1, y + fs * 0.32, { s: ss, c: o.c }); return w; };
  const ink = (c, s, x, y, fs) => { c.font = `800 ${fs}px "Hanken Grotesk",system-ui`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#0f1520'; c.fillText(s, x, y); };
  Potd.add({
    id: 'sph4u-02-atwood-moving', course: 'SPH4U', ch: 2, diff: 3, title: 'Equal masses, already moving',
    q: 'What happens to the masses’ speed?', lede: 'Two equal masses hang over a pulley. They are already moving, the yellow one down and the cyan one up.',
    picks: [{ a: 'U', label: 'Speeds up' }, { a: 'S', label: 'Slows to a stop' }, { a: 'K', label: 'Keeps its speed' }], right: 'K',
    ok: 'Right! They keep a steady speed.', no: 'Not quite. They keep a steady speed.',
    mis: 'Motion does not need a net force to keep going.', why: 'The two weights balance, so the net force is zero and the masses keep the speed they already have, as Newton’s first law says.',
    aria: 'In the lab, a string over a pulley on a stand holds a yellow 1.0 kg mass on the left and a cyan 1.0 kg mass on the right. Green arrows show the yellow mass moving down and the cyan mass moving up at 0.50 m/s.',
    view: { x: [-1.35, 2.45], y: [-0.15, 2.92], nar: { x: [-1.05, 2.05], y: [-0.15, 3.15] } }, T, rate: 1, hold: 1.4, note: 'No friction', slow: '',
    setup(E) { const { nar } = E; E.fb = { w: nar ? 46 : 58, h: nar ? 26 : 32, L: nar ? 46 : 60 }; E.fc = [E.X(nar ? 1.45 : 1.6), E.Y(nar ? 1.25 : 1.3)]; },
    still(c, E) {
      const K = E.K, { W, H, X, Y, k } = E, fy = Y(0), m = E.nar ? 0.95 : 1.2;
      K.lab(c, E); K.box(c, -2, fy, W + 4, H - fy + 2, '#1d2a40', null); K.line(c, [[0, fy], [W, fy]], '#8fa2c2', 1.6);
      /* a lab retort stand: a heavy base plate, a steel rod, a boss clamp and an arm out to the pulley's axle */
      const px = X(-0.85), top = Y(PY + 0.28), A = window.PotdArt, steel = (x0, y0, x1, y1, w) => { K.line(c, [[x0, y0], [x1, y1]], K.INK, w + 2.4); K.line(c, [[x0, y0], [x1, y1]], '#aebacb', w); K.line(c, [[x0 - (y1 !== y0 ? w * 0.22 : 0), y0 - (y1 === y0 ? w * 0.22 : 0)], [x1 - (y1 !== y0 ? w * 0.22 : 0), y1 - (y1 === y0 ? w * 0.22 : 0)]], '#eef3fa', Math.max(1, w * 0.28)); };
      A.rbox(c, px - 30 * m, fy - 8 * m, 60 * m, 8 * m, 2.5, '#3a4b68', '#a9b8ce', 1.3); c.fillStyle = '#56688a'; c.fillRect(px - 28 * m, fy - 7 * m, 56 * m, 2 * m);
      steel(px, fy - 8 * m, px, top - 8 * m, 6 * m); steel(px, top, X(0), top, 5 * m); steel(X(0), top, X(0), Y(PY), 3.5 * m);
      A.rbox(c, px - 7 * m, top - 7 * m, 14 * m, 14 * m, 2, '#39465d', '#c3cfe2', 1.3); K.disc(c, px - 9 * m, top, 3 * m, '#566a88', '#c3cfe2', 1.1);
    },
    frame(c, E, S) {
      const K = E.K, { X, Y, k, nar, W } = E, going = S.st !== 'ask', t = going ? S.t : 0, d = V * t, fs = nar ? 12 : 13;
      const HK = 7.6, mass = (xc, top, col, a = 1) => window.PotdArt.block(c, X(xc), Y(top - BH), BW * k, BH * k, { col, a, hook: true, label: a === 1 ? '1.0 kg' : '' });
      /* faint copies at the start and every 1.0 s: evenly spaced */
      if (going) for (let q = 0; q < t - 1e-6; q += 1) { mass(-PR, LT - V * q, '#ffd60a', 0.3); mass(PR, RT + V * q, '#22b8f0', 0.3); }
      /* strings and the pulley */
      const lt = LT - d, rt = RT + d, sx = X(-PR), rx = X(PR);
      /* the carts demo's pulley (PotdArt.pulley), turning with the string; the string lies in its groove */
      window.PotdArt.pulley(c, X(0), Y(PY), PR * k - 2, -t * V / PR);
      K.line(c, [[sx, Y(PY)], [sx, Y(lt) - HK]], '#e9eef6', 1.6); K.line(c, [[rx, Y(PY)], [rx, Y(rt) - HK]], '#e9eef6', 1.6);
      c.strokeStyle = '#e9eef6'; c.lineWidth = 1.6; c.beginPath(); c.arc(X(0), Y(PY), PR * k, Math.PI, 0); c.stroke();
      mass(-PR, lt, '#ffd60a'); mass(PR, rt, '#22b8f0');
      /* velocities: same length the whole way */
      const L = V * k * 0.9, w = nar ? 2.5 : 3; K.arrow(c, X(-PR - BW / 2) - 9, Y(lt - BH / 2) - L / 2, X(-PR - BW / 2) - 9, Y(lt - BH / 2) + L / 2, '#3ddc84', w); K.arrow(c, X(PR + BW / 2) + 9, Y(rt - BH / 2) + L / 2, X(PR + BW / 2) + 9, Y(rt - BH / 2) - L / 2, '#3ddc84', w);
      /* the yellow mass's free-body diagram: equal and opposite */
      if (going) { c.globalAlpha = K.clamp(t / 0.4, 0, 1); const { w: bw, h: bh, L: Lf } = E.fb, [cx, cy] = E.fc;
        window.PotdArt.block(c, cx, cy + bh / 2, bw, bh, { col: '#ffd60a', label: '1.0 kg' });
        K.arrow(c, cx, cy - bh / 2, cx, cy - bh / 2 - Lf, OR); flab(c, E, 'F', 'T', cx + 9, cy - bh / 2 - Lf + 8);
        K.arrow(c, cx, cy + bh / 2, cx, cy + bh / 2 + Lf, OR); flab(c, E, 'F', 'g', cx + 9, cy + bh / 2 + Lf - 10);
        K.txt(c, E, 'Net force 0', cx, cy + bh / 2 + Lf + (nar ? 16 : 20), { a: 'center', s: fs }); c.globalAlpha = 1; }
      const gap = nar ? 18 : 21, R = W - 12; K.txt(c, E, 't = ' + t.toFixed(1) + ' s', R, 10, { a: 'right', b: 'top' }); K.txt(c, E, 'v = ' + V.toFixed(2) + ' m/s', R, 10 + gap, { a: 'right', b: 'top', c: '#3ddc84' });
    },
  });
}
