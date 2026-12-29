/* sph4u-04-coaster-friction (puzzle of the day) */
/* SPH4U Ch 4: a coaster car starts from rest 9.5 m up a hill (track y = 5 + 5 cos(180° x / 10 m)) and rolls to a second hill of the same 10 m height. Friction: μ = 0.10.
   Stepping a = −g sin θ − μ g cos θ along the track (1 ms steps) gives where it stops: 7.9 m up the second hill, 1.5 m below where it started (after 3.6 s).
   Energy per kg: E_g at start = 9.81 x 9.46 = 93 J; friction turns about μ g (distance across) = 0.10 x 9.81 x 15.5 = 15 J into heat (W_f), so it can never climb back to 9.46 m. */
{
  const K = Potd.kit, G = 9.81, MU = 0.1, XS = 1.5, SPAN = 20;
  const ty = x => 5 + 5 * Math.cos(Math.PI * x / 10), slope = x => -0.5 * Math.PI * Math.sin(Math.PI * x / 10);
  const Y0 = ty(XS);
  const RUN = (() => { const out = [[XS, 0, 0]]; let x = XS, v = 0, wf = 0; const dt = 0.001; for (let n = 1; n < 20000; n++) { const th = Math.atan(slope(x)), a = -G * Math.sin(th) - MU * G * Math.cos(th); v += a * dt; if (v <= 0 && n > 50) { out.push([x, 0, wf]); break; } const ds = v * dt; x += ds * Math.cos(th); wf += MU * G * Math.cos(th) * ds; if (n % 5 === 0) out.push([x, v, wf]); } return out; })();
  const T = (RUN.length - 1) * 0.005, at = t => RUN[Math.max(0, Math.min(RUN.length - 1, Math.round(t / 0.005)))], XE = RUN[RUN.length - 1][0], YE = ty(XE), ETOT = G * Y0;
  /* the carts demo's coaster car (PotdArt.coaster), its bogies on the rail either side of x (m), each tilted with the track */
  function cart(c, E, x, al = 1) { const sc = E.nar ? 0.62 : 0.8, wb = 15 * sc, pt = q => { const [px, py] = E.P([q, ty(q)]), a = tilt(E, q); return [px + Math.sin(a) * 3.5, py - Math.cos(a) * 3.5, a]; };
    const d = wb / E.k / Math.sqrt(1 + slope(x) ** 2); c.save(); c.globalAlpha *= al; window.PotdArt.coaster(c, pt(x - d), pt(x + d), sc, { col: '#ffd60a' }); c.restore(); }
  const rail = (c, pts) => { K.line(c, pts, K.INK, 7); K.line(c, pts, '#b8c6dc', 3.6); };
  const sub = (c, E, m, s, x, y) => { const fs = E.nar ? 13 : 15, f2 = 12, wd = (z, q) => (c.font = `800 ${z}px "Hanken Grotesk",system-ui`, c.measureText(q).width), w1 = wd(fs, m), w2 = wd(f2, s) + 1, l = x - (w1 + w2) / 2; K.txt(c, E, m, l, y, { s: fs, w: 800 }); K.txt(c, E, s, l + w1 + 1, y + fs * 0.34, { s: f2, w: 800 }); };
  const tilt = (E, x) => Math.atan2(-slope(x) * E.k, E.k);
  Potd.add({
    id: 'sph4u-04-coaster-friction', course: 'SPH4U', ch: 4, diff: 1, title: 'A coaster with friction',
    q: 'How high up the second hill does the car get?', lede: 'The car starts from rest near the top of one hill and rolls toward a hill just as tall. This track has friction.',
    picks: [{ a: 'O', label: 'Over the top' }, { a: 'E', label: 'Just to the top' }, { a: 'N', label: 'Not as high' }], right: 'N',
    ok: 'Right! It stops lower than where it started.', no: 'Not quite. It stops lower than where it started.',
    mis: 'With friction, it can’t climb back to its starting height.', why: 'Friction turns some of the energy into heat along the way, so less is left to become gravitational energy on the second hill.',
    aria: 'At night by the Rideau River, a coaster track runs over two hills of the same height with a valley between them. A car sits at rest near the top of the left hill. A dashed line marks its starting height. Bars on the right show its energy.',
    view: { x: [-1.0, 27.0], y: [-1.8, 13.2], nar: { x: [-0.6, 30.0], y: [-1.8, 15.6] } } /* phones: wider so the energy bars clear the track's right end */, T, rate: 0.6, hold: 1.6, note: 'With friction', slow: '',
    still(c, E) {
      const { W, nar, k, X, Y } = E, gy = Y(-0.6);
      K.night(c, E, { fb: Y(2.6), river: gy, moon: [W * 0.5, nar ? 34 : 40], clouds: [[0.16, nar ? 34 : 36, nar ? 0.36 : 0.5, 1, 1], [0.86, nar ? 96 : 100, nar ? 0.3 : 0.45, 2, 0]] });
      K.lawn(c, E, gy); K.bush(c, X(10), gy + 1, k / 22);
      for (let x = 0.5; x < SPAN; x += 2) { const l = X(x) - 0.12 * k, pw = 0.24 * k, t = Y(ty(x)); K.box(c, l, t, pw, gy - t - 2, '#3a4b68', K.INK, 1); c.fillStyle = '#5d7196'; c.fillRect(l + 1, t + 1, Math.max(1.4, pw * 0.28), gy - t - 4); window.PotdArt.rbox(c, l - 3, gy - 6, pw + 6, 5, 1.5, '#56627a', '#aebacb', 1); }
      const pts = []; for (let x = -0.4; x <= SPAN + 0.4; x += 0.1) pts.push(E.P([x, ty(x)])); rail(c, pts);
      K.line(c, [[X(XS) - 10, Y(Y0)], [X(SPAN + 0.2), Y(Y0)]], 'rgba(255,255,255,.55)', 1.5, [6, 6]);
      K.txt(c, E, 'start height', X(10), Y(Y0) - (nar ? 11 : 13), { a: 'center', s: nar ? 12 : 13, w: 600 });
      /* the energy bars' frame */
      const bx = E.W - 14 - (nar ? 3 * 20 + 2 * 7 : 3 * 26 + 2 * 10), yb = Y(0.2), hb = Y(0.2) - Y(8.6); K.line(c, [[bx - 5, yb], [bx + (nar ? 3 * 20 + 2 * 7 : 3 * 26 + 2 * 10) + 5, yb]], K.EDGE, 1.6);
      K.line(c, [[bx - 5, yb - hb], [bx + (nar ? 3 * 20 + 2 * 7 : 3 * 26 + 2 * 10) + 5, yb - hb]], 'rgba(255,255,255,.3)', 1.2, [4, 4]);
    },
    frame(c, E, S) {
      const { X, Y, k, nar, W } = E, go = S.st !== 'ask', t = S.t, [x, v, wf] = go ? at(t) : [XS, 0, 0];
      if (go) { let lx = null, ly = null; for (let s = 0.4; s < t - 0.05; s += 0.4) { const q = at(s)[0]; const [px, py] = E.P([q, ty(q)]); if (lx !== null && Math.hypot(px - lx, py - ly) < (nar ? 40 : 52)) continue; lx = px; ly = py; cart(c, E, q, 0.28); } }
      const [px, py] = E.P([x, ty(x)]); cart(c, E, x, 1);
      /* the energy bars: E_g, E_k and the energy turned into heat by friction, W_f */
      const bw0 = nar ? 3 * 20 + 2 * 7 : 3 * 26 + 2 * 10, bx = W - 14 - bw0, yb = Y(0.2), hb = Y(0.2) - Y(8.6), bw = nar ? 20 : 26, gap = nar ? 7 : 10, eg = G * ty(x), ek = Math.max(0, ETOT - eg - wf);
      [[eg, '#5b9bff', 'E', 'g'], [ek, '#46e08a', 'E', 'k'], [wf, '#ff9f43', 'W', 'f']].forEach(([e, col, m, sb], i) => { const l = hb * e / ETOT, x0 = bx + i * (bw + gap); if (l > 0.6) K.box(c, x0, yb - l, bw, l, col, K.INK, 1.2); sub(c, E, m, sb, x0 + bw / 2, yb + (nar ? 14 : 19)); });
      if (S.after >= 0) { c.globalAlpha = K.clamp(S.after * 2, 0, 1); const ex = X(XE - (nar ? 2.9 : 1.7)); /* clear of the car (bigger for its track on phones) */ K.line(c, [[ex, Y(YE)], [ex, Y(Y0)]], '#ffd60a', 1.6, [3, 3]); K.txt(c, E, 'Stops ' + (Y0 - YE).toFixed(1) + ' m low', W - 12, nar ? 30 : 34, { a: 'right', b: 'top', c: '#ffd60a' }); c.globalAlpha = 1; }
      K.txt(c, E, 'v = ' + v.toFixed(1) + ' m/s', W - 12, 10, { a: 'right', b: 'top' });
    },
  });
}
