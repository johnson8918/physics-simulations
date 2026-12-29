/* sph4u-02-ramp-friction (puzzle of the day) */
/* SPH4U Ch 2: a 5.0 kg box sits at rest on a ramp tilted at 25°. Which way does friction on it point?
   Numbers: F_g = 5.0 x 9.81 = 49.1 N down. Along the ramp gravity pulls F_g sin 25° = 20.7 N down the slope, so static friction must be 20.7 N up the slope.
   F_N = F_g cos 25° = 44.5 N. With no friction the box would slide with a = 9.81 sin 25° = 4.15 m/s^2: 1.5 m in 0.85 s (the faint box).
   Free-body diagram (laptop): F_g 80 px, F_N 72.5 px, F_f 33.8 px; the dashed arrow (drawn opposite F_f) is gravity's part down the slope, as long as F_f. */
{
  const OR = '#ff9f43', G = 9.81, M = 5.0, TH = 25 * Math.PI / 180, FG = M * G, FF = FG * Math.sin(TH), AC = G * Math.sin(TH), SB = 1.15, SG = 1.5, TG = Math.sqrt(2 * SG / AC);
  const RL = 3.6, RH = RL * Math.tan(TH), BW = 0.72, BH = 0.42, T = 2.3;
  const flab = (c, E, s, sub, x, y, o = {}) => { const K = E.K, fs = E.nar ? 14 : 16, ss = E.nar ? 12 : 13; c.font = `700 ${fs}px "Hanken Grotesk",system-ui`; const w1 = c.measureText(s).width; c.font = `700 ${ss}px "Hanken Grotesk",system-ui`; const w = w1 + 1 + c.measureText(sub).width, x0 = o.a === 'right' ? x - w : o.a === 'center' ? x - w / 2 : x; K.txt(c, E, s, x0, y, { s: fs, c: o.c }); K.txt(c, E, sub, x0 + w1 + 1, y + fs * 0.32, { s: ss, c: o.c }); return w; };
  const edge = (cx, cy, w, h, ang, dx, dy) => { const L = Math.hypot(dx, dy); dx /= L; dy /= L; const du = dx * Math.cos(ang) - dy * Math.sin(ang), dv = -dx * Math.sin(ang) - dy * Math.cos(ang), t = Math.min(w / 2 / Math.max(1e-6, Math.abs(du)), h / 2 / Math.max(1e-6, Math.abs(dv))); return [cx + dx * t, cy + dy * t]; };
  const tbox = (c, E, cx, cy, w, h, ang, col, lab, dark) => { const K = E.K; c.save(); c.translate(cx, cy); c.rotate(-ang); c.font = `800 ${E.nar ? 12 : 13}px "Hanken Grotesk",system-ui`; w = Math.max(w, c.measureText('5.0 kg').width + 12); K.box(c, -w / 2, -h / 2, w, h, col); c.textAlign = 'center'; c.textBaseline = 'middle'; if (dark) { c.fillStyle = '#0f1520'; c.fillText(lab, 0, 1); } else K.txt(c, E, lab, 0, 1, { a: 'center', s: E.nar ? 12 : 13 }); c.restore(); };
  /* a painted lab mass (PotdArt.block) centred on (cx, cy), tilted to the slope */
  const mblock = (c, cx, cy, w, h, lab, a = 1) => window.PotdArt.block(c, cx - Math.sin(TH) * h / 2, cy + Math.cos(TH) * h / 2, lab ? Math.max(w, 48) : w, h, { col: '#ffd60a', label: lab, ang: TH, a, ls: Math.max(12, Math.min(15, h * 0.4)) });
  /* a dashed arrow: for gravity's parts */
  const darrow = (c, K, p, q, col, hs) => { K.line(c, [p, q], col, 2, [5, 4]); const a = Math.atan2(q[1] - p[1], q[0] - p[0]); K.poly(c, [q, [q[0] - hs * Math.cos(a - 0.45), q[1] - hs * Math.sin(a - 0.45)], [q[0] - hs * Math.cos(a + 0.45), q[1] - hs * Math.sin(a + 0.45)]], col); };
  Potd.add({
    id: 'sph4u-02-ramp-friction', course: 'SPH4U', ch: 2, diff: 2, title: 'Friction on a box at rest',
    q: 'Which way does friction on the box point?', lede: 'A 5.0 kg box sits at rest on a ramp tilted at 25°. Nothing pushes or pulls it.',
    picks: [{ a: 'D', label: 'Down the ramp' }, { a: 'U', label: 'Up the ramp' }, { a: 'N', label: 'No friction' }], right: 'U',
    ok: 'Right! Friction points up the ramp.', no: 'Not quite. Friction points up the ramp.',
    mis: 'Static friction acts even when nothing slides.', why: 'Gravity pulls the box down the slope, so static friction pushes up the slope just enough to keep it from sliding.',
    aria: 'In the lab, a yellow 5.0 kg box rests partway down a ramp tilted at 25°. To the right, its free-body diagram shows gravity straight down and the normal force out of the ramp.',
    view: { x: [-0.35, 6.2], y: [-0.3, 3.0], nar: { x: [-0.3, 5.75], y: [-0.3, 3.5] } }, T, rate: 0.6, hold: 1.4, note: '', slow: '',
    setup(E) { const { nar } = E; E.fb = { w: nar ? 46 : 58, h: nar ? 26 : 32, Lg: nar ? 62 : 80 }; E.fc = [E.X(nar ? 4.45 : 4.95), E.Y(nar ? 1.95 : 1.65)]; },
    still(c, E) {
      const K = E.K, { W, H, X, Y, nar } = E, fy = Y(0);
      K.lab(c, E); K.box(c, -2, fy, W + 4, H - fy + 2, '#1d2a40', null); K.line(c, [[0, fy], [W, fy]], '#8fa2c2', 1.6);
      window.PotdArt.ramp(c, [X(0), Y(RH)], [X(RL), fy], { kind: 'wood', base: fy });
      const R = nar ? 30 : 40; c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 1.4; c.beginPath(); c.arc(X(RL), fy, R, Math.PI, Math.PI + TH); c.stroke(); K.txt(c, E, '25°', X(RL) - R - 6, fy - (nar ? 7 : 8), { a: 'right', s: nar ? 12 : 13 });
    },
    frame(c, E, S) {
      const K = E.K, { X, Y, k, nar, W } = E, going = S.st !== 'ask', t = going ? S.t : 0;
      const at = s => [X(s * Math.cos(TH) + Math.sin(TH) * BH / 2), Y(RH - s * Math.sin(TH) + Math.cos(TH) * BH / 2)];
      /* the faint box: where it would go with no friction */
      if (going) { const q = Math.min(t, TG), s = SB + AC * q * q / 2, [gx, gy] = at(s); mblock(c, gx, gy, BW * k, BH * k, '', 0.38 * K.clamp(t / 0.15, 0, 1));
        if (t > TG) { c.globalAlpha = K.clamp((t - TG) / 0.3, 0, 1); K.txt(c, E, 'with no friction', gx, gy - 0.34 * k - (nar ? 12 : 14), { a: 'center', s: nar ? 12 : 13, c: '#c9d4e6' }); c.globalAlpha = 1; } }
      mblock(c, ...at(SB), BW * k, BH * k, '5.0 kg');
      /* the free-body diagram */
      const { w, h, Lg } = E.fb, [cx, cy] = E.fc, Ln = Lg * Math.cos(TH), Lf = Lg * Math.sin(TH), nd = [Math.sin(TH), -Math.cos(TH)], up = [-Math.cos(TH), -Math.sin(TH)], hs = nar ? 7 : 8;
      mblock(c, cx, cy, w, h, '5.0 kg');
      const g0 = edge(cx, cy, w, h, -TH, 0, 1), g1 = [g0[0], g0[1] + Lg], n0 = edge(cx, cy, w, h, -TH, ...nd), n1 = [n0[0] + nd[0] * Ln, n0[1] + nd[1] * Ln];
      /* gravity's part down the slope (dashed), opposite F_f */
      if (going && t > 1.3) { c.globalAlpha = K.clamp((t - 1.3) / 0.3, 0, 1); const d0 = edge(cx, cy, w, h, -TH, -up[0], -up[1]), pl = [d0[0] - up[0] * Lf, d0[1] - up[1] * Lf]; darrow(c, K, d0, pl, 'rgba(255,159,67,.85)', hs); c.globalAlpha = 1; }
      K.arrow(c, ...g0, ...g1, OR); flab(c, E, 'F', 'g', g1[0] + 9, g1[1] - 10);
      K.arrow(c, ...n0, ...n1, OR); flab(c, E, 'F', 'N', n1[0] + 9, n1[1] + 4);
      if (going && t > 0.8) { const f = K.clamp((t - 0.8) / 0.4, 0, 1), f0 = edge(cx, cy, w, h, -TH, ...up), f1 = [f0[0] + up[0] * Lf * f, f0[1] + up[1] * Lf * f]; if (f > 0.2) { K.arrow(c, ...f0, ...f1, OR); flab(c, E, 'F', 'f', f1[0] - 6, f1[1] - (nar ? 12 : 14), { a: 'right' }); } }
      /* readings */
      const gap = nar ? 18 : 21, R = W - 12; K.txt(c, E, 'v = 0 m/s, at rest', R, 10, { a: 'right', b: 'top' });
      if (going && t > 0.8) { c.globalAlpha = K.clamp((t - 0.8) / 0.4, 0, 1); K.txt(c, E, 'Friction ' + FF.toFixed(1) + ' N up the ramp', R, 10 + gap, { a: 'right', b: 'top', c: '#ffd60a' }); c.globalAlpha = 1; }
    },
  });
}
