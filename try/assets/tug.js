/* Drawings for the tug-of-war page. Load after kit.js and game.js. Flat colours and dark outlines, like the wave games.
   Lengths of people and things are in metres (k pixels to a metre), s is the way someone faces: 1 right, -1 left. */
const Tug = (() => {
  /* the colour of every outline: dark in the game's bright gym, light in the simulation. Eyes and mouths stay dark */
  let EDGE = '#14202e'; const edges = c => { EDGE = c || INK; };
  const { TAU, clamp, mix, txt, rr, reduce } = Kit, INK = '#14202e', RAD = Math.PI / 180, TEN = '#ffb52e', STA = '#46e08b', KIN = '#ff7a6b', FONT = '"Hanken Grotesk",system-ui,sans-serif';
  const dark = (c, q = 0.78) => '#' + [1, 3, 5].map(i => Math.round(parseInt(c.slice(i, i + 2), 16) * q).toString(16).padStart(2, '0')).join('');
  const rand = n => { let s = n * 7919 + 13; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; };

  /* ---- words and arrows with a dark edge, clear on any background ---- */
  const edged = (x, t, px, py, s, c) => { x.font = '800 ' + s + 'px ' + FONT; x.textAlign = 'left'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = 4.5; x.strokeStyle = INK; x.strokeText(t, px, py); x.fillStyle = c; x.fillText(t, px, py); };
  const wid = (x, t, s) => { x.font = '800 ' + s + 'px ' + FONT; return x.measureText(t).width; };
  /* a force: a letter with an arrow over it and a subscript, centred on px */
  function vec(x, t, sub, px, py, c, s) {
    const z = Math.round(s * 0.74), w1 = wid(x, t, s), w2 = wid(x, sub, z), a = px - (w1 + w2) / 2, ay = py - s * 0.64; edged(x, sub, a + w1 + 1, py + s * 0.32, z, c); edged(x, t, a, py, s, c);
    for (const [col, w] of [[INK, 4.6], [c, 1.7]]) { x.strokeStyle = x.fillStyle = col; x.lineWidth = w; x.lineJoin = x.lineCap = 'round'; x.beginPath(); x.moveTo(a + 1, ay); x.lineTo(a + w1 - 1, ay); x.moveTo(a + w1 - 4, ay - 3); x.lineTo(a + w1, ay); x.lineTo(a + w1 - 4, ay + 3); x.stroke(); }
  }
  const sub = (x, a, b, px, py, s, c) => { x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillStyle = c; x.font = '800 ' + s + 'px ' + FONT; x.fillText(a, px, py); const w = x.measureText(a).width; if (!b) return px + w; x.font = '800 ' + Math.round(s * 0.74) + 'px ' + FONT; x.fillText(b, px + w + 1, py + s * 0.3); return px + w + 1 + x.measureText(b).width; };
  function arrow(x, x0, y0, x1, y1, c, w) {
    const L = Math.abs(x1 - x0), d = Math.sign(x1 - x0), h = Math.min(6 + w * 1.9, L * 0.7), a = h * 0.62; x.beginPath(); x.moveTo(x0, y0 - w / 2); x.lineTo(x1 - d * h, y0 - w / 2); x.lineTo(x1 - d * h, y0 - a); x.lineTo(x1, y1); x.lineTo(x1 - d * h, y0 + a); x.lineTo(x1 - d * h, y0 + w / 2); x.lineTo(x0, y0 + w / 2); x.closePath();
    x.lineJoin = 'round'; x.strokeStyle = INK; x.lineWidth = 4; x.stroke(); x.fillStyle = c; x.fill();
  }

  /* ---- people ---- */
  /* a pose: where each foot stands, a1 (near) and a2 (far): [forward, height off the floor]; its tilt t1, t2 in degrees, above 0 with the toes up on the heel,
     below 0 with the heel up on the toes; hip; lean backward in degrees; hands h1 (near) and h2. All measured forward and up from the near foot's place */
  const pose = (a1, a2, t1, t2, hx, hy, lean, h1, h2, nod) => ({ a1x: a1[0], a1y: a1[1], a2x: a2[0], a2y: a2[1], t1, t2, hx, hy, lean, h1x: h1[0], h1y: h1[1], h2x: h2[0], h2y: h2[1], nod });
  const POSE = {
    /* the hands stay on one spot of the rope in the first three, however far the body leans */
    rest: pose([0.1, 0], [-0.28, 0], 0, 0, -0.16, 0.86, 6, [-0.08, 0.97], [-0.27, 0.97], 0),
    pull: pose([0.1, 0], [-0.28, 0], 0, 0, -0.39, 0.73, 27, [-0.08, 0.97], [-0.27, 0.97], 14),
    drag: pose([0.16, 0], [-0.04, 0], 24, 15, -0.42, 0.66, 28, [-0.08, 0.97], [-0.27, 0.97], 20),
    cheer: pose([0.03, 0], [-0.2, 0], 0, 0, -0.09, 0.895, 0, [0.33, 1.7], [-0.33, 1.76], -8),
    brace: pose([0.1, 0], [-0.24, 0], 0, 0, -0.24, 0.8, -6, [0.14, 1.02], [0.2, 0.86], 0),
    sit: pose([0.56, 0.24], [0.44, 0.29], 52, 58, -0.12, 0.3, 9, [0.24, 0.46], [-0.42, 0.42], 0),
  };
  const blend = (a, b, u) => { const o = {}; for (const i in a) o[i] = mix(a[i], b[i] ?? a[i], u); return o; };
  /* walking backward with the rope: a foot on the floor stays where it is while the body goes back s metres, then the toes come up, it lifts, steps back and
     comes down on its toes. foot(u): [forward, height, tilt] at the share u of a whole step pair */
  const STRIDE = 0.38, ease = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
  const foot = u => { u = ((u % 1) + 1) % 1; const t = u < 0.12 ? -14 * (1 - ease(u / 0.12)) : u < 0.36 ? 0 : u < 0.5 ? 12 * ease((u - 0.36) / 0.14) : mix(12, -14, ease((u - 0.5) / 0.5)); return u < 0.5 ? [-0.09 + STRIDE * (2 * u - 0.5), 0, t] : [-0.09 + STRIDE * (0.5 - ease((u - 0.5) * 2)), 0.09 * Math.sin((u - 0.5) * TAU) ** 2, t]; };
  const feet = (P, u, on = 1) => { const a = foot(u + 0.5), b = foot(u); return { ...P, a1x: mix(P.a1x, a[0], on), a1y: mix(P.a1y, a[1], on), t1: mix(P.t1, a[2], on), a2x: mix(P.a2x, b[0], on), a2y: mix(P.a2y, b[1], on), t2: mix(P.t2, b[2], on) }; };
  const stepping = (P, s) => feet(P, s / (2 * STRIDE), clamp(s / 0.06, 0, 1));
  /* feet that run on the spot because they can't grip */
  const running = (P, u, on = 1) => feet(P, u, on);
  const joint = (a, b, p, q, z) => { const dx = b[0] - a[0], dy = b[1] - a[1], r = Math.min(Math.hypot(dx, dy), p + q - 1e-4), th = Math.atan2(dy, dx) + z * Math.acos(clamp((p * p + r * r - q * q) / (2 * p * r || 1), -1, 1)); return [a[0] + p * Math.cos(th), a[1] + p * Math.sin(th)]; };
  function limb(x, p, w, col, e) { /* w: widths at each point */
    const go = g => { x.beginPath(); p.forEach(([a, b], i) => { x.moveTo(a + w[i] / 2 + g, b); x.arc(a, b, w[i] / 2 + g, 0, TAU); if (i < p.length - 1) { const [c, d] = p[i + 1], l = Math.hypot(c - a, d - b) || 1, u = -(d - b) / l, v = (c - a) / l, r = w[i] / 2 + g, s = w[i + 1] / 2 + g; x.moveTo(a + u * r, b + v * r); x.lineTo(a - u * r, b - v * r); x.lineTo(c - u * s, d - v * s); x.lineTo(c + u * s, d + v * s); x.closePath(); } }); x.fill('nonzero'); };
    x.fillStyle = EDGE; go(e); x.fillStyle = col; go(0);
  }
  /* ---- the legs. Bones keep their length (metres), the shoe is joined to the shin at the ankle and turns about it, and the ankle bends only as far as a
     real one: 22 degrees up from square to the shin, 50 down ---- */
  const THIGH = 0.416, SHIN = 0.405, UP = 22, DOWN = 50, HEEL = -0.086, BALL = 0.13;
  /* height of the ankle above the bottom of the shoe */
  const high = (kind, grip) => kind === 'sock' ? 0.085 : kind === 'dress' ? 0.1 : 0.085 + 0.012 + 0.05 * (kind === 'sole' ? clamp(grip, 0.1, 1) : 0.55);
  /* the ankle, from where the foot stands and its tilt: it rocks on the heel or on the ball of the foot */
  const ankle = (a, y, t, h) => { const v = t * RAD, c = t > 0 ? HEEL : BALL; return [a + c - c * Math.cos(v) - h * Math.sin(v), y - c * Math.sin(v) + h * Math.cos(v)]; };
  function legs(P, kind, grip) {
    const h = high(kind, grip), hip = [P.hx, P.hy], q = [{ x: P.a1x, y: P.a1y, t: P.t1 }, { x: P.a2x, y: P.a2y, t: P.t2 }], reach = THIGH + SHIN - 0.004; let lean = P.lean;
    for (let n = 0; n < 24; n++) for (const f of q) {
      f.J = ankle(f.x, f.y, f.t, h); const dx = f.J[0] - hip[0], dy = f.J[1] - hip[1], r = Math.hypot(dx, dy); if (r > reach) { const m = 1 - reach / r; hip[0] += dx * m; hip[1] += dy * m; }
      f.K = joint(hip, f.J, THIGH, SHIN, 1); f.shin = Math.atan2(f.J[0] - f.K[0], f.K[1] - f.J[1]) / RAD; const want = clamp(f.t, f.shin - DOWN, f.shin + UP); f.t += (want - f.t) * 0.5;
    }
    /* the arms reach the rope: lean less rather than stretch them */
    const far = () => { const L = lean * RAD, a = hip[0] - 0.46 * Math.sin(L), b = hip[1] + 0.46 * Math.cos(L); return Math.max(Math.hypot(P.h1x - a, P.h1y - b), Math.hypot(P.h2x - a, P.h2y - b)); };
    for (let n = 0; n < 40 && lean > 0 && P.h1y < 1.2 && far() > 0.566; n++) lean -= 1; for (const f of q) f.J = ankle(f.x, f.y, f.t, h), f.K = joint(hip, f.J, THIGH, SHIN, 1);
    return { hip, lean, near: q[0], far: q[1] };
  }
  const skinA = '#f0bd93', skinB = '#c98a5c', skinC = '#8d5a3a';
  /* [front, second, anchor] of each team. Students on the left, Mr. Li and two made-up teachers on the right */
  const CAST = [
    [{ skin: skinB, hair: 'pony', hue: '#4a2c1c', top: '#f2622e', trim: '#fff1d6', legs: '#2f4a78', bare: 1 }, { skin: skinC, hair: 'curly', hue: '#231712', top: '#f2622e', trim: '#fff1d6', legs: '#454b57', bare: 1 }, { skin: skinA, hair: 'tuque', hue: '#c9772e', top: '#f2622e', trim: '#fff1d6', legs: '#2f4a78' }],
    [{ skin: skinA, hair: 'li', hue: '#1b1d26', top: '#4a5568', trim: '#4a5568', legs: '#3f62a0', li: 1 }, { skin: skinC, hair: 'bun', hue: '#2a1a14', top: '#8e5bc7', trim: '#f3e6ff', legs: '#39324a' }, { skin: skinA, hair: 'beard', hue: '#aeb6c0', top: '#3f9b7c', trim: '#f2e3b5', legs: '#6b5236', tie: 1 }],
  ];
  /* the two plain teams of the simulation, A in orange and B in blue */
  const TEAMS = [['pony', '#5a3a26', skinB, '#53637f'], ['curly', '#2d2019', skinC, '#66758f'], ['li', '#2a2f3c', skinA, '#53637f'], ['bun', '#3a2720', skinC, '#66758f'], ['li', '#5a4030', skinA, '#53637f'], ['curly', '#33241c', skinB, '#66758f']].map(([hair, hue, skin, legs], i) => ({ hair, hue, skin, legs, top: i < 3 ? '#ff9f43' : '#22a5e0', trim: i < 3 ? '#ff9f43' : '#22a5e0', bare: 1, sweat: 0 })).reduce((o, c, i) => (o[i < 3 ? 0 : 1].push(c), o), [[], []]);
  const art = (x, list, z) => { x.lineJoin = x.lineCap = 'round'; for (const [d, fill, edge, w = 1] of list) { const p = Game.path(d); if (fill) { x.fillStyle = fill; x.fill(p); } if (edge) { x.strokeStyle = edge; x.lineWidth = w * z; x.stroke(p); } } };
  const FACE = 'M-6.2 6.2Q-9.8 2 -9 -3Q-7 -10 1 -10Q7.7 -9.8 8.5 -4.2Q8.8 -2.4 8.4 -1Q9.3 .6 10.5 2Q11.3 3.3 9.9 3.75Q9.1 3.85 8.95 4.25Q8.85 4.75 9.45 5.1Q9.95 5.55 9.05 6.05Q9.8 6.55 9.2 7.2Q8.5 7.65 8.8 8.3Q8.95 10 6.4 10.4Q3.2 10.85 0 9.65Q-3.8 8.2 -6.2 6.2Z';
  const HAIR = {
    li: [['M-6.6 5Q-11.2 2 -11.2 -4Q-11.4 -11 -5 -12.8Q1 -15.2 6.8 -12.4Q11 -10 9.6 -5.4L8 -3.8L6.8 -6.2L5 -3.6L3.4 -6L1.4 -3.4L.1 -1.6L-.4 1L-1.9 .6L-2.4 -1.6L-4.7 -1L-4.4 3.6Q-6 3.8 -6.6 5Z', 1], ['M-8 -5Q-6 -10 -1 -11M-4 -5Q-1 -9.4 4 -10.4M1.6 -6.4Q4 -8.8 7 -9.2', 0, 2]],
    pony: [['M-6.2 4.6Q-11 2 -10.8 -4.6Q-10 -12.4 -1 -13Q8.6 -13 9.2 -5.2Q4 -5 1 -8Q.6 -3 -1.6 -1.4L-2.6 .8L-4.6 -.8L-4.4 3.4Z', 1], ['M-8 -5Q-6 -10 1 -10.6M-6 -3Q-3 -7 1 -8', 0, 2]],
    bun: [['M-6.2 4.6Q-11 2 -10.8 -4.6Q-10 -12.4 -1 -13Q8 -13 9 -6Q3 -9.6 -1.4 -3L-2.4 .4L-4.6 -.8L-4.4 3.4Z', 1], ['M-8.6 -4Q-6 -9.6 2 -10.8', 0, 2]],
    curly: [['M-5.4 4.6Q-9.4 5.4 -9.9 1.6Q-13 -.4 -11.2 -3.8Q-13.2 -7.4 -9.8 -9.4Q-9.4 -13.2 -5.4 -12.8Q-3.2 -16 .4 -14Q4 -16 6 -12.8Q9.8 -12.6 9.6 -9Q11.4 -6.4 8.8 -4.4Q6.6 -3.4 5.4 -5.4Q3.4 -3.4 1.4 -5Q.8 -2 -1.6 -1.6L-2.6 .6L-4.4 -.6Z', 1], ['M-8 -3Q-9 -6 -6 -7M-4 -8.6Q-4 -11.4 -1 -11M2 -8.4Q2.6 -11 5.4 -10', 0, 2]],
    tuque: [['M-6 4.6Q-9.8 3 -9.8 -3L-2 -4Q-1 -1 -2.4 1L-4.4 -.6L-4.4 3.4Z', 1]],
    beard: [['M-6.4 5Q-11 2.4 -10.8 -2Q-10.6 -5.6 -8 -7Q-7 -4.4 -4.4 -4.4Q-2.2 -4 -2 -1.6L-2.6 .4L-4.6 -.6L-4.4 3Z', 1]],
  };
  function head(x, cx, cy, r, s, tilt, c, o) {
    const z = 10 / r, edge = clamp(r * 0.13, 1.2, 2.2) * z; x.save(); x.translate(cx, cy); x.scale(s * r / 10, r / 10); x.rotate(-tilt * RAD); const E = list => art(x, list, 1), hue = c.hue, m = o.mood;
    if (c.hair === 'pony') { const sw = m === 'wow' ? -4 : 0; E([[`M-7 -7Q-15 ${-12 + sw} -18.5 ${-3 + sw}Q-20 ${4 + sw} -16 ${9 + sw}Q-15.6 ${3 + sw} -11 ${1 + sw * .5}Q-8 -1 -7 -4Z`, hue, EDGE, edge], ['M-9.4 -8.4L-7.6 -2.6', 0, '#fff1d6', 2.4]]); }
    if (c.hair === 'bun') E([['M-15.6 -9.6Q-15 -14.6 -10.4 -14Q-6 -13 -6.8 -8Q-8 -4.4 -12 -5Q-15.6 -5.8 -15.6 -9.6Z', hue, EDGE, edge], ['M-13 -10Q-12 -12.4 -9.4 -11.6', 0, 'rgba(255,255,255,.28)', 1]]);
    E([[FACE, c.skin, EDGE, edge]]);
    if (c.hair === 'beard') E([['M-4.4 1.4L-3 5Q2 6.6 4.6 4.2Q7 3 9 4.6L9 7Q8.6 12.6 3.4 12.4Q-4 12 -6.4 5.4Z', hue, EDGE, edge * 0.8], ['M-1 8.6Q2 10.4 5 9.8M0 6.4Q2.4 7.4 4 7', 0, '#8b95a1', 0.9]]);
    for (const [d, f, g] of HAIR[c.hair]) E([[d, f ? hue : 0, f ? EDGE : c.hair === 'li' ? '#3d4658' : 'rgba(255,255,255,.18)', f ? edge : 1.1]]);
    if (c.hair === 'tuque') E([['M-10.6 -4Q-11 -15 0 -15.2Q10 -15 10 -4.6Z', '#2f7fc4', EDGE, edge], ['M-6.6 -13Q-7.6 -9 -7 -6M-1.6 -14.6Q-2 -9 -1.8 -6M3.6 -14.4Q4.2 -10 4 -6', 0, '#1f5f99', 1.2], ['M-11.6 -7.2Q0 -9.4 10.8 -7.6L10.6 -3Q0 -5 -11.4 -2.8Z', '#fff1d6', EDGE, edge], ['M-3.4 -18Q-.6 -21.4 2.4 -18Q4 -14.6 -.4 -14.2Q-4.6 -14.6 -3.4 -18Z', '#fff1d6', EDGE, edge * 0.8]]);
    E([['M-4.6 1.6Q-4.6 -.8 -2.8 -.6Q-1.2 0 -1.8 2.4Q-2.4 4.4 -3.6 4Q-4.6 3.4 -4.6 1.6Z', c.skin, EDGE, edge * 0.7], ['M-3.6 2.9Q-2.6 2.6 -2.9 .6M8.5 2.5Q7.9 3 8.5 3.7M8.7 7.6Q8.3 7.7 7.9 7.4', 0, 'rgba(120,66,34,.75)', 0.6]]);
    const brow = (q) => E([[q, 0, c.hair === 'beard' ? '#7f8994' : dark(hue, 0.8), 1.7]]);
    /* eyes */
    if (m === 'wow') { E([['M4.5 0A1.85 2.4 0 1 0 8.2 0A1.85 2.4 0 1 0 4.5 0Z', '#fff', INK, 0.9], ['M5.7 .2A.95 1 0 1 0 7.6 .2A.95 1 0 1 0 5.7 .2Z', INK]]); brow('M3.4 -5.2Q5.6 -6.8 7.8 -5.4'); }
    else if (m === 'strain') { E([['M5 -1.2L7.4 .3L5.2 1.7', 0, INK, 1.3]]); brow('M3.2 -3.8L8 -2.2'); }
    else if (m === 'sad') { E([['M5 .4Q6.4 1.8 7.8 .4', 0, INK, 1.4]]); brow('M3.4 -2.2Q5.4 -4 7.6 -3.8'); }
    else { E([['M5.55 0A1 1.4 0 1 0 7.55 0A1 1.4 0 1 0 5.55 0Z', INK]]); brow('M3.8 -3.4Q5.8 -4.6 7.8 -3.6'); }
    if (c.li) E([['M-3 -.2L4.3 -.7', 0, INK, 1.5], ['M4.3 -2.9L8.4 -2.9L8.4 2.5L4.3 2.5Z', m === 'wow' ? 0 : 'rgba(255,255,255,.35)', INK, 1.6], ['M8.5 -.4L9.3 .4', 0, INK, 1.4]]);
    /* mouths */
    if (m === 'wow') E([['M5.5 6.6Q5.6 4.9 7.4 5Q9.2 5.2 9.1 7Q8.8 8.8 7.2 8.7Q5.6 8.5 5.5 6.6Z', '#5b1d22', INK, 0.8]]);
    else if (m === 'strain') E([['M4.4 5.1L9.2 5.2L9.1 7.2L4.7 7.6Z', '#fff', INK, 1], ['M6 5.2L6.2 7.5M7.6 5.2L7.7 7.3', 0, INK, 0.7]]);
    else if (m === 'sad') E([['M5.2 7.4Q7 5.4 9 6', 0, INK, 1.3]]); else E([['M4.7 5Q6.8 6.2 9 6Q7.6 8.8 4.7 5Z', '#fff', INK, 1]]);
    if (m === 'strain' && c.sweat !== 0) E([['M-1 -17Q-3 -13.6 -1.4 -12.8Q.6 -12.6 .4 -14.6Z', '#bfe9ff', INK, 0.7]].slice(0, c.hair === 'tuque' ? 0 : 1));
    if (o.gravy) E([['M-9.6 -5.4Q-11 -13.6 -3 -14.8Q5 -16 9 -10Q10 -7 8.8 -3.6Q7.8 -1.6 7 -4Q6.4 -6.4 5 -5Q4.4 1.6 3 1.8Q1.4 1.4 1.4 -4Q0 -6.2 -1.4 -4Q-2 -.8 -3.4 -.8Q-4.8 -1.2 -4.8 -4Q-6.6 -5.8 -7.4 -3Q-8.6 -1.4 -9.6 -5.4Z', '#7a4322', INK, edge * 0.8], ['M-6 -10Q-2 -13 3 -12.2', 0, '#a8683c', 1.4], ['M-6.4 -13L-10.6 -21L-7.6 -22L-3.4 -13.8Z', '#ffd25a', INK, 0.9], ['M1 -14L5.4 -22.6L8.2 -21L3.8 -13Z', '#ffc23d', INK, 0.9], ['M-3.6 -13.6Q-4.4 -17.6 -.6 -17.8Q3 -17.6 2 -13.6Q-.6 -12 -3.6 -13.6Z', '#fff3cf', INK, 0.9]]);
    x.restore();
  }
  /* a foot, ankle above (0, 0), toes to the right, in metres. sock, dress, run, or sole: a runner whose tread grows with the grip */
  function shoe(x, kind, z, grip, big) {
    const hole = big ? 1 : 0;
    const e = 0.0165 * (big ? 0.62 : 1), A = list => { x.lineJoin = x.lineCap = 'round'; for (const [d, fill, edge, w] of list) { const p = Game.path(d); if (fill) { x.fillStyle = fill; x.fill(p); } if (edge) { x.strokeStyle = edge; x.lineWidth = Math.max(w || e, 1.1 * z); x.stroke(p); } } };
    if (kind === 'sock' && !big) { A([['M-.05 -.105Q-.09 -.075 -.092 -.03Q-.092 -.003 -.066 -.003L.16 -.003Q.2 -.008 .19 -.042Q.174 -.068 .12 -.074Q.068 -.082 .046 -.105Q0 -.12 -.05 -.105Z', '#f7f3e8', EDGE], ['M.135 -.068Q.15 -.036 .138 -.008L.166 -.008Q.19 -.014 .182 -.04Q.168 -.06 .135 -.068Z', '#e0503f'], ['M-.08 -.044Q-.052 -.042 -.046 -.008L-.064 -.008Q-.084 -.012 -.08 -.044Z', '#e0503f']]); return; }
    if (kind === 'sock') { A([['M-.062 -.2L-.066 -.07Q-.098 -.05 -.086 -.004L.15 -.004Q.2 -.01 .188 -.046Q.17 -.074 .11 -.078Q.066 -.084 .056 -.11L.056 -.2Z', '#f7f3e8', EDGE]]); x.save(); x.clip(Game.path('M-.062 -.2L-.066 -.07Q-.098 -.05 -.086 -.004L.15 -.004Q.2 -.01 .188 -.046Q.17 -.074 .11 -.078Q.066 -.084 .056 -.11L.056 -.2Z')); A([['M-.1 -.178L.1 -.178M-.1 -.146L.1 -.146', 0, '#e0503f', 0.014], ['M.13 -.09Q.146 -.04 .13 0L.22 0L.22 -.1Z', '#e0503f'], ['M-.1 -.05Q-.05 -.05 -.04 0L-.1 0Z', '#e0503f']]); x.restore(); A([['M-.062 -.2L-.066 -.07Q-.098 -.05 -.086 -.004L.15 -.004Q.2 -.01 .188 -.046Q.17 -.074 .11 -.078Q.066 -.084 .056 -.11L.056 -.2Z', 0, EDGE]]); return; }
    if (kind === 'dress') { A([['M-.088 -.03L-.088 -.002L-.024 -.002L-.02 -.02L.19 -.014L.19 -.03Z', '#2a2230', EDGE], ['M-.07 -.13Q-.1 -.07 -.088 -.028L.186 -.026Q.2 -.062 .14 -.074Q.07 -.084 .054 -.134Z', '#8a4f28', EDGE], ['M.108 -.078Q.118 -.05 .108 -.03M-.05 -.08Q-.05 -.05 -.04 -.03', 0, '#5f3216', 0.007], ...(hole ? [['M-.064 -.126Q-.008 -.112 .05 -.13Q-.008 -.146 -.064 -.126Z', '#4a2814', EDGE, 0.007]] : []), ['M.05 -.11L.082 -.092M.066 -.092L.1 -.076', 0, '#f2dcc0', 0.007], ['M.13 -.062Q.156 -.06 .17 -.048', 0, '#c07c48', 0.008]]); return; }
    const g = kind === 'sole' ? clamp(grip, 0.1, 1) : 0.55, h = 0.012 + 0.05 * g, up = h, n = 7, tread = kind === 'sole' ? ['#9fb0c2', '#5fb0d8', '#f0a13a', '#e2503c'][Math.min(3, Math.floor(g * 4))] : '#3a4658';
    let d = `M-.092 ${-up - 0.012}`; for (let i = 0; i < n; i++) { const a = -0.092 + i * 0.284 / n, w = 0.284 / n; d += `L${(a + w * 0.12).toFixed(4)} -.001L${(a + w * 0.66).toFixed(4)} -.001L${(a + w * 0.78).toFixed(4)} ${(-up * 0.55).toFixed(4)}L${(a + w).toFixed(4)} ${(-up * 0.55).toFixed(4)}`; } d += `L.2 ${-up - 0.012}Z`;
    A([[d, tread, EDGE]]); x.save(); x.translate(0, -up); A([['M-.094 -.034L-.092 -.006L.196 -.006Q.212 -.02 .2 -.038Z', '#fff', EDGE], ['M-.066 -.14Q-.104 -.08 -.092 -.034L.2 -.034Q.206 -.07 .15 -.08Q.082 -.092 .06 -.146Q.0 -.128 -.066 -.14Z', '#2f8fd0', EDGE], ...(hole ? [['M-.064 -.137Q-.004 -.118 .056 -.144Q-.004 -.158 -.064 -.137Z', '#1c5580', EDGE, 0.007]] : []), ['M-.03 -.036L.0 -.1M.006 -.036L.034 -.1', 0, '#fff', 0.013], ['M.056 -.12L.092 -.1M.076 -.1L.112 -.086', 0, '#fff', 0.009], ['M.15 -.036Q.16 -.06 .186 -.062', 0, '#1f6ba3', 0.008]]); x.restore();
  }
  function person(x, px, floor, k, s, P, c, o) {
    const g = floor - (P.hop || 0) * k, S = q => [px + s * (q[0] - 0.19) * k, g - q[1] * k], e = clamp(k * 0.017, 1.15, 2.2), B = legs(P, o.shoe, o.grip), L = B.lean * RAD, hip = B.hip, up = [-Math.sin(L), Math.cos(L)], fw = [up[1], -up[0]], T = 0.49, sh = [hip[0] + up[0] * T, hip[1] + up[1] * T], at = (a, b) => S([hip[0] + up[0] * a + fw[0] * b, hip[1] + up[1] * a + fw[1] * b]);
    const shp = (q, col, edge = EDGE) => { x.beginPath(); q.forEach((p, i) => i ? p.length === 4 ? x.quadraticCurveTo(...at(p[0], p[1]), ...at(p[2], p[3])) : x.lineTo(...at(...p)) : x.moveTo(...at(...p))); x.closePath(); x.lineJoin = 'round'; if (edge) { x.strokeStyle = edge; x.lineWidth = e * 2; x.stroke(); } x.fillStyle = col; x.fill(); };
    const arm = (h, far) => { const col = far ? dark(c.top, 0.84) : c.top, skin = far ? dark(c.skin, 0.84) : c.skin, a = [sh[0] + up[0] * -0.03, sh[1] + up[1] * -0.03], el = joint(a, h, 0.29, 0.28, -s * s), q = [a, el, h].map(S), w = [0.12 * k, 0.096 * k, 0.07 * k];
      if (c.bare) { limb(x, q, [w[0] * 0.8, w[1] * 0.86, w[2] * 0.9], skin, e); limb(x, [q[0], [mix(q[0][0], q[1][0], 0.72), mix(q[0][1], q[1][1], 0.72)]], [w[0], w[0] * 1.02], col, e); }
      else { limb(x, q, w, col, e); const u = [mix(q[1][0], q[2][0], 0.86), mix(q[1][1], q[2][1], 0.86)]; limb(x, [u, q[2]], [w[2] * 1.02, w[2]], c.trim === c.top ? dark(col, 0.8) : far ? dark(c.trim, 0.8) : c.trim, e * 0.6); }
      x.beginPath(); x.arc(...q[2], 0.056 * k, 0, TAU); x.fillStyle = skin; x.fill(); x.strokeStyle = EDGE; x.lineWidth = e; x.stroke(); if (k > 40 && EDGE === INK) { x.lineWidth = Math.max(0.8, e * 0.55); x.beginPath(); for (const j of [-0.018, 0.012]) { x.moveTo(q[2][0] + s * j * k, q[2][1] - 0.012 * k); x.lineTo(q[2][0] + s * (j + 0.006) * k, q[2][1] + 0.03 * k); } x.stroke(); } };
    const leg = (f, far) => { const col = far ? dark(c.legs, 0.84) : c.legs, [hp, kn, an] = [hip, f.K, f.J].map(S), sock = o.shoe === 'sock', cu = u => [mix(an[0], kn[0], u), mix(an[1], kn[1], u)];
      /* the ankle, then the shoe turned about it, then the trouser leg down to its hem */
      limb(x, [cu(0.42), an], [0.09 * k, 0.082 * k], far ? '#d5dce6' : '#fbfcfe', e);
      if (sock) { const l = Math.hypot(kn[0] - an[0], kn[1] - an[1]) || 1, nx = -(kn[1] - an[1]) / l * 0.044 * k, ny = (kn[0] - an[0]) / l * 0.044 * k, m = cu(0.17); x.strokeStyle = '#e0503f'; x.lineWidth = 0.022 * k; x.lineCap = 'butt'; x.beginPath(); x.moveTo(m[0] - nx, m[1] - ny); x.lineTo(m[0] + nx, m[1] + ny); x.stroke(); }
      x.save(); x.translate(...an); x.scale(s * k, k); x.rotate(-f.t * RAD); x.translate(0, high(o.shoe, o.grip)); shoe(x, o.shoe, 1 / k, o.grip); x.restore();
      const hem = cu(0.34), l = Math.hypot(kn[0] - an[0], kn[1] - an[1]) || 1, nx = -(an[1] - kn[1]) / l, ny = (an[0] - kn[0]) / l, tx = (an[0] - kn[0]) / l, ty = (an[1] - kn[1]) / l, a = 0.07 * k, b = 0.061 * k;
      const go = g => { x.beginPath(); for (const [p, q] of [[hp, 0.0875 * k + g], [kn, a + g]]) { x.moveTo(p[0] + q, p[1]); x.arc(p[0], p[1], q, 0, TAU); } const quad = (p, q, u, v, end) => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, m = -(q[1] - p[1]) / d, n = (q[0] - p[0]) / d, w = [q[0] + (q[0] - p[0]) / d * end, q[1] + (q[1] - p[1]) / d * end]; x.moveTo(p[0] + m * u, p[1] + n * u); x.lineTo(p[0] - m * u, p[1] - n * u); x.lineTo(w[0] - m * v, w[1] - n * v); x.lineTo(w[0] + m * v, w[1] + n * v); x.closePath(); }; quad(hp, kn, 0.0875 * k + g, a + g, 0); quad(kn, hem, a + g, b + g, g); x.fill('nonzero'); };
      x.fillStyle = EDGE; go(e); x.fillStyle = col; go(0);
      if (k > 40) { x.strokeStyle = dark(col, 0.72); x.lineWidth = Math.max(1, e * 0.7); x.lineCap = 'round'; x.beginPath(); x.moveTo(kn[0] - s * 0.05 * k, kn[1] + 0.012 * k); x.quadraticCurveTo(kn[0] - s * 0.01 * k, kn[1] + 0.03 * k, kn[0] + s * 0.03 * k, kn[1] + 0.016 * k); const m = [hem[0] - tx * 0.022 * k, hem[1] - ty * 0.022 * k]; x.moveTo(m[0] - nx * b * 0.86, m[1] - ny * b * 0.86); x.lineTo(m[0] + nx * b * 0.86, m[1] + ny * b * 0.86); x.stroke(); } };
    if (o.part === 'front') { arm([P.h1x, P.h1y], false); return; }
    arm([P.h2x, P.h2y], true); leg(B.far, true); if (o.pack) pack(x, S, at, k, s, L, o.pack, e); leg(B.near, false);
    /* neck, shirt with its shaded back, hem and collar */
    shp([[T - 0.02, -0.055], [T + 0.13, -0.045], [T + 0.13, 0.055], [T - 0.02, 0.06]], dark(c.skin, 0.88));
    const body = [[-0.075, -0.098], [T * 0.4, -0.112], [T - 0.06, -0.124], [T + 0.036, -0.118, T + 0.048, -0.056], [T + 0.052, 0.05], [T + 0.03, 0.104, T - 0.05, 0.112], [T * 0.45, 0.12], [-0.075, 0.1]]; shp(body, c.top);
    if (c.trim !== c.top) { shp([[-0.075, -0.098], [-0.03, -0.1], [-0.03, 0.103], [-0.075, 0.1]], c.trim, null); if (c.bare || c.hair === 'tuque') shp([[T * 0.52, -0.116], [T * 0.62, -0.118], [T * 0.62, 0.117], [T * 0.52, 0.118]], c.trim, null); } else shp([[T + 0.005, -0.07], [T + 0.085, -0.06], [T + 0.085, 0.066], [T + 0.005, 0.074]], dark(c.top, 0.9));
    if (c.tie) { shp([[T + 0.03, 0.05], [T + 0.05, 0.085], [T * 0.35, 0.112], [T * 0.28, 0.085]], '#c4453a', EDGE); }
    x.beginPath(); body.forEach((p, i) => i ? p.length === 4 ? x.quadraticCurveTo(...at(p[0], p[1]), ...at(p[2], p[3])) : x.lineTo(...at(...p)) : x.moveTo(...at(...p))); x.closePath(); x.strokeStyle = EDGE; x.lineWidth = e; x.stroke();
    if (o.pack) { const st = [[T + 0.03, -0.02], [T * 0.75, 0.07], [T * 0.35, 0.03], [T * 0.28, -0.1]]; for (const [col, w] of [[EDGE, 0.062], [o.pack.kind === 'books' ? '#c9a227' : '#b8683a', 0.036]]) { x.strokeStyle = col; x.lineWidth = w * k; x.lineCap = 'round'; x.beginPath(); x.moveTo(...at(...st[0])); x.bezierCurveTo(...at(...st[1]), ...at(...st[2]), ...at(...st[3])); x.stroke(); } }
    const [hx, hy] = at(T + 0.235, 0.028); head(x, hx, hy, 0.152 * k, s, B.lean * 0.75 - P.nod, c, o);
  }
  /* a backpack with its load strapped on top. kg sets the height of the pile: 4 kg to a book */
  const COV = ['#d9483b', '#3b82c4', '#46a35e', '#e0a32e', '#8a5bc0', '#2f9c9c'];
  function pack(x, S, at, k, s, L, p, e) {
    const [ox, oy] = at(0.08, -0.13); x.save(); x.translate(ox, oy); x.rotate(-s * L * 0.5); x.scale(s, 1); x.lineJoin = x.lineCap = 'round'; const M = v => v * k, tests = p.kind !== 'books', n = Math.round(p.kg / 4), hh = p.kg * 0.0105 / Math.max(1, n), box = (a, b, w, h, f, r = 0.02, lw = e) => { rr(x, M(a), M(b), M(w), M(h), M(r)); x.fillStyle = f; x.fill(); x.strokeStyle = EDGE; x.lineWidth = lw; x.stroke(); };
    let y = -0.36;
    if (p.kind === 'cover') { x.beginPath(); x.moveTo(M(-0.36), M(-0.3)); x.quadraticCurveTo(M(-0.4), M(-1.0), M(-0.2), M(-1.02)); x.quadraticCurveTo(M(0.02), M(-1.0), M(0.0), M(-0.3)); x.closePath(); x.fillStyle = '#c9d3df'; x.fill(); x.strokeStyle = EDGE; x.lineWidth = e; x.stroke(); x.save(); x.scale(s, 1); txt(x, '?', s * M(-0.19), M(-0.68), { a: 'center', s: M(0.36), w: 800, c: EDGE }); x.restore(); }
    else if (EDGE !== INK) { /* on the dark background: one light outline round the whole pile, and thin gaps between the books */
      const g = M(0) + e * 0.8; for (const fill of [0, 1]) { let b = -0.36; for (let i = 0; i < n; i++) { b -= hh; const j = ((i * 37) % 7 - 3) * 0.006, w = 0.3 + ((i * 53) % 5) * 0.008, z = fill ? 0 : g; x.fillStyle = fill ? COV[(i * 5) % 6] : EDGE; x.fillRect(M(-0.345 + j) - z, M(b) - z, M(w) + 2 * z, M(hh) + 2 * z); if (fill) { x.fillStyle = 'rgba(10,18,34,.55)'; x.fillRect(M(-0.345 + j), M(b), M(w), 0.8); if (k > 40) { x.fillStyle = 'rgba(255,255,255,.8)'; x.fillRect(M(-0.345 + j + w - 0.06), M(b + hh * 0.35), M(0.035), M(hh * 0.35)); } } } }
    }
    else { for (let i = 0; i < n; i++) { y -= hh; const j = ((i * 37) % 7 - 3) * 0.006, w = 0.3 + ((i * 53) % 5) * 0.008; if (tests) { box(-0.345 + j, y, w, hh, i % 2 ? '#f6f2e7' : '#e9e4d6', 0.004, Math.max(0.9, e * 0.7)); if (k > 40 && i % 3 === 1) { x.fillStyle = '#d9483b'; x.fillRect(M(-0.2 + j), M(y + hh * 0.35), M(0.05), Math.max(1, M(hh * 0.3))); } } else { box(-0.345 + j, y, w, hh, COV[(i * 5) % 6], 0.008, Math.max(0.9, e * 0.7)); if (k > 40) { x.fillStyle = 'rgba(255,255,255,.8)'; x.fillRect(M(-0.345 + j + w - 0.06), M(y + hh * 0.3), M(0.03), M(hh * 0.4)); } } }
      if (n > 1) for (const a of [-0.27, -0.13]) for (const [c, w] of [[EDGE, 0.034], [tests ? '#b8683a' : '#c9a227', 0.016]]) { x.strokeStyle = c; x.lineWidth = M(w); x.beginPath(); x.moveTo(M(a), M(-0.34)); x.lineTo(M(a), M(y - 0.006)); x.stroke(); } }
    const f = tests ? '#9a5f38' : '#e0b93a'; box(-0.36, -0.38, 0.35, 0.42, f, 0.07); box(-0.385, -0.17, 0.2, 0.18, dark(f, 0.88), 0.04); box(-0.36, -0.38, 0.35, 0.11, dark(f, 0.9), 0.05); x.strokeStyle = dark(f, 0.6); x.lineWidth = Math.max(1, e * 0.7); x.beginPath(); x.moveTo(M(-0.35), M(-0.11)); x.lineTo(M(-0.22), M(-0.11)); x.stroke(); x.restore();
  }

  /* ---- the rope: braided, with a ribbon at its middle. A straight line from x0 to x1, with a short tail at each end. down: 0 in the hands, 1 on the floor ---- */
  function rope(x, x0, x1, y, k, mid, down) {
    const w = clamp(0.045 * k, 2.6, 4.4), tail = mix(0.5, 0.05, down) * k, path = () => { x.beginPath(); x.moveTo(x0 - 0.1 * k, y + tail); x.quadraticCurveTo(x0 - 0.16 * k, y + 0.02 * k, x0 + 0.08 * k, y); x.lineTo(x1 - 0.08 * k, y); x.quadraticCurveTo(x1 + 0.16 * k, y + 0.02 * k, x1 + 0.1 * k, y + tail); };
    x.save(); x.lineCap = 'round'; x.lineJoin = 'round'; path(); x.strokeStyle = EDGE; x.lineWidth = w + 3; x.stroke(); x.strokeStyle = '#e3c48d'; x.lineWidth = w; x.stroke(); x.lineCap = 'butt'; x.setLineDash([w * 0.55, w * 1.1]); x.strokeStyle = '#a97c43'; x.lineWidth = w * 0.9; x.stroke(); x.restore();
    const z = k * 0.2, h = mix(1, 0.3, down); x.beginPath(); x.moveTo(mid - z * 0.42, y); x.lineTo(mid + z * 0.42, y); x.lineTo(mid + z * 0.34, y + z * 1.5 * h); x.lineTo(mid, y + z * 1.1 * h); x.lineTo(mid - z * 0.34, y + z * 1.5 * h); x.closePath(); x.fillStyle = '#e23d3d'; x.lineJoin = 'round'; x.strokeStyle = EDGE; x.lineWidth = clamp(k * 0.03, 1.8, 3.2); x.stroke(); x.fill(); x.fillStyle = '#b52a2e'; x.fillRect(mid - z * 0.42, y - w * 0.4, z * 0.84, z * 0.3);
  }

  /* ---- the pool of poutine. part 0: the back rim, the gravy and what floats in it. part 1: the front of the pool ---- */
  const BITS = (() => { const r = rand(5), q = []; for (let i = 0; i < 26; i++) { const a = r() * TAU, d = Math.sqrt(r()) * 0.86; q.push({ x: d * Math.cos(a), y: d * Math.sin(a), t: i % 3 ? 'f' : 'c', g: -1.35 + (r() - 0.5) * 2, l: 0.13 + 0.08 * r(), h: i % 2 }); } return q.sort((a, b) => a.y - b.y); })();
  function pool(x, cx, floor, k, part, t, hit) {
    const w = 0.62 * k, ry = 0.15 * k, top = floor - 0.27 * k, e = clamp(k * 0.017, 1.15, 2.2); x.lineJoin = x.lineCap = 'round';
    if (!part) {
      x.fillStyle = '#a07344'; x.beginPath(); x.ellipse(cx, floor + 0.06 * k, w * 1.1, ry * 1.05, 0, 0, TAU); x.fill();
      x.beginPath(); x.ellipse(cx, top, w, ry, 0, 0, TAU); x.fillStyle = '#e9f4fb'; x.fill(); x.strokeStyle = INK; x.lineWidth = e; x.stroke();
      x.beginPath(); x.ellipse(cx, top + 0.012 * k, w * 0.87, ry * 0.76, 0, 0, TAU); x.fillStyle = '#7a4322'; x.fill(); x.lineWidth = e * 0.8; x.stroke(); x.save(); x.clip(); x.fillStyle = '#94572f'; x.beginPath(); x.ellipse(cx - w * 0.2, top + ry * 0.14, w * 0.5, ry * 0.24, 0, 0, TAU); x.fill(); x.restore();
      for (const b of BITS) { const px = cx + b.x * w * 0.8, py = top + b.y * ry * 0.62 + 0.01 * k; if (b.t === 'c') { x.beginPath(); x.ellipse(px, py, 0.052 * k, 0.034 * k, 0, 0, TAU); x.fillStyle = '#fff3cf'; x.fill(); x.strokeStyle = INK; x.lineWidth = e * 0.55; x.stroke(); } else { const l = b.l * k; for (const [c, q] of [[INK, 0.05], [b.h ? '#ffd25a' : '#f5b638', 0.03]]) { x.strokeStyle = c; x.lineWidth = q * k; x.lineCap = 'butt'; const z = c === INK ? 1 : 0; x.beginPath(); x.moveTo(px - Math.cos(b.g) * z, py - Math.sin(b.g) * z); x.lineTo(px + Math.cos(b.g) * (l + z), py + Math.sin(b.g) * (l + z)); x.stroke(); } } }
      if (!hit) for (const j of [-0.34, 0.05, 0.4]) { const a = cx + j * w, b = top - 0.24 * k, u = reduce ? 0.4 : (t * 0.35 + j * 3 + 9) % 1; x.strokeStyle = `rgba(255,255,255,${0.55 * Math.sin(u * Math.PI)})`; x.lineWidth = Math.max(1.6, 0.03 * k); x.lineCap = 'round'; x.beginPath(); x.moveTo(a, b - u * 0.16 * k); x.bezierCurveTo(a + 0.08 * k, b - (0.08 + u * 0.16) * k, a - 0.08 * k, b - (0.16 + u * 0.16) * k, a, b - (0.25 + u * 0.16) * k); x.stroke(); }
    } else {
      const ring = (y0, y1, c) => { const b = (y1 - y0) / 2; x.beginPath(); x.moveTo(cx - w, y0); x.bezierCurveTo(cx - w - b * 1.3, y0, cx - w - b * 1.3, y1, cx - w * 0.98, y1); x.bezierCurveTo(cx - w * 0.6, y1 + ry * 1.05, cx + w * 0.6, y1 + ry * 1.05, cx + w * 0.98, y1); x.bezierCurveTo(cx + w + b * 1.3, y1, cx + w + b * 1.3, y0, cx + w, y0); x.bezierCurveTo(cx + w * 0.62, y0 + ry * 1.22, cx - w * 0.62, y0 + ry * 1.22, cx - w, y0); x.closePath(); x.fillStyle = c; x.fill(); x.strokeStyle = INK; x.lineWidth = e; x.stroke();  };
      ring(floor - 0.1 * k, floor + 0.01 * k, '#e2543f'); ring(floor - 0.2 * k, floor - 0.09 * k, '#fff6e3'); ring(floor - 0.29 * k, floor - 0.18 * k, '#2f8fd0');
      if (hit) { x.fillStyle = '#7a4322'; x.strokeStyle = INK; x.lineWidth = e * 0.7; for (const [a, l] of [[-0.55, 0.13], [-0.12, 0.2], [0.35, 0.1], [0.62, 0.16]]) { const px = cx + a * w, py = floor - 0.26 * k + ry * 0.86 * Math.sqrt(1 - a * a) * 0.9; x.beginPath(); x.moveTo(px - 0.05 * k, py); x.lineTo(px - 0.035 * k, py + l * k); x.arc(px, py + l * k, 0.035 * k, Math.PI, 0, true); x.lineTo(px + 0.05 * k, py); x.closePath(); x.fill(); x.stroke(); } }
    }
  }
  const DROPS = (() => { const r = rand(11); return Array.from({ length: 34 }, (_, i) => ({ a: (r() - 0.5) * 2, u: 2.1 + 2.3 * r(), t: i % 4 ? i % 5 ? 'g' : 'c' : 'f', r: 0.022 + 0.03 * r(), w: r() * 6 })); })();
  function splash(x, cx, floor, k, t) {
    if (t < 0 || t > 1.4) return; const e = clamp(k * 0.014, 1, 1.8); if (t < 0.32) { const u = t / 0.32, h = 0.55 * Math.sin(u * Math.PI) * k; x.fillStyle = '#7a4322'; x.strokeStyle = INK; x.lineWidth = e; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(cx + s * 0.2 * k, floor - 0.2 * k); x.quadraticCurveTo(cx + s * 0.44 * k, floor - 0.3 * k - h, cx + s * (0.62 + 0.2 * u) * k, floor - 0.28 * k - h); x.quadraticCurveTo(cx + s * 0.6 * k, floor - 0.3 * k - h * 0.5, cx + s * 0.58 * k, floor - 0.2 * k); x.closePath(); x.fill(); x.stroke(); } }
    for (const d of DROPS) { const px = cx + (d.a * 0.4 + d.a * 1.25 * t) * k, py = floor - (0.3 + d.u * t - 4.9 * t * t) * k; if (py > floor + 0.1 * k) continue; x.save(); x.translate(px, py); x.rotate(d.w + t * 7 * d.a); x.strokeStyle = INK; x.lineWidth = e; x.beginPath(); if (d.t === 'f') { x.rect(-0.07 * k, -0.018 * k, 0.14 * k, 0.036 * k); x.fillStyle = '#ffd25a'; } else { x.arc(0, 0, (d.t === 'c' ? 0.04 : d.r) * k, 0, TAU); x.fillStyle = d.t === 'c' ? '#fff3cf' : '#7a4322'; } x.stroke(); x.fill(); x.restore(); }
  }

  /* ---- the gym. Painted once, in flat tones close to each other, with no outlines, so that the teams, the rope and the pool stand out: a block wall, a balcony, wall pads and a wooden floor ---- */
  function gym(g, L) {
    const { W, H, floor, k, strip, nar } = L, base = floor - 0.34 * k, pad = base - 1.42 * k, rail = pad - 0.12 * k, r = rand(3);
    g.fillStyle = '#a9c1cd'; g.fillRect(0, 0, W, base); g.fillStyle = '#a0b9c6'; const bh = 0.2 * k; for (let y = rail - bh, i = 0; y > strip - bh; y -= bh, i++) for (let a = (i % 2) * 0.22 * k - 0.44 * k; a < W; a += 0.44 * k) if (r() < 0.24) { rr(g, a + 1.5, y + 1.5, 0.44 * k - 3, bh - 3, 2); g.fill(); }
    /* a string of pennants */
    { const n = nar ? 14 : 22, col = ['#c9705f', '#d0ae5f', '#4f86a6', '#5f9a80'], y = u => strip + 4 + Math.sin(u * Math.PI * 2 % Math.PI) * 0.16 * k; for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, a = W * u, z = W / n * 0.34; g.beginPath(); g.moveTo(a - z, y(u - 0.34 / n)); g.lineTo(a + z, y(u + 0.34 / n)); g.lineTo(a, y(u) + z * 2); g.closePath(); g.fillStyle = col[i % 4]; g.fill(); } g.strokeStyle = '#5f7f92'; g.lineWidth = 1.6; g.beginPath(); for (let i = 0; i <= 80; i++) g[i ? 'lineTo' : 'moveTo'](W * i / 80, y(i / 80)); g.stroke(); }
    /* wall pads: two flat tones, side by side */
    { const w = 0.9 * k; let i = 0; for (let a = (W / 2) % w - w; a < W; a += w, i++) { g.fillStyle = i % 2 ? '#4a7f9f' : '#4f86a6'; g.fillRect(a, pad, w + 1, base - pad); } } g.fillStyle = '#35566b'; g.fillRect(0, base - 0.06 * k, W, 0.06 * k);
    /* the floor: one flat colour, a white line, and short seams between the boards */
    g.fillStyle = '#b98a58'; g.fillRect(0, base, W, H - base); g.fillStyle = '#b08150'; g.fillRect(0, base, W, 0.08 * k);
    for (let y = base + 0.27 * k, i = 0; y < H; y += (0.1 + 0.02 * i) * k, i++) for (let a = -r() * 2 * k; a < W; a += (0.7 + 1.7 * r()) * k) { g.strokeStyle = r() < 0.7 ? '#a67848' : '#c69966'; g.lineWidth = 1.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(a, y); g.lineTo(a + (0.25 + 0.5 * r()) * k, y); g.stroke(); }
    g.fillStyle = '#e6dccb'; g.fillRect(0, base + 0.125 * k, W, 0.05 * k);
  }
  /* students on the balcony, in one quiet colour so that the teams stand out */
  const FANS = (() => { const r = rand(21); return Array.from({ length: 34 }, (_, i) => ({ x: (i + 0.25 + 0.5 * r()) / 34, h: r(), k: Math.floor(r() * 5), p: r() * 6, up: r() > 0.45 })); })();
  function crowd(x, L, t) {
    const { W, floor, k, nar } = L, base = floor - 0.34 * k, pad = base - 1.42 * k, z = 0.125 * k, n = nar ? 17 : 34, bw = nar ? 66 : 104; x.save(); x.lineJoin = x.lineCap = 'round';
    for (let i = 0; i < n; i++) { const f = FANS[i], a = (nar ? (i + 0.5) / n : f.x) * W; if (Math.abs(a - W / 2) < bw) continue; const hop = t && !reduce ? Math.abs(Math.sin(t * 6 + f.p)) * z * 0.8 : 0, y = pad - (0.42 + 0.1 * f.h) * k - hop, c = i % 2 ? '#7f9dae' : '#7393a6', d = '#557589'; x.fillStyle = c; x.strokeStyle = d; x.lineWidth = 1.5;
      if (t && f.up) { x.lineWidth = z * 0.62; x.strokeStyle = d; x.beginPath(); for (const s of [-1, 1]) { x.moveTo(a + s * z * 1.1, y + z * 1.9); x.lineTo(a + s * z * 1.7, y - z * 1.1); } x.stroke(); x.lineWidth = 1.5; }
      x.beginPath(); x.moveTo(a - z * 1.6, pad); x.quadraticCurveTo(a - z * 1.6, y + z * 1.2, a, y + z * 1.1); x.quadraticCurveTo(a + z * 1.6, y + z * 1.2, a + z * 1.6, pad); x.closePath(); x.fill(); x.beginPath(); x.arc(a, y, z, 0, TAU); x.fillStyle = '#c0d1da'; x.fill();
      x.fillStyle = d; x.beginPath(); if (f.k === 0) { x.arc(a, y - z * 0.1, z * 1.06, Math.PI, 0); x.fill(); x.fillRect(a - z * 1.1, y - z * 0.25, z * 2.2, z * 0.34); x.beginPath(); x.arc(a, y - z * 1.25, z * 0.3, 0, TAU); } else if (f.k === 1) { x.arc(a, y, z * 1.12, Math.PI * 0.9, Math.PI * 0.1); x.rect(a - z * 1.14, y - z * 0.1, z * 0.5, z * 1.3); x.rect(a + z * 0.64, y - z * 0.1, z * 0.5, z * 1.3); } else if (f.k === 2) for (const [u, v] of [[-0.8, -0.4], [-0.3, -0.9], [0.35, -0.9], [0.85, -0.35]]) { x.moveTo(a + u * z, y + v * z); x.arc(a + u * z, y + v * z, z * 0.48, 0, TAU); } else x.arc(a, y - z * 0.08, z * 1.08, Math.PI * 1.02, -Math.PI * 0.02); x.fill();
      x.fillStyle = d; x.beginPath(); for (const s of [-0.36, 0.36]) x.arc(a + s * z, y + z * 0.16, Math.max(0.8, z * 0.11), 0, TAU), x.closePath(); x.fill(); x.strokeStyle = d; x.lineWidth = 1.2; x.beginPath(); x.arc(a, y + z * 0.34, z * 0.34, 0.15 * Math.PI, 0.85 * Math.PI); x.stroke(); }
    /* the rail */
    const y = pad - 0.2 * k; x.fillStyle = '#8ba6b5'; x.fillRect(0, y + 0.02 * k, W, 0.18 * k + 1); x.strokeStyle = '#7893a3'; x.lineWidth = 1.2; x.beginPath(); for (let a = 0.2 * k; a < W; a += 0.45 * k) { x.moveTo(a, y); x.lineTo(a, pad); } x.stroke(); x.fillStyle = '#3b6a88'; x.fillRect(0, y - 0.03 * k, W, 0.06 * k); x.restore();
  }
  function board(x, L, b, t) {
    const { W, nar, strip, floor, k } = L, pad = floor - 1.76 * k, w = nar ? 126 : 196, y = strip + (nar ? 8 : 14), h = Math.min(nar ? 62 : 96, pad - 0.24 * k - y - 4), a = W / 2 - w / 2; b.box = [a, y, w, h]; L.bb = b; L.bt = t;
    x.lineJoin = 'round'; x.strokeStyle = '#35566b'; x.lineWidth = 4; x.beginPath(); for (const s of [0.25, 0.75]) { x.moveTo(a + w * s, strip); x.lineTo(a + w * s, y); } x.stroke(); rr(x, a, y, w, h, 9); x.fillStyle = '#23344a'; x.fill(); x.strokeStyle = INK; x.lineWidth = 2.4; x.stroke(); rr(x, a + 6, y + h * 0.4, w - 12, h * 0.6 - 6, 5); x.fillStyle = '#0c1522'; x.fill();
    txt(x, b.top, W / 2, y + h * 0.215, { a: 'center', s: nar ? 13 : 17, w: 800, c: '#fff' }); const on = b.ring && !reduce; txt(x, b.low + (b.time ? ' s' : ''), W / 2, y + h * 0.4 + (h * 0.6 - 6) / 2 + 1, { a: 'center', s: nar ? 19 : 30, w: 800, c: b.ring ? '#ffe04a' : '#ff9b3d' });
    if (b.time) for (const s of [-1, 1]) { x.save(); x.translate(W / 2 + s * (w / 2 + (nar ? 15 : 22)), y + (nar ? 10 : 14)); if (on) x.rotate(Math.sin(t * 38) * 0.28); const z = nar ? 0.8 : 1.15; x.scale(z, z); Game.path && (x.fillStyle = b.ring ? '#ffd84a' : '#d9a93a'); const p = Game.path('M-10 16Q-8 12 -8 5Q-8 -4 0 -5Q8 -4 8 5Q8 12 10 16Z'), c = Game.path('M-3 17A3.4 3.4 0 0 0 3.6 17Z'); x.strokeStyle = INK; x.lineWidth = 1.8; x.fill(c); x.stroke(c); x.fill(p); x.stroke(p); x.restore(); }
  }
  /* ---- marks on the floor ---- */
  const skids = (x, l, b, floor, k, o, n) => { x.save(); x.lineWidth = Math.max(1.8, 0.035 * k); x.lineCap = 'round'; for (let j = 0; j < n; j++) for (const u of [0.1, 0.3]) { const a = b + o * (j * 0.76 + u) * k; x.strokeStyle = '#6b4a2b'; x.beginPath(); x.moveTo(a, floor + 1.5); x.lineTo(a + o * l, floor + 1.5); x.stroke(); } x.restore(); };
  const puff = (x, px, floor, k, o, t, a) => { for (let i = 0; i < 2; i++) { const u = (t + i / 2) % 1, r = (0.03 + 0.07 * u) * k, cx = px + o * (0.05 + 0.3 * u) * k * 0.6, cy = floor - (0.03 + 0.1 * u) * k; x.globalAlpha = (1 - u) * a; x.fillStyle = '#fff6e6'; x.strokeStyle = INK; x.lineWidth = 1.2; x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.moveTo(cx + r * 1.7, cy + r * 0.3); x.arc(cx + r, cy + r * 0.3, r * 0.7, 0, TAU); x.stroke(); x.fill(); x.globalAlpha = 1; } };
  /* how far Mr. Li's front shoes are from the pool */
  function span(x, L, d, t, dim) {
    const { cx, k, floor, nar } = L, a = cx + 0.62 * k, b = a + d * k, y = floor + (nar ? 13 : 21), gp = nar ? 25 : 29; if (dim) return; for (const [c, w] of [[INK, 5.5], ['#fff', 2.2]]) { x.strokeStyle = c; x.lineWidth = w; x.lineCap = 'round'; x.beginPath(); x.moveTo(a, y - 6); x.lineTo(a, y + 6); x.moveTo(b, y - 6); x.lineTo(b, y + 6); x.moveTo(a, y); x.lineTo((a + b) / 2 - gp, y); x.moveTo((a + b) / 2 + gp, y); x.lineTo(b, y); x.stroke(); } Game.label(x, t, (a + b) / 2, y, { s: nar ? 14 : 17, e: INK });
  }
  /* ---- the simulation's gym: a calm dark wall with quiet pads, a wooden floor like the one on the friction page, and tape on it. line: metres from the middle to each team's line ---- */
  function plain(g, L, line) {
    const { W, H, floor, k, cx } = L, base = floor - 0.16 * k; Kit.back(g, W, H); const sky = g.createLinearGradient(0, 0, 0, base); sky.addColorStop(0, '#111c31'); sky.addColorStop(1, '#1d3152'); g.fillStyle = sky; g.fillRect(0, 0, W, base);
    g.strokeStyle = 'rgba(140,170,220,.06)'; g.lineWidth = 1; g.beginPath(); for (let i = 32.5; i < W; i += 32) { g.moveTo(i, 0); g.lineTo(i, base); } for (let j = 32.5; j < base; j += 32) { g.moveTo(0, j); g.lineTo(W, j); } g.stroke();
    { const w = 1.1 * k, top = base - 1.25 * k; for (let a = cx % w - w, i = 0; a < W; a += w, i++) { g.fillStyle = i % 2 ? '#1b2c49' : '#1e3150'; g.fillRect(a, top, w + 1, base - top); } g.fillStyle = '#2b4166'; g.fillRect(0, top, W, 2); }
    g.fillStyle = '#8a5a32'; g.fillRect(0, base, W, H - base); g.fillStyle = '#b9824f'; g.fillRect(0, base, W, 0.36 * k); g.strokeStyle = '#8a5a32'; g.lineWidth = 1.6; g.beginPath(); for (let a = cx % 46 - 46, i = 0; a < W + 40; a += 46, i++) { g.moveTo(a, base + 2); g.lineTo(a - 8, base + 0.36 * k - 1); } g.stroke();
    /* tape: the middle in white, each team's line in its own colour */
    const tape = (a, w, c) => { g.beginPath(); g.moveTo(cx + a * k - w / 2, base + 1); g.lineTo(cx + a * k + w / 2, base + 1); g.lineTo(cx + a * k * 1.03 + w * 0.65, base + 0.36 * k); g.lineTo(cx + a * k * 1.03 - w * 0.65, base + 0.36 * k); g.closePath(); g.fillStyle = c; g.fill(); };
    const w = Math.max(4, 0.07 * k); tape(0, w, '#f4f7fb'); tape(-line, w, Kit.C.OR); tape(line, w, Kit.C.CY); g.fillStyle = '#e8eef7'; g.fillRect(0, base - 1, W, 2);
  }
  return { edges, plain, TEAMS, legs, high, INK, TEN, STA, KIN, POSE, CAST, blend, stepping, running, person, shoe, rope, pool, splash, gym, crowd, board, skids, puff, span, arrow, vec, sub };
})();
