/* sph4u-03-string-snaps (puzzle of the day) */
/* SPH4U Ch 3: a ball on a string goes round a vertical circle and the string snaps at the very top. Model puzzle: a lawn scene, choices drawn as numbered dashed paths. */
{
  const G = 9.81, R = 1.0, HP = 2.6, VT = 4.5, TOP = HP + R, TL = Math.sqrt(2 * TOP / G), XL = VT * TL;
  const vAt = f => Math.sqrt(VT * VT + 2 * G * R * (1 - Math.cos(f)));
  /* the ball's angle past the top, going round at the right speed for each point (from energy), at real time s; one turn takes TURN seconds */
  const TURN = (() => { let f = 0, t = 0; while (f < Math.PI * 2) { f += vAt(f) / R * 0.001; t += 0.001; } return t; })();
  const angle = s => { let f = 0, t = 0, u = ((s % TURN) + TURN) % TURN; while (t < u) { f += vAt(f) / R * 0.002; t += 0.002; } return f; };
  const PATHS = {
    1: q => [0, TOP + 1.5 * q],
    2: q => { const t = q * TL; return [VT * t, TOP - G * t * t / 2]; },
    3: q => { const u = 1 - q, a = [0, TOP], b = [1.25, TOP + 0.05], c = [2.05, HP - 0.2], d = [1.55, 0]; return [0, 1].map(i => u * u * u * a[i] + 3 * u * u * q * b[i] + 3 * u * q * q * c[i] + q * q * q * d[i]); },
  };
  const path = (E, id, n = 40) => Array.from({ length: n + 1 }, (_, i) => E.P(PATHS[id](i / n)));
  const ends = E => ({ 1: [E.X(0) + (E.nar ? 18 : 22), E.Y(TOP + 1.2)], 2: [E.X(XL) + (E.nar ? 22 : 30), E.Y(0) - (E.nar ? 36 : 44)], 3: [E.X(1.55) + (E.nar ? 20 : 25), E.Y(0) - (E.nar ? 24 : 30)] });
  /* the ball circles in 'ask'; once a path is picked it finishes its turn to the top (the lead-in), then flies */
  const LEAD = 1.2;
  Potd.add({
    id: 'sph4u-03-string-snaps', course: 'SPH4U', ch: 3, diff: 3, title: 'The string snaps at the top',
    q: 'Which path does the ball take?', lede: 'A motor swings the ball round on a string. The string snaps when the ball is at the very top.',
    picks: [{ a: '1', label: 'Path 1', n: '1' }, { a: '2', label: 'Path 2', n: '2' }, { a: '3', label: 'Path 3', n: '3' }], right: '2',
    ok: 'Right! It flies off sideways, then falls.', no: 'Not quite. It flies off sideways, then falls.',
    mis: 'With no string, nothing pulls the ball to the centre.', why: 'At the top it is moving sideways, so it flies off sideways and gravity curves it down, like any projectile.',
    aria: 'At night on a lawn by the Rideau River, a motor on a post swings a ball round a circle on a string. Three dashed paths start at the top of the circle: 1 goes straight up, 2 goes off sideways and curves down to the lawn, 3 keeps curving round toward the post.',
    view: { x: [-3.3, 6.2], y: [-0.9, 6.0], nar: { x: [-2.3, 6.2], y: [-0.9, 6.0] } }, T: LEAD + TL, rate: 0.55,
    still(c, E) {
      const K = E.K, { W, nar, k, X, Y } = E, gy = Y(0);
      K.night(c, E, { fb: Y(1.25), river: gy, clouds: [[0.58, nar ? 32 : 30, nar ? 0.4 : 0.62, 1, 1], [0.13, nar ? 98 : 120, nar ? 0.34 : 0.55, 2, 0]] });
      K.lawn(c, E, gy); K.oak(c, X(-2.55), gy + 1, Math.max(k * 2.9, nar ? 64 : 0) / 38); K.bush(c, X(5.55), gy + 1, k / 30);
    },
    frame(c, E, S) {
      const K = E.K, { X, Y, P, r, nar, k } = E, m = nar ? 0.95 : 1.2, px = X(0), py = Y(HP), gy = Y(0), E2 = ends(E);
      /* where the ball is: circling, finishing its turn after the pick, or flying */
      const lead = S.st === 'ask' ? -1 : Math.min(S.t, LEAD), start = this._f0 ?? 0;
      let f, fly = -1; if (S.st === 'ask') { f = angle(S.now * this.rate); this._f0 = f; } else if (S.t < LEAD) { f = start + (Math.PI * 2 - start) * (S.t / LEAD); } else { fly = S.t - LEAD; }
      if (S.st === 'done') fly = TL;
      c.setLineDash([3, 6]); c.strokeStyle = 'rgba(255,255,255,.2)'; c.lineWidth = 1.4; c.beginPath(); c.arc(px, py, R * k, 0, K.TAU); c.stroke(); c.setLineDash([]);
      for (const id of ['1', '2', '3']) K.dashed(c, path(E, id), S.st === 'done' ? (id === this.right ? 0.7 : 0.25) : 0.62);
      for (const id of ['1', '2', '3']) { c.globalAlpha = S.st === 'done' && id !== this.right && id !== S.pick ? 0.45 : 1; K.badge(c, E, id, ...E2[id], S.st !== 'ask' && id === S.pick); c.globalAlpha = 1; }
      /* the stand and motor, and the string: tight to the ball, or hanging loose once it has snapped */
      K.box(c, px - 16 * m, gy - 7 * m, 32 * m, 7 * m, '#3a4b68'); K.box(c, px - 4.5 * m, py, 9 * m, gy - 7 * m - py, '#3a4b68');
      c.strokeStyle = '#cfd8e6'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(px, py);
      if (fly < 0) { const [bx, by] = P([R * Math.sin(f), HP + R * Math.cos(f)]); c.lineTo(bx, by); }
      else { const h = fly / this.rate, sw = 0.5 * Math.exp(-h * 1.6) * Math.cos(h * 5), a = sw + 0.15, q = R * k * 0.8; c.quadraticCurveTo(px + Math.sin(a) * q * 0.6, py + q * 0.55, px + Math.sin(a) * q, py + Math.cos(a) * q); }
      c.stroke(); K.disc(c, px, py, 9 * m, '#5d7196', K.EDGE, 1.8); K.disc(c, px, py, 3 * m, '#16213a');
      if (fly < 0) { const [x, y] = P([R * Math.sin(f), HP + R * Math.cos(f)]); K.ball(c, E, x, y); if (S.st === 'ask') { const ux = Math.cos(f), uy = -Math.sin(f), L = Math.max(30, vAt(f) * k * 0.18); K.arrow(c, x + ux * (r + 3), y - uy * (r + 3), x + ux * (r + 3 + L), y - uy * (r + 3 + L)); } }
      else {
        for (let s = 0.1; s <= fly + 1e-9 && s < TL; s += 0.1) { const [x, y] = P(PATHS[2](s / TL)); K.ball(c, E, x, y, '#ffd60a', '', 0.3); }
        const [x0, y0] = P([0, TOP]); K.arrow(c, x0 + r + 3, y0, x0 + r + 3 + Math.max(30, VT * k * 0.18), y0, 'rgba(61,220,132,.75)');
        const [x, y] = P(PATHS[2](Math.min(fly, TL) / TL)); K.ball(c, E, x, Math.min(y, gy - r + 2));
        if (S.after >= 0) for (let i = 0; i < 2; i++) { const p = K.clamp((S.after - i * 0.15) / 0.8, 0, 1); if (p <= 0 || p >= 1) continue; c.globalAlpha = 1 - p; c.strokeStyle = '#d6ecff'; c.lineWidth = 2; c.beginPath(); c.ellipse(x, gy + 1, r + k * 0.5 * p, (r + k * 0.5 * p) * 0.2, 0, 0, K.TAU); c.stroke(); c.globalAlpha = 1; }
      }
    },
    hit(x, y, E) { const E2 = ends(E); let best = null, d0 = 18; for (const id of ['1', '2', '3']) { const d = E.K.near(x, y, [...path(E, id).slice(6), E2[id]]); if (d < d0) { d0 = d; best = id; } } return best; },
  });
}
