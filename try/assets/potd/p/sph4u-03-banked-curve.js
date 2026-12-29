/* sph4u-03-banked-curve (puzzle of the day) */
/* SPH4U Ch 3: seen from behind, a car rounds a curve (radius 50 m) banked at 30°, on ice (no friction), at the design speed. The centre of the curve is to the left.
   Design speed: tan θ = v^2 / (r g), v = √(r g tan θ) = √(50 x 9.81 x 0.577) = 16.8 m/s = 61 km/h.
   Only the road's normal force and gravity act. F_N cos θ = mg, so F_N = mg / cos 30° = 1.15 mg; F_N sin θ = mg tan 30° = 0.58 mg points straight to the centre,
   which is exactly m v^2 / r. Their sum is level and toward the centre, so the car neither slides up nor down the bank.
   The free-body diagram beside it: gravity Lg pixels, the road Lg / cos 30°, net Lg tan 30°. */
{
  const K = Potd.kit, TH = 30 * Math.PI / 180, X0 = -0.7, X1 = 4.7, Y0 = 0.8, XC = 2.0;
  const surf = x => Y0 + (x - X0) * Math.tan(TH);
  /* the banked-curve demo's car seen from behind (PotdArt.rearCar), its wheels on the road at pixel (x, y), tilted with the bank; s = pixels per metre */
  const rear = (c, x, y, s) => window.PotdArt.rearCar(c, x, y, 1.95 * s, { ang: TH, col: '#3f74d6' });
  const grow = (t, a, b) => K.clamp((t - a) / (b - a), 0, 1);
  Potd.add({
    id: 'sph4u-03-banked-curve', course: 'SPH4U', ch: 3, diff: 4, title: 'A car on an icy banked curve',
    q: 'Does the car slide on the icy bank?', lede: 'Seen from behind, a car rounds a banked curve covered in ice. It goes at exactly the speed the bank was built for.',
    picks: [{ a: 'D', label: 'Slides down' }, { a: 'S', label: 'Stays put' }, { a: 'U', label: 'Slides up' }], right: 'S',
    ok: 'Right! It stays put on the bank.', no: 'Not quite. It stays put on the bank.',
    mis: 'A banked curve can turn a car with no friction.', why: 'The road pushes at a slant. With gravity, that push adds up to a level net force toward the centre, just what the turn needs.',
    aria: 'Seen from behind at night, a blue car sits on a road that is tilted up to the right, covered in ice. The centre of the curve is off to the left. Top right: the car’s speed, 61 km/h, the design speed.',
    view: { x: [-4.6, 5.4], y: [-0.6, 5.9], nar: { x: [-4.0, 5.1], y: [-0.6, 6.4] } }, T: 3.0, rate: 0.6, hold: 1.5, note: 'No friction', slow: '',
    still(c, E) {
      const { W, H, nar, k, X, Y } = E, gy = Y(0);
      K.night(c, E, { fb: Y(1.3), river: gy, moon: [W * 0.62, nar ? 48 : 56], clouds: [[0.86, H * 0.32, nar ? 0.34 : 0.5, 1, 1]] });
      K.lawn(c, E, gy, { edge: false }); K.bush(c, X(-3.9), gy + 1, k / 34);
      /* the banked road in cross-section: a concrete bank, the road on top with a sheen of ice, and a guard rail at its high edge */
      const top = [[X(X0), Y(surf(X0))], [X(X1), Y(surf(X1))]];
      const A = window.PotdArt, u = [Math.cos(TH), -Math.sin(TH)], nn = [-Math.sin(TH), -Math.cos(TH)], on = (x, d = 0) => [X(x) + nn[0] * d, Y(surf(x)) + nn[1] * d];
      /* the bank: dark concrete with a few speckles and form lines */
      K.poly(c, [[X(X0 - 0.3), gy + 1], [X(X0 - 0.3), Y(Y0 - 0.1)], ...top, [X(X1 + 0.3), Y(surf(X1))], [X(X1 + 0.5), gy + 1]], '#454f63', K.INK, 1.6);
      c.save(); K.poly(c, [[X(X0 - 0.3), gy + 1], [X(X0 - 0.3), Y(Y0 - 0.1)], ...top, [X(X1 + 0.3), Y(surf(X1))], [X(X1 + 0.5), gy + 1]]); c.clip();
      c.fillStyle = '#5c6780'; for (let i = 0; i < 26; i++) { const x = X0 + (X1 - X0) * K.sd(i + 70), yy = K.mix(gy - 4, Y(surf(x)) + 0.5 * k, K.sd(i + 90)); c.fillRect(X(x), yy, 2, 1.6); }
      c.strokeStyle = '#3a4356'; c.lineWidth = 1.2; c.beginPath(); for (let i = 1; i < 4; i++) { const x = X0 + (X1 - X0) * i / 4; c.moveTo(X(x), Y(surf(x)) + 0.3 * k); c.lineTo(X(x), gy - 2); } c.stroke(); c.restore();
      /* the road: asphalt with a lit top edge, a yellow line near the low edge, a white line near the high edge, and glossy black-ice patches */
      K.poly(c, [top[0], top[1], [X(X1), Y(surf(X1)) + 0.24 * k], [X(X0), Y(surf(X0)) + 0.24 * k]], '#2a3242', K.INK, 1.2);
      K.line(c, top, '#7f97b5', 3); K.line(c, [on(X0 + 0.35), on(X0 + 0.6)], '#ffd23f', 3.2); K.line(c, [on(X1 - 0.55), on(X1 - 0.3)], '#f1f5fb', 3.2);
      for (const [x0, x1] of [[0.85, 1.7], [2.1, 2.9], [3.3, 4.0]]) { K.line(c, [on(X0 + x0, -0.5), on(X0 + x1, -0.5)], 'rgba(160,215,245,.85)', 3.6); K.line(c, [on(X0 + x0 + 0.15, -1.6), on(X0 + x0 + 0.5, -1.6)], '#f1f9ff', 1.4); }
      /* a guard rail at the high edge: two posts, a W-beam with a light top, and a yellow chevron sign pointing to the centre */
      const g0 = [X(X1 - 0.05), Y(surf(X1))], ph = 0.8 * k;
      K.box(c, g0[0] - 3, g0[1] - ph, 6, ph, '#8fa2c2', K.INK, 1); A.rbox(c, g0[0] - 7, g0[1] - ph, 14, 8, 1.5, '#cfd8e6', K.INK, 1); K.line(c, [[g0[0] - 6, g0[1] - ph + 2], [g0[0] + 6, g0[1] - ph + 2]], '#f1f5fb', 1.2); K.line(c, [[g0[0] - 6, g0[1] - ph + 6], [g0[0] + 6, g0[1] - ph + 6]], '#7d8ba3', 1);
      const sx = g0[0] - 1, sw = nar ? 14 : 16, sh = nar ? 15 : 17, sy = g0[1] - ph + 10 + sh * 1.5;
      A.rbox(c, sx - sw / 2, sy - sh * 1.5, sw, sh, 2, '#ffd23f', K.INK, 1.2); K.poly(c, [[sx + sw * 0.18, sy - sh * 1.38], [sx - sw * 0.3, sy - sh], [sx + sw * 0.18, sy - sh * 0.62], [sx + sw * 0.3, sy - sh * 0.75], [sx - sw * 0.05, sy - sh], [sx + sw * 0.3, sy - sh * 1.25]], '#1b2230');
      /* which way the centre of the curve is, along the lawn */
      const ly = (gy + E.H) / 2, ax = 12; K.poly(c, [[ax, ly], [ax + 10, ly - 6], [ax + 10, ly + 6]], '#e9eef6', K.INK, 1.2); K.txt(c, E, 'centre of the curve', ax + 16, ly + 1, {});
    },
    frame(c, E, S) {
      const { X, Y, k, nar, W } = E, t = S.t, go = S.st !== 'ask', w = nar ? 2.5 : 3, Lg = nar ? 72 : 96, Ln = Lg / Math.cos(TH), x = X(XC), y = Y(surf(XC));
      rear(c, x, y, k);
      /* the free-body diagram, to the left: gravity, then the road's push, then gravity moved tip to tail, then the net force, level and toward the centre */
      const bw = nar ? 34 : 40, bh = nar ? 20 : 24, cx = X(nar ? -2.45 : -2.6), cy = Y(3.4), nx = -Math.sin(TH), ny = -Math.cos(TH), OR = '#ff9f43';
      if (go) {
        const a = grow(t, 0, 0.6), b = grow(t, 0.6, 1.2), m = grow(t, 1.4, 2.2), n = grow(t, 2.3, 2.9), tipN = [cx + nx * Ln, cy + ny * Ln];
        if (n > 0) { const L = (cx - tipN[0]) * n; K.line(c, [[tipN[0], cy], [cx, cy]], 'rgba(255,255,255,.45)', 1.2, [3, 4]); K.arrow(c, cx, cy, cx - Math.max(L, bw / 2 + 2), cy, '#22b8f0', w); if (n === 1) K.txt(c, E, 'net', (tipN[0] + cx - bw / 2) / 2 + 2, cy + (nar ? 15 : 17), { a: 'center', c: '#22b8f0' }); }
        if (b > 0) { K.arrow(c, cx, cy, cx + nx * Ln * b, cy + ny * Ln * b, OR, w); if (b === 1) K.txt(c, E, 'road', tipN[0] + 16, tipN[1] - 1, {}); }
        if (a > 0) { K.arrow(c, cx, cy, cx, cy + Lg * a, OR, w); if (a === 1) K.txt(c, E, 'gravity', cx + 8, cy + Lg - 6, {}); }
        if (m > 0) { const ox = K.mix(cx, tipN[0], m), oy = K.mix(cy, tipN[1], m); c.globalAlpha = 0.7; K.arrow(c, ox, oy, ox, oy + Lg, OR, w); c.globalAlpha = 1; }
      }
      if (go) window.PotdArt.block(c, cx, cy + bh / 2, bw, bh, { col: '#3f74d6', label: 'car', lc: '#f1f5fb', ls: 12 });
      K.txt(c, E, 'v = 61 km/h', W - 12, 10, { a: 'right', b: 'top' }); K.txt(c, E, 'design speed', W - 12, nar ? 30 : 34, { a: 'right', b: 'top', w: 600 });
    },
  });
}
