/* sph4u-10-headlights (puzzle of the day) */
/* SPH4U Ch 10: a car's headlights, 1.5 m apart, seen at night from 20 km away. They blur into one.
   Numbers: light λ = 550 nm, pupil D = 5.0 mm. Each light's image is a diffraction blur of angular radius θ = 1.22 λ/D = 1.34 × 10⁻⁴ rad.
   The lights are 1.5 / 20 000 = 7.5 × 10⁻⁵ rad apart, about half a blur, so the two blurs overlap into one. They separate (Rayleigh) once
   the lights are 1.34 × 10⁻⁴ rad apart: 1.5 / 1.34e-4 = 11 km. The second view, at 6 km, has them 2.5 × 10⁻⁴ rad apart: two blurs.
   Each blur is drawn as exp(−r²/2σ²) with σ = 0.344 × 1.22 λ/D (the Gaussian closest to the real blur), on the same angle scale in both views. */
{
  const TH = 1.34e-4, SIG = 0.344 * TH, T = 2.6, SEP = [1.5 / 20000, 1.5 / 6000];
  /* the eye's view: two blurs of size s (in units of σ) sep radians apart, drawn into a round window at (x, y) with radius r */
  function view(c, E, x, y, r, sep, s, a) {
    const K = E.K, sc = E.sc, n = Math.ceil(2 * r), o = E.oc; if (o.width !== n) { o.width = n; o.height = n; } const g = o.getContext('2d'), im = g.createImageData(n, n), d = im.data, sg = Math.max(0.6, s * SIG * sc), h = sep * sc / 2;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const u = i + 0.5 - r, v = j + 0.5 - r, I = Math.min(1, Math.exp(-((u - h) ** 2 + v * v) / (2 * sg * sg)) + Math.exp(-((u + h) ** 2 + v * v) / (2 * sg * sg))), p = (j * n + i) * 4;
      d[p] = 10 + 245 * I; d[p + 1] = 16 + 230 * I; d[p + 2] = 29 + 165 * I; d[p + 3] = 255; }
    g.putImageData(im, 0, 0); c.save(); c.globalAlpha = a; c.beginPath(); c.arc(x, y, r, 0, K.TAU); c.clip(); c.drawImage(o, x - r, y - r); c.restore();
    c.save(); c.globalAlpha = a; K.disc(c, x, y, r, null, K.INK, 5); K.disc(c, x, y, r, null, '#8fa2c2', 2.4); c.restore();
  }
  Potd.add({
    id: 'sph4u-10-headlights', course: 'SPH4U', ch: 10, diff: 4, title: 'Headlights far away',
    q: 'What does your eye see?', lede: 'A car 20 km away down a long, straight road shines its two headlights at you at night.',
    picks: [{ a: 'D', label: 'Two tiny dots' }, { a: 'B', label: 'One blur' }, { a: 'N', label: 'No light' }], right: 'B',
    ok: 'Right! The two lights blur into one.', no: 'Not quite. The two lights blur into one.',
    mis: 'Your pupil blurs each light, so close lights merge.', why: 'Light spreads as it passes through your small pupil. Far away, the two blurs overlap; they only split closer than about 11 km.',
    aria: 'At night, a long straight road runs to the horizon over flat fields. Far down the road, a car shines its headlights. An empty round window above the road is labelled In your eye.',
    view: { x: [0, 10], y: [0, 6.5] }, T, rate: 0.5, note: '', slow: '',
    setup(E) { const { W, H, nar } = E; E.hz = Math.round(H * 0.6); E.vx = W * 0.5; E.F = W * 58; E.ir = nar ? 36 : 50; E.sc = (nar ? 11 : 16) / SEP[0]; E.oc = E.oc || document.createElement('canvas'); E.i1 = [W * 0.26, H * 0.31]; E.i2 = [W * 0.75, H * 0.31]; },
    still(c, E) {
      const K = E.K, { W, H, hz, vx, nar } = E;
      K.night(c, E, { fb: hz, river: hz, moon: false, clouds: [] });
      K.bands(c, W, hz, H, ['#1f4a30', '#1c4430', '#193d2b', '#163626', '#14301f']);
      /* the road: eye 1.5 m up in the right lane; edges 5.25 m left and 1.75 m right of the eye, centre line 1.75 m left */
      const at = (xw, y) => vx + xw * (y - hz) / 1.5;
      K.poly(c, [[at(-5.25, H + 4), H + 4], [vx, hz], [at(1.75, H + 4), H + 4]], '#353c4a');
      K.line(c, [[at(-5.25, H + 4), H + 4], [vx, hz + 0.5]], 'rgba(223,230,242,.55)', 1.6); K.line(c, [[at(1.75, H + 4), H + 4], [vx, hz + 0.5]], 'rgba(223,230,242,.55)', 1.6);
      K.line(c, [[at(-1.75, H + 4), H + 4], [vx, hz + 0.5]], 'rgba(255,214,10,.6)', 1.6, [10, 9]);
    },
    frame(c, E, S) {
      const K = E.K, { W, H, hz, vx, F, ir, nar } = E, going = S.st !== 'ask', fs = nar ? 13 : 15;
      /* the car's lights on the road, 20 km off: in the left lane, 0.8 m below eye height */
      const d = 20000, ly = hz + F * 0.8 / d; for (const s of [-1, 1]) K.disc(c, vx + F * (-3.5 + s * 0.75) / d, ly, 1.6, '#fff6c2');
      K.txt(c, E, '20 km away', vx - 4, hz - (nar ? 16 : 18), { a: 'right' }); K.line(c, [[vx - 3, hz - (nar ? 10 : 11)], [vx + F * -3.5 / d, ly - 3]], 'rgba(255,255,255,.6)', 1.2);
      /* in your eye: empty before the pick; then two sharp points spread into blurs and merge */
      const [x1, y1] = E.i1; K.txt(c, E, 'In your eye', x1, y1 - ir - (nar ? 13 : 15), { a: 'center' });
      if (!going) { K.disc(c, x1, y1, ir, '#0a101d', '#8fa2c2', 2.4); K.txt(c, E, '?', x1, y1, { a: 'center', s: nar ? 20 : 24 }); }
      else { const s = 0.08 + 0.92 * K.clamp((S.t - 0.25) / 1.4, 0, 1); view(c, E, x1, y1, ir, SEP[0], s, 1); }
      /* the same eye if the car were 6 km away */
      const b = going ? K.clamp((S.t - 1.8) / 0.5, 0, 1) : 0;
      if (b > 0) { const [x2, y2] = E.i2; view(c, E, x2, y2, ir, SEP[1], 1, b); c.globalAlpha = b; K.txt(c, E, 'If 6 km away', x2, y2 - ir - (nar ? 13 : 15), { a: 'center' }); c.globalAlpha = 1; }
    },
  });
}
