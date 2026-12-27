/* Boom or Brew, the game tab of Faraday's ring and the transformer: the pictures and the play. The rounds and the physics are in brew.js.
   Load after kit.js, sound.js, people.js, game.js and brew.js. Mr. Li, his mug and the kitchen are the ones from Coffee for Mr. Li. */
(() => {
const { $, C, TAU, f, clamp, mix, fit, txt, rr, line, disc, width, sym, FLOW, carrier, seg, unit, set, reduce } = Kit, B = Brew;
const INK = '#10192b', COF = [66, 36, 20], PR = '#e79a4b', SE = '#35c98a', PUR = '#c9b6ff', YE = '#ffd95e', DIM = '#a9b6cc';
const smooth = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); }, rgb = (c, k = 1) => `rgb(${c.map(v => Math.round(clamp(v * k, 0, 255)))})`, blend = (a, b, u) => a.map((v, i) => mix(v, b[i], u));

/* ---- glassware. Everything is round and seen from a little above, so each level circle (rim, surface, foot) is a whole ellipse of the same shape: FLAT times as tall as wide.
   p: the inside radius at each height, in units of the vessel's width, from the floor up. out, lift: the pouring lip. fill: how high the full amount cap (grams) stands */
const FLAT = 0.17, bend = (p, n = 5) => { const o = [p[0]]; for (let i = 1; i < p.length - 1; i++) { const a = p[i - 1], b = p[i], c = p[i + 1], s = i > 1 ? [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] : a, e = i < p.length - 2 ? [(b[0] + c[0]) / 2, (b[1] + c[1]) / 2] : c; for (let k = 1; k <= n; k++) { const u = k / n; o.push([(1 - u) ** 2 * s[0] + 2 * u * (1 - u) * b[0] + u * u * e[0], (1 - u) ** 2 * s[1] + 2 * u * (1 - u) * b[1] + u * u * e[1]]); } } return o; };
const SHAPE = {
  mug: { p: bend([[0.2, 0], [0.34, 0.01], [0.4, 0.2], [0.43, 0.55], [0.44, 1.02]]), out: 0, lift: 0, fill: 0.95, cap: 500, foot: 0.27 },
};
const WALL = 0.038, ring = (r, y, a, b, s = null, n = 40) => Array.from({ length: n + 1 }, (_, i) => { const g = a + (b - a) * i / n, k = s ? Math.exp(-((Math.atan2(Math.sin(g), Math.cos(g)) / 0.4) ** 2)) : 0; return [r * Math.cos(g) + (s ? s.out * k : 0), y + r * FLAT * Math.sin(g) - (s ? s.lift * k : 0)]; });
const below = (P, y) => { let s = 0, q = []; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], ia = a[1] >= y, ib = b[1] >= y; if (ia) q.push(a); if (ia !== ib) { const u = (y - a[1]) / (b[1] - a[1]); q.push([a[0] + (b[0] - a[0]) * u, y]); } } for (let i = 0; i < q.length; i++) { const a = q[i], b = q[(i + 1) % q.length]; s += a[0] * b[1] - b[0] * a[1]; } return Math.abs(s) / 2; };
for (const k in SHAPE) {
  const s = SHAPE[k], H = s.H = s.p[s.p.length - 1][1], flare = (r, h) => { const u = clamp((h / H - 0.8) / 0.2, 0, 1); return [r + s.out * u * u, -h - s.lift * u * u]; };
  s.R = s.p[s.p.length - 1][0]; /* the inside, from the top left down, along the floor's near edge, and up to the lip */
  s.in = [...s.p.map(([r, h]) => [-r, -h]).reverse(), ...ring(s.p[0][0], 0, Math.PI, 0, null, 10), ...s.p.map(([r, h]) => flare(r, h))];
  const q = s.p.filter(e => e[1] > 0.03).map(([r, h]) => [r + WALL, h]); s.outer = [...q.map(([r, h]) => [-r, -h]).reverse(), ...ring(s.foot, 0.055, Math.PI, 0, null, 14), ...q.map(([r, h]) => flare(r, h))];
  s.full = below(s.in, -s.fill);
}
const spin = (P, g) => { const c = Math.cos(g), s = Math.sin(g); return P.map(([a, b]) => [a * c - b * s, a * s + b * c]); };
/* the height of the liquid's flat top in a turned vessel, and the tilt at which it just reaches the lip */
const level = (P, area) => { let lo = Math.min(...P.map(p => p[1])), hi = Math.max(...P.map(p => p[1])); for (let i = 0; i < 26; i++) { const m = (lo + hi) / 2; if (below(P, m) > area) lo = m; else hi = m; } return hi; };
const tilt = (s, area) => { let lo = 0, hi = 1.95; for (let i = 0; i < 16; i++) { const m = (lo + hi) / 2, P = spin(s.in, m); if (level(P, area) > P[P.length - 1][1]) lo = m; else hi = m; } return hi; };
const pen = (x, P, shut) => { x.beginPath(); P.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); if (shut) x.closePath(); };
/* handles: a small ear on the side k (1 right, -1 left). [distance from the middle, height] */
const EAR = { mug: [[0.455, 0.8], [0.66, 0.84], [0.68, 0.56], [0.62, 0.32], [0.435, 0.34]], jug: [[0.4, 0.82], [0.58, 0.86], [0.6, 0.58], [0.55, 0.34], [0.375, 0.36]], pot: [[0.33, 0.86], [0.62, 0.95], [0.72, 0.7], [0.7, 0.47], [0.56, 0.4]] };
const GRIP = [0.635, 0.575]; /* the middle of the mug's handle, where a hand holds it */
const FOOT = 0.07;

/* one vessel, drawn from back to front, so that whatever stands in it really is inside.
   v: { kind, x, y (middle of the foot), w, m (grams), col, turn, side (of the handle), swirl: [colour, strength], spoon, drops, air (off the counter),
        th: { T, at, ok, up, a } a thermometer, flow: [x of the lip, y of the lip, x where it lands, front, tail, colour] something poured in } */
function vessel(x, v, t) {
  const s = SHAPE[v.kind], w = v.w, g = v.turn || 0, px = 1 / w, E = Math.max(1.7, w * 0.021) * px, P = spin(s.in, g), area = v.m / s.cap * s.full, black = v.kind === 'pot', GL = '#d9edf2', turned = fn => { x.save(); x.rotate(g); fn(); x.restore(); }, stroke = (c, lw) => { x.strokeStyle = c; x.lineWidth = lw; x.stroke(); };
  if (!v.air) { x.fillStyle = 'rgba(70,34,12,.36)'; x.beginPath(); x.ellipse(v.x + w * 0.09, v.y + w * 0.012, w * (s.foot + 0.16), w * 0.06, 0, 0, TAU); x.fill(); }
  x.save(); x.translate(v.x, v.y - FOOT * w); x.scale(w, w); x.lineJoin = x.lineCap = 'round';
  const rim = (a, b) => { const o = ring(s.R + WALL, -s.H, a, b, s), i = ring(s.R, -s.H, a, b, s); pen(x, [...o, ...i.slice().reverse()], true); x.fillStyle = GL; x.fill(); pen(x, o); stroke(INK, E); pen(x, i); stroke(INK, E * 0.7); };
  turned(() => {
    /* the handle goes into the wall */
    const k = v.side || -1, e = bend(EAR[v.kind].map(([r, h]) => [k * r, -h]), 7), lw = black ? 0.085 : 0.066; x.lineCap = 'butt'; pen(x, e); stroke(INK, lw + 2 * E); pen(x, e); stroke(black ? '#2b3448' : GL, lw); pen(x, e.map(([a, b]) => [a - k * 0.008, b - 0.006])); stroke(black ? '#3d4963' : '#ecf7fa', lw * 0.3); x.lineCap = 'round';
    pen(x, [...s.outer, ...ring(s.R + WALL, -s.H, 0, -Math.PI, s)], true); x.fillStyle = 'rgba(214,238,245,.2)'; x.fill(); rim(Math.PI, TAU);
  });
  const y = area > 1e-5 ? level(P, area) : null, q = []; if (y !== null) for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; if ((a[1] >= y) !== (b[1] >= y)) q.push(a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1])); }
  const l = Math.min(...q), r = Math.max(...q), cx = (l + r) / 2, rx = (r - l) / 2, ry = FLAT * Math.min(rx, s.R), wet = y !== null && q.length > 1; v.surface = v.y - FOOT * w + (wet ? y : 0) * w; v.depth = wet ? -y : 0;
  if (wet) {
    x.save(); pen(x, P, true); x.clip(); x.beginPath(); x.rect(-3, y, 6, 3); x.fillStyle = rgb(v.col); x.fill();
    if (v.swirl && v.swirl[1] > 0.01) { x.save(); x.beginPath(); x.rect(-3, y + ry * 0.7, 6, 3); x.clip(); x.globalAlpha = Math.min(1, v.swirl[1]); x.strokeStyle = rgb(v.swirl[0]); for (let k = 0; k < 5; k++) { const h = -y, y0 = y + h * (0.16 + 0.18 * k); x.lineWidth = 0.04 + 0.03 * Math.sin(t * 2.1 + k * 2); x.beginPath(); for (let i = 0; i <= 14; i++) { const a = -0.42 + 0.84 * i / 14; x.lineTo(a, y0 + h * 0.07 * Math.sin(a * (7 + k) + t * (4 + k * 0.6) + k * 1.7)); } x.stroke(); } x.restore(); }
    x.save(); x.beginPath(); x.rect(-3, y, 6, 3); x.clip(); turned(() => { x.fillStyle = 'rgba(16,14,30,.09)'; pen(x, [...s.p.map(([r, h]) => [r + 0.3, -h]), ...s.p.map(([r, h]) => [r * 0.62, -h]).reverse()], true); x.fill(); }); x.restore();
    /* the top of the liquid: a whole ellipse, with a paler edge where it meets the glass */
    x.beginPath(); x.ellipse(cx, y, rx, ry, 0, 0, TAU); x.fillStyle = rgb(blend(v.col, [255, 236, 205], 0.24)); x.fill(); stroke(rgb(v.col, 0.66), E * 0.8); if (rx > 0.12) { x.beginPath(); x.ellipse(cx, y, rx * 0.86, ry * 0.8, 0, 0, TAU); stroke(rgb(blend(v.col, [255, 236, 205], 0.42)), E * 0.6); } x.restore();
  }
  if (v.flow) { const [a, b, to, u0, u1, c] = v.flow, end = wet ? y : -0.02, A = (a - v.x) / w, B = (b - v.y) / w + FOOT, D = (to - a) / w, at = k => [A + D * (1 - (1 - k) ** 2), B + (end - B) * k * (0.35 + 0.65 * k)], Q = Array.from({ length: 15 }, (_, i) => at(mix(u1, u0, i / 14))); pen(x, Q); stroke(INK, 0.07 + 2 * E); pen(x, Q); stroke(rgb(c), 0.07); pen(x, Q); stroke(rgb(blend(c, [255, 255, 255], 0.35)), 0.02); if (u0 >= 1 && wet) for (const k of [1, 1.9]) { x.beginPath(); x.ellipse(A + D, y, 0.075 * k, 0.075 * k * FLAT * 1.3, 0, 0, Math.PI); stroke(rgb(blend(c, [255, 255, 255], 0.3)), E * 0.9); } }
  /* the near side of the glass */
  turned(() => {
    x.beginPath(); for (const Q of [s.outer, s.in]) { Q.forEach((p, i) => i ? x.lineTo(...p) : x.moveTo(...p)); x.closePath(); } x.fillStyle = 'rgba(217,237,242,.93)'; x.fill('evenodd'); pen(x, s.in); stroke(INK, E * 0.7); pen(x, s.outer); stroke(INK, E);
    pen(x, ring(s.foot * 0.86, 0.036, 0.3, Math.PI - 0.3, null, 12)); stroke('rgba(120,164,178,.9)', E * 0.9);
    /* one soft streak that follows the curve of the glass */
    const shine = (h0, h1, k, lw) => { const Q = s.p.filter(e => e[1] >= h0 && e[1] <= h1).map(([r, h]) => [-r * k, -h + r * FLAT * 0.6]); if (Q.length > 1) { pen(x, Q); stroke('rgba(255,255,255,.38)', lw); } }; if (black) shine(0.24, 0.52, 0.78, 0.034); else shine(0.34, 0.8, 0.8, 0.034);
    if (v.drops > 0) for (let i = 0; i < 9; i++) { const k = clamp(v.drops * 9 - i, 0, 1); if (!k) continue; const a = [-0.16, 0.05, -0.06, 0.13, -0.22, 0.19, -0.13, 0.02, 0.1][i], b = -[0.7, 0.55, 0.3, 0.2, 0.5, 0.75, 0.16, 0.84, 0.4][i], r = 0.026 * k; x.beginPath(); x.moveTo(a, b - r * 2.2); x.quadraticCurveTo(a + r * 1.4, b, a, b + r); x.quadraticCurveTo(a - r * 1.4, b, a, b - r * 2.2); x.fillStyle = '#a9defa'; x.fill(); stroke('#2c6f96', 1.1 * px); }
    rim(0, Math.PI);
  });
  x.restore();
}
function steam(x, px, y, w, T, t) {
  const k = clamp((T - 34) / 56, 0, 1); if (k < 0.03) return; x.save(); x.lineCap = 'round';
  for (let i = -1; i <= 1; i++) { const u = (t * 0.32 + i * 0.37 + 9) % 1, h = w * (0.35 + 0.65 * k), a = 0.62 * k * Math.sin(u * Math.PI); x.strokeStyle = `rgba(255,255,255,${a.toFixed(3)})`; x.lineWidth = w * 0.05; x.beginPath(); for (let j = 0; j <= 10; j++) { const q = j / 10; x.lineTo(px - w * 0.27 + i * w * 0.15 + w * 0.05 * Math.sin(q * 6 + i * 2 + t * 1.6), y - w * 0.12 - u * h * 0.45 - q * h * 0.5); } x.stroke(); }
  x.restore();
}

