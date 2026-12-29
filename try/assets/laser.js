/* The physics of Laser Heist (sph4u/refraction.html, SPH4U 9.2). No drawing in here, so it can be tested alone. Metres and degrees; y is up from the floor. Air has n = 1.00.
   Each lock is one problem. a is the number that the student sets:
     0  a mirror          the law of reflection: the beam turns by twice the tilt. tan(2a) = d / h
     1  out of glass      Snell's law from glass into air. tan θ₂ = h / d, then n sin a = sin θ₂
     2  a tank of syrup   Snell's law, solved for n: tan θ₂ = x / D, then a = sin θ₁ / sin θ₂
     3  the critical angle   the smallest angle that keeps all the light in: sin a = 1 / n
     4  a pipe of jelly   critical angle at the side, 90° minus it inside, Snell's law at the end, then half of 90° − θ₁ for the mirror
   A path is a list of points, with where it ended and any light that leaks out. */
const Heist = (() => {
  const D = Math.PI / 180, sin = a => Math.sin(a * D), cos = a => Math.cos(a * D), tan = a => Math.tan(a * D), asin = v => Math.asin(v) / D, atan = v => Math.atan(v) / D;
  const DOOR = { x: 6.68, y: 1.55, r: 1.15 }, SEE = [1.55, 2.4], CEIL = 4.35, WALL = 7.95, PIPE = { x0: 2.75, x1: 5.4, y: 2.55, h: 0.44, gap: 0.5 }, HALF = { x: 3.3, y: 2.3, r: 0.72 }, TANK = { x0: 2.3, x1: 5.0, foot: 0.12, x: 2.95 };
  const TOL = [0.5, 0.5, 0.015, 0, 0], KEEP = 0.1, ROOM = 1.5, HIGH = 0.75;
  const GLASS = [['acrylic', 1.49], ['crown glass', 1.52], ['flint glass', 1.66], ['sapphire', 1.77], ['quartz', 1.46], ['heavy flint glass', 1.80]];
  function answer(r) {
    if (r.n === 0) return atan(r.d / r.h) / 2;
    if (r.n === 1) return asin(sin(atan(r.h / r.d)) / r.g);
    if (r.n === 2) return sin(r.i) / sin(atan(r.x / r.D));
    if (r.n === 3) return asin(1 / r.g);
    const c = asin(1 / r.g); return (90 - asin(r.g * sin(90 - c))) / 2;
  }
  /* what happens: k is 'win' or what went wrong, path the beam in the room, leak any light that gets out, at the place where the beam ends */
  /* a miss never touches the sensor in the picture: a close one is drawn just clear of it (u: the way the beam goes, axis 0: a sensor on the floor, 1: on the door) */
  const CLEAR = [0.2, 0.2, 0.15, 0.155], off2 = (p, c, u, axis, n) => { const d = p[axis] - c, far = CLEAR[n] / Math.max(0.35, Math.abs(u[1 - axis])); if (Math.abs(d) < far) p[axis] = c + (d < 0 ? -1 : 1) * far; return p; };
  /* how much of the light stays in the jelly at a bounce that is too steep, from Fresnel's equations. At most 0.4 is drawn, so that it is gone before the far end */
  const stays = (g, i) => { const a = cos(i), s = Math.min(1, g * sin(i)), b = Math.sqrt(1 - s * s), q = (g * a - b) / (g * a + b), p = (a - g * b) / (a + g * b); return Math.min(0.4, (q * q + p * p) / 2); };
  function fire(r, a) {
    const A = answer(r), off = a - A, to = (p, u) => { /* from p along u to the room's edge or the vault */ const t = []; if (u[1] > 0) t.push([(CEIL - p[1]) / u[1], 'ceiling']); if (u[1] < 0) t.push([-p[1] / u[1], 'floor']); if (u[0] > 0) t.push([(WALL - p[0]) / u[0], 'wall'], [(DOOR.x - p[0]) / u[0], 'door']); if (u[0] < 0) t.push([(0 - p[0]) / u[0], 'wall']); const ok = t.filter(q => q[0] > 1e-9 && (q[1] !== 'door' || Math.hypot(p[1] + u[1] * q[0] - DOOR.y) < DOOR.r)).sort((m, n) => m[0] - n[0])[0]; return { p: [p[0] + u[0] * ok[0], p[1] + u[1] * ok[0]], what: ok[1] }; };
    if (r.n === 0) { const m = [DOOR.x - r.d, SEE[0] + r.h], u = [sin(2 * a), -cos(2 * a)], e = to(m, u), win = Math.abs(off) <= TOL[0] + 1e-9; if (!win && e.what === 'door') off2(e.p, SEE[0], u, 1, 0); return { path: [[m[0], 0.8], m, win ? [DOOR.x, SEE[0]] : e.p], end: e.what, k: win ? 'win' : off > 0 ? 'over' : 'under' }; }
    if (r.n === 1) { const c = [DOOR.x - r.d, SEE[1] - r.h], s = r.g * sin(a), win = Math.abs(off) <= TOL[1] + 1e-9, L = [c[0] - 1.1 * cos(a), c[1] - 1.1 * sin(a)]; if (s > 1) { const e = to(c, [-cos(a), sin(a)]); return { path: [L, c, e.p], end: e.what, k: 'back' }; } const b = asin(s), e = to(c, [cos(b), sin(b)]); if (!win && e.what === 'door') off2(e.p, SEE[1], [cos(b), sin(b)], 1, 1); return { path: [L, c, win ? [DOOR.x, SEE[1]] : e.p], end: e.what, out: b, weak: to(c, [-cos(a), sin(a)]).p, k: win ? 'win' : off > 0 ? 'over' : 'under' }; }
    if (r.n === 2) { const top = TANK.foot + r.D, p = [TANK.x, top], b = asin(sin(r.i) / a), x = r.D * tan(b), win = Math.abs(off) <= TOL[2] + 1e-9; return { path: [[p[0] - 1.25 * sin(r.i), p[1] + 1.25 * cos(r.i)], p, win ? [p[0] + r.x, TANK.foot] : off2([p[0] + x, TANK.foot], p[0] + r.x, [sin(b), -cos(b)], 0, 2)], out: b, land: x, end: 'tank', k: win ? 'win' : off > 0 ? 'near' : 'far' }; }
    if (r.n === 3) { const c = [HALF.x, HALF.y], s = r.g * sin(a), L = [c[0] - 1.35 * sin(a), c[1] - 1.35 * cos(a)], lost = off < -KEEP, x = c[0] + c[1] * tan(a), e = to(c, [sin(a), -cos(a)]), win = !lost && off <= ROOM + 1e-9; if (!win && e.what === 'floor') off2(e.p, lands(r), [sin(a), -cos(a)], 0, 3); const o = { path: [L, c, win ? [lands(r), 0] : e.p], end: e.what, x, k: lost ? 'leak' : win ? 'win' : 'over' }; if (lost) { const b = asin(Math.min(1, s)); o.leak = [c, to(c, [sin(b), cos(b)]).p]; o.out = b; } return o; }
    const i = 90 - 2 * a, y = PIPE.y + PIPE.gap * tan(i), m = [PIPE.x0 - PIPE.gap, y], b = asin(sin(i) / r.g), side = r.g * cos(b), lost = off < -KEEP, z = [m, [PIPE.x0, PIPE.y]], k = lost ? 'leak' : off <= HIGH + 1e-9 ? 'win' : 'low', keep = lost ? stays(r.g, 90 - b) : 1, light = [1, 1, 1], leaks = [], stop = PIPE.x0 + 0.6 * (PIPE.x1 - PIPE.x0); let p = [PIPE.x0, PIPE.y], up = -1;
    for (let n = 0; n < 60; n++) { const t = (PIPE.h / 2 - up * (p[1] - PIPE.y)) / tan(b), x = p[0] + t; const end = k === 'low' ? stop : PIPE.x1; /* a mirror that hangs too low: the dog sees it, and the laser is off before the beam is through */
      if (x >= end) { z.push([end, p[1] + up * (end - p[0]) * tan(b)]); break; } p = [x, PIPE.y + up * PIPE.h / 2]; z.push(p); const l = light[light.length - 1]; light.push(l * keep);
      if (lost) { const q = asin(Math.min(1, side)); leaks.push({ i: z.length, light: l * (1 - keep), path: [p, to(p, [sin(q), up * cos(q)]).p] }); if (l * keep < 0.04) break; } up = -up; }
    return { path: [[m[0], 0.8], ...z], end: 'pipe', leaks, light: [1, ...light], i, inside: b, side: 90 - b, k };
  }
  /* where the sensor of lock 4 stands on the floor: under the beam in the middle of the right answers */
  const lands = r => HALF.x + HALF.y * tan(answer(r) + ROOM / 2);
  /* answers that common mistakes give */
  function slips(r) {
    const A = answer(r), o = [];
    if (r.n === 0) o.push(['half', 2 * A], ['flip', atan(r.h / r.d) / 2], ['rest', 90 - 2 * A]);
    if (r.n === 1) { const b = atan(r.h / r.d); o.push(['same', b], ['swap', asin(Math.min(1, r.g * sin(b)))], ['side', asin(sin(90 - b) / r.g)], ['ratio', b / r.g]); }
    if (r.n === 2) { const b = atan(r.x / r.D); o.push(['swap', sin(b) / sin(r.i)], ['side', sin(r.i) / sin(90 - b)], ['angles', r.i / b], ['tan', tan(r.i) / tan(b)]); }
    if (r.n === 3) o.push(['side', 90 - A], ['half', A / 2], ['ratio', 90 / r.g]);
    if (r.n === 4) { const c = asin(1 / r.g), i = 90 - 2 * A; o.push(['half', 90 - i], ['inside', c / 2], ['crit', (90 - c) / 2], ['side', i / 2], ['same', (90 - asin(Math.min(1, r.g * sin(c)))) / 2]); }
    return o.filter(([, v]) => v > 0 && Math.abs(v - A) > 1e-9);
  }
  const R3 = v => +(+v).toPrecision(3), SPAN = [[0, 80, 0.1], [0, 80, 0.1], [1.2, 2, 0.01], [10, 80, 0.1], [8, 45, 0.1]];
  function deal(n, rnd, old) {
    for (let i = 0; i < 4000; i++) {
      const r = { n }; if (n === 0) { r.d = rnd(2.4, 4.2, 0.05); r.h = rnd(1.2, 2.4, 0.05); } if (n === 1) { r.g = rnd(1.46, 1.7, 0.02); r.d = rnd(1.5, 2.5, 0.05); r.h = rnd(1.1, 1.6, 0.05); }
      if (n === 2) { r.i = rnd(42, 64, 1); r.D = rnd(0.8, 1.2, 0.05); const b = asin(sin(r.i) / rnd(1.36, 1.5, 0.01)); r.x = +(r.D * tan(b)).toFixed(3); } if (n === 3) [r.m, r.g] = GLASS[rnd(0, GLASS.length - 1, 1)]; if (n === 4) r.g = rnd(1.3, 1.37, 0.01);
      const A = answer(r); if (!(A > SPAN[n][0] && A < SPAN[n][1]) || fire(r, R3(A)).k !== 'win' || fire(r, A).k !== 'win') continue;
      if (n === 1 && (atan(r.h / r.d) < 26 || A > 38)) continue; if (slips(r).some(([, v]) => v < 90 && fire(r, v).k === 'win' || fire(r, R3(v)).k === 'win')) continue;
      if (old && old.n === n && fire(r, answer(old)).k === 'win') continue; return r;
    }
    throw Error('no deal ' + n);
  }
  return { DOOR, SEE, CEIL, WALL, PIPE, HALF, TANK, TOL, KEEP, ROOM, HIGH, GLASS, SPAN, answer, fire, slips, deal, lands, R3, sin, cos, tan, asin, atan };
})();
/* Laser Heist: the game on sph4u/refraction.html. Load after kit.js, people.js, sound.js, game.js, ink.js. The physics is in Heist, above.
   Night in the coffee museum. Mr. Li has a laser and a flashlight, and the best espresso machine in the world is behind five locks that open with light. A guard dog sleeps by the vault and wakes up when the beam goes wrong. */
