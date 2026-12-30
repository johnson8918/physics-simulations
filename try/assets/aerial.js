/* A town from above, for pages where things move in two dimensions. Load after kit.js and walker.js (YellowLight isn't needed). Used by coffee-drone.js, and by the simulation on sph4u/displacement-around-a-corner.html.
   All angles are in radians, counted from east toward north. All places are on the picture. z: how large a thing is, 1 on a laptop
   WHAT IS IN IT
   Aerial.map(c, W, h, o)               the ground, roads, houses with their driveways, gardens and trees. Paint it once (Game.sheet). o: { roads: [[[x, y], ...], ...] running out of the picture, g: their width, z, rows: [{ p: [x, y], u: angle, from, to, sides: [1, -1] }] rows of houses along a road, keep: [[x, y, half its width, half its height], ...] places with no roof and no tree (words, arrows), park: [left, top, right, bottom] or nothing }
   Aerial.car(x, p, u, z, cup)          Mr. Li's red car, 34 z long. cup: his coffee stands on the roof
   Aerial.drone(x, p, z, now, o)        o: { fly, cup, low: 0 up in the air, 1 down at the ground, lean: [right, down] on the picture, up to 1 long: the way it leans, so the way it speeds up. The propellers and the square body then lean together, the side behind nearer to us and larger, swing: the same a moment ago, for the cup that hangs under it }. It has the cup between its two clamps, so they are one thing
   Aerial.cup(x, p, z)                  a cup
   Aerial.goose(x, p, u, z, now, bag)   a goose in the air, with the lunch bag in its feet
   Aerial.bag(x, p, z)                  the lunch
   Aerial.blanket(x, p, z)              a picnic blanket
   Aerial.man(x, px, py, k, a, w, hd, ft, cup)   Mr. Li. k pixels to a metre of his own size, a: which way his shoulders point, hd his head and ft his feet. w: how far he has walked, or null when he stands. cup: false for empty hands
   Aerial.cafe(x, p, z), Aerial.north(x, a, b, l, s), Aerial.scale(x, right, y, px, words, s)
   Aerial.vector(x, p, q, col, w)       a thick arrow with one even outline */
