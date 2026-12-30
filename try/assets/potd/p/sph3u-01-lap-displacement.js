/* sph3u-01-lap-displacement (puzzle of the day) */
/* SPH3U Ch 1: a runner (the yellow dot) does one lap of a 400 m track and stops at the start line. Displacement?
   Numbers: a standard track in lane 1, measured 0.3 m out from the kerb: two straights of 84.39 m and two bends of radius 36.80 m,
   2 × 84.39 + 2π × 36.80 = 400.0 m. Constant pace; the lap plays in 6 s. Displacement is the straight line from the start line to the dot,
   in true metres (the picture is the track seen from above at an angle, squashed to 0.55 front to back). */
{
  const LS = 84.39 / 2, RB = 36.8, LAP = 4 * LS + 2 * Math.PI * RB, TT = 6, SQ = 0.55;
  /* where the runner is after running u metres, counterclockwise from the middle of the near straight: [x, y] in metres, y away from us */
  const at = u => {
    u = ((u % LAP) + LAP) % LAP; const arc = Math.PI * RB;
    if (u < LS) return [u, -RB]; u -= LS;
    if (u < arc) { const a = -Math.PI / 2 + u / RB; return [LS + RB * Math.cos(a), RB * Math.sin(a)]; } u -= arc;
    if (u < 2 * LS) return [LS - u, RB]; u -= 2 * LS;
    if (u < arc) { const a = Math.PI / 2 + u / RB; return [-LS + RB * Math.cos(a), RB * Math.sin(a)]; } u -= arc;
    return [-LS + u, -RB];
  };
  Potd.add({
    id: 'sph3u-01-lap-displacement', course: 'SPH3U', ch: 1, diff: 1, title: 'One lap of the track',
    q: 'What is the runner’s displacement?', lede: 'The yellow dot is a runner who does one lap of a 400 m track and stops at the start line.',
    picks: [{ a: 'Z', label: 'Zero' }, { a: 'H', label: '200 m' }, { a: 'F', label: '400 m' }], right: 'Z',
    ok: 'Right! It is zero. The distance is 400 m.', no: 'Not quite. It is zero. The distance is 400 m.',
    mis: 'Displacement is not the same as distance.', why: 'Displacement is the straight-line change in position from start to finish. Ending at the start makes it zero.',
    aria: 'At night, a 400 m running track on a field, seen from above at an angle, with the start line on the near straight. A yellow dot marks the runner on the start line.',
    view: { x: [0, 1], y: [0, 1] }, T: TT, rate: 1, hold: 1.4, note: '', slow: '',
    setup(E) { const { W, H, nar } = E, s = Math.min((W - (nar ? 28 : 60)) / (2 * (LS + RB + 6)), (H * 0.6) / (2 * (RB + 6) * SQ)); E.s = s; E.cx = W / 2; E.cy = H * (nar ? 0.62 : 0.6); E.p = ([x, y]) => [E.cx + x * s, E.cy - y * s * SQ]; },
    still(c, E) {
      const K = E.K, { W, H, nar, s } = E, gy = E.cy - (RB + 12) * s * SQ;
      K.night(c, E, { fb: gy, river: gy, moon: [W * 0.08, nar ? 68 : 62], clouds: [[0.36, nar ? 34 : 34, nar ? 0.36 : 0.5, 1, 1]] });
      K.lawn(c, E, gy, { edge: false });
      /* the track (PotdArt.track): six lanes, the kerb 0.3 m inside the runner's line, the field with its markings and the chequered start line */
      const lw = 1.22 * 8 / 6, K0 = RB - 0.3, TO = K0 + 6 * lw; PotdArt.track(c, E.cx, E.cy, 2 * LS * s, K0 * s, { sq: SQ, lanes: 6, lw: lw * s });
      K.txt(c, E, 'Start', E.cx, E.p([0, -TO])[1] + (nar ? 11 : 13), { a: 'center', s: nar ? 12 : 13, w: 600 });
      K.bush(c, W * 0.06, gy + 2, nar ? 0.5 : 0.7); K.bush(c, W * 0.95, gy + 2, nar ? 0.5 : 0.7);
    },
    frame(c, E, S) {
      const K = E.K, { nar, r } = E, u = S.st === 'ask' ? 0 : LAP * Math.min(S.t, TT) / TT, p0 = E.p(at(0)), q = at(u), pq = E.p(q);
      /* the path run so far (the distance), then the straight line from start to runner (the displacement) */
      if (u > 0) { const pts = []; for (let w = 0; w <= u; w += 2) pts.push(E.p(at(w))); pts.push(pq); K.line(c, pts, 'rgba(255,214,10,.85)', 3); }
      const dx = q[0], dy = q[1] + RB, dd = Math.hypot(dx, dy);
      if (S.st !== 'ask' && dd > 2.5) { const L = Math.hypot(pq[0] - p0[0], pq[1] - p0[1]); if (L > 14) K.arrow(c, p0[0], p0[1], pq[0] - (pq[0] - p0[0]) / L * (r * 0.75 + 2), pq[1] - (pq[1] - p0[1]) / L * (r * 0.75 + 2), '#22b8f0', nar ? 2.4 : 3); }
      K.ball(c, E, pq[0], pq[1], '#ffd60a', '', 1, r * 0.75);
      const R = E.W - 12, gap = nar ? 18 : 21; K.txt(c, E, 'Distance = ' + Math.round(u) + ' m', R, 10, { a: 'right', b: 'top', c: '#ffd60a' });
      K.txt(c, E, 'Displacement = ' + (S.st === 'ask' ? '?' : Math.round(S.st === 'done' ? 0 : dd) + ' m'), R, 10 + gap, { a: 'right', b: 'top', c: '#22b8f0' });
    },
  });
}
