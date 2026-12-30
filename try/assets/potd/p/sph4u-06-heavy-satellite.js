/* sph4u-06-heavy-satellite (puzzle of the day) */
/* SPH4U Ch 6: a 1500 kg satellite and a 500 kg satellite share the same circular orbit. How do their speeds compare?
   Numbers (to scale): r = 2R = 12 742 km, GM = 3.986 × 10⁵ km³/s², v = √(GM/r) = 5.59 km/s for both; period 4.0 h. The animation runs half an orbit (7160 s).
   g at r is 9.81/4 = 2.45 N/kg, so the pulls are 1500 × 2.45 = 3680 N and 500 × 2.45 = 1230 N (orange arrows, drawn to scale), but both
   give a = F/m = 2.45 m/s², the same centripetal acceleration v²/r. Dots every 1200 s show both cover the same distance. */
{
  const GM = 3.986e5, R = 6371, RO = 2 * R, V = Math.sqrt(GM / RO), TT = Math.PI * RO / V, DT = 1200, GG = 9.81 / 4, MS = [1500, 500], A0 = [115, 65].map(d => d * Math.PI / 180), YE = '#ffd60a', CY = '#22b8f0', COL = [CY, YE], OR = '#ff9f43';
  const K = Potd.kit;
  const stars = (c, W, H, n = 44) => { for (let i = 0; i < n; i++) K.disc(c, W * K.sd(i + 3.1), H * K.sd(i + 71.7), 0.7 + 0.7 * K.sd(i + 5.5), `rgba(225,234,255,${0.16 + 0.3 * K.sd(i + 19.3)})`); };
  const earth = (c, x, y, r) => window.PotdArt.earth(c, x, y, r); /* the demos' Earth (things.js): continents, ice caps, a pale rim */
  /* PotdArt's satellite (things.js): gold-foil bus, two blue solar wings, a dish that faces Earth; the bus takes the puzzle's colour. About 5.5 s across */
  const sat = (c, x, y, s, col, a = 0, al = 1) => { const A = window.PotdArt, u = s * 0.13; c.save(); c.globalAlpha *= al; A.satellite(c, x, y, a, u);
    c.translate(x, y); c.rotate(a); c.scale(u, u); A.rbox(c, -5.5, -6.5, 11, 13, 1.5, col, A.EDGE, 1.3 / Math.min(1, u)); c.fillStyle = 'rgba(255,255,255,.45)'; c.fillRect(-4, -5, 2, 10); c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(-5, 2.5, 10, 3.5); c.restore(); };
  const ang = (i, t) => A0[i] + V * t / RO;
  Potd.add({
    id: 'sph4u-06-heavy-satellite', course: 'SPH4U', ch: 6, diff: 3, title: 'A heavier satellite, same orbit',
    q: 'How do their speeds compare?', lede: 'A 1500 kg satellite and a 500 kg satellite circle Earth in the same orbit.',
    picks: [{ a: 'H', label: 'Heavy is faster', dot: CY }, { a: 'S', label: 'Same speed' }, { a: 'L', label: 'Light is faster', dot: YE }], right: 'S',
    ok: 'Right! They move at the same speed.', no: 'Not quite. They move at the same speed.',
    mis: 'Orbital speed doesn’t depend on the satellite’s mass.', why: 'The heavier one gets three times the pull, but has three times the mass to turn, so v = √(GM/r) for both.',
    aria: 'Earth with one circular orbit drawn around it. A big cyan 1500 kg satellite and a small yellow 500 kg satellite sit near the top of the orbit, a little apart, both moving left.',
    view: { x: [-15600, 15600], y: [-15200, 15200], nar: { x: [-15000, 22000], y: [-15600, 15600] } }, T: TT, rate: TT / 5.5, hold: 1.5, note: '', slow: 'Sped up',
    setup(E) { E.ss = E.nar ? [7, 4.4] : [8.5, 5.4]; E.fa = (E.nar ? 40 : 52) / (MS[0] * GG); },
    still(c, E) {
      const { W, H, X, Y, k } = E; K.lab(c, E, { grid: false }); stars(c, W, H); earth(c, X(0), Y(0), R * k);
      c.setLineDash([3, 6]); c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = 1.4; c.beginPath(); c.arc(X(0), Y(0), RO * k, 0, K.TAU); c.stroke(); c.setLineDash([]);
    },
    frame(c, E, S) {
      const { X, Y, nar, W } = E, go = S.st !== 'ask', t = go ? S.t : 0, pt = (i, q) => [X(RO * Math.cos(ang(i, q))), Y(RO * Math.sin(ang(i, q)))];
      if (go) for (let q = DT; q <= t + 1e-6; q += DT) for (let i = 0; i < 2; i++) K.disc(c, ...pt(i, q), nar ? 3 : 3.6, COL[i], K.INK, 1);
      for (let i = 0; i < 2; i++) { const [x, y] = pt(i, t), a = ang(i, t), s = E.ss[i];
        if (go) { const L = MS[i] * GG * E.fa, ux = -Math.cos(a), uy = Math.sin(a), d = s * 2.4; K.arrow(c, x + ux * d, y + uy * d, x + ux * (d + L), y + uy * (d + L), OR, nar ? 2.6 : 3); }
        sat(c, x, y, s, COL[i], -a - Math.PI / 2);
        if (!go) K.txt(c, E, MS[i] + ' kg', x + (i ? 1 : -1) * s * 1.2, y - s * 2.6, { a: i ? 'left' : 'right', c: COL[i] });
        if (S.after >= 0) { c.globalAlpha = K.clamp(S.after * 2, 0, 1); const side = Math.cos(a) > 0 ? 1 : -1; K.txt(c, E, (i ? '1230' : '3680') + ' N', x + side * s * 3, y + (nar ? 4 : 6), { a: side > 0 ? 'left' : 'right', c: OR }); c.globalAlpha = 1; } }
      if (go) { const g = nar ? 18 : 21, o = { a: 'right', b: 'top' }; K.txt(c, E, 'v = ' + V.toFixed(2) + ' km/s', W - 12, 10, Object.assign({ c: CY }, o)); K.txt(c, E, 'v = ' + V.toFixed(2) + ' km/s', W - 12, 10 + g, Object.assign({ c: YE }, o)); }
    },
    hit(x, y, E) { for (let i = 0; i < 2; i++) { const a = ang(i, 0); if (Math.hypot(x - E.X(RO * Math.cos(a)), y - E.Y(RO * Math.sin(a))) < E.ss[i] * 2.6 + 8) return i ? 'L' : 'H'; } return null; },
  });
}
