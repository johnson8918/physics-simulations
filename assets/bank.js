/* The banked curve, seen from behind the car: a road in true perspective that bends to the left, cut open along the front.
   Everything on the front cut lies in the plane of the page, so the bank angle, the car and the forces keep their exact angles.
   Bank.road(x, o)   sky, land, the road and its rail or wall. It runs away from the front cut
   Bank.cut(x, o)    the earth and the layers of the road along the front cut
   Bank.car(x, o)    the car, its back wheels on the front cut: a family car, or an open-wheel race car when o.race
   o: { w, h        the picture's size          x0, floor   the inner edge of the road on the front cut
        L, a        the road's width in pixels, its bank angle in radians
        bend        radius of the curve in pixels   run     distance driven in pixels
        cs          car scale (1 is 100 pixels wide)   u    the car's middle along the slope, in pixels from the inner edge
        marks       where the car has been (Bank.roll), for tire tracks in snow, cracks in ice and lines in puddles
        zc, D        how far ahead of the front cut the car drives, and the eye's distance to it
        spray, calm  water thrown up by each wheel, 0 to 1: back left, back right, front left, front right; calm for reduced motion
        brake       0 to 1: how brightly the family car's brake lights shine. Left out, the car has plain tail lights
        wet, snow    the road's surface      pizza   a pizza sign on the family car's roof, and slices that fly in a crash
        ice, race, nar      boxes   200 kg boxes on board (a part of one is drawn thinner; null hides them)   wing   0 to 1
        hit         { side, k, t }: the car went off the outer (1) or inner (-1) edge t seconds ago; k from 0 to 1 is how hard }
   Bank.trip(x, o)   the pizza game's view instead of Bank.road: one continuous road through curves to both sides, with a city, trees and weather.
                     o.path: { s, k, tilt } at the same points for every frame: distance ahead in pixels, how sharply the road turns there (positive to the left,
                     1 over the radius in pixels) and its bank angle in radians (positive when the right side is up). o.cx, o.vx: the middle of the road at the
                     front cut and the eye. o.turn, o.t: the car's heading in radians and the time. o.houses: [distance ahead, mood 0, 1 or -1]
                     o.signs: [distance ahead, 1 for a curve to the left or -1 to the right, the curve's number]
   After a crash the car can drive on: hit.back goes from 0 to 1 while it comes back from the edge to o.u, and k has to fall to 0 with it
   Bank.cut, car and crash draw a curve to the right when the caller mirrors them and sets o.flip, which keeps words readable
   Bank.crash(x, o)  dust and flying bits, over the car. The car's own place and dents come from o.hit too */
