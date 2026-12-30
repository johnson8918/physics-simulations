/* Coffee Drone, the Grade 12 game on sph4u/displacement-around-a-corner.html (SPH4U 1.1 to 1.4). Load after kit.js, sound.js, levels.js, game.js, walker.js, street.js, goose.js, detours.js, coffee-endings.js, yellow-light.js (only for its letters: YellowLight.art) and aerial.js, then call CoffeeDrone.setup().

   Six levels on one map from above. The answer is always a size and a direction (in level 6 a time and a direction), and the drone flies it.
     1  displacement: two legs around a corner               2  average velocity: two legs at different speeds
     3  average acceleration in a curve at constant speed    4  initial velocity and a steady acceleration (the drone stays tilted): displacement
     5  the same motion the other way round: acceleration    6  a goose at a steady velocity: which way, and when, does the drone meet it
   THE PHYSICS. Vectors are [east, north] in metres and seconds, angles go from east toward north in degrees. A round r has truth: { s: size, a: direction }. fly(r, v, t): where the drone is after t seconds with the answer v. goal(r, v, t): where it has to be. A try counts when the two are at most NEAR metres apart at the end.
   An answer with 3 digits always wins, also with its direction to the whole degree, and the usual slips never do (deal checks both).
   DRAWING. One camera for all levels: the café, the street, the scale bar and the north arrow stay where they are. Yellow is given, blue is the answer. The roads and places are to scale, the car, the drone and the goose are larger than life. Depth from below: ground, roads, blanket, cars and people, arrows, goose, drone */
