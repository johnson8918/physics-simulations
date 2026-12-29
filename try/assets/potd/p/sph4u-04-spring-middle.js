/* sph4u-04-spring-middle (puzzle of the day) */
/* SPH4U Ch 4: a 1.0 kg block on a spring (k = 40 N/m) slides on a frictionless bench. It is pulled 0.20 m to the right and let go.
   ω = √(k/m) = 6.32 rad/s, period 2π/ω = 0.99 s. x = 0.20 cos ωt, v = −0.20 ω sin ωt (most 1.26 m/s, in the middle), a = −(k/m)x (most 8.0 m/s^2, at the ends; zero in the middle).
   Marks on the bench every period / 12 show the spacing. Energy: ½kA^2 = ½(40)(0.20)^2 = 0.80 J, all Ek in the middle: ½(1.0)v^2 = 0.80, v = 1.26 m/s. It plays 1¼ periods and stops in the middle. */
{
  const K = Potd.kit, KS = 40, M = 1, A = 0.2, W0 = Math.sqrt(KS / M), PER = 2 * Math.PI / W0, T = 1.25 * PER, X0 = 0.5, BW = 0.14, BH = 0.11, AY = 0.03;
  const x = t => A * Math.cos(W0 * t), v = t => -A * W0 * Math.sin(W0 * t), acc = t => -KS / M * x(t);
  /* the spring bench demo's pieces: a coiled spring (PotdArt.spring) from pixel x0 to x1 at row y, h its coil height */
  const spring = (c, x0, x1, y, h, n = 10) => window.PotdArt.spring(c, x0, y, x1, y, { r: h / 2, w: 2, n });
  Potd.add({
    id: 'sph4u-04-spring-middle', course: 'SPH4U', ch: 4, diff: 3, title: 'A block on a spring',
    q: 'Where is the block moving fastest?', lede: 'The block is pulled to the right on a smooth bench and let go. It slides back and forth on the spring.',
    picks: [{ a: 'E', label: 'At the ends' }, { a: 'S', label: 'Same everywhere' }, { a: 'M', label: 'In the middle' }], right: 'M',
    ok: 'Right! It is fastest in the middle.', no: 'Not quite. It is fastest in the middle.',
    mis: 'Fastest where the spring force is zero, not where it’s biggest.', why: 'The spring speeds the block up until the middle, where all the stored energy is kinetic. There a = 0 but v is greatest.',
    aria: 'On a lab bench, a yellow block is attached to a spring hooked to a wall. The block is pulled to the right end of its swing. Dashed lines mark the left end, the middle and the right end.',
    view: { x: [-0.08, 1.02], y: [-0.12, 0.6], nar: { x: [-0.06, 0.98], y: [-0.12, 0.72] } }, T, rate: 0.3, hold: 1.6, note: 'No friction',
    still(c, E) {
      const { k, X, Y, nar } = E;
      K.lab(c, E); window.PotdArt.airTrack(c, -2, E.W + 2, Y(0), nar ? 1.1 : 1.3);
      window.PotdArt.stand(c, X(0) - 6, Y(AY + BH / 2), Y(0), Y(0) - Y(0.36), nar ? 1 : 1.2);
      for (const [d, s] of [[-A, 'end'], [0, 'middle'], [A, 'end']]) { const px = X(X0 + d + BW / 2); K.line(c, [[px, Y(0) - 2], [px, Y(0.42)]], 'rgba(255,255,255,.3)', 1.4, [5, 5]); K.txt(c, E, s, px, Y(0.46), { a: 'center', s: nar ? 12 : 13, w: 600, c: '#b8c6dc' }); }
    },
    frame(c, E, S) {
      const { X, Y, k, nar, W } = E, go = S.st !== 'ask', t = S.t, w = nar ? 2.4 : 2.8, yb = Y(0) - 1, cy = Y(AY + BH / 2);
      /* where the block's centre was every 1/12 of a period, marked on the bench: wide gaps in the middle, close ones at the ends */
      if (go) for (let s = 0; s <= Math.min(t, PER / 2) + 1e-6; s += PER / 12) { const px = X(X0 + x(s) + BW / 2); K.line(c, [[px, Y(0) + 2], [px, Y(0) + (nar ? 10 : 12)]], '#ffd60a', 2.2); }
      const bx = X(X0 + x(t)); spring(c, X(0) + 3, bx, cy, 0.05 * k, 14); 
      window.PotdArt.block(c, bx + BW * k / 2, yb, BW * k, BH * k, { col: '#ffd60a', label: '1.0 kg', ls: nar ? 12 : 13 });
      /* velocity (green) and acceleration (blue) above the block */
      const mx = bx + BW * k / 2, vy = Y(0.2), ay = Y(0.32), vs = nar ? 40 : 56, as = nar ? 5 : 7;
      if (go) {
        const vv = v(t) * vs, aa = acc(t) * as;
        if (Math.abs(vv) > 4) K.arrow(c, mx, vy, mx + vv, vy, '#3ddc84', w); K.txt(c, E, 'v', mx + (vv < 0 ? 12 : -12), vy - (nar ? 11 : 13), { a: 'center', c: '#3ddc84' });
        if (Math.abs(aa) > 4) K.arrow(c, mx, ay, mx + aa, ay, '#22b8f0', w); else K.disc(c, mx, ay, 3, '#22b8f0'); K.txt(c, E, 'a', mx + (aa < 0 ? 12 : -12), ay - (nar ? 11 : 13), { a: 'center', c: '#22b8f0' });
      }
      K.txt(c, E, 'v = ' + Math.abs(go ? v(t) : 0).toFixed(2) + ' m/s', W - 12, 10, { a: 'right', b: 'top', c: '#3ddc84' });
      K.txt(c, E, 'a = ' + Math.abs(go ? acc(t) : acc(0)).toFixed(1) + ' m/s²', W - 12, nar ? 30 : 34, { a: 'right', b: 'top', c: '#22b8f0' });
    },
  });
}
