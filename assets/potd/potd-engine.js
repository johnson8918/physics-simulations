/* Puzzle of the day: the shared engine. Load people.js first (only puzzles with people need it), then this file, then the puzzle files.
   A puzzle file calls Potd.add({...}). Potd.mount(el, id) draws that puzzle's card into an empty element.

   A puzzle is an object:
     id       unique, like 'sph3u-02-drop-vs-fire'
     course   'SPH3U' or 'SPH4U';  ch: chapter number on the site;  title: a few words for the list of puzzles
     q        the question (short, one line on a laptop);  lede: one sentence under it, set up only, never the answer
     picks    three choices: [{ a: 'A', label: 'Ball A', dot: '#ffd60a' }, ...]  (dot = a colour swatch, n = a number badge, or neither)
     right    the a of the right choice
     ok, no   the line after a right or a wrong pick, e.g. 'Right! They land together.' / 'Not quite. They land together.'
     mis      the one line that names the misconception (bold);  why: one short sentence after it
     aria     what the picture shows before any answer, for screen readers
     view     the picture's size in metres (or any unit), y up: { x: [x0, x1], y: [y0, y1] }, and optionally nar: { x: [...], y: [...] } for phones
     setup(E) optional: work out sizes that depend on the screen, store them on E
     still(c, E)  the parts that never move (sky, ground, walls, tables). Drawn once for each size
     frame(c, E, S) everything else, every frame. S = { st: 'ask'|'play'|'done', t: seconds of puzzle time since the answer was picked, after: real seconds since t reached T (-1 before, 99 when done), pick, now (seconds) }
               In 'ask' the picture can still move (a ball going round), using S.now. After 'play' ends, 'done' keeps t at T.
     T        how many seconds of puzzle time the answer plays for; rate (default 0.5) slows it for the eye; hold: seconds of real time to wait after T (default 1.2)
     hit(x, y, E) optional: returns a pick's a when a tap at (x, y) lands on it in the picture
     note     the small corner note, default 'No air resistance'; slow: shown while it plays, default 'Slow motion'. Set note: '' for none.
     diff     optional difficulty, 1 to 5 within its own course (1 Mild, 2 Medium, 3 Spicy, 4 Extra spicy, 5 Extreme): shown under the tag line as chili pepper emoji and the level's name
   Potd.mount(el, id, o) takes optional o: more: a function; once an answer has played, a 'Try another one' button beside Watch again calls it.
     extra: true for an extra puzzle (tag 'Extra puzzle', no star, the streak left alone, answers kept under o.prefix, default CFG.prefix + 'extra-');
     back: a function for the extra's small 'Back to today's puzzle' link. With no o (as in the viewer) the card is as before.
   E has: W, H (pixels), nar (a phone), k (pixels per unit), X(x), Y(y), P([x, y]) -> [px, py], r (ball radius in pixels), and K, the kit below. */
