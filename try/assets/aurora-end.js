/* Light the Aurora (sph4u/helical-motion.html): the two endings Johnson picked on Dec 29. Load after polar.js, walker.js and sound.js, before the game. It only draws: the game has already counted the win or the miss.
   win    after level 5: the sky is so bright that the bears put on sunglasses and dance. Mr. Li comes out of the cabin in his pajamas with his coffee, sure that it's morning
   lose   after three misses in a row: the cub plugs in a string of Christmas lights. The cabin loses its power, and everyone sits in the dark
   u is the time in seconds since the flight was over. With less motion only the last picture is shown (u = 60).
   g: { W, H, G0, nar, h: the big bear's height, a: its place, y: the snow under it, snow(x), cab: { a, b, w }, tree: { a, b, h } } in pixels of the picture */
window.AuroraEnd = (() => {
  const { clamp, mix, disc, TAU } = Kit, INK = '#14213a', soft = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); }, at = (u, a, b) => clamp((u - a) / (b - a), 0, 1), s = (u, a, b) => soft(at(u, a, b)), bump = (u, a, b, c, d) => s(u, a, b) * (1 - s(u, c, d));
  const long = { win: 11, lose: 9.4 }, SIT = 0.92, CUB = 0.56;
  /* ---- the camera: [when, place, zoom], and in between it glides */
  function keys(kind, g) {
    const { W, nar, h, a, cab } = g, two = a + h * 0.62, all = g.mid;
    return kind === 'win' ? [[0.7, W / 2, 1], [1.9, two, nar ? 1.9 : 1.95], [3.9, two, nar ? 1.9 : 1.95], [5, cab.a - cab.w * 0.12, nar ? 2.2 : 2.3], [6, cab.a - cab.w * 0.2, nar ? 2.2 : 2.3], [8.4, all, g.end]] : [[1, W / 2, 1], [2.2, two + h * 0.12, nar ? 1.9 : 2.05], [3.5, two + h * 0.12, nar ? 1.9 : 2.05], [4.7, all, g.end]];
  }
  function cam(kind, u, g) {
    const { W, H, G0 } = g; { const l = g.a - g.h * 0.62, q = g.cab.a + g.cab.w * (kind === 'win' ? 0.22 : 0.64); g.end = Math.min(1.7, W / (q - l)); g.mid = (l + q) / 2; } const K = keys(kind, g); let i = 0; while (i < K.length - 1 && u >= K[i + 1][0]) i++;
    const A = K[i], B = K[Math.min(i + 1, K.length - 1)], v = A === B ? 0 : s(u, A[0], B[0]), z = Math.exp(mix(Math.log(A[2]), Math.log(B[2]), v)), x = clamp(mix(A[1], B[1], v), W / 2 / z, W - W / 2 / z);
    g.z = z; return { x, z, rise: (H - G0) * (z - 1), go: c => { c.translate(W / 2 - x * z, H - H * z); c.scale(z, z); }, to: (p, q) => [W / 2 + (p - x) * z, H - (H - q) * z] };
  }
  /* the ground, painted once at a finer scale, so that it stays sharp when the camera comes closer */
  function land(x, g, c, paint) { const t = x.getTransform(), q = Math.max(1, Math.min(2.4, 2600 / (g.W * t.a))); x.save(); x.setTransform(t.a * q, 0, 0, t.a * q, 0, 0); const S = Game.sheet(x, 'land-near', g.nar, g.W, g.H, paint); x.restore(); x.save(); c.go(x); x.imageSmoothingQuality = 'high'; x.drawImage(S, 0, 0, g.W, g.H); x.restore(); }

  /* ---- how each bear sits. i: 0 the big one, 1 the cub. m: its pose from the game */
  const J = { on: 3.35, buzz: 5.3, off: 6.1 }; /* the lights: plugged in, too much, out */
  const dip = u => 0.5 - 0.5 * Math.cos((u - J.buzz) * TAU * 2.5); /* two slow dips, no fast flashing */
  const lit = u => u < J.on || u >= J.off ? 0 : s(u, J.on, J.on + 0.25) * (u > J.buzz ? 1 - 0.75 * dip(u) : 1), dark = u => u >= J.off ? 1 : u > J.buzz ? 0.6 * dip(u) : 0;
  function pose(kind, u, i, m, t, still) {
    if (kind === 'win') {
      const A = 1.7 + 0.25 * i, get = s(u, A, A + 0.35), up = s(u, A + 0.3, A + 0.95), back = s(u, A + 1.1, A + 1.45), on = u >= A + 1.05, party = s(u, A + 1.4, A + 1.8), beat = still ? 0.6 : (t - 0.13 * i) * TAU * 1.05, sw = Math.sin(beat), hop = Math.abs(sw), size = i ? 1.16 : 1;
      const P = { ...m, joy: mix(m.joy * (1 - get), 1, back), sad: 0, blink: !on && u > 1.05, look: mix(m.look, -0.32, bump(u, A, A + 0.5, A + 1.05, A + 1.4)), wave: 0 }; P.look = mix(P.look, 0.16 + 0.1 * Math.cos(beat), party);
      const face = Polar.bear.at(P, 16.5, -77.5), chest = [13, -38], hold = [mix(chest[0] + 1, face[0], up), mix(chest[1] - 4, face[1], up)], paw = [hold[0] - 1.5, hold[1] + mix(3, 8.4 * size, up)];
      if (get > 0 && back < 1) { P.near = { p: paw, e: [mix(4, 11, up), mix(-26, -34, up)], k: get * (1 - back) }; if (!on && u > A + 0.3) P.prop = x => Polar.shades(x, ...hold, size, 1 - s(u, A + 0.3, A + 0.6), -P.look * up); }
      if (on) P.shades = size;
      /* the dance: they sway from side to side, and the paws go up in turns */
      if (party > 0) { const v = i ? -sw : sw; P.near = { p: [20 + 3 * v, -45 - 11 * v], e: [9, -30 - 3 * v], k: party }; P.far = { p: [36 - 3 * v, -48 + 11 * v], e: [26, -36 + 3 * v], k: party }; P.tilt = party * 0.085 * sw * (i ? -1 : 1); P.hop = party * 3.4 * hop; }
      return P;
    }
    const D = dark(u), joy = u >= J.off ? 0 : bump(u, J.on + 0.15, J.on + 0.5, J.buzz - 0.1, J.buzz + 0.15), P = { ...m, joy, sad: Math.max(m.sad * (1 - s(u, J.on, J.on + 0.3)), u >= J.off ? 1 : 0), blink: false, wave: still ? 0 : Math.sin(t * 9 + i * 1.3) };
    /* in the dark: both blink, then the big one turns to the cub, and the cub looks the other way */ const T = u - J.off, turn = s(T, 1.2, 1.6); if (!still && T >= 0) P.blink = T < 0.45 || Math.abs(T - 1.15 - i * 0.2) < 0.08 || Math.abs(T - 2.5 + i * 0.3) < 0.08;
    if (!i) { P.look = u < 2 ? m.look : u < J.on ? mix(m.look, -0.22, s(u, 2, 2.6)) : u < J.buzz ? mix(-0.22, 0.34, s(u, J.on, J.on + 0.4)) : mix(mix(0.34, -0.05, s(u, J.buzz, J.buzz + 0.3)), -0.27, turn); P.wrap = x => { for (const q of wraps) Polar.lights(x, q, { on: lit(u), t, gap: 9.5, r: 2.3 }); }; return P; }
    /* the cub: a plug in one paw, the end of an orange cord in the other */
    const up = s(u, 2.1, 2.8), gap = 1 - s(u, 2.95, J.on), sad = u >= J.off ? s(u, J.off + 0.5, J.off + 0.9) : 0, cheer = joy; P.sad = u < J.off ? m.sad * (1 - up) : P.sad; P.joy = 0.55 * cheer; P.look = mix(m.look, u < J.on ? -0.4 : u < J.buzz ? 0.12 : -0.12, up); P.look = mix(P.look, 0.26, turn);
    const near = [mix(12, 17.5 - 5 * gap, up), mix(-20, -31, up) + 6 * sad], far = [mix(34, 47.5 + 6 * gap, up), mix(-19, -31, up) + 6 * sad]; P.near = { p: near, e: [2, -23], k: 1 }; P.far = { p: far, e: [mix(24, 31, up), -26], k: 1 }; P.held = far;
    P.farProp = () => {}; /* no pads on that paw: it holds the socket, which is drawn in front of the forearm, and the fingers close over it */
    P.prop = x => { const q = [[near[0] - 7, near[1]], ...Polar.hang([near[0] - 7, near[1]], [-10, 3], 5, 10), [-24, 4], [-44, 0.5], [-64, 1], [-86, -3], [-108, -9]]; Polar.lights(x, q, { on: lit(u), t, gap: 13, r: 3.2 }); x.save(); x.translate(...near); Polar.plug(x); x.restore(); x.save(); x.translate(...far); Polar.socket(x); x.restore(); Polar.fingers(x, ...far, 1); };
    return P;
  }
  /* the string round the big bear, as a tangle: over its lap, round its middle, and up to its shoulder */
  const arc = (A, B, C, n = 12) => Array.from({ length: n + 1 }, (_, i) => { const k = i / n; return [0, 1].map(j => (1 - k) ** 2 * A[j] + 2 * k * (1 - k) * B[j] + k * k * C[j]); }), wraps = [arc([26, -9], [2, -4], [-30, -20]), arc([-32, -29], [-4, -14], [25.5, -27])];

  /* ---- behind the bears: the wires on the snow, the tree and the roof with their lights */
  function back(x, kind, u, g, t) {
    const { cab, tree, a, y, h } = g;
    if (kind === 'lose') {
      const v = s(u, 0.5, 1.5); if (v <= 0) return; cabin(x, g, { dark: dark(u), wire: true, window: u >= J.off + 0.3 ? who(u, g.z) : null }); x.save(); x.globalAlpha = v; const o = { on: lit(u), t, gap: g.nar ? 7 : 9, r: g.nar ? 1.5 : 2.1 }, r = o.r;
      /* the eave of the cabin, then across to the tree and down round it, then over the snow to the big bear */
      const eave = Array.from({ length: 17 }, (_, i) => { const q = i / 16; return [cab.a + cab.w * mix(0.53, -0.53, q), cab.b - cab.w * 0.42 * (0.84 - 0.05 * Math.abs(Math.sin(q * Math.PI * 4))) + r]; }), T = q => [tree.a + tree.h * 0.25 * q[0], tree.b - tree.h * q[1]], coil = [[0, 0.98], [0.25, 0.82], [-0.45, 0.68], [0.5, 0.56], [-0.72, 0.42], [0.78, 0.3], [-0.98, 0.15]];
      Polar.lights(x, [...eave, ...Polar.hang(eave[16], T(coil[0]), g.nar ? 5 : 10)], o); for (let i = 1; i < coil.length; i++) { const p = T(coil[i - 1]), q = T(coil[i]); Polar.lights(x, arc(p, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 + tree.h * 0.07], q, 8), { ...o, gap: o.gap * 0.95 }); }
      const e = T(coil[6]), L = [a - h * 0.3, y - h * 0.05]; Polar.lights(x, [e, [e[0] - 4, g.snow(e[0]) + 9], ...Array.from({ length: 14 }, (_, i) => { const q = mix(e[0] - 8, L[0], i / 13); return [q, mix(g.snow(q) + 10, L[1], soft(i / 6)) + 1.2 * Math.sin(i * 2)]; })], { ...o, gap: o.gap * 1.6 });
      /* the orange cord from the outlet on the wall to the cub */
      const cx = a + h * SIT, k = h * CUB / 100, P = g.held || [30, -20], end = [cx + (P[0] + 7) * k, y + 4 + P[1] * k], from = [cab.a - cab.w * 0.36, cab.b - cab.w * 0.42 * 0.22], low = [end[0] + 34 * k, y + 6], q = [from, [from[0] - 1, cab.b + 3], ...Array.from({ length: 12 }, (_, i) => { const m = i / 11, X = mix(from[0] - 6, low[0] + 6, m); return [X, mix(cab.b + 5, low[1], m) + 2 * Math.sin(i * 1.3)]; }), ...arc(low, [end[0] + 13 * k, y + 7], [end[0] + 11 * k, y - 6 * k], 6), ...arc([end[0] + 11 * k, y - 6 * k], [end[0] + 9 * k, end[1]], end, 6)];
      x.lineJoin = x.lineCap = 'round'; for (const [c, w] of [[INK, 3.4], ['#ff9a2e', 1.9]]) { x.beginPath(); q.forEach((p, i) => i ? x.lineTo(...p) : x.moveTo(...p)); x.strokeStyle = c; x.lineWidth = w * (g.nar ? 0.8 : 1); x.stroke(); }
      x.restore(); return;
    }
    const open = s(u, 4.7, 5.2); cabin(x, g, { open }); if (open > 0) man(x, u, g);
  }
  const cabin = (x, g, o) => Polar.cabin(x, g.cab.a, g.cab.b, g.cab.w, o);
  /* somebody looks out of the window, with only a little moonlight on him */
  const who = (u, z) => (x, l, t, w, h) => { const v = s(u, J.off + 0.3, J.off + 0.8); x.translate(l + w * 0.5, t + h * mix(1.7, 0.72, v)); x.scale(1 / z, 1 / z); Walker.headAt(x, 0, 0, w * 0.36 * z, Math.PI * 0.5, { mood: 'wow' }); };

  /* ---- Mr. Li in his pajamas, from the side. He walks to the left, k pixels to a metre. walk: metres walked, or null, sip: 0 to 1, how far the mug is up at his mouth */
  const TOP = '#8db8ea', LINE = '#f2f7fd', FAR = '#6f98c8', STEP = 0.6;
  function pajamas(x, px, py, k, { walk = null, sip = 0, t = 0, still }) {
    x.save(); x.translate(px, py); x.scale(-1, 1); const e = clamp(k * 0.026, 0.7, 2.4), { form, joint } = Walker, K = v => v * k, limb = (x, p, w, c, l) => Walker.limb(x, p, w.map(K), c, l), P = ([a, b]) => [a * k, -b * k], stroke = (c, w) => { x.strokeStyle = c; x.lineWidth = w; x.lineCap = x.lineJoin = 'round'; x.stroke(); };
    const go = walk !== null, ph = go ? walk / STEP / 2 : 0, foot = a => { a -= Math.floor(a); if (a < 0.5) return [STEP * (0.5 - 2 * a), 0]; const v = (a - 0.5) * 2; return [STEP * (-0.5 + soft(v)), 0.07 * Math.sin(Math.PI * v)]; }, fr = ph * 2 - Math.floor(ph * 2), hip = [0, go ? 0.849 + 0.05 * (1 - (2 * fr - 1) ** 2) : 0.9], sh = [0.005, hip[1] + 0.47];
    /* stripes along a sleeve or a leg */
    const cloth = (q, w, far) => { limb(x, q.map(P), w, far ? FAR : TOP, e); for (const o of [-0.26, 0.26]) { x.beginPath(); q.forEach((p, i) => { const b = q[Math.min(i + 1, q.length - 1)], a = q[Math.max(i - 1, 0)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, c = P([p[0] - (b[1] - a[1]) / l * w[i] * o, p[1] + (b[0] - a[0]) / l * w[i] * o]); i ? x.lineTo(...c) : x.moveTo(...c); }); stroke(far ? '#c3d6ec' : LINE, K(0.018)); } };
    /* bare ankles in slippers with a woolly edge */
    const leg = far => { const [a, b] = go ? foot(ph + (far ? 0.5 : 0)) : [far ? 0.08 : -0.08, 0], an = [a, b + 0.09], kn = joint(hip, an, 0.42, 0.41, 1), c = [mix(an[0], kn[0], 0.12), mix(an[1], kn[1], 0.12)]; limb(x, [P([a, b + 0.15]), P([a, b + 0.06])], [0.08, 0.08], '#f0c49c', e); form(x, [P([a - 0.08, b]), [...P([a - 0.1, b + 0.09]), ...P([a - 0.02, b + 0.095])], P([a + 0.06, b + 0.085]), [...P([a + 0.21, b + 0.08]), ...P([a + 0.2, b])]], far ? '#8c3e3a' : '#b9524b', e); limb(x, [P([a - 0.055, b + 0.09]), P([a + 0.06, b + 0.09])], [0.05, 0.05], far ? '#d9dee6' : '#fff', e * 0.8); cloth([hip, kn, c], [0.19, 0.16, 0.15], far); };
    const swing = go ? Math.sin(ph * TAU) : 0;
    /* the far arm hangs, with its hand below the cuff */
    { const S = [sh[0] + 0.03, sh[1]], w = [0.06 - 0.2 * swing, sh[1] - 0.48 + 0.04 * Math.abs(swing)], el = joint(S, w, 0.27, 0.245, -1); People.hand(x, P(w), Math.atan2(-(w[1] - el[1]), w[0] - el[0]), K(0.115), -1, '#cf9f78', INK, e); cloth([S, el, w], [0.135, 0.12, 0.11], true); }
    leg(1); leg(0);
    form(x, [P([-0.045, sh[1]]), P([-0.035, sh[1] + 0.17]), P([0.055, sh[1] + 0.17]), P([0.06, sh[1]])], '#d9ab82', e);
    const B = [P([-0.105, hip[1] - 0.12]), P([-0.125, hip[1] + 0.3]), [...P([-0.125, sh[1] + 0.05]), ...P([-0.055, sh[1] + 0.08])], P([0.05, sh[1] + 0.085]), [...P([0.11, sh[1] + 0.05]), ...P([0.118, sh[1] - 0.06])], P([0.135, hip[1] + 0.12]), P([0.125, hip[1] - 0.12])]; form(x, B, TOP, 0); x.save(); Walker.trace(x, B); x.closePath(); x.clip(); for (let v = -0.11; v < 0.14; v += 0.055) { x.beginPath(); x.moveTo(...P([v, hip[1] - 0.2])); x.lineTo(...P([v + 0.004, sh[1] + 0.1])); stroke(LINE, K(0.018)); } x.restore(); form(x, B, 0, e);
    form(x, [P([-0.065, sh[1] + 0.05]), P([-0.05, sh[1] + 0.115]), P([0.06, sh[1] + 0.105]), P([0.1, sh[1] + 0.035]), P([0.04, sh[1] + 0.055])], '#dcebfb', e * 0.8);
    const H = [0.03, sh[1] + 0.25]; Walker.head(x, ...P(H), K(0.128), 0.02 - 0.16 * sip, sip > 0.75 ? 'wow' : 'glee');
    /* the mug: in the near hand by its handle, and the coffee comes up to his lips */
    const low = [0.315, sh[1] - 0.2 + 0.012 * swing], lip = [H[0] + 0.108, H[1] - 0.075], tip = 0.95 * sip, rim = [0.045 * Math.cos(tip) - 0.062 * Math.sin(tip), 0.045 * Math.sin(tip) + 0.062 * Math.cos(tip)], hand = [mix(low[0], lip[0] - rim[0] + 0.005 * sip, sip), mix(low[1], lip[1] - rim[1] - 0.012 * sip, sip)], S = [sh[0], sh[1]], aim = mix(0.15, 1.2, sip), wr = [hand[0] - 0.05 * Math.cos(aim), hand[1] - 0.075 * Math.sin(aim) - 0.01], el = joint(S, wr, 0.27, 0.245, -1), ang = Math.atan2(-(wr[1] - el[1]), wr[0] - el[0]);
    const G = People.grip({ wrist: P(wr), to: ang, s: K(0.092), kind: 'pole', view: 'back', w: K(0.02), turn: -Math.PI / 2 - tip, at: P(hand), skin: '#e8b98f', edge: INK, e: e * 0.8 }); G.back(x); G.object(x, c => { c.scale(k, k); mug(c, e / k, tip); }); if (sip < 0.05 && !still) steam(x, P([hand[0] + 0.1, hand[1] + 0.1]), t, k); G.front(x); cloth([S, el, wr], [0.135, 0.12, 0.105], false);
    x.restore(); return { mouth: [px - lip[0] * k, py - lip[1] * k], top: py - (H[1] + 0.2) * k };
  }
  /* (0, 0) is the middle of the handle, and the mug stands to the right of it. In metres */
  function mug(x, e, tip) { const { form } = Walker; x.lineCap = 'round'; for (const [c, w] of [[INK, 0.024 + 2 * e * 0.8], ['#f7c948', 0.024]]) { x.beginPath(); x.moveTo(0.05, -0.036); x.bezierCurveTo(-0.012, -0.05, -0.012, 0.05, 0.05, 0.036); x.strokeStyle = c; x.lineWidth = w; x.stroke(); } form(x, [[0.042, -0.068], [0.16, -0.068], [0.155, 0.05], [0.14, 0.066, 0.12, 0.066], [0.08, 0.066], [0.05, 0.066, 0.046, 0.05]], '#f7c948', e * 0.9); x.beginPath(); x.moveTo(0.05, -0.02); x.lineTo(0.156, -0.02); x.strokeStyle = '#fff3c9'; x.lineWidth = 0.02; x.stroke(); if (tip < 0.5) { x.beginPath(); x.ellipse(0.101, -0.068, 0.052, 0.012, 0, 0, TAU); x.fillStyle = '#5a3523'; x.fill(); x.strokeStyle = INK; x.lineWidth = e * 0.6; x.stroke(); } }
  function steam(x, p, t, k) { x.save(); x.translate(...p); x.scale(k, k); x.strokeStyle = 'rgba(255,255,255,.75)'; x.lineWidth = 0.02; x.lineCap = 'round'; for (const v of [-0.02, 0.025]) { x.beginPath(); for (let i = 0; i <= 8; i++) { const q = i / 8; x.lineTo(v + 0.014 * Math.sin(q * 6 + t * 4 + v * 90), -0.02 - 0.12 * q); } x.stroke(); } x.restore(); }
  /* his way: out of the door and over the snow, growing as he comes closer. The view narrows to a point behind the hills, so a step near the cabin is a small one */
  function walkAt(u, g) {
    const { cab, W, nar } = g, k0 = cab.w * 0.42 * 0.7 / 2.02, k1 = k0 * 2.7, x1 = nar ? g.tree.a - 20 : Math.min(g.tree.a + 38, g.a + g.h * 3.4), vx = cab.a - cab.w * 0.3, y1 = cab.b + (nar ? 13 : 19), v = at(u, 5.35, 8.3), d = mix(2.7, 1, v), k = k0 * 2.7 / d, X = mix((cab.a - vx) / k0, (x1 - vx) / k1, v);
    return { k, x: vx + X * k, y: mix(cab.b, y1, (k - k0) / (k1 - k0)), v, far: Math.abs((x1 - vx) / k1 - (cab.a - vx) / k0) + 1.6 };
  }
  function man(x, u, g) {
    const p = walkAt(u, g), { cab } = g, dh = cab.w * 0.42 * 0.7, go = p.v > 0 && p.v < 1; x.save(); if (p.v < 0.12) { x.beginPath(); const L = cab.a - cab.w * 0.08, l = p.v > 0 ? L - 40 : L + cab.w * 0.16 * Math.max(0, Math.cos(1.75 * s(u, 4.7, 5.2))); x.rect(l, cab.b - dh, L + cab.w * 0.16 - l, dh + 12); x.clip(); } if (p.v > 0) { x.fillStyle = 'rgba(70,110,140,.35)'; x.beginPath(); x.ellipse(p.x, p.y + 1, p.k * 0.3, p.k * 0.05, 0, 0, TAU); x.fill(); }
    /* drawn in the pixels of the screen, so that his thin lines stay thin when the camera is close */ const z = g.z; x.translate(p.x, p.y); x.scale(1 / z, 1 / z); const q = pajamas(x, 0, 0, p.k * z, { walk: go ? p.v * p.far : null, sip: bump(u, 9.5, 10, 99, 100), t: u, still: Kit.reduce }); g.li = { mouth: [p.x + q.mouth[0] / z, p.y + q.mouth[1] / z], top: p.y + q.top / z }; x.restore();
  }
  /* ---- in front of everything: the glow of the sky, the dark, the eyes in it and the words. x is the picture itself, c the camera */
  function front(x, kind, u, g, c, m) {
    const { W, H, h, a, y, cab } = g;
    if (kind === 'win') { if (u > 8.5 && g.li) Ink.say(x, 'Good morning!', ...c.to(g.li.mouth[0] - 5, g.li.top + 1), W, H, { s: g.nar ? 14 : 17, side: g.nar ? 0 : -0.35, top: g.nar ? 60 : 50 }); return; }
    if (u > J.buzz - 0.1 && u < J.off + 0.12) { /* too much for one plug */ const [p, q] = c.to(a + h * SIT + 33 * h * CUB / 100, y + 4 - 31 * h * CUB / 100), v = u * 17; for (let i = 0; i < 9; i++) { const n = i * 0.7 + Math.floor(v) * 1.3, r0 = (4 + 3 * (i % 2)) * c.z, r1 = r0 + (5 + 5 * ((i * 7 + Math.floor(v)) % 3)) * c.z; x.strokeStyle = i % 2 ? '#fff' : '#ffe04a'; x.lineWidth = 1.7 * c.z; x.lineCap = 'round'; x.beginPath(); x.moveTo(p + r0 * Math.cos(n), q + r0 * Math.sin(n)); x.lineTo(p + r1 * Math.cos(n), q + r1 * Math.sin(n)); x.stroke(); } }
    if (u < J.off) return; const v = s(u, J.off, J.off + 0.12); x.save(); x.globalAlpha = 0.66 * v; x.fillStyle = '#050a1c'; x.fillRect(0, 0, W, H); x.restore();
    /* the eye of each bear, the one it always has, drawn once more in front of the dark: a pale rim and a glint. It moves with the head, and a closed eye and the worried brow stay as they are in polar.js */
    [[0, 0, h], [h * SIT, 4, h * CUB]].forEach(([o, w, k], i) => { const P = m[i], z = k / 100 * c.z; if (P.blink) return; x.save(); x.globalAlpha = v; x.translate(...c.to(a + o, y + w)); x.scale(z, z); x.translate(1, -58); x.rotate(-P.look); x.scale(P.head, P.head); x.translate(-1, 58);
      disc(x, 16.5, -78, 3.7, '#c3d1e4', null); disc(x, 16.5, -78, 2.9, '#0a1122', null); disc(x, 17.6, -79.1, 1.15, '#fff', null); x.restore(); });
    { const v = s(u, J.off + 0.3, J.off + 0.8), [p, q] = c.to(cab.a + cab.w * 0.225, cab.b - cab.w * 0.42 * (0.68 - 0.38 * 0.7) + (1 - v) * cab.w * 0.15), z = cab.w * c.z, r = z * 0.026; x.save(); x.beginPath(); x.rect(p - z * 0.08, q - z * 0.3, z * 0.16, c.to(0, cab.b - cab.w * 0.42 * 0.31)[1] - q + z * 0.3); x.clip(); for (const f of [-1, 1]) { x.fillStyle = '#fff'; x.fillRect(p + f * r * 1.15 - r * 0.95, q - r * 0.75, r * 1.9, r * 1.5); x.strokeStyle = '#0b0e14'; x.lineWidth = Math.max(1, r * 0.3); x.strokeRect(p + f * r * 1.15 - r * 0.95, q - r * 0.75, r * 1.9, r * 1.5); disc(x, p + f * r * 1.15 - r * 0.25, q + r * 0.1, r * 0.42, '#0a1020', null); } x.restore(); }
    if (u > J.off + 1.1) { const [p, q] = c.to(cab.a + cab.w * 0.225, cab.b - cab.w * 0.42 * 0.72); Ink.say(x, 'My coffee maker!', p, q, W, H, { s: g.nar ? 14 : 17, side: -0.4, top: g.nar ? 60 : 50 }); }
  }
  /* the sounds, each a little before its moment */
  let last = 0; const S = { win: [[2.7, 'tick', 0.7], [2.95, 'tick', 0.6], [4.75, 'toggle', 0.8], [5.5, 'snowstep', 0.7], [5.95, 'snowstep', 0.7], [6.4, 'snowstep', 0.8], [6.85, 'snowstep', 0.8], [7.3, 'snowstep', 0.9], [7.75, 'snowstep', 0.9], [8.2, 'snowstep', 0.9], [9.95, 'sip', 0.9]], lose: [[J.on, 'toggle', 1], [J.buzz + 0.2, 'tick', 1], [J.buzz + 0.6, 'tick', 1], [J.off, 'snap', 0.8], [J.off + 0.05, 'clunk', 0.6]] };
  function sounds(kind, u) { if (u < last) last = 0; if (u - last < 0.5) for (const [w, n, k] of S[kind]) if (w > last && w <= u) Sfx.play(n, { k }); last = u; }
  return { long, cam, land, pose, back, front, sounds, dark, lit, pajamas };
})();
