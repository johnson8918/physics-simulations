/* sph3u-08-slinky-longitudinal (puzzle of the day) */
/* SPH3U Ch 8: a slinky pushed in and out along its length carries a longitudinal wave. Three pictures: 1 coils weave up and down (transverse),
   2 coils bunch and spread along the length (longitudinal), 3 coils piled at the far end (as if the coils travelled with the wave).
   Picture 2 then plays: each coil moves back and forth u = U sin(360°(f t − x/λ)) about its own place (U·k = 0.55, so the gaps go from 0.45 to 1.55 of normal),
   while the compressions travel right at v = fλ. One coil is marked and only moves back and forth. f = 1 Hz, shown for 3 periods. */
{
  const ROWF = [0.3, 0.56, 0.82], IDS = ['1', '2', '3'], F = 1;
  const lay = E => { const { W, H, nar } = E, n = nar ? 26 : 34, x0 = (nar ? 0.18 : 0.15) * W, x1 = 0.95 * W; return { n, x0, x1, s: (x1 - x0) / (n - 1), ys: ROWF.map(f => f * H), hc: nar ? 24 : 32, lam: 0.33 * W, bx: nar ? 16 : 22, mark: Math.round(n * 0.52) }; };
  const coilsAt = (L, row, t) => {
    const k = 2 * Math.PI / L.lam, U = 0.55 / k, A = L.hc * 0.42;
    return Array.from({ length: L.n }, (_, i) => { const x = L.x0 + i * L.s;
      if (row === 0) return [x, A * Math.sin(k * x - 0.6)];
      if (row === 1) return [x + U * Math.sin(2 * Math.PI * F * t - k * (x - L.x0) + 1.2), 0];
      const q = i / (L.n - 1); return [L.x0 + (L.x1 - L.x0) * (1 - (1 - q) ** 3), 0]; });
  };
  /* one turn of the coil, as the spring bench demo draws its spring: the far half darker, the near half bright with a thin shine */
  const coil = (c, K, x, y, hc, a) => { const half = (a0, a1, col, w) => { c.beginPath(); c.ellipse(x, y, hc * 0.14, hc / 2, 0, a0, a1); c.strokeStyle = col; c.lineWidth = w; c.stroke(); };
    half(Math.PI / 2, Math.PI * 1.5, K.INK, 3.4); half(Math.PI / 2, Math.PI * 1.5, '#7c8ca6', 1.7); half(-Math.PI / 2, Math.PI / 2, K.INK, 3.8); half(-Math.PI / 2, Math.PI / 2, '#d3dcea', 2); half(-Math.PI / 2.6, Math.PI / 6, 'rgba(255,255,255,.75)', 0.7); };
  Potd.add({
    id: 'sph3u-08-slinky-longitudinal', course: 'SPH3U', ch: 8, diff: 2, title: 'Pushing a slinky in and out',
    q: 'Which picture shows the wave in the slinky?', lede: 'One end of a stretched slinky is pushed in and out along its length.',
    picks: IDS.map(n => ({ a: n, label: 'Picture ' + n, n })), right: '2',
    ok: 'Right! Picture 2, a longitudinal wave.', no: 'Not quite. Picture 2, a longitudinal wave.',
    mis: 'Pushing along the length makes a longitudinal wave.', why: 'Each coil moves back and forth along the slinky, making compressions and rarefactions that travel while the coils stay put.',
    aria: 'Three pictures of a stretched slinky held at its left end. In 1 the coils weave up and down, in 2 the coils bunch together and spread apart along its length, and in 3 the coils are piled up at the far end.',
    view: { x: [0, 16], y: [0, 10.4] }, T: 3, rate: 0.6, hold: 1.4, note: '',
    still(c, E) { E.K.lab(c, E); },
    frame(c, E, S) {
      const K = E.K, { W, nar } = E, L = lay(E), t = S.t, play = S.st !== 'ask', fs = nar ? 13 : 15;
      for (let r = 0; r < 3; r++) {
        const y = L.ys[r], pts = coilsAt(L, r, r === 1 ? t : 0), dim = play && r !== 1 ? (IDS[r] === S.pick ? 0.55 : 0.3) : 1;
        c.globalAlpha = dim;
        /* the handle at the left end moves with the first coil */
        const hx = pts[0][0] - L.hc * 0.14 - 3, hy = y + pts[0][1];
        /* a wooden handle (shaded like the demos' blocks), with a steel clip that holds the first coil */
        const AR = window.PotdArt, hh = L.hc * 0.44; AR.block(c, hx - L.bx / 2, hy + hh / 2, L.bx, hh, { col: '#b07c4a', lw: 1.4 }); AR.seg(c, [[hx - L.bx * 0.8, hy - hh * 0.05], [hx - L.bx * 0.3, hy - hh * 0.05]], '#7a5536', 1); AR.rbox(c, hx - 2, hy - hh * 0.32, 5, hh * 0.64, 1.5, '#aebacb', AR.INK, 1);
        for (const [x, dy] of pts) coil(c, K, x, y + dy, L.hc, 1);
        K.line(c, pts.map(([x, dy]) => [x, y + dy + L.hc / 2]), 'rgba(195,204,218,.5)', 1.2);
        c.globalAlpha = play && r !== 1 && IDS[r] !== S.pick ? 0.45 : 1; K.badge(c, E, IDS[r], nar ? 14 : 18, y, play && IDS[r] === S.pick); c.globalAlpha = 1;
      }
      /* in picture 2, one marked coil and how far it moves */
      const y2 = L.ys[1], k = 2 * Math.PI / L.lam, U = 0.55 / k, mx = L.x0 + L.mark * L.s, pts = coilsAt(L, 1, t);
      if (play) { const ty = y2 + L.hc / 2 + 6; K.line(c, [[mx - U, ty], [mx + U, ty]], 'rgba(255,255,255,.6)', 1.5, [4, 4]); K.line(c, [[mx, ty - 4], [mx, ty + 4]], 'rgba(255,255,255,.75)', 1.5); }
      K.disc(c, pts[L.mark][0], y2 - L.hc / 2, nar ? 4.5 : 5.5, '#ffd60a', K.INK, 1.4);
      if (S.after >= 0) {
        /* label the tightest and loosest spots of picture 2 (as it stands at the end) */
        let lo = 3, hi = 3; for (let i = 3; i < L.n - 4; i++) { if (Math.abs(i - L.mark) < 5) continue; const g = pts[i + 1][0] - pts[i][0]; if (g < pts[lo + 1][0] - pts[lo][0]) lo = i; if (g > pts[hi + 1][0] - pts[hi][0]) hi = i; }
        c.globalAlpha = K.clamp(S.after * 2, 0, 1); const cx = (pts[lo][0] + pts[lo + 1][0]) / 2, rx = (pts[hi][0] + pts[hi + 1][0]) / 2, half = s0 => K.txt(c, E, s0, -999, -999, { s: fs }) / 2;
        K.txt(c, E, 'compression', K.clamp(cx, half('compression') + 6, W - half('compression') - 6), y2 - L.hc / 2 - (nar ? 12 : 15), { a: 'center', s: fs, c: '#ffe680' });
        K.txt(c, E, 'rarefaction', K.clamp(rx, half('rarefaction') + 6, W - half('rarefaction') - 6), y2 + L.hc / 2 + (nar ? 20 : 24), { a: 'center', s: fs, c: '#9fe0ff' }); c.globalAlpha = 1;
      }
    },
    hit(x, y, E) { const L = lay(E); for (let r = 0; r < 3; r++) if (Math.abs(y - L.ys[r]) < (L.ys[1] - L.ys[0]) / 2) return IDS[r]; return null; },
  });
}
