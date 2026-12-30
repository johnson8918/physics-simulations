/* sph4u-05-airbag (puzzle of the day) */
/* SPH4U Ch 5: two 70 kg crash sleds hit a wall at 5.0 m/s. One stops on a hard panel, the other on an airbag.
   Numbers: m = 70 kg, v = 5.0 m/s, so each sled loses Δp = mv = 350 N·s. Each stop is a half-sine force pulse F = Fmax sin(πs/τ),
   whose area is 2·Fmax·τ/π = 350 N·s. Hard panel: τ = 0.04 s, Fmax = 13.7 kN, stopping distance vτ/2 = 0.10 m.
   Airbag: τ = 0.20 s, Fmax = 2.75 kN, stopping distance 0.50 m. Both sleds first roll 0.50 m in 0.10 s before they touch.
   Position while stopping: x = 0.50 + vs − (v/2)(s − (τ/π) sin(πs/τ)), so v falls smoothly from 5.0 m/s to 0 at s = τ. */
{
  const M = 70, V = 5, TA = 0.1, TS = [0.04, 0.2], XC = 0.5, XW = 1.1, TE = 0.25, FM = 15, COL = ['#ffd60a', '#22b8f0'];
  const fmax = i => M * V * Math.PI / (2 * TS[i]) / 1000;
  const F = (i, s) => s <= 0 || s >= TS[i] ? 0 : fmax(i) * Math.sin(Math.PI * s / TS[i]);
  const x = (i, t) => { const s = t - TA, u = TS[i]; if (s <= 0) return V * t; if (s >= u) return XC + V * u / 2; return XC + V * s - V / 2 * (s - u / Math.PI * Math.sin(Math.PI * s / u)); };
  /* the graph kit: a calm panel, axes with arrow tips, italic symbols */
  const AX = '#cfd8e6', TK = '#aab6c8', FN = (E, w, s) => `${w} ${s || (E.nar ? 13 : 15)}px "Hanken Grotesk",system-ui`;
  function axl(c, E, s, u, x0, y0) { c.font = FN(E, 'italic 700'); const w1 = c.measureText(s).width; E.K.txt(c, E, s, x0, y0, { w: 'italic 700' }); E.K.txt(c, E, ' (' + u + ')', x0 + w1 + 2, y0, { w: 600 }); }
  function panel(c, l, t, r, b) { c.beginPath(); c.roundRect(l, t, r - l, b - t, 10); c.fillStyle = 'rgba(140,170,220,.06)'; c.fill(); c.strokeStyle = 'rgba(140,170,220,.24)'; c.lineWidth = 1.2; c.stroke(); }
  /* the art (PotdArt): a crash sled is the demos' lab cart carrying a 70 kg mass block; a concrete crash wall with a hazard stripe like the airbag demo's;
     a steel crash plate on struts; a white nylon airbag with seams and a vent, as in the airbag demo */
  const A = window.PotdArt;
  function sled(c, xr, floor, bw, LH, col, nar) {
    const w = bw - 6, h = Math.round(w * 0.28), cx = xr - 5 - w / 2, d = A.cart(c, cx, floor, w, { h, col: col === COL[0] ? '#e6a23c' : '#4f7fe0' });
    const bh = Math.max(14, d.deck - (floor - LH) - 4); A.block(c, cx, d.deck, w * 0.8, bh, { col, label: '70 kg', ls: nar ? 12 : 13, lw: 1.5 });
  }
  function wallArt(c, x, t, w, h) {
    c.fillStyle = '#b9bfc8'; c.fillRect(x, t, w, h); c.strokeStyle = '#8f98a6'; c.lineWidth = 1; c.beginPath();
    for (let j = 0, y = t + 11; y < t + h; j++, y += 11) { c.moveTo(x, y); c.lineTo(x + w, y); const q = x + (j % 2 ? w * 0.3 : w * 0.72); c.moveTo(q, y); c.lineTo(q, Math.min(t + h, y + 11)); } c.stroke();
    c.save(); c.beginPath(); c.rect(x, t, 5, h); c.clip(); c.fillStyle = '#ffd23a'; c.fillRect(x, t, 5, h); c.fillStyle = '#27303d'; for (let y = t - 8; y < t + h; y += 12) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + 5, y + 5); c.lineTo(x + 5, y + 11); c.lineTo(x, y + 6); c.closePath(); c.fill(); } c.restore();
    c.strokeStyle = A.INK; c.lineWidth = 1.4; c.strokeRect(x, t, w, h); c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(x + 6, t + 1, 1.4, h - 2);
  }
  function hardPanel(c, face, top, h, wall, nar) {
    const pw = nar ? 8 : 10;
    for (const f of [0.26, 0.74]) { const y = top + h * f; A.rbox(c, face + pw - 1, y - 3, wall - face - pw + 1, 6, 1.5, '#8b9ab3', A.INK, 1.1); c.fillStyle = '#d6dfec'; c.fillRect(face + pw, y - 2, wall - face - pw, 1.3); }
    A.rbox(c, face, top - 3, pw, h + 6, 2, '#9fb0c8', A.INK, 1.4); c.fillStyle = '#6d7f9b'; c.fillRect(face + pw * 0.6, top - 2, pw * 0.4 - 1, h + 4); c.fillStyle = '#e3eaf3'; c.fillRect(face + 1.5, top - 1.5, 1.6, h + 3);
    for (const f of [0.1, 0.9]) A.disc(c, face + pw * 0.4, top + h * f, 1.6, '#3a475d');
  }
  function airbag(c, face, top, h, wall) {
    const b = Math.min(10, (wall - face) * 0.3), P = [[wall, top - 1], [face + b, top - 1], [face - b * 0.6, top + h / 2, face + b, top + h + 1], [wall, top + h + 1]];
    A.poly(c, P, '#f5f8fc', A.INK, 1.5); c.save(); A.path(c, P, true); c.clip(); c.fillStyle = '#dbe4ef'; c.fillRect(face - b, top + h * 0.66, wall - face + b, h); c.restore();
    c.strokeStyle = '#bccadb'; c.lineWidth = 1.1; c.beginPath(); for (const f of [0.35, 0.68]) { const q = face + b + (wall - face - b) * f; c.moveTo(q, top + 4); c.quadraticCurveTo(q - 4, top + h / 2, q, top + h - 4); } c.stroke();
    if (wall - face > 22) A.disc(c, wall - Math.min(9, (wall - face) * 0.25), top + h * 0.3, 2.4, '#c9d5e4', '#8fa0b6', 1);
    A.poly(c, P, null, A.INK, 1.5);
  }
  Potd.add({
    id: 'sph4u-05-airbag', course: 'SPH4U', ch: 5, diff: 3, title: 'The airbag and momentum',
    q: 'Which sled loses more momentum?', lede: 'Two 70 kg crash sleds hit a wall at 5.0 m/s. One stops on a hard panel, the other on an airbag.',
    picks: [{ a: 'H', label: 'Hard panel', dot: COL[0] }, { a: 'A', label: 'Airbag', dot: COL[1] }, { a: 'S', label: 'The same' }], right: 'S',
    ok: 'Right! They lose the same momentum.', no: 'Not quite. They lose the same momentum.',
    mis: 'An airbag doesn’t reduce the momentum lost.', why: 'Both lose 350 N·s. The airbag stretches the stop over more time, so the force is much smaller.',
    aria: 'Two lanes in a lab. In the top lane a yellow 70 kg sled rolls toward a hard panel on a wall; in the bottom lane a cyan 70 kg sled rolls toward an airbag on the same wall. Below is an empty graph of force against time.',
    view: { x: [0, 1], y: [0, 1] }, T: TA + TE, rate: 0.09, hold: 1.5, note: '',
    setup(E) {
      const { W, H, nar } = E, bw = nar ? 50 : 60, LH = nar ? 36 : 42, l = 12, ww = nar ? 14 : 18, wr = W - 12, l0 = nar ? 46 : 52;
      E.L = { bw, LH, l, ww, wall: wr - ww, lanes: [l0, l0 + LH + (nar ? 26 : 32)] }; E.L.px = m => l + bw + m * (E.L.wall - l - bw) / XW;
      const pt = E.L.lanes[1] + LH + (nar ? 10 : 14), g = { pt, pb: H - 8, l: nar ? 40 : 48, r: W - (nar ? 56 : 64), t: pt + (nar ? 26 : 30), b: H - (nar ? 26 : 30) };
      g.x = s => g.l + s / 0.265 * (g.r - g.l); g.y = f => g.b - f / FM * (g.b - g.t); E.g = g;
    },
    still(c, E) {
      const K = E.K, { W, nar } = E, L = E.L, g = E.g; K.lab(c, E);
      /* the two lanes and the wall */
      for (const y of L.lanes) { K.box(c, 8, y, L.wall - 8, L.LH, '#1d2a40', null); K.line(c, [[8, y + L.LH], [L.wall, y + L.LH]], '#8fa2c2', 1.4); }
      wallArt(c, L.wall, L.lanes[0] - 8, L.ww, L.lanes[1] + L.LH + 6 - L.lanes[0] + 8);
      K.txt(c, E, 'Hard panel', L.wall - 6, L.lanes[0] - (nar ? 12 : 14), { a: 'right', c: COL[0] });
      K.txt(c, E, 'Airbag', L.wall - 6, L.lanes[1] - (nar ? 12 : 14), { a: 'right', c: COL[1] });
      /* the force-time graph */
      panel(c, 8, g.pt, W - 8, g.pb);
      for (const s of [0.1, 0.2]) { const q = g.x(s); K.line(c, [[q, g.b - 3], [q, g.b + 3]], AX, 1.2); K.txt(c, E, s.toFixed(1), q, g.b + 13, { a: 'center', s: 12, w: 600, c: TK }); }
      for (const f of [5, 10, 15]) { const q = g.y(f); K.line(c, [[g.l - 3, q], [g.l + 3, q]], AX, 1.2); K.txt(c, E, String(f), g.l - 7, q, { a: 'right', s: 12, w: 600, c: TK }); }
      K.line(c, [[g.l, g.b], [g.l, g.t - 5]], AX, 1.6); K.poly(c, [[g.l, g.t - 13], [g.l - 4.5, g.t - 4], [g.l + 4.5, g.t - 4]], AX);
      K.line(c, [[g.l, g.b], [g.r + 5, g.b]], AX, 1.6); K.poly(c, [[g.r + 13, g.b], [g.r + 4, g.b - 4.5], [g.r + 4, g.b + 4.5]], AX);
      axl(c, E, 'F', 'kN', g.l + 11, g.t - 9); axl(c, E, 't', 's', g.r + 18, g.b);
    },
    frame(c, E, S) {
      const K = E.K, L = E.L, g = E.g, { nar } = E, t = S.st === 'ask' ? 0 : S.t, s = t - TA;
      for (let i = 0; i < 2; i++) {
        const top = L.lanes[i] + 4, h = L.LH - 6, xf = x(i, t), face = L.px(Math.max(XC, xf));
        if (i === 0) hardPanel(c, face, top, h, L.wall, nar); else airbag(c, face, top, h, L.wall);
        sled(c, L.px(xf), L.lanes[i] + L.LH, L.bw, L.LH, COL[i], nar);
      }
      /* the force on each sled as it stops, drawn as it happens; both areas come to 350 N·s */
      if (S.st !== 'ask' && s > 0) for (let i = 0; i < 2; i++) {
        const sm = Math.min(s, TE, TS[i]), pts = []; for (let q = 0; q <= sm + 1e-9; q += 0.0015) pts.push([g.x(q), g.y(F(i, q))]); pts.push([g.x(sm), g.y(F(i, sm))]);
        K.poly(c, [[g.x(0), g.b], ...pts, [g.x(sm), g.b]], i ? 'rgba(34,184,240,.26)' : 'rgba(255,214,10,.24)'); K.line(c, pts, COL[i], 2.4);
      }
      if (S.after >= 0) { c.globalAlpha = K.clamp(S.after * 2, 0, 1);
        K.txt(c, E, 'Δp = 350 N·s', g.x(TS[0]) + 8, g.y(11), { c: COL[0] });
        K.txt(c, E, 'Δp = 350 N·s', g.x(TS[1] / 2), g.y(fmax(1)) - (nar ? 12 : 14), { a: 'center', c: COL[1] }); c.globalAlpha = 1; }
    },
    hit(x0, y0, E) { const L = E.L; for (let i = 0; i < 2; i++) { const xr = L.px(0); if (x0 > xr - L.bw - 8 && x0 < xr + 8 && y0 > L.lanes[i] - 6 && y0 < L.lanes[i] + L.LH + 6) return i ? 'A' : 'H'; } return null; },
  });
}
