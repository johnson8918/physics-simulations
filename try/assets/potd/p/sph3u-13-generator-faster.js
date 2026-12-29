/* sph3u-13-generator-faster (puzzle of the day) */
/* SPH3U Ch 13: a hand-cranked generator (a coil turning between two magnet poles, slip rings and brushes) lights a bulb, then is spun twice as fast. Numbers below. */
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

  /* the numbers: a coil of area A on an axle between two poles, field B across the picture. The coil's face is drawn W cos θ wide, so the flux through it is BA sin θ
     and the induced voltage is V = BAω cos θ (Faraday's law): the peak voltage is in step with the spin rate ω. At 1 turn a second the peak is 6.0 V; at 2 turns a second it is 12 V.
     The bulb (6.0 Ω) takes the average power P = V_peak² / (2R): 3.0 W, then 12 W, four times as much. The spin rate eases from 1 to 2 turns a second over 0.8 s (a smoothstep, integrated exactly for the angle).
     The charges on the leads swing by ∫I dt, which is in step with sin θ, so they swing the same distance but twice as often (a bigger current). */
  const W0 = K.TAU, V0 = 6.0, RB = 6.0, UA = 0.5, UB = 1.3;
  const ramp = u => ease((u - UA) / (UB - UA)), extra = u => { const D = UB - UA, x = K.clamp((u - UA) / D, 0, 1); return D * (x * x * x - x * x * x * x / 2) + Math.max(0, u - UB); };
  const AX = -2.2, CW = 1.15, CB0 = 1.1, CB1 = 2.9, PL = [-5.4, -4.0], PR = [-0.4, 1.0], PB = 0.7, PT = 3.3, R1 = 0.0, R2 = -0.6, HUB = 3.55, BX = 4.9, TX = 2.7, TY = 1.9, SC = [-5.4, 5.6, -3.9, -1.5];
  const lay = E => { const { X, Y } = E, b = X(AX + 0.8); return route([[b, Y(R1)], [X(TX), Y(R1)], [X(TX), Y(TY)], [X(BX), Y(TY)], [X(BX), Y(R2)], [b, Y(R2)]]); };
  Potd.add({
    id: 'sph3u-13-generator-faster', course: 'SPH3U', ch: 13, diff: 2, title: 'A generator spun faster',
    q: 'The generator is spun twice as fast. What happens to the bulb?', lede: 'A coil turns between two magnet poles, and slip rings join it to a bulb.',
    picks: [{ a: 'B', label: 'Brighter' }, { a: 'S', label: 'Same' }, { a: 'D', label: 'Dimmer' }], right: 'B',
    ok: 'Right! It gets brighter.', no: 'Not quite. It gets brighter.',
    mis: 'Faster spinning induces a bigger voltage.', why: 'Spinning faster changes the field through the coil faster, so the induced voltage and current are bigger.',
    aria: 'A rectangular coil on an axle turns between a north and a south magnet pole. Slip rings and brushes join it to a bulb, and a screen below traces the voltage.',
    view: { x: [-6.6, 6.6], y: [-4.4, 4.4], nar: { x: [-6.2, 6.2], y: [-5, 5] } }, T: 3.2, rate: 1, hold: 1, note: '', slow: '',
    still(c, E) { const { X, Y, k, nar } = E; K.lab(c, E);
      /* the poles and the field between them */
      /* the two pole blocks, shaded like the art library's magnet: a darker lower band, a light top strip, rounded corners and a white edge */
      { const AR = window.PotdArt; for (const [P, col] of [[PL, NRED], [PR, SBLUE]]) { const l = X(P[0]), t = Y(PT), w = (P[1] - P[0]) * k, h = (PT - PB) * k; AR.rbox(c, l, t, w, h, 3, col); c.save(); AR.rbox(c, l, t, w, h, 3); c.clip(); c.fillStyle = AR.shade(col, -0.25); c.fillRect(l, t + h * 0.78, w, h); c.fillStyle = AR.shade(col, 0.38); c.fillRect(l + 2, t + 2, w - 4, Math.max(2, h * 0.04)); c.fillStyle = 'rgba(255,255,255,.16)'; c.fillRect(l + w * 0.1, t + 4, Math.max(2, w * 0.08), h * 0.7); c.restore(); AR.rbox(c, l, t, w, h, 3, null, '#fff', 2); } }
      K.txt(c, E, 'N', X((PL[0] + PL[1]) / 2), Y((PB + PT) / 2) + 1, { a: 'center', w: 800, c: '#fff' }); K.txt(c, E, 'S', X((PR[0] + PR[1]) / 2), Y((PB + PT) / 2) + 1, { a: 'center', w: 800, c: '#fff' });
      c.save(); c.globalAlpha = 0.55; for (const y of [1.3, 2.0, 2.7]) { const a = X(PL[1]) + 4, b = X(PR[0]) - 4, h = nar ? 4 : 5; K.line(c, [[a, Y(y)], [b - h, Y(y)]], CY, 1.5, [5, 5]); K.poly(c, [[b, Y(y)], [b - 2 * h, Y(y) - h], [b - 2 * h, Y(y) + h]], CY); } c.restore();
      /* the voltage screen */
      const [l, r, b, t] = SC; K.box(c, X(l), Y(t), (r - l) * k, (t - b) * k, DARK, K.EDGE, 1.6); c.strokeStyle = 'rgba(140,170,220,.12)'; c.lineWidth = 1; c.beginPath(); for (let i = 1; i < 8; i++) { const x = X(l) + (r - l) * k * i / 8; c.moveTo(x, Y(t) + 2); c.lineTo(x, Y(b) - 2); } c.stroke();
      K.line(c, [[X(l) + 2, Y((t + b) / 2)], [X(r) - 2, Y((t + b) / 2)]], 'rgba(200,215,240,.35)', 1);
      K.txt(c, E, 'voltage', X(l) + 2, Y(t) - (nar ? 9 : 11), { s: 12, w: 600, c: MUTE }); },
    frame(c, E, S) {
      const { X, Y, k, nar } = E, P = lay(E), u = since(this, S), t0 = u < 0 ? Infinity : S.now - u;
      const th = tau => W0 * (tau + extra(tau - t0)), m = tau => 1 + ramp(tau - t0), q = th(S.now), mm = m(S.now), Vp = V0 * mm, Pw = Vp * Vp / (2 * RB), cq = Math.cos(q), sq = Math.sin(q);
      /* the coil: its face is CW cos θ wide; the side nearer the viewer is drawn brighter and in front of the axle */
      const xa = X(AX), w = CW * k * cq, yt = Y(CB1), yb = Y(CB0), near = sq * cq >= 0 ? xa - w : xa + w, far = sq * cq >= 0 ? xa + w : xa - w, cw = nar ? 3.2 : 4;
      const side = (x, col) => { K.line(c, [[x, yt], [x, yb]], '#0a101d', cw + 2.4); K.line(c, [[x, yt], [x, yb]], col, cw); };
      side(far, '#8a5a32');
      K.box(c, xa - k * 0.08, Y(HUB), k * 0.16, Y(R2 - 0.35) - Y(HUB), '#8fa2c2', '#0a101d', 1.2);
      for (const y of [yt, yb]) { K.line(c, [[xa - w, y], [xa + w, y]], '#0a101d', cw + 2.4); K.line(c, [[xa - w, y], [xa + w, y]], '#b8763f', cw); }
      side(near, '#e09a58');
      /* the crank on top */
      const hx = xa + 0.75 * k * sq, hy = Y(HUB) + 0.14 * k * cq, hub = () => K.disc(c, xa, Y(HUB), nar ? 3.5 : 4.5, '#8fa2c2', '#0a101d', 1.2), knob = () => K.box(c, hx - k * 0.08, hy - k * 0.36, k * 0.16, k * 0.36, YE, '#0a101d', 1.2);
      if (cq < 0) knob(); K.line(c, [[xa, Y(HUB)], [hx, hy]], '#0a101d', 6.4); K.line(c, [[xa, Y(HUB)], [hx, hy]], '#8fa2c2', 4); hub(); if (cq >= 0) knob();
      /* slip rings, brushes, leads, the bulb and the charges (they swing by an amount in step with sin θ) */
      for (const y of [R1, R2]) { c.beginPath(); c.ellipse(xa, Y(y), 0.42 * k, 0.13 * k, 0, 0, K.TAU); c.fillStyle = '#b8763f'; c.fill(); c.strokeStyle = '#0a101d'; c.lineWidth = 1.3; c.stroke(); K.box(c, X(AX + 0.4), Y(y) - 0.11 * k, 0.42 * k, 0.22 * k, '#4b5f80', K.EDGE, 1.2); }
      const ls = P.L, sb = (ls[3] + ls[4]) / 2, br = k * 0.5, r = dotR(E); wires(c, E, P, [[sb - br, sb + br]]);
      flow(c, E, P, [[-9, r + 2], [sb - br, sb + br], [P.tot - r - 2, P.tot + 9]], sq * k * 0.35);
      const [bx, by] = P.at(sb); bulb(c, E, bx, by, br, 0.9 * Pw / 12);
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
