/* sph3u-02-thirty-sixty (puzzle of the day) */
/* SPH3U Ch 2: the same launcher fires at the same speed at 30 degrees, then at 60 degrees, on a level lawn. Which goes farther?
   Numbers: 14 m/s, g = 9.81 m/s^2, launched and landing at the same height. Range = v^2 sin(2 theta) / g = 17.3 m for both.
   30 degrees: 1.43 s in the air, 2.50 m high. 60 degrees: 2.47 s in the air, 7.49 m high. Between shots the launcher turns in 0.5 s. */
{
  const G = 9.81, V = 14, D = Math.PI / 180, ANG = [30 * D, 60 * D], TF = ANG.map(a => 2 * V * Math.sin(a) / G), RANGE = V * V * Math.sin(60 * D) / G;
  const PAUSE = 0.35, TURN = 0.5, S2 = TF[0] + PAUSE + TURN, T = S2 + TF[1], COL = ['#ffd60a', '#22b8f0'];
  const at = (i, q) => { q = Math.max(0, Math.min(q, TF[i])); return [V * Math.cos(ANG[i]) * q, V * Math.sin(ANG[i]) * q - G * q * q / 2]; };
  Potd.add({
    id: 'sph3u-02-thirty-sixty', course: 'SPH3U', ch: 2, diff: 5, title: 'Fired at 30° or 60°',
    q: 'Which shot lands farther away?', lede: 'The launcher fires at the same speed twice on level ground, once at 30° and once at 60°.',
    picks: [{ a: '30', label: '30°', dot: COL[0] }, { a: '60', label: '60°', dot: COL[1] }, { a: 'S', label: 'Same distance' }], right: 'S',
    ok: 'Right! They land in the same spot.', no: 'Not quite. They land in the same spot.',
    mis: 'A higher shot isn’t always a longer shot.', why: 'At 60° the ball stays up longer but moves sideways slower, and at 30° it is the reverse, so the two balance out.',
    aria: 'At night on a lawn by the Rideau River, a launcher sits on the grass. A yellow line marks a 30 degree aim and a blue line marks a 60 degree aim. The ball will be fired at the same speed each time.',
    view: { x: [-2.4, 20.6], y: [-2.6, 11.6], nar: { x: [-1.9, 19.9], y: [-2.6, 13.6] } }, T, rate: 0.7, hold: 1.4,
    setup(E) { E.h0 = (E.r + 3) / E.k; },
    still(c, E) {
      const K = E.K, { W, nar, k, X, Y } = E, gy = Y(0);
      K.night(c, E, { fb: Y(2.3), river: gy, moon: [W * (nar ? 0.85 : 0.87), nar ? 36 : 44], clouds: [[0.42, nar ? 34 : 36, nar ? 0.4 : 0.6, 1, 1], [0.12, nar ? 104 : 120, nar ? 0.3 : 0.46, 2, 0]] });
      K.lawn(c, E, gy); K.pine(c, X(-1.6), gy + 1, Math.max(k * 3.8, nar ? 60 : 0) / 44); K.bush(c, X(19.8), gy + 1, nar ? 0.8 : 1.1);
    },
    frame(c, E, S) {
      const K = E.K, { X, Y, r, nar, h0, W, k } = E, going = S.st !== 'ask', t = going ? S.t : 0, P = (i, q) => { const [a, b] = at(i, q); return [X(a), Y(h0 + b)]; }, gy = Y(0);
      /* the launcher's angle: 30 degrees, turning to 60 degrees after the first ball lands */
      const ang = t < TF[0] + PAUSE ? ANG[0] : t < S2 ? ANG[0] + (ANG[1] - ANG[0]) * K.clamp((t - TF[0] - PAUSE) / TURN, 0, 1) : ANG[1];
      /* before: the two aims, as short dashed rays with their angles */
      if (!going) { const L = nar ? 74 : 104; for (let i = 0; i < 2; i++) { const a = ANG[i], x0 = X(0), y0 = Y(h0); K.line(c, [[x0, y0], [x0 + Math.cos(a) * L, y0 - Math.sin(a) * L]], i ? 'rgba(34,184,240,.85)' : 'rgba(255,214,10,.85)', 2, [6, 5]);
        K.txt(c, E, i ? '60°' : '30°', x0 + Math.cos(a) * (L + 18), y0 - Math.sin(a) * (L + 18), { a: 'center', c: COL[i] }); } }
      /* the range bar under the lawn edge, once the first ball is down */
      if (going && t >= TF[0]) { const y = gy + (nar ? 18 : 22), x1 = X(RANGE); c.globalAlpha = K.clamp((t - TF[0]) * 4, 0, 1); K.line(c, [[X(0), y], [x1, y]], '#ffd60a', 2); K.line(c, [[X(0), y - 6], [X(0), y + 6]], '#ffd60a', 2); K.line(c, [[x1, y - 6], [x1, y + 6]], '#ffd60a', 2);
        K.txt(c, E, (t >= T - 1e-6 ? 'both ' : '') + RANGE.toFixed(1) + ' m', (X(0) + x1) / 2, y + (nar ? 15 : 18), { a: 'center' }); c.globalAlpha = 1; }
      /* each flight leaves a dotted trail every 0.1 s */
      if (going) for (let i = 0; i < 2; i++) { const q0 = i ? t - S2 : t; for (let s = 0.1; s <= q0 + 1e-9 && s < TF[i]; s += 0.1) { const [x, y] = P(i, s); K.disc(c, x, y, nar ? 3 : 3.6, COL[i], K.INK, 1); } }
      K.launcher(c, E, X(0), Y(h0), ang);
      /* the first ball: in the cup, flying, then resting faint where it landed; the second ball appears in the cup as the launcher turns */
      const q1 = t, [x1, y1] = P(0, q1); K.ball(c, E, x1, y1, COL[0], '', going && t > TF[0] + 0.05 ? 0.5 : 1);
      if (going && t > TF[0] + PAUSE) { const [x2, y2] = t < S2 ? [X(0), Y(h0)] : P(1, t - S2); K.ball(c, E, x2, y2, COL[1]); }
      if (S.after >= 0) { const x = X(RANGE); for (let i = 0; i < 2; i++) { const p = K.clamp((S.after - i * 0.15) / 0.8, 0, 1); if (p <= 0 || p >= 1) continue; c.globalAlpha = 1 - p; c.strokeStyle = '#d6ecff'; c.lineWidth = 2; c.beginPath(); c.ellipse(x, gy + 1, r + k * 0.5 * p, (r + k * 0.5 * p) * 0.2, 0, 0, K.TAU); c.stroke(); c.globalAlpha = 1; } }
      /* the time for the ball now in the air */
      if (going) { const i = t < S2 ? 0 : 1, q = Math.min(i ? t - S2 : t, TF[i]); K.txt(c, E, 't = ' + q.toFixed(2) + ' s', W - 12, 10, { a: 'right', b: 'top' }); }
    },
  });
}
