/* The two waves of Beach Heist (sph4u/refraction.html, SPH4U 9.1 and 9.2). Load after kit.js, people.js, sound.js, game.js, drag.js and beach-heist.js */
/* Surf pool: waves cross from deep into shallow water, bend, and carry a surfer to the beach */
{
Sfx.use('slosh', 'surf', 'breaker', 'splash');
const { $, C, D, TAU, f, clamp, mix, txt, line, arrow, disc, tiles, unit } = Kit, WIDE = 50, DEEP = 12, FROM = 9.3, HALF = 4, NEAR = 0.5, FIT = 0.05;
const TONES = [[-1, '#0b4f6b'], [-0.6, '#0f6380'], [-0.3, '#147794'], [-0.1, '#1b8ba6'], [0.1, '#2fa3b8'], [0.32, '#55bfca'], [0.6, '#93dedd'], [0.85, '#d9f6f0']]; TONES.soft = 0.12;
const K = { st: 'aim', t: 0 }; let R = null;
/* where waves sent at angle a go in the shallow water: the angle, the wavelength, and how far the middle of them passes from the surfer (plus: to the surfer's right as we look) */
function sent(r, a, fr) { const b = Math.asin(Math.sin(a * D) * r.v2 / r.v1); return { b: b / D, lam: r.v2 / fr, lam1: r.v1 / fr, off: r.y * Math.sin(b) - r.x * Math.cos(b) }; }
function fresh() {
  for (let i = 0; i < 500; i++) {
    const v1 = Game.rnd(5, 7, 0.5), v2 = Game.rnd(3, 4.6, 0.1), a = Game.rnd(28, 58, 1), y = Game.rnd(8.5, 11.5, 0.1), b = Math.asin(Math.sin(a * D) * v2 / v1), r = { v1, v2, y, x: +(y * Math.tan(b)).toFixed(1), need: Game.rnd(1.6, 3, 0.1) }; r.f = v2 / r.need;
    r.q = Math.asin(v1 / v2 * Math.sin(Math.atan(r.x / r.y))) / D; if (v2 / v1 > 0.74 || v2 / v1 < 0.5 || r.x < 2.4 || r.x > 7.4 || r.f < 1 || r.f > 2.8 || !(r.q < 62) || (R && Math.abs(R.q - r.q) < 5) || (R && Math.abs(R.f - r.f) < 0.15)) continue;
    /* pointing the machine straight at the surfer must miss, and so must the settings on the sliders now */
    if (Math.abs(sent(r, Math.atan(r.x / r.y) / D, r.f).off) < 1.1 || Math.abs(sent(r, +$('gq').value, 1).off) < 0.8) continue; R = r; break;
  }
  K.won = false; aim();
}
const ask = () => `Send the surfer waves with λ₂ = ${f(R.need, 1)} m`;
function aim() { $('gnew').style.display = ''; K.st = 'aim'; K.t = 0; Sfx.cut(); $('ggo').disabled = false; $('ggo').textContent = 'Make waves'; Game.say(ask()); }
function go() {
  if (K.st === 'run') return; if (K.st === 'done') { if (K.won) fresh(); else aim(); return; }
  send();
}
function send() {
  K.a = +$('gq').value; K.f = +$('gf').value; Object.assign(K, { r: sent(R, K.a, K.f) }); K.hit = Math.abs(K.r.off) <= NEAR; K.fits = Math.abs(K.r.lam / R.need - 1) <= FIT; K.won = K.hit && K.fits; const s1 = Math.sin(K.a * D), c2 = Math.cos(K.r.b * D);
  K.reach = FROM / R.v1 + R.x * s1 / R.v1 + R.y * c2 / R.v2 + 1.86 / K.f; K.st = 'run'; K.t = -Sfx.wait(); Sfx.play('slosh', { k: 0.6 }); $('ggo').disabled = true; Game.say('');
}
function over() {
  K.st = 'done'; K.end = K.t; $('gnew').style.display = K.won ? 'none' : ''; Game.done(K.won); $('ggo').disabled = false; $('ggo').textContent = K.won ? 'New surfer' : 'Try again'; const m = Math.abs(K.r.off); 
  Game.say(K.won ? 'Surf’s up!' : !K.hit ? `The middle of the waves passed ${m < 1 ? Math.round(m * 100) + ' cm' : f(m, 1) + ' m'} too far ${K.r.off > 0 ? 'right' : 'left'}` : `Right on target, but λ₂ was ${f(K.r.lam, 2)} m`, K.won ? 'win' : 'miss');
}
$('ggo').onclick = go; $('gnew').onclick = fresh; for (const id of ['gq', 'gf']) $(id).addEventListener('input', () => { if (K.st !== 'aim') { if (K.won) fresh(); else aim(); } });

const INK = '#0e2430', rand = s => () => (s = s * 16807 % 2147483647) / 2147483647;
function palm(g, a, b, r, z) { g.fillStyle = 'rgba(20,20,30,.22)'; g.beginPath(); g.ellipse(a + r * 0.22, b + r * 0.26, r * 0.9, r * 0.8, 0, 0, TAU); g.fill(); for (let i = 0; i < 9; i++) { const t = z + i / 9 * TAU; g.save(); g.translate(a, b); g.rotate(t); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(r * 0.5, -r * 0.26, r, r * 0.05); g.quadraticCurveTo(r * 0.5, r * 0.12, 0, 0); g.closePath(); g.fillStyle = i % 2 ? '#3f9a5a' : '#2f8150'; g.fill(); g.strokeStyle = '#143c2a'; g.lineWidth = 1.1; g.stroke(); g.beginPath(); g.moveTo(r * 0.08, 0); g.quadraticCurveTo(r * 0.5, -r * 0.1, r * 0.92, r * 0.04); g.strokeStyle = '#7cc584'; g.lineWidth = 0.9; g.stroke(); g.restore(); } disc(g, a, b, r * 0.13, '#8a5a34', '#143c2a', 1); }
function parasol(g, a, b, r, c, z) { g.fillStyle = 'rgba(20,20,30,.25)'; g.beginPath(); g.arc(a + r * 0.25, b + r * 0.28, r, 0, TAU); g.fill(); for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(a, b); g.arc(a, b, r, z + i / 8 * TAU, z + (i + 1) / 8 * TAU); g.closePath(); g.fillStyle = i % 2 ? '#fbf3e4' : c; g.fill(); } g.beginPath(); g.arc(a, b, r, 0, TAU); g.strokeStyle = INK; g.lineWidth = 1.4; g.stroke(); disc(g, a, b, r * 0.12, '#fbf3e4', INK, 1); }
function towel(g, a, b, w, h, c, z) { g.save(); g.translate(a, b); g.rotate(z); g.fillStyle = c; g.strokeStyle = INK; g.lineWidth = 1.2; g.beginPath(); g.rect(-w / 2, -h / 2, w, h); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.6)'; for (const k of [-0.36, 0.28]) g.fillRect(-w / 2, k * h, w, h * 0.08); g.restore(); }
const bay = a => 0.45 * Math.sin(a / 5.1) + 0.2 * Math.sin(a / 1.9); /* how the shoreline winds */
/* the pool's edge, the deck and the beach: everything round the water */
function resort(g, V) {
  const { X, Y, s, W, H, by } = V, r = rand(57), top = -DEEP, wall = u => 21.6 + 2.6 * clamp((u - top) / (by - top), 0, 1), side = k => { const q = []; for (let u = top; u <= by + 0.01; u += (by - top) / 20) q.push([X(k * wall(u)), Y(u)]); return q; };
  const beach = a => by + bay(a), shore = []; for (let a = -W / 2 / s - 1; a <= W / 2 / s + 1; a += 0.5) shore.push([X(a), Y(beach(a))]);
  /* sand: wet, then dry */
  for (const [d, c] of [[-0.5, '#d9f2ea'], [-0.3, '#a07c50'], [0.55, '#b8935f'], [1.25, '#d9b982']]) { g.beginPath(); g.moveTo(-5, H + 5); shore.forEach(p => g.lineTo(p[0], p[1] + d * s)); g.lineTo(W + 5, H + 5); g.closePath(); g.fillStyle = c; g.fill(); } g.fillStyle = '#b8965f'; for (let i = 0; i < W / 3; i++) { const a = r() * W, b = Y(by + 1.2) + r() * (H - Y(by + 1.2)); g.fillRect(a, b, 1.6, 1.2); }
  /* deck: planks on both sides and behind the machine */
  g.beginPath(); g.rect(-5, -5, W + 10, Y(by) + 5 + 0.3 * s); const L = side(-1), Q = side(1).reverse(); g.moveTo(...L[0]); L.forEach(p => g.lineTo(...p)); g.lineTo(X(-wall(by)), Y(by) + 0.3 * s); g.lineTo(X(wall(by)), Y(by) + 0.3 * s); Q.forEach(p => g.lineTo(...p)); g.closePath(); g.fillStyle = '#9a7358'; g.fill('evenodd'); g.save(); g.clip('evenodd'); g.strokeStyle = '#7f5c45'; g.lineWidth = 1; g.beginPath(); for (let b = 0; b < H; b += 8) { g.moveTo(0, b); g.lineTo(W, b); } g.stroke(); g.restore();
  g.strokeStyle = '#e9eef0'; g.lineWidth = Math.max(4, 0.36 * s); g.lineJoin = 'round'; g.beginPath(); g.moveTo(...L[L.length - 1]); [...L].reverse().forEach(p => g.lineTo(...p)); Q.slice().reverse().forEach(p => g.lineTo(...p)); g.stroke(); g.strokeStyle = '#5d7f8e'; g.lineWidth = 1.2; g.stroke();
  /* what stands round it, clear of the water */
  const pr = Math.max(1.9 * s, 15); for (const [a, b, q] of [[-24.6, -9.5, 1], [24.4, -8, 1.1], [-25.3, -1.5, 0.9], [25.2, 2.5, 1], [-25.6, 6.5, 1]]) palm(g, X(a), Y(b), pr * q, a + b); const sy = by + 0.68 * ((H - Y(by)) / s); const cols = ['#ff6f61', '#ffc83d', '#5b8def', '#ff8fb1']; [-20, -8.5, 6, 18.5].forEach((a, i) => { towel(g, X(a) + pr * 1.25, Y(sy) + 2, pr * 0.62, pr * 1.15, cols[(i + 2) % 4], 0.25 - i * 0.15); parasol(g, X(a), Y(sy), pr * 0.72, cols[i], i); });
  if ((H - Y(by)) / s > 6) for (const [a, b] of [[-14, by + 5.4], [12, by + 5.8], [0.5, by + 5]]) if (Y(b) < H) parasol(g, X(a), Y(b), pr * 0.66, cols[Math.abs(a | 0) % 4], a);
}
/* the net of light on the floor of a pool */
function light(g, W, H, s) { const r = rand(11), n = Math.ceil(W / (2.3 * s)), m = Math.ceil(H / (1.7 * s)), P = (i, j) => { const q = rand(1 + ((i * 7919 + j * 104729) % 99991)); q(); return [(i + 0.5 * q()) * 2.3 * s, (j + 0.5 * q()) * 1.7 * s]; }; g.strokeStyle = 'rgba(200,250,245,.13)'; g.lineWidth = Math.max(1, 0.1 * s); g.beginPath(); for (let i = -1; i <= n; i++) for (let j = -1; j <= m; j++) { const a = P(i + 2, j + 2), b = P(i + 3, j + 2 + (i + j) % 2), c = P(i + 2, j + 3); g.moveTo(...a); g.quadraticCurveTo((a[0] + b[0]) / 2, a[1] + 0.5 * s, ...b); g.moveTo(...a); g.quadraticCurveTo(a[0] + 0.5 * s, (a[1] + c[1]) / 2, ...c); } g.stroke(); void r; }
/* the wave maker, seen from above: a raft with a motor that turns a wheel, and a rod from the wheel that pushes the long paddle to and fro.
   One turn sends one wave. The paddle moves forward fastest as a crest leaves it. (a, b) is the middle of the paddle at rest, m one metre, th how far the wheel has turned, arm the throw in metres */
