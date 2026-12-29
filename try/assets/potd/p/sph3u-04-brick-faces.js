/* sph3u-04-brick-faces (puzzle of the day) */
/* SPH3U Ch 4: the same 2.0 kg brick pulled at a steady 0.22 m/s across the same floor by a winch through a spring scale, once on its wide face and once on its narrow face.
   Numbers: mu_k = 0.40. F_N = mg = 2.0 x 9.81 = 19.6 N either way. F_f = mu_k F_N = 0.40 x 19.6 = 7.8 N either way.
   Steady speed, so the scale (the pull) equals the friction: 7.8 N on both floors. Contact area does not change it. */
{
  const OR = '#ff9f43', G = 9.81, MU = 0.4, M = 2.0, V = 0.22, BW = 0.72, XB = 0.8, WX = 3.0;
  const LANES = [{ y: 1.35, h: 0.17, d: 0.36, id: 'W', name: 'Wide face down' }, { y: 0, h: 0.36, d: 0.17, id: 'N', name: 'Narrow face down' }];
  /* a brick seen from the front and a little above: front face, top face, and right end */
  /* a clay brick seen from the front and a little above: front face, top face and right end, each with a darker band, a light edge and pores */
  const brick = (c, K, l, b, w, h, d) => { const dx = d * 0.6, dy = d * 0.42, A = PotdArt, e = Math.max(1, Math.min(w, h) * 0.06);
    K.poly(c, [[l, b - h], [l + dx, b - h - dy], [l + w + dx, b - h - dy], [l + w, b - h]], '#d98466', K.INK, 1.3);
    K.poly(c, [[l + 3, b - h - 1.2], [l + dx * 0.6 + 3, b - h - dy * 0.6 - 1.2], [l + w + dx * 0.6 - 4, b - h - dy * 0.6 - 1.2], [l + w - 4, b - h - 1.2]], 'rgba(255,214,190,.28)');
    K.poly(c, [[l + w, b], [l + w + dx, b - dy], [l + w + dx, b - h - dy], [l + w, b - h]], '#8e3f2a', K.INK, 1.3);
    c.save(); A.path(c, [[l, b - h], [l + w, b - h], [l + w, b], [l, b]], true); c.fillStyle = '#b5533c'; c.fill(); c.clip();
    c.fillStyle = '#97412d'; c.fillRect(l, b - h * 0.24, w, h * 0.24); c.fillStyle = '#d77a5d'; c.fillRect(l + 2, b - h + 1.5, w - 4, e);
    c.fillStyle = 'rgba(70,20,10,.45)'; for (let i = 0; i < 26; i++) K.disc(c, l + 4 + (w - 8) * K.sd(i * 3 + 1), b - h + 3 + (h - 6) * K.sd(i * 7 + 2), 0.6 + 0.7 * K.sd(i + 5), 'rgba(70,20,10,.42)');
    c.restore(); K.poly(c, [[l, b - h], [l + w, b - h], [l + w, b], [l, b]], null, K.INK, 1.3); };
  /* a hand winch bolted to the floor at (x, y): base plate, a cheek, a drum wound with cord, a crank that turns as it reels in */
  const winch = (c, K, x, y, k, ang) => { const A = PotdArt, r = 0.09 * k, ay = y - 0.28 * k;
    A.rbox(c, x - 0.19 * k, y - 0.05 * k, 0.38 * k, 0.05 * k, 2, '#46556e', '#a9b8ce', 1.2); for (const q of [-0.14, 0.14]) K.disc(c, x + q * k, y - 0.025 * k, Math.max(1.2, 0.012 * k), '#c3cfe2');
    A.poly(c, [[x - 0.14 * k, y - 0.05 * k], [x - 0.07 * k, ay - 0.1 * k], [x + 0.07 * k, ay - 0.1 * k], [x + 0.14 * k, y - 0.05 * k]], '#3a4b68', K.EDGE, 1.3);
    c.fillStyle = '#4b5f80'; c.fillRect(x - 0.05 * k, ay - 0.08 * k, 0.03 * k, 0.3 * k);
    K.disc(c, x, ay, r * 1.18, '#2c3950', K.EDGE, 1.4); K.disc(c, x, ay, r * 0.98, '#e9d8b4', '#a98a55', 1);
    c.strokeStyle = '#a98a55'; c.lineWidth = 1; c.beginPath(); for (const q of [0.78, 0.58]) { c.moveTo(x + r * q, ay); c.arc(x, ay, r * q, 0, Math.PI * 2); } c.stroke();
    const hx = x + Math.cos(ang) * r * 1.9, hy = ay + Math.sin(ang) * r * 1.9; A.seg(c, [[x, ay], [hx, hy]], K.INK, 5); A.seg(c, [[x, ay], [hx, hy]], '#aebacb', 3);
    K.disc(c, hx, hy, Math.max(2.6, r * 0.38), '#e5484d', K.EDGE, 1.2); K.disc(c, x, ay, Math.max(2.2, r * 0.3), '#aebacb', K.EDGE, 1.1); };
  const flab = (c, E, s, sub, x, y, o = {}) => { const K = E.K, fs = E.nar ? 14 : 16, ss = E.nar ? 12 : 13; c.font = `700 ${fs}px "Hanken Grotesk",system-ui`; const w1 = c.measureText(s).width; c.font = `700 ${ss}px "Hanken Grotesk",system-ui`; const w = w1 + 1 + c.measureText(sub).width, x0 = o.a === 'right' ? x - w : o.a === 'center' ? x - w / 2 : x; K.txt(c, E, s, x0, y, { s: fs, c: o.c }); K.txt(c, E, sub, x0 + w1 + 1, y + fs * 0.32, { s: ss, c: o.c }); return w; };
  Potd.add({
    id: 'sph3u-04-brick-faces', course: 'SPH3U', ch: 4, diff: 3, title: 'Wide face or narrow face',
    q: 'Which way has more kinetic friction?', lede: 'The same brick is pulled at a steady speed across the same floor, once on its wide face and once on its narrow face.',
    picks: [{ a: 'W', label: 'Wide face' }, { a: 'N', label: 'Narrow face' }, { a: 'S', label: 'The same' }], right: 'S',
    ok: 'Right! The friction is the same.', no: 'Not quite. The friction is the same.',
    mis: 'More contact area doesn’t mean more friction.', why: 'Friction depends on the surfaces and the normal force. The brick’s weight, and so the normal force, is the same either way.',
    aria: 'Two wooden floors, one above the other. On the top floor a brick lies on its wide face; on the bottom floor the same brick stands on its narrow face. Each is tied through a spring scale to a winch on the right.',
    view: { x: [-0.25, 3.35], y: [-0.4, 2.55] }, T: 2.5, rate: 0.6, hold: 1.4, note: '',
    still(c, E) { const K = E.K, { W, X, Y } = E; K.lab(c, E); for (const L of LANES) K.bench(c, E, Y(L.y), { a: -4, b: W + 4, legs: false }); },
    frame(c, E, S) {
      const K = E.K, { X, Y, k, nar, W } = E, go = S.st !== 'ask', t = S.t, x = XB + V * t, o = { a: 'center', s: nar ? 13 : 15 };
      for (const L of LANES) { const h = L.h, d = L.d, gy = Y(L.y), l = X(x), r = X(x + BW), top = Y(L.y + h), sy = Y(L.y + 0.1), wx = X(WX), ff = MU * M * G;
        /* string from the box to the winch drum, with the scale near the box */
        const s0 = r + d * 0.6 * k + 0.1 * k, s1 = s0 + 0.42 * k, dx0 = wx - 0.09 * k * 0.97, dy0 = Y(L.y + 0.28) + 0.09 * k * 0.25;
        for (const [q, w] of [[K.INK, 3.4], ['#e9d8b4', 1.8]]) K.line(c, [[s1 - 2, sy], [dx0, dy0]], q, w);
        winch(c, K, wx, gy, k, -V * t / 0.09 * 0.6 - 0.9);
        /* the brick, then its string tied to an eye in the middle of its right end (the end face is nearest the winch, so the string sits on it, not behind it) */
        brick(c, K, l, gy, r - l, gy - top, d * k);
        const ex = r + d * k * 0.3, ey = sy - d * k * 0.21;
        for (const [q, w] of [[K.INK, 3.4], ['#e9d8b4', 1.8]]) K.line(c, [[ex, ey], [s0 + 2, sy]], q, w);
        K.disc(c, ex, ey, nar ? 2.2 : 2.8, '#aebacb', K.INK, 1.1);
        PotdArt.springScale(c, s1, sy, s0, sy, { v: go ? 0.62 : 0 });
        K.txt(c, E, go ? ff.toFixed(1) + ' N' : '0 N', (s0 + s1) / 2, sy - (nar ? 15 : 18), Object.assign({ c: go ? '#ffd60a' : '#e9eef6' }, o));
        K.txt(c, E, L.name, (l + r) / 2, top - d * 0.42 * k - (nar ? 13 : 15), o);
        /* friction on the box, backward along the floor, its length set by its size */
        if (go) { c.globalAlpha = K.clamp(t / 0.3, 0, 1); const Lf = ff * (nar ? 6 : 8), y = gy - (nar ? 6 : 8); K.arrow(c, l - 3, y, l - 3 - Lf, y, OR); flab(c, E, 'F', 'f', l - 3 - Lf / 2, y - (nar ? 15 : 18), { a: 'center' }); c.globalAlpha = 1; } }
      K.txt(c, E, 'v = ' + (go ? V.toFixed(2) : '0.00') + ' m/s', W - 12, 10, { a: 'right', b: 'top' });
    },
  });
}
