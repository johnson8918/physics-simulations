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
      const M = City.M, TOP = City.TOP, s = scale(x), N = Math.max(10, n), W = c.width / s, last = off(1), slope = (last - off(1 - 1 / N)) / (h / N);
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

  /* ---- Spring bench: a coiled spring held by a lab stand, and a block on an air track ---- */
  const Bench = {
    /* a coiled metal spring along y from x0 to x1: n turns of radius r, wire w pixels thick. The far half of each turn is darker */
    coil(x, x0, x1, y, r, w, n = 14) {
      const lead = Math.min(8, (x1 - x0) * 0.08), a = x0 + lead, b = x1 - lead, p = (b - a) / n, e = Math.min(r * 0.7, p * 0.6 + 1), at = q => [a + (q / TAU) * p + e * Math.cos(q) - e, y - r * Math.sin(q)];
      const arcs = from => { x.beginPath(); for (let i = 0; i <= n; i++) for (let k = 0; k <= 8; k++) { const q = TAU * i + from + Math.PI * k / 8, c = at(clamp(q, 0, TAU * n)); k ? x.lineTo(...c) : x.moveTo(...c); } };
      x.lineCap = x.lineJoin = 'round'; arcs(Math.PI / 2); edge(x, INK, w + 1.6); arcs(Math.PI / 2); edge(x, '#7c8ca6', w * 0.92);
      arcs(-Math.PI / 2); edge(x, INK, w + 2); arcs(-Math.PI / 2); edge(x, '#c6d1e0', w); if (w > 1.8) { arcs(-Math.PI / 2); edge(x, 'rgba(255,255,255,.75)', w * 0.3); }
      /* the straight ends, hooked onto the stand and the block */
      for (const [u, v] of [[x0, at(0)], [x1, at(TAU * n)]]) { x.beginPath(); x.moveTo(u, y); x.lineTo(...v); edge(x, INK, w + 1.8); x.beginPath(); x.moveTo(u, y); x.lineTo(...v); edge(x, '#c6d1e0', w); }
    },
    /* a lab stand on the track's left end: base, rod, and a clamp that holds the spring at y */
    stand(x, px, y, floor, h, k) {
      box(x, px - 11 * k, floor - 5 * k, 30 * k, 5 * k, 1.5); fill(x, '#46556e'); edge(x, '#a9b8ce', 1.2); box(x, px - 7 * k, floor - h, 5 * k, h - 5 * k, 2); fill(x, '#8b9ab3'); edge(x, '#d6dfec', 1);
      box(x, px - 11 * k, y - 6 * k, 12 * k, 12 * k, 2); fill(x, '#39465d'); edge(x, '#c3cfe2', 1.3); x.beginPath(); x.arc(px - 5 * k, y - 10 * k, 3 * k, 0, TAU); fill(x, '#566a88'); edge(x, '#c3cfe2', 1.1);
    },
    /* an air track: a metal rail with a row of air holes and a foot at each end */
    track(x, a, b, y, k) {
      const s = scale(x); put(x, sheet('track' + Math.round(b - a), k, b - a, 14, s, (c, w) => { for (const q of [0.04, 0.96]) { c.fillStyle = '#2a3448'; c.fillRect(w * q - 9, 8, 18, 5 * k); } c.fillStyle = '#3b4a62'; c.fillRect(0, 0, w, 9 * k); c.fillStyle = '#93a3bd'; c.fillRect(0, 0, w, 2); c.fillStyle = '#2b364a'; c.fillRect(0, 6.6 * k, w, 1); c.fillStyle = '#111a29'; for (let q = 6; q < w; q += 11) { c.beginPath(); c.arc(q, 4.4 * k, 1.05, 0, TAU); c.fill(); } }), a, y, s);
    },
    /* the block: body, its slabs (n of them, each h high) and a post for the spring at height y */
    block(x, cx, floor, bs, y, n, h, body, slab) {
      const l = cx - bs / 2, low = bs * 0.38, f = floor - 1; box(x, l, y - 4, bs * 0.075, f - low - y + 6, 1); fill(x, '#8b9ab3'); edge(x, '#eef3fa', 1); 
      let t = f - low; for (; n > 0.01; n--) { const q = h * Math.min(1, n); t -= q; box(x, cx - bs * 0.4, t, bs * 0.86, q, 1.6); fill(x, slab); edge(x, INK, 1); if (q > 2.4) { x.beginPath(); x.moveTo(cx - bs * 0.37, t + 1.3); x.lineTo(cx + bs * 0.43, t + 1.3); edge(x, 'rgba(255,255,255,.55)', 0.9); } }
      box(x, l, f - low, bs, low, 4); fill(x, body); edge(x, '#fff', 1.9); x.beginPath(); x.arc(l + bs * 0.0375, y, 3, 0, TAU); fill(x, '#39465d'); edge(x, '#eef3fa', 1.2);
    },
  };

  /* ---- Shared outdoor pieces ---- */
  const leafy = (c, px, y, k, lit = '#2b5747', rim = '#437766') => { box(c, px - 1.5 * k, y - 14 * k, 3 * k, 14 * k, 1); fill(c, '#4d4038'); for (const [u, v, r] of [[-6, -18, 7.5], [6, -18, 7.5], [0, -26, 9]]) { c.beginPath(); c.arc(px + u * k, y + v * k, r * k, 0, TAU); fill(c, lit); } c.beginPath(); c.arc(px, y - 26 * k, 9 * k, Math.PI * 1.05, Math.PI * 1.75); edge(c, rim, 1); };
  const pine = (c, px, y, k, lit = '#24493f', rim = '#3b6a5c') => { box(c, px - 1.2 * k, y - 5 * k, 2.4 * k, 5 * k, 0); fill(c, '#4d4038'); for (const [a, h, w] of [[4, 15, 10], [12, 14, 8], [20, 13, 6]]) { path(c, [[px - w * k, y - a * k], [px, y - (a + h) * k], [px + w * k, y - a * k]], true); fill(c, lit); edge(c, rim, 0.9); } };
  const hills = (c, w, y, amp, col, seed) => { const a = rnd(seed)() * TAU; c.beginPath(); c.moveTo(0, y + 200); for (let i = 0; i <= 60; i++) { const u = i / 60 * TAU; c.lineTo(w * i / 60, y - amp * (0.5 + 0.32 * Math.sin(2 * u + a) + 0.18 * Math.sin(5 * u + 2 * a))); } c.lineTo(w, y + 200); c.closePath(); fill(c, col); };

  /* ---- A road seen from the side ----
     Road.back(x, W, y, nar)  sky, hills, houses, trees, fence and lamps behind the road, whose wheels line is y; drawn once
     Road.lane(x, W, y, h)    the road itself and h pixels of dark verge under it for a ruler */
  const Road = {
    back(x, W, y, nar) {
      const s = scale(x); put(x, sheet('roadside', nar, W, y, s, (c, w, h) => {
        const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0e1930'); g.addColorStop(1, '#253a5c'); c.fillStyle = g; c.fillRect(0, 0, w, h); const k = nar ? 0.72 : 1, R = rnd(23), f = h - 6 * k;
        hills(c, w, f - 14 * k, 30 * k, '#1f3252', 3); hills(c, w, f - 5 * k, 20 * k, '#1c3348', 9);
        for (let a = 0; a < w; a += (7 + R() * 9) * k) pine(c, a, f - 1, (0.34 + R() * 0.2) * k, '#1d3b40', '#28505020');
        c.fillStyle = '#234338'; c.fillRect(0, f - 2, w, h - f + 2);
        const house = (px, m, wall, roof) => { const z = m * k; box(c, px, f - 17 * z, 30 * z, 17 * z, 0); fill(c, wall); edge(c, '#6b7d9a', 1); path(c, [[px - 3 * z, f - 17 * z], [px + 15 * z, f - 29 * z], [px + 33 * z, f - 17 * z]], true); fill(c, roof); edge(c, '#6b7d9a', 1); for (const q of [4, 20]) { c.fillStyle = '#c9ad6c'; c.fillRect(px + q * z, f - 13 * z, 6 * z, 5.5 * z); } c.fillStyle = '#2b3950'; c.fillRect(px + 12.4 * z, f - 10 * z, 5.2 * z, 10 * z); };
        const n = Math.max(3, Math.round(w / (nar ? 150 : 190))); for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * w; if (i % 2 === 0) { house(a - 22 * k, 0.95, i % 4 ? '#43506a' : '#4a4f63', i % 4 ? '#5c4148' : '#3c4d6b'); leafy(c, a + 28 * k, f, 0.76 * k, '#264d42', '#38655a'); } else { leafy(c, a - 24 * k, f, 0.8 * k, '#264d42', '#38655a'); pine(c, a - 2 * k, f, 0.7 * k); leafy(c, a + 22 * k, f, 0.62 * k, '#264d42', '#38655a'); } }
        c.strokeStyle = '#5d6d86'; c.lineWidth = 1; c.beginPath(); for (let a = 5; a < w; a += 13 * k) { c.moveTo(a, f + 1); c.lineTo(a, f - 7 * k); } c.moveTo(0, f - 5.6 * k); c.lineTo(w, f - 5.6 * k); c.moveTo(0, f - 2.6 * k); c.lineTo(w, f - 2.6 * k); c.stroke();
      }), 0, 0, s);
    },
    lane(x, W, y, h, nar) {
      const s = scale(x), up = nar ? 6 : 8, low = nar ? 7 : 9; put(x, sheet('lane', nar, W, up + h, s, (c, w) => {
        c.fillStyle = '#131d30'; c.fillRect(0, up + low, w, h); c.fillStyle = '#303b50'; c.fillRect(0, 0, w, up + low); c.fillStyle = '#6d7c95'; c.fillRect(0, 0, w, 1.6); c.fillStyle = '#8c9ab1'; c.fillRect(0, up + low - 1.6, w, 1.6); c.fillStyle = 'rgba(232,206,120,.75)'; for (let a = 8; a < w; a += nar ? 30 : 40) c.fillRect(a, up - (nar ? 3.4 : 4.2), nar ? 15 : 20, 1.8);
      }), 0, y - up, s);
    },
  };

  /* ---- A passenger train passing a station. y is the top of the rail, off how far the ground has slid to the left ---- */
  const Rail = {
    station(x, W, y, off, P, nar) {
      const s = scale(x), top = y - 4; P = Math.round(P * s) / s;
      x.save(); tile(x, sheet('railhills', nar, Math.round(W * s) / s, 90, s, (c, w) => { hills(c, w, 62, 44, '#1d335c', 5); hills(c, w, 84, 34, '#1b3052', 8); c.fillStyle = '#1b3052'; c.fillRect(0, 80, w, 12); }), -off * 0.12, top - 88, s, W); x.restore();
      const h = nar ? 170 : 236; tile(x, sheet('station', nar, P, h, s, (c, w) => {
        const k = nar ? 0.72 : 1, f = h - 6, LINE = '#5c73a0', wall = '#263b63', roof = '#34507f', glow = 'rgba(240,208,136,.42)', R = rnd(77); c.translate(0, 0);
        for (let a = 4; a < w; a += (12 + R() * 14) * k) R() < 0.5 ? pine(c, a, f, (1 + R() * 0.5) * k, '#1b3a48', '#2b5460') : leafy(c, a, f, (0.9 + R() * 0.5) * k, '#1f4149', '#2f5a62');
        /* the building, its clock tower and the canopy over the far platform */
        const bx = w * 0.3, bw = 250 * k, bh = 104 * k; box(c, bx, f - bh, bw, bh, 0); fill(c, wall); edge(c, LINE, 1.3); path(c, [[bx - 8 * k, f - bh], [bx + 14 * k, f - bh - 30 * k], [bx + bw - 14 * k, f - bh - 30 * k], [bx + bw + 8 * k, f - bh]], true); fill(c, roof); edge(c, LINE, 1.3);
        c.strokeStyle = 'rgba(92,115,160,.5)'; c.lineWidth = 0.8; c.beginPath(); for (let i = 1; i < 4; i++) { const q = i * 7.5 * k; c.moveTo(bx - 8 * k + q * 0.73, f - bh - q); c.lineTo(bx + bw + 8 * k - q * 0.73, f - bh - q); } c.stroke();
        for (let i = 0; i < 6; i++) { const a = bx + (12 + i * 40) * k, u = 24 * k, v = 52 * k, b = f - 34 * k; if (i === 2) continue; c.beginPath(); c.moveTo(a, b); c.lineTo(a, b - v + u / 2); c.arc(a + u / 2, b - v + u / 2, u / 2, Math.PI, 0); c.lineTo(a + u, b); c.closePath(); fill(c, glow); edge(c, LINE, 1.1); c.beginPath(); c.moveTo(a + u / 2, b); c.lineTo(a + u / 2, b - v); c.moveTo(a, b - v * 0.45); c.lineTo(a + u, b - v * 0.45); edge(c, LINE, 0.9); }
        const tx = bx + 84 * k, tw = 44 * k, th = 176 * k; box(c, tx, f - th, tw, th, 0); fill(c, '#2b426d'); edge(c, LINE, 1.3); path(c, [[tx - 5 * k, f - th], [tx + tw / 2, f - th - 34 * k], [tx + tw + 5 * k, f - th]], true); fill(c, roof); edge(c, LINE, 1.3); c.beginPath(); c.arc(tx + tw / 2, f - th + 24 * k, 14 * k, 0, TAU); fill(c, '#5a6c92'); edge(c, '#7087b3', 1.3); c.beginPath(); c.moveTo(tx + tw / 2, f - th + 14 * k); c.lineTo(tx + tw / 2, f - th + 24 * k); c.lineTo(tx + tw / 2 + 7 * k, f - th + 28 * k); edge(c, '#1b2a47', 1.6);
        const cx = w * 0.12, cw = w * 0.62, cy = f - 74 * k; for (let a = cx + 14 * k; a < cx + cw; a += 62 * k) { c.fillStyle = '#4a6190'; c.fillRect(a - 1.6 * k, cy, 3.2 * k, 74 * k); c.beginPath(); c.moveTo(a - 13 * k, cy + 1); c.lineTo(a, cy + 13 * k); c.lineTo(a + 13 * k, cy + 1); edge(c, '#4a6190', 1.4); }
        box(c, cx, cy - 7 * k, cw, 8 * k, 1); fill(c, '#3a5486'); edge(c, LINE, 1.1); c.fillStyle = '#30476f'; for (let a = cx + 3; a < cx + cw - 5; a += 8 * k) { path(c, [[a, cy + 1], [a + 4 * k, cy + 7 * k], [a + 8 * k, cy + 1]], true); c.fill(); }
        for (let a = cx + 42 * k; a < cx + cw - 30 * k; a += 124 * k) { c.fillStyle = '#4a6190'; c.fillRect(a - 11 * k, f - 17 * k, 24 * k, 2.6 * k); c.fillRect(a - 11 * k, f - 24 * k, 24 * k, 2.6 * k); c.fillRect(a - 9 * k, f - 24 * k, 2 * k, 24 * k); c.fillRect(a + 9 * k, f - 24 * k, 2 * k, 24 * k); }
        /* lamps along the rest of the line */
        for (const q of [0.05, 0.8, 0.92]) { const a = w * q; c.beginPath(); c.moveTo(a, f); c.lineTo(a, f - 84 * k); edge(c, '#5a709d', 2.4 * k); c.beginPath(); c.moveTo(a - 12 * k, f - 84 * k); c.lineTo(a + 12 * k, f - 84 * k); edge(c, '#5a709d', 2 * k); for (const d of [-12, 12]) { c.beginPath(); c.arc(a + d * k, f - 79 * k, 4 * k, 0, TAU); fill(c, 'rgba(240,212,146,.6)'); } }
        c.fillStyle = '#33486f'; c.fillRect(0, f, w, 6); c.fillStyle = '#51688f'; c.fillRect(0, f, w, 1.4);
      }), -off, y - h + 1, s, W);
    },
    /* rails on sleepers, then the near platform from py down to H. Everything repeats every gap pixels */
    track(x, W, H, y, py, off, gap, nar) {
      const s = scale(x), G = Math.round(gap * 4 * s) / s, g = G / 4; tile(x, sheet('rails', nar, G, py - y + 6, s, (c, w, h) => { c.fillStyle = '#26324a'; c.fillRect(0, 2, w, h); const R = rnd(3); for (let i = 0; i < w * 0.7; i++) { c.fillStyle = R() < 0.5 ? '#3b4962' : '#1d273b'; c.fillRect(R() * w, 4 + R() * h, 2, 1.4); } for (let a = g / 6; a < w; a += g / 3) { c.fillStyle = '#5a4b40'; c.fillRect(a - g * 0.07, 3, g * 0.14, 5); } c.fillStyle = '#a9b6ca'; c.fillRect(0, 0, w, 3); c.fillStyle = '#5d6b83'; c.fillRect(0, 3, w, 1.2); }), -off, y, s, W);
      tile(x, sheet('platform', nar, G, H - py, s, (c, w, h) => { c.fillStyle = '#3a475d'; c.fillRect(0, 0, w, h); c.fillStyle = '#76859e'; c.fillRect(0, 0, w, 3); c.fillStyle = '#a58a3f'; c.fillRect(0, nar ? 7 : 9, w, nar ? 3.5 : 5); c.fillStyle = '#8a7336'; for (let a = 0; a < w; a += g / 8) c.fillRect(a, nar ? 7 : 9, 1.4, nar ? 3.5 : 5); c.strokeStyle = '#333f55'; c.lineWidth = 1.1; c.beginPath(); for (let b = nar ? 15 : 20, v = nar ? 6 : 8; b < h; b += v, v *= 1.45) { c.moveTo(0, b); c.lineTo(w, b); } for (let a = g / 2; a < w; a += g) { c.moveTo(a, nar ? 15 : 20); c.lineTo(a, h); } c.stroke(); }), -off, py, s, W);
    },
    /* The leading coach with its side cut away, w long. floor is where people stand, ph a person's height, low the bottom of the body; and one plain coach behind it */
    train(x, a, w, floor, ph, low, y, rolled, nar) {
      const s = scale(x), roof = Rail.roof(floor, ph), F = floor - roof, B = low - roof, nose = w * (nar ? 0.095 : 0.12), m = 4, lw = nar ? 1.4 : 1.8, r = (y - low) * 0.62 + 3;
      const wheels = b => { for (const q of [0.12, 0.23, 0.74, 0.85]) { const cx = b + w * q, cy = y - r; x.beginPath(); x.arc(cx, cy, r, 0, TAU); fill(x, '#27324a'); edge(x, '#a9b6ca', lw); x.beginPath(); for (let i = 0; i < 5; i++) { const t = rolled / r + i * TAU / 5; x.moveTo(cx, cy); x.lineTo(cx + r * 0.72 * Math.cos(t), cy + r * 0.72 * Math.sin(t)); } edge(x, '#8392ac', nar ? 1 : 1.4); } };
      const under = (c, h) => { c.fillStyle = '#1a2437'; for (const q of [0.085, 0.705]) { box(c, w * q, h - 3, w * 0.18, r * 1.25, 3); fill(c, '#1f2a40'); edge(c, '#5d6d88', 1); } box(c, w * 0.36, h - 2, w * 0.25, r * 1.05, 3); fill(c, '#1f2a40'); edge(c, '#5d6d88', 1); };
      if (a > -10) { /* the coach behind: closed, with lit windows */
        put(x, sheet('coach2', [nar, r.toFixed(1)].join(), w + 2 * m, B + r * 2 + m, s, c => { c.translate(m, m); under(c, B); box(c, 0, 0, w, B, 7); fill(c, '#a7b4c8'); edge(c, '#e4ebf5', lw); c.fillStyle = '#8492aa'; c.fillRect(2, 2, w - 4, F * 0.09); const n = 7, g = w * 0.02, u = (w * 0.94 - g * (n - 1)) / n; for (let i = 0; i < n; i++) { box(c, w * 0.03 + i * (u + g), F * 0.2, u, F * 0.4, 4); fill(c, i === 0 || i === 6 ? '#31456b' : '#b49a62'); edge(c, '#5b6b84', 1.2); } c.fillStyle = '#22b8f0'; c.fillRect(1, F + (B - F) * 0.36, w - 2, Math.max(3, (B - F) * 0.12)); }), a - w - 9 - m, roof - m, s); wheels(a - w - 9);
        x.fillStyle = '#39465d'; x.fillRect(a - 10, roof + F * 0.12, 11, F * 0.86); x.fillStyle = '#566580'; for (const q of [-8, -4.5, -1]) x.fillRect(a + q, roof + F * 0.12, 1.2, F * 0.86);
      }
      put(x, sheet('coach', [nar, r.toFixed(1)].join(), w + 2 * m, B + r * 2 + m, s, c => {
        c.translate(m, m); under(c, B); path(c, [[7, 0], [w - nose, 0], [w - nose * 0.36, F * 0.03, w - nose * 0.12, F * 0.62], [w, F * 0.96, w, F + (B - F) * 0.35], [w - 1, B - 5], [w - 2, B, w - 8, B], [7, B], [0, B, 0, B - 7], [0, 7], [0, 0, 7, 0]], true); fill(c, '#c3cddc'); c.save(); c.clip(); c.fillStyle = '#98a5bb'; c.fillRect(0, 0, w, F * 0.06); c.fillStyle = '#22b8f0'; c.fillRect(0, F + (B - F) * 0.36, w, Math.max(3, (B - F) * 0.12)); c.fillStyle = '#98a5bb'; c.fillRect(0, B - (B - F) * 0.22, w, B); c.restore();
        path(c, [[7, 0], [w - nose, 0], [w - nose * 0.36, F * 0.03, w - nose * 0.12, F * 0.62], [w, F * 0.96, w, F + (B - F) * 0.35], [w - 1, B - 5], [w - 2, B, w - 8, B], [7, B], [0, B, 0, B - 7], [0, 7], [0, 0, 7, 0]], true); edge(c, '#f4f7fb', lw);
        /* inside: back wall, windows with the evening outside, a light strip, seats and poles */
        const l = w * 0.014, u = w - nose * (nar ? 1.02 : 1.08) - l; c.save(); box(c, l, F * 0.085, u, F * 0.915, 5); fill(c, '#1b2741'); c.clip(); const n = 5, g = w * 0.022, v = (u - g * (n + 1)) / n; for (let i = 0; i < n; i++) { box(c, l + g + i * (v + g), F * 0.2, v, F * 0.38, 4); fill(c, '#2b4169'); edge(c, '#43587f', 1.1); }
        c.fillStyle = '#e9d9a6'; c.fillRect(l + 6, F * 0.105, u - 12, nar ? 1.6 : 2.4); c.fillStyle = 'rgba(233,217,166,.07)'; c.fillRect(l, F * 0.085, u, F);
        for (let q = l + u * 0.24; q < l + u * 0.93; q += ph * 0.5) { path(c, [[q, F], [q - ph * 0.045, F - ph * 0.5], [q - ph * 0.02, F - ph * 0.53, q + ph * 0.025, F - ph * 0.5], [q + ph * 0.06, F - ph * 0.27], [q + ph * 0.25, F - ph * 0.27], [q + ph * 0.27, F - ph * 0.21], [q + ph * 0.1, F - ph * 0.19], [q + ph * 0.1, F]], true); fill(c, '#34507f'); edge(c, '#4d6b9e', 1); }
        c.fillStyle = '#51648a'; c.fillRect(l, F - 2.4, u, 3); c.restore(); box(c, l, F * 0.085, u, F * 0.915, 5); edge(c, '#5b6b84', 1.6);
        /* driver's window and the lamp */
        path(c, [[w - nose * 0.84, F * 0.17], [w - nose * 0.56, F * 0.17], [w - nose * 0.34, F * 0.27, w - nose * 0.25, F * 0.56], [w - nose * 0.84, F * 0.56]], true); fill(c, '#1d2c49'); edge(c, '#5b6b84', 1.3); c.beginPath(); c.moveTo(w - nose * 0.7, F * 0.48); c.lineTo(w - nose * 0.52, F * 0.26); edge(c, 'rgba(255,255,255,.4)', 1.6);
      }), a - m, roof - m, s); wheels(a);
    },
    roof: (floor, ph) => floor - ph * 1.34,
  };

  /* ---- Space: a communications satellite, turned by ang, 50 pixels across at k = 1 and far larger than to scale ---- */
  const Space = {
    satellite(x, cx, cy, ang, k) {
      x.save(); x.translate(cx, cy); x.rotate(ang); x.scale(k, k); x.lineJoin = 'round'; x.beginPath(); x.moveTo(-9, 0); x.lineTo(9, 0); edge(x, INK, 3.4); x.beginPath(); x.moveTo(-9, 0); x.lineTo(9, 0); edge(x, '#c6d1e0', 1.8);
      for (const d of [-1, 1]) { const a = d > 0 ? 8.5 : -25; box(x, a, -5.8, 16.5, 11.6, 0.8); fill(x, '#1f4796'); x.fillStyle = '#2f63c4'; for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) if ((i + j) % 2) x.fillRect(a + 0.4 + i * 4, -5.4 + j * 3.65, 3.7, 3.4); x.beginPath(); for (let i = 1; i < 4; i++) { x.moveTo(a + i * 4.12, -5.8); x.lineTo(a + i * 4.12, 5.8); } x.moveTo(a, -1.9); x.lineTo(a + 16.5, -1.9); x.moveTo(a, 1.9); x.lineTo(a + 16.5, 1.9); edge(x, '#9db8ea', 0.55); box(x, a, -5.8, 16.5, 11.6, 0.8); edge(x, '#eef3fa', 1.15); }
      /* body in gold foil with a radiator, then the dish and its feed, which point at Earth */
      box(x, -5.6, -7, 11.2, 14, 1.4); fill(x, '#e0a52e'); x.fillStyle = '#f6cf6b'; path(x, [[-5, -6.4], [0.5, -6.4], [-2.6, -0.6], [-5, 1.4]], true); x.fill(); x.fillStyle = '#b57d1c'; path(x, [[5, 6.4], [-1.6, 6.4], [2, 1.2], [5, -0.6]], true); x.fill(); x.fillStyle = '#dfe6f0'; x.fillRect(-1.3, -4.6, 4.6, 4); box(x, -5.6, -7, 11.2, 14, 1.4); edge(x, '#fff4d6', 1.15);
      x.beginPath(); x.moveTo(0, -7); x.lineTo(0, -9.4); edge(x, '#eef3fa', 1.6); x.beginPath(); x.moveTo(-6.2, -12.6); x.quadraticCurveTo(0, -6.4, 6.2, -12.6); x.closePath(); fill(x, '#c8d2e0'); edge(x, '#fff', 1.1); x.beginPath(); x.moveTo(-3.4, -11.8); x.lineTo(0, -15.8); x.lineTo(3.4, -11.8); edge(x, '#eef3fa', 0.8); x.beginPath(); x.arc(0, -15.8, 1.1, 0, TAU); fill(x, '#ffd60a'); x.restore();
    },
  };

  /* ---- Amusement park at dusk, and the steel that holds up a roller coaster. v: { W, H, X, Y, s, nar }, X and Y turn metres into pixels and s is pixels per metre ----
     Park.back(x, v, key)              sky, hills, rides, stalls, trees and grass behind the track, with a line across at every height in `lines`; drawn once
     Park.steel(x, v, key, at, end, d) braced columns from the track at(m) = [height, slope] down to footings, from 0 to end metres; d is the depth of the track in pixels */
  const Park = {
    wheel(c, X, Y, m, h, r, s) {
      const cx = X(m), cy = Y(h), R = r * s, F = '#33507c', L = '#4a6a9a', n = 16; for (const q of [-0.62, 0.62]) { c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + q * R, Y(0)); edge(c, '#2c4570', Math.max(2, R * 0.045)); } c.beginPath(); c.moveTo(cx - 0.36 * R, cy + 0.58 * (Y(0) - cy)); c.lineTo(cx + 0.36 * R, cy + 0.58 * (Y(0) - cy)); edge(c, '#2c4570', Math.max(1.2, R * 0.025));
      for (const q of [1, 0.9]) { c.beginPath(); c.arc(cx, cy, R * q, 0, TAU); edge(c, F, Math.max(1.2, R * 0.022)); } c.beginPath(); for (let i = 0; i < n; i++) { const a = i * TAU / n, b = a + TAU / n / 2; c.moveTo(cx, cy); c.lineTo(cx + R * Math.cos(a), cy + R * Math.sin(a)); c.moveTo(cx + 0.9 * R * Math.cos(a), cy + 0.9 * R * Math.sin(a)); c.lineTo(cx + R * Math.cos(b), cy + R * Math.sin(b)); c.lineTo(cx + 0.9 * R * Math.cos(a + TAU / n), cy + 0.9 * R * Math.sin(a + TAU / n)); } edge(c, F, Math.max(0.8, R * 0.012));
      const P = ['#7a4a63', '#7a6a43', '#3f6f7d', '#5a5490'], g = R * 0.075; for (let i = 0; i < n; i++) { const a = i * TAU / n, u = cx + R * Math.cos(a), w = cy + R * Math.sin(a); path(c, [[u - g, w + g * 0.8], [u, w], [u + g, w + g * 0.8]], true); fill(c, P[i % 4]); box(c, u - g * 0.86, w + g * 0.8, g * 1.72, g * 1.25, g * 0.45); fill(c, '#22395f'); edge(c, P[i % 4], Math.max(0.8, g * 0.2)); c.beginPath(); c.arc(u, w, Math.max(0.8, R * 0.013), 0, TAU); fill(c, '#d9bd7c'); }
      c.beginPath(); c.arc(cx, cy, R * 0.09, 0, TAU); fill(c, F); edge(c, L, 1);
    },
    /* a drop tower with its ring of seats part of the way up */
    tower(c, X, Y, m, h, s) {
      const a = X(m), w = 1.7 * s, y1 = Y(0), y0 = Y(h), K = '#2f4a76'; c.beginPath(); c.moveTo(a - w / 2, y1); c.lineTo(a - w / 2, y0); c.moveTo(a + w / 2, y1); c.lineTo(a + w / 2, y0); edge(c, K, Math.max(1.1, s * 0.22)); c.beginPath(); for (let y = y1, i = 0; y - w > y0; y -= w * 1.25, i++) { c.moveTo(a - w / 2, y); c.lineTo(a + w / 2, y - w * 1.25); c.moveTo(a + w / 2, y); c.lineTo(a - w / 2, y - w * 1.25); } edge(c, K, Math.max(0.7, s * 0.09));
      box(c, a - w * 0.9, y0 - s * 1.1, w * 1.8, s * 1.5, 2); fill(c, '#4b4f86'); c.beginPath(); c.moveTo(a, y0 - s); c.lineTo(a, y0 - s * 3.2); edge(c, K, 1.2); c.beginPath(); c.arc(a, y0 - s * 3.3, Math.max(1.2, s * 0.22), 0, TAU); fill(c, '#d98a78'); const q = mix(y1, y0, 0.56); box(c, a - w * 1.35, q, w * 2.7, s * 0.9, 2); fill(c, '#7a4a63'); for (let i = -3; i <= 3; i++) { box(c, a + i * w * 0.38 - s * 0.24, q + s * 0.9, s * 0.48, s * 1.1, 1); fill(c, i % 2 ? '#3f6f7d' : '#7a6a43'); }
    },
    /* a striped stall, w metres wide, with a lit counter */
    stall(c, X, Y, m, w, s, col) {
      const a = X(m), W = w * s, y = Y(0), h = 2.6 * s, r = 1.9 * s, n = 6; c.fillStyle = '#20345a'; c.fillRect(a + W * 0.06, y - h, W * 0.88, h); c.fillStyle = '#b99a5e'; c.fillRect(a + W * 0.13, y - h * 0.82, W * 0.74, h * 0.42); c.fillStyle = '#2c4570'; c.fillRect(a + W * 0.06, y - h * 0.4, W * 0.88, h * 0.1);
      for (let i = 0; i < n; i++) { path(c, [[a + W / 2, y - h - r], [a + W * i / n, y - h], [a + W * (i + 0.5) / n, y - h + s * 0.7, a + W * (i + 1) / n, y - h]], true); fill(c, i % 2 ? '#8b95ab' : col); } c.beginPath(); c.moveTo(a + W / 2, y - h - r); c.lineTo(a + W / 2, y - h - r - s); edge(c, '#8b95ab', 1); path(c, [[a + W / 2, y - h - r - s], [a + W / 2 + s * 0.9, y - h - r - s * 0.7], [a + W / 2, y - h - r - s * 0.4]], true); fill(c, col);
    },
    /* the platform and roof where the ride ends, from metre a to metre b beside a track h metres up */
    station(c, X, Y, a, b, h, s) {
      const l = X(a), r = X(b), y = Y(0), t = Y(h + 0.6), e = Y(h + 5); c.fillStyle = '#2c3f63'; c.fillRect(l, t, r - l, y - t); c.fillStyle = '#40557d'; c.fillRect(l, t, r - l, Math.max(1.5, s * 0.3)); c.fillStyle = '#55606b'; c.fillRect(l + s * 0.6, e, r - l - s * 1.2, t - e); c.fillStyle = '#a58a55'; for (let i = 0; i < 3; i++) c.fillRect(l + s * (1.3 + i * 3), e + s * 0.9, s * 1.4, s * 1.5); for (let i = 0; i <= 3; i++) { const q = mix(l + s * 0.6, r - s * 0.6, i / 3); c.fillStyle = '#4d638c'; c.fillRect(q - s * 0.16, e, s * 0.32, t - e); } 
      path(c, [[l - s, e], [l + s * 1.2, e - s * 1.9], [r - s * 1.2, e - s * 1.9], [r + s, e]], true); fill(c, '#7b3d4d'); edge(c, '#a0606e', 1); c.fillStyle = '#4d638c'; for (let q = l - s + 2; q < r + s - 3; q += Math.max(4, s * 0.8)) { path(c, [[q, e], [q + Math.max(4, s * 0.8), e], [q + Math.max(2, s * 0.4), e + Math.max(2, s * 0.45)]], true); fill(c, '#8b95ab'); }
    },
    back(x, v, key, lines = []) {
      const { W, H, X, Y, s, nar } = v, k = scale(x); put(x, sheet('park', [key, s.toFixed(3), X(0).toFixed(1), Y(0).toFixed(1)].join('/'), W, H, k, c => {
        const g = Y(0), R = rnd(77), sky = c.createLinearGradient(0, 0, 0, g); sky.addColorStop(0, '#0c1a36'); sky.addColorStop(0.62, '#1c3f6b'); sky.addColorStop(1, '#3b5f86'); c.fillStyle = sky; c.fillRect(0, 0, W, g + 1);
        for (let i = 0; i < (nar ? 34 : 64); i++) { c.fillStyle = `rgba(224,234,250,${0.18 + 0.4 * R()})`; c.beginPath(); c.arc(R() * W, R() * g * 0.5, 0.5 + R() * 0.7, 0, TAU); c.fill(); }
        hills(c, W, g - 3 * s, 7 * s, '#24466c', 5); hills(c, W, g - 0.4 * s, 5 * s, '#1f3f5f', 8); const tk = s * 0.24;
        for (let a = 0; a < W; a += (2.2 + R() * 2.6) * s) (R() < 0.55 ? pine : leafy)(c, a, g, tk * (0.7 + R() * 0.35), '#1c3d50', '#264c5e');
        Park.tower(c, X, Y, 24, 31, s); Park.wheel(c, X, Y, 86, 17.5, 14.5, s); Park.stall(c, X, Y, 46.4, 5.4, s, '#7a4a63'); Park.stall(c, X, Y, 53.6, 4.6, s, '#3f6f7d'); Park.stall(c, X, Y, 14.6, 5, s, '#5a5490');
        /* strings of lamps between the stalls */
        for (const [a, b] of [[10.5, 21], [44, 60]]) { const y = Y(6.6), n = nar ? 7 : 11; for (const q of [a, b]) { c.beginPath(); c.moveTo(X(q), g); c.lineTo(X(q), y); edge(c, '#2c4570', Math.max(1, s * 0.16)); } c.beginPath(); c.moveTo(X(a), y); c.quadraticCurveTo(X((a + b) / 2), y + 2.6 * s, X(b), y); edge(c, '#2c4570', 0.9); for (let i = 1; i < n; i++) { const u = i / n; c.beginPath(); c.arc(mix(X(a), X(b), u), y + 2.6 * s * 2 * u * (1 - u) + 1.4, Math.max(0.9, s * 0.15), 0, TAU); fill(c, '#d9bd7c'); } }
        Park.station(c, X, Y, 89, 99, 2.5, s); for (const [a, q] of [[8.4, 0.9], [29.5, 1.05], [62.5, 0.95], [76.5, 1.1], [80, 0.8]]) leafy(c, X(a), g, tk * q * 1.1, '#24513f', '#356652');
        for (const h of lines) { c.strokeStyle = 'rgba(225,236,250,.17)'; c.lineWidth = 1; c.beginPath(); c.moveTo(X(0), Math.round(Y(h)) + 0.5); c.lineTo(W, Math.round(Y(h)) + 0.5); c.stroke(); }
        /* grass, a path through it, and a few tufts */
        c.fillStyle = '#23442f'; c.fillRect(0, g, W, H - g); c.fillStyle = '#2f5a3d'; c.fillRect(0, g, W, 1.6); if (nar) { c.fillStyle = '#1e3b29'; c.fillRect(0, g + (H - g) * 0.5, W, H); } const deep = nar ? 30 : H - g; c.beginPath(); for (let i = 0; i < W / 9; i++) { const a = R() * W, y = g + 7 + R() * (deep - 9); c.moveTo(a - 2, y - 3); c.lineTo(a, y); c.lineTo(a + 0.6, y - 4); c.moveTo(a, y); c.lineTo(a + 3, y - 2.6); } edge(c, '#33603f', 1);
      }), 0, 0, k);
    },
    steel(x, v, key, at, end, d) {
      const { W, H, X, Y, s, nar } = v, k = scale(x); put(x, sheet('steel', [key, s.toFixed(3), d].join('/'), W, H, k, c => {
        const g = Y(0), cw = Math.max(nar ? 2 : 3, s * 0.4), D1 = '#4a5f84', E1 = '#8296b6', T = '#566e97', C = [], under = m => { const [h, q] = at(m); return Y(h) + d * Math.hypot(1, q); }, line = (a, b, col, w) => { c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.lineCap = 'butt'; edge(c, col, w); };
        const gap = nar ? 5.6 : 4.4; for (const m of [0.35, 4, 7.65]) C.push(m); for (let m = 7.65 + gap; m < end - 1; m += gap) C.push(m); const Q = C.map(m => [X(m), under(m)]);
        /* ties and braces between neighbours, one bay about as tall as it is wide */
        Q.forEach(([q, y], i) => { const n = Q[i + 1]; if (!n) return; const y1 = Math.max(y, n[1]) + 3, w = n[0] - q, st = Math.round((g - y1) / (w * 1.15)); if (st < 1) return; for (let j = 0; j < st; j++) { const a = mix(g - 3, y1, j / st), b = mix(g - 3, y1, (j + 1) / st); line([q, b], [n[0], b], T, nar ? 1 : 1.5); (i + j) % 2 ? line([q, b], [n[0], a], T, nar ? 0.9 : 1.3) : line([q, a], [n[0], b], T, nar ? 0.9 : 1.3); } });
        for (const [q, y] of Q) { if (g - y > 2) { line([q, y - 1], [q, g], E1, cw + 1.4); line([q, y - 1], [q, g], D1, cw); if (g - y > cw * 2) line([q - cw * 1.1, y + 1], [q + cw * 1.1, y + 1], E1, Math.max(1.6, cw * 0.6)); } c.fillStyle = '#8a97ab'; c.fillRect(q - cw * 1.3, g - Math.max(2, cw * 0.8), cw * 2.6, Math.max(2, cw * 0.8) + 2); }
        /* a walkway with a handrail along the flat start, and a buffer at its end */
        const y = Y(at(2)[0]), hr = Math.max(nar ? 8 : 13, 1.5 * s); for (let i = 0; i <= 4; i++) { const q = X(0.3 + i * 1.75); line([q, y], [q, y - hr], '#6f84a6', nar ? 0.9 : 1.2); } line([X(0.3), y - hr], [X(7.3), y - hr], '#8fa3c2', nar ? 1.1 : 1.5); line([X(0.3), y - hr / 2], [X(7.3), y - hr / 2], '#6f84a6', nar ? 0.8 : 1); c.fillStyle = '#ffd23f'; c.fillRect(X(0) - 1, y - (nar ? 7 : 11), nar ? 3 : 4, (nar ? 7 : 11) + d);
      }), 0, 0, k);
    },
  };


  /* ---- Millikan's apparatus, cut open: a chamber with a lamp on its left and a microscope on its right, an oil sprayer in its lid's side and a high-voltage supply ----
     g: { W, H, l, r, y0, y1, mid, nar, lamp, eye, sup, view }  l and r the inside walls, y0 and y1 the lid and the base, mid the height of the windows,
        lamp the left end of the lamp, eye the eyepiece, sup: [x, y, w, h] the supply, view: [x, y, r] the round picture of what the microscope sees
     Chamber.frame(x, g)                 everything that stands still, drawn once
     Chamber.plates(x, g, top, bot, a, b, hole)  the holders of the two plates, which run from a to b */
  const Chamber = {
    frame(x, g) {
      const { W, H, l, r, y0, y1, mid, nar } = g, s = scale(x); put(x, sheet('chamber', JSON.stringify(g), W, H, s, c => {
        const t = nar ? 5 : 8, win = nar ? 15 : 24, WALL = '#5d6f8f', DK = '#33425e', LN = '#c9d5e8', lw = nar ? 1 : 1.3, part = (a, b, w, h, q, col, e = LN) => { box(c, a, b, w, h, q); fill(c, col); edge(c, e, lw); };
        /* bench, then the inside of the chamber */
        c.fillStyle = '#172238'; c.fillRect(0, y1 + (nar ? 9 : 14), W, H); c.fillStyle = '#4a5a78'; c.fillRect(0, y1 + (nar ? 9 : 14), W, 1.5);
        c.fillStyle = '#101b30'; c.fillRect(l, y0, r - l, y1 - y0);
        /* light from the lamp, through the window and across the gap */
        const lens = l - t - (nar ? 7 : 15); path(c, [[lens, mid - win * 0.55], [r, mid - win * 1.5], [r, mid + win * 1.5], [lens, mid + win * 0.55]], true); fill(c, 'rgba(255,226,140,.11)');
        /* walls with their windows, lid and base */
        for (const [a, d] of [[l - t, 1], [r, -1]]) { part(a, y0, t, mid - win - y0, 0, WALL); part(a, mid + win, t, y1 - mid - win, 0, WALL); c.fillStyle = 'rgba(160,215,245,.45)'; c.fillRect(a + t * 0.3, mid - win, t * 0.4, 2 * win); }
        part(l - t * 1.7, y0 - t * 1.1, r - l + 3.4 * t, t * 1.1, 2, '#6f82a4'); part((l + r) / 2 - t * 1.6, y0 - t * 2, t * 3.2, t * 0.9, 2, '#8a9cbb'); part(l - t * 1.7, y1, r - l + 3.4 * t, t * 1.1, 2, '#6f82a4'); for (const q of [l + t, r - 3 * t]) part(q, y1 + t * 1.1, t * 2, (nar ? 9 : 14) - t * 1.1, 0, DK);
        /* lamp: a housing with cooling slots, a bulb and a lens, on a stand */
        const L = g.lamp, lh = win * 1.7, lx = lens - (nar ? 4 : 8); part((L + lx) / 2 - t * 0.5, mid + lh / 2, t, y1 + (nar ? 9 : 14) - mid - lh / 2, 0, DK); part((L + lx) / 2 - t * 2.4, y1 + (nar ? 5 : 8), t * 4.8, nar ? 4 : 6, 1.5, WALL); part(L, mid - lh / 2, lx - L, lh, 4, '#46587a');
        c.beginPath(); for (let i = 1; i < 4; i++) { const q = L + (lx - L) * (0.1 + i * 0.1); c.moveTo(q, mid - lh * 0.3); c.lineTo(q, mid + lh * 0.3); } edge(c, '#22304a', nar ? 1.2 : 2); const bx = L + (lx - L) * 0.68, br = win * 0.42; c.beginPath(); c.arc(bx, mid, br * 1.5, 0, TAU); fill(c, 'rgba(255,226,140,.3)'); c.beginPath(); c.arc(bx, mid, br, 0, TAU); fill(c, '#ffe08a'); edge(c, '#fff6d6', 1);
        part(lx, mid - lh * 0.36, lens - lx - 1, lh * 0.72, 1, DK); c.beginPath(); c.ellipse(lens, mid, nar ? 2.4 : 4, lh * 0.36, 0, 0, TAU); fill(c, 'rgba(180,225,250,.75)'); edge(c, '#eaf4ff', 1);
        /* microscope: objective, tube with its focusing knob, and eyepiece, on an arm fixed to the wall */
        const a = r + t + (nar ? 3 : 6), E = g.eye, w = E - a, hh = win * 0.62; path(c, [[r + t, mid + win * 1.55], [a + w * 0.44, mid + win * 1.55], [a + w * 0.44, mid + hh]]); edge(c, LN, (nar ? 5 : 8) + 2 * lw); path(c, [[r + t, mid + win * 1.55], [a + w * 0.44, mid + win * 1.55], [a + w * 0.44, mid + hh]]); edge(c, DK, nar ? 5 : 8);
        part(a, mid - hh * 0.6, w * 0.14, hh * 1.2, 1, '#8a9cbb'); part(a + w * 0.14, mid - hh * 0.85, w * 0.13, hh * 1.7, 1.5, '#c9a24a', '#f3e2b0'); part(a + w * 0.27, mid - hh, w * 0.46, hh * 2, 2, '#46587a'); part(a + w * 0.73, mid - hh * 0.72, w * 0.17, hh * 1.44, 1, '#8a9cbb'); part(a + w * 0.9, mid - hh * 0.98, w * 0.1, hh * 1.96, 2, '#22304a'); c.beginPath(); c.arc(a + w * 0.5, mid, hh * 0.5, 0, TAU); fill(c, '#c9a24a'); edge(c, '#f3e2b0', lw); c.beginPath(); c.arc(a + w * 0.5, mid, hh * 0.16, 0, TAU); fill(c, '#7a5f22');
        /* supply */
        const [u, v, p, q] = g.sup; part(u, v, p, q, 5, '#2c3a55'); box(c, u + p * (W < 760 ? 0.05 : 0.09), v + q * 0.13, p * (W < 760 ? 0.9 : 0.82), q * 0.36, 3); fill(c, '#0b1220'); edge(c, '#5d6f8f', 1);
      }), 0, 0, s);
    },
    plates(x, g, top, bot, a, b, hole) {
      const w = g.nar ? 5 : 8, LN = '#c9d5e8', post = (q, y, h) => { if (h < 2) return; box(x, q - w / 2, y, w, h, 1); fill(x, '#b9a88a'); edge(x, '#efe3c8', 1); };
      const q0 = a + (b - a) * 0.09, q1 = b - (b - a) * 0.09; for (const q of [q0, q1]) { post(q, g.y0 + 1, top - 8 - g.y0); post(q, bot + 8, g.y1 - bot - 9); }
    },
  };
  /* ---- The globe: a drawn Earth seen from above 22° N, 82° W, in flat colours. Coastlines from Natural Earth (public domain), in thousandths of the radius ----
     Globe.draw(x, cx, cy, r) */
  const Globe = {
    land: '96,1026 88,1026 85,996 92,996 98,995 92,996|78,61 96,69 80,71 61,64|135,959 166,964 112,968 130,967 120,962|3,-20 35,-16 77,8 102,13 102,20 128,27 113,34 84,35 70,36 80,25 63,21 53,7 3,-4 3,-12 -47,2 -33,-12|173,-923 190,-926 229,-915 195,-920 203,-915 182,-915 176,-920 189,-920|-450,-549 -439,-540 -437,-511 -445,-509 -451,-517 -444,-522 -452,-521 -453,-529 -460,-544 -453,-549 -457,-555|164,34 196,33 209,39 203,42 224,49 219,56 201,54 180,62 175,70 164,60 134,65 124,60 127,55 158,55 152,40 140,36|535,320 554,318 547,336 538,341 522,348 519,340 520,324|512,-753 524,-740 530,-748 546,-727 552,-731 597,-708 599,-713 606,-710 627,-687 624,-654 614,-678 609,-686 608,-679 601,-676 586,-694 587,-702 564,-718 563,-708 547,-722 553,-712 532,-725 508,-747|553,-704 553,-709 565,-704 593,-676 593,-654 583,-663 580,-672 578,-666 573,-677 567,-675 555,-685 560,-690 549,-701 548,-707|-355,-884 -403,-854 -388,-859 -404,-842 -414,-841 -412,-847 -432,-837 -412,-861 -398,-867 -423,-864 -413,-871 -418,-869 -416,-875 -419,-868 -454,-849 -449,-857 -477,-860 -455,-880 -537,-844 -555,-868 -536,-880 -518,-855 -456,-888 -426,-889 -419,-895 -434,-894 -407,-907 -430,-900 -375,-927 -380,-957 -361,-965 -484,-909 -394,-952 -301,-985 -442,-930 -365,-963 -240,-1002 -338,-973 -211,-1008 -80,-1027 -39,-1029 -160,-1018 -275,-993 -162,-1017 -47,-1029 69,-1028 183,-1014 347,-970 505,-897 647,-801 772,-682 847,-586 912,-478 812,-634 868,-555 943,-414 998,-255 1025,-103 1028,58 1007,218 961,371 891,517 959,375 1005,228 1027,77 1027,-78 997,-72 996,-81 997,-57 991,-79 981,-12 977,-14 960,30 929,11 915,-23 900,-34 900,-49 895,-41 887,-45 883,-63 892,-71 886,-63 873,-80 869,-140 841,-199 825,-316 830,-331 824,-367 805,-406 801,-438 788,-474 797,-468 806,-480 798,-516 797,-575 830,-528 838,-527 838,-536 848,-529 813,-582 838,-599 841,-595 732,-724 779,-674 767,-688 746,-666 741,-672 765,-689 762,-693 740,-673 715,-699 736,-721 599,-838 663,-788 644,-804 632,-775 622,-783 703,-712 723,-734 727,-730 707,-707 779,-626 730,-674 694,-690 715,-667 751,-651 782,-610 759,-634 714,-653 730,-624 723,-620 742,-595 789,-502 783,-490 786,-474 769,-485 763,-471 697,-554 695,-568 716,-589 692,-620 699,-616 669,-637 656,-633 647,-639 646,-650 651,-649 652,-656 637,-665 644,-672 626,-694 623,-709 598,-733 590,-751 594,-753 550,-775 533,-793 587,-761 579,-772 589,-772 571,-797 465,-873 459,-873 486,-850 478,-850 396,-890 392,-890 396,-884 455,-851 501,-833 565,-786 503,-810 528,-788 529,-783 522,-783 492,-804 505,-791 484,-802 482,-811 483,-803 472,-808 441,-842 312,-912 325,-909 305,-919 322,-918 313,-923 323,-923 314,-929 318,-935 349,-925 355,-913 386,-911 329,-937 183,-982 128,-986 192,-981 131,-991 146,-988 116,-988 83,-995 89,-992 85,-990 57,-994 -23,-985 -68,-988 -37,-996 -79,-993 -180,-979 -212,-968 -200,-967 -326,-925 -315,-924 -345,-905 -324,-910|370,-788 392,-782 401,-755 379,-748 373,-758 360,-755 362,-762 359,-766 350,-761 345,-769 352,-769 343,-773 365,-766 357,-776 369,-777 362,-781 367,-781 363,-789|-26,-755 -16,-755 -21,-766 -12,-767 -19,-774 -12,-775 -18,-779 -1,-785 9,-775 6,-765 11,-771 19,-765 17,-770 24,-768 19,-773 26,-775 37,-770 33,-764 41,-768 39,-758 44,-765 43,-760 59,-761 53,-754 64,-758 62,-747 68,-755 78,-754 71,-746 82,-750 88,-744 77,-741 94,-738 79,-733 101,-728 101,-722 110,-726 119,-721 115,-718 126,-718 124,-712 133,-716 140,-712 133,-708 137,-699 130,-701 134,-689 117,-698 121,-706 113,-701 103,-708 97,-705 103,-699 93,-701 98,-697 134,-673 134,-667 128,-673 134,-659 100,-670 128,-648 84,-660 65,-679 32,-674 34,-688 48,-681 45,-687 61,-690 53,-698 66,-713 45,-733 34,-728 38,-736 17,-750 19,-743 3,-744 7,-740 -39,-750 -42,-756 -29,-755 -43,-761 -37,-779 -15,-786 -24,-775 -17,-759|26,-876 48,-872 35,-861 44,-864 32,-854 33,-847 16,-844 25,-840 11,-840 26,-837 19,-834 22,-830 0,-822 15,-815 -31,-815 -19,-821 -21,-828 -6,-824 -2,-829 -12,-827 -8,-831 -20,-831 -16,-837 1,-838 -8,-839 -13,-851 5,-844 -3,-851 14,-856 9,-857 13,-861 -9,-853 -3,-859 -17,-855 -8,-860 -21,-858 -14,-862 -24,-864 -7,-870 6,-865 -1,-869 4,-874|-67,-766 -56,-747 -66,-742 -52,-738 -57,-736 -53,-724 -45,-735 -39,-731 -36,-710 -18,-729 -21,-742 4,-734 5,-727 -4,-725 5,-712 -10,-699 -21,-707 -13,-697 -33,-702 -28,-697 -38,-687 -67,-696 -37,-685 -51,-670 -61,-673 -68,-666 -88,-674 -68,-659 -82,-656 -85,-648 -90,-651 -109,-627 -115,-608 -112,-597 -101,-602 -102,-576 -81,-579 -36,-554 -34,-546 -4,-546 2,-503 15,-496 13,-487 21,-489 29,-481 25,-490 29,-495 34,-488 38,-504 23,-540 42,-549 53,-565 48,-584 32,-598 41,-610 38,-627 32,-627 37,-637 32,-648 60,-646 67,-651 89,-635 105,-634 107,-621 98,-620 112,-611 106,-603 122,-604 119,-591 126,-600 131,-594 140,-606 144,-601 149,-628 163,-615 159,-612 170,-608 166,-603 174,-606 170,-599 182,-599 179,-592 192,-587 194,-582 183,-582 208,-571 209,-560 215,-565 217,-558 221,-564 241,-558 218,-540 221,-535 235,-551 244,-552 248,-542 254,-548 261,-545 268,-533 263,-531 272,-526 264,-514 249,-509 239,-491 171,-481 142,-447 126,-450 140,-447 140,-440 90,-393 136,-428 157,-455 185,-468 200,-464 201,-457 176,-448 200,-445 195,-435 207,-423 230,-416 239,-420 252,-413 217,-396 206,-378 197,-382 195,-393 212,-408 217,-404 224,-410 207,-408 208,-418 195,-405 181,-402 182,-394 167,-386 163,-391 159,-381 148,-377 140,-352 156,-343 141,-339 137,-343 136,-336 106,-324 105,-332 106,-308 96,-294 87,-302 92,-311 87,-307 95,-285 84,-263 87,-277 77,-289 82,-303 73,-298 78,-279 65,-283 67,-292 64,-283 79,-275 76,-272 67,-279 79,-270 77,-265 72,-269 80,-261 66,-265 84,-259 91,-241 85,-255 87,-246 74,-247 84,-238 88,-241 83,-233 70,-235 78,-231 72,-227 79,-224 66,-221 59,-208 18,-181 7,-154 30,-84 24,-56 14,-55 4,-69 3,-82 -11,-96 -6,-102 -13,-102 -10,-120 -31,-141 -50,-134 -54,-145 -78,-146 -75,-150 -90,-145 -90,-153 -92,-147 -125,-147 -112,-143 -117,-136 -109,-125 -123,-134 -124,-128 -133,-128 -149,-141 -155,-137 -178,-146 -192,-137 -189,-139 -196,-142 -194,-137 -210,-125 -222,-127 -219,-123 -235,-114 -237,-105 -241,-108 -235,-82 -252,-24 -245,10 -228,45 -205,58 -172,52 -157,57 -143,42 -136,14 -82,6 -78,16 -93,40 -89,41 -97,63 -99,53 -105,61 -101,64 -105,91 -115,104 -50,104 -23,118 -20,133 -32,185 -1,226 16,228 50,215 72,223 90,242 88,231 109,215 112,195 122,186 130,192 134,182 148,182 176,160 184,166 171,175 177,191 169,206 178,218 187,206 179,185 207,174 199,168 203,163 210,174 231,178 236,189 267,183 286,191 308,181 299,180 338,173 322,179 325,186 357,194 344,209 350,211 368,205 390,216 396,222 394,239 397,230 404,230 417,238 418,249 421,241 438,243 462,235 465,243 469,235 484,238 498,253 501,248 504,257 510,255 519,285 530,291 531,298 500,346 490,352 517,336 524,351 540,343 535,359 557,323 570,318 606,326 605,349 612,336 612,341 624,331 649,332 669,324 702,344 722,340 725,345 728,370 721,397 678,465 667,472 648,544 608,609 591,626 558,637 496,680 481,719 423,768 449,745 442,743 390,796 373,804 338,807 332,800 340,787 329,806 342,814 338,820 344,823 341,828 316,845 262,856 254,874 220,877 217,887 233,887 215,892 222,893 173,919 189,925 187,929 145,945 135,954 143,957 106,966 99,964 114,961 94,964 111,960 91,964 82,960 102,957 76,953 92,952 82,950 92,946 86,946 92,940 86,938 100,938 86,936 92,930 75,930 111,920 105,919 115,914 109,912 126,891 107,894 105,888 118,873 115,857 154,810 154,790 181,727 193,658 191,641 175,628 102,595 95,584 98,577 75,548 56,509 35,481 14,469 19,464 12,443 40,416 38,408 30,418 19,411 19,392 30,384 33,362 54,354 59,336 73,329 86,309 78,304 80,265 62,240 67,235 73,239 44,224 27,238 34,250 20,255 16,244 13,248 -4,237 -15,241 -52,205 -56,203 -50,210 -54,215 -63,208 -64,189 -96,156 -91,156 -93,149 -110,151 -158,134 -213,88 -236,99 -261,92 -347,39 -374,6 -367,-19 -372,-40 -398,-88 -414,-103 -410,-116 -439,-167 -442,-206 -462,-223 -466,-193 -441,-126 -437,-83 -422,-64 -433,-56 -435,-69 -452,-89 -454,-120 -482,-155 -470,-150 -467,-162 -481,-190 -485,-254 -493,-269 -514,-285 -515,-339 -513,-343 -511,-337 -510,-346 -501,-344 -517,-348 -514,-388 -496,-428 -463,-477 -456,-473 -463,-478 -451,-510 -436,-501 -447,-487 -432,-498 -426,-525 -431,-521 -428,-533 -433,-529 -436,-534 -429,-546 -443,-544 -441,-553 -449,-558 -436,-563 -445,-566 -435,-574 -433,-568 -427,-578 -446,-568 -434,-583 -436,-594 -430,-587 -428,-597 -442,-592 -442,-599 -418,-620 -426,-617 -417,-627 -433,-614 -421,-632 -434,-629 -423,-635 -424,-653 -414,-660 -411,-670 -417,-672 -408,-684 -421,-670 -417,-682 -421,-679 -422,-684 -429,-674 -429,-698 -421,-702 -430,-702 -429,-709 -442,-716 -435,-724 -443,-726 -435,-733 -444,-736 -439,-739 -458,-728 -481,-730 -458,-744 -448,-739 -441,-747 -469,-745 -492,-731 -543,-720 -569,-726 -520,-732 -495,-746 -506,-745 -502,-750 -510,-745 -504,-756 -513,-758 -482,-777 -498,-774 -488,-786 -483,-787 -483,-782 -470,-799 -447,-805 -448,-801 -437,-799 -418,-808 -427,-810 -423,-813 -428,-817 -411,-834 -394,-831 -401,-826 -396,-819 -386,-829 -390,-820 -385,-833 -358,-851 -307,-847 -315,-842 -309,-835 -314,-831 -298,-811 -291,-782 -275,-790 -280,-786 -251,-786 -282,-779 -239,-788 -243,-772 -230,-778 -237,-770 -222,-771 -195,-750 -206,-740 -176,-736 -171,-714 -165,-731 -147,-738 -166,-738 -147,-742 -143,-731 -132,-725 -107,-726 -101,-720 -106,-730 -89,-726 -95,-707 -87,-723 -72,-730 -79,-732 -70,-738 -84,-745 -81,-760|-85,-792 -73,-790 -83,-781 -75,-776 -79,-768 -95,-764 -105,-782 -91,-782 -95,-789|-21,-686 13,-667 7,-662 -12,-670 -26,-658 -29,-666 -40,-665 -32,-671 -27,-693|-63,-817 -71,-803 -81,-804 -73,-810 -88,-810 -83,-813 -79,-819 -75,-813 -75,-819|-26,-859 -10,-841 -31,-831 -40,-840 -30,-843 -42,-843 -38,-847 -44,-849 -36,-851 -42,-853 -32,-861|-48,-820 -30,-813 -39,-812 -30,-804 7,-805 8,-794 -5,-795 -44,-796 -45,-814 -59,-819|-107,-819 -97,-816 -110,-807 -139,-807 -141,-811 -124,-813 -142,-816 -148,-819 -135,-821 -143,-822 -130,-828 -114,-814 -112,-823 -103,-827|-53,-792 -41,-787 -52,-776 -63,-777 -64,-769 -70,-769 -66,-787|-161,-790 -150,-792 -145,-788 -151,-784 -137,-790 -137,-774 -128,-790 -120,-789 -124,-765 -111,-750 -126,-745 -120,-741 -129,-738 -146,-748 -190,-745 -187,-754 -199,-760 -197,-767 -167,-763 -193,-774 -192,-779 -174,-780 -188,-787 -165,-797 -153,-797|-168,-811 -158,-809 -157,-800 -198,-786 -213,-786 -210,-793 -214,-798 -183,-819 -170,-817|278,-518 276,-487 279,-495 287,-495 283,-488 292,-488 294,-481 300,-490 310,-488 311,-473 320,-480 317,-465 325,-472 331,-456 332,-449 324,-456 320,-450 313,-465 302,-447 308,-461 260,-452 266,-467 257,-467 267,-475 266,-507|88,-896 98,-896 94,-891 111,-896 109,-886 122,-889 120,-893 137,-884 129,-892 140,-898 153,-882 185,-866 205,-864 198,-858 240,-846 230,-844 250,-838 232,-833 239,-831 236,-824 242,-832 254,-831 265,-824 246,-828 244,-822 247,-827 271,-822 290,-813 258,-812 268,-811 262,-804 267,-798 275,-803 279,-797 280,-804 295,-807 300,-787 290,-772 280,-773 294,-752 294,-745 288,-746 293,-739 287,-734 277,-741 285,-734 276,-722 293,-707 295,-698 289,-698 295,-693 289,-691 302,-682 309,-664 303,-663 313,-656 296,-655 297,-662 288,-659 284,-667 275,-657 267,-662 256,-672 243,-675 242,-683 239,-679 224,-689 229,-696 221,-693 219,-698 226,-702 216,-707 221,-702 216,-695 205,-706 211,-714 199,-709 194,-714 201,-726 192,-715 194,-725 181,-729 199,-735 181,-731 179,-739 189,-740 177,-740 188,-747 180,-762 152,-765 174,-766 168,-772 156,-772 158,-778 151,-776 144,-784 149,-774 141,-773 135,-788 99,-813 76,-817 57,-813 42,-821 58,-828 33,-832 52,-843 53,-852 43,-854 54,-862 52,-869 64,-866 54,-870 61,-875 69,-870 65,-875 75,-874 69,-878 87,-875 75,-882 82,-884 71,-884 84,-887 79,-891|-109,1024 -236,1003 -93,1026 53,1029 104,1025 98,1025 96,995 103,995 106,1025 104,995 190,981 115,993 119,1023 108,1024 124,1023 -7,1030 52,1029 224,1005 389,954 297,986 203,1010 107,1024 9,1030 -85,1026 -185,1013 -282,991 -374,960 -243,1001',
    dry: '-451,-355 -408,-373 -391,-373 -377,-368 -331,-318 -309,-285 -298,-242 -295,-110 -305,-69 -315,-54 -341,-38 -354,-40 -367,-48 -418,-117 -474,-208 -485,-248 -487,-299 -481,-321 -468,-340|765,-402 822,-526 824,-548 818,-572 827,-615 793,-657 859,-569 894,-512 948,-403 980,-316 962,-273 964,-243 959,-215 947,-189 931,-164 889,-118 865,-120 841,-144 816,-190 771,-316 763,-364|20,462 124,596 182,651 196,669 203,691 200,766 211,849 199,892 173,930 146,945 123,943 117,937 125,791 121,753 110,715 94,679 50,607 34,571 13,496 12,460|644,356 664,353 678,357 686,368 689,384 687,407 670,448 638,483 623,491 610,491 600,484 589,451 589,433 602,392 627,363',
    wood: '132,314 195,282 270,268 421,270 479,280 501,292 517,309 528,330 533,355 525,413 512,447 492,475 466,499 433,518 355,542 279,553 210,548 181,537 156,522 119,476 106,450 94,389 98,361 111,336|-368,-676 -322,-657 -202,-583 -27,-493 6,-483 39,-480 158,-500 206,-494 221,-486 227,-475 224,-461 212,-443 193,-429 138,-412 103,-410 26,-413 -56,-427 -132,-456 -225,-517 -256,-532 -351,-556 -411,-565 -423,-575 -428,-592 -426,-616 -417,-646 -404,-666 -387,-676|-119,97 -80,120 -63,135 -22,193 -8,207 33,229 19,237 -2,239 -24,235 -67,209 -105,166 -131,127 -138,109 -139,99 -132,95|-41,-284 30,-319 60,-316 65,-306 60,-289 47,-266 -2,-212 -27,-195 -53,-185 -79,-181 -96,-184 -105,-193 -105,-208 -96,-229 -64,-267',
    snow: '45,-896 89,-903 173,-888 232,-865 275,-841 303,-819 316,-800 316,-768 329,-693 327,-670 319,-654 307,-645 290,-645 270,-652 246,-666 161,-740 53,-813 37,-831 20,-867 23,-880 32,-889|-32,-893 16,-884 40,-870 67,-847 103,-778 115,-723 113,-704 103,-692 88,-689 67,-695 22,-720 -23,-732 -112,-743 -201,-776 -204,-791 -193,-812 -168,-838 -128,-866 -58,-891|-307,-853 -286,-809 -286,-799 -291,-790 -310,-782 -349,-800 -366,-820 -371,-832 -369,-843 -362,-853 -333,-868 -322,-869 -313,-864|351,-776 370,-783 386,-780 399,-770 397,-761 373,-755 351,-762 345,-771',
    lakes: '-102,-433 -80,-444 -60,-445 -37,-433 -35,-420 -101,-421 -108,-427|-73,-362 -68,-384 -58,-398 -45,-402 -43,-399 -51,-373 -64,-342 -70,-342 -73,-352|-11,-407 12,-403 20,-393 19,-382 2,-367 -9,-368 -17,-377 -23,-396 -17,-405|-6,-342 22,-355 32,-355 27,-348 4,-336 -8,-335 -10,-339|37,-367 58,-374 68,-372 58,-365 35,-365|-165,-523 -160,-494 -163,-488 -172,-494 -179,-515 -173,-527 -168,-526|-254,-671 -227,-671 -233,-660 -245,-656 -268,-662 -270,-664 -263,-669|-254,-739 -241,-736 -238,-730 -243,-722 -254,-719 -269,-723 -268,-732 -260,-738',
/* flat patches of shade that follow the land: high dry ground, open green and deep forest */
    shade: [['#e6c983', 0.5, '-405,-690 -372,-640 -345,-560 -318,-470 -300,-390 -290,-310 -318,-262 -352,-300 -378,-390 -398,-480 -418,-590 -428,-660'], ['#e6c983', 0.5, '10,360 48,392 92,470 150,548 214,610 256,676 240,752 196,850 168,905 140,900 158,800 184,700 160,628 104,556 58,480 16,410'], ['#8bd486', 0.75, '-190,-650 -90,-640 -40,-560 -60,-500 -170,-530 -250,-580 -250,-630'], ['#8bd486', 0.75, '330,560 450,560 520,520 545,590 470,660 380,690 300,670 280,610'], ['#2f8a4c', 0.55, '190,330 300,312 400,340 420,400 360,450 250,470 180,430 160,370'], ['#2f8a4c', 0.5, '60,-478 130,-470 170,-455 130,-420 60,-425 0,-440 -10,-465'], ['#8bd486', 0.6, '250,770 320,745 390,740 350,800 270,840 225,835']],
    /* thin mist that lies along the globe's own lines of latitude: [latitude, from, to (degrees east of the middle), half width, wave, phase, whiteness] */
    mist: [[52, -78, -8, 3.4, 4, 0.4, 0.5], [47, -40, 34, 2, 3.4, 1.9, 0.42], [38, 8, 82, 3.6, 4.5, 2.6, 0.5], [31, 26, 74, 1.7, 3, 0.8, 0.42], [27, -80, -28, 2.8, 3.6, 3.4, 0.46], [9, -76, -14, 2.4, 2.6, 1.2, 0.5], [6, 2, 66, 2.2, 2.4, 4.2, 0.46], [2, -58, -20, 1.4, 2, 2.2, 0.4], [-14, -82, -20, 3, 4, 5, 0.46], [-19, 32, 80, 2.8, 3.4, 0.6, 0.48], [-35, -70, 0, 3.8, 4.6, 2, 0.52], [-42, -36, 48, 2.6, 4, 3.8, 0.5], [-54, -20, 74, 3.6, 3.4, 1, 0.5], [68, -40, 60, 2.6, 2, 2.4, 0.4]],
    paint(c, r) {
      const k = r / 1000, L = Math.max(0.8, r * 0.011), shape = d => { c.beginPath(); for (const p of d.split('|')) { p.split(' ').forEach((q, i) => { const [a, b] = q.split(','); i ? c.lineTo(a * k, b * k) : c.moveTo(a * k, b * k); }); c.closePath(); } };
      c.lineJoin = 'round'; const air = Math.max(1.5, r * 0.0157); c.beginPath(); c.arc(0, 0, r + air * 2.4, 0, TAU); fill(c, 'rgba(120,186,255,.2)'); c.beginPath(); c.arc(0, 0, r, 0, TAU); fill(c, '#2f79d3'); c.save(); c.clip();
      /* shallow water round the coasts, then the land with its forests, dry country and ice */
      shape(Globe.land); edge(c, '#4a97e6', r * 0.075); shape(Globe.land); edge(c, '#6fb3f0', r * 0.032); shape(Globe.land); fill(c, '#67c06b'); c.save(); shape(Globe.land); c.clip('evenodd');
      for (const [d, col] of [[Globe.dry, '#e6c983'], [Globe.wood, '#3f9d58'], [Globe.snow, '#f4f8fd']]) { shape(d); fill(c, col); }
      for (const [col, op, d] of Globe.shade) { const q = d.split(' ').map(v => v.split(',').map(u => u * k)), n = q.length; c.beginPath(); q.forEach((p, i) => { const z = q[(i + 1) % n], mx = (p[0] + z[0]) / 2, my = (p[1] + z[1]) / 2; if (!i) { const y = q[n - 1]; c.moveTo((y[0] + p[0]) / 2, (y[1] + p[1]) / 2); } c.quadraticCurveTo(p[0], p[1], mx, my); }); c.closePath(); c.globalAlpha = op; fill(c, col); c.globalAlpha = 1; }
      c.restore(); shape(Globe.land); edge(c, '#1f5c49', L);
      shape(Globe.lakes); fill(c, '#4a97e6'); edge(c, '#1f5c49', L * 0.6);
      /* mist: see-through streaks and one slow swirl, laid on the globe and seen from above, so they bend with it and thin out at the edge */
      const D = Math.PI / 180, tip = 14 * D, on = (la, lo) => { la *= D; lo *= D; const y = Math.sin(la), z = Math.cos(la) * Math.cos(lo); return [r * Math.cos(la) * Math.sin(lo), -r * (y * Math.cos(tip) - z * Math.sin(tip))]; };
      const ribbon = (at, wd, n, col) => { const a = [], b = []; for (let i = 0; i <= n; i++) { const t = i / n, [la, lo] = at(t), w = wd * Math.sin(Math.PI * t) ** 0.8, q = at(Math.min(1, t + 0.01)), o = at(Math.max(0, t - 0.01)), dy = q[0] - o[0], dx = (q[1] - o[1]) * Math.cos(la * D), m = Math.hypot(dx, dy) || 1; a.push(on(la + w * dx / m, lo - w * dy / m / Math.cos(la * D))); b.push(on(la - w * dx / m, lo + w * dy / m / Math.cos(la * D))); } path(c, [...a, ...b.reverse()], true); fill(c, col); };
      for (const [la, u, v, wd, wave, ph, wh] of Globe.mist) { const at = t => [la + wave * 0.75 * Math.sin(ph + t * 4) + wave * 0.16 * Math.sin(ph * 2 + t * 11), u + (v - u) * t]; for (const [z, a, b] of [[1.5, 0, 1], [1.05, 0.05, 0.9], [0.65, 0.12, 0.76], [0.32, 0.2, 0.6]]) ribbon(t => at(a + (b - a) * t), wd * z, 36, `rgba(255,255,255,${wh * 0.42})`); }
      for (const [k0, wh] of [[0, 0.26], [Math.PI, 0.26], [Math.PI / 2, 0.17], [-Math.PI / 2, 0.17]]) for (const z of [2.7, 1.8, 0.9]) ribbon(t => { const q = k0 + t * 3.6, m = 1.2 + 10 * t; return [21 + m * Math.sin(q), 47 + m * Math.cos(q)]; }, z, 34, `rgba(255,255,255,${wh})`);
      c.restore(); c.beginPath(); c.arc(0, 0, r, 0, TAU); edge(c, '#e4f0ff', Math.max(1.6, r * 0.02));
    },
    draw(x, cx, cy, r) { const s = scale(x), m = r * 1.06 + 4; put(x, sheet('globe', '', 2 * m, 2 * m, s, c => { c.translate(m, m); Globe.paint(c, r); }), cx - m, cy - m, s); },
  };
  /* ---- end of the globe ---- */

  return { sheet, put, tile, scale, rnd, box, path, Glass, City, Bench, Road, Rail, Space, Park, Chamber, Globe };
})();
