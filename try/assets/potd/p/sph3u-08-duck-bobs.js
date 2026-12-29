/* sph3u-08-duck-bobs (puzzle of the day) */
/* SPH3U Ch 8: a duck on the Rideau River as a water wave passes. Deep-water wave, λ = 6 m, period 2π·√(λ/(2πg)) = 1.96 s, speed 3.06 m/s.
   The surface is drawn as a Gerstner wave: each bit of water at rest place a goes round a circle of radius A (forward at a crest, back in a trough),
   x = a − A cos φ, y = A sin φ, φ = k(front − a). So the duck goes round a small loop and comes back to where it was; the wave moves on.
   Picture scale: λ = 0.42 of the width, A = 0.045 of the height. */
{
  const TW = 1.96, NW = 2.25; /* ends a quarter period past two full loops: the duck is on a crest, right above where it started */
  const lay = E => { const { W, H, nar } = E, lam = 0.42 * W; return { lam, k: 2 * Math.PI / lam, A: (nar ? 0.048 : 0.045) * H, y0: 0.72 * H, c: lam / TW, a0: 0.28 * W, x0: 0.5 * W, s: nar ? 0.78 : 1, post: 0.66 * W }; };
  const TR = (0.5 - 0.28) * TW / 0.42;
  const surf = (L, a, t) => { const fr = L.a0 + L.c * t, ph = L.k * (fr - a), env = Potd.kit.clamp((fr - a) / (0.6 * L.lam), 0, 1), e = env * env * (3 - 2 * env); return [a - L.A * e * Math.cos(ph), L.y0 - L.A * e * Math.sin(ph)]; };
  function duck(c, K, x, y, ang, s, a = 1) {
    c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(ang); c.scale(s, s);
    K.poly(c, [[17, -6], [27, -13], [24, -3]], '#5e4029', K.INK, 1.2);
    c.beginPath(); c.ellipse(0, -5, 20, 9, 0, 0, K.TAU); c.fillStyle = '#7a5a3c'; c.fill(); c.strokeStyle = K.INK; c.lineWidth = 1.3; c.stroke();
    c.beginPath(); c.ellipse(5, -8, 11, 4.6, -0.1, 0, K.TAU); c.fillStyle = '#a07850'; c.fill();
    K.poly(c, [[-12, -10], [-16, -18], [-10, -19], [-7, -11]], '#2f7a48', K.INK, 1.1);
    K.disc(c, -14, -21, 6.6, '#2f7a48', K.INK, 1.2); K.poly(c, [[-19.5, -22.5], [-27, -20], [-19.5, -18.5]], '#ffb000', K.INK, 1); K.disc(c, -15.5, -22.5, 1.3, K.INK);
    K.line(c, [[-15.5, -14.6], [-10.5, -13.2]], '#e9eef6', 1.4);
    c.restore();
  }
  Potd.add({
    id: 'sph3u-08-duck-bobs', course: 'SPH3U', ch: 8, diff: 2, title: 'A duck as a wave passes',
    q: 'What does the duck do as the wave passes?', lede: 'A duck rests on the Rideau River as a wave rolls in from the left.',
    picks: [{ a: 'A', label: 'Rides along' }, { a: 'B', label: 'Bobs in place' }, { a: 'C', label: 'Drifts back' }], right: 'B',
    ok: 'Right! It bobs round a small loop and stays.', no: 'Not quite. It bobs round a small loop and stays.',
    mis: 'The wave moves on, but the water stays put.', why: 'The water under the duck just goes round a small loop as each crest passes, so the duck ends up where it started.',
    aria: 'At night on the Rideau River, a duck sits on calm water beside a wooden post, with a wave rolling in from the left.',
    view: { x: [0, 16], y: [0, 10.4] }, T: TR + NW * TW, rate: 0.75, hold: 1.3, note: '',
    still(c, E) {
      const { W, nar } = E; E.K.night(c, E, { fb: 0.5 * E.H, moon: [W * 0.62, nar ? 38 : 48], clouds: [[0.28, nar ? 34 : 32, nar ? 0.4 : 0.62, 1, 1], [0.86, nar ? 86 : 100, nar ? 0.34 : 0.5, 2, 0]] });
    },
    frame(c, E, S) {
      const K = E.K, { W, H, nar } = E, L = lay(E), t = S.t, going = S.st !== 'ask';
      /* the post, then the duck's start (faint), then the duck, then the near water over their lower parts */
      const pw = nar ? 9 : 12; K.box(c, L.post - pw / 2, L.y0 - 0.12 * H, pw, 0.3 * H, '#6b4a30', K.INK, 1.2); K.box(c, L.post - pw / 2 - 1, L.y0 - 0.12 * H, pw + 2, 4, '#8a6442', K.INK, 1);
      const d = surf(L, L.x0, t), d1 = surf(L, L.x0 + 4, t), d0 = surf(L, L.x0 - 4, t), ang = Math.atan2(d1[1] - d0[1], d1[0] - d0[0]) * 0.8;
      duck(c, K, d[0], d[1], ang, L.s);
      const pts = []; for (let a = -0.15 * W; a <= 1.15 * W; a += 3) pts.push(surf(L, a, t));
      const g = c.createLinearGradient(0, L.y0 - L.A, 0, H); g.addColorStop(0, '#2a5a87'); g.addColorStop(1, '#13304f');
      K.poly(c, [...pts, [W + 10, H + 5], [-10, H + 5]], g); K.line(c, pts, 'rgba(200,228,255,.7)', 2);
      c.strokeStyle = 'rgba(190,220,255,.14)'; c.lineWidth = 1.3; for (let i = 0; i < 3; i++) { const yy = L.y0 + (H - L.y0) * (0.35 + i * 0.22); for (let x = (i * 41) % 60; x < W; x += 60) { c.beginPath(); c.moveTo(x, yy); c.quadraticCurveTo(x + 6, yy - 2, x + 12, yy); c.stroke(); } }
      /* the duck's path, drawn above it at the same size: a small loop round its resting place */
      if (going) { const cx = L.x0, cy = L.y0 - (nar ? 46 : 58); c.setLineDash([3, 4]); K.disc(c, cx, cy, L.A, null, 'rgba(255,255,255,.7)', 1.5); c.setLineDash([]); K.disc(c, cx, cy, 2, 'rgba(255,255,255,.7)');
        K.disc(c, cx + d[0] - L.x0, cy + d[1] - L.y0, nar ? 3.5 : 4.5, '#ffd60a', K.INK, 1.2); K.txt(c, E, 'Duck’s path', cx + L.A + 8, cy, { s: nar ? 13 : 15 }); }
      /* follow one crest so the wave's motion shows */
      if (going) { const xc = L.a0 + L.c * t - L.lam / 4, yc = L.y0 + L.A + (nar ? 22 : 30); if (xc > 0.06 * W && xc < 0.94 * W) K.arrow(c, xc - 18, yc, xc + 18, yc, '#22b8f0', 3); }
      else K.arrow(c, 0.06 * W, L.y0 + L.A + (nar ? 22 : 30), 0.06 * W + 36, L.y0 + L.A + (nar ? 22 : 30), '#22b8f0', 3);
      K.txt(c, E, 't = ' + t.toFixed(2) + ' s', W - 12, 10, { a: 'right', b: 'top' });
    },
  });
}
