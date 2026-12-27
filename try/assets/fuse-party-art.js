/* Drawings for the fuse party game: Mr. Li's house in the evening, the devices and Mr. Li. Load after kit.js and game.js.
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
    if (k === 'music' && good) for (let i = 0; i < 3; i++) { const v = (t * 0.450 + i / 3) % 1, a = px + (i - 1) * 24 * s + Math.sin(t * 3 + i * 2) * 5 * s, b = py - 52 * s - v * Math.max(8, top - 60 * s); x.globalAlpha = Math.min(1, (1 - v) * 3, v * 6); at(x, a, b, s * 1.1, () => art(x, [['M-1 0A4.500 3.600 0 1 0 -1 .1M3.500 0V-15L11 -18V-9', 0, INK, 6], ['M3.500 0V-15L11 -18V-9', 0, '#ffe04a', 2.600], ['M-5.500 0A4.500 3.600 0 1 0 3.500 0A4.500 3.600 0 1 0 -5.500 0Z', '#ffe04a']], 2)); }
    if (k === 'kettle' && u > 0.95) for (let i = 0; i < 4; i++) { const v = (t * 0.500 + i / 4) % 1; x.globalAlpha = 0.75 * Math.min(1, (1 - v) * 2, v * 6); dot(x, px - 48 * s - 9 * s * v + 5 * s * Math.sin(i * 2 + t * 2), py - 24 * s - v * Math.max(8, top - 34 * s), (3 + 7 * v) * s, '#e6eef6', null); }
    if (k === 'fog' && u > 0.05) { const n = u > 0.95 ? 9 : 2; for (let i = 0; i < n; i++) { const v = (t * 0.300 + i / n) % 1, a = px - 52 * s - v * Math.max(4, w - 62 * s) - 2, r = (3 + (n > 2 ? 13 : 4) * v) * s; if (a - r < px - w + 3) continue; x.globalAlpha = 0.7 * Math.min(1, (1 - v) * 2); dot(x, a, py + 12 * s - (n > 2 ? 26 : 8) * v * s * Math.sin(i * 1.700 + 1), r, '#dfe7f2', null); } }
    if (u > 1.05) for (let i = 0; i < 3; i++) { const v = (t * 0.700 + i / 3) % 1; x.globalAlpha = 0.8 * (1 - v); dot(x, px + (i - 1) * 16 * s + Math.sin(t * 2 + i) * 4 * s, py - 44 * s - v * Math.max(8, top - 56 * s), (4 + 8 * v) * s, '#39414f', null); }
    x.restore();
  }

  /* ---------- the house. g: the layout from the page { W, H, strip, roof, up, slab, floor, x0, wall, slots: [middle of each room], cw, nar } ---------- */
  const PAPER = [['#3d6670', '#456f79'], ['#5a5077', '#635981'], ['#6f5648', '#795f50'], ['#44618a', '#4d6a93'], ['#56684a', '#5f7152']];
  function house(x, g) {
    const { W, H, strip, roof, up, slab, floor, wall, slots, cw, nar } = g, a = nar ? 6 : 14, b = W - a, e = nar ? 1.6 : 2;
    /* the evening sky in bands, the lawn and the soil */
    const S = ['#22345c', '#2b416c', '#36507b', '#43608a']; S.forEach((c, i) => { x.fillStyle = c; x.fillRect(0, strip + (floor - strip) * i / 4, W, (floor - strip) / 4 + 1); });
    x.fillStyle = '#33272180'; x.fillStyle = '#33291f'; x.fillRect(0, floor, W, H - floor); x.fillStyle = '#2a211a'; x.beginPath(); x.moveTo(0, H); x.lineTo(0, floor + (H - floor) * 0.62); for (let i = 0; i <= 12; i++) x.lineTo(W * i / 12, floor + (H - floor) * (0.62 + 0.05 * Math.sin(i * 1.700))); x.lineTo(W, H); x.fill();
    /* the roof */
    const o = nar ? 5 : 12; art(x, [[`M${a - o} ${roof[1]}L${a + (nar ? 26 : 62)} ${roof[0]}H${b - (nar ? 26 : 62)}L${b + o} ${roof[1]}Z`, '#7e4440', INK, e]], e); x.save(); x.clip(P(`M${a - o} ${roof[1]}L${a + (nar ? 26 : 62)} ${roof[0]}H${b - (nar ? 26 : 62)}L${b + o} ${roof[1]}Z`)); x.strokeStyle = '#6d3936'; x.lineWidth = 1.4; const rh = nar ? 8 : 13, rwid = nar ? 18 : 30; for (let j = 0, y = roof[0]; y < roof[1]; y += rh, j++) { x.beginPath(); x.moveTo(0, y + rh); x.lineTo(W, y + rh); for (let i = (j % 2) * rwid / 2; i < W; i += rwid) { x.moveTo(i, y); x.lineTo(i, y + rh); } x.stroke(); } x.restore(); art(x, [[`M${a - o} ${roof[1]}L${a + (nar ? 26 : 62)} ${roof[0]}H${b - (nar ? 26 : 62)}L${b + o} ${roof[1]}Z`, 0, INK, e]], e);
    /* upstairs: one long attic with the main line */
    x.fillStyle = '#5c4b3d'; x.fillRect(a, roof[1], b - a, up - roof[1]); x.fillStyle = '#655346'; const pl = nar ? 24 : 42; for (let i = a, j = 0; i < b; i += pl, j++) if (j % 2) x.fillRect(i, roof[1], Math.min(pl, b - i), up - roof[1]); x.fillStyle = '#4c3e33'; x.fillRect(a, up - (nar ? 4 : 6), b - a, nar ? 4 : 6);
    /* the closet with the supply */
    x.fillStyle = '#4a566b'; x.fillRect(a, slab, wall - a, floor - slab); x.strokeStyle = '#424d61'; x.lineWidth = 1.4; x.beginPath(); const bh = nar ? 13 : 20, bw = nar ? 26 : 42; for (let y = slab, j = 0; y < floor; y += bh, j++) { x.moveTo(a, y); x.lineTo(wall, y); for (let i = a + (j % 2 ? bw / 2 : bw); i < wall; i += bw) { x.moveTo(i, y); x.lineTo(i, Math.min(floor, y + bh)); } } x.stroke();
    /* the rooms */
    const L = i => i ? (slots[i - 1] + slots[i]) / 2 : wall, R = i => i < slots.length - 1 ? (slots[i] + slots[i + 1]) / 2 : b;
    slots.forEach((c, i) => {
      const l = L(i), r = R(i), [p, q] = PAPER[i % 5], w = nar ? 9 : 16; x.fillStyle = p; x.fillRect(l, slab, r - l, floor - slab); x.fillStyle = q; for (let k = l + w; k < r; k += 2 * w) x.fillRect(k, slab, Math.min(w, r - k), floor - slab);
      const bb = nar ? 10 : 18; x.fillStyle = '#8a6a4c'; x.fillRect(l, floor - bb, r - l, bb); x.fillStyle = '#c8b698'; x.fillRect(l, floor - bb - (nar ? 3 : 5), r - l, nar ? 3 : 5);
      if (r - l > (nar ? 130 : 190)) furnish(x, i, l, r, slab, floor - bb, nar);
    });
    /* floors and walls, then their outline */
    const t = nar ? 5 : 8, wallC = '#cdbb9b'; for (const [p, q, w, h] of [[a, up, b - a, slab - up], [a, floor, b - a, nar ? 6 : 10], [a, roof[1], t, floor - roof[1]], [b - t, roof[1], t, floor - roof[1]], [wall - t / 2, slab, t, floor - slab], ...slots.slice(1).map((_, i) => [R(i) - t / 2, slab, t, floor - slab])]) { x.fillStyle = wallC; x.fillRect(p, q, w, h); x.strokeStyle = INK; x.lineWidth = e * 0.75; x.strokeRect(p, q, w, h); }
  }
  /* a wide room gets a window and something to sit on, clear of the middle where the wire comes down */
  function furnish(x, i, l, r, top, fl, nar) {
    const k = nar ? 0.52 : 1, w = 44 * k, a = l + (r - l) * 0.16, b = top + 26 * k; box(x, a - w / 2, b, w, 48 * k, 2, '#22345c', INK, 1.6); dot(x, a + 8 * k, b + 14 * k, 6 * k, '#f3e3a8', null); x.strokeStyle = '#cdbb9b'; x.lineWidth = 3 * k; x.strokeRect(a - w / 2 + 1.5, b + 1.5, w - 3, 48 * k - 3); x.beginPath(); x.moveTo(a, b); x.lineTo(a, b + 48 * k); x.stroke();
    const c = r - (r - l) * 0.23; at(x, c, fl, k, () => i % 2 ? art(x, [['M-34 0V-34Q-34 -44 -24 -44H24Q34 -44 34 -34V0Z', '#8f5a4e', INK], ['M-24 -22H24V-4H-24Z', '#a56a5c', INK, 1.4], ['M-42 0V-22Q-42 -30 -34 -30Q-26 -30 -26 -22V0ZM42 0V-22Q42 -30 34 -30Q26 -30 26 -22V0Z', '#8f5a4e', INK]], 1.8) : art(x, [['M-14 -30H14L10 0H-10Z', '#b98350', INK], ['M0 -30Q-4 -56 -24 -62Q-24 -40 0 -30M0 -30Q-2 -62 8 -76Q18 -56 0 -30M0 -30Q8 -50 28 -54Q24 -34 0 -30', '#4f8a5b', INK]], 1.8));
  }
  /* the table under a device on its own branch */
  const table = (x, px, y, fl, s) => { const w = 54 * s, h = 6 * s; for (const q of [-1, 1]) box(x, px + q * w * 0.78 - 2.5 * s, y, 5 * s, fl - y, 0.5, '#8a5f3a', INK, 1.3); box(x, px - w, y, 2 * w, h, 1.5, '#a87442', INK, 1.6); };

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

  /* ---------- Mr. Li, seen from the front. In metres above his shoes; arms and legs keep their length ---------- */
  const SKIN = '#f0bd93', TOP = '#59637a', JEANS = '#3f62a0', SHOE = '#8a4f28', HAIR = '#1b1d26', LINE = '#b97b50', UP = 0.27, FORE = 0.235;
  const BODY = 'M-.16 -.83Q-.176 -1 -.205 -1.12Q-.262 -1.24 -.176 -1.285Q-.1 -1.312 -.07 -1.312Q0 -1.262 .07 -1.312Q.1 -1.312 .176 -1.285Q.262 -1.24 .205 -1.12Q.176 -1 .16 -.83Q0 -.8 -.16 -.83Z';
  const joint = (a, b, p, q, z) => { const dx = b[0] - a[0], dy = b[1] - a[1], r = clamp(Math.hypot(dx, dy), Math.abs(p - q) + 1e-3, p + q - 1e-4), th = Math.atan2(dy, dx) + z * Math.acos(clamp((p * p + r * r - q * q) / (2 * p * r), -1, 1)); return [a[0] + p * Math.cos(th), a[1] + p * Math.sin(th)]; };
  const run = (x, p, w, g) => { x.beginPath(); p.forEach(([a, b], i) => { const r = w[i] / 2 + g; x.moveTo(a + r, b); x.arc(a, b, r, 0, TAU); if (i < p.length - 1) { const [c, d] = p[i + 1], l = Math.hypot(c - a, d - b) || 1, u = -(d - b) / l, v = (c - a) / l, s = w[i + 1] / 2 + g; x.moveTo(a + u * r, b + v * r); x.lineTo(a - u * r, b - v * r); x.lineTo(c - u * s, d - v * s); x.lineTo(c + u * s, d + v * s); x.closePath(); } }); x.fill('nonzero'); };
  const limb = (x, p, w, c, e) => { x.fillStyle = INK; run(x, p, w, e); x.fillStyle = c; run(x, p, w, 0); };
  function face(x, mood, e, z) {
    const E = q => art(x, q, e);
    for (const s of [-1, 1]) { x.save(); x.scale(s, 1); E([['M8.2 -1.4Q11.8 -2.6 11.8 1Q11.6 4.6 8.4 4.2Z', SKIN, INK]]); x.restore(); }
    const j = mood === 'wow' ? 1.6 : 0; E([[`M-9 -3Q-9.4 5 -6.2 ${8 + j}Q-3.4 ${10.8 + j} 0 ${10.8 + j}Q3.4 ${10.8 + j} 6.2 ${8 + j}Q9.4 5 9 -3Q8.4 -10 0 -10Q-8.4 -10 -9 -3Z`, SKIN, INK]]);
    for (const s of [-1, 1]) { x.save(); x.translate(s * 4.4, 0.5); if (mood === 'wow') E([['M-2.7 0A2.7 2.9 0 1 0 2.7 0A2.7 2.9 0 1 0 -2.7 0Z', '#fff', INK, 0.9 * z], ['M-1.05 .4A1.05 1.15 0 1 0 1.05 .4A1.05 1.15 0 1 0 -1.05 .4Z', INK]]); else if (mood === 'glee') E([['M-2 .9Q0 -2 2 .9', 0, INK, 1.5 * z]]); else if (mood === 'sad') E([['M-1.15 .6A1.15 1.3 0 1 0 1.15 .6A1.15 1.3 0 1 0 -1.15 .6Z', INK], ['M-2 -1Q0 -1.7 2 -1', 0, INK, 0.9 * z]]); else E([['M-1.25 .3A1.25 1.3 0 1 0 1.25 .3A1.25 1.3 0 1 0 -1.25 .3Z', INK]]); x.restore(); }
    E([['M-8.2 -2.7L-1 -2.7L-1 3.4L-8.2 3.4ZM1 -2.7L8.2 -2.7L8.2 3.4L1 3.4Z', 'rgba(255,255,255,.22)', INK, 1.5 * z], ['M-1 -.6Q0 -1.4 1 -.6M-8.2 -1L-9.6 -.4M8.2 -1L9.6 -.4', 0, INK, 1.4 * z], ['M-.9 4.7Q0 5.6 1 4.6', 0, LINE, 1.2]]);
    if (mood === 'wow') E([['M-3.6 7Q-3.4 5.6 0 5.6Q3.4 5.6 3.6 7Q3.8 11 0 11.2Q-3.8 11 -3.6 7Z', '#5b1d22', INK, 1], ['M-2.9 6.6Q0 5.9 2.9 6.6L2.6 7.4L-2.6 7.4Z', '#fff']]); else if (mood === 'glee') E([['M-4 5.900Q0 6.900 4 5.900Q3.600 9.800 0 9.900Q-3.600 9.800 -4 5.900Z', '#5b1d22', INK, 1.1], ['M-3.500 6.400Q0 7.200 3.500 6.400L3.100 7.500Q0 8.100 -3.100 7.500Z', '#fff']]); else if (mood === 'sad') E([['M-2.6 8.400Q0 6.200 2.600 8.400', 0, INK, 1.3 * z]]); else E([['M-2.600 7.100Q0 8.900 2.600 7.100', 0, INK, 1.3 * z]]);
    E([['M-9.4 1.6Q-11.6 -3.4 -10.6 -7.6Q-8.8 -13.4 -2.4 -13.8Q3.6 -15.6 8 -12Q11.8 -8.8 10.6 -3.4L9.4 1.6Q9 -1.6 7.9 -4.4L5.6 -3.2L3.3 -5.8L.8 -3.4L-1.8 -5.8L-4.3 -3.2L-6.7 -5Q-8.7 -2.6 -9.4 1.6Z', HAIR, INK], ['M-7.6 -7Q-5.6 -11 -1 -11.6M-2 -8.4Q1 -11.6 5.4 -11.4M4.4 -8Q6.6 -9.6 8.6 -8.6', 0, '#5d6980', 1.1]]);
  }
  /* o: { mood, dip: how far his hips drop, lean in degrees, hat, L and R: where each hand goes [x, y] from the point between his shoes, y up,
     bL and bR: which way each elbow bends }. A hand out of reach stays at the end of a straight arm */
  function man(x, px, py, k, o = {}) {
    const e = clamp(k * 0.02, 1.2, 2.4), d = o.dip || 0, lean = (o.lean || 0) * RAD, S = q => [q[0] * k, -q[1] * k], turn = ([a, b]) => { const h = 0.86 - d; return [a * Math.cos(lean) + (b - h) * Math.sin(lean), h + (b - h) * Math.cos(lean) - a * Math.sin(lean)]; };
    x.save(); x.translate(px, py); x.lineJoin = x.lineCap = 'round';
    for (const s of [-1, 1]) { const f = [s * 0.11, 0.09], hip = [s * 0.082, 0.79 - d], kn = joint(hip, f, 0.36, 0.355, s); x.save(); x.translate(...S(f)); x.rotate(-s * 0.14); x.scale(k, k); art(x, [['M-.062 -.05Q-.09 .02 -.088 .06L.088 .06Q.09 .02 .062 -.05Z', SHOE, INK], ['M-.092 .058L.092 .058L.09 .088L-.09 .088Z', '#2a1a12', INK]], e / k); x.restore(); limb(x, [hip, kn, [f[0], f[1] + 0.04]].map(S), [0.17 * k, 0.142 * k, 0.12 * k], JEANS, e); }
    x.save(); x.translate(0, -(0.86 - d) * k); x.rotate(lean); x.translate(0, 0.86 * k); const M = q => { x.save(); x.scale(k, k); art(x, q, e / k); x.restore(); };
    M([['M-.168 -.87L-.17 -.76Q-.1 -.7 0 -.7Q.1 -.7 .17 -.76L.168 -.87Z', JEANS], ['M-.066 -1.27L-.062 -1.36L.062 -1.36L.066 -1.27Z', '#d3a681', INK], [BODY, TOP, INK], ['M-.17 -.876Q0 -.846 .17 -.876', 0, '#3b4252', 0.014], ['M-.082 -1.31Q0 -1.236 .082 -1.31', 0, '#3b4252', 0.02]]); x.restore();
    for (const s of [-1, 1]) {
      const sh = turn([s * 0.194, 1.204 - d]), to = (s < 0 ? o.L : o.R) || [s * 0.25, 0.73 - d], el = joint(sh, to, UP, FORE, (s < 0 ? o.bL : o.bR) || -s), l = Math.hypot(to[0] - el[0], to[1] - el[1]) || 1, f = [(to[0] - el[0]) / l, (to[1] - el[1]) / l], w = [el[0] + f[0] * FORE, el[1] + f[1] * FORE], n = [f[1] * -s, -f[0] * -s], J = (a, c) => S([w[0] + f[0] * a + n[0] * c, w[1] + f[1] * a + n[1] * c]);
      const hand = g => { run(x, [J(0.01, 0), J(0.05, 0), J(0.082, 0)], [0.08 * k, 0.112 * k, 0.09 * k], g); run(x, [J(0.022, 0.03), J(0.052, 0.066)], [0.046 * k, 0.04 * k], g); }; x.fillStyle = INK; hand(e); x.fillStyle = SKIN; hand(0);
      limb(x, [sh, el, w].map(S), [0.122 * k, 0.106 * k, 0.09 * k], TOP, e);
      /* the sleeve runs into the shirt without a line */
      x.save(); x.translate(0, -(0.86 - d) * k); x.rotate(lean); x.translate(0, 0.86 * k); x.scale(k, k); x.clip(P(BODY)); x.scale(1 / k, 1 / k); x.fillStyle = TOP; x.beginPath(); x.arc(s * 0.194 * k, -1.204 * k, 0.061 * k + e * 1.3, 0, TAU); x.fill(); x.restore();
    }
    const h = turn([0, 1.495 - d]); x.translate(...S(h)); x.rotate(lean * 0.6); const r = 0.175 * k / 10; x.scale(r, r); face(x, o.mood, clamp(k * 0.02, 1.2, 3) / r, Math.max(1, 0.55 / r)); if (o.hat) art(x, [['M-6 -11L1 -28L7 -12.500Q0 -9.500 -6 -11Z', '#ff8fb8', INK], ['M-3.500 -17L4.500 -18.500M-1.200 -22.500L3.200 -23.300', 0, '#fff3da', 1.800], ['M-1.400 -28A2.400 2.400 0 1 0 3.400 -28A2.400 2.400 0 1 0 -1.400 -28Z', '#ffe04a', INK]], clamp(k * 0.02, 1.2, 3) / r);
    x.restore();
  }
  /* the neighbour's cat, asleep on the roof until something happens. s: size, awake 0 or 1 */
  function cat(x, px, py, s, awake, hat, t) {
    at(x, px, py, s, () => { const e = 1.7 / s; art(x, [[`M16 -4Q34 -4 ${32 + 2 * Math.sin(t * 1.500)} -20`, 0, INK, 6 + e], [`M16 -4Q34 -4 ${32 + 2 * Math.sin(t * 1.500)} -20`, 0, '#e08e3c', 5], ['M-18 0Q-20 -20 0 -20Q20 -20 20 0Z', '#e08e3c', INK], ['M2 -19L4 -10M10 -17L11 -9', 0, '#b96b25', 2.600]], e); x.translate(-14, awake ? -20 : -9); art(x, [['M-10 -4L-9 -16L-3 -9.500Q0 -10.500 3 -9.500L9 -16L10 -4Q11 8 0 8Q-11 8 -10 -4Z', '#e08e3c', INK]], e); if (awake) { dot(x, -4, -2, 1.800, INK, null); dot(x, 4, -2, 1.800, INK, null); } else art(x, [['M-6 -1.500Q-4 .5 -2 -1.500M2 -1.500Q4 .5 6 -1.500', 0, INK, 1.500]], e); art(x, [['M-1.500 2.500L1.500 2.500L0 4Z', '#7a3f1a']], e); if (hat) art(x, [['M-5 -11L0 -26L5 -11Z', '#7fe3ff', INK]], e); });
  }
  return { INK, REACH, art, at, box, dot, tone, device, effect, house, table, supply, fuse, lever, handle, man, cat };
})();
