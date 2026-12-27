/* Drawings for the fuse party game: Mr. Li's house in the evening, the devices and Mr. Li from behind. Load after kit.js and game.js.
   Flat, calm colours in the background and dark outlines on what matters. */
const FuseArt = (() => {
  const { TAU, clamp, mix, rr } = Kit, INK = '#14202e', RAD = Math.PI / 180, P = Game.path;
  const art = (x, list, e) => { x.lineJoin = x.lineCap = 'round'; for (const [d, fill, col, w] of list) { const p = P(d); if (fill) { x.fillStyle = fill; x.fill(p); } if (col) { x.strokeStyle = col; x.lineWidth = w || e; x.stroke(p); } } };
  const at = (x, px, py, k, fn) => { x.save(); x.translate(px, py); x.scale(k, k); fn(); x.restore(); };
  const tone = (a, b, u) => { const h = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), p = h(a), q = h(b); return '#' + p.map((v, i) => Math.round(mix(v, q[i], clamp(u, 0, 1))).toString(16).padStart(2, '0')).join(''); };
  const box = (x, a, b, w, h, r, c, e, lw = 1.8) => { rr(x, a, b, w, h, r); if (c) { x.fillStyle = c; x.fill(); } if (e) { x.strokeStyle = e; x.lineWidth = lw; x.stroke(); } };
  const dot = (x, a, b, r, c, e, lw = 1.6) => { x.beginPath(); x.arc(a, b, Math.max(0.1, r), 0, TAU); if (c) { x.fillStyle = c; x.fill(); } if (e) { x.strokeStyle = e; x.lineWidth = lw; x.stroke(); } };

  /* ---------- the devices. Each fits a box 100 by 100 with (0, 0) in the middle and stands on y = 50.
     u: 0 off, up to 1 at its proper voltage, above 1 when it gets too much. t: seconds ---------- */
  const DEV = {
    /* a lit star sign, bulbs all round */
    lights(x, u, t, e) {
      const on = clamp(u, 0, 1) ** 2, hot = u > 1.05;
      art(x, [['M-22 34L-30 50M22 34L30 50', 0, INK, 5 + e], ['M-22 34L-30 50M22 34L30 50', 0, '#8a94a6', 4]], e);
      art(x, [['M-48 -34Q-48 -42 -40 -42H40Q48 -42 48 -34V28Q48 36 40 36H-40Q-48 36 -48 28Z', '#6d3350', INK], ['M-36 -24Q-36 -30 -30 -30H30Q36 -30 36 -24V18Q36 24 30 24H-30Q-36 24 -36 18Z', tone('#40243a', hot ? '#fff3c2' : '#ffb938', on * 0.9), INK, e * 0.8]], e);
      art(x, [['M0 -26L6.500 -10.500L23 -9L10.500 2L14.500 18.500L0 9.500L-14.500 18.500L-10.500 2L-23 -9L-6.500 -10.500Z', tone('#8b7b83', '#fff6d6', on), INK, e * 0.8]], e);
      const n = 14; for (let i = 0; i < n; i++) { const s = i / n * 260, w = 84, h = 66, q = s < 5 ? 0 : s; let a, b; const L = [80, 58, 80, 58]; let r = q % 276, k = 0; while (r > L[k]) { r -= L[k]; k = (k + 1) % 4; } [a, b] = k === 0 ? [-40 + r, -36] : k === 1 ? [42, -32 + r] : k === 2 ? [40 - r, 30] : [-42, 26 - r]; const f = u > 0.95 && u <= 1.05 ? (Math.floor(t * 3) + i) % 2 ? 1 : 0.72 : 1; dot(x, a, b, 4.300, tone('#8d8490', hot ? '#ffffff' : ['#ffe04a', '#ff8fb8', '#7fe3ff', '#9df08c'][i % 4], on * f), INK, e * 0.7); }
    },
    /* two speakers in one cabinet; the cones push out with the beat */
    music(x, u, t, e) {
      const good = u > 0.95 && u <= 1.05, b = u > 0.05 ? (good ? 1 : u > 1.05 ? 1.7 : 0.35) * Math.abs(Math.sin(t * (u > 1.05 ? 30 : 6.500))) : 0, sh = u > 1.05 ? Math.sin(t * 70) * 1.3 : 0;
      x.save(); x.translate(sh, 0); art(x, [['M-26 -34Q-26 -48 -14 -48H14Q26 -48 26 -34', 0, INK, 7 + e], ['M-26 -34Q-26 -48 -14 -48H14Q26 -48 26 -34', 0, '#8a94a6', 5], ['M-48 -26Q-48 -34 -40 -34H40Q48 -34 48 -26V42Q48 50 40 50H-40Q-48 50 -48 42Z', '#2f6f86', INK], ['M-42 -20Q-42 -28 -34 -28H34Q42 -28 42 -20V-14H-42Z', '#26586b']], e);
      for (const s of [-1, 1]) { dot(x, s * 24, 17, 20, '#1c3a4a', INK, e); dot(x, s * 24, 17, 15 + b * 1.600, u > 1.05 ? '#d9564b' : '#cfd9e4', INK, e * 0.8); dot(x, s * 24, 17, 6 + b * 1.300, '#45617a', INK, e * 0.7); }
      for (let i = 0; i < 5; i++) { const h = u > 0.05 ? (good ? 0.4 + 0.6 * Math.abs(Math.sin(t * (4 + i) + i * 2)) : u > 1.05 ? 1 : 0.2) : 0.1; x.fillStyle = u > 1.05 ? '#ff8a7a' : u > 0.05 ? '#8df0b0' : '#4c7d90'; x.fillRect(-13 + i * 5.600, -13 - 9 * h, 4, 9 * h); }
      x.restore();
    },
    kettle(x, u, t, e) {
      const hot = u > 1.05, lid = hot ? Math.abs(Math.sin(t * 24)) * 5 : 0;
      art(x, [['M30 -16Q50 -18 48 8Q46 26 30 26', 0, INK, 8 + e], ['M30 -16Q50 -18 48 8Q46 26 30 26', 0, '#39465a', 6], ['M-26 -4L-46 -20L-48 -13L-30 16Z', '#cfd8e2', INK], ['M-24 -26Q0 -34 24 -26L33 36H-33Z', '#e3e9f0', INK], ['M-27.500 -4L-29.500 10H29.500L27.500 -4Z', '#e4574f'], ['M-36 36H36V44Q36 50 30 50H-30Q-36 50 -36 44Z', '#39465a', INK]], e);
      art(x, [[`M-22 ${-28 - lid}Q0 ${-44 - lid} 22 ${-28 - lid}Z`, '#cfd8e2', INK], [`M-4.500 ${-38 - lid}A4.500 4.500 0 1 0 4.500 ${-38 - lid}A4.500 4.500 0 1 0 -4.500 ${-38 - lid}Z`, '#39465a', INK, e * 0.8]], e); dot(x, 22, 43, 2.800, u > 0.05 ? '#ff9b3d' : '#6a7689', null);
    },
    /* a small cart with a glass box */
    popcorn(x, u, t, e) {
      const good = u > 0.95; art(x, [['M-40 -36H40L34 -48H-34Z', '#e4574f', INK], ['M-36 -36H36V14H-36Z', tone('#3b4358', '#ffe9b0', clamp(u, 0, 1) ** 2), INK], ['M-14 -36H14V-24H-14Z', '#aab6c8', INK, e * 0.8]], e);
      art(x, [['M-34.500 13V-1Q-28 -9 -21 -3Q-14 -12 -6 -4Q2 -12 10 -4Q18 -11 24 -3Q31 -8 34.500 -1V13Z', '#fff3cf', '#c9a860', e * 0.7]], e);
      if (good) for (let i = 0; i < 6; i++) { const s = (t * 1.500 + i / 6) % 1, a = -25 + i * 10; dot(x, a + Math.sin(i * 9) * 5 * s, -5 - 26 * Math.sin(s * Math.PI), 3.200, '#fffbe8', '#c9a860', e * 0.6); }
      art(x, [['M-40 14H40V50H-40Z', '#e4574f', INK], ['M-24 15.500H-10V48.500H-24ZM10 15.500H24V48.500H10Z', '#fff3e0'], ['M-40 14H40V50H-40Z', 0, INK]], e);
    },
    /* a mirror ball in a stand */
    disco(x, u, t, e) {
      const good = u > 0.95 && u <= 1.05, w = good ? t * 1.600 : u > 1.05 ? t * 9 : u > 0.05 ? t * 0.250 : 0, lit = clamp(u, 0, 1) ** 2;
      art(x, [['M-40 -2V6Q-40 42 0 42Q40 42 40 6V-2', 0, INK, 6 + e], ['M-40 -2V6Q-40 42 0 42Q40 42 40 6V-2', 0, '#8a94a6', 4], ['M-24 50Q-24 41 0 41Q24 41 24 50Z', '#39465a', INK], ['M-44 -2H44', 0, INK, 5]], e);
      dot(x, 0, -4, 33, tone('#5a6680', '#b8c8e6', lit), INK, e); x.save(); x.beginPath(); x.arc(0, -4, 32, 0, TAU); x.clip();
      const C = ['#ff8fb8', '#ffe04a', '#7fe3ff', '#ffffff', '#c6a6ff']; for (let j = -3; j <= 3; j++) { const y = -4 + j * 9.200, rw = Math.sqrt(Math.max(0, 1024 - (j * 9.200) ** 2)); for (let i = 0; i < 12; i++) { const g = ((i / 12 * TAU + w) % TAU) - Math.PI / 2; if (g > Math.PI / 2) continue; const a = Math.sin(g) * rw, z = Math.cos(g) * rw * 0.42; if (z < 1.500) continue; x.fillStyle = (i * 5 + j * 3 + 90) % 4 ? tone('#77839c', '#dfe8f7', lit) : tone('#77839c', C[(i + j + 20) % 5], 0.2 + 0.8 * lit); x.fillRect(a - z / 2 + 0.700, y - 3.900, z - 1.400, 7.800); } } x.restore(); dot(x, 0, -4, 33, null, INK, e);
    },
    fog(x, u, t, e) {
      art(x, [['M-14 -22Q0 -38 14 -22', 0, INK, 6 + e], ['M-14 -22Q0 -38 14 -22', 0, '#8a94a6', 4], ['M-42 2H-50V22H-42Z', '#8a94a6', INK], ['M-42 -14Q-42 -22 -34 -22H38Q46 -22 46 -14V34Q46 42 38 42H-34Q-42 42 -42 34Z', '#5b4f86', INK], ['M-32 42V50H-18V42ZM22 42V50H36V42Z', '#39465a', INK], ['M8 -12H36V30H8Z', '#2b2546', INK, e * 0.8]], e);
      x.fillStyle = '#9fd7ee'; x.fillRect(9, 6, 26, 23); art(x, [['M-32 -8H-4M-32 1H-4M-32 10H-4', 0, '#43396a', 3.500]], e); dot(x, -28, 27, 4, u > 0.05 ? (u > 1.05 ? '#ff5a4a' : '#7dffab') : '#3a3158', INK, e * 0.7);
    },
    /* a ceramic resistor with its symbol on it */
    res(x, u, t, e) {
      art(x, [['M-34 14V50M34 14V50', 0, INK, 6 + e], ['M-34 14V50M34 14V50', 0, '#8a94a6', 5], ['M-48 -14Q-48 -20 -42 -20H42Q48 -20 48 -14V14Q48 20 42 20H-42Q-48 20 -48 14Z', '#efe6d2', INK], ['M-36 0H-28L-23 -10L-14 10L-5 -10L4 10L13 -10L22 10L27 0H36', 0, u > 0.05 ? '#d2542c' : '#4a4038', 4.200]], e);
    },
  };
  /* how far each device reaches from its middle, for the wires: half width, half height, in the same units */
  const REACH = { lights: [48, 42], music: [48, 46], kettle: [44, 42], popcorn: [40, 48], disco: [44, 37], fog: [48, 34], res: [48, 20] };
  const EDGE = s => clamp(1.9 / s, 1.9, 4.6);
  const device = (x, k, px, py, s, u, t) => at(x, px, py, s, () => DEV[k](x, u, t, EDGE(s)));
  /* what a working (or failing) device gives off, drawn over the room it is in. w: half the room's width, top: height of its ceiling above the middle */
  function effect(x, k, px, py, s, u, t, w, top) {
    const good = u > 0.95 && u <= 1.05; x.save();
    if (k === 'music' && good) for (let i = 0; i < 3; i++) { const v = (t * 0.450 + i / 3) % 1, a = px + (i - 1) * 24 * s + Math.sin(t * 3 + i * 2) * 5 * s, b = py - 52 * s - v * Math.max(8, top - 60 * s); x.globalAlpha = Math.min(1, (1 - v) * 3, v * 6); at(x, a, b, s * 1.1, () => art(x, [['M-5.500 0A4.500 3.600 0 1 0 3.500 0A4.500 3.600 0 1 0 -5.500 0ZM3.500 0V-15L11 -18V-9', 0, INK, 5], ['M3.500 0V-15L11 -18V-9', 0, '#ffe04a', 2.600], ['M-5.500 0A4.500 3.600 0 1 0 3.500 0A4.500 3.600 0 1 0 -5.500 0Z', '#ffe04a']], 2)); }
    if (k === 'kettle' && u > 0.95) for (let i = 0; i < 4; i++) { const v = (t * 0.500 + i / 4) % 1; x.globalAlpha = 0.75 * Math.min(1, (1 - v) * 2, v * 6); dot(x, px - 48 * s - 9 * s * v + 5 * s * Math.sin(i * 2 + t * 2), py - 24 * s - v * Math.max(8, top - 34 * s), (3 + 7 * v) * s, '#e6eef6', null); }
    if (k === 'fog' && u > 0.05) { const n = u > 0.95 ? 9 : 2; for (let i = 0; i < n; i++) { const v = (t * 0.300 + i / n) % 1, a = px - 52 * s - v * Math.max(4, w - 62 * s) - 2, r = (3 + (n > 2 ? 13 : 4) * v) * s; if (a - r < px - w + 3) continue; x.globalAlpha = 0.7 * Math.min(1, (1 - v) * 2); dot(x, a, py + 12 * s - (n > 2 ? 26 : 8) * v * s * Math.sin(i * 1.700 + 1), r, '#dfe7f2', null); } }
    if (u > 1.05) for (let i = 0; i < 3; i++) { const v = (t * 0.700 + i / 3) % 1; x.globalAlpha = 0.8 * (1 - v); dot(x, px + (i - 1) * 16 * s + Math.sin(t * 2 + i) * 4 * s, py - 44 * s - v * Math.max(8, top - 56 * s), (4 + 8 * v) * s, '#39414f', null); }
    x.restore();
  }

  /* ---------- the house, cut open. g: the layout from the page { W, H, strip, roof: [ridge, eave], rail: the wire under the labels, mid: middle of the devices,
     floor, y2: the wire in the floor, wall: middle of the wall beside the closet, a, b: outer edges, t, tw: thickness of the outer and inner walls, slots: [middle of each room], s: size of the devices, u } ---------- */
  const PAPER = [['#3f6973', '#477480', '#365c66'], ['#5d537b', '#675d86', '#51486c'], ['#735a4c', '#7d6456', '#644e42'], ['#476488', '#507092', '#3c5676'], ['#586a4d', '#637556', '#4b5b42']], WOOD = '#cdbb9b', SOFT = '#1f2a3a';
  const roofPath = g => { const o = 9 * g.m, k = Math.min(70 * g.m, (g.b - g.a) * 0.14); return `M${g.a - o} ${g.roof[1]}L${g.a + k} ${g.roof[0]}H${g.b - k}L${g.b + o} ${g.roof[1]}Z`; };
  const rooms = g => g.slots.map((c, i) => [i ? (g.slots[i - 1] + c) / 2 : g.wall, i < g.slots.length - 1 ? (c + g.slots[i + 1]) / 2 : g.b - g.t]);
  function house(x, g) {
    const { W, H, strip, roof, rail, floor, y2, wall, a, b, t, tw, m } = g, e = 1.8 * m, sky = floor + 6 * m, top = roof[1];
    /* the evening: sky in bands, a moon, stars, the trees next door */
    const S = ['#22345c', '#2b416c', '#36507b', '#43608a']; S.forEach((c, i) => { x.fillStyle = c; x.fillRect(0, strip + (sky - strip) * i / 4, W, (sky - strip) / 4 + 1); });
    for (let i = 0; i < 18; i++) dot(x, (i * 0.618 + 0.07) % 1 * W, strip + 5 + ((i * 0.377) % 1) * (top - strip - 8), (i % 3 ? 0.9 : 1.4) * m, '#b9c8e6');
    dot(x, W * 0.045 + 6 * m, strip + 14 * m, 7.5 * m, '#f3e3a8');
    /* lawn, soil, stones */
    x.fillStyle = '#4b6b4a'; x.fillRect(0, sky - 5 * m, W, 9 * m); x.fillStyle = '#33291f'; x.fillRect(0, sky + 3 * m, W, H); x.fillStyle = '#2b221a'; x.beginPath(); x.moveTo(0, H); const sl = sky + (H - sky) * 0.72; for (let i = 0; i <= 12; i++) x.lineTo(W * i / 12, sl + 2.2 * m * Math.sin(i * 1.7)); x.lineTo(W, H); x.fill();
    /* the chimney */
    const cx = a + (b - a) * 0.76, ch = Math.min(24 * m, roof[0] - strip - 2); if (ch > 9) { const cw = 24 * m, cy = roof[0] - ch * 0.8; box(x, cx - cw / 2, cy, cw, ch * 0.8 + 6 * m, 0, '#8d5247', INK, e); x.strokeStyle = '#74423a'; x.lineWidth = 1.1 * m; x.beginPath(); for (let j = 1, y = cy + 5 * m; y < roof[0]; y += 5 * m, j++) { x.moveTo(cx - cw / 2, y); x.lineTo(cx + cw / 2, y); x.moveTo(cx + (j % 2 ? -4 : 5) * m, y); x.lineTo(cx + (j % 2 ? -4 : 5) * m, y - 5 * m); } x.stroke(); box(x, cx - cw / 2 - 3 * m, cy - 3 * m, cw + 6 * m, 5 * m, 1, '#b9a58a', INK, e * 0.8); }
    /* the roof: rows of rounded shingles, a ridge, then the trim and the gutter */
    const rp = roofPath(g); x.save(); x.clip(P(rp)); x.fillStyle = '#7e4440'; x.fillRect(0, roof[0], W, top - roof[0]);
    const sh = 11 * m, sw = 20 * m, R = ['#7e4440', '#884b46', '#77403c', '#844743']; for (let y = roof[0] - sh, j = 0; y < top; y += sh, j++); for (let j = Math.ceil((top - roof[0]) / sh); j >= 0; j--) { const y = roof[0] + j * sh; for (let i = -1, q = (j % 2) * sw / 2; q + i * sw < W; i++) { x.fillStyle = R[(i * 3 + j * 5 + 40) % 4]; x.beginPath(); const l = q + i * sw; x.moveTo(l, y - 1); x.lineTo(l, y + sh * 0.72); x.quadraticCurveTo(l + 1, y + sh * 1.12, l + sw / 2, y + sh * 1.12); x.quadraticCurveTo(l + sw - 1, y + sh * 1.12, l + sw, y + sh * 0.72); x.lineTo(l + sw, y - 1); x.fill(); x.strokeStyle = '#63322f'; x.lineWidth = 1 * m; x.stroke(); } }
    x.restore(); art(x, [[rp, 0, INK, e]], e);
    const k0 = Math.min(70 * m, (b - a) * 0.14); box(x, a + k0 - 3 * m, roof[0] - 2.5 * m, b - a - 2 * k0 + 6 * m, 5 * m, 2, '#99564f', INK, e * 0.8);
    /* a small attic window, where the roof is tall enough */
    if (top - roof[0] > 54 * m) { const q = a + (b - a) * 0.3, r = Math.min(17 * m, (top - roof[0]) * 0.27), y = roof[0] + (top - roof[0]) * 0.55; dot(x, q, y, r + 3.5 * m, WOOD, INK, e); dot(x, q, y, r, '#f0c56a', INK, e * 0.7); x.strokeStyle = WOOD; x.lineWidth = 2.6 * m; x.beginPath(); x.moveTo(q - r, y); x.lineTo(q + r, y); x.moveTo(q, y - r); x.lineTo(q, y + r); x.stroke(); }
    /* the rooms */
    const bb = 11 * m;
    rooms(g).forEach(([l, r], i) => {
      const [p, q, d] = PAPER[i % 5], c = g.slots[i], w = 15 * m; x.save(); x.beginPath(); x.rect(l, top, r - l, floor - top); x.clip(); x.fillStyle = p; x.fillRect(l, top, r - l, floor - top);
      if (i % 2 === 0) { x.fillStyle = q; for (let k = l + w / 2; k < r; k += 2 * w) x.fillRect(k, top, w, floor - top); } else { x.fillStyle = q; for (let y = top + 6 * m, j = 0; y < floor; y += 13 * m, j++) for (let k = l + (j % 2 ? 6 : 15) * m; k < r; k += 18 * m) { x.beginPath(); x.moveTo(k, y - 3.4 * m); x.lineTo(k + 2.8 * m, y); x.lineTo(k, y + 3.4 * m); x.lineTo(k - 2.8 * m, y); x.fill(); } }
      /* the rail that carries the wire, the moulding at the ceiling, the skirting board */
      x.fillStyle = d; x.fillRect(l, rail - 7 * m, r - l, 14 * m); x.fillStyle = WOOD; x.fillRect(l, top, r - l, 4 * m); x.fillStyle = d; x.fillRect(l, top + 4 * m, r - l, 1.6 * m);
      x.fillStyle = '#b8a688'; x.fillRect(l, floor - bb, r - l, bb); x.fillStyle = '#d6c6a8'; x.fillRect(l, floor - bb, r - l, 2.4 * m); x.fillStyle = '#a08e72'; x.fillRect(l, floor - 2.6 * m, r - l, 2.6 * m);
      /* small flags along the ceiling */
      if (g.flags > 9 * m) { const n = Math.max(3, Math.round((r - l) / (15 * m))), f = (r - l - tw) / n; for (let j = 0; j < n; j++) { const s = l + tw / 2 + j * f, y = top + 5 * m; x.fillStyle = ['#d98aa6', '#d9b95a', '#74b5c9', '#8fbd7f'][j % 4]; x.beginPath(); x.moveTo(s + f * 0.12, y); x.lineTo(s + f * 0.88, y); x.lineTo(s + f / 2, y + Math.min(10 * m, g.flags - 2)); x.fill(); } }
      furnish(x, i, l + tw / 2 + 4 * m, r - tw / 2 - 4 * m, c, g);
      x.restore();
    });
    /* the closet: brick, and a painted board behind the fuse and the switch */
    x.fillStyle = '#4d596e'; x.fillRect(a, top, wall - a, floor - top); x.lineWidth = 1.2 * m; const bh = 11 * m, bw = 25 * m; for (let y = top, j = 0; y < floor; y += bh, j++) for (let i = a - (j % 2) * bw / 2, n = 0; i < wall; i += bw, n++) { x.fillStyle = ['#4d596e', '#525f75', '#495569'][(n * 2 + j * 3) % 3]; const l = Math.max(a, i), r = Math.min(wall, i + bw), h = Math.min(bh, floor - y); x.fillRect(l + 0.6 * m, y + 0.6 * m, r - l - 1.2 * m, h - 1.2 * m); }
    x.fillStyle = WOOD; x.fillRect(a, top, wall - a, 4 * m); x.fillStyle = '#3d485b'; x.fillRect(a, top + 4 * m, wall - a, 1.6 * m);
    box(x, g.x0 - g.bw, rail + 9 * m, 2 * g.bw, g.by - rail - 9 * m, 4 * m, '#8f9bb0', SOFT, e * 0.8); for (const p of [-1, 1]) for (const q of [rail + 14 * m, g.by - 5 * m]) dot(x, g.x0 + p * (g.bw - 5 * m), q, 1.5 * m, '#5f6b80');
    /* the walls: siding outside, plain inside */
    const wal = (l, w) => { x.fillStyle = WOOD; x.fillRect(l, top, w, floor - top); x.strokeStyle = INK; x.lineWidth = e * 0.7; x.strokeRect(l, top, w, floor - top); };
    rooms(g).forEach(([l]) => wal(l - tw / 2, tw)); for (const l of [a, b - t]) { wal(l, t); const o = l === a ? a : b - 4 * m; x.fillStyle = '#7f97ab'; x.fillRect(o, top, 4 * m, floor - top); x.strokeStyle = '#51677c'; x.lineWidth = m; x.beginPath(); for (let y = top + 7 * m; y < floor; y += 7 * m) { x.moveTo(o, y); x.lineTo(o + 4 * m, y); } x.stroke(); x.strokeStyle = INK; x.lineWidth = e * 0.7; x.strokeRect(o, top, 4 * m, floor - top); }
    /* the floor, cut open: boards on top, the space the wire runs in, the foundation */
    const fb = 4 * m, fc = 2 * (y2 - floor - fb); x.fillStyle = '#4a3b2f'; x.fillRect(a, floor + fb, b - a, fc); x.fillStyle = '#5b493a'; for (let k = a + 14 * m; k < b; k += 34 * m) x.fillRect(k, floor + fb, 5 * m, fc);
    box(x, a, floor, b - a, fb, 0, '#b98350', INK, e * 0.7); x.strokeStyle = '#8f6238'; x.lineWidth = m; x.beginPath(); for (let k = a + 22 * m; k < b; k += 26 * m) { x.moveTo(k, floor + 0.8); x.lineTo(k, floor + fb - 0.8); } x.stroke(); box(x, a - 3 * m, floor + fb + fc, b - a + 6 * m, 5 * m, 0, '#8d949e', INK, e * 0.8);
    /* the gutter */
    box(x, a - 10 * m, top - 3 * m, b - a + 20 * m, 6 * m, 2, '#e3d9c4', INK, e * 0.8);
  }
  /* furniture stays clear of the three places a wire can run: the rail, the line through the devices and the drop in the middle */
  function furnish(x, i, l, r, c, g) {
    const { rail, mid, floor, m, s } = g, half = 56 * s + 4 * m, L = [l, c - half], Q = [c + half, r], up = [rail + 12 * m, mid - 12 * m], low = mid + 11 * m, fl = floor - 1, [A1, B1] = i % 2 ? [Q, L] : [L, Q], w = q => q[1] - q[0], cen = q => (q[0] + q[1]) / 2;
    if (w(L) < 24 * m) return;
    /* the side with the window and the couch, then the side with the plant */
    if (w(A1) >= 26 * m && up[1] - up[0] > 34 * m) { const ww = Math.min(w(A1), 66 * m), h = Math.min(up[1] - up[0], 74 * m); pane(x, cen(A1), (up[0] + up[1]) / 2, ww, h, m); }
    if (w(A1) >= 26 * m) { const cw = w(A1) + 44 * s, k = Math.min(cw / 100, (fl - low) / 62, 1.25 * m); rug(x, i % 2 ? r - 52 * k : l + 52 * k, fl, 50 * k, m); couch(x, i % 2 ? r - 50 * k : l + 50 * k, fl - m, k, i); } else lamp(x, cen(A1), fl, Math.min(m, (fl - low) / 72, w(A1) / 30), m);
    const k = Math.min(w(B1) / 62, (fl - low) / 80, 1.2 * m); plant(x, i % 2 ? l + 31 * k : r - 31 * k, fl, k);
    if (w(B1) >= 26 * m && up[1] - up[0] > 34 * m) { const y = (up[0] + up[1]) / 2, z = Math.min(w(B1) / 56, (up[1] - up[0]) / 46, m); i % 2 ? frame(x, cen(B1), y, z) : balloons(x, cen(B1), y, z); }
  }
  const T1 = '#22303f';
  function pane(x, px, py, w, h, m) {
    const l = px - w / 2, y = py - h / 2 + 4 * m, wi = w - 10 * m, hi = h - 12 * m, a = px - wi / 2; box(x, a, y, wi, hi, 0, '#22345c'); x.save(); x.beginPath(); x.rect(a, y, wi, hi); x.clip(); x.fillStyle = '#33497a'; x.fillRect(a, y + hi * 0.5, wi, hi); x.fillStyle = '#2f4a4a'; x.beginPath(); x.ellipse(px - wi * 0.2, y + hi + 2, wi * 0.6, hi * 0.27, 0, 0, TAU); x.fill(); x.fillStyle = '#27403f'; for (const [q, z] of [[0.24, 1], [0.38, 0.75]]) { x.beginPath(); x.moveTo(px + wi * q - 6 * m * z, y + hi); x.lineTo(px + wi * q, y + hi - 24 * m * z); x.lineTo(px + wi * q + 6 * m * z, y + hi); x.fill(); } dot(x, px + wi * 0.2, y + hi * 0.24, Math.min(5 * m, wi * 0.12), '#f3e3a8'); for (const [p, q] of [[-0.3, 0.2], [-0.1, 0.36], [0.36, 0.42], [-0.36, 0.5]]) dot(x, px + p * wi, y + q * hi, 0.9 * m, '#dfe8f8'); x.restore();
    x.strokeStyle = T1; x.lineWidth = 5.4 * m; x.strokeRect(a, y, wi, hi); x.strokeStyle = '#e0d4bb'; x.lineWidth = 3.2 * m; x.strokeRect(a, y, wi, hi); x.lineWidth = 1.8 * m; x.beginPath(); x.moveTo(px, y); x.lineTo(px, y + hi); x.moveTo(a, y + hi * 0.5); x.lineTo(a + wi, y + hi * 0.5); x.stroke();
    for (const d of [-1, 1]) { const o = px + d * w / 2, n = px + d * w * 0.27, p = px + d * w * 0.36; art(x, [[`M${o} ${y - 4 * m}L${n} ${y - 4 * m}Q${n} ${y + hi * 0.45} ${p} ${y + hi * 0.62}Q${p + d * 2 * m} ${y + hi * 0.8} ${p - d * 1.5 * m} ${y + hi + 2 * m}L${o} ${y + hi + 2 * m}Z`, '#b56a63', T1, 1.3 * m], [`M${(o + n) / 2} ${y - 3 * m}Q${(o + n) / 2} ${y + hi * 0.4} ${(o + p) / 2} ${y + hi * 0.6}`, 0, '#96524e', 1.2 * m], [`M${o} ${y + hi * 0.6}L${p} ${y + hi * 0.64}`, 0, '#e2c26a', 2 * m]], m); }
    x.strokeStyle = T1; x.lineWidth = 3.8 * m; x.beginPath(); x.moveTo(l - 1.500 * m, y - 5 * m); x.lineTo(l + w + 1.500 * m, y - 5 * m); x.stroke(); x.strokeStyle = '#d9b36c'; x.lineWidth = 2 * m; x.stroke(); box(x, a - 3 * m, y + hi + 1.5 * m, wi + 6 * m, 4 * m, 1, '#e0d4bb', T1, 1.2 * m);
  }
  /* 100 wide and 58 high, standing on its feet at (0, 0) */
  const couch = (x, px, py, k, i) => at(x, px, py, k, () => { const [A0, A1, A2, B] = i % 2 ? ['#96604f', '#a56d5b', '#b17a67', '#74463a'] : ['#7d6a9a', '#8b78a8', '#9885b4', '#5f4f7b'], e = 1.5 / Math.max(k, 0.5) * Math.min(1, k + 0.2);
    art(x, [['M-38 0L-40 -9H-32L-34 0ZM38 0L40 -9H32L34 0Z', '#6b4a30', T1], ['M-41 -10V-46Q-41 -58 -29 -58H29Q41 -58 41 -46V-10Z', A0, T1], ['M-34 -28V-46Q-34 -53 -27 -53H-1V-28Z', A1, B], ['M34 -28V-46Q34 -53 27 -53H1V-28Z', A1, B], ['M-36 -8V-16H36V-8Z', A0, T1], ['M-35 -15V-25Q-35 -30 -30 -30H-4Q0 -30 0 -26V-15Z', A2, B], ['M35 -15V-25Q35 -30 30 -30H4Q0 -30 0 -26V-15Z', A2, B], ['M-31 -18.500H-4M4 -18.500H31', 0, B, 0.9],
      ['M-34 -7H-48V-30Q-50 -40 -41 -40Q-32 -40 -34 -30ZM34 -7H48V-30Q50 -40 41 -40Q32 -40 34 -30Z', A1, T1], ['M-45 -31A4 4 0 1 0 -37 -31A4 4 0 1 0 -45 -31ZM45 -31A4 4 0 1 0 37 -31A4 4 0 1 0 45 -31Z', 0, B, 1.1],
      ['M10 -47L26 -51L29 -34L14 -31Z', '#d9b95a', T1], ['M14 -44.500L25 -47.200M15.500 -36L26.500 -38.700', 0, '#b08f38', 1.2], ['M-28 -58.500H-13L-12 -33L-27 -31.500Z', '#d8dfe6', T1], ['M-28 -53H-13M-27.700 -46H-12.600M-27.500 -39H-12.300', 0, '#74a5b5', 2.2], ['M-26 -31V-28M-22 -31.500V-28.500M-18 -32V-29M-14 -32.500V-29.500', 0, '#d8dfe6', 1.3]], e); });
  /* 62 wide and 80 high */
  const LEAF = [[-68, 40, '#417a50'], [66, 40, '#417a50'], [-42, 50, '#4a875a'], [40, 51, '#4a875a'], [-15, 55, '#549565'], [17, 54, '#549565']];
  const plant = (x, px, py, k) => at(x, px, py, k, () => { const e = 1.4 / Math.max(0.6, k);
    for (const [d, n, c] of LEAF) { x.save(); x.translate(0, -27); x.rotate(d * RAD); const h = n, w = 7.5; art(x, [[`M0 0Q${-w * 0.4} ${-h * 0.2} ${-w} ${-h * 0.5}Q${-w * 0.8} ${-h * 0.82} 0 ${-h}Q${w * 0.8} ${-h * 0.82} ${w} ${-h * 0.5}Q${w * 0.4} ${-h * 0.2} 0 0Z`, c, T1], [`M0 -3V${-h * 0.9}M0 ${-h * 0.36}L${-w * 0.6} ${-h * 0.52}M0 ${-h * 0.36}L${w * 0.6} ${-h * 0.52}M0 ${-h * 0.56}L${-w * 0.55} ${-h * 0.7}M0 ${-h * 0.56}L${w * 0.55} ${-h * 0.7}`, 0, '#8cc08f', 1]], e); x.restore(); }
    art(x, [['M-15 -2.500H15L13 0H-13Z', '#a8623c', T1], ['M-12.500 -27H12.500L9.500 -2.500H-9.500Z', '#c27a4c', T1], ['M5 -23H9.500L7.500 -4H4Z', '#a8623c'], ['M-11.300 -17Q0 -14.500 11.300 -17', 0, '#e3b184', 2], ['M-14 -31H14Q15.500 -31 15 -29L14 -25H-14L-15 -29Q-15.500 -31 -14 -31Z', '#d08a5a', T1], ['M-11.500 -31Q0 -34.500 11.500 -31Z', '#4a3527', T1]], e); });
  const lamp = (x, px, py, k) => at(x, px, py, k, () => art(x, [['M-9 0Q-9 -4 0 -4Q9 -4 9 0Z', '#8a6a4c', T1], ['M0 -4V-50', 0, T1, 4], ['M0 -4V-50', 0, '#c9a56a', 2], ['M-8 -70H8L14 -48H-14Z', '#e9cf94', T1], ['M-12.700 -52H12.700', 0, '#c9a56a', 2]], 1.4));
  const rug = (x, px, py, w, m) => { box(x, px - w, py - 3 * m, 2 * w, 3.5 * m, 1.5, '#9a5058', T1, m); x.fillStyle = '#d9b95a'; for (let i = -w + 5 * m; i < w - 6 * m; i += 9 * m) x.fillRect(px + i, py - 2 * m, 4 * m, 1.6 * m); };
  const frame = (x, px, py, k) => at(x, px, py, k, () => art(x, [['M-6 -20L0 -26L6 -20', 0, '#c9a56a', 1.2], ['M-24 -20H24V20H-24Z', '#a87442', T1], ['M-19 -15H19V15H-19Z', '#a9c6d6', T1, 1], ['M-19 15V6L-8 -5L0 4L7 -2L19 9V15Z', '#5d8a6b'], ['M6 -8A3.500 3.500 0 1 0 13 -8A3.500 3.500 0 1 0 6 -8Z', '#f3e3a8']], 1.4));
  const balloons = (x, px, py, k) => at(x, px, py, k, () => art(x, [['M-13 5Q-8 16 0 23M12 -2Q8 12 0 23M0 23V21', 0, '#dbe3ee', 1.1], ['M-13 5Q-23 -3 -23 -11A10 11 0 0 1 -3 -11Q-3 -3 -13 5Z', '#d98aa6', T1], ['M12 -2Q2 -10 2 -18A10 11 0 0 1 22 -18Q22 -10 12 -2Z', '#d9b95a', T1], ['M-18 -14Q-17 -17 -14.500 -18M7 -21Q8 -24 10.500 -25', 0, '#fff3da', 1.6]], 1.4));
  /* the table under each device: a top, an apron and four legs seen from the side */
  const table = (x, px, y, fl, s) => { const w = 53 * s, h = 6 * s, e = Math.max(1.3, 1.6 * s), q = Math.min(9 * s, (fl - y) * 0.3); for (const d of [-1, 1]) box(x, px + d * w * 0.82 - 3 * s, y + h * 0.5, 6 * s, fl - y - h * 0.5, 0.5, '#8a5f3a', INK, e * 0.8); box(x, px - w * 0.88, y + h * 0.5, w * 1.76, q + h * 0.5, 0.5, '#96683d', INK, e * 0.8); box(x, px - w, y, 2 * w, h, 1.5, '#b98350', INK, e); };

  /* the supply: a sealed battery with its two terminals at the top (+) and the bottom (−) of the drawing */
  function supply(x, px, py, s) { at(x, px, py, s, () => art(x, [['M-30 -30H30Q34 -30 34 -26V26Q34 30 30 30H-30Q-34 30 -34 26V-26Q-34 -30 -30 -30Z', '#3f7f5f', INK], ['M-34 -14H34V14H-34Z', '#fff3da', INK, 1.4 / s], ['M-7 -37H7V-30H-7Z', '#d9b36c', INK], ['M-7 37H7V30H-7Z', '#aab6c8', INK]], 1.9 / s)); }
  /* a glass fuse, upright. melt: 0 whole, 1 gone; flash: 0 to 1 */
  function fuse(x, px, py, s, melt, flash) {
    at(x, px, py, s, () => {
      const e = 1.9 / s; art(x, [['M-10 -20H10V20H-10Z', melt ? '#4a4f58' : '#d6ecf5', INK]], e);
      if (melt < 0.05) art(x, [['M0 -20V20', 0, INK, 4.600], ['M0 -20V20', 0, '#dfe6ee', 2.600]], e); else { art(x, [[`M0 -20V${-9 - 3 * melt}M0 20V${9 + 3 * melt}`, 0, INK, 5], [`M0 -20V${-9 - 3 * melt}M0 20V${9 + 3 * melt}`, 0, '#c9d1da', 3]], e); dot(x, 0, -9 - 3 * melt, 3, '#c9d1da', INK, e * 0.7); dot(x, 0, 9 + 3 * melt, 3, '#c9d1da', INK, e * 0.7); }
      art(x, [['M-12 -30H12V-18H-12Z', '#d9b36c', INK], ['M-12 18H12V30H-12Z', '#d9b36c', INK], ['M-10 -20H10V20H-10Z', 0, INK]], e);
      if (flash > 0) { x.globalAlpha = flash; const r = 14 + 16 * (1 - flash); x.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, q = i % 2 ? r * 0.5 : r * 1.250; x.lineTo(q * Math.cos(a), q * Math.sin(a)); } x.closePath(); x.fillStyle = '#ffe04a'; x.fill(); x.strokeStyle = '#ff8a2a'; x.lineWidth = 2; x.stroke(); x.globalAlpha = 1; }
    });
  }
  /* a knife switch, upright: hinge at the bottom. u: 0 open, 1 closed. Returns where its handle is */
  const LEVER = u => { const g = mix(38, 0, u) * RAD; return [Math.sin(g) * 34, 15 - Math.cos(g) * 34]; };
  function lever(x, px, py, s, u) { at(x, px, py, s, () => { const e = 1.9 / s, [a, b] = LEVER(u); box(x, -13, -27, 26, 54, 4, '#39465a', INK, e); for (const y of [-15, 15]) box(x, -6, y - 5, 12, 10, 2, '#d9b36c', INK, e * 0.8); art(x, [[`M0 15L${a} ${b}`, 0, INK, 8.500], [`M0 15L${a} ${b}`, 0, '#e8c987', 5]], e); dot(x, a, b, 6.500, '#e4574f', INK, e); }); }
  const handle = (px, py, s, u) => { const [a, b] = LEVER(u); return [px + a * s, py + b * s]; };

  /* ---------- Mr. Li, seen from behind: he looks into the house, like the player. In metres above his shoes; arms and legs keep their length ---------- */
  const SKIN = '#f0bd93', TOP = '#59637a', JEANS = '#3f62a0', SHOE = '#8a4f28', HAIR = '#1b1d26', LINE = '#b97b50', UP = 0.27, FORE = 0.235;
  const BODY = 'M-.16 -.83Q-.176 -1 -.205 -1.12Q-.262 -1.24 -.176 -1.285Q-.1 -1.312 -.07 -1.312Q0 -1.262 .07 -1.312Q.1 -1.312 .176 -1.285Q.262 -1.24 .205 -1.12Q.176 -1 .16 -.83Q0 -.8 -.16 -.83Z';
  const joint = (a, b, p, q, z) => { const dx = b[0] - a[0], dy = b[1] - a[1], r = clamp(Math.hypot(dx, dy), Math.abs(p - q) + 1e-3, p + q - 1e-4), th = Math.atan2(dy, dx) + z * Math.acos(clamp((p * p + r * r - q * q) / (2 * p * r), -1, 1)); return [a[0] + p * Math.cos(th), a[1] + p * Math.sin(th)]; };
  const run = (x, p, w, g) => { x.beginPath(); p.forEach(([a, b], i) => { const r = w[i] / 2 + g; x.moveTo(a + r, b); x.arc(a, b, r, 0, TAU); if (i < p.length - 1) { const [c, d] = p[i + 1], l = Math.hypot(c - a, d - b) || 1, u = -(d - b) / l, v = (c - a) / l, s = w[i + 1] / 2 + g; x.moveTo(a + u * r, b + v * r); x.lineTo(a - u * r, b - v * r); x.lineTo(c - u * s, d - v * s); x.lineTo(c + u * s, d + v * s); x.closePath(); } }); x.fill('nonzero'); };
  const limb = (x, p, w, c, e) => { x.fillStyle = INK; run(x, p, w, e); x.fillStyle = c; run(x, p, w, 0); };
  /* the back of his head: 20 units wide, middle at (0, 0). Ears, the ends of his glasses hooked over them, the nape, and hair over all the rest */
  function crown(x, e) {
    const E = q => art(x, q, e);
    for (const s of [-1, 1]) { x.save(); x.scale(s, 1); E([['M8 -1.8Q11.9 -3 11.9 .9Q11.7 4.700 8.200 4.400Z', SKIN, INK], ['M9.800 -.2Q10.600 .8 9.700 2.700', 0, LINE, 0.9]]); x.restore(); }
    E([['M-8.600 -2Q-8.800 5.500 -5.800 8.600Q0 11 5.800 8.600Q8.800 5.500 8.600 -2Z', SKIN, INK]]);
    E([['M-9.700 2.200Q-11.800 -3.400 -10.700 -7.600Q-8.800 -13.200 -3 -13.900Q3.600 -15.200 8 -12Q11.900 -8.800 10.700 -3.200L9.700 2.200Q9.300 5.200 7.500 7.400L6 5.900L4.200 8.700L2.100 6.700L0 9.100L-2.200 6.700L-4.300 8.700L-6 5.900L-7.500 7.400Q-9.300 5.200 -9.700 2.200Z', HAIR, INK],
      ['M.6 -9.200Q-4 -8.600 -6.600 -4.400M1.600 -9Q5.600 -7.800 7.400 -3.600M.8 -7.600Q-2.600 -4.600 -3.200 .4M1.800 -7.400Q3.800 -4 3.800 .8M-7.200 -.6Q-7.400 2 -6.400 4M7.600 -.2Q7.600 2.200 6.600 4.200M.4 -3.600Q.2 .2 .4 3.600', 0, '#4c5669', 1]]);
    for (const s of [-1, 1]) { x.save(); x.scale(s, 1); E([['M9.200 -1.700L11.300 -1.500Q12.300 -1.300 12 .3', 0, INK, 1.500]]); x.restore(); }
  }
  /* o: { dip: how far his hips drop, lean in degrees, nod: how far his head hangs, tilt of his head in degrees, wide: 0 to 1, feet apart, up: how high he is off the floor, hat,
     L and R: where each hand goes [x, y] from the point between his shoes, y up, bL and bR: which way each elbow bends }. Left is left in the picture. A hand out of reach stays at the end of a straight arm */
  function man(x, px, py, k, o = {}) {
    const e = clamp(k * 0.02, 1.2, 2.4), d = o.dip || 0, lean = (o.lean || 0) * RAD, S = q => [q[0] * k, -q[1] * k], turn = ([a, b]) => { const h = 0.86 - d; return [a * Math.cos(lean) + (b - h) * Math.sin(lean), h + (b - h) * Math.cos(lean) - a * Math.sin(lean)]; };
    x.save(); x.translate(px, py - (o.up || 0) * k); x.lineJoin = x.lineCap = 'round';
    /* a white sock shows between the shoe and the trouser leg, which ends in a straight hem d before the ankle */ 
    const cuffed = (x, kn, an, d, w, edge, e, draw) => { const l = Math.hypot(an[0] - kn[0], an[1] - kn[1]) || 1, u = (an[0] - kn[0]) / l, v = (an[1] - kn[1]) / l, P = (s, t) => [an[0] - u * s - v * t, an[1] - v * s + u * t], b = w * 0.8 + e; x.save(); x.beginPath(); x.rect(-1e4, -1e4, 2e4, 2e4); [P(d, -b), P(d, b), P(-3 * w, b), P(-3 * w, -b)].forEach((q, i) => x[i ? 'lineTo' : 'moveTo'](...q)); x.closePath(); x.clip('evenodd'); draw(); x.restore(); x.strokeStyle = edge; x.lineWidth = e; x.lineCap = 'butt'; x.beginPath(); x.moveTo(...P(d - e / 2, -w / 2 - e)); x.lineTo(...P(d - e / 2, w / 2 + e)); x.stroke(); x.lineCap = 'round'; };
    /* heels towards us: the back of each shoe, its tab and the sole */
    for (const s of [-1, 1]) {
      const f = [s * (0.1 + 0.075 * (o.wide || 0)), 0.09], hip = [s * 0.082, 0.79 - d], kn = joint(hip, f, 0.344, 0.338, s); const an = [f[0], f[1] + 0.035]; limb(x, [[f[0], f[1] + 0.14], an].map(S), [0.09 * k, 0.09 * k], '#fbfcfe', e); cuffed(x, S(kn), S(an), 0.1 * k, 0.126 * k, INK, e, () => limb(x, [hip, kn, an].map(S), [0.17 * k, 0.142 * k, 0.12 * k], JEANS, e));
      x.save(); x.translate(...S(f)); x.scale(k, k); art(x, [['M-.054 -.045Q-.07 .02 -.066 .062L.066 .062Q.07 .02 .054 -.045Q0 -.062 -.054 -.045Z', SHOE, INK], ['M-.016 -.046L-.014 .058M.016 -.046L.014 .058', 0, '#5f3418', 0.011], ['M-.07 .056L.07 .056L.068 .088L-.068 .088Z', '#2a1a12', INK]], e / k); x.restore();
    }
    x.save(); x.translate(0, -(0.86 - d) * k); x.rotate(lean); x.translate(0, 0.86 * k); const M = q => { x.save(); x.scale(k, k); art(x, q, e / k); x.restore(); };
    /* the seat of his jeans with its pockets, the back of the sweater with its hem and collar */
    M([['M-.168 -.87L-.172 -.76Q-.1 -.69 0 -.7Q.1 -.69 .172 -.76L.168 -.87Z', JEANS], ['M0 -.83V-.705', 0, '#2d4a7c', 0.012], ['M-.135 -.8H-.045V-.745L-.09 -.722L-.135 -.745ZM.045 -.8H.135V-.745L.09 -.722L.045 -.745Z', 0, '#2d4a7c', 0.012], ['M-.066 -1.27L-.06 -1.4L.06 -1.4L.066 -1.27Z', '#e0ab80', INK],
      [BODY.replace('Q0 -1.262 .07 -1.312', 'Q0 -1.33 .07 -1.312'), TOP, INK], ['M-.17 -.876Q0 -.846 .17 -.876', 0, '#3b4252', 0.014], ['M-.082 -1.285Q0 -1.262 .082 -1.285', 0, '#3b4252', 0.018], ['M-.105 -1.13Q-.075 -1.07 -.085 -1M.105 -1.13Q.075 -1.07 .085 -1', 0, '#4a546a', 0.012]]); x.restore();
    for (const s of [-1, 1]) {
      const own = s < 0 ? o.L : o.R, sh = turn([s * 0.194, 1.204 - d]), to = own || turn([s * 0.25, 0.752 - d]), el = joint(sh, to, UP, FORE, (s < 0 ? o.bL : o.bR) || s), l = Math.hypot(to[0] - el[0], to[1] - el[1]) || 1, f = [(to[0] - el[0]) / l, (to[1] - el[1]) / l], w = [el[0] + f[0] * FORE, el[1] + f[1] * FORE], n = [f[1] * -s, -f[0] * -s], J = (a, c) => S([w[0] + f[0] * a + n[0] * c, w[1] + f[1] * a + n[1] * c]);
      /* a slim hand seen from its back: four fingers held together, and the thumb where it isn't hidden behind them */
      const hand = g => { run(x, [J(0, 0), J(0.034, 0), J(0.066, 0), J(0.094, 0)], [0.062 * k, 0.076 * k, 0.07 * k, 0.05 * k], g); if (own) run(x, [J(0.018, 0.022), J(0.046, 0.048), J(0.066, 0.052)], [0.034 * k, 0.028 * k, 0.024 * k], g); }; x.fillStyle = INK; hand(e * 0.8); x.fillStyle = SKIN; hand(0);
      if (k > 74) { x.strokeStyle = LINE; x.lineWidth = Math.max(0.8, 0.008 * k); x.beginPath(); for (const c of [-0.016, 0, 0.016]) { x.moveTo(...J(0.068, c)); x.lineTo(...J(0.108, c * 0.9)); } x.stroke(); }
      limb(x, [sh, el, w].map(S), [0.122 * k, 0.106 * k, 0.086 * k], TOP, e);
      /* the sleeve runs into the sweater without a line */
      x.save(); x.translate(0, -(0.86 - d) * k); x.rotate(lean); x.translate(0, 0.86 * k); x.scale(k, k); x.clip(P(BODY)); x.scale(1 / k, 1 / k); x.fillStyle = TOP; x.beginPath(); x.arc(s * 0.194 * k, -1.204 * k, 0.061 * k + e * 1.3, 0, TAU); x.fill(); x.restore();
    }
    const h = turn([0, 1.495 - d - 0.045 * (o.nod || 0)]); x.translate(...S(h)); x.rotate(lean * 0.6 + (o.tilt || 0) * RAD); const r = 0.175 * k / 10; x.scale(r, r); crown(x, clamp(k * 0.02, 1.2, 3) / r); if (o.hat) art(x, [['M-6 -11L1 -22L7 -12.500Q0 -9.500 -6 -11Z', '#ff8fb8', INK], ['M-3.300 -15.500L4.200 -16.800', 0, '#fff3da', 1.800], ['M-1 -22A2 2 0 1 0 3 -22A2 2 0 1 0 -1 -22Z', '#ffe04a', INK]], clamp(k * 0.02, 1.2, 3) / r);
    x.restore();
  }
  /* the neighbour's cat, asleep on the roof until something happens. s: size, awake 0 or 1 */
  function cat(x, px, py, s, awake, hat, t) {
    at(x, px, py, s, () => { const e = 1.7 / s; art(x, [[`M16 -4Q34 -4 ${32 + 2 * Math.sin(t * 1.500)} -20`, 0, INK, 6 + e], [`M16 -4Q34 -4 ${32 + 2 * Math.sin(t * 1.500)} -20`, 0, '#e08e3c', 5], ['M-18 0Q-20 -20 0 -20Q20 -20 20 0Z', '#e08e3c', INK], ['M2 -19L4 -10M10 -17L11 -9', 0, '#b96b25', 2.600]], e); x.translate(-14, awake ? -20 : -9); art(x, [['M-10 -4L-9 -16L-3 -9.500Q0 -10.500 3 -9.500L9 -16L10 -4Q11 8 0 8Q-11 8 -10 -4Z', '#e08e3c', INK]], e); if (awake) { dot(x, -4, -2, 1.800, INK, null); dot(x, 4, -2, 1.800, INK, null); } else art(x, [['M-6 -1.500Q-4 .5 -2 -1.500M2 -1.500Q4 .5 6 -1.500', 0, INK, 1.500]], e); art(x, [['M-1.500 2.500L1.500 2.500L0 4Z', '#7a3f1a']], e); if (hat) art(x, [['M-5 -11L0 -26L5 -11Z', '#7fe3ff', INK]], e); });
  }
  return { INK, REACH, art, at, box, dot, tone, device, effect, house, table, supply, fuse, lever, handle, man, cat };
})();
