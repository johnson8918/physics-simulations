/* sph3u-07-random-atom (puzzle of the day) */
/* SPH3U Ch 7: decay of one atom is random. The same sample (48 atoms on a laptop, 40 on a phone) is run three times for 2h each.
   In every run the crowd follows the half-life exactly (the i-th decay at t = h·log2(n/(n − 0.5 − i)), so half gone at h, three quarters at 2h)
   in a new random order, but the circled atom decays at 0.35h in run 1, at 1.55h in run 2 and not at all before 2h in run 3. Sped up. */
{
  const sd = Potd.kit.sd, YEL = '#ffd60a', CY = '#22b8f0', GO = [0.35, 1.55, null], RUN = 2.2;
  const runs = {};
  function sched(n, ring, run) {
    const key = n + ':' + run; if (runs[key]) return runs[key];
    let a = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { const j = Math.floor(sd(i * 1.91 + run * 17.3 + 3) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    const ts = []; for (let i = 0; i < n; i++) ts.push(Math.log2(n / (n - i - 0.5)));
    a = a.filter(i => i !== ring); let k; if (GO[run] == null) k = n - 1; else { k = 0; ts.forEach((t, i) => { if (Math.abs(t - GO[run]) < Math.abs(ts[k] - GO[run])) k = i; }); }
    a.splice(k, 0, ring); const td = new Array(n).fill(Infinity); a.forEach((id, i) => { if (ts[i] <= 2) td[id] = ts[i]; });
    return (runs[key] = td);
  }
  const lay = E => { const { W, H, nar } = E, cols = nar ? 10 : 12, rows = 4, s = nar ? 23 : 29; return { cols, n: cols * rows, s, r: nar ? 7.5 : 9, gx: (W - (cols - 1) * s) / 2, gy: nar ? 46 : 54, ring: cols + Math.floor(cols / 2) - 1, ly: nar ? [164, 196, 228] : [208, 250, 292], lx0: nar ? 62 : 96, lx1: W - (nar ? 64 : 104) }; };
  Potd.add({
    id: 'sph3u-07-random-atom', course: 'SPH3U', ch: 7, diff: 3, title: 'When one atom decays',
    q: 'When will the circled atom decay?', lede: 'Every atom in this sample is the same kind. The half-life is h.',
    picks: [{ a: 'A', label: 'At t = h' }, { a: 'B', label: 'At t = 2h' }, { a: 'C', label: 'Can’t tell' }], right: 'C',
    ok: 'Right! You can’t tell. Decay is random.', no: 'Not quite. You can’t tell. Decay is random.',
    mis: 'Half-life is about the crowd, not one atom.', why: 'In three identical runs the circled atom decayed early, late and not at all, yet half the sample went each h.',
    aria: 'A grid of identical yellow atoms with one circled, above three empty timelines labelled run 1, run 2 and run 3, each marked 0, h and 2h.',
    view: { x: [0, 16], y: [0, 10.4] }, T: 3 * RUN, rate: 1, hold: 1.4, note: '', slow: 'Time sped up',
    still(c, E) { E.K.lab(c, E); },
    frame(c, E, S) {
      const K = E.K, { W, nar } = E, L = lay(E), fs = nar ? 13 : 15, going = S.st !== 'ask';
      const run = going ? Math.min(2, Math.floor(S.t / RUN + 1e-9)) : -1, tau = going ? Math.min(2, S.t - run * RUN) : 0, td = run >= 0 ? sched(L.n, L.ring, run) : null;
      for (let i = 0; i < L.n; i++) {
        const x = L.gx + (i % L.cols) * L.s, y = L.gy + Math.floor(i / L.cols) * L.s, gone = td && td[i] <= tau;
        K.disc(c, x, y, L.r, gone ? CY : YEL, K.INK, 1.3);
        const e = td ? tau - td[i] : 9; if (gone && e < 0.12 && S.st !== 'done') { c.globalAlpha = 1 - e / 0.12; K.disc(c, x, y, L.r + 2 + e / 0.12 * L.r, null, '#fff', 1.4); c.globalAlpha = 1; }
        if (i === L.ring) { c.setLineDash([4, 3]); K.disc(c, x, y, L.r + 5, null, '#ffffff', 1.8); c.setLineDash([]); }
      }
      /* three timelines, 0 to 2h, with a mark where the circled atom went */
      const X = q => K.mix(L.lx0, L.lx1, q / 2);
      for (let j = 0; j < 3; j++) {
        const y = L.ly[j], on = j === run && S.st === 'play';
        K.txt(c, E, 'Run ' + (j + 1), nar ? 12 : 22, y, { s: fs, w: on ? 800 : 600, c: on ? '#ffffff' : '#b9c6da' });
        K.line(c, [[X(0), y], [X(2), y]], 'rgba(233,238,246,.55)', 2);
        for (const q of [0, 1, 2]) K.line(c, [[X(q), y - 5], [X(q), y + 5]], 'rgba(233,238,246,.7)', 1.6);
        if (j < run || (j === run && going)) {
          const end = j < run ? 2 : tau; K.line(c, [[X(0), y], [X(end), y]], '#ffd60a', 3);
          const g = GO[j]; if (g != null && g <= end) { K.disc(c, X(g), y, nar ? 6 : 7, CY, '#ffffff', 1.8); }
          if (j === run && j < 3 && end < 2) K.disc(c, X(end), y, 3.5, '#ffd60a', K.INK, 1);
          if (g == null && end >= 2) K.txt(c, E, 'not yet', X(2) + 10, y, { s: fs, w: 600, c: '#ffe680' });
        }
      }
      const yb = L.ly[2] + (nar ? 17 : 20); for (const [q, s0] of [[0, '0'], [1, 'h'], [2, '2h']]) K.txt(c, E, s0, X(q), yb, { a: 'center', s: fs, w: 600, c: '#b9c6da' });
      if (S.st === 'play') K.txt(c, E, 'Run ' + (run + 1) + ' of 3', W - 12, 10, { a: 'right', b: 'top' });
    },
  });
}
