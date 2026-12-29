/* sph4u-04-bungee (puzzle of the day) */
/* SPH4U Ch 4: a 70 kg bungee jumper steps off a bridge deck 52 m above the Ottawa River. The cord is 15 m long with k = 100 N/m.
   Free fall for the first 15 m: v = √(2 x 9.81 x 15) = 17.2 m/s after 1.75 s. Then the cord pulls up with k x, but less than the weight (687 N) until
   x = mg / k = 6.9 m, so the jumper keeps speeding up to 21.9 m below the deck, where the cord's pull equals the weight: v_max = √(2g(21.9) − (k/m)(6.9)^2) = 19.0 m/s.
   Lowest point from energy: mg(15 + x) = ½kx^2, x = 22.8 m, 37.8 m below the deck (14 m above the water). Steps of 1 ms, no air resistance. The jumper is drawn larger than life. */
{
  const K = Potd.kit, G = 9.81, M = 70, KC = 100, L0 = 15, DECK = 52, XEQ = M * G / KC;
  const RUN = (() => { const out = [[0, 0]]; let d = 0, v = 0; const dt = 0.001; for (let n = 1; n < 10000; n++) { const a = G - (d > L0 ? KC / M * (d - L0) : 0); v += a * dt; d += v * dt; if (n % 5 === 0) out.push([d, v]); if (v <= 0) { out.push([d, 0]); break; } } return out; })();
  const T = (RUN.length - 1) * 0.005, at = t => RUN[Math.max(0, Math.min(RUN.length - 1, Math.round(t / 0.005)))], DLOW = RUN[RUN.length - 1][0], VMAX = Math.max(...RUN.map(r => r[1]));
  const LINES = [[L0, 'cord goes tight', 'cord tight'], [L0 + XEQ, 'cord pull = weight', 'pull = weight'], [DLOW, 'lowest point', 'lowest']];
  /* a bungee jumper drawn like the bungee demo's: rounded limbs with a dark outline, jeans, a yellow shirt, a blue harness with chest and waist
     belts, an ankle strap where the cord ties on, and a face. Drawn standing with the ankles at (x, y) and h tall; up (0 to 1) raises the arms over the head
     (falling head down, that spreads them toward the river). The whole figure is turned by rot about the ankles */
  const INK = '#0a101d', SKIN = '#f0bd93', SHIRT = '#ffc93c', JEANS = '#3f62a0', STRAP = '#2d4f86', SHOE = '#8a4f28';
  function jumper(c, x, y, h, up, rot, mood) {
    const P = (u, v) => [u * h, v * h], limb = (pts, w, col) => { for (const [g, cc] of [[2.4, INK], [0, col]]) { c.strokeStyle = cc; c.lineWidth = w * h + g; c.lineCap = c.lineJoin = 'round'; c.beginPath(); pts.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](...P(...q))); c.stroke(); } };
    c.save(); c.translate(x, y); c.rotate(rot);
    /* legs and shoes, the ankle strap and its ring */
    for (const s2 of [-1, 1]) limb([[s2 * 0.05, -0.5], [s2 * 0.045, -0.27], [s2 * 0.035, -0.04]], 0.075, JEANS);
    for (const s2 of [-1, 1]) { const [a, b] = P(s2 * 0.045, -0.01); K.poly(c, [[a - 0.035 * h, b - 0.02 * h], [a + 0.035 * h, b - 0.02 * h], [a + 0.04 * h, b + 0.025 * h], [a - 0.04 * h, b + 0.025 * h]], SHOE, INK, 1.1); }
    window.PotdArt.rbox(c, ...P(-0.095, -0.075), 0.19 * h, 0.04 * h, 1.5, STRAP, INK, 1); K.disc(c, 0, 0.012 * h, Math.max(1.8, 0.018 * h), null, '#cfd8e6', 1.6);
    /* the shirt and the harness */
    K.poly(c, [P(-0.11, -0.8), P(0.11, -0.8), P(0.085, -0.5), P(-0.085, -0.5)], SHIRT, INK, 1.3); K.poly(c, [P(-0.088, -0.56), P(0.088, -0.56), P(0.085, -0.5), P(-0.085, -0.5)], JEANS);
    for (const [a, b] of [[[-0.06, -0.8], [-0.055, -0.55]], [[0.06, -0.8], [0.055, -0.55]], [[-0.095, -0.68], [0.095, -0.68]], [[-0.09, -0.555], [0.09, -0.555]]]) { K.line(c, [P(...a), P(...b)], INK, 0.022 * h + 2); K.line(c, [P(...a), P(...b)], STRAP, 0.022 * h); }
    K.box(c, ...P(-0.016, -0.695), 0.032 * h, 0.03 * h, '#dfe6ee', INK, 0.8);
    /* arms */
    for (const s2 of [-1, 1]) { const el = [s2 * K.mix(0.13, 0.2, up), K.mix(-0.62, -0.97, up)], hd = [s2 * K.mix(0.14, 0.27, up), K.mix(-0.45, -1.1, up)]; limb([[s2 * 0.1, -0.78], el, hd], 0.06, SHIRT); K.disc(c, ...P(...hd), 0.036 * h, SKIN, INK, 1.1); }
    /* the head: neck, face, hair, eyes and mouth */
    K.box(c, ...P(-0.025, -0.86), 0.05 * h, 0.07 * h, '#d9a77d', null);
    const [hx, hy] = P(0, -0.93), r = 0.085 * h; K.disc(c, hx, hy, r, SKIN, INK, 1.3);
    c.fillStyle = '#1b1d26'; c.beginPath(); c.arc(hx, hy, r, Math.PI * 1.05, Math.PI * 1.95); c.quadraticCurveTo(hx, hy - r * 0.35, hx - r * 0.98, hy - r * 0.15); c.closePath(); c.fill(); c.strokeStyle = INK; c.lineWidth = 1; c.stroke();
    for (const s2 of [-1, 1]) K.disc(c, hx + s2 * r * 0.38, hy + r * 0.08, Math.max(1.1, r * 0.13), INK);
    if (mood === 'wow') { K.disc(c, hx, hy + r * 0.52, Math.max(1.6, r * 0.22), '#5b1d22', INK, 0.8); } else { c.strokeStyle = INK; c.lineWidth = 1.2; c.beginPath(); c.arc(hx, hy + r * 0.32, r * 0.32, 0.2 * Math.PI, 0.8 * Math.PI); c.stroke(); }
    c.restore();
  }
  const lx = E => E.X(0) + (E.nar ? 14 : 18);
  Potd.add({
    id: 'sph4u-04-bungee', course: 'SPH4U', ch: 4, diff: 5, title: 'Fastest point of a bungee jump',
    q: 'Where is the bungee jumper moving fastest?', lede: 'A jumper steps off a bridge over the Ottawa River. The cord is slack at first, then stretches and stops the fall.',
    picks: [{ a: '1', label: 'Line 1', n: '1' }, { a: '2', label: 'Line 2', n: '2' }, { a: '3', label: 'Line 3', n: '3' }], right: '2',
    ok: 'Right! Fastest where the cord’s pull equals the weight.', no: 'Not quite. Fastest where the cord’s pull equals the weight.',
    mis: 'The cord going tight doesn’t start the slowing down.', why: 'At first the cord pulls less than gravity, so the jumper still speeds up. Only below line 2 does the pull win.',
    aria: 'At night, a jumper stands on the edge of a bridge high above the Ottawa River, tied to a bungee cord. Three dashed lines below mark: 1 where the cord goes tight, 2 where the cord’s pull equals the jumper’s weight, 3 the lowest point.',
    view: { x: [-40, 40], y: [-2, 66.5], nar: { x: [-21, 39], y: [-2, 69] } }, T, rate: 0.6, hold: 1.6, slow: '',
    still(c, E) {
      const { W, H, nar, k, X, Y } = E;
      K.night(c, E, { fb: Y(nar ? 1 : 2.5), moon: nar ? [W * 0.88, Y(46)] : [W * 0.07, Y(40)], clouds: nar ? [[0.88, Y(23), 0.32, 2, 0]] : [[0.07, Y(26), 0.5, 2, 0], [0.86, Y(46), 0.55, 1, 1]] });
      /* the bridge: piers into the river, a deck with a girder and a railing */
      /* concrete piers with a lit left side, a shaded right side and a wider cap */
      for (const px of [-24, 24]) { const l = X(px - 1.6), w = 3.2 * k, t = Y(DECK - 2.2); K.box(c, l, t, w, Y(-2) - t, '#56627a', K.INK, 1.4); c.fillStyle = '#6e7c94'; c.fillRect(l + 1, t, w * 0.28, Y(-2) - t); c.fillStyle = '#454f63'; c.fillRect(l + w * 0.74, t, w * 0.26 - 1, Y(-2) - t);
        K.box(c, l - 0.5 * k, t - 2, w + k, 0.8 * k + 2, '#6e7c94', K.INK, 1.2); c.strokeStyle = 'rgba(10,16,29,.35)'; c.lineWidth = 1; c.beginPath(); for (let q = 6; q < 50; q += 6) { c.moveTo(l + 2, Y(DECK - 2.2 - q)); c.lineTo(l + w - 2, Y(DECK - 2.2 - q)); } c.stroke(); }
      /* the deck: a steel girder with a light top band, a dark lower band and rivets */
      const dt = Y(DECK), dh = 2.2 * k; K.box(c, -4, dt, W + 8, dh, '#4b5f80', K.INK, 1.4); c.fillStyle = '#6f84a6'; c.fillRect(-4, dt + 1, W + 8, Math.max(2, dh * 0.18)); c.fillStyle = '#34445f'; c.fillRect(-4, dt + dh * 0.7, W + 8, dh * 0.3 - 1);
      c.fillStyle = '#9fb0cc'; for (let x = -38; x <= 38; x += 2.5) K.disc(c, X(x), dt + dh * 0.48, Math.max(1, 0.18 * k), '#9fb0cc');
      /* the railing: posts, a top rail with a light edge, a lower rail, and two lamp posts */
      c.strokeStyle = '#8fa2c2'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-4, Y(DECK + 0.8)); c.lineTo(W + 4, Y(DECK + 0.8)); for (let x = -40; x <= 40; x += 2.5) { c.moveTo(X(x), Y(DECK)); c.lineTo(X(x), Y(DECK + 1.6)); } c.stroke();
      K.line(c, [[-4, Y(DECK + 1.6)], [W + 4, Y(DECK + 1.6)]], K.INK, 4); K.line(c, [[-4, Y(DECK + 1.6)], [W + 4, Y(DECK + 1.6)]], '#aebacb', 2.2);
      for (const lp of [-17, 17]) { const lx0 = X(lp); K.line(c, [[lx0, Y(DECK)], [lx0, Y(DECK + 5.5)]], K.INK, 3.4); K.line(c, [[lx0, Y(DECK)], [lx0, Y(DECK + 5.5)]], '#8fa2c2', 1.8); K.line(c, [[lx0, Y(DECK + 5.5)], [lx0 + 1.2 * k, Y(DECK + 5.5)]], '#8fa2c2', 1.8); K.disc(c, lx0 + 1.2 * k, Y(DECK + 5.2), Math.max(2.5, 0.45 * k), '#ffe9a8', K.INK, 1); }
      /* the three lines below the deck, with what each one marks */
      LINES.forEach(([d, s, s2], i) => { const y = Y(DECK - d); K.line(c, [[X(0) - (nar ? 10 : 14), y], [lx(E) + (nar ? 34 : 46), y]], 'rgba(255,255,255,.5)', 1.4, [5, 5]); K.txt(c, E, nar ? s2 : s, lx(E) + (nar ? 66 : 82), y, { s: nar ? 13 : 14 }); });
    },
    frame(c, E, S) {
      const { X, Y, k, nar, W } = E, go = S.st !== 'ask', t = S.t, [d, v] = go ? at(t) : [0, 0], fx = X(0), fy = Y(DECK - d), h = nar ? 50 : 62, ay = Y(DECK);
      /* the jumper's speed at each depth, as green bars to the left: longest at line 2 */
      if (go) { const sc = nar ? 4 : 5.5; for (let s = 0.1; s <= t + 1e-9; s += 0.1) { const [q, u] = at(s), y = Y(DECK - q); K.line(c, [[fx - (nar ? 13 : 16), y], [fx - (nar ? 13 : 16) - u * sc, y]], u > VMAX - 0.12 ? '#3ddc84' : 'rgba(61,220,132,.6)', u > VMAX - 0.12 ? 3 : 2.2); }
        if (t > 1.2) K.txt(c, E, 'speed', fx - (nar ? 30 : 36), Y(DECK - DLOW) + (nar ? 14 : 16), { a: 'right', s: nar ? 12 : 13, c: '#3ddc84' }); }
      /* the cord: hanging doubled in a loop while slack (its bottom halfway between deck and feet), straight once tight */
      if (d < L0) { const bot = Y(DECK - (L0 + d) / 2), g = nar ? 3 : 4; c.beginPath(); c.moveTo(fx - g, ay); c.lineTo(fx - g, bot - g); c.quadraticCurveTo(fx - g, bot + g, fx, bot + g); c.quadraticCurveTo(fx + g, bot + g, fx + g, bot - g); c.lineTo(fx + g, fy); c.strokeStyle = K.INK; c.lineWidth = 4.4; c.stroke(); c.strokeStyle = '#ffb347'; c.lineWidth = 2.4; c.stroke(); }
      else { K.line(c, [[fx, ay], [fx, fy]], K.INK, 4.4); K.line(c, [[fx, ay], [fx, fy]], '#ffb347', 2.4); }
      /* the jumper, upside down once falling, feet at the cord's end */
      if (!go) jumper(c, fx, ay - 0.025 * h, h, 0, 0, 'smile');
      else jumper(c, fx, fy, h, K.clamp(t / 0.5, 0, 1), Math.PI, 'wow');
      LINES.forEach(([q], i) => { const on = go && String(i + 1) === S.pick; c.globalAlpha = S.st === 'done' && String(i + 1) !== this.right && String(i + 1) !== S.pick ? 0.45 : 1; K.badge(c, E, String(i + 1), lx(E) + (nar ? 52 : 64), Y(DECK - q), on); c.globalAlpha = 1; });
      if (go && d > L0 + XEQ) K.txt(c, E, 'Fastest  ' + VMAX.toFixed(1) + ' m/s', W - 12, nar ? 30 : 34, { a: 'right', b: 'top', c: '#3ddc84' });
      K.txt(c, E, 'v = ' + v.toFixed(1) + ' m/s', W - 12, 10, { a: 'right', b: 'top' });
    },
    hit(x, y, E) { let best = null, d0 = 18; LINES.forEach(([q], i) => { const yy = E.Y(DECK - q); if (Math.abs(y - yy) < d0 && x > E.X(0)) { d0 = Math.abs(y - yy); best = String(i + 1); } }); return best; },
  });
}