const CoffeeDrone = (() => {
  const { $, TAU, f, clamp, mix, fit, txt, line, set, width, reduce } = Kit, { say, eqn, lined, panel, at, soft, INK, YE, a_, vf, vi, dt, dd, t2 } = YellowLight.art, D = Math.PI / 180, NEAR = 8, MAP = 2.6 /* the last delivery stays on the map this long before the ending */, CY = '#22b8f0', LT = '#6fd3ff', OR = '#ffb866', KEY = '#b9c7da';
  const G = { n: 0, r: null, st: 'set', t: 0, end: 0, won: false, val: { s: 0, a: 0 }, film: 3, gone: null, cups: 3 }, R = (a, b, s) => Game.rnd(a, b, s);
  /* vectors */
  const V = (s, a) => [s * Math.cos(a * D), s * Math.sin(a * D)], add = (...q) => q.reduce((o, p) => [o[0] + p[0], o[1] + p[1]], [0, 0]), mul = (p, k) => [p[0] * k, p[1] * k], sub = (p, q) => [p[0] - q[0], p[1] - q[1]], len = p => Math.hypot(...p), ang = p => (Math.atan2(p[1], p[0]) / D + 360) % 360, pol = p => ({ s: len(p), a: ang(p) }), of = v => V(v.s, v.a);
  /* a direction the way his notes write it: [E 35° N] */
  const dir = q => { q = (Math.round(q * 10) / 10 + 360) % 360; const n = v => { v = Math.round(v * 10) / 10; return f(v, v % 1 ? 1 : 0); }; return q % 90 === 0 ? ['[E]', '[N]', '[W]', '[S]'][q / 90] : q < 90 ? `[E ${n(q)}° N]` : q < 180 ? `[W ${n(180 - q)}° N]` : q < 270 ? `[W ${n(q - 180)}° S]` : `[E ${n(360 - q)}° S]`; };
  const f3 = v => { const a = Math.abs(v); return Kit.minus((v < 0 && +a.toPrecision(3) ? '-' : '') + (a >= 99.95 ? f(a, 0) : a >= 9.995 ? f(a, 1) : a >= 0.9995 || !a ? f(a, 2) : f(a, 3))); }, br = v => v < 0 ? `(${f3(v)})` : f3(v), turn = (p, q) => Math.abs(((p - q) % 360 + 540) % 360 - 180);
  const half = { n: ['1'], d: ['2'], s: 1 }, d1 = ['Δd', '1', 1], d2 = ['Δd', '2', 1], vav = ['v', 'av', 1], aav = ['a', 'av', 1], dg = ['Δd', 'goose', 1], vg = ['v', 'goose', 1], vd = ['v', 'drone', 1];
  const DISP = { name: 'Size |Δ<span class="v">d</span>|', u: 'm', max: 1000, step: 5, sym: dd }, inside = (p, e = 0) => p[0] > 50 && p[0] < 780 && p[1] > 60 + e && p[1] < 285;
  const ACC = { name: 'Size |<span class="v">a</span>|', u: 'm/s²', max: 6, step: 0.01 };
  const corner = r => ({ C: [r.p, 0], E: add([r.p, 0], V(r.q, r.h)) });

  const LV = [
    { name: 'his car is around the corner. Calculate the displacement of the drone', story: r => `Mr. Li drove ${r.p} m [E] from the café, turned at the corner and drove ${r.q} m ${dir(r.h)}. The drone flies his coffee straight to his car.`, q: 'Calculate the displacement of the drone.', ctl: DISP, to: 'his car', yes: 'Special delivery! Right on the roof.', going: 'Up, up and away...', btn: 'Send the drone',
      deal() { const p = R(250, 450, 10), q = R(220, 400, 10), h = Game.pick([30, 35, 40, 50, 55, 60, 65, 70, 110, 115, 120, 125]), E = corner({ p, q, h }).E; return { p, q, h, E, truth: pol(E), ok: inside(E, 60) }; },
      rows: r => [[d1, `= ${r.p} m [E]`], [d2, `= ${r.q} m ${dir(r.h)}`], [dd, 0]],
      slips: r => [{ s: r.p + r.q, t: 'That’s the distance he drove. The drone doesn’t follow the road.' }, { s: Math.hypot(r.p, r.q), t: 'The corner isn’t 90°.' }, { ...pol([r.p + r.q * Math.sin(r.h * D), r.q * Math.cos(r.h * D)]), t: 'Check which component is sine and which is cosine.' }, { ...pol([r.p - r.q * Math.cos(r.h * D), r.E[1]]), t: 'Which way does the second leg point along east and west?' }, { a: 90 - r.truth.a, t: 'Check the direction: that angle is measured from north.' }],
      T: (r, v) => Math.max(1, v.s / 15), fly: (r, v, t, T) => mul(of(v), t / T), goal: r => r.E, car: r => [r.E, r.h],
      roads: r => [[[-500, 0], [2000, 0]], [[r.p, 0], add([r.p, 0], V(2000, r.h))]], side: r => ({ from: [r.p, 0], u: r.h }), arc: r => [[r.p, 0], r.h],
      tags: r => [[`${r.p} m [E]`, [r.p / 2, 0], 'S'], [`${r.q} m ${dir(r.h)}`, add([r.p, 0], V(r.q * 0.6, r.h)), 'side']],
      shape: r => { const C = [r.p, 0]; return { V: [[[0, 0], C, YE, d1], [C, r.E, YE, d2], [[0, 0], r.E, CY, dd]], legs: [[0, 0], r.E] }; },
      hint: [[dd, ' = ', d1, ' + ', d2], ['Add the east parts.'], ['Add the north parts.']],
      lines: r => { const w = r.h > 90, k = w ? 180 - r.h : r.h; return [[['Δd', 'x', 0], ` = ${r.p} ${w ? '−' : '+'} ${r.q} cos ${k}° = ${f3(r.E[0])} m`], [['Δd', 'y', 0], ` = ${r.q} sin ${k}° = ${f3(r.E[1])} m`], [dd, ` = ${f3(r.truth.s)} m ${dir(r.truth.a)}`]]; } },

    { name: 'the drone leaves when he does. Calculate its velocity', story: 'Mr. Li and the drone leave the café at the same moment. He drives the two roads at different speeds. The drone flies straight, at a steady velocity.', q: 'Calculate the velocity of the drone so that it gets there when he does.', ctl: { name: 'Size |<span class="v">v</span>|', u: 'm/s', max: 30, step: 0.1 }, to: 'his car', yes: 'Same moment, same place. That’s his average velocity.', going: 'And they’re off...', btn: 'Go!', clock: 1,
      deal() { const p = R(200, 420, 10), q = R(200, 380, 10), h = Game.pick([35, 40, 50, 55, 60, 65, 70, 110, 115, 120, 125]), u = R(9, 21, 0.5), w = R(9, 21, 0.5), E = corner({ p, q, h }).E, t1 = p / u, t2 = q / w, T = t1 + t2; return { p, q, h, E, u, w, t1, t2, T, truth: pol(mul(E, 1 / T)), ok: inside(E, 60) && Math.abs(u - w) > 4 }; },
      rows: r => [[d1, `= ${r.p} m [E]`], [['v', '1', 0], `= ${f(r.u)} m/s`], [d2, `= ${r.q} m ${dir(r.h)}`], [['v', '2', 0], `= ${f(r.w)} m/s`], [vav, 0]],
      slips: r => [{ s: (r.p + r.q) / r.T, t: 'That’s his average speed. The drone flies straight, so it has less far to go.' }, { ...pol(mul(add([r.u, 0], V(r.w, r.h)), 0.5)), t: 'You can’t just average the two velocities. He drives longer at one of them.' }, { s: (r.u + r.w) / 2, t: 'You can’t just average the two speeds. He drives longer at one of them.' }, { s: r.truth.s * r.T / Math.max(r.t1, r.t2), t: 'The time is the time of both roads together.' }, { ...pol(add([r.u, 0], V(r.w, r.h))), t: 'Don’t add the two velocities. Start with his displacement.' }, { a: 90 - r.truth.a, t: 'Check the direction: that angle is measured from north.' }],
      T: r => r.T, fly: (r, v, t) => mul(of(v), t), goal: r => r.E, car: (r, t) => t < r.t1 ? [[r.u * t, 0], r.h * soft((t - r.t1 + 1.2) / 2.4)] : [add([r.p, 0], V(r.w * (t - r.t1), r.h)), r.h * soft((t - r.t1 + 1.2) / 2.4)],
      roads: r => LV[0].roads(r), side: r => LV[0].side(r), arc: r => LV[0].arc(r), pin: r => r.E,
      tags: r => [[`${r.p} m [E]`, [r.p / 2, 0], 'S'], [`${r.q} m ${dir(r.h)}`, add([r.p, 0], V(r.q * 0.6, r.h)), 'side']],
      shape: r => LV[0].shape(r),
      hint: [[vav, ' = ', { n: [dd], d: [dt] }], [dd, ' is one straight arrow.'], [dt, ' is the time of both roads.']],
      lines: r => [[dt, ` = ${r.p}/${f(r.u)} + ${r.q}/${f(r.w)} = ${f3(r.T)} s`], [dd, ` = ${f3(len(r.E))} m ${dir(r.truth.a)}`], [vav, ` = ${f3(r.truth.s)} m/s ${dir(r.truth.a)}`]] },

    { name: 'the curve. Calculate his average acceleration', story: r => `He drives through the curve, and his speedometer shows ${f(r.v)} m/s the whole time. The drone flies just ahead of his car. In the curve it needs the same average acceleration to stay with him.`, q: 'Calculate the average acceleration in the curve.', ctl: ACC, to: 'his car', yes: 'With him all the way! Same speed, but a new velocity.', going: 'Into the curve...', btn: 'Drive',
      deal() { const v = R(12, 16, 0.5), h = Game.pick([40, 45, 50, 55, 60, 65, 70, 75, 80]), c = R(5, 7, 0.1), i = [v, 0], e = V(v, h), rad = v * c / (h * D), x0 = 215 - 0.8 * h, chord = [rad * Math.sin(h * D), rad * (1 - Math.cos(h * D))], ahead = sub(chord, mul(add(i, e), c / 2)); return { v, h, c, i, e, rad, x0, X: x0 + 5 * v, ahead, chord, E: add([x0 + 5 * v, 0], chord, mul(e, 14)), T: 19 + c, truth: pol(mul(sub(e, i), 1 / c)), ok: 1 }; },
      rows: r => [[vi, `= ${f(r.v)} m/s [E]`], [vf, `= ${f(r.v)} m/s ${dir(r.h)}`], [dt, `= ${f(r.c)} s, in the curve`], [aav, 0]],
      slips: r => [{ s: 0, t: 'His speed stays the same, but his velocity changes direction. So he does accelerate.' }, { ...pol(mul(add(r.i, r.e), 1 / r.c)), t: 'Subtract the velocities: final minus initial.' }, { s: r.truth.s, a: ang(sub(r.i, r.e)), t: 'That’s initial minus final. Turn it around.' }, { s: r.v / r.c, t: 'How much does his velocity change? It’s not the same as his speed.' }, { s: len(sub(r.e, r.i)), t: 'That’s the change in velocity. How long does it take?' }, { a: r.h, t: 'That’s the direction of his final velocity. Which way is the change?' }, { a: r.h / 2, t: 'That’s halfway between his velocities. Which way is the change?' }],
      T: r => r.T, fly: (r, v, t) => { const a = of(v), q = clamp(t - 5, 0, r.c), z = Math.max(0, t - 5 - r.c); return add([r.x0, 0], r.ahead, mul(r.i, Math.min(t, 5) + q + z), mul(a, q * q / 2 + q * z)); }, goal: r => r.E,
      car(r, t) { if (t < 5) return [[r.x0 + r.v * t, 0], 0]; const u = Math.min(1, (t - 5) / r.c) * r.h, z = Math.max(0, t - 5 - r.c); return [add([r.X, 0], [r.rad * Math.sin(u * D), r.rad * (1 - Math.cos(u * D))], mul(r.e, z)), u]; },
      roads: r => { const q = [[-500, 0]]; for (let i = 0; i <= 24; i++) q.push(LV[2].car(r, 5 + r.c * i / 24)[0]); q.push(add(q[q.length - 1], V(2000, r.h))); return [q]; }, side: r => ({ from: add([r.X, 0], r.chord), u: r.h }),
      arrows: r => [[[r.x0, 0], V(1, 0), r.v, vi, 'v', 26], [add([r.X, 0], r.chord, mul(r.e, 1)), V(1, r.h), r.v, vf, 'v', 0]],
      shape: r => ({ V: [[[0, 0], r.i, YE, vi], [[0, 0], r.e, YE, vf], [r.i, r.e, CY, ['Δv', '', 1]]], legs: [r.i, r.e] }),
      hint: [[aav, ' = ', { n: [vf, ' − ', vi], d: [dt] }], ['Subtract the east parts.'], ['Subtract the north parts.']],
      lines: r => { const w = sub(r.e, r.i); return [[['Δv', 'x', 0], ` = ${f(r.v)} cos ${r.h}° − ${f(r.v)} = ${f3(w[0])} m/s`], [['Δv', 'y', 0], ` = ${f(r.v)} sin ${r.h}° − 0 = ${f3(w[1])} m/s`], [aav, ` = ${f3(r.truth.s)} m/s² ${dir(r.truth.a)}`]]; } },

    { name: 'the drone tilts as it flies. Calculate its displacement', story: r => `The drone leaves the café at its initial velocity. It stays tilted the same way the whole time, and that gives it a steady acceleration. After ${f(r.c)} s it sets the coffee down in the park. Mr. Li spreads out his blanket at the displacement you calculate.`, q: 'Calculate the displacement of the drone.', ctl: DISP, to: 'the blanket', yes: 'Right on the blanket! Picnic time.', going: 'There it goes...', btn: 'Let it fly', clock: 1,
      deal() { const u = R(9, 18, 0.5), h = 5 * R(4, 15, 1), a = R(0.4, 1.3, 0.05), b = 5 * Game.rnd(0, 71, 1), c = R(16, 24, 0.5), v = V(u, h), w = V(a, b), p = t => add(mul(v, t), mul(w, t * t / 2)), E = p(c); return { u, h, a, b, c, v, w, E, truth: pol(E), ok: b % 90 !== 0 && turn(h, b) > 50 && turn(h, b) < 150 && inside(E, 50) && E[1] < 262 && E[0] > 150 && E[0] < 720 && [0.2, 0.4, 0.6, 0.8].every(k => { const q = p(k * c); return q[0] > -20 && q[0] < 790 && q[1] > 0 && q[1] < 285; }) }; },
      rows: r => [[vi, `= ${f(r.u)} m/s ${dir(r.h)}`], [a_, `= ${f(r.a, 2)} m/s² ${dir(r.b)}`], [dt, `= ${f(r.c)} s`], [dd, 0]],
      slips: r => { const A = mul(r.v, r.c), B = mul(r.w, r.c * r.c / 2); return [{ ...pol(A), t: 'Without the tilt it would end up there. The acceleration moves it, too.' }, { ...pol(add(A, mul(B, 2))), t: 'Look at the ½ in the equation.' }, { ...pol(sub(A, B)), t: 'Add the two parts, each with its own direction.' }, { ...pol(add(A, mul(r.w, r.c / 2))), t: 'Look at the square in the equation.' }, { s: len(A) + len(B), t: 'The two parts point in different directions, so their sizes don’t just add up.' }, { a: r.h, t: 'That’s the direction it starts in. The tilt bends its path.' }, { a: 90 - r.truth.a, t: 'Check the direction: that angle is measured from north.' }]; },
      T: r => r.c, fly: (r, v, t) => add(mul(r.v, t), mul(r.w, t * t / 2)), goal: (r, v) => of(v), park: 1,
      roads: () => [[[-500, 0], [2000, 0]]],
      arrows: r => [[[0, 0], V(1, r.h), r.u, vi, 'v', 14], [add([0, 0], V(1, r.h)), V(1, r.b), r.a, a_, 'a', 14]],
      shape: r => { const A = mul(r.v, r.c); return { V: [[[0, 0], A, YE, [vi, dt]], [A, r.E, YE, [half, a_, t2]], [[0, 0], r.E, CY, dd]], legs: [[0, 0], r.E] }; },
      hint: [[dd, ' = ', vi, dt, ' + ', half, a_, t2], ['First the east parts.'], ['Then the north parts.']],
      lines: r => [...[0, 1].map(i => [['Δd', 'xy'[i], 0], ` = ${br(r.v[i])}(${f(r.c)}) + ½${r.w[i] < 0 ? br(r.w[i]) : `(${f3(r.w[i])})`}(${f(r.c)})² = ${f3(r.E[i])} m`]), [dd, ` = ${f3(r.truth.s)} m ${dir(r.truth.a)}`]] },

    { name: 'it has to curve to his car. Calculate its acceleration', story: r => `The drone leaves the café at its initial velocity. Its steady acceleration has to bend its path, so that it is right above his car after ${f(r.c)} s.`, q: 'Calculate the acceleration of the drone.', ctl: ACC, to: 'his car', yes: 'What a curve! Right above his car.', going: 'It leans into the curve...', btn: 'Send the drone', clock: 1,
      deal() { const u = R(8, 17, 0.5), h = 5 * R(2, 26, 1), c = R(14, 22, 0.5), s = R(300, 700, 10), g = 5 * R(3, 9, 1), E = V(s, g), v = V(u, h), w = mul(sub(E, mul(v, c)), 2 / c / c), p = t => add(mul(v, t), mul(w, t * t / 2)); return { u, h, c, D: s, g, E, v, w, truth: pol(w), ok: h !== 90 && inside(E, 70) && len(w) > 0.7 && len(w) < 4 && turn(h, g) > 25 && turn(ang(w), 0) > 4 && [0.2, 0.4, 0.6, 0.8].every(k => { const q = p(k * c); return q[0] > -20 && q[0] < 790 && q[1] > 0 && q[1] < 285; }) }; },
      rows: r => [[vi, `= ${f(r.u)} m/s ${dir(r.h)}`], [dd, `= ${r.D} m ${dir(r.g)}`], [dt, `= ${f(r.c)} s`], [a_, 0]],
      slips: r => [{ s: r.truth.s / 2, t: 'Look at the ½ in the equation.' }, { ...pol(mul(r.E, 2 / r.c / r.c)), t: 'It’s already moving when it leaves the café.' }, { s: r.truth.s * r.c / 2, t: 'Look at the square in the equation.' }, { ...pol(mul(add(r.E, mul(r.v, r.c)), 2 / r.c / r.c)), t: 'Take away what the initial velocity does. Watch the signs.' }, { s: r.truth.s, a: ang(mul(r.w, -1)), t: 'That’s the opposite direction. Watch the signs.' }, { ...pol(mul(sub(mul(r.E, 1 / r.c), r.v), 1 / r.c)), t: 'Displacement over time gives the average velocity, not the final one.' }, { a: r.g, t: 'That’s the direction to his car. The drone already moves another way.' }],
      T: r => r.c, fly: (r, v, t) => add(mul(r.v, t), mul(of(v), t * t / 2)), goal: r => r.E, car: r => [r.E, r.k],
      roads: r => [[[-500, 0], [2000, 0]], [[r.E[0] - r.E[1] / Math.tan(r.k * D), 0], add([r.E[0] - r.E[1] / Math.tan(r.k * D), 0], V(2000, r.k))]], side: r => ({ from: [r.E[0] - r.E[1] / Math.tan(r.k * D), 0], u: r.k }),
      arrows: r => [[[0, 0], V(1, r.h), r.u, vi, 'v', 14]], given: r => [[0, 0], r.E, dd],
      shape: r => { const A = mul(r.v, r.c); return { V: [[[0, 0], A, YE, [vi, dt]], [[0, 0], r.E, YE, dd], [A, r.E, CY, [half, a_, t2]]], legs: [A, r.E] }; },
      hint: [[dd, ' = ', vi, dt, ' + ', half, a_, t2], ['East parts: solve for ', ['a', 'x', 0], '.'], ['North parts: solve for ', ['a', 'y', 0], '.']],
      lines: r => [...[0, 1].map(i => [['a', 'xy'[i], 0], ` = 2(${f3(r.E[i])} − ${br(r.v[i])}(${f(r.c)}))/(${f(r.c)})² = ${f3(r.w[i])} m/s²`]), [a_, ` = ${f3(r.truth.s)} m/s² ${dir(r.truth.a)}`]] },

    { name: 'a goose took his lunch! Calculate the direction and the time', story: r => `A goose took his lunch! It’s ${r.D} m [E] of the café and flies off at a steady velocity. At the same moment the drone leaves the café. It flies at a steady ${f(r.v)} m/s.`, q: 'Calculate the direction the drone has to fly in, and the time until it meets the goose.', ctl: { name: 'Time until they meet Δt', u: 's', max: 80, step: 0.1, time: 1 }, to: 'the goose', yes: 'Got it! One sandwich, slightly pecked.', going: 'After that goose!', btn: 'Chase it', clock: 1,
      deal() { const D0 = R(200, 420, 10), u = R(5, 10, 0.5), h = Game.pick([40, 45, 50, 55, 60, 65, 70, 110, 115, 120, 125, 130]), v = R(13, 18, 0.5), s = u * Math.sin(h * D) / v, a = Math.asin(s) / D, c = D0 / (v * Math.cos(a * D) - u * Math.cos(h * D)), E = V(v * c, a); return { D: D0, u, h, v, c, E, w: V(u, h), truth: { s: c, a }, ok: v > u + 3 && c > 12 && c < 60 && inside(E, 60) }; },
      rows: r => [[dg, `= ${r.D} m [E]`], [vg, `= ${f(r.u)} m/s ${dir(r.h)}`], [{ w: ['|', vd, '|'] }, `= ${f(r.v)} m/s`], [vd, 1], [dt, 0]],
      slips: r => [{ a: 0, t: 'That’s where the goose is now. Where will it be?' }, { a: r.h, t: 'That’s the way the goose flies. The drone starts somewhere else.' }, { s: r.D / r.v, t: 'The goose doesn’t wait there.' }, { s: r.D / Math.abs(r.v - r.u * Math.cos(r.h * D)), t: 'Only the east part of the drone’s velocity closes that gap.' }, { a: Math.asin(Math.min(1, r.u * Math.abs(Math.cos(r.h * D)) / r.v)) / D, t: 'Their north parts have to match. Check sine and cosine.' }, { a: 90 - r.truth.a, t: 'Check the direction: that angle is measured from north.' }],
      T: (r, v) => Math.max(0.5, v.s), fly: (r, v, t) => V(r.v * t, v.a), goal: (r, v) => add([r.D, 0], mul(r.w, v.s)), goose: (r, t) => add([r.D, 0], mul(r.w, t)),
      roads: () => [[[-500, 0], [2000, 0]]],
      tags: r => [[`${r.D} m [E]`, [r.D / 2, 0], 'S']], arrows: r => [[[r.D, 0], V(1, r.h), r.u, vg, 'v', 36]],
      shape: r => { const P = [r.D, 0]; return { V: [[[0, 0], P, YE, dg], [P, r.E, YE, [vg, dt]], [[0, 0], r.E, CY, [vd, dt]]], legs: [[0, 0], r.E] }; },
      hint: [[vd, dt, ' = ', dg, ' + ', vg, dt], ['North parts: the direction.'], ['East parts: the time.']],
      lines: (r, nar) => { const w = r.h > 90, k = w ? 180 - r.h : r.h; if (nar) return [[`${f(r.v)} sin θ = ${f(r.u)} sin ${k}°`], [`θ = ${f(r.truth.a)}°`], [`(${f(r.v)} cos θ ${w ? '+' : '−'} ${f(r.u)} cos ${k}°)`, dt, ` = ${r.D} m`], [dt, ` = ${f3(r.c)} s`], [vd, ` = ${f(r.v)} m/s ${dir(r.truth.a)}`]]; return [[`${f(r.v)} sin θ = ${f(r.u)} sin ${k}°, θ = ${f(r.truth.a)}°`], [`(${f(r.v)} cos θ ${w ? '+' : '−'} ${f(r.u)} cos ${k}°)`, dt, ` = ${r.D} m`], [dt, ` = ${f3(r.c)} s, `, vd, ` = ${f(r.v)} m/s ${dir(r.truth.a)}`]]; } }];
  const own = () => LV[G.n], list = q => typeof q[0] === 'string' && q[0].length < 3 && q.length > 1 && typeof q[2] !== 'undefined' && !Array.isArray(q[2]) ? [q] : q; /* one symbol, or a list of them */

  /* ---------- the rounds */
  const gap = (r, v) => { const p = LV[r.n], T = p.T(r, v); return len(sub(p.fly(r, v, T, T), p.goal(r, v, T))); }, wins = (r, v) => gap(r, v) <= NEAR, g3 = (v, n = 3) => v ? +v.toPrecision(n) : 0;
  function deal(n) {
    for (;;) {
      const p = LV[n], r = { n, k: Game.pick([60, 65, 70, 75, 105, 110]), ...p.deal() }, t = r.truth; if (!r.ok || n === 4 && (r.E[0] - r.E[1] / Math.tan(r.k * D) < 130)) continue;
      if (![t.a, Math.round(t.a * 10) / 10, Math.round(t.a)].every(a => wins(r, { s: g3(t.s), a }))) continue;
      if (p.slips(r).some(q => { const s = q.s === undefined ? t.s : q.s, a = q.a === undefined ? t.a : q.a; return [[s, a], [g3(s), Math.round(a * 10) / 10], [g3(s, 2), Math.round(a)]].some(([s, a]) => wins(r, { s, a })); })) continue;
      if (G.r && G.r.n === n && Math.abs(G.r.truth.s - t.s) < 0.02 * t.s && turn(G.r.truth.a, t.a) < 2) continue; return r;
    }
  }
  const near = (p, q) => Math.abs(p - q) <= 0.012 * Math.max(Math.abs(q), 1e-9);
  function verdict() {
    const r = G.r, v = G.val, p = own(), g = gap(r, v), t = r.truth, sOK = near(v.s, t.s), aOK = turn(v.a, t.a) < 0.7; G.won = wins(r, v); G.st = 'over'; G.end = 0; G.gap = g; Game.done(G.won);
    if (G.won) { if (G.n === LV.length - 1 && window.Over) Over.end({ won: true, after: MAP + CafeEnds.WIN, score: 'Six deliveries, and one sandwich.' }); return Game.say(p.yes, 'win'); }
    const slip = p.slips(r).find(q => (q.s === undefined || Math.abs(q.s - v.s) <= 0.012 * Math.max(q.s, 0.5)) && (q.a === undefined || turn(q.a, v.a) < 0.7)), word = p.ctl.time ? 'time' : 'size';
    /* the size of the miss stands on the picture */ Game.say(slip ? slip.t : sOK ? `The ${word} is right. Check the direction.` : aOK ? `The direction is right. Check the ${word}.` : `Check the ${word} and the direction.`, 'miss');
    /* the third cup on the same problem is the last one */ if (!--G.cups && window.Over) Over.end({ won: false, after: 1 + CafeEnds.LOSE, score: 'Three coffees on one level, and the geese drank them all.', again: () => start(G.n) });
  }
  const val = () => { const s = +$('gs').value, h = +$('gh').value, q = G.quad; return { s, a: [h, 180 - h, 180 + h, 360 - h][q] % 360 }; };
  function ready() { Object.assign(G, { st: 'set', t: 0, end: 0, won: false, gone: null }); Sfx.cut(); Game.say(`Level ${G.n + 1} of ${LV.length}: ${own().name}`); }
  function quad(q) { G.quad = q; document.querySelectorAll('#gquad button').forEach((b, i) => b.setAttribute('aria-pressed', i === q)); }
  function start(n) {
    G.n = n; G.cups = 3; G.r = deal(n); const p = LV[n], r = G.r, c = p.ctl, e = $('gs'); document.querySelectorAll('#gseg button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.v === n));
    e.min = 0; e.max = c.max; e.step = c.step; $('gsn').innerHTML = c.name; Game.set('gs', 0); Game.set('gh', 0); quad(0); $('gstory').textContent = typeof p.story === 'function' ? p.story(r) : p.story; $('gq').textContent = p.q; ready();
  }
  const playing = () => G.st === 'over' && G.end < (G.won ? G.n === LV.length - 1 ? 4.4 : 1.4 : 0.9);
  function go() { if (G.st === 'fly' || playing()) return; if (G.st === 'over') return G.won ? start((G.n + 1) % LV.length) : G.cups ? ready() : start(G.n); G.val = val(); G.st = 'fly'; G.t = 0; G.gone = null; G.film = G.n ? 3.6 : 2.4; Game.say(own().going); }

  /* ---------- the map. m: pixels to a metre, the same in every level */
  function view(W, top, h, nar) { const low = nar ? 34 : 44, m = Math.min(W / 900, (h - low - (nar ? 22 : 28)) / 300), ox = (W - 900 * m) / 2 + 75 * m, oy = top + h - low; return { m, P: ([e, n]) => [ox + e * m, oy - n * m], g: nar ? 13 : 20, z: nar ? 0.66 : 1, s: nar ? 12.5 : 15.5 }; }
  const reach = (kind, v, nar) => kind === 'v' ? v * (nar ? 3 : 5) : clamp(v * (nar ? 26 : 46), 16, 200);
  /* where the words of the round stand: beside their road or arrow, clear of roads, arrows, the drone and each other. The houses leave room for them */
  function layout(x, r, W, top, h, nar) {
    const key = [r.n, JSON.stringify(r.truth), W, h].join(); if (G.lay && G.lay.key === key) return G.lay;
    const p = LV[r.n], { P: Q, g, z, s, m } = view(W, top, h, nar), P = q => { const [a, b] = Q(q); return [a, b - top]; }, roads = p.roads(r).map(q => q.map(P)), segs = [], boxes = [[W - (nar ? 34 : 50), 0, W, nar ? 44 : 60], [0, 0, nar ? 150 : 190, nar ? 24 : 34]], out = [], arrows = [];
    for (const R of roads) for (let i = 1; i < R.length; i++) segs.push([R[i - 1], R[i]]); const o = P([0, 0]); boxes.push([o[0] - 22 * z, o[1] - 20 * z, o[0] + 22 * z, o[1] + g / 2 + 26 * z]); if (p.car) { const [a, b] = P(p.car(r, p.T(r, r.truth))[0]); boxes.push([a - 20 * z, b - 20 * z, a + 20 * z, b + 20 * z]); } if (p.goose) { const [a, b] = P(p.goose(r, 0)); boxes.push([a - 22 * z, b - 22 * z, a + 22 * z, b + 32 * z], [W - (nar ? 58 : 74) - 100 * m, h - 24, W, h]); } /* its distance stands clear of the goose and of the scale bar */
    for (const [from, u, size, words, kind, off] of p.arrows ? p.arrows(r) : []) { const L = reach(kind, size, nar), a0 = P(from), a = [a0[0] + u[0] * off * z, a0[1] - u[1] * off * z], b = [a[0] + u[0] * L, a[1] - u[1] * L]; arrows.push([a, b, words]); segs.push([a, b]); }
    if (r.n === 3) { /* the acceleration starts at the tip of the initial velocity */ const [A, B] = arrows, k = [A[1][0] - B[0][0], A[1][1] - B[0][1]]; B[0] = A[1]; B[1] = [B[1][0] + k[0], B[1][1] + k[1]]; segs[segs.length - 1] = [B[0], B[1]]; }
    const given = p.given && p.given(r); if (given) segs.push([P(given[0]), P(given[1])]);
    const put = (words, spots, text, arrow) => { const w = text ? width(x, words, s, 800) + 4 : eqn(x, words, 0, 0, s + 1, '#fff', false) + 4, q = Game.place(w, s * 1.25, spots(w), segs.concat(boxes), W, h); boxes.push([q[0] - w / 2, q[1] - s * 0.7, q[0] + w / 2, q[1] + s * 0.7]); out.push({ words, text, arrow, x: q[0], y: q[1], w }); };
    { const q = p.arc && p.arc(r); if (q) { const c = P(q[0]), u = q[1] * D / 2, k = [c[0] + (nar ? 34 : 54) * Math.cos(u), c[1] - (nar ? 32 : 50) * Math.sin(u)]; boxes.push([k[0] - (nar ? 18 : 24), k[1] - (nar ? 12 : 15), k[0] + (nar ? 18 : 24), k[1] + (nar ? 12 : 15)]); } }
    for (const [words, q, how] of p.tags ? p.tags(r) : []) { const [a, b] = P(q); if (how === 'S') put(words, w => { const y = b + g / 2 + (nar ? 10 : 13); return [0, 20, -20, 30, 40, 50, 60, 70, 80, 90, 100, 120].map(d => [clamp(a + d, o[0] + 24 * z + w / 2 + 4, W), y]); }, 1); else put(words, w => { const o = []; for (const d of [0.75, 1.1, 1.5, 2, 3, 4]) for (const k of [0, 1, -1, 2, -2, 0.5, -0.5, 1.5, -1.5, 2.6]) { const c = P(add([r.p, 0], V(r.q * (0.6 + 0.12 * k), r.h))); for (const e of [1, -1]) o.push([c[0] + e * (w / 2 + g * d + 3), c[1] + e * 4]); } return o; }, 1); }
    for (const [a, b, words] of arrows) put(list(words), w => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], o = []; for (const d of [13, 19, 26]) for (const t of [0.6, 0.85, 0.4, 1.05]) for (const e of [1, -1]) o.push([mix(a[0], b[0], t) + e * u[1] * (d + Math.abs(u[1]) * w / 2), mix(a[1], b[1], t) - e * u[0] * (d + 2)]); return o; }, 0, 1);
    if (given) { const a = P(given[0]), b = P(given[1]); put([given[2]], w => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], o = []; for (const t of [0.55, 0.65, 0.45, 0.75, 0.35]) for (const e of [1, -1]) o.push([mix(a[0], b[0], t) + e * u[1] * (15 + w / 2), mix(a[1], b[1], t) - e * u[0] * 15]); return o; }); }
    const keep = boxes.map(([l, t, a, b]) => [(l + a) / 2, (t + b) / 2, (a - l) / 2, (b - t) / 2]); for (const [a, b] of arrows) for (let i = 0; i <= 6; i++) keep.push([mix(a[0], b[0], i / 6), mix(a[1], b[1], i / 6), 5, 5]); { const q = p.arc && p.arc(r); if (q) { const c = P(q[0]), u = q[1] * D / 2; keep.push([c[0] + (nar ? 34 : 54) * Math.cos(u), c[1] - (nar ? 32 : 50) * Math.sin(u), nar ? 20 : 28, nar ? 13 : 17]); } } keep.push([W - 60 - 50 * m, o[1] + g / 2 + 14, 60 + 60 * m, 12]);
    const sd = p.side && p.side(r), rows = [{ p: [0, o[1]], u: 0, from: 22 * z, to: r.n === 2 ? P([r.X, 0])[0] : W, sides: [-1] }]; if (sd) { const c = P(sd.from); rows.push({ p: c, u: sd.u * D, from: r.n === 2 ? 20 * z : 66 * z, to: 1500, sides: [1, -1] }); if (r.n === 2) rows[0].to = c[0] - 90 * z; }
    let park = null; if (p.park) { const a = P([120, 290]), b = P([760, 34]); park = [a[0], Math.max(4, a[1]), Math.min(b[0], W - (nar ? 40 : 58)), b[1] - g * 0.9]; }
    return G.lay = { key, out, arrows, given: given && [P(given[0]), P(given[1])], paint: c => Aerial.map(c, W, h, { roads, g, z, keep, rows, park }) };
  }
  /* how the drone leans, c seconds after it left: toward its acceleration. The path is the one of the equations. In levels 1, 2 and 6 it leans forward as it leaves and back as it stops, in 3 toward the inside of the curve, and in 4 and 5 it stays tilted the same way the whole time */
  function lean(r, v, c, end) {
    const F = G.film, e = Math.min(c, end), T = LV[r.n].T(r, v), hump = u => u > 0 && u < 1 ? Math.sin(Math.PI * u) ** 2 : 0, n = r.n; let a = of(v), k = 0; if (c <= 0) return [0, 0];
    if (n === 2) k = soft(at(e, 5 * F / T - 0.15, 5 * F / T + 0.15)) - soft(at(e, (5 + r.c) * F / T - 0.15, (5 + r.c) * F / T + 0.15)); else if (n === 3 || n === 4) { if (n === 3) a = r.w; k = soft(at(c, 0, 0.18)); } else k = hump(e / 0.6) - hump((e - F + 0.5) / 0.6);
    k *= 1 - soft(at(c, end, end + 0.3)); const l = len(a) || 1; return [k * a[0] / l, -k * a[1] / l];
  }
  const arrowOn = (x, a, b, col, w) => Aerial.vector(x, a, b, col, w);

  function scene(x, W, top, h, nar, now) {
    const r = G.r, p = own(), { P, m, g, z, s } = view(W, top, h, nar), L = layout(x, r, W, top, h, nar), live = G.st !== 'set', over = G.st === 'over', E = G.end, won = over && G.won, lost = over && !G.won, v = live ? G.val : val(), T = p.T(r, v), t = !live ? 0 : over ? G.gone ? G.gone.t : T : T * Math.min(1, G.t / G.film), Y = q => [q[0], q[1] + top], aw = nar ? 3.4 : 4.6, home = P([0, 0]);
    x.save(); x.beginPath(); x.rect(0, top, W, h); x.clip(); Game.put(x, Game.sheet(x, 'aerial', L.key, W, h, L.paint), 0, top);
    /* the corner and its angle */ if (p.arc) { const [c, u] = p.arc(r), q = nar ? 24 : 38, [a, b] = P(c); line(x, [[a, b], [a + q * 1.5, b]], '#fff', 1.6, [4, 4]); for (const [col, w] of [[INK, 4], ['#fff', 2.2]]) { x.beginPath(); x.arc(a, b, q, -u * D, 0); x.strokeStyle = col; x.lineWidth = w; x.stroke(); } say(x, `${u}°`, a + (q + (nar ? 13 : 17)) * Math.cos(u * D / 2), b - (q + (nar ? 11 : 13)) * Math.sin(u * D / 2), s); }
    Aerial.cafe(x, [home[0], home[1] + g / 2], nar ? 0.75 : 1);
    /* where they'll meet */ if (p.pin && !live) { const q = P(p.pin(r)); for (const [c, w] of [[INK, 5], ['#ffd60a', 2.6]]) { x.beginPath(); x.arc(...q, 11 * z, 0, TAU); x.strokeStyle = c; x.lineWidth = w; x.stroke(); } }
    /* the way it has flown: a dot after each twelfth of the time, and a blue arrow for a displacement */
    const at2 = p.fly(r, v, t, T), o0 = p.fly(r, v, 0, T), d0 = P(at2), start0 = P(o0);
    if (live) { const N = 48, q = []; for (let i = 0; i <= N; i++) { const u = T * i / N; if (u > t) break; q.push(P(p.fly(r, v, u, T))); } q.push(d0); line(x, q, INK, nar ? 4.4 : 5.6); line(x, q, CY, nar ? 2.4 : 3.2); for (let i = 0; i <= 12; i++) if (T * i / 12 <= t + 1e-9) { const [a, b] = P(p.fly(r, v, T * i / 12, T)); x.beginPath(); x.arc(a, b, nar ? 2.6 : 3.6, 0, TAU); x.fillStyle = '#fff'; x.fill(); x.strokeStyle = INK; x.lineWidth = 1.2; x.stroke(); } }
    /* Mr. Li and his blanket, at the displacement that is set */ if (p.park) { const q = P(p.goal(r, v)), bz = nar ? 0.62 : 0.9; if (!live && v.s * m > 12) arrowOn(x, home, q, CY, aw * 0.8); const off = !live && v.s * m < 40; if (off) { q[0] = home[0] + 68 * z; q[1] = home[1] + g / 2 + (nar ? 9 : 13); } else Aerial.blanket(x, q, bz); if (won && E > 0.35) { const c = P(p.fly(r, v, T, T)); Aerial.cup(x, c, nar ? 0.8 : 1.1); } const a = won ? 0.35 * Math.sin(now * 5) * (reduce ? 0 : 1) : 0; Aerial.man(x, q[0] - 30 * bz, q[1] + 2, 38 * bz, a, null, a, 0, false); }
    if (p.car) { const [q, u] = p.car(r, over && !G.gone ? T : t); Aerial.car(x, P(q), u * D, nar ? 0.8 : 1.15, won && E > 0.35); }
    /* what is given stands in yellow */
    if (L.given && !lost) { const [a, b] = L.given.map(Y), k = 1 - 16 * z / Math.hypot(b[0] - a[0], b[1] - a[1]); x.save(); x.globalAlpha = live ? 0.75 : 1; arrowOn(x, a, [mix(a[0], b[0], k), mix(a[1], b[1], k)], YE, aw * 0.72); x.restore(); }
    if (!live) for (const [a, b] of L.arrows) arrowOn(x, Y(a), Y(b), YE, aw); for (const q of L.out) if (!live || !q.arrow && (q.text || !over)) q.text ? say(x, q.words, q.x, q.y + top, s) : lined(x, q.words, q.x - q.w / 2 + 2, q.y + top, s + 1, YE);
    /* before the flight a short blue arrow shows which way his answer points */
    if (!live && (v.s > 0 && !p.park || r.n === 5 && v.a)) { const u = V(1, v.a), l0 = 24 * z, l1 = l0 + (nar ? 30 : 44); arrowOn(x, [start0[0] + u[0] * l0, start0[1] - u[1] * l0], [start0[0] + u[0] * l1, start0[1] - u[1] * l1], CY, aw); }
    /* the goose, and the drone above everything */
    const dz = nar ? 0.74 : 1.05, low = over ? soft(at(E, 0, 0.35)) : live ? 0 : 1; if (p.goose) { const q = p.goose(r, over ? G.gone ? G.gone.t : T : t), f0 = won ? add(q, mul(r.w, 3.2 * E)) : q; Aerial.goose(x, P(f0), r.h * D, nar ? 0.85 : 1.2, now, !(won && E > 0.35)); if (won && E > 0.4 && E < 2.4) say(x, 'HONK!', clamp(P(f0)[0], 40, W - 50), P(f0)[1] - 28 * z > top + 40 ? P(f0)[1] - 28 * z : Math.max(top + 40, P(f0)[1] + 30 * z), nar ? 15 : 21, '#ffe04a'); }
    let dp = d0, lw = low; if (won) { const k = soft(at(E, 0.5, 1.4)), lift = p.goose ? P(mul(at2, 1 - 0.55 * soft(at(E, 0.7, 4)))) : [d0[0] - 34 * z * k, d0[1] - 30 * z * k]; dp = lift; lw = Math.min(low, 1 - soft(at(E, 0.4, 0.8))); }
    /* it leans the way it speeds up, and the cup follows a moment later */ const tip = e => { if (!live || reduce) return [0, 0]; if (won && E > 0.5) { const u = Math.sin(TAU * (p.goose ? at(e, 0.7, 4) : at(e, 0.5, 1.4))), b = p.goose ? [d0[0] - home[0], d0[1] - home[1]] : [34, 30], l = Math.hypot(...b) || 1; return [-u * b[0] / l, -u * b[1] / l]; } const end = G.gone ? G.gone.t / T * G.film : G.film; return lean(r, v, over ? end + e : G.t + e, end); }, now0 = over ? E : 0;
    if (won && p.goose && E > 0.35) Aerial.bag(x, [dp[0], dp[1] + 1], nar ? 0.85 : 1.15); Aerial.drone(x, dp, dz, now, { fly: live, cup: !p.goose && !(won && E > 0.35), low: lw, lean: tip(now0), swing: tip(now0 - 0.13) });
    /* how far apart they are, as a dashed line on the map */
    if (lost && !G.gone) { const a = d0, b = P(p.goal(r, v, T)), k = reduce ? 1 : soft(at(E, 0.05, 0.4)), l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l > 30 * z) for (const [c, w] of [[INK, 5], ['#ff8f84', 2.4]]) line(x, [a, [mix(a[0], b[0], k), mix(a[1], b[1], k)]], c, w, [7, 5]); }
    Aerial.north(x, W - (nar ? 16 : 26), top + (nar ? 34 : 46), nar ? 17 : 24, s); Aerial.scale(x, W - (nar ? 10 : 16), top + h - (nar ? 10 : 13), 100 * m, '100 m', nar ? 11.5 : 13.5);
    if (lost) { const e = E - (reduce ? 0 : 1); if (e > 0) G.cups ? Detour.lawn(x, W, top, h, nar, e, now, G.gone ? G.gone.p : d0, joke()) : CafeEnds.lose(x, W, top, h, nar, e, now, G.gone ? G.gone.p : d0); }
    if (won && G.n === LV.length - 1 && E > MAP) CafeEnds.win(x, W, top, h, nar, E - MAP, now, dp);
    /* the cups he has left for this problem */ if (!live) for (let i = 0; i < 3; i++) { x.save(); if (i >= G.cups) x.globalAlpha = 0.3; Street.cup(x, (nar ? 13 : 20) + i * (nar ? 15 : 21), top + (nar ? 23 : 32), nar ? 1.15 : 1.6, 0); x.restore(); }
    x.restore(); if (lost && (G.cups || E < 1.2)) Detour.gap(x, `${f(G.gap, G.gap < 100 ? 1 : 0)} m from ${p.to}`, nar, top); else if (live && p.clock && !(over && (lost || G.n === LV.length - 1 && E > MAP))) say(x, `t = ${f(t)} s`, nar ? 8 : 14, top + (nar ? 14 : 19), nar ? 13 : 16.5, '#fff', 'left');
  }
  const joke = () => G.n === 5 ? 'lunch' : G.gone ? 'quebec' : 'lawn';

  /* ---------- under the map: what is given, and the vectors, tip to tail */
  function givens(x, a, b, w, h, nar) {
    const r = G.r, p = own(), rows = p.rows(r), rh = Math.min((h - 8) / rows.length, nar ? 38 : 44), y0 = b + (h - rh * rows.length) / 2, won = G.st === 'over' && G.won, v = won ? r.truth : G.st === 'set' ? val() : G.val, c = p.ctl, num = n => { let k = c.u === 'm' ? 0 : c.u === 'm/s²' ? 2 : 1; while (k < 3 && Math.abs(+n.toFixed(k) - n) > 1e-9) k++; return f(n, k); }, any = +$('gs').value > 0 || v.a > 0;
    rows.forEach(([l, t], i) => { const y = y0 + rh * (i + 0.5) + 1, hot = t === 0 || t === 1, l0 = a + (nar ? 8 : 14), col = hot ? LT : KEY; if (hot) t = !any ? '= ?' : t === 1 ? `= ${f(r.v)} m/s ${dir(v.a)}` : c.time ? `= ${won ? f3(v.s) : num(v.s)} s` : `= ${won ? f3(v.s) : num(v.s)} ${c.u} ${dir(v.a)}`; let s = nar ? 14 : 17; const wide = z => eqn(x, l.w || [l], 0, 0, z, col, false) + 6 + width(x, t, z, 800); while (s > 8.5 && wide(s) > w - (nar ? 12 : 24)) s -= 0.5; const q = eqn(x, l.w || [l], l0, y, s, col); txt(x, t, l0 + q + 6, y, { s, w: 800, c: hot ? LT : '#fff' }); });
  }
  /* a label w by h with its middle at c: is it inside a panel W by H, off every line and off every other label? */
  const free = (w, h, [a, b], segs, boxes, W, H) => { const l = a - w / 2 - 4, r = a + w / 2 + 4, t = b - h / 2 - 1, u = b + h / 2 + 1; return l > 1 && r < W - 1 && t > 1 && u < H - 1 && !boxes.some(q => q[0] < r && q[2] > l && q[1] < u && q[3] > t) && !segs.some(([p, q]) => { for (let i = 0; i <= 60; i++) { const x = mix(p[0], q[0], i / 60), y = mix(p[1], q[1], i / 60); if (x > l && x < r && y > t && y < u) return true; } return false; }); };
  /* the triangle takes the most room that still leaves every label its place on the outer side of its arrow. Kept for the round, since only the panel's size can change it */
  function drawn(x, w, h, nar, r) {
    const { V: A, legs } = LV[r.n].shape(r), all = A.flatMap(q => [q[0], q[1]]), xs = all.map(q => q[0]), ys = all.map(q => q[1]), X0 = Math.min(...xs), X1 = Math.max(...xs), Y0 = Math.min(...ys), Y1 = Math.max(...ys), big = nar ? 13 : 15.5; let best = null;
    for (const min of nar ? [12, 11, 10, 9] : [14, 12.5, 11, 9, 8]) for (let m = 0; m <= 60; m += 6) for (const sx of [0, -10, 10, -20, 20]) {
      const px = (nar ? 24 : 34) + m, py = (nar ? 13 : 20) + m * 0.25, k = Math.min((w - 2 * px) / Math.max(1e-6, X1 - X0), (h - 2 * py) / Math.max(1e-6, Y1 - Y0)); if (k <= 0) continue;
      const ox = (w - (X1 - X0) * k) / 2 + sx, oy = (h + (Y1 - Y0) * k) / 2, P = q => [ox + (q[0] - X0) * k, oy - (q[1] - Y0) * k], mid = [0, 1].map(i => A.reduce((n, z) => n + P(mul(add(z[0], z[1]), 0.5))[i], 0) / 3), segs = A.map(([p, q]) => [P(p), P(q)]), boxes = [], out = [], [p0, p1] = legs, c0 = P([p1[0], p0[1]]); if (!nar && min > 8) segs.push([P(p0), c0], [c0, P(p1)]);
      for (const [p, q, col, words] of A) {
        const e = list(words), c = P(p), d = P(q), l = Math.hypot(d[0] - c[0], d[1] - c[1]) || 1, n = [(d[1] - c[1]) / l, -(d[0] - c[0]) / l]; let hit = null;
        for (let s = big; s >= min && !hit; s -= 1) { const z = eqn(x, e, 0, 0, s, '#fff', false), hh = s * (e.some(v => v && v.n) ? 1.5 : 1.15); for (const g of [13, 17, 22]) { for (const t of [0.5, 0.62, 0.38, 0.75, 0.25]) { const o = [mix(c[0], d[0], t), mix(c[1], d[1], t)], f0 = (o[0] - mid[0]) * n[0] + (o[1] - mid[1]) * n[1] >= 0 ? 1 : -1, v = [o[0] + f0 * n[0] * (g + Math.abs(n[0]) * z / 2), o[1] + f0 * n[1] * (g + 1)]; if (free(z, hh, v, segs, boxes, w, h)) { hit = { e, s, z, col, x: v[0], y: v[1], box: [v[0] - z / 2 - 2, v[1] - hh / 2, v[0] + z / 2 + 2, v[1] + hh / 2] }; break; } } if (hit) break; } }
        if (hit) { boxes.push(hit.box); out.push(hit); }
      }
      if (!best || out.length > best.out.length) best = { P, out, legs: [P(p0), c0, P(p1)], A }; if (out.length === A.length) return best;
    }
    return best;
  }
  function diagram(x, a, b, w, h, nar, r, won) {
    const key = [w, h, nar].join(); if (!r.fig || r.fig.key !== key) { r.fig = drawn(x, w, h, nar, r); r.fig.key = key; } const F = r.fig, Q = q => [q[0] + a, q[1] + b]; if (won) line(x, F.legs.map(Q), OR, 1.6, [4, 4]);
    for (const [p, q, col] of F.A) { const c = Q(F.P(p)), d = Q(F.P(q)); if (col === CY && !won) line(x, [c, d], CY, 2.4, [6, 6]); else Kit.arrow(x, ...c, ...d, col, nar ? 2.6 : 3.4); }
    for (const l of F.out) eqn(x, l.e, a + l.x - l.z / 2, b + l.y, l.s, l.col === CY ? LT : YE);
  }
  /* on a phone the drawing has the panel to itself until the answer is right. Then the lines take its place, long ones in two rows */
  function side(x, a, b, w, h, nar) {
    const r = G.r, p = own(), won = G.st === 'over' && G.won, L = won ? p.lines(r, nar) : p.hint, W = (q, z) => eqn(x, q, 0, 0, z, '#fff', false), show = i => won ? reduce ? 1 : soft(at(G.end, 0.3 + i * 0.4, 0.7 + i * 0.4)) : 1;
    if (nar) {
      if (!won) { diagram(x, a, b, w, h - 32, nar, r, won); let z = 14; while (z > 9 && W(L[0], z) > w - 14) z -= 0.5; return eqn(x, L[0], a + (w - W(L[0], z)) / 2, b + h - (L[0].some(e => e.n && !e.s) ? 20 : 17), z, '#fff'); }
      const rows = []; L.forEach((q, i) => { const e = q[q.length - 1], k = typeof e === 'string' ? e.lastIndexOf(' = ') : -1; if (W(q, 12.5) > w - 14 && k > 0) rows.push([[...q.slice(0, -1), e.slice(0, k)], i, 0], [[e.slice(k + 1)], i, 14]); else rows.push([q, i, 0]); });
      const dy = Math.min(24, (h - 8) / rows.length); rows.forEach(([q, i, dx], n) => { let z = 14; while (z > 9 && W(q, z) > w - 14 - dx) z -= 0.5; x.save(); x.globalAlpha = show(i); eqn(x, q, a + 7 + dx, b + h / 2 + (n - (rows.length - 1) / 2) * dy, z, (L.length > 3 ? i > 2 : i === 2) ? LT : '#fff'); x.restore(); }); return;
    }
    diagram(x, a, b, w * 0.46, h, nar, r, won); const X0 = a + w * 0.48, X1 = a + w - 8; let z = 16.5; while (z > 8.5 && Math.max(...L.map(q => W(q, z))) > X1 - X0) z -= 0.5;
    const tall = L.some(q => q.some(e => e && e.n && !e.s)); L.forEach((q, i) => { x.save(); x.globalAlpha = show(i); eqn(x, q, X0, b + h * [tall ? 0.25 : 0.26, 0.53, 0.77][i], z, won && i === 2 ? LT : '#fff'); x.restore(); });
  }

  function draw(d, now) {
    if (!G.r) start(G.n); const q0 = fit($('view'), 0.66, 1, 590), { x, W, H } = q0, flat = H < 340 && W > 1.6 * H /* a phone on its side: the values and the drawing stand beside the map */, nar = q0.nar || flat, MW = flat ? Math.round(W * 0.6) : W, strip = nar ? 40 : 38, low = flat ? 0 : nar ? clamp(H * 0.42, 150, 190) : clamp(H * 0.35, 160, 205), sh = H - strip - low, m = nar ? 6 : 10;
    if (G.st === 'fly') { G.t += d; const p = own(), r = G.r, T = p.T(r, G.val), t = T * Math.min(1, G.t / G.film), { P, z } = view(MW, strip, sh, nar), q = P(p.fly(r, G.val, t, T)); if (q[0] < 4 || q[0] > MW - 4 || q[1] < strip + 4 || q[1] > strip + sh - 2) { G.gone = { t, p: [clamp(q[0], 10, MW - 10), clamp(q[1], strip + 10, strip + sh - 10)] }; if (wins(r, G.val)) G.gone = null; else verdict(); } if (G.st === 'fly' && G.t >= G.film) verdict(); } else if (G.st === 'over') G.end += d; if (reduce && G.st === 'over' && G.end > 0) G.end = Math.max(G.end, 60);
    sounds(); x.fillStyle = '#0b1322'; x.fillRect(0, 0, W, H); scene(x, MW, strip, sh, nar, now); Game.banner(x, W, nar, strip); const y = strip + sh; line(x, flat ? [[MW, strip], [MW, H]] : [[0, y], [W, y]], INK, 3);
    if (flat) { const a = MW + 5, w = W - MW - 10, h1 = Math.round(clamp(own().rows(G.r).length * 16.5 + 7, 60, (sh - 15) * 0.5)), b = strip + 5; panel(x, a, b, w, h1); givens(x, a, b, w, h1, true); panel(x, a, b + h1 + 5, w, sh - 15 - h1); side(x, a, b + h1 + 5, w, sh - 15 - h1, true); } else { const gw = nar ? Math.round(W * 0.45) : Math.round(clamp(W * 0.32, 236, 310)), bx = m * 2 + gw, bw = W - gw - 3 * m, by = y + m, bh = low - 2 * m; panel(x, m, by, gw, bh); givens(x, m, by, gw, bh, nar); panel(x, bx, by, bw, bh); side(x, bx, by, bw, bh, nar); }
    const busy = G.st === 'fly', over = G.st === 'over', c = own().ctl; $('gso').textContent = f(+$('gs').value, c.u === 'm' ? 0 : c.u === 'm/s²' ? 2 : 1) + ' ' + c.u; $('gho').textContent = $('gh').value + '°'; for (const i of ['gs', 'gh']) $(i).disabled = busy || over; document.querySelectorAll('#gquad button').forEach(b => { b.disabled = busy || over; });
    $('ggo').disabled = $('gnew').disabled = busy; set($('ggo'), over ? G.won ? G.n === LV.length - 1 ? 'Start over' : 'Next level' : 'Try again' : own().btn); $('gnew').hidden = over && G.won; for (const i of ['ggo', 'gnew']) $(i).style.visibility = playing() ? 'hidden' : ''; document.querySelectorAll('#gseg button').forEach(b => { b.disabled = busy; });
  }
  function sounds() {
    const e = G.end; if (G.st === 'fly') { Sfx.hold('blades', 0.5, 1.5); if (G.n === 1 || G.n === 2) Sfx.hold('car', 0.35, 1); return; } if (G.st !== 'over') return;
    if (G.won) { if (e < 1.6) Sfx.hold('blades', 0.4 * (1 - e / 1.6), 1.5); Sfx.soon('ok', 'ding', 0.3 - e, { k: 0.7 }); if (G.n === 5) Sfx.soon('honk', 'honk', 0.5 - e, { k: 0.7 }); if (G.n === LV.length - 1 && e > MAP) CafeEnds.sounds(true, e - MAP); return; } if (!G.cups) return CafeEnds.sounds(false, e - 1); Detour.sounds(joke() === 'lunch' ? 'lunch' : 'lawn', e - 1);
  }
  function setup() {
    Sfx.use('honk', 'blades', 'car', 'ding', 'sip', 'tink'); $('ggo').onclick = go; $('gnew').onclick = () => { Sfx.cut(); start(G.n); }; document.querySelectorAll('#gseg button').forEach(b => { b.onclick = () => start(+b.dataset.v); }); document.querySelectorAll('#gquad button').forEach((b, i) => { b.onclick = () => quad(i); });
    start(0); Game.setup({ canvas: 'view', aria: 'A town from above, with a café, roads, houses, Mr. Li’s red car and a drone with his coffee. Under the map are the values that are given and a drawing of the vectors, tip to tail.', draw, leave() { Sfx.cut(); if (G.st !== 'set') G.cups ? ready() : start(G.n); } });
  }
  return { G, LV, setup, start, go, ready, deal, wins, gap, val, quad, playing, dir };
})();
