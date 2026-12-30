/* sph3u-02-drop-vs-fire (puzzle of the day) */
/* SPH3U Ch 2: ball A dropped and ball B fired sideways from 20 m above the Ottawa River. Model puzzle: a cliff scene with the projectile page's launcher. */
{
  const G = 9.81, H = 20, VB = 12, T = Math.sqrt(2 * H / G);
  Potd.add({
    id: 'sph3u-02-drop-vs-fire', course: 'SPH3U', ch: 2, diff: 3, title: 'Dropped or fired sideways',
    q: 'Which ball hits the river first?', lede: 'Ball A is dropped just as ball B is fired sideways, from the same height.',
    picks: [{ a: 'A', label: 'Ball A', dot: '#ffd60a' }, { a: 'B', label: 'Ball B', dot: '#22b8f0' }, { a: 'S', label: 'Same time' }], right: 'S',
    ok: 'Right! They land at the same time.', no: 'Not quite. They land at the same time.',
    mis: 'Sideways speed doesn’t change the fall time.', why: 'Gravity gives both balls the same downward acceleration, so they stay level all the way down.',
    aria: 'At night, an arm reaches out from the top of a cliff over the Ottawa River. Ball A hangs from a clamp on the arm, and ball B sits in a launcher beside it, at the same height, pointing sideways.',
    view: { x: [-13, 32], y: [-3.6, 29] }, T, rate: 0.5, hold: 1.3,
    setup(E) { const m = E.nar ? 0.95 : 1.2; E.EX = -(E.r / E.k + 1.1); E.PX = E.EX - 2.2; E.XB = Math.max(5, (2 * E.r + 13 * m + 9) / E.k); E.m = m; },
    pos(E, b, q) { q = Math.min(q, T); return [b === 'A' ? 0 : E.XB + VB * q, H - G * q * q / 2]; },
    still(c, E) {
      const K = E.K, { W, H: Hc, nar, k, X, Y } = E, fb = Y(3.6), top = Y(18.5);
      K.night(c, E, { fb, moon: [W * (nar ? 0.62 : 0.6), nar ? 40 : 52], tower: X(22.5), water: x => x > X(E.EX), clouds: [[0.36, nar ? 34 : 30, nar ? 0.42 : 0.7, 1, 1], [0.86, nar ? 86 : 104, nar ? 0.42 : 0.72, 0, 0], [0.72, Y(10.5), nar ? 0.3 : 0.5, 2, 1]] });
      /* trees on top, then the cliff (the shared PotdArt.cliff: the muon race game's rock), its grass in front of their trunks; its foot in the river */
      const ph = nar ? 46 : 66, lx = X(E.PX) - ph * 0.45; K.pine(c, lx - ph * 1.05, top + 1, Math.max(k * 7.2, ph * 1.05) / 44); K.oak(c, lx - ph * 0.35, top + 1, Math.max(k * 5.4, ph * 0.85) / 38);
      PotdArt.cliff(c, { x: X(E.EX), top, foot: Y(0), to: -20, ground: 'water', bottom: Hc + 20, seed: 1 });
    },
    frame(c, E, S) {
      const K = E.K, P = this, { X, Y, r, nar, k, m } = E, going = S.st !== 'ask', y = Y(H), xa = X(0), xb = X(E.XB), R = r + 13 * m, arm = y - R - 9 * m, post = X(E.PX), th = 8 * m, top = Y(18.5);
      /* the stand: a plain arm in the projectile page's colours, A's clamp, and B's launcher hung from it */
      K.box(c, post - 12 * m, top - 7 * m, 24 * m, 7 * m, '#3a4b68'); K.box(c, post - 4.5 * m, arm, 9 * m, top - 7 * m - arm, '#3a4b68'); K.box(c, post - 4.5 * m, arm - th / 2, xb + R * 0.5 - post + 4.5 * m, th, '#4b5f80');
      K.line(c, [[post + 4.5 * m, arm + 22 * m], [post + 26 * m, arm + th / 2]], K.EDGE, 1.8);
      K.box(c, xa - 2.5 * m, arm + th / 2, 5 * m, y - r - 4 * m - arm - th / 2, '#3a4b68'); const o = going ? r * 0.55 : 0;
      for (const s of [-1, 1]) { const p = [[xa + s * 2.5 * m, y - r - 4 * m], [xa + s * (r * 0.9 + o), y - r * 0.2 - o * 0.5]]; K.line(c, p, K.EDGE, 3.2 * m); K.line(c, p, '#5d7196', 1.4 * m); }
      K.box(c, xb - 4.5 * m, arm + th / 2, 9 * m, y - R - arm - th / 2 + 1, '#3a4b68'); K.launcher(c, E, xb, y, 0);
      /* faint copies every 0.25 s, joined by dashed level lines */
      if (going) { for (let s = 0.25; s <= S.t + 1e-9 && s < T; s += 0.25) { const a = P.pos(E, 'A', s), b = P.pos(E, 'B', s); K.line(c, [[X(a[0]) + r, Y(a[1])], [X(b[0]) - r, Y(b[1])]], 'rgba(255,255,255,.55)', 1.5, [5, 5]); }
        for (let s = 0.25; s <= S.t + 1e-9 && s < T; s += 0.25) { const a = P.pos(E, 'A', s), b = P.pos(E, 'B', s); K.ball(c, E, X(a[0]), Y(a[1]), '#ffd60a', '', 0.32); K.ball(c, E, X(b[0]), Y(b[1]), '#22b8f0', '', 0.32); } }
      const a = P.pos(E, 'A', S.t), b = P.pos(E, 'B', S.t);
      if (S.t < T) { if (going) K.line(c, [[X(a[0]) + r, Y(a[1])], [X(b[0]) - r, Y(b[1])]], '#fff', 2, [7, 5]); K.ball(c, E, X(a[0]), Y(a[1]), '#ffd60a', 'A'); K.ball(c, E, X(b[0]), Y(b[1]), '#22b8f0', 'B'); }
      if (!going) { const x0 = xb + r + 5 * m + 4; K.arrow(c, x0, y, x0 + Math.max(k * 3, 34), y); }
      /* splashes, and when each ball landed */
      if (S.after >= 0) for (const mx of [0, E.XB + VB * T]) { const x = X(mx); K.splash(c, E, x, Y(0), S.after); c.globalAlpha = K.clamp(S.after * 2, 0, 1); const lab = T.toFixed(2) + ' s'; c.font = `700 ${nar ? 13 : 15}px "Hanken Grotesk",system-ui`; K.txt(c, E, lab, Math.min(x, E.W - c.measureText(lab).width / 2 - 10), Y(-2.2), { a: 'center' }); c.globalAlpha = 1; }
      K.txt(c, E, 't = ' + Math.min(S.t, T).toFixed(2) + ' s', E.W - 12, 10, { a: 'right', b: 'top' });
    },
    hit(x, y, E) { const d = m => Math.hypot(x - E.X(m), y - E.Y(H)); return d(0) < E.r + 16 ? 'A' : d(E.XB) < E.r + 16 ? 'B' : null; },
  });
}
