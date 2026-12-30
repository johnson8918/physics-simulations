/* Drawn things and animals for the ball games and Catch the Muons, in the flat outlined style of Hole in One and Nothing but Net, for any page with a projectile. Load after kit.js. Nothing here moves by itself or knows any physics.
   WHAT IS IN IT
   Props.maple(c, a, b, h)                 a full maple tree standing on (a, b), h pixels high
   Props.bridge(c, X, Y, q, ground, part)  a covered bridge from the side. q: [from, to, deck, roof edge, ridge] in metres, X and Y: metres to pixels, ground(m): the pixel height of the grass. part 'back', then whatever flies through it, then 'front'
   Props.basin(X, Y, l, r, water, land)    the shape of a pond in a hill: from l to r, water: its level (metres), land(m): the pixel height of the grass at m. The next two and the beaver take it
   Props.hollow(c, basin)                  cuts the pond out of the ground that is drawn next. Props.pond(c, basin) then fills it
   Props.beaver(x, a, b, h, o)             a small beaver on the bank gnawing a thin poplar, with its lodge in the pond. (a, b): the hillside at the tree, h: up to the tip of the tree. o: { shore: the basin (its r is just left of the tree), k: size, the beaver is 36k high at most, room: pixels from the tree to what its tail must not reach, mad, nod: 0 to 1 as it gnaws, ball: true: it has your ball, up: 0 to 1, how far it holds it up, swing: -1 to 1, waves it }
   Props.beaverFront(x, k, look)           the same beaver from the front, to stand in a burrow. Props.lodge and Props.poplar draw its home and its tree alone
   Props.goat(x, a, b, k, o)               a mountain goat standing on (a, b), facing left, 72k pixels high to the tips of its horns. o: { t: seconds, for a blink, an ear flick and some chewing (leave it out and it keeps still), glad, sq: squeezed top to bottom, leap: 0 to 1, legs reaching out in a jump, perch: 0 to 1, all four hooves together on something small }
   Props.splash(x, a, b, u, k)             a ball falling into water, u seconds ago
   Props.cart(x, a, b, h, drop, o)         a golf cart with a flat deck in front, facing right. (a, b): a point on the deck, h: the size of a person on it, drop: from the deck to the grass. o: { roll: pixels driven, tilt: the slope in radians, wow }. The gopher from the endings drives
   Props.ceiling(c, l, r, top, y, m)       a low gym ceiling whose underside is at y, m pixels to a metre
   Props.mark(x, a, b, r, words, side, o)  the dashed ring for "the ball has to pass here", with up to two short lines beside it
   Props.sum(x, a, b, k, v, u, words)      two velocities added tip to tail and their sum. v, u: [across, up] in m/s, k: pixels to 1 m/s, words: [name of v, of u, of the sum]
   Props.hammer(x, ball, hand, r)          a hammer for throwing: a ball of radius r, its wire and its grip, from any side
   Props.lawn(c, W, H, m, o)               mown grass from above, blade by blade; Props.field(c, W, y0, y1, m, o) the same from the side
   Props.painted(c, a, b, r, m, flat)      rings painted on that grass
   Props.slab(c, a, b, r, m, flat, o)      a round concrete slab in the grass, with worn soil round it and blades over its edge (flat 1: from above, 0.2: from the side)
   Props.rings, towed                      a hoop to aim at on the grass, and one on a small cart that is pulled along
   Props.stands, fan                       wooden stands with a crowd, and one person of it
   Props.popcorn, kernel                   a striped tub of popcorn, and one piece of it in the air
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

  /* A pond lies in a real hollow of the hill. basin() is its shape: the turf rolls down to the water on the low side, the bed is mud, and on the other side a steep bank climbs back to the grass.
     W is the level water, s the pixels to a metre, land(m) the height of the grass at m if there were no pond */
  function basin(X, Y, l, r, water, land) {
    const s = (X(r) - X(l)) / (r - l), W = Y(water), at = m => [X(m), land(m)], A = at(l - 0.3), B = [X(l + 0.62), W], E = [X(r - 0.62), W], F = at(r - 0.1), bed = W + 0.86 * s;
    return { s, W, A, B, E, F, l, r, X, land, low: [A, [X(l + 0.25), land(l + 0.25) + 1, ...B]], bank: [E, [X(r - 0.3), mix(W, F[1], 0.45), ...F]], deep: [[...B], [X(l + 1.05), W + 0.6 * s, X(l + 1.9), bed - 0.06 * s], [X((l + r) / 2), bed + 0.1 * s, X(r - 1.7), bed - 0.1 * s], [X(r - 0.95), W + 0.56 * s, ...E]] };
  }
  /* cuts the hollow out of what is drawn next, the ground of the page. Between c.save() and c.restore() */
  function hollow(c, q) { trace(c, [...q.low, ...q.deep.slice(1), ...q.bank.slice(1), [q.F[0], -9999], [q.A[0], -9999]]); c.closePath(); c.rect(-9999, -9999, 29999, 29999); c.clip('evenodd'); }
  function pond(c, q) {
    const { s, W, A, B, E, F, X, land, l, r } = q, k = clamp(s / 22, 0.6, 1.2), bed = [...q.deep], edge = [q.A, q.low[1], ...bed.slice(1), q.bank[1]], M = u => mix(B[0], E[0], u), far = []; for (let i = 0; i <= 12; i++) { const m = mix(l - 0.3, r - 0.1, i / 12); far.push([X(m), land(m)]); } c.save(); c.lineCap = c.lineJoin = 'round';
    /* the grass on the far side of the hollow, in the shade, down to a strip of wet mud */
    { c.save(); trace(c, [...q.low, ...q.deep.slice(1), ...q.bank.slice(1), [F[0], land(r) - 40], [A[0], land(r) - 40]]); c.closePath(); c.clip(); const g = c.createLinearGradient(0, F[1], 0, W); g.addColorStop(0, '#2c6b40'); g.addColorStop(0.45, '#22563a'); g.addColorStop(1, '#1b412f'); poly(c, [...far, [F[0], W + 1], [A[0], W + 1]], g); pen(c, far, '#4f9f66', 1.6 * k); c.strokeStyle = '#3c8a55'; c.lineWidth = 1.1; c.beginPath(); for (let i = 0; i < 44; i++) { const m = mix(l + 0.1, r - 0.25, (i + 0.7 * sd(i)) / 44), u = sd(i + 60), y = mix(land(m), W, 0.62 * u * u), h = (4.6 + 2 * sd(i + 9)) * k; c.moveTo(X(m), y); c.lineTo(X(m) + 1.6 * (sd(i + 31) - 0.5) * k, y - h); } c.stroke(); pen(c, [[B[0] - 3, W - 1], [E[0] + 5, W - 1]], '#32281f', 4 * k); c.restore(); }
    /* the bed: wet mud that fades into the soil below it */
    c.save(); poly(c, [...far, [X(r + 2), land(r + 2)], [X(r + 2), 9999], [A[0] - 40, 9999], [A[0] - 40, land(l - 2)]]); c.clip(); for (const [w, o] of [[17, 0.22], [11, 0.3], [6, 0.5]]) pen(c, [...bed, ...q.bank.slice(1)], `rgba(84,66,48,${o})`, w * k); c.restore();
    /* the water, cut open like the soil: lighter near the top, dim over the mud */
    c.save(); trace(c, [...q.low, ...bed.slice(1), ...q.bank.slice(1)]); c.closePath(); c.clip(); c.beginPath(); c.rect(A[0], W, F[0] - A[0], 3 * s); c.clip(); const g = c.createLinearGradient(0, W, 0, W + 0.95 * s); g.addColorStop(0, '#2f78a4'); g.addColorStop(0.45, '#23597f'); g.addColorStop(1, '#1a3d57'); c.fillStyle = g; c.fillRect(A[0], W, F[0] - A[0], 3 * s); for (const [w, o] of [[20, 0.16], [12, 0.22], [6, 0.34]]) pen(c, edge, `rgba(58,46,34,${o})`, w * k);
    for (const [u, v, d] of [[0.2, 0.3, 0.06], [0.42, 0.42, 0.05], [0.6, 0.26, 0.05]]) pen(c, [[M(u - d), W + v * s], [M(u + d), W + v * s]], 'rgba(126,188,220,.5)', 1.2); c.restore();
    /* its surface, seen at a low angle, and always level */
    poly(c, [[B[0] - 2, W + 0.6], [M(0.03), W - 2.6 * k], [M(0.97), W - 2.6 * k], [E[0] + 2, W + 0.6]], '#4b95be'); for (const [a, b, o] of [[0.03, 0.2, 0.95], [0.235, 0.4, 0.8], [0.43, 0.5, 0.6]]) pen(c, [[M(a), W], [M(b), W]], `rgba(190,229,246,${o})`, 1.5); pen(c, [[M(0.1), W - 1.8 * k], [M(0.3), W - 1.8 * k]], 'rgba(20,58,60,.45)', 1.1);
    /* the turf rolls over the edge and ends in mud: the same sod as on the rest of the hill */
    for (const [side, wet, d] of [[q.low, B, -1], [q.bank, E, 1]]) { const down = side.map(p => p.map((v, i) => i % 2 ? v + 2.6 * k : v)); pen(c, down, '#163722', 6.4 * k); pen(c, down, '#2c6b40', 5 * k); pen(c, side, '#3c8a55', 3.4 * k); pen(c, side, '#7ccf90', 2.4 * k); for (const [u, v, w] of [[0.4, 1.4, 5], [2.6, 0, 3.6], [-1.6, 2.6, 4.4]]) { c.beginPath(); c.ellipse(wet[0] + d * u * k, wet[1] + v * k, w * k, w * 0.5 * k, -d * 0.35, 0, TAU); c.fillStyle = '#4a3828'; c.fill(); } }
    const on = m => m < l + 0.3 ? land(m) : mix(land(l + 0.3) + 0.5, W, clamp((m - l - 0.3) / 0.34, 0, 1) ** 1.3); for (const [col, n, w] of [['#4f9f66', 0, 1.2], ['#7ccf90', 20, 1.3]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (let i = 0; i < 9; i++) { const m = l - 0.34 + 0.9 * (i + 0.8 * sd(i + n)) / 9, h = (5 + 3 * sd(i + n + 3)) * k; c.moveTo(X(m), on(m) + 0.5); c.lineTo(X(m) + (i % 3 - 0.6) * 1.6 * k, on(m) - h); } c.stroke(); }
    /* stones, half in the mud, and bulrushes with their feet in the water */
    for (const [m, y, w, col] of [[0.72, 1.6, 3.6, '#5f6b7c'], [0.98, 3.4, 2.5, '#4f5b6c'], [0.42, -1.6, 2.3, '#6e7a8c']]) { c.beginPath(); c.ellipse(X(l + m), (m < 0.6 ? on(l + m) : W) + y * k, w * k, w * 0.62 * k, 0.1, 0, TAU); c.fillStyle = col; c.fill(); c.strokeStyle = '#111b2b'; c.lineWidth = 1; c.stroke(); pen(c, [[X(l + m) - w * 0.5 * k, (m < 0.6 ? on(l + m) : W) + (y - w * 0.3) * k], [X(l + m) + w * 0.3 * k, (m < 0.6 ? on(l + m) : W) + (y - w * 0.34) * k]], '#8c99ac', 1); }
    for (const [m, h, t, head] of [[0.5, 0.62, -0.3, 0], [0.62, 1, -0.12, 1], [0.84, 0.72, 0.2, 0], [0.92, 1.18, 0.06, 1], [1.2, 0.84, 0.16, 1], [1.12, 0.5, -0.24, 0]]) { const a = X(l + m), y = W + 2.4 * k, z = h * 0.85 * s, tip = [a + t * z * 0.5, y - z * 0.6, a + t * z, y - z]; pen(c, [[a, y], tip], '#163722', 2.5 * k); pen(c, [[a, y], tip], head ? '#5cae78' : '#3f8c5c', 1.3 * k); if (head) { const e = [[tip[2], tip[3]], [tip[2] - t * z * 0.1, tip[3] + z * 0.22]]; pen(c, e, INK, 4 * k); pen(c, e, '#8a5d3a', 2.2 * k); } else pen(c, [[a - 3 * k, y], [a + 2 * k, y]], 'rgba(190,229,246,.6)', 1); }
    c.restore();
  }

  /* the lodge: a low, wide dome of peeled sticks and mud that stands on the bed of the pond, so its lower half is under water. a: its middle, w: half its width at the water, L: its height over the water */
  const FUR = ['#8a5a3a', '#d3a577', '#5d3a22'];
  function lodge(x, q, a, w, L) {
    const { s, W, B, E, deep } = q, k = clamp(s / 22, 0.55, 1.2), wood = ['#8f6a47', '#a98256', '#745539'], up = [[a - w, W], [a - w * 0.86, W - L * 0.62, a - w * 0.42, W - L * 0.9], [a - w * 0.1, W - L * 1.1, a + w * 0.3, W - L * 0.94], [a + w * 0.8, W - L * 0.7, a + w, W]];
    const heap = [...up, [a + w * 1.2, W + 0.2 * s, a + w * 1.16, W + 0.36 * s], [a + w * 1.36, W + 0.5 * s, a + w * 1.24, W + 0.72 * s], [a + w * 0.9, W + 1.2 * s], [a - w * 0.9, W + 1.2 * s], [a - w * 1.3, W + 0.66 * s], [a - w * 1.1, W + 0.5 * s, a - w * 1.18, W + 0.3 * s], [a - w * 1.02, W + 0.2 * s, a - w, W]];
    const stick = (u, v, t, l, i, m = 1) => { const p = [[u - l * Math.cos(t), v - l * Math.sin(t)], [u + l * Math.cos(t), v + l * Math.sin(t)]]; pen(x, p, INK, 4.4 * k * m); pen(x, p, wood[i % 3], 2.6 * k * m); };
    x.save(); trace(x, [...q.low, ...deep.slice(1), ...q.bank.slice(1), [q.F[0], -999], [q.A[0], -999]]); x.closePath(); x.clip(); /* it ends where the bed and the banks begin */
    trace(x, heap); x.closePath(); x.fillStyle = '#46362a'; x.fill(); x.save(); x.clip();
    /* the sticks lie on the dome, flat on top and steeper down its sides */
    for (let i = 0; i < 46; i++) { const e = sd(i + 3) * 2.2 - 1.1, z = sd(i + 41), u = a + e * w, top = W - L * Math.sqrt(Math.max(0, 1 - e * e * 0.9)), v = mix(W + 0.75 * s, top, z ** 0.8), t = e * 0.62 * clamp(z * 1.6, 0.3, 1) + (sd(i + 77) - 0.5) * 0.7; stick(u, v, t, w * (0.17 + 0.15 * sd(i + 9)), i); if (i % 6 === 2) { x.beginPath(); x.ellipse(u + 3 * k, v + 2 * k, 6 * k, 2.4 * k, t, 0, TAU); x.fillStyle = 'rgba(66,50,38,.92)'; x.fill(); } }
    { const g = x.createLinearGradient(a - w * 0.5, W - L, a + w * 0.6, W + 0.3 * s); g.addColorStop(0, 'rgba(12,22,44,0)'); g.addColorStop(1, 'rgba(12,22,44,.4)'); x.fillStyle = g; x.fillRect(a - 2 * w, W - 2 * L, 4 * w, 5 * L); } x.restore();
    pen(x, up, INK, 1.4); /* a few ends stick out of it, so its edge is as rough as the rest */
    for (const [e, z, t, l, i] of [[-0.74, 0.72, -0.62, 0.24, 1], [-0.22, 1.02, -0.2, 0.3, 0], [0.3, 1, 0.26, 0.27, 2], [0.74, 0.7, 0.66, 0.23, 1], [-0.98, 0.04, -0.34, 0.26, 2], [0.98, 0.02, 0.36, 0.22, 0]]) stick(a + e * w, W - L * z, t, l * w, i, 0.92);
    /* the water stands in front of its foot, dimmer with depth */
    { x.beginPath(); x.rect(B[0], W, E[0] - B[0], 2 * s); x.clip(); const g = x.createLinearGradient(0, W, 0, W + 0.8 * s); g.addColorStop(0, 'rgba(42,104,144,.56)'); g.addColorStop(1, 'rgba(28,66,94,.9)'); x.fillStyle = g; x.fillRect(B[0], W, E[0] - B[0], 2 * s); } x.restore();
    for (const [u, l, o] of [[-1.08, 0.2, 0.95], [-0.5, 0.26, 0.75], [0.16, 0.2, 0.6], [0.86, 0.3, 0.85]]) pen(x, [[a + (u - l) * w, W + 0.4], [a + (u + l) * w, W + 0.4]], `rgba(190,229,246,${o})`, 1.3);
  }
  /* a young poplar, thin enough to gnaw through, standing on (a, b), h pixels high. Its crown is a spire, so a ball that clears the tip clears the leaves too. cut: how high the beaver gnaws it, low: where the leaves begin, 0 to 1 */
  function poplar(x, a, b, h, r, cut, low = 0.4) {
    const X = y => a + Math.sin(y / h * 5) * 0.012 * h * (1 - y / h), Yy = y => b - y, w = y => mix(r, 0.6, (y / h) ** 0.8);
    const bite = y => Math.max(0, 1 - Math.abs(y - cut) / (r * 1.7)); /* the side it gnaws is cut in to a wedge */
    { const p = [], q = []; for (let i = 0; i <= 80; i++) { const y = h * i / 80, t = w(y) * (1 + 0.7 * Math.max(0, 1 - y / (0.07 * h)) ** 2); p.push([X(y) - t, Yy(y)]); q.unshift([X(y) + t * (1 - 1.35 * bite(y)), Yy(y)]); } poly(x, [...p, ...q], '#b9b09c', INK, 1.4); x.save(); trace(x, [...p, ...q]); x.closePath(); x.clip(); pen(x, p.slice(2, 60).map(e => [e[0] + 0.9, e[1]]), '#d8d1bf', Math.max(0.8, r * 0.4)); for (const u of [0.1, 0.24, 0.31, 0.38]) if (bite(h * u) <= 0) pen(x, [[X(h * u) - w(h * u) * 0.2, Yy(h * u)], [X(h * u) + w(h * u) * 0.7, Yy(h * u) - 0.4]], '#5f574b', Math.max(0.8, r * 0.36));
      pen(x, [[X(cut) + r * 0.95, Yy(cut + r * 1.8)], [X(cut) - r * 0.3, Yy(cut)], [X(cut) + r * 0.95, Yy(cut - r * 1.8)]], '#efd3a0', r * 0.95); x.restore(); trace(x, [...p, ...q]); x.closePath(); x.strokeStyle = INK; x.lineWidth = 1.2; x.stroke(); }
    /* the leaves: heaps that get smaller up to the tip */
    const heaps = []; for (let i = 0; i < 9; i++) { const v = i / 8, y = mix(low, 0.955, v), z = mix(0.082, 0.02, v ** 1.15); for (const d of i === 8 ? [0] : [-1, 1]) heaps.push([X(h * y) + d * z * h * 0.55, Yy(h * (y + (d > 0 ? 0.018 : 0))), z * h * (0.86 + 0.24 * sd(i * 2 + d))]); } heaps.push([X(h), Yy(h * 0.985), 0.011 * h]);
    x.fillStyle = LEAF; for (const [u, v, q] of heaps) { x.beginPath(); x.ellipse(u, v, q + 1.3, q * 1.12 + 1.3, 0, 0, TAU); x.fill(); } x.fillStyle = '#3d8453'; for (const [u, v, q] of heaps) { x.beginPath(); x.ellipse(u, v, q, q * 1.12, 0, 0, TAU); x.fill(); }
    heaps.forEach(([u, v, q], i) => { x.beginPath(); x.ellipse(u - q * 0.22, v - q * 0.3, q * 0.62, q * 0.6, 0, 0, TAU); x.fillStyle = i % 2 ? '#5fae78' : '#4c9a63'; x.fill(); if (q > 3.4) pen(x, [[u - q * 0.5, v + q * 0.3], [u - q * 0.1, v + q * 0.66, u + q * 0.42, v + q * 0.36]], '#28603d', 1); });
  }
  /* The beaver, facing left, in its own units: feet at (0, 0), 36 high. From back to front: tail, far foot, far arm, body, near leg, head, near arm. o: { mad, nod: pixels its head moves as it gnaws } */
  const T_AT = [-15.4, -17.5]; /* where its teeth and paws meet the trunk */
  const paw = (x, p, m, q, far, w) => { const t = [p, [...m, ...q]]; pen(x, t, INK, 4.6 + 2 * w); pen(x, t, far ? '#74492d' : FUR[0], 4.6); };
  const toes = (x, a, b, w, far) => { poly(x, [[a + 5, b - 2.6], [a - 1, b - 3.6, a - 5, b - 1.6], [a - 6.6, b - 0.2, a - 4.4, b + 0.5], [a - 1, b + 1, a + 4.6, b + 0.7], [a + 7.6, b - 1, a + 5, b - 2.6]], far ? '#432815' : FUR[2], INK, w); for (const u of [-3.2, -0.8]) pen(x, [[a + u, b - 1.5], [a + u - 1.4, b + 0.3]], '#2e1a0c', w * 0.6); };
  function gnawer(x, w, o) {
    const n = o.nod || 0;
    /* the tail comes out of the rump and lies flat on the grass */
    poly(x, [[6, -6], [11, -5.4, 14, -5], [20, -5.8, 25.4, -3.4], [27.6, -1.4, 25, 0.2], [18, 1.6, 12.6, 0.4], [9, 0.2, 5, -0.4]], FUR[2], INK, w); for (const u of [14.5, 17.6, 20.7, 23.6]) { pen(x, [[u - 1.6, -4.4], [u + 0.8, 0]], '#3d2413', w * 0.55); pen(x, [[u + 1, -4.6], [u - 1.4, 0.2]], '#3d2413', w * 0.55); }
    toes(x, -5.4, -0.5, w, 1);
    /* the body is a pear: narrow shoulders, a round belly, a heavy seat on the ground */
    const pear = [[-4, -25], [4, -25.5, 7.4, -19], [12.4, -13, 11.6, -6], [11, -0.6, 5, -0.2], [-5, -0.2], [-10.4, -1.6, -10.4, -8], [-10.4, -14, -8, -18], [-7, -22, -4, -25]]; poly(x, pear, FUR[0], INK, w); x.save(); trace(x, pear); x.closePath(); x.clip(); x.beginPath(); x.ellipse(-8.6, -9, 5, 9.4, 0.06, 0, TAU); x.fillStyle = FUR[1]; x.fill(); pen(x, [[7, -18], [8.8, -15.6, 9.3, -13]], '#a6724c', 1.5); x.restore();
    /* the near leg: a round haunch that sits on a long hind foot */
    x.beginPath(); x.ellipse(2.8, -6.4, 7, 6, -0.2, 0, TAU); x.fillStyle = FUR[0]; x.fill(); pen(x, [[-4, -5.4], [-3.6, -12.6, 3.4, -12.6], [9.4, -12, 9.7, -6]], INK, w * 0.8); toes(x, -2.4, 0, w);
    /* the head, a little lower at the nose */
    x.save(); x.translate(-n * 0.8, n * 0.4);
    { x.beginPath(); x.ellipse(1, -33.4, 2.7, 2.7, 0, 0, TAU); x.fillStyle = FUR[0]; x.fill(); x.strokeStyle = INK; x.lineWidth = w; x.stroke(); x.beginPath(); x.ellipse(0.8, -33.2, 1.3, 1.4, 0, 0, TAU); x.fillStyle = '#d98f80'; x.fill(); }
    poly(x, [[-11.6, -22.6], [-14.6, -24, -13.8, -27.4], [-11.4, -34.6, -4, -34.8], [4.6, -34.6, 5, -27], [4.8, -20.4, -3, -20], [-8, -19.8, -11.6, -22.6]], FUR[0], INK, w);
    if (o.look) poly(x, [[-9.6, -20.4], [-7.2, -20.4], [-7.4, -17], [-9.4, -17]], '#fff3d6', INK, w * 0.6); else poly(x, [[-13.4, -22.6], [-11.4, -21.2], [-13.6, -18.4], [-15, -19.6]], '#fff3d6', INK, w * 0.6); /* its front teeth */
    x.beginPath(); x.ellipse(-9.6, -23.8, 5, 3.5, 0.12, 0, TAU); x.fillStyle = FUR[1]; x.fill(); pen(x, [[-12.8, -21.6], [-10, -20.8, -7, -22.6]], INK, w * 0.6); x.beginPath(); x.ellipse(-13.2, -26.4, 2, 1.6, -0.2, 0, TAU); x.fillStyle = INK; x.fill();
    x.beginPath(); x.ellipse(-6.4, -29, 2.3, 2.7, 0, 0, TAU); x.fillStyle = '#fff'; x.fill(); x.strokeStyle = INK; x.lineWidth = w * 0.6; x.stroke(); x.beginPath(); x.ellipse(-7.1, -28.7, 1.3, 1.6, 0, 0, TAU); x.fillStyle = INK; x.fill(); x.beginPath(); x.ellipse(-7.5, -29.4, 0.5, 0.5, 0, 0, TAU); x.fillStyle = '#fff'; x.fill(); pen(x, o.mad ? [[-9.4, -30.8], [-4.2, -33]] : [[-8.6, -33], [-6.4, -33.6, -4, -32.6]], FUR[2], 1.4);
    x.restore();
  }
  /* a round paw with its fingers round what it holds */
  const grip = (x, a, b, w) => { disc(x, a, b, 2.5, FUR[2], INK, w * 0.8); for (const d of [-1.2, 0.1, 1.4]) pen(x, [[a - 1.9, b + d], [a + 0.6, b + d]], '#2e1a0c', w * 0.45); };
  function beaver(x, a, b, h, o = {}) {
    const q = o.shore, G = q.land(q.r + 0.2) + 0.5, tall = h - (b - G), tip = b - h, m0 = q.r + 0.2; let k = o.k || tall / 110;
    /* when the picture zooms out it gets smaller too: its tail ends before the hole, and its head stays under two thirds of the tree */
    const wide = k => 43.4 * k + Math.max(1.7, 2.5 * k) * 0.4, high = k => 36 * k + G - q.land(m0 + 14 * k / q.s); while (k > 0.12 && (wide(k) > (o.room ?? 1e9) || high(k) > 0.66 * (G - tip))) k *= 0.99;
    const w = 1.4 / Math.max(k, 0.45), r = Math.max(k < 0.5 ? 1.3 : 1.7, 2.5 * k), bx = a + r * 0.4 - T_AT[0] * k, on = u => q.land(m0 + (bx + u * k - a) / q.s), slope = (on(24) - on(-4)) / (28 * k), foot = Math.atan((q.land(m0 + 0.3) - q.land(m0 - 0.1)) / (0.4 * q.s)), feet = on(-1) + slope * k + 0.6; /* it sits where the ground is, and leans no more than the grass from its feet to its tail */ x.save(); x.lineCap = x.lineJoin = 'round'; lodge(x, q, mix(q.B[0], q.E[0], 0.6), (q.E[0] - q.B[0]) * 0.33, 0.95 * q.s);
    /* worn earth and chips round the foot of the tree */
    { const at = u => [a + u, q.land(m0 + u / q.s)]; for (const [u, l, c] of [[6, 13, '#4a3828'], [1, 7, '#5a4532']]) { const e = at(u * k); x.beginPath(); x.ellipse(e[0], e[1] + 0.8, l * k, 2.3 * k, foot, 0, TAU); x.fillStyle = c; x.fill(); } }
    const S = f => { x.save(); x.translate(bx, feet); x.transform(k, slope * k, 0, k, 0, 0); f(); x.restore(); }, Yp = v => feet + v * k + slope * k * T_AT[0], cut = G - Yp(T_AT[1] - 2.4), nod = o.ball ? 0 : o.nod || 0;
    /* the far arm: round the back of the trunk, or up behind its shoulder with your ball. Then the tree, the beaver, and the near paw round the front of the trunk */
    if (o.ball) S(() => { const u = o.up ?? 1, z = (o.swing || 0) * u, p = [mix(5, 11, u) + 1.6 * z, mix(-15, -31, u) - Math.abs(z) * 0.6]; paw(x, [0, -19], [mix(6, 9, u), mix(-17, -21, u)], p, 1, w); disc(x, p[0] + 0.4, p[1] - 3.6, Math.max(2.7 / k, 2.9), '#fff', INK, w * 0.7); grip(x, p[0], p[1], w); });
    else S(() => paw(x, [-5, -19], [-9, -15], [T_AT[0] - 1.4, T_AT[1] + 4], 1, w));
    poplar(x, a, G, G - tip, r, cut, Math.max(0.4, (cut + 17 * k) / (G - tip)));
    if (!o.ball) S(() => { for (const d of [0, 1.7]) pen(x, [[T_AT[0] - r / k - 1.1, T_AT[1] + 3.2 + d], [T_AT[0] - r / k + 0.9, T_AT[1] + 3.2 + d]], FUR[2], 1.5); });
    S(() => { gnawer(x, w, { mad: o.mad, nod, look: o.ball }); const p = [T_AT[0] + 0.6, T_AT[1] + 7.4]; paw(x, [-1, -17], [-4, -8.6], p, 0, w); grip(x, ...p, w); });
    /* chips on the grass, in front of it all */
    for (const [u, v, t] of [[-6, 0.6, 0.4], [-2.4, 1.8, -0.5], [2.6, 2.2, 0.2], [6.4, 1.6, 0.9], [-9.4, 1.4, -0.2]]) { x.save(); x.translate(a + u * k, q.land(m0 + u * k / q.s) + v * k); x.rotate(t); x.fillStyle = INK; x.fillRect(-1.9 * k - 0.5, -0.9 * k - 0.5, 3.8 * k + 1, 1.8 * k + 1); x.fillStyle = '#e9c98f'; x.fillRect(-1.9 * k, -0.9 * k, 3.8 * k, 1.8 * k); x.restore(); }
    x.restore();
  }
  /* the same beaver from the front, for standing in a burrow (Ends.golf.fetch): feet at (0, 4). look: -1 to 1 */
  function beaverFront(x, k, look) {
    const w = 1.6 / k, g = look * 2;
    poly(x, [[-12, 14], [-13, -2, -8, -13], [-5, -17.6, 0, -17.6], [5, -17.6, 8, -13], [13, -2, 12, 14]], FUR[0], INK, w); poly(x, [[-6.6, 14], [-7.6, -2, -4, -11], [0, -14, 4, -11], [7.6, -2, 6.6, 14]], FUR[1]);
    for (const s of [-1, 1]) { disc(x, s * 8, -28, 2.7, FUR[0], INK, w); disc(x, s * 8, -27.8, 1.3, '#d98f80', null); }
    poly(x, [[-10.6, -19.6], [-10.6, -31, 0, -31.2], [10.6, -31, 10.6, -19.6], [10, -12.4, 0, -12.2], [-10, -12.4, -10.6, -19.6]], FUR[0], INK, w); poly(x, [[g - 1.9, -15.6], [g + 1.9, -15.6], [g + 1.7, -10.8], [g - 1.7, -10.8]], '#fff3d6', INK, w * 0.7); pen(x, [[g, -15], [g, -11.2]], '#b9a884', 0.6);
    for (const s of [-1, 1]) { x.beginPath(); x.ellipse(g + s * 3.2, -17.6, 4, 3.4, 0, 0, TAU); x.fillStyle = FUR[1]; x.fill(); } pen(x, [[g - 4.4, -16], [g - 1.6, -14.4, g, -16.4], [g + 1.6, -14.4, g + 4.4, -16]], INK, 0.9); x.beginPath(); x.ellipse(g, -20.4, 2.5, 1.7, 0, 0, TAU); x.fillStyle = INK; x.fill();
    for (const s of [-1, 1]) { x.beginPath(); x.ellipse(g + s * 4.2, -24.6, 2.3, 2.7, 0, 0, TAU); x.fillStyle = '#fff'; x.fill(); x.strokeStyle = INK; x.lineWidth = w * 0.7; x.stroke(); disc(x, g + s * 4.2 + look, -24.3, 1.3, INK, null); disc(x, g + s * 4.2 + look - 0.4, -24.9, 0.45, '#fff', null); pen(x, [[g + s * 6.4, -28], [g + s * 2.4, -28.4]], FUR[2], 1.3); }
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
    { const k = h * 0.0125; x.save(); x.translate(...P(-1.24, 0.22)); x.scale(k, k); Ends.golf.gopher(x, k, o.look ?? 0.9, o.wow ? -0.6 : 0); x.restore(); }
    /* the steering column and the wheel, seen nearly edge on, and a paw on it */
    bar([[-0.95, 0.2], [-1.03, 0.4]], '#59647a', 0.022 * h); bar([[-1.07, 0.36], [-0.985, 0.47]], '#39424f', 0.026 * h); L([[-1.15, 0.345], [-1.1, 0.3, -1.045, 0.4]], INK, 0.055 * h + 2.6); L([[-1.15, 0.345], [-1.1, 0.3, -1.045, 0.4]], '#b5773f', 0.055 * h); disc(x, ...P(-1.045, 0.405), 0.036 * h, '#8a5529', INK, 1.3);
    /* the body: a cream shell with a stripe, a dashboard, and the flat deck with a toe board */
    Q([[-1.8, 0.02], [-1.8, 0.1], [-1.72, 0.16, -1.6, 0.16], [-1.02, 0.16], [-0.99, 0.25], [-0.9, 0.28, -0.85, 0.2], [-0.82, 0.0], [0.24, 0.0], [0.24, -0.06], [-0.2, -0.075], [-1.76, -0.075]], BODY, 1.8); L([[-1.77, 0.045], [-0.87, 0.045]], RED, Math.max(1.6, 0.026 * h)); L([[-1.76, -0.045], [0.21, -0.035]], LOW, Math.max(1.6, 0.03 * h));
    L([[-0.8, 0.0], [0.22, 0.0]], '#3c8a55', Math.max(2, 0.03 * h)); L([[-0.78, 0.008], [0.21, 0.008]], '#7ccf90', 1.1); disc(x, ...P(0.225, -0.03), 0.026 * h, '#ffe09a', INK, 1.1);
    for (const u of [-1.42, -0.06]) { const cx = u * h, cy = drop - r * h; disc(x, cx, cy, r * h, '#1c232e', INK, 1.5); disc(x, cx, cy, r * h * 0.56, '#dfe6f0', INK, 1); for (let i = 0; i < 4; i++) { const t = (o.roll || 0) / (r * h) + i * TAU / 4; line(x, [[cx, cy], [cx + r * h * 0.5 * Math.cos(t), cy + r * h * 0.5 * Math.sin(t)]], '#59647a', 1.4); } disc(x, cx, cy, r * h * 0.14, '#59647a', null); }
    if (o.lamp != null) { if (o.lamp) disc(x, ...P(-1.79, 0.06), 0.1 * h, 'rgba(255,240,190,.3)', null); disc(x, ...P(-1.79, 0.06), 0.032 * h, o.lamp ? '#fff3c4' : '#b9a56a', INK, 1.1); } /* the reversing lamp */
    bar([[-0.87, 0.2], [-0.84, 0.93]], BODY, 0.024 * h); bar([[-1.66, 0.14], [-1.63, 0.93]], BODY, 0.024 * h); Q([[-1.76, 0.92], [-1.74, 1.0, -1.6, 1.0], [-0.86, 1.0], [-0.74, 0.99, -0.73, 0.92]], '#2fa7a0', 1.8); L([[-1.72, 0.935], [-0.76, 0.935]], '#1f7f79', 1.8);
    if (o.honk) for (const r of [0.1, 0.17, 0.24]) { x.strokeStyle = `rgba(255,224,154,${o.honk * (1.1 - 3 * r)})`; x.lineWidth = 2; x.beginPath(); x.arc(...P(-0.78, 0.42), r * h, -0.7, 0.5); x.stroke(); }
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
  /* A mountain goat, facing left with its face turned to us. From back to front: the far legs and the tail, the near legs, the shaggy coat over all four, the ears and horns, the head, the beard */
  const COAT = ['#f5f1e7', '#d9d2c4', '#aeaaa6'];
  function goat(x, a, b, k, o = {}) {
    const e = 1.5 / k, t = o.t || 0, leap = o.leap || 0, perch = o.perch || 0, every = (n, off) => (t + off) % n;
    /* now and then: a blink, an ear flick, and a short spell of chewing */
    const shut = t && every(4.3, 1) < 0.14, flick = t && every(6.1, 3) < 0.5 ? Math.sin(every(6.1, 3) * TAU * 4) * 0.28 : 0, c = t ? every(7.4, 4) : 9, chew = c < 2.4 ? Math.sin(c * TAU / 0.6) : 0;
    x.save(); x.translate(a, b); x.scale(k, k * (o.sq || 1)); x.lineCap = x.lineJoin = 'round';
    /* a leg from the hip at i to a hoof at f, h above the ground: it reaches out in a leap, and all four gather when it stands on something small */
    const leg = (i, f, h, col, out) => { f = mix(f, i * 0.12 + f * 0.3, perch) + out * 9 * leap; h += 5 * leap; pen(x, [[i, -20], [mix(i, f, 0.5) + 1, -11 - h, f, -4.5 - h]], INK, 5.2 + 2 * e); pen(x, [[i, -20], [mix(i, f, 0.5) + 1, -11 - h, f, -4.5 - h]], col, 5.2); poly(x, [[f - 3, -5.4 - h], [f + 2.8, -5.4 - h], [f + 3.6, -h], [f - 4.2, -h]], '#4a3b38', INK, e * 0.9); };
    leg(-5, -4, 1.4, COAT[2], -0.7); leg(13, 11.5, 1.4, COAT[2], 0.7);
    poly(x, [[21, -37], [25, -44, 31, -42], [29.5, -39.5], [32, -36.5], [28, -36], [27, -32.5], [21, -31]], COAT[0], INK, e);
    leg(-11, -12, 0, COAT[1], -1.2); leg(18, 19, 0, COAT[1], 1.2);
    /* the coat: a hump over the shoulders, and tufts down the chest, along the hem, longest over the legs, and at the back */
    const coat = [[-17, -38], [-12, -48, -3, -47], [4, -46, 9, -41.5], [19, -43.5, 24.5, -35], [25.5, -32, 25.8, -28], [28.4, -23.5], [25.4, -23.5], [26.8, -17.5], [24, -18], [22.5, -10.5], [18.5, -14.5], [15, -9.5], [11.5, -16.5], [7.5, -14], [4, -18.5], [0, -14.5], [-3.5, -18], [-7, -10], [-10.5, -14], [-15, -9], [-17, -15.5], [-20.5, -13.5], [-20, -19], [-24.5, -19.5], [-21.8, -24.5], [-25.5, -26.5], [-21.5, -30]];
    poly(x, coat, COAT[0], INK, e); x.save(); trace(x, coat); x.closePath(); x.clip();
    poly(x, [[30, -40], [21, -35, 20, -25], [16.5, -28], [13, -20], [9.5, -25], [4.5, -20.5], [0.5, -24.5], [-4, -18], [-8, -22.5], [-12.5, -16], [-16, -20], [-18, -17], [-26, -17], [-26, 0], [32, 0]], COAT[1]); x.restore();
    trace(x, coat); x.closePath(); x.strokeStyle = INK; x.lineWidth = e; x.stroke();
    for (const q of [[[0, -40], [-0.4, -35.5, -3.4, -33]], [[8.5, -37.5], [8.5, -33, 5.6, -30.5]], [[16.5, -36.5], [16.5, -32, 14, -29.5]]]) pen(x, q, '#c3bbad', Math.max(1.5, e * 0.8));
    /* the head */
    x.translate(-19, -47); x.rotate(-0.05 + 0.02 * chew);
    for (const s of [-1, 1]) { x.save(); x.translate(s * 6, -3.5); x.rotate(s * (0.28 + (s > 0 ? flick : 0))); poly(x, [[0, -2.6], [s * 6, -5, s * 11.5, -0.5], [s * 6.5, 3.4, 0, 2.6]], COAT[1], INK, e); poly(x, [[s * 2.5, -0.8], [s * 6, -2.2, s * 8.8, -0.2], [s * 6, 1.4, s * 2.5, 1.2]], '#e3a9a0'); x.restore(); }
    /* the horns curve up, out and back, with rings around them */
    for (const s of [-1, 1]) { poly(x, [[s * 1, -7], [s * 0.6, -18, s * 6, -23], [s * 9, -26, s * 13.6, -25.4], [s * 10.6, -22.4, s * 9.8, -17.6], [s * 9, -11.5, s * 6.6, -6]], '#c89f6c', INK, e); for (const [p, q, r, u] of [[2.1, -12.4, 7.8, -10.6], [3.6, -17.8, 8.8, -15.2], [7, -22, 9.8, -19.4]]) pen(x, [[s * p, q], [s * r, u]], '#86623e', Math.max(1.2, e * 0.6)); }
    /* the beard hangs behind the chin */
    poly(x, [[-4.8, 9], [-6.4, 16, -3.8, 20.5], [-2, 18.5], [chew * 0.9 - 0.6, 27], [2.2, 18.5], [4.2, 21], [6.4, 15, 4.8, 9]], COAT[1], INK, e);
    poly(x, [[-8, -5], [-7.5, -9.5, 0, -9.5], [7.5, -9.5, 8, -5], [8.2, 1, 5.6, 6], [6, 13.5, 0, 13.5], [-6, 13.5, -5.6, 6], [-8.2, 1, -8, -5]], COAT[0], INK, e);
    /* the muzzle, which goes from side to side as it chews */
    x.save(); x.translate(chew * 0.9, 0); x.beginPath(); x.ellipse(0, 8.7, 4.6, 3.8, 0, 0, TAU); x.fillStyle = '#ecc9b8'; x.fill(); poly(x, [[-3, 5.4], [0, 4.4, 3, 5.4], [2.2, 8.2, 0, 8.6], [-2.2, 8.2, -3, 5.4]], '#4a3438'); pen(x, o.glad ? [[-3.2, 9.8], [0, 13, 3.2, 9.8]] : [[-2.6, 11], [0, 10 + chew * 0.6, 2.6, 11]], INK, Math.max(1.1, e * 0.65)); x.restore();
    for (const s of [-1, 1]) { const i = s * 4.2; if (o.glad || shut) pen(x, [[i - 2.2, -0.3], [i, o.glad ? -3.8 : 0.8, i + 2.2, -0.3]], INK, Math.max(1.3, e * 0.8)); else { x.beginPath(); x.ellipse(i, -1.2, 3.1, 3.4, 0, 0, TAU); x.fillStyle = '#ffe08a'; x.fill(); x.strokeStyle = INK; x.lineWidth = Math.max(0.9, e * 0.42); x.stroke(); x.beginPath(); x.ellipse(i + 0.3, -1, 1.9, 1.25, 0, 0, TAU); x.fillStyle = INK; x.fill(); } }
    /* the forelock falls over the roots of the horns */
    poly(x, [[-4.6, -8.5], [-2, -13, 2, -12], [5, -11.5, 4.8, -8.5], [2.6, -7.5], [1.4, -4.2], [-0.6, -7], [-2.6, -5]], COAT[0], INK, e * 0.8);
    x.restore();
  }
  /* end of the goat */


  /* ---------- a field day: a hammer to throw, the rings it is aimed at, the stands with people in them, and popcorn. These use the pens of walker.js: load it too */
  const EDGE = '#14202e', kernel = (x, a, b, r, i = 0) => { x.save(); x.translate(a, b); x.rotate(i * 1.7); x.beginPath(); for (const [p, q, s] of [[-0.5, 0.1, 0.62], [0.42, 0.28, 0.6], [0.05, -0.46, 0.66], [0.55, -0.32, 0.42]]) { x.moveTo((p + s) * r, q * r); x.arc(p * r, q * r, s * r, 0, TAU); } x.strokeStyle = EDGE; x.lineWidth = Math.max(1, r * 0.34); x.lineJoin = 'round'; x.stroke(); x.fillStyle = '#fff3cf'; x.fill(); x.beginPath(); x.arc(0.06 * r, 0.02 * r, 0.3 * r, 0, TAU); x.fillStyle = '#f0b94a'; x.fill(); x.restore(); };
  /* the ball at p, the hands at h: a steel ball on a wire with a handle. r: the ball's radius in pixels, o.torn: the wire has snapped, and only the piece at the ball is left, o.path: a slack wire, as points from the ball to the hands, o.only: 'handle' or 'ball' (with its wire), to draw them at two depths, so that his fingers close over the handle */
  function hammer(x, p, h, r, o = {}) {
    const e = clamp(r * 0.16, 1.1, 2.4), L = Math.hypot(h[0] - p[0], h[1] - p[1]) || 1, u = [(h[0] - p[0]) / L, (h[1] - p[1]) / L], n = [-u[1], u[0]], at = (q, s) => [p[0] + u[0] * q + n[0] * s, p[1] + u[1] * q + n[1] * s], g = Math.min(r * 1.1, L * 0.3), w = clamp(r * 0.2, 1.4, 3.4), end = L - (o.torn ? 0 : g), bar = q => { if (o.only !== 'ball') for (const [c, z] of [[EDGE, w * 1.5 + 1.8], ['#e0493f', w * 1.5]]) { trace(x, q); x.closePath(); x.strokeStyle = c; x.lineWidth = z; x.lineJoin = 'round'; x.stroke(); } }, rope = o.only !== 'handle';
    if (o.path) { const l = o.path, a = l[l.length - 1], b = l[l.length - 3], m = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, d = [(a[0] - b[0]) / m, (a[1] - b[1]) / m], g = r * 1.1, j = [a[0] - d[0] * g, a[1] - d[1] * g], q = [j, [a[0] - d[1] * g * 0.6, a[1] + d[0] * g * 0.6], [a[0] + d[1] * g * 0.6, a[1] - d[0] * g * 0.6]], wire = [...l.filter(p => Math.hypot(p[0] - a[0], p[1] - a[1]) > g), j]; if (rope) for (const [c, z] of [[EDGE, w + 1.6], ['#d6dee8', w]]) pen(x, wire, c, z); bar(q); }
    else if (L > r * 1.2) { if (rope) for (const [c, z] of [[EDGE, w + 1.6], ['#d6dee8', w]]) { x.strokeStyle = c; x.lineWidth = z; x.lineCap = 'round'; x.beginPath(); x.moveTo(...at(r * 0.8, 0)); if (o.slack) x.quadraticCurveTo(...at(end * 0.5, o.slack), ...at(end, 0)); else x.lineTo(...at(end, 0)); x.stroke(); }
      if (o.torn) for (const s of [-1, 1]) pen(x, [at(end, 0), at(end + r * 0.35, s * r * 0.3)], EDGE, 1.3); else bar([at(end, 0), at(L, g * 0.6), at(L, -g * 0.6)]); }
    if (!rope) return;
    disc(x, ...p, r, '#8d9aab', EDGE, e); x.beginPath(); x.arc(...p, r * 0.62, -2.7, -1.3); x.strokeStyle = 'rgba(255,255,255,.75)'; x.lineWidth = Math.max(1, r * 0.2); x.lineCap = 'round'; x.stroke();
  }
  /* ---------- short grass, and a round slab that lies in it. Paint these once, on a sheet: thousands of blades in a few strokes */
  const LAWN = { day: { a: '#93c47f', b: '#87b974', t: ['#76a765', '#80b16d', '#a3d08e', '#aed99a'], soil: '118,104,70', stone: ['#d3d4cf', '#bfc1bb', '#e2e3df'] }, calm: { a: '#547f5c', b: '#4d7756', t: ['#436b4c', '#497252', '#5f8c67', '#668f6c'], soil: '70,74,54', stone: ['#b1bab5', '#9da8a2', '#bfc7c2'] } };
  const spot = (c, a, b, r, col) => disc(c, a, b, r, col, null), dice = s => () => (s = (s * 16807) % 2147483647) / 2147483647, strokes = (c, l, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); for (const [a, b, p, q, d, e] of l) { c.moveTo(a, b); c.quadraticCurveTo(p, q, d, e); } c.stroke(); };
  /* a mown lawn from above, m pixels to a metre. The mower went up and down, so the blades lean the other way in every second stripe. o: { ox: the middle of a stripe, wide: a stripe in metres, calm: the quiet colours of a simulation, flowers: how many } */
  function lawn(c, W, H, m, o = {}) {
    const p = LAWN[o.calm ? 'calm' : 'day'], R = dice(o.seed || 11), w = (o.wide || 1.25) * m, ox = o.ox || 0, side = a => Math.abs(Math.floor((a - ox) / w + 0.5)) % 2, L = [[], [], [], []]; c.fillStyle = p.a; c.fillRect(0, 0, W, H);
    c.fillStyle = p.b; for (let i = -Math.ceil(ox / w) - 1; i * w + ox < W + w; i++) if (i % 2) c.fillRect(ox + (i - 0.5) * w, 0, w, H);
    /* patches that grow a little thicker or thinner */ for (let i = 0; i < W * H / 9000; i++) { const a = R() * W, b = R() * H, r = (0.35 + 0.6 * R()) * m, g = c.createRadialGradient(a, b, 0, a, b, r), k = i % 2 ? '58,98,60' : '214,232,150'; g.addColorStop(0, `rgba(${k},${o.calm ? 0.09 : 0.13})`); g.addColorStop(1, `rgba(${k},0)`); c.fillStyle = g; c.fillRect(a - r, b - r, 2 * r, 2 * r); }
    for (let i = 0; i < W * H / 26; i++) { const a = R() * W, b = R() * H, s = side(a), l = (0.055 + 0.06 * R()) * m, q = (R() - 0.5) * 1.1, d = s ? 1 : -1, t = R() < 0.66 ? (s ? 0 : 2) + (i & 1) : (s ? 2 : 0) + (i & 1); L[t].push([a, b, a + q * l * 0.3, b + d * l * 0.6, a + q * l, b + d * l]); }
    L.forEach((l, i) => strokes(c, l, p.t[i], Math.max(0.7, 0.013 * m)));
    for (let i = 0; i < (o.flowers || 0); i++) { const a = R() * W, b = R() * H, r = Math.max(1, 0.024 * m), y = i % 4 === 3; for (let j = 0; j < 5; j++) spot(c, a + r * 1.25 * Math.cos(j * 1.257 + i), b + r * 1.25 * Math.sin(j * 1.257 + i), r * 0.86, y ? '#ffe27a' : '#fbfcf6'); spot(c, a, b, r * 0.8, '#f3b83c'); }
  }
  /* the grass of a field from the side, from the height y0 (far) down to y1 (near): blades stand up, and are larger the nearer they are. m: pixels to a metre near us */
  function field(c, W, y0, y1, m, o = {}) {
    const p = LAWN.day, R = dice(o.seed || 23), h = y1 - y0, N = 14; for (let j = 0; j < N; j++) { const u0 = (j / N) ** 1.6, u1 = ((j + 1) / N) ** 1.6, u = (u0 + u1) / 2, l0 = m * 0.085 * (0.22 + 0.78 * u), L = [[], [], [], []], n = W * h * (u1 - u0) / (l0 * l0 * 0.55 + 7), up = j % 2 ? 1 : 0;
      for (let i = 0; i < n; i++) { const a = R() * W, b = y0 + h * (u0 + (u1 - u0) * R()) + 1, l = l0 * (0.6 + 0.8 * R()), q = (R() - 0.5) * 0.9; L[(R() < 0.62 ? 2 * up : 2 - 2 * up) + (i & 1)].push([a, b, a + q * l * 0.2, b - l * 0.6, a + q * l, b - l]); } L.forEach((l, i) => { c.save(); c.globalAlpha = 0.4 + 0.45 * u; strokes(c, l, p.t[i], Math.max(0.7, l0 * 0.17)); c.restore(); }); }
    for (let i = 0; i < (o.flowers || 0); i++) { const u = 0.12 + 0.86 * R(), a = R() * W, b = y0 + h * u, r = m * 0.024 * (0.35 + 0.65 * u); for (const q of [-1.1, 0, 1.1]) spot(c, a + q * r, b - r * (q ? 0.3 : 0.9), r * 0.85, i % 4 === 3 ? '#ffe27a' : '#fbfcf6'); spot(c, a, b - r * 0.2, r * 0.75, '#f3b83c'); }
  }
  /* rings painted on such grass: the blades still show through the paint */
  function painted(c, a, b, r, m, flat = 1) {
    const R = dice(31), side = flat < 0.6, L = [[], [], []]; [[1, '#e5484d'], [0.76, '#fff'], [0.52, '#e5484d'], [0.29, '#ffd60a']].forEach(([q, k], i) => { c.beginPath(); c.ellipse(a, b, r * q, r * q * flat, 0, 0, TAU); c.fillStyle = k; c.fill(); if (!i || i === 3) { c.strokeStyle = i ? 'rgba(20,32,46,.45)' : 'rgba(120,30,34,.7)'; c.lineWidth = i ? 1 : Math.max(1, 0.014 * m); c.stroke(); } }); c.save(); c.beginPath(); c.ellipse(a, b, r * 1.02, r * 1.02 * flat, 0, 0, TAU); c.clip(); for (let i = 0; i < r * r * flat / (side ? 2.6 : 5); i++) { const q = R() * TAU, d = Math.sqrt(R()) * r * 1.03, u = a + d * Math.cos(q), v = b + d * Math.sin(q) * flat, l = (side ? 0.05 : 0.09) * m * (0.6 + 0.7 * R()), w = (R() - 0.5) * 1.1; L[i % 3].push([u, v, u + w * l * 0.3, v - l * 0.6, u + w * l, v - l]); } ['rgba(60,40,30,.2)', 'rgba(255,255,255,.24)', 'rgba(70,110,60,.3)'].forEach((k, i) => strokes(c, L[i], k, Math.max(0.7, 0.013 * m))); c.restore();
    /* and grow over the edge of it */ const E = [[], []]; for (let i = 0; i < 7 * r * (side ? 0.8 : 0.5); i++) { const q = R() * TAU, l = (side ? 0.05 : 0.08) * m * (0.6 + 0.8 * R()), w = (R() - 0.5) * 1.2, u = a + r * 1.01 * Math.cos(q), v = b + r * 1.01 * Math.sin(q) * flat, e = side ? [u + w * l, v - l + 2] : [u - l * Math.cos(q + w), v - l * Math.sin(q + w)]; E[i & 1].push([u, v, (u + e[0]) / 2, (v + e[1]) / 2, ...e]); } E.forEach((l, i) => strokes(c, l, LAWN.day.t[i], Math.max(0.7, 0.013 * m)));
  }
  /* a round slab of concrete in the grass: (a, b) its middle, r its radius in metres, flat: 1 from above, about 0.2 from the side. Worn soil round it, and blades that grow over its edge. o: { rim: a white line near the edge, calm } */
  function slab(c, a, b, r, m, flat = 1, o = {}) {
    const p = LAWN[o.calm ? 'calm' : 'day'], R = dice(o.seed || 7), side = flat < 0.6, k = r * m, at = (q, d) => [a + d * m * Math.cos(q), b + d * m * Math.sin(q) * flat], oval = d => { c.beginPath(); c.ellipse(a, b, d * m, d * m * flat, 0, 0, TAU); }, wob = q => 0.5 * Math.sin(q * 3 + 1) + 0.3 * Math.sin(q * 7 + 2) + 0.2 * Math.sin(q * 13);
    /* trodden soil, thicker in some places */ for (let j = 0; j < 12; j++) { const d = 0.34 * (1 - j / 12) ** 1.4, v = 0.035 + 0.006 * j; c.beginPath(); for (let i = 0; i <= 90; i++) { const q = i / 90 * TAU, z = at(q, r + d * (1 + 0.55 * wob(q))); i ? c.lineTo(...z) : c.moveTo(...z); } c.fillStyle = `rgba(${p.soil},${v})`; c.fill(); }
    /* one ring of blades. grow: how far they reach over the edge, in metres */ const ring = (n, from, to, size, near, dark) => { const L = [[], [], [], []]; for (let i = 0; i < n; i++) { const q = R() * TAU, s = Math.sin(q); if (side && (near ? s < -0.12 : s > 0.12) || R() > 0.72 + 0.5 * wob(q * 2 + from * 40)) continue; const z = at(q, r + mix(from, to, R())), l = size * (0.55 + 0.75 * R()) * m, w = (R() - 0.5) * 1.3, e = side ? [z[0] + w * l * 0.7, z[1] - l] : [z[0] + l * Math.cos(q + Math.PI + w), z[1] + l * Math.sin(q + Math.PI + w)]; L[R() < dark ? i & 1 : 2 + (i & 1)].push([z[0], z[1], (z[0] + e[0]) / 2 + (side ? 0 : w * l * 0.2), (z[1] + e[1]) / 2 - (side ? l * 0.1 : 0), ...e]); } L.forEach((l, i) => strokes(c, l, p.t[i], Math.max(0.8, (side ? 0.017 : 0.015) * m))); };
    const n = Math.round(330 * r); if (side) ring(n * 2, 0.0, 0.1, 0.085, false, 0.6);
    /* the slab: its side toward us, the top, and what weather and shoes did to it */
    if (side) { c.beginPath(); c.ellipse(a, b + 0.045 * m, k, k * flat, 0, 0, TAU); c.fillStyle = '#8f938c'; c.fill(); } oval(r); c.fillStyle = p.stone[0]; c.fill(); c.save(); oval(r); c.clip();
    for (let i = 0; i < 26; i++) { const [u, v] = at(R() * TAU, Math.sqrt(R()) * r), d = (0.14 + 0.3 * R()) * m; c.save(); c.translate(u, v); c.scale(1, flat); const g = c.createRadialGradient(0, 0, 0, 0, 0, d), h = i % 3 ? '120,124,112' : '255,255,250'; g.addColorStop(0, `rgba(${h},.13)`); g.addColorStop(1, `rgba(${h},0)`); c.fillStyle = g; c.fillRect(-d, -d, 2 * d, 2 * d); c.restore(); }
    for (let i = 0; i < 150 * r; i++) { const z = at(R() * TAU, Math.sqrt(R()) * r); c.beginPath(); c.ellipse(...z, (0.006 + 0.007 * R()) * m, (0.006 + 0.007 * R()) * m * Math.max(flat, 0.5), 0, 0, TAU); c.fillStyle = p.stone[i % 3 ? 1 : 2]; c.fill(); }
    /* marks of shoes that turned in the middle */ for (let i = 0; i < 13; i++) { const d = (0.12 + 0.3 * R()) * m, q = R() * TAU; c.beginPath(); c.ellipse(a, b, d, d * flat, 0, q, q + 0.4 + 0.9 * R()); c.strokeStyle = 'rgba(92,94,90,.16)'; c.lineWidth = 0.022 * m * (0.6 + 0.8 * R()); c.stroke(); }
    /* moss and shade at the edge */ for (const [w, v] of [[0.2, 0.09], [0.11, 0.13], [0.05, 0.2]]) { oval(r); c.strokeStyle = `rgba(${o.calm ? '58,84,60' : '96,122,70'},${v})`; c.lineWidth = w * 2 * m * (side ? 0.5 : 1); c.stroke(); }
    if (o.rim) { if (side) { c.beginPath(); c.ellipse(a, b, (r - 0.13) * m, (r - 0.13) * m * flat, 0, Math.PI - 0.3, TAU + 0.3); } else oval(r - 0.13); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 0.04 * m * (side ? 0.6 : 1); c.stroke(); for (let i = 0; i < 60; i++) { const z = at(side ? Math.PI * (1 + R()) : R() * TAU, r - 0.13); spot(c, ...z, 0.012 * m * R(), p.stone[1]); } } c.restore();
    oval(r); c.strokeStyle = o.calm ? 'rgba(34,50,40,.75)' : 'rgba(56,74,44,.75)'; c.lineWidth = Math.max(1, 0.016 * m); c.stroke();
    /* blades over the edge, in tufts, and a few cut ones that lie on the slab */ if (side) { ring(n * 2.8, 0.05, 0.15, 0.095, true, 0.7); ring(n, 0.09, 0.2, 0.115, true, 0.5); } else { ring(n * 2.6, 0.02, 0.14, 0.1, true, 0.9); ring(n * 1.9, -0.005, 0.07, 0.09, true, 0.62); }
    for (let i = 0; i < 15; i++) { const q = R() * TAU, z = at(q, r - 0.06 - 0.3 * R() ** 2), t = R() * TAU, l = 0.03 * m; strokes(c, [[z[0], z[1], z[0] + l * 0.5 * Math.cos(t), z[1] + l * 0.6 * Math.sin(t) * flat, z[0] + l * Math.cos(t), z[1] + l * Math.sin(t) * flat]], p.t[i & 1], Math.max(0.7, 0.012 * m)); }
  }
  /* rings painted on the grass, r pixels in radius, flat times as high as wide: 1 from above, about 0.2 from the side */
  function rings(x, a, b, r, flat = 1, col = '#e5484d') { [[1, col], [0.76, '#fff'], [0.52, col], [0.29, '#ffd60a']].forEach(([q, c], i) => { x.beginPath(); x.ellipse(a, b, r * q, r * q * flat, 0, 0, TAU); x.fillStyle = c; x.fill(); if (!i || i === 3) { x.strokeStyle = i ? 'rgba(20,32,46,.55)' : EDGE; x.lineWidth = i ? 1 : 1.6; x.stroke(); } }); }
  /* a flat cart with rings painted on it, r pixels in radius, from above, towed by a goose. (a, b): the middle of the rings, dir: 1 it goes to the right, -1 to the left, walk: how far it has gone, in its own radii */
  function towed(x, a, b, r, dir, walk, o = {}) {
    const e = clamp(r * 0.05, 1, 2.2); x.save(); x.translate(a, b); x.scale(dir, 1); x.fillStyle = 'rgba(14,30,24,.28)'; x.fillRect(-r * 0.98, -r * 0.92, r * 2.12, r * 2.08);
    for (const s of [-1, 1]) for (const q of [-0.62, 0.62]) { x.fillStyle = '#2a2f3a'; x.strokeStyle = EDGE; x.lineWidth = e; x.fillRect((q - 0.2) * r, (s > 0 ? 0.92 : -1.12) * r, 0.4 * r, 0.2 * r); const t = ((walk * 1.6) % 1 + 1) % 1; x.fillStyle = '#6d7789'; x.fillRect((q - 0.2 + 0.4 * t) * r, (s > 0 ? 0.92 : -1.12) * r, 0.05 * r, 0.2 * r); x.strokeRect((q - 0.2) * r, (s > 0 ? 0.92 : -1.12) * r, 0.4 * r, 0.2 * r); }
    for (let i = 0; i < 5; i++) { x.fillStyle = i % 2 ? '#b98452' : '#c69260'; x.fillRect(-r, (-1 + i * 0.4) * r, 2 * r, 0.4 * r); } x.strokeStyle = EDGE; x.lineWidth = e; x.strokeRect(-r, -r, 2 * r, 2 * r); rings(x, 0, 0, r * 0.94);
    /* the rope, and the goose from above in its harness */ const g = 2.75 * r, k = r * 0.95, sw = Math.sin(walk * 7) * 0.07; for (const s of [-1, 1]) { pen(x, [[r, s * 0.34 * r], [g - 0.5 * k, s * 0.3 * k]], EDGE, e * 2.4); pen(x, [[r, s * 0.34 * r], [g - 0.5 * k, s * 0.3 * k]], '#e8d5ac', e * 1.1); }
    x.translate(g, 0); x.rotate(sw * 0.6); const F = (q, c, w = e) => poly(x, q.map(p => p.map(v => v * k)), c, w ? EDGE : null, w); x.fillStyle = 'rgba(14,30,24,.28)'; x.beginPath(); x.ellipse(0.1 * k, 0.14 * k, 0.95 * k, 0.5 * k, 0, 0, TAU); x.fill();
    for (const s of [-1, 1]) { const f = Math.sin(walk * 7) * s * 0.24; F([[f + 0.1, s * 0.2], [f + 0.42, s * 0.1], [f + 0.5, s * 0.24], [f + 0.42, s * 0.38]], '#3b2f27', e * 0.7); }
    F([[-0.8, 0], [-1.22, -0.22], [-1.3, 0], [-1.22, 0.22]], '#14202e'); F([[-1, 0], [-0.9, -0.5, 0, -0.52], [0.7, -0.44, 0.78, 0], [0.7, 0.44, 0, 0.52], [-0.9, 0.5, -1, 0]], '#eadfcd'); for (const s of [-1, 1]) { F([[0.5, s * 0.1], [0.5, s * 0.5, -0.1, s * 0.5], [-0.8, s * 0.42, -1.16, s * 0.06], [-0.5, s * 0.02, 0.5, s * 0.1]], '#7a5d42'); pen(x, [[0.2 * k, s * 0.34 * k], [-0.4 * k, s * 0.34 * k, -0.86 * k, s * 0.14 * k]], '#4c3726', Math.max(1, 0.06 * k)); }
    pen(x, [[0.34 * k, -0.47 * k], [0.46 * k, 0, 0.34 * k, 0.47 * k]], '#e0493f', Math.max(1.6, 0.12 * k)); F([[0.55, -0.15], [1.24, -0.12], [1.24, 0.12], [0.55, 0.15]], '#14202e', 0); F([[1.46, -0.1], [1.78, 0], [1.46, 0.1]], '#36404f', e * 0.7); x.beginPath(); x.ellipse(1.32 * k, 0, 0.25 * k, 0.18 * k, 0, 0, TAU); x.fillStyle = '#14202e'; x.fill(); for (const s of [-1, 1]) { x.beginPath(); x.ellipse(1.24 * k, s * 0.12 * k, 0.12 * k, 0.05 * k, 0, 0, TAU); x.fillStyle = '#fff'; x.fill(); }
    x.restore();
  }
  /* people who watch. Each has a look of their own */
  const LOOKS = [{ skin: '#f0bd93', hair: '#8a4f2a', style: 'long', top: '#7d5fc0' }, { skin: '#8d5a3a', hair: '#231c1c', top: '#f0a63c' }, { skin: '#f3c9a5', hair: '#d99a3e', style: 'cap', cap: '#2f7fc1', top: '#e5605a' }, { skin: '#c98f62', hair: '#2b2024', style: 'bun', top: '#3aa17e' }, { skin: '#f0bd93', hair: '#4a3126', top: '#4b86c8' }, { skin: '#6f452d', hair: '#1c1719', style: 'long', top: '#f2d15c' }, { skin: '#f3c9a5', hair: '#b4502c', top: '#5fb3a1' }, { skin: '#d9a27a', hair: '#33262a', style: 'cap', cap: '#e5484d', top: '#6b7fd0' }, { skin: '#e8b98f', hair: '#cfd5de', top: '#c96f9a' }];
  /* one of them, on a bench from the front. (a, b): the middle of the seat, k: pixels to a metre, i: which look. o: { up: [his right arm, his left arm], 0 resting on the knees to 1 in the air, mood, look: turns the head, -1 to 1, stand: 0 to 1, t, flag: a colour, corn: kernels in the hair } */
  function fan(x, a, b, k, i, o = {}) {
    const q = LOOKS[((i % 9) + 9) % 9], { limb } = Walker, e = clamp(k * 0.02, 1, 2.2), st = o.stand || 0, y = b - st * 0.3 * k, fine = k > 46, up = o.up || [0, 0], jean = ['#3f5f96', '#59606e', '#7a5a49', '#40607a'][((i * 7) % 4 + 4) % 4], X = u => a + u * k, Y = v => y - v * k;
    /* legs: the thighs come toward us, and the shins hang from the edge of the bench */
    for (const s of [-1, 1]) { const kn = [X(0.12 * s), mix(b + 0.1 * k, y + 0.38 * k, st)]; if (fine) { limb(x, [[X(0.13 * s), b + 0.36 * k], [X(0.13 * s), b + 0.5 * k]], [0.08 * k, 0.08 * k], '#fbfcfe', e); poly(x, [[X(0.13 * s) - 0.075 * k, b + 0.6 * k], [X(0.13 * s) - 0.08 * k, b + 0.5 * k, X(0.13 * s), b + 0.47 * k], [X(0.13 * s) + 0.08 * k, b + 0.5 * k, X(0.13 * s) + 0.075 * k, b + 0.6 * k]], ['#e9eef6', '#8a4f28', '#3c4556'][((i % 3) + 3) % 3], EDGE, e); } limb(x, [[X(0.085 * s), mix(b - 0.02 * k, y + 0.05 * k, st)], kn, [X(0.13 * s), b + 0.42 * k]], [0.17 * k, 0.16 * k, 0.12 * k], jean, e); }
    const body = () => { x.beginPath(); x.moveTo(X(-0.15), Y(-0.05)); x.lineTo(X(-0.175), Y(0.36)); x.quadraticCurveTo(X(-0.2), Y(0.475), X(-0.06), Y(0.535)); x.lineTo(X(0.06), Y(0.535)); x.quadraticCurveTo(X(0.2), Y(0.475), X(0.175), Y(0.36)); x.lineTo(X(0.15), Y(-0.05)); x.closePath(); };
    arms(0); poly(x, [[X(-0.15), Y(-0.05)], [X(-0.175), Y(0.36)], [X(-0.2), Y(0.475), X(-0.06), Y(0.535)], [X(0.06), Y(0.535)], [X(0.2), Y(0.475), X(0.175), Y(0.36)], [X(0.15), Y(-0.05)]], q.top, EDGE, e); if (fine) { pen(x, [[X(-0.07), Y(0.52)], [X(0), Y(0.45), X(0.07), Y(0.52)]], shadeOf(q.top), e * 1.2); if (i % 3 === 1) for (const v of [0.12, 0.26]) { x.save(); poly(x, [[X(-0.155), Y(v)], [X(0.155), Y(v)], [X(0.16), Y(v + 0.06)], [X(-0.16), Y(v + 0.06)]], shadeOf(q.top)); x.restore(); } }
    limb(x, [[X(0), Y(0.52)], [X(0), Y(0.56)]], [0.1 * k, 0.095 * k], shadeOf(q.skin, 0.9), e); Walker.headAt(x, X(0), Y(0.638), 0.13 * k, Math.PI / 2 - 0.75 * (o.look || 0), { ...q, bare: i % 5 !== 3, mood: o.mood });
    if (o.corn) for (let j = 0; j < o.corn; j++) kernel(x, X(-0.1 + 0.2 * sd(i * 5 + j)), Y(0.778 + 0.035 * sd(i + j * 3)), 0.035 * k, i + j); arms(1);
    function arms(near) { for (const [n, s] of [[0, -1], [1, 1]]) { const v = up[n]; if (near !== +(v < 0.3)) continue; const w = o.t === undefined ? 0 : 0.05 * Math.sin(o.t * 9 + i * 2 + n) * v, sh = [X(0.148 * s), Y(0.415)], el = [X((0.25 + 0.05 * v) * s), Y(mix(0.2, 0.62, v))], wr = [X(mix(0.12, 0.26, v) * s + w), Y(mix(-0.03 - 0.0, 0.9, v))]; if (o.flag && n === 1 && v > 0.5) { const g = [wr[0] + 0.05 * k, wr[1] - 0.4 * k]; pen(x, [[wr[0], wr[1] + 0.06 * k], g], EDGE, e * 2.2); pen(x, [[wr[0], wr[1] + 0.06 * k], g], '#d8b98a', e); const fl = 0.04 * k * Math.sin((o.t || 0) * 8 + i); poly(x, [g, [g[0] + 0.2 * k, g[1] + 0.02 * k + fl, g[0] + 0.36 * k, g[1] + 0.1 * k], [g[0] + 0.16 * k, g[1] + 0.12 * k + fl * 0.5, wr[0] + 0.03 * k, g[1] + 0.2 * k]], o.flag, EDGE, e * 0.8); } limb(x, [sh, el, wr], [0.115 * k, 0.1 * k, 0.085 * k], q.top, e); if (near) { /* no line between the sleeve and the shoulder */ x.save(); body(); x.clip(); x.fillStyle = q.top; x.beginPath(); x.arc(sh[0], sh[1], 0.0575 * k + e * 1.3, 0, TAU); x.fill(); x.restore(); } disc(x, wr[0], wr[1], 0.052 * k, q.skin, EDGE, e * 0.8); if (fine) { const d = v > 0.5 ? -1 : 1; limb(x, [[wr[0] - 0.02 * s * k, wr[1] - 0.01 * k], [wr[0] - 0.055 * s * k, wr[1] + 0.02 * d * k]], [0.034 * k, 0.03 * k], q.skin, e * 0.6); limb(x, [[wr[0], wr[1]], [wr[0], wr[1] + 0.055 * d * k]], [0.07 * k, 0.06 * k], q.skin, 0); } } }
  }
  const shadeOf = (c, q = 0.8) => '#' + [1, 3, 5].map(i => Math.round(parseInt(c.slice(i, i + 2), 16) * q).toString(16).padStart(2, '0')).join('');
  const ROW = 0.62, SEAT = 0.72, DEEP = 0.6; /* metres: a seat's width, how much higher the next bench is, and the height of the first one */
  /* the stands from the front, from l to r, standing on y, rows benches high, k pixels to a metre. who(row, seat, a, b): draws whoever sits there, its middle at a and the bench at b, or nothing. The back row is drawn first */
  function stands(x, l, r, y, rows, k, who) {
    const e = clamp(k * 0.02, 1, 2.2), n = Math.max(1, Math.floor((r - l) / (ROW * k))), w = (r - l) / n;
    poly(x, [[l - 4, y], [l - 4, y - (DEEP + SEAT * (rows - 1) + 0.86) * k], [r + 4, y - (DEEP + SEAT * (rows - 1) + 0.86) * k], [r + 4, y]], '#41506a', EDGE, e); for (let i = 0; i <= n; i += 2) pen(x, [[l + i * w, y - (DEEP + SEAT * (rows - 1)) * k], [l + i * w, y - (DEEP + SEAT * (rows - 1) + 0.86) * k]], '#2f3b50', e * 1.4);
    for (let j = rows - 1; j >= 0; j--) { const b = y - (DEEP + SEAT * j) * k; x.fillStyle = j % 2 ? '#55658a' : '#5f7096'; x.fillRect(l, b + 0.09 * k, r - l, SEAT * k + (j ? 0 : 1)); x.fillStyle = 'rgba(20,32,46,.22)'; x.fillRect(l, b + 0.09 * k, r - l, 0.1 * k); poly(x, [[l, b], [r, b], [r, b + 0.09 * k], [l, b + 0.09 * k]], '#d7b07c', EDGE, e * 0.8); if (who) for (let i = 0; i < n; i++) who(j, i, l + (i + 0.5) * w, b); }
    x.fillStyle = '#41506a'; x.fillRect(l, y - 0.03 * k, r - l, 0.03 * k + 1);
  }
  /* a tub of popcorn. (a, b): the middle of its foot, h: its height. part 'back', then whatever falls into it, then 'front'. full: 0 to 1 */
  function popcorn(x, a, b, h, part, full = 1) {
    const w = h * 0.46, v = h * 0.34, t = b - h, e = clamp(h * 0.02, 1.1, 2.4); if (part === 'back') { x.beginPath(); x.ellipse(a, t, w, h * 0.12, 0, 0, TAU); x.fillStyle = '#b98f3c'; x.fill(); x.strokeStyle = EDGE; x.lineWidth = e; x.stroke(); if (full > 0) for (let i = 0; i < 17; i++) { const q = i / 17 * TAU * 2.6, s = 0.86 * Math.sqrt(i / 17); kernel(x, a + w * s * Math.cos(q), t + h * 0.09 * s * Math.sin(q) - h * 0.11 * (1 - s) * full + h * 0.03 * (1 - full), h * 0.068, i); } return; }
    const edge = u => t + h * 0.12 * Math.sqrt(Math.max(0, 1 - u * u)), S = (u, z) => [a + u * mix(w, v, z), mix(edge(u), b + h * 0.05 * Math.sqrt(Math.max(0, 1 - u * u)), z)]; const face = (p, q, c) => { const o = []; for (let i = 0; i <= 6; i++) o.push(S(mix(p, q, i / 6), 0)); for (let i = 6; i >= 0; i--) o.push(S(mix(p, q, i / 6), 1)); poly(x, o, c); };
    if (full > 0) for (let i = 0; i < 9; i++) { const u = -0.84 + 1.68 * i / 8; kernel(x, a + w * u, edge(u) - h * 0.045, h * 0.066, i + 3); } for (let i = 0; i < 8; i++) face(Math.sin((i / 8 - 0.5) * Math.PI), Math.sin(((i + 1) / 8 - 0.5) * Math.PI), i % 2 ? '#fff' : '#e0493f'); const o = []; for (let i = 0; i <= 12; i++) o.push(S(-1 + i / 6, 0)); for (let i = 12; i >= 0; i--) o.push(S(-1 + i / 6, 1)); poly(x, o, null, EDGE, e * 1.2);
  }
  return { lawn, field, slab, painted, hammer, rings, towed, fan, stands, popcorn, kernel, FUR, maple, bridge, basin, hollow, pond, lodge, poplar, beaver, beaverFront, goat, splash, cart, ceiling, mark, sum, MARK };
})();
