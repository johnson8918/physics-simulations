/* Catch the Muons: the game tab of sph4u/muon-race.html (SPH4U 11.2 and 11.3a).
   Mr. Li's weather balloon marks the start line. The muons pass it, race down past Mount Li and decay on the way.
     place    the speed is given: put the detector where a half, a quarter or an eighth are left
     speed    the distance and the fraction are given: find the speed
     ride     the muon's view: the distance it sees (its tape) and the time on its own clock (its alarm)
     squeeze  the muon's view, backwards: both distances are given, find the speed and the alarm
   Load it after kit.js and game.js. The page's own loop calls Game.draw(t) while Game.on is true. Sounds: the counter's clicks, the alarm and a bump. */

/* ---------- the rounds and the physics. No drawing in here, so that tests can use it alone ---------- */
const MuonRounds = (() => {
  const HALF = 1.56, C = 0.3;                      /* half-life at rest in µs; c = 3.00 × 10⁸ m/s = 0.300 km/µs */
  const gam = b => 1 / Math.sqrt(1 - b * b);
  /* what happens on the way: d in km as Earth measures it, b = v/c. Times in µs */
  const trip = (d, b) => { const g = gam(b), Tm = d / (b * C), Ts = Tm / g; return { g, Tm, Ts, Lm: d / g, left: 0.5 ** (Ts / HALF) }; };
  const BAND = 0.01, NEAR = 0.03;                  /* a count within 1 percentage point, a tape, alarm or γ within 3% */
  const ORDER = ['place', 'speed', 'ride', 'place', 'speed', 'squeeze'];
  const MAX = 8;                                   /* the detector can go from 0.5 to 8 km below the balloon */
  const r2 = v => Math.round(v * 100) / 100;

  /* the exact answers to a round */
  function solve(m) {
    if (m.k === 'place') return { d: m.b * C * gam(m.b) * m.n * HALF };
    if (m.k === 'speed') { const q = m.d / (C * m.n * HALF); return { b: q / Math.sqrt(1 + q * q) }; }
    if (m.k === 'ride') { const q = trip(m.d, m.b); return { L: q.Lm, a: q.Ts }; }
    const g = m.d / m.L, b = Math.sqrt(1 - 1 / (g * g)); return { b, a: m.L / (b * C) };
  }
  const near = (v, w) => Math.abs(v / w - 1) <= NEAR + 1e-9;
  /* ans: { d } or { b } or { L, a } or { b, a }. Judged by the worked-out value, never by the count on the picture */
  function judge(m, ans) {
    const s = solve(m), goal = 0.5 ** (m.n || 1);
    if (m.k === 'place' || m.k === 'speed') { const q = trip(m.k === 'place' ? ans.d : m.d, m.k === 'speed' ? ans.b : m.b); return { won: Math.abs(q.left - goal) <= BAND + 1e-9, left: q.left, goal, how: Math.sign(q.left - goal) }; }
    if (m.k === 'ride') { const tape = near(ans.L, s.L), alarm = near(ans.a, s.a); return { won: tape && alarm, tape, alarm, tapeWay: Math.sign(ans.L - s.L), alarmWay: Math.sign(ans.a - s.a), arrive: s.a, gap: s.L, b: m.b, left: trip(m.d, m.b).left }; }
    /* the speed that was set decides how much the mountain is squeezed and when it arrives. A speed that counts is shown as exact */
    const g = m.d / m.L, tape = near(gam(ans.b), g), b = tape ? s.b : ans.b, q = trip(m.d, b), alarm = near(ans.a, q.Ts);
    return { won: tape && alarm, tape, alarm, tapeWay: Math.sign(g - gam(ans.b)) * -1, alarmWay: Math.sign(ans.a - q.Ts), arrive: q.Ts, gap: q.Lm, b, left: q.left };
  }
  const START = { d: 4, b: 0.7, L: 4, a: 15 };
  /* rnd(a, b, step) and pick(list) come from the page, so a test can deal its own */
  function deal(k, hard, rnd, pick) {
    for (let i = 0; i < 5000; i++) {
      let m;
      if (k === 'place') { const n = hard ? pick([2, 3]) : 1; m = { k, n, b: hard ? rnd(0.9, 0.99, 0.002) : rnd(0.95, 0.996, 0.002) }; const d = solve(m).d; if (d < 1.2 || d > 7.6) continue; }
      else if (k === 'speed') { const n = hard ? pick([2, 3]) : 1; m = { k, n, d: rnd(1, 7.8, hard ? 0.05 : 0.02) }; m.d = r2(m.d); const b = solve(m).b; if (b < 0.9 || b > 0.984) continue; }
      else if (k === 'ride') { m = { k, d: rnd(3, 8, 0.1), b: rnd(0.88, 0.962, 0.002) }; const L = solve(m).L; if (L < 0.9 || L > 2.9) continue; }
      else { m = { k, d: rnd(3, 8, 0.1), L: rnd(0.8, 2.9, 0.05) }; m.L = r2(m.L); const g = m.d / m.L; if (g < 2 || g > 3.7) continue; }
      if (!judge(m, START).won) return m;
    }
  }
  return { HALF, C, MAX, BAND, NEAR, ORDER, START, gam, trip, solve, judge, deal };
})();
if (typeof module !== 'undefined') module.exports = MuonRounds;

