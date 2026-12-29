/* sph4u-09-into-glass (puzzle of the day) */
/* SPH4U Ch 9: a laser beam goes from air into a glass block at 50° to the normal. It bends toward the normal.
   Numbers: n(air) = 1.00, n(glass) = 1.50. Snell's law: sin θ2 = sin 50° / 1.50 = 0.511, so θ2 = 30.7° (shown 31°).
   Wrong paths drawn at 50° (no bend) and 70° (away from the normal). Picture speeds: 2.4 units/s in air and 2.4 / 1.50 = 1.6 units/s in glass;
   wavefront ticks are one wavelength apart, 0.36 units in air and 0.36 / 1.50 = 0.24 units in glass (same frequency, so the same ticks per second). */
{
  const D = Math.PI / 180, N = 1.5, A1 = 50 * D, A2 = Math.asin(Math.sin(A1) / N), HX = 5, HY = 3, LI = 3.0, LR = 3.2, V = 2.4, LAM = 0.36, F = V / LAM;
  const ANG = { 1: A2, 2: A1, 3: 70 * D }, T = LR / (V / N);
  const L0 = [HX - LI * Math.sin(A1), HY + LI * Math.cos(A1)];
  const pt = (a, s) => [HX + s * Math.sin(a), HY - s * Math.cos(a)];
  const path = (E, id, n = 30) => Array.from({ length: n + 1 }, (_, i) => E.P(pt(ANG[id], LR * i / n)));
  const ends = E => ({ 1: E.P(pt(ANG[1], LR + 0.55)), 2: E.P(pt(ANG[2], LR + 0.55)), 3: E.P(pt(ANG[3], LR + 0.55)) });
  /* the laser: a box pointing along canvas angle ang, its opening at (x, y) */
  const laser = (c, E, x, y, ang) => window.PotdArt.laser(c, x, y, E.nar ? 42 : 52, ang, { col: '#ffd60a' }); /* PotdArt's laser box, its aperture at (x, y) */
  /* a beam from p to q with wavefront ticks wherever the wave's phase is a whole number; ph(s) gives the phase at distance s along it */
  const beam = (c, E, p, q, ph, tau) => { const K = E.K, L = Math.hypot(q[0] - p[0], q[1] - p[1]); if (L < 1) return; K.line(c, [p, q], K.INK, 5.4); K.line(c, [p, q], '#ffd60a', 3);
    const ux = (q[0] - p[0]) / L, uy = (q[1] - p[1]) / L, h = E.nar ? 5 : 6.5; c.strokeStyle = '#fff6c2'; c.lineWidth = 1.6; c.beginPath();
    const n = Math.ceil(L / 2); for (let i = 1; i < n; i++) { if (i / n * L < 9) continue; const s0 = (i - 1) / n, s1 = i / n, a = ph(s0 * L) - F * tau, b = ph(s1 * L) - F * tau; if (Math.floor(a) !== Math.floor(b)) { const x = p[0] + ux * s1 * L, y = p[1] + uy * s1 * L; c.moveTo(x - uy * h, y + ux * h); c.lineTo(x + uy * h, y - ux * h); } } c.stroke(); };
  Potd.add({
    id: 'sph4u-09-into-glass', course: 'SPH4U', ch: 9, diff: 1, title: 'Light enters glass',
    q: 'Which way does the light bend in the glass?', lede: 'A laser beam in air hits the top of a glass block at an angle.',
    picks: [{ a: '1', label: 'Path 1', n: '1' }, { a: '2', label: 'Path 2', n: '2' }, { a: '3', label: 'Path 3', n: '3' }], right: '1',
    ok: 'Right! It bends toward the normal.', no: 'Not quite. It bends toward the normal.',
    mis: 'Light slows in glass, so it bends toward the normal.', why: 'The slower side of each wavefront lags behind and turns the beam. Snell’s law gives 31° here, down from 50°.',
    aria: 'A laser in air shines down at an angle onto the flat top of a glass block. A dashed normal line stands up from where the beam hits. Three dashed paths go on into the glass: 1 bends toward the normal, 2 goes straight on, 3 bends away from the normal.',
    view: { x: [0.5, 10], y: [-0.6, 6] }, T, rate: 0.5, note: '',
    still(c, E) {
      const K = E.K, { W, H, X, Y } = E, top = Y(HY);
      K.lab(c, E);
      c.fillStyle = 'rgba(150,205,255,.15)'; c.fillRect(X(0.9), top, X(9.6) - X(0.9), H - top + 2); K.line(c, [[X(0.9), H + 2], [X(0.9), top], [X(9.6), top], [X(9.6), H + 2]], '#cfe6ff', 2);
      c.strokeStyle = 'rgba(207,230,255,.35)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(X(1.05), top + 4); c.lineTo(X(9.45), top + 4); c.stroke();
      /* glass shine like the demos' beakers: two faint diagonal streaks in the empty lower-left corner, and a pale inner edge */
      c.save(); c.beginPath(); c.rect(X(0.9), top, X(9.6) - X(0.9), H - top); c.clip(); c.strokeStyle = 'rgba(255,255,255,.10)'; c.lineCap = 'butt';
      for (const [q, w] of [[0, 9], [16, 4]]) { c.lineWidth = w; c.beginPath(); c.moveTo(X(1.3) + q, H + 4); c.lineTo(X(2.4) + q, H - (H - top) * 0.55); c.stroke(); } c.restore();
      K.line(c, [[X(0.9) + 3, H + 2], [X(0.9) + 3, top + 3]], 'rgba(207,230,255,.25)', 1.2);
      K.txt(c, E, 'Air', X(1.0), Y(HY + 0.4)); K.txt(c, E, 'Glass', X(1.1), Y(HY - 0.45));
    },
    frame(c, E, S) {
      const K = E.K, { X, Y, k, nar } = E, going = S.st !== 'ask', hp = E.P([HX, HY]), lp = E.P(L0), E2 = ends(E);
      K.line(c, [E.P([HX, 5.0]), E.P([HX, 0.1])], 'rgba(255,255,255,.5)', 1.5, [5, 5]); K.txt(c, E, 'Normal', X(HX), Y(5.25), { a: 'center' });
      for (const id of ['1', '2', '3']) K.dashed(c, path(E, id), S.st === 'done' ? (id === this.right ? 0.7 : 0.22) : 0.62);
      for (const id of ['1', '2', '3']) { c.globalAlpha = S.st === 'done' && id !== this.right && id !== S.pick ? 0.45 : 1; K.badge(c, E, id, ...E2[id], going && id === S.pick); c.globalAlpha = 1; }
      /* the wave keeps going in the air the whole time; once picked it also runs into the glass at two thirds the speed */
      if (S.st === 'ask') this._tau = S.now * 0.5; const tau = (this._tau || 0) + S.t;
      beam(c, E, lp, hp, s => s / (LAM * k), tau);
      const u = going ? (V / N) * S.t : 0;
      if (u > 0) { const q = E.P(pt(A2, u)); beam(c, E, hp, q, s => LI / LAM + s / k * N / LAM, tau); K.disc(c, q[0], q[1], nar ? 3.5 : 4.5, '#fff6c2', K.INK, 1.2); }
      laser(c, E, lp[0], lp[1], Math.atan2(hp[1] - lp[1], hp[0] - lp[0]));
      /* the angles, once it is done */
      if (S.after >= 0) { c.globalAlpha = K.clamp(S.after * 2, 0, 1); c.strokeStyle = '#fff'; c.lineWidth = 1.6;
        const r1 = 0.85 * k, r2 = 1.05 * k; c.beginPath(); c.arc(hp[0], hp[1], r1, -Math.PI / 2 - A1, -Math.PI / 2); c.stroke(); c.beginPath(); c.arc(hp[0], hp[1], r2, Math.PI / 2 - A2, Math.PI / 2); c.stroke();
        const a1 = -Math.PI / 2 - A1 / 2, a2 = Math.PI / 2 - A2 / 2, q1 = r1 + (nar ? 16 : 18), q2 = r2 + (nar ? 15 : 18);
        K.txt(c, E, '50°', hp[0] + q1 * Math.cos(a1), hp[1] + q1 * Math.sin(a1), { a: 'center' }); K.txt(c, E, '31°', hp[0] - 8, hp[1] + r2 * 0.92, { a: 'right' }); c.globalAlpha = 1; }
      K.txt(c, E, 'v = ' + (u > 0 ? '2.00' : '3.00') + ' × 10⁸ m/s', E.W - 12, 10, { a: 'right', b: 'top' });
    },
    hit(x, y, E) { const E2 = ends(E); let best = null, d0 = 18; for (const id of ['1', '2', '3']) { const d = E.K.near(x, y, [...path(E, id).slice(5), E2[id]]); if (d < d0) { d0 = d; best = id; } } return best; },
  });
}
