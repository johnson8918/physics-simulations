/* sph3u-06-water-sand (puzzle of the day) */
/* SPH3U Ch 6: 0.50 kg of water and 0.50 kg of dry sand, both at 20 °C, each get Q = 10.4 kJ from identical hot plates.
   ΔT = Q / (mc): water (c = 4180 J/(kg·°C)) warms 10 400 / (0.50 × 4180) = 5.0 °C; sand (c ≈ 830 J/(kg·°C)) warms 10 400 / (0.50 × 830) = 25 °C.
   Sand is denser (about 1600 kg/m³), so the same mass fills less of its beaker. */
{
  const K = Potd.kit, Q = 10.4, M = 0.5, CW = 4180, CS = 830, T0 = 20;
  /* the thermometer stands in the beaker: tint the thermometer below the surface with the contents and draw the surface's front edge, the glass's shine and its front rim back over it (all clipped to the thermometer's own outline), so it reads as inside the glass, not in front of it */
  const inGlass = (c, tx, ty, th, tw, cx, by, bw, bh, lv, liq, edge, a) => { const ry = bw * 0.08, lvY = by - 2 - (bh - 6) * lv, top = by - bh, rx = cx + bw / 2 - bw * 0.12, br = tw * 1.35;
    c.save(); c.beginPath(); c.rect(tx - tw / 2 - 0.9, ty - th - 1, tw + 1.8, th - br * 0.6 + 1); c.moveTo(tx + br + 0.9, ty); c.arc(tx, ty, br + 0.9, 0, Math.PI * 2); c.clip(); c.lineCap = 'round';
    c.save(); c.beginPath(); c.rect(tx - br - 2, lvY, 2 * br + 4, by - lvY); c.clip(); c.globalAlpha = a; c.fillStyle = liq; c.fillRect(tx - br - 2, lvY, 2 * br + 4, by - lvY); c.restore();
    c.beginPath(); c.ellipse(cx, lvY, bw / 2 - 1.5, ry * 0.9, 0, 0, Math.PI); c.strokeStyle = edge; c.lineWidth = 1.1; c.stroke();
    c.beginPath(); c.moveTo(rx, top + bh * 0.12); c.lineTo(rx, by - bh * 0.2); c.strokeStyle = 'rgba(255,255,255,.38)'; c.lineWidth = Math.max(2, bw * 0.035); c.stroke();
    c.beginPath(); c.ellipse(cx, top, bw / 2, ry, 0, 0, Math.PI); c.strokeStyle = '#dbe6f5'; c.lineWidth = 1.8; c.stroke(); c.restore(); };
  /* the art library's beaker is seen a little from above: its base is the front half of an ellipse (ry = 0.08 of its width, lowest point on by). This clips to its inside, inset by pad, so bubbles, grains and cubes never show past the curved base */
  const inBeaker = (c, l, by, bw, pad) => { const ry = bw * 0.08; c.beginPath(); c.moveTo(l + pad, by - 4 * bw); c.lineTo(l + pad, by - ry); c.ellipse(l + bw / 2, by - ry, bw / 2 - pad, Math.max(1, ry - pad * 0.5), 0, Math.PI, 0, true); c.lineTo(l + bw - pad, by - 4 * bw); c.closePath(); c.clip(); };
  /* art from the coffee and heating-curve demos (PotdArt): hot plate, glass beaker, thermometer */
  Potd.add({
    id: 'sph3u-06-water-sand', course: 'SPH3U', ch: 6, diff: 3, title: 'Heating water and sand',
    q: 'Which one warms up faster?', lede: 'Equal masses of water and sand start at 20 °C and get the same heat from identical hot plates.',
    picks: [{ a: 'W', label: 'Water', dot: '#3f8fd8' }, { a: 'S', label: 'Sand', dot: '#d9b36c' }, { a: 'E', label: 'Same rate' }], right: 'S',
    ok: 'Right! The sand warms five times as much.', no: 'Not quite. The sand warms five times as much.',
    mis: 'The same heat doesn’t give the same temperature rise.', why: 'Water’s specific heat capacity is about five times sand’s, so each degree takes five times the heat. That’s why a beach is hot and the lake is cool.',
    aria: 'In a lab, two beakers sit on identical hot plates. The left one holds 0.50 kg of water and the right one holds 0.50 kg of sand. Each has a thermometer reading 20 °C.',
    view: { x: [0, 16], y: [0, 10.4] }, T: 1, rate: 0.28, hold: 1.4, note: '', slow: 'Time-lapse',
    still(c, E) { const { Y } = E; K.lab(c, E); K.bench(c, E, Y(1.2), { legs: false }); },
    frame(c, E, S) {
      const { X, Y, nar, k, W } = E, go = S.st !== 'ask', u = go ? S.t : 0, q = Q * u;
      for (const [x0, c0, lv, isSand, lab] of [[2.2, CW, 0.62, false, 'Water'], [9.6, CS, 0.4, true, 'Sand']]) {
        const T = T0 + q * 1000 / (M * c0), bl = X(x0), bw = 4.2 * k, pw = bw + 1 * k, by = Y(1.2) - pw * 0.24 * 1.1 + 1, bt = Y(6.4), bh = by - bt, bx = bl + bw / 2;
        PotdArt.hotplate(c, bx, by, pw, { glow: go ? 0.8 : 0, word: go ? 'on' : 'off' });
        PotdArt.beaker(c, bx, by, bw, bh, { fill: lv, liquid: isSand ? '#d9b36c' : '#3a92ce', marks: !isSand });
        /* sand grains through the sand */
        if (isSand) { const top = by - 2 - (bh - 6) * lv; c.save(); c.beginPath(); c.rect(bl + 2, top + 3, bw - 4, by - top - 5); c.clip(); inBeaker(c, bl, by, bw, 3); for (let i = 0; i < 120; i++) K.disc(c, bl + bw * K.sd(i + 3), top + (by - top) * K.sd(i + 77), 0.8 + 0.7 * K.sd(i + 5), i % 3 ? '#b8914d' : '#f0d49a'); c.restore(); }
        /* the bulb stands on the curved base just behind the front glass, so it is lifted by most of the base's depth */
        const tb = by - (nar ? 11 : 14) - bw * 0.07;
        PotdArt.thermometer(c, bl + bw * 0.78, tb, tb - Y(7.0), { v: (T - 10) / 50, w: nar ? 6 : 8 });
        inGlass(c, bl + bw * 0.78, tb, tb - Y(7.0), nar ? 6 : 8, bx, by, bw, bh, lv, isSand ? '#d9b36c' : '#3a92ce', isSand ? '#eeddbd' : '#a6cee9', isSand ? 0.5 : 0.38);
        const lvY = by - 2 - (bh - 6) * lv;
        K.txt(c, E, '0.50 kg', bl + bw * (nar ? 0.33 : 0.38), (lvY + by) / 2 + 2, { a: 'center', s: nar ? 12 : 14 });
        K.txt(c, E, lab, bl + bw * 0.38, Y(8.95), { a: 'center', s: nar ? 12 : 14, c: '#b9c6da' });
        K.txt(c, E, T.toFixed(1) + ' °C', bl + bw * 0.38, Y(8.95) + (nar ? 18 : 22), { a: 'center', s: nar ? 15 : 18, c: isSand ? '#ffd28a' : '#9fd8ff' });
      }
      K.txt(c, E, 'Q = ' + q.toFixed(1) + ' kJ each', W - 12, 10, { a: 'right', b: 'top' });
    },
    hit(x, y, E) { const on = a => x > E.X(a) && x < E.X(a + 4.2) && y > E.Y(6.2) && y < E.Y(2.1); return on(2.2) ? 'W' : on(9.6) ? 'S' : null; },
  });
}
