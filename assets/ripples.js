/* A source of waves that a hand moves: every wave front leaves from where the source is at that moment, and then grows at the speed of the waves.
   Load before the page's own script. No drawing here, only the physics. Lengths are in the picture's own units, times in seconds.

   const R = Ripples({ space })                 from a source at rest, the wave fronts stand this far apart. The spacing stays the same when the waves are made slower or faster
   R.rest(x, y, far, t)                         the source has been at rest at (x, y) for a long time. far: how big a wave front may get
   R.pull(t, x, y)                              the hand is at (x, y) at the time t. Call it for every pointer event, with the event's own time, in order
   R.go(t, c)                                   on to the time t, with waves of speed c. A new speed holds for every wave front at once, old and new. Between two pointer events the source moves
                                                along the straight line from one to the other, so a fast drag leaves no gaps. A hand is a little uneven: the source follows it 45 ms or so behind, which smooths that out
   R.clear()                                    takes all the wave fronts away. The source stays, and the next one leaves at once
   R.x, R.y, R.M                                the source now, and its speed as a Mach number: its own speed divided by c
   R.fronts                                     [{ x, y, r }] the wave fronts, oldest first
   R.edges()                                    the edges of the Mach cone, as lines of [x, y, r, strength 0 to 1]: the lines that touch each wave front and the next one. There is one only
                                                where the source moved farther in that time than the waves did. So nothing is added to the wave fronts, on a curved path either.
                                                Where the source is so fast that the wave fronts stand far apart, sound that left in between counts too, one point every 22 units of its path
   Time is kept as a, the distance that the waves have travelled: a wave front sent out at a0 always has the radius a - a0, also when their speed changes on the way */
const Ripples = ({ space = 25, lag = 0.025, soft = 0.022, step = 22 } = {}) => {
  const R = { x: 0, y: 0, M: 0, vx: 0, vy: 0, fronts: [], t: 0, a: 0 }; let all = [], next = 0, hand = [], far = 600;
  const near = (q, d) => Math.hypot(R.x - q.x, R.y - q.y) < d, view = () => { R.fronts = all.filter(q => q.front).map(q => ({ x: q.x, y: q.y, r: R.a - q.a })); };
  R.rest = (x, y, max = far, t = R.t) => { Object.assign(R, { x, y, M: 0, vx: 0, vy: 0, t, a: 0 }); far = max; all = []; hand = [{ t: -1e9, x, y }]; for (let k = Math.ceil(far / space); k > 0; k--) all.push({ a: -k * space, x, y, front: true }); next = 0; view(); };
  R.pull = (t, x, y) => { const z = hand[hand.length - 1]; if (t <= z.t) { z.x = x; z.y = y; return; } if (t - z.t > 0.05) hand.push({ t: Math.max(z.t, t - 0.016), x: z.x, y: z.y }); hand.push({ t, x, y }); };
  R.clear = () => { all = []; next = R.a; view(); };
  const where = t => { while (hand.length > 1 && hand[1].t <= t) hand.shift(); const [a, b] = hand; if (!b || t <= a.t) return a; const k = (t - a.t) / (b.t - a.t); return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k }; };
  R.go = (t, c) => {
    if (!(t > R.t)) return; if (t - R.t > 0.25) R.t = t - 0.25; /* the page was away: the waves waited */
    while (R.t < t - 1e-9) {
      const h = Math.min(0.003, t - R.t, Math.max(1e-6, (next - R.a) / c)), { x: a, y: b } = where(R.t - lag), p = where(R.t + h - lag), k = Math.exp(-h / soft), u = (p.x - a) / h, v = (p.y - b) / h;
      R.x = p.x - u * soft + (R.x - a + u * soft) * k; R.y = p.y - v * soft + (R.y - b + v * soft) * k; R.vx = (p.x - R.x) / soft; R.vy = (p.y - R.y) / soft; R.t += h; R.a += c * h;
      const z = all[all.length - 1];
      if (R.a >= next - 1e-6) { if (z && !z.front && near(z, step / 2)) all.pop(); all.push({ a: next, x: R.x, y: R.y, front: true }); next += space; }
      else if (z && !near(z, step)) all.push({ a: R.a, x: R.x, y: R.y });
    }
    R.M = Math.hypot(R.vx, R.vy) / c; let i = 0; while (i < all.length && R.a - all[i].a > far) i++; if (i) all.splice(0, i); view();
  };
  R.edges = () => {
    const P = all.map(q => ({ x: q.x, y: q.y, r: R.a - q.a })), out = [], z = P[P.length - 1]; if (P.length > 1 && z.r < 0.4 * space && near(z, step / 2)) P.pop(); P.push({ x: R.x, y: R.y, r: 0 }); /* a wave front that has only just left says little about the direction yet */
    let run = null, g0 = 0; const runs = [];
    for (let i = 0; i + 1 < P.length; i++) {
      const a = P[i], b = P[i + 1], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), e = a.r - b.r; if (d <= e || e <= 0) { run = null; continue; }
      let g = Math.atan2(dy, dx); if (run) { g = g0 + Math.atan2(Math.sin(g - g0), Math.cos(g - g0)); } else runs.push(run = []); g0 = g; run.push({ a, b, g, f: Math.acos(e / d), s: Math.min(1, (d / e - 1) / 0.12) });
    }
    /* a piece that lies inside a wave front of the same stretch of path has been overtaken: it is no edge any more. On a path that turns right round, only what is less than half a turn away counts */
    for (const L of runs) for (const side of [1, -1]) {
      const inside = (x, y, g) => L.some(q => Math.abs(q.g - g) < 2.6 && (Math.hypot(x - q.a.x, y - q.a.y) < q.a.r - 1.2 || Math.hypot(x - q.b.x, y - q.b.y) < q.b.r - 1.2)); let line = null, was = null;
      const put = (x, y, r, s, g) => { if (inside(x, y, g)) { line = null; return; } if (!line) out.push(line = []); line.push([x, y, r, s]); };
      for (const q of L) { const w = q.g + side * q.f, u = Math.cos(w), v = Math.sin(w);
        if (was !== null) { const d = Math.atan2(Math.sin(w - was), Math.cos(w - was)), m = Math.ceil(Math.abs(d) * q.a.r / 5); if (m < 60) for (let k = 1; k < m; k++) { const z = was + d * k / m; put(q.a.x + q.a.r * Math.cos(z), q.a.y + q.a.r * Math.sin(z), q.a.r, q.s, q.g); } } /* round the wave front, from where one line touches it to where the next one does */
        const m = Math.max(1, Math.ceil(Math.hypot(q.b.x - q.a.x, q.b.y - q.a.y) / 7)); for (let k = 0; k <= m; k++) { const z = k / m, r = q.a.r + (q.b.r - q.a.r) * z; put(q.a.x + (q.b.x - q.a.x) * z + r * u, q.a.y + (q.b.y - q.a.y) * z + r * v, r, q.s, q.g); } was = w; }
    }
    return out.filter(q => q.length > 1);
  };
  return R;
};
if (typeof module !== 'undefined') module.exports = Ripples;
