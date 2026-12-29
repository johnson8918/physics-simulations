/* Loudspeaker: both tabs of sph4u/loudspeaker.html (SPH4U 8.3). A speaker cut open from the side: a ring magnet, a coil in its gap and a cone.
   The field crosses the wire at right angles all the way round, so F = ILB with L = N(2πr), and RHR #3 gives the push on the cone.
   Simulation: a steady or an alternating current, the force, the cone, the air and Mr. Li.
   Game (Save Mr. Li's Ears): the way of the current, then the current and the number of turns that give the force a song needs.
     way     only the direction, with the magnet's N or S pole in the centre
     amps    N is given: find I
     turns   I is given: find N
     reel    all the wire on a reel is used: find N, then I
     limit   the force comes from F = ma, with a largest current and room for so many turns: choose N and I
   Load it after kit.js, sound.js and game.js. In the drawing x is to the right, y up and z out of the page. */

/* ---------- the rounds and the physics. No drawing in here, so that tests can use it alone ---------- */
const SpeakerRounds = (() => {
  const TAU = Math.PI * 2, BAND = 0.05, ORDER = ['way', 'amps', 'turns', 'reel', 'limit'], START = { I: 5, N: 100 }, TOPI = 10, TOPN = 200;
  /* r in cm, B in T, I in A, F in N. The whole wire in the gap: L = N(2πr) */
  const wire = (N, r) => N * TAU * r / 100, force = (N, I, B, r) => I * wire(N, r) * B;
  /* which way the cone goes, 1 out and -1 in. pole: 1 with N in the centre (B points outward), -1 with S. way: 1 with the current [in] at the top.
     At the top I is along -z and B along y: -z × y = x, so out. At the bottom both are reversed, so the push is the same */
  const push = (pole, way) => pole * way;
  const p3 = v => +v.toPrecision(3);
  /* the exact answers. A limit round has many: this is the one with all the turns that fit */
  function solve(m) {
    const o = { way: m.pole };
    if (m.k === 'amps') o.I = m.F / (wire(m.N, m.r) * m.B);
    if (m.k === 'turns') o.N = Math.round(m.F / (m.I * wire(1, m.r) * m.B));
    if (m.k === 'reel') { o.N = Math.round(m.L / wire(1, m.r)); o.I = m.F / (m.L * m.B); }
    if (m.k === 'limit') { o.N = m.maxN; o.I = m.F / (wire(m.maxN, m.r) * m.B); }
    return o;
  }
  /* a: { way, I, N }. what: won, way, jam, hot, over, left, quiet or loud. F: the push at the loudest moment */
  function judge(m, a) {
    if (m.k === 'way') { const ok = push(m.pole, a.way) > 0; return { what: ok ? 'won' : 'way', won: ok, u: 1, F: null, out: ok ? 1 : -1 }; }
    const N = m.k === 'amps' ? m.N : a.N, I = m.k === 'turns' ? m.I : a.I, F = force(N, I, m.B, m.r), u = F / m.F, out = push(m.pole, a.way), end = what => ({ what, won: what === 'won', u, F, out });
    if (m.k === 'limit' && N > m.maxN) return end('jam');
    if (out < 0) return end('way');
    if (m.k === 'limit' && I > m.maxI * 1.0001) return end('hot');
    if (m.k === 'reel') { const n = solve(m).N, d = Math.max(1, n * 0.02); if (N > n + d) return end('over'); if (N < n - d) return end('left'); }
    return end(Math.abs(u - 1) <= BAND + 1e-9 ? 'won' : u < 1 ? 'quiet' : 'loud');
  }
  /* rnd(a, b, step) and pick(list) come from the page, so a test can deal its own */
  function deal(k, rnd, pick) {
    for (let i = 0; i < 9000; i++) {
      const m = { k, pole: pick([1, -1]) }; if (k === 'way') return m;
      m.B = rnd(0.55, 1.2, 0.01); m.r = rnd(1.2, 3.2, 0.05);
      if (k === 'reel') { m.B = rnd(0.2, 0.45, 0.01); m.r = rnd(1.2, 2, 0.05); }
      if (k === 'limit') { m.B = rnd(0.8, 1.2, 0.01); m.r = rnd(2.5, 4, 0.05); }
      if (k === 'amps') { m.N = rnd(40, 120, 2); m.F = p3(force(m.N, rnd(0.8, 7, 0.01), m.B, m.r)); if (m.F < 3 || m.F > 60) continue; }
      if (k === 'turns') { m.I = rnd(0.8, 5, 0.05); m.F = p3(force(rnd(36, 160, 1), m.I, m.B, m.r)); if (m.F < 3 || m.F > 60) continue; }
      if (k === 'reel') { const N = rnd(40, 110, 1); m.L = p3(wire(N, m.r)); if (Math.abs(m.L / wire(1, m.r) - N) > 0.2) continue; m.F = p3(m.L * m.B * rnd(0.5, 3.5, 0.01)); if (m.F < 0.5) continue; }
      if (k === 'limit') { m.maxN = rnd(60, 150, 5); m.maxI = rnd(3, 8, 0.1); m.m = rnd(30, 90, 1); m.a = rnd(300, 1500, 10); m.F = m.m / 1000 * m.a; const low = solve(m).I / m.maxI; if (low < 0.6 || low > 0.85 || m.F < 20) continue; }
      for (const q of ['B', 'r', 'I', 'maxI']) if (q in m) m[q] = +m[q].toFixed(2);
      if (!judge(m, { ...START, way: m.pole }).won && Math.abs(judge(m, { ...START, way: m.pole }).u - 1) > 0.12) return m;
    }
  }
  return { TAU, BAND, ORDER, START, TOPI, TOPN, wire, force, push, solve, judge, deal };
})();
if (typeof module !== 'undefined') module.exports = SpeakerRounds;

