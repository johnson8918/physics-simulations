/* sph3u-08-heavier-bob (puzzle of the day) */
/* SPH3U Ch 8: two pendulums with 1.00 m strings (to the centre of each bob), a 50 g bob and a 500 g bob, let go together from 10°.
   Period T = 2π√(L/g) = 2π√(1.00/9.81) = 2.01 s for both (mass cancels: ten times the pull, ten times the mass). At 10° the exact period is only 0.2% longer.
   θ(t) = 10° cos(360° t/T); shown for two periods in real time. */
{
  const G = 9.81, LEN = 1.0, P = 2 * Math.PI * Math.sqrt(LEN / G), TH0 = 10 * Math.PI / 180;
  const lay = E => { const { W, H, nar } = E; return { py: (nar ? 0.16 : 0.15) * H, L: (nar ? 0.58 : 0.6) * H, px: [0.36 * W, 0.64 * W], rb: nar ? [8, 13] : [10, 16] }; };
  Potd.add({
    id: 'sph3u-08-heavier-bob', course: 'SPH3U', ch: 8, diff: 3, title: 'A heavier pendulum bob',
    q: 'A heavier bob on the same string. What happens to the period?', lede: 'Two pendulums on equal strings, one with a 50 g bob and one with a 500 g bob, are let go together.',
    picks: [{ a: 'A', label: 'Shorter' }, { a: 'B', label: 'The same' }, { a: 'C', label: 'Longer' }], right: 'B',
    ok: 'Right! The period stays the same.', no: 'Not quite. The period stays the same.',
    mis: 'Mass doesn’t change a pendulum’s period.', why: 'Gravity pulls ten times harder on the heavy bob, but it has ten times the mass to move, so both swing in step.',
    aria: 'Two pendulums hang from one beam on strings of equal length. The left bob is small and labelled 50 g, the right bob is bigger and labelled 500 g, and both are pulled to the same angle.',
    view: { x: [0, 16], y: [0, 10.4] }, T: 2 * P, rate: 1, hold: 1.4, slow: '',
    still(c, E) {
      const K = E.K, { W, H, nar } = E, L = lay(E), m = nar ? 0.95 : 1.2; K.lab(c, E);
      /* a stand: base, post, and a beam across the top */
      /* drawn like the spring bench demo's stand: a heavy base, a steel rod with a light edge, a boss clamp, a steel beam and a clamp at each pivot */
      const AR = window.PotdArt, x0 = 0.1 * W, rod = (a, b) => { AR.rbox(c, a[0], a[1], b[0] - a[0], b[1] - a[1], 2, '#8b9ab3', '#d6dfec', 1.1); c.fillStyle = '#c3cfe2'; if (b[0] - a[0] > b[1] - a[1]) c.fillRect(a[0] + 2, a[1] + 1.5, b[0] - a[0] - 4, 1.4); else c.fillRect(a[0] + 1.5, a[1] + 2, 1.4, b[1] - a[1] - 4); };
      AR.rbox(c, x0 - 22 * m, H - 10 * m, 50 * m, 10 * m + 4, 2.5, '#46556e', '#a9b8ce', 1.3); c.fillStyle = '#5a6b86'; c.fillRect(x0 - 20 * m, H - 8.5 * m, 46 * m, 2);
      rod([x0 - 3.5 * m, L.py - 3 * m], [x0 + 3.5 * m, H - 10 * m]); rod([x0, L.py - 3.5 * m], [0.8 * W, L.py + 3.5 * m]);
      AR.rbox(c, x0 - 8 * m, L.py - 8 * m, 16 * m, 16 * m, 2.5, '#39465d', '#c3cfe2', 1.3); AR.disc(c, x0 - 11 * m, L.py, 3 * m, '#566a88', '#c3cfe2', 1.1);
      for (const x of L.px) { AR.rbox(c, x - 6 * m, L.py - 6 * m, 12 * m, 12 * m, 2, '#39465d', '#c3cfe2', 1.2); AR.disc(c, x, L.py - 8.5 * m, 2.4 * m, '#566a88', '#c3cfe2', 1); }
      for (const x of L.px) { c.setLineDash([3, 5]); c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 1.4; c.beginPath(); c.arc(x, L.py, L.L, Math.PI / 2 - TH0 - 0.04, Math.PI / 2 + TH0 + 0.04); c.stroke(); c.setLineDash([]); }
    },
    frame(c, E, S) {
      const K = E.K, { W, nar } = E, L = lay(E), t = S.t, th = TH0 * Math.cos(2 * Math.PI * t / P), fs = nar ? 13 : 15;
      const bobs = L.px.map(x => [x + L.L * Math.sin(th), L.py + L.L * Math.cos(th)]);
      for (let i = 0; i < 2; i++) { K.line(c, [[L.px[i], L.py], bobs[i]], '#cfd8e6', 1.8); K.disc(c, L.px[i], L.py, nar ? 3 : 3.6, '#dfe6f2', K.INK, 1.2); const hk = [bobs[i][0] - L.rb[i] * Math.sin(th) * 1.05, bobs[i][1] - L.rb[i] * Math.cos(th) * 1.05]; K.disc(c, ...hk, nar ? 2.4 : 3, '#aebacb', K.INK, 1); }
      if (S.st !== 'ask') K.line(c, [[bobs[0][0] + L.rb[0], bobs[0][1]], [bobs[1][0] - L.rb[1], bobs[1][1]]], 'rgba(255,255,255,.6)', 1.6, [6, 5]);
      K.ball(c, E, ...bobs[0], '#ffd60a', '', 1, L.rb[0]); K.ball(c, E, ...bobs[1], '#22b8f0', '', 1, L.rb[1]);
      const yl = L.py + L.L + L.rb[1] + (nar ? 14 : 18);
      ['50 g', '500 g'].forEach((s0, i) => { K.txt(c, E, s0, L.px[i], yl, { a: 'center', s: fs }); if (t >= P - 1e-6) K.txt(c, E, 'T = ' + P.toFixed(2) + ' s', L.px[i], yl + (nar ? 18 : 22), { a: 'center', s: fs, w: 600, c: '#ffe680' }); });
      K.txt(c, E, 't = ' + t.toFixed(2) + ' s', W - 12, 10, { a: 'right', b: 'top' });
    },
  });
}
