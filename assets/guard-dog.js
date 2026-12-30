/* The guard dog of Laser Heist: a German shepherd in a K9 vest who dozes on a rubber mat. Load after kit.js, people.js, ink.js and game.js; for the two sounds also after sound.js.
   Animals.guardDog.draw(x, a, b, z, q, t)   the dog with the middle of its mat at (a, b), z pixels to a metre and a bit (106 units), looking to the left. t: seconds, for its breath. q is a pose:
     up: 0 asleep to 1 awake (tail, neck). hx, hy, hr: where the head is and its turn (> 0: nose up). side: 'left', 'front' or 'back', which is looking over its shoulder. wide: 0 to 1, squeezed while it turns
     eye: 0 shut, 1 open, 2 squeezed shut. look: [x, y] of the pupils. jaw: 0 shut to 1. e1, e2: how far the near and the far ear are laid back. paw: [x, y] of the near front paw when it is off the mat. wag: the tail's swing. zzz: asleep
   Animals.guardDog.pose(up)                 its ordinary pose: asleep with the head up, or awake
   Animals.guardDog.DOZE, SNORE              asleep with the chin on its paws, and with the nose in the air
   Animals.guardDog.dot(T, p, off)           the pose T seconds after a red dot lands on it at p (its own units). The dot goes at off. Lasts off + 1.9 s
   Animals.guardDog.hit(q, A, B)             where a beam from A to B (its own units) meets the dog in pose q: [share of the way, part] or null. Parts: 'head', 'body', 'paw'
   The torso never moves in dot, so a dot that lies on the body stays on it. */
