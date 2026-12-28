/* River scenery seen from above: water, banks, sand, trees, grass and a dock.
   Everything is drawn once onto hidden pictures and then only slid along, so each frame costs a few copies.
   River.scene(x, o) draws it all. o: W, H (picture), yT, yB (the two water lines), foot (bottom of the south bank),
   k (pixels per metre), X (shore metres to pixels), flow (pixels the water has moved on screen), cur (current in m/s), nar (phone).
   River.dock(x, px, yB, nar) draws the dock at px. River.boat, River.wake and River.log draw what moves. The scenery is kept paler than the boat, paths and labels on purpose. */
window.River = (() => {
  const TAU = Math.PI * 2, SPAN = 200, store = {};
  const G = { grass: '#23402f', light: '#294a36', dark: '#1e3829', tuft: '#3f6e4c', tree: '#2c6241', tree2: '#2a5a46', edge: '#4a8a61', vein: '#3d7a53', shade: '#193123',
    sand: '#a08f66', sand2: '#b3a277', grain: '#84744f', wet: '#7d7050', foam: 'rgba(214,236,246,.34)', stone: '#7d8791', stoneE: '#a9b3bc', deep: '#12405c', shallow: '#1c566f', wood: '#94744a', wood2: '#a58457', woodE: '#5f4727' };
  const rnd = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  /* a hidden picture w by h, kept until its key changes */
  function sheet(name, key, w, h, s, paint) {
    const q = store[name] || (store[name] = { c: document.createElement('canvas') });
    if (q.key !== key) { q.key = key; q.c.width = Math.max(1, Math.round(w * s)); q.c.height = Math.max(1, Math.round(h * s)); const x = q.c.getContext('2d'); x.setTransform(s, 0, 0, s, 0, 0); x.clearRect(0, 0, w, h); x.lineJoin = x.lineCap = 'round'; paint(x, w, h); }
    return q.c;
  }
  /* copies on whole screen pixels, so nothing blurs and no joins show */
  function put(x, c, px, py, s) { x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(c, Math.round(px * s), Math.round(py * s)); x.restore(); }
  function repeat(x, c, px, py, s, W) { const w = c.width, end = W * s; let a = Math.round(px * s) % w; if (a > 0) a -= w; x.save(); x.setTransform(1, 0, 0, 1, 0, 0); for (; a < end; a += w) x.drawImage(c, a, Math.round(py * s)); x.restore(); }
  const blob = (x, px, py, r, n, d, turn) => { x.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU, q = r * (1 + d * Math.cos(n * a + turn)); x[i ? 'lineTo' : 'moveTo'](px + q * Math.cos(a), py + q * Math.sin(a)); } x.closePath(); };
  function tree(x, px, py, r, pine, a) {
    x.lineWidth = Math.max(0.8, r * 0.1);
    if (pine) { const star = (R, q, t) => { x.beginPath(); for (let i = 0; i < 20; i++) { const u = t + i / 20 * TAU, v = i % 2 ? R * q : R; x[i ? 'lineTo' : 'moveTo'](px + v * Math.cos(u), py + v * Math.sin(u)); } x.closePath(); };
      star(r * 1.06, 0.72, a); x.fillStyle = G.tree2; x.strokeStyle = G.edge; x.fill(); x.stroke(); star(r * 0.62, 0.62, a + 0.2); x.strokeStyle = G.vein; x.stroke(); x.fillStyle = G.edge; x.beginPath(); x.arc(px, py, r * 0.1, 0, TAU); x.fill(); }
    else { blob(x, px, py, r, 7, 0.09, a); x.fillStyle = G.tree; x.strokeStyle = G.edge; x.fill(); x.stroke(); x.strokeStyle = G.vein; for (let i = 0; i < 5; i++) { const u = a + i / 5 * TAU, cx = px + r * 0.5 * Math.cos(u), cy = py + r * 0.5 * Math.sin(u); x.beginPath(); x.arc(cx, cy, r * 0.26, u - 1.1, u + 1.1); x.stroke(); } }
  }
  const tuft = (x, px, py, h, c) => { x.strokeStyle = c; x.lineWidth = 1; x.beginPath(); for (const d of [-0.55, 0, 0.55]) { x.moveTo(px + d * 2, py); x.quadraticCurveTo(px + d * h * 0.4, py - h * 0.6, px + d * h * 0.9, py - h * (1 - Math.abs(d) * 0.35)); } x.stroke(); };
  const stone = (x, px, py, r, a) => { blob(x, px, py, r, 3, 0.12, a); x.fillStyle = G.stone; x.fill(); x.strokeStyle = G.stoneE; x.lineWidth = 0.9; x.stroke(); };
  /* anything near one end of a repeating sheet is drawn at the other end too */
  const wrap = (w, px, r, draw) => { draw(px); if (px < r) draw(px + w); if (px > w - r) draw(px - w); };

  function ground(x, w, h, R) {
    x.fillStyle = G.grass; x.fillRect(0, 0, w, h);
    for (let i = 0; i < w / 26; i++) { const px = R() * w, py = R() * h, r = 7 + R() * 13, c = i % 2 ? G.light : G.dark, n = 2 + Math.floor(R() * 3), a = R() * TAU; wrap(w, px, 30, q => { x.save(); x.translate(q, py); x.scale(1.7, 0.6); blob(x, 0, 0, r, n, 0.14, a); x.fillStyle = c; x.fill(); x.restore(); }); }
  }
  /* sand from the straight water line back to a wandering edge; depth(px) is how wide it is. up = +1 south bank, -1 north bank */
  function sand(x, w, y0, up, depth, R) {
    const edge = e => { x.beginPath(); x.moveTo(-4, y0); for (let a = -4; a <= w + 4; a += 4) x.lineTo(a, y0 + up * (depth(a) + e)); x.lineTo(w + 4, y0); x.closePath(); };
    edge(0); x.fillStyle = G.sand; x.fill(); edge(-3.5); x.fillStyle = G.sand2; x.fill();
    for (let i = 0; i < w / 3.2; i++) { const px = R() * w, d = depth(px), py = y0 + up * (3.5 + R() * Math.max(0, d - 5)); x.fillStyle = R() < 0.75 ? G.grain : '#cdbf98'; x.fillRect(px, py, R() < 0.25 ? 1.9 : 1.1, 1.1); }
    x.fillStyle = G.wet; x.fillRect(0, up > 0 ? y0 : y0 - 3, w, 3);
  }
  /* the water next to a bank: small curls of foam along the water line, which stays straight */
  function foam(x, w, y, R, up) { x.strokeStyle = G.foam; x.lineWidth = 1.2; x.beginPath(); for (let a = 1; a < w - 8;) { const L = Math.min(w - 1 - a, 7 + R() * 13); x.moveTo(a, y); x.quadraticCurveTo(a + L / 2, y + up * (1.6 + R() * 2.6), a + L, y); a += L + (R() < 0.2 ? 5 + R() * 9 : 0.5); } x.stroke(); }

  function north(x, w, h, nar) {
    const R = rnd(71), sea = 6, y0 = h - sea; x.save(); x.beginPath(); x.rect(0, 0, w, y0); x.clip(); ground(x, w, y0, R);
    sand(x, w, y0, -1, a => 12.4 + 0.7 * Math.sin(a / w * TAU * 9) + 0.5 * Math.sin(a / w * TAU * 23), R);
    const low = nar ? 17 : 20, T = [];
    for (let a = 0; a < w - 6; a += (nar ? 11 : 14) + R() * (nar ? 13 : 19)) { const r = nar ? 5 + R() * 3.6 : 6.5 + R() * 5.5; T.push([a, Math.min(low - r * 1.1, -2 + R() * 13), r, R() < 0.45, R() * TAU]); }
    x.fillStyle = G.shade; for (const [a, b, r] of T) wrap(w, a, 16, q => { x.beginPath(); x.arc(q + r * 0.16, b + r * 0.16, r * 1.02, 0, TAU); x.fill(); });
    T.sort((a, b) => a[1] - b[1]); for (const [a, b, r, p, u] of T) wrap(w, a, 16, q => tree(x, q, b, r, p, u));
    x.restore(); foam(x, w, y0 + 1.2, R, 1);
  }
  function south(x, w, h, nar, k) {
    const R = rnd(29), sea = 6, y0 = sea, hump = (a, m, half, d) => { let u = a / k - m; u = ((u + SPAN / 2) % SPAN + SPAN) % SPAN - SPAN / 2; return Math.abs(u) < half ? d * (0.5 + 0.5 * Math.cos(u / half * Math.PI)) : 0; };
    /* a wide beach beside the shoal and another farther east; narrow at the dock, which is at 0 */
    const depth = a => 6.6 + hump(a, -62, 40, 20) + hump(a, 98, 34, 15) + 0.6 * Math.sin(a / w * TAU * 11);
    const near = a => { const q = ((a + w / 2) % w + w) % w - w / 2; return q > -30 && q < 74; };
    x.save(); x.beginPath(); x.rect(0, y0, w, h - y0); x.clip(); x.translate(0, y0); ground(x, w, h - y0, R); x.translate(0, -y0); sand(x, w, y0, 1, depth, R);
    /* grass along the back of the sand, then stones on the beaches, then low bushes, all above the caption */
    for (let i = 0; i < w / 9; i++) { const a = R() * w, d = depth(a), b = y0 + d + 5 + R() * 9; if (b < y0 + 33 && !near(a)) wrap(w, a, 6, q => tuft(x, q, b, 4.5 + R() * 2.5, G.tuft)); }
    for (let i = 0; i < (nar ? 14 : 26); i++) { const a = R() * w, d = depth(a); if (d > 13) { const b = y0 + 6 + R() * (d - 12); stone(x, a, b, 1.3 + R() * 1.7, R() * TAU); } }
    for (let a = 8; a < w - 8; a += 24 + R() * 34) { const r = nar ? 4.4 + R() * 1.6 : 5 + R() * 2.4, b = y0 + 33 - r * 1.15; if (near(a) || depth(a) > b - y0 - r - 1) continue; x.fillStyle = G.shade; x.beginPath(); x.arc(a + 1, b + 1, r, 0, TAU); x.fill(); tree(x, a, b, r, R() < 0.35, R() * TAU); }
    x.restore(); foam(x, w, y0 - 1.2, R, -1);
  }
  /* a shoal beside the west beach: sand just under the water, clear of every path the boat can take */
  function shoal(x, w, h) {
    const R = rnd(13), shape = (q, c) => { x.beginPath(); x.moveTo(w * (0.5 - q * 0.5), h); x.bezierCurveTo(w * (0.5 - q * 0.42), h * (1 - q * 0.5), w * (0.5 - q * 0.3), h * (1 - q * 0.95), w * (0.5 - q * 0.08), h * (1 - q * 0.84)); x.bezierCurveTo(w * (0.5 + q * 0.08), h * (1 - q * 0.76), w * (0.5 + q * 0.12), h * (1 - q * 0.5), w * (0.5 + q * 0.26), h * (1 - q * 0.42)); x.bezierCurveTo(w * (0.5 + q * 0.38), h * (1 - q * 0.36), w * (0.5 + q * 0.42), h * (1 - q * 0.1), w * (0.5 + q * 0.5), h); x.closePath(); x.fillStyle = c; x.fill(); };
    shape(1, 'rgba(96,150,148,.28)'); shape(0.78, 'rgba(146,160,126,.42)'); shape(0.54, 'rgba(176,164,120,.62)');
    x.strokeStyle = 'rgba(226,232,206,.32)'; x.lineWidth = 1; for (let i = 0; i < 5; i++) { const a = w * (0.36 + R() * 0.22), b = h * (0.5 + i * 0.09), L = 5 + R() * 6; x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(a + L / 2, b - 2, a + L, b); x.stroke(); }
  }
  /* Water marks that ride with the current: ripples, drawn once, and streaks, whose length follows the current
     and whose front end is the thick one. marks() lists where they go, the same every time. */
  const marks = (w, h, nar) => { const key = [w, h, nar].join(); if (store.m && store.m.key === key) return store.m; const R = rnd(47), rows = Math.max(9, Math.round(h / (nar ? 22 : 27))), per = Math.max(2, Math.round(w / (nar ? 96 : 118))), m = { key, rip: [], str: [] };
    for (let r = 0; r < rows; r++) for (let i = 0; i < per; i++) { const q = [((i + R() * 0.8) / per + r * 0.381) % 1 * w, (r + 0.28 + R() * 0.44) / rows * h, R(), 0.6 + R() * 0.55]; ((r + i) % 2 ? m.rip : m.str).push(q); }
    return store.m = m; };
  function ripples(x, w, h, nar) {
    x.strokeStyle = 'rgba(178,220,240,.24)'; x.lineWidth = 1.5;
    for (const [px, py, kind, z] of marks(w, h, nar).rip) wrap(w, px, 40, q => { x.beginPath(); x.moveTo(q, py); x.quadraticCurveTo(q + 5 * z, py - 4 * z, q + 11 * z, py); x.quadraticCurveTo(q + 16 * z, py + 3.4 * z, q + 22 * z, py); if (kind > 0.45) { x.moveTo(q + 7 * z, py + 6.5 * z); x.quadraticCurveTo(q + 12 * z, py + 3.4 * z, q + 17 * z, py + 6.5 * z); } x.stroke(); });
  }
  function streaks(x, w, h, cur, nar, flow, y0, W) {
    const L0 = cur * (nar ? 11 : 16), b = 1.5 + 0.25 * cur; if (L0 < 1) return; const off = (flow % w + w) % w - w, list = marks(w, h, nar).str;
    for (const pale of [true, false]) { x.fillStyle = pale ? 'rgba(178,220,240,.2)' : 'rgba(8,38,60,.42)'; x.beginPath();
      for (const [px, py, kind, z] of list) if (kind > 0.5 === pale) { const L = L0 * z + 5, y = y0 + py; for (let q = off + px; q < W + L; q += w) if (q > -4) { x.moveTo(q - L, y + 1); x.quadraticCurveTo(q - L * 0.4, y - b, q, y - b * 0.8); x.quadraticCurveTo(q + b * 1.6, y, q, y + b * 0.8); x.quadraticCurveTo(q - L * 0.4, y + b * 0.7, q - L, y + 1); } }
      x.fill(); }
  }

  function scene(x, o) {
    const { W, yT, yB, foot, k, X, nar } = o, s = x.getTransform().a, hR = yB - yT, wide = Math.round(SPAN * k * s) / s, at = X(0), id = [k.toFixed(4), s.toFixed(4), nar].join();
    /* deeper in the middle, paler by both banks, the same all the way along */
    if (!store.g || store.g.id !== yT + '|' + yB) { const g = x.createLinearGradient(0, yT, 0, yB), e = Math.min(0.2, 34 / hR); g.addColorStop(0, G.shallow); g.addColorStop(e, G.deep); g.addColorStop(1 - e, G.deep); g.addColorStop(1, G.shallow); store.g = { id: yT + '|' + yB, g }; }
    x.fillStyle = store.g.g; x.fillRect(0, yT, W, hR);
    const sw = 40 * k, sh = Math.min(9 * k, 26); if (X(-82) < W && X(-42) > 0) put(x, sheet('shoal', id, sw, sh, s, shoal), X(-82), yB - sh, s);
    const ww = nar ? 384 : 640, wp = Math.round(ww * s) / s;
    repeat(x, sheet('water', [id, hR].join(), wp, hR, s, (c, a, b) => ripples(c, a, b, nar)), o.flow, yT, s, W); streaks(x, wp, hR, o.cur, nar, o.flow, yT, W);
    repeat(x, sheet('north', [id, yT].join(), wide, yT + 6, s, (c, a, b) => north(c, a, b, nar)), at, 0, s, W);
    repeat(x, sheet('south', [id, foot - yB].join(), wide, foot - yB + 6, s, (c, a, b) => south(c, a, b, nar, k)), at, yB - 6, s, W);
  }

  /* a wooden slip, drawn like the boat and the log: two fingers over the water either side of the boat, a deck on the
     bank and a walkway to a worn patch in the grass. The water line is at 0. */
  function dock(x, px, yB, nar) {
    const s = x.getTransform().a, w = 72, h = 66, top = 20;
    put(x, sheet('dock', [s, nar].join(), w, h, s, c => {
      const rr = (q, a, b, u, v, r) => { q.beginPath(); q.moveTo(a + r, b); q.arcTo(a + u, b, a + u, b + v, r); q.arcTo(a + u, b + v, a, b + v, r); q.arcTo(a, b + v, a, b, r); q.arcTo(a, b, a + u, b, r); q.closePath(); };
      const R = rnd(57), z = nar ? 0.82 : 1, D = '#3a2411', tone = ['#a67a4a', '#96693d', '#b08554', '#9d7144']; c.translate(w / 2, top); c.scale(z, z);
      const parts = [[-24, -7.5, 10, 11.5, 0], [14, -7.5, 10, 11.5, 0], [-24, 2.5, 48, 10.5, 1], [-6.5, 13, 13, 18, 0]];
      /* worn ground at the end of the walkway */
      c.save(); c.translate(0, 31); c.scale(1.7, 0.62); blob(c, 0, 0, 8.4, 5, 0.1, 0.6); c.fillStyle = '#6f6344'; c.fill(); blob(c, 0, -0.4, 6, 4, 0.12, 0.2); c.fillStyle = '#8b7d58'; c.fill(); c.restore();
      /* shade: on the water under the fingers, on the ground under the rest */
      parts.forEach(([a, b, u, v], n) => { c.fillStyle = n < 2 ? 'rgba(6,28,44,.55)' : 'rgba(18,22,12,.45)'; rr(c, a - 1.6 + (n > 1 ? 1.4 : 0), b - (n < 2 ? 1.8 : 0) + 1.2, u + 3.2, v + 2, 2); c.fill(); });
      /* boards, each its own shade and length, with gaps, grain and two nails at each end */
      const boards = ([a, b, u, v, along]) => { c.fillStyle = D; c.fillRect(a - 0.5, b - 0.5, u + 1, v + 1); const L = along ? u : v, n = Math.round(L / 4), d = L / n;
        for (let i = 0; i < n; i++) { const e0 = R() * 0.9, e1 = R() * 0.9, q = along ? [a + i * d + 0.35, b - 0.4 + e0, d - 0.7, v + 0.8 - e0 - e1] : [a - 0.4 + e0, b + i * d + 0.35, u + 0.8 - e0 - e1, d - 0.7];
          c.fillStyle = tone[Math.floor(R() * 4)]; c.fillRect(...q); c.strokeStyle = 'rgba(84,54,27,.75)'; c.lineWidth = 0.45; c.beginPath(); const g = 0.3 + R() * 0.4, m = 0.18 + R() * 0.25, k = 0.55 + R() * 0.25;
          if (along) { const X = q[0] + q[2] * g; c.moveTo(X, q[1] + q[3] * m); c.quadraticCurveTo(X + 0.7, q[1] + q[3] * (m + k) / 2, X, q[1] + q[3] * k); } else { const Y = q[1] + q[3] * g; c.moveTo(q[0] + q[2] * m, Y); c.quadraticCurveTo(q[0] + q[2] * (m + k) / 2, Y + 0.7, q[0] + q[2] * k, Y); } c.stroke();
          c.fillStyle = 'rgba(245,226,190,.5)'; along ? c.fillRect(q[0], q[1], 0.5, q[3]) : c.fillRect(q[0], q[1], q[2], 0.5);
          c.fillStyle = '#2b2119'; for (const f of [0.14, 0.86]) { const X = along ? q[0] + q[2] / 2 : q[0] + q[2] * f, Y = along ? q[1] + q[3] * f : q[1] + q[3] / 2; c.beginPath(); c.arc(X, Y, 0.5, 0, TAU); c.fill(); } } };
      boards(parts[3]); boards(parts[0]); boards(parts[1]); boards(parts[2]);
      /* curls of water against the fingers */
      c.strokeStyle = 'rgba(214,236,246,.55)'; c.lineWidth = 1.1; c.beginPath(); for (const q of [-19, 19]) { c.moveTo(q - 6.5, -11); c.quadraticCurveTo(q, -13, q + 6.5, -11); } c.moveTo(-28.4, -5.6); c.quadraticCurveTo(-29.6, -3.4, -28.2, -1.2); c.moveTo(28.4, -5.6); c.quadraticCurveTo(29.6, -3.4, 28.2, -1.2); c.stroke();
      /* posts with sawn tops and rings, like the end of the log */
      for (const [a, b] of [[-24, -7], [-14, -7], [14, -7], [24, -7], [-24.2, 12.4], [24.2, 12.4]]) { c.beginPath(); c.arc(a, b, 2.9, 0, TAU); c.fillStyle = '#e2bf8b'; c.fill(); c.strokeStyle = D; c.lineWidth = 1; c.stroke(); c.strokeStyle = '#a77a48'; c.lineWidth = 0.55; c.beginPath(); c.arc(a + 0.2, b, 1.6, 0, TAU); c.stroke(); c.beginPath(); c.arc(a + 0.3, b, 0.5, 0, TAU); c.stroke(); }
      /* a cleat on the left finger, and a rope from the right post to a coil on the deck */
      const rope = (f) => { for (const [k, q] of [[D, 2.1], ['#ead9ae', 1.15]]) { c.strokeStyle = k; c.lineWidth = q; c.beginPath(); f(); c.stroke(); } };
      c.lineCap = 'round'; for (const [k, q] of [[D, 2.3], ['#c9d1d8', 1.2]]) { c.strokeStyle = k; c.lineWidth = q; c.beginPath(); c.moveTo(-19, -3.4); c.lineTo(-19, 0.8); c.moveTo(-19.9, -1.3); c.lineTo(-18.1, -1.3); c.stroke(); }
      rope(() => { c.moveTo(23, -4.8); c.bezierCurveTo(20.4, -2.6, 22, 0.4, 18.6, 3.6); });
      rope(() => { c.arc(17, 7.6, 3.6, 0, TAU); }); rope(() => { c.arc(17, 7.6, 1.5, 0, TAU); });
    }), px - w / 2, yB - top, s);
  }

  /* The boat from above, bow toward -y, about its helm. pale draws the ghost boat of the still-water race. */
  function boat(x, px, py, turn, size, pale) {
    const c = pale ? { hull: '#8d9bb3', deck: '#a3b0c6', floor: '#5c6980', plank: '#4d5970', seat: '#b6c1d3', rim: '#dfe6f0', line: '#39445a', vest: '#7787a3', strap: '#dfe6f0', skin: '#c3ccd9', hair: '#465068', motor: '#48536a', trim: '#cfd8e6' }
      : { hull: '#e08e2f', deck: '#efa94c', floor: '#8a5f36', plank: '#6d4827', seat: '#d9b680', rim: '#fff4df', line: '#3a2411', vest: '#d5402f', strap: '#ffd9a8', skin: '#e9b98f', hair: '#1c1817', motor: '#23282f', trim: '#e9eef6' };
    const hull = q => { const b = 8.4 + q, f = -20.5 - q * 1.3, r = 13 + q; x.beginPath(); x.moveTo(0, f); x.bezierCurveTo(3.6 + q * 0.4, -16.5, b, -9.5, b, -1.5); x.bezierCurveTo(b, 4.5, b - 0.5, 9, b - 1.3, r); x.quadraticCurveTo(0, r + 1.1, 1.3 - b, r); x.bezierCurveTo(0.5 - b, 9, -b, 4.5, -b, -1.5); x.bezierCurveTo(-b, -9.5, -3.6 - q * 0.4, -16.5, 0, f); x.closePath(); };
    x.save(); x.translate(px, py); x.rotate(turn); x.scale(size, size); x.lineJoin = x.lineCap = 'round';
    hull(1.7); x.fillStyle = 'rgba(6,28,44,.5)'; x.fill();
    /* outboard motor on the transom */
    x.fillStyle = c.motor; x.strokeStyle = c.trim; x.lineWidth = 0.7; x.beginPath(); x.moveTo(-2.6, 13); x.lineTo(2.6, 13); x.quadraticCurveTo(3.5, 16.4, 2.3, 19); x.quadraticCurveTo(0, 20.2, -2.3, 19); x.quadraticCurveTo(-3.5, 16.4, -2.6, 13); x.closePath(); x.fill(); x.stroke(); x.beginPath(); x.moveTo(-1.6, 16.6); x.lineTo(1.6, 16.6); x.stroke();
    hull(0); x.fillStyle = c.hull; x.fill(); x.strokeStyle = c.line; x.lineWidth = 2.5; x.stroke(); x.strokeStyle = c.rim; x.lineWidth = 1.35; x.stroke();
    /* the open inside: floor boards, two benches, then the deck over the bow */
    hull(-2.1); x.fillStyle = c.floor; x.fill(); x.save(); x.clip(); x.strokeStyle = c.plank; x.lineWidth = 0.55; x.beginPath(); for (const a of [-4.2, -2.1, 0, 2.1, 4.2]) { x.moveTo(a, -18); x.lineTo(a, 13); } x.stroke();
    x.fillStyle = c.deck; x.strokeStyle = c.line; x.lineWidth = 0.8; x.beginPath(); x.moveTo(-9, -21); x.lineTo(9, -21); x.lineTo(9, -9.6); x.quadraticCurveTo(0, -6.6, -9, -9.6); x.closePath(); x.fill(); x.stroke(); x.beginPath(); x.moveTo(0, -20); x.lineTo(0, -8.2); x.lineWidth = 0.5; x.stroke();
    for (const b of [-4.2, 9]) { x.fillStyle = c.seat; x.fillRect(-9, b, 18, 3.1); x.lineWidth = 0.65; x.beginPath(); x.moveTo(-9, b); x.lineTo(9, b); x.moveTo(-9, b + 3.1); x.lineTo(9, b + 3.1); x.stroke(); x.lineWidth = 0.35; x.beginPath(); x.moveTo(-9, b + 1.6); x.lineTo(9, b + 1.6); x.stroke(); } x.restore();
    x.strokeStyle = c.trim; x.lineWidth = 0.9; x.beginPath(); x.moveTo(-1.5, -12.6); x.lineTo(1.5, -12.6); x.stroke();
    /* the driver sits on the back bench in a life jacket, one hand on the tiller */
    x.strokeStyle = c.line; x.lineWidth = 1.5; x.beginPath(); x.moveTo(0.4, 14); x.lineTo(2.6, 9.6); x.stroke();
    const limb = (...q) => { for (const [k, w] of [[c.line, 2.7], [c.skin, 1.7]]) { x.strokeStyle = k; x.lineWidth = w; x.beginPath(); x.moveTo(q[0], q[1]); x.quadraticCurveTo(q[2], q[3], q[4], q[5]); x.stroke(); } };
    limb(-3.9, 6.2, -5.3, 3.8, -3.5, 1.9); limb(3.9, 6.4, 5.4, 8.6, 2.8, 9.9);
    x.fillStyle = c.vest; x.strokeStyle = c.line; x.lineWidth = 0.8; x.beginPath(); x.ellipse(0, 6.4, 4.7, 2.9, 0, 0, TAU); x.fill(); x.stroke(); x.strokeStyle = c.strap; x.lineWidth = 0.9; x.beginPath(); x.moveTo(-3, 4.5); x.lineTo(-3, 8.3); x.moveTo(3, 4.5); x.lineTo(3, 8.3); x.stroke();
    x.fillStyle = c.skin; x.strokeStyle = c.line; x.lineWidth = 0.7; x.beginPath(); x.arc(0, 5, 2.6, 0, TAU); x.fill(); x.stroke(); x.fillStyle = c.hair; x.beginPath(); x.arc(0, 5.5, 2.5, Math.PI * 1.08, Math.PI * 1.92, true); x.quadraticCurveTo(0, 2.6, -2.4, 4.8); x.closePath(); x.fill();
    x.restore();
  }

  /* The wake. The propeller keeps making new waves. Each stays with the water it was made in, so it drifts with the
     current, falls behind the boat and spreads as it goes, in the shape of a real ship wave: two arms 19.5 degrees each
     side of the track, the same at every speed, and a faint cross wave between them. On the screen the trail lies back
     along the heading, not along the path over the ground. at(a) gives the boat's place a seconds ago, carried by the
     water since then. o: at, turn (heading), size, v (m/s through the water), k (pixels per metre), t (seconds under
     way), coast (seconds since the boat stopped), show (1 under way, down to 0 as the water settles). */
  const reach = v => 24 + 14.5 * v;
  function wake(x, o) {
    const { at, turn, size, v, k, t, coast, show } = o, u1 = v * k, s = u1 * t, L = reach(v) * size, gap = (6.5 + 1.5 * v) * size, bold = (0.72 + 0.045 * v) * show;
    if (s < 1 || show < 0.02) return;
    const back = turn + Math.PI / 2, bx = Math.cos(back) * 18.5 * size, by = Math.sin(back) * 18.5 * size, more = 16 * size * (1 - Math.exp(-1.6 * coast)), hash = n => { const q = Math.sin(n * 127.1 + 11.7) * 43758.5453; return q - Math.floor(q); };
    const [hx, hy] = at(0), nx = -Math.sin(back), ny = Math.cos(back); x.save(); x.lineCap = x.lineJoin = 'round';
    /* waves, oldest first. A crest runs through the angles of a ship wave: 0 is the middle of the cross wave,
       35 degrees the outer tip, 65 degrees the inner end of an arm */
    for (let i = Math.max(1, Math.ceil((s - L) / gap)); i * gap <= s; i++) {
      const d = s - i * gap, D = d + more, u = D / L; if (u >= 1 || d < 0.5) continue;
      const [px, py] = at(d / u1), ax = (px - hx) / d, ay = (py - hy) / d, A = Math.min(1, d / (13 * size)) * Math.pow(1 - u, 1.1) * bold, w = (1.9 - 0.7 * u) * size;
      const place = (side, deg, pull) => { const q = deg * Math.PI / 180, f = D * (5 * Math.cos(q) - Math.cos(3 * q)) / 4 + pull, g = side * (D * (Math.sin(q) + Math.sin(3 * q)) / 4 + 1.6 * size); return [hx + bx + ax * f + nx * g, hy + by + ay * f + ny * g]; };
      /* an arm: a crest that swells toward its outer end and tapers to nothing at both ends */
      const arm = (side, pull, fat, c) => { const P = [], N = 14; for (let n = 0; n <= N; n++) P.push(place(side, 67 - 31 * n / N, pull)); const A1 = [], B1 = []; P.forEach((p, n) => { const a = P[Math.max(0, n - 1)], b = P[Math.min(N, n + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, z = n / N, h = fat * Math.pow(Math.sin(Math.PI * Math.pow(z, 1.5)), 0.8) / 2; A1.push([p[0] + (b[1] - a[1]) / l * h, p[1] - (b[0] - a[0]) / l * h]); B1.unshift([p[0] - (b[1] - a[1]) / l * h, p[1] + (b[0] - a[0]) / l * h]); }); x.fillStyle = c; x.beginPath(); A1.concat(B1).forEach((p, n) => x[n ? 'lineTo' : 'moveTo'](...p)); x.closePath(); x.fill(); };
      const cut = 4 + 9 * hash(i), z = 0.85 + 0.3 * hash(i + 0.7);
      for (const side of [-1, 1]) {
        if (D > 8 * size) arm(side, 2.3 * size, w * 1.5, `rgba(6,32,50,${(0.42 * A).toFixed(3)})`);
        arm(side, 0, w * 1.5 * z, `rgba(222,240,248,${(0.8 * A).toFixed(3)})`);
        if (D > 14 * size) { x.strokeStyle = `rgba(204,230,242,${(0.24 * A).toFixed(3)})`; x.lineWidth = w * 0.6; x.beginPath(); for (let n = 0; n <= 5; n++) x[n ? 'lineTo' : 'moveTo'](...place(side, cut + (24 - cut) * n / 5, 0)); x.stroke(); }
      }
    }
    /* foam churned up by the propeller: small patches that wander apart and thin out */
    const step = 1.5 * size, Lf = L * 0.6;
    for (let i = Math.max(1, Math.ceil((s - Lf) / step)); i * step <= s; i++) {
      const d = s - i * step, u = (d + more) / Lf; if (u >= 1) continue;
      const [px, py] = at(d / u1), off = (hash(i) * 2 - 1) * (1.7 * size + 0.12 * (d + more)), r = (0.75 + 0.75 * hash(i + 0.3) + 0.8 * u) * size;
      x.fillStyle = `rgba(232,245,251,${(0.72 * Math.pow(1 - u, 1.4) * bold).toFixed(3)})`; x.beginPath(); x.arc(px + bx - Math.sin(back) * off, py + by + Math.cos(back) * off, r, 0, TAU); x.fill();
    }
    x.restore();
  }

  /* a floating log, its right end at px: bark, a knot, a broken branch and a sawn end with rings */
  function log(x, px, py, nar) {
    const s = x.getTransform().a, w = 46, h = 26;
    put(x, sheet('log', [s, nar].join(), w, h, s, c => {
      const z = nar ? 0.88 : 1; c.translate(w - 7, h / 2); c.scale(z, z); c.rotate(-0.05); const L = 30, r = 5.2;
      const body = q => { c.beginPath(); c.moveTo(0, -r - q); c.quadraticCurveTo(-L * 0.3, -r - 0.7 - q, -L * 0.55, -r + 0.2 - q); c.quadraticCurveTo(-L * 0.8, -r + 0.8 - q, -L, -r + 0.7 - q); c.quadraticCurveTo(-L - 3.4 - q, 0, -L, r - 0.7 + q); c.quadraticCurveTo(-L * 0.6, r + 0.5 + q, -L * 0.35, r - 0.2 + q); c.quadraticCurveTo(-L * 0.15, r - 0.3 + q, 0, r + q); c.ellipse(0, 0, 2.7 + q, r + q, 0, Math.PI / 2, -Math.PI / 2, true); c.closePath(); };
      /* the part under the water, then curls of water against it */
      c.translate(0, 1.5); body(1.4); c.fillStyle = 'rgba(6,28,44,.5)'; c.fill(); c.translate(0, -1.5);
      c.strokeStyle = 'rgba(214,236,246,.55)'; c.lineWidth = 1.1; c.beginPath(); c.moveTo(-L - 4, 5.5); c.quadraticCurveTo(-L + 5, 9.4, -L + 13, 8); c.moveTo(-10, 8.2); c.quadraticCurveTo(-3, 9.2, 3.6, 5.8); c.moveTo(4.6, -3.6); c.quadraticCurveTo(6, 0, 4.9, 3); c.stroke();
      c.fillStyle = '#7b5433'; c.strokeStyle = '#3d2814'; c.lineWidth = 1; c.beginPath(); c.moveTo(-11.5, 4); c.lineTo(-13.4, 8.4); c.lineTo(-10.6, 8.7); c.lineTo(-8, 4); c.closePath(); c.fill(); c.stroke();
      body(0); c.fillStyle = '#8d623c'; c.fill(); c.save(); c.clip(); c.fillStyle = '#6d4a2b'; c.fillRect(-L - 6, 2.1, L + 12, 6);
      c.fillStyle = '#5f8a54'; c.beginPath(); c.moveTo(-26, -7); c.quadraticCurveTo(-25, -2.6, -21.5, -3.3); c.quadraticCurveTo(-18.5, -1.8, -16.5, -7); c.closePath(); c.fill();
      c.strokeStyle = '#4b311b'; c.lineWidth = 0.75; c.beginPath(); for (const [a, b, l, d] of [[-29, -1.4, 9, 0.7], [-15, -3, 11, 0.6], [-30, 1.2, 12, -0.6], [-6, -1.2, 5, 0.5], [-14, 3.2, 10, 0.5], [-28, 3.6, 9, 0.4], [-4.5, 1.9, 3, -0.3]]) { c.moveTo(a, b); c.quadraticCurveTo(a + l / 2, b + d * 2, a + l, b); } c.stroke();
      c.strokeStyle = '#b98a5c'; c.lineWidth = 0.6; c.beginPath(); c.moveTo(-15.5, -4.2); c.quadraticCurveTo(-9, -4.9, -3, -4.1); c.moveTo(-28.5, -2.8); c.lineTo(-26.4, -3); c.stroke();
      c.strokeStyle = '#4b311b'; c.lineWidth = 0.7; for (const q of [2, 0.9]) { c.beginPath(); c.ellipse(-13, 0.4, q * 1.25, q, 0, 0, TAU); c.stroke(); } c.restore();
      body(0); c.strokeStyle = '#3d2814'; c.lineWidth = 1; c.stroke();
      c.beginPath(); c.ellipse(0, 0, 2.7, r, 0, 0, TAU); c.fillStyle = '#e2bf8b'; c.fill(); c.stroke(); c.strokeStyle = '#a77a48'; c.lineWidth = 0.6; for (const q of [0.7, 0.42, 0.16]) { c.beginPath(); c.ellipse(0, 0, 2.7 * q, r * q, 0, 0, TAU); c.stroke(); }
    }), px - w + 7, py - h / 2, s);
  }
  /* ---- the calm look, used by the simulations; the game keeps the drawings above. Everything has the same size and stands in the same place ---- */
  const calm = (() => {
    const INK = '#14202e', PALE = '#dfe8f5', K = { land: '#24394f', land2: '#2a425a', tree: '#31506a', tree2: '#2c485f', strip: '#8093ad', strip2: '#6c7f9b', deep: '#143252', shallow: '#1c456a' };
    /* flat tree tops, darker than the words above them */
    const tops = (x, w, list) => { for (const [a, b, r, c] of list) { wrap(w, a, 18, q => { blob(x, q, b, r, 7, 0.08, a); x.fillStyle = c; x.fill(); }); } };
    const shore = (x, w, y, up) => { x.fillStyle = K.strip2; x.fillRect(0, up > 0 ? y : y - 7, w, 7); x.fillStyle = K.strip; x.fillRect(0, up > 0 ? y : y - 4.5, w, 4.5); x.fillStyle = PALE; x.fillRect(0, y - 0.75, w, 1.5); };
    function north(x, w, h, nar) { const R = rnd(71), y = h - 6, T = []; x.fillStyle = K.land; x.fillRect(0, 0, w, y); x.fillStyle = K.land2; x.fillRect(0, y - 16, w, 16); for (let a = 0; a < w - 6; a += (nar ? 9 : 13) + R() * (nar ? 10 : 16)) { const r = nar ? 4.5 + R() * 3 : 6 + R() * 4.5; T.push([a, Math.min((nar ? 15 : 18) - r, -1 + R() * 9), r, R() < 0.5 ? K.tree : K.tree2]); } tops(x, w, T); shore(x, w, y, -1); }
    function south(x, w, h, nar, k) { const R = rnd(29), y = 6, T = [], near = a => { const q = ((a + w / 2) % w + w) % w - w / 2; return q > -34 && q < 78; }; x.fillStyle = K.land; x.fillRect(0, y, w, h - y); x.fillStyle = K.land2; x.fillRect(0, y, w, 16); for (let a = 8; a < w - 8; a += 26 + R() * 40) { const n = R() < 0.4 ? 2 : 1; for (let i = 0; i < n; i++) { const r = (nar ? 3.8 : 4.6) + R() * 2.2, b = a + i * r * 1.5; if (!near(b)) T.push([b, y + 32 - r - R() * 3, r, i || R() < 0.5 ? K.tree : K.tree2]); } } tops(x, w, T); shore(x, w, y, 1); }
    /* small flat waves that ride with the water */
    function waves(x, w, h, nar) { x.strokeStyle = 'rgba(190,215,245,.2)'; x.lineWidth = 1.4; for (const [px, py, , z] of marks(w, h, nar).rip) wrap(w, px, 40, q => { x.beginPath(); x.moveTo(q, py); x.quadraticCurveTo(q + 5.5 * z, py - 3 * z, q + 11 * z, py); x.quadraticCurveTo(q + 16.5 * z, py + 3 * z, q + 22 * z, py); x.stroke(); }); }
    function scene(x, o) {
      const { W, yT, yB, foot, k, X, nar } = o, s = x.getTransform().a, hR = yB - yT, wide = Math.round(SPAN * k * s) / s, at = X(0), id = [k.toFixed(4), s.toFixed(4), nar].join();
      if (!store.cg || store.cg.id !== yT + '|' + yB) { const g = x.createLinearGradient(0, yT, 0, yB), e = Math.min(0.2, 34 / hR); g.addColorStop(0, K.shallow); g.addColorStop(e, K.deep); g.addColorStop(1 - e, K.deep); g.addColorStop(1, K.shallow); store.cg = { id: yT + '|' + yB, g }; } x.fillStyle = store.cg.g; x.fillRect(0, yT, W, hR);
      const ww = nar ? 384 : 640, wp = Math.round(ww * s) / s; repeat(x, sheet('calmwater', [id, hR].join(), wp, hR, s, (c, a, b) => waves(c, a, b, nar)), o.flow, yT, s, W); streaks(x, wp, hR, o.cur, nar, o.flow, yT, W);
      repeat(x, sheet('calmnorth', [id, yT].join(), wide, yT + 6, s, (c, a, b) => north(c, a, b, nar)), at, 0, s, W); repeat(x, sheet('calmsouth', [id, foot - yB].join(), wide, foot - yB + 6, s, (c, a, b) => south(c, a, b, nar, k)), at, yB - 6, s, W);
    }
    const box = (c, a, b, u, v, r) => { c.beginPath(); c.moveTo(a + r, b); c.arcTo(a + u, b, a + u, b + v, r); c.arcTo(a + u, b + v, a, b + v, r); c.arcTo(a, b + v, a, b, r); c.arcTo(a, b, a + u, b, r); c.closePath(); };
    /* the slip: two fingers either side of the boat, a deck on the bank and a walkway. Planks in three quiet shades with a nail at each end, beams along the
       open edges, sawn posts (the front four stand in the water), a cleat on the left finger and a mooring rope coiled on the deck */
    function dock(x, px, yB, nar) {
      const s = x.getTransform().a, w = 72, h = 66, top = 20;
      put(x, sheet('calmdock', [s, nar].join(), w, h, s, c => {
        const z = nar ? 0.82 : 1, parts = [[-6.5, 11, 13, 20, 0], [-24, -8, 10, 12, 0], [14, -8, 10, 12, 0], [-24, 2.5, 48, 10.5, 1]], R = rnd(57), tone = ['#a99274', '#9c8567', '#b39d7f', '#a28b6c']; c.translate(w / 2, top); c.scale(z, z);
        const all = (g, fill) => { c.fillStyle = fill; for (const [a, b, u, v] of parts) { box(c, a - g, b - g, u + 2 * g, v + 2 * g, 1.4 + g); c.fill(); } }, dot = (a, b, r, k) => { c.beginPath(); c.arc(a, b, r, 0, TAU); c.fillStyle = k; c.fill(); }, pen = (k, q, draw) => { c.strokeStyle = k; c.lineWidth = q; c.beginPath(); draw(); c.stroke(); };
        const front = [[-24, -7], [-14, -7], [14, -7], [24, -7]], back = [[-24.2, 12.4], [24.2, 12.4]];
        /* shade, then the quiet water around the front posts */
        c.translate(1.4, 2.2); all(1.4, 'rgba(5,12,24,.42)'); c.translate(-1.4, -2.2);
        for (const [a, b] of front) pen('rgba(200,222,246,.42)', 0.8, () => { c.arc(a, b, 5.4, Math.PI * 1.08, Math.PI * 1.92); });
        all(2, PALE); all(1.25, INK); all(0, '#54432f');
        for (const [a, b, u, v, along] of parts) { const n = Math.round((along ? u : v) / 4), d = (along ? u : v) / n; let last = -1;
          for (let i = 0; i < n; i++) { let k = Math.floor(R() * 4); if (k === last) k = (k + 1) % 4; last = k; const q = along ? [a + i * d + 0.25, b, d - 0.5, v] : [a, b + i * d + 0.25, u, d - 0.5]; c.fillStyle = tone[k]; c.fillRect(...q); c.fillStyle = 'rgba(255,244,222,.2)'; along ? c.fillRect(q[0], q[1], 0.6, v) : c.fillRect(q[0], q[1], u, 0.6);
            if (!nar) { const g = 0.25 + R() * 0.3; pen('rgba(74,56,38,.4)', 0.45, () => { along ? (c.moveTo(q[0] + d * 0.55, b + v * g), c.lineTo(q[0] + d * 0.55, b + v * (g + 0.35))) : (c.moveTo(a + u * g, q[1] + d * 0.5), c.lineTo(a + u * (g + 0.35), q[1] + d * 0.5)); }); for (const e of [0.13, 0.87]) along ? dot(q[0] + q[2] / 2, b + v * e, 0.42, '#3b2d1f') : dot(a + u * e, q[1] + q[3] / 2, 0.42, '#3b2d1f'); } } }
        /* beams along the outer edges of the fingers and the front of the deck */
        c.lineCap = 'butt'; pen('#6f5a41', 1.5, () => { for (const q of [-23.3, 23.3]) { c.moveTo(q, -8); c.lineTo(q, 13); } c.moveTo(-14, 3.2); c.lineTo(14, 3.2); });
        c.lineCap = 'round';
        /* a steel cleat, and the rope from the right post to its coil */
        pen(INK, 2.6, () => { c.moveTo(-19, -3.6); c.lineTo(-19, 0.6); }); pen('#d5deea', 1.3, () => { c.moveTo(-19, -3.6); c.lineTo(-19, 0.6); }); pen(INK, 0.8, () => { c.moveTo(-19.9, -1.5); c.lineTo(-18.1, -1.5); });
        const rope = f => { pen(INK, 2.3, f); pen('#e6dcc4', 1.25, f); }; rope(() => { c.moveTo(23.4, -5); c.bezierCurveTo(19.4, -3, 21.6, 1, 18.8, 4.2); }); rope(() => { c.arc(17.4, 7.8, 3.5, 0, TAU); }); rope(() => { c.arc(17.4, 7.8, 1.3, 0, TAU); });
        for (const [a, b] of front.concat(back)) { dot(a, b, 3.1, INK); dot(a, b, 2.3, '#d9c8a8'); pen('#97805f', 0.6, () => { c.arc(a, b, 1.25, 0, TAU); }); dot(a, b, 0.4, '#97805f'); }
      }), px - w / 2, yB - top, s);
    }
    /* the drifting log, its right end at px: rough bark, a knot, a broken branch, a wet lower side and a sawn end with rings. It moves with the water, so it makes no wake */
    function log(x, px, py, nar) {
      const s = x.getTransform().a, w = 48, h = 28;
      put(x, sheet('calmlog', [s, nar].join(), w, h, s, c => {
        const z = nar ? 0.9 : 1, L = 33, r = 5.9, pen = (k, q, draw) => { c.strokeStyle = k; c.lineWidth = q; c.beginPath(); draw(); c.stroke(); }, fill = k => { c.fillStyle = k; c.fill(); };
        const body = q => { c.beginPath(); c.moveTo(0, -r - q); c.quadraticCurveTo(-L * 0.25, -r - 0.8 - q, -L * 0.5, -r + 0.1 - q); c.quadraticCurveTo(-L * 0.78, -r + 0.9 - q, -L, -r + 0.7 - q); c.quadraticCurveTo(-L - 2 - q, -2.6, -L - 1.4 - q, -0.4); c.quadraticCurveTo(-L - 3.4 - q, 1.6, -L, r - 0.8 + q); c.quadraticCurveTo(-L * 0.6, r + 0.6 + q, -L * 0.35, r - 0.1 + q); c.quadraticCurveTo(-L * 0.15, r - 0.2 + q, 0, r + q); c.ellipse(0, 0, 3 + q, r + q, 0, Math.PI / 2, -Math.PI / 2, true); c.closePath(); };
        const twig = q => { c.beginPath(); c.moveTo(-23.4 - q, -4); c.lineTo(-25.1 - q, -7.6 - q); c.lineTo(-22.3 + q, -8.3 - q); c.lineTo(-19.6 + q, -4); c.closePath(); };
        c.translate(w - 7, h / 2); c.scale(z, z); c.rotate(-0.05);
        /* the part under the water, and the still water against the side */
        c.translate(0.4, 2.6); body(0.8); fill('rgba(5,12,24,.45)'); c.translate(-0.4, -2.6);
        for (const q of [1.6, 0.9]) { const k = q > 1 ? PALE : INK; twig(q); fill(k); body(q); fill(k); } twig(0); fill('#7d6750'); c.beginPath(); c.ellipse(-23.7, -7.8, 1.5, 0.8, -0.28, 0, TAU); fill('#cdb994');
        body(0); fill('#96795a'); c.save(); c.clip();
        c.beginPath(); c.moveTo(-L - 6, 1.9); c.quadraticCurveTo(-L * 0.5, 3.1, 4, 2.2); c.lineTo(4, 9); c.lineTo(-L - 6, 9); c.closePath(); fill('#66513e'); pen('rgba(205,224,246,.5)', 0.6, () => { c.moveTo(-L - 6, 1.9); c.quadraticCurveTo(-L * 0.5, 3.1, 4, 2.2); });
        /* bark: broken furrows, darker plates, a light upper edge */
        pen('rgba(255,236,206,.34)', 0.9, () => { c.moveTo(-29, -3.9); c.quadraticCurveTo(-25, -4.3, -23, -4.1); c.moveTo(-17, -4.7); c.quadraticCurveTo(-10, -5.4, -4, -4.7); });
        pen('#5b4430', 0.8, () => { for (const [a, b, l, d] of nar ? [[-30, -1.8, 9, 0.5], [-17, -2.8, 12, 0.4], [-29, 0.6, 8, 0.3], [-9, 0.2, 6, 0.4]] : [[-31, -2, 7, 0.5], [-22, -2.8, 5, 0.5], [-15.5, -3.3, 11, 0.4], [-31, 0.3, 11, 0.5], [-9.4, -1.3, 6, 0.5], [-10, 0.9, 5.4, -0.3], [-20, -0.4, 2.4, 0.3]]) { c.moveTo(a, b); c.quadraticCurveTo(a + l / 2, b + d * 2, a + l, b); } });
        pen('#4a3828', 0.7, () => { for (const [a, b, l] of [[-28, 4.3, 8], [-15, 4, 9]]) { c.moveTo(a, b); c.lineTo(a + l, b + 0.2); } });
        /* the knot */
        c.beginPath(); c.ellipse(-14.4, -0.3, 2.5, 1.8, 0, 0, TAU); fill('#7a6047'); pen('#5b4430', 0.7, () => { c.ellipse(-14.4, -0.3, 2.5, 1.8, 0, 0, TAU); }); c.beginPath(); c.ellipse(-14.4, -0.3, 1, 0.7, 0, 0, TAU); fill('#4a3828'); c.restore();
        /* the sawn end: a rim of bark, the pale wood, its rings and one crack */
        c.beginPath(); c.ellipse(0, 0, 3, r, 0, 0, TAU); fill('#6b543e'); pen(INK, 0.9, () => { c.ellipse(0, 0, 3, r, 0, 0, TAU); }); c.beginPath(); c.ellipse(0.1, 0, 2.2, r - 1.1, 0, 0, TAU); fill('#dccaa9'); pen('#a48c69', 0.55, () => { for (const q of nar ? [0.55] : [0.7, 0.38]) { c.moveTo(0.1 + 2.2 * q, 0); c.ellipse(0.1, 0, 2.2 * q, (r - 1.1) * q, 0, 0, TAU); } }); c.beginPath(); c.arc(0.1, 0, 0.5, 0, TAU); fill('#8f7654'); pen('#8f7654', 0.5, () => { c.moveTo(0.2, 0.3); c.lineTo(1, 3.2); });
        /* small curls of water where it floats */
        pen('rgba(205,224,246,.5)', 0.9, () => { c.moveTo(-L + 1, 8.9); c.quadraticCurveTo(-L + 6, 10.4, -L + 11, 9.6); c.moveTo(-9, 9.5); c.quadraticCurveTo(-3, 10.2, 2.6, 8); });
      }), px - w + 7, py - h / 2, s);
    }
    /* the boat about its helm, bow toward -y. pale: the ghost boat of the still-water race */
    function boat(x, px, py, turn, size, pale) {
      const c = pale ? { hull: '#8d9bb3', band: '#74839d', floor: '#5c6980', plank: '#4d5970', deck: '#a3b0c6', seat: '#b6c1d3', edge: PALE, vest: '#7787a3', strap: '#dfe6f0', skin: '#c3ccd9', hair: '#465068', motor: '#48536a', metal: '#cfd8e6' } : { hull: '#e6ecf5', band: '#5f86bd', floor: '#8b7a63', plank: '#66563f', deck: '#c3cfe2', seat: '#b7a383', edge: PALE, vest: '#c9614b', strap: '#f0d9c4', skin: '#e2b48d', hair: '#1c222e', motor: '#33476a', metal: '#dfe8f5' };
      const hull = q => { const b = 8.4 + q, f = -20.5 - q * 1.3, r = 13 + q; x.beginPath(); x.moveTo(0, f); x.bezierCurveTo(3.6 + q * 0.4, -16.5, b, -9.5, b, -1.5); x.bezierCurveTo(b, 4.5, b - 0.5, 9, b - 1.3, r); x.quadraticCurveTo(0, r + 1.1, 1.3 - b, r); x.bezierCurveTo(0.5 - b, 9, -b, 4.5, -b, -1.5); x.bezierCurveTo(-b, -9.5, -3.6 - q * 0.4, -16.5, 0, f); x.closePath(); }, fill = k => { x.fillStyle = k; x.fill(); }, pen = (k, w) => { x.strokeStyle = k; x.lineWidth = w; x.stroke(); }, ink = w => pen(INK, w);
      x.save(); x.translate(px, py); x.rotate(turn); x.scale(size, size); x.lineJoin = x.lineCap = 'round'; box(x, -3, 12, 6, 7.6, 2); pen(c.edge, 2.6); fill(c.motor); ink(1.1); x.beginPath(); x.moveTo(-1.5, 17.3); x.lineTo(1.5, 17.3); pen(c.metal, 0.8);
      /* the hull with a painted band inside its rim, then the floor boards */
      hull(2); fill(c.edge); hull(1.3); fill(INK); hull(0.3); fill(c.hull); hull(-1.05); pen(c.band, 0.8); hull(-2); fill(c.floor); ink(0.8);
      x.save(); hull(-2); x.clip(); x.beginPath(); for (const a of [-4, -1.35, 1.35, 4]) { x.moveTo(a, -12); x.lineTo(a, 13); } pen(c.plank, 0.55);
      /* the bow deck with its seam and a cleat, then two benches */
      x.beginPath(); x.moveTo(-9, -21); x.lineTo(9, -21); x.lineTo(9, -9.6); x.quadraticCurveTo(0, -7, -9, -9.6); x.closePath(); fill(c.deck); ink(0.8); x.beginPath(); x.moveTo(0, -20); x.lineTo(0, -8.4); pen('rgba(20,32,46,.35)', 0.5); x.beginPath(); x.moveTo(-1.5, -12.4); x.lineTo(1.5, -12.4); ink(1.6); pen(c.metal, 0.8);
      for (const b of [-4.2, 9]) { x.beginPath(); x.rect(-9, b, 18, 3.1); fill(c.seat); ink(0.7); x.beginPath(); x.moveTo(-9, b + 1.55); x.lineTo(9, b + 1.55); pen('rgba(20,32,46,.4)', 0.4); } x.restore(); hull(-2); ink(0.8);
      /* the driver in a life jacket, one hand on the tiller */
      x.beginPath(); x.moveTo(0.4, 14); x.lineTo(2.6, 9.6); ink(1.5); for (const q of [[-3.9, 6.2, -5.3, 3.8, -3.5, 1.9], [3.9, 6.4, 5.4, 8.6, 2.8, 9.9]]) for (const [k, w] of [[INK, 3], [c.skin, 1.8]]) { x.beginPath(); x.moveTo(q[0], q[1]); x.quadraticCurveTo(q[2], q[3], q[4], q[5]); pen(k, w); }
      x.beginPath(); x.ellipse(0, 6.4, 4.8, 3, 0, 0, TAU); fill(c.vest); ink(0.9); x.beginPath(); for (const a of [-3.2, 3.2]) { x.moveTo(a, 4.9); x.lineTo(a, 7.9); } pen(c.strap, 0.8); x.beginPath(); x.arc(0, 5, 2.8, 0, TAU); fill(c.skin); ink(0.9); x.beginPath(); x.arc(0, 5.4, 2.55, Math.PI * 1.08, Math.PI * 1.92, true); x.quadraticCurveTo(0, 2.6, -2.4, 4.8); x.closePath(); fill(c.hair); x.restore();
    }
    return { scene, dock, log, boat };
  })();
  return { scene, dock, boat, wake, reach, log, calm };
})();
