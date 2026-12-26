/* Drawn carts and lab gear shared by the simulations. It needs no other file. Every part stands exactly on the line it is given.
   Carts.lab(x, cx, y, w, h, roll)      a lab dynamics cart on the surface y; its deck is h above y. roll is the distance travelled in pixels, which turns the wheels.
   Carts.books / Carts.hanger           loads: n full books or slotted weights, a part of one drawn thinner.
   Carts.table, clamp, pulley, hand     the rest of the bench.
   Carts.tube(x, pts, d, w)             a tubular coaster track. pts: [px, py, nx, ny] with n the unit vector away from the riders; d: distance to the spine; w: rail width.
   Carts.coaster(x, back, front, s, o)  a coaster car. back and front are the two places [px, py] where its wheels sit on the rail; s its size (1 is 54 px long).
                                        o: rail (rail width), roll (px), bags (100 kg each) or cover (a tarp over a load that students have to find), mood ('smile', 'wow'), up (0 to 1, arms), side (1, or -1 to face left),
                                        grip (wheels under the rail too, which let the track pull; leave out where the track can only push). */
const Carts = (() => {
  const TAU = Math.PI * 2, EDGE = '#f1f5fb', DARK = '#0b1220', STEEL = '#aebacb', IRON = '#5d6b82', COVER = ['#d9485f', '#3a9d6e', '#4f7fe0', '#a066d3', '#d9822b'];
  const disc = (x, a, b, r, fill, edge, w = 1.5) => { x.beginPath(); x.arc(a, b, Math.max(0.3, r - (edge ? w / 2 : 0)), 0, TAU); if (fill) { x.fillStyle = fill; x.fill(); } if (edge) { x.strokeStyle = edge; x.lineWidth = w; x.stroke(); } };
  const seg = (x, q, c, w, cap = 'round') => { x.beginPath(); q.forEach((p, i) => i ? p.length === 4 ? x.quadraticCurveTo(...p) : x.lineTo(...p) : x.moveTo(...p)); x.strokeStyle = c; x.lineWidth = w; x.lineCap = cap; x.lineJoin = 'round'; x.stroke(); };
  const poly = (x, q, fill, edge, w = 1.5) => { x.beginPath(); q.forEach((p, i) => i ? p.length === 4 ? x.quadraticCurveTo(...p) : x.lineTo(...p) : x.moveTo(...p)); x.closePath(); x.fillStyle = fill; x.fill(); if (edge) { x.strokeStyle = edge; x.lineWidth = w; x.lineJoin = 'round'; x.stroke(); } };
  const box = (x, a, b, w, h, r, fill, edge, lw = 1.5) => { r = Math.max(0, Math.min(r, w / 2, h / 2)); x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); x.fillStyle = fill; x.fill(); if (edge) { x.strokeStyle = edge; x.lineWidth = lw; x.stroke(); } };
  /* a rubber tyre on a spoked rim, r to the outside of the tyre */
  function wheel(x, a, b, r, ang, n = 5) {
    disc(x, a, b, r, DARK, EDGE, Math.max(1, r * 0.15)); const q = r * 0.66; disc(x, a, b, q, '#2c3950', STEEL, Math.max(0.9, r * 0.14));
    x.beginPath(); for (let i = 0; i < n; i++) { const e = ang + i * TAU / n; x.moveTo(a, b); x.lineTo(a + q * 0.92 * Math.cos(e), b + q * 0.92 * Math.sin(e)); } x.strokeStyle = STEEL; x.lineWidth = Math.max(0.9, r * 0.14); x.lineCap = 'butt'; x.stroke(); disc(x, a, b, r * 0.24, EDGE);
  }
  function lab(x, cx, y, w, h, roll) {
    const r = h * 0.3, l = cx - w / 2, R = cx + w / 2, dk = y - h, bot = y - r * 0.95, k = h / 28, ax = w * 0.3, lw = 1.3 + 0.5 * k;
    /* spring bumper at the back, eye bolt for the string at the front */
    const my = y - h * 0.62; seg(x, [[l - 7 * k, my], [l, my]], STEEL, 2.6 * k, 'butt'); x.beginPath(); for (let i = 0; i <= 6; i++) x.lineTo(l - 6.4 * k + i * 1.05 * k, my + (i % 2 ? -3 : 3) * k); x.strokeStyle = EDGE; x.lineWidth = 1; x.stroke(); box(x, l - 10 * k, my - 5 * k, 3.6 * k, 10 * k, 1.6 * k, '#2c3950', EDGE, 1.1);
    seg(x, [[R - 1, my], [R + 3 * k, my]], STEEL, 2.4 * k, 'butt'); disc(x, R + 5.4 * k, my, 3 * k, null, EDGE, 1.4);
    /* low body: end plates, a side rail with screws, and a tray with raised ends that holds the load */
    poly(x, [[l + 3 * k, bot], [l, bot - 3 * k], [l, dk - 4 * k], [l + 5 * k, dk - 4 * k], [l + 5 * k, dk], [R - 5 * k, dk], [R - 5 * k, dk - 4 * k], [R, dk - 4 * k], [R, bot - 3 * k], [R - 3 * k, bot]], '#e6a23c', EDGE, lw);
    x.fillStyle = '#b9761f'; x.fillRect(l + lw, bot - 5.5 * k, w - 2 * lw, 3 * k); x.fillStyle = '#f6cd84'; x.fillRect(l + 6 * k, dk + 2.2 * k, w - 12 * k, 1.8 * k);
    for (const q of [-0.42, -0.13, 0.13, 0.42]) disc(x, cx + q * w, dk + 8.2 * k, 1.35 * k, '#7a4c12');
    for (const q of [-ax, ax]) { box(x, cx + q - r * 0.75, bot - 4 * k, r * 1.5, 5 * k, 1.5, IRON, null); wheel(x, cx + q, y - r, r, roll / r); }
    return { hook: [R + 8.2 * k, my], back: [l - 10 * k, my], deck: dk };
  }
  function books(x, cx, y, w, h, n) {
    for (let i = 0; n > 0.01; i++, n--) {
      const t = h * Math.min(1, n), q = cx - w / 2 + [0, 3, -2, 2, -1][i % 5], c = COVER[i % 5], pg = w * 0.12; y -= t;
      box(x, q, y, w, t, Math.min(2.2, t / 2), c, null);
      if (t > 4) { /* pages between two covers, and bands on the spine */ x.fillStyle = '#f3ead7'; x.fillRect(q + w - pg, y + t * 0.16, pg - 0.8, t * 0.68); if (t > 9) { x.fillStyle = '#c9b893'; for (const e of [0.38, 0.6]) x.fillRect(q + w - pg, y + t * e, pg - 0.8, 0.9); } x.fillStyle = 'rgba(255,255,255,.8)'; x.fillRect(q + w * 0.1, y + 1, 2, t - 2); x.fillRect(q + w * 0.15, y + 1, 1, t - 2); if (t > 9) { box(x, q + w * 0.28, y + t * 0.32, w * 0.36, t * 0.36, 1, 'rgba(255,255,255,.55)', null); } }
      box(x, q, y, w, t, Math.min(2.2, t / 2), 'rgba(0,0,0,0)', EDGE, 1.2);
    }
  }
  /* a hooked rod with a plate at the bottom. Each weight has a slot, open to one side in turn, that slides onto the rod */
  function hanger(x, cx, y, len, w, h, n) {
    const b = y + len, rod = Math.max(2.4, w * 0.075); x.strokeStyle = EDGE; x.lineWidth = 2.2; x.lineCap = 'round'; x.beginPath(); x.arc(cx, y + 5, 4.5, -TAU * 0.3, TAU * 0.33); x.stroke();
    seg(x, [[cx, y + 9.5], [cx, b - 3]], DARK, rod + 2.2, 'butt'); seg(x, [[cx, y + 9.5], [cx, b - 3]], STEEL, rod, 'butt'); disc(x, cx, y + 10.5, rod * 0.95, STEEL, EDGE, 1);
    let yy = b - 5;
    for (let i = 0; n > 0.01; i++, n--) {
      const t = h * Math.min(1, n), side = i % 2 ? -1 : 1; yy -= t; box(x, cx - w / 2, yy, w, t, Math.min(2.6, t / 2), '#22b8f0', null);
      x.fillStyle = '#1588b8'; x.fillRect(cx - w / 2 + 1, yy + t * 0.68, w - 2, t * 0.32 - 0.5); if (t > 4) { x.fillStyle = '#0a3550'; x.fillRect(side > 0 ? cx - rod * 0.8 : cx - w / 2 + 1, yy + t * 0.26, w / 2 + rod * 0.8 - 1, Math.max(1.6, t * 0.26)); x.fillStyle = STEEL; x.fillRect(cx - rod / 2, yy + t * 0.26, rod, Math.max(1.6, t * 0.26)); }
      box(x, cx - w / 2, yy, w, t, Math.min(2.6, t / 2), 'rgba(0,0,0,0)', EDGE, 1.2);
    }
    box(x, cx - w * 0.42, b - 5, w * 0.84, 5, 2, STEEL, EDGE, 1);
  }
  /* wooden bench from x0 to ex: top, apron, tapered legs with levelling feet, and a rail between the legs when there is room */
  function table(x, x0, ex, ty, tb, floor, legs, lw, ap) {
    const y1 = ty + tb, H = floor - y1; const L = legs.map(q => [q, q + lw]);
    if (legs.length > 1 && H > 170) box(x, L[0][1] - 2, floor - 64, L[1][0] - L[0][1] + 4, 8, 1, '#5a3f25', '#a8814f', 1.1);
    for (const [a, b] of L) { const i = lw * 0.16; poly(x, [[a, y1], [b, y1], [b - i, floor - 4], [a + i, floor - 4]], '#75512d', '#c39a63', 1.2); seg(x, [[a + lw * 0.36, y1 + ap + 6], [a + lw * 0.4, floor - 10]], '#5a3f25', 1); box(x, a + i - 1, floor - 4.5, lw - 2 * i + 2, 4.5, 1.2, '#2c3950', STEEL, 0.9); }
    box(x, x0, y1 - 1, L[L.length - 1][1] - x0, ap + 1, 1, '#5f4226', '#a8814f', 1.1);
    box(x, x0, ty, ex - x0, tb, Math.min(3, tb / 3), '#94693a', '#d6ae78', 1.3); x.fillStyle = '#bb8b52'; x.fillRect(x0, ty + 0.8, ex - x0 - 2, Math.max(1.6, tb * 0.2));
    /* grain on the front edge */
    x.strokeStyle = '#6f4c28'; x.lineWidth = 1; x.beginPath(); for (let i = 0, q = x0 + 14; q < ex - 30; i++, q += 34 + 13 * (i % 3)) { const yy = ty + tb * (i % 2 ? 0.5 : 0.74), l = 16 + 7 * (i % 4); x.moveTo(q, yy); x.quadraticCurveTo(q + l / 2, yy + (i % 3 ? 1.2 : -1.2), q + l, yy); } x.stroke();
  }
  /* a G-clamp on the table's edge that carries the pulley's arm. c is about 1 on a wide picture */
  function clamp(x, ex, ty, tb, px, py, c) {
    const y1 = ty + tb, d = 20 * c, sx = ex - d * 0.62; /* screw with its handle under the table */
    seg(x, [[sx, y1 + 3 * c], [sx, y1 + 21 * c]], EDGE, 3.4 * c, 'butt'); x.beginPath(); for (let i = 0; i < 5; i++) { x.moveTo(sx - 1.7 * c, y1 + (12 + i * 1.8) * c); x.lineTo(sx + 1.7 * c, y1 + (11 + i * 1.8) * c); } x.strokeStyle = IRON; x.lineWidth = 0.9; x.stroke(); seg(x, [[sx - 6 * c, y1 + 21 * c], [sx + 6 * c, y1 + 21 * c]], EDGE, 2.4 * c); box(x, sx - 4 * c, y1 + 0.4, 8 * c, 3 * c, 1, STEEL, null);
    poly(x, [[ex - d, ty - 3.6 * c], [ex + 5 * c, ty - 3.6 * c], [ex + 5 * c, y1 + 13 * c], [ex - d, y1 + 13 * c], [ex - d, y1 + 8 * c], [ex + 0.6, y1 + 8 * c], [ex + 0.6, ty - 0.4], [ex - d, ty - 0.4]], IRON, EDGE, 1.2);
    const g = Math.atan2(py - (ty + tb * 0.5), px - ex); seg(x, [[ex + 3 * c, ty + tb * 0.5], [px, py]], EDGE, 7 * c); seg(x, [[ex + 3 * c, ty + tb * 0.5], [px, py]], IRON, 4.8 * c); return g;
  }
  /* the string runs in the groove at radius r; the wheel turns with it */
  function pulley(x, px, py, r, ang) {
    disc(x, px, py, r + 2, '#2c3950', EDGE, 1.5); disc(x, px, py, r - 2.4, '#445470', STEEL, 1.3); const q = r * 0.54;
    for (let i = 0; i < 5; i++) { const e = ang + i * TAU / 5; disc(x, px + q * Math.cos(e), py + q * Math.sin(e), r * 0.17, DARK, STEEL, 0.9); } disc(x, px + (r - 4.6) * Math.cos(ang + 0.63), py + (r - 4.6) * Math.sin(ang + 0.63), Math.max(1.1, r * 0.07), '#ffd60a'); disc(x, px, py, r * 0.25, STEEL, EDGE, 1.1); disc(x, px, py, r * 0.1, DARK);
  }
  /* a sleeve, a cuff and a round hand whose palm rests on the point (hx, hy), reaching in from the left edge */
  function hand(x, hx, hy, r) {
    const c = hx - r + 0.5; seg(x, [[-20, hy + r * 1.1], [c - r * 1.5, hy + 1]], EDGE, r * 1.9 + 2.4, 'butt'); seg(x, [[-20, hy + r * 1.1], [c - r * 1.5, hy + 1]], '#3a5fa8', r * 1.9, 'butt'); box(x, c - r * 1.75, hy - r * 1.02, r * 0.75, r * 2.1, 2, '#27437c', EDGE, 1.2);
    disc(x, c, hy, r, '#e8b98f', EDGE, 1.5); seg(x, [[c - r * 0.35, hy - r * 0.75], [c + r * 0.15, hy - r * 1.12], [c + r * 0.6, hy - r * 0.85]], EDGE, r * 0.62); seg(x, [[c - r * 0.35, hy - r * 0.7], [c + r * 0.15, hy - r * 1.08], [c + r * 0.6, hy - r * 0.83]], '#e8b98f', r * 0.42); for (const q of [-0.28, 0.1, 0.46]) seg(x, [[c + r * 0.35, hy + q * r], [c + r * 0.82, hy + q * r]], '#a8744c', 1);
  }
  function tube(x, pts, d, w) {
    const run = (o, c, lw) => { x.beginPath(); pts.forEach((p, i) => { const a = p[0] + p[2] * o, b = p[1] + p[3] * o; i ? x.lineTo(a, b) : x.moveTo(a, b); }); x.strokeStyle = c; x.lineWidth = lw; x.lineCap = 'butt'; x.lineJoin = 'round'; x.stroke(); };
    /* a tie about every 2.4 gauges, spaced along the rail */
    const gap = d * 1.7; let left = gap * 0.5; x.beginPath(); for (let i = 1; i < pts.length; i++) { const p = pts[i - 1], q = pts[i], l = Math.hypot(q[0] - p[0], q[1] - p[1]); while (left <= l && l) { const u = left / l, a = p[0] + (q[0] - p[0]) * u, b = p[1] + (q[1] - p[1]) * u; x.moveTo(a + p[2] * w * 0.5, b + p[3] * w * 0.5); x.lineTo(a + p[2] * d, b + p[3] * d); left += gap; } left -= l; } x.strokeStyle = '#7f8fab'; x.lineWidth = Math.max(1.4, w * 0.55); x.lineCap = 'butt'; x.stroke();
    run(d, EDGE, w * 1.2 + 2); run(d, '#c23a4c', w * 1.2); run(w / 2, '#0b1220', w + 2); run(w / 2, '#dfe6f0', w);
  }
  /* a crash-test dummy from the lap up, sitting at a with its head at height hy */
  function dummy(x, a, o) {
    const u = o.up || 0, Y = '#ffd23f', sh = [a - 0.4, -20.5]; poly(x, [[a - 3.4, -12], [a - 3.2, -20], [a - 2.6, -22.4, a - 0.2, -22.4], [a + 2.6, -22.2, a + 2.8, -19.6], [a + 3.4, -12]], '#4f7fe0', EDGE, 1);
    disc(x, a + 0.4, -26.6, 4.6, Y, EDGE, 1); x.fillStyle = DARK; for (const q of [0, 2]) { x.beginPath(); x.moveTo(a - 0.7, -26.9); x.arc(a - 0.7, -26.9, 2, q * TAU / 4, (q + 1) * TAU / 4); x.closePath(); x.fill(); } disc(x, a + 3, -27.4, 0.75, DARK); if (o.mood === 'wow') disc(x, a + 3.2, -24.9, 0.95, DARK); else seg(x, [[a + 2, -24.7], [a + 3.2, -24.1, a + 4.2, -25]], DARK, 0.8);
    const el = [a + 3.4 - 1.4 * u, -16.6 - 7.6 * u], ha = [a + 7 - 4.4 * u, -16.8 - 16 * u]; seg(x, [sh, el, ha], EDGE, 3.8); seg(x, [sh, el, ha], '#3b66bd', 2.4); disc(x, ...ha, 1.9, Y, EDGE, 0.8);
  }
  const BASE = 16; /* half the distance between the two sets of wheels, for s = 1 */
  function coaster(x, back, front, s, o = {}) {
    const side = o.side || 1, ang = Math.atan2(front[1] - back[1], front[0] - back[0]), rail = (o.rail || 4) / s, m = [(back[0] + front[0]) / 2, (back[1] + front[1]) / 2], n = o.bags || 0;
    x.save(); x.translate(...m); x.rotate(ang); x.scale(s * side, s); const wb = Math.hypot(front[0] - back[0], front[1] - back[1]) / 2 / s;
    /* load behind the seats: up to six 100 kg sandbags, two to a layer */
    for (let i = 0; i < Math.ceil(n - 0.01); i++) { const w = n - i < 0.99 ? 0.55 : 1, c = i % 2, r = Math.floor(i / 2), bh = 5.6 * w, q = -25 + c * 9.2, yy = -11 - r * 5.6 - bh; box(x, q, yy, 9, bh, 2.1, '#c9a66b', '#3a2a12', 0.9); if (w === 1) { seg(x, [[q + 2.2, yy + 1.6], [q + 2.2, yy + 4]], '#7d5f2c', 0.8); seg(x, [[q + 4.4, yy + 2.8], [q + 7, yy + 2.8]], '#e7cf9f', 0.9); } }
    if (o.cover) { poly(x, [[-26.4, -13], [-26, -20], [-24, -25, -18, -25.4], [-10, -26.6, -7.6, -21], [-6.8, -13]], '#8a7a5c', EDGE, 1); for (const q of [-20.5, -14.5]) seg(x, [[q, -24], [q - 1.4, -18], [q + 0.4, -13.5]], '#5f5239', 0.9); }
    /* seats, riders, then the body in front of them */
    for (const a of [-3.4, 8]) { poly(x, [[a - 5.6, -11], [a - 6.4, -23], [a - 6.2, -25.4, a - 4.6, -25.2], [a - 3.2, -24.8, a - 3.2, -22], [a - 2.6, -11]], '#2c3950', EDGE, 0.9); dummy(x, a, o); }
    poly(x, [[-25, -6.4], [-27, -8.5], [-27, -14], [-6.4, -14], [-5.6, -13], [12.5, -13], [14.4, -18.4], [18.4, -18.2], [27.5, -14, 28.6, -8.6], [27.4, -6.4]], '#7b5cd6', EDGE, 1.4);
    poly(x, [[-26.2, -10.6], [27.9, -10.6], [28.2, -8.4], [-26.4, -8.4]], '#ffd23f', null); seg(x, [[-6.4, -13.2], [-6.4, -7.2]], '#4a3396', 0.9); poly(x, [[15.2, -17.2], [18, -17], [22.6, -14.8, 24.6, -12.2], [15.2, -12.2]], '#b9a4f2', null); disc(x, 26.2, -12.1, 1.3, '#fff7cf', EDGE, 0.7);
    /* one lap bar for each seat, hinged on the car's side */
    for (const a of [-3.4, 8]) { const q = [[a + 5.4, -11.6], [a + 5, -15.6], [a + 0.6, -15.8]]; seg(x, q, DARK, 2.8); seg(x, q, EDGE, 1.6); }
    x.restore();
    /* wheels: running wheels on top of the rail and, with grip, up-stop wheels under it. Each set follows its own piece of track */
    for (const [p, q] of [[back, -wb], [front, wb]]) {
      x.save(); x.translate(p[0], p[1]); x.rotate(p[2] === undefined ? ang : p[2]); x.scale(s, s); const a = (o.roll || 0) / s; poly(x, o.grip ? [[-4.6, -7.4], [4.6, -7.4], [2.4, rail + 3.4], [-2.4, rail + 3.4]] : [[-4.8, -7.4], [4.8, -7.4], [4.2, -2.6], [-4.2, -2.6]], IRON, EDGE, 0.8);
      for (const e of [-3.4, 3.4]) wheel(x, e, -3, 3, a / 3, 3); if (o.grip) wheel(x, 0, rail + 2.4, 2.4, -a / 2.4, 3); x.restore();
    }
    return { ang, m };
  }
  return { wheel, lab, books, hanger, table, clamp, pulley, hand, tube, coaster, BASE };
})();
