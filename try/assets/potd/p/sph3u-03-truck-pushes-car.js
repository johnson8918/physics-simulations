/* sph3u-03-truck-pushes-car (puzzle of the day) */
/* SPH3U Ch 3: a pickup truck pushes a stalled car along a road by the Ottawa River and speeds it up.
   Numbers: car 1200 kg, truck 2500 kg, both start at 0.5 m/s and speed up at a = 0.50 m/s^2 for 3.0 s (to 2.0 m/s, 3.75 m).
   Push on the car = m a = 1200 kg x 0.50 m/s^2 = 600 N forward (rolling friction left out). By the third law the car pushes back on the truck with 600 N.
   The truck still speeds up because the road pushes its tires forward with (2500 + 1200) x 0.50 = 1850 N. */
{
  const OR = '#ff9f43', V0 = 0.5, AC = 0.5, LC = 4.5, LT = 5.5, X0 = 1;
  /* side views facing right (PotdArt.car as a sedan, PotdArt.pickup): the car's rear and the truck's front bumper meet at pixel x1; d is how far they have rolled (m) */
  const car = (c, E, x1, gy, d) => PotdArt.car(c, x1 + 0.5 * LC * E.k, gy, LC * E.k, { kind: 'sedan', col: '#ffd60a', roll: d / (6.8 / 73 * LC) });
  const truck = (c, E, x1, gy, d) => PotdArt.pickup(c, x1 - 39.5 / 80 * LT * E.k, gy, LT * E.k, { col: '#22b8f0', roll: d / (7 / 80 * LT) });
  Potd.add({
    id: 'sph3u-03-truck-pushes-car', course: 'SPH3U', ch: 3, diff: 4, title: 'A truck pushes a car',
    q: 'Which pushes harder on the other?', lede: 'The truck pushes the stalled car along the road, and both speed up.',
    picks: [{ a: 'T', label: 'The truck', dot: '#22b8f0' }, { a: 'C', label: 'The car', dot: '#ffd60a' }, { a: 'E', label: 'Equal pushes' }], right: 'E',
    ok: 'Right! They push on each other equally.', no: 'Not quite. They push on each other equally.',
    mis: 'Bigger or faster does not mean a bigger push.', why: 'Forces come in pairs: the truck pushes the car forward exactly as hard as the car pushes the truck back.',
    aria: 'At night on a road by the Ottawa River, a cyan pickup truck has its front bumper against the back of a stalled yellow car. Both face right.',
    view: { x: [-1, 17], y: [-2.5, 9.3], nar: { x: [-0.5, 15.5], y: [-2.5, 10.6] } }, T: 3, rate: 1, hold: 1.3, note: '', slow: '',
    still(c, E) {
      const K = E.K, { W, H, nar, k, X, Y } = E, gy = Y(0), rd = Math.max(10, k * 0.6);
      K.night(c, E, { fb: Y(3), river: gy - 4, tower: X(nar ? 4.5 : 5), clouds: [[0.3, nar ? 34 : 34, nar ? 0.4 : 0.62, 1, 1], [0.12, nar ? 96 : 116, nar ? 0.32 : 0.5, 2, 0]] });
      /* the lawn, then the road as on the motion-graphs page (scenery.js Road.lane): asphalt with light edges and yellow dashes, the wheels on it */
      const rt = gy - rd * 0.55, rb = gy + rd * 0.75; K.lawn(c, E, rt - 3, { edge: false });
      c.fillStyle = '#303b50'; c.fillRect(0, rt, W, rb - rt); c.fillStyle = '#6d7c95'; c.fillRect(0, rt, W, 1.6); c.fillStyle = '#8c9ab1'; c.fillRect(0, rb - 1.6, W, 1.6); c.fillStyle = '#131d30'; c.fillRect(0, rb, W, nar ? 4 : 6);
      c.fillStyle = 'rgba(232,206,120,.75)'; for (let a = 8; a < W; a += nar ? 30 : 40) c.fillRect(a, gy - rd * 0.22 - 0.9, nar ? 15 : 20, 1.8);
      if (!nar) K.bush(c, X(15.6), rt - 2, k / 24);
    },
    frame(c, E, S) {
      const K = E.K, { X, Y, k, nar, W } = E, t = S.t, d = V0 * t + AC * t * t / 2, xc = X0 + LT + d, gy = Y(0);
      truck(c, E, X(xc), gy, d); car(c, E, X(xc), gy, d);
      /* the pair of pushes, drawn above the bumpers where they meet: same length, opposite ways */
      if (S.st !== 'ask') { const f = K.clamp((t - 0.2) / 0.6, 0, 1), x = X(xc), y = Y(nar ? 3.7 : 3.3), L = (nar ? 64 : 80) * f;
        c.globalAlpha = f; K.line(c, [[x, gy - 0.75 * k], [x, y + 8]], 'rgba(255,255,255,.5)', 1.4, [4, 4]);
        if (L > 6) { K.arrow(c, x + 4, y, x + 4 + L, y, OR); K.arrow(c, x - 4, y, x - 4 - L, y, OR); }
        if (f === 1) { const o = { a: 'center', s: nar ? 13 : 15 }; K.txt(c, E, 'on car', x + 2 + L / 2, y - (nar ? 14 : 16), o); K.txt(c, E, 'on truck', x - 2 - L / 2, y - (nar ? 14 : 16), o); K.txt(c, E, '600 N', x + 2 + L / 2, y + (nar ? 15 : 17), o); K.txt(c, E, '600 N', x - 2 - L / 2, y + (nar ? 15 : 17), o); }
        c.globalAlpha = 1; }
      K.txt(c, E, 'v = ' + (V0 + AC * t).toFixed(1) + ' m/s', W - 12, 10, { a: 'right', b: 'top' });
    },
  });
}
