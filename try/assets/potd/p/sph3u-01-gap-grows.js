/* sph3u-01-gap-grows (puzzle of the day) */
/* SPH3U Ch 1: two balls dropped 1 s apart from a hot-air balloon over the Ottawa River. Does the gap between them grow, shrink or stay the same?
   Numbers: both start at rest 28.0 m above the water, a = 9.81 m/s² down. A goes at t = 0, B at t = 1.00 s.
   Gap = 4.905 (t² − (t − 1)²) = 4.905 (2t − 1) m: 4.9 m at 1 s, 14.7 m at 2 s. The answer stops at 2.28 s, with A 2.4 m above the water
   (about to land) and the gap 17.5 m. The balloon hangs still. Faint copies every 0.5 s. */
{
  const G = 9.81, H = 28, TD = 1, TA = Math.sqrt(2 * (H - 2.4) / G), BX = -6;
  const yA = t => H - G * Math.max(0, t) ** 2 / 2, yB = t => H - G * Math.max(0, t - TD) ** 2 / 2;
  Potd.add({
    id: 'sph3u-01-gap-grows', course: 'SPH3U', ch: 1, diff: 4, title: 'Dropped one second apart',
    q: 'What happens to the gap as the balls fall?', lede: 'From a hot-air balloon over the Ottawa River, ball A is dropped, then ball B is dropped 1 s later.',
    picks: [{ a: 'G', label: 'It grows' }, { a: 'S', label: 'Stays the same' }, { a: 'K', label: 'It shrinks' }], right: 'G',
    ok: 'Right! The gap keeps growing.', no: 'Not quite. The gap keeps growing.',
    mis: 'Dropped 1 s apart does not mean a fixed gap.', why: 'Ball A has always fallen 1 s longer, so it is always 9.81 m/s faster than ball B and keeps pulling away.',
    aria: 'At night, a hot-air balloon hangs still above the Ottawa River. An arm out from its basket holds ball A and ball B side by side. Ball A is let go first, and ball B one second later.',
    view: { x: [-20, 20], y: [-3.6, 56] }, T: TA, rate: 0.5, hold: 1.4,
    setup(E) { const { k, r } = E; E.rm = r / k; E.xA = 1.2; E.xB = E.xA + (2 * r + 12) / k; E.m = E.nar ? 0.95 : 1.2; E.ay = E.Y(H) - r - 7 * E.m - 1; },
    still(c, E) {
      const K = E.K, { W, nar, k, X, Y, m } = E;
      K.night(c, E, { fb: Y(6), moon: [W * (nar ? 0.12 : 0.16), nar ? 92 : 100], clouds: [[0.8, nar ? 108 : 116, nar ? 0.36 : 0.56, 1, 1], [0.2, Y(18), nar ? 0.3 : 0.48, 2, 0]] });
      /* the balloon, drawn in the demos' style: gored envelope (red and cream panels, a darker band on the shaded side, a light strip, a light edge),
         load tape, skirt, burner frame, cables, a wicker basket with a padded rim, and a braced steel arm out to the right holding two release clamps */
      const A = PotdArt, ED = A.EDGE, bt = E.ay - 7 * m, bb = bt + 1.8 * k, bw = 1.5 * k, ny = bt - 2.6 * k, cx = X(BX), R = 7.2 * k, cy = ny - 6.2 * k, nw = 1.25 * k;
      const wd = y => y <= cy ? Math.sqrt(Math.max(0, R * R - (y - cy) ** 2)) : K.mix(R, nw, ((y - cy) / (ny - cy)) ** 1.6), ys = [];
      for (let i = 0; i <= 48; i++) ys.push(cy - R + (ny - cy + R) * i / 48);
      const env = () => { c.beginPath(); ys.forEach((y, i) => i ? c.lineTo(cx - wd(y), y) : c.moveTo(cx - wd(y), y)); for (let i = ys.length - 1; i >= 0; i--) c.lineTo(cx + wd(ys[i]), ys[i]); c.closePath(); };
      const gore = (u0, u1) => { c.beginPath(); ys.forEach((y, i) => i ? c.lineTo(cx + u0 * wd(y), y) : c.moveTo(cx + u0 * wd(y), y)); for (let i = ys.length - 1; i >= 0; i--) c.lineTo(cx + u1 * wd(ys[i]), ys[i]); c.closePath(); };
      const N = 8, U = j => Math.sin(-Math.PI / 2 + j * Math.PI / N), RED = '#d9485f', CR = '#f0e2c2';
      /* the skirt and burner frame behind the envelope's mouth */
      const sk = ny + 1.1 * k; A.poly(c, [[cx - nw, ny - 1], [cx + nw, ny - 1], [cx + nw * 1.18, sk], [cx - nw * 1.18, sk]], '#a8323f', ED, 1.2);
      c.save(); env(); c.clip();
      for (let j = 0; j < N; j++) { gore(U(j), U(j + 1)); c.fillStyle = j % 2 ? CR : RED; c.fill(); }
      c.fillStyle = 'rgba(10,16,29,.22)'; gore(0.45, 1.02); c.fill(); c.fillStyle = 'rgba(10,16,29,.12)'; gore(0.1, 0.45); c.fill();
      c.fillStyle = 'rgba(255,255,255,.28)'; gore(-0.72, -0.6); c.fill();
      c.strokeStyle = 'rgba(90,30,40,.45)'; c.lineWidth = 1; for (let j = 1; j < N; j++) { c.beginPath(); ys.forEach((y, i) => i ? c.lineTo(cx + U(j) * wd(y), y) : c.moveTo(cx + U(j) * wd(y), y)); c.stroke(); }
      const tp = cy + (ny - cy) * 0.28, th = Math.max(3, 0.55 * k); c.fillStyle = '#2f5ea8'; c.fillRect(cx - R - 2, tp, 2 * R + 4, th); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(cx - R - 2, tp, 2 * R + 4, Math.max(1, th * 0.3));
      c.restore();
      env(); c.strokeStyle = ED; c.lineWidth = 1.6; c.stroke(); A.disc(c, cx, cy - R, Math.max(1.6, 0.3 * k), '#3a4b68', ED, 1);
      /* cables, the burner frame, and the basket */
      for (const [u, v] of [[-1.18, -1], [-0.4, -0.45], [0.4, 0.45], [1.18, 1]]) K.line(c, [[cx + u * nw, sk], [cx + v * bw, bt]], '#cfd8e6', 1.1);
      const fy = sk + (bt - sk) * 0.42; A.rbox(c, cx - nw * 0.62, fy - 2.4, nw * 1.24, 4.8, 1.5, '#5d6b82', ED, 1); K.line(c, [[cx - nw * 0.3, fy - 2.4], [cx - nw * 0.3, fy - 5]], '#aebacb', 1.6); K.line(c, [[cx + nw * 0.3, fy - 2.4], [cx + nw * 0.3, fy - 5]], '#aebacb', 1.6);
      c.save(); A.rbox(c, cx - bw, bt, 2 * bw, bb - bt, 2, '#9a6a3c', null); c.clip(); c.fillStyle = '#7a5130'; c.fillRect(cx - bw, bb - (bb - bt) * 0.3, 2 * bw, (bb - bt) * 0.3);
      c.strokeStyle = '#6b4526'; c.lineWidth = 1; c.beginPath(); for (let y = bt + 3, n = 0; y < bb; y += 3, n++) { c.moveTo(cx - bw, y); c.lineTo(cx + bw, y); } c.stroke();
      c.strokeStyle = '#c0915b'; c.lineWidth = 1.2; c.beginPath(); for (let y = bt + 1.5, n = 0; y < bb; y += 3, n++) for (let x = cx - bw + (n % 2 ? 2 : 4); x < cx + bw; x += 4) { c.moveTo(x, y); c.lineTo(x + 1.6, y); } c.stroke(); c.restore();
      A.rbox(c, cx - bw, bt, 2 * bw, bb - bt, 2, null, ED, 1.3); A.rbox(c, cx - bw - 1.5, bt - 3.2, 2 * bw + 3, 4.4, 2, '#5a3a22', ED, 1.1); c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(cx - bw, bt - 2.4, 2 * bw, 1);
      /* the arm: a steel beam with a brace, and two release clamps (coils on a housing) */
      const ay = E.ay, ah = 5 * m, ar = X(E.xB) + 6 * m;
      K.line(c, [[cx + bw, bb - 3], [cx + bw + (ar - cx - bw) * 0.32, ay]], '#5d6b82', 2.4);
      A.rbox(c, cx + bw, ay - ah, ar - cx - bw, ah, 1.5, '#5d6b82', ED, 1.2); c.fillStyle = '#aebacb'; c.fillRect(cx + bw + 1.5, ay - ah + 1.2, ar - cx - bw - 3, Math.max(1, ah * 0.22)); c.fillStyle = '#46546b'; c.fillRect(cx + bw + 1.5, ay - ah * 0.32, ar - cx - bw - 3, ah * 0.22);
      for (const x of [E.xA, E.xB]) { const mw = E.r * 1.3, l = X(x) - mw / 2, h7 = 7 * m; A.rbox(c, l, ay, mw, h7, 1.5, '#3a4b68', ED, 1.1); c.fillStyle = '#b87333'; c.fillRect(l + 2, ay + 1.5, mw - 4, h7 - 3); c.strokeStyle = '#7a4a1e'; c.lineWidth = 1; c.beginPath(); for (let i = 1; i < 6; i++) { const q = l + 2 + (mw - 4) * i / 6; c.moveTo(q, ay + 1.5); c.lineTo(q, ay + h7 - 1.5); } c.stroke(); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(l + 2, ay + 1.5, mw - 4, 1); }
    },
    frame(c, E, S) {
      const K = E.K, { X, Y, r, nar } = E, going = S.st !== 'ask', t = going ? Math.min(S.t, TA) : 0, xa = X(E.xA), xb = X(E.xB);
      if (going) for (let q = 0.5; q < t - 1e-6; q += 0.5) { K.ball(c, E, xa, Y(yA(q)), '#ffd60a', '', 0.28); if (q > TD + 1e-6) K.ball(c, E, xb, Y(yB(q)), '#22b8f0', '', 0.28); }
      const pa = Y(yA(t)), pb = Y(yB(t)), gap = yB(t) - yA(t);
      /* the gap, measured beside ball B */
      if (going && gap > 0.05) {
        const bx = xb + r + 16; K.line(c, [[xa + r + 3, pa], [bx, pa]], 'rgba(255,255,255,.5)', 1.3, [4, 4]); K.line(c, [[xb + r + 3, pb], [bx, pb]], 'rgba(255,255,255,.5)', 1.3, [4, 4]);
        K.line(c, [[bx, pb], [bx, pa]], '#22b8f0', 2.6); K.line(c, [[bx - 5, pb], [bx + 5, pb]], '#22b8f0', 2.6); K.line(c, [[bx - 5, pa], [bx + 5, pa]], '#22b8f0', 2.6);
        if (pa - pb > 18) K.txt(c, E, gap.toFixed(1) + ' m', bx + 9, (pa + pb) / 2, { c: '#22b8f0' });
      }
      K.ball(c, E, xa, pa, '#ffd60a', 'A'); K.ball(c, E, xb, pb, '#22b8f0', 'B');
      const R = E.W - 12, gp = nar ? 18 : 21; K.txt(c, E, 't = ' + t.toFixed(2) + ' s', R, 10, { a: 'right', b: 'top' });
      if (going) K.txt(c, E, 'gap = ' + gap.toFixed(1) + ' m', R, 10 + gp, { a: 'right', b: 'top', c: '#22b8f0' });
    },
  });
}