/* ---- Mr. Li, from the waist up. u is how far he has turned: 0 faces left, 1 faces the viewer. Points are [right, up] in fractions of his height lh, from the point under his feet */
const DARK = '#b57f55', TORSO = { /* the outline up his front, then up his back, side view and front view */
  l: [[[-0.066, 0.45], [-0.09, 0.45]], [[-0.066, 0.54], [-0.087, 0.55]], [[-0.082, 0.62, -0.076, 0.69], [-0.1, 0.62, -0.118, 0.728]], [[-0.066, 0.76, -0.044, 0.776], [-0.112, 0.774, -0.044, 0.782]]],
  r: [[[0.074, 0.45], [0.09, 0.45]], [[0.07, 0.53], [0.087, 0.55]], [[0.082, 0.58, 0.088, 0.66], [0.1, 0.62, 0.118, 0.728]], [[0.094, 0.745, 0.046, 0.776], [0.112, 0.774, 0.044, 0.782]]],
};
function trunk(x, X, Y, h, u) { /* his outline alone */
  const at = q => q.map((v, i) => i % 2 ? Y - v * h : X + v * h), m = ([a, b]) => at(a.map((v, i) => mix(v, b[i], u))), L = TORSO.l.map(m), R = TORSO.r.map(m), to = q => q.length > 2 ? x.quadraticCurveTo(...q) : x.lineTo(...q);
  x.beginPath(); x.moveTo(...L[0]); L.slice(1).forEach(to); x.lineTo(...R[3].slice(-2)); /* down his back again */ x.quadraticCurveTo(R[3][0], R[3][1], R[2][2], R[2][3]); x.quadraticCurveTo(R[2][0], R[2][1], ...R[1]); x.lineTo(...R[0]); x.closePath();
}
function torso(x, X, Y, h, u, e, low = 0) {
  const at = q => q.map((v, i) => i % 2 ? Y - v * h : X + v * h), to = q => q.length > 2 ? x.quadraticCurveTo(...q) : x.lineTo(...q), LI = People.LI, line2 = (c, w, ...q) => { x.beginPath(); x.moveTo(...at(q[0])); q.slice(1).forEach(v => to(at(v))); x.strokeStyle = c; x.lineWidth = Math.max(1, w * h); x.stroke(); };
  People.limb(x, [at([mix(-0.002, 0, u), 0.75]), at([mix(-0.008, 0, u), 0.81 - 0.05 * low])], h * 0.072, h * 0.068, People.SKIN, People.EDGE, e);
  x.save(); x.lineCap = x.lineJoin = 'round'; trunk(x, X, Y, h, u); x.strokeStyle = People.EDGE; x.lineWidth = 2 * e; x.stroke(); x.fillStyle = LI.top; x.fill();
  /* a ribbed crew neck round the base of his neck. Its lowest point is at the front, so it comes round with him */
  const lo = [[mix(-0.05, -0.05, u), mix(0.766, 0.786, u)], [mix(-0.012, 0, u), mix(0.752, 0.742, u), 0.05, mix(0.782, 0.786, u)]], hi = [[mix(0.041, 0.043, u), mix(0.801, 0.808, u)], [mix(-0.004, 0, u), mix(0.779, 0.772, u), mix(-0.047, -0.043, u), mix(0.791, 0.808, u)]], band = () => { x.beginPath(); x.moveTo(...at(lo[0])); to(at(lo[1])); to(at(hi[0])); to(at(hi[1])); x.closePath(); };
  band(); x.fillStyle = LI.top; x.fill(); x.fillStyle = KNIT; x.fill(); if (h > 300) { x.save(); band(); x.clip(); const on = (p, q, k) => [(1 - k) ** 2 * p[0] + 2 * k * (1 - k) * q[0] + k * k * q[2], (1 - k) ** 2 * p[1] + 2 * k * (1 - k) * q[1] + k * k * q[3]]; for (let i = 1; i < 10; i++) line2(RIB, 0.0028, on(lo[0], lo[1], i / 10), on(hi[0], hi[1], 1 - i / 10)); x.restore(); }
  line2(SEAM, 0.0045, ...lo); x.beginPath(); x.moveTo(...at(lo[1].slice(2))); to(at(hi[0])); to(at(hi[1])); to(at(lo[0])); x.strokeStyle = People.EDGE; x.lineWidth = e * 1.1; x.stroke(); x.restore();
}
/* his head at any stage of the turn, u, from People's side view (0) to its front view (1), and it matches both. The near ear, the glasses, the eyes and the hair tips travel round with him, and the far lens and ear come into view.
   Points are [right, down] in head radii. smile goes from 0 (a flat mouth) to 1. Each pair below is a point in the side view, then in the front view */
const TURN = (() => {
  const curve = q => { const o = [q[0]]; for (const p of q.slice(1)) { const a = o[o.length - 1]; if (p.length < 4) o.push(p); else for (let i = 1; i <= 12; i++) { const k = i / 12; o.push([(1 - k) ** 2 * a[0] + 2 * k * (1 - k) * p[0] + k * k * p[2], (1 - k) ** 2 * a[1] + 2 * k * (1 - k) * p[1] + k * k * p[3]]); } } return o; };
  const N = 180, reach = (Q, a) => { const c = Math.cos(a), s = Math.sin(a); let m = 0; for (let i = 0; i < Q.length; i++) { const p = Q[i], q = Q[(i + 1) % Q.length], ex = q[0] - p[0], ey = q[1] - p[1], d = c * ey - s * ex; if (Math.abs(d) < 1e-9) continue; const t = (p[0] * ey - p[1] * ex) / d, k = (p[0] * s - p[1] * c) / d; if (t > m && k >= -1e-6 && k <= 1 + 1e-6) m = t; } return m; };
  const side = curve([[0.62, 0.62], [0.98, 0.2, 0.9, -0.3], [0.7, -1, -0.1, -1], [-0.82, -0.98, -0.86, -0.22], [-0.88, -0.02], [-1.08, 0.2, -1.02, 0.3], [-0.88, 0.32], [-0.9, 0.62], [-0.82, 1.02, -0.36, 1.02], [0.3, 1.02, 0.62, 0.62]]), front = curve([[-0.94, -0.3], [-0.98, 0.46, -0.6, 0.78], [-0.34, 1.02, 0, 1.02], [0.34, 1.02, 0.6, 0.78], [0.98, 0.46, 0.94, -0.3], [0.9, -1, 0, -1], [-0.9, -1, -0.94, -0.3]]);
  return {
    face: Array.from({ length: N }, (_, i) => { const a = i / N * TAU; return [Math.cos(a), Math.sin(a), reach(side, a), reach(front, a)]; }),
    crown: [[[0.66, 0.5], [0.98, 0.02]], [[1.1, 0.2, 1.1, -0.4], [1.02, -0.17, 1.06, -0.36]], [[1.12, -1.1, 0.5, -1.26], [1.18, -0.86, 0.8, -1.16]], [[-0.1, -1.5, -0.66, -1.22], [0.4, -1.52, -0.2, -1.36]], [[-1.06, -1.02, -0.94, -0.56], [-0.86, -1.34, -1.04, -0.78]], [[-0.94, -0.56, -0.94, -0.56], [-1.16, -0.4, -0.98, 0.02]]],
    /* from the far temple round to the back of his neck: new tips come in from the far side as the near ones move away */
    fringe: [[[-0.92, -0.54], [-0.84, -0.3]], [[-0.9, -0.525], [-0.68, -0.52]], [[-0.88, -0.507], [-0.42, -0.38]], [[-0.86, -0.49], [-0.2, -0.6]], [[-0.84, -0.473], [0.06, -0.4]], [[-0.81, -0.446], [0.3, -0.62]], [[-0.78, -0.42], [0.52, -0.4]], [[-0.7, -0.6], [0.74, -0.5]], [[-0.5, -0.4], [0.86, -0.3]], [[-0.36, -0.58], [0.89, -0.22]], [[-0.14, -0.36], [0.91, -0.17]], [[-0.02, -0.34, 0, 0.02], [0.92, -0.14, 0.93, -0.11]], [[0.18, 0.06], [0.95, -0.06]], [[0.24, -0.16], [0.955, -0.05]], [[0.46, -0.1], [0.96, -0.04]], [[0.42, 0.34], [0.97, -0.01]], [[0.6, 0.36, 0.66, 0.5], [0.975, 0, 0.98, 0.02]]],
    strands: [[[[-0.66, -0.96], [-0.72, -0.66]], [[-0.24, -0.84, -0.02, -0.52], [-0.6, -1, -0.2, -1.14]]], [[[-0.3, -1.08], [-0.2, -0.76]], [[0.16, -0.9, 0.4, -0.5], [0, -1.04, 0.36, -1.18]]], [[[0.16, -1.12], [0.34, -0.76]], [[0.6, -1, 0.78, -0.5], [0.56, -0.98, 0.82, -0.86]]]],
  };
})();
function turnHead(x, X, Y, r, u, smile) {
  const { EDGE, SKIN, LI } = People, m = ([a, b]) => a.map((v, i) => (i % 2 ? Y : X) + r * mix(v, b[i], u)), at = (a, b) => [X + a * r, Y + b * r], lw = Math.max(1.1, r * 0.075), go = (q, first) => q.forEach((p, i) => first && !i ? x.moveTo(...p) : p.length > 2 ? x.quadraticCurveTo(...p) : x.lineTo(...p)), pen2 = (c, w) => { x.strokeStyle = c; x.lineWidth = w; x.stroke(); }, G = '#0b0e14';
  const ear = (a, b, w, h, c, l) => { x.beginPath(); x.ellipse(...at(a, b), w * r, h * r, 0, 0, TAU); x.fillStyle = SKIN; x.fill(); pen2(c, l); };
  x.save(); x.lineCap = x.lineJoin = 'round'; if (u > 0.35) ear(mix(-0.72, -0.96, smooth((u - 0.35) / 0.65)), 0.1, 0.16, 0.24, EDGE, lw);
  x.beginPath(); TURN.face.forEach(([c, s, a, b], i) => { const k = mix(a, b, u), p = at(c * k, s * k); i ? x.lineTo(...p) : x.moveTo(...p); }); x.closePath(); x.fillStyle = SKIN; x.fill(); pen2(EDGE, lw);
  x.beginPath(); go(TURN.crown.map(m), true); go(TURN.fringe.map(m)); x.closePath(); x.fillStyle = LI.hair; x.fill(); pen2(EDGE, lw); if (r > 9) for (const [i, s] of TURN.strands.entries()) { const up = i === 1 ? 0.15 * r * Math.sin(Math.PI * u) : 0; x.beginPath(); go(s.map(m).map(q => q.map((v, j) => j % 2 ? v - up : v)), true); pen2('#6f7c93', Math.max(0.9, r * 0.05)); }
  /* the near ear slides round until his cheek hides half of it */
  { const v = smooth((u - 0.45) / 0.55), a = mix(0.32, 0.96, Math.sin(u * Math.PI / 2)); x.save(); if (v > 0) { x.beginPath(); x.rect(X + mix(a - 0.22, 0.965, v) * r, Y - r, 2 * r, 2 * r); x.clip(); } ear(a, mix(0.18, 0.1, u), mix(0.15, 0.16, u), mix(0.21, 0.24, u), rgb(blend([168, 116, 76], [244, 247, 251], smooth((u - 0.3) / 0.5))), mix(Math.max(0.9, r * 0.06), lw, u)); x.restore(); }
  const bar = (q, w) => { x.beginPath(); go(q.map(m), true); pen2(G, w); }, fw = Math.max(1.15, r * 0.13), L = [mix(-0.86, 0.14, u), mix(-0.4, 0.74, u)], Fa = [mix(-0.87, -0.74, u), mix(-0.87, -0.14, u)], top = mix(-0.14, -0.16, u), low = mix(0.24, 0.26, u), far = u > 0.03;
  const lens = ([a, b], eye, R) => { x.beginPath(); x.rect(...at(a, top), (b - a) * r, (low - top) * r); x.fillStyle = '#f7fafe'; x.fill(); x.save(); x.clip(); x.beginPath(); x.arc(...at(eye, 0.06), Math.max(0.9, R * r), 0, TAU); x.fillStyle = People.INK; x.fill(); x.restore(); x.beginPath(); x.rect(...at(a, top), (b - a) * r, (low - top) * r); x.lineJoin = 'round'; pen2(G, fw); };
  bar([[[0.26, 0.02], [0.94, -0.04]], [[-0.4, 0], [0.74, -0.02]]], Math.max(1.2, r * 0.09)); if (far) { if (u > 0.6) bar([[[-0.87, 0], [-0.94, -0.04]], [[-0.87, 0], [-0.74, -0.02]]], Math.max(1.2, r * 0.09)); lens(Fa, mix(-0.9, -0.44, u), 0.095); bar([[[-0.87, 0], [-0.14, 0]], [[-0.86, 0], [0.14, 0]]], Math.max(1.4, r * 0.11)); } lens(L, mix(-0.67, 0.44, u), mix(0.09, 0.095, u));
  { const s = smile, a = [mix(-0.5, -0.4, s), mix(0.62, 0.54, s)], c = [mix(-0.68, -0.6, s), mix(0.62, 0.76, s)], b = [mix(-0.86, -0.84, s), mix(0.62, 0.58, s)], A = [mix(0.28, 0.32, s), mix(0.64, 0.56, s)], C = [0, mix(0.64, 0.86, s)], B = [mix(-0.28, -0.32, s), mix(0.64, 0.56, s)]; x.beginPath(); go([m([a, A]), m([[...c, ...b], [...C, ...B]])], true); pen2(People.INK, Math.max(mix(1, 1.1, u), r * mix(0.08, 0.1, u))); }
  x.restore();
}
/* his hand: a slim palm, four fingers and a thumb that narrow toward their tips, in one thin outline. Every part is a line of [along, across toward the thumb, width], in shares of k, the size of his body there.
   The first pose rests on the counter, the second is closed round the mug's handle, the third is open with the palm toward us */
