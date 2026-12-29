/* sph4u-02-two-blocks-push (puzzle of the day) */
/* SPH4U Ch 2: a hand pushes a 2.0 kg block, which pushes a 3.0 kg block, on a frictionless floor. How does the push between the blocks compare with the hand's push?
   Numbers: hand's push 20 N. Both blocks together: a = 20 / (2.0 + 3.0) = 4.0 m/s^2. The 3.0 kg block only needs F = 3.0 x 4.0 = 12 N (less than 20 N).
   Check on the 2.0 kg block: 20 - 12 = 8 N = 2.0 x 4.0. From rest they move 1.28 m in 0.80 s. Arrows: 3 px per N on a laptop, 2.2 on a phone. */
{
  const OR = '#ff9f43', FH = 20, MA = 2.0, MB = 3.0, AC = FH / (MA + MB), FC = MB * AC, T = 0.8, WA = 0.5, WB = 0.62;
  const ink = (c, s, x, y, fs) => { c.font = `800 ${fs}px "Hanken Grotesk",system-ui`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#0f1520'; c.fillText(s, x, y); };
  Potd.add({
    id: 'sph4u-02-two-blocks-push', course: 'SPH4U', ch: 2, diff: 4, title: 'Pushing two blocks',
    q: 'How does the push between the blocks compare with 20 N?', lede: 'A hand pushes the 2.0 kg block with 20 N, and it pushes the 3.0 kg block ahead of it along a frictionless floor.',
    picks: [{ a: 'M', label: 'More' }, { a: 'L', label: 'Less' }, { a: 'E', label: 'The same' }], right: 'L',
    ok: 'Right! The blocks push each other with less than 20 N.', no: 'Not quite. The blocks push each other with less than 20 N.',
    mis: 'A push is not passed on whole through a chain.', why: 'The hand’s 20 N speeds up both blocks, but the 3.0 kg block only needs enough force to speed up itself: 12 N.',
    aria: 'In the lab, a hand presses on the left side of a yellow 2.0 kg block, which touches a cyan 3.0 kg block on its right, on a smooth floor. An arrow shows the hand’s 20 N push; the push between the blocks is marked with a question mark.',
    view: { x: [-0.95, 3.55], y: [-0.32, 1.55], nar: { x: [-0.75, 3.15], y: [-0.32, 1.75] } }, T, rate: 0.35, hold: 1.4, note: 'No friction',
    setup(E) { E.s = E.nar ? 2.2 : 3; },
    still(c, E) {
      const K = E.K, { W, H, Y } = E, fy = Y(0);
      K.lab(c, E); K.box(c, -2, fy, W + 4, H - fy + 2, '#1d2a40', null); K.line(c, [[0, fy], [W, fy]], '#8fa2c2', 1.6);
    },
    frame(c, E, S) {
      const K = E.K, { X, Y, k, nar, W, s } = E, going = S.st !== 'ask', t = going ? S.t : 0, d = AC * t * t / 2, fy = Y(0), fs = nar ? 12 : 13;
      const xa = X(d), xb = X(d + WA), ha = WA * k, hb = WB * k;
      /* painted lab mass blocks (PotdArt.block) */
      window.PotdArt.block(c, xa + ha / 2, fy, ha, ha, { col: '#ffd60a', label: '2.0 kg', ls: nar ? 12 : 14 }); window.PotdArt.block(c, xb + hb / 2, fy, hb, hb, { col: '#22b8f0', label: '3.0 kg', ls: nar ? 12 : 14 });
      /* the hand: a sleeve and a palm on the block's left face */
      const r = nar ? 30 : 40, kk = r * 0.105, wx = xa - 9 * kk - 3, wy = fy - ha * 0.5;
      K.box(c, -8, wy - 3.2 * kk, wx + 10, 6.4 * kk, '#3a5fa8', K.EDGE, 1.4); c.fillStyle = '#2c4b88'; c.fillRect(-7, wy + 1.4 * kk, wx + 8, 1.7 * kk); c.fillStyle = '#5b80c8'; c.fillRect(-7, wy - 2.6 * kk, wx + 8, 1.1 * kk);
      c.strokeStyle = '#27437c'; c.lineWidth = 1.2; c.beginPath(); for (const q of [0.35, 0.62]) { c.moveTo(wx * q, wy - 3.2 * kk + 2); c.quadraticCurveTo(wx * q + 6, wy, wx * q + 1, wy + 3.2 * kk - 2); } c.stroke();
      K.box(c, wx - 3 * kk, wy - 3.4 * kk, 3 * kk, 6.8 * kk, '#27437c', K.EDGE, 1.2); K.line(c, [[wx - 1.5 * kk, wy - 3.2 * kk], [wx - 1.5 * kk, wy + 3.2 * kk]], '#4a6cb4', 1);
      People.hand(c, [wx, wy], 0, r, 1);
      /* the two pushes, drawn above the blocks: on the 2.0 kg block from the hand, and on the 3.0 kg block from the 2.0 kg block */
      const ya = fy - ha - (nar ? 18 : 22), yb = fy - hb - (nar ? 32 : 38), w = nar ? 2.6 : 3, ly = nar ? 13 : 15;
      K.line(c, [[xa, ya + 6], [xa, fy - ha - 3]], 'rgba(255,255,255,.4)', 1.2, [3, 4]); K.line(c, [[xb, yb + 6], [xb, fy - hb - 3]], 'rgba(255,255,255,.4)', 1.2, [3, 4]);
      K.arrow(c, xa, ya, xa + FH * s, ya, OR, w); K.txt(c, E, '20 N', xa + FH * s / 2 - 4, ya - ly, { a: 'center', s: fs });
      if (going) { const f = K.clamp(t / 0.15, 0, 1); K.arrow(c, xb, yb, xb + FC * s * f, yb, OR, w); if (f > 0.9) K.txt(c, E, '12 N', xb + FC * s / 2, yb - ly, { a: 'center', s: fs }); }
      else { K.line(c, [[xb, yb], [xb + FH * s * 0.6, yb]], 'rgba(255,159,67,.75)', 2, [4, 5]); K.txt(c, E, '?', xb + FH * s * 0.3, yb - ly, { a: 'center', s: fs, c: OR }); }
      const gap = nar ? 18 : 21, R = W - 12; K.txt(c, E, 'Hand on 2.0 kg: 20 N', R, 10, { a: 'right', b: 'top' }); K.txt(c, E, '2.0 kg on 3.0 kg: ' + (going ? FC.toFixed(0) + ' N' : '?'), R, 10 + gap, { a: 'right', b: 'top', c: going ? '#ffd60a' : '#e9eef6' });
      if (going) K.txt(c, E, 'a = ' + AC.toFixed(1) + ' m/s²', R, 10 + 2 * gap, { a: 'right', b: 'top', c: '#9fdcf7' });
    },
  });
}
