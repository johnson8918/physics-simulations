/* Pieces shared by four games: Slingshot to Mars, Laser Heist, Wrecking Ball and Lights Out. Load after kit.js and people.js.
   Ink.poly, box, oval, path, line    flat shapes with an outline. A path is a list of [x, y] or [cx, cy, x, y] (a curve)
   Ink.dark(x)                        the same canvas, but the people of people.js get a dark outline, for bright scenes
   Ink.say(x, t, px, py, W, H, o)     a speech bubble with its tail at (px, py), kept inside W by H
   Ink.arrow(x, a, b, c, d, col, w)   one arrow with a dark edge, for any background
   Arms                               elbows and hands for people who face us (from new-game-rules/arms) */
window.Ink = (() => {
  const TAU = Math.PI * 2, INK = '#14202e';
  const seq = (x, q, close) => { x.beginPath(); q.forEach((p, i) => i ? p.length === 6 ? x.bezierCurveTo(...p) : p.length === 4 ? x.quadraticCurveTo(...p) : x.lineTo(...p) : x.moveTo(...p)); if (close) x.closePath(); };
  const done = (x, c, e, w) => { x.lineJoin = 'round'; if (c) { x.fillStyle = c; x.fill(); } if (e) { x.strokeStyle = e; x.lineWidth = w; x.stroke(); } };
  const poly = (x, q, c, e = INK, w = 1.6) => { seq(x, q, true); done(x, c, e, w); };
  const line = (x, q, c, w = 2, cap = 'round') => { seq(x, q); x.strokeStyle = c; x.lineWidth = w; x.lineCap = cap; x.lineJoin = 'round'; x.stroke(); };
  const box = (x, a, b, w, h, r, c, e = INK, lw = 1.6) => { r = Math.max(0, Math.min(r, w / 2, h / 2)); x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); done(x, c, e, lw); };
  const oval = (x, a, b, u, v, c, e, w = 1.6, turn = 0) => { x.beginPath(); x.ellipse(a, b, Math.max(0, u), Math.max(0, v), turn, 0, TAU); done(x, c, e, w); };
  const kept = new WeakMap(), dark = x => { let q = kept.get(x); if (!q) kept.set(x, q = new Proxy(x, { get(o, p) { const v = o[p]; return typeof v === 'function' ? v.bind(o) : v; }, set(o, p, v) { o[p] = v === People.EDGE ? INK : v === 'rgba(255,255,255,.4)' ? '#6f7c93' : v; return true; } })); return q; };
  const arrow = (x, a, b, c, d, col, w = 4, edge = INK) => { const L = Math.hypot(c - a, d - b); if (L < 4) return; const g = Math.atan2(d - b, c - a), h = Math.min(6 + w * 2.3, L * 0.62), s = w / 2, z = h * 0.52, P = (u, v) => [a + u * Math.cos(g) - v * Math.sin(g), b + u * Math.sin(g) + v * Math.cos(g)]; poly(x, [P(0, -s), P(L - h, -s), P(L - h, -z), P(L, 0), P(L - h, z), P(L - h, s), P(0, s)], col, null); poly(x, [P(0, -s), P(L - h, -s), P(L - h, -z), P(L, 0), P(L - h, z), P(L - h, s), P(0, s)], null, edge, 3); poly(x, [P(0, -s), P(L - h, -s), P(L - h, -z), P(L, 0), P(L - h, z), P(L - h, s), P(0, s)], col, null); };
  function say(x, t, px, py, W, H, o = {}) {
    const s = o.s || 14, rows = String(t).split('\n'), w = Math.max(...rows.map(r => Kit.width(x, r, s, 700))) + 20, h = rows.length * (s + 4) + 12, side = o.side || 0, gap = o.gap || 12, bx = Kit.clamp(px + side * (w / 2 + 6) - w / 2, 6, W - w - 6), by = Kit.clamp(o.under ? py + gap : py - gap - h, o.top || 6, H - h - 6);
    const tx = Kit.clamp(px, bx + 14, bx + w - 14), e = o.under ? by : by + h, d = o.under ? -1 : 1;
    box(x, bx, by, w, h, 10, '#fff', INK, 1.8); poly(x, [[tx - 6, e - d * 1.4], [px, py], [tx + 6, e - d * 1.4]], '#fff', INK, 1.8); x.fillStyle = '#fff'; x.fillRect(tx - 6.2, Math.min(e - d * 3, e - d * 0.4), 12.4, 2.6);
    rows.forEach((r, i) => Kit.txt(x, r, bx + w / 2, by + 7 + (s + 4) * (i + 0.5), { a: 'center', s, w: 700, c: INK }));
  }
  const mixc = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
  const rand = i => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); }, soft = v => { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); };
  return { INK, TAU, seq, poly, line, box, oval, dark, arrow, say, mixc, rand, soft };
})();
/* Arms and hands for new people. Load after kit.js, or copy what you need. Canvas pixels, y down.
   Arms.elbow(S, H, l1, l2, side): shoulder S, hand H, the two bone lengths, side -1 for the arm on the left of the picture and 1 on the right.
     For someone who faces us or has their back to us. Returns [elbow, hand]: the elbow points out to the side or down, never in toward the body or up,
     and a hand out of reach stops at the end of a straight arm. The bones never change length.
   Arms.hand(x, W, angle, r, o): the coffee maker's hand from the front page. W: the wrist, where the sleeve ends. angle: the way the forearm points, in radians. r: the radius of the head.
     o: skin, line (the outline), thumb: 1 or -1, the side the thumb is on. A hanging arm: thumb = side, toward the body. Raised with the palm to us: thumb = -side, toward the head.
     mitt: a colour, for mittens and thick gloves: the same shape, a little fuller, a clear thumb and no finger lines. cuff: its cuff's colour
     Draw a bare hand before the sleeve, so that the sleeve covers the wrist, and a mitten after it, so that its cuff goes over the sleeve. Something held is drawn first, then the hand over it with the fingers across it.
   Arms.wrong(S, E, H, side): true if an elbow in a front or back view bends the wrong way. Use it to test every pose and the moves between them */