const limb0 = (x, q, w, g) => { x.beginPath(); q.forEach(([a, b], i) => { const r = w[i] / 2 + g; x.moveTo(a + r, b); x.arc(a, b, r, 0, TAU); if (i) { const [c, d] = q[i - 1], s = w[i - 1] / 2 + g, l = Math.hypot(a - c, b - d) || 1, u = -(b - d) / l, v = (a - c) / l; x.moveTo(c + u * s, d + v * s); x.lineTo(c - u * s, d - v * s); x.lineTo(a - u * r, b - v * r); x.lineTo(a + u * r, b + v * r); x.closePath(); } }); x.fill('nonzero'); };
const HAND = [
  { palm: [[0.002, 0, 0.058], [0.03, 0.001, 0.068], [0.056, -0.001, 0.064]], thumb: [[0.018, 0.018, 0.03], [0.046, 0.04, 0.025], [0.074, 0.041, 0.0185]],
    fingers: [[[0.055, 0.0195, 0.0235], [0.084, 0.019, 0.021], [0.1035, 0.014, 0.0165]], [[0.058, 0.0065, 0.024], [0.089, 0.0045, 0.0215], [0.111, -0.0015, 0.017]], [[0.056, -0.0075, 0.0235], [0.085, -0.0105, 0.021], [0.1055, -0.016, 0.0165]], [[0.05, -0.021, 0.022], [0.0745, -0.0245, 0.019], [0.0905, -0.0285, 0.015]]] },
  { palm: [[0.002, 0, 0.058], [0.03, 0.001, 0.076], [0.052, 0, 0.08]], thumb: [[0.018, 0.024, 0.032], [0.042, 0.052, 0.026], [0.074, 0.0535, 0.0195]],
    fingers: [[[0.052, 0.0285, 0.0245], [0.078, 0.0295, 0.0235], [0.0915, 0.027, 0.0205]], [[0.056, 0.0095, 0.025], [0.083, 0.0095, 0.024], [0.0965, 0.0075, 0.021]], [[0.054, -0.0095, 0.0245], [0.08, -0.0105, 0.0235], [0.0935, -0.0115, 0.0205]], [[0.048, -0.0275, 0.023], [0.0715, -0.029, 0.0215], [0.0835, -0.029, 0.0185]]] },
  { palm: [[0.002, 0, 0.058], [0.03, 0.001, 0.072], [0.056, -0.001, 0.07]], thumb: [[0.018, 0.02, 0.032], [0.041, 0.05, 0.025], [0.057, 0.073, 0.019]],
    fingers: [[[0.057, 0.0235, 0.024], [0.088, 0.032, 0.0215], [0.11, 0.0385, 0.017]], [[0.062, 0.0075, 0.0245], [0.096, 0.0105, 0.0215], [0.121, 0.0125, 0.017]], [[0.06, -0.009, 0.024], [0.092, -0.0135, 0.021], [0.115, -0.0175, 0.0165]], [[0.053, -0.0245, 0.022], [0.079, -0.034, 0.019], [0.096, -0.041, 0.015]]] },
];
/* p is the middle of the palm, way the angle it points, q which side the thumb is on (1 or -1), g from 0 (at rest) to 1 (closed) or to -1 (open) and wrist where the sleeve ends */
function hand(x, p, k, way, q, g, wrist, e) {
  const near = k > 230; k *= 1 + 0.07 * Math.max(0, g); const c = Math.cos(way), s = Math.sin(way), J = (a, b) => [p[0] + (c * (a - 0.05) - s * b * q) * k, p[1] + (s * (a - 0.05) + c * b * q) * k], pose = (A, B) => A.map((v, i) => v.map((n, m) => mix(n, B[i][m], Math.abs(g)))), R = HAND[0], G = HAND[g < 0 ? 2 : 1], palm = pose(R.palm, G.palm), thumb = pose(R.thumb, G.thumb), F = R.fingers.map((f, i) => pose(f, G.fingers[i]));
  const part = (Q, o) => limb0(x, Q.map(v => J(v[0], v[1])), Q.map(v => v[2] * k), o), all = o => { limb0(x, [wrist, J(palm[0][0], 0)], [0.056 * k, palm[0][2] * k], o); [palm, ...F, thumb].forEach(Q => part(Q, o)); }, mid = (A, B, u) => J(mix(A[0], B[0], u), mix(A[1], B[1], u)), o = e * 0.72, thin = Math.max(0.75, k * 0.0034);
  x.save(); x.lineCap = x.lineJoin = 'round'; x.fillStyle = People.EDGE; all(o); x.fillStyle = People.SKIN; all(0); x.strokeStyle = DARK; x.lineWidth = thin;
  /* between the fingers, and under the thumb where it lies over them */
  if (g > -0.3) for (let i = 0; i < 3; i++) { const A = F[i], B = F[i + 1]; x.beginPath(); x.moveTo(...J(mix(A[0][0], A[1][0], 0.25) * 0.5 + mix(B[0][0], B[1][0], 0.25) * 0.5, mix(A[0][1], A[1][1], 0.25) * 0.5 + mix(B[0][1], B[1][1], 0.25) * 0.5)); x.quadraticCurveTo(...mid(A[1], B[1], 0.5), ...mid(A[2], B[2], 0.5)); x.stroke(); }
  if (g > -0.3) { const [, B, C] = thumb, n = v => J(v[0], v[1] - v[2] * 0.5); x.beginPath(); x.moveTo(...J(B[0] - 0.008, B[1] - B[2] * 0.62)); x.lineTo(...n(C)); x.stroke(); }
  /* a hint of knuckles and nails, where there is room for them */
  if (g < -0.3) { x.globalAlpha = 0.6; x.beginPath(); x.moveTo(...J(0.012, 0.01)); x.quadraticCurveTo(...J(0.034, 0.004), ...J(0.044, 0.026)); x.moveTo(...J(0.05, -0.024)); x.quadraticCurveTo(...J(0.043, -0.004), ...J(0.052, 0.012)); x.stroke(); x.globalAlpha = 1; }
  if (near && g > -0.3) { x.globalAlpha = 0.45; for (const f of F) { x.beginPath(); x.moveTo(...J(f[0][0] - 0.0015, f[0][1] + 0.0042)); x.quadraticCurveTo(...J(f[0][0] + 0.0025, f[0][1]), ...J(f[0][0] - 0.0015, f[0][1] - 0.0042)); x.stroke(); } x.globalAlpha = 1; x.fillStyle = '#f8ddc8'; const nail = ([, B, C], a) => { const u = J(B[0], B[1]), v = J(C[0], C[1]), z = Math.atan2(v[1] - u[1], v[0] - u[0]); x.globalAlpha = a; x.beginPath(); x.ellipse(v[0] + Math.cos(z) * 0.002 * k, v[1] + Math.sin(z) * 0.002 * k, 0.0062 * k, 0.0046 * k, z, 0, TAU); x.fill(); }; nail(thumb, 1); if (g < 0.6) for (const f of F) nail(f, 1 - g / 0.6); }
  x.restore();
}
/* a sleeve from the shoulder to the wrist, with a ribbed cuff that ends in the same round curve as the sleeve, right against the hand */
const KNIT = 'rgba(255,255,255,.09)', SEAM = '#363d4a', RIB = 'rgba(30,36,46,.38)';
function sleeve(x, a, b, c, h, col, e) {
  const d = Math.hypot(c[0] - b[0], c[1] - b[1]) || 1, u = [(c[0] - b[0]) / d, (c[1] - b[1]) / d], at = (l, s) => [c[0] + (u[0] * l - u[1] * s) * h, c[1] + (u[1] * l + u[0] * s) * h], W = 0.0258, P0 = at(-0.024, -W), P1 = at(-0.024, W), Q1 = at(0.001, W), Q0 = at(0.001, -W);
  People.limb(x, [a, b, at(-0.022, 0)], h * 0.068, h * 0.049, col, People.EDGE, e); x.save(); x.lineCap = x.lineJoin = 'round';
  const cuff = () => { x.beginPath(); x.moveTo(...P0); x.quadraticCurveTo(...at(-0.013, 0), ...P1); x.lineTo(...Q1); x.quadraticCurveTo(...at(0.015, 0), ...Q0); x.closePath(); };
  cuff(); x.strokeStyle = People.EDGE; x.lineWidth = 2 * e; x.beginPath(); x.moveTo(...P1); x.lineTo(...Q1); x.quadraticCurveTo(...at(0.015, 0), ...Q0); x.lineTo(...P0); x.stroke(); cuff(); x.fillStyle = col; x.fill(); x.fillStyle = KNIT; x.fill();
  if (h > 300) { x.strokeStyle = RIB; x.lineWidth = Math.max(0.8, h * 0.0028); x.beginPath(); for (const k of [-0.6, -0.2, 0.2, 0.6]) { const m = 0.0055 * (1 - k * k); x.moveTo(...at(-0.021 + m, k * W)); x.lineTo(...at(0.001 + m, k * W)); } x.stroke(); }
  x.beginPath(); x.moveTo(...at(-0.023, -0.9 * W)); x.quadraticCurveTo(...at(-0.013, 0), ...at(-0.023, 0.9 * W)); x.strokeStyle = SEAM; x.lineWidth = Math.max(1, h * 0.0045); x.stroke(); x.restore();
}
/* the elbow of an arm from the shoulder a to the hand b, bent to the side way */
function elbow(a, b, l1, l2, way = 1) { const dx = b[0] - a[0], dy = b[1] - a[1], d = clamp(Math.hypot(dx, dy), 0.03, (l1 + l2) * 0.999), k = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = way * Math.sqrt(Math.max(0, l1 * l1 - k * k)), ux = dx / d, uy = dy / d; return [a[0] + ux * k + uy * h, a[1] + uy * k - ux * h]; }

