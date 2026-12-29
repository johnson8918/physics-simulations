/* sph3u-07-paper-stops (puzzle of the day) */
/* SPH3U Ch 7: alpha, beta and gamma rays aimed at paper, aluminum and lead. Alpha (a helium-4 nucleus, charge +2) is stopped by a sheet of paper,
   beta (fast electrons) gets through paper but is stopped by a few millimetres of aluminum, gamma gets through both and is only partly stopped
   by several centimetres of lead (drawn passing at a quarter strength). Particles are shown far slower than real. */
{
  const ROWS = [['A', 'α', '#ffd60a'], ['B', 'β', '#22b8f0'], ['C', 'γ', '#ff7eb6']];
  const lay = E => { const { W, H, nar } = E; return { ys: [0.42, 0.62, 0.82].map(f => f * H), xs: 0.15 * W, bar: [[0.42 * W, nar ? 4 : 5], [0.62 * W, nar ? 8 : 10], [0.82 * W, nar ? 20 : 26]], top: 0.31 * H, bot: 0.93 * H, v: 0.5 * W }; };
  /* particles as the alpha-beta-gamma demo draws them: a proton red with a plus, a neutron dark; alpha = two of each in a yellow ring,
     beta = an electron with a minus, gamma = a wavy photon */
  const AR = window.PotdArt;
  const nucleon = (c, x, y, r, p) => { AR.disc(c, x, y, r, p ? '#e5484d' : '#3a4660', p ? '#ffd9d9' : '#aebcd4', Math.max(0.7, Math.min(1.6, r * 0.2))); if (p && r > 4) { const k = r * 0.5; AR.seg(c, [[x - k, y], [x + k, y]], '#fff', Math.max(1, r * 0.22)); AR.seg(c, [[x, y - k], [x, y + k]], '#fff', Math.max(1, r * 0.22)); } };
  const alpha = (c, x, y, r) => { AR.disc(c, x, y, r * 2.35, 'rgba(10,16,29,.35)', '#ffd60a', 1.6); [[-0.9, -0.9, 1], [0.9, 0.9, 1], [0.9, -0.9, 0], [-0.9, 0.9, 0]].forEach(([a, b, p]) => nucleon(c, x + a * r, y + b * r, r, p)); };
  const beta = (c, x, y, r) => { AR.disc(c, x, y, r, '#22b8f0', '#fff', 1.4); AR.seg(c, [[x - r * 0.5, y], [x + r * 0.5, y]], '#0b1220', Math.max(1.4, r * 0.3)); };
  const gamma = (c, x, y, len, amp, col) => { const p = []; for (let i = 0; i <= 28; i++) p.push([x + len / 2 - len * i / 28, y + amp * Math.sin(i / 28 * Math.PI * 6)]); AR.seg(c, p, '#0b1220', 4.2); AR.seg(c, p, col, 2.4); };
  /* the radiation sign (trefoil) on the source box */
  const trefoil = (c, x, y, R) => { AR.disc(c, x, y, R, '#ffd60a', '#0b1220', 1.4); c.fillStyle = '#0b1220'; for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + i * Math.PI * 2 / 3; c.beginPath(); c.moveTo(x + Math.cos(a - 0.52) * R * 0.3, y + Math.sin(a - 0.52) * R * 0.3); c.arc(x, y, R * 0.82, a - 0.52, a + 0.52); c.arc(x, y, R * 0.3, a + 0.52, a - 0.52, true); c.fill(); } AR.disc(c, x, y, R * 0.17, '#0b1220'); };
  Potd.add({
    id: 'sph3u-07-paper-stops', course: 'SPH3U', ch: 7, diff: 1, title: 'What paper stops',
    q: 'Which one does a sheet of paper stop?', lede: 'Alpha, beta and gamma rays from a source are aimed at paper, then aluminum, then lead.',
    picks: [{ a: 'A', label: 'Alpha', dot: '#ffd60a' }, { a: 'B', label: 'Beta', dot: '#22b8f0' }, { a: 'C', label: 'Gamma', dot: '#ff7eb6' }], right: 'A',
    ok: 'Right! Paper stops alpha.', no: 'Not quite. Paper stops alpha.',
    mis: 'The heaviest radiation is stopped the soonest.', why: 'Big, highly charged alpha particles lose their energy fast. Beta gets through paper, and gamma even gets partly through lead.',
    aria: 'A source on the left aims three rays, alpha, beta and gamma, at a sheet of paper, a plate of aluminum and a block of lead, in that order.',
    view: { x: [0, 16], y: [0, 10.4] }, T: 3.2, rate: 0.5, hold: 1.2, note: '',
    still(c, E) {
      const K = E.K, { W, H, nar } = E, L = lay(E), fs = nar ? 13 : 15; K.lab(c, E);
      /* the source: a lead-lined box (the demo's source block, flat with a dark band, a light strip and a light edge), the radiation sign, and a slot for each ray */
      const sx = 0.06 * W, st = L.ys[0] - 0.08 * H, sh = L.ys[2] - L.ys[0] + 0.16 * H, sw = L.xs - sx; AR.rbox(c, sx, st, sw, sh, 7, '#3a4660'); c.save(); AR.rbox(c, sx, st, sw, sh, 7); c.clip(); c.fillStyle = '#2c3650'; c.fillRect(sx, st + sh * 0.86, sw, sh); c.fillStyle = '#56637e'; c.fillRect(sx + 4, st + 3, sw - 8, 2.4); c.restore(); AR.rbox(c, sx, st, sw, sh, 7, null, '#aebcd4', 2);
      trefoil(c, sx + sw * 0.45, (L.ys[0] + L.ys[1]) / 2, Math.min(sw * 0.33, nar ? 11 : 15));
      for (const y of L.ys) AR.rbox(c, L.xs - (nar ? 10 : 13), y - (nar ? 4 : 5), nar ? 12 : 15, nar ? 8 : 10, 2, '#0a101d');
      K.txt(c, E, 'Source', (sx + L.xs) / 2, L.ys[0] - 0.08 * H - 13, { a: 'center', s: fs });
      ROWS.forEach(([, g, col], i) => { K.dashed(c, [[L.xs + 4, L.ys[i]], [W - 4, L.ys[i]]], 0.22, 1.4); K.txt(c, E, g, L.xs + (nar ? 12 : 16), L.ys[i] - (nar ? 20 : 25), { c: col, s: nar ? 15 : 18, w: 800 }); });
      /* paper, aluminum, lead */
      /* the paper is a thin sheet with a folded corner, the aluminum a brushed plate, the lead a heavy block with a bevel */
      L.bar.forEach(([x, w], i) => { const h = L.bot - L.top;
        if (i === 0) { AR.poly(c, [[x, L.top], [x + w, L.top + 3], [x + w, L.bot], [x, L.bot]], '#f4f1e6', '#9aa5b6', 1.1); AR.poly(c, [[x, L.top], [x + w, L.top + 3], [x + w, L.top + 10]], '#d6d0bf'); }
        else if (i === 1) { AR.rbox(c, x, L.top, w, h, 1.5, '#aab6c8'); c.fillStyle = '#d7e0ec'; c.fillRect(x + 1.5, L.top + 2, Math.max(1.4, w * 0.25), h - 4); c.fillStyle = '#8794a8'; c.fillRect(x + w * 0.65, L.top + 2, w * 0.3, h - 4); AR.rbox(c, x, L.top, w, h, 1.5, null, '#eef3fa', 1.4); }
        else { AR.rbox(c, x, L.top, w, h, 2.5, '#4b5362'); c.fillStyle = '#6b7486'; c.fillRect(x + 2, L.top + 2, w * 0.22, h - 4); c.fillStyle = '#3a404c'; c.fillRect(x + w * 0.7, L.top + 2, w * 0.28, h - 4); c.strokeStyle = '#3b4252'; c.lineWidth = 1; c.beginPath(); for (let y = L.top + 14; y < L.bot; y += 22) { c.moveTo(x + w * 0.3, y); c.lineTo(x + w * 0.62, y + 3); } c.stroke(); AR.rbox(c, x, L.top, w, h, 2.5, null, '#9aa5b8', 1.6); }
        K.txt(c, E, ['Paper', 'Aluminum', 'Lead'][i], x + w / 2, L.top - 13, { a: 'center', s: fs }); });
    },
    frame(c, E, S) {
      const K = E.K, { nar } = E, L = lay(E), t = S.t, ra = nar ? 8.5 : 10.5, rb = nar ? 4.4 : 5.4;
      if (S.st === 'ask') return;
      for (let i = 0; i < 3; i++) {
        const y = L.ys[i], [bx, bw] = L.bar[i === 2 ? 2 : i], stop = bx - (i === 0 ? ra : i === 1 ? rb : 0);
        for (let te = 0; te <= t; te += 0.22) {
          let x = L.xs + L.v * (t - te), a = 1;
          if (i < 2) { if (x >= stop) { const late = (x - stop) / L.v; if (late > 0.35) continue; a = 1 - late / 0.35; x = stop; } }
          else { if (x > E.W + 20) continue; if (x > bx + bw) a = 0.28; else if (x > bx) a = 1 - 0.72 * (x - bx) / bw; }
          c.globalAlpha = a;
          if (i === 0) alpha(c, x, y, ra / 2.35);
          else if (i === 1) beta(c, x, y, rb);
          else gamma(c, x, y, nar ? 20 : 26, nar ? 3 : 3.8, ROWS[2][2]);
          c.globalAlpha = 1;
        }
      }
    },
    hit(x, y, E) { const L = lay(E); for (let i = 0; i < 3; i++) if (Math.abs(y - L.ys[i]) < 0.09 * E.H && x > L.xs) return ROWS[i][0]; return null; },
  });
}
