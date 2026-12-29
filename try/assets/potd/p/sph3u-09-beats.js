/* sph3u-09-beats (puzzle of the day) */
/* SPH3U Ch 9: tuning forks of 256 Hz and 260 Hz ring together. A microphone shows the loudness rising and falling: beats.
   Numbers: beat frequency = 260 - 256 = 4 Hz. The loudness at the microphone goes as cos^2(180° x 4 x t), loudest when the two waves are in step,
   near silent when they are out of step. The screen shows 1.0 s of sound (4 beats); it plays over 4 s of puzzle time at half speed (8x slowed). */
{
  const FB = 4, T = 4, BY = -1.6, FX = [1.3, 3.3], COL = ['#ffd60a', '#22b8f0'], PX0 = 5.25, PX1 = 9.7, PY0 = -1.25, PY1 = 2.15, GX0 = 5.5, GX1 = 9.45, GB = -0.8, GT = 1.85;
  const loud = s => Math.cos(Math.PI * FB * s) ** 2;
  function fork(c, E, x, j, wig) {
    const K = E.K, { X, Y, k, nar } = E, bt = Y(BY), bw = 1.35 * k, bh = 0.62 * k;
    /* the wooden resonance box, shaded like the demos' wooden table: a light top strip, grain, a darker base, and its open end */
    const AR = window.PotdArt, bl = X(x) - bw / 2; AR.rbox(c, bl, bt - bh, bw, bh, 2.5, '#94693a'); c.save(); AR.rbox(c, bl, bt - bh, bw, bh, 2.5); c.clip(); c.fillStyle = '#bb8b52'; c.fillRect(bl, bt - bh, bw, Math.max(2, bh * 0.16)); c.fillStyle = '#75512d'; c.fillRect(bl, bt - bh * 0.2, bw, bh); c.strokeStyle = '#6f4c28'; c.lineWidth = 1; c.beginPath(); c.moveTo(bl + bw * 0.08, bt - bh * 0.55); c.quadraticCurveTo(bl + bw * 0.25, bt - bh * 0.6, bl + bw * 0.45, bt - bh * 0.55); c.moveTo(bl + bw * 0.12, bt - bh * 0.36); c.quadraticCurveTo(bl + bw * 0.3, bt - bh * 0.32, bl + bw * 0.5, bt - bh * 0.37); c.stroke(); c.restore(); AR.rbox(c, bl, bt - bh, bw, bh, 2.5, null, '#d6ae78', 1.3);
    AR.rbox(c, X(x) + bw * 0.14, bt - bh * 0.74, bw * 0.28, bh * 0.52, 3, '#2a1d14', '#5a3f25', 1);
    const s = X(x), g = 0.13 * k, w = Math.max(4, 0.09 * k), y0 = Y(BY + 0.62), y1 = Y(-0.45), y2 = Y(1.0);
    K.box(c, s - w / 2, y1, w, y0 - y1, '#9fadc2', K.INK, 1.1);
    c.beginPath(); c.moveTo(s - g - w - wig, y2); c.lineTo(s - g - w, y1 - g); c.quadraticCurveTo(s - g - w, y1 + g * 0.6, s, y1 + g * 0.6); c.quadraticCurveTo(s + g + w, y1 + g * 0.6, s + g + w, y1 - g); c.lineTo(s + g + w + wig, y2); c.lineTo(s + g + wig, y2); c.lineTo(s + g, y1 - g); c.quadraticCurveTo(s + g, y1 - g * 0.2, s, y1 - g * 0.2); c.quadraticCurveTo(s - g, y1 - g * 0.2, s - g, y1 - g); c.lineTo(s - g - wig, y2); c.closePath();
    c.fillStyle = '#c9d3e3'; c.fill(); c.strokeStyle = K.INK; c.lineWidth = 1.3; c.stroke(); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(s - g - w * 0.55 - wig * 0.9, y2 + 3); c.lineTo(s - g - w * 0.55, y1 - g); c.stroke();
    K.txt(c, E, j ? '260 Hz' : '256 Hz', s, Y(1.45), { a: 'center', c: COL[j] });
  }
  Potd.add({
    id: 'sph3u-09-beats', course: 'SPH3U', ch: 9, diff: 3, title: 'Two forks slightly out of tune',
    q: 'What do you hear?', lede: 'Tuning forks of 256 Hz and 260 Hz ring together beside a microphone.',
    picks: [{ a: '2', label: 'Two separate notes' }, { a: 'P', label: 'Loud-soft pulsing' }, { a: 'S', label: 'A steady note' }], right: 'P',
    ok: 'Right! The sound pulses loud and soft.', no: 'Not quite. The sound pulses loud and soft.',
    mis: 'Close frequencies make beats, not two notes.', why: 'The two waves drift in and out of step, so they add, then cancel, 4 times each second.',
    aria: 'On a lab bench, two tuning forks labelled 256 Hz and 260 Hz sit on wooden boxes, sending out sound toward a microphone. A screen beside it will show the loudness the microphone picks up.',
    view: { x: [0, 10], y: [-3.2, 3.2], nar: { x: [0.25, 9.95], y: [-3.2, 3.2] } }, T, rate: 0.5, note: '',
    still(c, E) {
      const K = E.K, { X, Y, k, nar } = E, bt = Y(BY);
      K.lab(c, E); K.bench(c, E, bt);
      /* the microphone on its stand, its cable, and the screen */
      const AR = window.PotdArt, mx = X(4.55); AR.rbox(c, mx - 13, bt - 6, 26, 6, 2, '#46556e', '#a9b8ce', 1.1); AR.rbox(c, mx - 2.5, Y(0.05), 5, bt - 6 - Y(0.05), 2, '#8b9ab3', '#d6dfec', 1);
      K.line(c, [[mx + 3, bt - 3], [X(PX0) - 2, bt - 3]], '#111827', 3); AR.rbox(c, (X(PX0) + X(PX1)) / 2 - 22, bt - 5, 44, 5, 2, '#46556e', '#a9b8ce', 1.1); AR.rbox(c, (X(PX0) + X(PX1)) / 2 - 8, Y(PY0), 16, bt - 5 - Y(PY0), 2, '#3c4a63', '#c3cfe2', 1.1);
      /* the screen: a bezel with a light top strip around a dark display */
      const bz = nar ? 3 : 5; AR.rbox(c, X(PX0) - bz, Y(PY1) - bz, (PX1 - PX0) * k + 2 * bz, (PY1 - PY0) * k + 2 * bz, 6, '#2c374b', '#dfe6f2', 1.6); c.fillStyle = '#4e5d7c'; c.fillRect(X(PX0), Y(PY1) - 3, (PX1 - PX0) * k, 1.6); AR.rbox(c, X(PX0), Y(PY1), (PX1 - PX0) * k, (PY1 - PY0) * k, 2, '#0e1828', '#75869f', 1);
      K.line(c, [[X(GX0), Y(GB)], [X(GX1), Y(GB)]], 'rgba(223,230,242,.6)', 1.4); K.line(c, [[X(GX0), Y(GB)], [X(GX0), Y(GT)]], 'rgba(223,230,242,.6)', 1.4);
      c.strokeStyle = 'rgba(223,230,242,.12)'; c.lineWidth = 1; c.beginPath(); for (let i = 1; i <= 4; i++) { const x = X(GX0 + (GX1 - GX0) * i / 4); c.moveTo(x, Y(GB)); c.lineTo(x, Y(GT)); } c.stroke();
      K.txt(c, E, '0', X(GX0), Y(GB) + (nar ? 10 : 12), { a: 'center', s: 12, w: 600 }); K.txt(c, E, '1 s', X(GX1), Y(GB) + (nar ? 10 : 12), { a: 'right', s: 12, w: 600 });
      K.txt(c, E, nar ? 'Loudness heard' : 'Loudness at the microphone', X(PX0), Y(PY1) - (nar ? 11 : 13));
    },
    frame(c, E, S) {
      const K = E.K, { X, Y, k, nar } = E, t = S.t, going = S.st !== 'ask', s = t / T, now = S.now;
      /* each fork's own sound is steady: rings spreading out at an even rate */
      for (const j of [0, 1]) { const cx = X(FX[j]), cy = Y(0.55); for (let i = 0; i < 3; i++) { const p = (now * 0.5 + i / 3) % 1, r = (0.35 + 0.75 * p) * k; c.globalAlpha = 0.55 * (1 - p); c.strokeStyle = COL[j]; c.lineWidth = 2; c.beginPath(); c.arc(cx, cy, r, -0.6, 0.6); c.stroke(); } c.globalAlpha = 1; }
      for (const j of [0, 1]) fork(c, E, FX[j], j, 1.2 * Math.sin(now * 40 + j));
      const mx = X(4.55), my = Y(0.25); /* a microphone: a dark mesh head with a steel band */ c.beginPath(); c.ellipse(mx, my, 6.5, 10.5, 0, 0, K.TAU); c.fillStyle = '#2c3650'; c.fill(); c.save(); c.clip(); c.strokeStyle = '#56637e'; c.lineWidth = 1; c.beginPath(); for (let q = -12; q <= 12; q += 3.5) { c.moveTo(mx - 8, my + q); c.lineTo(mx + 8, my + q + 4); } c.stroke(); c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(mx - 4, my - 8, 2, 9); c.restore(); c.beginPath(); c.ellipse(mx, my, 6.5, 10.5, 0, 0, K.TAU); c.strokeStyle = K.EDGE; c.lineWidth = 1.6; c.stroke(); window.PotdArt.rbox(c, mx - 5, my + 7, 10, 4, 1.5, '#aebacb', K.INK, 1);
      /* the loudness trace, drawn as the sound arrives, with a dot at the newest point */
      if (going) { const n = Math.max(2, Math.round(240 * s)), P = Array.from({ length: n + 1 }, (_, i) => { const q = s * i / n; return [X(GX0 + (GX1 - GX0) * q), Y(GB + (GT - GB - 0.15) * loud(q))]; });
        K.line(c, P, K.INK, 4.6); K.line(c, P, '#e9eef6', 2.4); K.disc(c, ...P[P.length - 1], nar ? 4 : 5, '#ffd60a', K.INK, 1.4);
        const L = loud(s), bx = mx + (nar ? 10 : 12), bw = nar ? 5 : 6; K.box(c, bx, my + 12 - 22 * L, bw, 22 * L + 0.5, '#ffd60a', null); K.box(c, bx, my - 10, bw, 22, null, 'rgba(223,230,242,.6)', 1.2); }
      K.txt(c, E, 't = ' + s.toFixed(2) + ' s', E.W - 12, 10, { a: 'right', b: 'top' });
      if (S.st === 'done') K.txt(c, E, '4 beats each second', nar ? E.W - 12 : 12, nar ? 29 : 10, { a: nar ? 'right' : 'left', b: 'top', c: '#ffd60a' });
    },
  });
}
