/* sph3u-06-gas-heated (puzzle of the day) */
/* SPH3U Ch 6: nitrogen in a sealed box is heated from 20 °C to 320 °C. Typical particle speed √(3RT/M) with M = 0.028 kg/mol:
   511 m/s at 293 K and 727 m/s at 593 K, so the dots speed up 1.42 times. The particles themselves stay the same size; only their speed (their Ek) goes up. */
{
  const K = Potd.kit, V0 = 511, V1 = 727, N = 18;
  /* a sealed glass box: faint glass, a highlight strip, a steel lid bolted down */
  function glassBox(c, K, l, t, r, b) { const A = PotdArt; c.fillStyle = 'rgba(196,214,240,.09)'; c.fillRect(l, t, r - l, b - t);
    c.strokeStyle = 'rgba(255,255,255,.32)'; c.lineWidth = 3; c.beginPath(); c.moveTo(r - 10, t + 12); c.lineTo(r - 10, b - 16); c.moveTo(l + 9, b - 10); c.lineTo(l + 9 + (r - l) * 0.18, b - 10); c.stroke();
    c.strokeStyle = '#dbe6f5'; c.lineWidth = 2; c.strokeRect(l, t, r - l, b - t); }
  function lid(c, K, l, t, r) { const A = PotdArt, h = 7; A.rbox(c, l - 4, t - h, r - l + 8, h, 2, '#5d7196', K.EDGE, 1.3); c.fillStyle = '#46597a'; c.fillRect(l - 3, t - h * 0.4, r - l + 6, h * 0.35); for (let i = 0; i < 6; i++) K.disc(c, l + 6 + (r - l - 12) * i / 5, t - h * 0.55, 1.7, '#c3cfe2'); }
  const tri = v => { v = ((v % 2) + 2) % 2; return v < 1 ? v : 2 - v; };
  let tau = 0, last = null;
  Potd.add({
    id: 'sph3u-06-gas-heated', course: 'SPH3U', ch: 6, diff: 1, title: 'Heating a gas',
    q: 'What happens to the gas particles as it heats up?', lede: 'A sealed box of gas sits on a hot plate. The dots are the gas particles.',
    picks: [{ a: 'B', label: 'Get bigger' }, { a: 'F', label: 'Move faster' }, { a: 'M', label: 'More of them' }], right: 'F',
    ok: 'Right! They move faster but stay the same size.', no: 'Not quite. They move faster but stay the same size.',
    mis: 'Heating speeds particles up; it doesn’t grow them.', why: 'Temperature measures the particles’ average Ek. A hotter gas has the same particles, just moving faster.',
    aria: 'In a lab, a sealed box of gas sits on a hot plate that is off. Dots for the gas particles drift around inside it. Green arrows show how two of them move, and one yellow particle has a dashed ring that shows its size.',
    view: { x: [0, 16], y: [0, 10.4] }, T: 1, rate: 0.3, hold: 1.6, note: '', slow: 'Time-lapse',
    still(c, E) { const { Y } = E; K.lab(c, E); K.bench(c, E, Y(1.2), { legs: false }); },
    frame(c, E, S) {
      const { X, Y, nar, k, W } = E, u = S.st === 'ask' ? 0 : S.st === 'done' ? 1 : S.t, sp = 1 + (V1 / V0 - 1) * u, now = S.now;
      if (last != null) tau += Math.min(0.1, Math.max(0, now - last)) * sp; last = now;
      const l = X(1.4), r = X(10.2), t = Y(8.4), rr = nar ? 4.5 : 6, T = 20 + 300 * u;
      /* the heating-curve demo's hot plate, glowing as it heats; the box sits on it */
      const pw = 7 * k, b = Y(1.2) - pw * 0.24 * 1.1 + 1; PotdArt.hotplate(c, (l + r) / 2, b, pw, { glow: u, word: u > 0.01 ? 'on' : 'off' });
      glassBox(c, K, l, t, r, b);
      const ps = []; for (let i = 0; i < N; i++) { const a = K.sd(i + 3) * K.TAU, vx = Math.cos(a) * 0.55 / ((r - l) / 300), vy = Math.sin(a) * 0.55 / ((b - t) / 300); const ax = K.sd(i + 41) * 2 + tau * vx * 0.6, ay = K.sd(i + 71) * 2 + tau * vy * 0.6, sg = v => (((v % 2) + 2) % 2) < 1 ? 1 : -1; ps.push([l + rr + 2 + (r - l - 2 * rr - 4) * tri(ax), t + rr + 2 + (b - t - 2 * rr - 4) * tri(ay), vx * sg(ax) * (r - l), vy * sg(ay) * (b - t)]); }
      ps.forEach(([x, y], i) => i ? PotdArt.particle(c, x, y, rr, { T }) : K.disc(c, x, y, rr, '#ffd60a', K.INK, 1.4));
      lid(c, K, l, t, r);
      /* velocity arrows on two particles, longer as they speed up */
      c.save(); c.beginPath(); c.rect(l + 1, t + 1, r - l - 2, b - t - 2); c.clip(); for (let i = 1; i <= 2; i++) { const [x, y, dx, dy] = ps[i], m = Math.hypot(dx, dy) || 1, L = (nar ? 16 : 24) * sp, ux = dx / m, uy = dy / m; K.arrow(c, x + ux * (rr + 2), y + uy * (rr + 2), x + ux * (rr + 2 + L), y + uy * (rr + 2 + L), '#3ddc84', nar ? 2 : 2.4); } c.restore();
      /* the yellow particle's size ring: it never changes */
      const [hx, hy] = ps[0]; c.setLineDash([3, 3]); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 1.3; c.beginPath(); c.arc(hx, hy, rr + 4, 0, K.TAU); c.stroke(); c.setLineDash([]);
      /* the readings */
      const v = V0 + (V1 - V0) * u, x0 = X(11.0);
      K.txt(c, E, 'Temperature', x0, Y(7.6), { s: nar ? 12 : 14, c: '#b9c6da' }); K.txt(c, E, Math.round(T) + ' °C', x0, Y(7.6) + (nar ? 18 : 22), { s: nar ? 15 : 18, c: '#ffb08a' });
      K.txt(c, E, 'Typical speed', x0, Y(5.0), { s: nar ? 12 : 14, c: '#b9c6da' }); K.txt(c, E, Math.round(v) + ' m/s', x0, Y(5.0) + (nar ? 18 : 22), { s: nar ? 15 : 18, c: '#3ddc84' });
    },
  });
}
