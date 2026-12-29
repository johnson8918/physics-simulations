/* sph3u-02-walk-resultant (puzzle of the day) */
/* SPH3U Ch 2: a walker goes 3 m [E] then 4 m [N]. Which drawn arrow is the resultant displacement?
   Numbers: resultant = sqrt(3^2 + 4^2) = 5 m at 53 degrees north of east (tan = 4 / 3), from start to finish. Distance walked = 7 m.
   Choices, all to the grid's scale (1 square = 1 m): 1 is 7 m pointing the same way as the resultant (adds the lengths), 2 is the 5 m resultant,
   3 is 5 m pointing back from finish to start. The answer walks the route at 2.5 m/s, then slides arrow 2 onto start to finish. */
{
  const UX = 0.6, UY = 0.8, W1 = 1.2, W2 = 2.8, S0 = 3.1, S1 = 4.3, T = 4.6;
  const CH = { 1: [[5.2, 0], [5.2 + 7 * UX, 7 * UY]], 2: [[10.6, 0], [13.6, 4]], 3: [[17.8, 4], [14.8, 0]] };
  const walker = q => q < W1 ? [3 * q / W1, 0] : q < W2 ? [3, 4 * (q - W1) / (W2 - W1)] : [3, 4];
  const ease = u => u * u * (3 - 2 * u);
  /* where a choice's badge sits: beside the middle of its arrow, a fixed number of pixels off to the lower right */
  const mid = (E, id) => { const [[a, b], [p, q]] = CH[id], d = (E.nar ? 20 : 25) / E.k; return [(a + p) / 2 + d * UY, (b + q) / 2 - d * UX]; };
  Potd.add({
    id: 'sph3u-02-walk-resultant', course: 'SPH3U', ch: 2, diff: 1, title: 'Which arrow is the resultant?',
    q: 'Which arrow is the resultant?', lede: 'A walker goes 3 m east and then 4 m north, along the yellow arrows.',
    picks: [{ a: '1', label: 'Arrow 1', n: '1' }, { a: '2', label: 'Arrow 2', n: '2' }, { a: '3', label: 'Arrow 3', n: '3' }], right: '2',
    ok: 'Right! Arrow 2 goes from start to finish.', no: 'Not quite. Arrow 2 goes from start to finish.',
    mis: 'The resultant runs straight from start to finish.', why: 'Joined tip to tail, the resultant goes from the first tail to the last tip, so it is 5 m long, not the 7 m walked.',
    aria: 'On a grid seen from above, a yellow arrow 3 m east and then a yellow arrow 4 m north show a walk from start to finish. To the right are three dashed arrows to choose from. Arrow 1 is long and points north east, arrow 2 is shorter and points north east, and arrow 3 is as long as arrow 2 but points south west.',
    view: { x: [-0.9, 19], y: [-1.2, 6.6], nar: { x: [-1.5, 18.8], y: [-1.2, 6.6] } }, T, rate: 1, slow: '', note: '', hold: 1.3,
    still(c, E) {
      const K = E.K, { W, H, k, X, Y, nar } = E;
      K.lab(c, E, { grid: false });
      /* a 1 m grid across the whole picture, and a north arrow */
      c.strokeStyle = 'rgba(140,170,220,.11)'; c.lineWidth = 1; c.beginPath(); for (let i = -6; i < 30; i++) { const x = Math.round(X(i)) + 0.5; if (x > 0 && x < W) { c.moveTo(x, 0); c.lineTo(x, H); } } for (let j = -12; j < 20; j++) { const y = Math.round(Y(j)) + 0.5; if (y > 0 && y < H) { c.moveTo(0, y); c.lineTo(W, y); } } c.stroke();
      const nx = X(0), ny = Y(5.3); K.arrow(c, nx, ny, nx, ny - 1.3 * k, '#9fb0cc', nar ? 2 : 2.4); K.txt(c, E, 'N', nx + 10, ny - 1.15 * k, { c: '#c9d4e6' });
      K.txt(c, E, '1 square = 1 m', W - 12, H - 12, { a: 'right', b: 'bottom', w: 600, s: nar ? 12 : 13, c: '#9fb0cc' });
    },
    frame(c, E, S) {
      const K = E.K, { X, Y, P, k, nar, W } = E, going = S.st !== 'ask', t = going ? S.t : 0, wd = nar ? 2.5 : 3;
      /* a dashed choice arrow with a solid head */
      const choice = (a, b, al) => { const [x1, y1] = P(a), [x2, y2] = P(b), q = Math.atan2(y2 - y1, x2 - x1), h = nar ? 9 : 11, ex = x2 - Math.cos(q) * h, ey = y2 - Math.sin(q) * h, s = h * 0.62;
        K.line(c, [[x1, y1], [ex, ey]], `rgba(255,255,255,${al})`, 2.2, [7, 6]); K.poly(c, [[x2, y2], [ex - Math.sin(q) * s, ey + Math.cos(q) * s], [ex + Math.sin(q) * s, ey - Math.cos(q) * s]], `rgba(255,255,255,${al})`); };
      const fade = going ? K.clamp((t - W2) / 0.3, 0, 1) : 0;
      for (const id of ['1', '2', '3']) choice(...CH[id], 0.7 - (id === this.right ? 0.4 : 0.35) * fade);
      /* the walk, start and finish */
      K.arrow(c, X(0), Y(0), X(3), Y(0), '#ffd60a', wd); K.arrow(c, X(3), Y(0), X(3), Y(4), '#ffd60a', wd);
      /* the resultant slides over from its place onto start to finish, under the badges and labels so it never covers them */
      if (going && t >= S0) { const u = ease(K.clamp((t - S0) / (S1 - S0), 0, 1)), [[a, b]] = CH[this.right], x0 = a * (1 - u), y0 = b * (1 - u), [x1, y1] = P([x0, y0]), [x2, y2] = P([x0 + 3, y0 + 4]); K.arrow(c, x1, y1, x2, y2, '#22b8f0', wd + 0.5); }
      for (const id of ['1', '2', '3']) { c.globalAlpha = S.st === 'done' && id !== this.right && id !== S.pick ? 0.5 : 1; K.badge(c, E, id, ...P(mid(E, id)), going && id === S.pick); c.globalAlpha = 1; }
      K.txt(c, E, '3 m', X(1.5), Y(0.5), { a: 'center' }); K.txt(c, E, '4 m', X(3) + (nar ? 9 : 12), Y(2));
      K.disc(c, X(0), Y(0), nar ? 5 : 6, '#e9eef6', K.INK, 1.4); K.txt(c, E, 'Start', X(0), Y(0) + (nar ? 15 : 18), { a: 'center' }); K.txt(c, E, 'Finish', X(3), Y(4) - (nar ? 15 : 18), { a: 'center' });
      if (going) {
        if (t >= S1) { c.globalAlpha = K.clamp((t - S1) * 5, 0, 1); K.txt(c, E, '5 m', X(1.5 - 0.8 * UY) , Y(2 + 0.8 * UX), { a: 'center', c: '#9fdcf7' }); c.globalAlpha = 1; }
        const [wx, wy] = walker(t); if (t < S0) K.disc(c, X(wx), Y(wy), nar ? 6 : 7.5, '#ffd60a', '#fff', 2);
        const walked = t < W1 ? 3 * t / W1 : t < W2 ? 3 + 4 * (t - W1) / (W2 - W1) : 7;
        K.txt(c, E, 'distance walked = ' + walked.toFixed(1) + ' m', W - 12, 10, { a: 'right', b: 'top' });
        if (t >= S1) { c.globalAlpha = K.clamp((t - S1) * 5, 0, 1); K.txt(c, E, 'displacement = 5.0 m', W - 12, nar ? 30 : 34, { a: 'right', b: 'top', c: '#9fdcf7' }); c.globalAlpha = 1; }
      }
    },
    hit(x, y, E) { let best = null, d0 = 22; for (const id of ['1', '2', '3']) { const [a, b] = CH[id], pts = Array.from({ length: 11 }, (_, i) => E.P([a[0] + (b[0] - a[0]) * i / 10, a[1] + (b[1] - a[1]) * i / 10])); pts.push(E.P(mid(E, id))); const d = E.K.near(x, y, pts); if (d < d0) { d0 = d; best = id; } } return best; },
  });
}
