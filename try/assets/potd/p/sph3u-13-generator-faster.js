/* sph3u-13-generator-faster (puzzle of the day) */
/* SPH3U Ch 13: a hand-cranked generator (a coil turning between two magnet poles, slip rings and brushes) lights a bulb, then is spun twice as fast. Numbers below.
   The generator is the AC generator page's (assets/coil.js, as PotdArt.generator): the same raised corner view, magnet blocks, coil, slip rings and brushes, drawn in depth order. */
{
  /* small circuit and magnet helpers for this puzzle (pixel coordinates), in the circuit pages' look */
  const K = Potd.kit, WIRE = '#cfd8e6', DARK = '#0c1526', GN = '#3ddc84', CY = '#22b8f0', YE = '#ffd60a', NRED = '#e5484d', SBLUE = '#4f8cff', MUTE = '#a3afc2';
  /* a wire path through pixel points: total length, point and direction at distance s, and the piece between two distances */
  const route = pts => { const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); const tot = L[L.length - 1];
    const at = s => { s = K.clamp(s, 0, tot); let i = 0; while (i < pts.length - 2 && L[i + 1] < s) i++; const d = L[i + 1] - L[i] || 1, u = (s - L[i]) / d, [a, b] = pts[i], [p, q] = pts[i + 1]; return [a + (p - a) * u, b + (q - b) * u, Math.atan2(q - b, p - a)]; };
    const sub = (a, b) => { const o = [at(a)]; for (let i = 1; i < pts.length - 1; i++) if (L[i] > a && L[i] < b) o.push(pts[i]); o.push(at(b)); return o.map(p => [p[0], p[1]]); };
    return { pts, L, tot, at, sub }; };
  /* the wire, left open over each gap [a, b] where a part sits */
  const wires = (c, E, P, gaps = [], col = WIRE, w = E.nar ? 2.2 : 2.6) => { let s = 0; for (const [a, b] of gaps.slice().sort((p, q) => p[0] - q[0])) { if (a > s) K.line(c, P.sub(s, a), col, w); s = Math.max(s, b); } if (s < P.tot) K.line(c, P.sub(s, P.tot), col, w); };
  /* a + charge like the circuit pages' conventional current */
  const plus = (c, x, y, r) => { K.disc(c, x, y, r + 1.3, '#0a101d'); K.disc(c, x, y, r, '#d92b45', '#fff', 1.1); const k = r * 0.56; c.strokeStyle = '#fff'; c.lineWidth = Math.max(1.3, r * 0.32); c.lineCap = 'butt'; c.beginPath(); c.moveTo(x - k, y); c.lineTo(x + k, y); c.moveTo(x, y - k); c.lineTo(x, y + k); c.stroke(); c.lineCap = 'round'; };
  const dotR = E => E.nar ? 3.4 : 4.2, dotGap = E => E.nar ? 19 : 24;
  /* + charges along a path, shifted by ph pixels, skipping the gaps; loop: spacing evened so the seam doesn't show */
  const flow = (c, E, P, gaps = [], ph = 0, o = {}) => { const r = o.r || dotR(E); let sp = o.sp || dotGap(E); if (o.loop) sp = P.tot / Math.max(1, Math.round(P.tot / sp)); c.save(); c.globalAlpha *= o.a ?? 1;
    for (let m = ((ph % sp) + sp) % sp; m < P.tot - (o.loop ? 0.5 : 0); m += sp) { if (gaps.some(([a, b]) => m > a - r - 2.5 && m < b + r + 2.5)) continue; const [x, y] = P.at(m); plus(c, x, y, r); } c.restore(); };
  const cap = (c, E, x = 12, y = E.H - 13) => { const r = dotR(E); plus(c, x + r, y, r); K.txt(c, E, 'conventional current', x + 2 * r + 6, y + 0.5, { s: 12, w: 600, c: MUTE }); };
  /* a bulb symbol (circle with a cross); b = brightness 0 to 1 from its power, with a soft flat halo like the moon's */
  const bulb = (c, E, x, y, r, b = 0, o = {}) => { b = K.clamp(b, 0, 1); c.save(); c.globalAlpha *= o.a ?? 1;
    if (b > 0.02) { K.disc(c, x, y, r * (1.45 + 0.6 * b), `rgba(255,214,10,${0.07 + 0.08 * b})`); K.disc(c, x, y, r * (1.15 + 0.25 * b), `rgba(255,224,110,${0.12 + 0.16 * b})`); }
    K.disc(c, x, y, r, DARK); K.disc(c, x, y, r, `rgba(255,220,90,${0.04 + 0.92 * b})`, '#fff', E.nar ? 2 : 2.3);
    const k = r * 0.6, col = b > 0.45 ? '#5a3a00' : b > 0.03 ? '#ffd98a' : '#8a9ab5'; K.line(c, [[x - k, y - k], [x + k, y + k]], col, 2.2); K.line(c, [[x - k, y + k], [x + k, y - k]], col, 2.2); c.restore(); };
  const ease = u => { u = K.clamp(u, 0, 1); return u * u * (3 - 2 * u); };
  /* real seconds since the answer started playing, less d; -1 while asking. Lets the charges keep flowing smoothly after the end */
  const since = (o, S, d = 0) => { if (S.st === 'ask') return -1; if (S.st === 'play') o._t0 = S.now - S.t; return S.now - (o._t0 ?? S.now - 99) - d; };

  /* the numbers: a coil of area A on an axle between two poles, field B across the picture. At coil angle θ its face is square to the field at θ = 90°, so the flux through it is BA sin θ
     and the induced voltage is V = BAω cos θ (Faraday's law): the peak voltage is in step with the spin rate ω. At 1 turn a second the peak is 6.0 V; at 2 turns a second it is 12 V.
     The bulb (6.0 Ω) takes the average power P = V_peak² / (2R): 3.0 W, then 12 W, four times as much. The spin rate eases from 1 to 2 turns a second over 0.8 s (a smoothstep, integrated exactly for the angle).
     The charges swing by ∫I dt, which is in step with sin θ, so they swing the same distance but twice as often (a bigger current). */
  const W0 = K.TAU, V0 = 6.0, RB = 6.0, UA = 0.5, UB = 1.3;
  const ramp = u => ease((u - UA) / (UB - UA)), extra = u => { const D = UB - UA, x = K.clamp((u - UA) / D, 0, 1); return D * (x * x * x - x * x * x * x / 2) + Math.max(0, u - UB); };
  /* where things go (picture units): the generator's middle and size a (half the coil's width), the bulb's column BX, the far wire BX2, the top wire TY; SC the voltage screen */
  const SC = [-5.4, 5.6, -3.9, -1.5], BX = 3.6, BX2 = 5.2, TY = 2.2;
  const gen = E => { const { X, Y, k, nar } = E, a = (nar ? 1.2 : 1.08) * k, mx = 2.07 * 0.906 + 1.2 * 0.423; /* full-size magnets on phones too, so the N and S fit 12 px letters */ return { cx: X(nar ? -5.75 : -6.4) + mx * a, cy: Y(nar ? 4.75 : 3.95) + 1.68 * a, a }; };
  /* the outside wire, from the right brush round the bulb and back to the left brush: down, right, up through the bulb, over, down the far side, back under the generator */
  const lay = (E, br, bl, G) => { const { X, Y } = E, yR = br[1] + 0.34 * G.a, yL = G.cy + 2.62 * G.a;
    return route([[br[0], br[1]], [br[0], yR], [X(BX), yR], [X(BX), Y(TY)], [X(BX2), Y(TY)], [X(BX2), yL], [bl[0], yL], [bl[0], bl[1]]]); };
  Potd.add({
    id: 'sph3u-13-generator-faster', course: 'SPH3U', ch: 13, diff: 2, title: 'A generator spun faster',
    q: 'The generator is spun twice as fast. What happens to the bulb?', lede: 'A coil turns between two magnet poles, and slip rings join it to a bulb.',
    picks: [{ a: 'B', label: 'Brighter' }, { a: 'S', label: 'Same' }, { a: 'D', label: 'Dimmer' }], right: 'B',
    ok: 'Right! It gets brighter.', no: 'Not quite. It gets brighter.',
    mis: 'Faster spinning induces a bigger voltage.', why: 'Spinning faster changes the field through the coil faster, so the induced voltage and current are bigger.',
    aria: 'A rectangular coil on an axle, turned by a hand crank, sits between a north and a south magnet block. Slip rings and brushes join it to a bulb, and a screen below traces the voltage.',
    view: { x: [-6.6, 6.6], y: [-4.4, 4.4], nar: { x: [-6.2, 6.2], y: [-5, 5] } }, T: 3.2, rate: 1, hold: 1, note: '', slow: '',
    still(c, E) { const { X, Y, k, nar } = E; K.lab(c, E);
      /* the voltage screen */
      const [l, r, b, t] = SC; K.box(c, X(l), Y(t), (r - l) * k, (t - b) * k, DARK, K.EDGE, 1.6); c.strokeStyle = 'rgba(140,170,220,.12)'; c.lineWidth = 1; c.beginPath(); for (let i = 1; i < 8; i++) { const x = X(l) + (r - l) * k * i / 8; c.moveTo(x, Y(t) + 2); c.lineTo(x, Y(b) - 2); } c.stroke();
      K.line(c, [[X(l) + 2, Y((t + b) / 2)], [X(r) - 2, Y((t + b) / 2)]], 'rgba(200,215,240,.35)', 1);
      K.txt(c, E, 'voltage', X(l) + 2, Y(t) - (nar ? 9 : 11), { s: 12, w: 600, c: MUTE }); },
    frame(c, E, S) {
      const { X, Y, k, nar } = E, u = since(this, S), t0 = u < 0 ? Infinity : S.now - u;
      const th = tau => W0 * (tau + extra(tau - t0)), m = tau => 1 + ramp(tau - t0), q = th(S.now), mm = m(S.now), Vp = V0 * mm, Pw = Vp * Vp / (2 * RB), sq = Math.sin(q);
      /* the generator, with the wire to the bulb drawn at its own depth (behind the rings, brushes and crank); the charges swing by an amount in step with sin θ */
      const G = gen(E), sw = 0.3 * sq, r = dotR(E), br = k * 0.5;
      let bulbAt = null;
      PotdArt.generator(c, G.cx, G.cy, G.a, { phi: q, I: 1, run: sw, crank: true, lead: (cc, side, pt, other) => { if (side !== 'L') return; const P = lay(E, other, pt, G), sb = (P.L[2] + P.L[3]) / 2;
        wires(c, E, P, [[sb - br, sb + br]]); flow(c, E, P, [[-9, r + 6], [sb - br, sb + br], [P.tot - r - 6, P.tot + 9]], sw * G.a); bulbAt = P.at(sb); } });
      if (bulbAt) bulb(c, E, bulbAt[0], bulbAt[1], br, 0.9 * Pw / 12);
      /* the voltage trace: the last 2 s, newest at the right */
      const [l, rr, b, t] = SC, x0 = X(l) + 3, x1 = X(rr) - 3, ym = Y((t + b) / 2), amp = (t - b) * k * 0.2, N = 160, pts = [];
      for (let i = 0; i <= N; i++) { const tau = S.now - 2 * (1 - i / N); pts.push([x0 + (x1 - x0) * i / N, ym - amp * m(tau) * Math.cos(th(tau))]); } K.line(c, pts, YE, nar ? 1.8 : 2.2);
      /* readings */
      const up = u >= UA && u < UB, st = u < UA ? '1 turn each second' : up ? 'speeding up' : '2 turns each second';
      K.txt(c, E, st, E.W - 12, 10, { a: 'right', b: 'top', c: u >= UA ? YE : '#e9eef6' });
      K.txt(c, E, 'peak voltage: ' + Vp.toFixed(0) + ' V', E.W - 12, nar ? 28 : 32, { a: 'right', b: 'top' });
      K.txt(c, E, 'bulb power: ' + Pw.toFixed(0) + ' W', E.W - 12, nar ? 46 : 54, { a: 'right', b: 'top' });
      cap(c, E);
    },
  });
}
