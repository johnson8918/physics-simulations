/* sph3u-04-terminal-speed (puzzle of the day) */
/* SPH3U Ch 4: a 70 kg skydiver falling belly down at terminal speed, 55 m/s.
   Numbers: F_g = 70 x 9.81 = 687 N down. At terminal speed a = 0, so air resistance F_air = 687 N up: balanced.
   She drops 55 m every second: the height reading falls from 2400 m by 55 m/s, and the speed stays 55 m/s. The camera follows her, so the clouds slide up past her. */
{
  const OR = '#ff9f43', VT = 55, H0 = 2400;
  const flab = (c, E, s, sub, x, y, o = {}) => { const K = E.K, fs = E.nar ? 14 : 16, ss = E.nar ? 12 : 13; c.font = `700 ${fs}px "Hanken Grotesk",system-ui`; const w1 = c.measureText(s).width; c.font = `700 ${ss}px "Hanken Grotesk",system-ui`; const w = w1 + 1 + c.measureText(sub).width, x0 = o.a === 'right' ? x - w : o.a === 'center' ? x - w / 2 : x; K.txt(c, E, s, x0, y, { s: fs, c: o.c }); K.txt(c, E, sub, x0 + w1 + 1, y + fs * 0.32, { s: ss, c: o.c }); return w; };
  /* the terminal-speed demo's skydiver (PotdArt), belly down, facing right; s = 1 is about 100 px long */
  const diver = (c, x, y, s) => PotdArt.skydiver(c, x + 4 * s, y, s, { pose: 'fall', m: 70 });
  Potd.add({
    id: 'sph3u-04-terminal-speed', course: 'SPH3U', ch: 4, diff: 3, title: 'At terminal speed',
    q: 'Which forces act on her at terminal speed?', lede: 'A skydiver has fallen long enough that her speed no longer changes.',
    picks: [{ a: 'N', label: 'No forces' }, { a: 'G', label: 'Gravity only' }, { a: 'B', label: 'Balanced forces' }], right: 'B',
    ok: 'Right! Gravity and air resistance are balanced.', no: 'Not quite. Gravity and air resistance are balanced.',
    mis: 'Constant speed doesn’t mean gravity has gone.', why: 'Gravity still pulls down with her full weight. Air resistance has grown to match it, so the net force is zero.',
    aria: 'A skydiver in an orange suit falls belly down through the night sky, with clouds around her. Top right: her speed, 55 metres per second, and her height.',
    view: { x: [-3, 3], y: [-2, 2] }, T: 3, rate: 0.6, hold: 1.4, note: 'With air resistance', slow: '',
    still(c, E) { const K = E.K, { W, H } = E; K.night(c, E, { fb: H + 2, shore: false, clouds: [], moon: [W * 0.12, E.nar ? 60 : 74] }); },
    frame(c, E, S) {
      const K = E.K, { W, H, nar } = E, go = S.st !== 'ask', u = nar ? 62 : 84, x = W * (nar ? 0.42 : 0.4), y = H * 0.56;
      /* clouds slide up past her as she falls */
      const sh = (S.now * (nar ? 26 : 34)) % (H + 160);
      for (const [fx, y0, s, kind, tone] of [[0.12, 40, 0.5, 0, 0], [0.3, 160, 0.42, 2, 1], [0.24, 280, 0.6, 1, 1], [0.1, 380, 0.36, 0, 0]]) { let yy = (y0 * H / 360 - sh) % (H + 160); if (yy < -80) yy += H + 160; K.cloud(c, W * fx, yy, (nar ? 0.7 : 1) * s, tone, kind); }
      c.strokeStyle = 'rgba(220,235,255,.35)'; c.lineWidth = 1.4; for (let i = 0; i < 5; i++) { const sx = x + (-0.9 + 0.45 * i) * u, sy = y - 0.6 * u - ((S.now * 90 + i * 37) % 60); c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx, sy - 14); c.stroke(); }
      diver(c, x, y, nar ? 1.1 : 1.5);
      /* the two forces: the same length */
      if (go) { c.globalAlpha = K.clamp(S.t / 0.4, 0, 1); const L = nar ? 50 : 66, xb = x, ds = nar ? 1.1 : 1.5, y0 = y + 11 * ds, y1 = y - 22 * ds; K.arrow(c, xb, y0, xb, y0 + L, OR); flab(c, E, 'F', 'g', xb + 9, y0 + L - 9);
        K.arrow(c, xb, y1, xb, y1 - L, OR); flab(c, E, 'F', 'air', xb + 9, y1 - L + 8);
        if (S.t > 1.2) { c.globalAlpha = K.clamp((S.t - 1.2) / 0.4, 0, 1); K.txt(c, E, ' = 0', x + (nar ? 98 : 128), y, {}); flab(c, E, 'F', 'net', x + (nar ? 98 : 128), y, { a: 'right' }); } c.globalAlpha = 1; }
      K.txt(c, E, 'v = ' + VT + ' m/s', W - 12, 10, { a: 'right', b: 'top' }); K.txt(c, E, 'h = ' + Math.round(H0 - VT * S.t) + ' m', W - 12, nar ? 30 : 34, { a: 'right', b: 'top' });
    },
  });
}
