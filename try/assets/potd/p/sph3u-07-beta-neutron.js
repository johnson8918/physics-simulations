/* sph3u-07-beta-neutron (puzzle of the day) */
/* SPH3U Ch 7: beta-minus decay of carbon-14. One neutron becomes a proton and a new electron (the beta particle) that leaves fast:
   C-14 (6 p, 8 n) → N-14 (7 p, 7 n) + electron. Charge 0 → (+1) + (−1); mass number stays 14; atomic number 6 → 7.
   (The antineutrino that also leaves is not drawn.) All 14 nucleons are drawn. */
{
  /* nucleons in the alpha-beta-gamma demo's colours: a proton red with a pale edge, a neutron dark slate with a light edge */
  const PR = '#e5484d', NE = '#3a4660', EDGE_OF = p => p ? '#ffd9d9' : '#aebcd4';
  const sd = Potd.kit.sd;
  /* 14 nucleons packed in rows of 3, 4, 4, 3 (positions in disc widths); the circled neutron is the right end of row 2 */
  const ROWS = [[-1.5, [-1, 0, 1], [1, 0, 1]], [-0.5, [-1.5, -0.5, 0.5, 1.5], [0, 1, 0, 0]], [0.5, [-1.5, -0.5, 0.5, 1.5], [1, 0, 1, 0]], [1.5, [-1, 0, 1], [0, 1, 0]]];
  const DOTS = []; ROWS.forEach(([y, xs, ps]) => xs.forEach((x, i) => DOTS.push([x * 1.72 + (sd(DOTS.length + 4) - 0.5) * 0.25, y * 1.55 + (sd(DOTS.length + 9) - 0.5) * 0.25, ps[i]])));
  const TGT = 6, ORD = [...DOTS.keys()].filter(i => i !== TGT).concat([TGT]);
  const T0 = 0.55, T1 = 0.85, T2 = 1.75;
  const lay = E => { const { W, H, nar } = E, R = Math.min((nar ? 0.18 : 0.15) * W, 0.22 * H), d = R / 3.6; return { cx: 0.3 * W, cy: 0.42 * H, R, d, ex: (nar ? 0.79 : 0.8) * W }; };
  const pos = (L, i) => [L.cx + DOTS[i][0] * L.d, L.cy + DOTS[i][1] * L.d];
  const hex = (a, b, q) => { const f = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), A = f(a), B = f(b); return 'rgb(' + A.map((v, i) => Math.round(v + (B[i] - v) * q)).join(',') + ')'; };
  Potd.add({
    id: 'sph3u-07-beta-neutron', course: 'SPH3U', ch: 7, diff: 3, title: 'What a neutron becomes in beta decay',
    q: 'In beta-minus decay, what does a neutron become?', lede: 'The circled neutron in this carbon-14 nucleus is about to decay.',
    picks: [{ a: 'A', label: 'A proton' }, { a: 'B', label: 'An electron' }, { a: 'C', label: 'A gamma ray' }], right: 'A',
    ok: 'Right! It becomes a proton, and an electron shoots out.', no: 'Not quite. It becomes a proton, and an electron shoots out.',
    mis: 'The electron is made in the decay, not stored inside.', why: 'The neutron turns into a proton plus a new electron that leaves fast, so carbon-14 becomes nitrogen-14.',
    aria: 'A carbon-14 nucleus drawn as 6 protons with plus signs and 8 neutrons, with one neutron at its right edge circled. A label reads carbon-14, 6 protons, 8 neutrons.',
    view: { x: [0, 16], y: [0, 10.4] }, T: 2.2, rate: 0.5, hold: 1.4, note: '',
    still(c, E) { E.K.lab(c, E); },
    frame(c, E, S) {
      const K = E.K, { W, nar } = E, L = lay(E), t = S.t, fs = nar ? 13 : 15, m = K.clamp((t - T0) / (T1 - T0), 0, 1);
      const pw = K.txt(c, E, 'Proton', W - 12, 12, { a: 'right', b: 'top', s: fs, w: 600 }); K.disc(c, W - 12 - pw - 10, 12 + fs * 0.55, nar ? 5 : 6, PR, EDGE_OF(1), 1.2);
      const nw = K.txt(c, E, 'Neutron', W - 12, 14 + fs * 1.4, { a: 'right', b: 'top', s: fs, w: 600 }); K.disc(c, W - 12 - nw - 10, 14 + fs * 1.95, nar ? 5 : 6, NE, EDGE_OF(0), 1.2);
      for (const i of ORD) {
        const [x, y] = pos(L, i), tg = i === TGT, p = DOTS[i][2] || (tg && m >= 0.5);
        K.disc(c, x, y, L.d, tg ? hex(NE, PR, m) : p ? PR : NE, EDGE_OF(tg ? m >= 0.5 : p), 1.4);
        if (p) { const s = L.d * 0.42; c.globalAlpha = tg ? (m - 0.5) * 2 : 1; K.line(c, [[x - s, y], [x + s, y]], '#fff', 2.4); K.line(c, [[x, y - s], [x, y + s]], '#fff', 2.4); c.globalAlpha = 1; }
      }
      const [tx, ty] = pos(L, TGT);
      if (t < T1) { const pl = t > 0.05 ? 1 + 0.12 * Math.sin(t * 30) * (t < T0 ? 1 : 0) : 1; c.setLineDash([4, 4]); K.disc(c, tx, ty, (L.d + 6) * pl, null, '#ffffff', 1.8); c.setLineDash([]); }
      /* the new electron leaves */
      const q = K.clamp((t - (T0 + 0.1)) / (T2 - T0 - 0.1), 0, 1), re = nar ? 9 : 11;
      if (q > 0) {
        const ex = K.mix(tx + L.d, L.ex, q);
        for (let s = 0.2; s < q && q < 1; s += 0.2) K.ball(c, E, K.mix(tx + L.d, L.ex, s), ty, '#22b8f0', '', 0.28, re);
        K.ball(c, E, ex, ty, '#22b8f0', '−', 1, re);
        if (q < 1) K.arrow(c, ex + re + 4, ty, ex + re + 4 + (nar ? 28 : 38), ty);
        else { K.txt(c, E, 'Electron', ex, ty - re - (nar ? 13 : 16), { a: 'center', s: fs }); K.txt(c, E, '(beta particle)', ex, ty + re + (nar ? 13 : 16), { a: 'center', s: fs, w: 600, c: '#b9c6da' }); }
      }
      const f = K.clamp((t - 1.0) / 0.35, 0, 1), y1 = L.cy + L.R + (nar ? 24 : 34), y2 = y1 + (nar ? 20 : 25);
      for (const [a, n1, n2, col] of [[1 - f, 'Carbon-14', '6 protons, 8 neutrons', '#e9eef6'], [f, 'Nitrogen-14', '7 protons, 7 neutrons', '#ffe680']]) if (a > 0) { c.globalAlpha = a; K.txt(c, E, n1, L.cx, y1, { a: 'center', s: nar ? 16 : 19, w: 800, c: col }); K.txt(c, E, n2, L.cx, y2, { a: 'center', s: fs, w: 600 }); c.globalAlpha = 1; }
    },
  });
}
