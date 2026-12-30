/* sph3u-03-cart-and-hanging-mass (puzzle of the day) */
/* SPH3U Ch 3: a 1.0 kg cart on a flat table, pulled by a 0.50 kg hanging mass over a pulley. A spring scale in the string reads the tension.
   Numbers (no friction, light string and scale): F_g of the hanging mass = 0.50 x 9.81 = 4.9 N.
   Held still: tension = 4.9 N. Let go: a = 4.905 / 1.5 = 3.27 m/s^2, tension = cart mass x a = 1.0 x 3.27 = 3.3 N (less than 4.9 N).
   Check on the hanging mass: F_g - F_T = 4.905 - 3.27 = 1.635 N = 0.50 x 3.27. It falls 0.35 m in sqrt(2 x 0.35 / 3.27) = 0.46 s. */
{
  const OR = '#ff9f43', G = 9.81, MC = 1.0, MH = 0.5, AC = MH * G / (MC + MH), FT = MC * AC, FG = MH * G, D = 0.35, TT = Math.sqrt(2 * D / AC), PX = 1.27, PY = 0.012, PR = 0.044, XC = 0.4, CL = 0.3;
  const flab = (c, E, s, sub, x, y, o = {}) => { const K = E.K, fs = E.nar ? 14 : 16, ss = E.nar ? 12 : 13; c.font = `700 ${fs}px "Hanken Grotesk",system-ui`; const w1 = c.measureText(s).width; c.font = `700 ${ss}px "Hanken Grotesk",system-ui`; const w = w1 + 1 + c.measureText(sub).width, x0 = o.a === 'right' ? x - w : o.a === 'center' ? x - w / 2 : x; K.txt(c, E, s, x0, y, { s: fs, c: o.c }); K.txt(c, E, sub, x0 + w1 + 1, y + fs * 0.32, { s: ss, c: o.c }); return w; };
  /* dark words on a bright object, with no halo */
  const ink = (c, s, x, y, fs) => { c.font = `800 ${fs}px "Hanken Grotesk",system-ui`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#0f1520'; c.fillText(s, x, y); };
  Potd.add({
    id: 'sph3u-03-cart-and-hanging-mass', course: 'SPH3U', ch: 3, diff: 5, title: 'Tension with a hanging mass',
    q: 'Once it moves, how does the tension compare with the mass’s weight?', lede: 'A hanging mass pulls a cart along a flat table. A spring scale in the string reads the tension. The cart is held, then let go.',
    picks: [{ a: 'M', label: 'More' }, { a: 'S', label: 'The same' }, { a: 'L', label: 'Less' }], right: 'L',
    ok: 'Right! The tension drops below the weight.', no: 'Not quite. The tension drops below the weight.',
    mis: 'A falling mass doesn’t pull with its full weight.', why: 'The mass speeds up as it falls, so the net force on it is down: the string must pull up less than gravity pulls down.',
    aria: 'On a lab table, a hand holds back a cyan cart. A string runs from the cart over a pulley at the table’s edge and down through a spring scale to a hanging 0.5 kg mass. The scale reads 4.9 N.',
    view: { x: [-0.12, 1.6], y: [-0.75, 0.45] }, T: TT, rate: 0.22, hold: 1.4, note: 'No friction',
    still(c, E) {
      const K = E.K, { X, Y, H, nar } = E, ex = X(1.22), lw = nar ? 9 : 12, tb = nar ? 9 : 12;
      K.lab(c, E);
      /* the cart demo's table (carts.js), its right edge at 1.22 m, and the G-clamp holding the pulley's axle at the edge */
      PotdArt.table(c, X(-0.5), ex, Y(0), tb, H + 6, [X(-0.5) + 14, ex - 14 - lw], lw, nar ? 6 : 8);
      PotdArt.gclamp(c, ex, Y(0), tb, X(PX), Y(PY), nar ? 0.8 : 1);
    },
    frame(c, E, S) {
      const K = E.K, A = PotdArt, { X, Y, k, nar, W } = E, go = S.st !== 'ask', t = S.t, d = AC * t * t / 2, xc = XC + d, hy = PY + PR, sx = X(PX + PR), ys = -0.06 - d;
      /* the lab cart (PotdArt.cart, cyan), CL long, its left end at xc; the string ties to its front hook */
      const cw = CL * k, ch = cw * 0.3, kk = ch / 28, hookX = X(xc) + cw + 8.2 * kk, hookY = Y(0) - ch * 0.62;
      /* the string from the hook to the top of the pulley, over it and down to the scale */
      K.line(c, [[hookX, Y(hy)], [X(PX), Y(hy)]], '#e9eef6', 1.6); c.strokeStyle = '#e9eef6'; c.lineWidth = 1.6; c.beginPath(); c.arc(X(PX), Y(PY), PR * k, -Math.PI / 2, 0); c.stroke(); K.line(c, [[sx, Y(PY)], [sx, Y(ys)]], '#e9eef6', 1.6);
      A.pulley(c, X(PX), Y(PY), PR * k - 2, d / PR);
      A.cart(c, X(xc) + cw / 2, Y(0), cw, { col: '#22b8f0', roll: d * k });
      K.txt(c, E, '1.0 kg', X(xc) + cw / 2, Y(0) - ch - (nar ? 11 : 13), { a: 'center', s: nar ? 12 : 13 });
      /* a hand holds the cart back, then lets go and stays where it was */
      A.hand(c, X(XC) - 10 * kk, hookY, nar ? 6 : 8);
      /* the spring scale in the string, then the hanging 0.5 kg mass on its hook */
      const st = Y(ys), sb = Y(ys - 0.2), sw = nar ? 11 : 14; A.springScale(c, sx, st, sx, sb, { w: sw, v: (go ? FT : FG) / 10 });
      const bw = 0.18 * k, bh = 0.1 * k, bb = sb - sw * 0.12 + 5.6 + bh; A.block(c, sx, bb, bw, bh, { col: '#ffd60a', hook: true, label: '0.5 kg', ls: nar ? 12 : 14 });
      K.txt(c, E, (go ? FT : FG).toFixed(1) + ' N', sx + sw / 2 + 6, (st + sb) / 2, { c: go ? '#ffd60a' : '#e9eef6' });
      /* the hanging mass's free-body diagram: F_T shorter than F_g */
      if (go) { c.globalAlpha = K.clamp(t / 0.12, 0, 1); const cx = X(0.78), cy = Y(-0.42), bw = nar ? 46 : 58, bh = nar ? 24 : 30, Lg = nar ? 44 : 58, Lt = Lg * FT / FG;
        K.box(c, cx - bw / 2, cy - bh / 2, bw, bh, '#3a4b68'); K.txt(c, E, '0.5 kg', cx, cy + 1, { a: 'center', s: nar ? 12 : 13 });
        K.arrow(c, cx, cy + bh / 2, cx, cy + bh / 2 + Lg, OR); flab(c, E, 'F', 'g', cx + 9, cy + bh / 2 + Lg - 9);
        K.arrow(c, cx, cy - bh / 2, cx, cy - bh / 2 - Lt, OR); flab(c, E, 'F', 'T', cx + 9, cy - bh / 2 - Lt + 8);
        K.line(c, [[cx - 14, cy - bh / 2 - Lg], [cx + 14, cy - bh / 2 - Lg]], 'rgba(255,255,255,.6)', 1.5, [4, 3]); c.globalAlpha = 1; }
      K.txt(c, E, 'Weight of hanging mass ' + FG.toFixed(1) + ' N', W - 12, nar ? 30 : 10, { a: 'right', b: 'top' });
    },
  });
}
