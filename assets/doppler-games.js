/* The two games on the Doppler effect and Mach cone page: Speeding ticket and Save the coffee.
   Load after kit.js, people.js and game.js. The page calls Game.draw(t) while the game tab is open.
   People and cars are in metres (k pixels to a metre), measured up from the ground, with y down as on the canvas. */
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
/* a head seen from the front, r its half width, look: -1 to 1, toward the left or right. o: li (Mr. Li), cop, mood, hair, wet (coffee on his face, 0 to 1) */
function head(x, cx, cy, r, o) {
  const e = edge(r / 0.175) * 10 / r, z = Math.max(1, 5.5 / r), m = o.mood || 'calm', skin = o.cop ? '#a96f46' : SKIN, line = o.cop ? '#6d4226' : '#b97b50', T = (o.look || 0) * 1.8;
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
  if (o.cop) E([['M-9.3 -4.6L-9.7 1.6Q-8.4 .6 -8 -4ZM9.3 -4.6L9.7 1.6Q8.4 .6 8 -4Z', '#2a1b16', INK, 0.8], ['M-10 -7.6Q-14.4 -13.6 -9 -15.6Q0 -18.6 9 -15.6Q14.4 -13.6 10 -7.6Q0 -10.8 -10 -7.6Z', '#2b3f66', INK], ['M-10.2 -4.6Q0 -7.8 10.2 -4.6L10.2 -8Q0 -11.2 -10.2 -8Z', '#c8434a', INK], ['M-9 -5Q0 -1.4 9 -5Q5.8 -7 0 -7Q-5.8 -7 -9 -5Z', '#1b2740', INK], ['M0 -14.8L1.9 -12.8L0 -10.6L-1.9 -12.8Z', '#ffd35c', INK, 0.9]]);
  else { const h = HAIR[o.hair || 'dry']; E([[h[0], '#1b1d26', INK], [h[1], 0, '#5d6980', 1.1]]); }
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
  const e = edge(k) / k, cop = o.cop, top = cop ? '#3d5a8c' : '#ffc93c', legs = cop ? '#26375c' : '#3f62a0', shoe = cop ? '#20283a' : '#8a4f28', skin = cop ? '#a96f46' : SKIN;
  x.save(); x.translate(px, py); x.scale(k, k); x.lineJoin = x.lineCap = 'round';
  if (!o.bust) for (const s of [-1, 1]) {
    const K = [s * 0.112, -0.44], A = [s * 0.128, -0.13]; limb(x, [[s * 0.123, -0.24], A], [0.09, 0.09], '#fbfcfe', e); x.save(); x.translate(s * 0.13, -0.09); x.rotate(-s * 0.16); art(x, [['M-.062 -.05Q-.09 .02 -.088 .06L.088 .06Q.09 .02 .062 -.05Z', shoe, INK], ['M-.092 .058L.092 .058L.09 .088L-.09 .088Z', '#1a1512', INK]], k); x.restore();
    cuffed(x, K, A, 0.075, 0.126, INK, e, () => limb(x, [[s * 0.082, -0.79], K, A], [0.17, 0.142, 0.12], legs, e)); if (cop) art(x, [[`M${s * 0.158} -.76L${s * 0.178} -.44L${s * 0.183} -.215`, 0, '#c8434a', 0.02]], k);
  }
  art(x, [['M-.168 -.86L-.17 -.76Q-.1 -.69 0 -.69Q.1 -.69 .17 -.76L.168 -.86Z', legs], ['M-.066 -1.27L-.062 -1.36L.062 -1.36L.066 -1.27Z', dark(skin, 0.88), INK], [BODY, top, INK]], k);
  x.save(); x.clip(Game.path(BODY));
  if (cop) art(x, [['M-.3 -1.4L-.1 -1.4L-.035 -1.1L-.035 -.8L-.3 -.8ZM.3 -1.4L.1 -1.4L.035 -1.1L.035 -.8L.3 -.8Z', '#d9e35a', INK], ['M-.3 -.98L-.04 -.98M.3 -.98L.04 -.98', 0, '#f6f8fb', 0.045]], k);
  else art(x, [['M-.17 -.876Q0 -.846 .17 -.876', 0, dark(top, 0.66), 0.014], ['M-.082 -1.31Q0 -1.236 .082 -1.31', 0, dark(top, 0.66), 0.02]], k);
  if (o.wet > 0.02) { x.globalAlpha *= clamp(o.wet * 3, 0, 1); art(x, [['M-.1 -1.16Q-.02 -1.24 .05 -1.15Q.12 -1.08 .05 -1.02Q.05 -.92 .015 -.92Q-.02 -.93 -.015 -1.02Q-.14 -1.04 -.1 -1.16Z', '#8a5733', INK, e * 0.7]], k); }
  x.restore();
  if (cop) art(x, [['M-.163 -.85Q0 -.82 .163 -.85L.167 -.79Q0 -.76 -.167 -.79Z', '#1b2740', INK], ['M-.03 -.838L.03 -.838L.03 -.774L-.03 -.774Z', '#ffd35c', INK, e * 0.8]], k);
  for (const s of [-1, 1]) {
    const { p, e: el, w, b, h } = reach(o.arms, s), g = [s * Math.sin(b), Math.cos(b)], n = [s * Math.cos(b), -Math.sin(b)], J = (a, c) => [w[0] + g[0] * a + n[0] * c, w[1] + g[1] * a + n[1] * c], q = clamp((b / D - 27) / 22, -1, 1);
    if (o.gear) o.gear(s, h, b);
    for (const [gg, c] of [[e, INK], [0, skin]]) { const cap = (pt, wd) => { x.fillStyle = c; x.beginPath(); pt.forEach(([a, bb], i) => { const r = wd[i] / 2 + gg; x.moveTo(a + r, bb); x.arc(a, bb, r, 0, TAU); if (i < pt.length - 1) { const [mm, nn] = pt[i + 1], l = Math.hypot(mm - a, nn - bb) || 1, u = -(nn - bb) / l, v = (mm - a) / l, t = wd[i + 1] / 2 + gg; x.moveTo(a + u * r, bb + v * r); x.lineTo(a - u * r, bb - v * r); x.lineTo(mm - u * t, nn - v * t); x.lineTo(mm + u * t, nn + v * t); x.closePath(); } }); x.fill('nonzero'); }; cap([J(0.01, 0), J(0.05, 0), J(0.082, 0)], [0.08, 0.112, 0.09]); cap([J(0.022, 0.03 * q), J(0.052, 0.066 * q)], [0.046, 0.04]); }
    limb(x, [p, el, w], [0.122, 0.106, 0.09], top, e);
    x.save(); x.clip(Game.path(BODY)); x.fillStyle = cop ? '#d9e35a' : top; x.beginPath(); x.arc(p[0], p[1], 0.061 + e * 1.3, 0, TAU); x.fill(); x.restore();
  }
  x.restore(); head(x, px, py - 1.495 * k, 0.175 * k, o);
}

