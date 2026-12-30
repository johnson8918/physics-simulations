/* sph4u-03-loop-top (puzzle of the day) */
/* SPH4U Ch 3: a coaster car goes round a vertical loop of radius 2.5 m, passing the top at 7.0 m/s. No friction.
   At the top: a_c = v^2 / r = 49 / 2.5 = 19.6 m/s^2 down. F_net = m a_c, so F_N + mg = m(19.6), F_N = m(19.6 − 9.81) = m(9.8): the track pushes down, about as hard as gravity.
   Round the loop, speed from energy: v^2 = 7.0^2 + 2(9.81)(drop below the top), up to 12.1 m/s at the bottom. The track's push always points to the centre. */
{
  const K = Potd.kit, G = 9.81, R = 2.5, VT = 7.0, CY = R + 0.5;
  const vAt = f => Math.sqrt(VT * VT + 2 * G * R * (1 + Math.cos(f)));
  /* one turn from the top (f = π) back to the top (f = 3π), counterclockwise; f is measured from the bottom */
  const RUN = (() => { const out = [Math.PI]; let f = Math.PI; const dt = 0.0005; for (let n = 1; f < 3 * Math.PI; n++) { f += vAt(f) / R * dt; if (n % 10 === 0) out.push(Math.min(f, 3 * Math.PI)); } out.push(3 * Math.PI); return out; })();
  const T = (RUN.length - 1) * 0.005, fAt = t => RUN[Math.max(0, Math.min(RUN.length - 1, Math.round(t / 0.005)))];
  /* the carts demo's coaster car (PotdArt.coaster) on the inside of the loop, its two bogies on the rail at angles g -/+ d (f measured from the bottom);
     the bogies' upstop wheels grip the rail from the other side */
  function cart(c, E, g, al = 1) { const sc = E.nar ? 0.7 : 0.9, wb = 15 * sc, d = wb / (R * E.k - 3.5), pt = q => { const { p, u } = at(E, q); return [p[0] + u[0] * 3.5, p[1] + u[1] * 3.5, -q]; };
    c.save(); c.globalAlpha *= al; window.PotdArt.coaster(c, pt(g - d), pt(g + d), sc, { col: '#ffd60a', grip: true, rail: 7 }); c.restore(); }
  const rail = (c, pts) => { K.line(c, pts, K.INK, 7); K.line(c, pts, '#b8c6dc', 3.6); };
  /* the rail point at angle f, and the unit vector (in pixels) toward the centre */
  const at = (E, f) => { const p = E.P([R * Math.sin(f), CY - R * Math.cos(f)]); return { p, u: [-Math.sin(f), -Math.cos(f)] }; };
  Potd.add({
    id: 'sph4u-03-loop-top', course: 'SPH4U', ch: 3, diff: 4, title: 'A coaster at the top of a loop',
    q: 'At the top, which way does the track push on the car?', lede: 'A coaster car goes round a vertical loop and passes the top upside down at 7.0 m/s.',
    picks: [{ a: 'N', label: 'No push' }, { a: 'U', label: 'Up' }, { a: 'D', label: 'Down' }], right: 'D',
    ok: 'Right! It pushes down, toward the centre.', no: 'Not quite. It pushes down, toward the centre.',
    mis: 'Upside down, the track pushes down on the car.', why: 'To move in a circle the net force must point to the centre, so at the top the track pushes down along with gravity.',
    aria: 'At night by the Rideau River, a coaster track makes a vertical loop on posts. A coaster car is upside down at the top of the loop, on the inside of the track, with a green arrow showing it moving left.',
    view: { x: [-5.4, 5.4], y: [-0.55, 6.6], nar: { x: [-3.9, 3.9], y: [-0.6, 6.5] } }, T, rate: 0.4, hold: 1.6, note: 'No friction',
    still(c, E) {
      const { W, nar, k, X, Y } = E, gy = Y(0);
      K.night(c, E, { fb: Y(1.4), river: gy, moon: [W * (nar ? 0.88 : 0.8), nar ? 54 : 60], clouds: [[0.2, nar ? 30 : 34, nar ? 0.38 : 0.55, 1, 1], [0.84, Y(3.6), nar ? 0.3 : 0.45, 2, 0]] });
      K.lawn(c, E, gy); K.bush(c, X(nar ? 3.3 : 4.6), gy + 1, k / 34); K.oak(c, X(nar ? -3.5 : -4.6), gy + 1, k * 1.9 / 38);
      /* posts, the track in and out, and the loop */
      const post = (x, y, w = 0.16) => { const l = X(x) - w * k / 2, pw = w * k; K.box(c, l, Y(y), pw, gy - Y(y) - 2, '#3a4b68', K.INK, 1); c.fillStyle = '#5d7196'; c.fillRect(l + 1, Y(y) + 1, Math.max(1.4, pw * 0.28), gy - Y(y) - 4); window.PotdArt.rbox(c, l - 3, gy - 6, pw + 6, 5, 1.5, '#56627a', '#aebacb', 1); };
      for (const x of [-4.2, -2.2, 2.2, 4.2]) post(x, 0.5); post(-0.18, CY, 0.2); post(0.18, CY, 0.2);
      for (const s of [-1, 1]) { const q = [[X(0), Y(CY)], [X(s * R * Math.sin(1.1)), Y(CY - R * Math.cos(1.1))]]; K.line(c, q, K.INK, 6); K.line(c, q, '#4b5f80', 4); }
      K.disc(c, X(0), Y(CY), nar ? 5 : 6, '#4b5f80', K.EDGE, 1.4);
      rail(c, [[X(-6), Y(0.5)], [X(6), Y(0.5)]]);
      const pts = []; for (let i = 0; i <= 72; i++) { const f = i * K.TAU / 72; pts.push(E.P([R * Math.sin(f), CY - R * Math.cos(f)])); } rail(c, pts);
    },
    frame(c, E, S) {
      const { X, Y, k, nar, W } = E, go = S.st !== 'ask', t = S.t, f = go ? fAt(t) : Math.PI, lift = 3, w = nar ? 2.5 : 3, L = nar ? 26 : 32, off = nar ? 29 : 36;
      const put = (g, al) => cart(c, E, g, al);
      /* faint cars and the track's push every 0.2 s (none near the top, where the car ends): the push always points to the centre */
      if (go) for (let s = 0.2; s < t - 0.05; s += 0.2) { const g = fAt(s); if (Math.abs(g - Math.PI) < 0.75 || Math.abs(g - 3 * Math.PI) < 1.05) continue; put(g, 0.25); const { p, u } = at(E, g); c.globalAlpha = 0.4; K.arrow(c, p[0] + u[0] * off, p[1] + u[1] * off, p[0] + u[0] * (off + L), p[1] + u[1] * (off + L), '#ff9f43', w); c.globalAlpha = 1; }
      put(f, 1);
      const { p, u } = at(E, f), end = S.after >= 0;
      if (!go) { const y = p[1] + off * 0.5; K.arrow(c, p[0] - (nar ? 26 : 32), y, p[0] - (nar ? 26 : 32) - VT * k * 0.16, y, '#3ddc84', w); }
      else if (!end) K.arrow(c, p[0] + u[0] * off, p[1] + u[1] * off, p[0] + u[0] * (off + L), p[1] + u[1] * (off + L), '#ff9f43', w);
      if (end) {
        /* at the top: the track's push and gravity, both down and about equal */
        c.globalAlpha = K.clamp(S.after * 2, 0, 1); const gx = nar ? 8 : 10, y0 = p[1] + off;
        K.arrow(c, p[0] - gx, y0, p[0] - gx, y0 + L * 1.3, '#ff9f43', w); K.arrow(c, p[0] + gx, y0, p[0] + gx, y0 + L * 1.3, '#ff9f43', w);
        K.txt(c, E, 'track', p[0] - gx - 7, y0 + L * 1.3 - 6, { a: 'right' }); K.txt(c, E, 'gravity', p[0] + gx + 7, y0 + L * 1.3 - 6);
        c.globalAlpha = 1;
      }
      K.txt(c, E, 'v = ' + vAt(f).toFixed(1) + ' m/s', W - 12, 10, { a: 'right', b: 'top' });
    },
  });
}
