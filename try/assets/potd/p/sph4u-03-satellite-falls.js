/* sph4u-03-satellite-falls (puzzle of the day) */
/* SPH4U Ch 3: a space station orbits 400 km up (r = 6371 + 400 = 6771 km), drawn to scale; the station itself is drawn much larger than life.
   g there = 9.81 x (6371 / 6771)^2 = 8.7 m/s^2, about 89% of g on the ground. Orbital speed v = √(GM / r) = 7.67 km/s, period 2πr / v = 92.4 min.
   The picture shows 14 min of the orbit, 14 / 92.4 x 360° = 55°. With no gravity it would go straight along the tangent (the faint copy) and leave;
   the dashed lines show how far it has fallen below that straight line every 2 min. Units in the picture: 1000 km. */
{
  const K = Potd.kit, RE = 6.371, RO = 6.771, V = 7.67 * 60 / 1000, PER = 92.4, A0 = 117.3 * Math.PI / 180, MIN = 14, T = 3.5, GH = 9.81 * (RE / RO) ** 2;
  const mins = t => t * MIN / T, ang = m => A0 - m / PER * K.TAU;
  const pos = m => [RO * Math.cos(ang(m)), RO * Math.sin(ang(m))], straight = m => [RO * Math.cos(A0) + V * m * Math.sin(A0), RO * Math.sin(A0) - V * m * Math.cos(A0)];
  /* a space station in the style of the site's satellite (things.js), with more parts: a steel truss along the orbit, two solar wings on each end
     (blue cells with a lighter strip and a grid), white pressurised modules with shaded bands, and pale radiators */
  function station(c, E, x, y, a, al = 1) { const s = E.nar ? 0.85 : 1.05, A = window.PotdArt; c.save(); c.globalAlpha *= al; c.translate(x, y); c.rotate(a); c.scale(s, s); c.lineJoin = 'round';
    /* the truss */
    A.rbox(c, -27, -1.6, 54, 3.2, 0.8, '#aebacb', K.INK, 1); c.strokeStyle = '#5d6b82'; c.lineWidth = 0.7; c.beginPath(); for (let q = -26; q < 26; q += 3.2) { c.moveTo(q, -1.4); c.lineTo(q + 1.6, 1.4); c.lineTo(q + 3.2, -1.4); } c.stroke();
    /* solar wings: two on each side, above and below the truss */
    for (const gx of [-21, 21]) for (const gy of [-1, 1]) { const l = gx - 4.5, t = gy < 0 ? -16 : 2.2, w = 9, h = 13.8;
      K.box(c, l, t, w, h, '#2d5fc4', K.EDGE, 1); c.fillStyle = '#4a7fe0'; c.fillRect(l + 0.6, t + 0.6, w * 0.32, h - 1.2); c.strokeStyle = '#a9c4f5'; c.lineWidth = 0.55; c.beginPath(); for (let i = 1; i < 4; i++) { c.moveTo(l, t + h * i / 4); c.lineTo(l + w, t + h * i / 4); } c.moveTo(l + w / 2, t); c.lineTo(l + w / 2, t + h); c.stroke();
      K.line(c, [[gx, gy < 0 ? -1.6 : 1.6], [gx, gy < 0 ? t + h : t]], '#cfd8e6', 1.2); }
    /* radiators */
    for (const g of [-1, 1]) { K.box(c, g * 9 - 2.5, g < 0 ? -10 : 2, 5, 8, '#e9eef6', K.INK, 0.8); c.strokeStyle = '#9aa7bb'; c.lineWidth = 0.5; c.beginPath(); for (let i = 1; i < 4; i++) { const yy = (g < 0 ? -10 : 2) + i * 2; c.moveTo(g * 9 - 2.5, yy); c.lineTo(g * 9 + 2.5, yy); } c.stroke(); }
    /* modules: a long one across the truss and a short one along it */
    for (const [l, t, w, h] of [[-3.2, -9, 6.4, 18], [-8, -3, 16, 6]]) { A.rbox(c, l, t, w, h, 2.2, '#e9eef6', K.INK, 1.1); c.fillStyle = '#b9c4d4'; if (w < h) c.fillRect(l + w * 0.62, t + 1, w * 0.3, h - 2); else c.fillRect(l + 1, t + h * 0.62, w - 2, h * 0.3); c.strokeStyle = '#8f9bb0'; c.lineWidth = 0.6; c.beginPath(); if (w < h) for (const q of [0.3, 0.7]) { c.moveTo(l, t + h * q); c.lineTo(l + w, t + h * q); } else for (const q of [0.3, 0.7]) { c.moveTo(l + w * q, t); c.lineTo(l + w * q, t + h); } c.stroke(); }
    K.disc(c, 0, 0, 1.6, '#5d7196', K.INK, 0.6); c.restore(); }
  Potd.add({
    id: 'sph4u-03-satellite-falls', course: 'SPH4U', ch: 3, diff: 3, title: 'Gravity on an orbiting station',
    q: 'Does gravity act on the space station?', lede: 'A space station circles Earth 400 km up, drawn to scale here. The astronauts inside float.',
    picks: [{ a: 'Y', label: 'Yes, nearly full' }, { a: 'L', label: 'Only a tiny bit' }, { a: 'N', label: 'No, none' }], right: 'Y',
    ok: 'Right! Gravity there is still about 89% of ours.', no: 'Not quite. Gravity there is still about 89% of ours.',
    mis: 'Orbit isn’t “no gravity”. It is falling all the time.', why: 'Gravity pulls the station into a curve, so it keeps falling around Earth instead of flying off straight. Everyone inside falls with it.',
    aria: 'In space, the top of Earth fills the bottom of the picture. A dashed circle 400 km above the surface shows the orbit, drawn to scale. A space station, drawn larger than life, is on the orbit at the upper left with a green arrow showing it moving to the right.',
    view: { x: [-4.7, 4.7], y: [3.3, 9.4], nar: { x: [-4.4, 4.4], y: [3.0, 9.6] } }, T, rate: 0.5, hold: 1.5, note: '', slow: 'Sped up',
    still(c, E) {
      const { W, H, nar, k, X, Y } = E, [cx, cy] = E.P([0, 0]);
      K.lab(c, E, { grid: false });
      for (let i = 0; i < 70; i++) { const a = W * K.sd(i + 2), b = H * 0.75 * K.sd(i + 50); if (b < 36 && (a < 150 || a > W - 150)) continue; c.globalAlpha = 0.25 + 0.4 * K.sd(i + 9); K.disc(c, a, b, 0.6 + 0.8 * K.sd(i + 4), '#e9eef6'); } c.globalAlpha = 1;
      /* Earth: ocean, a few flat land shapes, a thin line of air */
      K.disc(c, cx, cy, (RE + 0.06) * k, 'rgba(140,200,255,.18)'); K.disc(c, cx, cy, RE * k, '#2f6fa8', K.INK, 1.6);
      c.save(); c.beginPath(); c.arc(cx, cy, RE * k - 1, 0, K.TAU); c.clip();
      const land = (a, r, n, sz) => { const q = a * Math.PI / 180, [x, y] = E.P([r * Math.cos(q), r * Math.sin(q)]); for (const [g, col] of [[1.2, '#2a6b40'], [0, '#3f8f5a']]) { c.fillStyle = col; c.beginPath(); for (let i = 0; i < n * 2; i++) { const u = (K.sd(i + a) - 0.5) * 2.6 * sz, v = (K.sd(i + a + 30) - 0.5) * 1.0 * sz, rr = (0.15 + 0.13 * K.sd(i + a + 60)) * sz; c.moveTo(x + u * k + rr * k + g, y + v * k); c.arc(x + u * k, y + v * k, rr * k + g, 0, K.TAU); } c.fill(); } };
      land(102, 5.95, 9, 1.0); land(72, 5.85, 8, 0.85); land(128, 5.7, 6, 0.8); land(55, 6.15, 5, 0.5); land(88, 6.25, 4, 0.35);
      c.restore();
      /* the orbit, to scale */
      c.setLineDash([4, 6]); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1.4; c.beginPath(); c.arc(cx, cy, RO * k, 0, K.TAU); c.stroke(); c.setLineDash([]);
      K.txt(c, E, 'Earth', X(0), Y(4.6), { a: 'center' });
    },
    frame(c, E, S) {
      const { X, Y, P, k, nar, W } = E, go = S.st !== 'ask', m = mins(S.t), [cx, cy] = P([0, 0]), w = nar ? 2.5 : 3;
      if (go) {
        /* the straight line it would take with no gravity, and how far it has fallen below it every 2 min (kept out from under the readings) */
        c.save(); c.beginPath(); c.rect(0, 0, W, E.H); c.rect(W - (nar ? 140 : 160), 0, nar ? 140 : 160, nar ? 48 : 56); c.clip('evenodd');
        const s0 = P(straight(0)), s1 = P(straight(Math.min(m, MIN))); K.line(c, [s0, s1], 'rgba(255,255,255,.5)', 1.4, [6, 6]);
        for (let q = 2; q <= m + 1e-9; q += 2) { const a = P(straight(q)), b = P(pos(q)); if (a[1] > 4) K.line(c, [a, b], 'rgba(255,214,10,.55)', 1.4, [3, 4]); K.disc(c, ...a, nar ? 2.6 : 3, 'rgba(233,238,246,.55)'); K.disc(c, ...b, nar ? 2.6 : 3, 'rgba(233,238,246,.7)'); }
        const g = P(straight(m)); station(c, E, ...g, Math.PI / 2 - A0, 0.35); c.restore();
        /* the label fades in only once the faint copy has moved clear of it, so the copy never slides across the words */
        if (m > 8) { c.globalAlpha = K.clamp((m - 8) / 1.5, 0, 1); const a = P(straight(6.5)); K.txt(c, E, 'With no gravity', a[0] - 14, a[1] - 4, { a: 'right' }); c.globalAlpha = 1; }
      }
      const [x, y] = P(pos(m)), a = ang(m); station(c, E, x, y, Math.PI / 2 - a);
      if (!go) { const tx = Math.sin(A0), ty = Math.cos(A0), L = nar ? 40 : 52, o = nar ? 30 : 36; K.arrow(c, x + tx * o, y + ty * o, x + tx * (o + L), y + ty * (o + L), '#3ddc84', w); }
      else { const ux = cx - x, uy = cy - y, d = Math.hypot(ux, uy), L = nar ? 34 : 44, o = nar ? 19 : 23; K.arrow(c, x + ux / d * o, y + uy / d * o, x + ux / d * (o + L), y + uy / d * (o + L), '#ff9f43', w); if (S.after >= 0) K.txt(c, E, 'gravity', x + ux / d * (o + L / 2) + 10, y + uy / d * (o + L / 2), {}); }
      K.txt(c, E, 't = ' + Math.round(Math.min(m, MIN)) + ' min', W - 12, 10, { a: 'right', b: 'top' });
      if (go) K.txt(c, E, 'g = ' + GH.toFixed(1) + ' m/s²', W - 12, nar ? 30 : 34, { a: 'right', b: 'top', c: '#ff9f43' });
    },
  });
}
