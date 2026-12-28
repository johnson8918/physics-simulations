/* Quiz for Pulses (SPH3U 9.1, 9.2a). Heights are in squares of the grid drawn behind the rope. A pulse is h·exp(−((X − c)/w)²).
   Reflection and the two ropes use the usual rules for a rope: with speeds v1 and v2, reflected = (v2 − v1)/(v2 + v1), passed on = 2·v2/(v2 + v1). */
{
const { C, clamp, back, txt, rr, line, arrow, disc, mix, reduce, width } = Kit, { boxes, ease } = Quiz.art, ROPE = '#e9d8b4', RIGHT = C.CY, LEFT = C.OR;
const bump = (X, c, w) => Math.exp(-(((X - c) / w) ** 2)), way = (x, px, y, dir, len, col, w = 3.4) => arrow(x, px - dir * len / 2, y, px + dir * len / 2, y, col, w);
/* the page's twisted rope, z times as thick; a heavy one is darker */
const twist = (x, f, a, b, z, col, mark) => { const q = []; for (let p = a; p < b; p += 2) q.push([p, f(p)]); q.push([b, f(b)]); const l = (w, c) => { x.beginPath(); q.forEach((p, i) => i ? x.lineTo(...p) : x.moveTo(...p)); x.lineCap = 'butt'; x.lineJoin = 'round'; x.strokeStyle = c; x.lineWidth = w; x.stroke(); }; l(6 * z + 3, '#0b1220'); l(6 * z, col); x.strokeStyle = mark; x.lineWidth = 1.3 * Math.max(0.9, z * 0.9); x.beginPath(); const k = 2.6 * z; for (let p = a + 4; p < b - 3; p += 7 * Math.max(0.8, z)) { const g = (f(p + 1) - f(p - 1)) / 2, h = Math.hypot(1, g), c = 1 / h, s = g / h, y = f(p); x.moveTo(p - k * c + k * s, y - k * s - k * c); x.lineTo(p + k * c - k * s, y + k * s + k * c); } x.stroke(); };
/* a small rope in an answer box; f gives the height in drawing units */
const mini = (x, a, b, y, f, w = 3.6, col = ROPE) => { const p = []; for (let X = a; X <= b; X += 1.5) p.push([X, y - f(X)]); line(x, p, col, w); };
const wallMini = (x, px, y, h, free, ry) => { if (free) { line(x, [[px, y - h], [px, y + h]], '#dfe6f0', 3.4); x.beginPath(); x.ellipse(px, ry, 6, 3.6, 0, 0, Kit.TAU); x.strokeStyle = '#ffd23f'; x.lineWidth = 2.4; x.stroke(); } else { x.fillStyle = '#46536b'; x.fillRect(px, y - h, 9, 2 * h); line(x, [[px, y - h], [px, y + h]], '#f1f5fb', 1.5); } };
const zone = g => { const bh = g.H * (g.nar ? 0.27 : 0.3), yb = g.H - bh - (g.nar ? 10 : 14); return { bh, yb, y0: yb * 0.54, u: yb * 0.125 }; };
const squares = (g, y0, u, n) => { const { x, W } = g; for (let i = -n; i <= n; i++) line(x, [[0, y0 - i * u], [W, y0 - i * u]], i ? 'rgba(150,175,220,.16)' : 'rgba(255,255,255,.3)', 1, i ? undefined : [5, 6]); };
/* where the question's own motion stands: it eases in and waits there */
const enter = (g, a, b) => g.done || reduce ? b : mix(a, b, ease(g.t, 0, 1.8));
const flip = h => h > 0 ? 'upright' : 'inverted';

Quiz.setup({
  note: 'Questions about pulses on a rope.',
  ask: [
    { id: 'reflect', make(r) {
      const free = r.flip(), h = r.pick([1, -1]), kinds = r.mix([1, -1, 0]), right = kinds.indexOf(free ? 1 : -1);
      return { ask: `How does the pulse come back from the ${free ? 'free' : 'fixed'} end?`, see: `A pulse, ${flip(h)}, travels to the right on a rope toward a ${free ? 'free end: a ring that slides on a pole' : 'fixed end: the rope is tied to a wall'}.`, spots: kinds.map(k => k ? `The pulse comes back ${flip(k * h)}` : 'No pulse comes back'), right, end: 5, test: { free, h, kinds },
        why: free ? 'The ring is free to slide, so nothing pulls the rope back the other way. The pulse comes back on the same side.' : 'The rope pulls on the wall, and the wall pulls back the opposite way. The pulse comes back on the other side.',
        draw(g) {
          const { x, W, H, nar } = g, z = zone(g), wall = W - (nar ? 40 : 56), w = W * (nar ? 0.06 : 0.045), y0 = z.y0, u = z.yb * 0.2, c0 = W * 0.4, stop = 2 * wall - W * 0.42, c = g.done ? Math.min(stop, c0 + Math.max(0, g.a - 0.3) * W * 0.27) : enter(g, W * 0.12, c0), s = free ? 1 : -1; back(x, W, H);
          line(x, [[0, y0], [wall, y0]], 'rgba(255,255,255,.25)', 1.3, [5, 6]); const f = X => y0 - u * h * (bump(X, c, w) + s * bump(X, 2 * wall - c, w)); Things.wall(x, wall + 12, y0 - u * 2.15, y0 + u * 2.15, W, y0, !free); if (free) Things.pole(x, wall, y0 - u * 2.1, y0 + u * 2.1, wall + 12, f(wall));
          Things.rope(x, f, 0, free ? wall - 7 : wall - 1); txt(x, free ? 'Free end' : 'Fixed end', wall - 12, y0 - (h > 0 ? -1 : 1) * u * 1.75, { a: 'right', s: nar ? 13.5 : 15, w: 700 });
          const back2 = c > wall, p = back2 ? 2 * wall - c : c; if (Math.abs(c - wall) > w * 1.6) way(x, p, y0 - u * h * (back2 ? s : 1) * 1.36, back2 ? -1 : 1, nar ? 36 : 46, back2 ? LEFT : RIGHT);
          boxes(g, z.yb, z.bh, 3, (i, b) => { const k = kinds[i] * h, m = b.h * 0.24, e = b.x + b.w - 16, y = b.cy + 3, q = b.x + b.w * 0.5, W2 = b.w * 0.085; mini(x, b.x, e, y, X => m * k * bump(X, q, W2)); wallMini(x, e, y, b.h * 0.3, free, y); if (k) way(x, q, y - m * k - Math.sign(k) * (nar ? 11 : 14), -1, nar ? 24 : 32, LEFT, 2.8); }, { right, max: 280 });
        } }; } },

    { id: 'overlap', make(r) {
      const [p1, p2] = r.pick([[2, 1], [1, 2], [2, -1], [-1, 2], [1, -2], [-2, 1], [2, -2], [-2, 2], [-1, -2], [-2, -1]]), sum = p1 + p2, big = Math.abs(p1) >= Math.abs(p2) ? p1 : p2, wrong = [...new Set([p1 - p2, big, p2 - p1, -big, 0])].filter(v => v !== sum && Math.abs(v) <= 3).slice(0, 2), kinds = r.mix([sum, ...wrong]), right = kinds.indexOf(sum);
      const says = v => v ? `One pulse ${Math.abs(v)} square${Math.abs(v) > 1 ? 's' : ''} ${v > 0 ? 'high, upright' : 'deep, inverted'}` : 'A flat rope';
      return { ask: 'What does the rope look like when the two pulses line up?', see: `Two pulses move toward each other on a rope. The left one is ${says(p1).slice(10)}; the right one is ${says(p2).slice(10)}.`, spots: kinds.map(says), right, end: 1.9, test: { p1, p2, kinds },
        why: sum ? `The displacements add: ${Kit.minus(p1)} + ${p2 < 0 ? '(' + Kit.minus(p2) + ')' : p2} = ${Kit.minus(sum)} square${Math.abs(sum) > 1 ? 's' : ''}. Then each pulse carries on.` : 'The displacements add to zero, so the rope is flat for a moment. The pulses are not gone: each one carries on.',
        draw(g) {
          const { x, W, H, nar } = g, z = zone(g), w = W * (nar ? 0.065 : 0.05), y0 = z.y0, u = z.u, m = W / 2, d0 = W * 0.29; let d = enter(g, W * 0.4, d0); if (g.done) { const v = d0 / 1.5, a = g.a; d = a < 1.5 ? d0 - v * a : a < 2.9 ? 0 : -Math.min(W * 0.34, (a - 2.9) * v); } back(x, W, H); squares(g, y0, u, 3);
          const f = X => y0 - u * (p1 * bump(X, m - d, w) + p2 * bump(X, m + d, w)); if (g.done && Math.abs(d) < w * 2.5) for (const [h, c, col] of [[p1, m - d, RIGHT], [p2, m + d, LEFT]]) { const q = []; for (let X = Math.max(0, c - 4 * w); X <= c + 4 * w; X += 3) q.push([X, y0 - u * h * bump(X, c, w)]); line(x, q, col, 2.2, [6, 5]); }
          Things.rope(x, f, 0, W); if (Math.abs(d) > w * 1.5) for (const [h, c, dir, col] of [[p1, m - d, 1, RIGHT], [p2, m + d, -1, LEFT]]) way(x, c, y0 - u * h - Math.sign(h) * 19, dir, nar ? 36 : 46, col);
          boxes(g, z.yb, z.bh, 3, (i, b) => { const k = b.h * 0.125, y = b.cy + 3; for (let j = -3; j <= 3; j++) line(x, [[b.x, y - j * k], [b.x + b.w, y - j * k]], j ? 'rgba(150,175,220,.2)' : 'rgba(255,255,255,.3)', 1); mini(x, b.x, b.x + b.w, y, X => k * kinds[i] * bump(X, b.cx, b.w * 0.13)); }, { right, max: 280 });
        } }; } },

    { id: 'after', make(r) {
      const [p1, p2] = r.pick([[2, 1], [1, 2], [2, -1], [-1, 2], [1, -2], [-2, 1]]), kinds = r.mix(['pass', 'bounce', 'merge']), right = kinds.indexOf('pass');
      return { ask: 'The pulses meet. What comes next?', see: 'Two pulses of different heights move toward each other on a rope.', spots: kinds.map(k => ({ pass: 'Each pulse carries on, past the other', bounce: 'The pulses bounce off each other', merge: 'They stay together as one pulse' })[k]), right, end: 5, test: { p1, p2, kinds },
        why: 'Pulses pass right through each other. After they meet, each one carries on with the same size, shape and direction.',
        draw(g) {
          const { x, W, H, nar } = g, z = zone(g), w = W * (nar ? 0.065 : 0.05), y0 = z.y0, u = z.u * 1.12, m = W / 2, d0 = W * 0.3, d = g.done ? Math.max(-W * 0.3, d0 - Math.max(0, g.a - 0.2) * W * 0.14) : enter(g, W * 0.42, d0); back(x, W, H); line(x, [[0, y0], [W, y0]], 'rgba(255,255,255,.25)', 1.3, [5, 6]);
          Things.rope(x, X => y0 - u * (p1 * bump(X, m - d, w) + p2 * bump(X, m + d, w)), 0, W); if (Math.abs(d) > w * 1.5) for (const [h, c, dir, col] of [[p1, m - d, 1, RIGHT], [p2, m + d, -1, LEFT]]) way(x, c, y0 - u * h - Math.sign(h) * 19, dir, nar ? 36 : 46, col);
          boxes(g, z.yb, z.bh, 3, (i, b) => { const s = b.h * 0.12, y = b.cy + 3, q = b.w * 0.23, v = b.w * 0.075, k = kinds[i], L = k === 'pass' ? p2 : p1, R = k === 'pass' ? p1 : p2; if (k === 'merge') { mini(x, b.x, b.x + b.w, y, X => s * (p1 + p2) * bump(X, b.cx, v)); return; }
            mini(x, b.x, b.x + b.w, y, X => s * (L * bump(X, b.cx - q, v) + R * bump(X, b.cx + q, v))); for (const [h, c, dir] of [[L, b.cx - q, -1], [R, b.cx + q, 1]]) way(x, c, y - s * h - Math.sign(h) * 12, dir, nar ? 22 : 30, dir > 0 ? RIGHT : LEFT, 2.8); }, { right, max: 280 });
        } }; } },

    { id: 'ropes', make(r) {
      const heavy2 = r.flip(), h = 1, v1 = heavy2 ? 1 : 0.62, v2 = heavy2 ? 0.5 : 1.24, R = (v2 - v1) / (v2 + v1), T = 2 * v2 / (v2 + v1), kinds = r.mix([[1, 1], [-1, 1], [-1, -1]]), right = kinds.findIndex(k => k[0] === Math.sign(R) && k[1] === 1);
      const says = k => `Back ${flip(k[0])} on the left rope, and on ${flip(k[1])} into the right rope`;
      return { ask: `The pulse goes from a ${heavy2 ? 'light rope to a heavy' : 'heavy rope to a light'} one. What happens at the knot?`, see: `A pulse, upright, travels to the right on a ${heavy2 ? 'thin, light rope that is tied to a thick, heavy' : 'thick, heavy rope that is tied to a thin, light'} rope.`, spots: kinds.map(says), right, end: 4.6, test: { heavy2, R, T, kinds },
        why: heavy2 ? 'The heavy rope acts like a fixed end, so part of the pulse comes back inverted. The rest goes on upright, slower and smaller.' : 'The light rope acts like a free end, so part of the pulse comes back upright. The rest goes on upright, and faster.',
        draw(g) {
          const { x, W, H, nar } = g, z = zone(g), w = W * (nar ? 0.06 : 0.046), y0 = z.y0, u = z.yb * 0.2, J = W * 0.5, sp = W * 0.2, c0 = W * 0.22, tm = (J - c0) / (sp * v1), stop = heavy2 ? 1.6 : 1.45, a = g.done ? Math.min(tm + stop, Math.max(0, g.a - 0.2)) : 0, c = g.done ? c0 + sp * v1 * a : enter(g, W * 0.02, c0), t = (c - J) / (sp * v1); back(x, W, H); line(x, [[0, y0], [W, y0]], 'rgba(255,255,255,.22)', 1.3, [5, 6]);
          const W1 = w * v1 / Math.max(v1, v2) * 1.25, W2 = w * v2 / Math.max(v1, v2) * 1.25, f = X => X <= J ? y0 - u * (bump(X, c, W1) + R * bump(X, 2 * J - c, W1)) : y0 - u * T * bump(X, J + sp * v2 * t, W2);
          const part = (a0, b0, thick) => thick > 7 ? twist(x, f, a0, b0, 1.9, '#c79a5b', '#7d5a2c') : twist(x, f, a0, b0, 0.72, ROPE, '#a98a55'); part(-4, J, heavy2 ? 4 : 11); part(J, W + 4, heavy2 ? 11 : 4); disc(x, J, f(J), nar ? 7 : 8, '#c4313f', '#f1f5fb', 1.6);
          const nm = (t2, px) => txt(x, t2, px, z.yb - (nar ? 15 : 18), { a: 'center', s: nar ? 13.5 : 15, w: 600, c: C.TM }); nm(heavy2 ? 'light rope' : 'heavy rope', W * 0.25); nm(heavy2 ? 'heavy rope' : 'light rope', W * 0.75);
          if (c < J - w * 1.6) way(x, c, y0 - u - 20, 1, nar ? 36 : 46, RIGHT); if (c > J + w * 1.4) { way(x, 2 * J - c, y0 - u * R - Math.sign(R) * 20, -1, nar ? 36 : 46, LEFT); way(x, J + sp * v2 * t, y0 - u * T - 20, 1, nar ? 36 : 46, RIGHT); }
          boxes(g, z.yb + 4, z.bh, 3, (i, b) => { const k = kinds[i], m = b.h * 0.2, y = b.cy + 3, q = b.w * 0.24, v = b.w * 0.075; mini(x, b.x, b.cx, y, X => 0.6 * m * k[0] * bump(X, b.cx - q, v), heavy2 ? 2.6 : 6.5, heavy2 ? ROPE : '#c79a5b'); mini(x, b.cx, b.x + b.w, y, X => m * k[1] * bump(X, b.cx + q, v), heavy2 ? 6.5 : 2.6, heavy2 ? '#c79a5b' : ROPE); disc(x, b.cx, y, 4.5, '#c4313f', '#f1f5fb', 1.3);
            way(x, b.cx - q, y - k[0] * (0.6 * m + 13), -1, nar ? 22 : 30, LEFT, 2.8); way(x, b.cx + q, y - k[1] * (m + 13), 1, nar ? 22 : 30, RIGHT, 2.8); }, { right, max: 280 });
        } }; } },

    { id: 'missing', make(r) {
      const p1 = r.pick([1, 2, -1, -2]), p2 = r.pick([1, 2, -1, -2].filter(v => v !== p1 && v !== -p1)), sum = p1 + p2, wrong = [...new Set([-p2, sum, p1, -p1])].filter(v => v !== p2 && v && Math.abs(v) <= 3).slice(0, 2), kinds = r.mix([p2, ...wrong]), right = kinds.indexOf(p2);
      const says = v => `${Math.abs(v)} square${Math.abs(v) > 1 ? 's' : ''} ${v > 0 ? 'high, upright' : 'deep, inverted'}`;
      return { ask: 'Two pulses line up here. The dashed one is one of them. Which is the other?', see: `Two pulses line up on a rope. The rope is ${says(sum)}. A dashed line shows one of the two pulses: ${says(p1)}.`, spots: kinds.map(v => 'A pulse ' + says(v)), right, end: 3, test: { p1, p2, sum, kinds },
        why: `The two displacements add up to the rope’s: ${Kit.minus(p1)} + ${p2 < 0 ? '(' + Kit.minus(p2) + ')' : p2} = ${Kit.minus(sum)}. Now each pulse carries on by itself.`,
        draw(g) {
          const { x, W, H, nar } = g, z = zone(g), w = W * (nar ? 0.075 : 0.058), y0 = z.y0, u = z.u, m = W / 2, d = g.done ? Math.min(W * 0.28, Math.max(0, g.a - 0.6) * W * 0.14) : 0; back(x, W, H); squares(g, y0, u, 3); const one = (h, c, col) => { const q = []; for (let X = Math.max(0, c - 4 * w); X <= Math.min(W, c + 4 * w); X += 3) q.push([X, y0 - u * h * bump(X, c, w)]); line(x, q, col, 3, [7, 5]); };
          Things.rope(x, X => y0 - u * (p1 * bump(X, m + d, w) + p2 * bump(X, m - d, w)), 0, W); if (d < w * 2.2) { one(p1, m + d, RIGHT); if (g.done) one(p2, m - d, LEFT); } if (d > w * 1.5) { way(x, m + d, y0 - u * p1 - Math.sign(p1) * 19, 1, nar ? 36 : 46, RIGHT); way(x, m - d, y0 - u * p2 - Math.sign(p2) * 19, -1, nar ? 36 : 46, LEFT); }
          boxes(g, z.yb, z.bh, 3, (i, b) => { const k = b.h * 0.125, y = b.cy + 3; for (let j = -3; j <= 3; j++) line(x, [[b.x, y - j * k], [b.x + b.w, y - j * k]], j ? 'rgba(150,175,220,.2)' : 'rgba(255,255,255,.3)', 1); const q = []; for (let X = b.x; X <= b.x + b.w; X += 2) q.push([X, y - k * kinds[i] * bump(X, b.cx, b.w * 0.13)]); line(x, q, LEFT, 3, [7, 5]); }, { right, max: 280 });
        } }; } },

    { id: 'hidden', make(r) {
      const kind = r.pick(['fixed', 'free', 'none']), h = r.pick([1, -1]), kinds = r.mix(['fixed', 'free', 'none']), right = kinds.indexOf(kind), s = { fixed: -1, free: 1, none: 0 }[kind];
      return { ask: 'What is behind the board?', see: `A pulse, ${flip(h)}, travels to the right on a rope and goes behind a board. ${s ? `A pulse comes back out, ${flip(h * s)}.` : 'Nothing comes back out.'}`, spots: kinds.map(k => ({ fixed: 'A fixed end', free: 'A free end', none: 'No end: the rope goes on' })[k]), right, end: 3, test: { kind, kinds, back: s * h, h },
        why: { fixed: 'The pulse came back on the other side of the rope. That only happens at a fixed end.', free: 'The pulse came back on the same side of the rope. That happens at a free end.', none: 'Nothing came back, so nothing reflected the pulse. It is still travelling along the rope.' }[kind],
        draw(g) {
          const { x, W, H, nar } = g, z = zone(g), top0 = z.yb - (nar ? 6 : 8), y0 = top0 * 0.5, u = top0 * 0.17, w = W * (nar ? 0.06 : 0.045), bx = W * (nar ? 0.6 : 0.62), wall = W * 0.86, sp = W * 0.27, T = 5.6, len = 2 * wall + w * 3, t = reduce && !g.done ? T - 0.01 : (g.done ? g.t : g.t) % T, c = Math.min(W * 0.02 + sp * t, len); back(x, W, H); line(x, [[0, y0], [W, y0]], 'rgba(255,255,255,.22)', 1.3, [5, 6]);
          const end = kind === 'none' ? W : wall, f = X => y0 - u * h * (bump(X, c, w) + (s ? s * bump(X, 2 * wall - c, w) : 0)); if (kind !== 'none') { Things.wall(x, wall + 12, y0 - u * 2.15, y0 + u * 2.15, W * 0.96, y0, kind === 'fixed'); if (kind === 'free') Things.pole(x, wall, y0 - u * 2.1, y0 + u * 2.1, wall + 12, f(wall)); }
          Things.rope(x, f, 0, kind === 'free' ? wall - 7 : kind === 'fixed' ? wall - 1 : W);
          /* what went in and what came out stay marked, so that a late look still shows both */
          const mark = (h2, px, y, dir, t2, col) => { txt(x, t2, W * (nar ? 0.05 : 0.07), y, { s: nar ? 14 : 16, w: 700, c: col }); const a = W * (nar ? 0.27 : 0.22), L = W * (nar ? 0.2 : 0.16), q = []; if (h2) { for (let X = 0; X <= L; X += 2) q.push([a + X, y + u * 0.22 * Math.sign(h2) - u * 0.42 * h2 * bump(X, L / 2, L * 0.17)]); line(x, q, col, 2.6, [6, 4]); way(x, a + L + (nar ? 24 : 32), y, dir, nar ? 28 : 36, col, 3); } else txt(x, 'nothing', a, y, { s: nar ? 14 : 16, w: 600, c: C.TM }); };
          const seen = g.t > 5.2 || reduce || g.done; if (c > W * 0.16 || seen) mark(h, 0, top0 * 0.09, 1, 'Went in:', RIGHT); if (seen || s && 2 * wall - c < bx - w * 1.4 || !s && c > 2 * wall - bx + w) mark(s * h, 0, top0 * 0.92, -1, 'Came out:', LEFT);
          const up = g.done ? ease(g.a, 0.1, 0.9) : 0, B = W * 0.98 - bx, top = y0 - u * 2.35 - up * H; x.save(); x.beginPath(); x.rect(0, 0, W, top0); x.clip(); x.fillStyle = '#6b4a2a'; x.strokeStyle = '#d9a65c'; x.lineWidth = 2.5; rr(x, bx, top, B, u * 4.7, 8); x.fill(); x.stroke(); for (let i = 1; i < 5; i++) line(x, [[bx + 2, top + i * u * 0.94], [bx + B - 2, top + i * u * 0.94]], 'rgba(30,18,8,.45)', 2); txt(x, '?', bx + B / 2, top + u * 2.35, { a: 'center', s: nar ? 54 : 70, w: 800, c: '#ffe1a8' }); x.restore();
          boxes(g, z.yb, z.bh, 3, (i, b) => { const k = kinds[i], y = b.cy - (nar ? 2 : 4), e = b.x + b.w * 0.62, hh = b.h * 0.27; mini(x, b.x, k === 'none' ? b.x + b.w : e, y, () => 0); if (k === 'none') way(x, b.x + b.w * 0.62, y - (nar ? 13 : 16), 1, nar ? 26 : 36, C.TM, 2.8); else wallMini(x, e, y, hh, k === 'free', y); txt(x, { fixed: 'Fixed end', free: 'Free end', none: 'No end' }[k], b.cx, b.y + b.h - (nar ? 13 : 16), { a: 'center', s: nar ? 14 : 16.5, w: 700 }); }, { right, max: 280 });
        } }; } },
  ],
});
}
