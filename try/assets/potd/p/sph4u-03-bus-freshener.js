/* sph4u-03-bus-freshener (puzzle of the day) */
/* SPH4U Ch 3: a bus starts from rest and speeds up at 3.0 m/s^2 for 1.6 s (to 4.8 m/s, 3.84 m). An air freshener hangs on a 1.0 m cord from the ceiling rail.
   The picture follows the bus. In the bus, the cord settles where tan θ = a / g = 3.0 / 9.81, θ = 17° back from straight down: the cord must pull the freshener forward to speed it up.
   Swing found by stepping θ'' = (a cos θ − g sin θ) / L − c θ' (θ > 0 = tilted back), with damping c = 5.5 /s so it settles at 17° by the end (period 2.0 s). */
{
  const K = Potd.kit, G = 9.81, A = 3, T = 1.6, L = 1.0, CD = 5.5, U = 8.0, RAIL = 2.78, FL = 0.9, BX0 = 0, TH = Math.atan(A / G);
  const SW = (() => { const out = [0]; let th = 0, w = 0; const dt = 0.0005; for (let n = 1; n <= T / dt + 2; n++) { w += ((A * Math.cos(th) - G * Math.sin(th)) / L - CD * w) * dt; th += w * dt; if (n % 10 === 0) out.push(th); } return out; })();
  const ang = t => SW[Math.max(0, Math.min(SW.length - 1, Math.round(t / 0.005)))], bus = t => BX0 + A * t * t / 2;
  /* the picture follows the bus, so the road's dashes and the bushes slide back past it */
  /* a city bus seen from the side with its near wall cut away, rear at x0 (m): shell, far windows, seats, floor, wheels. turn = the wheels' angle */
  function cityBus(c, E, x0, turn, skip = [99, 99]) {
    /* restyled after the ball-on-a-bus demo: red shell, see-through near side, light window frames on the far wall, blue seats, yellow grab poles, the demos' tyres */
    const { X, Y, k } = E, P = (a, b) => [X(x0 + a), Y(b)], A = window.PotdArt, RED = '#c03a48', RDK = '#8f2533', RLT = '#e0606c';
    /* the far wall inside: dark blue, a lighter band under the windows */
    K.poly(c, [P(0, FL), P(0, 3.05), P(9.55, 3.05), P(9.95, 2.7), P(10, FL)], '#1d2a44', K.INK, 1.4); K.poly(c, [P(0.05, FL + 0.05), P(9.95, FL + 0.05), P(9.95, 1.62), P(0.05, 1.62)], '#24344f');
    /* far windows: night sky seen through them, a glare stripe, and light frames */
    for (let i = 0; i < 5; i++) { const [l, t] = P(0.5 + i * 1.75, 2.62), [r, b] = P(1.98 + i * 1.75, 1.72), rad = Math.min(5, 0.12 * k); A.rbox(c, l, t, r - l, b - t, rad, '#2b5a8a', null);
      c.save(); A.rbox(c, l, t, r - l, b - t, rad, null, null); c.clip(); c.fillStyle = '#356b9a'; c.fillRect(l, (t + b) / 2, r - l, b - t); c.fillStyle = 'rgba(255,255,255,.14)'; c.beginPath(); c.moveTo(l + (r - l) * 0.25, b); c.lineTo(l + (r - l) * 0.42, b); c.lineTo(l + (r - l) * 0.7, t); c.lineTo(l + (r - l) * 0.53, t); c.closePath(); c.fill(); c.restore();
      A.rbox(c, l, t, r - l, b - t, rad, null, '#9fb4d8', 1.4); }
    /* the ceiling rail, grab poles and blue seats facing forward */
    K.line(c, [P(0.3, 2.78), P(9.3, 2.78)], '#aebacb', 2); for (const u of [1.05, 3.65, 6.2, 8.3]) { if (u > skip[0] && u < skip[1]) continue; K.line(c, [P(u, FL + 0.04), P(u, 2.78)], K.INK, 3.6); K.line(c, [P(u, FL + 0.04), P(u, 2.78)], '#e0b04a', 2); }
    for (const u of [1.35, 2.95, 4.5, 6.6]) { if (u > skip[0] && u < skip[1]) continue; const lw = Math.max(1.6, 0.06 * k); K.line(c, [P(u + 0.32, FL + 0.48), P(u + 0.32, FL + 0.04)], '#3a4b68', Math.max(2, 0.07 * k)); K.line(c, [P(u + 0.12, FL + 0.04), P(u + 0.52, FL + 0.04)], '#3a4b68', lw);
      K.poly(c, [P(u, FL + 0.44), P(u + 0.62, FL + 0.44), P(u + 0.66, FL + 0.56), P(u + 0.02, FL + 0.58)], '#2f63c8', '#cfe0ff', 1); K.poly(c, [P(u - 0.06, FL + 0.5), P(u + 0.1, FL + 0.5), P(u + 0.06, FL + 1.32), P(u - 0.12, FL + 1.3)], '#2f63c8', '#cfe0ff', 1); }
    /* the driver's area: windshield, dash and the steering wheel */
    K.poly(c, [P(9.55, 3.0), P(9.92, 2.7), P(9.96, 1.5), P(9.6, 1.5)], '#9fb6d6', '#4b5f80', 1.2); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.moveTo(...P(9.66, 2.4)); c.lineTo(...P(9.74, 2.4)); c.lineTo(...P(9.86, 1.9)); c.lineTo(...P(9.78, 1.9)); c.closePath(); c.fill();
    A.rbox(c, ...P(8.6, 1.45), 1.35 * k, 0.55 * k, 3, '#3a4b68', '#8fa2c2', 1); K.line(c, [P(8.75, 1.45), P(9.1, 1.95)], '#cfd8e6', 2.4); K.disc(c, ...P(9.12, 1.97), Math.max(2.5, 0.12 * k), null, '#cfd8e6', 2);
    /* shell: roof with a darker edge and a route sign, the lower body with a white stripe, lamps, and the cut edges in white */
    K.box(c, ...P(0, 3.2), 9.6 * k, 0.17 * k, RED, K.INK, 1.2); c.fillStyle = RDK; c.fillRect(X(x0), Y(3.07), 9.6 * k, 0.05 * k); c.fillStyle = RLT; c.fillRect(X(x0) + 1, Y(3.2) + 1, 9.6 * k - 2, Math.max(1.4, 0.04 * k));
    A.rbox(c, ...P(8.55, 3.02), 0.75 * k, 0.24 * k, 2, '#0b1220', '#8fa3c2', 1);
    K.poly(c, [P(0, FL), P(10, FL), P(10, 0.62), P(9.6, 0.38), P(0.15, 0.38), P(0, 0.5)], RED, K.INK, 1.4); c.save(); K.poly(c, [P(0, FL), P(10, FL), P(10, 0.62), P(9.6, 0.38), P(0.15, 0.38), P(0, 0.5)]); c.clip();
    c.fillStyle = '#16233a'; c.fillRect(X(x0), Y(0.52), 10 * k, 0.14 * k); c.fillStyle = '#e9eef6'; c.fillRect(X(x0), Y(0.68), 10 * k, Math.max(1.4, 0.04 * k)); c.fillStyle = RDK; c.fillRect(X(x0), Y(0.78), 10 * k, 0.06 * k); c.restore();
    K.box(c, ...P(0, FL + 0.06), 10 * k, 0.08 * k, '#e9eef6', null);
    K.line(c, [P(0, 0.5), P(0, 3.2)], K.EDGE, 2); K.line(c, [P(9.55, 3.2), P(10, 2.7), P(10, 0.62)], K.EDGE, 2);
    K.poly(c, [P(9.86, 0.95), P(10, 0.95), P(10, 0.75), P(9.86, 0.75)], '#fff6c2', K.INK, 1); K.poly(c, [P(0, 0.95), P(0.1, 0.95), P(0.1, 0.72), P(0, 0.72)], '#ff5a6a', K.INK, 1);
    for (const w of [2.1, 7.9]) { const [a, b] = P(w, 0.45); c.fillStyle = '#0b1220'; c.beginPath(); c.arc(a, b, 0.5 * k + 1, Math.PI, 0); c.fill(); A.wheel(c, a, b, 0.43 * k, turn); }
  }
  /* the air freshener: a little tree on a cord from pixel (px, py), tilted back by th */
  function fresh(c, E, px, py, th, al = 1) {
    const { k } = E, dx = -Math.sin(th), dy = Math.cos(th), ex = px + dx * L * k, ey = py + dy * L * k, s = 0.42 * k;
    c.save(); c.globalAlpha *= al; K.line(c, [[px, py], [ex, ey]], '#cfd8e6', 1.6);
    c.translate(ex, ey); c.rotate(th); K.poly(c, [[0, 0], [0.28 * s, 0.32 * s], [0.14 * s, 0.32 * s], [0.4 * s, 0.66 * s], [0.18 * s, 0.66 * s], [0.48 * s, 1.0 * s], [-0.48 * s, 1.0 * s], [-0.18 * s, 0.66 * s], [-0.4 * s, 0.66 * s], [-0.14 * s, 0.32 * s], [-0.28 * s, 0.32 * s]], '#ffd60a', '#fff', 1.6);
    K.box(c, -0.07 * s, 1.0 * s, 0.14 * s, 0.14 * s, '#c99a62', null); c.restore();
  }
  Potd.add({
    id: 'sph4u-03-bus-freshener', course: 'SPH4U', ch: 3, diff: 4, title: 'An air freshener in a bus',
    q: 'While the bus speeds up, the air freshener...', lede: 'An air freshener hangs from the ceiling of a bus stopped at a light. The light turns green and the bus speeds up.',
    picks: [{ a: 'F', label: 'Tilts forward' }, { a: 'B', label: 'Tilts backward' }, { a: 'S', label: 'Hangs straight' }], right: 'B',
    ok: 'Right! It tilts backward.', no: 'Not quite. It tilts backward.',
    mis: 'Nothing pushes it back. The cord has to pull it forward.', why: 'To speed up with the bus it needs a forward force, so the cord tilts back until its pull points forward and up.',
    aria: 'At night by the Ottawa River, a bus waits at rest, drawn with its near side cut away. An air freshener shaped like a little yellow tree hangs straight down on a cord from the ceiling rail near the front.',
    view: { x: [3.6, 11.6], y: [-1.05, 4.15], nar: { x: [3.6, 11.0], y: [-1.05, 5.0] } }, T, rate: 0.45, hold: 1.5, note: '',
    still(c, E) {
      const { W, nar, k, X, Y } = E, top = Y(0), bot = Y(-0.75);
      K.night(c, E, { fb: Y(1.9), river: top, tower: X(10.9), moon: [W * 0.66, nar ? 34 : 40], clouds: [[0.42, nar ? 30 : 30, nar ? 0.36 : 0.5, 1, 1]] });
      c.fillStyle = '#2a3242'; c.fillRect(0, top, W, bot - top + 2); K.line(c, [[0, top], [W, top]], K.INK, 1.4); c.fillStyle = '#3a4456'; c.fillRect(0, top + 1, W, 3);
      K.lawn(c, E, bot, { edge: false });
    },
    frame(c, E, S) {
      const { X, Y, k, nar, W, H } = E, go = S.st !== 'ask', t = S.t, d = bus(t), xb = BX0, th = go ? ang(t) : 0, px = X(xb + U), py = Y(RAIL);
      /* the road's dashes and bushes on the lawn slide back as the bus pulls ahead */
      for (let x = Math.floor((3 + d) / 2.4) * 2.4 - 2.4; x < 13 + d; x += 2.4) { const a = X(x - d); K.line(c, [[a, Y(-0.4)], [a + 1.2 * k, Y(-0.4)]], 'rgba(214,222,232,.5)', 2); }
      for (let j = Math.floor((d - 2) / 5.3) - 1; j * 5.3 < 14 + d; j++) K.bush(c, X(j * 5.3 + 2 * K.sd(j + 40) - d), H + 2, k / (nar ? 38 : 34));
      cityBus(c, E, xb, d / 0.42, [5.6, 7.3]);
      /* straight down, for comparison */
      K.line(c, [[px, py], [px, py + (L + 0.62) * k]], 'rgba(255,255,255,.5)', 1.4, [5, 5]);
      fresh(c, E, px, py, th);
      K.disc(c, px, py, nar ? 3 : 3.5, '#cfd8e6', K.INK, 1);
      if (go && S.t > 0.4) {
        /* the bus's acceleration, above the roof */
        c.globalAlpha = K.clamp((S.t - 0.4) * 3, 0, 1); const ay = Y(3.6), ax = X(xb + 5.0), al = nar ? 40 : 52;
        K.arrow(c, ax, ay, ax + al, ay, '#22b8f0', nar ? 2.5 : 3); K.txt(c, E, 'a', ax + al + 8, ay, { c: '#22b8f0' }); c.globalAlpha = 1;
      }
      if (S.after >= 0) {
        /* the forces on the freshener, drawn beside it on a yellow box: the cord's pull along the cord, and gravity. Together they point forward */
        c.globalAlpha = K.clamp(S.after * 2, 0, 1); const bw = nar ? 22 : 26, bh = nar ? 16 : 18, cx = px - (nar ? 1.95 : 1.75) * k, cy = Y(1.95), fg = nar ? 30 : 36, ft = fg / Math.cos(TH);
        window.PotdArt.block(c, cx, cy + bh / 2, bw, bh, { col: '#ffd60a' });
        K.arrow(c, cx, cy + bh / 2, cx, cy + bh / 2 + fg, '#ff9f43', nar ? 2.4 : 2.8); const ox = Math.sin(TH) * bh / 2 / Math.cos(TH); K.arrow(c, cx + ox, cy - bh / 2, cx + ox + Math.sin(TH) * ft, cy - bh / 2 - Math.cos(TH) * ft, '#ff9f43', nar ? 2.4 : 2.8);
        K.txt(c, E, 'cord', cx + ox + Math.sin(TH) * ft + 7, cy - bh / 2 - Math.cos(TH) * ft + 6, {}); K.txt(c, E, 'gravity', cx + 8, cy + bh / 2 + fg - 6, {});
        K.txt(c, E, Math.round(th * 180 / Math.PI) + '°', px + 7, py + (nar ? 26 : 34), {}); c.globalAlpha = 1;
      }
      K.txt(c, E, 'v = ' + (A * t).toFixed(1) + ' m/s', W - 12, 10, { a: 'right', b: 'top' });
    },
  });
}
