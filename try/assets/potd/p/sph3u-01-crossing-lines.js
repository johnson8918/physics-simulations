/* sph3u-01-crossing-lines (puzzle of the day) */
/* SPH3U Ch 1: two cars' lines cross on a position-time graph. Same speed there?
   Numbers: car A (yellow) d = 10 m + (2 m/s)t, car B (cyan) d = (7 m/s)t, both driving right. They meet at t = 2.0 s, d = 14 m.
   At t = 4.0 s A is at 18 m and B at 28 m. The answer holds 0.6 s at the crossing. Road and graph both run 0 to 36 m. */
{
  const AX = '#cfd8e6', TK = '#aab6c8', TC = 2, PZ = 0.6, TE = 4, DM = 36, VA = 2, VB = 7;
  const dA = t => 10 + VA * t, dB = t => VB * t, phys = t => (t < TC ? t : t < TC + PZ ? TC : Math.min(TE, t - PZ));
  /* the graph kit shared by the Ch 1 graph puzzles: a calm panel, white-ish axes with arrow tips, italic symbols */
  const F = (E, w, s) => `${w} ${s || (E.nar ? 13 : 15)}px "Hanken Grotesk",system-ui`;
  function axl(c, E, s, u, x, y) { c.font = F(E, 'italic 700'); const w1 = c.measureText(s).width; E.K.txt(c, E, s, x, y, { w: 'italic 700' }); E.K.txt(c, E, ' (' + u + ')', x + w1 + 2, y, { w: 600 }); }
  function panel(c, l, t, r, b) { c.beginPath(); c.roundRect(l, t, r - l, b - t, 10); c.fillStyle = 'rgba(140,170,220,.06)'; c.fill(); c.strokeStyle = 'rgba(140,170,220,.24)'; c.lineWidth = 1.2; c.stroke(); }
  function axes(c, E, g) {
    const K = E.K;
    for (const [v, s] of g.xt) { const x = g.x(v); K.line(c, [[x, g.z - 3], [x, g.z + 3]], AX, 1.2); K.txt(c, E, s, x, g.z + (g.xa || 13), { a: 'center', s: 12, w: 600, c: TK }); }
    for (const [v, s] of g.yt) { const y = g.y(v); K.line(c, [[g.l - 3, y], [g.l + 3, y]], AX, 1.2); K.txt(c, E, s, g.l - 7, y, { a: 'right', s: 12, w: 600, c: TK }); }
    K.line(c, [[g.l, g.b], [g.l, g.t - 5]], AX, 1.6); K.poly(c, [[g.l, g.t - 13], [g.l - 4.5, g.t - 4], [g.l + 4.5, g.t - 4]], AX);
    K.line(c, [[g.l, g.z], [g.r + 5, g.z]], AX, 1.6); K.poly(c, [[g.r + 13, g.z], [g.r + 4, g.z - 4.5], [g.r + 4, g.z + 4.5]], AX);
    axl(c, E, g.ys, g.yu, g.l + 11, g.t - 9); axl(c, E, g.xs, g.xu, g.r + 18, g.z);
  }
  /* the motion-graphs demo's road from the side (scenery.js Road.back and Road.lane, fitted to a strip): dark roadside with hills,
     pines, leafy trees and a fence from row top down to row at, then the asphalt from at to bot with yellow dashes at the rows in dash */
  function road(c, E, l, r, top, at, bot, dash) {
    const K = E.K, sd = K.sd, k = Math.max(0.55, Math.min(1, (at - top) / 30)), f = at - 2;
    c.save(); c.beginPath(); c.rect(l, top, r - l, bot - top); c.clip();
    const g = c.createLinearGradient(0, top, 0, at); g.addColorStop(0, '#0e1930'); g.addColorStop(1, '#253a5c'); c.fillStyle = g; c.fillRect(l, top, r - l, at - top);
    for (const [y, amp, col, ph] of [[f - 9 * k, 9 * k, '#1f3252', 1.3], [f - 4 * k, 6 * k, '#1c3348', 4.1]]) { c.fillStyle = col; c.beginPath(); c.moveTo(l, at); for (let x = l; x <= r + 6; x += 6) c.lineTo(x, y - amp * (0.5 + 0.32 * Math.sin(x / 61 + ph) + 0.18 * Math.sin(x / 23 + 2 * ph))); c.lineTo(r, at); c.closePath(); c.fill(); }
    const pine = (a, s, col, rim) => { c.fillStyle = '#4d4038'; c.fillRect(a - 1.2 * s, f - 5 * s, 2.4 * s, 5 * s); for (const [b, h, w] of [[4, 15, 10], [12, 14, 8], [20, 13, 6]]) { c.beginPath(); c.moveTo(a - w * s, f - b * s); c.lineTo(a, f - (b + h) * s); c.lineTo(a + w * s, f - b * s); c.closePath(); c.fillStyle = col; c.fill(); if (rim) { c.strokeStyle = rim; c.lineWidth = 0.9; c.stroke(); } } };
    const leafy = (a, s) => { c.fillStyle = '#4d4038'; c.fillRect(a - 1.5 * s, f - 14 * s, 3 * s, 14 * s); c.fillStyle = '#264d42'; c.beginPath(); for (const [u, v, q] of [[-6, -18, 7.5], [6, -18, 7.5], [0, -26, 9]]) { c.moveTo(a + u * s + q * s, f + v * s); c.arc(a + u * s, f + v * s, q * s, 0, K.TAU); } c.fill(); c.strokeStyle = '#38655a'; c.lineWidth = 1; c.beginPath(); c.arc(a, f - 26 * s, 9 * s, Math.PI * 1.05, Math.PI * 1.75); c.stroke(); };
    for (let a = l + 2, i = 0; a < r; a += (7 + sd(i) * 9) * k, i++) pine(a, (0.3 + sd(i + 40) * 0.16) * k, '#1d3b40');
    for (let a = l + 40 * k, i = 0; a < r - 10; a += (88 + 40 * sd(i + 9)) * k, i++) i % 2 ? pine(a, 0.62 * k, '#24493f', '#3b6a5c') : leafy(a, 0.68 * k);
    c.fillStyle = '#234338'; c.fillRect(l, f - 1, r - l, at - f + 1);
    c.strokeStyle = '#5d6d86'; c.lineWidth = 1; c.beginPath(); for (let a = l + 5; a < r; a += 13 * k) { c.moveTo(a, f + 1); c.lineTo(a, f - 7 * k); } c.moveTo(l, f - 5.6 * k); c.lineTo(r, f - 5.6 * k); c.moveTo(l, f - 2.6 * k); c.lineTo(r, f - 2.6 * k); c.stroke();
    c.fillStyle = '#303b50'; c.fillRect(l, at, r - l, bot - at); c.fillStyle = '#6d7c95'; c.fillRect(l, at, r - l, 1.6); c.fillStyle = '#8c9ab1'; c.fillRect(l, bot - 1.6, r - l, 1.6);
    c.fillStyle = 'rgba(232,206,120,.75)'; for (const y of dash || []) for (let a = l + 8; a < r; a += E.nar ? 30 : 40) c.fillRect(a, y - 0.9, E.nar ? 15 : 20, 1.8);
    c.restore();
  }
  Potd.add({
    id: 'sph3u-01-crossing-lines', course: 'SPH3U', ch: 1, diff: 3, title: 'Where the lines cross',
    q: 'At the crossing, do the cars have the same speed?', lede: 'The graph shows the positions of two cars driving the same way on the road above.',
    picks: [{ a: 'Y', label: 'Yes' }, { a: 'C', label: 'Can’t tell' }, { a: 'N', label: 'No' }], right: 'N',
    ok: 'Right! Only their positions are the same there.', no: 'Not quite. Only their positions are the same there.',
    mis: 'Crossing lines mean same position, not same speed.', why: 'Speed is the slope of a position-time graph. The steeper cyan line means car B is going faster as it passes car A.',
    aria: 'A two-lane road with a yellow car ahead in the top lane and a cyan car behind in the bottom lane. Below, a position-time graph shows a yellow line and a cyan line with different slopes that cross.',
    view: { x: [0, 1], y: [0, 1] }, T: TE + PZ, rate: 1, hold: 1.4, note: '', slow: '',
    setup(E) {
      const { W, H, nar } = E, L = nar ? 46 : 60, lh = Math.round(L * 0.5 + 9), rt = nar ? 38 : 44, at = rt + (nar ? 21 : 27), rb = rt + 2 * lh + (nar ? 6 : 8);
      E.rd = { t: rt, lh, L, at, rb, yb: [at + (rb - at) * 0.4, rb - (nar ? 6 : 8)], l: 14 + L / 2 + 4, r: W - 14 - L / 2 - (nar ? 34 : 46) }; E.rd.x = d => E.rd.l + d / DM * (E.rd.r - E.rd.l);
      const pt = rb + (nar ? 10 : 14), g = { pt, pb: H - 8, l: nar ? 40 : 46, r: W - (nar ? 54 : 60), t: pt + (nar ? 28 : 32), b: H - (nar ? 30 : 32), xs: 't', xu: 's', ys: 'd', yu: 'm' };
      g.z = g.b; g.x = t => g.l + t / 4.25 * (g.r - g.l); g.y = d => g.b - d / DM * (g.b - g.t); g.xt = [1, 2, 3, 4].map(v => [v, String(v)]); g.yt = [10, 20, 30].map(v => [v, String(v)]); E.g = g;
    },
    still(c, E) {
      const K = E.K, { W } = E, R = E.rd, g = E.g; K.lab(c, E);
      /* the road: two lanes, edge lines and a dashed lane line */
      road(c, E, 8, W - 8, R.t, R.at, R.rb, []);
      const ly = (R.yb[0] + R.yb[1]) / 2 - (E.nar ? 4 : 5); c.fillStyle = 'rgba(235,240,250,.6)'; for (let a = 16; a < W - 8; a += E.nar ? 30 : 40) c.fillRect(a, ly - 0.9, Math.min(E.nar ? 15 : 20, W - 8 - a), 1.8);
      panel(c, 8, g.pt, W - 8, g.pb); axes(c, E, g);
    },
    frame(c, E, S) {
      const K = E.K, { nar } = E, R = E.rd, g = E.g, s = S.st === 'ask' ? 0 : phys(S.t), at = S.st !== 'ask' && Math.abs(s - TC) < 1e-6;
      /* graph lines, the crossing ring, and a dot riding each line */
      for (const [f, col] of [[dA, '#ffd60a'], [dB, '#22b8f0']]) K.line(c, [[g.x(0), g.y(f(0))], [g.x(TE), g.y(f(TE))]], col, 2.6);
      const cx = g.x(TC), cy = g.y(dA(TC)); K.disc(c, cx, cy, nar ? 6 : 7, null, '#fff', 2);
      if (S.st !== 'ask') {
        K.line(c, [[g.x(s), g.y(0) - 1], [g.x(s), g.t]], 'rgba(255,255,255,.3)', 1.2, [4, 5]);
        for (const [f, col] of [[dA, '#ffd60a'], [dB, '#22b8f0']]) K.disc(c, g.x(s), g.y(f(s)), nar ? 4.5 : 5.5, col, K.INK, 1.4);
      }
      if (S.st === 'done') { K.txt(c, E, VA + ' m/s', g.x(TE) + 8, g.y(dA(TE)) + 2, { c: '#ffd60a' }); K.txt(c, E, VB + ' m/s', g.x(TE) + 8, g.y(dB(TE)) + 2, { c: '#22b8f0' }); }
      /* the cars, with velocity arrows as long as their speeds; a dashed line joins them where they are side by side */
      if (at) { const x = R.x(14); K.line(c, [[x, R.yb[0] - R.L * 0.42], [x, R.yb[1] + 2]], 'rgba(255,255,255,.8)', 1.6, [4, 4]); }
      const yb = R.yb, sc = nar ? 4.4 : 6;
      [[dA, '#ffd60a', VA, yb[0]], [dB, '#22b8f0', VB, yb[1]]].forEach(([f, col, v, y]) => {
        const x = R.x(f(s)); PotdArt.car(c, x, y, R.L, { col, roll: (x - R.x(0)) / (6.8 * R.L / 73) });
        if (S.st !== 'ask') { const x0 = x + R.L / 2 + 3, ay = y - R.L * 0.2; K.arrow(c, x0, ay, x0 + v * sc + 8, ay, '#3ddc84', nar ? 2.4 : 2.8); }
      });
      K.txt(c, E, 't = ' + s.toFixed(1) + ' s', E.W - 12, 10, { a: 'right', b: 'top' });
    },
  });
}