/* ---------- the drawings: flat tones, thin dark outlines, a thin light edge round people in the dark ---------- */
const MuonArt = typeof Kit === 'undefined' ? null : (() => {
  const { TAU, clamp, mix, rr } = Kit, INK = '#141d2b', RAD = Math.PI / 180, P = Game.path;
  const art = (x, list, e) => { x.lineJoin = x.lineCap = 'round'; for (const [d, fill, col, w] of list) { const p = P(d); if (fill) { x.fillStyle = fill; x.fill(p); } if (col) { x.strokeStyle = col; x.lineWidth = w || e; x.stroke(p); } } };
  const at = (x, a, b, sx, sy, fn) => { x.save(); x.translate(a, b); x.scale(sx, sy); fn(); x.restore(); };
  const dot = (x, a, b, r, c, e, w = 1.4) => { x.beginPath(); x.arc(a, b, r, 0, TAU); if (c) { x.fillStyle = c; x.fill(); } if (e) { x.strokeStyle = e; x.lineWidth = w; x.stroke(); } };
  const box = (x, a, b, w, h, r, c, e, lw = 1.6) => { rr(x, a, b, w, h, r); if (c) { x.fillStyle = c; x.fill(); } if (e) { x.strokeStyle = e; x.lineWidth = lw; x.stroke(); } };
  const poly = (x, pts, c) => { x.beginPath(); pts.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.closePath(); if (c) { x.fillStyle = c; x.fill(); } };
  const PINK = '#ff7cc4', PINKD = '#d94e9c';

  /* ---- Mr. Li from the front, in metres above his shoes. Arms and legs keep their length. From the fuse party game, with a smaller head ---- */
  const SKIN = '#f0bd93', TOP = '#7b869c', TRIM = '#566178', JEANS = '#3f62a0', SHOE = '#9a5a2e', HAIR = '#1b1d26', LINE = '#b97b50', UP = 0.27, FORE = 0.235;
  const BODY = 'M-.16 -.83Q-.176 -1 -.205 -1.12Q-.262 -1.24 -.176 -1.285Q-.1 -1.312 -.07 -1.312Q0 -1.262 .07 -1.312Q.1 -1.312 .176 -1.285Q.262 -1.24 .205 -1.12Q.176 -1 .16 -.83Q0 -.8 -.16 -.83Z';
  const joint = (a, b, p, q, z) => { const dx = b[0] - a[0], dy = b[1] - a[1], r = clamp(Math.hypot(dx, dy), Math.abs(p - q) + 1e-3, p + q - 1e-4), th = Math.atan2(dy, dx) + z * Math.acos(clamp((p * p + r * r - q * q) / (2 * p * r), -1, 1)); return [a[0] + p * Math.cos(th), a[1] + p * Math.sin(th)]; };
  /* the elbow of an arm in a front view, s: -1 on the left of the picture, 1 on the right. Of the two ways an arm can bend it takes the one with the elbow further out or down, never in toward the body */
  const elbow = (a, b, p, q, s) => { const [u, v] = [1, -1].map(z => joint(a, b, p, q, z)), out = e => s * e[0] - e[1]; return out(u) >= out(v) ? u : v; };
  const run = (x, p, w, g) => { x.beginPath(); p.forEach(([a, b], i) => { const r = w[i] / 2 + g; x.moveTo(a + r, b); x.arc(a, b, r, 0, TAU); if (i < p.length - 1) { const [c, d] = p[i + 1], l = Math.hypot(c - a, d - b) || 1, u = -(d - b) / l, v = (c - a) / l, s = w[i + 1] / 2 + g; x.moveTo(a + u * r, b + v * r); x.lineTo(a - u * r, b - v * r); x.lineTo(c - u * s, d - v * s); x.lineTo(c + u * s, d + v * s); x.closePath(); } }); x.fill('nonzero'); };
  const limb = (x, p, w, c, e) => { x.fillStyle = INK; run(x, p, w, e); x.fillStyle = c; run(x, p, w, 0); };
  function face(x, mood, e, z) {
    const E = q => art(x, q, e);
    for (const s of [-1, 1]) { x.save(); x.scale(s, 1); E([['M8.2 -1.4Q11.8 -2.6 11.8 1Q11.6 4.6 8.4 4.2Z', SKIN, INK]]); x.restore(); }
    const j = mood === 'wow' ? 1.6 : 0; E([[`M-9 -3Q-9.4 5 -6.2 ${8 + j}Q-3.4 ${10.8 + j} 0 ${10.8 + j}Q3.4 ${10.8 + j} 6.2 ${8 + j}Q9.4 5 9 -3Q8.4 -10 0 -10Q-8.4 -10 -9 -3Z`, SKIN, INK]]);
    for (const s of [-1, 1]) { x.save(); x.translate(s * 4.4, 0.5); if (mood === 'wow') E([['M-2.7 0A2.7 2.9 0 1 0 2.7 0A2.7 2.9 0 1 0 -2.7 0Z', '#fff', INK, 0.9 * z], ['M-1.05 .4A1.05 1.15 0 1 0 1.05 .4A1.05 1.15 0 1 0 -1.05 .4Z', INK]]); else if (mood === 'glee') E([['M-2 .9Q0 -2 2 .9', 0, INK, 1.5 * z]]); else if (mood === 'sad') E([['M-1.15 .6A1.15 1.3 0 1 0 1.15 .6A1.15 1.3 0 1 0 -1.15 .6Z', INK], ['M-2 -1Q0 -1.7 2 -1', 0, INK, 0.9 * z]]); else { const u = mood === 'up' ? -1.1 : 0; E([[`M-1.25 ${0.3 + u}A1.25 1.3 0 1 0 1.25 ${0.3 + u}A1.25 1.3 0 1 0 -1.25 ${0.3 + u}Z`, INK]]); } x.restore(); }
    E([['M-8.2 -2.7L-1 -2.7L-1 3.4L-8.2 3.4ZM1 -2.7L8.2 -2.7L8.2 3.4L1 3.4Z', 'rgba(255,255,255,.22)', INK, 1.5 * z], ['M-1 -.6Q0 -1.4 1 -.6M-8.2 -1L-9.6 -.4M8.2 -1L9.6 -.4', 0, INK, 1.4 * z], ['M-.9 4.7Q0 5.6 1 4.6', 0, LINE, 1.2]]);
    if (mood === 'wow') E([['M-3.6 7Q-3.4 5.6 0 5.6Q3.4 5.6 3.6 7Q3.8 11 0 11.2Q-3.8 11 -3.6 7Z', '#5b1d22', INK, 1], ['M-2.9 6.6Q0 5.9 2.9 6.6L2.6 7.4L-2.6 7.4Z', '#fff']]); else if (mood === 'glee') E([['M-4 5.9Q0 6.9 4 5.9Q3.6 9.8 0 9.9Q-3.6 9.8 -4 5.9Z', '#5b1d22', INK, 1.1], ['M-3.5 6.4Q0 7.2 3.5 6.4L3.1 7.5Q0 8.1 -3.1 7.5Z', '#fff']]); else if (mood === 'sad') E([['M-2.6 8.4Q0 6.2 2.6 8.4', 0, INK, 1.3 * z]]); else E([['M-2.6 7.1Q0 8.9 2.6 7.1', 0, INK, 1.3 * z]]);
    E([['M-9.4 1.6Q-11.6 -3.4 -10.6 -7.6Q-8.8 -13.4 -2.4 -13.8Q3.6 -15.6 8 -12Q11.8 -8.8 10.6 -3.4L9.4 1.6Q9 -1.6 7.9 -4.4L5.6 -3.2L3.3 -5.8L.8 -3.4L-1.8 -5.8L-4.3 -3.2L-6.7 -5Q-8.7 -2.6 -9.4 1.6Z', HAIR, INK], ['M-7.6 -7Q-5.6 -11 -1 -11.6M-2 -8.4Q1 -11.6 5.4 -11.4M4.4 -8Q6.6 -9.6 8.6 -8.6', 0, '#5d6980', 1.1]]);
  }
  /* a white sock shows between the shoe and the trouser leg, which ends in a straight hem d before the ankle */ 
  const cuffed = (x, kn, an, d, w, edge, e, draw) => { const l = Math.hypot(an[0] - kn[0], an[1] - kn[1]) || 1, u = (an[0] - kn[0]) / l, v = (an[1] - kn[1]) / l, P = (s, t) => [an[0] - u * s - v * t, an[1] - v * s + u * t], b = w * 0.8 + e; x.save(); x.beginPath(); x.rect(-1e4, -1e4, 2e4, 2e4); [P(d, -b), P(d, b), P(-3 * w, b), P(-3 * w, -b)].forEach((q, i) => x[i ? 'lineTo' : 'moveTo'](...q)); x.closePath(); x.clip('evenodd'); draw(); x.restore(); x.strokeStyle = edge; x.lineWidth = e; x.lineCap = 'butt'; x.beginPath(); x.moveTo(...P(d - e / 2, -w / 2 - e)); x.lineTo(...P(d - e / 2, w / 2 + e)); x.stroke(); x.lineCap = 'round'; };
  /* o: { mood, dip, L and R: where each hand goes [x, y] from the point between his shoes, y up. The elbows find their own way } */
  function body(x, k, o) {
    const e = clamp(k * 0.02, 1, 2.2), d = o.dip || 0, S = q => [q[0] * k, -q[1] * k];
    for (const s of [-1, 1]) { const f = [s * 0.11, 0.09], hip = [s * 0.082, 0.79 - d], kn = joint(hip, f, 0.353, 0.35, s); const an = [f[0], f[1] + 0.03]; limb(x, [[f[0], f[1] + 0.14], an].map(S), [0.09 * k, 0.09 * k], '#fbfcfe', e); cuffed(x, S(kn), S(an), 0.1 * k, 0.126 * k, INK, e, () => limb(x, [hip, kn, an].map(S), [0.17 * k, 0.142 * k, 0.12 * k], JEANS, e)); x.save(); x.translate(...S(f)); x.scale(k, k); art(x, [['M-.056 -.04Q-.09 .02 -.088 .06L.088 .06Q.09 .02 .056 -.04Q0 -.062 -.056 -.04Z', SHOE, INK], ['M-.092 .058L.092 .058L.09 .088L-.09 .088Z', '#2a1a12', INK]], e / k); x.restore(); }
    const M = q => { x.save(); x.translate(0, d * k); x.scale(k, k); art(x, q, e / k); x.restore(); };
    M([['M-.168 -.87L-.17 -.76Q-.1 -.7 0 -.7Q.1 -.7 .17 -.76L.168 -.87Z', JEANS], ['M-.066 -1.27L-.062 -1.39L.062 -1.39L.066 -1.27Z', '#d3a681', INK], [BODY, TOP, INK], ['M-.17 -.876Q0 -.846 .17 -.876', 0, TRIM, 0.016], ['M-.082 -1.31Q0 -1.236 .082 -1.31', 0, TRIM, 0.022], ['M-.075 -1.02Q-.03 -1 .03 -1.015', 0, TRIM, 0.01]]);
    for (const s of [-1, 1]) {
      const sh = [s * 0.194, 1.204 - d], to = (s < 0 ? o.L : o.R) || [s * 0.265, 0.72 - d], el = elbow(sh, to, UP, FORE, s), l = Math.hypot(to[0] - el[0], to[1] - el[1]) || 1, f = [(to[0] - el[0]) / l, (to[1] - el[1]) / l], w = [el[0] + f[0] * FORE, el[1] + f[1] * FORE], t = f[1] < -0.6 ? s : -s, /* a hanging hand has its thumb toward the body */ n = [f[1] * t, -f[0] * t], J = (a, c) => S([w[0] + f[0] * a + n[0] * c, w[1] + f[1] * a + n[1] * c]);
      const hand = g => { run(x, [J(0, 0), J(0.034, -0.002), J(0.066, -0.006), J(0.094, -0.01)], [0.062 * k, 0.078 * k, 0.074 * k, 0.052 * k], g); run(x, [J(0.018, 0.024), J(0.046, 0.05), J(0.066, 0.054)], [0.034 * k, 0.028 * k, 0.024 * k], g); }; x.fillStyle = INK; hand(e * 0.8); x.fillStyle = SKIN; hand(0);
      limb(x, [sh, el, w].map(S), [0.122 * k, 0.106 * k, 0.09 * k], TOP, e);
      /* the sleeve runs into the sweater without a line */
      x.save(); x.translate(0, d * k); x.scale(k, k); x.clip(P(BODY)); x.scale(1 / k, 1 / k); x.fillStyle = TOP; x.beginPath(); x.arc(s * 0.194 * k, -1.204 * k, 0.061 * k + e * 1.3, 0, TAU); x.fill(); x.restore();
    }
    x.save(); x.translate(...S([0, 1.5 - d])); const r = 0.0148 * k; x.scale(r, r); face(x, o.mood, clamp(k * 0.018, 0.9, 2.4) / r, Math.max(1, 0.55 / r)); x.restore();
  }
  /* him with a thin light edge, k pixels to the metre, sq: how much his height is squeezed in the muon's view */
  const lay = document.createElement('canvas'), cut = document.createElement('canvas');
  function man(x, px, py, k, o = {}, sq = 1) {
    const z = x.getTransform().a, w = Math.ceil(1.7 * k * z), h = Math.ceil(2.15 * k * z);
    for (const c of [lay, cut]) if (c.width < w + 2 || c.height < h + 2) { c.width = Math.max(c.width, w + 2); c.height = Math.max(c.height, h + 2); }
    const g = lay.getContext('2d'), q = cut.getContext('2d');
    for (const v of [g, q]) { v.setTransform(1, 0, 0, 1, 0, 0); v.globalCompositeOperation = 'source-over'; v.clearRect(0, 0, w + 2, h + 2); }
    g.setTransform(z, 0, 0, z, w / 2, h - 0.08 * k * z); body(g, k, o); g.setTransform(1, 0, 0, 1, 0, 0);
    q.drawImage(lay, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#f4f7fb'; q.fillRect(0, 0, w + 2, h + 2);
    const W = w / z, H = h / z, X = px - W / 2, Y = -H + 0.08 * k, m = clamp(k * 0.02, 1.1, 1.7);
    at(x, 0, py, 1, sq, () => { for (let i = 0; i < 12; i++) { const a = i * TAU / 12; x.drawImage(cut, 0, 0, w, h, X + m * Math.cos(a), Y + m * Math.sin(a) / sq, W, H); } x.drawImage(lay, 0, 0, w, h, X, Y, W, H); });
  }

  /* ---- the sky at dusk: flat bands that get lighter toward the ground, a moon, stars and far hills. Painted once for each size ---- */
  const BANDS = ['#0b1430', '#0f1c3f', '#14274f', '#1a3460', '#224271', '#2c5182'];
  function sky(x, W, H, top, low, hills) {
    const c = Game.sheet(x, 'msky' + hills, [top, low].join(), W, H, g => {
      const h = low - top; BANDS.forEach((q, i) => { const y = top + h * i / 6; g.fillStyle = q; g.beginPath(); g.moveTo(0, H); g.lineTo(0, i ? y + 8 : 0); if (i) g.bezierCurveTo(W * 0.3, y - h * 0.035, W * 0.62, y + h * 0.05, W, y - 6); else g.lineTo(W, 0); g.lineTo(W, H); g.closePath(); g.fill(); });
      let z = 91; const r = () => (z = z * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 70; i++) { const a = r() * W, b = r(); g.globalAlpha = (0.35 + 0.5 * r()) * (1 - b * 0.7); dot(g, a, top + b * h * 0.5, 0.5 + 0.7 * r(), '#dbe6ff'); } g.globalAlpha = 1;
      if (!hills) return;
      const s = clamp(W / 800, 0.6, 1.2), hill = (y, a, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, H); g.lineTo(0, y); for (let i = 1; i <= 8; i++) g.lineTo(W * i / 8, y - a * (0.35 + 0.65 * Math.abs(Math.sin(i * 1.9 + a)))); g.lineTo(W, H); g.fill(); };
      hill(low - 26 * s, 74 * s, '#254a75'); hill(low - 6 * s, 50 * s, '#1f4168');
    }); Game.put(x, c, 0, 0);
  }
  const cloud = (x, a, b, k, c = '#3c5f92', d = '#345585') => at(x, a, b, k, k, () => art(x, [['M-34 8C-48 8-47-8-32-8C-30-20-12-22-7-13C1-24 20-20 21-8C36-11 41 8 27 8Z', c], ['M-40 3C-24 7 14 7 35 1C34 6 31 8 27 8L-34 8C-38 8-40 6-40 3Z', d]]));

  /* Mount Li, painted once on a hidden sheet and then only moved, because in the muon's view it goes up past us in every frame. It is painted as Earth sees it and squeezed top to bottom by sq, all of it alike: rock, snow, trees and rail.
     From back to front: the rock in light and dark planes, its cracks, the snow cap with the flag, the ledges with what grows on them, the plates and the rail that the lift runs on */
  const EDGE = [[0.5, 2], [0.8, 7], [1.15, 1], [1.6, 9], [2, 5], [2.35, -2], [2.8, 6], [3.3, 8], [3.65, 1], [4.1, 7], [4.55, 3], [4.9, -1], [5.4, 8], [5.85, 4], [6.3, 9], [6.7, 1], [7.1, 5], [7.55, -2], [8, 4]];
  /* the folds of the rock from left to right, as parts of its width. The light comes from the left, so the rock is light up to a ridge and dark from there to the next gully */
  const FOLD = [[0, 0.9, 1.8, 2.75, 3.6, 4.4, 5.6, 6.5, 7.4, 9],
    [0.36, 0.27, 0.34, 0.24, 0.31, 0.22, 0.33, 0.21, 0.29, 0.2], [0.5, 0.44, 0.46, 0.4, 0.5, 0.42, 0.47, 0.38, 0.47, 0.4],
    [0.62, 0.7, 0.62, 0.71, 0.66, 0.75, 0.65, 0.72, 0.64, 0.72], [0.74, 0.83, 0.77, 0.86, 0.79, 0.88, 0.8, 0.87, 0.78, 0.86]];
  const ROCK = ['#7185a6', '#52647f', '#647797', '#46566f', '#56688a'], SEAM = '#3a4860', SNOW = ['#f3f7fc', '#c9d8ea'];
  /* ledges: where it begins, how deep it lies in km, how wide, and what is on it: 1 snow, 2 grass, 3 firs, 4 the goat's own ledge, where the grass stays clear of its hooves */
  const LEDGE = [[0.19, 2.1, 0.27, 1], [0.57, 3.1, 0.3, 1, 3], [0.17, 3.5, 0.2, 2], [0.26, 5.16, 0.48, 2, 4], [0.18, 6.45, 0.24, 1], [0.56, 6.9, 0.32, 2, 3]];
  const shape = (x, pts, c, ink, w = 1.4) => { poly(x, pts, c); if (ink) { x.strokeStyle = ink; x.lineWidth = w; x.lineJoin = 'round'; x.stroke(); } };
  function mount(x, Y, sq, cx, W, m, foot, rx) {
    const one = (Y(1) - Y(0)) / sq, up = 34 * m, l = rx - 9 * m, high = up + (foot - Y(0)) / sq;
    Game.put(x, Game.sheet(x, 'mount', [sq.toFixed(4), m.toFixed(3), one.toFixed(2), cx.toFixed(1)].join(), W - l, high * sq, c => { c.scale(1, sq); c.translate(-l, up); rock(c, one, cx, W, m, high - up, rx); }), l, Y(0) - up * sq);
  }
  function rock(x, one, cx, W, m, base, rx) {
    const w = W - cx, X = a => cx + w * a, Y = d => d * one, peak = X(0.62), e = 1.5, sd = i => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
    const rim = d => { let i = 1; while (i < EDGE.length - 1 && EDGE[i][0] < d) i++; const [a, p] = EDGE[i - 1], [b, q] = EDGE[i]; return cx + (12 + mix(p, q, clamp((d - a) / (b - a), 0, 1))) * m; };
    const line = (q, col, lw) => { x.beginPath(); q.forEach((p, i) => i ? x.lineTo(...p) : x.moveTo(...p)); x.strokeStyle = col; x.lineWidth = lw; x.lineCap = x.lineJoin = 'round'; x.stroke(); };
    const all = [[peak, Y(0.12)], [X(0.55), Y(0.26)], [X(0.5), Y(0.24)], [X(0.41), Y(0.44)], [X(0.33), Y(0.4)], [X(0.25), Y(0.52)], ...EDGE.map(([d, j]) => [cx + (12 + j) * m, Y(d)]), [cx + 3 * m, base - 6 * m], [cx - 5 * m, base], [W + 4, base], [W + 4, Y(0.92)], [X(0.93), Y(0.74)], [X(0.87), Y(0.72)], [X(0.78), Y(0.42)], [X(0.72), Y(0.4)]];
    x.save(); shape(x, all, ROCK[4]); x.clip();
    /* the planes, one between each fold and the next */
    const fold = (f, i) => f === 0 ? -20 + cx : f > 4 ? W + 8 : X(FOLD[f][i]), D = FOLD[0], last = D.length - 1, dy = i => i === last ? base + 2 : Y(D[i]);
    for (let f = 0; f < 5; f++) shape(x, [...D.map((_, i) => [fold(f, i), dy(i)]), ...D.map((_, i) => [fold(f + 1, last - i), dy(last - i)])], ROCK[f]);
    /* facets: here and there a corner of a plane turns a little more to the light, or away from it */
    for (let f = 0; f < 4; f++) for (let i = 1; i < last; i++) { const out = (FOLD[f + 1][i] > FOLD[f + 1][i - 1]) === (f % 2 === 0), a = fold(f, i) + (f ? 0 : 12 * m + 20), b = fold(f + 1, i); if (sd(f * 11 + i) < 0.3) continue; shape(x, [[b, dy(i)], [fold(f + 1, i - 1), dy(i - 1)], [mix(a, b, out ? 0.45 : 0.6), mix(dy(i - 1), dy(i), 0.62)]], f % 2 ? '#3f4e68' : f ? '#7083a4' : '#8194b4'); shape(x, [[b, dy(i)], [fold(f + 1, i + 1), dy(i + 1)], [mix(a, b, 0.5), mix(dy(i), dy(i + 1), 0.4)]], f % 2 ? '#5b6d8a' : f ? '#5a6c8c' : '#667a9b'); }
    /* layers in the rock, all tilted the same way, broken off at the folds */
    for (let i = 0; i < 15; i++) { const d = 1.35 + i * 0.46, a = 0.1 + 0.8 * sd(i * 3 + 2), n = 0.09 + 0.1 * sd(i + 40); line([[X(a), Y(d)], [X(a + n * 0.55), Y(d + 0.035)], [X(a + n), Y(d + 0.02 + 0.03 * sd(i))]], 'rgba(40,52,74,.42)', 1.3 * m); }
    /* cracks */
    for (const [a, d, s, n] of [[0.29, 2.5, 1, 0.8], [0.66, 1.95, -1, 0.7], [0.43, 3.3, 1, 1], [0.9, 3.7, -1, 1.1], [0.62, 5.75, 1, 0.9], [0.27, 5.7, -1, 0.5], [0.4, 7, 1, 0.9], [0.88, 7.5, -1, 0.7]]) { const p = [[0, 0], [0.012, 0.12], [-0.006, 0.25], [0.02, 0.42], [0.012, 0.55], [0.035, 0.75], [0.03, 1]].map(([u, v]) => [X(a + s * u), Y(d + v * n)]); line(p.slice(0, 5), SEAM, 1.9 * m); line(p.slice(4), SEAM, 1.1 * m); if (n > 0.75) line([p[3], [X(a + s * 0.05), Y(d + 0.52 * n)], [X(a + s * 0.058), Y(d + 0.64 * n)]], SEAM, 1.1 * m); }
    /* the snow cap: it lies deeper in the gullies and thinner on the ridges, and a blue shadow falls on its far side */
    const cap = [[-0.1, 0.62], [0.05, 0.72], [0.09, 0.9], [0.13, 0.78], [0.17, 0.98], [0.21, 0.86], [0.27, 1.24], [0.32, 0.98], [0.37, 1.1], [0.42, 1.52], [0.48, 1.7], [0.52, 1.28], [0.57, 1.02], [0.61, 1.18], [0.66, 0.98], [0.71, 1.42], [0.76, 1.66], [0.81, 1.45], [0.85, 1.12], [0.9, 1.4], [0.95, 1.2], [1.04, 1.56]].map(([a, d]) => [X(a), Y(d)]);
    x.save(); x.translate(0, 3.4 * m); shape(x, [[X(0), -40], ...cap, [W + 4, -40]], 'rgba(35,46,68,.55)'); x.restore();
    shape(x, [[X(0), -40], ...cap, [W + 4, -40]], SNOW[0]);
    x.save(); shape(x, [[X(0), -40], ...cap, [W + 4, -40]]); x.clip();
    shape(x, [[peak, Y(0.1)], [X(0.68), Y(0.5)], [X(0.63), Y(0.78)], [X(0.68), Y(1.2)], [X(0.72), Y(2)], [W + 9, Y(2)], [W + 9, -40]], SNOW[1]);
    shape(x, [[X(0.5), Y(0.24)], [X(0.47), Y(0.62)], [X(0.5), Y(0.95)], [X(0.47), Y(1.8)], [X(0.58), Y(1.4)], [X(0.545), Y(0.75)], [X(0.555), Y(0.26)]], '#dbe6f3'); shape(x, [[X(0.33), Y(0.38)], [X(0.31), Y(0.7)], [X(0.34), Y(1.3)], [X(0.4), Y(1)], [X(0.38), Y(0.6)]], '#dbe6f3');
    shape(x, [[X(0.78), Y(0.42)], [X(0.8), Y(0.85)], [X(0.78), Y(1.2)], [X(0.83), Y(1.4)], [X(0.87), Y(0.9)], [X(0.87), Y(0.7)]], '#dbe6f3'); x.restore();
    x.restore(); shape(x, all); x.strokeStyle = INK; x.lineWidth = e; x.lineJoin = 'round'; x.stroke();
    LEDGE.forEach(([a, d, n, ...on], i) => ledge(x, X(a), X(a + n), Y(d), m, on, i * 7 + 3, sd));
    /* a flag on the top */
    art(at0(x, peak, Y(0.12), m), [['M0 2V-26', 0, INK, 3.4], ['M0 1V-26', 0, '#c9d3e2', 1.6], ['M1 -26L19 -21L1 -15Z', '#ff5a6a', INK]], 1.3); x.restore();
    /* loose stones at the foot */
    for (const [a, r] of [[0.16, 6], [0.24, 4], [0.33, 7.5], [0.41, 4.5], [0.62, 5.5], [0.7, 8]]) stone(x, X(a), base - 2.5 * m, r * m);
    /* the rail. Its brackets reach into the rock, each on a plate that is bolted to it */
    for (let d = 0.8; d < 8.3; d += 1) { const b = Y(d), a = rim(d) + 3 * m; if (b > base - 8 * m) continue; box(x, rx, b - 1.6 * m, a - rx, 3.2 * m, 0, '#8b97ab', INK, 1.1); box(x, a - 2.4 * m, b - 5 * m, 5 * m, 10 * m, 1 * m, '#98a4b7', INK, 1.2); for (const s of [-2.9, 2.9]) dot(x, a + 0.1 * m, b + s * m, 0.9 * m, INK); }
    x.lineCap = 'butt'; x.beginPath(); x.moveTo(rx, Y(0.45)); x.lineTo(rx, base); x.strokeStyle = INK; x.lineWidth = 6.4 * m; x.stroke(); x.strokeStyle = '#aab5c6'; x.lineWidth = 3.4 * m; x.stroke();
  }
  const at0 = (x, a, b, k) => { x.save(); x.translate(a, b); x.scale(k, k); return x; };
  const stone = (x, a, b, r) => { shape(x, [[a - r * 1.25, b], [a - r, b - r * 0.75], [a - r * 0.2, b - r * 1.1], [a + r * 0.8, b - r * 0.7], [a + r * 1.2, b]], '#54667f', INK, 1.2); shape(x, [[a - r, b - r * 0.7], [a - r * 0.2, b - r * 1.02], [a + r * 0.1, b - r * 0.5], [a - r * 0.7, b - r * 0.35]], '#8194b4'); };
  /* a step in the rock from a to b. What stands on it stands on the line y, in the middle of its top: the back edge is above that line, against the wall, and the lip below. Under the lip the rock falls back into the wall, so only the lip has a dark line */
  function ledge(x, a, b, y, m, on, q, sd) {
    const n = Math.max(4, Math.round((b - a) / (12 * m))), back = [], lip = [], foot = [], shade = [];
    for (let i = 0; i <= n; i++) { const g = i === 0 || i === n ? 0 : i === 1 || i === n - 1 ? 0.75 : 1, p = mix(a, b, i / n), r = s => sd(q + i + s); back.push([p, y - (2.2 + 2 * r(0)) * m * g]); lip.push([p + (g ? (r(20) - 0.5) * 5 * m : 0), y + (2.2 + 2 * r(9)) * m * g + (g ? 0 : 0.6 * m)]); foot.push([p + (g ? (r(31) - 0.35) * 7 * m : 0), y + (g ? 6 + (i % 2 ? 9 : 3) * r(40) + 4 * g : 1.5) * m]); shade.push([p + (g ? 5 * m : 0), foot[i][1] + (g ? 4 + 5 * r(50) : 0) * m]); }
    const snow = on[0] === 1, round = q => q.slice().reverse();
    shape(x, [...lip, ...round(shade)], 'rgba(30,40,60,.42)'); shape(x, [...lip, ...round(foot)], '#8596b4');
    for (let i = 1; i < n; i++) shape(x, [lip[i], lip[i + 1], foot[i + 1], [mix(foot[i][0], foot[i + 1][0], 0.35), foot[i][1]]], i % 2 ? '#5f7190' : '#71839f');
    const trim = (c, w) => { x.beginPath(); lip.forEach((p, i) => i ? x.lineTo(...p) : x.moveTo(...p)); x.strokeStyle = c; x.lineWidth = w; x.lineCap = x.lineJoin = 'round'; x.stroke(); };
    const firs = () => { if (!on.includes(3)) return; const p = mix(a, b, 0.68); fir(x, p, y + 0.2 * m, 0.95 * m, snow); fir(x, p + 12 * m, y + 1.4 * m, 0.62 * m, snow); };
    if (snow) { /* it hangs over the lip in soft lobes */
      const top = c => { c.beginPath(); back.forEach(([p, r], i) => i ? c.lineTo(p, r - 1.6 * m) : c.moveTo(p, r)); for (let i = n; i > 0; i--) { const [p, r] = lip[i], [s, u] = lip[i - 1]; c.lineTo(p, r + 0.8 * m); c.quadraticCurveTo((p + s) / 2, Math.max(r, u) + (4 + 5 * sd(q + i + 80)) * m, s, u + 0.8 * m); } c.closePath(); };
      top(x); x.strokeStyle = 'rgba(24,33,52,.75)'; x.lineWidth = 2; x.stroke(); x.fillStyle = SNOW[1]; x.fill(); x.save(); top(x); x.clip(); shape(x, [...back.map(([p, r]) => [p, r - 9 * m]), ...round(lip).map(([p, r]) => [p, r - 0.4 * m])], SNOW[0]); x.restore();
    } else { shape(x, [...back, ...round(lip)], '#5f8f69'); shape(x, [...back.map(([p, r]) => [p, r + 0.4 * m]), ...round(back.map(([p, r]) => [p, (r + y) / 2 + 0.6 * m]))], '#4d7a5b'); trim(INK, 1.3); firs();
      for (let i = 0; i < n + 2; i++) { const p = mix(a, b, (i + 0.7) / (n + 2.4)) + 3 * m * (sd(q + i + 90) - 0.5), h = (4 + 3.4 * sd(q + i + 95)) * m, r = y + 2.4 * m; if (sd(q + i + 100) < 0.3 || on.includes(4) && p > mix(a, b, 0.2) && p < mix(a, b, 0.78)) continue; for (const [col, lw] of [[INK, 2.8], ['#8fc58a', 1.4]]) { x.strokeStyle = col; x.lineWidth = lw; x.lineCap = 'round'; x.beginPath(); for (const s of [-1, 0, 1]) { x.moveTo(p, r); x.lineTo(p + s * 2.6 * m, r - h * (s ? 0.7 : 1)); } x.stroke(); } } }
    if (snow) firs();
  }
  /* a small mountain fir with three skirts, light on the left, with snow on it where there is snow around it */
  const fir = (x, a, b, k, snow) => { art(at0(x, a, b, k), [['M-1.8 0V-7H1.8V0Z', '#5a4030', INK], ['M0 -37L6 -26.500L4 -26.800L9 -16.800L6.5 -17.200L11 -5.500Q0 -2.5 -11 -5.500L-6.5 -17.200L-9 -16.800L-4 -26.800L-6 -26.500Z', '#2f6f52', INK], ['M0 -34.500L-4.5 -27.500L-2.5 -27.800L-7 -18L-4.5 -18.400L-9 -6.500Q-5 -5 -2 -4.800Q-4 -18 0 -34.500Z', '#4a9068']], 1.3); if (snow) art(x, [['M0 -37L4 -30L1.5 -31L-0.5 -28.500L-2 -31L-4 -30ZM-7.5 -20L-3 -21L1 -18.500L-2 -18L-4 -16.500L-6 -18ZM-10 -8.500L-5 -10L0 -7.500L5 -9.500L2 -5.500L-3 -6Z', SNOW[0]]], 1); x.restore(); };
  /* the ground: a meadow, pines and the station hut */
  function ground(x, W, H, g, m, sq, cx) {
    x.fillStyle = '#24503f'; x.fillRect(0, g, W, Math.max(0, H - g)); x.fillStyle = '#1c4034'; x.fillRect(0, g + 9 * m, W, Math.max(0, H - g)); x.fillStyle = '#4f8f5a'; x.fillRect(0, g - 1, W, 3 * sq + 0.6);
    if (H - g > 40) { /* the ground cut open, where there is room to see it */
      const lay = (y, a, c) => { x.fillStyle = c; x.beginPath(); x.moveTo(0, H + 4); x.lineTo(0, y); for (let i = 1; i <= 10; i++) x.lineTo(W * i / 10, y + a * Math.sin(i * 1.9 + a)); x.lineTo(W, H + 4); x.fill(); };
      lay(g + 22 * m, 3, '#4a3d38'); lay(g + 66 * m, 6, '#3f3432'); lay(g + 128 * m, 8, '#352c2d'); lay(g + 210 * m, 6, '#2c2528');
      let q = 37; const n = () => (q = q * 16807 % 2147483647) / 2147483647; n(); n(); for (let i = 0; i < 46; i++) { const a = n() * W, b = g + (34 + 300 * n()) * m, s = (2.5 + 5 * n()) * m; x.fillStyle = i % 3 ? '#5b4c46' : '#6b5c56'; x.beginPath(); x.ellipse(a, b, s * 1.4, s * Math.max(0.4, sq), 0, 0, TAU); x.fill(); }
    }
    const pine = (a, k) => at(x, a, g + 3 * sq, 1, sq, () => fir(x, 0, 0, k));
    for (const [a, k] of [[0.9, 1], [0.955, 0.8], [0.84, 0.7]]) pine(cx + (W - cx) * a, k * m);
  }
  /* the goat of the shared drawings (props.js), on a ledge: it has seen everything */
  const goat = (x, a, b, k, sq, glad, t, o) => Props.goat(x, a, b, k, { sq, glad, t: Kit.reduce ? 0 : t, ...o });

  /* ---- the weather balloon. (a, b) is its counter box on the start line ---- */
  const balloon = (x, a, b, k, t) => at(x, a, b, k, k, () => { const s = Math.sin(t * 1.1) * 1.2; art(x, [[`M0 -8Q${s} -14 ${s} -20`, 0, '#e6edf7', 1.3], [`M${s - 4} -18L${s} -24L${s + 4} -18Z`, '#ff9f43', INK], [`M${s} -22C${s - 11} -28 ${s - 19} -38 ${s - 19} -48A19 18 0 0 1 ${s + 19} -48C${s + 19} -38 ${s + 11} -28 ${s} -22Z`, '#fff3da', INK], [`M${s + 5} -65.500A19 18 0 0 1 ${s + 19} -48C${s + 19} -38 ${s + 11} -28 ${s} -22C${s + 8} -34 ${s + 11} -50 ${s + 5} -65.500Z`, '#f0d9ae'], [`M${s} -22C${s - 11} -28 ${s - 19} -38 ${s - 19} -48A19 18 0 0 1 ${s + 19} -48C${s + 19} -38 ${s + 11} -28 ${s} -22Z`, 0, INK], ['M-11 -8H11V7H-11Z', '#e5484f', INK], ['M-7 -4.500H7V3.500H-7Z', '#12203a', INK]], 1.5 / k); });

  /* ---- the lift: a girder from the rail, the detector slab over its left part, room for Mr. Li beside it.
     o: { l, r: the slab, rx: the rail, y: the top of the slab, h: its height, sq, foot: the ground, lit: 0 to 1 } ---- */
  function lift(x, o, m) {
    const { l, r, rx, y, sq } = o, h = o.h * sq, f = y + h, g = 9 * m * sq, e = 1.5, arm = Math.min(30 * m * sq, Math.max(0, o.foot - f - g));
    if (arm > 6) { const a = rx - (rx - r) * 0.95; x.strokeStyle = INK; x.lineCap = 'round'; x.lineWidth = 5.5 * m; x.beginPath(); x.moveTo(a, f + g); x.lineTo(rx, f + g + arm); x.stroke(); x.strokeStyle = '#d98a2b'; x.lineWidth = 3 * m; x.stroke(); }
    box(x, l - 5 * m, f, rx - l + 9 * m, g, 1.5, '#f2a53c', INK, e); x.save(); rr(x, l - 5 * m, f, rx - l + 9 * m, g, 1.5); x.clip(); x.strokeStyle = '#b86f1f'; x.lineWidth = 1.5 * m; x.beginPath(); for (let a = l - 5 * m; a < rx; a += 14 * m) { x.moveTo(a, f + g); x.lineTo(a + 7 * m, f); x.lineTo(a + 14 * m, f + g); } x.stroke(); x.restore(); rr(x, l - 5 * m, f, rx - l + 9 * m, g, 1.5); x.strokeStyle = INK; x.lineWidth = e; x.stroke();
    for (const q of [-6, 6]) at(x, rx, f + g / 2 + q * m * sq, m, m * sq, () => dot(x, 0, 0, 4.6, '#5c6a80', INK, 1.4));
    /* the slab: a sheet that glows where a muon hits, and the reading on its front */
    const top = Math.max(2.5, 6 * m * sq); box(x, l, y, r - l, h, 3, '#1a2740', INK, e); x.fillStyle = mixc('#4fb7a4', '#c9fff0', o.lit || 0); rr(x, l + 0.7, y + 0.7, r - l - 1.4, top, 2.4); x.fill(); x.fillStyle = INK; x.fillRect(l, y + top, r - l, 1.2);
  }
  const mixc = (a, b, u) => '#' + [1, 3, 5].map(i => Math.round(mix(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), clamp(u, 0, 1))).toString(16).padStart(2, '0')).join('');

  /* ---- muons ---- */
  const muon = (x, a, b, r) => { x.beginPath(); x.arc(a, b, r, 0, TAU); x.fillStyle = PINK; x.fill(); x.strokeStyle = '#ffe3f3'; x.lineWidth = 0.9; x.stroke(); };
  /* the muon we ride with, r across the middle. mood: '', 'wow' or 'glee'. hold: [dx, dy] of the hand with the tape */
  function hero(x, a, b, r, mood, t, hold) {
    const e = clamp(r * 0.075, 1.4, 2.2), arm = (p, q, c) => { x.beginPath(); x.moveTo(...p); x.quadraticCurveTo(...c, ...q); x.strokeStyle = INK; x.lineWidth = r * 0.2 + 2 * e; x.lineCap = 'round'; x.stroke(); x.strokeStyle = PINKD; x.lineWidth = r * 0.2; x.stroke(); dot(x, q[0], q[1], r * 0.17, PINK, INK, e); };
    dot(x, a, b, r + e + 1.1, '#f4f7fb');
    const up = mood === 'glee'; arm([a - r * 0.85, b + r * 0.2], up ? [a - r * 1.5, b - r * 0.75] : [a - r * 1.35, b + r * 0.55], [a - r * 1.4, b + r * (up ? 0.2 : 0.1)]);
    arm([a + r * 0.85, b + r * 0.2], hold, [a + r * 1.3, b + r * 0.15]);
    dot(x, a, b, r, PINK, INK, e); at(x, a, b, r / 20, r / 20, () => {
      const z = e / (r / 20); if (mood === 'wow') { for (const s of [-1, 1]) { dot(x, s * 6.5, -4, 5, '#fff', INK, z * 0.8); dot(x, s * 6.5, -3.4, 1.9, INK); } art(x, [['M-3 6A3 3.600 0 1 0 3 6A3 3.600 0 1 0 -3 6Z', '#5b1d3d', INK]], z * 0.8); }
      else { art(x, [['M-14.500 -8.500H-1.500L-2.500 -2.500Q-3.500 1 -8 1Q-13 1 -14 -3ZM14.500 -8.500H1.500L2.500 -2.500Q3.500 1 8 1Q13 1 14 -3Z', INK], ['M-19 -7.500L-14 -8M19 -7.500L14 -8M-2 -7.500H2', 0, INK, 2.2], ['M-11.500 -6L-7 -6M5 -6L9.500 -6', 0, '#8fa6c8', 1.6]], z); art(x, [[up ? 'M-6 4.500Q0 6 6 4.500Q5 11 0 11Q-5 11 -6 4.500Z' : 'M-4.500 6.500Q0 10 4.500 6', up ? '#5b1d3d' : 0, INK, up ? z * 0.8 : 2]], z); }
      /* µ with a minus sign */ art(x, [['M-2.800 12.600V17.400M-2.800 14.500Q-2.500 15.900 -.9 15.900Q.8 15.900 .8 14.200V12.600V15.800M2.800 12H5.200', 0, '#fff', 1.2]], z); });
  }
  /* a dial whose hand goes once round in the time that was set. u: how far it has gone, ring: it went off */
  function clock(x, a, b, r, u, ring, t) {
    const s = ring ? Math.sin(t * 40) * 1.4 : 0; a += s; const e = 1.5;
    for (const q of [-1, 1]) { x.save(); x.translate(a, b); x.rotate(q * 0.62); art(x, [[`M${-r * 0.34} ${-r * 0.98}Q0 ${-r * 1.55} ${r * 0.34} ${-r * 0.98}Z`, '#ffd60a', INK]], e); x.restore(); }
    dot(x, a, b, r, '#fff8e8', INK, e); if (u > 0) { x.beginPath(); x.moveTo(a, b); x.arc(a, b, r * 0.8, -TAU / 4, -TAU / 4 + TAU * Math.min(u, 1)); x.closePath(); x.fillStyle = ring ? '#ffd9a0' : '#ffc3e2'; x.fill(); }
    x.strokeStyle = INK; x.lineCap = 'round'; for (let i = 0; i < 12; i++) { const g = i * TAU / 12; x.lineWidth = i % 3 ? 1 : 1.8; x.beginPath(); x.moveTo(a + r * 0.84 * Math.cos(g), b + r * 0.84 * Math.sin(g)); x.lineTo(a + r * 0.7 * Math.cos(g), b + r * 0.7 * Math.sin(g)); x.stroke(); }
    const g = -TAU / 4 + TAU * Math.min(u, 1); x.lineWidth = 2.2; x.strokeStyle = '#e5384f'; x.beginPath(); x.moveTo(a, b); x.lineTo(a + r * 0.66 * Math.cos(g), b + r * 0.66 * Math.sin(g)); x.stroke(); dot(x, a, b, 2.2, INK);
    if (ring) for (const q of [-1, 1]) { x.strokeStyle = '#ffd60a'; x.lineWidth = 2; for (const i of [0, 1]) { x.beginPath(); x.arc(a - s, b, r * (1.3 + i * 0.2), q > 0 ? -0.5 : Math.PI - 0.2, q > 0 ? 0.2 : Math.PI + 0.5); x.stroke(); } }
  }
  /* a tape measure hanging from (a, y0) down to y1 */
  function tape(x, a, y0, y1, w) {
    const h = Math.max(2, y1 - y0); x.fillStyle = INK; x.fillRect(a - w / 2 - 1.3, y0, w + 2.6, h + 1.3); x.fillStyle = '#ffd60a'; x.fillRect(a - w / 2, y0, w, h); x.fillStyle = INK; for (let i = 1; i * 6 < h - 2; i++) x.fillRect(a - w / 2, y0 + i * 6, i % 5 ? w * 0.36 : w * 0.62, 1.1);
    box(x, a - w / 2 - 3.5, y1 - 2, w + 7, 4.5, 1.5, '#ff5a6a', INK, 1.3);
  }
  /* a speech bubble that ends at (tx, ty). side: which way the words lie from there */
  function bubble(x, rows, l, y, tx, ty, s, W) {
    const w = Math.max(...rows.map(t => Kit.width(x, t, s, 700))) + 20, h = rows.length * (s + 4) + 13; l = clamp(l, 6, W - w - 6);
    const a = clamp(tx + (tx < l ? 0 : 0), l + 12, l + w - 12); x.lineJoin = 'round'; x.fillStyle = '#fffaf0'; x.strokeStyle = INK; x.lineWidth = 2;
    rr(x, l, y, w, h, 10); x.stroke(); x.beginPath(); if (tx < l) { const q = clamp(ty, y + 12, y + h - 12); x.moveTo(l + 1.5, q - 6); x.lineTo(tx, ty); x.lineTo(l + 1.5, q + 6); } else { const top = ty < y; const q = top ? y + 1.5 : y + h - 1.5; x.moveTo(a - 6, q); x.lineTo(tx, ty); x.lineTo(a + 6, q); } x.stroke(); x.fill(); rr(x, l, y, w, h, 10); x.fill();
    rows.forEach((t, i) => Kit.txt(x, t, l + w / 2, y + 7 + (i + 0.5) * (s + 4), { a: 'center', s, w: 700, c: INK })); return [l, y, l + w, y + h];
  }
  return { INK, PINK, art, at, dot, box, poly, man, sky, cloud, mount, ground, goat, balloon, lift, muon, hero, clock, tape, bubble, mixc };
})();

