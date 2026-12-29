/* sph3u-05-lift-slow-fast (puzzle of the day) */
/* SPH3U Ch 5: two motors lift identical 2.0 kg boxes onto a shelf 1.5 m up, one in 1.0 s and one in 4.0 s. Each starts and ends at rest.
   W = mgΔh = 2.0(9.81)(1.5) = 29.4 J for both. Power differs: P = W / Δt = 29 W and 7.4 W. (1.5 m is drawn as 5.6 picture units.) */
{
  const K = Potd.kit, M = 2, G = 9.81, DH = 1.5, U = 5.6 / DH, TF = 1, TS = 4, W0 = M * G * DH, Y0 = 1.25, XA = 2.9, XB = 7.3, BW = 2.0;
  /* words with a subscript, like E with k: centred on x (o.a 'left' or 'right' to align), never smaller than 12 px */
  const sub = (c, E, m, s, x, y, o = {}) => { const fs = o.s || (E.nar ? 13 : 15), f2 = Math.max(12, Math.round(fs * 0.8)), wd = (z, q) => (c.font = `800 ${z}px "Hanken Grotesk",system-ui`, c.measureText(q).width), w1 = wd(fs, m), w2 = s ? wd(f2, s) + 1 : 0, l = o.a === 'left' ? x : o.a === 'right' ? x - w1 - w2 : x - (w1 + w2) / 2; K.txt(c, E, m, l, y, { s: fs, w: 800, c: o.c }); if (s) K.txt(c, E, s, l + w1 + 1, y + fs * 0.34, { s: f2, w: 800, c: o.c }); return w1 + w2; };
  /* a painted steel bar, as the demos draw stands: flat fill, a darker band, a light strip, a light outline */
  const bar = (c, l, t, w, h, col = '#4b5f80') => { const A = PotdArt, v = h > w; A.rbox(c, l, t, w, h, 1.5, col, null); c.fillStyle = A.shade(col, -0.3); if (v) c.fillRect(l + w * 0.62, t + 1, w * 0.38 - 1, h - 2); else c.fillRect(l + 1, t + h * 0.62, w - 2, h * 0.38 - 1); c.fillStyle = A.shade(col, 0.4); if (v) c.fillRect(l + 1.5, t + 2, Math.max(1.2, w * 0.16), h - 4); else c.fillRect(l + 2, t + 1.5, w - 4, Math.max(1.2, h * 0.16)); A.rbox(c, l, t, w, h, 1.5, null, '#dfe6f2', 1.3); };
  /* an electric motor: a finned housing with an end cap, beside the drum it turns */
  const motor = (c, K, x, y, w, h) => { const A = PotdArt; A.rbox(c, x - w, y - h / 2, w, h, h * 0.3, '#3a4b68', null); c.fillStyle = '#2c3950'; c.fillRect(x - w + 2, y + h * 0.12, w - 4, h * 0.34); c.fillStyle = '#5d7196'; c.fillRect(x - w + 3, y - h / 2 + 2, w - 6, Math.max(1.4, h * 0.12));
    c.strokeStyle = '#1b2436'; c.lineWidth = 1; c.beginPath(); for (let q = x - w + 5; q < x - 4; q += 3.5) { c.moveTo(q, y - h * 0.32); c.lineTo(q, y + h * 0.32); } c.stroke(); A.rbox(c, x - w, y - h / 2, w, h, h * 0.3, null, K.EDGE, 1.3); A.rbox(c, x - w - 3, y - h * 0.3, 4, h * 0.6, 1.5, '#5d7196', K.EDGE, 1); K.disc(c, x - w * 0.55, y - h / 2 - 1, 2, '#e5484d'); };
  const ease = q => { q = K.clamp(q, 0, 1); return q * q * (3 - 2 * q); }, lift = (t, T) => DH * ease(t / T);
  Potd.add({
    id: 'sph3u-05-lift-slow-fast', course: 'SPH3U', ch: 5, diff: 2, title: 'Lifting fast or slow',
    q: 'Which lift does more work on its box?', lede: 'Two motors lift identical 2.0 kg boxes onto a shelf 1.5 m up. One takes 1.0 s and the other takes 4.0 s.',
    picks: [{ a: 'F', label: 'Fast lift', dot: '#ffd60a' }, { a: 'S', label: 'Same work' }, { a: 'L', label: 'Slow lift', dot: '#22b8f0' }], right: 'S',
    ok: 'Right! Both do 29 J of work.', no: 'Not quite. Both do 29 J of work.',
    mis: 'Work doesn’t depend on how fast you do it.', why: 'W = FΔd is the same force over the same 1.5 m. Doing it faster only takes more power.',
    aria: 'In a lab, two motors hang from a frame over a bench. Each holds a rope tied to a 2.0 kg box, the yellow box on the left and the blue box on the right. A short shelf sits 1.5 m up beside each box. A bar chart for the work done is empty.',
    view: { x: [0, 16], y: [0, 10.4] }, T: TS + 0.05, rate: 1, slow: '', note: '', hold: 1.4,
    still(c, E) {
      const { W, H, nar, k, X, Y } = E;
      K.lab(c, E); K.bench(c, E, Y(Y0), { legs: false });
      for (const x of [0.8, 10.0]) { bar(c, X(x), Y(9.4), 0.35 * k, Y(Y0) - Y(9.4), '#3a4b68'); PotdArt.rbox(c, X(x - 0.35), Y(Y0) - 0.22 * k, 1.05 * k, 0.22 * k, 2, '#46556e', '#a9b8ce', 1.2); }
      bar(c, X(0.6), Y(9.7), 10 * k, 0.35 * k); for (let x = 1.2; x < 10.5; x += 1.1) K.disc(c, X(x), Y(9.525), Math.max(1, 0.04 * k), '#c3cfe2');
      /* the shelves and the 1.5 m line */
      /* each shelf: a wooden board on a steel stand bolted to the bench, with a corner bracket */
      for (const x of [XA, XB]) { const sy = Y(Y0 + DH * U), px = X(x + BW + 0.98); bar(c, px, sy + 0.25 * k, 0.18 * k, Y(Y0) - sy - 0.25 * k, '#3a4b68'); PotdArt.rbox(c, px - 0.3 * k, Y(Y0) - 0.15 * k, 0.78 * k, 0.15 * k, 1.5, '#46556e', '#a9b8ce', 1);
        PotdArt.poly(c, [[px, sy + 0.25 * k], [X(x + BW + 0.4), sy + 0.25 * k], [px, sy + 0.85 * k]], '#3a4b68', '#dfe6f2', 1.2);
        PotdArt.rbox(c, X(x + BW - 0.45), sy, 1.6 * k, 0.25 * k, 1.5, '#94693a', '#d6ae78', 1.2); c.fillStyle = '#bb8b52'; c.fillRect(X(x + BW - 0.45) + 1, sy + 1, 1.6 * k - 2, Math.max(1.4, 0.06 * k)); }
      K.line(c, [[X(0.3), Y(Y0 + DH * U)], [X(10.6), Y(Y0 + DH * U)]], 'rgba(255,255,255,.4)', 1.4, [6, 6]);
      K.txt(c, E, '1.5 m', X(2.02), Y(Y0 + DH * U * 0.5), { a: 'center' });
      K.line(c, [[X(2.02), Y(Y0 + DH * U * 0.5) - 12], [X(2.02), Y(Y0 + DH * U) + 4]], 'rgba(255,255,255,.55)', 1.4); K.line(c, [[X(2.02), Y(Y0 + DH * U * 0.5) + 12], [X(2.02), Y(Y0) - 4]], 'rgba(255,255,255,.55)', 1.4);
    },
    frame(c, E, S) {
      const { X, Y, nar, k, W } = E, go = S.st !== 'ask', t = S.t, hA = go ? lift(t, TF) : 0, hB = go ? lift(t, TS) : 0;
      /* the motors, ropes and boxes */
      for (const [x, h, col, T0] of [[XA, hA, '#ffd60a', TF], [XB, hB, '#22b8f0', TS]]) {
        const top = Y(Y0 + h * U + 1.4), mx = X(x + BW / 2), my = Y(8.95), turn = go ? h / DH * 9 : 0;
        const R = nar ? 10 : 14, rx = mx + R - 1; bar(c, mx - 3, Y(9.4), 6, my - Y(9.4) - R + 2, '#3a4b68'); motor(c, K, mx - R - 1, my, nar ? 20 : 28, nar ? 13 : 17); PotdArt.pulley(c, mx, my, R, turn);
        for (const [q, w] of [[K.INK, 3.6], ['#cfd8e6', 1.8]]) { K.line(c, [[rx, my], [rx, top - 6]], q, w + 0.3); K.line(c, [[X(x + 0.3), top + 1], [rx, top - 6], [X(x + BW - 0.3), top + 1]], q, w); } K.disc(c, rx, top - 6, 2.6, '#aebacb', K.INK, 1);
        PotdArt.block(c, X(x + BW / 2), top + 1.4 * k, BW * k, 1.4 * k, { col, label: '2.0 kg', ls: nar ? 12 : 14 });
        if (go && t >= T0) K.txt(c, E, T0.toFixed(1) + ' s', X(x) - 8, top + 0.7 * k, { a: 'right' });
      }
      /* the work bar chart */
      const bw = nar ? 24 : 30, gap = nar ? 16 : 22, x0 = X(13.4) - bw - gap / 2, yb = Y(2.1), hh = Y(2.1) - Y(nar ? 7.4 : 8.2);
      K.txt(c, E, 'Work done', X(13.4), Y(9.4), { a: 'center' });
      [[hA, '#ffd60a', TF], [hB, '#22b8f0', TS]].forEach(([h, col, T0], i) => { const x = x0 + i * (bw + gap), l = hh * h / DH, w = M * G * h;
        if (l > 0.6) K.box(c, x, yb - l, bw, l, col, K.INK, 1.2); K.txt(c, E, i ? 'Slow' : 'Fast', x + bw / 2, yb + (nar ? 12 : 14), { a: 'center', s: nar ? 12 : 14 });
        if (go) K.txt(c, E, Math.round(w) + ' J', x + bw / 2, yb - l - (nar ? 11 : 13), { a: 'center', s: nar ? 12 : 14 }); });
      K.line(c, [[x0 - 6, yb], [x0 + 2 * bw + gap + 6, yb]], K.EDGE, 1.6);
      K.txt(c, E, 't = ' + t.toFixed(2) + ' s', W - 12, 10, { a: 'right', b: 'top' });
    },
    hit(x, y, E) { const on = bx => x > E.X(bx) - 6 && x < E.X(bx + BW) + 6 && y > E.Y(Y0 + 1.4) - 6 && y < E.Y(Y0) + 6; return on(XA) ? 'F' : on(XB) ? 'L' : null; },
  });
}
