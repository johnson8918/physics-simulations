/* sph3u-10-mach-cone (puzzle of the day) */
/* SPH3U Ch 10: jets at Mach 1.5 and Mach 3. The faster jet's Mach cone is narrower.
   Numbers: sound moves 1.0 picture unit per second, so the jets move 1.5 and 3.0 units/s. Each wavefront is a circle centred where the jet was
   when it was sent, radius 1.0 (t - t_sent). The fronts pile up along a cone with sin θ = 1/M: θ = 41.8° (shown 42°) at Mach 1.5 and
   19.5° (shown 19°) at Mach 3. Fronts are sent every 0.30 s (Mach 1.5) and 0.15 s (Mach 3), 0.45 units of flight apart in both. Both show the last 2.4 s of fronts, so the two cones are drawn over the same time. */
{
  const XJ = 8.6, LY = [4.85, 1.85], HB = 1.42, M = [1.5, 3], DT = [0.3, 0.15], T = 2.4, COL = ['#ffd60a', '#22b8f0'], TH = M.map(m => Math.asin(1 / m));
  const xj = (j, t) => j ? XJ - M[1] * (T - t) : XJ;
  /* the art library's airliner (things.js), its nose at the tip of the cone (x, y), where the sound is made; its tail fin and cheat line are repainted in the jet's own colour */
  function jet(c, E, x, y, col) {
    const AR = window.PotdArt, L = (E.nar ? 1.38 : 1.25) * E.k, sc = L / 66, nx = E.X(x) + 1, py = E.Y(y), P = q => q.map(([a, b]) => [nx + a * sc, py + b * sc]);
    AR.jet(c, nx - L / 2, py, L);
    AR.poly(c, P([[-44, -3], [-58, -19], [-64, -19], [-60, -2]]), col, '#f1f5fb', 1.3); AR.seg(c, P([[-58, -1.4], [-13, -1.4]]), col, 2.2 * sc, 'butt');
  }
  function cone(c, E, j, x, y) {
    const K = E.K, { X, Y, k, nar } = E, th = TH[j], L = 12;
    for (const s of [1, -1]) K.line(c, [[X(x), Y(y)], [X(x - L * Math.cos(th)), Y(y + s * L * Math.sin(th))]], COL[j], 2, [7, 5]);
    K.line(c, [[X(x - (E.nar ? 1.45 : 1.32)), Y(y)], [X(x - 2.9), Y(y)]], 'rgba(255,255,255,.5)', 1.4, [4, 4]);
    c.beginPath(); c.arc(X(x), Y(y), 1.6 * k, Math.PI, Math.PI + th); c.strokeStyle = '#fff'; c.lineWidth = 1.6; c.stroke();
    const a = j ? th + 0.24 : th / 2, r = j ? 2.4 : 2.05; K.txt(c, E, (j ? '19' : '42') + '°', X(x - r * Math.cos(a)), Y(y + r * Math.sin(a)), { a: 'center', c: COL[j] });
  }
  Potd.add({
    id: 'sph3u-10-mach-cone', course: 'SPH3U', ch: 10, diff: 4, title: 'A faster jet’s Mach cone',
    q: 'What does the faster jet’s Mach cone look like?', lede: 'The top jet flies at Mach 1.5. The bottom jet flies at Mach 3, twice as fast.',
    picks: [{ a: 'N', label: 'Narrower' }, { a: 'S', label: 'The same' }, { a: 'W', label: 'Wider' }], right: 'N',
    ok: 'Right! Its cone is narrower.', no: 'Not quite. Its cone is narrower.',
    mis: 'A faster jet leaves its sound farther behind.', why: 'The jet outruns its own wavefronts by more, so they pile up along a narrower cone. With sin θ = 1/M, that is 42° and 19°.',
    aria: 'Two jets fly to the right in the night sky over the Ottawa River. The top jet, at Mach 1.5, trails a cone of overlapping sound wavefronts with a 42 degree half angle. The bottom jet, at Mach 3, has just started.',
    view: { x: [0, 10], y: [0, 6.6] }, T, rate: 0.5, note: '',
    still(c, E) { const K = E.K, { X, Y, nar } = E; K.night(c, E, { fb: Y(0.55), moon: false, clouds: [] }); },
    frame(c, E, S) {
      const K = E.K, { X, Y, k, nar } = E, t = S.t, going = S.st !== 'ask';
      for (const j of [0, 1]) {
        const y = LY[j], x = j ? xj(1, going ? t : 0) : XJ, now = j ? (going ? t : 0) : T;
        c.save(); c.beginPath(); c.rect(0, Y(y + HB), E.W, 2 * HB * k); c.clip(); c.strokeStyle = 'rgba(214,236,255,.5)'; c.lineWidth = 1.4;
        for (let ts = now - DT[j]; ts >= -1e-9; ts -= DT[j]) { const r = (now - ts) * k, cx = j ? X(xj(1, ts)) : X(XJ - M[0] * (T - ts)); c.beginPath(); c.arc(cx, Y(y), r, 0, K.TAU); c.stroke(); }
        c.restore(); jet(c, E, x, y, COL[j]);
        if (j === 0 || S.st === 'done') { c.save(); c.beginPath(); c.rect(0, Y(y + HB), E.W, 2 * HB * k); c.clip(); cone(c, E, j, x, y); c.restore(); }
        K.txt(c, E, j ? 'Mach 3' : 'Mach 1.5', X(9.85), Y(y - 1.0), { a: 'right', c: COL[j] });
        if (j && !going) K.arrow(c, X(x + 0.3), Y(y), X(x + 0.3) + Math.max(34, k * 0.9), Y(y));
      }
    },
  });
}
