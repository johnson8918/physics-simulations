/* sph3u-10-tighten-string (puzzle of the day) */
/* SPH3U Ch 10: a guitar string is tightened with its tuning key and its pitch rises.
   Numbers: vibrating length 0.65 m, f = v / 2L for the lowest mode, v = sqrt(tension / mass per metre), mass per metre 0.924 g/m.
   Before: tension 60 N, v = 254.8 m/s, f = 196 Hz. After: tension 86.4 N (x1.44), v = 305.8 m/s (x1.2), f = 235 Hz (x1.2).
   On screen the string swings 1.5 then 1.8 times a second of puzzle time (the same x1.2), slowed and exaggerated. */
{
  const NUT = 1.38, SAD = 8.9, LS = SAD - NUT, SY0 = [-0.3, -0.18, -0.06, 0.06, 0.18, 0.3], HI = 5, AMP = 0.5, F1 = 1.5, F2 = 1.8, T1 = 1.2, T2 = 2.2, T = 4.4, KX = 1.15;
  const sy = (i, x) => SY0[i] * (1 + 0.4 * (x - NUT) / LS);
  function guitar(c, E, skip, skipKey) {
    const K = E.K, { X, Y, nar } = E, circ = (x, a, r) => Math.abs(x - a) < r ? Math.sqrt(r * r - (x - a) ** 2) : 0, h0 = x => Math.max(circ(x, 6.4, 1.52), circ(x, 8.2, 1.86)), x0 = 4.88, x1 = 10.06;
    const h = x => { const w = 1 - Math.abs(x - 6.98) / 0.9; if (w <= 0) return h0(x); let s = 0; for (const d of [-0.36, -0.18, 0, 0.18, 0.36]) s += h0(x + d); return h0(x) + (s / 5 - h0(x)) * w; };
    const top = [], bot = []; for (let i = 0; i <= 140; i++) { const x = x0 + (x1 - x0) * i / 140, w = i === 0 || i === 140 ? 0 : h(x); top.push([X(x), Y(w)]); bot.unshift([X(x), Y(-w)]); }
    K.poly(c, [...top, ...bot], '#c48447', K.INK, 1.8); c.save(); K.poly(c, [...top, ...bot]); c.clip(); K.poly(c, [...top, ...bot], null, '#f0d2a8', nar ? 3 : 4); c.restore(); K.poly(c, [...top, ...bot], null, K.INK, 1.8);
    for (const [r, col, w] of [[0.7, '#e8d9b8', 2.2], [0.64, '#8a5a2e', 1.4]]) { c.beginPath(); c.arc(X(6.62), Y(0), r * E.k, 0, K.TAU); c.strokeStyle = col; c.lineWidth = w; c.stroke(); }
    K.disc(c, X(6.62), Y(0), 0.52 * E.k, '#1d140d', K.INK, 1.4);
    K.box(c, X(8.68), Y(0.78), 0.48 * E.k, 1.56 * E.k, '#2a1d14', K.INK, 1.2); K.line(c, [[X(8.9), Y(0.52)], [X(8.9), Y(-0.52)]], '#e8e0cc', 2.4);
    K.poly(c, [[X(0.12), Y(0.46)], [X(0.3), Y(0.56)], [X(NUT), Y(0.41)], [X(NUT), Y(-0.41)], [X(0.3), Y(-0.56)], [X(0.12), Y(-0.46)]], '#3b2a1e', K.INK, 1.4);
    for (const s of [-1, 1]) for (const px of [0.45, 0.8, 1.15]) { if (skipKey && s > 0 && px === 1.15) { K.disc(c, X(px), Y(s * 0.27), 2.2, '#c9d3e3', K.INK, 1); continue; } const e = 0.5 + 0.05 * (1.15 - px); K.line(c, [[X(px), Y(s * e)], [X(px), Y(s * (e + 0.12))]], '#8fa2c2', 2); K.box(c, X(px) - 0.11 * E.k, Y(s * (e + 0.1) + (s > 0 ? 0.24 : 0)), 0.22 * E.k, 0.24 * E.k, '#c9d3e3', K.INK, 1.1); K.disc(c, X(px), Y(s * 0.27), 2.2, '#c9d3e3', K.INK, 1); }
    K.poly(c, [[X(NUT), Y(0.38)], [X(6.12), Y(0.47)], [X(6.12), Y(-0.47)], [X(NUT), Y(-0.38)]], '#3b2a1e', K.INK, 1.4);
    c.strokeStyle = '#aab6c8'; c.lineWidth = 1.4; c.beginPath(); const fr = n => NUT + LS * (1 - Math.pow(2, -n / 12)); for (let n = 1; fr(n) < 6.05; n++) { const x = fr(n), w = 0.38 + 0.09 * (x - NUT) / (6.12 - NUT); c.moveTo(X(x), Y(w)); c.lineTo(X(x), Y(-w)); } c.stroke();
    for (const n of [3, 5, 7, 9]) K.disc(c, X((fr(n) + fr(n - 1)) / 2), Y(0), nar ? 2 : 2.6, '#e8e0cc'); for (const d of [-0.2, 0.2]) K.disc(c, X((fr(12) + fr(11)) / 2), Y(d), nar ? 2 : 2.6, '#e8e0cc');
    K.box(c, X(NUT) - 2, Y(0.4), 4, 0.8 * E.k, '#e8e0cc', K.INK, 1);
    for (let i = 0; i < 6; i++) { if (i === skip) continue; const w = 1.9 - i * 0.18, px = [0.45, 0.8, 1.15][i < 3 ? i : 5 - i]; K.line(c, [[X(px), Y(Math.sign(SY0[i]) * 0.27)], [X(NUT), Y(SY0[i])], [X(SAD), Y(sy(i, SAD))]], '#c9d3e3', w); K.disc(c, X(9.02), Y(sy(i, SAD) * 1.05), 2, '#e8e0cc'); }
  }
  const fr = t => t < T1 ? F1 : t < T2 ? F1 + (F2 - F1) * (t - T1) / (T2 - T1) : F2;
  const ph = t => t < T1 ? F1 * t : t < T2 ? F1 * t + 0.5 * (F2 - F1) / (T2 - T1) * (t - T1) ** 2 : F1 * T2 + 0.5 * (F2 - F1) * (T2 - T1) + F2 * (t - T2);
  const str = (E, t, amp) => Array.from({ length: 121 }, (_, i) => { const x = NUT + LS * i / 120; return [E.X(x), E.Y(sy(HI, x) + amp * Math.sin(Math.PI * (x - NUT) / LS) * Math.cos(2 * Math.PI * ph(t)))]; });
  Potd.add({
    id: 'sph3u-10-tighten-string', course: 'SPH3U', ch: 10, diff: 2, title: 'Tightening a guitar string',
    q: 'The string is tightened. What happens to its pitch?', lede: 'A guitarist plucks a string, then turns its tuning key to make the string tighter.',
    picks: [{ a: 'L', label: 'Lower' }, { a: 'S', label: 'Same' }, { a: 'H', label: 'Higher' }], right: 'H',
    ok: 'Right! The pitch goes higher.', no: 'Not quite. The pitch goes higher.',
    mis: 'Pitch depends on tension, not only on length.', why: 'A tighter string carries waves faster. Its length still sets the wavelength, so the frequency goes up.',
    aria: 'A guitar lies flat. Its top string is marked in yellow, and a curved arrow by that string’s tuning key shows it being turned to tighten the string. Readings show the tension and the pitch.',
    view: { x: [-0.1, 10.15], y: [-2.6, 2.6] }, T, rate: 0.5, note: 'Vibration exaggerated',
    still(c, E) { E.K.lab(c, E); guitar(c, E, HI, true); },
    frame(c, E, S) {
      const K = E.K, { X, Y, nar, k } = E, t = S.t, going = S.st !== 'ask', f = going ? fr(t) : F1, q = f / F1, turning = going && t > T1 && t < T2;
      /* the tuning key, seen edge-on as it turns about its own axis */
      const rot = going ? Math.PI * 3 * K.clamp((t - T1) / (T2 - T1), 0, 1) : 0, kw = 0.22 * E.k * Math.max(0.18, Math.abs(Math.cos(rot))), e = 0.5;
      K.line(c, [[X(KX), Y(e)], [X(KX), Y(e + 0.12)]], '#8fa2c2', 2); K.box(c, X(KX) - kw / 2, Y(e + 0.34), kw, 0.24 * E.k, '#c9d3e3', K.INK, 1.1);
      /* a curved arrow round the key: turn to tighten */
      if (!going || turning) { const cx = X(KX), cy = Y(1.0), r = nar ? 14 : 18; c.beginPath(); c.arc(cx, cy, r, Math.PI * 0.95, Math.PI * 2.05); c.strokeStyle = K.INK; c.lineWidth = 5.4; c.stroke(); c.strokeStyle = '#22b8f0'; c.lineWidth = 3; c.stroke();
        const a = Math.PI * 2.05, hx = cx + r * Math.cos(a), hy = cy + r * Math.sin(a), s = nar ? 6 : 7; K.poly(c, [[hx - s, hy - s * 0.4], [hx + s, hy - s * 0.4], [hx, hy + s * 1.1]], '#22b8f0', K.INK, 1.2);
        K.txt(c, E, 'Tighten', cx + r + 8, cy - r * 0.35, { c: '#22b8f0' }); }
      else if (t >= T2) K.txt(c, E, 'Tighter', X(KX) + (nar ? 22 : 26), Y(1.0) - 6, { c: '#22b8f0' });
      /* faint copies of the string as it swings, then the string itself and its run to the key */
      if (going) { c.globalAlpha = 0.3; for (const s of [1, -1]) K.line(c, str(E, 0, AMP * s), '#ffd60a', 1.5); c.globalAlpha = 1; }
      const P = str(E, t, going ? AMP : 0); K.line(c, [[X(KX), Y(0.27)], [X(NUT), Y(SY0[HI])]], K.INK, 4.4); K.line(c, [[X(KX), Y(0.27)], [X(NUT), Y(SY0[HI])]], '#ffd60a', 2.2);
      K.line(c, P, K.INK, 4.8); K.line(c, P, '#ffd60a', 2.4); K.disc(c, X(KX), Y(0.27), 2.6, '#ffd60a', K.INK, 1);
      /* readings under the neck */
      const x0 = X(1.45), y0 = Y(-1.05), lh = nar ? 17 : 22;
      K.txt(c, E, 'Tension ' + Math.round(60 * q * q) + ' N', x0, y0); K.txt(c, E, 'Wave speed ' + Math.round(254.8 * q) + ' m/s', x0, y0 + lh); K.txt(c, E, 'Pitch ' + Math.round(196 * q) + ' Hz', x0, y0 + 2 * lh, { c: '#ffd60a' });
    },
  });
}