function wall(g, W, H, cy, o) {
  g.fillStyle = '#2c6b70'; g.fillRect(0, 0, W, cy + 4); g.fillStyle = '#28636a'; const th = o.nar ? 26 : 34, tw = th * 2.2; for (let j = 0, y = cy - th; y > -th; y -= th, j++) for (let a = j % 2 ? -tw / 2 : 0; a < W; a += tw) if ((Math.round(a / tw * 7) + j * 5) % 4 === 0) g.fillRect(a, y, tw, th);
  g.strokeStyle = '#2f7177'; g.lineWidth = 1.4; g.beginPath(); for (let j = 0, y = cy; y > 0; y -= th, j++) { for (let a = j % 2 ? -tw / 2 : 0, i = 0; a < W; a += tw, i++) if ((i * 3 + j * 5) % 4 < 2) { g.moveTo(a, y); g.lineTo(a + tw * 0.8, y); } for (let a = j % 2 ? tw / 2 : 0, i = 0; a < W; a += tw, i++) if ((i * 3 + j * 5) % 4 < 2) { g.moveTo(a, y); g.lineTo(a, y - th); } } g.stroke();
}
/* a shelf with cups, beans and a plant. k: size; its board is at y */
function shelf(g, a, y, w, k) {
  boxy(g, a, y, w, 9 * k, 2, '#b9793f'); g.fillStyle = '#d69a5b'; g.fillRect(a + 3, y + 2, w - 6, 2.2 * k); for (const q of [0.12, 0.88]) { g.beginPath(); g.moveTo(a + w * q - 5 * k, y + 9 * k); g.lineTo(a + w * q + 5 * k, y + 9 * k); g.lineTo(a + w * q, y + 21 * k); g.closePath(); g.fillStyle = '#7c4b27'; g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke(); }
  const cup = (x0, c, c2) => { const up = y - 22 * k, dn = y - 2 * k, side = () => { g.beginPath(); g.moveTo(x0 - 12 * k, up); g.quadraticCurveTo(x0 - 11.5 * k, dn - 3 * k, x0 - 8 * k, dn); g.quadraticCurveTo(x0, dn + 3 * k, x0 + 8 * k, dn); g.quadraticCurveTo(x0 + 11.5 * k, dn - 3 * k, x0 + 12 * k, up); g.closePath(); }; g.beginPath(); g.ellipse(x0 + 12 * k, y - 13.5 * k, 4.6 * k, 5.4 * k, 0, -1.5, 1.6); g.strokeStyle = INK; g.lineWidth = 2.6 * k + 3.6; g.stroke(); g.strokeStyle = c; g.lineWidth = 2.6 * k; g.stroke(); side(); g.fillStyle = c; g.fill(); g.save(); side(); g.clip(); g.fillStyle = c2; g.beginPath(); g.ellipse(x0, y - 14 * k, 13 * k, 2.6 * k, 0, 0, Math.PI); g.ellipse(x0, y - 9 * k, 13 * k, 2.6 * k, 0, Math.PI, 0, true); g.fill(); g.restore(); side(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke(); g.beginPath(); g.ellipse(x0, up, 12 * k, 2.9 * k, 0, 0, TAU); g.fillStyle = '#fff3dd'; g.fill(); g.stroke(); g.beginPath(); g.ellipse(x0, up + 0.5 * k, 9.4 * k, 1.8 * k, 0, 0, TAU); g.fillStyle = '#5b4a3e'; g.fill(); };
  const beans = x0 => { rr(g, x0 - 15 * k, y - 34 * k, 30 * k, 34 * k, 6 * k); g.fillStyle = '#d5e9ee'; g.fill(); g.save(); g.clip(); g.fillStyle = '#4a2a17'; g.fillRect(x0 - 16 * k, y - 25 * k, 32 * k, 30 * k); g.fillStyle = '#7a4a2a'; for (let i = 0; i < 17; i++) { g.beginPath(); g.ellipse(x0 + ((i * 37) % 29 - 14) * k, y - ((i * 23) % 24 + 1) * k, 3.4 * k, 2.3 * k, i, 0, TAU); g.fill(); } g.restore(); rr(g, x0 - 15 * k, y - 34 * k, 30 * k, 34 * k, 6 * k); g.strokeStyle = INK; g.lineWidth = 2.2; g.stroke(); boxy(g, x0 - 13 * k, y - 41 * k, 26 * k, 8 * k, 2, '#c5553d', 2.2); };
  const plant = x0 => { g.lineWidth = 2; for (const [q, l] of [[-1.15, 27], [-0.6, 33], [-0.05, 36], [0.5, 33], [1.1, 27]]) { g.save(); g.translate(x0, y - 17 * k); g.rotate(q); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-9 * k, -l * 0.6 * k, 0, -l * k); g.quadraticCurveTo(9 * k, -l * 0.6 * k, 0, 0); g.fillStyle = '#4fae62'; g.fill(); g.strokeStyle = INK; g.stroke(); g.beginPath(); g.moveTo(0, -3 * k); g.lineTo(0, -l * 0.8 * k); g.strokeStyle = '#2f7d45'; g.stroke(); g.restore(); } g.beginPath(); g.moveTo(x0 - 13 * k, y - 20 * k); g.lineTo(x0 + 13 * k, y - 20 * k); g.lineTo(x0 + 9 * k, y); g.lineTo(x0 - 9 * k, y); g.closePath(); g.fillStyle = '#e5ddc8'; g.fill(); g.strokeStyle = INK; g.lineWidth = 2.2; g.stroke(); };
  const things = [q => cup(q, '#e9b13f', '#c98a22'), beans, q => cup(q, '#e4684f', '#bb4731'), plant], n = Math.max(1, Math.min(4, Math.floor(w / (46 * k)))), list = n < 4 ? [things[1], things[3], things[0]].slice(0, n) : things; list.forEach((d, i) => d(a + w * (i + 0.5) / list.length));
}
/* a window on a snowy evening */
function pane(g, a, b, w, h) {
  boxy(g, a - 7, b - 7, w + 14, h + 14, 5, '#c98a4b', 2.6); g.save(); rr(g, a, b, w, h, 3); g.clip(); g.fillStyle = '#23365e'; g.fillRect(a, b, w, h); g.fillStyle = '#2d4677'; g.fillRect(a, b + h * 0.45, w, h); g.fillStyle = '#f6e7ae'; g.beginPath(); g.arc(a + w * 0.76, b + h * 0.24, Math.min(w, h) * 0.1, 0, TAU); g.fill();
  g.fillStyle = '#1c4a4c'; for (const [q, s] of [[0.1, 0.5], [0.3, 0.38], [0.92, 0.52], [0.72, 0.36]]) for (let i = 0; i < 3; i++) { const cx = a + w * q, y = b + h * 0.9 - h * s * 0.25 * i, z = h * s * (0.36 - 0.08 * i); g.beginPath(); g.moveTo(cx - z, y); g.lineTo(cx + z, y); g.lineTo(cx, y - h * s * 0.5); g.closePath(); g.fill(); }
  g.fillStyle = '#e8f1fa'; g.beginPath(); g.moveTo(a, b + h); g.lineTo(a, b + h * 0.86); g.quadraticCurveTo(a + w * 0.3, b + h * 0.74, a + w * 0.55, b + h * 0.86); g.quadraticCurveTo(a + w * 0.8, b + h * 0.94, a + w, b + h * 0.82); g.lineTo(a + w, b + h); g.fill();
  for (let i = 0; i < 26; i++) { g.beginPath(); g.arc(a + (i * 61 % 97) / 97 * w, b + (i * 43 % 89) / 89 * h * 0.84, 1.1 + i % 3 * 0.5, 0, TAU); g.fill(); } g.restore();
  g.strokeStyle = INK; g.lineWidth = 2.4; rr(g, a, b, w, h, 3); g.stroke(); for (const [z, c] of [[8, INK], [4, '#c98a4b']]) { g.strokeStyle = c; g.lineWidth = z; g.lineCap = 'butt'; g.beginPath(); g.moveTo(a + w / 2, b); g.lineTo(a + w / 2, b + h); g.moveTo(a, b + h / 2); g.lineTo(a + w, b + h / 2); g.stroke(); }
  boxy(g, a - 13, b + h + 5, w + 26, 9, 3, '#dda05f', 2.4);
}
function counter(g, W, H, cy) { /* painted from y = 0, which is the back edge of the top */
  const d = Math.max(12, (H - cy) * 0.26); g.fillStyle = '#d3985a'; g.fillRect(0, 0, W, d); g.strokeStyle = '#c08749'; g.lineWidth = 1.5; g.beginPath(); for (let i = 0; i < W / 76; i++) { const a = i * 76 + (i * 53) % 23, y = d * (0.25 + 0.5 * ((i * 7) % 5) / 5); g.moveTo(a, y); g.quadraticCurveTo(a + 13, y - 2, a + 24 + i % 3 * 6, y); } g.stroke(); g.fillStyle = '#8f5a31'; g.fillRect(0, d, W, H - cy);  g.strokeStyle = '#77482580'; g.lineWidth = 2; g.beginPath(); for (let a = 60; a < W; a += 92) { g.moveTo(a, d + 6); g.lineTo(a, H); } g.stroke(); g.strokeStyle = INK; g.lineWidth = 2.6; g.beginPath(); g.moveTo(0, 1.3); g.lineTo(W, 1.3); g.moveTo(0, d); g.lineTo(W, d); g.stroke();
}
function face(x, px, py, r, mood, u, t) {
  const show = smooth(u * 4), at = (a, b) => [px + a * r, py + b * r], cheeks = (c, a) => { x.fillStyle = c; x.globalAlpha = a * show; for (const k of [-1, 1]) { x.beginPath(); x.ellipse(...at(k * 0.6, 0.48), r * 0.19, r * 0.12, 0, 0, TAU); x.fill(); } x.globalAlpha = 1; }, ink = (c, w) => { x.strokeStyle = c; x.lineWidth = w; x.stroke(); };
  x.save(); x.lineJoin = x.lineCap = 'round';
  if (mood === 'win') { cheeks('#ff7f6e', 0.55); for (let i = 0; i < 5; i++) { const k = (t * 0.35 + i * 0.2) % 1, [a, b] = at((i % 2 ? 1 : -1) * (1.62 + 0.22 * Math.sin(i * 2.3)), 0.4 - k * 2.1), z = r * (0.13 + 0.05 * (i % 3)); x.globalAlpha = Math.sin(k * Math.PI) * show; x.beginPath(); x.moveTo(a, b + z); x.bezierCurveTo(a - z * 1.9, b - z * 0.3, a - z * 0.9, b - z * 1.5, a, b - z * 0.45); x.bezierCurveTo(a + z * 0.9, b - z * 1.5, a + z * 1.9, b - z * 0.3, a, b + z); x.fillStyle = '#ff6b81'; x.fill(); ink(INK, 1.8); } }
  if (mood === 'hot' || mood === 'warm') {
    const big = mood === 'hot';
    if (big) { /* the lower half of the face goes red */ x.save(); x.beginPath(); x.rect(px - 1.2 * r, py + 0.3 * r, 2.4 * r, r); x.clip(); x.beginPath(); x.moveTo(...at(-0.9, -0.3)); x.quadraticCurveTo(...at(-0.94, 0.44), ...at(-0.58, 0.75)); x.quadraticCurveTo(...at(-0.33, 0.98), ...at(0, 0.98)); x.quadraticCurveTo(...at(0.33, 0.98), ...at(0.58, 0.75)); x.quadraticCurveTo(...at(0.94, 0.44), ...at(0.9, -0.3)); x.closePath(); x.fillStyle = '#e8293a'; x.globalAlpha = 0.24 * show; x.fill(); x.restore(); }
    cheeks('#e8293a', big ? 0.75 : 0.55);
    if (big) {
      /* an open mouth with the tongue hanging out over the lower lip */
      const pant = 0.025 * Math.sin(t * 9) * show, lw = Math.max(1.2, r * 0.05), wide = 0.36, tall = mix(0.05, 0.19, show), low = mix(0.72, 0.98, show) + pant, T = 0.19 * smooth((show - 0.25) / 0.6); x.beginPath(); x.ellipse(...at(0, 0.62), wide * r, tall * r, 0, 0, TAU); x.fillStyle = '#5a1620'; x.fill(); ink(INK, lw);
      if (T > 0.06) { x.beginPath(); x.moveTo(...at(-T, 0.66)); x.lineTo(...at(-T, Math.max(0.66, low - T))); x.bezierCurveTo(...at(-T, low + 0.06), ...at(T, low + 0.06), ...at(T, Math.max(0.66, low - T))); x.lineTo(...at(T, 0.66)); x.quadraticCurveTo(...at(0, 0.56), ...at(-T, 0.66)); x.closePath(); x.fillStyle = '#ff7d8a'; x.fill(); ink(INK, lw); x.beginPath(); x.moveTo(...at(0, 0.7)); x.lineTo(...at(0, Math.max(0.7, low - 0.14))); ink('#d9566a', lw * 0.8); }
      /* puffs that start at his ears */
      for (const k of [-1, 1]) for (let i = 0; i < 3; i++) { const q = (t * 0.9 + i / 3) % 1, z = r * (0.08 + 0.15 * q), [a, b] = at(k * (1.2 + 0.52 * q), 0.08 - 0.42 * q); x.globalAlpha = (1 - q) * show; x.beginPath(); x.arc(a, b, z, 0, TAU); x.arc(a + k * z * 0.9, b - z * 0.3, z * 0.75, 0, TAU); x.fillStyle = '#fff'; x.fill(); } x.globalAlpha = 1;
    }
    /* a drop of sweat runs down beside his glasses */
    const q = (t * 0.6) % 1, [a, b] = at(0.84, 0.24 + q * 0.3), z = r * 0.085; x.globalAlpha = show * Math.min(1, 4 * (1 - q)); x.beginPath(); x.moveTo(a, b - z * 2); x.quadraticCurveTo(a + z * 1.5, b, a, b + z); x.quadraticCurveTo(a - z * 1.5, b, a, b - z * 2); x.fillStyle = '#7fd0ff'; x.fill(); ink(INK, 1.3);
  }
  if (mood === 'cold' || mood === 'cool') { cheeks('#58a9e0', 0.6); if (mood === 'cold') { x.globalAlpha = show; /* icicles hang from the tips of his hair */ for (let i = 0; i < 5; i++) { const [a, b] = at([-0.86, -0.42, 0.06, 0.52, 0.86][i], [-0.36, -0.46, -0.48, -0.48, -0.36][i]), l = r * [0.32, 0.27, 0.3, 0.25, 0.28][i]; x.beginPath(); x.moveTo(a - r * 0.08, b); x.lineTo(a + r * 0.08, b); x.lineTo(a, b + l); x.closePath(); x.fillStyle = '#cfeeff'; x.fill(); ink('#2c6f96', 1.4); }
    for (let i = 0; i < 6; i++) { const q = (t * 0.22 + i / 6) % 1, [a, b] = at((i % 2 ? 1 : -1) * (1.42 + 0.2 * (i % 3)), -1.1 + q * 2.2), z = r * 0.13; x.globalAlpha = Math.sin(q * Math.PI) * show; x.beginPath(); for (let k = 0; k < 3; k++) { const g = k * Math.PI / 3 + q * 2; x.moveTo(a - z * Math.cos(g), b - z * Math.sin(g)); x.lineTo(a + z * Math.cos(g), b + z * Math.sin(g)); } ink('#fff', Math.max(1.6, r * 0.05)); } } }
  x.restore();
}

/* ---- sounds of its own: the hum of a transformer (120 hertz and its multiples), a drip, a sip */
{ const K = Sfx.bank, note = (o, R, at, f0, f1, d, a) => { let w = 0; for (let i = Math.round(at * R), t = 0; i < o.length && t < 7 * d; i++, t += 1 / R) { w += TAU * (f1 + (f0 - f1) * Math.exp(-t / d)) / R; o[i] += a * Math.min(1, t / 0.002) * Math.exp(-t / d) * Math.sin(w); } };
  K.xhum = { s: 1, top: 0.11, loop: 1, hum: [[120, 1], [240, 0.6], [360, 0.28], [480, 0.16], [600, 0.08]], make() {} };
  K.drip = { s: 0.28, top: 0.2, soft: 0.6, make(o, R, k, n) { note(o, R, 0, 620, 1150, 0.03, 0.9); note(o, R, 0.045, 900, 1500, 0.018, 0.35); } };
  if (!K.sip) K.sip = { s: 0.85, top: 0.16, one: 1, make(o, R, k, n) { let a = 0, b = 0, c = 0, y = 0; for (let i = 0; i < o.length; i++) { const t = i / R, e = Math.sin(Math.PI * clamp(t / 0.7, 0, 1)) ** 0.7 * (0.65 + 0.35 * Math.sin(TAU * (23 + 9 * t) * t)), h = 1700 + 2300 * t, m = 1 - Math.exp(-TAU * h / R); a += m * (n() - a); c += m * (a - c); b += (1 - Math.exp(-TAU * 900 / R)) * (c - b); y = c - b; o[i] += y * e; } } }; }
Sfx.use('toggle', 'xhum', 'drip', 'sip', 'bang', 'puff');

/* ---- the clock of one try, in seconds. A good brew is sipped, the other ends are shorter */
const REACH = 0.45, BREW = 0.5, FULL = 2.7, SIP = 3.1, UP = 3.9, OVER = 4.75, POP = 1.7, LAST = { win: 5.7, weak: 3.7, cold: 4.1, hot: 3.6, boom: 2.9 };
const W0 = TAU / 1.5, TAUF = 0.32, SPAN = 3.6;
const J = { st: 'aim', t: 0, after: 0, D: null, n: 0, bad: 0, v: null, set: false, src: 'ac', j: null, quip: '' }, E = { clock: 0, t0: 0, phi: 0, e: 0, vs: 0, hist: [], runP: 0, runS: 0, blade: 0 };
let flow = 'I';
const volt = v => (v >= 99.95 ? f(v, 0) : v >= 9.995 ? f(v, 1) : f(v, 2)) + ' V', amp = v => (v >= 9.95 ? f(v, 1) : String(+v.toFixed(2)).replace(/^(\d)$/, '$1.0').replace(/^0\.(\d)$/, '0.$10')) + ' A';
const QUIP = { win: ['Ahh. Class may now begin.', 'Perfect. No quiz today.', 'That’s my kind of induction.'], weak: ['Is it brewing, or just thinking about it?', 'This is warm water with ambitions.'], cold: [''], hot: ['I said brew, not boil!', 'It smells like a campfire.'], boom: ['I only wanted one cup.', 'My coffee! Also, my eyebrows.'] };
const NOTE = {
  down: () => `Mr. Li’s coffee maker needs ${unit(J.D.Vs, 'V')}. The supply gives far more. Choose the secondary turns so that it brews.`,
  up: () => `This time the supply gives only ${unit(J.D.Vp, 'V')}, and the coffee maker needs ${unit(J.D.Vs, 'V')}. Choose the secondary turns.`,
  battery: () => `There are two supplies on the shelf: ${J.D.Vb === 18 ? 'an' : 'a'} ${unit(J.D.Vb, 'V')} battery and ${unit(J.D.Vp, 'V')} AC. Pick one, then choose the secondary turns.`,
  primary: () => 'Someone already wound the secondary coil and went home. Choose the primary turns.',
  current: () => `The voltage label fell off. When the coffee brews properly, the primary carries ${unit(amp(J.D.Ip).slice(0, -2), 'A')} and the coffee maker gets ${unit(amp(J.D.Is).slice(0, -2), 'A')}. Choose the secondary turns.`,
  line: () => 'The pole transformer outside feeds this machine straight from the power line. Choose the secondary turns.',
};
const S2 = (a, b) => `${a}<sub>${b}</sub>`, val = () => +$('ga').value, box = () => $('ty-ga');

