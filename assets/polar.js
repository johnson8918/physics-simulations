/* A snowy night in the north: polar bears, a cabin, spruces and Christmas lights, for any page. Flat colours with a dark outline. Load after kit.js, people.js, ink.js and game.js. It only draws, and nothing here moves by itself.
   WHAT IS IN IT
   Polar.bear(x, a, b, h, m)       a polar bear with a red scarf, sitting, from the side. It cheers, droops, looks up, blinks, waves, holds things and wears sunglasses
   Polar.cabin(g, a, b, w, o)      a log cabin with a door that opens, windows with or without light and somebody who looks out
   Polar.spruce(g, a, b, h, far)   a spruce with snow on it
   Polar.shades(x, a, b, s, fold)  sunglasses from the side
   Polar.lights(x, points, o)      a string of coloured lights, on or off. Polar.hang(A, B, sag) gives the points of one that hangs
   Polar.plug(x), Polar.socket(x)  a plug and the end of an extension cord. Polar.fingers: a paw's fingers over what it holds */
window.Polar = (() => {
const { clamp, mix, disc, TAU } = Kit, INK = '#14213a', ease = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
/* a spruce with snow on it, h high, standing at (a, b) */
function spruce(g, a, b, h, far) {
  const c = far ? ['#1b3350', '#2b4a6b'] : ['#1d4a4a', '#143638'], sn = far ? '#5f7f9f' : '#e6f0f8', n = far ? 3 : 4; g.fillStyle = far ? '#16283f' : '#4a3328'; g.fillRect(a - h * 0.03, b - h * 0.12, h * 0.06, h * 0.12);
  for (let i = 0; i < n; i++) { const y = b - h * 0.1 - i * h * 0.21, w = h * (0.27 - i * 0.052), top = y - h * 0.34, sk = h * 0.018; g.beginPath(); g.moveTo(a, top); g.quadraticCurveTo(a + w * 0.3, y - h * 0.12, a + w, y); g.quadraticCurveTo(a + w * 0.62, y - sk, a + w * 0.45, y + sk); g.quadraticCurveTo(a + w * 0.12, y - sk, a - w * 0.1, y + sk); g.quadraticCurveTo(a - w * 0.45, y - sk, a - w * 0.58, y + sk); g.quadraticCurveTo(a - w * 0.7, y - sk, a - w, y); g.quadraticCurveTo(a - w * 0.3, y - h * 0.12, a, top); g.closePath(); g.fillStyle = i % 2 ? c[1] : c[0]; g.fill(); if (!far) { g.strokeStyle = '#0c2028'; g.lineWidth = 1.2; g.stroke(); }
    g.beginPath(); g.moveTo(a, top); g.quadraticCurveTo(a - w * 0.3, y - h * 0.12, a - w, y); g.quadraticCurveTo(a - w * 0.52, y - h * 0.075, a - w * 0.34, y - h * 0.05); g.quadraticCurveTo(a - w * 0.22, y - h * 0.12, a - w * 0.05, y - h * 0.1); g.quadraticCurveTo(a + w * 0.08, y - h * 0.18, a, top); g.fillStyle = sn; g.fill(); }
}
/* a log cabin, w wide, with its floor at (a, b) in the middle. o.dark: 0 to 1, no light inside, o.open: 0 to 1, its door swings out to the left, o.window(g, l, t, w, h): somebody at the right window, in front of the light, o.wire: true for the outlet on its left wall */
function cabin(g, a, b, w, o = {}) {
  const h = w * 0.42, u = w / 100, ln = (c, l = 1.5) => { g.strokeStyle = c; g.lineWidth = l * Math.max(0.75, u); g.stroke(); }, E = '#241722', lamp = Ink.mixc('#ffd66b', '#1c2540', o.dark || 0), box = (l, t, p, q, c) => { g.beginPath(); g.rect(l, t, p, q); g.fillStyle = c; g.fill(); }; g.lineJoin = g.lineCap = 'round';
  /* the chimney, of stones */
  box(a + w * 0.2, b - h * 2.02, w * 0.12, h * 0.7, '#6d5a62'); ln(E); g.beginPath(); for (let i = 0; i < 4; i++) { const y = b - h * (1.88 - i * 0.14); g.moveTo(a + w * 0.2, y); g.lineTo(a + w * 0.32, y); g.moveTo(a + w * (i % 2 ? 0.24 : 0.28), y); g.lineTo(a + w * (i % 2 ? 0.24 : 0.28), y - h * 0.14); } ln('#4a3a44', 0.9);
  g.fillStyle = '#f3f8fd'; g.beginPath(); g.roundRect(a + w * 0.18, b - h * 2.1, w * 0.16, h * 0.14, 3 * u); g.fill(); ln(E, 1.1);
  /* the logs, with their round ends at both corners */
  box(a - w * 0.42, b - h, w * 0.84, h, '#8a5a3c'); g.beginPath(); for (let i = 0; i < 5; i++) { const y = b - h * (i + 0.72) / 5; g.moveTo(a - w * 0.4, y); g.lineTo(a + w * 0.4, y); } ln('#a5714d', 1.1); g.beginPath(); for (let i = 1; i < 5; i++) { g.moveTo(a - w * 0.42, b - h * i / 5); g.lineTo(a + w * 0.42, b - h * i / 5); } ln('#5a3626', 1.3); g.beginPath(); g.rect(a - w * 0.42, b - h, w * 0.84, h); ln(E);
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const y = b - h * (i + 0.5) / 5; g.beginPath(); g.arc(a + s * w * 0.42, y, h * 0.088, 0, Math.PI * 2); g.fillStyle = '#c69767'; g.fill(); ln(E, 1.1); g.beginPath(); g.arc(a + s * w * 0.42, y, h * 0.04, 0, Math.PI * 2); ln('#8a5a3c', 0.8); }
  /* the snow on the roof */
  g.beginPath(); g.moveTo(a - w * 0.55, b - h * 0.92); g.lineTo(a - w * 0.3, b - h * 1.72); g.lineTo(a + w * 0.3, b - h * 1.72); g.lineTo(a + w * 0.55, b - h * 0.92); g.quadraticCurveTo(a + w * 0.45, b - h * 0.78, a + w * 0.32, b - h * 0.9); g.quadraticCurveTo(a + w * 0.18, b - h * 0.74, a + w * 0.02, b - h * 0.9); g.quadraticCurveTo(a - w * 0.14, b - h * 0.76, a - w * 0.28, b - h * 0.9); g.quadraticCurveTo(a - w * 0.42, b - h * 0.76, a - w * 0.55, b - h * 0.92); g.closePath(); g.fillStyle = '#f3f8fd'; g.fill(); ln(E); g.beginPath(); g.moveTo(a - w * 0.2, b - h * 1.5); g.quadraticCurveTo(a - w * 0.1, b - h * 1.44, a, b - h * 1.5); g.moveTo(a + w * 0.1, b - h * 1.2); g.quadraticCurveTo(a + w * 0.2, b - h * 1.14, a + w * 0.3, b - h * 1.2); g.moveTo(a - w * 0.36, b - h * 1.14); g.quadraticCurveTo(a - w * 0.28, b - h * 1.08, a - w * 0.2, b - h * 1.14); ln('#c6d8ea', 1.2);
  /* the windows: light, whoever looks out, the bars, a frame and some snow on the sill */
  for (const v of [-0.3, 0.14]) { const l = a + v * w, t = b - h * 0.68, p = w * 0.17, q = h * 0.38; box(l, t, p, q, lamp); if (o.window && v > 0) { g.save(); g.beginPath(); g.rect(l, t, p, q); g.clip(); o.window(g, l, t, p, q); g.restore(); } g.beginPath(); if (!(o.window && v > 0)) { g.moveTo(l + p / 2, t); g.lineTo(l + p / 2, t + q); g.moveTo(l, t + q / 2); g.lineTo(l + p, t + q / 2); } ln('#7a4a2a', 1.2); g.beginPath(); g.rect(l, t, p, q); ln(E, 3.2); ln('#c08a58', 1.5); g.beginPath(); g.roundRect(l - p * 0.1, t + q, p * 1.2, h * 0.07, 2 * u); g.fillStyle = '#f3f8fd'; g.fill(); ln(E, 0.9); }
  if (o.wire) { g.beginPath(); g.roundRect(a - w * 0.385, b - h * 0.3, w * 0.05, h * 0.16, 1.2 * u); g.fillStyle = '#dfe6ee'; g.fill(); ln(E, 0.9); }
  /* the doorway, then the door on its hinges at the left */
  const L = a - w * 0.08, dw = w * 0.16, dh = h * 0.7, op = (o.open || 0) * 1.75, c = Math.cos(op), s = Math.sin(op); box(L, b - dh, dw, dh, op > 0.02 ? Ink.mixc('#ffe08a', '#141c34', o.dark || 0) : '#5b2f2f'); if (op > 0.02) { box(L, b - dh * 0.16, dw, dh * 0.16, '#c98f55'); } g.beginPath(); g.rect(L, b - dh, dw, dh); ln(E, 1.6);
  { const X = L + dw * c, k = dh * 0.1 * s, q = [[L, b - dh], [X, b - dh - k * 0.6], [X, b + k], [L, b]]; g.beginPath(); q.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.fillStyle = c < 0 ? '#74402f' : '#6b3730'; g.fill(); ln(E, 1.4); g.beginPath(); for (const v of [0.33, 0.67]) { g.moveTo(mix(L, X, v), b - dh - k * 0.6 * v); g.lineTo(mix(L, X, v), b + k * v); } ln('#4a2323', 0.9); disc(g, mix(L, X, 0.84), b - dh * 0.48, 1.5 * u, '#ffd66b', E, 0.6 * u); }
  /* the snow heaped against the wall, and the step */
  g.fillStyle = '#eaf2fa'; g.beginPath(); g.moveTo(a - w * 0.52, b + 4 * u); g.quadraticCurveTo(a - w * 0.32, b - h * 0.17, a - w * 0.11, b + 1); g.lineTo(a + w * 0.11, b + 1); g.quadraticCurveTo(a + w * 0.32, b - h * 0.19, a + w * 0.54, b + 4 * u); g.closePath(); g.fill();
}
/* sunglasses from the side, on a face that looks right. (a, b): the middle of the lens, s: 1 fits the bear, fold: 0 open, 1 seen edge-on */
function shades(x, a, b, s, fold = 0, turn = 0) {
  x.save(); x.translate(a, b); x.rotate(turn); x.scale(s * (1 - 0.8 * fold), s); x.lineJoin = x.lineCap = 'round'; const F = '#ff4f9a', go = (q, c, w) => { x.beginPath(); q.forEach((p, i) => i ? p.length > 2 ? x.quadraticCurveTo(...p) : x.lineTo(...p) : x.moveTo(...p)); x.strokeStyle = c; x.lineWidth = w; x.stroke(); };
  for (const [c, w] of [[INK, 5], [F, 2.8]]) { go([[-6, -4], [-19, -6]], c, w); go([[7, -4], [10.5, -6.5, 14, -5.5]], c, w); }
  x.beginPath(); x.moveTo(-8, -6); x.quadraticCurveTo(0, -7.6, 8.4, -5.8); x.quadraticCurveTo(8.4, 6.4, 0.5, 6.6); x.quadraticCurveTo(-7.6, 6.4, -8, -6); x.closePath(); x.strokeStyle = INK; x.lineWidth = 4.8; x.stroke(); x.fillStyle = '#141a30'; x.fill(); x.strokeStyle = F; x.lineWidth = 2.6; x.stroke(); go([[-4.4, -2.6], [-1.6, 2.6]], '#8fe9ff', 1.7); go([[-0.8, -3], [0.8, 0.2]], '#8fe9ff', 1.2); x.restore();
}
const BULB = [['#ff5a5a', '#8e3b44'], ['#ffd24a', '#8b7638'], ['#4be08a', '#2f7354'], ['#58b7ff', '#346a94'], ['#ff7fd0', '#8a4a76']];
/* a string of coloured lights along the points p. o: { on: 0 to 1, t: seconds, for the blinking, gap: between bulbs, r: their size, wire } */
function lights(x, p, o = {}) {
  const { on = 0, t = 0, gap = 9, r = 2.2 } = o; x.save(); x.lineJoin = x.lineCap = 'round'; x.beginPath(); p.forEach((q, i) => i ? x.lineTo(...q) : x.moveTo(...q)); x.strokeStyle = o.wire || '#2f5a4a'; x.lineWidth = r * 0.5; x.stroke();
  let left = gap * 0.6, n = 0; const B = []; for (let i = 1; i < p.length; i++) { const [a, b] = p[i - 1], [c, d] = p[i], l = Math.hypot(c - a, d - b); let s = left; for (; s <= l; s += gap) B.push([a + (c - a) * s / l, b + (d - b) * s / l, n++]); left = s - l; }
  for (const [a, b, i] of B) { const c = BULB[i % 5], v = on * (0.72 + 0.28 * Math.sin(t * 7 + i * 2.1)); if (v > 0.02) { x.globalAlpha = 0.16 * v; disc(x, a, b + r * 0.6, r * 4.4, c[0], null); x.globalAlpha = 0.3 * v; disc(x, a, b + r * 0.6, r * 2.4, c[0], null); x.globalAlpha = 1; } x.beginPath(); x.moveTo(a, b - r * 0.4); x.bezierCurveTo(a + r * 1.3, b + r * 0.2, a + r * 0.9, b + r * 1.9, a, b + r * 2.1); x.bezierCurveTo(a - r * 0.9, b + r * 1.9, a - r * 1.3, b + r * 0.2, a, b - r * 0.4); x.closePath(); x.fillStyle = Ink.mixc(c[1], c[0], Math.min(1, v * 1.3)); x.fill(); x.strokeStyle = INK; x.lineWidth = r * 0.36; x.stroke(); }
  x.restore();
}
/* the points of a wire that hangs from A to B, sagging by d */
const hang = (A, B, d, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n; return [mix(A[0], B[0], u), mix(A[1], B[1], u) + 4 * d * u * (1 - u)]; });
/* a plug that points right, held at (0, 0), and the socket of an extension cord that points left */
function plug(x) { x.save(); x.lineJoin = 'round'; x.strokeStyle = INK; x.lineWidth = 2; for (const v of [-2.6, 2.6]) { x.beginPath(); x.rect(15, v - 1.1, 8, 2.2); x.fillStyle = '#dfe6ee'; x.fill(); x.stroke(); } x.beginPath(); x.roundRect(-9, -5.6, 25, 11.2, 3); x.fillStyle = '#3f9a6c'; x.fill(); x.stroke(); x.beginPath(); x.moveTo(11.5, -3); x.lineTo(11.5, 3); x.strokeStyle = '#256447'; x.stroke(); x.restore(); }
function socket(x) { x.save(); x.lineJoin = 'round'; x.strokeStyle = INK; x.lineWidth = 2; x.beginPath(); x.roundRect(-15, -6.4, 25, 12.8, 3.2); x.fillStyle = '#ff9a2e'; x.fill(); x.stroke(); x.beginPath(); x.roundRect(-15, -6.4, 5, 12.8, 2.2); x.fillStyle = '#d97a14'; x.fill(); x.stroke(); x.restore(); }
/* the fingers of a bear's paw at (a, b), closed over the end of something that comes in from the left (s = 1) or the right (s = -1). tone: the far paw is darker */
function fingers(x, a, b, s, tone = '#cfdeeb') { x.save(); x.translate(a, b); x.scale(s, 1); x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.moveTo(3, -7); x.bezierCurveTo(-2, -8.6, -6.6, -7.6, -6.4, -5.2); x.bezierCurveTo(-9, -4.4, -9, -1.2, -7, -0.6); x.bezierCurveTo(-9, 0.4, -8.8, 3.6, -6.2, 4); x.bezierCurveTo(-6, 7, -2, 8, 3, 7); x.fillStyle = tone; x.fill(); x.strokeStyle = INK; x.lineWidth = 2.2; x.stroke(); x.beginPath(); x.moveTo(-6.4, -5.2); x.lineTo(-3, -4.6); x.moveTo(-7, -0.6); x.lineTo(-3.2, -0.6); x.moveTo(-6.2, 4); x.lineTo(-3, 3.4); x.lineWidth = 1.6; x.stroke(); x.restore(); }
/* one bear's arm: from the shoulder s, bending at the elbow e, to the paw p. o.open: the near arm has no line at the shoulder, so it grows out of the body. o.pads: show the paw's pads */
function arm(x, s, e, p, fill, edge, lw, o) {
  const at = t => [0, 1].map(i => (1 - t) ** 2 * s[i] + 2 * t * (1 - t) * (2 * e[i] - (s[i] + p[i]) / 2) + t * t * p[i]), L = [], Q = [], N = 24, R = 7.2;
  for (let i = 0; i <= N; i++) { const t = i / N, [a, b] = at(t), [c, d] = at(t + 0.01), n = Math.hypot(c - a, d - b) || 1, w = 8.6 - 2.8 * ease(t * 1.15), u = (d - b) / n * w, v = -(c - a) / n * w; L.push([a + u, b + v]); Q.push([a - u, b - v]); }
  const pts = g => g.forEach((q, i) => i ? x.lineTo(...q) : x.moveTo(...q)), paw = () => { x.beginPath(); x.arc(p[0], p[1], R, 0, TAU); };
  /* the outline first, twice as wide, then the fill over its inner half, so the paw joins the wrist with no line between them */
  x.strokeStyle = edge; x.lineWidth = lw * 2; paw(); x.stroke(); x.lineCap = 'butt'; for (const [g, c] of [[L, o.open ? o.open[0] : 0], [Q, o.open ? o.open[1] : 0]]) { x.beginPath(); pts(g.slice(c)); x.stroke(); } x.lineCap = 'round';
  x.fillStyle = fill; x.beginPath(); pts([...L, ...Q.slice().reverse()]); x.closePath(); x.fill(); paw(); x.fill();
  const [a, b] = at(0.86); x.save(); x.translate(...p); x.rotate(Math.atan2(p[1] - b, p[0] - a));
  if (o.pads) { x.fillStyle = '#5b6b80'; x.beginPath(); x.ellipse(-0.8, 0, 2.5, 3.2, 0, 0, TAU); x.fill(); for (const k of [-0.95, -0.32, 0.32, 0.95]) { x.beginPath(); x.arc(4.4 * Math.cos(k), 4.6 * Math.sin(k), 1.1, 0, TAU); x.fill(); } }
  else if (!o.tiny) { x.strokeStyle = edge; x.lineWidth = lw * 0.8; for (const k of [-0.38, 0.38]) { x.beginPath(); x.moveTo(R * 0.98 * Math.cos(k), R * 0.98 * Math.sin(k)); x.lineTo(R * 0.55 * Math.cos(k), R * 0.55 * Math.sin(k)); x.stroke(); } }
  x.restore();
}
/* a polar bear sitting in the snow, facing right, 100 high with its seat at (a, b). m.joy: 0 calm to 1 cheering, m.sad: 0 to 1 let down, m.look: how far its head tips up, in radians, m.wave: -1 to 1, m.blink, m.head: size of the head.
   For the endings, all optional, in the bear's own units (100 high, seat at 0, 0, down is plus): m.near, m.far = { p, e, k }: a paw that goes to p with its elbow at e, k: 0 to 1, m.prop(x), m.farProp(x): what that paw holds, drawn just before the arm so that the paw closes over it,
   m.wrap(x): something round its body, under the scarf, m.shades: the size of the sunglasses it wears. bear.at(m, p, q) gives the place of a point of the head */
