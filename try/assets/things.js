/* Drawn objects shared by the simulations: flat colours with a light outline, no shading. It needs no other file.
   Things.rope(x, f, a, b)                 a rope from px a to px b; f(px) is its height on the picture. Red tape marks one point every 44 px.
   Things.wall / Things.pole               what the end of the rope is tied to, or slides on.
   Things.sonometer(x, a, b, y, base, pad) a string y high over two bridges a and b, on a wooden box whose top is at base.
   Things.jet(x, nx, y, s)                 a jet seen from the side with its nose at (nx, y); s = 1 is 64 px long.
   Things.jetTop(x, nx, y, a, s)           the same jet seen from above, flying toward the angle a (radians, 0 is to the right).
   Things.earth / Things.satellite         flat globe; satellite drawn far larger than to scale.
   Things.meter(x, cx, cy, w, name, text)  a digital meter; Things.supply(...) a voltage supply with a dial, k from 0 to 1.
   Things.mic(x, L)                        a microphone that points up, L long, round the middle of its handle: made for the draw of People.hold.
   Things.headphones(x, px, py, r)         headphones on a head of radius r at (px, py) that faces us (o.worn of People.stand).
   Things.recorder(x, px, by, w, v)        a sound recorder w wide on the ground at by, with a level meter: v from 0 to 1. Its socket is at (px - w / 2, by - 0.3 w).
   Things.cable(x, points, w)              a cable: [x, y] or [control x, control y, x, y] for each point.
   Things.sprayer(x, px, py, s)            an atomizer whose nozzle points left at (px, py). */
