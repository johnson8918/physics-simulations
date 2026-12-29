/* sph3u-07-heated-half-life (puzzle of the day) */
/* SPH3U Ch 7: two identical radioactive samples, 40 nuclei each, half-life h = 2.6 min; one at 20 °C, one in a Bunsen flame (about 900 °C).
   Decay happens in the nucleus, so heat does not change it: both follow the same schedule (the i-th decay at t = h·log2(40/(39.5 − i)),
   20 left at h and 10 at 2h), each in its own random order. Shown over 2h = 5.2 min, sped up. */
{
  const N = 40, HL = 2.6, sd = Potd.kit.sd, YEL = '#ffd60a', CY = '#22b8f0';
  const sched = s0 => { const a = [...Array(N).keys()]; for (let i = N - 1; i > 0; i--) { const j = Math.floor(sd(i * 1.53 + s0) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } const td = new Array(N).fill(Infinity); for (let i = 0; i < N; i++) { const t = Math.log2(N / (N - i - 0.5)); if (t > 2) break; td[a[i]] = t; } return td; };
  const TD = [sched(2.2), sched(9.7)];
  const lay = E => { const { W, H, nar } = E; return { bx: [0.27 * W, 0.72 * W], top: (nar ? 0.36 : 0.32) * H, bot: (nar ? 0.62 : 0.6) * H, w0: nar ? 104 : 156, w1: nar ? 82 : 124, bench: 0.82 * H, s: nar ? 9.5 : 14.5, r: nar ? 3.5 : 5.2 }; };
  /* a glazed crucible (basin), drawn in the demos' flat style and seen a little from above, so its rim is an ellipse and every ring round it (the base, the red-hot band,
     the window's lower edge) is the front half of an ellipse of the same shape (ry = 0.13 of the radius), dipping in the middle; its lowest point sits on the gauze.
     A lip with a light top, the body with a darker side band and a light streak, a dark window onto the inside; hot = 1 tints it warm with a red-hot base */
  const AR = window.PotdArt, KY = 0.13;
  const cruc = (c, K, L, x, col, hot = 0) => { const h0 = L.w0 / 2, h1 = L.w1 / 2, top = L.top, ry1 = h1 * KY, bot = L.bot - ry1, ht = bot - top;
    /* the half-width of the wall at height v, and the front arc of the ring there, inset by d */
    const hw = v => h1 + (h0 - h1) * (bot - v) / ht, front = (v, d = 0, rev) => { const r = hw(v) - d, n = 24; for (let j = 0; j <= n; j++) { const i = rev ? n - j : j, q = -Math.PI / 2 + Math.PI * i / n; c.lineTo(x + r * Math.sin(q), v + r * KY * Math.cos(q)); } };
    const body = () => { c.beginPath(); c.moveTo(x - h0, top); c.lineTo(x - h1, bot); front(bot); c.lineTo(x + h0, top); c.closePath(); };
    body(); c.fillStyle = col; c.fill(); c.save(); body(); c.clip(); c.fillStyle = AR.shade(col, -0.22); c.fillRect(x + h1 * 0.45, top, h0, ht + 2 * ry1); c.fillStyle = 'rgba(10,16,29,.12)'; c.fillRect(x - h0, top, h0 * 0.14, ht + 2 * ry1);
    c.fillStyle = 'rgba(255,255,255,.45)'; c.fillRect(x - h0 * 0.86, top + 8, Math.max(2, L.w0 * 0.03), ht - 6);
    if (hot) { const v = bot - ht * 0.16; c.beginPath(); c.moveTo(x - hw(v) - 2, v); front(v, -2); c.lineTo(x + h0, bot + 2 * ry1); c.lineTo(x - h0, bot + 2 * ry1); c.closePath(); c.fillStyle = 'rgba(255,110,50,.75)'; c.fill(); }
    c.restore(); body(); c.strokeStyle = K.INK; c.lineWidth = 1.6; c.stroke();
    /* the dark window onto the inside: its top is the rim's far edge, its lower edge a ring near the base */
    const rw = h0 - 4, wb = bot - 6; c.beginPath(); c.ellipse(x, top, rw, rw * KY, 0, Math.PI, 0); c.lineTo(x + hw(wb) - 6, wb); front(wb, 6, true); c.closePath(); c.fillStyle = '#16213a'; c.fill();
    /* the rolled lip: a ring all round the top */
    const lx = h0 + 3.5, ly = lx * KY; c.beginPath(); c.ellipse(x, top, lx, ly, 0, 0, Math.PI * 2); c.strokeStyle = K.INK; c.lineWidth = 7.4; c.stroke(); c.strokeStyle = AR.shade(col, 0.25); c.lineWidth = 4.4; c.stroke();
    c.beginPath(); c.ellipse(x, top - 1, lx, ly, 0, Math.PI * 1.08, Math.PI * 1.92); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 1.3; c.stroke(); };
  Potd.add({
    id: 'sph3u-07-heated-half-life', course: 'SPH3U', ch: 7, diff: 3, title: 'Heating a radioactive sample',
    q: 'Heat the sample in a flame. What happens to its half-life?', lede: 'Two identical radioactive samples start with 40 nuclei each. One sits in a Bunsen flame.',
    picks: [{ a: 'A', label: 'Shorter' }, { a: 'B', label: 'Unchanged' }, { a: 'C', label: 'Longer' }], right: 'B',
    ok: 'Right! The half-life is unchanged.', no: 'Not quite. The half-life is unchanged.',
    mis: 'Heat doesn’t change how fast nuclei decay.', why: 'Heat speeds up whole atoms, but decay happens deep inside the nucleus, so both samples halve every 2.6 min.',
    aria: 'Two crucibles on a lab bench each hold 40 yellow nuclei. The left one sits on a stand at 20 °C, and the right one sits over a Bunsen burner flame at about 900 °C.',
    view: { x: [0, 16], y: [0, 10.4] }, T: 2, rate: 0.4, hold: 1.4, note: '', slow: 'Time sped up',
    still(c, E) {
      const K = E.K, { W, H, nar } = E, L = lay(E), m = nar ? 0.95 : 1.2; K.lab(c, E); K.bench(c, E, L.bench, { a: 0.03 * W, b: 0.97 * W });
      /* left: a tripod stand; right: a tripod over a Bunsen burner (the art library's pieces, from the heating demos) */
      for (const x of L.bx) AR.tripod(c, x, L.bench, L.w1 + 22 * m, L.bench - L.bot - 1);
      const bt = L.bench - (L.bench - L.bot) * 0.68;
      E.bt = bt;
    },
    frame(c, E, S) {
      const K = E.K, { W, nar } = E, L = lay(E), t = S.t, fs = nar ? 13 : 15, x = L.bx[1], bs = (L.bench - E.bt) * 60 / 46, fl = 1 + 0.06 * Math.sin(S.now * 13) + 0.04 * Math.sin(S.now * 21);
      /* the burner and its flame, reaching up to the crucible's base */
      AR.burner(c, x, L.bench, bs, { flame: Math.min(1, (E.bt - L.bot + 4) / (38 * bs / 60)) * fl, t: S.now });
      cruc(c, K, L, L.bx[0], '#d7dde7'); cruc(c, K, L, L.bx[1], '#e8a27a', 1);
      for (let j = 0; j < 2; j++) {
        let left = 0; const cx = L.bx[j], y0 = L.top + 6 + (L.bot - L.top - 12 - 4 * L.s) / 2;
        for (let i = 0; i < N; i++) { const gx = cx + ((i % 8) - 3.5) * L.s, gy = y0 + Math.floor(i / 8) * L.s, gone = TD[j][i] <= t; if (!gone) left++; K.disc(c, gx, gy, L.r, gone ? CY : YEL, K.INK, 1);
          const e = t - TD[j][i]; if (gone && e < 0.14 && S.st !== 'done') { c.globalAlpha = 1 - e / 0.14; K.disc(c, gx, gy, L.r + 2 + e / 0.14 * L.r * 1.4, null, '#fff', 1.2); c.globalAlpha = 1; } }
        K.txt(c, E, j ? 'About 900 °C' : '20 °C', cx, L.top - (nar ? 40 : 50), { a: 'center', s: fs, w: 600, c: j ? '#ffc6a8' : '#b9c6da' });
        K.txt(c, E, left + ' left', cx, L.top - (nar ? 19 : 24), { a: 'center', s: nar ? 15 : 18, w: 800 });
      }
      K.txt(c, E, 't = ' + (t * HL).toFixed(1) + ' min', W - 12, 10, { a: 'right', b: 'top' });
    },
  });
}
