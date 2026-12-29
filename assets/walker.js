/* Mr. Li from the side, facing right, standing or walking, in the flat style of the games with a dark outline. The same drawing as in Find the Goose (sph3u/sound-waves.html).
   Load after kit.js and game.js.
   Walker.man(x, px, py, k, q)   he stands on (px, py), k pixels to a metre of him. q: { walk: metres walked, in his own size, or null, hand: where his near hand is when it holds something, in metres from his feet, mood, lean, nod, top: the colour of his sweater }
                                 A foot on the ground stays put when walk grows as fast as he moves. It returns where his near hand is, in pixels
   Walker.head(x, a, b, r, turn, mood)   his head alone. mood: 'wow', 'glee', 'ouch', 'hush' or nothing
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
  /* q: { walk: metres walked (in his own size) or null, clap: 0 apart to 1 together or null, hold: { g: where his far hand is on the pole, a: which way the pole points } or null, hand: where the near hand is when it holds something else, mood, lean, snow }
     returns where his near hand is, in pixels */
  function man(x, px, py, k, q) {
    const TOP = q.top || COAT;
    const e = clamp(k * 0.02, 1.1, 2.4), lean = (q.lean || 0) * D, go = q.walk !== null && q.walk !== undefined, ph = go ? q.walk / STEP / 2 : 0, fr = go ? ph * 2 - Math.floor(ph * 2) : 0, hip = [0, (go ? HIP + 0.056 * (1 - (2 * fr - 1) ** 2) : 0.907) - (q.dip || 0)] /* he rises over a nearly straight leg in the middle of each step */, up = [Math.sin(lean), Math.cos(lean)], fw = [up[1], -up[0]];
    const P = p => [px + p[0] * k, py - p[1] * k], in2 = (a, b) => [hip[0] + up[0] * a + fw[0] * b, hip[1] + up[1] * a + fw[1] * b], at = (a, b) => P(in2(a, b)), T = 0.5, sh = in2(T - 0.03, 0.005);
    /* a foot stays put on the ground for half of each cycle, and swings forward for the other half */
    const step = a => { a -= Math.floor(a); if (a < 0.5) return [STEP * (0.5 - 2 * a), 0, 0]; const u = (a - 0.5) * 2; return [STEP * (-0.5 + soft(u)), 0.07 * Math.sin(Math.PI * u), 0.42 * Math.sin(Math.PI * u) * (1 - u) * 2 - 0.18 * u * (1 - u) * 4 * u]; };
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
  return { INK, SKIN, man, head, limb, form, pen, box, joint, dark, soft, trace };
})();