/* ====================================================================== cars, 3.7 m long, centred on px with the wheels on py, facing right (s = 1) or left */
const SHELL = 'M-1.84 -.42L-1.84 -.86Q-1.84 -.98 -1.74 -1.02L-1.62 -1.06L-1.34 -1.6Q-1.28 -1.72 -1.1 -1.72L.32 -1.72Q.48 -1.72 .58 -1.6L.98 -1.08L1.58 -.98Q1.84 -.93 1.86 -.7L1.86 -.42Q1.86 -.32 1.74 -.32L-1.72 -.32Q-1.84 -.32 -1.84 -.42Z';
const PANE = ['M-1.2 -1.56L-.42 -1.56L-.42 -1.1L-1.43 -1.1Z', 'M-.31 -1.56L.3 -1.56Q.4 -1.56 .46 -1.48L.77 -1.1L-.31 -1.1Z'];
/* o: cop, roll (how far it has come, for the wheels), lights (time, for the roof bar), driver(k): draws who is inside, open: the front window is down */
function car(x, px, py, k, s, o) {
  const c = o.cop ? '#eef2f7' : '#e8603c';
  at(x, px, py, k, () => { x.scale(s, 1);
    art(x, [['M-1.9 .02Q0 .1 1.9 .02L1.7 -.08L-1.7 -.08Z', 'rgba(10,18,30,.35)'], [SHELL, c, INK], ['M-1.84 -.62L1.86 -.62L1.86 -.42Q1.86 -.32 1.74 -.32L-1.72 -.32Q-1.84 -.32 -1.84 -.42Z', o.cop ? '#2b3f66' : dark(c, 0.84)], [PANE[0], '#23344f', INK], [PANE[1], o.open ? '#1a2740' : '#23344f', INK]], k);
  });
  if (o.driver) { x.save(); x.translate(px, py); x.scale(k * s, k); x.beginPath(); x.clip(Game.path(o.open ? 'M-.31 -1.56L.3 -1.56Q.4 -1.56 .46 -1.48L.77 -1.1L-.31 -1.1Z' : PANE[1])); x.scale(1 / k / s, 1 / k); x.translate(-px, -py); o.driver(k); x.restore(); }
  at(x, px, py, k, () => { x.scale(s, 1);
    if (o.cop) { const on = o.lights !== undefined, a = on && Math.floor(o.lights * 3) % 2; art(x, [['M-.72 -1.74L-.72 -1.86Q-.72 -1.9 -.68 -1.9L-.38 -1.9L-.38 -1.74Z', on ? a ? '#ff5a5f' : '#8d2f3a' : '#b2414a', INK], ['M-.38 -1.9L-.08 -1.9Q-.04 -1.9 -.04 -1.86L-.04 -1.74L-.38 -1.74Z', on ? a ? '#2c4f8f' : '#6db2ff' : '#3a66ad', INK], ['M1.86 -.84L1.98 -.84L1.98 -.4L1.86 -.4', 0, '#20283a', 0.06]], k); }
    art(x, [[PANE[1], 0, INK], ['M-.365 -1.1L-.365 -.4M-1.5 -1.02L.98 -1.02', 0, dark(o.cop ? '#c3ccd8' : c, 0.72), 0.02], ['M-.18 -.92L.02 -.92M-1.2 -.92L-1 -.92', 0, INK, 0.045],
      ['M1.62 -.94Q1.82 -.9 1.85 -.72L1.66 -.72Q1.56 -.8 1.62 -.94Z', '#ffe9a6', INK], ['M-1.84 -.9L-1.72 -.94L-1.72 -.7L-1.84 -.7Z', '#d2364a', INK], ['M1.5 -.42L1.86 -.42M-1.84 -.42L-1.5 -.42', 0, INK, 0.05]], k);
    for (const wx of [-1.12, 1.12]) { art(x, [[`M${wx - 0.44} -.32A.44 .44 0 0 1 ${wx + 0.44} -.32Z`, '#141c2b']], k); x.save(); x.translate(wx, -0.34); x.rotate((o.roll || 0) / 0.34); art(x, [['M-.34 0A.34 .34 0 1 0 .34 0A.34 .34 0 1 0 -.34 0Z', '#222c3d', INK], ['M-.2 0A.2 .2 0 1 0 .2 0A.2 .2 0 1 0 -.2 0Z', '#b9c4d3', INK], ['M0 -.17L0 .17M-.147 -.085L.147 .085M-.147 .085L.147 -.085', 0, '#5d6a7e', 0.035]], k); x.restore(); }
  });
  if (o.cop) txt(x, 'POLICE', px + s * 0.1 * k, py - 0.455 * k, { a: 'center', s: Math.max(7, 0.22 * k), w: 900, c: '#fff' });
}
const atWheel = (x, px, py, k, s) => () => head(x, px + s * 0.1 * k, py - 1.27 * k, 0.165 * k, { li: true, look: s * 1.2 });

/* ====================================================================== the ticket game: numbers
   All pitches come from f' = f0 (v ± vo) / (v ∓ vs). A round: { kind, vs and vo (m/s), sv: the speed of sound, T, f0, fp (reading), fq (second reading), limit, over }.
   come: he comes toward the officer. The officer's own car: vo > 0 toward him, vo < 0 away */
const OK = 3, hear = (f0, v, vs, come, vo = 0) => f0 * (v + vo) / (v + (come ? -vs : vs));
const LIM = [[50, [68, 82], null], [60, [70, 92], null], [80, [92, 118], [67, 72]], [100, [112, 135], [70, 90]]];
/* only numbers where rounding every step to 3 digits still lands inside the margin, and where the usual mistakes land outside it */
const s3 = v => +(+v).toPrecision(3);
function carRoutes(r) {
  const v = s3(r.sv), vo = s3(r.vo), top = s3(v + vo), end = m => s3(s3(Math.abs(m)) * 3.6), out = [];
  if (r.two) { const a = s3(r.fp - r.fq), b = s3(r.fp + r.fq), q = s3(r.fp / r.fq); out.push(end(s3(v * a) / b), end(v * s3(a / b)), end(v * (r.fp - r.fq) / (r.fp + r.fq)), end(s3(v * s3(q - 1)) / s3(q + 1)), end(v * (q - 1) / (q + 1))); }
  else for (const fp of [r.fp, s3(r.fp)]) out.push(end(v - s3(s3(r.f0 * top) / fp)), end(v - s3(s3(r.f0 / fp) * top)), end(v - s3(r.f0 * top / fp)), end(v - s3(top / s3(fp / r.f0))));
  return out;
}
function fair(r) {
  if (carRoutes(r).some(u => Math.abs(u - r.kmh) > OK - 0.05)) return false;
  const far = s => Math.abs(s * 3.6 - r.kmh) > OK + 0.9, by = (v, vo) => r.two ? v * (r.fp - r.fq) / (r.fp + r.fq) : Math.abs(v - r.f0 * (v + vo) / r.fp);
  return (r.T === undefined || r.chase || far(by(343, r.vo))) && (!r.vo || far(by(r.sv, 0)) && far(by(r.sv, -r.vo))) && (r.two || r.vo || far(r.sv * Math.abs(r.fp / r.f0 - 1)));
}
function newCar(n, over) {
  for (;;) {
    const [limit, hi, lo] = pick(over ? LIM : LIM.filter(q => q[2])), kmh = rnd(...(over ? hi : lo), 1), vs = kmh / 3.6, r = { n, limit, over, kmh, vs, vo: 0, okm: 0, f0: rnd(390, 525, 1) };
    if (n === 1) { r.come = true; r.sv = 343; } else if (n === 2) { r.come = false; r.sv = 343; } else { r.T = -rnd(n === 3 ? 18 : 12, 32, 1); r.sv = V0 + KT * r.T; /* cold enough that 343 m/s gives a wrong speed */ r.come = n === 3 ? Math.random() < 0.5 : true; }
    if (n === 4) { r.chase = Math.random() < 0.5; r.come = !r.chase; r.okm = r.chase ? rnd(70, 110, 5) : rnd(50, 80, 5); r.vo = r.okm / 3.6; if (r.chase && Math.abs(r.okm - kmh) < 8) continue; }
    if (n === 5) r.two = true;
    r.fp = +hear(r.f0, r.sv, vs, r.come, r.vo).toFixed(1); if (r.two) r.fq = +hear(r.f0, r.sv, vs, false).toFixed(1); if (!fair(r)) continue; return r;
  }
}
/* the speed the displayed numbers lead to, and the reading some other speed (m/s) would have made */
const solve = r => r.two ? r.sv * (r.fp - r.fq) / (r.fp + r.fq) : r.come ? r.sv - r.f0 * (r.sv + r.vo) / r.fp : r.f0 * (r.sv + r.vo) / r.fp - r.sv;
const wouldRead = (r, vs) => r.two ? r.fp * (r.sv - vs) / (r.sv + vs) : hear(r.f0, r.sv, vs, r.come, r.vo);

