/* sph3u-09-ambulance-doppler (puzzle of the day) */
/* SPH3U Ch 9: an ambulance drives toward you along the river road. Its wavefronts bunch up ahead of it, so you hear a higher pitch.
   Numbers (in picture units, speeds not to scale): sound 3.0 units/s, ambulance 1.0 unit/s, one wavefront every 0.40 s. Each wavefront is a circle
   centred where the siren was when it was sent, radius 3.0 (t - t_sent). Spacing ahead = (3.0 - 1.0)(0.40) = 0.80 units, behind = (3.0 + 1.0)(0.40) = 1.60,
   so fronts reach you 3.0 / 2.0 = 1.5 times as often as they leave the siren: a higher frequency. */
{
  const VS = 3.0, VA = 1.0, DT = 0.4, XA0 = 1.6, T = 4.0, YS = 1.0, PX = 8.75;
  const xa = t => XA0 + VA * t;
  /* the art library's ambulance (van with o.ambulance), 2.9 units long, wheels on the road line at y = -0.69; its light bar is the siren */
  const RY = -0.69, VL = 2.9, sizes = E => { const L = VL * E.k, s = L / 84; return { L, s, sx: x => E.X(x) + 9 * s, sy: E.Y(RY) - 42.2 * s }; };
  function ambulance(c, E, x, now) { const { L, s } = sizes(E); window.PotdArt.van(c, E.X(x), E.Y(RY), L, { ambulance: true, roll: x * E.k / (7 * s), lit: Math.sin(now * 9) > 0 ? 1 : 0.2 }); }
  Potd.add({
    id: 'sph3u-09-ambulance-doppler', course: 'SPH3U', ch: 9, diff: 2, title: 'An ambulance comes toward you',
    q: 'Compared to the siren’s pitch, what do you hear?', lede: 'An ambulance drives toward you along the river road. Its siren plays one steady pitch.',
    picks: [{ a: 'H', label: 'Higher' }, { a: 'S', label: 'The same' }, { a: 'L', label: 'Lower' }], right: 'H',
    ok: 'Right! You hear a higher pitch.', no: 'Not quite. You hear a higher pitch.',
    mis: 'A moving source bunches up the waves ahead of it.', why: 'Each wavefront starts a bit closer to you than the last, so they reach you closer together and more often. The pitch is higher.',
    aria: 'At night on a road beside the Ottawa River, an ambulance with its siren on drives to the right, toward a person standing at the roadside.',
    view: { x: [0, 10], y: [-1.5, 5.1], nar: { x: [0.1, 9.9], y: [-1.6, 5.4] } }, T, rate: 0.5, note: 'Speeds not to scale',
    still(c, E) {
      const K = E.K, { W, H, X, Y, nar } = E, gy = Y(0.75);
      K.night(c, E, { fb: Y(1.85), river: gy, tower: X(3.2), clouds: [[0.5, nar ? 36 : 34, nar ? 0.42 : 0.62, 1, 1], [0.16, nar ? 92 : 104, nar ? 0.32 : 0.5, 2, 0]] });
      K.lawn(c, E, gy);
      K.box(c, -4, Y(0.32), W + 8, H - Y(0.32) + 4, '#3b4352', K.INK, 1.4); K.line(c, [[0, Y(0.25)], [W, Y(0.25)]], 'rgba(223,230,242,.6)', 1.6);
      K.line(c, [[0, Y(-0.93)], [W, Y(-0.93)]], 'rgba(255,214,10,.55)', 2, [14, 12]);
      K.bush(c, X(0.6), gy + 1, nar ? 0.8 : 1.1); K.bush(c, X(9.7), gy + 1, nar ? 0.7 : 1);
    },
    frame(c, E, S) {
      const K = E.K, { X, Y, k, nar } = E, t = S.t, going = S.st !== 'ask', x = xa(t);
      /* the wavefronts: each a circle around where the siren was when it was sent */
      if (going) { c.save(); c.beginPath(); c.rect(0, 0, E.W, Y(-0.76)); c.clip(); c.strokeStyle = 'rgba(214,236,255,.65)'; c.lineWidth = 1.8;
        for (let ts = 0; ts <= t + 1e-9; ts += DT) { const r = VS * (t - ts) * k; if (r < 1) continue; c.beginPath(); c.arc(sizes(E).sx(xa(ts)), sizes(E).sy, r, 0, K.TAU); c.stroke(); } c.restore(); }
      People.stand(c, X(PX), Y(0.5), nar ? 50 : 64, -1, {});
      ambulance(c, E, x, S.now);
      if (S.st === 'ask') K.arrow(c, X(x + 1.65), Y(0.1), X(x + 1.65) + Math.max(34, k * 0.9), Y(0.1));
      /* labels: the spacing ones on the road below the wavefronts, the pitch one over the person, kept inside the picture */
      const lab = S.st === 'done' ? 'Higher pitch' : 'You'; c.font = `700 ${nar ? 13 : 15}px "Hanken Grotesk",system-ui`; const lw = c.measureText(lab).width;
      K.txt(c, E, lab, Math.min(X(PX), E.W - 10 - lw / 2), Y(0.5) - (nar ? 62 : 78), { a: 'center', c: S.st === 'done' ? '#ffd60a' : '#e9eef6' });
      if (S.st === 'done') { K.txt(c, E, 'Bunched up', X((x + 1.2 + PX) / 2), Y(-1.24), { a: 'center' }); K.txt(c, E, 'Spread out', X(Math.max(1.2, x - 2.4)), Y(-1.24), { a: 'center' }); }
    },
  });
}
