/* sph3u-05-bounce-loss (puzzle of the day) */
/* SPH3U Ch 5: a ball rolls off a 1.50 m shelf at 0.70 m/s and bounces; each bounce keeps 64% of the height (it leaves the floor at 0.80 of its landing speed).
   Peaks: 1.50, 0.96, 0.61, 0.39 m. Fall time √(2(1.50)/9.81) = 0.553 s, then each bounce lasts 2v/g. At each hit, mg(h before − h after) leaves as thermal energy and sound,
   so the heat-and-sound bar grows in steps while ΣE stays at mg(1.50 m). */
{
  const K = Potd.kit, G = 9.81, H0 = 1.5, Q = 0.64, VX = 0.7, NB = 3;
  /* words with a subscript, like E with k: centred on x (o.a 'left' or 'right' to align), never smaller than 12 px */
  const sub = (c, E, m, s, x, y, o = {}) => { const fs = o.s || (E.nar ? 13 : 15), f2 = Math.max(12, Math.round(fs * 0.8)), wd = (z, q) => (c.font = `800 ${z}px "Hanken Grotesk",system-ui`, c.measureText(q).width), w1 = wd(fs, m), w2 = s ? wd(f2, s) + 1 : 0, l = o.a === 'left' ? x : o.a === 'right' ? x - w1 - w2 : x - (w1 + w2) / 2; K.txt(c, E, m, l, y, { s: fs, w: 800, c: o.c }); if (s) K.txt(c, E, s, l + w1 + 1, y + fs * 0.34, { s: f2, w: 800, c: o.c }); return w1 + w2; };
  /* the hits: times, and the height reached after each */
  const HIT = (() => { const L = []; let t = Math.sqrt(2 * H0 / G); L.push({ t, h: H0 * Q }); for (let i = 1; i <= NB; i++) { const h = H0 * Q ** i; t += 2 * Math.sqrt(2 * h / G); L.push({ t, h: h * Q }); } return L; })();
  const TT = HIT[NB].t + 0.02;
  /* height of the ball's bottom above the floor, and the energy lost so far, as fractions of mgH0 */
  const state = t => { if (t < HIT[0].t) return { h: H0 - G * t * t / 2, lost: 0 }; for (let i = 0; i < NB; i++) { if (t < HIT[i + 1].t) { const v = Math.sqrt(2 * G * HIT[i].h), s = t - HIT[i].t; return { h: Math.max(0, v * s - G * s * s / 2), lost: 1 - HIT[i].h / H0 }; } } return { h: 0, lost: 1 - HIT[NB].h / H0 }; };
  Potd.add({
    id: 'sph3u-05-bounce-loss', course: 'SPH3U', ch: 5, diff: 1, title: 'The lower and lower bounce',
    q: 'Where does the missing energy go?', lede: 'The ball rolls off the shelf and bounces a little lower each time it hits the floor.',
    picks: [{ a: 'H', label: 'Heat and sound' }, { a: 'D', label: 'Destroyed' }, { a: 'B', label: 'Taken by gravity' }], right: 'H',
    ok: 'Right! It becomes thermal energy and sound.', no: 'Not quite. It becomes thermal energy and sound.',
    mis: 'Energy is never destroyed, only changed.', why: 'Each hit turns some Ek into thermal energy in the ball and floor, and into sound. The total, ΣE, stays the same.',
    aria: 'In a lab, a ball sits at the edge of a shelf 1.5 m above the floor, about to roll off. A dashed line marks the shelf height. A bar chart beside it shows the ball’s energy.',
    view: { x: [-0.85, 4.25], y: [-0.32, 2.8], nar: { x: [-0.85, 4.6], y: [-0.4, 3.8] } }, T: TT, rate: 0.5, hold: 1.5, note: '',
    setup(E) { E.rr = E.r / E.k; },
    still(c, E) {
      const { k, X, Y, nar } = E;
      K.lab(c, E); K.bench(c, E, Y(0), { legs: false });
      /* the shelf: the carts demo's wooden table, its edge at x = 0 */
      const tb = Math.max(7, 0.07 * k), lw = Math.max(7, 0.08 * k); PotdArt.table(c, X(-1.6), X(0), Y(H0), tb, Y(0), [X(-1.5), X(-0.04) - lw], lw, Math.max(6, 0.08 * k));
      K.line(c, [[X(0.05), Y(H0 + E.rr)], [X(2.0), Y(H0 + E.rr)]], 'rgba(255,255,255,.45)', 1.4, [6, 6]);
      K.txt(c, E, '1.5 m', X(-0.47), Y(H0) + 0.17 * k + (nar ? 14 : 18), { a: 'center' });
    },
    frame(c, E, S) {
      const { X, Y, r, nar, k, rr } = E, go = S.st !== 'ask', t = S.t, at = s => { const q = state(s); return [X(VX * s), Y(q.h + rr)]; };
      /* the peak of each bounce so far, as a short dashed line */
      if (go) for (let i = 0; i < NB; i++) if (t > HIT[i].t) { const tp = HIT[i].t + Math.sqrt(2 * HIT[i].h / G), x = X(VX * tp), y = Y(HIT[i].h + rr); c.globalAlpha = K.clamp((t - HIT[i].t) * 4, 0, 1); K.line(c, [[x - 26, y], [x + 26, y]], 'rgba(255,255,255,.6)', 1.4, [5, 4]); c.globalAlpha = 1; }
      /* ghosts along the path, spaced so they never overlap each other or the ball */
      if (go) { const [bx, by] = at(t); let lx = -1e9, ly = -1e9; for (let s = 0.04; s < t; s += 0.02) { const [gx, gy] = at(s); if (Math.hypot(gx - lx, gy - ly) < 2.3 * r || Math.hypot(gx - bx, gy - by) < 2.3 * r) continue; lx = gx; ly = gy; K.ball(c, E, gx, gy, '#ffd60a', '', 0.26); } }
      /* at each hit: sound arcs and warm ripples that fade */
      if (go) for (const hp of HIT) { const e = t - hp.t; if (e < 0 || e > 0.5) continue; const x = X(VX * hp.t), y = Y(0), a = 1 - e / 0.5; c.globalAlpha = a;
        for (const s of [-1, 1]) for (let j = 0; j < 2; j++) { const R = 10 + j * 8 + e * 50; c.strokeStyle = '#d6ecff'; c.lineWidth = 1.6; c.beginPath(); c.arc(x, y - 6, R, s > 0 ? -0.9 : Math.PI - 0.0, s > 0 ? 0 : Math.PI + 0.9); c.stroke(); }
        for (const d of [-r - 7, -r - 15, r + 7, r + 15]) { const yy = y - 4 - e * 40; c.strokeStyle = '#ff9f43'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x + d, yy); c.quadraticCurveTo(x + d + 3, yy - 5, x + d, yy - 10); c.quadraticCurveTo(x + d - 3, yy - 15, x + d, yy - 20); c.stroke(); }
        c.globalAlpha = 1; }
      K.ball(c, E, ...(go ? at(t) : [X(0) - 1, Y(H0 + rr)]));
      /* the bars */
      const q = go ? state(t) : { h: H0, lost: 0 }, eg = q.h / H0, ek = Math.max(0, 1 - q.lost - eg), bw = nar ? 22 : 28, gap = nar ? 12 : 26, hh = Y(0.62) - Y(2.3), x0 = X(nar ? 3.55 : 3.25) - (4 * bw + 3 * gap) / 2;
      [['E', 'g', eg, '#5b9bff'], ['E', 'k', ek, '#46e08a'], ['', '', q.lost, '#ff9f43'], ['ΣE', '', 1, '#ffd60a']].forEach(([m, s, v, col], i) => { const x = x0 + i * (bw + gap), l = hh * v; if (l > 0.6) K.box(c, x, Y(0.62) - l, bw, l, col, K.INK, 1.2); if (m) sub(c, E, m, s, x + bw / 2, Y(0.62) + (nar ? 12 : 14)); else { K.txt(c, E, 'Heat,', x + bw / 2, Y(0.62) + (nar ? 11 : 13), { a: 'center', s: nar ? 12 : 13 }); K.txt(c, E, 'sound', x + bw / 2, Y(0.62) + (nar ? 25 : 29), { a: 'center', s: nar ? 12 : 13 }); } });
      K.line(c, [[x0 - 5, Y(0.62)], [x0 + 4 * bw + 3 * gap + 5, Y(0.62)]], K.EDGE, 1.6);
      K.txt(c, E, 'Energy', X(nar ? 3.55 : 3.25), Y(2.55), { a: 'center' });
    },
  });
}
