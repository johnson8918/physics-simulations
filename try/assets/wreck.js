/* The physics of Wrecking Ball. Nothing here draws. Metres, seconds, kilograms, g = 9.81 m/s².
   The ball is a pendulum of length L from the tip of the crane to its centre, and it hangs LOW metres above the ground. Angles are from the vertical, plus to the right.
   Five jobs. answer(r): the exact answer. fire(r, a): what happens with the answer a. slips(r): what common mistakes give. deal(n, rnd, old): fresh numbers.
   0  the ball must hit a wall at the speed v: how high is it pulled back?        h = v²/2g
   1  a belt carries blocks past the lowest point: how long to wait?              t = d/u - T/4, with T from a number of timed swings
   2  the crane rocks the top of the cable a little: at what frequency?            f = 1/T, resonance
   3  the ball breaks a wall, which takes E joules, and must still rise by H       h = H + E/mg
   4  a truck shakes three towers and only the red one may fall                    f = 10/storeys, the rule of the page's simulation */
const Wreck = (() => {
  const g = 9.81, S = 2.2, LOW = 1.21, BALL = 0.66, FAST = 1.06, EARLY = 0.985, HIT = 0.7, NEAR = 0.05, BLOCK = 0.924, SIDE = 1.144, GAP = 3.08, ROCK = 0.22, ROCKS = 8, DAMP = 0.004, SHORT = 0.08, FACE = 0.06, OVER = 0.13, ZETA = 0.04, FALL = 8;
  const angle = (L, h) => Math.acos(1 - h / L), speed = h => Math.sqrt(2 * g * h);
  /* S: the game draws S metres as one unit */
  /* the exact period for a swing that starts from rest at the angle a (by the arithmetic-geometric mean) */
  function period(L, a) { let p = 1, q = Math.cos(a / 2); for (let i = 0; i < 20; i++) [p, q] = [(p + q) / 2, Math.sqrt(p * q)]; return 2 * Math.PI * Math.sqrt(L / g) / p; }
  /* job 2: does the ball touch a block whose middle is e metres above its lowest point? The ball swings in from the left; the hoist's middle is SIDE metres to the right of that point, a block is BLOCK metres wide and high.
     Goes along the path up to the hoist's chain, which stops the ball, and gives how far to the right the ball is when it touches the block (or comes within NEAR of it), or -1 */
  function meets(L, e) { for (let x = -0.1; x < SIDE - BALL; x += 0.004) { const y = L - Math.sqrt(L * L - x * x), dx = Math.max(0, Math.abs(SIDE - x) - BLOCK / 2), dy = Math.max(0, Math.abs(e - y) - BLOCK / 2); if (Math.hypot(dx, dy) <= BALL + NEAR) return x; } return -1; }
  /* job 4: how far to the right the ball is when its middle is z metres above its lowest point. The second block's side stands where the ball touches it at H - FACE */
  const reach = (L, z) => Math.sqrt(L * L - (L - z) ** 2);
  /* one step of the swing. top: the acceleration of the cable's upper end, to the right */
  function step(s, L, h, top = 0, damp = 0) { const A = (a, w) => -(g / L) * Math.sin(a) - top / L * Math.cos(a) - 2 * damp * w, { a, w } = s, k1 = A(a, w), w2 = w + h / 2 * k1, k2 = A(a + h / 2 * w, w2), w3 = w + h / 2 * k2, k3 = A(a + h / 2 * w2, w3), w4 = w + h * k3, k4 = A(a + h * w3, w4); s.a += h / 6 * (w + 2 * w2 + 2 * w3 + w4); s.w += h / 6 * (k1 + 2 * k2 + 2 * k3 + k4); }
  /* job 3: the ball starts at rest and the crane rocks the top ROCKS times. Stops as soon as the ball touches the chimney, D metres to the right */
  const rock = (f, t) => ROCK * Math.sin(2 * Math.PI * f * t), rocking = (f, L) => ({ a: 0, w: -ROCK * 2 * Math.PI * f / L, t: 0, x: 0, far: 0 });
  function rocked(s, r, f, h) { const o = 2 * Math.PI * f, on = s.t < ROCKS / f; step(s, r.L, h, on ? -ROCK * o * o * Math.sin(o * (s.t + h / 2)) : 0, DAMP); s.t += h; s.x = (s.t < ROCKS / f ? rock(f, s.t) : 0) + r.L * Math.sin(s.a); if (s.x > s.far) s.far = s.x; return s.x >= r.D - NEAR; }
  const sway = (f, n) => { const q = f / (10 / n); return q * q / Math.hypot(1 - q * q, 2 * ZETA * q); }; /* how much more the roof moves than the ground */
  function answer(r) {
    if (r.n === 0) return r.v * r.v / (2 * g);
    if (r.n === 1) return r.d / r.u - r.time / r.k / 4;
    if (r.n === 2) return r.k / r.time;
    if (r.n === 3) return r.H + r.E / (r.m * g);
    return 10 / (r.N - r.cut);
  }
  function fire(r, a) {
    if (r.n === 0) { const v = speed(a), q = v / r.v; return { v, k: q < EARLY ? 'low' : q > FAST ? 'high' : 'win' }; }
    if (r.n === 1) { const T = period(r.L, angle(r.L, r.h)), at = a + T / 4, e = r.d - r.u * at; let j = 0, x = -1; for (let i = -12; i <= 12; i++) { const m = meets(r.L, e + i * GAP); if (m >= -0.1 && m !== -1 && (x === -1 || m < x)) { x = m; j = i; } } return { T, at, e, j, x: x === -1 ? SIDE - BALL : x, k: x === -1 ? 'gap' : j ? 'crate' : Math.abs(e) <= HIT ? 'win' : 'edge', early: e > 0 }; }
    if (r.n === 2) { const s = rocking(a, r.L), h = 0.004; let hit = false; let far = 0, best = 0; while (s.t < ROCKS / a + 3 && !(hit = rocked(s, r, a, h))) if (s.far > far) { far = s.far; best = s.t; } return { k: hit ? 'win' : a > answer(r) ? 'fast' : 'slow', t: s.t, far: s.far, best }; }
    if (r.n === 3) { const left = a - r.E / (r.m * g), e = left - r.H; return { left, k: left <= 0 ? 'stuck' : e < -SHORT ? 'low' : e > OVER ? 'high' : 'win' }; }
    const n = [r.N, r.N - r.cut, r.c], q = n.map(s => sway(a, s)), down = q.map(s => s >= FALL); return { q, down, k: down[1] && !down[0] && !down[2] ? 'win' : down[2] ? 'hotel' : down[0] ? 'library' : 'none', over: a > answer(r) };
  }
  function slips(r) {
    const A = answer(r), o = [];
    if (r.n === 0) o.push(['two', 2 * A], ['square', r.v / (2 * g)], ['g', r.v * r.v / 2], ['half', A / 2]);
    if (r.n === 1) { const T = r.time / r.k; o.push(['late', r.d / r.u], ['half', r.d / r.u - T / 2], ['full', r.d / r.u - T], ['times', r.d * r.u - T / 4]); }
    if (r.n === 2) o.push(['flip', 1 / A], ['twice', 2 * A], ['once', A / 2]);
    if (r.n === 3) { const l = r.E / (r.m * g); o.push(['rise', l], ['loss', r.H], ['minus', Math.abs(r.H - l)], ['g', r.H + r.E / r.m]); }
    if (r.n === 4) o.push(['all', 10 / r.N], ['flip', (r.N - r.cut) / 10], ['cut', 10 / r.cut], ['other', 10 / r.c]);
    return o.filter(([, v]) => v > 0 && Math.abs(v - A) > 1e-9);
  }
  const R3 = v => +(+v).toPrecision(3), SPAN = [[0.1, 1.5, 0.01], [0, 9, 0.01], [0.05, 0.6, 0.001], [0.1, 1.5, 0.01], [0.3, 4, 0.01]];
  function deal(n, rnd, old) {
    for (let i = 0; i < 6000; i++) {
      const r = { n, L: rnd(7.5, 8.3, 0.1), h: 1.4 };
      if (n === 0) r.v = rnd(3.8, 5.3, 0.1);
      if (n === 1) { r.k = rnd(4, 8, 1); r.time = +(r.k * period(r.L, angle(r.L, r.h))).toFixed(1); r.d = rnd(4.8, 6.4, 0.1); r.u = rnd(0.9, 1.3, 0.05); }
      if (n === 2) { r.L = rnd(5, 8.3, 0.1); r.k = rnd(4, 8, 1); r.time = +(r.k * period(r.L, 0.08)).toFixed(1); r.D = 1.87; }
      if (n === 3) { r.m = rnd(600, 1200, 50); r.E = rnd(3000, 9000, 200); r.H = rnd(0.4, 0.6, 0.05); }
      if (n === 4) { r.N = rnd(6, 9, 1); r.cut = rnd(1, 3, 1); r.c = rnd(4, 9, 1); if (r.c === r.N || Math.abs(r.c / r.N - 1) < 0.14 || Math.abs(r.c / (r.N - r.cut) - 1) < 0.14) continue; }
      const A = answer(r); if (!(A > SPAN[n][0] && A < SPAN[n][1]) || fire(r, A).k !== 'win' || fire(r, R3(A)).k !== 'win') continue;
      if (n === 0 && A > 1.45 || n === 3 && (A > 1.45 || A - r.H < 0.45) || n === 1 && A < 2.4) continue;
      if (slips(r).some(([, v]) => v <= SPAN[n][1] && (fire(r, v).k === 'win' || fire(r, R3(v)).k === 'win')) || old && old.n === n && fire(r, answer(old)).k === 'win') continue; return r;
    }
    throw Error('no deal ' + n);
  }
  return { g, S, LOW, BALL, GAP, ROCK, ROCKS, DAMP, ZETA, FALL, SPAN, NEAR, FACE, reach, angle, speed, period, step, rock, rocking, rocked, sway, answer, fire, slips, deal, R3 };
})();
/* Wrecking Ball: the game on sph3u/resonance.html. Load after kit.js, people.js, sound.js, game.js, ink.js. The physics is in Wreck, above.
   The old decaf factory has to go, and Mr. Li's coffee shop next door has to stay. A goose in a hard hat is the safety inspector. */
