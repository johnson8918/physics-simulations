/* sph4u-11-twins (puzzle of the day) */
/* SPH4U Ch 11: the twin paradox. One twin flies to a star 4.0 ly away and straight back at 0.80c; the other stays on Earth. Both are 20 at the start.
   Earth's clock: 4.0 ly / 0.80c = 5.0 y out and 5.0 y back, 10.0 y in all, so the Earth twin is 30.0.
   γ = 1/√(1 − 0.80²) = 1.67, so the traveller's clock runs Δt_s = Δt_m/γ = 10.0 / 1.67 = 6.0 y and the traveller is 26.0.
   The turnaround is taken as instant. Each dial's hand turns once a year. Time sped up. */
{
  const V = 0.8, G = 1 / Math.sqrt(1 - V * V), TT = 10, XA = 3.75, XB = 12.7, YS = 6.7;
  const xAt = t => { const u = Math.min(t, TT) / (TT / 2); return XA + (XB - XA) * (u <= 1 ? u : 2 - u); };
  const YEL = '#ffd60a', CY = '#22b8f0';
  /* a ship centred at pixel (x, y), len by ht pixels, facing d (1 right, -1 left) */
  function ship(c, E, x, y, len, ht, d = 1, flame = 0) {
    const K = E.K, P = (u, v) => [x + d * u * len, y + v * ht];
    if (flame > 0) K.poly(c, [P(-0.43, -0.12), P(-0.43 - 0.22 * flame, 0), P(-0.43, 0.12)], '#ff9f43', K.INK, 1.1);
    for (const s of [-1, 1]) K.poly(c, [P(-0.44, 0.2 * s), P(-0.5, 0.5 * s), P(-0.33, 0.5 * s), P(-0.16, 0.2 * s)], '#c4513f', K.INK, 1.2);
    K.poly(c, [P(-0.44, -0.24), P(0.2, -0.24), P(0.38, -0.15), P(0.5, 0), P(0.38, 0.15), P(0.2, 0.24), P(-0.44, 0.24)], '#aab8cf', K.INK, 1.4);
    K.poly(c, [P(-0.44, 0.05), P(0.42, 0.05), P(0.42, 0.11), P(-0.44, 0.11)], '#5d7196');
    K.poly(c, [P(-0.5, -0.14), P(-0.44, -0.14), P(-0.44, 0.14), P(-0.5, 0.14)], '#3a4b68', K.INK, 1.1);
    const [wx, wy] = P(0.2, -0.06); K.disc(c, wx, wy, Math.max(2.5, 0.12 * ht), CY, K.INK, 1.2);
  }
  function earth(c, E, x, y, R) { window.PotdArt.earth(c, x, y, R); } /* the demos' Earth (things.js) */
  function star(c, E, x, y, R) { const K = E.K, p = []; for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, q = i % 2 ? R * 1.0 : R * 1.32; p.push([x + Math.cos(a) * q, y + Math.sin(a) * q]); } K.poly(c, p, '#ffcf5a', K.INK, 1.3); K.disc(c, x, y, R * 0.8, '#ffe39a', '#c98a1a', 1.2); }
  /* an age dial: a ring in the twin's colour and a hand that turns once a year */
  function dial(c, E, x, y, R, years, col, name) {
    const K = E.K, a = -Math.PI / 2 + years * K.TAU; K.disc(c, x, y, R, '#16213a', col, E.nar ? 2.4 : 3);
    c.strokeStyle = '#56627a'; c.lineWidth = 1.2; c.beginPath(); for (let i = 0; i < 12; i++) { const q = i * Math.PI / 6; c.moveTo(x + Math.cos(q) * R * 0.78, y + Math.sin(q) * R * 0.78); c.lineTo(x + Math.cos(q) * R * 0.9, y + Math.sin(q) * R * 0.9); } c.stroke();
    K.line(c, [[x, y], [x + Math.cos(a) * R * 0.72, y + Math.sin(a) * R * 0.72]], col, E.nar ? 2.4 : 3); K.disc(c, x, y, 3, col);
    K.txt(c, E, name, x, y - R - 8, { a: 'center', b: 'bottom', c: col === YEL ? '#ffe680' : '#8fdcff' });
    K.txt(c, E, 'Age ' + (20 + years).toFixed(1), x, y + R + 8, { a: 'center', b: 'top', s: E.nar ? 15 : 18, w: 800 });
  }
  Potd.add({
    id: 'sph4u-11-twins', course: 'SPH4U', ch: 11, diff: 4, title: 'The travelling twin',
    q: 'After the trip, which twin is younger?', lede: 'One twin flies to a star 4.0 light-years away and back at 0.8c while the other stays on Earth.',
    picks: [{ a: 'E', label: 'Earth twin', dot: YEL }, { a: 'S', label: 'Same age' }, { a: 'T', label: 'Travelling twin', dot: CY }], right: 'T',
    ok: 'Right! The travelling twin is younger.', no: 'Not quite. The travelling twin is younger.',
    mis: 'The twins don’t stay the same age.', why: 'Only the traveller turns around and changes frames. Their clock runs slow by γ = 1.67, so they age 6 years while Earth ages 10.',
    aria: 'Earth on the left and a star 4.0 light-years away on the right. A ship waits at Earth to fly to the star and back at 0.8c. Two dials show each twin’s age, and both read 20.',
    view: { x: [0, 16], y: [0, 10.4] }, T: TT, rate: 1.6, hold: 1.4, note: '', slow: 'Time sped up',
    still(c, E) {
      const K = E.K, { W, H, X, Y, k, nar } = E; K.lab(c, E); for (let i = 0; i < 40; i++) K.disc(c, K.sd(i * 3.1) * W, K.sd(i * 7.7 + 2) * H * 0.55, 1 + K.sd(i), 'rgba(220,230,255,.3)');
      K.line(c, [[X(XA), Y(YS)], [X(XB), Y(YS)]], 'rgba(255,255,255,.28)', 1.4, [5, 7]);
      earth(c, E, X(1.75), Y(YS), Math.max(nar ? 20 : 0, 1.05 * k)); star(c, E, X(14.35), Y(YS), Math.max(nar ? 13 : 0, 0.62 * k));
      K.txt(c, E, 'Earth', X(1.75), Y(YS) + Math.max(nar ? 20 : 0, 1.05 * k) + 6, { a: 'center', b: 'top', c: '#b9c6da', w: 600 });
      K.txt(c, E, 'Star', X(14.35), Y(YS) + 0.95 * k + 6, { a: 'center', b: 'top', c: '#b9c6da', w: 600 });
      const yb = Y(YS) - (nar ? 34 : 44); K.line(c, [[X(XA), yb], [X(XB), yb]], '#56627a', 1.2); for (const x of [XA, XB]) K.line(c, [[X(x), yb - 4], [X(x), yb + 4]], '#56627a', 1.2); K.txt(c, E, '4.0 light-years', X(8), yb - 6, { a: 'center', b: 'bottom', c: '#b9c6da', w: 600 });
    },
    frame(c, E, S) {
      const K = E.K, { X, Y, k, nar, W } = E, t = S.st === 'ask' ? 0 : S.t, back = t > TT / 2, x = xAt(t), len = Math.max(nar ? 34 : 0, 1.5 * k), ht = len * 0.36;
      ship(c, E, X(x), Y(YS), len, ht, back ? -1 : 1, t > 0 && t < TT ? 0.8 : 0);
      if (t < TT - 0.05) { const d = back ? -1 : 1, ax = X(x) + d * (len * 0.5 + 6), ay = Y(YS); K.arrow(c, ax, ay, ax + d * 1.1 * k, ay, '#3ddc84', nar ? 2.5 : 3); }
      const R = Math.max(nar ? 23 : 0, 1.0 * k), dy = Y(2.6);
      dial(c, E, X(5.2), dy, R, t, YEL, 'Stays on Earth'); dial(c, E, X(10.8), dy, R, t / G, CY, 'Travels');
      K.txt(c, E, 'Earth time: ' + t.toFixed(1) + ' y', W - 12, 10, { a: 'right', b: 'top' });
      K.txt(c, E, 'v = 0.8c', W - 12, 10 + (nar ? 21 : 23), { a: 'right', b: 'top', c: '#b9c6da' });
    },
    hit(x, y, E) { const { X, Y, k } = E; if (Math.hypot(x - X(1.75), y - Y(6.7)) < Math.max(24, 1.2 * k)) return 'E'; if (Math.hypot(x - X(XA), y - Y(YS)) < Math.max(26, 0.9 * k) && x > X(1.75) + 1.0 * k) return 'T'; return null; },
  });
}
