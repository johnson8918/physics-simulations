/* sph3u-03-elevator-scale (puzzle of the day) */
/* SPH3U Ch 3: a 60 kg rider stands on a scale in an elevator that speeds up on the way up.
   Numbers: F_g = 60 x 9.81 = 589 N. a = 2.0 m/s^2 up from rest for 2.2 s (to 4.4 m/s, 4.84 m).
   F_net = m a = 120 N up, so F_N = F_g + m a = 589 + 120 = 709 N. The scale reads F_N. */
{
  const OR = '#ff9f43', G = 9.81, M = 60, AC = 2.0, FG = M * G, FN = M * (G + AC), CW = 2.0, CH = 2.7, FL = 3.3;
  const flab = (c, E, s, sub, x, y, o = {}) => { const K = E.K, fs = E.nar ? 14 : 16, ss = E.nar ? 12 : 13; c.font = `700 ${fs}px "Hanken Grotesk",system-ui`; const w1 = c.measureText(s).width; c.font = `700 ${ss}px "Hanken Grotesk",system-ui`; const w = w1 + 1 + c.measureText(sub).width, x0 = o.a === 'right' ? x - w : o.a === 'center' ? x - w / 2 : x; K.txt(c, E, s, x0, y, { s: fs, c: o.c }); K.txt(c, E, sub, x0 + w1 + 1, y + fs * 0.32, { s: ss, c: o.c }); return w; };
  Potd.add({
    id: 'sph3u-03-elevator-scale', course: 'SPH3U', ch: 3, diff: 3, title: 'A scale in an elevator',
    q: 'While it speeds up, what does the scale read?', lede: 'A rider stands on a scale in an elevator. The elevator starts from rest and speeds up on its way up.',
    picks: [{ a: 'M', label: 'More than weight' }, { a: 'S', label: 'Same as weight' }, { a: 'L', label: 'Less than weight' }], right: 'M',
    ok: 'Right! It reads more than the rider’s weight.', no: 'Not quite. It reads more than the rider’s weight.',
    mis: 'A scale reads the normal force, not your weight.', why: 'To speed the rider up, the floor must push up harder than gravity pulls down, so the net force points up.',
    aria: 'Inside an elevator shaft with floors 1 to 3, an elevator car waits at floor 1. A rider stands on a bathroom scale inside it. Top right: the rider’s weight, 589 N, and the scale reading, 589 N.',
    view: { x: [-2.3, 5.6], y: [-0.6, 9.6], nar: { x: [-2.0, 5.4], y: [-0.6, 8.9] } }, T: 2.2, rate: 0.5, hold: 1.3, note: '',
    still(c, E) {
      const K = E.K, { W, H, nar, k, X, Y } = E;
      K.lab(c, E);
      /* the shaft (as on the elevator page): a back wall with faint courses, steel guide rails, and at each floor a concrete slab with a light top edge and a lit number plate */
      const SW = CW / 2 + 0.42, wl = X(-SW), wr = X(SW); c.fillStyle = '#16233a'; c.fillRect(wl, -2, wr - wl, H + 4);
      c.strokeStyle = 'rgba(140,170,220,.07)'; c.lineWidth = 1; c.beginPath(); for (let y = H; y > 0; y -= Math.max(10, 0.4 * k)) { c.moveTo(wl, y); c.lineTo(wr, y); } c.stroke();
      c.strokeStyle = '#2a3a58'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(wl, -2); c.lineTo(wl, H + 2); c.moveTo(wr, -2); c.lineTo(wr, H + 2); c.stroke();
      for (const q of [X(-CW / 2) - 9, X(CW / 2) + 5]) { c.fillStyle = '#2a3448'; c.fillRect(q, -2, 4, H + 4); c.fillStyle = '#5c6c88'; c.fillRect(q + 1, -2, 1.2, H + 4); }
      const slab = (a, b, y) => { const h = nar ? 8 : 10; PotdArt.rbox(c, a, y, b - a, h, 1.5, '#4b5f80', K.EDGE, 1.2); c.fillStyle = '#8193b3'; c.fillRect(a + 1, y + 1.2, b - a - 2, 1.6); c.fillStyle = '#3a4b68'; c.fillRect(a + 1, y + h * 0.62, b - a - 2, h * 0.28); };
      for (let i = 0; i < 3; i++) { const y = Y(i * FL); slab(-4, wl, y); slab(wr, X(1.9) + 6, y);
        const pw = nar ? 16 : 20, ph = nar ? 15 : 18, px = wl - pw - 10, py = y - ph - (nar ? 6 : 8); PotdArt.rbox(c, px, py, pw, ph, 3, '#0b1220', '#75869f', 1); K.txt(c, E, String(i + 1), px + pw / 2, py + ph / 2 + 1, { a: 'center', c: '#ffd60a', s: nar ? 12 : 14 }); }
    },
    frame(c, E, S) {
      const K = E.K, { X, Y, k, nar, W } = E, go = S.st !== 'ask', t = S.t, y0 = AC * t * t / 2, b = Y(y0), l = X(-CW / 2), r = X(CW / 2), top = Y(y0 + CH);
      /* the car (PotdArt.elevator: brushed walls, a lit ceiling, guide shoes on the rails, a cable, a floor number), and a bathroom scale on its floor */
      const fl = Math.min(3, 1 + Math.floor((y0 + 0.3) / FL)); PotdArt.elevator(c, X(0), b, r - l, b - top, { floor: fl });
      const sw = 0.62 * k, sh = Math.max(6, 0.15 * k), fy = b - (b - top) * 0.05; PotdArt.rbox(c, X(0) - sw / 2, fy - sh, sw, sh, 2, '#e9eef6', K.INK, 1.2); c.fillStyle = '#b7c2d3'; c.fillRect(X(0) - sw / 2 + 1.5, fy - sh * 0.38, sw - 3, sh * 0.26); PotdArt.rbox(c, X(0) - sw * 0.16, fy - sh * 0.86, sw * 0.32, sh * 0.42, 1, '#16233a', null);
      People.stand(c, X(0), fy - sh, 1.6 * k, 0, { top: '#ffd60a', pants: '#3a4b68', shoe: '#1b2233', hair: '#3b2a1e', mood: 'smile' });
      /* the readings */
      const n = go ? FN : FG; K.txt(c, E, 'Weight  ' + FG.toFixed(0) + ' N', W - 12, 10, { a: 'right', b: 'top' }); K.txt(c, E, 'Scale  ' + n.toFixed(0) + ' N', W - 12, nar ? 30 : 34, { a: 'right', b: 'top', c: go ? '#ffd60a' : '#e9eef6' });
      /* the rider's free-body diagram: F_N longer than F_g, and the acceleration up */
      if (go) { c.globalAlpha = K.clamp(t / 0.3, 0, 1); const cx = X(3.6), cy = Y(4.4), bw = nar ? 46 : 58, bh = nar ? 26 : 32, Lg = nar ? 52 : 70, Ln = Lg * FN / FG;
        K.box(c, cx - bw / 2, cy - bh / 2, bw, bh, '#3a4b68'); K.txt(c, E, 'rider', cx, cy + 1, { a: 'center', s: nar ? 12 : 13 });
        K.arrow(c, cx, cy + bh / 2, cx, cy + bh / 2 + Lg, OR); flab(c, E, 'F', 'g', cx + 9, cy + bh / 2 + Lg - 9);
        K.arrow(c, cx, cy - bh / 2, cx, cy - bh / 2 - Ln, OR); flab(c, E, 'F', 'N', cx + 9, cy - bh / 2 - Ln + 8);
        K.line(c, [[cx - 18, cy - bh / 2 - Lg], [cx + 4, cy - bh / 2 - Lg]], 'rgba(255,255,255,.6)', 1.5, [4, 3]);
        const ax = cx - bw / 2 - (nar ? 16 : 20); K.arrow(c, ax, cy + 14, ax, cy - 22, '#22b8f0', 2.6); K.txt(c, E, 'a', ax - 7, cy - 6, { a: 'right', c: '#22b8f0' }); c.globalAlpha = 1; }
    },
  });
}