/* ---------- the game ---------- */
if (MuonArt) {
const { $, TAU, clamp, mix, txt, width, rr, reduce } = Kit, R = MuonRounds, A = MuonArt, INK = A.INK;
const MANY = 240, EACH = 1000;                     /* dots, and how many muons each stands for. With 240 000 the luck of the decays moves the count by 0.1 points at most */
const WORD = { 1: 'half', 2: 'a quarter', 3: 'an eighth' }, GOAL = { 1: '50%', 2: '25%', 3: '12.5%' }, RIDE = m => m.k === 'ride' || m.k === 'squeeze';
const USES = { place: ['gd'], speed: ['gv'], ride: ['gl', 'ga'], squeeze: ['gv', 'ga'] }, ALL = ['gd', 'gv', 'gl', 'ga'], VAR = { gd: 'd', gv: 'b', gl: 'L', ga: 'a' };
const J = { n: -1, st: 'aim', t: 0, m: null, r: null, bad: 0, shown: 4, clock: 0 }; let last = [], dots = [], pals = [];
const f3 = v => v.toPrecision(3), km = v => (+v).toFixed(2) + ' km', cc = v => { const q = +(+v).toFixed(4); return (String(q).split('.')[1] || '').length > 3 ? q + 'c' : q.toFixed(3) + 'c'; }, us = v => (+v < 10 ? (+v).toFixed(2) : (+v).toFixed(1)) + ' µs', pct = v => (100 * v).toFixed(1) + '%', cap = s => s[0].toUpperCase() + s.slice(1);
const ans = () => { const o = {}; for (const i of USES[J.m.k]) o[VAR[i]] = +$(i).value; return o; };

/* sounds of its own: one click for each muon counted, as a real counter gives, and the ring of the alarm */
if (typeof Sfx !== 'undefined' && Sfx.bank) {
  const B = Sfx.bank;
  B.count = { s: 0.05, top: 0.22, soft: 0.6, make(o, S, k, n) { for (let i = 0; i < o.length; i++) { const t = i / S; o[i] += Math.exp(-t / 0.0022) * (0.75 * Math.sin(TAU * 2300 * t) + 0.35 * n()) + 0.25 * Math.exp(-t / 0.006) * Math.sin(TAU * 950 * t); } } };
  B.alarm = { s: 0.75, top: 0.2, soft: 0.8, make(o, S) { for (let i = 0; i < o.length; i++) { const t = i / S, u = (t * 16) % 1 / 16, g = Math.min(1, (0.72 - t) / 0.1); if (t < 0.72) o[i] += g * Math.exp(-u / 0.03) * Math.min(1, u / 0.0008) * (Math.sin(TAU * 2093 * t) + 0.6 * Math.sin(TAU * 2794 * t) + 0.25 * Math.sin(TAU * 5230 * t)); } } };
  B.bump = { s: 0.3, top: 0.36, soft: 0.6, make(o, S, k, n) { let w = 0; for (let i = 0; i < o.length; i++) { const t = i / S; w += TAU * (120 + 160 * Math.exp(-t / 0.03)) / S; o[i] += Math.exp(-t / 0.05) * Math.min(1, t / 0.002) * Math.sin(w) + 0.2 * n() * Math.exp(-t / 0.008); } } };
  Sfx.use('count', 'alarm', 'bump', 'endpop', 'endboing');
}

/* ---- rounds ---- */
const ask = m => m.k === 'place' ? `Put the detector where ${WORD[m.n]} of the muons are left` : m.k === 'speed' ? `Find the speed that leaves ${WORD[m.n]} of the muons` : m.k === 'ride' ? 'Ride a muon: set its tape and its alarm' : 'Ride a muon: find its speed and set its alarm';
const STORY = {
  place: m => `Muons rain down past Mr. Li’s balloon. Send his detector down Mount Li to the spot where exactly ${WORD[m.n]} of them are left.`,
  speed: m => `The detector is bolted to Mount Li today. How fast must the muons go so that exactly ${WORD[m.n]} of them are left when they reach it?`,
  ride: () => 'You ride along with a muon, and the mountain rushes up at you. Set the tape to the distance the muon sees from the balloon to the detector, and the alarm to go off on its own clock just as the detector arrives.',
  squeeze: () => 'You ride along with a muon. Its tape is already right. Find the speed that squeezes the mountain that much, then set the alarm to go off on the muon’s own clock just as the detector arrives.',
};
function fresh(step) {
  if (step) J.n++; const hard = J.n >= 3, k = !step && J.m ? J.m.k : J.n < R.ORDER.length ? R.ORDER[J.n] : Game.pick(['place', 'speed', 'squeeze', 'ride'].filter(q => q !== J.m.k));
  for (let i = 0; i < 40; i++) { J.m = R.deal(k, hard, Game.rnd, Game.pick); const id = [k, J.m.b, J.m.d, J.m.n].join(); if (!last.includes(id)) { last.push(id); if (last.length > 12) last.shift(); break; } }
  J.bad = 0; for (const i of ALL) $(i).closest('.ctl').hidden = !USES[k].includes(i);
  $('gvw').textContent = k === 'squeeze' ? 'Speed v' : 'Speed of the muons v';
  for (const i of USES[k]) Game.set(i, R.START[VAR[i]]); $('gnote').textContent = STORY[k](J.m); $('gout').textContent = ''; J.shown = k === 'place' ? R.START.d : J.m.d || 4; aim();
}
function lock(v) { for (const i of ALL) $(i).disabled = v; }
function aim() { J.st = 'aim'; J.t = 0; J.r = null; lock(false); $('ggo').disabled = $('gnew').disabled = false; $('ggo').textContent = RIDE(J.m) ? 'Ride along' : 'Release'; Game.say(ask(J.m)); if (typeof Sfx !== 'undefined') Sfx.cut(); }
/* when each muon decays: even shares of the half-life law in a random order, because each dot stands for 1000 of them */
const lives = n => { const q = Array.from({ length: n }, (_, i) => (i + Math.random()) / n); for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [q[i], q[j]] = [q[j], q[i]]; } return q.map(v => -Math.log2(v)); };
const normal = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(TAU * Math.random());
const spread = () => { dots = lives(MANY).map((life, i) => ({ life, x: ((i * 0.618034) % 1), y: Math.random(), late: 0.3 * Math.random() })); pals = lives(34).map((life, i) => ({ life, x: ((i * 0.618034 + 0.1) % 1), y: Math.random() })); };
function go() {
  if (J.st === 'run') return; if (J.st === 'won' || J.st === 'out') return fresh(J.st === 'won'); if (J.st === 'lost') return aim();
  const m = J.m, r = J.r = R.judge(m, ans()); J.ans = ans(); J.st = 'run'; J.t = 0; J.hits = 0; J.click = 0; spread(); lock(true); $('ggo').disabled = $('gnew').disabled = true; if (typeof Sfx !== 'undefined') Sfx.ready(0.1);
  if (RIDE(m)) { J.fly = 2.6; J.long = 1.7 + J.fly + 0.45; Game.say('The muon stands still, and the mountain rushes up'); }
  else {
    /* the count: the worked-out share, with the small luck of 240 000 decays, kept on the side where the answer is judged */
    const N = MANY * EACH, lo = r.goal - R.BAND, hi = r.goal + R.BAND, eps = 6e-4; let v = r.left + normal() * Math.sqrt(r.left * (1 - r.left) / N); v = r.won ? clamp(v, lo + eps, hi - eps) : r.how > 0 ? Math.max(v, hi + eps) : Math.min(v, lo - eps); J.count = clamp(v, 0, 1);
    J.fall = 1.3 + 0.1 * R.trip(m.k === 'place' ? J.ans.d : m.d, m.k === 'speed' ? J.ans.b : m.b).Tm; J.long = J.fall * 1.3 + 0.4; Game.say('Here they come...');
  }
}
function end() {
  const m = J.m, r = J.r, won = r.won; if (!won) J.bad++; J.st = won ? 'won' : J.bad >= 3 ? 'out' : 'lost'; Game.done(won); Game.say(verdict(m, r), won ? 'win' : 'miss'); if (J.st === 'out') window.Over && Over.end({ won: false, after: Ends.after('goat') });
  lock(won || J.st === 'out'); $('ggo').disabled = $('gnew').disabled = false; $('ggo').textContent = won ? 'Next round' : J.st === 'out' ? 'New muons' : 'Try again'; if (won) work(m); else $('gout').innerHTML = J.st === 'out' ? '<p class="note">That was the third try, so the next muons bring new numbers.</p>' : `<p class="note">${J.bad === 1 ? 'Two more tries' : 'One more try'} with these numbers.</p>`;
}
function verdict(m, r) {
  if (!RIDE(m)) return r.won ? `${pct(J.count)} are left. ${cap(WORD[m.n])} of them made it!` : `${pct(J.count)} are left. You need ${GOAL[m.n]}`;
  if (r.won) return 'The tape fits, and the alarm rings right on time!';
  const tape = m.k === 'squeeze' ? r.tapeWay > 0 ? 'Too fast: the mountain is closer than the tape says' : 'Too slow: the tape doesn’t reach the detector' : r.tapeWay > 0 ? 'The tape is too long' : 'The tape is too short', bell = r.alarmWay < 0 ? 'the alarm rang too early' : 'the detector came before the alarm';
  return r.tape ? 'The tape fits, but ' + bell : m.k === 'squeeze' ? tape : r.alarm ? 'The alarm is right, but ' + tape[0].toLowerCase() + tape.slice(1) : tape + ', and ' + bell;
}
/* after a win only: his method with this round's numbers */
function work(m) {
  const s = R.solve(m), b = m.b || s.b, q = R.trip(m.d || s.d, b), S = 'Δtₛ', T = 'Δtₘ', tile = [['γ', f3(q.g)], [S + ', the muon’s clock', us(q.Ts)], [T + ', clocks on Earth', us(q.Tm)], RIDE(m) ? ['Lₘ, the muon’s view', km(q.Lm)] : ['Lₛ, Earth’s view', km(m.d || s.d)]];
  if (RIDE(m)) tile.push(['Left, in both views', pct(q.left)]); else if (m.k === 'speed') tile.push(['v', cc(s.b)]);
  const x = m.n > 1 ? `${m.n}h` : 'h', say = m.k === 'place' ? `${S} = ${x} = ${us(m.n * R.HALF)}. ${T} = γ${S}. Lₛ = v${T}.` : m.k === 'speed' ? `${S} = ${x} = ${us(m.n * R.HALF)}. Lₛ = v${T} = vγ${S}, so vγ = Lₛ / ${S}.` : m.k === 'ride' ? `Lₘ = Lₛ / γ. ${S} = Lₘ / v.` : `γ = Lₛ / Lₘ. v = c√(1 − 1/γ²). ${S} = Lₘ / v.`;
  $('gout').innerHTML = '<div class="tiles">' + tile.map(([a, v]) => `<div class="tile"><span>${a}</span><b>${v}</b></div>`).join('') + `</div><p class="formula">${window.keepEq ? keepEq(say) : say}</p>`;
}
$('ggo').onclick = go; $('gnew').onclick = () => { if (J.st !== 'run') fresh(J.st === 'won'); };
for (const i of ALL) $(i).addEventListener('input', () => { if (J.st === 'lost') { aim(); $('gout').textContent = ''; } });