window.Bank = (() => {
  const TAU = Math.PI * 2, EDGE = '#f1f5fb', INK = '#0b1220';
  const poly = (x, q, fill, edge, w = 1.5) => { x.beginPath(); q.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.closePath(); if (fill) { x.fillStyle = fill; x.fill(); } if (edge) { x.strokeStyle = edge; x.lineWidth = w; x.lineJoin = 'round'; x.stroke(); } };
  const line = (x, q, c, w) => { x.beginPath(); q.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.strokeStyle = c; x.lineWidth = w; x.lineCap = x.lineJoin = 'round'; x.stroke(); };
  const box = (x, a, b, w, h, r, fill, edge = EDGE, lw = 2) => { r = Math.max(0, Math.min(r, w / 2, h / 2)); x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); if (fill) { x.fillStyle = fill; x.fill(); } if (edge) { x.strokeStyle = edge; x.lineWidth = lw; x.stroke(); } };
  /* the eye: straight in front of (vx, vy) on the front cut, D pixels away from it */
  const eye = o => ({ vx: o.vx ?? o.w * (o.nar ? 0.3 : 0.36), vy: o.floor - (o.nar ? Math.min(116, o.floor - 42) : Math.min(262, o.floor - 78)), D: o.D || (o.nar ? 250 : 470) });
  /* a point `s` pixels along the curve, X to the right of the inner edge and Y above the ground */
  function lens(o) { const { vx, vy, D } = eye(o), R = o.bend; return (X, Y, s) => { const t = s / R, q = R + X, z = q * Math.sin(t), k = D / (D + z); return [vx + (o.x0 + q * Math.cos(t) - R - vx) * k, vy + (o.floor - Y - vy) * k, k]; }; }

  /* ---- the pizza game's scenery: a flat cartoon city at the edge of the hills */
  const LOOK = { wet: { sky: ['#1a1840', '#262055', '#392a68', '#543573', '#7b4577'], back: '#4a3568', front: '#251f47', trees: '#1c3a3a', grass: '#245240', stripe: 'rgba(140,215,150,.1)', leaf: ['#2f7a4d', '#235c40'] }, snow: { sky: ['#2f426c', '#3d5684', '#50709e', '#6b8db6', '#91afcd'], back: '#6382a8', front: '#34496f', trees: '#54708c', grass: '#b4c6d4', stripe: 'rgba(255,255,255,.3)', leaf: ['#3f7a66', '#2f5d55'] }, ice: { sky: ['#0b1136', '#101a49', '#17275e', '#203a74', '#2d5488'], back: '#28416f', front: '#141f45', trees: '#16343f', grass: '#325f6b', stripe: 'rgba(205,240,246,.15)', leaf: ['#2b7266', '#1f5650'] } };
  const look = o => LOOK[o.snow ? 'snow' : o.ice ? 'ice' : 'wet'], hash = i => { const v = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); };
  function skyline(x, o, vy, u) {
    const { w } = o, C = look(o), n = C.sky.length, t = o.t || 0, cloud = (cx, cy, z, c) => { x.fillStyle = c; x.beginPath(); for (const [a, b, r] of [[-26, 0, 7], [-13, -5, 10], [4, -8, 13], [19, -3, 9], [31, 1, 6]]) { x.moveTo(cx + a * z + r * z, cy + b * z); x.arc(cx + a * z, cy + b * z, r * z, 0, TAU); } x.rect(cx - 30 * z, cy - 1 * z, 64 * z, 8 * z); x.fill(); };
    C.sky.forEach((c, i) => { x.fillStyle = c; x.fillRect(0, vy * (i / n) ** 0.85 - 0.5, w, vy + 1); });
    const go = (o.turn || 0) * (o.nar ? 250 : 470) * 0.8, wrap = (a, P) => ((a % P) + P) % P;
    /* stars, the moon and its dark patches */
    if (!o.snow) { for (let i = 0; i < 34; i++) { const a = wrap(hash(i) * w * 1.3 + go * 0.8, w * 1.3), y = hash(i + 50) * vy * 0.62, r = (0.6 + hash(i + 90) * 0.8) * (o.nar ? 0.75 : 1); x.fillStyle = i % 5 ? 'rgba(255,255,255,.55)' : '#fff'; x.beginPath(); x.arc(a, y, r, 0, TAU); x.fill(); } }
    if (o.ice) { for (const [c, y0, m] of [['rgba(70,220,170,.2)', 0.5, 1], ['rgba(120,240,200,.18)', 0.38, 1.7]]) { const top = [], low = []; for (let i = 0; i <= 24; i++) { const q = i / 24, y = vy * (y0 + 0.09 * Math.sin(q * 7 * m + go * 0.01 + t * 0.25) + 0.05 * Math.sin(q * 15 + t * 0.4)); top.push([w * q, y - vy * 0.16]); low.unshift([w * q, y + vy * 0.05]); } poly(x, [...top, ...low], c); } }
    { const a = wrap(w * 0.2 + go * 0.8, w * 1.6), r = 15 * u, y = (o.top || 0) + (vy - (o.top || 0)) * 0.3; if (a < w + r && !o.snow && !o.nar) { x.fillStyle = 'rgba(255,240,200,.12)'; x.beginPath(); x.arc(a, y, r * 1.5, 0, TAU); x.fill(); x.fillStyle = '#f6e7bd'; x.strokeStyle = INK; x.lineWidth = 1.2; x.beginPath(); x.arc(a, y, r, 0, TAU); x.fill(); x.stroke(); x.fillStyle = '#e0cc98'; for (const [p, q, z] of [[-5, -4, 3.4], [4, 3, 4.2], [-3, 7, 2.2], [7, -6, 2]]) { x.beginPath(); x.arc(a + p * u, y + q * u, z * u, 0, TAU); x.fill(); } } }
    for (let i = 0; i < 4; i++) cloud(wrap(w * (0.1 + i * 0.42) + go * 0.9 + t * 2, w * 1.7) - 40 * u, vy * [0.42, 0.62, 0.3, 0.55][i], u * [1.1, 0.8, 0.9, 1.2][i], o.snow ? 'rgba(235,242,250,.4)' : 'rgba(255,255,255,.07)');
    /* two rows of buildings, some windows lit */
    for (const [row, c, k, d0] of [[0, C.back, 0.9, 0.75], [1, C.front, 1, 1]]) { const d = 27 * u * d0, s0 = Math.floor(-go * d0 / d) - 1; for (let i = s0; i * d + go * d0 < w; i++) { const g = hash(i + row * 400), bw = d * (0.72 + 0.28 * hash(i + 7 + row * 400)), bh = (o.nar ? 0.72 : 1) * (14 + 46 * g * (0.45 + 0.55 * Math.sin(i * 0.21 + row) ** 2)) * u * k, a = i * d + go * d0, y = vy - 5 * u - bh; x.fillStyle = c; x.fillRect(a, y, bw, bh + 8 * u); if (g > 0.72) x.fillRect(a + bw * 0.44, y - 8 * u, 2 * u, 9 * u); else if (g > 0.5) x.fillRect(a + bw * 0.2, y - 4 * u, bw * 0.45, 5 * u);
      if (row) for (let r = 0; r < 7; r++) for (let q = 0; q < 3; q++) { const wy = y + (4 + r * 6.5) * u; if (wy > vy - 8 * u || hash(i * 31 + r * 7 + q * 3) < 0.5) continue; x.fillStyle = hash(i + r * 5 + q) > 0.3 ? '#ffd76e' : '#ff9f5a'; x.fillRect(a + bw * (0.16 + 0.27 * q), wy, Math.max(1, 3 * u), Math.max(1.2, 3.4 * u)); } } }
    /* a line of far trees */
for (const [row, c, gp, m] of [[0, blend(C.trees, C.back, 0.5), 8, 1.3], [1, C.trees, 9, 1]]) { x.fillStyle = c; x.beginPath(); x.moveTo(-20, vy + 1); for (let i = Math.floor(-go / (gp * u)) - 2; i * gp * u + go < w + 20; i++) { const a = i * gp * u + go, z = (7 + 10 * hash(i + 900 + row * 70)) * u * m, H = gp * u; if (hash(i + 300 + row * 31) > 0.36) for (const [q, y] of [[0, 0.3], [0.2, 0.42], [0.17, 0.46], [0.34, 0.7], [0.31, 0.74], [0.5, 1.08], [0.69, 0.74], [0.66, 0.7], [0.83, 0.46], [0.8, 0.42], [1, 0.3]]) x.lineTo(a + q * H, vy - y * z); else for (const [q, y] of [[0, 0.3], [0.08, 0.52], [0.24, 0.7], [0.45, 0.78], [0.68, 0.72], [0.9, 0.54], [1, 0.3]]) x.lineTo(a + q * H, vy - y * z); } x.lineTo(w + 20, vy + 1); x.closePath(); x.fill(); }
  }
  /* a tree standing at p, k its scale: a fir or a leafy one, with snow on it in winter. id picks its shape, and far (0 to 1) fades it toward the line of trees on the horizon.
     Each one is drawn once, at a few sizes, and kept: the moon lights it from the left, and it throws a shadow on the ground to its right */
  const blend = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join(''), KEPT = {}, SIZES = [0.16, 0.3, 0.55, 1, 1.8, 3.2], TW = 76, TH = 122, TB = 12;
  function tree(x, p, k, kind, o, id = 0, far = 0) {
    if (k < 0.05) return; const m = x.getTransform ? x.getTransform() : { a: 1, b: 0 }, z = k * Math.hypot(m.a, m.b), n = Math.max(0, SIZES.findIndex(v => v >= z * 0.85)), size = z > 3.2 / 0.85 ? 5 : n, haze = Math.round(Math.max(0, Math.min(1, far)) * 8), kin = o.snow ? 'snow' : o.ice ? 'ice' : 'wet', key = [kin, kind ? 1 : 0, id % 4, size, haze].join();
    const c = KEPT[key] || (KEPT[key] = grow(kind, o, id % 4, SIZES[size], haze / 8)); x.drawImage(c, p[0] - TW * k, p[1] - (TH - TB) * k, 2 * TW * k, TH * k);
  }
  function grow(kind, o, id, S, haze) {
    const cv = document.createElement('canvas'); cv.width = Math.ceil(2 * TW * S); cv.height = Math.ceil(TH * S); const x = cv.getContext('2d'), look1 = look(o), [mid, dark] = look1.leaf, light = blend(mid, o.snow ? '#a9cfd0' : o.ice ? '#9be3dc' : '#b4e08a', o.snow ? 0.3 : 0.34), deep = blend(dark, '#0a1626', 0.42), rim = blend(dark, '#060d18', 0.72), white = '#f4f9fc', shade = '#b4c9da', fine = S > 0.25, e = Math.max(1.5, 0.75 / S), R = i => hash(i * 1.7 + id * 37.3 + (kind ? 5 : 91));
    x.scale(cv.width / (2 * TW), cv.height / TH); x.translate(TW, TH - TB); x.scale(1, -1); x.lineJoin = x.lineCap = 'round';
    const shape = (q, c, edge) => { x.beginPath(); q.forEach((v, i) => i ? x.lineTo(v[0], v[1]) : x.moveTo(v[0], v[1])); x.closePath(); if (edge) { x.strokeStyle = edge; x.lineWidth = 2 * e; x.stroke(); } if (c) { x.fillStyle = c; x.fill(); } }, dot = (a, b, r, c, ry = r) => { x.beginPath(); x.ellipse(a, b, r, ry, 0, 0, TAU); x.fillStyle = c; x.fill(); }, stroke = (q, c, w) => { x.beginPath(); x.moveTo(q[0][0], q[0][1]); q.length > 2 ? x.quadraticCurveTo(q[1][0], q[1][1], q[2][0], q[2][1]) : x.lineTo(q[1][0], q[1][1]); x.strokeStyle = c; x.lineWidth = w; x.stroke(); };
    /* its shadow lies on the ground, away from the moon */
    { const w = kind ? 30 : 32; for (const [a, r, c] of [[13, 1.15, 'rgba(5,14,26,.16)'], [9, 0.9, 'rgba(5,14,26,.24)'], [4, 0.5, 'rgba(5,14,26,.3)']]) dot(a, -1.5, w * r, c, 7.2 * r); }
    const bark = blend('#6b4a33', look1.trees, 0.18), barkD = blend(bark, '#0a1222', 0.45), barkL = blend(bark, '#d9b48c', 0.3), tall = kind ? 24 : 40, tw = kind ? 3.6 : 4.4, trunk = [[-tw - 3.6, -1.6], [-tw - 0.6, 2.5], [-tw + 0.4, 10], [-tw * 0.72, tall], [tw * 0.72, tall], [tw - 0.4, 10], [tw + 0.8, 2.5], [tw + 4, -1.8], [1.4, -0.4]];
    shape(trunk, bark, rim); shape([[0.6, -0.6], [0.9, 12], [0.4, tall], [tw * 0.72, tall], [tw - 0.4, 10], [tw + 0.8, 2.5], [tw + 4, -1.8]], barkD); if (fine) { stroke([[-tw * 0.55, 4], [-tw * 0.4, tall * 0.6]], barkL, 1); stroke([[-0.6, 3], [-0.3, 11]], barkD, 0.8); }
    if (kind) {
      /* a fir: rings of drooping boughs, each one over the one below it */
      const top = 100 + 6 * R(1), N = 6 + (id % 2), wide = 25 + 6 * R(2), lean = (R(3) - 0.5) * 3;
      for (let i = 0; i < N; i++) {
        const q = i / N, y0 = 15 + (top - 15) * (q ** 0.94) * 0.93, r = wide * (1 - q * 0.86) * (0.93 + 0.14 * R(i + 10)), y1 = Math.min(top, y0 + 17 + 15 * (1 - q)), cx = lean * q, last = i === N - 1, tips = Math.max(2, Math.round(7 - 4.4 * q)), L = [[cx, last ? top + 2 : y1]], low = [];
        for (let j = 1; j <= 4; j++) { const s = j / 4; L.push([cx - r * s ** 1.35, (last ? top + 2 : y1) + (y0 - (last ? top + 2 : y1)) * s ** 0.9]); }
        for (let j = 0; j <= tips; j++) { const s = -1 + 2 * j / tips, sag = 5.5 * (1 - q * 0.6) * (1 - s * s), a = cx + r * s, b = y0 - sag - 2.2 * R(i * 9 + j + 20); low.push([a, b]); if (j < tips) { const s2 = s + 1 / tips; low.push([cx + r * s2, y0 - 5.5 * (1 - q * 0.6) * (1 - s2 * s2) + 3.6 + 2 * R(i * 7 + j)]); } }
        const right = L.slice(1).reverse().map(v => [2 * cx - v[0], v[1]]), all = [...L, ...low, ...right]; shape(all, mid, rim); x.save(); shape(all); x.clip();
        /* the side away from the moon, with a ragged edge */
        const ed = []; for (let j = 0; j <= 5; j++) ed.push([cx + r * (0.06 + 0.26 * j / 5) + (j % 2 ? 2.6 : -1.2), y1 + (y0 - 9 - y1) * j / 5]); shape([[cx, y1 + 4], ...ed, [cx + r + 4, y0 - 12], [cx + r + 4, y1 + 4]], dark); shape([[cx + r * 0.62, y1 + 3], [cx + r * 0.5, (y0 + y1) / 2], [cx + r * 0.72, y0 - 9], [cx + r + 5, y0 - 9], [cx + r + 5, y1 + 3]], deep);
        /* the boughs themselves */
        if (fine) { for (let j = 0; j < 4 + tips; j++) { const s = -0.92 + 1.7 * R(i * 13 + j + 40), t = 0.25 + 0.6 * R(i * 17 + j + 60), a = cx + r * s * t, b = y1 + (y0 - y1) * t; stroke([[a, b], [a + 3.2 * s, b - 1.6], [a + 5.4 * s, b - 5.4]], s < -0.08 ? light : s < 0.3 ? dark : rim, 1.5); } stroke([L[1], L[2], L[4]], light, 1.5); }
        else shape([L[0], L[2], L[4], [cx - r * 0.5, y0]], light);
        x.restore();
        if (o.snow) { /* snow lies on the boughs, thicker on the wind's side */
          const lay = low.filter((v, j) => j % 2 === 0), top1 = v => [cx + (v[0] - cx) * 0.9, v[1] + 3.4]; for (const [dy, c] of [[-1.7, shade], [0, white]]) for (let j = 0; j < lay.length; j++) { if (R(i * 3 + j + 7) < 0.16) continue; const s = (lay[j][0] - cx) / r, v = top1(lay[j]), w = r / tips * (s < 0.25 ? 1.12 : 0.74), h = (4.6 + 1.8 * R(i * 5 + j + 80)) * (1 - 0.4 * q), t = -0.5 * s; x.beginPath(); x.moveTo(v[0] - w, v[1] + dy + w * t - 1); x.quadraticCurveTo(v[0] - w * 0.6, v[1] + dy + h + w * t * 0.4, v[0], v[1] + dy + h); x.quadraticCurveTo(v[0] + w * 0.6, v[1] + dy + h - w * t * 0.4, v[0] + w, v[1] + dy - w * t - 1); x.quadraticCurveTo(v[0] + w * 0.4, v[1] + dy + 1.6, v[0], v[1] + dy - 1.4); x.quadraticCurveTo(v[0] - w * 0.4, v[1] + dy + 1.6, v[0] - w, v[1] + dy + w * t - 1); x.fillStyle = c; x.fill(); }
          if (last) shape([[cx - 4.6, top - 9], [cx - 1.6, top - 7], [cx + 1, top - 9.5], [cx + 3.6, top - 8.5], [cx, top + 2.6]], white);
        }
        if (o.ice && fine) for (const v of low.filter((v, j) => j % 2 === 0)) stroke([v, [v[0], v[1] + 3.4]], v[0] < cx ? '#d5f6f2' : '#7dbfc2', 1.3);
      }
    } else {
      /* a leafy one: its branches carry clumps of leaves */
      const g = [1, 0.92, 1.06, 0.98][id], up = [1, 1.08, 0.95, 1.03][id], clumps = [[-19, 44, 13], [19, 43, 13], [-9, 38, 12], [9, 37, 12], [-24, 57, 12], [23, 56, 13], [-14, 69, 14], [13, 70, 14], [0, 56, 19], [-1, 82, 13]].map(([a, b, r], i) => [a * g + 5 * (R(i + 4) - 0.5), 37 + (b - 37) * up + 7 * (R(i + 24) - 0.5), r * (0.93 + 0.16 * R(i + 44))]), edge = [];
      for (const s of [-1, 1]) stroke([[0, 26], [s * 6, 34], [s * 15, 46]], rim, 4.6 + e), stroke([[0, 26], [s * 6, 34], [s * 15, 46]], s < 0 ? bark : barkD, 3.6);
      clumps.forEach(([a, b, r], i) => { for (let j = 0; j < 9; j++) { const t = (j + 0.6 * R(i * 11 + j)) * TAU / 9; edge.push([a + r * Math.cos(t), b + r * Math.sin(t), 2.9 + 1.7 * R(i * 3 + j + 9)]); } }); const all = [...clumps, ...edge]; for (const [a, b, r] of all) dot(a, b, r + e, rim); for (const [a, b, r] of all) dot(a, b, r, deep);
      x.save(); x.beginPath(); for (const [a, b, r] of all) { x.moveTo(a + r, b); x.arc(a, b, r, 0, TAU); } x.clip();
      const by = clumps.slice().sort((p, q) => p[1] - q[1]); for (const [a, b, r] of by) { dot(a - r * 0.06, b + r * 0.1, r * 0.97, a > 12 ? dark : blend(dark, mid, 0.35)); dot(a - r * 0.18, b + r * 0.24, r * 0.78, a > 14 ? blend(mid, dark, 0.45) : mid); if (a < 16) dot(a - r * 0.32, b + r * 0.42, r * (a < 0 ? 0.5 : 0.36), blend(mid, light, a < 0 ? 0.75 : 0.45)); }
      if (fine) by.forEach(([a, b, r], i) => { for (let j = 0; j < 7; j++) { const t = TAU * R(i * 19 + j + 100), d = r * (0.25 + 0.65 * R(i * 23 + j + 130)), u = a + d * Math.cos(t), v = b + d * Math.sin(t), lit = -(u - a) + (v - b) * 1.3 > 0; x.beginPath(); x.ellipse(u, v, 2.5, 1.5, t, 0, TAU); x.fillStyle = lit ? a < 14 ? light : mid : deep; x.fill(); } });
      if (o.snow) by.forEach(([a, b, r], i) => { if (b < 41) return; for (const [dy, c] of [[-2, shade], [0, white]]) { const w = r * 0.95, y = b + r * 0.42 + dy, h = r * 0.62; x.beginPath(); x.moveTo(a - w, y); x.bezierCurveTo(a - w * 0.8, y + h, a - w * 0.3, y + h * 1.15, a, y + h * 1.12); x.bezierCurveTo(a + w * 0.4, y + h * 1.1, a + w * 0.8, y + h * 0.8, a + w * 0.92, y + 1); for (let j = 0; j < 4; j++) { const u = a + w * (0.92 - 1.92 * (j + 1) / 4), m = a + w * (0.92 - 1.92 * (j + 0.5) / 4); x.quadraticCurveTo(m, y - r * (0.12 + 0.34 * R(i * 5 + j + 60)), u, y + (j === 3 ? 0 : r * 0.14)); } x.fillStyle = c; x.fill(); } });
      if (o.ice && fine) by.forEach(([a, b, r], i) => { for (let j = 0; j < 3; j++) dot(a - r * (0.1 + 0.6 * R(i + j * 7 + 5)), b + r * (0.2 + 0.6 * R(i * 3 + j + 5)), 1.1, '#d5f6f2'); }); x.restore();
    }
    /* blades of grass, or snow, close over the foot of the trunk */
    if (o.snow) { dot(0, -1.8, 11, shade, 2.6); dot(-0.6, -1, 10, '#dce7ef', 2.3); } else if (fine) for (let j = 0; j < 9; j++) { const a = -10 + 20 * j / 8 + 2 * R(j + 200), h = 3 + 3.6 * R(j + 210); stroke([[a, -2.4], [a + (R(j + 220) - 0.5) * 4, h - 1.4]], j % 3 ? blend(look1.grass, '#0a1626', 0.25) : blend(look1.grass, light, 0.4), 1.4); }
    if (haze) { x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-atop'; x.globalAlpha = 0.72 * haze; x.fillStyle = look1.trees; x.fillRect(0, 0, cv.width, cv.height); }
    return cv;
  }
  /* the customer's house with the customer in front. mood: 0 waiting, 1 happy, -1 not. own: draws the right way round */
  function house(x, p, k, mood, o) {
    x.save(); x.translate(p[0], p[1]); x.scale(k, k); const W = 2.2, sn = o.snow;
    box(x, 34, -128, 14, 34, 0, '#a4553f', INK, W); poly(x, [[-58, 0], [-58, -70], [58, -70], [58, 0]], '#f0c66b', INK, W); for (const y of [-16, -32, -48, -64]) line(x, [[-56, y], [56, y]], '#d9a94e', 1.4); poly(x, [[-70, -68], [0, -122], [70, -68]], '#c2453f', INK, W); poly(x, [[8, -112], [62, -71], [10, -71]], '#a13733'); if (sn) poly(x, [[-70, -68], [0, -122], [70, -68], [56, -66], [40, -74], [22, -78], [0, -96], [-24, -78], [-42, -76], [-56, -65]], '#f5f9fc', INK, 1.4);
    for (const a of [-46, 22]) { box(x, a, -54, 24, 24, 1.5, '#ffe58a', INK, W); line(x, [[a + 12, -54], [a + 12, -30]], INK, 1.5); line(x, [[a, -42], [a + 24, -42]], INK, 1.5); } box(x, -12, -48, 24, 48, 2, '#7a4a2e', INK, W); x.fillStyle = '#ffd23f'; x.beginPath(); x.arc(6, -23, 2.2, 0, TAU); x.fill(); box(x, -20, -5, 40, 6, 1, '#9aa5b8', INK, 1.6);
    /* the customer, out by the road */
    x.translate(-84, 6); const hop = mood > 0 ? -5 * Math.abs(Math.sin((o.t || 0) * 6)) : 0, S = '#e3ab7c'; x.fillStyle = 'rgba(6,10,20,.3)'; x.beginPath(); x.ellipse(0, 1, 15, 3.5, 0, 0, TAU); x.fill(); x.translate(0, hop);
    const limb = (q, c, z) => { line(x, q, INK, z + 3); line(x, q, c, z); }; limb([[-4, -26], [-5, -3]], '#35508c', 6); limb([[4, -26], [5, -3]], '#35508c', 6); for (const a of [-6, 6]) box(x, a - 5, -4, 10, 5, 2, '#f3f5f9', INK, 1.4);
    if (mood > 0) { limb([[-8, -46], [-17, -58], [-14, -70]], '#8b5fd0', 5); limb([[8, -46], [17, -58], [14, -70]], '#8b5fd0', 5); } else if (!mood) { limb([[-8, -46], [-13, -36], [-12, -27]], '#8b5fd0', 5); limb([[8, -46], [15, -52], [13, -63]], '#8b5fd0', 5); }
    poly(x, [[-9, -50], [9, -50], [8, -25], [-8, -25]], '#8b5fd0', INK, 1.8); if (mood < 0) { limb([[-9, -46], [-12, -38], [5, -36]], '#8b5fd0', 5); limb([[9, -46], [12, -37], [-4, -40]], '#8b5fd0', 5); }
    for (const [a, y] of mood > 0 ? [[-14, -72], [14, -72]] : mood < 0 ? [[7, -36], [-6, -40.5]] : [[-12, -25], [13, -65]]) { x.beginPath(); x.arc(a, y, 3.6, 0, TAU); x.fillStyle = S; x.fill(); x.strokeStyle = INK; x.lineWidth = 1.4; x.stroke(); }
    x.beginPath(); x.arc(0, -61, 10, 0, TAU); x.fillStyle = S; x.fill(); x.strokeStyle = INK; x.lineWidth = 1.8; x.stroke(); poly(x, [[-10.5, -60], [-11, -68], [-5, -74], [4, -74], [11, -68], [10.5, -61], [7, -66], [0, -68], [-7, -66]], '#4a2c1c', INK, 1.4); x.fillStyle = INK; for (const a of [-3.6, 3.6]) { x.beginPath(); x.arc(a, -61, 1.4, 0, TAU); x.fill(); } x.strokeStyle = INK; x.lineWidth = 1.5; x.beginPath(); if (mood > 0) { x.arc(0, -58, 4, 0.15, Math.PI - 0.15); x.closePath(); x.fillStyle = '#fff'; x.fill(); } else if (mood < 0) x.arc(0, -52.5, 3.4, Math.PI + 0.4, -0.4); else { x.moveTo(-2.5, -55.5); x.lineTo(2.5, -55.5); } x.stroke(); if (mood < 0) { line(x, [[-6, -65.5], [-2, -63.8]], INK, 1.5); line(x, [[6, -65.5], [2, -63.8]], INK, 1.5); }
    x.restore();
  }
  /* rain or snow over the view */
  /* the warning sign before a curve: a yellow diamond with a bent arrow, and the curve's number under it */
  function post(x, p, k, dir, n) {
    if (k < 0.04) return; x.save(); x.translate(p[0], p[1]); x.scale(k, k); x.lineJoin = 'round'; line(x, [[0, 0], [0, -62]], INK, 8.5); line(x, [[0, 0], [0, -62]], '#9aa8bd', 5); const m = 1.7; box(x, -17, -64, 34, 25, 4, '#fff', INK, 2.4); x.fillStyle = INK; x.font = '900 20px "Hanken Grotesk",system-ui,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(n, 0, -50.5);
    x.translate(0, -94); x.scale(dir * m, m); poly(x, [[0, -20], [20, 0], [0, 20], [-20, 0]], '#f5c63c', INK, 2.6); line(x, [[4.5, 10.5], [4.5, 3], [2.6, -1.6], [-2.6, -3.6]], INK, 4); poly(x, [[-11.5, -3.6], [-2.6, -10], [-2.6, 2.8]], INK); x.restore();
  }
  function weather(x, o) {
    if (!o.wet && !o.snow || !o.pizza) return; const { w, h, nar } = o, t = o.t || 0, n = nar ? 34 : 70, H = o.floor; x.save(); x.beginPath(); x.rect(0, 0, w, h); x.clip();
    if (o.wet) { x.strokeStyle = 'rgba(190,215,245,.42)'; x.lineWidth = nar ? 1 : 1.4; x.beginPath(); for (let i = 0; i < n; i++) { const v = 1.5 + hash(i), y = ((hash(i + 20) + t * v) % 1) * (H + 30) - 20, a = hash(i + 60 + Math.floor(hash(i + 20) + t * v)) * w * 1.1, l = (nar ? 8 : 14) * (0.7 + 0.5 * hash(i)); x.moveTo(a, y); x.lineTo(a - l * 0.22, y + l); } x.stroke(); }
    else { x.fillStyle = '#fff'; for (let i = 0; i < n; i++) { const v = 0.09 + 0.07 * hash(i), u = hash(i + 20) + t * v, y = (u % 1) * (H + 12) - 6, a = (hash(i + 60 + Math.floor(u)) * w * 1.1 + 12 * Math.sin(t * 1.2 + i) + w) % w; x.beginPath(); x.arc(a, y, (1.1 + 1.5 * hash(i + 5)) * (nar ? 0.7 : 1), 0, TAU); x.fill(); } }
    x.restore();
  }

  /* ---- what lies on the road: pools of rain, packed snow or glossy sheets of ice, each with its own outline.
     plot() is one of them, number i along the road: where it lies (z ahead of its place i * gap, d across from the middle) and whether a wheel is on it */
  const COVER = { wet: 720, ice: 720, snow: 400, long: 700 }, kindOf = o => o.snow ? 'snow' : o.ice ? 'ice' : 'wet', puff = (x, q, c) => { const n = q.length, m = i => [(q[i % n][0] + q[(i + 1) % n][0]) / 2, (q[i % n][1] + q[(i + 1) % n][1]) / 2]; x.beginPath(); x.moveTo(...m(0)); for (let i = 1; i <= n; i++) x.quadraticCurveTo(q[i % n][0], q[i % n][1], ...m(i)); x.closePath(); if (c) { x.fillStyle = c; x.fill(); } };
  const round = v => Math.sign(v) * Math.abs(v) ** 0.75;
  function plot(kind, i, u, L) {
    const h = n => hash(i * 7.3 + n), snow = kind === 'snow', side = i % 2 ? 1 : -1, len = (snow ? 95 + 95 * h(1) : 190 + 60 * h(1)) * u, mid = len + (snow ? 170 * h(7) * u : 0);
    /* across the lanes, always between the yellow and the white line */
    const wd = L * (snow ? 0.11 + 0.1 * h(2) : 0.17 + 0.03 * h(2)), d0 = snow ? (0.33 * L - wd) * (2 * h(3) - 1) : side * L * (0.13 + 0.03 * h(3)), a1 = h(4) * TAU, a2 = h(5) * TAU, a3 = h(6) * TAU;
    const rim = t => 1 - 0.3 + 0.15 * Math.sin(2 * t + a1) + 0.1 * Math.sin(3 * t + a2) + (kind === 'wet' ? 0.11 * Math.sin(4 * t + a3) + 0.07 * Math.sin(7 * t + a1) : 0.05 * Math.sin(5 * t + a3));
    return { len, mid, wd, d0, rim, on(d, z) { const p = (d - d0) / wd, q = (z - mid) / len, X = Math.sign(p) * Math.abs(p) ** (4 / 3), Y = Math.sign(q) * Math.abs(q) ** (4 / 3); return Math.hypot(X, Y) ** 0.75 < rim(Math.atan2(Y, X)); } };
  }
  /* is there something of this kind under the point d across and z along the road? */
  const under = (o, d, z, u, L) => { const kind = kindOf(o), gap = COVER[kind] * u, n = Math.floor(z / gap); for (const i of [n, n - 1]) if (plot(kind, i, u, L).on(d, z - i * gap)) return true; return false; };

  /* ---- where the car has been. m.p holds [z, d]: how far along the road its back was and how far across, both in pixels of the road.
     Every tire's path follows from it: the front tires run m.F ahead of the back ones, so in a slide they leave paths of their own */
  function roll(m, z, d, F, half, tire) { const p = m.p || (m.p = []), n = p.length, e = p[n - 1]; if (n && (z < e[0] - 1 || z > e[0] + 400)) p.length = 0; if (!p.length || z > p[p.length - 1][0] + 5) p.push([z, d]); else if (n > 1) p[p.length - 1][1] = d; else p[0][1] = d; m.z = z; m.d = d; m.F = F; m.half = half; m.tire = tire; while (p.length > 2 && p[1][0] < z - 1100) p.shift(); return m; }
  const across = (m, z) => { const p = m.p; if (!p || !p.length || z < p[0][0] - 1 || z > m.z + 1) return null; if (z >= p[p.length - 1][0]) return m.d; let i = p.length - 1; while (i && p[i - 1][0] > z) i--; if (!i) return p[0][1]; const a = p[i - 1], b = p[i]; return a[1] + (b[1] - a[1]) * (z - a[0]) / Math.max(0.01, b[0] - a[0]); };
  /* the paths of the four tires between the places z0 and z1 along the road */
  function paths(m, z0, z1, step) {
    const out = []; if (!m || !m.p) return out; for (const front of [1, 0]) for (const sd of [-1, 1]) { const f = front ? m.F : 0, q = [], a = Math.max(z0, m.p[0][0] + f), b = Math.min(z1, m.z + f); let apart = front; for (let z = a; ; z = Math.min(b, z + step)) { if (z > b) break; const d = across(m, z - f); if (d === null) break; if (!front) { const g = across(m, z - m.F); if (g === null || Math.abs(g - d) > 0.35 * m.tire) apart = 1; } q.push([z, d + sd * m.half]); if (z >= b) break; } if (q.length > 1 && apart) out.push({ q, sd, front }); }
    return out;
  }
  /* pressed grooves with the marks of the treads. pt takes the place across and the place along the road */
  function tracks(x, m, pt, z0, z1, u) {
    for (const { q } of paths(m, z0, z1, 16 * u)) {
      const w = m.tire; poly(x, [...q.map(p => pt(p[1] - w, p[0])), ...q.slice().reverse().map(p => pt(p[1] + w, p[0]))], '#93a5b7'); for (const g of [-1, 1]) line(x, q.map(p => pt(p[1] + g * w, p[0])), '#b9c7d4', Math.max(0.5, 1.6 * u * pt(...q[0].slice().reverse())[2]));
      const gp = 15 * u, a = q[0][0], b = q[q.length - 1][0]; x.beginPath(); for (let z = Math.ceil(a / gp) * gp, j = 0; z < b - 6 * u; z += gp) { while (j < q.length - 2 && q[j + 1][0] < z) j++; const c = q[j][1] + (q[j + 1][1] - q[j][1]) * (z - q[j][0]) / Math.max(0.01, q[j + 1][0] - q[j][0]), A = pt(c - w * 0.72, z), B = pt(c, z + 6 * u), E = pt(c + w * 0.72, z); x.moveTo(A[0], A[1]); x.lineTo(B[0], B[1]); x.lineTo(E[0], E[1]); } x.strokeStyle = '#64788e'; x.lineWidth = Math.max(0.6, 2.2 * u * pt(...q[0].slice().reverse())[2]); x.lineJoin = 'round'; x.stroke();
    }
  }
  /* cracks spread from the places where a tire pressed on the ice, a moment after it got there */
  function cracks(x, m, pt, z0, z1, u, on) {
    const gp = 58 * u; x.lineCap = x.lineJoin = 'round'; for (const { q, sd, front } of paths(m, z0, z1, 12 * u)) {
      const at = z => { let j = 0; while (j < q.length - 2 && q[j + 1][0] < z) j++; return q[j][1] + (q[j + 1][1] - q[j][1]) * (z - q[j][0]) / Math.max(0.01, q[j + 1][0] - q[j][0]); }, b = q[q.length - 1][0], tip = m.z + (front ? m.F : 0), seg = []; let old = null;
      for (let n = Math.ceil(q[0][0] / gp - 1); n * gp < b + gp; n++) { const id = n * 5.7 + sd * 31 + front * 13, z = (n + 0.5 * hash(id)) * gp; if (z < q[0][0] || z > b) continue; const c = at(z) + (hash(id + 1) - 0.5) * m.tire * 1.2, grow = Math.min(1, (tip - z) / (60 * u)); if (!on(c, z)) { old = null; continue; }
        if (old) { const e = [(old[0] + c) / 2 + (hash(id + 2) - 0.5) * 16 * u, (old[1] + z) / 2]; seg.push([old, e, [c, z]]); } old = [c, z];
        const N = 4 + (hash(id + 3) > 0.5), t0 = hash(id + 4) * TAU; for (let i = 0; i < N; i++) { const t = t0 + (i + 0.5 * hash(id + 5 + i)) * TAU / N, l = (24 + 46 * hash(id + 11 + i)) * u * grow, t2 = t + (hash(id + 17 + i) - 0.5) * 1.3, p = [c + l * 0.55 * Math.cos(t), z + l * 1.1 * Math.sin(t)], e = [p[0] + l * 0.5 * Math.cos(t2), p[1] + l * Math.sin(t2)]; seg.push([[c, z], p, e]); if (i % 2) seg.push([p, [p[0] + l * 0.35 * Math.cos(t2 + 1.2), p[1] + l * 0.7 * Math.sin(t2 + 1.2)]]); } }
      if (!seg.length) continue; const k = pt(...q[q.length >> 1].slice().reverse())[2] * u, P = seg.map(g => g.map(v => pt(v[0], v[1]))); for (const [c, w, dy] of [['rgba(255,255,255,.85)', 1.6, 1.3], ['#3f7698', 1.9, 0]]) { x.beginPath(); for (const g of P) g.forEach((p, i) => i ? x.lineTo(p[0], p[1] + dy * k) : x.moveTo(p[0], p[1] + dy * k)); x.strokeStyle = c; x.lineWidth = Math.max(0.6, w * k); x.stroke(); }
    }
  }

  /* pt(d, s) is the point d across from the middle of the road and s ahead, in the plane of the road, so that everything follows the curve and the bank */
  function cover(x, o, pt, s, i, u, L) {
    const kind = kindOf(o), pl = plot(kind, i, u, L), { len, wd, d0, rim } = pl, mid = s + pl.mid, P = (d, z) => pt(d, Math.max(0, z)), shape = (z, ds = 0) => Array.from({ length: 30 }, (_, j) => { const t = j * TAU / 30, q = rim(t) * z; return P(d0 + wd * q * round(Math.cos(t)), mid + ds * u + len * q * round(Math.sin(t))); }), inside = (a, b) => P(d0 + wd * a, mid + len * b), near = P(d0, mid)[2] > 0.24, k = P(d0, mid)[2] * u;
    if (mid + len * 1.2 < 0) return;
    /* what the tires did here, kept inside the outline */
    const m = o.marks, z0 = o.run, lo = Math.max(z0, z0 + mid - len * 1.05), hi = z0 + mid + len * 1.05, press = go => { if (!m || !m.p || lo > m.z + m.F || hi < m.p[0][0]) return; x.save(); puff(x, shape(1)); x.clip(); go((d, z) => P(d, z - z0)); x.restore(); };
    if (kind === 'wet') {
      puff(x, shape(1.09), '#1b2538'); const q = shape(1), y = q.map(p => p[1]), g = x.createLinearGradient(0, Math.min(...y), 0, Math.max(...y) + 0.1); g.addColorStop(0, '#8d7ba8'); g.addColorStop(0.45, '#566c9c'); g.addColorStop(1, '#35577f'); puff(x, q, g);
      if (!near) return; /* light along the far rim, and two streaks of sky on the water */ const e = []; for (let j = 0; j <= 10; j++) { const t = 0.5 + 2.1 * j / 10, z = rim(t) * 0.93; if (mid + len * z * round(Math.sin(t)) > 0) e.push(inside(z * round(Math.cos(t)), z * round(Math.sin(t)))); } if (e.length > 1) line(x, e, 'rgba(214,226,245,.6)', Math.max(0.7, 1.9 * k));
      for (const [a, b, c] of [[-0.4, 0.05, 0.3], [-0.12, 0.36, 0.02], [-0.44, -0.1, -0.3]]) if (mid + len * c > 0) line(x, [inside(a, c), inside(b, c)], 'rgba(227,236,250,.6)', Math.max(0.6, 2.2 * k));
      /* the water that the tires pushed aside */
      press(at => { for (const { q: p } of paths(m, lo, hi, 16 * u)) for (const [g, c, w] of [[-1.25, 'rgba(222,234,252,.75)', 2.4], [1.25, 'rgba(222,234,252,.75)', 2.4], [0, 'rgba(27,45,78,.5)', 7]]) line(x, p.map(v => at(v[1] + g * m.tire, v[0])), c, Math.max(0.6, w * u * at(p[0][1], p[0][0])[2])); });
    } else if (kind === 'snow') { puff(x, shape(1.05, -7), '#7f91a5'); puff(x, shape(1), '#eef4f9'); if (near) press(at => tracks(x, m, at, lo, hi, u)); }
    else {
      puff(x, shape(1.07), '#5c93b3'); puff(x, shape(1), '#a6d2e6'); puff(x, shape(0.78, 8), '#bfe1ef'); if (!near) return;
      /* two bars of shine */
      for (const [a, b] of [[-0.42, 0.13], [-0.18, 0.06]]) if (mid - len * 0.2 > 0) poly(x, [inside(a, -0.2), inside(a + b, -0.2), inside(a + b + 0.2, 0.36), inside(a + 0.2, 0.36)], '#fff');
      press(at => cracks(x, m, at, lo, hi, u, (d, z) => pl.on(d, z - z0 - s)));
    }
  }
  /* a pool on the land beside the road, frozen over. pt(d, z) gives its place on the picture from d beside the road and z along it */
  const pool = (x, pt, d, z, i, u) => { const R = (17 + 13 * hash(i + 3)) * u, l = (55 + 45 * hash(i + 9)) * u, ring = (m, a, b) => Array.from({ length: 10 }, (_, j) => { const q = j * TAU / 10, r = m * (0.82 + 0.36 * hash(i * 5 + j)); return pt(d + a * u + Math.cos(q) * R * r, z + b * u + Math.sin(q) * l * r); }); puff(x, ring(1.16, 0, 0), '#b4d5de'); puff(x, ring(1, 0, 0), '#5f94b0'); puff(x, ring(0.52, -4, 14), '#8fc3da'); };

  /* snow blown against the edges of the road: how far it reaches in at the distance z along the road, as a share of the road's width */
  const drift = (z, s) => 0.052 + 0.034 * Math.min(1, 700 / (s + 1)) * (Math.sin(z / 97) * 0.6 + Math.sin(z / 41 + 2) * 0.4);

  function trip(x, o) {
    const { w, h, floor, L, nar, ice, wet, snow, run, path, cx, vx } = o, { vy, D } = eye(o), u = nar ? 0.55 : 1, C = look(o), sm = v => v <= 0 ? 0 : v >= 1 ? 1 : v * v * (3 - 2 * v);
    /* follow the road ahead: where its middle is, which way it heads and how it is banked */
    const lim = o.lim || 1.25, bend = F => { const q = F < 0 ? lim : 1.25; return q * Math.tanh(F / q); };
    const S = path.s, A = [], K = path.k, B = path.tilt; let X = 0, Z = 0, F = 0; for (let j = 0; j < S.length; j++) { if (j) { const d = S[j] - S[j - 1], m = (K[j] + K[j - 1]) / 2 * d; /* the view never turns past the side, so the far end of the road is always there to see */ const g = bend(F + m / 2); X -= Math.sin(g) * d; Z += Math.cos(g) * d; F += m; } const g = bend(F); A.push({ s: S[j], X, Z, c: Math.cos(g), n: Math.sin(g), b: B[j], sb: Math.sin(B[j]), cb: Math.cos(B[j]), H: L / 2 * Math.abs(Math.sin(B[j])) }); }
    const far = A[A.length - 1].s, last = A.length - 1; let hint = 0; const at = s => { if (A[hint].s > s) hint = 0; while (hint < last - 1 && A[hint + 1].s < s) hint++; const p = A[hint], q = A[hint + 1], t = Math.max(0, Math.min(1, (s - p.s) / (q.s - p.s))), r = {}; for (const k in p) r[k] = p[k] + (q[k] - p[k]) * t; return r; };
    const eyeTo = (Xw, Y, Zw) => { const k = D / (D + Math.max(-D * 0.4, Zw)); return [vx + (cx + Xw - vx) * k, vy + (floor - Y - vy) * k, k]; }, land = (a, d, Y = 0) => eyeTo(a.X + d * a.c, Y, a.Z + d * a.n), deck = (a, d, Y = 0) => land(a, d * a.cb, a.H + d * a.sb + Y);
    x.save(); x.beginPath(); x.rect(0, 0, w, h); x.clip(); skyline(x, o, vy, u); x.fillStyle = C.grass; x.fillRect(0, vy, w, h - vy);
    for (const sd of [-1, 1]) for (const [p, q] of [[95, 150], [215, 300], [400, 560], [760, 1000]]) poly(x, [...A.map(a => land(a, sd * (L / 2 + p * u))), ...A.slice().reverse().map(a => land(a, sd * (L / 2 + q * u)))], C.stripe);
    const E = L / 2, cr = nar ? 12 : 18, tone = snow ? { base: '#9aabbc', worn: '#74859a', seam: '#8595a7', lip: '#e4ecf3', skirt: '#c6d3de' } : ice ? { base: '#6d9fbd', worn: '#8bbad3', seam: '#6d9fbd', lip: '#b4d5de', skirt: '#4d7d89' } : { base: '#2e3b50', worn: '#222c3f', seam: '#263145', lip: '#6b6a63', skirt: '#2c5f47' };
    const bands = snow ? [] : ice ? [[-0.2, -0.13, tone.worn], [0.13, 0.17, tone.worn]] : [[-0.17, -0.1, tone.worn], [0.1, 0.17, tone.worn], ...(wet ? [[-0.29, -0.24, '#3e5470'], [-0.03, 0.04, '#394c67'], [0.25, 0.28, '#3e5470']] : [])];
    /* things that stay at one place on the road, wherever the car is */
    const list = (gap, from, to, go) => { const k0 = Math.floor(run / gap), s0 = -(run - k0 * gap), out = []; for (let i = 0; i < 160; i++) { const s = s0 + i * gap; if (s > Math.min(far, to)) break; if (s >= from) out.push(go(s, k0 + i)); } return out; };
    const things = [], V = o.veil, clearOf = (X, half) => V ? 1 - V[2] * (1 - sm((V[0] - X - half) / 14)) : 1;
    list(nar ? 170 : 300, 0, 3600, s => { if (!ice) things.push([s, 0, () => { const a = at(s); line(x, [deck(a, -E * 0.88), deck(a, E * 0.88)], tone.seam, Math.max(0.6, 2 * land(a, 0)[2])); }]); });
    list(COVER[kindOf(o)], -COVER.long, 5000, (s, i) => { const pl = plot(kindOf(o), i, 1, L); things.push([Math.max(0, s + pl.mid - pl.len * 1.15), 0, () => cover(x, o, (d, z) => deck(at(z), d), s, i, 1, L)]); });
    if (ice) for (const sd of [-1, 1]) list(nar ? 260 : 430, 0, 3600, (s, i) => { const a = at(s); if (sd * a.sb * L > 6) return; things.push([s + 40, 2, () => pool(x, (d, z) => land(at(Math.max(0, z)), sd * (E + d)), (nar ? 40 : 66) + 20 * u * hash(i + 61), s, i + (sd > 0 ? 40 : 0), u)]); });
    /* trees stand on the ground on both sides; none where the bank is so high that only a treetop would show */
    for (const sd of [-1, 1]) list(nar ? 150 : 250, nar ? 14 : 24, 6000, (s, i) => { const z = hash(i * 2.3 + (sd > 0 ? 77 : 0)), a = at(s), up = sd * a.sb * L; if (up > 50 * u || sd > 0 && ((o.houses || []).some(q => s > q[0] - 330 * u && s < q[0] + 60 * u) || (o.signs || []).some(q => s > q[0] - 420 * u && s < q[0] + 30 * u))) return; const p = land(a, sd * (E + (nar ? 74 : 120) + (nar ? 90 : 170) * z)), k = p[2] * u * (0.95 + 0.5 * hash(i + 40 + sd)) * Math.min(1, (50 * u - up) / (22 * u)); if (k > 0.05) things.push([s, up > 6 ? -1 : 3, () => { const z = k * clearOf(p[0], 26 * k); if (z > 0.04) tree(x, p, z, hash(i + 11 + sd * 5) > 0.42, o, Math.floor(hash(i + 23 + sd * 3) * 4), (0.42 - p[2]) / 0.36); }]); });
    /* the guardrail follows the outer edge of every bank and sinks away where the road is flat */
    const lift = (a, sd) => sm((sd * a.sb * L / (90 * u) - 0.12) / 0.5), hit = o.hit && o.hit.side > 0 ? o.hit.k * 9 * u * Math.min(1, o.hit.t / 0.06) : 0, out = s => hit * Math.max(0, 1 - Math.abs(s - (o.zc || 0)) / (170 * u)) ** 1.5, rail = (a, sd, y, m = 1) => land(a, sd * (E * a.cb + cr * 0.5 + out(a.s) * m), 2 * a.H + y * u * lift(a, sd));
    for (const sd of [-1, 1]) {
      list(nar ? 80 : 140, 0, 4200, s => { const a = at(s); if (lift(a, sd) > 0.05) things.push([s, 1, () => line(x, [rail(a, sd, 0), rail(a, sd, 22)], '#6d7c94', Math.max(0.7, 5 * u * land(a, 0)[2]))]); });
      list(nar ? 320 : 560, nar ? 40 : 70, 9000, s => { const a = at(s), z = lift(a, sd); if (z > 0.05) things.push([s, 2, () => { const p = land(a, sd * (E * a.cb + cr * 0.9), 2 * a.H), k = p[2] * u * z; if (k < 0.05) return; line(x, [p, [p[0], p[1] - 40 * k]], '#8d9ab0', Math.max(0.8, 3 * k)); const bw = 30 * k, bh = 36 * k, b0 = p[1] - 72 * k, c = q => p[0] - sd * (0.5 - q) * -bw; box(x, p[0] - bw / 2, b0, bw, bh, 2 * k, '#f5c63c', '#1a1f2c', Math.max(0.6, 1.4 * k)); poly(x, [[0.62, 0.14], [0.88, 0.14], [0.42, 0.5], [0.88, 0.86], [0.62, 0.86], [0.14, 0.5]].map(([q, r]) => [p[0] + sd * (q - 0.5) * bw, b0 + bh * r]), '#1a1f2c'); }]); });
    }
    for (const [s, dir, n] of o.signs || []) if (s > -40 && s < Math.min(far, 7000)) things.push([s, 3, () => { const a = at(Math.max(0, s)), p = land(a, E + (nar ? 40 : 66)), k = p[2] * u * 1.25; post(x, p, k * clearOf(p[0], 36 * k), dir, n); }]);
    for (const [s, mood] of o.houses || []) if (s > 8 && s < Math.min(far, 9000)) things.push([s, 3, () => { const a = at(s), p = land(a, E + (nar ? 82 : 128)); house(x, p, p[2] * u * 1.35, mood, o); }]);
    things.sort((p, q) => q[0] - p[0] || p[1] - q[1]);
    /* from far to near in pieces, so that a near bank hides what lies behind it */
    const G = 5; let n = 0; for (let j1 = last; j1 > 0; j1 -= G) {
      const j0 = Math.max(0, j1 - G), q = A.slice(j0, Math.min(last, j1 + 1) + 1), back = q.slice().reverse(), strip = (f, g, c) => poly(x, [...q.map(f), ...back.map(g)], c), s0 = j0 ? A[j0].s : -1, mine = []; while (n < things.length && things[n][0] > s0) mine.push(things[n++]);
      for (const t of mine) if (t[1] < 0) t[2]();
      for (const sd of [-1, 1]) { if (q.some(a => sd * a.sb > 0.004)) strip(a => land(a, sd * (E * a.cb + cr), Math.max(0, sd * a.sb) * L), a => land(a, sd * (E * a.cb + cr + Math.max(0, sd * a.sb) * L * 0.35)), tone.skirt); strip(a => land(a, sd * E * a.cb, Math.max(0, sd * a.sb) * L), a => land(a, sd * (E * a.cb + cr), Math.max(0, sd * a.sb) * L), tone.lip); }
      strip(a => deck(a, -E), a => deck(a, E), tone.base); for (const [d0, d1, c] of bands) strip(a => deck(a, d0 * L), a => deck(a, d1 * L), c);
      for (const t of mine) if (t[1] === 0) t[2]();
      strip(a => deck(a, -0.385 * L), a => deck(a, -0.36 * L), '#ffcf3f'); strip(a => deck(a, 0.36 * L), a => deck(a, 0.385 * L), '#f4f7fb');
      if (snow) for (const sd of [-1, 1]) for (const [m, c] of [[0.01, '#7f91a5'], [0, '#f3f8fc']]) strip(a => deck(a, sd * E), a => deck(a, sd * L * (0.5 - m - drift(run + a.s + sd * 400, a.s))), c);
      for (const t of mine) if (t[1] === 1) t[2]();
      for (const sd of [-1, 1]) if (q.some(a => lift(a, sd) > 0.02)) { strip(a => rail(a, sd, 9), a => rail(a, sd, 22, 1.25), '#a9b6c9'); strip(a => rail(a, sd, 14, 1.1), a => rail(a, sd, 16.5, 1.1), '#75849d'); line(x, q.filter(a => lift(a, sd) > 0.02).map(a => rail(a, sd, 22, 1.25)), '#e3eaf4', 1); }
      for (const t of mine) if (t[1] > 1) t[2]();
    }
    if (snow && o.marks && o.marks.p) for (const sd of [-1, 1]) if (paths(o.marks, run, run + 400, 40).some(p => p.q.some(v => sd * v[1] > L * 0.4))) { const q = []; for (let z = 0; z <= 420; z += 20) q.push([z, L * (0.5 - drift(run + z + sd * 400, z))]); x.save(); poly(x, [...q.map(v => deck(at(v[0]), sd * v[1])), ...q.slice().reverse().map(v => deck(at(v[0]), sd * E))], null); x.clip(); tracks(x, o.marks, (d, z) => deck(at(Math.max(0, z - run)), d), run, run + 420, 1); x.restore(); }
    x.restore(); trip.far = A.map(a => land(a, 0)); trip.X = at(o.zc || 0).X;
  }

  function road(x, o) {
    const { w, h, floor, L, a, nar, ice, race, run, wet, snow } = o, { vy } = eye(o), P = lens(o), S = Math.sin(a), Co = Math.cos(a), n = 32, far = o.bend * 1.3, at = [], u = nar ? 0.55 : 1; for (let i = 0; i <= n; i++) at.push(far * (i / n) ** 2.4);
    const on = (d, s, up = 0) => P(d * Co, d * S + up, s), band = (d0, d1, c) => poly(x, [...at.map(s => on(d0, s)), ...at.slice().reverse().map(s => on(d1, s))], c), side = (X0, Y0, X1, Y1, c) => poly(x, [...at.map(s => P(X0, Y0, s)), ...at.slice().reverse().map(s => P(X1, Y1, s))], c);
    const each = (gap, from, go) => { const s0 = -(run % gap), k0 = Math.floor(run / gap); for (let i = Math.min(38, Math.floor(far / gap)); i >= 0; i--) { const s = s0 + i * gap; if (s >= from && s < far) go(s, k0 + i); } };
    x.save(); x.beginPath(); x.rect(0, 0, w, h); x.clip();
    /* dusk sky, hills and, far away, a flyover or a grandstand: all dim */
    const g = x.createLinearGradient(0, 0, 0, vy); g.addColorStop(0, '#0e1a33'); g.addColorStop(1, '#27456b'); x.fillStyle = g; x.fillRect(0, 0, w, vy + 1); const hill = (amp, c, f, ph) => { x.beginPath(); x.moveTo(0, vy + 1); for (let i = 0; i <= 40; i++) { const q = i / 40; x.lineTo(w * q, vy - amp * u * (0.55 + 0.3 * Math.sin(q * f + ph) + 0.15 * Math.sin(q * f * 2.7 + ph * 2))); } x.lineTo(w, vy + 1); x.closePath(); x.fillStyle = c; x.fill(); }; hill(34, '#213c5e', 7, 1); 
    if (race) { const q = w * 0.62, b = w * 0.34, t = 24 * u; x.fillStyle = '#2a4468'; poly(x, [[q, vy], [q, vy - t * 0.45], [q + b, vy - t], [q + b, vy]], '#2a4468'); for (let i = 1; i < 4; i++) line(x, [[q + 3, vy - t * 0.45 * i / 4], [q + b, vy - t * i / 4]], '#3b5a83', 1); poly(x, [[q - 4, vy - t * 1.35], [q + b, vy - t * 1.75], [q + b, vy - t * 1.6], [q - 4, vy - t * 1.2]], '#35527a'); for (const i of [0.2, 0.55, 0.9]) line(x, [[q + b * i, vy - t * 1.3], [q + b * i, vy - t * 0.6]], '#35527a', 1.2); }
    else { const y = vy - 17 * u; x.fillStyle = '#35527a'; x.fillRect(w * 0.5, y, w * 0.5, 5 * u); x.fillStyle = '#2e4a70'; for (let q = w * 0.56; q < w; q += 62 * u) x.fillRect(q, y, 5 * u, vy - y); }
    hill(12, '#1f3b45', 11, 3);
    const grass = x.createLinearGradient(0, vy, 0, floor); grass.addColorStop(0, snow ? '#6d879b' : ice ? '#28495a' : '#1f3f3c'); grass.addColorStop(1, snow ? '#a9bccb' : ice ? '#477582' : '#2b5339'); x.fillStyle = grass; x.fillRect(0, vy, w, h - vy);
    /* mown stripes on the grass inside the curve keep its bend readable */
    for (const [p, q] of [[-150, -95], [-300, -215], [-560, -400]]) side(p * u, 0, q * u, 0, snow ? 'rgba(255,255,255,.16)' : ice ? 'rgba(205,240,246,.13)' : 'rgba(120,190,130,.07)'); side(-20 * u, 0, 0, 0, snow ? '#dfe8f0' : ice ? '#b4d5de' : race ? '#8a7350' : '#6b6a63');
    if (ice) each(nar ? 260 : 430, 0, (s, i) => pool(x, (d, z) => P(-d, 0, Math.max(0, Math.min(z, far))), 66 * u + 24 * u * hash(i + 61), s, i, u));
    /* grass on top of the bank, then the road */
    const top = [L * Co, L * S], cr = nar ? 12 : 18; side(top[0], top[1], top[0] + cr, top[1], snow ? '#dfe8f0' : ice ? '#8fb9c5' : '#335f40'); band(0, L, ice ? '#6d9fbd' : race ? '#323846' : snow ? '#9aabbc' : wet ? '#2e3b50' : '#3c4452');
    if (ice) { band(L * 0.3, L * 0.36, 'rgba(226,244,255,.28)'); band(L * 0.62, L * 0.65, 'rgba(226,244,255,.22)'); } else { if (wet) { band(L * 0.2, L * 0.25, 'rgba(150,195,235,.2)'); band(L * 0.47, L * 0.55, 'rgba(150,195,235,.16)'); band(L * 0.75, L * 0.78, 'rgba(150,195,235,.2)'); } for (const q of [0.36, 0.64]) band(L * (q - 0.035), L * (q + 0.035), snow ? 'rgba(52,64,82,.62)' : 'rgba(12,17,28,.22)'); }
    if (wet || snow || ice) each(COVER[kindOf(o)] * u, -COVER.long * u, (s, i) => cover(x, o, (d, z) => on(L / 2 + d, Math.max(0, Math.min(z, far))), s, i, u, L));
    if (!ice) each(nar ? 170 : 300, 0, s => line(x, [on(L * 0.06, s), on(L * 0.94, s)], 'rgba(10,15,25,.4)', Math.max(0.6, 2 * on(0, s)[2])));
    if (race) { const gp = nar ? 38 : 64, kerb = (d0, d1) => { band(d0, d1, '#e9eef6'); each(gp * 2, -gp, s => { const p = Math.max(0, s), q = Math.min(far, s + gp); if (q > p) poly(x, [on(d0, p), on(d1, p), on(d1, q), on(d0, q)], '#d2485a'); }); }; kerb(0, L * 0.065); kerb(L * 0.935, L); band(L * 0.085, L * 0.1, '#e9eef6'); band(L * 0.9, L * 0.915, '#e9eef6'); }
    else { band(L * 0.115, L * 0.14, '#ffcf3f'); band(L * 0.86, L * 0.885, '#f4f7fb'); }
    /* a steel guardrail with curve signs, or a concrete wall with a fence */
    const X = top[0] + cr * 0.5, Y = top[1], post = (s, y0, y1, c, wd) => { const p = P(X, Y + y0 * u, s), q = P(X, Y + y1 * u, s); line(x, [p, q], c, Math.max(0.8, wd * u * p[2])); }, bump = o.hit && o.hit.side > 0 ? o.hit.k * 9 * u * Math.min(1, o.hit.t / 0.06) : 0, out = s => race ? 0 : bump * Math.max(0, 1 - s / (170 * u)) ** 1.5, rail = (y0, y1, c) => poly(x, [...at.map(s => P(X + out(s), Y + y0 * u, s)), ...at.slice().reverse().map(s => P(X + out(s) * 1.25, Y + y1 * u, s))], c);
    if (race) { each(nar ? 90 : 160, 0, s => post(s, 26, 62, '#5d7090', 2.4)); for (const y of [38, 50, 62]) line(x, at.map(s => P(X, Y + y * u, s)), 'rgba(130,150,185,.55)', 1); rail(0, 26, '#8d99ac'); rail(20, 26, '#4f79c9'); if (bump) { const q = 60 + 260 * o.hit.k, z = [0, q * 0.5 * u, q * u]; for (const [y, d] of [[6, 1], [11, 0.75], [15.5, 0.5]]) line(x, z.map((s, i) => P(X, Y + (y + (i === 1 ? 1.4 : 0)) * u, s * d)), '#3f4a5e', nar ? 1.4 : 2.4); } each(nar ? 130 : 230, 0, s => post(s, 1, 19, '#6b778c', 1.6)); }
    else {
      each(nar ? 80 : 140, 0, s => post(s, 0, 22, '#6d7c94', 5)); rail(9, 22, '#a9b6c9'); rail(14, 16.5, '#75849d'); line(x, at.map(s => P(X + out(s) * 1.25, Y + 22 * u, s)), '#e3eaf4', 1);
      each(nar ? 320 : 560, nar ? 40 : 70, s => { const p = P(X + cr * 0.4, Y, s), k = p[2] * u; if (k < 0.1) return; line(x, [p, [p[0], p[1] - 40 * k]], '#8d9ab0', Math.max(1, 3 * k)); const bw = 30 * k, bh = 36 * k, a0 = p[0] - bw / 2, b0 = p[1] - 72 * k; box(x, a0, b0, bw, bh, 2 * k, '#f5c63c', '#1a1f2c', Math.max(0.8, 1.4 * k)); poly(x, [[a0 + bw * 0.62, b0 + bh * 0.14], [a0 + bw * 0.88, b0 + bh * 0.14], [a0 + bw * 0.42, b0 + bh * 0.5], [a0 + bw * 0.88, b0 + bh * 0.86], [a0 + bw * 0.62, b0 + bh * 0.86], [a0 + bw * 0.14, b0 + bh * 0.5]], '#1a1f2c'); });
    }
    x.restore();
  }

  /* what the land is made of at each kind of road: the fill of the bank from its top layer down, its stones, and what lies on it. In winter that is a layer d thick, with its light top, its shade and its edge */
  const EARTH = { wet: { fill: '#3a3029', soil: ['#6b5040', '#5a4236', '#4a372f', '#3d2e29'], deep: '#33272a', stone: '#4f4337' }, snow: { fill: '#3b3a47', soil: ['#6a6470', '#575361', '#474553', '#3a3946'], deep: '#2f2f3c', stone: '#5a5865', d: 12, top: '#f6fafd', shade: '#bfd0de', edge: '#7f94a8' }, ice: { fill: '#34384a', soil: ['#565a6e', '#464a5f', '#393d51', '#2f3345'], deep: '#262a3b', stone: '#555b70', d: 6, top: '#e2f6fc', shade: '#86bdd0', edge: '#4b7f95' } };
  /* the snow or the frozen crust along the cut edge E, given from the left. Snow is uneven underneath; the crust is thin, with cracks */
  function blanket(x, E, G, z) {
    const top = [], low = []; let n = 0; E.slice(1).forEach((q, i) => { const p = E[i], m = Math.hypot(q[0] - p[0], q[1] - p[1]), k = Math.max(1, Math.round(m / (13 * z))), N = [-(q[1] - p[1]) / m, (q[0] - p[0]) / m]; for (let j = i ? 1 : 0; j <= k; j++, n++) { const a = p[0] + (q[0] - p[0]) * j / k, b = p[1] + (q[1] - p[1]) * j / k, d = G.d * z * (G.d > 8 ? 0.72 + 0.5 * hash(n + 11) : 0.85 + 0.3 * hash(n + 11)); top.push([a, b]); low.unshift([a + N[0] * d, b + N[1] * d]); } });
    poly(x, [...top, ...low], G.shade); poly(x, [...top, ...low.map((p, i) => { const q = top[top.length - 1 - i]; return [q[0] + (p[0] - q[0]) * 0.58, q[1] + (p[1] - q[1]) * 0.58]; })], G.top); line(x, low, G.edge, 1.4 * z); if (G.d < 8) for (let i = 2; i < top.length - 1; i += 3) line(x, [top[i], low[top.length - 1 - i]], G.edge, 1.1 * z);
  }

  function cut(x, o) {
    const { w, h, x0, floor, L, a, nar, ice, snow } = o, G = EARTH[kindOf(o)], cap = () => { const wd = nar ? 3 : 4; if (G.d) { blanket(x, [[0, floor], [x0, floor]], G, nar ? 0.6 : 1); blanket(x, [T, [T[0] + cr, T[1]], q, [w, floor]], G, nar ? 0.6 : 1); } else { line(x, [[0, floor + 1.5], [x0, floor + 1.5]], '#4f8a5c', wd); line(x, [T, [T[0] + cr, T[1]], q, [w, floor + 1.5]], '#4f8a5c', wd); } }, S = Math.sin(a), Co = Math.cos(a), T = [x0 + L * Co, floor - L * S], cr = nar ? 12 : 18, q = [Math.min(w - 2, T[0] + cr + (floor - T[1]) * 0.35), floor], E = [[0, floor], [x0, floor], T, [T[0] + cr, T[1]], q, [w, floor]];
    x.save(); x.beginPath(); x.rect(0, 0, w, h); x.clip(); poly(x, [...E, [w, h], [0, h]], G.fill); if (!o.pizza || !G.d) cap();
    /* layers of soil in the pizza game's bank */
    if (o.pizza) { x.save(); x.beginPath(); E.forEach((p, i) => i ? x.lineTo(...p) : x.moveTo(...p)); x.lineTo(w, h); x.lineTo(0, h); x.closePath(); x.clip(); const top = floor - L * 0.62, z = nar ? 0.55 : 1; [0, 34, 84, 132].map((d, i) => [d, G.soil[i]]).forEach(([d, c], i) => { x.fillStyle = c; x.beginPath(); x.moveTo(0, h); for (let j = 0; j <= 20; j++) { const X = x0 + (w - x0) * j / 20, g = floor - Math.max(0, Math.min(X - x0, L * Co)) * Math.tan(a); x.lineTo(j ? X : 0, Math.min(floor + 2, i ? g + d * z + 5 * z * Math.sin(j * 1.1 + i * 2) : top - 200)); } x.lineTo(w, h); x.closePath(); x.fill(); }); x.fillStyle = G.deep; x.fillRect(0, floor + (nar ? 2 : 3), w, h); x.restore(); cap(); }
    /* stones in the fill, kept inside the bank */
    let r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647; rnd(); rnd(); x.fillStyle = G.stone; for (let i = 0; i < 60; i++) { const d = rnd() * L * Co, y = rnd() * L * 0.62 + 5; if (d * Math.tan(a) - y < (nar ? 14 : 26)) continue; x.beginPath(); x.ellipse(x0 + d, floor - y, nar ? 1.8 : 3, nar ? 1.1 : 1.9, i, 0, TAU); x.fill(); }
    if (o.pizza) for (let i = 0; i < 9; i++) { const d = (0.3 + 0.68 * hash(i + 3)) * L * Co, y = hash(i + 33) * d * Math.tan(a), z = (nar ? 3.4 : 7) * (0.7 + 0.7 * hash(i + 70)); if (d * Math.tan(a) - y < (nar ? 20 : 40) || y < z) continue; poly(x, [[-1, 0.3], [-0.7, -0.6], [0.1, -0.85], [0.9, -0.4], [1, 0.35], [0.2, 0.75]].map(p => [x0 + d + p[0] * z, floor - y + p[1] * z]), i % 2 ? '#8b8794' : '#75717f', INK, nar ? 1 : 1.5); }
    /* asphalt on a gravel bed */
    x.translate(x0, floor); x.rotate(-a); const t = nar ? 3.6 : 7; x.fillStyle = G.d ? '#74798a' : '#7a6f62'; x.fillRect(0, t, L, t * 0.45); x.fillStyle = ice ? '#4b5a6b' : '#232936'; x.fillRect(0, 0, L, t); if (ice) { x.fillStyle = '#d8f1ff'; x.fillRect(0, 0, L, t * 0.36); } x.strokeStyle = ice ? '#f2fbff' : '#a5b2c6'; x.lineWidth = nar ? 1.4 : 2; x.beginPath(); x.moveTo(0, 0); x.lineTo(L, 0); x.stroke(); x.restore();
  }

  /* where the car is and how it leans. After a crash it knocks the rail and rocks, or drops its inner wheels onto the grass */
  const RAD = Math.PI / 180, ease = t => 1 - (1 - Math.max(0, Math.min(1, t))) ** 2;
  function pose(o) {
    const { a, cs, x0, floor, u, hit } = o, at = (d, b = a) => [x0 + Math.cos(b) * d, floor - Math.sin(b) * d]; if (!hit) return { a, c: at(u) };
    if (hit.back) { const b = hit.back, p = pose({ ...o, u: o.L / 2 + hit.side * (o.L / 2 - 50 * cs + (hit.side > 0 ? 14 * cs : 0)), hit: { ...hit, back: 0 } }), q = at(u); return { a: p.a + (a - p.a) * b, c: [p.c[0] + (q[0] - p.c[0]) * b, p.c[1] + (q[1] - p.c[1]) * b] }; }
    const { k, t, side } = hit, h = 48 * cs; let b, e;
    if (side > 0) { const push = t < 0.06 ? (2 + 4 * k) * t / 0.06 : 2 + 4 * k - (7 + 13 * k) * ease((t - 0.06) / 0.4), rock = (3 + 13 * k) * (t < 0.44 ? Math.sin(Math.PI * t / 0.44) : t < 0.66 ? 0.22 * Math.sin(Math.PI * (t - 0.44) / 0.22) : 0); b = a - rock * RAD; e = at(u + h + push * cs); return { a: b, c: [e[0] - Math.cos(b) * h, e[1] + Math.sin(b) * h] }; }
    /* as far as it can go with the race car's wide wing still in the picture */ const W = 2 * h, reach = d => { const r = Math.sqrt(W * W - (d * Math.sin(a)) ** 2) - d * Math.cos(a); return [r, Math.atan2(r * Math.sin(a), r * Math.cos(a) + d)]; }; let d = (12 + 18 * k) * cs; for (; d > 0; d -= 1) { const [r, q] = reach(d); if (at(r)[0] - Math.cos(q) * (h + 46 * cs) - Math.sin(q) * (o.race ? 74 : 40) * cs > 2) break; }
    d = Math.max(0, d) * ease(t / 0.45); const r = reach(d)[0], hop = (3 + 14 * k) * (t < 0.36 ? Math.sin(Math.PI * t / 0.36) : t < 0.6 ? 0.35 * Math.sin(Math.PI * (t - 0.36) / 0.24) : 0);
    e = at(r); b = Math.atan2(r * Math.sin(a), r * Math.cos(a) + d) - hop * RAD; return { a: b, c: [e[0] - Math.cos(b) * h, e[1] + Math.sin(b) * h] };
  }

  function car(x, o) {
    const { vx, vy, D } = eye(o), { cs } = o, { a, c } = pose(o), up = [Math.cos(a), -Math.sin(a)], nn = [-Math.sin(a), -Math.cos(a)];
    /* the wreck: how bent it is, which side was hit, and the body leaning onto that side */
    const H = o.hit, dk = H ? H.k * Math.min(1, H.t / 0.1) : 0, sd = H ? H.side : 0, lean = H ? sd * (1 + 4 * H.k) * RAD * Math.min(1, H.t / 0.1) : 0, splay = sd * dk * 0.3, bad = dk > 0.12;
    /* a point u across, n above the road and z ahead of the front cut, all in car units */
    const Q = (u, n, z) => { if (lean && n > 5) { const j = Math.min(1, (n - 5) / 9) * lean; [u, n] = [u + n * j, n - u * j]; } const k = D / (D + z * cs), p = c[0] + (up[0] * u + nn[0] * n) * cs, q = c[1] + (up[1] * u + nn[1] * n) * cs; return [vx + (p - vx) * k, vy + (q - vy) * k, k]; };
    const face = (q, fill, edge = EDGE, w = 1.6) => poly(x, q.map(p => Q(...p)), fill, edge, w * Math.max(0.6, cs)), slab = (z, go) => { const p = Q(0, 0, z); x.save(); x.translate(p[0], p[1]); x.rotate(-a); x.scale(cs * p[2], cs * p[2]); go(); x.restore(); };
    /* does a panel face the eye? d: 1 for a top or the right side, -1 for the left side, its corners given from the back at the bottom */
    const seen = (q, d) => { let A = 0; q.map(p => Q(...p)).forEach((p, i, v) => { const r = v[(i + 1) % v.length]; A += p[0] * r[1] - r[0] * p[1]; }); return A * d < 0; };
    const crate = (u, n, hh, z) => { const s = 9.5; face([[u - s, n + hh, z], [u + s, n + hh, z], [u + s, n + hh, z + 17], [u - s, n + hh, z + 17]], '#dbb87e', '#3a2a12', 1.1); const sd = Q(u, n, z)[0] > vx ? -1 : 1; face([[u + sd * s, n, z], [u + sd * s, n + hh, z], [u + sd * s, n + hh, z + 17], [u + sd * s, n, z + 17]], '#a07c45', '#3a2a12', 1.1); face([[u - s, n, z], [u + s, n, z], [u + s, n + hh, z], [u - s, n + hh, z]], '#c9a066', '#3a2a12', 1.2); if (hh > 6) face([[u - 2, n + 1, z], [u + 2, n + 1, z], [u + 2, n + hh - 1, z], [u - 2, n + hh - 1, z]], '#ecd8ae', null); };
    const stack = place => { let n = o.boxes || 0; for (let i = 0; n > 0.01; i++, n--) place(i, 14 * Math.min(1, n)); };
    /* water thrown up by the wheels on side d: a sheet that opens outward, and drops. o.spray: how much for each wheel, 0 to 1. n: 1 for the front wheels, 2 for the back ones */
    const splash = (d, n, big) => { const I = (o.spray || [])[(n === 1 ? 2 : 0) + (d < 0 ? 0 : 1)] || 0; if (I < 0.03) return; const t = o.t || 0, wob = i => o.calm ? 0 : 2.6 * Math.sin(t * 31 + i * 2.1 + n), S = big * (o.calm ? 0.5 * I : I), q = [[38, 2], [44, -7 * S], [51 + 4 * S, -21 * S + wob(1)], [59 + 9 * S, -31 * S + wob(2)], [64 + 10 * S, -19 * S], [73 + 21 * S, -25 * S + wob(4)], [73 + 14 * S, -11 * S], [86 + 24 * S, -10 * S + wob(5) * 0.6], [76 + 12 * S, 2]].map(p => [p[0] * d, p[1]]);
      x.save(); x.beginPath(); x.rect(-220, -120, 440, 121); x.clip(); puff(x, q, '#6f9bd1'); x.strokeStyle = '#e6f0ff'; x.lineWidth = 1.5; x.stroke(); puff(x, q.map(p => [d * 46 + (p[0] - d * 46) * 0.62, p[1] * 0.6]), '#a9c8ee'); x.restore(); if (o.calm) return;
      for (let i = 0; i < 8; i++) { const p = (t * 2.3 + hash(i + n * 9 + d)) % 1, j = Math.floor(t * 2.3 + hash(i + n * 9 + d)), a = hash(i * 3 + j + n), X = 52 + (34 + 66 * a) * p * 1.1, Y = (70 + 70 * hash(i + j * 2)) * p - 118 * p * p, z = (1.5 + 2.2 * hash(i + 5)) * Math.min(1, I * 1.4) * (1 - 0.4 * p); if (Y < 0) continue; x.beginPath(); x.arc(X * d, -Y * S * 0.8 - 2, z, 0, TAU); x.fillStyle = '#cfe2fa'; x.fill(); x.strokeStyle = '#3d5f94'; x.lineWidth = 0.9; x.stroke(); } };
    if (o.spray && !o.race) slab(176, () => { for (const d of [-1, 1]) splash(d, 1, 0.85); });
    const lit = o.brake || 0, lamp = o.brake === undefined ? '#ff5a6a' : '#74203a', glow = (a, b, r, c) => { const g = x.createRadialGradient(a, b, r * 0.12, a, b, r); g.addColorStop(0, c + (0.66 * lit).toFixed(2) + ')'); g.addColorStop(0.45, c + (0.24 * lit).toFixed(2) + ')'); g.addColorStop(1, c + '0)'); x.fillStyle = g; x.beginPath(); x.arc(a, b, r, 0, TAU); x.fill(); };
    /* the brake lights shine on the road around the back of the car, and toward the eye. The glow fades out before it reaches the front cut, so nothing cuts it off */
    if (lit) { const zb = Math.max(0, (o.D || 470) - 470) / cs, A = Q(0, 0, 0), E = Q(0, 0, -zb), dx = (E[0] - A[0]) / cs, dy = (E[1] - A[1]) / cs, near = Math.min(90, dx * Math.sin(a) + dy * Math.cos(a)), lean2 = near > 4 ? (dx * Math.cos(a) - dy * Math.sin(a)) / near : 0, ry = Math.min(44, near * 0.72), pool = (a, b, rx, r, c) => { x.save(); x.translate(a, b); x.scale(rx / r, 1); glow(0, 0, r, c); x.restore(); };
      if (ry > 4) { x.save(); x.translate(c[0], c[1]); x.rotate(-a); x.scale(cs, cs); x.transform(1, 0, Math.max(-1.6, Math.min(1.6, lean2)), 1, 0, 0); for (const d of [-1, 1]) { pool(d * 42, near * 0.24, 78, ry, 'rgba(255,40,56,'); if (o.wet || o.ice) pool(d * 37, near * 0.38, 12, near * 0.58, 'rgba(255,92,100,'); } x.restore(); } }
    face([[-49, 0, 4], [49, 0, 4], [46, 0, 214], [-46, 0, 214]], 'rgba(6,10,20,.42)', null);
    if (!o.race) {
      const B = '#3f74d6', Bd = '#2b55a5', Bl = '#5b8ce6';
      for (const u of [-46, 30]) slab(168, () => box(x, u, -19, 16, 18, 3, INK, null));
      /* The body: walls, deck and cabin meet along the same edges, so no road shows between them. Only the wall and the windows that face the eye are drawn */
      const pull = d => bad && d === sd ? 3 + 8 * dk : 0, W = d => [[46 - pull(d), 37, 0], [47, 38.5, 30], [47, 37.5, 164], [46.5, 32, 214]].map(p => [p[0] * d, p[1], p[2]]), wl = W(-1), wr = W(1);
      for (const d of [-1, 1]) {
        const w = d < 0 ? wl : wr, wall = [[w[0][0], 13, 0], [d * 47, 11, 30], [d * 47, 11, 180], [d * 46.5, 13, 214], w[3], w[2], w[1], w[0]]; if (!seen(wall, d)) continue;
        face(wall, Bd); for (const z of [30, 176]) for (const [r, c] of [[11, INK], [5.5, '#c8d2e0']]) face(Array.from({ length: 18 }, (_, i) => [d * 46.8, 10 + r * Math.sin(i * TAU / 18), z + r * 1.7 * Math.cos(i * TAU / 18)]), c, r > 9 ? EDGE : null, 1);
      }
      for (let i = 2; i >= 0; i--) { const q = [wl[i], wr[i], wr[i + 1], wl[i + 1]]; if (seen(q, 1)) face(q, i === 1 ? B : Bl); }
      for (const d of [-1, 1]) face([[d * 46, 36, 138], [d * 57, 38, 138], [d * 57, 45, 138], [d * 47, 44, 138]], Bd, EDGE, 1.1);
      /* the cabin: t runs from its foot (0) to the roof (1) */
      const side = (d, t, z) => [d * (44 - 13 * t), 38.2 + 21.8 * t, z], zb = t => 33 + 33 * t, zf = t => 164 - 36 * t;
      for (const d of [-1, 1]) { const q = [side(d, 0, zb(0)), side(d, 0, zf(0)), side(d, 1, zf(1)), side(d, 1, zb(1))]; if (!seen(q, d)) continue; face(q, Bd); for (const [f0, f1] of [[t => zb(t) + 9, () => 93], [() => 100, t => zf(t) - 8]]) face([side(d, 0.12, f0(0.12)), side(d, 0.12, f1(0.12)), side(d, 0.86, f1(0.86)), side(d, 0.86, f0(0.86))], '#16253f', '#9fb4d8', 1.1); }
      { const q = [[-31, 60, 66], [31, 60, 66], [31, 60, 128], [-31, 60, 128]]; if (seen(q, 1)) face(q, Bl); }
      /* back window with two heads behind it */
      face([[-44, 38.2, 33], [44, 38.2, 33], [31, 60, 66], [-31, 60, 66]], B); face([[-37.5, 41.2, 37.6], [37.5, 41.2, 37.6], [27.5, 57.4, 62], [-27.5, 57.4, 62]], '#12203a', '#9fb4d8', 1.3); for (const u of [-14, 14]) { face([[u - 5, 43, 40], [u + 5, 43, 40], [u + 4.4, 53, 55], [u - 4.4, 53, 55]], '#31486f', null); }
      /* the third brake light, at the top of the window */
      if (o.brake !== undefined) { const q = [[-15, 53, 55.4], [15, 53, 55.4], [14.4, 57, 61.4], [-14.4, 57, 61.4]]; face(q, lamp, null); if (lit) { x.save(); x.globalAlpha *= lit; face(q, '#ff3347', '#ffd3d3', 1); x.restore(); } }
      const rows = []; stack((i, h) => rows.push([i, h])); if (rows.length) { for (const z of [72, 100]) face([[-27, 62.5, z], [27, 62.5, z], [27, 60, z], [-27, 60, z]], '#5d6b82', null); for (const [i, h] of rows) i < 3 ? crate((i - 1) * 20, 62.5, h, 80) : crate((i - 3.5) * 20, 76.5, h, 80); }
      if (o.pizza) { /* the sign on the roof */
        face([[-22, 60.5, 88], [22, 60.5, 88], [22, 60.5, 106], [-22, 60.5, 106]], '#5d6b82', null); face([[-30, 82, 88], [30, 82, 88], [30, 82, 104], [-30, 82, 104]], '#e8505f', EDGE, 1.2); const s = Q(0, 60, 88)[0] > vx ? -1 : 1; face([[s * 30, 63, 88], [s * 30, 82, 88], [s * 30, 82, 104], [s * 30, 63, 104]], '#a52b3b', EDGE, 1.1);
        slab(88, () => { x.rotate(lean); box(x, -30, -82, 60, 19, 3, '#d23c4d', EDGE, 1.6); if (o.nar) { poly(x, [[-13, -78], [13, -78], [0, -65]], '#ffd23f', '#7a3b12', 1.6); x.fillStyle = '#d23c4d'; for (const [q, r] of [[-5, -75], [4, -74.5], [0, -70]]) { x.beginPath(); x.arc(q, r, 1.9, 0, TAU); x.fill(); } } else { x.fillStyle = '#fff'; x.font = '800 15px "Hanken Grotesk",system-ui,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; if (o.flip) x.scale(-1, 1); x.fillText('PIZZA', 0, -72); } });
      }
      slab(0, () => {
        for (const u of [-46, 28]) { { const flat = dk > 0.35 && u * sd > 0 ? 1 : 0; box(x, u - 1.5 * flat, -20 + 5 * flat, 18 + 3 * flat, 20 - 5 * flat, 4, INK, EDGE, 1.6); } x.strokeStyle = '#3c4a63'; x.lineWidth = 1.3; x.beginPath(); for (const q of [5, 9, 13]) { x.moveTo(u + q, -9); x.lineTo(u + q, -1.5); } x.stroke(); }
        x.rotate(lean);
        if (!bad) box(x, -48, -40, 96, 28, 7, B);
        else { /* the corner that was hit is crumpled in */ const z = 3 + 8 * dk, q = [[-41, -40], [44 - z * 0.6, -40], [47 - z * 0.4, -36], [46 - z, -31], [48 - z * 0.3, -26], [45 - z, -20], [48, -12], [-48, -12], [-48, -34]]; poly(x, q.map(p => [p[0] * sd, p[1]]), B, EDGE, 2); line(x, [[45 - z, -31], [36 - z, -29]].map(p => [p[0] * sd, p[1]]), Bd, 1.6); line(x, [[44 - z, -20], [33 - z, -23]].map(p => [p[0] * sd, p[1]]), Bd, 1.6); } x.strokeStyle = Bd; x.lineWidth = 1.6; x.beginPath(); x.moveTo(-26, -38.6); x.lineTo(-24, -22); x.lineTo(24, -22); x.lineTo(26, -38.6); x.stroke(); { x.save(); if (bad) { x.translate(-44 * sd, -16); x.rotate(sd * dk * 5.5 * RAD); x.translate(44 * sd, 16); } box(x, -48.5, -20.5, 97, 9, 4, Bd, EDGE, 1.4); x.restore(); } x.fillStyle = '#16233c'; x.fillRect(-20, -13.4, 40, 2.4);
        for (const d of [-1, 1]) { x.save(); x.scale(d, 1); if (bad && d === sd) { const z = 3 + 8 * dk; poly(x, [[27, -36], [45 - z, -35], [41 - z, -31], [45 - z, -26], [30, -26]], '#4a2230', EDGE, 1.3); poly(x, [[27, -36], [33, -36], [31, -31], [34, -26], [30, -26]], lit > 0.5 ? '#ff3347' : lamp, null); x.restore(); box(x, d * 32 - 4.5, -13.6 + 3 * dk, 9, 3.4, 1.7, '#c8d2e0', INK, 0.9); continue; } { const q = [[27, -36], [45, -36], [46, -26], [30, -26]]; poly(x, q, lamp, EDGE, 1.3); if (o.brake === undefined) { x.fillStyle = '#ffd9b0'; x.fillRect(31, -30, 8, 2.6); x.fillStyle = '#ffb3ba'; x.fillRect(31, -34, 11, 1.8); } else { x.fillStyle = '#b59a94'; x.fillRect(31, -29.6, 8, 2.2); if (lit) { x.globalAlpha *= lit; poly(x, q, '#ff2438', '#fff', 1.6); poly(x, [[30.5, -34], [42.5, -34], [43.2, -28.4], [32.4, -28.4]], '#ffc9c4', null); } } } x.restore(); box(x, d * 32 - 4.5, -13.6, 9, 3.4, 1.7, '#c8d2e0', INK, 0.9); }
        box(x, -11, -32.5, 22, 8.5, 1.4, '#eef2f8', INK, 1.1); x.fillStyle = '#7f8ca3'; for (let i = 0; i < 5; i++) x.fillRect(-7.6 + i * 3.4, -29.6, 2, 3);
        if (o.spray) { x.save(); x.rotate(-lean); for (const d of [-1, 1]) splash(d, 2, 0.95); x.restore(); }
        if (lit) for (const d of [-1, 1]) if (!(bad && d === sd)) glow(d * 37, -31, 32, 'rgba(255,60,72,');
      });
    } else {
      const B = '#3f74d6', Bd = '#2b55a5', Bl = '#5b8ce6', K = '#1d2636', tyre = (u, w, h, z, len) => { const sh = Q(u + w / 2, 0, z)[0] > vx ? 0 : w, sp = u * sd > 0 ? splay : 0, V = (p, n, z) => [p - sp * n, n, z]; face([V(u + sh, 3, z), V(u + sh, h - 1, z), V(u + sh, h - 1, z + len * 0.8), V(u + sh, h - 7, z + len), V(u + sh, 3, z + len)], '#070b14', '#8290a8', 1); { const q = [V(u, h - 1, z), V(u + w, h - 1, z), V(u + w, h - 1, z + len * 0.8), V(u, h - 1, z + len * 0.8)]; if (seen(q, 1)) face(q, '#222c3e', '#8290a8', 1); } slab(z, () => { x.transform(1, 0, sp, 1, 0, 0); box(x, u, -h, w, h, 5, INK, EDGE, 1.6); x.fillStyle = '#2a3548'; x.fillRect(u + w * 0.16, -h + 2.5, w * 0.68, h - 6); x.fillStyle = '#ffd23f'; x.fillRect(u + 1.8, -h + 5, 1.5, h - 10); x.fillRect(u + w - 3.3, -h + 5, 1.5, h - 10); }); };
      /* front wing and wheels far ahead, the nose, the floor and side pods */
      face([[-46, 7, 226], [46, 7, 226], [46, 7, 240], [-46, 7, 240]], '#8b4fd0', EDGE, 1); tyre(-47, 17, 33, 186, 26); tyre(30, 17, 33, 186, 26);
      face([[-9, 25, 150], [9, 25, 150], [4, 15, 238], [-4, 15, 238]], Bl, EDGE, 1.2); face([[-30, 6, 22], [30, 6, 22], [36, 6, 150], [-36, 6, 150]], K, '#8290a8', 1); { const q = [[-12, 25, 58], [12, 25, 58], [31, 27, 128], [-31, 27, 128]]; if (seen(q, 1)) face(q, B); } for (const d of [-1, 1]) { const q = [[d * 15, 7, 58], [d * 34, 7, 128], [d * 31, 27, 128], [d * 12, 25, 58]]; if (seen(q, d)) face(q, Bd, EDGE, 1.1); }
      /* cockpit: helmet and halo, then the airbox and engine cover */
      slab(136, () => { x.rotate(lean); x.beginPath(); x.arc(0, -40, 8, 0, TAU); x.fillStyle = '#ffd23f'; x.fill(); x.strokeStyle = EDGE; x.lineWidth = 1.6; x.stroke(); x.beginPath(); x.arc(0, -36, 14, Math.PI, TAU); x.strokeStyle = '#c8d2e0'; x.lineWidth = 3; x.stroke(); });
      { const q = [[-3.5, 26, 24], [3.5, 26, 24], [8, 53, 112], [-8, 53, 112]]; if (seen(q, 1)) face(q, Bl); } for (const d of [-1, 1]) { const q = [[d * 9, 14, 24], [d * 15, 25, 112], [d * 8, 53, 112], [d * 3.5, 26, 24]]; if (seen(q, d)) face(q, Bd, EDGE, 1.1); }
      stack((i, h) => { const col = i % 2 ? 1 : -1, row = Math.floor(i / 2); crate(col * 19.5, 7 + row * 14, h, 34); });
      tyre(-50, 21, 37, 0, 30); tyre(29, 21, 37, 0, 30);
      slab(0, () => {
        x.rotate(lean);
        /* suspension arms, diffuser, gearbox with its rain light, exhaust */
        x.strokeStyle = '#9aa8bf'; x.lineWidth = 2.2; x.beginPath(); for (const d of [-1, 1]) { x.moveTo(d * 8, -20); x.lineTo(d * 29, -23); x.moveTo(d * 8, -13); x.lineTo(d * 29, -10); } x.stroke(); poly(x, [[-26, -5], [-22, -13], [22, -13], [26, -5]], K, EDGE, 1.3); x.strokeStyle = '#8290a8'; x.lineWidth = 1.1; x.beginPath(); for (const q of [-13, -5, 5, 13]) { x.moveTo(q, -12.4); x.lineTo(q * 1.15, -5.4); } x.stroke(); poly(x, [[-8, -12], [-9, -25], [9, -25], [8, -12]], Bd, EDGE, 1.4); box(x, -3, -22, 6, 8, 1.5, '#ff5a6a', EDGE, 1); x.beginPath(); x.arc(0, -29, 4, 0, TAU); x.fillStyle = '#070b14'; x.fill(); x.strokeStyle = '#c8d2e0'; x.lineWidth = 1.5; x.stroke();
        /* rear wing: a deeper wing makes more downforce */
        const d = 5 + 14 * o.wing, y = -60; if (bad) { x.translate(0, y); x.rotate(sd * dk * 11 * RAD); x.translate(0, -y); } x.fillStyle = '#c8d2e0'; x.fillRect(-1.6, y, 3.2, 28); box(x, -40, y - d, 80, d, 1.6, '#c084fc', EDGE, 1.6); x.strokeStyle = '#8b4fd0'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(-37, y - d * 0.42); x.lineTo(37, y - d * 0.42); x.stroke(); for (const q of [-44, 40]) if (dk < 0.45 || q * sd < 0) box(x, q, y - d - 4, 4, d + 17, 1.4, '#8b4fd0', EDGE, 1.3);
      });
    }
  }

  /* the crash itself: a star at the knock, dust, and bits that fly off, land and stay. Off the low edge it throws up whatever lies there: grass and dirt, snow, or plates of the frozen crust */
  function crash(x, o) {
    const { hit, a, cs, x0, floor, L, w, h, ice, race, nar } = o, gone = hit && hit.back !== undefined ? Math.max(0, Math.min(1, (1.5 - hit.t) / 0.5)) : 1; if (!hit || !gone) return; const { side, k, t } = hit, T = Math.tan(a), far = x0 + L * Math.cos(a), cr = nar ? 12 : 18, tall = L * Math.sin(a);
    const land = X => X < x0 ? 0 : X < far ? (X - x0) * T : X < far + cr ? tall : Math.max(0, tall - (X - far - cr) / 0.35);
    let r = 41 + (side > 0 ? 7 : 0) + (race ? 100 : 0); const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 4; i++) rnd();
    const S = Math.sin(a), Co = Math.cos(a), from = side > 0 ? [far - 4 * cs, tall + 14 * cs] : [x0 - 4 * cs, 5 * cs];
    x.save(); x.globalAlpha = gone; x.beginPath(); if (o.D) x.rect(-w, -h, 3 * w, 3 * h); else x.rect(0, 0, w, h); x.clip();
    /* the grass that the inner wheels push up */
    const on = kindOf(o), soil = EARTH[on].soil[0];
    if (side < 0 && on !== 'wet') { const p = pose(o), q = p.c[0] - Math.cos(p.a) * 50 * cs, z = ease(t / 0.4) * (0.9 + 0.8 * k), M = (v, c, e, wd) => poly(x, v.map(([X, Y]) => [q + X * cs * (X < 9 ? z : 1), floor + 2 - Y * z * cs]), c, e, wd), ln = nar ? 1 : 1.6;
      if (on === 'snow') { /* it ploughs up a bank of snow and sinks in */ M([[-25, 0], [-23, 4], [-18, 7], [-14, 12.5], [-8, 14], [-3, 12], [3, 13], [10, 8], [17, 7], [25, 4], [29, 0]], '#f6fafd', '#6f869b', ln); M([[-22, 0], [-16, 3.4], [-8, 4.6], [2, 3.4], [10, 4], [20, 2.4], [26, 0]], '#c6d6e3', null); M([[-13, 8.6], [-8, 10.4], [-4, 8.6], [-8, 8]], '#dbe6ef', null); }
      else { /* the frozen crust breaks into plates that tip up, over hard earth */ M([[-17, 0], [-12, 6], [-3, 8], [8, 5], [20, 0]], soil, '#0b1220', nar ? 1 : 1.2); for (const v of [[[-24, 1], [-13, 14], [-9, 12], [-15, 0]], [[-9, 1], [-6, 16], [0, 14], [1, 1]], [[4, 1], [11, 11], [16, 8], [13, 0]], [[-32, 0], [-25, 5], [-19, 3], [-21, 0]]]) { M(v, '#a9d9e8', '#3f6f86', ln); M([v[0], v[1], v[2].map((g, i) => g * 0.45 + v[1][i] * 0.55), v[3].map((g, i) => g * 0.45 + v[0][i] * 0.55)], '#ecfaff', null); } } }
    else if (side < 0) { const p = pose(o), q = p.c[0] - Math.cos(p.a) * 50 * cs, z = ease(t / 0.4) * (0.9 + 0.8 * k); poly(x, [[q - 13 * z * cs, floor + 2], [q - 9 * z * cs, floor - 7 * z * cs], [q - 2 * cs, floor - 9 * z * cs], [q + 9 * cs, floor - 4 * z * cs], [q + 17 * cs, floor + 2]], '#6a5238', '#0b1220', 1.2); line(x, [[q - 10 * z * cs, floor - 7 * z * cs], [q - 2 * cs, floor - 9.5 * z * cs], [q + 5 * cs, floor - 6 * z * cs]], '#4f8a5c', nar ? 2 : 3.4); }
    const BITS = { wet: ['turf', 'dirt', 'turf', 'dirt', 'turf'], snow: ['snow', 'snow', 'snow', 'snow', 'snow'], ice: ['plate', 'frozen', 'plate', 'plate', 'frozen'] }, kinds = o.pizza ? ['pizza', side < 0 ? BITS[on][0] : '#5b8ce6', 'pizza', side < 0 ? BITS[on][1] : '#c8d2e0'] : side < 0 ? [...BITS[on], race ? '#c084fc' : '#5b8ce6'] : race ? ['#c084fc', '#8d99ac', '#5b8ce6', '#c084fc', '#c8d2e0'] : ['#5b8ce6', '#ff5a6a', '#c8d2e0', '#5b8ce6', '#ffb3ba'];
    for (let i = 0, n = 4 + Math.round(9 * k); i < n; i++) {
      const kind = kinds[i % kinds.length], z = (2.6 + 3.2 * rnd()) * (nar ? 0.72 : 1) * (0.8 + 0.4 * k), back = side > 0 ? rnd() < 0.72 ? -1 : 0.55 : rnd() < 0.5 ? -0.7 : 0.8; let X = from[0], Y = from[1] + 12 * cs * rnd(), u = back * (30 + 210 * k * rnd() + 40 * rnd()) * (0.35 + 0.65 * cs), v = (70 + 90 * rnd() + 190 * k * rnd()) * (0.35 + 0.65 * cs), turn = rnd() * 6, spin = (rnd() - 0.5) * 24, still = 0; const G = 760 * (0.35 + 0.65 * cs);
      for (let q = 0; q < Math.min(t, 2.4) && !still; q += 1 / 60) { X += u / 60; v -= G / 60; Y += v / 60; turn += spin / 60; if (!o.D) X = Math.max(z * 1.5, X); const g = land(X) + z * 0.45; if (Y < g) { Y = g; if (v < -70) { v *= -0.3; u *= 0.45; spin *= 0.4; } else still = 1; } }
      x.save(); x.translate(X, floor - Y); x.rotate(turn); if (kind === 'pizza') { const p = z * 1.5; poly(x, [[-p, -p * 0.75], [p, -p * 0.75], [0, p]], '#ffd23f', '#7a3b12', 1); line(x, [[-p, -p * 0.8], [p, -p * 0.8]], '#c98a3a', nar ? 1.8 : 3); x.fillStyle = '#d23c4d'; for (const [q, r] of [[-0.35, -0.25], [0.32, -0.2], [0, 0.3]]) { x.beginPath(); x.arc(q * p, r * p, p * 0.18, 0, TAU); x.fill(); } } else if (kind === 'snow') { const q = z * 1.15; poly(x, [[-q, q * 0.3], [-q * 0.8, -q * 0.45], [-q * 0.1, -q * 0.8], [q * 0.7, -q * 0.55], [q, q * 0.15], [q * 0.55, q * 0.7], [-q * 0.45, q * 0.75]], '#f6fafd', '#6f869b', nar ? 0.8 : 1.1); poly(x, [[-q * 0.8, q * 0.3], [q * 0.75, q * 0.1], [q * 0.45, q * 0.55], [-q * 0.4, q * 0.6]], '#c6d6e3', null); } else if (kind === 'plate') { const q = z * 1.25; poly(x, [[-q, q * 0.15], [-q * 0.35, -q * 0.6], [q * 0.9, -q * 0.35], [q * 0.5, q * 0.5]], '#a9d9e8', '#3f6f86', nar ? 0.8 : 1.1); poly(x, [[-q * 0.7, 0], [-q * 0.3, -q * 0.42], [q * 0.5, -q * 0.28], [q * 0.1, -q * 0.02]], '#ecfaff', null); } else if (kind === 'frozen') { poly(x, [[-z, z * 0.6], [-z * 0.9, -z * 0.3], [0, -z * 0.7], [z, -z * 0.2], [z * 0.8, z * 0.7]], soil, '#0b1220', 1); line(x, [[-z * 0.8, -z * 0.35], [0, -z * 0.75], [z * 0.85, -z * 0.3]], '#d5f0f8', nar ? 1.6 : 2.4); } else if (kind === 'turf' || kind === 'dirt') { poly(x, [[-z, z * 0.6], [-z * 0.9, -z * 0.3], [0, -z * 0.7], [z, -z * 0.2], [z * 0.8, z * 0.7]], '#6a5238', '#0b1220', 1); if (kind === 'turf') line(x, [[-z * 0.8, -z * 0.35], [0, -z * 0.75], [z * 0.85, -z * 0.3]], '#5fa06c', nar ? 1.6 : 2.4); } else poly(x, i % 2 ? [[-z, z * 0.5], [-z * 0.4, -z * 0.8], [z, -z * 0.2], [z * 0.5, z * 0.7]] : [[-z * 1.2, z * 0.4], [z * 0.3, -z * 0.7], [z, z * 0.5]], kind, EDGE, nar ? 0.8 : 1.1); x.restore();
    }
    /* dust: flat puffs that swell, drift back over the road and shrink away */
    const [fill, edge] = side < 0 ? { wet: ['#a8906d', '#5d4b34'], snow: ['#eef5fa', '#8299ae'], ice: ['#c4e2ec', '#6590a3'] }[on] : ice ? ['#dff1fb', '#7d9db3'] : ['#c5cddb', '#6c7a92'], puffs = []; for (let i = 0, n = 3 + Math.round(5 * k); i < n; i++) { const life = 0.65 + 0.45 * rnd(), late = 0.1 * rnd(), j = (t - late) / life, R = (6 + 11 * k) * (0.6 + 0.6 * rnd()) * cs, dx = (side > 0 ? -1 : 0.5 - rnd()) * (8 + 50 * k * rnd()), dy = (8 + 30 * rnd()) * (0.5 + k); if (j <= 0 || j >= 1) continue; const z = R * Math.min(1, j * 5) * (j > 0.55 ? 1 - ((j - 0.55) / 0.45) ** 2 : 1), X = from[0] + (dx + (rnd() - 0.5) * 16) * cs * ease(j), Y = Math.min(floor - z * 0.75 - (side > 0 ? (X > far ? tall : land(X)) : 0), floor - from[1] - dy * cs * ease(j) + 8 * cs); puffs.push([X, Y, z], [X - z * 0.8, Y + z * 0.3, z * 0.66], [X + z * 0.85, Y + z * 0.25, z * 0.7]); }
    for (const [c, m] of [[edge, nar ? 1 : 1.6], [fill, 0]]) { x.fillStyle = c; for (const [X, Y, z] of puffs) if (z > 0.3) { x.beginPath(); x.arc(X, Y, z + m, 0, TAU); x.fill(); } }
    if (side > 0 && t < 0.2) { const c = [far - 2 * cs - S * 16 * cs + 6 * cs, floor - tall - Co * 24 * cs], R = (9 + 21 * k) * cs * (t < 0.05 ? 0.5 + t * 10 : 1 - (t - 0.05) * 2.5); for (const [m, col, ed] of [[1, '#ffd23f', '#0b1220'], [0.52, '#fff', null]]) poly(x, Array.from({ length: 16 }, (_, i) => { const q = R * m * (i % 2 ? 0.5 : i % 4 ? 0.85 : 1.1); return [c[0] + q * Math.cos(i * TAU / 16 + 0.2), c[1] + q * Math.sin(i * TAU / 16 + 0.2)]; }), col, ed, nar ? 0.9 : 1.4); }
    x.restore();
  }
  return { road, cut, car, crash, trip, weather, tree, pose, roll, under };
})();