/* ---------- the drawings: flat tones, dark outlines on what matters, a thin light edge round people indoors ---------- */
const SpeakerArt = typeof Kit === 'undefined' ? null : (() => {
  const { TAU, clamp, mix, rr, carrier } = Kit, RAD = Math.PI / 180, INK = '#141d2b', P = Game.path, CB = '#8fd0ff', CF = '#ffd60a', CI = '#ff8f9b';
  const art = (x, list, e) => { x.lineJoin = x.lineCap = 'round'; for (const [d, fill, col, w] of list) { const p = P(d); if (fill) { x.fillStyle = fill; x.fill(p); } if (col) { x.strokeStyle = col; x.lineWidth = w || e; x.stroke(p); } } };
  const at = (x, a, b, sx, sy, fn) => { x.save(); x.translate(a, b); x.scale(sx, sy); fn(); x.restore(); };
  const dot = (x, a, b, r, c, e, w = 1.4) => { x.beginPath(); x.arc(a, b, r, 0, TAU); if (c) { x.fillStyle = c; x.fill(); } if (e) { x.strokeStyle = e; x.lineWidth = w; x.stroke(); } };
  const box = (x, a, b, w, h, r, c, e, lw = 1.6) => { rr(x, a, b, w, h, r); if (c) { x.fillStyle = c; x.fill(); } if (e) { x.strokeStyle = e; x.lineWidth = lw; x.stroke(); } };
  const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), tone = (a, b, t) => { const p = hex(a), q = hex(b); return 'rgb(' + p.map((v, i) => Math.round(mix(v, q[i], t))) + ')'; };
  /* an arrow with a dark edge, so that it is clear on any colour */
  function arrow(x, x0, y0, x1, y1, c, w = 4) {
    const L = Math.hypot(x1 - x0, y1 - y0); if (L < 2) return; w = Math.min(w, L * 0.4); const g = Math.atan2(y1 - y0, x1 - x0), h = Math.min(w * 2.6, L * 0.66), hw = h * 0.56, C = Math.cos(g), S = Math.sin(g), at = (u, v) => [x0 + u * C - v * S, y0 + u * S + v * C];
    x.beginPath(); [[0, -w / 2], [L - h, -w / 2], [L - h, -hw], [L, 0], [L - h, hw], [L - h, w / 2], [0, w / 2]].forEach(([u, v], i) => { const q = at(u, v); i ? x.lineTo(...q) : x.moveTo(...q); }); x.closePath(); x.lineJoin = 'round'; x.strokeStyle = INK; x.lineWidth = 2.6; x.stroke(); x.fillStyle = c; x.fill();
  }
  /* words with symbols: a list of [text] or [symbol, subscript, arrow above?]. Returns the width; draws when o.dry is not set */
  function words(x, list, px, py, o = {}) {
    const s = o.s || 15, w = o.w || 700, F = (z, k = w) => `${k} ${z}px "Hanken Grotesk",system-ui,sans-serif`, ss = Math.round(s * 0.72); x.textBaseline = 'middle'; x.textAlign = 'left'; x.lineJoin = 'round';
    const m = list.map(([t, sub]) => { x.font = F(s); const a = x.measureText(Kit.minus(t)).width; x.font = F(ss); return [a, sub ? x.measureText(sub).width + 1.5 : 0]; }), W = m.reduce((a, q) => a + q[0] + q[1], 0); if (o.dry) return W;
    const go = edge => { let a = o.a === 'center' ? px - W / 2 : o.a === 'right' ? px - W : px; x.fillStyle = o.c || '#e9eef6'; list.forEach(([t, sub, vec], i) => { const say = (q, b, c) => { if (edge) { x.lineWidth = 4.2; x.strokeStyle = o.e || 'rgba(12,20,36,.92)'; x.strokeText(q, b, c); } else x.fillText(q, b, c); };
      x.font = F(s); say(Kit.minus(t), a, py); if (sub) { x.font = F(ss); say(sub, a + m[i][0] + 1.5, py + s * 0.3); }
      if (vec) { const y = py - s * 0.63, l = a + 0.5, r = a + m[i][0] + 1; x.strokeStyle = edge ? o.e || 'rgba(12,20,36,.92)' : o.c || '#e9eef6'; x.lineWidth = edge ? 4.6 : 1.6; x.beginPath(); x.moveTo(l, y); x.lineTo(r - 1.5, y); x.stroke(); x.beginPath(); x.moveTo(r + 1.4, y); x.lineTo(r - 3.6, y - 3); x.lineTo(r - 3.6, y + 3); x.closePath(); if (edge) { x.lineWidth = 3; x.stroke(); } else x.fill(); }
      a += m[i][0] + m[i][1]; }); };
    if (o.h) go(true); go(false); return W;
  }

  /* ---- Mr. Li from the front, in metres above his shoes. Arms and legs keep their length. The speaker is at his right hand, the viewer's left ---- */
  const SKIN = '#f0bd93', TOP = '#8b93a3', TRIM = '#636c7e', JEANS = '#3f62a0', SHOE = '#9a5a2e', HAIR = '#1b1d26', LINE = '#b97b50', SCARF = '#d8404f', SCARFD = '#a92b3b', UP = 0.27, FORE = 0.235;
  const BODY = 'M-.16 -.83Q-.176 -1 -.205 -1.12Q-.262 -1.24 -.176 -1.285Q-.1 -1.312 -.07 -1.312Q0 -1.262 .07 -1.312Q.1 -1.312 .176 -1.285Q.262 -1.24 .205 -1.12Q.176 -1 .16 -.83Q0 -.8 -.16 -.83Z';
  const joint = (a, b, p, q, z) => { const dx = b[0] - a[0], dy = b[1] - a[1], r = clamp(Math.hypot(dx, dy), Math.abs(p - q) + 1e-3, p + q - 1e-4), th = Math.atan2(dy, dx) + z * Math.acos(clamp((p * p + r * r - q * q) / (2 * p * r), -1, 1)); return [a[0] + p * Math.cos(th), a[1] + p * Math.sin(th)]; };
  const run = (x, p, w, g) => { x.beginPath(); p.forEach(([a, b], i) => { const r = w[i] / 2 + g; x.moveTo(a + r, b); x.arc(a, b, r, 0, TAU); if (i < p.length - 1) { const [c, d] = p[i + 1], l = Math.hypot(c - a, d - b) || 1, u = -(d - b) / l, v = (c - a) / l, s = w[i + 1] / 2 + g; x.moveTo(a + u * r, b + v * r); x.lineTo(a - u * r, b - v * r); x.lineTo(c - u * s, d - v * s); x.lineTo(c + u * s, d + v * s); x.closePath(); } }); x.fill('nonzero'); };
  const limb = (x, p, w, c, e) => { x.fillStyle = INK; run(x, p, w, e); x.fillStyle = c; run(x, p, w, 0); };
  /* wind: from -1 (pulled toward the speaker) to 1 (blown away from it). t: seconds, for the flutter */
  function face(x, mood, e, z, wind, t) {
    const E = q => art(x, q, e), up = clamp(wind, 0, 1), fl = i => Math.sin(t * 17 + i * 1.9) * Math.min(1, Math.abs(wind) * 2);
    /* locks that stream away behind the head */
    if (Math.abs(wind) > 0.12) { const s = Math.sign(wind), l = 5 + 12 * Math.abs(wind); x.fillStyle = HAIR; x.strokeStyle = INK; x.lineWidth = e; x.lineJoin = 'round'; for (let i = 0; i < 5; i++) { const y = -12 + i * 3.1, w = 2.3 - i * 0.15, q = fl(i) * 1.6; x.beginPath(); x.moveTo(s * 4, y - w); x.quadraticCurveTo(s * (9 + l * 0.35), y - w - 2 + q, s * (9.5 + l * (1 - i * 0.09)), y - 1.5 + q * 1.7 - i * 0.2); x.quadraticCurveTo(s * (9 + l * 0.4), y + w * 0.7 + q, s * 4, y + w + 1); x.closePath(); x.stroke(); x.fill(); } }
    for (const s of [-1, 1]) { x.save(); x.scale(s, 1); E([['M8.2 -1.4Q11.8 -2.6 11.8 1Q11.6 4.6 8.4 4.2Z', SKIN, INK]]); x.restore(); }
    const wow = mood === 'wow' || mood === 'loud', j = wow ? 1.6 : 0; E([[`M-9 -3Q-9.4 5 -6.2 ${8 + j}Q-3.4 ${10.8 + j} 0 ${10.8 + j}Q3.4 ${10.8 + j} 6.2 ${8 + j}Q9.4 5 9 -3Q8.4 -10 0 -10Q-8.4 -10 -9 -3Z`, SKIN, INK]]);
    const gx = mood === 'loud' ? 0.29 : 0, look = mood === 'hear' || mood === 'aim' || mood === 'huh' ? -0.9 : 0;
    for (const s of [-1, 1]) { x.save(); x.translate(s * 4.4, 0.5); if (mood === 'wow') E([['M-2.7 0A2.7 2.9 0 1 0 2.7 0A2.7 2.9 0 1 0 -2.7 0Z', '#fff', INK, 0.9 * z], ['M-1.05 .4A1.05 1.15 0 1 0 1.05 .4A1.05 1.15 0 1 0 -1.05 .4Z', INK]]); else if (mood === 'loud') E([[s < 0 ? 'M-1.9 -1.5L1.5 .2L-1.9 1.700' : 'M1.9 -1.5L-1.5 .2L1.9 1.700', 0, INK, 1.4 * z]]); else if (mood === 'glee') E([['M-2 .9Q0 -2 2 .9', 0, INK, 1.5 * z]]); else E([[`M${-1.25 + look} .3A1.25 1.3 0 1 0 ${1.25 + look} .3A1.25 1.3 0 1 0 ${-1.25 + look} .3Z`, INK]]); x.restore(); }
    if (mood === 'hear' || mood === 'huh') E([['M-7 -4.6Q-4.6 -6 -2.4 -4.8', 0, INK, 1.1 * z]]);
    x.save(); x.translate(gx * 4, gx * 2.4); x.rotate(gx); E([['M-8.2 -2.7L-1 -2.7L-1 3.4L-8.2 3.4ZM1 -2.7L8.2 -2.7L8.2 3.4L1 3.4Z', 'rgba(255,255,255,.22)', INK, 1.5 * z], ['M-1 -.6Q0 -1.4 1 -.6', 0, INK, 1.4 * z]]); if (!gx) E([['M-8.2 -1L-9.6 -.4M8.2 -1L9.6 -.4', 0, INK, 1.4 * z]]); x.restore(); E([['M-.9 4.7Q0 5.6 1 4.6', 0, LINE, 1.2]]);
    if (mood === 'wow') E([['M-3.6 7Q-3.4 5.6 0 5.6Q3.4 5.6 3.6 7Q3.8 11 0 11.2Q-3.8 11 -3.6 7Z', '#5b1d22', INK, 1], ['M-2.9 6.6Q0 5.9 2.9 6.6L2.6 7.4L-2.6 7.4Z', '#fff']]); else if (mood === 'loud') E([['M-4.4 6.6Q-2.2 5.6 0 6.5Q2.2 7.4 4.6 6.3Q5.2 9.4 3 10.4Q1.4 9.6 0 10.2Q-2 11 -3.4 9.8Q-4.9 8.6 -4.4 6.6Z', '#5b1d22', INK, 1], ['M-3.7 7Q-2 6.3 0 7.1Q2 7.9 3.9 7L3.600 8.100Q1.8 8.900 0 8.200Q-1.8 7.400 -3.4 8.100Z', '#fff']]); else if (mood === 'glee') E([['M-4 5.9Q0 6.9 4 5.9Q3.6 9.8 0 9.9Q-3.6 9.8 -4 5.9Z', '#5b1d22', INK, 1.1], ['M-3.5 6.4Q0 7.2 3.5 6.4L3.1 7.5Q0 8.1 -3.1 7.5Z', '#fff']]); else if (mood === 'huh') E([['M-2.4 7.9L2.200 7.200', 0, INK, 1.3 * z]]); else if (mood === 'hear') E([['M-1.7 7.5Q0 6.600 1.7 7.5Q0 8.700 -1.7 7.5Z', '#5b1d22', INK, 1]]); else if (mood === 'calm') E([['M-2 7.3Q0 8.4 2 7.3', 0, INK, 1.2]]); else E([['M-2.6 7.1Q0 8.9 2.6 7.1', 0, INK, 1.3 * z]]);
    /* the hair. In the wind the fringe is blown off the forehead */
    if (up > 0.35) E([['M-9.4 1.6Q-11.4 -3.4 -9.600 -7.600Q-6.8 -13.200 -.4 -13.6Q6 -14.600 9.4 -10.6Q11.8 -7 10.4 -2.4L9.4 1.6Q9.200 -3 7.6 -5.8Q2 -9.600 -4.600 -8.200Q-8.600 -6 -9.4 1.600Z', HAIR, INK], ['M-7.6 -7.4Q-4.6 -11.4 1 -11.6M-3 -9.6Q2 -12 7.6 -9.4', 0, '#5d6980', 1.1]]);
    else E([['M-9.4 1.6Q-11.6 -3.4 -10.6 -7.6Q-8.8 -13.4 -2.4 -13.8Q3.6 -15.6 8 -12Q11.8 -8.8 10.6 -3.4L9.4 1.6Q9 -1.6 7.9 -4.4L5.6 -3.2L3.3 -5.8L.8 -3.4L-1.8 -5.8L-4.3 -3.2L-6.7 -5Q-8.7 -2.6 -9.4 1.6Z', HAIR, INK], ['M-7.6 -7Q-5.6 -11 -1 -11.6M-2 -8.4Q1 -11.6 5.4 -11.4M4.4 -8Q6.6 -9.6 8.6 -8.6', 0, '#5d6980', 1.1]]);
  }
  /* the loose end of the scarf: it hangs, or streams out with the wind. s: which side of his neck it hangs on */
  function tail(x, k, e, wind, t) {
    const a = Math.abs(wind), s = wind < -0.1 ? -1 : 1, w = 0.075 * k, n = 6, L = 0.36 * k / n, mid = []; let px = s * 0.055 * k, py = -1.285 * k; mid.push([px, py]);
    for (let i = 1; i <= n; i++) { const g = mix(Math.PI / 2 - s * 0.05, s > 0 ? -0.12 : Math.PI + 0.12, clamp(a * 1.25 - (n - i) * 0.03, 0, 1)) + (a > 0.1 ? 0.3 * Math.sin(t * 15 - i * 1.1) * Math.min(1, a * 1.5) : 0); px += L * Math.cos(g); py += L * Math.sin(g); mid.push([px, py]); }
    const side = q => mid.map(([a, b], i) => { const [c, d] = mid[Math.min(n, i + 1)], [f, g] = mid[Math.max(0, i - 1)], l = Math.hypot(c - f, d - g) || 1; return [a - (d - g) / l * w / 2 * q, b + (c - f) / l * w / 2 * q]; }), A = side(1), B = side(-1);
    x.beginPath(); A.forEach((q, i) => i ? x.lineTo(...q) : x.moveTo(...q)); [...B].reverse().forEach(q => x.lineTo(...q)); x.closePath(); x.lineJoin = 'round'; x.strokeStyle = INK; x.lineWidth = 2 * e; x.stroke(); x.fillStyle = SCARF; x.fill();
    x.strokeStyle = SCARFD; x.lineWidth = 0.02 * k; x.lineCap = 'butt'; for (const i of [2, 4]) { x.beginPath(); x.moveTo(...A[i]); x.lineTo(...B[i]); x.stroke(); }
    x.strokeStyle = INK; x.lineWidth = e; x.beginPath(); for (const u of [0.2, 0.5, 0.8]) { const p = [mix(A[n][0], B[n][0], u), mix(A[n][1], B[n][1], u)], [c, d] = mid[n], [f, g] = mid[n - 1], l = Math.hypot(c - f, d - g) || 1; x.moveTo(...p); x.lineTo(p[0] + (c - f) / l * 0.03 * k, p[1] + (d - g) / l * 0.03 * k); } x.stroke();
  }
  /* Each arm is two angles, [upper arm, forearm]: 0 hangs straight down, 90° points out to his side, 180° straight up. The elbow is the end of the upper arm, so it always points out from his body.
     A hanging arm bends in toward the body (forearm a little less than the upper arm), a raised one bends up (forearm between the upper arm and 215°). Never a low elbow with the forearm out to the side: a real one doesn't go there */
  /* a white sock shows between the shoe and the trouser leg, which ends in a straight hem d before the ankle */
  const cuffed = (x, kn, an, d, w, edge, e, draw) => { const l = Math.hypot(an[0] - kn[0], an[1] - kn[1]) || 1, u = (an[0] - kn[0]) / l, v = (an[1] - kn[1]) / l, P = (s, t) => [an[0] - u * s - v * t, an[1] - v * s + u * t], b = w * 0.8 + e; x.save(); x.beginPath(); x.rect(-1e4, -1e4, 2e4, 2e4); [P(d, -b), P(d, b), P(-3 * w, b), P(-3 * w, -b)].forEach((q, i) => x[i ? 'lineTo' : 'moveTo'](...q)); x.closePath(); x.clip('evenodd'); draw(); x.restore(); x.strokeStyle = edge; x.lineWidth = e; x.lineCap = 'butt'; x.beginPath(); x.moveTo(...P(d - e / 2, -w / 2 - e)); x.lineTo(...P(d - e / 2, w / 2 + e)); x.stroke(); x.lineCap = 'round'; };
  /* o: { mood, dip, tilt (radians, minus is toward the speaker), sway, wind, t, L and R: the arms, over: the arms go in front of his head } */
  function body(x, k, o) {
    const e = clamp(k * 0.02, 1, 2.2), d = o.dip || 0, sw = o.sway || 0, wind = o.wind || 0, t = o.t || 0, S = q => [q[0] * k, -q[1] * k];
    for (const s of [-1, 1]) { const f = [s * 0.11, 0.09], hip = [s * 0.082 + sw, 0.79 - d], kn = joint(hip, f, 0.353, 0.35, s); const an = [f[0], f[1] + 0.03]; limb(x, [[f[0], f[1] + 0.14], an].map(S), [0.09 * k, 0.09 * k], '#fbfcfe', e); cuffed(x, S(kn), S(an), 0.1 * k, 0.126 * k, INK, e, () => limb(x, [hip, kn, an].map(S), [0.17 * k, 0.142 * k, 0.12 * k], JEANS, e)); x.save(); x.translate(...S(f)); x.scale(k, k); art(x, [['M-.056 -.04Q-.09 .02 -.088 .06L.088 .06Q.09 .02 .056 -.04Q0 -.062 -.056 -.04Z', SHOE, INK], ['M-.092 .058L.092 .058L.09 .088L-.09 .088Z', '#2a1a12', INK]], e / k); x.restore(); }
    x.save(); x.translate(sw * k, -(0.79 - d) * k); x.rotate(o.tilt || 0); x.translate(0, (0.79 - d) * k);
    const M = q => { x.save(); x.translate(0, d * k); x.scale(k, k); art(x, q, e / k); x.restore(); };
    M([['M-.168 -.87L-.17 -.76Q-.1 -.7 0 -.7Q.1 -.7 .17 -.76L.168 -.87Z', JEANS], ['M-.066 -1.27L-.062 -1.39L.062 -1.39L.066 -1.27Z', '#d3a681', INK], [BODY, TOP, INK], ['M-.17 -.876Q0 -.846 .17 -.876', 0, TRIM, 0.016], ['M-.075 -1.02Q-.03 -1 .03 -1.015', 0, TRIM, 0.01]]);
    const arms = () => { for (const s of [-1, 1]) {
      const sh = [s * 0.194, 1.204 - d], [au, af] = s < 0 ? o.L : o.R, el = [sh[0] + s * UP * Math.sin(au), sh[1] - UP * Math.cos(au)], f = [s * Math.sin(af), -Math.cos(af)], w = [el[0] + f[0] * FORE, el[1] + f[1] * FORE], z = clamp((af / RAD - 25) / 25, -1, 1) * ((s < 0 ? o.tL : o.tR) || 1), n = [f[1] * -s * z, -f[0] * -s * z], J = (a, c) => S([w[0] + f[0] * a + n[0] * c, w[1] + f[1] * a + n[1] * c]);
      const hand = g => { run(x, [J(0, 0), J(0.034, -0.002), J(0.066, -0.006), J(0.094, -0.01)], [0.062 * k, 0.078 * k, 0.074 * k, 0.052 * k], g); run(x, [J(0.018, 0.024), J(0.046, 0.05), J(0.066, 0.054)], [0.034 * k, 0.028 * k, 0.024 * k], g); }; x.fillStyle = INK; hand(e * 0.8); x.fillStyle = SKIN; hand(0);
      limb(x, [sh, el, w].map(S), [0.122 * k, 0.106 * k, 0.09 * k], TOP, e);
      x.save(); x.translate(0, d * k); x.scale(k, k); x.clip(P(BODY)); x.scale(1 / k, 1 / k); x.fillStyle = TOP; x.beginPath(); x.arc(s * 0.194 * k, -1.204 * k, 0.061 * k + e * 1.3, 0, TAU); x.fill(); x.restore();
    } };
    if (!o.over) arms();
    const scarf = () => { x.save(); x.translate(0, d * k); tail(x, k, e, wind, t); x.restore(); M([['M-.098 -1.3Q-.112 -1.352 -.08 -1.372Q0 -1.33 .08 -1.372Q.112 -1.352 .098 -1.3Q0 -1.232 -.098 -1.3Z', SCARF, INK], ['M-.05 -1.337L-.056 -1.275M.052 -1.337L.058 -1.275', 0, SCARFD, 0.016]]); }; if (!o.calm) scarf();
    x.save(); x.translate(...S([0, (o.calm ? 1.49 : 1.5) - d])); if (o.nod) x.rotate(o.nod); const r = (o.calm ? 0.0138 : 0.0148) * k; x.scale(r, r); face(x, o.mood, clamp(k * 0.018, 0.9, 2.4) / r, Math.max(1, 0.55 / r), wind, t); x.restore(); if (o.over) { arms(); /* hands over his ears, the scarf still in front of his shoulders */ x.save(); x.beginPath(); x.rect(-k, (d - 1.315) * k, 2 * k, k); x.clip(); scarf(); x.restore(); }
    x.restore();
  }
  /* him with a thin light edge, k pixels to the metre */
  const lay = document.createElement('canvas'), cut = document.createElement('canvas');
  function man(x, px, py, k, o = {}) {
    const z = x.getTransform().a, w = Math.ceil(2.1 * k * z), h = Math.ceil(2.2 * k * z);
    for (const c of [lay, cut]) if (c.width < w + 2 || c.height < h + 2) { c.width = Math.max(c.width, w + 2); c.height = Math.max(c.height, h + 2); }
    const g = lay.getContext('2d'), q = cut.getContext('2d');
    for (const v of [g, q]) { v.setTransform(1, 0, 0, 1, 0, 0); v.globalCompositeOperation = 'source-over'; v.clearRect(0, 0, w + 2, h + 2); }
    g.setTransform(z, 0, 0, z, w / 2, h - 0.08 * k * z); body(g, k, o); g.setTransform(1, 0, 0, 1, 0, 0);
    q.drawImage(lay, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#f4f7fb'; q.fillRect(0, 0, w + 2, h + 2);
    const W = w / z, H = h / z, X = px - W / 2, Y = py - H + 0.08 * k, m = clamp(k * 0.016, 1.1, 1.9);
    for (let i = 0; i < 12; i++) { const a = i * TAU / 12; x.drawImage(cut, 0, 0, w, h, X + m * Math.cos(a), Y + m * Math.sin(a), W, H); } x.drawImage(lay, 0, 0, w, h, X, Y, W, H);
  }

  /* ---- the speakers. body and edge: the cabinet, cone: its cut edge and its far side ---- */
  const LOOK = {
    way: { name: 'Kitchen radio', body: '#4f9a94', edge: '#2f6b68', cone: '#d9dfe8', far: '#5a6880' },
    amps: { name: 'Bookshelf speaker', body: '#a9744a', edge: '#7a5032', cone: '#c9d2df', far: '#54617a' },
    turns: { name: 'Guitar amp', body: '#4a4f63', edge: '#e0b35a', cone: '#d8c3a0', far: '#6d6152' },
    reel: { name: 'Class project', body: '#c79a63', edge: '#94693a', cone: '#f4f7fb', far: '#7d8798' },
    limit: { name: 'Dance floor speaker', body: '#5c4a86', edge: '#3d3060', cone: '#c9d2df', far: '#4e5a75' },
    sim: { name: '', body: '#a9744a', edge: '#7a5032', cone: '#d9dfe8', far: '#5a6880' },
  };
  const WIDE = 158, TALL = 206, COLS = [44.5, 57, 69.5, 82], ROWS = [24.6, 36.4], GAP = [50.75, 63.25, 75.75], MOUTH = 152;
  /* a turn of wire from its end: a cross for a flow into the page, a dot for one out of it. go: from -1 to 1, plus is into the page */
  function turn(x, a, b, r, go, kind) {
    if (kind === 'e') go = -go; const u = Math.min(1, Math.abs(go)); dot(x, a, b, r, u < 0.04 ? '#d98a48' : tone('#d98a48', kind === 'e' ? '#101a2c' : '#d92b45', 0.25 + 0.75 * Math.min(1, u * 1.6)), kind === 'e' && u >= 0.04 ? '#e9eef6' : INK, 1.5); if (u < 0.04) return;
    x.strokeStyle = x.fillStyle = '#fff'; const q = r * (0.3 + 0.24 * u); if (go > 0) { x.lineWidth = Math.max(1.4, r * 0.3); x.lineCap = 'round'; x.beginPath(); x.moveTo(a - q, b - q); x.lineTo(a + q, b + q); x.moveTo(a + q, b - q); x.lineTo(a - q, b + q); x.stroke(); } else dot(x, a, b, r * (0.2 + 0.2 * u), '#fff');
  }
  /* The speaker, cut open. (ox, oy): the back of the cabinet on the axis, s: pixels per unit.
     o: { look, pole: 1 or -1, cur: the current from -1 to 1 (plus is [in] at the top), kind: 'I' or 'e', turns: how many circles of 8, d: how far the cone is out in units,
          push: length of the force arrows in units, plus is out, hot: 0 to 1, top and bottom: words for the current, phase: how far the charges in the leads have gone } */
  function speaker(x, ox, oy, s, o) {
    const L = o.look, X = a => ox + a * s, d = o.d || 0, e = clamp(s, 1.1, 2);
    x.save(); x.lineJoin = 'round';
    /* the cabinet, cut: walls and the dark inside */
    box(x, X(0), oy - 103 * s, 154 * s, 206 * s, 7 * s, L.body, INK, e + 0.4); box(x, X(5), oy - 97 * s, 142 * s, 194 * s, 3 * s, '#1d2942', L.edge, 1.5);
    x.fillStyle = '#1d2942'; x.fillRect(X(140), oy - 86 * s, 15 * s, 172 * s); x.fillStyle = INK; for (const q of [-1, 1]) x.fillRect(X(146), oy + q * 86.5 * s - 0.8, 8.5 * s, 1.6);
    if (o.style === 'turns') for (const q of [-1, 1]) box(x, X(1), oy + q * 98 * s - 5 * s, 12 * s, 10 * s, 2 * s, '#e0b35a', INK, 1.1); /* metal corners */
    if (o.style === 'reel') { x.fillStyle = 'rgba(244,247,251,.75)'; x.fillRect(X(96), oy - 103 * s, 22 * s, 6 * s); x.fillRect(X(30), oy + 97 * s, 22 * s, 6 * s); } /* tape on the cardboard */
    for (const q of [-1, 1]) {
      const Y = b => oy - q * b * s, B = (a, b, w, h, c, r = 1.5) => box(x, X(a), q > 0 ? Y(b + h) : Y(b), w * s, h * s, r * s, c, INK, e);
      /* the frame that holds it all */
      x.strokeStyle = INK; x.lineWidth = 4.6 * s; x.lineCap = 'round'; x.beginPath(); x.moveTo(X(84), Y(64)); x.lineTo(X(143), Y(91)); x.stroke(); x.strokeStyle = '#6d7a92'; x.lineWidth = 4.6 * s - 2 * e; x.stroke();
      B(14, 44, 24, 27, '#7a6fa8'); B(38, 44, 50, 27, '#8f9db4');
    }
    box(x, X(4), oy - 71 * s, 10.5 * s, 142 * s, 2 * s, '#8f9db4', INK, e); x.fillStyle = '#a9b6ca'; x.strokeStyle = INK; x.lineWidth = e; x.beginPath(); x.moveTo(X(14.5), oy - 14 * s); x.lineTo(X(87), oy - 14 * s); x.quadraticCurveTo(X(89), oy, X(87), oy + 14 * s); x.lineTo(X(14.5), oy + 14 * s); x.fill(); x.stroke(); x.fillRect(X(12), oy - 13.5 * s, 4 * s, 27 * s);
    /* the far side of the cone, then its cut edge */
    x.fillStyle = L.far; x.beginPath(); x.moveTo(X(104 + d), oy - 21 * s); x.quadraticCurveTo(X(122 + d), oy - 42 * s, X(143 + d), oy - 80 * s); x.lineTo(X(143 + d), oy + 80 * s); x.quadraticCurveTo(X(122 + d), oy + 42 * s, X(104 + d), oy + 21 * s); x.closePath(); x.fill();
    const line = (fn, w, c) => { for (const [ww, cc] of [[w + 2 * e, INK], [w, c]]) { x.strokeStyle = cc; x.lineWidth = ww; x.lineCap = 'round'; x.beginPath(); fn(); x.stroke(); } };
    if (!o.nocap) line(() => { x.moveTo(X(104 + d), oy - 21 * s); x.quadraticCurveTo(X(121 + d), oy, X(104 + d), oy + 21 * s); }, 2.2 * s, L.cone);
    for (const q of [-1, 1]) {
      const Y = b => oy - q * b * s;
      line(() => { x.moveTo(X(143 + d), Y(80)); x.quadraticCurveTo(X(156 + d * 0.7), Y(88), X(145), Y(91)); }, 2.4 * s, '#39455c');
      line(() => { x.moveTo(X(40 + d), Y(18.4)); x.lineTo(X(104 + d), Y(18.4)); }, 1.4 * s, '#e8d9b8');
      line(() => { x.moveTo(X(104 + d), Y(20)); x.quadraticCurveTo(X(122 + d), Y(42), X(143 + d), Y(80)); }, 3 * s, L.cone);
    }
    /* the leads from the amplifier, with charges that move */
    const lead = (a, b) => [[X(a), oy + 103 * s + (o.drop || 0)], [X(a + 1), oy + 34 * s], [X(b + d), oy + (b > 90 ? 21 : 27) * s]];
    for (const [i, p] of [lead(95, 87), lead(102, 91)].entries()) { x.lineCap = 'round'; for (const [w, c] of [[2.6 * s + 2.2, INK], [2.6 * s, '#d98a48']]) { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.moveTo(...p[0]); x.quadraticCurveTo(p[1][0], p[1][1], ...p[2]); x.stroke(); }
      if (Math.abs(o.cur) > 0.03 || o.still) for (let j = 0; j < 4; j++) { const u = (((j / 4 + (i ? 1 : -1) * (o.phase || 0)) % 1) + 1) % 1, v = 1 - u, a = v * v * p[0][0] + 2 * u * v * p[1][0] + u * u * p[2][0], b = v * v * p[0][1] + 2 * u * v * p[1][1] + u * u * p[2][1]; if (u < 0.86) carrier(x, o.kind, a, b, 0, 2.6 * s); } }
    for (const q of [-1, 1]) {
      const Y = b => oy - q * b * s, out = o.pole * q;
      /* the field crosses the gap, from N to S */
      const f = o.field === undefined ? 1 : o.field; for (const g of GAP) arrow(x, X(g), Y(o.pole > 0 ? 15.4 : 42.8), X(g), Y(o.pole > 0 ? 42.8 : 15.4), CB, (1 + 1.2 * f) * s);
      const n = clamp(Math.round(o.turns), 1, 8); for (let i = 0; i < n; i++) { const c = n <= 4 ? [COLS[i], ROWS[0]] : [COLS[i % 4], ROWS[i >> 2]]; turn(x, X(c[0] + d), Y(c[1]), 4.9 * s, o.cur * q, o.kind); }
    }
    /* poles */
    const PT = (t, a, b, c) => Kit.txt(x, t, X(a), b, { a: 'center', s: 15 * s, w: 800, c }), cN = '#b3202f', cS = '#1f4fae', c = o.pole > 0 ? ['N', cN, 'S', cS] : ['S', cS, 'N', cN]; PT(c[0], 27, oy + 0.5, c[1]); for (const q of [-1, 1]) PT(c[2], 63, oy - q * 58 * s, c[3]);
    if (o.hot) { x.globalAlpha = 0.7 * o.hot; for (let i = 0; i < 7; i++) { const u = ((o.t || 0) * 0.55 + i / 7) % 1; x.globalAlpha = 0.5 * o.hot * (1 - u); dot(x, X(66 + 9 * Math.sin(i * 2.4) + 22 * u), oy - (40 + 95 * u) * s, (5 + 11 * u) * s, '#c9d1dd'); } x.globalAlpha = 1; }
    /* the push on each side of the coil */
    if (Math.abs(o.push || 0) > 1.5) for (const q of [-1, 1]) { const a = o.push > 0 ? 89 + d : 38 + d; arrow(x, X(a), oy - q * 30.5 * s, X(a + o.push), oy - q * 30.5 * s, CF, 5.6 * s); }
    x.restore();
    const W0 = o.ws || 14; if (o.top) words(x, o.top, X(50), oy - 84.5 * s, { a: 'center', s: W0, c: CI, h: 1 }); if (o.bottom) words(x, o.bottom, X(50), oy + 84.5 * s, { a: 'center', s: W0, c: CI, h: 1 });
    if (o.names) { words(x, [['B', '', 1]], X(98), oy - 55 * s, { a: 'center', s: W0 + 1, c: CB, h: 1 }); if (Math.abs(o.push || 0) > 6) words(x, [['F', 'M', 1]], X(o.push > 0 ? 134 + d * 0.4 : 27), oy - (o.push > 0 ? 9 : 51.5) * s + (o.push > 0 ? 0 : 0), { a: 'center', s: W0 + 1, c: CF, h: 1 }); }
  }

  /* ---- the coil from the front, as Mr. Li sees it. cur: plus is [in] at the top of the side view, so to the right at the top here ---- */
  function front(x, cx, cy, R, o) {
    dot(x, cx, cy, R, '#8f9db4', INK, 1.6); dot(x, cx, cy, R * 0.8, '#1d2942', INK, 1.4); dot(x, cx, cy, R * 0.27, '#a9b6ca', INK, 1.4);
    const rc = R * 0.53; x.strokeStyle = INK; x.lineWidth = R * 0.12 + 2.4; x.beginPath(); x.arc(cx, cy, rc, 0, TAU); x.stroke(); x.strokeStyle = '#d98a48'; x.lineWidth = R * 0.12; x.stroke();
    for (let i = 0; i < 8; i++) { const a = (i + 0.5) * TAU / 8, p = [cx + Math.cos(a) * R * 0.29, cy + Math.sin(a) * R * 0.29], q = [cx + Math.cos(a) * R * 0.79, cy + Math.sin(a) * R * 0.79]; o.pole > 0 ? arrow(x, ...p, ...q, CB, R * 0.04 + 0.7) : arrow(x, ...q, ...p, CB, R * 0.04 + 0.7); }
    for (let i = 0; i < 9; i++) { const a = (i / 9 + (o.phase || 0) / 3) * TAU; carrier(x, o.kind, cx + rc * Math.cos(a), cy + rc * Math.sin(a), 0, R * 0.075 + 0.6); }
    const cN = '#b3202f', cS = '#1f4fae'; Kit.txt(x, o.pole > 0 ? 'N' : 'S', cx, cy + 0.5, { a: 'center', s: R * 0.34, w: 800, c: o.pole > 0 ? cN : cS }); for (const a of [-1, 1]) Kit.txt(x, o.pole > 0 ? 'S' : 'N', cx + a * R * 0.9, cy + 0.5, { a: 'center', s: Math.max(11, R * 0.19), w: 800, c: o.pole > 0 ? cS : cN });
  }

  /* ---- the air, drawn over the room and all that stands in it: each dot has a dark edge, stays near its own place and only passes the push on. move(t): how far the cone was out, in pixels, t seconds ago ---- */
  let seeds = null; const FAINT = 5;
  function air(x, x0, x1, y0, y1, step, move, far, still) {
    if (!seeds) { let z = 7; const r = () => (z = z * 16807 % 2147483647) / 2147483647; seeds = Array.from({ length: 400 }, () => [r() - 0.5, r() - 0.5]); }
    const lists = Array.from({ length: FAINT + 1 }, () => []), wide = step * 0.8, cols = Math.ceil((x1 - x0) / wide) + 1, back = Array.from({ length: cols + 1 }, (_, i) => move(i * wide));
    for (let i = 0; i < cols; i++) { const c = (back[i] - back[i + 1]) / wide, a = x0 + (i + 0.4) * wide, fade = a < far ? 1 : clamp(1 - (a - far) / 300, 0.6, 1); let n = i * 37; const lev = clamp(Math.round((0.3 + (still ? 0 : 1.5 * c)) * fade * FAINT), 0, FAINT); for (let b = y0 + step / 2; b < y1; b += step) { const q = seeds[n++ % 400], u = a + q[0] * wide * 0.4 + back[i]; if (u > x0 - 2) lists[lev].push(u, b + q[1] * step * 0.5); } }
    lists.forEach((l, v) => { if (!l.length) return; const r = 1.45 + 0.6 * v / FAINT; for (const [c, q, g] of [['#16213a', r + 1, 0.2 + 0.5 * v / FAINT], ['#d6e6fb', r, 0.2 + 0.78 * v / FAINT]]) { x.fillStyle = c; x.globalAlpha = g; x.beginPath(); for (let i = 0; i < l.length; i += 2) { x.moveTo(l[i] + q, l[i + 1]); x.arc(l[i], l[i + 1], q, 0, TAU); } x.fill(); } }); x.globalAlpha = 1;
  }

  /* ---- the room: a calm wall and a wooden floor. On a wide screen a plant stands at the right. Painted once for each size ---- */
  /* a rubber plant in a glazed pot on a wooden stand, about 134 units tall */
  function fern(g) {
    const leaf = (a, b, r, l, w, c, c2) => { g.save(); g.translate(a, b); g.rotate(r * RAD); const side = q => `M0 0C${q * w * 0.9} ${-l * 0.16} ${q * w} ${-l * 0.62} 0 ${-l}`; art(g, [[side(-1) + `C${w} ${-l * 0.62} ${w * 0.9} ${-l * 0.16} 0 0Z`, c, INK, 1.5], [side(1) + 'Z', c2], [[0.26, 0.42, 0.58, 0.74].map(q => [-1, 1].map(z => `M0 ${-l * q}Q${z * w * 0.3} ${-l * (q + 0.05)} ${z * w * (0.5 - 0.62 * Math.abs(q - 0.4))} ${-l * (q + 0.13)}`).join('')).join(''), 0, '#27553f', 0.7], [`M0 4L0 ${-l * 0.93}`, 0, '#8fbf98', 1.3]], 1.5); g.restore(); };
    const stem = (d, c) => art(g, [[d, 0, INK, 4], [d, 0, c, 1.9]], 1);
    /* the stand */ art(g, [['M-17 -20L-21 0M17 -20L21 0', 0, INK, 5.4], ['M-17 -20L-21 0M17 -20L21 0', 0, '#9a6a42', 2.8], ['M-19 -13H19', 0, INK, 5], ['M-19 -13H19', 0, '#9a6a42', 2.5]], 1);
    /* leaves at the back, then the stems, then the front */
    leaf(-17, -78, -58, 34, 11, '#2c6149', '#336e53'); leaf(17, -84, 55, 34, 11, '#2c6149', '#336e53'); leaf(-7, -98, -22, 36, 11.5, '#2f684e', '#377559');
    stem('M-2 -48C-3 -66 -8 -72 -17 -78', '#5d7a4a'); stem('M2 -48C3 -66 8 -76 17 -84', '#5d7a4a'); stem('M0 -48C-1 -70 2 -86 1 -100', '#5d7a4a'); stem('M-3 -48C-6 -58 -14 -60 -20 -60', '#5d7a4a'); stem('M3 -48C6 -58 14 -62 20 -63', '#5d7a4a');
    leaf(-19, -60, -78, 31, 11, '#38795b', '#458b6a'); leaf(19, -63, 75, 31, 11, '#38795b', '#458b6a'); leaf(1, -98, 9, 38, 12.5, '#3d8262', '#4b9673'); leaf(-3, -74, -38, 34, 12, '#3d8262', '#4b9673'); leaf(3, -70, 36, 33, 12, '#3d8262', '#4b9673');
    /* the pot */ art(g, [['M-17 -47Q0 -52 17 -47L17 -44H-17Z', '#3b2a26', INK], ['M-19 -46H19L15 -19Q14 -16 11 -16H-11Q-14 -16 -15 -19Z', '#b5673f', INK], ['M-16.400 -34L-14.800 -27L-13 -34L-10 -27L-7 -34L-4 -27L-1 -34L2 -27L5 -34L8 -27L11 -34L14 -27L16.200 -34', 0, '#e2a77c', 1.5], ['M-21 -51H21Q22 -51 22 -50V-44Q22 -43 21 -43H-21Q-22 -43 -22 -44V-50Q-22 -51 -21 -51Z', '#c87a4e', INK], ['M-17.500 -48.300H9', 0, '#e2a77c', 1.3]], 1.6);
  }
  function room(x, W, H, top, floor, plant, k) {
    const c = Game.sheet(x, 'sroom', [top, floor, plant, k].join(), W, H, g => {
      g.fillStyle = '#31425f'; g.fillRect(0, 0, W, H); g.fillStyle = '#2d3d59'; for (let a = 18; a < W; a += 44) g.fillRect(a, 0, 20, floor);
      g.fillStyle = '#263349'; g.fillRect(0, floor - 9, W, 9); g.fillStyle = '#5a4650'; g.fillRect(0, floor, W, H - floor); g.fillStyle = '#4c3a45'; for (let a = -20, i = 0; a < W; a += 74, i++) g.fillRect(a, floor + 8 + (i % 2) * 6, 66, 1.6); g.fillStyle = INK; g.fillRect(0, floor - 0.8, W, 1.6);
      if (plant) { g.save(); g.translate(plant, floor + 7); g.scale(k / 100, k / 100); fern(g); g.restore(); }
    }); Game.put(x, c, 0, 0);
  }
  /* things on the shelf, about 34 units tall, standing on (0, 0) */
  const THINGS = {
    mug: [['M10 -18H14.500A5 5.500 0 0 1 14.500 -6.500H9.500', 0, INK, 5.6], ['M10 -18H14.500A5 5.500 0 0 1 14.500 -6.500H9.500', 0, '#5f8ac6', 2.8], ['M-11 -23H11V-4Q11 0 7 0H-7Q-11 0 -11 -4Z', '#5f8ac6', INK], ['M-10.200 -3.800H10.200Q10 -0.800 7 -0.800H-7Q-10 -0.800 -10.200 -3.800Z', '#41669c'], ['M-11 -23Q-11 -26 0 -26Q11 -26 11 -23Q11 -20 0 -20Q-11 -20 -11 -23Z', '#8fb0dd', INK], ['M-8 -23Q-8 -24.600 0 -24.600Q8 -24.600 8 -23Q8 -21.500 0 -21.500Q-8 -21.500 -8 -23Z', '#4a2f25'], ['M-4.800 -9.500Q0 -5.200 4.800 -9.500M-4 -14.500v.1M4 -14.500v.1', 0, INK, 1.9]],
    cactus: [['M-12 -2.500H12L10 0H-10Z', '#8a4a2e', INK, 1.2], ['M-5.500 -22H-10.500V-28', 0, INK, 7], ['M-5.500 -22H-10.500V-28', 0, '#4a8f63', 4.2], ['M6 -19H11V-26', 0, INK, 7], ['M6 -19H11V-26', 0, '#4a8f63', 4.2], ['M-6.500 -13V-30.500Q-6.500 -37 0 -37Q6.500 -37 6.500 -30.500V-13Z', '#4a8f63', INK], ['M-2.600 -34.500V-14M2.600 -34.500V-14', 0, '#2f6b48', 1.2], ['M-5 -29h1.600M-5 -23h1.600M-0.800 -31h1.600M-0.800 -26h1.600M-0.800 -20h1.600M3.600 -29h1.600M3.600 -22h1.600', 0, '#a9cfa0', 0.9], ['M0 -36L-4 -38.500Q-3.500 -41 -1 -40Q0 -43 1.200 -40Q3.600 -41 4 -38.500Z', '#c95f86', INK, 1.1], ['M-9 -11.500H9L7 -2.500H-7Z', '#a85c38', INK], ['M-11 -15H11V-10.500H-11Z', '#c0714a', INK]],
    globe: [['M-9 -8Q-14.500 -15 -10.500 -24Q-6 -32 0 -32Q6 -32 10.500 -24Q14.500 -15 9 -8Z', '#5b7ea8', INK], ['M-11.200 -13.500Q-5 -17.500 0 -14.500Q6 -17 11.200 -13.500Q10.500 -10 9 -8.300H-9Q-10.500 -10 -11.200 -13.500Z', '#a9bfd8'], ['M-1.300 -16h2.600v3.500h-2.600Z', '#6b4630'], ['M0 -28L4.600 -21H2.600L6 -15H-6L-2.600 -21H-4.600Z', '#3f8159', INK, 1], ['M-8.600 -21Q-7 -26.500 -3.500 -28.500', 0, '#a9c6e6', 1.5], ['M-10 -8H10L11 -4.500H-11Z', '#a06b45', INK], ['M-13 -4.500H13V0H-13Z', '#7d4f33', INK], ['M-4 -3.300H4V-1.300H-4Z', '#c79a4a']],
    cup: [['M-8 -28H-10Q-15 -28 -13.500 -21Q-12 -16.500 -5.500 -16.500M8 -28H10Q15 -28 13.500 -21Q12 -16.500 5.500 -16.500', 0, INK, 4.400], ['M-8 -28H-10Q-15 -28 -13.500 -21Q-12 -16.500 -5.500 -16.500M8 -28H10Q15 -28 13.500 -21Q12 -16.500 5.500 -16.500', 0, '#c79335', 2], ['M-1.800 -14H1.800L3 -7H-3Z', '#a9792a', INK], ['M-9 -31H9Q9 -13.500 0 -13.500Q-9 -13.500 -9 -31Z', '#c79335', INK], ['M4.500 -30H8Q7.600 -17 2 -14.600Q5 -20 4.500 -30Z', '#a9792a'], ['M-9.500 -31Q-9.500 -33.300 0 -33.300Q9.500 -33.300 9.500 -31Q9.500 -28.800 0 -28.800Q-9.500 -28.800 -9.500 -31Z', '#8a601f', INK], ['M-0.800 -27.200L0.400 -24.600L3.200 -24.300L1.100 -22.400L1.700 -19.600L-0.800 -21L-3.300 -19.600L-2.700 -22.400L-4.800 -24.300L-2 -24.600Z', '#f0cf7d'], ['M-6.500 -8H6.500V-5H-6.500Z', '#5d4033', INK], ['M-9.500 -5H9.500V0H-9.500Z', '#48312a', INK], ['M-4 -3.800H4V-1.300H-4Z', '#c79a4a']],
    books: [['M-17 -31H-10V0H-17Z', '#9a3f49', INK], ['M-17 -26H-10M-17 -23H-10M-17 -5H-10', 0, '#d9a88a', 1.1], ['M-10 -26H-2.500V0H-10Z', '#3f639f', INK], ['M-8.300 -21H-4.200V-13H-8.300Z', '#a8bfe0'], ['M-2.500 -33H3V0H-2.500Z', '#b0822f', INK], ['M-2.500 -28H3M-2.500 -4.500H3', 0, '#5d4033', 1.2], ['M3.600 -1.200L10.300 -28.500L17 -26.800L10.400 0H3.600Z', '#3d7a5a', INK], ['M9.300 -24.300L16 -22.600M8.500 -21L15.200 -19.300M5 -6.800L11.700 -5.100', 0, '#a9cfa0', 1.1]],
  };
  const thing = (x, n, a, b, k, g = 0) => { x.save(); x.translate(a, b); x.rotate(g); x.scale(k, k); art(x, THINGS[n], 1.5 / k); x.restore(); };
  /* a wooden board on two iron brackets, seen a little from above. k: its scale */
  const shelf = (x, a, b, w, k) => {
    x.fillStyle = 'rgba(16,24,44,.32)'; x.beginPath(); x.moveTo(a + 5 * k, b + 8 * k); x.lineTo(a + w + 4 * k, b + 8 * k); x.lineTo(a + w + 4 * k, b + 13 * k); x.lineTo(a + 11 * k, b + 13 * k); x.closePath(); x.fill();
    for (const q of [0.15, 0.85]) at(x, a + w * q, b + 8 * k, k, k, () => art(x, [['M-2.200 0H2.200V15Q0 17.500 -2.200 15Z', '#3a4358', INK, 1.2], ['M-5 0H5V2.800H-5Z', '#4b566f', INK, 1.1], ['M0 7v.1M0 12v.1', 0, '#aab6cc', 1.7]], 1.2));
    at(x, a, b, k, k, () => { const l = w / k; art(x, [[`M4 -4.500H${l - 4}L${l} 2H0Z`, '#b98256', INK], [`M9 -2.600H${l * 0.42}M${l * 0.5} -1H${l * 0.86}`, 0, '#9c6a42', 0.9], [`M0 2H${l}V7.600Q${l} 8.600 ${l - 1} 8.600H1Q0 8.600 0 7.600Z`, '#8f5d38', INK], [`M5 4.200H${l * 0.3}M${l * 0.36} 5.800H${l * 0.63}M${l * 0.68} 4.300H${l - 6}`, 0, '#74492b', 0.9]], 1.5); });
  };
  /* a note in the air */
  const note = (x, a, b, k, c, two) => at(x, a, b, k, k, () => art(x, two ? [['M-6 6V-9L7 -12V3', 0, INK, 5], ['M-6 6V-9L7 -12V3', 0, c, 2.6], ['M-14 7A4.500 3.500 0 1 0 -5 7A4.500 3.500 0 1 0 -14 7ZM-1 4A4.500 3.500 0 1 0 8 4A4.500 3.500 0 1 0 -1 4Z', c, INK, 1.3]] : [['M3 6V-11Q9 -8 8 -2', 0, INK, 5], ['M3 6V-11Q9 -8 8 -2', 0, c, 2.6], ['M-5.500 7A4.500 3.500 0 1 0 3.500 7A4.500 3.500 0 1 0 -5.500 7Z', c, INK, 1.3]], 1.3));
  /* a speech bubble that ends at (tx, ty) */
  function bubble(x, rows, l, y, tx, ty, s, W) {
    const w = Math.max(...rows.map(t => Kit.width(x, t, s, 700))) + 20, h = rows.length * (s + 4) + 12; l = clamp(l, 5, W - w - 5); const a = clamp(tx, l + 14, l + w - 14); x.lineJoin = 'round'; x.fillStyle = '#fffaf0'; x.strokeStyle = INK; x.lineWidth = 2;
    rr(x, l, y, w, h, 10); x.stroke(); const q = ty > y + h ? y + h - 1.5 : y + 1.5; x.beginPath(); x.moveTo(a - 6, q); x.lineTo(tx, ty); x.lineTo(a + 6, q); x.stroke(); x.fill(); rr(x, l, y, w, h, 10); x.fill(); rows.forEach((t, i) => Kit.txt(x, t, l + w / 2, y + 6.5 + (i + 0.5) * (s + 4), { a: 'center', s, w: 700, c: INK }));
  }
  return { INK, CB, CF, CI, LOOK, WIDE, TALL, MOUTH, art, at, dot, box, arrow, words, body, man, speaker, front, air, room, thing, shelf, note, bubble, tone };
})();