/* ====================================================================== the coffee game: numbers. t runs from the moment the jet is over the start (Mr. Li, or in the last round the school) */
const HOLD = 0.5, KM = 1000;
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
const G = { game: 'ticket', mine: false }, num = e => Kit.minus(+(+e.value).toFixed(3)); /* mine: the student has set the box or the slider in this round, so the notes show it */
for (const id of ['gv', 'gm', 'gt']) $(id).addEventListener('input', () => { G.mine = true; });
const layout = (W, H, nar) => { const strip = nar ? 28 : 36, foot = nar ? 122 : 112; return { W, H, nar, y0: strip, y1: H - foot, foot, strip }; };
/* the notes under the picture: [label, symbol, subscript, words, colour] in columns */
function notes(x, L, list, left = 0) {
  const { W, H, nar, y1, foot } = L; flat(x, '#0f1829', left, y1, W - left, foot); flat(x, '#33415c', left, y1, W - left, 1.5);
  const n = nar ? 2 : 3, rows = Math.ceil(list.length / n), pad = nar ? 12 : 20, cw = (W - left - pad) / n, rh = (foot - (nar ? 6 : 10)) / rows;
  list.forEach(([label, s, sub, words, c], i) => { if (!label) return; const a = left + pad + cw * (i % n), b = y1 + (nar ? 4 : 6) + rh * Math.floor(i / n), z = nar ? left ? 14 : 15 : 18;
    txt(x, label, a, b + rh * 0.27, { s: nar ? 11.5 : 13, w: 600, c: C.TM }); if (s) sym(x, s, sub, a, b + rh * 0.68, { s: z, vec: false, c: c || C.TX, tail: ' = ' + words }); else txt(x, words, a, b + rh * 0.68, { s: z, w: 700, c: c || C.TX }); });
}
function bubble(x, rows, cx, cy, tip, s, W) {
  const w = Math.max(...rows.map(t => width(x, t, s, 700))) + 26, h = rows.length * (s + 4) + 14; cx = clamp(cx, w / 2 + 6, W - w / 2 - 6);
  const a = cx - w / 2, b = cy - h / 2, q = clamp(tip[0], a + 22, a + w - 22), top = tip[1] < cy, y = top ? b : b + h, u = top ? 2 : -2;
  x.lineJoin = 'round'; x.strokeStyle = INK; x.lineWidth = 2; x.fillStyle = '#fff'; rr(x, a, b, w, h, 12); x.fill(); x.stroke();
  x.beginPath(); x.moveTo(q - 9, y + u / 2); x.lineTo(tip[0], tip[1]); x.lineTo(q + 9, y + u / 2); x.fill(); x.stroke(); flat(x, '#fff', q - 8.4, y - 2, 16.8, 4);
  rows.forEach((t, i) => txt(x, t, cx, b + 7 + (s + 4) * (i + 0.5) + 0.5, { a: 'center', s, w: 700, c: INK }));
}
const tag = (x, t, px, py, s, c = '#fff', bg = '#101b2e') => { const w = width(x, t, s, 800) + 18; x.fillStyle = bg; rr(x, px - w / 2, py - s * 0.5 - 6, w, s + 12, 8); x.fill(); x.strokeStyle = c; x.lineWidth = 1.5; x.stroke(); txt(x, t, px, py + 0.5, { a: 'center', s, w: 800, c }); return w; };

