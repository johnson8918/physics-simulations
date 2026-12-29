/* sph4u-11-lightning-train (puzzle of the day) */
/* SPH4U Ch 11: lightning hits both ends of a train car at the same time in the platform's frame (Einstein's train). Seen from the platform.
   Units: c = 1. The car is 2.32 units long as measured from the platform (ends at x = ±1.16 when the bolts hit, t = 0) and moves right at v = 0.5c.
   The flashes spread out at c from the two fixed strike points (left as scorch marks on the track bed).
   Detector on the roof at the car's middle, x = 0.5t: front flash arrives when 1.16 − t = 0.5t, t = 0.77; back flash when t − 1.16 = 0.5t, t = 2.32.
   Platform detector on a pole at x = 0, 1.25 above the roof line: both flashes travel √(1.16² + 1.25²) = 1.71, so both arrive at t = 1.71.
   The roof detector's centre sits a few pixels above the roof line, so its arrival times are worked out for that exact point (about 0.78 and 2.33).
   In the passenger's own frame both flashes cover half the car at c, so the front strike came first. */
{
  const V = 0.5, A = 1.16, YR = 2.24, HP = 1.25, TT = 2.6;
  const DP = Math.hypot(A, HP), TF = A / (1 + V), TB = A / (1 - V);
  const YEL = '#ffd60a', CY = '#22b8f0';
  /* a passenger car (O-Train red) centred at unit x xc */
  /* a short passenger car drawn exactly in the style of PotdArt.coach (frames-of-reference demo): body with a dark roof band, a stripe and a darker skirt,
     blue-glass windows with a glare streak, a white outline, two bogies of spoked wheels. (PotdArt.coach itself sizes its wheels for long coaches.)
     x = left end, y = the rail, w long, H tall, r wheel radius; wins: [[left, width], ...] in px from x */
  function shortCoach(c, x, y, w, H, r, wins, o = {}) {
    const A = window.PotdArt, body = o.col || '#c4513f', low = y - r * 2.2, roof = low - H, F = H * 0.78, lw = Math.max(1.2, H * 0.02);
    for (const q of [0.1, 0.66]) A.rbox(c, x + w * q, low - 3, w * 0.24, r * 1.4, 3, '#1f2a40', '#5d6d88', 1);
    const P = () => { c.beginPath(); c.roundRect(x, roof, w, H, 7); };
    P(); c.fillStyle = body; c.fill(); c.save(); P(); c.clip(); c.fillStyle = A.shade(body, -0.22); c.fillRect(x, roof, w, F * 0.06); c.fillStyle = o.stripe || '#f4ead6'; c.fillRect(x, roof + F + (H - F) * 0.36, w, Math.max(3, (H - F) * 0.14)); c.fillStyle = A.shade(body, -0.22); c.fillRect(x, low - (H - F) * 0.25, w, H); c.restore();
    for (const [a, v] of wins) { const l = x + a, t = roof + F * 0.2, h = F * 0.42; c.beginPath(); c.roundRect(l, t, v, h, 4); c.fillStyle = '#2b4169'; c.fill(); c.save(); c.clip(); c.fillStyle = '#3a5684'; c.beginPath(); c.moveTo(l + v * 0.2, t + h); c.lineTo(l + v * 0.42, t + h); c.lineTo(l + v * 0.72, t); c.lineTo(l + v * 0.5, t); c.closePath(); c.fill(); c.restore(); c.beginPath(); c.roundRect(l, t, v, h, 4); c.strokeStyle = '#5b6b84'; c.lineWidth = 1.2; c.stroke(); }
    P(); c.strokeStyle = '#f4f7fb'; c.lineWidth = lw; c.stroke();
    for (const q of [0.16, 0.3, 0.7, 0.84]) { const cx = x + w * q, cy = y - r; A.disc(c, cx, cy, r, '#27324a', '#a9b6ca', lw); c.beginPath(); for (let i = 0; i < 5; i++) { const t = (o.roll || 0) / r + i * A.TAU / 5; c.moveTo(cx, cy); c.lineTo(cx + r * 0.72 * Math.cos(t), cy + r * 0.72 * Math.sin(t)); } c.strokeStyle = '#8392ac'; c.lineWidth = 1.2; c.stroke(); }
    return { roof, low };
  }
  function car(c, E, xc) { /* the passenger car in O-Train red, 2.32 units long with its roof at YR and four windows */
    const { X, Y, k } = E, w = 2.32 * k, n = 4, g = w * 0.035, v = (w * 0.9 - g * (n - 1)) / n; shortCoach(c, X(xc - 1.16), Y(0), w, (YR - 0.4) * k, 0.12 * k, Array.from({ length: n }, (_, i) => [w * 0.05 + i * (v + g), v]), { roll: xc * k });
  }
  /* a detector box with two lamps (back, front) centred at pixel (x, y); lit lamps show the order the flashes arrived in */
  function det(c, E, x, y, nb, nf, col) {
    const K = E.K, r = E.nar ? 8.5 : 10, d = r + 3, w = 2 * d + 2 * r + 6, h = 2 * r + 8;
    K.box(c, x - w / 2, y - h / 2, w, h, '#24344f', col, 1.8);
    for (const [n, s] of [[nb, -1], [nf, 1]]) { if (n) { K.disc(c, x + s * d, y, r, '#ffd60a', K.EDGE, 1.4); c.fillStyle = '#0f1520'; c.font = '800 12px "Hanken Grotesk",system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(n, x + s * d, y + 1); } else K.disc(c, x + s * d, y, r, '#16213a', '#56627a', 1.4); }
    return h;
  }
  function bolt(c, E, x, y0, y1, a) {
    const K = E.K, n = 6, pts = []; for (let i = 0; i <= n; i++) { const u = i / n; pts.push([x + (i % 2 ? 1 : -1) * (i === 0 || i === n ? 0 : (E.nar ? 7 : 10)) * (0.6 + 0.6 * K.sd(i + x)), y0 + (y1 - y0) * u]); }
    c.save(); c.globalAlpha = a; K.line(c, pts, K.INK, E.nar ? 6 : 7); K.line(c, pts, '#fff2a8', E.nar ? 3 : 3.6); c.restore();
  }
  Potd.add({
    id: 'sph4u-11-lightning-train', course: 'SPH4U', ch: 11, diff: 5, title: 'Lightning at both ends',
    q: 'For a passenger at the train’s middle, which strike comes first?', lede: 'For someone on the platform, lightning hits both ends of the moving train at the same time.',
    picks: [{ a: 'B', label: 'Back first' }, { a: 'S', label: 'Same time' }, { a: 'F', label: 'Front first' }], right: 'F',
    ok: 'Right! The front strike happens first.', no: 'Not quite. The front strike happens first.',
    mis: 'Events at the same time for one observer are not for all.', why: 'For the passenger, both flashes travel half the train at c, and the front one arrives first, so the front strike came first.',
    aria: 'At night by the Ottawa River, a train car moves right at 0.5c. Two lightning bolts hit its front and back ends. A light detector sits on the roof at the car’s middle, and another sits on a pole by the track, halfway between the strikes.',
    view: { x: [-2.0, 3.3], y: [-0.95, 4.8] }, T: TT, rate: 0.55, hold: 1.4, note: '', slow: 'Light slowed down',
    still(c, E) {
      const K = E.K, { W, H, nar, k, X, Y } = E, top = Y(0.05), bot = Y(-0.3);
      K.night(c, E, { fb: Y(1.5), river: top, moon: [W * (nar ? 0.12 : 0.1), nar ? 40 : 50], clouds: [[nar ? 0.76 : 0.5, nar ? 30 : 34, nar ? 0.36 : 0.52, 1, 1], [0.86, nar ? 112 : 132, nar ? 0.3 : 0.46, 2, 0]] });
      c.fillStyle = '#2a3242'; c.fillRect(0, top, W, bot - top + 2); K.line(c, [[0, top], [W, top]], K.INK, 1.3);
      c.strokeStyle = '#4a5468'; c.lineWidth = Math.max(2, 0.08 * k); c.beginPath(); for (let x = 4; x < W; x += 0.5 * k) { c.moveTo(x, Y(0.0) + 1); c.lineTo(x, Y(-0.2)); } c.stroke();
      K.line(c, [[0, Y(0)], [W, Y(0)]], '#8fa2c2', 2.4);
      const pt = Y(-0.32); c.fillStyle = '#56627a'; c.fillRect(0, pt, W, H - pt); K.line(c, [[0, pt], [W, pt]], K.INK, 1.4); c.fillStyle = '#6b7891'; c.fillRect(0, pt + 1, W, 3);
      K.line(c, [[0, pt + (nar ? 8 : 11)], [W, pt + (nar ? 8 : 11)]], 'rgba(214,190,110,.55)', 2);
      /* the platform detector's pole stands by the track, halfway between the strike points (the car passes in front of it) */
      K.box(c, X(0) - 0.05 * k, Y(YR + HP), 0.1 * k, Y(0.05) - Y(YR + HP), '#3a4b68');
    },
    frame(c, E, S) {
      const K = E.K, { X, Y, k, nar, W, H } = E, t = S.st === 'ask' ? 0 : S.t, xc = V * t;
      /* scorch marks where each bolt struck, fixed to the ground */
      if (S.st !== 'ask') for (const s of [-1, 1]) { c.save(); c.globalAlpha = Math.min(1, t / 0.15); c.fillStyle = '#1a1410'; c.beginPath(); c.ellipse(X(s * A), Y(-0.1), 0.16 * k, 0.05 * k, 0, 0, K.TAU); c.fill(); c.strokeStyle = '#ff9f43'; c.lineWidth = 1.2; c.stroke(); c.restore(); }
      car(c, E, xc);
      /* the flashes, spreading at c from the strike points */
      if (t > 0) { c.save(); c.beginPath(); c.rect(0, 0, W, Y(0.05)); c.clip(); for (const s of [-1, 1]) { c.globalAlpha = 0.85 * Math.max(0.25, 1 - t / 3.2); c.strokeStyle = '#fff2a8'; c.lineWidth = 2; c.beginPath(); c.arc(X(s * A), Y(YR), t * k, 0, K.TAU); c.stroke(); } c.restore(); }
      const hp = nar ? 13 : 15, dy = hp / k, q = Math.sqrt(4 * A * A * V * V + 4 * (1 - V * V) * (A * A + dy * dy)), tf = (q - 2 * A * V) / (2 * (1 - V * V)), tb = (q + 2 * A * V) / (2 * (1 - V * V));
      const pb = t >= DP - 1e-6 ? '1' : '', pf = pb, qf = t >= tf - 1e-6 ? '1' : '', qb = t >= tb - 1e-6 ? '2' : '';
      const h1 = det(c, E, X(0), Y(YR + HP), pb, pf, CY); K.txt(c, E, 'Platform', X(0), Y(YR + HP) - h1 / 2 - 4, { a: 'center', b: 'bottom', c: '#8fdcff' });
      const yq = Y(YR) - hp, h2 = det(c, E, X(xc), yq, qb, qf, YEL); K.txt(c, E, 'Passenger', X(xc), yq - h2 / 2 - 4, { a: 'center', b: 'bottom', c: '#ffe680' });
      /* the bolts, bright at the strike and fading */
      const a = S.st === 'ask' ? 1 : Math.max(0, 1 - t / 0.35); if (a > 0) for (const s of [-1, 1]) bolt(c, E, X(s * A), -4, Y(YR) + 1, a);
      /* the car's velocity, under its body */
      const ay = Y(-0.62), ax = X(xc + 0.3); K.arrow(c, ax, ay, ax + 0.75 * k, ay, '#3ddc84', nar ? 2.5 : 3); K.txt(c, E, '0.5c', ax - 6, ay, { a: 'right' });
    },
  });
}
