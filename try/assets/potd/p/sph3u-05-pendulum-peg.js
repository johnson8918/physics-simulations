/* sph3u-05-pendulum-peg (puzzle of the day) */
/* SPH3U Ch 5: a pendulum (L = 1.20 m) is let go from 50°. As it swings through the bottom, a peg 0.60 m below the pivot catches the string.
   Release height above the bottom: h = L(1 − cos 50°) = 0.429 m. On the peg side (r = 0.60 m) the ball rises to the same 0.429 m: cos φ = 1 − 0.429/0.60, φ = 73°.
   Swing found by stepping θ'' = −(g/R) sin θ about whichever point the string turns on; the bars use Eg = mgh and Ek = ΣE − Eg. */
{
  const K = Potd.kit, G = 9.81, L = 1.2, R = 0.6, A0 = 50 * Math.PI / 180, PY = 2.0, H0 = L * (1 - Math.cos(A0)), YB = PY - L;
  /* words with a subscript, like E with k: centred on x (o.a 'left' or 'right' to align), never smaller than 12 px */
  const sub = (c, E, m, s, x, y, o = {}) => { const fs = o.s || (E.nar ? 13 : 15), f2 = Math.max(12, Math.round(fs * 0.8)), wd = (z, q) => (c.font = `800 ${z}px "Hanken Grotesk",system-ui`, c.measureText(q).width), w1 = wd(fs, m), w2 = s ? wd(f2, s) + 1 : 0, l = o.a === 'left' ? x : o.a === 'right' ? x - w1 - w2 : x - (w1 + w2) / 2; K.txt(c, E, m, l, y, { s: fs, w: 800, c: o.c }); if (s) K.txt(c, E, s, l + w1 + 1, y + fs * 0.34, { s: f2, w: 800, c: o.c }); return w1 + w2; };
  /* an energy bar chart like the roller coaster page's: bars [main, subscript, value, colour] stand on row yb, h pixels tall at value top */
  const BAR = { g: '#5b9bff', k: '#46e08a', s: '#ffd60a', th: '#ff9f43' };
  function bars(c, E, x0, yb, h, items, top, o = {}) { const bw = o.bw || (E.nar ? 22 : 28), gap = o.gap || (E.nar ? 10 : 14), w = items.length * (bw + gap) - gap; items.forEach(([m, s, v, col], i) => { const x = x0 + i * (bw + gap), l = h * K.clamp(v / top, 0, 1.08); if (l > 0.6) K.box(c, x, yb - l, bw, l, col, K.INK, 1.2); sub(c, E, m, s, x + bw / 2, yb + (E.nar ? 12 : 14)); }); K.line(c, [[x0 - 5, yb], [x0 + w + 5, yb]], K.EDGE, 1.6); return w; }
  /* one full there-and-back swing, sampled every 0.005 s: [x, y] of the ball, and whether the peg holds the string */
  const SW = (() => { const out = []; let th = A0, w = 0, peg = false, t = 0, back = false; const dt = 0.0002;
    for (let n = 0; n < 40000; n++) { const Rn = peg ? R : L; w += -(G / Rn) * Math.sin(th) * dt; const th1 = th + w * dt;
      if (!peg && th > 0 && th1 <= 0) { peg = true; w *= L / R; } else if (peg && th < 0 && th1 >= 0) { peg = false; w *= R / L; back = true; }
      th = peg && th1 > 0 && !back ? th1 : th1; t += dt;
      if (n % 25 === 0) { const c0 = peg ? [0, PY - (L - R)] : [0, PY], Rr = peg ? R : L; out.push([c0[0] + Rr * Math.sin(th), c0[1] - Rr * Math.cos(th), peg]); }
      if (back && w <= 0) break; }
    return out; })();
  const TT = (SW.length - 1) * 0.005, at = t => SW[Math.max(0, Math.min(SW.length - 1, Math.round(t / 0.005)))];
  Potd.add({
    id: 'sph3u-05-pendulum-peg', course: 'SPH3U', ch: 5, diff: 4, title: 'The pendulum and the peg',
    q: 'How high does the ball swing on the other side?', lede: 'The ball is let go from the right. A peg catches the string as it swings through the bottom.',
    picks: [{ a: 'H', label: 'Higher' }, { a: 'L', label: 'Lower' }, { a: 'S', label: 'Same height' }], right: 'S',
    ok: 'Right! It rises to the same height.', no: 'Not quite. It rises to the same height.',
    mis: 'A pendulum can’t swing higher than it started.', why: 'With no friction, ΣE stays the same, so all the Eg comes back at the starting height, whatever path the string takes.',
    aria: 'In a lab, a ball hangs on a string from a pin at the top of a dark board. It is pulled up to the right. A peg on the board sits halfway down, right under the pin. A bar chart beside it shows the ball’s energy.',
    view: { x: [-1.65, 3.15], y: [-0.25, 2.85] }, T: TT, rate: 0.45, hold: 1.5,
    still(c, E) {
      const { k, X, Y } = E;
      K.lab(c, E); K.bench(c, E, Y(0), { legs: false });
      /* the board: a dark panel in a wooden frame on two steel feet, with a faint grid of holes */
      const A = PotdArt, l = X(-1.25), t0 = Y(2.25), w = 2.5 * k, h = Y(0.1) - Y(2.25), f = Math.max(6, 0.07 * k);
      for (const q of [-1.0, 0.75]) { A.rbox(c, X(q) - 0.1 * k, Y(0.1), 0.45 * k, Y(0) - Y(0.1), 2, '#46556e', '#a9b8ce', 1.2); c.fillStyle = '#5a6b86'; c.fillRect(X(q) - 0.1 * k + 2, Y(0.1) + 2, 0.45 * k - 4, 1.6); }
      A.rbox(c, l, t0, w, h, 3, '#8a5f34', '#d6ae78', 1.3); c.fillStyle = '#6f4c28'; c.fillRect(l + w - f * 0.55, t0 + 2, f * 0.45, h - 4); c.fillRect(l + 2, t0 + h - f * 0.5, w - 4, f * 0.4); c.fillStyle = '#b5864f'; c.fillRect(l + 2, t0 + 2, w - 4, Math.max(1.4, f * 0.22));
      A.rbox(c, l + f, t0 + f, w - 2 * f, h - 2 * f, 2, '#1b2a44', '#0a101d', 1.2); c.fillStyle = '#16233a'; c.fillRect(l + f + 1, t0 + h - f - (h - 2 * f) * 0.18, w - 2 * f - 2, (h - 2 * f) * 0.18 - 1);
      c.fillStyle = 'rgba(143,162,194,.16)'; for (let x = -1.0; x < 1.05; x += 0.25) for (let y = 0.35; y < 2.05; y += 0.25) K.disc(c, X(x), Y(y), Math.max(1, 0.012 * k), 'rgba(143,162,194,.18)');
      K.line(c, [[X(-1.2), Y(YB + H0)], [X(1.2), Y(YB + H0)]], 'rgba(255,255,255,.45)', 1.4, [6, 6]);
    },
    frame(c, E, S) {
      const { X, Y, r, nar, k } = E, go = S.st !== 'ask', t = S.t, [bx, by, peg] = go ? at(t) : [L * Math.sin(A0), PY - L * Math.cos(A0), false];
      /* ghosts of the ball so far */
      if (go) for (let s = 0.1; s < t; s += 0.1) { const g = at(s); K.ball(c, E, X(g[0]), Y(g[1]), '#ffd60a', '', 0.28); }
      /* the string: from the pin, bent round the peg when the peg holds it */
      const pts = peg ? [[0, PY], [0, PY - (L - R)], [bx, by]] : [[0, PY], [bx, by]];
      K.line(c, pts.map(E.P), '#cfd8e6', 1.8);
      /* the pin: a steel screw; the peg: a wooden dowel end, a ring and a dark centre */
      const pr = nar ? 4.5 : 5.5; K.disc(c, X(0), Y(PY), pr, '#aebacb', K.EDGE, 1.4); PotdArt.seg(c, [[X(0) - pr * 0.6, Y(PY)], [X(0) + pr * 0.6, Y(PY)]], '#5d6b82', 1.4); 
      K.disc(c, X(0), Y(PY - (L - R)), pr + 1, '#e6a23c', K.INK, 1.4); K.disc(c, X(0), Y(PY - (L - R)), pr * 0.55, '#b9802a'); K.disc(c, X(0) - pr * 0.35, Y(PY - (L - R)) - pr * 0.35, 1.2, '#ffd9a0');
      K.ball(c, E, X(bx), Y(by));
      /* energy bars */
      const eg = (by - YB) / H0, ek = Math.max(0, 1 - eg), hh = Y(0.5) - Y(2.1);
      const w = bars(c, E, X(2.4) - (nar ? 49 : 63), Y(0.5), hh, [['E', 'g', eg, BAR.g], ['E', 'k', ek, BAR.k], ['ΣE', '', 1, BAR.s]], 1);
      K.txt(c, E, 'Energy', X(2.4), Y(2.45), { a: 'center' });
    },
  });
}
