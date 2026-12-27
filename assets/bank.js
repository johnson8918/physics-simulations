/* The banked curve, seen from behind the car: a road in true perspective that bends to the left, or to the right when it is drawn mirrored, cut open along the front.
   Everything on the front cut lies in the plane of the page, so the bank angle, the car and the forces keep their exact angles.
   Bank.road(x, o)   sky, land, the road and its rail or wall. It runs away from the front cut
   Bank.cut(x, o)    the earth and the layers of the road along the front cut
   Bank.car(x, o)    the car, its back wheels on the front cut: a family car, or an open-wheel race car when o.race
   o: { w, h        the picture's size          x0, floor   the inner edge of the road on the front cut
        L, a        the road's width in pixels, its bank angle in radians
        bend        radius of the curve in pixels   run     distance driven in pixels
        cs          car scale (1 is 100 pixels wide)   u    the car's middle along the slope, in pixels from the inner edge
        wet, snow    the road's surface      pizza   a pizza sign on the family car's roof, and slices that fly in a crash
        flip        the caller draws mirrored, for a curve to the right: road markings, scenery and words stay the right way round
        vx          where the eye is, if not at its usual place
        rails       [side, from, to] for each guardrail: side 1 on the outer edge, -1 on the inner, from and to in pixels along the road
        ice, race, nar      boxes   200 kg boxes on board (a part of one is drawn thinner; null hides them)   wing   0 to 1
        hit         { side, k, t }: the car went off the outer (1) or inner (-1) edge t seconds ago; k from 0 to 1 is how hard }
   Bank.crash(x, o)  dust and flying bits, over the car. The car's own place and dents come from o.hit too */
