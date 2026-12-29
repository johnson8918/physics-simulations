/* sph3u-08-warm-air-sound (puzzle of the day) */
/* SPH3U Ch 8: speed of sound in air, v = 331 m/s + (0.6 m/s/°C)·T (as in SPH3U). At 30 °C (an Ottawa summer day) v = 349 m/s; at −20 °C (a winter day) v = 319 m/s.
   Two speakers beep at t = 0; each beep (three wavefronts 0.03 s apart) is drawn at d = v t. At t = 1.00 s the warm front is at 349 m and the cold one at 319 m.
   Shown in slow motion. */
{
  const VW = 331 + 0.6 * 30, VC = 331 - 0.6 * 20, DMAX = 370, TT = 1.0;
  const lay = E => { const { W, H, nar } = E; return { x0: 0.15 * W, x1: (nar ? 0.95 : 0.95) * W, ys: [0.33 * H, 0.63 * H], lh: 0.22 * H, ry: 0.88 * H }; };
  /* a loudspeaker seen from the side, like the sound waves demo's: a ring magnet at the back, a steel frame, an orange cone with a dark band and a light strip, a rubber surround */
  const speaker = (c, sx, y, m) => { const AR = window.PotdArt;
    AR.rbox(c, sx - 30 * m, y - 9 * m, 9 * m, 18 * m, 2, '#3a4660', '#aebcd4', 1.3); c.fillStyle = '#56637e'; c.fillRect(sx - 28.5 * m, y - 7.5 * m, 6 * m, 2);
    AR.rbox(c, sx - 22 * m, y - 12 * m, 6 * m, 24 * m, 1.5, '#5b6c88', '#c3cfe2', 1.2);
    AR.poly(c, [[sx - 17 * m, y - 6.5 * m], [sx - 1, y - 19 * m], [sx - 1, y + 19 * m], [sx - 17 * m, y + 6.5 * m]], '#ff9f43'); AR.poly(c, [[sx - 17 * m, y + 2 * m], [sx - 1, y + 8 * m], [sx - 1, y + 19 * m], [sx - 17 * m, y + 6.5 * m]], '#d9822b'); AR.poly(c, [[sx - 17 * m, y - 6.5 * m], [sx - 1, y - 19 * m], [sx - 1, y - 15.5 * m], [sx - 17 * m, y - 4.5 * m]], '#ffc58a');
    AR.poly(c, [[sx - 17 * m, y - 6.5 * m], [sx - 1, y - 19 * m], [sx - 1, y + 19 * m], [sx - 17 * m, y + 6.5 * m]], null, '#f1f5fb', 1.4);
    AR.seg(c, [[sx, y - 19 * m], [sx, y + 19 * m]], AR.INK, 5 * m); AR.seg(c, [[sx, y - 19 * m], [sx, y + 19 * m]], '#2c3950', 3 * m); c.beginPath(); c.ellipse(sx - 16 * m, y, 2.4 * m, 5 * m, 0, -Math.PI / 2, Math.PI / 2); c.fillStyle = '#3a4660'; c.fill(); };
  Potd.add({
    id: 'sph3u-08-warm-air-sound', course: 'SPH3U', ch: 8, diff: 3, title: 'Sound in warm and cold air',
    q: 'Does sound travel faster in warm air or cold air?', lede: 'Two speakers beep at the same moment, one in summer air at 30 °C and one in winter air at −20 °C.',
    picks: [{ a: 'A', label: 'Warm air', dot: '#ff9f43' }, { a: 'B', label: 'Cold air', dot: '#22b8f0' }, { a: 'C', label: 'Same speed' }], right: 'A',
    ok: 'Right! Sound is faster in warm air.', no: 'Not quite. Sound is faster in warm air.',
    mis: 'Cold, denser air does not carry sound faster.', why: 'Warm air particles move faster, so they pass the sound along sooner: about 349 m/s at 30 °C and 319 m/s at −20 °C.',
    aria: 'Two lanes of air, one labelled 30 °C and one labelled minus 20 °C, each with a speaker on the left, above a distance scale in metres.',
    view: { x: [0, 16], y: [0, 10.4] }, T: TT, rate: 0.3, hold: 1.4, note: '',
    still(c, E) {
      const K = E.K, { W, nar } = E, L = lay(E), fs = nar ? 13 : 15, X = d => K.mix(L.x0, L.x1, d / DMAX); K.lab(c, E);
      [['rgba(255,159,67,.10)', 'rgba(255,159,67,.45)', '30 °C', '#ffc08a'], ['rgba(34,184,240,.10)', 'rgba(34,184,240,.45)', '−20 °C', '#9fe0ff']].forEach(([f, s, lab, col], i) => {
        const y = L.ys[i]; K.box(c, L.x0, y - L.lh / 2, L.x1 - L.x0, L.lh, f, s, 1.2);
        speaker(c, L.x0 - 4, y, nar ? 1.05 : 1.4);
      });
      K.line(c, [[X(0), L.ry], [X(DMAX), L.ry]], 'rgba(233,238,246,.7)', 1.6);
      for (let d = 0; d <= 350; d += 50) { K.line(c, [[X(d), L.ry - (d % 100 ? 3 : 6)], [X(d), L.ry]], 'rgba(233,238,246,.7)', 1.4); if (d % 100 === 0) K.txt(c, E, d ? d + ' m' : '0', X(d), L.ry + (nar ? 12 : 14), { a: 'center', s: fs, w: 600, c: '#b9c6da' }); }
    },
    frame(c, E, S) {
      const K = E.K, { W, nar } = E, L = lay(E), t = S.t, fs = nar ? 13 : 15, X = d => K.mix(L.x0, L.x1, d / DMAX);
      if (S.st !== 'ask') [VW, VC].forEach((v, i) => {
        const y = L.ys[i], sx = L.x0 - 4; c.save(); c.beginPath(); c.rect(L.x0, y - L.lh / 2, L.x1 - L.x0, L.lh); c.clip();
        for (let j = 0; j < 3; j++) { const d = v * (t - j * 0.03); if (d <= 0) continue; const r = X(d) - sx; c.globalAlpha = 1 - j * 0.3; c.strokeStyle = '#ffffff'; c.lineWidth = j ? 1.6 : 2.6; c.beginPath(); c.arc(sx, y, r, -0.6, 0.6); c.stroke(); }
        c.restore(); c.globalAlpha = 1;
        if (S.after >= 0) { const d = v * TT; K.txt(c, E, Math.round(d) + ' m', X(d) - (X(v * 0.06) - X(0)) - 10, y + L.lh / 2 - (nar ? 11 : 13), { a: 'right', s: fs, c: i ? '#9fe0ff' : '#ffc08a' }); }
      });
      /* the air labels go on top of the passing wavefronts */
      [['30 °C', '#ffc08a'], ['−20 °C', '#9fe0ff']].forEach(([lab, col], i) => K.txt(c, E, lab, L.x0 + 8, L.ys[i] - L.lh / 2 + (nar ? 11 : 13), { s: fs, c: col }));
      if (S.st !== 'ask') { const x = X(VW * t); K.line(c, [[x, L.ys[0] + L.lh / 2], [x, L.ys[1] + L.lh / 2]], 'rgba(255,255,255,.55)', 1.5, [5, 5]); }
      K.txt(c, E, 't = ' + t.toFixed(2) + ' s', W - 12, 10, { a: 'right', b: 'top' });
    },
  });
}
