/* Quiz for A ball on a bus (SPH4U 3.1): what an observer on the platform sees, what one on the bus sees, and which forces each one draws.
   A string that hangs still in the bus leans by tan A = a/g, toward the back when the bus speeds up. */
{
const { C, TAU, clamp, mix, back, txt, line, arrow, disc, rr, reduce } = Kit, { boxes, fbd, ease, tag } = Quiz.art, { sheet, path, box } = Scenery, FIC = '#e2b8ff', CT = C.GN, CG = C.OR, G = 9.81, EDGE = '#dfe7f2', INK = '#0b1220', LI = People.LI;
const LEAN = 0.42, ACC = G * Math.tan(LEAN); /* the string's lean when speeding up or braking, in radians */
/* The bus, its rider, the street and the balls are drawn as on the page's own picture. In metres from the middle of the floor: the cabin reaches HALF to each side,
   the body from -TAIL to NOSE, the floor is LOW above the road. */
const HALF = 3, PAD = 0.24, CEIL = 2.3, LOW = 0.86, TOP = 2.52, TAIL = HALF + 0.38, NOSE = HALF + 1.28, LEN = 2 * NOSE, R = 0.22, END = HALF - PAD - R, SEAT = -1.12, HANG = 0.45, CORD = 1.15, WIN = [[-2.72, 1.62], [-0.86, 1.72], [1.1, 1.62]], WY = [0.98, 1.92], WHEELS = [-HALF + 0.95, HALF + 0.42];
const fill = (x, c) => { x.fillStyle = c; x.fill(); }, edge = (x, c, w) => { x.strokeStyle = c; x.lineWidth = w; x.stroke(); }, zoom = x => Math.abs(x.getTransform().a);
const put = (x, c, px, py) => { const s = zoom(x); x.drawImage(c, px, py, c.width / s, c.height / s); };
const tile = (x, c, px, py, W) => { const m = x.getTransform(), s = m.a, w = c.width; let a = Math.round(px * s) % w; if (a > 0) a -= w; x.save(); x.setTransform(1, 0, 0, 1, 0, 0); for (; a < W * s; a += w) x.drawImage(c, Math.round(m.e) + a, Math.round(m.f + py * s)); x.restore(); };

/* ---------- the street: evening sky and hills, trees, houses and lamps, and the road, whose wheels' line is y; slide: metres that the camera has moved */
const PER = 36;
function street(x, W, y, k, slide = 0, y0 = 0) {
  const s = zoom(x), h = y - 6 - y0, id = [Math.round(W), Math.round(h), k.toFixed(1)].join(); put(x, sheet('qsky', id, W, h, s, c => { const q = c.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#12213f'); q.addColorStop(1, '#2f4d78'); c.fillStyle = q; c.fillRect(0, 0, W, h); }), 0, y0);
  const P = Math.round(k * 16 * s) / s; tile(x, sheet('qhill', id, P, h, s, c => { for (const [am, up, col, n, p] of [[0.9, 1.5, '#243d63', 2, 0], [0.6, 0.8, '#20384f', 3, 2]]) { c.beginPath(); c.moveTo(0, h); for (let i = 0; i <= 80; i++) c.lineTo(P * i / 80, h - k * (up + am * 0.5 * Math.sin(n * TAU * i / 80 + p))); c.lineTo(P, h); c.closePath(); fill(c, col); } }), -((slide * k * 0.08) % P), y0, W);
  const kk = k * 0.72, Q = Math.round(PER * kk * s) / s, z = kk * 5.6; x.save(); x.beginPath(); x.rect(0, y0, W, y - y0); x.clip();
  tile(x, sheet('qnear', id, Q, z, s, c => {
    c.translate(0, z); c.scale(kk, kk); const px = 1 / kk, e = '#3f5578'; c.fillStyle = '#24473c'; c.fillRect(0, -0.32, PER, 0.32);
    const tree = (a, z) => { box(c, a - 0.11 * z, -1.7 * z, 0.22 * z, 1.5 * z, 0); fill(c, '#37404e'); c.beginPath(); for (const [u, v, r] of [[-0.55, -2, 0.72], [0.55, -2, 0.72], [0, -2.75, 0.85]]) { c.moveTo(a + (u + r) * z, v * z); c.arc(a + u * z, v * z, r * z, 0, TAU); } edge(c, '#31565f', 2.4 * px); fill(c, '#234450'); };
    const house = (a, w, wall, roof) => { box(c, a, -2.5, w, 2.3, 0); fill(c, wall); edge(c, e, 1.2 * px); path(c, [[a - 0.35, -2.5], [a + w / 2, -4.1], [a + w + 0.35, -2.5]], true); fill(c, roof); edge(c, e, 1.2 * px); for (const q of [0.14, 0.62]) { box(c, a + w * q, -1.95, w * 0.24, 0.8, 0); fill(c, '#8d7d56'); edge(c, '#22304a', px); } box(c, a + w * 0.44, -1.35, w * 0.13, 1.15, 0); fill(c, '#22304a'); };
    const lamp = a => { c.beginPath(); c.moveTo(a, -0.2); c.lineTo(a, -3.6); c.quadraticCurveTo(a, -4.1, a + 0.8, -4.1); edge(c, '#5a6b8a', 0.09); box(c, a + 0.55, -4.16, 0.6, 0.16, 0.06); fill(c, '#d9c48e'); };
    tree(1.4, 0.9); house(4, 4.2, '#33405c', '#40354a'); tree(11, 1); lamp(14); tree(17.6, 0.8); house(21, 3.8, '#363c56', '#2f3f5e'); tree(28, 1.05); lamp(31); tree(33.6, 0.85);
  }), -((slide * kk) % Q), y - 7 - z, W); x.restore();
}
function road(x, W, y, h, k, slide = 0) {
  x.fillStyle = '#6d7c95'; x.fillRect(0, y - 10, W, 3); x.fillStyle = '#303b50'; x.fillRect(0, y - 7, W, 13); x.fillStyle = '#131d30'; x.fillRect(0, y + 6, W, h - 6); x.fillStyle = '#8c9ab1'; x.fillRect(0, y + 5, W, 1.6);
  x.fillStyle = 'rgba(232,206,120,.8)'; const P = 3 * k; for (let a = k - (((slide * k) % P) + P) % P - P; a < W; a += P) x.fillRect(a, y + 1, 1.35 * k, 2);
}

/* ---------- the balls: a wooden one on a string, a beach ball on the floor */
const wood = (x, p, r) => { disc(x, ...p, r, '#c8935a', '#fff', 1.8); x.fillStyle = '#8d5f33'; for (const [a, b] of [[-0.4, -0.2], [0.25, -0.45], [0.4, 0.25], [-0.15, 0.4]]) { x.beginPath(); x.arc(p[0] + a * r, p[1] + b * r, Math.max(0.8, r * 0.13), 0, TAU); x.fill(); } };
const beach = (x, p, r, an = 0) => { disc(x, ...p, r, '#ffcf24', null); x.save(); x.beginPath(); x.arc(...p, r, 0, TAU); x.clip(); x.translate(...p); x.rotate(an); x.fillStyle = '#e4572e'; for (let i = 0; i < 3; i++) { x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, r, i * TAU / 3, i * TAU / 3 + TAU / 6); x.closePath(); x.fill(); } x.restore(); if (r >= 9) disc(x, ...p, r * 0.22, '#fff', INK, 0.8); disc(x, ...p, r, 'rgba(0,0,0,0)', '#fff', r < 9 ? 1.3 : 1.8); };
const hung = (x, h, p, r) => { line(x, [h, [h[0], p[1] + r * 1.7]], 'rgba(233,238,246,.55)', 1.2, [4, 4]); line(x, [h, p], INK, 3.6); line(x, [h, p], '#fff', 1.8); disc(x, ...h, Math.max(2.4, r * 0.27), '#8fa0ba', INK, 1); wood(x, p, r); };

/* ---------- the bus, cut open, or with its curtains closed */
function body(c, k, shut) {
  const px = 1 / k, shell = () => path(c, [[-TAIL + 0.08, 0.62], [-TAIL, -2.2], [-TAIL, -TOP, -TAIL + 0.33, -TOP], [NOSE - 0.78, -TOP], [NOSE - 0.5, -TOP, NOSE - 0.4, -2.3], [NOSE - 0.08, -1.05], [NOSE, -0.7, NOSE, -0.3], [NOSE - 0.02, 0.62]], true);
  shell(); fill(c, '#c03a48'); c.save(); shell(); c.clip(); c.fillStyle = '#8f2835'; c.fillRect(-TAIL - 1, -TOP, LEN + 2, 0.12); c.fillStyle = '#16233a'; c.fillRect(-TAIL - 1, 0.02, LEN + 2, 0.8); c.fillStyle = '#e9eef6'; c.fillRect(-TAIL - 1, -0.03, LEN + 2, 0.06); c.restore();
  if (shut) { c.fillStyle = '#a5303d'; c.fillRect(-TAIL + 0.03, -0.72, TAIL + HALF, 0.05); for (const [a, w] of WIN) { c.save(); box(c, a, -WY[1] - 0.12, w, WY[1] - WY[0] + 0.12, 0.12); c.clip(); const n = 12; for (let i = 0; i < n; i++) { c.fillStyle = i % 2 ? '#d8c79e' : '#bfae86'; c.fillRect(a + i * w / n, -CEIL, w / n + 0.01, 2); } c.fillStyle = 'rgba(20,30,52,.28)'; c.fillRect(a, -CEIL, w, 0.36); c.restore(); box(c, a, -WY[1] - 0.12, w, WY[1] - WY[0] + 0.12, 0.12); edge(c, EDGE, 1.3 * px); } }
  else {
    c.save(); c.beginPath(); c.rect(-HALF, -CEIL, 2 * HALF, CEIL); c.clip(); c.clearRect(-HALF, -CEIL, 2 * HALF, CEIL);
    c.fillStyle = '#33435f'; c.fillRect(-HALF, -CEIL, 2 * HALF, CEIL); c.fillStyle = '#2a3851'; c.fillRect(-HALF, -0.8, 2 * HALF, 0.8); c.fillStyle = '#4a5d7e'; c.fillRect(-HALF, -0.83, 2 * HALF, 0.05); c.fillStyle = '#3d4f6e'; c.fillRect(-HALF, -CEIL, 2 * HALF, 0.14);
    for (const [a, w] of WIN) { c.save(); box(c, a, -WY[1], w, WY[1] - WY[0], 0.12); c.clip(); c.clearRect(a, -WY[1], w, WY[1] - WY[0]); c.fillStyle = 'rgba(20,34,60,.2)'; c.fillRect(a, -WY[1], w, 1); c.restore(); box(c, a, -WY[1], w, WY[1] - WY[0], 0.12); edge(c, '#8fa3c2', Math.max(1.3 * px, 0.028)); }
    { const p = q => q.map(z => z.length === 4 ? [z[0] + SEAT, -z[1], z[2] + SEAT, -z[3]] : [z[0] + SEAT, -z[1]]); c.lineCap = 'round'; path(c, p([[-0.02, 0.4], [-0.06, 0.02]])); edge(c, '#8191ab', 0.06); path(c, p([[0.3, 0.4], [0.34, 0.02]])); edge(c, '#8191ab', 0.06);
      path(c, p([[-0.2, 0.42], [-0.34, 1.12], [-0.33, 1.2, -0.25, 1.2], [-0.17, 1.2, -0.15, 1.12], [-0.02, 0.56]]), true); fill(c, '#3f66b0'); edge(c, EDGE, Math.max(1.1 * px, 0.018)); path(c, p([[-0.2, 0.42], [-0.18, 0.56], [0.4, 0.58], [0.48, 0.56, 0.46, 0.46], [0.44, 0.38], [-0.14, 0.38]]), true); fill(c, '#35579a'); edge(c, EDGE, Math.max(1.1 * px, 0.018)); }
    c.restore(); c.beginPath(); c.rect(-HALF, -CEIL, 2 * HALF, CEIL); edge(c, INK, 2.4 * px);
  }
  path(c, [[HALF + 0.16, -2.12], [NOSE - 0.66, -2.12], [NOSE - 0.58, -2.1, NOSE - 0.54, -2], [NOSE - 0.3, -0.98], [HALF + 0.16, -0.98]], true); fill(c, '#22385a'); edge(c, EDGE, 1.3 * px); shell(); edge(c, EDGE, 1.7 * px);
  for (const a of WHEELS) { c.beginPath(); c.arc(a, 0.48, 0.43, Math.PI, 0); c.lineTo(a + 0.43, 0.66); c.lineTo(a - 0.43, 0.66); c.closePath(); fill(c, '#0a111e'); }
}
const cuffed = (x, kn, an, d, w, col, e, draw) => { const l = Math.hypot(an[0] - kn[0], an[1] - kn[1]) || 1, u = (an[0] - kn[0]) / l, v = (an[1] - kn[1]) / l, P = (s, t) => [an[0] - u * s - v * t, an[1] - v * s + u * t], b = w * 0.8 + e; x.save(); x.beginPath(); x.rect(-1e4, -1e4, 2e4, 2e4); [P(d, -b), P(d, b), P(-3 * w, b), P(-3 * w, -b)].forEach((q, i) => x[i ? 'lineTo' : 'moveTo'](...q)); x.closePath(); x.clip('evenodd'); draw(); x.restore(); x.strokeStyle = col; x.lineWidth = e; x.lineCap = 'butt'; x.beginPath(); x.moveTo(...P(d - e / 2, -w / 2 - e)); x.lineTo(...P(d - e / 2, w / 2 + e)); x.stroke(); x.lineCap = 'round'; };
/* Mr. Li on his seat, with both legs, socks, shoes, an arm and a hand; he looks at the ball */
function rider(x, k, ball, mood) {
  const P = (a, b) => [a * k, -b * k], A = SEAT, e = Math.max(1, k * 0.018), limb = (p, w0, w1, c) => People.limb(x, p, w0 * k, w1 * k, c, People.EDGE, e);
  const shoe = (a, c) => { path(x, [P(a - 0.07, 0.02), P(a - 0.08, 0.12), P(a + 0.05, 0.13), [...P(a + 0.19, 0.11), ...P(a + 0.18, 0.02)]], true); x.lineJoin = 'round'; edge(x, People.EDGE, 2 * e); fill(x, c); };
  const leg = (hip, kn, an, w0, w1, col, sock, a, c) => { limb([P(mix(an[0], kn[0], 0.4), mix(an[1], kn[1], 0.4)), P(...an)], 0.085, 0.085, sock); shoe(a, c); cuffed(x, P(...kn), P(...an), 0.075 * k, w1 * k * 1.06, People.EDGE, e, () => limb([P(...hip), P(...kn), P(...an)], w0, w1, col)); };
  leg([A + 0.05, 0.64], [A + 0.48, 0.66], [A + 0.56, 0.14], 0.17, 0.11, LI.farPants, '#d5dce6', A + 0.55, '#6d432a'); leg([A + 0.02, 0.62], [A + 0.42, 0.63], [A + 0.45, 0.14], 0.18, 0.12, LI.pants, '#fbfcfe', A + 0.44, LI.shoe); limb([P(A - 0.06, 1.12), P(A - 0.05, 1.24)], 0.13, 0.12, People.SKIN);
  path(x, [P(A - 0.1, 0.56), [...P(A - 0.24, 0.8), ...P(A - 0.2, 1.08)], [...P(A - 0.16, 1.17), ...P(A - 0.03, 1.17)], [...P(A + 0.08, 1.12), ...P(A + 0.1, 0.95)], P(A + 0.12, 0.56)], true); x.lineJoin = 'round'; edge(x, People.EDGE, 2 * e); fill(x, LI.top);
  { const c = P(A - 0.01, 1.36), d = ball[0] < c[0] ? -1 : 1, t = clamp(Math.atan2(ball[1] - c[1], Math.abs(ball[0] - c[0])), -0.3, 0.55); x.save(); x.translate(...c); x.rotate(d * t); People.head(x, 0, 0, 0.155 * k, d, { li: true, mood }); x.restore(); }
  disc(x, ...P(A + 0.34, 0.74), 0.06 * k + e / 2, People.SKIN, People.EDGE, e); limb([P(A - 0.06, 1.06), P(A + 0.02, 0.82), P(A + 0.28, 0.75)], 0.13, 0.095, LI.top);
}
/* the middle of the bus over (X, Y) on the road, k pixels a metre; it faces right for d = 1.
   o.roll: metres driven; o.lean: the string's lean toward the back; o.q: place of a ball on the floor (forward is +), o.spin false: it slides; o.drop: height of a falling ball, o.clip: its holder; o.shut: curtains; o.brake: the brake light */
function bus(x, X, Y, k, d, o = {}) {
  const s = zoom(x), m = 4, B = [TAIL + 0.2, NOSE + 0.2, TOP + 0.2, 0.8], n = 'qbus' + (o.shut ? 1 : 0); x.save(); x.translate(X, Y - LOW * k); x.scale(d, 1);
  put(x, sheet(n, '', (B[0] + B[1]) * k + 2 * m, (B[2] + B[3]) * k + 2 * m, s, c => { c.translate(m + B[0] * k, m + B[2] * k); c.scale(k, k); body(c, k, o.shut); }), -B[0] * k - m, -B[2] * k - m);
  { const e = [(HALF + 0.42) * k, -1.42 * k]; x.save(); path(x, [[(HALF + 0.17) * k, -2.1 * k], [(NOSE - 0.56) * k, -2.1 * k], [(NOSE - 0.31) * k, -0.99 * k], [(HALF + 0.17) * k, -0.99 * k]], true); x.clip(); People.limb(x, [[e[0] - 0.02 * k, e[1] + 0.6 * k], [e[0] - 0.02 * k, e[1] + 0.28 * k]], 0.42 * k, 0.3 * k, '#5b6b84', People.EDGE, 1); People.head(x, ...e, 0.14 * k, 1, { hair: '#4a3322', mood: 'flat' }); x.restore(); }
  for (const a of WHEELS) { const p = [a * k, 0.48 * k], r = 0.38 * k, an = (o.roll || 0) / 0.38; disc(x, ...p, r, '#0d1422', EDGE, 1.3); disc(x, ...p, r * 0.6, '#93a3bd', INK, 1); x.strokeStyle = '#2c3950'; x.lineWidth = Math.max(1, r * 0.13); x.beginPath(); for (let i = 0; i < 5; i++) { x.moveTo(...p); x.lineTo(p[0] + r * 0.55 * Math.cos(an + i * TAU / 5), p[1] + r * 0.55 * Math.sin(an + i * TAU / 5)); } x.stroke(); disc(x, ...p, r * 0.16, EDGE, null); }
  { const t = [(-TAIL + 0.06) * k, -0.5 * k], on = o.brake; if (on) { const q = x.createRadialGradient(...t, 0, ...t, 0.45 * k); q.addColorStop(0, 'rgba(255,70,70,.75)'); q.addColorStop(1, 'rgba(255,70,70,0)'); x.fillStyle = q; x.beginPath(); x.arc(...t, 0.45 * k, 0, TAU); x.fill(); } box(x, t[0] - 0.06 * k, t[1] - 0.22 * k, 0.16 * k, 0.44 * k, 2); fill(x, on ? '#ff5252' : '#7a2430'); edge(x, EDGE, 1); box(x, (NOSE - 0.23) * k, -0.42 * k, 0.2 * k, 0.24 * k, 2); fill(x, '#ffe9a8'); edge(x, EDGE, 1); }
  if (!o.shut) {
    const h = [HANG * k, -(CEIL - 0.1) * k], b = o.lean !== undefined ? [h[0] - CORD * k * Math.sin(o.lean), h[1] + CORD * k * Math.cos(o.lean)] : o.q !== undefined ? [o.q * k, -(R + (o.drop || 0)) * k] : [1.2 * k, -0.8 * k]; rider(x, k, b, o.mood || 'smile');
    for (const q of [-1, 1]) { const a = q * HALF * k, w = PAD * k; x.beginPath(); x.moveTo(a, -0.02 * k); x.lineTo(a, -0.72 * k); x.lineTo(a - q * w, -0.72 * k); x.lineTo(a - q * w, -0.02 * k); x.closePath(); x.lineJoin = 'round'; fill(x, '#7d4327'); edge(x, '#e8b48c', 1.4); }
    if (o.clip !== undefined) { const c = [o.q * k, -(R * 2 + o.clip) * k], z = o.open ? 0.13 : 0.07; line(x, [[c[0], -(CEIL - 0.06) * k], [c[0], c[1] - 0.08 * k]], '#8fa0ba', Math.max(2, 0.05 * k)); for (const q of [-1, 1]) line(x, [[c[0], c[1] - 0.1 * k], [c[0] + q * 0.13 * k, c[1] - 0.05 * k], [c[0] + q * (z + 0.08) * k, c[1] + 0.09 * k]], '#c9d3e2', Math.max(1.6, 0.04 * k)); }
    if (o.lean !== undefined) hung(x, h, b, 0.16 * k); if (o.q !== undefined) beach(x, b, R * k, o.spin === false ? 0.35 : o.q / R);
  }
  x.restore();
}
/* how far across the picture (0 to 1) the bus is at u (0 to 1): steady, speeding up or slowing down */
const go = { steady: u => u, up: u => 0.2 * u + 0.8 * u * u, down: u => 1.8 * u - 0.8 * u * u, rest: () => 0.5 }, U0 = { steady: 0.5, up: 0.62, down: 0.38, rest: 0 }; /* where it starts, so that it stands in full view */
/* the bus going past again and again, and a dot on the road for its middle after equal times */
/* how far along its way the bus is, from 0 to 1. After an answer it comes by once and the moment is kept while all of the bus is still in the picture */
const along = (g, k, mode, T = 4.4) => { if (!g.done || reduce || mode === 'rest') return (g.done && !reduce ? U0[mode] : g.t / T + U0[mode]) % 1; const half = LEN * k / 2 + 8, far = (g.W - LEN * k / 2 - 12 + half) / (g.W + 2 * half); let e = 0; while (e < 1 && go[mode](e) < far) e += 0.005; return Math.min(e, g.a / T + U0[mode] - 0.16); };
function pass(g, Y, k, mode, d, o = {}) {
  const { x, W } = g, half = LEN * k / 2 + 8, at = u => { const f = mix(-half, W + half, go[mode](u)); return d > 0 ? f : W - f; }, u = along(g, k, mode, o.T), n = o.n || (g.nar ? 9 : 11);
  if (o.dots !== 0) { if (mode !== 'rest') for (let i = 0; i <= n; i++) { const a = at(i / n); if (a > 6 && a < W - 6) disc(x, a, Y + 17, 4, C.CY, null); } else disc(x, at(0), Y + 17, 4, C.CY, null); }
  const X = at(u); bus(x, X, Y, k, d, { roll: Math.abs(X - at(0)) / k, ...o.bus }); return X;
}
const NAME = { back: 'toward the back of the bus', none: 'straight down', front: 'toward the front of the bus' };
/* a piece of the cabin with the hanging ball, for an answer box; the front is on the side d */
const cab = (x, b, lean, d, nar) => { const y0 = b.y + 26, y1 = b.y + b.h - 26, h = y1 - y0, w = Math.min(b.w * 0.8, 190), a = b.cx - w / 2, L = h * 0.66, p0 = [b.cx, y0 + 5], p = [p0[0] - d * L * Math.sin(lean), p0[1] + L * Math.cos(lean)];
  x.fillStyle = '#33435f'; x.fillRect(a, y0, w, h); x.fillStyle = '#2a3851'; x.fillRect(a, y0 + h * 0.68, w, h * 0.32); x.fillStyle = '#4a5d7e'; x.fillRect(a, y0 + h * 0.66, w, 2.5); box(x, a + 8, y0 + h * 0.13, w - 16, h * 0.44, 6); fill(x, '#1f3355'); edge(x, '#8fa3c2', 1.6); x.fillStyle = '#8fa3c2'; x.fillRect(a, y0 - 1, w, 3); x.fillStyle = '#8c9ab1'; x.fillRect(a, y1 - 1, w, 3); hung(x, p0, p, nar ? 9 : 12);
  txt(x, 'front', b.cx + d * (w / 2 - 3), y1 + 13, { a: d > 0 ? 'right' : 'left', s: nar ? 13 : 14, w: 600, c: C.TM }); arrow(x, b.cx + d * (w / 2 - (nar ? 58 : 72)), y1 + 13, b.cx + d * (w / 2 - (nar ? 38 : 44)), y1 + 13, C.TM, 2.2); };
const zones = g => { const bh = g.H * (g.nar ? 0.4 : 0.44), yb = g.H - bh - (g.nar ? 8 : 12); return { bh, yb }; };

/* the observer on the platform in front of the road, as on the page's picture; and a dashed ring around the one whose view counts */
const tall = g => g.nar ? 48 : 66;
function platform(g, px, f, d) { const { x, W } = g; x.fillStyle = '#4a566e'; x.fillRect(0, f - 7, W, 16); x.fillStyle = '#d9ae4a'; x.fillRect(0, f - 7, W, 3); if (px > -40 && px < W + 40) People.stand(x, px, f, tall(g), d, { top: '#e0a800', pants: '#31508c', shoe: '#8a5530', hair: '#4a3322' }); }
const ring = (g, on, X, Y, k, d, px, f) => { const { x, nar } = g, h = tall(g), q = on ? [X + d * (SEAT - 0.01) * k, Y - (LOW + 1.36) * k] : [px, f - h * 0.875]; if (q[0] < -30 || q[0] > g.W + 30) return; x.save(); for (const [c, w, l] of [[INK, 5, []], [C.YE, 2.6, [5, 4]]]) { x.setLineDash(l); x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.arc(...q, (on ? 0.155 * k : h * 0.125) + (nar ? 6 : 8), 0, TAU); x.stroke(); } x.restore(); };
/* the street with a platform in front: scale, road, the platform's height, and the observer's place */
const duo = g => { const { W, nar } = g, { bh, yb } = zones(g), f = yb - 12, Y = f - (nar ? 34 : 44), k = Math.min(nar ? 31 : 40, W * 0.72 / LEN, (Y - 34) / (LOW + TOP)); return { bh, yb, k, Y, f, px: W * 0.5 }; };

Quiz.setup({
  note: 'Questions about what two observers see: one on the bus and one on the platform.',
  ask: [
    { id: 'tilt', make(r) {
      const mode = r.pick(['up', 'down', 'up', 'down', 'steady']), d = r.pick([1, -1]), order = r.mix(['back', 'none', 'front']), ans = { up: 'back', down: 'front', steady: 'none' }[mode], right = order.indexOf(ans), LN = { back: LEAN, none: 0, front: -LEAN };
      return { ask: 'How does the ball inside hang while the bus drives like this?', see: `A bus with its curtains closed drives to the ${d > 0 ? 'right' : 'left'}. Dots on the road show its place after equal times: ${{ up: 'they get farther apart', down: 'they get closer together', steady: 'they are evenly spaced' }[mode]}.`, spots: order.map(k => 'The string hangs ' + NAME[k]), right, end: 2, test: { mode, order },
        why: { up: 'The bus speeds up. The ball tends to keep its velocity, so it falls behind until the leaning string pulls it along.', down: 'The bus slows down. The ball tends to keep its velocity, so it swings forward until the leaning string holds it back.', steady: 'The dots are evenly spaced, so the velocity is constant. Then the ball hangs just as it does at rest.' }[mode],
        draw(g) { const { x, W, H, nar } = g, { bh, yb } = zones(g), k = nar ? 21 : Math.min(38, yb / 5.4), Y = yb - 36; back(x, W, H); street(x, W, Y, k); road(x, W, Y, 28, k); pass(g, Y, k, mode, d, { bus: { shut: !g.done, lean: LN[ans], brake: g.done && mode === 'down' } }); txt(x, 'one dot after each equal time', nar ? 12 : 18, nar ? 15 : 20, { s: nar ? 13.5 : 15, w: 600 }); boxes(g, yb, bh, 3, (i, b) => cab(x, b, LN[order[i]], d, nar), { right, max: 285 }); } }; } },

    { id: 'doing', make(r) {
      const mode = r.pick(['up', 'down', 'steady']), d = r.pick([1, -1]), keys = r.mix(['up', 'down', 'steady']), WORDS = { up: 'Speeding up', down: 'Slowing down', steady: 'Constant velocity' }, right = keys.indexOf(mode), ln = { up: LEAN, down: -LEAN, steady: 0 }[mode];
      return { ask: `This bus is moving to the ${d > 0 ? 'right' : 'left'}. What is it doing?`, see: `A bus that faces ${d > 0 ? 'right' : 'left'}. Inside, a ball hangs on a string ${ln ? 'that leans ' + (ln > 0 ? NAME.back : NAME.front) : 'straight down'}.`, spots: keys.map(m => WORDS[m]), right, end: 1.6, test: { ln, d, keys },
        why: { up: 'The string leans to the back, so its tension pulls the ball forward. The ball and the bus both gain speed.', down: 'The string leans to the front, so its tension pulls the ball backward. The ball and the bus both lose speed.', steady: 'The string hangs straight down, so nothing pulls the ball sideways. Its velocity stays constant.' }[mode],
        draw(g) { const { x, W, H, nar } = g, k = Math.min(W * 0.92 / LEN, H * 0.655 / (LOW + TOP)), Y = H * (nar ? 0.7 : 0.795), T = 3.2, u = g.done && !reduce ? (Math.max(0, g.a - 0.6) / T) % 1 : 0.5, fade = g.done && !reduce && g.a > 0.6 ? 1 : 0, S = 22, slide = fade ? S * go[mode](u) : 0; street(x, W, Y, k * 0.7, d * slide * 1.4); road(x, W, Y, H - Y, k, d * slide);
          { /* each choice with the dots that such a bus leaves after equal times */ const h = nar ? 72 : 58, w = nar ? 118 : 232, gap = nar ? 9 : 22, cy = H - h / 2 - (nar ? 10 : 9); keys.forEach((m, i) => { const px = W / 2 + (i - 1) * (w + gap); if (g.done && i !== right && i !== g.pick) return; x.save(); if (g.done && i !== right) x.globalAlpha = 0.6; box(x, px - w / 2, cy - h / 2, w, h, 12); fill(x, '#1a2338'); const n = nar ? 5 : 7, l = w * 0.4; for (let j = 0; j <= n; j++) { const f = l * (2 * go[m](j / n) - 1); disc(x, px + d * f, cy - h * 0.23, nar ? 3.4 : 4, C.CY, null); } const s = nar ? 14 : 17; if (nar && m === 'steady') ['Constant', 'velocity'].forEach((t, j) => txt(x, t, px, cy + 6 + j * 17, { a: 'center', s, w: 700 })); else txt(x, WORDS[m], px, cy + (nar ? 14 : 12), { a: 'center', s, w: 700 }); x.restore(); g.spot(i, px, cy, w, h, { r: 12, in: 5 }); }); }
          bus(x, W / 2, Y, k, d, { lean: ln * (fade ? 1 + 0.05 * Math.sin(g.a * 5) * Math.exp(-g.a) : 1), brake: g.done && mode === 'down', roll: slide }); const ay = Y - (LOW + TOP) * k - (nar ? 20 : 16), l = nar ? 34 : 46; arrow(x, W / 2 - d * l, ay, W / 2 + d * l, ay, C.CY, 4); Kit.sym(x, 'v', '', W / 2 - d * (l + 14), ay, { a: 'center', c: C.CY, s: nar ? 17 : 19 }); } }; } },

    { id: 'fbd', make(r) {
      const on = r.flip(), up = r.flip(), d = r.pick([1, -1]), s = up ? 1 : -1, A = LEAN * 180 / Math.PI, T = [90 - d * s * A, 1 / Math.cos(LEAN), 'T', CT], g0 = [270, 1, 'g', CG], b = d * s > 0 ? 180 : 0, f = 180 - b, S = Math.tan(LEAN);
      const U = on ? [[T, g0, [b, S, 'fict', FIC]], [T, g0], [T, g0, [f, S, 'fict', FIC]]] : [[T, g0], [T, g0, [b, S, 'fict', FIC]], [T, g0, [f, S, 'bus', '#ff9ac8']]], order = r.mix([0, 1, 2]), right = order.indexOf(0), dir = a => a === 0 ? 'right' : 'left', nm = l => 'Tension along the string, gravity down' + (l[2] ? `, and ${l[2][2] === 'fict' ? 'a fictitious force' : 'a force from the bus'} to the ${dir(l[2][0])}` : '');
      return { ask: `The bus is ${up ? 'speeding up' : 'braking'}. Which free-body diagram does the circled observer draw?`, see: `A bus drives to the ${d > 0 ? 'right' : 'left'}. A ball on a string hangs still in it and leans ${up ? NAME.back : NAME.front}. The circled observer ${on ? 'sits on the bus' : 'stands on the platform'}.`, spots: order.map(i => nm(U[i])), right, end: 2, test: { on, up, d, sets: order.map(i => U[i]) },
        why: on ? `On the bus the ball hangs still, so the forces must balance. That takes a fictitious force toward the ${up ? 'back' : 'front'}.` : `From the platform, only real forces count: tension and gravity. Their sum points ${up ? 'forward' : 'backward'}, so the ball ${up ? 'speeds up' : 'slows down'}.`,
        draw(g) { const { x, W, H, nar } = g, z = duo(g), { bh, yb, k, Y, f, px } = z; back(x, W, H); street(x, W, Y, k); road(x, W, Y, yb - Y, k); const X = pass(g, Y, k, up ? 'up' : 'down', d, { T: 5, dots: 0, bus: { lean: s * LEAN, brake: !up } });
          platform(g, px, f, X < px ? -1 : 1); ring(g, on, X, Y, k, d, px, f);
          boxes(g, yb, bh, 3, (i, b) => { const s0 = nar ? 25 : 34, kk = (b.h - s0 - (nar ? 66 : 60)) / 2; fbd(x, b.cx, b.cy + 2, s0, 'ball', U[order[i]].map(([a, l, sub, col]) => [a, l * kk * (a === 0 || a === 180 ? Math.min(1.5, (b.w / 2 - s0 / 2 - 9) / (0.45 * kk)) : 1), sub, col]), { s: nar ? 13 : 16, w: nar ? 3 : 3.4, ns: nar ? 10.5 : 13, low: 1, fill: '#8d5f33', hollow: 'fict' }); }, { right, max: 270 }); } }; } },

    { id: 'path', make(r) {
      const on = r.flip(), d = r.pick([1, -1]), order = r.mix(['down', 'front', 'back']), ans = on ? 'down' : 'front', right = order.indexOf(ans), h = 1.35, tf = Math.sqrt(2 * h / G), V = 6; /* m, s, m/s */
      return { ask: 'A ball is let go in a bus at constant velocity. What path does the circled observer see?', see: `A bus drives to the ${d > 0 ? 'right' : 'left'} at constant velocity. The circled observer ${on ? 'sits on the bus' : 'stands on the platform'}.`, spots: order.map(k => ({ down: 'Straight down', front: `A curve forward, to the ${d > 0 ? 'right' : 'left'}`, back: `A curve backward, to the ${d > 0 ? 'left' : 'right'}` })[k]), right, end: 2.6, test: { on, V, h, order },
        why: on ? 'In the bus the ball has no horizontal velocity, and nothing pushes it sideways. So it lands right below.' : 'The ball keeps the forward velocity it had with the bus while it falls. From the platform that is a parabola.',
        draw(g) { const { x, W, H, nar } = g, z = duo(g), { bh, yb, k, Y, f, px } = z, slow = 0.34, C0 = 3.4, q = 0.7, now = g.done ? reduce ? tf : ((g.a % C0) - 0.9) * slow : 0, run = clamp(now, 0, tf), y = h - 0.5 * G * run * run; back(x, W, H); let X;
          const cam = g.done && on ? d * V * now : 0, arrowV = X => { const ay = Y - (LOW + TOP) * k - 14, l = nar ? 24 : 34; arrow(x, X - d * l, ay, X + d * l, ay, C.CY, 3.6); Kit.sym(x, 'v', '', X - d * (l + 13), ay, { a: 'center', c: C.CY, s: 17 }); }; street(x, W, Y, k, cam); road(x, W, Y, yb - Y, k, cam);
          if (!g.done) X = pass(g, Y, k, 'steady', d, { T: 5, dots: 0, bus: { q, drop: h, clip: h, spin: false } }); else { X = W / 2 + (on ? 0 : d * (V * now - 0.8) * k); bus(x, X, Y, k, d, { q, drop: y, clip: h, open: now > 0, spin: false, roll: V * now }); } if (!g.done || !on) arrowV(X);
          { const at = px - cam * k; platform(g, at, f, X + d * q * k < at ? -1 : 1); ring(g, on, X, Y, k, d, at, f); }
          if (g.done) for (let i = 0; i <= 7; i++) { const s = i / 7 * tf; if (s > run + 1e-6) break; disc(x, on ? X + d * q * k : W / 2 + d * (q - 0.8 + V * s) * k, Y - (LOW + R + h - 0.5 * G * s * s) * k, nar ? 2.8 : 3.6, C.GN, INK, 0.8); }
          boxes(g, yb, bh, 3, (i, b) => { const y0 = b.y + (nar ? 34 : 34), y1 = b.y + b.h - (nar ? 18 : 22), w = Math.min(b.w * 0.34, (y1 - y0) * 0.75), m = { down: 0, front: 1, back: -1 }[order[i]] * d, p = []; line(x, [[b.cx - b.w * 0.4, y1 + 5], [b.cx + b.w * 0.4, y1 + 5]], '#8c9ab1', 2.6); for (let j = 0; j <= 20; j++) p.push([b.cx + m * w * (j / 10 - 1), y0 + (y1 - y0) * (j / 20) ** 2]); line(x, p, '#fff', 2.6, [7, 5]); x.save(); x.globalAlpha *= 0.55; beach(x, [p[20][0], p[20][1] - 4], nar ? 8 : 10, 0.35); x.restore(); beach(x, p[0], nar ? 8 : 10, 0.35); }, { right, max: 285 }); } }; } },

    { id: 'frame', make(r) {
      const odd = r.pick(['up', 'down']), order = r.mix(['steady', 'rest', odd]), right = order.indexOf(odd), dd = order.map(() => r.pick([1, -1]));
      return { ask: 'In which bus does a ball on the floor start to roll by itself?', see: 'Three buses, each with dots on the road that show its place after equal times.', spots: order.map((m, i) => `${'ABC'[i]}: ${{ steady: 'the dots are evenly spaced and far apart', rest: 'one dot, the bus stands still', up: 'the dots get farther apart', down: 'the dots get closer together' }[m]}`), right, end: 2, test: { order },
        why: `Bus ${'ABC'[right]} ${odd === 'up' ? 'speeds up' : 'slows down'}, so it is a non-inertial frame. At constant velocity, even a fast one, the ball stays at rest on the floor.`,
        draw(g) { const { x, W, H, nar } = g, h = H / 3, k = Math.min((h - 40) / (LOW + TOP), W * 0.45 / LEN); back(x, W, H); order.forEach((m, i) => { const y0 = i * h, Y = y0 + h - 29, dim = g.done && i !== right && i !== g.pick; x.save(); x.beginPath(); x.rect(0, y0 + 2, W, h - 4); x.clip(); if (dim) x.globalAlpha = 0.4; const u = m === 'rest' ? 0 : g.done ? along(g, k, m) : U0[m], s = Math.max(0, u - (U0[m] - 0.16)) * 4.4, q = m === 'up' ? -1 : m === 'down' ? 1 : 0; const see = g.done; street(x, W, Y, k, i * 9, y0); road(x, W, Y, 30, k); pass({ ...g }, Y, k, m, dd[i], { T: 4.4, n: m === 'steady' ? nar ? 7 : 9 : nar ? 9 : 12, bus: { brake: see && m === 'down', q: see ? u < U0[m] - 0.16 ? q * END : clamp(q * (reduce ? 2 : 2.2 * s * s), -END, END) : 0 } }); tag(x, 'ABC'[i], nar ? 20 : 26, y0 + (nar ? 22 : 24), nar ? 12 : 14); x.restore(); g.spot(i, W / 2, y0 + h / 2, W - 10, h - 8, { r: 10, in: 8 }); }); } }; } },

    { id: 'stay', make(r) {
      const d = r.pick([1, -1]), gap = 2.2, right = r.int(0, 2), a0 = 2.4, at = i => i === right ? 'right below the ball' : (i < right) === (d > 0) ? 'toward the back of the bus' : 'toward the front of the bus';
      return { ask: 'The bus speeds up from rest. Its floor has no friction. Where is the ball a moment later?', see: `A bus at rest that faces ${d > 0 ? 'right' : 'left'}, with a ball on its floor. Three marks on the road, from left to right: ${[0, 1, 2].map(i => 'ABC'[i] + ' ' + at(i)).join(', ')}.`, spots: [0, 1, 2].map(i => 'ABC'[i] + ', ' + at(i)), right, end: 2, test: { marks: [0, 1, 2].map(i => (i - right) * gap) }, hint: 'Drag the ball to its new place, or tap the place.',
        drag: { at(g) { const { W, H, nar } = g, k = Math.min(W * 0.62 / LEN, H * 0.52 / (LOW + TOP)); this.k = k; this.r = R * k + 3; return [W / 2, H * (nar ? 0.62 : 0.66) - (LOW + R) * k]; }, draw(g, px, py) { beach(g.x, [px, py], R * this.k, 0.35); } },
        why: 'No horizontal force acts on the ball, so it stays at rest over the road. The floor slides forward under it.',
        draw(g) { const { x, W, H, nar } = g, k = Math.min(W * 0.62 / LEN, H * 0.52 / (LOW + TOP)), Y = H * (nar ? 0.62 : 0.66), q0 = 0.4, B = W / 2, X0 = B - d * q0 * k, far = q0 + END, t = g.done ? reduce ? 9 : Math.max(0, g.a - 0.4) : 0, s = Math.min(far, 0.5 * a0 * t * t * 0.55); street(x, W, Y, k * 0.8); road(x, W, Y, H - Y, k); bus(x, X0 + d * s * k, Y, k, d, { q: g.done ? q0 - s : undefined, spin: false, roll: s });
          line(x, [[B, Y - 0.6 * k], [B, Y + 14]], g.done ? C.GN : 'rgba(0,0,0,0)', 1.8, [5, 5]); [0, 1, 2].forEach(i => { const px = B + (i - right) * gap * k; if (g.done && i !== right && i !== g.pick) return; line(x, [[px, Y], [px, Y + 14]], '#fff', 3); tag(x, 'ABC'[i], px, Y + (nar ? 36 : 38), nar ? 14 : 16); g.spot(i, px, Y + (nar ? 36 : 38), 44, 44, { r: 22, in: 2 }); }); } }; } },
  ],
});
}
