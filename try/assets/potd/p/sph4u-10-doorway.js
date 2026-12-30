/* sph4u-10-doorway (puzzle of the day) */
/* SPH4U Ch 10: a speaker humming at 310 Hz and a lamp shine through a 0.8 m doorway. Sound bends round into the shadow; light does not.
   Numbers: sound λ = 343 / 310 = 1.1 m, comparable to the 0.8 m door (a/λ = 0.73), so it spreads widely. Its strength past the door follows the
   single-slit pattern |sinc(180° a sin θ / λ)|: 0.77 of the straight-ahead amplitude at 32° (where the spot around the corner is), 0.46 at 60°.
   Light λ = 500 nm, so a/λ = 1.6 million: it bends by about λ/a = 6 × 10⁻⁷ rad, nothing you can see, so its edges are the straight shadow lines.
   Picture in metres seen from above; sound slowed to 2.2 m/s so the wavefronts can be seen.
   The speaker and lamp are PotdArt.speaker and PotdArt.lamp seen from above (the camera a little toward the door, so their tops and the faces toward the door show):
   a wooden cabinet 1.1 m across, 0.5 m deep and 0.9 m tall, its woofer's middle drawn at SX, and the lamp on top of it, front flush, its lens (LXA) where the light starts (lamp 0.42 m across, 0.3 m deep, 0.34 m tall). */
{
  const WX = 4.0, WT = 0.25, HD = 0.4, SX = 1.15, LAM = 1.1, V = 2.2, T = 4.3, DD = WX - SX, TG = [7.0, 1.9];
  const amp = th => { const u = Math.PI * (2 * HD) * Math.sin(th) / LAM; return Math.abs(u) < 1e-6 ? 1 : Math.abs(Math.sin(u) / u); };
  const reach = DD + Math.hypot(TG[0] - WX, TG[1]);
  /* the speaker's front base edge (its woofer, 0.46 of the 0.9 m height up, leans back half that), the top's front edge, and the lamp's lens 0.085 m further back (half its height, leaned back by half) */
  const SH = 0.9, FX = SX + 0.23 * SH, TOPX = FX - SH / 2, LH = 0.34, LXA = TOPX - LH / 4;
  /* the box a K.txt label takes (a: 'left' | 'right' | 'center'; b: 'middle' | 'top'), so the sound rings can leave a gap round each label */
  const box = (c, E, s, x, y, a = 'left', b = 'middle') => { const fs = E.nar ? 13 : 15; c.font = `700 ${fs}px "Hanken Grotesk",system-ui`; const w = c.measureText(s).width + 8, l = a === 'left' ? x - 4 : a === 'right' ? x - w + 4 : x - w / 2, t = b === 'top' ? y - 3 : y - fs * 0.72; return [l, t, w, fs * 1.44]; };
  Potd.add({
    id: 'sph4u-10-doorway', course: 'SPH4U', ch: 10, diff: 3, title: 'Sound or light round a doorway',
    q: 'Which bends more around the doorway?', lede: 'A humming speaker and a lamp switch on together in a hallway, in front of an open door.',
    picks: [{ a: 'L', label: 'Light', dot: '#ffd60a' }, { a: 'E', label: 'The same' }, { a: 'S', label: 'Sound', dot: '#22b8f0' }], right: 'S',
    ok: 'Right! Sound bends much more.', no: 'Not quite. Sound bends much more.',
    mis: 'Waves bend most when the gap is about one wavelength.', why: 'Sound’s 1.1 m wavelength is about the door’s width, so it spreads round the corner. Light’s 500 nm is far too small to bend.',
    aria: 'A floor plan seen from above. On the left, a speaker with a lamp faces a wall with an open doorway in it. On the other side of the wall, a spot off to the side of the doorway is marked Around the corner.',
    view: { x: [0, 10], y: [-3.2, 3.2] }, T, rate: 0.6, note: '',
    still(c, E) { E.K.lab(c, E); },
    frame(c, E, S) {
      const K = E.K, { X, Y, k, nar, W, H } = E, m = nar ? 0.8 : 1, going = S.st !== 'ask', front = going ? V * S.t : 0, lit = going ? K.clamp(S.t / 0.25, 0, 1) : 0;
      /* light: a sharp patch between the straight shadow lines */
      if (lit > 0) { const s = (10.5 - LXA) / (WX - LXA); c.save(); c.globalAlpha = lit;
        K.poly(c, [E.P([LXA, 0]), E.P([10.5, HD * s]), E.P([10.5, -HD * s])], 'rgba(255,214,10,.16)');
        for (const sg of [1, -1]) K.line(c, [E.P([WX, sg * HD]), E.P([10.5, sg * HD * s])], 'rgba(255,214,10,.75)', 1.6, [6, 5]); c.restore(); }
      /* the labels' places, kept clear of the rings */
      const tx = X(TG[0]), ty = Y(TG[1]), heard = going && front >= reach, L2 = nar ? 16 : 19, holes = [box(c, E, 'Around the corner', tx, ty - 17 * m, 'center'), box(c, E, 'Speaker and lamp', X(0.45), Y(0.95))];
      if (heard) holes.push(box(c, E, 'Sound: yes', tx - 13 * m, ty + 4 * m, 'right', 'top'), box(c, E, 'Light: no', tx - 13 * m, ty + 4 * m + L2, 'right', 'top'));
      if (S.after >= 0) holes.push(box(c, E, 'Sound λ = 1.1 m', W - 12, 10, 'right', 'top'), box(c, E, 'Light λ = 500 nm', W - 12, nar ? 28 : 31, 'right', 'top'));
      /* sound: rings from the speaker, then rings from the doorway, strongest straight ahead */
      if (going) { c.save(); c.beginPath(); c.rect(0, 0, W, H); for (const [l, t, w, h] of holes) c.rect(l, t, w, h); c.clip('evenodd'); c.lineWidth = 2;
        for (let n = 0; ; n++) { const r = front - n * LAM; if (r <= 0.05) break; if (r > DD && r < DD + 0.12) continue;
          if (r < DD + 0.4) { c.save(); c.beginPath(); c.rect(0, 0, X(WX - WT / 2), H); c.clip(); c.strokeStyle = 'rgba(34,184,240,.8)'; c.beginPath(); c.arc(X(SX), Y(0), r * k, -Math.PI / 2, Math.PI / 2); c.stroke(); c.restore(); }
          if (r > DD) { const p = r - DD; for (let i = 0; i < 40; i++) { const a0 = (-88 + i * 4.4) * Math.PI / 180, a1 = a0 + 4.6 * Math.PI / 180, am = amp((a0 + a1) / 2); c.strokeStyle = `rgba(34,184,240,${(0.1 + 0.8 * am).toFixed(3)})`; c.beginPath(); c.arc(X(WX + WT / 2), Y(0), p * k, a0, a1); c.stroke(); } } } c.restore(); }
      /* the wall with its doorway */
      /* the wall seen from above: cut concrete, hatched as a plan drawing shows a cut wall, with pale cut faces */
      for (const [a, b] of [[3.4, HD], [-HD, -3.4]]) { const l = X(WX - WT / 2), t = Y(a), w = WT * k, h = Y(b) - Y(a); c.fillStyle = '#5d6f8f'; c.fillRect(l, t, w, h); c.save(); c.beginPath(); c.rect(l, t, w, h); c.clip(); c.strokeStyle = '#46567a'; c.lineWidth = 1.2; c.beginPath(); for (let q = t - w; q < t + h; q += 7) { c.moveTo(l, q + w); c.lineTo(l + w, q); } c.stroke(); c.restore(); c.strokeStyle = '#c9d5e8'; c.lineWidth = 1.4; c.strokeRect(l, t, w, h); }
      const dx = X(WX - WT / 2) - 9 * m; K.line(c, [[dx, Y(HD)], [dx, Y(-HD)]], '#fff', 1.6); for (const sg of [1, -1]) K.line(c, [[dx - 4, Y(sg * HD)], [dx + 4, Y(sg * HD)]], '#fff', 1.6);
      K.txt(c, E, '0.8 m', dx - 6, Y(0), { a: 'right' });
      /* the speaker and lamp, seen from above: the wooden cabinet with its woofer on the face toward the door, the lamp standing on its top (higher, so drawn after it) */
      { const A = window.PotdArt; A.speaker(c, X(FX), Y(0), 1.1 * k, { view: 'above', d: 0.5 * k, h: SH * k, col: '#a9744a' });
        A.lamp(c, X(TOPX), Y(0), 0.42 * k, 0, { view: 'above', h: LH * k, d: 0.3 * k, on: going ? 1 : 0 }); }
      K.txt(c, E, 'Speaker and lamp', X(0.45), Y(0.95));
      /* the spot around the corner */
      K.disc(c, tx, ty, 7 * m, null, K.INK, 4.4); K.disc(c, tx, ty, 7 * m, null, '#fff', 2); K.disc(c, tx, ty, 2.4 * m, '#fff');
      K.txt(c, E, 'Around the corner', tx, ty - 17 * m, { a: 'center' });
      if (heard) { c.globalAlpha = K.clamp((front - reach) / 0.5, 0, 1); K.txt(c, E, 'Sound: yes', tx - 13 * m, ty + 4 * m, { a: 'right', c: '#9fe0ff', b: 'top' }); K.txt(c, E, 'Light: no', tx - 13 * m, ty + 4 * m + L2, { a: 'right', c: '#ffe680', b: 'top' }); c.globalAlpha = 1; }
      if (S.after >= 0) { c.globalAlpha = K.clamp(S.after * 2, 0, 1); K.txt(c, E, 'Sound λ = 1.1 m', W - 12, 10, { a: 'right', b: 'top', c: '#9fe0ff' }); K.txt(c, E, 'Light λ = 500 nm', W - 12, nar ? 28 : 31, { a: 'right', b: 'top', c: '#ffe680' }); c.globalAlpha = 1; }
    },
  });
}