/* ---- the picture ---- */
const cutUp = (t, w, s) => { const rows = ['']; for (const q of t.split(' ')) { const u = rows[rows.length - 1], v = u ? u + ' ' + q : q; if (u && width(Kit._x, v, s, 700) > w) rows.push(q); else rows[rows.length - 1] = v; } return rows; };
/* rows of about the same length, so that no word stands alone */
const wrap = (t, w, s) => { const n = cutUp(t, w, s).length; let q = width(Kit._x, t, s, 700) / n; while (q < w && cutUp(t, q, s).length > n) q += 3; return cutUp(t, Math.min(q, w), s); };
const lab = (x, t, a, b, o = {}) => Game.label(x, t, a, b, { e: 'rgba(9,17,34,.92)', ...o });
const arrow = (x, a, y0, y1) => { const s = Math.sign(y1 - y0); for (const [c, w] of [['rgba(9,17,34,.92)', 6.4], ['#3ddc84', 3]]) { x.strokeStyle = x.fillStyle = c; x.lineWidth = w; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath(); x.moveTo(a, y0); x.lineTo(a, y1 - 7 * s); x.stroke(); x.beginPath(); x.moveTo(a, y1); x.lineTo(a - 5, y1 - 8.5 * s); x.lineTo(a + 5, y1 - 8.5 * s); x.closePath(); if (w > 4) { x.lineWidth = 3.4; x.stroke(); } x.fill(); } };
const JOKE = { 1: 'Half left! Like my coffee by 9 AM.', 2: 'A quarter left! Like my phone by lunch.', 3: 'An eighth left! Like my voice by Friday.' };