const Aerial = (() => {
  const { TAU, clamp, mix, txt, rr, line, reduce } = Kit, INK = '#14202e', { form, pen, box } = Walker, disc = (x, a, b, r, c, e, w) => { x.beginPath(); x.arc(a, b, Math.max(0.2, r), 0, TAU); if (c) { x.fillStyle = c; x.fill(); } if (e) { x.strokeStyle = e; x.lineWidth = w; x.stroke(); } };
  const say = (x, t, a, b, s, c = '#fff', al = 'center') => { x.font = `800 ${s}px "Hanken Grotesk",system-ui,sans-serif`; x.textAlign = al; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.strokeStyle = INK; x.lineWidth = clamp(s * 0.17, 2, 5); x.strokeText(Kit.minus(t), a, b); x.fillStyle = c; x.fillText(Kit.minus(t), a, b); };
  /* how far a place is from a road */
  const gapTo = (q, R) => { let o = 1e9; for (let i = 1; i < R.length; i++) { const [a, b] = R[i - 1], [c, d] = R[i], l = (c - a) ** 2 + (d - b) ** 2, t = l ? clamp(((q[0] - a) * (c - a) + (q[1] - b) * (d - b)) / l, 0, 1) : 0; o = Math.min(o, Math.hypot(q[0] - a - t * (c - a), q[1] - b - t * (d - b))); } return o; };
  function map(c, W, h, o) {
    const { roads, g, z, keep = [], rows = [], park } = o; c.fillStyle = '#9cc58b'; c.fillRect(0, 0, W, h);
    const road = (w, col, dash) => roads.forEach(q => { c.save(); c.lineJoin = 'round'; c.lineCap = 'butt'; if (dash) c.setLineDash(dash); c.strokeStyle = col; c.lineWidth = w; c.beginPath(); q.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.stroke(); c.restore(); });
    if (park) { const [l, t, r, b] = park; c.save(); rr(c, l, t, r - l, b - t, 16 * z); c.fillStyle = '#e3d9c2'; c.fill(); rr(c, l + 5 * z, t + 5 * z, r - l - 10 * z, b - t - 10 * z, 12 * z); c.clip(); c.fillStyle = '#a9d195'; c.fillRect(l, t, r - l, b - t); c.fillStyle = '#b4d9a1'; for (let q = l; q < r; q += 56 * z) c.fillRect(q, t, 28 * z, b - t); c.restore(); }
    let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const off = q => Math.min(...roads.map(R => gapTo(q, R))), lots = [], clear = (q, R) => lots.every(p => Math.hypot(p[0] - q[0], p[1] - q[1]) > p[2] + R);
    const free = (q, R) => keep.every(([l, v, w, k]) => Math.abs(q[0] - l) > w + R || Math.abs(q[1] - v) > k + R) && !(park && q[0] > park[0] - R && q[0] < park[2] + R && q[1] > park[1] - R && q[1] < park[3] + R);
    const tone = (q, k) => Walker.dark(q, k), ROOFS = [['#c56a56', '#a9523f'], ['#6b8ca4', '#547489'], ['#87779a', '#6d5f80'], ['#b57f58', '#966443']];
    const tree = (q, R) => { disc(c, q[0] + 2.5 * z, q[1] + 2.5 * z, R, 'rgba(20,40,30,.2)'); disc(c, ...q, R, '#4d8f5c', '#3c7049', 1.2); for (const [i, j, k, col] of [[-0.3, -0.32, 0.46, '#5fa56b'], [0.34, -0.1, 0.3, '#5fa56b'], [-0.05, 0.42, 0.28, '#458353'], [-0.36, -0.4, 0.2, '#79b981']]) disc(c, q[0] + i * R, q[1] + j * R, k * R, col); };
    /* one house. Its front looks along its own +y, down the driveway (len long, or none) */
    const roof = (q, ang, n, len) => { const [C, B] = ROOFS[n % 4], w = 17 * z, l = 12 * z, e = 'rgba(20,32,46,.6)', gx = n % 2 ? 8 * z : -8 * z, gw = 6.5 * z, gy = 19 * z, main = [[-w, -l], [w, -l], [w, l], [-w, l]], wing = [[gx - gw, 0], [gx + gw, 0], [gx + gw, gy], [gx - gw, gy]], F = (pts, col, lw = 0) => form(c, pts, col, lw, e);
      c.save(); c.translate(...q); c.save(); c.rotate(ang); rr(c, -25 * z, -21 * z, 50 * z, 44 * z, 5 * z); c.fillStyle = '#aad096'; c.fill(); if (len) { F([[gx - 5 * z, gy], [gx + 5 * z, gy], [gx + 5 * z, len], [gx - 5 * z, len]], '#bfc3c4', 0.8); line(c, [[-gx * 0.75, l], [-gx * 0.75, l + 7 * z], [gx, l + 11 * z]], '#e0d8c6', 2.6 * z); } c.restore();
      c.save(); c.translate(3.5 * z, 3.5 * z); c.rotate(ang); F(main, 'rgba(20,40,30,.24)'); F(wing, 'rgba(20,40,30,.24)'); c.restore(); c.rotate(ang);
      /* the big roof: two long slopes that meet at the ridge, and a short one at each end */ const k = l * 0.92, a = [-w + k, 0], b = [w - k, 0]; F([main[0], main[1], b, a], B, 0.8); F([main[3], main[2], b, a], C, 0.8); F([main[0], a, main[3]], tone(C, 0.93), 0.8); F([main[1], b, main[2]], tone(B, 0.93), 0.8);
      for (const v of [0.36, 0.7]) for (const y of [-1, 1]) line(c, [[-w + k - k * v + 1, y * l * v], [w - k + k * v - 1, y * l * v]], tone(y < 0 ? B : C, 0.87), 0.8);
      /* the garage: a smaller roof that runs toward the street */ F([[gx - gw, l * 0.35], [gx, 0], [gx, gy], [gx - gw, gy]], C, 0.8); F([[gx + gw, l * 0.35], [gx, 0], [gx, gy], [gx + gw, gy]], B, 0.8); line(c, [a, b], tone(C, 1.16), 1.4 * z); line(c, [[gx, 1], [gx, gy]], tone(C, 1.16), 1.2 * z); F(main, null, 1.2);
      /* the chimney */ box(c, -gx - 2.6 * z, -l * 0.62, 5.2 * z, 5.2 * z, '#a5604c', 1, e); box(c, -gx - 1.2 * z, -l * 0.62 + 1.4 * z, 2.4 * z, 2.4 * z, '#4a3029', 0); c.restore(); };
    const R0 = 25 * z, near = g / 2 + 34 * z, spots = [];
    for (const { p, u, from, to, sides } of rows) for (let q = from; q < to; q += 54 * z) for (const k of sides) spots.push([[p[0] + q * Math.cos(u) + k * near * Math.sin(u), p[1] - q * Math.sin(u) + k * near * Math.cos(u)], Math.atan2(k * Math.sin(u), -k * Math.cos(u)), near - g / 2 - 1]);
    for (let i = 0; i < 90; i++) spots.push([[rnd() * W, rnd() * h], Math.round(rnd() * 3) * Math.PI / 2 + 0.12 * (rnd() - 0.5), 0]);
    let n = 0; const todo = []; for (const [q, ang, len] of spots) { if (q[0] < -20 || q[0] > W + 20 || q[1] < -20 || q[1] > h + 20 || off(q) < (len ? near - 1 : near + 18 * z) || !free(q, 24 * z) || !clear(q, R0 + (len ? 0 : 6 * z))) continue; lots.push([...q, R0]); todo.push([q, ang, n++, len]); }
    for (const q of todo) roof(...q); for (let i = 0; i < 420; i++) { const R = (6 + 4 * rnd()) * z, q = [rnd() * W, rnd() * h]; if (off(q) < g / 2 + 5 + R || !free(q, R) || !clear(q, R)) continue; lots.push([...q, R + 1]); tree(q, R); }
    road(g + 4, '#dfe3e0'); road(g, '#7b838f'); road(1.6, 'rgba(255,255,255,.7)', [9, 8]);
  }

  function cup(x, [a, b], z) { disc(x, a, b, 5 * z, '#7b4a28', INK, 1.2); disc(x, a, b, 3.5 * z, null, '#a8703f', 1.1 * z); disc(x, a + 2 * z, b, 0.8 * z, '#3b2214'); }
  function car(x, p, u, z, top) { x.save(); x.translate(...p); x.fillStyle = 'rgba(16,28,46,.25)'; x.save(); x.translate(2 * z, 3 * z); x.rotate(-u); rr(x, -17 * z, -8 * z, 34 * z, 16 * z, 5 * z); x.fill(); x.restore(); x.rotate(-u); rr(x, -17 * z, -8 * z, 34 * z, 16 * z, 5 * z); x.fillStyle = '#cf4d3f'; x.fill(); x.strokeStyle = INK; x.lineWidth = 1.6; x.stroke(); box(x, -9.5 * z, -6 * z, 4 * z, 12 * z, '#bfe0ee', 0.9, INK); box(x, 5.5 * z, -6 * z, 4.5 * z, 12 * z, '#bfe0ee', 0.9, INK); for (const q of [-1, 1]) box(x, 14.6 * z, q * 5 * z - 1.6 * z, 1.8 * z, 3.2 * z, '#fff1c4', 0.6, INK); if (top) cup(x, [0, 0], 0.95 * z); x.restore(); }
  /* four arms with spinning rotors on a frame that is open in the middle. There two clamps hold the cup by its rim. Its shadow shows how high it is */
  function drone(x, [a, b], z, now, o = {}) {
    const low = o.low || 0; x.save(); x.translate(a, b); x.fillStyle = `rgba(16,28,46,${0.2 + 0.1 * low})`; x.beginPath(); x.ellipse(mix(8, 2, low) * z, mix(14, 3, low) * z, 17 * z, 13 * z, 0, 0, TAU); x.fill(); x.scale(z * mix(1, 0.88, low), z * mix(1, 0.88, low));
    const l = o.lean || [0, 0], sw = o.swing || l, big = p => 1 - 0.2 * (p[0] * l[0] + p[1] * l[1]) / 15, tip = p => [p[0] * big(p) - 0.8 * l[0], p[1] * big(p) - 0.8 * l[1]], L2 = Math.hypot(...l),
      /* a point of the body: the side behind comes nearer and grows, the front goes down and away, and the square is seen a little from behind */ skew = (p, d = 0) => { const v = p[0] * l[0] + p[1] * l[1], m = 1 - 0.02 * v, c = L2 ? 0.13 * v / L2 : 0; return [(p[0] - c * l[0]) * m - (0.8 + d) * l[0], (p[1] - c * l[1]) * m - (0.8 + d) * l[1]]; }, square = d => { x.beginPath(); for (const [i, [q, w]] of [[1, 1], [-1, 1], [-1, -1], [1, -1]].entries()) for (let j = 0; j <= 6; j++) { const t = (i + j / 6) * TAU / 4; x.lineTo(...skew([3.4 * q + 6 * Math.cos(t), 3.4 * w + 6 * Math.sin(t)], d)); } x.closePath(); }; x.save(); x.translate(-2.4 * sw[0], -2.4 * sw[1]);
    if (o.cup) cup(x, [0, 0], 1);
    const jaw = o.cup ? 0 : 2; for (const s of [-1, 1]) for (const [c, w] of [[INK, 4.2], ['#5b6b7c', 2.2]]) { x.lineCap = 'round'; x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.arc(s * jaw, 0, 6, s > 0 ? -0.8 : Math.PI - 0.8, s > 0 ? 0.8 : Math.PI + 0.8); x.stroke(); } x.restore();
    if (l[0] || l[1]) for (const [c, w] of [[INK, 5.6], ['#8d9cab', 3.2]]) { x.strokeStyle = c; x.lineWidth = w; for (const d of [3, 1.5]) { square(d); x.stroke(); } } /* the side of its body that turns to us */
    for (const i of [0, 1, 2, 3]) { const q = TAU / 8 + i * TAU / 4, u = [Math.cos(q), Math.sin(q)], p = tip([15 * u[0], 15 * u[1]]); const r = skew([9 * u[0], 9 * u[1]]); pen(x, [r, p], INK, 5); pen(x, [r, p], '#dfe6ee', 2.6); }
    for (const [c, w] of [[INK, 5.6], ['#f7fafc', 3.2]]) { x.strokeStyle = c; x.lineWidth = w; x.lineJoin = 'round'; square(0); x.stroke(); } disc(x, ...skew([9.4, 0]), 1.6, '#3ddc84', INK, 0.8);
    for (const i of [0, 1, 2, 3]) { const q = TAU / 8 + i * TAU / 4, p0 = [15 * Math.cos(q), 15 * Math.sin(q)], p = tip(p0), g = big(p0) ** 1.5; disc(x, ...p, 7 * g, 'rgba(235,242,250,.5)', INK, 1.1); const w = o.fly && !reduce ? now * 40 + i : i, v = 6.2 * g; pen(x, [[p[0] - v * Math.cos(w), p[1] - v * Math.sin(w)], [p[0] + v * Math.cos(w), p[1] + v * Math.sin(w)]], '#3a4658', 1.8); } x.restore();
  }
  function bag(x, [a, b], z, u = 0) { x.save(); x.translate(a, b); x.rotate(-u); box(x, -5.5 * z, -4.5 * z, 11 * z, 9 * z, '#c99a63', 1.2, INK); box(x, -5.5 * z, -1.3 * z, 11 * z, 2.6 * z, '#b6864f', 0.8, INK); x.restore(); }
  function goose(x, p, u, z, now, has) {
    x.save(); x.translate(...p); const w = reduce ? 0.4 : Math.sin(now * 11), S = 0.66 + 0.34 * Math.abs(Math.cos(now * 5.5 * (reduce ? 0 : 1))); x.save(); x.translate(7 * z, 12 * z); x.rotate(-u); x.fillStyle = 'rgba(16,28,46,.22)'; x.beginPath(); x.ellipse(0, 0, 13 * z, 5 * z, 0, 0, TAU); x.fill(); x.beginPath(); x.ellipse(0, 0, 5 * z, 19 * S * z, 0, 0, TAU); x.fill(); x.restore(); x.rotate(-u); x.scale(z, z);
    if (has) { x.save(); for (const s of [-1, 1]) { pen(x, [[-7, s * 2], [-13, s * 3.4]], INK, 3); pen(x, [[-7, s * 2], [-13, s * 3.4]], '#e0a13a', 1.6); } bag(x, [-17, 0], 1.35); x.restore(); }
    /* tail, wings, body, then the neck and the head in front */ form(x, [[-9, -2.6], [-13.5, -3.6], [-12.5, 0], [-13.5, 3.6], [-9, 2.6]], '#2b2f36', 1.1, INK);
    for (const s of [-1, 1]) { const T = 20 * S; form(x, [[5, s * 3], [7, s * T * 0.45, 2, s * T], [-2, s * T * 1.02], [-6, s * T * 0.8], [-5, s * T * 0.4, -7, s * 3]], '#7a5c40', 1.2, INK); for (const q of [0.45, 0.66, 0.84]) pen(x, [[-4.6, s * T * q], [1.5, s * T * (q + 0.06)]], '#5b432d', 1); }
    x.beginPath(); x.ellipse(-1, 0, 9.6, 4.9, 0, 0, TAU); x.fillStyle = '#8d6b4a'; x.fill(); x.strokeStyle = INK; x.lineWidth = 1.2; x.stroke(); x.beginPath(); x.ellipse(5.4, 0, 3.2, 3.6, 0, 0, TAU); x.fillStyle = '#e9ddc6'; x.fill();
    pen(x, [[7, 0], [16, 0]], INK, 4.4); pen(x, [[7, 0], [16, 0]], '#1d222b', 3); form(x, [[18.6, -1.6], [23, 0], [18.6, 1.6]], '#39404c', 1, INK); x.beginPath(); x.ellipse(17, 0, 3.3, 2.6, 0, 0, TAU); x.fillStyle = '#1d222b'; x.fill(); x.stroke(); for (const s of [-1, 1]) { x.beginPath(); x.ellipse(16, s * 1.9, 1.5, 0.8, 0, 0, TAU); x.fillStyle = '#fff'; x.fill(); } x.restore();
  }
  function blanket(x, p, z) { x.save(); x.translate(...p); x.rotate(-0.12); const n = 6, s = 40 * z / n; x.fillStyle = 'rgba(16,28,46,.2)'; x.fillRect(-20 * z + 1.5, -20 * z + 2.5, 40 * z, 40 * z); x.fillStyle = '#fff6ec'; x.fillRect(-20 * z, -20 * z, 40 * z, 40 * z); x.fillStyle = '#e5635a'; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if ((i + j) % 2) x.fillRect(-20 * z + i * s, -20 * z + j * s, s, s); x.strokeStyle = INK; x.lineWidth = 1.4; x.strokeRect(-20 * z, -20 * z, 40 * z, 40 * z); x.restore(); }
  /* the café with its awning: p is the middle of its front, on the curb. It stands south of the street */
  function cafe(x, [a, c], z) { c += 13 * z; box(x, a - 21 * z, c - 10 * z, 42 * z, 21 * z, '#c4553f', 1.4, INK); for (let i = 0; i < 6; i++) box(x, a - 21 * z + i * 7 * z, c - 10 * z, 7 * z, 7 * z, i % 2 ? '#fff6e4' : '#e8685a', 0.8, INK); txt(x, 'CAFÉ', a, c + 5 * z, { a: 'center', s: 11 * z, w: 800, c: '#fff' }); }
  function north(x, a, b, l, s) { Kit.arrow(x, a, b, a, b - l, INK, 6); Kit.arrow(x, a, b - 1, a, b - l + 1.5, '#fff', 3); say(x, 'N', a - s * 0.95, b - l * 0.55, s); }
  function scale(x, r, y, px, words, s) { for (const [c, w] of [[INK, 5], ['#fff', 2.2]]) { line(x, [[r - px, y], [r, y]], c, w); for (const q of [r - px, r]) line(x, [[q, y - 4.5], [q, y + 4.5]], c, w); } say(x, words, r - px - 7, y, s, '#fff', 'right'); }
  /* a thick arrow with one even outline */
  function vector(x, p, q, col, w) {
    const L = Math.hypot(q[0] - p[0], q[1] - p[1]), h = Math.min(w * 3.8, L * 0.6), z = Math.min(w * 1.75, L * 0.3), r = w / 2; x.save(); x.translate(...p); x.rotate(Math.atan2(q[1] - p[1], q[0] - p[0]));
    x.beginPath(); [[0, -r], [L - h, -r], [L - h, -z], [L, 0], [L - h, z], [L - h, r], [0, r]].forEach((v, i) => i ? x.lineTo(...v) : x.moveTo(...v)); x.closePath(); x.lineJoin = 'round'; x.strokeStyle = INK; x.lineWidth = 3; x.stroke(); x.fillStyle = col; x.fill(); x.restore();
  }
  /* Mr. Li, from above */
  function man(x, px, py, k, a, w, hd = a, ft = a, cup = true) {
    const e = Math.max(1.1, k * 0.03), s = w === null ? 0 : Math.sin(w / 0.62 * Math.PI), oval = (u, v, p, q, c, g = 0, lw = e) => { x.beginPath(); x.ellipse(u * k, v * k, p * k, q * k, g, 0, TAU); x.fillStyle = c; x.fill(); x.strokeStyle = INK; x.lineWidth = lw; x.stroke(); };
    x.save(); x.translate(px, py); x.fillStyle = 'rgba(10,25,40,.3)'; x.beginPath(); x.ellipse(k * 0.05, k * 0.07, k * 0.3, k * 0.32, 0, 0, TAU); x.fill(); x.rotate(-ft);
    for (const i of [1, -1]) oval(0.05 + 0.22 * s * i, 0.12 * i, 0.15, 0.062, '#8a4f28'); /* shoes */ x.rotate(ft - a);
    for (const i of [1, -1]) { const q = -s * i; oval(0.1 * q + (i > 0 ? 0.14 : 0), 0.25 * i, 0.13, 0.066, '#3e495a'); const U = 0.1 * q + 0.13 + (i > 0 ? 0.14 : 0); oval(U, 0.24 * i, 0.05, 0.05, '#f0bd93');
      /* his coffee is in this hand, so it goes where the hand goes: the cup in front of the palm, held between a thumb and a finger */
      if (i > 0 && cup) { const C = U + 0.09, l = e * 0.75; oval(C, 0.235, 0.088, 0.088, '#fff', 0, l); oval(C, 0.235, 0.054, 0.054, '#7b4a28', 0, l * 0.6); oval(U + 0.035, 0.162, 0.05, 0.024, '#f0bd93', -0.15, l * 0.8); oval(U + 0.035, 0.31, 0.05, 0.024, '#f0bd93', 0.15, l * 0.8); } }
    oval(0, 0, 0.15, 0.27, '#4a5568'); x.rotate(a - hd); oval(0.045, 0, 0.13, 0.125, '#f0bd93'); oval(0, 0, 0.15, 0.142, '#1a1f28'); x.strokeStyle = '#55617a'; x.lineWidth = e; for (const v of [-0.05, 0.02]) { x.beginPath(); x.moveTo(-0.08 * k, v * k); x.quadraticCurveTo(0, (v - 0.03) * k, 0.08 * k, v * k); x.stroke(); }
    x.restore();
  }
  return { map, car, drone, cup, bag, goose, blanket, man, cafe, north, scale, vector };
})();
