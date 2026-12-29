/* sph3u-05-double-speed (puzzle of the day) */
/* SPH3U Ch 5: two identical 1000 kg cars brake with the same 5000 N force (a = 5.0 m/s²) from 10 m/s and from 20 m/s.
   Ek = ½mv²: 50 kJ and 200 kJ, four times as much. The brakes take it all away: W = FΔd, so the stopping distances are 10 m and 40 m (in 2.0 s and 4.0 s). */
{
  const K = Potd.kit, A = 5, VY = 10, VC = 20, YC = 12, ROW = [24.5, 19.5];
  /* words with a subscript, like E with k: centred on x (o.a 'left' or 'right' to align), never smaller than 12 px */
  const sub = (c, E, m, s, x, y, o = {}) => { const fs = o.s || (E.nar ? 13 : 15), f2 = Math.max(12, Math.round(fs * 0.8)), wd = (z, q) => (c.font = `800 ${z}px "Hanken Grotesk",system-ui`, c.measureText(q).width), w1 = wd(fs, m), w2 = s ? wd(f2, s) + 1 : 0, l = o.a === 'left' ? x : o.a === 'right' ? x - w1 - w2 : x - (w1 + w2) / 2; K.txt(c, E, m, l, y, { s: fs, w: 800, c: o.c }); if (s) K.txt(c, E, s, l + w1 + 1, y + fs * 0.34, { s: f2, w: 800, c: o.c }); return w1 + w2; };
  const pos = (v, t) => { const ts = v / A; t = Math.min(t, ts); return v * t - A * t * t / 2; };
  /* the motion-graphs demo's car (PotdArt sedan), L px long, middle of its wheels' road line at (x, y); the wheels turn as it rolls */
  const car = (c, x, y, L, col, d, brake) => PotdArt.car(c, x, y, L, { kind: 'sedan', col, brake, roll: d / (6.8 * L / 73) });
  /* a painted concrete slab or pier: flat fill, a darker band, a light strip, a dark outline */
  const slab = (c, l, t, w, h, col, v) => { const A = PotdArt; c.fillStyle = col; c.fillRect(l, t, w, h); c.fillStyle = A.shade(col, -0.25); if (v) c.fillRect(l + w * 0.64, t, w * 0.36, h); else c.fillRect(l, t + h * 0.6, w, h * 0.4); c.fillStyle = A.shade(col, 0.3); if (v) c.fillRect(l + 2, t, Math.max(1.5, w * 0.12), h); else c.fillRect(l, t + 1.5, w, Math.max(1.5, h * 0.14)); c.strokeStyle = '#0a101d'; c.lineWidth = 1.2; c.strokeRect(l, t, w, h); };
  Potd.add({
    id: 'sph3u-05-double-speed', course: 'SPH3U', ch: 5, diff: 2, title: 'Twice the speed',
    q: 'How does the blue car’s kinetic energy compare?', lede: 'Two identical cars hit the brakes at the same line, with the same braking force. The blue car goes twice as fast.',
    picks: [{ a: '2', label: 'Twice as much' }, { a: '4', label: 'Four times' }, { a: '1', label: 'The same' }], right: '4',
    ok: 'Right! Twice the speed gives four times the Ek.', no: 'Not quite. Twice the speed gives four times the Ek.',
    mis: 'Ek grows with the square of the speed.', why: 'Ek = ½mv², so doubling v gives four times the Ek. The same brakes need four times the distance to take it away.',
    aria: 'At night by the Ottawa River, a yellow car drives on the riverside road at 10 m/s and a blue car drives on the bridge above at 20 m/s. Each car’s front is at a dashed brake line. Marks every 10 m run along both roads.',
    view: { x: [-7, 49], y: [-5, 31.4] }, T: VC / A + 0.05, rate: 0.7, hold: 1.6, note: 'Same braking force',
    still(c, E) {
      const { W, nar, k, X, Y } = E, gy = Y(0);
      K.night(c, E, { fb: Y(7), river: gy, moon: [W * 0.93, Y(19.6)], clouds: [[0.34, Y(16.2), nar ? 0.3 : 0.45, 1, 1]] });
      /* the bridge: piers, deck and railing */
      for (const x of [-1.5, 19, 39.5]) { slab(c, X(x) - 1.3 * k, Y(YC - 1.2), 2.6 * k, gy - Y(YC - 1.2), '#56627a', true); slab(c, X(x) - 1.8 * k, Y(YC - 0.2), 3.6 * k, 1.0 * k, '#4b566c'); }
      slab(c, X(-8), Y(YC), 60 * k, 1.4 * k, '#6e7c94'); c.fillStyle = '#2f3542'; c.fillRect(X(-8), Y(YC) - 2.5, 60 * k, 2.5); /* the railing is drawn in frame(), in front of the car on the deck */
      K.lawn(c, E, gy); K.box(c, 0, gy + 1, W, (nar ? 8 : 11), '#3a4150', K.INK, 1);
      for (let x = -6; x < 50; x += 4) K.line(c, [[X(x), gy + (nar ? 5 : 6.5)], [X(x + 2), gy + (nar ? 5 : 6.5)]], 'rgba(255,255,255,.5)', 1.4);
      /* the brake line and the 10 m labels */
      K.line(c, [[X(0), Y(ROW[0] + 2.2)], [X(0), gy + 12]], 'rgba(255,255,255,.75)', 1.8, [6, 5]);
      for (let d = 10; d <= 40; d += 10) K.txt(c, E, d + ' m', X(d), gy + (nar ? 24 : 30), { a: 'center' });
      K.txt(c, E, 'Brakes', X(0), gy + (nar ? 24 : 30), { a: 'center', c: '#ffd60a' });
    },
    frame(c, E, S) {
      const { X, Y, nar, k, W } = E, go = S.st !== 'ask', t = S.t, s = k * 4.6 / 46, gy = Y(0);
      /* faint lines every 10 m once they brake (left out before, so the speed labels stay clear) */
      if (go) for (let d = 10; d <= 40; d += 10) K.line(c, [[X(d), Y(ROW[0] + 2.2)], [X(d), gy + 12]], 'rgba(255,255,255,.28)', 1.2, [4, 6]);
      for (const [v, y, col] of [[VY, 0, '#ffd60a'], [VC, YC, '#22b8f0']]) {
        const x = go ? pos(v, t) : 0, py = y ? Y(y) : gy + (nar ? 7 : 9);
        if (go && x > 4.7) K.line(c, [[X(0), py - 1], [X(x) - 4.6 * k * (nar ? 1.35 : 1) + 2, py - 1]], 'rgba(10,16,29,.75)', nar ? 2.4 : 3);
        const cl = 4.6 * k * (nar ? 1.35 : 1); car(c, X(x) - cl / 2, py, cl, col, X(x) - X(0), go && t < v / A); /* on a phone the car is drawn a little larger than to scale, its front still at x */
        if (y) { /* the bridge's near railing, in front of the car on the deck */
          for (let q = -6; q < 50; q += 2.5) K.line(c, [[X(q), Y(YC)], [X(q), Y(YC + 1.3)]], '#8fa2c2', 1.4); K.line(c, [[X(-8), Y(YC + 0.65)], [X(52), Y(YC + 0.65)]], 'rgba(143,162,194,.6)', 1); K.line(c, [[X(-8), Y(YC + 1.3)], [X(52), Y(YC + 1.3)]], '#b4c2d8', 2.2); }
        if (!go) { const L = v * k * 0.45, x0 = X(0.4); K.arrow(c, x0 + 3, py - 0.75 * k, x0 + 3 + L, py - 0.75 * k, '#3ddc84', nar ? 2.5 : 3); K.txt(c, E, v + ' m/s', x0 + L + 9, py - 0.75 * k, {}); }
      }
      /* once both have stopped: each car's Ek as blocks of 50 kJ, one block for every 10 m of braking */
      if (S.after >= 0) { const a = K.clamp(S.after * 1.6, 0, 1); c.globalAlpha = a;
        sub(c, E, 'E', 'k', X(-1.2), Y(ROW[0]), { a: 'right' }); sub(c, E, 'E', 'k', X(-1.2), Y(ROW[1]), { a: 'right' });
        for (const [n, y, col, lab] of [[4, ROW[0], '#22b8f0', '200 kJ'], [1, ROW[1], '#ffd60a', '50 kJ']]) { for (let i = 0; i < n; i++) K.box(c, X(10 * i) + 1, Y(y) - (nar ? 7 : 9), 10 * k - 2, nar ? 14 : 18, col, K.INK, 1.2); K.txt(c, E, lab, X(10 * n) + 8, Y(y), {}); }
        c.globalAlpha = 1; }
      K.txt(c, E, 't = ' + Math.min(t, VC / A).toFixed(2) + ' s', W - 12, 10, { a: 'right', b: 'top' });
    },
    hit() { return null; },
  });
}
