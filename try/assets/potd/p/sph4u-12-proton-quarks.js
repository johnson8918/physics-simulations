/* sph4u-12-proton-quarks (puzzle of the day) */
/* SPH4U Ch 12: zoom in on a proton (about 1.7 × 10⁻¹⁵ m across). It holds three quarks, up, up, down (uud), held by gluons.
   Charge: +2/3 + 2/3 − 1/3 = +1 (in units of e). Not to scale: real quarks are far smaller than drawn. */
{
  const TT = 2.6, PC = '#ff875f', NC = '#9fb0c8', UP = '#ffd60a', DN = '#22b8f0';
  const ltr = (c, s, x, y, n) => { c.fillStyle = '#0f1520'; c.font = `800 ${n}px "Hanken Grotesk",system-ui`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y + 1); };
  const ease = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
  /* a wavy gluon line between two pixel points */
  function gluon(c, E, a, b, ph, al) { const K = E.K, [x1, y1] = a, [x2, y2] = b, L = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / L, uy = (y2 - y1) / L, n = Math.max(4, Math.round(L / (E.nar ? 9 : 12))), A = E.nar ? 3 : 4.2, pts = []; for (let i = 0; i <= 60; i++) { const u = i / 60, w = A * Math.sin(u * n * Math.PI * 2 + ph); pts.push([x1 + ux * L * u - uy * w, y1 + uy * L * u + ux * w]); } c.save(); c.globalAlpha = al; K.line(c, pts, '#d9c7ff', E.nar ? 1.6 : 2); c.restore(); }
  Potd.add({
    id: 'sph4u-12-proton-quarks', course: 'SPH4U', ch: 12, diff: 1, title: 'Inside a proton',
    q: 'What is a proton made of?', lede: 'Zoom in on one proton, about 10⁻¹⁵ m across, in a helium nucleus.',
    picks: [{ a: 'N', label: 'Nothing smaller' }, { a: 'Q', label: 'Three quarks' }, { a: 'P', label: 'Neutron + positron' }], right: 'Q',
    ok: 'Right! Three quarks: two up and one down.', no: 'Not quite. Three quarks: two up and one down.',
    mis: 'A proton is not a fundamental particle.', why: 'It holds two up quarks (+2/3 each) and one down quark (−1/3), held together by gluons, so its charge is +1.',
    aria: 'A helium-4 nucleus of two orange protons and two grey neutrons. A dashed ring marks one proton to zoom in on.',
    view: { x: [0, 16], y: [0, 10.4] }, T: TT, rate: 0.75, hold: 1.4, note: '', slow: '',
    still(c, E) { E.K.lab(c, E); },
    frame(c, E, S) {
      const K = E.K, { X, Y, k, nar, W, H } = E, t = S.st === 'ask' ? 0 : S.t, z = ease(t / 1.3), q = ease((t - 1.0) / 0.9), cx = X(8), cy = Y(5.0);
      const r0 = nar ? 21 : 29, r1 = Math.min(H * 0.38, 3.9 * k), R = r0 + (r1 - r0) * z, d0 = 0.8 * r0;
      /* a helium-4 nucleus; the zoom follows its lower-left proton while the others slide away and fade */
      const px = cx - d0 * (1 - z), py = cy + d0 * (1 - z), f = R / r0;
      if (z < 0.6) { c.save(); c.globalAlpha = 1 - z / 0.6; for (const [ox, oy, col] of [[2, 0, NC], [2, -2, PC], [0, -2, NC]]) K.disc(c, px + ox * d0 * f, py + oy * d0 * f, R, col, K.INK, 1.6); c.restore(); }
      /* the proton: solid while small, then see-through as the zoom shows what is inside */
      K.disc(c, px, py, R, `rgba(255,135,95,${1 - 0.82 * q})`, z > 0.3 ? K.EDGE : K.INK, z > 0.3 ? 1.8 : 1.6);
      if (q < 0.5) { c.save(); c.globalAlpha = 1 - 2 * q; ltr(c, 'p', px, py, Math.round(r0 * 0.95 + z * 18)); c.restore(); }
      if (S.st === 'ask') { c.save(); c.setLineDash([5, 5]); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 1.5; c.beginPath(); c.arc(px, py, r0 + 7, 0, K.TAU); c.stroke(); c.restore(); }
      if (q > 0) {
        const ph = S.now * 3, jig = i => [Math.sin(S.now * 2.3 + i * 2) * R * 0.03, Math.cos(S.now * 1.9 + i * 3) * R * 0.03];
        const Q = [[UP, 'u', '+2/3', -90], [UP, 'u', '+2/3', 150], [DN, 'd', '−1/3', 30]].map(([col, l, ch, a], i) => { const [jx, jy] = jig(i), d = a * Math.PI / 180; return { col, l, ch, a: d, x: px + Math.cos(d) * R * 0.46 + jx, y: py + Math.sin(d) * R * 0.46 + jy }; });
        const rq = R * 0.17;
        for (let i = 0; i < 3; i++) { const A = Q[i], B = Q[(i + 1) % 3], L = Math.hypot(B.x - A.x, B.y - A.y), ux = (B.x - A.x) / L, uy = (B.y - A.y) / L; gluon(c, E, [A.x + ux * rq, A.y + uy * rq], [B.x - ux * rq, B.y - uy * rq], ph + i, q); }
        c.save(); c.globalAlpha = q;
        for (const P of Q) { K.disc(c, P.x, P.y, rq, P.col, K.INK, 1.6); ltr(c, P.l, P.x, P.y, Math.max(13, Math.round(rq * 1.05)));
          const ox = Math.cos(P.a), oy = Math.sin(P.a), lx = P.x + ox * (rq + (nar ? 8 : 12)), ly = P.y + oy * (rq + (nar ? 10 : 14));
          K.txt(c, E, P.ch, lx, ly, { a: Math.abs(ox) < 0.3 ? 'center' : ox > 0 ? 'left' : 'right', c: P.col === UP ? '#ffe680' : '#8fdcff', w: 800 }); }
        c.restore();
        c.save(); c.globalAlpha = q; K.txt(c, E, 'Charge: +2/3 + 2/3 − 1/3 = +1', W - 12, 10, { a: 'right', b: 'top' }); K.txt(c, E, 'Gluons hold them', W - 12, 10 + (nar ? 21 : 23), { a: 'right', b: 'top', c: '#d9c7ff', w: 600 }); c.restore();
      }
      K.txt(c, E, z < 0.5 ? 'Helium-4 nucleus' : 'Inside a proton (not to scale)', cx, cy + Math.max(R, 1.8 * r0 + 8) + (nar ? 10 : 14), { a: 'center', b: 'top', c: '#b9c6da', w: 600 });
    },
  });
}
