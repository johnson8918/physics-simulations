/* sph3u-02-dart-can (puzzle of the day) */
/* SPH3U Ch 2: a dart is aimed straight at a can hanging from an electromagnet. The magnet lets go the moment the dart is fired.
   Numbers: g = 9.81 m/s^2, no air resistance. Dart from (0, 2.0 m) at 15 m/s aimed at the can at (12 m, 6.2 m): 19.3 degrees,
   vx = 14.16 m/s, vy = 4.96 m/s. It reaches x = 12 m after 12 / 14.16 = 0.848 s. In that time both have fallen 0.5 x 9.81 x 0.848^2 = 3.52 m
   below where they would be with no gravity, so they meet at 2.68 m. After the hit (dart 20 g, can 300 g, stuck together):
   0.88 m/s forward and 8.01 m/s down, about 0.25 s more to the lawn. (The launch point is 2.0 m up so the launcher sits on its stand with
   the dart's tip poking out of the muzzle.) */
{
  const G = 9.81, V = 15, C0 = [12, 6.2], P0 = [0, 2.0], TH = Math.atan2(C0[1] - P0[1], C0[0] - P0[0]), VX = V * Math.cos(TH), VY = V * Math.sin(TH);
  const GH = [0.4, 0.65, 0.85], TH_ = (C0[0] - P0[0]) / VX, VX2 = 0.88, VY2 = -8.01, TF = 0.25, T = TH_ + TF;
  const dart = q => { q = Math.min(q, TH_); return [P0[0] + VX * q, P0[1] + VY * q - G * q * q / 2]; };
  const can = (q, hc) => { if (q <= TH_) return [C0[0], C0[1] - G * q * q / 2]; const s = q - TH_, y0 = C0[1] - G * TH_ * TH_ / 2; return [C0[0] + VX2 * s, Math.max(hc, y0 + VY2 * s - G * s * s / 2)]; };
  Potd.add({
    id: 'sph3u-02-dart-can', course: 'SPH3U', ch: 2, diff: 4, title: 'The dart and the falling can',
    q: 'Where does the dart go?', lede: 'The dart is aimed straight at the can, and the magnet drops the can the moment the dart is fired.',
    picks: [{ a: 'H', label: 'Hits the can' }, { a: 'O', label: 'Goes over' }, { a: 'U', label: 'Goes under' }], right: 'H',
    ok: 'Right! The dart hits the can.', no: 'Not quite. The dart hits the can.',
    mis: 'The dart falls too, just as fast as the can.', why: 'Gravity pulls both down by the same amount every moment, so the dart stays lined up with the can all the way.',
    aria: 'At night on a lawn by the Rideau River, a dart launcher on the left points up at a can that hangs from a magnet on a stand at the right. A dashed line shows the aim, straight at the can.',
    view: { x: [-3.2, 15], y: [-1, 8.2], nar: { x: [-3.9, 14.6], y: [-1.6, 9] } }, T, rate: 0.3, hold: 1.4,
    setup(E) { E.m = E.nar ? 0.95 : 1.2; E.cw = E.nar ? 16 : 21; E.ch = E.nar ? 23 : 30; E.ld = E.nar ? 40 : 48; E.hc = E.ch / 2 / E.k; E.lb = E.nar ? 32 : 40; },
    still(c, E) {
      const K = E.K, { W, nar, k, X, Y } = E, gy = Y(0);
      K.night(c, E, { fb: Y(2.1), river: gy, moon: [W * (nar ? 0.5 : 0.48), nar ? 40 : 48], clouds: [[0.2, nar ? 36 : 36, nar ? 0.4 : 0.6, 1, 1], [0.08, nar ? 118 : 150, nar ? 0.3 : 0.46, 2, 0]] });
      K.lawn(c, E, gy); K.pine(c, X(15.2), gy + 1, Math.max(k * 3.2, nar ? 56 : 0) / 44); K.bush(c, X(6.4), gy + 1, nar ? 0.8 : 1.1); K.bush(c, X(2.6), gy + 1, nar ? 0.7 : 1);
    },
    frame(c, E, S) {
      const K = E.K, { X, Y, m, cw, ch, ld, hc, lb, nar, W, k } = E, going = S.st !== 'ask', t = going ? Math.min(S.t, T) : 0, gy = Y(0), hit = t >= TH_;
      const A = PotdArt, ED = A.EDGE;
      /* the magnet's stand at the right: a steel base, post and arm (two-tone, light edge), an electromagnet with a copper coil and its lead */
      const mb = Y(C0[1]) - ch / 2, mt = mb - 11 * m, px = X(13.7), th = 7 * m, cx0 = X(C0[0]);
      A.rbox(c, px - 14 * m, gy - 6 * m, 28 * m, 6 * m, 2, '#3a4b68', ED, 1.3); c.fillStyle = '#4b5f80'; c.fillRect(px - 13 * m, gy - 5.2 * m, 26 * m, 1.6 * m);
      A.rbox(c, px - 3.5 * m, mt - th - 6 * m, 7 * m, gy - 6 * m - mt + th + 6 * m, 1.5, '#5d6f92', ED, 1.2); c.fillStyle = '#8193b3'; c.fillRect(px - 2.4 * m, mt - th - 4 * m, 1.6 * m, gy - mt + th - 4 * m);
      A.rbox(c, cx0 - 5 * m, mt - th, px - cx0 + 9 * m, th, 1.5, '#4b5f80', ED, 1.2); c.fillStyle = '#6d82a6'; c.fillRect(cx0 - 4 * m, mt - th + 1.2, px - cx0 + 7 * m, 1.4 * m);
      A.rbox(c, px - 6 * m, mt - th - 2 * m, 12 * m, th + 4 * m, 2, '#3a475d', ED, 1.1); A.disc(c, px + 3.6 * m, mt - th / 2, 1.8 * m, '#aebacb', null);
      c.strokeStyle = '#e5484d'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(cx0 + cw / 2 + 2, mt + 3 * m); c.quadraticCurveTo(cx0 + cw / 2 + 12 * m, mt + 10 * m, px - 3.5 * m, mt + 18 * m); c.stroke();
      const ew = cw + 8, el = cx0 - ew / 2; A.rbox(c, el, mt, ew, 11 * m, 2, '#3a475d', ED, 1.2); c.fillStyle = '#c8823f'; c.fillRect(el + 2, mt + 2.4 * m, ew - 4, 5.6 * m); c.strokeStyle = '#8a5424'; c.lineWidth = 1; c.beginPath(); for (let q = el + 4; q < el + ew - 3; q += 2.6) { c.moveTo(q, mt + 2.4 * m); c.lineTo(q, mt + 8 * m); } c.stroke(); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(el + 2, mt + 2.4 * m, ew - 4, 1); c.fillStyle = '#aebacb'; c.fillRect(el + 3, mt + 9 * m, ew - 6, 1.6 * m);
      /* the aim, straight from the dart's tip at the can */
      K.line(c, [[X(P0[0]), Y(P0[1])], [X(C0[0]) - cw / 2 - 2, Y(C0[1])]], `rgba(255,255,255,${going ? 0.32 : 0.6})`, 1.6, [7, 6]);
      /* a dart (PotdArt.dart) with its tip at (x, y), pointing at angle a above the level; a soda can (PotdArt.can) with its middle at (x, y) */
      /* the launcher's size; its muzzle is a little behind the dart's starting tip, and nothing of a dart is drawn behind the muzzle (still in the barrel) */
      const gl = nar ? 36 : 46, back = gl + ld * 0.45, mx = X(P0[0]) - Math.cos(TH) * ld * 0.45, my = Y(P0[1]) + Math.sin(TH) * ld * 0.45;
      const drawDart = (x, y, a, al = 1) => { c.save(); const ux = Math.cos(TH), uy = -Math.sin(TH), D = 2000; c.beginPath(); c.moveTo(mx - uy * D, my + ux * D); c.lineTo(mx + uy * D, my - ux * D); c.lineTo(mx + uy * D + ux * D, my - ux * D + uy * D); c.lineTo(mx - uy * D + ux * D, my + ux * D + uy * D); c.closePath(); c.clip(); PotdArt.dart(c, x - Math.cos(a) * ld / 2, y + Math.sin(a) * ld / 2, ld, -a, { a: al }); c.restore(); };
      const drawCan = (x, y, al = 1) => PotdArt.can(c, x, y + ch / 2, cw, ch, { kind: 'soda', a: al });
      const dAng = q => Math.atan2(VY - G * Math.min(q, TH_), VX);
      if (going) {
        /* faint pairs at three times, each pair joined by a dashed line that stays parallel to the aim */
        for (const f of GH) { const q = TH_ * f; if (q > t + 1e-9) break; const [a, b] = dart(q), [p, s] = can(q, hc); K.line(c, [[X(a), Y(b)], [X(p) - cw / 2 - 2, Y(s)]], 'rgba(255,255,255,.5)', 1.4, [5, 5]); }
        for (const f of GH) { const q = TH_ * f; if (q > t + 1e-9) break; const [a, b] = dart(q), [p, s] = can(q, hc); drawDart(X(a), Y(b), dAng(q), 0.35); drawCan(X(p), Y(s), 0.35); }
        if (!hit) { const [a, b] = dart(t), [p, s] = can(t, hc); K.line(c, [[X(a), Y(b)], [X(p) - cw / 2 - 2, Y(s)]], '#fff', 1.8, [7, 5]); }
      }
      /* the can, and the dart: flying, or stuck in the can after the hit */
      const [p, s] = can(t, hc);
      if (hit) { const a = dAng(TH_); drawDart(X(p) + cw * 0.15, Y(s) - 1, a); drawCan(X(p), Y(s)); const e = (t - TH_) / 0.12; if (e < 1) { c.globalAlpha = 1 - e; c.strokeStyle = '#ffe9a8'; c.lineWidth = 2; c.beginPath(); c.arc(X(p), Y(s), ch * (0.7 + e), 0, K.TAU); c.stroke(); c.globalAlpha = 1; } }
      else { drawCan(X(p), Y(s)); const [a, b] = dart(t); drawDart(X(a), Y(b), dAng(t)); }
      /* the launcher: a base on the lawn, a post and a barrel along the aim (drawn over the dart while it is still inside) */
      PotdArt.dartGun(c, X(P0[0]) - Math.cos(TH) * back, Y(P0[1]) + Math.sin(TH) * back, gl, -TH, { floor: gy });
      K.txt(c, E, 't = ' + t.toFixed(2) + ' s', W - 12, 10, { a: 'right', b: 'top' });
    },
  });
}
