/* sph3u-02-faster-current (puzzle of the day) */
/* SPH3U Ch 2: the same boat aims straight across the Rideau River, once with a slow current and once with a fast one, seen from above.
   Numbers: the boat's centre crosses 50 m of river at 2.5 m/s [N] through the water; currents 0.75 m/s [E] and 2.0 m/s [E].
   Crossing time 50 / 2.5 = 20.0 s both times. Drift 0.75 x 20 = 15 m and 2.0 x 20 = 40 m downstream. Arrows: 6 m of picture per 1 m/s. */
{
  const WR = 50, VB = 2.5, CUR = [0.75, 2.0], T = WR / VB, X0 = [8, 70], PAN = [[0, 58], [62, 120]], SC = 6;
  const pos = (i, t) => [X0[i] + CUR[i] * Math.min(t, T), VB * Math.min(t, T)];
  /* the crossing-a-river demo's boat from above (PotdArt.boatTop), bow across the river; the faint copies use its pale colours */
  const boat = (c, px, py, size, a = 1) => PotdArt.boatTop(c, px, py, 36 * size, -Math.PI / 2, a < 1 ? { a: 0.6, pale: true } : {});
  Potd.add({
    id: 'sph3u-02-faster-current', course: 'SPH3U', ch: 2, diff: 3, title: 'A faster current',
    q: 'With the fast current, how long does the crossing take?', lede: 'The same boat aims straight across the Rideau River on two days, once with a slow current and once with a fast one.',
    picks: [{ a: 'S', label: 'Same time' }, { a: 'L', label: 'Longer' }, { a: 'H', label: 'Shorter' }], right: 'S',
    ok: 'Right! It takes the same time.', no: 'Not quite. It takes the same time.',
    mis: 'The current doesn’t slow the trip across.', why: 'The current only pushes the boat downstream, so the motor alone sets the crossing time and the boat just lands farther down.',
    aria: 'The Rideau River seen from above, in two views side by side. In each, the same boat sits at a dock on the south bank, pointing straight across. The current arrow is short on the left, slow current, and long on the right, fast current.',
    view: { x: [-1, 121], y: [-10, 60] }, T, rate: 4, hold: 1.4, note: 'Seen from above', slow: 'Shown 4 times faster',
    setup(E) { E.bs = E.nar ? 0.85 : 1.15; E.Lh = 20.5 * E.bs / E.k; },
    still(c, E) {
      const K = E.K, { W, H, nar, k, X, Y } = E, yN = Y(WR + E.Lh), yS = Y(-E.Lh), sand = Math.max(5, k * 1.6);
      /* water, then the two banks: grass, a pale sand strip at the water, faint tufts and a few tree tops */
      K.bands(c, W, yN, yS, ['#1c566f', '#174c68', '#12405c', '#12405c', '#12405c', '#174c68', '#1c566f']);
      c.strokeStyle = 'rgba(190,220,255,.13)'; c.lineWidth = 1.2; for (let i = 0; i < 70; i++) { const x = W * K.sd(i + 3), y = yN + 8 + (yS - yN - 16) * K.sd(i + 50), l = nar ? 5 : 8; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + l / 2, y - 2, x + l, y); c.stroke(); }
      for (const [a, b, s] of [[0, yN - sand, yN], [yS, yS + sand, yS]]) { c.fillStyle = '#23402f'; c.fillRect(0, a === 0 ? 0 : b, W, a === 0 ? yN - sand : H - b); c.fillStyle = '#a08f66'; c.fillRect(0, a === 0 ? b : a, W, sand); c.strokeStyle = 'rgba(214,236,246,.4)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(0, s); c.lineTo(W, s); c.stroke(); }
      c.strokeStyle = '#3f6e4c'; c.lineWidth = 1; c.beginPath(); for (let i = 0; i < 90; i++) { const x = W * K.sd(i + 200), y = i % 2 ? (yN - sand - 4) * K.sd(i + 300) : yS + sand + 4 + (H - yS - sand - 4) * K.sd(i + 300); if (y < 4 || y > H - 2) continue; c.moveTo(x - 2, y); c.lineTo(x, y - 4); c.lineTo(x + 2, y); } c.stroke();
      const tree = (px, py, r) => { c.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * K.TAU, q = r * (1 + 0.09 * Math.cos(7 * a)); c[i ? 'lineTo' : 'moveTo'](px + q * Math.cos(a), py + q * Math.sin(a)); } c.closePath(); c.fillStyle = '#2c6241'; c.fill(); c.strokeStyle = '#4a8a61'; c.lineWidth = 1.2; c.stroke(); };
      const tr = nar ? 8 : 11; for (const fx of [0.3, 0.41, 0.66, 0.79]) if (yN - sand > tr * 2 + 6) tree(W * fx, (yN - sand) / 2 + 2, tr); for (const fx of [0.06, 0.44, 0.94]) if (H - yS - sand > tr * 2 + 6) tree(W * fx, (yS + sand + H) / 2, tr);
      /* a small dock beside each start, and the dark strip between the two views */
      for (const x0 of X0) { const l = X(x0) - (nar ? 18 : 26), w = nar ? 10 : 14, t = yS - (nar ? 16 : 22); K.box(c, l, t, w, yS + sand - t, '#94744a', '#5f4727', 1.2); c.strokeStyle = '#5f4727'; c.lineWidth = 0.8; c.beginPath(); for (let y = t + 4; y < yS + sand; y += 4) { c.moveTo(l, y); c.lineTo(l + w, y); } c.stroke(); c.fillStyle = 'rgba(255,255,255,.22)'; c.fillRect(l + 1, t + 1, 1.6, yS + sand - t - 2); for (const q of [l, l + w]) { K.disc(c, q, t + 2, nar ? 2.2 : 2.8, '#6b4f2e', '#3a2411', 1); K.disc(c, q - 0.5, t + 1.5, nar ? 0.8 : 1, '#a8865a'); } }
      const g0 = X(PAN[0][1]), g1 = X(PAN[1][0]); c.fillStyle = '#0d1626'; c.fillRect(g0, 0, g1 - g0, H); c.strokeStyle = 'rgba(223,230,242,.35)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(g0, 0); c.lineTo(g0, H); c.moveTo(g1, 0); c.lineTo(g1, H); c.stroke();
      /* which view is which, on the south bank */
      for (const [i, s] of [[0, 'Slow current'], [1, 'Fast current']]) K.txt(c, E, s, X((PAN[i][0] + PAN[i][1]) / 2), Math.min(H - 12, yS + sand + (nar ? 14 : 18)), { a: 'center' });
    },
    frame(c, E, S) {
      const K = E.K, { X, Y, k, nar, W } = E, going = S.st !== 'ask', time = going ? S.t : S.now * 4, yN = Y(WR + E.Lh), yS = Y(-E.Lh);
      /* the water drifts at each view's current */
      for (let i = 0; i < 2; i++) { const [a, b] = PAN[i], w = b - a; c.save(); c.beginPath(); c.rect(X(a), yN, X(b) - X(a), yS - yN); c.clip(); c.strokeStyle = 'rgba(200,228,255,.2)'; c.lineWidth = 1.4; c.beginPath();
        for (let j = 0; j < 9; j++) { const x = a + ((w * K.sd(j + 10 * i + 1) + CUR[i] * time) % w), y = Y(WR * (0.08 + 0.86 * K.sd(j + 10 * i + 40))); c.moveTo(X(x), y); c.lineTo(X(x) + k * 3, y); } c.stroke(); c.restore(); }
      /* current arrows */
      for (let i = 0; i < 2; i++) { const a = PAN[i][0] + 26, y = Y(6); K.arrow(c, X(a), y, X(a + CUR[i] * SC), y, '#22b8f0', nar ? 2.5 : 3); }
      if (going) {
        /* where it aimed: straight across from the dock */
        for (let i = 0; i < 2; i++) K.line(c, [[X(X0[i]), yS], [X(X0[i]), yN]], 'rgba(255,255,255,.3)', 1.4, [4, 6]);
        /* faint copies every 4 s, joined by level lines across both views */
        for (let s = 4; s <= S.t + 1e-9 && s < T; s += 4) { const p = pos(0, s), q = pos(1, s); K.line(c, [[X(p[0]) + 9, Y(p[1])], [X(q[0]) - 9, Y(q[1])]], 'rgba(255,255,255,.5)', 1.4, [5, 5]); }
        for (let s = 4; s <= S.t + 1e-9 && s < T; s += 4) for (let i = 0; i < 2; i++) { const p = pos(i, s); boat(c, X(p[0]), Y(p[1]), E.bs, 0.32); }
        if (S.t < T) { const p = pos(0, S.t), q = pos(1, S.t); K.line(c, [[X(p[0]) + 9, Y(p[1])], [X(q[0]) - 9, Y(q[1])]], '#fff', 1.8, [7, 5]); }
      }
      for (let i = 0; i < 2; i++) { const p = pos(i, going ? S.t : 0); boat(c, X(p[0]), Y(p[1]), E.bs); }
      /* before: the boat's own velocity, straight across */
      if (!going) for (let i = 0; i < 2; i++) { const x = X(X0[i]), y = Y(0) - 21 * E.bs - 3; K.arrow(c, x, y, x, y - VB * SC * k, '#3ddc84', nar ? 2.5 : 3); }
      /* when each landed */
      if (S.after >= 0) { c.globalAlpha = K.clamp(S.after * 2, 0, 1); for (let i = 0; i < 2; i++) { const p = pos(i, T), d = nar ? 14 : 20; K.txt(c, E, T.toFixed(1) + ' s', X(p[0]) + (i ? -d : d), Y(p[1]) - 4, { a: i ? 'right' : 'left' }); } c.globalAlpha = 1; }
      K.txt(c, E, 't = ' + Math.min(going ? S.t : 0, T).toFixed(1) + ' s', W - 12, 10, { a: 'right', b: 'top' });
    },
  });
}