function draw(dt, t) {
  const { x, W, H } = simFit($('c2'), 0.6, 1.12, 600), m = J.m, nar = W < 600, ride = RIDE(m); Kit._x = x; J.clock = t;
  $('gdo').textContent = km($('gd').value); $('gvo').textContent = cc($('gv').value); $('glo').textContent = km($('gl').value); $('gao').textContent = us($('ga').value);
  if (J.st === 'run') { J.t += dt; if (J.t >= J.long) end(); }
  const hd = nar ? 42 : 40, gs = nar ? 27 : 32, T = hd + gs, z = nar ? 0.8 : clamp(H / 480, 0.85, 1.25), G = { x, W, H, nar, T, z, t, k: (nar ? 44 : 56 * z), dh: nar ? 26 : 30 * z, l: nar ? 50 : 72, r: Math.round(W * (nar ? 0.5 : 0.52)) };
  G.man = G.r + 0.54 * G.k; G.rx = G.r + 1.12 * G.k; G.cx = G.rx + 9 * z;
  x.save(); x.beginPath(); x.rect(0, T, W, H - T); x.clip(); (ride ? muonView : earthView)(G, dt); x.restore();
  /* the numbers of this round, under the task */
  x.fillStyle = '#15233f'; x.fillRect(0, hd, W, gs); const say = m.k === 'place' ? ['v = ' + cc(m.b), 'h = 1.56 µs at rest', `goal: ${GOAL[m.n]} left`] : m.k === 'speed' ? ['d = ' + km(m.d), 'h = 1.56 µs at rest', `goal: ${GOAL[m.n]} left`] : m.k === 'ride' ? ['v = ' + cc(m.b), 'Earth measures ' + km(m.d)] : ['Earth measures ' + km(m.d), 'the muon measures ' + km(m.L)];
  const s = nar ? 13 : 15.5, w = say.map(q => width(x, q, s, 700)), gap = Math.min(nar ? 26 : 54, (W - 16 - w.reduce((a, b) => a + b)) / Math.max(1, say.length - 1)); let a = (W - w.reduce((p, q) => p + q) - gap * (say.length - 1)) / 2; say.forEach((q, i) => { txt(x, q, a, hd + gs / 2 + 0.5, { s, w: 700, c: /goal/.test(q) ? '#ffe04a' : '#d5e2f5' }); a += w[i] + gap; });
  Game.banner(x, W, nar, hd);
}
const tag = (G, t) => lab(G.x, t, 9, G.T + (G.nar ? 14 : 18), { a: 'left', s: G.nar ? 12.5 : 14.5, w: 700, c: '#c9d9f0' });
const pose = st => st === 'won' ? { mood: 'glee', L: [-0.33, 1.63], R: [0.33, 1.63] } : st === 'lost' || st === 'out' ? { mood: 'sad', L: [-0.5, 1.05], R: [0.5, 1.05] } : { mood: st === 'run' ? 'wow' : 'up', L: [-0.42, 0.72] };
/* the front of the detector: how many of them it has counted, with a mark at the goal */
function reading(G, y, part, end) {
  const { x, l, r, nar, dh, z } = G, top = 6 * z + 1, mid = y + (dh + top) / 2, s = nar ? 13.5 : 16, a = l + 9, wt = width(x, '00.0%', s, 800), w = r - l - wt - 26, h = nar ? 7 : 9; A.box(x, a, mid - h / 2, w, h, h / 2, '#0b1322', '#5d7499', 1.1);
  if (part > 0.004) { x.save(); rr(x, a, mid - h / 2, w, h, h / 2); x.clip(); x.fillStyle = J.st === 'run' || J.r && J.r.won ? '#3ddc84' : '#ff8d7a'; x.fillRect(a, mid - h / 2, w * part, h); x.restore(); }
  const g = a + w * 0.5 ** J.m.n; x.fillStyle = INK; x.fillRect(g - 2.4, mid - h / 2 - 3.4, 4.8, h + 6.8); x.fillStyle = '#ffe04a'; x.fillRect(g - 1.2, mid - h / 2 - 2.4, 2.4, h + 4.8); txt(x, end || '?', r - 9, mid + 0.5, { a: 'right', s, w: 800, c: end ? '#fff' : '#ffe04a' });
}

