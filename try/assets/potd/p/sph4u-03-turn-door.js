/* sph4u-03-turn-door (puzzle of the day) */
/* SPH4U Ch 3: seen from above, a car turns left at a steady 5.0 m/s on a curve of radius 7.5 m (to the car's centre). The passenger sits in the right seat.
   Numbers: a_c = v^2 / r = 25 / 7.5 = 3.3 m/s^2 toward the centre of the turn. The car turns 75° in (75° x π/180 x 7.5) / 5.0 = 1.96 s.
   With nothing pushing them, the passenger would keep going straight at 5.0 m/s (the faint copy); the car turns away, so the right door runs into them and pushes them left, toward the centre. */
{
  const K = Potd.kit, V = 5, RP = 7.5, TURN = 75 * Math.PI / 180, T = TURN * RP / V, PU = 0.05, PW = -0.42, D2R = Math.PI / 180;
  /* the car's centre and heading at time t: it starts at the bottom of the curve heading east and turns left (counterclockwise) round (0, 0) */
  const car = t => { const f = -Math.PI / 2 + V * t / RP; return { x: RP * Math.cos(f), y: RP * Math.sin(f), h: f + Math.PI / 2 }; };
  const world = (q, u, w) => [q.x + u * Math.cos(q.h) - w * Math.sin(q.h), q.y + u * Math.sin(q.h) + w * Math.cos(q.h)];
  /* a convertible seen from above, centred on pixel (x, y), heading h (rad, counterclockwise from east), k pixels per metre. who: draw the people */
  function topCar(c, x, y, h, k, a = 1, who = true) {
    c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(-h); c.scale(k, -k); c.lineJoin = 'round';
    const rr = (l, b, w, hh, r, fill, ink, lw) => { c.beginPath(); c.roundRect(l, b, w, hh, r); if (fill) { c.fillStyle = fill; c.fill(); } if (ink) { c.strokeStyle = ink; c.lineWidth = lw / k; c.stroke(); } };
    /* restyled after PotdArt.topCar (the site's top-view car): soft shadow, tyres with a grey edge, a white outline, a lit left side and a shaded right side, hood creases, mirrors */
    c.fillStyle = 'rgba(4,8,16,.35)'; c.beginPath(); c.roundRect(-2.2, -1.12, 4.7, 1.9, 0.5); c.fill();
    for (const [u, w] of [[1.45, 0.9], [1.45, -0.9], [-1.45, 0.9], [-1.45, -0.9]]) rr(u - 0.36, w - 0.15, 0.72, 0.3, 0.1, '#0b1220', '#3a4b68', 1);
    rr(-2.3, -0.95, 4.6, 1.9, 0.5, '#c4513f', K.EDGE, 1.6); rr(-2.15, 0.72, 4.3, 0.16, 0.06, '#e0705e'); rr(-2.15, -0.88, 4.3, 0.16, 0.06, '#93372b');
    rr(1.25, -0.8, 0.95, 1.6, 0.35, '#b0473a'); rr(-2.2, -0.78, 0.55, 1.56, 0.3, '#b0473a');
    c.strokeStyle = '#8f3428'; c.lineWidth = 1 / k; c.beginPath(); for (const s2 of [1, -1]) { c.moveTo(1.3, s2 * 0.5); c.lineTo(2.15, s2 * 0.45); } c.stroke();
    rr(-1.6, -0.78, 2.65, 1.56, 0.18, '#1b2638', K.INK, 1.2); rr(-1.55, -0.74, 2.55, 0.12, 0.05, '#2c3d5c');
    c.fillStyle = '#9fb6d6'; c.globalAlpha *= 0.85; rr(0.98, -0.76, 0.2, 1.52, 0.08, '#9fb6d6'); c.globalAlpha /= 0.85; c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 1 / k; c.beginPath(); c.moveTo(1.06, 0.5); c.lineTo(1.1, 0.2); c.stroke();
    for (const w of [0.42, -0.42]) { rr(-0.42, w - 0.28, 0.72, 0.56, 0.12, '#4b5f80', K.EDGE, 0.9); rr(-0.5, w - 0.26, 0.16, 0.52, 0.06, '#5d7196'); }
    rr(-1.5, -0.72, 0.6, 1.44, 0.14, '#4b5f80', K.EDGE, 0.9);
    for (const s2 of [1, -1]) { c.beginPath(); c.moveTo(0.95, s2 * 0.95); c.lineTo(1.2, s2 * 0.95); c.lineTo(1.06, s2 * 1.18); c.closePath(); c.fillStyle = '#93372b'; c.fill(); c.strokeStyle = K.EDGE; c.lineWidth = 1 / k; c.stroke(); }
    for (const s2 of [1, -1]) { rr(2.12, s2 * 0.66 - 0.14, 0.14, 0.28, 0.05, '#fff6c2'); rr(-2.32, s2 * 0.66 - 0.14, 0.08, 0.28, 0.03, '#ff5a6a'); }
    if (who) {
      /* the driver on the left, the passenger (yellow) on the right: shoulders and the top of the head */
      for (const [w, top, hair] of [[0.42, '#5d7196', '#3b2a1e'], [PW, '#ffd60a', '#15181f']]) { c.beginPath(); c.ellipse(PU - 0.06, w, 0.2, 0.33, 0, 0, K.TAU); c.fillStyle = top; c.fill(); c.strokeStyle = K.EDGE; c.lineWidth = 1.2 / k; c.stroke(); c.beginPath(); c.arc(PU + 0.02, w, 0.17, 0, K.TAU); c.fillStyle = hair; c.fill(); c.stroke(); }
      c.beginPath(); c.arc(0.62, 0.42, 0.16, 0, K.TAU); c.strokeStyle = '#cfd8e6'; c.lineWidth = 2 / k; c.stroke();
    }
    c.restore();
  }
  /* the three choices, as arrows on the passenger: 1 outward (right), 2 forward, 3 inward (left) */
  const DIRS = { 1: -Math.PI / 2, 2: 0, 3: Math.PI / 2 };
  const tips = E => { const q = car(0), [px, py] = E.P(world(q, PU, PW)), L = E.nar ? 34 : 52; return Object.fromEntries(Object.entries(DIRS).map(([id, a]) => { const d = a + q.h; return [id, { from: [px + Math.cos(d) * 9, py - Math.sin(d) * 9], to: [px + Math.cos(d) * (9 + L), py - Math.sin(d) * (9 + L)], b: [px + Math.cos(d) * (L + 25), py - Math.sin(d) * (L + 25)] }]; })); };
  Potd.add({
    id: 'sph4u-03-turn-door', course: 'SPH4U', ch: 3, diff: 3, title: 'A passenger in a turning car',
    q: 'Which arrow shows the push on the passenger?', lede: 'Seen from above, a car turns left at a steady speed. The passenger in yellow sits in the right seat.',
    picks: [{ a: '1', label: 'Arrow 1', n: '1' }, { a: '2', label: 'Arrow 2', n: '2' }, { a: '3', label: 'Arrow 3', n: '3' }], right: '3',
    ok: 'Right! The door pushes them left, toward the centre.', no: 'Not quite. The door pushes them left, toward the centre.',
    mis: 'Nothing throws you outward in a turn.', why: 'Your body keeps going straight while the car turns, so the door runs into you and pushes you inward.',
    aria: 'Seen from above at night, a convertible drives east into a left turn on a curved road through a park. A driver sits on the left and a passenger in yellow on the right. Three numbered arrows start at the passenger: 1 points right toward the door, 2 points forward, 3 points left across the car.',
    view: { x: [-4.2, 12.4], y: [-11.2, 1.6], nar: { x: [-3.4, 11.6], y: [-12.4, 1.6] } }, T, rate: 0.5, hold: 1.4, note: '',
    still(c, E) {
      const { W, H, k, X, Y, nar } = E;
      /* a park lawn seen from above, with tree crowns, and the curved road */
      c.fillStyle = '#245a37'; c.fillRect(0, 0, W, H);
      c.fillStyle = '#2a6440'; for (let i = 0; i < 60; i++) { const a = W * K.sd(i + 3), b = H * K.sd(i + 71), r = (nar ? 5 : 7) * (0.6 + K.sd(i + 9)); c.beginPath(); c.ellipse(a, b, r * 1.6, r, 0, 0, K.TAU); c.fill(); }
      const [cx, cy] = E.P([0, 0]), road = (r0, r1) => { c.beginPath(); c.arc(cx, cy, r1 * k, 0, K.TAU); c.arc(cx, cy, r0 * k, 0, K.TAU, true); };
      road(4.6, 9.6); c.fillStyle = '#1b2433'; c.fill('evenodd'); c.save(); road(4.8, 9.4); c.fillStyle = '#2a3242'; c.fill('evenodd'); c.restore();
      for (const r of [4.95, 9.25]) { c.beginPath(); c.arc(cx, cy, r * k, 0, K.TAU); c.strokeStyle = 'rgba(214,222,232,.5)'; c.lineWidth = 1.4; c.stroke(); }
      c.setLineDash([k * 0.9, k * 0.9]); c.beginPath(); c.arc(cx, cy, 6.1 * k, 0, K.TAU); c.strokeStyle = 'rgba(255,214,10,.45)'; c.lineWidth = 1.6; c.stroke(); c.setLineDash([]);
      /* tree crowns from above */
      const crown = (x, y, s) => { c.fillStyle = 'rgba(4,14,8,.4)'; c.beginPath(); c.arc(x + s * 0.3, y + s * 0.35, s * 1.05, 0, K.TAU); c.fill(); for (const [g, col] of [[1.2, '#0f261a'], [0, '#22623b']]) { c.fillStyle = col; c.beginPath(); for (let i = 0; i < 7; i++) { const a = i * K.TAU / 7, rx = x + Math.cos(a) * s * 0.55, ry = y + Math.sin(a) * s * 0.55; c.moveTo(rx + s * 0.5 + g, ry); c.arc(rx, ry, s * 0.5 + g, 0, K.TAU); } c.moveTo(x + s * 0.7, y); c.arc(x, y, s * 0.7, 0, K.TAU); c.fill(); } c.fillStyle = '#2f7a48'; c.beginPath(); c.arc(x - s * 0.2, y - s * 0.2, s * 0.5, 0, K.TAU); c.fill(); c.fillStyle = '#4c9a63'; c.beginPath(); for (const [i, j, r] of [[-0.45, -0.35, 0.22], [0.05, -0.55, 0.18], [-0.6, 0.1, 0.16]]) { c.moveTo(x + (i + r) * s, y + j * s); c.arc(x + i * s, y + j * s, r * s, 0, K.TAU); } c.fill(); c.strokeStyle = '#174a2b'; c.lineWidth = 1; c.beginPath(); for (const [i, j] of [[0.35, 0.3], [0.1, 0.55], [0.55, -0.05]]) { c.moveTo(x + (i - 0.1) * s, y + j * s); c.quadraticCurveTo(x + i * s, y + (j + 0.08) * s, x + (i + 0.1) * s, y + j * s); } c.stroke(); };
      crown(X(-1.6), Y(-1.4), 1.3 * k); crown(X(1.6), Y(-2.4), 1.0 * k); crown(X(11.8), Y(-10.9), 1.1 * k); crown(X(-3), Y(-10.3), 0.9 * k);
    },
    frame(c, E, S) {
      const { X, Y, P, k, nar, W } = E, go = S.st !== 'ask', t = S.t, [cx, cy] = P([0, 0]);
      /* the centre of the turn */
      K.disc(c, cx, cy, nar ? 4 : 5, '#ffd60a', K.INK, 1.4); K.txt(c, E, 'centre', cx + (nar ? 9 : 11), cy - (nar ? 10 : 12));
      if (!go) {
        const q = car(0), [x, y] = P([q.x, q.y]); topCar(c, x, y, q.h, k);
        const T3 = tips(E); for (const id of ['1', '2', '3']) { const a = T3[id]; c.globalAlpha = 0.9; K.arrow(c, ...a.from, ...a.to, '#ff9f43', nar ? 2.5 : 3); c.globalAlpha = 1; K.badge(c, E, id, ...a.b, false); }
        K.arrow(c, x + 2.5 * k, y - (nar ? 18 : 24), x + 2.5 * k + (nar ? 34 : 44), y - (nar ? 18 : 24), '#3ddc84', nar ? 2.5 : 3);
        return;
      }
      /* faint copies of the car, and of the passenger as they would go with no door: straight on at 5.0 m/s */
      for (let s = 0; s < t - 0.95; s += 1.0) { const q = car(s), [x, y] = P([q.x, q.y]); topCar(c, x, y, q.h, k, 0.22, false); }
      const q0 = car(0), p0 = world(q0, PU, PW), [g0x, g0y] = P(p0), [gx, gy] = P([p0[0] + V * t, p0[1]]);
      K.line(c, [[g0x, g0y], [P([p0[0] + V * T + 1, p0[1]])[0], g0y]], 'rgba(255,255,255,.55)', 1.6, [6, 6]);
      const q = car(t), [x, y] = P([q.x, q.y]); topCar(c, x, y, q.h, k);
      /* the ghost passenger: just shoulders and head, faint */
      c.save(); c.globalAlpha = 0.6; c.translate(gx, gy); c.beginPath(); c.ellipse(-0.06 * k, 0, 0.2 * k, 0.33 * k, 0, 0, K.TAU); c.fillStyle = '#ffd60a'; c.fill(); c.strokeStyle = K.EDGE; c.lineWidth = 1.2; c.stroke(); c.beginPath(); c.arc(0.02 * k, 0, 0.17 * k, 0, K.TAU); c.fillStyle = '#15181f'; c.fill(); c.stroke(); c.restore();
      if (t > 0.9) { c.globalAlpha = K.clamp((t - 0.9) * 2, 0, 1); c.font = `700 ${nar ? 13 : 15}px "Hanken Grotesk",system-ui`; const hw = c.measureText('With no door').width / 2; K.txt(c, E, 'With no door', Math.min(gx, W - hw - 8), gy + (nar ? 16 : 20), { a: 'center', b: 'top' }); c.globalAlpha = 1; }
      /* the door's push on the passenger, toward the centre */
      const [px, py] = P(world(q, PU, PW)), d = Math.atan2(cy - py, cx - px), L = nar ? 40 : 52;
      K.line(c, [[px, py], [cx, cy]], 'rgba(255,214,10,.45)', 1.4, [4, 5]);
      const dx = Math.cos(d), dy = Math.sin(d), s0 = 0.5 * k; K.arrow(c, px - dx * s0, py - dy * s0, px - dx * s0 + dx * L, py - dy * s0 + dy * L, '#ff9f43', nar ? 2.5 : 3);
      K.txt(c, E, 'v = ' + V.toFixed(1) + ' m/s', W - 12, 10, { a: 'right', b: 'top' });
    },
    hit(x, y, E) { const T3 = tips(E); let best = null, d0 = 20; for (const id of ['1', '2', '3']) { const a = T3[id], d = E.K.near(x, y, [a.to, a.b, [(a.from[0] + a.to[0]) / 2, (a.from[1] + a.to[1]) / 2]]); if (d < d0) { d0 = d; best = id; } } return best; },
  });
}
