/* sph3u-08-heavier-rope (puzzle of the day) */
/* SPH3U Ch 8: a wave goes from a light rope onto a heavier rope (four times the mass per metre, same tension, so half the speed).
   f = 1.0 Hz from the driver. Light rope v1 = 1.2 m/s, λ1 = 1.2 m; heavy rope v2 = 0.6 m/s, λ2 = 0.6 m; the join is at 2.4 m.
   Each bit of rope is shaken by the bit before it, so the frequency is the same on both. At the join part of the wave reflects:
   r = (1 − 2)/(1 + 2) = −1/3 (inverted) and the transmitted wave has 2/3 of the amplitude (impedance ratio 2). The rope stays joined: 1 + r = 2/3.
   The reflected wave would reach the driver at 4.0 s, so the puzzle stops at 4.0 s. */
{
  const A = 0.3, F = 1, V1 = 1.2, V2 = 0.6, J = 2.4, RR = -1 / 3, TR = 2 / 3, XA = 1.2, XB = 3.0, TT = 4.0;
  const inc = (x, t) => (x < V1 * t ? A * Math.sin(2 * Math.PI * F * (t - x / V1)) : 0);
  const y = (x, t) => (x <= J ? inc(x, t) + RR * inc(2 * J - x, t) : (x - J < V2 * (t - J / V1) ? TR * A * Math.sin(2 * Math.PI * F * (t - J / V1 - (x - J) / V2)) : 0));
  const lastTop = (x, t) => { for (let s = t; s > t - 0.25 && s > 0; s -= 0.01) { const a = y(x, s), b = y(x, s - 0.01), q = y(x, s + 0.01); if (a > 0.05 && a >= b && a >= q) return t - s; } return 9; };
  /* a lab wave driver on a stand rod (drawn like the demos' lab gear: flat fills, a dark band, a light strip): a grey housing with vents and a lamp,
     and a steel arm that moves up and down in a slot and clamps the end of the rope at x = 0. lo = how far the housing reaches below the rope */
  const AR = window.PotdArt;
  const driver = (c, E, y0, dy, a, lo = a) => { const { X, Y, nar } = E, k = nar ? 0.8 : 1, l = X(-0.55), r = X(-0.13), t = Y(y0 + a + 0.16), b = Y(y0 - lo - 0.16), py = Y(y0 + dy), m = l + (r - l) * 0.42, x0 = X(0);
    AR.seg(c, [[m, b], [m, E.H + 4]], AR.INK, 8 * k, 'butt'); AR.seg(c, [[m, b], [m, E.H + 4]], '#8b9ab3', 5 * k, 'butt'); AR.seg(c, [[m - 1.3 * k, b], [m - 1.3 * k, E.H + 4]], '#d6dfec', 1.1, 'butt');
    AR.rbox(c, m - 8 * k, b - 1, 16 * k, 10 * k, 2, '#39465d', '#c3cfe2', 1.2); AR.disc(c, m + 10 * k, b + 4 * k, 2.6 * k, '#566a88', '#c3cfe2', 1);
    AR.rbox(c, l, t, r - l, b - t, 5 * k, '#3c4a63'); c.save(); AR.rbox(c, l, t, r - l, b - t, 5 * k); c.clip(); c.fillStyle = '#2c374b'; c.fillRect(l, b - (b - t) * 0.2, r - l, b - t); c.fillStyle = '#5b6c88'; c.fillRect(l + 3, t + 2, r - l - 6, 2.2 * k); c.restore();
    AR.rbox(c, l, t, r - l, b - t, 5 * k, null, '#dfe6f2', 1.6);
    for (let i = 0; i < 4; i++) AR.seg(c, [[l + 7 * k, t + (b - t) * (0.3 + i * 0.1)], [l + (r - l) * 0.45, t + (b - t) * (0.3 + i * 0.1)]], '#1b2436', 1.8 * k);
    AR.disc(c, l + 8 * k, t + 9 * k, 2.6 * k, '#3ddc84', AR.INK, 1); AR.disc(c, l + (r - l) * 0.3, b - (b - t) * 0.1 - 6 * k, 4.2 * k, '#1c2535', '#c3cfe2', 1.1); AR.seg(c, [[l + (r - l) * 0.3, b - (b - t) * 0.1 - 6 * k], [l + (r - l) * 0.3 + 2.6 * k, b - (b - t) * 0.1 - 8.4 * k]], '#fff', 1.4);
    AR.rbox(c, r - 11 * k, t + 7 * k, 6 * k, b - t - 14 * k, 2.5 * k, '#0b1220');
    AR.seg(c, [[r - 8 * k, py], [x0 - 3 * k, py]], AR.INK, 6.6 * k, 'butt'); AR.seg(c, [[r - 8 * k, py], [x0 - 3 * k, py]], '#aebacb', 4.2 * k, 'butt'); AR.seg(c, [[r - 8 * k, py - 1.1 * k], [x0 - 3 * k, py - 1.1 * k]], '#eef3fa', 1, 'butt');
    AR.rbox(c, x0 - 8 * k, py - 6.5 * k, 10 * k, 13 * k, 2, '#2c3950', '#dfe6f2', 1.3); AR.seg(c, [[x0 - 6 * k, py - 1.5 * k], [x0, py - 1.5 * k]], '#4a5d7e', 1.2); AR.disc(c, x0 - 3 * k, py - 8.5 * k, 2.4 * k, '#aebacb', AR.INK, 1); };
  /* the demos' braided rope with red tape (things.js), from x = 0 to the right edge; f(x) is the height in metres */
  const rope = (c, E, f) => AR.rope(c, px => E.Y(f((px - E.X(0)) / E.k)), E.X(0), E.X(E.xr) + 6);
  /* the heavy rope: the same braid as the demos' rope, drawn thicker and darker, from px a to b; f(px) is its height in px */
  const thick = (c, f, a, b, w) => { const q = []; for (let p = a; p < b; p += 1.5) q.push([p, f(p)]); q.push([b, f(b)]);
    const T = q.map((p, i) => { const u = q[Math.min(q.length - 1, i + 1)], v = q[Math.max(0, i - 1)], l = Math.hypot(u[0] - v[0], u[1] - v[1]) || 1; return [(u[0] - v[0]) / l, (u[1] - v[1]) / l]; });
    AR.seg(c, q, AR.INK, w + 3, 'butt'); AR.seg(c, q, '#b9874f', w, 'butt'); AR.seg(c, q.map(([u, v], i) => [u + T[i][1] * w * 0.24, v - T[i][0] * w * 0.24]), '#d8ad74', w * 0.2, 'butt');
    const h = w * 0.42; c.strokeStyle = '#7a5530'; c.lineWidth = 1.6; c.lineCap = 'butt'; c.beginPath();
    for (let i = 1, run = 0, next = 6; i < q.length - 2; i++) { run += Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]); if (run < next) continue; next += w * 1.05; const [x, yy] = q[i], [tx, ty] = T[i], nx = ty, ny = -tx; c.moveTo(x - h * tx + h * nx, yy - h * ty + h * ny); c.lineTo(x + h * tx - h * nx, yy + h * ty - h * ny); } c.stroke(); };
  Potd.add({
    id: 'sph3u-08-heavier-rope', course: 'SPH3U', ch: 8, diff: 5, title: 'A wave onto a heavier rope',
    q: 'As the wave passes onto the heavier rope, what stays the same?', lede: 'A light rope is tied to a heavier rope, and a driver sends a wave along from the left.',
    picks: [{ a: 'A', label: 'Frequency' }, { a: 'B', label: 'Wavelength' }, { a: 'C', label: 'Speed' }], right: 'A',
    ok: 'Right! The frequency stays the same.', no: 'Not quite. The frequency stays the same.',
    mis: 'A new medium changes speed and λ, not frequency.', why: 'Each bit of rope is shaken by the bit before it, so the heavy rope moves up and down just as often. It is slower, so λ is shorter.',
    aria: 'A driver on the left holds a light rope that is tied to a thicker, heavier rope on the right. A yellow dot marks the light rope and a cyan dot marks the heavy rope.',
    view: { x: [-0.7, 4.5], y: [-1.7, 1.7], nar: { x: [-0.58, 3.6], y: [-1.6, 1.55] } }, T: TT, rate: 0.6, hold: 1.4, note: '',
    setup(E) { E.xr = E.nar ? 3.6 : 4.5; },
    still(c, E) { E.K.lab(c, E); },
    frame(c, E, S) {
      const K = E.K, { X, Y, P, nar } = E, t = S.t, fs = nar ? 13 : 15, rd = nar ? 6.5 : 8;
      const fy = px => Y(y((px - X(0)) / E.k, t)), jx = X(J);
      thick(c, fy, jx, X(E.xr) + 6, nar ? 12 : 15); AR.rope(c, fy, X(0), jx);
      /* the knot where the two ropes are tied */
      const jy = fy(jx); AR.disc(c, jx, jy, nar ? 6 : 7, '#8a6436', AR.INK, 1.4); AR.seg(c, [[jx - 3, jy - 3], [jx + 3, jy + 3]], '#c99a62', 1.6); AR.seg(c, [[jx - 3, jy + 3], [jx + 3, jy - 3]], '#c99a62', 1.6);
      driver(c, E, 0, y(0.0001, t), A);
      K.txt(c, E, 'Light rope', X(1.2), Y(-A - 0.32), { a: 'center', s: fs, w: 600, c: '#b9c6da' }); K.txt(c, E, 'Heavy rope', X(nar ? 3.0 : 3.3), Y(-A - 0.32), { a: 'center', s: fs, w: 600, c: '#b9c6da' });
      /* the two marked bits; a ring each time one reaches its top */
      [[XA, '#ffd60a'], [XB, '#22b8f0']].forEach(([x, col]) => { const [px, py] = P([x, y(x, t)]); if (S.st === 'play') { const e = lastTop(x, t); if (e < 0.2) { c.globalAlpha = 1 - e / 0.2; K.disc(c, px, py, rd + 3 + e * 50, null, col, 2); c.globalAlpha = 1; } } K.disc(c, px, py, rd, col, K.INK, 1.5); });
      if (S.after >= 0) { c.globalAlpha = K.clamp(S.after * 2, 0, 1);
        [[1.2, 'λ = 1.2 m'], [nar ? 3.0 : 3.3, 'λ = 0.6 m']].forEach(([x, s0]) => { K.txt(c, E, 'f = 1.0 Hz', X(x), Y(A + 0.62), { a: 'center', s: fs, c: '#ffe680' }); K.txt(c, E, s0, X(x), Y(A + 0.34), { a: 'center', s: fs }); });
        c.globalAlpha = 1; }
      K.txt(c, E, 't = ' + t.toFixed(2) + ' s', E.W - 12, 10, { a: 'right', b: 'top' });
    },
  });
}
