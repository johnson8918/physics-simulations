/* Detailed objects and scenes shared by the simulations. Load after kit.js.
   Anything that stands still is drawn once onto a hidden picture (sheet) and then copied, so a frame stays cheap.
   Everything here is kept calmer and dimmer than the moving object, the vectors and the labels.
   Scenery.sheet(name, key, w, h, s, paint)  a hidden picture, redrawn only when key changes; s is the picture's pixel scale, scale(x)
   Scenery.put / tile / bend                 copy one, repeat one sideways, or copy one bent sideways like a building
   Each group below says what it draws. */
window.Scenery = (() => {
  const TAU = Math.PI * 2, store = {}, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t;
  const rnd = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647, EDGE = '#dfe7f2', INK = '#0b1220';
  const scale = x => x.getTransform().a;
  function sheet(name, key, w, h, s, paint) {
    const q = store[name] || (store[name] = { c: document.createElement('canvas') }), k = [key, w.toFixed(2), h.toFixed(2), s.toFixed(4)].join('|');
    if (q.key !== k) { q.key = k; q.c.width = Math.max(1, Math.ceil(w * s)); q.c.height = Math.max(1, Math.ceil(h * s)); const x = q.c.getContext('2d'); x.setTransform(s, 0, 0, s, 0, 0); x.clearRect(0, 0, w + 1, h + 1); x.lineJoin = x.lineCap = 'round'; paint(x, w, h); }
    return q.c;
  }
  /* on whole screen pixels, so nothing blurs */
  function put(x, c, px, py, s, a = 1) { x.save(); x.globalAlpha *= a; x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(c, Math.round(px * s), Math.round(py * s)); x.restore(); }
  function tile(x, c, px, py, s, W) { const w = c.width, end = W * s; let a = Math.round(px * s) % w; if (a > 0) a -= w; x.save(); x.setTransform(1, 0, 0, 1, 0, 0); for (; a < end; a += w) x.drawImage(c, a, Math.round(py * s)); x.restore(); }
  const box = (x, a, b, w, h, r = 0) => { r = Math.max(0, Math.min(r, w / 2, h / 2)); x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); };
  const fill = (x, c) => { x.fillStyle = c; x.fill(); }, edge = (x, c, w) => { x.strokeStyle = c; x.lineWidth = w; x.stroke(); };
  const path = (x, p, close) => { x.beginPath(); p.forEach((q, i) => i ? q.length === 4 ? x.quadraticCurveTo(...q) : x.lineTo(...q) : x.moveTo(...q)); if (close) x.closePath(); };

  /* ---- Lab glass: a sealed beaker on a hot plate. g: { cx, base, w, h }, w the inside width and base the inside bottom ---- */
  const Glass = {
    ry: g => g.w * 0.07,
    inside(x, g, pad = 0) { const l = g.cx - g.w / 2 + pad, r = g.cx + g.w / 2 - pad, q = g.w * 0.1, b = g.base - pad; x.beginPath(); x.moveTo(l, g.base - g.h); x.lineTo(l, b - q); x.quadraticCurveTo(l, b, l + q, b); x.lineTo(r - q, b); x.quadraticCurveTo(r, b, r, b - q); x.lineTo(r, g.base - g.h); x.closePath(); },
    back(x, g) { Glass.inside(x, g); fill(x, 'rgba(150,190,230,.07)'); x.beginPath(); x.ellipse(g.cx, g.base - g.h, g.w / 2, Glass.ry(g), 0, Math.PI, TAU); edge(x, 'rgba(200,220,245,.4)', 1.2); },
    /* a thermometer standing in the beaker; v from 0 to 1 is how far up the red column goes */
    thermometer(x, g, v) {
      const px = g.cx + g.w * 0.36, y1 = g.base - g.w * 0.1, y0 = g.base - g.h * 1.13, r = g.w * 0.034, top = mix(y1 - r * 2, y0 + r * 3, clamp(v, 0, 1));
      box(x, px - r, y0, 2 * r, y1 - y0, r); fill(x, 'rgba(226,236,248,.2)'); edge(x, 'rgba(226,236,248,.75)', 1.1);
      x.lineCap = 'butt'; x.beginPath(); x.moveTo(px, y1); x.lineTo(px, top); edge(x, '#ff5a6a', Math.max(1.8, r * 0.85)); x.beginPath(); x.arc(px, y1, r * 1.45, 0, TAU); fill(x, '#ff5a6a'); edge(x, 'rgba(226,236,248,.75)', 1.1);
      x.beginPath(); for (let i = 1; i < 12; i++) { const y = mix(y1 - r * 3, y0 + r * 3, i / 12); x.moveTo(px + r, y); x.lineTo(px + r * (i % 3 ? 0.35 : 0.05), y); } edge(x, 'rgba(226,236,248,.75)', 0.9);
    },
    /* water up to a level (pixels above the bottom); rough from 0 to 1 is how hard it boils, t a clock */
    water(x, g, level, rough, t) {
      if (level < 0.6) return; const l = g.cx - g.w / 2, r = g.cx + g.w / 2, y = g.base - level, ry = Math.min(Glass.ry(g), level * 0.6), wob = u => rough * g.w * 0.012 * (Math.sin(u * 23 + t * 11) + Math.sin(u * 41 - t * 17));
      x.save(); Glass.inside(x, g, 1); x.clip(); x.beginPath(); x.moveTo(l, g.base + 2); x.lineTo(l, y); for (let i = 0; i <= 24; i++) { const u = i / 24; x.lineTo(l + g.w * u, y + ry * Math.sqrt(Math.max(0, 1 - (2 * u - 1) ** 2)) + wob(u)); } x.lineTo(r, g.base + 2); x.closePath(); fill(x, 'rgba(58,146,206,.5)');
      x.beginPath(); for (let i = 0; i <= 48; i++) { const a = i / 48 * TAU; x.lineTo(g.cx + g.w / 2 * Math.cos(a), y + ry * Math.sin(a) + wob((Math.cos(a) + 1) / 2) * (Math.sin(a) > 0 ? 1 : 0.6)); } x.closePath(); fill(x, 'rgba(120,196,236,.42)'); edge(x, 'rgba(205,236,252,.85)', 1.3); x.restore();
    },
    /* ice cubes for m kilograms, about 80 g each, melted by the fraction f. They sit on the bottom until enough water is around them, then float.
       Gives back the water level and the height of the ice at the place `at` */
    cubes(x, g, m, f, T, at) {
      if (f >= 0.999) return 0; const cm = g.w / 13, full = 3.05 * cm, sz = Math.cbrt(1 - f), n = m * 12, rows = Math.ceil(n / 4 - 1e-6), R = rnd(17), list = [];
      for (let row = 0; row < rows + 1; row++) for (const [back, slots] of [[1, [1, 2, 0]], [0, [1, 2, 0, 3]]]) slots.forEach((c, k) => { const j = [R(), R(), R()], here = clamp(back ? n - row * 4 - k * 4 / 3 : n - row * 4 - k, 0, 1); if (here > 0.02) list.push({ back, row: row + (back ? 0.42 : 0), u: back ? (c + 1) / 4 : (c + 0.5) / 4, s: full * sz * Math.cbrt(here) * (back ? 0.92 : 1), a: (j[0] - 0.5) * 0.3, j }); });
      /* once it floats, the ice settles into a raft as thick as its volume needs */
      const big = full * sz, high = Math.max(...list.map(q => q.row)), raft = Math.max(big, 1.09 * (1 - f) * m * 7.5 * cm / 0.68), loose = clamp(f / 0.3, 0, 1), step = mix(big * 0.98, high ? (raft - big) / high : 0, loose), pile = Math.max(...list.map(q => q.row * step + q.s)), deep = Math.min(m * 7.5 * cm, f * m * 7.5 * cm / 0.32), up = Math.max(0, deep - 0.9 * pile), frost = clamp(-T / 40, 0, 1);
      const lim = q => g.w / 2 - 3 - q.s * 0.56; list.sort((a, b) => b.back - a.back || a.row - b.row);
      const top = [];
      for (const q of list) {
        const wide = g.w - 4 - full, cx = g.cx - g.w / 2 + 2 + full / 2 + (q.u - 0.125) / 0.75 * wide + (q.j[1] - 0.5) * full * (0.1 + 0.9 * loose * (0.4 + 0.6 * f)), cy = g.base - 1.5 - up - q.row * step - q.s / 2, s = q.s, r = s * mix(0.16, 0.42, f);
        const qx = clamp(cx, g.cx - lim(q), g.cx + lim(q)); x.save(); x.translate(qx, cy); x.rotate(q.a * mix(0.45, 1, f)); box(x, -s / 2, -s / 2, s, s, r); fill(x, q.back ? `rgba(${mix(92, 128, frost)},${mix(148, 166, frost)},${mix(184, 194, frost)},.75)` : `rgba(${mix(142, 196, frost)},${mix(200, 222, frost)},${mix(232, 238, frost)},.72)`); edge(x, q.back ? 'rgba(200,226,242,.6)' : 'rgba(242,250,255,.95)', q.back ? 1 : 1.4);
        if (!q.back && s > 9) { x.beginPath(); x.moveTo(-s * 0.3, -s * 0.1); x.quadraticCurveTo(-s * 0.3, -s * 0.32, -s * 0.08, -s * 0.32); edge(x, 'rgba(255,255,255,.95)', Math.max(1, s * 0.05)); x.beginPath(); x.moveTo(s * 0.06, s * 0.24); x.lineTo(s * 0.2, s * 0.02); x.lineTo(s * 0.3, s * 0.06); edge(x, 'rgba(255,255,255,.55)', 1); for (const [a, b] of [[-0.16, 0.18], [-0.05, 0.05], [0.12, -0.18]]) { x.beginPath(); x.arc(a * s, b * s, Math.max(0.7, s * 0.03), 0, TAU); fill(x, 'rgba(255,255,255,.75)'); } }
        x.restore(); if (Math.abs(qx - at) < s * 0.62) top.push(g.base - cy + s / 2);
      }
      return { level: deep, top: Math.max(deep * (f > 0 ? 1 : 0), ...top) };
    },
    /* bubbles: hard from 0 to 1 is the boiling, warm from 0 to 1 the first small ones on the bottom */
    bubbles(x, g, level, hard, warm, t) {
      const n = Math.round(46 * hard), R = rnd(5); x.save(); Glass.inside(x, g, 2); x.clip();
      if (warm > 0) for (let i = 0; i < 16; i++) { const u = R(), z = R(), k = (t * 0.22 + z) % 1; x.beginPath(); x.arc(g.cx + (u - 0.5) * g.w * 0.86, g.base - 3 - (i % 3 ? 0 : k * level * 0.9), Math.min(level * 0.3, g.w * 0.011 * (0.7 + z * 0.6)), 0, TAU); edge(x, `rgba(225,244,255,${0.7 * warm})`, 1); }
      for (let i = 0; i < n; i++) { const u = R(), z = R(), sp = 0.75 + R() * 0.6, k = (t * sp * 1.15 + z) % 1, y = k * level, r = Math.min(level * 0.3, g.w * (0.014 + 0.026 * R()) * (0.5 + 0.8 * k)); x.beginPath(); x.arc(g.cx + (u - 0.5) * g.w * 0.84 + Math.sin(t * 5 + i) * g.w * 0.012, g.base - 2 - y, r, 0, TAU); fill(x, 'rgba(214,240,255,.24)'); edge(x, 'rgba(232,247,255,.85)', 1.1); }
      x.restore();
    },
    /* drops of water on the cooler glass above the water */
    drops(x, g, level, a) {
      if (a <= 0.01) return; const s = scale(x), c = sheet('drops', '', g.w, g.h, s, (c, w, h) => { const R = rnd(41); for (let i = 0; i < 90; i++) { const px = 3 + R() * (w - 6), py = 6 + Math.pow(R(), 1.6) * (h - 10), r = w * (0.006 + 0.011 * R()); c.beginPath(); c.ellipse(px, py, r, r * 1.25, 0, 0, TAU); c.fillStyle = 'rgba(196,226,244,.38)'; c.fill(); c.strokeStyle = 'rgba(224,241,252,.5)'; c.lineWidth = 0.7; c.stroke(); } });
      x.save(); x.beginPath(); x.rect(g.cx - g.w / 2, g.base - g.h, g.w, Math.max(0, g.h - level - Glass.ry(g))); x.clip(); put(x, c, g.cx - g.w / 2, g.base - g.h, s, a); x.restore();
    },
    /* the front of the glass, its marks (in mL; ml false leaves the numbers off) and the lid */
    front(x, g, ml, size) {
      const s = scale(x), m = 14, up = g.w * 0.2, c = sheet('glass', [ml, size].join(), g.w + 2 * m, g.h + up + 8, s, c => {
        c.translate(m + g.w / 2, up + g.h); const q = { cx: 0, base: 0, w: g.w, h: g.h }, l = -g.w / 2, r = g.w / 2, ry = Glass.ry(g), cm = g.w / 13, k = g.w * 0.1, y0 = -g.h;
        c.beginPath(); c.moveTo(l, y0); c.lineTo(l, -k); c.quadraticCurveTo(l, 0, l + k, 0); c.lineTo(r - k, 0); c.quadraticCurveTo(r, 0, r, -k); c.lineTo(r, y0); edge(c, '#dce8f6', 2.4);
        c.beginPath(); c.ellipse(0, y0, g.w / 2 + 1, ry, 0, 0, Math.PI); edge(c, '#dce8f6', 1.8);
        c.beginPath(); c.moveTo(r - g.w * 0.06, -g.h * 0.9); c.lineTo(r - g.w * 0.06, -g.h * 0.12); edge(c, 'rgba(255,255,255,.3)', g.w * 0.018); c.beginPath(); c.moveTo(r - g.w * 0.095, -g.h * 0.86); c.lineTo(r - g.w * 0.095, -g.h * 0.5); edge(c, 'rgba(255,255,255,.18)', g.w * 0.01);
        for (let v = 250; v <= 2000; v += 250) { const y = -v / 1000 * 7.5 * cm - 1; if (y < y0 + ry * 1.6) break; c.beginPath(); c.moveTo(l + g.w * 0.05, y); c.lineTo(l + g.w * (v % 500 ? 0.1 : 0.16), y); edge(c, 'rgba(255,255,255,.85)', 1.3); if (ml && v % 500 === 0) { c.font = '700 ' + size + 'px "Hanken Grotesk",system-ui,sans-serif'; c.textBaseline = 'middle'; c.textAlign = 'left'; c.lineWidth = 3; c.strokeStyle = 'rgba(20,48,74,.9)'; const t = v + (v === 1500 ? ' mL' : ''); c.strokeText(t, l + g.w * 0.19, y); c.fillStyle = '#f2f8ff'; c.fillText(t, l + g.w * 0.19, y); } }
        /* lid */
        c.beginPath(); c.ellipse(0, y0 - g.w * 0.035, g.w / 2 + 5, ry * 1.05, 0, 0, TAU); fill(c, '#33445f'); edge(c, '#9fb1cb', 1.5); c.beginPath(); c.ellipse(0, y0 - g.w * 0.055, g.w / 2 + 5, ry * 1.05, 0, 0, TAU); fill(c, '#40536f'); edge(c, '#b7c6db', 1.5);
        c.beginPath(); c.ellipse(-g.w * 0.02, y0 - g.w * 0.085, g.w * 0.1, ry * 0.5, 0, 0, TAU); fill(c, '#566a88'); edge(c, '#b7c6db', 1.3);
      });
      put(x, c, g.cx - g.w / 2 - m, g.base - g.h - up, s);
    },
    /* hot plate under the beaker: glow from 0 to 1, minus for cooling; word is what its display shows */
    plate(x, g, glow, dial, word, size) {
      const w = g.w * 1.24, l = g.cx - w / 2, y = g.base + 3, h = g.w * 0.3, a = Math.abs(glow), hot = glow >= 0;
      if (a > 0.01) { const q = x.createRadialGradient(g.cx, y + 2, 2, g.cx, y + 2, w * 0.5); q.addColorStop(0, hot ? `rgba(255,120,40,${0.75 * a})` : `rgba(74,168,232,${0.6 * a})`); q.addColorStop(1, 'rgba(0,0,0,0)'); x.save(); x.beginPath(); x.rect(l - w * 0.1, y - w * 0.5, w * 1.2, w * 0.5); x.clip(); x.fillStyle = q; x.fillRect(l - w * 0.1, y - w * 0.5, w * 1.2, w); x.restore(); }
      box(x, l + w * 0.02, y, w * 0.96, h * 0.24, 3); fill(x, '#2a3448'); if (a > 0.01) { x.save(); x.globalAlpha = Math.min(1, 0.15 + a); box(x, l + w * 0.1, y + 0.5, w * 0.8, h * 0.15, 2); fill(x, hot ? `hsl(${mix(8, 34, a)} 100% ${mix(38, 60, a)}%)` : '#5fb8f2'); x.restore(); } box(x, l + w * 0.02, y, w * 0.96, h * 0.24, 3); edge(x, '#8798b3', 1.3);
      path(x, [[l + w * 0.03, y + h * 0.24], [l + w * 0.97, y + h * 0.24], [l + w, y + h * 0.9], [l + w, y + h], [l, y + h], [l, y + h * 0.9]], true); fill(x, '#47566f'); edge(x, '#9fb0c9', 1.4);
      for (const q of [0.08, 0.84]) { box(x, l + w * q, y + h, w * 0.08, h * 0.1, 1); fill(x, '#222b3b'); }
      const kx = l + w * 0.83, ky = y + h * 0.62, r = h * 0.26, t = mix(-2.3, 2.3, dial) - Math.PI / 2; x.beginPath(); x.arc(kx, ky, r, 0, TAU); fill(x, '#1c2535'); edge(x, '#c3cfe2', 1.3); x.beginPath(); x.moveTo(kx + r * 0.2 * Math.cos(t), ky + r * 0.2 * Math.sin(t)); x.lineTo(kx + r * 0.8 * Math.cos(t), ky + r * 0.8 * Math.sin(t)); edge(x, '#fff', 2);
      box(x, l + w * 0.09, y + h * 0.37, w * 0.5, h * 0.5, 3); fill(x, '#0b1220'); edge(x, '#75869f', 1); x.font = '700 ' + size + 'px "Hanken Grotesk",system-ui,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = a > 0.01 ? hot ? '#ffb27a' : '#9bd6fb' : '#8494ad'; x.fillText(word, l + w * 0.34, y + h * 0.63);
      return y + h * 1.1;
    },
  };

  /* ---- Buildings and a street at night ----
     City.sway(x, cx, base, w, h, off)   draws a finished building with each level moved sideways by off(u), u from 0 at the ground to 1 at the roof
     City.building(x, kind, w, h, n)     its picture: 0 brick walk-up, 1 apartment block, 2 glass tower; n storeys
     City.sky, City.street               what is behind and below */
  const City = {
    M: 16, TOP: 30,
    building(x, kind, w, h, n) {
      const M = City.M, TOP = City.TOP, s = scale(x), W = w + 2 * M;
      return sheet('building' + kind, n, W, h + TOP + 2, s, c => {
        c.translate(M + w / 2, TOP + h); const l = -w / 2, fh = h / n, R = rnd(31 + kind * 7), lit = () => R(), P = [['#2b7ea3', '#1f6382', '#8fdcf7'], ['#c39a2c', '#997620', '#ffe58a'], ['#c8742f', '#9c5620', '#ffc391']][kind], wall = P[0], side = P[1], trim = P[2], small = fh < 13;
        const pane = (a, b, u, v, dark) => { const q = lit(); c.fillStyle = q < 0.42 ? '#f6d98a' : q < 0.5 ? '#ffe9b0' : dark; c.fillRect(a, b, u, v); };
        /* roof things, drawn first so the parapet covers their feet */
        if (kind === 0) { const a = l + w * 0.64, r = w * 0.13; for (const q of [-0.8, 0, 0.8]) { c.beginPath(); c.moveTo(a + q * r, -h); c.lineTo(a + q * r, -h - 9); edge(c, '#8fa0ba', 1.4); } box(c, a - r, -h - 19, 2 * r, 12, 1.5); fill(c, '#7a5a3c'); edge(c, EDGE, 1.1); path(c, [[a - r - 1.5, -h - 19], [a, -h - 25], [a + r + 1.5, -h - 19]], true); fill(c, '#5f452d'); edge(c, EDGE, 1.1); box(c, l + w * 0.16, -h - 9, w * 0.12, 9, 0); fill(c, '#54637c'); edge(c, EDGE, 1); }
        if (kind === 1) { box(c, l + w * 0.12, -h - 11, w * 0.3, 11, 1); fill(c, side); edge(c, EDGE, 1.1); box(c, l + w * 0.56, -h - 8, w * 0.28, 8, 1); fill(c, '#5b6b84'); edge(c, EDGE, 1.1); for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(l + w * (0.56 + i * 0.07), -h - 6.5); c.lineTo(l + w * (0.56 + i * 0.07), -h - 1.5); edge(c, '#28344a', 1); } }
        if (kind === 2) { path(c, [[l + w * 0.2, -h], [l + w * 0.26, -h - 8], [l + w * 0.74, -h - 8], [l + w * 0.8, -h]], true); fill(c, side); edge(c, EDGE, 1.1); c.beginPath(); c.moveTo(0, -h - 8); c.lineTo(0, -h - 24); edge(c, EDGE, 1.6); c.beginPath(); c.arc(0, -h - 25, 2, 0, TAU); fill(c, '#ff5a6a'); }
        /* walls, with a shaded right side */
        c.fillStyle = wall; c.fillRect(l, -h, w, h); c.fillStyle = side; c.fillRect(l + w * 0.86, -h, w * 0.14, h);
        if (kind === 0) {
          c.strokeStyle = 'rgba(8,30,44,.32)'; c.lineWidth = 0.7; c.beginPath(); for (let y = 3, i = 0; y < h; y += 3.6, i++) { c.moveTo(l, -y); c.lineTo(l + w, -y); for (let a = (i % 2) * 4; a < w; a += 8) { c.moveTo(l + a, -y); c.lineTo(l + a, -y - 3.6); } } c.stroke();
          for (let f = 1; f < n; f++) { const y = -f * fh; for (let i = 0; i < 4; i++) { const a = l + w * (0.08 + i * 0.2), ww = w * 0.13, hh = fh * 0.56, b = y - fh * 0.8; pane(a, b, ww, hh, '#12263a'); c.strokeStyle = EDGE; c.lineWidth = 1; c.strokeRect(a, b, ww, hh); c.beginPath(); c.moveTo(a, b + hh / 2); c.lineTo(a + ww, b + hh / 2); c.stroke(); c.fillStyle = trim; c.fillRect(a - 1.5, b + hh, ww + 3, 2); } }
          /* shop front */
          const y = -fh * 0.06, hh = fh * 0.62; c.fillStyle = '#14293c'; c.fillRect(l + w * 0.06, y - hh, w * 0.76, hh); c.fillStyle = '#f2cf86'; c.fillRect(l + w * 0.08, y - hh + 2, w * 0.28, hh - 3); c.fillRect(l + w * 0.54, y - hh + 2, w * 0.26, hh - 3); c.fillStyle = '#5a7f97'; c.fillRect(l + w * 0.39, y - hh + 2, w * 0.12, hh - 2);
          for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#e9eef6' : '#d0525e'; path(c, [[l + w * (0.04 + i * 0.1), y - hh - 1], [l + w * (0.14 + i * 0.1), y - hh - 1], [l + w * (0.14 + i * 0.1), y - hh + 5], [l + w * (0.09 + i * 0.1), y - hh + 8, l + w * (0.04 + i * 0.1), y - hh + 5]], true); c.fill(); }
          const top = Math.min(5, fh * 0.17); c.fillStyle = trim; c.fillRect(l - 3, -h, w + 6, top); if (top > 4) { c.fillStyle = side; for (let a = l + 2; a < l + w - 2; a += 7) c.fillRect(a, -h + top, 3, 2.2); }
        }
        if (kind === 1) {
          for (let f = 1; f < n; f++) { const y = -f * fh, b = y - fh * 0.82, hh = fh * 0.62; for (const a of [0.08, 0.7]) { pane(l + w * a, b, w * 0.12, hh * 0.8, '#1a2435'); if (!small) { c.strokeStyle = 'rgba(255,244,214,.85)'; c.lineWidth = 0.8; c.strokeRect(l + w * a, b, w * 0.12, hh * 0.8); } }
            /* balcony with sliding doors behind the rail */
            for (const a of [0.24, 0.47]) { pane(l + w * a, b, w * 0.2, hh, '#1a2435'); c.beginPath(); c.moveTo(l + w * (a + 0.1), b); c.lineTo(l + w * (a + 0.1), b + hh); edge(c, 'rgba(255,244,214,.75)', 0.8); }
            c.fillStyle = trim; c.fillRect(l + w * 0.22, y - fh * 0.16, w * 0.47, Math.max(1.6, fh * 0.1)); c.strokeStyle = 'rgba(255,240,196,.9)'; c.lineWidth = 0.7; c.beginPath(); c.moveTo(l + w * 0.22, y - fh * 0.42); c.lineTo(l + w * 0.69, y - fh * 0.42); for (let i = 0; i <= (small ? 6 : 12); i++) { const a = l + w * (0.22 + 0.47 * i / (small ? 6 : 12)); c.moveTo(a, y - fh * 0.42); c.lineTo(a, y - fh * 0.16); } c.stroke(); }
          c.fillStyle = '#f2cf86'; c.fillRect(l + w * 0.36, -fh * 0.72, w * 0.2, fh * 0.72); c.strokeStyle = '#4d3b12'; c.lineWidth = 1; c.beginPath(); c.moveTo(l + w * 0.46, -fh * 0.72); c.lineTo(l + w * 0.46, 0); c.stroke(); c.fillStyle = trim; c.fillRect(l + w * 0.28, -fh * 0.86, w * 0.36, 3); for (const a of [0.08, 0.7]) { c.fillStyle = '#1a2435'; c.fillRect(l + w * a, -fh * 0.7, w * 0.12, fh * 0.42); }
          c.fillStyle = trim; c.fillRect(l - 2, -h, w + 4, 3.6);
        }
        if (kind === 2) {
          for (let f = 1; f < n; f++) { const y = -f * fh, b = y - fh * 0.84, hh = fh * 0.66; for (let i = 0; i < 6; i++) { const q = lit(); c.fillStyle = q < 0.3 ? '#ffe0a0' : q < 0.62 ? '#33506e' : '#22384f'; c.fillRect(l + w * (0.05 + i * 0.133), b, w * 0.112, hh); } c.fillStyle = 'rgba(16,26,40,.6)'; c.fillRect(l + w * 0.89, b, w * 0.05, hh); }
          c.strokeStyle = trim; c.lineWidth = 1.1; c.beginPath(); for (const a of [0.035, 0.44, 0.855]) { c.moveTo(l + w * a, -fh); c.lineTo(l + w * a, -h); } c.stroke();
          /* lobby */
          c.fillStyle = '#f2cf86'; c.fillRect(l + w * 0.06, -fh * 0.84, w * 0.78, fh * 0.84); c.strokeStyle = '#6a3a14'; c.lineWidth = 1; c.beginPath(); for (let i = 1; i < 6; i++) { c.moveTo(l + w * (0.06 + 0.13 * i), -fh * 0.84); c.lineTo(l + w * (0.06 + 0.13 * i), 0); } c.stroke(); c.fillStyle = trim; c.fillRect(l - 2, -fh - 1, w + 4, 2.6); c.fillRect(l - 1.5, -h, w + 3, 3.4);
        }
        c.beginPath(); c.moveTo(l, -h); c.lineTo(l + w, -h); c.moveTo(l, 0); c.lineTo(l + w, 0); edge(c, EDGE, 1.5);
      });
    },
    sway(x, cx, base, w, h, n, c, off) {
      const M = City.M, TOP = City.TOP, s = scale(x), N = Math.max(20, n), W = c.width / s, last = off(1), slope = (last - off(1 - 1 / N)) / (h / N);
      const slice = (v0, v1, o0, o1) => { /* the part of the picture from v0 to v1 (pixels down from its top) leaned from o0 to o1 */ const a = Math.max(0, Math.floor(v0 * s)), b = Math.min(c.height, Math.ceil(v1 * s) + 1), y0 = base - h - TOP + a / s, dy = (b - a) / s; if (b <= a) return; const k = (o1 - o0) / (v1 - v0); x.save(); x.transform(1, 0, k, 1, cx - M - w / 2 + o0 + (a / s - v0) * k - k * y0, 0); x.drawImage(c, 0, a, c.width, b - a, 0, y0, W, dy); x.restore(); };
      for (let i = 0; i < N; i++) slice(TOP + h * (1 - (i + 1) / N), TOP + h * (1 - i / N) + (i ? 0 : 1), off((i + 1) / N), off(i / N));
      slice(0, TOP, last + slope * TOP, last);
      x.lineJoin = x.lineCap = 'round'; x.beginPath(); for (const d of [-w / 2, w / 2]) for (let i = 0; i <= 24; i++) x[i ? 'lineTo' : 'moveTo'](cx + d + off(i / 24), base - h * i / 24); edge(x, EDGE, 1.7);
    },
    /* far away: stars, a moon, hills and other buildings, all dim. It does not shake, so the street can be seen to move */
    sky(x, W, base) {
      const s = scale(x); put(x, sheet('sky', '', W, base + 4, s, (c, w, h) => {
        const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0b1326'); g.addColorStop(0.7, '#152542'); g.addColorStop(1, '#223756'); c.fillStyle = g; c.fillRect(0, 0, w, h); const R = rnd(11);
        for (let i = 0; i < w / 14; i++) { c.beginPath(); c.arc(R() * w, R() * h * 0.6, 0.4 + R() * 0.8, 0, TAU); fill(c, `rgba(220,232,255,${0.15 + 0.3 * R()})`); }
        const m = Math.min(17, w * 0.026), mx = w * 0.345, my = Math.max(m + 40, h * 0.19); c.beginPath(); c.arc(mx, my, m, 0, TAU); fill(c, '#5d6c88'); for (const [a, b, r] of [[-0.3, -0.2, 0.22], [0.3, 0.25, 0.16], [0.1, -0.5, 0.12]]) { c.beginPath(); c.arc(mx + a * m, my + b * m, r * m, 0, TAU); fill(c, '#526079'); }
        path(c, [[0, h * 0.8], [w * 0.16, h * 0.68, w * 0.34, h * 0.79], [w * 0.5, h * 0.88, w * 0.66, h * 0.76], [w * 0.84, h * 0.66, w, h * 0.78], [w, h], [0, h]], true); fill(c, '#1a2b48');
        for (let a = -10; a < w;) { const bw = 16 + R() * 26, bh = h * (0.1 + 0.17 * R()); c.fillStyle = '#1f3150'; c.fillRect(a, h - bh, bw, bh); c.fillStyle = 'rgba(240,210,140,.2)'; for (let p = 5; p < bw - 4; p += 6) for (let q = 6; q < bh - 14; q += 8) if (R() < 0.3) c.fillRect(a + p, h - bh + q, 2.4, 3.2); a += bw + (R() < 0.3 ? 12 * R() : 1); }
      }), 0, 0, s);
    },
    /* the street that carries the buildings: pavement, trees, lamps, parked cars. spots are the gaps between buildings; gx moves it all */
    street(x, W, H, base, spots, gx, nar) {
      const s = scale(x), P = 24, up = nar ? 34 : 52, z = nar ? 0.68 : 1; put(x, sheet('street', [spots.map(q => q.toFixed(1)), nar].join(), W + 2 * P, H - base + up + 2, s, (c, w, h) => {
        c.translate(P, up); const deep = h - up;
        c.fillStyle = '#232d40'; c.fillRect(-P, 0, w, deep); c.fillStyle = '#5a6a84'; c.fillRect(-P, 0, w, 9 * z); c.fillStyle = '#8493ac'; c.fillRect(-P, 0, w, 1.8); c.fillStyle = '#39465d'; c.fillRect(-P, 9 * z, w, 3); c.strokeStyle = '#46556e'; c.lineWidth = 1; c.beginPath(); for (let a = -P; a < w; a += 18 * z) { c.moveTo(a, 2); c.lineTo(a - 4, 9 * z); } c.stroke();
        spots.forEach((a, i) => {
          const tree = (px, k) => { box(c, px - 1.4 * k, -15 * k, 2.8 * k, 15 * k, 1); fill(c, '#5d4a3a'); for (const [u, v, r] of [[-5, -20, 7], [5, -20, 7], [0, -27, 8]]) { c.beginPath(); c.arc(px + u * k, v * k, r * k, 0, TAU); fill(c, '#2c5a48'); } c.beginPath(); c.arc(px, -27 * k, 8 * k, Math.PI * 1.05, Math.PI * 1.8); edge(c, '#4a8069', 1.1); };
          const lamp = (px, k, d) => { c.beginPath(); c.moveTo(px, 0); c.lineTo(px, -40 * k); c.quadraticCurveTo(px, -46 * k, px + 7 * d * k, -46 * k); edge(c, '#7b8aa4', 1.8 * k); const g = c.createRadialGradient(px + 8 * d * k, -43 * k, 0, px + 8 * d * k, -43 * k, 15 * k); g.addColorStop(0, 'rgba(255,224,150,.6)'); g.addColorStop(1, 'rgba(255,224,150,0)'); c.fillStyle = g; c.beginPath(); c.arc(px + 8 * d * k, -43 * k, 15 * k, 0, TAU); c.fill(); box(c, px + 8 * d * k - 4 * k, -46.5 * k, 8 * k, 3 * k, 1); fill(c, '#ffe3a0'); };
          if (i % 2 === 0) { tree(a - 17 * z, z); lamp(a + 13 * z, z, 1); } else { lamp(a - 15 * z, z, -1); tree(a + 15 * z, z); }
        });
      }), gx - P, base - up, s);
    },
    /* a small parked car; blink from 0 to 1 lights its hazard lamps */
    car(x, cx, y, k, col, blink) {
      x.save(); x.translate(cx, y); x.scale(k, k); path(x, [[-17, -4], [-17, -8], [-15, -10.5, -11, -10.5], [-7, -16, -2, -16], [4, -16], [8, -15.5, 11, -10.5], [16, -10, 17, -7], [17, -4]], true); fill(x, col); edge(x, '#aebbd0', 1); path(x, [[-8, -10.5], [-5, -14, -1.5, -14], [-1.5, -10.5]], true); fill(x, '#16233a'); path(x, [[0.5, -14], [4, -14], [6, -13.6, 8, -10.5], [0.5, -10.5]], true); fill(x, '#16233a');
      for (const a of [-10, 10]) { x.beginPath(); x.arc(a, -3.4, 3.4, 0, TAU); fill(x, INK); edge(x, '#aebbd0', 1.1); } if (blink > 0) for (const a of [-16.5, 16.5]) { x.beginPath(); x.arc(a, -7.4, 3.6, 0, TAU); fill(x, `rgba(255,170,60,${0.35 * blink})`); x.beginPath(); x.arc(a, -7.4, 1.5, 0, TAU); fill(x, `rgba(255,190,90,${blink})`); } x.restore();
    },
    /* dust knocked loose at the foot of a building: a from 0 to 1, t a clock */
    dust(x, cx, base, w, a, t) { if (a < 0.03) return; for (const d of [-1, 1]) for (let i = 0; i < 4; i++) { const k = (t * 0.7 + i * 0.25 + (d > 0 ? 0.12 : 0)) % 1; x.beginPath(); x.ellipse(cx + d * (w * 0.5 + 2 + 15 * k), base - 2 - 5 * k, 4 + 8 * k, 2.4 + 4 * k, 0, 0, TAU); fill(x, `rgba(176,180,190,${0.34 * a * (1 - k)})`); } },
  };

  return { sheet, put, tile, scale, rnd, box, path, Glass, City };
})();