/* ---- the road at dusk: flat bands, close colours, no outlines */
const seeded = n => () => (n = (n * 16807) % 2147483647) / 2147483647;
const puff = (g, a, b, z, c, d) => { g.save(); g.translate(a, b); g.scale(z, z); g.fillStyle = c; g.fill(Game.path('M-46 12Q-60 10 -56 -2Q-50 -14 -36 -10Q-30 -28 -8 -26Q8 -34 22 -18Q42 -22 46 -4Q62 0 54 12Z')); g.fillStyle = d; g.fill(Game.path('M-46 12Q-58 10 -56 2Q-30 8 -8 3Q24 9 55 3Q60 8 54 12Z')); g.restore(); };
const spruce = (g, a, b, h, c, trunk) => { flat(g, trunk, a - h * 0.035, b - h * 0.16, h * 0.07, h * 0.16); g.fillStyle = c; g.strokeStyle = dark(c, 0.84); g.lineWidth = 1; for (const [u, w, q] of [[0.1, 0.27, 0.42], [0.32, 0.215, 0.36], [0.54, 0.155, 0.46]]) { g.beginPath(); g.moveTo(a, b - h * (u + q)); g.quadraticCurveTo(a + h * w * 0.4, b - h * (u + q * 0.35), a + h * w, b - h * u); g.quadraticCurveTo(a, b - h * (u - 0.05), a - h * w, b - h * u); g.quadraticCurveTo(a - h * w * 0.4, b - h * (u + q * 0.35), a, b - h * (u + q)); g.fill(); g.stroke(); } };
const round = (g, a, b, h, c, trunk) => { g.strokeStyle = trunk; g.lineCap = 'round'; g.lineWidth = h * 0.075; g.beginPath(); g.moveTo(a, b); g.lineTo(a, b - h * 0.5); g.moveTo(a, b - h * 0.34); g.lineTo(a + h * 0.13, b - h * 0.52); g.stroke(); g.fillStyle = c; g.beginPath(); for (const [u, v, r] of [[-0.2, 0.55, 0.19], [0.2, 0.55, 0.19], [-0.1, 0.76, 0.2], [0.12, 0.74, 0.21], [0, 0.6, 0.22]]) { g.moveTo(a + u * h + r * h, b - v * h); g.arc(a + u * h, b - v * h, r * h, 0, TAU); } g.fill(); g.strokeStyle = dark(c, 0.84); g.lineWidth = Math.max(1, h * 0.022); g.beginPath(); for (const [u, v] of [[-0.18, 0.56], [0.08, 0.7], [0.18, 0.52], [-0.06, 0.82]]) { g.moveTo(a + (u - 0.07) * h, b - v * h); g.quadraticCurveTo(a + u * h, b - (v - 0.05) * h, a + (u + 0.07) * h, b - v * h); } g.stroke(); };
function roadScene(g, L, k, yR) {
  const { W, nar, y0 } = L, R = seeded(41), yG = yR - 0.95 * k, sky = ['#1d3a67', '#244577', '#2c5186', '#365f94', '#426da1']; sky.forEach((c, i) => flat(g, c, 0, y0 + (yG - y0) * i / 5, W, (yG - y0) / 5 + 1));
  g.fillStyle = '#f3dba0'; g.beginPath(); g.arc(W * 0.115, y0 + (yG - y0) * 0.24, nar ? 11 : 17, 0, TAU); g.fill();
  const z = nar ? 0.42 : 0.72; puff(g, W * 0.3, y0 + (yG - y0) * 0.2, z, '#5b7fb0', '#4f73a5'); puff(g, W * 0.63, y0 + (yG - y0) * 0.31, z * 0.8, '#5b7fb0', '#4f73a5'); puff(g, W * 0.93, y0 + (yG - y0) * 0.17, z * 0.9, '#5b7fb0', '#4f73a5');
  const ridge = (y, amp, c, q) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, yG + 2); for (let i = 0; i <= 80; i++) { const u = i / 80 * TAU; g.lineTo(W * i / 80, y - amp * (0.5 + 0.34 * Math.sin(1.4 * u + q) + 0.16 * Math.sin(4.3 * u + 2 * q))); } g.lineTo(W, yG + 2); g.fill(); };
  ridge(yG - 0.9 * k, 1.5 * k, '#35608a', 1.1); ridge(yG - 0.35 * k, 1 * k, '#2c587a', 3.4);
  for (let a = -5; a < W + 10; a += k * (0.24 + R() * 0.26)) spruce(g, a, yG + 2, k * (0.75 + R() * 0.65), '#25525f', '#25424f');
  flat(g, '#2f6a54', 0, yG - 2, W, yR - yG + 40);
  /* houses along the street, lit windows, a fence */
  const house = (a, w, wall, roof, far) => { const h = 1.25 * k, b = yG + 0.14 * k; flat(g, wall, a, b - h, w * k, h); g.fillStyle = roof; g.beginPath(); g.moveTo(a - 0.2 * k, b - h); g.lineTo(a + w * k * 0.28, b - h - 0.85 * k); g.lineTo(a + w * k * 0.72, b - h - 0.85 * k); g.lineTo(a + w * k + 0.2 * k, b - h); g.fill(); flat(g, dark(roof, 0.88), a + w * k * 0.68, b - h - 1.05 * k, 0.26 * k, 0.5 * k); g.strokeStyle = dark(roof, 0.86); g.lineWidth = 1; g.beginPath(); for (const q of [0.25, 0.5, 0.75]) { g.moveTo(a + mix(-0.2 * k, w * k * 0.28, q), b - h - 0.85 * k * q); g.lineTo(a + mix(w * k + 0.2 * k, w * k * 0.72, q), b - h - 0.85 * k * q); } g.stroke();
    for (const q of [0.12, 0.68]) { flat(g, '#f0d58f', a + w * k * q, b - h * 0.76, w * k * 0.2, h * 0.36); g.strokeStyle = dark(wall, 0.7); g.lineWidth = 1.4; g.strokeRect(a + w * k * q, b - h * 0.76, w * k * 0.2, h * 0.36); g.beginPath(); g.moveTo(a + w * k * (q + 0.1), b - h * 0.76); g.lineTo(a + w * k * (q + 0.1), b - h * 0.4); g.stroke(); } flat(g, far, a + w * k * 0.42, b - h * 0.66, w * k * 0.16, h * 0.66); };
  house(W * 0.06, 2.7, '#58759b', '#3f5a80', '#8a4d4d'); house(W * 0.43, 3, '#6b7f9d', '#4a5d80', '#3e6b63'); if (!nar) house(W * 0.72, 2.6, '#58759b', '#3f5a80', '#a07a3f');
  g.strokeStyle = '#5f87a0'; g.lineWidth = Math.max(1.2, k * 0.045); g.beginPath(); const fy = yG + 0.2 * k; for (let a = 4; a < W; a += k * 0.3) { g.moveTo(a, fy); g.lineTo(a, fy - 0.42 * k); } g.moveTo(0, fy - 0.33 * k); g.lineTo(W, fy - 0.33 * k); g.moveTo(0, fy - 0.12 * k); g.lineTo(W, fy - 0.12 * k); g.stroke();
  round(g, W * 0.345, yG + 0.24 * k, 2.3 * k, '#2f7259', '#4b4a45'); round(g, W * 0.655, yG + 0.24 * k, 2 * k, '#2f7259', '#4b4a45'); spruce(g, W * 0.015, yG + 0.3 * k, 2.5 * k, '#286552', '#4b4a45'); spruce(g, W * 0.985, yG + 0.3 * k, 2.8 * k, '#286552', '#4b4a45');
  g.strokeStyle = '#3f7f64'; g.lineWidth = 1.3; g.beginPath(); for (let i = 0; i < W / 9; i++) { const a = R() * W, b = mix(yG + 0.3 * k, yR - 0.52 * k, R()); g.moveTo(a - 2.4, b - 3.4); g.lineTo(a, b); g.lineTo(a + 2.4, b - 3.4); } g.stroke();
  /* curb, road, near edge */
  const r0 = yR - 0.42 * k, r1 = yR + 0.5 * k; flat(g, '#8494ab', 0, r0 - 0.1 * k, W, 0.1 * k + 1); flat(g, '#3b475f', 0, r0, W, r1 - r0); flat(g, '#c9d2de', 0, r0 + 0.07 * k, W, Math.max(1.4, 0.04 * k)); g.fillStyle = '#dcc56c'; for (let a = -0.3 * k; a < W; a += 1.5 * k) g.fillRect(a, r1 - 0.17 * k, 0.8 * k, Math.max(1.8, 0.055 * k)); flat(g, '#2a5d49', 0, r1, W, L.y1 - r1 + 2); flat(g, '#6f7f97', 0, r1, W, 0.07 * k);
  g.strokeStyle = '#3b7459'; g.beginPath(); for (let i = 0; i < W / 14; i++) { const a = R() * W, b = mix(r1 + 0.2 * k, L.y1, R()); g.moveTo(a - 2.4, b - 3.4); g.lineTo(a, b); g.lineTo(a + 2.4, b - 3.4); } g.stroke();
}
/* the speed limit sign, as they look in Ontario. w: its width in pixels, (px, py) the foot of the post */
function sign(x, px, py, w, n) {
  const h = w * 1.25, top = py - w * 1.62 - (h - w) * 0.6; x.fillStyle = '#b7c2d0'; x.strokeStyle = INK; x.lineWidth = 1.4; x.beginPath(); x.rect(px - w * 0.045, top, w * 0.09, py - top); x.fill(); x.stroke();
  rr(x, px - w / 2, top - w * 0.1, w, h, w * 0.08); x.fillStyle = '#fff'; x.fill(); x.lineWidth = 2; x.stroke(); rr(x, px - w * 0.45, top - w * 0.05, w * 0.9, h - w * 0.1, w * 0.05); x.lineWidth = 1; x.stroke();
  const c = { a: 'center', w: 800, c: '#10151d' }; txt(x, 'MAXIMUM', px, top + w * 0.11, { ...c, s: w * 0.165 }); txt(x, n, px, top + w * 0.5, { ...c, s: w * (n > 99 ? 0.47 : 0.6) }); txt(x, 'km/h', px, top + w * 0.93, { ...c, s: w * 0.18 });
}
/* the listening dish in the officer's hand: turned by a, in metres */
const dish = (x, k, a) => { x.save(); x.rotate(a); art(x, [['M-.03 -.02L.03 -.02L.03 .13L-.03 .13Z', '#2b3446', INK], ['M-.05 -.1L.13 -.1L.13 -.005L-.05 -.005Z', '#4a566c', INK], ['M.13 -.25Q.02 -.05 .13 .15Q.2 .06 .2 -.05Q.2 -.16 .13 -.25Z', '#e9eef5', INK], ['M.17 -.05L.27 -.05', 0, INK, 0.03]], k); x.restore(); };

/* ====================================================================== Speeding ticket */
const T = { n: 0, st: 'drive', t: 0, miss: 0, call: '', right: 0, order: [] }, SHOW = 6, TF = 2.7; /* SHOW: how much the squeeze of the wave fronts is exaggerated */
const LINES = {
  ticket: [['But officer, my', 'coffee was getting cold!'], ['In my defence, the', 'Grade 11s started marking!'], ['Fair. Your physics', 'is better than my driving.'], ['Can I hand this in', 'late for part marks?'], ['I was testing', 'the Doppler effect!']],
  star: [['A gold star?', 'I usually give those out!'], ['Finally, a perfect', 'mark in driving!'], ['I’m putting this', 'on the fridge.'], ['Best Tuesday', 'of my life!']],
  wrong: [['Umm, officer? Could', 'you check the sign?'], ['But I was', 'being so good!']],
};
function carRound() {
  if (!T.n || T.n >= 5) { T.n = 0; T.right = 0; const o = [true, true, true, false, false]; for (let i = 4; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } T.order = o; }
  T.n++; T.r = newCar(T.n, T.order[T.n - 1]); T.st = 'drive'; T.t = 0; T.miss = 0; T.out = null; T.lines = null; setCall(''); G.blank = true; G.mine = false; ask(); clearOut();
}
const NOTE = [
  '', 'Mr. Li is coming toward the parked officer with his horn stuck on. Work out his speed, then decide.',
  'He has already gone past, and the officer reads the pitch from behind.',
  'Same job on a freezing night. What does the cold do to the speed of sound?',
  () => T.r.chase ? 'The officer is driving too, right behind him. Both cars move the same way.' : 'The officer is driving too. The two cars are heading toward each other.',
  'Nobody knows the true pitch of this horn, but the meter caught it before and after he went past.'];
