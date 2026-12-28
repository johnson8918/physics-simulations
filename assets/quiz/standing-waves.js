/* Quiz for Standing waves (SPH3U 9.2b to 9.4). u runs from 0 to 1 along the string or pipe. How far each place moves, at most:
   string sin(n·180°·u), open pipe cos(n·180°·u), pipe closed at the left sin(n·90°·u) with n odd. */
{
const { C, TAU, clamp, back, txt, rr, line, arrow, disc, mix, reduce, width } = Kit, { boxes, ease, span, tag } = Quiz.art, YE = C.YE, BLUE = '#22b8f0', P = Math.PI;
const env = (type, n, u) => type === 'S' ? Math.sin(n * P * u) : type === 'O' ? Math.cos(n * P * u) : Math.sin(n * P * u / 2), nth = n => n + ({ 1: 'st', 2: 'nd', 3: 'rd' }[n] || 'th');
const curve = (x, a, b, y, f, col, w, dash) => { const p = [], n = Math.max(60, Math.round((b - a) / 3)); for (let i = 0; i <= n; i++) p.push([a + (b - a) * i / n, y - f(i / n)]); line(x, p, col, w, dash); };
/* a pipe cut open along its length; closed: a cap at the left */
const pipe = (x, a, b, y, h, closed, k = 1) => { x.fillStyle = 'rgba(160,200,255,.09)'; x.fillRect(a, y - h, b - a, 2 * h); for (const q of [y - h - 7 * k, y + h]) Things.box(x, a, q, b - a, 7 * k, 0, '#b9823c', '#f3d9a8', 1.2); if (closed) Things.box(x, a - 9 * k, y - h - 9 * k, 9 * k, 2 * h + 18 * k, 2, '#b9823c', '#f3d9a8', 1.2); for (const e of closed ? [b - 6 * k] : [a, b - 6 * k]) for (const q of [y - h - 10 * k, y + h]) Things.box(x, e, q, 6 * k, 10 * k, 1.5, '#d9a65c', '#f3d9a8', 1.2); };
/* the blue outline: how far the string or the air moves at each place */
const lobes = (x, a, b, y, A, f, col = BLUE, w = 2.2) => { curve(x, a, b, y, u => A * f(u), col, w); curve(x, a, b, y, u => -A * f(u), col, w); };
const air = (x, a, b, y, h, f, ph, nar) => { const n = Math.round((b - a) / (nar ? 11 : 13)), d = (b - a) / n; x.fillStyle = 'rgba(255,214,10,.8)'; for (let i = 0; i <= n; i++) for (let j = -2; j <= 2; j++) { x.beginPath(); x.arc(a + i * d + f(i / n) * ph * d * 0.95, y + j * h * 0.36, nar ? 1.9 : 2.3, 0, TAU); x.fill(); } };
const beat = (t, n) => reduce ? 1 : Math.cos(TAU * t * (0.35 + 0.12 * n));
const KIND = { S: 'string', O: 'pipe, open at both ends', C: 'pipe, closed at the left end' };
const scene = (g, o = {}) => ({ a: g.W * (g.nar ? 0.1 : 0.12), b: g.W * (g.nar ? 0.9 : 0.88), y: g.H * (o.y || 0.42), A: g.H * (o.A || 0.17) });
const strung = (g, s, n, ph, w = 3.5) => { const { x, nar } = g; Things.sonometer(x, s.a, s.b, s.y, s.y + s.A * 1.32, nar ? 26 : 44); curve(x, s.a, s.b, s.y, u => s.A * env('S', n, u) * ph, '#e9f7ff', w); };
/* the choices in words, in a row across the picture */
const pills = (g, list, right, py) => { const { x, W, nar } = g, s = nar ? 14.5 : 18, h = nar ? 40 : 44, gap = nar ? 8 : 24, w = list.map(t => width(x, t, s, 750) + (nar ? 20 : 40)); let l = (W - w.reduce((a, b) => a + b) - gap * (list.length - 1)) / 2; list.forEach((t, i) => { const px = l + w[i] / 2; l += w[i] + gap; if (g.done && i !== right && i !== g.pick) return; x.fillStyle = '#1a2338'; rr(x, px - w[i] / 2, py - h / 2, w[i], h, h / 2); x.fill(); txt(x, t, px, py + 0.5, { a: 'center', s, w: 750 }); g.spot(i, px, py, w[i], h, { r: h / 2, in: 6 }); }); };
/* a small folded paper that hangs on the string */
const rider = (x, px, py, k = 1, turn = 0) => { x.save(); x.translate(px, py); x.rotate(turn); x.scale(k, k); for (const [e, c] of [[-1, '#dfe6f0'], [1, '#ffffff']]) { x.beginPath(); x.moveTo(0, -13); x.lineTo(e * 12, 9); x.lineTo(e * 5, 12); x.lineTo(0, -2); x.closePath(); x.fillStyle = c; x.fill(); x.strokeStyle = '#0b1220'; x.lineWidth = 1.4; x.lineJoin = 'round'; x.stroke(); } x.restore(); };

Quiz.setup({
  note: 'Questions about standing waves on strings and in pipes.',
  ask: [
    { id: 'harmonic', make(r) {
      const type = r.pick(['S', 'S', 'O', 'C', 'C']), n = type === 'C' ? r.pick([3, 5]) : type === 'O' ? r.pick([2, 3, 4]) : r.pick([2, 3, 4, 5]), list = r.pick([n - 2, n - 1, n].filter(k => k > 0).map(k => [k, k + 1, k + 2])), right = list.indexOf(n);
      return { ask: `Which harmonic is this ${{ S: 'string', O: 'pipe, open at both ends,', C: 'pipe, closed at one end,' }[type]} playing?`, see: `A standing wave ${type === 'S' ? 'on a' : 'in a'} ${KIND[type]}, moving slowly.`, spots: list.map(k => nth(k) + ' harmonic'), right, end: 4, test: { type, n, list },
        why: type === 'C' ? `Count quarter wavelengths: ${n} fit in the pipe, so n = ${n}. A pipe closed at one end only has odd harmonics.` : `Count half wavelengths, from node to node: ${n} fit ${type === 'S' ? 'on the string' : 'in the pipe'}, so n = ${n}.`,
        draw(g) {
          const { x, W, H, nar } = g, s = scene(g, { y: 0.47, A: type === 'S' ? 0.2 : 0.21 }), ph = beat(g.t, n), f = u => env(type, n, u), y = s.y + s.A * (type === 'S' ? 1.32 : 1) + (type === 'S' ? 40 : 34); back(x, W, H); pills(g, list.map(k => nth(k) + ' harmonic'), right, nar ? 30 : 34);
          if (type === 'S') { lobes(x, s.a, s.b, s.y, s.A, f, 'rgba(34,184,240,.45)', 1.6); strung(g, s, n, ph); } else { pipe(x, s.a, s.b, s.y, s.A, type === 'C'); lobes(x, s.a, s.b, s.y, s.A * 0.86, f); air(x, s.a, s.b, s.y, s.A * 0.8, f, ph, nar); }
          if (g.done) { const cells = type === 'O' ? null : n, L = s.b - s.a, cut = type === 'O' ? Array.from({ length: n }, (_, i) => [(2 * i + 1) / (2 * n)]).flat() : null; const seg = (u0, u1, t, k) => { if (g.a < 0.3 + k * 0.45 && !reduce) return; span(x, s.a + L * u0 + 2, y, s.a + L * u1 - 2, y, YE, 2.4); txt(x, t, s.a + L * (u0 + u1) / 2, y + 21, { a: 'center', s: nar ? 14 : 17, w: 800, c: YE }); };
            if (cells) for (let i = 0; i < n; i++) seg(i / n, (i + 1) / n, i + 1, i); else { for (let i = 0; i < n - 1; i++) seg(cut[i], cut[i + 1], i + 1, i); if (g.a > 0.3 + (n - 1) * 0.45 || reduce) { seg(0, cut[0], '½', 0); seg(cut[n - 1], 1, '½', 0); } } txt(x, type === 'C' ? `${n} quarter wavelengths` : type === 'O' ? `${n - 1} + ½ + ½ = ${n} half wavelengths` : `${n} half wavelengths`, W / 2, y + (nar ? 45 : 46), { a: 'center', s: nar ? 14 : 16, w: 700, c: YE }); }
        } }; } },

    { id: 'still', make(r) {
      const n = r.pick([3, 4, 5]), k = r.int(1, n - 1), kinds = r.mix(['node', 'anti', 'slope']), right = kinds.indexOf('node'), j = r.pick([0, 1, 2].filter(i => i < n && i !== k - 1)), m = r.pick([...Array(n).keys()].filter(i => i !== j)), side = r.pick([0.22, 0.78]), at = { node: k / n, anti: (j + 0.5) / n, slope: (m + side) / n };
      return { ask: 'The string is stopped for a photo. Which dot stays still when it moves again?', see: 'A string on a wooden box, bent into a standing wave and stopped in time. Three dots, A, B and C, sit on it.', spots: ['Dot A', 'Dot B', 'Dot C'], right, end: 2.5, test: { n, at, kinds }, hint: 'Drag the paper to the dot that stays still, or tap the dot.',
        drag: { at(g) { this.r = g.nar ? 20 : 24; return [g.W / 2, g.H - (g.nar ? 38 : 38)]; }, draw(g, px, py) { rider(g.x, px, py + 1, g.nar ? 1.1 : 1.4); } },
        why: 'It sits at a node, where the two waves always cancel. Every other dot moves up and down, and the antinodes move the most.',
        draw(g) {
          const { x, W, H, nar } = g, s = scene(g, { y: 0.43, A: 0.24 }), ph = g.done ? Math.cos(TAU * 0.6 * Math.max(0, g.a - 0.2)) : 1; back(x, W, H); line(x, [[s.a, s.y], [s.b, s.y]], 'rgba(255,255,255,.3)', 1.3, [5, 6]); if (g.done) lobes(x, s.a, s.b, s.y, s.A, u => env('S', n, u), 'rgba(34,184,240,.45)', 1.6); strung(g, s, n, ph);
          kinds.forEach((q, i) => { const u = at[q], X = s.a + (s.b - s.a) * u, A = s.A * env('S', n, u), Y = s.y - A * ph, ok = i === right; if (g.done && !ok) line(x, [[X, s.y - A], [X, s.y + A]], 'rgba(255,154,164,.8)', 3); disc(x, X, Y, nar ? 11 : 13, g.done && ok ? '#157a45' : '#1a4f8a', '#fff', 2); txt(x, 'ABC'[i], X, Y + 0.8, { a: 'center', s: 14.5, w: 800 }); g.spot(i, X, Y, 38, 38, { r: 19, in: 3 }); });
          if (g.done) { const u = at[kinds[g.pick]], X = s.a + (s.b - s.a) * u, A = s.A * env('S', n, u), still = g.pick === right, k = nar ? 1 : 1.2, base = s.y + s.A * 1.32 - 10, e = Math.max(0, g.a - 0.2), Y0 = s.y - A - 31; /* thrown off, unless it hangs at a node */ if (still) rider(x, X, s.y - 31, k); else { const Y = Math.min(base, Y0 - H * 0.35 * e + H * 0.9 * e * e), down = Y >= base, X2 = X + (X < W / 2 ? 1 : -1) * Math.min(e, 0.95) * W * 0.07; rider(x, reduce ? X + (X < W / 2 ? 1 : -1) * W * 0.066 : X2, reduce ? base : Y, k, down || reduce ? 1.4 : e * 2.4); } }
        } }; } },

    { id: 'length', make(r) {
      const n = r.pick([3, 4, 5]), order = r.mix([1, 2, 3]), right = order.indexOf(2), type = 'S';
      return { ask: 'Which arrow shows one wavelength?', see: 'A standing wave on a string, with nodes and antinodes, and three measuring arrows, A, B and C.', spots: ['Arrow A', 'Arrow B', 'Arrow C'], right, end: 3, test: { n, order },
        why: 'From one node to the next is only half a wavelength. A whole wavelength is two loops.',
        draw(g) {
          const { x, W, H, nar } = g, s = scene(g, { y: 0.28, A: 0.17 }), L = (s.b - s.a) / n, ph = beat(g.t, n), y1 = s.y + s.A * 1.32 + (nar ? 58 : 60), dy = Math.min(H * 0.125, 58); back(x, W, H); lobes(x, s.a, s.b, s.y, s.A, u => env('S', n, u), 'rgba(34,184,240,.5)', 1.8); strung(g, s, n, ph);
          for (let i = 0; i <= n; i++) disc(x, s.a + i * L, s.y, 4.5, '#fff', '#0b1220', 1.4); if (g.done) curve(x, s.a, s.a + 2 * L, s.y, u => s.A * Math.sin(TAU * u), YE, 4);
          order.forEach((k, i) => { if (g.done && i !== right && i !== g.pick) return; const y = y1 + i * dy, a = s.a, b = a + k * L, col = g.done ? i === right ? C.GN : '#ff9aa4' : '#fff'; for (const q of [a, b]) line(x, [[q, s.y + s.A * 1.32 + 28], [q, y - 9]], 'rgba(255,255,255,.2)', 1.2, [4, 5]); span(x, a, y, b, y, col, 2.8); tag(x, 'ABC'[i], (a + b) / 2, y, 12); g.spot(i, (a + b) / 2, y, b - a + 20, Math.min(dy - 6, 40), { in: 2 }); });
        } }; } },

    { id: 'cannot', make(r) {
      const type = r.pick(['O', 'C']), good = r.mix(type === 'C' ? [1, 3, 5] : [1, 2, 3]).slice(0, 2), bad = type === 'C' ? r.pick([2, 4]) : r.pick([1, 3]), kinds = r.mix([['g', good[0]], ['g', good[1]], ['b', bad]]), right = kinds.findIndex(k => k[0] === 'b'); /* bad in a closed pipe: the sine with even n, which has a node at the open end; bad in an open pipe: a closed pipe's pattern */
      const f = k => k[0] === 'g' ? u => env(type, k[1], u) : u => env('C', k[1], u);
      return { ask: `Which pattern can’t happen in a pipe that is ${type === 'O' ? 'open at both ends' : 'closed at one end'}?`, see: `Three pipes, each ${type === 'O' ? 'open at both ends' : 'closed at the left end'}, with blue lines that show how far the air moves at each place.`, spots: ['Pipe A', 'Pipe B', 'Pipe C'], right, end: 1.5, test: { type, bad, good, kinds },
        why: type === 'O' ? 'Air at an open end is free to move, so both ends must be antinodes. Here the left end is a node.' : 'Air at an open end is free to move, so it must be an antinode. Here the open end is a node.',
        draw(g) {
          const { x, W, H, nar } = g, top = nar ? 34 : 40, dy = (H - top - 6) / 3, a = W * (nar ? 0.16 : 0.2), b = W * (nar ? 0.92 : 0.82), h = Math.min(dy * 0.3, 52); back(x, W, H); txt(x, 'Blue lines: how far the air moves', W / 2, nar ? 18 : 22, { a: 'center', s: nar ? 14 : 15.5, w: 600, c: C.TM });
          kinds.forEach((k, i) => { const y = top + dy * (i + 0.5), ok = !g.done || i === right || i === g.pick; x.save(); x.globalAlpha = ok ? 1 : 0.4; tag(x, 'ABC'[i], a - (nar ? 36 : 46), y, nar ? 12 : 13); pipe(x, a, b, y, h, type === 'C', 0.85); lobes(x, a, b, y, h * 0.86, f(k), BLUE, 2.6); air(x, a, b, y, h * 0.78, f(k), beat(g.t, k[1] / 1.3), nar); if (g.done && i === right) { const e = type === 'O' ? a : b; x.strokeStyle = '#ff9aa4'; x.lineWidth = 3.4; x.beginPath(); x.arc(e, y, h * 0.62, 0, TAU); x.stroke(); } x.restore(); g.spot(i, (a - (nar ? 54 : 66) + b + 14) / 2, y, b + 14 - a + (nar ? 54 : 66), dy - 8, { in: 6 }); });
        } }; } },

    { id: 'next', make(r) {
      const type = r.pick(['C', 'C', 'O']), n = type === 'C' ? r.pick([1, 3]) : r.pick([1, 2]), good = type === 'C' ? n + 2 : n + 1, bad = type === 'C' ? [n + 1, n + 4] : [n + 2, 'c'], kinds = r.mix([good, ...bad]), right = kinds.indexOf(good), f = k => k === 'c' ? u => env('C', 2 * n + 1, u) : u => env(type, k, u);
      return { ask: 'You blow harder until the pitch jumps up. Which pattern comes next?', see: `A pipe ${type === 'C' ? 'closed at the left end' : 'open at both ends'} plays its ${nth(n)} harmonic. Three more pipes, A, B and C, show other patterns.`, spots: ['Pattern A', 'Pattern B', 'Pattern C'], right, end: 2, test: { type, n, kinds },
        why: type === 'C' ? `The closed end stays a node and the open end stays an antinode, so the next one is the ${nth(good)} harmonic. The ${nth(n + 1)} doesn’t fit.` : `Both open ends stay antinodes, so one more half wavelength fits. The next one is the ${nth(good)} harmonic.`,
        draw(g) {
          const { x, W, H, nar } = g, bh = H * (nar ? 0.27 : 0.29), yb = H - bh - (nar ? 10 : 14), a = W * (nar ? 0.1 : 0.18), b = W * (nar ? 0.92 : 0.82), y = yb * 0.53, h = yb * 0.25, on = g.done && (g.a > 1.2 || reduce), k = on ? good : n, F = u => env(type, k, u); back(x, W, H); txt(x, `${on ? 'Next' : 'Now'}: ${nth(k)} harmonic`, W / 2, yb * 0.1 + 4, { a: 'center', s: nar ? 15 : 17, w: 700, c: on ? C.GN : C.TX }); pipe(x, a, b, y, h, type === 'C'); lobes(x, a, b, y, h * 0.86, F); air(x, a, b, y, h * 0.78, F, beat(g.t, k), nar);
          boxes(g, yb, bh, 3, (i, q) => { const l = q.x + q.w * 0.13, e = q.x + q.w * 0.9, H2 = q.h * 0.2, Y = q.cy + (nar ? 9 : 8); pipe(x, l, e, Y, H2, type === 'C', 0.55); lobes(x, l, e, Y, H2 * 0.84, f(kinds[i]), BLUE, 2.2); }, { right, max: 260 });
        } }; } },

    { id: 'highest', make(r) {
      const ns = r.pick([[1, 2, 3], [2, 3, 4], [1, 3, 4], [2, 3, 5]]), kinds = r.mix(ns), right = kinds.indexOf(Math.max(...ns)), big = Math.max(...ns), low = Math.min(...ns), amp = Object.fromEntries(ns.map(n => [n, n === big ? 0.62 : n === low ? 1 : 0.85]));
      return { ask: 'The same string, three ways. Which one plays the highest pitch?', see: 'Three pictures of the same string, each vibrating in a different standing wave pattern.', spots: ['String A', 'String B', 'String C'], right, end: 2, test: { kinds, amp },
        why: 'The wave speed is the same, so the shortest wavelength has the highest frequency. A bigger swing is louder, not higher.',
        draw(g) {
          const { x, W, H, nar } = g, dy = (H - 16) / 3, a = W * (nar ? 0.2 : 0.22), b = W * (nar ? 0.93 : 0.84), A = Math.min(dy * 0.28, 50); back(x, W, H);
          kinds.forEach((n, i) => { const y = 8 + dy * (i + 0.5) - 9, ok = !g.done || i === right || i === g.pick, sp = g.done && !reduce ? Math.cos(TAU * g.a * 0.55 * n) : 1; x.save(); x.globalAlpha = ok ? 1 : 0.55; tag(x, 'ABC'[i], a - (nar ? 46 : 58), y, nar ? 12 : 13); line(x, [[a, y], [b, y]], 'rgba(255,255,255,.2)', 1.2, [5, 6]); Things.sonometer(x, a, b, y, y + A * 1.12, nar ? 22 : 34); lobes(x, a, b, y, A * amp[n], u => env('S', n, u), 'rgba(34,184,240,.6)', 1.8); curve(x, a, b, y, u => A * amp[n] * env('S', n, u) * sp, '#e9f7ff', 3.4); x.restore(); g.spot(i, (a - (nar ? 64 : 78) + b + (nar ? 24 : 38)) / 2, y + 9, b + (nar ? 24 : 38) - a + (nar ? 64 : 78), dy - 8, { in: 6 }); });
        } }; } },
  ],
});
}
