/* Yellow Light, the game on sph3u/distance-or-displacement.html (SPH3U 1.1, 1.2 and 1.5). Load after kit.js, sound.js, levels.js, game.js, walker.js and street.js. The page's loop calls Game.draw while the game tab is open.

   Mr. Li drives to school with his coffee on the roof. Seven levels:
     1  the coffee slid off and he turned back for it: distance (the odometer) against displacement
     2 to 6  five lights, one for each of the five key equations, in the order of his table: missing Δd, a, v_f, Δt, v_i. Students tap the equation that fits, then work out the number and set it
     7  a moose: steady speed while he reacts, then braking
   After each light the shape of its equation stands on the v–t graph. The last picture sums up the whole trip.
   THE PHYSICS. Steady acceleration, [forwards] is positive, metres and seconds. a round r: { eq, ask: 'a' or 'd', truth (a size, its direction is on the slider), rows, L: where the line is }. film(r, value) gives the pieces of the drive: [seconds, starting speed, acceleration].
   A try counts when his front bumper is within NEAR metres of the line, or his speed within 0.2 m/s in level 2. An answer rounded to 3 digits always wins, and the common slips never do (deal checks both).
   DRAWING. The road is to scale. The car, the lights and the moose are larger than life. The front bumper is his place on the road. Depth from the back: street, far lane, signs and lights, moose, stop line, car */
