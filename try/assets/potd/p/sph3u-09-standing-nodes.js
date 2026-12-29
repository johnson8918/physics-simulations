/* sph3u-09-standing-nodes (puzzle of the day) */
/* SPH3U Ch 9: a guitar string vibrates in a standing wave with three loops. The nodes stay still; only the loops between them swing.
   Numbers: string from the nut (x = 1.38) to the saddle (x = 8.9), three loops, so nodes at the ends and at one third and two thirds of the way.
   Each point moves straight up and down with height 0.85 sin(3π u) cos(360° f t), f = 1 vibration per second of puzzle time (slowed, size exaggerated). */
{
  const NUT = 1.38, SAD = 8.9, LS = SAD - NUT, SY0 = [-0.3, -0.18, -0.06, 0.06, 0.18, 0.3], AMP = 0.85, F = 1, T = 3, HI = 2;
  const sy = (i, x) => SY0[i] * (1 + 0.4 * (x - NUT) / LS);
  /* the guitar seen from the front, lying flat: headstock left, body right (the same drawing as 10-tighten-string) */
  function guitar(c, E, skip) {
    const K = E.K, { X, Y, nar } = E, circ = (x, a, r) => Math.abs(x - a) < r ? Math.sqrt(r * r - (x - a) ** 2) : 0, h0 = x => Math.max(circ(x, 6.4, 1.52), circ(x, 8.2, 1.86)), x0 = 4.88, x1 = 10.06;
    const h = x => { const w = 1 - Math.abs(x - 6.98) / 0.9; if (w <= 0) return h0(x); let s = 0; for (const d of [-0.36, -0.18, 0, 0.18, 0.36]) s += h0(x + d); return h0(x) + (s / 5 - h0(x)) * w; };
    const top = [], bot = []; for (let i = 0; i <= 140; i++) { const x = x0 + (x1 - x0) * i / 140, w = i === 0 || i === 140 ? 0 : h(x); top.push([X(x), Y(w)]); bot.unshift([X(x), Y(-w)]); }
    K.poly(c, [...top, ...bot], '#c48447', K.INK, 1.8); c.save(); K.poly(c, [...top, ...bot]); c.clip(); K.poly(c, [...top, ...bot], null, '#f0d2a8', nar ? 3 : 4); c.restore(); K.poly(c, [...top, ...bot], null, K.INK, 1.8);
    for (const [r, col, w] of [[0.7, '#e8d9b8', 2.2], [0.64, '#8a5a2e', 1.4]]) { c.beginPath(); c.arc(X(6.62), Y(0), r * E.k, 0, K.TAU); c.strokeStyle = col; c.lineWidth = w; c.stroke(); }
    K.disc(c, X(6.62), Y(0), 0.52 * E.k, '#1d140d', K.INK, 1.4);
    K.box(c, X(8.68), Y(0.78), 0.48 * E.k, 1.56 * E.k, '#2a1d14', K.INK, 1.2); K.line(c, [[X(8.9), Y(0.52)], [X(8.9), Y(-0.52)]], '#e8e0cc', 2.4);
    K.poly(c, [[X(0.12), Y(0.46)], [X(0.3), Y(0.56)], [X(NUT), Y(0.41)], [X(NUT), Y(-0.41)], [X(0.3), Y(-0.56)], [X(0.12), Y(-0.46)]], '#3b2a1e', K.INK, 1.4);
    for (const s of [-1, 1]) for (const px of [0.45, 0.8, 1.15]) { const e = 0.5 + 0.05 * (1.15 - px); K.line(c, [[X(px), Y(s * e)], [X(px), Y(s * (e + 0.12))]], '#8fa2c2', 2); K.box(c, X(px) - 0.11 * E.k, Y(s * (e + 0.1) + (s > 0 ? 0.24 : 0)), 0.22 * E.k, 0.24 * E.k, '#c9d3e3', K.INK, 1.1); K.disc(c, X(px), Y(s * 0.27), 2.2, '#c9d3e3', K.INK, 1); }
    K.poly(c, [[X(NUT), Y(0.38)], [X(6.12), Y(0.47)], [X(6.12), Y(-0.47)], [X(NUT), Y(-0.38)]], '#3b2a1e', K.INK, 1.4);
    c.strokeStyle = '#aab6c8'; c.lineWidth = 1.4; c.beginPath(); const fr = n => NUT + LS * (1 - Math.pow(2, -n / 12)); for (let n = 1; fr(n) < 6.05; n++) { const x = fr(n), w = 0.38 + 0.09 * (x - NUT) / (6.12 - NUT); c.moveTo(X(x), Y(w)); c.lineTo(X(x), Y(-w)); } c.stroke();
    for (const n of [3, 5, 7, 9]) K.disc(c, X((fr(n) + fr(n - 1)) / 2), Y(0), nar ? 2 : 2.6, '#e8e0cc'); for (const d of [-0.2, 0.2]) K.disc(c, X((fr(12) + fr(11)) / 2), Y(d), nar ? 2 : 2.6, '#e8e0cc');
    K.box(c, X(NUT) - 2, Y(0.4), 4, 0.8 * E.k, '#e8e0cc', K.INK, 1);
    for (let i = 0; i < 6; i++) { if (i === skip) continue; const w = 1.9 - i * 0.18, px = [0.45, 0.8, 1.15][i < 3 ? i : 5 - i]; K.line(c, [[X(px), Y(Math.sign(SY0[i]) * 0.27)], [X(NUT), Y(SY0[i])], [X(SAD), Y(sy(i, SAD))]], '#c9d3e3', w); K.disc(c, X(9.02), Y(sy(i, SAD) * 1.05), 2, '#e8e0cc'); }
  }
  const shape = (x, t) => sy(HI, x) + AMP * Math.sin(3 * Math.PI * (x - NUT) / LS) * Math.cos(2 * Math.PI * F * t);
  const str = (E, t, q = 1) => Array.from({ length: 161 }, (_, i) => { const x = NUT + LS * i / 160; return [E.X(x), E.Y(sy(HI, x) + (shape(x, t) - sy(HI, x)) * q)]; });
  const NODES = [0, 1 / 3, 2 / 3, 1].map(u => NUT + LS * u);
  Potd.add({
    id: 'sph3u-09-standing-nodes', course: 'SPH3U', ch: 9, diff: 2, title: 'Nodes on a guitar string',
    q: 'As the string vibrates, what do the nodes do?', lede: 'A guitar string vibrates in a standing wave with three loops. The rings mark its nodes.',
    picks: [{ a: 'S', label: 'Slide along' }, { a: 'B', label: 'Bob up and down' }, { a: 'N', label: 'Stay still' }], right: 'N',
    ok: 'Right! The nodes stay still.', no: 'Not quite. The nodes stay still.',
    mis: 'A standing wave doesn’t travel along the string.', why: 'Waves going each way along the string add up to zero at the nodes all the time, so only the loops between them swing.',
    aria: 'A guitar lies flat. One string is bent into a standing wave of three loops, frozen at the moment it is bent most. Rings marked Node sit at the two points between the loops.',
    view: { x: [-0.1, 10.15], y: [-2.6, 2.6] }, T, rate: 0.5, note: 'Vibration exaggerated',
    still(c, E) { E.K.lab(c, E); guitar(c, E, HI); },
    frame(c, E, S) {
      const K = E.K, { X, Y, nar } = E, t = S.t, going = S.st !== 'ask';
      /* faint copies of the string at each eighth of a vibration it has passed through */
      if (going) for (let s = 0.125; s <= Math.min(t, 1) + 1e-9; s += 0.125) { c.globalAlpha = 0.35; K.line(c, str(E, s), '#ffd60a', 1.6); c.globalAlpha = 1; }
      const P = str(E, t); K.line(c, P, K.INK, 5); K.line(c, P, '#ffd60a', 2.6);
      /* an antinode's dot moves; the node rings never do */
      const xa = NUT + LS / 2; K.disc(c, X(xa), Y(shape(xa, t)), nar ? 4.5 : 5.5, '#22b8f0', K.INK, 1.4);
      for (const [j, x] of NODES.entries()) { K.disc(c, X(x), Y(sy(HI, x)), nar ? 6 : 7.5, null, K.INK, 4.4); K.disc(c, X(x), Y(sy(HI, x)), nar ? 6 : 7.5, null, '#fff', 2.2);
        if (j === 1 || j === 2) { K.line(c, [[X(x), Y(sy(HI, x)) - (nar ? 9 : 11)], [X(x), Y(1.05) + 9]], 'rgba(255,255,255,.55)', 1.3, [3, 4]); K.txt(c, E, 'Node', X(x), Y(1.05), { a: 'center' }); } }
    },
  });
}
