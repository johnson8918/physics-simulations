/* A coil turning between two magnets, drawn from a raised corner view. Shared by the split ring page and the AC page; needs kit.js.
   Axes: x runs from N to S, y is up, z comes toward the viewer along the axle. Lengths are in units of the coil's half width a.
   phi is the angle of side A, counterclockwise from the S side. I is the conventional current in side A: + toward the viewer, − away. */
const Coil = (() => {
  const { C, TAU, clamp, mix, txt, sym, disc, line, arrow, rr, FLOW, carrier } = Kit;
  const A = '#ffb35c', B = '#9a6bff', CAM = [0.333, 0.616, 0.714], RI = 0.29, RO = 0.52, RM = 0.405, GAP = 11 * Math.PI / 180, DEAD = 6 * Math.PI / 180;
  const wrap = q => { q %= TAU; return q > Math.PI ? q - TAU : q <= -Math.PI ? q + TAU : q; };
  const dot = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2], at = (r, q, z) => [r * Math.cos(q), r * Math.sin(q), z];
  const shade = (h, k) => { const n = parseInt(h.slice(1), 16); return 'rgb(' + [n >> 16, n >> 8 & 255, n & 255].map(v => Math.round(clamp(k > 1 ? mix(v, 255, k - 1) : v * k, 0, 255))) + ')'; };
  const onGap = phi => Math.abs(Math.cos(phi)) < Math.sin(DEAD);
  /* +1 when side A is on the right (S) side, −1 on the left */
  const side = phi => Math.cos(phi) >= 0 ? 1 : -1;

  /* o: {cx, cy, a, phi, rings, I, J, flow, run, forces, vel, source, level, nar}. J is the current leaving the right brush. run.c and run.w hold how far the marks have moved. */
  function draw(x, o) {
    /* on a narrow picture the coil and magnets are a little shorter, so that everything can be bigger */
    const { a, phi, rings, nar } = o, LZ = nar ? 0.95 : 1.2, MX = nar ? 1.84 : 2.07, r0 = LZ + 0.9, ringZ = rings === 'split' ? { A: [r0, r0 + 0.4], B: [r0, r0 + 0.4] } : { A: [r0 + 0.32, r0 + 0.56], B: [r0 - 0.2, r0 + 0.04] }, P = p => [o.cx + a * (0.906 * p[0] - 0.423 * p[2]), o.cy + a * (0.26 * p[0] - 0.788 * p[1] + 0.558 * p[2])];
    const poly = (ps, fill, edge = '#0a101d', lw = 1) => { x.beginPath(); ps.map(P).forEach((q, i) => i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])); x.closePath(); x.fillStyle = fill; x.fill(); if (edge) { x.strokeStyle = edge; x.lineWidth = lw; x.lineJoin = 'round'; x.stroke(); } };
    const box = (x0, x1, y0, y1, z0, z1, col, e) => { poly([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], shade(col, 1.22), e); poly([[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]], shade(col, 0.72), e); poly([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], col, e); };
    const L3 = (ps, col, w) => line(x, ps.map(P), col, w), ww = Math.max(4.6, a * 0.085), mr = o.flow === 'I' ? Math.max(3.3, a * 0.066) : Math.max(3.9, a * 0.074), F = FLOW[o.flow];

    /* magnets and field */
    box(-MX, -1.5, -0.6, 0.6, -LZ, LZ, '#d23c4c', '#ffffff66'); box(1.5, MX, -0.6, 0.6, -LZ, LZ, '#2f63cf', '#ffffff66');
    for (const [q, t] of [[-(1.5 + MX) / 2, 'N'], [(1.5 + MX) / 2, 'S']]) { const c = P([q, 0, LZ]); txt(x, t, c[0], c[1], { a: 'center', s: Math.round(Math.min(a * 0.36, (MX - 1.5) * a * 0.72)), w: 800, c: '#fff' }); }
    for (const z of nar ? [-0.5, 0.45] : [-0.55, 0.2, 0.95]) { const p = P([-1.44, 0, z]), q = P([1.42, 0, z]); arrow(x, ...p, ...q, 'rgba(200,190,255,.34)', 1.5); }

    /* the coil's path from ring A, down side A, across the back, up side B, to ring B */
    const Z = ringZ, pA = phi, pB = phi + Math.PI, pts = [at(RM, pA, Z.A[1]), at(RM, pA, LZ), at(1, pA, LZ), at(1, pA, -LZ), at(1, pB, -LZ), at(1, pB, LZ), at(RM, pB, LZ), at(RM, pB, Z.B[1])];
    const len = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]), S = [0]; for (let i = 1; i < pts.length; i++) S.push(S[i - 1] + len(pts[i], pts[i - 1]));
    const g = nar ? 0.5 : 0.43, off = ((o.run.c % g) + g) % g;
    const still = !o.I && o.flow === 'I'; const marks = (s0, s1, p0, p1) => { if (still) return; const u = P(p0), v = P(p1), L = Math.hypot(v[0] - u[0], v[1] - u[1]); if (L < a * 0.05) return; const an = Math.atan2(v[1] - u[1], v[0] - u[0]) + (-(o.I || o.last || 1) * F.dir < 0 ? Math.PI : 0); for (let s = Math.ceil((s0 - off) / g - 1e-9) * g + off; s < s1; s += g) { const k = (s - s0) / (s1 - s0), e = Math.min(k, 1 - k) * L; if (e > mr * 0.5) carrier(x, o.flow, mix(u[0], v[0], k), mix(u[1], v[1], k), an, mr); } };
    const wire = (p, q, col) => { L3([p, q], '#0a101d', ww + 4); L3([p, q], col, ww); };
    const axle = (u, v, cap) => { const p = P([0, 0, u - 0.01]), q = P([0, 0, v + 0.01]), w = a * 0.12; for (const [col, k] of [['#0a101d', w + 3], ['#66748c', w]]) { x.strokeStyle = col; x.lineWidth = k; x.lineCap = 'butt'; x.beginPath(); x.moveTo(...p); x.lineTo(...q); x.stroke(); if (cap) { const e = cap === 'front' ? q : p; x.fillStyle = col; x.beginPath(); x.arc(e[0], e[1], k / 2, 0, TAU); x.fill(); } } };
    const mid = [0, 0, -LZ], jobs = [];
    const add = (p, q, col, i) => jobs.push([dot(CAM, p.map((v, k) => (v + q[k]) / 2)), () => { wire(p, q, col); if (i !== undefined) marks(S[i], S[i + 1], p, q); }]);
    add(pts[1], pts[2], A, 1); add(pts[2], pts[3], A, 2); add(pts[4], pts[5], B, 4); add(pts[5], pts[6], B, 5); add(at(RM, pA, Z.A[0]), pts[1], A); add(at(RM, pB, Z.B[0]), pts[6], B);
    jobs.push([dot(CAM, mid) - 0.01, () => { L3([pts[3], mid, pts[4]], '#0a101d', ww + 4); L3([pts[3], mid], A, ww); L3([mid, pts[4]], B, ww); marks(S[3], S[4], pts[3], pts[4]); }]);
    for (const [u, v] of [[-LZ - 0.35, -LZ], [-LZ, 0], [0, LZ], [LZ, Z.B[0]]]) jobs.push([dot(CAM, [0, 0, (u + v) / 2]), () => axle(u, v, u < -LZ)]);
    jobs.sort((p, q) => p[0] - q[0]).forEach(j => j[1]());

    /* outside circuit: down from each brush to the source */
    const sp = side(phi), cA = rings === 'split' ? (sp > 0 ? 0 : Math.PI) : 0, zl = r0 + (rings === 'split' ? 0.2 : -0.08), zr = r0 + (rings === 'split' ? 0.2 : 0.44);
    const bl = P([-RO - 0.36, 0, zl]), br = P([RO + 0.36, 0, zr]), sy = o.cy + a * (nar ? 2.3 : 2.4), sx = o.cx - a * (nar ? 0.9 : 1), hw = a * (o.source === 'battery' ? 0.44 : 0.27);
    const lw = [[sx - hw, sy], [bl[0], sy], bl], rw = [br, [br[0], sy], [sx + hw, sy]], ow = Math.max(4.5, a * 0.066);
    const out = (p, k) => { line(x, p, '#0a101d', ow + 4); line(x, p, '#93a2bb', ow); if (!o.J && o.flow === 'I') return; const G = a * (nar ? 0.48 : 0.4), L = p.slice(1).map((q, i) => Math.hypot(q[0] - p[i][0], q[1] - p[i][1])), T = L.reduce((m, n) => m + n, 0); for (let s = (((o.run.w * a + k) % G) + G) % G; s < T; s += G) { let r = s, i = 0; while (r > L[i]) r -= L[i++]; if (Math.min(s, T - s) < mr * 1.9) continue; const q = r / L[i]; carrier(x, o.flow, mix(p[i][0], p[i + 1][0], q), mix(p[i][1], p[i + 1][1], q), Math.atan2(p[i + 1][1] - p[i][1], p[i + 1][0] - p[i][0]) + ((o.J || o.lastJ || 1) * F.dir < 0 ? Math.PI : 0), mr); } };
    out(lw, 0);
    /* rings and brushes */
    const brush = (d, z) => box(d > 0 ? RO : -RO - 0.36, d > 0 ? RO + 0.36 : -RO, -0.1, 0.1, z - 0.11, z + 0.11, '#c3ccd9');
    const ring = (t0, t1, z, col, part) => { const n = Math.max(3, Math.ceil((t1 - t0) / 0.13)), T = Array.from({ length: n + 1 }, (_, i) => t0 + (t1 - t0) * i / n);
      if (part === 0) for (let i = 0; i < n; i++) { const m = (T[i] + T[i + 1]) / 2; if (-(Math.cos(m) * CAM[0] + Math.sin(m) * CAM[1]) > 0) poly([at(RI, T[i], z[0]), at(RI, T[i + 1], z[0]), at(RI, T[i + 1], z[1]), at(RI, T[i], z[1])], shade(col, 0.45), shade(col, 0.45)); }
      if (part === 1) { for (let i = 0; i < n; i++) { const m = (T[i] + T[i + 1]) / 2; if (Math.cos(m) * CAM[0] + Math.sin(m) * CAM[1] > 0) poly([at(RO, T[i], z[0]), at(RO, T[i + 1], z[0]), at(RO, T[i + 1], z[1]), at(RO, T[i], z[1])], shade(col, 0.7), shade(col, 0.7)); }
        if (t1 - t0 < 6) for (const e of [t0, t1]) { const m = e === t0 ? [Math.sin(e), -Math.cos(e), 0] : [-Math.sin(e), Math.cos(e), 0]; if (dot(m, CAM) > 0) poly([at(RI, e, z[0]), at(RO, e, z[0]), at(RO, e, z[1]), at(RI, e, z[1])], shade(col, 0.55)); }
        if (t1 - t0 < 6) poly([...T.map(t => at(RO, t, z[1])), ...T.slice().reverse().map(t => at(RI, t, z[1]))], col, '#0a101d', 1.6);
        else { x.beginPath(); for (const r of [RO, RI]) T.map(t => P(at(r, t, z[1]))).forEach((q, i) => i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])); x.fillStyle = col; x.fill('evenodd'); x.strokeStyle = '#0a101d'; x.lineWidth = 1.6; x.stroke(); } } };
    
    const arcMarks = (p, z, contact, s0, dirn) => { const d = wrap(p - contact), T = RM * Math.abs(d); for (let s = dirn < 0 ? s0 - (((s0 - off) % g + g) % g) : s0 + ((off - s0) % g + g) % g; Math.abs(s - s0) < T; s += dirn * g) { const u = Math.abs(s - s0); if (u < 0.08) continue; const q = p - Math.sign(d) * u / RM, c = P(at(RM, q, z)), e = P(at(RM, q - Math.sign(d) * 0.05 * dirn, z)); carrier(x, o.flow, c[0], c[1], Math.atan2(e[1] - c[1], e[0] - c[0]) + (-(o.I || o.last || 1) * F.dir < 0 ? Math.PI : 0), mr); } };
    brush(-1, zl);
    if (rings === 'split') {
      const h = Math.PI / 2 - GAP, two = [[pA, A], [pB, B]].sort((p, q) => Math.sin(p[0]) - Math.sin(q[0]));
      two.forEach(([p, c]) => ring(p - h, p + h, Z.A, c, 0)); axle(Z.A[0], Z.A[1] + 0.12, 'front'); two.forEach(([p, c]) => ring(p - h, p + h, Z.A, c, 1));
      if (o.I) { arcMarks(pA, Z.A[1], cA, 0, -1); arcMarks(pB, Z.A[1], cA + Math.PI, S[7], 1); }
    } else {
      ring(0, TAU, Z.B, B, 0); axle(Z.B[0], Z.A[0]); L3([at(RM * 0.62, pA, Z.B[0]), at(RM * 0.62, pA, Z.A[0])], A, ww * 0.8); ring(0, TAU, Z.B, B, 1); if (o.I) arcMarks(pB, Z.B[1], Math.PI, S[7], 1);
      axle(Z.B[1], Z.A[0]); L3([at(RM * 0.62, pA, Z.B[1]), at(RM * 0.62, pA, Z.A[0])], A, ww * 0.8);
      ring(0, TAU, Z.A, A, 0); axle(Z.A[0], Z.A[1] + 0.12, 'front'); ring(0, TAU, Z.A, A, 1); if (o.I) arcMarks(pA, Z.A[1], 0, 0, -1);
    }
    brush(1, zr); out(rw, 0);

    /* source */
    if (o.source === 'battery') {
      const w = hw * 2, h = a * 0.36; x.fillStyle = '#ffd60a'; rr(x, sx - hw, sy - h / 2, w * 0.4, h, 4); x.fill(); x.fillStyle = '#26324a'; x.fillRect(sx - hw + w * 0.36, sy - h / 2, w * 0.64, h); x.strokeStyle = '#fff'; x.lineWidth = 1.8; rr(x, sx - hw, sy - h / 2, w, h, 4); x.stroke(); x.fillStyle = '#fff'; rr(x, sx - hw - a * 0.06, sy - h * 0.22, a * 0.06, h * 0.44, 1); x.fill();
      txt(x, '+', sx - hw * 0.64, sy + 0.5, { a: 'center', s: Math.round(a * 0.28), w: 800, c: '#141b29' }); txt(x, '−', sx + hw * 0.55, sy + 0.5, { a: 'center', s: Math.round(a * 0.28), w: 800, c: '#fff' });
    } else if (o.source === 'ac') { disc(x, sx, sy, hw, '#0c1526', '#fff', 2.2); x.strokeStyle = '#fff'; x.lineWidth = 2.4; x.lineCap = 'round'; x.beginPath(); for (let i = -10; i <= 10; i++) { const q = [sx + i / 10 * hw * 0.62, sy - Math.sin(i / 10 * Math.PI) * hw * 0.36]; i > -10 ? x.lineTo(...q) : x.moveTo(...q); } x.stroke(); }
    else { const k = o.level || 0, G = hw * 2.1; if (k > 0.01) { const gr = x.createRadialGradient(sx, sy, hw * 0.7, sx, sy, G); gr.addColorStop(0, `rgba(255,224,110,${0.7 * k})`); gr.addColorStop(1, 'rgba(255,214,10,0)'); x.fillStyle = gr; x.beginPath(); x.arc(sx, sy, G, 0, TAU); x.fill(); } disc(x, sx, sy, hw, '#0c1526', null); disc(x, sx, sy, hw, `rgba(255,220,90,${0.05 + 0.95 * k})`, '#fff', 2.2); const c = k > 0.45 ? '#5a3a00' : '#ffd98a', q = hw * 0.62; line(x, [[sx - q, sy - q], [sx + q, sy + q]], c, 2.2); line(x, [[sx - q, sy + q], [sx + q, sy - q]], c, 2.2); }

    /* arrows and side labels on top */
    const bs = Math.max(9, a * 0.15), fs = Math.round(clamp(a * 0.23, 13.5, 18));
