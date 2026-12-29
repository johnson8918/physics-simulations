/* sph4u-06-twice-far (puzzle of the day) */
/* SPH4U Ch 6: a 100 kg probe is moved from r to 2r, measured from Earth's centre. What happens to the gravitational force on it?
   Numbers: r = 2R (R = Earth's radius), so F = GMm/r² = mg(R/r)² = 100 × 9.81 / 4 = 245 N. At 2r = 4R, F = 981 / 16 = 61.3 N, one quarter.
   The orange arrow's length is drawn in proportion to F (1 Earth radius for 245 N) the whole way out (F ∝ 1/r²). The probe is just moved out; its motion is not a real trajectory. */
{
  const R0 = 2, R1 = 4, F0 = 9.81 * 100 / 4, OR = '#ff9f43';
  const K = Potd.kit, F = r => F0 * (R0 / r) ** 2, ease = q => q < 0.5 ? 2 * q * q : 1 - 2 * (1 - q) * (1 - q);
  const stars = (c, W, H, n = 44) => { for (let i = 0; i < n; i++) K.disc(c, W * K.sd(i + 3.1), H * K.sd(i + 71.7), 0.7 + 0.7 * K.sd(i + 5.5), `rgba(225,234,255,${0.16 + 0.3 * K.sd(i + 19.3)})`); };
  const earth = (c, x, y, r) => window.PotdArt.earth(c, x, y, r); /* the demos' Earth (things.js): continents, ice caps, a pale rim */
  /* PotdArt's satellite (things.js): gold-foil bus, two blue solar wings (here up and down), a dish that faces Earth; the bus takes the puzzle's colour. About 5.5 s across */
  const sat = (c, x, y, s, col, a = -Math.PI / 2, al = 1) => { const A = window.PotdArt, u = s * 0.13; c.save(); c.globalAlpha *= al; A.satellite(c, x, y, a, u);
    c.translate(x, y); c.rotate(a); c.scale(u, u); A.rbox(c, -5.5, -6.5, 11, 13, 1.5, col, A.EDGE, 1.3 / Math.min(1, u)); c.fillStyle = 'rgba(255,255,255,.45)'; c.fillRect(-4, -5, 2, 10); c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(-5, 2.5, 10, 3.5); c.restore(); };
  Potd.add({
    id: 'sph4u-06-twice-far', course: 'SPH4U', ch: 6, diff: 1, title: 'Twice as far from Earth',
    q: 'What happens to the gravitational force?', lede: 'A 100 kg probe is moved from r to 2r, twice as far from Earth’s centre.',
    picks: [{ a: 'H', label: 'One half' }, { a: 'Q', label: 'One quarter' }, { a: 'S', label: 'The same' }], right: 'Q',
    ok: 'Right! It drops to one quarter.', no: 'Not quite. It drops to one quarter.',
    mis: 'Gravity follows an inverse square, not 1/r.', why: 'F = GMm/r², so doubling r divides the force by 2², which is 4: from 245 N to 61 N.',
    aria: 'Earth on the left with faint lines spreading out from it. A probe sits at distance r from Earth’s centre, with an orange arrow for the pull of gravity on it, pointing at Earth. A dashed mark shows 2r farther out.',
    view: { x: [-1.3, 4.95], y: [-1.78, 1.45] }, T: 2, rate: 0.5, hold: 1.5, note: '', slow: '',
    setup(E) { E.s = E.nar ? 6 : 7.5; E.la = 1.0 * E.k / F0; E.aw = E.nar ? 2.4 : 3; },
    still(c, E) {
      const { W, H, X, Y, k, nar } = E; K.lab(c, E, { grid: false }); stars(c, W, H);
      c.strokeStyle = 'rgba(140,170,220,.16)'; c.lineWidth = 1.2; c.beginPath(); for (let i = 0; i < 16; i++) { const a = (i + 0.5) * K.TAU / 16; c.moveTo(X(Math.cos(a)), Y(Math.sin(a))); c.lineTo(X(6 * Math.cos(a)), Y(6 * Math.sin(a))); } c.stroke();
      earth(c, X(0), Y(0), k); K.disc(c, X(0), Y(0), 3, '#e9eef6', K.INK, 1);
      /* the distances from the centre: r, and 2r */
      for (const [r, y, lab] of [[R0, -1.25, 'r'], [R1, -1.55, '2r']]) { K.line(c, [[X(0), Y(y)], [X(r), Y(y)]], '#cfd8e6', 1.4); for (const q of [0, r]) K.line(c, [[X(q), Y(y) - 5], [X(q), Y(y) + 5]], '#cfd8e6', 1.4); K.txt(c, E, lab, X(r) + 8, Y(y), { w: 'italic 700' }); }
      K.line(c, [[X(0), Y(0) + 4], [X(0), Y(-1.55) - 6]], 'rgba(207,216,230,.45)', 1.2, [3, 4]);
      K.line(c, [[X(R1), Y(0.45)], [X(R1), Y(-1.55) - 6]], 'rgba(207,216,230,.45)', 1.2, [3, 4]); K.line(c, [[X(R0), Y(-0.45)], [X(R0), Y(-1.25) - 6]], 'rgba(207,216,230,.45)', 1.2, [3, 4]);
    },
    frame(c, E, S) {
      const { X, Y, k, s, nar, W } = E, go = S.st !== 'ask', t = go ? S.t : 0, r = R0 + (R1 - R0) * ease(K.clamp(t / 2, 0, 1)), f = F(r), x = X(r), y = Y(0);
      if (go) { const L0 = F0 * E.la; c.globalAlpha = 0.35; sat(c, X(R0), y, s, '#ffd60a'); K.arrow(c, X(R0) - 2.4 * s - 3, y, X(R0) - 2.4 * s - 3 - L0, y, OR, E.aw); c.globalAlpha = 1; }
      sat(c, x, y, s, '#ffd60a'); K.arrow(c, x - 2.4 * s - 3, y, x - 2.4 * s - 3 - Math.max(8, f * E.la), y, OR, E.aw);
      K.txt(c, E, 'F = ' + f.toFixed(0) + ' N', W - 12, 10, { a: 'right', b: 'top', c: OR });
      if (S.after >= 0) { c.globalAlpha = K.clamp(S.after * 2, 0, 1); K.txt(c, E, '¼ of 245 N', W - 12, 10 + (nar ? 18 : 21), { a: 'right', b: 'top' }); c.globalAlpha = 1; }
    },
  });
}