const WreckingBall = (() => {
  const { $, f, clamp, mix, fit, txt, set, unit, TAU, reduce } = Kit, { poly, line, box, oval, INK, soft, rand } = Ink, S = Wreck.S, LOW = Wreck.LOW / S, BALL = Wreck.BALL / S, GAP = Wreck.GAP / S, TIP = 4.6, WIDE = 8.7, SLOW = Math.sqrt(S), MAN = 1.67 / S, RED = '#d9463e', REDD = '#a93029', YE = '#ffc933', YED = '#d99a1c', CR = '#fff3dc', LT = '#eef3fa', EDGE = 'rgba(20,32,46,.92)', GND = '#c99e6b';
  const G = { n: 0, r: null, st: 'set', t: 0, end: 0, F: null, won: false, mood: 'wait', mt: 0, s: { a: 0, w: 0 }, hit: -1, hit2: -1, top: 0, tw: null };
  const COL = 5.15, BH = 0.27, BW = 0.5, HOIST = 5.12, SHOP = 6.95; /* the middle of the wall, its blocks, the hoist, the left side of the shop */

  /* The drawing counts in units of S metres, so that people, doors, the crane and the swing keep their real sizes. Speeds and heights from Wreck are in metres and seconds */

  /* ---------- the words */
  const HEAD = ['the first wall', 'the hoist', 'rock the crane', 'two in one swing', 'the last tower'];
  const NOTE = [
    r => `The old decaf factory has to go, but Mr. Li’s coffee shop next door has to stay. The ball starts from rest, and this wall falls only if the ball hits it at ${f(r.v, 1)} m/s or faster. If it’s much faster, bricks land in the shop. How high above its lowest point should the ball start?`,
    () => 'A hoist lowers blocks past the lowest point of the ball at a steady speed. The red block is decaf, and the crates are full of good coffee. The crane times its swing first. After you start the hoist, how long should the crane wait before it lets the ball go?',
    r => `There’s no room to pull the ball back, so the crane can only rock the top of the cable a little, ${Wreck.ROCKS} times. The old chimney falls if the ball touches it. At what frequency should the crane rock?`,
    r => `The ball breaks the first wall, and that takes ${r.E} J of its energy. It should then rise just high enough to tip the second block off its post. With too much energy, the block lands in the shop. How high above its lowest point should the ball start?`,
    r => `This tower is too big for the ball, so a truck shakes the whole street. A building sways on its own at about f = 10 ÷ its number of storeys. The crew has already taken ${r.cut} ${r.cut === 1 ? 'storey' : 'storeys'} off the decaf tower. Only that tower may fall. At what frequency should the truck shake?`];
  const CTL = ['Starting height <i>h</i>', 'Wait before letting go <i>t</i>', 'Rocking frequency <i>f</i>', 'Starting height <i>h</i>', 'Shaking frequency <i>f</i>'], UNIT = ['m', 's', 'Hz', 'm', 'Hz'], DIG = [2, 2, 3, 2, 2], FIRST = [0.6, 1, 0.4, 0.6, 0.5], GO = ['Let go', 'Start the hoist', 'Start rocking', 'Let go', 'Start shaking'];
  const YES = ['One wall down, four jobs to go!', 'Right on time! No coffee was harmed.', 'Small pushes, big swing! Two jobs left.', 'Two in one swing! One tower left.', 'No more decaf! And the coffee shop still stands.'];
  const HINT = { two: ['Where does the ½ in the kinetic energy go?'], square: ['Is the speed squared?'], late: ['', 'The ball needs some time to swing down.'], half: ['', 'What part of a full swing is it from the top to the bottom?'], full: ['', 'What part of a full swing is it from the top to the bottom?'], twice: ['', '', 'One full swing is there and back.'], once: ['', '', 'One full swing is there and back.'], rise: ['', '', '', 'It still has to rise after the wall.'], loss: ['', '', '', 'The first wall takes some energy too.'], minus: ['', '', '', 'Does it need more energy or less?'], all: ['', '', '', '', 'Count only the storeys that are still there.'], flip: ['', '', '', '', 'Is that a frequency or a period?'], cut: ['', '', '', '', 'Which storeys are still swaying?'] };
  const missed = F => {
    if (G.n === 0) return F.k === 'low' ? 'Too slow! The wall only shook.' : 'Too fast! A brick flew into the coffee shop.'; if (G.n === 1) return F.k === 'crate' ? 'Oh no, that was a crate of good coffee!' : F.k === 'edge' ? `Only a scratch! The ball came a little too ${F.early ? 'early' : 'late'}.` : `The ball came too ${F.early ? 'early' : 'late'}.`; if (G.n === 2) return `The pushes came too ${F.k === 'fast' ? 'often' : 'rarely'}, and the swing never got big.`;
    if (G.n === 3) return { stuck: 'The first wall stopped the ball!', low: 'Not high enough! The second block is still there.', high: 'Too much energy! The block flew into the shop.' }[F.k]; return { none: 'Nothing fell. The street only shook.', hotel: 'Oh no, that was the hotel!', library: 'Oh no, that was the library!' }[F.k]; };

  /* ---------- the controls */
  const val = () => +$('ga').value, mood = m => { if (G.mood !== m) { G.mood = m; G.mt = 0; } }, still = () => { G.s = G.n === 0 || G.n === 3 ? { a: -Wreck.angle(G.r.L, val()), w: 0 } : G.n === 1 ? { a: -Wreck.angle(G.r.L, G.r.h), w: 0 } : { a: 0, w: 0 }; };
  function ready(keep) { Object.assign(G, { st: 'set', t: 0, end: 0, F: null, won: false, hit: -1, hit2: -1, top: 0, tw: null, rk: null, done: 0, ph: 0, q: 0, ts: 0, stop: -1, early: false }); still(); mood('wait'); Sfx.cut(); $('ggo').disabled = false; $('ggo').textContent = GO[G.n]; if (keep !== true) Game.say(`Job ${G.n + 1} of 5: ${HEAD[G.n]}`); }
  function start(n) {
    const old = G.r; G.st = 'set'; G.n = n; const r = G.r = Wreck.deal(n, Game.rnd, old), [lo, hi, st] = Wreck.SPAN[n], e = $('ga'); document.querySelectorAll('#gseg button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.v === n));
    e.min = lo; e.max = hi; e.step = st; e.dataset.unit = UNIT[n]; $('gal').innerHTML = CTL[n]; Game.set('ga', FIRST[n]); set($('gnote'), NOTE[n](r)); tiles(); ready();
  }
  function tiles() {
    const r = G.r, q = []; if (r.n === 0) q.push(['Speed that breaks the wall', unit(f(r.v, 1), 'm/s')]); if (r.n === 1) q.push([`Time for ${r.k} full swings`, unit(f(r.time, 1), 's')], ['Decaf block, above the lowest point', unit(f(r.d, 2), 'm')], ['Speed of the hoist', unit(f(r.u, 2), 'm/s')]); if (r.n === 2) q.push([`Time for ${r.k} full swings`, unit(f(r.time, 1), 's')]);
    if (r.n === 3) q.push(['Mass of the ball', unit(r.m, 'kg')], ['Energy to break the wall', unit(r.E, 'J')], ['Rise to the second block', unit(f(r.H, 2), 'm')]); if (r.n === 4) q.push(['Library', unit(r.N, 'storeys')], ['Decaf tower, before', unit(r.N, 'storeys')], ['Taken off', unit(r.cut, r.cut === 1 ? 'storey' : 'storeys')], ['Hotel', unit(r.c, 'storeys')]); if (r.n === 0 || r.n === 3) q.push(['g', unit('9.81', 'm/s²')]);
    const h = '<div class="tiles">' + q.map(([k, v]) => `<div class="tile"><span>${k}</span><b>${v}</b></div>`).join('') + '</div>', el = $('gout'); if (el._h !== h) { el._h = h; el.innerHTML = h; }
  }
  function go() {
    if (G.st === 'fly') { if (G.early) again(); return; } if (G.st === 'over') return G.won ? start((G.n + 1) % 5) : ready();
    G.a = val(); G.F = Wreck.fire(G.r, G.a); G.st = 'fly'; G.t = 0; $('ggo').disabled = true; Game.say(''); mood('watch'); Sfx.play('toggle', { k: 0.8 }); if (G.n === 2) G.rk = Wreck.rocking(G.a, G.r.L); if (G.n === 4) G.tw = [0, 0, 0].map(() => ({ y: 0, v: 0, fell: -1 }));
  }
  /* Try again before the picture has come to rest: the try counts, and its hint stays up */
  function again() { finish(); ready(true); }
  function finish() {
    const F = G.F, won = G.won = F.k === 'win'; G.st = 'over'; G.end = 0; Game.done(won); $('ggo').disabled = false; $('ggo').textContent = won ? G.n === 4 ? 'New site' : 'Next level' : 'Try again'; mood(won ? 'win' : 'miss'); if (won && G.n === 4) window.Over && Over.end({ won, after: 8.8 });
    if (won) Sfx.play('claps', { gain: G.n === 4 ? 0.7 : 0.4 }); else Sfx.play('honk', { k: 0.8 }); const a = Wreck.R3(G.a), slip = !won && Wreck.slips(G.r).find(([, v]) => Math.abs(Wreck.R3(v) / a - 1) < 0.005), h = slip && HINT[slip[0]] && HINT[slip[0]][G.n]; Game.say((won ? YES[G.n] : missed(F)) + (h ? ' ' + h : ''), won ? 'win' : 'miss');
  }

  /* ---------- time. G.hit: the moment of the first hit, G.hit2 of the second */
  const touch3 = r => Wreck.reach(r.L, r.H - Wreck.FACE), pace = f => Math.max(4, Math.ceil(Wreck.ROCKS / f / 9)); /* how far to the right the ball is when it touches the second block. How many times faster job 3 is shown */
  function run(dt) {
    const r = G.r, F = G.F, s = G.s, n = G.n, h = 0.004; G.t += dt; const thump = (k, gain = 0.8) => { Sfx.play('thud', { k: 0.6 * k, gain }); Sfx.play('crunch', { gain: gain * 0.8 }); };
    if (G.st === 'fly' && !G.early && F.k !== 'win' && lost(r, F, n)) { G.early = true; $('ggo').textContent = 'Try again'; $('ggo').disabled = false; }
    if (n === 4) return shake(dt); if (n === 2 && G.hit < 0) { for (G.q += dt * pace(G.a); G.q >= h; G.q -= h) if (Wreck.rocked(G.rk, r, G.a, h)) { G.hit = G.t; G.q = 0; thump(1); break; } G.s = { a: G.rk.a, w: G.rk.w }; G.top = G.rk.t < Wreck.ROCKS / G.a ? Wreck.rock(G.a, G.rk.t) : 0; if (G.hit > 0) G.s.w *= -0.3; else if (G.st === 'fly' && G.rk.t > Wreck.ROCKS / G.a + 3) finish(); return; }
    /* whole steps only, and what is left waits for the next frame: the ball keeps to the clock at every frame rate */
    for (G.q += dt; G.q >= h; G.q -= h) { G.ts += h; if (n === 1 && G.ts < G.a) continue; const calm = n === 2 || G.st === 'over' ? 0.5 : n === 1 && G.hit >= 0 || n === 0 && G.hit >= 0 ? 0.6 : n === 3 && (G.hit2 >= 0 || F.k === 'stuck' && G.hit >= 0) ? 0.6 : 0; Wreck.step(s, r.L, h, 0, calm);
      /* what still stands stops the ball again when it swings back */ if (G.hit >= 0 && s.w > 0 && (n === 1 || n === 0 && F.k === 'low' || F.k === 'stuck') && r.L * Math.sin(s.a) >= (n === 1 ? F.k === 'edge' ? F.x : 0.484 : 0)) s.w *= -0.3;
      if (n === 1) { /* the hoist stops as the ball comes in */ if (G.stop < 0 && s.a >= 0) G.stop = G.ts; if (G.hit < 0 && G.stop >= 0 && r.L * Math.sin(s.a) >= F.x) { G.hit = G.t; if (F.k === 'gap') { /* between two blocks it meets the chain */ s.w *= -0.35; Sfx.play('knock', { gain: 0.6 }); } else { s.w *= F.k === 'edge' ? -0.3 : 0.15; thump(F.k === 'edge' ? 1.3 : 1); } } continue; }
      if (G.hit < 0 && s.a >= 0) { G.hit = G.t; const k = F.k; if (n === 0) { s.w *= k === 'low' ? -0.22 : 0.12; thump(k === 'low' ? 1.3 : 1); } if (n === 3) { thump(1); s.w = F.left > 0 ? Math.sqrt(2 * Wreck.g * F.left) / r.L : -0.15; } }
      if (n === 3 && G.hit >= 0 && G.hit2 < 0 && F.left > 0) { const gap = touch3(r) - r.L * Math.sin(s.a); /* it tips the block when it touches it, and at the latest at the top of its swing */ if (F.k !== 'low' && (gap <= 0 || s.w <= 0)) { G.hit2 = G.t; s.w = F.k === 'high' ? s.w * 0.3 : -Math.abs(s.w) * 0.4; Sfx.play('knock', { gain: 0.9 }); } else if (s.w <= 0 && !G.done) G.done = G.t; } }
    if (n === 2 && G.hit >= 0) G.top *= Math.exp(-4 * dt); if (G.st !== 'fly') return;
    const late = n === 3 ? F.k === 'stuck' ? G.hit >= 0 && G.t > G.hit + 0.6 : F.k === 'low' ? G.done && G.t > G.done + 0.3 : G.hit2 >= 0 && G.t > G.hit2 + (F.k === 'win' ? 1.3 : 0.95) : G.hit >= 0 && G.t > G.hit + (n === 1 && F.k === 'gap' ? 0.7 : n === 0 && F.k === 'high' ? 0.95 : 1.1); if (late) finish();
  }
  /* can everybody see by now that this try has missed? */
  function lost(r, F, n) {
    if (n === 1) return G.hit >= 0 || r.d - r.u * G.t < -1.3; if (n === 2) return G.rk.t > F.best + 0.3 && G.rk.t > 2 / G.a; if (n === 3) return F.k === 'high' ? G.hit2 >= 0 : F.k === 'low' ? G.done > 0 : G.hit >= 0;
    if (n === 4) return F.down.some(d => d) ? G.tw.some((b, i) => b.fell >= 0 && i !== 1) : G.t > 3; return G.hit >= 0;
  }
  /* job 5: the ground moves by one unit, and each tower follows its own equation of motion */
  function shake(dt) {
    const r = G.r, o = TAU * G.a, n = [r.N, r.N - r.cut, r.c], h = 0.002, on = G.t < 7 && G.st === 'fly'; if (on) Sfx.hold('quake', 0.5, 0.8 + 0.15 * G.a);
    for (G.q += dt; G.q >= h; G.q -= h) { G.ph = (G.ph || 0) + h * o; G.tw.forEach((b, i) => { if (b.fell >= 0) return; const w = TAU * 10 / n[i]; b.v += (-w * w * b.y - 2 * Wreck.ZETA * w * b.v + (on ? o * o * Math.sin(G.ph) : 0)) * h; b.y += b.v * h; if (G.F.down[i] && Math.abs(b.y) >= Wreck.FALL * 0.96 && G.st === 'fly') { b.fell = G.t; G.hit = G.t; Sfx.play('crunch', { gain: 1 }); Sfx.play('boom', { k: 0.5 }); } }); }
    G.tw.forEach(b => { if (b.fell >= 0) b.q = G.t - b.fell; }); if (G.st === 'fly' && (G.F.down.every((d, i) => !d || G.tw[i].fell >= 0 && G.t > G.tw[i].fell + 1.5) && G.F.down.some(d => d) || !G.F.down.some(d => d) && G.t > 5.5)) finish();
  }

  /* ---------- the picture: metres, with the ground at y = 0 */
  let k = 100, FL = 480; const X = a => a * k, Y = b => FL - b * k, P = ([a, b]) => [X(a), Y(b)], lw = () => clamp(k * 0.02, 1.2, 2.2);
  function cloud(c, a, b, z) { c.fillStyle = '#dcebf1'; for (const [i, j, w] of [[-1.25, 0.2, 0.6], [-0.45, -0.2, 0.85], [0.5, -0.05, 0.75], [1.25, 0.25, 0.5]]) { c.beginPath(); c.arc(a + i * z, b + j * z, w * z, 0, TAU); c.fill(); } box(c, a - 1.84 * z, b - 0.3 * z, 3.6 * z, 1.1 * z, 0.5 * z, '#dcebf1', null); }
  function sky(c, W, H, top, hor) { c.fillStyle = '#a9d3e2'; c.fillRect(0, 0, W, H); c.fillStyle = '#9bc9dc'; c.fillRect(0, 0, W, mix(top, hor, 0.6)); c.fillStyle = '#8dbfd5'; c.fillRect(0, 0, W, mix(top, hor, 0.28)); cloud(c, W * 0.13, mix(top, hor, 0.2), W * 0.036); cloud(c, W * 0.75, mix(top, hor, 0.13), W * 0.045); }
  function site(x, W, H, nar, n, top) {
    Game.put(x, Game.sheet(x, 'wreck-site', [k, FL, n, top].map(v => v.toFixed(2)).join(), W, H, c => {
      sky(c, W, H, top, FL); const e = lw();
      /* far away: the city, pale */
      for (let i = 0; i < 14; i++) { const a = X(i * 0.68 - 0.2), h = X(1.9 + 1.7 * rand(i + 3)), w = X(0.5 + 0.16 * rand(i)); c.fillStyle = i % 2 ? '#93b8c8' : '#9dc0ce'; c.fillRect(a, FL - h, w, h); c.fillStyle = '#b3d0da'; for (let v = 0; v < h / X(0.24) - 2; v++) for (let u = 0; u < 3; u++) if (rand(i * 31 + v * 7 + u) > 0.35) c.fillRect(a + w * (0.16 + u * 0.27), FL - h + X(0.12 + v * 0.24), w * 0.13, X(0.09)); }
      /* the ground, then the hoarding with its posters */
      c.fillStyle = GND; c.fillRect(0, FL - X(0.12), W, H); c.fillStyle = '#b98a58'; c.fillRect(0, FL + X(0.24), W, H); for (let i = 0; i < 26; i++) { const a = rand(i) * W, b = FL + rand(i + 40) * (H - FL); c.fillStyle = i % 2 ? '#a77a4b' : '#dab786'; c.fillRect(a, b, X(0.05 + 0.05 * rand(i + 9)), Math.max(1.6, X(0.018))); }
      for (let i = 0; i < 8; i++) { const a = X(-0.1 + i * 0.88); box(c, a, Y(1.05), X(0.86), X(0.95), 1, i % 2 ? '#5f9c8f' : '#69a899', '#3f7268', e * 0.7); line(c, [[a + X(0.02), Y(0.99)], [a + X(0.84), Y(0.99)]], '#8cc4b6', e * 0.8); }
if (n === 1 || n === 2) box(c, X(3.02), Y(1.0), X(1.1), X(0.28), 1, CR, '#3f7268', e * 0.7); if (n === 1 || n === 2) txt(c, 'DECAF IS OVER', X(3.57), Y(0.855), { a: 'center', s: X(0.135), w: 800, c: RED });
      shop(c, e, nar); crane(c, e);
    }), 0, 0);
  }
  /* Mr. Li's coffee shop: this one stays. The door is 2.1 m high */
  function shop(c, e, nar) {
    const a = SHOP, B = (u, v, w, h, r, col, ed = INK, l = e) => box(c, X(a + u), Y(v + h), X(w), X(h), r, col, ed, l), D = 2.1 / S, W = 2; B(0, 0, W, 2.2, 1, '#c8674a'); c.save(); c.beginPath(); c.rect(X(a), Y(2.2), X(W), X(2.2)); c.clip(); c.strokeStyle = '#a94f36'; c.lineWidth = Math.max(0.6, e * 0.4); c.beginPath(); for (let v = 0; v < 31; v++) { const y = Y(v * 0.075); c.moveTo(X(a), y); c.lineTo(X(a + W), y); for (let u = v % 2 ? 0.08 : 0; u < W; u += 0.16) { c.moveTo(X(a + u), y); c.lineTo(X(a + u), y - X(0.075)); } } c.stroke(); c.restore(); B(-0.05, 2.14, W + 0.1, 0.1, 1, '#7a4526'); B(0, 1.42, W, 0.05, 0, '#e9c9a0', INK, e * 0.6);
    /* upstairs: windows with flower boxes */
    for (const u of [0.18, 0.72, 1.26]) { B(u, 1.6, 0.34, 0.42, 1, '#fff3dc', INK, e * 0.8); B(u + 0.04, 1.63, 0.26, 0.36, 0, '#a9cfe0', '#7a4526', e * 0.5); line(c, [P([a + u + 0.17, 1.63]), P([a + u + 0.17, 1.99])], '#7a4526', e * 0.7, 'butt'); B(u - 0.02, 1.53, 0.38, 0.08, 1, '#7a4526', INK, e * 0.6); for (let i = 0; i < 5; i++) oval(c, X(a + u + 0.03 + i * 0.07), Y(1.62), X(0.028), X(0.028), i % 2 ? '#ffd25a' : '#e5484d', null); }
    /* the shop window with cups on its sill, and the door */
    B(0.12, 0.28, 0.78, 0.62, 1, '#fff3dc'); B(0.16, 0.32, 0.7, 0.54, 0, '#ffdf9e', '#8a5a2c', e * 0.6); for (const u of [0.3, 0.51, 0.72]) { const p = X(a + u), q = Y(0.32), z = X(0.065); line(c, [[p + z * 0.6, q - z * 1.1], [p + z * 1.5, q - z * 1.1, p + z * 1.3, q - z * 0.5], [p + z, q - z * 0.3, p + z * 0.5, q - z * 0.4]], '#8a5a2c', e * 0.8); poly(c, [[p - z * 0.7, q - z * 1.4], [p + z * 0.7, q - z * 1.4], [p + z * 0.5, q], [p - z * 0.5, q]], '#fff', '#8a5a2c', e * 0.6); } B(0.08, 0.22, 0.86, 0.07, 1, '#7a4526', INK, e * 0.8);
    B(1.08, 0, 0.44, D, 1, '#3f6f5f'); B(1.15, 0.42, 0.3, D - 0.5, 0, '#ffdf9e', INK, e * 0.6); oval(c, X(a + 1.15), Y(0.34), X(0.022), X(0.022), YE, INK, e * 0.5);
    for (let i = 0; i < 11; i++) { const u = i * 0.182; poly(c, [[X(a + u), Y(1.18)], [X(a + u + 0.182), Y(1.18)], [X(a + u + 0.172), Y(0.99)], [X(a + u + 0.086), Y(0.93), X(a + u + 0.01), Y(0.99)]], i % 2 ? '#fff' : '#e5484d', INK, e * 0.6); }
    const z = 1.62; B(0.05, 1.2, z, 0.2, 1, '#3b2418', INK, e * 0.8); txt(c, 'MR. LI’S COFFEE', X(a + 0.05 + z / 2), Y(1.295), { a: 'center', s: X(0.135), w: 800, c: '#ffe6b0' });
  }
  /* the machine, a crawler crane. The foot of the boom is a pin in front of the cab, so the boom never crosses the machine. Its parts, from the back: counterweight, engine house, cab */
  const FOOT = [1.62, 0.96], MAST = [0.62, 1.98];
  function crane(c, e) {
    const B = (u, v, w, h, r, col, ed = INK, l = e) => box(c, X(u), Y(v + h), X(w), X(h), X(r), col, ed, l), O = (u, v, q, col, ed = INK, l = e) => oval(c, X(u), Y(v), X(q), X(q), col, ed, l), Q = (q, col, ed = INK, l = e) => poly(c, q.map(P), col, ed, l), T = (q, col, w) => line(c, q.map(P), col, w), G1 = '#3b4454', G2 = '#566176', G3 = '#8d9ab0';
    oval(c, X(0.95), Y(-0.02), X(0.98), X(0.07), '#a77a4b', null);
    /* the track: plates all around, a toothed sprocket at the back, an idler in front, rollers between them */
    B(0.08, 0, 1.72, 0.4, 0.2, G1); for (let i = 0; i < 17; i++) for (const v of [0, 0.352]) { const u = 0.26 + i * 0.083; if (u < 1.62) B(u, v, 0.05, 0.048, 0.008, '#59657a', INK, e * 0.45); } for (const [u, g] of [[0.28, Math.PI / 2], [1.6, -Math.PI / 2]]) for (let i = 1; i < 6; i++) { const t = g + i * Math.PI / 6, q = [u + 0.176 * Math.cos(t), 0.2 + 0.176 * Math.sin(t)]; O(q[0], q[1], 0.024, '#59657a', INK, e * 0.45); }
    B(0.2, 0.06, 1.48, 0.28, 0.14, '#2b3240', INK, e * 0.7); B(0.42, 0.135, 1.04, 0.13, 0.03, G2, INK, e * 0.7);
    const teeth = Array.from({ length: 24 }, (_, i) => { const q = i % 4 < 2 ? 0.132 : 0.105, t = i * TAU / 24; return [0.29 + q * Math.cos(t), 0.2 + q * Math.sin(t)]; }); Q(teeth, G3, INK, e * 0.8); O(0.29, 0.2, 0.05, YED, INK, e * 0.7); for (let i = 0; i < 6; i++) O(0.29 + 0.078 * Math.cos(i * TAU / 6), 0.2 + 0.078 * Math.sin(i * TAU / 6), 0.011, G1, null); O(1.6, 0.2, 0.125, G3, INK, e * 0.8); O(1.6, 0.2, 0.085, G2, INK, e * 0.6); O(1.6, 0.2, 0.035, YED, INK, e * 0.6); for (let i = 0; i < 5; i++) { O(0.52 + i * 0.21, 0.105, 0.055, G3, INK, e * 0.6); O(0.52 + i * 0.21, 0.105, 0.02, G1, null); } for (const u of [0.73, 1.15]) O(u, 0.31, 0.034, G3, INK, e * 0.6);
    /* the turntable and the deck */
    B(0.62, 0.4, 0.72, 0.07, 0.01, G1); for (let i = 0; i < 9; i++) T([[0.66 + i * 0.08, 0.415], [0.66 + i * 0.08, 0.455]], G3, e * 0.7); B(0.3, 0.47, 1.42, 0.09, 0.01, G2);
    /* the counterweight: three slabs, bolted, with warning stripes on the lowest one */
    for (let i = 0; i < 3; i++) B(0.06, 0.5 + i * 0.2, 0.32, 0.2, 0.025, i % 2 ? '#4a5468' : G2, INK, e); c.save(); c.beginPath(); c.rect(X(0.075), Y(0.685), X(0.29), X(0.07)); c.clip(); c.fillStyle = YE; c.fillRect(X(0.07), Y(0.69), X(0.31), X(0.08)); for (let i = -1; i < 6; i++) Q([[0.06 + i * 0.09, 0.6], [0.105 + i * 0.09, 0.6], [0.155 + i * 0.09, 0.7], [0.11 + i * 0.09, 0.7]], INK, null); c.restore(); for (const v of [0.8]) for (const u of [0.11, 0.33]) O(u, v, 0.016, G3, INK, e * 0.4); txt(c, '12 t', X(0.22), Y(1.0), { a: 'center', s: X(0.11), w: 800, c: LT });
    /* the engine house: doors, louvres, a rail on the roof and an exhaust pipe */
    B(0.72, 1.12, 0.055, 0.3, 0.01, G2, INK, e * 0.8); Q([[0.7, 1.42], [0.79, 1.42], [0.83, 1.5], [0.76, 1.48]], G3, INK, e * 0.7); B(0.38, 0.56, 0.68, 0.6, 0.03, YE); B(0.38, 0.56, 0.68, 0.13, 0.02, YED, null); B(0.38, 1.08, 0.68, 0.05, 0.01, '#ffdf7d', null); B(0.38, 0.56, 0.68, 0.6, 0.03, null); T([[0.7, 0.58], [0.7, 1.14]], YED, e * 1.1); for (let i = 0; i < 5; i++) { T([[0.44, 0.8 + i * 0.055], [0.64, 0.8 + i * 0.055]], '#8a5a14', e * 1.0); } B(0.75, 0.76, 0.26, 0.28, 0.02, '#ffd65c', YED, e * 0.9); T([[0.94, 0.88], [0.98, 0.88]], INK, e * 1.4); T([[0.42, 1.16], [0.42, 1.27], [0.68, 1.27], [0.68, 1.16]], INK, e * 1.5); T([[0.55, 1.16], [0.55, 1.27]], INK, e * 1.2);
    /* the cab: a door with a window, the front window, a mirror, steps and the driver */
    const cab = [[1.04, 0.56], [1.5, 0.56], [1.5, 0.84], [1.42, 1.5], [1.04, 1.5]]; Q(cab, YE); Q([[1.09, 0.88], [1.455, 0.88], [1.385, 1.43], [1.09, 1.43]], '#cfeaf3', INK, e * 0.8);
    c.save(); c.beginPath(); Ink.seq(c, [[1.09, 0.88], [1.455, 0.88], [1.385, 1.43], [1.09, 1.43]].map(P), true); c.clip(); B(1.1, 0.8, 0.08, 0.34, 0.03, G1, INK, e * 0.5); Q([[1.15, 0.86], [1.15, 1.06], [1.17, 1.13, 1.23, 1.13], [1.3, 1.12, 1.3, 1.04], [1.3, 0.86]], '#f2622e', INK, e * 0.7); T([[1.24, 1.05], [1.27, 0.95], [1.38, 0.97]], INK, e * 3.4); T([[1.24, 1.05], [1.27, 0.95], [1.38, 0.97]], '#d9531f', e * 2); O(1.24, 1.2, 0.072, '#c98a5c', INK, e * 0.7); O(1.27, 1.205, 0.01, INK, null); T([[1.26, 1.165], [1.285, 1.17]], INK, e * 0.7); Q([[1.16, 1.21], [1.16, 1.31, 1.24, 1.31], [1.32, 1.31, 1.32, 1.22], [1.35, 1.21], [1.34, 1.2]], '#fff', INK, e * 0.7); T([[1.39, 0.86], [1.37, 1.0]], INK, e * 1.4); c.restore();
    T([[1.27, 0.9], [1.27, 0.86]], INK, e); T([[1.31, 0.58], [1.31, 0.86], [1.08, 0.86]], YED, e * 1.1); T([[1.13, 0.74], [1.13, 0.67]], INK, e * 1.5); T([[1.33, 1.36], [1.36, 1.14]], '#fff', e * 1.6); B(1.0, 1.49, 0.46, 0.05, 0.015, YED);  B(1.38, 0.62, 0.09, 0.07, 0.015, '#fff3c4', INK, e * 0.7); for (const v of [0.5, 0.42]) T([[1.08, v], [1.22, v]], INK, e * 1.4);
    /* the bracket that holds the boom's foot, and the mast behind it */
    Q([[1.52, 0.52], [1.76, 0.52], [1.69, 1.0], [1.55, 1.0]], YED); Q([[1.6, 0.6], [1.68, 0.6], [1.65, 0.82], [1.6, 0.82]], '#a87816', INK, e * 0.6); for (const [q, w] of [[INK, 3.4], [YED, 1.8]]) { T([[0.46, 1.16], [MAST[0], MAST[1]], [0.96, 1.16]], q, e * w); T([[0.535, 1.52], [0.78, 1.6]], q, e * w * 0.8); }
  }
  /* the boom: two chords with crossed bars between them, joined in three sections, a head with two wheels. Behind it the stays run from the mast to the head, over the cab */
  function boom(x, r, top, lampOn) {
    const e = lw(), a = FOOT, w0 = [TIP + top, r.L / S + LOW], b = [w0[0] - 0.11, w0[1] + 0.11], g = Math.atan2(b[1] - a[1], b[0] - a[0]), L = Math.hypot(b[0] - a[0], b[1] - a[1]), w = 0.095, V = (s, v) => [a[0] + s * Math.cos(g) - v * Math.sin(g), a[1] + s * Math.sin(g) + v * Math.cos(g)], U = (s, v) => P(V(s, v)), at = s => w * clamp(Math.min(s / 0.55, (L - s) / 0.5), 0.28, 1), n = 2 * Math.round(L / 0.36), M = P(MAST), hd = U(L - 0.06, 0.17);
    for (const d of [-0.012, 0.03]) line(x, [[M[0], M[1] + X(d)], U(L * 0.93, w * 0.6 + d)], '#3a4454', e * 0.75); line(x, [P(a), hd], '#2b3240', e * 0.7); /* the stays, and the rope of the ball on its way up */
    const X1 = [], X2 = []; for (let i = 0; i <= n; i++) { const s = 0.12 + (L - 0.3) * i / n; X1.push(U(s, i % 2 ? at(s) : -at(s))); X2.push(U(s, i % 2 ? -at(s) : at(s))); } line(x, X2, '#a87816', e * 0.9); for (const [q, c] of [[e * 2.3, INK], [e * 1.1, YE]]) { line(x, X1, c, q); for (const d of [-1, 1]) line(x, Array.from({ length: 16 }, (_, i) => U(L * i / 15, d * at(L * i / 15))), c, q * 1.45); }
    for (const s of [0.36, 0.68]) { line(x, [U(L * s, -at(L * s) * 1.25), U(L * s, at(L * s) * 1.25)], INK, e * 3.4, 'butt'); line(x, [U(L * s, -at(L * s) * 1.1), U(L * s, at(L * s) * 1.1)], YED, e * 1.8, 'butt'); }
    const F = P(a); oval(x, ...F, X(0.06), X(0.06), '#8d9ab0', INK, e); oval(x, ...F, X(0.02), X(0.02), INK, null); poly(x, [U(L - 0.3, 0.05), U(L - 0.02, 0.2), U(L + 0.1, 0.04), U(L + 0.06, -0.16), U(L - 0.05, -0.17), U(L - 0.3, -0.06)], YED, INK, e); oval(x, ...hd, X(0.06), X(0.06), '#8d9ab0', INK, e * 0.9); const [p, q] = P(w0); oval(x, p, q, X(0.11), X(0.11), '#8d9ab0', INK, e); oval(x, p, q, X(0.07), X(0.07), '#566176', INK, e * 0.6); oval(x, p, q, X(0.025), X(0.025), LT, INK, e * 0.5);
    oval(x, ...M, X(0.055), X(0.055), '#8d9ab0', INK, e * 0.9); if (lampOn !== null) { const c = P([1.2, 1.56]); if (lampOn) oval(x, ...c, X(0.15), X(0.15), 'rgba(255,120,60,.4)', null); box(x, c[0] - X(0.055), c[1] - X(0.045), X(0.11), X(0.08), 2, lampOn ? '#ff8a3c' : '#8a5230', INK, e * 0.8); }
  }
  const ballAt = () => [TIP + (G.top + G.r.L * Math.sin(G.s.a)) / S, LOW + G.r.L * (1 - Math.cos(G.s.a)) / S];
  /* two lines of cable, a hook block with its own wheel, and the ball. A thin rope from the front of the machine holds the ball back */
  function ball(x, r, held) {
    const e = lw(), tip = P([TIP + G.top / S, r.L / S + LOW]), c = P(ballAt()), R = X(BALL), u = [tip[0] - c[0], tip[1] - c[1]], l = Math.hypot(...u), d = [u[0] / l, u[1] / l], h = [-d[1], d[0]], K = (s, v) => [c[0] + d[0] * s + h[0] * v, c[1] + d[1] * s + h[1] * v]; if (held) { const w = P([1.78, 0.62]), q = [c[0] - R * 0.2, c[1] + R * 0.95]; line(x, [w, q], INK, e * 1.6); line(x, [w, q], '#e9d5a8', e * 0.7); }
    const top = R * 2.15; for (const v of [-1, 1]) line(x, [[tip[0] + h[0] * v * X(0.06), tip[1] + h[1] * v * X(0.06)], K(top, v * X(0.035))], INK, e * 1.05); oval(x, ...tip, X(0.07), X(0.07), '#566176', INK, e * 0.6); oval(x, ...tip, X(0.025), X(0.025), LT, INK, e * 0.5); x.save(); x.translate(...c); x.rotate(Math.atan2(d[0], -d[1]));
    line(x, [[0, -R * 1.25], [0, -R * 1.5]], INK, e * 3.4); line(x, [[0, -R * 1.25], [0, -R * 1.5]], '#c9d3e4', e * 1.4); box(x, -R * 0.27, -R * 2.2, R * 0.54, R * 0.74, R * 0.12, YE, INK, e); oval(x, 0, -R * 1.9, R * 0.17, R * 0.17, '#8d9ab0', INK, e * 0.8); line(x, [[-R * 0.2, -R * 1.6], [R * 0.2, -R * 1.6]], INK, e * 1.2, 'butt');
    box(x, -R * 0.22, -R * 1.24, R * 0.44, R * 0.36, R * 0.08, '#8d9ab0', INK, e); oval(x, 0, 0, R, R, '#4a5468', INK, e * 1.2); x.beginPath(); x.arc(0, 0, R * 0.72, Math.PI * 1.08, Math.PI * 1.45); x.strokeStyle = '#8d9ab0'; x.lineWidth = R * 0.14; x.lineCap = 'round'; x.stroke(); x.restore();
  }
  /* a block with a letter. (a, b): its middle in metres, turn in radians */
  function brick(x, a, b, w, h, turn, t, col = RED) { const e = lw(), [p, q] = P([a, b]), u = X(w), v = X(h); x.save(); x.translate(p, q); x.rotate(turn); box(x, -u / 2, -v / 2, u, v, 2, col, INK, e); line(x, [[-u / 2 + e * 1.6, -v / 2 + e * 1.5], [u / 2 - e * 1.6, -v / 2 + e * 1.5]], col === RED ? '#f2857c' : '#e0b98a', e * 0.8, 'butt'); if (t) txt(x, t, 0, v * 0.03, { a: 'center', s: Math.min(v * 0.86, u * (t.length > 1 ? 0.27 : 0.8)), w: 800, c: '#fff' }); x.restore(); }
  function crate(x, a, b, z) { const e = lw(), [p, q] = P([a, b]), u = X(z); box(x, p - u / 2, q - u / 2, u, u, 2, '#c98f4e', INK, e); for (const v of [-0.5, 0.28]) box(x, p - u / 2, q + u * v, u, u * 0.22, 1, '#e0ad6c', INK, e * 0.7); oval(x, p, q, u * 0.17, u * 0.13, '#6b3f20', INK, e * 0.7, -0.4); line(x, [[p - u * 0.09, q + u * 0.05], [p, q - u * 0.04, p + u * 0.09, q - u * 0.06]], '#d9a066', e * 0.6); }
  /* where a thrown block is t seconds after the hit: from (x0, y0) with the upward speed vy to its resting place x1 */
  function thrown(b, t) { const g = 9.81 / S, vy = b.vy / SLOW, y1 = b.h / 2 + (b.on || 0), tl = (vy + Math.sqrt(vy * vy + 2 * g * Math.max(0, b.y0 - y1))) / g, u = clamp(t / tl, 0, 1); if (t <= tl) return [mix(b.x0, b.x1, u), b.y0 + vy * t - g / 2 * t * t, b.turn * u]; const q = t - tl, hop = b.vy > 2 ? 0.1 : 0.05, T = 2 * Math.sqrt(2 * hop / g), s = clamp(q / T, 0, 1); return [b.x1 + (b.on === undefined ? 0.1 * s : 0), y1 + 4 * hop * s * (1 - s), b.turn]; }
  function dust(x, a, b, t, z, seed = 0) { t /= SLOW; if (t < 0 || t > 1.3) return; for (let i = 0; i < 9; i++) { const g = Math.PI * (0.05 + 0.9 * rand(i + seed)), u = 1 - Math.exp(-3.2 * t), r = X(z * (0.08 + 0.13 * rand(i + 20 + seed)) * (0.5 + u)); x.globalAlpha = 0.85 * (1 - t / 1.3); oval(x, X(a + z * u * Math.cos(g) * 0.95), Y(b + z * u * Math.sin(g) * 0.55), r, r, i % 2 ? '#efe0c4' : '#dcc7a2', null); } x.globalAlpha = 1; }
  /* the wall of five blocks that spells DECAF. t: seconds since the hit or below 0, kind: win, high or low. thin: the chimney of job 3 */
  function wall(x, at, t, kind, thin) {
    const w = thin ? 0.38 : BW, h = thin ? 0.42 : BH; for (let i = 0; i < 5; i++) { const y0 = h * (4.5 - i), q = 'DECAF'[i]; if (t < 0) { brick(x, at, y0, w, h, 0, q); continue; }
      if (kind === 'low') { const s = 0.05 * Math.sin(t * 11) * Math.exp(-2 * t) * (y0 / (5 * h)) ** 1.5; brick(x, at + s, y0, w, h, 0, q); continue; }
const b = thin ? { x0: at, y0, h, vy: [0.6, 0.5, 0.4, 0.2, 0][i], x1: at + [0.22, -0.2, 0.42, -0.4, 0.01][i], on: i < 2 ? h : 0, turn: [TAU, -TAU, Math.PI, -Math.PI, 0][i] } : { x0: at, y0, h, vy: [1.4, 1.9, 2.3, 1.2, 0.2][i], x1: at + [1.48, 1.03, 1.54, 0.52, 0.01][i], on: i ? 0 : h, turn: [Math.PI, TAU, -Math.PI, Math.PI, 0][i] }; if (G.r.n === 3 && !thin && i < 4) { /* job 4: the ball smashes these blocks. The rubble stays on this side of the second block */ for (let j = 0; j < 6; j++) { const m = i * 6 + j, c = thrown({ x0: at + (j % 3 - 1) * 0.16, y0: y0 + (j < 3 ? 0.06 : -0.06), h: 0.09, vy: 0.4 + 1.6 * rand(m + 40), x1: at - 0.06 + 0.62 * rand(m + 70), on: m % 5 ? 0 : 0.06, turn: (rand(m) - 0.5) * 9 }, t); brick(x, c[0], c[1], 0.12 + 0.05 * rand(m + 9), 0.09 + 0.03 * rand(m + 3), c[2], '', j % 2 ? RED : REDD); } continue; } if (kind === 'high' && i === 1) { flyer(x, at, y0, w, h, t, q); continue; } const p = thrown(b, t); brick(x, ...p.slice(0, 2), w, h, p[2], q); }
    if (t >= 0 && kind !== 'low') dust(x, at, 0.15, t, 1); else if (t >= 0) dust(x, at - 0.2, 0.6, t, 0.4, 5);
  }
  /* a block that flies into the shop's window and drops in front of it */
  const PANE = [SHOP + 0.5, 0.6]; function flyer(x, a, b, w, h, t, q) { const T = 0.6; if (t < T) { const u = t / T; brick(x, mix(a, PANE[0], u), mix(b, PANE[1], u) + 0.5 * 4 * u * (1 - u) * 0.5, w, h, TAU * u, q); } else { const p = thrown({ x0: PANE[0], y0: PANE[1], h, vy: 0.3, x1: PANE[0] - 0.28, turn: 0 }, t - T); brick(x, p[0], p[1], w, h, 0, q); } }
  function crack(x, t) { if (t < 0.6) return; const e = lw(), [p, q] = P(PANE), R = X(0.27); oval(x, p, q, X(0.08), X(0.08), '#6b4a2c', '#fff', e); for (let i = 0; i < 9; i++) { const g = i * TAU / 9 + 0.3 * rand(i), r = R * (0.75 + 0.25 * rand(i + 5)), m = r * 0.6; line(x, [[p + X(0.08) * Math.cos(g), q + X(0.08) * Math.sin(g)], [p + m * Math.cos(g + 0.12), q + m * Math.sin(g + 0.12)], [p + r * Math.cos(g), q + r * Math.sin(g)]], '#fff', e * 0.9); } }

  /* the safety inspector, a goose in a hard hat, faces left. k: 1 m in pixels, honk: 0 to 1 */
  function goose(x, a, b, z, honk, t) {
    const e = lw() * 0.85, M = q => q.map(p => p.map(v => v * z)), F = (q, c, w = e) => poly(x, M(q), c, w ? INK : null, w); x.save(); x.translate(a, b); x.scale(-1, 1);
    for (const s of [-0.03, 0.09]) { line(x, M([[s, -0.2], [s + 0.01, -0.02]]), INK, 0.03 * z + 1.4 * e); line(x, M([[s, -0.2], [s + 0.01, -0.02]]), '#4a4038', 0.03 * z); F([[s - 0.02, 0], [s + 0.02, -0.035], [s + 0.11, 0]], '#4a4038', e * 0.8); }
    F([[-0.36, -0.36], [-0.3, -0.42], [-0.16, -0.44], [0.02, -0.53, 0.17, -0.46], [0.27, -0.38, 0.22, -0.26], [0.12, -0.13, -0.04, -0.15], [-0.22, -0.17, -0.36, -0.36]], '#a98a68'); F([[0.2, -0.43], [0.27, -0.36, 0.22, -0.26], [0.13, -0.14, 0, -0.16], [0.13, -0.24, 0.2, -0.43]], '#e8d9c0', 0); F([[-0.36, -0.36], [-0.24, -0.27, -0.12, -0.2], [-0.22, -0.2, -0.36, -0.36]], '#fff', 0);
    F([[-0.33, -0.375], [-0.1, -0.46, 0.1, -0.4], [0.08, -0.24, -0.1, -0.27], [-0.24, -0.29, -0.33, -0.375]], '#7d6247', e * 0.8); for (const j of [0, 0.045, 0.09]) line(x, M([[-0.2 + j, -0.355 + j * 0.5], [-0.08 + j, -0.3 + j * 0.2, 0.03 + j * 0.3, -0.33 + j * 0.4]]), '#a98a68', e * 0.8);
    const n = Math.sin(t * 1.3) * 0.006 + 0.05 * honk, hx = 0.25 + n, hy = -0.8 - 0.02 * honk; for (const [c, w] of [[INK, 0.085 * z + 2 * e], ['#1d222b', 0.085 * z]]) line(x, M([[0.17, -0.4], [0.3, -0.56, hx, hy]]), c, w); x.translate(hx * z, hy * z); x.rotate(-0.12 * honk);
    if (honk > 0.3) { F([[0.05, -0.04], [0.18, -0.045], [0.05, 0]], '#2b2f38', e * 0.8); F([[0.05, 0.005], [0.15, 0.045], [0.04, 0.035]], '#2b2f38', e * 0.8); } else F([[0.05, -0.035], [0.17, 0.004], [0.05, 0.03]], '#2b2f38', e * 0.8); F([[-0.065, 0.02], [-0.075, -0.07, 0.01, -0.07], [0.07, -0.065, 0.068, 0], [0.06, 0.05, 0, 0.052], [-0.05, 0.055, -0.065, 0.02]], '#1d222b'); F([[-0.05, -0.01], [-0.01, -0.03, 0.02, 0], [0.015, 0.04, -0.02, 0.05], [-0.05, 0.04, -0.05, -0.01]], '#fff', 0); oval(x, 0.028 * z, -0.022 * z, Math.max(1.1, 0.012 * z), Math.max(1.1, 0.012 * z), '#fff', null); oval(x, 0.031 * z, -0.022 * z, Math.max(0.7, 0.007 * z), Math.max(0.7, 0.007 * z), '#000', null);
    F([[-0.075, -0.045], [-0.08, -0.14, 0, -0.14], [0.075, -0.138, 0.072, -0.05]], YE); F([[-0.085, -0.055], [0.105, -0.055], [0.11, -0.033], [-0.085, -0.033]], YE, e * 0.8); x.restore();
  }
  /* Mr. Li in a hard hat, facing left, with his mug and the radio control */
  const ARM = { wait: { near: [[0.0, 0.615], [0.15, 0.57]], far: [[0.045, 0.62], [0.15, 0.69]] }, win: { near: [[0.035, 0.63], [0.19, 0.655]], far: [[0.112, 0.852], [0.15, 1.02]] }, miss: { near: [[0.01, 0.61], [0.155, 0.555]], far: [[0.158, 0.862], [0.085, 1.0]] } };
  function man(x, a, b, h, m, q) {
    const to = ARM[m] || ARM.wait, s = soft(q / 0.3), hop = m === 'win' ? Math.abs(Math.sin(q * 5)) * 0.035 * Math.max(0, 1 - q / 2.4) : 0, A = {}, z = h / 170, WH = '#fff'; for (const i of ['near', 'far']) A[i] = ARM.wait[i].map((p, j) => p.map((v, w) => mix(v, to[i][j][w], s))); b -= hop * h; const at = ([u, v]) => [a - u * h, b - v * h], F = at(A.near[1]), N = at(A.far[1]);
    People.stand(Ink.dark(x), a, b, h, -1, { li: true, mood: m === 'miss' ? 'wow' : m === 'watch' ? 'flat' : 'smile', near: A.near, far: A.far });
    const gr = { d: -1, r: h * 0.086, line: INK, skin: People.SKIN, e: Math.min(1.7, Math.max(1.1, h * 0.012)) };
    if (m !== 'miss' || s < 0.3) { /* the radio stands in his other fist */ const E = at(A.far[0]); Arms.grip(x, N, { ...gr, back: [E[0] - N[0], E[1] - N[1]], turn: m === 'win' ? 0 : 0.12, draw(x, e) { line(x, [[2, -14], [4, -27]], INK, 2.4); box(x, -4.5, -15, 11, 21, 2.5, YE, INK, e); oval(x, 1, -10.500, 2.6, 2.6, G.st === 'fly' ? '#ff4b3e' : '#8a3a30', INK, 0.8); } }); }
    /* the mug, by its handle, ahead of his fist */ { const E = at(A.near[0]); Arms.grip(x, F, { ...gr, back: [E[0] - F[0], E[1] - F[1]], draw: Arms.mug('#fff8e6', { line: INK, top: '#7a4a2b' }) }); }
    const r = h * 0.086, c = [a - 0.012 * h, b - 0.878 * h], H = q => q.map(p => p.map((v, i) => i % 2 ? c[1] + v * r : c[0] - v * r)), e = Math.max(1.2, h * 0.012); poly(x, H([[-1.14, -0.5], [-1.24, -1.78, 0, -1.82], [1.16, -1.8, 1.08, -0.5]]), YE, INK, e); poly(x, H([[-0.3, -0.56], [-0.42, -1.9, 0.02, -1.94], [0.44, -1.9, 0.34, -0.56]]), '#ffdf7d', INK, e * 0.7); poly(x, H([[-1.22, -0.56], [1.3, -0.56], [1.62, -0.5, 1.56, -0.3], [-1.2, -0.3]]), YE, INK, e);
    if (m === 'miss' && s > 0.3) { /* the hand on the hat is drawn again, over it */ x.save(); x.beginPath(); x.rect(N[0] - r * 0.9, N[1] - r * 1.1, r * 1.8, r * 1.6); x.clip(); const E = at(A.far[0]); if (h >= 150) People.hand(x, [mix(E[0], N[0], 0.9), mix(E[1], N[1], 0.9)], Math.atan2(N[1] - E[1], N[0] - E[0]), r, 1, People.SKIN, INK, Math.min(1.8, h * 0.016)); else oval(x, ...N, h * 0.036, h * 0.036, People.SKIN, INK, e); x.restore(); }
  }

  /* ---------- the measurements */
  const label = (x, t, a, b, o = {}) => Game.label(x, t, a, b, { w: 750, e: EDGE, ...o }), dash = (x, q, c = 'rgba(20,32,46,.6)') => { x.setLineDash([5, 5]); line(x, q, c, 1.7, 'butt'); x.setLineDash([]); };
  function size(x, p, q, t, o = {}) { const hl = Math.min(9, Math.hypot(q[0] - p[0], q[1] - p[1]) * 0.36), a = Math.atan2(q[1] - p[1], q[0] - p[0]), one = (c, w, z) => { line(x, [p, q], c, w, 'butt'); for (const [e, s] of [[p, 0], [q, Math.PI]]) poly(x, [e, [e[0] + hl * Math.cos(a + s - 0.42), e[1] + hl * Math.sin(a + s - 0.42)], [e[0] + hl * Math.cos(a + s + 0.42), e[1] + hl * Math.sin(a + s + 0.42)]], c, z ? c : null, z); }; one(INK, 4.6, 2.6); one('#fff', 2, 0); const m = o.at || 0.5; label(x, t, mix(p[0], q[0], m) + (o.side || 1) * 9, mix(p[1], q[1], m), { s: o.s, a: (o.side || 1) > 0 ? 'left' : 'right', c: o.c || '#fff' }); }

  function draw(dt, time) {
    const { x, W, H, nar } = fit($('view'), 0.7, 1, 640), t = reduce ? 0 : time, n = G.n, r = G.r, v = val(), fs = nar ? 12.5 : 15.5, strip = nar ? 38 : 40; k = W / WIDE; FL = H - (nar ? 34 : clamp(H - strip - 4.62 * k, 38, 64)); $('gao').textContent = f(v, DIG[n]) + ' ' + UNIT[n];
    G.mt += dt; G.dt = dt; if (G.st === 'over') G.end += dt; if (G.st !== 'set' && dt) run(Math.min(dt, 0.05)); else if (G.st === 'set') still();
    if (n === 4) return street(x, W, H, nar, t, v, fs, strip);
    site(x, W, H, nar, n, strip); const F = G.F, k0 = F && F.k, since = G.hit >= 0 ? G.t - G.hit : -1, since2 = G.hit2 >= 0 ? G.t - G.hit2 : -1, bad = G.st === 'over' && !G.won, on = G.st !== 'set', e = lw();
    const lamp = n === 2 ? (on ? G.hit < 0 && Math.sin(TAU * G.a * G.rk.t) > 0 : !reduce && Math.sin(TAU * v * time) > 0) : n === 1 && on ? G.t < G.a : null; boom(x, r, G.top / S, lamp);
    if (n === 0 && k0 === 'high' && since >= 0) crack(x, since); if (n === 3 && k0 === 'high' && since2 >= 0) crack(x, since2);
    goose(x, X(SHOP + 0.5), Y(2.24), X(0.44), bad && G.mt < 1.6 ? Math.abs(Math.sin(G.mt * 6)) : 0, t); man(x, X(SHOP + 1.05), Y(2.24), X(MAN), G.mood, G.mt);
    if (n === 1) hoist(x, r, on ? G.stop >= 0 ? G.stop : G.ts : 0, since, k0, strip, nar, fs);
    if (n === 0 || n === 3) {
      const wk = k0 === 'stuck' || k0 === 'low' && n === 0 ? 'low' : k0 === 'high' && n === 0 ? 'high' : 'win'; wall(x, COL, since, wk);
      if (n === 3) post(x, r, since2, k0, fs, nar, on);
      if (!on) { const c = ballAt(); const q = c[0] + BALL + 0.13; dash(x, [P([Math.min(c[0], TIP) - 0.2, LOW]), P([TIP, LOW])]); dash(x, [P([c[0], c[1]]), P([q + 0.1, c[1]])]); size(x, P([q, c[1]]), P([q, LOW]), '', { s: fs }); label(x, 'h = ' + f(v, 2) + ' m', nar ? Math.min(X(q), X(COL - BW / 2) - 36) : X(q) + 10, nar ? Y(LOW - BALL) + 14 : Y((LOW + c[1]) / 2), { s: fs, a: nar ? 'center' : 'left', c: YE }); }
      if (since < 0) { const q = P([COL + 0.02, 5 * BH + (nar ? 0.26 : 0.17)]); label(x, n === 0 ? `Falls at ${f(r.v, 1)} m/s` : `Takes ${r.E} J`, q[0] + (n === 0 ? X(0.1) : 0), q[1], { s: fs }); }
    }
    if (n === 2) { wall(x, TIP + r.D / S + BALL + 0.19, since, 'win', true); if (G.st === 'fly' && G.hit < 0) { label(x, `Rock ${clamp(Math.ceil(G.rk.t * G.a), 1, Wreck.ROCKS)} of ${Wreck.ROCKS}`, X(TIP), Y(r.L / S + LOW + 0.5), { s: fs }); label(x, `Shown ${pace(G.a)} times as fast`, X(0.12), Y(0) + (nar ? 16 : 20), { s: fs - 2, a: 'left' }); } }
    if (n === 1) { label(x, on ? G.t < G.a ? `${nar ? 'Go' : 'Letting go'} in ${f(Math.max(0, G.a - G.t), 1)} s` : '' : `Wait: ${f(v, 2)} s`, X(nar ? HOIST - 0.42 : 3.85), Y(1.32), { s: fs, a: nar ? 'right' : 'center', c: YE }); }
    ball(x, r, (n === 0 || n === 1 || n === 3) && (!on || n === 1 && G.t < G.a)); if (n === 3 && !on && !nar) { const c = P(ballAt()); label(x, r.m + ' kg', c[0], c[1] + 1, { s: 12.5 }); }
    if (bad && G.mt < 1.6) Ink.say(x, 'HONK!', X(SHOP + 0.34), Y(2.62), W, H, { s: nar ? 12 : 15, top: strip + 4, gap: 9, side: -1 }); Game.banner(x, W, nar, strip);
  }
  /* job 2: blocks come down between two rails. j counts them from the decaf block, -1 is the one below it */
  function hoist(x, r, t, since, kind, strip, nar, fs) {
    const e = lw(), F = G.F, z = 0.42, y = j => LOW + (r.d - r.u * t) / S + j * GAP, H0 = strip + 2, hitJ = F && since >= 0 ? F.j : 9; x.save(); x.beginPath(); x.rect(0, H0, 1e4, Y(0) - H0); x.clip(); for (const u of [HOIST - 0.33, HOIST + 0.33]) { line(x, [[X(u), H0], [X(u), Y(0)]], INK, e * 4, 'butt'); line(x, [[X(u), H0], [X(u), Y(0)]], '#8d9ab0', e * 2, 'butt'); } line(x, [[X(HOIST), H0], [X(HOIST), Y(0)]], INK, e * 1.3); for (let q = (r.u * t / S) % 0.16 - 0.16; q < 6; q += 0.16) { const v = Y(5.6 - q); if (v > H0) line(x, [[X(HOIST) - 2.6, v], [X(HOIST) + 2.6, v]], INK, e); }
    for (let j = -4; j < 4; j++) { let b = y(j), a = HOIST; if (b < -0.4 || b > 6) continue; if (j === hitJ && kind !== 'gap') { if (kind === 'win') { x.restore(); const p = thrown({ x0: HOIST, y0: b, h: z, vy: 2.2, x1: HOIST + 1.1, turn: Math.PI * 2 }, since); brick(x, p[0], p[1], z, z, p[2], 'DECAF'); x.save(); x.beginPath(); x.rect(0, H0, 1e4, Y(0) - H0); x.clip(); continue; } if (kind === 'crate') { beans(x, since, b); continue; } }
      if (j === 0) brick(x, a, b, z, z, kind === 'edge' && since >= 0 ? 0.16 * Math.sin(since * 11) * Math.exp(-1.8 * since) : 0, 'DECAF'); else crate(x, a, b, z); }
    x.restore(); box(x, X(HOIST - 0.46), Y(0.06), X(0.92), X(0.1), 2, '#566176', INK, e); if (since >= 0 && kind !== 'gap') dust(x, HOIST, 0.5, since, 0.7, 3);
    if (t === 0) { const q = X(HOIST + 0.55); dash(x, [P([TIP + 0.35, LOW]), P([HOIST + 0.72, LOW])]); dash(x, [P([HOIST + 0.25, LOW + r.d / S]), P([HOIST + 0.72, LOW + r.d / S])]); size(x, [q, Y(LOW + r.d / S)], [q, Y(LOW)], f(r.d, 2) + ' m', { s: fs, at: 0.3 }); } if (G.st === 'over') return; const m = P([HOIST - 0.52, LOW + 1.75]); Ink.arrow(x, m[0], m[1], m[0], m[1] + X(0.5), YE, nar ? 3 : 4.5); label(x, f(r.u, 2) + ' m/s', m[0] - 6, m[1] + X(0.2), { s: fs, a: 'right', c: YE });
  }
  function beans(x, t, at) { for (let i = 0; i < 26; i++) { const b = { x0: HOIST, y0: at, h: 0.05, vy: 1 + 3 * rand(i), x1: HOIST - 0.7 + 2.5 * rand(i + 30), turn: 6 * rand(i + 60) }, p = thrown(b, t), [u, v] = P(p); oval(x, u, v, X(0.055), X(0.038), '#6b3f20', INK, lw() * 0.6, p[2]); } for (let i = 0; i < 5; i++) { const p = thrown({ x0: HOIST, y0: at, h: 0.08, vy: 1.5 + rand(i), x1: HOIST - 0.5 + 0.5 * i, turn: Math.PI * (i % 2 ? 1 : 2) }, t); brick(x, p[0], p[1], 0.36, 0.09, p[2], '', '#c98f4e'); } }
  /* job 4: the second block on its post, with the height that the ball must reach */
  function post(x, r, t, kind, fs, nar, on) {
    const e = lw(), a = TIP + touch3(r) / S + BALL + 0.21, b = LOW + r.H / S, z = 0.42; box(x, X(a - 0.06), Y(b - z / 2 - 0.05), X(0.12), X(b - z / 2 - 0.05), 1, '#8d9ab0', INK, e); box(x, X(a - 0.24), Y(b - z / 2), X(0.48), X(0.07), 1, '#566176', INK, e); box(x, X(a - 0.2), Y(0.07), X(0.4), X(0.07), 1, '#566176', INK, e);
    if (t < 0) brick(x, a, b, z, z, 0, 'DECAF'); else if (kind === 'high') flyer(x, a, b, z, z, t, 'DECAF'); else { const u = clamp(t / 0.65, 0, 1) ** 2; if (t < 0.65) brick(x, a + 0.24 * u, b + 0.05 * Math.sin(u * 3), z, z, u * 0.9, 'DECAF'); else { const p = thrown({ x0: a + 0.24, y0: b, h: z, vy: 0.1, x1: a + 0.3, on: 0.07, turn: Math.PI / 2 - 0.9 }, t - 0.65); brick(x, p[0], p[1], z, z, 0.9 + p[2], 'DECAF'); } dust(x, a + 0.3, 0.16, t - 1.05, 0.5, 8); }
    if (!on || kind === 'low') { const q = X(a - 0.42), c = Y(LOW); dash(x, [P([TIP + 0.35, LOW]), [q + X(0.2), c]]); dash(x, [[q - X(0.16), Y(b)], [q + X(0.26), Y(b)]]); size(x, [q, Y(b)], [q, c], '', { s: fs }); label(x, f(r.H, 2) + ' m', X(a - 0.14), Y(b + 0.36), { s: fs }); }
  }

  /* ---------- job 5: a street with three towers */
  /* Once the last tower is down, the view goes in on the rubble and the coffee shop (END.NEAR), so everything is drawn larger from the same measures: sizes times z, moved by (mx, my) */
  const END = { NEAR: [0.7, 2.1], TIP: 2.3, DOWN: 3.35, BURST: 4.1 };
  function street(x, W1, H1, nar, t, v, fs, strip) {
    const u = G.st === 'over' && G.won ? reduce ? 60 : G.mt : -1, near = u < 0 ? 0 : soft((u - END.NEAR[0]) / (END.NEAR[1] - END.NEAR[0])), z = 1 + (nar ? 1.9 : 1.75) * near, b1 = H1 - (nar ? 42 : 66), cx = W1 * (nar ? 0.527 : 0.53), mx = mix(cx, W1 / 2, near) - cx * z, my = mix(b1, H1 * (nar ? 0.68 : 0.755), near) - b1 * z, W = W1 * z, H = H1 * z; k *= z; FL *= z; x.save(); x.translate(mx, my);
    const r = G.r, e = lw() * 0.85, base = b1 * z, on = G.st === 'fly', fly = on && G.t < 7, hum = fly ? Math.sin(G.ph || 0) * 1.8 : u > END.BURST - 0.6 && u < END.BURST + 0.2 ? Math.sin(u * 60) * 1.5 : 0, fh = (b1 - strip - (nar ? 46 : 58)) / 9.15 * z, w = W * 0.165, at = [0.12, 0.4, 0.875].map(q => q * W), n = [r.N, r.N - r.cut, r.c], bad = G.st === 'over' && !G.won; /* one storey is 3.3 m, so a person is half a storey tall */
    /* far away things grow less when the view goes in */ const zf = 1 + (z - 1) * 0.32, far = c => { const F = fh / z * zf; c.save(); c.translate(-mx, -my); const b = b1 * z + my, X0 = mix(cx, W1 / 2, near) - cx * zf; c.save(); c.beginPath(); c.rect(0, 0, W1, H1); c.clip(); sky(c, W1, H1, strip, b1); for (let i = 0; i < 12; i++) { const h = F * (2.2 + 2.2 * rand(i + 3)), l = X0 + W1 * (i * 0.09 - 0.02) * zf, w0 = W1 * 0.075 * zf; c.fillStyle = i % 2 ? '#93b8c8' : '#9dc0ce'; c.fillRect(l, b - h, w0, h); if (near > 0) { c.fillStyle = `rgba(196,222,231,${(0.75 * near).toFixed(3)})`; for (let q = 0; q < h / F * 2 - 1; q++) for (let j = 0; j < 4; j++) if (rand(i * 31 + q * 7 + j) > 0.4) c.fillRect(l + w0 * (0.12 + j * 0.21), b - h + F * (0.18 + q * 0.5), w0 * 0.11, F * 0.24); } } c.restore(); c.restore(); }, back = c => { far(c); c.fillStyle = '#c4ccd1'; c.fillRect(0, base, W, H); c.fillStyle = '#a9b3b9'; c.fillRect(0, base + fh * 0.16, W, H); c.fillStyle = '#6c7884'; c.fillRect(0, base + fh * 0.24, W, H); c.fillStyle = '#f4e3a4'; for (let i = 0; i < 14; i++) c.fillRect(W * (0.02 + i * 0.075), H - (H - base) * 0.17, W * 0.04, Math.max(1.6, fh * 0.05));
      for (const u of [0.245, 0.525, 0.765]) { const a = W * u, z = fh * 0.62; line(c, [[a, base], [a, base - z]], '#5a4030', Math.max(2, fh * 0.09)); for (const [p, q, m] of [[-0.24, 0.95, 0.3], [0.24, 0.98, 0.3], [0, 1.3, 0.36]]) oval(c, a + p * z, base - q * z, m * z, m * z, '#5f9c6c', INK, e * 0.8); for (const [p, q, m] of [[-0.2, 0.98, 0.24], [0.2, 1.0, 0.24], [0, 1.28, 0.3], [0, 1.02, 0.28]]) oval(c, a + p * z, base - q * z, m * z, m * z, '#6fae7c', null); } }; if (near) back(x); else Game.put(x, Game.sheet(x, 'wreck-street', [k, base].map(q => q.toFixed(2)).join(), W, H, back), 0, 0);
    x.save(); x.translate(hum, 0); const E = u >= 0 ? finale(at[1], base, w, fh, W) : null; if (E && G.tw[1].q > 0.55) lastWall(x, E, u, e, false);
    ['lib', 'red', 'hotel'].forEach((kind, i) => { const b = G.tw && G.tw[i], y = b ? b.y : 0, sw = u => clamp(y, -10, 10) * W * 0.0045 * (u * u * (3 - u) / 2); tower(x, at[i], base, w, n[i], fh, sw, kind, b && b.fell >= 0 ? b.q : -1, i === 1 ? r.cut : 0, e);
      if (!(b && b.fell >= 0) && near < 0.02) { const top = base - (i === 1 ? r.N : n[i]) * fh - (i === 1 ? 5 : 13), s = nar ? 11.5 : 14.5; label(x, i === 1 ? `top ${r.cut} gone` : n[i] + ' storeys', at[i], top - 8, { s }); label(x, ['Library', `Decaf: ${r.N} storeys,`, 'Hotel'][i], at[i], top - 8 - s * 1.2, { s }); } });
    corner(x, W * 0.645, base, W * 0.2, fh, nar, e); if (E) lastWall(x, E, u, e, true); x.restore(); goose(x, W * 0.605 + hum, base - fh * 1.3, fh * 0.3, bad && G.mt < 1.6 || u > END.BURST && u < END.BURST + 1.6 ? Math.abs(Math.sin(G.mt * 6)) : 0, t); man(x, W * 0.665 + hum, base - fh * 1.3, fh * 0.506, G.mood, G.mt); if (E) fountain(x, E, u);
    truck(x, W * (0.34 - 0.42 * Math.max(0, (u - 0.4) / 1.8) ** 2) + hum, H - (H - base) * 0.3, fh * 0.78, on ? G.ph || 0 : reduce ? 0 : TAU * v * t, e); if (near < 0.02) label(x, 'f = ' + f(v, 2) + ' Hz', W * 0.34 + fh * 1.05, H - (H - base) * 0.42, { s: fs, c: YE, a: 'left' }); if (bad && G.mt < 1.6) Ink.say(x, 'HONK!', W * 0.59, base - fh * 1.62, W, H, { s: nar ? 12 : 15, gap: 9, side: -1 }); x.restore(); k /= z; FL /= z;
    if (E && u > END.BURST + E.T + 0.5) Ink.say(x, 'Real espresso!', E.li[0] + mx, E.li[1] + my, W1, H1, { s: nar ? 13 : 16, top: strip + 6, gap: Math.max(11, E.h * 0.24), side: 1 }); Game.banner(x, W1, nar, strip);
    if (E && G.dt && !reduce) { for (const [T, s, o] of [[END.DOWN, 'thud', { k: 0.6 }], [END.DOWN, 'crunch', { gain: 0.7 }], [END.BURST, 'whump', { gain: 0.8 }], [END.BURST + 0.1, 'honk', { gain: 0.8 }]]) if (u >= T && u - G.dt < T) Sfx.play(s, o); if (u > END.BURST - 0.6 && u < END.BURST) Sfx.hold('quake', 0.35, 1); if (u > END.TIP + 0.2 && u < END.DOWN) Sfx.hold('scrape', 0.35, 0.8); if (u > END.BURST) Sfx.hold('wash', 0.4 * clamp((u - END.BURST) * 3, 0, 1), 1.1); }
  }
  /* ---------- the end of the last job. One wall of the decaf factory still stands. It tips over, away from the shop, and breaks the pipe that was behind it: the factory sat on real espresso.
     finale: where everything is. The streams are thrown coffee: g is 9.81 m/s² at the scale of the street, where a storey is 3.3 m. One stream is aimed at Mr. Li's mug, and none lands on the shop */
  function finale(a, base, w, fh, W) {
    const m = fh / 3.3, g = 9.81 * m, h = fh * 0.506, roof = base - fh * 1.3, mug = [W * 0.665 - 0.272 * h, roof - 0.703 * h], p = [a + 0.205 * w, base - 0.96 * fh], up = 7.6 * m - (base - p[1]), vy = Math.sqrt(2 * g * up), T = vy / g + Math.sqrt(2 * (up - (p[1] - mug[1])) / g), J = [[-2.3, 8.3, 0.26], [1.25, 7.8, 0.24], [-1.25, 9.7, 0.34], [0.8, 10.2, 0.32]].map(([vx, v, d], i) => { const V = [vx * m, v * m], y = base + (0.02 + 0.05 * (i % 2)) * fh - p[1]; return { v: V, w: d * m, T: (V[1] + Math.sqrt(V[1] ** 2 + 2 * g * y)) / g }; });
    return { a, base, w, fh, m, g, p, mug, T, h, to: { v: [(mug[0] - p[0]) / T, vy], w: Math.max(3.2, 0.095 * m), T }, J, li: [W * 0.665 + 0.07 * h, roof - 0.93 * h] };
  }
  function lastWall(x, E, u, e, front) {
    const { a, base, w, fh } = E, W0 = 0.46 * w, H0 = 1.5 * fh, l = a - 0.08 * w;
    /* the pipe that the wall hides */ if (!front) { const out = u > END.BURST, sh = u > END.BURST - 0.6 ? 1.2 * Math.sin(u * 70) * (out ? 0.4 : 1) : 0, X = s => E.p[0] + s * fh, Y = v => base - v * fh, R = (s, v, p, q, c, r = 1, ed = e) => box(x, X(s) + sh, Y(v + q), p * fh, q * fh, r, c, INK, ed);
    R(-0.085, -0.02, 0.17, 0.94, '#8d9ab0'); if (out) poly(x, [[X(-0.12) + sh, Y(0.88)], [X(-0.15) + sh, Y(1.01)], [X(-0.07) + sh, Y(0.96)], [X(0), Y(1.0)], [X(0.07) + sh, Y(0.95)], [X(0.15) + sh, Y(1.02)], [X(0.12) + sh, Y(0.88)]], '#aeb9ca', INK, e); else { R(-0.12, 0.88, 0.24, 0.08, '#aeb9ca'); oval(x, X(0) + sh, Y(1.0), 0.075 * fh, 0.04 * fh, '#d9463e', INK, e); }
    R(-0.33, 0.64, 0.66, 0.17, '#3b2418', 2); txt(x, 'ESPRESSO', X(0) + sh, Y(0.722), { a: 'center', s: fh * 0.115, w: 800, c: '#ffe6b0' }); }
    if (!front) { /* it rocks, tips about its lower left corner faster and faster, as a falling wall does, and comes to rest on the rubble */
      const tip = u < 1.3 ? 0 : u < END.TIP ? 0.03 * Math.sin((u - 1.3) * 7) * clamp((u - 1.3) * 2, 0, 1) : 1.42 * clamp((Math.cosh(3 * (u - END.TIP) / (END.DOWN - END.TIP)) - 1) / (Math.cosh(3) - 1), 0, 1) - (u > END.DOWN ? 0.05 * Math.sin(Math.min(1, (u - END.DOWN) * 4) * Math.PI) : 0);
      x.save(); x.translate(l, base); x.rotate(-tip); const P = (s, v) => [s * W0, -v * H0], Q = (q, c, w1 = e) => poly(x, q.map(p => P(...p)), c, w1 ? INK : null, w1), jag = [[0, 0], [0, 0.93], [0.07, 0.9], [0.12, 0.99], [0.2, 0.95], [0.3, 1.02], [0.4, 0.97], [0.47, 1.0], [0.56, 0.9], [0.68, 0.94], [0.76, 0.86], [0.86, 0.9], [0.93, 0.8], [1, 0.84], [1, 0]];
      Q(jag, RED); /* bricks */ x.save(); x.beginPath(); jag.forEach((p, i) => i ? x.lineTo(...P(...p)) : x.moveTo(...P(...p))); x.closePath(); x.clip(); x.strokeStyle = '#b83a31'; x.lineWidth = Math.max(0.5, e * 0.45); x.beginPath(); for (let i = 1; i < 26; i++) { const y = i / 25 * 1.03; x.moveTo(...P(0, y)); x.lineTo(...P(1, y)); for (let s = i % 2 ? 0.05 : 0.1; s < 1; s += 0.1) { x.moveTo(...P(s, y)); x.lineTo(...P(s, y - 0.041)); } } x.stroke(); x.restore(); Q(jag, null);
      for (const s of [0.1, 0.42, 0.72]) { Q([[s, 0.32], [s + 0.18, 0.32], [s + 0.18, 0.5], [s, 0.5]], '#8fc4d8', e * 0.8); Q([[s + 0.02, 0.5], [s + 0.07, 0.4], [s + 0.11, 0.46], [s + 0.18, 0.35], [s + 0.18, 0.5]], '#dff0f6', e * 0.5); } Q([[0.05, 0.57], [0.95, 0.57], [0.95, 0.8], [0.05, 0.8]], CR, e); x.save(); x.translate(...P(0.5, 0.68)); txt(x, 'DECAF', 0, 0, { a: 'center', s: H0 * 0.19, w: 800, c: RED }); x.restore(); Q([[0.1, 0], [0.1, 0.2], [0.34, 0.2], [0.34, 0]], '#6b2620', e * 0.8);
      x.restore(); return; }
    for (const m of [0, 0.3]) dust(x, (l - 0.35 * w) / k, (FL - base) / k, u - END.DOWN - m, 0.36 * w / k * 1.6, 40 + m * 20);
  }
  function fountain(x, E, u) {
    const s = u - END.BURST; if (s < 0) return; const { p, g, base, fh } = E, land = q => Coffee.at(p, q.v, g, q.T)[0], wet = clamp((s - 2) / 3, 0, 1); if (wet) oval(x, p[0] - 0.15 * fh, base + 0.1 * fh, fh * 1.6 * wet, fh * 0.09 * wet, Coffee.C.dark, Coffee.C.line, 1.2);
    const start = Math.min(1, 0.35 + s * 1.4); /* the pressure comes up: until then the coffee does not get so high */ for (const q of E.J) Coffee.jet(x, p, q.v.map(v => v * start), g, s, { w: q.w, land: q.T * start });
    /* where a stream turns over, it heaps up */ for (const q of E.J) { const v = q.v[1] * start, T = v / g, a = Coffee.at(p, [q.v[0] * start, v], g, T); if (s > T) for (const [c, m] of [[Coffee.C.line, 1.4], [Coffee.C.dark, 0], [Coffee.C.light, -1]]) for (let i = 0; i < 5; i++) { const w = q.w * (0.52 + 0.18 * rand(i + q.w)) * clamp((s - T) * 6, 0, 1), o = [a[0] + (i - 2) * q.w * 0.36, a[1] + q.w * (0.12 + 0.24 * Math.abs(i - 2) - 0.1 * Math.sin(s * 7 + i * 2))]; if (m < 0) { if (i % 2 && w > 3) line(x, [[o[0] - w * 0.4, o[1] - w * 0.25], [o[0], o[1] - w * 0.6, o[0] + w * 0.4, o[1] - w * 0.3]], c, w * 0.2); } else oval(x, ...o, w + m, w + m, c, null); } }
    for (const q of E.J) if (s > q.T + 0.1) Coffee.crown(x, land(q), base + 0.05 * fh, fh * 0.17, s + q.T);
    const w = Math.max(0, s - 0.55), q = E.to; Coffee.jet(x, p, q.v, g, w, { w: q.w, land: q.T }); if (w > q.T) Coffee.crown(x, E.mug[0], E.mug[1], E.h * 0.06, s);
  }
  /* the coffee shop on its corner: one storey, so at 10 Hz it is far too stiff for the truck */
  function corner(x, a, base, w, fh, nar, e) {
    const h = fh * 1.22, B = (u, v, p, q, c, l = e) => box(x, a + u * w, base - (v + q) * h, p * w, q * h, 1, c, INK, l); B(-0.5, 0, 1, 1, '#c8674a'); B(-0.53, 0.97, 1.06, 0.08, '#7a4526'); B(-0.43, 0.12, 0.5, 0.4, '#ffdf9e', e * 0.8); for (const u of [-0.3, -0.14]) line(x, [[a + u * w, base - 0.12 * h], [a + u * w, base - 0.52 * h]], '#8a5a2c', e * 0.8, 'butt'); B(0.2, 0, 0.17, 0.52, '#3f6f5f', e * 0.8);
    for (let i = 0; i < 10; i++) { const u = a + (-0.5 + i * 0.1) * w, d = w * 0.1; poly(x, [[u, base - 0.68 * h], [u + d, base - 0.68 * h], [u + d, base - 0.56 * h], [u + d / 2, base - 0.51 * h, u, base - 0.56 * h]], i % 2 ? '#fff' : '#e5484d', INK, e * 0.5); } B(-0.45, 0.7, 0.9, 0.22, '#3b2418', e * 0.8); txt(x, nar ? 'COFFEE' : 'MR. LI’S COFFEE', a, base - 0.805 * h, { a: 'center', s: Math.min(h * 0.19, w * (nar ? 0.2 : 0.098)), w: 800, c: '#ffe6b0' });
  }
  const LOOK = { lib: ['#7f98b5', '#64809f', '#dcebf7', '#f7e2a8'], red: ['#d9463e', '#a93029', '#ffd0cc', '#6b2620'], hotel: ['#e8c48c', '#c99c5c', '#fff3dc', '#8a5a2c'] };
  function tower(x, a, base, w, n, fh, sw, kind, q, cut, e) {
    const [c0, c1, c2, c3] = LOOK[kind], X0 = u => a - w / 2 + sw(u), fall = q >= 0 ? clamp((q / 1.1) ** 2, 0, 1) : 0, sink = fall * n * fh; if (cut && q < 0) { x.setLineDash([4, 4]); for (let i = 0; i < cut; i++) box(x, a - w / 2, base - (n + i + 1) * fh, w, fh, 0, 'rgba(255,255,255,.22)', '#7c4a4a', 1.2); x.setLineDash([]); }
    x.save(); if (q >= 0) { x.beginPath(); x.rect(-50, -50, 1e4, base + 50); x.clip(); }
    for (let i = 0; i < n; i++) { const u = i / n, v = (i + 1) / n, y0 = base - i * fh + sink, y1 = y0 - fh; if (y1 > base) continue; const l0 = X0(u), l1 = X0(v), jit = q >= 0 ? (rand(i) - 0.5) * fall * w * 0.12 : 0, K = (s, b) => [mix(l0, l1, b) + w * s + jit, mix(y0, y1, b)]; poly(x, [K(0, 0), K(1, 0), K(1, 1), K(0, 1)], c0, null); poly(x, [K(0.87, 0), K(1, 0), K(1, 1), K(0.87, 1)], c1, null); line(x, [K(0, 1), K(1, 1)], c1, Math.max(1, e * 0.7), 'butt');
      if (i === 0) { poly(x, [K(0.36, 0), K(0.52, 0), K(0.52, 0.8), K(0.36, 0.8)], c3, null); for (const s of [0.08, 0.6]) poly(x, [K(s, 0.15), K(s + 0.22, 0.15), K(s + 0.22, 0.75), K(s, 0.75)], c2, null); } else for (let m = 0; m < 4; m++) { const s = 0.07 + m * 0.2, lit = rand(i * 7 + m * 3 + w) > 0.5; poly(x, [K(s, 0.24), K(s + 0.13, 0.24), K(s + 0.13, 0.78), K(s, 0.78)], kind === 'red' ? (lit ? '#7c2a24' : '#8f3a33') : lit ? c2 : kind === 'lib' ? '#4b6480' : '#a87a42', null); }
      for (const s of [0, 1]) line(x, [K(s, 0), K(s, 1)], INK, e, 'butt'); }
    const T = (s, h) => [X0(1) + w * s, base - n * fh + sink - h]; if (kind === 'red') { for (const s of [0.12, 0.3, 0.52, 0.7, 0.88]) line(x, [T(s, 0), T(s + 0.02, fh * 0.45)], '#5a3a34', e * 0.9); line(x, [T(0, 0), T(0.16, 3), T(0.3, 0), T(0.5, 4), T(0.66, 1), T(0.84, 4), T(1, 0)], INK, e * 1.2); } else { poly(x, [T(-0.03, 0), T(1.03, 0), T(1.03, 5), T(-0.03, 5)], c1, INK, e); for (const s of [0.25, 0.45]) box(x, T(s, 5)[0], T(s, 5)[1] - 6, w * 0.12, 6, 0, c1, INK, e * 0.8); }
    x.restore(); if (q >= 0) { const g = clamp(q / 0.9, 0, 1); for (let i = 0; i < 11; i++) { const s = (rand(i + 4) - 0.5) * w * 1.35, z = w * (0.1 + 0.07 * rand(i)) * g, y = base - (1 - Math.abs(s) / w) * w * 0.26 * g * rand(i + 9); poly(x, [[a + s - z, base + 1], [a + s - z * 0.8, y - z * 0.6], [a + s + z * 0.4, y - z], [a + s + z, base + 1]], i % 3 ? c0 : c1, INK, e * 0.8); if (fh > 48) { /* seen from close by, the pieces show their bricks */ const G0 = [[a + s - z, base + 1], [a + s - z * 0.8, y - z * 0.6], [a + s + z * 0.4, y - z], [a + s + z, base + 1]], sl = -0.34; x.save(); x.beginPath(); G0.forEach((p, j) => j ? x.lineTo(...p) : x.moveTo(...p)); x.closePath(); x.clip(); x.globalAlpha *= clamp((fh - 48) / 25, 0, 1); x.strokeStyle = i % 3 ? '#b2362d' : '#87211b'; x.lineWidth = Math.max(0.6, e * 0.55); x.beginPath(); const d = fh * 0.085; for (let q = -14; q < 22; q++) { const y0 = base - q * d; x.moveTo(a + s - z * 1.2, y0); x.lineTo(a + s + z * 1.2, y0 + sl * 2.4 * z); for (let j = q % 2 ? 0 : 0.5; j < 2.4 * z / (d * 2); j++) { const X1 = j * d * 2; x.moveTo(a + s - z * 1.2 + X1, y0 + sl * X1); x.lineTo(a + s - z * 1.2 + X1 + d * 0.3, y0 + sl * X1 - d); } } x.stroke(); if (i % 4 === 1) { const p = [a + s - z * 0.25, base - (base - y + z * 0.7) * 0.45]; poly(x, [[p[0], p[1]], [p[0] + fh * 0.26, p[1] - fh * 0.09], [p[0] + fh * 0.22, p[1] - fh * 0.42], [p[0] - fh * 0.04, p[1] - fh * 0.33]], '#6b2620', INK, e * 0.7); poly(x, [[p[0], p[1]], [p[0] + fh * 0.16, p[1] - fh * 0.055], [p[0] + fh * 0.05, p[1] - fh * 0.2]], '#8fc4d8', INK, e * 0.5); } x.restore(); poly(x, G0, null, INK, e * 0.8); } } for (const m of [0, 0.35, 0.7]) dust(x, (a - 0) / k, (FL - base) / k, q - m, 1.5, m * 20); }
  }
  /* the truck and the hammer that shakes the street */
  function truck(x, a, b, z, ph, e) {
    const B = (u, v, w, h, r, c, ed = INK, l = e) => box(x, a + u * z, b - (v + h) * z, w * z, h * z, r * z, c, ed, l); oval(x, a, b - 0.01 * z, 1.25 * z, 0.06 * z, 'rgba(20,32,46,.25)', null); const y = 0.05 + 0.07 * (1 + Math.cos(ph)); B(-0.42, 0.42, 0.1, 0.95, 0.01, '#8d9ab0'); B(0.12, 0.42, 0.1, 0.95, 0.01, '#8d9ab0'); B(-0.2, y + 0.12, 0.2, 0.95, 0.02, '#c9d3e4'); B(-0.36, y - 0.05, 0.52, 0.18, 0.03, '#566176'); B(-0.5, 1.3, 0.8, 0.16, 0.03, YED);
    B(-1.15, 0.3, 0.68, 0.16, 0.02, '#3b4454'); B(0.2, 0.3, 0.75, 0.16, 0.02, '#3b4454'); B(-1.12, 0.45, 0.6, 0.38, 0.04, YE); poly(x, [[0.32, 0.45], [1.02, 0.45], [1.04, 0.78], [0.84, 0.86], [0.7, 1.22], [0.32, 1.22]].map(([u, v]) => [a + u * z, b - v * z]), YE, INK, e); poly(x, [[0.42, 0.84], [0.76, 0.84], [0.64, 1.13], [0.42, 1.13]].map(([u, v]) => [a + u * z, b - v * z]), '#cfeaf3', INK, e * 0.8); B(0.93, 0.52, 0.09, 0.1, 0.02, CR);
    for (const u of [-0.88, 0.68]) { oval(x, a + u * z, b - 0.2 * z, 0.2 * z, 0.2 * z, '#2b3240', INK, e); oval(x, a + u * z, b - 0.2 * z, 0.09 * z, 0.09 * z, '#c9d3e4', INK, e * 0.8); }
  }
  function setup() {
    $('gseg').querySelectorAll('button').forEach(b => { b.onclick = () => start(+b.dataset.v); }); $('ggo').onclick = go; $('gnew').onclick = () => { if (G.st !== 'fly') start(G.n); }; $('ga').addEventListener('input', () => { if (G.st === 'fly' && G.early) again(); else if (G.st === 'over' && !G.won) ready(); });
    /* the goose's honk, from Find the Goose */ if (!Sfx.bank.honk) Sfx.bank.honk = { s: 0.95, top: 0.24, soft: 0.7, make(o, R, k, n) { const F = [[640, 260, 0.2], [1180, 200, 1], [2300, 380, 1.5]].map(([h, b, a]) => { const g = Math.exp(-Math.PI * b / R); return { c: 2 * g * Math.cos(TAU * h / R), g: g * g, a: a * (1 - g), y1: 0, y2: 0 }; }); for (const [at, a] of [[0, 1], [0.48, 0.85]]) { let w = 0; for (let i = Math.round(at * R), t = 0; t < 0.42 && i < o.length; i++, t += 1 / R) { const hi = t > 0.085, u = hi ? (t - 0.085) / 0.27 : t / 0.085, fr = (hi ? 545 - 75 * u * u : 330 + 40 * u) * (1 + 0.012 * n()), e = hi ? Math.min(1, u * 14 + 0.45) * Math.max(0, 1 - Math.max(0, u - 0.62) / 0.38) : 0.62 * Math.min(1, t / 0.014); w = (w + fr / R) % 1; const s = ((w < 0.28 ? 1 - w / 0.28 * 0.4 : -0.31) + 0.1 * n()) * e; let y = 0; for (const q of F) { const v = s + q.c * q.y1 - q.g * q.y2; q.y2 = q.y1; q.y1 = v; y += q.a * v; } o[i] += a * y; } } } };
    Sfx.use('thud', 'crunch', 'knock', 'boom', 'claps', 'toggle', 'quake', 'honk', 'scrape', 'whump', 'wash'); start(0); Game.setup({ canvas: 'view', aria: 'A demolition site. A crane holds a wrecking ball beside an old decaf factory, and Mr. Li’s coffee shop stands next door. A goose in a hard hat watches.', draw, leave() { Sfx.cut(); if (G.st !== 'set') ready(); } });
  }
  return { G, setup, start, go, ready, draw, man };
})();
