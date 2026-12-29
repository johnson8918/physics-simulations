/* Where a wrong answer ends when somebody drives, rides or flies out of the picture: the view follows along the same street, and something silly waits there. For any page with a road from street.js.
   Load after kit.js, sound.js, game.js, goose.js, walker.js and street.js. Used by yellow-light.js and coffee-drone.js. Nothing here judges an answer. The page writes the size of the miss on the picture (Detour.gap), because the way to a joke is not to scale.
   WHAT IS IN IT
   Detour.view(kind, E, c)            where the view and the car are, E seconds after the miss. kind: 'geese' (too short: they walk past him), 'wash' (too far: a car wash, windows open) or 'quebec' (much too far: the houses thin out into fields, a sign, and a village of geese)
                                      c: { W, k: pixels to a metre of the car, ks, n, move: as given to Street.street, nose: his bumper on the picture, v: how fast it moves, in pixels a second, gy, foot: the curb, low: the lowest edge }
                                      gives { pan, nose: his bumper on the street, street: the last argument for Street.street }. The page moves everything on the street by -pan
   Detour.lens(x, J, W, top, h)       moves in on the car at the end, where that helps. Call it before the street is drawn
   Detour.back(x, J, now), front      what stands behind the car, and in front of it. Draw the car between them, with Detour.car(J, now) in its options
   Detour.cup(q, J, now, cupOn)       his coffee on the roof, and what the way does to it: the wash turns it into a cappuccino, the wind to Quebec leans it back, a honk makes it hop. q: what the car hands to its cup option, cupOn: draws the plain cup there
   Detour.gap(x, words, nar, top, J)  the size of the miss, top left. With J, it goes before the sign of the car wash passes under it
   Detour.lawn(x, W, top, h, nar, E, now, from, kind)   a drone sets the coffee down at the wrong customer's. from: where on the picture the view opens. kind: 'lawn', 'quebec' (it lands there) or 'lunch' (a goose gets away with the lunch)
   Detour.picnic(x, a, b, u, E, now, side)        two more geese and a blanket for the goose that got away with the lunch
   Detour.drone(x, a, b, k, now)      the drone from the side, the middle of its body at (a, b), k pixels to a metre
   Detour.sounds(kind, E)             what goes with them, called every frame
   Detour.HATS                        beret, cook, police, top, shades: for GooseArt.goose(..., { hat }) */