/* ---------- sounds of its own: five short tunes made up for this page, a buzzing cone for a speaker that is turned up too far, and one drum hit ---------- */
if (typeof Sfx !== 'undefined' && Sfx.bank && typeof document !== 'undefined') {
  const B = Sfx.bank, TAU = Math.PI * 2, BEAT = 0.3, hz = m => 440 * 2 ** ((m - 69) / 12);
  /* a note: h lists how strong each harmonic is, d the time to fade to a third */
  const tone = (o, R, at, m, long, a, h, d, up = 0.006) => { const w = TAU * hz(m) / R, n = Math.min(o.length, Math.round((at + long + 0.12) * R)); for (let i = Math.round(at * R), j = 0; i < n; i++, j++) { const t = j / R, e = Math.min(1, t / up) * Math.exp(-t / d) * (t > long ? Math.max(0, 1 - (t - long) / 0.12) : 1); let v = 0; for (let q = 0; q < h.length; q++) if (h[q]) v += h[q] * Math.sin(w * (q + 1) * j); o[i] += a * e * v; } };
  const drum = (o, R, at, a, f = 52) => { let w = 0; for (let i = Math.round(at * R), j = 0; i < o.length && j < 0.32 * R; i++, j++) { const t = j / R; w += TAU * (f + 95 * Math.exp(-t / 0.028)) / R; o[i] += a * Math.min(1, t / 0.002) * Math.exp(-t / 0.1) * Math.sin(w); } };
  const hat = (o, R, n, at, a, d = 0.022) => { let l = 0; for (let i = Math.round(at * R), j = 0; i < o.length && j < 0.14 * R; i++, j++) { const v = n(), h = v - l; l = v; o[i] += a * h * Math.exp(-j / R / d); } };
  const SONG = {
    /* [beat, midi note, beats] */
    way: { h: [1, 0.35, 0.12], d: 0.3, a: 0.34, n: [[0, 72, 1], [1, 76, 0.5], [1.5, 79, 0.5], [2, 81, 1], [3, 79, 1], [4, 74, 1], [5, 77, 0.5], [5.5, 81, 0.5], [6, 79, 2], [8, 76, 0.5], [8.5, 74, 0.5], [9, 72, 0.5], [9.5, 69, 0.5], [10, 72, 2]], b: [48, 53, 55, 48] },
    amps: { h: [1, 0.5, 0.2, 0.08], d: 0.45, a: 0.27, n: [[0, 69, 1.5], [1.5, 72, 0.5], [2, 74, 1], [3, 76, 1], [4, 74, 1.5], [5.5, 72, 0.5], [6, 67, 2], [8, 69, 1], [9, 71, 0.5], [9.5, 72, 0.5], [10, 69, 2]], b: [45, 50, 43, 45] },
    turns: { h: [1, 0.8, 0.7, 0.5, 0.4, 0.3, 0.2], d: 0.35, a: 0.15, n: [[0, 52, 0.75], [0.75, 52, 0.5], [1.5, 57, 0.5], [2, 59, 1], [3, 55, 0.75], [4, 52, 0.75], [4.75, 52, 0.5], [5.5, 62, 0.5], [6, 61, 1], [7, 57, 0.75], [8, 55, 0.5], [8.5, 57, 0.5], [9, 59, 1], [10, 52, 2]].flatMap(q => [q, [q[0], q[1] + 7, q[2]]]), b: [40, 40, 43, 40] },
    reel: { h: [1, 0, 0.3, 0, 0.1], d: 0.26, a: 0.34, n: [[0, 84, 0.5], [0.5, 79, 0.5], [1, 76, 1], [2, 77, 0.5], [2.5, 81, 0.5], [3, 84, 1], [4, 83, 0.5], [4.5, 79, 0.5], [5, 74, 1], [6, 76, 1.5], [8, 84, 0.5], [8.5, 86, 0.5], [9, 83, 0.5], [9.5, 79, 0.5], [10, 84, 2]], b: [48, 53, 55, 48] },
    limit: { h: [1, 0.6, 0.45, 0.3, 0.2], d: 0.18, a: 0.2, n: [[0.5, 69, 0.5], [1, 72, 0.5], [1.5, 69, 0.5], [2.5, 76, 0.5], [3, 74, 0.5], [3.5, 72, 0.5], [4.5, 67, 0.5], [5, 71, 0.5], [5.5, 74, 0.5], [6.5, 72, 0.5], [7, 71, 0.5], [7.5, 67, 0.5], [8.5, 69, 0.5], [9, 72, 0.5], [9.5, 76, 0.5], [10, 81, 1.5]], b: [45, 41, 43, 45], four: 1 },
  };
  const NAMES = [];
  for (const k in SONG) { const q = SONG[k], id = 'tune' + k; NAMES.push(id); B[id] = { s: 12 * BEAT + 0.35, top: 0.2, soft: 0, one: 1, make(o, R, v, n) { for (const [b, m, l] of q.n) tone(o, R, b * BEAT, m, l * BEAT * 0.92, q.a, q.h, q.d); q.b.forEach((m, i) => { for (const u of [0, 1.5]) tone(o, R, (i * 3 + u) * BEAT, m, BEAT * 1.3, 0.34, [1, 0.4, 0.12], 0.4); }); for (let b = 0; b < 12; b += q.four ? 1 : 2) drum(o, R, b * BEAT, 0.8); for (let b = 1; b < 12; b += 2) hat(o, R, n, b * BEAT, 0.12); } }; }
  /* turned up too far: only the thump and the buzz of a cone that hits its end. No louder than the tune itself */
  B.blown = { s: 12 * BEAT + 0.3, top: 0.2, soft: 0, one: 1, make(o, R, v, n) { for (let b = 0; b < 12; b++) { drum(o, R, b * BEAT, 0.8, b % 4 === 3 ? 62 : 48); for (let i = Math.round(b * BEAT * R), j = 0; i < o.length && j < 0.24 * R; i++, j++) { const t = j / R, u = (t * (b % 2 ? 61 : 52)) % 1; o[i] += 0.5 * Math.exp(-t / 0.09) * (u < 0.24 ? Math.sin(u / 0.24 * TAU * 3) * (1 - u / 0.24) : 0) + 0.03 * n() * Math.exp(-t / 0.05); } } } };
  B.kick = { s: 0.4, top: 0.26, soft: 0, one: 1, make(o, R) { drum(o, R, 0, 1); } };
  B.fizz = { s: 1.1, top: 0.1, soft: 0, one: 1, make(o, R, v, n) { let a = 0; for (let i = 0; i < o.length; i++) { const t = i / R; a += 0.35 * (n() - a); o[i] += a * Math.sin(Math.min(1, t / 0.2) * Math.PI / 2) * Math.exp(-t / 0.45); } } };
  Sfx.use(...NAMES, 'blown', 'kick', 'fizz', 'pure', 'thud', 'toggle', 'endpop', 'endboing', 'endpfft');
}

