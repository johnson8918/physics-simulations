/* sph3u-05-push-wall (puzzle of the day) */
/* SPH3U Ch 5: a student pushes on a brick wall with 300 N for 3.0 s. The wall does not move: Δd = 0, so W = FΔd = 300 N × 0 m = 0 J.
   (The student's muscles still use chemical energy, which becomes thermal energy in the body, but none of it goes into the wall.) Drawn with 1 m = 4 picture units. The student (PotdArt.pusher) leans in harder as the push builds over 0.4 s; the wall never moves. */
{
  const K = Potd.kit, F = 300, T = 3, WX = 9.8, U = 4;
  /* words with a subscript, like E with k: centred on x (o.a 'left' or 'right' to align), never smaller than 12 px */
  const sub = (c, E, m, s, x, y, o = {}) => { const fs = o.s || (E.nar ? 13 : 15), f2 = Math.max(12, Math.round(fs * 0.8)), wd = (z, q) => (c.font = `800 ${z}px "Hanken Grotesk",system-ui`, c.measureText(q).width), w1 = wd(fs, m), w2 = s ? wd(f2, s) + 1 : 0, l = o.a === 'left' ? x : o.a === 'right' ? x - w1 - w2 : x - (w1 + w2) / 2; K.txt(c, E, m, l, y, { s: fs, w: 800, c: o.c }); if (s) K.txt(c, E, s, l + w1 + 1, y + fs * 0.34, { s: f2, w: 800, c: o.c }); return w1 + w2; };
  Potd.add({
    id: 'sph3u-05-push-wall', course: 'SPH3U', ch: 5, diff: 1, title: 'Pushing on a wall',
    q: 'How much work does the push do on the wall?', lede: 'A student pushes as hard as possible on a solid brick wall for 3.0 s.',
    picks: [{ a: 'L', label: 'Lots of work' }, { a: 'A', label: 'A little work' }, { a: 'Z', label: 'Zero' }], right: 'Z',
    ok: 'Right! The push does no work on the wall.', no: 'Not quite. The push does no work on the wall.',
    mis: 'No movement means no work, however hard you push.', why: 'Work needs a displacement along the force. The wall doesn’t move, so W = FΔd = 0, even though the student gets tired.',
    aria: 'In a room, a student stands with both palms flat on a brick wall, ready to push.',
    view: { x: [0, 16], y: [0, 10.4] }, T: T, rate: 1, slow: '', note: '', hold: 1.4,
    still(c, E) {
      const { k, X, Y, W } = E;
      K.lab(c, E); K.bench(c, E, Y(1), { legs: false });
      /* the brick wall */
      const top = Y(8.0), bot = Y(1), bh = 0.8 * k, bw = 2 * k; c.save(); c.beginPath(); c.rect(X(WX), top, W - X(WX) + 2, bot - top); c.clip();
      c.fillStyle = '#3b2a2a'; c.fillRect(X(WX), top, W, bot - top);
      for (let j = 0, y = bot - bh; y > top - bh; j++, y -= bh) for (let x = X(WX) - (j % 2 ? bw / 2 : 0); x < W; x += bw) { const col = (j + Math.round(x / bw)) % 3 ? '#9a5a45' : '#8a4e3c'; c.fillStyle = col; c.fillRect(x + 1.2, y + 1.2, bw - 2.4, bh - 2.4); c.fillStyle = PotdArt.shade(col, -0.18); c.fillRect(x + 1.2, y + bh * 0.66, bw - 2.4, bh * 0.34 - 1.2); c.fillStyle = PotdArt.shade(col, 0.18); c.fillRect(x + 2.4, y + 2, bw - 4.8, Math.max(1, bh * 0.08)); }
      c.restore(); K.line(c, [[X(WX), top], [X(WX), bot]], K.INK, 2); K.box(c, X(WX) - 2, top - 0.3 * k, W, 0.3 * k, '#6e7a8c', K.INK, 1.2); c.fillStyle = '#56627a'; c.fillRect(X(WX) - 1, top - 0.11 * k, W, 0.1 * k); c.fillStyle = '#93a0b3'; c.fillRect(X(WX), top - 0.28 * k, W, Math.max(1.4, 0.05 * k));
    },
    frame(c, E, S) {
      const { X, Y, nar, k, W } = E, go = S.st !== 'ask', t = S.t, f = go ? F * K.clamp(t / 0.4, 0, 1) : 0, h = 1.7 * U * k, u = f / F, m = U * k, wx = X(WX);
      /* the student, both palms flat on the wall: ready, then leaning in with knees bent and the back foot braced as the push builds (PotdArt.pusher) */
      PotdArt.pusher(c, { x: wx - (0.64 + 0.04 * u) * m, y: Y(1), k: m, lean: 14 + 18 * u, drop: 0.02 + 0.08 * u, strain: 0.1 + 0.9 * u,
        feet: [{ x: wx - 0.56 * m }, { x: wx - (1.12 + 0.06 * u) * m, tilt: 0.2 + 0.45 * u }], hands: [{ at: [wx, Y(1) - 1.02 * m], kind: 'flat' }, { at: [wx, Y(1) - 1.08 * m], kind: 'flat' }],
        look: { top: '#2f9e6b', hair: '#3b2a20', pants: '#3c5a92', shoe: '#e9eef6' } });
      /* the push, in the wall */
      if (go && f > 1) { const L = (nar ? 46 : 64) * f / F, ay = Y(1) - 0.66 * h; K.arrow(c, X(WX) + 4, ay, X(WX) + 4 + L, ay, '#ff9f43', nar ? 2.6 : 3); K.txt(c, E, Math.round(f) + ' N', X(WX) + 8, ay - (nar ? 16 : 20), {}); }
      K.txt(c, E, 't = ' + t.toFixed(1) + ' s', W - 12, 10, { a: 'right', b: 'top' });
      if (go) { K.txt(c, E, 'Δd = 0.00 m', W - 12, nar ? 28 : 32, { a: 'right', b: 'top' }); K.txt(c, E, 'W = 0 J', W - 12, nar ? 46 : 54, { a: 'right', b: 'top', c: '#ff9f43' }); }
    },
  });
}