const LaserHeist = (() => {
  const { $, f, clamp, mix, fit, txt, width, set, unit, TAU, reduce } = Kit, { poly, line, box, oval, INK, soft } = Ink, WH = '#f4f7fb', RED = '#ff3348', GN = '#3ddc84', YE = '#ffd60a', { DOOR, SEE, CEIL, PIPE, HALF, TANK } = Heist, Dg = Math.PI / 180;
  const G = { n: 0, r: null, st: 'set', t: 0, end: 0, F: null, won: false, mood: 'wait', mt: 0, lens: 0 };

  /* ---------- the words */
  const HEAD = ['mirror, mirror', 'out of the glass', 'sweet syrup', 'not one ray', 'the jelly pipe'];
  const NOTE = [
    () => 'The best espresso machine in the world is locked in the vault of the coffee museum, and Mr. Li only wants one cup. A lock opens when the laser hits its sensor. The laser points straight up at a mirror. How far should the mirror tilt?',
    r => `The laser shines through the round side of a half circle of glass, straight at the middle of the flat side. The beam bends when it leaves the glass. Set the angle inside the glass so that the beam reaches the sensor.`,
    r => `This sensor is at the bottom of a tank of sugar syrup. The laser is stuck at ${r.i}°, but Mr. Li can add water or sugar. More sugar gives a larger index of refraction. Which index sends the beam to the sensor?`,
    r => `A light alarm watches the room from the ceiling. Two things must be true: no light leaves the top of the glass, and the angle is as small as possible, because that is where the sensor stands. Find that angle.`,
    () => 'The last sensor covers the whole end of a jelly pipe. Two things must be true: no light leaks out of the sides, and the mirror hangs as high as possible, so that the dog doesn’t see it. A higher mirror sends the beam in more steeply. How far should it tilt?'];
  const CTL = ['Tilt of the mirror', 'Angle inside the glass', 'Index of refraction <i>n</i>', 'Angle inside the glass', 'Tilt of the mirror'], YES = ['One lock open, four to go!', 'Two down! The dog is still asleep.', 'Sweet! Three locks open.', 'Not one ray got out. One lock left!', 'The vault is open! One espresso, please.'];
  const HINT = { half: ['Tilt it by 1°, and the beam turns by…?', '', '', 'Check your last step.', 'Tilt it by 1°, and the beam turns by…?'], same: ['', 'Does the beam bend when it leaves?', '', '', 'The beam also bends on its way in.'], swap: ['', 'Which side of Snell’s law gets the n?', 'Which side of Snell’s law gets the n?', '', ''], side: ['', 'Is that measured from the normal?', 'Is that measured from the normal?', 'Is that measured from the normal?', 'Is that measured from the normal?'], flip: ['Is that measured from the vertical?'], angles: ['', '', 'Compare the sines, not the angles.'], ratio: ['', 'Compare the sines, not the angles.', '', 'Compare the sines, not the angles.'], tan: ['', '', 'Snell’s law uses sines.'], crit: ['', '', '', '', 'The beam also bends on its way in.'], inside: ['', '', '', '', 'The side and the end of the pipe have different normals.'] };
  const missed = F => {
    if (G.n === 0) return F.k === 'over' ? 'Too high! You tilted the mirror too far.' : 'Too low! The mirror needs more tilt.'; if (G.n === 1) return F.k === 'back' ? 'No light came out! It all stayed in the glass.' : F.k === 'over' ? 'Too high! The beam bent too far.' : 'Too low! The beam didn’t bend enough.';
    if (G.n === 2) return F.k === 'near' ? 'Too close! The syrup bends the beam too much.' : 'Too far! The syrup has to bend the beam more.'; if (G.n === 3) return F.k === 'leak' ? 'Light got out, and the alarm saw it!' : 'No leak, but the beam went past the sensor. A smaller angle works.';
    return F.k === 'leak' ? 'The light leaked out before the end! It came in too steeply.' : 'The dog saw the mirror, so the laser went off! Hang it higher.'; };

  /* ---------- the controls */
  const val = () => +$('ga').value, mood = m => { if (G.mood !== m) { G.mood = m; G.mt = 0; } };
  function ready() { Object.assign(G, { st: 'set', t: 0, end: 0, F: null, won: false }); mood('wait'); Sfx.cut(); $('ggo').disabled = false; $('ggo').textContent = 'Laser on'; Game.say(`Lock ${G.n + 1} of 5: ${HEAD[G.n]}`); }
  function start(n) {
    const old = G.r; G.st = 'set'; G.n = n; const r = G.r = Heist.deal(n, Game.rnd, old), [lo, hi, st] = Heist.SPAN[n], e = $('ga'); document.querySelectorAll('#gseg button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.v === n));
    e.min = lo; e.max = hi; e.step = st; e.dataset.unit = n === 2 ? '' : '°'; $('gal').innerHTML = CTL[n]; Game.set('ga', n === 2 ? 1.33 : n === 4 ? 40 : n === 3 ? 15 : 5); set($('gnote'), NOTE[n](r)); tiles(); ready();
  }
  function tiles() {
    const r = G.r, q = [], m = v => unit(f(v, 2), 'm'); if (r.n === 0) q.push(['Mirror to sensor, across', m(r.d)], ['Mirror to sensor, down', m(r.h)]); if (r.n === 1) q.push(['Glass to sensor, across', m(r.d)], ['Glass to sensor, up', m(r.h)], ['n of the glass', f(r.g, 2)]);
    if (r.n === 2) q.push(['Angle of incidence', r.i + '°'], ['Depth of the syrup', m(r.D)], ['Sensor, across from the beam', unit(f(r.x, 3), 'm')]); if (r.n === 3) q.push([`n of the ${r.m}`, f(r.g, 2)]); if (r.n === 4) q.push(['n of the jelly', f(r.g, 2)]); if (r.n) q.push(['n of air', '1.00']);
    const h = '<div class="tiles">' + q.map(([k, v]) => `<div class="tile"><span>${k}</span><b>${v}</b></div>`).join('') + '</div>', el = $('gout'); if (el._h !== h) { el._h = h; el.innerHTML = h; }
  }
  function go() {
    if (G.st === 'fly') return; if (G.st === 'over') return G.won ? start((G.n + 1) % 5) : ready();
    const F = G.F = Heist.fire(G.r, val()); G.st = 'fly'; G.t = 0; $('ggo').disabled = true; Game.say(''); mood('watch'); Sfx.play('toggle', { k: 0.8 }); const L = F.path; let s = 0; G.at = [0]; for (let i = 1; i < L.length; i++) { s += Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]); G.at.push(s); } G.len = s;
  }
  function finish() {
    const F = G.F, won = G.won = F.k === 'win'; G.st = 'over'; G.end = 0; Game.done(won); $('ggo').disabled = false; $('ggo').textContent = won ? G.n === 4 ? 'New heist' : 'Next level' : 'Try again'; mood(won ? G.n === 4 ? 'final' : 'win' : 'miss'); if (won && G.n === 4) window.Over && Over.end({ won, after: 4.6 });
    Sfx.play(won ? 'clunk' : F.k === 'low' ? 'bark' : 'buzzer', { gain: won ? 0.9 : F.k === 'low' ? 0.6 : 0.35 }); if (won && G.n === 4) Sfx.play('claps', { gain: 0.6 }); const a = Heist.R3(val()), slip = !won && Heist.slips(G.r).find(([, v]) => Math.abs(Heist.R3(v) / a - 1) < 0.005); let t = won ? YES[G.n] : missed(F);
    const h = slip && HINT[slip[0]] && HINT[slip[0]][G.n]; if (h) t += ' ' + h; Game.say(t, won ? 'win' : 'miss');
  }

  /* ---------- the picture: everything is in metres, with the floor at y = 0 */
  let k = 100, FL = 480; const X = a => a * k, Y = b => FL - b * k, P = ([a, b]) => [X(a), Y(b)];
  function room(x, W, H, nar, n) {
    Game.put(x, Game.sheet(x, 'heist-room', [k, FL, n].map(v => v.toFixed(2)).join(), W, H, c => {
      c.fillStyle = '#1b2145'; c.fillRect(0, 0, W, FL); const top = Y(CEIL);
      /* wall panels, the ceiling with its beam, the floor boards */
      c.fillStyle = '#171c3c'; for (let a = 0; X(a) < W; a += 1.6) c.fillRect(X(a), top, X(0.8), FL - top); c.fillStyle = '#10142c'; c.fillRect(0, 0, W, top); c.fillStyle = '#2b3364'; c.fillRect(0, top, W, X(0.09)); c.fillStyle = '#141938'; c.fillRect(0, Y(0.95), W, X(0.95)); c.fillStyle = '#353e78'; c.fillRect(0, Y(1.0), W, X(0.06)); c.fillStyle = '#2b3364'; c.fillRect(0, Y(0.16), W, X(0.16));
      c.fillStyle = '#4a3350'; c.fillRect(0, FL, W, H - FL); c.fillStyle = '#3c2944'; for (let i = 0; i < 3; i++) c.fillRect(0, FL + (H - FL) * (0.3 + i * 0.3), W, 1.6); c.fillStyle = '#6a4a6c'; c.fillRect(0, FL, W, 2.4);
      /* a window with the moon, and the light it throws on the wall */
      const w = X(1.15), h = X(1.45), a = X(0.3), b = Y(3.95); box(c, a - 5, b - 5, w + 10, h + 10, 3, '#4a5596', '#0b0f26', 2); box(c, a, b, w, h, 1, '#0d1333', '#0b0f26', 1.5); oval(c, a + w * 0.66, b + h * 0.3, w * 0.16, w * 0.16, '#f6eec8', null); for (const [u, v, q] of [[0.2, 0.2, 1.6], [0.36, 0.55, 1.2], [0.8, 0.7, 1.5], [0.14, 0.78, 1.2], [0.6, 0.86, 1.1]]) oval(c, a + w * u, b + h * v, q, q, '#cfd8ff', null); c.fillStyle = '#4a5596'; c.fillRect(a + w / 2 - 2, b, 4, h); c.fillRect(a, b + h / 2 - 2, w, 4); box(c, a - 9, b + h + 4, w + 18, X(0.08), 2, '#5b67ab', '#0b0f26', 1.5);
      /* two paintings of coffee */
      for (const [u, v, s, kind] of [[1.68, 3.62, 0.5, 0], [4.55, 3.78, 0.7, 1]]) { if (n === 4 || n === 0 && (kind || nar)) continue; const p = X(u), q = Y(v), z = X(s), g = Math.max(3, X(0.05)); box(c, p - g, q - g, z + 2 * g, z * 1.15 + 2 * g, 2, '#c99a3c', '#0b0f26', 1.6); box(c, p, q, z, z * 1.15, 1, kind ? '#7d5a86' : '#3f6f8f', '#8a6420', 1.4); c.save(); c.translate(p + z / 2, q + z * 0.66); c.scale(z / 60, z / 60);
        if (kind) { for (const [e, m, tu] of [[-11, 3, -0.5], [10, -4, 0.5]]) { c.save(); c.translate(e, m); c.rotate(tu); oval(c, 0, 0, 10, 15, '#7a4526', '#2b160c', 2); line(c, [[0, -13], [5, -4, 0, 0], [-5, 5, 0, 13]], '#2b160c', 2.2); c.restore(); } } else { line(c, [[13, -4], [23, -5, 21, 3], [19, 10, 11, 7]], '#22303f', 6.4); line(c, [[13, -4], [23, -5, 21, 3], [19, 10, 11, 7]], '#fff8e6', 3); poly(c, [[-14, -9], [14, -9], [12, 10], [8, 15, 0, 15], [-8, 15, -12, 10]], '#fff8e6', '#22303f', 2); oval(c, 0, -9, 14, 4, '#6b3f20', '#22303f', 1.8); for (const e of [-5, 5]) line(c, [[e, -17], [e - 5, -23, e, -28], [e + 5, -33, e, -38]], '#e9d9c0', 2.4); } c.restore(); }
      /* a tall picture has room for the museum's sign */
      if (top > 90) { const m = W / 2, z = 210, y = top - 46; for (const d of [-1, 1]) line(c, [[m + d * z * 0.36, y], [m + d * z * 0.36, top + 2]], '#5b67ab', 2); box(c, m - z / 2, y - 19, z, 38, 6, '#7a4526', '#0b0f26', 2); box(c, m - z / 2 + 4, y - 15, z - 8, 30, 4, null, '#e0b648', 1.5); txt(c, 'COFFEE MUSEUM', m, y + 1, { a: 'center', s: 18, w: 800, c: '#ffe6b0' }); }
    }), 0, 0);
  }
  /* the vault door with its five lamps. done: locks open, open: 0 to 1 */
  function vault(x, done, open, t, nar) {
    const [a, b] = P([DOOR.x, DOOR.y]), R = X(DOOR.r), L = Math.max(1.2, R * 0.016); oval(x, a, b, R * 1.1, R * 1.1, '#59657f', '#0b0f26', 2.2 * L); oval(x, a, b, R * 1.02, R * 1.02, '#3f4a63', '#2a3348', L); for (let i = 0; i < 12; i++) { const g = (i + 0.5) * TAU / 12; oval(x, a + R * 1.06 * Math.cos(g), b + R * 1.06 * Math.sin(g), R * 0.022, R * 0.022, '#aab6cc', null); }
    if (open > 0) { /* inside: shelves of beans in warm light, and the machine */
      x.save(); x.beginPath(); x.arc(a, b, R * 0.93, 0, TAU); x.clip(); x.fillStyle = '#5b3a1e'; x.fillRect(a - R, b - R, 2 * R, 2 * R); for (const [q, c] of [[0.95, '#7a4f26'], [0.72, '#a8702f'], [0.5, '#d69a3e']]) oval(x, a, b - R * 0.05, R * q, R * q, c, null); x.fillStyle = '#4a2d16'; x.fillRect(a - R, b + R * 0.5, 2 * R, R); x.fillStyle = '#6b4322'; x.fillRect(a - R, b + R * 0.5, 2 * R, R * 0.07); machine(x, a, b + R * 0.5, R / 100, t); x.restore();
    }
    if (open < 1) { x.save(); const s = 1 - open; x.translate(a + R * 0.97 * open * 1.0, b); x.scale(Math.max(0.02, s), 1); door(x, R, L, done, t, open); x.restore(); }
    if (open > 0) box(x, a + R * 0.93, b - R * 0.97, R * 0.15 * Math.min(1, open * 2), R * 1.94, 3, '#8592ad', '#0b0f26', 1.6 * L);
    /* the lamps stand above the door */
    for (let i = 0; i < 5; i++) { const g = (-90 + (i - 2) * 21) * Dg, u = a + R * 1.3 * Math.cos(g), v = b + R * 1.3 * Math.sin(g), on = i < done, q = R * 0.075; if (on) oval(x, u, v, q * 1.7, q * 1.7, 'rgba(61,220,132,.28)', null); oval(x, u, v, q, q, on ? GN : '#5a2733', '#0b0f26', 1.4 * L); if (on) oval(x, u - q * 0.3, v - q * 0.35, q * 0.24, q * 0.24, '#e8fff2', null); }
  }
  function door(x, R, L, done, t) {
    oval(x, 0, 0, R * 0.93, R * 0.93, '#8592ad', '#0b0f26', 1.8 * L); oval(x, 0, 0, R * 0.82, R * 0.82, '#aab6cc', '#5c6882', L); poly(x, Array.from({ length: 24 }, (_, i) => { const g = i * TAU / 24 * 0.5 - 0.9; return [R * 0.82 * Math.cos(g), R * 0.82 * Math.sin(g)]; }), '#97a4bd', null); oval(x, 0, 0, R * 0.62, R * 0.62, '#b9c4d8', '#5c6882', L);
    for (let i = 0; i < 8; i++) { const g = (i + 0.5) * TAU / 8; oval(x, R * 0.72 * Math.cos(g), R * 0.72 * Math.sin(g), R * 0.035, R * 0.035, '#66738f', '#3a4560', L * 0.8); }
    /* the wheel turns a little with every lock */
    x.save(); x.translate(0, R * 0.05); x.rotate(done * 0.5); for (let i = 0; i < 3; i++) { x.rotate(TAU / 3); line(x, [[0, 0], [0, -R * 0.33]], '#0b0f26', R * 0.1); line(x, [[0, 0], [0, -R * 0.33]], '#e0b648', R * 0.06); } x.beginPath(); x.arc(0, 0, R * 0.33, 0, TAU); x.lineWidth = R * 0.115; x.strokeStyle = '#0b0f26'; x.stroke(); x.lineWidth = R * 0.075; x.strokeStyle = '#e0b648'; x.stroke(); x.restore();
  }
  /* the espresso machine, 100 units to the radius of the door, standing on (a, b) */
  function machine(x, a, b, s, t) {
    const E = '#2b160c', R = '#e5384f', RD = '#b3243a', CH = '#c9d3e4', CD = '#8f9db5', BR = '#f0c23c', CR = '#fff8e6';
    x.save(); x.translate(a, b); x.scale(s, s);
    /* feet, the base with its drip tray, and the back wall between two chrome sides */
    for (const u of [-46, 34]) box(x, u, -5, 12, 5, 1.5, '#4a2d16', E, 1.4); box(x, -46, -62, 92, 50, 2, RD, E, 1.8); box(x, -42, -58, 84, 5, 1, '#8f1a2d', null);
    for (const d of [-1, 1]) poly(x, [[d * 50, -14], [d * 58, -14], [d * 60, -40, d * 57, -66], [d * 47, -66], [d * 50, -40, d * 50, -14]], CH, E, 1.8), line(x, [[d * 54, -20], [d * 55.5, -40, d * 53, -60]], '#fff', 1.6);
    box(x, -60, -17, 120, 13, 4, CH, E, 1.8); box(x, -55, -14.500, 110, 4.500, 2, '#4d5870', null); for (let i = -6; i < 7; i++) line(x, [[i * 8, -14.500], [i * 8, -10]], CD, 1.4);
    /* the hood: red, with a brass band and a cream stripe, and a rail of warm cups on top */
    line(x, [[-44, -98], [-44, -106], [44, -106], [44, -98]], E, 4); line(x, [[-44, -98], [-44, -106], [44, -106], [44, -98]], BR, 1.9);
    for (const [u, v] of [[-32, 0], [-17, 0], [-2, 0], [-24.500, -9.500], [-9.500, -9.500]]) { line(x, [[u + 5, -103 + v], [u + 10, -103 + v, u + 5, -99.500 + v]], E, 3.4); line(x, [[u + 5, -103 + v], [u + 10, -103 + v, u + 5, -99.500 + v]], CR, 1.4); poly(x, [[u - 6.500, -107 + v], [u + 6.500, -107 + v], [u + 4.500, -98 + v], [u - 4.500, -98 + v]], CR, E, 1.4); line(x, [[u - 5.600, -104 + v], [u + 5.600, -104 + v]], R, 1.5); }
    poly(x, [[-62, -60], [-64, -88, -50, -98], [50, -98], [64, -88, 62, -60]], R, E, 2); poly(x, [[-55, -86], [-52, -93, -44, -94.500], [30, -94.500], [-20, -90, -50, -80]], '#ff7a86', null); poly(x, [[-62.600, -72], [62.600, -72], [62, -60], [-62, -60]], CR, null); line(x, [[-62.600, -72], [62.600, -72]], BR, 2.6); poly(x, [[-62, -60], [-64, -88, -50, -98], [50, -98], [64, -88, 62, -60]], null, E, 2);
    /* a coffee bean for a badge, the pressure gauge with its needle, and two lamps */
    oval(x, -12, -84, 13, 8.500, BR, E, 1.6); oval(x, -12, -84, 7, 4.800, '#7a4526', E, 1.2, -0.4); line(x, [[-17, -82], [-12, -87, -12, -84], [-12, -81, -7, -86]], '#d9a066', 1.1);
    oval(x, 32, -81, 13, 13, BR, E, 1.8); oval(x, 32, -81, 9.800, 9.800, '#fff', E, 1.2); for (let i = 0; i < 7; i++) { const g = (150 + i * 40) * Dg; line(x, [[32 + 7 * Math.cos(g), -81 + 7 * Math.sin(g)], [32 + 8.800 * Math.cos(g), -81 + 8.800 * Math.sin(g)]], i > 4 ? RED : E, 1.1); } const g = (285 + 5 * Math.sin(t * 7)) * Dg; line(x, [[32, -81], [32 + 7.400 * Math.cos(g), -81 + 7.400 * Math.sin(g)]], RED, 1.7); oval(x, 32, -81, 1.8, 1.8, E, null);
    oval(x, -48, -66, 2.900, 2.900, GN, E, 1.2); oval(x, -39, -66, 2.900, 2.900, '#ff9f43', E, 1.2); for (const u of [-28, -20, -12]) box(x, u, -68.500, 5.500, 5, 1.2, CD, E, 1);
    /* two groups with wooden handles. The left one pours a double into a cup */
    for (const u of [-24, 12]) { box(x, u - 9, -60, 18, 7, 2, CH, E, 1.6); box(x, u - 11, -53, 22, 6.500, 2, CD, E, 1.6); line(x, [[u + 9, -49], [u + 17, -46.500]], E, 6.600); line(x, [[u + 9, -49], [u + 17, -46.500]], '#9a5a30', 3.600); poly(x, [[u - 5, -46.500], [u + 5, -46.500], [u + 3, -42], [u - 3, -42]], CH, E, 1.4); }
    for (const u of [-26, -22]) line(x, [[u, -41.500], [u, -28]], '#6b3f20', 1.9); line(x, [[-14, -26], [-7, -27, -9, -22], [-11, -18.500, -16, -20]], E, 4); line(x, [[-14, -26], [-7, -27, -9, -22], [-11, -18.500, -16, -20]], CR, 1.8); poly(x, [[-34, -30], [-14, -30], [-16, -19], [-18, -17, -24, -17], [-30, -17, -32, -19]], CR, E, 1.6); oval(x, -24, -30, 10, 2.400, '#6b3f20', E, 1.4); line(x, [[-32.600, -25], [-15.400, -25]], R, 1.8);
    /* the steam pipe in a jug of milk */
    line(x, [[43, -60], [44, -46, 38, -38], [35, -32, 34, -26]], E, 4.200); line(x, [[43, -60], [44, -46, 38, -38], [35, -32, 34, -26]], '#eef3fa', 2.100); oval(x, 43, -58, 4.200, 4.200, '#2b3446', E, 1.4); line(x, [[42, -30], [49, -30, 48, -24], [47, -20, 42, -20]], E, 4); line(x, [[42, -30], [49, -30, 48, -24], [47, -20, 42, -20]], CH, 1.900); poly(x, [[25, -34], [28, -33], [42, -33], [44, -17], [25, -17], [27, -28, 25, -34]], CH, E, 1.6); line(x, [[39, -30], [40.500, -20]], '#fff', 1.6);
    for (const [u, v, p] of [[-33, -33, 0], [-14.5, -33, 1.6]]) { const q = 2.5 * Math.sin(t * 2 + p), k0 = (t * 0.5 + p) % 1; x.globalAlpha = 0.75 * Math.sin(k0 * Math.PI); line(x, [[u, v - 8 * k0], [u + 4 + q, v - 5 - 8 * k0, u + q, v - 9 - 8 * k0], [u - 4 + q, v - 13 - 8 * k0, u + q, v - 17 - 8 * k0]], '#fff', 1.7); } x.globalAlpha = 1; x.restore();
  }
  /* a light sensor: a round eye that turns green. dir: the way it looks */
  function sensor(x, a, b, z, dir, lit, t) { x.save(); x.translate(a, b); if (lit) oval(x, 0, 0, z * 2.1, z * 2.1, 'rgba(61,220,132,.3)', null); x.rotate(dir); box(x, -z * 0.5, -z * 1.15, z * 1.3, z * 2.3, z * 0.35, '#e0762f', '#0b0f26', 1.8); oval(x, -z * 0.35, 0, z * 0.42, z * 0.82, lit ? '#b8ffd6' : '#2a1020', '#0b0f26', 1.6); if (!lit) oval(x, -z * 0.42, -z * 0.25, z * 0.12, z * 0.2, '#ff8a9a', null); x.restore(); }
  /* the laser: its front at (a, b), pointing along g (canvas angle) */
  function laser(x, a, b, g, z, on, legs) {
    if (legs) { const c = [a - Math.cos(g) * z * 1.7, b - Math.sin(g) * z * 1.7]; for (const d of [-1, 0, 1]) { line(x, [c, [c[0] + d * z * 1.2, legs]], '#0b0f26', z * 0.42); line(x, [c, [c[0] + d * z * 1.2, legs]], '#8592ad', z * 0.2); } }
    x.save(); x.translate(a, b); x.rotate(g); box(x, -z * 3.2, -z * 0.72, z * 2.75, z * 1.44, z * 0.3, '#2c6fd6', WH, 1.8); box(x, -z * 2.9, -z * 0.5, z * 1.6, z * 0.32, z * 0.12, '#7fb2ff', null); box(x, -z * 0.55, -z * 0.5, z * 0.6, z, z * 0.12, '#c9d3e4', WH, 1.6); oval(x, -z * 1, z * 0.12, z * 0.2, z * 0.2, on ? RED : '#5a2733', WH, 1.1); x.restore();
  }
  function mirror(x, m, a, rod) { /* its shiny side looks down and to the right */ const [u, v] = P(m), l = X(0.34), w = Math.max(4, X(0.055)); if (rod) { line(x, [[u, rod], [u, v]], '#0b0f26', w * 1.5, 'butt'); line(x, [[u, rod], [u, v]], '#8592ad', w * 0.8, 'butt'); } x.save(); x.translate(u, v); x.rotate(-a * Dg); box(x, -l, -w * 1.7, 2 * l, w * 1.4, 2, '#5b67ab', '#0b0f26', 1.6); box(x, -l, -w * 0.5, 2 * l, w * 0.7, 1, '#dff3ff', '#0b0f26', 1.3); for (let i = -3; i < 4; i++) line(x, [[i * l / 3.6, -w * 1.55], [i * l / 3.6 + w * 0.6, -w * 0.6]], '#2b3364', 1.3); oval(x, 0, -w * 1, w * 0.7, w * 0.7, '#c9d3e4', '#0b0f26', 1.4); x.restore(); }
  /* the guard dog: a German shepherd in a K9 vest, dozing at his post. z: 1 m in pixels, up: 0 asleep to 1 awake */
  function dog(x, a, b, z, up, t) {
    x.save(); x.translate(a, b); x.scale(z / 106, z / 106); const T = '#c98a4b', K = '#33292f', C = '#ecc48d', S = '#a5672f', V = '#22304f', IN = '#120d14', e = 2, br = Math.sin(t * 1.6) * 1.1 * (1 - up);
    /* a rubber mat */
    box(x, -66, -8, 134, 8, 3, '#39435f', WH, e - 0.4); line(x, [[-60, -5.500], [62, -5.500]], '#56628a', 1.3);
    /* a bushy tail behind him. It lifts when he is awake */
    const tail = [[48, -19], [66, mix(-17, -26, up), mix(74, 76, up), mix(-11, -35, up)]]; line(x, tail, WH, 15); line(x, tail, K, 11); line(x, [[56, -15.500 - 3 * up], [66, mix(-13, -21, up), mix(73, 74, up), mix(-8.500, -31, up)]], S, 3);
    /* the far front leg */
    line(x, [[-18, -16], [-46, -11.500]], WH, 13.500); line(x, [[-18, -16], [-46, -11.500]], S, 9.500);
    /* the body: tan, with a black saddle and a paler chest */
    const body = [[-32, -9], [-43, -26, -36, -42], [-28, -56 - br, -12, -53 - br], [8, -48 - br, 26, -45], [54, -42, 57, -20], [58, -8, 48, -8]]; poly(x, body, T, WH, e); x.save(); x.beginPath(); Ink.seq(x, body, true); x.clip(); poly(x, [[-30, -62], [62, -58], [62, -26], [46, -36, 34, -31], [10, -24, -8, -30], [-24, -38, -30, -62]], K, null); poly(x, [[-46, -8], [-46, -46], [-34, -40, -30, -26], [-28, -14, -20, -6]], C, null); x.restore(); poly(x, body, null, WH, e);
    /* the vest */
    const vest = [[-17, -53.500 - br], [2, -49.500 - br, 19, -46.500 - br], [23, -28, 18, -12], [4, -9, -8, -12], [-17, -30, -17, -53.500 - br]]; poly(x, vest, V, WH, e - 0.4); line(x, [[-13.500, -50 - br], [-13.500, -30, -6, -14]], YE, 1.8); line(x, [[16, -44 - br], [19.500, -28, 15.500, -14]], YE, 1.8); txt(x, 'K9', 2.500, -29.500, { s: 17, w: 800, a: 'center', c: '#fff' });
    /* the hind leg, folded under him */
    poly(x, [[22, -9], [19, -26, 34, -30], [53, -31, 54, -14], [53, -8, 46, -8]], T, S, 1.7); box(x, 9, -14.500, 28, 9.500, 4.700, C, WH, e - 0.4); for (const u of [14, 18.500]) line(x, [[u, -13], [u - 1, -9]], S, 1.2);
    /* the neck, held up also in sleep, and the head, which sinks a little */
    const hx = mix(-37, -38, up), hy = mix(-66, -78, up) + br * 0.8, neck = [[-38, -30], [-45, -44, hx - 5, hy + 10], [hx + 14, hy + 2], [mix(-16, -14, up), -58, -11, -50 - br]]; line(x, [neck[0], neck[1]], WH, e * 2); line(x, [neck[2], neck[3]], WH, e * 2); poly(x, [...neck, [-14, -34, -34, -24]], T, null); poly(x, [[hx + 14, hy + 2], neck[3], [-14, -42, -20, -44], [-22, -54, hx + 6, hy + 10]], K, null); poly(x, [[-38, -30], neck[1], [hx + 1, hy + 12], [-34, -44, -27, -28]], C, null);
    /* the near front leg, straight out over the mat */
    const la = [[-24, -17], [-53, -11.500]]; line(x, la, WH, 14); line(x, la, C, 10); for (const u of [-56.500, -53]) line(x, [[u, -13.500], [u - 0.6, -9]], S, 1.2);
    /* a wide black collar with steel studs and a badge */
    const c0 = [hx - 4, hy + 20], c1 = [hx + 9, hy + 24, hx + 20, hy + 11], cq = u => [(1 - u) ** 2 * c0[0] + 2 * u * (1 - u) * c1[0] + u * u * c1[2], (1 - u) ** 2 * c0[1] + 2 * u * (1 - u) * c1[1] + u * u * c1[3]]; line(x, [c0, c1], WH, 9.500); line(x, [c0, c1], IN, 7); for (const u of [0.42, 0.66, 0.9]) oval(x, ...cq(u), 1.6, 1.6, '#dfe6f2', null); const bd = cq(0.12); poly(x, [[bd[0] - 5, bd[1]], [bd[0], bd[1] - 3.500], [bd[0] + 5, bd[1]], [bd[0] + 5, bd[1] + 8, bd[0], bd[1] + 11], [bd[0] - 5, bd[1] + 8, bd[0] - 5, bd[1]]], YE, IN, 1.4);
    /* the head: ears up, a long black muzzle, a shut mouth */
    x.translate(hx, hy); x.rotate(mix(-0.2, 0.02, up)); const ear = (q, c) => { poly(x, q, K, WH, e); if (c) poly(x, c, '#b9826a', null); };
    ear([[-6, -13], [-5, -28, -1, -38], [7, -28, 9, -14]]); 
    const face = [[15, 9], [20, -4, 14, -13], [6, -20, -5, -17], [-11, -15, -14, -9], [-25, -7.500, -34, -4], [-38, -2, -36.500, 3], [-34, 7.500, -24, 8], [-12, 9, -6, 14], [6, 17, 15, 9]]; poly(x, face, T, WH, e); x.save(); x.beginPath(); Ink.seq(x, face, true); x.clip(); poly(x, [[-42, -9], [-16, -11], [-11, -5, -13, 0], [-15, 7, -8, 12], [-20, 18], [-42, 16]], K, null); poly(x, [[-6, -22], [16, -22], [24, -6], [12, -8, 4, -13]], K, null); poly(x, [[-10, 6], [2, 6, 10, 0], [20, 6], [12, 20], [-8, 20]], C, null); x.restore(); poly(x, face, null, WH, e * 0.7);
    ear([[3, -12], [5, -30, 11, -41], [19, -28, 18, -9], [10, -8, 3, -12]], [[7, -14], [8, -26, 11.500, -33], [15.500, -24, 14.500, -13]]);
    poly(x, [[-38, -2.500], [-37, -6.500, -32.500, -6], [-29.500, -5, -31, -2], [-34, 0.500, -38, -2.500]], IN, '#6b5c66', 0.9); line(x, [[-34.500, 4], [-24, 4.500, -13, mix(3, 5.500, up)]], '#a08d97', 1.5);
    if (up < 0.5) { line(x, [[-11, -5], [-7, -2.500, -2.500, -5]], IN, 2.200); line(x, [[-10, -10], [-6, -12, -2, -11]], C, 2); } else { oval(x, -6.500, -5.500, 3.900, 3.300, '#f7b733', IN, 1.5); oval(x, -7.600, -5.400, 1.700, 2.200, IN, null); oval(x, -8.300, -6.300, 0.6, 0.6, '#fff', null); line(x, [[-12.500, -7.500], [-1, -12]], IN, 3.200); }
    x.restore();
    if (up < 0.5 && !reduce) for (let i = 0; i < 3; i++) { const q = (t * 0.35 + i / 3) % 1, s = (9 + 8 * q) * Math.max(0.75, z / 100); x.globalAlpha = Math.sin(q * Math.PI); txt(x, 'Z', a - z * (0.66 + 0.22 * q), b - z * (0.76 + 0.3 * q), { s, w: 800, a: 'center', c: '#cfd8ff' }); x.globalAlpha = 1; }
    if (up > 0.5) { const s = Math.max(20, z * 0.3); Game.label(x, '!', a - z * 0.72, b - z * 1.02, { s, w: 800, c: YE, e: '#0b0f26' }); }
  }
  /* Mr. Li with the switch of the laser and a flashlight. The cup comes out only when the vault is open. Side view, 1.67 m tall */
  const ARM = { wait: { near: [[0.06, 0.6], [0.17, 0.63]], far: [[0.02, 0.615], [0.15, 0.545]] }, win: { near: [[-0.03, 0.635], [0.045, 0.49]], far: [[0.075, 0.645], [0.21, 0.7]] }, miss: { near: [[0.158, 0.862], [0.062, 0.998]], far: [[0.03, 0.625], [0.17, 0.575]] } };
  /* a black flashlight in the hand at (u, v). Only its glass shines: a beam of its own would look like one of the laser's */
  function torch(x, u, v, z, g) {
    x.save(); x.translate(u, v); x.rotate(g); x.scale(z, z); const g0 = x.createRadialGradient(31, 0, 2, 31, 0, 19); g0.addColorStop(0, 'rgba(255,240,170,.55)'); g0.addColorStop(1, 'rgba(255,240,170,0)'); x.fillStyle = g0; x.beginPath(); x.arc(31, 0, 19, 0, Math.PI * 2); x.fill();
    box(x, -3, -5, 24, 10, 3, '#3d4a68', WH, 1.8); for (const q of [9, 12.500]) line(x, [[q, -3], [q, 3]], '#6b7a9e', 1.3); poly(x, [[17, -5], [23, -9], [30, -9], [30, 9], [23, 9], [17, 5]], '#3d4a68', WH, 1.8); box(x, 15.500, -5, 3.500, 10, 0.5, '#f0982f', null); oval(x, 30.500, 0, 2.600, 8.200, '#fff3b0', WH, 1.2); x.restore();
  }
  /* a closed hand round a bar at p: g is the way the bar runs and n fingers lie across it. The thumb rests along the bar, or on top of a cup's handle */
  function grip(x, p, g, z, n, cup) {
    x.save(); x.translate(p[0], p[1]); x.rotate(g); x.scale(z, z); const w = 3.3, m = (n - 1) / 2, F = [], B = 'rgba(96,52,24,.75)'; for (let i = 0; i < n; i++) F.push([[(i - m) * w, -4], [(i - m) * w, (cup ? 4 : 5.4) - (i === 0 || i === n - 1 ? 0.6 : 0)]]);
    const T = cup ? [[-(m + 1) * w - 0.3, 3], [-(m + 1) * w - 1, -1.5], [-(m + 1) * w - 0.2, -5.8]] : [[-m * w, -4.6], [m * w - 1, -5.6], [m * w + 2.2, -4.8]];
    for (const f of F) line(x, f, WH, w + 3.6); line(x, T, WH, 7.2); for (const f of F) line(x, f, People.SKIN, w + 0.3); line(x, T, People.SKIN, 3.8);
    for (let i = 0; i < n - 1; i++) line(x, [[(i - m + 0.5) * w, cup ? -4.6 : -1.4], [(i - m + 0.5) * w, cup ? 1.5 : 6]], B, 0.9); line(x, cup ? [[-(m + 0.5) * w, -5], [-(m + 0.5) * w, 1]] : [[-m * w + 1, -2.6], [m * w + 2, -2.9]], B, 0.9); x.restore();
  }
  function man(x, a, b, h, m, q, t) {
    const from = ARM.wait, open = m === 'final', to = open ? ARM.win : ARM[m] || ARM.wait, s = soft(q / 0.3), bob = m === 'win' || open ? Math.abs(Math.sin(q * 5)) * 0.035 * Math.max(0, 1 - q / (open ? 5 : 2.4)) : 0, A = {}; for (const i of ['near', 'far']) A[i] = from[i].map((p, j) => p.map((v, z) => mix(v, to[i][j][z], s)));
    b -= bob * h; const at = ([u, v]) => [a + u * h, b - v * h], F = at(A.far[1]), N = at(A.near[1]), z = h / 170;
    const big = h >= 150, tilt = m === 'win' ? mix(0.05, -0.5, s) : m === 'miss' ? mix(0.05, 0.4, s) : 0.05, C = [F[0] + 4 * z, F[1]], R = [N[0] + 3 * z, N[1]];
    /* the cup: its handle is on his side, and his fingers go through it */
    if (open) { x.save(); x.translate(C[0], C[1]); x.scale(z, z); const c = '#e5384f', d = [[13, -5.5], [2, -9, 1.5, -1], [2, 7.5, 13, 3]]; line(x, d, WH, 5.2); line(x, d, c, 2.4); poly(x, [[11, -8.500], [25, -8.500], [24, 3], [22.500, 6, 19, 6], [17, 6], [13, 6, 12, 3]], c, WH, 1.7); line(x, [[12.500, -6.200], [23.500, -6.200]], '#b3243a', 1.2); x.restore(); }
    else torch(x, F[0], F[1], z, tilt);
    if (m !== 'miss' || s < 0.3) { x.save(); x.translate(R[0], R[1] - 5 * z); x.scale(z, z); box(x, -4.5, -10, 9, 22, 2.5, '#2b3446', WH, 1.5); oval(x, 0.5, -6, 2.6, 2.6, G.st === 'set' ? '#7c2f3c' : RED, null); x.restore(); }
    x.save(); if (open && big && s > 0.6) { x.beginPath(); x.rect(-1e4, -1e4, 3e4, 3e4); x.rect(F[0] - z, F[1] - 12 * z, 18 * z, 24 * z); x.clip('evenodd'); } /* the fist below stands in for the open hand */
    People.stand(x, a, b, h, 1, { li: true, top: '#262b3d', pants: '#3b4766', mood: m === 'miss' ? 'wow' : m === 'watch' ? 'flat' : 'smile', near: A.near, far: A.far, palms: big }); x.restore();
    if (big) { if (open) grip(x, [C[0] - 0.2 * z, C[1] + 0.6 * z], Math.PI / 2, z * 0.86, 3, true); else grip(x, [F[0] + 4 * z * Math.cos(tilt), F[1] + 4 * z * Math.sin(tilt)], tilt, z, 4); }
  }
  /* the beam, drawn up to s metres along its path */
  function beam(x, L, at, s, w) { const q = [P(L[0])]; for (let i = 1; i < L.length; i++) { if (s >= at[i]) q.push(P(L[i])); else { const u = clamp((s - at[i - 1]) / (at[i] - at[i - 1] || 1), 0, 1); q.push(P([mix(L[i - 1][0], L[i][0], u), mix(L[i - 1][1], L[i][1], u)])); break; } } ray(x, q, w); return q; }
  function ray(x, q, w, weak = 1) { x.globalAlpha = 0.28 * weak; line(x, q, RED, w * 3.4); x.globalAlpha = weak; line(x, q, RED, w * 1.5); line(x, q, '#ffe3e6', w * 0.6); x.globalAlpha = 1; }
  /* the same, for light that gets weaker: light[i] is what is left on the way to point i */
  function fading(x, L, at, s, w, light) { for (let i = L.length - 1; i > 0; i--) { if (s < at[i - 1]) continue; const u = clamp((s - at[i - 1]) / (at[i] - at[i - 1] || 1), 0, 1); ray(x, [P(L[i - 1]), P([mix(L[i - 1][0], L[i][0], u), mix(L[i - 1][1], L[i][1], u)])], w * (0.55 + 0.45 * light[i]), light[i] ** 0.45); } }
  /* the sensor of the last lock: a cap over the whole end of the pipe, so the beam lands on it at any height. (a, b) is the pipe's top right corner, h its height */
  function endcap(x, a, b, h, z, lit) {
    const e = z * 0.55; if (lit) box(x, a - z * 0.5, b - z * 1.3, z * 3.1, h + z * 2.6, z * 1.2, 'rgba(61,220,132,.3)', null); box(x, a + z * 0.35, b - e, z * 1.35, h + 2 * e, z * 0.4, '#e0762f', '#0b0f26', 1.8);
    box(x, a - 1, b - e * 0.35, z * 0.85, h + e * 0.7, z * 0.3, lit ? '#b8ffd6' : '#2a1020', '#0b0f26', 1.6); if (!lit) line(x, [[a + z * 0.42, b + h * 0.12], [a + z * 0.42, b + h * 0.34]], '#ff8a9a', Math.max(1.2, z * 0.2));
  }
  const spot = (x, p, z, t) => { oval(x, ...p, z * (1.5 + 0.15 * Math.sin(t * 20)), z * 1.5, 'rgba(255,51,72,.35)', null); oval(x, ...p, z * 0.7, z * 0.7, '#ffd9dd', null); };
  /* an angle at c between two canvas directions, with its words */
  function angle(x, c, g0, g1, R, t, o = {}) { x.beginPath(); x.arc(c[0], c[1], R, g0, g1, g1 < g0); x.strokeStyle = o.c || YE; x.lineWidth = 2.2; x.stroke(); const g = o.g === undefined ? (g0 + g1) / 2 : o.g, d = R + (o.d || 15); Game.label(x, t, c[0] + d * Math.cos(g) + (o.x || 0), c[1] + d * Math.sin(g) + (o.y || 0), { s: o.s || 15, w: 750, c: o.c || YE, a: o.a || 'center', e: 'rgba(11,15,38,.92)' }); }
  const dash = (x, q, c = 'rgba(214,224,255,.65)') => { x.setLineDash([5, 5]); line(x, q, c, 1.6, 'butt'); x.setLineDash([]); };
  function size(x, p, q, t, o = {}) { const v = Math.abs(p[0] - q[0]) < 1, a = Math.atan2(q[1] - p[1], q[0] - p[0]); line(x, [p, q], '#fff', 1.8, 'butt'); for (const [e, s] of [[p, 0], [q, Math.PI]]) poly(x, [e, [e[0] + 9 * Math.cos(a + s - 0.4), e[1] + 9 * Math.sin(a + s - 0.4)], [e[0] + 9 * Math.cos(a + s + 0.4), e[1] + 9 * Math.sin(a + s + 0.4)]], '#fff', null); Game.label(x, t, (o.lx === undefined ? (p[0] + q[0]) / 2 : o.lx) + (v ? (o.side || 1) * 8 : 0), p[1] + (q[1] - p[1]) * (v ? o.at || 0.5 : 0.5) + (v ? 0 : o.y || -12), { s: o.s || 15, w: 750, c: '#fff', a: v ? (o.side || 1) > 0 ? 'left' : 'right' : 'center', e: 'rgba(11,15,38,.92)' }); }

  /* the words of a length stay clear of the vault where there is room */
  const clear = (a, b, edge, hw) => { const m = (a + b) / 2, l = X(edge) - hw - 4; return Math.min(m, Math.max(l, a + hw + 4)); };
  function draw(dt, time) {
    const { x, W, H, nar } = fit($('c1'), 0.7, 1, 640), t = reduce ? 0 : time, n = G.n, r = G.r, v = val(), fs = nar ? 12.5 : 15.5, m2 = q => f(q, 2) + ' m'; k = W / (nar ? 7.55 : 8.02); FL = H - (nar ? 40 : Math.max(46, H - 5.0 * k)); G.mt += dt; $('gao').textContent = n === 2 ? f(v, 2) : f(v, 1) + '°'; const z = nar ? 5.4 : 8.4, w = nar ? 1.7 : 2.6;
    if (G.st === 'fly' && dt) { G.t += dt; const run = Math.max(3.4, G.len / 1.7); if (G.t * run > G.len + (G.F.k === 'win' ? 0.25 : 0.05) * run) finish(); /* a miss counts as soon as the beam lands (Johnson, Dec 28) */ } else if (G.st === 'over') G.end += dt; const on = G.st !== 'set', F = on ? G.F : null, s = on ? G.st === 'over' ? 1e9 : G.t * Math.max(3.4, G.len / 1.7) : 0, there = on && s >= G.len, lit = there && F.k === 'win' && (n < 4 || G.st === 'over'); /* at the last lock the beam lands first, and then the lamp turns green */
    const open = G.mood === 'final' ? soft((G.mt - 0.5) / 1.1) : 0; room(x, W, H, nar, n); vault(x, G.n + (lit && (n < 4 || G.end > 0.45) ? 1 : 0), open, t, nar);
    const man0 = { 0: r.d === undefined ? 0 : DOOR.x - r.d - 1.0, 1: DOOR.x - r.d - 2.35, 2: 0.6, 3: 1.05, 4: 1.2 }[n], mx = clamp(man0, 0.55, 3.2), cable = (a, b) => { /* a sensor on the floor is wired to the vault */ line(x, [P([a, 0.05]), P([a + 0.3, 0.02]), P([DOOR.x - 0.9, 0.02]), P([DOOR.x - 0.9, 0.62])], '#0b0f26', nar ? 3.6 : 5); line(x, [P([a, 0.05]), P([a + 0.3, 0.02]), P([DOOR.x - 0.9, 0.02]), P([DOOR.x - 0.9, 0.62])], '#e0762f', nar ? 1.8 : 2.6); };
    if (n === 0) {
      const m = [DOOR.x - r.d, SEE[0] + r.h], c = P(m), e = P([DOOR.x, SEE[0]]), L = [m[0], 0.8]; if (!open) { dash(x, [[c[0], c[1]], [c[0], e[1]]]); dash(x, [[c[0], e[1]], e]); size(x, [c[0], e[1]], [e[0] - z * 1.6, e[1]], m2(r.d), { s: fs, y: nar ? 12 : 16, lx: clear(c[0], e[0], DOOR.x - 1.27, nar ? 19 : 24) }); size(x, [c[0] - (nar ? 13 : 20), c[1]], [c[0] - (nar ? 13 : 20), e[1]], m2(r.h), { s: fs, side: -1, at: nar ? 1 - 0.42 / r.h : 0.5 }); }
      sensorDoor(e, open, lit); laser(x, X(L[0]), Y(L[1]), -Math.PI / 2, z, on, FL); if (on) beam(x, F.path, G.at, s, w); mirror(x, m, v, Y(CEIL)); dash(x, [[c[0], c[1]], [c[0] + X(0.62), c[1]]]); if (v > 2) angle(x, c, 0, -v * Dg, X(0.5), f(v, 1) + '°', { s: fs, d: nar ? 17 : 22, g: v < 45 ? undefined : -(v > 65 ? v - 45 : (3 * v - 90) / 2) * Dg });
    }
    if (n === 1) {
      const c0 = [DOOR.x - r.d, SEE[1] - r.h], c = P(c0), e = P([DOOR.x, SEE[1]]), R = X(0.5), L = [c0[0] - 1.1 * Math.cos(v * Dg), c0[1] - 1.1 * Math.sin(v * Dg)]; box(x, c[0] - X(0.13), c[1] + R * 0.9, X(0.12), FL - c[1] - R * 0.9, 1, '#5b67ab', '#0b0f26', 1.6); box(x, c[0] - X(0.42), FL - X(0.07), X(0.5), X(0.07), 2, '#5b67ab', '#0b0f26', 1.6);
      if (!open) { dash(x, [c, [e[0], c[1]]]); dash(x, [[e[0], c[1]], e]); size(x, [c[0], c[1]], [e[0], c[1]], m2(r.d), { s: fs, y: nar ? 12 : 16, lx: clear(c[0], e[0], DOOR.x - 1.17, nar ? 19 : 24) }); if (!on) { const u = c[0] + (nar ? 10 : 16); dash(x, [[u, e[1]], [e[0] - z, e[1]]]); size(x, [u, c[1]], [u, e[1]], m2(r.h), { s: fs, side: -1, at: nar ? 0.85 : 0.78 }); } } half(x, c, R, Math.PI / 2); dash(x, [[c[0] - R * 1.7, c[1]], c]); sensorDoor(e, open, lit);
      /* the laser rides on an arc, so that it always points at the middle */ rail(x, c, X(1.26), Math.PI - 0.72, Math.PI + 0.08, nar); line(x, [[c[0] - X(1.26) * Math.cos(0.72), c[1] + X(1.26) * Math.sin(0.72)], [c[0] - X(0.42), FL - X(0.05)]], '#4a5596', nar ? 3 : 4.5); if (on && there && F.weak) ray(x, [c, P(F.weak)], w * 0.6, 0.4); if (on) beam(x, F.path, G.at, s, w); laser(x, X(L[0]), Y(L[1]), -v * Dg, z, on); if (v > 2) { angle(x, c, Math.PI, Math.PI - v * Dg, R * 0.62, '', {}); Game.label(x, f(v, 1) + '°', c[0] - R - (nar ? 5 : 8), c[1] - (nar ? 10 : 14), { s: fs, w: 750, c: YE, a: 'right', e: 'rgba(11,15,38,.92)' }); } if (there && F.out !== undefined) { angle(x, c, 0, -F.out * Dg, X(0.5), nar ? '' : f(F.out, 1) + '°', { s: fs, d: 24, c: '#ffb3bb' }); if (nar) Game.label(x, f(F.out, 1) + '°', c[0] + X(0.55) * Math.cos(F.out * Dg) - 9, c[1] - X(0.55) * Math.sin(F.out * Dg) - 12, { s: fs, w: 750, c: '#ffb3bb', a: 'center', e: 'rgba(11,15,38,.92)' }); } if (!on) Game.label(x, `n = ${f(r.g, 2)}`, c[0], c[1] - R - (nar ? 9 : 13), { s: fs, w: 750, c: '#bfe9ff', a: 'right', e: 'rgba(11,15,38,.92)' });
    }
    if (n === 2) {
      const top = TANK.foot + r.D, p = P([TANK.x, top]), L = [TANK.x - 1.25 * Heist.sin(r.i), top + 1.25 * Heist.cos(r.i)], q = P([TANK.x + r.x, TANK.foot]); cable(TANK.x1, 0); tank(x, top, v, t, nar); dash(x, [[p[0], p[1] - X(0.8)], [p[0], q[1]]]); sensor(x, q[0], q[1] - z * 0.2, z * 0.6, Math.PI / 2, lit, t); if (on) beam(x, F.path, G.at, s, w); if (there && F.k !== 'win' && F.land < TANK.x1 - TANK.x) spot(x, P(F.path[2]), z * 0.7, time); laser(x, X(L[0]), Y(L[1]), (90 - r.i) * Dg, z, on, FL);
      angle(x, p, -Math.PI / 2, -Math.PI / 2 - r.i * Dg, X(0.45), r.i + '°', { s: fs, d: nar ? 13 : 17 }); size(x, [p[0], q[1] + (nar ? 11 : 17)], [q[0], q[1] + (nar ? 11 : 17)], f(r.x, 3) + ' m', { s: fs, y: nar ? 12 : 16 }); size(x, [X(TANK.x1) + (nar ? -9 : 16), p[1]], [X(TANK.x1) + (nar ? -9 : 16), q[1]], m2(r.D), { s: fs, side: nar ? -1 : 1 }); if (there && F.out) { angle(x, p, Math.PI / 2, Math.PI / 2 - F.out * Dg, X(0.4), '', { c: '#ffd0d4' }); Game.label(x, f(F.out, 1) + '°', p[0] - (nar ? 6 : 9), p[1] + X(0.36), { s: fs, w: 750, c: '#ffd0d4', a: 'right', e: 'rgba(11,15,38,.92)' }); }
    }
    if (n === 3) {
      const c = P([HALF.x, HALF.y]), R = X(HALF.r), L = [HALF.x - 1.35 * Heist.sin(v), HALF.y - 1.35 * Heist.cos(v)], q = Heist.lands(r), a = P([HALF.x + 1.15, CEIL]), alarm = there && F.k === 'leak', bl = alarm && Math.sin(time * 14) > 0; cable(q, 0); box(x, c[0] - X(0.05), c[1] + R * 0.97, X(0.1), FL - c[1] - R * 0.97, 1, '#5b67ab', '#0b0f26', 1.6); box(x, c[0] - X(0.28), FL - X(0.07), X(0.56), X(0.07), 2, '#5b67ab', '#0b0f26', 1.6); rail(x, c, X(1.55), Math.PI / 2 + 0.12, Math.PI / 2 + 1.15, nar); line(x, [[c[0], c[1] + X(1.55)], [c[0] - X(1.55) * Math.sin(0.12), c[1] + X(1.55) * Math.cos(0.12)]], '#4a5596', nar ? 3 : 4.5); half(x, c, R, 0);
      dash(x, [[c[0], c[1] - X(0.6)], [c[0], c[1] + R]]); if (alarm) { x.globalAlpha = 0.16; poly(x, [a, [a[0] - X(1.6), Y(1)], [a[0] + X(1.6), Y(1)]], RED, null); x.globalAlpha = 1; } box(x, a[0] - X(0.2), a[1], X(0.4), X(0.12), 3, '#c9d3e4', '#0b0f26', 1.6); oval(x, a[0], a[1] + X(0.15), X(0.1), X(0.1), bl ? '#ffb3bb' : alarm ? RED : '#7c2f3c', '#0b0f26', 1.6); if (!nar || !on) Game.label(x, 'Light alarm', a[0] + X(0.3), a[1] + X(0.2), { s: fs - 1, w: 700, a: 'left', c: '#ffb3bb', e: 'rgba(11,15,38,.92)' });
      sensor(x, X(q), Y(0.05), z * 0.75, Math.PI / 2, lit, t); if (on) { if (there && F.leak) ray(x, F.leak.map(P), w * 0.85, 0.85); if (F.k === 'leak') fading(x, F.path, G.at, s, w, [1, 1, 0.3]); else beam(x, F.path, G.at, s, w); if (there && F.k === 'over') spot(x, P(F.path[2]), z * 0.7, time); } laser(x, X(L[0]), Y(L[1]), -(90 - v) * Dg, z, on); if (v > 2) { angle(x, c, Math.PI / 2, Math.PI / 2 + v * Dg, R * 0.66, '', {}); Game.label(x, f(v, 1) + '°', c[0] - (nar ? 7 : 11) - (v < 38 ? (R + (nar ? 18 : 24)) * Heist.tan(v) : 0), c[1] + R + (nar ? 11 : 16), { s: fs, w: 750, c: YE, a: 'right', e: 'rgba(11,15,38,.92)' }); } if (there && F.k === 'leak') angle(x, c, -Math.PI / 2, -Math.PI / 2 + F.out * Dg, X(0.45), f(F.out, 1) + '°', { s: fs, d: nar ? 18 : 24, c: '#ffb3bb' }); Game.label(x, `n = ${f(r.g, 2)}`, c[0] + R + (nar ? 6 : 10), c[1] + (nar ? 9 : 14), { s: fs, w: 750, c: '#bfe9ff', a: 'left', e: 'rgba(11,15,38,.92)' });
    }
    if (n === 4) {
      const i = 90 - 2 * v, m = [PIPE.x0 - PIPE.gap, PIPE.y + PIPE.gap * Heist.tan(i)], c = P(m), a = P([PIPE.x0, PIPE.y + PIPE.h / 2]), b = P([PIPE.x1, PIPE.y - PIPE.h / 2]), j = [m[0], 0.8]; for (const u of [PIPE.x0 + 0.9, PIPE.x1 - 0.9]) { line(x, [[X(u), Y(CEIL)], [X(u), a[1]]], '#0b0f26', 4); line(x, [[X(u), Y(CEIL)], [X(u), a[1]]], '#8592ad', 2); }
      const wob = G.st === 'over' && !reduce ? 1.2 * Math.sin(G.end * 18) * Math.exp(-3 * G.end) : 0; line(x, [[b[0] + z, (a[1] + b[1]) / 2], [X(DOOR.x - 0.75), (a[1] + b[1]) / 2 + 2], P([DOOR.x - 0.72, DOOR.y + 1.0])], '#0b0f26', nar ? 3.6 : 5); line(x, [[b[0] + z, (a[1] + b[1]) / 2], [X(DOOR.x - 0.75), (a[1] + b[1]) / 2 + 2], P([DOOR.x - 0.72, DOOR.y + 1.0])], '#e0762f', nar ? 1.8 : 2.6);
      box(x, a[0], a[1] + wob, b[0] - a[0], b[1] - a[1], 3, '#a5306a', WH, 1.8); box(x, a[0] + 3, a[1] + wob + 3, b[0] - a[0] - 6, (b[1] - a[1]) * 0.2, 2, '#d35c93', null); for (let q = 0; q < 9; q++) oval(x, a[0] + (b[0] - a[0]) * (0.06 + 0.11 * q), a[1] + (b[1] - a[1]) * (0.42 + 0.35 * Ink.rand(q)), 1.6 + 1.4 * Ink.rand(q + 9), 1.6 + 1.4 * Ink.rand(q + 9), '#c44a82', null); for (const u of [PIPE.x0 + 0.9, PIPE.x1 - 0.9]) box(x, X(u) - X(0.05), a[1] - 3, X(0.1), b[1] - a[1] + 6, 2, '#8592ad', '#0b0f26', 1.5);
      endcap(x, b[0], a[1] + wob, b[1] - a[1], z, lit); const seen = on && F.k === 'low' && G.st === 'over'; if (on && !seen) { for (const q of F.leaks) if (s >= G.at[q.i]) ray(x, q.path.map(P), w * (0.4 + 0.45 * q.light), 0.85 * q.light ** 0.6); fading(x, F.path, G.at, s, w, F.light); if (there && F.k === 'win') spot(x, P(F.path[F.path.length - 1]), z * 0.62, t); }
      if (seen) dash(x, [[X(nar ? 6.45 : 6.62) - X(1) * (nar ? 0.44 : 0.4), FL - X(1) * (nar ? 0.78 : 0.62)], [c[0] + X(0.2), c[1] + X(0.12)]], YE); /* what the dog looks at */
      if (lit && G.end < 0.45) { const L = [[b[0] + z, (a[1] + b[1]) / 2], [X(DOOR.x - 0.75), (a[1] + b[1]) / 2 + 2], P([DOOR.x - 0.72, DOOR.y + 1.0])], q = G.end / 0.45 * 2, i = Math.min(1, Math.floor(q)), e = [mix(L[i][0], L[i + 1][0], q - i), mix(L[i][1], L[i + 1][1], q - i)]; oval(x, ...e, z * 0.9, z * 0.9, 'rgba(61,220,132,.4)', null); oval(x, ...e, z * 0.45, z * 0.45, '#b8ffd6', null); }
      laser(x, X(j[0]), Y(j[1]), -Math.PI / 2, z, on && !seen, FL); mirror(x, m, v, Y(CEIL)); dash(x, [c, [c[0] + X(0.62), c[1]]]); angle(x, c, 0, -v * Dg, X(0.5), f(v, 1) + '°', { s: fs, d: nar ? 17 : 22, y: v > 30 ? nar ? -5 : -6 : 0 }); dash(x, [[a[0] - X(0.35), (a[1] + b[1]) / 2], [a[0] + X(0.55), (a[1] + b[1]) / 2]]); if (!open) Game.label(x, `Jelly, n = ${f(r.g, 2)}`, (a[0] + b[0]) / 2, b[1] + (nar ? 12 : 17), { s: fs, w: 750, c: '#ffc3dc', e: 'rgba(11,15,38,.92)' });
      if (there && F.i > 3) angle(x, [a[0], (a[1] + b[1]) / 2], Math.PI, Math.PI + F.i * Dg, X(0.3), '', { c: '#ffd0d4' }), Game.label(x, f(F.i, 1) + '°', c[0] - (nar ? 6 : 9), (a[1] + b[1]) / 2 - X(0.13), { s: fs - 1, w: 750, c: '#ffd0d4', a: 'right', e: 'rgba(11,15,38,.92)' });
    }
    if (there && (n < 2) && F.k !== 'win') spot(x, P(F.path[2]), z * 0.7, time);
    man(x, X(mx), FL + (nar ? 5 : 9), X(1.67), G.mood, G.mt, t); dog(x, X(nar ? 6.45 : 6.62), FL + (nar ? 11 : 20), X(1) * (nar ? 1.02 : 0.9), G.mood === 'miss' ? soft(G.mt / 0.25) : 0, t);
    if (G.mood === 'final' && G.mt > 1.7) Ink.say(x, 'Hello, beautiful.', X(mx) + X(0.1), FL - X(1.66), W, H, { side: 0, s: nar ? 13 : 16, top: 50, gap: 10 }); Game.banner(x, W, nar);
    function sensorDoor(e, o, l) { if (!o) sensor(x, e[0], e[1], z * 0.8, 0, l, t); }
  }
  const rail = (x, c, R, a, b, nar) => { for (const [w, col] of [[nar ? 5 : 7, '#0b0f26'], [nar ? 3 : 4.5, '#4a5596']]) { x.beginPath(); x.arc(c[0], c[1], R, a, b); x.lineWidth = w; x.lineCap = 'round'; x.strokeStyle = col; x.stroke(); } };
  /* a half circle of glass. turn 0: flat side up, π/2: flat side to the right */
  function half(x, c, R, turn) { x.save(); x.translate(...c); x.rotate(-turn + (turn ? Math.PI : 0) * 0); if (turn) x.rotate(Math.PI); x.beginPath(); x.arc(0, 0, R, 0, Math.PI); x.closePath(); x.fillStyle = '#3f7fa8'; x.fill(); x.strokeStyle = WH; x.lineWidth = 2.2; x.lineJoin = 'round'; x.stroke(); x.beginPath(); x.arc(0, 0, R * 0.86, 0.35, 1.0); x.strokeStyle = '#a9dcf5'; x.lineWidth = Math.max(2.4, R * 0.06); x.lineCap = 'round'; x.stroke(); x.restore(); }
  function tank(x, top, v, t, nar) {
    const a = X(TANK.x0), b = X(TANK.x1), y0 = Y(top), y1 = Y(TANK.foot), th = Math.max(3, X(0.045)), q = clamp((v - 1.2) / 0.5, 0, 1), col = Ink.mixc('#dcc47a', '#a55f1d', q); box(x, a - th, y1, b - a + 2 * th, X(TANK.foot), 2, '#5b67ab', '#0b0f26', 1.6); x.fillStyle = col; x.fillRect(a, y0, b - a, y1 - y0); x.fillStyle = Ink.mixc(col, '#0b0f26', 0.18); x.fillRect(a, y0 + (y1 - y0) * 0.7, b - a, (y1 - y0) * 0.3); line(x, [[a, y0], [b, y0]], '#fff', 2, 'butt');
    line(x, [[a - th / 2, y0 - X(0.18)], [a - th / 2, y1 + th / 2], [b + th / 2, y1 + th / 2], [b + th / 2, y0 - X(0.18)]], WH, th * 0.8, 'butt'); line(x, [[a + th * 2, y0 + (y1 - y0) * 0.15], [a + th * 2, y0 + (y1 - y0) * 0.5]], 'rgba(255,255,255,.5)', Math.max(2, th * 0.7));
    /* a bag of sugar on the floor */ const s = X(nar ? 0.0054 : 0.0042), u = X(TANK.x0 - 1.05); x.save(); x.translate(u, FL + 4); x.scale(s, s); poly(x, [[-42, 0], [-46, -60, -36, -82], [36, -82], [46, -60, 42, 0]], '#fff8e6', '#0b0f26', 3); poly(x, [[-36, -82], [-30, -96], [30, -96], [36, -82]], '#e9d9c0', '#0b0f26', 3); x.restore(); txt(x, 'SUGAR', u, FL + 4 - 42 * s, { s: 20 * s, w: 800, a: 'center', c: '#c22a40' });
  }
  function setup() {
    $('gseg').querySelectorAll('button').forEach(b => { b.onclick = () => start(+b.dataset.v); }); $('ggo').onclick = go; $('gnew').onclick = () => { if (G.st !== 'fly') start(G.n); }; $('ga').addEventListener('input', () => { if (G.st === 'over' && !G.won) ready(); });
    Sfx.use('toggle', 'clunk', 'buzzer', 'claps', 'bark'); start(0); Game.setup({ canvas: 'c1', aria: 'A museum at night. Mr. Li has a laser, a guard dog sleeps, and a vault door has sensors that the laser beam must reach.', draw, leave() { Sfx.cut(); if (G.st !== 'set') ready(); } });
  }
  return { G, setup, start, go, ready, draw, man };
})();
