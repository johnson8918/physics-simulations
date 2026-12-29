/* sph3u-06-boil-flame (puzzle of the day) */
/* SPH3U Ch 6: two beakers of water start at 92 °C, one over a big flame and one over a small flame, at normal air pressure.
   Both rise to 100 °C, the boiling point, and stay there: once it boils, the extra heat from the big flame goes into turning more water into steam (more bubbles), not into raising the temperature.
   Shown with the big flame reaching 100 °C three times as fast as the small one. */
{
  const K = Potd.kit;
  /* the thermometer stands in the beaker: tint the thermometer below the surface with the contents and draw the surface's front edge, the glass's shine and its front rim back over it (all clipped to the thermometer's own outline), so it reads as inside the glass, not in front of it */
  const inGlass = (c, tx, ty, th, tw, cx, by, bw, bh, lv, liq, edge, a) => { const ry = bw * 0.08, lvY = by - 2 - (bh - 6) * lv, top = by - bh, rx = cx + bw / 2 - bw * 0.12, br = tw * 1.35;
    c.save(); c.beginPath(); c.rect(tx - tw / 2 - 0.9, ty - th - 1, tw + 1.8, th - br * 0.6 + 1); c.moveTo(tx + br + 0.9, ty); c.arc(tx, ty, br + 0.9, 0, Math.PI * 2); c.clip(); c.lineCap = 'round';
    c.save(); c.beginPath(); c.rect(tx - br - 2, lvY, 2 * br + 4, by - lvY); c.clip(); c.globalAlpha = a; c.fillStyle = liq; c.fillRect(tx - br - 2, lvY, 2 * br + 4, by - lvY); c.restore();
    c.beginPath(); c.ellipse(cx, lvY, bw / 2 - 1.5, ry * 0.9, 0, 0, Math.PI); c.strokeStyle = edge; c.lineWidth = 1.1; c.stroke();
    c.beginPath(); c.moveTo(rx, top + bh * 0.12); c.lineTo(rx, by - bh * 0.2); c.strokeStyle = 'rgba(255,255,255,.38)'; c.lineWidth = Math.max(2, bw * 0.035); c.stroke();
    c.beginPath(); c.ellipse(cx, top, bw / 2, ry, 0, 0, Math.PI); c.strokeStyle = '#dbe6f5'; c.lineWidth = 1.8; c.stroke(); c.restore(); };
  /* the art library's beaker is seen a little from above: its base is the front half of an ellipse (ry = 0.08 of its width, lowest point on by). This clips to its inside, inset by pad, so bubbles, grains and cubes never show past the curved base */
  const inBeaker = (c, l, by, bw, pad) => { const ry = bw * 0.08; c.beginPath(); c.moveTo(l + pad, by - 4 * bw); c.lineTo(l + pad, by - ry); c.ellipse(l + bw / 2, by - ry, bw / 2 - pad, Math.max(1, ry - pad * 0.5), 0, Math.PI, 0, true); c.lineTo(l + bw - pad, by - 4 * bw); c.closePath(); c.clip(); };
  /* art from the demos (PotdArt): Bunsen burner, tripod and gauze, glass beaker, thermometer */
  const tempAt = (u, r) => Math.min(100, 92 + 8 * u / r), RH = 0.25, RL = 0.75;
  Potd.add({
    id: 'sph3u-06-boil-flame', course: 'SPH3U', ch: 6, diff: 3, title: 'Boiling on a high or low flame',
    q: 'Once both are boiling, which water is hotter?', lede: 'Two beakers of water are heated, one over a big flame and one over a small flame.',
    picks: [{ a: 'H', label: 'Big flame' }, { a: 'L', label: 'Small flame' }, { a: 'S', label: 'Both 100 °C' }], right: 'S',
    ok: 'Right! Boiling water stays at 100 °C on any flame.', no: 'Not quite. Boiling water stays at 100 °C on any flame.',
    mis: 'A bigger flame boils water faster, not hotter.', why: 'At its boiling point, extra heat turns more water into steam instead of raising the temperature. You just get more bubbles.',
    aria: 'In a lab, two beakers of water with thermometers sit on stands over burners. The left burner has a big flame and the right burner has a small flame.',
    view: { x: [0, 16], y: [0, 10.4] }, T: 1, rate: 0.25, hold: 1.4, note: 'Normal air pressure', slow: 'Time-lapse',
    still(c, E) { const { Y } = E; K.lab(c, E); K.bench(c, E, Y(1.2), { legs: false }); },
    frame(c, E, S) {
      const { X, Y, nar, k } = E, go = S.st !== 'ask', u = go ? S.t : 0, now = S.now;
      [[2.4, 2.6, RH, '#ffb08a'], [9.6, 0.9, RL, '#ffb08a']].forEach(([x0, fh, r, cl], n) => {
        const bw = 3.8 * k, bl = X(x0), gz = Y(4.0), bt = Y(7.0), bh = gz - bt, cx = bl + bw / 2, T = tempAt(u, r), boil = go && u >= r ? 1 : 0;
        /* the tripod, then the burner in front of its back leg, its flame cut off by the gauze */
        PotdArt.tripod(c, cx, Y(1.2), bw + 1.1 * k, Y(1.2) - gz);
        c.save(); c.beginPath(); c.rect(0, gz - 1, E.W, E.H); c.clip(); PotdArt.burner(c, cx, Y(1.2), 2.05 * k, { flame: n ? 0.38 : 1.1, t: now + n * 3 }); c.restore();
        /* water with bubbles in the beaker, steam once it boils */
        const lv = 0.62, by = gz - 3, wt = by - 2 - (bh - 6) * lv;
        PotdArt.beaker(c, cx, by, bw, bh, { fill: lv, liquid: '#3a92ce' });
        const nb = go ? (boil ? (n ? 5 : 14) : Math.round(3 * u / r)) : 1, sp = n ? 0.6 : 1.3;
        c.save(); c.beginPath(); c.rect(bl + 3, wt + 3, bw - 6, by - wt - 6); c.clip(); inBeaker(c, bl, by, bw, 4);
        for (let i = 0; i < nb; i++) { const q = (now * sp * (0.7 + 0.5 * K.sd(i + 4 + n)) + K.sd(i + 11)) % 1, x = bl + 8 + (bw - 16) * K.sd(i * 3 + 7 + n * 13) + 2 * Math.sin(now * 5 + i), y = by - 5 - q * (by - wt - 6), rr = (nar ? 2 : 2.6) * (0.6 + q); c.strokeStyle = 'rgba(230,242,255,.9)'; c.lineWidth = 1.3; c.beginPath(); c.arc(x, y, rr, 0, K.TAU); c.stroke(); }
        c.restore();
        if (boil) PotdArt.steam(c, bl + bw * 0.4, bt - 2, (n ? 0.7 : 1.3) * k, now * (n ? 0.6 : 1.2));
        /* the bulb stands on the curved base just behind the front glass, so it is lifted by most of the base's depth */
        const tb = gz - (nar ? 11 : 14) - bw * 0.07;
        PotdArt.thermometer(c, bl + bw * 0.78, tb, tb - Y(7.7), { v: (T - 20) / 90 });
        { const th = tb - Y(7.7); inGlass(c, bl + bw * 0.78, tb, th, Math.max(5, th * 0.06), cx, by, bw, bh, lv, '#3a92ce', '#a6cee9', 0.38); }
        K.txt(c, E, T.toFixed(1) + ' °C', bl + bw * 0.32, Y(8.95), { a: 'center', s: nar ? 15 : 18, c: cl });
      });
    },
  });
}
