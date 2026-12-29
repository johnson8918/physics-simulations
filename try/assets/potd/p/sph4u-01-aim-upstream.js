/* sph4u-01-aim-upstream (puzzle of the day) */
/* SPH4U Ch 1: a boat must land at the dock straight across the Ottawa River. Which way should it point? Seen from above.
   Numbers: boat 3.0 m/s through the water, current 1.5 m/s [E], river 60 m wide. Aim upstream at sin(theta) = 1.5 / 3.0, theta = 30° [W of N].
   The current cancels the boat's west part (3.0 sin 30° = 1.5 m/s), leaving 3.0 cos 30° = 2.60 m/s straight across: 60 / 2.60 = 23.1 s.
   (Aimed straight across it would land 1.5 x 20 = 30 m downstream instead.) Vector triangle: 24 px per m/s on a laptop, 18 on a phone. */
{
  const WR = 60, VB = 3.0, VC = 1.5, TH = Math.asin(VC / VB), VY = VB * Math.cos(TH), T = WR / VY, HL = 20;
  const HEAD = { 1: -TH, 2: 0, 3: TH };
  /* the site's boat from above (bow toward -y), turned by ang (rad, clockwise on screen); pale for the faint copies */
  function boat(x, px, py, size, a = 1, ang = 0) {
    const c = { hull: '#e08e2f', deck: '#efa94c', floor: '#8a5f36', plank: '#6d4827', seat: '#d9b680', rim: '#fff4df', line: '#3a2411', vest: '#d5402f', strap: '#ffd9a8', skin: '#e9b98f', hair: '#1c1817', motor: '#23282f', trim: '#e9eef6' };
    const hull = q => { const b = 8.4 + q, f = -20.5 - q * 1.3, r = 13 + q; x.beginPath(); x.moveTo(0, f); x.bezierCurveTo(3.6 + q * 0.4, -16.5, b, -9.5, b, -1.5); x.bezierCurveTo(b, 4.5, b - 0.5, 9, b - 1.3, r); x.quadraticCurveTo(0, r + 1.1, 1.3 - b, r); x.bezierCurveTo(0.5 - b, 9, -b, 4.5, -b, -1.5); x.bezierCurveTo(-b, -9.5, -3.6 - q * 0.4, -16.5, 0, f); x.closePath(); };
    x.save(); x.globalAlpha *= a; x.translate(px, py); x.rotate(ang); x.scale(size, size); x.lineJoin = x.lineCap = 'round';
    hull(1.7); x.fillStyle = 'rgba(6,28,44,.5)'; x.fill();
    x.fillStyle = c.motor; x.strokeStyle = c.trim; x.lineWidth = 0.7; x.beginPath(); x.moveTo(-2.6, 13); x.lineTo(2.6, 13); x.quadraticCurveTo(3.5, 16.4, 2.3, 19); x.quadraticCurveTo(0, 20.2, -2.3, 19); x.quadraticCurveTo(-3.5, 16.4, -2.6, 13); x.closePath(); x.fill(); x.stroke();
    hull(0); x.fillStyle = c.hull; x.fill(); x.strokeStyle = c.line; x.lineWidth = 2.5; x.stroke(); x.strokeStyle = c.rim; x.lineWidth = 1.35; x.stroke();
    hull(-2.1); x.fillStyle = c.floor; x.fill(); x.save(); x.clip(); x.strokeStyle = c.plank; x.lineWidth = 0.55; x.beginPath(); for (const b of [-4.2, -2.1, 0, 2.1, 4.2]) { x.moveTo(b, -18); x.lineTo(b, 13); } x.stroke();
    x.fillStyle = c.deck; x.strokeStyle = c.line; x.lineWidth = 0.8; x.beginPath(); x.moveTo(-9, -21); x.lineTo(9, -21); x.lineTo(9, -9.6); x.quadraticCurveTo(0, -6.6, -9, -9.6); x.closePath(); x.fill(); x.stroke();
    for (const b of [-4.2, 9]) { x.fillStyle = c.seat; x.fillRect(-9, b, 18, 3.1); x.lineWidth = 0.65; x.beginPath(); x.moveTo(-9, b); x.lineTo(9, b); x.moveTo(-9, b + 3.1); x.lineTo(9, b + 3.1); x.stroke(); } x.restore();
    const limb = (...q) => { for (const [k, w] of [[c.line, 2.7], [c.skin, 1.7]]) { x.strokeStyle = k; x.lineWidth = w; x.beginPath(); x.moveTo(q[0], q[1]); x.quadraticCurveTo(q[2], q[3], q[4], q[5]); x.stroke(); } };
    limb(-3.9, 6.2, -5.3, 3.8, -3.5, 1.9); limb(3.9, 6.4, 5.4, 8.6, 2.8, 9.9);
    x.fillStyle = c.vest; x.strokeStyle = c.line; x.lineWidth = 0.8; x.beginPath(); x.ellipse(0, 6.4, 4.7, 2.9, 0, 0, Math.PI * 2); x.fill(); x.stroke(); x.strokeStyle = c.strap; x.lineWidth = 0.9; x.beginPath(); x.moveTo(-3, 4.5); x.lineTo(-3, 8.3); x.moveTo(3, 4.5); x.lineTo(3, 8.3); x.stroke();
    x.fillStyle = c.skin; x.strokeStyle = c.line; x.lineWidth = 0.7; x.beginPath(); x.arc(0, 5, 2.6, 0, Math.PI * 2); x.fill(); x.stroke(); x.fillStyle = c.hair; x.beginPath(); x.arc(0, 5.5, 2.5, Math.PI * 1.08, Math.PI * 1.92, true); x.quadraticCurveTo(0, 2.6, -2.4, 4.8); x.closePath(); x.fill();
    x.restore();
  }
  /* a heading choice: a dashed line from the boat's centre, HL m long, and its badge just past the end */
  const hline = (E, id) => { const a = HEAD[id], [x, y] = E.P([0, 0]), L = HL * E.k, ex = x + Math.sin(a) * L, ey = y - Math.cos(a) * L; return [[x, y - 22 * E.bs], [ex, ey]]; };
  const hbadge = (E, id) => { const a = HEAD[id], [[x0], [ex, ey]] = hline(E, id), d = E.nar ? 15 : 18; return [ex + Math.sin(a) * d, ey - Math.cos(a) * d]; };
  Potd.add({
    id: 'sph4u-01-aim-upstream', course: 'SPH4U', ch: 1, diff: 2, title: 'Landing straight across',
    q: 'Which way should the boat point?', lede: 'The boat must land at the dock straight across the Ottawa River, while the current flows east.',
    picks: [{ a: '1', label: 'Upstream', n: '1' }, { a: '2', label: 'Straight across', n: '2' }, { a: '3', label: 'Downstream', n: '3' }], right: '1',
    ok: 'Right! It points a little upstream.', no: 'Not quite. It points a little upstream.',
    mis: 'To go straight across, don’t point straight across.', why: 'Pointed upstream, part of the boat’s velocity cancels the current, so what is left carries it straight across.',
    aria: 'The Ottawa River seen from above, with the current flowing east. A boat waits at a dock on the south bank, and a second dock sits straight across on the north bank. Three dashed lines leave the boat: 1 points a little upstream, 2 straight across, 3 a little downstream.',
    view: { x: [-58, 78], y: [-12, 82], nar: { x: [-38, 58], y: [-12, 86] } }, T, rate: 4, hold: 1.6, note: 'Seen from above', slow: '4× faster',
    setup(E) { E.bs = E.nar ? 0.82 : 1.1; E.Lh = 20.5 * E.bs / E.k; E.u = E.nar ? 18 : 24; },
    still(c, E) {
      const K = E.K, { W, H, nar, k, X, Y } = E, yN = Y(WR + E.Lh), yS = Y(-E.Lh), sand = Math.max(5, k * 1.6);
      K.bands(c, W, yN, yS, ['#1c566f', '#174c68', '#12405c', '#12405c', '#12405c', '#174c68', '#1c566f']);
      for (const [a, b, s] of [[0, yN - sand, yN], [yS, yS + sand, yS]]) { c.fillStyle = '#23402f'; c.fillRect(0, a === 0 ? 0 : b, W, a === 0 ? yN - sand : H - b); c.fillStyle = '#a08f66'; c.fillRect(0, a === 0 ? b : a, W, sand); c.strokeStyle = 'rgba(214,236,246,.4)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(0, s); c.lineTo(W, s); c.stroke(); }
      c.strokeStyle = '#3f6e4c'; c.lineWidth = 1; c.beginPath(); for (let i = 0; i < 70; i++) { const x = W * K.sd(i + 200), y = i % 2 ? (yN - sand - 4) * K.sd(i + 300) : yS + sand + 4 + (H - yS - sand - 4) * K.sd(i + 300); if (y < 4 || y > H - 2) continue; c.moveTo(x - 2, y); c.lineTo(x, y - 4); c.lineTo(x + 2, y); } c.stroke();
      const tree = (px, py, r) => { const L = [[-0.5, 0.15, 0.62], [0.48, 0.22, 0.6], [0.05, -0.38, 0.66], [0, 0.1, 0.7]]; c.fillStyle = 'rgba(6,16,10,.38)'; c.beginPath(); for (const [i, j, q] of L) { c.moveTo(px + (i + 0.3 + q) * r, py + (j + 0.4) * r); c.arc(px + (i + 0.3) * r, py + (j + 0.4) * r, q * r, 0, K.TAU); } c.fill(); for (const [g, col] of [[1.2, '#123222'], [0, '#2c6a43']]) { c.fillStyle = col; c.beginPath(); for (const [i, j, q] of L) { c.moveTo(px + i * r + q * r + g, py + j * r); c.arc(px + i * r, py + j * r, q * r + g, 0, K.TAU); } c.fill(); } c.fillStyle = '#4f9a66'; c.beginPath(); for (const [i, j, q] of L.slice(0, 3)) { c.moveTo(px + (i - 0.15) * r + q * 0.45 * r, py + (j - 0.18) * r); c.arc(px + (i - 0.15) * r, py + (j - 0.18) * r, q * 0.45 * r, 0, K.TAU); } c.fill(); };
      const tr = nar ? 8 : 11; for (const fx of [0.56]) if (yN - sand > tr * 2 + 6) tree(W * fx, (yN - sand) / 2 + 2, tr); for (const fx of [0.1, 0.78, 0.92]) if (H - yS - sand > tr * 2 + 6) tree(W * fx, (yS + sand + H) / 2, tr);
      /* the two docks, straight across from each other, just east of the crossing line: the boat waits and lands alongside a dock, never on top of it */
      const w = nar ? 14 : 19, l = X(0) + 14 * E.bs, dl = nar ? 14 : 20;
      /* a wooden dock: planks across with dark gaps, a lighter top edge, and a post at each corner */
      const dock = (top, h, out) => { c.fillStyle = 'rgba(4,20,34,.45)'; c.fillRect(l + 2, top + 2, w, h); K.box(c, l, top, w, h, '#a4814f', '#3e2b15', 1.3); c.fillStyle = '#c29b62'; c.fillRect(l + 1, top + 1, 2, h - 2);
        c.strokeStyle = '#5f4727'; c.lineWidth = 0.9; c.beginPath(); for (let y = top + 4; y < top + h - 1; y += 4) { c.moveTo(l + 1, y); c.lineTo(l + w - 1, y); } c.stroke();
        for (const px of [l + 1.5, l + w - 1.5]) K.disc(c, px, out, nar ? 2.2 : 2.8, '#4a3520', '#c9a46e', 1); };
      dock(yS - dl + 2, dl + sand, yS - dl + 3.5); dock(yN - sand - 2, dl + sand, yN + dl - 3.5);
    },
    frame(c, E, S) {
      const K = E.K, { X, Y, P, k, nar, W, u, bs } = E, going = S.st !== 'ask', t = going ? Math.min(S.t, T) : 0, time = going ? S.t : S.now * 4, yN = Y(WR + E.Lh), yS = Y(-E.Lh);
      /* the water drifts east with the current, and the current's arrow */
      c.save(); c.beginPath(); c.rect(0, yN, W, yS - yN); c.clip(); c.strokeStyle = 'rgba(200,228,255,.2)'; c.lineWidth = 1.4; c.beginPath();
      for (let j = 0; j < 16; j++) { const x = -70 + ((160 * K.sd(j + 1) + VC * time) % 160), y = Y(WR * (0.06 + 0.88 * K.sd(j + 40))); c.moveTo(X(x), y); c.lineTo(X(x) + k * 3, y); } c.stroke(); c.restore();
      const ca = X(nar ? -30 : -46), cy = Y(nar ? 10 : 12); K.arrow(c, ca, cy, ca + VC * u, cy, '#22b8f0', nar ? 2.5 : 3); K.txt(c, E, 'Current', ca, cy - (nar ? 15 : 17), { c: '#9fdcf7' });
      /* the three headings to choose from */
      const fade = S.st === 'done' ? 1 : 0;
      for (const id of ['1', '2', '3']) K.dashed(c, hline(E, id), going && id !== this.right && id !== S.pick ? 0.62 * (1 - K.clamp(S.t / 2, 0, 1)) : 0.62 - (id === this.right ? 0.1 : 0.4) * fade);
      /* once it plays, only the picked and the right badge stay */
      const keep = id => id === this.right || id === S.pick;
      for (const id of ['1', '2', '3']) { c.globalAlpha = going && !keep(id) ? 1 - K.clamp(S.t / 2, 0, 1) : 1; if (c.globalAlpha > 0.01) K.badge(c, E, id, ...hbadge(E, id), going && id === S.pick); c.globalAlpha = 1; }
      /* the crossing: pointed 30° upstream, moving straight across; faint copies every 4 s */
      if (going) { K.line(c, [[X(0), yS - 4], [X(0), yN + 4]], 'rgba(255,255,255,.28)', 1.4, [4, 6]); for (let s = 4; s <= t + 1e-9 && s < T; s += 4) boat(c, X(0), Y(VY * s), bs, 0.32, -TH); }
      boat(c, X(0), Y(VY * t), bs, 1, going ? -TH * K.clamp(S.t / 0.6, 0, 1) : 0);
      /* the vector triangle once it lands: boat (green) plus current (cyan) gives straight across (yellow) */
      if (S.after >= 0) { c.globalAlpha = K.clamp(S.after * 2, 0, 1); const ax = X(nar ? 40 : 50), by = Y(nar ? 8 : 12), ty = by - VY * u, gx = ax - VC * u;
        K.arrow(c, ax, by, gx, ty, '#3ddc84', nar ? 2.5 : 3); K.arrow(c, gx, ty, ax, ty, '#22b8f0', nar ? 2.5 : 3); K.arrow(c, ax + 1, by, ax + 1, ty + (nar ? 7 : 8), '#ffd60a', nar ? 2.5 : 3);
        K.txt(c, E, 'boat', gx - 6 + VC * u * 0.1, (by + ty) / 2, { a: 'right', c: '#3ddc84' }); K.txt(c, E, 'current', (gx + ax) / 2, ty - (nar ? 13 : 15), { a: 'center', c: '#22b8f0' }); K.txt(c, E, 'across', ax + 9, (by + ty) / 2 + 4, { c: '#ffd60a' });
        c.globalAlpha = 1; }
      const gap = nar ? 18 : 21, R = W - 12; K.txt(c, E, 'Boat 3.0 m/s', R, 10, { a: 'right', b: 'top', c: '#3ddc84' }); K.txt(c, E, 'Current 1.5 m/s', R, 10 + gap, { a: 'right', b: 'top', c: '#22b8f0' });
    },
    hit(x, y, E) { let best = null, d0 = 20; for (const id of ['1', '2', '3']) { const [a, b] = hline(E, id), pts = Array.from({ length: 9 }, (_, i) => [a[0] + (b[0] - a[0]) * (i + 2) / 10, a[1] + (b[1] - a[1]) * (i + 2) / 10]); pts.push(hbadge(E, id)); const d = E.K.near(x, y, pts); if (d < d0) { d0 = d; best = id; } } return best; },
  });
}
