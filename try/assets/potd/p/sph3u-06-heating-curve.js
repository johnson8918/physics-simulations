/* sph3u-06-heating-curve (puzzle of the day) */
/* SPH3U Ch 6: 0.20 kg of ice from −20 °C on a steady hot plate. Heat needed: warm the ice, mcΔT = 0.20(2100)(20) = 8.4 kJ; melt it, mL = 0.20(3.34 × 10⁵) = 66.8 kJ;
   warm the water to 30 °C, 0.20(4180)(30) = 25.1 kJ. With steady heating, time is in step with heat, so on the graph the flat part at 0 °C is 8 times as long as the first rise. */
{
  const K = Potd.kit, Q1 = 8.4, Q2 = 66.8, Q3 = 25.1, QT = Q1 + Q2 + Q3;
  /* the thermometer stands in the beaker: tint the thermometer below the surface with the contents and draw the surface's front edge, the glass's shine and its front rim back over it (all clipped to the thermometer's own outline), so it reads as inside the glass, not in front of it */
  const inGlass = (c, tx, ty, th, tw, cx, by, bw, bh, lv, liq, edge, a) => { const ry = bw * 0.08, lvY = by - 2 - (bh - 6) * lv, top = by - bh, rx = cx + bw / 2 - bw * 0.12, br = tw * 1.35;
    c.save(); c.beginPath(); c.rect(tx - tw / 2 - 0.9, ty - th - 1, tw + 1.8, th - br * 0.6 + 1); c.moveTo(tx + br + 0.9, ty); c.arc(tx, ty, br + 0.9, 0, Math.PI * 2); c.clip(); c.lineCap = 'round';
    c.save(); c.beginPath(); c.rect(tx - br - 2, lvY, 2 * br + 4, by - lvY); c.clip(); c.globalAlpha = a; c.fillStyle = liq; c.fillRect(tx - br - 2, lvY, 2 * br + 4, by - lvY); c.restore();
    c.beginPath(); c.ellipse(cx, lvY, bw / 2 - 1.5, ry * 0.9, 0, 0, Math.PI); c.strokeStyle = edge; c.lineWidth = 1.1; c.stroke();
    c.beginPath(); c.moveTo(rx, top + bh * 0.12); c.lineTo(rx, by - bh * 0.2); c.strokeStyle = 'rgba(255,255,255,.38)'; c.lineWidth = Math.max(2, bw * 0.035); c.stroke();
    c.beginPath(); c.ellipse(cx, top, bw / 2, ry, 0, 0, Math.PI); c.strokeStyle = '#dbe6f5'; c.lineWidth = 1.8; c.stroke(); c.restore(); };
  /* the art library's beaker is seen a little from above: its base is the front half of an ellipse (ry = 0.08 of its width, lowest point on by). This clips to its inside, inset by pad, so bubbles, grains and cubes never show past the curved base */
  const inBeaker = (c, l, by, bw, pad) => { const ry = bw * 0.08; c.beginPath(); c.moveTo(l + pad, by - 4 * bw); c.lineTo(l + pad, by - ry); c.ellipse(l + bw / 2, by - ry, bw / 2 - pad, Math.max(1, ry - pad * 0.5), 0, Math.PI, 0, true); c.lineTo(l + bw - pad, by - 4 * bw); c.closePath(); c.clip(); };
  /* art from the heating-curve and coffee demos (PotdArt): hot plate, glass beaker, ice cubes, thermometer */
  /* temperature (°C) after heat q (kJ), and how much of the ice has melted */
  const temp = q => q < Q1 ? -20 + 20 * q / Q1 : q < Q1 + Q2 ? 0 : 30 * (q - Q1 - Q2) / Q3, melt = q => K.clamp((q - Q1) / Q2, 0, 1);
  const GX = [9.3, 14.6], GY = [2.2, 8.9], TMIN = -30, TMAX = 45;
  Potd.add({
    id: 'sph3u-06-heating-curve', course: 'SPH3U', ch: 6, diff: 2, title: 'Melting ice on a heating curve',
    q: 'While the ice melts, what does its temperature do?', lede: 'A hot plate heats ice that started at −20 °C. The graph shows its temperature so far.',
    picks: [{ a: 'R', label: 'Keeps rising' }, { a: 'F', label: 'Stays flat' }, { a: 'D', label: 'Drops' }], right: 'F',
    ok: 'Right! It stays at 0 °C until all the ice melts.', no: 'Not quite. It stays at 0 °C until all the ice melts.',
    mis: 'While ice melts, its temperature doesn’t rise.', why: 'The heat goes into changing ice into water, not into raising the temperature. It stays at 0 °C until all the ice is gone.',
    aria: 'In a lab, a beaker of ice cubes with a thermometer sits on a hot plate. Beside it, a graph of temperature against time rises from −20 °C to 0 °C, where the ice is starting to melt.',
    view: { x: [0, 16], y: [0, 10.4] }, T: 1, rate: 0.22, hold: 1.4, note: '', slow: 'Time-lapse',
    still(c, E) {
      const { k, X, Y, nar } = E;
      K.lab(c, E); K.bench(c, E, Y(1.2), { legs: false });
      /* the graph's axes, ticks and labels */
      const ty = v => Y(GY[0] + (GY[1] - GY[0]) * (v - TMIN) / (TMAX - TMIN));
      K.arrow(c, X(GX[0]), Y(GY[0]) + 2, X(GX[0]), Y(GY[1] + 0.5), K.EDGE, 1.8); K.arrow(c, X(GX[0]) - 2, ty(0), X(GX[1] + 0.3), ty(0), K.EDGE, 1.8);
      for (const v of [-20, 20, 40]) { K.line(c, [[X(GX[0]) - 4, ty(v)], [X(GX[0]) + 4, ty(v)]], K.EDGE, 1.4); K.line(c, [[X(GX[0]) + 5, ty(v)], [X(GX[1]), ty(v)]], 'rgba(255,255,255,.1)', 1); }
      for (const v of [-20, 0, 20, 40]) K.txt(c, E, (v < 0 ? '−' : '') + Math.abs(v), X(GX[0]) - 8, ty(v), { a: 'right', s: nar ? 12 : 14 });
      K.txt(c, E, '°C', X(GX[0]) + 10, Y(GY[1] + 0.35), { s: nar ? 12 : 14 }); K.txt(c, E, 'time', X(GX[1]) + 2, ty(0) + (nar ? 12 : 14), { a: 'right', s: nar ? 12 : 14 });
    },
    frame(c, E, S) {
      const { X, Y, nar, k, W } = E, go = S.st !== 'ask', q = Q1 + (go ? S.t * (Q2 + Q3) : 0), T0 = temp(q), m = melt(q);
      /* the beaker on the hot plate: water rises, the cubes shrink and round off */
      const pw = 4.8 * k, py = Y(1.2) - pw * 0.24 * 1.1 + 1, bw = 3.6 * k, bx = X(1.6) + bw / 2, by = py, bh = by - Y(6.4), bl = bx - bw / 2;
      PotdArt.hotplate(c, bx, py, pw, { glow: 1, word: 'on' });
      const lv = 0.08 + 0.42 * m; PotdArt.beaker(c, bx, by, bw, bh, { fill: lv, liquid: '#3a92ce' });
      const sz = (1 - m) ** 0.6 * 1.05 * k; if (sz > 2) { c.save(); c.beginPath(); c.rect(bl + 2, by - bh, bw - 4, bh - 3); c.clip(); inBeaker(c, bl, by, bw, 2.5); for (const [i, j] of [[0.18, 0], [0.5, 0], [0.8, 0], [0.33, 1], [0.66, 1]]) PotdArt.iceCube(c, bl + bw * i, by - 4 - sz / 2 - j * sz * 0.95, sz, { melt: m, ang: (i - 0.5) * 0.5 }); c.restore(); }
      /* the bulb stands on the curved base just behind the front glass, so it is lifted by most of the base's depth (the top stays put) */
      const tb = by - (nar ? 11 : 14) - bw * 0.07;
      PotdArt.thermometer(c, bl + bw * 0.86, tb, bh + 1.4 * k - (nar ? 11 : 14) - bw * 0.07, { v: (T0 - TMIN) / (TMAX - TMIN) });
      { const th = bh + 1.4 * k - (nar ? 11 : 14) - bw * 0.07; inGlass(c, bl + bw * 0.86, tb, th, Math.max(5, th * 0.06), bx, by, bw, bh, lv, '#3a92ce', '#a6cee9', 0.38); }
      /* the graph so far */
      const ty = v => Y(GY[0] + (GY[1] - GY[0]) * (v - TMIN) / (TMAX - TMIN)), tx = qq => X(GX[0] + (GX[1] - 0.3 - GX[0]) * qq / QT), pts = []; for (let i = 0; i <= 120; i++) { const qq = q * i / 120; pts.push([tx(qq), ty(temp(qq))]); }
      K.line(c, pts, K.INK, 5); K.line(c, pts, '#ff6b4a', 3); K.disc(c, ...pts[120], nar ? 4.5 : 5.5, '#ff6b4a', '#fff', 1.6);
      K.txt(c, E, (T0 < -0.05 ? '−' : '') + Math.abs(T0).toFixed(1) + ' °C', W - 12, 10, { a: 'right', b: 'top' });
    },
  });
}