const ASK = ['', 'Car 1 of 5: he’s coming toward the officer', 'Car 2 of 5: he’s driving away', 'Car 3 of 5: check the thermometer', () => 'Car 4 of 5: ' + (T.r.chase ? 'the officer is following him' : 'the officer is driving toward him'), 'Car 5 of 5: a horn nobody has measured'];
const say = q => typeof q === 'function' ? q() : q;
function ask() { Game.say(say(ASK[T.n])); $('gnote').textContent = say(NOTE[T.n]); $('ggo').textContent = 'Make the call'; $('ggo').disabled = false; }
function setCall(v) { T.call = v; document.querySelectorAll('#gcall button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); }
function judge(u) {
  const r = T.r, s = solve(r) * 3.6, near = Math.abs(u - s); T.u = u; T.fu = wouldRead(r, u / 3.6);
  if (near > OK) {
    const ms = Math.abs(u - s / 3.6) < 0.7, F = `At ${f(u, u % 1 ? 1 : 0)} km/h the ${r.two ? 'second reading' : 'meter'} would be ${f(T.fu)} Hz.`;
    T.out = 'off'; T.word = ms ? 'That looks like m/s. The sign is in km/h.' : near < 6 ? F + ' Close, but not it.' : F;
    T.hint = ms ? '' : near < 6 ? 'Check your equation, then your rounding.' : T.miss < 1 ? '' : r.two ? 'Write the Doppler equation twice, once for each reading. The same f₀ is in both.' : r.n === 4 ? 'Give each car its own sign. Is it moving toward the other one, or away?' : r.n === 3 ? 'Find the speed of sound from the temperature first. Then pick the sign on the bottom.' : 'He’s the source. Moving toward the officer, or away? That picks the sign on the bottom.';
  } else if ((T.call === 'yes') !== r.over) { T.out = r.over ? 'gone' : 'sorry'; T.word = 'Your speed is right, but that’s the wrong call.'; T.hint = 'Compare his speed with the sign.'; }
  else { const zone = (r.limit === 80 ? 'an ' : 'a ') + r.limit; T.out = r.over ? 'ticket' : 'star'; T.word = r.over ? `Caught! ${f(s, 0)} km/h in ${zone} zone` : `${f(s, 0)} km/h in ${zone} zone: a perfect driver`; }
  T.won = T.out === 'ticket' || T.out === 'star'; const q = LINES[T.out === 'sorry' ? 'wrong' : T.out]; T.lines = q && pick(q); if (!T.won) T.miss++; else if (!T.miss) T.right++;
  Game.say(T.out === 'off' ? 'Not quite' : 'Checking…'); T.st = 'play'; T.t = 0; T.told = false; $('ggo').disabled = true; clearOut();
}
function verdict() { T.told = true; Game.say(T.won ? T.word : T.out === 'off' ? T.word : T.word, T.won ? 'win' : 'miss'); Game.done(T.won);
  if (T.won) { T.st = 'won'; $('ggo').disabled = false; $('ggo').textContent = T.n < 5 ? 'Next car' : 'New shift'; worked(); if (T.n === 5) $('gnote').textContent = `Shift over. You got ${T.right} of 5 cars right on the first try.`; } else tell(T.hint); }
/* his method with this car's numbers, after a win */
function worked() {
  const r = T.r, s = solve(r), a = []; if (r.T !== undefined) a.push(`v = 331.4 + 0.606(${f(r.T, 0)}) = ${f(r.sv)} m/s`); if (r.vo) a.push(`v<sub>o</sub> = ${r.okm} ÷ 3.6 = ${f(r.vo)} m/s`); const sv = r.T === undefined ? '343' : f(r.sv);
  if (r.two) a.push(`Before: f′ = f<sub>0</sub>·v / (v − v<sub>s</sub>)`, `After: f′ = f<sub>0</sub>·v / (v + v<sub>s</sub>)`, `Divide: ${f(r.fp)} / ${f(r.fq)} = (v + v<sub>s</sub>) / (v − v<sub>s</sub>)`);
  else { const top = r.vo ? `(v + v<sub>o</sub>)` : 'v'; a.push(`f′ = f<sub>0</sub>·${top} / (v ${r.come ? '−' : '+'} v<sub>s</sub>)`, `v ${r.come ? '−' : '+'} v<sub>s</sub> = ${f(r.f0)}(${r.vo ? sv + ' + ' + f(r.vo) : sv}) / ${f(r.fp)} = ${f(r.sv + (r.come ? -s : s))} m/s`); }
  a.push(`v<sub>s</sub> = ${f(s)} m/s × 3.6 = ${f(s * 3.6, 0)} km/h`); show('How it works out', a);
}
const items = r => [
  ['Mr. Li’s horn', 'f', '0', r.two ? '?' : f(r.f0) + ' Hz', r.two ? C.YE : 0], [r.two ? 'Meter, before he passes' : 'The meter hears', 'f′', '', T.st === 'drive' && T.t < T.lock1 ? '…' : f(r.fp) + ' Hz', '#7fe3ff'],
  r.T === undefined ? ['Speed of sound', 'v', '', '343 m/s'] : ['Air temperature', 'T', '', f(r.T, 0) + ' °C'], ['Speed limit', '', '', r.limit + ' km/h'],
  r.two ? ['Meter, after he passes', 'f′', '', T.st === 'drive' && T.t < T.lock2 ? '…' : f(r.fq) + ' Hz', '#7fe3ff'] : r.vo ? ['The officer’s car', 'v', 'o', r.okm + ' km/h'] : ['The officer', '', '', 'parked'], ['Mr. Li’s speed', 'v', 's', '?', C.YE]];

function drawTicket(dt, x, L) {
  const { W, nar, y0, y1 } = L, r = T.r, k = nar ? 25 : clamp((y1 - y0) * 0.125, 34, 52), yR = y1 - 1.05 * k, c = 0.28 * W, u = SHOW * r.vs / r.sv * c, yv = yR - 0.78 * k; T.t += dt;
  /* where everyone is, and when the clock stops */
  const xo0 = r.two ? 0.5 : r.n === 4 ? r.chase ? 0.2 : 0.8 : r.come ? nar ? 0.74 : 0.77 : 0.17, xf = r.two ? 0.86 : r.n === 4 ? r.chase ? 0.64 : 0.27 : r.come ? 0.27 : 0.7, rate = r.two ? 0.66 * W / u / 4.6 : 1, TFz = r.two ? 0.72 * W / u : TF;
  T.lock1 = r.two ? 0.2 * W / u / rate : 1.6; T.lock2 = r.two ? (0.72 - 0.1) * W / u / rate : 9;
  const go = T.st === 'drive' ? T.t * rate : T.st === 'think' ? TFz : TFz + T.t * (T.out === 'gone' ? 2.6 : T.out === 'off' ? 1.7 : 1.2);
  if (T.st === 'drive' && go >= TFz) { T.st = 'think'; }
  const uo = r.vo ? SHOW * r.vo / r.sv * c * (r.chase ? 1 : -1) : 0, now = T.st === 'drive' ? Math.min(go, TFz) : go, X = s => xf * W + u * (s - TFz), Xo = xo0 * W + uo * (now - TFz), px = X(now), nose = 1.75 * k;
  const close = T.st === 'won' || T.st === 'play' && ['ticket', 'star', 'sorry'].includes(T.out) && T.t > 1.5;
  if (T.st === 'play') { if (!T.told && T.t > (T.out === 'off' ? 0.9 : T.out === 'gone' ? 1.2 : 2.5)) verdict(); if (T.st === 'play' && T.t > (T.out === 'sorry' ? 5.2 : 3.6)) { T.st = 'think'; $('ggo').disabled = false; } }
  if (T.st === 'won' || close) { T.sc = (T.sc || 0) + dt; closeUp(x, L); }
  else { T.sc = 0;
    x.save(); x.beginPath(); x.rect(0, y0, W, y1 - y0); x.clip();
    Game.put(x, Game.sheet(x, 'road', '1', W, L.H, g => roadScene(g, L, k, yR)), 0, 0);
    /* wave fronts: each one is a circle round the place where the horn made it */
    { const lam = 0.052 * W, P = lam / c, end = T.st === 'play' && T.out !== 'gone' && T.out !== 'off' ? TFz + 0.9 : 1e9; x.save(); x.beginPath(); x.rect(0, y0, W, yR - 0.1 * k - y0); x.clip(); x.lineWidth = nar ? 1.5 : 2; const last = Math.floor(Math.min(now, end) / P); for (let i = last; i > last - 46; i--) { const te = i * P, R = c * (now - te); if (R < 3) continue; const al = clamp(0.85 - R / (0.95 * W), 0, 1); if (al < 0.03) break; x.strokeStyle = `rgba(150,222,255,${al.toFixed(3)})`; x.beginPath(); x.arc(X(te) + nose, yv, R, Math.PI, TAU); x.stroke(); } x.restore(); }
    const sw = nar ? 40 : clamp(k * 1.4, 50, 72), sx = r.two ? (nar ? 0.3 : 0.36) * W : r.chase ? 0.42 * W : r.n === 4 ? 0.52 * W : r.come ? 0.9 * W : 0.36 * W; sign(x, nar && r.come && !r.two && r.n !== 4 ? 0.92 * W : sx, yR - 0.52 * k, sw, r.limit);
    const hx = Xo, hit = T.st === 'drive' && T.t < T.lock1 ? '…' : (r.two && now >= (0.72 - 0.1) * W / u ? f(r.fq) : f(r.fp)) + ' Hz';
    if (!r.vo) { const left = px < hx, t = T.st === 'play' && T.out === 'gone', aim = r.come && !r.two ? -1 : r.two ? left ? -1 : 1 : 1, up = [72, 22], down = [14, -8], wave = [118 + (reduce ? 0 : 14 * Math.sin(T.t * 9)), 40]; const other = t ? wave : down, arms = aim < 0 ? [...up, ...other] : [...other, ...up];
      person(x, hx, yR - 0.5 * k, k, { cop: true, arms, look: aim, mood: t ? T.t > 1.3 ? 'wow' : 'glee' : 'calm', gear: (s, h) => { if (s !== aim) return; x.save(); x.translate(h[0], h[1]); x.scale(s, 1); dish(x, k, 0); x.restore(); } }); }
    else car(x, Xo, yR, k, r.chase ? 1 : -1, { cop: true, roll: (now * uo) / k * (r.chase ? 1 : -1), lights: T.st === 'play' && T.out !== 'off' ? T.t : undefined, driver: () => head(x, Xo + (r.chase ? 1 : -1) * 0.1 * k, yR - 1.27 * k, 0.16 * k, { cop: true, look: r.chase ? 1 : -1 }) });
    if (px < W + 3 * k) car(x, px, yR, k, 1, { roll: now * u / k, driver: atWheel(x, px, yR, k, 1) });
    /* labels: the pitch over the officer, a velocity arrow over each moving car */
    const s1 = nar ? 13 : 16, high = r.vo ? yR - 2.1 * k - (nar ? 42 : 54) : yR - 2.85 * k; if (Xo > 20 && Xo < W - 20) { const w = width(x, hit, s1, 800) + 18; tag(x, hit, clamp(Xo, w / 2 + 6, W - w / 2 - 6), high, s1, '#7fe3ff'); }
    if (T.st !== 'play' && px > 1.4 * k && px < W - 2.2 * k && (r.vo || Math.abs(px - Xo) > 2.6 * k)) { const b = yR - 2.1 * k; arrow(x, px - 0.8 * k, b, px + 0.9 * k, b, '#ffd60a', nar ? 2.5 : 3.5); sym(x, 'v', 's', px, b - (nar ? 15 : 20), { a: 'center', s: nar ? 15 : 18, c: '#ffd60a' }); }
    if (r.vo && T.st !== 'play') { const d = r.chase ? 1 : -1, b = yR - 2.1 * k; arrow(x, Xo - d * 0.8 * k, b, Xo + d * 0.9 * k, b, '#fff', nar ? 2.5 : 3.5); sym(x, 'v', 'o', Xo, b - (nar ? 15 : 20), { a: 'center', s: nar ? 15 : 18, c: '#fff' }); }
    if (T.st === 'play' && (T.out === 'gone' || T.out === 'off') && T.t < 1.5 && px < W * 0.86) bubble(x, T.out === 'gone' ? ['Thanks! Bye!'] : ['Try again, officer!'], px, yR - 2.75 * k, [px + 0.2 * k, yR - 1.8 * k], nar ? 13 : 15, W);
    x.restore();
  }
  const list = items(r); if (T.st === 'play' && T.out === 'off' || T.st === 'think' && T.out === 'off') list[5] = [`At your ${f(T.u, T.u % 1 ? 1 : 0)} km/h`, 'f′', '', f(T.fu) + ' Hz', '#ffb3a7']; if (T.st !== 'won' && G.mine && !(T.out === 'off' && T.st !== 'drive' && +$('gv').value === T.u)) list[5] = ['Your answer', 'v', 's', num($('gv')) + ' km/h', C.YE]; if (T.st === 'won') list[5] = ['Mr. Li’s speed', 'v', 's', f(solve(r) * 3.6, 0) + ' km/h', '#ffe04a'];
  notes(x, L, list);
}
/* pulled over: both cars at the curb, larger */
function closeUp(x, L) {
  const { W, nar, y0, y1 } = L, h = y1 - y0, k = h / 2.62, yR = y1 - 0.2 * k, t = T.sc, out = T.out, r = T.r, px = nar ? 0.42 * W : 0.47 * W; x.save(); x.beginPath(); x.rect(0, y0, W, h); x.clip();
  Game.put(x, Game.sheet(x, 'near', '1', W, L.H, g => { const sky = ['#244577', '#2c5186', '#365f94']; sky.forEach((c, i) => flat(g, c, 0, y0 + (h - 0.9 * k) * i / 3, W, (h - 0.9 * k) / 3 + 1)); puff(g, W * 0.13, y0 + h * 0.2, nar ? 0.5 : 0.95, '#5b7fb0', '#4f73a5'); puff(g, W * 0.86, y0 + h * 0.14, nar ? 0.42 : 0.8, '#5b7fb0', '#4f73a5');
    const yG = yR - 0.75 * k, R = seeded(7); for (let a = -10; a < W + 20; a += k * (0.14 + 0.16 * R())) spruce(g, a, yG + 3, k * (0.55 + 0.45 * R()), '#2c587a', '#2c4a63'); flat(g, '#2f6a54', 0, yG, W, h); for (const [a, q] of [[0.05, 1.7], [0.92, 1.9]]) spruce(g, W * a, yG + 0.12 * k, q * k, '#286552', '#4b4a45');
    g.strokeStyle = '#3f7f64'; g.lineWidth = 1.5; g.beginPath(); for (let i = 0; i < W / 16; i++) { const a = R() * W, b = mix(yG + 8, yR - 0.36 * k, R()); g.moveTo(a - 3, b - 5); g.lineTo(a, b); g.lineTo(a + 3, b - 5); } g.stroke(); flat(g, '#8494ab', 0, yR - 0.33 * k, W, 0.06 * k); flat(g, '#3b475f', 0, yR - 0.27 * k, W, h); flat(g, '#c9d2de', 0, yR - 0.22 * k, W, 2.5); }), 0, 0);
  const sx = nar ? 0.93 * W : 0.93 * W; sign(x, sx, yR - 0.34 * k, nar ? 46 : 74, r.limit);
  car(x, px - 4.15 * k, yR, k, 1, { cop: true, lights: reduce ? 0 : t });
  const give = ease((t - 0.35) / 0.5), take = out === 'sorry' ? 0 : ease((t - 0.8) / 0.4), mood = out === 'star' ? t > 0.9 ? 'glee' : 'calm' : out === 'ticket' ? t > 0.9 ? 'sad' : 'calm' : t > 0.9 ? 'wow' : 'calm';
  /* he leans to the open window */
  car(x, px, yR, k, 1, { open: true, driver: () => { x.save(); x.translate(px + 0.1 * k, yR - 1.27 * k); at(x, 0, 0, k, () => art(x, [['M-.3 .4L-.27 .24Q-.22 .17 -.09 .15L.09 .15Q.22 .17 .27 .24L.3 .4Z', '#ffc93c', INK], ['M-.08 .15Q0 .2 .08 .15', 0, '#a98427', 0.02]], k)); head(x, 0, 0, 0.155 * k, { li: true, mood, look: 0.8 * give }); x.restore(); } });
  /* his forearm on the door, reaching out for it */
  { const a = mix(98, 80, take) * D, el = [px + 0.2 * k, yR - 1.04 * k], w = [el[0] + 0.235 * k * Math.sin(a), el[1] - 0.235 * k * Math.cos(a) * 0.4], hd = [w[0] + 0.06 * k, w[1] - 0.005 * k]; limb(x, [w, hd], [0.075 * k, 0.1 * k], SKIN, edge(k)); limb(x, [el, w], [0.105 * k, 0.09 * k], '#ffc93c', edge(k)); T.hand = hd; }
  const ox = px + 1.4 * k, ang = mix(20, 74, give), arms = [ang, mix(-10, 14, give), 16, -10];
  person(x, ox, yR + 0.12 * k, k, { cop: true, arms, look: -0.9, mood: out === 'sorry' ? t > 1.2 ? 'wow' : 'calm' : out === 'star' ? 'glee' : 'calm', gear: (s, h, b) => { if (s > 0) return; x.save(); x.translate(h[0] - 0.05, h[1]); if (out === 'star') { x.translate(-0.06, -0.05); art(x, [[starPath, '#ffd60a', INK]], k); } else { x.rotate(-0.12); art(x, [['M-.2 -.15L.03 -.15L.03 .13L-.2 .13Z', '#fff7d6', INK], ['M-.2 -.15L.03 -.15L.03 -.085L-.2 -.085Z', '#ffd35c', INK], ['M-.16 -.03L-.01 -.03M-.16 .025L-.01 .025M-.16 .08L-.07 .08', 0, '#7d7a68', 0.016]], k); } x.restore(); } });
  if (T.lines && t > 0.95) bubble(x, T.lines, px - 0.55 * k, y0 + (nar ? 25 : 36), [px + 0.02 * k, yR - 1.6 * k], nar ? 13 : 16, W);
  if (t < 0.3) { x.globalAlpha = 1 - t / 0.3; flat(x, '#101b2e', 0, y0, W, h); }
  x.restore();
}
const starPath = 'M0 -.15L.044 -.052L.15 -.046L.068 .022L.094 .125L0 .067L-.094 .125L-.068 .022L-.15 -.046L-.044 -.052Z';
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
    J.word = J.won ? `Boom at ${f(r.tb)} s. Not a drop spilled!` : u < r.tb ? 'Too early. The lid was off again when the boom came.' : 'Too late. The boom got there before the lid.';
    J.hint = u < 0.3 ? 'With the jet right overhead, its cone is still behind it.' : r.n === 5 && Math.abs(u - plain) < 0.4 ? 'That’s the time from right over Mr. Li. The clock starts at the school.' : r.n < 5 && Math.abs(u - down) < 0.3 ? 'That’s how long sound takes to fall straight down. The boom rides the edge of the cone.' : J.miss < 1 ? '' : r.n === 5 ? 'How far has the jet flown, from the school, when the cone reaches him?' : r.n === 4 ? 'Speed of sound first, then M, then θ. Then use the right triangle under the jet.' : 'In the triangle, find how far the jet has flown past him. Then use its speed.'; }
  if (!J.won) J.miss++; else if (!J.miss) J.right++; J.st = 'play'; J.t = 0; J.told = false; J.boom = 0; Game.say('Here it comes…'); $('ggo').disabled = true; clearOut();
}
function landed() { J.told = true; Game.say(J.word, J.won ? 'win' : 'miss'); Game.done(J.won); if (J.won) { $('ggo').disabled = false; $('ggo').textContent = J.n < 5 ? 'Next jet' : 'New set of jets'; workedJet(); if (J.n === 5) $('gnote').textContent = `All five jets are gone. You saved the coffee ${J.right} times out of 5 on the first try.`; } else tell(J.hint); }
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
const cat = (x, px, py, k, up) => { at(x, px, py - up * 11, k, () => art(x, [[up > 0.05 ? 'M.3 -.3Q.55 -.55 .45 -.95' : 'M.28 -.1Q.6 -.05 .55 -.4', 0, INK, 0.16], [up > 0.05 ? 'M.3 -.3Q.55 -.55 .45 -.95' : 'M.28 -.1Q.6 -.05 .55 -.4', 0, '#e89a4a', 0.09], ['M-.25 0Q-.35 -.55 0 -.6Q.38 -.55 .34 0Z', '#e89a4a', INK], ['M-.36 -.62L-.4 -1.02L-.2 -.88L.02 -.88L.2 -1.02L.18 -.62Q.12 -.44 -.1 -.44Q-.32 -.44 -.36 -.62Z', '#e89a4a', INK], ['M-.22 -.7L-.21 -.7M.02 -.7L.03 -.7', 0, INK, up > 0.05 ? 0.14 : 0.08]], k)); };
/* tiny Mr. Li at his table, so that everyone can see where he sits */
const cafe = (x, px, py, k, jump) => { person(x, px - 0.1 * k, py - jump * 5, k, { li: true, arms: [16, -10, 30, 30], hair: jump > 0.05 ? 'up' : 'dry', mood: jump > 0.05 ? 'wow' : 'calm' }); at(x, px + 0.72 * k, py, k, () => art(x, [['M-.4 -.76L.4 -.76L.4 -.68L-.4 -.68Z', '#c98242', INK], ['M0 -.68L0 -.04M-.22 -.02L.22 -.02', 0, INK, 0.09], ['M-.09 -.98L.1 -.98L.08 -.77L-.07 -.77Z', '#fff', INK]], k)); };

