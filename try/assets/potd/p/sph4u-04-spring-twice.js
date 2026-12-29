/* sph4u-04-spring-twice (puzzle of the day) */
/* SPH4U Ch 4: two identical springs (k = 200 N/m). Spring A is stretched 10 cm, spring B 20 cm. In the picture 1 unit = 10 cm.
   E = ½kx^2: A stores ½(200)(0.10)^2 = 1.0 J; B stores ½(200)(0.20)^2 = 4.0 J, four times as much. The pull is kx: 20 N for A, 40 N for B (twice).
   Both are pulled out together to 10 cm (both 1.0 J), then B goes on to 20 cm; its bar fills three more 1.0 J pieces. */
{
  const K = Potd.kit, L0 = 3.2, BW = 1.0, YA = 3.9, YB = 1.4, BX = 8.6, BU = 0.78, T = 2.4;
  const ease = q => q * q * (3 - 2 * q), xA = t => ease(K.clamp(t / 1.0, 0, 1)), xB = t => xA(t) + ease(K.clamp((t - 1.2) / 1.0, 0, 1));
  /* the spring bench demo's coiled spring (PotdArt.spring) from pixel x0 to x1 at row y, h pixels tall, n turns */
  const spring = (c, x0, x1, y, h, n = 9) => window.PotdArt.spring(c, x0, y, x1, y, { r: h / 2, w: 2, n });
  const flab = (c, E, s, sub, x, y, o = {}) => { const fs = E.nar ? 13 : 15, ss = 12; c.font = `700 ${fs}px "Hanken Grotesk",system-ui`; const w1 = c.measureText(s).width; c.font = `700 ${ss}px "Hanken Grotesk",system-ui`; const w = w1 + 1 + c.measureText(sub).width, x0 = o.a === 'center' ? x - w / 2 : x; K.txt(c, E, s, x0, y, { s: fs, c: o.c }); K.txt(c, E, sub, x0 + w1 + 1, y + fs * 0.32, { s: ss, c: o.c }); };
  Potd.add({
    id: 'sph4u-04-spring-twice', course: 'SPH4U', ch: 4, diff: 2, title: 'A spring stretched twice as far',
    q: 'Spring B is stretched twice as far as A. Its stored energy is...', lede: 'Two identical springs are pulled out from the wall. A is stretched 10 cm and B is stretched 20 cm.',
    picks: [{ a: '4', label: 'Four times' }, { a: '2', label: 'Twice as much' }, { a: '1', label: 'The same' }], right: '4',
    ok: 'Right! It stores four times as much.', no: 'Not quite. It stores four times as much.',
    mis: 'Twice the stretch stores four times the energy.', why: 'The pull grows as you stretch, so the second 10 cm takes a bigger force. E = ½kx² goes as the stretch squared.',
    aria: 'On a lab bench, two identical springs are hooked to a wall. Spring A pulls a blue block and spring B pulls a yellow block, both at rest and unstretched. On the right is an empty energy bar for each spring.',
    view: { x: [-0.5, 11.0], y: [-0.2, 5.6], nar: { x: [-0.4, 10.8], y: [-0.2, 6.4] } }, T, rate: 0.5, hold: 1.5, note: '', slow: '',
    still(c, E) {
      const { W, H, k, X, Y, nar } = E;
      K.lab(c, E); const A = window.PotdArt, tk = nar ? 1.1 : 1.3; A.airTrack(c, X(-0.5), W + 2, Y(0.9), tk);
      /* the wall: a steel post with a lit edge and an anchor plate for each spring */
      K.box(c, X(-0.5), Y(5.0), 0.5 * k, Y(0.9) - Y(5.0), '#3a4b68', K.INK, 1.2); c.fillStyle = '#56688a'; c.fillRect(X(-0.5) + 1, Y(5.0) + 1, 0.12 * k, Y(0.9) - Y(5.0) - 2); K.line(c, [[X(0), Y(5.0)], [X(0), Y(0.9)]], K.EDGE, 1.8);
      for (const y of [YA, YB]) { A.rbox(c, X(0) - 4, Y(y) - 0.32 * k, 7, 0.64 * k, 1.5, '#5d6b82', '#c3cfe2', 1); for (const d of [-0.2, 0.2]) K.disc(c, X(0) - 0.5, Y(y) + d * k, 1.5, '#aebacb'); }
      /* a second air track holding block A */
      A.airTrack(c, X(0), X(6.2), Y(YA - 0.5), tk);
      /* the energy bars' frame: 1.0 J steps */
      const yb = Y(0.9) - 2; K.line(c, [[X(BX - 0.4), yb], [X(BX + 2.2), yb]], K.EDGE, 1.6);
      for (let i = 1; i <= 4; i++) { const y = yb - i * BU * k; K.line(c, [[X(BX - 0.35), y], [X(BX + 2.15), y]], 'rgba(255,255,255,.2)', 1.2, [4, 5]); K.txt(c, E, i.toFixed(1) + ' J', X(BX - 0.45), y, { a: 'right', s: 12, w: 600, c: '#b8c6dc' }); }
      const ly = Y(0.9) + Math.max(10, k * 0.08) + (nar ? 10 : 12); K.txt(c, E, 'A', X(BX + 0.4), ly, { a: 'center' }); K.txt(c, E, 'B', X(BX + 1.4), ly, { a: 'center' });
      /* tick marks for the stretch */
      for (const [y, n] of [[YA, 1], [YB, 2]]) for (let i = 0; i <= n; i++) { const x = X(L0 + BW + i); K.line(c, [[x, Y(y) + 0.5 * k + 3], [x, Y(y) + 0.5 * k + 9]], 'rgba(255,255,255,.45)', 1.4); }
    },
    frame(c, E, S) {
      const { X, Y, k, nar } = E, t = S.t, go = S.st !== 'ask', w = nar ? 2.3 : 2.8;
      for (const [y, x, col, lab, sh] of [[YA, xA(t), '#22b8f0', 'A', 0], [YB, xB(t), '#ffd60a', 'B', 1]]) {
        const yy = Y(y); spring(c, X(0) + 3, X(L0 + x), yy, 0.5 * k, 9);
        window.PotdArt.block(c, X(L0 + x + BW / 2), yy + 0.5 * k, BW * k, k, { col, label: lab, ls: nar ? 14 : 16 });
        /* the pull on the block, kx: B's is twice A's at the end */
        if (x > 0.05) { const L = x * (nar ? 16 : 22), a0 = X(L0 + x + BW) + 4; K.arrow(c, a0, yy, a0 + L, yy, '#ff9f43', w); }
        const st = Math.round(x * 10); K.txt(c, E, st + ' cm', X(L0 + BW + 0.02), Y(y) + 0.5 * k + (nar ? 20 : 22), { s: 12, w: 600 });
        /* its energy bar, in 1.0 J pieces */
        const e = x * x, bx = X(BX + sh), bw = 0.8 * k, yb = Y(0.9) - 2;
        if (e > 0.003) { K.box(c, bx, yb - e * BU * k, bw, e * BU * k, col, K.INK, 1.2); for (let i = 1; i < e - 0.02; i++) K.line(c, [[bx + 1, yb - i * BU * k], [bx + bw - 1, yb - i * BU * k]], 'rgba(10,16,29,.55)', 1.6); }
      }
      if (S.after >= 0) { c.globalAlpha = K.clamp(S.after * 2, 0, 1); K.txt(c, E, '×4', X(BX + 1.4), Y(0.9) - 2 - 4 * BU * k - (nar ? 12 : 14), { a: 'center', c: '#ffd60a' }); c.globalAlpha = 1; }
      K.txt(c, E, 'Energy', X(BX + 0.9), Y(5.35), { a: 'center' });
    },
  });
}
