/* sph3u-03-book-on-table (puzzle of the day) */
/* SPH3U Ch 3: a 1.0 kg book at rest on a table. Three free-body diagrams to tap.
   Numbers: F_g = mg = 1.0 kg x 9.81 m/s^2 = 9.81 N down. At rest, a = 0, so F_net = 0 and F_N = 9.81 N up.
   Diagram 1: F_g only. Diagram 2: F_N and F_g equal (right). Diagram 3: F_g longer than F_N. */
{
  const OR = '#ff9f43';
  /* a force name with a small subscript, e.g. F with N */
  const flab = (c, E, s, sub, x, y, o = {}) => { const K = E.K, fs = E.nar ? 14 : 16, ss = E.nar ? 12 : 13; c.font = `700 ${fs}px "Hanken Grotesk",system-ui`; const w1 = c.measureText(s).width; c.font = `700 ${ss}px "Hanken Grotesk",system-ui`; const w = w1 + 1 + c.measureText(sub).width, x0 = o.a === 'right' ? x - w : o.a === 'center' ? x - w / 2 : x; K.txt(c, E, s, x0, y, { s: fs, c: o.c }); K.txt(c, E, sub, x0 + w1 + 1, y + fs * 0.32, { s: ss, c: o.c }); return w; };
  /* a free-body diagram: a box with a label, and arrows from the middle of its top and bottom */
  const fbd = (c, E, cx, cy, bw, bh, name, up, dn) => { const K = E.K; K.box(c, cx - bw / 2, cy - bh / 2, bw, bh, '#3a4b68'); K.txt(c, E, name, cx, cy + 1, { a: 'center', s: E.nar ? 12 : 13 });
    if (up > 0) { K.arrow(c, cx, cy - bh / 2, cx, cy - bh / 2 - up, OR); flab(c, E, 'F', 'N', cx + 9, cy - bh / 2 - up + 8); }
    if (dn > 0) { K.arrow(c, cx, cy + bh / 2, cx, cy + bh / 2 + dn, OR); flab(c, E, 'F', 'g', cx + 9, cy + bh / 2 + dn - 9); } };
  const lay = E => { const { W, H, nar } = E, L = nar ? 40 : 54, bw = nar ? 42 : 54, bh = nar ? 24 : 30, cy = (nar ? 36 : 42) + L + bh / 2, ty = H * (nar ? 0.78 : 0.73);
    return { L, bw, bh, cy, ty, cx: [1, 2, 3].map(i => W * (i - 0.5) / 3 + (nar ? 4 : 8)), set: { 1: [0, L], 2: [L, L], 3: [L * 0.5, L] } }; };
  Potd.add({
    id: 'sph3u-03-book-on-table', course: 'SPH3U', ch: 3, diff: 1, title: 'A book at rest',
    q: 'Which force diagram is right for the book?', lede: 'A book sits at rest on a table. Tap the diagram that shows the forces on it.',
    picks: [{ a: '1', label: 'Diagram 1', n: '1' }, { a: '2', label: 'Diagram 2', n: '2' }, { a: '3', label: 'Diagram 3', n: '3' }], right: '2',
    ok: 'Right! The table pushes up as hard as gravity pulls down.', no: 'Not quite. The table pushes up as hard as gravity pulls down.',
    mis: 'A table is not just in the way. It pushes up.', why: 'The book is at rest, so the net force is zero: the normal force up must equal gravity down.',
    aria: 'A book on a table. Above it, three free-body diagrams of the book: 1 has only gravity down, 2 has a normal force up and gravity down of the same length, 3 has a short normal force up and a longer gravity down.',
    view: { x: [0, 10], y: [0, 6.5] }, T: 2.2, rate: 0.6, hold: 1.2, note: '', slow: '',
    still(c, E) {
      const K = E.K, { W, H, nar } = E, Q = lay(E), a = W * 0.3, b = W * 0.7;
      K.lab(c, E);
      /* the cart demo's wooden lab table (PotdArt.table): grain on the top, a front edge strip, an apron, tapered legs and steel feet */
      const lw = nar ? 9 : 12; PotdArt.table(c, a, b, Q.ty, nar ? 9 : 12, H - 3, [a + 12, b - 12 - lw], lw, nar ? 5 : 7);
    },
    frame(c, E, S) {
      const K = E.K, { W, nar } = E, Q = lay(E), done = S.st === 'done', bx = W / 2, bw = nar ? 62 : 80, bh = nar ? 14 : 17, by = Q.ty - bh;
      /* the three diagrams, with a badge to the left of each box */
      for (const id of ['1', '2', '3']) { const x = Q.cx[id - 1], [u, d] = Q.set[id]; c.globalAlpha = done && id !== this.right ? 0.4 : 1;
        if (S.st !== 'ask' && id === this.right) { c.globalAlpha = K.clamp(S.t / 0.4, 0, 1); K.line(c, [[x - W / 6 + 4, 30], [x + W / 6 - 14, 30], [x + W / 6 - 14, Q.cy + Q.bh / 2 + Q.L + 12], [x - W / 6 + 4, Q.cy + Q.bh / 2 + Q.L + 12], [x - W / 6 + 4, 30]], 'rgba(61,220,132,.8)', 2); c.globalAlpha = 1; }
        fbd(c, E, x, Q.cy, Q.bw, Q.bh, 'book', u, d); K.badge(c, E, id, x - Q.bw / 2 - (nar ? 16 : 22), Q.cy, S.st !== 'ask' && id === S.pick); c.globalAlpha = 1; }
      /* the book on the table (PotdArt.book, the friction demo's hardcover lying flat, its page edges toward us) */
      PotdArt.book(c, bx, by, bw / 0.76, bh, 1, { nar: false });
      /* the answer: the two forces grow on the book itself, to the same length */
      if (S.st !== 'ask') { const L = (nar ? 34 : 44), g = K.clamp(S.t / 0.8, 0, 1), n = K.clamp((S.t - 0.7) / 0.8, 0, 1), cx = bx + bw / 2 + (nar ? 16 : 20);
        if (g > 0) { K.arrow(c, bx, by + bh / 2, bx, by + bh / 2 + L * g, OR); if (g === 1) flab(c, E, 'F', 'g', bx + 9, by + bh / 2 + L - 8); }
        if (n > 0) { K.arrow(c, bx, by, bx, by - L * n, OR); if (n === 1) flab(c, E, 'F', 'N', bx + 9, by - L + 8); }
        if (S.t > 1.6) { c.globalAlpha = K.clamp((S.t - 1.6) / 0.4, 0, 1); K.txt(c, E, 'Same size', bx - (nar ? 14 : 18), by - L * 0.5, { a: 'right', s: nar ? 13 : 15 }); c.globalAlpha = 1; } }
      if (S.st === 'ask') K.txt(c, E, 'm = 1.0 kg', W - 12, 10, { a: 'right', b: 'top' }); else { const w = K.txt(c, E, ' = 0 N', W - 12, 19, { a: 'right' }); flab(c, E, 'F', 'net', W - 12 - w, 19, { a: 'right' }); }
    },
    hit(x, y, E) { const Q = lay(E); for (const id of ['1', '2', '3']) if (Math.abs(x - Q.cx[id - 1]) < E.W / 6 && y > 24 && y < Q.cy + Q.bh / 2 + Q.L + 14) return id; return null; },
  });
}