/* the last miss: how Mr. Li takes it, and the goat, which stands on his hair. In front of everything from its first hop */
function hopping(o, u, d) { const G = Ends.goat; G.sounds(u, d); if (u > G.HOP) o.mood = u < G.time(d) + 0.6 ? 'wow' : 'sad'; o.dip = G.dip(u, d); if (u > G.LAND) { o.L = [-0.5, 1.12]; o.R = [0.5, 1.12]; } }
function rider(x, u, d, from, to, k, sq) { const q = Ends.goat.place(u, d, from, to, 60 * k); x.save(); x.translate(q.x, q.y); x.rotate(q.turn); x.scale(1 + 0.08 * q.crouch, 1 - 0.16 * q.crouch); A.goat(x, 0, 0, k, sq, u > Ends.goat.time(d) + 0.5, J.clock, { leap: Math.sin(Math.PI * clamp((u - Ends.goat.HOP) / (Ends.goat.LAND - Ends.goat.HOP), 0, 1)), perch: clamp((u - Ends.goat.LAND + 0.15) / 0.15, 0, 1) }); x.restore(); }

/* ---- Earth's view: the mountain stands still and the muons race down ---- */
function earthView(G, dt) {
  const { x, W, H, nar, T, z, t, l, r, dh, k, man, rx, cx } = G, m = J.m, foot = H - (nar ? 19 : 24), y0 = T + (nar ? 60 : 76 * z), yb = foot - dh - 9 * z, Y = d => y0 + d / R.MAX * (yb - y0), st = J.st;
  A.sky(x, W, H, T, foot, 1); const moon = [l + (r - l) * 0.86, T + (yb - T) * 0.34]; A.dot(x, moon[0], moon[1], 12 * z, '#f3e3a8', INK, 1.3); A.dot(x, moon[0] - 4 * z, moon[1] + 2 * z, 2.4 * z, '#dcc98a'); A.dot(x, moon[0] + 3 * z, moon[1] - 4 * z, 1.7 * z, '#dcc98a');
  A.cloud(x, l + (r - l) * 0.22, Y(2.9), 0.62 * z); A.cloud(x, l + (r - l) * 0.68, Y(5.4), 0.78 * z, '#46699b', '#3d5e8f');
  A.mount(x, Y, 1, cx, W, z, foot + 3, rx); A.ground(x, W, H, foot, z, 1, cx);
  /* the scale: km below the balloon */
  x.fillStyle = '#c9d6ea'; for (let i = 0; i <= 8; i++) { x.fillRect(l - 15, Y(i) - 0.8, i % 2 ? 5 : 8, 1.6); if (!(i % 2) || !nar) txt(x, i + ' km', l - 19, Y(i), { a: 'right', s: nar ? 12 : 13.5, w: 600, c: '#d5e2f5' }); } x.fillRect(l - 15, Y(0), 1.6, Y(8) - Y(0));
  x.save(); x.setLineDash([5, 5]); x.strokeStyle = 'rgba(255,224,74,.75)'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(l - 6, y0); x.lineTo(r + 4, y0); x.stroke(); x.restore();
  /* the lift glides to the place that was set */
  const want = m.k === 'place' ? clamp(+$('gd').value, 0.5, 8) : m.d; J.shown += (want - J.shown) * (reduce ? 1 : 1 - Math.exp(-dt * 11)); if (Math.abs(want - J.shown) < 0.004 || st === 'run') J.shown = want;
  /* the third miss: the goat jumps onto Mr. Li's head and the platform goes down with both (endings.js) */
  const endU = Ends.time('goat', st === 'out', dt), deep = Math.max(0, Y(R.MAX) - Y(J.shown)), y = Y(J.shown) + Ends.goat.drop(endU, deep);
  const p = st === 'run' ? clamp(J.t / J.fall, 0, 1.3) : st === 'aim' ? 0 : 9; let got = 0, lit = 0; const share = J.r ? R.trip(m.k === 'place' ? J.ans.d : m.d, m.k === 'speed' ? J.ans.b : m.b).Ts / R.HALF : 1, live = [], pops = [];
  if (st === 'run') for (const q of dots) { const u = p - q.late, from = y0 - 7 + 12 * q.y, a = l + 6 + q.x * (r - l - 12), till = Math.min(1, q.life / share); if (u >= 1 && till >= 1) { got++; lit = Math.max(lit, 1 - (u - 1) * 9); } else if (u < till) live.push([a, from + Math.max(0, u) * (y - from), u > 0]); else if (till < 1 && (u - till) * J.fall < 0.32) pops.push([a, from + till * (y - from), (u - till) * J.fall / 0.32]); }
  if (st === 'run' && got > J.hits) { if (typeof Sfx !== 'undefined' && J.t - J.click > 0.045) { Sfx.play('count', { k: 0.4 + 0.3 * Math.random(), rate: 0.94 + 0.12 * Math.random() }); J.click = J.t; } J.hits = got; }
  const gx = cx + (W - cx) * 0.47, gy = Y(5.16), gk = 0.72 * z, bub = endU > Ends.goat.HOP - 0.1 ? '' : J.st === 'won' ? JOKE[m.n] : st === 'lost' || st === 'out' ? J.r.how > 0 ? `Too many! I only ordered ${WORD[m.n]}.` : 'Where did everybody go?' : '';
  const s = nar ? 12.5 : 14.5, rows = bub ? wrap(bub, Math.min(W - man - 0.32 * k - 40, nar ? 118 : 170), s) : [], bw = rows.length ? Math.max(...rows.map(q => width(x, q, s, 700))) + 20 : 0, bh = rows.length * (s + 4) + 13, fl = y + dh, mouth = fl - 1.44 * k, bl = clamp(man + 0.46 * k, 6, W - bw - 6), bt = clamp(mouth - bh * 0.55, T + 6, H - bh - 6);
  if (!endU && (!bub || bl > gx + 34 * gk || bl + bw < gx - 34 * gk || bt > gy + 4 || bt + bh < gy - 74 * gk)) A.goat(x, gx, gy, gk, 1, st === 'won', t);
  if (st === 'aim') { for (let i = 0; i < 70; i++) { const u = (i * 0.618034) % 1, v = (i * 0.4142) % 1; A.muon(x, l + 6 + u * (r - l - 12), y0 - 7 + 12 * v + (reduce ? 0 : 1.3 * Math.sin(G.t * 3 + i)), nar ? 2.3 : 2.8); } }
  for (const [a, b, u] of pops) { x.strokeStyle = `rgba(255,196,228,${(1 - u).toFixed(2)})`; x.lineWidth = 1.4; x.beginPath(); x.arc(a, b, 2.5 + 7 * u, 0, TAU); x.stroke(); }
  x.strokeStyle = 'rgba(255,124,196,.55)'; x.lineWidth = nar ? 2 : 2.4; x.lineCap = 'round'; x.beginPath(); for (const [a, b, on] of live) if (on) { x.moveTo(a, Math.max(y0 - 8, b - 13 * z)); x.lineTo(a, b); } x.stroke(); for (const [a, b] of live) A.muon(x, a, b, nar ? 2.3 : 2.8);
  A.balloon(x, l + (r - l) * 0.27, y0, 0.8 * z, reduce ? 0 : t);
  /* the speed, beside the balloon */
  const v = m.k === 'speed' ? +$('gv').value : m.b, ax = l + (r - l) * 0.27 + 27 * z; arrow(x, ax, y0 - 34 * z, y0 - 34 * z + (nar ? 24 : 30) * clamp(v, 0.5, 1)); lab(x, 'v = ' + cc(v), ax + 11, y0 - 24 * z, { a: 'left', s: nar ? 13 : 15.5, c: '#5ff0a0' });
  Drag.lit(x, 'gd', x => A.lift(x, { l, r, rx, y, h: dh, sq: 1, foot, lit }, z)); Drag.show(x, m.k === 'place' ? [{ own: true, key: 'gd', x: (l + r) / 2, y: Y(want), box: [l, y - (nar ? 12 : 16), r - l, dh + (nar ? 12 : 16)], at: [l + (r - l) * 0.78, y + dh / 2], how: 'ns', gap: 16, off: st !== 'aim' && st !== 'lost', set: { gd: (a, b) => (b - y0) / (Y(1) - Y(0)) } }] : []); reading(G, y, st === 'run' ? got / MANY : J.count && J.r ? J.count : 0, st === 'run' ? got ? Math.round(100 * got / MANY) + '%' : '' : J.r && st !== 'aim' ? pct(J.count) : '');
  const by = Math.min(fl + 9 * z + (nar ? 11 : 14), H - 9), bx = l + (r - l) * 0.42; if (endU <= Ends.goat.LAND) lab(x, 'd = ' + km(want), bx, by, { s: nar ? 13 : 15.5, c: '#ffe04a' });
  const o = pose(st); if (st === 'aim' && Math.abs(want - J.shown) > 0.03) o.dip = 0.03; if (st === 'won' && !reduce) o.dip = 0.015 + 0.015 * Math.sin(t * 9); if (endU) hopping(o, endU, deep); A.man(x, man, fl, k, o); if (endU) rider(x, endU, deep, [gx, gy], [man, fl - (1.695 - (o.dip || 0)) * k], gk, 1); if (rows.length) A.bubble(x, rows, bl, bt, man + 0.24 * k, mouth, s, W);
  tag(G, 'Earth’s view'); if (st === 'aim' && by < H - 26) txt(x, `Each dot is ${EACH} muons`, 9, H - (nar ? 9 : 11), { s: nar ? 12 : 13, w: 600, c: '#cfe3d6' });
}

