/* sph3u-07-fission-neutrons (puzzle of the day) */
/* SPH3U Ch 7: a slow neutron splits uranium-235: n + U-235 → Ba-141 + Kr-92 + 3 n. Mass numbers 1 + 235 = 141 + 92 + 3; atomic numbers 92 = 56 + 36.
   (Other splits give 2 neutrons; 2 or 3 on average.) The fragments fly apart in opposite directions with equal and opposite momentum,
   so krypton (92) goes 141/92 = 1.53 times as far as barium (141). Nuclei are drawn with fewer nucleons than real (48 for uranium). Slowed far down. */
{
  /* nucleons in the alpha-beta-gamma demo's colours: a proton red with a pale edge, a neutron dark slate with a light edge */
  const PR = '#e5484d', NE = '#3a4660', EDGE_OF = p => p ? '#ffd9d9' : '#aebcd4';
  const nuc = (c, K, x, y, r, p) => { K.disc(c, x, y, r, p ? PR : NE, EDGE_OF(p), 1.3); if (p && r > 4.4) { const q = r * 0.5, w = Math.max(1, r * 0.22); K.line(c, [[x - q, y], [x + q, y]], '#fff', w); K.line(c, [[x, y - q], [x, y + q]], '#fff', w); } };
  const sd = Potd.kit.sd;
  const clus = (n, s0) => Array.from({ length: n }, (_, i) => { const q = Math.sqrt((i + 0.5) / n), a = i * 2.39996 + s0; return [q * Math.cos(a), q * Math.sin(a), sd(i * 2.7 + s0) < 0.4]; }).reverse();
  const U = clus(48, 0.3), BA = clus(29, 1.7), KR = clus(19, 2.9);
  const TH = 0.8, TS = 1.25, TE = 2.6;
  const lay = E => {
    const { W, H, nar } = E, R = Math.min((nar ? 0.15 : 0.12) * W, 0.19 * H), d = 0.98 * R / Math.sqrt(48), rb = d * Math.sqrt(29) / 0.98, rk = d * Math.sqrt(19) / 0.98, C = [0.40 * W, 0.50 * H], DB = [0.12 * W, -0.16 * H];
    return { R, d, C, rb, rk, ba: [C[0] + DB[0], C[1] + DB[1]], kr: [C[0] - DB[0] * 141 / 92, C[1] - DB[1] * 141 / 92], n0: 0.05 * W, ns: [[0.92 * W, 0.50 * H], [0.20 * W, 0.17 * H], [0.63 * W, 0.86 * H]] };
  };
  const ease = u => { const f = x => x - (1 - Math.exp(-4 * x)) / 4; return f(u) / f(1); };
  const draw = (c, K, L, list, x, y, R, sx = 1, sy = 1) => { for (const [u, v, p] of list) nuc(c, K, x + u * (R - L.d) * sx, y + v * (R - L.d) * sy, L.d, p); };
  Potd.add({
    id: 'sph3u-07-fission-neutrons', course: 'SPH3U', ch: 7, diff: 2, title: 'Neutrons from one fission',
    q: 'How many neutrons come out?', lede: 'A slow neutron hits a uranium-235 nucleus and splits it in two.',
    picks: [{ a: 'A', label: 'None' }, { a: 'B', label: 'One' }, { a: 'C', label: 'Two or three' }], right: 'C',
    ok: 'Right! Two or three come out.', no: 'Not quite. Two or three come out.',
    mis: 'One neutron in does not mean one neutron out.', why: 'Each split frees 2 or 3 neutrons, and each of those can split another uranium-235 nucleus, starting a chain.',
    aria: 'A single neutron on the left heads toward a large uranium-235 nucleus drawn as a cluster of protons and neutrons.',
    view: { x: [0, 16], y: [0, 10.4] }, T: TE, rate: 0.5, hold: 1.4, note: '',
    still(c, E) { E.K.lab(c, E); },
    frame(c, E, S) {
      const K = E.K, { W, H, nar } = E, L = lay(E), t = S.t, fs = nar ? 13 : 15, [cx, cy] = L.C, ar = nar ? 24 : 32;
      /* the incoming neutron */
      const nx = K.mix(L.n0, cx - L.R - L.d, t / TH); if (t < TH) K.disc(c, nx, cy, L.d, NE, EDGE_OF(0), 1.3);
      if (t < TS) {
        const w = t < TH ? 0 : (t - TH) / (TS - TH), st = 1 + 0.28 * w;
        c.save(); c.translate(cx, cy); c.rotate(Math.atan2(-0.16 * H, 0.12 * W) + Math.PI / 2); draw(c, K, L, U, 0, 0, L.R, 1 / Math.sqrt(st), st); c.restore();
        if (t < TH) K.txt(c, E, 'Uranium-235', cx, cy + L.R + (nar ? 16 : 20), { a: 'center', s: fs, w: 700 });
        /* the incoming neutron's arrow and name go on top of the nucleus */
        if (t < TH) { K.arrow(c, nx + L.d + 3, cy, nx + L.d + 3 + ar, cy); if (S.st === 'ask') K.txt(c, E, 'Neutron', Math.max(8, nx - L.d), cy - L.d - (nar ? 13 : 16), { s: fs }); }
      } else {
        const q = ease(K.clamp((t - TS) / (TE - TS), 0, 1)), bx = K.mix(cx, L.ba[0], q), by = K.mix(cy, L.ba[1], q), kx = K.mix(cx, L.kr[0], q), ky = K.mix(cy, L.kr[1], q);
        draw(c, K, L, BA, bx, by, L.rb); draw(c, K, L, KR, kx, ky, L.rk);
        let out = 0;
        L.ns.forEach(([ex, ey], i) => { const u = K.clamp((t - TS) / (TE - TS) * (1 + 0.06 * i), 0, 1), x = K.mix(cx, ex, u), y = K.mix(cy, ey, u), a = Math.atan2(ey - cy, ex - cx); if (u > 0.22) out++;
          K.disc(c, x, y, L.d, NE, EDGE_OF(0), 1.3); if (u < 1 && u > 0.12) K.arrow(c, x + Math.cos(a) * (L.d + 3), y + Math.sin(a) * (L.d + 3), x + Math.cos(a) * (L.d + 3 + ar * 0.8), y + Math.sin(a) * (L.d + 3 + ar * 0.8)); });
        if (q > 0.6) { c.globalAlpha = K.clamp((q - 0.6) * 4, 0, 1); K.txt(c, E, 'Barium-141', bx + L.rb + 8, by, { s: fs }); K.txt(c, E, 'Krypton-92', kx + L.rk + 8, ky, { s: fs }); c.globalAlpha = 1; }
        K.txt(c, E, 'Neutrons out: ' + out, W - 12, 10, { a: 'right', b: 'top' });
        if (S.after >= 0) { c.globalAlpha = K.clamp(S.after * 2, 0, 1); K.txt(c, E, 'Each split frees 2 or 3', W - 12, H - (nar ? 13 : 16), { a: 'right', s: fs, w: 600, c: '#ffe680' }); c.globalAlpha = 1; }
      }
    },
  });
}