/* ---- a round */
const seen = [];
function fresh() {
  const old = J.D; let k; if (J.n < B.SEQ.length) k = B.SEQ[J.n]; else do k = Game.pick(B.SEQ); while (old && k === old.kind);
  let D; for (let i = 0; i < 40; i++) { D = B.deal(k, Game.random); if (!seen.includes(D.ans)) break; } seen.push(D.ans); if (seen.length > 8) seen.shift(); J.n++; load(D);
}
function load(D) {
  J.D = D; J.bad = 0; J.src = D.kind === 'battery' ? 'dc' : 'ac'; J.j = null; const e = $('ga'); e.min = B.MIN; e.max = B.MAX; e.step = 5; e.value = B.MIN; e.style.setProperty('--p', '0%'); J.set = false; if (box()) box().value = '';
  set($('gal'), D.ask === 'Np' ? `Primary turns ${S2('N', 'p')}` : `Secondary turns ${S2('N', 's')}`); set($('gnote'), NOTE[D.kind]()); $('gout').innerHTML = '';
  $('gsrc').hidden = D.kind !== 'battery'; if (D.kind === 'battery') { $('gsrc').querySelectorAll('button').forEach(b => { b.textContent = b.dataset.v === 'dc' ? `${D.Vb} V battery` : `${D.Vp} V AC`; b.setAttribute('aria-pressed', b.dataset.v === J.src); }); }
  $('gsr').textContent = [D.line ? `The pole transformer is on a 27.6 kV line, with ${D.line.Np} primary turns and ${D.line.Ns} secondary turns.` : D.kind === 'battery' ? '' : `Primary voltage ${D.Vp} V AC.`, D.ask === 'Ns' ? `Primary turns ${D.Np}.` : `Secondary turns ${D.Ns}.`, D.kind === 'current' ? '' : `Voltage needed ${D.Vs} V.`].join(' ');
  E.hist = []; E.phi = E.vs = E.e = 0; ready();
}
function goal() { const D = J.D; return D.kind === 'current' ? `Give the coffee maker ${amp(D.Is)}` : `Give the coffee maker ${D.Vs} V`; }
function ready() { J.st = 'aim'; J.t = J.after = 0; J.j = null; $('ggo').textContent = 'Switch on'; $('gnew').hidden = false; $('ggo').disabled = $('gnew').disabled = false; Game.say(goal()); }
function go() {
  if (J.st === 'run') return; if (J.st === 'won') return fresh(); if (J.st === 'lost') { ready(); $('gout').innerHTML = ''; const b = box(); if (b && !matchMedia('(pointer:coarse)').matches) b.focus({ preventScroll: true }); return; }
  if (!J.set) { Game.say('Choose the turns first', 'miss'); return; }
  const n = val(); if (Math.abs(n - Math.round(n)) > 1e-9) { Game.say('A coil needs a whole number of turns', 'miss'); return; }
  J.v = n; J.j = B.judge(J.D, n, J.src); J.st = 'run'; J.t = reduce ? LAST[J.j.how] : 1e-3; J.after = 0; J.quip = QUIP[J.j.how][(J.n + J.bad) % QUIP[J.j.how].length]; E.t0 = E.clock; E.hist = []; $('ggo').disabled = $('gnew').disabled = true; $('gout').innerHTML = ''; Game.say('Brewing...'); Sfx.play('toggle');
}
function verdict() {
  const { D, j } = J, cur = D.kind === 'current', got = cur ? `The coffee maker gets ${amp(j.Is)}` : j.src === 'dc' ? '0 V' : volt(j.Vs), need = cur ? '' : ` It needs ${D.Vs} V.`; J.st = j.won ? 'won' : 'lost';
  Game.done(j.won); Game.say(got + ': ' + { win: 'a perfect brew!', weak: 'not quite enough.' + need, cold: (j.src === 'dc' ? 'nothing brews.' : 'cold drips.') + need, hot: 'too much!' + need, boom: 'boom!' + need }[j.how], j.won ? 'win' : 'miss');
  $('ggo').disabled = $('gnew').disabled = false; $('ggo').textContent = j.won ? 'Next round' : 'Try again'; $('gnew').hidden = j.won; if (j.won) return work(); J.bad++; hint();
}
function hint() {
  const { D, j } = J, n = J.v, flip = D.ask === 'Ns' ? D.Np * D.Np / D.ans : D.Ns * D.Ns / D.ans, near = (a, b) => Math.abs(a / b - 1) < 0.03; let t = '';
  if (j.src === 'dc') t = 'The battery’s current is steady, so the field in the core is steady too. Only a changing field induces a voltage in the secondary coil.';
  else if (Math.abs(j.q - 1) < 0.1) t = 'Very close. Check your rounding.';
  else if (near(n, flip)) t = 'Check your ratio: which coil has the higher voltage?';
  else if (D.line && near(n, D.Np * D.Vs / D.line.V)) t = 'The line’s voltage is stepped down once before it reaches this machine.';
  else if (J.bad > 1) t = D.kind === 'line' ? 'Take one transformer at a time. What voltage leaves the pole?' : D.kind === 'current' ? 'Where the voltage steps down, the current steps up.' : `Compare ${S2('V', 's')} with ${S2('V', 'p')}. Which coil needs more turns?`;
  $('gout').innerHTML = t ? `<p class="note">${t}</p>` : '';
}
function work() { /* after a good brew: his equation with this round's numbers */
  const { D } = J, eq = (a, b, c) => `<div class="eq">${a.map(q => `<span class="nb">${q}</span>`).join('')}<b class="nb">${c}</b></div>`, V = `${S2('V', 's')}/${S2('V', 'p')}`, N = `${S2('N', 's')}/${S2('N', 'p')}`, end = D.ans + ' turns', q = a => a.toLocaleString('en-CA').replace(/,/g, ' ');
  $('gout').innerHTML = D.kind === 'primary' ? eq([`${V} = ${N}`, `${S2('N', 'p')} = ${S2('N', 's')}(${S2('V', 'p')}/${S2('V', 's')}) = (${D.Ns})(${D.Vp}/${D.Vs})`], 0, `${S2('N', 'p')} = ${end}`)
    : D.kind === 'current' ? eq([`${N} = ${S2('I', 'p')}/${S2('I', 's')}`, `${S2('N', 's')} = ${S2('N', 'p')}(${S2('I', 'p')}/${S2('I', 's')}) = (${D.Np})(${amp(D.Ip).slice(0, -2)}/${amp(D.Is).slice(0, -2)})`], 0, `${S2('N', 's')} = ${end}`)
    : eq([...(D.line ? [`Pole: ${S2('V', 's')} = (${q(D.line.V)})(${D.line.Ns}/${D.line.Np}) = ${D.Vp} V`] : []), `${V} = ${N}`, `${S2('N', 's')} = ${S2('N', 'p')}(${S2('V', 's')}/${S2('V', 'p')}) = (${D.Np})(${D.Vs}/${D.Vp})`], 0, `${S2('N', 's')} = ${end}`);
}
const changed = () => { if (J.st === 'lost') { ready(); $('gout').innerHTML = ''; } else if (J.st === 'aim') Game.say(goal()); };
$('ggo').onclick = go; $('gnew').onclick = () => { if (J.st !== 'run') fresh(); }; $('ga').addEventListener('input', () => { if (J.st === 'run' || J.st === 'won') return; J.set = true; changed(); });
$('gsrc').querySelectorAll('button').forEach(b => { b.onclick = () => { if (J.st === 'run' || J.st === 'won') return; J.src = b.dataset.v; $('gsrc').querySelectorAll('button').forEach(q => q.setAttribute('aria-pressed', q === b)); changed(); }; });
seg($('gflow'), v => { flow = v; });

/* ---- what happens in the iron and the wires. phi is the field in the core, vs the voltage on the coffee maker as a share of what it needs */
function step(dt) {
  const j = J.j, on = !!j && J.st !== 'aim'; E.clock += dt; const u = E.clock - E.t0; let iP = 0, iS = 0;
  if (!on) { E.phi *= Math.exp(-dt * 9); if (Math.abs(E.phi) < 0.004) E.phi = 0; E.e = E.vs = 0; }
  else {
    const dead = j.how === 'boom' && J.t >= POP, top = 1.7 / Math.sqrt(Math.max(J.D.Is, J.D.Ip)), v = i => Math.min(3.2, top * Math.sqrt(i));
    if (j.src === 'dc') { const k = Math.exp(-u / TAUF), b = J.D.Vb * j.k / J.D.Vs; E.phi = 0.85 * (1 - k); E.e = k; E.vs = b * k; iP = 1.1 * (1 - k); iS = v(b * J.D.Is) * k; }
    else { E.phi = 0.85 * Math.sin(W0 * u); E.e = Math.cos(W0 * u); E.vs = j.q * E.e; iP = dead ? 0.15 * E.phi : v(j.Ip) * E.e; iS = dead ? 0 : v(j.Is) * E.e; }
  }
  if (dt || !E.hist.length) E.hist.push([E.clock, E.phi, E.vs]); while (E.hist.length > 1 && E.hist[1][0] < E.clock - SPAN) E.hist.shift();
  E.blade += ((on ? 1 : 0) - E.blade) * (1 - Math.exp(-(dt || 0.016) * 18)); return [iP, iS];
}

/* ---- where everything stands */
function plan(W, H, nar) {
  const strip = nar ? 34 : 38, cy = H * (nar ? 0.88 : 0.875), base = cy + (nar ? 7 : 12), s = nar ? 13 : H < 460 ? 14 : 16, /* room over his head, blown-up hair included, for a speech bubble of two lines */ lh = Math.min(H * (nar ? 0.96 : 1.05), (cy - strip - 3.5 * s - 20) / 0.609), /* and room beside him for his raised arms */ lx = W - lh * 0.232 - 3, ly = cy + lh * 0.45, mk = { X: lx - lh * 0.262, Y: base, w: lh * 0.17, h: lh * 0.29 }, left = mk.X - mk.w / 2;
  const row = Math.round(s * (nar ? 1.3 : 1.42)), D = J.D, rows = 3 + (D.line || D.kind === 'current' ? 1 : 0), p = nar ? 6 : 12;
  const M = nar ? { x: 6, y: strip + 5, w: W * 0.635, h: base - mk.h - 8 - strip - 5 - lh * 0.018 } : { x: 14, y: strip + 10, w: left - 26 - 14, h: base - strip - 10 }, ph = rows * row + (nar ? 7 : 14), P = { x: M.x + p, y: M.y + p, w: M.w - 2 * p, h: ph }, sh = nar ? 0 : clamp(H * 0.135, 52, 76);
  const V = { x: P.x, y: P.y + ph + (nar ? 5 : 9), w: P.w, h: 0 }; V.h = M.y + M.h - p - V.y - (nar ? 0 : sh + 9);
  const gap = nar ? 13 : 18, wire = nar ? [left - 9 - gap, left - 9] : [M.x + M.w - 18 - gap, M.x + M.w - 18];
  const T = nar ? { x: 6, y: M.y + M.h + 8, w: wire[0] - 20, h: cy - 12 - M.y - M.h - 8 } : { x: P.x, y: V.y + V.h + 9, w: wire[0] - 14 - P.x, h: sh };
  return { side: !nar || T.h < 66, W, H, nar, strip, cy, base, lh, lx, ly, mk, left, s, row, rows, p, M, P, V, T, wire };
}

