/* Save the Coffee, the game on the Doppler effect and Mach cone page. Load after kit.js, people.js and game.js. The page calls Game.draw(t) while the game tab is open.
   People are in metres (k pixels to a metre), measured up from the ground, with y down as on the canvas.
   Speeding Ticket stood here too until Dec 27, 2026: it is kept in mach-cone-people/speeding-ticket-kept. */
{
const { $, C, f, clamp, mix, txt, rr, width, sym, arrow, reduce, TAU, D } = Kit, { rnd, pick } = Game;
const INK = '#14202e', V0 = 331.4, KT = 0.606, ease = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
const dark = (c, q = 0.78) => '#' + [1, 3, 5].map(i => Math.round(parseInt(c.slice(i, i + 2), 16) * q).toString(16).padStart(2, '0')).join('');
const edge = k => clamp(k * 0.02, 1.1, 3);
const art = (x, list, k) => { x.lineJoin = x.lineCap = 'round'; const e = edge(k) / k; for (const [d, fill, col, w] of list) { const p = Game.path(d); if (fill) { x.fillStyle = fill; x.fill(p); } if (col) { x.strokeStyle = col; x.lineWidth = w ? Math.max(w, 0.8 / k) : e; x.stroke(p); } } };
const at = (x, px, py, k, fn, turn = 0) => { x.save(); x.translate(px, py); if (turn) x.rotate(turn); x.scale(k, k); fn(); x.restore(); };
const flat = (x, col, ...q) => { x.fillStyle = col; x.fillRect(...q); };

/* ====================================================================== people */
const SKIN = '#f0bd93', BODY = 'M-.16 -.83Q-.176 -1 -.205 -1.12Q-.262 -1.24 -.176 -1.285Q-.1 -1.312 -.07 -1.312Q0 -1.262 .07 -1.312Q.1 -1.312 .176 -1.285Q.262 -1.24 .205 -1.12Q.176 -1 .16 -.83Q0 -.8 -.16 -.83Z';
const HAIR = {
  dry: ['M-9.4 1.6Q-11.6 -3.4 -10.6 -7.6Q-8.8 -13.4 -2.4 -13.8Q3.6 -15.6 8 -12Q11.8 -8.8 10.6 -3.4L9.4 1.6Q9 -1.6 7.9 -4.4L5.6 -3.2L3.3 -5.8L.8 -3.4L-1.8 -5.8L-4.3 -3.2L-6.7 -5Q-8.7 -2.6 -9.4 1.6Z', 'M-7.6 -7Q-5.6 -11 -1 -11.6M-2 -8.4Q1 -11.6 5.4 -11.4M4.4 -8Q6.6 -9.6 8.6 -8.6'],
  up: ['M-9.4 1.6Q-11 -4 -10.8 -8L-12.6 -15.6L-7.4 -13L-6.2 -21L-2.4 -14.6L1 -22.6L3.4 -14.6L8 -20.4L8.4 -12.8L12.8 -15Q11.6 -6 9.4 1.6Q9 -1.6 7.9 -4.4L5.6 -3.4L3.3 -6L.8 -4L-1.8 -6L-4.3 -3.4L-6.7 -5Q-8.7 -2.6 -9.4 1.6Z', 'M-7 -8L-8.6 -12.6M-3.4 -9.4L-4.8 -16.6M1 -9.8L1 -18M5.4 -9.4L6.4 -16'],
};
/* a head seen from the front, r its half width, look: -1 to 1, toward the left or right. o: li (Mr. Li), mood, hair, wet (coffee on his face, 0 to 1) */
function head(x, cx, cy, r, o) {
  const e = edge(r / 0.175) * 10 / r, z = Math.max(1, 5.5 / r), m = o.mood || 'calm', skin = SKIN, line = '#b97b50', T = (o.look || 0) * 1.8;
  x.save(); x.translate(cx, cy); x.rotate((o.nod || 0) * D); x.scale(r / 10, r / 10); x.lineJoin = x.lineCap = 'round';
  const E = q => { for (const [d, fill, col, w = e] of q) { const p = Game.path(d); if (fill) { x.fillStyle = fill; x.fill(p); } if (col) { x.strokeStyle = col; x.lineWidth = w; x.stroke(p); } } };
  for (const s of [-1, 1]) { x.save(); x.translate(-T * 0.5, 0); x.scale(s, 1); E([['M8.2 -1.4Q11.8 -2.6 11.8 1Q11.6 4.6 8.4 4.2Z', skin, INK], ['M9.4 .2Q10.6 .4 10 2.4', 0, line, 0.9]]); x.restore(); }
  const jaw = m === 'wow' ? 1.6 : 0; E([[`M-9 -3Q-9.4 5 -6.2 ${8 + jaw}Q-3.4 ${10.8 + jaw} 0 ${10.8 + jaw}Q3.4 ${10.8 + jaw} 6.2 ${8 + jaw}Q9.4 5 9 -3Q8.4 -10 0 -10Q-8.4 -10 -9 -3Z`, skin, INK]]);
  x.save(); x.translate(T, 0);
  for (const s of [-1, 1]) { x.save(); x.translate(s * 4.4, 0.5);
    if (m === 'wow') E([['M-2.7 0A2.7 2.9 0 1 0 2.7 0A2.7 2.9 0 1 0 -2.7 0Z', '#fff', INK, 0.9 * z], ['M-1.05 .4A1.05 1.15 0 1 0 1.05 .4A1.05 1.15 0 1 0 -1.05 .4Z', INK]]);
    else if (m === 'glee') E([['M-2 .9Q0 -2 2 .9', 0, INK, 1.5 * z]]);
    else if (m === 'sad') E([['M-1.15 .6A1.15 1.3 0 1 0 1.15 .6A1.15 1.3 0 1 0 -1.15 .6Z', INK], [`M-2 ${-1 - 0.5 * s}L2 ${-1 + 0.5 * s}`, 0, INK, 0.9 * z]]);
    else if (m === 'shut') E([['M-2 .2Q0 1.9 2 .2', 0, INK, 1.4 * z]]);
    else E([['M-1.15 .4A1.15 1.3 0 1 0 1.15 .4A1.15 1.3 0 1 0 -1.15 .4Z', INK]]); x.restore(); }
  if (o.li) E([['M-8.2 -2.7L-1 -2.7L-1 3.4L-8.2 3.4ZM1 -2.7L8.2 -2.7L8.2 3.4L1 3.4Z', 'rgba(255,255,255,.22)', INK, 1.5 * z], [`M-1 -.6Q0 -1.4 1 -.6M-8.2 -1L${-9.6 - T} -.4M8.2 -1L${9.6 - T} -.4`, 0, INK, 1.4 * z]]);
  else E([['M-6.4 -2.9Q-4.4 -3.9 -2.6 -3M2.6 -3Q4.4 -3.9 6.4 -2.9', 0, INK, 1.1 * z]]);
  E([['M-.9 4.7Q0 5.6 1 4.6', 0, line, 1.2]]);
  if (m === 'wow') E([['M-3.6 7Q-3.4 5.6 0 5.6Q3.4 5.6 3.6 7Q3.8 11 0 11.2Q-3.8 11 -3.6 7Z', '#5b1d22', INK, 1], ['M-2.9 6.6Q0 5.9 2.9 6.6L2.6 7.4L-2.6 7.4Z', '#fff']]);
  else if (m === 'glee') E([['M-4 5.9Q0 6.9 4 5.9Q3.6 9.8 0 9.9Q-3.6 9.8 -4 5.9Z', '#5b1d22', INK, 1.1], ['M-3.5 6.4Q0 7.2 3.5 6.4L3.1 7.5Q0 8.1 -3.1 7.5Z', '#fff']]);
  else if (m === 'sad') E([['M-2.6 8.4Q0 6.2 2.6 8.4', 0, INK, 1.3]]);
  else E([['M-2.6 7.2Q0 8.8 2.6 7.2', 0, INK, 1.3]]);
  x.restore();
  { const h = HAIR[o.hair || 'dry']; E([[h[0], '#1b1d26', INK], [h[1], 0, '#5d6980', 1.1]]); }
  if (o.wet > 0.02) { x.save(); x.globalAlpha *= clamp(o.wet * 3, 0, 1); const y = 3 * o.wet; E([[`M-7.6 -1.6Q-5.4 -3 -4 -1.2Q-2.8 .4 -4 1.6Q-4.2 ${4 + y} -5.2 ${4.2 + y}Q-6.2 ${4 + y} -6 1.8Q-8.6 1 -7.6 -1.6Z`, '#8a5733', INK, 0.8], [`M3.6 3.4Q5.4 2.4 6.6 3.8Q7.4 5.4 6 6Q6 ${7.4 + y} 5.2 ${7.6 + y}Q4.2 ${7.4 + y} 4.4 6Q2.6 5 3.6 3.4ZM-1.4 -8.4Q.4 -9.6 1.8 -8Q2.6 -6.4 1 -5.8Q-1.8 -5.8 -1.4 -8.4Z`, '#8a5733', INK, 0.8]]); x.restore(); }
  x.restore();
}
/* one person from the front, feet at (px, py). The bones of an arm never change length: arms = [left upper arm, left elbow, right upper arm, right elbow] in degrees,
   the upper arm outward from hanging straight down, the elbow on outward and up (+) or in (-). gear(side, hand, turn): something in a hand, drawn before the hand */
const UP = 0.27, FORE = 0.235;
const reach = (arms, s) => { const a = arms[s < 0 ? 0 : 2] * D, b = a + arms[s < 0 ? 1 : 3] * D, p = [s * 0.194, -1.204], e = [p[0] + s * UP * Math.sin(a), p[1] + UP * Math.cos(a)], w = [e[0] + s * FORE * Math.sin(b), e[1] + FORE * Math.cos(b)]; return { p, e, w, b, h: [w[0] + s * 0.055 * Math.sin(b), w[1] + 0.055 * Math.cos(b)] }; };
const limb = (x, p, w, col, e) => { for (const [g, c] of [[e, INK], [0, col]]) { x.fillStyle = c; x.beginPath(); p.forEach(([a, b], i) => { const r = w[i] / 2 + g; x.moveTo(a + r, b); x.arc(a, b, r, 0, TAU); if (i < p.length - 1) { const [m, n] = p[i + 1], l = Math.hypot(m - a, n - b) || 1, u = -(n - b) / l, v = (m - a) / l, s = w[i + 1] / 2 + g; x.moveTo(a + u * r, b + v * r); x.lineTo(a - u * r, b - v * r); x.lineTo(m - u * s, n - v * s); x.lineTo(m + u * s, n + v * s); x.closePath(); } }); x.fill('nonzero'); } };
/* a white sock shows between the shoe and the trouser leg, which ends in a straight hem d before the ankle */ 
const cuffed = (x, kn, an, d, w, edge, e, draw) => { const l = Math.hypot(an[0] - kn[0], an[1] - kn[1]) || 1, u = (an[0] - kn[0]) / l, v = (an[1] - kn[1]) / l, P = (s, t) => [an[0] - u * s - v * t, an[1] - v * s + u * t], b = w * 0.8 + e; x.save(); x.beginPath(); x.rect(-1e4, -1e4, 2e4, 2e4); [P(d, -b), P(d, b), P(-3 * w, b), P(-3 * w, -b)].forEach((q, i) => x[i ? 'lineTo' : 'moveTo'](...q)); x.closePath(); x.clip('evenodd'); draw(); x.restore(); x.strokeStyle = edge; x.lineWidth = e; x.lineCap = 'butt'; x.beginPath(); x.moveTo(...P(d - e / 2, -w / 2 - e)); x.lineTo(...P(d - e / 2, w / 2 + e)); x.stroke(); x.lineCap = 'round'; };
function person(x, px, py, k, o) {
  const e = edge(k) / k, top = '#ffc93c', legs = '#3f62a0', shoe = '#8a4f28', skin = SKIN;
  x.save(); x.translate(px, py); x.scale(k, k); x.lineJoin = x.lineCap = 'round';
  if (!o.bust) for (const s of [-1, 1]) {
    const K = [s * 0.112, -0.44], A = [s * 0.128, -0.13]; limb(x, [[s * 0.123, -0.24], A], [0.09, 0.09], '#fbfcfe', e); x.save(); x.translate(s * 0.13, -0.09); x.rotate(-s * 0.16); art(x, [['M-.062 -.05Q-.09 .02 -.088 .06L.088 .06Q.09 .02 .062 -.05Z', shoe, INK], ['M-.092 .058L.092 .058L.09 .088L-.09 .088Z', '#1a1512', INK]], k); x.restore();
    cuffed(x, K, A, 0.075, 0.126, INK, e, () => limb(x, [[s * 0.082, -0.79], K, A], [0.17, 0.142, 0.12], legs, e));
  }
  art(x, [['M-.168 -.86L-.17 -.76Q-.1 -.69 0 -.69Q.1 -.69 .17 -.76L.168 -.86Z', legs], ['M-.066 -1.27L-.062 -1.36L.062 -1.36L.066 -1.27Z', dark(skin, 0.88), INK], [BODY, top, INK]], k);
  x.save(); x.clip(Game.path(BODY));
 
  art(x, [['M-.17 -.876Q0 -.846 .17 -.876', 0, dark(top, 0.66), 0.014], ['M-.082 -1.31Q0 -1.236 .082 -1.31', 0, dark(top, 0.66), 0.02]], k);
  if (o.wet > 0.02) { x.globalAlpha *= clamp(o.wet * 3, 0, 1); art(x, [['M-.1 -1.16Q-.02 -1.24 .05 -1.15Q.12 -1.08 .05 -1.02Q.05 -.92 .015 -.92Q-.02 -.93 -.015 -1.02Q-.14 -1.04 -.1 -1.16Z', '#8a5733', INK, e * 0.7]], k); }
  x.restore();
 
  for (const s of [-1, 1]) {
    const { p, e: el, w, b, h } = reach(o.arms, s), g = [s * Math.sin(b), Math.cos(b)], n = [s * Math.cos(b), -Math.sin(b)], J = (a, c) => [w[0] + g[0] * a + n[0] * c, w[1] + g[1] * a + n[1] * c], q = clamp((b / D - 27) / 22, -1, 1);
    if (o.gear) o.gear(s, h, b);
    for (const [gg, c] of [[e, INK], [0, skin]]) { const cap = (pt, wd) => { x.fillStyle = c; x.beginPath(); pt.forEach(([a, bb], i) => { const r = wd[i] / 2 + gg; x.moveTo(a + r, bb); x.arc(a, bb, r, 0, TAU); if (i < pt.length - 1) { const [mm, nn] = pt[i + 1], l = Math.hypot(mm - a, nn - bb) || 1, u = -(nn - bb) / l, v = (mm - a) / l, t = wd[i + 1] / 2 + gg; x.moveTo(a + u * r, bb + v * r); x.lineTo(a - u * r, bb - v * r); x.lineTo(mm - u * t, nn - v * t); x.lineTo(mm + u * t, nn + v * t); x.closePath(); } }); x.fill('nonzero'); }; cap([J(0.01, 0), J(0.05, 0), J(0.082, 0)], [0.08, 0.112, 0.09]); cap([J(0.022, 0.03 * q), J(0.052, 0.066 * q)], [0.046, 0.04]); }
    limb(x, [p, el, w], [0.122, 0.106, 0.09], top, e);
    x.save(); x.clip(Game.path(BODY)); x.fillStyle = top; x.beginPath(); x.arc(p[0], p[1], 0.061 + e * 1.3, 0, TAU); x.fill(); x.restore();
  }
  x.restore(); head(x, px, py - 1.495 * k, 0.175 * k, o);
}

/* ====================================================================== the coffee game: numbers. t runs from the moment the jet is over the start (Mr. Li, or in the last round the school) */
const s3 = v => +(+v).toPrecision(3), HOLD = 0.5, KM = 1000;
/* the same for the jets: his Example 3 with every step rounded to 3 digits */
function jetRoutes(r) {
  if (r.n === 1) return [r.tb]; const vs = s3(r.sv), v = s3(r.vk ? r.vk / 3.6 : r.n === 3 ? r.M * vs : r.v), M = r.M || s3(v / vs), th = r.th || s3(Math.asin(1 / M) / D), x = s3(r.h / Math.tan(th * D)), x2 = s3(r.h / s3(Math.tan(th * D)));
  return [s3(s3(r.d + x) / v), s3(s3(r.d + x2) / v), s3(s3(r.d / v) + s3(x / v))];
}
function newJet(n) {
  for (;;) {
    const r = { n, sv: 343, h: rnd(2, 4.6, 0.1) * KM, d: 0 };
    if (n === 1) { r.v = rnd(430, 700, 5); }
    else if (n === 2) { r.th = rnd(31, 50, 1); r.v = Math.round(343 / Math.sin(r.th * D)); }
    else if (n === 3) { r.M = rnd(1.25, 1.95, 0.05); r.v = r.M * 343; }
    else { r.T = -rnd(25, 45, 1); r.sv = V0 + KT * r.T; r.vk = rnd(1450, 2150, 10); r.v = r.vk / 3.6; if (n === 5) r.d = rnd(1, 2.4, 0.1) * KM; }
    const M = r.M || r.v / r.sv; if (M < 1.25 || M > 2.05) continue; r.mach = M; r.theta = r.th ? r.th * D : Math.asin(1 / M); r.x = r.h / Math.tan(r.theta); r.tb = (r.x + r.d) / r.v;
    if (r.x > 1.62 * r.h || r.x < 0.7 * r.h || r.d > 0.85 * r.h) continue; if (r.tb < 4 || r.tb > 15 || Math.abs(r.h / r.sv - r.x / r.v) < 1.1 || Math.abs(r.h / r.sv - r.tb) < 1.1) continue; if (jetRoutes(r).some(t => Math.abs(t - r.tb) > HOLD - 0.05)) continue; return r;
  }
}

/* ====================================================================== shared look */
const G = { mine: false, blank: false }, num = e => Kit.minus(+(+e.value).toFixed(3)); /* mine: the student has set the box or the slider in this round, so the notes show it */
for (const id of ['gm', 'gt']) $(id).addEventListener('input', () => { G.mine = true; if (J.st === 'play' && J.told && !J.won) calm(); });
const layout = (W, H, nar) => { const strip = nar ? 28 : 36, foot = nar ? 122 : 112; return { W, H, nar, y0: strip, y1: H - foot, foot, strip }; };
/* the notes under the picture: [label, symbol, subscript, words, colour] in columns */
function notes(x, L, list, left = 0) {
  const { W, H, nar, y1, foot } = L; flat(x, '#0f1829', left, y1, W - left, foot); flat(x, '#33415c', left, y1, W - left, 1.5);
  const n = nar ? 2 : 3, rows = Math.ceil(list.length / n), pad = nar ? 12 : 20, cw = (W - left - pad) / n, rh = (foot - (nar ? 6 : 10)) / rows;
  list.forEach(([label, s, sub, words, c], i) => { if (!label) return; const a = left + pad + cw * (i % n), b = y1 + (nar ? 4 : 6) + rh * Math.floor(i / n), z = nar ? left ? 14 : 15 : 18;
    txt(x, label, a, b + rh * 0.27, { s: nar ? 11.5 : 13, w: 600, c: C.TM }); if (s) sym(x, s, sub, a, b + rh * 0.68, { s: z, vec: false, c: c || C.TX, tail: ' = ' + words }); else txt(x, words, a, b + rh * 0.68, { s: z, w: 700, c: c || C.TX }); });
}

/* ---- trees and clouds: flat, close colours, no outlines */
const seeded = n => () => (n = (n * 16807) % 2147483647) / 2147483647;
const puff = (g, a, b, z, c, d) => { g.save(); g.translate(a, b); g.scale(z, z); g.fillStyle = c; g.fill(Game.path('M-46 12Q-60 10 -56 -2Q-50 -14 -36 -10Q-30 -28 -8 -26Q8 -34 22 -18Q42 -22 46 -4Q62 0 54 12Z')); g.fillStyle = d; g.fill(Game.path('M-46 12Q-58 10 -56 2Q-30 8 -8 3Q24 9 55 3Q60 8 54 12Z')); g.restore(); };
const spruce = (g, a, b, h, c, trunk) => { flat(g, trunk, a - h * 0.035, b - h * 0.16, h * 0.07, h * 0.16); g.fillStyle = c; g.strokeStyle = dark(c, 0.84); g.lineWidth = 1; for (const [u, w, q] of [[0.1, 0.27, 0.42], [0.32, 0.215, 0.36], [0.54, 0.155, 0.46]]) { g.beginPath(); g.moveTo(a, b - h * (u + q)); g.quadraticCurveTo(a + h * w * 0.4, b - h * (u + q * 0.35), a + h * w, b - h * u); g.quadraticCurveTo(a, b - h * (u - 0.05), a - h * w, b - h * u); g.quadraticCurveTo(a - h * w * 0.4, b - h * (u + q * 0.35), a, b - h * (u + q)); g.fill(); g.stroke(); } };
const round = (g, a, b, h, c, trunk) => { g.strokeStyle = trunk; g.lineCap = 'round'; g.lineWidth = h * 0.075; g.beginPath(); g.moveTo(a, b); g.lineTo(a, b - h * 0.5); g.moveTo(a, b - h * 0.34); g.lineTo(a + h * 0.13, b - h * 0.52); g.stroke(); g.fillStyle = c; g.beginPath(); for (const [u, v, r] of [[-0.2, 0.55, 0.19], [0.2, 0.55, 0.19], [-0.1, 0.76, 0.2], [0.12, 0.74, 0.21], [0, 0.6, 0.22]]) { g.moveTo(a + u * h + r * h, b - v * h); g.arc(a + u * h, b - v * h, r * h, 0, TAU); } g.fill(); g.strokeStyle = dark(c, 0.84); g.lineWidth = Math.max(1, h * 0.022); g.beginPath(); for (const [u, v] of [[-0.18, 0.56], [0.08, 0.7], [0.18, 0.52], [-0.06, 0.82]]) { g.moveTo(a + (u - 0.07) * h, b - v * h); g.quadraticCurveTo(a + u * h, b - (v - 0.05) * h, a + (u + 0.07) * h, b - v * h); } g.stroke(); };
/* ====================================================================== the sounds */
/* No sound from the jet can reach him before its cone does. So there is nothing to hear as it passes overhead, then a double boom at the very moment the cone's edge
   gets to him, and only then the roar of the jet, already far past him and falling in pitch. They come from sound.js, and its button turns them on.
   sonic: the boom. An abrupt jump of the air pressure at the jet's nose and another at its tail, then the echo off the hills. Deep, with overtones up to about 600 Hz so that a phone can play it
   mug: the mug dancing on the table, one tap each time that it lands in the picture. lid: the lid going on */
const FX = typeof Sfx !== 'undefined' && Sfx.bank ? Sfx : null, HOP = Math.PI / 26;
if (FX) {
  const note = (o, R, at, f, f1, g, up, d, a) => { let w = 0; for (let i = Math.round(at * R), n = 0; i < o.length && n < 8 * d * R; i++, n++) { const t = n / R; w += TAU * (f1 + (f - f1) * Math.exp(-t / g)) / R; o[i] += a * Math.sin(w) * (t < up ? Math.sin(t / up * Math.PI / 2) : Math.exp(-(t - up) / d)); } };
  /* noise under hi hertz, which glides to hi1, and over about lo */
  const air = (o, R, at, lo, hi, hi1, g, up, d, a, rnd) => { let p = 0, q = 0, l = 0; const m0 = 1 - Math.exp(-TAU * lo / R); for (let i = Math.round(at * R), n = 0; i < o.length && n < 8 * d * R; i++, n++) { const t = n / R, h = hi1 + (hi - hi1) * Math.exp(-t / g), m = 1 - Math.exp(-TAU * h / R); p += m * (rnd() - p); q += m * (p - q); l += m0 * (q - l); o[i] += a * Math.sqrt(R / (4 * h)) * (q - l) * (t < up ? Math.sin(t / up * Math.PI / 2) : Math.exp(-(t - up) / d)); } };
  Object.assign(FX.bank, {
    sonic: { s: 2.3, top: 0.44, one: 1, soft: 1, make(o, R, k, rnd) {
      for (const [at, a, z] of [[0, 1, 1], [0.17, 0.95, 1.08]]) { note(o, R, at, 138 * z, 58, 0.06, 0.004, 0.085, 1.05 * a); note(o, R, at, 300 * z, 150, 0.05, 0.003, 0.07, 0.9 * a); note(o, R, at, 540 * z, 290, 0.045, 0.003, 0.05, 0.62 * a); air(o, R, at, 150, 1700, 480, 0.05, 0.003, 0.055, 1.5 * a, rnd); }
      for (let i = 0; i < o.length; i++) o[i] = Math.tanh(1.5 * o[i]);
      air(o, R, 0.2, 80, 520, 320, 0.4, 0.12, 0.4, 0.34, rnd); air(o, R, 0.72, 90, 420, 260, 0.3, 0.09, 0.3, 0.17, rnd); } },
    mug: { s: 0.8, top: 0.17, one: 1, soft: 1, make(o, R, k, rnd) { for (let n = 1; n < 6; n++) { const at = n * HOP, a = Math.exp(-3.2 * at) * (1 + 0.25 * rnd()), z = 1 + 0.03 * rnd(); for (const [f, d, b] of [[540, 0.014, 0.8], [1240, 0.017, 0.7], [2480, 0.012, 0.4], [3950, 0.007, 0.16]]) note(o, R, at, f * z, f * z, 1, 0.0006, d, a * b); air(o, R, at, 500, 2600, 2600, 1, 0.0005, 0.006, 0.7 * a, rnd); } } },
    lid: { s: 0.16, top: 0.16, one: 1, soft: 1, make(o, R, k, rnd) { for (const [f, d, b] of [[390, 0.016, 0.9], [820, 0.013, 0.7], [1730, 0.008, 0.35]]) note(o, R, 0, f, f, 1, 0.0008, d, b); air(o, R, 0, 400, 2400, 2400, 1, 0.0006, 0.007, 0.8, rnd); } },
  });
  FX.use('sonic', 'jet', 'mug', 'lid', 'splat', 'ding', 'bark');
}
/* called for every frame of the flight. now: seconds of the flight, rate: how much faster it is shown, since: seconds that are seen after the boom */
function sounds(r, now, since, rate) {
  if (!FX) return; const lidOn = J.lid === null ? 9 : (J.lid - (J.hold || HOLD) - now) / rate;
  if (r.n === 1 && J.lid !== null) FX.soon('alarm', 'ding', lidOn - 0.1, { gain: 0.6 }); /* the lid alarm */
  if (J.lid !== null) FX.soon('lid', 'lid', lidOn);
  FX.soon('sonic', 'sonic', -since); if (!reduce) FX.soon('mug', 'mug', -since, { gain: J.won ? 0.6 : 1, rate: 1 });
  /* the coffee comes down on the table when its drops do */
  if (!J.won) { FX.soon('spill', 'splat', 0.4 - since, { k: 0.8 }); FX.soon('drips', 'splat', 0.5 - since, { k: 0.3, rate: 1.3, gain: 0.6 }); }
  if (since > 0) { /* what he hears now left the jet at t, on its way out: the later of the two moments that fit. Its pitch is changed by 1 / |1 - M cos a| */
    const v = r.v, c = r.sv, T = now - r.d / v, M = v / c, t = (c * c * T - Math.sqrt(r.h * r.h * (c * c - v * v) + v * v * c * c * T * T)) / (c * c - v * v), R = Math.hypot(r.h, v * t), f1 = 1 / Math.abs(1 + M * v * t / R);
    J.roar = { pitch: f1, level: Math.min(1, ease(since / 0.4) * 1.4 * (r.h / R) * Math.exp(-((since / 2) ** 1.5))) }; FX.hold('jet', J.roar.level, clamp(1.35 * f1, 0.5, 1.8));
  }
}
/* a dog hears the boom when the cone's edge gets to where it stands, u seconds ago, and is startled: a jump, then two barks. Its mouth moves with the recording */
const BARK = 0.13, YAPS = [[0, 0.21], [0.37, 0.2]];
const jumps = u => u > 0 && u < 0.3 && !reduce ? Math.sin(u / 0.3 * Math.PI) : 0, mouth = u => YAPS.reduce((m, [a, d]) => { const t = (u - BARK - a) / d; return t > 0 && t < 1 ? Math.max(m, Math.min(1, 5 * t, 2.2 * (1 - t))) : m; }, 0);
const barks = (id, u) => { if (FX && J.st !== 'think') FX.soon(id, 'bark', BARK - u); };
/* ---- end of the sounds */
/* ====================================================================== Save the coffee */
const J = { n: 0, st: 'think', t: 0, miss: 0, right: 0 };
const JNOTE = ['', 'The lid alarm needs one number: the jet’s Mach number. With the right one, it rings just as the boom arrives.', 'How long after the jet is right overhead does the boom reach Mr. Li? He can hold the lid down for one second, so be within 0.5 s.', 'Same question, but now you get the Mach number and not the angle.', 'No sketch this time. It’s cold up there, so check the speed of sound.', 'The clock starts when the jet is over the school. Mr. Li is farther along its path.'];
const JASK = ['', 'Jet 1 of 5: what’s its Mach number?', 'Jet 2 of 5: when does the boom arrive?', 'Jet 3 of 5: when does the boom arrive?', 'Jet 4 of 5: a cold day', 'Jet 5 of 5: start the clock at the school'];
function jetRound() { if (!J.n || J.n >= 5) { J.n = 0; J.right = 0; } J.n++; J.r = newJet(J.n); J.st = 'think'; J.t = 0; J.miss = 0; J.out = ''; G.blank = true; G.mine = false; askJet(); clearOut(); }
function askJet() { Game.say(JASK[J.n]); $('gnote').textContent = JNOTE[J.n]; $('ggo').textContent = J.n === 1 ? 'Set the alarm' : 'Cover it'; $('ggo').disabled = false; $('gmc').hidden = J.n !== 1; $('gtc').hidden = J.n === 1; $('gtl').textContent = J.n === 5 ? 'Time after the school' : 'Time after it’s overhead'; }
/* lid: the middle of the second for which he holds the lid down. null: it never comes down */
function cover(u) {
  const r = J.r; J.u = u; J.hold = HOLD;
  if (r.n === 1) { const M = r.v / r.sv, time = m => m > 1 ? r.h / (r.v * Math.tan(Math.asin(1 / m))) : null; J.lid = time(u); J.won = Math.abs(u - M) <= 0.021; J.hold = J.won ? HOLD : Math.min(HOLD, Math.abs((J.lid || 0) - r.tb) * 0.8); if (J.won) J.lid = r.tb;
    J.word = J.won ? `Mach ${f(M, 2)}. Not a drop spilled!` : u <= 1 ? 'Below Mach 1 there’s no cone, so the alarm never rang.' : J.lid < r.tb ? 'The alarm rang too early. He took the lid off again.' : 'The boom got there before the alarm.'; J.hint = u <= 1 ? 'Which speed goes on top?' : 'M compares the jet’s speed with the speed of sound.';
  } else { J.lid = u; J.won = Math.abs(u - r.tb) <= HOLD + 1e-9; const down = r.h / r.sv, plain = r.x / r.v;
    J.word = J.won ? `Boom at ${f(r.tb)} s. Not a drop spilled!` : u < r.tb ? 'Too early. He took the lid off again before the boom.' : 'Too late. The boom got there before the lid.';
    J.hint = u < 0.3 ? 'With the jet right overhead, its cone is still behind it.' : r.n === 5 && Math.abs(u - plain) < 0.4 ? 'That’s the time from right over Mr. Li. The clock starts at the school.' : r.n < 5 && Math.abs(u - down) < 0.3 ? 'That’s how long sound takes to fall straight down. The boom rides the edge of the cone.' : J.miss < 1 ? '' : r.n === 5 ? 'How far has the jet flown, from the school, when the cone reaches him?' : r.n === 4 ? 'Speed of sound first, then M, then θ. Then use the right triangle under the jet.' : 'In the triangle, find how far the jet has flown past him. Then use its speed.'; }
  if (!J.won) J.miss++; else if (!J.miss) J.right++; J.st = 'play'; J.t = 0; J.told = false; J.boom = 0; Game.say('Here it comes…'); $('ggo').disabled = true; clearOut();
}
function landed() { J.told = true; Game.done(J.won); /* first, so that the win is counted for this level even when another one is chosen at once */ Game.say(J.word, J.won ? 'win' : 'miss'); if (J.won && J.n === 5) window.Over && Over.end({ won: true, after: 3 }); if (J.won) { $('ggo').disabled = false; $('ggo').textContent = J.n < 5 ? 'Next level' : 'New set of jets'; workedJet(); if (J.n === 5) $('gnote').textContent = `All five jets are gone. You saved the coffee ${J.right} times out of 5 on the first try.`; } else { tell(J.hint); $('ggo').disabled = false; $('ggo').textContent = 'Try again'; } }
/* the picture shows that the coffee is lost: he has let go of the lid before the boom, or the boom is there and the lid isn't. Try again comes up at once, and the rest plays on behind it (Johnson, Dec 28) */
const spilled = (r, now, since, rate) => since >= 0.15 || J.lid !== null && J.lid + J.hold < r.tb && now > J.lid + J.hold + 0.2 * rate;
/* back to the question, by Try again, by a new answer, or by itself at the end */
const calm = () => { J.st = 'think'; J.calm = performance.now(); if (typeof FX !== 'undefined' && FX) FX.cut(); $('ggo').disabled = false; $('ggo').textContent = J.n === 1 ? 'Set the alarm' : 'Cover it'; };
function workedJet() {
  const r = J.r, a = [], M = f(r.mach, 2), th = f(r.theta / D); if (r.T !== undefined) a.push(`v<sub>sound</sub> = 331.4 + 0.606(${f(r.T, 0)}) = ${f(r.sv)} m/s`, `v = ${r.vk} ÷ 3.6 = ${f(r.v)} m/s`); const sv = r.T === undefined ? '343' : f(r.sv), v = f(r.v, r.v % 1 ? 1 : 0);
  if (r.n === 1 || r.n > 3) a.push(`M = v / v<sub>sound</sub> = ${v} / ${sv} = ${M}`); if (r.n > 2) a.push(`sin θ = 1 / M, so θ = ${th}°`); if (r.n === 3) a.push(`v = ${M}(343) = ${v} m/s`);
  if (r.n > 1) { a.push(`x = h / tan θ = ${f(r.h, 0)} / tan ${th}° = ${f(r.x, 0)} m`); a.push(r.d ? `t = (d + x) / v = (${f(r.d, 0)} + ${f(r.x, 0)}) / ${v} = ${f(r.tb)} s` : `t = x / v = ${f(r.x, 0)} / ${v} = ${f(r.tb)} s`); } show('How it works out', a);
}
const jetItems = r => { const km = v => f(v / 1000) + ' km', S = r.T === undefined ? ['Speed of sound', 'v', 'sound', '343 m/s'] : ['Air temperature', 'T', '', f(r.T, 0) + ' °C'], won = J.st === 'won' || J.won && J.told, find = !won && G.mine ? ['Your answer', r.n === 1 ? 'M' : 't', '', num($(r.n === 1 ? 'gm' : 'gt')) + (r.n === 1 ? '' : ' s'), C.YE] : r.n === 1 ? ['Mach number', 'M', '', won ? f(r.mach, 2) : '?', C.YE] : ['The boom arrives', 't', '', won ? f(r.tb) + ' s' : '?', C.YE];
  return [r.n === 3 ? ['Mach number', 'M', '', f(r.M, 2)] : ['Speed of the jet', 'v', '', r.vk ? r.vk + ' km/h' : r.v + ' m/s'], S, ...(r.n === 1 ? [] : [['Height of the jet', 'h', '', km(r.h)]]), ...(r.th ? [['Cone half-angle', 'θ', '', r.th + '°']] : r.d ? [['School to Mr. Li', 'd', '', km(r.d)]] : []), find]; };

/* the jet, 5 m long at k pixels to a metre, its nose at (px, py) */
const jet = (x, px, py, k) => at(x, px, py, k, () => art(x, [['M-4.6 .1L-5.3 .5L-4.3 .5L-3.2 .12Z', '#8b9ab0', INK], ['M-4.8 -.12L-5.2 -.98L-4.7 -.98L-3.5 -.2Z', '#d64550', INK], ['M0 0Q-.7 -.24 -1.5 -.3L-4.9 -.24L-4.9 .16L-1.6 .24Q-.7 .16 0 0Z', '#e9eef5', INK], ['M-1 -.22Q-1.35 -.52 -1.9 -.5Q-2.4 -.46 -2.7 -.28Z', '#7fc4ea', INK], ['M-1.9 .06L-4 .62L-4.6 .62L-3.7 .04Z', '#c2ccd9', INK], ['M-4.9 -.18L-5.15 -.14L-5.15 .08L-4.9 .1Z', '#56637a', INK], ['M-2.9 -.05L-1.3 -.05', 0, '#d64550', 0.09]], k));
/* the town under the flight path */
function townScene(g, L, yG, r, xs, xl) {
  const { W, nar, y0, y1 } = L, R = seeded(19), sky = ['#6fb3d8', '#83c0e0', '#98cce6', '#aed9ec', '#c4e4f1'], q = nar ? 0.62 : 1; sky.forEach((c, i) => flat(g, c, 0, y0 + (yG - y0) * i / 5, W, (yG - y0) / 5 + 1));
  puff(g, W * 0.12, y0 + (yG - y0) * 0.5, 0.8 * q, '#d9eef6', '#c8e2ee'); puff(g, W * 0.84, y0 + (yG - y0) * 0.62, 0.95 * q, '#d9eef6', '#c8e2ee'); puff(g, W * 0.53, y0 + (yG - y0) * 0.36, 0.6 * q, '#d9eef6', '#c8e2ee');
  g.fillStyle = '#8fbcc0'; g.beginPath(); g.moveTo(0, yG + 2); for (let i = 0; i <= 60; i++) { const u = i / 60 * TAU; g.lineTo(W * i / 60, yG - 26 * q * (0.55 + 0.35 * Math.sin(1.3 * u + 2) + 0.1 * Math.sin(5 * u))); } g.lineTo(W, yG + 2); g.fill();
  for (let a = 0; a < W; a += (8 + 9 * R()) * q) (R() < 0.5 ? round : spruce)(g, a, yG + 1, (17 + 9 * R()) * q, R() < 0.5 ? '#5f9d84' : '#6aa78a', '#6b6a58'); flat(g, '#5a9c6d', 0, yG, W, y1 - yG + 1); flat(g, '#4f8f63', 0, yG + (y1 - yG) * 0.62, W, y1 - yG);
  if (xs !== null) { const w = 74 * q, h = 25 * q, a = xs - w / 2, b = yG + 3; flat(g, '#b9705a', a, b - h, w, h); flat(g, '#9c5c49', a, b - h, w, 3 * q); flat(g, '#c98469', xs - 10 * q, b - h * 1.35, 20 * q, h * 1.35); for (let i = 0; i < 3; i++) for (const s of [-1, 1]) flat(g, '#d6ebf3', xs + s * (15 + 9.5 * i) * q - 3 * q, b - h * 0.66, 6 * q, h * 0.36); flat(g, '#4c5b70', xs - 4 * q, b - 11 * q, 8 * q, 11 * q); g.strokeStyle = '#5d6b7d'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(xs + 42 * q, b); g.lineTo(xs + 42 * q, b - 42 * q); g.stroke(); flat(g, '#d64550', xs + 42 * q, b - 42 * q, 15 * q, 9 * q); flat(g, '#fff', xs + 46 * q, b - 42 * q, 7 * q, 9 * q); }
}
/* the dogs. 1 is about half a person, feet at y = 0, looking right (way = 1) or left (-1). up: how high it jumps, open: how wide its mouth is */
const DOG = '#c98746', DOG2 = '#a9672f', EARS = '#6d4226', CREAM = '#f6e6cb';
const dog = (x, px, py, k, way, up, open) => {
  const o = open, s = up > 0.03 || o > 0.03; x.save(); x.translate(px, py - up * k * 0.34); x.scale(way * k, k); const d = list => art(x, list, k);
  d([[s ? 'M-.62 -.78Q-.86 -.98 -.8 -1.34' : 'M-.62 -.74Q-.95 -.8 -.98 -1.14', 0, INK, 0.27], [s ? 'M-.62 -.78Q-.86 -.98 -.8 -1.34' : 'M-.62 -.74Q-.95 -.8 -.98 -1.14', 0, DOG, 0.15]]); /* tail */
  const leg = (a, b, c) => [`M${a} -.5L${a + b} -.06L${a + b + 0.17} -.06L${a + b + 0.17} 0L${a + b - 0.07} 0Z`, c, INK, 0.07], g = up * 0.16;
  d([leg(-0.42, -g, DOG2), leg(0.24, g, DOG2)]); /* the two far legs */
  d([['M-.68 -.62Q-.7 -.88 -.42 -.88L.2 -.9Q.5 -.96 .56 -.66Q.56 -.34 .3 -.34Q-.1 -.42 -.34 -.36Q-.66 -.32 -.68 -.62Z', DOG, INK], ['M.5 -.8Q.56 -.4 .3 -.37Q.2 -.5 .3 -.72Z', CREAM]]); /* body and chest */
  d([leg(-0.6, -g, DOG), leg(0.08, g, DOG)]);
  /* the head tips up with each bark */
  x.translate(0.4, -0.88); x.rotate(-0.34 * o); d([['M-.14 .16L.2 .2L.24 -.2L-.1 -.3Z', DOG]]);
  if (o > 0.03) { x.save(); x.translate(0.34, -0.1); x.rotate(0.62 * o); d([['M-.06 -.04L.36 -.02Q.42 .1 .3 .12L-.02 .13Z', CREAM, INK]]); x.restore(); d([[`M.3 -.14L.66 -.12L${0.34 + 0.34 * Math.cos(0.62 * o)} ${-0.1 + 0.34 * Math.sin(0.62 * o)}L.34 .02Z`, '#8e2f3b', INK, 0.05], [`M.4 ${(-0.07 + 0.05 * o).toFixed(3)}L.58 ${(-0.09 + 0.17 * o).toFixed(3)}`, 0, '#f28a94', 0.08]]); }
  d([['M-.18 -.2Q-.2 -.56 .14 -.57Q.34 -.56 .4 -.36L.7 -.31Q.8 -.28 .78 -.17Q.76 -.09 .64 -.08L.28 -.04Q-.12 .08 -.18 -.2Z', DOG, INK], ['M.42 -.33L.7 -.29Q.77 -.26 .75 -.17Q.73 -.11 .63 -.1L.38 -.08Q.3 -.2 .42 -.33Z', CREAM], ['M.69 -.33Q.84 -.34 .82 -.22Q.74 -.16 .67 -.24Z', INK]]);
  d([[s ? 'M-.06 -.5Q-.34 -.72 -.42 -.5Q-.42 -.26 -.24 -.2Q-.06 -.26 -.02 -.44Z' : 'M-.06 -.52Q-.26 -.54 -.28 -.24Q-.28 .06 -.12 .06Q.04 0 .02 -.46Z', EARS, INK], s ? ['M.23 -.36L.24 -.36', 0, INK, 0.16] : ['M.23 -.34L.24 -.34', 0, INK, 0.12], ['M-.14 .14Q.02 .24 .22 .12', 0, INK, 0.2], ['M-.14 .14Q.02 .24 .22 .12', 0, '#e2404f', 0.11]]); x.restore();
};
/* ---- end of the dogs */
/* tiny Mr. Li at his table, so that everyone can see where he sits */
const cafe = (x, px, py, k, jump) => { person(x, px - 0.1 * k, py - jump * 5, k, { li: true, arms: [16, -10, 30, 30], hair: jump > 0.05 ? 'up' : 'dry', mood: jump > 0.05 ? 'wow' : 'calm' }); at(x, px + 0.72 * k, py, k, () => art(x, [['M-.4 -.76L.4 -.76L.4 -.68L-.4 -.68Z', '#c98242', INK], ['M0 -.68L0 -.04M-.22 -.02L.22 -.02', 0, INK, 0.09], ['M-.09 -.98L.1 -.98L.08 -.77L-.07 -.77Z', '#fff', INK]], k)); };

function drawCoffee(dt, x, L) {
  const { W, H, nar, y0, y1 } = L, r = J.r, gh = nar ? 20 : 30, yG = y1 - gh, x00 = r.d ? (nar ? 0.12 : 0.13) * W : (nar ? 0.2 : 0.24) * W, s = Math.min((yG - y0 - (nar ? 30 : 42)) / r.h, (W - x00 - (nar ? 26 : 44)) / (r.d + r.x)), hp = r.h * s, yJ = yG - hp, kp = nar ? 17 : 25, xl = x00 + r.d * s, xs = r.d ? x00 : null; J.t += dt;
  /* the flight: t is the time since the jet was over the start, sped up so that the boom comes about four seconds later */
  const rate = Math.max(1, r.tb / 3.7), t0 = -(xs === null ? xl : xs) / s / r.v - 0.2 * rate, playing = J.st !== 'think', now = playing ? t0 + J.t * rate : 0, px = (xs === null ? xl : xs) + r.v * now * s, tanT = Math.tan(r.theta), since = playing ? (now - r.tb) / rate : -1;
  J.since = playing ? since : undefined; if (playing && !J.told && (J.won ? since >= 0.7 : spilled(r, now, since, rate))) landed(); if (J.st === 'play' && since > (J.won ? 1.2 : 3.8)) { if (J.won) J.st = 'won'; else calm(); }
  if (playing) sounds(r, now, since, rate);
  x.save(); x.beginPath(); x.rect(0, y0, W, y1 - y0); x.clip(); Game.put(x, Game.sheet(x, 'town', [r.n, xs === null ? 0 : xs.toFixed(1), xl.toFixed(1)].join(), W, H, g => townScene(g, L, yG, r, xs, xl)), 0, 0);
  const hits = a => { const u = playing ? (px - hp / tanT - a) / s / r.v / rate : -1; return u > 0 && u < 0.5 && !reduce ? Math.sin(u / 0.5 * Math.PI) : 0; };
  if (playing) {
    /* wave fronts, then the cone's edge, drawn from the same speeds */
    x.save(); x.beginPath(); x.rect(0, y0, W, yG - y0); x.clip(); x.lineWidth = nar ? 1.3 : 1.7; const P = 30 / s / r.v * (nar ? 0.8 : 1); for (let i = Math.floor(now / P), n = 0; n < 60; i--, n++) { const R = r.sv * (now - i * P) * s, a = clamp(0.8 - R / (W * 0.75), 0, 1); if (a < 0.03) break; x.strokeStyle = `rgba(255,255,255,${a.toFixed(3)})`; x.beginPath(); x.arc((xs === null ? xl : xs) + r.v * i * P * s, yJ, R, 0, TAU); x.stroke(); }
    for (const [c, w] of [[INK, nar ? 5 : 6], ['#ff5a6a', nar ? 2.4 : 3]]) { x.strokeStyle = c; x.lineWidth = w; x.lineJoin = 'round'; x.beginPath(); x.moveTo(px - 2 * hp / tanT, yJ + 2 * hp); x.lineTo(px, yJ); x.lineTo(px - 2 * hp / tanT, yJ - 2 * hp); x.stroke(); } x.restore();
  }
  /* two dogs, on both sides of him where there is room: the cone's edge gets to each at its own moment */
  const dl = xl - (nar ? 50 : 92), dr = xl + (nar ? 76 : 150); J.dogs = (xs === null || dl > xs + (nar ? 46 : 74) ? [dl, dr] : [dr, W * 0.9]).map((a, i) => { const u = playing ? (px - hp / tanT - a) / s / r.v / rate : -9; if (playing) barks('dog' + i, u); dog(x, a, yG + gh * (i ? 0.62 : 0.52), nar ? 15 : 21, a < xl ? 1 : -1, jumps(u), mouth(u)); return u; });
  cafe(x, xl, yG + gh * 0.55, kp, hits(xl));
  const z = nar ? 13 : 16, lab = (t, a, b, o = {}) => Game.label(x, t, a, b, { s: z, ...o }), dash = (a, b, c, d, col = '#fff') => { x.save(); x.setLineDash([6, 5]); x.lineWidth = 4; x.strokeStyle = 'rgba(20,32,46,.55)'; x.beginPath(); x.moveTo(a, b); x.lineTo(c, d); x.stroke(); x.lineWidth = 2; x.strokeStyle = col; x.beginPath(); x.moveTo(a, b); x.lineTo(c, d); x.stroke(); x.restore(); };
  const top = yG + gh * 0.55 - 1.95 * kp;
  if (J.st === 'think') {
    const sketch = r.n === 2 || r.n === 3, jx = sketch ? xl + r.x * s : xs === null ? xl : xs;
    dash(xl, yJ, xl, top); if (xs !== null) { dash(xs, yJ, xs, yG - (nar ? 26 : 40)); }
    if (sketch) { dash(xl, yJ, jx - 4.6 * (nar ? 8 : 12), yJ); x.save(); x.beginPath(); x.rect(0, y0, W, yG - y0); x.clip(); for (const [c, w] of [[INK, nar ? 5 : 6], ['#ff5a6a', nar ? 2.4 : 3]]) { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.moveTo(jx, yJ); x.lineTo(xl, yG); x.stroke(); } x.restore(); const q = nar ? 8 : 11; x.strokeStyle = '#fff'; x.lineWidth = 2; x.beginPath(); x.moveTo(xl + q, yJ); x.lineTo(xl + q, yJ + q); x.lineTo(xl, yJ + q); x.stroke();
      const R = nar ? 52 : 80; x.lineWidth = 2.5; x.strokeStyle = '#ffd60a'; x.beginPath(); x.arc(jx, yJ, R, Math.PI - r.theta, Math.PI); x.stroke(); const am = Math.PI - r.theta / 2; lab('θ', jx + (R - 16) * Math.cos(am), yJ - (R - 16) * -Math.sin(am), { c: '#ffe04a', s: z + 1 }); lab('x', (xl + jx) / 2 - 10, yJ - (nar ? 13 : 17)); }
    if (r.n > 1) lab('h', xl - (nar ? 11 : 14), (yJ + top) / 2 + (xs !== null ? 8 : 0)); if (xs !== null) { dash(xs + 4, yJ + (nar ? 20 : 28), xl - 4, yJ + (nar ? 20 : 28)); lab('d', (xs + xl) / 2, yJ + (nar ? 33 : 44)); }
    jet(x, jx + (nar ? 10 : 16), yJ, nar ? 8 : 12); lab(sketch ? 'The moment the boom arrives' : r.d ? 't = 0, over the school' : r.n === 1 ? 'Right overhead: no boom yet' : 't = 0, right overhead', sketch ? Math.min(jx, W - (nar ? 104 : 130)) : (r.d ? xl + (nar ? 82 : 104) : jx + (nar ? 118 : 150)), sketch ? y1 - (nar ? 64 : 92) : yJ + (nar ? 0 : 0), { s: nar ? 12 : 14 });
  } else { jet(x, px, yJ, nar ? 8 : 12); const qx = xl + 1.5 * kp, qy = top - 0.15 * kp; if (px > 0 && px - (qy - 10 - yJ) / tanT < qx - 6) lab(px > xl ? 'Past him, still quiet' : 'Still quiet', qx, qy, { a: 'left', s: nar ? 12 : 14 }); if (since >= 0 && since < 1.1) lab('BOOM!', clamp(xl, 50, W - 60), top - (nar ? 14 : 20), { s: nar ? 20 : 28, c: '#ffe04a' }); }
  x.restore();
  close2(x, L, r, now, since, playing, rate); notes(x, L, jetItems(r), nar ? 132 : 250);
}
/* the camera on his table: the mug, the lid and the boom */
function close2(x, L, r, now, since, playing, rate) {
  const { nar, y1, foot, H } = L, w = nar ? 132 : 250, k = foot / 1.14, px = nar ? 46 : 96, py = H + 0.8 * k, hold = J.hold || HOLD, lid = playing && J.lid !== null ? Math.min(ease((now - (J.lid - hold)) / rate / 0.1 + 1), ease(((J.lid + hold) - now) / rate / 0.12 + 1)) : 0;
  const wet = playing && since > 0 && !J.won, hit = since > 0 ? Math.exp(-since * 3.2) : 0, shake = reduce ? 0 : hit * Math.sin(since * 55) * 0.022; x.save(); x.beginPath(); x.rect(0, y1, w, H - y1); x.clip();
  flat(x, '#7fae9b', 0, y1, w, foot); flat(x, '#6f9f8c', 0, y1 + foot * 0.52, w, foot); x.strokeStyle = '#649381'; x.lineWidth = 1.5; x.beginPath(); for (let a = 12; a < w; a += nar ? 22 : 30) { x.moveTo(a, y1 + foot * 0.52); x.lineTo(a, H); } x.stroke(); flat(x, '#5b8977', 0, y1 + foot * 0.5, w, 3);
  /* table */
  const tb = H - 0.12 * k, mx = px + 0.62 * k + shake * k, mh = 0.17, mt = tb - mh * k; 
  const a = mix(60, 33, lid), b = mix(88, 74, lid), arms = [18, -10, a, b], done = J.told && J.won, mood = wet ? since < 1.5 ? 'wow' : 'sad' : playing && since > 0 ? 'glee' : playing && lid > 0.5 ? 'shut' : 'calm';
  person(x, px + shake * k * 0.4, py + 0.0 * k, k, { li: true, bust: true, arms, mood, hair: playing && since > 0 && since < 1.2 ? 'up' : 'dry', wet: wet ? clamp((since - 0.18) * 1.6, 0, 1) : 0, look: playing && since < 0 ? 0.6 : 0, nod: playing && lid > 0.5 ? 3 : 0, gear: (s, h) => { if (s < 0) return; J.at = [px + h[0] * k, py + h[1] * k]; } });
  flat(x, '#c98242', 0, tb, w, H - tb); flat(x, '#a96a33', 0, tb, w, 2.5); flat(x, '#b5743a', 0, tb + (H - tb) * 0.55, w, 1.5);
  const bump = reduce ? 0 : hit * Math.abs(Math.sin(since * 26)) * 0.05 * k; at(x, mx, tb - bump, k, () => art(x, [['M.085 -.14Q.17 -.15 .165 -.085Q.155 -.03 .08 -.04', 0, INK, 0.062], ['M.085 -.14Q.17 -.15 .165 -.085Q.155 -.03 .08 -.04', 0, '#fff', 0.03], ['M-.1 -.17L.1 -.17L.085 -.02Q.08 0 .06 0L-.06 0Q-.08 0 -.085 -.02Z', '#fff', INK], ['M-.1 -.17Q0 -.2 .1 -.17Q0 -.14 -.1 -.17Z', '#7a4a2b', INK], ['M-.05 -.09L-.02 -.09M.02 -.09L.05 -.09M-.03 -.05Q0 -.03 .03 -.05', 0, INK, 0.014]], k), shake * 3);
  if (!playing || since < 0) { x.strokeStyle = 'rgba(255,255,255,.75)'; x.lineWidth = nar ? 2 : 2.6; x.lineCap = 'round'; if (lid < 0.3) for (const q of [-0.035, 0.035]) { const u = reduce ? 0 : performance.now() / 500; x.beginPath(); for (let i = 0; i <= 8; i++) x[i ? 'lineTo' : 'moveTo'](mx + (q + 0.014 * Math.sin(i * 0.9 + u + q * 40)) * k, mt - (0.03 + i * 0.012) * k); x.stroke(); } }
  /* the lid, in his fingers */
  { const [ha, hb] = J.at, over = mix(hb + 0.045 * k, mt - bump - 0.012 * k, lid), lx = mix(ha + 0.03 * k, mx, lid); at(x, lx, over, k, () => art(x, [['M-.115 .012L-.115 -.012Q-.1 -.045 0 -.05Q.1 -.045 .115 -.012L.115 .012Z', '#d64550', INK], ['M-.02 -.048L-.02 -.07L.02 -.07L.02 -.048Z', '#a5313c', INK]], k)); }
  /* coffee in the air: each drop flies on its own arc */
  if (wet && since < 1.4) { const Rr = seeded(5); for (let i = 0; i < 16; i++) { const vx = (Rr() - 0.78) * 1.5, vy = 1.5 + 1.1 * Rr(), q = 0.014 + 0.022 * Rr(), u = since * 1.15, a1 = mx + vx * u * k, b1 = mt - (vy * u - 4.9 * u * u) * k; if (b1 > tb) continue; x.fillStyle = '#8a5733'; x.strokeStyle = INK; x.lineWidth = 1.2; x.beginPath(); x.ellipse(a1, b1, q * k, q * k * 1.25, Math.atan2(vx, vy - 9.8 * u), 0, TAU); x.fill(); x.stroke(); } }
  if (wet && since > 0.5) at(x, mx - 0.16 * k, tb + 0.05 * k, k, () => art(x, [['M-.2 0Q-.18 -.03 -.05 -.028Q.05 -.04 .16 -.02Q.24 0 .14 .02Q0 .04 -.12 .025Q-.2 .02 -.2 0Z', '#8a5733', INK]], k));
  x.strokeStyle = '#33415c'; x.lineWidth = 3; x.strokeRect(1, y1 + 1, w - 2, H - y1 - 2); x.restore();
}
/* ====================================================================== the panel */
const put = h => { $('gout').innerHTML = h; $('gout').hidden = !h; }, clearOut = () => put(''), tell = t => put(t ? `<p class="try">${t}</p>` : ''),
  show = (title, a) => put(`<p class="formula"><b>${title}</b><br>${a.map(q => window.keepEq ? keepEq(q) : q).join('<br>')}</p>`);
window.INTRO = { t: 'Save the Coffee', c: '#ffb35c', goal: 'Cover Mr. Li’s coffee just as the sonic boom arrives.',
  e: '<path d="M2 12L44 6 14 34z" fill="#ff5a6a" stroke="#0f1520" stroke-width="2.200"/><path d="M58 5L38 2l5 5-4 5z" fill="#fff" stroke="#0f1520" stroke-width="2.200"/><path d="M45 38h4a6 6 0 0 1 0 12h-4" fill="none" stroke="#0f1520" stroke-width="3"/><path d="M20 34h26v14a8 8 0 0 1-8 8H28a8 8 0 0 1-8-8z" fill="#fff" stroke="#0f1520" stroke-width="2.400"/><path d="M17 28q16-7 32 0v6H17z" fill="#d64550" stroke="#0f1520" stroke-width="2.400"/><path d="M27 43h.01M38 43h.01M29 48q3.500 3 7 0" stroke="#0f1520" stroke-width="2.600" fill="none"/>',
  steps: ['Read the numbers under the picture.', 'Work out the jet’s Mach number, or the time the boom takes to reach him. Then type it in or use the slider.', 'Press <b>Set the alarm</b> or <b>Cover it</b>. He can only hold the lid down for one second.'] };
$('ggo').onclick = () => { if (J.st === 'won' || J.won && J.told) { J.won = false; return jetRound(); } if (J.st === 'play') { if (J.told) calm(); return; } if (performance.now() - J.calm < 500) return; /* a press that was meant for Try again */ cover(+$(J.n === 1 ? 'gm' : 'gt').value); };
$('gre').onclick = () => { if (J.st === 'won') { J.t = 0; J.st = 'play'; J.told = true; } };
$('gnew').onclick = () => { if (J.st === 'play' && !J.told) return; J.n--; jetRound(); };
Levels.choose(n => { if (typeof FX !== 'undefined' && FX) FX.cut(); J.won = false; J.n = n; jetRound(); }, () => J.n - 1);
/* an empty box at the start of each round, so that nobody hands in the last answer again */
const wipe = () => { if (!G.blank || !window.Typed || !document.querySelector('.ty-on')) return; G.blank = false; Typed.boxes.forEach(b => { b.e.value = ''; b.tell(''); }); };
jetRound();
Game.setup({ canvas: 'c6', aria: 'The game. A supersonic jet flies over Mr. Li, who is having coffee. The numbers are listed under the picture and the question is beside it.', leave() { if (FX) FX.cut(); if (J.st === 'play') { calm(); J.calm = 0; } },
  draw(dt) { const { x, W, H, nar } = Kit.fit($('c6'), 0.62, 1, 600), L = layout(W, H, nar); wipe(); $('gre').hidden = J.st !== 'won'; drawCoffee(dt, x, L); Game.banner(x, W, nar, L.strip); } });
window.CoffeeGame = { J, G, newJet, HOLD };
}
