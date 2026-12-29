/* sph3u-04-static-friction-grows (puzzle of the day) */
/* SPH3U Ch 4: a person pushes an 80 kg crate that doesn't move, first with 100 N, then harder, with 200 N.
   Numbers: mu_s = 0.50, F_N = 80 x 9.81 = 785 N, so static friction can be at most 0.50 x 785 = 392 N.
   The crate stays at rest (a = 0), so static friction always matches the push: 100 N, then 200 N (still under 392 N).
   The free-body diagram shows only the horizontal forces (F_N and F_g, 785 N each, cancel and are left out). */
{
  const OR = '#ff9f43', F0 = 100, F1 = 200, CW = 0.86, CH = 0.86, XC = 0.15, HP = 1.7;
  const flab = (c, E, s, sub, x, y, o = {}) => { const K = E.K, fs = E.nar ? 14 : 16, ss = E.nar ? 12 : 13; c.font = `700 ${fs}px "Hanken Grotesk",system-ui`; const w1 = c.measureText(s).width; c.font = `700 ${ss}px "Hanken Grotesk",system-ui`; const w = w1 + 1 + c.measureText(sub).width, x0 = o.a === 'right' ? x - w : o.a === 'center' ? x - w / 2 : x; K.txt(c, E, s, x0, y, { s: fs, c: o.c }); K.txt(c, E, sub, x0 + w1 + 1, y + fs * 0.32, { s: ss, c: o.c }); return w; };
  const push = t => t <= 0 ? F0 : F0 + (F1 - F0) * Math.min(1, t / 1.2);
  Potd.add({
    id: 'sph3u-04-static-friction-grows', course: 'SPH3U', ch: 4, diff: 3, title: 'Pushing harder on a crate',
    q: 'How does static friction compare now?', lede: 'Pushing with 100 N, the crate stays put. Now you push with 200 N, and it still stays put.',
    picks: [{ a: 'S', label: 'The same' }, { a: 'B', label: 'Bigger' }, { a: 'L', label: 'Smaller' }], right: 'B',
    ok: 'Right! Static friction grows to match the push.', no: 'Not quite. Static friction grows to match the push.',
    mis: 'Static friction isn’t fixed. It matches the push.', why: 'The crate stays at rest, so the net force is zero. Static friction grows with your push, up to its maximum.',
    aria: 'In a room, a person pushes a wooden crate to the right, and it doesn’t move. Beside it, a diagram of the crate’s horizontal forces shows the 100 N push to the right and 100 N of static friction to the left.',
    view: { x: [-1.15, 4.0], y: [-0.4, 2.15], nar: { x: [-1.0, 3.9], y: [-0.4, 2.6] } }, T: 1.8, rate: 0.6, hold: 1.4, note: '', slow: '',
    still(c, E) { const K = E.K, { W, X, Y } = E; K.lab(c, E); K.bench(c, E, Y(0), { a: -4, b: W + 4, legs: false }); },
    frame(c, E, S) {
      const K = E.K, { X, Y, k, nar, W } = E, go = S.st !== 'ask', f = push(go ? S.t : 0), gy = Y(0), l = X(XC), r = X(XC + CW), top = Y(CH);
      /* the crate, and the person pushing its left face */
      PotdArt.crate(c, (l + r) / 2, gy, r - l, { label: '80 kg' }); /* the crate first, so the pushing hands sit on its face, not behind it */
      People.stand(c, X(XC - 0.42), gy, HP * k, 1, { top: '#22b8f0', pants: '#3a4b68', shoe: '#1b2233', hair: '#3b2a1e', near: [[0.13, 0.52], [0.24, 0.42]], far: [[0.11, 0.54], [0.24, 0.46]] });
      /* its horizontal forces: push right, static friction left, always the same size */
      const cx = X(nar ? 2.45 : 2.75), cy = Y(nar ? 1.25 : 1.0), bw = nar ? 44 : 56, bh = nar ? 26 : 32, s = nar ? 0.27 : 0.4, L = f * s, o = { a: 'center', s: nar ? 13 : 15 };
      K.box(c, cx - bw / 2, cy - bh / 2, bw, bh, '#3a4b68'); K.txt(c, E, 'crate', cx, cy + 1, { a: 'center', s: nar ? 12 : 13 });
      K.arrow(c, cx + bw / 2, cy, cx + bw / 2 + L, cy, OR); K.arrow(c, cx - bw / 2, cy, cx - bw / 2 - L, cy, OR);
      flab(c, E, 'F', 'a', cx + bw / 2 + L / 2, cy - (nar ? 16 : 19), { a: 'center' }); flab(c, E, 'F', 'f', cx - bw / 2 - L / 2, cy - (nar ? 16 : 19), { a: 'center' });
      const c1 = go && S.t > 0 ? '#ffd60a' : '#e9eef6'; const q = bw / 2 + Math.max(L / 2, nar ? 20 : 24); K.txt(c, E, f.toFixed(0) + ' N', cx + q, cy + (nar ? 17 : 20), Object.assign({ c: c1 }, o)); K.txt(c, E, f.toFixed(0) + ' N', cx - q, cy + (nar ? 17 : 20), Object.assign({ c: c1 }, o));
      K.txt(c, E, 'Horizontal forces', cx, cy - bh / 2 - (nar ? 38 : 44), o);
      K.txt(c, E, 'v = 0.00 m/s', W - 12, 10, { a: 'right', b: 'top' });
    },
  });
}
