/* sph4u-05-newtons-cradle (puzzle of the day) */
/* SPH4U Ch 5: a Newton's cradle with five equal steel balls. Two balls are pulled back together and let go.
   Numbers: strings L = 0.20 m, pulled to 40°, so the balls drop L(1 − cos40°) = 4.7 cm and arrive at √(2gh) = 0.96 m/s.
   The swing is worked out from θ'' = −(g/L) sin θ (not the small-angle shortcut): a quarter swing takes 0.234 s.
   Two balls out at 0.96 m/s is the only way to keep both Σp = 2mv and ΣEk = mv² (one ball would need 2v for the momentum, but then it
   would have 2mv² of Ek). So the last two balls swing out the same way, back up to the same 40°. */
{
  const G = 9.81, L = 0.2, TH0 = 40 * Math.PI / 180, YP = 0.31, N = 5, STEEL = '#b9c4d4', YE = '#ffd60a';
  /* the incoming swing, from 40° down to the bottom, in steps of 0.5 ms */
  const TAB = (() => { const a = [TH0]; let th = TH0, w = 0, dt = 5e-4; while (th > 0) { w -= G / L * Math.sin(th) * dt; th += w * dt; a.push(Math.max(0, th)); } return a; })();
  const TQ = (TAB.length - 1) * 5e-4, th = s => { const i = K0.clamp(s / 5e-4, 0, TAB.length - 1), j = Math.floor(i), f = i - j; return TAB[j] + (TAB[Math.min(j + 1, TAB.length - 1)] - TAB[j]) * f; };
  const K0 = Potd.kit;
  Potd.add({
    id: 'sph4u-05-newtons-cradle', course: 'SPH4U', ch: 5, diff: 5, title: 'Newton’s cradle, two balls',
    q: 'How many balls fly out the other side?', lede: 'Two balls of the cradle are pulled back together and let go.',
    picks: [{ a: '1', label: 'One ball' }, { a: '2', label: 'Two balls' }, { a: '3', label: 'Three balls' }], right: '2',
    ok: 'Right! Two balls fly out.', no: 'Not quite. Two balls fly out.',
    mis: 'Momentum and kinetic energy must both be kept.', why: 'One ball flying out at twice the speed keeps Σp but doubles Ek. Only two balls at the same speed keep both.',
    aria: 'A Newton’s cradle with five steel balls hanging in a row from a frame on a lab bench. The two balls on the left are pulled out together to the left, shown in yellow.',
    view: { x: [-0.36, 0.36], y: [-0.06, 0.37], nar: { x: [-0.3, 0.3], y: [-0.06, 0.4] } }, T: 2 * TQ, rate: 0.2, hold: 1.5, note: 'No air resistance',
    setup(E) { E.rr = E.r / E.k; E.xs = Array.from({ length: N }, (_, i) => (i - 2) * 2 * E.rr); },
    ang(t, i) { if (i < 2) return t < TQ ? -th(t) : 0; if (i > 2) return t > TQ ? th(2 * TQ - t) : 0; return 0; },
    still(c, E) {
      const K = E.K, { X, Y, k, nar } = E, m = nar ? 0.95 : 1.2; K.lab(c, E); window.PotdArt.table(c, -4, E.W + 4, Y(0), Math.max(11, k * 0.035), E.H + 12, [14, E.W - 28], 13, 6); /* the carts.js lab table */
      /* the frame (no demo has one; drawn in the demos' style): a walnut base board on rubber feet, and one chrome tube bent into two posts and a top bar,
         with a small eyelet where each string ties on */
      const A = window.PotdArt, a = X(-0.26), b = X(0.26), bt = Y(0) - 10 * m, top = Y(YP) - 2 * m, R = 9 * m, tw = 4.6 * m;
      for (const x of [a - 4 * m, b + 4 * m]) A.rbox(c, x - 7 * m, Y(0) - 3 * m, 14 * m, 3 * m, 1, '#1d222c', null);
      A.rbox(c, a - 14 * m, bt, b - a + 28 * m, 8 * m, 2, '#6b4527', '#c39a63', 1.2); c.fillStyle = '#94693a'; c.fillRect(a - 13 * m, bt + 1, b - a + 26 * m, 2 * m); c.fillStyle = '#4f321b'; c.fillRect(a - 13 * m, bt + 5 * m, b - a + 26 * m, 1.5 * m);
      for (const x of [a, b]) A.rbox(c, x - 6 * m, bt - 3 * m, 12 * m, 3.4 * m, 1.2, '#8b9ab3', A.INK, 1);
      const P = [[a, bt - 2 * m], [a, top + R], [a, top, a + R, top], [b - R, top], [b, top, b, top + R], [b, bt - 2 * m]];
      A.seg(c, P, A.INK, tw + 2.6); A.seg(c, P, '#aebacb', tw); A.seg(c, P.map(q => q.map((v, i) => v + (i % 2 ? -tw * 0.22 : -tw * 0.22))), '#eef3fa', tw * 0.3);
      for (const x of E.xs) { A.disc(c, X(x), Y(YP) + 1.5, 2 * m, '#5d6b82', '#eef3fa', 0.9); }
    },
    frame(c, E, S) {
      const K = E.K, { X, Y, k, rr, nar, W } = E, t = S.st === 'ask' ? 0 : S.t, at = (i, q) => [E.xs[i] + L * Math.sin(q), YP - L * Math.cos(q)];
      /* where the pulled balls started, and the level they come back to */
      if (S.st !== 'ask') { const y = Y(YP - L * Math.cos(TH0)); for (let i = 0; i < 2; i++) K.ball(c, E, ...E.P(at(i, -TH0)), YE, '', 0.25);
        if (t > TQ) { c.globalAlpha = K.clamp((t - TQ) / (0.6 * TQ), 0, 1); K.line(c, [[E.X(at(0, -TH0)[0]) - rr * k - 8, y], [E.X(at(4, TH0)[0]) + rr * k + 8, y]], 'rgba(255,255,255,.5)', 1.4, [6, 5]); c.globalAlpha = 1; } }
      for (let i = 0; i < N; i++) { const q = this.ang(t, i), [x, y] = at(i, q); K.line(c, [[X(E.xs[i]), Y(YP) + 1], [X(x), Y(y)]], '#cfd8e6', 1.3); }
      for (let i = 0; i < N; i++) { const [x, y] = at(i, this.ang(t, i)); K.ball(c, E, X(x), Y(y), i < 2 ? YE : STEEL); }
      if (S.after >= 0) { c.globalAlpha = K.clamp(S.after * 2, 0, 1); K.txt(c, E, 'Two in, two out', W - 12, 10, { a: 'right', b: 'top' }); K.txt(c, E, 'Same height', W - 12, 10 + (nar ? 18 : 21), { a: 'right', b: 'top', c: '#aab6c8' }); c.globalAlpha = 1; }
    },
  });
}