/* ---------- both tabs ---------- */
if (SpeakerArt) {
const { $, TAU, C, clamp, mix, txt, width, reduce, seg, tiles, loop } = Kit, R = SpeakerRounds, A = SpeakerArt, INK = A.INK, V = s => `<span class="v">${s}</span>`;
const SAFE = typeof Sfx !== 'undefined';
/* how far the cone was out, and when: the air passes on what the cone did a moment ago */
const Past = () => { const q = []; return { add(t, d) { if (q.length && q[q.length - 1][0] >= t) q.length = 0; q.push([t, d]); while (q.length > 2 && q[1][0] < t - 9) q.shift(); }, at(t) { if (!q.length || t <= q[0][0]) return 0; let a = 0, b = q.length - 1; if (t >= q[b][0]) return q[b][1]; while (b - a > 1) { const m = a + b >> 1; if (q[m][0] <= t) a = m; else b = m; } return mix(q[a][1], q[b][1], (t - q[a][0]) / (q[b][0] - q[a][0])); }, clear() { q.length = 0; } }; };
/* where everything stands. The ears are level with the middle of the cone. T: where the scene starts */
function plan(W, H, T, nar, game) {
  const z = nar ? 0.86 : clamp(H / 480, 0.9, 1.25), floor = H - (nar ? 17 : 24), amp = nar ? 60 : 70 * z, s = Math.min((floor - amp - T - 7) / A.TALL, W * (nar ? 0.585 : 0.36) / A.WIDE), ox = nar ? 5 : 24 * z, axis = floor - amp - 103 * s, k = (floor - axis) / 1.5, end = ox + A.MOUTH * s, man = nar ? W - 0.53 * k : mix(end, W, 0.56);
  return { W, H, T, nar, z, floor, amp, s, ox, axis, k, end, man, right: ox + 154 * s, ws: nar ? 13.5 : 15.5 * z, game };
}
/* the amplifier that the speaker stands on */
function ampBox(x, G) { const w = 154 * G.s, y = G.floor - G.amp; A.box(x, G.ox, y, w, G.amp - 5, 7, '#39455f', INK, 2); for (const q of [0.12, 0.88]) A.box(x, G.ox + w * q - 9, G.floor - 6, 18, 6, 2, '#1c2536', INK, 1.2); return { l: G.ox + 8, t: y + 7, w: w - 16, h: G.amp - 19 }; }
const airOf = (G, move, still) => { const step = G.nar ? 11 : 13 * G.z; A.air(x$, G.end + 5, G.W + 6, Math.max(G.T + 4, G.axis - 84 * G.s), Math.min(G.floor - 12, G.axis + 84 * G.s), step, move, G.man, still); };
let x$ = null;
const DIRS = { 1: '[in]', '-1': '[out]' };
const marks = (kind, cur, dim) => { const v = Math.abs(cur) < 0.06 ? 0 : Math.sign(cur) * (kind === 'e' ? -1 : 1), n = q => kind === 'e' ? [['electrons' + (v ? ' ' + DIRS[v * q] : '')]] : [['I', '', 1], [' ' + (v ? DIRS[v * q] : dim || '= 0')]]; return [n(1), n(-1)]; };

/* ---------- the Simulation tab ---------- */
const S = { sig: 'ac', way: 1, pole: 1, kind: 'I', ph: 0, cur: 0, go: 0, t: 0, trace: [], past: Past(), wind: 0, r: 2 };
seg($('sig'), v => { S.sig = v; $('sfc').hidden = v !== 'ac'; }); flowControl($('flow'), v => { S.kind = v; });
S.glide = null; $('rev').onclick = () => { S.way = -S.way; if (SAFE) Sfx.play('toggle', { k: 0.8 }); }; $('mag').onclick = () => { S.pole = -S.pole; if (SAFE) Sfx.play('toggle', { k: 0.6 }); };
/* the calm look of this tab: a plain dark wall with a faint grid, a plain floor, and a thin pale edge round what stands on it */
const PALE = '#dfe8f5', SLATE = { ...A.LOOK.sim, body: '#5d7396', edge: '#33476a' };
/* the listener is the game's Mr. Li on a calm day, standing still: quieter colours and a thin light edge, painted once for each size */
function listener(x, px, py, k) {
  const w = 1.2 * k, h = 1.9 * k, up = 1.82 * k, e = clamp(k * 0.008, 0.75, 1.2), paint = (n, fn) => Game.sheet(x, n, k.toFixed(2), w, h, fn), him = g => { g.translate(w / 2, up); A.body(g, k, { mood: 'calm', calm: 1, L: REST, R: REST }); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(52,74,112,.17)'; g.fillRect(0, 0, g.canvas.width, g.canvas.height); g.globalCompositeOperation = 'source-over'; };
  const a = paint('listener', him), b = paint('listener edge', g => { him(g); g.globalCompositeOperation = 'source-in'; g.fillStyle = PALE; g.fillRect(0, 0, g.canvas.width, g.canvas.height); g.globalCompositeOperation = 'source-over'; });
  for (let i = 0; i < 12; i++) x.drawImage(b, px - w / 2 + e * Math.cos(i * TAU / 12), py - up + e * Math.sin(i * TAU / 12), w, h); x.drawImage(a, px - w / 2, py - up, w, h);
}
function plainWall(x, W, H, floor) {
  Game.put(x, Game.sheet(x, 'splain', floor, W, H, g => { const s = g.createLinearGradient(0, 0, 0, floor); s.addColorStop(0, '#0f192c'); s.addColorStop(1, '#1f3a60'); g.fillStyle = s; g.fillRect(0, 0, W, H); g.strokeStyle = 'rgba(140,170,220,.07)'; g.lineWidth = 1; g.beginPath(); for (let i = 32.5; i < W; i += 32) { g.moveTo(i, 0); g.lineTo(i, floor); } for (let j = 32.5; j < floor; j += 32) { g.moveTo(0, j); g.lineTo(W, j); } g.stroke(); g.fillStyle = '#263957'; g.fillRect(0, floor, W, H - floor); g.fillStyle = PALE; g.fillRect(0, floor - 0.75, W, 1.5); }), 0, 0);
}
function drawSim(dt, now) {
  const { x, W, H } = simFit($('view'), 0.6, 1, 620), nar = W < 599, G = plan(W, H, 0, nar), I = +$('si').value, N = +$('sn').value, B = +$('sb').value, f = +$('sf').value, ac = S.sig === 'ac', F = R.force(N, I, B, S.r); x$ = x; if (reduce) dt *= 0.5;
  $('sio').textContent = I.toFixed(1) + ' A'; $('sno').textContent = N; $('sbo').textContent = B.toFixed(2) + ' T'; $('sfo').textContent = f + ' Hz';
  S.t += dt; S.ph += dt * TAU * f / 200; const want = S.way * I * (ac ? Math.cos(S.ph) : 1); S.cur += (want - S.cur) * (dt ? 1 - Math.exp(-dt / 0.045) : 1); S.go += dt * S.cur / 3 * 0.9 * (S.kind === 'e' ? -1 : 1);
  const u = S.cur / I, Fn = F * u * S.pole, d = 13 * Math.sign(Fn) * Math.sqrt(Math.abs(Fn) / 30); S.past.add(S.t, d);
  /* the coil from the front stands at the top right, and the listener below it, so that the air between has the most room */
  const R0 = nar ? Math.min(54, (G.floor - 1.76 * G.k - 46) / 2) : Math.min(78 * G.z, (G.floor - 1.76 * G.k - 40) / 1.9), cx = nar ? (G.right + W) / 2 : Math.min(W - R0 - 26, G.man + 0.62 * G.k + R0), cy = nar ? 25 + R0 : 34 + R0, tall = (nar ? 0.76 : 0.8) * G.k; G.man = cx;
  plainWall(x, W, H, G.floor);
  const speed = 78, px = Math.min(1.1, 0.062 * speed * 200 / f / TAU) * G.s; airOf(G, a => S.past.at(S.t - a / speed) * px);
  /* the amplifier: the current it sends, over the last seconds */
  A.box(x, G.ox - 1.6, G.floor - G.amp - 1.6, 154 * G.s + 3.2, G.amp - 1.8, 8.4, PALE); A.box(x, G.ox - 1.6, G.axis - 103 * G.s - 1.6, 154 * G.s + 3.2, 206 * G.s + 3.2, 7 * G.s + 1.6, PALE);
  const b = ampBox(x, G); if (!S.trace.length || S.t - S.trace[S.trace.length - 1][0] > 0.02) S.trace.push([S.t, S.cur]); while (S.trace.length && S.trace[0][0] < S.t - 3.2) S.trace.shift();
  const lab = nar ? 74 : 92 * G.z, sx = b.l + lab, sw = b.w - lab; A.words(x, [['I', '', 1], [' = ' + (Math.abs(S.cur) < 0.05 ? 0 : S.cur).toFixed(1) + ' A']], b.l + 1, b.t + b.h / 2, { s: nar ? 13 : 15, c: A.CI });
  A.box(x, sx, b.t, sw, b.h, 5, '#0d1526', INK, 1.4); x.save(); Kit.rr(x, sx, b.t, sw, b.h, 5); x.clip(); x.fillStyle = 'rgba(160,185,225,.35)'; x.fillRect(sx, b.t + b.h / 2 - 0.6, sw, 1.2); x.strokeStyle = A.CI; x.lineWidth = 2.2; x.lineJoin = 'round'; x.beginPath(); const Y = v => b.t + b.h / 2 - v / 3 * (b.h / 2 - 5); S.trace.forEach(([t, v], i) => { const a = sx + sw - 9 - (S.t - t) / 3.2 * sw; i ? x.lineTo(a, Y(v)) : x.moveTo(a, Y(v)); }); x.stroke(); A.dot(x, sx + sw - 9, Y(S.cur), 3.6, '#fff', INK, 1); x.restore();
  const [top, bottom] = marks(S.kind, u);
  A.speaker(x, G.ox, G.axis, G.s, { look: SLATE, pole: S.pole, cur: u * Math.sqrt(I / 3), kind: S.kind, turns: N / 10, d, push: Math.abs(Fn) < 0.3 ? 0 : Math.sign(Fn) * 5 + 30 * Fn / 30, phase: S.go, still: 1, top, bottom, names: 1, ws: G.ws, field: (B - 0.3) / 0.7 });
  /* the coil from the front */
  A.box(x, cx - R0 - 12, 5, 2 * R0 + 24, cy + R0 + (nar ? 25 : 31) - 5, 10, '#0f192c', '#8296b8', 1.5); txt(x, 'From the front', cx, nar ? 15 : 20, { a: 'center', s: nar ? 12.5 : 14, w: 700, c: '#c9d6ea' }); A.front(x, cx, cy, R0, { pole: S.pole, kind: S.kind, phase: S.go });
  const fw = Math.abs(Fn) < 0.3 ? '' : Fn > 0 ? ' [toward you]' : ' [away]'; A.words(x, [['F', 'M', 1], [fw || ' = 0']], cx, cy + R0 + (nar ? 13 : 17), { a: 'center', s: nar ? 12.5 : 14, c: A.CF });
  /* the listener stands still, with his ears in the sound */
  listener(x, G.man, G.floor + 0.5, tall);
  if (SAFE && ac && dt) Sfx.hold('pure', clamp(Math.sqrt(F / 30), 0.06, 1), f / 400);
  tiles($('out'), [['Wire in the field L', R.wire(N, S.r).toFixed(2) + ' m'], [`Push on the cone <span style="white-space:nowrap">${V('F')}<sub>M</sub></span>${ac ? ' at its largest' : ''}`, F.toFixed(2) + ' N' + (ac ? '' : S.way * S.pole > 0 ? ' [right]' : ' [left]')], ['The cone', ac ? `moves out and in ${f} times a second` : 'is held still, so there is no sound', 1]], `F<sub>M</sub> = ILB, with L = N(2πr) and r = 2.00 cm`);
}
/* L is the arm on the speaker's side. hiL, hiR: a raised arm */
const deg = (a, b) => [a * Math.PI / 180, b * Math.PI / 180], REST = deg(13, -3);
const POSE = {
  idle: t => ({ mood: 'aim', L: REST, R: REST, dip: 0.0015 + 0.0015 * Math.sin(t * 2) }),
  quiet: () => ({ mood: 'hear', L: deg(114, 229), R: REST, hiL: 1, tL: -1, tilt: -0.13, nod: -0.06, sway: -0.015 }),
  /* hands up, one after the other: the elbow lifts and the forearm stays up */
  dance: b => { const q = Math.sin(b), arm = u => deg(mix(46, 116, u), mix(168, 184, u)), up = 0.5 + 0.5 * q; return { mood: 'glee', L: arm(up), R: arm(1 - up), hiL: 1, hiR: 1, sway: 0.032 * q, tilt: 0.07 * q, dip: 0.003 + 0.009 * (0.5 + 0.5 * Math.cos(2 * b)), nod: -0.05 * q }; },
  loud: (t, w) => ({ mood: 'loud', L: deg(116, 234), R: deg(116, 234), hiL: 1, hiR: 1, over: 1, tilt: 0.08 * w, sway: 0.004, wind: w, nod: 0.05 + 0.03 * Math.sin(t * 23) * w }),
  sucked: (t, w) => ({ mood: 'wow', L: deg(52, 40), R: deg(34, 20), tilt: -0.09 * w, sway: -0.03, wind: -0.8 * w }),
  puzzled: () => ({ mood: 'huh', L: REST, R: deg(128, 214), hiR: 1, over: 1, tilt: 0 }),
};
/* A pose that moves smoothly into the next. An arm goes from low to raised by swinging out to the side almost straight, as a real one does, and only then folds */
const Glide = () => { let p = null; const HALF = deg(88, 94), low = {}, high = {}, m = {}; return (q, dt) => { const n = v => typeof v === 'number' ? v : 0, u = 1 - Math.exp(-dt * 9), o = { ...q }; if (!p) { p = { ...q }; for (const h of ['L', 'R']) { low[h] = q['hi' + h] ? REST : q[h]; high[h] = q['hi' + h] ? q[h] : HALF; m[h] = q['hi' + h] ? 1 : 0; } }
  for (const v of ['tilt', 'sway', 'wind', 'nod', 'dip']) o[v] = mix(n(p[v]), n(q[v]), u);
  for (const h of ['L', 'R']) { const hi = q['hi' + h], keep = hi ? high : low, near = hi ? m[h] > 0.02 : m[h] < 0.98; keep[h] = near ? keep[h].map((v, i) => mix(v, q[h][i], 1 - Math.exp(-dt * 16))) : q[h]; m[h] = clamp(m[h] + (hi ? 1 : -1) * dt / 0.34, 0, 1); const e = m[h] * m[h] * (3 - 2 * m[h]); o[h] = low[h].map((v, i) => e < 0.5 ? mix(v, HALF[i], e * 2) : mix(HALF[i], high[h][i], e * 2 - 1)); }
  if (!(m.L > 0.8 || m.R > 0.8)) o.over = 0; return p = o; }; };

/* ---------- the game ---------- */
const J = { n: -1, st: 'aim', t: 0, m: null, r: null, bad: 0, way: 0, kind: 'I', go: 0, needle: 0, f: 1 / 0.6 }; let last = [], choose = () => {}, glide = Glide(); S.glide = Glide(); const past = Past();
const T1 = 0.5, T2 = 1.6, LONG = 3.6, f3 = v => { const s = (+v).toPrecision(3); return s.includes('e') ? String(+s) : s; }, rad = v => (+v).toFixed(2) + ' cm', tes = v => (+v).toFixed(2) + ' T', amp = v => (+v).toFixed(2) + ' A', num = v => { const q = +(+v).toFixed(3); return (String(q).split('.')[1] || '').length < 2 ? q.toFixed(2) : String(q); };
const USES = { way: [], amps: ['gi'], turns: ['gn'], reel: ['gn', 'gi'], limit: ['gn', 'gi'] };
const ans = () => ({ way: J.way, I: +$('gi').value, N: Math.round(+$('gn').value) });
const ASK = { way: () => 'Which way must the current go to push the cone out?', amps: m => `Find the current that pushes with ${f3(m.F)} N`, turns: m => `Find the turns that push with ${f3(m.F)} N`, reel: () => 'Wind all the wire, then find the current', limit: m => `Make the cone accelerate at ${m.a} m/s²` };
const F_ = `<span style="white-space:nowrap">${V('F')}<sub>M</sub></span>`, LOUDER = 'A stronger push moves the cone farther, so the sound is louder.';
const STORY = {
  way: () => `Mr. Li’s kitchen radio has a new coil. Every song starts with a push toward him. Look at the magnet’s poles, then choose which way the current goes at the top of the coil.`,
  amps: m => `${LOUDER} This song is just right for Mr. Li when the coil pushes with ${F_} = ${f3(m.F)} N at its loudest. Find the current, and which way it goes for the first push.`,
  turns: m => `This guitar amp always sends ${amp(m.I)}. Just right for Mr. Li is a push of ${F_} = ${f3(m.F)} N at the loudest moment. Find the number of turns, and which way the current goes for the first push.`,
  reel: m => `A class project: a paper plate for a cone, and one reel of wire. Wind all ${f3(m.L)} m of it onto the coil. Then find the current for a push of ${F_} = ${f3(m.F)} N, and which way it goes first.`,
  limit: m => `The drum beat is just right when the coil gives the cone an acceleration of ${m.a} m/s². The cone and coil have a mass of ${f3(m.m)} g. Leave out all other forces. Pick a number of turns that fits and a current that the wire can take.`,
};
const GIVEN = m => { const n = [['B = ' + tes(m.B)], ['r = ' + rad(m.r)]], F = [['F', 'M', 1], [' = ' + f3(m.F) + ' N']]; return m.k === 'way' ? [[[[(m.pole > 0 ? 'N' : 'S') + ' pole in the centre']], [['first push: toward Mr. Li']]]] : m.k === 'amps' ? [[F, [n[0]], [n[1]], [['N = ' + m.N]]]] : m.k === 'turns' ? [[F, [n[0]], [n[1]], [['I = ' + amp(m.I)]]]] : m.k === 'reel' ? [[F, [n[0]], [n[1]], [['wire: ' + f3(m.L) + ' m']]]] : [[[['m = ' + f3(m.m) + ' g']], [['a = ' + m.a + ' m/s²']], [n[0]], [n[1]]], [[['at most ' + amp(m.maxI)]], [['room for ' + m.maxN + ' turns']]]]; };
const pick = v => { J.way = v; $('gway').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.v === v)); };
$('gway').querySelectorAll('button').forEach(b => { b.onclick = () => { if (J.st === 'run' || J.st === 'won' || J.st === 'out') return; if (J.st === 'lost') { aim(); $('gout').textContent = ''; } pick(+b.dataset.v); if (SAFE) Sfx.play('toggle', { k: 0.5 }); }; });
flowControl($('gflow'), v => { J.kind = v; });
function fresh(step) {
  if (step) J.n++; const k = !step && J.m ? J.m.k : J.n < R.ORDER.length ? R.ORDER[J.n] : Game.pick(R.ORDER.slice(1).filter(q => q !== J.m.k));
  for (let i = 0; i < 40; i++) { J.m = R.deal(k, Game.rnd, Game.pick); const id = [k, J.m.F, J.m.B, J.m.pole].join(); if (k === 'way' || !last.includes(id)) { last.push(id); if (last.length > 12) last.shift(); break; } }
  J.bad = 0; for (const i of ['gi', 'gn']) $(i).closest('.ctl').hidden = !USES[k].includes(i); Game.set('gi', R.START.I); Game.set('gn', R.START.N); pick(0); J.needle = 0; $('gnote').innerHTML = STORY[k](J.m); $('gout').textContent = ''; aim();
}
function lock(v) { for (const e of [$('gi'), $('gn'), ...$('gway').querySelectorAll('button')]) e.disabled = v; }
function aim() { J.early = ''; J.st = 'aim'; J.t = 0; J.r = null; J.fall = null; J.smoke = 0; past.clear(); lock(false); $('ggo').disabled = $('gnew').disabled = false; $('ggo').textContent = 'Play it'; Game.say(ASK[J.m.k](J.m)); if (SAFE) Sfx.cut(); }
function go() {
  if (J.st === 'run' && J.early) return J.early === 'out' ? fresh(false) : aim(); if (J.st === 'run') return; if (J.st === 'won' || J.st === 'out') return fresh(J.st === 'won'); if (J.st === 'lost') return aim();
  if (!J.way) return Game.no('First choose which way the current goes');
  const m = J.m, r = J.r = R.judge(m, ans()), w = r.what; J.ans = ans(); J.st = 'run'; J.t = 0; past.clear(); J.stop = w === 'way' || w === 'jam'; J.long = J.stop ? 2.7 : T2 + LONG + 0.15; lock(true); $('ggo').disabled = $('gnew').disabled = true; Game.say('Here comes the first push...'); if (SAFE) Sfx.ready(T1);
}
const WHY = {
  way: () => 'Wrong way! The cone pulled in, not out', quiet: (r, m) => `Too quiet! The coil only pushes with ${f3(r.F)} N`, loud: r => `Too loud! The coil pushes with ${f3(r.F)} N`,
  jam: r => `Too many turns! The coil is stuck in the gap`, hot: () => 'Too much current! The wire starts to smoke', over: () => 'The wire on the reel runs out before that many turns', left: () => 'There is still wire left on the reel',
};
/* the picture shows that the try is lost: the cone has gone the wrong way or is stuck, the wire smokes, or Mr. Li has heard it. The button comes back at once, and the song goes on behind it (Johnson, Dec 28). It counts here, and not again at the end */
const lost = () => J.t > ({ way: T1 + 0.55, jam: T1 + 0.7, hot: T2 + 0.9 }[J.r.what] || T2 + (J.hear || 1) + 0.35);
function end(early) {
  if (!early && J.early) { J.st = J.early; J.early = ''; return; }
  const m = J.m, r = J.r; if (!r.won) J.bad++; const again = m.k === 'way', st = r.won ? 'won' : J.bad >= 3 || again ? 'out' : 'lost'; if (early) J.early = st; else J.st = st; Game.done(r.won); Game.say(r.won ? m.k === 'way' ? 'The cone pushes out, and the song starts!' : `Just right! The coil pushes with ${f3(r.F)} N` : WHY[r.what](r, m), r.won ? 'win' : 'miss'); if (st === 'out' && !again) window.Over && Over.end({ won: false, after: Ends.after('ears', 9) });
  lock(st !== 'lost'); $('ggo').disabled = $('gnew').disabled = false; $('ggo').textContent = r.won ? 'Next speaker' : st === 'out' ? again ? 'New magnet' : 'New numbers' : 'Try again';
  if (r.won) work(m); else $('gout').innerHTML = `<p class="note">${st === 'out' ? again ? 'The next magnet may be the other way around.' : 'That was the third try, so the next speaker brings new numbers.' : J.bad === 1 ? 'Two more tries with these numbers.' : 'One more try with these numbers.'}</p>`;
}
/* after a win only: his method with this round's numbers */
function work(m) {
  const N = m.k === 'amps' ? m.N : J.ans.N, I = m.k === 'turns' ? m.I : J.ans.I, d = J.way > 0 ? '[in]' : '[out]', b = m.pole > 0 ? 'away from the centre' : 'toward the centre', rule = `RHR #3 at the top: fingers ${m.pole > 0 ? 'up' : 'down'} (${V('B')}), thumb ${d} (${V('I')}), so the palm pushes right, out of the speaker. At the bottom, ${V('B')} and ${V('I')} are both reversed, so the push is the same.`;
  const t = m.k === 'way' ? [[`${V('B')} in the gap`, b, 1], ['Current at the top', d]] : [['Wire in the field L', f3(R.wire(N, m.r)) + ' m'], ['Turns N', N], ['Current I', num(I) + ' A'], [`Push ${F_}`, f3(J.r.F) + ' N']];
  const say = { way: '', amps: 'L = N(2πr). F<sub>M</sub> = ILB, so I = F<sub>M</sub> / (LB).', turns: 'F<sub>M</sub> = ILB, so L = F<sub>M</sub> / (IB). N = L / (2πr).', reel: 'N = L / (2πr). F<sub>M</sub> = ILB, so I = F<sub>M</sub> / (LB). All of the wire is in the field.', limit: `F<sub>M</sub> = ma = ${f3(m.F)} N. F<sub>M</sub> = ILB, with L = N(2πr). More turns need less current.` }[m.k];
  $('gout').innerHTML = '<div class="tiles">' + t.map(([a, v, w]) => `<div class="tile${w ? ' wide' : ''}"><span>${a}</span><b>${v}</b></div>`).join('') + '</div>' + (say ? `<p class="formula">${window.keepEq ? keepEq(say) : say}</p>` : '') + `<p class="note">${rule}</p>`;
}
$('ggo').onclick = go; $('gnew').onclick = () => { if (J.st !== 'run' || J.early) fresh(J.st === 'won'); };
for (const i of ['gi', 'gn']) $(i).addEventListener('input', () => { if (J.st === 'lost' || J.early === 'lost') { aim(); $('gout').textContent = ''; } });

