/* sph4u-06-slow-ellipse (puzzle of the day) */
/* SPH4U Ch 6: a satellite at r = 2R (R = 6371 km) moves sideways at 85% of circular-orbit speed. What path does it take?
   Numbers: GM = 3.986 × 10⁵ km³/s². Circular speed at 2R is √(GM/2R) = 5.59 km/s; the satellite has 0.85 × 5.59 = 4.75 km/s.
   That makes the top the far point of an ellipse with Earth's centre at a focus: 1 − e = 0.85² so e = 0.2775, a = 2R/(1 + e) = 1.566R,
   near point r = a(1 − e) = 1.131R (it clears Earth by 840 km). Period 2π√(a³/GM) = 9910 s = 2.75 h. Speed at the near point 4.75 × 2/1.131 = 8.41 km/s.
   The motion is worked out from Kepler's equation M = E − e sin E (equal areas in equal times). Dots every 1/16 of the period. */
{
  const GM = 3.986e5, R = 6371, RA = 2, EC = 0.2775, A = RA / (1 + EC), B = A * Math.sqrt(1 - EC * EC), P = 2 * Math.PI * Math.sqrt((A * R) ** 3 / GM), YE = '#ffd60a';
  const K = Potd.kit, DG = Math.PI / 180;
  /* the satellite's place (in Earth radii) at time t after it leaves the top, going clockwise */
  const kep = t => { const M = Math.PI + 2 * Math.PI * t / P; let E = M; for (let i = 0; i < 12; i++) E -= (E - EC * Math.sin(E) - M) / (1 - EC * Math.cos(E)); return [-B * Math.sin(E), -A * (Math.cos(E) - EC)]; };
  const PATHS = {
    1: q => kep(q * P),
    2: q => [RA * Math.sin(q * 2 * Math.PI), RA * Math.cos(q * 2 * Math.PI)],
    3: q => { const f = (90 - 40 * q) * DG, r = RA - q * q; return [r * Math.cos(f), r * Math.sin(f)]; },
  };
  const BADGE = { 1: [-1.7, -0.13], 2: [-1.99, 1.15], 3: [1.08, 0.93] };
  const path = (E, id, n = 120) => Array.from({ length: n + 1 }, (_, i) => E.P(PATHS[id](i / n)));
  const stars = (c, W, H, n = 44) => { for (let i = 0; i < n; i++) K.disc(c, W * K.sd(i + 3.1), H * K.sd(i + 71.7), 0.7 + 0.7 * K.sd(i + 5.5), `rgba(225,234,255,${0.16 + 0.3 * K.sd(i + 19.3)})`); };
  const earth = (c, x, y, r) => window.PotdArt.earth(c, x, y, r); /* the demos' Earth (things.js): continents, ice caps, a pale rim */
  /* PotdArt's satellite (things.js): gold-foil bus, two blue solar wings, a dish that faces Earth; the bus takes the puzzle's colour. About 5.5 s across */
  const sat = (c, x, y, s, col, a = 0, al = 1) => { const A = window.PotdArt, u = s * 0.13; c.save(); c.globalAlpha *= al; A.satellite(c, x, y, a, u);
    c.translate(x, y); c.rotate(a); c.scale(u, u); A.rbox(c, -5.5, -6.5, 11, 13, 1.5, col, A.EDGE, 1.3 / Math.min(1, u)); c.fillStyle = 'rgba(255,255,255,.45)'; c.fillRect(-4, -5, 2, 10); c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(-5, 2.5, 10, 3.5); c.restore(); };
  const speed = t => { const [x, y] = kep(t), r = Math.hypot(x, y) * R; return Math.sqrt(GM * (2 / r - 1 / (A * R))); };
  Potd.add({
    id: 'sph4u-06-slow-ellipse', course: 'SPH4U', ch: 6, diff: 5, title: 'A bit too slow for a circle',
    q: 'Which path does the satellite take?', lede: 'At the top, the satellite moves a bit slower than the speed for a circular orbit at that height.',
    picks: [{ a: '1', label: 'Path 1', n: '1' }, { a: '2', label: 'Path 2', n: '2' }, { a: '3', label: 'Path 3', n: '3' }], right: '1',
    ok: 'Right! It follows an ellipse that dips closer to Earth.', no: 'Not quite. It follows an ellipse that dips closer to Earth.',
    mis: 'Too slow for a circle doesn’t mean it falls to Earth.', why: 'It falls inward and speeds up as it drops, then swings round and climbs back to the top: an ellipse.',
    aria: 'Earth in space with a satellite at the top of a dashed circle, moving right. Three dashed paths start at the satellite: 1 is an ellipse inside the circle that dips close to Earth underneath, 2 is the circle itself, 3 curves down to hit Earth.',
    view: { x: [-2.3, 3.55], y: [-2.12, 2.42], nar: { x: [-2.3, 2.62], y: [-2.12, 2.45] } }, T: P, rate: P / 7, hold: 1.5, note: '', slow: 'Sped up',
    setup(E) { E.s = E.nar ? 5.5 : 6.5; },
    still(c, E) { const { W, H, X, Y, k } = E; K.lab(c, E, { grid: false }); stars(c, W, H); earth(c, X(0), Y(0), k); },
    frame(c, E, S) {
      const { X, Y, k, nar, s, W } = E, done = S.st === 'done', go = S.st !== 'ask', t = go ? Math.min(S.t, P) : 0;
      for (const id of ['2', '3', '1']) K.dashed(c, path(E, id), done ? (id === this.right ? 0.7 : 0.22) : 0.55);
      for (const id of ['1', '2', '3']) { c.globalAlpha = done && id !== this.right && id !== S.pick ? 0.45 : 1; K.badge(c, E, id, ...E.P(BADGE[id]), go && id === S.pick); c.globalAlpha = 1; }
      if (go) for (let q = P / 16; q < t - 1; q += P / 16) K.disc(c, ...E.P(kep(q)), nar ? 3 : 3.6, YE, K.INK, 1);
      /* the satellite, turned along its path, with its velocity arrow */
      const [x, y] = kep(t), [x2, y2] = kep(t + 20), a = Math.atan2(-(y2 - y), x2 - x), v = speed(t), L = (nar ? 30 : 38) * v / 4.75, px = X(x), py = Y(y);
      sat(c, px, py, s, YE, a + Math.PI); K.arrow(c, px + Math.cos(a) * s * 2.8, py + Math.sin(a) * s * 2.8, px + Math.cos(a) * (s * 2.8 + L), py + Math.sin(a) * (s * 2.8 + L));
      if (go) { const g = nar ? 18 : 21, o = { a: 'right', b: 'top' }; K.txt(c, E, 'v = ' + v.toFixed(2) + ' km/s', W - 12, 10, o); K.txt(c, E, 't = ' + (t / 3600).toFixed(2) + ' h', W - 12, 10 + g, o); }
    },
    hit(x, y, E) { let best = null, d0 = 18; for (const id of ['1', '2', '3']) { const pts = id === '3' ? path(E, id, 30).slice(8) : path(E, id, 60).slice(6, 55); pts.push(E.P(BADGE[id])); const d = E.K.near(x, y, pts); if (d < d0) { d0 = d; best = id; } } return best; },
  });
}
