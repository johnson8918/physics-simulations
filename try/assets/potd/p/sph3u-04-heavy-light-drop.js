/* sph3u-04-heavy-light-drop (puzzle of the day) */
/* SPH3U Ch 4: two balls of the same size, a heavy one (4.0 kg) and a light one (0.40 kg), dropped together from 20 m on a lawn by the Rideau River, with air resistance.
   Model: the same drag on both at the same speed, F_air = b v^2 with b = 0.040 kg/m (same size and shape). a = g - (b/m) v^2, 1 ms steps.
   Terminal speeds: heavy sqrt(4.0 x 9.81 / 0.040) = 31.3 m/s, light 9.9 m/s. Landing (centre 0.9 m above the lawn): heavy 2.04 s, light 2.62 s (with no air both would take 1.97 s).
   Ghosts every 0.25 s (left out where one would overlap the ghost before it), with dashed lines joining the two balls at the same moment: the light ball falls behind. */
{
  const G = 9.81, H = 20, B = 0.04, MH = 4.0, ML = 0.4, DT = 0.001, XH = 0, XL = 4.0;
  const run = m => { const a = [0]; let v = 0, y = H; while (y > 0.9) { v += (G - B / m * v * v) * DT; y -= v * DT; a.push(H - y); } return a; };
  const DH = run(MH), DL = run(ML), TH = (DH.length - 1) * DT, TL = (DL.length - 1) * DT;
  /* a painted steel bar, as the demos draw stands: flat fill, a darker band, a light strip, a light outline */
  const bar = (c, l, t, w, h, col = '#4b5f80') => { const A = PotdArt, v = h > w; A.rbox(c, l, t, w, h, 1.5, col, null); c.fillStyle = A.shade(col, -0.3); if (v) c.fillRect(l + w * 0.62, t + 1, w * 0.38 - 1, h - 2); else c.fillRect(l + 1, t + h * 0.62, w - 2, h * 0.38 - 1); c.fillStyle = A.shade(col, 0.4); if (v) c.fillRect(l + 1.5, t + 2, Math.max(1.2, w * 0.16), h - 4); else c.fillRect(l + 2, t + 1.5, w - 4, Math.max(1.2, h * 0.16)); A.rbox(c, l, t, w, h, 1.5, null, '#dfe6f2', 1.3); };
  const fall = (D, t) => H - D[Math.min(D.length - 1, Math.round(t / DT))];
  Potd.add({
    id: 'sph3u-04-heavy-light-drop', course: 'SPH3U', ch: 4, diff: 5, title: 'Heavy and light, with air',
    q: 'Which ball lands first?', lede: 'Two balls of the same size are let go together. One is heavy and one is light. This time the air matters.',
    picks: [{ a: 'H', label: 'Heavy ball', dot: '#ffd60a' }, { a: 'S', label: 'Same time' }, { a: 'L', label: 'Light ball', dot: '#22b8f0' }], right: 'H',
    ok: 'Right! The heavy ball lands first.', no: 'Not quite. The heavy ball lands first.',
    mis: 'With air resistance, heavier really does fall faster.', why: 'Both feel the same air resistance at the same speed, but it is a much bigger share of the light ball’s weight, so it slows the light ball more.',
    aria: 'At night on a lawn by the Rideau River, a tall stand holds two balls of the same size side by side, 20 m up: a yellow heavy ball, H, and a cyan light ball, L.',
    view: { x: [-6.8, 11.2], y: [-2.8, 26.4] }, T: TL, rate: 0.5, hold: 1.4, note: 'With air resistance',
    still(c, E) {
      const K = E.K, { W, nar, k, X, Y } = E, gy = Y(0);
      K.night(c, E, { fb: Y(3.2), river: gy, moon: [W * 0.82, nar ? 36 : 46], clouds: [[0.55, nar ? 32 : 34, nar ? 0.4 : 0.62, 1, 1], [0.86, nar ? 110 : 140, nar ? 0.34 : 0.5, 2, 0]] });
      K.lawn(c, E, gy); K.pine(c, X(-6.0), gy + 1, Math.max(k * 7, 50) / 44); K.oak(c, X(8.6), gy + 1, Math.max(k * 5.5, 46) / 38); K.bush(c, X(6.6), gy + 1, k / 14);
      /* the stand: a post, an arm across the top */
      const m = nar ? 0.95 : 1.2, post = X(-3.0), arm = Y(H) - E.r - 16 * m;
      bar(c, post - 4.5 * m, arm, 9 * m, gy - 7 * m - arm, '#3a4b68');
      const br = [[post + 4.5 * m, arm + 21 * m], [post + 21 * m, arm + 4 * m]]; PotdArt.seg(c, br, '#dfe6f2', 5 * m); PotdArt.seg(c, br, '#3a4b68', 3 * m);
      bar(c, post - 4.5 * m, arm - 4 * m, X(XL) + 18 * m - post + 4.5 * m, 8 * m);
      for (const q of [post, X(XL) + 13 * m]) K.disc(c, q, arm, 1.6 * m, '#c3cfe2');
      PotdArt.rbox(c, post - 16 * m, gy - 7 * m, 32 * m, 7 * m, 2, '#46556e', '#a9b8ce', 1.2); c.fillStyle = '#5a6b86'; c.fillRect(post - 14 * m, gy - 6 * m, 28 * m, 1.6 * m); for (const q of [-11, 11]) K.disc(c, post + q * m, gy - 3.2 * m, 1.5 * m, '#c3cfe2');
    },
    frame(c, E, S) {
      const K = E.K, { X, Y, r, nar, k, W } = E, go = S.st !== 'ask', t = S.t, m = nar ? 0.95 : 1.2, arm = Y(H) - r - 16 * m;
      /* each ball's clamp: a rod and two jaws, opening once they are let go */
      for (const xb of [XH, XL]) { const xa = X(xb), y = Y(H), o = go ? r * 0.55 : 0; bar(c, xa - 2.5 * m, arm + 4 * m, 5 * m, y - r - 4 * m - arm - 4 * m, '#3a4b68');
        for (const s of [-1, 1]) { const p = [[xa + s * 2.5 * m, y - r - 4 * m], [xa + s * (r * 0.9 + o), y - r * 0.2 - o * 0.5]]; K.line(c, p, K.EDGE, 3.2 * m); K.line(c, p, '#5d7196', 1.4 * m); } }
      const yh = fall(DH, t), yl = fall(DL, t);
      /* ghosts every 0.25 s (one is left out where it would overlap the ghost before it or the ball), and dashed lines joining ghosts of the same moment */
      if (go) { const gs = []; let lh = Y(H), ll = Y(H); for (let s = 0.25; s <= t + 1e-9; s += 0.25) { const a = Y(fall(DH, s)), b = Y(fall(DL, s)), ph = s < TH && a - lh > 2 * r + 2 && Y(yh) - a > 2 * r + 2, pl = s < TL && b - ll > 2 * r + 2 && Y(yl) - b > 2 * r + 2; if (ph) lh = a; if (pl) ll = b; gs.push([a, b, ph, pl]); }
        for (const [a, b, ph, pl] of gs) if (ph && pl) K.line(c, [[X(XH) + r, a], [X(XL) - r, b]], 'rgba(255,255,255,.5)', 1.4, [5, 5]);
        for (const [a, b, ph, pl] of gs) { if (ph) K.ball(c, E, X(XH), a, '#ffd60a', '', 0.32); if (pl) K.ball(c, E, X(XL), b, '#22b8f0', '', 0.32); } }
      if (go && t < TH) K.line(c, [[X(XH) + r, Y(yh)], [X(XL) - r, Y(yl)]], '#fff', 2, [7, 5]);
      K.ball(c, E, X(XH), Y(yh), '#ffd60a', 'H'); K.ball(c, E, X(XL), Y(yl), '#22b8f0', 'L');
      /* when each landed */
      for (const [xb, T0, al, dx] of [[XH, TH, 'right', r], [XL, TL, 'left', -r]]) if (go && t >= T0 - 1e-6) { c.globalAlpha = K.clamp((t - T0) * 4 + (S.after > 0 ? 1 : 0), 0, 1); K.txt(c, E, T0.toFixed(2) + ' s', X(xb) + dx, Y(-1.7), { a: al }); c.globalAlpha = 1; }
      K.txt(c, E, 't = ' + t.toFixed(2) + ' s', W - 12, 10, { a: 'right', b: 'top' });
    },
    hit(x, y, E) { const d = m => Math.hypot(x - E.X(m), y - E.Y(H)); return d(XH) < E.r + 16 ? 'H' : d(XL) < E.r + 16 ? 'L' : null; },
  });
}
