/* Drawn things for the ball games, in the flat outlined style of Hole in One and Nothing but Net, for any page with a projectile. Load after kit.js. Nothing here moves by itself or knows any physics.
   WHAT IS IN IT
   Props.maple(c, a, b, h)                 a full maple tree standing on (a, b), h pixels high
   Props.bridge(c, X, Y, q, ground, part)  a covered bridge from the side. q: [from, to, deck, roof edge, ridge] in metres, X and Y: metres to pixels, ground(m): the pixel height of the grass. part 'back', then whatever flies through it, then 'front'
   Props.pond(c, X, Y, l, r, water, ground)  a pond dug into a hill, with its water level (metres)
   Props.beaver(x, a, b, h, o)             a beaver on its lodge. (a, b): the water under it, h: up to the tip of the stick it holds. o: { mad, ball: true: it has your ball }
   Props.splash(x, a, b, u, k)             a ball falling into water, u seconds ago
   Props.cart(x, a, b, h, drop, o)         a golf cart with a flat deck in front, facing right. (a, b): a point on the deck, h: the size of a person on it, drop: from the deck to the grass. o: { roll: pixels driven, tilt: the slope in radians, wow }. The gopher from the endings drives
   Props.ceiling(c, l, r, top, y, m)       a low gym ceiling whose underside is at y, m pixels to a metre
   Props.mark(x, a, b, r, words, side, o)  the dashed ring for "the ball has to pass here", with up to two short lines beside it
   Props.sum(x, a, b, k, v, u, words)      two velocities added tip to tail and their sum. v, u: [across, up] in m/s, k: pixels to 1 m/s, words: [name of v, of u, of the sum]
   People in the ball games are drawn by the pages themselves (person in three-point-shot.html, golfer in golf-on-a-slope.html). */