function machine(x, a, b, ang, m, th, arm) {
  const push = arm * Math.sin(th), W2 = 4 * m, T = 0.5 * m, wy = -1.75 * m, wr = 0.62 * m, lw = Math.max(1.2, 0.1 * m), box = (l, t, u, v, c, r = 0) => { x.beginPath(); if (r && x.roundRect) x.roundRect(l, t, u, v, r); else x.rect(l, t, u, v); x.fillStyle = c; x.fill(); x.stroke(); };
  x.save(); x.translate(a, b); x.rotate(ang); x.lineJoin = x.lineCap = 'round'; x.strokeStyle = INK; x.lineWidth = lw;
  x.fillStyle = 'rgba(4,30,54,.4)'; x.fillRect(-2.7 * m + 3, -2.5 * m + 4, 5.4 * m, 1.75 * m); x.fillRect(-W2 + 3, -T + push * m + 4, 2 * W2, T);
  /* the raft on two floats */
  for (const k of [-1, 1]) box(k * 2.35 * m - 0.36 * m, -2.55 * m, 0.72 * m, 1.85 * m, '#ff8a3c', 0.34 * m); box(-2.05 * m, -2.45 * m, 4.1 * m, 1.65 * m, '#c5d0da', 0.12 * m); x.fillStyle = '#aab7c4'; for (const k of [-1.35, 1.35]) x.fillRect(k * m - 0.5 * m, -2.3 * m, m, 1.35 * m);
  /* two straight guides, and the paddle they carry */
  for (const k of [-1.55, 1.55]) { box(k * m - 0.09 * m, -1.75 * m + push * m, 0.18 * m, 1.35 * m, '#eef3f7'); box(k * m - 0.24 * m, -1.2 * m, 0.48 * m, 0.3 * m, '#5d6f80'); }
  box(-W2, -T + push * m, 2 * W2, T, '#ffcf3f', 0.08 * m); x.fillStyle = '#ffffff'; x.fillRect(-W2 + lw, -0.17 * m + push * m, 2 * W2 - 2 * lw, 0.13 * m); x.fillStyle = '#c98f14'; for (let i = -3; i <= 3; i++) x.fillRect(i * m - 0.05 * m, -T + push * m + lw * 0.6, 0.1 * m, T * 0.5);
  /* the wheel, its pin and the rod to the paddle */
  const px = wr * 0.66 * Math.cos(th), py = wy + wr * 0.66 * Math.sin(th); disc(x, 0, wy, wr, '#e23d4d', INK, lw); disc(x, 0, wy, wr * 0.78, '#f7f9fb', INK, lw * 0.7); for (let i = 0; i < 3; i++) { const t = th + i * TAU / 3; line(x, [[0, wy], [wr * 0.76 * Math.cos(t), wy + wr * 0.76 * Math.sin(t)]], '#e23d4d', lw * 1.3, []); }
  line(x, [[px, py], [0, -T * 0.6 + push * m]], INK, 0.3 * m + lw, []); line(x, [[px, py], [0, -T * 0.6 + push * m]], '#7f92a5', 0.3 * m - lw * 0.4, []); disc(x, px, py, 0.15 * m, '#ffcf3f', INK, lw * 0.8); disc(x, 0, -T * 0.6 + push * m, 0.13 * m, '#ffcf3f', INK, lw * 0.8);
  /* churned water along its face */
  for (let i = 0; i < 17; i++) { const u = (i - 8) / 8.4 * W2, g = 0.5 + 0.5 * Math.cos(th + i * 0.05), q = (0.1 + 0.13 * g * (0.6 + 0.4 * Math.sin(i * 5.3))) * m; x.beginPath(); x.arc(u, push * m + q * 0.5, q, 0, TAU); x.fillStyle = '#e9f9f8'; x.fill(); }
  x.restore();
}
/* how high the waves are, off metres to the side of their middle: full where the game counts a hit, about half at 1.2 m, only ripples from 2.5 m on */
const peak = off => 0.65 * Math.exp(-(Math.abs(off / 1.25) ** 2.2)) + 0.35 * Math.exp(-((off / 2.1) ** 2)), RIPPLE = 0.08;
/* one wave coming toward us: its top stands h above the water, so we see its front. The front is lit near the top and dark at the foot, and foam spills down where it is highest.
   The line of the wave is where it truly is; the height is only added upward, the same for every wave in the shallow water, so the spacing stays λ */
