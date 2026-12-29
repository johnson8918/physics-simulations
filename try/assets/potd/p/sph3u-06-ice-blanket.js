/* sph3u-06-ice-blanket (puzzle of the day) */
/* SPH3U Ch 6: two equal ice cubes sit in a 22 °C room, one bare and one wrapped in a wool blanket. Heat flows from the warmer room into the colder ice.
   Wool traps air, a poor conductor, so it slows that flow. Shown as a time-lapse of 60 min: the bare cube melts completely while the wrapped one loses only a fifth of its mass
   (an illustration of a much slower heat flow, not a measured rate). */
{
  const K = Potd.kit, MIN = 60;
  Potd.add({
    id: 'sph3u-06-ice-blanket', course: 'SPH3U', ch: 6, diff: 4, title: 'Ice in a wool blanket',
    q: 'How does the wrapped ice cube melt?', lede: 'Two equal ice cubes sit in a 22 °C room. One is wrapped in a wool blanket.',
    picks: [{ a: 'F', label: 'Faster' }, { a: 'S', label: 'Same rate' }, { a: 'L', label: 'Slower' }], right: 'L',
    ok: 'Right! The wrapped cube melts more slowly.', no: 'Not quite. The wrapped cube melts more slowly.',
    mis: 'A blanket makes no heat; it slows heat flow.', why: 'The room is warmer than the ice, so heat flows into it. Wool traps air and slows that flow, so the wrapped cube lasts longer.',
    aria: 'In a lab, two plates sit on a bench in a 22 °C room. The left plate holds a bare ice cube. The right plate holds an ice cube wrapped in a wool blanket.',
    view: { x: [0, 16], y: [0, 10.4] }, T: 1, rate: 0.25, hold: 1.6, note: 'Room at 22 °C', slow: 'Time-lapse',
    still(c, E) { const { X, Y, k } = E; K.lab(c, E); K.bench(c, E, Y(1.6), { legs: false });
      /* a ceramic plate seen a little from above: a foot, a rim, a shallow well, a light glint */
      for (const x of [4.2, 11.6]) { const cx = X(x), cy = Y(1.75), rx = 2.4 * k, ry = 0.28 * k; c.fillStyle = '#6f7f99'; c.beginPath(); c.ellipse(cx, cy + ry * 0.45, rx * 0.62, ry * 0.7, 0, 0, K.TAU); c.fill();
        c.beginPath(); c.ellipse(cx, cy, rx, ry, 0, 0, K.TAU); c.fillStyle = '#d5deea'; c.fill(); c.strokeStyle = K.INK; c.lineWidth = 1.3; c.stroke();
        c.beginPath(); c.ellipse(cx, cy + ry * 0.08, rx * 0.68, ry * 0.62, 0, 0, K.TAU); c.fillStyle = '#b4c1d3'; c.fill(); c.strokeStyle = 'rgba(80,96,122,.55)'; c.lineWidth = 1; c.stroke();
        c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 1.4; c.beginPath(); c.ellipse(cx, cy, rx * 0.86, ry * 0.8, 0, Math.PI * 1.08, Math.PI * 1.42); c.stroke(); } },
    frame(c, E, S) {
      const { X, Y, nar, k } = E, go = S.st !== 'ask', u = go ? S.t : 0, now = S.now, base = Y(1.85);
      const cube = (x, m) => { const s = 1.9 * k * Math.sqrt(Math.max(0, m)), w = 2.2 * k * Math.sqrt(1 - m * 0.999) + (m < 1 ? 0.4 * k : 0);
        if (m < 1) { c.beginPath(); c.ellipse(X(x), base - 2, Math.max(4, w), Math.max(2, w * 0.13), 0, 0, K.TAU); c.fillStyle = 'rgba(90,160,230,.6)'; c.fill(); }
        if (s > 2) PotdArt.iceCube(c, X(x), base - s / 2, s, { melt: (1 - m) * 0.8 }); };
      /* heat flowing in from the room: strong into the bare cube, faint into the blanket */
      const flow = (x, n, a, L0, stop) => { for (let i = 0; i < n; i++) { const ang = Math.PI * (0.15 + 0.7 * i / (n - 1)), q = ((now * 0.8) + i * 0.37) % 1, R0 = stop + L0, R = R0 - q * L0 * 0.4, cx = X(x), cy = base - 1 * k; c.globalAlpha = a * (0.5 + 0.5 * Math.sin(q * Math.PI)); K.arrow(c, cx - Math.cos(ang) * R, cy - Math.sin(ang) * R, cx - Math.cos(ang) * stop, cy - Math.sin(ang) * stop, '#ff9f43', nar ? 2 : 2.6); c.globalAlpha = 1; } };
      const mb = 1 - u, mw = 1 - 0.2 * u;
      cube(4.2, mb); if (go && mb > 0.02) flow(4.2, 5, 1, (nar ? 0.9 : 1.1) * k, 1.6 * k);
      /* the blanket over the right cube; it lifts away at the end to show what is left */
      const off = S.after > 0 ? K.clamp(S.after * 1.4, 0, 1) : 0; cube(11.6, mw);
      c.save(); c.globalAlpha = 1 - off * 0.85; c.translate(0, -off * 2.3 * k);
      const l = X(11.6) - 1.55 * k, r = X(11.6) + 1.55 * k, top = base - 2.5 * k;
      const drape = () => { c.beginPath(); c.moveTo(l - 0.35 * k, base); c.quadraticCurveTo(l - 0.1 * k, top + 0.2 * k, X(11.6), top); c.quadraticCurveTo(r + 0.1 * k, top + 0.2 * k, r + 0.35 * k, base); c.closePath(); };
      /* a fringe of wool tassels along the hem */
      c.strokeStyle = '#d98a5a'; c.lineWidth = 1.6; c.beginPath(); for (let x = l - 0.25 * k; x < r + 0.3 * k; x += 0.22 * k) { c.moveTo(x, base - 2); c.lineTo(x + 1, base + 0.25 * k); } c.stroke();
      drape(); c.fillStyle = '#a8473a'; c.fill(); c.save(); c.clip(); c.fillStyle = 'rgba(60,15,15,.28)'; c.fillRect(X(11.6) + 0.55 * k, top - 4, 2 * k, base - top + 8); c.fillStyle = 'rgba(255,210,170,.16)'; c.fillRect(l - k, top - 4, 0.9 * k + (X(11.6) - l) * 0.3, base - top + 8);
      c.strokeStyle = 'rgba(232,170,110,.75)'; c.lineWidth = 3; c.beginPath(); for (let i = -4; i <= 4; i++) { const x = X(11.6) + i * 0.6 * k; c.moveTo(x, top - 4); c.lineTo(x, base + 4); } for (let j = 1; j < 5; j++) { const y = top + j * 0.55 * k; c.moveTo(l - k, y); c.lineTo(r + k, y); } c.stroke();
      c.strokeStyle = 'rgba(60,20,20,.35)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(X(11.6) - 0.5 * k, top + 0.3 * k); c.quadraticCurveTo(X(11.6) - 0.8 * k, base - k, X(11.6) - 0.6 * k, base); c.moveTo(X(11.6) + 0.7 * k, top + 0.5 * k); c.quadraticCurveTo(X(11.6) + 0.9 * k, base - k, X(11.6) + 0.8 * k, base); c.stroke(); c.restore();
      drape(); c.strokeStyle = '#f4f7fb'; c.lineWidth = 1.6; c.stroke(); c.restore();
      if (go && off === 0) flow(11.6, 5, 0.35, (nar ? 0.6 : 0.7) * k, 2.9 * k);
      K.txt(c, E, 'Bare', X(4.2), Y(0.85), { a: 'center', s: nar ? 12 : 14, c: '#b9c6da' }); K.txt(c, E, 'Wool blanket', X(11.6), Y(0.85), { a: 'center', s: nar ? 12 : 14, c: '#b9c6da' });
      K.txt(c, E, 't = ' + Math.round(u * MIN) + ' min', E.W - 12, 10, { a: 'right', b: 'top' });
    },
  });
}
