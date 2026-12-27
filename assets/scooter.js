/* Drawings for the Match the graph game on the Motion graphs pages. Load after kit.js and game.js.
   Flat colours and dark outlines, like the wave games.
   Scooter.hall(x, W, top, floor, end, u, room)   the hallway behind everything. u: pixels to a metre of people and lockers
   Scooter.ruler(x, px, y, h, nar)                the long ruler on the floor, with px(d) the place of a position d
   Scooter.rider(x, px, py, u, s, o)              Mr. Li on his scooter, wheels on (px, py), facing s (1 right, -1 left; between them he is turning)
        His legs and wheels follow by themselves from how px, o.t and o.lean change. o.legs: a pose from Scooter.legs() in their place, o.lean: from -1 (back) to 1 (forward), o.mood: smile, wow, strain, sad, o.fist: 0 to 1, o.t: seconds
   Scooter.legs()                                 his legs over time. step(dt, v, mode) once a frame: v is how fast the floor goes by, in metres of his own size, and
        mode is idle, push, cruise or brake. The far foot stays on the deck. The near one pushes off the floor, rests on the deck behind it, or stands on the floor
   Scooter.copier(x, px, y, u, t, on)             the photocopier, on: paper coming out
   Scooter.mats(x, px, y, u, s, hit)              the gym mats at the end of the hallway
   Scooter.arrow(x, px, y, len, ch, colour)       a vector arrow with its letter */
