/* River scenery seen from above: water, banks, sand, trees, grass and a dock.
   Everything is drawn once onto hidden pictures and then only slid along, so each frame costs a few copies.
   River.scene(x, o) draws it all. o: W, H (picture), yT, yB (the two water lines), foot (bottom of the south bank),
   k (pixels per metre), X (shore metres to pixels), flow (pixels the water has moved on screen), cur (current in m/s), nar (phone).
   River.dock(x, px, yB, nar) draws the dock at px. The scenery is kept paler than the boat, paths and labels on purpose. */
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

  /* a wooden slip: two fingers either side of the boat, a deck on the bank and a walkway up to the grass */
  function dock(x, px, yB, nar) {
    const s = x.getTransform().a, w = 56, h = 46;
    put(x, sheet('dock', [s, nar].join(), w, h, s, c => {
      const z = nar ? 0.82 : 1; c.translate(w / 2, 14); c.scale(z, z);
      const box = (a, b, u, v, across) => { c.fillStyle = G.wood; c.fillRect(a, b, u, v); const n = Math.round((across ? u : v) / 3.6); for (let i = 0; i < n; i++) if (i % 2) { c.fillStyle = G.wood2; across ? c.fillRect(a + i * u / n, b, u / n, v) : c.fillRect(a, b + i * v / n, u, v / n); } c.strokeStyle = G.woodE; c.lineWidth = 0.7; c.beginPath(); for (let i = 1; i < n; i++) { if (across) { c.moveTo(a + i * u / n, b); c.lineTo(a + i * u / n, b + v); } else { c.moveTo(a, b + i * v / n); c.lineTo(a + u, b + i * v / n); } } c.stroke(); c.strokeStyle = '#d8c096'; c.lineWidth = 1.1; c.strokeRect(a, b, u, v); };
      box(-6, 11, 12, 17, false); box(-22, -6.5, 8.5, 11, false); box(13.5, -6.5, 8.5, 11, false); box(-22, 3, 44, 9, true);
      for (const [a, b] of [[-22, -6.5], [-13.5, -6.5], [13.5, -6.5], [22, -6.5], [-22, 12], [22, 12]]) { c.beginPath(); c.arc(a, b, 2.1, 0, TAU); c.fillStyle = '#6d5231'; c.fill(); c.strokeStyle = '#e3cda3'; c.lineWidth = 1; c.stroke(); }
      c.strokeStyle = '#d9cfb4'; c.lineWidth = 1.1; for (const r of [2.6, 1.2]) { c.beginPath(); c.arc(17.6, 7.4, r, 0, TAU); c.stroke(); }
    }), px - w / 2, yB - 14, s);
  }
  return { scene, dock };
})();
