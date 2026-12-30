/* sph3u-06-mix-water (puzzle of the day) */
/* SPH3U Ch 6: an insulated tank holds 1.0 kg of water at 80 °C and 1.0 kg at 20 °C, kept apart by a divider. With the divider out, heat lost by the hot water = heat gained by the cold:
   mc(80 − T) = mc(T − 20), so T = 50 °C, halfway, since the masses and c are equal. The dots stand for water particles: fast in the hot water, slow in the cold, the same speed once mixed. */
{
  const K = Potd.kit;
  /* art from the coffee and heating-curve demos (PotdArt): thermometer, particles */
  /* a foam wall: white foam with beads, a shaded inner side, a light outline */
  function foam(c, K, l, t, w, h, inner) { const A = PotdArt; c.fillStyle = '#cfd8e5'; c.fillRect(l, t, w, h); c.fillStyle = '#a9b6c9'; if (inner > 0) c.fillRect(l + w * 0.6, t, w * 0.4, h); else if (inner < 0) c.fillRect(l, t, w * 0.4, h); else c.fillRect(l, t + h * 0.55, w, h * 0.45);
    for (let i = 0; i < Math.round(w * h / 90); i++) K.disc(c, l + 2 + (w - 4) * K.sd(i * 3 + l), t + 2 + (h - 4) * K.sd(i * 7 + t), 1.1 + 0.6 * K.sd(i), 'rgba(255,255,255,.55)', 'rgba(120,136,160,.5)', 0.6);
    c.strokeStyle = '#f1f5fb'; c.lineWidth = 1.3; c.strokeRect(l, t, w, h); }
  const N = 26, tri = v => { v = ((v % 2) + 2) % 2; return v < 1 ? v : 2 - v; };
  Potd.add({
    id: 'sph3u-06-mix-water', course: 'SPH3U', ch: 6, diff: 2, title: 'Mixing hot and cold water',
    q: 'What temperature does the mixture reach?', lede: 'Equal masses of water at 80 °C and 20 °C sit in an insulated tank, kept apart by a divider. The divider is pulled out.',
    picks: [{ a: '50', label: '50 °C' }, { a: '80', label: '80 °C' }, { a: '100', label: '100 °C' }], right: '50',
    ok: 'Right! It ends up at 50 °C, halfway.', no: 'Not quite. It ends up at 50 °C, halfway.',
    mis: 'Temperatures don’t add when you mix water.', why: 'The hot water gives heat to the cold until both are the same. With equal masses, it loses 30 °C and the cold water gains 30 °C.',
    aria: 'In a lab, an insulated tank is split by a divider. The left half holds water at 80 °C with fast particles, the right half holds water at 20 °C with slow particles. Each half has a thermometer.',
    view: { x: [0, 16], y: [0, 10.4] }, T: 1, rate: 0.3, hold: 1.4, note: '', slow: 'Time-lapse',
    still(c, E) { const { Y } = E; K.lab(c, E); K.bench(c, E, Y(1.2), { legs: false }); },
    frame(c, E, S) {
      const { X, Y, nar, k, W } = E, go = S.st !== 'ask', u = go ? K.clamp((S.t - 0.12) / 0.88, 0, 1) : 0, mx = 1 - (1 - u) ** 2, lift = go ? K.clamp(S.t / 0.12, 0, 1) : 0, now = S.now;
      const tl = X(2), tr = X(14), tt = Y(6.6), tb = Y(1.6), cx = (tl + tr) / 2, wall = 0.45 * k;
      /* the tank: thick foam walls */
      c.fillStyle = '#0f1a2e'; c.fillRect(tl, tt - 6, tr - tl, tb - tt + 6); foam(c, K, tl - wall, tt - 6, wall, tb - tt + wall + 6, 1); foam(c, K, tr, tt - 6, wall, tb - tt + wall + 6, -1); foam(c, K, tl, tb, tr - tl, wall, 0);
      /* water: warm on the left, cool on the right, blending to one colour */
      const hot = [224, 101, 63], cold = [63, 130, 216], mid = hot.map((v, i) => (v + cold[i]) / 2), col = (a, b, q) => `rgba(${a.map((v, i) => Math.round(v + (b[i] - v) * q)).join(',')},.55)`;
      const wt = Y(5.6), g = c.createLinearGradient(tl, 0, tr, 0), sp = 0.02 + 0.48 * mx; g.addColorStop(0, col(hot, mid, mx)); g.addColorStop(Math.max(0, 0.5 - sp), col(hot, mid, mx)); g.addColorStop(Math.min(1, 0.5 + sp), col(cold, mid, mx)); g.addColorStop(1, col(cold, mid, mx));
      c.fillStyle = g; c.fillRect(tl, wt, tr - tl, tb - wt); K.line(c, [[tl, wt], [tr, wt]], 'rgba(255,255,255,.35)', 1.2);
      /* particles: each wanders over its own half, then over the whole tank; hot ones slow down and cold ones speed up */
      for (let i = 0; i < 2 * N; i++) { const h = i < N ? 0 : 1, s0 = h ? 0.25 : 0.9, s1 = 0.55, spd = s0 + (s1 - s0) * mx, ph = K.sd(i + 5) * 2, px = tri(ph + now * spd * (0.7 + 0.6 * K.sd(i + 9))), py = tri(K.sd(i + 31) * 2 + now * spd * (0.6 + 0.6 * K.sd(i + 17)));
        const a = h ? K.mix(0.5, 0, mx) : 0, b = h ? 1 : K.mix(0.5, 1, mx), x = tl + 8 + (tr - tl - 16) * (a + (b - a) * px), y = wt + 8 + (tb - wt - 16) * py, cc = h ? cold : hot;
        PotdArt.particle(c, x, y, nar ? 2.8 : 3.6, { col: `rgb(${cc.map((v, j) => Math.round(v + (mid[j] - v) * mx + 40)).join(',')})` }); }
      /* the divider, pulled up and out */
      const dy = lift * (tb - tt + 8); c.globalAlpha = go ? 1 - K.clamp((S.t - 0.13) / 0.08, 0, 1) : 1; PotdArt.rbox(c, cx - 3, tt - 18 - dy, 6, tb - tt + 18, 1.5, '#aebacb', K.EDGE, 1.3); c.fillStyle = '#7f8ca3'; c.fillRect(cx + 0.6, tt - 17 - dy, 2, tb - tt + 16); PotdArt.rbox(c, cx - 11, tt - 25 - dy, 22, 8, 3, '#e5484d', K.EDGE, 1.3); c.fillStyle = '#ff8a8f'; c.fillRect(cx - 9, tt - 24 - dy, 18, 1.8); c.globalAlpha = 1;
      /* thermometers and readings */
      const TL = 50 + 30 * (1 - mx), TR = 50 - 30 * (1 - mx);
      for (const [x, T, cl] of [[X(3.6), TL, '#ffb08a'], [X(12.4), TR, '#9fd8ff']]) { PotdArt.thermometer(c, x, tb - (nar ? 11 : 14), tb - (nar ? 11 : 14) - Y(8.1), { v: (T - 10) / 80, w: nar ? 6 : 8 }); /* the part under the water is seen through the water, so tint it with the water's colour */ { const tw = nar ? 6 : 8, br = tw * 1.35, ty = tb - (nar ? 11 : 14), th = ty - Y(8.1); c.save(); c.beginPath(); c.rect(x - tw / 2 - 0.9, ty - th - 1, tw + 1.8, th - br * 0.6 + 1); c.moveTo(x + br + 0.9, ty); c.arc(x, ty, br + 0.9, 0, K.TAU); c.clip(); c.globalAlpha = 0.7; c.fillStyle = g; c.fillRect(x - br - 2, wt, 2 * br + 4, tb - wt); c.globalAlpha = 1; K.line(c, [[x - br - 2, wt], [x + br + 2, wt]], 'rgba(255,255,255,.35)', 1.2); c.restore(); } K.txt(c, E, T.toFixed(1) + ' °C', x + (x < cx ? 14 : -14), Y(7.6), { a: x < cx ? 'left' : 'right', s: nar ? 15 : 18, c: cl }); }
    },
  });
}