const Scooter = (() => {
  const { TAU, clamp, mix, rr } = Kit, INK = '#14202e', RAD = Math.PI / 180, FONT = '"Hanken Grotesk",system-ui,sans-serif';
  const dark = (c, q = 0.78) => '#' + [1, 3, 5].map(i => Math.round(parseInt(c.slice(i, i + 2), 16) * q).toString(16).padStart(2, '0')).join('');
  const word = (x, t, px, py, s, c = INK, w = 800, a = 'center') => { x.font = w + ' ' + s + 'px ' + FONT; x.textAlign = a; x.textBaseline = 'middle'; x.fillStyle = c; x.fillText(t, px, py); };
  const box = (x, a, b, w, h, r, fill, edge = INK, lw = 1.6) => { rr(x, a, b, w, h, r); if (fill) { x.fillStyle = fill; x.fill(); } if (edge) { x.strokeStyle = edge; x.lineWidth = lw; x.stroke(); } };
  const poly = (x, q, fill, edge = INK, lw = 1.6, open) => { x.beginPath(); q.forEach((p, i) => i ? p.length === 4 ? x.quadraticCurveTo(...p) : x.lineTo(...p) : x.moveTo(...p)); if (!open) x.closePath(); x.lineJoin = x.lineCap = 'round'; if (fill) { x.fillStyle = fill; x.fill(); } if (edge) { x.strokeStyle = edge; x.lineWidth = lw; x.stroke(); } };
  const mark = (x, q, c, w) => poly(x, q, 0, c, w, 1);
  const dot = (x, a, b, r, fill, edge = INK, lw = 1.4) => { x.beginPath(); x.arc(a, b, Math.max(0.1, r), 0, TAU); if (fill) { x.fillStyle = fill; x.fill(); } if (edge) { x.strokeStyle = edge; x.lineWidth = lw; x.stroke(); } };
  const art = (x, list) => { x.lineJoin = x.lineCap = 'round'; for (const [d, fill, edge, w = 1] of list) { const p = Game.path(d); if (fill) { x.fillStyle = fill; x.fill(p); } if (edge) { x.strokeStyle = edge; x.lineWidth = w; x.stroke(p); } } };

  /* ---------- the hallway ---------- */
  const DOORS = ['#d0893f', '#c97c37'];
  /* one locker: vents, a handle, a number plate. kind: 0 shut, 1 with a sticker, 2 open, 3 with a sock hanging out */
  function locker(x, a, b, w, h, c, n, kind, u) {
    const z = u / 60; box(x, a, b, w, h, 1.5, c, INK, 1.5);
    poly(x, [[a + w - 3.4 * z, b + 1], [a + w - 0.8, b + 1], [a + w - 0.8, b + h - 1], [a + w - 3.4 * z, b + h - 1]], dark(c, 0.8), 0);
    x.fillStyle = 'rgba(255,255,255,.17)'; x.fillRect(a + 1.4, b + 1.4, 2 * z, h - 3);
    if (kind === 2) {
      box(x, a + 2, b + 3, w - 4, h - 6, 1, '#1c2a3f', INK, 1.2); mark(x, [[a + 2.6, b + h * 0.33], [a + w - 2.6, b + h * 0.33]], '#5b708d', 2 * z);
      [['#e8604c', 0.15, 0.17], ['#f2c14e', 0.12, 0.21], ['#58b58b', 0.16, 0.15], ['#7aa7e0', 0.13, 0.2]].reduce((q, [k, bw, bh]) => { box(x, q, b + h * 0.33 - bh * h - 1, bw * w * 1.15, bh * h, 0.8, k, INK, 1); return q + bw * w * 1.15 + 0.6; }, a + 4 * z);
      poly(x, [[a + w * 0.28, b + h * 0.4], [a + w * 0.72, b + h * 0.4], [a + w * 0.84, b + h * 0.76], [a + w * 0.16, b + h * 0.76]], '#d9683f', INK, 1.1); mark(x, [[a + w * 0.5, b + h * 0.42], [a + w * 0.5, b + h * 0.75]], '#8f3d20', 1); box(x, a + w * 0.2, b + h * 0.82, w * 0.6, h * 0.09, 2, '#f4f0e4', INK, 1);
      /* the door, swung out toward us */
      poly(x, [[a, b + 1], [a - w * 0.42, b - 3 * z], [a - w * 0.42, b + h + 5 * z], [a, b + h - 1]], dark(c, 0.86), INK, 1.5); box(x, a - w * 0.33, b + h * 0.12, w * 0.22, h * 0.16, 0.5, '#fbf3dc', INK, 0.9); dot(x, a - w * 0.22, b + h * 0.19, 1.8 * z, '#e8604c', 0); mark(x, [[a - w * 0.33, b + h * 0.36], [a - w * 0.12, b + h * 0.35]], '#f2c14e', 2 * z); return;
    }
    for (const q of [0.07, 0.105, 0.14]) mark(x, [[a + w * 0.24, b + h * q], [a + w * 0.7, b + h * q]], dark(c, 0.52), 1.5 * z);
    for (const q of [0.87, 0.905]) mark(x, [[a + w * 0.24, b + h * q], [a + w * 0.7, b + h * q]], dark(c, 0.52), 1.5 * z);
    box(x, a + w * 0.3, b + h * 0.2, w * 0.36, h * 0.062, 1, '#f1ead6', INK, 0.9); if (u > 50) word(x, n, a + w * 0.48, b + h * 0.232, 5.4 * z, INK, 700);
    box(x, a + w * 0.62, b + h * 0.43, w * 0.17, h * 0.13, 1.4, '#c9d3df', INK, 1); dot(x, a + w * 0.7, b + h * 0.59, 2.6 * z, '#e9c85d', INK, 1);
    if (kind === 1) art2(x, a + w * 0.4, b + h * 0.72, z, n);
    if (kind === 3) poly(x, [[a + w * 0.7, b + h * 0.93], [a + w * 1.02, b + h * 0.93], [a + w * 1.04, b + h * 1.04], [a + w * 1.3, b + h * 1.06, a + w * 1.24, b + h * 1.1], [a + w * 0.74, b + h * 1.1]], '#f6f3ea', INK, 1.1), mark(x, [[a + w * 0.74, b + h * 0.965], [a + w * 1.0, b + h * 0.965]], '#e8604c', 1.8 * z);
  }
  function art2(x, a, b, z, n) { if (n % 2) { dot(x, a, b, 4.6 * z, '#ffd24d', INK, 1); dot(x, a - 1.6 * z, b - 1 * z, 0.7 * z, INK, 0); dot(x, a + 1.6 * z, b - 1 * z, 0.7 * z, INK, 0); mark(x, [[a - 2 * z, b + 1.3 * z], [a, b + 3 * z, a + 2 * z, b + 1.3 * z]], INK, 0.9); } else { poly(x, [[a, b - 5 * z], [a + 4.4 * z, b + 3 * z], [a - 4.4 * z, b + 3 * z]], '#e8604c', INK, 1); } }
  function door(x, a, b, w, h, num, u, nar) {
    const z = u / 60; box(x, a - 5 * z, b - 5 * z, w + 10 * z, h + 5 * z, 2, '#8c5a2c', INK, 1.6); box(x, a, b, w, h, 1, '#d38f47', INK, 1.4);
    for (const q of [0.14, 0.3, 0.72, 0.9]) mark(x, [[a + w * q, b + h * 0.56], [a + w * (q + 0.02), b + h * 0.72, a + w * q, b + h * 0.93]], '#b97733', 1.1);
    box(x, a + w * 0.17, b + h * 0.09, w * 0.66, h * 0.36, 2, '#9fd3e6', INK, 1.5);
    x.save(); rr(x, a + w * 0.17, b + h * 0.09, w * 0.66, h * 0.36, 2); x.clip(); x.fillStyle = '#2f5d50'; x.fillRect(a + w * 0.22, b + h * 0.13, w * 0.5, h * 0.17); mark(x, [[a + w * 0.28, b + h * 0.27], [a + w * 0.42, b + h * 0.17], [a + w * 0.52, b + h * 0.24], [a + w * 0.66, b + h * 0.16]], '#e8f3ee', 1.3 * z); x.fillStyle = '#6b8fa3'; x.fillRect(a + w * 0.17, b + h * 0.39, w * 0.66, h * 0.08);
    poly(x, [[a + w * 0.58, b], [a + w * 0.76, b], [a + w * 0.42, b + h * 0.5], [a + w * 0.24, b + h * 0.5]], 'rgba(255,255,255,.26)', 0); x.restore(); box(x, a + w * 0.17, b + h * 0.09, w * 0.66, h * 0.36, 2, 0, INK, 1.5);
    dot(x, a + w * 0.87, b + h * 0.55, 3.1 * z, '#f0cf62', INK, 1.1); box(x, a + w * 0.1, b + h * 0.91, w * 0.8, h * 0.07, 1, '#c5ccd6', INK, 1);
    box(x, a + w * 0.2, b + h * 0.505, w * 0.56, h * 0.09, 1.5, '#1f3a5c', INK, 1); word(x, num, a + w * 0.48, b + h * 0.552, Math.max(7.5, 8.6 * z), '#fff', 800);
  }
  const FLOOR = ['#e3d6bd', '#cdbd9f'];
  function hall(x, W, top, floor, end, u, nar) {
    const z = u / 60, H = floor - top, ceil = nar ? 9 : 13, lh = 1.56 * u, lw = 0.43 * u;
    /* wall, ceiling and lights */
    x.fillStyle = '#f0e2c2'; x.fillRect(0, top, W, H); x.fillStyle = '#e6d4ac'; x.fillRect(0, top + ceil, W, 5 * z); x.fillStyle = '#c9d0d8'; x.fillRect(0, top, W, ceil); mark(x, [[0, top + ceil], [W, top + ceil]], INK, 1.6);
    x.strokeStyle = 'rgba(20,32,46,.25)'; x.lineWidth = 1; for (let i = 0; i < W; i += 34 * z) { x.beginPath(); x.moveTo(i, top); x.lineTo(W / 2 + (i - W / 2) * 0.96, top + ceil); x.stroke(); }
    const lamps = nar ? [0.25, 0.75] : [0.14, 0.38, 0.62, 0.86]; for (const q of lamps) { const a = W * q, w = 38 * z; const g = x.createLinearGradient(0, top + ceil, 0, floor); g.addColorStop(0, 'rgba(255,252,224,.5)'); g.addColorStop(1, 'rgba(255,252,224,0)'); poly(x, [[a - w, top + ceil], [a + w, top + ceil], [a + w * 1.9, floor], [a - w * 1.9, floor]], g, 0); poly(x, [[a - w, top + 2], [a + w, top + 2], [a + w * 0.93, top + ceil - 1], [a - w * 0.93, top + ceil - 1]], '#fffdf0', INK, 1.3); }
    /* a stripe in the school colours over the lockers */
    const ly = floor - lh - 3 * z; x.fillStyle = '#3f7fb8'; x.fillRect(0, ly - 13 * z, W, 6 * z); x.fillStyle = '#f2b84b'; x.fillRect(0, ly - 6.4 * z, W, 2.6 * z);
    /* from the middle outward: notice board and fountain, lockers, a classroom door, lockers to the edge */
    const c = W / 2, half = 0.98 * u, dw = 0.86 * u, dh = 1.86 * u, n1 = nar ? 3 : 5; let num = 101; const cols = ['#3d87b8', '#4695c6'];
    const run = (a, n, dir, first) => { for (let i = 0; i < n; i++) { const L = dir > 0 ? a + i * lw : a - (i + 1) * lw; const k = first + i; locker(x, L, ly, lw, lh, cols[k % 2], num++, 0, u); } };
    const kinds = [];
    const put = (a, n, dir, special) => { for (let i = 0; i < n; i++) { const L = dir > 0 ? a + i * lw : a - (i + 1) * lw; kinds.push([L, i, special[i] || 0, num++]); } };
    put(c + half, n1, 1, nar ? { 1: 1 } : { 1: 1, 3: 3 }); put(c - half, n1, -1, nar ? { 1: 2 } : { 0: 1, 2: 2 }); const o1 = c + half + n1 * lw, o2 = c - half - n1 * lw, pad = 9 * z;
    const rest = Math.ceil((W - o1 - dw - 2 * pad) / lw) + 1; put(o1 + dw + 2 * pad, Math.max(0, rest), 1, { 1: 1 }); put(o2 - dw - 2 * pad, Math.max(0, rest), -1, { 2: 3, 1: 1 });
    /* open ones last, so their doors lie over their neighbours */
    kinds.sort((a, b) => (a[2] === 2) - (b[2] === 2)).forEach(([L, i, k, n]) => locker(x, L, ly, lw, lh, cols[i % 2], n, k, u));
    /* the top edge of the lockers */
    for (const [a, b] of [[c + half, o1], [o2, c - half], [o1 + dw + 2 * pad, W + 4], [-4, o2 - dw - 2 * pad]]) if (b > a) { box(x, a - 1, ly - 4 * z, b - a + 2, 5 * z, 1, '#2c6791', INK, 1.4); }
    door(x, o1 + pad, floor - dh, dw, dh, '112', u, nar); door(x, o2 - pad - dw, floor - dh, dw, dh, '107', u, nar);
    /* the notice board */
    const bw = 1.72 * u, bh = 0.86 * u, bx = c - bw / 2, by = floor - 1.78 * u; box(x, bx - 4 * z, by - 4 * z, bw + 8 * z, bh + 8 * z, 2, '#8c5a2c', INK, 1.7); box(x, bx, by, bw, bh, 1, '#d8a566', INK, 1.2);
    x.fillStyle = 'rgba(120,72,30,.35)'; let s = 7; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 60; i++) x.fillRect(bx + 2 + rnd() * (bw - 4), by + 2 + rnd() * (bh - 4), 1.2, 1.2);
    const paper = (a, b, w, h, col, turn, fn) => { x.save(); x.translate(a + w / 2, b + h / 2); x.rotate(turn * RAD); x.fillStyle = 'rgba(60,34,12,.35)'; x.fillRect(-w / 2 + 1.5, -h / 2 + 2, w, h); box(x, -w / 2, -h / 2, w, h, 0.6, col, INK, 1.1); fn(w, h); dot(x, 0, -h / 2 + 2.6 * z, 1.9 * z, '#e8604c', INK, 0.8); x.restore(); };
    paper(bx + 4 * z, by + 6 * z, 47 * z, 41 * z, '#fffdf4', -3, (w, h) => { if (!nar) { word(x, 'NO', 0, -h * 0.17, 11 * z, '#c33a2c', 900); word(x, 'RUNNING', 0, h * 0.09, 8.8 * z, INK, 900); word(x, '(scooters ok)', 0, h * 0.34, 6.6 * z, '#42536a', 700); } else { dot(x, 0, 1.5, 8, 0, '#c33a2c', 2.2); mark(x, [[-5.6, -4], [5.6, 7]], '#c33a2c', 2.2); mark(x, [[0, -4], [0, 2], [-3, 6], [0, 2], [3, 5]], INK, 1.6); } });
    paper(bx + 55 * z, by + 5 * z, 25 * z, 21 * z, '#bfe3f2', 4, (w, h) => { mark(x, [[-w * 0.36, h * 0.3], [-w * 0.36, -h * 0.22], [-w * 0.36, h * 0.3], [w * 0.36, h * 0.3]], INK, 1.1); for (const [i, v] of [[-0.2, 0.2], [0, 0.4], [0.2, 0.3]]) { x.fillStyle = '#3d87b8'; x.fillRect((i - 0.07) * w, (0.3 - v) * h, 0.14 * w, v * h); } });
    paper(bx + 56 * z, by + 28 * z, 22 * z, 20 * z, '#ffe08a', -5, (w, h) => { for (const q of [-0.12, 0.1, 0.3]) mark(x, [[-w * 0.34, h * q], [w * (q > 0.2 ? 0.1 : 0.34), h * q]], '#8a6a1c', 1.2); });
    paper(bx + 81 * z, by + 12 * z, 18 * z, 27 * z, '#f7c9c2', 3, (w, h) => { dot(x, 0, -h * 0.06, 4.6 * z, '#fff', INK, 1); mark(x, [[-2.6 * z, -h * 0.06], [2.6 * z, -h * 0.06]], INK, 0.9); mark(x, [[-w * 0.3, h * 0.28], [w * 0.3, h * 0.28]], INK, 1.1); });
    /* a water fountain and a recycling bin under it */
    const fx = c - 26 * z, fy = floor - 0.72 * u; box(x, fx - 15 * z, fy + 6 * z, 30 * z, 23 * z, 3, '#b9c4d1', INK, 1.5); poly(x, [[fx - 19 * z, fy], [fx + 19 * z, fy], [fx + 16 * z, fy + 9 * z], [fx - 16 * z, fy + 9 * z]], '#dfe6ee', INK, 1.5); mark(x, [[fx - 8 * z, fy - 1], [fx - 8 * z, fy - 6 * z], [fx - 3 * z, fy - 6 * z]], INK, 3.4 * z); mark(x, [[fx - 8 * z, fy - 1], [fx - 8 * z, fy - 6 * z], [fx - 3 * z, fy - 6 * z]], '#eef3f8', 1.5 * z); for (const q of [0, 5, 10]) mark(x, [[fx - 6 * z + q * z, fy + 15 * z], [fx - 6 * z + q * z, fy + 23 * z]], '#7f8c9c', 1.3);
    const rx = c + 26 * z; poly(x, [[rx - 13 * z, floor - 0.52 * u], [rx + 13 * z, floor - 0.52 * u], [rx + 10.5 * z, floor + 1], [rx - 10.5 * z, floor + 1]], '#3a86d0', INK, 1.5); box(x, rx - 15 * z, floor - 0.58 * u, 30 * z, 5 * z, 1.5, '#2c6cae', INK, 1.4); poly(x, [[rx - 5 * z, floor - 0.58 * u], [rx - 3 * z, floor - 0.72 * u], [rx + 4 * z, floor - 0.7 * u], [rx + 6 * z, floor - 0.58 * u]], '#fff', INK, 1.1); poly(x, [[rx, floor - 0.38 * u], [rx + 5 * z, floor - 0.23 * u], [rx - 5 * z, floor - 0.23 * u]], 0, '#fff', 2 * z);
    /* a little haze, so that Mr. Li stands out from the wall */
    x.fillStyle = 'rgba(244,236,216,.2)'; x.fillRect(0, top + ceil + 1, W, H - ceil);
    /* baseboard, then a shiny floor in perspective */
    x.fillStyle = '#5b4a3a'; x.fillRect(0, floor - 3 * z, W, 4 * z); mark(x, [[0, floor + 1], [W, floor + 1]], INK, 1.6);
    x.save(); x.beginPath(); x.rect(0, floor + 1.5, W, end - floor); x.clip(); x.fillStyle = FLOOR[0]; x.fillRect(0, floor, W, end - floor);
    const rows = [0, 0.12, 0.3, 0.58, 1], fh = end - floor, vx = i => W / 2 + i * 21 * z; for (let r = 0; r < 4; r++) { const a = floor + rows[r] * fh, b = floor + rows[r + 1] * fh, p = 1 + rows[r] * 1.5, q = 1 + rows[r + 1] * 1.5; for (let i = -40; i < 40; i++) if ((i + r) % 2) poly(x, [[W / 2 + i * 21 * z * p, a], [W / 2 + (i + 1) * 21 * z * p, a], [W / 2 + (i + 1) * 21 * z * q, b], [W / 2 + i * 21 * z * q, b]], FLOOR[1], 0); }
    for (const q of lamps) { x.fillStyle = 'rgba(255,255,245,.4)'; x.beginPath(); x.ellipse(W / 2 + (W * q - W / 2) * 1.1, floor + fh * 0.3, 36 * z, fh * 0.13, 0, 0, TAU); x.fill(); } const g = x.createLinearGradient(0, floor, 0, floor + fh * 0.5); g.addColorStop(0, 'rgba(61,110,150,.42)'); g.addColorStop(1, 'rgba(61,110,150,0)'); x.fillStyle = g; x.fillRect(0, floor, W, fh * 0.5); x.restore();
    /* a school bag against the lockers */
    if (!nar) { const a = o1 - 0.3 * u, b = floor + 5; poly(x, [[a - 14 * z, b], [a - 15 * z, b - 17 * z, a - 11 * z, b - 24 * z], [a, b - 30 * z, a + 11 * z, b - 24 * z], [a + 15 * z, b - 17 * z, a + 14 * z, b]], '#7d4fb0', INK, 1.6); box(x, a - 9 * z, b - 12.5 * z, 18 * z, 11 * z, 3, '#9a6fcb', INK, 1.3); mark(x, [[a - 5 * z, b - 26 * z], [a, b - 33 * z, a + 5 * z, b - 26 * z]], INK, 2.2 * z); mark(x, [[a - 7 * z, b - 9 * z], [a + 7 * z, b - 9 * z]], INK, 1); mark(x, [[a - 9 * z, b - 19 * z], [a, b - 22 * z, a + 9 * z, b - 19 * z]], '#55317f', 1.5); }
  }
  /* the wall clock: its hand goes round once in a ride */
  function clock(x, a, b, r, f) { dot(x, a, b, r, '#fff', INK, 2); for (let i = 0; i < 12; i++) { const q = i * TAU / 12; mark(x, [[a + r * 0.72 * Math.cos(q), b + r * 0.72 * Math.sin(q)], [a + r * 0.84 * Math.cos(q), b + r * 0.84 * Math.sin(q)]], INK, i % 3 ? 0.9 : 1.7); } mark(x, [[a, b], [a - r * 0.36, b - r * 0.28]], INK, 2); mark(x, [[a, b], [a + r * 0.1, b - r * 0.6]], INK, 1.7); const q = -Math.PI / 2 + f * TAU; mark(x, [[a - r * 0.18 * Math.cos(q), b - r * 0.18 * Math.sin(q)], [a + r * 0.7 * Math.cos(q), b + r * 0.7 * Math.sin(q)]], '#d8392b', 1.4); dot(x, a, b, 1.7, '#d8392b', 0); }
  function ruler(x, px, y, h, nar) {
    const a = px(-10) - (nar ? 13 : 16), b = px(10) + (nar ? 13 : 16); x.fillStyle = 'rgba(40,28,14,.3)'; x.fillRect(a + 1, y + 2.5, b - a, h); box(x, a, y, b - a, h, 2.5, '#f4c65c', INK, 1.7); x.fillStyle = '#ffdc85'; x.fillRect(a + 2, y + 1.6, b - a - 4, 2.2);
    for (let q = -10; q <= 10; q++) { const big = nar ? q % 5 === 0 : q % 2 === 0; mark(x, [[px(q), y + 1], [px(q), y + (nar ? big ? 4 : 2.6 : big ? 6 : 4)]], INK, q ? big ? 1.6 : 1 : 2.4); if (big) word(x, Kit.minus(q) + (q ? '' : ' m'), px(q) + (q || nar ? 0 : 0), y + h - (nar ? 5.8 : 7), nar ? 11 : 12.5, INK, 800); }
  }

  /* ---------- Mr. Li ---------- */
  const joint = (a, b, p, q, z) => { const dx = b[0] - a[0], dy = b[1] - a[1], r = Math.min(Math.hypot(dx, dy), p + q - 1e-4), th = Math.atan2(dy, dx) + z * Math.acos(clamp((p * p + r * r - q * q) / (2 * p * r || 1), -1, 1)); return [a[0] + p * Math.cos(th), a[1] + p * Math.sin(th)]; };
  function limb(x, p, w, col, e) {
    const go = g => { x.beginPath(); p.forEach(([a, b], i) => { x.moveTo(a + w[i] / 2 + g, b); x.arc(a, b, w[i] / 2 + g, 0, TAU); if (i < p.length - 1) { const [c, d] = p[i + 1], l = Math.hypot(c - a, d - b) || 1, u = -(d - b) / l, v = (c - a) / l, r = w[i] / 2 + g, s = w[i + 1] / 2 + g; x.moveTo(a + u * r, b + v * r); x.lineTo(a - u * r, b - v * r); x.lineTo(c - u * s, d - v * s); x.lineTo(c + u * s, d + v * s); x.closePath(); } }); x.fill('nonzero'); };
    x.fillStyle = INK; go(e); x.fillStyle = col; go(0);
  }
  const SKIN = '#f0bd93', HAIR = '#1b1d26', TOP = '#4a5568', LEGS = '#3f62a0', SHOE = '#8a5530';
  const FACE = 'M-6.4 6Q-9.8 2 -9 -3Q-7 -10 1 -10Q8.2 -9.8 8.5 -2.4L8.7 -.6Q11.4 1.2 10.9 2.9Q10.3 3.9 8.8 3.5L8.9 6.4Q8 10.3 3.6 10.3Q-3 10.3 -6.4 6Z';
  const CUT = w => `M-6.6 5Q-11.2 2 -11.2 -4Q${-11.4 - w * 2} ${-11 - w * 0.6} ${-5 - w * 2.4} ${-12.8 - w}Q1 -15.2 6.8 -12.4Q11 -10 9.6 -5.4L8 -3.8L6.8 -6.2L5 -3.6L3.4 -6L1.4 -3.4L.1 -1.6L-.4 1L-1.9 .6L-2.4 -1.6L-4.7 -1L-4.4 3.6Q-6 3.8 -6.6 5Z`;
  function head(x, cx, cy, r, tilt, m, wind) {
    const e = clamp(r * 0.13, 1.2, 2.2) * 10 / r; x.save(); x.translate(cx, cy); x.scale(r / 10, r / 10); x.rotate(tilt * RAD); const E = l => art(x, l);
    E([[FACE, SKIN, INK, e], ['M-4.8 7.4Q0 10.2 4.4 9.6Q8.4 9.4 8.6 6.6Q4 8.4 -1 5.6Z', dark(SKIN, 0.88)], [CUT(Math.round(wind * 4) / 4), HAIR, INK, e], ['M-8 -5Q-6 -10 -1 -11M-4 -5Q-1 -9.4 4 -10.4M1.6 -6.4Q4 -8.8 7 -9.2', 0, '#5d6980', 1.1], ['M-4.6 1.6Q-4.6 -.8 -2.8 -.6Q-1.2 0 -1.8 2.4Q-2.4 4.4 -3.6 4Q-4.6 3.4 -4.6 1.6Z', SKIN, INK, e * 0.7]]);
    const brow = q => E([[q, 0, INK, 1.7]]);
    if (m === 'wow') { E([['M3.7 0A2.3 2.5 0 1 0 8.3 0A2.3 2.5 0 1 0 3.7 0Z', '#fff', INK, 0.9], ['M5.7 .2A.95 1 0 1 0 7.6 .2A.95 1 0 1 0 5.7 .2Z', INK]]); brow('M3.4 -5.2Q5.6 -6.8 7.8 -5.4'); }
    else if (m === 'strain') { E([['M4.2 -1.2L7 .3L4.4 1.7', 0, INK, 1.3]]); brow('M3.2 -3.8L8 -2.6'); }
    else if (m === 'sad') { E([['M4.2 .4Q5.8 1.8 7.4 .4', 0, INK, 1.4]]); brow('M3.4 -3.4Q5.4 -4.6 7.6 -4.2'); }
    else { E([['M4.9 0A1.15 1.35 0 1 0 7.2 0A1.15 1.35 0 1 0 4.9 0Z', INK]]); brow('M3.8 -3.7Q5.8 -4.9 7.8 -3.9'); }
    E([['M-3 -.4L3.2 -.8', 0, INK, 1.5], ['M3 -3L9 -3L9 2.4L3 2.4Z', m === 'wow' ? 0 : 'rgba(255,255,255,.35)', INK, 1.7], ['M8.8 -.8L10 -.6', 0, INK, 1.4]]);
    E([m === 'wow' ? ['M4 6.6Q4.2 4.6 6.2 4.8Q8 5 7.8 7Q7.4 9 5.8 8.8Q4.2 8.6 4 6.6Z', '#5b1d22', INK, 0.8] : m === 'strain' ? ['M2.8 5.2L8.2 4.8L8.2 7.4L3.2 7.8Z', '#fff', INK, 1] : m === 'sad' ? ['M4 7.6Q6 5.6 8 7', 0, INK, 1.3] : ['M3 5.2Q5.4 8.8 8.2 5.2Z', '#fff', INK, 1]]); x.restore();
  }
  /* a shoe on its ankle (a, b), with the toes p degrees down */
  const shoe = (x, a, b, p, u, col) => { x.save(); x.translate(a, b); x.rotate(p * RAD); const P = (p, q) => [p * u, (ANK - q) * u]; poly(x, [P(-0.075, 0.02), P(-0.08, 0.1), P(0.03, 0.115), [...P(0.07, 0.085), ...P(0.13, 0.075)], [...P(0.185, 0.07), ...P(0.185, 0.02)]], col, INK, 1.4); mark(x, [P(-0.085, 0.014), P(0.19, 0.014)], '#f1e7d2', Math.max(1.4, 0.028 * u)); mark(x, [P(-0.09, 0), P(0.195, 0)], INK, 1.2); x.restore(); };
  /* ---- legs, in metres of his own size: x forward from the middle of the scooter, y up from the floor.
     Thigh and shin are always BONE long and the knee always points forward. The hip comes down when a foot has to reach */
  const BONE = 0.45, ANK = 0.095, DECK = 0.115, TOE = 0.13, FAR = [0.07, DECK + ANK], REST = 1.03, LAND = 0.31, LAST = -0.43, HOME = -0.03;
  const ON = { deck: { x: -0.25, y: DECK + ANK, p: 0 } };
  /* a foot on the floor with its toe at T: the heel comes up as it is left behind */
  const planted = T => { const p = clamp((HOME - 0.04 - T) / 0.36, 0, 1) * 46, a = Math.atan2(ANK, -TOE) - p * RAD, r = Math.hypot(ANK, TOE); return { x: T + r * Math.cos(a), y: r * Math.sin(a), p }; };
  const reach = (hx, f) => f.y + Math.sqrt(Math.max(0, (BONE * 1.975) ** 2 - (hx - f.x) ** 2));
  const knee = (h, f) => { const dx = f[0] - h[0], dy = f[1] - h[1], r = Math.hypot(dx, dy), th = Math.atan2(dy, dx) + Math.acos(clamp(r / 2 / BONE, -1, 1)); return [h[0] + BONE * Math.cos(th), h[1] + BONE * Math.sin(th)]; };
  function legs() {
    let m = 'floor', T = HOME, q = 0, from = null, to = '', long = 0.3, rest = 0, hx = -0.06, hy = 0.96, foot = planted(T);
    const step = (d, s) => { from = foot; to = d; q = 0; long = s; m = 'step'; }, end = () => to === 'land' ? planted(LAND) : to === 'home' ? planted(HOME) : ON[to];
    return { step(dt, v, mode) {
      const still = v < 0.06; if (still && mode !== 'push') mode = 'idle';
      if (m === 'floor') { T -= v * dt; if (mode === 'brake') step('deck', 0.26); else if (T <= LAST) step(mode === 'push' ? 'land' : 'deck', mode === 'push' ? 0.3 : 0.34); else if (mode === 'idle' && Math.abs(T - HOME) > 0.12) step('home', 0.3); }
      else if (m === 'deck') { rest += dt; if (mode === 'brake') rest = 0; else if (mode === 'idle') step('home', 0.32); else if (mode === 'push' || rest > 0.7) step('land', 0.3); }
      if (m === 'step') { q = Math.min(1, q + dt / long); const e = end(), k = q * q * (3 - 2 * q), up = Math.sin(Math.PI * q); foot = { x: mix(from.x, e.x, k), y: mix(from.y, e.y, k) + up * (to === 'land' ? 0.13 : to === 'home' ? 0.07 : 0.09), p: mix(from.p, e.p, k) + up * (to === 'land' ? 14 : 5) }; if (q >= 1) { m = to === 'land' || to === 'home' ? 'floor' : to; T = to === 'land' ? LAND : HOME; rest = 0; } }
      else foot = m === 'floor' ? planted(T) : ON[m];
      const w = mode === 'brake' ? -0.13 : mode === 'push' ? -0.03 : -0.06; hx += (w - hx) * Math.min(1, dt * 8); const F = { x: FAR[0], y: FAR[1] }; hy += (Math.min(REST, mode === 'brake' ? 0.95 : REST) - hy) * Math.min(1, dt * 10); hy = Math.min(hy, reach(hx, foot), reach(hx, F));
      return this.pose = { hip: [hx, hy], near: [foot.x, foot.y], far: FAR, p: foot.p, on: m, T, knees: [knee([hx, hy], [foot.x, foot.y]), knee([hx, hy], FAR)] };
    }, pose: null };
  }
  /* the one rider of the game: how fast the floor goes by is read from his place in the picture, so a foot on the floor never slides */
  const auto = { legs: legs(), x: null, t: 0, roll: 0, v: 0 };
  function follow(at, o) { const t = o.t || 0, dt = clamp(t - auto.t, 0, 0.05), f = o.face < 0 ? -1 : 1, L = o.lean || 0; let go = auto.x === null ? 0 : (at - auto.x) * f; if (dt <= 0 && auto.legs.pose) { auto.t = t; auto.x = at; return auto.legs.pose; } if (Math.abs(go) > 3.6 * Math.max(dt, 0.001)) go = 0; auto.x = at; auto.t = t; auto.roll += go; go = Math.max(0, go); const v = go / Math.max(dt, 0.001); auto.legs.step(dt || 1 / 60, dt ? v : 0, v < 0.02 && Math.abs(L) < 0.06 ? 'idle' : L > 0.06 ? 'push' : L < -0.06 ? 'brake' : 'cruise'); return auto.legs.pose; }
  function rider(x, px, py, u, s, o = {}) {
    const L = o.lean || 0, t = o.t || 0, fist = o.fist || 0, z = u / 60, e = clamp(u * 0.026, 1.1, 1.8), P = (a, b) => [a * u, -b * u], turn = Math.abs(s) < 0.28 ? 0.28 * (s < 0 ? -1 : 1) : s;
    x.save(); x.translate(px, py); x.fillStyle = 'rgba(30,22,12,.34)'; x.beginPath(); x.ellipse(0, 1, 0.68 * u * Math.max(0.5, Math.abs(turn)), 0.075 * u, 0, 0, TAU); x.fill(); x.scale(turn, 1); x.lineJoin = x.lineCap = 'round';
    const R = 0.105, WX = [-0.5, 0.53], G = o.legs || follow(px / u, { ...o, face: s }), grip = P(0.36, 1.08), roll = o.legs ? o.roll || 0 : auto.roll;
    const hip = P(...G.hip), tilt = (9 + 9 * L) * RAD, tor = 0.5, nx = Math.sin(tilt), ny = Math.cos(tilt), at = (h, f) => [hip[0] + (nx * h + ny * f) * u, hip[1] - (ny * h - nx * f) * u];
    const sh = at(tor - 0.045, 0), sf = at(tor - 0.045, 0.035);
    const arm = (from, to, col, w) => { const q = joint(from, to, 0.3 * u, 0.3 * u, 1); limb(x, [from, q], [0.115 * u * w, 0.098 * u * w], col, e); limb(x, [q, to], [0.094 * u * w, 0.075 * u * w], col, e); dot(x, ...to, 0.056 * u, SKIN, INK, e); };
    const leg = (k, to, p, col, sole) => { limb(x, [hip, P(...k), P(...to)], [0.17 * u, 0.13 * u, 0.098 * u], col, e); shoe(x, ...P(...to), p, u, sole); };
    /* far side: arm to the bar, then the leg in front */
    arm(sf, [grip[0] + 0.035 * u, grip[1] - 0.012 * u], dark(TOP), 0.94);
    leg(G.knees[1], G.far, 0, dark(LEGS, 0.8), dark(SHOE, 0.85));
    /* scooter: fender, wheels, deck, stem and bar */
    poly(x, [P(-0.66, 0.2), [...P(-0.62, 0.27), ...P(-0.5, 0.262)], [...P(-0.4, 0.255), ...P(-0.36, 0.19)]], 0, INK, 5.2 * z, 1); poly(x, [P(-0.66, 0.2), [...P(-0.62, 0.27), ...P(-0.5, 0.262)], [...P(-0.4, 0.255), ...P(-0.36, 0.19)]], 0, '#e8503a', 2.4 * z, 1);
    for (const w of WX) { const [a, b] = P(w, R); dot(x, a, b, R * u, '#26303d', INK, 1.5); dot(x, a, b, R * u * 0.66, '#eef2f6', INK, 1); for (let i = 0; i < 3; i++) { const q = roll / R + i * TAU / 3; mark(x, [[a, b], [a + R * u * 0.6 * Math.cos(q), b + R * u * 0.6 * Math.sin(q)]], '#e8503a', 2 * z); } dot(x, a, b, R * u * 0.2, '#f2b84b', INK, 0.8); }
    const stem = (c, w) => mark(x, [P(0.53, R), P(0.485, 0.27), P(0.37, 1.06)], c, w * z); stem(INK, 8.4); stem('#e8503a', 5); mark(x, [P(0.482, 0.33), P(0.385, 1.0)], '#ff9a7e', 1.4 * z);
    poly(x, [P(-0.42, DECK), P(0.4, DECK), P(0.5, 0.29), P(0.525, 0.24), P(0.43, 0.05), P(-0.4, 0.05), P(-0.47, 0.085)], '#e8503a', INK, 1.6); mark(x, [P(-0.4, DECK - 0.002), P(0.36, DECK - 0.002)], '#2a333f', 2.6 * z);
    /* coffee in a holder on the stem, with a little steam */
    { const [a, b] = P(0.5, 0.78); poly(x, [[a - 4.4 * z, b - 7 * z], [a + 5 * z, b - 7 * z], [a + 3.8 * z, b + 5 * z], [a - 3.2 * z, b + 5 * z]], '#fff7e6', INK, 1.2); poly(x, [[a - 4 * z, b - 3 * z], [a + 4.6 * z, b - 3 * z], [a + 4.2 * z, b + 1.6 * z], [a - 3.6 * z, b + 1.6 * z]], '#a8683c', 0); box(x, a - 5.2 * z, b - 9.4 * z, 11 * z, 3 * z, 1, '#5b3a24', INK, 1); mark(x, [[a - 7 * z, b + 1.5 * z], [a - 2 * z, b + 1.5 * z]], INK, 2.4 * z); if (!Kit.reduce) { x.globalAlpha = 0.65; mark(x, [[a, b - 11 * z], [a + 2.5 * Math.sin(t * 5), b - 15 * z, a - 1 * z, b - 18 * z - Math.sin(t * 3)]], '#fff', 1.7 * z); x.globalAlpha = 1; } }
    /* the bar, seen from its end, with a bell and a lamp */
    mark(x, [P(0.33, 1.075), P(0.415, 1.085)], INK, 7 * z); mark(x, [P(0.33, 1.075), P(0.415, 1.085)], '#3b4757', 4 * z); { const [a, b] = P(0.44, 0.985); poly(x, [[a - 3 * z, b - 4 * z], [a + 4 * z, b - 5 * z], [a + 4 * z, b + 4 * z], [a - 3 * z, b + 3 * z]], '#c9d3df', INK, 1.1); mark(x, [[a + 4.3 * z, b - 4 * z], [a + 4.3 * z, b + 3 * z]], '#fff2a8', 2 * z); }
    /* near leg, body, head and near arm */
    leg(G.knees[0], G.near, G.p, LEGS, SHOE);
    limb(x, [at(tor - 0.02, 0.01), at(tor + 0.08, 0.025)], [0.1 * u, 0.095 * u], SKIN, e);
    poly(x, [at(-0.05, -0.1), [...at(0.2, -0.115), ...at(tor - 0.1, -0.13)], [...at(tor, -0.125), ...at(tor + 0.025, -0.045)], at(tor + 0.03, 0.065), [...at(tor - 0.01, 0.12), ...at(tor - 0.12, 0.118)], [...at(0.18, 0.105), ...at(-0.05, 0.09)]], TOP, INK, 1.6); if (u > 46) { mark(x, [at(-0.012, -0.095), at(-0.012, 0.088)], dark(TOP, 0.62), 1.2); mark(x, [at(tor + 0.012, -0.05), at(tor + 0.012, 0.07)], dark(TOP, 0.62), 1.3); mark(x, [at(0.14, 0.09), [...at(0.17, 0.03), ...at(0.12, -0.02)]], dark(TOP, 0.72), 1.1); }
    const hc = at(tor + 0.225, 0.045); head(x, hc[0], hc[1], 0.165 * u, (o.nod || 0) + 3 * L, o.mood || 'smile', o.wind || 0);
    if (o.mood === 'strain' && !Kit.reduce) art3(x, hc[0] - 0.1 * u, hc[1] - 0.24 * u, z);
    const to = fist ? [mix(grip[0], sh[0] + 0.4 * u, fist), mix(grip[1], sh[1] - 0.31 * u - 2 * z * Math.sin(t * 9), fist)] : grip; if (fist) { const q = joint(sh, to, 0.3 * u, 0.3 * u, 1); limb(x, [sh, q], [0.115 * u, 0.098 * u], TOP, e); limb(x, [q, to], [0.094 * u, 0.075 * u], TOP, e); dot(x, ...to, 0.062 * u, SKIN, INK, e); mark(x, [[to[0] - 1.4 * z, to[1] - 2 * z], [to[0] + 2 * z, to[1] - 2 * z]], INK, 0.9); } else arm(sh, grip, TOP, 1);
    x.restore();
  }
  const art3 = (x, a, b, z) => poly(x, [[a, b - 3 * z], [a + 3.4 * z, b + 2 * z, a, b + 4 * z], [a - 3.4 * z, b + 2 * z, a, b - 3 * z]], '#bfe9ff', INK, 0.9);

  /* ---------- things in the hallway ---------- */
  function copier(x, px, y, u, t, on) {
    const z = u / 60, P = (a, b) => [px + a * z, y - b * z]; x.fillStyle = 'rgba(30,22,12,.3)'; x.beginPath(); x.ellipse(px, y, 34 * z, 4 * z, 0, 0, TAU); x.fill();
    for (const q of [-22, 22]) dot(x, ...P(q, 2.5), 2.6 * z, '#39434f', INK, 1);
    box(x, ...P(-28, 50), 56 * z, 45 * z, 3, '#e9edf2', INK, 1.7); x.fillStyle = '#cfd6df'; x.fillRect(...P(18, 48.5), 8.6 * z, 42 * z);
    for (const b of [16, 28]) { box(x, ...P(-23, b), 38 * z, 9.5 * z, 1.5, '#d5dce5', INK, 1.1); mark(x, [P(-10, b - 4), P(2, b - 4)], '#5f6e80', 2.2 * z); }
    box(x, ...P(-24, 45), 34 * z, 12 * z, 1.5, '#3a4654', INK, 1.1);
    /* paper sliding out into the tray */
    const k = on ? (t * 1.4) % 1 : 0.35; poly(x, [P(-24, 36), P(-26 - 12 * k, 33 - 2 * k), P(-26 - 12 * k, 31.6 - 2 * k), P(-20, 34)], '#fff', INK, 1); mark(x, [P(-42, 28), P(-28, 32.5)], INK, 3.4 * z); mark(x, [P(-42, 28), P(-28, 32.5)], '#9aa7b6', 1.4 * z);
    box(x, ...P(-30, 58), 60 * z, 8.5 * z, 2.5, '#4a5a6e', INK, 1.6); poly(x, [P(-28, 58), P(-25, 64), P(12, 64), P(15, 58)], '#dfe5ec', INK, 1.4); poly(x, [P(17, 58), P(19, 66), P(28, 64), P(28, 58)], '#4a5a6e', INK, 1.3); box(x, ...P(19.6, 63.6), 7 * z, 3.6 * z, 0.8, on ? '#7df0a5' : '#8fd8f2', INK, 0.8);
    if (on) { x.globalAlpha = 0.5 + 0.5 * Math.sin(t * 8); mark(x, [P(-24, 65.6), P(12, 65.6)], '#d8ffe0', 2.4 * z); x.globalAlpha = 1; }
  }
  function mats(x, px, y, u, s, hit) { const w = 0.34 * u, h = 0.95 * u; for (let i = 0; i < 3; i++) { const a = px + s * i * w * 0.52 + s * hit * 3 * (3 - i); box(x, s > 0 ? a : a - w * 0.5, y - h, w * 0.5, h, 4, ['#2f6fc0', '#3a7fd4', '#2f6fc0'][i], INK, 1.6); const m = a + s * w * 0.25; mark(x, [[m, y - h * 0.86], [m, y - h * 0.12]], 'rgba(255,255,255,.35)', 1.6); mark(x, [[m - 3, y - h * 0.66], [m + 3, y - h * 0.66]], '#f2b84b', 3); mark(x, [[m - 3, y - h * 0.3], [m + 3, y - h * 0.3]], '#f2b84b', 3); } }

  /* ---------- a vector arrow with a dark edge ---------- */
  function arrow(x, px, y, len, ch, c, W, nar) {
    const s = nar ? 16 : 18, d = Math.sign(len), w = nar ? 5 : 6, L = Math.abs(len), h = Math.min(13, L * 0.75), a = h * 0.66, ex = px + len; x.beginPath(); x.moveTo(px, y - w / 2); x.lineTo(ex - d * h, y - w / 2); x.lineTo(ex - d * h, y - a); x.lineTo(ex, y); x.lineTo(ex - d * h, y + a); x.lineTo(ex - d * h, y + w / 2); x.lineTo(px, y + w / 2); x.closePath(); x.lineJoin = 'round'; x.strokeStyle = INK; x.lineWidth = 4.4; x.stroke(); x.fillStyle = c; x.fill();
    let tx = ex + d * 13; if (tx < 12 || tx > W - 12) tx = px - d * 13; letter(x, ch, tx, y + 1, c, s);
  }
  function letter(x, ch, tx, y, c, s) { x.font = '800 ' + s + 'px ' + FONT; const w = x.measureText(ch).width, a = tx - w / 2, ay = y - s * 0.5; x.textAlign = 'left'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = 4.6; x.strokeStyle = INK; x.strokeText(ch, a, y); x.fillStyle = c; x.fillText(ch, a, y); for (const [col, q] of [[INK, 4.6], [c, 1.7]]) { x.strokeStyle = col; x.lineWidth = q; x.lineCap = 'round'; x.beginPath(); x.moveTo(a, ay); x.lineTo(a + w + 1, ay); x.moveTo(a + w - 2.4, ay - 3); x.lineTo(a + w + 1, ay); x.lineTo(a + w - 2.4, ay + 3); x.stroke(); } }
  return { INK, BONE, legs, auto, hall, clock, ruler, rider, copier, mats, arrow, letter, box, mark, dot, word, poly };
})();
