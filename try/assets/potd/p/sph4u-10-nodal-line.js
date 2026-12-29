/* sph4u-10-nodal-line (puzzle of the day) */
/* SPH4U Ch 10: two sources vibrate in phase in a ripple tank. Along a nodal line the water stays calm.
   Numbers: λ = 1.0 unit, sources 3.0 units apart (3λ) at (±1.5, 0.2), f = 1 vibration per second of puzzle time, so waves move 1.0 unit/s.
   The marked nodal line is where the path difference |r1 − r2| = 1.5λ: the hyperbola x = 0.75 cosh u, y = 0.2 + 1.299 sinh u
   (a = 0.75, c = 1.5, b = √(c² − a²) = 1.299). Water height h = Σ sin(360°(r/λ − f t)) / √(r + 0.4): on the nodal line the two terms are
   always opposite, so h stays near 0. The yellow float sits on it at (2.27, 3.9); the blue float is on the central antinodal line at (0, 3.9). */
{
  const S0 = [[-1.5, 0.2], [1.5, 0.2]], LAM = 1, F = 1, T = 4, TX = 4.8, TY0 = -0.3, TY1 = 6.0;
  const FL = [[2.27, 3.9, '#ffd60a'], [0, 3.9, '#22b8f0']];
  const h = (x, y, t) => { let s = 0; for (const [a, b] of S0) { const r = Math.hypot(x - a, y - b); s += Math.sin(2 * Math.PI * (r / LAM - F * t)) / Math.sqrt(r + 0.4); } return s; };
  const nodal = E => { const p = []; for (let u = 0; u <= 2.18; u += 0.04) p.push(E.P([0.75 * Math.cosh(u), 0.2 + 1.299 * Math.sinh(u)])); return p; };
  Potd.add({
    id: 'sph4u-10-nodal-line', course: 'SPH4U', ch: 10, diff: 2, title: 'A nodal line in a ripple tank',
    q: 'Along the nodal line, what is the water like?', lede: 'Two dippers make waves in step in a ripple tank. The dashed line is a nodal line.',
    picks: [{ a: 'X', label: 'Extra wavy' }, { a: 'C', label: 'Calm' }, { a: 'N', label: 'Normal waves' }], right: 'C',
    ok: 'Right! The water there stays calm.', no: 'Not quite. The water there stays calm.',
    mis: 'On a nodal line, crests meet troughs and cancel.', why: 'Every point on it is 1.5 wavelengths farther from one dipper, so one wave’s crests always arrive with the other’s troughs.',
    aria: 'A ripple tank seen from above. Two dippers near the bottom edge send out circular waves. A dashed curve marked Nodal line runs up and to the right between them. A yellow float sits on the dashed line and a blue float sits on the centre line.',
    view: { x: [-5, 5], y: [-0.6, 6.2], nar: { x: [-3.3, 4.95], y: [-0.6, 6.2] } }, T, rate: 0.5, note: '',
    setup(E) { const s = 3; E.oc = document.createElement('canvas'); const l = Math.max(0, E.X(-TX)), r = Math.min(E.W, E.X(TX)); E.tb = [l, E.Y(TY1), r, E.Y(TY0)]; E.oc.width = Math.ceil((r - l) / s); E.oc.height = Math.ceil((E.Y(TY0) - E.Y(TY1)) / s); E.os = s; },
    still(c, E) {
      const K = E.K, { X, Y, W, nar } = E, [l, t, r, b] = E.tb, m = nar ? 0.8 : 1;
      K.lab(c, E);
      K.box(c, X(-TX) - 8 * m, t - 8 * m, X(TX) - X(-TX) + 16 * m, b - t + 16 * m, '#3a4b68'); K.box(c, X(-TX), t, X(TX) - X(-TX), b - t, '#245c8f', K.INK, 1.2);
    },
    frame(c, E, S) {
      const K = E.K, { X, Y, k, nar } = E, [l, t, r, b] = E.tb, going = S.st !== 'ask', m = nar ? 0.8 : 1;
      if (S.st === 'ask') this._t0 = S.now * 0.5; const tt = (this._t0 || 0) + (going ? S.t : 0), mixIn = going ? K.clamp(S.t / 0.6, 0, 1) : 0;
      c.save(); c.beginPath(); c.rect(X(-TX), t, X(TX) - X(-TX), b - t); c.clip();
      /* once picked, the real water surface fades in: light where it is high, dark where it is low */
      if (mixIn > 0) { const o = E.oc, g = o.getContext('2d'), w = o.width, hh = o.height, im = g.createImageData(w, hh), d = im.data;
        for (let j = 0; j < hh; j++) for (let i = 0; i < w; i++) { const x = (l + (i + 0.5) * E.os - E.X(0)) / k, y = (E.Y(0) - (t + (j + 0.5) * E.os)) / k, q = y < 0.2 ? 0 : K.clamp(h(x, y, tt) / 0.9, -1, 1), n = (j * w + i) * 4;
          d[n] = 36 + q * (q > 0 ? 84 : 20); d[n + 1] = 92 + q * (q > 0 ? 90 : 40); d[n + 2] = 143 + q * (q > 0 ? 90 : 50); d[n + 3] = 255; }
        g.putImageData(im, 0, 0); c.globalAlpha = mixIn; c.imageSmoothingEnabled = true; c.drawImage(o, l, t, w * E.os, hh * E.os); c.globalAlpha = 1; }
      /* before that, the crests drawn as rings */
      if (mixIn < 1) { c.globalAlpha = 1 - mixIn; c.strokeStyle = 'rgba(214,236,255,.5)'; c.lineWidth = 1.5;
        for (const [a, bb] of S0) for (let n = 0; n < 9; n++) { const rr = LAM * (n + ((F * tt + 0.25) % 1)); c.beginPath(); c.arc(X(a), Y(bb), rr * k, Math.PI, 2 * Math.PI); c.stroke(); } c.globalAlpha = 1; }
      c.restore();
      /* the dippers on their bar */
      const by = Y(-0.15); K.box(c, X(-2.3), by - 4 * m, X(2.3) - X(-2.3), 8 * m, '#4b5f80');
      for (const [a, bb] of S0) { K.line(c, [[X(a), by], [X(a), Y(bb)]], K.EDGE, 2); K.disc(c, X(a), Y(bb), 5 * m, '#16213a', K.EDGE, 1.6); }
      /* the nodal line */
      const nl = nodal(E); if (!going) K.line(c, nl, K.INK, 4); K.dashed(c, nl, going ? 0.6 : 0.9, 2.2);
      const ly = 5.55, lx = 0.75 * Math.cosh(Math.asinh((ly - 0.2) / 1.299)); K.txt(c, E, 'Nodal line', X(lx) - 10, Y(ly), { a: 'right' });
      /* the floats, each with a little height meter beside it */
      for (const [x, y, col] of FL) { const v = going ? K.clamp(h(x, y, tt) / 0.95, -1, 1) : 0, px = X(x), py = Y(y), mx = px - 16 * m, L = 16 * m;
        K.line(c, [[mx, py - L], [mx, py + L]], K.INK, 4); K.line(c, [[mx, py - L], [mx, py + L]], '#dfe6f2', 1.6); K.line(c, [[mx - 4, py], [mx + 4, py]], '#dfe6f2', 1.4);
        if (Math.abs(v) > 0.02) { K.line(c, [[mx, py], [mx, py - v * L]], K.INK, 6); K.line(c, [[mx, py], [mx, py - v * L]], col, 3.6); }
        K.ball(c, E, px, py, col, '', 1, 7 * m); }
      if (S.after >= 0) { c.globalAlpha = K.clamp(S.after * 2, 0, 1); const yy = 2.1, xx = 0.75 * Math.cosh(Math.asinh((yy - 0.2) / 1.299)); K.txt(c, E, 'Crest meets trough', X(xx) + 12, Y(yy)); c.globalAlpha = 1; }
    },
  });
}
