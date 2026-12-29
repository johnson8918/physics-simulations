/* sph4u-04-heavier-period (puzzle of the day) */
/* SPH4U Ch 4: two identical springs (k = 50 N/m) hang side by side, one with a 0.50 kg block, one with a 2.0 kg block. Both are pulled 8.0 cm below where they hang still, and let go together.
   T = 2π√(m/k): 2π√(0.50/50) = 0.63 s and 2π√(2.0/50) = 1.26 s, twice as long (4 times the mass). In 2.51 s the light one bounces 4 times, the heavy one 2 times.
   Where they hang still: stretch mg/k = 0.098 m and 0.392 m. The traces on the right are each block's height against time. */
{
  const K = Potd.kit, KS = 50, G = 9.81, AMP = 0.08, TOP = 1.42, L0 = 0.3, TX0 = 1.12, TX1 = 1.86;
  const B = [{ m: 0.5, x: 0.2, col: '#22b8f0', h: 0.075, w: 0.13, lab: '0.50 kg', side: 1 }, { m: 2.0, x: 0.74, col: '#ffd60a', h: 0.13, w: 0.19, lab: '2.0 kg', side: -1 }];
  B.forEach(b => { b.per = 2 * Math.PI * Math.sqrt(b.m / KS); b.eq = TOP - L0 - b.m * G / KS; });
  const T = B[1].per * 2, y = (b, t) => b.eq - AMP * Math.cos(2 * Math.PI * t / b.per);
  /* the mass-on-a-spring demo's coiled spring (PotdArt.spring) hanging from pixel (x, y0) down to y1 */
  const spring = (c, x, y0, y1, w, n = 12) => window.PotdArt.spring(c, x, y0, x, y1, { r: w / 2, w: 2, n });
  Potd.add({
    id: 'sph4u-04-heavier-period', course: 'SPH4U', ch: 4, diff: 2, title: 'A heavier mass on the same spring',
    q: 'Which block takes longer for each bounce?', lede: 'Two identical springs hold a light block and a heavy block. Both are pulled down a little and let go together.',
    picks: [{ a: 'L', label: 'Light block', dot: '#22b8f0' }, { a: 'S', label: 'Same time' }, { a: 'H', label: 'Heavy block', dot: '#ffd60a' }], right: 'H',
    ok: 'Right! The heavy block takes twice as long.', no: 'Not quite. The heavy block takes twice as long.',
    mis: 'On a spring, more mass means a longer period.', why: 'The same spring has to speed up and slow down more mass, so each bounce takes longer: T = 2π√(m/k).',
    aria: 'In a lab, two identical springs hang from a bar. The left one holds a light blue 0.50 kg block and the right one a heavy yellow 2.0 kg block, which stretches its spring farther. Both are pulled down a little. On the right are two empty graphs of height against time.',
    view: { x: [-0.12, 1.96], y: [0.36, 1.56], nar: { x: [-0.1, 1.9], y: [0.32, 1.58] } }, T, rate: 0.45, hold: 1.5, note: '', slow: '',
    still(c, E) {
      const { k, X, Y, nar } = E;
      K.lab(c, E);
      /* a lab retort stand: a heavy base plate, a steel rod, a boss clamp and the bar the springs hang from */
      const A = window.PotdArt, steel = (x0, y0, x1, y1, w) => { K.line(c, [[x0, y0], [x1, y1]], K.INK, w + 2.4); K.line(c, [[x0, y0], [x1, y1]], '#aebacb', w); K.line(c, y0 === y1 ? [[x0, y0 - w * 0.22], [x1, y1 - w * 0.22]] : [[x0 - w * 0.22, y0], [x1 - w * 0.22, y1]], '#eef3fa', Math.max(1, w * 0.28)); };
      const rx = X(-0.03), by = Y(0.4), bar = Y(TOP + 0.02); A.rbox(c, X(-0.085), by - 0.035 * k, 0.3 * k, 0.035 * k, 2.5, '#3a4b68', '#a9b8ce', 1.3); c.fillStyle = '#56688a'; c.fillRect(X(-0.085) + 2, by - 0.032 * k, 0.3 * k - 4, 2);
      steel(rx, by - 0.035 * k, rx, bar - 8, nar ? 5 : 6); steel(rx, bar, X(0.99), bar, nar ? 4.5 : 5.5); A.rbox(c, rx - 7, bar - 7, 14, 14, 2, '#39465d', '#c3cfe2', 1.3); K.disc(c, rx - 9, bar, 3, '#566a88', '#c3cfe2', 1.1);
      /* the graphs: a time axis level with where each block hangs still */
      for (const b of B) { const cy = Y(b.eq - b.h / 2); K.line(c, [[X(TX0), cy], [X(TX1), cy]], 'rgba(255,255,255,.35)', 1.3, [4, 4]); K.line(c, [[X(TX0), cy - AMP * k - 6], [X(TX0), cy + AMP * k + 6]], 'rgba(255,255,255,.5)', 1.4);  }
      K.txt(c, E, 'time', X(TX1), Y(B[1].eq - B[1].h / 2) + AMP * k + (nar ? 14 : 16), { a: 'right', s: 12, w: 600, c: '#b8c6dc' });
    },
    frame(c, E, S) {
      const { X, Y, k, nar, W } = E, go = S.st !== 'ask', t = S.t;
      for (const b of B) {
        const yy = y(b, t), top = Y(yy), cx = X(b.x + b.w / 2);
        spring(c, cx, Y(TOP), top - 7, nar ? 14 : 18, 12); K.disc(c, cx, Y(TOP), 3.5, '#8fa2c2', K.INK, 1);
        window.PotdArt.block(c, cx, top + b.h * k, b.w * k, b.h * k, { col: b.col, hook: true }); K.txt(c, E, b.lab, b.side > 0 ? X(b.x + b.w) + 8 : X(b.x) - 8, top + b.h * k / 2 + 1, { a: b.side > 0 ? 'left' : 'right', s: nar ? 13 : 14, c: b.col });
        /* the trace so far, and the bounce count */
        if (go) { const pts = []; for (let s = 0; s <= t + 1e-9; s += T / 300) pts.push([X(TX0 + (TX1 - TX0) * s / T), Y(y(b, s) - b.h / 2)]); K.line(c, pts, b.col, 2.2); }
        const n = Math.floor((go ? t : 0) / b.per + 1e-6); K.txt(c, E, n + (n === 1 ? ' bounce' : ' bounces'), X(TX1), Y(b.eq - b.h / 2) - AMP * k - (nar ? 12 : 14), { a: 'right', s: nar ? 13 : 14, c: b.col });
      }
      K.txt(c, E, 't = ' + t.toFixed(2) + ' s', W - 12, 10, { a: 'right', b: 'top' });
    },
  });
}
