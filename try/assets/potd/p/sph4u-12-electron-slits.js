/* sph4u-12-electron-slits (puzzle of the day) */
/* SPH4U Ch 12: electrons through two slits, one at a time. Each lands as one dot; the dots follow the two-slit pattern
   I(s) = cos²(3.5πs) · sinc²(0.6s) across the screen (s from −1 to 1): bright fringes every 0.286 of the half-screen, 7 of them, fading outward.
   2000 electrons in all: the first six are shown flying (dot to the wall, a wave through both slits, one dot on the screen), then time speeds up. */
{
  const N = 2000, TT = 6.5, YC = 5.0, HS = 3.8, XG = 1.9, XW = 5.2, XS = 9.2, SW = 1.7, SG = 0.45, NF = 6, F0 = 0.35, FD = 0.5;
  const sd = Potd.kit.sd, CY = '#22b8f0';
  const pdf = s => { const a = Math.cos(3.5 * Math.PI * s) ** 2, x = 0.6 * s, b = x === 0 ? 1 : (Math.sin(Math.PI * x) / (Math.PI * x)) ** 2; return a * b; };
  /* where each electron lands: s across the screen and a small spread across the screen's width */
  const HITS = (() => { const o = []; for (let i = 0; o.length < N; i++) { const s = 2 * sd(i * 1.37 + 0.11) - 1; if (sd(i * 2.71 + 0.53) < pdf(s)) o.push([s, sd(i * 3.17 + 0.9)]); } return o; })();
  const NB = 44, BMAX = (() => { const b = new Array(NB).fill(0); for (const [s] of HITS) b[Math.min(NB - 1, Math.floor((s + 1) / 2 * NB))]++; return Math.max(...b); })();
  /* how many have landed by time t: six slowly, then faster and faster */
  const landed = t => { const n0 = Math.max(0, Math.min(NF, Math.floor((t - F0 - 0.4) / FD) + 1)); const t1 = F0 + NF * FD; return t <= t1 ? n0 : Math.min(N, NF + Math.round((N - NF) * ((t - t1) / (TT - 0.3 - t1)) ** 2.2)); };
  Potd.add({
    id: 'sph4u-12-electron-slits', course: 'SPH4U', ch: 12, diff: 3, title: 'Electrons through two slits',
    q: 'What builds up on the screen?', lede: 'An electron gun fires electrons at two narrow slits, one electron at a time.',
    picks: [{ a: 'T', label: 'Two stripes' }, { a: 'R', label: 'Random spread' }, { a: 'F', label: 'Fringe pattern' }], right: 'F',
    ok: 'Right! A fringe pattern builds up.', no: 'Not quite. A fringe pattern builds up.',
    mis: 'Electrons don’t act only like tiny balls.', why: 'Each electron lands as one dot, but its wave goes through both slits and interferes, so the dots build bright and dark fringes.',
    aria: 'An electron gun on the left aims at a wall with two narrow slits. Behind the wall is an empty screen, with a bar chart of hits beside it, and a counter reads 0 electrons.',
    view: { x: [0, 16], y: [0, 10.4] }, T: TT, rate: 1, hold: 1.4, note: '', slow: 'Time sped up',
    still(c, E) {
      const K = E.K, { X, Y, k, nar } = E; K.lab(c, E);
      /* the gun */
      { const A = window.PotdArt, l = X(0.35), t = Y(YC + 0.55), w = (XG - 0.35) * k, h = 1.1 * k, m = Y(YC); /* drawn in the demos' flat style: a socket with pins, a dark barrel with steel anode rings, a window onto the glowing heater, a steel nozzle */
        for (const q of [-0.25, 0.25]) A.seg(c, [[l - 7, m + q * h], [l + 2, m + q * h]], '#cfd8e6', 1.6);
        A.rbox(c, l, t + h * 0.12, w * 0.2, h * 0.76, 2, '#8b9ab3', A.EDGE, 1.3); A.rbox(c, l + w * 0.18, t, w * 0.82, h, h * 0.22, '#2c3950', A.EDGE, 1.6); c.fillStyle = '#243049'; c.fillRect(l + w * 0.2, t + h * 0.6, w * 0.78, h * 0.3); c.fillStyle = '#4a5d7e'; c.fillRect(l + w * 0.22, t + 2, w * 0.74, 1.8);
        for (const q of [0.56, 0.72, 0.88]) A.rbox(c, l + w * q, t - 1.5, w * 0.06, h + 3, 1.5, '#8b9ab3', A.EDGE, 1);
        A.rbox(c, l + w * 0.27, m - h * 0.2, w * 0.2, h * 0.4, 3, '#0b1220', '#5b6b84', 1); A.disc(c, l + w * 0.37, m, h * 0.15, 'rgba(255,159,67,.35)'); { const pts = []; for (let i = 0; i <= 12; i++) pts.push([l + w * (0.3 + 0.14 * i / 12), m + (i % 2 ? -1 : 1) * h * 0.05]); A.seg(c, pts, '#ffc27a', 1.1); } /* the glowing heater filament */
        A.rbox(c, X(XG), Y(YC + 0.2), 0.45 * k, 0.4 * k, 2, '#8b9ab3', A.EDGE, 1.4); A.disc(c, X(XG) + 0.45 * k, m, Math.max(2, 0.08 * k), '#0b1220', A.EDGE, 1); }
      K.txt(c, E, 'Electron gun', X(0.35), Y(YC + 0.55) - 8, { b: 'bottom', c: '#b9c6da', w: 600 });
      /* the wall with two slits */
      const w = Math.max(6, 0.28 * k), g = 0.14;
      for (const [a, b] of [[1.0, YC - SG - g], [YC - SG + g, YC + SG - g], [YC + SG + g, 9.4]]) K.box(c, X(XW) - w / 2, Y(b), w, (b - a) * k, '#3a4b68', K.EDGE, 1.4);
      K.txt(c, E, 'Two slits', X(XW), Y(9.4) - 6, { a: 'center', b: 'bottom', c: '#b9c6da', w: 600 });
      /* the screen and the hit chart */
      K.box(c, X(XS), Y(YC + HS), SW * k, 2 * HS * k, '#16213a', K.EDGE, 1.6); K.txt(c, E, 'Screen', X(XS + SW / 2), Y(YC + HS) - 6, { a: 'center', b: 'bottom', c: '#b9c6da', w: 600 });
      K.line(c, [[X(XS + SW + 0.45), Y(YC + HS)], [X(XS + SW + 0.45), Y(YC - HS)]], '#56627a', 1.3); K.txt(c, E, 'Hits', X(XS + SW + 0.45), Y(YC - HS) + 6, { b: 'top', c: '#b9c6da', w: 600 });
    },
    frame(c, E, S) {
      const K = E.K, { X, Y, k, nar, W } = E, t = S.st === 'ask' ? 0 : S.t, n = S.st === 'done' ? N : landed(t), sy = s => Y(YC - HS * 0.97 * s), r = nar ? 1.1 : 1.4;
      /* dots on the screen */
      c.fillStyle = '#8fdcff'; c.beginPath(); for (let i = 0; i < n; i++) { const [s, u] = HITS[i], x = X(XS) + 3 + u * (SW * k - 6), y = sy(s); c.moveTo(x + r, y); c.arc(x, y, r, 0, K.TAU); } c.fill();
      if (n <= NF) for (let i = 0; i < n; i++) { const [s, u] = HITS[i]; K.disc(c, X(XS) + 3 + u * (SW * k - 6), sy(s), nar ? 3 : 3.6, '#8fdcff', K.INK, 1); }
      /* the hit chart: one bar for each strip of the screen */
      const b = new Array(NB).fill(0); for (let i = 0; i < n; i++) b[Math.min(NB - 1, Math.floor((HITS[i][0] + 1) / 2 * NB))]++;
      const bx = X(XS + SW + 0.45), bw = W - 14 - bx, bh = 2 * HS * 0.97 * k / NB;
      c.fillStyle = 'rgba(34,184,240,.85)'; for (let j = 0; j < NB; j++) if (b[j]) { const s1 = -1 + 2 * (j + 1) / NB; c.fillRect(bx + 1, sy(s1), Math.max(1.5, bw * b[j] / BMAX), bh - 0.6); }
      /* the first few electrons, one at a time: a dot to the wall, then a wave through both slits */
      for (let i = 0; i < NF; i++) { const e = t - (F0 + i * FD); if (S.st === 'done' || e < 0 || e > 0.42) continue;
        if (e < 0.2) K.disc(c, K.mix(X(XG + 0.45), X(XW) - 4, e / 0.2), Y(YC), nar ? 3.4 : 4.2, CY, K.INK, 1.2);
        else { const p = (e - 0.2) / 0.22; c.save(); c.globalAlpha = 0.75 * (1 - p * 0.6); c.strokeStyle = '#8fdcff'; c.lineWidth = 1.5; for (const d of [-1, 1]) for (const m of [0, 1]) { const R = (p * (XS - XW) - m * 0.6) * k; if (R <= 2) continue; c.beginPath(); c.arc(X(XW), Y(YC + d * SG), R, -0.75, 0.75); c.stroke(); } c.restore(); } }
      K.txt(c, E, 'Electrons: ' + n, W - 12, 10, { a: 'right', b: 'top' });
    },
  });
}
