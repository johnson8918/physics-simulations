/* sph3u-10-open-closed-pipe (puzzle of the day) */
/* SPH3U Ch 10: an open pipe and a pipe closed at one end, both 0.50 m long, play their lowest notes. The closed pipe is lower.
   Numbers: v = 343 m/s. Open pipe: air moves most at both open ends, half a wavelength fits, λ = 1.00 m, f = 343 Hz.
   Closed pipe: air can't move at the closed end, a quarter wavelength fits, λ = 2.00 m, f = 172 Hz (171.5).
   On screen the air swings 1.6 and 0.8 times a second of puzzle time (the same 2 : 1), slowed, with the motion exaggerated. */
{
  const X0 = 1.0, X1 = 9.0, L = X1 - X0, R = 0.42, YP = [1.35, -1.35], COL = ['#ffd60a', '#22b8f0'], RGBA = ['255,214,10', '34,184,240'], FV = [1.6, 0.8], AD = 0.24, T = 4;
  const sig = (j, x) => { const u = (x - X0) / L; return j ? Math.cos(Math.PI * u / 2) : Math.cos(Math.PI * u); };
  Potd.add({
    id: 'sph3u-10-open-closed-pipe', course: 'SPH3U', ch: 10, diff: 5, title: 'Open pipe or closed pipe',
    q: 'Which pipe plays the lower note?', lede: 'Both pipes are 0.50 m long. The bottom one is closed at its right end.',
    picks: [{ a: 'O', label: 'Open pipe', dot: '#ffd60a' }, { a: 'C', label: 'Closed pipe', dot: '#22b8f0' }, { a: 'S', label: 'Same note' }], right: 'C',
    ok: 'Right! The closed pipe plays lower.', no: 'Not quite. The closed pipe plays lower.',
    mis: 'Same length doesn’t mean the same note.', why: 'A closed pipe fits only a quarter wavelength, not a half, so its wavelength is twice as long and its note is lower.',
    aria: 'Two pipes of the same length lie one above the other. The top pipe is open at both ends. The bottom pipe is open on the left and capped on the right. Dots show the air inside.',
    view: { x: [0, 10], y: [-3.0, 3.0], nar: { x: [0.4, 9.6], y: [-3.0, 3.0] } }, T, rate: 0.5, note: 'Air motion exaggerated',
    still(c, E) {
      const K = E.K, { X, Y, k, nar } = E;
      K.lab(c, E);
      for (const j of [0, 1]) { const y = YP[j], t = Y(y + R), b = Y(y - R);
        c.fillStyle = 'rgba(140,170,220,.13)'; c.fillRect(X(X0), t, L * k, b - t); c.fillStyle = 'rgba(10,16,29,.25)'; c.fillRect(X(X0), b - (b - t) * 0.22, L * k, (b - t) * 0.22); c.fillStyle = 'rgba(255,255,255,.22)'; c.fillRect(X(X0) + 6, t + 3.5, L * k - 12, 2.2);
        for (const v of [t, b]) { K.line(c, [[X(X0), v], [X(X1), v]], K.INK, 5.2); K.line(c, [[X(X0), v], [X(X1), v]], K.EDGE, 2.6); }
        c.strokeStyle = 'rgba(223,230,242,.7)'; c.lineWidth = 1.4; for (const x of j ? [X0] : [X0, X1]) { c.beginPath(); c.ellipse(X(x), Y(y), 0.12 * k, R * k, 0, 0, K.TAU); c.stroke(); }
        if (j) { /* the stopper that closes the pipe: dark rubber with a light strip and a light edge */ const AR = window.PotdArt, sw = Math.max(8, 0.2 * k); AR.rbox(c, X(X1) - 1, t - 4, sw + 2, b - t + 8, 2.5, '#3a4660'); c.fillStyle = '#56637e'; c.fillRect(X(X1) + 1.5, t - 2, Math.max(1.6, sw * 0.25), b - t + 4); AR.rbox(c, X(X1) - 1, t - 4, sw + 2, b - t + 8, 2.5, null, '#aebcd4', 1.5); } }
      /* same length */
      const yd = Y(0.25), a = X(X0), b = X(X1); K.line(c, [[a, yd - 6], [a, yd + 6]], 'rgba(255,255,255,.55)', 1.4); K.line(c, [[b, yd - 6], [b, yd + 6]], 'rgba(255,255,255,.55)', 1.4);
      const tw = (nar ? 30 : 36); K.line(c, [[a, yd], [(a + b) / 2 - tw, yd]], 'rgba(255,255,255,.55)', 1.4, [5, 4]); K.line(c, [[(a + b) / 2 + tw, yd], [b, yd]], 'rgba(255,255,255,.55)', 1.4, [5, 4]);
      K.txt(c, E, '0.50 m', (a + b) / 2, yd, { a: 'center' });
    },
    frame(c, E, S) {
      const K = E.K, { X, Y, k, nar } = E, t = S.t, going = S.st !== 'ask', grow = going ? K.clamp(t / 0.8, 0, 1) : 0;
      for (const j of [0, 1]) {
        const y = YP[j];
        /* how far the air moves along the pipe: largest at an open end, zero at a closed end or the open pipe's middle */
        if (going) { const top = [], bot = []; for (let i = 0; i <= 120; i++) { const x = X0 + L * i / 120, h = R * 0.88 * Math.abs(sig(j, x)) * grow; top.push([X(x), Y(y + h)]); bot.unshift([X(x), Y(y - h)]); }
          K.poly(c, [...top, ...bot], `rgba(${RGBA[j]},.2)`); K.line(c, top, `rgba(${RGBA[j]},.75)`, 1.6, [5, 4]); K.line(c, bot.slice().reverse(), `rgba(${RGBA[j]},.75)`, 1.6, [5, 4]); }
        const sw = going ? Math.sin(2 * Math.PI * FV[j] * t) * grow : 0;
        for (let x = X0 + 0.22; x < X1 - 0.1; x += 0.44) for (const dy of [-0.15, 0.15]) window.PotdArt.particle(c, X(x + AD * sig(j, x) * sw), Y(y + dy), nar ? 2.4 : 3, { col: COL[j], edge: 'rgba(255,255,255,.7)' });
        const name = j ? 'Closed pipe' : 'Open pipe', more = j ? ' · quarter wavelength · 172 Hz' : ' · half a wavelength · 343 Hz';
        K.txt(c, E, S.st === 'done' ? name + more : name, X(X0), Y(y + R + 0.42), { c: COL[j] });
      }
    },
    hit(x, y, E) { if (x < E.X(X0) - 10 || x > E.X(X1) + 14) return null; const d = j => Math.abs(y - E.Y(YP[j])); return d(0) < E.k * R + 10 ? 'O' : d(1) < E.k * R + 10 ? 'C' : null; },
  });
}
