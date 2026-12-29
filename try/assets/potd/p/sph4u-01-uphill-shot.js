/* sph4u-01-uphill-shot (puzzle of the day) */
/* SPH4U Ch 1: a launcher at the foot of a hill that slopes up at 20° fires a golf ball at 15 m/s. Which launch angle (above the horizontal) goes farthest up the hill?
   Numbers: g = 9.81 m/s^2, no air resistance. Landing time on the slope t = 2 v sin(theta - 20°) / (g cos 20°); distance up the slope = v cos(theta) t / cos 20°.
   35°: t = 0.842 s, lands 11.0 m up the slope.  45°: t = 1.375 s, 15.5 m.  55°: t = 1.867 s, 17.1 m (the best angle is 45° + 20° / 2 = 55°).
   Each shot: the launcher turns for 0.35 s, the ball flies, then waits 0.25 s. Real time. */
{
  const G = 9.81, V = 15, AL = 20 * Math.PI / 180, D2R = Math.PI / 180, TURN = 0.35, WAIT = 0.25;
  const SH = [35, 45, 55].map((d, i) => { const th = d * D2R, tf = 2 * V * Math.sin(th - AL) / (G * Math.cos(AL)); return { d, th, tf, R: V * Math.cos(th) * tf / Math.cos(AL), col: ['#aab6c8', '#22b8f0', '#ffd60a'][i] }; });
  let acc = 0; for (const s of SH) { s.t0 = acc + TURN; acc = s.t0 + s.tf + WAIT; } const T = acc - WAIT;
  const at = (s, q) => [V * Math.cos(s.th) * q, V * Math.sin(s.th) * q - G * q * q / 2];
  Potd.add({
    id: 'sph4u-01-uphill-shot', course: 'SPH4U', ch: 1, diff: 5, title: 'Launching up a hill',
    q: 'Which launch angle sends the ball farthest up the hill?', lede: 'The launcher sits at the foot of a hill that slopes up at 20°. It always fires at the same speed.',
    picks: [{ a: 'L', label: 'Less than 45°' }, { a: 'E', label: '45°' }, { a: 'M', label: 'More than 45°' }], right: 'M',
    ok: 'Right! More than 45° goes farthest.', no: 'Not quite. More than 45° goes farthest.',
    mis: '45° is the best angle only on level ground.', why: 'On a slope the ball lands sooner, so a steeper, longer flight wins: the best angle is halfway between the slope and straight up.',
    aria: 'At night by the Rideau River, a launcher sits at the foot of a grassy hill that rises to the right at 20°. The launcher points up at 45°, shown by a dashed line.',
    view: { x: [-3.6, 19.6], y: [-1.3, 11.6], nar: { x: [-4.0, 18.9], y: [-1.3, 12.9] } }, T, rate: 1, hold: 1.6, slow: '',
    setup(E) { const o = (E.r + 3) / E.k; E.n = [-Math.sin(AL) * o, Math.cos(AL) * o]; E.L0 = E.P(E.n); },
    still(c, E) {
      const K = E.K, { W, H, nar, k, X, Y } = E, gy = Y(0), hx = 26, top = [X(hx), Y(hx * Math.tan(AL))];
      K.night(c, E, { fb: Y(1.4), river: gy, moon: [W * (nar ? 0.42 : 0.46), nar ? 36 : 44], clouds: [[0.26, nar ? 62 : 70, nar ? 0.38 : 0.58, 1, 1], [0.66, nar ? 70 : 82, nar ? 0.3 : 0.48, 2, 0]] });
      K.lawn(c, E, gy, { edge: false });
      /* the hill: flat green planes, a bright top edge, tufts along it, a pine near the top */
      K.poly(c, [[X(0), gy], top, [X(hx), H + 2], [X(0), H + 2]], '#2a663d');
      K.poly(c, [[X(0), gy + 8], [top[0], top[1] + 8], [X(hx), H + 2], [X(0), H + 2]], '#265c38');
      K.line(c, [[X(-6), gy], [X(0), gy], top], '#7ccf90', 2.4);
      c.strokeStyle = '#7ccf90'; c.lineWidth = 1.2; c.beginPath(); for (let i = 0; i < 40; i++) { const s = 0.4 + i * 0.62 + 0.3 * K.sd(i + 4), x = X(s * Math.cos(AL)), y = Y(s * Math.sin(AL)), h = 4 + 2 * K.sd(i + 9); c.moveTo(x, y); c.lineTo(x - 1, y - h); c.moveTo(x + 3, y - 1); c.lineTo(x + 4, y - h * 0.8); } c.stroke();
      K.pine(c, X(nar ? 17.6 : 18.4), Y((nar ? 17.6 : 18.4) * Math.tan(AL)) + 3, Math.max(k * 2.6, 34) / 44);
      /* the slope's angle */
      const R = nar ? 34 : 44; c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 1.4; c.beginPath(); c.arc(X(0), gy, R, -AL, 0); c.stroke(); K.line(c, [[X(0), gy], [X(0) + R + 14, gy]], 'rgba(255,255,255,.45)', 1.2, [4, 4]);
      K.txt(c, E, '20°', X(0) + R + 6, gy - (nar ? 7 : 8), { s: nar ? 12 : 13 });
    },
    frame(c, E, S) {
      const K = E.K, { X, Y, P, r, nar, k, W, n, L0 } = E, going = S.st !== 'ask', t = going ? S.t : 0, B = q => P([q[0] + n[0], q[1] + n[1]]);
      /* which shot is going, and the launcher's angle */
      let i = SH.findIndex(s => t < s.t0 + s.tf + WAIT); if (i < 0) i = 2; const s = SH[i], prev = i ? SH[i - 1].th : 45 * D2R;
      const ang = !going ? 45 * D2R : t < s.t0 ? prev + (s.th - prev) * K.clamp((t - (s.t0 - TURN)) / TURN, 0, 1) : s.th;
      /* before: the 45° line */
      if (!going) { const L = nar ? 64 : 84; K.line(c, [L0, [L0[0] + L * Math.cos(Math.PI / 4), L0[1] - L * Math.sin(Math.PI / 4)]], 'rgba(255,255,255,.55)', 1.5, [5, 5]); K.txt(c, E, '45°', L0[0] + L * 0.72 + 8, L0[1] - L * 0.72 - 4, { s: nar ? 12 : 13 }); }
      /* finished shots leave their path and a flag where they landed */
      const flag = (q, col) => { const [x, y] = B(q), h = nar ? 22 : 28, b = y + r - 2, t = b - h, fw = h * 0.6, wave = (i, j) => [x + 1.5 + fw * i, t + 1 + h * j + Math.sin(i * 3.1) * 1.4];
        c.fillStyle = 'rgba(10,30,18,.45)'; c.beginPath(); c.ellipse(x, b + 1, 4.5, 1.6, 0, 0, K.TAU); c.fill(); K.line(c, [[x, b], [x, t]], K.INK, 3.6); K.line(c, [[x, b], [x, t]], '#e9eef6', 1.8);
        K.poly(c, [wave(0, 0), wave(0.5, 0.06), wave(1, 0.2), wave(0.5, 0.31), wave(0, 0.42)], col, K.INK, 1.1); K.poly(c, [wave(0, 0.27), wave(0.5, 0.31), wave(0, 0.42)], 'rgba(10,16,29,.3)'); K.line(c, [wave(0.1, 0.06), wave(0.5, 0.1)], 'rgba(255,255,255,.6)', 1.2); K.disc(c, x, t - 1, 2, '#e9eef6', K.INK, 1); };
      SH.forEach((q, j) => { if (!going || t < q.t0) return; const e = Math.min(t - q.t0, q.tf), done = t >= q.t0 + q.tf;
        K.line(c, Array.from({ length: 31 }, (_, m) => B(at(q, e * m / 30))), q.col, 1.6, [5, 5]);
        if (done) flag(at(q, q.tf), q.col); });
      K.launcher(c, E, ...L0, ang, { floor: Y(0) + 1 });
      if (going && t >= s.t0) { const e = Math.min(t - s.t0, s.tf); if (t < s.t0 + s.tf) K.ball(c, E, ...B(at(s, e)), s.col); }
      else K.ball(c, E, ...L0, going ? s.col : '#e9eef6');
      /* readings: each shot's distance up the slope once it lands */
      const gap = nar ? 18 : 21, R = W - 12; SH.forEach((q, j) => { const done = going && t >= q.t0 + q.tf, on = going && t >= q.t0 - TURN; if (!on) return; K.txt(c, E, q.d + '°   ' + (done ? q.R.toFixed(1) + ' m' : '…'), R, 10 + j * gap, { a: 'right', b: 'top', c: q.col }); });
    },
  });
}
