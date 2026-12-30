/* sph4u-04-springs-pairs (puzzle of the day) */
/* SPH4U Ch 4: four identical springs (k = 40 N/m, 25 cm long). Two hang side by side (parallel), two end to end (in series). Each pair takes a 1.0 kg block (9.81 N),
   lowered slowly on a little platform until the springs hold it.
   Side by side: each spring carries half the weight, 4.9 N, and stretches 4.9 / 40 = 12 cm, so the pair stretches 12 cm (k = 80 N/m).
   End to end: each spring carries the whole 9.8 N and stretches 25 cm, so the pair stretches 49 cm (k = 20 N/m). Side by side is four times as stiff. */
{
  const K = Potd.kit, KS = 40, M = 1.0, G = 9.81, L = 0.25, TOP = 1.5, BH = 0.1, BW = 0.3, XP = 0.42, XS = 1.2, DROP = 0.62, T = 2.6;
  const SP = M * G / (2 * KS), SS = 2 * M * G / KS;
  /* how far the platform has come down, and each block's stretch: it rides the platform until its springs hold it */
  const plat = t => DROP * K.clamp(t / T, 0, 1), stP = t => Math.min(plat(t), SP), stS = t => Math.min(plat(t), SS);
  /* the mass-on-a-spring demo's coiled spring (PotdArt.spring) hanging from pixel (x, y0) down to y1 */
  const spring = (c, x, y0, y1, w, n = 9) => window.PotdArt.spring(c, x, y0, x, y1, { r: w / 2, w: 2, n });
  const steel = (c, x0, y0, x1, y1, w) => { K.line(c, [[x0, y0], [x1, y1]], K.INK, w + 2.4); K.line(c, [[x0, y0], [x1, y1]], '#aebacb', w); K.line(c, y0 === y1 ? [[x0, y0 - w * 0.22], [x1, y1 - w * 0.22]] : [[x0 - w * 0.22, y0], [x1 - w * 0.22, y1]], '#eef3fa', Math.max(1, w * 0.28)); };
  Potd.add({
    id: 'sph4u-04-springs-pairs', course: 'SPH4U', ch: 4, diff: 4, title: 'Springs side by side or end to end',
    q: 'Which pair of springs is stiffer?', lede: 'All four springs are identical. Each pair is about to take the weight of the same 1.0 kg block.',
    picks: [{ a: 'P', label: 'Side by side' }, { a: 'S', label: 'End to end' }, { a: 'E', label: 'The same' }], right: 'P',
    ok: 'Right! Side by side is stiffer.', no: 'Not quite. Side by side is stiffer.',
    mis: 'Side by side, the springs share the load.', why: 'Side by side, each spring holds half the weight and stretches half as far. End to end, each holds all of it, and the stretches add.',
    aria: 'In a lab, two identical springs hang side by side from a bar above one block, and two more hang end to end above another block. Both blocks are 1.0 kg and rest on small platforms, so the springs are not stretched yet.',
    view: { x: [-0.25, 2.0], y: [0.18, 1.62], nar: { x: [-0.12, 1.72], y: [0.16, 1.62] } }, T, rate: 0.5, hold: 1.6, note: '', slow: '',
    still(c, E) {
      const { k, X, Y } = E;
      K.lab(c, E); const bar = Y(TOP + 0.018); steel(c, X(0.05), bar, X(XS + 0.3), bar, E.nar ? 5 : 6);
      for (const x of [0.05, XS + 0.3]) { window.PotdArt.rbox(c, X(x) - 6, bar - 7, 12, 14, 2, '#39465d', '#c3cfe2', 1.3); K.disc(c, X(x), bar, 2.4, '#566a88', '#c3cfe2', 1); }
      /* where the blocks start: the springs unstretched */
      for (const [x, y] of [[XP, TOP - L], [XS, TOP - 2 * L]]) K.line(c, [[X(x - BW / 2 - 0.06), Y(y)], [X(x + BW / 2 + 0.06), Y(y)]], 'rgba(255,255,255,.4)', 1.3, [4, 4]);
    },
    frame(c, E, S) {
      const { X, Y, k, nar, W } = E, t = S.t, p = plat(t), sp = stP(t), ss = stS(t), wz = nar ? 12 : 15;
      /* side by side */
      const bp = TOP - L - sp; for (const dx of [-0.09, 0.09]) { spring(c, X(XP + dx), Y(TOP), Y(bp) - 7, wz, 9); K.disc(c, X(XP + dx), Y(TOP), 3.2, '#8fa2c2', K.INK, 1); }
      K.line(c, [[X(XP - 0.09), Y(bp) - 7], [X(XP), Y(bp) - 3], [X(XP + 0.09), Y(bp) - 7]], '#aebacb', 1.8);
      window.PotdArt.block(c, X(XP), Y(bp) + BH * k, BW * k, BH * k, { col: '#ffd60a', hook: true, label: '1.0 kg', ls: nar ? 12 : 13 });
      /* end to end, joined by a ring */
      const mid = TOP - L - ss / 2, bs = TOP - 2 * L - ss; spring(c, X(XS), Y(TOP), Y(mid) - 3, wz, 9); spring(c, X(XS), Y(mid) + 3, Y(bs) - 7, wz, 9); K.disc(c, X(XS), Y(TOP), 3.2, '#8fa2c2', K.INK, 1);
      c.beginPath(); c.arc(X(XS), Y(mid), 4, 0, K.TAU); c.strokeStyle = '#8fa2c2'; c.lineWidth = 2.4; c.stroke();
      window.PotdArt.block(c, X(XS), Y(bs) + BH * k, BW * k, BH * k, { col: '#22b8f0', hook: true, label: '1.0 kg', ls: nar ? 12 : 13 });
      /* the platforms, lowered slowly; each block stays behind once its springs hold it */
      for (const [x, y0] of [[XP, TOP - L - BH], [XS, TOP - 2 * L - BH]]) { const py = Y(y0 - p); steel(c, X(x), py + 0.025 * k, X(x), Math.max(py + 0.025 * k, Y(0.1)), nar ? 3.5 : 4); window.PotdArt.rbox(c, X(x - 0.12), py, 0.24 * k, Math.max(5, 0.028 * k), 2, '#4b5f80', '#c3cfe2', 1.2); }
      /* the stretch, and what each spring holds */
      if (S.st !== 'ask') {
        const lab = (x, y, s, a) => K.txt(c, E, s, x, y, { a, s: nar ? 13 : 14 });
        lab(X(XP + BW / 2) + 8, Y(bp - BH / 2), Math.round(sp * 100) + ' cm', 'left'); lab(X(XS + BW / 2) + 8, Y(bs - BH / 2), Math.round(ss * 100) + ' cm', 'left');
        if (S.after >= 0) { c.globalAlpha = K.clamp(S.after * 2, 0, 1); lab(X(XP - 0.09) - (nar ? 12 : 16), Y(TOP - (L + SP) * 0.5), 'each 4.9 N', 'right'); lab(X(XS) + (nar ? 12 : 16), Y(TOP - L * 0.55), 'each 9.8 N', 'left'); c.globalAlpha = 1; }
      }
    },
  });
}