const Props = (() => {
  const { TAU, C, mix, clamp, txt, line, arrow, disc, width } = Kit, INK = '#0a101d', LEAF = '#0f261a', MARK = '#ffb066', sd = i => { const q = Math.sin(i * 127.1 + 11.7) * 43758.5453; return q - Math.floor(q); };
  const trace = (c, p) => { c.beginPath(); p.forEach((q, i) => i ? q.length === 4 ? c.quadraticCurveTo(...q) : c.lineTo(...q) : c.moveTo(...q)); };
  const poly = (c, p, col, ink, w = 1.4) => { trace(c, p); c.closePath(); if (col) { c.fillStyle = col; c.fill(); } if (ink) { c.strokeStyle = ink; c.lineWidth = w; c.lineJoin = 'round'; c.stroke(); } };
  const pen = (c, p, col, w) => { trace(c, p); c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.stroke(); };
  const shade = (c, a, b, r, s) => { c.fillStyle = 'rgba(8,20,14,.35)'; c.beginPath(); c.ellipse(a, b, r, s, 0, 0, TAU); c.fill(); };

  /* the crown is heaped like the page's round tree, with more heaps because it stands closer. Its top is a dome, so a ball that clears the middle clears the sides too */
  const HEAPS = [[-29, 38, 11], [-24, 52, 12], [-15, 64, 13], [-3, 73, 14], [10, 70, 13.5], [20, 59, 13], [28, 46, 12], [30, 34, 9.5], [17, 33, 11], [4, 31, 11], [-9, 32, 11], [-20, 33, 10], [0, 50, 20], [-12, 50, 15], [13, 49, 15]];
  function maple(c, a, b, h) {
    const s = h / 87, X = i => a + i * s, Y = j => b - j * s, heap = (L, g) => { c.beginPath(); for (const [i, j, r] of L) { c.moveTo(X(i + r) + g, Y(j)); c.arc(X(i), Y(j), r * s + g, 0, TAU); } c.fill(); }; c.save(); c.lineCap = c.lineJoin = 'round'; shade(c, a + 3 * s, b + 1, 24 * s, 2.6 * s + 1);
    poly(c, [[X(-8), b + 2], [X(-4.6), Y(5)], [X(-4), Y(18)], [X(-13), Y(33)], [X(-9.5), Y(35)], [X(-1.6), Y(24)], [X(-1), Y(38)], [X(2.6), Y(38)], [X(2.8), Y(24)], [X(11), Y(35)], [X(14), Y(32.5)], [X(4.8), Y(17)], [X(5), Y(5)], [X(8.4), b + 2]], '#7a5536', LEAF, 1.6);
    c.strokeStyle = '#4c3320'; c.lineWidth = 1.1; c.beginPath(); for (const [i, u, v] of [[-2.2, 2, 10], [0.6, 6, 16], [2.8, 2, 8], [-1, 13, 21], [2.4, 12, 18]]) { c.moveTo(X(i), Y(u)); c.quadraticCurveTo(X(i + 0.7), Y((u + v) / 2), X(i), Y(v)); } c.stroke();
    c.fillStyle = LEAF; heap(HEAPS, 1.5); c.fillStyle = '#22623b'; heap(HEAPS, 0); c.fillStyle = '#2f7a48'; heap([[-24, 54, 10], [-15, 66, 11], [-4, 74.6, 11.6], [8, 72, 11], [17.6, 61.6, 10], [-10, 53, 12], [4, 55, 13], [22, 49, 8.6], [-24, 40.6, 7.6], [-4, 38, 8], [12, 38, 7.6]], 0); c.fillStyle = '#4c9a63'; heap([[-26.6, 56.6, 6.6], [-17.6, 69, 7], [-6.4, 78, 7], [5.4, 75.4, 6.6], [14.6, 64.6, 6], [-13, 56.6, 7], [1, 58.6, 7], [19.6, 52, 5], [-26, 43, 4.4]], 0);
    /* small maple leaves, light where the sun is and dark in the folds */
    const leaf = (i, j, z, t) => { c.save(); c.translate(X(i), Y(j)); c.rotate(t); c.scale(z, z); c.beginPath(); for (const [k, q] of [[0, -5], [1.4, -2.6], [3.6, -3], [3, -0.6], [4.6, 0.6], [1.6, 2], [0.4, 2.2], [0.4, 4.4], [-0.4, 4.4], [-0.4, 2.2], [-1.6, 2], [-4.6, 0.6], [-3, -0.6], [-3.6, -3], [-1.4, -2.6]].entries()) k ? c.lineTo(...q) : c.moveTo(...q); c.closePath(); c.fill(); c.restore(); }, z = clamp(h / 190, 0.5, 1.05);
    for (const [col, L] of [['#7cc48f', [[-28, 58], [-20, 71], [-9, 80], [3, 78], [-15, 59], [-2, 62], [12, 67], [-27, 45], [-6, 70]]], ['#174a2b', [[26, 38], [16, 32], [3, 30], [-10, 31], [24, 54], [13, 47], [-4, 46], [-19, 38], [7, 57], [31, 46]]]]) { c.fillStyle = col; L.forEach(([i, j], k) => leaf(i, j, z, (sd(k + 5) - 0.5) * 1.6)); } c.restore();
  }

  function bridge(c, X, Y, [l, r, lo, hi, ridge], ground, part) {
    const L = X(l), R = X(r), F = Y(lo), E = Y(hi), T = Y(hi + ridge), s = (R - L) / (r - l), o = 0.35 * s, d = Math.max(3.5, 0.24 * s), n = 6, WD = '#a5553f', DK = '#6d3429', w = 1.5; c.save(); c.lineCap = c.lineJoin = 'round';
    if (part === 'back') {
      /* two stone piers, the dark inside with the far wall's planks, and the light at its far windows */
      for (const [a, e, k] of [[l - 0.15, l + 0.95, 0], [r - 0.95, r + 0.15, 9]]) { const p = X(a), q = X(e), g1 = ground(a) + 3, g2 = ground(e) + 3; poly(c, [[p, F + d], [q, F + d], [q + 0.1 * s, g2], [p - 0.1 * s, g1]], '#8592a6', INK, w); c.save(); trace(c, [[p, F + d], [q, F + d], [q + 0.1 * s, g2], [p - 0.1 * s, g1]]); c.clip(); const h = Math.max(4.5, 0.3 * s); c.strokeStyle = '#59647a'; c.lineWidth = 1; c.beginPath(); for (let y = F + d + h, i = 0; y < Math.max(g1, g2); y += h, i++) { c.moveTo(p - 9, y); c.lineTo(q + 9, y); } for (let y = F + d, i = 0; y < Math.max(g1, g2); y += h, i++) for (let u = p + h * (i % 2 ? 0.4 : 1.1) - h; u < q + 9; u += h * 1.7) { c.moveTo(u, y); c.lineTo(u, y + h); } c.stroke(); c.restore(); }
      poly(c, [[L, E], [R, E], [R, F], [L, F]], '#2b2030', INK, w); c.strokeStyle = '#3a2c3c'; c.lineWidth = 1; c.beginPath(); for (let i = 1; i < 14; i++) { const u = mix(L, R, i / 14); c.moveTo(u, E + 2); c.lineTo(u, F - 2); } c.stroke(); for (let i = 0; i < 3; i++) { const u = mix(L, R, (i + 0.5) / 3), k = 0.2 * s; poly(c, [[u - k, E + (F - E) * 0.3], [u + k, E + (F - E) * 0.3], [u + k, E + (F - E) * 0.52], [u - k, E + (F - E) * 0.52]], '#3f76a2', '#1d1522', 1.2); }
    } else {
      /* our side is open: posts, thin crossed braces and a low rail, so that the ball shows between them. Then the deck and the roof */
      c.strokeStyle = INK; c.lineWidth = Math.max(2.6, 0.15 * s); const brace = () => { c.beginPath(); for (let i = 0; i < n; i++) { const a = mix(L, R, i / n), b = mix(L, R, (i + 1) / n); c.moveTo(a, i % 2 ? E + 2 : F - 2); c.lineTo(b, i % 2 ? F - 2 : E + 2); } c.stroke(); }; brace(); c.strokeStyle = WD; c.lineWidth = Math.max(1.3, 0.15 * s - 1.6); brace();
      const k = Math.max(1.6, 0.08 * s); for (let i = 0; i <= n; i++) { const u = clamp(mix(L, R, i / n), L + k, R - k), q = i && i < n ? k * 0.8 : k * 1.2; poly(c, [[u - q, E], [u + q, E], [u + q, F], [u - q, F]], WD, INK, 1.2); }
      poly(c, [[L - 0.2 * s, F], [R + 0.2 * s, F], [R + 0.2 * s, F + d], [L - 0.2 * s, F + d]], '#8d6a4c', INK, w); pen(c, [[L, F + d * 0.45], [R, F + d * 0.45]], '#6a4d35', 1);
      const roof = [[L - o, E + 1.5], [L - o * 0.2, T], [R + o * 0.2, T], [R + o, E + 1.5]]; poly(c, roof, '#5b3f4a', INK, w + 0.2); c.save(); trace(c, roof); c.clip(); const h = Math.max(5, 0.3 * s); c.strokeStyle = '#472f39'; c.lineWidth = 1; c.beginPath(); for (let y = T + h, i = 0; y < E; y += h, i++) { c.moveTo(L - 2 * o, y); c.lineTo(R + 2 * o, y); } for (let y = T, i = 0; y < E; y += h, i++) for (let u = L - o + (i % 2) * h * 0.8; u < R + o; u += h * 1.6) { c.moveTo(u, y); c.lineTo(u, y + h); } c.stroke(); pen(c, [[L - o, T + 1.6], [R + o, T + 1.6]], '#7d5a68', 2.2); c.restore(); pen(c, [[L - o, E + 1.5], [R + o, E + 1.5]], INK, 4); pen(c, [[L - o, E + 1.5], [R + o, E + 1.5]], '#dfe6f0', 1.8);
    } c.restore();
  }

  function pond(c, X, Y, l, r, water, ground) {
    const L = X(l), R = X(r), W = Y(water), z = 0.85 * (R - L) / (r - l); c.save(); c.lineCap = c.lineJoin = 'round';
    /* what the digger left: a hollow with a clay edge, then the water with its darker deep end */
    poly(c, [[L - 1, ground(l) - 3], [L + 0.1 * z, W + z * 0.55, L + 0.8 * z, W + z], [R - 0.8 * z, W + z], [R - 0.1 * z, W + z * 0.55, R + 1, ground(r) - 3], [R + 1, ground(r) - 14], [L - 1, ground(l) - 14]], null); const hole = [[L - 1, ground(l) - 1], [L + 0.1 * z, W + z * 0.55, L + 0.8 * z, W + z], [(L + R) / 2, W + z * 1.16, R - 0.8 * z, W + z], [R - 0.1 * z, W + z * 0.5, R + 1, ground(r) - 1]];
    c.save(); trace(c, [...hole, [R + 1, W - 200], [L - 1, W - 200]]); c.closePath(); c.clip(); c.beginPath(); c.rect(L - 2, W, R - L + 4, 3 * z); c.fillStyle = '#2f7fae'; c.fill(); c.beginPath(); c.rect(L - 2, W + z * 0.45, R - L + 4, 3 * z); c.fillStyle = '#25658f'; c.fill(); c.restore();
    trace(c, hole); c.strokeStyle = '#17120e'; c.lineWidth = 4.6; c.stroke(); trace(c, hole); c.strokeStyle = '#8d6a4c'; c.lineWidth = 2.2; c.stroke(); line(c, [[L + 2, W], [R - 1, W]], '#a9dcf5', 2); for (const [u, v, k] of [[0.12, 0.2, 0.09], [0.36, 0.34, 0.07], [0.86, 0.24, 0.07], [0.62, 0.62, 0.08]]) pen(c, [[mix(L, R, u - k), W + v * z], [mix(L, R, u + k), W + v * z]], '#6fb6dc', 1.3);
    /* bulrushes at the edge */
    for (const [u, h, t] of [[0.02, 0.95, -0.1], [0.05, 0.7, 0.12], [0.085, 1.1, 0.05]]) { const a = mix(L, R, u), y = W + 2, k = h * z; pen(c, [[a, y], [a + t * k * 0.4, y - k * 0.6, a + t * k, y - k]], '#163722', 2.6); pen(c, [[a, y], [a + t * k * 0.4, y - k * 0.6, a + t * k, y - k]], '#5cae78', 1.3); pen(c, [[a + t * k, y - k], [a + t * k * 0.85, y - k * 0.76]], INK, 4.4); pen(c, [[a + t * k, y - k], [a + t * k * 0.85, y - k * 0.76]], '#9a6a42', 2.4); }
    c.restore();
  }

  /* the lodge is a heap of peeled sticks and mud. The beaver has the build of the endings' gopher, with a flat tail */
  const FUR = ['#8a5a3a', '#d3a577', '#5d3a22'];
  function beaver(x, a, b, h, o = {}) {
    const lodge = h * 0.4, k = h * 0.0098, y0 = b - lodge + 3 * k, w = h * 0.44; x.save(); x.lineCap = x.lineJoin = 'round';
    const heap = [[a - w, b + 1], [a - w * 0.8, b - lodge * 0.5, a - w * 0.42, b - lodge * 0.86], [a, b - lodge * 1.16, a + w * 0.3, b - lodge * 0.86], [a + w * 0.52, b - lodge * 0.5, a + w * 0.58, b + 1]]; poly(x, heap, '#5a4030', INK, 1.6); x.save(); trace(x, heap); x.closePath(); x.clip();
    for (let i = 0; i < 26; i++) { const u = a + (sd(i + 3) * 1.8 - 1) * w, v = b - sd(i + 41) * lodge * 0.98, t = (sd(i + 77) - 0.5) * 1.3, l = w * (0.2 + 0.16 * sd(i + 9)), p = [[u - l * Math.cos(t), v - l * Math.sin(t)], [u + l * Math.cos(t), v + l * Math.sin(t)]]; pen(x, p, INK, Math.max(3, 4.6 * k)); pen(x, p, ['#a97c50', '#c99a63', '#8d6a4c'][i % 3], Math.max(1.5, 2.7 * k)); } x.restore();
    /* the tail lies on the heap behind it */
    x.save(); x.translate(a - 9 * k, y0 + 3 * k); x.rotate(0.45); x.beginPath(); x.ellipse(-10 * k, 0, 11 * k, 5.4 * k, 0, 0, TAU); x.fillStyle = FUR[2]; x.fill(); x.strokeStyle = INK; x.lineWidth = 1.5; x.stroke(); x.beginPath(); for (const i of [-15, -11, -7]) { x.moveTo(i * k, -3.6 * k); x.lineTo((i + 3) * k, 3.6 * k); } x.strokeStyle = '#3d2413'; x.lineWidth = 0.9; x.stroke(); x.restore();
    const tip = b - h, sx = a, low = y0 - 3 * k; x.save(); x.translate(a - 9.4 * k, y0 - 12 * k); x.scale(k, k); Ends.golf.gopher(x, k, o.mad ? 0.5 : 0.25, o.mad ? 1 : 0, FUR); x.restore();
    /* the stick stands on the heap, straight up under the mark, with two leaves left on it. The near paw holds it */
    pen(x, [[sx, low + 6 * k], [sx, tip + 1]], INK, Math.max(3.4, 3.8 * k)); pen(x, [[sx, low + 6 * k], [sx, tip + 1]], '#c99a63', Math.max(1.8, 2.3 * k)); for (const [d, v] of [[1, 0.2], [-1, 0.34]]) { const y = mix(tip, low, v); x.beginPath(); x.ellipse(sx + d * 4.4 * k, y - 1.6 * k, 4 * k, 1.9 * k, -d * 0.5, 0, TAU); x.fillStyle = '#4c9a63'; x.fill(); x.strokeStyle = LEAF; x.lineWidth = 1; x.stroke(); }
    const arm = (p, q, m) => { pen(x, [p, [...m, ...q]], INK, 4.4 * k + 2.6); pen(x, [p, [...m, ...q]], FUR[0], 4.4 * k); disc(x, ...q, 2.9 * k, FUR[2], INK, 1.3); }; arm([a - 2.4 * k, y0 - 22 * k], [sx, y0 - 25 * k], [a - 1 * k, y0 - 18 * k]);
    if (o.ball) { arm([a - 16.6 * k, y0 - 22 * k], [a - 22 * k, y0 - 34 * k], [a - 23 * k, y0 - 22 * k]); disc(x, a - 22 * k, y0 - 38.4 * k, Math.max(2.8, 3 * k), '#fff', INK, 1); } x.restore();
  }
  function splash(x, a, b, u, k) { if (u <= 0 || u > 1.1) return; x.save(); for (let i = 0; i < 9; i++) { const e = -Math.PI / 2 + (i - 4) * 0.22, v = 88 + 26 * sd(i + 2), px = a + Math.cos(e) * v * u * k, py = b + (Math.sin(e) * v * u + 130 * u * u) * k; if (py < b) disc(x, px, py, (2.6 - 1.2 * u) * k, '#cfeaf8', '#25658f', 0.9); } for (const d of [0, 0.22]) if (u > d) { x.strokeStyle = `rgba(233,246,253,${0.9 * (1 - (u - d) / 1.1)})`; x.lineWidth = 1.6; x.beginPath(); x.ellipse(a, b + 1, (6 + 44 * (u - d)) * k, (1.4 + 4 * (u - d)) * k, 0, 0, TAU); x.stroke(); } x.restore(); }

  /* From back to front: the far roof posts, the seat, the driver, the wheel in its paws, the body with its wheels, the near posts and the roof */
  function cart(x, a, b, h, drop, o = {}) {
    const P = (u, v) => [u * h, -v * h], Q = (p, col, w = 1.6) => poly(x, p.map(q => q.length === 4 ? [...P(q[0], q[1]), ...P(q[2], q[3])] : P(...q)), col, w ? INK : null, w), L = (p, col, w) => pen(x, p.map(q => q.length === 4 ? [...P(q[0], q[1]), ...P(q[2], q[3])] : P(...q)), col, w), bar = (p, col, w) => { L(p, INK, w + 2.6); L(p, col, w); }, g = -drop / h, r = 0.125, BODY = '#eef2f8', LOW = '#c3ccd9', RED = '#e23d4d';
    x.save(); x.translate(a, b); x.rotate(-(o.tilt || 0)); x.lineCap = x.lineJoin = 'round'; shade(x, -0.7 * h, drop + 1, 0.98 * h, 2.6);
    bar([[-0.93, 0.05], [-0.9, 0.93]], '#aeb9c9', 0.02 * h); bar([[-1.6, 0.2], [-1.56, 0.93]], '#aeb9c9', 0.02 * h);
    /* a clubs bag strapped on the back, the bench and the gopher at the wheel */
    Q([[-1.74, 0.02], [-1.77, 0.44], [-1.62, 0.44], [-1.6, 0.02]], '#2c3f8f'); for (const [i, u] of [[0, -1.73], [1, -1.685], [2, -1.645]]) { bar([[u, 0.44], [u - 0.012 * (1 - i), 0.6]], '#c3ccd9', 1.2); disc(x, ...P(u - 0.012 * (1 - i), 0.62), 0.024 * h, i === 1 ? RED : BODY, INK, 1.1); } L([[-1.755, 0.36], [-1.625, 0.36]], '#ffd15c', 1.4);
    Q([[-1.5, 0.12], [-1.55, 0.5, -1.48, 0.53], [-1.42, 0.53], [-1.4, 0.3], [-1.1, 0.29], [-1.08, 0.12]], '#6b4a30');
    { const k = h * 0.0125; x.save(); x.translate(...P(-1.24, 0.22)); x.scale(k, k); Ends.golf.gopher(x, k, 0.9, o.wow ? -0.6 : 0); x.restore(); }
    /* the steering column and the wheel, seen nearly edge on, and a paw on it */
    bar([[-0.95, 0.2], [-1.03, 0.4]], '#59647a', 0.022 * h); bar([[-1.07, 0.36], [-0.985, 0.47]], '#39424f', 0.026 * h); L([[-1.15, 0.345], [-1.1, 0.3, -1.045, 0.4]], INK, 0.055 * h + 2.6); L([[-1.15, 0.345], [-1.1, 0.3, -1.045, 0.4]], '#b5773f', 0.055 * h); disc(x, ...P(-1.045, 0.405), 0.036 * h, '#8a5529', INK, 1.3);
    /* the body: a cream shell with a stripe, a dashboard, and the flat deck with a toe board */
    Q([[-1.8, 0.02], [-1.8, 0.1], [-1.72, 0.16, -1.6, 0.16], [-1.02, 0.16], [-0.99, 0.25], [-0.9, 0.28, -0.85, 0.2], [-0.82, 0.0], [0.24, 0.0], [0.24, -0.06], [-0.2, -0.075], [-1.76, -0.075]], BODY, 1.8); L([[-1.77, 0.045], [-0.87, 0.045]], RED, Math.max(1.6, 0.026 * h)); L([[-1.76, -0.045], [0.21, -0.035]], LOW, Math.max(1.6, 0.03 * h));
    L([[-0.8, 0.0], [0.22, 0.0]], '#3c8a55', Math.max(2, 0.03 * h)); L([[-0.78, 0.008], [0.21, 0.008]], '#7ccf90', 1.1); disc(x, ...P(0.225, -0.03), 0.026 * h, '#ffe09a', INK, 1.1);
    for (const u of [-1.42, -0.06]) { const cx = u * h, cy = drop - r * h; disc(x, cx, cy, r * h, '#1c232e', INK, 1.5); disc(x, cx, cy, r * h * 0.56, '#dfe6f0', INK, 1); for (let i = 0; i < 4; i++) { const t = (o.roll || 0) / (r * h) + i * TAU / 4; line(x, [[cx, cy], [cx + r * h * 0.5 * Math.cos(t), cy + r * h * 0.5 * Math.sin(t)]], '#59647a', 1.4); } disc(x, cx, cy, r * h * 0.14, '#59647a', null); }
    bar([[-0.87, 0.2], [-0.84, 0.93]], BODY, 0.024 * h); bar([[-1.66, 0.14], [-1.63, 0.93]], BODY, 0.024 * h); Q([[-1.76, 0.92], [-1.74, 1.0, -1.6, 1.0], [-0.86, 1.0], [-0.74, 0.99, -0.73, 0.92]], '#2fa7a0', 1.8); L([[-1.72, 0.935], [-0.76, 0.935]], '#1f7f79', 1.8);
    x.restore();
  }

  function ceiling(c, l, r, top, y, m) {
    c.save(); c.fillStyle = '#0d1526'; c.fillRect(l, top, r - l, y - top); const h = 0.17 * m, k = 0.62 * m; c.fillStyle = '#16233d'; c.fillRect(l, y - k, r - l, k);
    /* a steel truss, a round air duct behind it and flat lamps let into the underside */
    c.strokeStyle = '#263a5e'; c.lineWidth = 2; c.beginPath(); for (let a = l - 20, i = 0; a < r + k; a += k * 0.8, i++) { c.moveTo(a, y - k); c.lineTo(a + k * 0.4, y - h); c.lineTo(a + k * 0.8, y - k); } c.stroke(); line(c, [[l, y - k], [r, y - k]], '#3d5a8a', 2.4); c.fillStyle = '#2f4870'; c.fillRect(l, y - h, r - l, h); line(c, [[l, y - h], [r, y - h]], '#4f6c9b', 1.6);
    for (let a = l + 0.7 * m; a < r; a += 1.9 * m) if (y > 92 || a > (l + r) / 2 + 74 || a + 0.9 * m < (l + r) / 2 - 74) /* clear of the balls left */ poly(c, [[a, y - h * 0.62], [a + 0.9 * m, y - h * 0.62], [a + 0.84 * m, y], [a + 0.06 * m, y]], '#dfe8f6', '#0d1830', 1.2); line(c, [[l, y], [r, y]], '#0d1830', 2.4); c.restore();
  }

  function mark(x, a, b, r, words, side = 1, o = {}) {
    x.save(); x.setLineDash([3, 3]); x.strokeStyle = MARK; x.lineWidth = 1.8; x.beginPath(); x.arc(a, b, r, 0, TAU); x.stroke(); x.restore(); const s = o.s || 14.5; words.forEach((w, i) => txt(x, w, a + side * (r + 6) + (o.dx || 0), b + (o.dy || 0) + i * (s + 3.5), { a: side > 0 ? 'left' : side ? 'right' : 'center', s, w: 700, c: MARK }));
  }
  function sum(x, a, b, k, v, u, words, s = 14) {
    const A = [a, b], B = [a + v[0] * k, b - v[1] * k], E = [B[0] + u[0] * k, B[1] - u[1] * k]; arrow(x, ...A, ...E, C.YE, 3.2); arrow(x, ...A, ...B, '#fff', 2.8); arrow(x, ...B, ...E, C.GN, 2.8);
    txt(x, words[0], (A[0] + B[0]) / 2 - 9, (A[1] + B[1]) / 2 - 7, { a: 'right', s, w: 700, c: '#fff' }); txt(x, words[1], (B[0] + E[0]) / 2, Math.min(B[1], E[1]) - 13, { a: 'center', s, w: 700, c: C.GN }); txt(x, words[2], (A[0] + E[0]) / 2 + 12, (A[1] + E[1]) / 2 + 10, { a: 'left', s, w: 700, c: C.YE });
  }
  return { maple, bridge, pond, beaver, splash, cart, ceiling, mark, sum, MARK };
})();
