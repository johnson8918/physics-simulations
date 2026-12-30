/* sph4u-02-sled-rope-up (puzzle of the day) */
/* SPH4U Ch 2: a 10 kg loaded sled on the smooth ice of the frozen Rideau River is pulled by a rope angled up at 30°. How does the normal force compare with its weight?
   Numbers (no friction): F_g = 10 x 9.81 = 98.1 N. Rope F_T = 50 N at 30° above horizontal: up part 50 sin 30° = 25.0 N, forward part 50 cos 30° = 43.3 N.
   Vertically a = 0, so F_N + 25.0 = 98.1 and F_N = 73.1 N (less than the weight). Forward a = 43.3 / 10 = 4.33 m/s^2: from 0.5 m/s, 2.7 m in 1.0 s. The skater glides along with it, holding the rope at 30° and leaning into the tow (PotdArt.pusher).
   Free-body diagram (laptop): 0.6 px per N, so F_g 59 px, F_N 44 px, F_T 30 px; the dashed arrow is the rope's up part (15 px) stacked on F_N. */
{
  const OR = '#ff9f43', G = 9.81, M = 10, FT = 50, TH = 30 * Math.PI / 180, FG = M * G, FN = FG - FT * Math.sin(TH), AC = FT * Math.cos(TH) / M, V0 = 0.5, X0 = 0.4, T = 1.0;
  const flab = (c, E, s, sub, x, y, o = {}) => { const K = E.K, fs = E.nar ? 14 : 16, ss = E.nar ? 12 : 13; c.font = `700 ${fs}px "Hanken Grotesk",system-ui`; const w1 = c.measureText(s).width; c.font = `700 ${ss}px "Hanken Grotesk",system-ui`; const w = w1 + 1 + c.measureText(sub).width, x0 = o.a === 'right' ? x - w : o.a === 'center' ? x - w / 2 : x; K.txt(c, E, s, x0, y, { s: fs, c: o.c }); K.txt(c, E, sub, x0 + w1 + 1, y + fs * 0.32, { s: ss, c: o.c }); return w; };
  /* the demo-style wooden sled on steel runners (PotdArt.sled) with a cyan 10 kg load strapped on, facing right; (x, y) is the middle of its runners on the ice.
     Returns the eye on the runner's curl where the rope ties on */
  const sled = (c, K, x, y, u, a = 1) => { const A = window.PotdArt, L = 1.12 * u, q = L / 100, eye = A.sled(c, x, y, L, { a }), bw = Math.max(0.66 * u, 54), bh = 0.3 * u, bx = x - 0.08 * u, by = y - 22 * q;
    A.block(c, bx, by, bw, bh, { col: '#22b8f0', a, label: a === 1 ? '10 kg' : '', ls: Math.max(12, Math.min(14, bh * 0.42)) });
    c.save(); c.globalAlpha *= a; for (const f of [-0.43, 0.43]) { K.line(c, [[bx + f * bw, by - bh + 1], [bx + f * bw, by + 1]], '#2b1b0d', 3); K.line(c, [[bx + f * bw, by - bh + 1], [bx + f * bw, by + 1]], '#e0b04a', 1.6); } c.restore(); return eye; };
  Potd.add({
    id: 'sph4u-02-sled-rope-up', course: 'SPH4U', ch: 2, diff: 3, title: 'A rope angled up',
    q: 'How does the normal force compare with the sled’s weight?', lede: 'On the smooth ice of the frozen Rideau River, a skater pulls a loaded sled with a rope angled up at 30°.',
    picks: [{ a: 'L', label: 'Less' }, { a: 'E', label: 'Equal' }, { a: 'M', label: 'More' }], right: 'L',
    ok: 'Right! The normal force is less than the weight.', no: 'Not quite. The normal force is less than the weight.',
    mis: 'A rope pulling up takes some load off the ice.', why: 'The rope lifts a little on the sled, so the ice only has to hold up the rest of the weight.',
    aria: 'At night on the frozen Rideau River, a skater holds a rope that runs down at 30° to a sled carrying a 10 kg load. Above, the sled’s free-body diagram shows gravity down, the rope’s pull at 30°, and a normal force whose size is not shown yet.',
    view: { x: [-0.8, 7.2], y: [-0.5, 4.0], nar: { x: [-0.6, 6.4], y: [-0.5, 4.6] } }, T, rate: 0.5, hold: 1.4, note: 'No friction',
    setup(E) { const { nar } = E; E.s = nar ? 0.5 : 0.6; E.fb = { w: nar ? 46 : 58, h: nar ? 26 : 32 }; E.fc = [E.X(nar ? 0.9 : 1.0), E.Y(nar ? 2.6 : 2.55)]; E.u = Math.max(nar ? 58 : 64, E.k * 1.15); },
    still(c, E) {
      const K = E.K, { W, H, nar, k, X, Y } = E, gy = Y(0);
      K.night(c, E, { fb: Y(nar ? 1.1 : 0.95), river: gy - 6, tower: X(nar ? 5.6 : 6.2), moon: [W * 0.5, nar ? 36 : 42], clouds: [[0.8, nar ? 84 : 90, nar ? 0.36 : 0.56, 1, 1], [0.58, nar ? 112 : 122, nar ? 0.3 : 0.48, 2, 0]] });
      /* the canal's ice: pale bands and a few skate marks */
      window.PotdArt.ice(c, -2, W + 2, gy - 6, H - gy + 8);
      c.strokeStyle = 'rgba(140,175,205,.5)'; c.lineWidth = 1.1; c.beginPath(); for (let i = 0; i < 7; i++) { const x = W * K.sd(i + 11), y = gy + 10 + (H - gy - 16) * K.sd(i + 30), l = 30 + 40 * K.sd(i + 50); c.moveTo(x, y); c.quadraticCurveTo(x + l / 2, y - 3, x + l, y + 1); } c.stroke();
    },
    frame(c, E, S) {
      const K = E.K, { X, Y, k, nar, W, u, s } = E, going = S.st !== 'ask', t = going ? S.t : 0, x = X(X0 + V0 * t + AC * t * t / 2), gy = Y(0);
      /* a faint copy where it started, then the sled, the rope at 30° and the skater gliding along */
      if (going && t > 0.6) sled(c, K, X(X0), gy, u, 0.3);
      const [ax, ay] = sled(c, K, x, gy, u, 0), ph = 1.7 * k, hx = ax + (0.56 * ph - (gy - ay)) / Math.tan(TH), hy = gy - 0.56 * ph, px = hx + 0.13 * ph;
      /* the sled, then the rope, then the skater, so the near hand closes in front of the rope's end */
      sled(c, K, x, gy, u); K.line(c, [[ax, ay], [hx, hy]], '#3a2a12', 3.4); K.line(c, [[ax, ay], [hx, hy]], '#e9d9b5', 2);
      /* the skater leans into the tow, knees bent, the near hand closed round the rope behind (PotdArt.pusher) */
      PotdArt.pusher(c, { x: px, y: gy, k, lean: 14, drop: 0.07, strain: 0.4, feet: [{ x: px + 0.06 * k }, { x: px - 0.2 * k, tilt: 0.3 }],
        hands: [{ at: [hx, hy], kind: 'grip', turn: -TH, w: 3.4 }, null], look: { top: '#ffd60a', pants: '#3a4b68', shoe: '#1b2233', hair: '#3b2a1e' } });
      K.txt(c, E, '50 N', (ax + hx) / 2 - 8, (ay + hy) / 2 - (nar ? 11 : 13), { a: 'right', s: nar ? 12 : 13 });
      /* the free-body diagram */
      const { w, h } = E.fb, [cx, cy] = E.fc, Lg = FG * s, Ln = FN * s, Lt = FT * s;
      window.PotdArt.block(c, cx, cy + h / 2, w, h, { col: '#22b8f0', label: 'sled', ls: nar ? 12 : 13 });
      K.arrow(c, cx, cy + h / 2, cx, cy + h / 2 + Lg, OR); flab(c, E, 'F', 'g', cx + 9, cy + h / 2 + Lg - 10);
      const tx0 = cx + w / 2, ty0 = cy; K.arrow(c, tx0, ty0, tx0 + Math.cos(TH) * Lt, ty0 - Math.sin(TH) * Lt, OR); flab(c, E, 'F', 'T', tx0 + Math.cos(TH) * Lt + 8, ty0 - Math.sin(TH) * Lt - 4);
      if (going) { const f = K.clamp(t / 0.3, 0, 1), top = cy - h / 2 - Ln * f; if (f > 0.1) { K.arrow(c, cx, cy - h / 2, cx, top, OR); flab(c, E, 'F', 'N', cx - 9, top + 8, { a: 'right' }); }
        /* the rope's up part stacked on F_N reaches the weight's length; the dashed level line marks F_g's length */
        if (t > 0.45) { c.globalAlpha = K.clamp((t - 0.45) / 0.3, 0, 1); const yN = cy - h / 2 - Ln, yG = cy - h / 2 - Lg; K.line(c, [[cx, yN - 1], [cx, yG + 7]], 'rgba(255,159,67,.85)', 2, [4, 3]); K.poly(c, [[cx, yG], [cx - 4.5, yG + 8], [cx + 4.5, yG + 8]], 'rgba(255,159,67,.85)');
          K.line(c, [[cx - 16, yG], [cx + 16, yG]], 'rgba(255,255,255,.6)', 1.5, [4, 3]); K.txt(c, E, 'rope’s lift', cx + 10, (yN + yG) / 2, { s: nar ? 12 : 13, c: '#ffc98f' }); c.globalAlpha = 1; } }
      else { K.line(c, [[cx, cy - h / 2], [cx, cy - h / 2 - Ln]], 'rgba(255,159,67,.75)', 2, [4, 5]); K.txt(c, E, '?', cx + 8, cy - h / 2 - Ln * 0.6, { c: OR }); }
      const gap = nar ? 18 : 21, R = W - 12; K.txt(c, E, 'Weight ' + FG.toFixed(1) + ' N', R, 10, { a: 'right', b: 'top' }); K.txt(c, E, 'Normal force ' + (going ? FN.toFixed(1) + ' N' : '?'), R, 10 + gap, { a: 'right', b: 'top', c: going ? '#ffd60a' : '#e9eef6' });
    },
  });
}
