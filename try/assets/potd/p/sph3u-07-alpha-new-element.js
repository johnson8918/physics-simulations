/* sph3u-07-alpha-new-element (puzzle of the day) */
/* SPH3U Ch 7: radium-226 gives off an alpha particle (2 protons + 2 neutrons, a helium-4 nucleus).
   Ra-226 (Z = 88) → Rn-222 (Z = 86) + He-4: mass number 226 = 222 + 4, atomic number 88 = 86 + 2. The nucleus is drawn with 40 nucleons
   (a picture, not all 226); about 39% are protons, as in radium (88/226). The radon nucleus recoils only 4/222 as fast as the alpha, so it is drawn still. */
{
  /* nucleons in the alpha-beta-gamma demo's colours: a proton red with a pale edge, a neutron dark slate with a light edge */
  const PR = '#e5484d', NE = '#3a4660', EDGE_OF = p => p ? '#ffd9d9' : '#aebcd4';
  const nuc = (c, K, x, y, r, p) => { K.disc(c, x, y, r, p ? PR : NE, EDGE_OF(p), 1.3); if (p && r > 4.4) { const q = r * 0.5, w = Math.max(1, r * 0.22); K.line(c, [[x - q, y], [x + q, y]], '#fff', w); K.line(c, [[x, y - q], [x, y + q]], '#fff', w); } };
  const sd = Potd.kit.sd;
  const DOTS = Array.from({ length: 40 }, (_, i) => { const q = Math.sqrt((i + 0.5) / 40), a = i * 2.39996 + 0.4; return [q * Math.cos(a), q * Math.sin(a), sd(i * 3.1 + 2) < 0.39]; }).reverse();
  const T0 = 0.45, T1 = 1.55;
  const lay = E => { const { W, H, nar } = E, R = Math.min((nar ? 0.16 : 0.13) * W, 0.2 * H), d = 0.98 * R / Math.sqrt(40); return { cx: 0.3 * W, cy: 0.42 * H, R, d, ax: 0.3 * W + R - d * 0.7, ex: (nar ? 0.79 : 0.8) * W }; };
  Potd.add({
    id: 'sph3u-07-alpha-new-element', course: 'SPH3U', ch: 7, diff: 2, title: 'Alpha decay changes the element',
    q: 'Is it the same element afterward?', lede: 'A radium-226 nucleus gives off an alpha particle.',
    picks: [{ a: 'A', label: 'Same element' }, { a: 'B', label: 'Same, but lighter' }, { a: 'C', label: 'New element' }], right: 'C',
    ok: 'Right! It becomes a new element, radon.', no: 'Not quite. It becomes a new element, radon.',
    mis: 'Losing protons changes which element it is.', why: 'The alpha particle takes 2 protons and 2 neutrons, so the mass number drops by 4 and the atomic number by 2.',
    aria: 'A radium-226 nucleus drawn as a cluster of protons and neutrons, labelled 88 protons and mass 226, with a small alpha particle at its right edge.',
    view: { x: [0, 16], y: [0, 10.4] }, T: 2.1, rate: 0.5, hold: 1.4, note: '',
    still(c, E) { E.K.lab(c, E); },
    frame(c, E, S) {
      const K = E.K, { W, H, nar } = E, L = lay(E), t = S.t, fs = nar ? 13 : 15;
      /* legend */
      const lw = Math.max(K.txt(c, E, 'Proton', W - 12, 12, { a: 'right', b: 'top', s: fs, w: 600 }), 0); K.disc(c, W - 12 - lw - 10, 12 + fs * 0.55, nar ? 5 : 6, PR, EDGE_OF(1), 1.2);
      const nw = K.txt(c, E, 'Neutron', W - 12, 14 + fs * 1.4, { a: 'right', b: 'top', s: fs, w: 600 }); K.disc(c, W - 12 - nw - 10, 14 + fs * 1.95, nar ? 5 : 6, NE, EDGE_OF(0), 1.2);
      /* the nucleus shakes a little just before it lets go */
      const sh = t > 0.1 && t < T0 ? Math.sin(t * 70) * L.R * 0.02 : 0;
      for (const [u, v, p] of DOTS) nuc(c, K, L.cx + sh + u * (L.R - L.d), L.cy + v * (L.R - L.d), L.d, p);
      /* the alpha particle: 2 protons, 2 neutrons */
      const q = K.clamp((t - T0) / (T1 - T0), 0, 1), ax = K.mix(L.ax, L.ex, q), ay = L.cy, o = L.d * 0.78;
      if (q > 0 && q < 1) { for (let s = 0.2; s < q; s += 0.2) { c.globalAlpha = 0.25; K.disc(c, K.mix(L.ax, L.ex, s), ay, o + L.d, '#ffd60a', null); } c.globalAlpha = 1; }
      for (const [i, j, p] of [[-1, -1, 1], [1, -1, 0], [-1, 1, 0], [1, 1, 1]]) nuc(c, K, ax + i * o, ay + j * o, L.d, p);
      if (q > 0 && q < 1) K.arrow(c, ax + o + L.d + 4, ay, ax + o + L.d + 4 + (nar ? 28 : 38), ay);
      if (q >= 1) { K.txt(c, E, 'Alpha particle', ax, ay - o - L.d - (nar ? 12 : 15), { a: 'center', s: fs }); K.txt(c, E, '2 p + 2 n', ax, ay + o + L.d + (nar ? 12 : 15), { a: 'center', s: fs, w: 600, c: '#b9c6da' }); }
      /* the label under the nucleus changes once the alpha has left */
      const m = K.clamp((t - 1.0) / 0.35, 0, 1), y1 = L.cy + L.R + (nar ? 24 : 34), y2 = y1 + (nar ? 20 : 25);
      for (const [a, n1, n2, col] of [[1 - m, 'Radium-226', '88 protons · mass 226', '#e9eef6'], [m, 'Radon-222', '86 protons · mass 222', '#ffe680']]) if (a > 0) { c.globalAlpha = a; K.txt(c, E, n1, L.cx, y1, { a: 'center', s: nar ? 16 : 19, w: 800, c: col }); K.txt(c, E, n2, L.cx, y2, { a: 'center', s: fs, w: 600 }); c.globalAlpha = 1; }
    },
  });
}
