/* Mr. Li from the side, facing right, standing or walking, in the flat style of the games with a dark outline. The same drawing as in Find the Goose (sph3u/sound-waves.html).
   Load after kit.js and game.js.
   Walker.man(x, px, py, k, q)   he stands on (px, py), k pixels to a metre of him. q: { walk: metres walked, in his own size, or null, hand: where his near hand is when it holds something, in metres from his feet, mood, lean, nod, top: the colour of his sweater }
                                 A foot on the ground stays put when walk grows as fast as he moves. It returns where his near hand is, in pixels
   Walker.head(x, a, b, r, turn, mood)   his head alone. mood: 'wow', 'glee', 'ouch', 'hush' or nothing
   Walker.about(x, px, py, k, o) he turns round toward us, a solid body all the way. Walker.aboutAt(t, A, B, d, D) gives its o
   Walker.limb, form, pen, box, joint, dark, soft   the pens it is drawn with */
const Walker = (() => {
  const { TAU, D, clamp, mix } = Kit;
  const INK = '#14202e', dark = (c, q = 0.78) => '#' + [1, 3, 5].map(i => Math.round(parseInt(c.slice(i, i + 2), 16) * q).toString(16).padStart(2, '0')).join(''), soft = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
  const joint = (a, b, p, q, z) => { const dx = b[0] - a[0], dy = b[1] - a[1], r = clamp(Math.hypot(dx, dy), Math.abs(p - q) + 1e-3, p + q - 1e-4), t = Math.atan2(dy, dx) + z * Math.acos(clamp((p * p + r * r - q * q) / (2 * p * r), -1, 1)); return [a[0] + p * Math.cos(t), a[1] + p * Math.sin(t)]; };
  /* an outlined limb through points p with a width at each. e: the outline */
  function limb(x, p, w, col, e) {
    const go = g => { x.beginPath(); p.forEach(([a, b], i) => { x.moveTo(a + w[i] / 2 + g, b); x.arc(a, b, w[i] / 2 + g, 0, TAU); if (i < p.length - 1) { const [c, d] = p[i + 1], l = Math.hypot(c - a, d - b) || 1, u = -(d - b) / l, v = (c - a) / l, r = w[i] / 2 + g, s = w[i + 1] / 2 + g; x.moveTo(a + u * r, b + v * r); x.lineTo(a - u * r, b - v * r); x.lineTo(c - u * s, d - v * s); x.lineTo(c + u * s, d + v * s); x.closePath(); } }); x.fill('nonzero'); };
    if (e) { x.fillStyle = INK; go(e); } x.fillStyle = col; go(0);
  }
  /* a closed shape through points (four numbers: a curve), with an outline e wide */
  const trace = (x, q) => { x.beginPath(); q.forEach((p, i) => i ? p.length === 4 ? x.quadraticCurveTo(...p) : x.lineTo(...p) : x.moveTo(...p)); };
  function form(x, q, col, e, edge = INK) { trace(x, q); x.closePath(); x.lineJoin = 'round'; if (col) { x.fillStyle = col; x.fill(); } if (e) { x.strokeStyle = edge; x.lineWidth = e; x.stroke(); } }
  const pen = (x, q, col, w) => { trace(x, q); x.strokeStyle = col; x.lineWidth = w; x.lineCap = x.lineJoin = 'round'; x.stroke(); };
  const box = (x, l, t, w, h, col, e, edge) => form(x, [[l, t], [l + w, t], [l + w, t + h], [l, t + h]], col, e, edge);
  
  /* ---- Mr. Li from the side, facing right. His head is 10 units in radius */
  const FACE = 'M-6.2 6.2Q-9.8 2 -9 -3Q-7 -10 1 -10Q7.7 -9.8 8.5 -4.2Q8.8 -2.4 8.4 -1Q9.3 .6 10.5 2Q11.3 3.3 9.9 3.75Q9.1 3.85 8.95 4.25Q8.85 4.75 9.45 5.1Q9.95 5.55 9.05 6.05Q9.8 6.55 9.2 7.2Q8.5 7.65 8.8 8.3Q8.95 10 6.4 10.4Q3.2 10.85 0 9.65Q-3.8 8.2 -6.2 6.2Z';
  const LOCKS = 'M-6.6 5Q-11.2 2 -11.2 -4Q-11.4 -11 -5 -12.8Q1 -15.2 6.8 -12.4Q11 -10 9.6 -5.4L8 -3.8L6.8 -6.2L5 -3.6L3.4 -6L1.4 -3.4L.1 -1.6L-.4 1L-1.9 .6L-2.4 -1.6L-4.7 -1L-4.4 3.6Q-6 3.8 -6.6 5Z';
  const SKIN = '#f0bd93', COAT = '#4a5568', JEANS = '#3f62a0', HEAD = 0.13;
  function head(x, a, b, r, turn, mood, snow) {
    const e = clamp(r * 0.13, 1.1, 2.4) * 10 / r, z = Math.max(1, 6 / r); x.save(); x.translate(a, b); x.rotate(turn); x.scale(r / 10, r / 10); x.lineJoin = x.lineCap = 'round';
    const E = list => { for (const [d, fill, edge, w = 1] of list) { const p = Game.path(d); if (fill) { x.fillStyle = fill; x.fill(p); } if (edge) { x.strokeStyle = edge; x.lineWidth = w; x.stroke(p); } } };
    E([[FACE, SKIN, INK, e], ['M-4.8 7.4Q0 10.2 4.4 9.6Q8.4 9.4 8.6 6.6Q4 8.4 -1 5.6Z', dark(SKIN, 0.9)], [LOCKS, '#1b1d26', INK, e], ['M-8 -5Q-6 -10 -1 -11M-4 -5Q-1 -9.4 4 -10.4M1.6 -6.4Q4 -8.8 7 -9.2', 0, '#5d6980', 1.1], ['M-4.6 1.6Q-4.6 -.8 -2.8 -.6Q-1.2 0 -1.8 2.4Q-2.4 4.4 -3.6 4Q-4.6 3.4 -4.6 1.6Z', SKIN, INK, e * 0.7], ['M-3.6 2.9Q-2.6 2.6 -2.9 .6M8.5 2.5Q7.9 3 8.5 3.7M8.7 7.6Q8.3 7.7 7.9 7.4', 0, 'rgba(120,66,34,.75)', 0.6]]);
    const brow = q => E([[q, 0, '#1b1d26', 1.7 * z]]);
    if (mood === 'wow') { E([['M4.5 0A1.85 2.4 0 1 0 8.2 0A1.85 2.4 0 1 0 4.5 0Z', '#fff', INK, 0.9], ['M5.9 .2A.95 1 0 1 0 7.8 .2A.95 1 0 1 0 5.9 .2Z', INK]]); brow('M3.4 -5.2Q5.6 -6.8 7.8 -5.4'); }
    else if (mood === 'glee') { E([['M5 .8Q6.4 -1.8 7.8 .8', 0, INK, 1.4 * z]]); brow('M3.6 -4.2Q5.6 -6 7.8 -4.6'); }
    else if (mood === 'ouch') { E([['M5 -1.4L7.4 .2L5.2 1.6', 0, INK, 1.4 * z]]); brow('M3.6 -4.6L7.8 -3.2'); }
    else if (mood === 'hush') { E([['M5 .2Q6.4 1.4 7.8 .2', 0, INK, 1.4 * z]]); brow('M3.6 -4Q5.6 -5.2 7.8 -4'); }
    else { E([['M5.55 0A1 1.4 0 1 0 7.55 0A1 1.4 0 1 0 5.55 0Z', INK]]); brow('M3.8 -3.8Q5.8 -5 7.8 -4'); }
    E([['M-3 -.2L4.3 -.7', 0, INK, 1.5 * z], ['M4.3 -2.9L8.4 -2.9L8.4 2.5L4.3 2.5Z', 'rgba(255,255,255,.3)', INK, 1.6 * z], ['M8.5 -.4L9.3 .4', 0, INK, 1.4 * z]]);
    E(mood === 'wow' ? [['M5.5 6.6Q5.6 4.9 7.4 5Q9.2 5.2 9.1 7Q8.8 8.8 7.2 8.7Q5.6 8.5 5.5 6.6Z', '#5b1d22', INK, 0.8]] : mood === 'glee' ? [['M3.6 4.5Q6.4 5.5 9 5.6Q8 9.6 5.4 8.3Q3.9 7.2 3.6 4.5Z', '#5b1d22', INK, 1], ['M4.2 5Q6.6 5.8 8.7 5.9L8.3 7Q6 6.9 4.5 6.1Z', '#fff']] : mood === 'ouch' ? [['M5 7.2Q5.9 5.4 6.8 6.8Q7.7 8 9 6.1', 0, INK, 1.3 * z]] : mood === 'hush' ? [['M6 6.2L9 6', 0, INK, 1.3 * z]] : [['M4.4 5.4Q6.4 7.6 9 6', 0, INK, 1.3 * z]]);
    if (snow) E([['M-10.6 -7.6Q-12.4 -11 -8.6 -12.6Q-8 -17 -3 -16.4Q.6 -19.4 4.4 -16.4Q9.6 -16.4 9.6 -12.4Q12.6 -10.6 10 -7.6Q6 -9.6 2 -8.4Q-4 -10 -10.6 -7.6Z', '#fff', INK, e]]);
    x.restore();
  }
  /* a brown shoe: the sole at y = 0, the ankle above x = 0, toes to the right, in metres */
  const SHOE = [['M-.088 -.03L-.088 -.002L-.024 -.002L-.02 -.02L.19 -.014L.19 -.03Z', '#2a2230', 1], ['M-.07 -.13Q-.1 -.07 -.088 -.028L.186 -.026Q.2 -.062 .14 -.074Q.07 -.084 .054 -.134Z', '#8a4f28', 1], ['M.05 -.11L.082 -.092M.066 -.092L.1 -.076', 0, 0, '#f2dcc0', 0.009], ['M.13 -.062Q.156 -.06 .17 -.048', 0, 0, '#c07c48', 0.009]];
  /* a white sock shows between the shoe and the trouser leg, which ends in a straight hem d before the ankle */ 
  const cuffed = (x, kn, an, d, w, edge, e, draw) => { const l = Math.hypot(an[0] - kn[0], an[1] - kn[1]) || 1, u = (an[0] - kn[0]) / l, v = (an[1] - kn[1]) / l, P = (s, t) => [an[0] - u * s - v * t, an[1] - v * s + u * t], b = w * 0.8 + e; x.save(); x.beginPath(); x.rect(-1e4, -1e4, 2e4, 2e4); [P(d, -b), P(d, b), P(-3 * w, b), P(-3 * w, -b)].forEach((q, i) => x[i ? 'lineTo' : 'moveTo'](...q)); x.closePath(); x.clip('evenodd'); draw(); x.restore(); x.strokeStyle = edge; x.lineWidth = e; x.lineCap = 'butt'; x.beginPath(); x.moveTo(...P(d - e / 2, -w / 2 - e)); x.lineTo(...P(d - e / 2, w / 2 + e)); x.stroke(); x.lineCap = 'round'; };
  function foot(x, e, shade) { x.lineJoin = x.lineCap = 'round'; for (const [d, fill, edge, col, w] of SHOE) { const p = Game.path(d); if (fill) { x.fillStyle = shade ? dark(fill, 0.8) : fill; x.fill(p); } if (edge || col) { x.strokeStyle = col || INK; x.lineWidth = w || e; x.stroke(p); } } }
  const HANDS = 0.2, ARM = [0.27, 0.245], LEG = [0.42, 0.41], HIP = 0.849, STEP = 0.62; /* STEP: how far he gets with one step */
  /* a foot stays put on the ground for half of each cycle, and swings forward for the other half */
  const stride = a => { a -= Math.floor(a); if (a < 0.5) return [STEP * (0.5 - 2 * a), 0, 0]; const u = (a - 0.5) * 2; return [STEP * (-0.5 + soft(u)), 0.07 * Math.sin(Math.PI * u), 0.42 * Math.sin(Math.PI * u) * (1 - u) * 2 - 0.18 * u * (1 - u) * 4 * u]; };
  /* q: { walk: metres walked (in his own size) or null, clap: 0 apart to 1 together or null, hold: { g: where his far hand is on the pole, a: which way the pole points } or null, hand: where the near hand is when it holds something else, mood, lean, snow }
     returns where his near hand is, in pixels */
  function man(x, px, py, k, q) {
    const TOP = q.top || COAT;
    const e = clamp(k * 0.02, 1.1, 2.4), lean = (q.lean || 0) * D, go = q.walk !== null && q.walk !== undefined, ph = go ? q.walk / STEP / 2 : 0, fr = go ? ph * 2 - Math.floor(ph * 2) : 0, hip = [0, (go ? HIP + 0.056 * (1 - (2 * fr - 1) ** 2) : 0.907) - (q.dip || 0)] /* he rises over a nearly straight leg in the middle of each step */, up = [Math.sin(lean), Math.cos(lean)], fw = [up[1], -up[0]];
    const P = p => [px + p[0] * k, py - p[1] * k], in2 = (a, b) => [hip[0] + up[0] * a + fw[0] * b, hip[1] + up[1] * a + fw[1] * b], at = (a, b) => P(in2(a, b)), T = 0.5, sh = in2(T - 0.03, 0.005);
    const step = stride;
    const leg = f => { const s = go ? step(ph + (f ? 0.5 : 0)) : [f ? 0.09 : -0.09, 0, 0], c = f ? dark(JEANS, 0.74) : JEANS, an = [s[0], s[1] + 0.09], kn = joint(hip, an, ...LEG, 1), [a, b] = P([s[0], s[1]]); limb(x, [P([mix(an[0], kn[0], 0.4), mix(an[1], kn[1], 0.4)]), P(an)], [0.084 * k, 0.084 * k], f ? '#d5dce6' : '#fbfcfe', e); x.save(); x.translate(a, b); x.scale(k, k); x.rotate(s[2]); foot(x, e / k, f); x.restore(); const cu = [mix(an[0], kn[0], 0.1), mix(an[1], kn[1], 0.1)]; cuffed(x, P(kn), P(an), 0.115 * k, 0.114 * k, INK, e, () => limb(x, [hip, kn, cu].map(P), [0.175 * k, 0.138 * k, 0.108 * k], c, e)); if (k > 45) { const K = P(kn); pen(x, [[K[0] - 0.05 * k, K[1] + 0.012 * k], [K[0] - 0.01 * k, K[1] + 0.03 * k, K[0] + 0.03 * k, K[1] + 0.014 * k]], dark(c, 0.74), e * 0.7); } };
    /* a sleeve to the wrist and a rounded hand with a thumb. aim: which way the fingers point; side: the side the thumb is on */
    const arm = (w, f, bend, aim, side, fist) => {
      const s = [sh[0] + (f ? 0.03 : 0), sh[1]], el = joint(s, w, ...ARM, bend), r = Math.hypot(w[0] - s[0], w[1] - s[1]), m = ARM[0] + ARM[1] - 1e-3; if (r > m) w = [s[0] + (w[0] - s[0]) * m / r, s[1] + (w[1] - s[1]) * m / r];
      const c = f ? dark(TOP, 0.8) : TOP, sk = f ? dark(SKIN, 0.86) : SKIN, a = aim === null ? Math.atan2(w[1] - el[1], w[0] - el[0]) : aim, g = [Math.cos(a), Math.sin(a)], n = [-g[1] * side, g[0] * side], J = (u, v) => P([w[0] + g[0] * u + n[0] * v, w[1] + g[1] * u + n[1] * v]);
      const shape = z => { limb(x, [J(0.005, 0), J(0.045, 0), J(fist ? 0.06 : 0.095, 0)], [0.075 * k + z, 0.1 * k + z, (fist ? 0.095 : 0.078) * k + z], z ? INK : sk, 0); limb(x, [J(0.02, 0.03), J(fist ? 0.065 : 0.055, fist ? 0.045 : 0.068)], [0.044 * k + z, 0.038 * k + z], z ? INK : sk, 0); };
      shape(2 * e); shape(0); limb(x, [s, el, w].map(P), [0.125 * k, 0.106 * k, 0.088 * k], c, e); limb(x, [[mix(el[0], w[0], 0.84), mix(el[1], w[1], 0.84)], w].map(P), [0.09 * k, 0.088 * k], dark(c, 0.84), 0); return J(0.05, 0);
    };
    let near, far; /* where the wrists are */
    if (q.clap !== null && q.clap !== undefined) { const o = 1 - q.clap; far = [[0.33 + 0.02 * o, 1.06 - 0.13 * o], -1, 0.35 - 0.35 * o, 1]; near = [[0.33 - 0.03 * o, 1.165 + 0.16 * o], -1, 0.25 + 0.35 * o, -1]; }
    else if (q.hold) { /* both hands round one straight pole: the far hand at hold.g, the near hand further down it */
      const { g, a } = q.hold, grip = p => { const t = Math.atan2(p[1] - sh[1], p[0] - sh[0]); return [[p[0] - 0.05 * Math.cos(t), p[1] - 0.05 * Math.sin(t)], -1, t, 1, 1]; }; far = grip(g); near = grip([g[0] - HANDS * Math.cos(a), g[1] - HANDS * Math.sin(a)]);
    }
    else if (q.hand) { near = [q.hand, q.hand[1] > 1.3 ? -1 : -1, null, 1, 1]; far = [[0.02, 0.86], -1, null, -1]; }
    else { const s = go ? Math.sin(ph * TAU) : 0; near = [[0.03 + 0.2 * s, 0.875 + 0.05 * Math.abs(s)], -1, null, 1]; far = [[0.05 - 0.2 * s, 0.875 + 0.05 * Math.abs(s)], -1, null, 1]; }
    arm(far[0], 1, far[1], far[2], far[3], far[4]); leg(1); leg(0);
    /* neck, sweater and head */
    form(x, [at(T - 0.02, -0.05), at(T + 0.13, -0.036), at(T + 0.13, 0.05), at(T - 0.02, 0.056)], dark(SKIN, 0.88), e);
    const B = [[-0.07, -0.092], [T * 0.4, -0.106], [T - 0.06, -0.118], [T + 0.036, -0.112, T + 0.048, -0.054], [T + 0.052, 0.046], [T + 0.03, 0.098, T - 0.05, 0.108], [T * 0.45, 0.116], [-0.07, 0.098]].map(p => p.length === 4 ? [...at(p[0], p[1]), ...at(p[2], p[3])] : at(...p));
    form(x, B, TOP, 0); form(x, [at(-0.07, -0.092), at(T * 0.4, -0.106), at(T - 0.06, -0.118), at(T + 0.04, -0.07), at(T * 0.75, -0.058), at(T * 0.35, -0.05), at(-0.07, -0.046)], dark(TOP, 0.86), 0); form(x, [at(-0.07, -0.092), at(-0.02, -0.096), at(-0.02, 0.102), at(-0.07, 0.098)], dark(TOP, 0.8), 0); form(x, [at(T + 0.005, -0.066), at(T + 0.082, -0.054), at(T + 0.082, 0.062), at(T + 0.005, 0.07)], dark(TOP, 0.88), e * 0.8); form(x, B, 0, e);
    head(x, ...at(T + 0.2, 0.026), HEAD * k, lean * 0.4 + (q.nod || 0), q.mood, q.snow);
    if (q.pole) q.pole();
    return arm(near[0], 0, near[1], near[2], near[3], near[4]);
  }
  /* ---- Mr. Li as he turns round where he stands. He is a solid body here: each part has a place in front of him, beside him and up, and the turn carries them all round together.
     An angle of 0 faces right, 90 degrees faces us and 180 faces left. Pairs below are the view from the side, then the view from the front, for his head */
  const flat = d => { const o = [], n = d.match(/[MLQZ]|-?[\d.]+/g); let i = 0, c, p = [0, 0]; const get = () => +n[i++]; while (i < n.length) { if (/[MLQZ]/.test(n[i])) c = n[i++]; if (c === 'Z') break; if (c === 'Q') { const a = [get(), get()], b = [get(), get()]; for (let j = 1; j <= 8; j++) { const k = j / 8; o.push([0, 1].map(m => (1 - k) ** 2 * p[m] + 2 * k * (1 - k) * a[m] + k * k * b[m])); } p = b; } else { p = [get(), get()]; o.push(p); } } return o; };
  const reach = (Q, a) => { const c = Math.cos(a), s = Math.sin(a); let m = 0; for (let i = 0; i < Q.length; i++) { const p = Q[i], q = Q[(i + 1) % Q.length], ex = q[0] - p[0], ey = q[1] - p[1], d = c * ey - s * ex; if (Math.abs(d) < 1e-9) continue; const t = (p[0] * ey - p[1] * ex) / d, k = (p[0] * s - p[1] * c) / d; if (t > m && k >= -1e-6 && k <= 1 + 1e-6) m = t; } return m; };
  let ROUND = null;
  const CROWN = [[[-6.6, 5], [-9.7, 1.2]], [[-11.2, 2, -11.2, -4], [-11.3, -2, -10.9, -5.4]], [[-11.4, -11, -5, -12.8], [-10.2, -12.4, -4.2, -13.2]], [[1, -15.2, 6.8, -12.4], [1.2, -15.2, 6.4, -12.4]], [[11, -10, 9.6, -5.4], [11, -10.2, 10.9, -4.6]], [[8.8, -4.6, 8, -3.8], [10.6, -1, 9.7, 1.2]]];
  const FRINGE = [[[8, -3.8], [9, -2.4]], [[6.8, -6.2], [8, -5.2]], [[5, -3.6], [5.6, -3.8]], [[3.4, -6], [3.2, -6.4]], [[1.4, -3.4], [0.6, -4]], [[0.1, -1.6], [-2, -6.3]], [[-0.4, 1], [-4.4, -3.9]], [[-1.9, 0.6], [-6.8, -5.4]], [[-2.4, -1.6], [-8, -4]], [[-4.7, -1], [-9, -2.4]], [[-4.4, 3.6], [-9.3, 0.6]]];
  const SHINE = [[[-8, -5], [-7.6, -7]], [[-6, -10, -1, -11], [-5.6, -10.4, -1.6, -11.4]], [[-4, -5], [-2.6, -7.8]], [[-1, -9.4, 4, -10.4], [-0.4, -10.4, 3.4, -11.4]], [[1.6, -6.4], [3, -7.6]], [[4, -8.8, 7, -9.2], [5.4, -9.6, 8.2, -8.8]]];
  /* th: which way his head points, in radians */
  function headAt(x, a, b, r, th) {
    const c = Math.abs(Math.cos(th)), u = Math.max(0, Math.sin(th)), e = clamp(r * 0.13, 1.1, 2.4) * 10 / r, z = Math.max(1, 6 / r), w = 1 - (1 - u) ** 2, X = (f, l) => f * c - l * u /* f: in front of the middle of his head, l: out to the side that we see at first */;
    if (!ROUND) { const s = flat(FACE), f = flat('M9.3 -3Q9.6 4.8 5.8 8Q3 10.4 0 10.4Q-3 10.4 -5.8 8Q-9.6 4.8 -9.3 -3Q-8.8 -10 0 -10Q8.8 -10 9.3 -3Z'); ROUND = Array.from({ length: 160 }, (_, i) => { const t = i / 160 * TAU; return [Math.cos(t), Math.sin(t), reach(s, t), reach(f, t)]; }); }
    const m = q => q.map(([s, f]) => s.map((v, i) => mix(v, f[i], w))), P = (q, close) => { x.beginPath(); q.forEach((p, i) => i ? p.length === 4 ? x.quadraticCurveTo(...p) : x.lineTo(...p) : x.moveTo(...p)); if (close) x.closePath(); }, fill = q => { x.fillStyle = q; x.fill(); }, edge = (q, n) => { x.strokeStyle = q; x.lineWidth = n; x.stroke(); };
    const face = () => { x.beginPath(); ROUND.forEach(([p, q, s, f], i) => { const g = mix(s, f, w); x[i ? 'lineTo' : 'moveTo'](p * g, q * g); }); x.closePath(); }, ear = (p, al) => { x.save(); x.globalAlpha *= al; x.beginPath(); x.ellipse(p, 1.7, mix(1.5, 1.7, u), 2.5, 0, 0, TAU); fill(SKIN); edge(INK, e * 0.7); x.restore(); };
    x.save(); x.translate(a, b); x.scale(r / 10 * (Math.cos(th) < 0 ? -1 : 1), r / 10); x.lineJoin = x.lineCap = 'round';
    /* the ear on the far side comes out from behind his cheek, and the near one slides back behind it */
    if (u > 0.5) ear(X(-3, -9.7), 1); if (u > 0.8) ear(X(-3, 9.7), 1);
    face(); fill(SKIN); x.save(); x.clip(); P(m([[[-4.8, 7.4], [-6.4, 6.6]], [[0, 10.2, 4.4, 9.6], [-3, 11, 0, 11]], [[8.4, 9.4, 8.6, 6.6], [3, 11, 6.4, 6.6]], [[4, 8.4, -1, 5.6], [0, 11.4, -6.4, 6.6]]]), 1); fill(dark(SKIN, 0.9)); x.restore(); face(); edge(INK, e);
    P([...m(CROWN), ...m(FRINGE)], 1); fill('#1b1d26'); edge(INK, e); { const q = m(SHINE); for (const i of [0, 2, 4]) { P([q[i], q[i + 1]]); edge('#5d6980', 1.1); } }
    if (u <= 0.8) ear(X(-3.2, 9.7 * 0.85), 1);
    /* his face, laid over the front of his head: the far half comes into view as he turns. It never leaves the outline */
    const eye = l => X(6.55, l), out = l => X(4.3, 7.5 * l), inn = l => X(8.4, 1.4 * l);
    x.save(); face(); x.clip();
    for (const l of [1, -1]) if (l > 0 || u > 0.35) { const p = eye(4.35 * l); x.beginPath(); x.ellipse(p, 0, 1, 1.4, 0, 0, TAU); fill(INK); const q = [out(l), inn(l)]; P([[mix(q[0], q[1], 0) - (l > 0 ? 0.4 : 0), -3.9], [(q[0] + q[1]) / 2, -5.1, q[1], -4]]); edge('#1b1d26', 1.5 * z); }
    if (u > 0.2) { x.save(); x.globalAlpha *= clamp((u - 0.2) * 3, 0, 1); P([[X(9, 0) + 0.2, 1.6], [X(10.4, 0) + 1.2 * c + 0.5, 3.6, X(9, 0) - 0.7, 3.7]]); edge('rgba(120,66,34,.8)', 0.9 * z); x.restore(); }
    P([[X(4.4, 3.2), 5.5], [X(6.4, 0.2), 7.8, X(9.4, -3.2), mix(6, 5.5, u)]]); edge(INK, 1.3 * z); x.restore();
    for (const l of [-1, 1]) { const p = out(l), q = inn(l); if (l < 0 && p - q < 1.8) continue; P([[p, -2.9], [q, -2.9], [q, 2.5], [p, 2.5]], 1); fill('rgba(255,255,255,.3)'); edge(INK, 1.6 * z); }
    P([[X(-3, 9), -0.2], [out(1), -0.7]]); edge(INK, 1.5 * z); P([[inn(1), -0.6], [Math.max(inn(-1), inn(1) + 0.8 * c), -0.6]]); edge(INK, 1.4 * z); if (u > 0.75) { P([[out(-1), -0.7], [X(-3, -9), -0.2]]); edge(INK, 1.4 * z); }
    x.restore();
  }
  /* q: { th: { head, top, hip, feet: [his right, his left] }, in radians, feet: where each foot is, [right along the hallway, toward us, up, how far its heel is up], hips: their height, swing: his arms } */
  function turned(x, px, py, k, q) {
    const e = clamp(k * 0.02, 1.1, 2.4), T = 0.5, h0 = q.hips, P = p => [px + p[0] * k, py - p[1] * k + p[2] * 0.14 * k * Math.sin(clamp(q.th.hip, 0, Math.PI))];
    /* f ahead of him, l to his right, y up, seen with his body at the angle a. Gives [across, up, toward us] */
    const at = (f, l, y, a) => [f * Math.cos(a) - l * Math.sin(a), y, f * Math.sin(a) + l * Math.cos(a)];
    /* the edges of a round body: a ahead, b behind and w to each side of its middle */
    const span = (a, b, w, th) => { const c = Math.cos(th), s = Math.sin(th) * w, z = v => Math.hypot(v * c, s); return c >= 0 ? [-z(b), z(a)] : [-z(a), z(b)]; };
    const bone = (a, b, p, r, pole) => { const v = [0, 1, 2].map(i => b[i] - a[i]), L0 = Math.hypot(...v), L = clamp(L0, Math.abs(p - r) + 1e-3, p + r - 1e-4), n = v.map(i => i / L0), s = (p * p + L * L - r * r) / (2 * L), h = Math.sqrt(Math.max(0, p * p - s * s)), d = pole[0] * n[0] + pole[1] * n[1] + pole[2] * n[2], g = pole.map((i, j) => i - d * n[j]), G = Math.hypot(...g) || 1; return a.map((i, j) => i + n[j] * s + g[j] / G * h); };
    const shade = (c, z) => z < -0.02 ? dark(c, mix(1, 0.77, clamp((-z - 0.02) / 0.08, 0, 1))) : c;
    const parts = [];
    [1, -1].forEach((l, i) => {
      const f = q.feet[i], ta = q.th.feet[i], ah = q.th.hip, H = at(0, 0.055 * l, h0, ah), c = Math.cos(ta), s = Math.sin(ta), up = f[3] || 0, A = [f[0] - 0.05 * up * c, f[2] + 0.09 + 0.09 * up, f[1] - 0.05 * up * s], mid = (ah + ta) / 2, K = bone(H, A, ...LEG, [Math.cos(mid), 0.15, Math.sin(mid)]);
      parts.push([-0.5 + H[2] * 1.2 + A[2], () => { /* the legs always come out from under his sweater */
        const z = H[2] + A[2], c1 = shade(JEANS, z), S = P(A), Kp = P(K), o = [f[0], f[2], f[1]];
        limb(x, [[mix(A[0], K[0], 0.4), mix(A[1], K[1], 0.4), mix(A[2], K[2], 0.4)], A].map(P), [0.084 * k, 0.084 * k], z < -0.05 ? '#d5dce6' : '#fbfcfe', e);
        /* the shoe: a sole and an upper round the foot, long from the side and short from the front */
        x.save(); x.translate(...P(o)); x.scale(k, k); if (c < 0) x.scale(-1, 1); x.rotate(up * 0.35 * Math.abs(c)); x.lineJoin = 'round'; const C = Math.abs(c), w = (v, r) => (v < 0 ? -1 : 1) * Math.hypot(v * C, r * s), dn = 0.03 * s, X = Object.fromEntries([['b', w(-0.088, 0.056)], ['t', w(0.19, 0.06)], ['a', w(-0.07, 0.05)], ['n', w(0.054, 0.05)], ['m', w(0.14, 0.057)]]), tone = v => z < -0.05 ? dark(v, 0.8) : v;
        const poly = (p, col) => { trace(x, p); x.closePath(); x.fillStyle = col; x.fill(); x.strokeStyle = INK; x.lineWidth = e / k; x.stroke(); };
        poly([[X.b, -0.03], [X.b, -0.002], [mix(X.b, X.t, 0.3), -0.002 + dn * 0.8], [X.t, -0.012 + dn], [X.t, -0.03 + dn * 0.4]], tone('#2a2230')); poly([[X.a, -0.13], [X.b - 0.012 * C, -0.07, X.b, -0.028], [mix(X.b, X.t, 0.5), -0.026 + dn, X.t - 0.004, -0.026 + dn * 0.6], [X.t + 0.01 * C, -0.062, X.m, -0.074], [mix(X.n, X.m, 0.2), -0.084, X.n, -0.134]], tone('#8a4f28'));
        for (const v of [0.058, 0.074]) pen(x, [[v * C - 0.012 * C - 0.026 * s, -0.098 + (v - 0.058) * 1.1 + dn * 0.2], [v * C + 0.018 * C + 0.026 * s, -0.09 + (v - 0.058) * 1.1 + dn * 0.2]], '#f2dcc0', 0.009); x.restore();
        cuffed(x, Kp, S, 0.115 * k, 0.114 * k, INK, e, () => limb(x, [H, K, [mix(A[0], K[0], 0.1), mix(A[1], K[1], 0.1), mix(A[2], K[2], 0.1)]].map(P), [0.175 * k, 0.138 * k, 0.108 * k], c1, e));
      }]);
      /* an arm hangs from its shoulder, a little out from his side, and its elbow points back */
      const t = q.th.top, W = 0.15, sh = at(0.005, W * l, h0 + T - 0.03, t), sw = q.swing * l, wr = at(0.04 + 0.2 * sw, (W + 0.05) * l, h0 - 0.03 + 0.05 * Math.abs(sw), t), el = bone(sh, wr, ...ARM, [-Math.cos(t) - 0.25 * l * Math.sin(t), 0, -Math.sin(t) + 0.25 * l * Math.cos(t)]);
      if (sh[2] < 0) { sh[0] += 0.03 * Math.cos(t) * -sh[2] / W; }
      parts.push([sh[2] > -0.02 ? 1 + sh[2] : -1 + sh[2], () => {
        const z = sh[2], c1 = shade(TOPC(q), z), sk = shade(SKIN, z * 0.7), [E, w] = [el, wr].map(P), a = Math.atan2(w[1] - E[1], w[0] - E[0]), g = [Math.cos(a), Math.sin(a)], n = [g[1], -g[0]], tc = Math.cos(t), J = (u, v) => [w[0] + (g[0] * u + n[0] * v) * k, w[1] + (g[1] * u + n[1] * v) * k];
        const palm = v => { const c2 = v ? INK : sk; limb(x, [J(0.005, 0), J(0.045, 0), J(0.095, 0)], [0.075 * k + v, mix(0.086, 0.1, Math.abs(tc)) * k + v, 0.078 * k + v], c2, 0); limb(x, [J(0.02, 0.03 * tc), J(0.055, 0.068 * tc)], [0.044 * k + v, 0.038 * k + v], c2, 0); }; palm(2 * e); palm(0); if (Math.abs(tc) < 0.75) pen(x, [J(0.02, 0.008 * l), J(0.06, 0.012 * l)], dark(sk, 0.75), e * 0.7);
        limb(x, [P(sh), E, w], [0.125 * k, 0.106 * k, 0.088 * k], c1, e); limb(x, [[mix(E[0], w[0], 0.84), mix(E[1], w[1], 0.84)], w], [0.09 * k, 0.088 * k], dark(c1, 0.84), 0);
      }]);
    });
    /* his sweater goes round him. [height, ahead, behind, to each side] */
    const RING = [[-0.07, 0.098, 0.092, 0.128], [0.08, 0.108, 0.098, 0.132], [T * 0.4, 0.114, 0.106, 0.146], [T * 0.65, 0.113, 0.112, 0.16], [T - 0.06, 0.108, 0.118, 0.17], [T - 0.01, 0.09, 0.116, 0.16], [T + 0.025, 0.066, 0.098, 0.125], [T + 0.05, 0.046, 0.06, 0.07]], TOPC2 = TOPC(q);
    const ang = v => mix(q.th.hip, q.th.top, clamp(v / (T * 0.8), 0, 1)), edges = R => R.map(([v, a, b, w]) => [v, ...span(a, b, w, ang(v))]), form2 = (R, col, n) => { const E = edges(R), z = v => py - (h0 + v) * k; x.beginPath(); const L = [...E.map(([v, , r]) => [px + r * k, z(v)]), ...E.slice().reverse().map(([v, l]) => [px + l * k, z(v)])]; L.forEach((p, i) => { const o = L[i + 1]; if (!i) x.moveTo(...p); else if (!o || i === E.length - 1 || i === E.length) x.lineTo(...p); else x.quadraticCurveTo(...p, (p[0] + o[0]) / 2, (p[1] + o[1]) / 2); }); x.closePath(); x.lineJoin = 'round'; if (col) { x.fillStyle = col; x.fill(); } if (n) { x.strokeStyle = INK; x.lineWidth = n; x.stroke(); } };
    parts.push([0, () => {
      const N = [[T - 0.02, 0.056, 0.05, 0.052], [T + 0.13, 0.05, 0.04, 0.05]]; form2(N, dark(SKIN, 0.88), e); form2(RING, TOPC2, 0);
      x.save(); form2(RING, null, 0); x.clip(); const Y = v => py - (h0 + v) * k;
      /* the back of his sweater is darker, and goes out of sight as he turns to us */
      for (const l of [1, -1]) { const E = RING.map(([v, a, b, w]) => { const t = ang(v), s = span(a, b, w, t), p = -0.052 * Math.cos(t) - l * w * 0.89 * Math.sin(t), near = -0.052 * Math.sin(t) + l * w * 0.89 * Math.cos(t); return [v, p, Math.cos(t) >= 0 ? s[0] : s[1], near]; }); if (E[4][3] <= 0 || E[0][3] <= 0 || (l > 0) !== (Math.cos(q.th.top) >= 0)) continue; form(x, [...E.map(p => [px + p[1] * k, Y(p[0])]), ...E.slice().reverse().map(p => [px + p[2] * k + (Math.sign(p[2] - p[1]) || 1) * 4, Y(p[0])])], dark(TOPC2, 0.86), 0); }
      x.fillStyle = dark(TOPC2, 0.8); x.fillRect(px - k, Y(-0.02), 2 * k, 0.05 * k + 9); x.restore();
      form2([[T + 0.005, 0.07, 0.066, 0.08], [T + 0.045, 0.067, 0.061, 0.07], [T + 0.082, 0.062, 0.054, 0.064]], dark(TOPC2, 0.88), e * 0.8); form2(RING, null, e);
      headAt(x, px + 0.026 * Math.cos(q.th.head) * k, py - (h0 + T + 0.2) * k, HEAD * k, q.th.head);
    }]);
    parts.sort((a, b) => a[0] - b[0]).forEach(p => p[1]());
  }
  const TOPC = q => q.top || COAT;
  /* he turns round toward us, from facing right to facing left. o: { u: how far through the turn he is, 0 to 1, still: 1 once his feet have settled under him, a, b: metres walked, as the walk in and the walk out count them, top }
     His head leads, his shoulders and hips follow, and each foot steps round in two short steps */
  function about(x, px, py, k, o) {
    const u = clamp(o.u, 0, 1), go = (p, q) => Math.PI * soft((u - p) / (q - p)), two = (p, q, r, s) => Math.PI / 2 * (soft((u - p) / (q - p)) + soft((u - r) / (s - r))), hop = (p, q) => { const v = clamp((u - p) / (q - p), 0, 1); return Math.sin(Math.PI * v); };
    const W = soft(o.still), M = soft((u - 0.3) / 0.4), pa = o.a / STEP / 2, pb = o.b / STEP / 2, S = [stride(pa), stride(pa + 0.5)], E = [stride(pb + 0.5), stride(pb)], rise = p => { const f = p * 2 - Math.floor(p * 2); return HIP + 0.056 * (1 - (2 * f - 1) ** 2); };
    const yaw = [two(0.08, 0.36, 0.52, 0.78), two(0.24, 0.54, 0.7, 0.96)], lift = [Math.max(hop(0.08, 0.36), hop(0.52, 0.78)), Math.max(hop(0.24, 0.54), hop(0.7, 0.96))];
    const feet = [0, 1].map(i => { const l = i ? -1 : 1, s = S[i], q = E[i]; return [mix(mix(s[0], -q[0], M), -0.09 * l, W), 0.055 * l * Math.cos(yaw[i]), mix(mix(s[1], q[1], M), 0, W) + 0.045 * lift[i], mix(mix(s[2], q[2], M), 0, W) + 0.5 * lift[i]]; });
    turned(x, px, py, k, { top: o.top, th: { head: go(0, 0.66), top: go(0.1, 0.84), hip: go(0.18, 0.92), feet: yaw }, feet, hips: mix(mix(rise(pa), rise(pb), M), 0.907, W) - 0.012 * Math.max(...lift), swing: mix(mix(Math.sin(pa * TAU), -Math.sin(pb * TAU), M), 0, W) });
  }
  /* when a walk in one direction ends at A and the walk back begins at B: is he turning at the time t, and how far? Null when he simply walks or stands. d: how far he has walked by t, D: by A, in his own metres */
  function aboutAt(t, A, B, d, D) {
    const r = B - A, long = r >= 0.95, n = long ? 0.95 : 0.8, m = (A + B) / 2, s = m - n / 2; if (t < Math.min(A, s) || t > Math.max(B, s + n)) return null;
    const u = clamp((t - s) / n, 0, 1); return { u, still: long ? clamp(Math.min(t - A, B - t) / 0.25, 0, 1) : clamp(3 * Math.min(u, 1 - u), 0, 1), a: t <= B ? Math.min(d, D) : 2 * D - d, b: t >= B ? d : 2 * D - Math.min(d, D) };
  }
  return { INK, SKIN, about, aboutAt, headAt, man, head, limb, form, pen, box, joint, dark, soft, trace };
})();
