/* sph3u-07-two-half-lives (puzzle of the day) */
/* SPH3U Ch 7: 100 iodine-131 nuclei, half-life h = 8 d (8.02 d). Decays come in a random order on an exponential schedule:
   the i-th decay (i = 0, 1, ...) is at t = h·log2(100/(99.5 − i)), so exactly 50 have gone at t = h and 75 at t = 2h. Shown over 2h = 16 d, sped up. */
{
  const N = 100, HL = 8, sd = Potd.kit.sd;
  const TD = (() => { const a = [...Array(N).keys()]; for (let i = N - 1; i > 0; i--) { const j = Math.floor(sd(i * 1.37 + 5.1) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } const td = new Array(N).fill(Infinity); for (let i = 0; i < N; i++) { const t = Math.log2(N / (N - i - 0.5)); if (t > 2) break; td[a[i]] = t; } return td; })();
  const YEL = '#ffd60a', CY = '#22b8f0';
  Potd.add({
    id: 'sph3u-07-two-half-lives', course: 'SPH3U', ch: 7, diff: 1, title: 'Two half-lives later',
    q: 'How much is left after two half-lives?', lede: 'A sample starts with 100 iodine-131 nuclei. Its half-life h is 8 days.',
    picks: [{ a: 'A', label: 'All gone' }, { a: 'B', label: 'One quarter' }, { a: 'C', label: 'One half' }], right: 'B',
    ok: 'Right! One quarter is left.', no: 'Not quite. One quarter is left.',
    mis: 'Two half-lives does not mean all gone.', why: 'Each half-life halves what is left: 100 drop to 50, then those 50 drop to 25.',
    aria: 'A grid of 100 yellow dots, each an iodine-131 nucleus. A key shows that a nucleus turns cyan when it decays to xenon-131, and a counter reads 100 left.',
    view: { x: [0, 16], y: [0, 10.4] }, T: 2, rate: 0.4, hold: 1.4, note: '', slow: 'Time sped up',
    setup(E) { const n = E.nar; E.s = n ? 18.5 : 26; E.rr = n ? 6.3 : 8.6; E.gx = n ? 20 : 36; E.gy = n ? 58 : (E.H - 9 * E.s) / 2 + 6; E.px = E.gx + 9 * E.s + (n ? 24 : 44); },
    still(c, E) { E.K.lab(c, E); },
    frame(c, E, S) {
      const K = E.K, { nar, s, rr, gx, gy, px } = E, t = S.t, fs = nar ? 13 : 15;
      let left = 0;
      for (let i = 0; i < N; i++) {
        const x = gx + (i % 10) * s, y = gy + Math.floor(i / 10) * s, gone = TD[i] <= t; if (!gone) left++;
        K.disc(c, x, y, rr, gone ? CY : YEL, K.INK, 1.3);
        const e = t - TD[i]; if (gone && e < 0.14 && S.st !== 'done') { const p = e / 0.14; c.globalAlpha = 1 - p; K.disc(c, x, y, rr + 2 + p * rr * 1.2, null, '#ffffff', 1.4); c.globalAlpha = 1; }
      }
      /* key, half-life, counter and what was left at each half-life */
      const key = (y, col, s0) => { K.disc(c, px + 6, y, nar ? 5.5 : 7, col, K.INK, 1.3); K.txt(c, E, s0, px + (nar ? 17 : 20), y, { s: fs }); };
      key(gy + 2, YEL, 'Iodine-131'); key(gy + (nar ? 22 : 30), CY, 'Xenon-131');
      K.txt(c, E, 'h = 8 d', px, gy + (nar ? 50 : 70), { s: fs, w: 600, c: '#b9c6da' });
      K.txt(c, E, left + ' left', px, gy + (nar ? 84 : 116), { s: nar ? 19 : 24, w: 800 });
      for (const [q, n, y] of [[1, 50, nar ? 116 : 160], [2, 25, nar ? 138 : 188]]) if (t >= q - 1e-6) K.txt(c, E, 'After ' + q * HL + ' d: ' + n, px, gy + y, { s: fs, w: 600, c: '#ffe680' });
      K.txt(c, E, 't = ' + (t * HL).toFixed(1) + ' d', E.W - 12, 10, { a: 'right', b: 'top' });
    },
  });
}
