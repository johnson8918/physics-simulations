/* Drawings for the bungee jump page. Load after kit.js and game.js. Flat colours and dark outlines, like the wave games.
   People and things are in metres (k pixels to a metre), measured up from the shoes. The whole-bridge picture uses a larger k
   for people than for heights, so that they can be seen; the close-up uses one scale for everything. */
const Bungee = (() => {
  const { TAU, clamp, mix, txt, rr, reduce } = Kit, INK = '#14202e', RAD = Math.PI / 180, FONT = '"Hanken Grotesk",system-ui,sans-serif';
  const HARN = 1.1, TALL = 1.72; /* the harness clip and the top of the hair, above the shoes */
  const FG = '#ffb52e', FX = '#46e08b';
  const dark = (c, q = 0.78) => '#' + [1, 3, 5].map(i => Math.round(parseInt(c.slice(i, i + 2), 16) * q).toString(16).padStart(2, '0')).join('');
  const rand = n => { let s = n * 7919 + 13; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; };
  const edge = k => clamp(k * 0.02, 1.2, 3);
  /* [path in metres, fill, outline, outline width in metres (or a line width for a line)] */
  const art = (x, list, k) => { x.lineJoin = x.lineCap = 'round'; const e = edge(k) / k; for (const [d, fill, col, w] of list) { const p = Game.path(d); if (fill) { x.fillStyle = fill; x.fill(p); } if (col) { x.strokeStyle = col; x.lineWidth = w ? Math.max(w, 0.7 / k) : e; x.stroke(p); } } };
  const at = (x, px, py, k, fn, turn = 0, flip = 1) => { x.save(); x.translate(px, py); if (turn) x.rotate(turn); x.scale(k * flip, k); fn(); x.restore(); };

  /* ---- words and arrows with a dark edge, clear on any background ---- */
  const edged = (x, t, px, py, s, c) => { x.font = '800 ' + s + 'px ' + FONT; x.textAlign = 'left'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = 4.5; x.strokeStyle = INK; x.strokeText(t, px, py); x.fillStyle = c; x.fillText(t, px, py); };
  const wid = (x, t, s) => { x.font = '800 ' + s + 'px ' + FONT; return x.measureText(t).width; };
  /* a force: a letter with an arrow over it and a subscript, centred on px */
  function vec(x, t, sub, px, py, c, s) {
    const z = Math.round(s * 0.74), w1 = wid(x, t, s), w2 = wid(x, sub, z), a = px - (w1 + w2) / 2, ay = py - s * 0.64; edged(x, sub, a + w1 + 1, py + s * 0.32, z, c); edged(x, t, a, py, s, c);
    for (const [col, w] of [[INK, 4.6], [c, 1.7]]) { x.strokeStyle = col; x.lineWidth = w; x.lineJoin = x.lineCap = 'round'; x.beginPath(); x.moveTo(a + 1, ay); x.lineTo(a + w1 - 1, ay); x.moveTo(a + w1 - 4, ay - 3); x.lineTo(a + w1, ay); x.lineTo(a + w1 - 4, ay + 3); x.stroke(); }
  }
  /* a letter with a subscript; returns where it ends */
  const sub = (x, a, b, px, py, s, c) => { x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillStyle = c; x.font = '800 ' + s + 'px ' + FONT; x.fillText(a, px, py); const w = x.measureText(a).width; if (!b) return px + w; x.font = '800 ' + Math.round(s * 0.74) + 'px ' + FONT; x.fillText(b, px + w + 1, py + s * 0.3); return px + w + 1 + x.measureText(b).width; };
  /* an upright arrow */
  function arrow(x, px, y0, y1, c, w) {
    const L = Math.abs(y1 - y0), d = Math.sign(y1 - y0), h = Math.min(6 + w * 1.9, L * 0.7), a = h * 0.62; if (L < 2) return; x.beginPath(); x.moveTo(px - w / 2, y0); x.lineTo(px - w / 2, y1 - d * h); x.lineTo(px - a, y1 - d * h); x.lineTo(px, y1); x.lineTo(px + a, y1 - d * h); x.lineTo(px + w / 2, y1 - d * h); x.lineTo(px + w / 2, y0); x.closePath();
    x.lineJoin = 'round'; x.strokeStyle = INK; x.lineWidth = 4; x.stroke(); x.fillStyle = c; x.fill();
  }
  /* an upright measure with a bar at each end, broken where its words stand */
  function span(x, px, y0, y1, words, s, c = '#fff', ends = 6, where = 0.5) {
    const m = y0 + (y1 - y0) * where, g = words ? s * 0.8 : 0, room = y1 - y0 > 2 * g + 14; for (const [col, w] of [[INK, 5], [c, 2]]) { x.strokeStyle = col; x.lineWidth = w; x.lineCap = 'round'; x.beginPath(); x.moveTo(px - ends, y0); x.lineTo(px + ends, y0); x.moveTo(px - ends, y1); x.lineTo(px + ends, y1); if (room) { x.moveTo(px, y0); x.lineTo(px, m - g); x.moveTo(px, m + g); x.lineTo(px, y1); } else if (!words) { x.moveTo(px, y0); x.lineTo(px, y1); } x.stroke(); }
    if (words) edged(x, words, px - wid(x, words, s) / 2, m, s, c);
  }

  /* ---- Mr. Li ---- */
  /* a pose, seen from the front. aL, aR: ankles. arms: [left upper arm, left elbow, right upper arm, right elbow] in degrees. An upper arm is measured
     outward from hanging straight down (0 down, 90 level, 180 up). An elbow is the turn of the forearm after it, on outward and up (+) or in toward the
     body (-). The two bones never change length, so an arm can only turn. toe: pointed down (1) or flat (0), up: how much higher his body is with
     straight legs, kn: knees out (1) or in (-1), nod: head tilt in degrees */
  const pose = (aL, aR, arms, kn, toe, up, nod) => ({ lean: 0, up, aLx: aL[0], aLy: aL[1], aRx: aR[0], aRy: aR[1], sL: arms[0], eL: arms[1], sR: arms[2], eR: arms[3], kn, toe, nod });
  const POSE = {
    scared: pose([-0.13, 0.09], [0.13, 0.09], [21, -13, 21, -13], -0.4, 0, 0, 0), /* stiff, arms at his sides */
    crouch: pose([-0.13, 0.09], [0.13, 0.09], [40, -8, 40, -8], 1, 0, 0, 0),
    fall: pose([-0.27, 0.27], [0.2, 0.19], [112, 44, 112, 44], 1, 0.6, 0, 0),
    long: pose([-0.085, 0.165], [0.085, 0.165], [50, -14, 50, -14], 1, 1, 0.088, 0),
    cheer: pose([-0.085, 0.165], [0.09, 0.175], [142, 14, 142, 14], 1, 1, 0.08, 0),
    limp: pose([-0.095, 0.165], [0.1, 0.185], [17, -10, 17, -10], 1, 1, 0.088, 6),
    soak: pose([-0.11, 0.165], [0.115, 0.18], [54, -36, 54, -36], 1, 0.9, 0.088, 0),
  };
  /* from the shoulder: elbow and wrist of one arm, s: -1 left, 1 right on the picture */
  const UP = 0.27, FORE = 0.235, SHO = [0.194, 1.204];
  const reach = (P, s) => { const a = (s < 0 ? P.sL : P.sR) * RAD, b = a + (s < 0 ? P.eL : P.eR) * RAD, p = [s * SHO[0], SHO[1]], e = [p[0] + s * UP * Math.sin(a), p[1] - UP * Math.cos(a)]; return { p, e, w: [e[0] + s * FORE * Math.sin(b), e[1] - FORE * Math.cos(b)], b }; };
  const blend = (a, b, u) => { const o = {}; for (const i in a) o[i] = mix(a[i], b[i], u); return o; };
  const joint = (a, b, p, q, z) => { const dx = b[0] - a[0], dy = b[1] - a[1], r = Math.min(Math.hypot(dx, dy), p + q - 1e-4), th = Math.atan2(dy, dx) + z * Math.acos(clamp((p * p + r * r - q * q) / (2 * p * r || 1), -1, 1)); return [a[0] + p * Math.cos(th), a[1] + p * Math.sin(th)]; };
  /* a rounded shape along p with widths w, g wider all round, in the colour already set */
  let X = null; const limb0 = (p, w, g) => { const x = X; x.beginPath(); p.forEach(([a, b], i) => { const r = w[i] / 2 + g; x.moveTo(a + r, b); x.arc(a, b, r, 0, TAU); if (i < p.length - 1) { const [c, d] = p[i + 1], l = Math.hypot(c - a, d - b) || 1, u = -(d - b) / l, v = (c - a) / l, t = w[i + 1] / 2 + g; x.moveTo(a + u * r, b + v * r); x.lineTo(a - u * r, b - v * r); x.lineTo(c - u * t, d - v * t); x.lineTo(c + u * t, d + v * t); x.closePath(); } }); x.fill('nonzero'); };
  function limb(x, p, w, col, e) {
    const go = g => { x.beginPath(); p.forEach(([a, b], i) => { x.moveTo(a + w[i] / 2 + g, b); x.arc(a, b, w[i] / 2 + g, 0, TAU); if (i < p.length - 1) { const [c, d] = p[i + 1], l = Math.hypot(c - a, d - b) || 1, u = -(d - b) / l, v = (c - a) / l, r = w[i] / 2 + g, s = w[i + 1] / 2 + g; x.moveTo(a + u * r, b + v * r); x.lineTo(a - u * r, b - v * r); x.lineTo(c - u * s, d - v * s); x.lineTo(c + u * s, d + v * s); x.closePath(); } }); x.fill('nonzero'); };
    x.fillStyle = INK; go(e); x.fillStyle = col; go(0);
  }
  const SKIN = '#f0bd93', SHIRT = '#ffc93c', JEANS = '#3f62a0', SHOE = '#8a4f28', STRAP = '#2d4f86', HAIR = '#1b1d26';
  const BODY = 'M-.16 -.83Q-.176 -1 -.205 -1.12Q-.262 -1.24 -.176 -1.285Q-.1 -1.312 -.07 -1.312Q0 -1.262 .07 -1.312Q.1 -1.312 .176 -1.285Q.262 -1.24 .205 -1.12Q.176 -1 .16 -.83Q0 -.8 -.16 -.83Z';
  const HAIRS = {
    dry: [['M-9.4 1.6Q-11.6 -3.4 -10.6 -7.6Q-8.8 -13.4 -2.4 -13.8Q3.6 -15.6 8 -12Q11.8 -8.8 10.6 -3.4L9.4 1.6Q9 -1.6 7.9 -4.4L5.6 -3.2L3.3 -5.8L.8 -3.4L-1.8 -5.8L-4.3 -3.2L-6.7 -5Q-8.7 -2.6 -9.4 1.6Z', 1], ['M-7.6 -7Q-5.6 -11 -1 -11.6M-2 -8.4Q1 -11.6 5.4 -11.4M4.4 -8Q6.6 -9.6 8.6 -8.6', 0]],
    up: [['M-9.4 1.6Q-11 -4 -10.8 -8L-12.6 -15.6L-7.4 -13L-6.2 -21L-2.4 -14.6L1 -22.6L3.4 -14.6L8 -20.4L8.4 -12.8L12.8 -15Q11.6 -6 9.4 1.6Q9 -1.6 7.9 -4.4L5.6 -3.4L3.3 -6L.8 -4L-1.8 -6L-4.3 -3.4L-6.7 -5Q-8.7 -2.6 -9.4 1.6Z', 1], ['M-7 -8L-8.6 -12.6M-3.4 -9.4L-4.8 -16.6M1 -9.8L1 -18M5.4 -9.4L6.4 -16', 0]],
wet: [['M-9.7 1.2Q-11.2 -4 -9.8 -7.6Q-7.2 -11.8 0 -12Q7.2 -11.8 9.8 -7.6Q11.2 -4 9.7 1.2Q10.6 4.4 9.6 6.6Q8.2 4.6 8.4 .8Q8.2 -2.4 6.8 -4.6Q6.8 -2.4 5.4 -.6Q5 -3 3.6 -4.6Q3.2 -2.6 1.6 -1.4Q1.6 -3.6 .4 -5.2Q-.8 -3.4 -2.6 -2.6Q-2.4 -4.2 -3 -5.2Q-4.2 -2.6 -6 -1.2Q-6 -3.4 -6.6 -4.8Q-8.2 -2.4 -8.4 .8Q-8.2 4.6 -9.6 6.6Q-10.6 4.4 -9.7 1.2Z', 1], ['M-7.4 -6Q-6.4 -9 -3.6 -9.8M-2.6 -7.2Q-.4 -9.8 2.6 -9.6M4.4 -7Q6.4 -8.6 7.8 -6.6', 0]],
  };
  /* face: { c: how full his cheeks are, turn: 0 facing us, 1 turned to the left, tip: chin up, 0 to 1, run: water on his chin, 0 to 1 } */
  const CALM = { c: 0, turn: 0, tip: 0, run: 0 };
  /* the perch that comes along for the ride. PERCH: where it lies on his head, on the head's scale. f: { turn (radians), sq (squash), wag (tail) } */
  const PERCH = [0.6, -13.4];
  function perch(E, x, f) { x.translate(0, 4.4); x.rotate(f.turn || 0); x.scale(1 + (f.sq || 0), 1 - (f.sq || 0)); x.translate(0, -4.4); const w = 3 * (f.wag || 0); E([[`M7.6 0L13.6 ${-5 + w}Q12.4 ${w * 0.6} 13.8 ${4.4 + w}Z`, '#f08a35', INK, 0.9], ['M-3.4 -4.4Q0 -9 4.6 -4.2Z', '#f08a35', INK, 0.9], ['M-10 .8Q-6 -5.6 1 -5.2Q6 -4.6 8.8 0Q5.4 4.4 0 4.4Q-6.6 4.6 -10 .8Z', '#f2c84b', INK, 1.1], ['M-2.4 -5L-3 .4M1 -5L.6 .8M4.4 -3.8L4.2 .6', 0, '#8a6a1e', 1.4], ['M-7.6 -1.2A1 1 0 1 0 -5.6 -1.2A1 1 0 1 0 -7.6 -1.2Z', '#fff', INK, 0.8], ['M-9.4 1.4L-7.2 1.6', 0, INK, 0.8]]); }
  /* the same fish on its own, in the river or in the air: its middle at (a, b), k pixels to a metre */
  function swim(x, a, b, k, f) { const r = 0.175 * k, e = edge(k) * 10 / r; x.save(); x.translate(a, b); x.scale(r / 10, r / 10); x.lineJoin = x.lineCap = 'round'; perch(list => { for (const [d, fill, col, w = e] of list) { const p = Game.path(d); if (fill) { x.fillStyle = fill; x.fill(p); } if (col) { x.strokeStyle = col; x.lineWidth = w; x.stroke(p); } } }, x, f); x.restore(); }
  function head(x, cx, cy, r, tilt, o) {
    const m = o.mood, F = o.face || CALM, T = F.turn, e = edge(r / 0.175) * 10 / r, z = Math.max(1, 5.5 / r); x.save(); x.translate(cx, cy); x.rotate(tilt * RAD); x.scale(r / 10, r / 10); x.lineJoin = x.lineCap = 'round';
    const E = list => { for (const [d, fill, col, w = e] of list) { const p = Game.path(d); if (fill) { x.fillStyle = fill; x.fill(p); } if (col) { x.strokeStyle = col; x.lineWidth = w; x.stroke(p); } } };
    for (const s of [-1, 1]) { x.save(); x.translate((s < 0 ? 2.2 : -0.9) * T, 0); x.scale(s, 1); E([['M8.2 -1.4Q11.8 -2.6 11.8 1Q11.6 4.6 8.4 4.2Z', SKIN, INK], ['M9.4 .2Q10.6 .4 10 2.4', 0, '#b97b50', 0.9]]); x.restore(); }
    const jaw = m === 'wow' ? 1.6 : m === 'breath' ? 1.1 : 0, ck = F.c;
    if (ck > 0.02) { const a = 9.2 + 3.1 * ck, b = 6.4 + 1.6 * ck; E([[`M-9 -3Q-9.3 -.6 -9.2 ${1.6 - 0.6 * ck}C${-a} ${2 - 0.4 * ck} ${-a - 0.2} ${7.6 + 0.4 * ck} ${-b} ${8.6 + 0.3 * ck}Q-4 ${10.6 - 0.5 * ck} 0 ${10.8 - 0.4 * ck}Q4 ${10.6 - 0.5 * ck} ${b} ${8.6 + 0.3 * ck}C${a + 0.2} ${7.6 + 0.4 * ck} ${a} ${2 - 0.4 * ck} 9.2 ${1.6 - 0.6 * ck}Q9.3 -.6 9 -3Q8.4 -10 0 -10Q-8.4 -10 -9 -3Z`, SKIN, INK]]); x.save(); x.globalAlpha *= ck; E([[`M${-a * 0.92} 4.9A2.1 1.7 0 1 0 ${-a * 0.92 + 4.2} 4.9A2.1 1.7 0 1 0 ${-a * 0.92} 4.9ZM${a * 0.92 - 4.2} 4.9A2.1 1.7 0 1 0 ${a * 0.92} 4.9A2.1 1.7 0 1 0 ${a * 0.92 - 4.2} 4.9Z`, '#f29a83']]); x.restore(); }
    else E([[`M-9 -3Q-9.4 5 -6.2 ${8 + jaw}Q-3.4 ${10.8 + jaw} 0 ${10.8 + jaw}Q3.4 ${10.8 + jaw} 6.2 ${8 + jaw}Q9.4 5 9 -3Q8.4 -10 0 -10Q-8.4 -10 -9 -3Z`, SKIN, INK]]);
    /* his eyes, glasses, nose and mouth move over together when he turns and lifts his chin */
    x.save(); x.translate(-1.7 * T, -1 * F.tip); x.scale(1 - 0.08 * T, 1);
    /* eyes first, then the glasses, then the hair over them */
    const eye = (s) => { x.save(); x.translate(s * 4.4, 0.5); if (o.mien) o.mien(E, 'eye', s, x); else if (m === 'wow') E([['M-2.7 0A2.7 2.9 0 1 0 2.7 0A2.7 2.9 0 1 0 -2.7 0Z', '#fff', INK, 0.9 * z], [`M-1.05 ${0.4}A1.05 1.15 0 1 0 1.05 ${0.4}A1.05 1.15 0 1 0 -1.05 ${0.4}Z`, INK]]);
      else if (m === 'scared' || m === 'full') E([['M-2.4 0A2.4 2.5 0 1 0 2.4 0A2.4 2.5 0 1 0 -2.4 0Z', '#fff', INK, 0.9 * z], ['M-1.1 1.1A1.1 1.1 0 1 0 1.1 1.1A1.1 1.1 0 1 0 -1.1 1.1Z', INK]]);
      else if (m === 'squeeze' || m === 'spit') { x.scale(s, 1); E([['M1.9 -1.6L-1.4 .3L1.9 2', 0, INK, 1.4 * z]]); }
      else if (m === 'breath') E([['M-2 .2Q0 1.9 2 .2', 0, INK, 1.4 * z]]);
      else if (m === 'glee') E([['M-2 .9Q0 -2 2 .9', 0, INK, 1.5 * z]]);
      else if (m === 'sad' || m === 'calm') E([['M-1.15 .6A1.15 1.3 0 1 0 1.15 .6A1.15 1.3 0 1 0 -1.15 .6Z', INK], ['M-2 -1Q0 -1.7 2 -1', 0, INK, 0.9 * z]]);
      else E([['M-1.9 -.5L1.9 -.5', 0, INK, 1.3 * z], ['M-1.1 .7A1.1 1.1 0 1 0 1.1 .7Z', INK]]); x.restore(); };
    eye(-1); eye(1);
    if (o.wet) { x.save(); x.rotate(9 * RAD); x.translate(0, 0.6); } E([['M-8.2 -2.7L-1 -2.7L-1 3.4L-8.2 3.4ZM1 -2.7L8.2 -2.7L8.2 3.4L1 3.4Z', 'rgba(255,255,255,.22)', INK, 1.5 * z], [`M-1 -.6Q0 -1.4 1 -.6M-8.2 -1L${-9.6 + 1.4 * T} -.4M8.2 -1L${9.6 + 1.6 * T} -.4`, 0, INK, 1.4 * z]]); if (o.wet) { E([['M-6.8 1.6A.8 1 0 1 0 -5.2 1.6A.8 1 0 1 0 -6.8 1.6ZM5.4 -.4A.7 .9 0 1 0 6.8 -.4A.7 .9 0 1 0 5.4 -.4Z', '#bfeaf8']]); x.restore(); }
    E([[T > 0.4 ? 'M-.6 3.4Q-2.6 4.8 -1.4 5.1Q-.4 5.4 .4 4.9' : 'M-.9 4.7Q0 5.6 1 4.6', 0, '#b97b50', 1.2]]);
    x.translate(MOUTH[0] * T, 0);
    /* mouths. On the calm picture (small is set) three of them are a little larger and plainer, so that they still read on a phone */
    const big = !!o.small, tiny = big && r < 15;
    if (o.mien) o.mien(E, 'mouth', 0, x); else if (m === 'full') E([['M-1.6 7.6Q0 6.9 1.6 7.6M-.9 8.7L.9 8.7', 0, INK, 1.2]]);
    else if (m === 'spit') E([['M-2.1 7.7A2.1 1.9 0 1 0 2.1 7.7A2.1 1.9 0 1 0 -2.1 7.7Z', '#dc8a72', INK, 1], ['M-1.1 7.7A1.1 1 0 1 0 1.1 7.7A1.1 1 0 1 0 -1.1 7.7Z', '#5b1d22'], ...(ck > 0.25 ? [[`M4.2 6.2Q5.2 7.8 4 9.2`, 0, '#b97b50', 1]] : [])]);
    else if (m === 'dribble') E([['M-2 7.2Q0 6.5 2 7.2Q1.6 9 0 9Q-1.6 9 -2 7.2Z', '#5b1d22', INK, 1]]);
    else if (m === 'breath') E([['M-2.1 7.9A2.1 2.4 0 1 0 2.1 7.9A2.1 2.4 0 1 0 -2.1 7.9Z', '#5b1d22', INK, 1], ['M-1.3 9.3Q0 8.2 1.3 9.3Q0 10.4 -1.3 9.3Z', '#e2685f']]);
    else if (m === 'wow') E([['M-3.6 7Q-3.4 5.6 0 5.6Q3.4 5.6 3.6 7Q3.8 11 0 11.2Q-3.8 11 -3.6 7Z', '#5b1d22', INK, 1], ['M-2.9 6.6Q0 5.9 2.9 6.6L2.6 7.4L-2.6 7.4Z', '#fff'], ['M-2 10Q0 8.4 2 10Q0 11 -2 10Z', '#e2685f']]);
    else if (m === 'calm') E([['M-1.9 7.7Q0 7.4 1.9 7.7', 0, INK, 1.2]]);
    else if (m === 'scared' && big) E([['M-3.8 7.6Q-2.5 6 -1.250 7.6Q0 9.100 1.250 7.6Q2.5 6 3.8 7.6', 0, INK, 1.4]]);
    else if (m === 'scared') E([['M-3 7.4Q-2 6.2 -1 7.4Q0 8.6 1 7.4Q2 6.2 3 7.4', 0, INK, 1.2]]);
    else if (m === 'squeeze' && big) E([['M-4.4 5.7L4.4 5.7L3.7 8.9L-3.7 8.9Z', '#fff', INK, 1], [tiny ? 'M-4 7.3L4 7.3' : 'M-1.5 5.7L-1.3 8.9M1.5 5.7L1.3 8.9M-4 7.3L4 7.3', 0, INK, tiny ? 0.5 : 0.45]]);
    else if (m === 'squeeze') E([['M-3.4 6.2L3.4 6.2L3 8.8L-3 8.8Z', '#fff', INK, 1.1], ['M-1.2 6.2L-1.1 8.8M1.2 6.2L1.1 8.8M-3.2 7.5L3.2 7.5', 0, INK, 0.7]]);
    else if (m === 'glee' && big) E([['M-4.9 5.5Q0 6.7 4.9 5.5Q4.2 9.6 0 9.7Q-4.2 9.6 -4.9 5.5Z', '#5b1d22', INK, 1], ['M-4.3 6Q0 7.1 4.3 6L3.7 7.5Q0 8.300 -3.7 7.5Z', '#fff']]);
    else if (m === 'glee') E([['M-4 5.9Q0 6.9 4 5.9Q3.6 9.8 0 9.9Q-3.6 9.8 -4 5.9Z', '#5b1d22', INK, 1.1], ['M-3.5 6.4Q0 7.2 3.5 6.4L3.1 7.5Q0 8.1 -3.1 7.5Z', '#fff']]);
    else if (m === 'sad') E([['M-2.6 8.4Q0 6.2 2.6 8.4', 0, INK, 1.3]]);
    else E([['M-2.4 7.8Q-1 7 0 7.4Q1.4 8 2.4 7.2', 0, INK, 1.3]]);
    if (F.run > 0.02) { x.globalAlpha *= Math.min(1, F.run * 1.6); E([['M-.9 8.6Q-1.5 9.8 -.8 11Q0 11.7 .5 10.8Q.7 9.8 .3 8.7Z', '#9fdff0', INK, 0.7]]); }
    x.restore();
    x.save(); x.translate(-0.5 * T, -0.3 * F.tip); for (const [d, f] of HAIRS[o.hair || 'dry']) E([[d, f ? HAIR : 0, f ? INK : '#5d6980', f ? e : 1.1]]); x.restore();
    if (m === 'scared') E([['M11.8 -8.6Q9.8 -5 11.4 -4.2Q13.4 -3.8 13.2 -5.8Z', '#bfe9ff', INK, 0.8]]);
    if (o.fish) { x.save(); x.translate(PERCH[0], PERCH[1]); perch(E, x, o.fish); x.restore(); }
    x.restore();
  }
  const MOUTH = [-1.1, 7.7]; /* the lips, on the head's own scale */
  /* where his lips (chin: the bottom of his chin) are, in metres from his shoes, x to the right and y up */
  const lips = (P, F, chin) => { const a = P.nod * RAD, u = (-1.7 + MOUTH[0] * 0.92) * F.turn, v = (chin ? 11.2 : MOUTH[1]) - F.tip, c = 0.0175; return [(u * Math.cos(a) - v * Math.sin(a)) * c, 1.495 + (P.up || 0) - (u * Math.sin(a) + v * Math.cos(a)) * c]; };
  /* a white sock shows between the shoe and the trouser leg, which ends in a straight hem d before the ankle */ 
  const cuffed = (x, kn, an, d, w, edge, e, draw) => { const l = Math.hypot(an[0] - kn[0], an[1] - kn[1]) || 1, u = (an[0] - kn[0]) / l, v = (an[1] - kn[1]) / l, P = (s, t) => [an[0] - u * s - v * t, an[1] - v * s + u * t], b = w * 0.8 + e; x.save(); x.beginPath(); x.rect(-1e4, -1e4, 2e4, 2e4); [P(d, -b), P(d, b), P(-3 * w, b), P(-3 * w, -b)].forEach((q, i) => x[i ? 'lineTo' : 'moveTo'](...q)); x.closePath(); x.clip('evenodd'); draw(); x.restore(); x.strokeStyle = edge; x.lineWidth = e; x.lineCap = 'butt'; x.beginPath(); x.moveTo(...P(d - e / 2, -w / 2 - e)); x.lineTo(...P(d - e / 2, w / 2 + e)); x.stroke(); x.lineCap = 'round'; };
  /* o: mood, hair ('dry', 'up', 'wet'), wet, load (0 to 1: how full the backpack is), umb (0: none, size of the umbrella), broken, part, plain (true: no harness), mien(E, part, side): draws his eyes ('eye', for each side) and mouth ('mouth') in place of a mood, for a face that changes smoothly */
  function man(x, px, py, k, P, o = {}) {
    X = x; const e = edge(k), hy = P.up || 0, S = q => [q[0] * k, -q[1] * k], wet = o.wet, top = wet ? dark(SHIRT, 0.82) : SHIRT, legs = wet ? dark(JEANS, 0.82) : JEANS;
    x.save(); x.translate(px, py); x.translate(0, -0.95 * k); x.rotate(P.lean * RAD); x.translate(0, 0.95 * k); x.lineJoin = x.lineCap = 'round';
    const M = list => { x.save(); x.scale(k, k); art(x, list, k); x.restore(); };
    /* the backpack, full of lab reports, seen past his shoulders */
    x.save(); x.translate(0, -hy * k);
    if (o.load !== undefined) { const u = o.load, w = 0.24 + 0.1 * u, t = -1.24, n = Math.round(2 + 5 * u); for (let i = 0; i < n; i++) { const j = ((i * 5) % 3 - 1) * 0.012, a = w * 0.98, y = t - 0.062 * (i + 1); M([[`M${-a + j} ${y}L${a + j} ${y}L${a + j} ${y + 0.07}L${-a + j} ${y + 0.07}Z`, i % 2 ? '#fffdf4' : '#e6dfcc', INK, e / k * 0.8]]); }
      M([[`M${-w} -.74Q${-w - 0.05} -1 ${-w} ${t + 0.02}Q0 ${t - 0.05} ${w} ${t + 0.02}Q${w + 0.05} -1 ${w} -.74Q0 -.68 ${-w} -.74Z`, wet ? '#8d5a1c' : '#b9772a', INK], [`M${-w - 0.02} ${t + 0.12}Q0 ${t + 0.05} ${w + 0.02} ${t + 0.12}`, 0, '#7d4c14', 0.018], [`M${-w - 0.015} -.88L${-w + 0.06} -.88M${w - 0.06} -.88L${w + 0.015} -.88`, 0, '#7d4c14', 0.018]]); }
    x.restore();
    /* one arm: sleeve, cuff, then a rounded hand with a thumb. It is one shape with one outline, and it runs into the shoulder of the shirt without a line between them */
    const arm = s => { const { p, e: el, w, b } = reach(P, s), f = [s * Math.sin(b), -Math.cos(b)], n = [s * Math.cos(b), Math.sin(b)], deg = b / RAD, q = clamp((deg - 27) / 22, -1, 1), J = (a, c) => S([w[0] + f[0] * a + n[0] * c, w[1] + f[1] * a + n[1] * c]);
      const hand = g => { limb0([J(0.01, 0), J(0.05, 0), J(0.082, 0)], [0.08 * k, 0.112 * k, 0.09 * k], g); limb0([J(0.022, 0.03 * q), J(0.052, 0.066 * q)], [0.046 * k, 0.04 * k], g); };
      x.fillStyle = INK; hand(e); x.fillStyle = SKIN; hand(0); if (k > 40 && Math.abs(q) > 0.5) { x.strokeStyle = '#b97b50'; x.lineWidth = Math.max(1, e * 0.6); x.beginPath(); x.moveTo(...J(0.034, 0.02 * q)); x.lineTo(...J(0.058, 0.036 * q)); x.stroke(); }
      const pts = [p, el, w].map(S), W = [0.122 * k, 0.106 * k, 0.09 * k]; limb(x, pts, W, top, e);
      x.save(); x.beginPath(); x.arc(...pts[2], W[2] / 2, 0, TAU); { const [ax, ay] = J(-0.036, -0.06), [bx, by] = J(-0.036, 0.06), [cx, cy] = J(0.08, 0.06), [dx, dy] = J(0.08, -0.06); x.beginPath(); x.moveTo(ax, ay); x.lineTo(bx, by); x.lineTo(cx, cy); x.lineTo(dx, dy); x.closePath(); x.clip(); } x.fillStyle = dark(top, 0.78); limb0([pts[1], pts[2]], [W[1], W[2]], 0); x.restore();
      x.save(); x.beginPath(); x.scale(k, k); x.clip(Game.path(BODY)); x.scale(1 / k, 1 / k); x.fillStyle = top; x.beginPath(); x.arc(pts[0][0], pts[0][1], W[0] / 2 + e * 1.3, 0, TAU); x.fill(); x.restore(); };
    const leg = s => { const q = s < 0 ? 'L' : 'R', a = [P['a' + q + 'x'], P['a' + q + 'y']], hip = [s * 0.082, 0.79 + hy], kn = joint(hip, a, 0.36, 0.355, s * P.kn * (P.kn > 0 ? 1 : 1)), f = S(a), T = P.toe;
      limb(x, [[a[0] + (kn[0] - a[0]) * 0.45, a[1] + (kn[1] - a[1]) * 0.45], a].map(S), [0.09 * k, 0.09 * k], wet ? '#dfe5ec' : '#fbfcfe', e); x.save(); x.translate(...f); x.rotate(s * -mix(0.16, 0.05, T)); x.scale(k, k); if (T < 0.5) art(x, [['M-.062 -.05Q-.09 .02 -.088 .06L.088 .06Q.09 .02 .062 -.05Z', wet ? dark(SHOE, 0.8) : SHOE, INK], ['M-.092 .058L.092 .058L.09 .088L-.09 .088Z', '#2a1a12', INK], ['M-.034 -.006L.034 .008M.034 -.006L-.034 .008M-.034 .024L.034 .036', 0, '#f2dcc0', 0.012]], k);
      else art(x, [['M-.06 -.06L-.07 .05Q-.066 .165 0 .167Q.066 .165 .07 .05L.06 -.06Z', wet ? dark(SHOE, 0.8) : SHOE, INK], ['M-.058 .096Q0 .072 .058 .096', 0, '#5a2f14', 0.013], ['M-.034 -.012L.034 .008M.034 -.012L-.034 .008M-.03 .03L.03 .044', 0, '#f2dcc0', 0.012], ['M.028 .13Q.044 .12 .046 .104', 0, '#c58a5c', 0.012]], k); x.restore();
      const ank = [a[0] + (kn[0] - a[0]) * 0.12, a[1] + (kn[1] - a[1]) * 0.12]; cuffed(x, S(kn), f, 0.115 * k, 0.126 * k, INK, e, () => limb(x, [hip, kn, ank].map(S), [0.17 * k, 0.142 * k, 0.12 * k], legs, e)); if (k > 30) { x.strokeStyle = dark(legs, 0.7); x.lineWidth = Math.max(1, e * 0.7); const K = S(kn); x.beginPath(); x.moveTo(K[0] - 0.035 * k, K[1] - 0.004 * k); x.quadraticCurveTo(K[0], K[1] + 0.022 * k, K[0] + 0.04 * k, K[1] - 0.004 * k); x.stroke(); } };
    leg(-1); leg(1); x.translate(0, -hy * k);
    M([['M-.168 -.86L-.17 -.76Q-.1 -.69 0 -.69Q.1 -.69 .17 -.76L.168 -.86Z', legs], ['M0 -.86L0 -.735', 0, dark(legs, 0.7), 0.014]]);
    /* neck and shirt */
    M([['M-.066 -1.27L-.062 -1.36L.062 -1.36L.066 -1.27Z', dark(SKIN, 0.88), INK]]);
    M([[BODY, top, INK]]); x.save(); x.scale(k, k); x.clip(Game.path(BODY)); art(x, [['M-.17 -.876Q0 -.846 .17 -.876', 0, dark(top, 0.66), 0.014], ['M-.082 -1.31Q0 -1.236 .082 -1.31', 0, dark(top, 0.66), 0.02]], k); x.restore();
    /* the harness: shoulder straps, chest and waist belts, leg loops */
    if (!o.plain) { const st = (d, w = 0.042) => M([[d, 0, INK, w + 2 * e / k * 0.8], [d, 0, STRAP, w]]); x.lineCap = 'butt'; st('M-.12 -1.29Q-.13 -1.05 -.115 -.85'); st('M.12 -1.29Q.13 -1.05 .115 -.85'); st('M-.115 -1.08L.115 -1.08', 0.034); st('M-.16 -.845Q0 -.815 .16 -.845', 0.05); st('M-.158 -.715Q-.09 -.66 -.012 -.7', 0.04); st('M.158 -.715Q.09 -.66 .012 -.7', 0.04); M([['M-.036 -1.112L.036 -1.112L.036 -1.048L-.036 -1.048Z', '#dfe6ee', INK, e / k * 0.8], ['M-.032 -.872L.032 -.872L.032 -.794L-.032 -.794Z', '#dfe6ee', INK, e / k * 0.8]]); }
    /* the umbrella, in his right hand on the picture */
    if (o.umb) { const { w, b } = reach(P, 1); umbrella(x, S([w[0] + 0.05 * Math.sin(b), w[1] - 0.05 * Math.cos(b)]), k, o.umb, o.broken, e); }
    arm(-1); arm(1);
    head(x, 0, -(1.306 + 0.189 * (o.small || 1)) * k, 0.175 * (o.small || 1) * k, P.nod, o); /* small: the size of his head, 1 as in the game */
    x.restore();
  }
  function umbrella(x, h, k, z, broken, e) {
    x.save(); x.translate(h[0], h[1]); x.rotate((broken ? 24 : 7) * RAD); x.scale(k, k); const w = 0.3 + 0.24 * z, t = -0.52; x.lineJoin = x.lineCap = 'round';
    art(x, [[`M0 .1L0 ${t}`, 0, INK, 0.022 + 2 * e / k], [`M0 .1L0 ${t}`, 0, '#c9d3df', 0.022], ['M0 .08Q0 .17 .06 .16Q.1 .15 .1 .1', 0, INK, 0.034 + 2 * e / k], ['M0 .08Q0 .17 .06 .16Q.1 .15 .1 .1', 0, '#8a4f28', 0.034]], k);
    const u = broken ? -1 : 1, b = broken ? t : t + 0.02, hh = 0.3 * (0.8 + 0.3 * z), top = b - u * hh * (broken ? -1 : 1) * 1; /* a gust turns it inside out: the same shape upside down */
    if (broken) art(x, [[`M0 ${b}Q${-w * 0.5} ${b - 0.02} ${-w} ${b - hh}Q${-w * 0.62} ${b - hh * 0.72} ${-w * 0.34} ${b - hh * 1.02}Q0 ${b - hh * 0.7} ${w * 0.34} ${b - hh * 1.02}Q${w * 0.62} ${b - hh * 0.72} ${w} ${b - hh}Q${w * 0.5} ${b - 0.02} 0 ${b}Z`, '#d8433b', INK], [`M0 ${b}Q${-w * 0.3} ${b - hh * 0.4} ${-w * 0.34} ${b - hh * 1.02}Q0 ${b - hh * 0.7} ${w * 0.34} ${b - hh * 1.02}Q${w * 0.3} ${b - hh * 0.4} 0 ${b}Z`, '#fff4e2', INK]], k);
    else art(x, [[`M${-w} ${b}Q${-w * 0.92} ${b - hh} 0 ${b - hh}Q${w * 0.92} ${b - hh} ${w} ${b}Q${w * 0.66} ${b - 0.05} ${w * 0.36} ${b}Q0 ${b - 0.06} ${-w * 0.36} ${b}Q${-w * 0.66} ${b - 0.05} ${-w} ${b}Z`, '#e04b42', INK], [`M0 ${b - hh}Q${-w * 0.36} ${b - hh * 0.7} ${-w * 0.36} ${b}Q0 ${b - 0.06} ${w * 0.36} ${b}Q${w * 0.36} ${b - hh * 0.7} 0 ${b - hh}Z`, '#fff4e2', INK, e / k * 0.8], [`M0 ${b - hh}L0 ${b - hh - 0.05}`, 0, INK, 0.03]], k);
    x.restore();
  }

  /* ---- the cord. ring and clip: heights on the picture, len: its natural length there, all in pixels; metres: its natural length in metres.
     Slack, it hangs in a loop; tight, it gets thinner and its white marks, one per metre of cord, move apart ---- */
  const thick = kk => 2.4 + 5.2 * clamp((kk - 50) / 350, 0, 1);
  function cord(x, px, ring, clip, len, metres, w, gap, floor) {
    const D = clip - ring; x.save(); x.lineJoin = 'round'; let per;
    x.beginPath();
    if (D >= len) { x.moveTo(px, ring); x.lineTo(px, clip); w *= Math.sqrt(len / Math.max(D, 1)); w = Math.max(w, 1.8); per = D / metres; }
    else { const g = gap * clamp(Math.sqrt(1 - Math.max(D, 0) / len) * 1.25, 0, 1), b = ring + (len + D) / 2 - g * 0.5, q = Math.min(gap * 1.8, Math.max(2, (b - ring) * 0.5)), r = Math.min(gap * 1.8, Math.max(2, (b - clip) * 0.5)); x.moveTo(px, ring); x.bezierCurveTo(px - g * 0.3, ring + q * 0.3, px - g, ring + q * 0.4, px - g, ring + q); x.lineTo(px - g, Math.max(b, ring + q)); x.bezierCurveTo(px - g, b + g * 1.33, px + g, b + g * 1.33, px + g, Math.max(b, clip + r)); x.lineTo(px + g, clip + r); x.bezierCurveTo(px + g, clip + r * 0.4, px + g * 0.3, clip + r * 0.3, px, clip); per = len / metres; }
    x.lineCap = 'round'; x.strokeStyle = INK; x.lineWidth = w + 2.6; x.stroke(); x.strokeStyle = '#ff5a3c'; x.lineWidth = w; x.stroke(); x.lineCap = 'butt'; x.setLineDash([Math.max(1.5, per * 0.26), per * 0.74]); x.strokeStyle = '#fff3cf'; x.stroke(); x.restore();
  }

  /* ---- the bridge deck with its railing and the people who came to watch, the platform and the frame that holds the cord. y: the platform's top, k: pixels to a metre ---- */
  const FANS = [['#9db4c9', '#4a2c1c', '#c98a5c', 0, '#4d5a70'], ['#6ea9c6', '#231712', '#8d5a3a', 1, '#3c4658'], ['#cf7f76', '#c9772e', '#f0bd93', 2, '#55617a'], ['#86b795', '#1b1d26', '#f0bd93', 3, '#6d5a48'], ['#a893c9', '#2a1a14', '#8d5a3a', 2, '#3c4658'], ['#d39a68', '#6b4526', '#f0bd93', 1, '#4d5a70'], ['#6f93c2', '#1b1d26', '#c98a5c', 0, '#6d5a48'], ['#dccfae', '#8a4b2a', '#f0bd93', 3, '#55617a']];
  /* where a watcher's hand and elbow are. Shoulder and elbow only turn: hands on the rail (g 0), up in the air (g 1) */
  const fanArm = (s, g, w) => { const a = mix(20, 128, g) * RAD, b = (mix(239, 172, g) + w * g) * RAD, p = [s * 0.19, 1.17], e = [p[0] + s * 0.2 * Math.sin(a), p[1] - 0.2 * Math.cos(a)]; return [p, e, [e[0] + s * 0.17 * Math.sin(b), e[1] - 0.17 * Math.cos(b)]]; };
  const fanHand = (x, q, k, skin, e) => { x.beginPath(); x.arc(q[0], -q[1], 0.056, 0, TAU); x.fillStyle = skin; x.fill(); x.strokeStyle = INK; x.lineWidth = e / k; x.stroke(); };
  /* a whole person, standing on the deck: legs and shoes, arms, body, head. g: 0 watching, 1 cheering */
  function fan(x, px, y, k, i, t, g) {
    const [top, hue, skin, cut, legs] = FANS[((i % 8) + 8) % 8], e = edge(k) * 0.85, dip = reduce ? 0 : g * 0.05 * (0.5 - 0.5 * Math.cos(t * 9 + i * 1.9)), S = q => [q[0], -q[1]]; x.save(); x.translate(px, y); x.scale(k, k); x.lineJoin = x.lineCap = 'round'; X = x;
    /* shoes stay on the deck; the knees bend as they bounce */
    for (const s of [-1, 1]) { x.fillStyle = INK; const q = [[s * 0.094, -0.22], [s * 0.098, -0.07]]; limb0(q, [0.085, 0.085], e / k); x.fillStyle = '#fbfcfe'; limb0(q, [0.085, 0.085], 0); art(x, [[`M${s * 0.1 - 0.065} -.012L${s * 0.1 + 0.065} -.012Q${s * 0.1 + 0.07} -.085 ${s * 0.1} -.085Q${s * 0.1 - 0.07} -.085 ${s * 0.1 - 0.065} -.012Z`, '#6b4a35', INK, e / k]], k); }
    const L = [-1, 1].map(s => [[s * 0.082, 0.76 - dip], [s * (0.092 + dip * 1.3), 0.43 - dip / 2], [s * 0.095, 0.1]].map(S)), W = [0.16, 0.135, 0.115];
    for (const p of L) cuffed(x, p[1], p[2], 0.05, 0.12, INK, e / k, () => { x.fillStyle = INK; limb0(p, W, e / k); x.fillStyle = legs; limb0(p, W, 0); });
    x.translate(0, dip); const A = [-1, 1].map(s => fanArm(s, g, reduce ? 0 : s * 7 * Math.sin(t * 9 + i)));
    const arms = () => { for (const a of A) { const p = a.map(S), w = [0.105, 0.095, 0.085]; x.fillStyle = INK; limb0(p, w, e / k); x.fillStyle = g > 0.02 ? top : dark(top, 0.9); limb0(p, w, 0); if (g > 0.02) { const l = 0.04 / Math.hypot(a[2][0] - a[1][0], a[2][1] - a[1][1]); fanHand(x, [mix(a[2][0], a[2][0] + a[2][0] - a[1][0], l), mix(a[2][1], a[2][1] + a[2][1] - a[1][1], l)], k, skin, e); } } };
    if (g > 0.02) arms();
    if (cut === 1) art(x, [['M-.2 -1.62Q-.25 -1.36 -.2 -1.1Q0 -1.06 .2 -1.1Q.25 -1.36 .2 -1.62Z', hue, INK, e / k]], k);
    art(x, [['M-.165 -.74Q-.17 -.98 -.215 -1.1Q-.235 -1.235 -.08 -1.262L.08 -1.262Q.235 -1.235 .215 -1.1Q.17 -.98 .165 -.74Q0 -.71 -.165 -.74Z', top, INK, e / k]], k);
    if (g <= 0.02) arms();
    art(x, [['M-.16 -1.52Q-.16 -1.32 0 -1.31Q.16 -1.32 .16 -1.52Q.15 -1.68 0 -1.68Q-.15 -1.68 -.16 -1.52Z', skin, INK, e / k]], k);
    art(x, [[cut === 0 ? 'M-.17 -1.52Q-.2 -1.74 0 -1.75Q.2 -1.74 .17 -1.52Q.1 -1.6 0 -1.6Q-.1 -1.6 -.17 -1.52Z' : cut === 1 ? 'M-.18 -1.48Q-.22 -1.75 0 -1.76Q.22 -1.75 .18 -1.48Q.12 -1.62 -.04 -1.63Q-.13 -1.6 -.18 -1.48Z' : cut === 2 ? 'M-.18 -1.5Q-.27 -1.56 -.21 -1.65Q-.22 -1.77 -.1 -1.76Q0 -1.84 .1 -1.77Q.23 -1.77 .21 -1.65Q.27 -1.56 .18 -1.5Q.13 -1.62 0 -1.6Q-.13 -1.62 -.18 -1.5Z' : 'M-.18 -1.55Q-.18 -1.78 0 -1.78Q.18 -1.78 .18 -1.55Z', cut === 3 ? '#b9605a' : hue, INK, e / k]], k);
    if (cut === 3) art(x, [['M-.2 -1.59L.2 -1.59L.2 -1.52L-.2 -1.52Z', '#efe6d6', INK, e / k]], k);
    art(x, [['M-.085 -1.47A.02 .024 0 1 0 -.045 -1.47A.02 .024 0 1 0 -.085 -1.47ZM.045 -1.47A.02 .024 0 1 0 .085 -1.47A.02 .024 0 1 0 .045 -1.47Z', INK], g > 0.3 ? ['M-.07 -1.41Q0 -1.32 .07 -1.41Z', '#5b1d22', INK, 0.012] : ['M-.045 -1.395Q0 -1.375 .045 -1.395', 0, INK, 0.018]], k); x.restore();
  }
  /* back to front: the slab, the people on it, the railing, their hands on the rail. From a to b, with an opening of room metres either side of the platform. glad: 0 to 1 */
  function deck(x, px, y, k, a, b, t, glad, end = b, room = 1.15) {
    const e = edge(k), g = +glad || 0, step = 0.62, n0 = Math.floor((a - px) / (step * k)) - 1, n1 = Math.ceil((b - px) / (step * k)) + 1, who = []; /* end: people stand only up to here, so that nobody is cut in half */ x.lineJoin = 'round';
    for (let i = n0; i <= n1; i++) if (Math.abs(i * step) > room + 0.25 && ((i * 7) % 5 + 5) % 5 !== 2) if (px + (i * step - 0.33) * k > a && px + (i * step + 0.33) * k < end) who.push([px + i * step * k, i * 3 + (i < 0 ? 1 : 0)]);
    x.fillStyle = '#c4ccd1'; x.fillRect(a - 4, y, b - a + 8, 0.24 * k); x.fillStyle = '#4f8a7b'; x.fillRect(a - 4, y + 0.24 * k, b - a + 8, 0.56 * k); x.strokeStyle = INK; x.lineWidth = e; x.beginPath(); for (const u of [0, 0.24, 0.8]) { x.moveTo(a - 4, y + u * k); x.lineTo(b + 4, y + u * k); } x.stroke();
    x.strokeStyle = '#356257'; x.lineWidth = Math.max(1, 0.035 * k); x.beginPath(); for (let i = Math.floor((a - px) / (0.8 * k)); i * 0.8 * k + px < b; i++) { x.moveTo(px + i * 0.8 * k, y + 0.27 * k); x.lineTo(px + i * 0.8 * k, y + 0.67 * k); } x.stroke();
    for (const [f, i] of who) fan(x, f, y, k, i, t, g);
    for (const s of [-1, 1]) { const o = px + s * room * k, far = s < 0 ? a - 4 : b + 4; if (s * (far - o) <= 0) continue; const bar = (u, h, c) => { x.beginPath(); x.rect(Math.min(o, far), y - u * k, Math.abs(far - o), h * k); x.fillStyle = c; x.fill(); x.strokeStyle = INK; x.lineWidth = e * 0.85; x.stroke(); };
      /* one bar halfway between two people and one in front of each, thin, so that legs show */
      x.beginPath(); for (let i = 0; i * 0.31 * k < Math.abs(far - o); i++) x.rect(o + s * i * 0.31 * k - 0.014 * k, y - 0.96 * k, 0.028 * k, 0.8 * k); x.fillStyle = '#3f6f63'; x.strokeStyle = INK; x.lineWidth = Math.min(e * 0.7, 0.03 * k); x.stroke(); x.fill(); bar(1.03, 0.09, '#4f8a7b'); bar(0.2, 0.06, '#4f8a7b'); }
    if (g <= 0.02) for (const [f, i] of who) { x.save(); x.translate(f, y); x.scale(k, k); for (const s of [-1, 1]) fanHand(x, fanArm(s, 0, 0)[2], k, FANS[((i % 8) + 8) % 8][2], e * 0.85); x.restore(); }
  }
  function platform(x, px, y, k, tramp) {
    const e = edge(k), B = (a, b, w, h, c, r = 0) => { rr(x, px + a * k, y + b * k, w * k, h * k, r * k); x.fillStyle = c; x.fill(); x.strokeStyle = INK; x.lineWidth = e; x.stroke(); }, dy = tramp ? 0.3 : 0; x.lineJoin = 'round';
    for (const s of [-1, 1]) { x.beginPath(); x.moveTo(px + s * 0.66 * k, y + (0.3 + dy) * k); x.lineTo(px + s * 0.66 * k, y + (1.0 + dy) * k); x.lineTo(px + s * 0.52 * k, y + (1.0 + dy) * k); x.lineTo(px + s * 0.3 * k, y + (0.3 + dy) * k); x.closePath(); x.fillStyle = '#7d5226'; x.fill(); x.strokeStyle = INK; x.lineWidth = e; x.stroke(); }
    B(-0.86, dy, 1.72, 0.1, '#d9a25e'); B(-0.86, dy + 0.1, 1.72, 0.26, '#ffd23c'); x.save(); x.beginPath(); x.rect(px - 0.86 * k, y + (dy + 0.1) * k, 1.72 * k, 0.26 * k); x.clip(); x.fillStyle = INK; for (let i = -6; i < 8; i++) { x.beginPath(); x.moveTo(px + (i * 0.28) * k, y + (dy + 0.1) * k); x.lineTo(px + (i * 0.28 + 0.14) * k, y + (dy + 0.1) * k); x.lineTo(px + (i * 0.28 - 0.06) * k, y + (dy + 0.36) * k); x.lineTo(px + (i * 0.28 - 0.2) * k, y + (dy + 0.36) * k); x.closePath(); x.fill(); } x.restore(); x.strokeStyle = INK; x.lineWidth = e; x.strokeRect(px - 0.86 * k, y + (dy + 0.1) * k, 1.72 * k, 0.26 * k);
  }
  /* sag: how far the mat is pushed down, in metres */
  function trampoline(x, px, y, k, sag) {
    const e = edge(k); x.lineJoin = x.lineCap = 'round'; for (const s of [-1, 1]) for (const a of [0.62, 0.3]) { x.strokeStyle = INK; x.lineWidth = 0.05 * k + 2 * e; x.beginPath(); x.moveTo(px + s * a * k, y + 0.05 * k); x.lineTo(px + s * a * k, y + 0.29 * k); x.stroke(); x.strokeStyle = '#c9d3df'; x.lineWidth = 0.05 * k; x.stroke(); }
    if (sag > 0.005) { x.beginPath(); x.moveTo(px - 0.6 * k, y + 0.05 * k); x.quadraticCurveTo(px, y + (0.05 + 2 * sag) * k, px + 0.6 * k, y + 0.05 * k); x.closePath(); x.fillStyle = '#243247'; x.fill(); x.strokeStyle = INK; x.lineWidth = e; x.stroke(); }
    x.beginPath(); x.ellipse(px, y + 0.045 * k, 0.76 * k, 0.085 * k, 0, 0, TAU); x.fillStyle = '#2f8fd0'; x.fill(); x.strokeStyle = INK; x.lineWidth = e; x.stroke(); x.beginPath(); x.ellipse(px, y + 0.04 * k, 0.58 * k, 0.05 * k, 0, 0, TAU); x.fillStyle = '#243247'; x.fill(); x.stroke();
  }
  /* the steel frame behind him, with the ring that the cord is tied to, level with his harness */
  function frame(x, px, y, k, lift = 0) {
    const e = edge(k), t = -HARN - 0.045; x.save(); x.translate(px, y); x.scale(k, k); const g = lift; art(x, [[`M-.46 ${g}L-.42 ${t}M.46 ${g}L.42 ${t}`, 0, INK, 0.07 + 2 * e / k], [`M-.46 ${g}L-.42 ${t}M.46 ${g}L.42 ${t}`, 0, '#e8eef3', 0.07], [`M-.52 ${t - 0.05}L.52 ${t - 0.05}L.52 ${t + 0.045}L-.52 ${t + 0.045}Z`, '#e04b42', INK], [`M-.16 ${t - 0.05}L-.1 ${t + 0.045}M.1 ${t - 0.05}L.16 ${t + 0.045}M-.42 ${t - 0.05}L-.36 ${t + 0.045}M.36 ${t - 0.05}L.42 ${t + 0.045}`, 0, '#fff4e2', 0.045]], k); x.beginPath(); x.arc(0, -HARN + 0.02, 0.06, 0, TAU); x.strokeStyle = INK; x.lineWidth = 0.04 + 1.6 * e / k; x.stroke(); x.strokeStyle = '#cfd8e2'; x.lineWidth = 0.04; x.stroke(); x.restore();
  }

  /* ---- the river bank, far away. Painted with u pixels to a unit, its waterline at y ---- */
  function bank(g, W, y, u, seed = 3) {
    const r = rand(seed), curve = (f, c) => { g.beginPath(); g.moveTo(-5, y); for (let a = -5; a <= W + 8; a += 8) g.lineTo(a, y - f(a)); g.lineTo(W + 8, y); g.closePath(); g.fillStyle = c; g.fill(); };
    curve(a => u * (3.4 + 0.9 * Math.sin(a / u / 5 + 1) + 0.5 * Math.sin(a / u / 2.1)), '#a9d0cb');
    /* the clock tower and the copper roofs, far off */
    { const c = '#8fb9ba', d = '#79a5a8', cx = W * 0.2, z = u * 0.62; g.save(); g.translate(cx, y - u * 2.6); g.scale(z, z); g.fillStyle = c; g.fillRect(-0.5, -6.2, 1, 7); g.fillRect(-3.4, -1.7, 6.8, 2.6); g.fillStyle = d; for (const p of [[[-0.62, -6.2], [0, -9.2], [0.62, -6.2]], [[-3.5, -1.7], [-2.9, -3.1], [-1, -3.1], [-0.4, -1.7]], [[3.5, -1.7], [2.9, -3.1], [1, -3.1], [0.4, -1.7]]]) { g.beginPath(); p.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](...q)); g.closePath(); g.fill(); } g.beginPath(); g.arc(0, -5.3, 0.36, 0, TAU); g.fillStyle = '#e4f1ee'; g.fill(); g.fillStyle = '#6f9a9e'; for (let i = -3; i <= 3; i++) if (i) g.fillRect(i * 0.95 - 0.16, -1.1, 0.32, 0.8); g.restore(); }
    curve(a => u * (2.3 + 0.5 * Math.sin(a / u / 3.3 + 2) + 0.3 * Math.sin(a / u * 1.3)), '#86bda0');
    /* trees: round ones and spruces, back row and front row */
    const tree = (a, h, c, spruce) => { const b = y - u * 0.5; g.lineJoin = 'round'; g.fillStyle = '#7f664c'; g.fillRect(a - 0.09 * u, b - h * 0.3, 0.18 * u, h * 0.3 + 0.2 * u); if (spruce) { for (const [w, lo, hi] of [[0.42, 0.12, 0.55], [0.33, 0.36, 0.78], [0.22, 0.6, 1.02]]) { g.beginPath(); g.moveTo(a - w * h, b - lo * h); g.lineTo(a, b - hi * h); g.lineTo(a + w * h, b - lo * h); g.quadraticCurveTo(a, b - (lo - 0.06) * h, a - w * h, b - lo * h); g.fillStyle = c; g.strokeStyle = dark(c, 0.84); g.lineWidth = 1.4; g.stroke(); g.fill(); } return; }
      const q = [[-0.26, 0.42, 0.24], [0.27, 0.44, 0.23], [0, 0.72, 0.29], [0, 0.44, 0.28]]; g.strokeStyle = dark(c, 0.84); g.lineWidth = 2.6; g.beginPath(); for (const [p, m, s] of q) { g.moveTo(a + (p + s) * h, b - m * h); g.arc(a + p * h, b - m * h, s * h, 0, TAU); } g.stroke(); g.fillStyle = c; g.fill('nonzero'); };
    for (let a = -u; a < W + u; a += u * (0.9 + 0.5 * r())) tree(a, u * (1.8 + 0.7 * r()), r() < 0.45 ? '#5d9c80' : '#6bab82', r() < 0.45);
    for (let a = -u * 0.4; a < W + u; a += u * (1.7 + 1.7 * r())) tree(a, u * (1.7 + 0.8 * r()), r() < 0.4 ? '#4b8a63' : '#5ea568', r() < 0.35);
    /* grass, then stones along the water */
    g.beginPath(); g.moveTo(-5, y + 1); for (let a = -5, i = 0; a <= W + 10; a += 6, i++) g.lineTo(a, y - u * (0.5 + 0.09 * Math.sin(a / u * 2.3)) - (i % 2 ? 2.5 : 0)); g.lineTo(W + 10, y + 1); g.closePath(); g.fillStyle = '#7fb85f'; g.fill(); g.strokeStyle = '#6aa150'; g.lineWidth = 1.4; g.stroke();
    for (let a = 0; a < W; a += u * (0.3 + 0.45 * r())) { const w = u * (0.13 + 0.14 * r()); g.beginPath(); g.ellipse(a, y - w * 0.3, w, w * 0.62, 0, 0, TAU); g.fillStyle = r() < 0.5 ? '#b3b9b4' : '#98a19e'; g.fill(); g.strokeStyle = '#838d8a'; g.lineWidth = 1; g.stroke(); }
  }
  const cloud = (g, a, b, z) => { g.save(); g.translate(a, b); g.scale(z, z); const p = Game.path('M-46 12Q-60 10 -56 -2Q-50 -14 -36 -10Q-30 -28 -8 -26Q8 -34 22 -18Q42 -22 46 -4Q62 0 54 12Z'); g.fillStyle = '#fbfeff'; g.fill(p); g.strokeStyle = '#b4d9e8'; g.lineWidth = 2 / z; g.lineJoin = 'round'; g.stroke(p); g.restore(); };
  function sky(g, W, y0, y1) { const c = ['#8fd0ec', '#a3d9ef', '#b7e2f2', '#cbebf4', '#ddf3f6']; c.forEach((q, i) => { g.fillStyle = q; g.fillRect(0, y0 + (y1 - y0) * i / 5, W, (y1 - y0) / 5 + 1); }); }

  /* the whole-bridge picture, without what moves */
  function scenery(g, L) {
    const { W, H, strip, yd, yw, x0, km, pier, nar } = L, gap = yw - yd, u = clamp(gap * 0.115, 17, 40); sky(g, W, strip, yw);
    cloud(g, L.right - (nar ? 34 : 70), strip + (yw - strip) * 0.6, nar ? 0.42 : 0.8); cloud(g, L.right + (W - L.right) * 0.6, strip + 40, 0.8);
    bank(g, W, yw + 1, u);
    /* the steel arch between two stone piers */
    const xl = pier, xr = 2 * x0 - pier, y1 = yd + 0.8 * km, foot = Math.min(yw - 12, y1 + gap * 0.62), top = y1 + 5, E = Math.max(1.4, edge(km)), rib = nar ? 6 : 9, Y = a => { const q = (a - x0) / (xr - x0); return top + (foot - top) * q * q; };
    const n = 10; g.lineJoin = g.lineCap = 'round'; for (const [c, w] of [[INK, 3.4 + 2 * E * 0.8], ['#5f9788', 3.4]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); for (let i = 1; i < n; i++) { const a = xl + (xr - xl) * i / n; if (Y(a) - y1 > 9) { g.moveTo(a, y1); g.lineTo(a, Y(a)); } } g.stroke(); }
    const archs = o => { g.beginPath(); for (let i = 0; i <= 40; i++) { const a = xl - 4 + (xr - xl + 8) * i / 40; g[i ? 'lineTo' : 'moveTo'](a, Y(a) + o); } }; archs(0); g.strokeStyle = INK; g.lineWidth = rib + 2 * E; g.stroke(); g.strokeStyle = '#6fa898'; g.lineWidth = rib; g.stroke();
    for (const s of [-1, 1]) { const a = s < 0 ? 0 : xr, b = s < 0 ? xl : Math.min(W, xr + pier), w = b - a; if (w < 2) continue; g.save(); g.beginPath(); g.rect(a - (s < 0 ? 4 : 0), y1, w + 4, H - y1); g.fillStyle = '#b8b3a4'; g.fill(); g.clip(); const h = nar ? 10 : 15; g.strokeStyle = '#a19c8c'; g.lineWidth = 1.4; g.beginPath(); for (let y = y1 + h, i = 0; y < H; y += h, i++) for (let q = a - h * (i % 2 ? 1.6 : 0.6), j = 0; q < b; q += h * 2, j++) if ((i * 3 + j * 5) % 4 < 2) { g.moveTo(q + 2, y); g.lineTo(q + h * 1.7, y); if ((i + j) % 3 === 0) { g.moveTo(q, y); g.lineTo(q, y + h * 0.8); } } g.stroke(); g.restore(); g.strokeStyle = INK; g.lineWidth = E; g.beginPath(); g.moveTo(s < 0 ? b : a, y1); g.lineTo(s < 0 ? b : a, H); g.stroke(); rr(g, a - 6, y1, w + 12, nar ? 7 : 11, 2); g.fillStyle = '#d5d0c2'; g.fill(); g.stroke(); }
  }
  /* depth below the platform, painted on the left pier every 5 m */
  function staff(x, L, s, h) {
    const { yd, yw, pier, nar, km } = L, w = nar ? 9 : 13, a = pier - w - 3, z = nar ? 11 : 13; x.lineWidth = 1.5; x.strokeStyle = INK;
    for (let m = 0; m < h - 0.01; m += 5) { const y0 = Math.max(yd + m * s, yd + 0.8 * km + (nar ? 8 : 12)), y1 = Math.min(yd + (m + 5) * s, yw); if (y1 <= y0) continue; x.fillStyle = (m / 5) % 2 ? '#e04b42' : '#fff'; x.fillRect(a, y0, w, y1 - y0); x.strokeRect(a, y0, w, y1 - y0); }
    for (let m = 10; m < h - 1.5; m += 10) edged(x, String(m), a - 5 - wid(x, String(m), z), yd + m * s, z, '#fff');
  }

  /* ---- the river, cut open like an aquarium. top(a): the surface at a. part 0: behind him, 1: over him ---- */
  const wave = (a, t, k) => (0.055 * Math.sin(a / k * 2.1 + t * 1.5) + 0.04 * Math.sin(a / k * 3.7 - t * 1.1 + 1)) * k;
  function river(x, a, b, yw, bot, k, t, top, part) {
    const line = () => { for (let q = a; q < b + 6; q += 5) x[q === a ? 'moveTo' : 'lineTo'](q, yw + top(Math.min(q, b))); };
    if (!part) { x.beginPath(); line(); x.lineTo(b, bot); x.lineTo(a, bot); x.closePath(); x.fillStyle = '#2f93b5'; x.fill(); [['#28809f', 0.3], ['#216c8b', 0.58], ['#1b5a77', 0.82]].forEach(([c, u], i) => { const y = yw + (bot - yw) * u; x.beginPath(); x.moveTo(a, y); for (let q = a; q < b + 8; q += 8) x.lineTo(Math.min(q, b), y + Math.sin(q / 34 + i * 2 + t * 0.4) * 3); x.lineTo(b, bot); x.lineTo(a, bot); x.closePath(); x.fillStyle = c; x.fill(); }); }
    else { x.beginPath(); line(); x.lineTo(b, bot); x.lineTo(a, bot); x.closePath(); x.fillStyle = 'rgba(36,128,164,.5)'; x.fill(); for (const [c, w, o] of [[INK, clamp(k * 0.03, 2, 3), -0.6], ['#dff6fb', clamp(k * 0.045, 2.6, 5), 2]]) { x.save(); x.translate(0, o); x.beginPath(); line(); x.strokeStyle = c; x.lineWidth = w; x.lineJoin = 'round'; x.stroke(); x.restore(); } }
  }
  const fishy = (x, px, py, k, c, flip, wag) => at(x, px, py, k, () => { art(x, [[`M.2 0L.4 ${-0.13 + wag}Q.34 0 .4 ${0.13 + wag}Z`, dark(c, 0.85), INK], ['M-.04 -.1Q.04 -.22 .14 -.08Z', dark(c, 0.85), INK], ['M-.28 .02Q-.14 -.14 .06 -.12Q.18 -.1 .24 0Q.14 .12 0 .12Q-.18 .13 -.28 .02Z', c, INK], ['M-.02 -.1L-.03 .04M.07 -.1L.06 .04', 0, dark(c, 0.62), 0.026], ['M-.2 -.02A.022 .022 0 1 0 -.156 -.02A.022 .022 0 1 0 -.2 -.02Z', '#fff', INK, 0.012]], k); }, 0, flip);
  function weeds(x, a, b, bot, k, t) { x.lineCap = 'round'; for (let i = 0, q = a + 0.3 * k; q < b; q += k * (0.45 + ((i * 37) % 7) * 0.11), i++) { const h = k * (0.3 + ((i * 53) % 5) * 0.07); for (const j of [-1, 0, 1]) { x.strokeStyle = j ? '#3f8f62' : '#58ab72'; x.lineWidth = Math.max(1.8, 0.045 * k); x.beginPath(); x.moveTo(q + j * 0.05 * k, bot); x.quadraticCurveTo(q + j * 0.08 * k, bot - h * 0.5, q + j * 0.14 * k + Math.sin(t * 1.1 + i + j) * 0.05 * k, bot - h * (j ? 0.8 : 1)); x.stroke(); } } }
  /* a Canada goose, swimming to the left. up: neck stretched, honk: beak open */
  function goose(x, px, py, k, up, honk, turn = 0) {
    const n = -0.1 * up; at(x, px, py, k, () => { art(x, [['M-.4 -.14Q-.42 .1 -.16 .13L.24 .13Q.5 .06 .58 -.16Q.44 -.12 .3 -.22Q.08 -.36 -.16 -.31Q-.36 -.27 -.4 -.14Z', '#a98a6d', INK], ['M.24 .125Q.48 .06 .56 -.14Q.42 -.08 .3 -.04Z', '#fdfbf4', INK, 0.014], ['M-.14 -.24Q.12 -.32 .32 -.14Q.2 .06 -.02 .02Q-.18 -.04 -.14 -.24Z', '#7f644c', INK], ['M-.04 -.2Q.02 -.1 0 -.02M.08 -.2Q.14 -.12 .12 -.02M.19 -.16Q.23 -.1 .21 -.05', 0, '#5a4433', 0.016]], k);
      const N = `M-.31 -.16Q-.44 -.34 -.36 ${-0.52 + n}Q-.33 ${-0.6 + n} -.36 ${-0.64 + n}`; x.lineCap = 'round'; art(x, [[N, 0, INK, 0.12 + 2 * edge(k) / k], [N, 0, '#23262d', 0.12]], k);
      art(x, [[`M-.5 ${-0.665 + n}L-.64 ${-0.655 + n - 0.03 * honk}L-.5 ${-0.625 + n}Z`, '#23262d', INK], honk ? [`M-.5 ${-0.63 + n}L-.61 ${-0.585 + n}L-.48 ${-0.59 + n}Z`, '#23262d', INK] : [`M-.5 ${-0.63 + n}L-.5 ${-0.63 + n}`, 0, INK], [`M-.5 ${-0.66 + n}Q-.48 ${-0.75 + n} -.38 ${-0.75 + n}Q-.27 ${-0.74 + n} -.29 ${-0.64 + n}Q-.32 ${-0.56 + n} -.42 ${-0.575 + n}Q-.5 ${-0.59 + n} -.5 ${-0.66 + n}Z`, '#23262d', INK], [`M-.41 ${-0.58 + n}Q-.36 ${-0.7 + n} -.32 ${-0.64 + n}Q-.31 ${-0.57 + n} -.41 ${-0.58 + n}Z`, '#fff'], [`M-.455 ${-0.675 + n}A.018 .018 0 1 0 -.419 ${-0.675 + n}A.018 .018 0 1 0 -.455 ${-0.675 + n}Z`, '#fff']], k); }, turn);
  }

  /* ---- splashes. t: seconds since the water was hit, z: 0.25 for a toe, 1 for a cannonball ---- */
  const DROPS = (() => { const r = rand(17); return Array.from({ length: 46 }, (_, i) => ({ a: (r() - 0.5) * 2, u: 0.55 + 0.6 * r(), r: 0.02 + 0.035 * r() })); })();
  function splash(x, px, yw, k, t, z) {
    if (t < 0 || t > 2) return; const e = edge(k), big = z > 0.6; x.lineJoin = x.lineCap = 'round';
    /* the crown: fingers of water thrown up and out, then falling back */
    if (t < 1.05) { const u = t / 1.05, h = Math.sin(Math.min(1, u * 1.04) * Math.PI) ** 0.8 * (big ? 1.05 : 0.62 * z + 0.05) * k, w = (0.2 + 0.5 * Math.sqrt(u)) * k * (0.4 + 0.6 * z), n = big ? 8 : 5, F = []; if (h > 1.5) {
      for (let i = 0; i < n; i++) { const a = -1 + 2 * i / (n - 1), l = h * (0.72 + 0.28 * Math.abs(a) + 0.2 * (((i * 5) % 3) - 1)), g = (big ? 0.15 : 0.1) * k * (0.5 + 0.5 * z), q = []; for (let j = 0; j <= 6; j++) { const v = j / 6; q.push([px + a * w * (0.75 + 0.75 * v * v), yw + 0.1 * k - (l + 0.1 * k) * Math.sin(v * Math.PI / 2)]); } F.push([q, q.map((_, j) => g * (j === 6 ? 0.95 : 1.5 - 0.95 * j / 5))]); }
      const run = (c, g, m) => { for (const [q, ws] of F) { x.beginPath(); q.forEach(([a, b], j) => { const r = Math.max(0.5, ws[j] / 2 * m + g), o = m < 1 ? -ws[j] * 0.12 : 0; x.moveTo(a + o + r, b); x.arc(a + o, b, r, 0, TAU); if (j < q.length - 1) { const [c1, d1] = q[j + 1], s = Math.max(0.5, ws[j + 1] / 2 * m + g), o2 = m < 1 ? -ws[j + 1] * 0.12 : 0, dx = c1 + o2 - a - o, dy = d1 - b, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L; x.moveTo(a + o + nx * r, b + ny * r); x.lineTo(a + o - nx * r, b - ny * r); x.lineTo(c1 + o2 - nx * s, d1 - ny * s); x.lineTo(c1 + o2 + nx * s, d1 + ny * s); x.closePath(); } }); x.fillStyle = c; x.fill('nonzero'); } };
      run(INK, e, 1); run('#7fd0e6', 0, 1); run('#ecfafd', 0, 0.5); } }
    const v = big ? 5.2 : 1.6 + 2.4 * z; for (const [i, d] of DROPS.entries()) { if (i > 46 * clamp(z, 0.25, 1)) break; const px1 = px + d.a * (0.2 + (big ? 1.5 : 0.9) * t) * k, h = v * d.u * t - 4.905 * t * t; if (h < -0.05) continue; const r = d.r * k * (big ? 1.2 : 0.8), vy = v * d.u - 9.81 * t, vx = d.a * (big ? 1.5 : 0.9), g = Math.atan2(vx, vy), q = 1 + Math.min(1.3, Math.hypot(vx, vy) * 0.35); x.beginPath(); { const ax = px1, ay = yw - h * k, sx = Math.sin(g), sy = -Math.cos(g); x.moveTo(ax - sx * r * 2 * q, ay - sy * r * 2 * q); x.quadraticCurveTo(ax + sy * r * 1.1, ay - sx * r * 1.1, ax + sy * r * 0.8 + sx * r * 0.6, ay - sx * r * 0.8 + sy * r * 0.6); x.quadraticCurveTo(ax + sx * r * 1.7, ay + sy * r * 1.7, ax - sy * r * 0.8 + sx * r * 0.6, ay + sx * r * 0.8 + sy * r * 0.6); x.quadraticCurveTo(ax - sy * r * 1.1, ay + sx * r * 1.1, ax - sx * r * 2 * q, ay - sy * r * 2 * q); x.closePath(); } x.strokeStyle = INK; x.lineWidth = e * 1.5; x.stroke(); x.fillStyle = i % 3 ? '#9fdff0' : '#fff'; x.fill(); }
  }
  /* draw only above the surface */
  const above = (x, a, b, up, yw, top, fn) => { x.save(); x.beginPath(); x.moveTo(a, up); for (let q = a; q < b + 6; q += 5) x.lineTo(q, yw + top(Math.min(q, b)) + 1); x.lineTo(b, up); x.closePath(); x.clip(); fn(); x.restore(); };
  /* rings that run outward, seen from the side as low bumps on the surface */
  const ripple = (a, t, z, k) => { if (t < 0 || t > 6) return 0; const r = Math.abs(a) / k, q = r - 1.15 * t, env = Math.exp(-q * q / 0.35) * Math.exp(-t / 1.5) * z; return -0.17 * k * env * Math.cos(q * 7); };
  function bubbles(x, px, y, k, t, yw) { for (let i = 0; i < 12; i++) { const u = (t * 0.9 + i * 0.083) % 1, a = px + (((i * 37) % 11) / 11 - 0.5) * 0.9 * k + Math.sin(t * 5 + i) * 0.03 * k, b = y - u * 1.5 * k; if (b < yw + 0.08 * k) continue; x.beginPath(); x.arc(a, b, (0.025 + 0.035 * ((i * 5) % 4) / 4) * k, 0, TAU); x.fillStyle = 'rgba(223,246,251,.55)'; x.fill(); x.strokeStyle = '#dff6fb'; x.lineWidth = 1.3; x.stroke(); } }
  /* one drop of water: r its size, (u, v) which way it moves, for a tail when it is fast */
  function drop(x, a, b, r, u, v, e) {
    const l = Math.hypot(u, v), q = clamp(l * 0.16, 0, 0.9), c = l ? u / l : 0, d = l ? v / l : 1; x.beginPath();
    if (q < 0.12) x.arc(a, b, r, 0, TAU); else { const n = Math.atan2(d, c); x.arc(a, b, r, n - 1.9, n + 1.9); x.quadraticCurveTo(a + Math.cos(n + 1.9) * r * 0.5 - c * r * (1 + q), b + Math.sin(n + 1.9) * r * 0.5 - d * r * (1 + q), a - c * r * (1.2 + 1.7 * q), b - d * r * (1.2 + 1.7 * q)); x.quadraticCurveTo(a + Math.cos(n - 1.9) * r * 0.5 - c * r * (1 + q), b + Math.sin(n - 1.9) * r * 0.5 - d * r * (1 + q), a + Math.cos(n - 1.9) * r, b + Math.sin(n - 1.9) * r); x.closePath(); }
    x.lineJoin = 'round'; x.strokeStyle = INK; x.lineWidth = e * 2; x.stroke(); x.fillStyle = WATER; x.fill(); if (r > 3.2) { x.beginPath(); x.arc(a - r * 0.3, b - r * 0.25, r * 0.28, 0, TAU); x.fillStyle = '#fff'; x.fill(); }
  }
  const WATER = '#9fdff0';
  /* drops running off someone who is wet: each one swells where it hangs, then lets go and falls. t: seconds since he got wet. At first they come fast, then slower */
  function drips(x, px, y, k, t, yw, P) {
    const e = Math.max(0.8, edge(k) * 0.6), w = 11 * (1 - Math.exp(-t / 11)), up = P.up || 0, from = []; /* w: the clock of the drops, running slower and slower */
    for (const s of [-1, 1]) { const { w: h, b } = reach(P, s), a = P[s < 0 ? 'aLx' : 'aRx'], c = P[s < 0 ? 'aLy' : 'aRy']; from.push([h[0] + s * 0.105 * Math.sin(b), h[1] - 0.12 * Math.cos(b) + up], [a, c - 0.17], [s * 0.23, 0.72 + up], [s * 0.168, 1.4 + up]); }
    from.forEach(([a, b], i) => { const T = 0.8 + (i * 7 % 5) * 0.13, n = w / T + i * 0.37, u = (n % 1) * T * Math.exp(t / 11), r = (0.02 + 0.006 * ((i * 5 + Math.floor(n)) % 3)) * k; const hang = 0.4, fall = u - hang, yy = y - b * k, xx = px + a * k; if (fall > 0.75) return;
      if (fall < 0) { drop(x, xx, yy + r * 0.6, r * (0.35 + 0.65 * u / hang), 0, 0.8 * u / hang, e); return; } const h = yy + r * 0.6 + 4.905 * fall * fall * k; if (h > yw - 2) return; drop(x, xx, h, r, 0, 9.81 * fall * 0.7, e); });
  }

  /* ---- the water he spits out. It leaves his lips as a stream and every bit of it then moves on its own under gravity.
     log: what he was doing while he spat, [{ t, d, v }]: time, depth of his shoes (m) and speed (m/s, down). t: now.
     Y(d): height on the picture of a depth, sy: its pixels to a metre; k: pixels to a metre for him and the water near him.
     The stream starts strong and weakens; it thins as it speeds up, swells into beads and breaks into drops of mixed sizes ---- */
  const JET = 1.45, BEAD = 0.032, NB = Math.ceil(JET / BEAD), BD = (() => { const r = rand(29); return Array.from({ length: NB + 1 }, () => ({ s: 0.62 + 0.62 * r(), a: r() - 0.5, b: r() - 0.5, c: r() })); })();
  const flow = t => t <= 0 || t >= JET ? 0 : Math.min(1, t / 0.07) * (1 - t / JET) ** 0.75 * (1 + 0.06 * Math.sin(t * 23));
  function jet(x, px, k, log, t, lip, chin, Y, sy, yw, top) {
    if (!log || !log.length || t <= 0) return; X = x; const e = Math.max(0.9, edge(k) * 0.75), G = 9.81;
    const was = q => { let i = Math.min(log.length - 1, Math.max(0, Math.floor(q * 60))); while (i > 0 && log[i].t > q) i--; while (i < log.length - 1 && log[i + 1].t <= q) i++; const a = log[i], b = log[i + 1] || a, u = b.t > a.t ? clamp((q - a.t) / (b.t - a.t), 0, 1) : 0; return [mix(a.d, b.d, u), mix(a.v, b.v, u)]; };
    /* where the water that left at time q is now, and how fast it moves on the picture (m/s) */
    const at1 = (q, from, v0, th, dt) => { const [d, v] = was(q), vx = -v0 * Math.cos(th), vy = -v0 * Math.sin(th); return { x: px + (from[0] + vx * dt) * k, y: Y(d) + v * dt * sy - from[1] * k + (vy * dt + G / 2 * dt * dt) * k, u: vx, v: v * sy / k + vy + G * dt }; };
    const lands = (q, from, v0, th) => { const [d, v] = was(q), a = G / 2 * k, b = v * sy - v0 * Math.sin(th) * k, c = Y(d) - from[1] * k - yw, D = b * b - 4 * a * c; return D < 0 ? 0 : (-b + Math.sqrt(D)) / 2 / a; };
    const push = q => (1 - clamp(q / JET, 0, 1)) ** 0.75, speed = f => 0.45 + 2 * f, angle = f => (4 + 34 * f) * RAD, rings = [], drops = [], runs = []; let run = null;
    for (let i = 0; i < NB; i++) { const B = BD[i], mid = (i + 0.5) * BEAD; if (mid - BEAD / 2 > t) break; const fm = flow(mid), t0 = 0.1 + 0.17 * fm + 0.04 * B.c, age = t - mid, A = clamp((age - t0) / 0.13, 0, 1), S = A * A * (3 - 2 * A), pm = push(mid), v0 = speed(pm), th = angle(pm), off = Math.max(0, age - t0);
      const L = lands(mid, lip, v0, th); if (age > L) { if (yw < 1e8 && i % 2 === 0) rings.push([at1(mid, lip, v0, th, L).x + B.a * 0.5 * off * k * 0.4, age - L, B.s]); run = null; continue; }
      const R = (0.012 + 0.017 * fm) * k * B.s, wob = [B.a * 0.42 * off * k, B.b * 0.3 * off * k];
      if (A >= 1) { const c = at1(mid, lip, v0, th, age); drops.push([c.x + wob[0], c.y + wob[1], R * 1.12, c.u, c.v]); if (B.c > 0.62) { const c2 = at1(mid, lip, v0, th, Math.max(0, age - BEAD * 0.55)); drops.push([c2.x - wob[0] * 0.6, c2.y + wob[1] * 0.3, R * 0.5, c2.u, c2.v]); } run = null; continue; }
      for (let j = 0; j < 6; j++) { const ph = (j + 0.5) / 6, q0 = i * BEAD + ph * BEAD, q = mix(q0, mid, 0.55 * S); if (q0 > t) { break; } const f = flow(q), g = push(q), v1 = speed(g), c = at1(q, lip, v1, angle(g), Math.max(0, t - q)), z = (ph - 0.5) * 2, w = (0.0125 + 0.0125 * f) * k * Math.sqrt(v1 / Math.max(v1, Math.hypot(c.u, c.v)) * 0.6 + 0.4) * (f < 0.3 ? 0.5 + f / 0.6 : 1), bead = R * 1.12 * Math.sqrt(Math.max(0, 1 - z * z * 1.15)), rr = mix(w, bead, S);
        if (rr < 0.35) { run = null; continue; } if (!run) runs.push(run = [[], []]); run[0].push([c.x + wob[0], c.y + wob[1]]); run[1].push(rr * 2); } }
    /* the last of it runs off his chin */
    [[JET - 0.02, 1], [JET + 0.24, 0.85], [JET + 0.62, 0.7]].forEach(([q, z], i) => { const g = 0.22, R = 0.021 * z * k; if (t < q) return; if (t < q + g) { const u = (t - q) / g; drops.push([px + chin[0] * k, Y(was(t)[0]) - chin[1] * k + R * 0.7 * u, R * (0.35 + 0.65 * u), 0, 1.2 * u]); return; } const a = t - q - g, c = at1(q + g, chin, 0, 0, a), l = lands(q + g, chin, 0, 0); if (a > l) { rings.push([c.x, a - l, z]); return; } drops.push([c.x, c.y + R * 0.7, R, 0, c.v]); });
    for (const [a, u, z] of rings) { if (u > 0.75) continue; const y = yw + (top ? top(a) : 0), q = u / 0.75; x.save(); x.globalAlpha *= (1 - q); x.beginPath(); x.ellipse(a, y + 1, (0.03 + 0.24 * Math.sqrt(q)) * k * z, (0.008 + 0.035 * Math.sqrt(q)) * k * z, 0, 0, TAU); x.strokeStyle = '#fff'; x.lineWidth = Math.max(1, 0.012 * k); x.stroke(); x.restore(); if (u < 0.26 && k > 60) for (const s of [-1, 1]) drop(x, a + s * 0.35 * u * k, y - (1.15 * u - G / 2 * u * u) * k, 0.011 * k * z, s, -1, e * 0.8); }
    x.lineJoin = x.lineCap = 'round'; for (const [c, g, m] of [[INK, e, 1], [WATER, 0, 1], ['#ecfafd', 0, 0.36]]) { x.fillStyle = c; for (const [p, w] of runs) limb0(m < 1 ? p.map(([a, b], i) => [a, b - w[i] * 0.16]) : p, w.map(q => q * m), g); }
    for (const [a, b, r, u, v] of drops) if (r > 0.5) drop(x, a, b, r, u * 1.4, v * 1.4, e);
  }

  return { INK, FG, FX, HARN, TALL, POSE, at, art, edge, blend, vec, sub, arrow, span, edged, wid, man, cord, thick, deck, platform, trampoline, frame, sky, cloud, bank, scenery, staff, reach, wave, river, fishy, weeds, goose, splash, above, ripple, bubbles, drips, jet, lips, JET, swim, drop, PERCH, dark };
})();
