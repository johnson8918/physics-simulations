/* sph4u-02-ramp-normal (puzzle of the day) */
/* SPH4U Ch 2: a 2.0 kg block slides down a frictionless ramp tilted at 30°. How does the normal force compare with its weight?
   Numbers: F_g = 2.0 x 9.81 = 19.6 N down. Perpendicular to the ramp: F_N = F_g cos 30° = 17.0 N (less than F_g).
   Along the ramp: F_g sin 30° = 9.81 N, so a = 9.81 / 2.0 = 4.91 m/s^2 down the slope. It slides 2.5 m in sqrt(2 x 2.5 / 4.91) = 1.01 s.
   In the free-body diagram F_g is drawn 80 px long (laptop) and F_N 80 cos 30° = 69 px; dashed lines split F_g into its two parts. */
{
  const OR = '#ff9f43', G = 9.81, M = 2.0, TH = 30 * Math.PI / 180, FG = M * G, FN = FG * Math.cos(TH), AC = G * Math.sin(TH), S0 = 0.42, SD = 2.5, T = Math.sqrt(2 * SD / AC);
  const RL = 3.4, RH = RL * Math.tan(TH), BW = 0.72, BH = 0.4;
  /* a force label: a symbol with a subscript, halo'd */
  const flab = (c, E, s, sub, x, y, o = {}) => { const K = E.K, fs = E.nar ? 14 : 16, ss = E.nar ? 12 : 13; c.font = `700 ${fs}px "Hanken Grotesk",system-ui`; const w1 = c.measureText(s).width; c.font = `700 ${ss}px "Hanken Grotesk",system-ui`; const w = w1 + 1 + c.measureText(sub).width, x0 = o.a === 'right' ? x - w : o.a === 'center' ? x - w / 2 : x; K.txt(c, E, s, x0, y, { s: fs, c: o.c }); K.txt(c, E, sub, x0 + w1 + 1, y + fs * 0.32, { s: ss, c: o.c }); return w; };
  /* where a ray from the centre of a box (w x h px, turned ang counterclockwise) in screen direction (dx, dy) leaves the box */
  const edge = (cx, cy, w, h, ang, dx, dy) => { const L = Math.hypot(dx, dy); dx /= L; dy /= L; const du = dx * Math.cos(ang) - dy * Math.sin(ang), dv = -dx * Math.sin(ang) - dy * Math.cos(ang), t = Math.min(w / 2 / Math.max(1e-6, Math.abs(du)), h / 2 / Math.max(1e-6, Math.abs(dv))); return [cx + dx * t, cy + dy * t]; };
  /* a painted lab mass (PotdArt.block) centred on (cx, cy), tilted to the slope */
  const mblock = (c, cx, cy, w, h, lab, a = 1) => window.PotdArt.block(c, cx - Math.sin(TH) * h / 2, cy + Math.cos(TH) * h / 2, lab ? Math.max(w, 48) : w, h, { col: '#ffd60a', label: lab, ang: TH, a, ls: Math.max(12, Math.min(15, h * 0.4)) });
  /* a box turned ang counterclockwise, with words inside (dark on a bright box, light on a dark one) */
  const tbox = (c, E, cx, cy, w, h, ang, col, lab, dark) => { const K = E.K; c.save(); c.translate(cx, cy); c.rotate(-ang); c.font = `800 ${E.nar ? 12 : 13}px "Hanken Grotesk",system-ui`; w = Math.max(w, c.measureText('2.0 kg').width + 12); K.box(c, -w / 2, -h / 2, w, h, col); c.textAlign = 'center'; c.textBaseline = 'middle'; if (dark) { c.fillStyle = '#0f1520'; c.fillText(lab, 0, 1); } else K.txt(c, E, lab, 0, 1, { a: 'center', s: E.nar ? 12 : 13 }); c.restore(); };
  Potd.add({
    id: 'sph4u-02-ramp-normal', course: 'SPH4U', ch: 2, diff: 2, title: 'Normal force on a ramp',
    q: 'How does the normal force compare with the block’s weight?', lede: 'A 2.0 kg block slides down a frictionless ramp tilted at 30°.',
    picks: [{ a: 'M', label: 'More' }, { a: 'E', label: 'Equal' }, { a: 'L', label: 'Less' }], right: 'L',
    ok: 'Right! The normal force is less than the weight.', no: 'Not quite. The normal force is less than the weight.',
    mis: 'The normal force does not always equal the weight.', why: 'The ramp only pushes back on the part of gravity that presses into it, which is the weight times cos 30°.',
    aria: 'In the lab, a yellow 2.0 kg block sits near the top of a ramp tilted at 30°. To the right, the block’s free-body diagram shows gravity pulling straight down and a normal force whose size is not yet shown.',
    view: { x: [-0.35, 6.1], y: [-0.3, 3.1], nar: { x: [-0.3, 5.7], y: [-0.3, 3.5] } }, T, rate: 0.5, hold: 1.4, note: 'No friction',
    setup(E) { const { nar } = E; E.fb = { w: nar ? 46 : 58, h: nar ? 26 : 32, Lg: nar ? 62 : 80 }; E.fc = [E.X(nar ? 4.3 : 4.75), E.Y(nar ? 2.0 : 1.6)]; },
    still(c, E) {
      const K = E.K, { W, H, X, Y } = E, fy = Y(0);
      K.lab(c, E); K.box(c, -2, fy, W + 4, H - fy + 2, '#1d2a40', null); K.line(c, [[0, fy], [W, fy]], '#8fa2c2', 1.6);
      window.PotdArt.ramp(c, [X(0), Y(RH)], [X(RL), fy], { kind: 'wood', base: fy });
      const R = E.nar ? 30 : 40; c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 1.4; c.beginPath(); c.arc(X(RL), fy, R, Math.PI, Math.PI + TH); c.stroke(); K.txt(c, E, '30°', X(RL) - R - 6, fy - (E.nar ? 8 : 9), { a: 'right', s: E.nar ? 12 : 13 });
    },
    frame(c, E, S) {
      const K = E.K, { X, Y, k, nar, W } = E, going = S.st !== 'ask', t = going ? S.t : 0, d = S0 + AC * t * t / 2;
      /* the block on the ramp: d metres down the slope from the top, faint copies every 0.34 s */
      const at = q => { const s = S0 + AC * q * q / 2, x = s * Math.cos(TH) + Math.sin(TH) * BH / 2, y = RH - s * Math.sin(TH) + Math.cos(TH) * BH / 2; return [X(x), Y(y)]; };
      if (going) for (let q = 0.34; q < t - 1e-6; q += 0.34) { mblock(c, ...at(q), BW * k, BH * k, '', 0.3); }
      mblock(c, ...at(t), BW * k, BH * k, '2.0 kg');
      /* the free-body diagram */
      const { w, h, Lg } = E.fb, [cx, cy] = E.fc, Ln = Lg * Math.cos(TH), nd = [Math.sin(TH), -Math.cos(TH)];
      mblock(c, cx, cy, w, h, '2.0 kg');
      const g0 = edge(cx, cy, w, h, -TH, 0, 1), g1 = [g0[0], g0[1] + Lg];
      if (going) { const f = K.clamp((t - 0.35) / 0.3, 0, 1); if (f > 0) { c.globalAlpha = f;
        /* F_g split into its part into the ramp (equal to F_N) and its part down the ramp */
        const pp = [g0[0] - Math.sin(TH) * Ln, g0[1] + Math.cos(TH) * Ln], pl = [g0[0] + Math.cos(TH) * Lg * Math.sin(TH), g0[1] + Math.sin(TH) * Lg * Math.sin(TH)];
        for (const q of [pp, pl]) { K.line(c, [g0, q], 'rgba(255,159,67,.85)', 2, [5, 4]); const a = Math.atan2(q[1] - g0[1], q[0] - g0[0]), hs = nar ? 7 : 8; K.poly(c, [q, [q[0] - hs * Math.cos(a - 0.45), q[1] - hs * Math.sin(a - 0.45)], [q[0] - hs * Math.cos(a + 0.45), q[1] - hs * Math.sin(a + 0.45)]], 'rgba(255,159,67,.85)'); } K.line(c, [pp, g1, pl], 'rgba(255,255,255,.35)', 1.2, [3, 4]);
        c.globalAlpha = 1; } }
      K.arrow(c, ...g0, ...g1, OR); flab(c, E, 'F', 'g', g1[0], g1[1] + (nar ? 13 : 15), { a: 'center' });
      const n0 = edge(cx, cy, w, h, -TH, ...nd);
      if (going) { const f = K.clamp(t / 0.3, 0, 1), n1 = [n0[0] + nd[0] * Ln * f, n0[1] + nd[1] * Ln * f]; if (f > 0.15) { K.arrow(c, ...n0, ...n1, OR); flab(c, E, 'F', 'N', n1[0] + 9, n1[1] + 4); } }
      else { const n1 = [n0[0] + nd[0] * Ln, n0[1] + nd[1] * Ln]; K.line(c, [n0, n1], 'rgba(255,159,67,.75)', 2, [4, 5]); K.txt(c, E, '?', n1[0] + 8, n1[1], { c: OR }); }
      /* readings */
      const gap = nar ? 18 : 21, R = W - 12; K.txt(c, E, 'Weight ' + FG.toFixed(1) + ' N', R, 10, { a: 'right', b: 'top' }); K.txt(c, E, 'Normal force ' + (going ? FN.toFixed(1) + ' N' : '?'), R, 10 + gap, { a: 'right', b: 'top', c: going ? '#ffd60a' : '#e9eef6' });
    },
  });
}
