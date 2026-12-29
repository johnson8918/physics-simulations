/* Drawings for the guitar strings page. Load after kit.js and game.js. Flat colours and dark outlines, like the wave games.
   Guitars lie along x: the saddle at 0, the nut at S pixels, the head to the right. String 0 is low E, at the top. */
const Guitar = (() => {
  const { TAU, clamp, mix, txt, rr } = Kit, INK = '#14202e', FONT = '"Hanken Grotesk",system-ui,sans-serif';
  const rand = n => { let s = n * 7919 + 13; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; };
  const poly = (x, q) => { x.beginPath(); q.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); };
  const oval = (x, a, b, r, q = r, t = 0) => { x.beginPath(); x.ellipse(a, b, r, q, t, 0, TAU); };
  const ink = (x, w, c = INK) => { x.strokeStyle = c; x.lineWidth = w; x.stroke(); };
  const FRET = n => 2 ** (-n / 12); /* fret n is this share of the string from the saddle */

  /* ---- the body: half a outline, u along (in string lengths), v across (in half widths) ---- */
  /* a real acoustic, in string lengths of 0.648 m: the body is 0.49 m long and 0.38 m wide, and meets the neck at fret 14 */
  const HALF = [[-0.311, 0], [-0.311, -0.64, -0.25, -1, -0.125, -1], [0.005, -1, 0.05, -0.655, 0.14, -0.645], [0.2, -0.64, 0.235, -0.755, 0.305, -0.755], [0.385, -0.755, 0.4454, -0.6, 0.4454, -0.28]];
  function outline(x, S, V, g = 0) {
    const P = (u, v, s) => { const k = 1 + g / V; return [(u - 0.067) * S * (1 + g / (0.378 * S)) + 0.067 * S, v * V * k * s]; };
    x.beginPath(); x.moveTo(...P(...HALF[0], 1)); for (const q of HALF.slice(1)) x.bezierCurveTo(...P(q[0], q[1], 1), ...P(q[2], q[3], 1), ...P(q[4], q[5], 1));
    x.lineTo(...P(0.4454, -0.28, -1)); for (let i = HALF.length - 1; i > 0; i--) { const q = HALF[i], e = i > 1 ? HALF[i - 1].slice(-2) : HALF[0]; x.bezierCurveTo(...P(q[2], q[3], -1), ...P(q[0], q[1], -1), ...P(e[0], e[1], -1)); } x.closePath();
  }
  /* everything that stays still. o: S, V (half the widest part of the body), sp (string spacing at the saddle), hole (its radius), lw, detail, hue */
  const nut = o => o.sp * 0.68, ys = (o, i, u) => (i - 2.5) * mix(o.sp, nut(o), u), half = (o, u) => mix(o.sp, nut(o), u) * 2.5 + o.sp * 0.36;
  const WOOD = { top: '#efb765', band: '#e2a552', deep: '#c98a3c', line: '#cf9345', side: '#7a3f22', bind: '#fbeccb', trim: '#4a281a' };
  const headLen = o => o.head || 0.285 * o.S, posts = o => { const h = headLen(o), y = half(o, 1) * 0.92; return [0, 1, 2].map(i => [o.S + h * (0.27 + 0.265 * i), y]); };
  /* where string i meets its post: E, A and D along the top edge, then G, B and E along the bottom, as on a real guitar */
  const post = (o, i) => { const p = posts(o), q = i < 3 ? p[i] : p[5 - i]; return [q[0], (i < 3 ? -1 : 1) * q[1]]; };
  function still(x, o) {
    const { S, V, sp, lw = 3, detail = 1 } = o, W = WOOD, r = o.hole, hc = FRET(20) * S - r - 0.004 * S, L = lw; x.lineJoin = x.lineCap = 'round';
    /* rim, binding, top */
    outline(x, S, V, L * 1.2); x.fillStyle = W.side; x.fill(); ink(x, L * 1.5);
    outline(x, S, V, -L * 0.2); x.fillStyle = W.bind; x.fill(); outline(x, S, V, -L * 1.5); x.fillStyle = W.trim; x.fill(); outline(x, S, V, -L * 2.1); x.fillStyle = W.top; x.fill();
    x.save(); outline(x, S, V, -L * 2.1); x.clip();
    { x.fillStyle = W.band; x.beginPath(); x.moveTo(-0.4 * S, 0.34 * V); x.bezierCurveTo(-0.1 * S, 0.66 * V, 0.1 * S, 0.3 * V, 0.5 * S, 0.44 * V); x.lineTo(0.5 * S, 1.2 * V); x.lineTo(-0.4 * S, 1.2 * V); x.fill();
      if (detail) { const q = rand(5); x.lineWidth = 1; for (let i = 0; i < 46; i++) { const y = (i / 45 * 2 - 1) * V + (q() - 0.5) * 3, a = 0.10 + 0.16 * q(); x.strokeStyle = `rgba(150,88,30,${a})`; x.beginPath(); x.moveTo(-0.36 * S, y); x.bezierCurveTo(-0.1 * S, y + (q() - 0.5) * 5, 0.2 * S, y + (q() - 0.5) * 5, 0.47 * S, y + (q() - 0.5) * 3); x.stroke(); } }
      x.fillStyle = 'rgba(255,240,200,.32)'; x.beginPath(); x.moveTo(-0.27 * S, -0.62 * V); x.quadraticCurveTo(-0.2 * S, -0.93 * V, -0.08 * S, -0.92 * V); x.quadraticCurveTo(-0.18 * S, -0.8 * V, -0.225 * S, -0.55 * V); x.closePath(); x.fill(); }
    x.restore();
    /* pickguard below the hole */
    x.beginPath(); x.moveTo(hc + r * 0.98, r * 0.62); x.bezierCurveTo(hc + r * 1.05, r * 1.25, hc + r * 0.6, r * 1.6, hc - r * 0.1, r * 1.92); x.bezierCurveTo(hc - r * 0.95, r * 2.2, hc - r * 1.5, r * 1.7, hc - r * 1.12, r * 1.05); x.quadraticCurveTo(hc - r * 0.95, r * 0.8, hc - r * 0.86, r * 0.5); x.closePath(); x.fillStyle = '#6b2f1c'; x.fill(); if (detail) { x.save(); x.clip(); const q = rand(3); x.fillStyle = '#3d1a12'; for (let i = 0; i < 26; i++) { oval(x, hc + (q() * 2.7 - 1.6) * r, (0.5 + q() * 1.5) * r, r * (0.05 + 0.1 * q()), r * (0.04 + 0.05 * q()), q() * 3); x.fill(); } x.fillStyle = 'rgba(255,190,120,.25)'; for (let i = 0; i < 12; i++) { oval(x, hc + (q() * 2.7 - 1.6) * r, (0.5 + q() * 1.5) * r, r * 0.07, r * 0.03, q() * 3); x.fill(); } x.restore(); } ink(x, L * 0.6);
    /* rosette and hole */
    for (const [k, c] of [[1.36, W.trim], [1.32, '#1f7f86'], [1.2, W.bind], [1.15, W.trim], [1.1, W.bind], [1.05, W.trim]]) { oval(x, hc, 0, r * k); x.fillStyle = c; x.fill(); }
    if (detail) { x.fillStyle = '#ffcf5c'; for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; x.save(); x.translate(hc + r * 1.26 * Math.cos(a), r * 1.26 * Math.sin(a)); x.rotate(a + Math.PI / 4); x.fillRect(-r * 0.028, -r * 0.028, r * 0.056, r * 0.056); x.restore(); } }
    oval(x, hc, 0, r); x.fillStyle = '#1c1113'; x.fill(); if (detail) { x.save(); x.clip(); x.fillStyle = '#3b2118'; x.fillRect(hc - r, r * 0.25, r * 2, r); x.fillStyle = '#512d1e'; x.fillRect(hc - r * 0.2, -r, r * 0.14, r * 2); x.restore(); } ink(x, L * 0.7);
    /* bridge, saddle and pins */
    const bh = sp * 6.6, bw = o.bridge || 0.0165 * S; x.beginPath(); x.moveTo(bw * 0.55, -bh); x.lineTo(bw * 0.55, bh); x.lineTo(-bw * 0.75, bh); x.quadraticCurveTo(-bw * 1.1, bh * 0.75, -bw * 1.15, bh * 0.62); x.quadraticCurveTo(-bw * 2.1, bh * 0.35, -bw * 2.1, 0); x.quadraticCurveTo(-bw * 2.1, -bh * 0.35, -bw * 1.15, -bh * 0.62); x.quadraticCurveTo(-bw * 1.1, -bh * 0.75, -bw * 0.75, -bh); x.closePath(); x.fillStyle = '#54301f'; x.fill(); ink(x, L * 0.8);
    if (detail) { x.save(); x.clip(); x.fillStyle = '#6d4129'; x.fillRect(-bw * 2.2, -bh, bw * 1.1, bh * 2); x.restore(); }
    rr(x, -bw * 0.17, -sp * 2.5 - sp * 0.5, bw * 0.34, sp * 6, bw * 0.15); x.fillStyle = '#fff4dc'; x.fill(); ink(x, L * 0.4);
    for (let i = 0; i < 6; i++) { oval(x, -bw * 1.12, ys(o, i, 0), Math.max(1.1, sp * 0.26)); x.fillStyle = '#fff4dc'; x.fill(); ink(x, L * 0.4); if (detail && sp > 8) { oval(x, -bw * 1.12, ys(o, i, 0), sp * 0.08); x.fillStyle = INK; x.fill(); } }
    /* head */
    const h = headLen(o), hn = half(o, 1), hy = hn * 1.62, shape = () => { x.beginPath(); x.moveTo(S, -hn); x.bezierCurveTo(S + h * 0.05, -hn, S + h * 0.06, -hy, S + h * 0.13, -hy); x.lineTo(S + h * 0.93, -hy * 1.08); x.quadraticCurveTo(S + h * 1.02, -hy * 1.06, S + h * 0.99, -hy * 0.7); x.quadraticCurveTo(S + h * 0.93, -hy * 0.35, S + h * 1.03, 0); x.quadraticCurveTo(S + h * 0.93, hy * 0.35, S + h * 0.99, hy * 0.7); x.quadraticCurveTo(S + h * 1.02, hy * 1.06, S + h * 0.93, hy * 1.08); x.lineTo(S + h * 0.13, hy); x.bezierCurveTo(S + h * 0.06, hy, S + h * 0.05, hn, S, hn); x.closePath(); }; shape();
    x.fillStyle = '#5b2f1e'; x.fill(); x.save(); x.clip(); if (detail) { x.fillStyle = '#6e3b25'; x.beginPath(); x.moveTo(S, -hy * 1.2); x.lineTo(S + h * 1.1, -hy * 1.2); x.lineTo(S + h * 1.1, -hy * 0.1); x.quadraticCurveTo(S + h * 0.5, hy * 0.15, S, -hy * 0.2); x.fill(); } x.restore(); shape(); ink(x, L);
    /* neck: fretboard, frets, dots, nut */
    const e = FRET(20) * S, ne = half(o, FRET(20)); poly(x, [[e, -ne], [S, -hn], [S, hn], [e, ne]]); x.closePath(); x.fillStyle = '#3a2430'; x.fill(); x.save(); x.clip(); x.fillStyle = '#2f1c28'; x.fillRect(e, ne * 0.35, S, ne); if (detail) { const q = rand(9); x.strokeStyle = 'rgba(255,200,190,.07)'; x.lineWidth = 1.4; for (let i = 0; i < 14; i++) { const y = (q() * 2 - 1) * ne, a = e + q() * (S - e) * 0.8; x.beginPath(); x.moveTo(a, y); x.lineTo(a + (0.1 + 0.2 * q()) * S, y); x.stroke(); } } x.restore();
    for (const n of [3, 5, 7, 9, 12, 15, 17]) { const c = (FRET(n) + FRET(n - 1)) / 2 * S, d = Math.min(sp * 0.3, (FRET(n - 1) - FRET(n)) * S * 0.3); for (const y of n === 12 ? [-sp * 0.96, sp * 0.96] : [0]) { oval(x, c, y, d); x.fillStyle = '#f6e6c4'; x.fill(); if (detail && d > 2.4) ink(x, 1, '#8d7a6a'); } }
    for (let n = 1; n <= 20; n++) { const a = FRET(n) * S, y = half(o, FRET(n)); if (!detail && n % 2) continue; x.lineCap = 'butt'; if (detail && S > 400) { x.beginPath(); x.moveTo(a + 1.4, -y); x.lineTo(a + 1.4, y); ink(x, 2, '#150c14'); } x.beginPath(); x.moveTo(a, -y); x.lineTo(a, y); ink(x, detail ? clamp(0.0042 * S, 1, 3.4) : 0.8, '#d5dce3'); }
    x.lineCap = 'round'; poly(x, [[e, -ne], [S, -hn], [S, hn], [e, ne]]); x.closePath(); ink(x, L); rr(x, S - 1, -hn, Math.max(3, 0.013 * S), hn * 2, 2); x.fillStyle = '#fff4dc'; x.fill(); ink(x, L * 0.6);
  }
  /* the six tuning pegs. turn(i) is how far peg i has been wound, tone(i) a colour for its button or nothing */
  function pegs(x, o, turn, tone, L = o.lw || 3) {
    const h = headLen(o), hy = half(o, 1) * 1.62, r = h * 0.062;
    for (let i = 0; i < 6; i++) { const [a, b] = post(o, i), s = i < 3 ? -1 : 1, y = s * hy * 1.05, t = turn ? turn(i) : 0, w = h * (0.052 + 0.05 * Math.abs(Math.cos(t))), bl = h * 0.17;
      x.beginPath(); x.moveTo(a, y); x.lineTo(a, y + s * h * 0.1); ink(x, h * 0.05 + L * 0.8); x.beginPath(); x.moveTo(a, y); x.lineTo(a, y + s * h * 0.1); ink(x, h * 0.05, '#c9d2dc');
      const y0 = y + s * h * 0.075; rr(x, a - w, Math.min(y0, y0 + s * bl), w * 2, bl, Math.min(w, bl * 0.42)); x.fillStyle = tone && tone(i) || '#fff1d2'; x.fill(); ink(x, L * 0.75); if (o.detail !== 0 && w > 4) { x.beginPath(); x.moveTo(a - w * 0.35, y0 + s * bl * 0.3); x.lineTo(a - w * 0.35, y0 + s * bl * 0.72); ink(x, 1.6, 'rgba(90,60,30,.45)'); }
      oval(x, a, b, r * 1.35); x.fillStyle = '#8f9cab'; x.fill(); ink(x, L * 0.5); oval(x, a, b, r * 0.8); x.fillStyle = '#e6ecf2'; x.fill(); ink(x, L * 0.4); x.save(); x.translate(a, b); x.rotate(t); x.beginPath(); x.moveTo(-r * 0.55, 0); x.lineTo(r * 0.55, 0); ink(x, Math.max(1, r * 0.3), '#5d6876'); x.restore(); }
  }
  const bow = u => Math.sin(Math.PI * u) ** 0.85;
  /* the same narrow blur for the small guitars on the stage */
  const shimmer = (x, a, b, y0, y1, B, c) => { x.save(); x.globalAlpha = 0.55; x.fillStyle = c; x.beginPath(); for (const s of [1, -1]) for (let j = 0; j <= 12; j++) { const u = s > 0 ? j / 12 : 1 - j / 12; x.lineTo(mix(a, b, u), mix(y0, y1, u) - s * B * bow(u)); } x.closePath(); x.fill(); x.restore(); };
  /* one string from its pin to its post. thick: pixels, wave(u): how far it is pushed up at the share u from the saddle to the nut */
  function string(x, o, i, thick, wave, look = {}) {
    const y0 = ys(o, i, 0), y1 = ys(o, i, 1), [a, b] = post(o, i), bw = o.bridge || 0.0165 * o.S, wound = i < 4, base = look.c || (wound ? '#e8b86d' : '#e9eff5'), n = wave ? 96 : 1;
    const path = () => { x.beginPath(); x.moveTo(-bw * 1.12, y0); for (let j = 0; j <= n; j++) { const u = j / n; x.lineTo(u * o.S, mix(y0, y1, u) - (wave ? wave(u) : 0)); } x.lineTo(a, b); };
    x.lineJoin = 'round'; x.lineCap = 'round';
    /* at its real speed the eye sees a narrow blur: still at both ends, widest in the middle. look.blur is half its width there, look.q where the string is in this frame */
    if (look.blur > 0.2) { const c = base, B = look.blur, edge = (g, s) => { for (let j = 0; j <= 48; j++) { const u = s > 0 ? j / 48 : 1 - j / 48, w = thick / 2 + g + B * bow(u); x.lineTo(u * o.S, mix(y0, y1, u) - s * w); } }, band = g => { x.beginPath(); edge(g, 1); edge(g, -1); x.closePath(); }, ends = () => { x.beginPath(); x.moveTo(-bw * 1.12, y0); x.lineTo(0, y0); x.moveTo(o.S, y1); x.lineTo(a, b); };
      ends(); ink(x, thick + (o.edge ?? 2.4), look.edge || INK); ends(); ink(x, thick, base); const full = thick / (thick + 1.5 * B); x.save(); band((o.edge ?? 2.4) / 2); x.globalAlpha = 0.3 + 0.7 * full; x.fillStyle = INK; x.fill(); band(0); x.globalAlpha = 0.5 + 0.5 * full; x.fillStyle = c; x.fill();
      if (look.q !== undefined) { x.globalAlpha = 0.75; x.beginPath(); for (let j = 0; j <= 48; j++) { const u = j / 48; x.lineTo(u * o.S, mix(y0, y1, u) - look.q * B * bow(u)); } ink(x, Math.max(1, thick * 0.7), look.c ? '#fff3a6' : wound ? '#ffdfa6' : '#ffffff'); } x.restore(); return; }
    if (wave && look.reach) { /* how far it swings, faintly */ x.beginPath(); for (const s of [1, -1]) for (let j = 0; j <= 40; j++) { const u = s > 0 ? j / 40 : 1 - j / 40, q = [u * o.S, mix(y0, y1, u) - s * look.reach * Math.sin(Math.PI * u)]; j || s < 0 ? x.lineTo(...q) : x.moveTo(...q); } x.closePath(); x.fillStyle = look.haze || 'rgba(255,224,74,.2)'; x.fill(); }
    path(); ink(x, thick + (o.edge ?? 2.4), look.edge || INK); path(); ink(x, thick, base); if (wound && thick > 2.6 && o.detail !== 0) { x.setLineDash([1.3, 1.9]); x.lineCap = 'butt'; path(); ink(x, thick * 0.86, look.c ? 'rgba(150,100,0,.55)' : '#a8733a'); x.setLineDash([]); }
  }

  /* ---- the open case that the guitar lies in ---- */
  function box(x, W, H, o, ox, oy) {
    x.fillStyle = '#7b2b4f'; x.fillRect(0, 0, W, H); x.save(); x.strokeStyle = 'rgba(40,8,26,.32)'; x.lineWidth = 1.6; const d = 46; for (let a = -H; a < W + H; a += d) { x.beginPath(); x.moveTo(a, 0); x.lineTo(a + H, H); x.moveTo(a + H, 0); x.lineTo(a, H); x.stroke(); }
    x.fillStyle = 'rgba(255,190,215,.35)'; for (let j = 0; j * d / 2 < H; j++) for (let i = (j % 2) - 1; i * d / 2 < W + d; i += 2) { oval(x, i * d / 2 + ((H % d) ? 0 : 0), j * d / 2, 1.7); x.fill(); } x.restore();
    /* the hollow, cut to the guitar's shape */
    x.save(); x.translate(ox, oy); const g = 20, hn = half(o, 1) * 1.62 + headLen(o) * 0.33; for (const [q, c] of [[g + 3, '#4a1230'], [g, '#5a1b3a']]) { x.fillStyle = c; outline(x, o.S, o.V, q); x.fill(); rr(x, 0.4 * o.S, -half(o, 0.4) - q, 0.66 * o.S, 2 * (half(o, 0.4) + q), 20); x.fill(); rr(x, o.S - q * 0.6, -hn - q * 0.7, headLen(o) + q * 1.7, 2 * (hn + q * 0.7), 24); x.fill(); } x.restore();
  }
  const rim = (x, W, H, t) => { for (const s of [0, 1]) { const y = s ? H - t : 0; x.fillStyle = '#222b3b'; x.fillRect(0, y, W, t); x.fillStyle = INK; x.fillRect(0, s ? y - 2.5 : y + t, W, 2.5); x.setLineDash([9, 6]); x.beginPath(); x.moveTo(0, y + t / 2); x.lineTo(W, y + t / 2); ink(x, 1.6, '#d8b071'); x.setLineDash([]); } };

  /* ---- words ---- */
  const wid = (x, t, s, w = 800) => { x.font = w + ' ' + s + 'px ' + FONT; return x.measureText(t).width; };
  /* a row of pieces: 'text', {s:'T'} a subscript, {p:'−2'} a power, {root:[...]} a square root, {over:[top, bottom]} a fraction. Returns its width */
  function formula(x, row, px, py, s, c, dry) {
    let a = px; for (const q of row) {
      if (typeof q === 'string') { const w = wid(x, q, s); if (!dry) { x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillStyle = c; x.fillText(q, a, py); } a += w; }
      else if (q.s || q.p) { const z = s * 0.68, w = wid(x, q.s || q.p, z); if (!dry) { x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillStyle = c; x.fillText(q.s || q.p, a + 0.5, py + s * (q.s ? 0.3 : -0.34)); } a += w + 1.5; }
      else if (q.c) a += formula(x, q.row, a, py, s, q.c, dry);
      else if (q.over) { const z = s * 0.86, w1 = formula(x, q.over[0], 0, 0, z, c, 1), w2 = formula(x, q.over[1], 0, 0, z, c, 1), w = Math.max(w1, w2) + 6; if (!dry) { formula(x, q.over[0], a + (w - w1) / 2, py - s * 0.6, z, c); formula(x, q.over[1], a + (w - w2) / 2, py + s * 0.66, z, c); x.strokeStyle = c; x.lineWidth = Math.max(1.4, s * 0.09); x.beginPath(); x.moveTo(a + 1, py); x.lineTo(a + w - 1, py); x.stroke(); } a += w + 2; }
      else if (q.root) { const r = s * 0.62, w = formula(x, q.root, 0, 0, s, c, 1), up = s * 1.24, dn = s * 1.22; if (!dry) { formula(x, q.root, a + r + 3, py, s, c); x.strokeStyle = c; x.lineWidth = Math.max(1.5, s * 0.1); x.lineJoin = 'round'; x.beginPath(); x.moveTo(a, py + s * 0.2); x.lineTo(a + r * 0.3, py + s * 0.05); x.lineTo(a + r * 0.62, py + dn); x.lineTo(a + r, py - up); x.lineTo(a + r + w + 5, py - up); x.stroke(); } a += r + w + 7; }
    } return a - px;
  }
  const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹', sci = (v, d = 2) => { const [m, e] = v.toExponential(d).split('e'); return [m, +e]; };
  const card = (x, a, b, w, h, c, r = 14) => { x.fillStyle = '#101b2c'; rr(x, a, b, w, h, r); x.fill(); if (c) { x.save(); x.clip(); x.fillStyle = c; x.fillRect(a, b, r > 11 ? 7 : 5, h); x.restore(); } rr(x, a, b, w, h, r); ink(x, 3); };

  /* ---- the bench for one string ---- */
  function room(x, W, H, top, nar) {
    x.fillStyle = '#2f7f86'; x.fillRect(0, 0, W, H); x.lineWidth = 1.5; x.strokeStyle = 'rgba(12,52,62,.28)'; const bw = 64, bh = 24; for (let j = 0; j * bh < top; j++) for (let i = -1; i * bw < W; i++) { x.strokeRect(i * bw + (j % 2) * bw / 2, j * bh, bw, bh); }
    x.fillStyle = '#c98b4d'; x.fillRect(0, top, W, H - top); x.fillStyle = '#dba15f'; x.fillRect(0, top, W, nar ? 7 : 11); x.strokeStyle = 'rgba(96,54,20,.42)'; x.lineWidth = 1.4; const q = rand(4); for (let j = 0; j < 9; j++) { const y = top + 16 + j * 15; if (y > H) break; let a = -q() * 90; while (a < W) { const l = 90 + 170 * q(); x.beginPath(); x.moveTo(a, y); x.bezierCurveTo(a + l * 0.3, y - 2, a + l * 0.6, y + 2, a + l, y); x.stroke(); a += l + 18; } } x.fillStyle = INK; x.fillRect(0, top - 1.5, W, 3);
  }
  function chalkboard(x, a, b, w, h) { rr(x, a, b, w, h, 8); x.fillStyle = '#a8662f'; x.fill(); ink(x, 3); rr(x, a + 8, b + 8, w - 16, h - 16, 4); x.fillStyle = '#1f3b37'; x.fill(); x.save(); x.clip(); x.fillStyle = 'rgba(255,255,255,.045)'; for (const [u, z] of [[0.12, 26], [0.2, 10], [0.7, 34]]) { poly(x, [[a + w * u, b + h], [a + w * u + z, b + h], [a + w * u + z + h * 0.9, b], [a + w * u + h * 0.9, b]]); x.fill(); } x.restore(); rr(x, a + 8, b + 8, w - 16, h - 16, 4); ink(x, 2.4); }
  /* a clamp at the fixed end, and the winch that slides along the ruler. k: size, y: the string's height, base: the bench */
  function clampPost(x, px, y, base, k) { rr(x, px - 34 * k, base - 17 * k, 48 * k, 17 * k, 4 * k); x.fillStyle = '#5b6b80'; x.fill(); ink(x, 2.6); poly(x, [[px - 26 * k, base - 17 * k], [px - 21 * k, y - 17 * k], [px + 1 * k, y - 17 * k], [px + 1 * k, base - 17 * k]]); x.closePath(); x.fillStyle = '#7d8ea5'; x.fill(); ink(x, 2.6); poly(x, [[px - 24 * k, base - 20 * k], [px - 20 * k, y - 14 * k], [px - 14 * k, y - 14 * k], [px - 14 * k, base - 20 * k]]); x.closePath(); x.fillStyle = '#a5b4c7'; x.fill(); rr(x, px - 5 * k, y - 9 * k, 9 * k, 18 * k, 3 * k); x.fillStyle = '#fff4dc'; x.fill(); ink(x, 2); for (const s of [-24, 4]) { oval(x, px + s * k, base - 8.5 * k, 3.6 * k); x.fillStyle = '#d7dee7'; x.fill(); ink(x, 1.6); } }
  function winch(x, px, y, base, k, share, turn) {
    rr(x, px - 14 * k, base - 17 * k, 92 * k, 17 * k, 4 * k); x.fillStyle = '#5b6b80'; x.fill(); ink(x, 2.6); poly(x, [[px, base - 17 * k], [px, y - 17 * k], [px + 24 * k, y - 17 * k], [px + 30 * k, base - 17 * k]]); x.closePath(); x.fillStyle = '#7d8ea5'; x.fill(); ink(x, 2.6);
    /* the dial that reads the tension */
    const cx = px + 45 * k, cy = y - 2 * k, r = 36 * k; oval(x, cx, cy, r); x.fillStyle = '#c4452f'; x.fill(); ink(x, 3); oval(x, cx, cy, r * 0.8); x.fillStyle = '#fbf6ea'; x.fill(); ink(x, 2); const A = u => (-220 + 260 * u) * Math.PI / 180; for (let i = 0; i <= 10; i++) { const a = A(i / 10), l = i % 5 ? 0.66 : 0.58; x.beginPath(); x.moveTo(cx + r * 0.74 * Math.cos(a), cy + r * 0.74 * Math.sin(a)); x.lineTo(cx + r * l * Math.cos(a), cy + r * l * Math.sin(a)); ink(x, i % 5 ? 1.4 : 2.2); } x.beginPath(); x.arc(cx, cy, r * 0.5, A(0), A(share)); ink(x, r * 0.11, '#ffb52e'); const a = A(share); x.beginPath(); x.moveTo(cx - r * 0.16 * Math.cos(a), cy - r * 0.16 * Math.sin(a)); x.lineTo(cx + r * 0.64 * Math.cos(a), cy + r * 0.64 * Math.sin(a)); ink(x, 3.4 * k, '#c4452f'); oval(x, cx, cy, r * 0.12); x.fillStyle = INK; x.fill();
    /* the crank */
    const qx = px + 14 * k, qy = base - 34 * k, l = 21 * k, ex = qx + l * Math.cos(turn), ey = qy + l * Math.sin(turn); x.beginPath(); x.moveTo(qx, qy); x.lineTo(ex, ey); ink(x, 10 * k); x.beginPath(); x.moveTo(qx, qy); x.lineTo(ex, ey); ink(x, 5.5 * k, '#d7dee7'); oval(x, qx, qy, 6 * k); x.fillStyle = '#d7dee7'; x.fill(); ink(x, 2); oval(x, ex, ey, 7 * k); x.fillStyle = '#ffb52e'; x.fill(); ink(x, 2.2);
    rr(x, px - 4 * k, y - 9 * k, 9 * k, 18 * k, 3 * k); x.fillStyle = '#fff4dc'; x.fill(); ink(x, 2);
  }
  /* a metre stick from 0 to len metres, ppm pixels to a metre */
  function ruler(x, x0, y, ppm, len, h, nar) { rr(x, x0 - 11, y, len * ppm + (nar ? 42 : 52), h, 3); x.fillStyle = '#ffe08a'; x.fill(); ink(x, 2.4); for (let c = 0; c <= Math.round(len * 100); c += nar ? 2 : 1) { const a = x0 + c / 100 * ppm, l = c % 10 === 0 ? 0.5 : c % 5 === 0 ? 0.36 : 0.22; x.beginPath(); x.moveTo(a, y + 1); x.lineTo(a, y + h * l); x.lineCap = 'butt'; ink(x, c % 10 ? 1 : 1.8); } for (let c = 0; c <= Math.round(len * 100); c += nar ? 20 : 10) txt(x, String(c), x0 + c / 100 * ppm, y + h * 0.74, { a: 'center', s: nar ? 10.5 : 12, w: 800, c: INK }); txt(x, 'cm', x0 + len * ppm + (nar ? 27 : 35), y + h * 0.74, { a: 'right', s: nar ? 10.5 : 12, w: 800, c: INK }); }

  /* ==== the concert ==== */
  const limb = (x, p, w, col, e) => { const go = g => { x.beginPath(); p.forEach(([a, b], i) => { x.moveTo(a + w[i] / 2 + g, b); x.arc(a, b, w[i] / 2 + g, 0, TAU); if (i < p.length - 1) { const [c, d] = p[i + 1], l = Math.hypot(c - a, d - b) || 1, u = -(d - b) / l, v = (c - a) / l, r = w[i] / 2 + g, s = w[i + 1] / 2 + g; x.moveTo(a + u * r, b + v * r); x.lineTo(a - u * r, b - v * r); x.lineTo(c - u * s, d - v * s); x.lineTo(c + u * s, d + v * s); x.closePath(); } }); x.fill('nonzero'); }; x.fillStyle = INK; go(e); x.fillStyle = col; go(0); };
  const joint = (a, b, p, q, z) => { const dx = b[0] - a[0], dy = b[1] - a[1], r = Math.min(Math.hypot(dx, dy), p + q - 1e-4), t = Math.atan2(dy, dx) + z * Math.acos(clamp((p * p + r * r - q * q) / (2 * p * r || 1), -1, 1)); return [a[0] + p * Math.cos(t), a[1] + p * Math.sin(t)]; };
  const SKIN = ['#f0bd93', '#c98a5c', '#8d5a3a'], art = (x, list, z = 1) => { x.lineJoin = x.lineCap = 'round'; for (const [d, fill, edge, w = 1] of list) { const p = Game.path(d); if (fill) { x.fillStyle = fill; x.fill(p); } if (edge) { x.strokeStyle = edge; x.lineWidth = w * z; x.stroke(p); } } };
  const LOCKS = {
    li: [['M-9.2 1.4Q-11.6 -4 -10.2 -8.4Q-8.4 -14 -1.6 -13.8Q4.6 -15.6 8.6 -11.2Q11.6 -7.6 9.3 1.4L8.2 -1.6Q8 -4 6.8 -5.6Q5 -4 3.2 -6.4Q1 -3.8 -1.8 -6.2Q-4 -3.6 -6.4 -5.4Q-7.8 -3.6 -8.2 -1.6Z', 1], ['M-7.4 -7Q-6 -11 -1.6 -11.6M-2 -8Q1 -11.4 5 -11.4M3.8 -8Q5.8 -9.8 7.8 -8.6', 0, 1.2]],
    curly: [['M-8.6 1Q-12.4 .4 -11.4 -3.4Q-14 -6.4 -10.8 -9Q-11 -13 -7 -13Q-4.8 -16.6 -1 -14.6Q2.6 -17 5.6 -14Q9.8 -14.4 10.2 -10.4Q13.8 -8.4 11.6 -5Q13 -.6 8.8 1L7.8 -2.4Q7.4 -5.6 4.6 -5.2Q2.6 -7.4 0 -5.6Q-2.6 -7.4 -4.6 -5.2Q-7.6 -5.4 -7.8 -2.4Z', 1], ['M-9 -5Q-9 -8 -6 -8.4M-4.4 -9.6Q-4 -12.4 -1 -12M2 -9.4Q3 -12.2 6 -11', 0, 1.1]],
    pony: [['M-8.8 2.4Q-11.4 -3 -9.8 -8Q-7.6 -13.6 0 -13.6Q7.6 -13.6 9.8 -8Q11.4 -3 8.8 2.4Q8.6 -3.6 5.4 -6.6Q0 -4.2 -5 -6.4Q-8.4 -3.4 -8.8 2.4Z', 1], ['M-7 -7Q-4.6 -11 0 -11.2M3 -8.4Q5.6 -9.8 7 -7', 0, 1.1]],
  };
  /* a face from the front, r its size. mood: smile, play (singing along), sour, glad */
  const SEEN = {}; /* where Mr. Li's head and strings were drawn last, for endings.js */
  function head(x, cx, cy, r, c, mood, tilt = 0) {
    if (c.li) SEEN.head = [cx, cy, r, tilt];
    const z = r / 10, e = clamp(r * 0.13, 1.3, 2.4) / z; x.save(); x.translate(cx, cy); x.rotate(tilt); x.scale(z, z); const E = l => art(x, l, 1);
    if (c.hair === 'pony') { E([['M7 -9Q15.6 -13 17.6 -4Q19 3 14.6 8Q15 1.4 11.6 -1.4Q8.6 -3.4 7 -9Z', c.hue, INK, e]]); }
    for (const s of [-1, 1]) { oval(x, s * 9.1, 1, 2, 2.7); x.fillStyle = c.skin; x.fill(); ink(x, e); }
    E([['M-8.7 -3Q-9.3 4.6 -5.8 7.9Q-3 10.6 0 10.6Q3 10.6 5.8 7.9Q9.3 4.6 8.7 -3Q8 -10 0 -10Q-8 -10 -8.7 -3Z', c.skin, INK, e], ...LOCKS[c.hair].map(([d, f, w]) => f ? [d, c.hue, INK, e] : [d, 0, c.li ? '#5f6a84' : 'rgba(255,255,255,.35)', w])]);
    const shut = mood === 'sour' || mood === 'glad', ey = 0.6, ex = 4.2;
    if (c.li) { E([['M-7.5 -1.9H-1.1V3.2H-7.5ZM1.1 -1.9H7.5V3.2H1.1Z', '#f6fafe', '#0c0f16', 1.5], ['M-1.1 -.2Q0 -1 1.1 -.2M-7.5 -.6L-9 -1M7.5 -.6L9 -1', 0, '#0c0f16', 1.4]]); }
    if (mood === 'sour') E([['M-5.6 -.7L-3 .7L-5.6 2M5.6 -.7L3 .7L5.6 2', 0, INK, 1.4], ['M-6.6 -4.2L-2.6 -2.9M6.6 -4.2L2.6 -2.9', 0, c.li ? '#0c0f16' : c.hue, 1.4], ['M-4 7Q-2.6 5.2 -1.3 6.6T1.3 6.6T4 6.4', 0, INK, 1.5]]);
    else if (mood === 'glad') E([['M-5.8 1.2Q-4.2 -1 -2.6 1.2M2.6 1.2Q4.2 -1 5.8 1.2', 0, INK, 1.4], ['M-6.4 -4Q-4.4 -5 -2.6 -4M6.4 -4Q4.4 -5 2.6 -4', 0, c.li ? '#0c0f16' : c.hue, 1.3], ['M-3.8 4.6Q0 5.8 3.8 4.6Q3.4 8.9 0 8.9Q-3.4 8.9 -3.8 4.6Z', '#7a2230', INK, 1], ['M-2.9 5.2Q0 6 2.9 5.2L2.7 6.2Q0 6.9 -2.7 6.2Z', '#fff']]);
    else { for (const s of [-1, 1]) { oval(x, s * ex, ey, 1.15, 1.35); x.fillStyle = INK; x.fill(); } E([['M-6.2 -3.6Q-4.4 -4.6 -2.7 -3.7M6.2 -3.6Q4.4 -4.6 2.7 -3.7', 0, c.li ? '#0c0f16' : c.hue, 1.3], ['M-3.1 6Q0 8.2 3.1 6', 0, INK, 1.4]]); }
    E([['M-.4 2.6Q1.3 4 -.2 4.3', 0, 'rgba(70,30,20,.75)', 1]]); x.restore();
  }
  const hand = (x, a, b, r, c, e) => { oval(x, a, b, r); x.fillStyle = c; x.fill(); ink(x, e); };
  /* a small electric bass, in the same units as Guitar's: saddle 0, nut S */
  function bass(x, S, e, hue) {
    x.lineJoin = 'round'; x.beginPath(); x.moveTo(-0.2 * S, 0); x.bezierCurveTo(-0.24 * S, -0.2 * S, -0.02 * S, -0.22 * S, 0.06 * S, -0.13 * S); x.bezierCurveTo(0.12 * S, -0.1 * S, 0.2 * S, -0.25 * S, 0.33 * S, -0.2 * S); x.quadraticCurveTo(0.27 * S, -0.13 * S, 0.25 * S, -0.04 * S); x.lineTo(0.25 * S, 0.04 * S); x.quadraticCurveTo(0.24 * S, 0.12 * S, 0.29 * S, 0.17 * S); x.bezierCurveTo(0.18 * S, 0.22 * S, 0.12 * S, 0.12 * S, 0.05 * S, 0.14 * S); x.bezierCurveTo(-0.04 * S, 0.24 * S, -0.24 * S, 0.2 * S, -0.2 * S, 0); x.closePath(); x.fillStyle = hue; x.fill(); ink(x, e); x.save(); x.clip(); x.fillStyle = '#fff4dc'; x.beginPath(); x.moveTo(-0.02 * S, 0.06 * S); x.quadraticCurveTo(0.1 * S, 0.2 * S, 0.3 * S, 0.05 * S); x.lineTo(0.3 * S, -0.06 * S); x.lineTo(0.02 * S, -0.07 * S); x.fill(); x.restore();
    rr(x, 0.03 * S, -0.055 * S, 0.035 * S, 0.11 * S, 1); x.fillStyle = INK; x.fill(); rr(x, 0.14 * S, -0.055 * S, 0.035 * S, 0.11 * S, 1); x.fill(); rr(x, -0.05 * S, -0.045 * S, 0.035 * S, 0.09 * S, 1); x.fillStyle = '#cfd8e2'; x.fill(); ink(x, e * 0.5);
    poly(x, [[0.22 * S, -0.038 * S], [S, -0.028 * S], [S, 0.028 * S], [0.22 * S, 0.038 * S]]); x.closePath(); x.fillStyle = '#b8793f'; x.fill(); ink(x, e * 0.9); for (let n = 1; n < 16; n += 2) { const a = FRET(n) * S; x.beginPath(); x.moveTo(a, -0.028 * S); x.lineTo(a, 0.028 * S); ink(x, 0.8, '#f3dfb5'); }
    poly(x, [[S, -0.03 * S], [1.05 * S, -0.055 * S], [1.21 * S, -0.045 * S], [1.23 * S, 0.0], [1.06 * S, 0.045 * S], [S, 0.03 * S]]); x.closePath(); x.fillStyle = '#b8793f'; x.fill(); ink(x, e * 0.9); for (let i = 0; i < 4; i++) { oval(x, (1.055 + 0.045 * i) * S, (-0.085 + 0.004 * i) * S, 0.018 * S); x.fillStyle = '#e6ecf2'; x.fill(); ink(x, e * 0.55); }
    for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(-0.04 * S, (i - 1.5) * 0.018 * S); x.lineTo(S, (i - 1.5) * 0.014 * S); ink(x, 0.9, '#f2f5f8'); }
  }
  /* someone standing with a guitar. (px, py) under the feet, k pixels to a hundredth of their height. o: look, mood, strum (-1 to 1), fret (0 to 1), bob, tap, tool(x, S, e) */
  function player(x, px, py, k, c, o) {
    const e = clamp(k * 1.05, 1.4, 2.6), P = (a, b) => [px + a * k, py + b * k], bob = (o.bob || 0), B = (a, b) => P(a + (o.lean || 0) * (-b) * 0.012, b + bob), sour = o.mood === 'sour';
    oval(x, px, py + 1 * k, 21 * k, 3.4 * k); x.fillStyle = 'rgba(10,10,20,.35)'; x.fill();
    /* a white sock shows between the shoe and the trouser leg, which ends in a straight hem d before the ankle */ 
    const cuffed = (x, kn, an, d, w, edge, e, draw) => { const l = Math.hypot(an[0] - kn[0], an[1] - kn[1]) || 1, u = (an[0] - kn[0]) / l, v = (an[1] - kn[1]) / l, P = (s, t) => [an[0] - u * s - v * t, an[1] - v * s + u * t], b = w * 0.8 + e; x.save(); x.beginPath(); x.rect(-1e4, -1e4, 2e4, 2e4); [P(d, -b), P(d, b), P(-3 * w, b), P(-3 * w, -b)].forEach((q, i) => x[i ? 'lineTo' : 'moveTo'](...q)); x.closePath(); x.clip('evenodd'); draw(); x.restore(); x.strokeStyle = edge; x.lineWidth = e; x.lineCap = 'butt'; x.beginPath(); x.moveTo(...P(d - e / 2, -w / 2 - e)); x.lineTo(...P(d - e / 2, w / 2 + e)); x.stroke(); x.lineCap = 'round'; };
    for (const s of [-1, 1]) { const ft = s > 0 ? (o.tap || 0) : 0, hip = B(s * 4.8, -44), kn = P(s * 7.4, -23 + bob * 0.4), an = P(s * 8.4, -4.5); limb(x, [P(s * 8.2, -13), an], [5.6 * k, 5.6 * k], '#fbfcfe', e); cuffed(x, kn, an, 5.2 * k, 7.6 * k, INK, e, () => limb(x, [hip, kn, an], [11 * k, 8.6 * k, 7.2 * k], c.legs, e)); x.save(); x.translate(...P(s * 8.4 - s * 2, -0.4)); x.rotate(-s * ft * 0.35); x.beginPath(); x.moveTo(-s * 2.6 * k, 0); x.lineTo(-s * 2.6 * k, -4.6 * k); x.quadraticCurveTo(s * 3 * k, -6.4 * k, s * 6 * k, -4 * k); x.quadraticCurveTo(s * 10.4 * k, -3.2 * k, s * 10 * k, 0); x.closePath(); x.fillStyle = c.shoe; x.fill(); ink(x, e); x.beginPath(); x.moveTo(-s * 2.4 * k, -0.7 * k); x.lineTo(s * 9.8 * k, -0.7 * k); ink(x, 1.6 * k, c.sole || '#3a2114'); x.restore(); }
    /* the arm on the neck goes behind the guitar at the hand; both upper arms sit beside the body */
    const sl = B(-10.6, -71.5), sr = B(10.6, -71.5);
    /* body */
    x.beginPath(); const T = [[-6, -77], [-13, -74], [-14, -69], [-9.6, -45], [-9.4, -40.5], [9.4, -40.5], [9.6, -45], [14, -69], [13, -74], [6, -77]].map(q => B(...q)); x.moveTo(...T[0]); x.quadraticCurveTo(...T[1], ...T[2]); x.lineTo(...T[3]); x.lineTo(...T[4]); x.lineTo(...T[5]); x.lineTo(...T[6]); x.lineTo(...T[7]); x.quadraticCurveTo(...T[8], ...T[9]); x.closePath(); x.lineJoin = 'round'; x.fillStyle = c.top; x.fill(); ink(x, e);
    limb(x, [B(0, -76.2), B(0, -80)], [6.6 * k, 6.6 * k], c.skin, e); x.beginPath(); x.moveTo(...B(-5.4, -76.4)); x.quadraticCurveTo(...B(0, -72.6), ...B(5.4, -76.4)); ink(x, 3.6 * k + e, INK); x.beginPath(); x.moveTo(...B(-5.4, -76.4)); x.quadraticCurveTo(...B(0, -72.6), ...B(5.4, -76.4)); ink(x, 3.2 * k, c.trim);
    if (c.print) { const [a, b] = B(5, -64); art2(x, a, b, k, c.print); }
    /* strap, guitar */
    x.beginPath(); x.moveTo(...B(-13, -51)); x.lineTo(...B(9.4, -75)); ink(x, 3.4 * k + e); x.beginPath(); x.moveTo(...B(-13, -51)); x.lineTo(...B(9.4, -75)); ink(x, 3 * k, c.strap); const S = (c.reach || 38) * k, t = -0.24 + (o.tip || 0), O = B(-12, -50), G = (a, b) => [O[0] + a * S * Math.cos(t) - b * S * Math.sin(t), O[1] + a * S * Math.sin(t) + b * S * Math.cos(t)];
    /* an arm in one outline: shoulder S, elbow E, wrist W. The forearm comes toward us, so a crease runs into the bend where it lies over the upper arm */
    const arm = (S, E, W, w) => {
      const n = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; }, u = n(S, E), v = n(E, W), M = [mix(E[0], W[0], 0.35), mix(E[1], W[1], 0.35)], cut = [mix(S[0], E[0], 0.62), mix(S[1], E[1], 0.62)], q = c.bare ? 0.84 : 1;
      if (c.bare) { limb(x, [cut, E, M, W], [w[1] * q, w[1] * q, w[2] * q, w[3] * q].map(z => z * k), c.skin, e); limb(x, [S, cut], [w[0] * k, w[0] * 0.98 * k], c.top, e); } else limb(x, [S, E, M, W], w.map(z => z * k), c.top, e);
      if (c.bare || Math.hypot(W[0] - E[0], W[1] - E[1]) < 11 * k) return; /* the bend is hidden, or a sleeve ends there */
      const g = n([0, 0], [v[0] - u[0], v[1] - u[1]]), r = w[2] * q * k / 2, h = Math.max(0.42, Math.abs(g[0] * v[1] - g[1] * v[0])), C = [E[0] + g[0] * r / h, E[1] + g[1] * r / h], J = t => [C[0] - v[0] * r * t - g[0] * r * t * t * 0.16, C[1] - v[1] * r * t - g[1] * r * t * t * 0.16]; x.lineCap = 'round'; x.beginPath(); x.moveTo(...C); x.quadraticCurveTo(...J(0.7), ...J(1.35)); ink(x, e);
    };
    /* fretting arm: the elbow hangs a little out from the side, below the neck, and the forearm comes up behind the neck to the hand */
    const fu = mix(0.62, 0.9, o.fret ?? 0.6), fh = G(fu, 0.05), FE = B(15, -52); arm(sr, FE, fh, [8.4, 7.4, 7, 5.6]); hand(x, ...G(fu, 0.035), 3.9 * k, c.skin, e);
    if (c.li) SEEN.strings = G;
    x.save(); x.translate(...O); x.rotate(t); o.tool(x, S, e); x.restore();
    for (let i = 0; i < 4; i++) { const a = G(fu - 0.055 + 0.036 * i, 0.045), b = G(fu - 0.05 + 0.034 * i, -0.012); x.lineCap = 'round'; x.beginPath(); x.moveTo(...a); x.lineTo(...b); ink(x, 2.1 * k + e * 0.8); x.beginPath(); x.moveTo(...a); x.lineTo(...b); ink(x, 2.1 * k, c.skin); }
    /* strumming hand */
    const sh = G(0.17, (o.strum || 0) * 0.11), sw = (122 - 5 * (o.strum || 0)) * Math.PI / 180, e2 = [sl[0] + 17.6 * k * Math.cos(sw), sl[1] + 17.6 * k * Math.sin(sw)]; /* the elbow rests at the edge of the guitar and hardly moves; the forearm swings from it over the top edge */ arm(sl, e2, sh, [8.4, 7.4, 7.2, 5.4]); hand(x, ...sh, 4.1 * k, c.skin, e); { const [a, b] = G(0.2, (o.strum || 0) * 0.11 + 0.03); poly(x, [[a, b - 1.6 * k], [a + 3.4 * k, b], [a, b + 1.8 * k]]); x.closePath(); x.fillStyle = '#ff6b57'; x.fill(); ink(x, e * 0.6); }
    head(x, ...B(0, -84.9), 9.6 * k, c, o.mood, (o.nod || 0) + (sour ? -0.07 : 0));
  }
  const art2 = (x, a, b, k, c) => { x.beginPath(); for (let i = 0; i <= 20; i++) x.lineTo(a + (i / 20 - 0.5) * 8 * k, b - Math.sin(i / 20 * TAU) * 2 * k); ink(x, 1.3 * k, c); };
  const LOOK = {
    li: { li: 1, skin: SKIN[0], hair: 'li', hue: '#1b1d26', top: '#4a5568', trim: '#39424f', legs: '#3f62a0', shoe: '#8a5530', sole: '#4c2c17', strap: '#2a9d8f' },
    bass: { skin: SKIN[2], hair: 'curly', hue: '#231712', top: '#f2622e', trim: '#ffd9a8', legs: '#39465c', shoe: '#f3f5f8', sole: '#9aa7b6', strap: '#ffd45e', bare: 1, reach: 45 },
    drum: { skin: SKIN[1], hair: 'pony', hue: '#4a2c1c', top: '#2f9e8f', trim: '#c9f2e8', legs: '#333', bare: 1 },
  };
  /* the drummer behind the kit. beat: [left arm up, right arm up, kick] from 0 to 1 */
  function drums(x, px, py, k, mood, beat, nod) {
    const e = clamp(k * 1.05, 1.4, 2.6), P = (a, b) => [px + a * k, py + b * k], c = LOOK.drum, [l, r, kick] = beat, stand = (a, b, d) => { x.beginPath(); x.moveTo(...P(a, b)); x.lineTo(...P(a, 0)); x.moveTo(...P(a, -9)); x.lineTo(...P(a - 6, 0)); x.moveTo(...P(a, -9)); x.lineTo(...P(a + 6, 0)); ink(x, 1.6 * k + e); x.beginPath(); x.moveTo(...P(a, b)); x.lineTo(...P(a, 0)); x.moveTo(...P(a, -9)); x.lineTo(...P(a - 6, 0)); x.moveTo(...P(a, -9)); x.lineTo(...P(a + 6, 0)); ink(x, 1.5 * k, '#c7d0da'); };
    const cym = (a, b, w, t) => { x.save(); x.translate(...P(a, b)); x.rotate(t); oval(x, 0, 0, w * k, 2.3 * k); x.fillStyle = '#f0c04a'; x.fill(); ink(x, e); oval(x, 0, -0.9 * k, w * 0.34 * k, 1.5 * k); x.fillStyle = '#ffde86'; x.fill(); ink(x, e * 0.6); x.restore(); }, drum = (a, b, w, h, c1, c2) => { const [q, z] = P(a, b); x.beginPath(); x.moveTo(q - w * k, z); x.lineTo(q - w * k, z + h * k); x.quadraticCurveTo(q, z + (h + 4.4) * k, q + w * k, z + h * k); x.lineTo(q + w * k, z); x.closePath(); x.fillStyle = c1; x.fill(); ink(x, e); x.fillStyle = 'rgba(255,255,255,.2)'; x.fillRect(q - w * 0.7 * k, z + 1.6 * k, w * 0.26 * k, h * k * 0.9); for (const s of [-0.55, 0, 0.55]) { x.beginPath(); x.moveTo(q + s * w * k, z + (2.4 + (1 - s * s) * 1.6) * k); x.lineTo(q + s * w * k, z + (h - 0.6 + (1 - s * s) * 1.6) * k); ink(x, 1.1 * k, '#dfe6ee'); } oval(x, q, z, w * k, 3 * k); x.fillStyle = '#f4f7fb'; x.fill(); ink(x, e); };
    stand(-37, -62, 0); stand(37, -66, 0); stand(-31, -40, 0);
    limb(x, [P(0, -46), P(0, -61)], [21 * k, 24 * k], c.top, e); limb(x, [P(0, -70.6), P(0, -74)], [6.4 * k, 6.4 * k], c.skin, e); /* a short neck, then the collar */ for (const [w, q] of [[3.6 * k + e, INK], [3.2 * k, c.trim]]) { x.lineCap = 'round'; x.beginPath(); x.moveTo(...P(-5.4, -70.8)); x.quadraticCurveTo(...P(0, -66.8), ...P(5.4, -70.8)); ink(x, w, q); }
    head(x, ...P(0, -80), 9.6 * k, c, mood, nod);
    drum(-25, -42, 11, 9, '#e8edf3', 0); drum(27, -41.4, 12, 29.4, '#c4452f', 0); /* these two are under the sticks */
    for (const [s, up, tx, ty] of [[-1, l, -23, -43], [1, r, 21, -43]]) { const sh = P(s * 11.4, -65), /* the elbow stays out at the side while the forearm lifts, so it swings past in front of the body */ hd = P(mix(tx * 0.72, s * 23, up) - s * 5 * Math.sin(Math.PI * up), mix(ty - 5.5, -76, up)), lift = mix(1.1, 1.34, up), el = [sh[0] + s * 14 * k * Math.sin(lift), sh[1] + 14 * k * Math.cos(lift)], tip = P(mix(tx * 1.12, s * 15, up), mix(ty + 0.8, -96, up)), base = [hd[0] - (tip[0] - hd[0]) * 0.2, hd[1] - (tip[1] - hd[1]) * 0.2]; limb(x, [sh, el, hd], [8 * k, 6.6 * k, 5 * k], c.skin, e); limb(x, [sh, [mix(sh[0], el[0], 0.55), mix(sh[1], el[1], 0.55)]], [8.8 * k, 8.4 * k], c.top, e); x.lineCap = 'round'; x.beginPath(); x.moveTo(...base); x.lineTo(...tip); ink(x, 1.8 * k + e); x.beginPath(); x.moveTo(...base); x.lineTo(...tip); ink(x, 1.8 * k, '#ffe3ae'); hand(x, ...hd, 3.8 * k, c.skin, e); }
    drum(-10, -52, 9.4, 9, '#c4452f', 0); drum(10, -52, 9.4, 9, '#c4452f', 0);
    cym(-37, -62, 13, -0.14 + 0.1 * l); cym(37, -66, 14, 0.14 - 0.1 * r); cym(-39, -45, 9, 0); cym(-39, -46.6, 9, 0);
    const [bx, by] = P(0, -20.5), R = 20.5 * k * (1 + 0.012 * kick); oval(x, bx, by, R); x.fillStyle = '#c4452f'; x.fill(); ink(x, e * 1.2); oval(x, bx, by, R * 0.86); x.fillStyle = '#fff6e3'; x.fill(); ink(x, e); x.save(); x.clip(); x.fillStyle = '#2a9d8f'; x.beginPath(); x.moveTo(bx - R, by + R); for (let i = 0; i <= 30; i++) x.lineTo(bx - R + i / 15 * R, by + R * 0.24 - Math.sin(i / 30 * TAU * 1.5) * R * 0.2); x.lineTo(bx + R, by + R); x.fill(); ink(x, e * 0.8); x.restore(); txt(x, 'TSW', bx, by - R * 0.3, { a: 'center', s: R * 0.46, w: 900, c: INK }); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + 0.39; oval(x, bx + R * 0.94 * Math.cos(a), by + R * 0.94 * Math.sin(a), 1.7 * k); x.fillStyle = '#dfe6ee'; x.fill(); ink(x, e * 0.5); }
  }
  /* the hall: curtain, sign, lamps and boards. L: { W, H, strip, back (where the wall meets the stage), front (its edge), nar } */
  function hall(x, L, sign) {
    const { W, strip, back, front, nar } = L; x.fillStyle = '#3f2c6b'; x.fillRect(0, strip, W, back - strip); const n = Math.round(W / (nar ? 34 : 46)), w = W / n; x.fillStyle = '#382662'; for (let i = 0; i < n; i++) x.fillRect((i + 0.6) * w, strip, w * 0.4, back - strip);
    /* the stage: two flat bands with a few short seams */
    x.fillStyle = '#8f5f42'; x.fillRect(0, back, W, front - back); x.fillStyle = '#85573c'; x.fillRect(0, back + (front - back) * 0.52, W, (front - back) * 0.48); x.strokeStyle = '#744a33'; x.lineWidth = 1.4; x.beginPath(); for (let i = 0; i < W / (nar ? 46 : 62); i++) for (const j of [0.27, 0.76]) { const a = (i * 0.618 + j * 1.7) % 1 * W, b = back + (front - back) * j; x.moveTo(a, b); x.lineTo(a + (nar ? 16 : 30), b); } x.stroke();
    x.fillStyle = '#a87350'; x.fillRect(0, back, W, 2); const lip = nar ? 9 : 14; x.fillStyle = '#5b3a2c'; x.fillRect(0, front, W, lip); x.fillStyle = '#b57e54'; x.fillRect(0, front, W, 3); x.fillStyle = '#1a1533'; x.fillRect(0, front + lip, W, L.H - front);
    /* the truss */
    const ty = strip + (nar ? 7 : 11), th = nar ? 9 : 14; x.lineJoin = 'round'; for (const [c, q] of [['#4a4a72', 4.4], ['#8286a6', 2]]) { x.beginPath(); x.moveTo(0, ty - th / 2); x.lineTo(W, ty - th / 2); x.moveTo(0, ty + th / 2); x.lineTo(W, ty + th / 2); for (let i = 0; i * th * 1.5 < W + th; i++) { x.moveTo(i * th * 1.5, ty + (i % 2 ? 1 : -1) * th / 2); x.lineTo((i + 1) * th * 1.5, ty + (i % 2 ? -1 : 1) * th / 2); } ink(x, q, c); }
    /* the band's name */
    if (sign) { const fs = nar ? 11.5 : 16.5 * L.u, t = sign, tw = wid(x, t, fs, 900) + (nar ? 20 : 34 * L.u), h = nar ? 22 : 33 * L.u, a = L.sx - tw / 2, b = L.sy; for (const q of [0.14, 0.86]) { x.beginPath(); x.moveTo(a + tw * q, ty + th / 2); x.lineTo(a + tw * q, b); ink(x, 3); } rr(x, a, b, tw, h, h * 0.24); x.fillStyle = '#ffd45e'; x.fill(); ink(x, 3); rr(x, a + 4, b + 4, tw - 8, h - 8, h * 0.18); x.fillStyle = '#c4452f'; x.fill(); ink(x, 1.6); txt(x, t, L.sx, b + h / 2 + 1, { a: 'center', s: fs, w: 900, c: '#fff6e3' }); }
  }
  const HUES = ['#ffd45e', '#ff7bb0', '#5ad1ff', '#8cf0a8'];
  /* four lamps; on: how bright, sway: how far they swing */
  function lamps(x, L, on, t, sway) {
    const { W, strip, front, nar } = L, y = strip + (nar ? 15 : 24), k = nar ? 0.62 : 1; (nar ? [0.06, 0.18, 0.82, 0.94] : [0.07, 0.235, 0.765, 0.93]).forEach((u, i) => { const a = u * W, d = (0.5 - u) * 0.62 + sway * Math.sin(t * 1.9 + i * 1.7) * 0.34; if (on > 0.02) { const l = front - y, r = l * 0.17; const c = a + Math.tan(d) * l; x.save(); x.globalAlpha = 0.3 * on; x.fillStyle = HUES[i]; oval(x, c, front - 8 * k, r, r * 0.2); x.fill(); x.restore(); }
      x.save(); x.translate(a, y); x.rotate(-d); rr(x, -9 * k, -5 * k, 18 * k, 20 * k, 4 * k); x.fillStyle = '#39445a'; x.fill(); ink(x, 2.2); rr(x, -11 * k, 11 * k, 22 * k, 6 * k, 2 * k); x.fillStyle = on > 0.02 ? HUES[i] : '#6d7b90'; x.fill(); ink(x, 2); x.restore(); });
  }
  /* an amplifier */
  function amp(x, px, py, k) { const e = clamp(k * 1.05, 1.4, 2.6), w = 34 * k, h = 40 * k; oval(x, px, py + k, w * 0.6, 3 * k); x.fillStyle = 'rgba(10,10,20,.35)'; x.fill(); rr(x, px - w / 2, py - h, w, h, 3 * k); x.fillStyle = '#2b3346'; x.fill(); ink(x, e); rr(x, px - w * 0.42, py - h * 0.72, w * 0.84, h * 0.65, 2 * k); x.fillStyle = '#5b6a86'; x.fill(); x.save(); x.clip(); x.strokeStyle = 'rgba(16,24,40,.45)'; x.lineWidth = 1; for (let i = -20; i < 40; i++) { x.beginPath(); x.moveTo(px - w / 2 + i * 3 * k, py); x.lineTo(px - w / 2 + i * 3 * k + h, py - h); x.stroke(); x.beginPath(); x.moveTo(px - w / 2 + i * 3 * k, py - h); x.lineTo(px - w / 2 + i * 3 * k + h, py); x.stroke(); } x.restore(); rr(x, px - w * 0.42, py - h * 0.72, w * 0.84, h * 0.65, 2 * k); ink(x, e * 0.7); x.fillStyle = '#d8b071'; x.fillRect(px - w * 0.42, py - h * 0.92, w * 0.84, h * 0.12); for (let i = 0; i < 5; i++) { oval(x, px - w * 0.32 + i * w * 0.14, py - h * 0.86, 1.5 * k); x.fillStyle = INK; x.fill(); } oval(x, px + w * 0.33, py - h * 0.86, 1.6 * k); x.fillStyle = '#ff5a4a'; x.fill(); ink(x, 1); }
  /* the crowd from behind. joy: arms up and jumping, ouch: hands on ears */
  function crowd(x, L, t, joy, ouch) {
    const { W, H, front, nar } = L, k = nar ? 0.62 : 1, y0 = front + (nar ? 17 : 27), gap = 47 * k, n = Math.ceil(W / gap) + 1;
    for (const row of [0, 1]) for (let i = -1; i < n; i++) { const q = rand(i * 2 + row * 57 + 31), kind = Math.floor(q() * 5), px = (i + (row ? 0.5 : 0) + 0.2 * (q() - 0.5)) * gap, hop = joy * Math.abs(Math.sin(t * 6.4 + q() * 6)) * 9 * k, y = y0 + (row ? 15 * k : 0) + 7 * k * q() - hop, c = row ? '#2a2254' : '#332a63', d = row ? '#3d3474' : '#483e83', r = 11.5 * k;
      const arm = s => { const a = [px + s * 13 * k, y + 21 * k]; if (ouch) limb(x, [a, [px + s * 21 * k, y + 8 * k], [px + s * 12.5 * k, y + 1 * k]], [8 * k, 7 * k, 7 * k], c, 0); else if (joy) { const w = Math.sin(t * 6.4 + q() * 5 + s) * 4 * k; limb(x, [a, [px + s * 19 * k, y - 2 * k], [px + s * 15 * k + w, y - 24 * k]], [8 * k, 7 * k, 7.4 * k], c, 0); } };
      if (joy) { if (q() < 0.75) arm(-1); if (q() < 0.8) arm(1); }
      x.beginPath(); x.moveTo(px - 20 * k, H); x.quadraticCurveTo(px - 20 * k, y + 14 * k, px - 5 * k, y + 12 * k); x.lineTo(px + 5 * k, y + 12 * k); x.quadraticCurveTo(px + 20 * k, y + 14 * k, px + 20 * k, H); x.closePath(); x.fillStyle = c; x.fill();
      if (kind === 1) { x.beginPath(); x.moveTo(px - r * 1.05, y); x.quadraticCurveTo(px - r * 1.3, y + r * 2.2, px - r * 0.8, y + r * 2.3); x.lineTo(px + r * 0.8, y + r * 2.3); x.quadraticCurveTo(px + r * 1.3, y + r * 2.2, px + r * 1.05, y); x.closePath(); x.fillStyle = d; x.fill(); } if (kind === 2) { oval(x, px, y - r * 1.25, r * 0.5); x.fillStyle = d; x.fill(); }
      oval(x, px, y, r, r * 1.08); x.fillStyle = d; x.fill(); if (kind === 3) { x.beginPath(); x.arc(px, y - r * 0.1, r * 1.12, Math.PI * 1.02, -0.06); x.closePath(); x.fillStyle = row ? '#6a3c66' : '#7d4672'; x.fill(); oval(x, px, y - r * 1.25, r * 0.28); x.fillStyle = '#a87a9f'; x.fill(); } if (kind === 4) for (let j = 0; j < 7; j++) { const a = Math.PI + j / 6 * Math.PI; oval(x, px + r * 0.95 * Math.cos(a), y + r * 0.95 * Math.sin(a), r * 0.36); x.fillStyle = d; x.fill(); }
      if (ouch) { arm(-1); arm(1); } }
  }
  /* a tuner: a half dial with a needle. c: cents out (or null while it hears nothing), lit: green lamp */
  function tuner(x, a, b, w, h, c, lit, top, nar) {
    card(x, a, b, w, h, null, nar ? 10 : 14); const cx = a + w / 2, cy = b + h * 0.94, R = nar ? Math.min(w * 0.45, h * 0.62) : Math.min((w / 2 - 60) / 0.96, h * 0.66), A = u => -Math.PI / 2 + u * 1.02, share = c === null ? 0 : clamp(Math.sign(c) * (Math.abs(c) < 15 ? Math.abs(c) / 15 * 0.13 : 0.13 + 0.87 * (1 - Math.exp(-(Math.abs(c) - 15) / 170))), -1, 1);
    x.save(); x.beginPath(); x.moveTo(cx + R * Math.cos(A(-1.12)), cy + R * Math.sin(A(-1.12))); x.arc(cx, cy, R, A(-1.12), A(1.12)); x.arc(cx, cy, R * 0.3, A(1.12), A(-1.12), true); x.closePath(); x.fillStyle = c === null ? '#c9c4b2' : '#fff6da'; x.fill(); ink(x, 2.6); x.beginPath(); x.arc(cx, cy, R * 0.92, A(-0.13), A(0.13)); x.arc(cx, cy, R * 0.68, A(0.13), A(-0.13), true); x.closePath(); x.fillStyle = lit ? '#2fd07a' : '#9adfae'; x.fill(); ink(x, 1.4);
    for (let i = -8; i <= 8; i++) { const g = A(i / 8), l = i % 4 ? 0.8 : 0.72; x.beginPath(); x.moveTo(cx + R * 0.92 * Math.cos(g), cy + R * 0.92 * Math.sin(g)); x.lineTo(cx + R * l * Math.cos(g), cy + R * l * Math.sin(g)); ink(x, i % 4 ? 1.3 : 2.2); }
    if (c !== null) { const g = A(share); x.lineCap = 'round'; x.beginPath(); x.moveTo(cx + R * 0.34 * Math.cos(g), cy + R * 0.34 * Math.sin(g)); x.lineTo(cx + R * 0.88 * Math.cos(g), cy + R * 0.88 * Math.sin(g)); ink(x, nar ? 3 : 4.4, '#c4452f'); } x.restore();
    const s = nar ? 13 : 16.5; txt(x, top, cx, b + (nar ? 13 : 19), { a: 'center', s: nar ? 13.5 : 17.5, w: 800, c: '#fff' });
    const sy = nar ? b + 33 : b + h - 19, gx = nar ? w / 2 - 9 : R * 0.96 + 8; txt(x, 'flat', cx - gx, sy, { a: nar ? 'left' : 'right', s, w: 800, c: c !== null && share < -0.13 ? '#ffb3a7' : '#8fa0b8' }); txt(x, 'sharp', cx + gx, sy, { a: nar ? 'right' : 'left', s, w: 800, c: c !== null && share > 0.13 ? '#ffb3a7' : '#8fa0b8' });
  }
  /* musical notes that float up; sour ones droop */
  function notes(x, px, py, t, k, sour, n = 5) { for (let i = 0; i < n; i++) { const u = (t * 0.45 + i / n) % 1, q = rand(i + 3), a = px + (i - n / 2) * 12 * k + Math.sin(u * 7 + i) * 9 * k, b = py - u * 50 * k; x.save(); x.translate(a, b); x.rotate(sour ? 0.5 * Math.sin(i * 3 + t * 9) : 0.16 * Math.sin(t * 3 + i)); x.globalAlpha = Math.min(1, u * 6, (1 - u) * 3); const c = sour ? '#ff8f7d' : HUES[i % 4], z = k * (0.8 + 0.4 * q()); x.lineCap = 'butt'; x.beginPath(); x.moveTo(5 * z, 0); x.lineTo(5 * z, -21 * z); if (i % 2) { x.lineTo(17 * z, -24 * z); x.lineTo(17 * z, -3 * z); } ink(x, 2.6 * z + 3); oval(x, 0, 0, 6 * z + 1.5, 4.5 * z + 1.5, -0.3); x.fillStyle = INK; x.fill(); if (i % 2) { oval(x, 12 * z, -3 * z, 6 * z + 1.5, 4.5 * z + 1.5, -0.3); x.fill(); } x.beginPath(); x.moveTo(5 * z, 0); x.lineTo(5 * z, -21 * z); if (i % 2) { x.lineTo(17 * z, -24 * z); x.lineTo(17 * z, -3 * z); } ink(x, 2.6 * z, c); oval(x, 0, 0, 6 * z, 4.5 * z, -0.3); x.fillStyle = c; x.fill(); if (i % 2) { oval(x, 12 * z, -3 * z, 6 * z, 4.5 * z, -0.3); x.fill(); } x.restore(); } }
  return { INK, FRET, still, pegs, string, shimmer, post, half, headLen, box, rim, formula, sci, card, room, chalkboard, clampPost, winch, ruler, player, li: SEEN, bass, drums, hall, lamps, amp, crowd, tuner, notes, LOOK, wid, HUES };
})();
