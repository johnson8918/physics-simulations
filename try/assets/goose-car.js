/* Find the Goose (sph3u/sound-waves.html), the ending of a whole hunt: Mr. Li has his keys back, but the goose is already in the driver's seat. Load after goose.js, whose goose, keys and scenery it uses.
   It only draws. The fifth place is already won and counted when it starts, and the button starts a new hunt at any moment.
   Depths, from the back: sky, trees and school; the snow bank; Mr. Li on his way round; inside the car the far windows, the far seat with Mr. Li, the wheel, the goose with its wing on the wheel; the near doors with their glass; Mr. Li in front of the car */
const GooseCar = (() => {
  const { TAU, clamp, mix, disc } = Kit, INK = '#14202e', A = GooseArt, soft = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); }, at = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
  const trace = (x, q) => { x.beginPath(); q.forEach((p, i) => i ? p.length === 4 ? x.quadraticCurveTo(...p) : x.lineTo(...p) : x.moveTo(...p)); };
  const form = (x, q, c, e, ed = INK) => { trace(x, q); x.closePath(); x.lineJoin = 'round'; if (c) { x.fillStyle = c; x.fill(); } if (e) { x.strokeStyle = ed; x.lineWidth = e; x.stroke(); } };
  const pen = (x, q, c, w, cap = 'round') => { trace(x, q); x.strokeStyle = c; x.lineWidth = w; x.lineCap = cap; x.lineJoin = 'round'; x.stroke(); };
  /* when things happen, in seconds: he walks up, the window goes down, the goose honks, he walks round the front, sits down, and it honks to go */
  const WALK = [0.15, 1.25], DOWN = [1.55, 1.95], HONK = 2.1, ROUND = [3.2, 5.0], SIT = [5.0, 5.3], GO = 5.75, END = 6.7, SOUNDS = [['jingle', 0.55, 0.7], ['honk', HONK, 1], ['thud', SIT[1], 0.25], ['honk', GO, 0.8]];
  const BLUE = '#3d93c9', LOW = '#2f6f9b', LINE = '#1d4f72', SNOW = '#f4f9fd', SNOWED = '#8ba4c0', GLASS = '#22344f';
  const WF = [[1.27, 0.95], [1.5, 1.36, 1.74, 1.49], [2.0, 1.565, 2.56, 1.57], [2.56, 0.95]], WR = [[2.68, 0.95], [2.68, 1.57], [3.02, 1.55, 3.18, 1.46], [3.42, 1.26, 3.62, 0.95]];

  function lot(g, W, top, bot, k, gy) {
    const hor = gy - 0.95 * k, V = { W, k: k * 0.62, top, moon: W < 520 ? 0.62 : 0.8 }, nar = W < 520; A.sky(g, V, hor, 4); A.hills(g, W, hor - 0.1 * k, 0.32 * k, '#2c4468', 0.01, 1.4); for (let i = 0; i < W / (0.24 * k) + 1; i++) A.pine(g, i * 0.24 * k + (i * 37 % 11), hor + 4, k * (0.42 + 0.3 * ((i * 7) % 5) / 5), i % 3 ? '#1f3b45' : '#1a323d', '#9fb8d2');
    A.school(g, W * (nar ? -0.1 : 0.02), hor + 3, 2.1 * k, k * 0.82, 0); g.fillStyle = '#cbdcea'; g.fillRect(0, hor, W, bot - hor); A.bank(g, W, hor + 0.2 * k, k * 0.8, '#e6f0f8', '#8ba9c4', 12, hor + 0.42 * k); g.fillStyle = '#dbe8f2'; g.fillRect(0, hor + 0.4 * k, W, bot - hor);
    /* parking lines under the snow, and two tracks behind the car */ for (const u of [0.04, 0.34, 0.64, 0.94]) pen(g, [[W * u, hor + 0.46 * k], [W * (0.5 + (u - 0.5) * 1.5), bot]], '#fff', Math.max(2, 0.035 * k), 'butt'); A.lamp(g, W * (nar ? 0.93 : 0.965), hor + 0.34 * k, 1.3 * k, k * 0.9, -1);
  }
  /* a wheel with its tire, rim and five spokes. turn: how far round it is */
  function wheel(x, a, b, r, e, turn) { disc(x, a, b, r, '#1c232e', INK, e); disc(x, a, b, r * 0.7, '#aeb9c6', INK, e * 0.8); disc(x, a, b, r * 0.58, '#4a5665', null); for (let i = 0; i < 5; i++) { const t = turn + i * TAU / 5; pen(x, [[a, b], [a + r * 0.62 * Math.cos(t), b + r * 0.62 * Math.sin(t)]], '#c4cdd8', r * 0.17, 'butt'); } disc(x, a, b, r * 0.17, '#dbe3ec', INK, e * 0.6); }
  /* W, top, bot: the picture. t: seconds since it began. still: one quiet picture. P: { man, head } from the page */
  function win(x, W, top, bot, t, still, P) {
    if (still) t = 60; const H = bot - top, nar = W < 520, k = Math.min(H / 2.62, W / 5.35), gy = bot - 0.3 * k, a0 = W / 2 - (nar ? 1.95 : 1.9) * k, e = clamp(0.017 * k, 1.1, 2.4), out = still ? 1 : soft(t / 0.3), hum = still || t < GO - 0.4 ? 0 : 1, a = a0, jig = hum * Math.sin(t * 34) * 0.004 * k, b = gy + jig, pulse = (p, q) => soft((t - p) / 0.08) * soft((q - t) / 0.12), open = still ? 0 : Math.max(pulse(HONK, HONK + 0.42), pulse(HONK + 0.48, HONK + 0.92), pulse(GO, GO + 0.42), pulse(GO + 0.48, GO + 0.92));
    const Q = q => q.map(p => p.map((v, i) => i % 2 ? b - v * k : a + v * k)), F = (q, c, w = e, ed = INK) => form(x, Q(q), c, w, ed), L = (q, c, w, cap) => pen(x, Q(q), c, w * k, cap), X = u => a + u * k, Y = v => b - v * k;
    x.save(); x.beginPath(); x.rect(0, top, W, H); x.clip(); x.globalAlpha = out; Game.put(x, Game.sheet(x, 'lot', '', W, bot + 2, g => { g.save(); g.beginPath(); g.rect(0, top, W, H); g.clip(); lot(g, W, top, bot, k, gy); g.restore(); }), 0, 0);
    const shade = (u, v, w, h, c = 'rgba(16,28,46,.28)') => { x.fillStyle = c; x.beginPath(); x.ellipse(u, v, w * k, h * k, 0, 0, TAU); x.fill(); };

    /* where he is: up to the window in front of the car, back round its nose, along the far side, into the far seat */
    const TURN = ROUND[0] + 0.5, BACK = TURN + 0.3, near = t < BACK, x0 = -0.55, stop = 0.62, nose = -0.62, far = 2.16; let px, dir = 1, walked = null, deep = 0; /* deep: 0 on our side of the car, 1 on its far side */
    if (t < WALK[1]) { px = mix(Math.min(x0, -a / k - 0.4), stop, at(t, ...WALK)); walked = px + 9; } else if (t < ROUND[0]) px = stop; else if (t < TURN) { px = mix(stop, nose, at(t, ROUND[0], TURN)); dir = -1; walked = stop - px; } else if (near) { deep = at(t, TURN, BACK); px = nose; walked = deep * 0.45; } else { deep = 1; px = mix(nose, far, at(t, BACK, ROUND[1])); walked = 0.45 + px - nose; }
    const wow = t > HONK && t < HONK + 1, li = q => { const c = X(px), y = gy + mix(0.17, -0.16, deep) * k, k2 = k * mix(1, 0.95, deep), u = soft((t - HONK - 0.75) / 0.4); if (deep < 1) shade(c, y + 1, 0.27, 0.05); x.save(); if (dir < 0) { x.translate(2 * c, 0); x.scale(-1, 1); }
      /* the keys hang from his fist: up in the air on the way, down again after the honk */ q.hand = [mix(0.37, 0.27, u), mix(1.42, 0.86, u)]; A.keys(x, c + (q.hand[0] + 0.045) * k2, y - (q.hand[1] + 0.02) * k2, 0.3 * k2, t, Math.max(soft((t - 0.4) / 0.2) * soft((1.6 - t) / 0.3) * 0.6, t > ROUND[0] ? 0.3 : 0)); P.man(x, c, y, k2, q); x.restore(); };
    if (!near && t < SIT[0]) li({ mood: 'ouch', walk: walked, lean: 3 });

    /* ---- the car. First what is under and in it */
    shade(X(2.1), gy + 0.01 * k, 2.25, 0.1); F([[0.5, 0.2], [3.75, 0.2], [3.75, 0.5], [0.5, 0.5]], '#141c28', 0);
    for (const u of [0.86, 3.36]) disc(x, X(u), gy - 0.34 * k, 0.392 * k, '#141c28', null);
    { const add = q => { Q(q).forEach((p, i) => i ? p.length === 4 ? x.quadraticCurveTo(...p) : x.lineTo(...p) : x.moveTo(...p)); x.closePath(); }, lift = q => q.map(p => p.map((v, i) => i % 2 ? v < 1 ? v + 0.075 : v - 0.04 : v));
      x.save(); x.beginPath(); add(WF); add(WR); x.clip();
      /* the inside, with its lamp on: the far doors with their windows, and the seats on the far side. He can be seen through the far windows on his way round */
      F([[1.1, 0.8], [1.1, 1.7], [3.8, 1.7], [3.8, 0.8]], 'rgba(130,170,208,.5)', 0); x.beginPath(); add([[1.1, 0.8], [1.1, 1.7], [3.8, 1.7], [3.8, 0.8]]); add(lift(WF)); add(lift(WR)); x.fillStyle = '#c4a57c'; x.fill('evenodd'); for (const w of [WF, WR]) F(lift(w), null, e * 0.8, '#6d563a');
      F([[2.38, 0.85], [2.41, 1.18], [2.42, 1.23, 2.5, 1.23], [2.62, 1.21], [2.62, 0.85]], '#61738c', e * 0.8); F([[2.46, 1.24], [2.45, 1.44], [2.54, 1.47, 2.62, 1.43], [2.6, 1.24]], '#7688a1', e * 0.8);
      F([[3.02, 0.85], [3.05, 1.14], [3.32, 1.17], [3.38, 0.85]], '#61738c', e * 0.8);
      /* Mr. Li in the far seat, looking ahead: a short neck in a collar, sloping shoulders and his near arm, built like the standing one. d: the middle of his head */
      if (t >= SIT[0]) { const d = 1.335 + mix(0.05, 0, soft(at(t, ...SIT))) + Math.sin(t * 34) * 0.004 * hum, S = '#f0bd93', T = '#ffc93c', B = [[2.17, 0.8], [2.185, d - 0.25], [2.2, d - 0.175, 2.265, d - 0.152], [2.39, d - 0.145], [2.47, d - 0.16, 2.487, d - 0.25], [2.51, 0.8]];
        F([[2.272, d - 0.21], [2.258, d - 0.06], [2.378, d - 0.05], [2.398, d - 0.2]], S, e); F([[2.262, d - 0.115], [2.26, d - 0.07], [2.375, d - 0.07], [2.383, d - 0.112], [2.32, d - 0.142, 2.262, d - 0.115]], '#dcab83', 0);
        F(B, T, 0); F([[2.41, d - 0.145], [2.47, d - 0.16, 2.487, d - 0.25], [2.51, 0.8], [2.45, 0.8], [2.44, d - 0.25]], '#dbad34', 0); F(B, 0, e); F([[2.25, d - 0.182], [2.257, d - 0.132], [2.32, d - 0.152, 2.392, d - 0.12], [2.41, d - 0.17], [2.32, d - 0.206, 2.25, d - 0.182]], '#e0b135', e * 0.8);
        L([[2.388, d - 0.238], [2.37, 0.98], [2.24, 0.86]], INK, 0.118 + 2 * e / k); L([[2.388, d - 0.238], [2.37, 0.98], [2.24, 0.86]], T, 0.118); x.save(); x.translate(X(2.3), Y(d)); x.scale(-1, 1); P.head(x, 0, 0, 0.122 * k, 0.05, 'ouch'); x.restore(); }
      /* the wheel, seen from its side, and the goose with a wing on it */
      L([[1.34, 0.86], [1.5, 1.08]], INK, 0.075); L([[1.34, 0.86], [1.5, 1.08]], '#2b3442', 0.045); x.save(); x.translate(X(1.52), Y(1.12)); x.rotate(0.32); for (const [c, w] of [[INK, 0.034 * k + 2 * e], ['#3a4658', 0.034 * k]]) { x.beginPath(); x.ellipse(0, 0, 0.04 * k, 0.17 * k, 0, 0, TAU); x.strokeStyle = c; x.lineWidth = w; x.stroke(); } x.restore();
      A.goose(x, X(2.0), Y(0.64 + 0.012 * open), k * 1.02, { left: 1, t: still ? 0 : t, open, look: 0.1 * open, mood: 'smug' });
      { const n = 0.012 * open; F([[2.02, 1.06], [1.94, 1.1, 1.84, 1.09], [1.72, 1.1, 1.62, 1.2], [1.56, 1.255, 1.5, 1.24 + n], [1.465, 1.215 + n, 1.5, 1.19 + n], [1.55, 1.17], [1.49, 1.175], [1.45, 1.155, 1.49, 1.13], [1.56, 1.11], [1.5, 1.105], [1.475, 1.08, 1.52, 1.06], [1.62, 1.03, 1.72, 0.96], [1.86, 0.86], [2.04, 0.86], [2.15, 0.98, 2.02, 1.06]], '#7a5d42'); L([[1.98, 1.03], [1.8, 1.02, 1.64, 1.13]], '#a98a68', 0.018); L([[1.94, 0.96], [1.8, 0.96, 1.68, 1.05]], '#4c3726', 0.016); }
      x.restore(); }

    /* the shell, with the windows cut out of it */
    const SHELL = [[0.05, 0.3], [-0.02, 0.36, 0.0, 0.52], [0.0, 0.74, 0.16, 0.8], [0.6, 0.93, 1.1, 0.97], [1.38, 1.44, 1.72, 1.58], [2.3, 1.72, 3.12, 1.61], [3.52, 1.48, 3.84, 1.0], [4.12, 0.96, 4.18, 0.78], [4.24, 0.56, 4.2, 0.3], [3.74, 0.24], [3.74, 0.6, 3.36, 0.72], [2.98, 0.6, 2.98, 0.24], [1.24, 0.24], [1.24, 0.6, 0.86, 0.72], [0.48, 0.6, 0.48, 0.24]];
    x.beginPath(); for (const s of [SHELL, WF, WR]) { Q(s).forEach((p, i) => i ? p.length === 4 ? x.quadraticCurveTo(...p) : x.lineTo(...p) : x.moveTo(...p)); x.closePath(); } x.fillStyle = BLUE; x.fill('evenodd'); x.save(); trace(x, Q(SHELL)); x.closePath(); x.clip(); F([[-0.1, 0.1], [-0.1, 0.46], [4.3, 0.46], [4.3, 0.1]], LOW, 0); L([[0.12, 0.79], [1.2, 0.93, 4.1, 0.86]], '#7cbde2', 0.022); F([[3.82, 1.04], [4.2, 0.9], [4.3, 0.2], [4.02, 0.2]], 'rgba(20,50,80,.16)', 0); x.restore(); F(SHELL, null, e * 1.15);
    /* the glass: the near front one goes down into its door */
    const down = still ? 1 : soft(at(t, ...DOWN)); for (const [w, d] of [[WF, down], [WR, 0]]) { x.save(); trace(x, Q(w)); x.closePath(); x.clip(); if (d < 1) { const y = d * 0.64; F(w.map(p => p.map((v, i) => i % 2 ? v - y : v)), w === WF ? '#6f93b4' : 'rgba(52,80,116,.62)', 0); for (const [u, l] of [[0.25, 0.09], [0.42, 0.035]]) L([[w[0][0] + u, 0.8 - y], [w[0][0] + u + 0.55, 1.7 - y]], 'rgba(255,255,255,.4)', l, 'butt'); if (d) L([[w[0][0] - 0.1, 1.565 - y], [2.7, 1.565 - y]], '#cfe0ee', 0.016); } x.restore(); F(w, null, e * 1.1, INK); }
    /* doors, handles, mirror, lights, bumpers, a plate */
    for (const q of [[[1.25, 0.95], [1.21, 0.7, 1.3, 0.34], [2.6, 0.34], [2.62, 0.94]], [[2.62, 0.94], [2.6, 0.34], [2.92, 0.34], [3.0, 0.62, 3.3, 0.76], [3.68, 0.95]]]) { trace(x, Q(q)); x.strokeStyle = LINE; x.lineWidth = e * 0.9; x.stroke(); } for (const u of [2.34, 3.18]) { L([[u, 0.83], [u + 0.17, 0.835]], INK, 0.05); L([[u, 0.83], [u + 0.17, 0.835]], '#cfd9e4', 0.026); }
    F([[1.36, 1.0], [1.12, 1.01], [1.09, 1.06, 1.1, 1.13], [1.14, 1.17, 1.24, 1.15], [1.35, 1.12]], BLUE, e); F([[0.03, 0.62], [0.05, 0.76], [0.4, 0.81], [0.33, 0.63]], hum ? '#fff6cf' : '#dfe9f2', e * 0.9); L([[0.18, 0.645], [0.21, 0.765]], '#9fb2c6', 0.012); F([[4.1, 0.66], [4.19, 0.66], [4.13, 0.86], [4.0, 0.86]], '#e5484d', e * 0.9);
    F([[-0.05, 0.3], [-0.05, 0.42], [0.46, 0.44], [0.47, 0.28]], '#c4cdd8', e * 0.9); F([[3.76, 0.28], [3.77, 0.44], [4.27, 0.42], [4.27, 0.3]], '#c4cdd8', e * 0.9); L([[1.3, 0.27], [2.92, 0.27]], '#8fa0b4', 0.03); L([[3.6, 1.36], [3.76, 1.7]], INK, 0.014);
    for (const u of [0.86, 3.36]) wheel(x, X(u), gy - 0.31 * k, 0.32 * k, e, 0.3);
    /* fresh snow on the roof, the hood and the tail */
    F([[1.6, 1.52], [1.56, 1.62, 1.78, 1.67], [2.0, 1.79, 2.34, 1.75], [2.74, 1.83, 3.02, 1.71], [3.34, 1.68, 3.36, 1.52], [3.22, 1.58, 3.12, 1.56], [2.92, 1.65, 2.66, 1.61], [2.4, 1.69, 2.16, 1.62], [1.92, 1.65, 1.8, 1.57], [1.7, 1.59, 1.6, 1.52]], SNOW, e * 0.8, SNOWED); F([[0.18, 0.8], [0.2, 0.96, 0.5, 0.95], [0.78, 1.06, 1.06, 1.0], [1.16, 0.98, 1.06, 0.93], [0.86, 0.95, 0.74, 0.88], [0.5, 0.92, 0.36, 0.83], [0.24, 0.84, 0.18, 0.8]], SNOW, e * 0.8, SNOWED); F([[3.72, 1.04], [3.86, 1.1, 4.1, 0.97], [4.1, 0.91, 3.98, 0.93], [3.84, 0.97, 3.72, 1.04]], SNOW, e * 0.8, SNOWED);
    /* ready to go: lights on, and small clouds from the tail pipe */
    if (hum) { const g = x.createLinearGradient(X(0.05), 0, X(-1.9), 0); g.addColorStop(0, 'rgba(255,240,170,.55)'); g.addColorStop(1, 'rgba(255,240,170,0)'); form(x, Q([[0.06, 0.77], [0.04, 0.62], [-1.9, 0.02], [-1.9, 1.02]]), 0, 0); x.fillStyle = g; x.fill(); }
    if (hum || still) for (let i = 0; i < 3; i++) { const u = still ? 0.2 + 0.28 * i : (t * 0.8 + i / 3) % 1; x.save(); x.globalAlpha = out * 0.75 * (1 - u); disc(x, X(4.34 + 0.55 * u), gy - (0.24 + 0.22 * u) * k, (0.05 + 0.1 * u) * k, '#dfe8f1', '#8fa6bf', 1.2); x.restore(); }

    /* on our side of the car */
    if (near) li({ mood: wow ? 'wow' : t < HONK ? 'glee' : 'ouch', walk: walked, lean: wow ? -7 * soft((t - HONK) / 0.12) * soft((HONK + 1 - t) / 0.3) : 2 });
    /* a few flakes in front of everything */ x.fillStyle = 'rgba(255,255,255,.9)'; for (let i = 0; i < (nar ? 16 : 34); i++) { const v = (i * 0.137 + (still ? 0 : t) * (0.05 + 0.02 * (i % 3))) % 1, u = (i * 0.381 + 0.012 * Math.sin((still ? 0 : t) + i)) % 1; x.beginPath(); x.arc(u * W, top + v * H, i % 4 ? 1.3 : 2, 0, TAU); x.fill(); }
    if (open > 0.35) { const s = (nar ? 26 : 44) * (0.85 + 0.2 * open); x.save(); x.translate(X(nar ? 2.35 : 2.3), Math.max(top + s * 0.75, Y(2.02))); x.rotate(-0.06); Game.label(x, 'HONK!', 0, 0, { s, w: 900, c: '#ffe04a' }); x.restore(); }
    x.restore();
  }
  return { win, SOUNDS, END };
})();