const Things = (() => {
  const TAU = Math.PI * 2, EDGE = '#f1f5fb', DARK = '#0b1220', STEEL = '#aebacb', IRON = '#5d6b82', FONT = '"Hanken Grotesk",system-ui,sans-serif';
  const path = (x, q, close) => { x.beginPath(); q.forEach((p, i) => i ? p.length === 4 ? x.quadraticCurveTo(...p) : x.lineTo(...p) : x.moveTo(...p)); if (close) x.closePath(); };
  const line = (x, q, c, w, cap = 'round') => { path(x, q); x.strokeStyle = c; x.lineWidth = w; x.lineCap = cap; x.lineJoin = 'round'; x.stroke(); };
  const poly = (x, q, fill, edge = EDGE, w = 1.5) => { path(x, q, true); x.fillStyle = fill; x.fill(); if (edge) { x.strokeStyle = edge; x.lineWidth = w; x.lineJoin = 'round'; x.stroke(); } };
  const disc = (x, a, b, r, fill, edge, w = 1.5) => { x.beginPath(); x.arc(a, b, r, 0, TAU); if (fill) { x.fillStyle = fill; x.fill(); } if (edge) { x.strokeStyle = edge; x.lineWidth = w; x.stroke(); } };
  const box = (x, a, b, w, h, r, fill, edge = EDGE, lw = 1.5) => { r = Math.max(0, Math.min(r, w / 2, h / 2)); x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); if (fill) { x.fillStyle = fill; x.fill(); } if (edge) { x.strokeStyle = edge; x.lineWidth = lw; x.stroke(); } };
  const text = (x, t, a, b, s, c, al = 'center', w = 700) => { x.font = w + ' ' + s + 'px ' + FONT; x.textAlign = al; x.textBaseline = 'middle'; x.fillStyle = c; x.fillText(t, a, b); };

  function rope(x, f, a, b) {
    const q = []; for (let p = a; p < b; p += 2) q.push([p, f(p)]); q.push([b, f(b)]);
    line(x, q, DARK, 9, 'butt'); line(x, q, '#e9d8b4', 6, 'butt');
    const n = p => { const g = (f(p + 1) - f(p - 1)) / 2, l = Math.hypot(1, g); return [1 / l, g / l]; };
    x.strokeStyle = '#a98a55'; x.lineWidth = 1.3; x.lineCap = 'butt'; x.beginPath();
    for (let p = a + 4; p < b - 3; p += 7) { const [c, s] = n(p), y = f(p); x.moveTo(p - 2.6 * c + 2.6 * s, y - 2.6 * s - 2.6 * c); x.lineTo(p + 2.6 * c - 2.6 * s, y + 2.6 * s + 2.6 * c); } x.stroke();
    for (let p = Math.ceil((a + 12) / 44) * 44; p < b - 12; p += 44) { const [c, s] = n(p), y = f(p); line(x, [[p - 3.4 * c, y - 3.4 * s], [p + 3.4 * c, y + 3.4 * s]], '#c4313f', 7.4, 'butt'); }
  }
  /* a wall at px w, from t to b, with an eye bolt at height y */
  function wall(x, w, t, b, W, y, bolt) {
    x.fillStyle = '#46536b'; x.fillRect(w, t, W - w, b - t); x.strokeStyle = '#334057'; x.lineWidth = 1.5;
    for (let j = 0, q = t; q < b; j++, q += 18) { x.beginPath(); x.moveTo(w, q); x.lineTo(W, q); const u = w + (j % 2 ? 12 : 26); if (u < W) { x.moveTo(u, q); x.lineTo(u, Math.min(b, q + 18)); } x.stroke(); }
    line(x, [[w, t], [w, b]], EDGE, 1.6, 'butt');
    if (bolt) { box(x, w - 4, y - 11, 6, 22, 1.5, STEEL, EDGE, 1.1); disc(x, w - 9, y, 5, null, DARK, 4.6); disc(x, w - 9, y, 5, null, STEEL, 2.6); }
  }
  /* a smooth pole held by two brackets; the ring on it carries the end of the rope at height y */
  function pole(x, px, t, b, w, y) {
    for (const q of [t + 9, b - 9]) line(x, [[px, q], [w, q]], IRON, 5, 'butt');
    line(x, [[px, t], [px, b]], DARK, 8); line(x, [[px, t], [px, b]], '#dfe6f0', 5);
    x.beginPath(); x.ellipse(px, y, 9, 5, 0, 0, TAU); x.strokeStyle = DARK; x.lineWidth = 5.5; x.stroke(); x.strokeStyle = '#ffd23f'; x.lineWidth = 3.2; x.stroke();
  }
  function sonometer(x, a, b, y, base, pad) {
    const l = a - pad, r = b + pad;
    for (const q of [l + 14, r - 14]) box(x, q - 6, base + 19, 12, 6, 2, '#2c3950', STEEL, 1);
    box(x, l, base, r - l, 20, 3, '#75512d', '#c39a63', 1.4); x.fillStyle = '#94693a'; x.fillRect(l + 1.5, base + 1, r - l - 3, 4);
    const m = (l + r) / 2; for (const q of [-1, 0, 1]) { x.beginPath(); x.ellipse(m + q * 22, base + 12.5, 7, 3, 0, 0, TAU); x.fillStyle = '#3a2614'; x.fill(); }
    /* the string goes on past the bridges to a pin and a tuning peg */
    line(x, [[a, y], [l + 9, base - 6]], '#cfd8e6', 1.8); line(x, [[b, y], [r - 9, base - 8]], '#cfd8e6', 1.8);
    box(x, l + 5, base - 9, 8, 9, 1.5, STEEL, EDGE, 1); disc(x, r - 9, base - 8, 6, IRON, EDGE, 1.2); line(x, [[r - 13, base - 12], [r - 5, base - 4]], EDGE, 2.2);
    for (const [q, s] of [[a, 1], [b, -1]]) poly(x, [[q, y - 2], [q + s * 2.5, y + 2], [q + s * 7, base], [q - s * 13, base], [q - s * 5, y + 4]].map(p => p), '#d9b36c', EDGE, 1.3);
  }
  function jet(x, nx, y, s) {
    x.save(); x.translate(nx, y); x.scale(s, s); const w = 1.4;
    poly(x, [[-44, -3], [-58, -19], [-64, -19], [-60, -2]], '#4f7fe0', EDGE, w);
    poly(x, [[0, 1], [-6, -3, -15, -5], [-24, -7.4], [-60, -5], [-63, -1], [-62, 4], [-30, 6], [-8, 5, 0, 1]], '#dfe6f0', EDGE, w);
    poly(x, [[-13, -5.2], [-18, -10, -26, -9.6], [-31, -6.6], [-24, -5]], '#22384f', EDGE, 1.1);
    poly(x, [[-24, 1], [-44, 11], [-51, 11], [-42, 1]], '#8fa1bb', EDGE, w); poly(x, [[-52, 0], [-61, 5], [-65, 5], [-61, 0]], '#8fa1bb', EDGE, 1.1);
    line(x, [[-60, -1.4], [-12, -1.4]], '#4f7fe0', 1.8, 'butt'); box(x, -66, -3.4, 4.4, 6.4, 1, IRON, EDGE, 1);
    x.restore();
  }
  function jetTop(x, nx, y, a, s) {
    x.save(); x.translate(nx, y); x.rotate(a); x.scale(s, s); const w = 1.4, two = q => q.concat(q.slice().reverse().map(p => [p[0], -p[1]]));
    box(x, -67, -4.2, 6, 8.4, 1, IRON, EDGE, 1); poly(x, two([[-49, 3], [-60, 14], [-66, 14], [-63, 3]]), '#4f7fe0', EDGE, w);
    poly(x, two([[-20, 3], [-26, 6], [-46, 26], [-53, 26], [-49, 4]]), '#8fa1bb', EDGE, w);
    poly(x, [[0, 0], [-8, -4.6, -20, -5.6], [-46, -6.4], [-63, -4.6], [-63, 4.6], [-46, 6.4], [-20, 5.6], [-8, 4.6, 0, 0]], '#dfe6f0', EDGE, w);
    line(x, [[-61, 0], [-31, 0]], '#4f7fe0', 2.2, 'butt'); x.beginPath(); x.ellipse(-20, 0, 8, 2.9, 0, 0, TAU); x.fillStyle = '#22384f'; x.fill(); x.strokeStyle = EDGE; x.lineWidth = 1.1; x.stroke();
    x.restore();
  }
  const LAND = [ /* the Americas, on a globe of radius 1 */
    [[-0.62, -0.62], [-0.36, -0.78], [-0.02, -0.82], [0.24, -0.66], [0.2, -0.5], [0.34, -0.44], [0.14, -0.3], [0.02, -0.14], [0.0, 0.0], [-0.1, -0.08], [-0.26, -0.06], [-0.2, 0.08], [-0.06, 0.12], [0.02, 0.2], [-0.1, 0.18], [-0.3, 0.02], [-0.42, -0.16], [-0.5, -0.4], [-0.72, -0.48]],
    [[0.02, 0.2], [0.22, 0.18], [0.36, 0.3], [0.52, 0.4], [0.44, 0.58], [0.3, 0.7], [0.2, 0.92], [0.12, 0.9], [0.1, 0.62], [-0.02, 0.42]],
    [[0.26, -0.9], [0.5, -0.82], [0.44, -0.66], [0.3, -0.72]], [[0.8, -0.4], [1.1, -0.5], [1.1, 0.4], [0.94, 0.16], [0.78, -0.04]] ];
  function earth(x, cx, cy, r) {
    disc(x, cx, cy, r, '#2f6fd6'); x.save(); x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.clip();
    for (const l of LAND) poly(x, l.map(p => [cx + p[0] * r, cy + p[1] * r]), '#3fae6a', r > 40 ? '#9be0b4' : null, 1);
    x.beginPath(); x.ellipse(cx, cy - r * 1.02, r * 0.42, r * 0.13, 0, 0, TAU); x.ellipse(cx, cy + r * 1.03, r * 0.5, r * 0.13, 0, 0, TAU); x.fillStyle = '#eef4fb'; x.fill(); x.restore(); disc(x, cx, cy, r, null, '#cfe1ff', 2);
  }
  function satellite(x, cx, cy, ang, s) {
    x.save(); x.translate(cx, cy); x.rotate(ang); x.scale(s, s); line(x, [[-17, 0], [17, 0]], STEEL, 2);
    for (const d of [-1, 1]) { box(x, d > 0 ? 8 : -21, -5, 13, 10, 1, '#2d5fc4', EDGE, 1.2); x.strokeStyle = '#a9c4f5'; x.lineWidth = 0.8; x.beginPath(); for (const q of [12.3, 16.7]) { x.moveTo(d * q, -4.4); x.lineTo(d * q, 4.4); } x.moveTo(d * 8.6, 0); x.lineTo(d * 20.4, 0); x.stroke(); }
    box(x, -5.5, -6.5, 11, 13, 1.5, '#ffd23f', EDGE, 1.3); line(x, [[0, -6.5], [0, -9.5]], EDGE, 1.3); x.beginPath(); x.arc(0, -13, 4.6, 0.12 * Math.PI, 0.88 * Math.PI); x.closePath(); x.fillStyle = '#dfe6f0'; x.fill(); x.restore();
  }
  function meter(x, cx, cy, w, name, t, col = '#10203a') {
    const h = w * 0.56; box(x, cx - w / 2, cy - h / 2, w, h, 7, '#f0a91b', EDGE, 1.4); box(x, cx - w / 2 + 4, cy - h / 2 + 4, w - 8, h - 8, 4, '#26324a', null);
    box(x, cx - w / 2 + 8, cy - h / 2 + 8, w - 16, h - 16, 3, '#dcebd2', null); text(x, name, cx - w / 2 + 13, cy - h / 2 + 16.5, 10.5, '#3b4a37', 'left', 600); text(x, t, cx + w / 2 - 12, cy + h / 2 - 17, Math.min(18, w * 0.17), col, 'right', 800);
  }
  function supply(x, cx, cy, w, name, t, k) {
    const h = Math.min(76, w * 0.56); box(x, cx - w / 2, cy - h / 2, w, h, 5, '#3b4a66', EDGE, 1.4); const r = h * 0.27, dx = cx + w / 2 - r - 9, g = Math.PI * (0.75 + 1.5 * k);
    text(x, name, cx - w / 2 + 9, cy - h * 0.2, 10.5, '#dbe4f2', 'left', 600); text(x, t, cx - w / 2 + 9, cy + h * 0.17, Math.min(16, w * 0.15), '#ffd60a', 'left', 800);
    disc(x, dx, cy, r, '#1a2436', STEEL, 1.4); line(x, [[dx, cy], [dx + r * 0.8 * Math.cos(g), cy + r * 0.8 * Math.sin(g)]], EDGE, 2.4);
  }
  function sprayer(x, px, py, s) {
    x.save(); x.translate(px, py); x.scale(s, s); box(x, 16, 2, 20, 21, 5, '#c98a2b', EDGE, 1.3); x.fillStyle = 'rgba(255,255,255,.35)'; x.fillRect(20, 7, 3, 11); box(x, 21, -2, 10, 5, 1, STEEL, EDGE, 1);
    poly(x, [[0, -1.6], [10, -4.6], [40, -4.6], [40, 1], [10, 1]], STEEL, EDGE, 1.1); x.beginPath(); x.ellipse(50, -2, 11, 9, 0, 0, TAU); x.fillStyle = '#b8434f'; x.fill(); x.strokeStyle = EDGE; x.lineWidth = 1.3; x.stroke(); x.restore();
  }
  /* a spaceship seen from the side, len long and ht tall, nose to the right */
  function ship(x, cx, cy, len, ht, flame, t) {
    x.save(); x.translate(cx, cy); const a = len / 200, b = ht / 50, M = q => q.map(p => p.map((v, i) => v * (i % 2 ? b : a))), lw = 1.4;
    if (flame) { const f = 34 + 10 * Math.sin(t / 60) + 6 * Math.sin(t / 23); poly(x, M([[-98, -12], [-104 - f, 0, -98, 12]]), '#ff8a2b', null); poly(x, M([[-98, -6], [-100 - f * 0.55, 0, -98, 6]]), '#ffe08a', null); }
    poly(x, M([[-78, -20], [-100, -44], [-88, -44], [-52, -20]]), '#c4434f', EDGE, lw); poly(x, M([[-78, 20], [-100, 44], [-88, 44], [-52, 20]]), '#c4434f', EDGE, lw);
    poly(x, M([[-100, -12], [-90, -14], [-90, 14], [-100, 12]]), IRON, EDGE, 1.1);
    poly(x, M([[-93, -20], [50, -20], [98, -15, 104, 0], [98, 15, 50, 20], [-93, 20], [-97, 0, -93, -20]]), '#dfe6f0', EDGE, lw);
    x.fillStyle = '#4f7fe0'; x.fillRect(-94 * a, 6 * b, 150 * a, 4 * b); poly(x, M([[62, -14], [88, -12, 93, -3], [66, -2], [58, -6, 62, -14]]), '#1d5f86', DARK, 1);
    for (let i = 0; i < 4; i++) { x.beginPath(); x.ellipse((-56 + i * 27) * a, -6 * b, Math.max(1.4, 6.5 * a), 6.5 * b, 0, 0, TAU); x.fillStyle = '#1d5f86'; x.fill(); x.strokeStyle = DARK; x.lineWidth = 1; x.stroke(); }
    x.restore();
  }
  /* head and shoulders of a person of the given age: the hair turns grey, then lines appear */
  function portrait(x, cx, cy, r, age, top) {
    const mix = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join(''), grey = Math.min(1, Math.max(0, (age - 38) / 32));
    poly(x, [[cx - r * 1.32, cy + r * 2.25], [cx - r * 1.34, cy + r * 1.4, cx - r * 0.44, cy + r * 1.22], [cx + r * 0.44, cy + r * 1.22], [cx + r * 1.34, cy + r * 1.4, cx + r * 1.32, cy + r * 2.25]], top, EDGE, 1.4);
    box(x, cx - r * 0.32, cy + r * 0.7, r * 0.64, r * 0.72, r * 0.2, '#e8b98f', EDGE, 1.2); People.head(x, cx, cy, r, 0, { hair: mix('#4a2f1b', '#d5dbe4', grey) });
    const c = 'rgba(120,72,40,' + Math.min(0.85, Math.max(0, (age - 40) / 25)) + ')'; if (age > 40) { for (const s of [-1, 1]) { line(x, [[cx + s * r * 0.66, cy + r * 0.0], [cx + s * r * 0.82, cy - r * 0.08]], c, 1.1); line(x, [[cx + s * r * 0.66, cy + r * 0.12], [cx + s * r * 0.82, cy + r * 0.16]], c, 1.1); line(x, [[cx + s * r * 0.34, cy + r * 0.36], [cx + s * r * 0.5, cy + r * 0.62]], c, 1.1); } line(x, [[cx - r * 0.3, cy - r * 0.22], [cx + r * 0.3, cy - r * 0.22]], c, 1.1); }
  }
  function mic(x, L) {
    const w = L * 0.2, r = L * 0.27, t = -L * 0.5, e = Math.max(1, L * 0.07);
    path(x, [[-w * 0.62, t], [w * 0.62, t], [w * 0.42, L * 0.62], [-w * 0.42, L * 0.62]], true); x.lineJoin = 'round'; x.strokeStyle = EDGE; x.lineWidth = e * 2; x.stroke(); disc(x, 0, t - r * 0.55, r + e, EDGE); path(x, [[-w * 0.62, t], [w * 0.62, t], [w * 0.42, L * 0.62], [-w * 0.42, L * 0.62]], true); x.fillStyle = '#2b3650'; x.fill();
    disc(x, 0, t - r * 0.55, r, '#8896ad'); line(x, [[-r * 0.98, t - r * 0.4], [r * 0.98, t - r * 0.4]], '#2b3650', Math.max(1, r * 0.3), 'butt');
  }
  function headphones(x, px, py, r) {
    const e = Math.max(1, r * 0.13), band = (c, w) => { x.beginPath(); x.ellipse(px, py - r * 0.1, r * 1.16, r * 1.5, 0, Math.PI, TAU); x.strokeStyle = c; x.lineWidth = w; x.lineCap = 'butt'; x.stroke(); };
    band(EDGE, r * 0.3 + e * 2); band('#ff7a45', r * 0.3); for (const s of [-1, 1]) box(x, px + s * r * 1.12 - r * 0.27, py - r * 0.36, r * 0.54, r * 0.92, r * 0.24, '#ff7a45', EDGE, e);
  }
  function recorder(x, px, by, w, v) {
    const h = w * 0.62, a = px - w / 2, b = by - h, m = 6, g = w * 0.09, u = (w - 2 * g) / m, th = h * 0.5; line(x, [[px - w * 0.26, b], [px - w * 0.22, b - h * 0.24], [px + w * 0.22, b - h * 0.24], [px + w * 0.26, b]], EDGE, Math.max(1.6, w * 0.07));
    box(x, a, b, w, h, w * 0.09, '#33415f', EDGE, 1.5); box(x, a + g * 0.6, b + h * 0.13, w - g * 1.2, th + h * 0.12, 1.5, '#0b1220', null);
    for (let i = 0; i < m; i++) { const lit = v * m > i + 0.15; x.fillStyle = lit ? i < 3 ? '#3ddc84' : i < 5 ? '#ffd60a' : '#ff4d5e' : '#27324a'; const k = th * (0.42 + 0.58 * i / (m - 1)); x.fillRect(a + g + i * u + u * 0.13, b + h * 0.19 + th - k, u * 0.74, k); }
    disc(x, a + w * 0.16, by - h * 0.13, Math.max(1.2, w * 0.045), '#ff4d5e'); line(x, [[a + w * 0.34, by - h * 0.13], [a + w * 0.84, by - h * 0.13]], '#8fa0bd', Math.max(1, w * 0.035));
  }
  const cable = (x, q, w) => { line(x, q, EDGE, w + 1.6); line(x, q, '#1a2233', w); };
  return { EDGE, DARK, STEEL, IRON, mic, headphones, recorder, cable, path, line, poly, disc, box, text, rope, wall, pole, sonometer, jet, jetTop, earth, satellite, meter, supply, sprayer, ship, portrait };
})();
