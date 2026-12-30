/* sph3u-05-carry-box (puzzle of the day) */
/* SPH3U Ch 5: an overhead crane carries a 2.0 kg box across the lab at a steady 0.80 m/s and a steady height.
   The cable pulls up with F = mg = 19.6 N; the box moves 3.2 m sideways in 4.0 s. The force is at 90° to the motion, so W = FΔd cos 90° = 0 J. (1 m is drawn as 2.6 picture units.) */
{
  const K = Potd.kit, V = 0.8, U = 2.6, T = 4, X0 = 1.6, YB = 3.6, BW = 1.6, BH = 1.4;
  /* words with a subscript, like E with k: centred on x (o.a 'left' or 'right' to align), never smaller than 12 px */
  const sub = (c, E, m, s, x, y, o = {}) => { const fs = o.s || (E.nar ? 13 : 15), f2 = Math.max(12, Math.round(fs * 0.8)), wd = (z, q) => (c.font = `800 ${z}px "Hanken Grotesk",system-ui`, c.measureText(q).width), w1 = wd(fs, m), w2 = s ? wd(f2, s) + 1 : 0, l = o.a === 'left' ? x : o.a === 'right' ? x - w1 - w2 : x - (w1 + w2) / 2; K.txt(c, E, m, l, y, { s: fs, w: 800, c: o.c }); if (s) K.txt(c, E, s, l + w1 + 1, y + fs * 0.34, { s: f2, w: 800, c: o.c }); return w1 + w2; };
  /* a painted steel bar, as the demos draw stands: flat fill, a darker band, a light strip, a light outline */
  const bar = (c, l, t, w, h, col = '#4b5f80') => { const A = PotdArt, v = h > w; A.rbox(c, l, t, w, h, 1.5, col, null); c.fillStyle = A.shade(col, -0.3); if (v) c.fillRect(l + w * 0.62, t + 1, w * 0.38 - 1, h - 2); else c.fillRect(l + 1, t + h * 0.62, w - 2, h * 0.38 - 1); c.fillStyle = A.shade(col, 0.4); if (v) c.fillRect(l + 1.5, t + 2, Math.max(1.2, w * 0.16), h - 4); else c.fillRect(l + 2, t + 1.5, w - 4, Math.max(1.2, h * 0.16)); A.rbox(c, l, t, w, h, 1.5, null, '#dfe6f2', 1.3); };
  Potd.add({
    id: 'sph3u-05-carry-box', course: 'SPH3U', ch: 5, diff: 3, title: 'Carrying a box across',
    q: 'How much work does the cable do on the box?', lede: 'An overhead crane carries a box across the lab at a steady speed and a steady height.',
    picks: [{ a: 'Z', label: 'Zero' }, { a: 'P', label: 'Positive' }, { a: 'N', label: 'Negative' }], right: 'Z',
    ok: 'Right! The cable does no work on the box.', no: 'Not quite. The cable does no work on the box.',
    mis: 'A force at 90° to the motion does no work.', why: 'The cable pulls straight up, but the box only moves sideways, so W = FΔd cos 90° = 0.',
    aria: 'In a lab, a trolley on an overhead rail holds a box on a cable. An orange force arrow from the box points up and a green velocity arrow points right, at a right angle to it.',
    view: { x: [0, 16], y: [0, 10.4] }, T: T + 0.05, rate: 1, slow: '', hold: 1.4,
    still(c, E) {
      const { k, X, Y } = E;
      K.lab(c, E); K.bench(c, E, Y(1), { legs: false });
      /* the gantry: two posts on bolted feet, knee braces, and an I-beam rail */
      for (const x of [0.6, 15.05]) { bar(c, X(x), Y(8.3), 0.35 * k, Y(1) - Y(8.3), '#3a4b68'); PotdArt.rbox(c, X(x - 0.35), Y(1) - 0.22 * k, 1.05 * k, 0.22 * k, 2, '#46556e', '#a9b8ce', 1.2); for (const q of [-0.18, 0.53]) K.disc(c, X(x + q), Y(1) - 0.11 * k, Math.max(1.3, 0.05 * k), '#c3cfe2'); }
      for (const [a, b] of [[[0.95, 7.4], [1.75, 8.3]], [[15.05, 7.4], [14.25, 8.3]]]) { PotdArt.seg(c, [E.P(a), E.P(b)], '#dfe6f2', 0.2 * k + 2.6); PotdArt.seg(c, [E.P(a), E.P(b)], '#3a4b68', 0.2 * k); }
      bar(c, X(0.4), Y(8.57), 15.2 * k, 0.2 * k, '#3a4b68'); bar(c, X(0.4), Y(8.65), 15.2 * k, 0.1 * k); bar(c, X(0.4), Y(8.4), 15.2 * k, 0.1 * k);
      for (let x = 1.4; x < 15; x += 1.2) K.disc(c, X(x), Y(8.6), Math.max(1, 0.035 * k), '#c3cfe2');
      K.line(c, [[X(1.2), Y(YB)], [X(14.8), Y(YB)]], 'rgba(255,255,255,.4)', 1.4, [6, 6]);
    },
    frame(c, E, S) {
      const { X, Y, nar, k, W } = E, go = S.st !== 'ask', t = S.t, x = X0 + V * U * Math.min(t, T);
      const one = (x, a) => { c.save(); c.globalAlpha = a; const cx = X(x + BW / 2), top = Y(YB + BH), ty = Y(8.3);
        const hy = top - 0.75 * k, sl = [[X(x + 0.3), top + 1], [cx, hy + 4], [X(x + BW - 0.3), top + 1]];
        for (const [q, w] of [[K.INK, 3.6], ['#cfd8e6', 1.8]]) { K.line(c, [[cx, ty + 10], [cx, hy - 6]], q, w + 0.4); K.line(c, sl, q, w); }
        /* the hook block: a steel sheave block and a hook through the sling's ring */
        PotdArt.rbox(c, cx - 0.26 * k, hy - 0.46 * k, 0.52 * k, 0.36 * k, 3, '#e6a23c', K.INK, 1.3); c.fillStyle = '#b9802a'; c.fillRect(cx - 0.22 * k + 1, hy - 0.2 * k, 0.44 * k - 2, 0.08 * k); K.disc(c, cx, hy - 0.26 * k, Math.max(1.6, 0.06 * k), '#2c3950', '#dfe6f2', 1);
        PotdArt.seg(c, [[cx, hy - 0.1 * k], [cx, hy]], '#aebacb', 3); for (const [q, w] of [[K.INK, 4.2], ['#aebacb', 2.2]]) { c.strokeStyle = q; c.lineWidth = w; c.beginPath(); c.arc(cx, hy + 4, 4, 0, Math.PI * 2); c.stroke(); }
        if (a === 1) { const tw = 0.95 * k, th = 0.42 * k; for (const d of [-0.28, 0.28]) PotdArt.wheel(c, cx + d * k, ty + 0.02 * k, 0.12 * k + 2, (X(x) - X(X0)) / (0.12 * k + 2)); PotdArt.rbox(c, cx - tw / 2, ty + 0.06 * k, tw, th, 3, '#5d7196', K.EDGE, 1.5); c.fillStyle = '#46597a'; c.fillRect(cx - tw / 2 + 1.5, ty + 0.06 * k + th * 0.6, tw - 3, th * 0.32); c.fillStyle = '#8ea3c4'; c.fillRect(cx - tw / 2 + 3, ty + 0.06 * k + 2, tw - 6, 1.6); K.disc(c, cx, ty + 0.06 * k + th * 0.45, Math.max(2, 0.07 * k), '#24344f', K.EDGE, 1.1); }
        PotdArt.block(c, cx, Y(YB), BW * k, BH * k, { col: '#ffd60a', label: '2.0 kg', ls: nar ? 12 : 14 }); c.restore(); };
      if (go) for (let s = 1; s < Math.min(t, T) - 0.8; s += 1) one(X0 + V * U * s, 0.3);
      one(x, 1);
      /* the force and the velocity from the box's top right corner, with a right-angle mark */
      const ax = X(x + BW) + 6, ay = Y(YB + BH) - 6, L = nar ? 40 : 56, q = nar ? 7 : 9;
      K.line(c, [[ax + q, ay], [ax + q, ay - q], [ax, ay - q]], 'rgba(255,255,255,.75)', 1.4);
      K.arrow(c, ax, ay, ax, ay - L, '#ff9f43', nar ? 2.6 : 3); K.arrow(c, ax, ay, ax + L, ay, '#3ddc84', nar ? 2.6 : 3);
      sub(c, E, 'F', '', ax + 12, ay - L + 4, { a: 'left' }); sub(c, E, 'v', '', ax + L + 6, ay, { a: 'left' });
      /* how far it has gone, and the work so far */
      const d = V * Math.min(t, T);
      K.txt(c, E, 'Δd = ' + d.toFixed(1) + ' m', W - 12, 10, { a: 'right', b: 'top' });
      if (go) K.txt(c, E, 'W = 0 J', W - 12, nar ? 30 : 34, { a: 'right', b: 'top', c: '#ff9f43' });
    },
    note: '',
  });
}