const YellowLight = (() => {
  const { $, C, TAU, f, clamp, mix, fit, txt, rr, line, set, width, reduce } = Kit, INK = '#14202e', NEAR = 0.5;
  const G = { n: 0, r: null, st: 'pick', t: 0, end: 0, won: false, kind: '', val: 0, film: null, side: 0 }, soft = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); }, at = (t, a, b) => clamp((t - a) / (b - a), 0, 1);

  /* ---------- the five equations, as in his table: what each leaves out, its words for a screen reader, and its pieces for the picture. [letter, subscript, arrow, square] is a quantity, a string is plain, { n, d } is a fraction */
  const a_ = ['a', '', 1], vf = ['v', 'f', 1], vi = ['v', 'i', 1], dt = ['Δt', '', 0], dd = ['Δd', '', 1], t2 = ['Δt', '', 0, 1];
  const EQ = [null,
    { out: 'd', say: 'a equals v f minus v i, over delta t', p: [a_, ' = ', { n: [vf, ' − ', vi], d: [dt] }] },
    { out: 'a', say: 'delta d equals v f plus v i over 2, times delta t', p: [dd, ' = ', '(', { n: [vf, ' + ', vi], d: ['2'] }, ')', dt] },
    { out: 'vf', say: 'delta d equals v i delta t plus one half a delta t squared', p: [dd, ' = ', vi, dt, ' + ', { n: ['1'], d: ['2'], s: 1 }, a_, t2] },
    { out: 't', say: 'v f squared equals v i squared plus 2 a delta d', p: [['v', 'f', 0, 1], ' = ', ['v', 'i', 0, 1], ' + 2', ['a', '', 0], ['Δd', '', 0]] },
    { out: 'vi', say: 'delta d equals v f delta t minus one half a delta t squared', p: [dd, ' = ', vf, dt, ' − ', { n: ['1'], d: ['2'], s: 1 }, a_, t2] }];
  const NAME = { d: 'the displacement', a: 'the acceleration', vf: 'the final velocity', t: 'the time', vi: 'the initial velocity' };
  /* one quantity with its middle line on y; it gives back its width. draw = false only measures */
  let HALO = 0; /* above 0: only the dark outline is drawn, this wide (lined) */
  const put = (x, t, a, y) => { if (HALO) { x.lineJoin = 'round'; x.strokeStyle = INK; x.lineWidth = HALO; x.strokeText(t, a, y); } else x.fillText(t, a, y); };
  /* words that stand on the picture: a thin dark outline, then the words */
  const lined = (x, words, a, y, s, c) => { HALO = clamp(s * 0.15, 1.7, 4); eqn(x, words, a, y, s, INK); HALO = 0; eqn(x, words, a, y, s, c); };
  function sym(x, [t, sub, vec, sq], a, y, s, c, draw = true) {
    let w = 0; x.textAlign = 'left'; x.textBaseline = 'middle'; const big = () => { x.font = `700 ${s}px "Hanken Grotesk",system-ui,sans-serif`; }, small = () => { x.font = `700 ${s * 0.7}px "Hanken Grotesk",system-ui,sans-serif`; };
    big(); const pre = t.length > 1 ? t[0] : '', l = t.slice(pre.length); if (pre) { const z = x.measureText(pre).width; if (draw) { x.fillStyle = c; put(x, pre, a, y); } w += z; }
    const lw = x.measureText(l).width; if (draw) { x.fillStyle = c; put(x, l, a + w, y); if (vec) { const ay = y - s * (l === 'd' ? 0.6 : 0.46), x0 = a + w - s * 0.02, x1 = a + w + lw + s * 0.1, h = s * 0.15; x.strokeStyle = c; x.lineWidth = Math.max(1.1, s * 0.075) + HALO; x.beginPath(); x.moveTo(x0, ay); x.lineTo(x1 - h, ay); x.stroke(); x.beginPath(); x.moveTo(x1, ay); x.lineTo(x1 - h * 1.5, ay - h); x.lineTo(x1 - h * 1.5, ay + h); x.closePath(); x.fill(); if (HALO) { x.lineWidth = HALO; x.lineJoin = 'round'; x.stroke(); } } }
    w += lw; small(); const sw = sub ? x.measureText(sub).width + s * 0.06 : 0, qw = sq ? x.measureText('2').width + s * 0.06 : 0; if (draw) { x.fillStyle = c; if (sub) put(x, sub, a + w + s * 0.06, y + s * 0.3); if (sq) put(x, '2', a + w + s * 0.06, y - s * 0.38); } return w + Math.max(sw, qw) + s * 0.04;
  }
  function eqn(x, p, a, y, s, c, draw = true) {
    let w = 0; for (const q of p) {
      if (typeof q === 'string') { const big = q === '(' || q === ')', z = big ? s * 1.9 : s; x.font = `${big ? 400 : 600} ${z}px "Hanken Grotesk",system-ui,sans-serif`; x.textAlign = 'left'; x.textBaseline = 'middle'; if (draw) { x.fillStyle = c; put(x, q, a + w, y - (big ? s * 0.1 : 0)); } w += x.measureText(q).width; }
      else if (Array.isArray(q)) w += sym(x, q, a + w, y, s, c, draw);
      else { const z = q.s ? s * 0.74 : s * 0.9, n = eqn(x, q.n, 0, 0, z, c, false), d = eqn(x, q.d, 0, 0, z, c, false), m = Math.max(n, d) + s * 0.14; if (draw) { const o = q.s ? 0.46 : 0.62; eqn(x, q.n, a + w + (m - n) / 2, y - s * o, z, c); eqn(x, q.d, a + w + (m - d) / 2, y + s * (o + 0.04), z, c); line(x, [[a + w + s * 0.04, y], [a + w + m - s * 0.04, y]], c, Math.max(1, s * 0.07)); } w += m + s * 0.08; }
    } return w;
  }

  /* ---------- the rounds */
  const F = ' [forwards]', B = ' [backwards]', R = (a, b, s) => Game.rnd(a, b, s);
  /* the Grade 12 page (double-yellow.js) brings its own levels: setup({ levels, end, aria }). A level there answers for itself: slips, miss, tol, plan, no, yes, going, ctl, scene, axes, shape, lines, sounds, over */
  let BOOK = {}; const own = () => LV[G.n], ID = { a: 'ga', d: 'gd', t: 'gt' };
  let LV = [
    { eq: 0, ask: 'd', L: 500, max: 500, step: 5, btn: 'Find the coffee', name: 'his coffee fell off! Calculate his displacement from home', q: 'Calculate his displacement from home.', /* the story, in short lines. 1 and 2 are the arrows on the road */ tale: r => [`He drives ${r.far} m [forwards] to the parking lot.`, 'His coffee is gone! He drives back until he reaches it.', `His odometer now shows ${r.d} m.`], deal() { const far = R(300, 460, 10), c = R(110, 250, 5); return { far, c, d: far + far - c, truth: c, ok: far - c >= 90 && Math.abs(far - 2 * c) > 25 }; }, rows: r => [['d', '', 0, `= ${r.d} m`, 'Total distance driven'], ['', '', -1, `${r.far} m${F}`, 'Parking lot'], ['Δd', '', 1, 0, 'Displacement']] },
    { eq: 1, ask: 'a', L: 64, btn: 'Step on the gas', name: 'it’s green! Calculate his acceleration', story: 'The light is green, and he’s already rolling. He speeds up steadily until he reaches the radar sign.', q: 'Calculate his acceleration.', deal() { const vi = R(3, 6, 0.1), vf = R(11, 13.8, 0.1), T = R(3.6, 5.6, 0.1); return { vi, vf, T, truth: (vf - vi) / T, ok: 1 }; }, rows: r => [['v', 'i', 1, `= ${f(r.vi)} m/s${F}`], ['v', 'f', 1, `= ${f(r.vf)} m/s${F}`], ['Δt', '', 0, `= ${f(r.T, 2)} s`], ['a', '', 1, 0]] },
    { eq: 2, ask: 'd', L: 62, name: 'it’s turning yellow. Calculate his displacement while he brakes', story: 'The light is turning yellow. At the cone he starts to brake steadily, and he has to stop right on the line.', q: 'Calculate his displacement while he brakes.', deal() { const vi = R(10.5, 13.8, 0.1), T = R(3.6, 5.8, 0.1); return { vi, vf: 0, T, truth: vi * T / 2, ok: vi / T < 3.8 }; }, rows: r => [['v', 'i', 1, `= ${f(r.vi)} m/s${F}`], ['v', 'f', 1, '= 0'], ['Δt', '', 0, `= ${f(r.T, 2)} s`], ['Δd', '', 1, 0]] },
    { eq: 3, ask: 'd', L: 70, name: 'the light is red. Calculate his displacement until it turns green', story: 'The light is red and counts down. He slows down steadily and should reach the line just as it turns green.', q: 'Calculate his displacement until it turns green.', deal() { const vi = R(11, 13.8, 0.1), a = R(0.6, 1.4, 0.05), T = R(4.2, 6, 0.1); return { vi, a: -a, T, truth: vi * T - a * T * T / 2, ok: vi - a * T > 4.5 && vi * T - a * T * T / 2 < 64 }; }, rows: r => [['v', 'i', 1, `= ${f(r.vi)} m/s${F}`], ['a', '', 1, `= ${f(-r.a, 2)} m/s²${B}`], ['Δt', '', 0, `= ${f(r.T, 2)} s`], ['Δd', '', 1, 0]] },
    { eq: 4, ask: 'a', L: 50, btn: 'Brake', name: 'it’s red! Calculate his acceleration while he brakes', story: 'The light is red. He brakes steadily and has to stop with his front bumper right on the line.', q: 'Calculate his acceleration while he brakes.', deal() { const vi = R(10.5, 13.8, 0.1), d = R(22, 46, 0.5); return { vi, vf: 0, d, truth: vi * vi / 2 / d, ok: vi * vi / 2 / d > 1.6 && vi * vi / 2 / d < 3.7 }; }, rows: r => [['v', 'i', 1, `= ${f(r.vi)} m/s${F}`], ['v', 'f', 1, '= 0'], ['Δd', '', 1, `= ${f(r.d)} m${F}`], ['a', '', 1, 0]] },
    { eq: 5, ask: 'd', L: 62, name: 'the speedometer is covered. Calculate his displacement while he brakes', story: 'A sticky note covers his speedometer. At the cone he starts to brake steadily. At the school sign he has to be at the speed limit.', q: 'Calculate his displacement while he brakes.', deal() { const z = Game.pick([[8.3, 30], [11.1, 40]]), a = R(1.2, 2.4, 0.05), T = R(2.2, 3.6, 0.1); return { vf: z[0], zone: z[1], a: -a, T, vi: z[0] + a * T, truth: z[0] * T + a * T * T / 2, ok: z[0] + a * T < 16.6 }; }, rows: r => [['v', 'f', 1, `= ${f(r.vf)} m/s${F}`], ['a', '', 1, `= ${f(-r.a, 2)} m/s²${B}`], ['Δt', '', 0, `= ${f(r.T, 2)} s`], ['Δd', '', 1, 0]] },
    { eq: 4, ask: 'a', L: 92, name: 'moose! Calculate his acceleration while he brakes', story: 'A moose! He needs a moment to react and keeps his speed until then. After that he brakes steadily, and he has to stop at the dashed line.', q: 'Calculate his acceleration while he brakes.', deal() { const u = R(70, 88, 1), vi = u / 3.6, tr = R(0.7, 1.1, 0.05), d = R(60, 88, 0.5), s = d - vi * tr; return { u, vi, vf: 0, tr, d, s, truth: vi * vi / 2 / s, ok: vi * vi / 2 / s > 3.4 && vi * vi / 2 / s < 6 }; }, rows: r => [['v', 'i', 1, `= ${f(r.u, 0)} km/h${F}`], ['v', 'f', 1, '= 0'], ['reaction', '', -1, `${f(r.tr, 2)} s`], ['Δd', '', 1, `= ${f(r.d)} m, in all`], ['a', '', 1, 0]] }];
  /* the numbers that common slips give, with a line that helps */
  function slips(r) {
    if (LV[r.n].slips) return LV[r.n].slips(r);
    const n = r.n, a = Math.abs(r.a || 0), T = r.T; return n === 0 ? [[r.far - r.c, 'That’s how far he drove back. How far is he from home then?'], [r.d - r.far, 'That’s how far he drove back. How far is he from home then?'], [r.far, 'That’s the parking lot, where he turned around.'], [r.d, 'That’s the total distance he drove. How far is he from home?']] : n === 1 ? [[r.vf / T, 'He was already moving when it turned green.'], [(r.vf + r.vi) / T, 'How much does his velocity change?'], [r.vf - r.vi, 'That’s the change in velocity. How long does it take?']]
      : n === 2 ? [[r.vi * T, 'He slows down, so his average velocity is less than that.'], [r.vi * T / 4, 'Check the average of the two velocities.']] : n === 3 ? [[r.vi * T + a * T * T / 2, 'He’s slowing down. Which sign does his acceleration have?'], [r.vi * T, 'He’s slowing down, so he gets less far than that.'], [r.vi * T - a * T * T, 'Look at the ½ in the equation.'], [r.vi * T - a * T / 2, 'Look at the square in the equation.']]
      : n === 4 ? [[r.vi * r.vi / r.d, 'Look at the 2 in the equation.'], [r.vi / 2 / r.d, 'Look at the squares in the equation.'], [r.vi / r.d, 'Look at the squares in the equation.']] : n === 5 ? [[r.vf * T - a * T * T / 2, 'He’s slowing down. Which sign does his acceleration have?'], [r.vf * T, 'He was faster than that before the sign.'], [r.vf * T + a * T * T, 'Look at the ½ in the equation.'], [r.vf * T + a * T / 2, 'Look at the square in the equation.']]
      : [[r.vi * r.vi / 2 / r.d, 'He isn’t braking yet while he reacts.'], [r.vi * r.vi / r.s, 'Look at the 2 in the equation.'], [r.u * r.u / 2 / r.d, 'Did you change km/h to m/s?'], [r.u * r.u / 2 / (r.d - r.u * r.tr), 'Did you change km/h to m/s?']];
  }
  /* how far off a value is: metres past the line, or m/s over the speed in level 2. Below zero: short, or too slow */
  const stopAt = (r, a) => (r.tr || 0) * r.vi + r.vi * r.vi / 2 / a;
  const miss = (r, v) => LV[r.n].miss ? LV[r.n].miss(r, v) : r.n === 0 ? v - r.truth : r.n === 1 ? r.vi + v * r.T - r.vf : r.ask === 'd' ? r.truth - v : stopAt(r, v) - r.d;
  const tol = r => LV[r.n].tol ? LV[r.n].tol : r.n === 0 ? 2.6 : r.n === 1 ? 0.2 : r.n === 6 ? 0.8 : NEAR, wins = (r, v) => Math.abs(miss(r, v)) <= tol(r) + 1e-9;
  /* the parts that the graph's lines show, rounded to 3 digits, have to add up to the answer they show */
  const adds = r => { if (BOOK.levels) return true; const g = v => +v.toPrecision(3), q = r.n === 3 ? [r.vi * r.T, r.a * r.T * r.T / 2, r.truth] : r.n === 5 ? [r.vf * r.T, -r.a * r.T * r.T / 2, r.truth] : r.n === 6 ? [r.vi * r.tr, r.s, r.d] : null; return !q || Math.abs(g(q[0]) + g(q[1]) - g(q[2])) < 0.0501; };
  function deal(n) { const p = LV[n]; for (;;) { const r = Object.assign({ n, eq: p.eq, steps: p.steps || (p.eq ? [{ eq: p.eq, find: p.ask }] : []), ask: p.ask, L: p.L }, p.deal()); if (!r.ok || !adds(r) || !wins(r, +r.truth.toPrecision(3)) || slips(r).some(([v]) => [v, +v.toPrecision(3), +v.toPrecision(2)].some(z => wins(r, z)))) continue; if (G.r && G.r.n === n && wins(r, G.r.truth)) continue; return r; } }

  /* the drive as pieces [seconds, speed, acceleration], from x0. at the end of the film the try is judged */
  function plan(r, v) {
    if (LV[r.n].plan) return LV[r.n].plan(r, v);
    const a = r.ask === 'a' ? v : Math.abs(r.a || 0), run = (x0, S) => ({ x0, S, T: S.reduce((q, s) => q + s[0], 0) });
    if (r.n === 1) return run(0, [[0.6, r.vi, 0], [r.T, r.vi, v]]);
    if (r.n === 2) return run(0, [[Math.max(0, (r.L - v) / r.vi), r.vi, 0], [r.T, r.vi, -r.vi / r.T]]);
    if (r.n === 3) return run(r.L - v, [[r.T, r.vi, r.a]]);
    if (r.n === 5) return run(0, [[Math.max(0, (r.L - v) / r.vi), r.vi, 0], [r.T, r.vi, r.a]]);
    const S = [[r.vi / a, r.vi, -a]]; if (r.tr) S.unshift([r.tr, r.vi, 0]); return run(r.L - r.d, S);
  }
  const where = (p, t) => { let x = p.x0, v = p.S[0][1], a = 0; for (const [d, u, q] of p.S) { const z = clamp(t, 0, d); x += u * z + q * z * z / 2; v = u + q * z; a = q; t -= d; if (t <= 0) break; } return { x, v: Math.max(0, v), a }; };
  /* the farthest he gets: past the line he stamps on the brake, and in front of the moose sooner */
  const LIMIT = r => r.L + (r.n === 6 ? 3.2 : r.n === 1 ? 99 : Math.min(7, G.room || 7));

  /* where a miss ends (detours.js): too short, geese overtake him. Too far, a car wash. Much too far, Quebec. Nothing: he stays in the picture, and the coffee comes down the windshield. A level of the other book says what it is with kind: 'stop', 'late' or 'none' */
  const KIND = ['none', 'speed', 'stop', 'late', 'stop', 'stop', 'none'], kindOf = () => own().kind || (BOOK.levels ? 'none' : KIND[G.n]);
  function detour(m) { const q = kindOf(); if (q === 'none' || G.won) return ''; if (m < 0) return 'geese'; if (q === 'late') return ''; if (q === 'speed') return m < 5 ? 'wash' : 'quebec'; return G.film.hard ? m < 20 ? 'wash' : 'quebec' : ''; }
  const gapWords = m => own().gap ? own().gap(m) : G.n === 1 ? `${f(Math.abs(m), 1)} m/s too ${m > 0 ? 'fast' : 'slow'}` : G.n === 5 ? `${f(Math.abs(m), 1)} m too ${m > 0 ? 'late' : 'early'}` : `${f(Math.abs(m), 1)} m ${m > 0 ? 'past the line' : G.n === 3 ? 'from the line' : 'short of the line'}`;
  /* what the picture needs of the detour: moves the street, and tells where the car is */
  function follow(W, V, foot, top, h, street) { if (G.st !== 'over' || !G.gag) return null; const s = where(G.film, G.film.T), e = V.px(s.x); return Detour.view(G.gag, G.end, { ...street, W, k: V.k, nose: e, v: Math.min(s.v * V.m, W * 0.5), gy: V.gy, foot, low: top + h, key: [G.n, W, e.toFixed(1), G.gag].join() }); }

  /* ---------- the words */
  const YES = ['Got it! Right back on the roof it goes.', 'Smooth! Exactly the speed he wanted.', 'Perfect stop! The coffee didn’t even wobble.', 'Green, just in time! He didn’t even have to stop.', 'Right on the line!', 'Exactly at the limit, right at the sign.', 'He stopped in time. The moose says thanks.'];
  function verdict() {
    const r = G.r, v = G.val, m = miss(r, v), s = Math.abs(m), slip = slips(r).find(([z]) => Math.abs(z / v - 1) < 0.012), D = f(s, 1) + ' m', hint = w => ' ' + (slip ? slip[1] : w);
    G.won = wins(r, v); G.st = 'over'; G.end = 0; G.gag = typeof Detour !== 'undefined' ? detour(m) : ''; Game.done(G.won);
    /* the last level is won: the bell, time to read the whole trip, then the You did it! screen, which gives the trip in one line */
    if (G.won && G.n === LV.length - 1 && window.Over) { const q = BOOK.sum ? BOOK.sum() : (q => `Distance ${f(q.d, 0)} m, displacement ${f(q.S, 0)} m [forwards]`)(trip()); Over.end({ won: true, after: 12, score: q }); }
    const p = own(), no = p.no ? { [G.n]: () => p.no(r, v, m, D, hint) } : [() => v > r.far ? `He turned around at ${r.far} m, so he can’t be past that.` : 'No coffee here.' + hint(`He drove ${r.d} m in total. How much of that was the drive back?`), () => (m > 0 ? `Too fast! He got up to ${f(r.vi + v * r.T)} m/s.` : `Too slow! He only got up to ${f(r.vi + v * r.T)} m/s.`) + hint(''), () => (m > 0 ? `He braked too late. At that rate he’d stop ${D} past the line.` : `He braked too early and stopped ${D} short.`) + hint(''), () => (m > 0 ? 'Too early! The light is still red.' : `The light is green, but he’s still ${D} away.`) + hint(''), () => (m > 0 ? `Not enough! At that rate he’d stop ${D} past the line.` : `Too hard! He stopped ${D} short.`) + hint(''), () => (m > 0 ? `He was still too fast at the sign.` : `He was slow enough ${D} too early.`) + hint(''), () => (m > 0 ? 'Too gentle! The moose wants a word with him.' : `Too hard! He stopped ${D} early, and the moose got curious.`) + hint('')];
    Game.say(G.won ? p.yes || YES[G.n] : no[G.n]().trim(), G.won ? 'win' : 'miss');
  }
  const ctl = () => $(ID[G.r.ask]), val = () => +ctl().value;
  /* the panel says what happens and asks one clear question (Mr. Li, Dec 29: the first level wasn’t clear). In level 1 the story stands on the picture, so on the panel it is there for screen readers only */
  function ask() { const p = own(), s = $('gstory'), q = $('gq'); if (!q) return; const t = p.tale ? 'Mr. Li: ' + p.tale(G.r).join(' ') : typeof p.story === 'function' ? p.story(G.r) : p.story; s.textContent = t; s.classList.toggle('sr', !!p.tale); q.textContent = p.q; }
  function ready() { Object.assign(G, { st: G.picked < G.r.steps.length ? 'pick' : 'set', t: 0, end: 0, film: null, won: false }); Sfx.cut(); Game.say(`Level ${G.n + 1} of 7: ${LV[G.n].name}`); }
  function start(n) {
    G.n = n; G.r = deal(n); G.picked = 0; if (n === 0) G.trip = null; const p = LV[n], r = G.r, a = r.ask === 'a'; document.querySelectorAll('#gseg button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.v === n));
    for (const k in ID) if ($(ID[k] + 'c')) $(ID[k] + 'c').hidden = k !== r.ask; if (p.ctl) { const e = ctl(), c = p.ctl; e.max = c.max; e.min = c.min; e.step = c.step; $(ID[r.ask] + 'n').innerHTML = c.name; Game.set(ID[r.ask], c.min); } else if (a) { $('gan').innerHTML = `His acceleration <span class="v">a</span> ${n === 1 ? '[forwards]' : '[backwards]'}`; Game.set('ga', 0.5); } else { const e = $('gd'); e.max = p.max || r.L; e.min = n ? 5 : 0; e.step = p.step || 0.5; $('gdn').innerHTML = 'His displacement Δ<span class="v">d</span>' + (n === 0 ? ' [forwards]' : n === 5 ? ' to the sign' : ' to the line'); Game.set('gd', n ? 5 : 0); }
    ask(); ready();
  }
  function pick(k) {
    if (G.st !== 'pick') return; const r = G.r, step = r.steps[G.picked], out = EQ[k].out, need = EQ[step.eq].out;
    if (k === step.eq || step.also && step.also.includes(k)) { (r.used = r.used || [])[G.picked] = k; G.picked++; Sfx.play('ding', { k: 0.5 }); const next = r.steps[G.picked]; if (next) return Game.say(`Yes. ${next.say}`); G.st = 'set'; Game.say(own().set || (r.n === 6 ? 'That fits the braking part. How much road is left for it?' : `That fits! ${own().q.replace(/\.$/, '')}`)); return; }
    G.bad = [k, 1.2]; Game.no(out === step.find ? `That one has no ${NAME[out].replace('the ', '')} in it, and that’s what you’re looking for.` : r.n === 6 && out !== 't' && !BOOK.levels ? 'The time you have is his reaction. Nobody knows how long he brakes.' : `That one needs ${NAME[need]}. It isn’t given, and it isn’t what you’re looking for.`);
  }
  /* every ending plays to its end before Try again or Next level shows (Mr. Li, Dec 28) */
  const playing = () => G.st === 'over' && G.end < (G.won ? G.n === 6 ? 6 : G.n ? 1.3 : 2.3 : /* a miss: every try is free, so Try again comes as soon as the miss is clear, and a press ends the joke (Dec 29) */ own().over || (G.n === 6 ? 1.4 : G.n ? 0.9 : 0.6));
  function go() {
    if (G.st === 'drive' || playing()) return; if (G.st === 'over') return G.won ? start((G.n + 1) % 7) : G.n || own().over ? ready() : start(0) /* the cup on the road showed him the place, so the next try has new numbers */; if (G.st === 'pick') return Game.no('First tap the equation that fits.');
    const r = G.r; G.val = val(); G.st = 'drive'; G.t = 0; G.film = r.n || own().plan ? plan(r, G.val) : { T: 4.3 };
    if (r.n && !own().plan) { /* where he ends, and when: a stop past the limit, or a red light */ const p = G.film, lim = r.n === 3 && miss(r, G.val) > tol(r) ? r.L - 0.2 : LIMIT(r); if (r.n !== 1 && where(p, p.T).x > lim) { let lo = 0, hi = p.T; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; where(p, m).x > lim ? hi = m : lo = m; } p.T = hi; p.hard = 1; } }
    if (r.n === 1 && !own().plan) { /* much too fast: the drive ends where he leaves the picture. From there the view follows him */ const p = G.film, lim = r.L + (G.room || 7); if (where(p, p.T).x > lim) { let lo = 0, hi = p.T; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; where(p, m).x > lim ? hi = m : lo = m; } p.T = hi; } }
    Game.say(own().going || ['Off to the parking lot, and back again...', 'Gently on the gas...', 'Here he goes...', 'Foot off the gas...', 'On the brake...', 'He can’t see his speed...', 'Moose!'][G.n]);
  }

  /* ---------- drawing: people and cars in metres, k pixels to a metre */
  const { form, pen, limb, box, dark } = Walker, disc = (x, a, b, r, c, e, w) => { x.beginPath(); x.arc(a, b, Math.max(0.2, r), 0, TAU); if (c) { x.fillStyle = c; x.fill(); } if (e) { x.strokeStyle = e; x.lineWidth = w; x.stroke(); } };
  const say = (x, t, a, b, s, c = '#fff', al = 'center') => { x.font = `800 ${s}px "Hanken Grotesk",system-ui,sans-serif`; x.textAlign = al; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.strokeStyle = INK; x.lineWidth = clamp(s * 0.17, 2, 5); x.strokeText(Kit.minus(t), a, b); x.fillStyle = c; x.fillText(Kit.minus(t), a, b); };
  const trace = (x, q) => q.forEach((p, i) => i ? p.length === 4 ? x.quadraticCurveTo(...p) : x.lineTo(...p) : x.moveTo(...p));
  /* the car, seen from its right side as it drives to the right: its nose is at u = 4.23, and the driver sits on the far side. u: metres from the tail, y: metres up */
  const flip = q => q.map(p => p.map((v, i) => i % 2 ? v : 4.18 - v));
  const WF = flip([[1.27, 0.95], [1.5, 1.36, 1.74, 1.49], [2.0, 1.565, 2.56, 1.57], [2.56, 0.95]]), WR = flip([[2.68, 0.95], [2.68, 1.57], [3.02, 1.55, 3.18, 1.46], [3.42, 1.26, 3.62, 0.95]]);
  const SHELL = flip([[0.05, 0.3], [-0.02, 0.36, 0.0, 0.52], [0.0, 0.74, 0.16, 0.8], [0.6, 0.93, 1.1, 0.97], [1.38, 1.44, 1.72, 1.58], [2.3, 1.72, 3.12, 1.61], [3.52, 1.48, 3.84, 1.0], [4.12, 0.96, 4.18, 0.78], [4.24, 0.56, 4.2, 0.3], [3.74, 0.24], [3.74, 0.6, 3.36, 0.72], [2.98, 0.6, 2.98, 0.24], [1.24, 0.24], [1.24, 0.6, 0.86, 0.72], [0.48, 0.6, 0.48, 0.24]]);
  const NOSE = 4.23, LEN = 4.32, RED = '#cf4d3f', LOW = '#a63a30', EDGE = '#7a2620', ROOF = [1.86, 1.645];
  /* o: { open: the windows are down, inside: draws in the car, in front of him, foam: a cap of it on his head, turn: how far the wheels have rolled, in metres, brake, mood, look, moose: 0 to 1, cup: draws what is on the roof, left: true when it drives to the left } */
  function car(x, nose, gy, k, o = {}) {
    const e = clamp(0.017 * k, 1.1, 2.6), X = u => (u - NOSE) * k, Y = v => -v * k, Q = q => q.map(p => p.map((v, i) => i % 2 ? Y(v) : X(v))), Fm = (q, c, w = e, ed = INK) => form(x, Q(q), c, w, ed), P = (q, c, w) => pen(x, Q(q), c, w * k);
    x.save(); x.translate(nose, gy); if (o.left) { x.translate(-LEN * k * 0, 0); x.scale(-1, 1); }
    if (!o.shell) { /* shell: only what is on the outside, for the car as it turns */
    x.fillStyle = 'rgba(16,28,46,.3)'; x.beginPath(); x.ellipse(X(2.1), 0.01 * k, 2.2 * k, 0.09 * k, 0, 0, TAU); x.fill();
    Fm(flip([[0.5, 0.2], [3.75, 0.2], [3.75, 0.5], [0.5, 0.5]]), '#141c28', 0); for (const u of [0.86, 3.36]) disc(x, X(4.18 - u), Y(0.34), 0.392 * k, '#141c28');
    /* inside: the far doors and their windows, the driver on the far side, then the passenger seat on ours */
    x.save(); x.beginPath(); for (const w of [WF, WR]) { trace(x, Q(w)); x.closePath(); } x.clip();
    const lift = q => q.map(p => p.map((v, i) => i % 2 ? v < 1 ? v + 0.075 : v - 0.04 : v)); if (!o.open) Fm([[0.3, 0.8], [0.3, 1.7], [3.1, 1.7], [3.1, 0.8]], 'rgba(196,226,240,.75)', 0); x.beginPath(); trace(x, Q([[0.3, 0.8], [0.3, 1.7], [3.1, 1.7], [3.1, 0.8]])); x.closePath(); for (const w of [WF, WR]) { trace(x, Q(lift(w))); x.closePath(); } x.fillStyle = '#8d97a6'; x.fill('evenodd'); for (const w of [WF, WR]) Fm(lift(w), null, e * 0.8, '#5c6676');
    Fm([[1.6, 0.85], [1.6, 1.18], [1.66, 1.22, 1.74, 1.21], [1.8, 1.17], [1.86, 0.85]], '#4d5a6d', e * 0.8); /* the driver's seat */
    P([[2.84, 0.86], [2.68, 1.06]], INK, 0.075); P([[2.84, 0.86], [2.68, 1.06]], '#2b3442', 0.045); /* the column of the steering wheel */
    if (!o.empty) { const hx = 2.03, d = 1.335 + (o.bob || 0), S = '#f0bd93', T = '#4a5568', sl = '#434d5e', b = v => v + d - 1.335, body = [[hx + 0.15, 0.8], [hx + 0.13, b(1.08)], [hx + 0.11, b(1.16), hx + 0.045, b(1.183)], [hx - 0.08, b(1.19)], [hx - 0.17, b(1.175), hx - 0.187, b(1.08)], [hx - 0.21, 0.8]], hand = [2.63, 1.15];
      Fm([[hx + 0.03, b(1.12)], [hx + 0.045, b(1.27)], [hx - 0.075, b(1.28)], [hx - 0.095, b(1.13)]], S, e); Fm(body, T, e); Fm([[hx + 0.055, b(1.155)], [hx + 0.045, b(1.205)], [hx - 0.02, b(1.185), hx - 0.09, b(1.215)], [hx - 0.11, b(1.165)], [hx - 0.02, b(1.13), hx + 0.055, b(1.155)]], dark(T, 0.85), e * 0.7);
      /* the wheel, seen from its side, and his near hand on its rim */
      x.save(); x.translate(X(2.67), Y(1.12)); x.rotate(-0.32); for (const [c, w] of [[INK, 0.034 * k + 2 * e], ['#39434f', 0.034 * k]]) { x.beginPath(); x.ellipse(0, 0, 0.04 * k, 0.17 * k, 0, 0, TAU); x.strokeStyle = c; x.lineWidth = w; x.stroke(); } x.restore();
      const arm = [[hx - 0.085, b(1.075)], [hx + 0.22, 0.95], [hand[0] - 0.05, hand[1] - 0.03]]; P(arm, INK, 0.118 + 2 * e / k); P(arm, sl, 0.118); disc(x, X(hand[0]), Y(hand[1]), 0.052 * k, S, INK, e * 0.8);
      Walker.head(x, X(hx - 0.005), Y(d), 0.122 * k, o.look || 0, o.mood, o.foam); }
    /* the empty seat on our side stands farther back, so it hides only the back of him */
    if (!o.moose) { Fm([[1.42, 0.85], [1.4, 1.14], [1.46, 1.19, 1.56, 1.18], [1.62, 1.14], [1.68, 0.85]], '#66768c', e * 0.8); Fm([[1.42, 1.21], [1.4, 1.38], [1.48, 1.42, 1.55, 1.38], [1.555, 1.21]], '#7788a0', e * 0.8); P([[1.48, 1.17], [1.48, 1.23]], '#aeb9c6', 0.02); }
    else mooseIn(x, X, Y, k, e, o.moose); if (o.inside) o.inside(x, X, Y, k, e);
    x.restore(); }
    /* the shell with its windows cut out, then glass, doors, lights and wheels */
    x.beginPath(); for (const s of [SHELL, WF, WR]) { trace(x, Q(s)); x.closePath(); } x.fillStyle = RED; x.fill('evenodd'); x.save(); x.beginPath(); trace(x, Q(SHELL)); x.closePath(); x.clip(); Fm(flip([[-0.1, 0.1], [-0.1, 0.46], [4.3, 0.46], [4.3, 0.1]]), LOW, 0); P(flip([[0.12, 0.79], [1.2, 0.93, 4.1, 0.86]]), '#e88a7c', 0.022); x.restore(); Fm(SHELL, null, e * 1.15);
    for (const w of [WF, WR]) { x.save(); x.beginPath(); trace(x, Q(w)); x.closePath(); x.clip(); if (!o.open && (w === WR || !o.moose)) { const a = w === WF ? 2.72 : 1.3; for (const [u, l] of [[0, 0.07], [-0.13, 0.03]]) P([[a + u, 0.85], [a + u - 0.5, 1.7]], 'rgba(255,255,255,.3)', l); } x.restore(); Fm(w, null, e * 1.1); }
    for (const q of [[[1.25, 0.95], [1.21, 0.7, 1.3, 0.34], [2.6, 0.34], [2.62, 0.94]], [[2.62, 0.94], [2.6, 0.34], [2.92, 0.34], [3.0, 0.62, 3.3, 0.76], [3.68, 0.95]]]) pen(x, Q(flip(q)), EDGE, e * 0.9); for (const u of [2.34, 3.18]) { P(flip([[u, 0.83], [u + 0.17, 0.835]]), INK, 0.05); P(flip([[u, 0.83], [u + 0.17, 0.835]]), '#cfd9e4', 0.026); }
    Fm(flip([[1.36, 1.0], [1.12, 1.01], [1.09, 1.06, 1.1, 1.13], [1.14, 1.17, 1.24, 1.15], [1.35, 1.12]]), RED, e); Fm(flip([[0.03, 0.62], [0.05, 0.76], [0.4, 0.81], [0.33, 0.63]]), '#fff1c4', e * 0.9); if (o.brake) { x.fillStyle = 'rgba(255,60,60,.4)'; x.beginPath(); x.arc(X(0.07), Y(0.76), 0.2 * k, 0, TAU); x.fill(); } Fm(flip([[4.1, 0.66], [4.19, 0.66], [4.13, 0.86], [4.0, 0.86]]), o.brake ? '#ff3b3b' : '#8f1f24', e * 0.9);
    Fm(flip([[-0.05, 0.3], [-0.05, 0.42], [0.46, 0.44], [0.47, 0.28]]), '#c4cdd8', e * 0.9); Fm(flip([[3.76, 0.28], [3.77, 0.44], [4.27, 0.42], [4.27, 0.3]]), '#c4cdd8', e * 0.9); P(flip([[1.3, 0.27], [2.92, 0.27]]), '#8b4038', 0.03);
    for (const u of [0.86, 3.36]) { const a = X(4.18 - u), b = Y(0.31), r = 0.32 * k; disc(x, a, b, r, '#1c232e', INK, e); disc(x, a, b, r * 0.7, '#aeb9c6', INK, e * 0.8); disc(x, a, b, r * 0.58, '#4a5665'); for (let i = 0; i < 5; i++) { const t = (o.turn || 0) / 0.32 + i * TAU / 5; pen(x, [[a, b], [a + r * 0.62 * Math.cos(t), b + r * 0.62 * Math.sin(t)]], '#c4cdd8', r * 0.17); } disc(x, a, b, r * 0.17, '#dbe3ec', INK, e * 0.6); }
    if (o.cup) o.cup(x, X, Y, k, e); x.restore();
  }
  /* the same car as it turns round, away from us, from driving right (th = 0) to driving left (th = 180 degrees). (cx, gy): the middle of the car on the road. Its side, its back and its roof are all drawn where a solid car has them */
  const MID = 2.13, HALF = 0.84, PROFILE = (() => { const q = flip([[0.05, 0.3], [-0.02, 0.36, 0.0, 0.52], [0.0, 0.74, 0.16, 0.8], [0.6, 0.93, 1.1, 0.97], [1.38, 1.44, 1.72, 1.58], [2.3, 1.72, 3.12, 1.61], [3.52, 1.48, 3.84, 1.0], [4.12, 0.96, 4.18, 0.78], [4.24, 0.56, 4.2, 0.3]]), o = [q[0]]; for (const p of q.slice(1)) { const a = o[o.length - 1]; for (let i = 1; i <= 6; i++) { const k = i / 6; o.push([0, 1].map(m => (1 - k) ** 2 * a[m] + 2 * k * (1 - k) * p[m] + k * k * p[m + 2])); } } return o; })();
  function carTurn(x, cx, gy, k, th, o = {}) {
    if (th < 0.02 || th > Math.PI - 0.02) { x.save(); x.translate(cx, gy); x.scale(th < 1 ? 1 : -1, 1); car(x, (NOSE - MID) * k, 0, k, o); x.restore(); return; }
    const path = q => { x.beginPath(); trace(x, q); };
    const e = clamp(0.017 * k, 1.1, 2.6), c = Math.cos(th), s = Math.sin(th), up = 0.2 * s, near = c >= 0 ? 1 : -1, IN = 0.13 / 0.65;
    /* u along the car from its tail, v up, w toward the side that we see at first. The cabin leans in above the doors */
    const wide = v => HALF - Math.max(0, v - 0.95) * IN, P = (u, v, w) => [cx + ((u - MID) * c + w * s) * k, gy + (-v + (-(u - MID) * s + w * c) * up) * k], poly = (q, col, n = e, ed = INK) => form(x, q.map(p => P(...p)), col, n, ed), rect = (a, b, g, col, n) => poly([[...a, -g], [...a, g], [...b, g], [...b, -g]], col, n);
    /* its shadow and its tires, each as thick as a real one */
    x.fillStyle = 'rgba(16,28,46,.3)'; x.beginPath(); x.ellipse(cx, gy + 0.01 * k, (2.2 * Math.abs(c) + 0.95 * s) * k, (0.09 + 0.3 * s) * k, 0, 0, TAU); x.fill();
    const tire = (u, w0, w1) => { const L = [w0, w1].map(w => Array.from({ length: 20 }, (_, i) => P(u + 0.32 * Math.cos(i * TAU / 20), 0.31 + 0.32 * Math.sin(i * TAU / 20), w))); x.lineJoin = 'round'; for (const n of [2 * e, 0]) { x.fillStyle = x.strokeStyle = n ? INK : '#1c232e'; x.lineWidth = n; for (let i = 0; i < 20; i++) { path([L[0][i], L[0][(i + 1) % 20], L[1][(i + 1) % 20], L[1][i]]); x.closePath(); x.fill(); if (n) x.stroke(); } for (const q of L) { path(q); x.closePath(); x.fill(); if (n) x.stroke(); } } };
    for (const u of [3.32, 0.82]) for (const g of [-near, near]) tire(u, g * 0.58, g * 0.82);
    poly([[0.5, 0.2, -0.6], [0.5, 0.2, 0.6], [0.5, 0.5, 0.6], [0.5, 0.5, -0.6]], '#141c28', 0);
    /* the back, the roof and the hood: bands across the car, each where it faces us */
    const bands = PROFILE.slice(1).map((b, i) => [PROFILE[i], b]).filter(([a, b]) => { const nu = -(b[1] - a[1]), nv = b[0] - a[0]; /* the way out of the car */ return -nu * -s + -nv * up > 1e-3; }), hole = ([a, b]) => { const v = (a[1] + b[1]) / 2, u = (a[0] + b[0]) / 2; return u < 1.5 && v > 1.08 && v < 1.5; };
    const band = ([a, b]) => [P(...a, -wide(a[1])), P(...a, wide(a[1])), P(...b, wide(b[1])), P(...b, -wide(b[1]))];
    const across = set => { for (const pass of [0, 1]) for (const q of set) { const glass = hole(q), v = (q[0][1] + q[1][1]) / 2, col = v > 1.5 ? '#dd6152' : v < 0.46 ? LOW : RED; const part = L => { path(L); x.closePath(); if (pass) { x.fillStyle = col; x.fill(); x.strokeStyle = col; x.lineWidth = 1; x.stroke(); } else { x.strokeStyle = INK; x.lineWidth = 2 * e; x.lineJoin = 'round'; x.stroke(); } };
      if (!glass || !pass) { if (!glass) part(band(q)); continue; } for (const g of [-1, 1]) part([P(...q[0], g * wide(q[0][1])), P(...q[0], g * 0.56), P(...q[1], g * 0.56), P(...q[1], g * wide(q[1][1]))]); } };
    across(bands.filter(q => q[0][0] >= 2.7)); /* the hood is beyond the cabin, so it comes first */
    /* inside, seen through the windows: the far wall, the two seats and Mr. Li, who sits on the left */
    const G = '#a9c6d4', IT = [], solid = (w, f) => IT.push([w, f]); path(PROFILE.map(([u, v]) => P(u, Math.max(0.8, v - 0.05), 0))); x.closePath(); x.fillStyle = G; x.fill();
    const seat = (w, u, H = 0.6) => solid(-u * s + w * c, () => { const [a, b] = P(u, 0.8, w), W = (0.13 * Math.abs(c) + 0.25 * s) * k; rr(x, a - W, b - 0.38 * k, 2 * W, 0.42 * k, 0.09 * k); x.fillStyle = '#66768c'; x.fill(); x.strokeStyle = INK; x.lineWidth = e * 0.8; x.stroke(); const V = (0.08 * Math.abs(c) + 0.14 * s) * k; rr(x, a - V, b - H * k, 2 * V, 0.19 * k, 0.05 * k); x.fillStyle = '#7788a0'; x.fill(); x.stroke(); });
    seat(0.36, 1.66); seat(-0.36, 1.66, 0.48);
    solid(-2.03 * s - 0.36 * c, () => { const [a, b] = P(2.0, 1.335, -0.36), r = 0.122 * k, W = (0.15 * Math.abs(c) + 0.24 * s) * k, z = Math.abs(c) > 0.55; form(x, [[a - W, b + 0.55 * k], [a - W, b + 0.25 * k], [a - W * 0.9, b + 0.15 * k, a, b + 0.14 * k], [a + W * 0.9, b + 0.15 * k, a + W, b + 0.25 * k], [a + W, b + 0.55 * k]], '#4a5568', e);
      /* from behind, his head is hair with an ear on each side */
      if (z) { x.save(); x.translate(a, b); x.scale(near, 1); Walker.head(x, 0, 0, r, 0, o.mood); x.restore(); } else { disc(x, a, b + 0.75 * r, 0.5 * r, '#d9a57c', INK, e * 0.7); for (const g of [-1, 1]) disc(x, a + g * r * 0.98, b + 0.15 * r, 0.24 * r, '#f0bd93', INK, e * 0.7); x.beginPath(); x.ellipse(a, b - 0.12 * r, 1.04 * r, 1.12 * r, 0, 0, TAU); x.fillStyle = '#1b1d26'; x.fill(); x.strokeStyle = INK; x.lineWidth = e; x.stroke(); } });
    /* the steering wheel and his two arms, each where it really is: from his shoulder over the elbow to a hand on the rim. Seen from behind they reach away from us, past his body */
    const DW = -0.36; solid(-2.72 * s + DW * c, () => { for (const [col, n] of [[INK, 0.034 * k + 2 * e], ['#39434f', 0.034 * k]]) { x.beginPath(); for (let i = 0; i <= 24; i++) { const t = i * TAU / 24; x[i ? 'lineTo' : 'moveTo'](...P(2.67 + 0.054 * Math.sin(t), 1.12 + 0.16 * Math.sin(t), DW + 0.17 * Math.cos(t))); } x.closePath(); x.strokeStyle = col; x.lineWidth = n; x.stroke(); } });
    for (const g of [-1, 1]) solid(-2.3 * s + (DW + g * 0.17) * c, () => { const arm = [P(1.945, 1.075, DW + g * 0.17 * s), P(2.25, 0.96, DW + g * 0.25 * s), P(2.58, 1.12, DW + g * 0.17)], hand = P(2.63, 1.15, DW + g * 0.165), far = g !== near; pen(x, arm, INK, 0.118 * k + 2 * e); pen(x, arm, far ? '#3a4453' : '#434d5e', 0.118 * k); disc(x, ...hand, 0.052 * k, far ? '#dba981' : '#f0bd93', INK, e * 0.8); });
    IT.sort((a, b) => a[0] - b[0]).forEach(q => q[1]());
    across(bands.filter(q => q[0][0] < 2.7));
    /* the point on the tail at the height v */
    const tail = v => { let u = 0; for (let i = 1; i < PROFILE.length; i++) { const [a, b] = [PROFILE[i - 1], PROFILE[i]]; if (b[0] < 1.6 && a[1] >= v && b[1] <= v) u = mix(a[0], b[0], (a[1] - v) / ((a[1] - b[1]) || 1)); } return [u, v]; };
    { const Q = [1.5, 1.35, 1.2, 1.08].map(tail), z = [...Q.map(p => P(...p, -0.56)), ...Q.slice().reverse().map(p => P(...p, 0.56))]; x.save(); path(z); x.closePath(); x.clip(); x.fillStyle = 'rgba(190,220,235,.22)'; x.fillRect(cx - 3 * k, gy - 3 * k, 6 * k, 3 * k); pen(x, [P(...tail(1.52), 0.42), P(...tail(1.06), 0.12)], 'rgba(255,255,255,.3)', 0.07 * k); x.restore(); form(x, z, null, e); }
    pen(x, [P(...tail(0.93), -0.62), P(...tail(0.93), 0.62)], EDGE, e * 0.9);
    for (const g of [-1, 1]) { if (o.brake) { const [a, b] = P(...tail(0.72), g * 0.68); x.fillStyle = 'rgba(255,60,60,.4)'; x.beginPath(); x.arc(a, b, 0.2 * k, 0, TAU); x.fill(); } poly([[...tail(0.84), g * 0.52], [...tail(0.84), g * 0.82], [...tail(0.63), g * 0.82], [...tail(0.63), g * 0.52]], o.brake ? '#ff3b3b' : '#8f1f24', e * 0.9); }
    rect(tail(0.72), tail(0.54), 0.24, '#f7fafc', e * 0.8); rect(tail(0.655), tail(0.605), 0.15, '#4f6f9a', 0);
    poly([[-0.09, 0.43, -HALF - 0.03], [-0.09, 0.43, HALF + 0.03], [-0.09, 0.29, HALF + 0.03], [-0.09, 0.29, -HALF - 0.03]], '#c4cdd8', e * 0.9); poly([[-0.09, 0.43, -HALF - 0.03], [-0.09, 0.43, HALF + 0.03], [0.02, 0.44, HALF + 0.03], [0.02, 0.44, -HALF - 0.03]], '#dbe3ec', e * 0.7);
    /* its side, the same drawing as on the road, laid on the side of the solid car: the doors stand straight and the cabin leans in */
    for (const top of [0, 1]) { const w = near * (HALF + (top ? 0.95 * IN : 0)), lean = top ? near * IN : 0; x.save(); x.transform(c, -s * up, lean * s, 1 + lean * c * up, cx - MID * k * c + w * s * k, gy + (MID * s + w * c) * up * k); x.beginPath(); if (top) x.rect(-3 * k, -4 * k, 9 * k, 3.05 * k); else x.rect(-3 * k, -0.95 * k, 9 * k, 3 * k); x.clip(); car(x, NOSE * k, 0, k, { ...o, shell: true, cup: null }); x.restore(); }
  }
  const CUP = 2.3; /* how many times larger than life the cup is */
  const cupOn = (x, X, Y, k, e, u = ROOF[0], v = ROOF[1], tilt = 0, full = 1) => Street.cup(x, X(u), Y(v), k * CUP / 100, tilt, full);

  /* the moose. Its own units: 100 to the height of its back, feet at y = 0, facing left, toward him */
  const FUR = '#8a6045', FURD = '#5f3f2c', FURL = '#b08a68', ANT = '#dcb983', ANTD = '#b08a52';
  function antlers(x, Q, e, far) { const c = far ? ANTD : ANT; form(x, Q(far ? [[-4, 8], [2, 14, 10, 16], [13, 27], [18, 18], [24, 27], [27, 18], [34, 23], [30, 9, 18, 5], [6, 4, -2, 3]] : [[0, 6], [-6, 13, -16, 14], [-19, 26], [-24, 17], [-30, 27], [-34, 17], [-41, 23], [-38, 8, -25, 3], [-10, 0, -2, 1]]), c, e); if (!far) pen(x, Q([[-3, 4], [-14, 9, -28, 11]]), ANTD, e * 0.9); }
  /* its head, turned to the left. (0, 0): where the neck joins. smug: eyes half shut */
  function mooseHead(x, Q, e, smug) {
    antlers(x, p => Q(p.map(z => z.map((v, i) => v + (i % 2 ? 19 : 0)))), e, true);
    if (!smug) form(x, Q([[-4, -10], [2, -16, 4, -26], [8, -26, 10, -12]]), FURD, e * 0.8); /* the bell under its chin */
    form(x, Q([[8, -4], [12, 14, 4, 20], [-8, 25, -16, 15], [-26, 12, -36, 10], [-47, 8, -47, -1], [-46, -10, -39, -10], [-34, -10, -33, -7], [-22, -8, -14, -8], [-2, -12, 8, -4]]), FUR, e);
    form(x, Q([[-32, 9.4], [-46, 8, -46, -1], [-45, -9, -39, -9], [-35, -9, -34, -6], [-29, -3, -32, 9.4]]), FURL, 0); form(x, Q([[-43, 3], [-41, 5.5, -39.500, 3], [-41, 1, -43, 3]]), FURD, 0); pen(x, Q([[-41, -5], [-33, -6, -26, -3]]), FURD, e);
    const [ex, ey] = Q([[-13, 9]])[0], z = Math.abs(Q([[1, 0]])[0][0] - Q([[0, 0]])[0][0]); disc(x, ex, ey, 3.4 * z, '#fff', INK, e * 0.8); disc(x, ex - 0.9 * z * Math.sign(Q([[1, 0]])[0][0] - Q([[0, 0]])[0][0]), ey, 1.7 * z, INK); if (smug) form(x, Q([[-17, 9.5], [-17, 14, -13, 13.5], [-9, 13.5, -9, 9.5]]), FUR, e * 0.8); pen(x, Q([[-18, 15], [-13, 17, -8, 15]]), FURD, e * 1.1);
    form(x, Q([[3, 15], [8, 24, 15, 24], [15, 15, 7, 11]]), FUR, e); form(x, Q([[6, 15.5], [9, 21, 13, 21.5], [12.500, 16, 8, 13.500]]), '#d3a58c', 0);
    antlers(x, p => Q(p.map(z => z.map((v, i) => v + (i % 2 ? 19 : 0)))), e);
  }
  /* standing on the road. walk: how far it has gone, in its own units, turn: 1 faces left */
  function moose(x, a, gy, s, walk, t) {
    const e = clamp(s * 2.4, 1.2, 2.6), Q = q => q.map(p => p.map((v, i) => i % 2 ? gy - v * s : a + v * s)), leg = (u, ph, c) => { const w = walk ? Math.sin(walk / 9 + ph) * 7 : 0, up = walk ? Math.max(0, Math.cos(walk / 9 + ph)) * 4 : 0; const k = [u + w * 0.4 + 1.5, 30 + up]; form(x, Q([[u - 6, 58], [k[0] - 4.5, k[1]], [u + w - 3, 6 + up], [u + w + 3.500, 6 + up], [k[0] + 4, k[1]], [u + 7, 58]]), c, e); form(x, Q([[u + w - 5.500, up], [u + w - 3.600, 7 + up], [u + w + 4, 7 + up], [u + w + 4.500, up]]), '#2f2620', e * 0.8); };
    x.fillStyle = 'rgba(16,28,46,.3)'; x.beginPath(); x.ellipse(...Q([[10, 0]])[0], 48 * s, 4 * s, 0, 0, TAU); x.fill();
    leg(-14, 2.2, FURD); leg(44, 0.6, FURD); form(x, Q([[56, 80], [62, 78, 61, 66], [55, 66, 54, 72]]), FURD, e); 
    form(x, Q([[-26, 72], [-30, 92, -14, 102], [0, 108, 14, 99], [34, 96, 50, 90], [60, 84, 58, 66], [54, 50, 36, 50], [10, 44, -12, 50], [-24, 56, -26, 72]]), FUR, e); leg(-20, 5.3, FUR); leg(38, 3.7, FUR);
    pen(x, Q([[-13, 96], [-3, 88, -2, 74]]), FURD, e); form(x, Q([[-10, 98], [-22, 110, -32, 104], [-36, 92, -26, 74], [-14, 76, -8, 86]]), FUR, 0); pen(x, Q([[-10, 100], [-18, 108, -26, 107]]), INK, e); pen(x, Q([[-26, 72], [-34, 82, -32, 92]]), INK, e);
    const n = Math.sin((t || 0) * 1.6) * 1.4; mooseHead(x, q => Q(q.map(p => p.map((v, i) => i % 2 ? v + 98 + n : v - 27))), e);
  }
  /* the moose in the passenger seat, on our side of him. It is too tall for the car, so its neck and its head stand out of the sunroof. g: 0 to 1, it drops in from above. Its body is drawn twice: in the window (mooseIn) and above the roof (mooseTop) */
  const SEAT = (X, Y, g) => q => q.map(p => p.map((v, i) => i % 2 ? Y(v + (1 - g) * 0.9) : X(v)));
  const BODY = [[1.34, 0.6], [1.36, 1.05, 1.47, 1.3], [1.51, 1.6, 1.52, 2.0], [1.83, 2.0], [1.83, 1.6, 1.85, 1.36], [1.89, 1.1, 1.88, 0.6]];
  function mooseIn(x, X, Y, k, e, g) { const Q = SEAT(X, Y, g); form(x, Q(BODY), FUR, e); /* its seat belt, as it should be */ const b = Q([[1.44, 1.24], [1.66, 1.12, 1.9, 0.84]]); pen(x, b, INK, 0.06 * k + 1.6 * e); pen(x, b, '#c9d2de', 0.06 * k); }
  function mooseTop(x, X, Y, k, e, g) {
    const Q = SEAT(X, Y, g), H = q => Q(q.map(p => p.map((v, i) => i % 2 ? 1.99 + v * 0.0124 : 1.68 - v * 0.0124)));
    form(x, [[1.36, 1.64], [1.12, 1.75], [1.13, 1.785], [1.38, 1.675]].map(([a, b]) => [X(a), Y(b)]), '#9cc4d8', e); /* the glass of the sunroof, tilted open behind it */
    x.save(); x.beginPath(); x.rect(X(-2), Y(5), 9 * k, Y(1.648) - Y(5)); x.clip(); form(x, Q(BODY), FUR, e); mooseHead(x, H, e, true); if (g > 0.6) { const [a, b] = H([[-25, 38]])[0]; Street.cup(x, a, b, k * CUP / 100 * 0.85, 0.1); } x.restore();
    pen(x, [[X(1.4), Y(1.648)], [X(1.95), Y(1.65)]], INK, e * 1.6);
  }

  /* a traffic light on a pole. on: 'r', 'y' or 'g'. (a, b): the foot of its pole; the lights face us, so that everyone can see them. secs: what the countdown under it says */
  function light(x, a, b, k, on, secs, hot = 0) {
    const e = clamp(0.02 * k, 1.2, 2.2), h = 3.15 * k, w = 0.46 * k, H = 1.2 * k, l = a - w / 2, t = b - h - H * 0.35; box(x, a - 0.05 * k, b - h, 0.1 * k, h, '#5f6d80', e * 0.8, INK); box(x, a - 0.13 * k, b - 0.12 * k, 0.26 * k, 0.12 * k, '#4a5768', e * 0.8, INK);
    rr(x, l, t, w, H, 0.09 * k); x.fillStyle = '#f0b429'; x.fill(); x.strokeStyle = INK; x.lineWidth = e; x.stroke();
    ['r', 'y', 'g'].forEach((q, i) => { const c = [['#ff4538', '#5b2320'], ['#ffd23a', '#5e4c14'], ['#3ddc84', '#1b4a30']][i], y = t + H * (0.19 + 0.31 * i), lit = on === q; if (lit) { x.fillStyle = c[0] + '55'; x.beginPath(); x.arc(a, y, 0.27 * k, 0, TAU); x.fill(); } disc(x, a, y, 0.145 * k, lit ? c[0] : c[1], INK, e * 0.8); });
    if (secs !== undefined) { const s = Math.max(12, 0.36 * k), z = 0.62 * k; rr(x, a - z / 2 - 2, t + H + 0.08 * k, z + 4, s * 1.25, 3); x.fillStyle = '#10151f'; x.fill(); x.strokeStyle = INK; x.lineWidth = e; x.stroke(); txt(x, secs, a, t + H + 0.08 * k + s * 0.65, { a: 'center', s, w: 800, c: secs === 'GO' ? '#3ddc84' : '#ffb347' }); }
  }
  const post = (x, a, b, h, k, e) => box(x, a - 0.035 * k, b - h, 0.07 * k, h, '#8b98a9', e * 0.8, INK);
  /* the radar sign that shows how fast he is */
  function radar(x, a, b, k, v, good) { const e = clamp(0.02 * k, 1.2, 2), w = 1.15 * k, h = 1.12 * k, l = a - w / 2, t = b - 2.75 * k; post(x, a, b, 1.8 * k, k, e); rr(x, l, t, w, h, 0.07 * k); x.fillStyle = '#f7fafc'; x.fill(); x.strokeStyle = INK; x.lineWidth = e; x.stroke(); txt(x, 'YOUR SPEED', a, t + 0.17 * k, { a: 'center', s: 0.165 * k, w: 800, c: INK }); rr(x, l + 0.09 * k, t + 0.31 * k, w - 0.18 * k, h - 0.4 * k, 0.05 * k); x.fillStyle = '#10151f'; x.fill(); txt(x, v, a, t + 0.63 * k, { a: 'center', s: 0.48 * k, w: 800, c: good === null ? '#ffb347' : good ? '#3ddc84' : '#ff6a5e' }); txt(x, 'm/s', a, t + 0.93 * k, { a: 'center', s: 0.17 * k, w: 700, c: '#cbd5e3' }); }
  /* a school zone sign: 30 or 40 when flashing */
  function zone(x, a, b, k, kmh, on) { const e = clamp(0.02 * k, 1.2, 2), w = 0.98 * k, l = a - w / 2, t = b - 3.1 * k; post(x, a, b, 2 * k, k, e); disc(x, a - 0.27 * k, t - 0.14 * k, 0.12 * k, on ? '#ffd23a' : '#6b5a1c', INK, e * 0.8); disc(x, a + 0.27 * k, t - 0.14 * k, 0.12 * k, on ? '#6b5a1c' : '#ffd23a', INK, e * 0.8); box(x, l, t, w, 0.42 * k, '#ffd23a', e, INK); txt(x, 'SCHOOL', a, t + 0.215 * k, { a: 'center', s: 0.21 * k, w: 800, c: INK }); box(x, l, t + 0.42 * k, w, 1.05 * k, '#fff', e, INK); txt(x, 'MAXIMUM', a, t + 0.58 * k, { a: 'center', s: 0.15 * k, w: 800, c: INK }); txt(x, kmh, a, t + 0.95 * k, { a: 'center', s: 0.56 * k, w: 800, c: INK }); txt(x, 'km/h', a, t + 1.31 * k, { a: 'center', s: 0.18 * k, w: 700, c: INK }); }
  /* where he starts to brake: an orange cone */
  function cone(x, a, b, k) { const e = clamp(0.018 * k, 1.1, 2), Q = q => q.map(([u, v]) => [a + u * k, b - v * k]); form(x, Q([[-0.24, 0], [-0.24, 0.07], [0.24, 0.07], [0.24, 0]]), '#d9601f', e); form(x, Q([[-0.17, 0.07], [-0.045, 0.66], [0.045, 0.66], [0.17, 0.07]]), '#ff7f35', e); form(x, Q([[-0.13, 0.26], [-0.092, 0.44], [0.092, 0.44], [0.13, 0.26]]), '#fff', e * 0.6); }
  /* a length along the road, on the road: from a to b, with its words in the middle, or beside it where it is short */
  function span(x, a, b, y, s, words, c, W) {
    const w = eqn(x, words, 0, 0, s, c, false) + 14, mid = b - a > w + 24, m = mid ? (a + b) / 2 : a - w - 8 > 4 ? a - w / 2 - 6 : Math.min(b + w / 2 + 6, W - w / 2 - 4), L = [];
    if (b - a > 4) { if (mid) L.push([[a, y], [m - w / 2, y]], [[m + w / 2, y], [b, y]]); else L.push([[a, y], [b, y]]); for (const p of [a, b]) L.push([[p, y - 6], [p, y + 6]]); for (const q of L) line(x, q, INK, 5); for (const q of L) line(x, q, c, 2.4); }
    lined(x, words, m - w / 2 + 7, y + 1, s, c);
  }

  /* ---------- the scene */
  const STREET = [[2, 0], [0, 0], [3, 0], [0, 0.5], [3, 0.42], [2, 0.3], [1, 0]];
  function view(W, top, h, nar) { const r = G.r, road = Math.round(h * (nar ? 0.2 : 0.19)), gy = top + h - Math.round(road * 0.62), k = Math.min(W * (nar ? 0.265 : 0.23) / 4.2, h * 0.4 / 1.9), c = LEN * k, x0 = c + (nar ? 5 : 12), right = nar ? [0, 40, 40, 40, 40, 40, 86][G.n] : [0, 90, 84, 84, 84, 84, 180][G.n], m = (W - x0 - right) / r.L; return { road, gy, k, m, px: q => x0 + q * m }; }
  const streetOf = (W, h) => { const [n, sh] = STREET[G.n], ks = h / 128; return { ks, n, move: sh * W / ks / 0.55 }; };
  function backdrop(x, W, top, h, V, J) { const { ks, n, move } = streetOf(W, h); Street.street(x, W, top, V.gy - V.road * 0.42, top + h, ks, n, move, false, J ? J.street : undefined); }
  function scene(x, W, top, h, nar, now) {
    const r = G.r, V = view(W, top, h, nar), { gy, k, px } = V, live = G.st === 'drive' || G.st === 'over', over = G.st === 'over', v = live ? G.val : val(), p = r.n ? G.film && live ? G.film : plan(r, Math.max(v, 0.01)) : null, s = nar ? 13 : 16;
    G.room = (W - 10 - px(r.L)) / V.m; /* the road left past the line, in metres */
    x.save(); x.beginPath(); x.rect(0, top, W, h); x.clip();
    /* after a miss the picture moves in on his windshield, or on the seat beside him; in level 1 on him and his cup */
    const lost = over && !G.won && r.n > 0 && !G.gag, found = over && G.won && r.n === 0, Z = lost ? soft(at(G.end, 0.7, 1.5)) : found ? soft(at(G.end, 0.6, 1.4)) : 0; if (Z) { const cx = found ? road1(W, k, nar)(r.c) - 0.3 * k : px(where(p, G.film.T).x) - 1.75 * k, cy = gy - 1.12 * k, z = mix(1, r.n === 6 ? 1.7 : 1.95, Z), tx = clamp(mix(cx, W * 0.5, Z), W - z * (W - cx), z * cx), ty = clamp(mix(cy, top + h * (r.n === 6 ? 0.74 : found ? 0.5 : 0.6), Z), top + h - z * (top + h - cy), top + z * (cy - top)); x.translate(tx, ty); x.scale(z, z); x.translate(-cx, -cy); }
    const foot = gy - V.road * 0.42 - 3, /* where signs and poles stand: on the curb */ J = follow(W, V, foot, top, h, streetOf(W, h)); if (J) Detour.lens(x, J, W, top, h); backdrop(x, W, top, h, V, J); if (J) x.translate(-J.now, 0);
    if (r.n === 0) { coffee(x, W, top, h, nar, V, now); x.restore(); return; }
    const t = live ? over ? G.film.T : G.t : 0, w = where(p, t), dist = w.x - p.x0, eT = r.n === 1 || r.n === 3 || r.n === 5 ? 0 : 1, stopped = over && eT, Lx = px(r.L);
    /* the line he should be on */
    const wide = Math.max(5, 0.6 * V.m); if (r.n === 2 || r.n === 3 || r.n === 4) { x.fillStyle = '#f7fafc'; x.fillRect(Lx - wide / 2, gy - V.road * 0.34, wide, top + h - gy + V.road * 0.34); }
    if (r.n === 6) { x.save(); x.setLineDash([7, 5]); x.strokeStyle = '#ffe04a'; x.lineWidth = 3; x.beginPath(); x.moveTo(Lx, gy - V.road * 0.34); x.lineTo(Lx, top + h); x.stroke(); x.restore(); }
    if (r.n === 1) { light(x, px(0.6 * r.vi) - 0.1 * k, foot, k * 0.92, 'g'); radar(x, px(0.6 * r.vi + (r.vi + r.vf) / 2 * r.T) - 0.2 * k, foot, k * 0.95, live ? f(over ? r.vi + v * r.T : w.v) : '--', over ? G.won : null); }
    if (r.n === 2) { const b = p.S[0][0], q = !live ? 'g' : t < b + r.T * 0.55 ? 'y' : 'r'; light(x, Lx + 0.36 * k, foot, k * 0.95, live ? q : 'y'); }
    if (r.n === 3) { const left = live ? Math.max(0, r.T - t) : r.T, gr = live && r.T - t < 0.02; light(x, Lx + 0.4 * k, foot, k * 0.92, gr ? 'g' : 'r', gr ? 'GO' : f(left)); }
    if (r.n === 4) light(x, Lx + 0.36 * k, foot, k * 0.95, over && G.won && G.end > 0.9 ? 'g' : 'r');
    if (r.n === 5) zone(x, Lx, foot, k * 0.9, r.zone, reduce || now % 1 < 0.5);
    /* the moose. It walks on across once he has stopped well, and gets in with him if he hasn't */
    const inn = lost && r.n === 6 ? soft(at(G.end, 0.9, 1.25)) : 0; if (r.n === 6 && !(lost && G.end > 0.9)) { const sM = k * 0.0205, on = G.won && over ? Math.max(0, G.end - 1) * 30 : 0; moose(x, Lx + (nar ? 48 : 62) * sM + 0.55 * k + on * sM * 0, gy - V.road * 0.02, sM, 0, reduce ? 0 : now); }
    /* where he starts to brake, and the lengths he knows */
    const asks = r.ask === 'd', num = asks ? f(v, v % 1 && Math.abs(v * 10 % 1) > 1e-6 ? 2 : 1) + ' m' : ''; if (r.n === 2 || r.n === 5) cone(x, px(r.L - v), foot, k * 0.8);
    const yd = top + h - (nar ? 11 : 15); if (!Z) { if (asks) span(x, r.n === 3 ? px(r.L - v) : px(r.L - v), Lx, yd, s, [['Δd', '', 1], ' = ' + num], '#ffd60a', W); else if (r.d) span(x, px(r.L - r.d), Lx, yd, s, [['Δd', '', 1], ' = ' + f(r.d) + ' m'], '#fff', W); }
    /* the car. Its wheels roll as far as it goes */
    if (J) { Detour.back(x, J, now); const o = Detour.car(J, now); car(x, J.nose, gy, k, { ...o, turn: o.turn === undefined ? dist * V.m / k : (J.nose - px(w.x) + dist * V.m) / k, cup: (...q) => cupOn(...q) }); Detour.front(x, J, now); x.restore(); Detour.gap(x, gapWords(miss(r, v)), nar, top); return; }
    const hard = lost ? clamp(1 - G.end * 2, 0, 1) : 0, braking = (w.a < 0 && G.st === 'drive') || stopped || lost, bob = G.st === 'drive' && !reduce ? 0.006 * Math.sin(now * 26) : 0, cup = q => lost && r.n !== 6 ? spill(...q, G.end) : lost && inn ? 0 : cupOn(...q);
    car(x, px(w.x), gy, k, { turn: dist * V.m / k, brake: braking, bob, moose: inn, mood: lost ? r.n === 6 ? 'hush' : G.end < 1.3 ? 'wow' : 'ouch' : over ? 'glee' : G.st === 'drive' && r.n === 6 ? 'wow' : '', cup: (...q) => { cup(q); if (inn) mooseTop(q[0], q[1], q[2], q[3], q[4], inn); } });
    /* his velocity and acceleration, as arrows over the car */
    if (!over) { const cx = px(w.x) - 2.1 * k, y = gy - 2.42 * k, len = u => clamp(u * (nar ? 4 : 6.4), 0, W); const V0 = r.n === 5 ? 0 : w.v; if (V0 > 0.05) arrow(x, cx - len(V0) / 2, y, cx + len(V0) / 2, y, '#22b8f0', ['v', '', 1], s, W); if (r.ask === 'a' && (G.st !== 'drive' || w.a)) { const z = clamp(v * (nar ? 11 : 18), 8, W), q = r.n === 1 ? 1 : -1, y2 = y - (nar ? 17 : 23); arrow(x, cx - q * z / 2, y2, cx + q * z / 2, y2, '#ff9f43', ['a', '', 1], s, W); } }
    x.restore();
    if (lost && r.n !== 6 && r.n !== 3) Detour.gap(x, gapWords(miss(r, v)), nar, top); else if (live && Z < 0.2) { const q = [`t = ${f(Math.max(0, r.n === 1 ? Math.max(0, t - 0.6) : r.n === 2 || r.n === 5 ? Math.max(0, t - p.S[0][0]) : t), 2)} s`, r.n === 5 && !G.won ? 'v = ?' : `v = ${f(over && eT ? 0 : w.v)} m/s`], y = top + (nar ? 14 : 19); q.forEach((z, i) => say(x, z, nar ? 8 : 14, y + i * (nar ? 17 : 22), nar ? 13 : 16.5, '#fff', 'left')); }
  }
  function arrow(x, a0, y, a1, y1, c, lab, s, W) { const q = Math.sign(a1 - a0), L = Math.abs(a1 - a0), h = Math.min(13, L * 0.55), P = z => { x.beginPath(); x.moveTo(a0, y - 2.6 - z); x.lineTo(a1 - q * h, y - 2.6 - z); x.lineTo(a1 - q * h, y - 7 - z); x.lineTo(a1 + q * z * 1.6, y); x.lineTo(a1 - q * h, y + 7 + z); x.lineTo(a1 - q * h, y + 2.6 + z); x.lineTo(a0, y + 2.6 + z); x.closePath(); }; x.lineJoin = 'round'; P(0); x.strokeStyle = INK; x.lineWidth = 3.4; x.stroke(); x.fillStyle = c; x.fill(); const w = sym(x, lab, 0, 0, s, c, false), l = q > 0 ? a1 + 9 : a1 - 9 - w; if (l > 2 && l + w < W - 2) lined(x, [lab], l, y + 1, s, c); }

  /* the coffee's way down: along the roof, over the edge, down the windshield and onto the hood */
  const PATH = [[1.86, 1.645], [2.3, 1.615], [2.5, 1.55], [2.78, 1.27], [3.04, 0.99], [3.2, 0.955]];
  function spill(x, X, Y, k, e, t) {
    const go = at(t, 0.55, 1.5), seg = go * (PATH.length - 1), i = Math.min(PATH.length - 2, Math.floor(seg)), z = seg - i, u = mix(PATH[i][0], PATH[i + 1][0], z), v = mix(PATH[i][1], PATH[i + 1][1], z), tilt = go < 0.12 ? go * 2 : mix(0.24, 1.9, soft(at(go, 0.12, 0.62))), wet = soft(at(t, 0.95, 2.5)), Q = q => q.map(p => p.map((w, j) => j % 2 ? Y(w) : X(w))), BR = '#8a5630';
    if (wet > 0) { /* coffee runs down the glass and over the hood, and drips from both. drips: [place along it, width, length, when] */
      const run = (A, E, th, D, n) => { const L = q => [mix(A[0], E[0], q), mix(A[1], E[1], q)], P = [L(0)], [mx, my] = L(n * 0.5), [ex, ey] = L(n); P.push([mx + th * 0.8, my + th, ex + th * 0.4, ey + th * 0.9], [ex + th, ey + th * 0.2, ex + 0.01, ey - 0.02]); for (const [q, w, l, s] of D) { const g = soft(at(t, s, s + 1.3)) * l; if (q + 0.03 > n || g < 0.02) continue; const [a, b] = L(q); P.push([a + w * 0.9, b - 0.03], [a + w * 0.5, b - 0.05, a + w * 0.5, b - g], [a + w * 0.5, b - g - w * 0.7, a, b - g - w * 0.7], [a - w * 0.5, b - g - w * 0.7, a - w * 0.5, b - g], [a - w * 0.5, b - 0.05, a - w * 0.9, b - 0.03]); } P.push(L(0)); form(x, Q(P), BR, e * 0.8); };
      const h = soft(at(t, 1.7, 2.9)); if (h > 0.05) run([3.02, 0.985], [3.72, 0.89], 0.045, [[0.62, 0.06, 0.1, 2.5], [0.3, 0.07, 0.17, 2.2]], h);
      run([2.47, 1.575], [3.09, 0.965], 0.06, [[0.8, 0.06, 0.09, 2], [0.5, 0.075, 0.2, 1.8], [0.22, 0.06, 0.12, 1.6]], mix(0.05, 1, wet)); }
    Street.cup(x, X(u) - Math.sin(tilt) * 0.0, Y(v + (tilt > 1 ? 0.06 : 0)), k * CUP / 100, tilt, go < 0.3 ? 1 : 0);
    if (go >= 0.3) { /* the lid flies off */ const q = t - 0.84, a = 2.3 + 1.5 * q, b = 1.95 + 2.2 * q - 3.6 * q * q; if (b > 0.05) { x.save(); x.translate(X(a), Y(b)); x.rotate(q * 7); rr(x, -0.13 * k, -0.035 * k, 0.26 * k, 0.07 * k, 0.02 * k); x.fillStyle = '#7b4a28'; x.fill(); x.strokeStyle = INK; x.lineWidth = e * 0.8; x.stroke(); x.restore(); } }
  }

  /* level 1: along the street, into the parking lot, and back. m: metres from home. The drive is shown much faster than it is */
  const road1 = (W, k, nar) => { const kc = k * (nar ? 0.8 : 0.78), m0 = 2.1 * kc + (nar ? 5 : 12); return q => m0 + q * (W - m0 - (nar ? 14 : 30)) / 500; };
  const TRIP = { far: 1.7, lot: 2.95, back: 4.1 };
  /* when the cup lands: he is 30 m past the spot by then. It leaves the roof FALL seconds before */
  const FALL = 0.42, lands = r => { const q = (r.c + 30) / r.far; let a = 0, b = 1; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (soft(m) < q) a = m; else b = m; } return a * TRIP.far; };
  function coffee(x, W, top, h, nar, V, now) {
    const r = G.r, live = G.st !== 'set', over = G.st === 'over', t = over ? 9 : live ? G.t : 0, v = live ? G.val : val(), { gy, k } = V, kc = k * (nar ? 0.8 : 0.78), mx = road1(W, k, nar), foot = gy - V.road * 0.42 - 3, yb = gy - V.road * 0.2, yf = gy + V.road * 0.12, s = nar ? 12.5 : 15.5;
    /* the parking lot, a patch of pavement behind the road, with its sign */
    const lot = mx(r.far), e = clamp(0.02 * k, 1.2, 2); form(x, [[lot - 1.9 * kc, foot + 3], [lot - 1.4 * kc, foot - 0.62 * kc], [lot + 1.6 * kc, foot - 0.62 * kc], [lot + 2.1 * kc, foot + 3]], '#7b828d', e, '#5b626d'); for (const q of [-0.7, 0.2, 1.1]) line(x, [[lot + q * kc, foot - 0.56 * kc], [lot + q * 1.12 * kc, foot - 0.12 * kc]], '#e9edf2', 1.6);
    /* before the try, the displacement he sets stands on a flag at the far curb, behind the sign and the car */
    if (!live && v > 0) { const p = [dd, ` = ${typed(v)} m`], a = mx(v), z = nar ? 13 : 15.5, w = eqn(x, p, 0, 0, z, INK, false) + (nar ? 11 : 15), q = z * 1.62, b = foot - 2.3 * kc - q, l = clamp(a - 2, 4, W - w - 4); line(x, [[a, b + 2], [a, foot + 3]], INK, nar ? 4.6 : 5.4); line(x, [[a, b + 2], [a, foot + 2]], '#ffd60a', nar ? 2 : 2.6); rr(x, l, b, w, q, 3); x.fillStyle = '#ffd60a'; x.fill(); x.strokeStyle = INK; x.lineWidth = nar ? 1.4 : 1.8; x.stroke(); eqn(x, p, l + (nar ? 6 : 8), b + q * 0.57, z, INK); }
    const px0 = lot + (lot + 2.7 * kc < W ? 2.3 : -2.2) * kc; post(x, px0, foot, 1.5 * kc, kc, e); rr(x, px0 - 0.34 * kc, foot - 2.15 * kc, 0.68 * kc, 0.72 * kc, 3); x.fillStyle = '#2f6fc0'; x.fill(); x.strokeStyle = INK; x.lineWidth = e; x.stroke(); txt(x, 'P', px0, foot - 1.78 * kc, { a: 'center', s: 0.56 * kc, w: 800, c: '#fff' });
    /* the pin the student moves, then the car */
    const NAMES = [[0, 'home, 0 m'], [r.far, `parking lot, ${r.far} m`]], got = over && G.won, stop = Math.min(v, r.far); let c, left = 0, y = yf, th = 0, d = 0;
    if (!live) c = mx(0); else if (t < TRIP.far) { const u = soft(t / TRIP.far); c = mix(mx(0), lot, u); d = u * r.far; } else if (t < TRIP.lot) { /* round in a circle into the lot and out again, always the way its nose points */ const q = at(t, TRIP.far, TRIP.lot), u = mix(q, soft(q), 0.6); th = u * Math.PI; c = lot + Math.min(0.42 * kc, W - 3 - lot - 2.15 * kc) * Math.sin(th); /* never past the edge of the picture */ y = mix(yf, yb, (1 - Math.cos(th)) / 2) - 0.2 * kc * Math.sin(th); left = u > 0.5; d = r.far; } else { const u = soft(at(t, TRIP.lot, TRIP.back)); c = mix(lot, mx(stop), u); left = 1; th = Math.PI; y = yb; d = r.far + (r.far - stop) * u; }
    const pin = mx(v), P = () => { const low = yf + 0.13 * kc - 11 * kc * CUP / 100; /* it stops above the cup that lies there */ line(x, [[pin, foot + 2], [pin, low]], INK, 5); line(x, [[pin, foot + 2], [pin, low]], '#ffd60a', 2.4); };
    if (live && !got) P();
    /* before the try: the trip as an arrow out (1) and a dashed arrow back (2) that ends in a question mark, not at the coffee. And a flag on the pin with the displacement he sets */
    if (!live) { const y1 = nar ? top + h - 19.5 : yf + 0.02 * kc + 2, y2 = Math.min(foot + (nar ? 7 : 10), y1 - 9), g = (y1 - y2) / 2, X0 = mx(0) + 2.45 * kc, X1 = lot - 0.2 * kc, X2 = mix(X0, X1, 0.62), z = nar ? 7.5 : 10, w = nar ? 2.6 : 3.4, YL = '#ffd60a', way = (c, lw) => { x.strokeStyle = c; x.lineWidth = lw; x.lineCap = 'butt'; x.setLineDash([]); x.beginPath(); x.moveTo(X0, y1); x.lineTo(X1, y1); x.arc(X1, (y1 + y2) / 2, g, Math.PI / 2, -Math.PI / 2, true); x.stroke(); x.setLineDash(nar ? [6, 4] : [9, 6]); x.beginPath(); x.moveTo(X1, y2); x.lineTo(X2 + z, y2); x.stroke(); }; x.save(); way(INK, w + 2.6); way(YL, w); x.restore(); form(x, [[X2, y2], [X2 + z * 1.5, y2 - z * 0.62], [X2 + z * 1.5, y2 + z * 0.62]], YL, 1.3); say(x, '?', X2 - z * 1.1, y2, nar ? 15 : 20, YL);
      for (const [q, a, b] of [['1', mix(X0, X1, nar ? 0.16 : 0.2), y1], ['2', mix(X2, X1, 0.62), y2]]) { disc(x, a, b, z, YL, INK, 1.4); txt(x, q, a, b + 0.5, { a: 'center', s: z * 1.5, w: 800, c: INK }); } }
    const tl = lands(r), tr = tl - FALL, slip = soft(at(t, tr - 0.35, tr)); const draw = () => { carTurn(x, c, y, kc, live && t >= TRIP.lot ? Math.PI : th, { turn: d * 0.05 + th * 0.4, mood: over ? G.won ? 'glee' : 'hush' : live ? 'ouch' : '', brake: over || (live && t > TRIP.back - 0.3), empty: got && G.end > 0.15, cup: !live ? (...q) => cupOn(...q) : t < tr ? (...q) => cupOn(...q, ROOF[0] - 0.75 * slip, ROOF[1] - 0.06 * slip, -0.45 * slip) : null }); };
    /* the cup is always one thing in one place: on the roof, in the air, lying on the road where it fell, or in his hand. The road there is nearer to us than the lane he comes back in */
    const cu = kc * CUP / 100, SX = mx(r.c), SY = yf + 0.13 * kc, LAY = SX - 0.84 * kc < 4 ? -1 : 1, LIE = 1.5 * LAY /* its lid points away from him */, down = [SX - LAY * 6.5 * cu, SY - 4.9 * cu], cupAt = (a, b, tilt) => Street.cup(x, a, b, cu, tilt), shade = q => { x.fillStyle = `rgba(16,28,46,${0.3 * q})`; x.beginPath(); x.ellipse(SX, SY + 0.4 * cu, 8 * cu, 1.7 * cu, 0, 0, TAU); x.fill(); };
    const cup = () => { if (!live || t < tr || got && G.end > 0.15) return; const q = at(t, tr, tl), n = t - tl; shade(q * q); if (q < 1) { const c0 = mix(mx(0), lot, soft(tr / TRIP.far)) + (ROOF[0] - 0.75 - MID) * kc, y0 = yf - (ROOF[1] - 0.06) * kc; cupAt(mix(c0, down[0], q), mix(y0, down[1], q * q), mix(-0.45, LIE - TAU, q)); } else cupAt(down[0], down[1] - (n < 0.22 ? 0.13 * kc * Math.sin(Math.PI * n / 0.22) : 0), LIE); };
    /* he steps out of the car, bends down and reaches for it (REACH). His fingers close round it where it lies (SHUT), and only then does it leave the road (LIFT to HELD), fixed to his hand, with its lid turning up as he stands. Everything here is in his own metres: x ahead of his feet, y up */
    const him = () => {
      if (!got || G.end <= 0.15) return; const E = G.end, REACH = 0.98, SHUT = 1.1, LIFT = 1.13, HELD = 1.8, z = kc * 1.12, dir = LAY, up = soft(at(E, LIFT, HELD)), go = soft(at(E, 0.15, 0.55)), b = soft(at(E, 0.45, REACH)) * (1 - soft(at(E, LIFT, HELD - 0.08))), fx = SX - dir * 0.47 * z, fy = SY - 1, c1 = cu / z, near = 1 - go, back = 0.4 * near, away = 0.12 * near;
      const dip = 0.44 * b, lean = 52 * b, body = (d, l) => [Math.sin(l * Math.PI / 180) * 0.47, 0.907 - d + Math.cos(l * Math.PI / 180) * 0.47], sh = body(dip, lean), low = body(0.44, 52), top1 = body(0, 0), rel = (p, s) => [p[0] - s[0], p[1] - s[1]], blend = (p, q, u) => [mix(p[0], q[0], u) + sh[0], mix(p[1], q[1], u) + sh[1]];
      /* the middle of the cup, 5.3 of its units above its base, and the wrist, which keeps its place on it: over it on the road, behind it once it stands up */
      const LIES = [0.47 - 1.2 * c1, (fy - down[1]) / z + 5.3 * c1 * Math.cos(LIE)], UP = [0.41, 1.38 + 5.3 * c1], tau = Math.abs(LIE) * (1 - up), hold = u => { const p = up ? blend(rel(LIES, low), rel(UP, top1), up) : LIES; return [p[0] - Math.cos(u) * 0.14 - Math.sin(u) * 0.03, p[1] + Math.sin(u) * 0.14 - Math.cos(u) * 0.03, ...p]; };
      const H = hold(tau), has = E >= REACH, r0 = soft(at(E, 0.45, REACH)), hand = has ? H : blend([0.03, -0.5], rel(H, low), r0), mug = x => Street.cup(x, 0, 5.3 * cu, cu, 0); shade(1 - at(up, 0, 0.35));
      x.save(); x.translate(fx - dir * back * z, 0); x.scale(dir, 1); const y = fy - away * z; x.save(); x.globalAlpha = soft(at(E, 0.15, 0.35)); x.fillStyle = 'rgba(16,28,46,.3)'; x.beginPath(); x.ellipse(0, fy + 1 - away * z, 0.3 * z, 0.045 * z, 0, 0, TAU); x.fill(); x.restore();
      if (!has) cupAt(dir * (down[0] - fx) + back * z, down[1], Math.abs(LIE));
      x.globalAlpha = soft(at(E, 0.15, 0.35)); const s = at(E, 0.15, 0.55), feet = [[-0.09 + back, -away, 0], [mix(-0.31, 0.09, go), 0.07 * Math.sin(Math.PI * s), 0.3 * Math.sin(Math.PI * s) * (1 - 2 * s)]];
      Walker.man(x, 0, y, z, { walk: null, feet, hand: hand.slice(0, 2), open: true, far: [mix(0.02, 0.3, b), mix(0.86, 0.5, b)], dip, lean, nod: 0.25 * b, mood: E > HELD - 0.35 ? 'glee' : '', grip: has ? { at: H.slice(2), turn: tau - Math.PI / 2, side: 1, kind: 'cup', w: 8.6 * cu, close: soft(at(E, REACH, SHUT)), draw: mug } : null }); x.restore(); };
    draw(); cup(); him(); if (over && !G.won) { const u = soft(at(G.end, 0.2, 0.5)), b = [c - 0.2 * kc, y - 2.35 * kc]; x.save(); x.globalAlpha = u; say(x, '?', b[0], b[1], nar ? 26 : 36, '#ffd60a'); x.restore(); }
    /* the road in metres */
    const yr = top + h - (nar ? 9 : 12); if (!got || G.end < 0.6) for (const [q, w] of NAMES) { if (live || !q) line(x, [[mx(q), yr - (nar ? 15 : 19)], [mx(q), yr - (nar ? 9 : 11)]], '#fff', 2.4); const ww = width(x, w, s, 800) / 2 + 4; say(x, w, clamp(mx(q), ww, W - ww), yr, s); }
    if (live && !(got && G.end > 0.75)) { const o = `Odometer: ${f(Math.min(d, r.far + r.far - stop), 0)} m`; say(x, o, nar ? 8 : 14, top + (nar ? 14 : 19), nar ? 13 : 16.5, '#fff', 'left'); }
    if (live && !over && t > tl - 0.1 && t < Math.max(tl + 0.8, TRIP.far)) say(x, 'Oh no, my coffee!', clamp(c, nar ? 70 : 90, W - (nar ? 70 : 90)), y - 2.35 * kc, nar ? 14 : 17, '#ffe04a');
  }

  /* ---------- the end of the trip: he walks in as the bell is about to ring */
  function bell(x, W, top, h, nar, now) {
    /* the school of Find the Goose (goose.js), closer, in the morning light and without its snow */
    const t = G.end - 2.2, gy = top + h - (nar ? 16 : 24), u = h / (nar ? 6 : 5.95), e = clamp(0.02 * u, 1.2, 2.2), cx = W * (nar ? 0.62 : 0.6), ring = t > 2.5, ED = '#1a2942', WH = '#eef5fb', WE = '#8ba4c0', g0 = gy - 0.3 * u, Y = v => g0 - v * u; x.save(); x.beginPath(); x.rect(0, top, W, h); x.clip();
    ['#86c4e2', '#9bd0e8', '#b2dcee', '#c8e7f3', '#dcf0f7'].forEach((q, i) => { x.fillStyle = q; x.fillRect(0, top + h * i / 5, W, h / 5 + 1); }); Street.cloud(x, W * 0.17, top + h * 0.17, 0.8); Street.cloud(x, W * 0.93, top + h * 0.12, 0.6); x.fillStyle = '#a3c78f'; x.fillRect(0, gy - 0.5 * u, W, h);
    { const wl = cx - 4.3 * u, ww = 10.4 * u; for (const [a, z, c] of [[-0.7, 2.5, '#4f8a78'], [-1.6, 3.1, '#3f7566'], [-2.7, 2.6, '#4f8a78'], [-3.6, 3.2, '#3f7566'], [-4.7, 2.7, '#4f8a78'], [-5.6, 3, '#3f7566']]) for (const q of [wl + a * u, wl + ww - a * u]) Street.pine(x, q, gy - 0.42 * u, z * u, c);
      /* the walls, with their boards, the white edge of the roof, and two floors of windows */
      box(x, wl, Y(3.45), ww, 3.45 * u, '#56708f', e, ED); for (let i = 1; i < 13; i++) line(x, [[wl + 2, Y(3.45 * i / 13)], [wl + ww - 2, Y(3.45 * i / 13)]], '#4c6482', 1); box(x, wl - 0.12 * u, Y(3.62), ww + 0.24 * u, 0.2 * u, WH, e * 0.8, WE);
      for (let i = 0; i < 9; i++) for (const j of [0, 1]) { const a = wl + (0.28 + 1.14 * i) * u, w = 0.62 * u, b = Y(j ? 1.45 : 3.02), z = 0.92 * u, on = (i * 5 + j * 3) % 7 < 2; if (Math.abs(a + w / 2 - cx) < 1.95 * u) continue; box(x, a, b, w, z, on ? '#ffdf8a' : '#2f4768', e * 0.8, ED); for (const q of [[[a + w / 2, b], [a + w / 2, b + z]], [[a, b + z * 0.48], [a + w, b + z * 0.48]]]) line(x, q, on ? '#c99a45' : '#47618a', 1.4); line(x, [[a - 2, b + z + 1.5], [a + w + 2, b + z + 1.5]], WH, 3); } }
    /* the front hall: a gable with the clock, the sign, a white roof on two posts, and the glass doors */
    const q0 = 1.42 * u; form(x, [[cx - q0, Y(0)], [cx - q0, Y(4.02)], [cx, Y(4.92)], [cx + q0, Y(4.02)], [cx + q0, Y(0)]], '#6881a6', e, ED); form(x, [[cx - q0 - 0.12 * u, Y(3.88)], [cx, Y(4.86)], [cx + q0 + 0.12 * u, Y(3.88)], [cx + q0 + 0.12 * u, Y(4.08)], [cx, Y(5.08)], [cx - q0 - 0.12 * u, Y(4.08)]], WH, e * 0.8, WE);
    { const a = cx, b = Y(3.75), z = 0.44 * u, M = ring ? 40 : 39; disc(x, a, b, z, '#fff7dc', ED, e * 1.3); for (let i = 0; i < 12; i++) { const q = i * TAU / 12; line(x, [[a + z * 0.76 * Math.cos(q), b + z * 0.76 * Math.sin(q)], [a + z * 0.9 * Math.cos(q), b + z * 0.9 * Math.sin(q)]], ED, 1.4); } for (const [q, l, w] of [[(8 + M / 60) / 12, 0.48, 2.8], [M / 60, 0.74, 2]]) line(x, [[a, b], [a + z * l * Math.sin(q * TAU), b - z * l * Math.cos(q * TAU)]], ED, w); disc(x, a, b, 2.4, ED); }
    box(x, cx - 1.02 * u, Y(3.13), 2.04 * u, 0.5 * u, '#22304a', e * 0.8, ED); txt(x, 'SCHOOL', cx, Y(2.88), { a: 'center', s: 0.36 * u, w: 800, c: '#ffe39a' });
    for (const q of [-1, 0]) { box(x, cx + q * 0.72 * u, Y(2.16), 0.72 * u, 2.16 * u, '#ffdd8a', e, ED); box(x, cx + (q + 0.16) * 0.72 * u, Y(2.02), 0.49 * u, 1.86 * u, '#ffeab4', 1.2, '#d9a951'); line(x, [[cx + (q ? -0.09 : 0.09) * u, Y(1.2)], [cx + (q ? -0.09 : 0.09) * u, Y(0.88)]], ED, 3); }
    for (const q of [-1, 1]) box(x, cx + q * 1.12 * u - 0.05 * u, Y(2.3), 0.1 * u, 2.3 * u, '#d5e0ec', e * 0.7, WE); box(x, cx - 1.36 * u, Y(2.46), 2.72 * u, 0.2 * u, WH, e * 0.8, WE);
    const sh = ring && !reduce ? 0.05 * u * Math.sin(now * 60) : 0, bx = cx + 0.82 * u + sh, by = Y(3.75); disc(x, bx, by, 0.18 * u, '#e5484d', ED, e); disc(x, bx, by, 0.065 * u, '#ffd7d2', ED, e * 0.7);
    /* the path, his car, and him with his cup */
    x.fillStyle = '#d6cfc0'; x.fillRect(0, gy - 0.32 * u, W, 0.5 * u); x.fillStyle = '#6d7480'; x.fillRect(0, gy + 0.12 * u, W, h); const kc = u * 0.82, home = Math.max(W * (nar ? 0.4 : 0.36), 4.4 * kc), px = mix(home - 1.2 * kc, cx - 0.72 * u, at(t, 0.2, 2.4)); 
    const man = () => { const z = u * 1.02, hand = [0.34, 1.12], y = gy - 0.12 * u, go = t < 2.4 && t > 0.2; Walker.man(x, px, y, z, { walk: go ? (px - home) / z : null, hand, mood: ring ? 'glee' : '', pole: () => Street.cup(x, px + (hand[0] + 0.055) * z, y - (hand[1] - 0.11) * z, z * 0.0165, 0) }); };
    man(); car(x, home, gy + 0.36 * u > top + h - 3 ? top + h - 3 : gy + 0.36 * u, kc, { mood: 0, empty: 1 }); if (ring) { /* on the wall beside the bell, clear of the clock and the name */ const z = nar ? 24 : 38, one = width(x, 'BRRRING!', z, 800) + 12, right = W - cx - 1.6 * u, side = right > one ? 1 : -1, room = side > 0 ? right : cx - 1.6 * u - 6, s = z * Math.min(1, room / one) * (1 + (reduce ? 0 : 0.04 * Math.sin(now * 30))); x.save(); x.translate(cx + side * (1.6 * u + Math.min(one, room) / 2), Y(4.35)); x.rotate(-0.05); say(x, 'BRRRING!', 0, 0, s, '#ffe04a'); x.restore(); } x.restore();
  }

  /* ---------- under the scene */
  const KEY = '#b9c7da', YE = '#ffd60a', panel = (x, a, b, w, h) => { rr(x, a, b, w, h, 10); x.fillStyle = '#121d30'; x.fill(); x.strokeStyle = '#2c3d58'; x.lineWidth = 1.4; x.stroke(); };
  const typed = v => { let k = 0; while (k < 3 && Math.abs(+v.toFixed(k) - v) > 1e-9) k++; return f(v, k); };
  function givens(x, a, b, w, h, nar) {
    const r = G.r, rows = LV[G.n].rows(r), rh = Math.min((h - 10) / rows.length, rows[0][4] ? 56 : nar ? 38 : 44), y0 = b + (h - rh * rows.length) / 2, unit = r.ask === 'a' ? ' m/s²' : r.ask === 't' ? ' s' : ' m', dir = own().dir !== undefined ? typeof own().dir === 'function' ? own().dir(r) : own().dir : r.n === 1 || r.n === 0 || r.ask === 'd' ? F : B;
    rows.forEach(([l, sub, vec, t, head], i) => { const y = y0 + rh * (i + 0.5) + (head ? nar ? 9 : 10 : 1), hot = t === 0, c = hot ? YE : KEY, l0 = a + (nar ? 8 : 14); if (head) txt(x, head, l0, y - (nar ? 19 : 21), { s: Math.min(nar ? 13 : 15, (nar ? 13 : 15) * (w - 14) / width(x, head, nar ? 13 : 15, 700)), w: 700, c }); let s = nar ? 14 : 17; const full = hot ? (G.won && G.st === 'over' ? '= ' + (r.n === 0 || own().whole ? f(r.truth, 0) : (+r.truth.toPrecision(3)).toString().length < 3 ? f(r.truth, 1) : f(r.truth, r.truth < 10 ? 2 : 1)) + unit + dir : '= ?') : t, wide = z => (vec < 0 ? width(x, l, z, 700) : sym(x, [l, sub, vec], 0, 0, z, c, false)) + 6 + width(x, full, z, 800); while (s > 8.5 && wide(s) > w - (nar ? 13 : 24)) s -= 0.5; const z = !l ? -6 : vec < 0 ? txt(x, l, l0, y, { s, w: 700, c }) : sym(x, [l, sub, vec], l0, y, s, c); txt(x, full, l0 + z + 6, y, { s, w: 800, c: hot ? YE : '#fff' }); });
  }
  /* the story of level 1, in short numbered lines: 1 and 2 are the arrows on the road */
  function story(x, a, b, w, h, nar) {
    const L = own().tale(G.r), r = nar ? 8 : 10.5, x0 = a + (nar ? 8 : 16) + 2 * r + (nar ? 6 : 9), mw = a + w - (nar ? 6 : 14) - x0; let s = nar ? 15 : 18, rows, lh, gap;
    for (; ; s -= 0.5) { lh = s * 1.24; gap = nar ? 6 : 9; rows = L.map(t => { const o = ['']; for (const q of t.split(/ (?!m[ .])/)) { const z = o[o.length - 1], n = z ? z + ' ' + q : q; if (width(x, n, s, 700) > mw && z) o.push(q); else o[o.length - 1] = n; } return o; }); if (s < 10 || rows.flat().length * lh + gap * (L.length - 1) <= h - 12) break; }
    let y = b + (h - rows.flat().length * lh - gap * (L.length - 1)) / 2 + lh / 2; rows.forEach((o, i) => { const c = a + (nar ? 8 : 16) + r; if (i < 2) { disc(x, c, y, r, YE); txt(x, i + 1, c, y + 0.5, { a: 'center', s: r * 1.5, w: 800, c: INK }); } for (const t of o) { txt(x, t, x0, y, { s, w: 700, c: i === 2 ? YE : '#fff' }); y += lh; } y += gap; });
  }
  /* the five equations to tap. The buttons themselves lie over them (place) */
  const spots = [];
  function cards(x, a, b, w, h, nar) {
    spots.length = 0; const gap = nar ? 4 : 6, two = !nar && w > 400, n = two ? 3 : 5, rh = (h - gap * (n - 1)) / n, cw = two ? (w - gap) / 2 : w;
    for (let i = 1; i <= 5; i++) { const L = a + (two && i > 3 ? cw + gap : 0), T = b + ((two && i > 3 ? i - 4 : i - 1)) * (rh + gap), hit = G.bad && G.bad[0] === i, s = Math.min(rh * 0.42, nar ? 15 : 19); spots.push([L, T, cw, rh]); rr(x, L, T, cw, rh, 9); x.fillStyle = hit ? '#5a1f2a' : '#1c2c48'; x.fill(); x.strokeStyle = hit ? '#ff5a6a' : '#5f7ba6'; x.lineWidth = hit ? 2.4 : 1.6; x.stroke(); const z = eqn(x, EQ[i].p, 0, 0, s, '#fff', false); eqn(x, EQ[i].p, L + (cw - z) / 2, T + rh / 2 + s * 0.08, s, '#fff'); }
    if (two) { const L = a + cw + gap, T = b + 2 * (rh + gap); const q = G.r.steps.length > 1 ? `Step ${Math.min(G.picked + 1, 2)} of ${G.r.steps.length}: tap the one that fits.` : 'Tap the one that fits.'; txt(x, q, L + cw / 2, T + rh / 2, { a: 'center', s: Math.min(15.5, 15.5 * (cw - 12) / width(x, q, 15.5, 700)), w: 700, c: KEY }); }
  }
  let eqs = null, was = '';
  function place(show) {
    const c = $('view'); if (!eqs) { eqs = document.createElement('div'); eqs.id = 'geq'; eqs.setAttribute('role', 'group'); eqs.setAttribute('aria-label', 'Tap the equation that fits'); eqs.style.cssText = 'position:absolute;left:0;top:0;width:0;height:0;z-index:2'; for (let i = 1; i <= 5; i++) { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', EQ[i].say); b.style.cssText = 'position:absolute;margin:0;padding:0;border:0;background:none;border-radius:9px;cursor:pointer;touch-action:manipulation'; b.onclick = () => pick(i); eqs.append(b); } const st = document.createElement('style'); st.textContent = '#geq button:focus-visible{outline:3px solid #22b8f0;outline-offset:2px}#geq button:hover{background:rgba(255,255,255,.08)!important}'; document.head.append(st); c.after(eqs); const s = c.closest('.stage'), under = () => eqs.toggleAttribute('inert', s.classList.contains('gi-on')); if (s) { new MutationObserver(under).observe(s, { attributes: true, attributeFilter: ['class'] }); under(); } }
    if (!show) { if (!eqs.hidden) { eqs.hidden = true; was = ''; } return; } const z = c.offsetWidth ? c.offsetWidth / (c.W || c.offsetWidth) : 1, now = spots.flat().map(v => Math.round(v * z)).join() + [c.offsetLeft, c.offsetTop]; if (now === was) return; was = now; eqs.hidden = false; [...eqs.children].forEach((b, i) => { const [l, t, w, h] = spots[i]; Object.assign(b.style, { left: c.offsetLeft + l * z + 'px', top: c.offsetTop + t * z + 'px', width: w * z + 'px', height: h * z + 'px' }); });
  }
  /* the v–t graph. After a win the shape of the equation stands on it, with its numbers. on: 0 to 1, how much of the shape shows */
  function graph(x, a, b, w, h, nar) {
    const r = G.r, live = G.st === 'drive' || G.st === 'over', over = G.st === 'over', won = over && G.won, lw = nar ? w : Math.min(w * 0.44, 260), gx = a + (nar ? 34 : 44), gw = (nar ? w : w - lw) - (nar ? 46 : 62), hd = nar ? 16 : 20, notes = lines(r), nh = nar ? notes.length * 17 + 2 : 0, gy = b + hd + 6, gh = h - hd - 6 - (nar ? 18 : 24) - nh, hid = own().shape ? false : r.n === 5 && !won;
    const p0 = own(), lead = p0.shape ? 0 : live && (r.n === 2 || r.n === 5) ? G.film.S[0][0] : live && r.n === 1 ? 0.6 : 0, [TT, Vm, tk] = p0.axes || [r.n === 6 || r.n === 4 ? 8 : 7, r.n === 6 ? 28 : 18, r.n === 6 ? 7 : 6], px = t => gx + t / TT * gw, py = v => gy + gh - v / Vm * gh, s = nar ? 11 : 12.5;
    for (let q = 0; q <= Vm; q += tk) { line(x, [[gx, py(q)], [gx + gw, py(q)]], 'rgba(160,185,225,.16)', 1); txt(x, q, gx - 6, py(q), { a: 'right', s, c: '#a9b7cb', w: 600 }); } for (let q = 0; q < TT - (TT > 8 ? 0.5 : 0); q += nar || TT > 8 ? 2 : 1) txt(x, q, px(q), gy + gh + (nar ? 9 : 11), { a: 'center', s, c: '#a9b7cb', w: 600 }); txt(x, 't (s)', gx + gw + (nar ? 8 : 10), gy + gh + (nar ? 9 : 11), { a: 'right', s, c: '#a9b7cb', w: 700 }); { const z = sym(x, ['v', '', 1], gx - (nar ? 20 : 26), b + (nar ? 10 : 12), nar ? 13 : 15, '#6fd3ff'); txt(x, ' (m/s)', gx - (nar ? 20 : 26) + z, b + (nar ? 10 : 12), { s: nar ? 12 : 13.5, w: 700, c: '#6fd3ff' }); }
    if (!nar || !won) { const E = r.steps.map((q, i) => EQ[r.used && r.used[i] || q.eq].p); let s = nar ? 14 : 17; const z = Math.max(...E.map(p => eqn(x, p, 0, 0, s, '#fff', false))); if (!won) { const bx = nar ? a + (w - z) / 2 : a + w - lw / 2 - z / 2 - 6, by = nar ? b + h - nh / 2 - 2 : b + h / 2; E.forEach((p, i) => eqn(x, p, bx, by + (i - (E.length - 1) / 2) * (nar ? 27 : 46), s, '#fff')); } }
    const T = r.n === 1 || r.n === 3 || r.n === 5 || r.n === 2 ? r.T : r.vi / r.truth, tr = r.tr || 0, P = (q, c, e, lwid = 1.5, dash) => { x.beginPath(); q.forEach(([t, v], i) => i ? x.lineTo(px(t), py(v)) : x.moveTo(px(t), py(v))); x.closePath(); if (c) { x.fillStyle = c; x.fill(); } if (e) { x.save(); if (dash) x.setLineDash(dash); x.strokeStyle = e; x.lineWidth = lwid; x.stroke(); x.restore(); } };
    if (won) { const on = reduce ? 1 : soft(at(G.end, 0.5, 1.2)), end = r.vi + (r.n === 1 ? r.truth : r.n === 3 || r.n === 5 ? r.a : -r.vi / T) * T, BL = 'rgba(34,184,240,.42)', GR = 'rgba(61,220,132,.45)', OR = 'rgba(255,159,67,.5)', L = (t, v, words, c = '#fff', al = 'center') => { const z = nar ? 12 : 14.5, w = eqn(x, words, 0, 0, z, c, false), X0 = al === 'center' ? px(t) - w / 2 : al === 'left' ? px(t) : px(t) - w; eqn(x, words, X0, py(v), z, c); };
      x.save(); x.globalAlpha = on; if (p0.shape) p0.shape(r, { P, L, line: (q, c, w, d) => line(x, q.map(([t, v]) => [px(t), py(v)]), c, w, d), Vm, TT, gh, nar, BL, GR, OR, up: n => Vm / gh * n }); else {
      if (r.n === 1) { P([[0, r.vi], [T, r.vi], [T, r.vf]], OR); line(x, [[px(0), py(r.vi)], [px(T), py(r.vi)]], '#ffb866', 2, [5, 4]); line(x, [[px(T), py(r.vi)], [px(T), py(r.vf)]], '#ffb866', 2, [5, 4]); L(T / 2, r.vi - Vm * 0.075, [dt], '#ffd3a1'); L(T + TT * 0.02, (r.vi + r.vf) / 2, [vf, ' − ', vi], '#ffd3a1', 'left'); }
      if (r.n === 2) { P([[0, 0], [0, r.vi], [T, 0]], BL); P([[0, 0], [0, r.vi / 2], [T, r.vi / 2], [T, 0]], 'rgba(61,220,132,.28)', '#3ddc84', 2.2); L(T * 0.78, r.vi / 2 + Vm / gh * (nar ? 8.5 : 11), ['average'], '#8ff0b8'); }
      if (r.n === 3) { P([[0, 0], [0, r.vi], [T, end], [T, 0]], BL); P([[0, r.vi], [T, r.vi], [T, end]], 'rgba(255,90,106,.4)', '#ff8a96', 1.8, [5, 4]); L(T * 0.42, end * 0.5, [vi, dt], '#fff'); L(T * 1.02, (r.vi + end) / 2, [{ n: ['1'], d: ['2'], s: 1 }, a_, t2], '#ffb3ba', 'left'); }
      if (r.n === 4) { P([[0, 0], [0, r.vi], [T, 0]], BL, '#6fd3ff', 1.6); L(T * 0.32, r.vi * 0.3, [dd], '#fff'); }
      if (r.n === 5) { P([[0, 0], [0, r.vf], [T, r.vf], [T, 0]], BL); P([[0, r.vf], [0, r.vi], [T, r.vf]], OR); L(T * 0.5, r.vf * 0.5, [vf, dt], '#fff'); L(T * 0.5, r.vi - r.a * -0.5 * T + Vm / gh * (nar ? 13 : 17), ['−', { n: ['1'], d: ['2'], s: 1 }, a_, t2], '#ffd3a1', 'left'); }
      if (r.n === 6) { P([[0, 0], [0, r.vi], [tr, r.vi], [tr, 0]], OR); P([[tr, 0], [tr, r.vi], [tr + T, 0]], BL); L(tr + T * 0.3, r.vi * 0.32, ['brakes'], '#fff'); L(tr * 1.15 + 0.1, r.vi + Vm * 0.06, ['reacts'], '#ffd3a1', 'left'); } }
      x.restore(); }
    if (live && p0.trace) p0.trace(r, over ? G.film.T : G.t, (q, c) => line(x, q.map(([t, v]) => [px(Math.min(TT, t)), py(v)]), c, nar ? 2.8 : 3.2));
    if (live && !hid) { const t1 = over ? G.film.T : G.t, q = []; for (let i = 0; i <= 90; i++) { const t = lead + (t1 - lead) * i / 90; if (t1 > lead) q.push([px(Math.min(TT, t - lead)), py(where(G.film, t).v)]); } if (q.length) { if (G.film.hard && over) q.push([q[90][0] + 4, py(0)]); line(x, q, '#6fd3ff', nar ? 2.8 : 3.2); if (!over) disc(x, ...q[90], 4.5, '#22b8f0', '#fff', 1.6); } }
    else if (hid && live) txt(x, 'v = ?', gx + gw / 2, gy + gh / 2, { a: 'center', s: nar ? 15 : 18, w: 800, c: '#8fa3c0' });
    line(x, [[gx, gy], [gx, gy + gh], [gx + gw, gy + gh]], '#8a9ab5', 1.5);
    if (won) { const on = n => reduce ? 1 : soft(at(G.end, 0.9 + n * 0.55, 1.3 + n * 0.55)); let z = nar ? 12.5 : 16; const mw = nar ? w - 14 : lw - 14, big = Math.max(...notes.map(p => eqn(x, p, 0, 0, z, '#fff', false))); if (big > mw) z *= mw / big; notes.forEach((p, i) => { x.save(); x.globalAlpha = on(i); const X0 = nar ? a + 7 : a + w - lw + 4, st = nar ? 17 : Math.min(42, (h - 16) / notes.length), Y0 = nar ? b + h - nh + 7 + i * st : b + h / 2 + (i - (notes.length - 1) / 2) * st; eqn(x, p, X0, Y0, z, i === notes.length - 1 ? YE : '#fff'); x.restore(); }); }
  }
  /* how the equation went, line by line */
  function lines(r) {
    if (LV[r.n].lines) return LV[r.n].lines(r);
    const n3 = v => { const a = Math.abs(v); return Kit.minus((v < 0 ? '-' : '') + (a >= 100 ? f(a, 0) : a >= 10 ? f(a, 1) : f(a, 2))); }, T = f(r.T || 0, 2), F2 = ' [forwards]', B2 = ' [backwards]';
    return [[], [['slope = ', a_], [a_, ` = (${f(r.vf)} − ${f(r.vi)}) / ${T}`], [a_, ` = ${n3(r.truth)} m/s²${F2}`]], [['area = average × ', dt], [dd, ` = ½(${f(r.vi)} + 0)(${T})`], [dd, ` = ${n3(r.truth)} m${F2}`]],
      [[vi, dt, ` = ${n3(r.vi * r.T)} m`], ['½', a_, t2, ` = ${n3((r.a || 0) * r.T * r.T / 2)} m`], [dd, ` = ${n3(r.truth)} m${F2}`]], [['No time? ', dt, ' = (', ['v', 'f'], ' − ', ['v', 'i'], ')/a'], ['0', ` = ${f(r.vi)}² + 2a(${f(r.d || 0)})`], [a_, ` = ${n3(r.truth)} m/s²${B2}`]],
      [[vf, dt, ` = ${n3((r.vf || 0) * r.T)} m`], ['−½', a_, t2, ` = +${n3(-(r.a || 0) * r.T * r.T / 2)} m`], [dd, ` = ${n3(r.truth)} m${F2}`]], [[`reacts: ${n3(r.vi * (r.tr || 0))} m`], [`brakes: ${n3(r.s || 0)} m`], [a_, ` = ${n3(r.truth)} m/s²${B2}`]]][r.n];
  }
  /* level 1, and the end of the trip: the path driven, folded where he turned, and the straight arrow from start to end */
  function path(x, a, b, w, h, nar, q) {
    const s = nar ? 13.5 : 17, m = nar ? 12 : 22, X = v => a + m + v / q.max * (w - 2 * m), y1 = b + h * q.y, g = nar ? 9 : 12, y2 = y1 + h * 0.36, put = (p, X0, Y, c) => { let z = s; const mw = w - 16; while (eqn(x, p, 0, 0, z, c, false) > mw) z -= 0.5; const l = eqn(x, p, 0, 0, z, c, false); eqn(x, p, clamp(X0 - l / 2, a + 8, a + w - 8 - l), Y, z, c); };
    x.save(); x.strokeStyle = YE; x.lineWidth = 3.6; x.lineJoin = x.lineCap = 'round'; x.beginPath(); x.moveTo(X(0), y1 - g / 2); x.lineTo(X(q.far), y1 - g / 2); x.arc(X(q.far), y1, g / 2, -Math.PI / 2, Math.PI / 2); if (q.back !== undefined) x.lineTo(X(q.back), y1 + g / 2); else x.lineTo(X(q.far) - 18, y1 + g / 2); if (q.on) { x.arc(X(q.back), y1 + g, g / 2, -Math.PI / 2, Math.PI / 2, true); x.lineTo(X(q.on), y1 + g * 1.5); } x.stroke(); x.restore(); disc(x, X(0), y1 - g / 2, 4, YE); if (q.back !== undefined) disc(x, X(q.on || q.back), y1 + g * (q.on ? 1.5 : 0.5), 4.6, YE, '#fff', 1.5); else txt(x, '?', X(q.far) - 28, y1 + g / 2, { a: 'center', s, w: 800, c: YE });
    put(q.top, X(q.far / 2), y1 - g / 2 - s, YE); const end = q.on || q.back; if (end !== undefined) { const c = '#22b8f0', x1 = X(end); Kit.arrow(x, X(0), y2, x1, y2, c, 4.4); put(q.low, (X(0) + x1) / 2, y2 + s * 1.15, '#6fd3ff'); } else { x.save(); x.setLineDash([7, 6]); x.strokeStyle = '#22b8f0'; x.lineWidth = 3.4; x.beginPath(); x.moveTo(X(0), y2); x.lineTo(X(q.max * 0.36), y2); x.stroke(); x.restore(); put(q.low, X(q.max * 0.2), y2 + s * 1.15, '#6fd3ff'); }
  }
  /* the whole trip. Home to school is one straight road; the way back for the coffee is driven twice more */
  function trip() { if (!G.trip) { const c = G.first || deal(0), S = 2400, extra = 2 * (c.far - c.c), d = S + extra, T = Math.round(d / 9.2 / 5) * 5; G.trip = { S, d, T, far: c.far, c: c.c }; } return G.trip; }

  /* the line over the picture. What Game.banner can't fit in two lines on a phone goes in three, and the band grows down over the sky */
  function words(x, W, nar, strip) {
    /* a number stays with its unit */ const q = String(Game.text || '').split(/ (?!m[ .\/]|s[ .])/), max = W - 16; let s = 15.5; const w = (i, j) => width(x, q.slice(i, j).join(' '), s, 800);
    let two = 1e9; for (let i = 1; i < q.length; i++) two = Math.min(two, Math.max(w(0, i), w(i))); if (!nar || q.length < 6 || two <= max) return Game.banner(x, W, nar, strip);
    let best = 1e9, at = [1, 2]; for (s = 14; s > 10; s -= 0.5) { best = 1e9; for (let i = 1; i < q.length - 1; i++) { const a = w(0, i); if (a > max) break; for (let j = i + 1; j < q.length; j++) { const z = Math.max(a, w(i, j), w(j)); if (z < best) { best = z; at = [i, j]; } } } if (best <= max) break; }
    /* it covers the clock in the corner whole, never half of it */
    const h = s + 2.5, b = strip + 23, Y = i => b / 2 + h * (i - 1) + 1, rows = [q.slice(0, at[0]), q.slice(...at), q.slice(at[1])].map(v => v.join(' ')); x.fillStyle = '#0b1322'; x.fillRect(0, 0, W, b); line(x, [[0, b], [W, b]], INK, 3);
    if (Game.kind === 'no' && window.Nope) return Nope.plate(x, W, rows, Y, s, b, Game.off); rows.forEach((v, i) => txt(x, v, W / 2, Y(i), { a: 'center', s, w: 800, c: Game.kind === 'win' ? '#ffe04a' : /miss|no/.test(Game.kind) ? '#ffb3a7' : '#f4f7fb' }));
  }
  /* ---------- one picture */
  function draw(dtime, now) {
    if (!G.r) start(G.n); const { x, W, H, nar } = fit($('view'), 0.66, 1, 590), r = G.r;
    if (G.st === 'drive') { G.t += dtime; if (G.t >= G.film.T) { G.t = G.film.T; if (!r.n) G.first = r; verdict(); } } else if (G.st === 'over') G.end += dtime; if (G.bad && (G.bad[1] -= dtime) <= 0) G.bad = null;
    sounds(); const over = G.st === 'over', home = over && G.won && G.n === 6, last = home && (reduce || G.end > 2.2); if (reduce && over && G.end > 0) G.end = Math.max(G.end, 60);
    const strip = nar ? 40 : 38, low = nar ? clamp(H * 0.42, 150, 190) : clamp(H * 0.35, 160, 205), sh = H - strip - low, y = strip + sh, m = nar ? 6 : 10; x.fillStyle = '#0b1322'; x.fillRect(0, 0, W, H);
    if (last) bell(x, W, strip, sh, nar, now); else (own().scene || scene)(x, W, strip, sh, nar, now); if (last && !G.told) { G.told = 1; Game.say('He beat the bell! Now look at the whole trip.', 'win'); } if (!home) G.told = 0; words(x, W, nar, strip); line(x, [[0, y], [W, y]], INK, 3);
    const gw = nar ? Math.round(W * (W < 345 ? 0.44 : 0.41)) : Math.round(clamp(W * 0.32, 236, 310)), bx = m * 2 + gw, bw = W - gw - 3 * m, by = y + m, bh = low - 2 * m, tap = G.st === 'pick';
    if (last && BOOK.end) BOOK.end(x, m, by, W, bh, nar); else if (last) { const q = trip(), hw = nar ? W - 2 * m : (W - 3 * m) * 0.56; panel(x, m, by, hw, nar ? bh * 0.6 : bh); path(x, m, by, hw, nar ? bh * 0.6 : bh, nar, { max: q.S, y: 0.36, far: q.far * 2.2, back: q.c * 2.2, on: q.S, top: ['distance ', ['d'], ` = ${f(q.d, 0)} m`], low: ['displacement ', dd, ` = ${f(q.S, 0)} m [forwards]`] }); const cx = nar ? m : 2 * m + hw, cy = nar ? by + bh * 0.6 + 4 : by, cw = nar ? hw : W - 3 * m - hw, ch = nar ? bh * 0.4 - 4 : bh; panel(x, cx, cy, cw, ch); const L = [[dt, ` = ${q.T} s`], ['average speed = ', `${f(q.d / q.T, 2)} m/s`], ['average velocity = ', `${f(q.S / q.T, 2)} m/s${F}`]].slice(nar ? 1 : 0); let z = nar ? 14 : 17; while (Math.max(...L.map(p => eqn(x, p, 0, 0, z, '#fff', false))) > cw - 20) z -= 0.5; L.forEach((p, i) => eqn(x, p, cx + 10, cy + ch * (i + 0.5) / L.length + 1, z, ['#fff', YE, '#6fd3ff'][i + (nar ? 1 : 0)])); }
    else { panel(x, m, by, gw, bh); givens(x, m, by, gw, bh, nar); if (tap) cards(x, bx, by, bw, bh, nar); else { panel(x, bx, by, bw, bh); if (r.n) graph(x, bx, by, bw, bh, nar); else if (own().side) own().side(x, bx, by, bw, bh, nar); else if (!(over && G.won)) story(x, bx, by, bw, bh, nar); else path(x, bx, by, bw, bh, nar, { max: 500, y: 0.36, far: r.far, back: over && G.won ? r.c : undefined, top: ['distance ', ['d'], ` = ${r.d} m`], low: ['displacement ', dd, over && G.won ? ` = ${r.c} m [forwards]` : ' = ?'] }); } }
    place(tap && !last);
    const busy = G.st === 'drive'; $('gao').textContent = typed(+$('ga').value) + ' m/s²'; $('gdo').textContent = typed(+$('gd').value) + ' m'; if ($('gt')) { $('gto').textContent = typed(+$('gt').value) + ' s'; $('gt').disabled = busy || over; } $('ga').disabled = $('gd').disabled = busy || over; $('ggo').disabled = $('gnew').disabled = busy; set($('ggo'), over ? G.won ? G.n === 6 ? 'Start over' : 'Next level' : 'Try again' : own().btn || (G.n === 6 ? 'Brake!' : 'Drive')); $('gnew').hidden = over && G.won; for (const i of ['ggo', 'gnew']) $(i).style.visibility = playing() ? 'hidden' : ''; document.querySelectorAll('#gseg button').forEach(b => { b.disabled = busy; });
  }
  /* sounds: the engine while he drives, the brakes only for a sudden stop, the coffee on the glass, the bell */
  function sounds() {
    const r = G.r; if (own().sounds) return own().sounds(r, G); if (G.st === 'drive') { const v = r.n ? where(G.film, G.t).v : 9; if (v > 0.3) Sfx.hold('car', 0.3 + 0.3 * Math.min(1, v / 14), 0.75 + Math.min(1, v / 20) * 0.7); if (r.n === 0 && G.t < lands(r) + 0.05) Sfx.soon('off', 'tink', lands(r) - G.t, { k: 0.4, rate: 1.4 }); if (r.n === 6 && r.vi && G.val > 0 && G.t > r.tr && G.t < G.film.T - 0.2) Sfx.hold('brakes', 0.35, 0.9); }
    if (G.st !== 'over') return; const e = G.end; if (G.won) { Sfx.soon('ok', 'ding', 0.02 - e, { k: 0.7 }); if (G.n === 6) { Sfx.soon('bell', 'schoolbell', 4.7 - e, { k: 0.9 }); Sfx.soon('sip', 'sip', 5.9 - e, { k: 0.7 }); } return; }
    if (G.gag) return Detour.sounds(G.gag, e); if (r.n === 0) return; if (r.n === 6) { Sfx.soon('door', 'thud', 1.2 - e, { k: 0.5 }); return; } if (e < 0.35) Sfx.hold('brakes', 0.5, 1); Sfx.soon('roof', 'splat', 1.05 - e, { k: 0.8 }); Sfx.soon('cup', 'tink', 1.5 - e, { k: 0.5, rate: 1.4 });
  }
  if (typeof Sfx !== 'undefined' && Sfx.bank) { /* a school's electric bell: a small hammer on a steel dome, 22 times a second */
    Sfx.bank.schoolbell = { s: 1.7, one: 1, top: 0.2, soft: 0.8, make(o, R) { const P = [[1180, 1, 0.16], [2310, 0.55, 0.1], [3420, 0.4, 0.07], [5150, 0.2, 0.04]]; for (let h = 0; h < 1.25; h += 1 / 22) { const a0 = Math.round(h * R); for (const [q, a, d] of P) for (let i = 0; i < d * 5 * R && a0 + i < o.length; i++) { const t = i / R; o[a0 + i] += 0.3 * a * Math.min(1, t / 0.0006) * Math.exp(-t / d) * Math.sin(TAU * q * t); } } } }; }

  function setup(book) {
    if (book) { BOOK = book; LV = book.levels; }
    Sfx.use('car', 'brakes', 'ding', 'splat', 'tink', 'thud', 'sip', 'schoolbell');
    for (const i of ['ga', 'gd', 'gt']) if ($(i)) $(i).addEventListener('input', () => { if (G.r && G.st === 'over' && !G.won) ready(); }); $('ggo').onclick = go; $('gnew').onclick = () => { Sfx.cut(); start(G.n); }; document.querySelectorAll('#gseg button').forEach(b => { b.onclick = () => start(+b.dataset.v); });
    start(0); Game.setup({ canvas: 'view', aria: BOOK.aria || 'Mr. Li drives to school with a cup of coffee on the roof of his car. Under the street are the values he knows, and the five equations or a graph of velocity against time.', draw, leave() { Sfx.cut(); place(false); if (G.st === 'drive' || G.st === 'over') ready(); } });
  }
  return { G, follow, gapWords, setup, deal, slips, wins, miss, plan, where, start, go, pick, ready, draw, get LV() { return LV; }, EQ,
    art: { say, disc, car, carTurn, cupOn, spill, light, zone, cone, span, arrow, box, form, pen, lined, eqn, sym, panel, at, soft, INK, YE, NOSE, LEN, ROOF, a_, vf, vi, dt, dd, t2 } };
})();
