/* sph3u-10-thick-string (puzzle of the day) */
/* SPH3U Ch 10: a thin and a thick string, same length, each pulled by the same 5 kg mass. The thick one plays the lower note.
   Numbers: tension 5 kg x 9.81 = 49.05 N on both. Vibrating length 0.65 m. Thin string 0.27 g/m: v = sqrt(49.05 / 0.000267) = 429 m/s, f = v / 2L = 330 Hz.
   Thick string 4x as heavy per metre (1.07 g/m): v = 214 m/s (half), f = 165 Hz (half). On screen a pulse crosses the thin string in 1.0 s and the
   thick one in 2.0 s of puzzle time, then they swing 2 and 1 times a second (slowed, size exaggerated). */
{
  const XL = 0.42, XR = 9.1, LEN = XR - XL, YS = [1.2, -0.9], COL = ['#ffd60a', '#22b8f0'], TC = [1.0, 2.0], FV = [2, 1], AMP = 0.36, PR = 0.22, T = 4.4, BY = -2.7;
  const pulse = (x, c) => 0.3 * Math.exp(-(((x - c) / 0.35) ** 2));
  const shape = (j, x, t) => { if (t < TC[1]) { const c = XL + LEN * t / TC[j]; return t < TC[j] ? pulse(x, c) : 0; } return AMP * Math.sin(Math.PI * (x - XL) / LEN) * Math.sin(2 * Math.PI * FV[j] * (t - TC[1])); };
  const pts = (E, j, t) => Array.from({ length: 161 }, (_, i) => { const x = XL + LEN * i / 160; return [E.X(x), E.Y(YS[j] + (t == null ? 0 : shape(j, x, t)))]; });
  /* lab stand pieces drawn like the spring bench demo's: a base with a light strip, a steel rod with a light edge, a boss clamp with its screw */
  const AR = window.PotdArt;
  const rodStand = (c, x, y0, top, m) => { AR.rbox(c, x - 15 * m, top - 7 * m, 30 * m, 7 * m, 2, '#46556e', '#a9b8ce', 1.2); c.fillStyle = '#5a6b86'; c.fillRect(x - 13 * m, top - 5.8 * m, 26 * m, 1.6); AR.rbox(c, x - 3.5 * m, y0, 7 * m, top - 7 * m - y0, 2, '#8b9ab3', '#d6dfec', 1); c.fillStyle = '#c3cfe2'; c.fillRect(x - 2 * m, y0 + 2, 1.4, top - 9 * m - y0 - 2); };
  const boss = (c, x, y, m) => { AR.rbox(c, x - 9 * m, y - 7 * m, 18 * m, 14 * m, 2.5, '#39465d', '#c3cfe2', 1.3); AR.disc(c, x - 12 * m, y, 3 * m, '#566a88', '#c3cfe2', 1.1); AR.disc(c, x + 4 * m, y, 2.6 * m, '#aebacb', AR.INK, 1); };
  Potd.add({
    id: 'sph3u-10-thick-string', course: 'SPH3U', ch: 10, diff: 4, title: 'A thicker string',
    q: 'Which string plays the lower note?', lede: 'Both strings are the same length and hang the same 5 kg mass, so their tension is the same.',
    picks: [{ a: 'K', label: 'Thick string', dot: '#22b8f0' }, { a: 'N', label: 'Thin string', dot: '#ffd60a' }, { a: 'S', label: 'Same pitch' }], right: 'K',
    ok: 'Right! The thick string plays lower.', no: 'Not quite. The thick string plays lower.',
    mis: 'Same tension doesn’t mean the same pitch.', why: 'Waves travel more slowly on a heavier string, so it vibrates fewer times each second and its note is lower.',
    aria: 'On a lab bench, a thin yellow string and a thick blue string run from a post on the left over pulleys on the right. Each string has the same 5 kg mass hanging from its end.',
    view: { x: [0, 10.15], y: [-3.2, 3.2], nar: { x: [0.15, 10.15], y: [-3.2, 3.2] } }, T, rate: 0.5, note: 'Vibration exaggerated',
    still(c, E) {
      const K = E.K, { X, Y, nar } = E, m = nar ? 0.8 : 1, top = Y(BY);
      K.lab(c, E); K.bench(c, E, top);
      rodStand(c, X(XL), Y(1.75), top, m); rodStand(c, X(9.78), Y(1.6), top, m);
      /* the pulley brackets: an arm from the rod (right of the masses) to each pulley's axle, behind the cord */
      for (const j of [0, 1]) { const ay = Y(YS[j]) + PR * E.k; AR.rbox(c, X(XR), ay - 3 * m, X(9.78) - X(XR) + 4 * m, 6 * m, 2, '#5d6b82', '#c3cfe2', 1); AR.rbox(c, X(9.78) - 6 * m, ay - 6 * m, 12 * m, 12 * m, 2.5, '#39465d', '#c3cfe2', 1.2); }
    },
    frame(c, E, S) {
      const K = E.K, { X, Y, nar, k } = E, t = S.t, going = S.st !== 'ask', m = nar ? 0.8 : 1, pr = PR * k;
      for (const j of [0, 1]) {
        const y = Y(YS[j]), w = j ? (nar ? 4.4 : 5.4) : (nar ? 1.8 : 2.2), cy = y + pr, hx = X(XR) + pr, mt = Y(YS[j] - 0.62), mh = 0.56 * k, mw = 0.42 * k;
        /* faint dots where each pulse's peak has been, every 0.2 s: the thin string's are twice as far apart */
        if (going) for (let s = 0.2; s <= Math.min(t, TC[j]) + 1e-9 && s < TC[j] - 0.05; s += 0.2) K.disc(c, X(XL + LEN * s / TC[j]), Y(YS[j] + 0.52), nar ? 3.5 : 4.5, COL[j], null, 0);
        if (going) { c.globalAlpha = 0.4; for (const s of [-1]) { const q = Array.from({ length: 81 }, (_, i) => { const x = XL + LEN * i / 80; return [X(x), Y(YS[j] + AMP * s * Math.sin(Math.PI * (x - XL) / LEN))]; }); if (t > TC[1] + 0.2) K.line(c, q, COL[j], 1.4, [4, 5]); } c.globalAlpha = 1; }
        /* string, pulley, the cord down to the mass, and the mass */
        const P = going ? pts(E, j, t) : pts(E, j); K.line(c, P, K.INK, w + 2.4); K.line(c, P, COL[j], w);
        K.line(c, [[hx, cy], [hx, mt]], K.INK, w + 2.4); K.line(c, [[hx, cy], [hx, mt]], COL[j], w);
        AR.pulley(c, X(XR), cy, pr - 1, 0.3); AR.block(c, hx, mt + mh, mw, mh, { col: '#8b9ab3', hook: true }); K.txt(c, E, '5 kg', X(XR) - 9 * m, mt + mh / 2, { a: 'right' });
        boss(c, X(XL), y, m);
        const hz = j ? '165 Hz' : '330 Hz', name = j ? 'Thick string' : 'Thin string';
        K.txt(c, E, going && t >= TC[1] ? name + ' · ' + hz : name, X(XL) + 14 * m, Y(YS[j] + 0.98), { c: COL[j] });
      }
      if (going && t < TC[1]) K.txt(c, E, 'Pulses race along', E.W - 12, 10, { a: 'right', b: 'top' });
    },
    hit(x, y, E) { const d = j => Math.abs(y - E.Y(YS[j])); if (x < E.X(XL) || x > E.X(XR) + 20) return null; return d(0) < 22 ? 'N' : d(1) < 22 ? 'K' : null; },
  });
}