window.Bank = (() => {
  const TAU = Math.PI * 2, EDGE = '#f1f5fb', INK = '#0b1220';
  const poly = (x, q, fill, edge, w = 1.5) => { x.beginPath(); q.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.closePath(); if (fill) { x.fillStyle = fill; x.fill(); } if (edge) { x.strokeStyle = edge; x.lineWidth = w; x.lineJoin = 'round'; x.stroke(); } };
  const line = (x, q, c, w) => { x.beginPath(); q.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.strokeStyle = c; x.lineWidth = w; x.lineCap = x.lineJoin = 'round'; x.stroke(); };
  const box = (x, a, b, w, h, r, fill, edge = EDGE, lw = 2) => { r = Math.max(0, Math.min(r, w / 2, h / 2)); x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); if (fill) { x.fillStyle = fill; x.fill(); } if (edge) { x.strokeStyle = edge; x.lineWidth = lw; x.stroke(); } };
  /* the eye: straight in front of (vx, vy) on the front cut, D pixels away from it */
  const eye = o => ({ vx: o.vx ?? o.w * (o.nar ? 0.3 : 0.36), vy: o.floor - (o.nar ? Math.min(116, o.floor - 42) : Math.min(262, o.floor - 78)), D: o.nar ? 250 : 470 });
  /* a point `s` pixels along the curve, X to the right of the inner edge and Y above the ground */
  function lens(o) { const { vx, vy, D } = eye(o), R = o.bend; return (X, Y, s) => { const t = s / R, q = R + X, z = q * Math.sin(t), k = D / (D + z); return [vx + (o.x0 + q * Math.cos(t) - R - vx) * k, vy + (o.floor - Y - vy) * k, k]; }; }

  function road(x, o) {
    const { w, h, floor, L, a, nar, ice, race, run, wet, snow } = o, { vy } = eye(o), P = lens(o), S = Math.sin(a), Co = Math.cos(a), n = 32, far = o.bend * 1.3, at = [], u = nar ? 0.55 : 1; for (let i = 0; i <= n; i++) at.push(far * (i / n) ** 2.4);
    const on = (d, s, up = 0) => P(d * Co, d * S + up, s), band = (d0, d1, c) => poly(x, [...at.map(s => on(d0, s)), ...at.slice().reverse().map(s => on(d1, s))], c), side = (X0, Y0, X1, Y1, c) => poly(x, [...at.map(s => P(X0, Y0, s)), ...at.slice().reverse().map(s => P(X1, Y1, s))], c);
    const each = (gap, from, go) => { const s0 = -(run % gap), k0 = Math.floor(run / gap); for (let i = Math.min(38, Math.floor(far / gap)); i >= 0; i--) { const s = s0 + i * gap; if (s >= from && s < far) go(s, k0 + i); } };
    x.save(); x.beginPath(); x.rect(0, 0, w, h); x.clip();
    /* dusk sky, hills and, far away, a flyover or a grandstand: all dim */
    const own = () => { if (o.flip) { x.translate(w, 0); x.scale(-1, 1); } }, U = d => o.flip ? L - d : d, strip = (d0, d1, c) => band(U(d0), U(d1), c); x.save(); own();
    const g = x.createLinearGradient(0, 0, 0, vy); g.addColorStop(0, '#0e1a33'); g.addColorStop(1, '#27456b'); x.fillStyle = g; x.fillRect(0, 0, w, vy + 1); const hill = (amp, c, f, ph) => { x.beginPath(); x.moveTo(0, vy + 1); for (let i = 0; i <= 40; i++) { const q = i / 40; x.lineTo(w * q, vy - amp * u * (0.55 + 0.3 * Math.sin(q * f + ph) + 0.15 * Math.sin(q * f * 2.7 + ph * 2))); } x.lineTo(w, vy + 1); x.closePath(); x.fillStyle = c; x.fill(); }; hill(34, '#213c5e', 7, 1); 
    if (race) { const q = w * 0.62, b = w * 0.34, t = 24 * u; x.fillStyle = '#2a4468'; poly(x, [[q, vy], [q, vy - t * 0.45], [q + b, vy - t], [q + b, vy]], '#2a4468'); for (let i = 1; i < 4; i++) line(x, [[q + 3, vy - t * 0.45 * i / 4], [q + b, vy - t * i / 4]], '#3b5a83', 1); poly(x, [[q - 4, vy - t * 1.35], [q + b, vy - t * 1.75], [q + b, vy - t * 1.6], [q - 4, vy - t * 1.2]], '#35527a'); for (const i of [0.2, 0.55, 0.9]) line(x, [[q + b * i, vy - t * 1.3], [q + b * i, vy - t * 0.6]], '#35527a', 1.2); }
    else { const y = vy - 17 * u; x.fillStyle = '#35527a'; x.fillRect(w * 0.5, y, w * 0.5, 5 * u); x.fillStyle = '#2e4a70'; for (let q = w * 0.56; q < w; q += 62 * u) x.fillRect(q, y, 5 * u, vy - y); }
    hill(12, '#1f3b45', 11, 3);
    x.restore();
    const grass = x.createLinearGradient(0, vy, 0, floor); grass.addColorStop(0, snow ? '#6d879b' : '#1f3f3c'); grass.addColorStop(1, snow ? '#a9bccb' : '#2b5339'); x.fillStyle = grass; x.fillRect(0, vy, w, h - vy);
    /* mown stripes on the grass inside the curve keep its bend readable */
    for (const [p, q] of [[-150, -95], [-300, -215], [-560, -400]]) side(p * u, 0, q * u, 0, snow ? 'rgba(255,255,255,.16)' : 'rgba(120,190,130,.07)'); if (o.pizza) for (const [p, q] of [[-150, -95], [-300, -215], [-560, -400]]) side(L - p * u, 0, L - q * u, 0, snow ? 'rgba(255,255,255,.16)' : 'rgba(120,190,130,.07)'); side(-20 * u, 0, 0, 0, race ? '#8a7350' : snow ? '#dfe8f0' : '#6b6a63');
    /* grass on top of the bank, then the road */
    const top = [L * Co, L * S], cr = nar ? 12 : 18; side(top[0], top[1], top[0] + cr, top[1], snow ? '#dfe8f0' : o.pizza ? '#6b6a63' : '#335f40'); band(0, L, ice ? '#6d9fbd' : race ? '#323846' : snow ? '#9aabbc' : wet ? '#2e3b50' : '#3c4452');
    if (ice) { strip(L * 0.3, L * 0.36, 'rgba(226,244,255,.28)'); strip(L * 0.62, L * 0.65, 'rgba(226,244,255,.22)'); } else { if (wet) { strip(L * 0.2, L * 0.25, 'rgba(150,195,235,.2)'); strip(L * 0.47, L * 0.55, 'rgba(150,195,235,.16)'); strip(L * 0.75, L * 0.78, 'rgba(150,195,235,.2)'); } for (const q of [0.36, 0.64]) strip(L * (q - 0.035), L * (q + 0.035), snow ? 'rgba(52,64,82,.62)' : 'rgba(12,17,28,.22)'); }
    /* puddles, or drifts of snow */
    if (wet || snow) each(nar ? 110 : 190, 0, (s, i) => { const d = U(L * (0.2 + 0.6 * ((i * 0.618 + 1000) % 1))), l = (nar ? 30 : 52), wd = L * 0.045, q = []; if (s + l > far) return; for (let j = 0; j < 14; j++) q.push(on(d + wd * Math.cos(j * TAU / 14), s + l / 2 * (1 + Math.sin(j * TAU / 14)))); poly(x, q, snow ? 'rgba(240,246,252,.75)' : 'rgba(150,200,240,.42)'); });
    if (ice) each(nar ? 60 : 105, 0, (s, i) => { const d = U(L * (0.16 + 0.66 * ((i * 0.618 + 1000) % 1))); if (s + 40 < far) line(x, [on(d, s), on(d, s + (nar ? 26 : 46))], 'rgba(240,250,255,.42)', Math.max(0.6, 2.4 * on(0, s)[2])); });
    else each(nar ? 170 : 300, 0, s => line(x, [on(L * 0.06, s), on(L * 0.94, s)], 'rgba(10,15,25,.4)', Math.max(0.6, 2 * on(0, s)[2])));
    if (race) { const gp = nar ? 38 : 64, kerb = (d0, d1) => { band(d0, d1, '#e9eef6'); each(gp * 2, -gp, s => { const p = Math.max(0, s), q = Math.min(far, s + gp); if (q > p) poly(x, [on(d0, p), on(d1, p), on(d1, q), on(d0, q)], '#d2485a'); }); }; kerb(0, L * 0.065); kerb(L * 0.935, L); band(L * 0.085, L * 0.1, '#e9eef6'); band(L * 0.9, L * 0.915, '#e9eef6'); }
    else { strip(L * 0.115, L * 0.14, '#ffcf3f'); strip(L * 0.86, L * 0.885, '#f4f7fb'); }
    /* a steel guardrail with curve signs, or a concrete wall with a fence */
    const X = top[0] + cr * 0.5, Y = top[1], post = (s, y0, y1, c, wd) => { const p = P(X, Y + y0 * u, s), q = P(X, Y + y1 * u, s); line(x, [p, q], c, Math.max(0.8, wd * u * p[2])); }, bump = o.hit && o.hit.side > 0 ? o.hit.k * 9 * u * Math.min(1, o.hit.t / 0.06) : 0, out = s => race ? 0 : bump * Math.max(0, 1 - s / (170 * u)) ** 1.5, rail = (y0, y1, c) => poly(x, [...at.map(s => P(X + out(s), Y + y0 * u, s)), ...at.slice().reverse().map(s => P(X + out(s) * 1.25, Y + y1 * u, s))], c);
    if (race) { each(nar ? 90 : 160, 0, s => post(s, 26, 62, '#5d7090', 2.4)); for (const y of [38, 50, 62]) line(x, at.map(s => P(X, Y + y * u, s)), 'rgba(130,150,185,.55)', 1); rail(0, 26, '#8d99ac'); rail(20, 26, '#4f79c9'); if (bump) { const q = 60 + 260 * o.hit.k, z = [0, q * 0.5 * u, q * u]; for (const [y, d] of [[6, 1], [11, 0.75], [15.5, 0.5]]) line(x, z.map((s, i) => P(X, Y + (y + (i === 1 ? 1.4 : 0)) * u, s * d)), '#3f4a5e', nar ? 1.4 : 2.4); } each(nar ? 130 : 230, 0, s => post(s, 1, 19, '#6b778c', 1.6)); }
    else for (const [sd, from, to] of o.rails || [[1, 0, far]]) {
      /* one guardrail, turned down into the ground at any end that shows, with curve signs behind it on the outer edge */
      const end = Math.min(to, far), X1 = sd > 0 ? X : -cr * 0.5, Y1 = sd > 0 ? Y : 0, z = o.rails ? s => Math.max(0, Math.min(1, from > 0 ? (s - from) / (90 * u) : 1, to < far ? (to - s) / (90 * u) : 1)) : () => 1; if (end <= from) continue;
      const list = o.rails ? [from, ...at.filter(s => s > from && s < end), ...(from > 0 ? [from + 90 * u] : []), ...(to < far ? [to - 90 * u] : []), end].filter(s => s >= from && s <= end).sort((p, q) => p - q) : at, pt = (s, y, m) => P(X1 + sd * out(s) * m, Y1 + y * u * z(s), s), strap = (y0, y1, c) => poly(x, [...list.map(s => pt(s, y0, 1)), ...list.slice().reverse().map(s => pt(s, y1, 1.25))], c), here = (gap, a0, go) => each(gap, a0, s => { if (s >= from && s <= end) go(s); });
      here(nar ? 80 : 140, 0, s => { const p = P(X1, Y1, s), q = P(X1, Y1 + 22 * u * z(s), s); line(x, [p, q], '#6d7c94', Math.max(0.8, 5 * u * p[2])); }); strap(9, 22, '#a9b6c9'); strap(14, 16.5, '#75849d'); line(x, list.map(s => pt(s, 22, 1.25)), '#e3eaf4', 1);
      if (sd > 0) here(nar ? 320 : 560, nar ? 40 : 70, s => { const p = P(X + cr * 0.4, Y, s), k = p[2] * u; if (k < 0.1) return; line(x, [p, [p[0], p[1] - 40 * k]], '#8d9ab0', Math.max(1, 3 * k)); const bw = 30 * k, bh = 36 * k, a0 = p[0] - bw / 2, b0 = p[1] - 72 * k; box(x, a0, b0, bw, bh, 2 * k, '#f5c63c', '#1a1f2c', Math.max(0.8, 1.4 * k)); poly(x, [[a0 + bw * 0.62, b0 + bh * 0.14], [a0 + bw * 0.88, b0 + bh * 0.14], [a0 + bw * 0.42, b0 + bh * 0.5], [a0 + bw * 0.88, b0 + bh * 0.86], [a0 + bw * 0.62, b0 + bh * 0.86], [a0 + bw * 0.14, b0 + bh * 0.5]], '#1a1f2c'); });
    }
    x.restore();
  }

  function cut(x, o) {
    const { w, h, x0, floor, L, a, nar, ice, snow } = o, turf = snow ? '#dfe8f0' : '#4f8a5c', S = Math.sin(a), Co = Math.cos(a), T = [x0 + L * Co, floor - L * S], cr = nar ? 12 : 18, q = [Math.min(w - 2, T[0] + cr + (floor - T[1]) * 0.35), floor], E = [[0, floor], [x0, floor], T, [T[0] + cr, T[1]], q, [w, floor]];
    x.save(); x.beginPath(); x.rect(0, 0, w, h); x.clip(); poly(x, [...E, [w, h], [0, h]], '#3a3029'); line(x, [[0, floor + 1.5], [x0, floor + 1.5]], turf, nar ? 3 : 4); line(x, [T, [T[0] + cr, T[1]], q, [w, floor + 1.5]], turf, nar ? 3 : 4);
    /* stones in the fill, kept inside the bank */
    let r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647; rnd(); rnd(); x.fillStyle = '#4f4337'; for (let i = 0; i < 60; i++) { const d = rnd() * L * Co, y = rnd() * L * 0.62 + 5; if (d * Math.tan(a) - y < (nar ? 14 : 26)) continue; x.beginPath(); x.ellipse(x0 + d, floor - y, nar ? 1.8 : 3, nar ? 1.1 : 1.9, i, 0, TAU); x.fill(); }
    /* asphalt on a gravel bed */
    x.translate(x0, floor); x.rotate(-a); const t = nar ? 3.6 : 7; x.fillStyle = '#7a6f62'; x.fillRect(0, t, L, t * 0.45); x.fillStyle = ice ? '#4b5a6b' : '#232936'; x.fillRect(0, 0, L, t); if (ice) { x.fillStyle = '#d8f1ff'; x.fillRect(0, 0, L, t * 0.36); } x.strokeStyle = ice ? '#f2fbff' : '#a5b2c6'; x.lineWidth = nar ? 1.4 : 2; x.beginPath(); x.moveTo(0, 0); x.lineTo(L, 0); x.stroke(); x.restore();
  }

  /* where the car is and how it leans. After a crash it knocks the rail and rocks, or drops its inner wheels onto the grass */
  const RAD = Math.PI / 180, ease = t => 1 - (1 - Math.max(0, Math.min(1, t))) ** 2;
  function pose(o) {
    const { a, cs, x0, floor, u, hit } = o, at = (d, b = a) => [x0 + Math.cos(b) * d, floor - Math.sin(b) * d]; if (!hit) return { a, c: at(u) };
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
        for (const d of [-1, 1]) { x.save(); x.scale(d, 1); if (bad && d === sd) { const z = 3 + 8 * dk; poly(x, [[27, -36], [45 - z, -35], [41 - z, -31], [45 - z, -26], [30, -26]], '#4a2230', EDGE, 1.3); poly(x, [[27, -36], [33, -36], [31, -31], [34, -26], [30, -26]], '#ff5a6a', null); x.restore(); box(x, d * 32 - 4.5, -13.6 + 3 * dk, 9, 3.4, 1.7, '#c8d2e0', INK, 0.9); continue; } poly(x, [[27, -36], [45, -36], [46, -26], [30, -26]], '#ff5a6a', EDGE, 1.3); x.fillStyle = '#ffd9b0'; x.fillRect(31, -30, 8, 2.6); x.fillStyle = '#ffb3ba'; x.fillRect(31, -34, 11, 1.8); x.restore(); box(x, d * 32 - 4.5, -13.6, 9, 3.4, 1.7, '#c8d2e0', INK, 0.9); }
        box(x, -11, -32.5, 22, 8.5, 1.4, '#eef2f8', INK, 1.1); x.fillStyle = '#7f8ca3'; for (let i = 0; i < 5; i++) x.fillRect(-7.6 + i * 3.4, -29.6, 2, 3);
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

  /* the crash itself: a star at the knock, dust, and bits that fly off, land and stay */
  function crash(x, o) {
    const { hit, a, cs, x0, floor, L, w, h, ice, race, nar } = o; if (!hit) return; const { side, k, t } = hit, T = Math.tan(a), far = x0 + L * Math.cos(a), cr = nar ? 12 : 18, tall = L * Math.sin(a);
    const land = X => X < x0 ? 0 : X < far ? (X - x0) * T : X < far + cr ? tall : Math.max(0, tall - (X - far - cr) / 0.35);
    let r = 41 + (side > 0 ? 7 : 0) + (race ? 100 : 0); const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 4; i++) rnd();
    const S = Math.sin(a), Co = Math.cos(a), from = side > 0 ? [far - 4 * cs, tall + 14 * cs] : [x0 - 4 * cs, 5 * cs];
    x.save(); x.beginPath(); x.rect(0, 0, w, h); x.clip();
    /* the grass that the inner wheels push up */
    if (side < 0) { const p = pose(o), q = p.c[0] - Math.cos(p.a) * 50 * cs, z = ease(t / 0.4) * (0.9 + 0.8 * k); poly(x, [[q - 13 * z * cs, floor + 2], [q - 9 * z * cs, floor - 7 * z * cs], [q - 2 * cs, floor - 9 * z * cs], [q + 9 * cs, floor - 4 * z * cs], [q + 17 * cs, floor + 2]], '#6a5238', '#0b1220', 1.2); line(x, [[q - 10 * z * cs, floor - 7 * z * cs], [q - 2 * cs, floor - 9.5 * z * cs], [q + 5 * cs, floor - 6 * z * cs]], '#4f8a5c', nar ? 2 : 3.4); }
    const kinds = o.pizza ? ['pizza', side < 0 ? 'turf' : '#5b8ce6', 'pizza', side < 0 ? 'dirt' : '#c8d2e0'] : side < 0 ? ['turf', 'dirt', 'turf', 'dirt', 'turf', race ? '#c084fc' : '#5b8ce6'] : race ? ['#c084fc', '#8d99ac', '#5b8ce6', '#c084fc', '#c8d2e0'] : ['#5b8ce6', '#ff5a6a', '#c8d2e0', '#5b8ce6', '#ffb3ba'];
    for (let i = 0, n = 4 + Math.round(9 * k); i < n; i++) {
      const kind = kinds[i % kinds.length], z = (2.6 + 3.2 * rnd()) * (nar ? 0.72 : 1) * (0.8 + 0.4 * k), back = side > 0 ? rnd() < 0.72 ? -1 : 0.55 : rnd() < 0.5 ? -0.7 : 0.8; let X = from[0], Y = from[1] + 12 * cs * rnd(), u = back * (30 + 210 * k * rnd() + 40 * rnd()) * (0.35 + 0.65 * cs), v = (70 + 90 * rnd() + 190 * k * rnd()) * (0.35 + 0.65 * cs), turn = rnd() * 6, spin = (rnd() - 0.5) * 24, still = 0; const G = 760 * (0.35 + 0.65 * cs);
      for (let q = 0; q < Math.min(t, 2.4) && !still; q += 1 / 60) { X += u / 60; v -= G / 60; Y += v / 60; turn += spin / 60; X = Math.max(z * 1.5, X); const g = land(X) + z * 0.45; if (Y < g) { Y = g; if (v < -70) { v *= -0.3; u *= 0.45; spin *= 0.4; } else still = 1; } }
      x.save(); x.translate(X, floor - Y); x.rotate(turn); if (kind === 'pizza') { const p = z * 1.5; poly(x, [[-p, -p * 0.75], [p, -p * 0.75], [0, p]], '#ffd23f', '#7a3b12', 1); line(x, [[-p, -p * 0.8], [p, -p * 0.8]], '#c98a3a', nar ? 1.8 : 3); x.fillStyle = '#d23c4d'; for (const [q, r] of [[-0.35, -0.25], [0.32, -0.2], [0, 0.3]]) { x.beginPath(); x.arc(q * p, r * p, p * 0.18, 0, TAU); x.fill(); } } else if (kind === 'turf' || kind === 'dirt') { poly(x, [[-z, z * 0.6], [-z * 0.9, -z * 0.3], [0, -z * 0.7], [z, -z * 0.2], [z * 0.8, z * 0.7]], '#6a5238', '#0b1220', 1); if (kind === 'turf') line(x, [[-z * 0.8, -z * 0.35], [0, -z * 0.75], [z * 0.85, -z * 0.3]], '#5fa06c', nar ? 1.6 : 2.4); } else poly(x, i % 2 ? [[-z, z * 0.5], [-z * 0.4, -z * 0.8], [z, -z * 0.2], [z * 0.5, z * 0.7]] : [[-z * 1.2, z * 0.4], [z * 0.3, -z * 0.7], [z, z * 0.5]], kind, EDGE, nar ? 0.8 : 1.1); x.restore();
    }
    /* dust: flat puffs that swell, drift back over the road and shrink away */
    const [fill, edge] = side < 0 ? ['#a8906d', '#5d4b34'] : ice ? ['#dff1fb', '#7d9db3'] : ['#c5cddb', '#6c7a92'], puffs = []; for (let i = 0, n = 3 + Math.round(5 * k); i < n; i++) { const life = 0.65 + 0.45 * rnd(), late = 0.1 * rnd(), j = (t - late) / life, R = (6 + 11 * k) * (0.6 + 0.6 * rnd()) * cs, dx = (side > 0 ? -1 : 0.5 - rnd()) * (8 + 50 * k * rnd()), dy = (8 + 30 * rnd()) * (0.5 + k); if (j <= 0 || j >= 1) continue; const z = R * Math.min(1, j * 5) * (j > 0.55 ? 1 - ((j - 0.55) / 0.45) ** 2 : 1), X = from[0] + (dx + (rnd() - 0.5) * 16) * cs * ease(j), Y = Math.min(floor - z * 0.75 - (side > 0 ? (X > far ? tall : land(X)) : 0), floor - from[1] - dy * cs * ease(j) + 8 * cs); puffs.push([X, Y, z], [X - z * 0.8, Y + z * 0.3, z * 0.66], [X + z * 0.85, Y + z * 0.25, z * 0.7]); }
    for (const [c, m] of [[edge, nar ? 1 : 1.6], [fill, 0]]) { x.fillStyle = c; for (const [X, Y, z] of puffs) if (z > 0.3) { x.beginPath(); x.arc(X, Y, z + m, 0, TAU); x.fill(); } }
    if (side > 0 && t < 0.2) { const c = [far - 2 * cs - S * 16 * cs + 6 * cs, floor - tall - Co * 24 * cs], R = (9 + 21 * k) * cs * (t < 0.05 ? 0.5 + t * 10 : 1 - (t - 0.05) * 2.5); for (const [m, col, ed] of [[1, '#ffd23f', '#0b1220'], [0.52, '#fff', null]]) poly(x, Array.from({ length: 16 }, (_, i) => { const q = R * m * (i % 2 ? 0.5 : i % 4 ? 0.85 : 1.1); return [c[0] + q * Math.cos(i * TAU / 16 + 0.2), c[1] + q * Math.sin(i * TAU / 16 + 0.2)]; }), col, ed, nar ? 0.9 : 1.4); }
    x.restore();
  }
  return { road, cut, car, crash };
})();
