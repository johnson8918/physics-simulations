/* sph3u-10-wine-glass (puzzle of the day) */
/* SPH3U Ch 10: a loud random noise and a softer note at the glass's natural frequency (880 Hz). Only the matching note shatters its glass (resonance).
   Numbers: driven right at its natural frequency with little damping, the rim's wobble grows by about the same amount every vibration, so it rises
   steadily and passes the breaking point at t = 3.2 s of puzzle time. Noise spreads its energy over many frequencies, so little of it lands at 880 Hz
   and the first glass only jitters at about a quarter of the breaking point. The glass is 0.20 m tall (1.9 picture units), so the shards fall with
   g = 9.81 m/s² x 9.5 units per metre = 93 units/s² and reach the bench in about 0.2 s. */
{
  const BY = -1.8, SX = [0.85, 5.85], GX = [3.05, 8.05], COL = ['#ffd60a', '#22b8f0'], AB = 0.22, TB = 3.2, T = 4.2, GV = 93, FW = 5;
  const amp = (j, t) => j ? Math.min(AB * 1.05, AB * t / TB) : AB * (0.18 + 0.1 * Math.abs(Math.sin(t * 7.3) * Math.sin(t * 3.1 + 1)));
  const SH = [[-0.5, 0.75, -1.2], [-0.35, 0.3, -0.6], [-0.2, -0.3, -0.9], [0.05, 0.6, 0.4], [0.25, 0.05, 0.8], [0.42, 0.55, 1.3], [0.12, -0.55, 0.2], [-0.45, 0.0, -1.6]];
  function bowl(c, E, gx, a, ph) {
    const K = E.K, { X, Y } = E, w = a * Math.cos(ph), L = 0.5 + w, R = 0.5 + w;
    c.beginPath(); c.moveTo(X(gx), Y(-0.95)); c.quadraticCurveTo(X(gx - 0.66 - w * 0.6), Y(-0.85), X(gx - L), Y(0.9)); c.lineTo(X(gx + R), Y(0.9)); c.quadraticCurveTo(X(gx + 0.66 + w * 0.6), Y(-0.85), X(gx), Y(-0.95)); c.closePath();
    c.fillStyle = 'rgba(190,220,255,.2)'; c.fill(); c.strokeStyle = K.EDGE; c.lineWidth = 2; c.stroke();
    c.beginPath(); c.ellipse(X(gx), Y(0.9), (L + R) / 2 * E.k, 0.08 * E.k, 0, 0, K.TAU); c.strokeStyle = 'rgba(223,230,242,.8)'; c.lineWidth = 1.4; c.stroke();
    K.line(c, [[X(gx - 0.3 - w * 0.5), Y(0.55)], [X(gx - 0.36 - w * 0.5), Y(0.1)]], 'rgba(255,255,255,.55)', 2);
  }
  function stem(c, E, gx) { const K = E.K, { X, Y, k } = E; K.line(c, [[X(gx), Y(-0.95)], [X(gx), Y(BY + 0.06)]], K.EDGE, Math.max(3, 0.07 * k)); c.beginPath(); c.ellipse(X(gx), Y(BY + 0.05), 0.38 * k, 0.07 * k, 0, 0, K.TAU); c.fillStyle = 'rgba(190,220,255,.35)'; c.fill(); c.strokeStyle = K.EDGE; c.lineWidth = 1.6; c.stroke(); }
  /* a bookshelf speaker seen from the front: a cabinet with a dark side band and a light top strip, feet, a woofer (steel rim, rubber surround,
     cone with a ring and a dust cap) and a dome tweeter, drawn in the demos' flat two-tone style */
  const cabinet = (c, x, t, b, w, k, Y) => { const AR = window.PotdArt, l = x - w / 2, h = b - t - 3;
    for (const q of [0.2, 0.8]) AR.rbox(c, l + w * q - 4, b - 4, 8, 4, 1, '#1b2436');
    AR.rbox(c, l, t, w, h, 4, '#34405a'); c.save(); AR.rbox(c, l, t, w, h, 4); c.clip(); c.fillStyle = '#28324a'; c.fillRect(l + w * 0.82, t, w, h); c.fillStyle = '#4e5d7c'; c.fillRect(l + 3, t + 2, w - 6, 2.2); c.restore(); AR.rbox(c, l, t, w, h, 4, null, '#dfe6f2', 1.6);
    const wy = Y(-0.85), ty = Y(0.0), R = 0.32 * k, r2 = 0.14 * k;
    AR.disc(c, x, wy, R + 1.5, '#aebacb', AR.INK, 1.2); AR.disc(c, x, wy, R - 1, '#0b1220'); AR.disc(c, x, wy, R * 0.8, '#3a4660', '#56637e', 1.2); AR.disc(c, x, wy, R * 0.55, null, '#2c3650', 1.2); AR.disc(c, x, wy, R * 0.28, '#56637e', AR.INK, 1); AR.disc(c, x - R * 0.1, wy - R * 0.1, R * 0.08, 'rgba(255,255,255,.35)');
    AR.disc(c, x, ty, r2 + 1.5, '#aebacb', AR.INK, 1.2); AR.disc(c, x, ty, r2 - 0.5, '#1b2436'); AR.disc(c, x, ty, r2 * 0.55, '#8b9ab3', AR.INK, 1); AR.disc(c, x - r2 * 0.15, ty - r2 * 0.15, r2 * 0.18, 'rgba(255,255,255,.5)'); };
  Potd.add({
    id: 'sph3u-10-wine-glass', course: 'SPH3U', ch: 10, diff: 2, title: 'What shatters a wine glass',
    q: 'Which sound shatters its glass?', lede: 'Both glasses ring at 880 Hz when tapped. The left speaker plays a loud noise, the right one a softer 880 Hz note.',
    picks: [{ a: 'N', label: 'Loud noise', dot: '#ffd60a' }, { a: 'M', label: 'Matching note', dot: '#22b8f0' }, { a: 'X', label: 'Neither' }], right: 'M',
    ok: 'Right! The matching note shatters it.', no: 'Not quite. The matching note shatters it.',
    mis: 'Resonance, not loudness, shatters the glass.', why: 'Each push of the matching note lands in step with the glass’s own wobble, so the wobble builds until the glass breaks.',
    aria: 'On a lab bench, two speakers face two wine glasses. The left speaker plays a loud random noise and the right speaker plays a softer 880 Hz note. A meter beside each glass shows how much its rim wobbles.',
    view: { x: [0, 10], y: [-3.2, 3.2], nar: { x: [0.25, 9.95], y: [-3.2, 3.2] } }, T, rate: 0.6, note: 'Wobble exaggerated',
    still(c, E) {
      const K = E.K, { X, Y, k } = E, bt = Y(BY); K.lab(c, E); K.bench(c, E, bt);
      for (const j of [0, 1]) { const x = X(SX[j]), w = 0.9 * k; cabinet(c, x, Y(0.35), bt, w, k, Y);
        K.txt(c, E, j ? '880 Hz note' : 'Loud noise', x - w / 2, Y(1.75), { c: COL[j] }); stem(c, E, GX[j]); }
    },
    frame(c, E, S) {
      const K = E.K, { X, Y, k, nar } = E, t = S.t, going = S.st !== 'ask', now = S.now;
      for (const j of [0, 1]) {
        /* sound: noise as uneven, jumbled rings; the note as evenly spaced rings */
        const sx = X(SX[j] + 0.45), gx = GX[j], span = (gx - 0.65 - SX[j] - 0.5) * k;
        c.save(); c.beginPath(); c.rect(sx, Y(1.6), span, Y(BY) - Y(1.6)); c.clip();
        if (j) for (let i = 0; i < 4; i++) { const p = (now * 0.6 + i / 4) % 1; c.globalAlpha = 0.75 * (1 - p * 0.7); c.strokeStyle = COL[1]; c.lineWidth = 2; c.beginPath(); c.arc(sx - 0.3 * k, Y(-0.4), 0.3 * k + p * span, -0.7, 0.7); c.stroke(); }
        else { const f = Math.floor(now * 7); for (let i = 0; i < 6; i++) { const p = (K.sd(f * 13 + i) + now * 0.9) % 1; c.globalAlpha = 0.45 + 0.45 * K.sd(f * 7 + i + 3); c.strokeStyle = COL[0]; c.lineWidth = 1.5 + 2.5 * K.sd(f * 5 + i); c.beginPath(); c.arc(sx - 0.3 * k, Y(-0.4), 0.3 * k + p * span, -0.75 + 0.3 * K.sd(i + f), 0.75 - 0.3 * K.sd(i + 2 * f)); c.stroke(); } }
        c.restore(); c.globalAlpha = 1;
        /* the glass: wobbling, or in pieces once it has broken */
        const a = going ? amp(j, t) : 0, broke = j && going && t >= TB;
        if (!broke) bowl(c, E, gx, a, now * FW * 2 * Math.PI * 0.6 + j);
        else { const e = t - TB; for (const [u, v, s] of SH) { const y0 = v, yy = Math.max(BY + 0.08, y0 - 0.5 * GV * e * e), xx = gx + u + s * 0.35 * Math.min(e, Math.sqrt(2 * (y0 - BY - 0.08) / GV)), r = 0.13 * k, an = s * e * 6; K.poly(c, [0, 2.1, 4.2].map(q => [X(xx) + r * Math.cos(q + an), Y(yy) - r * 0.8 * Math.sin(q + an)]), 'rgba(190,220,255,.35)', K.EDGE, 1.4); } }
        /* the wobble meter, with the breaking point marked */
        const mx = X(gx + 0.95), m0 = Y(-1.55), m1 = Y(0.75), mw = nar ? 8 : 10, fill = Math.min(1, (going ? amp(j, t) : 0) / AB);
        K.box(c, mx - mw / 2, m1, mw, m0 - m1, '#16213a', 'rgba(223,230,242,.7)', 1.4); if (fill > 0) K.box(c, mx - mw / 2, m0 - (m0 - m1) * fill, mw, (m0 - m1) * fill, COL[j], null);
        K.line(c, [[mx - mw / 2 - 4, m1], [mx + mw / 2 + 4, m1]], '#ff9f43', 2.6);
        K.txt(c, E, 'Wobble', mx, m1 - (nar ? 21 : 25), { a: 'center', s: nar ? 12 : 13 });
      }
    },
    hit(x, y, E) { if (y < E.Y(1.6) || y > E.Y(BY)) return null; return x < E.X(4.4) ? 'N' : x > E.X(5.3) ? 'M' : null; },
  });
}
