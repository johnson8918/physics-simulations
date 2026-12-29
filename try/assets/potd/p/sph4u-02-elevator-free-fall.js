/* sph4u-02-elevator-free-fall (puzzle of the day) */
/* SPH4U Ch 2: in an empty test elevator, a 10 kg box sits on a scale. The cable is cut and the car falls freely. What does the scale read?
   Numbers: F_g = 10 x 9.81 = 98.1 N. At rest the scale reads F_N = 98.1 N. In free fall a = 9.81 m/s^2 down for car, scale and box,
   so for the box F_g - F_N = m a gives 98.1 - F_N = 98.1 and F_N = 0: the scale reads 0 N. The car falls 4.9 m in 1.0 s (ticks every 0.2 s, spaced wider each time). */
{
  const OR = '#ff9f43', G = 9.81, M = 10, FG = M * G, CW = 2.0, CH = 2.7, FL = 3.3, Y0 = 2 * FL, T = 1.0, BR = Y0 + CH + 0.9;
  const flab = (c, E, s, sub, x, y, o = {}) => { const K = E.K, fs = E.nar ? 14 : 16, ss = E.nar ? 12 : 13; c.font = `700 ${fs}px "Hanken Grotesk",system-ui`; const w1 = c.measureText(s).width; c.font = `700 ${ss}px "Hanken Grotesk",system-ui`; const w = w1 + 1 + c.measureText(sub).width, x0 = o.a === 'right' ? x - w : o.a === 'center' ? x - w / 2 : x; K.txt(c, E, s, x0, y, { s: fs, c: o.c }); K.txt(c, E, sub, x0 + w1 + 1, y + fs * 0.32, { s: ss, c: o.c }); return w; };
  const ink = (c, s, x, y, fs) => { c.font = `800 ${fs}px "Hanken Grotesk",system-ui`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#0f1520'; c.fillText(s, x, y); };
  Potd.add({
    id: 'sph4u-02-elevator-free-fall', course: 'SPH4U', ch: 2, diff: 3, title: 'A scale in free fall',
    q: 'While the car falls freely, what does the scale read?', lede: 'In an empty test elevator, a 10 kg box sits on a scale. The cable is cut and the car falls freely.',
    picks: [{ a: 'S', label: 'Same as weight' }, { a: 'M', label: 'More than weight' }, { a: 'Z', label: 'Zero' }], right: 'Z',
    ok: 'Right! The scale reads zero.', no: 'Not quite. The scale reads zero.',
    mis: 'In free fall, gravity has not switched off.', why: 'The box and scale fall together at 9.81 m/s², so the scale doesn’t push on the box at all. Gravity still pulls on it.',
    aria: 'Inside an elevator shaft with floors 1 to 3, an empty test car hangs on its cable at floor 3. Inside, a yellow 10 kg box sits on a scale. Top right: the box’s weight, 98.1 N, and the scale reading, 98.1 N.',
    view: { x: [-2.3, 5.6], y: [-0.6, 10.6], nar: { x: [-2.0, 5.4], y: [-0.6, 10.9] } }, T, rate: 0.4, hold: 1.4, note: '',
    still(c, E) {
      const K = E.K, { H, nar, X, Y } = E;
      K.lab(c, E);
      K.box(c, X(-CW / 2 - 0.25), -2, (CW + 0.5) * E.k, H + 4, '#16233a', null);
      for (const s of [-1, 1]) K.box(c, X(s * (CW / 2 + 0.12)) - 3, -2, 6, H + 4, '#3a4b68', K.INK, 1);
      /* each floor: a concrete slab (light top edge, darker under band) and closed landing doors beside the shaft */
      const A = window.PotdArt, sl = (x0, x1, y) => { K.box(c, x0, y, x1 - x0, 11, '#4b5f80', K.INK, 1.2); c.fillStyle = '#6f84a6'; c.fillRect(x0 + 1, y + 1, x1 - x0 - 2, 2.2); c.fillStyle = '#34445f'; c.fillRect(x0 + 1, y + 7.5, x1 - x0 - 2, 2.6); };
      for (let i = 0; i < 3; i++) { const y = Y(i * FL), dr = X(-CW / 2 - 0.25) - (nar ? 46 : 56), dl = dr - 0.7 * E.k, dt = Y(i * FL + 2.0);
        if (dl > 8) { A.rbox(c, dl - 4, dt - 4, dr - dl + 8, y - dt + 4, 2, '#2a3850', '#8fa2c2', 1.2); for (const [q0, q1] of [[dl, (dl + dr) / 2], [(dl + dr) / 2, dr]]) { K.box(c, q0, dt, q1 - q0, y - dt, '#5b6f92', K.INK, 1); c.fillStyle = 'rgba(255,255,255,.16)'; c.fillRect(q0 + 2, dt + 2, 1.6, y - dt - 4); }
        A.rbox(c, (dl + dr) / 2 - 6, dt - 13, 12, 7, 1.5, '#0b1220', '#75869f', 0.8); K.disc(c, (dl + dr) / 2, dt - 9.5, 1.6, '#ffd60a'); }
        sl(-4, X(-CW / 2 - 0.25), y); sl(X(CW / 2 + 0.25), X(1.9), y); K.txt(c, E, String(i + 1), X(-CW / 2 - 0.25) - 10, y - (nar ? 12 : 15), { a: 'right' }); }
    },
    frame(c, E, S) {
      const K = E.K, { X, Y, k, nar, W } = E, go = S.st !== 'ask', t = S.t, y0 = Y0 - G * t * t / 2, b = Y(y0), l = X(-CW / 2), r = X(CW / 2), top = Y(y0 + CH), fs = nar ? 12 : 13;
      /* ticks on the wall where the car's floor was every 0.2 s: the gaps grow */
      if (go) for (let q = 0; q <= t + 1e-9; q += 0.2) { const y = Y(Y0 - G * q * q / 2); K.line(c, [[l - 24, y], [l - 13, y]], '#ffd60a', 2.2); }
      /* the test car (PotdArt.elevator, the elevator demo's car). After the cut, only a short end of its cable falls with it */
      const A = window.PotdArt, cw = r - l;
      if (!go) A.elevator(c, X(0), b, cw, b - top);
      else { K.line(c, [[X(0), Y(BR)], [X(0), -4]], '#0b1220', 3.4); K.line(c, [[X(0) - 2, Y(BR)], [X(0) - 2, -4]], '#8b9ab3', 1.2); K.line(c, [[X(0) + 2, Y(BR)], [X(0) + 2, -4]], '#8b9ab3', 1.2);
        c.save(); c.beginPath(); c.rect(0, top - 9, W, E.H); c.clip(); A.elevator(c, X(0), b, cw, b - top); c.restore(); const sw = Math.sin(t * 14) * 4; K.line(c, [[X(0), top - 8], [X(0) + sw, top - 8 - 0.6 * k]], '#8b9ab3', 2.2); }
      /* a platform scale with a small display, and the box on it */
      const sw = 1.5 * k, sh = Math.max(8, 0.26 * k), bw2 = 1.3 * k, bh2 = 0.9 * k, fl = b - (b - top) * 0.05, by = fl - sh;
      A.rbox(c, X(0) - sw / 2, by + 2, sw, sh - 2, 2, '#cfd8e6', K.INK, 1.2); c.fillStyle = '#9aa7bb'; c.fillRect(X(0) - sw / 2 + 1, fl - 3, sw - 2, 2);
      A.rbox(c, X(0) - sw / 2 - 2, by, sw + 4, 3, 1, '#eef3fa', K.INK, 1); A.rbox(c, X(0) + sw * 0.12, by + 4, sw * 0.3, sh - 7, 1, go ? '#1b3a2a' : '#123020', '#5d6b82', 0.8); c.fillStyle = go ? '#ffd60a' : '#7ee0a0'; c.fillRect(X(0) + sw * 0.15, by + 5.5, sw * 0.24 * (go ? 0.18 : 1), Math.max(1.6, sh - 10));
      A.block(c, X(0), by, bw2, bh2, { col: '#ffd60a', label: '10 kg' });
      /* readings */
      const n = go ? 0 : FG; K.txt(c, E, 'Weight  ' + FG.toFixed(1) + ' N', W - 12, 10, { a: 'right', b: 'top' }); K.txt(c, E, 'Scale  ' + (n ? n.toFixed(1) : '0') + ' N', W - 12, nar ? 30 : 34, { a: 'right', b: 'top', c: go ? '#ffd60a' : '#e9eef6' });
      /* the box's free-body diagram: gravity only */
      const cx = X(3.6), cy = Y(5.6), bw = nar ? 46 : 58, bh = nar ? 26 : 32, Lg = nar ? 52 : 70;
      window.PotdArt.block(c, cx, cy + bh / 2, bw, bh, { col: '#ffd60a', label: '10 kg' });
      K.arrow(c, cx, cy + bh / 2, cx, cy + bh / 2 + Lg, OR); flab(c, E, 'F', 'g', cx + 9, cy + bh / 2 + Lg - 9);
      if (!go) { K.line(c, [[cx, cy - bh / 2], [cx, cy - bh / 2 - Lg]], 'rgba(255,159,67,.75)', 2, [4, 5]); K.txt(c, E, '?', cx + 9, cy - bh / 2 - Lg * 0.6, { c: OR }); }
      else { const f = 1 - K.clamp(t / 0.08, 0, 1); if (f > 0.05) K.arrow(c, cx, cy - bh / 2, cx, cy - bh / 2 - Lg * f, OR); if (f < 0.5) { const w = flab(c, E, 'F', 'N', cx - 22, cy - bh / 2 - (nar ? 16 : 20)); K.txt(c, E, '= 0', cx - 22 + w + 4, cy - bh / 2 - (nar ? 16 : 20), { s: nar ? 14 : 16 }); }
        const ax = cx + bw / 2 + (nar ? 16 : 20); K.arrow(c, ax, cy - 18, ax, cy + 22, '#22b8f0', 2.6); K.txt(c, E, 'a', ax + 8, cy + 4, { c: '#22b8f0' }); }
    },
  });
}
