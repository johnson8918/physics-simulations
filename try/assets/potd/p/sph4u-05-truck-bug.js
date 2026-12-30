/* sph4u-05-truck-bug (puzzle of the day) */
/* SPH4U Ch 5: a truck at highway speed hits a bug hovering over the road. Who feels the bigger force?
   Numbers: truck 10 000 kg at 25 m/s, bug 1.0 g at rest. The hit lasts about 1 ms and the bug ends up moving with the truck:
   bug Δp = 0.001 kg × 25 m/s = 0.025 N·s, so the average force on it is 0.025 / 0.001 = 25 N. By the third law the bug pushes
   back on the truck with 25 N too; that changes the truck's speed by only 0.025 / 10 000 = 2.5 × 10⁻⁶ m/s.
   The truck rolls 25 m/s (slowed down) until it reaches the bug; the last frame is the moment of the hit. The bug is drawn much larger than life. */
{
  const VT = 25, XB = 6.4, YB = 2.3, X0 = 15.6, OR = '#ff9f43', CY = '#22b8f0', YE = '#ffd60a';
  /* the bug, drawn much larger than life in the demos' flat style: a striped bee with a dark head, a big eye, feelers and veined see-through wings */
  const A = window.PotdArt, INK = '#0a101d';
  function bug(c, x, y, s, fl) {
    c.save(); c.globalAlpha = 0.7; for (const d of [-1, 1]) { c.save(); c.translate(x + s * 0.1, y - s * 0.45); c.rotate(-0.35 - d * (0.25 + 0.35 * fl)); c.beginPath(); c.ellipse(0, -s * 0.45, s * 0.32, s * 0.62, 0, 0, A.TAU); c.fillStyle = '#e4f2ff'; c.fill(); c.strokeStyle = '#9fb8d0'; c.lineWidth = 1; c.stroke(); A.seg(c, [[0, 0], [0, -s * 0.9]], '#b8cde2', 0.8); c.restore(); } c.restore();
    for (const q of [-0.35, 0, 0.35]) A.seg(c, [[x + q * s, y + s * 0.4], [x + q * s - s * 0.12, y + s * 0.78]], INK, 1.3);
    A.poly(c, [[x + s * 0.95, y], [x + s * 1.3, y + s * 0.06], [x + s * 0.95, y + s * 0.16]], INK);
    c.beginPath(); c.ellipse(x, y, s, s * 0.58, 0, 0, A.TAU); c.fillStyle = '#ffd60a'; c.fill(); c.save(); c.clip(); c.fillStyle = '#2a2116'; for (const q of [-0.1, 0.32, 0.72]) c.fillRect(x + q * s, y - s, s * 0.2, 2 * s); c.fillStyle = 'rgba(255,255,255,.45)'; c.fillRect(x - s, y - s * 0.4, 2 * s, s * 0.14); c.restore();
    c.beginPath(); c.ellipse(x, y, s, s * 0.58, 0, 0, A.TAU); c.strokeStyle = INK; c.lineWidth = 1.3; c.stroke();
    A.disc(c, x - s * 0.95, y - s * 0.05, s * 0.42, '#3a2a12', INK, 1.2); A.disc(c, x - s * 1.08, y - s * 0.12, s * 0.17, '#141019'); A.disc(c, x - s * 1.12, y - s * 0.16, s * 0.06, '#fff');
    for (const d of [0.2, -0.25]) A.seg(c, [[x - s * 1.15, y - s * 0.32], [x - s * 1.45, y - s * (0.85 + d), x - s * 1.7, y - s * (0.7 + d)]], '#e9eef6', 1.1);
  }
  function squashed(c, x, y, s) {
    c.beginPath(); c.ellipse(x, y, s * 0.42, s * 0.9, 0, 0, A.TAU); c.fillStyle = '#ffd60a'; c.fill(); c.save(); c.clip(); c.fillStyle = '#2a2116'; for (const q of [-0.45, 0, 0.45]) c.fillRect(x - s, y + q * s - s * 0.1, 2 * s, s * 0.2); c.restore();
    c.beginPath(); c.ellipse(x, y, s * 0.42, s * 0.9, 0, 0, A.TAU); c.strokeStyle = INK; c.lineWidth = 1.3; c.stroke(); for (const d of [-1, 1]) { c.beginPath(); c.ellipse(x - s * 0.2, y + d * s * 0.9, s * 0.5, s * 0.2, d * 0.6, 0, A.TAU); c.fillStyle = 'rgba(228,242,255,.7)'; c.fill(); }
  }
  Potd.add({
    id: 'sph4u-05-truck-bug', course: 'SPH4U', ch: 5, diff: 2, title: 'The truck and the bug',
    q: 'Who feels the bigger force?', lede: 'A truck on the highway hits a bug hovering over the road.',
    picks: [{ a: 'T', label: 'The truck', dot: CY }, { a: 'E', label: 'Equal' }, { a: 'B', label: 'The bug', dot: YE }], right: 'E',
    ok: 'Right! The forces are equal.', no: 'Not quite. The forces are equal.',
    mis: 'Equal forces can have very unequal effects.', why: 'The bug and truck push on each other equally hard, but the bug’s tiny mass gets a huge change in velocity.',
    aria: 'At night on a road by the Ottawa River, a big truck drives left toward a small yellow bug hovering at the height of the truck’s cab.',
    view: { x: [0, 24], y: [-1.3, 9.6], nar: { x: [0.6, 20.6], y: [-1.6, 10.6] } }, T: (X0 - XB) / VT, rate: 0.2, hold: 1.6, note: 'Bug drawn larger',
    setup(E) { E.bs = E.nar ? 7 : 9; E.hb = E.bs / E.k; E.m = E.nar ? 0.95 : 1.2; },
    front(E, t) { return XB + E.hb + VT * (this.T - Math.min(t, this.T)); },
    still(c, E) {
      const K = E.K, { W, H, nar, k, X, Y } = E;
      K.night(c, E, { fb: Y(2.6), river: Y(0.75), moon: [W * (nar ? 0.42 : 0.5), nar ? 36 : 44], clouds: [[0.16, nar ? 34 : 36, nar ? 0.4 : 0.6, 1, 1], [0.82, nar ? 112 : 120, nar ? 0.32 : 0.5, 2, 0]] });
      K.lawn(c, E, Y(0.75));
      /* the road from the riverbank to the verge: asphalt, a pale edge line at the back and dashes down the middle */
      K.box(c, -2, Y(0.75), W + 4, Y(-0.7) - Y(0.75), '#2f3542', K.INK, 1.2); K.line(c, [[0, Y(0.75) + 3], [W, Y(0.75) + 3]], '#8a93a6', 1.6);
      for (let x = 6; x < W; x += 52) K.line(c, [[x, Y(0.1)], [x + 26, Y(0.1)]], '#c9b24a', 2.2);
      K.bands(c, W, Y(-0.7), H, ['#2c6b40', '#29643c', '#255c38']); K.grass(c, 0, W, Y(-0.7));
      K.bush(c, X(nar ? 1.6 : 1.4), Y(0.75) + 1, nar ? 0.7 : 1); K.pine(c, X(nar ? 19.2 : 22.4), Y(0.75) + 1, Math.max(k * 3.4, 50) / 44);
    },
    frame(c, E, S) {
      const K = E.K, { X, Y, k, nar, m, bs, W } = E, t = S.st === 'ask' ? 0 : S.t, xf = this.front(E, t), hit = S.st === 'done' || (S.st === 'play' && t >= this.T), u = k;
      /* the truck: PotdArt's box lorry facing left, 9.6 m long, its bumper at xf (0.08 m per drawing unit, so the cab is 3.4 m tall) */
      A.truck(c, X(xf) + 4.8 * u, Y(0), 9.6 * u, { dir: -1, col: CY, roll: -xf / 0.56 });
      /* its velocity, above the cab */
      if (!hit) { const y = Y(5.0), a = X(xf + 1.6), L = nar ? 40 : 52; K.arrow(c, a, y, a - L, y); c.font = `700 ${nar ? 13 : 15}px "Hanken Grotesk",system-ui`; if (a + 8 + c.measureText('25 m/s').width < W - 8) K.txt(c, E, '25 m/s', a + 8, y); else K.txt(c, E, '25 m/s', a - L / 2, y - (nar ? 14 : 16), { a: 'center' }); }
      /* the bug: hovering with beating wings, then flattened on the front of the cab */
      const bx = hit ? X(xf) - bs * 0.45 : X(XB), by = Y(YB);
      if (!hit) bug(c, bx, by, bs, Math.sin(S.now * 40) * 0.5 + 0.5); else squashed(c, bx, by, bs);
      /* at the hit: equal and opposite forces, one on the bug and one on the truck */
      if (S.after >= 0 || S.st === 'done') { const a = K.clamp(S.after * 2.5, 0, 1), L = (nar ? 44 : 58) * a, o = { a: 'center' }, ly = by - (nar ? 15 : 17);
        if (S.after < 0.5) { c.globalAlpha = 1 - S.after * 2; c.strokeStyle = '#ffe9a8'; c.lineWidth = 2; c.beginPath(); c.arc(X(xf), by, bs * (1.2 + S.after * 4), 0, K.TAU); c.stroke(); c.globalAlpha = 1; }
        if (L > 6) { K.arrow(c, bx - bs * 0.6, by, bx - bs * 0.6 - L, by, OR); K.arrow(c, X(xf) + 3, by, X(xf) + 3 + L, by, OR); }
        c.globalAlpha = a; K.txt(c, E, '25 N', bx - bs * 0.6 - L / 2, ly, o); K.txt(c, E, '25 N', X(xf) + 3 + L / 2, Math.min(ly, Y(3.45) - (nar ? 10 : 12)), o); /* above the cab roof */
        const g = nar ? 18 : 21; K.txt(c, E, 'Force on bug: 25 N', W - 12, 10, { a: 'right', b: 'top', c: YE }); K.txt(c, E, 'Force on truck: 25 N', W - 12, 10 + g, { a: 'right', b: 'top', c: CY }); c.globalAlpha = 1; }
    },
    hit(x, y, E) { const xf = this.front(E, 0), { X, Y } = E; if (Math.hypot(x - X(XB), y - Y(YB)) < E.bs + 14) return 'B'; if (x > X(xf - 0.3) && x < X(xf + 9.7) && y > Y(4.0) && y < Y(0)) return 'T'; return null; },
  });
}
