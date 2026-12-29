/* sph3u-04-heavier-box-friction (puzzle of the day) */
/* SPH3U Ch 4: a 10 kg box and a 20 kg box of the same size and material, each pulled at a steady 0.30 m/s across the same floor by a winch through a spring scale.
   Numbers: mu_k = 0.30. F_N = mg: 98.1 N and 196.2 N. F_f = mu_k F_N: 29.4 N and 58.9 N.
   Steady speed, so the scale (the pull) equals the friction: 29 N and 59 N. Twice the mass, twice the friction. */
{
  const OR = '#ff9f43', G = 9.81, MU = 0.3, V = 0.3, BW = 0.62, BH = 0.42, XB = 0.85, WX = 3.0;
  const LANES = [{ y: 1.35, m: 10, col: '#ffd60a', id: 'A' }, { y: 0, m: 20, col: '#22b8f0', id: 'B' }];
  const flab = (c, E, s, sub, x, y, o = {}) => { const K = E.K, fs = E.nar ? 14 : 16, ss = E.nar ? 12 : 13; c.font = `700 ${fs}px "Hanken Grotesk",system-ui`; const w1 = c.measureText(s).width; c.font = `700 ${ss}px "Hanken Grotesk",system-ui`; const w = w1 + 1 + c.measureText(sub).width, x0 = o.a === 'right' ? x - w : o.a === 'center' ? x - w / 2 : x; K.txt(c, E, s, x0, y, { s: fs, c: o.c }); K.txt(c, E, sub, x0 + w1 + 1, y + fs * 0.32, { s: ss, c: o.c }); return w; };
  /* a hand winch bolted to the floor at (x, y): base plate, a cheek, a drum wound with cord, a crank that turns as it reels in */
  const winch = (c, K, x, y, k, ang) => { const A = PotdArt, r = 0.09 * k, ay = y - 0.28 * k;
    A.rbox(c, x - 0.19 * k, y - 0.05 * k, 0.38 * k, 0.05 * k, 2, '#46556e', '#a9b8ce', 1.2); for (const q of [-0.14, 0.14]) K.disc(c, x + q * k, y - 0.025 * k, Math.max(1.2, 0.012 * k), '#c3cfe2');
    A.poly(c, [[x - 0.14 * k, y - 0.05 * k], [x - 0.07 * k, ay - 0.1 * k], [x + 0.07 * k, ay - 0.1 * k], [x + 0.14 * k, y - 0.05 * k]], '#3a4b68', K.EDGE, 1.3);
    c.fillStyle = '#4b5f80'; c.fillRect(x - 0.05 * k, ay - 0.08 * k, 0.03 * k, 0.3 * k);
    K.disc(c, x, ay, r * 1.18, '#2c3950', K.EDGE, 1.4); K.disc(c, x, ay, r * 0.98, '#e9d8b4', '#a98a55', 1);
    c.strokeStyle = '#a98a55'; c.lineWidth = 1; c.beginPath(); for (const q of [0.78, 0.58]) { c.moveTo(x + r * q, ay); c.arc(x, ay, r * q, 0, Math.PI * 2); } c.stroke();
    const hx = x + Math.cos(ang) * r * 1.9, hy = ay + Math.sin(ang) * r * 1.9; A.seg(c, [[x, ay], [hx, hy]], K.INK, 5); A.seg(c, [[x, ay], [hx, hy]], '#aebacb', 3);
    K.disc(c, hx, hy, Math.max(2.6, r * 0.38), '#e5484d', K.EDGE, 1.2); K.disc(c, x, ay, Math.max(2.2, r * 0.3), '#aebacb', K.EDGE, 1.1); };
  Potd.add({
    id: 'sph3u-04-heavier-box-friction', course: 'SPH3U', ch: 4, diff: 2, title: 'Friction on a heavier box',
    q: 'How does kinetic friction on the heavier box compare?', lede: 'Two boxes of the same size and material slide across the same floor, pulled at a steady speed. One is twice as heavy.',
    picks: [{ a: 'B', label: 'Bigger' }, { a: 'S', label: 'The same' }, { a: 'L', label: 'Smaller' }], right: 'B',
    ok: 'Right! Friction is bigger on the heavier box.', no: 'Not quite. Friction is bigger on the heavier box.',
    mis: 'Friction depends on how hard the surfaces press.', why: 'The heavier box presses down harder, so the normal force is bigger, and kinetic friction grows with it.',
    aria: 'Two wooden floors, one above the other. On the top floor a yellow 10 kg box, on the bottom floor a cyan 20 kg box of the same size. Each is tied through a spring scale to a winch on the right.',
    view: { x: [-0.25, 3.35], y: [-0.4, 2.55] }, T: 2.5, rate: 0.6, hold: 1.4, note: '',
    still(c, E) { const K = E.K, { W, X, Y } = E; K.lab(c, E); for (const L of LANES) K.bench(c, E, Y(L.y), { a: -4, b: W + 4, legs: false }); },
    frame(c, E, S) {
      const K = E.K, { X, Y, k, nar, W } = E, go = S.st !== 'ask', t = S.t, x = XB + V * t, o = { a: 'center', s: nar ? 13 : 15 };
      for (const L of LANES) { const gy = Y(L.y), l = X(x), r = X(x + BW), top = Y(L.y + BH), sy = Y(L.y + 0.2), wx = X(WX), ff = MU * L.m * G;
        /* string from the box to the winch drum, with the scale near the box */
        const s0 = r + 0.12 * k, s1 = s0 + 0.42 * k, dx0 = wx - 0.09 * k * 0.97, dy0 = Y(L.y + 0.28) + 0.09 * k * 0.25;
        for (const [q, w] of [[K.INK, 3.4], ['#e9d8b4', 1.8]]) { K.line(c, [[r, sy], [s0 + 2, sy]], q, w); K.line(c, [[s1 - 2, sy], [dx0, dy0]], q, w); }
        winch(c, K, wx, gy, k, -V * t / 0.09 * 0.6 - 0.9);
        /* the pointer reads the pull on a 0 to 90 N scale: 29 N and 59 N */
        PotdArt.springScale(c, s1, sy, s0, sy, { v: go ? ff / 90 : 0 });
        K.txt(c, E, go ? ff.toFixed(0) + ' N' : '0 N', (s0 + s1) / 2, sy - (nar ? 15 : 18), Object.assign({ c: go ? '#ffd60a' : '#e9eef6' }, o));
        PotdArt.block(c, (l + r) / 2, gy, r - l, gy - top, { col: L.col, label: L.m + ' kg', ls: nar ? 13 : 15, hook: false });
        /* friction on the box, backward along the floor, its length set by its size */
        if (go) { c.globalAlpha = K.clamp(t / 0.3, 0, 1); const Lf = ff * (nar ? 1.1 : 1.5), y = gy - (nar ? 6 : 8); K.arrow(c, l - 3, y, l - 3 - Lf, y, OR); flab(c, E, 'F', 'f', l - 3 - Lf / 2, y - (nar ? 15 : 18), { a: 'center' }); c.globalAlpha = 1; } }
      K.txt(c, E, 'v = ' + (go ? V.toFixed(2) : '0.00') + ' m/s', W - 12, 10, { a: 'right', b: 'top' });
    },
  });
}