/* each force label takes the clearest of five spots around its arrow, and stays there until that spot gets crowded */
    const sg = [], near = (q, u, v) => { const dx = v[0] - u[0], dy = v[1] - u[1], k = clamp(((q[0] - u[0]) * dx + (q[1] - u[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(q[0] - u[0] - k * dx, q[1] - u[1] - k * dy); };
    { const s = pts.map(P); for (let i = 1; i < 7; i++) if (i !== 3) sg.push([s[i], s[i + 1] || s[i], ww / 2]); sg.push([s[3], s[4], ww / 2], [P([0, 0, -LZ - 0.35]), P([0, 0, Z.B[0]]), a * 0.06]); for (const z of [zl, zr]) sg.push([P([-0.85, 0, z]), P([0.85, 0, z]), a * 0.12], [P([0, -0.2, z]), P([0, 0.2, z]), a * 0.34]); for (const q of [pA, pB]) { const c = P(at(1, q, 0)); sg.push([c, c, bs]); } }
    const mags = [[-MX, -1.5], [1.5, MX]].map(([l, h]) => [[l, 0.6, -LZ], [h, 0.6, -LZ], [h, -0.6, -LZ], [h, -0.6, LZ], [l, -0.6, LZ], [l, 0.6, LZ]].map(P)), inside = (q, m) => m.reduce((c, u, i) => { const v = m[(i + 1) % m.length]; return (u[1] > q[1]) !== (v[1] > q[1]) && q[0] < (v[0] - u[0]) * (q[1] - u[1]) / (v[1] - u[1]) + u[0] ? !c : c; }, false);
    const tips = [], vec = (c, n, L, col, t, key) => { const p0 = [c[0] + n[0] * (bs + 2), c[1] + n[1] * (bs + 2)], p1 = [p0[0] + n[0] * L, p0[1] + n[1] * L]; arrow(x, ...p0, ...p1, '#0a101d', a * 0.075 + 3); arrow(x, ...p0, p1[0] - n[0] * 1.5, p1[1] - n[1] * 1.5, col, a * 0.06 + 0.8); sg.push([p0, p1, a * 0.07]); tips.push([p1, n, L, col, t, key]); };
    if (o.forces && o.I) for (const [p, d, key] of [[pA, o.I, 'A'], [pB, -o.I, 'B']]) vec(P(at(1, p, 0)), [0, d > 0 ? -1 : 1], a * 0.52 * (o.mag === undefined ? 1 : Math.max(0.42, o.mag)), C.YE, 'F', key);
    if (o.vel) for (const [p, key] of [[pA, 'A'], [pB, 'B']]) { const v = [-0.906 * Math.sin(p) * o.vel, (-0.26 * Math.sin(p) - 0.788 * Math.cos(p)) * o.vel], n = Math.hypot(...v); vec(P(at(1, p, 0)), v.map(q => q / n), a * 0.5 * n, C.GN, 'v', key); }
    for (const [p1, n, L, col, t, key] of tips) {
      const e = a * 0.13 + fs * 0.34 + Math.abs(n[0]) * fs * 0.2, m = [-n[1], n[0]], spots = [[1, 0.1], [-1, 0.1], [1, 0.34], [-1, 0.34]].map(([s, b]) => [p1[0] + m[0] * s * e - n[0] * a * b, p1[1] + m[1] * s * e - n[1] * a * b]).concat([[p1[0] + n[0] * fs * 0.85, p1[1] + n[1] * fs * 0.85]]);
      const room = spots.map((q, i) => Math.min(...sg.map(g => near(q, g[0], g[1]) - g[2])) - (i === 4 ? 3 : 0) - (mags.some(g => inside(q, g)) ? fs * 0.5 : 0) - (q[1] < (o.top || 0) + fs ? 40 : 0)), lab = o.run.lab = o.run.lab || {}, best = room.indexOf(Math.max(...room)); let i = lab[key + t]; if (i === undefined || o.still || room[i] < 0 || (room[i] < fs * 0.62 && room[best] > room[i] + 2)) i = best; lab[key + t] = i; sg.push([spots[i], spots[i], fs * 0.5]); sym(x, t, '', spots[i][0], spots[i][1] + 1, { a: 'center', c: col, s: fs });
    }
    for (const [p, t, col] of [[pA, 'A', A], [pB, 'B', B]]) { const c = P(at(1, p, 0)); if (t === 'A') disc(x, c[0], c[1], bs, col, '#0a101d', 2.4); else { x.fillStyle = col; rr(x, c[0] - bs * 0.95, c[1] - bs * 0.95, bs * 1.9, bs * 1.9, 3); x.fill(); x.strokeStyle = '#0a101d'; x.lineWidth = 2.4; x.stroke(); } txt(x, t, c[0], c[1] + 0.5, { a: 'center', s: Math.round(bs * 1.35), w: 800, c: t === 'A' ? '#141b29' : '#fff' }); }
    { const c = P([(1.5 + MX) / 2, 0.6, -LZ]); sym(x, 'B', '', c[0], c[1] - a * 0.2, { a: 'center', s: fs, c: '#cdc3ff' }); }
    return { cx: o.cx, cy: o.cy, a, angle: (mx, my) => { const u = (mx - o.cx) / a / 0.906, v = -((my - o.cy) / a - 0.26 * u) / 0.788; return Math.atan2(v, u); }, hit: (mx, my) => Math.hypot(mx - o.cx, my - o.cy) < a * 1.45 };
  }
  /* round arrow: dir +1 counterclockwise, −1 clockwise, 0 none */
  function turn(x, px, py, r, dir, col) {
    if (!dir) { x.save(); x.setLineDash([3, 4]); x.strokeStyle = '#8a9ab5'; x.lineWidth = 2; x.beginPath(); x.arc(px, py, r, 0, TAU); x.stroke(); x.restore(); line(x, [[px - r * 0.4, py], [px + r * 0.4, py]], '#8a9ab5', 2.4); return; }
    const s = -dir, a0 = dir > 0 ? 0.5 : Math.PI - 0.5, a1 = a0 + s * 4.6, w = Math.max(2.8, r * 0.2), h = r * 0.75; x.strokeStyle = x.fillStyle = col; x.lineWidth = w; x.lineCap = 'round'; x.beginPath(); x.arc(px, py, r, a0, a1, s < 0); x.stroke();
    const q = a1 + s * 0.18, c = [px + r * Math.cos(q), py + r * Math.sin(q)], t = q + s * Math.PI / 2 - s * 0.12, k = (f, l) => [c[0] + f * Math.cos(t) - l * Math.sin(t), c[1] + f * Math.sin(t) + l * Math.cos(t)]; x.beginPath(); x.moveTo(...k(h * 0.75, 0)); x.lineTo(...k(-h * 0.35, h * 0.6)); x.lineTo(...k(-h * 0.35, -h * 0.6)); x.closePath(); x.fill();
  }
  return { A, B, draw, turn, onGap, side, wrap };
})();