/* ---- the machine: a cabinet with the numbers on top, a window on the transformer, and a screen */
function cabinet(g, L) {
  const { M, P, V, T, nar } = L; if (!nar) for (const a of [0.08, 0.86]) boxy(g, M.x + M.w * a, M.y + M.h - 7, M.w * 0.06, 9, 2, '#2a3142');
  boxy(g, M.x, M.y, M.w, M.h - (nar ? 0 : 4), nar ? 9 : 14, '#5d7f96', 2.6); for (const q of nar ? [P, V] : [P, V, T]) boxy(g, q.x, q.y, q.w, q.h, nar ? 5 : 8, '#0e1729', 2.2);
  if (nar) boxy(g, T.x, T.y, T.w, T.h, 6, '#0e1729', 2.2);
}
const boxy = (g, a, b, w, h, r, fill, lw = 2.4) => { rr(g, a, b, w, h, r); g.fillStyle = fill; g.fill(); g.strokeStyle = INK; g.lineWidth = lw; g.stroke(); };
/* the numbers: given in white, the one to choose in yellow */
function plate(x, L) {
  const { P, s, row, nar } = L, D = J.D, c0 = P.x + (nar ? 8 : 14), c1 = P.x + P.w * 0.52, pick = J.set || J.st !== 'aim', n = pick ? f(J.st === 'aim' ? val() : J.v, val() % 1 ? 1 : 0) : '?', o = { s, w: 700, vec: false }; let y = P.y + (nar ? 4 : 7) + row / 2;
  const put = (a, b, X, v, c = C.TX, w = 700) => { const k = sym(x, a, b, X, y, { ...o, c }); txt(x, ' = ' + v, X + k, y, { s, w, c }); return k + width(x, ' = ' + v, s, w); };
  if (D.line) { const k = txt(x, nar ? 'Pole: ' : 'Pole transformer: ', c0, y, { s, w: 800, c: '#9fdcff' }); let q = c0 + k; const it = nar || P.w < 400 ? [['27.6 kV, '], ['N', 'p', D.line.Np + ', '], ['N', 's', D.line.Ns + '']] : [['V', 'p', '27.6 kV,  '], ['N', 'p', D.line.Np + ',  '], ['N', 's', D.line.Ns + '']]; for (const [a, b, v] of it) q += v === undefined ? txt(x, a, q, y, { s, w: 700 }) : put(a, b, q, v); y += row; }
  txt(x, 'Primary coil', c0, y, { s, w: 800, c: PR }); txt(x, 'Secondary coil', c1, y, { s, w: 800, c: SE }); y += row;
  put('V', 'p', c0, D.line ? '?' : J.src === 'dc' ? D.Vb + ' V battery' : D.Vp + ' V' + (nar && D.kind !== 'battery' ? '' : ' AC')); put('V', 's', c1, D.kind === 'current' ? '?' : D.Vs + ' V' + (nar ? '' : ' needed')); y += row;
  put('N', 'p', c0, D.ask === 'Np' ? n : D.Np, D.ask === 'Np' ? YE : C.TX, D.ask === 'Np' ? 800 : 700); put('N', 's', c1, D.ask === 'Ns' ? n : D.Ns, D.ask === 'Ns' ? YE : C.TX, D.ask === 'Ns' ? 800 : 700); y += row;
  if (D.kind === 'current') { put('I', 'p', c0, amp(D.Ip)); put('I', 's', c1, amp(D.Is) + (nar ? '' : ' needed')); }
}
/* walk along pieces [points, drawn?, size], placing a charge every gap */
function march(x, pieces, off, gap, r, dir) {
  let s = ((off % gap) + gap) % gap; for (const [p, vis, small] of pieces) for (let i = 1; i < p.length; i++) { const dx = p[i][0] - p[i - 1][0], dy = p[i][1] - p[i - 1][1], l = Math.hypot(dx, dy); while (s < l) { if (vis) carrier(x, flow, p[i - 1][0] + dx * s / l, p[i - 1][1] + dy * s / l, 0, small || r); s += gap; } s -= l; }
}
const loops = n => Math.round(2 + 14 * Math.sqrt(n / B.MAX)); /* loops drawn: more turns, more loops, but far fewer than there are */
function coils(x, L, dt, iP, iS, hot) {
  const { V, nar, wire, mk, lh, base } = L, D = J.D, n = J.st === 'aim' ? val() : J.v, open = !J.set && J.st === 'aim', NP = D.ask === 'Np' ? (open ? 0 : n) : D.Np, NS = D.ask === 'Ns' ? (open ? 0 : n) : D.Ns;
  const half = V.h / 2 - (nar ? 7 : 11), hh = half / 1.18, T = hh * 0.36, hw = Math.min(hh * 1.3, V.w * 0.18), gx = V.x + V.w * (nar ? 0.45 : 0.49), gy = V.y + V.h / 2, yl = hh * 0.7, ow = T / 2 + (nar ? 2.5 : 3.5), lw = nar ? 4 : 5, sx = V.x + (nar ? 24 : 40), lead = nar ? 9 : 16;
  const at = (side, h, q) => [gx + side * (hw + q), gy + h], coil = (side, N) => { const k = N ? loops(N) : 0; if (!k) return null; const pitch = Math.min(2 * yl / k, nar ? 11 : 16), a = []; for (let i = 0; i < k; i++) { const h = (i - (k - 1) / 2) * pitch; a.push([at(side, h - pitch / 4, ow), at(side, h + pitch / 4, -ow)]); } return { a, last: at(side, (k - 1) / 2 * pitch + pitch * 0.75, ow), pitch, w: clamp(pitch * 0.52, 2.6, nar ? 5.5 : 7.5) }; };
  const Pc = coil(-1, NP), Sc = coil(1, NS), ghost = side => ({ a: [], t: at(side, -yl * 0.8, ow + 5), b: at(side, yl * 0.8, ow + 5) }), ends = (Q, side) => Q ? [Q.a[0][0], Q.last] : [ghost(side).t, ghost(side).b], [pt, pb] = ends(Pc, -1), [st, sb] = ends(Sc, 1);
  const yT = gy - hh * 0.8, yB = gy + hh * 0.8, jl = gx - hw - ow - lead, jr = gx + hw + ow + lead, h1 = base - lh * 0.056, h2 = base - lh * 0.014, x0 = mk.X - mk.w * 0.36, x1 = mk.X + mk.w * 0.36;
  const pTop = [[sx, gy], [sx, yT], [jl, yT], [jl, pt[1]], pt], pBot = [pb, [jl, pb[1]], [jl, yB], [sx, yB], [sx, gy]];
  const zig = []; for (let i = 0; i <= 9; i++) zig.push([mix(x0, x1, i / 9), h1 + (i === 0 || i === 9 ? 0 : (i % 2 ? -1 : 1) * lh * 0.0085)]);
  const out = [st, [jr, st[1]], [jr, yT], [wire[1], yT], [wire[1], h1], [x0, h1]], home = [[x1, h1], [x1, h2], [wire[0], h2], [wire[0], yB], [jr, yB], [jr, sb[1]], sb];
  /* the parts outside the cabinet are a cord; the maker's own wires are drawn by the maker */
  const path = (p, c) => { line(x, p, '#0a101d', lw + 3.6); line(x, p, c, lw); }; path(pTop, PR); path(pBot, PR); path(out.slice(0, -1).concat([[L.left + 1, h1]]), SE); path([[L.left + 1, h2], ...home.slice(2)], SE);
  /* the heater inside the base */
  { x.save(); const a = mk.X - mk.w * 0.44, w = mk.w * 0.88; rr(x, a, base - lh * 0.069, w, lh * 0.066, 4); x.fillStyle = '#1a2233'; x.fill(); x.strokeStyle = INK; x.lineWidth = 2; x.stroke(); path([[a, h1], [x0, h1]], SE); path([[x1, h1], [x1, h2], [a, h2]], SE); const col = rgb(blend([124, 134, 152], hot > 1.15 ? [255, 236, 170] : [255, 122, 48], clamp(hot, 0, 1))); line(x, zig, '#0a101d', lw + 3); line(x, zig, col, lw * 0.9); x.restore(); }
  const hid = (Q, c) => { if (Q) Q.a.forEach((p, i) => { const to = i + 1 < Q.a.length ? Q.a[i + 1][0] : Q.last; line(x, [p[1], to], '#0a101d', Q.w + 1.8); line(x, [p[1], to], c, Q.w * 0.8); }); }; hid(Pc, '#a5672a'); hid(Sc, '#1f8a5c');
  /* the core, tinted as the field grows, with field lines that show which way it points */
  const frame = (q, w, c) => { rr(x, gx - hw - q, gy - hh - q, 2 * (hw + q), 2 * (hh + q), hh * 0.2 + q); x.strokeStyle = c; x.lineWidth = w; x.stroke(); }, z = Math.abs(E.phi) / 0.85; frame(0, T, rgb(blend([92, 104, 128], [108, 90, 178], z))); frame(T / 2, 2, '#cfd8e6'); frame(-T / 2, 2, '#cfd8e6');
  for (let i = 0; i < 3; i++) { const al = clamp(z * 3 - i, 0, 1); if (al < 0.04) continue; const q = ([1, 0, 2][i] - 1) * T / 3.3, d = Math.sign(E.phi), k = nar ? 4.6 : 6; x.save(); x.globalAlpha = al; frame(q, 1.8, PUR); for (const [m, yy] of [[1, gy - hh - q], [-1, gy + hh + q]]) { const c = gx + m * d * (i === 0 ? 9 : -9); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(c + m * d * k, yy); x.lineTo(c - m * d * k * 0.6, yy - k * 0.72); x.lineTo(c - m * d * k * 0.6, yy + k * 0.72); x.closePath(); x.fill(); } x.restore(); }
  const word = !nar && 2 * (hw - ow) - 8 > width(x, 'changing', 13, 700) && 2 * hh - T > 52; sym(x, 'B', '', gx, gy - (word ? 8 : 0), { a: 'center', s: nar ? 15 : 19, c: PUR }); if (word) txt(x, J.st === 'aim' ? 'no field' : J.j.src === 'dc' ? E.e < 0.04 ? 'steady' : 'growing' : 'changing', gx, gy + 14, { a: 'center', s: 13, w: 700 });
  const front = (Q, c) => { if (Q) Q.a.forEach(p => { line(x, p, '#0a101d', Q.w + 2.2); line(x, p, c, Q.w); }); }; front(Pc, PR); front(Sc, SE);
  for (const [Q, side] of [[Pc, -1], [Sc, 1]]) if (!Q) { const w = 2 * ow + 7; x.save(); x.setLineDash([5, 4]); rr(x, gx + side * hw - w / 2, gy - yl, w, 2 * yl, 5); x.strokeStyle = YE; x.lineWidth = 2; x.stroke(); x.restore(); disc(x, gx + side * hw, gy, nar ? 10 : 13, '#0e1729', YE, 2); txt(x, '?', gx + side * hw, gy + 1, { a: 'center', s: nar ? 14 : 18, w: 800, c: YE }); }
  /* charges */
  const F = FLOW[flow], sp = nar ? 40 : 52, gap = nar ? 23 : 30, r = nar ? 4 : 5.3, small = Q => Math.min(r, Math.max(2.4, Q.pitch * 0.32)); E.runP += iP * sp * dt; E.runS += iS * sp * dt;
  const sw0 = mix(sx, jl, nar ? 0.24 : 0.32), sw1 = mix(sx, jl, nar ? 0.86 : 0.78), inside = Q => { const o = []; if (Q) Q.a.forEach((p, i) => o.push([p, 1, small(Q)], [[p[1], i + 1 < Q.a.length ? Q.a[i + 1][0] : Q.last], 0])); return o; };
  if (Pc) march(x, [[[[sx, gy], [sx, yT], [sw0 - 4, yT]], 1], [[[sw0 - 4, yT], [sw1 + r + 5, yT]], 0], [[[sw1 + r + 5, yT], [jl, yT], [jl, pt[1]], pt], 1], ...inside(Pc), [pBot, 1]], E.runP * F.dir, gap, r);
  if (Sc) { const cut = J.j && J.j.how === 'boom' && J.t >= POP, back = []; for (let i = Sc.a.length - 1; i >= 0; i--) back.push([[i + 1 < Sc.a.length ? Sc.a[i + 1][0] : Sc.last, Sc.a[i][1]], 0], [[Sc.a[i][1], Sc.a[i][0]], 1, small(Sc)]); march(x, [[out, 1], [zig, cut ? 0 : 1], [home, 1], ...back], E.runS * F.dir, gap, r); }
  /* the switch, then the supply */
  x.fillStyle = '#0e1729'; x.fillRect(sw0, yT - lw / 2 - 3, sw1 - sw0, lw + 6); const sl = sw1 - sw0, g = mix(-Math.min(0.62, Math.asin(clamp((yT - V.y - 5) / sl, 0, 1))), 0, E.blade), tip = [sw0 + sl * Math.cos(g), yT + sl * Math.sin(g)]; line(x, [[sw0, yT], tip], '#0a101d', lw + 4); line(x, [[sw0, yT], tip], '#e9eef6', lw); for (const q of [sw0, sw1]) disc(x, q, yT, nar ? 3.8 : 5, '#e9eef6', '#0a101d', 1.8);
  const R = nar ? 13 : 19; if (J.src === 'dc') { const b = nar ? 12 : 18; x.fillStyle = '#0e1729'; x.fillRect(sx - 8, gy - 9, 16, 18); line(x, [[sx - b, gy - 7], [sx + b, gy - 7]], '#fff', 3); line(x, [[sx - b * 0.55, gy + 6], [sx + b * 0.55, gy + 6]], '#fff', 6); txt(x, '+', sx + (nar ? 10 : 14), gy - (nar ? 17 : 20), { a: 'center', s: nar ? 14 : 17, w: 800, c: YE }); if (!nar && jl - sx > 88) txt(x, 'Battery', sx + 26, gy + 1, { s: 13, w: 700 }); }
  else { disc(x, sx, gy, R, '#0e1729', '#fff', 2.2); x.strokeStyle = YE; x.lineWidth = 2.4; x.beginPath(); for (let i = -12; i <= 12; i++) x.lineTo(sx + i / 12 * R * 0.62, gy - Math.sin(i / 12 * Math.PI) * R * 0.36); x.stroke(); if (!nar) txt(x, 'AC', sx + 26, gy + 1, { s: 13, w: 700 }); }
}
/* the screen: the field in the core, and the voltage on the coffee maker with the voltage it needs as dashed lines */
function screen(x, L) {
  const { T, nar, side } = L, s = nar ? 12.5 : 13.5, half = side ? T.w / 2 : T.h / 2, on = J.j && J.st !== 'aim', A = [{ i: 1, c: PUR, n: nar ? 'Field' : 'Field in the core', top: 1 }, { i: 2, c: SE, n: '', top: 2.35 }];
  A.forEach((q, k) => { const a = T.x + (side ? k * half : 0) + (nar ? 7 : 11), b = T.y + (side ? 0 : k * half), w = (side ? half : T.w) - (nar ? 14 : 22), h = side ? T.h : half, y = b + (nar ? 11 : 13), t0 = b + (nar ? 20 : 24), t1 = b + h - (nar ? 4 : 7), m = (t0 + t1) / 2, u = (t1 - t0) / 2;
    if (k) { const o = { s, w: 700, vec: false, c: SE }, z = sym(x, 'V', 's', a, y, o); let end = a + z; if (on) end += txt(x, ' = ' + (J.j.src === 'dc' ? E.e < 0.02 ? '0 V' : volt(E.vs * J.D.Vs) : volt(J.j.Vs)), a + z, y, { s, w: 700, c: SE }); { const q = nar || end + 12 + width(x, 'dashed: needed', 12.5, 600) > a + w ? 11.5 : 12.5; if (end + 9 + width(x, 'dashed: needed', q, 600) < a + w) txt(x, 'dashed: needed', a + w, y, { a: 'right', s: q, w: 600, c: DIM }); } for (const v of [1, -1]) line(x, [[a, m - v / q.top * u], [a + w, m - v / q.top * u]], '#e9eef6', 1.3, [5, 4]); } else txt(x, q.n, a, y, { s, w: 700, c: PUR });
    line(x, [[a, m], [a + w, m]], '#54627c', 1.2); x.save(); x.beginPath(); x.rect(a, t0 - 2, w + 3, t1 - t0 + 4); x.clip(); line(x, E.hist.map(h => [a + w - (E.clock - h[0]) / SPAN * w, m - clamp(h[q.i] / q.top, -1.2, 1.2) * u]), q.c, nar ? 2 : 2.4); x.restore(); const z = E.hist[E.hist.length - 1]; if (on) disc(x, a + w, m - clamp(z[q.i] / q.top, -1, 1) * u, nar ? 3 : 3.8, q.c, '#fff', 1.3); });
}

