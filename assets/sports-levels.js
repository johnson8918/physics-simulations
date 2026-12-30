/* The five levels of Hole in One and of Nothing but Net (Johnson, Dec 29: the stages felt too samey, so hill and distance stay steady and every level adds one new piece of physics).
   Only numbers and motion are here, no drawing, so that tests/prove.js can check every level and every set of numbers.
   SportsLevels.golf / hoops: { '3U': [level 1 .. 5], '4U': [...] }. deal(game, n, last) picks one of a level's sets.
   All lengths are in metres and belong to the ball: golf from the tee, basketball from where the ball leaves the hands (across) and from the floor (up). The marks are for the middle of the ball.
   Golf      d: the hole, along the hill.  b: the hill in degrees.  tree: [across, up] of its top.  bridge: [from, to, deck, roof edge].  pond: [from, to], lodge: [across, up] of the tip of the beaver's tree, just past the pond.  u: the cart's speed along the hill
   Hoops     d, h: as on the page.  guard: [across, up] of the mark over the hands.  roof: the highest the middle of the ball can go.  u: the runner's speed */
const SportsLevels = (() => {
  const g = 9.81, D = Math.PI / 180, course = typeof location !== 'undefined' && /sph4u/.test(location.pathname) ? '4U' : '3U';
  const RIDGE = 1.8, DECK = 0.8, FLAT = 2.4, BANK = 1.4, NEAR = 0.3; /* the roof above its edge; the cart's deck above the grass, and the raised green: half its flat top, and its side */
  const golf = {
    '3U': [
      [{ b: 6, d: 21, tree: [10.5, 8.6] }, { b: 6, d: 20, tree: [10, 8.2] }, { b: 6, d: 22, tree: [11, 9.0] }],
      [{ b: 6, d: 21, bridge: [14, 19.5, 2.7, 5.0] }, { b: 6, d: 22, bridge: [15, 20.4, 2.8, 5.2] }, { b: 6, d: 20.5, bridge: [13.6, 19, 2.7, 5.0] }],
      [{ b: 6, d: 21, pond: [13.4, 17.6], lodge: [17.8, 6.8] }, { b: 6, d: 22, pond: [14.4, 18.6], lodge: [18.8, 6.9] }, { b: 6, d: 20, pond: [12.4, 16.6], lodge: [16.8, 6.7] }],
      [{ b: 0, d: 21, u: 4 }, { b: 0, d: 22, u: 5 }, { b: 0, d: 20, u: 3 }],
      [{ b: 0, d: 21, u: 4, tree: [10.5, 6.6] }, { b: 0, d: 22, u: 4, tree: [11, 7.0] }, { b: 0, d: 20, u: 3, tree: [10, 6.4] }]],
    '4U': [
      [{ b: 10, d: 21, tree: [10, 9.6] }, { b: 10, d: 20, tree: [9.5, 9.2] }, { b: 10, d: 22, tree: [10.5, 10.0] }],
      [{ b: 10, d: 21, bridge: [13.6, 19.1, 4.2, 6.2] }, { b: 10, d: 22, bridge: [14.6, 20.1, 4.4, 6.5] }, { b: 10, d: 20.5, bridge: [13.2, 18.7, 4.1, 6.0] }],
      [{ b: 10, d: 21, pond: [13.2, 17.4], lodge: [17.6, 8.2] }, { b: 10, d: 22, pond: [14.2, 18.4], lodge: [18.6, 8.4] }, { b: 10, d: 20, pond: [12.2, 16.4], lodge: [16.6, 8.0] }],
      [{ b: 10, d: 21, u: 4.5 }, { b: 10, d: 22, u: 5.5 }, { b: 10, d: 20, u: 3.5 }],
      [{ b: 10, d: 21, u: 4, pond: [13.2, 17.4], lodge: [17.6, 6.4] }, { b: 10, d: 22, u: 4.5, pond: [14.2, 18.4], lodge: [18.6, 6.6] }, { b: 10, d: 20, u: 3.5, pond: [12.2, 16.4], lodge: [16.6, 6.3] }]],
  };
  const hoops = {
    '3U': [
      [{ d: 7, h: 2.2, guard: [0.9, 3.05] }, { d: 7.25, h: 2.25, guard: [0.9, 3.1] }, { d: 7.5, h: 2.2, guard: [0.95, 3.1] }],
      [{ d: 7, h: 2.2, guard: [0.7, 3.25] }, { d: 7.25, h: 2.25, guard: [0.7, 3.3] }, { d: 7.5, h: 2.2, guard: [0.75, 3.35] }],
      [{ d: 7, h: 2.5, roof: 4.35 }, { d: 7.25, h: 2.55, roof: 4.45 }, { d: 7.5, h: 2.5, roof: 4.5 }],
      [{ d: 7, h: 2.3, u: 1.5 }, { d: 7.25, h: 2.35, u: 1.8 }, { d: 7.5, h: 2.3, u: 2 }],
      [{ d: 7, h: 2.2, guard: [0.9, 3.15], roof: 4.95 }, { d: 7.25, h: 2.25, guard: [0.9, 3.2], roof: 5.05 }, { d: 7.5, h: 2.2, guard: [0.95, 3.2], roof: 5.1 }]],
    '4U': [
      [{ d: 7, h: 2.2, guard: [0.9, 3.15] }, { d: 7.25, h: 2.25, guard: [0.9, 3.2] }, { d: 7.5, h: 2.2, guard: [0.95, 3.2] }],
      [{ d: 7, h: 2.2, guard: [0.7, 3.4] }, { d: 7.25, h: 2.25, guard: [0.7, 3.45] }, { d: 7.5, h: 2.2, guard: [0.7, 3.4] }],
      [{ d: 7, h: 2.5, roof: 4.3 }, { d: 7.25, h: 2.55, roof: 4.4 }, { d: 7.5, h: 2.5, roof: 4.4 }],
      [{ d: 7, h: 2.3, u: 2 }, { d: 7.25, h: 2.35, u: 2.2 }, { d: 7.5, h: 2.3, u: 2.5 }],
      [{ d: 7, h: 2.2, u: 2, guard: [1.5, 3.55] }, { d: 7.25, h: 2.25, u: 2, guard: [1.5, 3.6] }, { d: 7.5, h: 2.2, u: 2.5, guard: [1.6, 3.6] }]],
  };
  const deal = (game, n, last) => { const q = (game === 'golf' ? golf : hoops)[course][n - 1].filter(e => e !== last); return q[Math.floor(Math.random() * q.length)]; };

  /* the ground of a golf level, y at a place x: the hill, lower by the deck where a cart drives, with the green raised to the deck; and the pond, dug into the hill, with its water level */
  const line = (q, x) => x * Math.tan(q.b * D), edge = (q, x) => { const m = Math.abs(x - q.d * Math.cos(q.b * D)); return m < FLAT ? 1 : m > FLAT + BANK ? 0 : 1 - (m - FLAT) / BANK; };
  const ground = (q, x) => q.pond && x > q.pond[0] && x < q.pond[1] ? line(q, q.pond[0]) - 0.15 - (q.u ? DECK : 0) : line(q, x) - (q.u ? DECK * (1 - edge(q, x)) : 0);
  /* one golf shot over the numbers q: v and the angle a (radians) as the golfer gives them, vx and vy over the ground. It ends at T, by: 'grass', 'water', 'tree', 'lodge', 'low' or 'high' (the bridge).
     after: what the ball does once it has hit something, [x, y] every 1/120 s */
  function swing(q, v, a) {
    const b = q.b * D, u = q.u || 0, vx = v * Math.cos(a) + u * Math.cos(b), vy = v * Math.sin(a) + u * Math.sin(b), hx = q.d * Math.cos(b), at = t => [vx * t, vy * t - g * t * t / 2], tan = Math.tan(b), into = vy <= vx * tan + 1e-9 || !q.u && a <= b + 1e-9;
    let T = 0, by = 'grass'; const B = q.bridge, spots = [q.tree && ['tree', q.tree], q.lodge && ['lodge', q.lodge]].filter(Boolean);
    if (!into) {
      const dt = 1 / 1200; let p = [0, 0];
      for (let i = 1; i < 12000 && !T; i++) {
        const t = i * dt, n = at(t);
        for (const [name, [x, h]] of spots) if (p[0] < x && n[0] >= x && at(x / vx)[1] < h) { T = x / vx; by = name; if (name === 'tree') { /* it stops where it goes into the leaves (the crown that Props.maple draws), not in the middle of them */ const G0 = ground(q, x), k = (h - 0.35 - G0) / 87; for (let e = 0.02; e < T; e += dt) { const [c, d] = at(e); if (((c - x) / k - 1) ** 2 / 34 ** 2 + ((d - G0) / k - 53) ** 2 / 30 ** 2 < 1) { T = e; break; } } } }
        if (B && !T) { const [l, r, lo, hi] = B;
          if (p[0] < l && n[0] >= l) { const y = at(l / vx)[1]; if (y < lo) { T = l / vx; by = 'low'; } else if (y > hi && y < hi + RIDGE) { T = l / vx; by = 'high'; } }
          else if (n[0] > l && n[0] < r) { if (p[1] > lo && n[1] <= lo) { T = t; by = 'low'; } if (p[1] < hi && n[1] >= hi || p[1] > hi + RIDGE && n[1] <= hi + RIDGE) { T = t; by = 'high'; } }
          if (!T && p[0] < r && n[0] >= r && at(r / vx)[1] < lo && at(r / vx)[1] > lo - 0.4) { T = r / vx; by = 'low'; } }
        if (!T && t > 0.02 && n[1] <= ground(q, n[0])) { /* where it meets the ground, worked out exactly on the hill and on the raised green */
          const w = q.u && Math.abs(n[0] - hx) > FLAT ? DECK : 0, s = vy - vx * tan, e = (s + Math.sqrt(s * s + 2 * g * w)) / g, wet = q.pond && n[0] > q.pond[0] && n[0] < q.pond[1]; T = !wet && Math.abs(e - t) < 0.01 ? e : t; by = wet ? 'water' : 'grass'; }
        p = n;
      }
    }
    const [X, Y] = at(T), L = X / Math.cos(b), won = !into && by === 'grass' && Math.abs(L - q.d) <= NEAR, out = { q, v, a, b, u, vx, vy, T, X, Y, L, into, by, won, hole: q.d, top: vy * Math.min(T, vy / g) - g * Math.min(T, vy / g) ** 2 / 2, after: [] };
    if (!into && !['grass', 'water'].includes(by)) { /* it bounces off and falls to the ground, always on the side it came from, so it never lies behind what it hit */
      let x = X - 0.03, y = Y, wx = -Math.abs(vx) * (by === 'tree' ? 0.1 : by === 'lodge' ? 0.22 : 0.2), wy = Math.min(1.5, (vy - g * T) * 0.2), n = 0; const roof = by === 'high' && B && X > B[0] + 0.05 && Y >= B[3] + RIDGE - 0.1; if (roof) { wx = -1.6; wy = 3; y += 0.02; } const inside = B && X > B[0] + 0.05 && !roof; if (inside) { wx = by === 'low' ? 1.2 : -0.6; wy = 0; }
      for (let i = 0; i < 480; i++) { x += wx / 120; wy -= g / 120; y += wy / 120; const floor = inside && x < B[1] ? B[2] : B && x > B[0] && x < B[1] ? B[3] + RIDGE : ground(q, x); if (y < floor) { y = floor; if (q.pond && x > q.pond[0] && x < q.pond[1]) { out.wet = out.after.length; out.after.push([x, y]); break; } wy = Math.abs(wy) > 1 ? -wy * 0.35 : 0; wx *= 0.7; n++; } out.after.push([x, y]); if (n > 7) break; }
    }
    return out;
  }
  /* the speed that reaches the target at an angle, worked out as a student does: dx = (v cos + ux) t, dy = (v sin + uy) t - g t²/2. For the tests */
  function speed(dx, dy, a, ux = 0, uy = 0) { const f = v => { const x = v * Math.cos(a) + ux, t = dx / x; return (v * Math.sin(a) + uy) * t - g * t * t / 2 - dy; }; let l = 0.05, r = 60; if (f(l) > 0 || f(r) < 0) return NaN; for (let i = 0; i < 80; i++) { const m = (l + r) / 2; f(m) < 0 ? l = m : r = m; } return r; }
  return { golf, hoops, course, deal, swing, speed, ground, line, edge, RIDGE, DECK, FLAT, BANK, NEAR, g, HOOP: 3.05, BALL: 0.121 };
})();
if (typeof module !== 'undefined') module.exports = SportsLevels;