function drawCoffee(dt, x, L) {
  const { W, H, nar, y0, y1 } = L, r = J.r, gh = nar ? 20 : 30, yG = y1 - gh, x00 = r.d ? (nar ? 0.12 : 0.13) * W : (nar ? 0.2 : 0.24) * W, s = Math.min((yG - y0 - (nar ? 30 : 42)) / r.h, (W - x00 - (nar ? 26 : 44)) / (r.d + r.x)), hp = r.h * s, yJ = yG - hp, kp = nar ? 17 : 25, xl = x00 + r.d * s, xs = r.d ? x00 : null; J.t += dt;
  /* the flight: t is the time since the jet was over the start, sped up so that the boom comes about four seconds later */
  const rate = Math.max(1, r.tb / 3.7), t0 = -(xs === null ? xl : xs) / s / r.v - 0.2 * rate, playing = J.st !== 'think', now = playing ? t0 + J.t * rate : 0, px = (xs === null ? xl : xs) + r.v * now * s, tanT = Math.tan(r.theta), since = playing ? (now - r.tb) / rate : -1;
  J.since = playing ? since : undefined; if (playing && since >= 0.7 && !J.told) landed(); if (J.st === 'play' && since > (J.won ? 1.2 : 3.8)) { if (J.won) J.st = 'won'; else { J.st = 'think'; $('ggo').disabled = false; } }
  x.save(); x.beginPath(); x.rect(0, y0, W, y1 - y0); x.clip(); Game.put(x, Game.sheet(x, 'town', [r.n, xs === null ? 0 : xs.toFixed(1), xl.toFixed(1)].join(), W, H, g => townScene(g, L, yG, r, xs, xl)), 0, 0);
  const hits = a => { const u = playing ? (px - hp / tanT - a) / s / r.v / rate : -1; return u > 0 && u < 0.5 && !reduce ? Math.sin(u / 0.5 * Math.PI) : 0; };
  if (playing) {
    /* wave fronts, then the cone's edge, drawn from the same speeds */
    x.save(); x.beginPath(); x.rect(0, y0, W, yG - y0); x.clip(); x.lineWidth = nar ? 1.3 : 1.7; const P = 30 / s / r.v * (nar ? 0.8 : 1); for (let i = Math.floor(now / P), n = 0; n < 60; i--, n++) { const R = r.sv * (now - i * P) * s, a = clamp(0.8 - R / (W * 0.75), 0, 1); if (a < 0.03) break; x.strokeStyle = `rgba(255,255,255,${a.toFixed(3)})`; x.beginPath(); x.arc((xs === null ? xl : xs) + r.v * i * P * s, yJ, R, 0, TAU); x.stroke(); }
    for (const [c, w] of [[INK, nar ? 5 : 6], ['#ff5a6a', nar ? 2.4 : 3]]) { x.strokeStyle = c; x.lineWidth = w; x.lineJoin = 'round'; x.beginPath(); x.moveTo(px - 2 * hp / tanT, yJ + 2 * hp); x.lineTo(px, yJ); x.lineTo(px - 2 * hp / tanT, yJ - 2 * hp); x.stroke(); } x.restore();
  }
  const cats = (xl - (nar ? 50 : 92)); cat(x, xs === null || cats > xs + (nar ? 32 : 54) ? cats : xl + (nar ? 76 : 150), yG + gh * 0.5, nar ? 12 : 17, hits(xs === null || cats > xs + (nar ? 32 : 54) ? cats : xl + (nar ? 76 : 150))); cat(x, W * 0.9, yG + gh * 0.6, nar ? 12 : 17, hits(W * 0.9));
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
  } else { jet(x, px, yJ, nar ? 8 : 12); const qx = xl + 1.5 * kp, qy = top + 0.35 * kp; if (px > 0 && px - (qy - 10 - yJ) / tanT < qx - 6) lab(px > xl ? 'Past him, still quiet' : 'Still quiet', qx, qy, { a: 'left', s: nar ? 12 : 14 }); if (since >= 0 && since < 1.1) lab('BOOM!', clamp(xl, 50, W - 60), top - (nar ? 14 : 20), { s: nar ? 20 : 28, c: '#ffe04a' }); }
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
/* the two little drawings on the start screens */
const ICON = {
  ticket: '<path d="M4 46h56" stroke="#0f1520" stroke-width="3" fill="none"/><path d="M8 44v-9q0-3 3-3l3-1 5-10q1-2 3-2h14q2 0 3 2l7 9 8 2q3 1 3 5v7z" fill="#e8603c" stroke="#0f1520" stroke-width="2.400"/><path d="M19 31l4-8h7v8zM33 23h5l6 8H33z" fill="#dff3ff" stroke="#0f1520" stroke-width="2"/><circle cx="19" cy="45" r="5" fill="#fff" stroke="#0f1520" stroke-width="2.600"/><circle cx="45" cy="45" r="5" fill="#fff" stroke="#0f1520" stroke-width="2.600"/><path d="M56 22q5 5 0 12M50 16q-3-4-9-5M61 17q7 10 0 22" stroke="#fff" stroke-width="3" fill="none"/>',
  coffee: '<path d="M2 12L44 6 14 34z" fill="#ff5a6a" stroke="#0f1520" stroke-width="2.200"/><path d="M58 5L38 2l5 5-4 5z" fill="#fff" stroke="#0f1520" stroke-width="2.200"/><path d="M45 38h4a6 6 0 0 1 0 12h-4" fill="none" stroke="#0f1520" stroke-width="3"/><path d="M20 34h26v14a8 8 0 0 1-8 8H28a8 8 0 0 1-8-8z" fill="#fff" stroke="#0f1520" stroke-width="2.400"/><path d="M17 28q16-7 32 0v6H17z" fill="#d64550" stroke="#0f1520" stroke-width="2.400"/><path d="M27 43h.01M38 43h.01M29 48q3.500 3 7 0" stroke="#0f1520" stroke-width="2.600" fill="none"/>',
};