/* ---- the coffee maker. broken: 0 whole, 1 after the pop */
function maker(x, L, o) {
  const { mk, lh, s, nar } = L, X = mk.X, Y = mk.Y, w = mk.w, h = mk.h, a = X - w / 2, u = lh, RED = '#c4503f', lw = nar ? 2 : 2.5; x.lineJoin = 'round';
  boxy(x, a, Y - h, w, h, u * 0.018, RED, lw); x.fillStyle = '#a9412f'; x.fillRect(a + lw / 2, Y - u * 0.074, w - lw, u * 0.004);
  boxy(x, a + w * 0.09, Y - u * 0.197, w * 0.82, u * 0.125, 3, '#2b3345', lw * 0.8);
  x.beginPath(); x.moveTo(X - w * 0.13, Y - u * 0.197); x.lineTo(X + w * 0.13, Y - u * 0.197); x.lineTo(X + w * 0.07, Y - u * 0.18); x.lineTo(X - w * 0.07, Y - u * 0.18); x.closePath(); x.fillStyle = '#8391a8'; x.fill(); x.strokeStyle = INK; x.lineWidth = lw * 0.8; x.stroke();
  if (!o.broken) { boxy(x, a + w * 0.1, Y - h - u * 0.017, w * 0.8, u * 0.02, 3, '#f3ead6', lw * 0.9); }
  else { const q = [[0.12, 0], [0.2, 0.03], [0.3, 0.012], [0.4, 0.042], [0.52, 0.016], [0.62, 0.045], [0.74, 0.014], [0.82, 0.03], [0.9, 0]]; x.beginPath(); q.forEach(([p, d], i) => i ? x.lineTo(a + w * p, Y - h + u * d) : x.moveTo(a + w * p, Y - h - lw)); x.lineTo(a + w * 0.9, Y - h - lw); x.closePath(); x.fillStyle = '#1a1f2b'; x.fill(); x.strokeStyle = INK; x.lineWidth = lw; x.beginPath(); q.forEach(([p, d], i) => i ? x.lineTo(a + w * p, Y - h + u * d) : x.moveTo(a + w * p, Y - h + u * d)); x.stroke();
    x.beginPath(); for (let i = 0; i <= 40; i++) { const k = i / 40; x.lineTo(X - w * 0.24 + Math.sin(k * 5 * TAU) * w * 0.07 - w * 0.12 * k, Y - h + u * 0.03 - k * u * 0.075); } x.strokeStyle = INK; x.lineWidth = lw * 1.5; x.stroke(); x.strokeStyle = '#cfd8e6'; x.lineWidth = lw * 0.7; x.stroke();
    x.save(); rr(x, a, Y - h, w, h, u * 0.018); x.clip(); x.fillStyle = 'rgba(28,24,28,.55)'; for (const [p, q, r] of [[0.15, 0.03, 0.03], [0.5, 0.035, 0.036], [0.85, 0.04, 0.032], [0.08, 0.12, 0.02], [0.95, 0.15, 0.022]]) { x.beginPath(); x.arc(a + w * p, Y - h + u * q, u * r, 0, TAU); x.fill(); } x.restore(); }
  /* its label */
  const D = J.D, t = D.kind === 'current' ? amp(D.Is) : D.Vs + ' V', fs = nar ? 13 : Math.min(18, s + 2), pw = Math.min(w * 0.86, width(x, t, fs, 800) + (nar ? 8 : 18)), py = Y - u * 0.243 + (o.broken ? u * 0.006 : 0); x.save(); x.translate(X, py); if (o.broken) x.rotate(0.16); boxy(x, -pw / 2, -fs * 0.72, pw, fs * 1.44, 4, '#f3ead6', lw * 0.8); txt(x, t, 0, 1, { a: 'center', s: fs, w: 800, c: INK }); x.restore();
}
/* flat puffs of smoke rising from (px, py). k: how much, from 0 to 1 */
function smoke(x, px, py, z, k, t, dark) {
  if (k < 0.02) return; x.save(); for (let i = 0; i < 6; i++) { const u = (t * 0.45 + i / 6) % 1, a = px + Math.sin(i * 2.4) * z * 0.5 + Math.sin(t * 1.3 + i) * z * 0.25 * u, r = z * (0.2 + 0.42 * u); x.globalAlpha = k * Math.sin(Math.min(1, u * 3) * Math.PI / 2) * (1 - u) * 0.9; x.beginPath(); x.arc(a, py - u * z * 2.6, r, 0, TAU); x.arc(a + r * 0.8, py - u * z * 2.6 + r * 0.25, r * 0.7, 0, TAU); x.fillStyle = dark ? '#5a616f' : '#c4ccd8'; x.fill(); } x.restore();
}
function burst(x, px, py, r, k) { /* one flat star that opens and is gone */ if (k <= 0 || k >= 1) return; const z = r * (0.45 + 0.75 * smooth(k * 2)); x.save(); x.globalAlpha = k < 0.55 ? 1 : (1 - k) / 0.45; for (const [q, c] of [[1, '#ff9f43'], [0.66, '#ffe04a']]) { x.beginPath(); for (let i = 0; i < 24; i++) { const a = i / 24 * TAU + 0.13, d = z * q * (i % 2 ? 0.58 : 1 + 0.12 * Math.sin(i * 5)); x.lineTo(px + d * Math.cos(a), py + d * Math.sin(a)); } x.closePath(); x.fillStyle = c; x.fill(); if (q === 1) { x.strokeStyle = INK; x.lineWidth = 2.6; x.lineJoin = 'round'; x.stroke(); } } x.restore(); }
function bits(x, L, t) { /* the lid, a knob and drops of coffee fly off and fall behind the counter */
  if (t <= 0) return; const { mk, lh, cy } = L, u = lh, v0 = u * 1.5, g = u * 2.6; x.save(); x.beginPath(); x.rect(0, 0, L.W, cy); x.clip();
  [[-0.05, 0.86, 'lid', 7], [0.12, 0.98, 'knob', 9], [-0.12, 0.8, 'drop', 0], [0.2, 0.7, 'drop', 0], [-0.16, 0.62, 'drop', 0], [0.05, 0.94, 'drop', 0], [-0.2, 0.5, 'drop', 0]].forEach(([vx, k, n, w]) => { const a = mk.X + vx * u * t, b = mk.Y - mk.h - v0 * k * t + g * t * t / 2; x.save(); x.translate(a, b); x.rotate(w * t * Math.sign(vx)); if (n === 'lid') boxy(x, -mk.w * 0.4, -u * 0.01, mk.w * 0.8, u * 0.02, 3, '#f3ead6', 2.2); else if (n === 'knob') disc(x, 0, 0, u * 0.014, '#8391a8', INK, 2); else disc(x, 0, 0, u * 0.009, '#5a3220', INK, 1.6); x.restore(); }); x.restore();
}

/* ---- Mr. Li at the counter. near and far are his hands on the picture; mug() is drawn between his body and his near arm */
function li(x, L, o) {
  const { lh, ly, cy } = L, X = L.lx + (o.dx || 0), turn = o.turn, e = Math.min(1.8, Math.max(1.1, lh * 0.016)), hr = lh * 0.086, size = lh * 0.555, sl = o.sleep || 0, Y = ly + 0.18 * lh * sl, P1 = ([a, b]) => [X - a * lh, Y - b * lh];
  const pick = p => [(X - p[0]) / lh, (Y - p[1]) / lh], arm = (p, s0, l1, l2, way) => { const h = pick(p); return [[s0, 0.722], elbow([s0, 0.722], h, l1, l2, way), h]; }, held = o.mug ? 1 : 0, N = o.arms ? o.arms.near : arm(o.near, mix(-0.004, -0.092, turn), mix(0.142, held ? 0.112 : 0.134, turn), mix(0.16, held ? 0.086 : 0.134, turn), 1), Fa = o.arms ? o.arms.far : arm(o.far, mix(-0.004, 0.092, turn), mix(0.142, 0.134, turn), mix(0.152, 0.134, turn), mix(1, -1, turn));
  if (sl) { const a = [[X - 0.135 * lh, cy + 0.004 * lh], [X + 0.135 * lh, cy + 0.012 * lh]]; N[1] = N[1].map((v, i) => mix(v, i ? (Y - a[1][1]) / lh : (X - a[1][0]) / lh, sl)); Fa[1] = Fa[1].map((v, i) => mix(v, i ? (Y - a[0][1]) / lh : (X - a[0][0]) / lh, sl)); }
  const end = A => { const [, a, b] = A, d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, q = Math.max(0.3, 1 - 0.037 / d); return P1([mix(a[0], b[0], q), mix(a[1], b[1], q)]); }, /* lie: how far the hand lies along the counter, to the left, or to the right for to = 1 */ point = ([, a, b], lie, to = -1) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return Math.atan2(-(b[1] - a[1]) / d * (1 - Math.abs(lie)), -(b[0] - a[0]) / d * (1 - Math.abs(lie)) + to * lie); }, farCol = rgb(blend([52, 59, 73], [74, 82, 98], turn)), flat = sl || o.arms ? 0 : 1, front = turn > 0.6;
  /* facing us, a sleeve and his body are one piece of knit: no line where they meet at the shoulder */
  const join = A => { if (!front) return; const p = P1(A[0]); x.save(); trunk(x, X, Y, lh, turn); x.clip(); x.fillStyle = People.LI.top; x.beginPath(); x.arc(...p, lh * 0.036 + e, 0, TAU); x.fill(); x.restore(); };
  const open = o.arms ? -(o.arms.open || 0) : 0, drawFar = () => { hand(x, o.arms ? P1(Fa[2]) : o.far, size, o.arms ? o.arms.way[1] : point(Fa, flat * mix(0.7, 0.2, turn)), o.arms ? 1 : -1, open, end(Fa), e); sleeve(x, P1(Fa[0]), P1(Fa[1]), end(Fa), lh, farCol, e); join(Fa); }, drawNear = () => { const c = end(N); hand(x, o.arms ? P1(N[2]) : o.near, size, o.arms ? o.arms.way[0] : point(N, flat * (held ? 0.5 : mix(mix(0.7, -0.2, turn), 0.5, o.hold || 0))), o.arms ? -1 : 1, open || o.hold || 0, c, e); sleeve(x, P1(N[0]), P1(N[1]), c, lh, People.LI.top, e); join(N); };
  if (!front) drawFar(); x.save(); x.beginPath(); x.rect(0, 0, L.W, cy); x.clip(); torso(x, X, Y, lh, turn, e, sl); x.restore(); if (front) drawFar(); if (sl) drawNear();
  let hx = X - lh * mix(0.012, 0, turn), hy = Y - 0.878 * lh; if (sl) { hx = mix(hx, X + 0.012 * lh, sl); hy = mix(hy, cy - 0.105 * lh + 0.003 * lh * Math.sin(E.clock * 2), sl); }
  x.save(); if (sl) { x.translate(hx, hy); x.rotate(1.35 * sl); x.translate(-hx, -hy); }
  if (o.air) People.head(x, hx, hy, hr, 0, { li: true, mood: 'wow', air: true }); else if (o.wow && turn < 0.02) People.head(x, hx, hy, hr, -1, { li: true, mood: 'wow' }); else if ((turn > 0 && turn < 1) || (o.smile > 0 && o.smile < 1)) turnHead(x, hx, hy, hr, turn, o.smile); else People.head(x, hx, hy, hr, turn ? 0 : -1, { li: true, mood: o.smile ? 'smile' : 'flat' });
  if (o.shut > 0 && turn > 0.98) for (const k of [-0.74, 0.14]) { x.fillStyle = '#f7fafe'; x.fillRect(hx + (k + 0.08) * hr, hy - 0.08 * hr, 0.44 * hr, 0.26 * hr); x.beginPath(); x.moveTo(hx + (k + 0.14) * hr, hy + 0.06 * hr); x.quadraticCurveTo(hx + (k + 0.3) * hr, hy + 0.17 * hr, hx + (k + 0.46) * hr, hy + 0.06 * hr); x.strokeStyle = People.INK; x.lineWidth = Math.max(1.2, hr * 0.07); x.lineCap = 'round'; x.stroke(); }
  if (o.air) soot(x, hx, hy, hr); x.restore();
  if (o.mug) o.mug(); if (!sl) drawNear(); return [hx, hy, hr];
}
/* the fright: both arms swing out from the shoulder and the open hands come up beside his head. Every length stays the same on the way. q: 0 at his sides, 1 up */
const startled = q => { const side = k => { const s = [k * 0.094, 0.722], a = mix(0.24, 0.48, q), b = mix(-0.12, 2.95, q), m = [s[0] + k * 0.14 * Math.sin(a), s[1] - 0.14 * Math.cos(a)], h = [m[0] + k * 0.142 * Math.sin(b), m[1] - 0.142 * Math.cos(b)]; return [s, m, h]; }, way = k => { const b = mix(-0.12, 2.86, q); return Math.atan2(Math.cos(b), -k * Math.sin(b)); }; return { near: side(-1), far: side(1), way: [way(-1), way(1)], open: q }; };
/* soot on everything but the glasses */
function soot(x, px, py, r) {
  x.save(); x.beginPath(); TURN.face.forEach(([c, s, , b], i) => { const p = [px + c * b * r * 0.97, py + s * b * r * 0.97]; i ? x.lineTo(...p) : x.moveTo(...p); }); x.closePath(); for (const k of [-0.8, 0.08]) x.rect(px + k * r, py - 0.22 * r, 0.72 * r, 0.54 * r); x.clip('evenodd'); x.fillStyle = 'rgba(52,44,46,.5)'; for (const [a, b, q] of [[-0.55, 0.5, 0.36], [0.5, 0.46, 0.4], [0.1, -0.35, 0.42], [-0.6, -0.3, 0.3], [0.05, 0.86, 0.24]]) { x.beginPath(); x.arc(px + a * r, py + b * r, q * r, 0, TAU); x.fill(); } x.restore();
}
function zzz(x, px, py, r, t, k) { for (let i = 0; i < 3; i++) { const u = (t * 0.32 + i / 3) % 1, s = r * (0.42 + 0.42 * u); x.save(); x.globalAlpha = k * Math.sin(u * Math.PI); Game.label(x, 'Z', px - r * (0.35 + 0.9 * u) + Math.sin(u * 7) * r * 0.16, py - r * (1.65 + 1.7 * u), { s, c: '#fff' }); x.restore(); } }
/* a utility pole outside the window: the line on top, the transformer can below it */
function pole(g, a, b, w, h) { const px = a + w * 0.3, y = b + h * 0.2; g.save(); rr(g, a, b, w, h, 3); g.clip(); g.fillStyle = '#6b4a31'; g.fillRect(px - w * 0.035, b + h * 0.08, w * 0.07, h); g.strokeStyle = INK; g.lineWidth = 1.8; g.strokeRect(px - w * 0.035, b + h * 0.08, w * 0.07, h); g.fillRect(px - w * 0.24, y - 2.5, w * 0.48, 5); g.strokeRect(px - w * 0.24, y - 2.5, w * 0.48, 5); g.strokeStyle = '#dfe7f2'; g.lineWidth = 1.4; for (const q of [-0.2, 0.2]) { g.beginPath(); g.moveTo(px + w * q - w, y - h * 0.12); g.quadraticCurveTo(px + w * q * 0.4, y + 1, px + w * q, y - 5); g.quadraticCurveTo(px + w * q + w * 0.4, y + h * 0.06, a + w * 1.05, y - h * (0.1 + q * 0.2)); g.stroke(); } boxy(g, px + w * 0.05, y + h * 0.13, w * 0.2, h * 0.27, 4, '#aeb9ca', 2); g.fillStyle = '#7f8ca2'; g.fillRect(px + w * 0.07, y + h * 0.2, w * 0.16, 2.5); g.restore(); }

