/* sph3u-06-bathtub-cup (puzzle of the day) */
/* SPH3U Ch 6: a bathtub of 150 kg of water at 40 °C against a cup of 0.25 kg of water at 100 °C.
   Thermal energy is the total kinetic energy of all the particles. The cup's particles move faster on average (higher temperature), but the tub has 600 times as many.
   Taking thermal energy as roughly in step with m × T in kelvins: tub 150 × 313 against cup 0.25 × 373, about 500 to 1, so the cup's bar is drawn at its 3 px minimum. */
{
  const K = Potd.kit, R = 150 * 313 / (0.25 * 373);
  Potd.add({
    id: 'sph3u-06-bathtub-cup', course: 'SPH3U', ch: 6, diff: 3, title: 'Bathtub or boiling cup',
    q: 'Which has more thermal energy?', lede: 'A bathtub holds 150 kg of warm water at 40 °C. A cup holds 0.25 kg of boiling water at 100 °C.',
    picks: [{ a: 'B', label: 'Bathtub' }, { a: 'C', label: 'Cup' }, { a: 'S', label: 'The same' }], right: 'B',
    ok: 'Right! The bathtub has about 500 times as much.', no: 'Not quite. The bathtub has about 500 times as much.',
    mis: 'Hotter doesn’t mean more thermal energy.', why: 'Temperature is the average motion of the particles. Thermal energy adds up all of them, and the tub has 600 times as many.',
    aria: 'In a room, a bathtub of warm water reads 40 °C and a small cup of boiling water reads 100 °C. A circle above each one zooms in on its water particles. Those in the cup move faster.',
    view: { x: [0, 16], y: [0, 10.4] }, T: 1, rate: 0.6, hold: 1.4, note: '', slow: '',
    still(c, E) {
      const { X, Y, k, nar } = E; K.lab(c, E); K.bench(c, E, Y(1), { legs: false });
      /* the claw-foot tub (PotdArt.bathtub: its feet meet the tub and stand on the floor), and its reading on its side */
      const tub = PotdArt.bathtub(c, X(3.5), Y(1), 6 * k, { water: '#5aa0e6' }); E.tubTop = tub.top;
      c.fillStyle = '#24344f'; c.font = `800 ${nar ? 13 : 15}px "Hanken Grotesk",system-ui`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('40 °C', X(3.5), (tub.top + tub.bot) / 2 + 0.25 * k);
      K.txt(c, E, '100 °C', X(8.75) + 1.1 * k + 6, Y(1.8), {});
    },
    frame(c, E, S) {
      const { X, Y, nar, k, W } = E, go = S.st !== 'ask', u = go ? S.t : 0, now = S.now;
      /* the coffee demo's mug, full of boiling water, steaming */
      PotdArt.mug(c, X(8.75), Y(1), 1.6 * k, { col: '#d9485f', drink: '#5aa0e6', steam: now });
      /* zoom circles on the particles: same spacing, faster in the cup */
      for (const [cx, sx, sy, spd, n, T] of [[X(3.5), X(3.5), E.tubTop, 0.5, 0, 40], [X(8.75), X(8.75), Y(2.75) - 0.75 * k, 1.5, 1, 100]]) {
        const cy = Y(7.5), rr = 1.55 * k; c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(cx - rr * 0.7, cy + rr * 0.7); c.lineTo(sx - 6, sy - 4); c.moveTo(cx + rr * 0.7, cy + rr * 0.7); c.lineTo(sx + 6, sy - 4); c.stroke();
        K.disc(c, cx, cy, rr, '#1a3a68', K.EDGE, 1.6); c.save(); c.beginPath(); c.arc(cx, cy, rr - 1, 0, K.TAU); c.clip();
        for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) { const s = i * 5 + j + n * 31, a = spd * 9, px = cx + (i - 2) * rr * 0.42 + Math.sin(now * a * (0.8 + 0.4 * K.sd(s)) + s) * rr * 0.07 * spd, py = cy + (j - 2) * rr * 0.42 + Math.cos(now * a * (0.7 + 0.5 * K.sd(s + 9)) + s * 2) * rr * 0.07 * spd; PotdArt.particle(c, px, py, nar ? 3.4 : 4.4, { T }); }
        c.restore(); K.disc(c, cx, cy, rr, null, K.EDGE, 1.6);
        K.txt(c, E, n ? 'Faster particles' : 'Slower particles', cx, cy - rr - (nar ? 11 : 13), { a: 'center', s: nar ? 12 : 14, c: '#b9c6da' }); }
      /* the thermal energy bars, once picked */
      if (go) { const bw = nar ? 22 : 32, yb = Y(1.6), full = yb - Y(7.9), g = K.clamp(u, 0, 1), xs = nar ? [X(13.0), X(14.4)] : [X(12.0), X(14.2)];
        K.txt(c, E, 'Thermal', (xs[0] + xs[1] + bw) / 2, Y(9.55), { a: 'center', s: nar ? 12 : 14 }); K.txt(c, E, 'energy', (xs[0] + xs[1] + bw) / 2, Y(9.55) + (nar ? 15 : 18), { a: 'center', s: nar ? 12 : 14 });
        [[full * g, 'Tub'], [Math.max(3, full * g / R), 'Cup']].forEach(([l, lab], i) => { K.box(c, xs[i], yb - l, bw, l, '#ff9f43', K.INK, 1.1); K.txt(c, E, lab, xs[i] + bw / 2, yb + (nar ? 11 : 13), { a: 'center', s: nar ? 12 : 14 }); });
        K.line(c, [[xs[0] - 6, yb], [xs[1] + bw + 6, yb]], K.EDGE, 1.6); }
    },
    hit(x, y, E) { return x < E.X(6.7) && y > E.Y(4) && y < E.Y(1) ? 'B' : x > E.X(7.8) && x < E.X(9.9) && y > E.Y(2.7) && y < E.Y(1) ? 'C' : null; },
  });
}
