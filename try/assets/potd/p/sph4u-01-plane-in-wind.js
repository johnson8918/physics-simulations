/* sph4u-01-plane-in-wind (puzzle of the day) */
/* SPH4U Ch 1: a small plane heads due north while a wind blows from the west. Which path does it take over the ground? Seen from above.
   Numbers: air velocity 60 m/s [N], wind 20 m/s [E]. Ground velocity = 60 [N] + 20 [E] = sqrt(60^2 + 20^2) = 63.2 m/s [N18°E] (tan = 20 / 60).
   In 20 s it goes 1200 m north and 400 m east, nose still pointing north the whole way (it crabs). Choices end 1200 m north: 1 at 0 m, 2 at 400 m east, 3 at 400 m west.
   The vector triangle: 1.5 px per m/s on a laptop, 1.1 on a phone. */
{
  const VA = 60, VW = 20, T = 20, NY = VA * T, EX = VW * T;
  const END = { 1: [0, NY], 2: [EX, NY], 3: [-EX, NY] };
  const at = (id, q) => [END[id][0] * q, END[id][1] * q];
  /* the flight demo's plane seen from above (PotdArt.planeTop), nose north, with its soft shadow on the ground below; a for faint copies */
  function plane(c, K, x, y, L, a = 1, now = 0) {
    const A = window.PotdArt; if (a === 1) { c.save(); c.globalAlpha *= a * 0.32; c.filter = 'brightness(0)'; A.planeTop(c, x + L * 0.16, y + L * 0.24, L * 0.94, -Math.PI / 2); c.restore(); }
    A.planeTop(c, x, y, L, -Math.PI / 2, { a, spin: now * 40 });
  }
  const path = (E, id) => Array.from({ length: 21 }, (_, i) => E.P(at(id, i / 20)));
  const badgeAt = (E, id) => { const [x, y] = E.P(END[id]); return [x, y - (E.nar ? 28 : 36)]; };
  Potd.add({
    id: 'sph4u-01-plane-in-wind', course: 'SPH4U', ch: 1, diff: 3, title: 'A plane in a crosswind',
    q: 'Which path does the plane take over the ground?', lede: 'The plane points due north the whole flight, while a steady wind blows from the west.',
    picks: [{ a: '1', label: 'Path 1', n: '1' }, { a: '2', label: 'Path 2', n: '2' }, { a: '3', label: 'Path 3', n: '3' }], right: '2',
    ok: 'Right! It drifts east with the wind.', no: 'Not quite. It drifts east with the wind.',
    mis: 'Where a plane points is not where it goes.', why: 'The ground velocity is the plane’s velocity through the air plus the wind’s, added tip to tail, so it slants east of north.',
    aria: 'Fields and the Ottawa River seen from above, with north up. A small plane at the bottom points north. Faint cyan wind streaks blow toward the east. Three dashed paths leave the plane: 1 goes straight north, 2 slants north east, 3 slants north west.',
    view: { x: [-1150, 1550], y: [-190, 1640], nar: { x: [-900, 1100], y: [-240, 1740] } }, T, rate: 4, hold: 1.6, note: 'Seen from above', slow: '4× faster',
    setup(E) { E.L = E.nar ? 38 : 50; E.u = E.nar ? 1.5 : 2; },
    still(c, E) {
      const K = E.K, { W, H, nar, k, X, Y } = E;
      /* fields in quiet patches, a road, the river, a few tree tops */
      c.fillStyle = '#21402d'; c.fillRect(0, 0, W, H);
      for (let i = 0; i < 26; i++) { const x = W * K.sd(i + 3) - 30, y = H * K.sd(i + 40) - 20, w = 50 + 90 * K.sd(i + 70), h = 34 + 60 * K.sd(i + 90); K.box(c, x, y, w, h, ['#244632', '#1e3b2a', '#27493a'][i % 3], 'rgba(10,20,14,.35)', 1); }
      const rv = x => Y(760 + 60 * Math.sin(x / 520)), rw = 120;
      c.beginPath(); for (let x = -1400; x <= 1800; x += 50) c.lineTo(X(x), rv(x) - rw * k); for (let x = 1800; x >= -1400; x -= 50) c.lineTo(X(x), rv(x) + rw * k); c.closePath(); c.fillStyle = '#174c68'; c.fill();
      for (const sgn of [-1, 1]) { c.beginPath(); for (let x = -1400; x <= 1800; x += 50) c.lineTo(X(x), rv(x) + sgn * rw * k); c.strokeStyle = 'rgba(214,236,246,.35)'; c.lineWidth = 1.4; c.stroke(); }
      K.line(c, [[X(-1400), Y(260)], [X(1800), Y(330)]], '#3b4252', nar ? 4 : 5); K.line(c, [[X(-1400), Y(260)], [X(1800), Y(330)]], 'rgba(233,212,138,.5)', 1, [6, 8]);
      const tree = (px, py, r) => { const L = [[-0.55, 0.2, 0.75], [0.5, 0.25, 0.7], [0, -0.35, 0.85]]; c.fillStyle = 'rgba(6,16,10,.38)'; c.beginPath(); for (const [i, j, q] of L) { c.moveTo(px + (i + 0.35 + q) * r, py + (j + 0.45) * r); c.arc(px + (i + 0.35) * r, py + (j + 0.45) * r, q * r, 0, K.TAU); } c.fill(); for (const [g, col] of [[1.2, '#123222'], [0, '#2c6a43']]) { c.fillStyle = col; c.beginPath(); for (const [i, j, q] of L) { c.moveTo(px + i * r + q * r + g, py + j * r); c.arc(px + i * r, py + j * r, q * r + g, 0, K.TAU); } c.fill(); } c.fillStyle = '#4f9a66'; c.beginPath(); for (const [i, j, q] of L) { c.moveTo(px + (i - 0.18) * r + q * 0.45 * r, py + (j - 0.2) * r); c.arc(px + (i - 0.18) * r, py + (j - 0.2) * r, q * 0.45 * r, 0, K.TAU); } c.fill(); };
      for (let i = 0; i < 14; i++) { const x = W * K.sd(i + 120), y = H * K.sd(i + 160); if (Math.abs(y - rv((x - X(0)) / k)) < rw * k + 12) continue; tree(x, y, nar ? 6 : 8); }
      K.txt(c, E, 'Ottawa River', X(nar ? 720 : 1050), rv(nar ? 720 : 1050) + 1, { a: 'center', s: 12, w: 600, c: '#9fc3db' });
      /* north arrow and the start */
      const nx = 22, ny = nar ? 68 : 78; K.arrow(c, nx, ny, nx, ny - (nar ? 26 : 32), '#9fb0cc', 2); K.txt(c, E, 'N', nx + 9, ny - (nar ? 22 : 28), { c: '#c9d4e6', s: 13 });
    },
    frame(c, E, S) {
      const K = E.K, { X, Y, P, L, u, nar, k, W, H } = E, going = S.st !== 'ask', t = going ? S.t : 0;
      /* wind streaks drifting east all the time */
      c.strokeStyle = 'rgba(34,184,240,.42)'; c.lineWidth = 1.4; c.beginPath(); const span = 3000;
      for (let i = 0; i < 26; i++) { const x0 = -1300 + ((span * K.sd(i + 7) + VW * 4 * S.now * 6) % span), y0 = -100 + 1800 * K.sd(i + 33), l = nar ? 14 : 20; c.moveTo(X(x0), Y(y0)); c.lineTo(X(x0) + l, Y(y0)); } c.stroke();
      const wx = X(nar ? 560 : 900), wy = Y(nar ? 120 : 110); K.arrow(c, wx, wy, wx + VW * u * 2, wy, '#22b8f0', nar ? 2.5 : 3); K.txt(c, E, 'Wind', wx + VW * u, wy - (nar ? 13 : 15), { a: 'center', c: '#9fdcf7' });
      /* the three paths and their badges */
      for (const id of ['1', '2', '3']) K.dashed(c, path(E, id), S.st === 'done' ? (id === this.right ? 0.7 : 0.25) : 0.62);
      for (const id of ['1', '2', '3']) { c.globalAlpha = S.st === 'done' && id !== this.right && id !== S.pick ? 0.45 : 1; K.badge(c, E, id, ...badgeAt(E, id), going && id === S.pick); c.globalAlpha = 1; }
      /* the flight: faint copies every 4 s, nose north each time */
      if (going) for (let s = 4; s <= t + 1e-9 && s < T; s += 4) plane(c, K, ...P(at('2', s / T)), L, 0.35);
      const [x, y] = P(at('2', Math.min(t, T) / T)); plane(c, K, x, y, L, 1, S.now);
      if (!going) { K.arrow(c, x, y - L / 2 - 4, x, y - L / 2 - 4 - VA * u * 0.6, '#3ddc84', nar ? 2.5 : 3); }
      /* the vector triangle, tip to tail, once it lands */
      if (S.after >= 0) { c.globalAlpha = K.clamp(S.after * 2, 0, 1); const v = nar ? 1.1 : 1.5, lx = nar ? 56 : 70, by = H - (nar ? 14 : 24), gy = by - VA * v, tx = lx + VW * v, ly = by - VA * v * 0.25;
        K.arrow(c, lx, by, lx, gy, '#3ddc84', nar ? 2.5 : 3); K.arrow(c, lx, gy, tx, gy, '#22b8f0', nar ? 2.5 : 3); K.arrow(c, lx, by, K.mix(lx, tx, 0.93), K.mix(by, gy, 0.93), '#ffd60a', nar ? 2.5 : 3);
        K.txt(c, E, 'plane', lx - 8, ly, { a: 'right', c: '#3ddc84' }); K.txt(c, E, 'wind', (lx + tx) / 2, gy - (nar ? 13 : 15), { a: 'center', c: '#22b8f0' }); K.txt(c, E, 'ground', lx + VW * v * 0.25 + 12, ly, { c: '#ffd60a' });
        c.globalAlpha = 1; }
      /* readings */
      const gap = nar ? 18 : 21, R = W - 12; K.txt(c, E, 'Plane 60 m/s [N]', R, 10, { a: 'right', b: 'top', c: '#3ddc84' }); K.txt(c, E, 'Wind 20 m/s [E]', R, 10 + gap, { a: 'right', b: 'top', c: '#22b8f0' });
      if (S.after >= 0) K.txt(c, E, 'Ground 63 m/s', R, 10 + 2 * gap, { a: 'right', b: 'top', c: '#ffd60a' });
    },
    hit(x, y, E) { let best = null, d0 = 20; for (const id of ['1', '2', '3']) { const d = E.K.near(x, y, [...path(E, id).slice(4), badgeAt(E, id)]); if (d < d0) { d0 = d; best = id; } } return best; },
  });
}
