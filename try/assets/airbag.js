/* The airbag game on sph4u/airbag-crash.html (SPH4U 5.1, impulse). Load after kit.js, people.js, sound.js and game.js. The page's loop calls Game.draw while the game tab is open.

   THE PHYSICS. The car has stopped at the wall. Mr. Li still moves at v until the airbag and his seat belt stop him in the time T that the student sets.
   Their push is steady, so the average force is also the force at every moment:
     impulse   J = mv, the same for every T        average force   F = mv / T        distance he moves while he stops   s = vT / 2
   T has to keep F under the limit Fm and s inside the room r (his chest to the steering wheel). So mv / Fm < T < 2r / v: the stiffest and the softest bag both lose.
   He also has to stay 5% clear of both ends, so an answer from the force alone, or from the room alone, is too close.
   When T is too long he reaches the wheel with speed left over, and the wheel stops him within PAD metres. The bag's impulse and the wheel's add up to the same mv.
   Units in here: kg, m, s, N. The drawing works in centimetres, with x = 0 at the steering wheel and forward to the right. */
const Airbag = (() => {
  const { $, f, clamp, mix, fit, txt, rr, line, unit, set, TAU, width } = Kit, INK = '#14202e', LI = 72.5, PAD = 0.04, CLEAR = 0.05, ROUND = 0.006, SLOW = 14;
  const G = { n: 0, r: null, st: 'set', t: 0, end: 0, run: null, won: false, past: [], T: 0 };

  /* ---------- the physics */
  const J = r => r.m * r.v, short = r => J(r) / r.F, long = r => 2 * r.d / r.v; /* the shortest and the longest time that work, before the 5% */
  function crash(r, T) {
    const F = J(r) / T, s = r.v * T / 2, a = r.v / T, wheel = s > r.d + 1e-12;
    if (!wheel) return { T, F, s, a, wheel, end: T, Jbag: J(r), J: J(r), Fw: 0 };
    const vw = Math.sqrt(r.v * r.v - 2 * a * r.d), tw = (r.v - vw) / a, Tw = 2 * PAD / vw; /* he gets to the wheel at tw with vw */
    return { T, F, s: r.d, need: s, a, wheel, vw, tw, Tw, Fw: r.m * vw / Tw, end: tw + Tw, Jbag: r.m * (r.v - vw), J: r.m * (r.v - vw) + r.m * vw };
  }
  /* where his chest is, how fast he goes and the force on him, t seconds after he touches the bag */
  const at = (q, r, t) => { if (t <= 0) return { s: 0, v: r.v, F: 0 }; if (t >= q.end) return { s: q.s + (q.wheel ? PAD : 0), v: 0, F: 0 }; if (!q.wheel || t < q.tw) return { s: r.v * t - q.a * t * t / 2, v: r.v - q.a * t, F: q.F }; const u = t - q.tw, b = q.vw / q.Tw; return { s: r.d + q.vw * u - b * u * u / 2, v: q.vw - b * u, F: q.Fw }; };
  /* 'win', 'stiff' (over the limit), 'soft' (into the wheel), 'nearF' and 'nearD' (safe, but less than 5% clear). ROUND lets an answer rounded to 3 digits through */
  function judge(r, T) { const lo = short(r), hi = long(r); return T < lo * (1 - 1e-9) ? 'stiff' : T > hi * (1 + 1e-9) ? 'soft' : T < lo / (1 - CLEAR) * (1 - ROUND) ? 'nearF' : T > hi * (1 - CLEAR) * (1 + ROUND) ? 'nearD' : 'win'; }
  /* answers that a common mistake gives: [what, seconds] */
  function slips(r) {
    const lo = short(r), hi = long(r), q = [['mean', hi / 2]]; if (r.kmh) q.push(['kmh', lo * 3.6], ['kmh', hi / 3.6]);
    if (r.lunch) q.push(['lunch', LI * r.v / r.F], ['lunch', LI * r.v / r.F / (1 - CLEAR)], ['lunch', (LI * r.v / r.F / (1 - CLEAR) + hi * (1 - CLEAR)) / 2], ['lunch', (LI * r.v / r.F + hi) / 2]); q.push(['energy', r.m * r.v * r.v / 2 / r.F], ['g', J(r) / (r.F + r.m * 9.81)]); return q;
  }
  /* the rounds: speed (m/s in the first, km/h after that), room (m, then cm), q: how many times longer the longest time is than the shortest, X: the longest time in ms */
  /* d stays under 0.36 m: with more room than that, a man of 167 cm could only hold the wheel with straight arms */
  const PLAN = [
    { v: [6, 14, 0.5], d: [0.29, 0.35, 0.01], q: [1.62, 1.74], X: [45, 114] },
    { v: [40, 62, 1], kmh: 1, d: [0.29, 0.35, 0.01], q: [1.33, 1.39], X: [38, 62] },
    { v: [20, 42, 1], kmh: 1, d: [0.25, 0.28, 0.005], cm: 1, q: [1.3, 1.36], X: [45, 98] },
    { v: [30, 55, 1], kmh: 1, d: [0.29, 0.35, 0.005], cm: 1, lunch: [13, 18, 0.5], q: [1.22, 1.26], X: [42, 82] }];
  function deal(n) {
    /* one longest time is drawn first, evenly spread, and then a speed and a room that give it: so no single answer fits many deals */
    const p = PLAN[n]; for (;;) {
      const goal = p.X[0] * (p.X[1] / p.X[0]) ** Game.rnd(0, 1, 0.001) / 1000; let r = null; for (let i = 0; i < 400 && !r; i++) { const u = Game.rnd(...p.v), v = p.kmh ? u / 3.6 : u, d = Game.rnd(...p.d); if (Math.abs(2 * d / v / goal - 1) < 0.02) r = { n, u, v, d, kmh: p.kmh, cm: p.cm }; } if (!r) continue;
      r.lunch = p.lunch ? Game.rnd(...p.lunch) : 0; r.m = LI + r.lunch; r.F = Math.round(r.m * r.v * r.v / (2 * r.d) * Game.rnd(p.q[0], p.q[1], 0.01) / 100) * 100; const q = long(r) / short(r);
      if (q < p.q[0] || q > p.q[1] || r.F / r.m > 58 * 9.81) continue; /* never more than a real crash test allows: 60 g on the chest */
      if (slips(r).some(([, T]) => [T, +T.toPrecision(3), +T.toPrecision(2)].some(z => judge(r, z) === 'win'))) continue; /* no common mistake wins, exact or rounded */
      if (G.r && G.r.n === n && judge(r, (short(G.r) + long(G.r)) / 2) === 'win') continue; return r; /* and the last answer doesn't fit the new numbers */
    }
  }

  /* ---------- the words */
  const HEAD = ['a crash on a city street', 'on the highway, and he brakes too late', 'a tiny car with hardly any room', 'the first car again, after a big lunch'];
  const YES = ['Phew! Not a drop of coffee spilled.', 'Passed! Mr. Li’s hair didn’t even move.', 'Passed! The tiny car is now even tinier.', 'All four passed! His lunch is fine too.'];
  const WHY = { mean: 'He slows from v_i to 0. What is his average speed?', kmh: 'Did you change km/h to m/s?', lunch: 'Did you count his lunch?', energy: 'Impulse is mv, not kinetic energy.', stiff: 'The impulse is fixed. What makes the force smaller?', soft: 'How far does he move while he stops?' };
  const say = s => s.replace('v_i', 'his first speed');
  function verdict() {
    const r = G.r, q = G.run, k = G.kind = judge(r, q.T), slip = slips(r).find(([, T]) => Math.abs(T / q.T - 1) < 0.012), hint = w => ' ' + say(WHY[slip && WHY[slip[0]] ? slip[0] : w]);
    G.won = k === 'win'; G.st = 'over'; G.end = 0; G.past.push(q); Game.done(G.won); if (G.won && G.n === 3) window.Over && Over.end({ won: true, after: 4 });
    Game.say(G.won ? YES[G.n] : k === 'stiff' ? `Too stiff! The average force was ${f(q.F / 1000)} kN.${hint('stiff')}` : k === 'soft' ? `Too soft! He went right through the bag.${hint('soft')}` : k === 'nearF' ? `Too close! ${f(q.F / 1000)} kN is less than 5% under the limit.` : `Too close! Only ${f(Math.max(0, r.d - q.s) * 100)} cm of room left.`, G.won ? 'win' : 'miss');
  }
  const T = () => +$('gt').value / 1000;
  function ready() { Object.assign(G, { st: 'set', t: 0, end: 0, run: null, won: false, kind: '' }); Sfx.cut(); Game.say(`Round ${G.n + 1} of 4: ${HEAD[G.n]}`); }
  function start(n) { G.n = n; G.r = deal(n); G.past = []; document.querySelectorAll('#gseg button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.v === n)); Game.set('gt', 10); ready(); }
  /* the film: he drives up (DRIVE seconds), the front folds (FOLD), then the stop, SLOW times slower than real */
  const DRIVE = 1.25, FOLD = 0.32;
  function go() {
    if (G.st === 'drive' || G.st === 'stop') return; if (G.st === 'over') { if (G.won) return start((G.n + 1) % 4); return ready(); }
    G.run = crash(G.r, T()); G.st = 'drive'; G.t = 0; Game.say('Here comes the wall...');
  }

  /* ---------- drawing: cm, turned into pixels by P. e: the width of an outline */
  const seq = (x, q, close) => { x.beginPath(); q.forEach((p, i) => i ? p.length === 6 ? x.bezierCurveTo(...p) : p.length === 4 ? x.quadraticCurveTo(...p) : x.lineTo(...p) : x.moveTo(...p)); if (close) x.closePath(); };
  const rand = i => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); }, ease = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
  /* a pen in cm: o the place of x = 0 on the ground in pixels, k pixels to a cm */
  function pen(x, ox, gy, k) {
    const P = (a, b) => [ox + a * k, gy - b * k], M = q => q.map(p => { const o = []; for (let i = 0; i < p.length; i += 2) o.push(...P(p[i], p[i + 1])); return o; }), e = clamp(1.05 * k, 1.3, 2.4);
    const shape = (q, fill, edge = INK, w = e) => { seq(x, M(q), true); x.lineJoin = 'round'; if (fill) { x.fillStyle = fill; x.fill(); } if (edge) { x.strokeStyle = edge; x.lineWidth = w; x.stroke(); } };
    const mark = (q, c, w) => { seq(x, M(q)); x.strokeStyle = c; x.lineWidth = w; x.lineCap = x.lineJoin = 'round'; x.stroke(); };
    const limb = (q, w0, w1, c) => People.limb(x, q.map(p => P(...p)), w0 * k, w1 * k, c, INK, e * 0.85);
    const ball = (a, b, r, c, edge = INK, w = e) => { x.beginPath(); x.arc(...P(a, b), r * k, 0, TAU); if (c) { x.fillStyle = c; x.fill(); } if (edge) { x.strokeStyle = edge; x.lineWidth = w; x.stroke(); } };
    const box = (a, b, w, h, r, c, edge = INK, lw = e) => { rr(x, ...P(a, b + h), w * k, h * k, r * k); if (c) { x.fillStyle = c; x.fill(); } if (edge) { x.strokeStyle = edge; x.lineWidth = lw; x.stroke(); } };
    return { x, k, e, P, M, shape, mark, limb, ball, box, big: k > 1.45 };
  }
  const joint = (a, b, p, q, z) => { const dx = b[0] - a[0], dy = b[1] - a[1], r = clamp(Math.hypot(dx, dy), Math.abs(p - q) + 0.01, p + q - 0.01), t = Math.atan2(dy, dx) + z * Math.acos(clamp((p * p + r * r - q * q) / (2 * p * r), -1, 1)); return [a[0] + p * Math.cos(t), a[1] + p * Math.sin(t)]; };
  /* the site's own head of Mr. Li, with a dark outline for bright scenes */
  const kept = new WeakMap(), inked = x => { let q = kept.get(x); if (!q) kept.set(x, q = new Proxy(x, { get(o, p) { const v = o[p]; return typeof v === 'function' ? v.bind(o) : v; }, set(o, p, v) { o[p] = v === People.EDGE ? INK : v === 'rgba(255,255,255,.4)' ? '#6f7c93' : v; return true; } })); return q; };

  /* the cars. rear, nose: the ends. fold: how far the front folds. wr, wf, R: the wheels */
  const CARS = {
    city: { rear: -186, nose: 140, fold: 34, wr: -138, wf: 76, R: 30, roof: 154, c: '#3f8f8b', dark: '#2e6f6d', light: '#6fb8b2', rim: '#dfe6ee' },
    road: { rear: -206, nose: 148, fold: 36, wr: -152, wf: 80, R: 32, roof: 150, c: '#c8503f', dark: '#9c3b2f', light: '#e58773', rim: '#dfe6ee', long: 1 },
    tiny: { rear: -116, nose: 100, fold: 22, wr: -76, wf: 60, R: 23, roof: 158, c: '#e3b23c', dark: '#b98a22', light: '#f4d37c', rim: '#f6f1e2', tiny: 1 } };
  const carOf = n => [CARS.city, CARS.road, CARS.tiny, CARS.city][n];

  function wheel(p, a, R, c, turn) { p.ball(a, R, R, '#27303d'); p.ball(a, R, R * 0.66, c.rim); for (let i = 0; i < 5; i++) { const g = turn + i * TAU / 5; p.mark([[a + R * 0.16 * Math.cos(g), R + R * 0.16 * Math.sin(g)], [a + R * 0.52 * Math.cos(g), R + R * 0.52 * Math.sin(g)]], '#8b98a9', R * 0.17 * p.k); } p.ball(a, R, R * 0.16, '#5b6878', INK, p.e * 0.7); }
  const arch = (a, R, y = 22) => { const q = [], w = R + 5, z = Math.asin((R - y) / w); for (let i = 0; i <= 16; i++) { const g = -z + (Math.PI + 2 * z) * i / 16; q.push([a + w * Math.cos(g), R + w * Math.sin(g)]); } return q; };

  /* everything behind him: the inside of the car, seen where the door has been taken off. room: his chest to the wheel, in cm */
  const inside = c => c.tiny ? [[-86, 30], [-88, 100], [-86, 142, -70, 146], [-30, 146], [-8, 146, 4, 134], [38, 103], [44, 74], [42, 56], [30, 50, 27, 30]] : [[-118, 30], [-119, 100], [-116, 136, -96, c.roof - 11], [-34, c.roof - 11], [-10, c.roof - 11, 4, 132], [41, 102], [47, 70], [42, 30]];
  function cabin(p, c, room, o) {
    const { x, shape, mark, limb, ball, box, big } = p, L = c.tiny ? -92 : -124;
    x.save(); seq(x, p.M(inside(c)), true); x.clip();
    /* the far door and its window. The street shows through the glass */
    shape([[L, 24], [L, 100], [60, 100], [60, 24]], '#8494aa', null); shape([[L, 24], [L, 60], [60, 60], [60, 24]], '#75859b', null); mark([[L, 100], [48, 100]], '#5e6d83', 2.6 * p.e);
    box(-room - 20, 72, 34, 8, 3, '#64748b', null); mark([[L + 8, 88], [30, 88]], '#94a3b7', p.e);
    shape([[L, 24], [L, 36], [6, 36], [26, 56], [60, 56], [60, 24]], '#4a586d', null); /* carpet and toe board */
    mark([[L + 14, 150], [L + 10, 100]], '#5e6d83', 9 * p.k);
    x.restore();
    /* seat: rail, back, headrest, cushion. It stands where the room puts him, and he sits on it */
    const L0 = restLean(room) * Math.PI / 180, s = hipAt(c, -room, L0)[0] + 5.5, up = sitY(c) - 57, tilt = Math.sin(L0) + 0.105, S = q => q.map(p => p.map((v, i) => i % 2 ? v + up : s + v + (p[i + 1] - 50) * tilt)), D = q => q.map(p => p.map((v, i) => i % 2 ? v + up : s + v));
    box(s - 24, Math.max(26, 28 + up), 42, 7, 2, '#5b6878'); limb(S([[-29, 110], [-32, 122]]), 3, 3, '#aeb9c6');
    shape(S([[-42, 119], [-45, 142, -34, 143], [-22, 143, -23, 131], [-21, 117, -31, 116], [-41, 115, -42, 119]]), '#45536a');
    shape(S([[-12, 38], [-24, 40, -27, 58], [-40, 105], [-42, 116, -32, 116], [-21, 116, -19, 104], [-10, 68, -2, 54]]), '#45536a'); mark(S([[-28, 107], [-18, 68, -12, 56]]), '#5f6f88', p.e);
    shape(D([[-20, 36], [-22, 50, -8, 50], [26, 52], [40, 52, 39, 43], [38, 34, 28, 34]]), '#51617a'); mark(D([[-12, 42], [30, 43]]), '#6c7d97', p.e);
    /* dashboard, screen, cup holder shelf */
    shape([[62, 100], [22, 104], [13, 103, 12, 95], [12, 84], [14, 74, 24, 72], [40, 68], [62, 66]], '#39465a'); mark([[16, 90], [40, 88]], '#56657d', p.e);
    { const a = heel(c, s - 5.5); limb([[a + 20, 46], [a + 15, 31]], 3, 3.6, '#6b788b'); } /* pedal, under the ball of his foot */
    if (o.lunch) { /* what is left of lunch, on the back seat */ for (const [a, b, q] of [[-112, 52, 0], [-111, 64, 1], [-112, 76, 2]]) { box(a, b, 17, 11, 1.5, ['#e8553f', '#fff6e8', '#e8553f'][q], INK, p.e * 0.8); box(a - 1, b + 9, 19, 3.4, 1, '#d8c4a0', INK, p.e * 0.8); } }
  }
  /* the steering wheel on its column. push: cm that he pushes it in */
  function steer(p, push, open) {
    const a = push; p.limb([[3 + a, 79], [30, 70]], 7, 8, '#2a3444'); p.limb([[-1.5 + a, 61], [0.3 + a, 70], [1.8 + a, 79], [3 + a, 88], [3.8 + a, 97]], 3.6, 3.6, '#222b38'); p.box(-0.5 + a, 71, 7, 16, 2.6, open ? '#8b98a9' : '#39465a', INK, p.e * 0.9);
  }
  /* the bag. l: its face, from his face down to his belly [[x, y] x3]; g: 0 to 1, how full it is; slack: 0 to 1 */
  function bag(p, g, face, push, slack, vent, puff = 1, press = 0, top = 60) {
    if (g <= 0) return; const { shape, mark, ball } = p, R = 3 + push, [A, B, C] = face, fat = clamp(1 + 0.3 * (puff - 1) + 0.12 * press, 0.8, 1.25), up = Math.min(top, mix(10, 40, g) * (1 - 0.3 * slack) * fat), /* top: his head presses the bag down when it is over it */ dn = mix(8, 33, g) * (1 - 0.15 * slack) * mix(1, fat, 0.7), cy = 82, thin = clamp((R - B[0]) / 34, 0, 1), bulge = (1 - thin) * 9 * g;
    const a = [mix(R - 8, A[0], g), mix(cy + 6, Math.min(A[1], cy + up - 6), g)], b = [mix(R - 11, B[0], g), cy + 2], c = [mix(R - 8, C[0], g), mix(cy - 5, Math.max(C[1], cy - dn + 7), g)], w = R - Math.min(a[0], b[0], c[0]);
    shape([[R, cy + 6], [R + 3 + bulge, cy + up * 0.55, R - w * 0.05 + bulge * 0.8, cy + up, R - w * 0.38, cy + up + 1], [a[0] + w * 0.24, cy + up + 1.5, a[0] - 1, cy + up * 0.95, a[0], a[1]], [mix(a[0], b[0], 0.5) - 1, mix(a[1], b[1], 0.4), b[0], mix(a[1], b[1], 0.7), b[0], b[1]], [b[0], mix(b[1], c[1], 0.4), c[0] - 1, mix(b[1], c[1], 0.6), c[0], c[1]], [c[0], cy - dn * 0.98, c[0] + w * 0.26, cy - dn - 1, R - w * 0.36, cy - dn], [R + bulge * 0.7, cy - dn, R + 3 + bulge, cy - dn * 0.5, R, cy - 6]], '#f5f8fc');
    if (g > 0.55) { x1(p, [[R - 1, cy + 4], [R - w * 0.2, cy + up * 0.4, R - w * 0.32, cy + up * 0.8]]); x1(p, [[R - 1, cy - 4], [R - w * 0.2, cy - dn * 0.4, R - w * 0.32, cy - dn * 0.8]]); if (w > 18) x1(p, [[mix(a[0], R, 0.32), cy + up * 0.72], [mix(b[0], R, 0.26), cy, mix(c[0], R, 0.32), cy - dn * 0.72]]); }
    if (slack > 0.2 && w > 14) { p.x.save(); p.x.globalAlpha = slack; for (const [u, v, z] of [[0.3, 0.45, 0.2], [0.42, -0.1, -0.35], [0.6, 0.2, 0.5]]) mark([[mix(b[0], R, u), cy + up * v], [mix(b[0], R, u + 0.12), cy + up * (v + z) / 2, mix(b[0], R, u + 0.06), cy + up * z]], '#9fb0c5', p.e * 0.9); p.x.restore(); }
    if (g > 0.8) ball(R - Math.min(9, w * 0.25), cy + up * 0.52, vent, '#c9d5e4', '#8fa0b6', p.e * 0.8); /* the hole that lets the gas out: a bigger one makes a softer bag */
  }
  const x1 = (p, q) => p.mark(q, '#bccadb', p.e * 0.9);

  /* Mr. Li, to scale for his 167 cm, in cm: 49 from hip to shoulder, 28 for the upper arm and 28 from the elbow to the middle of the hand (so an arm to the fingertips is about 0.7 of a leg to the heel), 41 for the thigh and 41 for the shin.
     The lengths never change. SIT is the height of his hip in this car; his feet stand where his legs reach the pedals comfortably */
  const BACK = 49, ARM = 28, LEG = 41, CHESTY = 36, SKULL = 10.2;
  const sitY = c => c.tiny ? 51.5 : c.long ? 49 : 51, heel = (c, hx) => Math.min(c.tiny ? 12 : 25, hx + 63);
  /* his hip for a chest at c and a lean of th */
  const hipAt = (car, c, th) => [c - CHESTY * Math.sin(th) - 12 * Math.cos(th), sitY(car)];
  /* how far he leans at the wheel: back in his seat where the wheel is near, upright where it is farther, so his elbows are always bent */
  const restLean = room => mix(-8, 4, clamp((room - 26) / 10, 0, 1));
  /* c: where the front of his chest is (0 is the wheel). lean in degrees. o: { car, room, nod (his head against his neck, radians), hop (his hips off the seat), kick (his feet, [forward, up]), jelly (his belly after lunch), mood, knock (0 to 1: hair ruffled and glasses crooked), wob (the glasses rock, radians), hands: [near, far] or null for the wheel, lunch, cup } */
  function body(p, c, lean, o) {
    const { SKIN } = People, A = { ...People.LI }, th = lean * Math.PI / 180, sn = Math.sin(th), cs = Math.cos(th), belly = o.lunch ? 1.6 + 0.5 * (o.jelly || 0) : 0, h0 = hipAt(o.car, c, th), hip = [h0[0], h0[1] + (o.hop || 0)], at = (u, v) => [hip[0] + u * sn + v * cs, hip[1] + u * cs - v * sn], sho = at(BACK, 0), neck = at(BACK + 6, 0.5), nod = th * 0.35 + (o.nod || 0), hd = [neck[0] + 3 * Math.cos(nod) + 13 * Math.sin(nod), neck[1] + 13 * Math.cos(nod) - 3 * Math.sin(nod)];
    const kick = o.kick || [0, 0], ank = [heel(o.car, hip[0]) + kick[0], 33 + kick[1]], knee = joint(hip, ank, LEG, LEG, 1);
    return { reach: [Math.hypot(ank[0] - hip[0], ank[1] - hip[1]), o.hands ? Math.max(...o.hands.map(h => Math.hypot(h[0] - sho[0], h[1] - sho[1]))) : 0], hip, at, sho, neck, hd, nod, belly, knee, ank, face: hd[0] + 10.7 * Math.cos(nod) - 1.5 * Math.sin(nod), brow: hd[1] - 4 * Math.cos(nod) - 7 * Math.sin(nod),
      far() { leg(p, [hip[0] + 3, hip[1]], [knee[0] + 4, knee[1]], [ank[0] + 4, ank[1]], A.farPants, '#6b3f20'); arm(1); },
      near() {
        leg(p, hip, knee, ank, A.pants, A.shoe);
        p.limb([neck, [mix(neck[0], hd[0], 0.6) - 1, mix(neck[1], hd[1], 0.5)]], 8.2, 7.8, SKIN);
        /* back, shoulder, chest and belly. The shoulder is round and runs into the sleeve */
        p.shape([at(-6, -7.5), [...at(8, -7.6), ...at(20, -6.4)], [...at(34, -8), ...at(44, -7.8)], [...at(53.5, -7.2), ...at(55, -1)], [...at(55.5, 4.5), ...at(50, 8)], [...at(44, 11.8), ...at(37, 11.8)], [...at(24, 9.2 + belly * 0.7), ...at(12, 7.8 + belly)], [...at(0, 7.6 + belly * 0.5), ...at(-6.5, 5)]], A.top);
        p.mark([at(54, -4.5), [...at(51.5, 2), ...at(53.5, 5)]], '#343b49', p.e); if (p.big) p.mark([at(1.5, -7.2), at(1, 7.4 + belly * 0.6)], '#343b49', p.e);
        /* seat belt: from the pillar over his shoulder, down to the buckle, and across his lap */
        { const w = 3.8 * p.k, q = [o.belt, at(51, -5.5), [...at(32, 4.5), ...at(4, -4.5)]], z = [at(4, -6.2), [...at(1, 2), ...at(-0.5, 7.4 + belly * 0.6)]]; for (const [col, lw] of [[INK, w + 1.5 * p.e], ['#c9d2de', w]]) { p.mark([q[0], q[1]], col, lw); p.mark([q[1], q[2]], col, lw); p.mark(z, col, lw); } }
        { const [a, b] = p.P(...hd); p.x.save(); p.x.translate(a, b); p.x.rotate(nod); People.head(inked(p.x), 0, 0, SKULL * p.k, 1, { li: true, bare: !!o.knock, mood: o.mood }); if (o.knock) ruffled(p.x, SKULL * p.k, o.knock, o.wob || 0); p.x.restore(); }
      }, arm };
    function arm(far) {
      const H = o.hands && o.hands[far ? 1 : 0] || (far ? FAR : NEAR), s0 = [sho[0] + (far ? 3 : 0), sho[1] - 2], g0 = Math.hypot(H[0] - s0[0], H[1] - s0[1]);
      /* the shoulder comes a little forward for a far reach, as a real one does; the arm itself never stretches */
      const give = clamp(g0 - 2 * ARM + 0.5, 0, 3), s = [s0[0] + (H[0] - s0[0]) / g0 * give, s0[1] + (H[1] - s0[1]) / g0 * give], z = Math.min(1, (2 * ARM - 0.5) / (g0 - give)), h = [s[0] + (H[0] - s[0]) * z, s[1] + (H[1] - s[1]) * z], el = joint(s, h, ARM, ARM, -1), col = far ? A.far : A.top, g = Math.atan2(-(h[1] - el[1]), h[0] - el[0]);
      G.short = Math.max(G.short || 0, g0 - give - 2 * ARM); if (!far && o.cup) o.cup(h, g); const w = [mix(el[0], h[0], 0.83), mix(el[1], h[1], 0.83)];
      o.pose = [s, el, h]; hand(p, w, g, 1, far); p.limb([s, el, [mix(el[0], h[0], 0.76), mix(el[1], h[1], 0.76)]], 8.6, 5.9, col);
    }
  }
  /* where he holds the wheel: on its rim */
  const NEAR = [2.2, 83], FAR = [3.4, 91];
  /* after a hard hit: a few locks stick out of his usual hair, and his glasses hang crooked on his nose. Head at (0, 0), radius r, facing right; z from 0 to 1 */
  function ruffled(x, r, z, wob) {
    x.save(); x.scale(r, r); x.lineJoin = x.lineCap = 'round';
    /* each lock: two points inside the hair, the tip, and how far it bends */
    for (const [a, b, c, d, u, v, n] of [[-1.04, -0.5, -0.86, -0.86, -1.42, -0.92, 0.06], [-0.86, -0.84, -0.56, -1.12, -1.2, -1.42, 0.1], [-0.6, -1.1, -0.24, -1.2, -0.74, -1.66, 0.14], [0.62, -1.12, 0.86, -0.82, 1.24, -1.14, -0.04], [0.56, -0.74, 0.84, -0.66, 0.92, -0.24, 0.1], [-1, -0.04, -0.88, 0.24, -1.26, 0.2, -0.05]]) {
      const m = (a + c) / 2, q = (b + d) / 2, U = mix(m, u, z), V = mix(q, v, z);
      x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo((a + U) / 2 + n, (b + V) / 2 + n * 0.4, U, V); x.quadraticCurveTo((c + U) / 2 + n, (d + V) / 2 + n * 0.4, c, d); x.fillStyle = People.LI.hair; x.fill(); x.strokeStyle = INK; x.lineWidth = Math.max(1.1 / r, 0.075); x.stroke();
    }
    /* the glasses turn about the nose: the arm has come off his ear */
    x.translate(0.9, 0.04 + 0.16 * z); x.rotate(0.42 * z + wob); x.translate(-0.9, -0.04);
    x.strokeStyle = '#0b0e14'; x.lineWidth = Math.max(1.2 / r, 0.09); x.beginPath(); x.moveTo(-0.3, 0.02); x.lineTo(0.45, -0.04); x.stroke();
    x.beginPath(); x.rect(0.45, -0.15, 0.38, 0.4); x.fillStyle = '#f7fafe'; x.fill(); x.lineWidth = Math.max(1.15 / r, 0.115); x.stroke(); x.restore();
    /* his eye, seen over or through the lens */
    x.fillStyle = INK; x.beginPath(); x.arc(mix(0.67, 0.62, z) * r, 0.05 * r, Math.max(0.9, 0.1 * r), 0, TAU); x.fill();
  }
  const hand = (p, w, g, thumb, far) => { const [a, b] = p.P(...w); People.hand(p.x, [a, b], g, 11.4 * p.k, -thumb, far ? '#d3a277' : People.SKIN, INK, p.e * 0.75); };
  function leg(p, h, n, a, c, shoe) {
    p.limb([[mix(n[0], a[0], 0.75), mix(n[1], a[1], 0.75)], a], 7, 6.4, '#fbfcfe');
    p.shape([[a[0] - 6, a[1] - 7], [a[0] - 6.5, a[1] + 1.5], [a[0] + 4, a[1] + 2.5], [a[0] + 17, a[1] + 0.5, a[0] + 16, a[1] - 7]], shoe); p.mark([[a[0] - 5.5, a[1] - 5.6], [a[0] + 15, a[1] - 5.6]], INK, p.e * 0.8);
    const t = 1 - 5 / Math.max(6, Math.hypot(a[0] - n[0], a[1] - n[1])); p.limb([h, n, [mix(n[0], a[0], t), mix(n[1], a[1], t)]], 12.8, 8.4, c);
  }

  /* the outside of the car, with the door off. c0: 0 to 1, how far the front has folded */
  function shell(p, c, fold, turn, wob) {
    const { shape, mark, ball, box, big, x } = p, N = c.nose - c.fold * fold, rf = c.roof, r = c.rear, k0 = c.tiny ? 0 : 1, hy = c.tiny ? 98 : 96, wf = Math.min(c.wf, N - c.R - 1), base = c.tiny ? 42 : 47;
    const tail = c.long ? [[r + 5, 22], [r, 30], [r - 2, 62], [r + 1, 88, r + 10, 90], [r + 40, 95], [r + 62, rf - 12, r + 84, rf - 1], [r + 94, rf, r + 108, rf]] : c.tiny ? [[r + 4, 22], [r, 30], [r - 1, 74], [r, 104, r + 4, 118], [r + 10, rf, r + 40, rf]] : [[r + 5, 22], [r, 30], [r - 2, 66], [r + 1, 84, r + 5, 96], [r + 16, rf - 10, r + 34, rf - 2], [r + 40, rf, r + 60, rf]];
    /* the folds of the hood: three plates that rise one after the other */
    const x0 = base + 3, len = (c.nose - x0) / 3, top = [], amt = [clamp(3 * fold - 2, 0, 1), clamp(3 * fold - 1, 0, 1), clamp(3 * fold, 0, 1)]; let a = x0; const ys = [hy + 3, hy, hy - 4, hy - 14], sl = c.fold / 3; amt.forEach((q, i) => { const l = len - sl * q, h = Math.sqrt(Math.max(0, len * len - l * l)) * 0.5 * [0.8, 1, 0.75][i]; top.push([a + l * 0.52, (ys[i] + ys[i + 1]) / 2 + 1.5 + h, q]); a += l; top.push([a, ys[i + 1] - 2 * q, q]); });
    const af = arch(wf, c.R).filter(q => q[0] < N - 2), ar = arch(c.wr, c.R), front = [...top.map(q => [q[0], q[1]]), [N + 1, hy - 18], [N, 40], [N - 1, 24], ...(af[0][0] < N - 6 ? [[af[0][0], 22]] : [])];
    const out = [...tail, [-34, rf], [-6, rf, 10, 139], [x0, hy + 3], ...front, ...af, ...ar];
    /* body with its opening: one path, filled by the even-odd rule */
    for (const [a, z] of [[c.wr, 1], [wf, 0]]) { x.save(); if (!z) { x.beginPath(); x.rect(0, 0, p.P(N - 3, 0)[0], 1e4); x.clip(); } p.shape([...arch(a, c.R + 3, 26)], '#1f2937', null); x.restore(); }
    const trace = () => { x.beginPath(); for (const q of [out, inside(c)]) { p.M(q).forEach((z, i) => i ? z.length === 4 ? x.quadraticCurveTo(...z) : x.lineTo(...z) : x.moveTo(...z)); x.closePath(); } }; trace(); x.fillStyle = c.c; x.fill('evenodd'); x.save(); x.clip('evenodd');
    shape([[r - 4, 20], [r - 4, 44], [N + 4, 44], [N + 4, 20]], c.dark, null); mark([[r + (c.long ? 84 : 44), rf - 4], [-34, rf - 4], [-12, rf - 4, 2, 139.5]], c.light, 2.4 * p.k); x.restore();
    trace(); x.lineJoin = 'round'; x.strokeStyle = INK; x.lineWidth = p.e * 1.15; x.stroke();
    /* window behind the door */
    if (c.long) { shape([[r + 52, 98], [r + 68, rf - 17], [r + 71, rf - 11, r + 75, rf - 11], [-128, rf - 11], [-127, 98]], '#bfe0f2'); } else if (!c.tiny) shape([[r + 13, 100], [r + 24, rf - 14], [r + 30, rf - 9, r + 40, rf - 9], [-128, rf - 9], [-127, 100]], '#bfe0f2');
    if (!c.tiny) { mark([[-122, 98], [-122, 30]], c.dark, p.e); box(-136, 80, 9, 3.6, 1.5, c.light, INK, p.e * 0.7); }
    /* lights and bumpers */
    box(r - 0.5, c.long ? 70 : 74, 5.5, 13, 2, '#e8553f', INK, p.e * 0.8); box(r - 4, 30, 12, 9, 3, '#39465a', INK, p.e * 0.9); box(N - 10 + 3 * fold, 30, 12 - 3 * fold, 10, 3, '#39465a', INK, p.e * 0.9);
    if (c.tiny) ball(N - 7 + fold, 68, 7 - fold, fold > 0.6 ? '#c4ccd6' : '#fff3c0', INK, p.e * 0.9); else shape([[N - 15 + 5 * fold, 77], [N - 1.5, 74], [N - 0.5, 60], [N - 9 + 3 * fold, 60]], fold > 0.6 ? '#c4ccd6' : '#fff3c0', INK, p.e * 0.9);
    if (fold > 0.6) mark([[N - 9, 74], [N - 5, 68], [N - 7, 63]], INK, p.e * 0.8);
    top.forEach(([u, v, q], i) => { if (i % 2 === 0 && q > 0.15) { x.save(); x.globalAlpha = q; mark([[u, v], [u - 2, v - 13], [u + 1.5, Math.max(52, v - 27)]], c.dark, p.e * 1.2); x.restore(); } });
    /* mirror on the far pillar, seen through the windshield's edge */
    wheel(p, c.wr, c.R, c, turn); wheel(p, wf, c.R, c, turn);
    mark([[c.wr + c.R + 9, 26.5], [wf - c.R - 9, 26.5]], c.light, p.e);
  }

  /* the wall and its sign. a: its face, in cm */
  function wall(p, a, n, right) {
    const { shape, mark, box, x } = p, W = 1e4; box(a, 0, 400, 124, 0, '#b9bfc8'); x.save(); x.beginPath(); x.rect(...p.P(a, 124), 400 * p.k, 124 * p.k); x.clip();
    for (let i = 0; i < 6; i++) { const y = 20 + i * 20; mark([[a, y], [a + 400, y]], '#99a1ad', p.e * 0.8); for (let j = 0; j < 12; j++) mark([[a + 14 + j * 36 + (i % 2) * 18, y], [a + 14 + j * 36 + (i % 2) * 18, y - 20]], '#99a1ad', p.e * 0.8); }
    box(a, 112, 400, 12, 0, '#ffd23a', INK); for (let i = -1; i < 20; i++) shape([[a + i * 17, 112], [a + i * 17 + 8, 112], [a + i * 17 + 17, 124], [a + i * 17 + 9, 124]], '#27303d', null); x.restore(); mark([[a, 0], [a, 124], [a + 400, 124]], INK, p.e * 1.1);
    const words = [['WALL'], ['ALSO', 'A WALL'], ['TINY', 'WALL?', 'NO.'], ['STILL', 'HERE']][n], w = 46, h = 10 + words.length * 12, mid = n === 2 ? 66 : 80; box(a + 6, mid - h / 2, w, h, 3, '#fffaf0'); const s = 10.2 * p.k; words.forEach((t, i) => { const [u, v] = p.P(a + 6 + w / 2, mid + (words.length - 1) * 6 - i * 12 - 0.4); txt(x, t, u, v, { a: 'center', s: Math.min(s, s * (w - 6) * p.k / width(x, t, s, 800)), w: 800, c: INK }); });
  }

  /* ---------- the streets. Each layer is painted once, wider than the picture, and slides past */
  const SKY = [['#7fbfe6', '#93caea', '#a9d6ef', '#bfe2f4', '#d6edf8'], ['#74b7e5', '#8ac4ea', '#a3d1ef', '#bddff4', '#d7ecf8'], ['#86c4e2', '#9bd0e8', '#b2dcee', '#c9e7f3', '#def1f8'], ['#8fb9dc', '#adc7de', '#cbd5dc', '#e6dccb', '#f5dfb9']];
  function cloud(c, a, b, s) { const L = [[-34, 2, 10], [-18, -6, 14], [2, -13, 18], [22, -6, 14], [38, 2, 10]]; c.beginPath(); for (const [i, j, r] of L) { c.moveTo(a + (i + r) * s, b + j * s); c.arc(a + i * s, b + j * s, r * s, 0, TAU); } c.rect(a - 36 * s, b, 76 * s, 11.6 * s); c.fillStyle = '#fbfdff'; c.fill(); c.fillStyle = '#dcebf5'; rr(c, a - 38 * s, b + 5 * s, 80 * s, 7 * s, 3.5 * s); c.fill(); }
  const R = (c, a, b, w, h, q, e, lw = 1.5) => { c.fillStyle = q; c.fillRect(a, b, w, h); if (e) { c.strokeStyle = e; c.lineWidth = lw; c.strokeRect(a, b, w, h); } };
  const poly = (c, q, fill, e, lw = 1.5) => { seq(c, q, true); c.fillStyle = fill; c.fill(); if (e) { c.strokeStyle = e; c.lineWidth = lw; c.lineJoin = 'round'; c.stroke(); } };
  function tree(c, a, b, h, q = ['#4d8f5c', '#5fa56b'], e = '#3c7049') { R(c, a - h * 0.045, b - h * 0.42, h * 0.09, h * 0.42, '#8a6242', '#6b4a30', 1.2); for (const [i, j, r, z] of [[-0.17, 0.5, 0.19, 0], [0.18, 0.52, 0.18, 0], [0, 0.74, 0.24, 0]]) { c.beginPath(); c.arc(a + i * h, b - j * h, r * h, 0, TAU); c.fillStyle = q[0]; c.fill(); c.strokeStyle = e; c.lineWidth = 1.5; c.stroke(); } for (const [i, j, r] of [[-0.17, 0.5, 0.18], [0.18, 0.52, 0.17], [0, 0.74, 0.23]]) { c.beginPath(); c.arc(a + i * h, b - j * h, r * h, 0, TAU); c.fillStyle = q[0]; c.fill(); } for (const [i, j, r] of [[-0.2, 0.56, 0.08], [0.12, 0.6, 0.07], [-0.05, 0.82, 0.11]]) { c.beginPath(); c.arc(a + i * h, b - j * h, r * h, 0, TAU); c.fillStyle = q[1]; c.fill(); } }
  function pine(c, a, b, h, q) { c.fillStyle = q; c.beginPath(); c.moveTo(a, b - h); for (const [y, w] of [[0.66, 0.15], [0.64, 0.1], [0.36, 0.23], [0.34, 0.15], [0.06, 0.3], [0, 0.05]]) c.lineTo(a + w * h, b - y * h); for (const [y, w] of [[0, 0.05], [0.06, 0.3], [0.34, 0.15], [0.36, 0.23], [0.64, 0.1], [0.66, 0.15]]) c.lineTo(a - w * h, b - y * h); c.fill(); }
  function far(c, W, gy, u, n) {
    if (n === 0 || n === 3) { /* offices, far away */ const A = n ? ['#b9c0c9', '#a5b0bd', '#cfd6db'] : ['#a9cbe0', '#97bdd6', '#c4deec']; let a = -10, i = 0; while (a < W + 20) { const w = (34 + 34 * rand(i + 3)) * u, h = (70 + 78 * rand(i * 3 + 1)) * u; R(c, a, gy - h, w + 1, h, A[i % 2]); c.fillStyle = A[2]; for (let y = gy - h + 9 * u; y < gy - 24 * u; y += 11 * u) for (let q = a + 6 * u; q < a + w - 8 * u; q += 10 * u) c.fillRect(q, y, 4.6 * u, 5.6 * u); if (rand(i + 9) > 0.6) R(c, a + w * 0.45, gy - h - 12 * u, 2 * u, 12 * u, A[i % 2]); a += w; i++; } }
    else { /* hills, with trees on the nearer ones */ for (const [y, amp, z, q, t] of [[34, 46, 1, '#a5c9d3', 0], [16, 34, 4, '#8bb9a9', '#6fa28f']]) { const Y = i => gy - u * (y + amp * (0.5 + 0.32 * Math.sin(TAU * i / W * 2 + z) + 0.18 * Math.sin(TAU * i / W * 5 + 2 * z))); if (t) for (let i = 0; i < W; i += 13 * u) pine(c, i, Y(i) + 3, (17 + 13 * rand(i)) * u, t); c.beginPath(); c.moveTo(0, gy + 2); for (let i = 0; i <= W; i += 6) c.lineTo(i, Y(i)); c.lineTo(W, gy + 2); c.fillStyle = q; c.fill(); } }
  }
  const E1 = '#5b6b7c';
  function shop(c, a, b, w, h, i, u) {
    const Q = [['#d9927a', '#c67c64'], ['#e6d3ae', '#d1bb90'], ['#94b5bd', '#7fa2ab'], ['#c9a2a6', '#b58b90']][i % 4], aw = ['#e8685a', '#4f9a8a', '#f0b34a', '#5b86b8'][(i * 3 + 1) % 4]; R(c, a, b - h, w, h, Q[0], E1); R(c, a - 1.5 * u, b - h - 3 * u, w + 3 * u, 6 * u, Q[1], E1);
    for (let j = 0; j < 3; j++) { const q = a + w * (0.12 + 0.29 * j), z = w * 0.18; R(c, q, b - h + 12 * u, z, 19 * u, '#d9eef7', E1, 1.3); c.fillStyle = '#fff'; c.fillRect(q - 1.5, b - h + 31 * u, z + 3, 2.4 * u); }
    R(c, a + w * 0.08, b - 35 * u, w * 0.5, 27 * u, '#cfe8f3', E1, 1.3); R(c, a + w * 0.68, b - 38 * u, w * 0.2, 38 * u, Q[1], E1, 1.3); R(c, a + w * 0.71, b - 34 * u, w * 0.14, 15 * u, '#d9eef7', E1, 1.1);
    const s = 7; for (let j = 0; j < s; j++) poly(c, [[a + w * (0.04 + 0.92 * j / s), b - 50 * u], [a + w * (0.04 + 0.92 * (j + 1) / s), b - 50 * u], [a + w * (0.01 + 0.98 * (j + 1) / s), b - 39 * u], [a + w * (0.01 + 0.98 * (j + 0.5) / s), b - 35 * u, a + w * (0.01 + 0.98 * j / s), b - 39 * u]], j % 2 ? '#fffaf0' : aw, E1, 1.1);
  }
  function lamp(c, a, b, u) { R(c, a - 1.4 * u, b - 88 * u, 2.8 * u, 88 * u, '#5f7082', '#45566a', 1); poly(c, [[a - 1 * u, b - 88 * u], [a + 4 * u, b - 98 * u, a + 17 * u, b - 95 * u], [a + 17 * u, b - 92 * u], [a + 5 * u, b - 94 * u, a + 1.4 * u, b - 86 * u]], '#5f7082', '#45566a', 1); poly(c, [[a + 11 * u, b - 94 * u], [a + 23 * u, b - 94 * u], [a + 21 * u, b - 90 * u], [a + 13 * u, b - 90 * u]], '#fff3c0', '#45566a', 1); }
  function house(c, a, b, w, i, u) { const h = 44 * u, q = ['#f0dcb4', '#cfe0e6', '#e9c3b2', '#d8dfc3'][i % 4], t = ['#b8604e', '#5f7f96', '#7b6a86', '#a86f4b'][i % 4]; R(c, a, b - h, w, h, q, E1); poly(c, [[a - 6 * u, b - h + 2 * u], [a + w * 0.5, b - h - 32 * u], [a + w + 6 * u, b - h + 2 * u]], t, E1); R(c, a + w * 0.41, b - 26 * u, w * 0.18, 26 * u, t, E1, 1.2); for (const z of [0.12, 0.69]) { R(c, a + w * z, b - 30 * u, w * 0.19, 16 * u, '#d9eef7', E1, 1.3); c.strokeStyle = E1; c.lineWidth = 1; c.beginPath(); c.moveTo(a + w * (z + 0.095), b - 30 * u); c.lineTo(a + w * (z + 0.095), b - 14 * u); c.stroke(); } c.beginPath(); c.arc(a + w * 0.5, b - h - 11 * u, 5.5 * u, 0, TAU); c.fillStyle = '#d9eef7'; c.fill(); c.strokeStyle = E1; c.lineWidth = 1.3; c.stroke(); }
  function truck(c, a, b, u) { /* the poutine truck where he had lunch */ rr(c, a, b - 66 * u, 118 * u, 54 * u, 6 * u); c.fillStyle = '#e8685a'; c.fill(); c.strokeStyle = E1; c.lineWidth = 1.7; c.stroke(); poly(c, [[a + 118 * u, b - 56 * u], [a + 136 * u, b - 54 * u, a + 142 * u, b - 34 * u], [a + 146 * u, b - 30 * u], [a + 146 * u, b - 12 * u], [a + 118 * u, b - 12 * u]], '#d65a4c', E1, 1.7); poly(c, [[a + 123 * u, b - 50 * u], [a + 133 * u, b - 48 * u, a + 137 * u, b - 34 * u], [a + 123 * u, b - 34 * u]], '#d9eef7', E1, 1.3); R(c, a + 14 * u, b - 52 * u, 62 * u, 22 * u, '#5a4335', E1); R(c, a + 11 * u, b - 30 * u, 68 * u, 4 * u, '#f3dcae', E1, 1.2); for (let j = 0; j < 6; j++) poly(c, [[a + (12 + 11 * j) * u, b - 60 * u], [a + (23 + 11 * j) * u, b - 60 * u], [a + (23 + 11 * j) * u, b - 50 * u], [a + (17.5 + 11 * j) * u, b - 46 * u, a + (12 + 11 * j) * u, b - 50 * u]], j % 2 ? '#fffaf0' : '#f0b34a', E1, 1.1);
    R(c, a + 12 * u, b - 25 * u, 66 * u, 11 * u, '#fffaf0', E1, 1.2); txt(c, 'POUTINE', a + 45 * u, b - 19 * u, { a: 'center', s: 9.4 * u, w: 800, c: '#a83a2c' }); for (const z of [24, 122]) { c.beginPath(); c.arc(a + z * u, b - 10 * u, 10 * u, 0, TAU); c.fillStyle = '#39465a'; c.fill(); c.strokeStyle = E1; c.lineWidth = 1.5; c.stroke(); c.beginPath(); c.arc(a + z * u, b - 10 * u, 4.6 * u, 0, TAU); c.fillStyle = '#dfe6ee'; c.fill(); } }
  function near(c, W, b, u, n) {
    if (n === 0 || n === 3) { let a = 0; const m = Math.round(W / (112 * u)), w = W / m; for (let i = 0; i < m; i++, a += w) { if (n === 3 && i % 3 === 1) { tree(c, a + 12 * u, b, 66 * u); truck(c, a + 22 * u, b, u * 0.84); i++; a += w; tree(c, a + w * 0.62, b, 74 * u); lamp(c, a + w * 0.3, b, u); } else { shop(c, a + 3 * u, b, w - 16 * u, (84 + 22 * rand(i + 5)) * u, i, u); lamp(c, a + w - 7 * u, b, u); } } }
    else if (n === 1) { const m = Math.round(W / (46 * u)); for (let i = 0; i < m; i++) if (i % 9 < 5) tree(c, (i + 0.5) * W / m, b - 8 * u, (44 + 26 * rand(i)) * u); /* a road sign, then the guard rail */
      for (const [z, t] of [[W * 0.3, ['OTTAWA', 'KANATA']], [W * 0.8, ['COFFEE', 'NEXT EXIT']]]) { for (const q of [14, 86]) R(c, z + q * u, b - 60 * u, 4 * u, 60 * u, '#8b98a9', E1, 1.2); rr(c, z, b - 104 * u, 104 * u, 50 * u, 4 * u); c.fillStyle = '#2f7d5b'; c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2.4; c.stroke(); t.forEach((s, i) => txt(c, s, z + 52 * u, b - (90 - 21 * i) * u, { a: 'center', s: 14 * u, w: 800, c: '#fff' })); }
      for (let i = 0; i < W; i += 40 * u) R(c, i + 6 * u, b - 19 * u, 4 * u, 19 * u, '#8b98a9', E1, 1); R(c, -4, b - 23 * u, W + 8, 9 * u, '#cfd7e0', E1, 1.4); c.strokeStyle = '#9aa7b6'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(0, b - 18.5 * u); c.lineTo(W, b - 18.5 * u); c.stroke(); }
    else { const m = Math.round(W / (150 * u)), w = W / m; for (let i = 0; i < m; i++) { house(c, i * w + 10 * u, b - 2 * u, 84 * u, i, u); tree(c, i * w + 122 * u, b - 2 * u, (58 + 18 * rand(i)) * u); } for (let i = 0; i < W; i += 9.375 * u) if ((i / u) % 150 > 98) { poly(c, [[i, b], [i, b - 17 * u], [i + 3 * u, b - 21 * u], [i + 6 * u, b - 17 * u], [i + 6 * u, b]], '#fffaf0', '#9aa7b6', 1); } }
  }
  function street(x, W, top, gy, H, k, n, move) {
    const S = SKY[n], u = k / 1.75, h = gy - top, W2 = W * 1.6; S.forEach((q, i) => { x.fillStyle = q; x.fillRect(0, top + h * i / S.length, W, h / S.length + 1); });
    const layer = (name, tall, y, paint, off) => { const s = Game.sheet(x, name, [n, W, k.toFixed(3)].join(), W2, tall, paint), d = ((off % W2) + W2) % W2; x.drawImage(s, -d, y, W2, tall); if (d > W2 - W) x.drawImage(s, W2 - d, y, W2, tall); };
    layer('bagsky', 60, top, c => { for (const [i, j, s] of [[0.08, 24, 0.62], [0.36, 34, 0.5], [0.62, 22, 0.68], [0.88, 36, 0.52]]) cloud(c, W2 * i, j, s * clamp(u, 0.6, 1.1)); }, move * k * 0.04);
    layer('bagfar', h, top, c => far(c, W2, h - 6 * u, u, n), move * k * 0.16);
    const b = 15 * k; x.fillStyle = ['#c9c6bd', '#9cc28a', '#a3c78f', '#cbc2b3'][n]; x.fillRect(0, gy - b, W, b + 2); /* sidewalk or grass */
    layer('bagnear', h, top, c => near(c, W2, h - b + 3 * u, u, n), move * k * 0.55);
    x.fillStyle = ['#a8a59c', '#7fa86f', '#86ad75', '#a89f90'][n]; x.fillRect(0, gy - 3.4 * k, W, 3.4 * k); x.fillStyle = ['#6d7480', '#666d78', '#747a84', '#6c6f78'][n]; x.fillRect(0, gy - 0.6 * k, W, H - gy + k); line(x, [[0, gy - 0.6 * k], [W, gy - 0.6 * k]], '#4d545f', 1.6);
  }

  /* ---------- little things */
  function cup(x, a, b, k, tilt, full = 1) { x.save(); x.translate(a, b); x.rotate(tilt); x.scale(k, k); const P = (d, q, w) => { const p = Game.path(d); if (q) { x.fillStyle = q; x.fill(p); } x.strokeStyle = INK; x.lineWidth = w; x.lineJoin = x.lineCap = 'round'; x.stroke(p); }; P('M-3.6 0L-4.600-10.500H4.600L3.600 0Z', '#fff', 1.1); P('M-4.200-7.600H4.200L3.800-3H-3.800Z', '#b0713e', 0.8); if (full) P('M-5.200-13H5.200V-10.200H-5.200Z', '#7b4a28', 1); x.restore(); }
  function star(x, a, b, r, q = '#ffd23a', lw = 1.6, turn = 0) { x.beginPath(); for (let i = 0; i < 10; i++) { const g = -Math.PI / 2 + turn + i * Math.PI / 5, z = i % 2 ? r * 0.46 : r; x.lineTo(a + z * Math.cos(g), b + z * Math.sin(g)); } x.closePath(); x.lineJoin = 'round'; x.strokeStyle = INK; x.lineWidth = lw * 2; x.stroke(); x.fillStyle = q; x.fill(); }
  /* a comic burst with one word in it */
  function burst(x, a, b, w, t, q, grow) { const s = ease(grow / 0.16) * (1 + 0.12 * Math.sin(Math.min(1, grow / 0.3) * Math.PI)); if (s <= 0.02) return; x.save(); x.translate(a, b); x.rotate(-0.09); x.scale(s, s); const n = 13, h = w * 0.36; x.beginPath(); for (let i = 0; i < 2 * n; i++) { const g = i * Math.PI / n, z = i % 2 ? 0.76 : 1.02 + 0.16 * rand(i + 2); x.lineTo(Math.cos(g) * w * 0.5 * z, Math.sin(g) * h * z); } x.closePath(); x.lineJoin = 'round'; x.fillStyle = q; x.fill(); x.strokeStyle = INK; x.lineWidth = 2.4; x.stroke(); let z = 40; z *= w * 0.62 / width(x, t, z, 900); txt(x, t, 0, 1, { a: 'center', s: z, w: 900, c: INK }); x.restore(); }
  const drop = (p, a, b, r) => { const [u, v] = p.P(a, b); x2(p.x, u, v, r * p.k); }, x2 = (x, u, v, r) => { x.beginPath(); x.arc(u, v, Math.max(1.3, r), 0, TAU); x.fillStyle = '#8a5630'; x.fill(); x.strokeStyle = INK; x.lineWidth = 1; x.stroke(); };
  function puffs(p, a, b, t, n, seed, spread, col = '#fff') { for (let i = 0; i < n; i++) { const g = rand(seed + i) * TAU, q = t * (0.6 + 0.6 * rand(seed + i + 20)); if (q > 1 || q <= 0) continue; const z = spread * Math.sqrt(q); p.x.save(); p.x.globalAlpha = (1 - q) * 0.85; p.ball(a + z * Math.cos(g), b + z * Math.sin(g) * 0.7 + 6 * q, 2.5 + 5 * q, col, null); p.x.restore(); } }

  /* ---------- how his body moves. His chest goes exactly where the physics puts it while the bag stops him. Everything else hangs on it by springs, as the parts of the
     dummy in the simulation do: his chest leans over his lap belt, then his head tips, his arms fly forward, his feet lift. Then the bag and the belt push him back and he settles.
     Worked out once for each try, in small steps of film time, so it is the same on every screen. u: film seconds since he touched the bag.
     calm (less motion asked for on the device): the same places, with no overshoot, no fling and no wobble */
  const STEP = 1 / 240, BEFORE = FOLD + 0.4, AFTER = 4.5;
  function film(q, r, car) {
    const tiny = car.tiny;
    const calm = Kit.reduce, E = q.end * SLOW, room = r.d * 100, V = 100 * r.v / SLOW, n = Math.ceil((BEFORE + E + AFTER) / STEP) + 1, keys = ['c', 'lean', 'nod', 'hx', 'hy', 'fx', 'fy', 'kx', 'ky', 'hop', 'jelly', 'puff'], K = {}; keys.forEach(k => { K[k] = new Float32Array(n); });
    const G0 = q.F / r.m / 9.81, hard = clamp(G0 / 45, 0, 1.5), soft = q.wheel, wait = soft ? 0.45 : 0.05 + 0.12 * (1 - Math.min(1, hard)), dip = calm ? 0 : 3.2 * clamp((40 - room) / 11, 0.3, 1), lag = Math.min(FOLD, 2 * dip / V);
    /* a spring: w how quick, z how soon it stops swinging */
    const sp = (s, goal, w, z) => { if (calm) { w = Math.min(w, 11); z = 1; } s[1] += (w * w * (goal - s[0]) - 2 * z * w * s[1]) * STEP; s[0] += s[1] * STEP; return s[0]; };
    const c = [0, 0], L0 = restLean(room), sin0 = Math.sin(L0 * Math.PI / 180), lean = [L0, 0], nod = [0, 0], hx = [NEAR[0], 0], hy = [NEAR[1], 0], fx = [FAR[0], 0], fy = [FAR[1], 0], kx = [0, 0], ky = [0, 0], hop = [0, 0], jelly = [0, 0], puff = [0, 0];
    let was = 0, vel = 0, flung = false, let0 = false;
    for (let i = 0; i < n; i++) {
      const u = i * STEP - BEFORE, push = u >= 0 && u < E, over = u >= E, hit = u >= -FOLD, wheel = push && soft && u > q.tw * SLOW;
      /* chest: he braces against his seat, the car stops and he doesn't, the physics stops him, and then he is pushed back into his seat */
      if (u < 0) c[0] = hit ? -dip + (u > -lag ? V / lag * (u + lag) ** 2 / 2 : 0) : -dip * ease((u + BEFORE) / 0.3);
      else if (push) c[0] = 100 * at(q, r, u / SLOW).s; else { if (!let0) { let0 = true; c[0] = 100 * (q.s + (soft ? PAD : 0)); c[1] = 0; } if (u - E > wait) sp(c, 0, c[0] < 0 ? 19 : soft ? 5.5 : 7 + 2 * Math.min(1, hard), c[0] < 0 ? 0.5 : 0.5); }
      if (lag === 0 && u < 0) c[0] = 0;
      const C = c[0], v = i ? (C - was) / STEP : 0, acc = i > 1 ? (v - vel) / STEP : 0; was = C; vel = v;
      /* his lap belt holds his hips, so his chest tips over them first; after that all of him slides */
      const tip = Math.asin(clamp(C / CHESTY * 0.86 + sin0, sin0 - 0.07, soft ? mix(0.44, tiny ? 0.35 : 0.28, ease((C - room * 0.55) / (room * 0.45))) : 0.44)) * 180 / Math.PI; sp(lean, tip + (push && !wheel ? 3 * hard : 0), 26, 0.62);
      /* his head is thrown forward while he is stopped, then swings back and bobs. A dizzy sway is added in the scene */
      sp(nod, push ? wheel ? 0.12 : 0.16 + 0.34 * hard : over && u - E < wait ? soft ? 0.1 : 0.2 * hard : hit && !push && !over ? -0.05 : clamp(-v * 0.0032, -0.12, 0.3), push ? 17 + 9 * Math.min(1, hard) : 13, 0.3); nod[0] = clamp(nod[0], -0.32, 0.62);
      /* hands: the bag knocks them off the wheel, they fly out in front, then they drop and bounce on his knees */
      const ch = -room + C, lap = knees(car, ch, L0), late = over ? u - E - wait - 0.1 : -1, low = ease((C - 6) / 16); /* deep in the bag his hands are lower, in front of his chest, clear of his face */
      if (!flung && u > -FOLD * 0.45) { flung = true; if (!calm) { hy[1] = 150; fy[1] = 170; hx[1] = -70; fx[1] = -40; } }
      const H = !flung ? [...NEAR, ...FAR] : late > 0 ? lap : [Math.min(9, ch + 43), mix(103, 79, low), Math.min(11, ch + 47), mix(110, 84, low)], w = late > 0 ? 8.5 : 15, z = late > 0 ? 0.5 : 0.42; sp(hx, H[0], w, z + 0.2); sp(hy, H[1], w, z); sp(fx, H[2], w * 0.93, z + 0.2); sp(fy, H[3], w * 0.93, z);
      hx[0] = Math.min(hx[0], 10); fx[0] = Math.min(fx[0], 12.5); hy[0] = Math.min(hy[0], 114); fy[0] = Math.min(fy[0], 117); for (const [s, lo] of [[hy, Math.min(lap[1], 84) - 1.5], [fy, Math.min(lap[3], 86) - 1.5]]) if (s[0] < lo) { s[0] = lo; s[1] = Math.abs(s[1]) * 0.35; }
      /* feet and seat */
      sp(ky, push && !calm ? 3 + 5 * Math.min(1.2, hard) : 0, 15, 0.4); if (ky[0] < 0) { ky[0] = 0; ky[1] = Math.abs(ky[1]) * 0.35; } sp(kx, push && !calm ? tiny ? 1.5 : 3 : 0, 14, 0.6);
      sp(hop, push && !calm ? 2.2 * Math.min(1, hard) : 0, 16, 0.32); hop[0] = clamp(hop[0], -1.6, 4);
      sp(jelly, 0, 21, 0.13); if (r.lunch && !calm) jelly[1] -= clamp(acc, -900, 900) * 0.06 * STEP * 4; jelly[0] = clamp(jelly[0], -2.2, 2.6);
      /* the bag's skin: it shoots out a little too far, and shakes when he hits it and when he leaves it */
      sp(puff, u > -FOLD * 0.85 ? 1 : 0, 24, 0.28); if (!calm && Math.abs(u) < STEP / 2) puff[1] += 2.5 + 2 * Math.min(1, hard);
      const now = { c: C, lean: lean[0], nod: nod[0], hx: hx[0], hy: hy[0], fx: fx[0], fy: fy[0], kx: kx[0], ky: ky[0], hop: hop[0], jelly: jelly[0], puff: puff[0] }; for (const k of keys) K[k][i] = now[k];
    }
    return u => { const a = clamp((u + BEFORE) / STEP, 0, n - 1.001), i = Math.floor(a), o = {}; for (const k of keys) o[k] = mix(K[k][i], K[k][i + 1], a - i); return o; };
  }
  const still = room => ({ c: 0, lean: restLean(room), nod: 0, hx: NEAR[0], hy: NEAR[1], fx: FAR[0], fy: FAR[1], kx: 0, ky: 0, hop: 0, jelly: 0, puff: 0 });
  /* his hands on his thighs, near the knees, for a chest at ch: [near x, y, far x, y] */
  const knees = (car, ch, L0) => { const h = hipAt(car, ch, L0 * Math.PI / 180), a = [heel(car, h[0]), 33], n = joint(h, a, LEG, LEG, 1), g = Math.atan2(n[1] - h[1], n[0] - h[0]), x = mix(h[0], n[0], 0.74) - 7.2 * Math.sin(g), y = mix(h[1], n[1], 0.74) + 7.2 * Math.cos(g); return [x, y, x + 5, y + 1.5]; };

  /* ---------- the scene. S: { x, W, top, H (of the scene), n, r, drive (cm still to go), fold, s (cm he has moved), g (bag), t... } */
  function scene(x, W, top, h, nar, now) {
    const r = G.r, c = carOf(G.n), q = G.run, room = r.d * 100, foot = nar ? 26 : 34, gy = top + h - foot, wide = nar ? 384 : 430, k = Math.min(W / wide, (h - foot - (nar ? 10 : 14)) / (c.roof + 6)), ox = W * (nar ? 0.55 : 0.53), speed = 100 * r.v / 5, all = speed * DRIVE;
    let gone = 0, fold = 0, st = { s: 0, v: r.v, F: 0 }, tt = 0, end = -1;
    if (G.st === 'drive') { const t = G.t; gone = Math.min(t, DRIVE) * speed; fold = clamp((t - DRIVE) / FOLD, 0, 1); fold = fold * (2 - fold); } else if (G.st === 'stop') { gone = all; fold = 1; tt = G.t; st = at(q, r, tt); } else if (G.st === 'over') { gone = all; fold = 1; end = G.end; st = at(q, r, q.end); }
    const move = gone + c.fold * fold, p = pen(x, ox, gy, k), crashed = fold > 0, over = end >= 0, kind = G.kind, bad = kind === 'stiff', soft = kind === 'soft';
    x.save(); x.beginPath(); x.rect(0, top, W, h); x.clip(); street(x, W, top, gy, top + h, k, G.n, move);
    /* white dashes on the road */
    { const gap = 74, d = ((move % gap) + gap) % gap; for (let a = -ox / k - gap - d; a < (W - ox) / k + gap; a += gap) { x.fillStyle = '#e9edf2'; x.fillRect(ox + a * k, gy + foot * 0.8, 34 * k, Math.max(2, 2 * k)); } }
    if (G.st !== 'set') wall(p, c.nose + (all - gone) - c.fold * fold, G.n);
    { const [a, b] = p.P((c.rear + c.nose) / 2, -1); x.fillStyle = 'rgba(20,32,46,.28)'; x.beginPath(); x.ellipse(a, b, (c.nose - c.rear) / 2 * k, 3.4 * k, 0, 0, TAU); x.fill(); }
    /* where every part of him is at this moment of the film */
    const u = G.st === 'drive' ? G.t - DRIVE - FOLD : G.st === 'stop' ? tt * SLOW : over ? q.end * SLOW + end : -99, B = q && G.st !== 'set' ? (q.film = q.film || film(q, r, c))(u) : still(room);
    const back = over ? ease((end - (soft ? 0.45 : 0.15)) / 0.6) : 0, cm = st.s * 100, jig = G.st === 'drive' && !fold && !Kit.reduce ? Math.sin(now * 31) * 0.35 : 0, push = Math.max(0, cm - room), ch = -room + B.c, lean = B.lean;
    const g = clamp(fold * 1.15, 0, 1), slack = over ? ease((end - (soft ? 0.5 : 0.3)) / 0.8) : 0, inflated = 1 - (1 - g) ** 2;
    const mood = over ? G.won ? end < 0.3 ? 'wow' : 'smile' : end < 1.6 || bad || soft ? end < 1.7 ? 'wow' : 'flat' : 'flat' : crashed || u > -FOLD - 0.3 ? 'wow' : 'smile', knock = (bad || soft) && over ? soft ? 1 : ease(end / 0.22) : G.st === 'stop' && q.wheel && tt > q.tw ? ease((tt - q.tw) / (q.end - q.tw)) : 0, wob = (bad || soft) && over && !Kit.reduce ? 0.3 * Math.exp(-4.5 * end) * Math.sin(15 * end) : 0, dizzy = (bad || soft) && over && !Kit.reduce ? 0.07 * Math.sin(end * 3.1) * ease((end - 0.8) / 0.8) : 0;
    /* a sip, once he has passed */
    const SIPT = 2.1, sip = G.won && over ? ease((end - 1.5) / 0.6) * (1 - ease((end - 3.5) / 0.7)) : 0, hold = G.won && over ? ease((end - 0.95) / 0.5) : 0;
    p.y = 0; const lift = jig + (crashed && !Kit.reduce ? 2.6 * Math.exp(-5.5 * (u + FOLD)) * Math.abs(Math.sin(13 * (u + FOLD))) : 0); const P0 = pen(x, ox, gy - lift * k, k); P0.big = p.big;
    cabin(P0, c, room, { lunch: r.lunch });
    const L1 = restLean(room) * Math.PI / 180, o = { car: c, belt: [hipAt(c, -room, L1)[0] - 34.5 + 68 * (Math.sin(L1) + 0.105), 118 + sitY(c) - 51], room, nod: B.nod + dizzy, hop: B.hop, kick: [B.kx, B.ky], jelly: B.jelly, mood, knock, wob, lunch: r.lunch, push, tiny: c.tiny, hands: [[B.hx, B.hy], [B.fx, B.fy]] };
    const cupAt = [21, 104]; if (hold > 0) { const b0 = body(P0, ch, lean, { ...o, hands: null }), mouth = [b0.hd[0] + 14, b0.hd[1] - 8.5]; o.hands[0] = [mix(mix(o.hands[0][0], ch + 32, hold), mouth[0] - 1, sip), mix(mix(o.hands[0][1], 84, hold), mouth[1] + 1, sip)]; if (end > 1.2) o.cup = (hd) => { const [a, b] = P0.P(hd[0] + 3, hd[1] - 5); cup(x, a, b, k * 1.05, -0.75 * sip); }; }
    const him = body(P0, ch, lean, o); him.far();
    if (!(G.won && over && end > 1.2) && !((bad || soft) && over)) { const spill = kind.startsWith('near') && over ? 0.18 * Math.sin(Math.min(1, end / 0.4) * Math.PI) : 0, [a, b] = P0.P(...cupAt); cup(x, a, b, k * 1.05, spill); }
    /* his coffee lands behind him, on the dashboard */
    if (over && (bad || soft)) { const t = end, [u0, v0] = cupAt, fly = Math.min(t, 0.62), hgt = 60 * fly - 95 * fly * fly; { const [a, b] = P0.P(u0 - 5 * fly, v0 + Math.max(0, hgt)); if (t < 0.62) cup(x, a, b, k * 1.05, 2.5 * fly, 0); else { const [a2, b2] = P0.P(u0 - 3, v0 + 4); cup(x, a2, b2, k * 1.05, Math.PI / 2, 0); } }
      for (let i = 0; i < 9; i++) { const vx = -26 + 44 * rand(i + 3), vy = 38 + 34 * rand(i + 30), z = Math.min(t, 0.8 + 0.3 * rand(i)), a = u0 + vx * z, b = v0 + 8 + vy * z - 70 * z * z; if (b > v0 - 2 && t < 1.1) drop(P0, a, b, 1.5 + 1.1 * rand(i + 8)); } x.save(); x.globalAlpha = ease((t - 0.35) / 0.3); P0.shape([[u0 - 16, v0 - 0.6], [u0 - 6, v0 + 2.2, u0 + 6, v0 - 0.4], [u0 + 5, v0 - 6, u0 + 2, v0 - 7], [u0, v0 - 3, u0 - 4, v0 - 4], [u0 - 6, v0 - 13, u0 - 9, v0 - 12], [u0 - 11, v0 - 4, u0 - 16, v0 - 0.6]], '#8a5630', INK, p.e * 0.7); x.restore(); }
    steer(P0, push * 0.9, crashed);
    const face = [[Math.min(him.face - 1, 1 + push), him.brow], [ch - 0.5, 84], [ch + him.belly * 0.6 - 2, 60]], vent = mix(1.6, 5.2, clamp((q ? q.T : 0.01) / 0.2, 0, 1) ** 0.6);
    /* the bag stays on him while it pushes; when he falls back it follows him as far as its full size, shakes, and goes slack */
    if (over) { const full = [-room + 13, -room - 0.5, -room - 2], shake = Kit.reduce ? 0 : 2.4 * Math.exp(-3.2 * end) * Math.sin(17 * end); face.forEach((v, i) => { v[0] = Math.max(Math.min(v[0], 2), mix(full[i], 3 + push - (3 + push - full[i]) * 0.34, slack) + shake * (i - 1)); v[1] = mix(v[1], [96, 78, 62][i], slack); }); }
    bag(P0, inflated, face, push * 0.9, slack, vent, B.puff, G.st === 'stop' || over ? clamp((room + ch) / 40, 0, 1) : 0, mix(60, him.brow - 80, clamp((him.face + 13) / 12, 0, 1)));
    if (G.st === 'stop' && st.F) for (let i = 0; i < 5; i++) { const u = (now * 1.7 + i / 5) % 1; x.save(); x.globalAlpha = 0.7 * (1 - u); P0.ball(2 - 6 + u * 9, 106 + u * 15 + 2 * Math.sin(i * 2), 1.2 + 2.6 * u, '#eef4fa', '#b5c4d6', p.e * 0.6); x.restore(); }
    if (over && G.won) puffs(P0, 2, 100, end / 1.5, 9, 40, 20);
    him.near(); him.arm(0);
    shell(P0, c, fold, -move / c.R, 0);
    /* stars and one loud word */
    if (over && kind.startsWith('near')) { const t = end; for (let i = 0; i < 2; i++) { const z = Math.min(t, 0.55), a = cupAt[0] - 4 - (6 + 4 * i) * z, b = cupAt[1] + 10 + (22 - 8 * i) * z - 70 * z * z; if (t < 0.55) drop(P0, a, b, 1.4); } }
    if (over && (bad || soft)) { const n = 4, a = him.hd[0] + 1, b = him.hd[1] + 17, on = ease((end - 0.35) / 0.3); for (let i = 0; i < n; i++) { const w = (Kit.reduce ? 0 : now * 2.6) + i * TAU / n, z = Math.sin(w), [u, v] = P0.P(a + 17 * Math.cos(w), b - 4.6 * z); x.save(); x.globalAlpha = on; star(x, u, v, (3.6 + 0.8 * z) * k, '#ffd23a', 1.3); x.restore(); } }
    if (crashed) { const t = (u + FOLD) / 1.6; if (t < 1.4) puffs(p, c.nose - c.fold - 8, 26, t, 10, 5, 22, '#e7e3da'); }
    if (over && (bad || soft)) burst(x, ...P0.P(c.tiny ? 94 : 104, Math.min(134, (h - foot) / k - 35)), (c.tiny ? 76 : 84) * k, bad ? 'OUCH!' : 'HONK!', bad ? '#ffb347' : '#ffe15a', end);
    /* the room he has: a ruler on the road, with a mark for his chest */
    { const y = gy + (nar ? 6 : 8), hR = nar ? 6 : 8, L = ox - room * k, z = 0.05 * room * k; x.fillStyle = '#fffaf0'; x.fillRect(L, y, room * k, hR); x.fillStyle = '#f2a33c'; x.fillRect(ox - z, y, z, hR); if (G.st !== 'set') { x.fillStyle = soft || cm > room ? '#e8553f' : '#22b8f0'; x.fillRect(L, y, Math.min(cm, room) * k, hR); } x.strokeStyle = INK; x.lineWidth = 2; x.strokeRect(L, y, room * k, hR);
      line(x, [[L, y], [L, P0.P(0, 84)[1]]], 'rgba(255,255,255,.8)', 1.5, [3, 4]); line(x, [[ox, y], [ox, P0.P(0, 58)[1]]], 'rgba(255,255,255,.8)', 1.5, [3, 4]);
      const s = nar ? 13 : 15.5, t = 'd = ' + (r.cm ? f(room, 1) + ' cm' : f(r.d, 2) + ' m'); x.font = `800 ${s}px "Hanken Grotesk",system-ui,sans-serif`; tag(x, t, ox + 9 + width(x, t, s, 800) / 2, y + hR / 2 + 0.5, s); }
    /* the clock */
    if (G.st === 'stop' || over) { const s = nar ? 12.5 : 15.5, a = nar ? 9 : 16, b = gy + (nar ? 9 : 12), u = 't = ' + f((over ? q.end : tt) * 1000, 0) + ' ms'; for (const [z, w] of [[u, a], ['v = ' + f(over ? 0 : st.v, 1) + ' m/s', a + (nar ? 68 : 96)]]) { x.font = `800 ${s}px "Hanken Grotesk",system-ui,sans-serif`; tag(x, z, w + width(x, z, s, 800) / 2, b + 0.5, s); } }
    x.restore(); G.view = { k, ox, gy, room, head: him.hd, hands: o.hands, face: him.face, chest: ch, leg: him.reach[0], arm: him.reach[1], hip: him.hip, knee: him.knee, ank: him.ank, sho: him.sho, pose: o.pose, short: G.short };
  }
  /* words over the picture: a dark edge round each letter keeps them readable */
  function tag(x, t, a, b, s, c = '#fff') { x.font = `800 ${s}px "Hanken Grotesk",system-ui,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.strokeStyle = INK; x.lineWidth = 3.6; x.strokeText(Kit.minus(t), a, b); x.fillStyle = c; x.fillText(Kit.minus(t), a, b); }

  /* ---------- under the scene: what is given, and force against time */
  const KEY = '#b9c7da';
  function vec(x, a, b, px, py, s, c) { return px + Kit.sym(x, a, b, px, py, { s, c, w: 700 }); }
  const typed = () => { const v = +$('gt').value; let k = 0; while (k < 3 && Math.abs(+v.toFixed(k) - v) > 1e-9) k++; return f(v, k); };
  function givens(x, a, b, w, h, nar) {
    const r = G.r, s = nar ? 13.5 : 16.5, rows = [['m', '', 0, r.lunch ? `${f(LI)} kg + ${f(r.lunch)} kg` : f(LI) + ' kg'], ['v', 'i', 1, (r.kmh ? f(r.u, 1) + ' km/h' : f(r.v) + ' m/s') + ' [F]'], ['d', '', 1, (r.cm ? f(r.d * 100) + ' cm' : f(r.d, 2) + ' m') + ' [F]'], ['F', '', 1, 'limit = ' + f(r.F / 1000) + ' kN [B]'], ['Δt', '', 0, typed() + ' ms', 1]], rh = (h - (nar ? 8 : 14)) / rows.length;
    rows.forEach(([k, sub, v, t, hot], i) => { const y = b + (nar ? 5 : 8) + rh * (i + 0.5) + (v ? 1.5 : 0), l = a + (nar ? 9 : 16), c = hot ? '#ffd60a' : KEY; const z = v ? vec(x, k, sub, l, y, s, c) : l + txt(x, k, l, y, { s, w: 700, c }); let u = s; const room = a + w - z - 14, full = (k !== 'F' ? '= ' : '') + t; while (u > 10 && width(x, full, u, 800) > room) u -= 0.5; txt(x, full, z + 5, y, { s: u, w: 800, c: hot ? '#ffd60a' : '#fff' }); });
    /* the bag to choose: a bigger hole lets the gas out faster and stops him more slowly */
  }
  const TMAX = [150, 90, 120, 120];
  function graph(x, a, b, w, h, nar) {
    const r = G.r, q = G.run, Tm = TMAX[G.n], Fm = r.F / 1000, Ft = Fm * 1.62, s = nar ? 11.5 : 13, L = a + (nar ? 46 : 62), Rr = a + w - (nar ? 10 : 16), B = b + h - (nar ? 19 : 24), Tp = b + (nar ? 23 : 30), px = t => L + t * 1000 / Tm * (Rr - L), py = F => B - Math.min(F / 1000, Ft) / Ft * (B - Tp), stp = Kit.step(Ft, 4);
    /* bar: the force now */
    const bw = nar ? 11 : 15, bx = L - bw - 1; x.fillStyle = '#1b2942'; x.fillRect(L, Tp, Rr - L, B - Tp);
    for (let v = 0; v < Ft; v += stp) { const y = py(v * 1000); line(x, [[L, y], [Rr, y]], 'rgba(160,185,225,.16)', 1); txt(x, f(v, stp < 1 ? 1 : 0), bx - 5, y, { a: 'right', s, c: '#a9b7cb', w: 600 }); } const ts = nar ? Tm / 3 : Tm / 6; for (let t = 0; t <= Tm + 0.1; t += ts) { if (t && px(t / 1000) > Rr - (nar ? 34 : 44)) continue; txt(x, f(t, 0), px(t / 1000), B + (nar ? 10 : 12), { a: 'center', s, c: '#a9b7cb', w: 600 }); } txt(x, 't (ms)', Rr, B + (nar ? 10 : 12), { a: 'right', s, c: '#a9b7cb', w: 700 });
    { const z = Kit.sym(x, 'F', '', a + (nar ? 8 : 14), b + (nar ? 12 : 16), { s: nar ? 13 : 15.5, c: '#fff' }); txt(x, w < 205 ? ' avg. (kN)' : ' average (kN)', a + (nar ? 9 : 15) + z, b + (nar ? 12 : 16), { s: nar ? 12.5 : 14.5, w: 700, c: '#fff' }); }
    const run = (c, t1, fill, edge, dash) => { const parts = c.wheel ? [[0, c.tw, c.F], [c.tw, c.end, c.Fw]] : [[0, c.end, c.F]]; for (const [u, v, F] of parts) { const z = Math.min(v, t1); if (z <= u) continue; const X = px(u), Y = py(F), wd = Math.max(1.5, px(z) - X); if (fill) { x.fillStyle = F > r.F ? 'rgba(255,90,106,.5)' : 'rgba(34,184,240,.42)'; x.fillRect(X, Y, wd, B - Y); } x.save(); x.beginPath(); x.rect(L, Tp - 2, Rr - L, B - Tp + 3); x.clip(); line(x, [[X, B], [X, Y], [X + wd, Y], [X + wd, B]], edge || (F > r.F ? '#ff7a86' : '#6fd3ff'), fill ? 2.4 : 1.6, dash); x.restore();
        if (F / 1000 > Ft && fill) { /* off the top of the graph */ const m = X + wd / 2; const z = Math.min(6, wd * 0.36); line(x, [[m - z, Tp + 5 + z], [m, Tp + 5], [m + z, Tp + 5 + z]], '#fff', 2.2); line(x, [[m, Tp + 6], [m, Tp + 9 + 2.4 * z]], '#fff', 2.2); } } };
    G.past.slice(-4).forEach(c => { if (c !== q) run(c, 9, 0, 'rgba(214,226,243,.6)', [4, 4]); });
    const now = G.st === 'stop' ? G.t : G.st === 'over' ? 9 : 0; if (q && now) run(q, now, 1);
    /* the red line, and the orange strip that is too close to it */
    { const y = py(r.F), z = py(r.F * 0.95); x.fillStyle = '#f2a33c'; x.fillRect(bx, y, Rr - bx, z - y); line(x, [[bx - 2, y - 1], [Rr, y - 1]], '#ff4d5e', 2); { const t = (nar ? 'ouch ' : 'ouch line ') + f(Fm) + ' kN', s = nar ? 12 : 14; 
      /* the words stand where no tall rectangle, now or from an earlier try, runs through them: right, then left, and else not at all, since the card has the number too */
      const w = width(x, t, s, 800), tall = [...G.past, ...(q && G.st === 'stop' ? [q] : [])].flatMap(c => c.wheel ? [[c.tw, c.end, c.Fw]] : [[0, c.end, c.F]]).filter(c => c[2] > r.F * 0.98).map(c => [px(c[0]) - 3, px(c[1]) + 3]), at0 = [Rr - 4 - w, L + 5].find(l => tall.every(c => c[1] < l || c[0] > l + w));
      if (at0) tag(x, t, at0 + w / 2, y - (nar ? 9 : 11), s, '#ff9aa4'); } }
    { const F = G.st === 'stop' ? at(q, r, G.t).F : G.st === 'over' ? Math.max(q.F, q.Fw) : 0, y = py(F); x.fillStyle = '#26364f'; x.fillRect(bx, Tp, bw, B - Tp); if (F) { x.fillStyle = F > r.F ? '#ff5a6a' : F > r.F * 0.95 * 1.006 ? '#f2a33c' : '#3ddc84'; x.fillRect(bx, y, bw, B - y); } { const y1 = py(r.F); x.fillStyle = '#f2a33c'; x.globalAlpha = F > r.F * 0.95 ? 0 : 1; x.fillRect(bx, y1, bw, py(r.F * 0.95) - y1); x.globalAlpha = 1; line(x, [[bx - 2, y1 - 1], [bx + bw, y1 - 1]], '#ff4d5e', 2); } x.strokeStyle = '#7f90aa'; x.lineWidth = 1.2; x.strokeRect(bx, Tp, bw, B - Tp); }
    line(x, [[L, B], [Rr, B]], '#8a9ab5', 1.5);
    if (G.st === 'over') { const t = 'area = ' + f(q.J, 0) + ' N·s', z = nar ? 12.5 : 14.5; txt(x, t, Rr, b + (nar ? 12 : 16), { a: 'right', s: z, w: 800, c: '#6fd3ff' }); }
  }

  /* ---------- one picture */
  function draw(dt, now) {
    if (!G.r) start(G.n); const { x, W, H, nar } = fit($('view'), 0.66, 1, 590), r = G.r;
    if (G.st === 'drive') { G.t += dt; if (G.t >= DRIVE + FOLD) { G.st = 'stop'; G.t = 0; Game.say('The bag is full. Now it stops him...'); } } else if (G.st === 'stop') { G.t += dt / SLOW; if (G.t >= G.run.end) { G.t = G.run.end; verdict(); } } else if (G.st === 'over') G.end += dt;
    sounds();
    const strip = nar ? 40 : 38, low = nar ? 142 : clamp(H * 0.345, 158, 196), sh = H - strip - low; x.fillStyle = '#0b1322'; x.fillRect(0, 0, W, H); scene(x, W, strip, sh, nar, now); Game.banner(x, W, nar, strip);
    const y = strip + sh, m = nar ? 6 : 10, gw = nar ? Math.round(W * 0.385) : Math.round(clamp(W * 0.31, 236, 300)); line(x, [[0, y], [W, y]], INK, 3); for (const [a, w] of [[m, gw], [m * 2 + gw, W - gw - 3 * m]]) { rr(x, a, y + m, w, low - 2 * m, 10); x.fillStyle = '#121d30'; x.fill(); x.strokeStyle = '#2c3d58'; x.lineWidth = 1.4; x.stroke(); }
    givens(x, m, y + m, gw, low - 2 * m, nar); graph(x, m * 2 + gw, y + m, W - gw - 3 * m, low - 2 * m, nar);
    const busy = G.st === 'drive' || G.st === 'stop', over = G.st === 'over'; $('gto').textContent = typed() + ' ms'; $('gt').disabled = busy || over; $('ggo').disabled = $('gnew').disabled = busy; set($('ggo'), over ? G.won ? G.n === 3 ? 'Start over' : 'Next level' : 'Try again' : 'Crash!'); $('gnew').hidden = over && G.won; document.querySelectorAll('#gseg button').forEach(b => { b.disabled = busy; });
    readings(over);
  }
  function readings(over) {
    const r = G.r, q = G.run, V = s => `<span class="v">${s}</span>`, h = over ? `<div class="tiles">${[[`Impulse on him ${V('J')}`, unit(f(q.J, 0), 'N·s') + ' [B]'], [q.wheel ? `Average force ${V('F')}, airbag` : `Average force ${V('F')}`, unit(f(q.F / 1000), 'kN') + ' [B]'], ['He moved', q.wheel ? 'into the wheel' : unit(r.cm ? f(q.s * 100) : f(q.s, 3), r.cm ? 'cm' : 'm') + ' [F]'], q.wheel ? [`Average force ${V('F')}, wheel`, unit(f(q.Fw / 1000), 'kN') + ' [B]'] : ['Room left', unit(r.cm ? f((r.d - q.s) * 100) : f(r.d - q.s, 3), r.cm ? 'cm' : 'm')]].map(([k, v]) => `<div class="tile"><span>${k}</span><b>${v}</b></div>`).join('')}</div>` : ''; const e = $('gout'); if (e._h !== h) e.innerHTML = e._h = h;
  }
  /* real seconds until each thing is seen. The horn is a car's: two notes, higher than the ferry's */
  function sounds() {
    const q = G.run, r = G.r; if (!q || G.st === 'set') return; const v = r.v / 12, due = G.st === 'drive' ? DRIVE - G.t : -9, bagAt = G.st === 'drive' ? DRIVE + FOLD - G.t : G.st === 'stop' ? -G.t * SLOW : -99;
    if (G.st === 'drive' && due > 0.12) Sfx.hold('car', 0.55, 0.9 + v * 0.25); if (G.st === 'drive') { Sfx.soon('b', 'bang', due, { k: clamp(v, 0.4, 1) }); Sfx.soon('c', 'crunch', due + 0.02, { k: clamp(v, 0.4, 1) }); Sfx.soon('p', 'puff', due + 0.12, { k: 0.8 }); }
    if (bagAt > -9) { if (q.F > r.F) Sfx.soon('w', 'smack', bagAt, { k: 0.7 }); else Sfx.soon('w', 'whump', bagAt, { k: 0.6 }); if (q.wheel) Sfx.soon('h', 'horn', bagAt + q.tw * SLOW, { k: 0.8, rate: 2.15 }); }
    if (G.st === 'over' && G.won) Sfx.soon('s', 'sip', 2.1 - G.end, { k: 0.8 });
  }

  function setup() {
    Sfx.use('car', 'bang', 'crunch', 'puff', 'whump', 'smack', 'horn', 'sip');
    $('gt').addEventListener('input', () => { if (G.r && G.st === 'over' && !G.won) ready(); }); $('ggo').onclick = go; $('gnew').onclick = () => { Sfx.cut(); start(G.n); }; document.querySelectorAll('#gseg button').forEach(b => { b.onclick = () => start(+b.dataset.v); });
    start(0); Game.setup({ canvas: 'view', aria: 'Mr. Li in a small car with the door off, a ruler from his chest to the steering wheel, a card with his mass, speed, room and the force limit, and a graph of force against time.', draw, leave() { Sfx.cut(); if (G.st !== 'set') ready(); } });
    document.querySelectorAll('#gview button').forEach(b => b.addEventListener('click', () => Sfx.cut()));
  }
  return { G, setup, deal, crash, at, judge, slips, short, long, draw, go, start, ready, LI, PLAN };
})();
