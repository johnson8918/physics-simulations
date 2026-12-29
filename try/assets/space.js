/* Space, drawn in flat colours for the orbit page. Load it after game.js, whose sheet and put keep a painted picture until its size changes.
   Deep.sky(x, W, H, t, o)      bands of deep sky with stars. o.moon: [x, y, r] a small Moon far away; o.ground: { x, y, R } the near edge of the Moon, its highest point at (x, y), R its radius in pixels
   Deep.ground(x, W, H, g, k)   that near edge with craters, rocks and a flag (k is the size of the flag, 0 for none)
   Deep.astronaut(x, px, py, k, mood, t)   feet at (px, py), 105 k pixels tall. mood: wait, watch, win or miss
   Deep.air(x, cx, cy, r)       the glow of air around Earth, to draw before the globe
   Deep.satellite(x, cx, cy, ang, k, t)    dish toward Earth, 58 k pixels across and far larger than to scale
   Deep.boom(x, px, py, turn, k, t)        where something hit the ground t seconds ago, its way up along turn */
window.Deep = (() => {
  const TAU = Math.PI * 2, INK = '#0b1020', EDGE = '#f1f5fb';
  const fill = (x, c) => { x.fillStyle = c; x.fill(); }, edge = (x, c, w) => { x.strokeStyle = c; x.lineWidth = w; x.stroke(); };
  const poly = (x, q, c, e, w = 1.4) => { x.beginPath(); q.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.closePath(); if (c) fill(x, c); if (e) edge(x, e, w); };
  const box = (x, a, b, w, h, r, c, e, lw = 1.4) => { r = Math.min(r, w / 2, h / 2); x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); if (c) fill(x, c); if (e) edge(x, e, lw); };
  const oval = (x, a, b, u, v, c, e, w = 1.4, turn = 0) => { x.beginPath(); x.ellipse(a, b, u, v, turn, 0, TAU); if (c) fill(x, c); if (e) edge(x, e, w); };
  const dice = n => () => (n = (n * 16807) % 2147483647) / 2147483647;
  const spark = (x, a, b, r, c) => { x.beginPath(); for (let i = 0; i < 8; i++) { const q = i % 2 ? r * 0.2 : r, g = i * TAU / 8; x[i ? 'lineTo' : 'moveTo'](a + q * Math.sin(g), b - q * Math.cos(g)); } x.closePath(); fill(x, c); };
  const BIG = [[0.06, 0.31, 5], [0.18, 0.55, 4], [0.9, 0.12, 5], [0.73, 0.07, 4], [0.95, 0.62, 4.5], [0.8, 0.9, 5], [0.31, 0.1, 4], [0.045, 0.8, 4]];

  function sky(x, W, H, t, o = {}) {
    Game.put(x, Game.sheet(x, 'deep-sky', JSON.stringify(o), W, H, c => {
      const u = Math.min(1, W / 700); c.fillStyle = '#0b1030'; c.fillRect(0, 0, W, H);
      /* the Milky Way: wavy bands from the lower left to the upper right, each a little lighter toward the middle */
      const mid = q => H * (1.02 - 0.98 * q) + H * 0.07 * Math.sin(q * 7 + 0.6), band = (w, col, ph) => { c.beginPath(); for (let i = 0; i <= 60; i++) { const q = i / 60 * 1.3 - 0.15; c[i ? 'lineTo' : 'moveTo'](q * W, mid(q) - H * w * (1 + 0.22 * Math.sin(q * 11 + ph) + 0.1 * Math.sin(q * 23 + ph * 2))); } for (let i = 60; i >= 0; i--) { const q = i / 60 * 1.3 - 0.15; c.lineTo(q * W, mid(q) + H * w * (1 + 0.22 * Math.sin(q * 9 + ph * 1.7) + 0.1 * Math.sin(q * 19 + ph))); } c.closePath(); fill(c, col); };
      band(0.5, '#0f153a', 1); band(0.36, '#141a45', 2.2); band(0.235, '#1a1f50', 0.4); band(0.125, '#23255c', 3.1);
      /* dark clouds of dust across it */
      const r = dice(77); for (let i = 0; i < 9; i++) { const q = 0.06 + i * 0.115, a = q * W, b = mid(q) + (r() - 0.5) * H * 0.12, l = W * (0.045 + 0.05 * r()); oval(c, a, b, l, H * 0.012 + H * 0.012 * r(), '#171b47', null, 0, -0.5); oval(c, a + l * 0.5, b - H * 0.03, l * 0.6, H * 0.009, '#171b47', null, 0, -0.5); }
      /* stars, thicker along the band and dim, so that the arrows stay clear */
      for (let i = 0; i < 260 * Math.max(0.45, u); i++) { const q = r(), near = i % 5 < 3, a = q * W, b = near ? mid(q) + (r() + r() - 1) * H * 0.3 : r() * H, z = r(); if (b < 0 || b > H) continue; c.beginPath(); c.arc(a, b, 0.5 + 0.9 * z * z, 0, TAU); fill(c, z > 0.86 ? '#a9b4dd' : z > 0.55 ? '#7580b4' : '#4d568c'); }
      if (o.moon) moon(c, ...o.moon);
    }), 0, 0);
    BIG.forEach(([a, b, r], i) => spark(x, a * W, b * H, r * (0.8 + 0.25 * Math.sin(t * 1.3 + i * 1.9)), i % 3 ? '#8f9bd0' : '#c3a5e0'));
  }

  const crater = (c, a, b, u, v, turn = 0) => { oval(c, a, b, u, v, '#b9c0d0', null, 0, turn); oval(c, a + u * 0.1, b + v * 0.14, u * 0.82, v * 0.78, '#8d96ac', null, 0, turn); oval(c, a + u * 0.16, b + v * 0.3, u * 0.62, v * 0.52, '#a0a8bc', null, 0, turn); };
  function moon(c, a, b, r) {
    c.save(); c.beginPath(); c.arc(a, b, r, 0, TAU); fill(c, '#c3cad9'); c.clip();
    for (const [u, v, w, h, g] of [[-0.35, -0.3, 0.42, 0.34, 0.4], [0.12, -0.36, 0.3, 0.24, -0.2], [0.4, 0, 0.28, 0.38, 0.1], [-0.42, 0.22, 0.26, 0.36, -0.3]]) oval(c, a + u * r, b + v * r, w * r, h * r, '#a3acc0', null, 0, g);
    for (const [u, v, w] of [[0.1, 0.55, 0.17], [-0.1, 0.12, 0.1], [0.62, -0.42, 0.1], [-0.7, -0.05, 0.09], [0.45, 0.62, 0.08], [-0.3, 0.72, 0.09]]) crater(c, a + u * r, b + v * r, w * r, w * r * 0.92); c.restore(); c.beginPath(); c.arc(a, b, r, 0, TAU); edge(c, '#e6ebf5', Math.max(1, r * 0.05));
  }

  /* the height of the ground at a */
  const level = (g, a) => g.y + g.R - Math.sqrt(Math.max(0, g.R * g.R - (a - g.x) ** 2));
  function ground(x, W, H, g, k) {
    Game.put(x, Game.sheet(x, 'deep-ground', JSON.stringify([g, k]), W, H, c => {
      const f = g.R / 260, half = Math.sqrt(Math.max(0, g.R ** 2 - (g.R - (H - g.y)) ** 2)), right = g.x + half; c.save(); c.beginPath(); c.arc(g.x, g.y + g.R, g.R, 0, TAU); fill(c, '#aab2c5'); c.clip();
      /* flat bands that follow the curve, then craters flattened by the low view */
      for (const [d, col] of [[13, '#9aa3b8'], [38, '#8a93aa'], [70, '#7b849c']]) { c.beginPath(); c.arc(g.x - 6 * f, g.y + g.R + d * f, g.R, 0, TAU); fill(c, col); }
      const top = a => level(g, a); for (const [q, d, w] of [[-0.18, 20, 21], [0.5, 9, 17], [0.2, 40, 25], [0.74, 11, 9], [-0.32, 52, 15], [0.02, 9, 8]]) { const a = g.x + q * half; crater(c, a, top(a) + d * f, w * f, w * f * 0.34, q * 0.55); }
      c.restore(); c.beginPath(); c.arc(g.x, g.y + g.R, g.R, 0, TAU); edge(c, '#eef2f9', Math.max(1.4, 2 * f));
      const r = dice(5); for (let i = 0; i < 7; i++) { const a = g.x + (0.12 + 0.72 * r()) * half, z = (2.5 + 4 * r()) * f, b = top(a) + 2 * f; poly(c, [[a - z, b], [a - z * 0.6, b - z * 0.8], [a + z * 0.3, b - z], [a + z, b]], '#98a1b6', '#eef2f9', 1); }
      if (k) { /* a flag, held out by a rod across its top because there is no wind */ const a = g.x + half * 0.52, b = top(a) + 3, h = 64 * k, w = 44 * k, q = 26 * k; c.lineCap = 'round'; c.lineJoin = 'round'; for (const [s, l] of [[INK, 4.6], ['#dfe6f0', 2.4]]) { c.beginPath(); c.moveTo(a, b); c.lineTo(a, b - h); c.lineTo(a + w, b - h); edge(c, s, l * k); }
        const y = b - h + 1.5 * k; box(c, a + 1.5 * k, y, w, q, 1, '#f6f8fc', INK, 1.2 * k); c.fillStyle = '#e0404e'; c.fillRect(a + 2 * k, y + 0.6 * k, w * 0.25, q - 1.2 * k); c.fillRect(a + w * 0.77 + 1 * k, y + 0.6 * k, w * 0.25 - 1 * k, q - 1.2 * k);
        const L = [[0, -9], [1.8, -5.6], [4, -6.6], [3.3, -2], [5.6, -4.2], [6.3, -2.4], [9, -2.8], [7.6, 0.2], [8.6, 1], [4.4, 4.4], [4.8, 5.8], [0.7, 5.2], [0.7, 9]]; poly(c, [...L, ...L.slice(1).reverse().map(p => [-p[0], p[1]])].map(p => [a + 1.5 * k + w / 2 + p[0] * 0.98 * k, y + q / 2 + p[1] * 0.98 * k]), '#e0404e'); }
    }), 0, 0);
  }

  function astronaut(x, px, py, k, mood, t) {
    const hop = mood === 'win' ? 13 * Math.abs(Math.sin(t * 3.2)) : 0, sway = mood === 'miss' ? Math.sin(t * 5) * 0.035 : mood === 'wait' ? Math.sin(t * 1.2) * 0.012 : 0;
    x.save(); x.translate(px, py); x.scale(k, k); oval(x, 0, 1, 24 - hop * 0.5, 4, 'rgba(20,26,48,.45)'); x.translate(0, -hop); x.rotate(sway); x.lineJoin = x.lineCap = 'round';
    const W = '#f3f6fb', G = '#c6d0e0', w = 1.9;
    box(x, -24, -78, 48, 44, 7, '#7f8ba3', INK, w); box(x, -22, -72, 6, 30, 3, '#5e6a83', null); 
    /* legs and boots */
    for (const d of [-1, 1]) { const kick = mood === 'win' ? d * hop * 0.35 : 0; poly(x, [[d * 1.5, -34], [d * 16.5, -34], [d * 15.5 + kick, -8], [d * 3 + kick, -8]], W, INK, w); poly(x, [[d * 11, -33], [d * 15.8, -33], [d * 14.8 + kick, -9], [d * 11 + kick, -9]], G); box(x, Math.min(d * 2, d * 18) + kick, -10, 16, 10, 4, '#7f8ba3', INK, w); x.fillStyle = '#49546c'; x.fillRect(Math.min(d * 2, d * 18) + kick + 1.2, -3.4, 13.6, 2.6); box(x, Math.min(d * 3, d * 16) + kick * 0.6, -22, 13, 4, 1.5, '#e0565b', INK, 1); }
    box(x, -18, -68, 36, 38, 10, W, INK, w); box(x, 9, -64, 7, 31, 4, G, null); box(x, -18, -36, 36, 5.5, 2, '#7f8ba3', INK, 1.3);
    const P = { wait: [[-25, -47], [-12, -45], [25, -47], [12, -45]], watch: [[-30, -52], [-17, -40], [31, -66], [41, -86]], win: [[-32, -72], [-29, -101], [32, -72], [29, -101]], miss: [[-35, -76], [-18, -92], [35, -76], [18, -92]] }[mood];
    const arm = (d, e, h) => { x.beginPath(); x.moveTo(d * 16, -61); x.quadraticCurveTo(e[0], e[1], h[0], h[1]); edge(x, INK, 14.5); x.beginPath(); x.moveTo(d * 16, -61); x.quadraticCurveTo(e[0], e[1], h[0], h[1]); edge(x, W, 10.8); /* a red band near the elbow */ const at = q => [(1 - q) ** 2 * d * 16 + 2 * q * (1 - q) * e[0] + q * q * h[0], (1 - q) ** 2 * -61 + 2 * q * (1 - q) * e[1] + q * q * h[1]]; x.lineCap = 'butt'; x.beginPath(); x.moveTo(...at(0.4)); x.lineTo(...at(0.54)); edge(x, '#e0565b', 10.8); x.lineCap = 'round'; oval(x, h[0], h[1], 6.4, 6.4, '#7f8ba3', INK, w); };
    if (mood !== 'miss') { arm(-1, P[0], P[1]); arm(1, P[2], P[3]); }
    /* chest pack, or the tablet with the lane on it */
    if (mood === 'wait') { box(x, -15, -58, 30, 21, 3, '#26324c', INK, w); box(x, -12.5, -55.5, 25, 16, 1.5, '#0d1730', null); x.beginPath(); x.arc(0, -47.5, 6, 0, TAU); edge(x, '#3ddc84', 1.8); oval(x, 0, -47.5, 2.3, 2.3, '#4a97e6'); for (const d of [-1, 1]) oval(x, d * 15, -45, 5, 6, '#7f8ba3', INK, w); }
    else { box(x, -10, -56, 20, 14, 3, '#5e6a83', INK, 1.4); for (const [a, c] of [[-5.5, '#ff5a6a'], [0, '#ffd23f'], [5.5, '#3ddc84']]) oval(x, a, -51.5, 1.9, 1.9, c); x.fillStyle = '#c6d0e0'; x.fillRect(-7, -47.6, 14, 2.4); }
    /* helmet and visor, with Earth in it */
    box(x, -12, -73, 24, 7, 3, '#7f8ba3', INK, 1.4); oval(x, 0, -87, 20, 19, W, INK, w); oval(x, -19.5, -86, 3.4, 6, '#7f8ba3', INK, 1.3); oval(x, 19.5, -86, 3.4, 6, '#7f8ba3', INK, 1.3); const up = mood === 'watch' || mood === 'wait' ? -1.5 : 0;
    x.save(); box(x, -14, -98 + up, 28, 21, 9.5, '#f0a93a', INK, 1.7); x.clip(); poly(x, [[-15, -84 + up], [15, -90 + up], [15, -74], [-15, -74]], '#d9822b'); oval(x, 5.5, -89.5 + up, 4.4, 4.4, '#4a97e6'); oval(x, 4.4, -90 + up, 2, 2.4, '#67c06b'); poly(x, [[-11, -98 + up], [-5.5, -98 + up], [-11.5, -84 + up], [-15, -84 + up]], '#ffd98a'); x.restore(); box(x, -14, -98 + up, 28, 21, 9.5, null, INK, 1.7);
    if (mood === 'miss') { arm(-1, P[0], P[1]); arm(1, P[2], P[3]); }
    x.restore();
  }

  const air = (x, cx, cy, r) => { for (const [k, c] of [[0.17, 'rgba(94,150,255,.1)'], [0.115, 'rgba(104,166,255,.15)'], [0.066, 'rgba(120,186,255,.24)']]) { x.beginPath(); x.arc(cx, cy, r * (1 + k) + 1, 0, TAU); fill(x, c); } };

  function satellite(x, cx, cy, ang, k, t = 0) {
    x.save(); x.translate(cx, cy); x.rotate(ang); x.scale(k, k); x.lineJoin = x.lineCap = 'round';
    /* two wings of two panels each, on a boom */
    x.beginPath(); x.moveTo(-28, 0); x.lineTo(28, 0); edge(x, INK, 4.4); x.beginPath(); x.moveTo(-28, 0); x.lineTo(28, 0); edge(x, '#dfe6f0', 2);
    for (const d of [-1, 1]) for (const q of [9.5, 20]) { const a = d > 0 ? q : -q - 9.4; box(x, a, -7.4, 9.4, 14.8, 0.9, '#23479c', INK, 2.6); box(x, a, -7.4, 9.4, 14.8, 0.9, '#23479c', null); x.fillStyle = '#3568cf'; x.fillRect(a + 0.6, -6.8, 3.9, 4); x.fillRect(a + 4.9, -2.1, 3.9, 4.2); x.fillRect(a + 0.6, 2.8, 3.9, 4); x.fillStyle = '#7fb0ff'; x.fillRect(a + 0.6, -6.8, 3.9, 1.1); x.beginPath(); x.moveTo(a + 4.7, -7.2); x.lineTo(a + 4.7, 7.2); x.moveTo(a, -2.5); x.lineTo(a + 9.4, -2.5); x.moveTo(a, 2.5); x.lineTo(a + 9.4, 2.5); edge(x, '#a9c2f0', 0.55); box(x, a, -7.4, 9.4, 14.8, 0.9, null, EDGE, 1.05); }
    /* the gold body: foil in three flat tones, a radiator with fins, and a lens */
    box(x, -7, -8.6, 14, 17.2, 1.8, '#e2a52c', INK, 3); box(x, -7, -8.6, 14, 17.2, 1.8, '#e2a52c', null); poly(x, [[-6.4, -8], [1.5, -8], [-2.2, -1.8], [-6.4, 0.6]], '#f8d06a'); poly(x, [[6.4, 8], [-2.4, 8], [1.6, 2.4], [6.4, 0]], '#b87a1c'); poly(x, [[-6.4, 8], [-6.4, 3.4], [-3.4, 5.2], [-4.4, 8]], '#f8d06a'); box(x, -2, -5.8, 7, 5.4, 0.7, '#e6ecf5', '#7a5312', 0.7); x.beginPath(); for (const a of [-0.2, 1.5, 3.2]) { x.moveTo(a, -5.4); x.lineTo(a, -0.8); } edge(x, '#93a0b8', 0.7); oval(x, 0, 4, 2.3, 2.3, '#1d2c4e', EDGE, 0.8); oval(x, -0.7, 3.3, 0.7, 0.7, '#8fc3ff'); box(x, -7, -8.6, 14, 17.2, 1.8, null, '#fff4d6', 1.15);
    /* a mast with a lamp away from Earth */
    x.beginPath(); x.moveTo(3.4, 8.8); x.lineTo(4.4, 14); edge(x, EDGE, 1.1); oval(x, 4.5, 14.6, 1.6, 1.6, Math.sin(t * 5) > 0.2 ? '#ff5a6a' : '#7c2f3c');
    /* the dish and its feed, toward Earth */
    x.beginPath(); x.moveTo(0, -8.6); x.lineTo(0, -11.4); edge(x, EDGE, 2.2); x.beginPath(); x.moveTo(-8.4, -16); x.quadraticCurveTo(0, -7, 8.4, -16); x.closePath(); fill(x, '#dbe3ee'); edge(x, INK, 2.4); fill(x, '#dbe3ee'); x.beginPath(); x.moveTo(8.4, -16); x.quadraticCurveTo(4, -11.2, 0, -11.4); x.lineTo(2, -16); x.closePath(); fill(x, '#a9b6ca'); x.beginPath(); x.moveTo(-8.4, -16); x.quadraticCurveTo(0, -7, 8.4, -16); x.closePath(); edge(x, '#fff', 1.1); x.beginPath(); x.moveTo(-4.6, -15.4); x.lineTo(0, -20.4); x.lineTo(4.6, -15.4); edge(x, EDGE, 0.95); oval(x, 0, -20.6, 1.5, 1.5, '#ffd60a');
    x.restore();
  }

  function boom(x, px, py, turn, k, t) {
    const z = k * (0.35 + 0.65 * Math.min(1, t * 4)), star = (r, c, e) => { x.beginPath(); for (let i = 0; i <= 14; i++) { const g = -Math.PI / 2 + Math.PI * i / 14, q = r * (i % 2 ? 1.4 : 0.72) * (i % 4 === 1 ? 1.12 : 1); x[i ? 'lineTo' : 'moveTo'](q * Math.cos(g), q * Math.sin(g)); } x.closePath(); fill(x, c); if (e) edge(x, e, 1.6); };
    x.save(); x.translate(px, py); x.rotate(turn); x.lineJoin = 'round'; const s = Math.min(1, t / 1.3), gone = t < 1.3 ? 1 : Math.max(0, 1 - (t - 1.3) / 1.1) ** 0.7, puffs = [[-10, 4, 8], [10, 4, 8], [-6, 13, 9.5], [6, 12, 9.5], [0, 20, 8]].map(([v, u, r]) => [u * z / 12 * (0.5 + s), v * z / 12 * (0.6 + 0.45 * s), r * z / 12 * (0.7 + 0.35 * s) * gone]);
    /* a scorched spot stays behind */
    if (t > 0.5) { oval(x, 0, 0, z * 0.3, z * 0.62, '#3b2a2a', '#ff9f43', 1.6); oval(x, 0, 0, z * 0.13, z * 0.3, '#e8662a'); }
    for (const [m, c] of [[1.6, '#59617a'], [0, '#c9d0de']]) for (const [a, b, r] of puffs) if (r > 0.4) oval(x, a, b, r + m, r + m, c);
    if (t < 1.1) { const q = z * (1 - 0.35 * Math.max(0, t - 0.6)); star(q, '#e8662a', INK); star(q * 0.72, '#ffb52e'); star(q * 0.42, '#fff0b0'); }
    for (let i = 0; i < 6; i++) { const g = -1.2 + i * 0.48, d = z * (1.1 + 2.2 * Math.min(1, t * 1.6) * (0.7 + 0.1 * (i * 7 % 5))), r = z * 0.17; if (t > 1.6) break; x.save(); x.translate(d * Math.cos(g), d * Math.sin(g)); x.rotate(i + t * 6); poly(x, [[-r, -r * 0.7], [r, -r], [r * 0.6, r]], ['#3568cf', '#e2a52c', '#dbe3ee'][i % 3], EDGE, 0.8); x.restore(); }
    x.restore();
  }
  return { sky, ground, level, astronaut, air, satellite, boom, spark };
})();