/* ---- the muon's view: it stands still, and a squeezed mountain rushes up ---- */
function muonView(G, dt) {
  const { x, W, H, nar, T, z, t, l, r, dh, k, man, rx, cx } = G, m = J.m, st = J.st, R0 = nar ? 19 : 25 * z, y0 = T + (nar ? 92 : 108 * z), hx = l + (r - l) * 0.3, tx = hx + R0 * 1.95, u = J.r, one = (H - y0 - 14) / 3.1;
  const clear = st === 'aim' ? 0 : st === 'run' ? clamp(J.t / 0.55, 0, 1) : 1, go = st === 'run' ? clamp((J.t - 1.7) / J.fly, 0, 1) : st === 'aim' ? 0 : 1, L = m.k === 'squeeze' ? m.L : +$('gl').value, a = u ? J.ans.a : 0, turn = u ? go * u.arrive / a : 0, ring = u && u.alarm ? go >= 1 : turn >= 1;
  A.sky(x, W, H, T, H + 30, 0);
  /* far clouds pass while it moves */ if (go > 0 && go < 1 && !reduce) for (let i = 0; i < 4; i++) { const q = ((i * 0.27 + 1 - go * 2.1) % 1 + 1) % 1; A.cloud(x, l + (r - l) * [0.1, 0.8, 0.45, 0.95][i], T + q * (H - T), 0.5 * z, '#2f4d7c', '#2a4570'); }
  if (u) {
    const gap = u.gap, sq = gap / m.d, Y = d => y0 + (d / m.d - go) * gap * one, foot = Y(R.MAX) + (dh + 9 * z) * sq, endU = Ends.time('goat', st === 'out', dt), deep = clamp(Math.min(Y(R.MAX), H - (dh + 12 * z) * sq) - Y(m.d), 0, H), y = Y(m.d) + Ends.goat.drop(endU, deep), fl = y + dh * sq, gx = cx + (W - cx) * 0.47;
    A.mount(x, Y, sq, cx, W, z, foot + 3 * sq, rx); if (foot < H + 60) A.ground(x, W, H, foot, z, sq, cx); if (!endU) A.goat(x, gx, Y(5.16), 0.72 * z, sq, st === 'won', t);
    A.lift(x, { l, r, rx, y, h: dh, sq, foot, lit: go >= 1 ? 1 : 0 }, z); const o = pose(st); if (endU) hopping(o, endU, deep); A.man(x, man, fl, k, o, sq); if (endU) G.rider = () => rider(x, endU, deep, [gx, Y(5.16)], [man, fl - (1.695 - (o.dip || 0)) * k * sq], 0.72 * z, sq); G.mouth = [man + 0.24 * k, fl - 1.44 * k * sq];
  }
  if (clear < 1) { /* before the ride nobody knows how far it is */
    x.save(); x.globalAlpha = 1 - clear; const c0 = y0 + (nar ? 34 : 42) + clear * 40; for (const [dy, c, q] of [[0, '#47679a', 0], [15, '#3b588a', 1.7], [44, '#314b79', 3.1]]) { x.fillStyle = c; x.beginPath(); x.moveTo(0, H); x.lineTo(0, c0 + dy); const n = Math.round(W / (58 * z)); for (let i = 0; i < n; i++) x.arc((i + 0.5) * W / n, c0 + dy + 4 * Math.sin(i * 2.3 + q), W / n * 0.56, Math.PI, 0); x.lineTo(W, H); x.fill(); }
    const qx = (tx + 60 + W) / 2; lab(x, '?', qx, c0 + (H - c0) * 0.42, { s: nar ? 44 : 60, c: '#ffe04a' }); lab(x, 'Where is the detector?', qx, c0 + (H - c0) * 0.42 + (nar ? 36 : 48), { s: nar ? 14 : 17, w: 700 }); x.restore();
  }
  /* the others that travel with it: also at rest, also decaying */
  const share = u ? u.arrive / R.HALF * go : 0; pals.forEach((q, i) => { if (q.life < share && u) return; const s = i % 2 ? 1 : -1, a0 = hx + s * (R0 * (s > 0 ? 2.6 : 1.95) + q.x * (s > 0 ? r - hx - R0 * 2.8 : hx - R0 * 2 - 4)); A.muon(x, clamp(a0, 5, r - 4), y0 - 6 - q.y * R0 * 1.5 + (reduce ? 0 : 1.2 * Math.sin(t * 3 + i)), nar ? 2.3 : 2.8); });
  /* the tape and the muon. It reels the tape in just as fast as the mountain comes, so a tape that fits keeps touching the detector */
  const hy = y0 - R0 * 0.35, te = y0 + (L - (u ? go * u.gap : 0)) * one; A.tape(x, tx, hy, clamp(te, hy + 4, H + 6), nar ? 8 : 10);
  x.save(); x.setLineDash([5, 5]); x.strokeStyle = 'rgba(255,224,74,.75)'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(4, y0 + 1); x.lineTo(r + 4, y0 + 1); x.stroke(); x.restore();
  const mood = st === 'won' ? 'glee' : u && go >= 1 && !u.won ? 'wow' : ''; A.hero(x, hx, y0 - R0 - 3, R0, mood, t, [tx, hy]);
  /* the tape and the alarm, on a card at the right */
  const cw = nar ? 158 : 206 * z, ch = nar ? 54 : 66 * z, ca = W - cw - 8, cb = T + 8, c1 = ca + ch * 1.18, s1 = nar ? 12.5 : 15; A.box(x, ca, cb, cw, ch, 12, '#101c34', '#5d7499', 1.2); A.clock(x, ca + ch * 0.58, cb + ch * 0.56, ch * 0.29, turn, ring && st !== 'aim', t);
  for (const [i, n, q] of [[0, 'Tape', km(L)], [1, 'Alarm', us($('ga').value)]]) { const b = cb + ch * (i ? 0.7 : 0.31); txt(x, n, c1, b, { s: s1, w: 600, c: '#b9c9e2' }); txt(x, q, ca + cw - 10, b, { a: 'right', s: s1 + 0.5, w: 800, c: m.k === 'squeeze' && !i ? '#f4f7fb' : '#ffe04a' }); }
  const v = m.k === 'squeeze' ? +$('gv').value : m.b; arrow(x, 16, H - 10, H - 34); lab(x, 'v = ' + cc(v), 27, H - 21, { a: 'left', s: nar ? 13 : 15.5, c: '#5ff0a0' });
  if (typeof Sfx !== 'undefined' && st === 'run') { const D = 1.7 + J.fly; if (u.alarm) Sfx.soon('bell', 'alarm', D - J.t, { k: 0.8 }); else if (a < u.arrive) Sfx.soon('bell', 'alarm', 1.7 + J.fly * a / u.arrive - J.t, { k: 0.8 }); if (!u.alarm && a > u.arrive) Sfx.soon('hit', 'bump', D - J.t, { k: 0.8 }); }
  if (G.rider) G.rider();
  if (st !== 'aim' && st !== 'run' && !(Ends.clocks.goat > Ends.goat.HOP - 0.1)) { const s = nar ? 12.5 : 14.5, q = st === 'won' ? 'Do I look short to you?' : u.alarmWay > 0 && !u.alarm ? 'Beep beep! Coming through!' : 'Close. In physics, not close enough.', rows = wrap(q, nar ? 112 : 170, s), [mx, my] = G.mouth; A.bubble(x, rows, mx + 0.2 * k, Math.max(cb + ch + 8, my - 14), mx, my, s, W); }
  tag(G, 'The muon’s view');
}
Game.setup({ canvas: 'c2', aria: 'Mount Li with a detector on a lift, a weather balloon at the top, and muons that race down and decay. In some rounds the view is the muon’s: it stands still while a squeezed mountain rushes up.', draw, leave() { if (J.st === 'run') aim(); } });
fresh(true);
window.MuonGame = { J, R, ans, fresh, aim, go };
}