function crest(x, V, o) {
  const { X, Y, s } = V, { tau, n, r, s1, c1, s2, c2 } = o, P = []; let run = []; const cut = () => { if (run.length > 2) P.push(run); run = []; };
  for (let u = -23.5, was = 0; u <= 23.5; u += 0.25) { let py = (tau - FROM / r.v1 - u * s1 / r.v1) * r.v2 / c2; if (py < 0) py = (r.v1 * tau - FROM - u * s1) / c1; const deep = py < 0, m = deep ? FROM + u * s1 + py * c1 : 9, d = o.shore(u) - py; let e = m < 0 || d < 0 ? 0 : o.high(u, py); if (o.fade) e *= o.fade(tau); e = clamp((e - 0.16) / 0.4, 0, 1); if (!e) { cut(); was = deep; continue; }
    const off = deep ? (u * c1 - py * s1) * c2 / c1 : u * c2 - py * s2, A = peak(off) * (deep ? clamp(m / 2.5, 0, 1) : 1), h = e * (RIPPLE + A) * o.tall * (deep ? mix(0.55, 0.8, clamp(1 + py / 3, 0, 1)) : mix(0.8, 1, clamp(py / 1.5, 0, 1))) * clamp(d / 0.8, 0, 1), y = Y(py), pt = [X(u), y, y - h, y + 0.3 * h, e, A, off, d, deep]; if (run.length && was !== deep) { run.push(pt); cut(); } run.push(pt); was = deep; } cut();
  const w = clamp(0.17 * o.lam * s, 2, 5.5), near = q => clamp(1 - q[7] / 2.4, 0, 1), band = (q, a, b, c, g = 1) => { x.globalAlpha = g; x.beginPath(); q.forEach((v, i) => x[i ? 'lineTo' : 'moveTo'](v[0], a(v))); for (let i = q.length - 1; i >= 0; i--) x.lineTo(q[i][0], b(q[i])); x.closePath(); x.fillStyle = c; x.fill(); }, at = k => v => v[2] + k * (v[3] - v[2]);
  for (const q of P) { const deep = q[1][8], C = deep ? ['#0a3f78', '#1f6fb4', '#4d9fdb', '#a9d6f5'] : ['#0b6480', '#138ba6', '#45bfcb', '#b4eee6'];
    band(q, at(0.9), v => v[3] + 0.42 * (v[3] - v[2]) + 1, deep ? '#05274f' : '#07506d', 0.62); band(q, at(0), at(1), C[0]); band(q, at(0), v => at(0.74 + 0.07 * Math.sin(v[6] * 5 + n))(v), C[1]); band(q, at(0), v => at(0.46 + 0.06 * Math.sin(v[6] * 6 + n * 2))(v), C[2]); band(q, at(0), v => at(0.22)(v), C[3]);
    /* the white line along the top: thin on the ripples, thick on the high part */
    band(q, v => v[2] - w * 0.5 * v[4] * (0.5 + 0.5 * v[5]), v => v[2] + w * 0.5 * v[4] * (0.5 + 0.5 * v[5]), '#f8fffd'); x.globalAlpha = 1;
    /* water drawn up the front of the wave, then the foam: along the top, and spilling down where the wave breaks */
    if (o.tall > 11) { x.strokeStyle = '#e8fbf6'; x.lineCap = 'round'; x.lineWidth = Math.max(1, 0.07 * s); x.beginPath(); q.forEach((v, i) => { if (v[5] > 0.3 && i % 2) { const k = 0.3 + 0.38 * Math.abs(Math.sin(i * 7.7 + n)); x.moveTo(v[0], at(0.1)(v)); x.quadraticCurveTo(v[0] + 1.5 * Math.sign(v[6]), at(k * 0.6)(v), v[0] + 3 * v[6], at(k)(v)); } }); x.globalAlpha = 0.75; x.stroke(); x.globalAlpha = 1; }
    const lumps = []; q.forEach((v, i) => { const a = clamp((v[5] - 0.3) / 0.6, 0, 1) * v[4] * (deep ? 0.6 : 1), b = Math.max(near(v) * v[4] * 0.7, a); if (b < 0.06) return; const j = Math.abs(Math.sin(i * 12.9 + n * 7.3)), j2 = Math.abs(Math.sin(i * 5.3 + n * 3.1)), R = (0.1 + 0.2 * b * (0.5 + 0.7 * j)) * s; lumps.push([v[0], v[2] - R * 0.15, R]); if (!deep && a > 0.55 && i % 2) lumps.push([v[0] + (j - 0.5) * 0.3 * s, at(0.12 + 0.3 * j2 * a)(v), R * 0.72]); });
    for (const [dy, k, c] of [[0.3, 1, '#a5dfe2'], [0, 0.88, '#ffffff']]) { x.fillStyle = c; x.beginPath(); for (const [a, b, R] of lumps) { x.moveTo(a + R * k, b + R * dy); x.arc(a, b + R * dy, R * k, 0, TAU); } x.fill(); }
    /* spray off the top */
    if (!deep) q.forEach((v, i) => { if (v[5] < 0.72 || i % 2) return; const t = (o.now * 1.9 + Math.abs(Math.sin(i * 3.7 + n * 1.9))) % 1, y = v[2] - 0.2 * s - 1.5 * t * (1.25 - t) * o.tall; disc(x, v[0] + (Math.sin(i * 9.1 + n) * 0.6) * t * s, y, Math.max(0.9, 0.1 * s * (1.2 - t)), '#ffffff', null); }); }
  x.globalAlpha = 1;
}
/* the waves crash on the beach: water bursts up where each one lands, runs up the sand and slides back */
function surge(x, V, o) {
  const { X, Y, s, by } = V, Q = [], idle = u => 0.1 + 0.07 * Math.sin(o.now * 1.3 + u * 0.5); let any = false;
  for (let u = -24; u <= 24; u += 0.3) { const b = o.shore(u), h = o.clock < 0 ? 0 : clamp((o.high(u, b - 0.3) - 0.12) / 0.5, 0, 1) * (0.35 + 0.95 * peak((u * o.c2 - b * o.s2) / 1.9)), ph = (o.clock - o.when(u, b)) * o.fr, n = Math.floor(ph); let e = 0; if (h > 0) for (let k = 0; k < 6 && n - k >= 1; k++) { const t = (ph - n + k) / o.fr; e = Math.max(e, t < 0.3 ? Math.sin(t / 0.3 * Math.PI / 2) : Math.max(0, 1 - (t - 0.3) / 1.5)); } if (e * h > 0.05) any = true; Q.push([u, b, idle(u) + 1.25 * h * e, h, ph, n]); }
  const edge = (k, d) => { x.beginPath(); Q.forEach(([u, b, e], i) => x[i ? 'lineTo' : 'moveTo'](X(u), Y(b + e * k + d + 0.05 * Math.sin(u * 5)))); };
  for (const [k, c] of [[1, '#ffffff'], [0.86, '#a9e2e2'], [0.5, '#d6f4f0'], [0.3, '#8fd6da']]) { edge(k, k === 1 ? 0.12 : 0); for (let i = Q.length - 1; i >= 0; i--) x.lineTo(X(Q[i][0]), Y(Q[i][1] - 0.32)); x.closePath(); x.fillStyle = c; x.globalAlpha = k === 1 ? 1 : 0.85; x.fill(); } x.globalAlpha = 1; if (!any) return;
  /* the burst: lumps of foam, then drops that fly up and fall back */
  Q.forEach(([u, b, , h, ph, n], i) => { if (h < 0.12) return; for (let k = 0; k < 3; k++) { const m = n - k; if (m < 1) break; const t = (ph - m) / o.fr, j = Math.abs(Math.sin(i * 78.2 + m * 37.7)), j2 = Math.abs(Math.sin(i * 41.3 + m * 91.1)); if (t < 0.55) { const g = Math.sin(Math.min(1, t / 0.55) * Math.PI), R = (0.28 + 0.4 * j) * s * h * g; if (R > 0.6) { const px = X(u), py = Y(b) - R * 0.75 - 0.35 * j2 * s * g * h; x.fillStyle = '#b5e6e6'; x.beginPath(); x.arc(px, py + R * 0.3, R, 0, TAU); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(px, py, R * 0.88, 0, TAU); x.fill(); } } if (t < 0.95 && i % 2 === 0) { const vy = 2.6 + 2.8 * j, y = vy * t - 5.6 * t * t, R = Math.max(1.1, 0.12 * s * (0.6 + 0.7 * j2)); if (y > 0) { x.beginPath(); x.arc(X(u + (j2 - 0.5) * 2.2 * t), Y(b) - y * s * h - 0.3 * s, R, 0, TAU); x.fillStyle = '#fff'; x.fill(); x.strokeStyle = '#3a93a8'; x.lineWidth = 0.8; x.stroke(); } } } });
}
/* the surfer, H tall when standing: tanned, sun-bleached hair, zinc on the nose, a shell necklace and board shorts. (px, py) is the middle of the board.
   pose: always seen from the side, facing right. 'wait' sits astride the board, 'ride' stands on it, 'home' stands on the sand with the board behind him, 'swim' holds on to it in the water */
