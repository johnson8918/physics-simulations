/* sph3u-01-vt-below-axis (puzzle of the day) */
/* SPH3U Ch 1: a v-t line sits below the axis and rises toward it. Speeding up or slowing down?
   Numbers: right is positive. v = -6 m/s + (2 m/s²)t for 3.0 s, so the car reverses (moves left) and slows to a stop.
   Position d = 12.5 m - (6 m/s)t + (1 m/s²)t²: 12.5, 9.75, 7.5, 5.75, 4.5, 3.75, 3.5 m every 0.5 s (marks get closer). */
{
  const AX = '#cfd8e6', TK = '#aab6c8', TE = 3, DM = 14, V0 = -6, AC = 2, D0 = 12.5;
  const v = t => V0 + AC * t, d = t => D0 + V0 * t + AC * t * t / 2;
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
    id: 'sph3u-01-vt-below-axis', course: 'SPH3U', ch: 1, diff: 5, title: 'Below the axis, rising',
    q: 'Is the car speeding up or slowing down?', lede: 'The graph shows the car’s velocity. Right is positive.',
    picks: [{ a: 'S', label: 'Slowing down' }, { a: 'U', label: 'Speeding up' }, { a: 'C', label: 'Steady speed' }], right: 'S',
    ok: 'Right! It is moving backward and slowing down.', no: 'Not quite. It is moving backward and slowing down.',
    mis: 'A rising v-t line does not always mean speeding up.', why: 'Speed is how far the line is from the time axis. The line gets closer to the axis, so the car slows to a stop.',
    aria: 'A car on a road, facing right, near the right end. Below, its velocity-time graph is a straight line below the time axis that rises up to meet the axis.',
    view: { x: [0, 1], y: [0, 1] }, T: TE, rate: 0.6, hold: 1.4, note: 'Right is positive',
    setup(E) {
      const { W, H, nar } = E, L = nar ? 46 : 60, lh = Math.round(L * 0.5 + 9), rt = nar ? 44 : 52;
      E.rd = { t: rt, lh, L, yw: rt + lh - (nar ? 7 : 9), l: 14 + L / 2 + (nar ? 46 : 64), r: W - 14 - L / 2 }; E.rd.x = q => E.rd.l + q / DM * (E.rd.r - E.rd.l);
      const pt = rt + lh + (nar ? 22 : 26), g = { pt, pb: H - 8, l: nar ? 40 : 46, r: W - (nar ? 54 : 60), t: pt + (nar ? 28 : 32), b: H - (nar ? 16 : 20), xs: 't', xu: 's', ys: 'v', yu: 'm/s', xa: -13 };
      g.k = (g.b - g.t) / 8.5; g.z = g.t + 1.5 * g.k; g.x = t => g.l + t / 3.6 * (g.r - g.l); g.y = q => g.z - q * g.k; g.xt = [1, 2, 3].map(q => [q, String(q)]); g.yt = [-2, -4, -6].map(q => [q, '−' + -q]); E.g = g;
    },
    still(c, E) {
      const K = E.K, { W } = E, R = E.rd, g = E.g; K.lab(c, E);
      road(c, E, 8, W - 8, R.t, R.yw - (E.nar ? 6 : 8), R.t + R.lh, [R.yw - (E.nar ? 3.4 : 4.2)]);
      panel(c, 8, g.pt, W - 8, g.pb); axes(c, E, g);
    },
    frame(c, E, S) {
      const K = E.K, { nar } = E, R = E.rd, g = E.g, s = S.st === 'ask' ? 0 : Math.min(TE, S.t), vv = v(s), sp = Math.abs(vv);
      K.line(c, [[g.x(0), g.y(v(0))], [g.x(TE), g.y(v(TE))]], '#ffd60a', 2.6);
      if (S.st !== 'ask') {
        /* the gap between the dot and the time axis is the speed */
        if (sp > 0.05) K.line(c, [[g.x(s), g.y(vv) - 6], [g.x(s), g.z + 2]], '#3ddc84', 3);
        K.disc(c, g.x(s), g.y(vv), nar ? 4.5 : 5.5, '#ffd60a', K.INK, 1.4);
        /* a mark on the road's edge every 0.5 s, closer and closer */
        const my = R.t + R.lh + (nar ? 10 : 12); let px = 1e9; K.txt(c, E, 'every 0.5 s', 14, my, { s: 12, w: 600, c: TK });
        for (let q = 0; q <= s + 1e-6; q += 0.5) { const mx = R.x(d(q)); if (px - mx > 9) { K.disc(c, mx, my, nar ? 3 : 3.5, '#fff', K.INK, 1); px = mx; } }
      }
      const x = R.x(d(s)), yb = R.yw; PotdArt.car(c, x, yb, R.L, { col: '#ffd60a', roll: (x - R.x(D0)) / (6.8 * R.L / 73), reverse: S.st !== 'ask' && sp > 0.15 });
      if (S.st !== 'ask' && sp > 0.15) { const x0 = x - R.L / 2 - 4, ay = yb - R.L * 0.22; K.arrow(c, x0, ay, x0 - sp * (nar ? 7 : 10) - 6, ay, '#3ddc84', nar ? 2.4 : 2.8); }
      const gap = nar ? 18 : 21; K.txt(c, E, 't = ' + s.toFixed(1) + ' s', E.W - 12, 10, { a: 'right', b: 'top' });
      if (S.st !== 'ask') K.txt(c, E, 'speed = ' + sp.toFixed(1) + ' m/s', E.W - 12, 10 + gap, { a: 'right', b: 'top', c: '#3ddc84' });
    },
  });
}