window.Potd = (() => {
  const TAU = Math.PI * 2, INK = '#0a101d', EDGE = '#dfe6f2', STAR = 'M10 1.8l2.5 5.3 5.8.8-4.2 4 1 5.800L10 14.900l-5.100 2.800 1-5.800-4.200-4 5.800-.8z';
  const sd = i => { const q = Math.sin(i * 127.1 + 11.7) * 43758.5453; return q - Math.floor(q); };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t;
  const disc = (c, a, b, r, fill, ink, w = 1.4) => { c.beginPath(); c.arc(a, b, Math.max(0.1, r), 0, TAU); if (fill) { c.fillStyle = fill; c.fill(); } if (ink) { c.strokeStyle = ink; c.lineWidth = w; c.stroke(); } };
  const poly = (c, pts, col, ink, w = 1.4) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); if (col) { c.fillStyle = col; c.fill(); } if (ink) { c.strokeStyle = ink; c.lineWidth = w; c.lineJoin = 'round'; c.stroke(); } };
  const line = (c, pts, col, w = 2, dash) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.setLineDash(dash || []); c.stroke(); c.setLineDash([]); };
  const box = (c, l, t, w, h, col, ink = EDGE, lw = 1.8) => { c.beginPath(); c.rect(l, t, w, h); c.fillStyle = col; c.fill(); if (ink) { c.strokeStyle = ink; c.lineWidth = lw; c.stroke(); } };
  const ridge = (px, k) => 0.55 + 0.3 * Math.sin(px / 97 + k) + 0.15 * Math.sin(px / 41 + 2 * k);
  function bands(c, W, y0, y1, cols) { cols.forEach((q, i) => { c.fillStyle = q; c.fillRect(0, y0 + (y1 - y0) * i / cols.length, W, (y1 - y0) / cols.length + 1); }); }

  /* ---- the golf page's scenery: clouds, hills, far trees, near trees ---- */
  const PUFFS = [[[-34, 3, 9], [-20, -3, 13], [-3, -13, 16], [16, -20, 15], [33, -9, 17], [51, -2, 12], [65, 4, 8]], [[-50, 4, 8], [-36, -1, 12], [-18, -7, 13], [0, -5, 15], [20, -13, 15], [39, -6, 14], [56, -1, 11], [71, 4, 7]], [[-20, 3, 8], [-7, -4, 12], [9, -8, 12], [23, -1, 10], [34, 4, 6]]];
  const CLOUD = [['#94b4d0', '#6f94b7', '#587da3', '#466c93'], ['#7f9fc0', '#5f83a8', '#4e7399', '#436890']];
  function cloud(c, a, b, s, T = CLOUD[0], kind = 0) {
    if (typeof T === 'number') T = CLOUD[T];
    const L = PUFFS[kind], l = L[0][0] - 8, r = L[L.length - 1][0] + 7, puffs = (d, e, g = 0) => { for (const [i, j, k] of L) { c.moveTo(i + d + k - g, j + e); c.arc(i + d, j + e, k - g, 0, TAU); } }, half = Math.PI; c.save(); c.translate(a, b); c.scale(s, s);
    c.beginPath(); puffs(0, 0); c.rect(l + 7, 2, r - l - 14, 9); c.rect(l + 24, -9, r - l - 48, 14); c.fillStyle = T[0]; c.fill(); c.save(); c.clip();
    c.fillStyle = T[1]; c.beginPath(); puffs(2.6, 3.4); c.rect(l, 6, r - l, 20); c.rect(l + 16, -3, r - l - 34, 12); c.fill();
    c.fillStyle = T[2]; c.beginPath(); L.forEach(([i, j, k], n) => { if (n % 2) { c.moveTo(i + 4 + k * 0.8, j + 10); c.arc(i + 4, j + 10, k * 0.8, 0, TAU); } }); c.rect(l, 7.5, r - l, 20); c.fill(); c.fillStyle = T[1]; c.beginPath(); L.forEach(([i, j, k], n) => { if (n && n % 2 === 0) { c.moveTo(i - 1 + k * 0.62, j + 9); c.arc(i - 1, j + 9, k * 0.62, 0, TAU); } }); c.fill();
    c.fillStyle = T[3]; c.beginPath(); c.moveTo(l, 20); c.lineTo(l, 8); for (let i = l, n = 0; i < r; i += 13, n++) c.quadraticCurveTo(i + 6.5, 3.6 + (n % 3) * 1.6, i + 13, 8); c.lineTo(r + 13, 20); c.closePath(); c.fill(); c.restore();
    c.lineWidth = 1.3; c.strokeStyle = T[0]; c.beginPath(); L.forEach(([i, j, k], n) => { if (n && n < L.length - 1) { const q = k * 0.56; c.moveTo(i + 1 + q * Math.cos(half * 1.08), j + 4 + q * Math.sin(half * 1.08)); c.arc(i + 1, j + 4, q, half * 1.08, half * 1.62); } }); c.stroke();
    c.strokeStyle = T[3]; c.lineWidth = 1.8; c.beginPath(); c.moveTo(l + 16, 15); c.lineTo(l + 16 + (r - l) * 0.34, 15); c.moveTo(l + (r - l) * 0.56, 15.6); c.lineTo(r - 12, 15.6); c.moveTo(l + (r - l) * 0.3, 19); c.lineTo(l + (r - l) * 0.58, 19); c.stroke(); c.restore();
  }
  function hills(c, W, y, amp, col, k, Hb) { c.fillStyle = col; c.beginPath(); c.moveTo(0, Hb); for (let i = 0; i <= W + 8; i += 8) c.lineTo(i, y - amp * ridge(i, k)); c.lineTo(W, Hb); c.closePath(); c.fill(); }
  function treeline(c, W, y, amp, col, k, size, mixed) { c.fillStyle = col; for (let a = -4, i = 0; a < W + 10; i++) { const h = size * (0.6 + 0.75 * sd(i + 60 * k)), b = y - amp * ridge(a, k) + 2; c.beginPath(); if (mixed && sd(i + 7) < 0.55) { for (const [i0, j0, r] of [[-0.24, 0.42, 0.24], [0.02, 0.62, 0.3], [0.26, 0.44, 0.23]]) { c.moveTo(a + (i0 + r) * h, b - j0 * h); c.arc(a + i0 * h, b - j0 * h, r * h, 0, TAU); } c.rect(a - 0.05 * h, b - 0.4 * h, 0.1 * h, 0.4 * h); a += h * 0.62; } else { c.moveTo(a, b - h * 1.25); for (const [u, w] of [[0.95, 0.11], [0.9, 0.06], [0.62, 0.18], [0.57, 0.1], [0.28, 0.25], [0.23, 0.14], [0, 0.28]]) c.lineTo(a + w * h, b - u * h); for (const [u, w] of [[0, 0.28], [0.23, 0.14], [0.28, 0.25], [0.57, 0.1], [0.62, 0.18], [0.9, 0.06], [0.95, 0.11]]) c.lineTo(a - w * h, b - u * h); a += h * (0.34 + 0.24 * sd(i + 31)); } c.fill(); } }
  /* a pine about 44 s tall and an oak about 38 s tall, standing on (a, b) */
  function pine(c, a, b, s) {
    const Q = '#0f261a', X = i => a + i * s, Y = j => b - j * s;
    poly(c, [[X(-3.4), b + 1], [X(-2), Y(4)], [X(-1.7), Y(11)], [X(1.7), Y(11)], [X(2), Y(4)], [X(3.4), b + 1]], '#7a5536', Q, 1.2);
    [[5, 14, 12], [11.5, 12.2, 11.5], [18, 10.4, 11], [24, 8.4, 10.5], [29.6, 6.3, 10], [35, 4.2, 9.5]].forEach(([y, w, h], j) => {
      const R = [[0.3, 0.52], [0.62, 0.22], [1, -0.12], [0.76, 0.02], [0.66, -0.2], [0.46, 0], [0.32, -0.24], [0.14, -0.02]], p = [[a, Y(y + h)]]; for (const [u, v] of R) p.push([X(u * w), Y(y + v * h)]); for (const [u, v] of R.slice().reverse()) p.push([X(-u * w * 0.98), Y(y + v * h)]); poly(c, p, ['#1c5133', '#205a39', '#256540', '#2a7048', '#307b50', '#378658'][j], Q, 1.1);
      poly(c, [[a, Y(y + h * 0.96)], [X(-0.3 * w), Y(y + 0.5 * h)], [X(-0.62 * w), Y(y + 0.22 * h)], [X(-0.86 * w), Y(y + 0.02 * h)], [X(-0.44 * w), Y(y + 0.22 * h)], [X(-0.34 * w), Y(y + 0.12 * h)], [X(-0.1 * w), Y(y + 0.42 * h)]], ['#3a7d53', '#3f8659', '#458f5f', '#4c9967', '#54a370', '#5dad79'][j]); });
  }
  function oak(c, a, b, s) {
    const Q = '#0f261a', X = i => a + i * s, Y = j => b - j * s, ball = (L, g0) => { c.beginPath(); for (const [i, j, r] of L) { c.moveTo(X(i + r) + g0, Y(j)); c.arc(X(i), Y(j), r * s + g0, 0, TAU); } c.fill(); };
    poly(c, [[X(-5), b + 1], [X(-2.6), Y(3)], [X(-2.2), Y(10)], [X(-7), Y(18)], [X(-5), Y(19)], [X(-0.6), Y(13)], [X(-0.4), Y(20)], [X(1.4), Y(20)], [X(1.6), Y(13)], [X(6), Y(19)], [X(7.6), Y(17.4)], [X(2.6), Y(9)], [X(2.8), Y(3)], [X(5.2), b + 1]], '#7a5536', Q, 1.2);
    const L = [[-13, 19, 5.6], [-10, 25.5, 6.8], [-4.4, 32, 7], [4, 34, 7], [10.4, 28.6, 6.8], [13.6, 21.6, 5.8], [7, 18.4, 5.8], [-1, 17.4, 5.8], [-7.6, 17.4, 5.2], [0, 25, 9]];
    c.fillStyle = Q; ball(L, 1.2); c.fillStyle = '#22623b'; ball(L, 0); c.fillStyle = '#2f7a48'; ball([[-9.4, 26.4, 5.8], [-4.4, 32.6, 6], [3.4, 34.6, 5.9], [9.4, 29.8, 5.6], [-1.4, 25.6, 6.6], [6.8, 23, 4.6], [-9.8, 20.4, 4]], 0); c.fillStyle = '#4c9a63'; ball([[-10.6, 27.6, 3.6], [-5.6, 34, 3.8], [2.2, 36, 3.7], [8.4, 31.2, 3.3], [-3, 27, 3.6]], 0);
    if (s > 0.6) for (const [col, P] of [['#7cc48f', [[-12, 28.4], [-7, 35], [0.6, 37.4], [7, 32.6], [-4.4, 28.4]]], ['#174a2b', [[11, 21], [5, 19], [-3, 19.6], [9.6, 25.4], [2.6, 24], [-6.4, 21.6]]]]) { c.strokeStyle = col; c.lineWidth = 1; c.beginPath(); for (const [i, j] of P) for (const [u, v] of [[-1.5, 0], [0, 0.7], [1.5, 0]]) { c.moveTo(X(i + u - 0.7), Y(j + v)); c.quadraticCurveTo(X(i + u), Y(j + v + 1), X(i + u + 0.7), Y(j + v)); } c.stroke(); }
  }
  function bush(c, a, b, s) { const L = [[-9, 4, 5], [-2, 7, 6.4], [6, 5.6, 5.6], [11, 3, 3.8]]; for (const [g0, col] of [[1.1, '#0f261a'], [0, '#276b42']]) { c.fillStyle = col; c.beginPath(); for (const [i, j, r] of L) { c.moveTo(a + (i + r) * s + g0, b - j * s); c.arc(a + i * s, b - j * s, r * s + g0, 0, TAU); } c.fill(); } c.fillStyle = '#276b42'; c.fillRect(a - 12 * s, b - 3 * s, 25 * s, 3.4 * s); c.strokeStyle = '#5cae78'; c.lineWidth = 1; c.beginPath(); for (const [i, j, r] of [[-2, 7, 4], [6, 5.6, 3.2]]) { c.moveTo(a + (i + r * Math.cos(3.5)) * s, b + (-j + r * Math.sin(3.5)) * s); c.arc(a + i * s, b - j * s, r * s, 3.5, 5); } c.stroke(); }
  function boulder(c, a, b, s) { poly(c, [[a - 9 * s, b + 1], [a - 8 * s, b - 5 * s], [a - 3 * s, b - 9 * s], [a + 4 * s, b - 8 * s], [a + 9 * s, b - 3 * s], [a + 10 * s, b + 1]], '#6e7a8c', '#111b2b', 1.3); poly(c, [[a - 7 * s, b - 4.6 * s], [a - 2.8 * s, b - 8 * s], [a + 3.4 * s, b - 7.2 * s], [a, b - 4.4 * s]], '#93a0b3'); c.strokeStyle = '#4c5768'; c.lineWidth = 1; c.beginPath(); c.moveTo(a, b - 4.4 * s); c.lineTo(a + 1.6 * s, b); c.stroke(); }

  /* ---- whole backdrops ---- */
  /* night sky down to pixel row fb, a moon, clouds, the far shore (hills, trees, optionally Parliament's Peace Tower at pixel px), then a river down to y1 */
  function night(c, E, o = {}) {
    const { W, H, nar } = E, fb = o.fb ?? H * 0.62, m = nar ? 0.55 : 1;
    bands(c, W, 0, fb, ['#17386a', '#1b4174', '#204b7f', '#265589', '#2d6092', '#356b9a', '#3f76a2']);
    if (o.moon !== false) { const [mx, my] = o.moon || [W * 0.84, nar ? 36 : 46], mr = nar ? 11 : 15; for (const [q, a] of [[2.1, 0.08], [1.5, 0.12]]) disc(c, mx, my, mr * q, `rgba(255,224,150,${a})`); disc(c, mx, my, mr, '#ffe09a'); }
    for (const [fx, y, s, kind, tone] of o.clouds || [[0.58, nar ? 32 : 30, nar ? 0.4 : 0.62, 1, 1], [0.13, nar ? 96 : 118, nar ? 0.34 : 0.55, 2, 0]]) cloud(c, W * fx, y, s, CLOUD[tone || 0], kind);
    if (o.shore !== false) {
      hills(c, W, fb - 26 * m, 40 * m, '#33587f', 2.3, fb + 2); hills(c, W, fb - 12 * m, 26 * m, '#27496a', 5.2, fb + 2); const sil = '#1c3d47';
      if (o.tower != null) { const px = o.tower, u = (nar ? 2.6 : 4.2), base = fb - 3 * m; c.fillStyle = sil; c.fillRect(px - u * 9, base - u * 3.4, u * 18, u * 3.4 + 6); for (const d of [-8, -4.5, 4.5, 8]) { c.fillRect(px + d * u - u * 0.5, base - u * 4.6, u, u * 1.2); poly(c, [[px + d * u - u * 0.7, base - u * 4.6], [px + d * u, base - u * 5.7], [px + d * u + u * 0.7, base - u * 4.6]], sil); } c.fillRect(px - u * 1.05, base - u * 9.6, u * 2.1, u * 9.6); poly(c, [[px - u * 1.3, base - u * 9.6], [px, base - u * 12.2], [px + u * 1.3, base - u * 9.6]], sil); c.fillRect(px - u * 0.1, base - u * 13.4, u * 0.2, u * 1.3); }
      treeline(c, W, fb - 3 * m, 10 * m, sil, 1.7, 15 * m, 1); hills(c, W, fb - 3 * m, 10 * m, sil, 1.7, fb + 2); c.fillStyle = sil; c.fillRect(0, fb - 2, W, 3);
    }
    const y1 = o.river ?? H; if (y1 > fb) { bands(c, W, fb, y1, ['#2b5d8a', '#275683', '#234e7b', '#1f4772', '#1b4069', '#173960', '#143257'].slice(0, Math.max(2, Math.round((y1 - fb) / 22)))); c.strokeStyle = 'rgba(190,220,255,.16)'; c.lineWidth = 1.3; for (let i = 0, n = Math.max(1, Math.floor((y1 - fb) / 26)); i < n; i++) { const y = fb + (y1 - fb) * (i + 0.6) / (n + 0.2), gap = nar ? 34 : 52, len = (nar ? 6 : 9) + i * 2; for (let x = (i * 37) % gap - gap; x < W; x += gap) { if (o.water && !o.water(x)) continue; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + len / 2, y - 2, x + len, y); c.stroke(); } } }
  }
  /* a lawn from pixel row gy down, with a stone river edge just above it (edge: false to leave it out) */
  function lawn(c, E, gy, o = {}) {
    const { W, H } = E;
    if (o.edge !== false) { const top = gy - Math.max(4, E.k * 0.12); c.fillStyle = '#56627a'; c.fillRect(0, top, W, gy - top + 2); c.strokeStyle = INK; c.lineWidth = 1.2; c.beginPath(); c.moveTo(0, top); c.lineTo(W, top); c.stroke(); c.strokeStyle = '#3f4858'; c.lineWidth = 1; c.beginPath(); for (let x = -8 * sd(3), i = 0; x < W; x += (E.nar ? 22 : 34) * (0.8 + 0.4 * sd(i)), i++) { c.moveTo(x, top + 1); c.lineTo(x, gy); } c.stroke(); }
    bands(c, W, gy, H, ['#2c6b40', '#29643c', '#255c38', '#225534']); grass(c, 0, W, gy);
  }
  /* grass blades along a top edge from x a to b at row y */
  function grass(c, a, b, y) {
    c.fillStyle = '#3c8a55'; c.fillRect(a, y, b - a, 3); line(c, [[a, y], [b, y]], '#7ccf90', 2.4);
    for (const [col, m2, w] of [['#4f9f66', 0, 1.2], ['#7ccf90', 1, 1.3]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (let q = a + 2 + m2 * 4, i = 0; q < b - 2; q += 7 + 6 * sd(i + 90 * m2), i++) { const h = 5 * (0.55 + 0.6 * sd(i + 13 + m2 * 5)); for (const d of i % 4 ? [0.6] : [-1.6, 0, 1.9]) { c.moveTo(q, y); c.lineTo(q + d * 1.1, y - h * (d === 0 ? 1.25 : 1)); } } c.stroke(); }
  }
  /* the calm simulation background (as on the circuit, field and wave pages): deep blue with a faint grid */
  function lab(c, E, o = {}) {
    const { W, H } = E, g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#13213a'); g.addColorStop(1, '#0a1220'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    if (o.grid !== false) { c.strokeStyle = 'rgba(140,170,220,.06)'; c.lineWidth = 1; c.beginPath(); for (let i = 32.5; i < W; i += 32) { c.moveTo(i, 0); c.lineTo(i, H); } for (let j = 32.5; j < H; j += 32) { c.moveTo(0, j); c.lineTo(W, j); } c.stroke(); }
  }
  /* a lab bench top at row y: a wood strip with a dark edge */
  function bench(c, E, y, o = {}) { const { W, H } = E, a = o.a ?? 0, b = o.b ?? W; box(c, a, y, b - a, Math.max(10, E.k * 0.08), '#7a5536', INK, 1.2); c.fillStyle = '#946a45'; c.fillRect(a + 1, y + 1, b - a - 2, 3); if (o.legs !== false) { box(c, a + 14, y + 10, 10, H - y, '#5e4029', INK, 1.2); box(c, b - 24, y + 10, 10, H - y, '#5e4029', INK, 1.2); } }

  /* ---- things that move, and marks ---- */
  /* a ball with a white edge like the projectile page's, an optional letter inside, and alpha a */
  function ball(c, E, x, y, col = '#ffd60a', lab = '', a = 1, r = E.r) { c.save(); c.globalAlpha *= a; disc(c, x, y, r, col, '#fff', Math.max(1.6, r * 0.18)); if (lab) { c.fillStyle = INK; c.font = `800 ${Math.round(r * 1.12)}px "Hanken Grotesk",system-ui`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(lab, x, y + 1); } c.restore(); }
  /* a vector arrow with a dark edge so it reads on any background */
  function arrow(c, x1, y1, x2, y2, col = '#3ddc84', w = 3) { const a = Math.atan2(y2 - y1, x2 - x1), h = 3 * w, ex = x2 - Math.cos(a) * h, ey = y2 - Math.sin(a) * h, s = 2.2 * w; c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = w + 2.4; c.beginPath(); c.moveTo(x1, y1); c.lineTo(ex, ey); c.stroke(); c.strokeStyle = col; c.lineWidth = w; c.stroke(); poly(c, [[x2 + Math.cos(a), y2 + Math.sin(a)], [ex - Math.sin(a) * s, ey + Math.cos(a) * s], [ex + Math.sin(a) * s, ey - Math.cos(a) * s]], col, INK, 1.2); }
  /* a round number or letter badge for choices drawn in the picture; on = picked */
  function badge(c, E, id, x, y, on) { disc(c, x, y, E.nar ? 10 : 12, on ? '#ffd60a' : '#24344f', EDGE, 1.6); c.fillStyle = on ? '#0f1520' : '#e9eef6'; c.font = `800 ${E.nar ? 12 : 14}px "Hanken Grotesk",system-ui`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(id, x, y + 1); }
  /* words in the picture, with a dark halo so they read on anything. o: a align, b baseline, s size, w weight, c colour */
  function txt(c, E, s, x, y, o = {}) { const fs = o.s || (E.nar ? 13 : 15); c.font = `${o.w || 700} ${fs}px "Hanken Grotesk",system-ui`; c.textAlign = o.a || 'left'; c.textBaseline = o.b || 'middle'; c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = 'rgba(10,16,29,.6)'; c.strokeText(s, x, y); c.fillStyle = o.c || '#e9eef6'; c.fillText(s, x, y); return c.measureText(s).width; }
  /* a splash ring set, e seconds after it started, at (x, y) */
  function splash(c, E, x, y, e) { for (let i = 0; i < 3; i++) { const p = clamp((e - i * 0.18) / 1.1, 0, 1); if (p <= 0 || p >= 1) continue; c.globalAlpha = 1 - p; c.strokeStyle = '#d6ecff'; c.lineWidth = 2; c.beginPath(); c.ellipse(x, y, E.r * 0.6 + E.k * 2 * p, (E.r * 0.6 + E.k * 2 * p) * 0.22, 0, 0, TAU); c.stroke(); } if (e < 0.7) for (let i = -2; i <= 2; i++) { c.globalAlpha = 1 - e / 0.7; disc(c, x + i * E.k * 1.1 * e, y - E.k * (5 - Math.abs(i)) * e + 0.5 * E.k * 9.81 * e * e, 2.6, '#d6ecff'); } c.globalAlpha = 1; }
  /* the projectile motion page's launcher: plate marked every 10°, a cup that holds the ball, turned to angle ang (rad, up from the right). drop: the plate stops just under the ball */
  function launcher(c, E, a, b, ang = 0, o = {}) {
    const r = o.r || E.r, m = o.m || (E.nar ? 0.95 : 1.2), R = r + 13 * m, y1 = o.floor ?? b + r + 3, D = Math.PI / 180;
    c.save(); c.lineJoin = c.lineCap = 'round';
    if (o.floor != null) { box(c, a - R - 24 * m, o.floor - 8 * m, 34 * m, 8 * m, '#3a4b68'); box(c, a - R - 13 * m, b - 5 * m, 12 * m, o.floor - 8 * m - b + 5 * m, '#3a4b68'); box(c, a - R - 13 * m, b - 5 * m, 22 * m, 10 * m, '#4b5f80'); }
    c.beginPath(); c.moveTo(a - R, y1); c.lineTo(a - R, b); c.arc(a, b, R, Math.PI, TAU); c.lineTo(a + R, y1); c.closePath(); c.fillStyle = '#24344f'; c.fill(); c.strokeStyle = '#8fa2c2'; c.lineWidth = 1.6; c.stroke();
    c.lineWidth = 1.3; c.beginPath(); for (let d = 0; d <= 90; d += 10) { const q = Math.cos(d * D), s = Math.sin(d * D), l = d % 30 ? 3 * m : 5.5 * m; c.moveTo(a + (R - 1) * q, b - (R - 1) * s); c.lineTo(a + (R - 1 - l) * q, b - (R - 1 - l) * s); } c.stroke();
    c.translate(a, b); c.rotate(-ang); const w = r + 3.5 * m, q = r + 5 * m; c.beginPath(); c.moveTo(q, -w); c.lineTo(0, -w); c.arc(0, 0, w, -Math.PI / 2, Math.PI / 2, true); c.lineTo(q, w); c.closePath(); c.fillStyle = '#5d7196'; c.fill(); c.strokeStyle = EDGE; c.lineWidth = 1.8; c.stroke(); c.beginPath(); c.moveTo(q + 1, -r); c.lineTo(0, -r); c.arc(0, 0, r, -Math.PI / 2, Math.PI / 2, true); c.lineTo(q + 1, r); c.closePath(); c.fillStyle = '#16213a'; c.fill(); c.restore();
    return R;
  }
  /* a dashed path through pixel points, for drawn choices */
  const dashed = (c, pts, a = 0.62, w = 2) => line(c, pts, `rgba(255,255,255,${a})`, w, [7, 6]);
  /* how far a tap is from a list of pixel points */
  const near = (x, y, pts) => Math.min(...pts.map(([a, b]) => Math.hypot(x - a, y - b)));

  const K = { TAU, INK, EDGE, STAR, sd, clamp, mix, disc, poly, line, box, ridge, bands, cloud, CLOUD, hills, treeline, pine, oak, bush, boulder, night, lawn, grass, lab, bench, ball, arrow, badge, txt, splash, launcher, dashed, near };

  /* ---- the card ---- */
  const ALL = [], BY = {};
  const add = p => { ALL.push(p); BY[p.id] = p; };
  const day = d => d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  /* the day an answer and the streak belong to. A page can set its own clock with Potd.config({ day: k => ..., prefix }): k = 0 today, -1 yesterday, any string per day.
     prefix (default 'potd-') starts the names this browser keeps answers and streaks under */
  const CFG = { day: null, prefix: 'potd-' }, dayOf = k => CFG.day ? CFG.day(k) : day(new Date(Date.now() + k * 864e5));
  const load = key => { try { return JSON.parse(localStorage.getItem(key)) || {}; } catch (e) { return {}; } }, save = (key, o) => { try { localStorage.setItem(key, JSON.stringify(o)); } catch (e) {} };
  /* the difficulty line: 'Difficulty:', five chili pepper emoji (each device's own; grey and faded past the level), the level's name */
  const LEVEL = ['', 'Mild', 'Medium', 'Spicy', 'Extra spicy', 'Extreme'];
  const pepper = on => `<span class="pep${on ? '' : ' off'}" aria-hidden="true">\u{1F336}\u{FE0F}</span>`;
  const diffLine = n => { n = Math.round(+n); if (!(n >= 1 && n <= 5)) return '';
    return `<div class="diff" role="img" aria-label="Difficulty: ${n} of 5, ${LEVEL[n]}"><span class="dl">Difficulty:</span><span class="peps">${[1, 2, 3, 4, 5].map(i => pepper(i <= n)).join('')}</span><span class="dn">${LEVEL[n]}</span></div>`; };
  const esc = s => String(s).replace(/[&<>"]/g, q => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[q]);
  /* card words: escaped, then whole symbols get a real subscript, as in the pictures: Ek, Eg, Eth, Fnet, Fapp, Vp, Is, vi, dx, ... and any written
     with an underscore (E_k, F_net). Whole tokens only (never inside a word like Egg or Fine); 'Is' at the start of a sentence and 'Vs.' stay words. */
  const SYM = /(^|[^A-Za-z0-9_])(?:([A-Za-z])_([A-Za-z0-9]+)|(E(?:th|el|[kgeptE])|F(?:app|net|air|[fnNgacETs])|[VNI][ps]|[vd][ifxy]|a[xy]))(?![A-Za-z0-9_])/g;
  const rich = s => esc(s).replace(SYM, (m, pre, u, us, w, at, all) => {
    if (u) return pre + u + '<sub>' + us + '</sub>';
    if ((w === 'Is' && /(^|[.!?:]\s*|[“"(]\s*)$/.test(all.slice(0, at + pre.length))) || (w === 'Vs' && all[at + m.length] === '.')) return m;
    return pre + w[0] + '<sub>' + w.slice(1) + '</sub>'; });
  function mount(root, id, o = {}) {
    const P = BY[id]; if (!P) throw new Error('no puzzle ' + id);
    if (root._stop) root._stop();
    const X = !!o.extra, AKEY = (X ? o.prefix || CFG.prefix + 'extra-' : CFG.prefix) + 'answer-' + P.id, SKEY = CFG.prefix + 'streak-' + P.course, rate = P.rate || 0.5, hold = (P.hold ?? 1.2) * 1000;
    root.classList.add('potd'); root.innerHTML = `
      <div class="pic"><canvas role="img" aria-label="${esc(P.aria)}"></canvas></div>
      <div class="side">
        <span class="tag">${X ? 'Extra puzzle' : 'Puzzle of the day'} · ${esc(P.course)}</span>
        ${diffLine(P.diff)}
        ${P.lede ? `<p class="lede">${rich(P.lede)}</p>` : ''}
        <h2>${rich(P.q)}</h2>
        <div class="picks" role="group" aria-label="Your prediction">${P.picks.map(q => `<button class="pick" data-a="${esc(q.a)}">${q.dot ? `<i style="background:${q.dot}"></i>` : q.n ? `<b class="n">${esc(q.n)}</b>` : ''}${rich(q.label)}</button>`).join('')}</div>
        <div class="res" hidden aria-live="polite"><p class="verdict"></p><p class="mis">${rich(P.mis)}</p>${P.why ? `<p class="why">${rich(P.why)}</p>` : ''}</div>
        <div class="foot">${X ? (o.back ? '<button class="pz-back">Back to today’s puzzle</button>' : '') : '<span class="star"></span>'}<span class="pz-btns"><button class="again" hidden>Watch again</button>${o.more ? '<button class="pz-more" hidden>Try another one</button>' : ''}</span></div>
      </div>`;
    const $ = s => root.querySelector(s), cv = $('canvas'), pic = $('.pic'), ctx = cv.getContext('2d'), picks = [...root.querySelectorAll('.pick')], res = $('.res');
    const back = document.createElement('canvas'), bx = back.getContext('2d'), E = { K };
    let dpr = 1, st = 'ask', t0 = 0, endAt = 0, alive = true;
    const answer = () => { const a = load(AKEY); return a.day === dayOf(0) ? a.pick : null; };
    function starUI() { if (X) return; const pick = answer(), on = pick === P.right, s = load(SKEY), n = s.last === dayOf(0) || s.last === dayOf(-1) ? s.n || 0 : 0;
      $('.star').innerHTML = `<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="${STAR}" fill="#7b8798" fill-opacity=".14" stroke="#6b778a" stroke-width="1.6" stroke-linejoin="round"/>${on ? `<path d="${STAR}" fill="#ffc91f" stroke="#7a5600" stroke-width="1.5" stroke-linejoin="round"/>` : ''}</svg>${on ? 'Today’s star' : pick ? 'No star today' : 'Get it right for today’s star'}${n ? ` · ${n}-day streak` : ''}`; }
    function size() {
      const b = pic.getBoundingClientRect(); if (!b.width) return; dpr = Math.min(devicePixelRatio || 1, 3); const W = b.width, H = b.height, nar = W < 500;
      for (const q of [cv, back]) { q.width = Math.round(W * dpr); q.height = Math.round(H * dpr); }
      const v = (nar && P.view.nar) || P.view, [x0, x1] = v.x, [y0, y1] = v.y, k = Math.min(W / (x1 - x0), H / (y1 - y0)), ox = (W - (x1 - x0) * k) / 2 - x0 * k, oy = H - (H - (y1 - y0) * k) / 2 + y0 * k;
      Object.assign(E, { W, H, nar, k, X: x => ox + x * k, Y: y => oy - y * k, r: nar ? 11 : 14 }); E.P = ([x, y]) => [E.X(x), E.Y(y)];
      if (P.setup) P.setup(E);
      bx.setTransform(dpr, 0, 0, dpr, 0, 0); bx.clearRect(0, 0, W, H); bx.lineCap = bx.lineJoin = 'round'; P.still(bx, E); draw(performance.now());
    }
    function draw(now) {
      if (!E.W) return; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); ctx.drawImage(back, 0, 0); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.lineCap = ctx.lineJoin = 'round';
      const t = st === 'ask' ? 0 : st === 'done' ? P.T : Math.min(P.T, (now - t0) / 1000 * rate);
      const after = st === 'done' ? 99 : st === 'play' && endAt ? (now - endAt) / 1000 : -1; ctx.save(); P.frame(ctx, E, { st, t, after, pick: answer(), now: now / 1000 }); ctx.restore();
      const note = P.note ?? 'No air resistance', slow = P.slow ?? 'Slow motion', s = st === 'play' && slow ? (note ? slow + ' · ' + note.charAt(0).toLowerCase() + note.slice(1) : slow) : note;
      if (s) { ctx.globalAlpha = 0.9; txt(ctx, E, s, 12, 10, { b: 'top', w: 600, s: E.nar ? 12 : 14 }); ctx.globalAlpha = 1; }
    }
    function loop(now) { if (!alive) return; if (!seen && st !== 'play') { looping = false; return; } if (st === 'play') { if ((now - t0) / 1000 * rate >= P.T && !endAt) endAt = now; if (endAt && now - endAt > hold) { st = 'done'; finish(); } } draw(now); requestAnimationFrame(loop); }
    function play() { st = 'play'; t0 = performance.now(); endAt = 0; if (!looping && alive) { looping = true; requestAnimationFrame(loop); } pic.classList.add('busy'); $('.again').hidden = true; if (o.more) $('.pz-more').hidden = true; }
    function choose(a) { if (st !== 'ask') return; if (!answer()) { save(AKEY, { day: dayOf(0), pick: a }); if (!X) { const s = load(SKEY), d = dayOf(0); if (s.last !== d) { save(SKEY, { last: d, n: (s.last === dayOf(-1) ? s.n || 0 : 0) + 1 }); } } } mark(answer()); play(); }
    function mark(p) { picks.forEach(b => { b.disabled = true; b.classList.toggle('mine', b.dataset.a === p); }); }
    function finish() { const p = answer(); picks.forEach(b => { const a = b.dataset.a; b.classList.toggle('right', a === P.right); b.classList.toggle('wrong', a === p && a !== P.right); b.classList.toggle('faded', a !== P.right && a !== p); b.classList.remove('mine'); });
      const v = $('.verdict'); v.innerHTML = rich(p === P.right ? P.ok : P.no); v.className = 'verdict ' + (p === P.right ? 'ok' : 'no'); res.hidden = false; const l = $('.lede'); if (l) l.hidden = true; $('.again').hidden = false; if (o.more) $('.pz-more').hidden = false; pic.classList.remove('busy'); starUI(); }
    picks.forEach(b => b.onclick = () => choose(b.dataset.a));
    $('.again').onclick = () => { if (st !== 'play') play(); };
    if (o.more) $('.pz-more').onclick = () => { if (st !== 'play') o.more(); };
    if (X && o.back) $('.pz-back').onclick = () => o.back();
    cv.addEventListener('click', e => { if (st !== 'ask' || !P.hit) return; const b = cv.getBoundingClientRect(), a = P.hit(e.clientX - b.left, e.clientY - b.top, E); if (a) choose(a); });
    root.reset = () => { save(AKEY, {}); const s = load(SKEY); if (!X && s.last === dayOf(0)) save(SKEY, { last: '', n: Math.max(0, (s.n || 1) - 1) }); st = 'ask'; res.hidden = true; const l = $('.lede'); if (l) l.hidden = false; $('.again').hidden = true; if (o.more) $('.pz-more').hidden = true; picks.forEach(b => { b.disabled = false; b.className = 'pick'; }); pic.classList.remove('busy'); starUI(); };
    const ro = new ResizeObserver(size); ro.observe(pic); document.fonts && document.fonts.ready.then(size);
    let seen = true, looping = true; const io = 'IntersectionObserver' in window ? new IntersectionObserver(e => { seen = e[e.length - 1].isIntersecting; if (seen && !looping && alive) { looping = true; requestAnimationFrame(loop); } }) : null; if (io) io.observe(pic);
    root._stop = () => { alive = false; ro.disconnect(); if (io) io.disconnect(); };
    if (answer()) { mark(answer()); st = 'done'; finish(); }
    starUI(); requestAnimationFrame(loop);
    root.state = () => ({ st, id: P.id, extra: X, E });
    root.choose = choose;
  }
  return { add, mount, config: o => Object.assign(CFG, o), all: () => ALL.slice(), get: id => BY[id], kit: K, rich, level: n => LEVEL[n] || '' };
})();