const SKIN = '#d9965c', SHADE = '#a9683a', HAIR = '#f0c052', ROOT = '#b9822d', SHORTS = '#12b3a6';
function board(x, a, b, L, w, ang, tall) { x.save(); x.translate(a, b); x.rotate(ang); x.scale(1, tall); const p = q => { x.beginPath(); x.moveTo(L * 0.52 * q, 0); x.bezierCurveTo(L * 0.34 * q, -w * 0.62 * q, -L * 0.3 * q, -w * 0.6 * q, -L * 0.48 * q, -w * 0.18 * q); x.lineTo(-L * 0.48 * q, w * 0.18 * q); x.bezierCurveTo(-L * 0.3 * q, w * 0.6 * q, L * 0.34 * q, w * 0.62 * q, L * 0.52 * q, 0); x.closePath(); }; x.lineJoin = 'round'; p(1); x.fillStyle = '#fff6df'; x.fill(); x.save(); x.clip(); x.fillStyle = '#ff6b4a'; x.fillRect(L * 0.18, -w, L * 0.4, w * 2); x.fillStyle = '#ffc83d'; x.fillRect(L * 0.1, -w, L * 0.05, w * 2); x.fillRect(-L * 0.36, -w, L * 0.05, w * 2); x.restore(); x.strokeStyle = '#c98d4a'; x.lineWidth = 1.1; x.beginPath(); x.moveTo(-L * 0.47, 0); x.lineTo(L * 0.5, 0); x.stroke(); p(1); x.strokeStyle = INK; x.lineWidth = 1.7; x.stroke(); x.restore(); }
function surfer(x, px, py, H, pose, o = {}) {
  const k = H / 100, lw = Math.max(1.3, H * 0.018), P = (a, b) => [px + a * k, py + b * k], limb = (q, w0, w1, c) => People.limb(x, q.map(v => P(...v)), w0 * k, w1 * k, c, INK, lw), path = (q, c, e = INK, w = lw) => { x.beginPath(); q.forEach((v, i) => { const m = v.length === 4 ? [...P(v[0], v[1]), ...P(v[2], v[3])] : P(...v); i ? v.length === 4 ? x.quadraticCurveTo(...m) : x.lineTo(...m) : x.moveTo(...m); }); if (c) { x.closePath(); x.fillStyle = c; x.fill(); } if (e) { x.strokeStyle = e; x.lineWidth = w; x.stroke(); } }, dot = (a, b, r, c, e) => disc(x, ...P(a, b), r * k, c, e || null, lw * 0.7); x.save(); x.lineJoin = x.lineCap = 'round'; const fine = H > 58;
  /* the head from the side, 10 units in radius. The hair hangs, and flies back while he rides */
  const fast = pose === 'ride', head = (a, b) => { const Q = q => q.map(v => v.length === 4 ? [a + v[0], b + v[1], a + v[2], b + v[3]] : [a + v[0], b + v[1]]);
    path(Q(fast ? [[-5, -8], [-17, -8, -21, 0], [-15, -1, -13, 1], [-18, 3, -17, 8], [-10, 8, -4, 6]] : [[-4, -6], [-13, -4, -13.5, 6], [-13, 13, -14.5, 17], [-10, 17.5, -8.5, 15.5], [-6, 17, -3.5, 14.5], [-3, 8, -2, 2]]), ROOT); path(Q([[-7, -5], [-7, 6, -2, 9.5], [4, 11.5, 7.5, 8.5], [9, 5, 8.8, 3], [11, 2.6, 9, -0.5], [9, -9, 0, -10]]), SKIN); path(Q(fast ? [[9, -4], [9, -13, 0, -13.5], [-9, -14, -13, -6], [-17, -4, -18, 2], [-13, 0, -9, 4], [-6, 5, -4, 1], [-3, -3, 1, -5], [5, -3, 9, -4]] : [[9, -4], [9.5, -13.5, 0, -13.5], [-10, -13.5, -12, -4], [-14, 4, -13, 11], [-10, 11, -8, 7.5], [-5, 8, -4.5, 3], [-4, -3, 1, -5], [5, -3, 9, -4]]), HAIR); if (fine) path(Q(fast ? [[-1, -11], [-9, -9, -13, -3]] : [[-1, -11], [-8, -9, -9.5, 2]]), null, ROOT, lw * 0.6); dot(a + 5.2, b + 0.2, 1.4, INK); path(Q([[7.6, 2.6], [10, 2.4]]), null, '#fff', 2 * k); path(o.wow ? Q([[4.5, 6.6], [6, 8.6, 7.6, 6.4], [6, 5.2, 4.5, 6.6]]) : o.sad ? Q([[4, 7], [5.6, 5.2, 7.8, 6.6]]) : Q([[3.4, 5.4], [5.4, 8, 8, 5.8]]), o.wow ? '#6b2630' : null, INK, lw * 0.75); };
  const beads = (a, b, w) => { if (fine) for (let i = -2; i <= 2; i++) dot(a + i * w / 4, b + 1.9 - Math.abs(i) * 0.8, 1.05, i ? '#fff6df' : '#ffffff', INK); };
  /* the upper body from the side: shoulders at height t, waist at b */
  const chest = (t, b) => { const h = b - t, Z = (u, v) => [u, t + v * h]; path([Z(-6.5, 1.04), [...Z(-10, 0.55), ...Z(-7.5, 0.14)], [...Z(-4.5, -0.06), ...Z(2, -0.05)], [...Z(9.5, -0.02), ...Z(10.4, 0.26)], [...Z(10, 0.42), ...Z(7.8, 0.5)], [...Z(6.8, 0.8), ...Z(7.2, 1.04)]], SKIN); path([Z(9.9, 0.37), [...Z(6, 0.5), ...Z(3, 0.38)]], null, SHADE, lw * 0.75); if (fine) for (const v of [0.6, 0.76]) path([Z(7, v), Z(3.6, v + 0.02)], null, SHADE, lw * 0.55); };
  const foot = (a, b) => path([[a - 4, b], [a - 4, b - 5, a + 1, b - 4.5], [a + 5, b - 3.5, a + 9, b - 0.5], [a + 8, b + 1, a - 4, b]], SKIN);
  const flower = (a, b) => { if (fine) { for (let i = 0; i < 5; i++) dot(a + 1.5 * Math.cos(i * 1.257), b + 1.5 * Math.sin(i * 1.257), 1.05, '#fff6df'); dot(a, b, 0.7, '#ffc83d'); } };
  if (pose === 'wait') {
    x.fillStyle = 'rgba(6,52,78,.35)'; x.beginPath(); x.ellipse(...P(0, 11), 40 * k, 9 * k, 0, 0, TAU); x.fill();
    if (o.sad) { limb([[4, -38], [13, -28], [26, -35]], 7, 5.2, SKIN); dot(28, -36, 3.4, SKIN, INK); }
    board(x, ...P(3, 5), 78 * k, 22 * k, -0.03, 0.62);
    limb([[18, -4], [15, 15]], 9, 6.3, SKIN); x.strokeStyle = '#d9f6f0'; x.lineWidth = lw * 1.3; x.beginPath(); x.ellipse(...P(15, 15.5), 7.5 * k, 2.6 * k, 0, 0, TAU); x.stroke();
    chest(-42, -10); path([[-7.6, -11], [0, -9, 7.6, -11], [8, -3], [0, 3, -8, 2], [-9.5, -4, -7.6, -11]], SHORTS); if (!o.sad) { limb([[5, -38], [12, -25], [18, -14]], 7, 5.2, SKIN); dot(19.5, -12.5, 3.3, SKIN, INK); } limb([[-2, -4], [15.5, -6]], 13.5, 11, SHORTS); flower(3, -3); path([[20, -10.6], [21.6, -6, 20.6, -1.4]], null, '#fff6df', lw); path([[-7, -11], [0, -9, 7.2, -11]], null, '#fff6df', lw * 1.3);
    limb([[3, -46], [2, -41]], 7, 7.5, SKIN); beads(3, -43.5, 7); head(5, -55); if (o.sad) { limb([[-1, -38], [1, -22], [15, -24]], 7.4, 5.4, SKIN); dot(17, -25, 3.5, SKIN, INK); } else { limb([[-1, -38], [-4, -23], [8, -13]], 7.4, 5.4, SKIN); dot(10, -11.5, 3.5, SKIN, INK); }
  } else if (pose === 'ride') {
    board(x, ...P(0, 1), 74 * k, 17 * k, 0.07, 0.75); limb([[2, -40], [-13, -43], [-24, -37]], 7, 5, SKIN); dot(-26, -36, 3.3, SKIN, INK);
    limb([[-3, -24], [-15, -15], [-17, -2]], 10, 6, SKIN); path([[-21, -1], [-20, -5, -15, -4], [-11, -3, -10, 0], [-21, 0.5]], SKIN); limb([[-3, -24], [-12.5, -16.5]], 13, 12, SHORTS); limb([[1, -24], [15, -18], [13, -2]], 10, 6, SKIN); path([[9, 0], [10, -4, 15, -3.5], [20, -2, 21, 1], [9, 1.5]], SKIN); limb([[0, -24], [12.5, -18.5]], 13.5, 12, SHORTS); flower(7, -21);
    path([[-7, -25], [-8, -36, -2, -45], [4, -49, 10, -45], [12, -38, 8, -24], [1, -20, -7, -25]], SKIN); path([[9.5, -40], [5, -37, 2.5, -39]], null, SHADE, lw * 0.75); if (fine) for (const v of [-34, -30]) path([[8.6, v], [5, v + 0.8]], null, SHADE, lw * 0.55); path([[-7.4, -25.5], [1, -21, 8.2, -24.5]], null, '#fff6df', lw * 1.3);
    limb([[6, -48], [5, -45]], 7, 7.5, SKIN); beads(6, -46.5, 7); head(9, -57); limb([[5, -42], [20, -40], [32, -45]], 7, 5, SKIN); dot(34, -46, 3.3, SKIN, INK); path([[-19, -4.5], [-15, -4]], null, INK, lw * 1.4);
  } else if (pose === 'home') {
    board(x, ...P(-24, -38), 82 * k, 19 * k, -Math.PI / 2, 1); limb([[-2, -75], [-14, -66], [-21, -56]], 7, 5.2, SKIN); dot(-22, -54, 3.4, SKIN, INK);
    limb([[2, -44], [9, -23], [6, -3]], 10, 6, SKIN); foot(7, 0); limb([[2, -45], [8, -28]], 12.5, 12.5, SHORTS); limb([[-1, -44], [-2, -22], [-6, -3]], 10, 6, SKIN); foot(-5, 1.5); chest(-80, -49); path([[-7.6, -51], [0, -49, 7.6, -51], [8, -41], [0, -37, -8, -41], [-9.5, -46, -7.6, -51]], SHORTS); limb([[-1, -45], [-2, -28]], 13.5, 13, SHORTS); flower(-2, -33); path([[-7, -51], [0, -49, 7.2, -51]], null, '#fff6df', lw * 1.3);
    limb([[3, -84], [2, -79]], 7, 7.5, SKIN); beads(3, -81.5, 7); head(5, -93); limb([[0, -75], [13, -65], [27, -75]], 7.4, 5.4, SKIN); limb([[29, -79], [26, -87]], 2.6, 2.2, SKIN); limb([[31, -77], [38, -79]], 2.6, 2.2, SKIN); dot(29.5, -77, 3.7, SKIN, INK);
  } else { board(x, ...P(30, 2), 62 * k, 16 * k, -0.12, 0.7); path([[-9, 6], [-11, -4, -3, -6], [6, -7, 9, 0], [10, 3, 9, 6]], SKIN); limb([[0, -7], [1, -3]], 7, 7.5, SKIN); beads(1, -4.5, 7); head(3, -16); limb([[2, 0], [13, -6], [25, -2]], 7.4, 5.4, SKIN); dot(27, -1.5, 3.5, SKIN, INK); x.strokeStyle = '#ffffff'; x.lineWidth = lw * 2; x.beginPath(); x.ellipse(...P(0, 6), 19 * k, 4 * k, 0, 0.1, Math.PI - 0.1); x.stroke(); }
  x.restore();
}
const grid = { key: '' };
function draw(dt, now) {
  const { x, W, H } = simFit($('c1'), 0.7, 1.0, 640), nar = W < 600, strip = nar ? 28 : 36, s = Math.min(W / WIDE, (H - strip) / 31.2), y0 = strip + (DEEP + 1) * s, X = m => W / 2 + m * s, Y = m => y0 + m * s, by = Math.min((H - y0) / s - (nar ? 5.5 : 4.5), 19), V = { X, Y, s, W, H, by }, r = R, aimed = K.st === 'aim', a = aimed ? +$('gq').value : K.a, fr = aimed ? +$('gf').value : K.f, o = sent(r, a, fr), slow = Kit.reduce ? 0.5 : 1;
  $('gqo').textContent = $('gq').value + '°'; $('gfo').textContent = f($('gf').value, 2) + ' Hz'; if (!aimed) K.t += dt * slow; const clock = aimed ? now * slow : K.t, om = TAU * fr;
  const s1 = Math.sin(a * D), c1 = Math.cos(a * D), s2 = Math.sin(o.b * D), c2 = Math.cos(o.b * D), z = nar ? 1.4 : 1.8, lw = Math.round(W / z), lh = Math.round((H - strip) / z), q = W / s / lw, key = [lw, lh, a, fr, r.v1, r.v2, s.toFixed(3)].join();
  if (grid.key !== key) { /* when a wave gets to each point, and how high it is there: a beam from an 8 m paddle that spreads as real waves do */
    grid.key = key; grid.a = new Float32Array(lw * lh); grid.t = new Float32Array(lw * lh); grid.h = new Float32Array(lw * lh); const z1 = Math.PI * HALF * HALF / o.lam1, flat = q => Math.exp(-(Math.abs(q) ** 3)), We = HALF * Math.hypot(1, FROM / z1), W2 = We * c2 / c1, z2 = Math.PI * W2 * W2 / o.lam, gain = Math.sqrt(r.v1 * c1 / (r.v2 * c2)) * Math.sqrt(HALF / We);
    for (let j = 0, k = 0; j < lh; j++) for (let i = 0; i < lw; i++, k++) { const px = (i + 0.5 - lw / 2) * q, py = (j + 0.5) * q - DEEP - 1; if (py < 0) { const m = FROM + px * s1 + py * c1, u = px * c1 - py * s1, w = HALF * Math.hypot(1, m / z1); grid.t[k] = m / r.v1; grid.h[k] = m < 0 ? 0 : Math.sqrt(HALF / w) * flat(u / w); grid.a[k] = 0.4 + 0.75 * peak(u * c2 / c1 / 1.3); } else { const m = Math.max(0, px * s2 + py * c2), u = px * c2 - py * s2, w = W2 * Math.hypot(1, m / z2); grid.t[k] = FROM / r.v1 + px * s1 / r.v1 + py * c2 / r.v2; grid.h[k] = gain * Math.sqrt(W2 / w) * flat(u / w); grid.a[k] = 0.4 + 0.75 * peak(u / 1.3); } }
  }
  const T = grid.t, G = grid.h, ramp = 0.8 / fr, reach = 6.2 / r.v1, level = (k) => { const t = T[k], g = G[k]; if (g < 0.02) return 0; const e = aimed ? clamp((reach - t) / (3 / r.v1), 0, 1) : clamp((clock - t) / ramp, 0, 1); if (e <= 0) return 0; const v = 0.5 + 0.5 * Math.cos(om * (clock - t)); return g * e * grid.a[k] * (1.55 * v * v - 0.62); };
  Game.water(x, 0, strip, W, H - strip, lw, lh, (i, j, k) => level(k), TONES); Game.put(x, Game.sheet(x, 'light', s.toFixed(3), W, H, g => light(g, W, H, s)), 0, 0);
  x.save(); x.globalCompositeOperation = 'multiply'; x.fillStyle = '#7497cf'; x.fillRect(0, strip, W, Y(0) - strip); x.restore(); line(x, [[0, Y(0)], [W, Y(0)]], '#bfeef0', 2, []);
  const high = (px, py) => { const i = Math.round((px / q) + lw / 2 - 0.5), j = Math.round((py + DEEP + 1) / q - 0.5); return i < 0 || j < 0 || i >= lw || j >= lh ? 0 : G[j * lw + i]; }, shore = u => by - 0.35 + bay(u), when = (px, py) => py < 0 ? (FROM + px * s1 + py * c1) / r.v1 : FROM / r.v1 + px * s1 / r.v1 + py * c2 / r.v2;
  const tall = clamp(0.95 * o.lam, 1.5, 2.15) * s * (nar ? 1.25 : 1), mine = K.st === 'done' && K.won ? Math.round((K.end - when(r.x, r.y)) * fr + 0.14) : -1, swell = K.st === 'done' ? clamp((K.t - K.end) / 0.6, 0, 1) : 0;
  { const first = aimed ? Math.ceil((clock - reach) * fr) : 1, last = Math.floor(clock * fr); for (let n = last; n >= Math.max(first, last - 60); n--) crest(x, V, { tau: clock - n / fr, n, now: now * slow, tall: tall * (n === mine ? 1 + 0.75 * swell : 1), high, shore, r, s1, c1, s2, c2, lam: o.lam, lam1: o.lam1, fade: aimed ? t => clamp((reach - t) / (3 / r.v1), 0, 1) : null }); }
  Game.put(x, Game.sheet(x, 'resort', by.toFixed(2) + s.toFixed(3), W, H, g => resort(g, V)), 0, 0);
  surge(x, V, { clock: aimed ? -1 : clock, now, fr, high, shore, when, s2, c2 });
  const SURF = (nar ? 60 : 86) * Math.min(1, s / (nar ? 7.6 : 14)), O = [X(0), Y(0)], M = [X(-FROM * s1), Y(-FROM * c1)]; Drag.lit(x, 'gq', x => machine(x, ...M, -a * D, s, om * clock, Math.min(0.5, 0.6 * r.v1 / om)));
  /* the machine turns round the point where the middle of the waves crosses the step */
  { const m = [M[0] - 1.3 * s * s1, M[1] - 1.3 * s * c1]; Drag.show(x, [{ own: true, id: 'gq', how: 'rim', off: !aimed && (K.st !== 'done' || K.won), seg: [[m[0] - 2.6 * s * c1, m[1] + 2.6 * s * s1], [m[0] + 2.6 * s * c1, m[1] - 2.6 * s * s1]], at: m, R: 1.3 * s, turn: [...O, -1] }]); }
  /* the ray, the normal and the known distances */
  const g = nar ? 14 : 15.5, seg = (p, u, c, w) => { line(x, [p, u], INK, w + 2.6, []); line(x, [p, u], c, w, []); }, S = [X(r.x), Y(r.y)], dash = (p, u) => { line(x, [p, u], INK, 4, [7, 6]); line(x, [p, u], '#fff', 2.1, [7, 6]); }, YE = '#ffe04a';
  const bend = K.st === 'done' && !K.won, M1 = [M[0] + 0.9 * s * s1, M[1] + 0.9 * s * c1];
  if (aimed || bend) {
    dash([X(0), Y(-7)], [X(0), aimed ? S[1] : Y(5)]); seg(M1, O, YE, 2.6); { const m = [mix(M1[0], O[0], 0.62), mix(M1[1], O[1], 0.62)]; arrow(x, M1[0], M1[1], ...m, YE, 2.6); }
    if (a > 3) { const rad = 3.6 * s; x.strokeStyle = INK; x.lineWidth = 4.5; x.beginPath(); x.arc(...O, rad, -Math.PI / 2 - a * D, -Math.PI / 2); x.stroke(); x.strokeStyle = '#fff'; x.lineWidth = 2; x.stroke(); Game.label(x, 'θ₁', O[0] + 14, O[1] - rad - 1, { s: g + 1 }); }
  }
  if (aimed) { dash([X(0), S[1]], [S[0] - SURF * 0.38, S[1]]); Game.label(x, f(r.y, 1) + ' m', X(0) - 9, (O[1] + S[1]) / 2, { a: 'right', s: g });
    /* how far to the right: measured under the board, to the middle of the surfer */
    const yd = Math.min(S[1] + SURF * 0.32, Math.max(S[1] + SURF * 0.25, Y(by - 1.15))); for (const [c, w] of [[INK, 4], ['#fff', 2]]) { line(x, [[X(0), yd - 5], [X(0), yd + 5]], c, w, []); line(x, [[S[0], yd - 5], [S[0], yd + 5]], c, w, []); line(x, [[X(0), yd], [S[0], yd]], c, w, []); } const low = yd + (nar ? 13 : 15); if (low + 12 < Y(by - 0.95)) Game.label(x, f(r.x, 1) + ' m', (X(0) + S[0]) / 2, low, { s: g }); else /* close to the shore: beside the line */ Game.label(x, f(r.x, 1) + ' m', X(0) - 9, yd, { a: 'right', s: g }); }
  if (bend) { const e = (by - 0.5) / c2, P = [X(e * s2), Y(e * c2)]; seg(O, P, YE, 2.6); arrow(x, ...O, mix(O[0], P[0], 0.4), mix(O[1], P[1], 0.4), YE, 2.6); }
  Game.label(x, `v₁ = ${f(r.v1, 1)} m/s`, X(20.6), Y(-9.7), { a: 'right', s: g }); Game.label(x, `v₂ = ${f(r.v2, 1)} m/s`, X(-20.6), Y(2.2), { a: 'left', s: g });
  /* the surfer: waits, rides in, or is left behind */
  const PH = SURF; let px = r.x, py = r.y, st = 'wait'; if (K.st === 'done') { const u = K.t - K.end; if (K.won) { const far = Math.max(0, (by + 0.9 - r.y) / c2), m = Math.min(far, u * r.v2); px += m * s2; py += m * c2; st = m >= far ? 'home' : 'ride'; } else if (K.hit) st = 'fall'; else st = 'left'; }
  /* he goes up and down with the water under him: far in the middle of the waves, a little on the ripples beside them */
  const lift = (() => { if (aimed || py > by - 0.8) return 0; const t = when(px, py), e = clamp((clock - t) * fr + 0.4, 0, 1), v = 0.5 + 0.5 * Math.cos(om * (clock - t)); return e * (st === 'ride' ? tall * 0.55 : tall * (RIPPLE + peak(px * c2 - py * s2)) * v * v * 0.9); })(), sx = X(px), sy = Y(py) - lift;
  if (st === 'ride') { /* the wave that carries him: white water behind and spray off the board */
    for (let i = 0; i < 26; i++) { const u = ((i * 11) % 26) / 25 - 0.62, R = PH * (0.05 + 0.045 * (1 - Math.abs(u + 0.12))) * (0.8 + 0.3 * Math.sin(now * 9 + i * 2)); disc(x, sx + u * PH * 0.9, sy - PH * (0.03 + 0.1 * ((i * 7) % 10) / 10 * (1 - Math.abs(u))), R, i < 12 ? '#cfeeec' : '#ffffff', null); } x.save(); x.translate(sx, sy); x.rotate(0.05 * Math.sin(now * 5)); surfer(x, 0, 0, PH, 'ride'); x.restore(); for (let i = 0; i < 7; i++) { const u = (now * 1.7 + i / 7) % 1; disc(x, sx - PH * (0.3 + 0.32 * u) - i % 3 * 3, sy - PH * (0.02 + 0.34 * u * (1.35 - u)), PH * 0.026 * (1.3 - u), '#fff', null); } }
  else if (st === 'home') surfer(x, sx, sy - Math.abs(Math.sin(now * 5)) * 3, PH, 'home');
  else if (st === 'fall') { const u = clamp((K.t - K.end) / 0.7, 0, 1); if (u < 1) { x.save(); x.translate(sx + PH * 0.2 * u, sy - PH * 0.22 * Math.sin(u * Math.PI)); x.rotate(u * 1.7); surfer(x, 0, 0, PH, 'ride', { wow: 1 }); x.restore(); } else surfer(x, sx, sy, PH, 'swim', { sad: 1 }); const t = K.t - K.end - 0.45; if (t > 0 && t < 0.7) for (let i = 0; i < 14; i++) { const v = (i - 6.5) / 7, y = (2 - Math.abs(v)) * t - 2.6 * t * t; if (y > 0) disc(x, sx + v * PH * 0.9 * (0.3 + t), sy - y * PH * 1.2, PH * 0.034, '#fff', '#3a93a8', 0.8); } }
  else surfer(x, sx, sy, PH, 'wait', { sad: st === 'left' });
  if (window.BeachHeist) BeachHeist.cargo(x, sx, sy, PH, st);
  if (!aimed && K.t > 0) { const at = when(0, by), end = K.st === 'done' ? K.end + 7 : 1e9; Sfx.soon('land', 'breaker', at + 1 / fr - K.t, { k: 0.8 }); if (K.st === 'done' && K.hit && !K.won) Sfx.soon('fall', 'splash', K.end + 0.5 - K.t, { k: 0.7 }); Sfx.hold('surf', K.t > at - 0.5 && K.t < end ? 0.8 * clamp((end - K.t) / 2, 0, 1) : 0); }
  if (K.st === 'run' && K.t > K.reach) over(); if (K.st === 'run' && window.TimeBar) TimeBar(K.reach - Math.max(0, K.t), K.reach); Game.banner(x, W, nar, strip);
  const out = [['Speed in the deep water v₁', unit(f(r.v1, 1), 'm/s')], ['Speed in the shallow water v₂', unit(f(r.v2, 1), 'm/s')], ['The board needs λ₂', unit(f(r.need, 1), 'm')], ['To the right, and past the step', f(r.x, 1) + ' m, ' + f(r.y, 1) + ' m']]; if (K.st === 'done') out.push(['θ₂ of your waves', f(K.r.b, 1) + '°'], ['λ₂ of your waves', unit(f(K.r.lam, 2), 'm')]); tiles($('gout'), out, 'v = fλ, and sin θ₁ / sin θ₂ = v₁ / v₂');
}
fresh(); Game.setup({ canvas: 'c1', aria: 'A wave pool seen from above. A wave machine in the deep end can be turned, and a surfer waits in the shallow end.', draw });
window.GameTest = { K, get R() { return R; }, sent, fresh, go, show() { Game.set('gq', Math.round(R.q)); Game.set('gf', Math.round(R.f * 20) / 20); go(); }, set: r => { R = r; aim(); } };
}
