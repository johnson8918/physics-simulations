/* sph3u-04-parachute-opens (puzzle of the day) */
/* SPH3U Ch 4: a 70 kg skydiver at 50 m/s opens her parachute. Does she go up?
   Model: F_air = mg (v / v_t)^2, with v_t going smoothly from 50 m/s to 5 m/s as the canopy opens over 3.0 s. a = g (1 - v^2 / v_t^2), down positive, integrated in 1 ms steps.
   Results: v 50 -> 48.2 (1 s) -> 32.8 (2 s) -> 6.8 (3 s) -> 5.0 m/s (4 s); she drops 115 m in 4 s. Largest F_air = m (g + 33) = 4.4 F_g, near 2.4 s.
   v never changes sign: she always moves down, slowing. The camera is fixed: her drop is drawn to a scale of its own (she and her canopy are drawn larger).
   Art: PotdArt.skydiver, the terminal-speed demo's diver: belly down in free fall, swinging upright as the canopy opens (open = chute = how far the canopy has opened). */
{
  const OR = '#ff9f43', G = 9.81, TI = 3.0, T = 4.0, DT = 0.001;
  const ss = x => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x), vtAt = t => 50 - 45 * ss(t / TI);
  const TAB = (() => { const a = [[0, 50, 0]]; let v = 50, d = 0; for (let i = 1; i <= T / DT + 1; i++) { const t = (i - 1) * DT, vt = vtAt(t); v += G * (1 - v * v / vt / vt) * DT; d += v * DT; a.push([i * DT, v, d]); } return a; })();
  const at = t => TAB[Math.min(TAB.length - 1, Math.max(0, Math.round(t / DT)))], DMAX = at(T)[2];
  const flab = (c, E, s, sub, x, y, o = {}) => { const K = E.K, fs = E.nar ? 14 : 16, ss2 = E.nar ? 12 : 13; c.font = `700 ${fs}px "Hanken Grotesk",system-ui`; const w1 = c.measureText(s).width; c.font = `700 ${ss2}px "Hanken Grotesk",system-ui`; const w = w1 + 1 + c.measureText(sub).width, x0 = o.a === 'right' ? x - w : o.a === 'center' ? x - w / 2 : x; K.txt(c, E, s, x0, y, { s: fs, c: o.c }); K.txt(c, E, sub, x0 + w1 + 1, y + fs * 0.32, { s: ss2, c: o.c }); return w; };
  Potd.add({
    id: 'sph3u-04-parachute-opens', course: 'SPH3U', ch: 4, diff: 4, title: 'The parachute opens',
    q: 'When the parachute opens, does she go up?', lede: 'A skydiver falling fast opens her parachute. The camera stays still.',
    picks: [{ a: 'U', label: 'Yes, she rises' }, { a: 'F', label: 'She falls faster' }, { a: 'S', label: 'No, she slows' }], right: 'S',
    ok: 'Right! She slows down but keeps going down.', no: 'Not quite. She slows down but keeps going down.',
    mis: 'An upward net force can slow a fall, not reverse it.', why: 'Air resistance gets bigger than gravity, so the net force is up and she slows, but her velocity stays downward.',
    aria: 'A skydiver in an orange suit falls belly down, her parachute still packed, high above the land at night. A green arrow points down. Beside her, a box labelled diver for her forces. Top right: v = 50 m/s down.',
    view: { x: [-3, 3], y: [-2, 2] }, T, rate: 0.75, hold: 1.4, note: 'With air resistance', slow: '',
    still(c, E) { const K = E.K, { W, H, nar } = E; K.night(c, E, { fb: H - (nar ? 18 : 22), river: H, moon: [W * 0.62, nar ? 40 : 48], clouds: [[0.15, nar ? 96 : 120, nar ? 0.4 : 0.6, 1, 1], [0.9, nar ? 82 : 190, nar ? 0.34 : 0.5, 2, 0], [0.6, nar ? 210 : 270, nar ? 0.3 : 0.44, 0, 1]] }); },
    frame(c, E, S) {
      const K = E.K, { W, H, nar } = E, go = S.st !== 'ask', t = S.t, [, v, d] = at(t), x = W * 0.4, sc = nar ? 0.72 : 1, top = nar ? 52 : 64, span = H - top - 54 * sc - (nar ? 30 : 36);
      const py = s => top + span * s / DMAX, y = py(d), f = go ? ss(t / TI) : 0;
      /* dots where she was every 0.5 s: wide gaps, then narrow ones, always lower */
      if (go) { let last = -99; for (let s = 0; s <= t + 1e-6; s += 0.5) { const yy = py(at(s)[2]); if (yy - last < 8) continue; last = yy; K.disc(c, x - (nar ? 80 : 112), yy, 3.4, '#ffd60a', K.INK, 1); } }
      /* the demo's skydiver: belly down, then upright under the opening canopy */
      PotdArt.skydiver(c, x, y, sc, { open: f, chute: f, m: 70 });
      /* velocity: always down, shrinking */
      const vl = Math.max(14, v * (nar ? 0.9 : 1.2)), ax = x + 54 * sc; K.arrow(c, ax, y + 4 * sc, ax, y + 4 * sc + vl);
      /* her forces: F_g stays, F_air grows past it, then back down to match it */
      const bx = W * (nar ? 0.8 : 0.78), by = H * (nar ? 0.62 : 0.6), bw = nar ? 46 : 56, bh = nar ? 24 : 28, Lg = nar ? 20 : 26, La = Lg * (v / vtAt(t)) ** 2;
      K.box(c, bx - bw / 2, by - bh / 2, bw, bh, '#3a4b68'); K.txt(c, E, 'diver', bx, by + 1, { a: 'center', s: nar ? 12 : 13 });
      K.arrow(c, bx, by + bh / 2, bx, by + bh / 2 + Lg, OR); flab(c, E, 'F', 'g', bx + 9, by + bh / 2 + Lg - 4);
      if (La > 9) { K.arrow(c, bx, by - bh / 2, bx, by - bh / 2 - La, OR); flab(c, E, 'F', 'air', bx + 9, by - bh / 2 - La + 8); }
      K.txt(c, E, 'v = ' + v.toFixed(1) + ' m/s down', W - 12, 10, { a: 'right', b: 'top' });
    },
  });
}