/* the current over a run, from -1 to 1: a first push that is held for a moment, then the song */
function signal(t) { if (t < T1) return 0; if (t < T2) return Math.min(1, (t - T1) / 0.22); const u = t - T2; if (J.stop) return Math.max(0, 1 - u / 0.4); if (u > LONG) return 0; return Math.cos(TAU * J.f * u) * Math.min(1, (LONG - u) / 0.3); }
const SAY = { won: { way: 'Finally, some music!', amps: 'My song! Nobody look.', turns: 'Turn it up! No, wait. It’s perfect.', reel: 'Best paper plate I ever heard.', limit: 'This is why I bought the shoes.' }, quiet: 'Is it on?', loud: 'WHAT? I CAN’T HEAR YOU!', way: 'Did it just inhale?', jam: 'That’s a lot of turns.', hot: 'Is somebody making toast?', over: 'We need a longer wire.', left: 'What’s this extra wire for?' };
const cutUp = (x, t, w, s) => { const rows = ['']; for (const q of t.split(' ')) { const u = rows[rows.length - 1], v = u ? u + ' ' + q : q; if (u && width(x, v, s, 700) > w) rows.push(q); else rows[rows.length - 1] = v; } return rows; };
const wrap = (x, t, w, s) => { const n = cutUp(x, t, w, s).length; let q = width(x, t, s, 700) / n; while (q < w && cutUp(x, t, q, s).length > n) q += 3; return cutUp(x, t, Math.min(q, w), s); };
const STUFF = ['mug', 'cactus', 'cup', 'globe', 'books'];
function draw(dt, now) {
  const { x, W, H } = simFit($('view'), 0.6, 1.2, 600), m = J.m, nar = W < 599, st = J.st, r = J.r; x$ = x;
  $('gio').textContent = num($('gi').value) + ' A'; $('gno').textContent = Math.round(+$('gn').value) + ' turns';
  if (st === 'run') { const was = J.t; J.t += dt; if (SAFE) { Sfx.soon('kick', 'kick', T1 - J.t, { gain: r.what === 'jam' ? 0.3 : clamp(r.u, 0.15, 1) }); if (!J.stop) { const wrong = r.what === 'loud', u = r.what === 'won' ? 1 : clamp(r.u * r.u, 0.05, 0.6); Sfx.soon('song', wrong ? 'blown' : 'tune' + m.k, T2 - J.t, { gain: wrong ? 1 : u }); if (r.what === 'hot') Sfx.soon('fizz', 'fizz', T2 + 0.7 - J.t, {}); } } if (was < T2 && J.t >= T2 && !J.stop) Game.say(r.what === 'won' ? 'Now the current keeps reversing' : 'Now the current keeps reversing...'); if (J.t >= J.long) end(); else if (!r.won && !J.early && lost()) end(true); }
  const hd = nar ? 42 : 40, rows = GIVEN(m), gs = (nar ? 24 : 27) * rows.length + 5, T = hd + gs, G = plan(W, H, T, nar, 1), t = J.t;
  const s = st === 'run' ? signal(t) : 0, cur = s * J.way, strong = r ? clamp(r.what === 'way' || r.what === 'jam' ? 1 : r.u, 0.12, 2.2) : 1, reach = r && r.what === 'jam' ? 0 : r ? 8 * (strong < 1 ? strong : 1 + 0.6 * Math.min(1, strong - 1)) : 0, d = r ? s * r.out * reach : 0; past.add(st === 'run' ? t : (J.after = (J.after || 0) + dt, J.long + J.after), d); if (st === 'run') J.after = 0; J.go += dt * cur * 0.9 * (J.kind === 'e' ? -1 : 1);
  /* the third miss: the cone's cap pops out on a spring (endings.js) */
  const endU = Ends.time('ears', st === 'out' && J.bad >= 3, dt), popped = endU >= Ends.ears.POP;
  /* the room */
  A.room(x, W, H, T, G.floor, nar ? 0 : W - 60 * G.z, 100 * G.z);
  const lam = clamp((G.man - G.end) * 0.55, 54, 104), speed = lam * J.f, hear = Math.min(1.25, (G.man - 0.2 * G.k - G.end) / speed), tn = st === 'run' ? t : J.long + (J.after || 0), px = 0.066 * lam / 8; J.hear = hear;
  /* the shelf, and what falls off it: at the back of the room, so the air passes in front of it all */
  const n = W < 380 ? 0 : nar ? 4 : 5, kk = nar ? 0.92 : 1.1 * G.z, sw = n * (nar ? 33 : 44 * G.z) + 8, sa = nar ? W - sw - 5 : clamp(G.man + 0.1 * G.k, 0, W - sw - 14), sy = T + 43 * kk + 3, rock = r && r.what === 'loud' && st === 'run' ? clamp((t - T2 - hear) / 0.4, 0, 1) : 0;
  const DROP = nar ? { 0: [0.5, -24] } : { 1: [0.4, 38 * G.z], 2: [1.35, 34 * G.z] };
  if (n) A.shelf(x, sa, sy, sw, kk); const low = [];
  for (let i = 0; i < n; i++) { const a0 = sa + 4 + (i + 0.5) * (sw - 8) / n, shake = rock && !reduce ? 1.8 * Math.sin(now * 46 + i * 2) : 0, f = DROP[i], q = r && r.what === 'loud' && f && st !== 'aim' ? (st === 'run' ? t : 99) - T2 - hear - f[0] : -1; if (q <= 0) { A.thing(x, STUFF[i], a0 + shake, sy, kk, shake * 0.05); continue; }
    /* it slides off the front edge, falls beside him and stays where it lands */ const g = 5 * G.k, drop = G.floor + (i ? 9 : -2) - sy, tf = Math.sqrt(2 * drop / g), v = Math.min(q, tf), u = v / tf, b = q > tf ? Math.sin(Math.min(1, (q - tf) / 0.3) * Math.PI) * 9 : 0; low.push([STUFF[i], a0 + f[1] * u, sy + g * v * v / 2 - b, kk, { 0: 1.35, 1: -0.25, 2: 0.4, 3: 0.2 }[i] * u]); }
  low.forEach(q => A.thing(x, ...q)); if (st === 'aim') airOf(G, () => 0, 1); else airOf(G, a => past.at(tn - a / speed) * px * 1.0);
  /* the amplifier: what is set, and the meter */
  const b = ampBox(x, G), a = ans(), big = nar ? 13 : 15.5, mw = Math.min(nar ? 104 : 124 * G.z, b.w - width(x, m.k === 'way' ? 'Mr. Li’s mix' : 'I = 0.000 A', big, 700) - 10); meter(x, b.l + b.w - mw, b.t - 2, mw, b.h + 5, dt, s, G); const I = m.k === 'turns' ? m.I : a.I, N = m.k === 'amps' ? m.N : a.N;
  if (m.k === 'way') { txt(x, 'Song 1:', b.l + 2, b.t + b.h * 0.27, { s: big, w: 600, c: '#c9d6ea' }); txt(x, 'Mr. Li’s mix', b.l + 2, b.t + b.h * 0.78, { s: big, w: 700, c: '#fff' }); } else { txt(x, 'I = ' + num(I) + ' A', b.l + 2, b.t + b.h * 0.27, { s: big, w: 700, c: m.k === 'turns' ? '#d5e2f5' : '#ffe04a' }); txt(x, 'N = ' + N, b.l + 2, b.t + b.h * 0.78, { s: big, w: 700, c: m.k === 'amps' ? '#d5e2f5' : '#ffe04a' }); }
  /* the speaker. Before the run, the marks show the way that was chosen */
  const set = st === 'run' ? cur : J.way * (st === 'aim' ? 0.75 : 0.35), [top, bottom] = J.way ? marks(J.kind, st === 'run' ? cur : J.way) : [[['I', '', 1], [' ?']], [['I', '', 1], [' ?']]], ff = r && st === 'run' ? s * r.out * 23 * Math.min(1.55, strong) : 0;
  if (r && r.what === 'hot') J.smoke = st === 'run' ? clamp((t - T2 - 0.4) / 1.2, 0, 1) : 1;
  A.speaker(x, G.ox, G.axis, G.s, { look: A.LOOK[m.k], style: m.k, pole: m.pole, cur: st === 'aim' && !J.way ? 0 : set, kind: J.kind, turns: m.k === 'way' ? 6 : N / 16, nocap: popped, d: d + Ends.ears.shake(endU), push: ff + (r && r.what === 'jam' && st === 'run' ? 1.4 * Math.sin(now * 50) * s : 0), phase: J.go, top, bottom, names: 1, ws: G.ws, hot: J.smoke, t: now });
  /* Mr. Li */
  const w = r ? r.what : '', heard = st === 'run' ? clamp((t - T2 - hear) / 0.3, 0, 1) : 1, bt = TAU * J.f / 2 * (t - T2); let pose = POSE.idle(reduce ? 0 : now);
  if (st !== 'aim' && r) { if (w === 'way' || w === 'jam') { const q = st === 'run' ? clamp((t - T1 - 0.1) / 0.3, 0, 1) * clamp((2.4 - t) / 0.4, 0, 1) : 0; pose = w === 'way' && q > 0.1 ? POSE.sucked(now, q) : POSE.puzzled(); } else if (heard > 0) pose = w === 'won' ? st === 'run' ? POSE.dance(reduce ? 0 : bt) : { ...POSE.dance(reduce ? 1.2 : now * 4.2), mood: 'glee' } : w === 'loud' ? POSE.loud(st === 'run' ? t : 0, st === 'run' ? heard : 0.5) : w === 'quiet' ? POSE.quiet() : POSE.puzzled(); }
  if (endU > 0.3) { const g = Ends.ears.wind(endU); pose = { ...POSE.idle(0), mood: endU > Ends.ears.RUDE ? 'huh' : 'wow', L: deg(24, 8), R: deg(24, 8), tilt: 0.1 * g, sway: 0.02 * g, wind: 1.1 * g }; }
  /* the spring runs along the axis, in front of the far side of the cone and behind Mr. Li */
  if (popped) { const q = 21 * G.s, nose = G.man - 0.17 * G.k; Ends.ears.jack(x, endU, G.ox + 104 * G.s, nose - 1.75 * q, G.axis, q, G.s, nose, A.LOOK[m.k].cone); }
  const pp = J.pose = glide(pose, dt); A.man(x, G.man, G.floor + 3, G.k, { ...pp, t: reduce ? 0 : st === 'run' ? now : now * 0.12 });
  if (w === 'won' && heard > 0 && st === 'run' && !reduce) for (let i = 0; i < 3; i++) { const u = (now * 0.42 + i / 3) % 1; x.globalAlpha = Math.min(1, 4 * u, 3 * (1 - u)); A.note(x, G.man + (i % 2 ? 1 : -1) * (0.5 * G.k + 6 * Math.sin(now * 3 + i)) * (nar ? 0.86 : 1), G.floor - (0.75 + 0.8 * u) * G.k, nar ? 0.8 : 1, ['#ffe04a', '#8fd0ff', '#ff9fb0'][i], i === 1); x.globalAlpha = 1; }
  if (st !== 'aim' && st !== 'run' && w && !(popped && endU < Ends.ears.RUDE)) { const q = w === 'won' ? SAY.won[m.k] : popped ? 'Rude.' : SAY[w], z = nar ? 12.5 : 14.5, rs = wrap(x, q, nar ? 132 : 210, z), h = rs.length * (z + 4) + 12, y = nar ? Math.max(sy + 15, G.floor - 1.8 * G.k - h) : G.floor - 1.35 * G.k - h * 0.5; if (nar) A.bubble(x, rs, W - 160, y, G.man + pp.sway * G.k - 4, Math.max(y + h + 5, G.floor - 1.74 * G.k), z, W); else { const l = G.man + (w === 'won' ? 0.62 : w === 'loud' ? 0.78 : 0.55) * G.k; A.bubble(x, rs, l, sy + 26 + 18 * G.z, G.man + 0.2 * G.k, G.floor - 1.52 * G.k, z, W); } }
  /* the choice stands between the speaker and Mr. Li, under the shelf on a phone */
if (st === 'aim') { const cw = $('view').offsetWidth || W, z = W / cw, sm = cw < 599, room = nar ? 999 : (G.man - 0.34 * G.k - G.end) / z, tiny = cw < 380 || room < 172, w = (tiny ? 66 : sm ? 74 : 98) * z, a = nar ? n ? clamp(sa + sw / 2, G.end + 6 + w, W - 6 - w) : (G.end + W) / 2 : (G.end + G.man - 0.34 * G.k) / 2, b = nar ? Math.min(n ? sy + 65 : T + 54, G.floor - 1.8 * G.k - 24) : Math.max(sy + 36 * z, G.axis - 60 * G.s); A.words(x, [['Current at the top']], a, b - (sm ? 38 : 41) * z, { a: 'center', s: (sm ? 13 : 15.5) * z, c: '#fff' }); $('gway').classList.toggle('gw-t', tiny); choose([[a - 3, b, -1], [a + 3, b, 1]], sm); } else choose(null);
  /* the numbers of this round, under the task */
  x.fillStyle = '#15233f'; x.fillRect(0, hd, W, gs); rows.forEach((row, i) => { const z = nar ? 13 : 15.5, ws = row.map(q => A.words(x, q, 0, 0, { s: z, dry: 1 })), sum = ws.reduce((p, q) => p + q), gap = Math.min(nar ? 24 : 48, (W - 14 - sum) / Math.max(1, row.length - 1)); let a = (W - sum - gap * (row.length - 1)) / 2; row.forEach((q, j) => { A.words(x, q, a, hd + 2.5 + (i + 0.5) * (gs - 5) / rows.length + 1, { s: z, c: q[0][0] === 'F' || i ? '#ffe04a' : '#d5e2f5' }); a += ws[j] + gap; }); });
  Game.banner(x, W, nar, hd);
}
/* a needle that shows the push at the loudest moment, next to the push this song needs */
function meter(x, l, t, w, h, dt, s, G) {
  const r = J.r, want = r && r.what !== 'way' && r.what !== 'jam' ? J.st === 'run' ? J.t > T1 ? r.u * (J.t < T2 ? Math.max(0, s) : 1) : 0 : r.u : 0; J.needle += (want - J.needle) * (1 - Math.exp(-(dt || 0) * 7));
  A.box(x, l, t, w, h, 6, '#f6efdc', INK, 1.6); const cx = l + w / 2, cy = t + h - 5, q = Math.min(h - 13, w * 0.42), ang = u => Math.PI + clamp(u, 0, 2) / 2 * Math.PI, arc = (a, b, c) => { x.strokeStyle = c; x.lineWidth = 6; x.lineCap = 'butt'; x.beginPath(); x.arc(cx, cy, q, ang(a), ang(b)); x.stroke(); };
  arc(0, 0.95, '#7fb0e6'); arc(1.05, 2, '#ee7a72'); arc(0.95, 1.05, '#1f9d57'); x.fillStyle = INK; x.beginPath(); x.moveTo(cx - 4.5, t + 2.5); x.lineTo(cx + 4.5, t + 2.5); x.lineTo(cx, t + 8.5); x.fill();
  const z = G.nar ? 12 : 13; if (w > 99) { txt(x, 'soft', l + 5, t + 10, { s: z, w: 700, c: '#35548a' }); txt(x, 'loud', l + w - 5, t + 10, { a: 'right', s: z, w: 700, c: '#a32f2f' }); }
  const g = ang(J.needle) + (J.needle > 1.98 && J.st === 'run' ? 0.04 * Math.sin(J.t * 60) : 0); x.strokeStyle = INK; x.lineWidth = 2.4; x.lineCap = 'round'; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + (q + 1) * Math.cos(g), cy + (q + 1) * Math.sin(g)); x.stroke(); A.dot(x, cx, cy, 3.6, INK);
}
Game.setup({ canvas: 'view', aria: 'A loudspeaker cut open from the side, on an amplifier with a meter. Its cone faces Mr. Li, who stands beside a shelf.', draw, leave() { choose(null); if (J.st === 'run') J.early === 'out' ? fresh(false) : aim(); } });
/* which way the current goes, chosen on the picture: a cross for into the page, a dot for out of it, like the wires of the coil */
$('view').closest('.stage').append($('gway')); $('gdir').remove(); { const e = document.createElement('style'), wire = m => `<svg viewBox="0 0 34 34" aria-hidden="true"><circle cx="17" cy="17" r="13" fill="#e2394d" stroke="#0f1520" stroke-width="2.500"/>${m}</svg>`; e.textContent = '#gway.op button{width:98px;padding:3px 8px}#gway.op-s button{width:74px;padding:3px 4px}#gway.gw-t button{width:66px}#gway.gw-t button b{margin:auto}#gway.gw-t button>svg{display:none}'; document.head.append(e); choose = OnPic('gway', 'view', { 1: wire('<path d="M12 12L22 22M22 12L12 22" stroke="#fff" stroke-width="3.500" stroke-linecap="round"/>'), [-1]: wire('<circle cx="17" cy="17" r="4.500" fill="#fff"/>') }); }
fresh(true);
loop((dt, t) => { if (Game.on) Game.draw(t * 1000); else drawSim(dt, t); });
window.SpeakerGame = { J, S, R, ans, fresh, aim, go, pick };
}
