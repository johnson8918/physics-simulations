/* sph4u-03-hill-crest (puzzle of the day) */
/* SPH4U Ch 3: a car drives over a rounded hill crest (a circle of radius 30 m) at a steady 12 m/s. The rider's mass is 60 kg.
   Weight: 60 x 9.81 = 589 N. On the crest, a_c = v^2 / r = 144 / 30 = 4.8 m/s^2 down, toward the centre 30 m below.
   Seat push F_N = m(g cos θ − v^2 / r), θ from the top: 281 N where the car starts (θ = −15°), 301 N at the top. The seat pushes less than the weight. */
{
  const K = Potd.kit, G = 9.81, M = 60, R = 30, V = 12, HT = 3.2, TH0 = -15 * Math.PI / 180, T = -TH0 * R / V, OR = '#ff9f43';
  const road = x => HT - R + Math.sqrt(R * R - x * x), thAt = t => TH0 + V * t / R, fn = th => M * (G * Math.cos(th) - V * V / R);
  const flab = (c, E, s, sub, x, y, o = {}) => { const fs = E.nar ? 14 : 16, ss = E.nar ? 12 : 13; c.font = `700 ${fs}px "Hanken Grotesk",system-ui`; const w1 = c.measureText(s).width; c.font = `700 ${ss}px "Hanken Grotesk",system-ui`; const w = w1 + 1 + c.measureText(sub).width, x0 = o.a === 'right' ? x - w : x; K.txt(c, E, s, x0, y, { s: fs }); K.txt(c, E, sub, x0 + w1 + 1, y + fs * 0.32, { s: ss }); };
  /* the demos' sedan (PotdArt.car, kind 'sedan'), facing right, wheels on the road at pixel (x, y), tilted by a (rad, counterclockwise); k pixels per metre.
     The rider's head shows in the front window. turn = how far the wheels have turned (rad, for a 0.34 m radius) */
  function sedan(c, x, y, a, k, turn) {
    const L = 4.5 * k, s = L / 73; c.save(); c.translate(x, y); c.rotate(-a);
    window.PotdArt.car(c, 0, 0, L, { kind: 'sedan', col: '#3f7fc4', roll: turn * 0.34 / (6.8 * s / k) });
    c.scale(s, s); c.beginPath(); c.moveTo(-2.6, -26.6); c.lineTo(2.4, -26.6); c.lineTo(10, -19.5); c.lineTo(-2.6, -19.5); c.closePath(); c.clip();
    People.head(c, 2.2, -21.6, 3.3, 1, { hair: '#3b2a1e', mood: 'smile' }); c.restore();
  }
  Potd.add({
    id: 'sph4u-03-hill-crest', course: 'SPH4U', ch: 3, diff: 3, title: 'Over the crest of a hill',
    q: 'At the crest, the rider’s apparent weight is...', lede: 'A car drives over a rounded hilltop at a steady speed. Apparent weight is how hard the seat pushes up on the rider.',
    picks: [{ a: 'M', label: 'More than weight' }, { a: 'L', label: 'Less than weight' }, { a: 'S', label: 'Same as weight' }], right: 'L',
    ok: 'Right! The seat pushes up less than the rider’s weight.', no: 'Not quite. The seat pushes up less than the rider’s weight.',
    mis: 'Over a crest you feel lighter, but gravity is the same.', why: 'Going over the top, you move on a curve whose centre is below you, so the net force points down and the seat pushes less.',
    aria: 'At night by the Ottawa River, a road goes over a rounded hilltop. A blue car with a rider drives up toward the crest from the left, moving right. Top right: the rider’s weight, 589 N.',
    view: { x: [-12.5, 12.5], y: [-2.0, 14.0], nar: { x: [-10.5, 8.5], y: [-1.0, 13.0] } }, T, rate: 0.32, hold: 1.6, note: '',
    still(c, E) {
      const { W, H, nar, k, X, Y } = E;
      K.night(c, E, { fb: Y(2.2), river: H, moon: [W * (nar ? 0.2 : 0.18), nar ? 46 : 52], tower: X(nar ? 6.5 : 8.5), clouds: [[nar ? 0.37 : 0.5, nar ? 32 : 34, nar ? 0.38 : 0.55, 1, 1], [0.86, nar ? 100 : 110, nar ? 0.3 : 0.45, 2, 0]] });
      /* the hill: lawn under a road along the circle */
      const pts = []; for (let x = -16; x <= 16; x += 0.25) pts.push([X(x), Y(road(x))]);
      K.poly(c, [[X(-16), H + 2], ...pts, [X(16), H + 2]], '#2c6b40'); c.save(); K.poly(c, [[X(-16), H + 2], ...pts, [X(16), H + 2]]); c.clip(); K.bands(c, W, Y(HT) + 0.4 * k, H, ['#29643c', '#255c38', '#225534', '#1f4f30']); c.restore();
      const top = pts.map(([a, b]) => [a, b]), bot = pts.map(([a, b]) => [a, b + 0.42 * k]).reverse(); K.poly(c, [...top, ...bot], '#2a3242', K.INK, 1.2);
      K.line(c, top, '#3a4456', 2.4); K.oak(c, X(nar ? 7.8 : 10.2), Y(road(nar ? 7.8 : 10.2)) + 0.42 * k + 6, k * 3.4 / 38);
    },
    frame(c, E, S) {
      const { X, Y, k, nar, W } = E, go = S.st !== 'ask', t = S.t, th = thAt(t), x = R * Math.sin(th), w = nar ? 2.5 : 3;
      if (go && t > 0.45) for (const s of [0]) { const q = thAt(s), u = R * Math.sin(q); c.globalAlpha = 0.25; sedan(c, X(u), Y(road(u)), -q, k, 0); c.globalAlpha = 1; }
      sedan(c, X(x), Y(road(x)), -th, k, V * t / 0.34);
      /* the bush stands on the grass in front of the road, so it is drawn after the car and covers its wheels where they overlap */
      K.bush(c, X(nar ? -8.8 : -10.6), Y(road(nar ? -8.8 : -10.6)) + 0.42 * k + 6, k / 16);
      if (!go) { const y = Y(road(x) + 2.1); K.arrow(c, X(x) + 1.0 * k, y, X(x) + 1.0 * k + (nar ? 36 : 46), y + Math.tan(-th) * (nar ? 36 : 46) * -1, '#3ddc84', w); }
      K.txt(c, E, 'Weight  ' + (M * G).toFixed(0) + ' N', W - 12, 10, { a: 'right', b: 'top' });
      if (go) K.txt(c, E, 'Seat push  ' + fn(th).toFixed(0) + ' N', W - 12, nar ? 30 : 34, { a: 'right', b: 'top', c: '#ffd60a' });
      if (S.after >= 0) {
        /* the rider's free-body diagram above the crest: the seat's push is shorter than gravity, so the net force points down, to the centre 30 m below */
        c.globalAlpha = K.clamp(S.after * 2, 0, 1); const cx = X(0), cy = Y(road(0) + (nar ? 6.4 : 6.0)), bw = nar ? 46 : 56, bh = nar ? 24 : 30, Lg = nar ? 52 : 64, Ln = Lg * fn(0) / (M * G);
        K.box(c, cx - bw / 2, cy - bh / 2, bw, bh, '#3a4b68'); K.txt(c, E, 'rider', cx, cy + 1, { a: 'center', s: nar ? 12 : 13 });
        K.arrow(c, cx, cy + bh / 2, cx, cy + bh / 2 + Lg, OR, w); flab(c, E, 'F', 'g', cx + 9, cy + bh / 2 + Lg - 9);
        K.arrow(c, cx, cy - bh / 2, cx, cy - bh / 2 - Ln, OR, w); flab(c, E, 'F', 'N', cx + 9, cy - bh / 2 - Ln + 8);
        const ax = cx - bw / 2 - (nar ? 16 : 20); K.arrow(c, ax, cy - 14, ax, cy + 22, '#22b8f0', 2.6); K.txt(c, E, 'a', ax - 7, cy + 4, { a: 'right', c: '#22b8f0' }); c.globalAlpha = 1;
      }
    },
  });
}
