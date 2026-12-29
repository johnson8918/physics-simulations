/* sph4u-09-past-critical (puzzle of the day) */
/* SPH4U Ch 9: a lamp on the bed of the Ottawa River shines up at the surface at 60° from the normal. All of it reflects back into the water.
   Numbers: n(water) = 1.33, n(air) = 1.00. Critical angle: sin θc = 1.00 / 1.33, θc = 48.8° (shown 49°). At 60°, Snell's law would need
   sin θ(air) = 1.33 sin 60° = 1.15 > 1, so no light gets out: total internal reflection, out at 60° on the other side of the normal.
   Picture: lamp 2.4 units deep, 2.4 tan 60° = 4.16 units left of the hit point. Light moves 2.4 / 1.33 = 1.8 units/s in the water. */
{
  const D = Math.PI / 180, A = 60 * D, HX = 6, DEP = 2.1, LP = [HX - DEP * Math.tan(A), -DEP], LR = 3.4, VW = 2.4 / 1.33, T = LR / VW;
  const DIR = { 1: [Math.sin(A), Math.cos(A)], 2: [Math.sin(80 * D), Math.cos(80 * D)], 3: [Math.sin(A), -Math.cos(A)] }, LEN = { 1: 2.2, 2: 2.6, 3: LR };
  const pt = (id, s) => [HX + s * DIR[id][0], s * DIR[id][1]];
  const path = (E, id, n = 30) => Array.from({ length: n + 1 }, (_, i) => E.P(pt(id, LEN[id] * i / n)));
  const ends = E => ({ 1: E.P(pt(1, LEN[1] + 0.5)), 2: E.P(pt(2, LEN[2] + 0.5)), 3: E.P(pt(3, LEN[3] + 0.5)) });
  /* an underwater lamp in the demos' flat style: a dark body with grip rings, a steel bezel and a glowing lens at (x, y), pointing along ang */
  const lamp = (c, E, x, y, ang) => { const A = window.PotdArt, m = E.nar ? 0.8 : 1, L = 44 * m, h = 18 * m; c.save(); c.translate(x, y); c.rotate(ang);
    A.rbox(c, -L, -h * 0.4, L * 0.75, h * 0.8, 3 * m, '#2c3950', A.EDGE, 1.4); c.fillStyle = '#243049'; c.fillRect(-L + 2, h * 0.08, L * 0.75 - 4, h * 0.26); c.fillStyle = '#4a5d7e'; c.fillRect(-L + 3, -h * 0.4 + 2, L * 0.75 - 6, Math.max(1.4, h * 0.08));
    for (let q = -L * 0.88; q < -L * 0.5; q += 5 * m) A.seg(c, [[q, -h * 0.3], [q, h * 0.3]], '#16213a', 1.6, 'butt');
    A.poly(c, [[-L * 0.27, -h * 0.4], [-L * 0.1, -h / 2], [0, -h / 2], [0, h / 2], [-L * 0.1, h / 2], [-L * 0.27, h * 0.4]], '#8b9ab3', A.EDGE, 1.3); c.fillStyle = '#c3cfe2'; c.fillRect(-L * 0.2, -h * 0.42, L * 0.16, 1.6);
    A.rbox(c, -2.5 * m, -h * 0.42, 4 * m, h * 0.84, 1.5, '#fff3b0', '#fff', 1); A.disc(c, 0, 0, 3 * m, '#ffd60a'); c.restore(); };
  const BED = x => -2.75 - 0.18 * Math.sin(x * 1.3) - 0.1 * Math.sin(x * 3.1 + 1);
  const beam = (c, E, p, q) => { const K = E.K; K.line(c, [p, q], K.INK, 5.4); K.line(c, [p, q], '#ffd60a', 3); };
  Potd.add({
    id: 'sph4u-09-past-critical', course: 'SPH4U', ch: 9, diff: 2, title: 'Past the critical angle',
    q: 'Where does the light go at the surface?', lede: 'A lamp on the riverbed shines up at the surface, 60° from the normal. That is past the critical angle.',
    picks: [{ a: '1', label: 'Path 1', n: '1' }, { a: '2', label: 'Path 2', n: '2' }, { a: '3', label: 'Path 3', n: '3' }], right: '3',
    ok: 'Right! It all reflects back into the water.', no: 'Not quite. It all reflects back into the water.',
    mis: 'Past the critical angle, no light gets out.', why: 'Leaving water bends light away from the normal. Past 49° it would have to bend more than 90°, so it all reflects.',
    aria: 'A cross-section of the Ottawa River at night. A lamp on the riverbed shines a beam up at the water surface at 60 degrees from a dashed normal. Three dashed paths start where it hits: 1 goes straight on into the air, 2 bends out low over the water, 3 goes back down into the water.',
    view: { x: [0, 10], y: [-3.4, 2.4] }, T, rate: 0.5, note: '',
    still(c, E) {
      const K = E.K, { W, H, nar, k, X, Y } = E, sy = Y(0);
      K.night(c, E, { fb: sy, river: sy, moon: [W * 0.2, nar ? 34 : 42], clouds: [[0.36, nar ? 30 : 32, nar ? 0.38 : 0.58, 1, 1]] });
      K.bands(c, W, sy, H, ['#245584', '#204d7a', '#1c4570', '#183e66', '#15375c']);
      c.strokeStyle = 'rgba(190,220,255,.13)'; c.lineWidth = 1.2; for (let i = 0; i < 3; i++) { const y = sy + (H - sy) * (0.2 + 0.22 * i); for (let x = (i * 47) % 90 - 90; x < W; x += 90) { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 8, y - 2, x + 16, y); c.stroke(); } }
      const bed = []; for (let x = -0.2; x <= 10.3; x += 0.25) bed.push([X(x), Y(BED(x))]);
      K.poly(c, [...bed, [W + 4, H + 4], [-4, H + 4]], '#3d4a5e', K.INK, 1.4); c.save(); K.poly(c, [...bed, [W + 4, H + 4], [-4, H + 4]]); c.clip(); c.fillStyle = '#334052'; c.fillRect(0, Y(-3.05), W, H); c.restore();
      K.boulder(c, X(4.0), Y(-2.7), k / 26); K.boulder(c, X(8.4), Y(-2.8), k / 34); K.boulder(c, X(0.6), Y(-2.8), k / 34);
      K.line(c, [[0, sy], [W, sy]], '#cfe6ff', 2);
      K.txt(c, E, 'Air', X(0.25), sy - (nar ? 14 : 16)); K.txt(c, E, 'Water', X(0.25), sy + (nar ? 14 : 16));
    },
    frame(c, E, S) {
      const K = E.K, { X, Y, k, nar, m = nar ? 0.8 : 1 } = E, going = S.st !== 'ask', hp = E.P([HX, 0]), lp = E.P(LP), E2 = ends(E);
      K.line(c, [E.P([HX, 1.7]), E.P([HX, -1.9])], 'rgba(255,255,255,.55)', 1.5, [5, 5]); K.txt(c, E, 'Normal', X(HX), Y(1.95), { a: 'center' });
      for (const id of ['1', '2', '3']) K.dashed(c, path(E, id), S.st === 'done' ? (id === this.right ? 0.7 : 0.22) : 0.62);
      for (const id of ['1', '2', '3']) { c.globalAlpha = S.st === 'done' && id !== this.right && id !== S.pick ? 0.45 : 1; K.badge(c, E, id, ...E2[id], going && id === S.pick); c.globalAlpha = 1; }
      /* the lamp's stand, the beam up to the surface, and once picked the reflected beam */
      const ang = Math.atan2(hp[1] - lp[1], hp[0] - lp[0]), cx = lp[0] - Math.cos(ang) * 22 * m, cy = lp[1] - Math.sin(ang) * 22 * m, by = Y(BED(E.K.clamp((cx - E.X(0)) / k, -1, 11))) + 3;
      { const A = window.PotdArt; A.rbox(c, cx - 3.5 * m, cy, 7 * m, by - cy - 4 * m, 2, '#8b9ab3', A.INK, 1.2); c.fillStyle = '#c3cfe2'; c.fillRect(cx - 2 * m, cy + 2, 1.6, by - cy - 8 * m); /* a steel post on a weighted base */
        A.rbox(c, cx - 15 * m, by - 7 * m, 30 * m, 7 * m, 2, '#46556e', '#a9b8ce', 1.2); c.fillStyle = '#5d6f8c'; c.fillRect(cx - 13 * m, by - 6 * m, 26 * m, 1.6); A.disc(c, cx, cy, 4 * m, '#39465d', '#c3cfe2', 1.2); }
      beam(c, E, lp, hp);
      const u = going ? VW * S.t : 0; if (u > 0) { const q = E.P(pt(3, Math.min(u, LR))); beam(c, E, hp, q); K.disc(c, q[0], q[1], nar ? 3.5 : 4.5, '#fff6c2', K.INK, 1.2); }
      lamp(c, E, lp[0], lp[1], ang);
      if (S.after >= 0) { c.globalAlpha = K.clamp(S.after * 2, 0, 1); c.strokeStyle = '#fff'; c.lineWidth = 1.6; const r = 0.85 * k, q = r + (nar ? 16 : 19);
        c.beginPath(); c.arc(hp[0], hp[1], r, Math.PI / 2, Math.PI / 2 + A); c.stroke(); c.beginPath(); c.arc(hp[0], hp[1], r, Math.PI / 2 - A, Math.PI / 2); c.stroke();
        for (const a of [Math.PI / 2 + A / 2, Math.PI / 2 - A / 2]) K.txt(c, E, '60°', hp[0] + q * Math.cos(a), hp[1] + q * Math.sin(a), { a: 'center' });
        K.txt(c, E, 'Critical angle: 49°', E.W - 12, 10, { a: 'right', b: 'top' }); c.globalAlpha = 1; }
    },
    hit(x, y, E) { const E2 = ends(E); let best = null, d0 = 18; for (const id of ['1', '2', '3']) { const d = E.K.near(x, y, [...path(E, id).slice(5), E2[id]]); if (d < d0) { d0 = d; best = id; } } return best; },
  });
}
