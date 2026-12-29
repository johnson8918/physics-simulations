/* sph3u-01-heavy-light-drop (puzzle of the day) */
/* SPH3U Ch 1: a heavy ball (2 kg) and a light ball (50 g) let go together in a tube with the air pumped out. Which lands first?
   Numbers: both bottoms start 1.40 m above the tube floor, a = 9.81 m/s² down for both, so both land after sqrt(2 × 1.40 / 9.81) = 0.53 s.
   Faint copies every 0.1 s, joined by level lines. */
{
  const G = 9.81, DH = 1.4, TF = Math.sqrt(2 * DH / G), YF = 0.1, HW = 0.3, XB = 0.15;
  Potd.add({
    id: 'sph3u-01-heavy-light-drop', course: 'SPH3U', ch: 1, diff: 2, title: 'Heavy and light, no air',
    q: 'Which ball reaches the bottom first?', lede: 'A heavy ball and a light ball are let go together in a tall tube with the air pumped out.',
    picks: [{ a: 'H', label: 'Heavy ball', dot: '#22b8f0' }, { a: 'S', label: 'Same time' }, { a: 'L', label: 'Light ball', dot: '#ffd60a' }], right: 'S',
    ok: 'Right! They land at the same time.', no: 'Not quite. They land at the same time.',
    mis: 'Heavier objects do not fall faster.', why: 'With no air, every object falls with the same acceleration, 9.81 m/s² down, whatever its mass.',
    aria: 'A tall glass tube stands on a lab bench next to a pump that took the air out. At the top, two small magnets hold a heavy 2 kg ball and a light 50 g ball side by side at the same height.',
    view: { x: [-1.7, 1.7], y: [-0.3, 2.04], nar: { x: [-1.25, 1.35], y: [-0.3, 2.1] } }, T: TF, rate: 0.22, hold: 1.4, note: 'No air in the tube',
    setup(E) { E.m = E.nar ? 0.95 : 1.2; E.rm = E.r / E.k; E.px = E.nar ? 0.62 : 0.86; },
    yc(E, s) { return YF + E.rm + DH - G * Math.min(s, TF) ** 2 / 2; },
    still(c, E) {
      const K = E.K, A = PotdArt, { X, Y, k, m, W, H } = E; K.lab(c, E);
      /* the lab table from the cart demo (carts.js), top at the bench row */
      const tb = Math.max(9, 0.07 * k), lw = E.nar ? 9 : 12; A.table(c, -4, W + 4, Y(0), tb, H + 6, [16, W - 16 - lw], lw, 6);
      /* the tube: a glass cylinder (the beaker's glass: pale fill, light edges, two highlight strips, faint rims) between steel caps with rubber seals */
      const l = X(-HW), r = X(HW), gt = Y(1.8), gb = Y(YF), w = r - l, ry = w * 0.08;
      c.fillStyle = 'rgba(196,214,240,.13)'; c.fillRect(l, gt, w, gb - gt);
      for (const y of [gt + 3, gb - 3]) { c.beginPath(); c.ellipse((l + r) / 2, y, w / 2, ry, 0, Math.PI, K.TAU); c.strokeStyle = 'rgba(220,232,248,.4)'; c.lineWidth = 1.1; c.stroke(); }
      /* the glass's shine strips are drawn in frame(), over the balls, since the balls fall inside the tube behind its front glass */
      K.line(c, [[l, gt], [l, gb]], '#dbe6f5', 1.8); K.line(c, [[r, gt], [r, gb]], '#dbe6f5', 1.8);
      const cap = (y0, y1) => { const a0 = X(-HW - 0.07), a1 = X(HW + 0.07); A.rbox(c, a0, y0, a1 - a0, y1 - y0, 2.5, '#5d6b82', A.EDGE, 1.3); c.fillStyle = '#aebacb'; c.fillRect(a0 + 2, y0 + 1.5, a1 - a0 - 4, Math.max(1.2, (y1 - y0) * 0.18)); c.fillStyle = '#46546b'; c.fillRect(a0 + 2, y1 - (y1 - y0) * 0.3, a1 - a0 - 4, (y1 - y0) * 0.22); for (const q of [0.1, 0.9]) A.disc(c, a0 + (a1 - a0) * q, (y0 + y1) / 2, Math.max(1.5, (y1 - y0) * 0.16), '#2c3950', '#cfd8e6', 0.9); };
      c.fillStyle = '#1c2535'; c.fillRect(l - 2, gb - 3, w + 4, 3); c.fillRect(l - 2, gt, w + 4, 3);
      cap(Y(YF), Y(0)); cap(Y(1.88), Y(1.8));
      /* the hose: dark rubber with a light strip, from the pump's port to a valve on the base */
      const px = X(E.px), pw = (E.nar ? 0.42 : 0.5) * k, ph = 0.3 * k, pt = Y(0) - ph - 3, vx = X(HW + 0.07), vy = Y(0.05);
      A.rbox(c, vx - 1, vy - 4 * m, 7 * m, 8 * m, 1.5, '#5d6b82', A.EDGE, 1); 
      const hose = () => { c.beginPath(); c.moveTo(vx + 6 * m, vy); c.quadraticCurveTo((vx + px) / 2, Y(0) - 2, px - 3 * m, pt + ph * 0.72); };
      hose(); c.strokeStyle = '#cfd8e6'; c.lineWidth = 7.4 * m; c.stroke(); hose(); c.strokeStyle = '#1c2535'; c.lineWidth = 5 * m; c.stroke(); hose(); c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = 1.2; c.stroke();
      /* the vacuum pump: a body like the hot plate's, cooling fins, rubber feet, a port, a switch and a gauge reading zero pressure */
      for (const q of [0.1, 0.78]) A.rbox(c, px + pw * q, Y(0) - 3.5, pw * 0.12, 3.5, 1, '#222b3b', null);
      A.rbox(c, px - 4 * m, pt + ph * 0.62, 5 * m, ph * 0.2, 1.2, '#5d6b82', A.EDGE, 1);
      A.rbox(c, px, pt, pw, ph, 4, '#47566f', '#9fb0c9', 1.4); c.fillStyle = '#5a6a86'; c.fillRect(px + 2, pt + 2, pw - 4, Math.max(1.5, ph * 0.08)); c.fillStyle = '#3a475d'; c.fillRect(px + 2, pt + ph * 0.84, pw - 4, ph * 0.12);
      c.strokeStyle = '#2f3a4f'; c.lineWidth = 1.4; c.beginPath(); for (let i = 0; i < 5; i++) { const fx = px + pw * (0.66 + i * 0.065); c.moveTo(fx, pt + ph * 0.2); c.lineTo(fx, pt + ph * 0.76); } c.stroke();
      A.rbox(c, px + pw * 0.66, pt + ph * 0.06, pw * 0.26, ph * 0.08, 1, '#2f3a4f', null); A.disc(c, px + pw * 0.86, pt + ph * 0.1, Math.max(1.8, ph * 0.05), '#3ddc84', null);
      const gx = px + pw * 0.33, gy = pt + ph * 0.5, gr = Math.min(pw, ph) * 0.34; A.disc(c, gx, gy, gr + 1.5, '#aebacb', null); A.disc(c, gx, gy, gr, '#eef2f8', '#2c3950', 1.2);
      c.strokeStyle = '#e5484d'; c.lineWidth = 2; c.beginPath(); c.arc(gx, gy, gr * 0.78, Math.PI * 1.85 - 0.25, Math.PI * 1.85 + 0.25); c.stroke();
      c.strokeStyle = '#2c3950'; c.lineWidth = 1.1; c.beginPath(); for (let i = 0; i <= 6; i++) { const ang = Math.PI * (0.85 + i * 0.217); c.moveTo(gx + Math.cos(ang) * gr * 0.62, gy + Math.sin(ang) * gr * 0.62); c.lineTo(gx + Math.cos(ang) * gr * 0.86, gy + Math.sin(ang) * gr * 0.86); } c.stroke();
      K.line(c, [[gx, gy], [gx + Math.cos(Math.PI * 0.85) * gr * 0.74, gy + Math.sin(Math.PI * 0.85) * gr * 0.74]], '#e5484d', 1.8); A.disc(c, gx, gy, Math.max(1.6, gr * 0.12), '#2c3950');
    },
    frame(c, E, S) {
      const K = E.K, { X, Y, r, nar, m } = E, going = S.st !== 'ask', s = going ? S.t : 0, top = this.yc(E, 0), yc0 = Y(top), arm = yc0 - r - 5 * m;
      /* the holder: a rod from the top cap and a small electromagnet over each ball, which lets go when the answer starts */
      const A = PotdArt, mw = r * 1.3, mh = 7 * m, my = yc0 - r - mh - 1; A.rbox(c, X(0) - 2.5 * m, Y(1.8), 5 * m, my - 3 * m - Y(1.8), 1, '#5d6b82', A.EDGE, 1); A.rbox(c, X(-XB) - 2 * m, my - 4 * m, X(XB) - X(-XB) + 4 * m, 4 * m, 1, '#5d6b82', A.EDGE, 1);
      for (const bx of [-XB, XB]) { const l = X(bx) - mw / 2; A.rbox(c, l, my, mw, mh, 1.5, '#3a4b68', A.EDGE, 1.1); c.fillStyle = '#b87333'; c.fillRect(l + 2, my + 1.5, mw - 4, mh - 3); c.strokeStyle = '#7a4a1e'; c.lineWidth = 1; c.beginPath(); for (let i = 1; i < 6; i++) { const q = l + 2 + (mw - 4) * i / 6; c.moveTo(q, my + 1.5); c.lineTo(q, my + mh - 1.5); } c.stroke(); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(l + 2, my + 1.5, mw - 4, 1); }
      if (going) { for (let q = 0.1; q < Math.min(s, TF) - 1e-9; q += 0.1) { const y = Y(this.yc(E, q)); K.line(c, [[X(-XB) + r, y], [X(XB) - r, y]], 'rgba(255,255,255,.55)', 1.4, [3, 3]); K.ball(c, E, X(-XB), y, '#22b8f0', '', 0.3); K.ball(c, E, X(XB), y, '#ffd60a', '', 0.3); } }
      const y = Y(this.yc(E, s)); K.ball(c, E, X(-XB), y, '#22b8f0'); K.ball(c, E, X(XB), y, '#ffd60a');
      { const l = X(-HW), r = X(HW), gt = Y(1.8), gb = Y(YF), w = r - l; /* the tube's front glass: its shine strips go over the balls inside */
        c.fillStyle = 'rgba(255,255,255,.08)'; c.fillRect(l + w * 0.08, gt + 4, w * 0.12, gb - gt - 8);
        K.line(c, [[r - w * 0.13, gt + (gb - gt) * 0.1], [r - w * 0.13, gb - (gb - gt) * 0.22]], 'rgba(255,255,255,.38)', Math.max(2, w * 0.035));
        K.line(c, [[l + w * 0.13, gt + (gb - gt) * 0.3], [l + w * 0.13, gt + (gb - gt) * 0.55]], 'rgba(255,255,255,.22)', 1.6); }
      K.txt(c, E, '2 kg', X(-HW) - 8, yc0, { a: 'right', c: '#22b8f0' }); K.txt(c, E, '50 g', X(HW) + 8, yc0, { c: '#ffd60a' });
      if (S.after >= 0) { c.globalAlpha = K.clamp(S.after * 2, 0, 1); const lab = TF.toFixed(2) + ' s', ly = Y(YF + E.rm); K.txt(c, E, 'Both ' + lab, X(-HW) - 8, ly, { a: 'right' }); c.globalAlpha = 1; }
      K.txt(c, E, 't = ' + Math.min(s, TF).toFixed(2) + ' s', E.W - 12, 10, { a: 'right', b: 'top' });
    },
    hit(x, y, E) { const yc = E.Y(this.yc(E, 0)), d = bx => Math.hypot(x - E.X(bx), y - yc); return d(-XB) < E.r + 10 ? 'H' : d(XB) < E.r + 10 ? 'L' : null; },
  });
}
