/* sph3u-03-skaters-push (puzzle of the day) */
/* SPH3U Ch 3: two skaters on the frozen Rideau River push off each other. One is twice as heavy.
   Numbers: 80 kg and 40 kg, each push 200 N for 0.40 s (third law: equal and opposite), ice friction left out.
   Heavier: a = 200/80 = 2.5 m/s^2, v = 1.0 m/s.  Lighter: a = 200/40 = 5.0 m/s^2, v = 2.0 m/s.
   Then 1.2 s of gliding: the heavier one goes 0.2 + 1.2 = 1.4 m, the lighter one 0.4 + 2.4 = 2.8 m. Dots on the ice every 0.4 s.
   Drawn with PotdArt.pusher: palm to palm, they lean in as the push straightens their arms (contact lasts the whole 0.40 s), then glide upright. */
{
  const OR = '#ff9f43', TP = 0.4, F = 200, MH = 80, ML = 40, X0 = 0.36, TG = 1.2, HH = 1.8, HL = 1.36;
  const xs = t => { const p = Math.min(t, TP), g = Math.max(0, t - TP), aH = F / MH, aL = F / ML; return [-X0 - aH * p * p / 2 - aH * TP * g, X0 + aL * p * p / 2 + aL * TP * g]; };
  Potd.add({
    id: 'sph3u-03-skaters-push', course: 'SPH3U', ch: 3, diff: 3, title: 'Skaters push apart',
    q: 'Who gets the bigger push?', lede: 'Two skaters stand face to face on the ice and push off each other. One is twice as heavy as the other.',
    picks: [{ a: 'H', label: 'Heavier skater', dot: '#22b8f0' }, { a: 'S', label: 'Equal pushes' }, { a: 'L', label: 'Lighter skater', dot: '#ffd60a' }], right: 'S',
    ok: 'Right! The pushes are equal. The lighter skater moves faster.', no: 'Not quite. The pushes are equal. The lighter skater moves faster.',
    mis: 'Equal forces don’t mean equal speeds.', why: 'Each pushes the other just as hard, but the same force speeds up a lighter body more.',
    aria: 'At night on the frozen Rideau River, a tall skater in a cyan jacket and a smaller skater in a yellow jacket stand face to face with their hands together.',
    view: { x: [-3.0, 4.6], y: [-0.9, 3.9], nar: { x: [-3.0, 4.6], y: [-0.9, 4.6] } }, T: TP + TG, rate: 0.5, hold: 1.3, note: 'No friction on the ice',
    still(c, E) {
      const K = E.K, { W, H, nar, k, X, Y } = E, fb = Y(nar ? 2.0 : 1.7);
      K.night(c, E, { fb, river: fb, moon: [W * 0.8, nar ? 34 : 42], clouds: [[0.42, nar ? 30 : 32, nar ? 0.4 : 0.6, 1, 1], [0.12, nar ? 80 : 96, nar ? 0.32 : 0.5, 2, 0]] });
      /* the river ice (PotdArt.ice: pale bands, white scratches, faint cracks, a bright edge at the far bank) */
      PotdArt.ice(c, 0, W, fb, H - fb);
      for (const [fx, s] of [[0.06, 1], [0.93, 0.8]]) { c.fillStyle = '#f4f8fc'; c.beginPath(); c.ellipse(W * fx, fb + 1, 40 * s * (nar ? 0.7 : 1), 8 * s, 0, Math.PI, 0); c.fill(); c.strokeStyle = '#9ec5df'; c.lineWidth = 1.2; c.stroke(); c.fillStyle = 'rgba(158,197,223,.5)'; c.beginPath(); c.ellipse(W * fx + 6 * s, fb + 1, 26 * s * (nar ? 0.7 : 1), 4 * s, 0, Math.PI, 0); c.fill(); }
    },
    frame(c, E, S) {
      const K = E.K, { X, Y, k, nar, W } = E, t = S.t, [xh, xl] = xs(t), gy = Y(0), push = S.st !== 'ask' && t < TP, hy = 1.15;
      /* dots on the ice where each skater was every 0.4 s */
      if (S.st !== 'ask') for (let s = 0.4; s <= t + 1e-6; s += 0.4) { const [a, b] = xs(s); K.disc(c, X(a), gy + 6, 3.4, '#22b8f0', K.INK, 1); K.disc(c, X(b), gy + 6, 3.4, '#ffd60a', K.INK, 1); }
      /* palm to palm, elbows bent; as the push goes on their feet slide apart under them, so they lean in more while the arms straighten (PotdArt.pusher).
         The palms meet where both arms reach equally far; once the push is over the arms come down and they glide upright */
      const tp = S.st === 'ask' ? 0 : Math.min(t, TP), w = tp / TP, lean = 6 + 18 * w * w * (3 - 2 * w), rel = S.st === 'ask' ? 0 : K.clamp((t - TP) / 0.35, 0, 1), RAD = Math.PI / 180;
      const sh = (x, h, d) => [x + d * 0.49 * Math.sin(lean * RAD) * h / 1.7, (0.885 + 0.49 * Math.cos(lean * RAD)) * h / 1.7], reach = (h, y) => Math.sqrt(Math.max(0, (0.554 * h / 1.7) ** 2 - y * y));
      const [sa, sb] = [sh(xs(tp)[0], HH, 1), sh(xs(tp)[1], HL, -1)], ra = reach(HH, sa[1] - hy), rb = reach(HL, sb[1] - hy), cx = sa[0] + (sb[0] - sa[0]) * ra / (ra + rb);
      for (const [x, h, d, top, o] of [[xh, HH, 1, '#22b8f0', { hair: '#3b2a1e' }], [xl, HL, -1, '#ffd60a', { hair: '#7a4a24', long: true }]]) {
        const look = Object.assign({ top, pants: '#3a4b68', shoe: '#1b2233', mood: 'smile' }, o), q = h / 1.7;
        if (rel >= 1) People.stand(c, X(x), gy, h * k, d, look);
        else { const rest = [X(x + d * 0.12 * q), Y(0.42 * h)], lo = (a, b) => [a[0] + (b[0] - a[0]) * rel, a[1] + (b[1] - a[1]) * rel], n = [X(cx), Y(hy - 0.02)], f = [X(cx), Y(hy + 0.04)];
          PotdArt.pusher(c, { x: X(x), y: gy, k, h, dir: d, lean: lean * (1 - rel), drop: 0.03 * (1 - rel), strain: 0, follow: false, feet: [{ x: X(x + d * 0.04 * q) }, { x: X(x - d * 0.1 * q) }],
            hands: rel > 0 ? [{ at: lo(n, rest), kind: 'ball' }, { at: lo(f, [rest[0] - d * 0.03 * k, rest[1]]), kind: 'ball' }] : [{ at: n, kind: 'flat' }, { at: f, kind: 'flat' }], look }); }
        /* skate blades: steel with a dark edge so they read on the pale ice */
        K.line(c, [[X(x) - 0.22 * k, gy + 1.5], [X(x) + 0.22 * k, gy + 1.5]], K.INK, 3.6); K.line(c, [[X(x) - 0.22 * k, gy + 1.5], [X(x) + 0.22 * k, gy + 1.5]], '#c3cfe2', 1.8); }
      /* the two pushes while the hands touch: the same size, opposite ways */
      const fy = Y(HH + 0.42);
      if (push) { const L = nar ? 46 : 64, x = X(0); K.arrow(c, x - 4, fy, x - 4 - L, fy, OR); K.arrow(c, x + 4, fy, x + 4 + L, fy, OR); const o = { a: 'center', s: nar ? 13 : 15 }; K.txt(c, E, '200 N', x - 4 - L / 2, fy - 15, o); K.txt(c, E, '200 N', x + 4 + L / 2, fy - 15, o); }
      /* after the push: velocity arrows, the lighter one's twice as long */
      if (S.st !== 'ask' && t >= TP) { const u = nar ? 26 : 36, o = { a: 'center', s: nar ? 13 : 15 }; c.globalAlpha = K.clamp((t - TP) / 0.25, 0, 1);
        const a = X(xh), b = X(xl), ya = Y(HH + 0.32), yb = Y(HL + 0.32); K.arrow(c, a, ya, a - u, ya); K.txt(c, E, '1.0 m/s', a - u / 2, ya - 15, o); K.arrow(c, b, yb, b + 2 * u, yb); K.txt(c, E, '2.0 m/s', b + u, yb - 15, o); c.globalAlpha = 1; }
      K.txt(c, E, 't = ' + t.toFixed(2) + ' s', W - 12, 10, { a: 'right', b: 'top' });
    },
    hit(x, y, E) { const [a, b] = xs(0); if (Math.abs(x - E.X(a)) < 0.3 * E.k && y > E.Y(HH) && y < E.Y(0)) return 'H'; if (Math.abs(x - E.X(b)) < 0.3 * E.k && y > E.Y(HL) && y < E.Y(0)) return 'L'; return null; },
  });
}