/* the choice between the two games. Each has its own How to play; the shared start screen shows whichever is chosen */
const INTRO2 = {
  ticket: { t: 'Speeding Ticket', c: '#7cc8ff', goal: 'Catch Mr. Li speeding, using only the pitch of his horn.', e: ICON.ticket,
    steps: ['Watch him drive, then read the officer’s meter and the notes under the picture.', 'Work out his speed in km/h. Type it in or use the slider.', 'Compare it with the sign: <b>Ticket</b> or <b>No ticket</b>?', 'Press <b>Make the call</b>. Within 3 km/h counts.'] },
  coffee: { t: 'Save the Coffee', c: '#ffb35c', goal: 'Cover Mr. Li’s coffee just as the sonic boom arrives.', e: ICON.coffee,
    steps: ['Read the numbers under the picture.', 'Work out the jet’s Mach number, or the time the boom takes to reach him. Then type it in or use the slider.', 'Press <b>Set the alarm</b> or <b>Cover it</b>. He can only hold the lid down for one second.'] },
};
window.INTRO = { ...INTRO2.ticket };
const seen = { ticket: true };
const marks = { ticket: [0, 0], coffee: [0, 0] };
function choose(g) {
  marks[G.game] = [Game.won, Game.tries]; [Game.won, Game.tries] = marks[g]; $('score').textContent = `Score: ${Game.won} of ${Game.tries}`;
  G.game = g; document.querySelectorAll('#gpick button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === g)); $('gvc').hidden = $('gcall').hidden = g !== 'ticket'; $('gmc').hidden = $('gtc').hidden = true; Object.assign(window.INTRO, INTRO2[g]); clearOut();
  document.querySelectorAll('.inv [data-g]').forEach(e => { e.hidden = e.dataset.g !== g; });
  /* a try that was still playing starts over; a finished round makes way for the next */
  if (g === 'ticket') { if (T.r && T.st !== 'won') { if (T.st === 'play') T.st = 'think'; ask(); } else carRound(); }
  else if (J.r && !(J.st === 'won' || J.won && J.told)) { J.st = 'think'; askJet(); } else { J.won = false; jetRound(); }
  G.blank = true; G.mine = false;
  /* the first visit to the other game opens on its own steps */
  const help = document.querySelector('.gi-b'); if (!seen[g] && help) { seen[g] = true; help.click(); const q = document.querySelector('.gi'); if (q) { q.querySelector('#gi-t').textContent = INTRO2[g].t; q.querySelector('.gi-s span').textContent = 'Start'; } }
}
document.querySelectorAll('#gpick button').forEach(b => { b.onclick = () => { if (G.game !== b.dataset.v) choose(b.dataset.v); }; });
document.querySelectorAll('#gcall button').forEach(b => { b.onclick = () => { if (T.st === 'think' || T.st === 'drive') { setCall(b.dataset.v); clearOut(); } }; });
$('ggo').onclick = () => {
  if (G.game === 'ticket') { if (T.st === 'won') return carRound(); if (T.st === 'play') return; if (!T.call) { if (window.Nope) Nope.no('ggo', 'Ticket or no ticket? Choose one first.'); return tell('Ticket or no ticket? Choose one first.'); } judge(+$('gv').value); }
  else { if (J.st === 'won' || J.won && J.told) { J.won = false; return jetRound(); } if (J.st === 'play') return; cover(+$(J.n === 1 ? 'gm' : 'gt').value); }
};
$('gre').onclick = () => { if (G.game === 'ticket') { if (T.st === 'think') { T.st = 'drive'; T.t = 0; } } else if (J.st === 'think' || J.st === 'won') { if (J.st === 'won') { J.t = 0; J.st = 'play'; J.told = true; } } };
$('gnew').onclick = () => { if (G.game === 'ticket') { if (T.st === 'play') return; T.n--; T.n < 0 && (T.n = 0); const w = T.right; carRound(); T.right = w; } else { if (J.st === 'play') return; J.n--; jetRound(); } };
/* an empty box at the start of each round, so that nobody hands in the last answer again */
const wipe = () => { if (!G.blank || !window.Typed || !document.querySelector('.ty-on')) return; G.blank = false; Typed.boxes.forEach(b => { b.e.value = ''; b.tell(''); }); };
carRound(); jetRound(); choose('ticket');
Game.setup({ canvas: 'c6', aria: 'The game. In Speeding ticket, Mr. Li drives past a police officer with his horn blowing. In Save the coffee, a supersonic jet flies over Mr. Li, who is having coffee. The numbers are listed under the picture and the question is beside it.', leave() { if (G.game === 'ticket') { if (T.st === 'play') { T.st = 'think'; $('ggo').disabled = false; } } else if (J.st === 'play') { J.st = 'think'; $('ggo').disabled = false; } },
  draw(dt) { const { x, W, H, nar } = Kit.fit($('c6'), 0.62, 1, 600), L = layout(W, H, nar); wipe(); $('gre').hidden = G.game === 'coffee' && J.st !== 'won'; (G.game === 'ticket' ? drawTicket : drawCoffee)(dt, x, L); Game.banner(x, W, nar, L.strip); } });
window.DopplerGames = { T, J, G, newCar, newJet, solve, wouldRead, hear, choose, OK, HOLD };
}
