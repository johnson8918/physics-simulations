/* sph3u-06-metal-wood-spoon (puzzle of the day) */
/* SPH3U Ch 6: a metal spoon and a wooden spoon have sat in a 21 °C room for hours, so both are at 21 °C (thermal equilibrium with the room).
   A fingertip at 33 °C touches each. Metal conducts heat away from the skin far faster (about 200 times wood's conductivity), so the skin on metal cools quickly (shown dropping to about 27 °C)
   while the skin on wood stays near 32 °C. That is why metal feels colder. The skin readings are an illustration, not a measurement. */
{
  const K = Potd.kit, ROOM = 21, SK = 33;
  const skin = (t, drop) => SK - drop * (1 - Math.exp(-Math.max(0, t - 1.5) * 1.6));
  /* a spoon lying on the bench, drawn like the coffee demo's teaspoon: a bowl with a hollow and a glint at the left, a neck, a handle with a rounded end,
     from x0 to x1 (pixels) at row y. wood: brown with grain lines; otherwise brushed steel with a bright streak */
  function spoon(c, x0, x1, y, wood, u) { const A = PotdArt, L = x1 - x0, EDGE = '#f1f5fb', col = wood ? '#b07a48' : '#c9d3e1', dk = wood ? '#8a5a2e' : '#9aa7ba', lt = wood ? '#d29a63' : '#f4f7fb';
    const bx = x0 + 0.16 * L, by = y - 0.3 * u, rx = 0.16 * L, ry = 0.3 * u;
    const handle = [[x0 + 0.28 * L, by - 0.05 * u], [x0 + 0.5 * L, y - 0.34 * u, x0 + 0.62 * L, y - 0.37 * u], [x1 - 0.05 * L, y - 0.42 * u], [x1 + 0.01 * L, y - 0.41 * u, x1 + 0.01 * L, y - 0.27 * u], [x1, y - 0.13 * u, x1 - 0.05 * L, y - 0.12 * u], [x0 + 0.62 * L, y - 0.15 * u], [x0 + 0.5 * L, y - 0.17 * u, x0 + 0.28 * L, by + 0.05 * u]];
    A.poly(c, handle, col); c.save(); A.path(c, handle, true); c.clip(); c.fillStyle = dk; c.fillRect(x0, y - 0.21 * u, L + 4, 0.2 * u);
    if (wood) { c.strokeStyle = '#7a4e26'; c.lineWidth = 1; c.beginPath(); for (const [q, d] of [[0.3, 0.33], [0.26, 0.27], [0.22, 0.38]]) { c.moveTo(x0 + q * L + 0.1 * L, y - d * u); c.quadraticCurveTo(x0 + 0.65 * L, y - (d - 0.02) * u, x1 - 0.08 * L, y - (d + 0.03) * u); } c.stroke(); }
    else { c.strokeStyle = lt; c.lineWidth = Math.max(1.4, 0.05 * u); c.beginPath(); c.moveTo(x0 + 0.4 * L, y - 0.3 * u); c.quadraticCurveTo(x0 + 0.65 * L, y - 0.35 * u, x1 - 0.1 * L, y - 0.37 * u); c.stroke(); }
    c.restore(); A.poly(c, handle, null, EDGE, 1.3);
    A.disc(c, 0, 0, 0); c.beginPath(); c.ellipse(bx, by, rx, ry, 0, 0, Math.PI * 2); c.fillStyle = col; c.fill();
    c.beginPath(); c.ellipse(bx + rx * 0.06, by + ry * 0.06, rx * 0.78, ry * 0.68, 0, 0, Math.PI * 2); c.fillStyle = dk; c.fill();
    c.beginPath(); c.ellipse(bx + rx * 0.18, by + ry * 0.16, rx * 0.5, ry * 0.42, 0, 0, Math.PI * 2); c.fillStyle = wood ? '#9c6a3a' : '#b3bfd0'; c.fill();
    c.strokeStyle = lt; c.lineWidth = 1.6; c.beginPath(); c.ellipse(bx, by, rx * 0.82, ry * 0.72, 0, Math.PI * 1.05, Math.PI * 1.45); c.stroke();
    c.beginPath(); c.ellipse(bx, by, rx, ry, 0, 0, Math.PI * 2); c.strokeStyle = EDGE; c.lineWidth = 1.3; c.stroke(); }
  /* a handheld digital thermometer: a body with a dark screen; returns the screen's middle */
  function meter(c, K, x, y, w, h) { const A = PotdArt; A.rbox(c, x - 0.12 * h, y - 0.12 * h, w + 0.24 * h, h * 1.42, 0.18 * h, '#47566f', '#9fb0c9', 1.4); c.fillStyle = '#3a4860'; c.fillRect(x - 0.1 * h, y + h * 1.0, w + 0.2 * h, h * 0.28);
    A.rbox(c, x, y, w, h, 0.1 * h, '#0b1220', '#75869f', 1.1); for (const q of [0.3, 0.7]) K.disc(c, x + w * q, y + h * 1.14, Math.max(1.6, 0.07 * h), q < 0.5 ? '#e5484d' : '#aebacb', '#1b2436', 0.8); return [x + w / 2, y + h / 2]; }
  Potd.add({
    id: 'sph3u-06-metal-wood-spoon', course: 'SPH3U', ch: 6, diff: 4, title: 'The metal spoon feels colder',
    q: 'Which spoon is colder?', lede: 'A metal spoon and a wooden spoon have been lying in the same 21 °C room all day.',
    picks: [{ a: 'S', label: 'Same temperature' }, { a: 'M', label: 'Metal spoon', dot: '#b8c6dc' }, { a: 'W', label: 'Wooden spoon', dot: '#b07a48' }], right: 'S',
    ok: 'Right! Both are at room temperature, 21 °C.', no: 'Not quite. Both are at room temperature, 21 °C.',
    mis: 'Metal feels colder only because it pulls heat faster.', why: 'Both spoons match the room. Metal conducts heat away from your warm skin much faster, so your skin cools and it feels colder.',
    aria: 'In a lab, a metal spoon and a wooden spoon lie on a bench. A thermometer probe touches each spoon, but the screens are blank.',
    view: { x: [0, 16], y: [0, 10.4] }, T: 3.4, rate: 1, slow: '', note: '', hold: 1.4,
    still(c, E) { const { X, Y } = E; K.lab(c, E); K.bench(c, E, Y(2.2), { legs: false }); },
    frame(c, E, S) {
      const { X, Y, nar, k, W } = E, go = S.st !== 'ask', t = go ? S.t : 0, by = Y(2.2);
      const sets = [[1.2, 7.2, '#b8c6dc', '#5d6b80', 6.2], [8.8, 14.8, '#b07a48', '#5e4029', 1.2]];
      sets.forEach(([a, b, col, ink, drop], i) => {
        const x0 = X(a), x1 = X(b); spoon(c, x0, x1, by, i === 1, k); const top = by - 0.42 * k;
        /* the probe and its screen */
        const sx = X(a + 0.9), sy = Y(7.4), sw = 3 * k, sh = 1.25 * k;
        const px = X(a + 0.9) + 2, py = by - 0.42 * k; for (const [q, w] of [[K.INK, 3.8], ['#e5484d', 2]]) K.line(c, [[sx + sw * 0.25, sy + sh * 1.3], [px - 2, py - 0.9 * k]], q, w);
        PotdArt.seg(c, [[px - 2, py - 0.9 * k], [px, py]], K.INK, 4.2); PotdArt.seg(c, [[px - 2, py - 0.9 * k], [px, py]], '#c3cfe2', 2.4); PotdArt.rbox(c, px - 6, py - 1.25 * k, 8, 0.45 * k, 2, '#24344f', K.EDGE, 1.1);
        meter(c, K, sx, sy, sw, sh); const on = go && t > 0.25, v = ROOM;
        if (on) K.txt(c, E, v.toFixed(1) + ' °C', sx + sw / 2, sy + sh / 2, { a: 'center', c: '#ffffff' });
        K.txt(c, E, i ? 'Wood' : 'Metal', sx + sw / 2, sy - 0.12 * sh - (nar ? 12 : 14), { a: 'center', s: nar ? 12 : 14, c: '#b9c6da' });
        /* a fingertip comes down on the handle and heat flows from it into the spoon */
        const fx = X(b - 1.2), down = K.clamp((t - 0.9) / 0.6, 0, 1), fy = Y(6.2) + (top - Y(6.2)) * down, fw = nar ? 15 : 20;
        if (t > 0.9) {
          if (down >= 1) { const n = i ? 2 : 7, sp = i ? 0.25 : 1.4; for (let j = 0; j < n; j++) { const u = ((t - 1.5) * sp + j / n) % 1; if (t - 1.5 < j / n / sp) continue; c.globalAlpha = 1 - u; K.disc(c, fx - u * (fx - x0 - 0.3 * (x1 - x0)), by - 0.27 * k, nar ? 2.6 : 3.2, '#ff9f43', K.INK, 1); c.globalAlpha = 1; } }
          const ft = fy - 3.2 * k, gr = c.createLinearGradient(0, ft, 0, fy); gr.addColorStop(0, 'rgba(232,185,143,0)'); gr.addColorStop(0.45, 'rgba(232,185,143,1)'); const ge = c.createLinearGradient(0, ft, 0, fy); ge.addColorStop(0, 'rgba(244,247,251,0)'); ge.addColorStop(0.45, 'rgba(244,247,251,1)');
          c.beginPath(); c.moveTo(fx - fw / 2, ft); c.lineTo(fx - fw / 2, fy - fw / 2); c.arc(fx, fy - fw / 2, fw / 2, Math.PI, 0, true); c.lineTo(fx + fw / 2, ft); c.fillStyle = gr; c.fill();
          /* shading down its far side, a fingernail and a knuckle crease */
          c.save(); c.clip(); const gd = c.createLinearGradient(0, ft, 0, fy); gd.addColorStop(0, 'rgba(176,120,84,0)'); gd.addColorStop(0.45, 'rgba(176,120,84,.85)'); c.fillStyle = gd; c.fillRect(fx + fw * 0.18, ft, fw * 0.4, fy - ft); c.restore();
          PotdArt.rbox(c, fx - fw * 0.02, fy - fw * 1.55, fw * 0.4, fw * 0.95, fw * 0.18, '#f6d3bd', '#b98a6a', 1); c.strokeStyle = 'rgba(150,100,70,.8)'; c.lineWidth = 1.1; c.beginPath(); c.moveTo(fx - fw * 0.42, fy - fw * 2.1); c.quadraticCurveTo(fx - fw * 0.2, fy - fw * 2.2, fx - fw * 0.06, fy - fw * 2.1); c.stroke();
          c.beginPath(); c.moveTo(fx - fw / 2, ft); c.lineTo(fx - fw / 2, fy - fw / 2); c.arc(fx, fy - fw / 2, fw / 2, Math.PI, 0, true); c.lineTo(fx + fw / 2, ft); c.strokeStyle = ge; c.lineWidth = 1.6; c.stroke();
          if (down >= 1) { K.txt(c, E, 'Skin', fx - fw / 2 - 6, Y(4.3), { a: 'right', s: nar ? 12 : 14, c: '#b9c6da' }); K.txt(c, E, skin(t, drop).toFixed(1) + ' °C', fx - fw / 2 - 6, Y(4.3) + (nar ? 16 : 19), { a: 'right', s: nar ? 12 : 14, c: i ? '#ffd2b0' : '#9fd8ff' }); }
        }
      });
    },
    hit(x, y, E) { const on = (a, b) => x > E.X(a) - 6 && x < E.X(b) + 6 && Math.abs(y - E.Y(2.2) + 8) < 20; return on(1.2, 7.2) ? 'M' : on(8.8, 14.8) ? 'W' : null; },
  });
}
