/* sph4u-05-pucks-angle (puzzle of the day) */
/* SPH4U Ch 5: two 0.20 kg pucks on smooth ice, seen from above. A moves east at 2.0 m/s, B moves north at 1.0 m/s, and they meet at C.
   Numbers: Σp before = 0.40 [E] + 0.20 [N] = 0.447 kg·m/s [E27°N] (tan⁻¹(0.20/0.40) = 26.6°).
   The hit is a glancing elastic one along the line of centres n = [E20°S] (B is just ahead of A and a little south when they touch).
   v_rel = vA − vB = (2.0, −1.0); its part along n is 2.0 cos20° + 1.0 sin20° = 2.22 m/s, which passes from A to B:
   vA' = (2.0, 0) − 2.22 n = (−0.09, 0.76) m/s, vB' = (0, 1.0) + 2.22 n = (2.09, 0.24) m/s. Their sum is still (2.0, 1.0), so Σp after is
   0.447 kg·m/s [E27°N] again (and Ek stays 0.50 J). The arrows are drawn 0.45 m per m/s (tip to tail at C, where they add up to (2.0, 1.0) × 0.45 m, a point on path 3) and 0.30 m per m/s (on the pucks). */
{
  const DG = Math.PI / 180, NX = Math.cos(-20 * DG), NY = Math.sin(-20 * DG), VA = [2, 0], VB = [0, 1], J = 2 * NX + 1 * -NY;
  const VA2 = [VA[0] - J * NX, VA[1] - J * NY], VB2 = [VB[0] + J * NX, VB[1] + J * NY], TC = 0.9, TA = 0.65, Q = 0.45, QP = 0.3, YE = '#ffd60a', CY = '#22b8f0';
  const DIR = { 1: [0, 1], 2: [1, 0], 3: [2 / Math.sqrt(5), 1 / Math.sqrt(5)] }, LEN = 1.25;
  const tip = (id, l = LEN) => [DIR[id][0] * l, DIR[id][1] * l];
  const BADGE = { 1: [0.24, 1.2], 2: [1.47, -0.3], 3: [1.34, 0.67] };
  /* dark words with a white halo, for readings on the pale ice */
  const onIce = (c, E, s, x, y, col) => { c.font = `700 ${E.nar ? 13 : 15}px "Hanken Grotesk",system-ui`; c.textAlign = 'right'; c.textBaseline = 'top'; c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = 'rgba(255,255,255,.85)'; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y); };
  const A = window.PotdArt, INKA = a => `rgba(16,28,48,${a})`, dash = (c, pts, a) => A.seg(c, pts, INKA(a), 2, 'round', [7, 6]);
  Potd.add({
    id: 'sph4u-05-pucks-angle', course: 'SPH4U', ch: 5, diff: 3, title: 'Pucks collide at an angle',
    q: 'Which way does the total momentum point after?', lede: 'Seen from above, puck A slides east and puck B slides north on smooth ice. They hit at the dot and fly apart.',
    picks: [{ a: '1', label: 'Path 1', n: '1' }, { a: '2', label: 'Path 2', n: '2' }, { a: '3', label: 'Path 3', n: '3' }], right: '3',
    ok: 'Right! It points the same way as before.', no: 'Not quite. It points the same way as before.',
    mis: 'A collision can’t change the total momentum.', why: 'The pucks push on each other equally and oppositely, so their momentum changes cancel and Σp keeps its size and direction.',
    aria: 'Seen from above on a hockey rink, puck A with a yellow sticker slides east and puck B with a cyan sticker slides north toward a dot where they will meet. Three dashed arrows start at the dot: 1 points north, 2 points east, 3 points between them, closer to east.',
    view: { x: [-2.4, 2.75], y: [-1.3, 1.5], nar: { x: [-2.25, 2.25], y: [-1.35, 1.6] } }, T: TC + TA, rate: 0.5, hold: 1.4, note: 'No friction',
    setup(E) { const q = E.r / E.k; E.rr = q; E.ac = [-NX * q, -NY * q]; E.bc = [NX * q, NY * q]; },
    pos(E, t) { const s = t - TC, a = s < 0 ? VA : VA2, b = s < 0 ? VB : VB2; return [[E.ac[0] + a[0] * s, E.ac[1] + a[1] * s], [E.bc[0] + b[0] * s, E.bc[1] + b[1] * s], a, b]; },
    still(c, E) {
      const K = E.K, { W, H } = E; K.lab(c, E, { grid: false });
      /* the rink from above (PotdArt.rinkTop): yellow boards, pale ice and skate marks; its own lines are left out so none runs along a path
         */
      A.rinkTop(c, 9, 28, W - 18, H - 37, { lines: false }); /* its top board sits below the corner note */
    },
    frame(c, E, S) {
      const K = E.K, { X, Y, k, nar, r } = E, P = E.P, t = S.st === 'ask' ? 0 : S.t, done = S.st === 'done';
      /* the three choices: dashed arrows from the meeting point */
      for (const id of ['1', '2', '3']) { const [a, b] = tip(id), [hx, hy] = P([a, b]), u = DIR[id], al = done ? (id === this.right ? 0.75 : 0.22) : 0.62;
        dash(c, [P([0, 0]), [hx, hy]], al); K.poly(c, [[hx + u[0] * 2, hy - u[1] * 2], [hx - u[0] * 9 - u[1] * 5, hy + u[1] * 9 - u[0] * 5], [hx - u[0] * 9 + u[1] * 5, hy + u[1] * 9 + u[0] * 5]], INKA(al)); }
      for (const id of ['1', '2', '3']) { c.globalAlpha = done && id !== this.right && id !== S.pick ? 0.45 : 1; K.badge(c, E, id, ...P(BADGE[id]), S.st !== 'ask' && id === S.pick); c.globalAlpha = 1; }
      K.disc(c, ...P([0, 0]), 4, '#e5484d', K.INK, 1.2);
      /* once the pucks have flown apart: their momenta added tip to tail at the meeting point; the sum lands on path 3, the direction Σp had before */
      if (S.after >= 0) { const a = K.clamp(S.after * 2, 0, 1), w = nar ? 2.6 : 3, o = P([0, 0]), e = P([2 * LEN / Math.sqrt(5), LEN / Math.sqrt(5)]);
        c.globalAlpha = a; K.line(c, [o, e], INKA(0.85), 2.6, [8, 6]); const a1 = P([VA2[0] * Q, VA2[1] * Q]); K.arrow(c, ...o, ...a1, YE, w); K.arrow(c, ...a1, ...P([(VA2[0] + VB2[0]) * Q, (VA2[1] + VB2[1]) * Q]), CY, w); c.globalAlpha = 1; }
      /* the pucks, each with its momentum arrow */
      const [pa, pb, va, vb] = this.pos(E, t);
      for (const [p, v, col, lab] of [[pa, va, YE, 'A'], [pb, vb, CY, 'B']]) { const [x, y] = P(p), m = Math.hypot(v[0], v[1]), ux = v[0] / m, uy = -v[1] / m, L = m * QP * k;
        if (S.after < 0) K.arrow(c, x + ux * (r + 3), y + uy * (r + 3), x + ux * (r + 3 + L), y + uy * (r + 3 + L), col, nar ? 2.6 : 3);
        A.puck(c, x, y, r * 1.15, { top: true }); K.disc(c, x, y, r * 0.66, col, null);
        c.fillStyle = K.INK; c.font = `800 ${Math.round(r * 0.95)}px "Hanken Grotesk",system-ui`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(lab, x, y + 1); }
      if (S.after >= 0) { const g = nar ? 18 : 21, o = { a: 'right', b: 'top' }; c.globalAlpha = K.clamp(S.after * 2, 0, 1);
        const yb = E.H - 22 - 2 * g; onIce(c, E, 'Before: 0.45 kg·m/s [E27°N]', E.W - 26, yb, '#4a5a74'); onIce(c, E, 'After: 0.45 kg·m/s [E27°N]', E.W - 26, yb + g, '#0f1b2e'); /* bottom right, on the ice, clear of every path */ c.globalAlpha = 1; }
    },
    hit(x, y, E) { let best = null, d0 = 18; for (const id of ['1', '2', '3']) { const pts = []; for (let i = 2; i <= 10; i++) pts.push(E.P(tip(id, LEN * i / 10))); pts.push(E.P(BADGE[id])); const d = E.K.near(x, y, pts); if (d < d0) { d0 = d; best = id; } } return best; },
  });
}