window.Arms = (() => {
  const joint = (a, b, p, q, z) => { const dx = b[0] - a[0], dy = b[1] - a[1], r = Math.max(Math.abs(p - q) + 1e-3, Math.min(p + q - 1e-3, Math.hypot(dx, dy))), th = Math.atan2(dy, dx) + z * Math.acos(Math.max(-1, Math.min(1, (p * p + r * r - q * q) / (2 * p * r)))); return [a[0] + p * Math.cos(th), a[1] + p * Math.sin(th)]; };
  function elbow(S, H, l1, l2, side) {
    const [u, v] = [1, -1].map(z => joint(S, H, l1, l2, z)), out = e => side * e[0] + e[1], E = out(u) >= out(v) ? u : v, l = Math.hypot(H[0] - E[0], H[1] - E[1]) || 1;
    return [E, [E[0] + (H[0] - E[0]) / l * l2, E[1] + (H[1] - E[1]) / l * l2]];
  }
  function wrong(S, E, H, side) {
    const n = p => [p[0] * side, p[1]], [a, b, c] = [S, E, H].map(n), d = [c[0] - a[0], c[1] - a[1]], m = ((b[0] - a[0]) * d[0] + (b[1] - a[1]) * d[1]) / (d[0] * d[0] + d[1] * d[1] || 1e-9), o = [b[0] - a[0] - d[0] * m, b[1] - a[1] - d[1] * m];
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]) + Math.hypot(c[0] - b[0], c[1] - b[1]), up = Math.atan2(b[0] - a[0], b[1] - a[1]) * 180 / Math.PI, fore = Math.atan2(c[0] - b[0], c[1] - b[1]) * 180 / Math.PI;
    /* a nearly straight arm is fine, and so is an upper arm that hangs while the forearm reaches out, as on a guitar's neck */
    return Math.hypot(...o) > 0.05 * L && o[0] + o[1] < 0 && !(up > -15 && fore > 50);
  }
  let shapes; const make = () => shapes || (shapes = {
    palm: new Path2D('M1-2.3q3-1.1 5.6-.5 3 .8 3 3.1-.1 2.3-3.2 2.6Q4 3.1 1 2.3z'), thumb: new Path2D('M2.6 2.2Q4 4.600 6.400 4.300q1.200-.6.2-1.800L5 1.300'), lines: new Path2D('M9.200-.9H7M9.300.8H7.200'),
    mitt: new Path2D('M.6-2.900Q4-4 7.200-3.300 10.800-2.400 10.700.6 10.500 3.500 7 3.500 3.600 3.700.6 2.900z'), mthumb: new Path2D('M1.800 2.600Q3.200 6 6.100 5.900 7.900 5.300 6.900 3.700L5.400 2') });
  function hand(x, W, angle, r, o = {}) {
    const p = make(), k = r * 0.086, line = o.line || '#14202e', skin = o.mitt || o.skin || '#e8b98f', w = 1.3; x.save(); x.translate(W[0], W[1]); x.rotate(angle); x.scale(k, k * (o.thumb || 1)); x.lineJoin = x.lineCap = 'round'; x.strokeStyle = line; x.fillStyle = skin;
    const part = q => { x.lineWidth = w; x.fill(q); x.stroke(q); };
    if (o.mitt) { part(p.mitt); part(p.mthumb); x.fillStyle = o.cuff || skin; x.beginPath(); x.rect(-1.6, -4.2, 3, 8.4); x.fill(); x.stroke(); } else { part(p.palm); part(p.thumb); x.lineWidth = 0.9; x.stroke(p.lines); }
    x.restore();
  }
  /* a fist round something, drawn over it. Its middle is P. d: 1 if the thing lies to the right of the hand, -1 to the left. back: the direction from the hand to the elbow. r: the head's radius.
     len: how far the fingers reach, thumb: 0 without. The thing itself is drawn by o.draw, in units of r / 19, with the hand's middle at (0, 0) and the thing towards +x. turn tips the hand and the thing together */
  function grip(x, P, o) {
    const k = o.r / 19 * 1.2, line = o.line || '#14202e', skin = o.mitt || o.skin || '#e8b98f', e = Math.min((o.e || 1.6) / k, o.draw && o.draw.loop ? 1.550 : 99), n = Math.hypot(...o.back) || 1, u = [o.back[0] / n, o.back[1] / n], len = o.len || (o.draw && o.draw.loop ? 3.500 : 4.4); x.save(); x.lineJoin = x.lineCap = 'round';
    /* loop: a mug's handle. The fingers go through it, so they are a little closer together, the handle shows above and below them, and the thumb rests on top */ const lp = !!(o.draw && o.draw.loop), sy = lp ? 0.86 : 1; const pose = () => { x.translate(P[0], P[1]); x.scale(k * o.d, k); x.rotate(o.turn || 0); }; if (o.draw) { x.save(); pose(); o.draw(x, e); x.restore(); }
    /* the wrist, the back of the hand, four fingers that close over the front, and the thumb. The outline goes round all of them, and the lines between the fingers are thin */
    const w = [u[0] * 9 / 1 * o.d, u[1] * 9], q = -(o.turn || 0), W = [w[0] * Math.cos(q) - w[1] * Math.sin(q), w[0] * Math.sin(q) + w[1] * Math.cos(q)], back = () => { x.beginPath(); x.moveTo(-1, -5.800 * sy); x.quadraticCurveTo(-7, -6 * sy, -6.800, 0); x.quadraticCurveTo(-7, 6 * sy, -1, 5.800 * sy); x.closePath(); }, wrist = () => { x.beginPath(); x.moveTo(-2, 0); x.lineTo(W[0], W[1]); }, R = [0, 0.5, 0.3, -0.7], fh = 2.900 * sy, finger = i => { const y = -2 * fh + fh * i, b = len + R[i] - fh / 2; x.beginPath(); x.moveTo(-3, y); x.lineTo(b, y); x.arc(b, y + fh / 2, fh / 2, -Math.PI / 2, Math.PI / 2); x.lineTo(-3, y + fh); x.closePath(); }, thumb = () => { x.beginPath(); if (lp) { /* short and a little thick, resting on the top of the handle */ x.moveTo(-6.200, -2.500); x.quadraticCurveTo(-5.900, -9.600, -2.600, -10.300); x.lineTo(-0.100, -10.350); x.arc(-0.100, -8.750, 1.600, -Math.PI / 2, Math.PI / 2); x.lineTo(-0.900, -7.100); x.quadraticCurveTo(-2.300, -6.400, -2.600, -3); x.closePath(); return; } x.moveTo(-4.500, -4.600); x.quadraticCurveTo(-3.200, -8.800, 1, -8.900); x.lineTo(4.200, -8.900); x.arc(4.200, -7.300, 1.600, -Math.PI / 2, Math.PI / 2); x.lineTo(1.200, -5.700); x.quadraticCurveTo(-1, -5, -1.800, -3.200); x.closePath(); };
    pose(); const mt = () => { x.beginPath(); x.moveTo(-3, -5.700); x.lineTo(len - 2.200, -5.500); x.quadraticCurveTo(len + 0.900, -5.200, len + 0.800, 0); x.quadraticCurveTo(len + 0.500, 5.400, len - 3, 5.600); x.lineTo(-3, 5.700); x.closePath(); }; const all = o.mitt ? [back, mt] : [back, () => finger(0), () => finger(1), () => finger(2), () => finger(3)]; if (o.thumb !== 0) all.push(thumb);
    x.strokeStyle = line; x.lineCap = 'butt'; wrist(); x.lineWidth = 6.600 + 2 * e; x.stroke(); x.lineCap = 'round'; x.lineWidth = 2 * e; for (const f of all) { f(); x.stroke(); } x.strokeStyle = x.fillStyle = skin; x.lineCap = 'butt'; wrist(); x.lineWidth = 6.600; x.stroke(); x.lineCap = 'round'; for (const f of all) { f(); x.fill(); }
    if (o.mitt) { /* the fold of the thumb, and the cuff over the end of the sleeve */
      x.strokeStyle = line; x.lineWidth = e * 0.7; x.beginPath(); x.moveTo(-1.800, -4.300); x.quadraticCurveTo(0.400, -4.700, 2.400, -4.300); x.stroke(); const n2 = Math.hypot(...W) || 1, c = [W[0] / n2, W[1] / n2], q2 = [-c[1], c[0]], C = (a, b) => [c[0] * a + q2[0] * b, c[1] * a + q2[1] * b]; x.beginPath(); x.moveTo(...C(6.300, -4.500)); x.lineTo(...C(9.800, -5.100)); x.quadraticCurveTo(...C(10.700, 0), ...C(9.800, 5.100)); x.lineTo(...C(6.300, 4.500)); x.quadraticCurveTo(...C(7, 0), ...C(6.300, -4.500)); x.closePath(); x.fillStyle = o.cuff || '#f4f7fb'; x.fill(); x.lineWidth = e; x.stroke(); x.restore(); return; }
    x.strokeStyle = 'rgba(96,52,24,.8)'; x.lineWidth = Math.max(0.6, 0.9 / k); for (const i of k < 0.62 ? [2] : [1, 2, 3]) { x.beginPath(); x.moveTo(-1.600, fh * (i - 2)); x.lineTo(len + Math.min(R[i - 1], R[i]) - 1, fh * (i - 2)); x.stroke(); } if (o.thumb !== 0 && !lp) { x.beginPath(); x.moveTo(-1.200, -4.600); x.quadraticCurveTo(-0.200, -5.700, 1.400, -5.750); x.lineTo(4, -5.750); x.stroke(); }
    x.restore();
  }
  /* a mug for grip's draw: an upright body and a handle big enough for his fingers, with a gap between them and the mug */
  const mug = (col, o = {}) => { const f = (x, e) => {
    /* on a small mug the outlines are thick, so the body moves out a little and the handle's own outline is thinner: its color still shows */
    const line = o.line || '#14202e', g = Math.max(0, e - 1) * 3, S = (c, w) => { x.beginPath(); x.moveTo(9.400 + g, -6.200); x.lineTo(3.200, -6.200); x.bezierCurveTo(-0.600, -6.200, -1.200, -3.600, -1.200, 0); x.bezierCurveTo(-1.200, 3.600, -0.200, 6 + g * 0.4, 3.400, 6 + g * 0.4); x.lineTo(9.400 + g, 6 + g * 0.4); x.strokeStyle = c; x.lineWidth = w; x.stroke(); };
    S(line, 2 + g * 0.3 + 2 * Math.min(e, 1.150)); S(col, 2 + g * 0.3); x.save(); x.translate(g, 0); x.beginPath(); x.moveTo(8, -8.600); x.lineTo(21.600, -8.600); x.lineTo(21.100, 6.400); x.quadraticCurveTo(20.900, 8.200, 18.500, 8.200); x.lineTo(11.100, 8.200); x.quadraticCurveTo(8.700, 8.200, 8.500, 6.400); x.closePath(); x.fillStyle = col; x.fill(); x.strokeStyle = line; x.lineWidth = e; x.stroke();
    if (o.top !== 0) { x.beginPath(); x.ellipse(14.800, -8.600, 6.800, 2.050, 0, 0, Math.PI * 2); x.fillStyle = o.top || '#fff'; x.fill(); x.stroke(); } x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 1.300; x.beginPath(); x.moveTo(18.600, -4); x.lineTo(18.300, 4); x.stroke(); x.restore(); };
    f.loop = true; return f; };
  return { elbow, wrong, hand, grip, mug };
})();
