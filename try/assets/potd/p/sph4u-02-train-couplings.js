/* sph4u-02-train-couplings (puzzle of the day) */
/* SPH4U Ch 2: an engine pulls three 2000 kg carts and speeds up at 0.50 m/s^2 (rolling friction left out). Which coupling has the biggest tension?
   Numbers: coupling 1 (at the engine) pulls all three carts: T1 = 6000 x 0.50 = 3000 N. Coupling 2 pulls two: T2 = 4000 x 0.50 = 2000 N. Coupling 3 pulls one: T3 = 2000 x 0.50 = 1000 N.
   From 1.0 m/s the train moves 1.0 x 2.5 + 0.25 x 2.5^2 = 4.06 m in 2.5 s. Meter bars: height in proportion to tension. Real time. */
{
  const OR = '#ff9f43', MC = 2000, AC = 0.5, V0 = 1.0, T = 2.5, F0 = 24.0, LE = 7, LC = 4.5, GP = 1.0;
  const TEN = [3 * MC * AC, 2 * MC * AC, MC * AC];
  /* where the couplings are, from the front of the engine at f */
  const cpl = f => [0, 1, 2].map(i => f - LE - GP / 2 - i * (LC + GP));
  const badgeAt = (E, f, i) => [E.X(cpl(f)[i]), E.Y(0) + (E.nar ? 24 : 28)];
  const ink = (c, s, x, y, fs, w = 800) => { c.font = `${w} ${fs}px "Hanken Grotesk",system-ui`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#0f1520'; c.fillText(s, x, y); };
  Potd.add({
    id: 'sph4u-02-train-couplings', course: 'SPH4U', ch: 2, diff: 3, title: 'Couplings in a train',
    q: 'Which coupling has the biggest tension?', lede: 'An engine pulls three equal carts along a level track by the Ottawa River, speeding up as it goes.',
    picks: [{ a: '3', label: 'Coupling 3', n: '3' }, { a: '1', label: 'Coupling 1', n: '1' }, { a: 'S', label: 'All the same' }], right: '1',
    ok: 'Right! Coupling 1, next to the engine.', no: 'Not quite. Coupling 1, next to the engine.',
    mis: 'Tension is not the same all along a train.', why: 'Coupling 1 must speed up all three carts, coupling 2 only two, and coupling 3 just the last one.',
    aria: 'At night by the Ottawa River, a cyan engine on the right pulls three yellow 2000 kg carts on a track. The couplings are numbered 1 at the engine, 2 in the middle and 3 at the back, each with an empty meter above it.',
    view: { x: [-0.6, 29.0], y: [-4.5, 11], nar: { x: [-0.4, 28.6], y: [-4.5, 11] } }, T, rate: 1, hold: 1.6, note: 'No friction', slow: '',
    still(c, E) {
      const K = E.K, { W, H, nar, k, X, Y } = E, gy = Y(0);
      K.night(c, E, { fb: Y(3.2), river: gy - 4, tower: X(nar ? 6 : 7), moon: [W * 0.88, nar ? 60 : 70], clouds: [[0.1, nar ? 62 : 70, nar ? 0.34 : 0.52, 2, 0]] });
      K.lawn(c, E, gy - 4, { edge: false });
      /* the track: a gravel bed, ties and a rail */
      const bh = Math.max(8, k * 0.55); K.box(c, -2, gy - 1, W + 4, bh, '#4b4f5a', null); c.fillStyle = '#6a6f7c'; for (let i = 0; i < W / 3; i++) c.fillRect(W * K.sd(i + 500), gy + bh * (0.25 + 0.6 * K.sd(i + 600)), 1.6, 1.4);
      for (let x = 4; x < W; x += Math.max(11, k * 0.9)) { K.box(c, x, gy - 1, Math.max(5, k * 0.35), Math.max(4, k * 0.28), '#6d4827', '#2b1b0d', 0.8); }
      K.line(c, [[0, gy - 1], [W, gy - 1]], K.INK, 4.6); K.line(c, [[0, gy - 1.4], [W, gy - 1.4]], '#8b9ab3', 2.6); K.line(c, [[0, gy - 2.2], [W, gy - 2.2]], '#dfe6f0', 1);
    },
    frame(c, E, S) {
      const K = E.K, { X, Y, k, nar, W } = E, going = S.st !== 'ask', t = going ? S.t : 0, f = F0 + V0 * t + AC * t * t / 2, gy = Y(0) - 2, fs = nar ? 12 : 13;
      /* the frames-of-reference demo's diesel engine and open freight wagons (PotdArt.loco, PotdArt.wagon), wheels turning as they roll */
      const A = window.PotdArt, d = (f - F0) * k, wl = LC * k, wr = wl * 0.34 * 0.16, cy = gy - wr * 2.1 - wl * 0.34 * 0.25;
      A.loco(c, X(f - LE), gy, LE * k, { col: '#22b8f0', roll: d });
      for (let i = 0; i < 3; i++) { const r = f - LE - GP - i * (LC + GP), l = r - LC; A.wagon(c, X(l), gy, wl, { col: '#ffd60a', roll: d });
        if (!nar) ink(c, '2000 kg', (X(l) + X(r)) / 2, gy - wr * 2.1 - wl * 0.34 * 0.55, fs); }
      cpl(f).forEach(x => { const a0 = X(x - GP / 2 - 0.05), a1 = X(x + GP / 2 + 0.05); K.line(c, [[a0, cy], [a1, cy]], K.INK, Math.max(3.5, k * 0.2) + 2); K.line(c, [[a0, cy], [a1, cy]], '#aebacb', Math.max(3.5, k * 0.2)); K.disc(c, X(x), cy, Math.max(3, k * 0.17), '#5d6b82', '#e9eef6', 1.2); });
      /* a tension meter above each coupling */
      const mh = nar ? 54 : 74, mw = nar ? 9 : 11, mb = gy - 4.6 * k, grow = going ? K.clamp(t / 0.5, 0, 1) : 0;
      cpl(f).forEach((x, i) => { const px = X(x), h = mh * TEN[i] / TEN[0] * grow; K.box(c, px - mw / 2, mb - mh, mw, mh, 'rgba(10,16,29,.55)', '#8fa2c2', 1.2); if (h > 0) K.box(c, px - mw / 2, mb - h, mw, h, OR, null);
        K.txt(c, E, going ? TEN[i] + ' N' : '?', px, mb - mh - (nar ? 11 : 13), { a: 'center', s: fs, c: going ? '#ffc98f' : '#e9eef6' }); });
      /* the numbered couplings, and how many carts each one pulls */
      for (let i = 0; i < 3; i++) { const id = String(i + 1), on = going && id === S.pick, [bx, by] = badgeAt(E, f, i); c.globalAlpha = S.st === 'done' && id !== this.right && id !== S.pick ? 0.6 : 1; K.badge(c, E, id, bx, by, on); c.globalAlpha = 1;
        if (S.after >= 0) { c.globalAlpha = K.clamp(S.after * 2, 0, 1); K.txt(c, E, (3 - i) + (i < 2 ? ' carts' : ' cart'), bx, by + (nar ? 20 : 24), { a: 'center', s: fs }); c.globalAlpha = 1; } }
      K.txt(c, E, 'a = 0.50 m/s²', W - 12, 10, { a: 'right', b: 'top' }); if (nar) K.txt(c, E, 'Each cart 2000 kg', W - 12, 28, { a: 'right', b: 'top' });
    },
    hit(x, y, E) { for (const i of [0, 2]) { const [bx, by] = badgeAt(E, F0, i), px = E.X(cpl(F0)[i]); if (Math.hypot(x - bx, y - by) < 20 || (Math.abs(x - px) < 16 && y > E.Y(3.0) && y < E.Y(0))) return String(i + 1); } return null; },
  });
}