/* ---- one frame */
function draw(dt, clock) {
  const { x, W, H, nar } = fit($('view'), 0.65, 0.95, 560), D = J.D, L = plan(W, H, nar), { cy, base, lh, lx, ly, mk, strip } = L, clk = reduce ? 0.4 : clock;
  if (J.st === 'run') { const end = LAST[J.j.how]; J.t = Math.min(end, J.t + dt); if (J.t >= end) verdict(); else if (J.j.how === 'boom' && J.t >= POP) Game.say('Boom!', 'miss'); } if (J.st === 'won' || J.st === 'lost') J.after += dt;
  { const b = box(); if (b) { if (!b.brew) { b.brew = true; b.addEventListener('input', () => { if (J.st !== 'run' && J.st !== 'won') { J.set = !!b.value.trim(); changed(); } }); } if (!J.set && J.st === 'aim' && b.value && document.activeElement !== b) b.value = ''; } }
  const [iP, iS] = step(dt), t = J.t, j = J.j, how = j && J.st !== 'aim' ? j.how : '', over = J.st === 'won' || J.st === 'lost', dead = how === 'boom' && t >= POP, warm = j && how ? smooth(t / 0.7) : 0, hot = !how ? 0 : dead ? 0 : j.src === 'dc' ? 0.5 * Math.exp(-t / TAUF) : warm * (j.q > 1.02 ? 1.3 : Math.max(0, j.q) ** 1.5);
  /* kitchen */
  const kind = D.line ? 1 : 0, wx = nar ? W * 0.7 : L.M.x + L.M.w + 26, ww = nar ? W * 0.27 : lx - lh * 0.115 - wx - 14, wy = strip + (nar ? 20 : H * 0.2), wh = nar ? H * 0.17 : Math.min(H * 0.21, base - mk.h - 34 - wy);
  Game.put(x, Game.sheet(x, 'bw' + nar, kind, W, H, g => { wall(g, W, H, cy, { nar }); if (ww > 44) { pane(g, wx, wy, ww, wh); if (kind) pole(g, wx, wy, ww, wh); } }), 0, 0);
  Game.put(x, Game.sheet(x, 'bc' + nar, '1', W, H - cy + 2, g => counter(g, W, H, cy)), 0, cy);
  Game.put(x, Game.sheet(x, 'bm' + nar, [D.kind === 'current' || !!D.line, L.M.w.toFixed(1)].join(), W, H, g => cabinet(g, L)), 0, 0);
  plate(x, L);

  /* the coffee maker shakes when the voltage is too high */
  const rat = reduce || !how || dead || over && how !== 'hot' ? 0 : how === 'boom' ? smooth(t / POP) : how === 'hot' ? 0.6 * smooth(t - 0.6) : 0, sx = rat * lh * 0.006 * Math.sin(clock * 61), sy = rat * lh * 0.004 * Math.sin(clock * 47 + 1);
  const w = lh * 0.085, tray = base - lh * 0.074, spout = tray - lh * 0.106, m = { kind: 'mug', side: 1, x: mk.X - 0.012 * lh, y: tray, w, m: 0, col: COF, air: true };
  const fill = !how ? 0 : how === 'win' ? 330 * smooth((t - BREW) / (FULL - BREW)) : how === 'weak' ? 110 * clamp((t - BREW) / 3, 0, 1) : how === 'cold' ? (j.src === 'dc' ? 6 : 16) * clamp((t - 1) / 2, 0, 1) : how === 'hot' ? 420 * clamp((t - 0.35) / 2, 0, 1) : t < POP ? 200 * clamp((t - 0.3) / 1.4, 0, 1) : 40; m.m = fill; if (how === 'weak') m.col = [138, 96, 62];
  const flowing = how === 'win' ? [BREW, FULL] : how === 'hot' ? [0.35, LAST.hot] : how === 'boom' ? [0.3, POP] : null; if (flowing && t > flowing[0] && t < flowing[1] + 0.12) m.flow = [mk.X - 0.012 * lh, spout, mk.X - 0.012 * lh, clamp((t - flowing[0]) / 0.14, 0, 1), clamp((t - flowing[1]) / 0.12, 0, 1), m.col];

  /* what Mr. Li does */
  const idle = { near: [lx - 0.058 * lh, cy - lh * 0.012], far: [lx - 0.105 * lh, cy - lh * 0.018] }, o = { ...idle, turn: 0, smile: 1 }; let raise = 0, down = 0, tip = 0;
  if (how === 'win') {
    raise = smooth((t - SIP) / (UP - SIP)); down = smooth((t - OVER) / (LAST.win - 0.1 - OVER)); tip = Math.sin(Math.PI * clamp((t - UP) / (OVER - UP), 0, 1)) ** 2; o.turn = smooth((t - OVER - 0.1) / (LAST.win - 0.1 - OVER)); o.smile = over ? smooth(J.after * 5 + (reduce ? 1 : 0)) : 1 - smooth((t - UP + 0.3) / 0.2);
    const k = smooth((t - SIP + REACH) / REACH), g = 0.52 * tip, S0 = SHAPE.mug, by = p => spin([p], g)[0], lip = by([S0.R + WALL * 0.6, -S0.H - FOOT]), lips = [lx - (0.086 + 0.03 * (1 - tip)) * lh, ly - 0.822 * lh], chest = [lx + 0.05 * lh - GRIP[0] * w, ly - 0.63 * lh + (GRIP[1] + FOOT) * w];
    m.x = mix(mix(m.x, lips[0] - lip[0] * w, raise), chest[0], down); m.y = mix(mix(m.y, lips[1] - lip[1] * w, raise), chest[1], down); m.turn = g; m.m *= 1 - 0.15 * smooth((t - UP) / (OVER - UP)); { const c = Math.cos(g), z = Math.sin(g), f0 = FOOT * w; m.x += f0 * z; m.y += f0 * (1 - c); }
    const h = by([GRIP[0], -GRIP[1]]), at = [m.x + h[0] * w, m.y - FOOT * w + h[1] * w]; o.near = [mix(o.near[0], at[0] + lh * (0.012 * Math.cos(g) - 0.01 * Math.sin(g)), k), mix(o.near[1], at[1] + lh * (0.012 * Math.sin(g) + 0.01 * Math.cos(g)), k)]; o.hold = k; o.raise = raise * (1 - down);
  } else if (how === 'cold') { o.smile = 1 - smooth((t - 0.6) / 0.3); o.turn = smooth((t - 1) / 0.6); o.sleep = smooth((t - 2) / 1.3); o.shut = t > 1.9 ? 1 : 0; const q = o.turn; o.near = [mix(mix(idle.near[0], lx + 0.1 * lh, q), lx - 0.03 * lh, o.sleep), mix(idle.near[1], cy + 0.012 * lh, o.sleep)]; o.far = [mix(mix(idle.far[0], lx - 0.1 * lh, q), lx + 0.02 * lh, o.sleep), mix(idle.far[1], cy + 0.016 * lh, o.sleep)]; }
  else if (how === 'weak' || how === 'hot') { o.smile = 1 - smooth((t - 0.8) / 0.3); o.turn = smooth((t - 2.5) / 0.6); const q = o.turn; o.near = [mix(idle.near[0], lx + 0.116 * lh, q), idle.near[1]]; o.far = [mix(idle.far[0], lx - 0.116 * lh, q), idle.far[1]]; if (how === 'hot' && t > 1 && !o.turn) o.wow = true; }
  else if (how === 'boom') { o.smile = 1 - smooth((t - 0.5) / 0.2); o.wow = t > 0.9; const q = smooth((t - POP) / 0.1), sh = dead && !reduce ? Math.sin(clock * 40) * 0.004 * lh * Math.max(0, 1 - (t - POP) / 1.2 - J.after) : 0; o.turn = q > 0.05 ? 1 : 0; o.dx = sh; o.air = q > 0.5; if (o.turn) o.arms = startled(q); }

  /* the maker and the mug, then the wires, which run through its base */
  const own = how === 'win' && t > SIP, T = how === 'hot' ? 95 : how === 'win' ? 78 : 0, mug = () => { if (T && fill > 60) steam(x, m.x - w * 0.12 * down, m.y - w * 1.09, w, T, clk); vessel(x, m, clk); };
  x.save(); x.translate(sx, sy); maker(x, L, { broken: dead }); if (!own) {
    if (how === 'cold' || how === 'weak') for (const at of drips(how, j)) { const u = (t - at) / 0.2; if (u > 0 && u < 1) disc(x, m.x, mix(spout, tray - w * 0.2, u * u), lh * 0.0075, rgb(m.col), INK, 1.4); }
    if (dead) { x.save(); x.translate(m.x, m.y); x.rotate(-0.12); x.translate(-m.x, -m.y); vessel(x, m, clk); x.restore(); } else mug();
  } x.restore();
  coils(x, L, dt, iP, iS, hot); screen(x, L);
  if (how === 'hot') smoke(x, mk.X, base - mk.h - 4, lh * 0.05, smooth((t - 1.2) / 1), clk); if (how === 'boom') smoke(x, mk.X, base - mk.h - 2, lh * (dead ? 0.075 : 0.05), dead ? 1 : smooth((t - 0.5) / 0.8), clk, true);
  const head = li(x, L, { ...o, mug: own ? mug : null }); if (how === 'win' && over) face(x, ...head, 'win', J.after, clk); if (how === 'hot' && over) face(x, ...head, 'warm', J.after, clk);
  if (how === 'cold' && t > 2.8) zzz(x, head[0], head[1], head[2], clk, smooth((t - 2.8) / 0.6)); if (how === 'boom') { bits(x, L, t - POP + J.after); burst(x, mk.X, base - mk.h * 0.9, lh * 0.2, (t - POP) / 0.42); if (dead) smoke(x, head[0], head[1] - head[2] * 1.5, lh * 0.03, 0.8, clk); }

  /* sounds, each with the thing it belongs to */
  if (J.st === 'run') { Sfx.hold('xhum', j.src === 'dc' ? 0 : how === 'boom' ? dead ? 0.35 : 0.6 + 0.4 * smooth(t / POP) : 0.55); if (how === 'boom') { Sfx.soon('pop', 'bang', POP - t, { k: 1 }); Sfx.soon('puff', 'puff', POP + 0.12 - t, { k: 0.7 }); } if (how === 'win') Sfx.soon('sip', 'sip', UP + 0.12 - t);
    const q = how === 'win' || how === 'hot' || how === 'boom' ? pours(flowing) : drips(how, j); q.forEach((at, i) => Sfx.soon('d' + i, 'drip', at + 0.2 - t, { k: how === 'cold' ? 1 : 0.4, rate: 0.85 + 0.09 * (i * 3 % 5) })); }
  if (over && J.quip) { const s = nar ? 13.5 : L.s; J.bubble = bubble(x, J.quip, W - (nar ? 7 : 10), strip + (nar ? 7 : 8), nar ? W * 0.3 : Math.min(200, W - 20 - L.M.x - L.M.w - s * 1.7), [head[0] - head[2] * 0.2, head[1] - head[2] * (how === 'boom' ? 2.05 : 1.45)], s, smooth(J.after * 5 + (reduce ? 1 : 0))); }
  txt(x, '', 0, 0); Game.banner(x, W, nar, strip); if (!over) J.bubble = null; J.L = L; J.head = head; J.pose = o;
}
const drips = (how, j) => how === 'cold' ? j.src === 'dc' ? [0.9] : [0.9, 1.9, 3.1] : [0.6, 1, 1.4, 1.8, 2.2, 2.6, 3, 3.4], pours = q => q ? Array.from({ length: Math.floor((q[1] - q[0]) / 0.17) }, (_, i) => q[0] + i * 0.17) : [];
/* his speech bubble, over his head, with its tail below */
function bubble(x, t, right, py, wmax, to, s, k) {
  const q = t.split(' '), rows = ['']; for (const v of q) { const n = (rows[rows.length - 1] + ' ' + v).trim(); if (width(x, n, s, 700) > wmax && rows[rows.length - 1]) rows.push(v); else rows[rows.length - 1] = n; } if (rows.length > 1 && !rows[rows.length - 1].includes(' ')) { const p = rows[rows.length - 2].split(' '); if (p.length > 2) { rows[rows.length - 1] = p.pop() + ' ' + rows[rows.length - 1]; rows[rows.length - 2] = p.join(' '); } }
  const w = Math.max(...rows.map(r => width(x, r, s, 700))) + s * 1.7, h = rows.length * s * 1.28 + s * 0.95, cx = right - w / 2, cy = py + h / 2; x.save(); x.translate(...to); x.scale(k, k); x.translate(-to[0], -to[1]); x.translate(cx, cy); x.lineJoin = 'round'; const tail = [to[0] - cx, to[1] - cy];
  const nib = () => { const a = clamp(tail[0], -w / 2 + s * 1.5, w / 2 - s * 1.5); x.beginPath(); x.moveTo(a - s * 0.5, h / 2 - 6); x.lineTo(...tail); x.lineTo(a + s * 0.5, h / 2 - 6); x.closePath(); };
  x.strokeStyle = INK; x.lineWidth = 5; nib(); x.stroke(); rr(x, -w / 2, -h / 2, w, h, s * 0.8); x.stroke(); x.fillStyle = '#fffaf0'; x.fill(); nib(); x.fill(); rows.forEach((r, i) => txt(x, r, 0, (i - (rows.length - 1) / 2) * s * 1.28 + 1, { a: 'center', s, w: 700, c: INK })); x.restore();
  return [right - w, py, w, h];
}
fresh(); Game.setup({ canvas: 'view', aria: 'A kitchen counter with a transformer in a glass-fronted cabinet, wired to a coffee maker. Mr. Li waits beside it. Labels give the voltages and turns.', draw, leave() { Sfx.cut(); if (J.st === 'run') ready(); } });
window.BrewTest = { J, E, load, go, B, plan, LAST, POP };
})();
