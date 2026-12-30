/* sph4u-11-light-clock (puzzle of the day) */
/* SPH4U Ch 11: a light clock (mirrors 1.0 unit apart) rides a train at v = 0.6c past an identical clock on the platform. Seen from the platform.
   Units: c = 1 unit per time unit. Platform clock: up 1, down 1, so one tick every 2.0.
   Train clock seen from the platform: the light zigzags at c and its upward part is c·√(1 − 0.6²) = 0.8c, so one tick every 2.0 / 0.8 = 2.5,
   which is γ·2.0 with γ = 1/√(1 − 0.6²) = 1.25. Shown for T = 10: platform 5 ticks, train 4 ticks; the train moves 0.6 × 10 = 6.0 units.
   Light is slowed down a great deal for the eye. */
{
  const V = 0.6, G = 1 / Math.sqrt(1 - V * V), L = 1, X0 = 0.25, XP = 8.45, YB = 0.86, TT = 10;
  const tri = (t, per) => { const u = (t / per) % 1; return u < 0.5 ? 2 * u : 2 - 2 * u; };
  const YEL = '#ffd60a', CY = '#22b8f0';
  /* the two mirrors of a light clock centred at pixel x, from unit heights YB to YB + L */
  function mirrors(c, E, px) { const K = E.K, { Y, k, nar } = E, w = 0.27 * k, g = nar ? 4 : 5; K.box(c, px - w, Y(YB) + g, 2 * w, 4, '#cfd8e6', K.INK, 1); K.box(c, px - w, Y(YB + L) - g - 4, 2 * w, 4, '#cfd8e6', K.INK, 1); }
  /* a passenger car (O-Train red) centred at unit x xc, with a big window that shows its light clock */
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
  function car(c, E, xc) { /* the passenger car in O-Train red, with the light clock's dark case set into its middle between two side windows */
    const A = window.PotdArt, { X, Y, k } = E, w = 2.32 * k; shortCoach(c, X(xc - 1.16), Y(0), w, 1.84 * k, 0.12 * k, [[w * 0.05, w * 0.15], [w * 0.8, w * 0.15]], { roll: xc * k });
    A.rbox(c, X(xc - 0.62), Y(2.0), 1.24 * k, 1.36 * k, 4, '#16213a', '#5b6b84', 2); A.rbox(c, X(xc - 0.62) + 2, Y(2.0) + 2, 1.24 * k - 4, 1.36 * k - 4, 3, null, 'rgba(244,247,251,.45)', 1);
  }
  Potd.add({
    id: 'sph4u-11-light-clock', course: 'SPH4U', ch: 11, diff: 3, title: 'A light clock on a train',
    q: 'From the platform, how does the train’s clock tick?', lede: 'Each clock ticks once per round trip of light between its two mirrors, and the train passes at 0.6c.',
    picks: [{ a: 'S', label: 'Slower' }, { a: 'E', label: 'Same rate' }, { a: 'F', label: 'Faster' }], right: 'S',
    ok: 'Right! It ticks slower.', no: 'Not quite. It ticks slower.',
    mis: 'A moving clock does not keep the same time.', why: 'Seen from the platform, the train’s light zigzags a longer path at the same speed c, so each tick takes γ = 1.25 times longer.',
    aria: 'At night by the Ottawa River, a train car passes a platform at 0.6c. In its big window is a light clock: a pulse of light between two mirrors. An identical light clock stands on a post on the platform.',
    view: { x: [-1.05, 9.25], y: [-1.25, 4.4] }, T: TT, rate: 1.7, hold: 1.4, note: '', slow: 'Light slowed down',
    still(c, E) {
      const K = E.K, { W, H, nar, k, X, Y } = E, top = Y(0.05), bot = Y(-0.3);
      K.night(c, E, { fb: Y(1.55), river: top, moon: [W * 0.38, nar ? 34 : 44], clouds: [[0.64, nar ? 74 : 86, nar ? 0.34 : 0.5, 2, 0], [0.12, nar ? 50 : 62, nar ? 0.32 : 0.5, 1, 1]] });
      /* the track bed and rail, then the platform in front with its edge line */
      c.fillStyle = '#2a3242'; c.fillRect(0, top, W, bot - top + 2); K.line(c, [[0, top], [W, top]], K.INK, 1.3);
      c.strokeStyle = '#4a5468'; c.lineWidth = Math.max(2, 0.08 * k); c.beginPath(); for (let x = 4; x < W; x += 0.5 * k) { c.moveTo(x, Y(0.0) + 1); c.lineTo(x, Y(-0.2)); } c.stroke();
      K.line(c, [[0, Y(0)], [W, Y(0)]], '#8fa2c2', 2.4);
      const pt = Y(-0.32); c.fillStyle = '#56627a'; c.fillRect(0, pt, W, H - pt); K.line(c, [[0, pt], [W, pt]], K.INK, 1.4); c.fillStyle = '#6b7891'; c.fillRect(0, pt + 1, W, 3);
      K.line(c, [[0, pt + (nar ? 8 : 11)], [W, pt + (nar ? 8 : 11)]], 'rgba(214,190,110,.55)', 2);
      c.strokeStyle = '#47526a'; c.lineWidth = 1; c.beginPath(); for (let x = 20; x < W; x += nar ? 44 : 64) { c.moveTo(x, pt + (nar ? 14 : 18)); c.lineTo(x - 10, H); } c.stroke();
      /* the platform clock: a post and a dark case the same size as the train's window */
      { const A = window.PotdArt; A.rbox(c, X(XP) - 0.06 * k, Y(0.62), 0.12 * k, Y(-0.62) - Y(0.62), 2, '#8b9ab3', '#d6dfec', 1); A.rbox(c, X(XP) - 0.3 * k, Y(-0.62), 0.6 * k, 0.12 * k, 2, '#46556e', '#a9b8ce', 1.2); /* a steel post on a base plate */
        A.rbox(c, X(XP - 0.42), Y(2.0), 0.84 * k, 1.38 * k, 4, '#16213a', '#5b6b84', 2); A.rbox(c, X(XP - 0.42) + 2, Y(2.0) + 2, 0.84 * k - 4, 1.38 * k - 4, 3, null, 'rgba(244,247,251,.45)', 1); }
      mirrors(c, E, X(XP));
    },
    frame(c, E, S) {
      const K = E.K, { X, Y, k, nar, W } = E, t = S.st === 'ask' ? 0 : S.t, xc = X0 + V * t, pr = nar ? 3.6 : 4.6;
      /* the train light's path as seen from the platform: a zigzag left behind as the car moves. It is drawn behind the car (the car's red body and side windows
         cover it), then again clipped to the clock's case, so it shows only through the case and in the open air behind the car */
      const zig = () => { if (t > 0) { const pts = []; for (let q = 0; q < t; q += 0.04) pts.push([X(X0 + V * q), Y(YB + L * tri(q, 2 * G))]); pts.push([X(xc), Y(YB + L * tri(t, 2 * G))]); K.line(c, pts, 'rgba(255,214,10,.75)', 1.8); } };
      zig(); car(c, E, xc);
      c.save(); c.beginPath(); c.rect(X(xc - 0.62) + 2, Y(2.0) + 2, 1.24 * k - 4, 1.36 * k - 4); c.clip(); zig(); c.restore(); mirrors(c, E, X(xc));
      if (t > 0) { const pts = []; for (let q = 0; q < Math.min(t, 2); q += 0.04) pts.push([X(XP), Y(YB + L * tri(q, 2))]); K.line(c, pts, 'rgba(34,184,240,.6)', 1.8); }
      K.disc(c, X(xc), Y(YB + L * tri(t, 2 * G)), pr, YEL, K.INK, 1.2); K.disc(c, X(XP), Y(YB + L * tri(t, 2)), pr, CY, K.INK, 1.2);
      /* the train's velocity above its roof */
      const ay = Y(2.62), ax = X(xc - 0.05); K.arrow(c, ax, ay, ax + 0.95 * k, ay, '#3ddc84', nar ? 2.5 : 3); K.txt(c, E, '0.6c', ax - 6, ay, { a: 'right' });
      /* tick counts */
      const nt = Math.floor(t / (2 * G) + 1e-9), np = Math.floor(t / 2 + 1e-9), fs = nar ? 13 : 15;
      K.txt(c, E, 'Train clock: ' + nt + (nt === 1 ? ' tick' : ' ticks'), W - 12, 10, { a: 'right', b: 'top', c: '#ffe680' });
      K.txt(c, E, 'Platform clock: ' + np + (np === 1 ? ' tick' : ' ticks'), W - 12, 10 + fs + 8, { a: 'right', b: 'top', c: '#8fdcff' });
    },
  });
}