const Detour = (() => {
  const { TAU, clamp, mix, txt, rr, line, width, reduce } = Kit, INK = '#14202e', soft = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); }, at = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
  const { form, pen, box } = Walker, disc = (x, a, b, r, c, e, w) => { x.beginPath(); x.arc(a, b, Math.max(0.2, r), 0, TAU); if (c) { x.fillStyle = c; x.fill(); } if (e) { x.strokeStyle = e; x.lineWidth = w; x.stroke(); } };
  const say = (x, t, a, b, s, c = '#fff', al = 'center') => { x.font = `800 ${s}px "Hanken Grotesk",system-ui,sans-serif`; x.textAlign = al; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.strokeStyle = INK; x.lineWidth = clamp(s * 0.17, 2, 5); x.strokeText(Kit.minus(t), a, b); x.fillStyle = c; x.fillText(Kit.minus(t), a, b); };
  /* a smooth way through [time, place, speed] */
  const way = P => t => { if (t <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) { const [a, p, v] = P[i - 1], [b, q, w] = P[i]; if (t > b) continue; const h = b - a, s = (t - a) / h, z = s * s, c = z * s; return (2 * c - 3 * z + 1) * p + (c - 2 * z + s) * h * v + (3 * z - 2 * c) * q + (c - z) * h * w; } return P[P.length - 1][1]; };

  /* ---------- hats: drawn on the head of the goose, with the middle of its head at 0, 0 */
  const on = (x, z) => ({ F: (q, c, w) => form(x, q.map(p => p.map(v => v * z)), c, w), O: (a, b, p, q, c, w) => { x.beginPath(); x.ellipse(a * z, b * z, p * z, q * z, 0, 0, TAU); x.fillStyle = c; x.fill(); if (w) { x.strokeStyle = INK; x.lineWidth = w; x.stroke(); } } });
  const HATS = {
    beret(x, z, e) { const { F, O } = on(x, z); F([[-5.2, -3], [-7.8, -6.8, -1, -8], [5.4, -8, 5, -4.4], [4.6, -3, 3.6, -2.9]], '#c8453c', e * 0.8); O(-0.6, -8.1, 0.8, 0.9, '#c8453c', e * 0.6); },
    cook(x, z, e) { const { F, O } = on(x, z); for (const [a, b, r] of [[-3.6, -9.4, 2.7], [3.2, -9.4, 2.7], [-0.2, -11, 3.1]]) O(a, b, r, r, '#fff', e * 0.8); F([[-4.2, -3.2], [-4.4, -9], [4, -9], [3.9, -3.2]], '#fff', 0); F([[-4.3, -3], [-4.3, -5.4], [4, -5.4], [4, -3]], '#eef2f6', e * 0.8); },
    police(x, z, e) { const { F, O } = on(x, z); F([[-4.8, -3.2], [-6.2, -7.6], [0, -9.4, 5.6, -7.8], [4.6, -3.2]], '#2f4a7a', e * 0.8); F([[-4.8, -3], [-4.8, -4.6], [4.6, -4.6], [4.6, -3]], '#1b2a48', e * 0.7); F([[3, -3.6], [7.6, -2.6], [7.4, -1.8], [3, -2.7]], '#1b2a48', e * 0.7); O(0.6, -6.3, 1, 1, '#ffd23a', e * 0.5); },
    top(x, z, e) { const { F } = on(x, z); F([[-3.8, -3.4], [-4.1, -11], [3.7, -11], [3.4, -3.4]], '#39434f', e * 0.8); F([[-3.9, -4.4], [-3.95, -6.2], [3.55, -6.2], [3.5, -4.4]], '#c8453c', 0); F([[-6.6, -3], [-6.6, -4.2], [6, -4.2], [6, -3]], '#39434f', e * 0.8); },
    shades(x, z, e) { const { F } = on(x, z); F([[-0.4, -3.2], [4.7, -2.9], [4.6, -0.6], [2.8, 0.6, 0.6, 0.2], [-0.4, -1]], '#0c111a', e * 0.7); pen(x, [[-4.4 * z, -2.8 * z], [0, -2.6 * z]], '#8b98a9', 0.8 * z); pen(x, [[0.9 * z, -2 * z], [2 * z, -1 * z]], 'rgba(255,255,255,.6)', 0.6 * z); }
  };
  const goose = (x, a, b, k, o) => { x.fillStyle = 'rgba(16,28,46,.26)'; x.beginPath(); x.ellipse(a, b + 0.01 * k, 0.32 * k, 0.05 * k, 0, 0, TAU); x.fill(); GooseArt.goose(x, a, b, k, o); };
  /* where its beak ends, for a goose that stands on (a, b) and looks right */
  const BEAK = 0.0172 * 24.6, BEAKY = 0.0172 * 36.8;

  /* ---------- the way out of town. Places in u, the scale of the houses, from where the last whole house or shop of the picture ends */
  const SIGN = 800, BREAK = 560, VILLAGE = 1080;
  function hay(c, a, b, r) { disc(c, a, b - r, r, '#e0bf6a', '#8d7135', 1.4); for (const q of [0.7, 0.42, 0.16]) { c.beginPath(); c.arc(a, b - r, r * q, 0.4, 5.6); c.strokeStyle = '#b8933f'; c.lineWidth = 1.1; c.stroke(); } }
  function rails(c, l, r, b, u) { for (let a = l; a <= r; a += 34 * u) box(c, a, b - 17 * u, 3.4 * u, 17 * u, '#b08a5e', 1, '#6b4a30'); for (const y of [14, 7.4]) box(c, l, b - y * u, r - l + 3.4 * u, 2.6 * u, '#c39c6d', 1, '#6b4a30'); }
  function barn(c, a, b, u) { const P = q => q.map(p => p.map((v, i) => i % 2 ? b - v * u : a + v * u)); form(c, P([[0, 0], [0, 40], [12, 58], [40, 70], [68, 58], [80, 40], [80, 0]]), '#b5503f', 1.6, '#5b2a22'); for (let i = 8; i < 80; i += 8) pen(c, P([[i, 1], [i, i < 12 || i > 68 ? 40 : 54]]), '#9c4335', 1); form(c, P([[-4, 38], [10, 60], [40, 74], [70, 60], [84, 38], [80, 36], [67, 56], [40, 69], [13, 56], [0, 36]]), '#68727f', 1.4, '#3a434e'); form(c, P([[26, 0], [26, 30], [54, 30], [54, 0]]), '#c9614e', 1.3, '#fff3e4'); pen(c, P([[27, 1], [53, 29]]), '#fff3e4', 2.4 * u); pen(c, P([[53, 1], [27, 29]]), '#fff3e4', 2.4 * u); form(c, P([[34, 42], [34, 54], [46, 54], [46, 42]]), '#4a2c26', 1.3, '#fff3e4'); }
  const fleur = (c, a, b, s) => { c.fillStyle = '#fff'; for (const [i, j, p, q, r] of [[0, -0.12, 0.13, 0.4, 0], [-0.24, 0.02, 0.1, 0.28, -0.55], [0.24, 0.02, 0.1, 0.28, 0.55], [0, 0.34, 0.08, 0.16, 0]]) { c.beginPath(); c.ellipse(a + i * s, b + j * s, p * s, q * s, r, 0, TAU); c.fill(); } c.fillRect(a - 0.27 * s, b + 0.14 * s, 0.54 * s, 0.09 * s); };
  function board(c, a, b, w, h, up, u, col, rows) { for (const q of [0.14, 0.82]) box(c, a + q * w * u, b - (up + 4) * u, 4 * u, (up + 4) * u, '#8b98a9', 1.2, '#4d5a6a'); rr(c, a, b - (up + h) * u, w * u, h * u, 4 * u); c.fillStyle = col; c.fill(); c.strokeStyle = '#2b3a50'; c.lineWidth = 1.6; c.stroke(); rr(c, a + 2.6 * u, b - (up + h - 2.6) * u, (w - 5.2) * u, (h - 5.2) * u, 3 * u); c.strokeStyle = '#fff'; c.lineWidth = 1.6 * u; c.stroke(); for (const [t, y, s, dx = 0, c2 = '#fff'] of rows) { const m = (w - 14 - Math.abs(dx) * 2) * u, z = Math.min(s * u, s * u * m / width(c, t, s * u, 800)); txt(c, t, a + (w / 2 + dx) * u, b - (up + h - y) * u, { a: 'center', s: z, w: 800, c: c2 }); } }
  function paintOut(c, b, u, n, w, h) {
    /* the sidewalk of the city ends behind the last shop */ if (n !== 2) { c.fillStyle = ['#c9c6bd', '', '', '#cbc2b3'][n]; form(c, [[0, b - 3 * u], [118 * u, b - 3 * u], [108 * u, h + 1], [0, h + 1]], c.fillStyle, 0); }
    const T = (a, h, i) => Street.tree(c, a * u, b + 1, h * u, i ? ['#6a9a55', '#82b16a'] : undefined, i ? '#4d7540' : undefined), P = (a, h, i) => Street.pine(c, a * u, b + 1, h * u, i ? '#4f8a78' : '#3f7566'), H = (a, i) => Street.house(c, a * u, b, 100 * u, i, u);
    /* the last buildings, farther and farther apart */ if (n === 2) { T(16, 62); H(44, 2); T(172, 74, 1); H(224, 5); } else { Street.shop(c, 8 * u, b, 92 * u, 100 * u, 6, u); T(124, 70); H(158, 2); T(284, 74, 1); }
    /* fields */ T(350, 78); rails(c, 372 * u, 786 * u, b, u); hay(c, 420 * u, b - 2 * u, 12 * u); hay(c, 450 * u, b - 1 * u, 12 * u); barn(c, 492 * u, b, u); T(604, 70, 1); hay(c, 668 * u, b - 2 * u, 12 * u); T(742, 80); T(776, 62, 1);
    /* into Quebec */ board(c, SIGN * u, b, 168, 62, 34, u, '#2459a8', [['Bienvenue au', 18, 17, 17], ['Québec', 42, 30, 17]]); fleur(c, (SIGN + 27) * u, b - 65 * u, 30 * u);
    [[994, 74, 0], [1020, 88, 1], [1046, 70, 0]].forEach(q => P(...q));
    /* the village */ board(c, (VILLAGE + 8) * u, b, 126, 50, 26, u, '#2f7d5b', [['SAINT-HONK', 17, 19], ['Population: 312 geese', 36, 12.5]]); H(VILLAGE + 152, 4); T(VILLAGE + 268, 72); Street.shop(c, (VILLAGE + 292) * u, b, 92 * u, 98 * u, 4, u); H(VILLAGE + 402, 7); T(VILLAGE + 520, 74, 1); for (let a = VILLAGE + 552, i = 1; a * u < w; a += 124, i++) { H(a, i * 3); T(a + 114, 70, i % 2); }
  }

  /* ---------- where the view and the car are */
  const OUT = 4.6; /* when he rolls out of the car wash */
  let kept = null;
  function view(kind, E, c) {
    if (!kept || kept.kind !== kind || kept.c0 !== c.key) { const { W, k, ks, n, move, nose, v } = c, u = ks / 1.75, J = { kind, c0: c.key };
      if (kind === 'wash') { const P = Math.max(W * 0.95, nose + 1.2 * k), s = W * 0.5 + 2.1 * k; J.mid = P + W * 0.5; J.pan = way([[0, 0, Math.max(v, W * 0.12)], [1.9, P, 0], [OUT, P, 0], [OUT + 2.1, P + 5.65 * k, 0]]); J.scr = way([[0, nose, 0], [1.5, s, 0]]); J.stop = 1.9; }
      else if (kind === 'quebec') { J.at = Street.edge(W, ks, n, move, W + 2 * u); const P = J.at + VILLAGE * u, w = P + W + 4 - J.at, B = J.at + (SIGN + 84) * u - W * 0.62, s = Math.min(W * 0.62, W - 1.75 * k); J.pan = way([[0, 0, Math.max(v, W * 0.12)], [2.1, B - W * 0.1, W * 0.42], [2.9, B + W * 0.22, W * 0.4], [4.5, P, 0]]); J.scr = way([[0, nose, 0], [1.4, s, 0]]); J.stop = 4.5; J.tail = { at: J.at, w, key: kind + n, paint: (g, b, z, h) => paintOut(g, b, z, n, w, h) }; J.end = P; }
      else { J.pan = () => 0; J.scr = () => nose; J.stop = 0; } kept = J; }
    const J = kept; J.E = E; J.near = kind === 'wash' ? soft(at(E, OUT + 1.9, OUT + 2.8)) : 0; J.zoom = kind === 'wash' ? 1 + 0.26 * soft(at(E, 2, 2.9)) + 0.54 * J.near : 1; J.c = c; const pan = J.pan(E); return Object.assign(J, { now: pan, nose: pan + J.scr(E), street: { pan, tail: J.tail, fade: J.tail ? soft((pan - J.c.W * 0.35) / (J.at * 0.75 + 380 * c.ks / 1.75)) : 0 } });
  }
  /* the view moves in on the car once it stands. Before anything is drawn */
  function lens(x, J, W, top, h) { const z = J.zoom; if (z === 1) return; const a = W * 0.5, b = J.c.gy - 1.15 * J.c.k, Y = clamp(mix(top + 7 + z * (b - J.c.foot + 3.22 * J.c.k), top + clamp(0.2 * h, 40, 58) + z * (b - J.c.gy + 2.5 * J.c.k), J.near), top + h - z * (top + h - b), top + z * (b - top)); /* the name of the car wash stays in view. In the end his coffee does, with his words under the size of the miss */ x.translate(a, Y); x.scale(z, z); x.translate(-a, -b); }
  /* what the car needs to know */
  function car(J, now) {
    const E = J.E, o = { turn: J.nose / J.c.k, brake: E > J.stop - 0.5, bob: E < J.stop && !reduce ? 0.006 * Math.sin(now * 26) : 0 };
    if (J.kind === 'wash') { const f = soft(at(E, 1.7, 3.2)); const go = E > OUT && E < OUT + 2.1; return { ...o, brake: E > 1.3 && !(E > OUT && E < OUT + 1.5), bob: go && !reduce ? 0.006 * Math.sin(now * 26) : o.bob, open: 1, foam: E > 2.5, look: -0.32 * soft(at(E, OUT + 1.7, OUT + 2.1)), mood: E < 2.6 ? 'wow' : E < 3.5 ? 'ouch' : E < OUT + 1.9 ? 'hush' : 'glee', inside(x, X, Y, k, e) { if (f > 0) suds(x, X, Y, k, e, f, now); } }; }
    if (J.kind === 'quebec') return { ...o, mood: E < 1.9 ? '' : E < 4 ? 'wow' : 'hush' }; return { ...o, brake: 1, turn: undefined, mood: 'hush' };
  }

  /* ---------- the car wash. It stands over the road: its back wall and two brushes are beyond the car, two posts, two brushes and the water on our side */
  const sd = i => { const v = Math.sin(i * 91.7 + 3.1) * 43758.5; return v - Math.floor(v); }, BUB = ['#ffffff', '#eef8ff', '#dff1fb'];
  const bubble = (x, a, b, r, i) => { disc(x, a, b, r, BUB[i % 3], '#8fb9d3', clamp(r * 0.12, 0.7, 1.3)); disc(x, a - r * 0.32, b - r * 0.35, r * 0.2, '#fff'); };
  /* in the car: the foam comes up to his chin */
  function suds(x, X, Y, k, e, f, now) { const top = mix(0.84, 1.17, f), wob = reduce ? 0 : now * 2; x.fillStyle = '#eef8ff'; x.fillRect(X(0.4), Y(top - 0.03), X(3.2) - X(0.4), Y(0.8) - Y(top - 0.03)); for (let i = 0; i < 24; i++) { const u = 0.45 + i * 0.115; bubble(x, X(u), Y(top - 0.03 + 0.035 * sd(i) + 0.008 * Math.sin(wob + i)), (0.06 + 0.035 * sd(i + 40)) * k, i); } for (let i = 0; i < 14; i++) bubble(x, X(0.55 + i * 0.19), Y(top - 0.14 - 0.05 * sd(i + 9)), (0.045 + 0.03 * sd(i + 70)) * k, i + 1); }
  function brush(x, a, y0, y1, r, col, now, on) { const n = Math.max(6, Math.round((y1 - y0) / (r * 0.3))), t = on && !reduce ? now * 9 : 0, D = Walker.dark(col, 0.8); box(x, a - r * 0.12, y0 - r * 0.6, r * 0.24, r * 0.7, '#8b98a9', 1, INK); const q = []; for (let i = 0; i <= n; i++) q.push([a + r * (1 + 0.07 * Math.sin(i * 2.6 + t)), mix(y0, y1, i / n)]); for (let i = n; i >= 0; i--) q.push([a - r * (1 + 0.07 * Math.sin(i * 2.6 + t + 2)), mix(y0, y1, i / n)]); form(x, q, col, 1.5); x.save(); x.beginPath(); x.rect(a - r, y0, 2 * r, y1 - y0); x.clip(); for (let i = -2; i < 8; i++) { const s = ((i + t / TAU * 1.2) % 8 + 8) % 8 / 8, y = mix(y0 - r, y1 + r * 0.4, s); pen(x, [[a - r, y + r * 0.55], [a, y + r * 0.25, a + r, y - r * 0.4]], D, r * 0.16); } x.restore(); form(x, q, null, 1.5); }
  function washBack(x, J, now) {
    const { k, gy, foot, low } = J.c, m = J.mid, w = 3.12 * k, H = 2.62 * k, b = foot + 0.02 * k, t = b - H, on = J.E > 1.2; box(x, m - w, t, 2 * w, H, '#cfe5f0', 1.6, INK); for (let i = 1; i < 5; i++) line(x, [[m - w + 1, t + H * i / 5], [m + w - 1, t + H * i / 5]], '#b3d2e2', 1.1); for (let i = 1; i < 10; i++) line(x, [[m - w + 2 * w * i / 10, t + 1], [m - w + 2 * w * i / 10, b - 1]], '#b3d2e2', 1.1); box(x, m - w, b - 0.62 * k, 2 * w, 0.2 * k, '#4f8fc0', 0);
    /* the wet floor */ x.fillStyle = 'rgba(190,225,245,.35)'; x.fillRect(m - w, b, 2 * w, low - b); for (const s of [-1, 1]) brush(x, m + s * 1.05 * k + 0.12 * k, t + 0.5 * k, b - 0.05 * k, 0.27 * k, s < 0 ? '#e5635a' : '#4c86c6', now, on);
  }
  function washFront(x, J, now) {
    const { k, gy, foot, low } = J.c, E = J.E, m = J.mid, w = 3.12 * k, b = low - 0.02 * k, t = foot + 0.02 * k - 2.62 * k, on = E > 1.2, wet = soft(at(E, 1.6, 2)) * (1 - soft(at(E, OUT - 0.5, OUT - 0.1))), T = reduce ? 0.37 : now;
    /* foam on the roof, the hood and the trunk of the car */ { const f = soft(at(E, 1.8, 3)), X = u => J.nose + (u - 4.23) * k, Y = v => gy - v * k; if (f > 0.02) for (const [u, v, r] of [[0.25, 1.02, 0.13], [0.5, 1.06, 0.15], [1.2, 1.64, 0.1], [1.42, 1.68, 0.13], [2.3, 1.68, 0.12], [2.5, 1.63, 0.1], [3.15, 1.0, 0.13], [3.4, 0.97, 0.15], [3.65, 0.93, 0.12]]) bubble(x, X(u), Y(v), r * f * k, Math.round(u * 9)); }
    /* water from the ceiling, straight at the open windows */ if (wet > 0) { x.save(); x.globalAlpha *= 0.85 * wet; for (const [a, d] of [[-0.75, 0.42], [0.1, -0.2], [0.95, -0.62]]) for (let i = 0; i < 9; i++) { const s = ((i / 9 + T * 1.9) % 1 + 1) % 1, y0 = t + 0.42 * k, p = m + (a + d * s + (sd(i + a) - 0.5) * 0.34 * s) * k, y = mix(y0, gy - 1.0 * k, s); line(x, [[p, y], [p + d * 0.12 * k, y + 0.13 * k]], '#e9f6ff', Math.max(1.4, 0.04 * k)); } x.restore(); }
    /* he blows soap bubbles, until he rolls out */ if (E > 3.3 && E < OUT) for (let i = 0; i < 4; i++) { const s = reduce ? 0.25 + i * 0.2 : ((E - 3.3) * 0.45 + i / 4) % 1, on = E - 3.3 > (1 - i / 4) * 0.6 || reduce ? 1 : 0; if (on) bubble(x, J.nose + (2.2 - 4.23 + 0.5 * s + 0.08 * Math.sin(s * 9 + i)) * k, gy - (1.27 + 1.15 * s * s) * k, (0.035 + 0.07 * s) * k * (s > 0.9 ? (1 - s) * 10 : 1) * (1 - at(E, OUT - 0.3, OUT)), i); }
    for (const s of [-1, 1]) /* the front pair hangs clear of the car and ends just over the ground, like the back pair */ brush(x, m + s * 2.52 * k, t + 0.6 * k, gy, 0.31 * k, s < 0 ? '#4c86c6' : '#e5635a', now, on);
    /* the posts and the roof with its name */ for (const s of [-1, 1]) box(x, m + s * (w - 0.1 * k) - 0.13 * k, t - 0.1 * k, 0.26 * k, b - t + 0.1 * k, '#e9edf2', 1.6, INK); rr(x, m - w - 0.16 * k, t - 0.62 * k, 2 * w + 0.32 * k, 1.02 * k, 0.12 * k); x.fillStyle = '#2f6fc0'; x.fill(); x.strokeStyle = INK; x.lineWidth = 1.8; x.stroke(); box(x, m - w - 0.1 * k, t + 0.2 * k, 2 * w + 0.2 * k, 0.1 * k, '#ffd23a', 0); txt(x, 'CAR WASH', m, t - 0.17 * k, { a: 'center', s: 0.62 * k, w: 800, c: '#fff' });
    for (const [q, r] of [[-2.55, 0.14], [-2.3, 0.1], [2.4, 0.12], [2.62, 0.15]]) bubble(x, m + q * k, t - 0.62 * k - r * 0.5 * k, r * k, Math.round(q * 7 + 30));
    /* out in the open he looks up at his coffee */ if (E > OUT + 2.4) { const S = 'Now it’s a cappuccino.', z = J.zoom, W = J.c.W, s = clamp(0.4 * k, 16, 26) / z, half = width(x, S, s, 800) / 2 + 6, a = J.now + W * 0.5; say(x, S, clamp(J.nose - 2.37 * k, a - W * 0.5 / z + half, a + W * 0.5 / z - half), gy - 2.5 * k, s, '#ffe04a'); }
  }

  /* ---------- the coffee on the roof. The cup's own units: 100 / 2.3 to a metre, its base at 0, 0. It leans on the edge of its base, so it always touches the roof */
  const LID = [[-5.2, 0], [-5.2, -2.8], [5.2, -2.8], [5.2, 0]], MILK = '#fffaf0', TAN = '#d9b48c';
  function lean(q, cupOn, th, full, up = 0) { const [x, X, Y, k, e] = q, s = 0.023, p = 3.6 * Math.sign(th); cupOn(x, X, Y, k, e, 1.86 + p * (1 - Math.cos(th)) * s, 1.645 + Math.abs(p * Math.sin(th)) * s + up * s, th, full); }
  function cappuccino(q, J, now, cupOn) {
    const [x, X, Y, k] = q, E = J.E, cu = 0.023 * k, wet = E > 1.8 && E < OUT - 0.1 && !reduce, th = wet ? 0.035 * Math.sin(now * 19) : 0, POP = 2, LAND = 2.6, off = E > POP, g = soft(at(E, 2.7, 4.1));
    lean(q, cupOn, th, off ? 0 : 1); x.save(); x.translate(X(1.86), Y(1.645)); x.scale(cu, cu);
    /* the lid flies off, lands flat on the roof behind the cup and stays there */ if (off) { const s = at(E, POP, LAND), t = E - LAND, hop = t > 0 && t < 0.2 ? 1.6 * Math.sin(Math.PI * t / 0.2) : 0; x.save(); x.translate(-13.6 * s, mix(-10.3, -0.3, s) - 46 * s * (1 - s) - hop); x.rotate(-TAU * s); form(x, LID, '#7b4a28', 1); x.restore(); }
    x.rotate(th);
    /* water and milk run down its sides */ const run = at(E, 2.05, 2.5); if (run > 0) { x.save(); x.beginPath(); x.moveTo(-4.6, -10.5); x.lineTo(4.6, -10.5); x.lineTo(3.6, 0); x.lineTo(-3.6, 0); x.closePath(); x.clip(); if (E < OUT + 0.8) for (let i = 0; i < 3; i++) { const u = reduce ? 0.5 : (now * 1.1 + i * 0.37) % 1; pen(x, [[-2.8 + i * 2.8, -10.5 + 11 * u], [-2.7 + i * 2.7, -8 + 11 * u]], '#7fbfe6', 0.9); } x.restore(); }
    if (g > 0) { /* the foam: three rings and a tip, each a little smaller, swaying together */
      const w = reduce ? 0 : (wet ? 0.05 : E > OUT && E < OUT + 1.9 ? 0.03 : 0) * Math.sin(now * 8);
      for (const [a, l] of [[-3.4, 3], [0.7, 4.7], [3.5, 2.2]]) { const m = l * soft(at(E, 3.1, 4.3)); if (m > 0.4) form(x, [[a - 1.1, -11], [a - 1.1, -10.5 + m], [a - 1, -9.2 + m, a, -9.2 + m], [a + 1, -9.2 + m, a + 1.1, -10.5 + m], [a + 1.1, -11]], MILK, 0.8); }
      const R = [[6, 3.9], [4.7, 3.5], [3.1, 2.9]]; let y = -9.9, dx = 0; R.forEach(([r, h], i) => { const s = soft(clamp(g * 3 - i * 0.8, 0, 1)); if (s < 0.05) return; const a = r * s, b = h * s; form(x, [[dx - a * 0.8, y], [dx - a * 1.25, y - b * 0.1, dx - a * 0.95, y - b * 0.75], [dx - a * 0.5, y - b * 1.2, dx, y - b * 1.1], [dx + a * 0.6, y - b * 1.2, dx + a * 0.95, y - b * 0.7], [dx + a * 1.25, y, dx + a * 0.8, y], [dx, y + b * 0.35, dx - a * 0.8, y]], MILK, 0.9); pen(x, [[dx - a * 0.62, y - b * 0.42], [dx + a * 0.1, y - b * 0.05, dx + a * 0.72, y - b * 0.55]], TAN, 0.75); y -= b * 0.86; dx += w * 12; });
      const t = soft(at(g, 0.8, 1)); if (t > 0.05) form(x, [[dx - 1.6 * t, y + 0.2], [dx - 1.3 * t, y - 2.4 * t, dx + 1.3 * t, y - 3.9 * t], [dx + 0.7 * t, y - 1.9 * t, dx + 1.7 * t, y + 0.2]], MILK, 0.9);
    }
    /* drops jump off it while the spray is on */ if (wet) for (let i = 0; i < 4; i++) { const s = (now * 2.3 + i * 0.27) % 1, d = i % 2 ? 1 : -1; disc(x, d * (5 + 6 * s * (1 + sd(i))), -12 - 9 * g - 9 * s * (1 - s) * 2 + 8 * s * s, 0.7 * (1 - s * 0.5), '#e9f6ff', '#7fb2d4', 0.35); }
    x.restore(); const f = soft(at(E, 2.1, 3)); if (f > 0) for (const [a, r] of [[-4.6, 1.9], [4.7, 2.1], [-2.3, 1.3], [2.2, 1.4]]) bubble(x, X(1.86) + a * cu, Y(1.65) - r * 0.4 * cu, r * f * cu, Math.round(a * 3 + 20));
  }
  const rock = (t, a) => t < 0 || reduce ? 0 : a * Math.exp(-2.8 * t) * Math.sin(10 * t);
  function cup(q, J, now, cupOn) {
    const E = J.E; if (J.kind === 'wash') return cappuccino(q, J, now, cupOn);
    if (J.kind === 'quebec') { /* the wind of the drive leans it back and carries its steam along. When he brakes it tips forward, and settles */
      const V = reduce ? 0 : clamp((J.pan(E) - J.pan(E - 0.04)) / 0.04 / (J.c.W * 0.42), 0, 1.6), b = soft(at(E, 3.2, 3.9)) * (1 - soft(at(E, 4.3, 4.5))), th = reduce ? 0 : -0.13 * Math.min(1, V) * (1 - soft(at(E, 3, 3.5))) + 0.14 * b + 0.018 * Math.min(1, V) * Math.sin(now * 31) - rock(E - J.stop, 0.13), [x, X, Y, k] = q; lean(q, cupOn, th, 1);
      const cu = 0.023 * k, a = X(1.86) + 13 * Math.sin(th) * cu, y = Y(1.645) - 13.6 * cu, T = reduce ? 0.3 : now; x.save(); for (let i = 0; i < 3; i++) { const s = (T * (0.8 + 0.7 * V) + i / 3) % 1, l = 5 + 12 * Math.min(1, V), dx = -(3 + 30 * Math.min(1, V)) * s * cu, dy = -(2 + 9 * s * (1 - 0.7 * Math.min(1, V))) * cu; x.globalAlpha = 0.8 * Math.sin(Math.PI * s); disc(x, a + dx, y + dy, (1.2 + 2.2 * s) * cu, '#ffffff', 'rgba(110,130,150,.55)', 0.7); } x.restore(); return; }
    /* the last goose honks, and it jumps */ const t = E - (J.last || 9) - 0.12, up = t > 0 && t < 0.26 && !reduce ? 4.5 * Math.sin(Math.PI * t / 0.26) : 0; lean(q, cupOn, t > 0.26 ? rock(t - 0.26, 0.16) : 0, 1, up);
  }

  /* ---------- geese */
  const walk = (E, p) => reduce ? 0 : p;
  function row(x, J, now) { /* four geese on the sidewalk overtake him. They end up in front of him, and the last one turns round to look */
    const { k, foot } = J.c, E = J.E, n = J.nose, z = 1.12 * k, gap = 0.98 * k, V = (n + 2.3 * k) / 2.1, b = foot + 0.05 * k; for (let i = 0; i < 4; i++) { const go = -0.5 * k + V * Math.max(0, E - 0.1) - i * gap, end = n + 0.75 * k + (3 - i) * gap + (i < 3 ? 0.2 * k : 0), a = Math.min(go, end), still = go >= end, last = i === 3; goose(x, a, b, z, { t: reduce ? 0 : now + i, step: still ? undefined : a / (0.0172 * z * 3.4) * 0.5, left: last && still, open: last && still && !reduce && Math.sin(now * 7) > 0 ? 1 : 0, mood: last ? 'smug' : 'smug' }); }
    const T = 0.1 + (n + 0.75 * k + 0.5 * k + 3 * gap) / V; J.last = T; if (E > T + 0.1) say(x, 'HONK!', n + 0.85 * k, b - 1.05 * z, clamp(0.36 * k, 13, 19), '#ffe04a');
  }
  function village(x, J, now) { /* everyone in the village is a goose */
    const { k, ks, foot, W } = J.c, u = ks / 1.75, V = J.end, b = foot + 0.05 * k, z = 1.05 * k, t = reduce ? 0 : now, near = J.now > V - W * 1.1; if (!near) return; const honk = J.E > J.stop - 0.2;
    const G = (a, y, s, o) => goose(x, V + a, y, s * z, { t, ...o }), op = i => honk && !reduce && Math.sin(now * 6 + i * 2.1) > 0.25 ? 1 : 0;
    G(176 * u, b - 0.12 * k, 0.95, { hat: HATS.beret, open: op(1) }); G(W > 500 ? Math.min(330 * u, W * 0.68) : W * 0.9, b - 0.12 * k, 1, { hat: HATS.cook, left: true, open: op(2) }); if (W > 500) { G(W * 0.9, b - 0.12 * k, 1, { hat: HATS.top, left: true, open: op(3) }); }
    for (const i of [0, 1]) G(118 * u - i * 0.42 * k, b, 0.5, { open: op(i + 4) });
  }
  function guard(x, J, now) { /* and one of them stops the traffic. It stands on the road, in front of the car */
    const { k, ks, W, foot } = J.c; if (J.now < J.end - W * 1.1) return; const a = J.end + J.scr(9) + 1.1 * k, b = J.c.gy + 0.06 * k, t = reduce ? 0 : now, p = a - (BEAK - 0.05) * 1.05 * k; /* it holds a stop sign in its beak, as they are in Quebec */ box(x, p - 0.03 * k, b - 1.75 * k, 0.06 * k, 1.75 * k, '#8b98a9', 1, INK); const r = 0.44 * k, q = Array.from({ length: 8 }, (_, i) => [p + r * Math.cos((i + 0.5) * TAU / 8), b - 1.95 * k + r * Math.sin((i + 0.5) * TAU / 8)]); form(x, q, '#fff', 1.4); form(x, q.map(([i, j]) => [p + (i - p) * 0.88, b - 1.95 * k + (j - b + 1.95 * k) * 0.88]), '#c8322b', 0); txt(x, 'ARRÊT', p, b - 1.94 * k, { a: 'center', s: 0.215 * k, w: 800, c: '#fff' });
    goose(x, a, b, 1.05 * k, { t, left: true, hat: HATS.police, mood: 'cross' }); if (J.E > J.stop - 0.1) say(x, 'HONK?', J.end + Math.min(338 * ks / 1.75, W * 0.66), foot - 122 * ks / 1.75, clamp(0.5 * k, 15, 24), '#ffe04a');
  }
  /* the road is not to scale from here on: the same break as in the axis of a graph */
  function gapInRoad(x, J) { const { ks, foot, low } = J.c, a = J.at + BREAK * ks / 1.75, y0 = foot + 3, n = 5, Z = d => Array.from({ length: n + 1 }, (_, i) => [a + d + (i % 2 ? 1 : -1) * 6 * ks / 1.75 - i * 2, mix(y0, low, i / n)]); const A = Z(-9 * ks / 1.75), B = Z(9 * ks / 1.75); form(x, [...A, ...B.slice().reverse()], '#4d545f', 0); for (const q of [A, B]) { x.lineJoin = 'miter'; pen(x, q, INK, 4.4); pen(x, q, '#fff', 2.4); } }

  function back(x, J, now) { if (J.kind === 'wash') washBack(x, J, now); else if (J.kind === 'quebec') { gapInRoad(x, J); village(x, J, now); } else row(x, J, now); }
  function front(x, J, now) { if (J.kind === 'wash') washFront(x, J, now); else if (J.kind === 'quebec') guard(x, J, now); }
  const gap = (x, words, nar, top, J) => { const a = J && J.kind === 'wash' ? 1 - at(J.E, OUT - 0.3, OUT) : 1; if (a <= 0) return; x.save(); x.globalAlpha *= a; say(x, words, nar ? 8 : 14, top + (nar ? 15 : 21), nar ? 15 : 20, '#ffd60a', 'left'); x.restore(); };

  /* ---------- the drone: the coffee comes down at a goose's. The view opens from the place where the drone was */
  function lawn(x, W, top, h, nar, E, now, from, kind = 'lawn') {
    const r = soft(at(E, 0.25, 0.85)) * Math.hypot(Math.max(from[0], W - from[0]), Math.max(from[1] - top, top + h - from[1])); if (r < 1) return; x.save(); x.beginPath(); x.arc(from[0], from[1], r, 0, TAU); x.clip();
    const ks = h / 128 * 1.25, k = h * (nar ? 0.5 : 0.52), gy = top + h * 0.97, gx = W * (kind === 'quebec' ? nar ? 0.26 : 0.3 : 0.42), b = top + h * 0.9, t = reduce ? 0 : now; Street.street(x, W, top, gy, top + h, ks, kind === 'quebec' ? 1 : 2, 0.12 * W * 1.6 / ks, kind === 'quebec'); x.fillStyle = '#a3c78f'; x.fillRect(0, gy - 15 * ks + 6, W, top + h - gy + 15 * ks); for (let i = 0; i < 26; i++) { const a = sd(i) * W, y = mix(gy - 12 * ks, top + h - 4, sd(i + 50)); pen(x, [[a - 3, y - 5], [a, y], [a + 3, y - 6]], '#86ad75', 1.3); }
    if (kind === 'quebec') { const u = W * (nar ? 0.42 : 0.33) / 168, y = gy - 13 * ks; for (const [a, q, i] of [[0.03, 84, 1], [0.1, 70, 0], [0.9, 74, 0], [0.97, 92, 1]]) Street.pine(x, a * W, y, q * ks * 0.9, i ? '#4f8a78' : '#3f7566'); board(x, W * (nar ? 0.54 : 0.55), y, 168, 62, 34, u, '#2459a8', [['Bienvenue au', 18, 17, 17], ['Québec', 42, 30, 17]]); fleur(x, W * (nar ? 0.54 : 0.55) + 27 * u, y - 65 * u, 30 * u); }
    if (kind === 'lunch') { /* the goose got away: it unpacks the lunch, and two friends come along */ const u = k * 0.8; picnic(x, gx - 0.3 * k, b, u, E + 0.2, now, 1); x.fillStyle = '#c99a63'; box(x, gx - 0.3 * k - 0.72 * u, b - 0.3 * u, 0.3 * u, 0.3 * u, '#c99a63', 1.6, INK); txt(x, 'LUNCH', gx - 0.3 * k - 0.57 * u, b - 0.15 * u, { a: 'center', s: 0.078 * u, w: 800, c: '#5a3a1c' }); goose(x, gx - 0.3 * k, b, u, { t, left: true, open: !reduce && Math.sin(now * 8) > 0 ? 1 : 0 }); picnic(x, gx - 0.3 * k, b, u, E + 0.2, now, 1, 1); if (E > 0.8) say(x, 'HONK!', gx - 0.3 * k, b - 1.15 * u, nar ? 17 : 26, '#ffe04a'); x.restore(); return rim(x, from, r, E); }
    const down = soft(at(E, 0.7, 1.7)), up = soft(at(E, 2, 3)), cu = k * 0.0125, cx = gx + (BEAK + 0.17) * k, cy = mix(top - 60, b, down), dy = Math.min(cy, b) - 1.2 * k - up * h, dx = cx + up * W * 0.25;
    goose(x, gx, b, k, { t, hat: kind === 'quebec' ? HATS.beret : HATS.shades, look: E < 2 ? 0.12 : 0, open: E > 2.9 && E < 3.8 && !reduce && Math.sin(now * 12) > 0 ? 1 : 0 });
    if (up < 0.05) for (const q of [-1, 1]) line(x, [[dx + q * 0.12 * k, dy], [cx + q * 4 * cu, cy - 12 * cu]], '#f4f7fa', 1.6); Street.cup(x, cx, cy, cu, 0);
    /* a straw, from the cup to its beak */ if (E > 2.1) { const s = soft(at(E, 2.1, 2.4)), p = [gx + (BEAK - 0.02) * k, b - (BEAKY - 0.005) * k], q = [cx, cy - 12.5 * cu]; x.save(); x.globalAlpha *= s; for (const [c, w] of [[INK, 0.035], ['#ff7f6e', 0.02]]) pen(x, [q, [cx + 0.03 * k, p[1] + 0.1 * k], [cx - 0.01 * k, p[1] + 0.01 * k, ...p]], c, w * k); x.restore(); }
    side(x, dx, dy, k, now, E); if (E > 2.9) say(x, kind === 'quebec' ? 'HONK! Merci!' : 'HONK! Thanks!', clamp(gx, 80, W - 80), b - 1.02 * k, nar ? 17 : 26, '#ffe04a'); x.restore();
    rim(x, from, r, E);
  }
  function rim(x, from, r, E) { x.beginPath(); x.arc(from[0], from[1], r, 0, TAU); if (E < 0.9) { x.strokeStyle = '#0b1322'; x.lineWidth = 5; x.stroke(); } }
  /* the drone from the side */
  function side(x, a, b, k, now) { const s = k * 0.42; for (const q of [-1, 1]) { pen(x, [[a, b], [a + q * 0.8 * s, b - 0.12 * s]], INK, 0.16 * s); pen(x, [[a, b], [a + q * 0.8 * s, b - 0.12 * s]], '#dfe6ee', 0.09 * s); box(x, a + q * 0.8 * s - 0.05 * s, b - 0.3 * s, 0.1 * s, 0.22 * s, '#5b6b7c', 1.2, INK); x.beginPath(); x.ellipse(a + q * 0.8 * s, b - 0.32 * s, (reduce ? 0.45 : 0.3 + 0.16 * Math.abs(Math.sin(now * 37 + q))) * s, 0.035 * s, 0, 0, TAU); x.fillStyle = 'rgba(240,246,252,.9)'; x.fill(); x.strokeStyle = INK; x.lineWidth = 1; x.stroke(); pen(x, [[a + q * 0.24 * s, b + 0.1 * s], [a + q * 0.34 * s, b + 0.36 * s]], INK, 0.06 * s); } rr(x, a - 0.34 * s, b - 0.2 * s, 0.68 * s, 0.36 * s, 0.14 * s); x.fillStyle = '#f7fafc'; x.fill(); x.strokeStyle = INK; x.lineWidth = 1.8; x.stroke(); disc(x, a + 0.18 * s, b, 0.08 * s, '#22b8f0', INK, 1); }

  /* ---------- the picnic: a blanket under the bag, and two friends who come along. (a, b): where the goose stands, u: its scale, side: 1, they come from the right, or -1 */
  function picnic(x, a, b, u, E, now, side, late) { const f = soft(at(E, 0.7, 1)), t = reduce ? 0 : now; if (!late) { if (f > 0) { x.save(); x.globalAlpha *= f; const l = a + side * 0.78 * u - 1.08 * u, w = 2 * u, Q = (p, q) => [l + p * w + q * 0.16 * u, b + (-0.1 + 0.21 * q) * u]; form(x, [Q(0, 0), Q(1, 0), Q(1, 1), Q(0, 1)], '#fff6ec', 0); for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) if ((i + j) % 2 === 0) form(x, [Q(i / 9, j / 3), Q((i + 1) / 9, j / 3), Q((i + 1) / 9, (j + 1) / 3), Q(i / 9, (j + 1) / 3)], '#e5635a', 0); form(x, [Q(0, 0), Q(1, 0), Q(1, 1), Q(0, 1)], null, 1.4); x.restore(); } return; }
    [0, 1].forEach(i => { const end = a + side * (1.55 + 0.78 * i) * u, go = end + side * Math.max(0, 1.9 + 0.25 * i - E) * 2.4 * u; if (E > 0.4) goose(x, go, b, u * 0.94, { t: t + i, left: side > 0, hat: i ? HATS.beret : HATS.cook, step: Math.abs(go - end) > 1 ? go / (0.058 * u) * 0.5 : undefined, open: !reduce && E > 2 && Math.sin(now * 7 + i * 2) > 0.3 ? 1 : 0 }); }); }

  /* ---------- sounds: the engine while he rolls on, water in the car wash, and geese */
  function sounds(kind, E) {
    if (kind === 'geese') { const t = kept && kept.last || 2.6; Sfx.soon('dt1', 'honk', t + 0.1 - E, { k: 0.7 }); return; }
    if (kind === 'wash') { if (E < 1.9) Sfx.hold('car', 0.45 * (1 - E / 2.4), 1.1 - E * 0.25); else if (E > OUT && E < OUT + 1.8) Sfx.hold('car', 0.22, 0.8); Sfx.soon('dw9', 'tink', 2.6 - E, { k: 0.4, rate: 1.3 }); Sfx.soon('dt2', 'splash', 1.7 - E, { k: 0.6 }); for (let i = 0; i < 6; i++) Sfx.soon('dw' + i, 'spray', 1.9 + i * 0.42 - E, { k: 0.8 }); return; }
    if (kind === 'quebec') { if (E < 4.5) Sfx.hold('car', 0.5 * Math.min(1, (4.8 - E) / 1.2), 1.35 - 0.15 * E); [4.5, 5.3, 5.8].forEach((t, i) => Sfx.soon('dq' + i, 'honk', t - E, { k: 0.8 - 0.15 * i, rate: [1, 1.2, 0.86][i] })); return; }
    if (kind === 'lunch') return Sfx.soon('dp1', 'honk', 0.8 - E, { k: 0.8 });
    if (kind === 'lawn') { if (E < 2.9) Sfx.hold('blades', 0.45 * (E < 2 ? 1 : 1 - (E - 2)), 1.5); Sfx.soon('dl1', 'tink', 1.7 - E, { k: 0.5, rate: 1.2 }); Sfx.soon('dl2', 'sip', 2.4 - E, { k: 0.7 }); Sfx.soon('dl3', 'honk', 3 - E, { k: 0.8 }); }
  }
  /* the goose of Find the Goose */ if (typeof Sfx !== 'undefined' && Sfx.bank && !Sfx.bank.honk) { Sfx.bank.honk = { s: 0.95, top: 0.24, soft: 0.7, make(o, R, k, n) { const F = [[640, 260, 0.2], [1180, 200, 1], [2300, 380, 1.5]].map(([h, b, a]) => { const g = Math.exp(-Math.PI * b / R); return { c: 2 * g * Math.cos(TAU * h / R), g: g * g, a: a * (1 - g), y1: 0, y2: 0 }; }); for (const [at, a] of [[0, 1], [0.48, 0.85]]) { let w = 0; for (let i = Math.round(at * R), t = 0; t < 0.42 && i < o.length; i++, t += 1 / R) { const hi = t > 0.085, u = hi ? (t - 0.085) / 0.27 : t / 0.085, fr = (hi ? 545 - 75 * u * u : 330 + 40 * u) * (1 + 0.012 * n()), e = hi ? Math.min(1, u * 14 + 0.45) * Math.max(0, 1 - Math.max(0, u - 0.62) / 0.38) : 0.62 * Math.min(1, t / 0.014); w = (w + fr / R) % 1; const s = ((w < 0.28 ? 1 - w / 0.28 * 0.4 : -0.31) + 0.1 * n()) * e; let y = 0; for (const q of F) { const v = s + q.c * q.y1 - q.g * q.y2; q.y2 = q.y1; q.y1 = v; y += q.a * v; } o[i] += a * y; } } } }; }
  if (typeof Sfx !== 'undefined' && Sfx.use) Sfx.use('honk', 'spray', 'splash', 'car', 'blades', 'sip', 'tink');
  return { view, lens, car, back, front, gap, cup, lawn, picnic, sounds, drone: side, HATS };
})();
