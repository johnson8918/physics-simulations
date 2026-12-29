/* Quiz for How the medium moves (SPH3U 8.2, 8.3a). A wave going right has its crest, or its compression, at p = 0, where p = position in
   wavelengths − time in periods. A bit is moved up by cos 360°p (transverse) or along by −sin 360°p (longitudinal), as in the simulation. */
{
const { C, TAU, clamp, back, txt, rr, line, arrow, disc, sym, mix, width } = Kit, { fat, span, tag, boxes, ease } = Quiz.art, YE = C.YE, INK = '#0a101d', BIT = '#8db4e6', WAVE = C.OR;
/* the wave's place in the picture: middle line y0, wavelength lam and amplitude A in drawing units, dir 1 right or −1 left; ph in cycles, x0 where the crest is at ph = 0 */
const up = (w, X, ph) => Math.cos(TAU * ((X - w.x0) * w.dir / w.lam - ph)), along = (w, X, ph) => -w.dir * Math.sin(TAU * ((X - w.x0) * w.dir / w.lam - ph));
const at = (w, X, ph, row = 0) => w.long ? [X + w.A * along(w, X, ph), w.y0 + row * (w.gap || 0)] : [X, w.y0 + row * (w.gap || 0) - w.A * up(w, X, ph)];
/* the rest of the medium around the row that the question is about: the page's strip of dots, kept faint so that the row stands out */
function body(g, w, ph, step) {
  const { x, W, nar } = g, n = w.band ?? 2, gap = nar ? 14 : 18, row = r => { const p = []; for (let X = -4; X <= W + 4; X += 4) { const q = at(w, X, ph); p.push([q[0], q[1] + r]); } return p; }, e = n * gap + 9, a = row(-e), b = row(e); if (!n) return;
  x.beginPath(); [...a, ...b.slice().reverse()].forEach((p, i) => i ? x.lineTo(...p) : x.moveTo(...p)); x.closePath(); x.fillStyle = 'rgba(110,150,225,.13)'; x.fill(); for (const p of [a, b]) line(x, p, 'rgba(127,151,189,.6)', 1.4);
  x.fillStyle = 'rgba(141,180,230,.36)'; x.beginPath(); const s0 = w.at0 ?? W / 2, m = Math.ceil(W / step); for (let i = -m; i <= m; i++) { const [px, py] = at(w, s0 + i * step, ph); for (let r = -n; r <= n; r++) if (r) { x.moveTo(px + 2.4, py + r * gap); x.arc(px, py + r * gap, nar ? 1.8 : 2.4, 0, TAU); } } x.fill();
}
/* the medium: a strip of bits, or one row of it */
function medium(g, w, ph, skip = []) {
  const { x, W, nar } = g, n = w.rows || 1, step = w.step || (nar ? 13 : 17), h = (n - 1) / 2; x.save(); x.beginPath(); x.rect(0, 0, W, g.H); x.clip();
  if (!w.long) { const e = r => { const p = []; for (let X = -4; X <= W + 4; X += 3) p.push(at(w, X, ph, r)); return p; }; if (n > 1) { const a = e(-h), b = e(h).reverse(); x.beginPath(); a.forEach((p, i) => i ? x.lineTo(p[0], p[1] - 8) : x.moveTo(p[0], p[1] - 8)); b.forEach(p => x.lineTo(p[0], p[1] + 8)); x.closePath(); x.fillStyle = 'rgba(110,150,225,.13)'; x.fill(); line(x, a.map(p => [p[0], p[1] - 8]), '#7f97bd', 1.6); line(x, b.map(p => [p[0], p[1] + 8]), '#7f97bd', 1.6); } else { body(g, w, ph, step); line(x, e(0), 'rgba(141,180,230,.55)', nar ? 3 : 3.6); } }
  else { x.fillStyle = 'rgba(110,150,225,.13)'; x.fillRect(0, w.y0 - h * w.gap - 11, W, 2 * h * w.gap + 22); for (const s of [-1, 1]) line(x, [[0, w.y0 + s * (h * w.gap + 11)], [W, w.y0 + s * (h * w.gap + 11)]], '#7f97bd', 1.6); }
  x.fillStyle = BIT; x.beginPath(); const s0 = w.at0 ?? W / 2; for (let i = -Math.ceil(W / step); i <= Math.ceil(W / step); i++) for (let r = -h; r <= h; r++) { const X = s0 + i * step; if (skip.some(q => Math.abs(q - X) < 0.5) && r === 0) continue; const [a, b] = at(w, X, ph, r); x.moveTo(a + 3, b); x.arc(a, b, nar ? 2.4 : 3, 0, TAU); } x.fill(); x.restore();
}
const bead = (x, p, col = YE, k = 9) => disc(x, p[0], p[1], k, col, INK, 2.2);
/* which way the wave goes: an arrow in the free space at the top */
const goes = (g, dir, name = 'The wave travels') => { const { x, W, nar } = g, s = nar ? 14 : 16, y = nar ? 20 : 26, t = width(x, name, s, 700), L = nar ? 46 : 64, a = W / 2 - (t + 12 + L) / 2; txt(x, name, a, y, { s, w: 700, c: WAVE }); dir > 0 ? arrow(x, a + t + 12, y, a + t + 12 + L, y, WAVE, 3.4) : arrow(x, a + t + 12 + L, y, a + t + 12, y, WAVE, 3.4); };
const rest = (g, w) => line(g.x, [[0, w.y0], [g.W, w.y0]], 'rgba(255,255,255,.3)', 1.4, [6, 6]);
/* the trail a bit has left: positions over the last cycle or less */
const trail = (x, w, X, ph0, ph, col = YE) => { const p = [], n = 48, from = Math.max(ph0, ph - 1); for (let i = 0; i <= n; i++) p.push(at(w, X, from + (ph - from) * i / n)); if (ph > ph0) line(x, p, col, 3.4); };
const SIDE = { 1: 'left', [-1]: 'right' }, WAY = { 1: 'right', [-1]: 'left' };
/* slow motion after an answer: a gentle start, then steady */
const run = (a, rate = 0.42, stop = 0, wait = 1.3) => { if (a < 0) return 0; const u = rate * (a < 0.5 ? a * a : a - 0.25); return stop && u > stop ? Math.max(stop, u - wait * rate) : u; };

Quiz.setup({
  note: 'Questions about waves and the bits of the medium they pass through.',
  ask: [
    { id: 'next', make(r) {
      const dir = r.pick([1, -1]), rise = r.flip(), high = r.flip(), p = (rise ? 1 : 3) / 4 + (high === rise ? -1 : 1) * r.num(0.06, 0.12, 0.02), P = p % 1; /* velocity goes as sin 360°p: up while 0 < p < ½ */
      const right = rise ? 0 : 1, turn = r.num(0.42, 0.58, 0.02);
      return { ask: 'Which way does the yellow dot move next?', see: `A transverse wave on a rope travels to the ${WAY[dir]}. One dot of the rope is yellow, on a slope of the wave.`, spots: ['Up', 'Down', `To the ${WAY[dir]}, along with the wave`], right, end: 1.1, test: { dir, P },
        why: `The ${rise ? 'crest' : 'trough'} on its ${SIDE[dir]} gets there next, so the dot moves ${rise ? 'up' : 'down'}. It never travels along with the wave.`,
        draw(g) {
          const { x, W, H, nar } = g, lam = W * (nar ? 0.78 : 0.52), X = W * turn, A = H * 0.17, w = { y0: H * 0.55, lam, A, dir, x0: X - dir * P * lam, at0: X }, ph1 = run(g.a, 0.3, P % 0.5); back(x, W, H); rest(g, w); goes(g, dir);
          medium(g, w, ph1, [X]); trail(x, w, X, 0, ph1); const q = at(w, X, ph1), o = nar ? 46 : 54;
          if (!g.done) { const L = nar ? 40 : 46; [[0, q[0], q[1] - o, 90], [1, q[0], q[1] + o, 270], [2, q[0] + dir * o, q[1], dir > 0 ? 0 : 180]].forEach(([i, a, b, d]) => { fat(x, a, b, d, L); g.spot(i, a, b, d % 180 ? 34 : L + 10, d % 180 ? L + 10 : 34); }); }
          else { const k = [[0, X, w.y0 - A - (nar ? 34 : 40), 90], [1, X, w.y0 + A + (nar ? 34 : 40), 270], [2, X + dir * (nar ? 58 : 70), w.y0, dir > 0 ? 0 : 180]]; for (const [i, a, b, d] of k) if (i === right || i === g.pick) { fat(x, a, b, d, 36, i === right ? C.GN : '#ff9aa4', 9); g.spot(i, a, b, d % 180 ? 34 : 46, d % 180 ? 46 : 34); } }
          bead(x, q);
        } }; } },

    { id: 'way', make(r) {
      const dir = r.pick([1, -1]), rise = r.flip(), s = r.pick([1, -1]) * r.num(0.05, 0.1, 0.01), P = (rise ? 0.25 : 0.75) + s, turn = r.num(0.42, 0.58, 0.02), right = dir < 0 ? 0 : 1;
      return { ask: `The yellow dot is moving ${rise ? 'up' : 'down'} right now. Which way is the wave travelling?`, see: `One moment of a transverse wave on a rope. A yellow dot on a slope of the wave is moving ${rise ? 'up' : 'down'}.`, spots: ['To the left', 'To the right', 'It could be either way'], right, end: 1.1, test: { dir, P },
        why: `The dot moves ${rise ? 'up toward the crest' : 'down toward the trough'} that arrives next. That ${rise ? 'crest' : 'trough'} is on its ${SIDE[dir]}, so the wave travels to the ${WAY[dir]}.`,
        draw(g) {
          const { x, W, H, nar } = g, lam = W * (nar ? 0.78 : 0.5), X = W * turn, A = H * 0.2, w = { y0: H * 0.57, lam, A, dir, x0: X - dir * P * lam, at0: X }, ph = run(g.a, 0.3, P % 0.5); back(x, W, H); rest(g, w);
          { const y = nar ? 32 : 36, o = nar ? 112 : 150, L = nar ? 64 : 84; [-1, 1, 0].forEach((d, i) => { if (g.done && i !== right && i !== g.pick) return; if (d) { fat(x, W / 2 + d * o, y, d > 0 ? 0 : 180, L, !g.done ? WAVE : i === right ? C.GN : '#ff9aa4', nar ? 11 : 13); g.spot(i, W / 2 + d * o, y, L + 18, 44, { r: 12, in: 4 }); } else { const s = nar ? 15 : 17, wd = width(x, 'Either way', s, 750) + (nar ? 28 : 40); x.fillStyle = '#1a2338'; rr(x, W / 2 - wd / 2, y - 20, wd, 40, 20); x.fill(); txt(x, 'Either way', W / 2, y + 0.5, { a: 'center', s, w: 750 }); g.spot(i, W / 2, y, wd, 40, { r: 20, in: 5 }); } }); }
          medium(g, w, ph, [X]); trail(x, w, X, 0, ph); const q = at(w, X, ph); if (!g.done) { const v = rise ? -1 : 1, b = 4 * (0.5 + 0.5 * Math.sin(g.t * 4)); fat(x, q[0], q[1] + v * (38 + b), rise ? 90 : 270, 42, YE, 9); } bead(x, q);
        } }; } },

    { id: 'path', make(r) {
      const type = r.pick(['T', 'L', 'C']), dir = r.pick([1, -1]), other = r.mix(['T', 'L', 'C'].filter(k => k !== type))[0], kinds = r.mix([type, other, 'W']), right = kinds.indexOf(type);
      const NAME = { T: 'transverse', L: 'longitudinal', C: 'complex' }, PATH = { T: 'a line up and down', L: 'a line left and right', C: 'a loop around one spot', W: 'a wavy line that goes along with the wave' };
      return { ask: 'Which path does the yellow dot follow?', see: { T: 'A rope with a wave on it: every row of dots is bent into crests and troughs.', L: 'A strip of dots: they are bunched together in some places and spread apart in others.', C: 'The surface of deep water with a wave on it, and the bits of water under it.' }[type], spots: kinds.map(k => PATH[k]), right, end: 2.2, test: { type, dir, kinds },
        why: { T: 'This wave is transverse. Each dot vibrates perpendicular to the way the energy flows.', L: 'This wave is longitudinal. Each dot vibrates parallel to the way the energy flows.', C: 'A water wave is complex: up and down and back and forth at once. Each bit of water loops around its own spot.' }[type],
        draw(g) {
          const { x, W, H, nar } = g, top = nar ? 38 : 48, bh = H * (nar ? 0.3 : 0.31), zone = H - bh - top - (nar ? 18 : 24), lam = W * (nar ? 0.52 : 0.36), step = nar ? 13 : 17, X = W / 2, ph = g.done ? run(g.a, 0.5) : 0, P = 0.12; back(x, W, H); goes(g, dir);
          const mid = top + zone / 2, gap = Math.min(zone / 5.2, nar ? 19 : 24), w = { y0: type === 'L' ? mid : mid + gap * 0.25, lam, dir, rows: 3, gap, x0: X - dir * P * lam, at0: X, long: type === 'L', A: type === 'L' ? Math.min(lam * 0.1, 24) : gap * 0.78 };
          let q, tr = [];
          if (type !== 'C') { medium(g, w, ph, [X]); q = at(w, X, ph); trail(x, w, X, 0, ph); }
          else { /* deep water: circles that shrink with depth, forward at the crest */ const A0 = Math.min(zone * 0.17, lam * 0.085), y0 = top + zone * 0.32, kk = TAU / lam, pos = (a, d, h) => { const R = A0 * Math.exp(-kk * d); return [a + R * along(w, a, h), y0 + d - R * up(w, a, h)]; }, s = []; for (let a = -40; a <= W + 40; a += 5) s.push(pos(a, 0, ph)); x.save(); x.beginPath(); x.rect(0, top - 6, W, zone + 10); x.clip(); x.fillStyle = '#123f63'; x.beginPath(); s.forEach((p, i) => i ? x.lineTo(...p) : x.moveTo(...p)); x.lineTo(W + 40, H); x.lineTo(-40, H); x.fill(); line(x, s, '#8fd6f7', 3); x.fillStyle = '#6fb6dd'; const n = Math.ceil(W / step / 2) + 3; for (let i = -n; i <= n; i++) for (let d = step; d < zone; d += step) { const [a, b] = pos(X + i * step, d, ph); x.beginPath(); x.arc(a, b, nar ? 2.2 : 2.7, 0, TAU); x.fill(); } const f = Math.max(0, ph - 1); for (let i = 0; i <= 48; i++) tr.push(pos(X, 0, f + (ph - f) * i / 48)); if (ph) line(x, tr, YE, 3.4); q = pos(X, 0, ph); x.restore(); }
          bead(x, q, YE, nar ? 8 : 9);
          boxes(g, H - bh - (nar ? 10 : 14), bh, 3, (i, b) => { const k = kinds[i], R = Math.min(b.h * 0.27, b.w * 0.24), c = [b.cx, b.cy + 3], u = g.done ? ph : g.t * 0.45, col = 'rgba(255,214,10,.75)'; x.save();
            if (k === 'T') { line(x, [[c[0], c[1] - R], [c[0], c[1] + R]], col, 3); bead(x, [c[0], c[1] - R * Math.cos(TAU * u)], YE, 6.5); }
            if (k === 'L') { line(x, [[c[0] - R, c[1]], [c[0] + R, c[1]]], col, 3); bead(x, [c[0] + R * Math.sin(TAU * u), c[1]], YE, 6.5); }
            if (k === 'C') { x.strokeStyle = col; x.lineWidth = 3; x.beginPath(); x.arc(c[0], c[1], R, 0, TAU); x.stroke(); bead(x, [c[0] + dir * R * Math.sin(TAU * u), c[1] - R * Math.cos(TAU * u)], YE, 6.5); }
            if (k === 'W') { const L = b.w * 0.36, f = v => [c[0] + dir * (-L + 2 * L * v), c[1] - R * 0.7 * Math.sin(TAU * 2 * v)], p = []; for (let j = 0; j <= 60; j++) p.push(f(j / 60)); line(x, p, col, 3); bead(x, f((u * 0.5) % 1), YE, 6.5); } x.restore(); }, { right, max: 270 });
        } }; } },

    { id: 'length', make(r) {
      const long = r.flip(), order = r.mix([0, 1, 2]), dir = r.pick([1, -1]), right = order.indexOf(0), sh = r.num(-0.04, 0.04, 0.01); /* 0: one wavelength, 1: crest to trough, 2: one and a half */
      return { ask: 'Which arrow shows one wavelength?', see: long ? 'A strip of dots, bunched together in some places and spread apart in others, with three measuring arrows, A, B and C.' : 'A rope with crests and troughs, and three measuring arrows, A, B and C.', spots: ['Arrow A', 'Arrow B', 'Arrow C'], right, end: 2.8, test: { long, order },
        why: long ? 'One wavelength goes from one compression to the next compression. The wave moves exactly that far in one period.' : 'One wavelength goes from one crest to the next crest. The wave moves exactly that far in one period.',
        draw(g) {
          const { x, W, H, nar } = g, lam = W * (nar ? 0.4 : 0.36), c0 = W * (nar ? 0.12 : 0.16 + sh), ph = g.done ? Math.min(1, run(g.a, 0.45)) : 0, rows = long ? 5 : 1, w = { y0: H * (long ? 0.3 : 0.31), lam, dir, long, rows, gap: H * 0.055, A: long ? lam * 0.11 : H * 0.13, x0: c0, band: 1 }; back(x, W, H); goes(g, dir); if (!long) rest(g, w); medium(g, w, ph);
          const y1 = H * 0.55, dy = H * (nar ? 0.15 : 0.15), len = [1, 0.5, 1.5], foot = w.y0 + (long ? 2.5 * w.gap + 8 : -w.A);
          order.forEach((k, i) => { const a = c0 + (k === 1 ? lam : 0), b = a + len[k] * lam, y = y1 + i * dy, on = !g.done || i === right || i === g.pick, col = g.done ? i === right ? C.GN : '#ff9aa4' : '#fff'; if (!on) return; for (const q of [a, b]) line(x, [[q, long ? w.y0 + 2 * w.gap + 13 : at(w, q, 0)[1] + 12], [q, y - 9]], g.done ? 'rgba(61,220,132,.4)' : 'rgba(255,255,255,.2)', 1.3, [4, 5]); span(x, a, y, b, y, col, 2.8); tag(x, 'ABC'[i], (a + b) / 2, y, nar ? 11 : 12); g.spot(i, (a + b) / 2, y, b - a + 22, Math.min(dy - 6, 40), { in: 2 }); });
          if (g.done) { /* the crest or compression rides along by one wavelength */ const s = dir > 0 ? c0 : c0 + lam, m = s + dir * lam * ph, y = long ? w.y0 - 2 * w.gap - 24 : w.y0 - w.A - 20; x.fillStyle = WAVE; x.beginPath(); x.moveTo(m - 8, y - 6); x.lineTo(m + 8, y - 6); x.lineTo(m, y + 7); x.closePath(); x.fill(); }
        } }; } },

    { id: 'amp', make(r) {
      const dir = r.pick([1, -1]), order = r.mix([0, 1, 2]), right = order.indexOf(0), turn = r.num(-0.03, 0.03, 0.01), down = r.flip(); /* 0: rest to crest (or trough), 1: crest to trough, 2: half a wavelength along */
      return { ask: 'Which arrow shows the amplitude?', see: 'A rope with crests and troughs around a dashed equilibrium line, and three measuring arrows, A, B and C.', spots: ['Arrow A', 'Arrow B', 'Arrow C'], right, end: 1.5, test: { order },
        why: `Amplitude is the maximum displacement from equilibrium. The dot swings that far up and that far down, so crest to trough is twice the amplitude.`,
        draw(g) {
          const { x, W, H, nar } = g, lam = W * (nar ? 0.5 : 0.44), c0 = W * (0.2 + turn), ph = g.done ? run(g.a, 0.45) : 0, w = { y0: H * 0.5, lam, dir, A: H * 0.23, x0: c0, at0: c0, band: 1 }, S = down ? 1 : -1; back(x, W, H); goes(g, dir); rest(g, w); txt(x, 'dashed line: equilibrium', W / 2, H - (nar ? 16 : 18), { a: 'center', s: nar ? 13 : 14.5, w: 600, c: C.TM });
          const cx = down ? c0 + lam / 2 : c0, X = [cx, c0 + lam, down ? c0 + lam * 0.5 : c0]; medium(g, w, ph, g.done ? [cx] : []);
          if (g.done) { for (const s of [-1, 1]) line(x, [[cx - 40, w.y0 + s * w.A], [cx + 40, w.y0 + s * w.A]], 'rgba(61,220,132,.8)', 1.6, [5, 4]); trail(x, w, cx, 0, ph); bead(x, at(w, cx, ph)); }
          order.forEach((k, i) => { if (g.done && i !== right && i !== g.pick) return; const col = g.done ? i === right ? C.GN : '#ff9aa4' : '#fff', o = g.done && k === 0 ? (nar ? 24 : 30) : 0;
            if (k === 0) { const y1 = w.y0 + S * w.A; span(x, cx + o, w.y0, cx + o, y1, col, 2.8); const m = (w.y0 + y1) / 2; tag(x, 'ABC'[i], cx + o, m, nar ? 11 : 12); g.spot(i, cx + o, m, 40, w.A + 18); }
            if (k === 1) { const X1 = c0 + lam * 1; for (const s of [-1, 1]) line(x, [[X1 - 16, w.y0 + s * w.A], [X1 + 16, w.y0 + s * w.A]], 'rgba(255,255,255,.35)', 1.2, [4, 4]); span(x, X1, w.y0 - w.A, X1, w.y0 + w.A, col, 2.8); tag(x, 'ABC'[i], X1, w.y0 + w.A * 0.45, nar ? 11 : 12); g.spot(i, X1, w.y0, 40, 2 * w.A + 18); }
            if (k === 2) { const y = w.y0 + w.A + (nar ? 26 : 32), a = c0, b = c0 + lam / 2; line(x, [[a, w.y0 - w.A + 12], [a, y - 9]], 'rgba(255,255,255,.18)', 1.2, [4, 5]); span(x, a, y, b, y, col, 2.8); tag(x, 'ABC'[i], (a + b) / 2, y, nar ? 11 : 12); g.spot(i, (a + b) / 2, y, b - a + 20, 36, { in: 2 }); } });
        } }; } },

    { id: 'phase', make(r) {
      const dir = r.pick([1, -1]), p = r.pick([1, -1]) * r.num(0.1, 0.15, 0.01), order = r.mix([0, 1, 2]), right = order.indexOf(0); /* yellow at p; 0: one wavelength on, 1: same height, other slope, 2: half a wavelength on */
      const off = [1, null, 0.5];
      return { ask: 'Which dot moves exactly in step with the yellow one?', see: 'A rope with crests and troughs. One dot is yellow, and three blue dots, A, B and C, sit at other places along the wave.', spots: ['Dot A', 'Dot B', 'Dot C'], right, end: 2.6, test: { dir, p, order },
        why: 'Dots one wavelength apart are in phase. Two dots can be at the same height and still be moving opposite ways.',
        draw(g) {
          const { x, W, H, nar } = g, lam = W * (nar ? 0.52 : 0.46), a0 = W * (nar ? 0.2 : 0.22), w = { y0: H * 0.52, lam, dir, A: H * 0.2, x0: a0 - dir * p * lam }, ph = run(g.a, 0.4); back(x, W, H); rest(g, w); goes(g, dir);
          let same = 2 * w.x0 - a0; while (same < a0 + lam * 0.12) same += lam; const X = [a0 + lam, same, a0 + lam / 2]; w.at0 = a0; medium(g, w, ph); trail(x, w, a0, 0, ph); if (g.done) trail(x, w, X[0], 0, ph, C.GN);
          bead(x, at(w, a0, ph), YE, 10); order.forEach((k, i) => { const q = at(w, X[k], ph), ok = i === right; disc(x, q[0], q[1], nar ? 11 : 12, g.done && ok ? '#157a45' : '#1a4f8a', '#fff', 2); txt(x, 'ABC'[i], q[0], q[1] + 0.8, { a: 'center', s: 14, w: 800 }); g.spot(i, q[0], q[1], 36, 36, { r: 18, in: 3 }); });
        } }; } },

    { id: 'later', make(r) {
      const dir = r.pick([1, -1]), top = r.flip(), half = r.flip(), end = half ? (top ? -1 : 1) : 0, kinds = r.mix(['yes', 'ride', half ? 'mid' : 'stay']), right = kinds.indexOf('yes'); /* starts at a crest or a trough; the wave moves on by a half or a quarter of a wavelength */
      const PLACE = { 1: 'at the crest', 0: 'at equilibrium', [-1]: 'at the trough' };
      return { ask: `The wave moves on by ${half ? 'half a' : 'a quarter of a'} wavelength. Where is the yellow dot now?`, see: `A rope with a wave that travels to the ${WAY[dir]}. The yellow dot is ${top ? 'on a crest' : 'in a trough'}. Three rings, A, B and C, mark places it could be.`, spots: kinds.map((k, i) => 'Place ' + 'ABC'[i]), right, end: 9, test: { dir, top, half, kinds }, hint: 'Drag the yellow dot to its new place, or tap the place.',
        drag: { r: 15, at(g) { const { W, H } = g; return [W * (dir > 0 ? 0.36 : 0.64), H * 0.53 - (top ? 1 : -1) * H * 0.22]; }, draw(g, px, py) { bead(g.x, [px, py], YE, 10); } },
        why: `The dot stays at its own spot along the rope. It moves from the ${top ? 'crest' : 'trough'} to ${half ? top ? 'the trough' : 'the crest' : 'equilibrium'} while the wave moves on.`,
        draw(g) {
          const { x, W, H, nar } = g, lam = W * (nar ? 0.62 : 0.46), X = W * (dir > 0 ? 0.36 : 0.64), w = { y0: H * 0.53, lam, dir, A: H * 0.22, x0: top ? X : X + lam / 2, at0: X }, go = half ? 0.5 : 0.25, ph = g.done ? go * ease(g.a, 0.2, half ? 3 : 2) : 0, s = top ? 1 : -1; back(x, W, H); rest(g, w); goes(g, dir); medium(g, w, ph, [X]); trail(x, w, X, 0, ph);
          const place = { yes: [X, w.y0 - end * w.A], mid: [X, w.y0], stay: [X, w.y0 + s * w.A], ride: [X + dir * go * lam, w.y0 - s * w.A] };
          if (g.done && ph) { const q = at(w, X + dir * lam * ph, ph); x.fillStyle = WAVE; x.save(); x.translate(q[0], q[1] - s * 24); if (!top) x.rotate(Math.PI); x.beginPath(); x.moveTo(-8, -6); x.lineTo(8, -6); x.lineTo(0, 7); x.fill(); x.restore(); }
          kinds.forEach((k, i) => { if (g.done && i !== right && i !== g.pick) return; const c = place[k], col = g.done ? i === right ? C.GN : '#ff9aa4' : '#fff'; x.save(); x.setLineDash([4, 4]); disc(x, c[0], c[1], 13, 'rgba(10,16,29,.72)', col, 2.2); x.restore(); if (!g.done || i !== right) txt(x, 'ABC'[i], c[0], c[1] + 0.8, { a: 'center', s: 14, w: 800, c: col }); g.spot(i, c[0], c[1], 40, 40, { r: 20, in: 4 }); });
          if (g.done) bead(x, at(w, X, ph));
        } }; } },
  ],
});
}
