/* sph4u-01-run-in-rain (puzzle of the day) */
/* SPH4U Ch 1: rain falls straight down at 6.0 m/s on a calm night. You run forward (to the right) at 3.0 m/s. Where does the rain seem to come from?
   Numbers: rain relative to you = rain - you = 6.0 m/s [down] + 3.0 m/s [back] = sqrt(6^2 + 3^2) = 6.7 m/s, slanting 27° from vertical (tan = 3 / 6),
   so it comes at you from above and in front. The picture moves along with the runner: the scenery slides back at 3.0 m/s and each drop moves (-3.0, -6.0) m/s.
   The runner speeds up to 3.0 m/s over the first 0.5 s, so the scenery and the rain's slant ease in. Real time. */
{
  const VR = 3.0, VD = 6.0, RAMP = 0.5, T = 3.2, XR = -0.7, ANG = Math.atan2(VR, VD);
  const run = t => (t <= 0 ? 0 : t < RAMP ? VR * t * t / (2 * RAMP) : VR * (t - RAMP / 2));
  const frac = t => (t <= 0 ? 0 : Math.min(1, t / RAMP));
  const wrap = (v, a, w) => a + (((v - a) % w) + w) % w;
  Potd.add({
    id: 'sph4u-01-run-in-rain', course: 'SPH4U', ch: 1, diff: 4, title: 'Running in the rain',
    q: 'Once you run, where does the rain seem to come from?', lede: 'On a calm night, rain falls straight down. You start running along the riverside path.',
    picks: [{ a: 'A', label: 'Straight above' }, { a: 'B', label: 'Behind you' }, { a: 'F', label: 'In front of you' }], right: 'F',
    ok: 'Right! It seems to come from in front of you.', no: 'Not quite. It seems to come from in front of you.',
    mis: 'What you see depends on how you move.', why: 'Relative to you, the rain also moves backward as fast as you run forward, so it slants in at you from the front.',
    aria: 'At night on a lawn by the Rideau River, a runner stands facing right on a path while rain falls straight down. A few bushes and fence posts stand along the path.',
    view: { x: [-3.2, 3.2], y: [-0.55, 3.45], nar: { x: [-2.6, 2.6], y: [-0.55, 3.6] } }, T, rate: 1, hold: 1.4, note: '', slow: 'Moving along with you',
    still(c, E) {
      const K = E.K, { W, nar, k, X, Y } = E, gy = Y(0);
      K.night(c, E, { fb: Y(0.8), river: gy, moon: [W * (nar ? 0.16 : 0.14), nar ? 40 : 46], clouds: [[0.42, nar ? 30 : 30, nar ? 0.4 : 0.62, 1, 1], [0.66, nar ? 74 : 86, nar ? 0.34 : 0.52, 0, 0]] });
      K.lawn(c, E, gy); K.box(c, -2, gy + 6, W + 4, Math.max(8, k * 0.12), '#5b6274', null); K.line(c, [[0, gy + 6], [W, gy + 6]], '#7d8597', 1.2);
    },
    frame(c, E, S) {
      const K = E.K, { X, Y, k, nar, W, H } = E, going = S.st !== 'ask', t = going ? S.t : 0, D = run(t), f = frac(t), gy = Y(0);
      /* fence posts and bushes along the path slide back as you run */
      /* split-rail rails first (behind the posts), with a light top edge and a dark under edge */
      const ry = [Y(0.62), Y(0.32)], rw = Math.max(3, k * 0.045); for (const y of ry) { K.box(c, -2, y - rw / 2, W + 4, rw, '#7a5536', K.INK, 1); K.line(c, [[0, y - rw / 2 + 1.2], [W, y - rw / 2 + 1.2]], '#a77a50', 1.2); }
      for (let i = 0; i < 8; i++) { const x = X(wrap(-3.5 + i * 1.1 - D, -3.8, 8.8)), pw = Math.max(6, k * 0.08), t0 = Y(0.75), b0 = Y(0) + 4;
        K.poly(c, [[x - pw / 2, b0], [x - pw / 2, t0 + 3], [x, t0], [x + pw / 2, t0 + 3], [x + pw / 2, b0]], '#7a5536', K.INK, 1.1); c.fillStyle = '#a77a50'; c.fillRect(x - pw / 2 + 1, t0 + 3, Math.max(1.4, pw * 0.25), b0 - t0 - 4); c.fillStyle = '#5a3d25'; c.fillRect(x + pw / 2 - Math.max(1.4, pw * 0.22) - 0.6, t0 + 3, Math.max(1.4, pw * 0.22), b0 - t0 - 4);
        for (const y of ry) K.disc(c, x, y, 1.1, '#cfd8e6'); }
      /* bushes stand just in front of the fence line, so their base is level with the posts' feet */
      for (let i = 0; i < 3; i++) K.bush(c, X(wrap(-2.4 + i * 3.1 - D, -4, 9.3)), gy + 4, k / (nar ? 44 : 40));
      /* the rain: each drop drawn along its velocity relative to you */
      const vx = -VR * f, vy = -VD, sp = Math.hypot(vx, vy), L = 0.26 * k, ux = vx / sp, uy = vy / sp, now = going ? S.now : S.now, top = 3.9, span = 4.6;
      /* each drop: a faint tail, a brighter body and a small round head at its leading end */
      const D0 = [];
      for (let i = 0; i < (nar ? 46 : 70); i++) { const y = top - ((VD * now + span * K.sd(i + 5)) % span), x = wrap(-4 + 8.6 * K.sd(i + 61) - D, -3.9, 7.8); const px = X(x), py = Y(y); if (py > gy - 2) continue; D0.push([px, py]); }
      c.lineCap = 'round';
      for (const [col, w, f0, f1] of [['rgba(190,215,250,.3)', nar ? 1.2 : 1.4, 1, 0.45], ['rgba(214,234,255,.85)', nar ? 1.6 : 1.9, 0.5, 0.05]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (const [px, py] of D0) { c.moveTo(px - ux * L * f0, py + uy * L * f0); c.lineTo(px - ux * L * f1, py + uy * L * f1); } c.stroke(); }
      c.fillStyle = '#eaf4ff'; c.beginPath(); for (const [px, py] of D0) { c.moveTo(px + 1.6, py); c.arc(px, py, nar ? 1.4 : 1.6, 0, K.TAU); } c.fill();
      /* small splashes where drops reach the path */
      c.strokeStyle = 'rgba(214,234,255,.7)'; c.lineWidth = 1.2; c.beginPath();
      for (let i = 0; i < (nar ? 7 : 11); i++) { const p = (S.now * 1.7 + K.sd(i + 300)) % 1, x = W * K.sd(i + 400 + Math.floor(S.now * 1.7 + K.sd(i + 300))), r0 = 2 + 5 * p; if (p > 0.6) continue; const yb = gy + 9; c.moveTo(x - r0, yb - r0 * 0.5); c.lineTo(x - r0 * 0.4, yb); c.moveTo(x + r0, yb - r0 * 0.5); c.lineTo(x + r0 * 0.4, yb); c.moveTo(x, yb - r0 * 0.8); c.lineTo(x, yb - r0 * 0.2); } c.stroke();
      /* the runner, with a small bob once running */
      /* the runner stands on the path, in front of the fence, so the feet sit lower than the posts' feet */
      const b = going ? Math.abs(Math.sin(t * 9)) * 0.03 * f * k : 0, h = 1.72 * k, py = gy + 6 + Math.max(8, k * 0.12) * 0.55;
      People.stand(c, X(XR), py - b, h, 1, { top: '#22b8f0', pants: '#3a4b68', shoe: '#1b2233', hair: '#3b2a1e', near: going ? [[0.07, 0.56], [0.14, 0.66]] : undefined, far: going ? [[-0.07, 0.58], [-0.1, 0.47]] : undefined });
      /* once you run: the rain's direction as you see it, aimed at your face */
      if (going) { c.globalAlpha = K.clamp((t - RAMP) / 0.4, 0, 1); const fx = X(XR) + 0.16 * k, fy = py - 1.55 * k, Ls = 1.45 * k, sx = fx + Math.sin(ANG) * Ls, sy = fy - Math.cos(ANG) * Ls, g0 = 0.22 * k;
        K.arrow(c, sx, sy, fx + Math.sin(ANG) * g0, fy - Math.cos(ANG) * g0, '#3ddc84', nar ? 2.5 : 3); K.txt(c, E, 'rain, as you see it', (sx + fx) / 2 - 10, (sy + fy) / 2 - 6, { a: 'right', c: '#3ddc84' }); c.globalAlpha = 1; }
      const gap = nar ? 18 : 21, R = W - 12; K.txt(c, E, 'Rain 6.0 m/s down', R, 10, { a: 'right', b: 'top', c: '#9fdcf7' }); K.txt(c, E, 'You ' + (VR * f).toFixed(1) + ' m/s forward', R, 10 + gap, { a: 'right', b: 'top' });
    },
  });
}
