/* sph4u-06-lower-faster (puzzle of the day) */
/* SPH4U Ch 6: two satellites in circular orbits, one lower than the other. Which moves faster?
   Numbers (to scale): R = 6371 km, GM = 3.986 × 10⁵ km³/s². Lower orbit r = 10 000 km: v = √(GM/r) = 6.31 km/s, period 2πr/v = 2.77 h.
   Higher orbit r = 16 000 km: v = 4.99 km/s, period 5.60 h. The animation runs 10 000 s (2.8 h): the lower one goes once round, the higher
   one less than halfway. Dots every 1000 s show how far each goes in the same time (6310 km against 4990 km). */
{
  const GM = 3.986e5, R = 6371, RS = [10000, 16000], VS = RS.map(r => Math.sqrt(GM / r)), TT = 10000, DT = 1000, YE = '#ffd60a', CY = '#22b8f0', COL = [YE, CY];
  const K = Potd.kit;
  const stars = (c, W, H, n = 44) => { for (let i = 0; i < n; i++) K.disc(c, W * K.sd(i + 3.1), H * K.sd(i + 71.7), 0.7 + 0.7 * K.sd(i + 5.5), `rgba(225,234,255,${0.16 + 0.3 * K.sd(i + 19.3)})`); };
  const earth = (c, x, y, r) => window.PotdArt.earth(c, x, y, r); /* the demos' Earth (things.js): continents, ice caps, a pale rim */
  /* a satellite: body in its colour, two solar panels, about 3.4 s wide, turned by a */
  /* PotdArt's satellite (things.js): gold-foil bus, two blue solar wings, a dish that faces Earth; the bus takes the puzzle's colour. About 5.5 s across */
  const sat = (c, x, y, s, col, a = 0, al = 1) => { const A = window.PotdArt, u = s * 0.13; c.save(); c.globalAlpha *= al; A.satellite(c, x, y, a, u);
    c.translate(x, y); c.rotate(a); c.scale(u, u); A.rbox(c, -5.5, -6.5, 11, 13, 1.5, col, A.EDGE, 1.3 / Math.min(1, u)); c.fillStyle = 'rgba(255,255,255,.45)'; c.fillRect(-4, -5, 2, 10); c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(-5, 2.5, 10, 3.5); c.restore(); };
  const ang = (i, t) => Math.PI / 2 + VS[i] * t / RS[i];
  Potd.add({
    id: 'sph4u-06-lower-faster', course: 'SPH4U', ch: 6, diff: 3, title: 'Lower orbit or higher orbit',
    q: 'Which satellite moves faster?', lede: 'Two satellites circle Earth. The yellow one is in a lower orbit than the cyan one.',
    picks: [{ a: 'L', label: 'Lower one', dot: YE }, { a: 'S', label: 'Same speed' }, { a: 'H', label: 'Higher one', dot: CY }], right: 'L',
    ok: 'Right! The lower satellite moves faster.', no: 'Not quite. The lower satellite moves faster.',
    mis: 'Lower orbits are faster, not slower.', why: 'Gravity is stronger closer in, so a lower satellite needs more speed, v = √(GM/r), to keep from falling in.',
    aria: 'Earth with two circular orbits drawn around it to scale. A yellow satellite sits at the top of the inner orbit and a cyan satellite at the top of the outer orbit, both moving left, round Earth.',
    view: { x: [-17600, 17600], y: [-17000, 17000], nar: { x: [-17000, 25500], y: [-17000, 17000] } }, T: TT, rate: 2000, hold: 1.5, note: '', slow: 'Sped up',
    setup(E) { E.s = E.nar ? 5 : 6.5; },
    still(c, E) {
      const { W, H, X, Y, k } = E; K.lab(c, E, { grid: false }); stars(c, W, H); earth(c, X(0), Y(0), R * k);
      c.setLineDash([3, 6]); c.lineWidth = 1.4; RS.forEach((r, i) => { c.strokeStyle = i ? 'rgba(34,184,240,.4)' : 'rgba(255,214,10,.4)'; c.beginPath(); c.arc(X(0), Y(0), r * k, 0, K.TAU); c.stroke(); }); c.setLineDash([]);
    },
    frame(c, E, S) {
      const { X, Y, k, s, nar, W } = E, go = S.st !== 'ask', t = go ? S.t : 0, pt = (i, q) => [X(RS[i] * Math.cos(ang(i, q))), Y(RS[i] * Math.sin(ang(i, q)))];
      if (go) for (let q = DT; q <= t + 1e-6; q += DT) for (let i = 0; i < 2; i++) K.disc(c, ...pt(i, q), nar ? 3 : 3.6, COL[i], K.INK, 1);
      for (let i = 0; i < 2; i++) { const [x, y] = pt(i, t), a = ang(i, t); sat(c, x, y, s, COL[i], -a - Math.PI / 2); }
      if (go) { const g = nar ? 18 : 21, o = { a: 'right', b: 'top' }; K.txt(c, E, 'v = ' + VS[0].toFixed(1) + ' km/s', W - 12, 10, Object.assign({ c: YE }, o)); K.txt(c, E, 'v = ' + VS[1].toFixed(1) + ' km/s', W - 12, 10 + g, Object.assign({ c: CY }, o));
        K.txt(c, E, 't = ' + (t / 3600).toFixed(1) + ' h', W - 12, 10 + 2 * g, o); }
    },
    hit(x, y, E) { for (let i = 0; i < 2; i++) { const a = ang(i, 0); if (Math.hypot(x - E.X(RS[i] * Math.cos(a)), y - E.Y(RS[i] * Math.sin(a))) < E.s * 3 + 8) return i ? 'H' : 'L'; } return null; },
  });
}