function bear(x, a, b, h, m) {
  const F = '#f4f8fb', S = '#cfdeeb', E = INK, RD = '#d8434f', DR = '#a92c3b', k = h / 100, w = clamp(h * 0.024, 1, 2) / k, { joy, sad, wave } = m, z = (d, fl, st = E, l = w) => { const p = Game.path(d); if (fl) { x.fillStyle = fl; x.fill(p); } if (st) { x.strokeStyle = st; x.lineWidth = l; x.stroke(p); } }, go = (p, q, u) => [mix(p[0], q[0], u), mix(p[1], q[1], u)], up = wave * 2.6 * joy;
  x.save(); x.translate(a, b); x.scale(k, k); x.lineJoin = x.lineCap = 'round';
  /* the tail, then the far arm, behind the body */
  z('M-29-10C-36-15-41-9-37-4C-34 0-28-1-26-6Z', F);
  const reach = (n, e, p) => n ? [go(e, n.e, n.k), go(p, n.p, n.k)] : [e, p];
  if (m.farProp) m.farProp(x); arm(x, [13, -40], ...reach(m.far, go([12, -31], [27, -37 - up * 0.4], joy), go([10, -21], [39, -51 - up], joy)), S, E, w, { pads: joy > 0.6 && !m.farProp, tiny: h < 40 });
  z('M-28 2C-38-17-34-43-20-56C-11-64 9-65 16-55C25-42 27-20 24 2Z', F);
  z('M-26.800 0.900C-35.500-18-32-41-20-53C-25-34-24-15-16 0.900Z', S, null);
  /* the near leg and its foot */
  z('M-15 2C-23-8-18-25-4-25.500C8-26 14-16 11-6L23-7.500C31-8.500 34 1 27.500 2Z', F); z('M22.500-3.500L24 0M26.500-4L28-0.500', null, E, w * 0.8);
  if (m.wrap) m.wrap(x);
  /* the head turns on the neck, which goes down into the scarf */
  x.save(); x.translate(1, -58); x.rotate(-m.look); x.scale(m.head, m.head); x.translate(-1, 58);
  z('M3-86C0-99 14-102 15-91L13-84Z', S);
  /* where the neck goes into the scarf, which stays put while the head turns */
  const N = (p, q) => { const c = Math.cos(m.look), s = Math.sin(m.look), u = (p - 1) / m.head, v = (q + 58) / m.head; return [1 + u * c - v * s, -58 + u * s + v * c]; }, T = N(16, -52), K1 = N(-21, -51), K2 = N(4, -48), n1 = K1.map(v => v.toFixed(2)).join(' ');
  /* C0: the corner of the mouth. It stays forward on the muzzle, clear of the scarf, and goes back a little only for a wide laugh */
  const open = 0.5 * joy, C0 = [mix(28, 24, joy), -67], r = (p, q) => { const c = Math.cos(open), s = Math.sin(open), u = p - C0[0], v = q - C0[1]; return [C0[0] + u * c - v * s, C0[1] + u * s + v * c]; }, B = (...q) => x.bezierCurveTo(...r(q[0], q[1]), ...r(q[2], q[3]), ...r(q[4], q[5]));
  /* inside the mouth, then the tongue */
  if (open > 0.02) { x.beginPath(); x.moveTo(...C0); x.lineTo(40, -67); const q = r(38, -65.5), n = go([40, -67], q, 0.5); x.quadraticCurveTo(n[0] - 1.5, n[1], ...q); x.closePath(); x.fillStyle = '#7c2436'; x.fill(); x.strokeStyle = E; x.lineWidth = w; x.stroke(); x.save(); x.beginPath(); x.moveTo(...C0); x.lineTo(39, -67); x.lineTo(...r(38, -64)); x.closePath(); x.clip(); x.translate(...C0); x.rotate(open); x.fillStyle = '#ef8d95'; x.beginPath(); x.ellipse(8.4, 0.9, 5, 2.4 * joy, 0, 0, TAU); x.fill(); x.restore(); }
  /* the lower jaw swings from the corner of the mouth, and the throat follows it */
  x.beginPath(); x.moveTo(...C0); B(31, -65.4, 36, -65, 40.5, -66.5); B(42.5, -62.8, 39, -60, 34, -59); { const p = r(27, -57.4), q = T; x.quadraticCurveTo(...p, ...q); } x.strokeStyle = E; x.lineWidth = w; x.stroke(); x.lineTo(...K2); x.lineTo(12, -70); x.closePath(); x.fillStyle = F; x.fill(); x.beginPath(); x.moveTo(...C0); B(31, -65.4, 36, -65, 40.5, -66.5); B(42.5, -62.8, 39, -60, 34, -59); x.quadraticCurveTo(...r(27, -57.4), ...T); x.stroke();
  { const d = `M${n1}C-24-72-14-92 5-92C14-92 20-87.500 24-82C32-82 40-80.500 43.500-77C47-73 45-67.500 40-66.500C35-65.500 31-65.4 ${C0[0].toFixed(2)}-67`; z(d + `C19-64 16-60 ${K2.map(v => v.toFixed(2)).join(' ')}Z`, F, null); z(d, null); }
  { const e = N(-9, -49), g = N(-19.5, -51); z(`M${g[0].toFixed(2)} ${g[1].toFixed(2)}C-22-71-16-85-6-89.500C-13-77-12-64 ${e[0].toFixed(2)} ${e[1].toFixed(2)}Z`, S, null); }
  z('M-13-81C-21-91-10-100-2.500-89C-5-85-9-82-13-81Z', F, null); z('M-13-81C-21-91-10-100-2.500-89', null); z('M-12-84C-15-90-9-93.500-5.500-88.500C-7.500-86-9.500-84.500-12-84Z', '#e3a9ae', null);
  z('M39.500-79.500C43-81 47.500-78 46-74.500C44-71.500 39.500-73 39-76Z', E, null); if (h > 60) z('M41-77.800C42-78.600 43.200-78.300 43.800-77.600', null, '#8fa3bd', w * 0.6);
  /* the corner of the mouth, then the eye and brow */
  { const c = C0[0]; z(sad > 0.5 ? `M${c}-67C${c - 1.6}-67.4 ${c - 2.8}-66.4 ${c - 3.2}-64.6` : `M${c}-67C${c - 1.7}-67.6 ${c - 2.8}-68.8 ${c - 3}-70.6`, null, E, w * 0.95); }
  if (joy > 0.5) { x.fillStyle = 'rgba(240,130,140,.45)'; x.beginPath(); x.ellipse(13.5, -70.5, 4, 2.6, 0, 0, TAU); x.fill(); z('M12.500-77.500C14-82 19-82 20.500-77.500', null, E, w * 1.15); }
  else if (m.blink) z('M13.500-78C15.500-76.500 18-76.500 20-78', null, E, w * 1.1); else { disc(x, 16.5, -78, 2.7, E, null); disc(x, 17.4, -79, 0.95, '#fff', null); }
  if (sad > 0.5) z('M11.500-83C14-85.500 16.500-86.500 19.500-86', null, E, w * 0.9);
  if (m.shades) shades(x, 16.5, -77.5, m.shades, 0);
  x.restore();
  /* the scarf: one end hangs down the chest, the rest goes round the neck */
  z('M11-49C14-44 17-39 18-31.500L9.500-29.500C9-36 6-42 3-47Z', RD); z('M17.300-35L9.300-32.800', null, '#f4f8fb', 2);
  z('M-24.500-58C-12-48 8-47 20-56C22.500-54 22.500-49.500 20.500-47C8-38.500-14-39.500-26.500-50C-28-53-27-56.500-24.500-58Z', RD); z('M-20-51C-8-43.500 7-43 17-49', null, DR, w * 0.9);
  /* the near arm, from the shoulder, in front of the scarf */
  if (m.prop) m.prop(x); arm(x, [-6, -35.5 + 3 * joy], ...reach(m.near, go([-0.5 - 1.5 * sad, -25], [9, -29 + up * 0.4], joy), go([10.5 - 1.5 * sad, -20 + 2 * sad], [23, -41 + up], joy)), F, E, w, { open: m.near && m.near.k > 0.5 && m.near.p[1] < -48 && joy < 0.5 ? [11, 3] : joy > 0.4 ? [7, 2] : [9, 6], pads: joy > 0.6 && !m.prop, tiny: h < 40 });
  x.restore();
}
bear.at = (m, p, q) => { const c = Math.cos(m.look), s = Math.sin(m.look), u = (p - 1) * m.head, v = (q + 58) * m.head; return [1 + u * c + v * s, -58 - u * s + v * c]; };
return { bear, arm, cabin, spruce, shades, lights, hang, plug, socket, fingers };
})();