window.Animals = Object.assign(window.Animals || {}, { guardDog: (() => {
  const { clamp, mix, txt, TAU } = Kit, { poly, line, box, oval, seq, soft } = Ink, WH = '#f4f7fb', YE = '#ffd60a', T = '#c98a4b', K = '#33292f', C = '#ecc48d', S = '#a5672f', V = '#22304f', IN = '#120d14', PINK = '#b9826a', e = 2;
  const pose = up => ({ up, hx: mix(-37, -38, up), hy: mix(-66, -78, up), hr: mix(-0.2, 0.02, up), side: 'left', wide: 1, eye: up < 0.5 ? 0 : 1, look: [-1, 0], jaw: 0, e1: 0, e2: 0, paw: null, wag: 0, zzz: up < 0.5 });
  const DOZE = { ...pose(0), hx: -51, hy: -32, hr: 0, e1: 1.4, e2: 1.3 }, SNORE = { ...pose(0), hx: -31, hy: -84, hr: 0.62, e1: 0.5, e2: 0.4 };

  /* ---------- outlines that a beam can meet. The head's own frame: (0, 0) where it joins the neck, looking to the left */
  const FACE = [[15, 9], [20, -4, 14, -13], [6, -20, -5, -17], [-11, -15, -14, -9], [-25, -7.5, -34, -4], [-38, -2, -36.5, 3], [-34, 7.5, -24, 8], [-12, 9, -6, 14], [6, 17, 15, 9]], EAR1 = [[3, -12], [5, -30, 11, -41], [19, -28, 18, -9], [10, -8, 3, -12]], EAR2 = [[-6, -13], [-5, -28, -1, -38], [7, -28, 9, -14]];
  const FRONT = [[0, -19], [11, -19, 15, -9], [19, -1, 11, 6], [9, 9, 8, 14], [6, 20.5, 0, 20.5], [-6, 20.5, -8, 14], [-9, 9, -11, 6], [-19, -1, -15, -9], [-11, -19, 0, -19]], EARF = [[4, -15], [6, -30, 14, -39], [20, -26, 16, -7], [10, -10, 4, -15]];
  const BODY = br => [[-32, -9], [-43, -26, -36, -42], [-28, -56 - br, -12, -53 - br], [8, -48 - br, 26, -45], [54, -42, 57, -20], [58, -8, 48, -8]];
  const flat = q => { const o = []; q.forEach((p, i) => { if (!i || p.length === 2) return o.push(p.slice(-2)); const a = o[o.length - 1]; for (let j = 1; j < 7; j++) { const u = j / 6, v = 1 - u; o.push([v * v * a[0] + 2 * u * v * p[0] + u * u * p[2], v * v * a[1] + 2 * u * v * p[1] + u * u * p[3]]); } }); return o; };
  const turn = (q, r, c) => q.map(p => { const o = []; for (let i = 0; i < p.length; i += 2) { const u = p[i] - c[0], v = p[i + 1] - c[1]; o.push(c[0] + u * Math.cos(r) - v * Math.sin(r), c[1] + u * Math.sin(r) + v * Math.cos(r)); } return o; });
  const inRoom = (q, L) => L.map(([u, v]) => { const f = q.side === 'back' ? -1 : 1, w = q.wide, c = Math.cos(q.hr), s = Math.sin(q.hr), a = u * c - v * s, b = u * s + v * c; return [q.hx + f * w * a, q.hy + b]; });
  const ears = q => q.side === 'front' ? [turn(EARF, q.e1 * 0.8, [10, -11]), turn(EARF.map(p => p.map((v, i) => i % 2 ? v : -v)), -q.e2 * 0.8, [-10, -11])] : [turn(EAR1, q.e1, [11, -11]), turn(EAR2, q.e2, [2, -13])];
  const heads = q => [q.side === 'front' ? FRONT : FACE, ...ears(q)].map(p => inRoom(q, flat(p)));
  const cross = (A, B, L) => { let k = 9; for (let i = 0, j = L.length - 1; i < L.length; j = i++) { const a = L[j], b = L[i], dx = B[0] - A[0], dy = B[1] - A[1], ex = b[0] - a[0], ey = b[1] - a[1], d = dx * ey - dy * ex; if (Math.abs(d) < 1e-9) continue; const s = ((a[0] - A[0]) * ey - (a[1] - A[1]) * ex) / d, u = ((a[0] - A[0]) * dy - (a[1] - A[1]) * dx) / d; if (s > 0 && s < k && s <= 1 && u >= 0 && u <= 1) k = s; } return k; };
  function hit(q, A, B) {
    let k = 9, part = null; const at = (L, n) => { const s = cross(A, B, L); if (s < k) { k = s; part = n; } }; at(flat(BODY(0)), 'body'); for (const h of heads(q)) at(h, 'head'); if (q.side !== 'back') at(neckOf(q), 'neck');
    if (q.paw) at(Array.from({ length: 12 }, (_, i) => [q.paw[0] + 7 * Math.cos(i * TAU / 12), q.paw[1] + 6 * Math.sin(i * TAU / 12)]), 'paw'); return part ? [k, part] : null;
  }
  const neckOf = q => flat([[-38, -30], [-45, -44, q.hx - 5, q.hy + 10], [q.hx + 14, q.hy + 2], [mix(-16, -14, q.up), -58, -11, -50]]);

  /* ---------- the picture */
  function head(x, q) {
    x.save(); x.translate(q.hx, q.hy); x.scale((q.side === 'back' ? -1 : 1) * q.wide, 1); x.rotate(q.hr); const [near, far] = ears(q), ear = (p, c) => { poly(x, p, K, WH, e); if (c) poly(x, c, PINK, null); };
    if (q.side === 'front') {
      const inner = [[7, -16], [8.5, -26, 13, -33], [16.5, -24, 13.5, -12]]; ear(far, turn(inner.map(p => p.map((v, i) => i % 2 ? v : -v)), -q.e2 * 0.8, [-10, -11])); ear(near, turn(inner, q.e1 * 0.8, [10, -11]));
      poly(x, FRONT, T, WH, e); x.save(); x.beginPath(); seq(x, FRONT, true); x.clip(); poly(x, [[-5, -24], [5, -24], [3.5, -8], [6, 0], [10, 6], [10, 22], [-10, 22], [-10, 6], [-6, 0], [-3.5, -8]], K, null); for (const d of [-1, 1]) poly(x, [[d * 9, 3], [d * 20, -6], [d * 16, 14], [d * 8, 16]], C, null); x.restore(); poly(x, FRONT, null, WH, e * 0.7);
      for (const d of [-1, 1]) { if (q.eye === 1) { oval(x, d * 7.6, -4.5, 3.7, 3.7, '#f7b733', IN, 1.5); oval(x, d * 7.6 + q.look[0] * 1.5, -4.5 + q.look[1] * 1.4, 1.8, 2.1, IN, null); oval(x, d * 7.6 + q.look[0] * 1.5 - 0.7, -5.4 + q.look[1] * 1.4, 0.6, 0.6, '#fff', null); } else line(x, [[d * 4.5, -4.5], [d * 7.6, -2, d * 10.7, -4.5]], IN, 2.2); line(x, [[d * 5, -10.5], [d * 8, -12, d * 11, -10.5]], C, 2.2); }
      poly(x, [[-4.6, 6], [0, 4, 4.6, 6], [4.5, 10, 0, 11.5], [-4.5, 10, -4.6, 6]], IN, '#6b5c66', 0.9); oval(x, -1.4, 6.6, 1.2, 0.6, '#8d7f8a', null); line(x, [[0, 11.5], [0, 14]], '#a08d97', 1.3); line(x, [[-4.5, 14.5], [-1.5, 17, 0, 14], [1.5, 17, 4.5, 14.5]], '#a08d97', 1.3); x.restore(); return;
    }
    ear(far); const j = clamp(q.jaw, 0, 1);
    if (j > 0.02) { /* an open mouth: the lower jaw swings down from its hinge at the cheek, with the tongue and the teeth in it */
      const H = [-9, 6], low = p => turn(p, -j * 0.72, H), tip = low([[-31, 6.5]])[0]; poly(x, [H, [-33, 4.5], [-33, 7], tip, [H[0] + 3, H[1] + 7]], '#7a1f2b', null); poly(x, low([[-8, 5], [-22, 1.5, -27.5, 5.5], [-24, 8.5, -9, 9]]), '#ef8a94', '#7a1f2b', 0.9);
      poly(x, low([[-29.5, 6], [-28, 1.5], [-26.4, 6]]), '#fff', null); poly(x, low([[-5, 6], [-18, 7, -30, 5.4], [-33.5, 6, -32, 9], [-28, 12, -16, 12.500], [-6, 15, -2, 11]]), K, WH, e * 0.8);
      const top = [[15, 9], [20, -4, 14, -13], [6, -20, -5, -17], [-11, -15, -14, -9], [-25, -7.5, -34, -4], [-38, -2, -36.5, 3], [-35, 5.5, -24, 5], [-14, 5, -8, 9], [2, 17, 15, 9]]; coat(x, top); poly(x, [[-32.5, 4.6], [-30.8, 9.500], [-28.800, 4.800]], '#fff', null); poly(x, [[-24, 4.800], [-23, 7.500], [-21.600, 4.800]], '#fff', null);
    } else coat(x, FACE);
    const inn = turn([[7, -14], [8, -26, 11.5, -33], [15.5, -24, 14.5, -13]], q.e1, [11, -11]); ear(near, inn);
    poly(x, [[-38, -2.5], [-37, -6.5, -32.5, -6], [-29.5, -5, -31, -2], [-34, 0.5, -38, -2.5]], IN, '#6b5c66', 0.9); if (j <= 0.02) line(x, [[-34.5, 4], [-24, 4.5, -13, mix(3, 5.5, q.up)]], '#a08d97', 1.5);
    if (q.eye === 0) { line(x, [[-11, -5], [-7, -2.5, -2.5, -5]], IN, 2.2); line(x, [[-10, -10], [-6, -12, -2, -11]], C, 2); } else if (q.eye === 2) { line(x, [[-11, -3.5], [-7, -7.500, -2.5, -4]], IN, 2.4); line(x, [[-11, -9], [-6, -12.500, -1, -10]], C, 2); }
    else { oval(x, -6.5, -5.5, 3.9, 3.3, '#f7b733', IN, 1.5); const u = -6.5 + 1.1 * q.look[0], v = -5.5 + 0.1 + 1.2 * q.look[1]; oval(x, u, v, 1.7, 2.2 - 0.5 * Math.abs(q.look[1]), IN, null); oval(x, u - 0.7, v - 0.9, 0.6, 0.6, '#fff', null); if (q.play) line(x, [[-11.500, -11], [-6, -13.500, -1, -12]], IN, 2.4); else line(x, [[-12.5, -7.5], [-1, -12]], IN, 3.2); }
    x.restore();
  }
  function coat(x, F) { poly(x, F, T, WH, e); x.save(); x.beginPath(); seq(x, F, true); x.clip(); poly(x, [[-42, -9], [-16, -11], [-11, -5, -13, 0], [-15, 7, -8, 12], [-20, 18], [-42, 16]], K, null); poly(x, [[-6, -22], [16, -22], [24, -6], [12, -8, 4, -13]], K, null); poly(x, [[-10, 6], [2, 6, 10, 0], [20, 6], [12, 20], [-8, 20]], C, null); x.restore(); poly(x, F, null, WH, e * 0.7); }
  const badge = (x, p) => poly(x, [[p[0] - 5, p[1]], [p[0], p[1] - 3.5], [p[0] + 5, p[1]], [p[0] + 5, p[1] + 8, p[0], p[1] + 11], [p[0] - 5, p[1] + 8, p[0] - 5, p[1]]], YE, IN, 1.4);
  function collar(x, c0, c1, at) { const [p, q, r] = [c0, c1.slice(0, 2), c1.slice(2)], f = u => [0, 1].map(i => (1 - u) ** 2 * p[i] + 2 * u * (1 - u) * q[i] + u * u * r[i]); line(x, [c0, c1], WH, 9.5); line(x, [c0, c1], IN, 7); for (const u of [0.42, 0.66, 0.9]) if (Math.abs(u - at) > 0.2) oval(x, ...f(u), 1.6, 1.6, '#dfe6f2', null); badge(x, f(at)); }
  /* the near front leg: a shoulder, an elbow and a paw. Both bones keep their length */
  const REST = [-28, -14.5], FORE = 25.5;
  function foreleg(x, W, low) {
    if (low) return arm(x, [-21, -17], REST, W); const A = [-21, -20], a = 19, b = 21, d = clamp(Math.hypot(W[0] - A[0], W[1] - A[1]), 6, a + b - 0.3), g = Math.atan2(W[1] - A[1], W[0] - A[0]), h = Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1)), E = [A[0] + a * Math.cos(g - h), A[1] + a * Math.sin(g - h)], P = [A[0] + d * Math.cos(g), A[1] + d * Math.sin(g)]; arm(x, A, E, P);
  }
  function arm(x, A, E, P) {
    line(x, [A, E, P], WH, 14); oval(x, P[0], P[1], 8.2, 7.2, WH, null); line(x, [A, E, P], C, 10); oval(x, P[0], P[1], 6.4, 5.4, C, null); const r = Math.atan2(P[1] - E[1], P[0] - E[0]); for (const u of [-2.2, 2.2]) line(x, [[P[0] + 2 * Math.cos(r) - u * Math.sin(r), P[1] + 2 * Math.sin(r) + u * Math.cos(r)], [P[0] + 5.6 * Math.cos(r) - u * Math.sin(r), P[1] + 5.6 * Math.sin(r) + u * Math.cos(r)]], S, 1.2);
  }
  function draw(x, a, b, z, q, t) {
    x.save(); x.translate(a, b); x.scale(z / 106, z / 106); const { up, hx } = q, br = Math.sin(t * 1.6) * 1.1 * (1 - up), hy = q.hy + br * 0.8, Q = { ...q, hy };
    /* a rubber mat */
    box(x, -66, -8, 134, 8, 3, '#39435f', WH, e - 0.4); line(x, [[-60, -5.5], [62, -5.5]], '#56628a', 1.3);
    /* a bushy tail behind him. It lifts when he is awake, and wags from its root */
    const root = [48, -19], w = q.wag || 0, tail = turn([[66, mix(-17, -26, up), mix(74, 76, up), mix(-11, -35, up)]], w, root); line(x, [root, ...tail], WH, 15); line(x, [root, ...tail], K, 11); line(x, turn([[56, -15.5 - 3 * up], [66, mix(-13, -21, up), mix(73, 74, up), mix(-8.5, -31, up)]], w, root), S, 3);
    /* the far front leg */
    line(x, [[-18, -16], [-46, -11.5]], WH, 13.5); line(x, [[-18, -16], [-46, -11.5]], S, 9.5);
    /* the body: tan, with a black saddle and a paler chest */
    const body = BODY(br); poly(x, body, T, WH, e); x.save(); x.beginPath(); seq(x, body, true); x.clip(); poly(x, [[-30, -62], [62, -58], [62, -26], [46, -36, 34, -31], [10, -24, -8, -30], [-24, -38, -30, -62]], K, null); poly(x, [[-46, -8], [-46, -46], [-34, -40, -30, -26], [-28, -14, -20, -6]], C, null); x.restore(); poly(x, body, null, WH, e);
    /* the vest */
    const vest = [[-17, -53.5 - br], [2, -49.5 - br, 19, -46.5 - br], [23, -28, 18, -12], [4, -9, -8, -12], [-17, -30, -17, -53.5 - br]]; poly(x, vest, V, WH, e - 0.4); line(x, [[-13.5, -50 - br], [-13.5, -30, -6, -14]], YE, 1.8); line(x, [[16, -44 - br], [19.5, -28, 15.5, -14]], YE, 1.8); txt(x, 'K9', 2.5, -29.5, { s: 17, w: 800, a: 'center', c: '#fff' });
    /* the hind leg, folded under him */
    poly(x, [[22, -9], [19, -26, 34, -30], [53, -31, 54, -14], [53, -8, 46, -8]], T, S, 1.7); box(x, 9, -14.5, 28, 9.5, 4.7, C, WH, e - 0.4); for (const u of [14, 18.5]) line(x, [[u, -13], [u - 1, -9]], S, 1.2);
    if (q.side === 'back') { /* over his shoulder: the neck bends round in front of the chest */
      const far = clamp((hx + 32) / 20, 0, 1), top = [mix(-36, -30, far), mix(-54, -57, far)], n = [[-40, -26], [-46, -44, ...top], [hx - mix(16, 22, far), mix(hy - 12, -58, far), hx - 6, hy - 12], [hx + 6, hy + 8], [-20, -24, -30, -20], [-37, -19, -40, -26]]; poly(x, n, T, WH, e); poly(x, [[-41.5, -34], [-45, -45, ...top], [hx - mix(16, 22, far), mix(hy - 12, -58, far), hx - 6, hy - 12], [hx - 13, hy + 4], [-33, -40, -41.5, -34]], K, null); poly(x, n, null, WH, e * 0.7); leg(); collar(x, [hx - 17 * q.wide, hy - 9], [hx - 14 * q.wide, hy + 5, hx - 2, hy + 15], 0.86); head(x, Q); x.restore(); return;
    }
    /* the neck, held up also in sleep, and the head, which sinks a little */
    const nw = 14 * mix(0.3, 1, q.wide), neck = [[-38, -30], [-45, -44, hx - 5, hy + 10], [hx + nw, hy + 2], [mix(-16, -14, up), -58, -11, -50 - br]]; line(x, [neck[0], neck[1]], WH, e * 2); line(x, [neck[2], neck[3]], WH, e * 2); poly(x, [...neck, [-14, -34, -34, -24]], T, null); poly(x, [[hx + nw, hy + 2], neck[3], [-14, -42, -20, -44], [-22, -54, hx + 6, hy + 10]], K, null); poly(x, [[-38, -30], neck[1], [hx + 1, hy + 12], [-34, -44, -27, -28]], C, null);
    const low = hy > -56, lay = () => low ? collar(x, [-33, -31], [-24, -33, -21, -47], 0.1) : collar(x, [hx - 4, hy + 20], [hx + 9, hy + 24, hx + 6 + nw, hy + 11], 0.12); /* the near front leg, straight out over the mat, and a wide black collar with steel studs and a badge */
    if (q.paw) { lay(); head(x, Q); leg(); } else { leg(); lay(); head(x, Q); } x.restore();
    if (q.zzz && !Kit.reduce) for (let i = 0; i < 3; i++) { const u = (t * 0.35 + i / 3) % 1, s = (9 + 8 * u) * Math.max(0.75, z / 100); x.globalAlpha = Math.sin(u * Math.PI); txt(x, 'Z', a + z * ((hx - 33) / 106 - 0.22 * u), b + z * ((q.hy - 14.5) / 106 - 0.3 * u), { s, w: 800, a: 'center', c: '#cfd8ff' }); x.globalAlpha = 1; }
    if (up > 0.5 && !q.calm) { const s = Math.max(20, z * 0.3); Game.label(x, '!', a - z * 0.72, b - z * 1.02, { s, w: 800, c: YE, e: '#0b0f26' }); }
    function leg() { if (q.paw) return foreleg(x, q.paw, q.low); const la = [[-24, -17], [-53, -11.5]]; line(x, la, WH, 14); line(x, la, C, 10); for (const u of [-56.5, -53]) line(x, [[u, -13.5], [u - 0.6, -9]], S, 1.2); }
  }

  /* ---------- a red dot. p: where it lies, end: where the beam goes when the dog is out of its way. zone: 'front' (chest and throat: he looks down his nose and pats at it), 'back' (he looks over his shoulder and snaps at it) or 'ear' (he ducks, and the dot jumps past him) */
  const at = (T, a, b) => soft((T - a) / (b - a)), go = (p, q, s) => { const o = { ...q }; for (const k of ['up', 'hx', 'hy', 'hr', 'e1', 'e2', 'wag']) o[k] = mix(p[k], q[k], s); return o; }, LEFT = 1.9;
  /* a turn of the head: it narrows, changes sides in the middle and widens again */
  const swing = (T, a, d, p, q) => { const u = (T - a) / d; if (u <= 0) return p; if (u >= 1) return q; const m = go(p, q, soft(u)), v = u < 0.5 ? p : q; return { ...m, side: v.side, look: v.look, eye: v.eye, wide: Math.max(0.45, Math.abs(1 - 2 * u)) }; };
  /* the angle at which the paw, raised from its elbow, meets a beam that comes from a and lands at p */
  const meet = (p, a) => { const u = [a[0] - p[0], a[1] - p[1]], l = Math.hypot(...u); let s = 0; for (; s < 60; s += 0.5) if (Math.hypot(p[0] + u[0] / l * s - REST[0], p[1] + u[1] / l * s - REST[1]) >= FORE - 3) break; return Math.atan2(REST[1] - p[1] - u[1] / l * s, p[0] + u[0] / l * s - REST[0]) + 0.12; };
  function dot(T, d, off, still) {
    const base = d.zone === 'ear' ? pose(0) : d.bed, W = { ...pose(1), calm: 1, play: 1, up: 1 }, p = d.zone === 'ear' ? d.end : d.p;
    /* the ear goes up first, then the eyes open */
    const ear = d.zone === 'ear' ? { ...base, eye: T > 0.2 ? 1 : 0, look: [0.4, -1], play: 1, zzz: 0, e1: -0.05 * Math.sin(Math.min(T, 0.5) * 38) } : { ...base, zzz: 0, e1: mix(base.e1, d.zone === 'back' ? base.e1 * 0.75 : 0, at(T, 0.08, 0.2)), eye: T > 0.26 ? 1 : 0, look: [-1, 0], play: 1 };
    let q;
    if (d.zone === 'front') {
      const up = { ...W, hx: -33, hy: d.high ? -102 : -96, hr: d.high ? 0.02 : -0.16, look: [-0.7, 1], e1: 0, e2: 0 }; q = go(ear, up, at(T, 0.3, 0.55)); if (T > 0.55) { const n = (T - 0.75) / 0.52, u = n - Math.floor(n), low = p[1] > -46, met = low ? meet(p, d.from) : 0, turned = v => { const g = mix(Math.PI - 0.02, met, v); return [REST[0] + FORE * Math.cos(g), REST[1] - FORE * Math.sin(g)]; }, hit = [p[0] + 1, p[1] + 1], lift = [p[0] - 11, p[1] + 17]; q.low = low; q.wag = 0.32 * Math.sin((T - 0.55) * 17) * at(T, 0.55, 0.8);
        q.hy += 1.5 * Math.sin(T * 9); if (n > -0.4 && T < off + 0.12) q.paw = low ? turned(n < 0 ? 0.25 * soft(n / 0.4 + 1) : 0.25 + 0.75 * (u < 0.3 ? soft(u / 0.3) : 1 - soft((u - 0.3) / 0.5))) : n < 0 ? [mix(-53, lift[0], soft(n / 0.4 + 1)), mix(-11.5, lift[1], soft(n / 0.4 + 1))] : (v => [mix(lift[0], hit[0], v), mix(lift[1], hit[1], v)])(u < 0.3 ? soft(u / 0.3) : 1 - soft((u - 0.3) / 0.5)); }
    } else {
      const see = { ...W, side: 'front', hx: -48, hy: -34, hr: 0.16, e1: d.zone === 'ear' ? 0.9 : 0.55, e2: 0.9, look: [0.6, -0.6] }, far = clamp(p[0], -16, 24), H = { ...W, side: 'back', hx: far - 37, hy: clamp(p[1] + 13, -46, -30), hr: 0.3, e1: 0.45, e2: 0.4, look: [-1, -0.8] };
      if (T < 0.75) q = swing(T, d.zone === 'ear' ? 0.5 : 0.34, 0.2, ear, see); else if (T < 1.0) q = swing(T, 0.8, 0.2, see, H); else { const n = (T - 1.0) / 0.46, u = n - Math.floor(n), v = n < 0 ? 0 : u < 0.35 ? soft(u / 0.35) : 1 - soft((u - 0.35) / 0.55), live = T < off + 0.1 ? 1 : 0; q = { ...H, hx: H.hx + 8 * v * live, hy: H.hy - 3 * v * live, hr: H.hr + 0.08 * v * live, jaw: live && u < 0.33 ? Math.sin(u / 0.33 * Math.PI) * 0.9 : 0 }; }
      q.wag = 0.32 * Math.sin((T - 0.8) * 17) * at(T, 0.8, 1.1);
    }
    if (still) q = { ...q, wag: 0, jaw: 0 };
    if (T < off) return q;
    /* gone! He looks for it to both sides, yawns, and goes back to sleep */
    const s = T - off, F = { ...W, side: 'front', hx: -36, hy: -74, hr: 0.14 * Math.cos(s * 6.5), e1: 0.05, e2: 0.05, look: [s < 0.55 ? 1 : -1, 0.2] }, Y = { ...W, up: 0.6, hx: -37, hy: -68, hr: 0.05 + 0.34 * Math.sin(Math.PI * clamp((s - 0.95) / 0.65, 0, 1)), eye: 2, jaw: Math.sin(Math.PI * clamp((s - 0.95) / 0.65, 0, 1)) ** 0.7, e1: 0.4 * at(s, 0.95, 1.2), e2: 0.35 * at(s, 0.95, 1.2) }, fade = 1 - at(s, 0.1, 0.8);
    if (s < 0.85) q = swing(s, 0.08, 0.24, { ...q, paw: q.paw && s < 0.12 ? q.paw : null }, F); else if (s < 1.6) q = swing(s, 0.85, 0.16, F, Y); else { q = go({ ...Y, zzz: 0 }, pose(0), at(s, 1.6, LEFT)); q.eye = 0; q.play = 1; q.zzz = s >= LEFT; }
    q.wag = 0.3 * Math.sin((T - 0.8) * 17) * fade; q.calm = 1; return q;
  }

  /* ---------- his two sounds, made here: a puff with a question in it, and a yawn. A dog's voice: short pushes of the throat (f hertz, gliding to f1), through two resonances of the mouth */
  /* softly: everything above hz fades */
  const soften = (o, R, hz) => { const m = 1 - Math.exp(-TAU * hz / R); for (let j = 0; j < 3; j++) { let y = 0; for (let i = 0; i < o.length; i++) { y += m * (o[i] - y); o[i] = y; } } };
  const voice = (o, R, n, { at, len, f, a, form, air, rise = 0.03, end = 0.06 }) => { const i0 = Math.round(at * R), N = Math.round(len * R), st = form(0).map(() => [0, 0]); let ph = 0; for (let i = 0; i < N && i0 + i < o.length; i++) { const u = i / N, t = i / R, g = f(u) * (1 + 0.012 * n()); ph += g / R; ph -= Math.floor(ph); const env = Math.min(1, t / rise) * Math.min(1, (len - t) / end), s = (ph < 0.6 ? Math.sin(Math.PI * ph / 0.6) ** 2 - 0.5 : -0.5) * (1 - air) + air * n(); let v = 0; form(u).forEach(([F, q, m], k) => { const z = st[k], c = 2 * Math.sin(Math.PI * Math.min(0.16, F / R)), h = s - z[0] - z[1] / q; z[1] += c * h; z[0] += c * z[1]; v += m * z[1]; }); o[i0 + i] += a * v * env * env; } };
  if (typeof Sfx !== 'undefined' && Sfx.bank) {
    Sfx.bank.hrf = { s: 0.3, top: 0.16, soft: 0.7, one: 1, make(o, R, k, n) { voice(o, R, n, { at: 0, len: 0.17, f: u => 150 + 130 * u * u, a: 1, air: 0.35, rise: 0.012, end: 0.07, form: u => [[420 + 260 * u, 4, 1], [1150 + 300 * u, 5, 0.6], [2400, 4, 0.18]] }); voice(o, R, n, { at: 0.14, len: 0.13, f: () => 90, a: 0.3, air: 1, rise: 0.02, end: 0.1, form: () => [[900, 1.5, 1]] }); soften(o, R, 2200); } };
    Sfx.bank.yawn = { s: 0.95, top: 0.13, soft: 0.7, one: 1, make(o, R, k, n) { voice(o, R, n, { at: 0, len: 0.62, f: u => 330 + 260 * Math.sin(Math.PI * Math.min(1, u * 1.25)) - 120 * u, a: 1, air: 0.3, rise: 0.16, end: 0.2, form: u => [[520 + 420 * Math.sin(Math.PI * u), 4, 1], [1400 + 300 * Math.sin(Math.PI * u), 5, 0.4], [2700, 3, 0.14]] }); voice(o, R, n, { at: 0.5, len: 0.4, f: () => 90, a: 0.45, air: 1, rise: 0.12, end: 0.25, form: u => [[1100 - 500 * u, 1.4, 1]] }); soften(o, R, 2400); } };
  }
  return { draw, pose, DOZE, SNORE, hit, heads, dot, LEFT };
})() });
