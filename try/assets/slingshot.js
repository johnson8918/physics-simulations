/* The physics of Slingshot to Mars (sph4u/orbits-and-energy.html, SPH4U Chapter 6). No drawing in here, so it can be tested alone. Units: km, km/s, s, and GM in km³/s².

   Each leg is a problem that energy conservation and the circular orbit speed solve:
     0  leave Earth      ½v² − GM/r = ½v_f²                                        student sets v, the speed after the boost
     1  around Venus     ½v² − GM/r = ½v_f², solved for r                           student sets the closest altitude h = r − R. A closer pass bends the path more
     2  past Earth       far away, the speed measured from the planet is the same before and after. Turned to Earth's way: v = V + u        student sets u and the side
     3  brake at Mars    Δv = √(v_f² + 2GM/r) − √(GM/r)                             student sets Δv
     4  timed laps       r from T = 2π√(r³/GM), then as in 3                        student sets h and Δv
   A path is a conic with the planet at its focus: closest distance q, speed there v, e = qv²/GM − 1. */
const Sling = (() => {
  const G = 6.67e-20, TAU = Math.PI * 2, EARTH = { n: 'Earth', M: 5.97e24, R: 6370, V: 29.8 }, VENUS = { n: 'Venus', M: 4.87e24, R: 6050 }, MARS = { n: 'Mars', M: 6.42e23, R: 3390 };
  for (const p of [EARTH, VENUS, MARS]) p.GM = G * p.M;
  const PLANET = [EARTH, VENUS, EARTH, MARS, MARS], DEG = 180 / Math.PI;
  /* the conic: q closest distance, v speed there */
  const conic = (GM, q, v) => { const e = q * v * v / GM - 1, p = q * (1 + e); return { GM, q, v, e, p, far2: v * v - 2 * GM / q, at: r => Math.acos(Math.max(-1, Math.min(1, (p / r - 1) / e))), reaches: r => e >= 1 || p / (1 - e) >= r, out: e > 1 ? Math.acos(-1 / e) : Math.PI, bend: e > 1 ? 2 * Math.asin(1 / e) : Math.PI }; };
  /* a state on it: nu the angle from the closest point, w the direction of the closest point, s = 1 for anticlockwise */
  const state = (c, nu, w, s) => { const r = c.p / (1 + c.e * Math.cos(nu)), a = w + s * nu, k = Math.sqrt(c.GM / c.p), vr = k * c.e * Math.sin(nu), vt = k * (1 + c.e * Math.cos(nu)) * s; return { p: [r * Math.cos(a), r * Math.sin(a)], v: [vr * Math.cos(a) - vt * Math.sin(a), vr * Math.sin(a) + vt * Math.cos(a)] }; };
  /* velocity Verlet: the energy stays put */
  const step = (o, GM, h) => { const acc = () => { const r = Math.hypot(...o.p), k = -GM / (r * r * r); return [k * o.p[0], k * o.p[1]]; }; let a = acc(); o.v[0] += a[0] * h / 2; o.v[1] += a[1] * h / 2; o.p[0] += o.v[0] * h; o.p[1] += o.v[1] * h; a = acc(); o.v[0] += a[0] * h / 2; o.v[1] += a[1] * h / 2; };
  const vfar = (GM, r, u) => Math.sqrt(u * u + 2 * GM / r), vcirc = (GM, r) => Math.sqrt(GM / r), rlap = (GM, T) => Math.cbrt(GM * T * T / (4 * Math.PI ** 2));
  const GATE = 0.3, NEAR = 0.15, LANE = 0.06, TURN = 1.7, LOW = 200;

  /* the right answers of a deal */
  function answer(r) {
    const P = PLANET[r.n], GM = P.GM;
    if (r.n === 0) return { a: vfar(GM, P.R + r.h, r.u) };
    if (r.n === 1) return { h: 2 * GM / (r.vq * r.vq - r.u * r.u) - P.R };
    if (r.n === 2) return { a: r.need - P.V, side: 'back' };
    if (r.n === 3) return { d: vfar(GM, P.R + r.h, r.u) - vcirc(GM, P.R + r.h) };
    const q = rlap(GM, r.T * 3600); return { h: q - P.R, d: vfar(GM, q, r.u) - vcirc(GM, q) };
  }
  /* what happens with the student's numbers s = { a, h, d, side }. k: 'win' or what went wrong */
  function fly(r, s) {
    const P = PLANET[r.n], GM = P.GM;
    if (r.n === 0) { const q = P.R + r.h, c = conic(GM, q, s.a), f = c.far2 > -1e-6 ? Math.sqrt(Math.max(0, c.far2)) : -1; return { c, far: f, k: s.a < vcirc(GM, q) ? 'fall' : f < 0 ? 'back' : f < r.u - GATE - 1e-9 ? 'slow' : f > r.u + GATE + 1e-9 ? 'fast' : 'win' }; }
    if (r.n === 1) { const q = P.R + s.h, c = conic(GM, q, vfar(GM, q, r.u)), t = conic(GM, P.R + answer(r).h, r.vq).bend, off = (c.bend - t) * DEG; return { c, off, bend: c.bend * DEG, want: t * DEG, k: Math.abs(off) <= TURN + 1e-9 ? 'win' : off > 0 ? 'close' : 'wide' }; }
    if (r.n === 2) { const q = Math.max(P.R + LOW, (Math.SQRT2 - 1) * GM / (s.a * s.a)), c = conic(GM, q, vfar(GM, q, s.a)), w = c.bend, z = s.side === 'back' ? 1 : -1, v = [P.V + z * s.a * Math.sin(w), -s.a * Math.cos(w)], f = Math.hypot(...v); return { c, v, far: f, in: Math.hypot(P.V, s.a), k: z < 0 ? 'front' : f < r.need - NEAR - 1e-9 ? 'slow' : f > r.need + NEAR + 1e-9 ? 'fast' : 'win' }; }
    const h = r.n === 3 ? r.h : s.h, q = P.R + h, vq = vfar(GM, q, r.u), c = conic(GM, q, vq), v = vq - s.d, b = conic(GM, q, Math.max(0.01, v)), vc = vcirc(GM, q);
    /* after the burn q is the closest point if v > v_c, or the farthest if v < v_c */
    const other = v >= vc ? (b.e >= 1 ? Infinity : b.p / (1 - b.e)) : (() => { const E = v * v / 2 - GM / q, a = -GM / (2 * E); return 2 * a - q; })();
    const T = other < Infinity && other > 0 ? TAU * Math.sqrt(((q + other) / 2) ** 3 / GM) / 3600 : Infinity;
    let k = other === Infinity ? 'gone' : other > q * (1 + LANE) ? 'high' : other < P.R ? 'crash' : other < q * (1 - LANE) ? 'low' : 'win'; if (k === 'win' && r.n === 4 && Math.abs(T / r.T - 1) > 0.03) k = T > r.T ? 'late' : 'early';
    return { c, v, vq, vc, other, T, k };
  }
  /* answers that common mistakes give: [what, the student's numbers] */
  function slips(r) {
    const P = PLANET[r.n], GM = P.GM, R = P.R, A = answer(r), o = [];
    if (r.n === 0) { const q = R + r.h; o.push(['escape', { a: Math.sqrt(2 * GM / q) }], ['add', { a: Math.sqrt(2 * GM / q) + r.u }], ['circle', { a: vcirc(GM, q) }], ['surface', { a: vfar(GM, R, r.u) }], ['half', { a: vfar(GM / 2, q, r.u) }]); }
    if (r.n === 1) { const w = r.vq ** 2 - r.u ** 2; o.push(['centre', { h: 2 * GM / w }], ['half', { h: GM / w - R }], ['rest', { h: 2 * GM / r.vq ** 2 - R }], ['diff', { h: 2 * GM / (r.vq - r.u) ** 2 - R }]); }
    if (r.n === 2) o.push(['front', { a: r.need - P.V, side: 'front' }], ['twice', { a: (r.need - P.V) / 2, side: 'back' }], ['pyth', { a: Math.sqrt(r.need ** 2 - P.V ** 2), side: 'back' }]);
    if (r.n > 2) { const B = r.n === 3 ? R + r.h : R + A.h, v = vfar(GM, B, r.u), c = vcirc(GM, B), h = r.n === 3 ? {} : { h: A.h }; o.push(['nofall', { ...h, d: Math.abs(r.u - c) }], ['whole', { ...h, d: v }], ['esc', { ...h, d: v - Math.SQRT2 * c }], ['tospeed', { ...h, d: c }]); if (r.n === 3) o.push(['surface', { d: vfar(GM, R, r.u) - vcirc(GM, R) }]); else o.push(['centre', { h: A.h + R, d: A.d }], ['centre', { h: A.h + R, d: vfar(GM, B + R, r.u) - vcirc(GM, B + R) }]); }
    return o.filter(([, s]) => (s.h === undefined || s.h > 0) && (s.d === undefined || s.d > 0));
  }
  const R3 = v => +(+v).toPrecision(3), R3all = s => { const o = { ...s }; for (const k of ['a', 'h', 'd']) if (o[k] !== undefined) o[k] = R3(o[k]); return o; };
  /* new numbers for leg n. rnd(a, b, step) */
  function deal(n, rnd, old) {
    for (let i = 0; i < 4000; i++) {
      const P = PLANET[n], r = { n }; if (n === 0) { r.h = rnd(300, 1500, 100); r.u = rnd(2.6, 4.2, 0.1); }
      if (n === 1) { r.u = rnd(3, 5, 0.1); const q = P.R + rnd(1500, 9000, 50); r.vq = +vfar(P.GM, q, r.u).toFixed(2); const b = conic(P.GM, q, r.vq).bend * DEG; if (b < 62 || b > 100 || q > 2.6 * P.R) continue; }
      if (n === 2) r.need = rnd(33.2, 34.6, 0.1);
      if (n === 3) { r.u = rnd(2.4, 3.6, 0.1); r.h = rnd(500, 3000, 100); }
      if (n === 4) { r.u = rnd(2.4, 3.6, 0.1); r.T = rnd(3, 8, 0.1); }
      const A = answer(r); if (fly(r, A).k !== 'win' || fly(r, R3all(A)).k !== 'win') continue;
      if (slips(r).some(([, s]) => fly(r, { side: 'back', ...s }).k === 'win' || fly(r, { side: 'back', ...R3all(s) }).k === 'win')) continue;
      if (old && old.n === n && fly(r, answer(old)).k === 'win') continue; return r;
    }
    throw Error('no deal ' + n);
  }
  return { G, EARTH, VENUS, MARS, PLANET, conic, state, step, vfar, vcirc, rlap, answer, fly, slips, deal, GATE, NEAR, LANE, LOW, TURN, R3all };
})();
/* Slingshot to Mars: the game on sph4u/orbits-and-energy.html. Load after kit.js, scenery.js, people.js, sound.js, game.js, space.js, ink.js. The physics is in Sling, above.
   The probe is a coffee cup with solar wings. Mr. Li waits for it on Mars and follows it on a video call. Flights are real: small time steps with the planet's gravity only. */
const Slingshot = (() => {
  const { $, f, clamp, mix, fit, txt, width, set, unit, TAU, reduce, rr } = Kit, { poly, line, box, oval, INK, soft, rand } = Ink, YE = '#ffd60a', GN = '#3ddc84', OR = '#ff9f43', RD = '#ff5a6a', CY = '#7cc8ff';
  const G = { n: 0, r: null, st: 'set', ph: '', t: 0, end: 0, p: null, v: null, trail: [], past: null, F: null, won: false, sc: 0, mood: 'wait', mt: 0, turned: 0, fin: 0 };
  const km = v => (Math.round(v / 10) * 10).toLocaleString('en-CA'), kms = v => f(v, 1);

  /* ---------- the words */
  const HEAD = ['leave Earth for Venus', 'let Venus bend the path', 'steal some speed from Earth', 'brake into orbit around Mars', 'deliver the coffee on time'];
  const NOTE = [
    r => `Mr. Li is on Mars, and he left his coffee on Earth. The probe circles Earth ${unit(km(r.h), 'km')} up with a fresh cup. One short boost sends it away, and Earth’s gravity slows it down as it climbs. It must still be moving at ${unit(kms(r.u), 'km/s')} when it is very far from Earth.`,
    r => `The probe falls toward Venus. It was moving at ${unit(kms(r.u), 'km/s')} when it was very far away. To bend its path just enough to reach Earth again, it must be moving at ${unit(f(r.vq, 2), 'km/s')} at its closest point. How high above Venus should that point be?`,
    r => `Earth moves around the Sun at ${unit('29.8', 'km/s')} [right]. The probe comes down across Earth’s path, and Earth’s gravity turns it by 90°. To reach Mars it must leave at ${unit(kms(r.need), 'km/s')}, measured from the Sun. How fast should it come in, measured from Earth, and on which side should it pass?`,
    r => `The probe falls toward Mars. It was moving at ${unit(kms(r.u), 'km/s')} when it was very far away. At its closest point, ${unit(km(r.h), 'km')} up, the engine fires and slows it down. How much speed must it lose to stay in the green lane?`,
    r => `The lander can only drop the coffee if one lap around Mars takes ${unit(f(r.T, 1), 'h')}. The probe was moving at ${unit(kms(r.u), 'km/s')} when it was very far away. Choose how high its closest point is, and how much speed the engine takes away there.`];
  const YES = [F => `Off to Venus, with ${f(F.far, 1)} km/s to spare!`, () => 'Perfect bend! Next stop, Earth. Again.', F => `Free speed! ${f(F.far, 1)} km/s, and hardly any fuel used.`, () => 'In orbit around Mars! Mr. Li can almost smell it.', () => 'Special delivery! No lid can hold it now.'];
  const HINT = { escape: 'Escape speed leaves nothing over.', add: 'Do speeds add up, or energies?', surface: 'Did you count the altitude in r?', centre: 'Is that from the centre or from the ground?', half: 'Check the ½ in ½mv².', rest: 'It was already moving far away.', diff: 'Square each speed first.', nofall: 'It speeds up as it falls toward Mars.', whole: 'It shouldn’t stop, only slow down.', esc: 'That leaves it at escape speed.', tospeed: 'Is that the speed to lose, or to keep?', circle: 'That only keeps it in orbit.', pyth: 'At the end, both velocities point the same way.' };
  const NO = {
    fall: () => 'Too slow! It can’t even stay in orbit.', back: () => 'Too slow! Earth pulled it back.', close: () => 'Too close! Venus bent the path too much.', wide: () => 'Too high! Venus bent the path too little.', front: F => `Only ${f(F.far, 1)} km/s! Earth stole speed instead.`,
    gone: () => 'Goodbye, coffee! It was too fast for any orbit.', high: F => `Still too fast! The orbit climbs to ${km(F.other - Sling.MARS.R)} km up.`, low: F => `Too slow now! The orbit dips to ${km(F.other - Sling.MARS.R)} km up.`, crash: () => 'Too slow now! The coffee is part of Mars.', late: F => `A fine circle, but one lap takes ${f(F.T, 1)} h.`, early: F => `A fine circle, but one lap takes ${f(F.T, 1)} h.` };
  const missed = F => F.k === 'slow' || F.k === 'fast' ? G.n === 0 ? `Missed Venus! ${F.k === 'slow' ? 'Only' : 'Still'} ${f(F.far, 1)} km/s far from Earth.` : `Too ${F.k} for Mars! It left at ${f(F.far, 1)} km/s from the Sun.` : NO[F.k](F);

  /* ---------- the controls: which ones this leg uses */
  const USE = [['ga'], ['gh'], ['ga', 'gside'], ['gd'], ['gh', 'gd']], AL = ['Speed after the boost <i>v</i>', '', 'Speed from Earth <i>u</i>'], RANGE = [[7, 14, 0.02, 7], null, [1, 8, 0.05, 2]];
  const input = () => ({ a: +$('ga').value, h: +$('gh').value, d: +$('gd').value, side: G.side });
  /* the two sides of Earth stand on the picture (onpic.js): a small Earth on its way to the right, and the probe's way down on one side of it. Both alike */
  const WAY = d => `<svg viewBox="0 0 34 34" aria-hidden="true"><g transform="translate(${17 - d * 5} 17)"><circle r="9" fill="#2f8fe0" stroke="#0b1020" stroke-width="1.600"/><path d="M-6-3q2.500-4.500 7.500-2.500-.500 4.500-3.500 5t-4-2.500zM1 3.500q4.500-2.500 5.500 0-1.500 4-4.500 4z" fill="#4fbf67"/></g><path d="M${17 + d * 12} 3V25" stroke="#0b1020" stroke-width="5" stroke-linecap="round"/><path d="M${17 + d * 12} 3V25" stroke="#ffb46a" stroke-width="2.600" stroke-linecap="round" stroke-dasharray="1.500 4.500"/><path d="M${17 + d * 12 - 4.500} 24.500h9L${17 + d * 12} 32z" fill="#ffb46a" stroke="#0b1020" stroke-width="1.300" stroke-linejoin="round"/></svg>`; let pick = () => {};
  function side(v) { G.side = v; $('gside').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); }
  function ready() { Object.assign(G, { st: 'set', ph: '', t: 0, end: 0, trail: [], F: null, won: false, turned: 0, burn: 0, th: 0, b0: null, fin: 0 }); mood('wait'); Sfx.cut(); $('ggo').disabled = false; $('ggo').textContent = ['Boost!', 'Send it', 'Send it', 'Send it', 'Send it'][G.n]; Game.say(`Leg ${G.n + 1} of 5: ${HEAD[G.n]}`); }
  const mood = m => { if (G.mood !== m) { G.mood = m; G.mt = 0; } };
  function start(n) {
    const old = G.r; G.st = 'set'; G.trail = []; G.n = n; G.r = Sling.deal(n, Game.rnd, old); G.past = null; G.sc = 0; G.orb = 0; const r = G.r;
    document.querySelectorAll('#gseg button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.v === n));
    for (const id of ['ga', 'gh', 'gd', 'gside']) { const e = $(id), c = e.closest('.ctl'); if (c) c.hidden = !USE[n].includes(id); }
    if (RANGE[n]) { const [lo, hi, st, v] = RANGE[n], e = $('ga'); e.min = lo; e.max = hi; e.step = st; $('gal').innerHTML = AL[n]; Game.set('ga', v); }
    Game.set('gh', 500); Game.set('gd', 0.1); side(''); set($('gnote'), NOTE[n](r)); tiles(); ready();
  }
  function tiles() {
    const r = G.r, P = Sling.PLANET[r.n], M = e => { const [a, b] = P.M.toExponential(2).split('e+'); return `${a} × 10<sup>${b}</sup>&nbsp;kg`; }, q = [];
    if (r.n === 0) q.push(['Altitude of its orbit', unit(km(r.h), 'km')], ['Speed needed far away', unit(kms(r.u), 'km/s')]);
    if (r.n === 1) q.push(['Speed far from Venus', unit(kms(r.u), 'km/s')], ['Speed at the closest point', unit(f(r.vq, 2), 'km/s')]);
    if (r.n === 2) q.push(['Earth around the Sun', '29.8&nbsp;km/s [right]'], ['Needed, from the Sun', unit(kms(r.need), 'km/s')]);
    if (r.n === 3) q.push(['Altitude of the lane', unit(km(r.h), 'km')], ['Speed far from Mars', unit(kms(r.u), 'km/s')]);
    if (r.n === 4) q.push(['Time for one lap', unit(f(r.T, 1), 'h')], ['Speed far from Mars', unit(kms(r.u), 'km/s')]);
    if (r.n !== 2) q.push([`Mass of ${P.n}`, M()], [`Radius of ${P.n}`, unit(km(P.R), 'km')]);
    const h = '<div class="tiles">' + q.map(([k, v]) => `<div class="tile"><span>${k}</span><b>${v}</b></div>`).join('') + '</div>', el = $('gout'); if (el._h !== h) { el._h = h; el.innerHTML = h; }
  }
  function go() {
    if (G.st === 'fly') return; if (G.st === 'over') { if (G.won) return start((G.n + 1) % 5); if (G.trail.length > 2) G.past = G.trail; return ready(); }
    if (G.n === 2 && !G.side) return Game.no('Pick a side on the picture first: behind Earth or in front of it.', 'Pick a side');
    const F = G.F = Sling.fly(G.r, input()), P = Sling.PLANET[G.n]; G.st = 'fly'; G.t = 0; G.trail = []; G.burn = 0; G.th = 0; G.b0 = null; $('ggo').disabled = true; Game.say(''); mood('watch'); G.geo = plan(F);
    if (G.n === 0) { /* the launch: the engine lights at once, and all the way round to the closest point of its path the probe speeds up, from the speed of its orbit to the speed after the boost. There the engine is off, and it coasts */
      const d = (G.geo.w - G.orb) % TAU; G.ph = 'wait'; G.way = launch((d + TAU) % TAU, reduce ? 1 : F.c.v / Sling.vcirc(P.GM, F.c.q), G.past ? 1.3 : 2); G.way.a = G.orb; G.burn = -G.way.T; }
    else { G.ph = 'in'; const g = G.geo, s = Sling.state(F.c, -F.c.at(g.r0), g.w, g.s); G.p = s.p; G.v = s.v; G.rate = g.time / 2.1; if (G.n > 2) G.x = 1 / clamp(F.c.v * G.rate * Sling.vcirc(P.GM, F.c.q) * 6 / (Math.max(0.01, F.v) * TAU * F.c.q), 0.25, 3); G.it = 0; G.tk = 0; G.burn = G.n > 2 ? -9 : 9; /* it sets off from where it was parked, and slides onto its path */ G.off = G.park ? [(G.park[0] - cx) / G.sc - s.p[0], (cy - G.park[1]) / G.sc - s.p[1]] : [0, 0]; if (G.n > 2) for (let i = 16; i > 0; i--) G.trail.push(Sling.state(F.c, -F.c.at(g.r0 * (1 + i * 0.12)), g.w, g.s).p.map((v, j) => v + G.off[j])); /* the path before it comes into the picture, for when the view gets wider */ }
  }
  /* directions of the flight. w: the closest point, s: 1 anticlockwise. r0: where it comes into the picture, time: seconds from there to the closest point */
  function plan(F) {
    const r = G.r, P = Sling.PLANET[r.n], A = Sling.answer(r), g = { s: 1, w: -Math.PI / 2 };
    if (r.n === 0) { const c = Sling.conic(P.GM, P.R + r.h, A.a); g.w = 0.36 - c.out; return g; }
    if (r.n === 1) { const c = Sling.conic(P.GM, P.R + A.h, r.vq); /* it always comes in from the same direction, and a stronger pull turns the closest point */ g.w = F ? -Math.PI / 2 + (F.c.out - c.out) : -Math.PI / 2; g.want = c; }
    if (r.n === 2) { const back = (F ? G.side : 'back') === 'back'; g.s = back ? 1 : -1; const o = F ? F.c.out : 0; g.w = back ? Math.PI / 2 + o : Math.PI / 2 - o; }
    g.r0 = G.far || 8 * P.R;
    if (F) { g.r0 = Math.max(g.r0, F.c.q * 1.02); const nu = F.c.at(g.r0), c = F.c; let t = 0; for (let i = 0; i < 400; i++) { const a = nu * (i + 0.5) / 400, q = c.p / (1 + c.e * Math.cos(a)); t += q * q / Math.sqrt(c.GM * c.p) * nu / 400; } g.time = t; }
    return g;
  }
  function finish() {
    if (G.st !== 'fly') return; const F = G.F, won = G.won = F.k === 'win'; G.st = 'over'; G.end = 0; Game.done(won); $('ggo').disabled = false; $('ggo').textContent = won ? G.n === 4 ? 'New trip' : 'Next level' : 'Try again';
    if (won) Sfx.play('claps', { gain: 0.7 }); mood(won ? G.n === 4 ? 'final' : 'win' : 'miss'); if (won && G.n === 4) window.Over && Over.end({ won, after: 9.6 });
    const I = Sling.R3all(input()), slip = !won && Sling.slips(G.r).find(([, s]) => ['a', 'h', 'd'].every(k => s[k] === undefined || !USE[G.n].includes('g' + k) || Math.abs(s[k] / I[k] - 1) < 0.006) && (!s.side || s.side === G.side)); let t = won ? YES[G.n](F) : missed(F);
    if (slip && HINT[slip[0]]) t += ' ' + HINT[slip[0]]; Game.say(t, won ? 'win' : 'miss');
  }

  /* where the cup waits before legs 2 to 5: on the path that it will fly with the present numbers, just inside the picture. [x, y, its angle on the screen, its distance from the planet] */
  function parked() {
    const F = Sling.fly(G.r, { ...input(), side: G.side || 'back' }), g = plan(F), nar = G.view.nar, X = nar ? 34 : 56, Y = G.n === 2 ? nar ? 70 : 78 : nar ? 98 : 100, top = G.view.H - (nar ? 104 : 184) * 0.7 - (nar ? 26 : 40), inside = d => { const [a, b] = S(Sling.state(F.c, -F.c.at(d), g.w, g.s).p); return b > Y && (G.n === 2 || a > (b > top ? nar ? 146 : 240 : X)); }; let lo = F.c.q * 80; while (lo > F.c.q * 1.05 && !inside(lo)) lo /= 1.03; for (let i = 0; i < 16 && inside(lo * 1.002); i++) lo *= 1.002;
    const o = Sling.state(F.c, -F.c.at(lo), g.w, g.s), [a, b] = S(o.p); return [G.n === 2 && !G.side ? cx : a, b, G.n === 2 && !G.side ? Math.PI / 2 : Math.atan2(-o.v[1], o.v[0]), lo];
  }

  /* ---------- the flight */
  /* Leg 1, the launch. u: 0 to 1, how much of the burn is over. up: how much of the new speed it has by then, slowly at first. It goes round at 2 pi / 5 a second times m, for a probe at the speed of its orbit: m starts at the pace of the waiting picture and rises to M.
     d: how far round it is to the closest point, k: the new speed / the speed of the orbit, T: seconds. Far to go: a faster clock first, then a longer burn. Close by: a shorter burn, or once more round */
  const LEAD = 0.5, up = u => soft(clamp(u, 0, 1) ** 1.4), pace = (o, u) => mix(5 / 9, o.M, soft(u / 0.6)) * mix(1, o.k, up(u)), round = (o, u) => { let s = 0; for (let i = 0; i < 48; i++) s += pace(o, u * (i + 0.5) / 48); return s * u / 48 * o.T * TAU / 5; };
  function launch(d, k, T) { const o = { k, T, t: 0, M: 0 }, a = round(o, 1), b = round({ ...o, M: 1 }, 1) - a; const at = M => { o.M = M; o.T = T * d / (a + M * b); }; o.M = (d - a) / b; if (o.M < 0.9) at(0.9); if (o.T < 0.75 * T) { d += TAU; o.T = T; o.M = (d - a) / b; } if (o.M > 1.8) at(1.8); return o; }
  /* the push of the engine, 0 to 1, for the flame and the sound. Leg 1: a small flame at once, then it grows, and it is out when the speed is there. Legs 4 and 5: up and down again, half a second before and after the closest point; eased(): how much of the change of speed the picture shows by then */
  const push = (o, u) => { const s = u ** 1.4; return Math.max(0.3 * clamp(o.t / 0.3, 0, 1) * clamp((1 - u) / 0.12, 0, 1), 6 * s * (1 - s) * 1.4 * u ** 0.4 / 1.75); }, part = () => G.b0 === null ? 0 : reduce ? +(G.burn >= 0) : clamp((G.burn - G.b0) / (0.5 - G.b0), 0, 1), eased = () => soft(part());
  /* where the picture shows it: at first it still slides from the place where it was parked onto its path */
  const at = () => { const k = G.ph === 'in' && G.off ? 1 - soft(G.it / 1.4) : 0; return k ? [G.p[0] + G.off[0] * k, G.p[1] + G.off[1] * k] : G.p; };
  /* the picture shows that this try is lost: Try again comes up at once, and the flight goes on behind it (Johnson, Dec 28). It counts and says the same as at the end of the flight, once.
     Legs 1 and 2: it is farther out than the gate, and beside it. Leg 3: it flies away to the left, or it is past the gate or clearly goes by beside it. Legs 4 and 5: it is clearly outside or inside the lane, or the clock has run past the lap that he needs. An orbit that leaves the lane only a little is seen half a lap later, and a fall when it hits the ground */
  function lost() {
    const r = G.r, F = G.F, d = Math.hypot(...G.p); if (F.k === 'win' || G.ph !== 'out') return false; const [px, py] = S(G.p), q = G.gate;
    if (G.n < 2) return !!q && /slow|fast|close|wide/.test(F.k) && d * G.sc > Math.hypot(q[0] - q[3] * Math.cos(q[2]) - cx, q[1] - q[3] * Math.sin(q[2]) - cy) + 6;
    if (G.n === 2) return F.k === 'front' ? G.v[0] < 0 && px < cx - Math.max(1.3 * Sling.EARTH.R * G.sc, 34) : (() => { /* past the gate, or halfway there and on a line that goes by outside its posts */ if (!q) return false; const X = q[0] - q[3]; return px > X + 6 || px > (cx + X) / 2 && G.v[0] > 0 && Math.abs(py - G.v[1] / G.v[0] * (X - px) - q[1]) > (G.view.nar ? 17 : 24) + 14; })();
    if (F.k === 'gone' || F.k === 'high') return d > F.c.q * 1.16; if (F.k === 'low') return d < F.c.q * 0.86; return F.k === 'late' && F.T * G.t / 6 > r.T * 1.03;
  }
  function run(dt) {
    const r = G.r, P = Sling.PLANET[r.n], GM = P.GM, F = G.F, g = G.geo, far = Math.hypot(G.view.W, G.view.H) / G.sc; if (G.ph !== 'out') G.t += dt;
    const adv = h => { const n = 60; for (let i = 0; i < n; i++) { Sling.step(G, GM, h / n); const d = Math.hypot(...G.p); if (d < P.R) { G.p = G.p.map(v => v * P.R / d); return 'hit'; } } return ''; };
    const mark = () => { const l = G.trail[G.trail.length - 1], p = at(); if (!l || Math.hypot(p[0] - l[0], p[1] - l[1]) > 2.4 / G.sc) if (G.trail.length < 2600) G.trail.push([...p]); };
    /* the engine starts a moment before the place of the boost and never holds the flight up. The clock of the flight changes gently, so that nothing jumps on the screen */
    const ignite = () => { if (G.n > 2 && G.b0 === null && G.burn >= -LEAD) { G.b0 = Math.min(G.burn, -0.02); Sfx.play('rocket', { k: 0.7 }); } }, brake = () => { const s = part(); G.th = reduce ? 0 : 4 * s * (1 - s); };
    const fire = (v0, w0, over) => { const q = F.c.q, v = G.n ? Math.max(0.01, F.v) : F.c.v, s = Sling.state(G.n ? Sling.conic(GM, q, v) : F.c, 0, g.w, g.s); G.p = s.p; G.v = s.v; G.ph = 'out'; G.t = 0; G.burn = 0; G.v0 = v0; if (!G.n) G.th = 0; G.trail.push([...G.p]); G.rate = TAU * q / Sling.vcirc(GM, q) / (G.n ? 6 : 5); G.m0 = clamp(v0 * w0 / (v * G.rate), 0.25, 3); if (over > 1e-4) run(over); };
    if (G.ph === 'wait') { const o = G.way, u0 = o.t / o.T; o.t += dt; const u = Math.min(1, o.t / o.T), q = F.c.q; G.burn = o.t - o.T; if (!reduce) { G.turned = o.k < 1 ? soft(o.t / 0.5) : 0; G.th = push(o, u) * (o.k < 1 ? soft((o.t - 0.35) / 0.25) : 1); Sfx.hold('jet', 0.8 * G.th, 0.75 + 0.3 * G.th); }
      if (u0 < 0.3 && u >= 0.3) Sfx.play('rocket', { k: 0.7 }); if (u >= 1) { G.orb = g.w; return fire(F.c.v, o.M * TAU * q / Sling.vcirc(GM, q) / 5, o.t - o.T); } G.orb = o.a + round(o, u); return; }
    if (G.ph === 'in') { const nu = Math.atan2(G.p[1], G.p[0]) - g.w, before = Math.sin(nu * g.s) < 0; G.it += dt; const hit = adv(dt * G.rate * clamp(soft(G.it / 0.9) * 0.97 + 0.03, 0, 1) * (G.n > 2 ? mix(1, G.x, eased()) : 1)); mark(); const now = Math.sin((Math.atan2(G.p[1], G.p[0]) - g.w) * g.s) >= 0 && Math.cos(Math.atan2(G.p[1], G.p[0]) - g.w) > 0;
      if (G.n > 2) { const left = (Math.sin((g.w - Math.atan2(G.p[1], G.p[0])) * g.s) > 0 ? Math.acos(clamp(Math.cos(Math.atan2(G.p[1], G.p[0]) - g.w), -1, 1)) : 0); G.tk = Math.min(clamp(1 - (left - 0.5) / 0.9, 0, 1), G.tk + dt / 0.75); G.turned = soft(G.tk); const b = G.burn, vt = Math.hypot(...G.v) * G.rate / Math.hypot(...G.p); G.burn = G.turned > 0.97 && Math.cos(Math.atan2(G.p[1], G.p[0]) - g.w) > 0 ? Math.max(b, -left / vt) : -9; ignite(); brake(); }
      if (before && now) { if (G.n > 2) { const over = Math.sin((Math.atan2(G.p[1], G.p[0]) - g.w) * g.s) * F.c.q / (F.c.v * G.rate); G.burn = 0; ignite(); fire(F.c.v, G.rate, Math.min(dt, over / (G.x ? mix(1, G.x, eased()) : 1))); } else { G.ph = 'out'; G.t = 0; } } return; }
    if (G.ph === 'out') {
      if (G.st === 'over' && G.n < 3 && Math.hypot(...G.p) > 1.6 * far) return;
      if (G.burn < 5) { G.burn += dt; dt *= mix(G.m0, 1, G.n ? eased() : soft(G.burn / 1.6)); if (G.n) brake(); } G.t += dt; const hit = adv(dt * G.rate); if (!G.lap || G.lap < TAU * 1.01) mark(); const d = Math.hypot(...G.p), vr = G.p[0] * G.v[0] + G.p[1] * G.v[1];
      if (hit) { G.ph = 'hit'; G.end = 0; Sfx.play('thud', { k: 0.4, gain: 0.7 }); return finish(); }
      if (G.st !== 'fly') return; if (lost()) return finish(); const [px, py] = S(G.p), gone = px < -30 || px > G.view.W + 30 || py < -30 || py > G.view.H + 30 || goalAt && F.k === 'win' && (px - goalAt[0]) * Math.cos(goalAt[2]) + (py - goalAt[1]) * Math.sin(goalAt[2]) > 0;
      if (G.n === 0) { if (F.k === 'fall' || F.k === 'back') { if (vr < 0 && G.t > (F.k === 'fall' ? 1.1 : 0.4) || G.t > 7) finish(); } else if (gone) { G.tail = (G.tail || 0) + dt; if (G.tail > 0.9) { G.tail = 0; finish(); } } }
      else if (G.n < 3) { if (gone || G.t > 6) finish(); }
      else { const a = ((Math.atan2(G.p[1], G.p[0]) - g.w) * g.s + 2 * TAU) % TAU; if (F.k === 'gone') { if (gone) finish(); } else if (F.k === 'win' || F.k === 'late' || F.k === 'early') { G.lap = Math.max(G.lap || 0, a); if (G.t > 5.95) { G.lap = 0; finish(); } } else if (a >= Math.PI && F.k !== 'crash' || G.t > 9) finish(); }
    }
  }

  /* ---------- drawing */
  let cx = 0, cy = 0; const S = p => [cx + p[0] * G.sc, cy - p[1] * G.sc];
  /* the cup: lid forward along ang, 40 k long without its wings. fire: 0 to 1 */
  function cup(x, px, py, ang, k, t, fire = 0) {
    x.save(); x.translate(px, py); x.rotate(ang); x.scale(k, k); x.lineJoin = x.lineCap = 'round'; const E = '#f1f5fb', D = '#0b1020', halo = (q, w) => { for (const [c, z] of [[D, w + 3], [E, w + 0.6]]) { Ink.seq(x, q, true); x.strokeStyle = c; x.lineWidth = z; x.stroke(); } };
    if (fire > 0.01) { /* the flame, from the mouth of the nozzle: longer, wider and with more glow the harder it pushes */ const l = 4 + (21 + 5 * Math.sin(t * 47)) * fire, w = 0.5 + 0.5 * Math.min(1.3, fire); for (const [z, o] of [[1.25, 0.1], [0.85, 0.16]]) { x.globalAlpha = o * Math.min(1, fire * 1.6); oval(x, -24 - l * 0.45, 0, (l * 0.7 + 8) * z, (7 + 7 * w) * z, '#ff9a3c', null); } x.globalAlpha = 1; poly(x, [[-22, -5 * w - 0.6], [-23 - l * 0.35, -7 * w, -24 - l, 0], [-23 - l * 0.35, 7 * w, -22, 5 * w + 0.6]], '#ff7a2f', D, 1.6); poly(x, [[-22, -3.2 * w], [-22 - l * 0.25, -4 * w, -23 - l * 0.62, 0], [-22 - l * 0.25, 4 * w, -22, 3.2 * w]], '#ffe04a', null); }
    for (const d of [-1, 1]) { line(x, [[-2, 0], [-2, d * 40]], D, 5.4); line(x, [[-2, 0], [-2, d * 40]], '#dfe6f0', 2.2); for (const q of [14.5, 28.5]) { const b = d > 0 ? q : -q - 13; box(x, -11, b, 18, 13, 1.4, '#23479c', D, 3.6); box(x, -11, b, 18, 13, 1.4, '#23479c', E, 1.2); x.fillStyle = '#3f74dc'; x.fillRect(-9.8, b + 1.2, 7.2, 4.8); x.fillRect(-1.4, b + 7, 7.2, 4.8); line(x, [[-2, b + 1], [-2, b + 12]], '#a9c2f0', 0.7); line(x, [[-10, b + 6.5], [6, b + 6.5]], '#a9c2f0', 0.7); } }
    /* nozzle, cup, sleeve, lid */
    const body = [[-17, -8], [14, -11.5], [14, 11.5], [-17, 8]]; poly(x, [[-17, -4], [-22.5, -6.4], [-22.5, 6.4], [-17, 4]], '#7f8ba3', D, 3.4); poly(x, [[-17, -4], [-22.5, -6.4], [-22.5, 6.4], [-17, 4]], '#7f8ba3', E, 1.1);
    halo(body, 1.4); poly(x, body, '#fdf8ee', null); poly(x, [[-10.5, -8.8], [6.5, -10.7], [6.5, 10.7], [-10.5, 8.8]], '#b8793f', null); poly(x, [[-10.5, 4.6], [6.5, 5.6], [6.5, 10.7], [-10.5, 8.8]], '#9a602d', null); line(x, [[-10.5, -8.8], [-10.5, 8.8]], '#7a4a22', 1); line(x, [[6.5, -10.7], [6.5, 10.7]], '#7a4a22', 1);
    /* a heart on the sleeve */
    poly(x, [[-6.2, 0], [-2.4, -4.6, 1.2, -5, 1.6, -2.4], [1.8, -1, 1, -0.2, 0.2, 0], [1, 0.2, 1.8, 1, 1.6, 2.4], [1.2, 5, -2.4, 4.6, -6.2, 0]], '#fdf8ee', null);
    halo([[14, -13], [18.5, -12], [18.5, 12], [14, 13]], 1.2); poly(x, [[14, -13], [18.5, -12], [18.5, 12], [14, 13]], '#3c2a20', null); poly(x, [[18.5, -9.5], [21.5, -8.6], [21.5, 8.6], [18.5, 9.5]], '#3c2a20', E, 1.1); line(x, [[16.2, -9], [16.2, 9]], '#7a5a48', 1.3);
    line(x, [[21.5, 4], [28, 7]], D, 4); line(x, [[21.5, 4], [28, 7]], E, 1.5); oval(x, 28.6, 7.3, 2, 2, Math.sin(t * 5) > 0 ? '#ff5a6a' : '#7c2f3c', E, 0.8); x.restore();
  }
  /* Venus and Mars in flat colours, painted once for each size */
  function globe(x, name, a, b, r) {
    if (name === 'Earth') { if (window.Deep) Deep.air(x, a, b, r); return Scenery.Globe.draw(x, a, b, Math.round(r * 2) / 2); }
    r = Math.round(r * 2) / 2; const m = r * 1.08 + 4, c = Game.sheet(x, 'sling-' + name, String(r), 2 * m, 2 * m, c => {
      c.translate(m, m); const V = name === 'Venus', L = Math.max(1.6, r * 0.022); oval(c, 0, 0, r * 1.05 + 1, r * 1.05 + 1, V ? 'rgba(255,226,150,.2)' : 'rgba(255,150,100,.16)', null); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fillStyle = V ? '#e8c27a' : '#d2683c'; c.fill(); c.save(); c.clip();
      const P = q => q.map(p => p.map(v => v * r));
      if (V) { /* long bands of cloud swept into sideways V shapes */
        const band = (y, h, col, lean, ph) => { const top = [], low = []; for (let i = 0; i <= 28; i++) { const u = -1.1 + 2.2 * i / 28, s = y + lean * Math.abs(u + 0.25) ** 1.5 + 0.022 * Math.sin(u * 9 + ph), z = h * (0.55 + 0.45 * Math.cos(u * 1.3 + ph) ** 2); top.push([u, s - z / 2]); low.push([u, s + z / 2 + 0.012 * Math.sin(u * 13 + ph)]); } poly(c, P([...top, ...low.reverse()]), col, null); };
        band(-0.86, 0.3, '#c99a50', 0.2, 1); band(-0.55, 0.16, '#f4dca0', 0.3, 2.2); band(-0.36, 0.12, '#d6a95c', 0.26, 0.4); band(-0.13, 0.17, '#f7e4b4', 0.12, 1.7); band(0.06, 0.09, '#cf9f55', 0.02, 3); band(0.22, 0.15, '#f4dca0', -0.12, 0.9); band(0.44, 0.13, '#d6a95c', -0.24, 2.6); band(0.64, 0.12, '#f7e4b4', -0.3, 0.2); band(0.9, 0.32, '#c99a50', -0.2, 1.4);
        for (const [u, v, w, h] of [[-0.45, -0.02, 0.2, 0.03], [0.3, -0.27, 0.24, 0.028], [0.35, 0.34, 0.2, 0.026], [-0.2, 0.53, 0.18, 0.024]]) oval(c, u * r, v * r, w * r, h * r, '#fff3d2', null, 0, 0.06);
      } else {
        for (const [q, col] of [[[[-1.1, -0.35], [-0.7, -0.52, -0.3, -0.38], [0.1, -0.24, 0.42, -0.4], [0.8, -0.55, 1.1, -0.38], [1.1, -0.1], [0.7, -0.24, 0.4, -0.12], [0, 0.02, -0.4, -0.12], [-0.8, -0.24, -1.1, -0.06]], '#e58a58'], [[[-0.95, 0.2], [-0.6, 0.06, -0.28, 0.2], [-0.02, 0.32, 0.2, 0.22], [0.5, 0.06, 0.78, 0.22], [1, 0.34, 1.05, 0.5], [0.7, 0.42, 0.46, 0.52], [0.16, 0.66, -0.14, 0.52], [-0.5, 0.38, -0.95, 0.5]], '#a94a2a'], [[[0.1, -0.72], [0.34, -0.86, 0.6, -0.7], [0.74, -0.58, 0.56, -0.5], [0.3, -0.46, 0.1, -0.56]], '#a94a2a'], [[[-0.6, 0.66], [-0.3, 0.58, 0, 0.7], [0.3, 0.8, 0.5, 0.74], [0.3, 1, -0.2, 1]], '#e58a58']]) poly(c, P(q), col, null);
        /* the long canyon, three volcanoes, craters, two caps of ice */
        poly(c, P([[-0.42, 0.02], [-0.2, -0.05, 0, 0.0], [0.2, 0.05, 0.44, -0.03], [0.2, 0.1, 0, 0.055], [-0.2, 0.01, -0.42, 0.02]]), '#7c301c', null);
        for (const [u, v, w] of [[-0.62, -0.2, 0.085], [-0.7, 0.02, 0.055], [-0.55, -0.02, 0.055], [-0.47, 0.03 - 0.2, 0.05], [0.5, 0.36, 0.09], [0.18, 0.42, 0.06], [-0.3, 0.38, 0.07], [0.62, -0.18, 0.06], [0.3, -0.62, 0.05], [0.72, 0.12, 0.045]]) { oval(c, u * r, v * r, w * r, w * r * 0.9, '#f0a878', null); oval(c, (u + w * 0.16) * r, (v + w * 0.16) * r, w * r * 0.74, w * r * 0.68, '#b85430', null); }
        poly(c, P([[-0.5, -1], [-0.42, -0.84, -0.22, -0.86], [0, -0.78, 0.16, -0.87], [0.36, -0.84, 0.46, -1]]), '#f6f9fd', null); poly(c, P([[-0.34, 1], [-0.2, 0.89, 0, 0.92], [0.2, 0.88, 0.32, 1]]), '#f6f9fd', null);
      }
      c.restore(); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.strokeStyle = V ? '#fff3d2' : '#ffd9c2'; c.lineWidth = L; c.stroke();
    }); Game.put(x, c, a - m, b - m);
  }
  /* a gate across the path: two posts with lamps, and a small planet behind it. ang: the way through */
  function gate(x, a, b, ang, half, col, small, open) {
    x.save(); x.translate(a, b); x.rotate(ang); x.globalAlpha = 0.22; x.fillStyle = col; x.fillRect(-3, -half, 6, 2 * half); x.globalAlpha = 1; line(x, [[0, -half], [0, half]], col, 2, 'butt'); for (const d of [-1, 1]) { box(x, -8, d * half - 4.5, 16, 9, 3, '#46528f', '#0b1020', 2); oval(x, 0, d * half, 3.2, 3.2, open === undefined ? col : open ? GN : RD, '#0b1020', 1.2); } x.restore();
  }
  const Deg = Math.PI / 180; let goalAt = null; /* where the next planet stands in the picture */

  /* the video call from Mars, 200 by 140 units, drawn w wide with its corner at (a, b) */
  function call(x, a, b, w, t) {
    const k = w / 200, m = G.mood, q = m === 'final' && reduce ? 60 : G.mt, end = m === 'final';
    x.save(); x.translate(a, b); x.scale(k, k); box(x, -5, -5, 210, 150, 13, '#1b2440', '#070b1c', 2.4); x.save(); box(x, 0, 0, 200, 140, 8, '#d5dee9', null); x.clip();
    /* the wall of the base: panels, a round window with Mars outside, a shelf */
    x.fillStyle = '#c3cfdd'; x.fillRect(0, 96, 200, 44); line(x, [[0, 96], [200, 96]], '#9fb0c5', 2); for (const v of [44, 156]) line(x, [[v, 0], [v, 96]], '#b7c5d6', 1.6);
    oval(x, 30, 44, 25, 25, '#8d9db5', INK, 2); x.save(); x.beginPath(); x.arc(30, 44, 19, 0, TAU); x.fillStyle = '#f0b38a'; x.fill(); x.clip(); if (end) orbitView(x, q); else { poly(x, [[8, 50], [18, 38, 28, 47], [38, 40, 52, 49], [52, 70], [8, 70]], '#d2683c', null); poly(x, [[8, 57], [24, 50, 34, 57], [44, 60, 52, 56], [52, 70], [8, 70]], '#a94a2a', null); oval(x, 38, 35, 3.4, 3.4, '#fff3d2', null); } x.restore(); x.beginPath(); x.arc(30, 44, 19, 0, TAU); x.strokeStyle = INK; x.lineWidth = 1.8; x.stroke();
    /* a poster: the way the coffee goes */
    box(x, 160, 20, 30, 40, 2, '#fff8e6', INK, 1.6); line(x, [[166, 52], [170, 34, 180, 40], [186, 44, 184, 28]], '#d9693a', 1.8); oval(x, 166, 52, 2.6, 2.6, '#2f79d3', null); oval(x, 184, 28, 2.6, 2.6, '#d2683c', null); line(x, [[164, 26], [174, 26]], '#8a94a6', 1.6);
    person(x, 100, t, m, q);
    /* the desk */
    if (!end) { box(x, -6, 122, 212, 26, 3, '#6d7f99', INK, 2); line(x, [[4, 127], [196, 127]], '#93a5bf', 1.6); }
    x.restore(); box(x, 0, 0, 200, 140, 8, null, '#0b1020', 2.2);
    /* its caption */
    if (w > 130) { box(x, 5, 117, end ? 104 : 88, 18, 5, '#0f1830', null); oval(x, 14, 126, 3.6, 3.6, Math.sin(t * 4) > -0.4 ? '#ff5a6a' : '#7c2f3c', null); txt(x, end ? 'Mr. Li, in orbit' : 'Mr. Li, Mars', 22, 126.8, { s: 11.5, w: 700, c: '#fff' }); }
    x.restore();
  }
  /* the round window once he is in orbit himself: Mars turns by below, and the stars stand still */
  function orbitView(x, q) { x.fillStyle = '#0d1430'; x.fillRect(8, 20, 46, 50); for (const [u, v, r] of [[18, 32, 0.9], [27, 28, 0.7], [36, 31, 1], [44, 37, 0.7], [22, 38, 0.6]]) oval(x, u, v, r, r, '#dfe8fb', null); const a = Math.min(q, 12) * 0.035; x.save(); x.translate(30, 92); oval(x, 0, 0, 47, 47, '#f3b48c', null); oval(x, 0, 0, 45.5, 45.5, '#d9713f', null); x.rotate(-a); for (const [g, d, u, v] of [[-1.9, 38, 9, 3], [-1.45, 41, 7, 2], [-1.62, 33, 12, 3], [-1.1, 39, 8, 2.6], [-0.8, 36, 7, 3]]) { x.save(); x.rotate(g + Math.PI / 2); oval(x, 0, -d, u, v, '#b9542c', null); x.restore(); } x.restore(); }
  /* where his hands are: [left of the picture, right of the picture], from the middle of his chest. A third and fourth number are the elbow, where the forearm points at us and looks short */
  const SH = [[-18.500, 82.500], [18.500, 82.500]], pose = P => P.map((h, i) => ({ H: [h[0], h[1]], bent: h.length > 2, E: h.length > 2 ? [h[2], h[3]] : Arms.elbow(SH[i], h, 26, 25, i ? 1 : -1)[0] }));
  const POSE = Object.fromEntries(Object.entries({ rest: [[-29, 131], [29, 131]], wait: [[-29, 131], [28.500, 92, 41, 101]], tip: [[-29, 131], [47, 72]], watch: [[-29, 131], [28.500, 94, 41, 102.500]], win: [[-42, 47], [48, 49]], down: [[-29, 131], [45, 114, 41, 98]], miss: [[-21, 50], [21, 50]], float: [[-41, 94], [41, 93]], reach: [[-41, 94], [47, 88]], hold: [[-10.500, 103], [10.500, 98]], lid: [[-10.500, 103], [9.500, 80]], pull: [[-10.500, 103], [40, 62]] }).map(([k, P]) => [k, pose(P)]));
  /* the last delivery. He is in orbit too, so nothing falls: what is let go keeps its speed and its direction, and the coffee follows the lid out of the cup and draws itself into balls.
     CATCH: he has the cup. LID: his fingers are on the lid, PULL: it is off, GO: he lets it go. FIRST and NEXT: coffee starts to come out, and the moment when that ball breaks free */
  const CATCH = 1.8, LID = 2.75, PULL = 3.05, GO = 4.05, FIRST = [3.1, 4.2], NEXT = [4.35, 5.35], GULP = 4.85, HIT = 6.3, KEYS = [[1.1, 'float'], [CATCH - 0.15, 'reach'], [CATCH + 0.05, 'reach'], [2.3, 'hold'], [2.45, 'hold'], [LID - 0.03, 'lid'], [PULL, 'lid'], [PULL + 0.3, 'pull'], [GO + 0.15, 'pull'], [GO + 0.8, 'hold']];
  /* here his elbows always hang: of the two places where the elbow can be, the lower one */
  const LOW = {}, low = (A, j) => (LOW[A] = LOW[A] || POSE[A].map((p, i) => { const S = SH[i], d = [p.H[0] - S[0], p.H[1] - S[1]], l = Math.min(50, Math.hypot(...d)), m = (26 * 26 - 25 * 25 + l * l) / (2 * l), h = Math.sqrt(Math.max(0, 26 * 26 - m * m)), u = [d[0] / l, d[1] / l]; return [1, -1].map(z => [S[0] + u[0] * m - u[1] * h * z, S[1] + u[1] * m + u[0] * h * z]).sort((a, b) => b[1] - a[1])[0]; }))[j];
  function hands(m, q, t) {
    const mx = (a, b, k) => a.map((v, i) => mix(v, b[i], k)), at = (A, B, k, out = 0) => A.map((p, i) => { /* out: a hand on its way up goes round the outside */ const H = mx(p.H, B[i].H, k), bent = p.bent || B[i].bent; H[0] += (i ? 1 : -1) * out * Math.sin(Math.PI * k); return { H, bent, E: bent ? mx(p.E, B[i].E, k) : Arms.elbow(SH[i], H, 26, 25, i ? 1 : -1)[0] }; });
    if (m === 'wait') { const c = q % 6.5; return at(POSE.wait, POSE.tip, soft((c - 2.4) / 0.5) * (1 - soft((c - 5) / 0.5))); }
    if (m === 'final') { let i = 0; while (i < KEYS.length && KEYS[i][0] <= q) i++; if (!i || i === KEYS.length) { const A = KEYS[Math.max(0, i - 1)][1]; return POSE[A].map((p, j) => ({ H: [...p.H], E: low(A, j) })); } const [a, A] = KEYS[i - 1], [b, B] = KEYS[i], k = soft((q - a) / (b - a)); return POSE[A].map((p, j) => ({ H: mx(p.H, POSE[B][j].H, k), E: mx(low(A, j), low(B, j), k) })); }
    if (m === 'miss') return q < 0.34 ? at(POSE.watch, POSE.down, soft(q / 0.3)) : at(POSE.down, POSE.miss, soft((q - 0.38) / 0.35), 14);
    const P = at(m === 'watch' ? POSE.wait : POSE.watch, POSE[m] || POSE.watch, soft(q / 0.35), m === 'win' ? 10 : 0); if (m === 'win') { const b = 3.5 * Math.sin(q * 9) * soft(q / 0.35); for (const o of P) { o.H[1] += b; o.E[1] += b * 0.5; } } return P;
  }
  const L1 = 26, L2 = 25;
  const arms = (m, q, t) => hands(m, q, t).map((o, i) => ({ S: SH[i], E: o.E, H: o.H, s: i ? 1 : -1 }));
  function person(x, X, t, m, q) {
    const A = arms(m, q, t), end = m === 'final', bob = reduce ? 0 : end ? 0 : Math.sin(t * 1.7) * 0.7, W = '#f3f6fb', G2 = '#c6d0e0';
    x.save(); if (end && !reduce) { /* he drifts a little, about his middle */ x.translate(X + 1.6 * Math.sin(q * 0.9), 100 + 1.5 * Math.sin(q * 0.7)); x.rotate(0.03 * Math.sin(q * 0.8)); x.translate(0, -100); } else x.translate(X, bob); const c = m === 'wait' ? q % 6.5 : 0, tip = m === 'wait' ? soft((c - 2.9) / 0.4) * (1 - soft((c - 4.7) / 0.4)) : 0;
    /* a slim suit: the sleeve runs into the shoulder with no edge between them, a grey ring at the wrist */
    /* fist: what his hand closes round (see Arms.grip); with none, an open hand */
    const R = 14.500, RED = '#e5384f', arm = (o, fist) => { const l = Math.hypot(o.H[0] - o.E[0], o.H[1] - o.E[1]) || 1, u = [(o.H[0] - o.E[0]) / l, (o.H[1] - o.E[1]) / l], n = [-u[1], u[0]], at = z => [o.H[0] - u[0] * z, o.H[1] - u[1] * z], ce = fist ? 7.500 : 5.500, end = Math.min(ce + 1, l * 0.8), c = at(ce);
      if (!fist) Arms.hand(x, at(3.500), Math.atan2(u[1], u[0]), 17, { line: INK, thumb: o.H[1] < o.S[1] ? -o.s : o.s }); People.limb(x, [o.S, o.E, at(end)], 11.5, 8.6, W, INK, 1.6); line(x, [[o.S[0] + (o.E[0] - o.S[0]) * 0.5, o.S[1] + (o.E[1] - o.S[1]) * 0.5], [o.S[0] + (o.E[0] - o.S[0]) * 0.64, o.S[1] + (o.E[1] - o.S[1]) * 0.64]], '#e0762f', 10, 'butt');
      oval(x, o.S[0] - o.s * 3.2, o.S[1] + 1.2, 5, 5.2, W, null);
      for (const [w, z, q] of [[4.4, 5.2, INK], [4.2, 2.6, '#7f8ba3']]) line(x, [[c[0] - n[0] * w, c[1] - n[1] * w], [c[0] + n[0] * w, c[1] + n[1] * w]], q, z, 'butt'); if (fist) Arms.grip(x, o.H, { r: R, line: INK, skin: People.SKIN, e: 1.500, back: [-u[0], -u[1]], ...fist });
    };
    const front = m !== 'win' && m !== 'miss';
    /* suit, neck ring, pack straps, belt */
    poly(x, [[-9, 74], [-19, 74.5, -23.5, 82], [-23.5, 98, -20, 118], [-21, 150], [21, 150], [20, 118], [23.5, 98, 23.5, 82], [19, 74.5, 9, 74]], W, INK, 1.7); poly(x, [[14, 79], [21, 84, 21.5, 92], [20.5, 106, 18.3, 119], [19, 148], [13.5, 148], [14.5, 112, 14, 79]], G2, null); for (const d of [-1, 1]) line(x, [[d * 10.5, 77], [d * 12, 100, d * 12, 119]], '#5e6a83', 2.8); poly(x, [[-20.4, 118], [20.4, 118], [20.8, 123.500], [-20.8, 123.500]], '#5e6a83', INK, 1.3); box(x, -4, 117.500, 8, 6.500, 1.200, '#d5dbe6', INK, 1.1); box(x, -8, 95, 16, 10.5, 2.4, '#5e6a83', INK, 1.3); for (const [u, k] of [[-4.2, '#ff5a6a'], [0, '#ffd23f'], [4.2, '#3ddc84']]) oval(x, u, 100.2, 1.5, 1.5, k, null);
    { People.limb(x, [[0, 76], [0, 66]], 13.5, 13.5, People.SKIN, INK, 1.4); box(x, -12, 72.5, 24, 6.5, 3.2, '#7f8ba3', INK, 1.5); }
    const look = m === 'miss' ? 2 : 0; People.head(Ink.dark(x), 0, 51 + look, 19, 0, { li: true, air: end, mood: end ? q > 3.3 && q < GULP + 0.08 || q > HIT - 0.45 && q < HIT + 0.9 ? 'wow' : 'smile' : m === 'miss' ? 'wow' : m === 'watch' || tip > 0.5 ? 'flat' : 'smile' });
    const cup = turn => ({ d: -1, turn, draw: Arms.mug(RED, { line: INK, top: '#f6d5d8' }) });
    if (!front) { if (m === 'win') { arm(A[0]); arm(A[1], cup(0.05 * Math.sin(q * 9))); } else if (q < 0.34) { arm(A[0]); arm(A[1], cup(0)); } else { /* he has put the mug down on the desk, and his hand lets go */ const k = R / 19 * 1.2; x.save(); x.translate(...POSE.down[1].H); x.scale(-k, k); Arms.mug(RED, { line: INK, top: '#f6d5d8' })(x, 1.500 / k); x.restore(); A.forEach(o => arm(o)); } x.restore(); return; }
    /* what he holds goes behind his fingers */
    if (end) { const [l, r] = [A[0].H, A[1].H], S = 1.05, both = soft((q - 2.05) / 0.25), alone = q >= 2.4; /* the cup comes straight in from the right at one speed, turning at one rate, until his right hand has it. Then it goes with his hands */
      const c1 = [r[0] - 10.5, r[1] + 1.5], c2 = [l[0] + 10.5, l[1] - 3.5], c = q < CATCH ? [c1[0] + (CATCH - q) * 78, c1[1] + (CATCH - q) * 9] : alone ? c2 : [mix(c1[0], c2[0], both), mix(c1[1], c2[1], both)], turn = q < CATCH ? -0.9 * (CATCH - q) : 0, open = q >= PULL, mouth = [c2[0], c2[1] - 12.3 * S];
      if (q > 0.3) Coffee.takeout(x, c[0], c[1], turn, S, { open, full: q < NEXT[1] }); /* the lid: between his fingers, then on its own, slowly turning */ const off = q < GO ? [r[0] + 1, r[1] - 3.4] : [41, 58.6], free = q - GO, lp = q < GO ? off : [off[0] + 5.5 * free, off[1] - 4.2 * free], lt = q < GO ? 0.5 * soft((q - PULL) / 0.3) : 0.5 + 0.8 * free;
      if (open) Coffee.lid(x, lp[0], lp[1], lt, S);
      if (q >= CATCH - 0.03 && q < 2.45) arm(A[1], { d: -1, len: 6.8 }); else if (q >= LID - 0.03 && q < GO) arm(A[1], { d: -1, len: 3.4 }); else if (q >= GO + 0.78) arm(A[1], { d: -1, len: 6.8 }); else arm(A[1]);
      if (q < 2.27) arm(A[0]); else arm(A[0], { d: 1, len: 6.8 });
      if (q > PULL) floats(x, q, mouth);
    } else { arm(A[0]); arm(A[1], cup(0)); }
    x.restore();
  }

  /* the coffee in the air. Free of the cup, each ball keeps going in a straight line at its own speed */
  function floats(x, q, M) {
    const go = (from, p, v) => { const s = q - from; return [p[0] + v[0] * s, p[1] + v[1] * s]; }, w = 16, y1 = s => M[1] - 2 - 15.5 * s;
    /* small drops that the lid took along, then two that break off with each ball */
    for (const [T, a, b, u, v, r] of [[PULL + 0.12, 7, 0, 13, -9, 1.7], [PULL + 0.18, 12, -5, 9, -14, 1.2], [PULL + 0.2, 4, -2, 17, -3, 1.4], [FIRST[1], -2, -5, -9.5, -3.5, 2.6], [FIRST[1], 2, -8, 10, -2, 2], [NEXT[1], 2, -6, 7.5, -1.5, 2.8], [NEXT[1], -2, -9, -7, -5, 1.9]]) if (q > T) { const [e, f2] = go(T, [M[0] + a, M[1] + b], [u, v]); r > 1.8 ? Coffee.blob(x, e, f2, r, q, { seed: a, amp: 0.16 * Math.exp(-(q - T) * 0.5) }) : Coffee.drop(x, e, f2, r); }
    const ball = ([t0, t1], r, till, v, seed) => { if (q < t0 || q >= till) return; const s = q - t0, c = [M[0], M[1] - 1 - v * s], z = r * Math.min(1, 0.35 + s / (t1 - t0)); if (q < t1) Coffee.tongue(x, M[0], M[1], w, c, z, q); else Coffee.blob(x, c[0], c[1], r * (1 - 0.8 * soft((q - till + 0.2) / 0.2)), q, { seed, amp: 0.2 * Math.exp(-(q - t1) * 0.6) }); };
    /* the first one goes into his mouth, the second one finds his glasses */
    ball(FIRST, 5.4, GULP, 15.5, 0); if (q < HIT) ball(NEXT, 8.6, HIT + 0.2, 18.5, 2); else { const k = clamp((q - HIT) / 0.35, 0, 1); Coffee.splat(x, mix(M[0], -7, soft(k)), mix(M[1] - 1 - 18.5 * (HIT - NEXT[0]), 50, soft(k)), 11.5, k); }
  }

  /* ---------- the picture */
  function draw(dt, time) {
    const { x, W, H, nar } = fit($('c3'), 0.7, 1, 640), t = reduce ? 0 : time, n = G.n, r = G.r, P = Sling.PLANET[n], I = input(), A = Sling.answer(r); G.view = { W, H, nar }; G.mt += dt;
    $('gao').textContent = f(I.a, 2) + ' km/s'; $('gho').textContent = km(I.h) + ' km'; $('gdo').textContent = f(I.d, 2) + ' km/s';
    G.gate = goalAt; goalAt = null; Deep.sky(x, W, H, t, {}); if (n === 2) wind(x, W, H, t);
    /* the buttons for the two sides: under Earth, to its left and to its right. On a phone below the gate as well */
    const spots = n === 2 ? (() => { const low = W < 760, a = nar ? W < 350 ? W - 92 : Math.min(W * 0.648, W - (W < 440 ? 126 : 222)) : low ? Math.max(325, Math.min(W * 0.6, W - 262)) : Math.min(W * 0.6, W - 345), z = nar ? 3 : 7, y = low ? H * 0.81 : H * 0.36 + W * 0.075 + 60; return [[a - z, y, -1], [a + z, y, 1]]; })() : null; pick(spots && G.st === 'set' ? spots : null, W < 760);
    /* where the planet stands and how large it is */
    const lane = n === 3 ? P.R + r.h : n === 4 ? P.R + I.h : 0, wide = n > 2 && G.st !== 'set' && G.ph !== 'in' && G.F.other < Infinity ? Math.min(2.4 * lane, Math.max(lane, G.F.other)) : lane; let R;
    if (n === 0) { cx = W * 0.4; cy = H * 0.55; R = W * (nar ? 0.098 : 0.104); } else if (n === 1) { cx = W * 0.5; cy = H * 0.41; R = Math.min(W * 0.098, H * 0.145); }
    else if (n === 2) { const q = (Math.SQRT2 - 1) * P.GM / I.a ** 2, b = 2.4142 * Math.max(P.R + Sling.LOW, q); cx = W * (nar ? 0.64 : 0.6); cy = H * (nar ? 0.38 : 0.36); R = Math.min(W * 0.075, Math.min(W * (nar ? 0.36 : 0.44), H * 0.47) / b * P.R); R = Math.max(R, W * 0.004); }
    else { cx = W * (nar ? 0.58 : 0.56); cy = H * (nar ? 0.49 : 0.52); R = Math.min(W * 0.125, Math.min(W * 0.38, H * 0.37) / wide * P.R); }
    /* what can be dragged on this leg (drag.js): the tip of an arrow along its own line, or the orange point up and down */
    const grips = [], tip = (id, a, b, u, v, k, o = {}) => grips.push({ own: true, key: id, x: a, y: b, R: 9, how: 'all', a: Math.atan2(v, u) / Deg, skip: 2, gap: 13, ways: { [id]: { drag: [u, v] } }, rel: true, set: { [id]: (p, q) => (p * u + q * v) / k }, ...o });
    const goal = R / P.R; if (!G.sc) { G.sc = goal; G.zv = 0; } else { const w = G.st === 'set' ? 12 : 5, h = Math.min(dt, 0.05); G.zv = (G.zv + w * w * (goal - G.sc) * h) / (1 + 2 * w * h + w * w * h * h); G.sc += G.zv * h; if (Math.abs(G.sc / goal - 1) < 0.001 && Math.abs(G.zv) < goal * 0.002) { G.sc = goal; G.zv = 0; } } R = P.R * G.sc;
    if (G.st === 'fly' && dt) run(dt); else if (G.st === 'over') { G.end += dt; if (dt && G.ph === 'out') run(dt); } if (G.ph === 'hit') G.end += dt;
    const g = plan(null), k = nar ? 0.62 : 0.92, fs = nar ? 13 : 15, lab = (s, a, b, o = {}) => Game.label(x, s, a, b, { s: fs, w: 700, e: 'rgba(7,11,28,.92)', ...o }), sets = G.st === 'set', mark = sets || G.ph === 'wait' || G.ph === 'in' && G.st === 'fly' ? 1 - G.turned : G.ph === 'out' && n === 0 && G.st === 'fly' ? 1 - soft(G.burn / 0.45) : 0;
    /* ghost of the last try */
    const trail = (q, c, w) => { if (q.length < 2) return; x.save(); if (n === 2) { x.beginPath(); x.rect(0, nar ? 36 : 46, W, H); x.clip(); } x.lineJoin = x.lineCap = 'round'; x.beginPath(); q.forEach((p, i) => { const s = S(p); i ? x.lineTo(...s) : x.moveTo(...s); }); if (c !== '#5d679c') { x.strokeStyle = '#070b1c'; x.lineWidth = w + 3; x.stroke(); } x.strokeStyle = c; x.lineWidth = w; x.stroke(); x.restore(); };
    if (G.past) { x.setLineDash([3, 7]); trail(G.past, '#5d679c', 2); x.setLineDash([]); }
    /* what each leg shows under the planet */
    if (n === 0) {
      const q = P.R + r.h, c = Sling.conic(P.GM, q, A.a), D = (nar ? 4.35 : 4.55) * P.R, a = g.w + c.at(D), pt = S([D * Math.cos(a), D * Math.sin(a)]), dir = Sling.state(c, c.at(D), g.w, 1).v, off = z => { const o = Sling.conic(P.GM, q, z); return Math.abs(o.at(D) - c.at(D)) * D; }, half = Math.max(off(Sling.vfar(P.GM, q, r.u - Sling.GATE)), off(Sling.vfar(P.GM, q, r.u + Sling.GATE))) * G.sc, h = Math.max(half + 5, nar ? 13 : 18);
      x.setLineDash([5, 6]); oval(x, cx, cy, q * G.sc, q * G.sc, null, 'rgba(226,232,255,.55)', 1.5); x.setLineDash([]); const an = Math.atan2(-dir[1], dir[0]), z = nar ? 30 : 46; goalAt = [pt[0] + z * Math.cos(an), pt[1] + z * Math.sin(an), an, z]; globe(x, 'Venus', goalAt[0], goalAt[1], nar ? 11 : 16); gate(x, pt[0], pt[1], an, h, G.won ? '#b8ffd6' : GN); lab('To Venus', Math.min(pt[0], W - width(x, 'To Venus', fs, 700) / 2 - 8), pt[1] - h - (nar ? 26 : 34), { c: '#fff' });
      if (mark > 0) { x.save(); x.globalAlpha = mark; const s = S([q * Math.cos(g.w), q * Math.sin(g.w)]), va = -(g.w + Math.PI / 2), l = (I.a - 5) * (nar ? 7.5 : 12); if (sets) tip('ga', s[0] + (6 + l) * Math.cos(va), s[1] + (6 + l) * Math.sin(va), Math.cos(va), Math.sin(va), nar ? 7.5 : 12); for (const d of [-1, 1]) line(x, [[s[0] + 7 * d * Math.sin(va) - 8 * Math.cos(va), s[1] - 7 * d * Math.cos(va) - 8 * Math.sin(va)], s], OR, 3); Drag.lit(x, 'ga', x => Ink.arrow(x, s[0] + 6 * Math.cos(va), s[1] + 6 * Math.sin(va), s[0] + (6 + l) * Math.cos(va), s[1] + (6 + l) * Math.sin(va), '#fff', nar ? 3.6 : 4.6, '#070b1c')); Kit.sym(x, 'v', '', s[0] + (18 + l) * Math.cos(va), s[1] + (18 + l) * Math.sin(va) + 2, { s: nar ? 15 : 18, a: 'center', c: '#fff' }); lab('Boost ends here', s[0] - (nar ? 6 : 10), Math.min(s[1] + (nar ? 13 : 18), H - (nar ? 104 : 184) * 0.7 - (nar ? 24 : 28)), { a: 'right', c: '#ffc78a' }); x.restore(); }
    }
    if (n === 1) {
      const c = g.want, D = Math.min(W * 0.4, 480) / G.sc, a = g.w + c.at(D), pt = S([D * Math.cos(a), D * Math.sin(a)]), dir = Sling.state(c, c.at(D), g.w, 1).v, an = Math.atan2(-dir[1], dir[0]), h = Math.max(nar ? 13 : 18, D * G.sc * Math.tan(Sling.TURN * Deg) + 6), z = nar ? 28 : 44; goalAt = [pt[0] + z * Math.cos(an), pt[1] + z * Math.sin(an), an, z]; globe(x, 'Earth', goalAt[0], goalAt[1], nar ? 11 : 16); gate(x, pt[0], pt[1], an, h, G.won ? '#b8ffd6' : GN); lab('To Earth', Math.min(pt[0], W - width(x, 'To Earth', fs, 700) / 2 - 8), pt[1] + h + (nar ? 15 : 20), { c: '#fff' });
      /* the closest point that the student sets */
      const q = [cx, cy + (P.R + I.h) * G.sc]; if (sets) { x.setLineDash([4, 5]); line(x, [[q[0] - (nar ? 34 : 52), q[1]], [q[0] + (nar ? 34 : 52), q[1]]], '#ffc78a', 2, 'butt'); x.setLineDash([]); const y0 = cy + R + 3; if (q[1] - y0 > 12) { line(x, [[cx, y0], [cx, q[1] - 2]], '#fff', 1.6, 'butt'); for (const [y, d] of [[y0, 1], [q[1] - 2, -1]]) poly(x, [[cx, y], [cx - 4, y + 7 * d], [cx + 4, y + 7 * d]], '#fff', null); } Drag.lit(x, 'gh', x => oval(x, ...q, 6, 6, OR, '#070b1c', 1.6)); grips.push({ own: true, key: 'gh', x: q[0], y: q[1], R: 9, how: 'ns', set: { gh: (a, b) => (b - cy) / G.sc - P.R } }); lab(`${km(I.h)} km up`, cx + 10, Math.max(y0 + 9, (y0 + q[1]) / 2), { a: 'left', c: '#ffc78a' }); }
    }
    if (n === 2) {
      /* Earth's own velocity, and the way to Mars */
      const q0 = 0.41421356 * P.GM / A.a ** 2, c = Sling.conic(P.GM, q0, Sling.vfar(P.GM, q0, A.a)), X = W - (nar ? 58 : 84), w0 = Math.PI / 2 + c.out, h = nar ? 17 : 24; let lo = 0.2, hi = c.out * 0.995; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2, d = Sling.state(c, m, w0, 1).p; cx + d[0] * G.sc < X ? lo = m : hi = m; } const b = 2.41421 * q0 * G.sc, y = Math.min(cy - Sling.state(c, lo, w0, 1).p[1] * G.sc, H - (nar ? 26 : 34)), op = G.st === 'over' ? G.won : undefined; goalAt = [X + (nar ? 30 : 46), y, 0, nar ? 30 : 46]; globe(x, 'Mars', goalAt[0], y, nar ? 11 : 16); gate(x, X, y, 0, h, G.won ? '#b8ffd6' : GN, 0, op); lab('To Mars', X + (nar ? 16 : 6), y - h - (nar ? 28 : 32), { c: '#fff' }); lab(`${kms(r.need)} km/s`, X + (nar ? 16 : 6), y - h - (nar ? 13 : 14), { c: '#b8ffd6' });
      if (sets && !G.side && !nar) for (const d of [-1, 1]) { /* the two ways round Earth, down to the two buttons */ const e = R + 96; x.setLineDash([2, 8]); line(x, [[cx + d * 20, 122], [cx + d * e * 0.75, 126, cx + d * e, cy - 26], [cx + d * (e + 12), cy + 34, spots[0][0] + 7 + d * 100, spots[0][1] - 30]], '#ffb46a', 2.6); x.setLineDash([]); }
    }
    if (n > 2) {
      const q = lane * G.sc, won = G.won; if (n === 3 || G.won) { x.lineWidth = 2 * Sling.LANE * q; x.strokeStyle = won ? '#2fae68' : '#1f5f4c'; x.beginPath(); x.arc(cx, cy, q, 0, TAU); x.stroke(); for (const z of [1 - Sling.LANE, 1 + Sling.LANE]) oval(x, cx, cy, q * z, q * z, null, won ? '#b8ffd6' : GN, nar ? 1.6 : 2.2); } else { x.setLineDash([5, 6]); oval(x, cx, cy, q, q, null, 'rgba(226,232,255,.6)', 1.6); x.setLineDash([]); }
    }
    globe(x, P.n, cx, cy, R);
    if (n === 2) { const l = nar ? 34 : 76, y = cy; Ink.arrow(x, cx + R + 5, y, cx + R + 5 + l, y, CY, nar ? 4 : 5.4, '#070b1c'); const low = W < 350 && G.side && G.st === 'set', top = G.side && !low /* on the smallest phone there is no room for it above Earth beside u */, L = top && G.side === 'front'; lab('29.8 km/s [right]', L ? cx + R * 0.15 : top ? cx - R * 0.15 : low ? cx + 20 : cx, top ? cy - R - (nar ? 14 : 18) : cy + Math.max(R, 9) + (nar ? 14 : 18), { a: L || low ? 'right' : top ? 'left' : 'center', c: '#bfe3ff' }); }
    if (n > 2) { /* his base on the ground, and the burn */ const a = 52 * Deg, z = nar ? 0.5 : 0.8; x.save(); x.translate(cx + R * Math.cos(a), cy - R * Math.sin(a)); x.rotate(Math.PI / 2 - a); x.scale(z, z); poly(x, [[-11, 2], [-11, -10, 0, -10], [11, -10, 11, 2]], '#eef3fa', '#0b1020', 2); box(x, -3, -5, 6, 7, 1, '#ffd60a', '#0b1020', 1.2); line(x, [[14, 2], [14, -16]], '#eef3fa', 1.8); poly(x, [[14, -16], [24, -13], [14, -10]], '#e5384f', null); x.restore();
      if (mark > 0) { x.save(); x.globalAlpha = mark; const q = [cx, cy + lane * G.sc], l = I.d * (nar ? 17 : 27); oval(x, ...q, 4.5, 4.5, OR, '#070b1c', 1.6); if (sets) tip('gd', q[0] - 9 - Math.max(l, 8), q[1], -1, 0, nar ? 17 : 27); if (l > 8) Drag.lit(x, 'gd', x => Ink.arrow(x, q[0] - 9, q[1], q[0] - 9 - l, q[1], RD, nar ? 4 : 5, '#070b1c')); lab('Engine on', q[0] + 12, q[1] + (nar ? 14 : 19), { a: 'left', c: '#ffc78a' }); if (n === 4) lab(`${km(I.h)} km up`, Math.min(cx + lane * G.sc * 0.72 + 10, W - 8 - width(x, `${km(I.h)} km up`, fs, 700)), cy - lane * G.sc * 0.72 - 6, { a: 'left', c: '#fff' }); else lab(`${km(r.h)} km up`, cx + lane * G.sc * 0.75 + (nar ? 8 : 14), cy - lane * G.sc * 0.75 - 4, { a: 'left', c: '#b8ffd6' }); x.restore(); } }
    /* the path, the probe and its two arrows */
    /* a flight that reaches its gate ends at the small planet: how far along the last stretch a point is, 0 at the gate and 1 at the planet */
    const last = p => { if (!goalAt || !G.F || G.F.k !== 'win') return -1; const s = S(p), [a, b, g2, z] = goalAt; return ((s[0] - a) * Math.cos(g2) + (s[1] - b) * Math.sin(g2)) / z + 1; }, there = G.p && G.trail.length ? last(G.p) : -1;
    if (G.trail.length) trail([...G.trail, ...(G.ph === 'hit' || G.lap >= TAU * 1.01 || G.trail.length >= 2600 ? [] : [at()])].filter(p => last(p) < 0.62), YE, nar ? 2.4 : 3.4);
    let sp = null, sv = 0, alt = 0; const wait = (s, a, l) => { const e = nar ? 15 : 24; cup(x, s[0], s[1], a, k, t); G.seen = [s[0], s[1], a]; Ink.arrow(x, s[0] + e * 1.35 * Math.cos(a), s[1] + e * 1.35 * Math.sin(a), s[0] + (e * 1.35 + l) * Math.cos(a), s[1] + (e * 1.35 + l) * Math.sin(a), '#fff', nar ? 3.6 : 4.6, '#070b1c'); };
    if (n === 0 && (sets || G.ph === 'wait')) { if (sets) G.orb += dt * TAU / 9; const q = P.R + r.h, s = S([q * Math.cos(G.orb), q * Math.sin(G.orb)]); const an = -(G.orb + Math.PI / 2) + Math.PI * G.turned, u = sets ? 0 : Math.min(1, G.way.t / G.way.T), sh = reduce || sets ? 0 : Math.min(1, G.th * 3) * (1 - up(u)) * (nar ? 0.8 : 1.2); /* it shakes while it strains */
      cup(x, s[0] + sh * Math.sin(t * 83), s[1] + sh * Math.sin(t * 97 + 1), an, k, t, 1.4 * G.th); G.seen = [...s, an]; sv = Sling.vcirc(P.GM, q) * (sets ? 1 : mix(1, G.way.k, up(u))); alt = r.h; }
    else if (sets) { /* parked near the edge of the picture, on its path. It slides along when the numbers change */
      const old = G.park, go = Drag.hot('ga') === 2 && old && old.n === n ? [...old] : parked(); /* it keeps its place while its arrow is held */ G.far = go[3]; if (old && old.n === n && dt) { const u = Math.min(1, dt * 9); for (let i = 0; i < 3; i++) go[i] = Math.abs(go[i] - old[i]) < 0.02 ? go[i] : mix(old[i], go[i], u); } G.park = go; G.park.n = n; const [X, Y, a] = go;
      if (n === 2) { const X2 = X; { const e = (nar ? 15 : 24) * 1.35, l = I.a * (nar ? 5 : 8), u = Math.cos(a), v = Math.sin(a); Drag.lit(x, 'ga', x => Ink.arrow(x, X2 + e * u, Y + e * v, X2 + (e + l) * u, Y + (e + l) * v, '#fff', nar ? 3.6 : 4.6, '#070b1c')); wait([X2, Y], a, l); tip('ga', X2 + (e + l) * u, Y + (e + l) * v, u, v, nar ? 5 : 8); } const o = nar ? 32 : 48, L = G.side === 'front'; lab(`u = ${f(I.a, 2)} km/s`, X2 + (L ? -o : o), Y + 4, { a: L ? 'right' : 'left', c: '#fff' }); }
      else { const l = r.u * (nar ? 7 : 11); wait([X, Y], a, l); lab(`${kms(r.u)} km/s`, X + (nar ? 24 : 38), Y - (nar ? 24 : 34), { a: 'left', c: '#fff' }); lab('speed far away', X + (nar ? 24 : 38), Y - (nar ? 24 : 34) + fs + 2 > Y + 6 ? 0 : Y - (nar ? 40 : 52), { a: 'left', c: '#c6d0f0', s: fs - 1.5 }); }
    } else if (G.p) {
      sv = Math.hypot(...G.v); alt = Math.hypot(...G.p) - P.R; if (n > 2 && G.b0 !== null) { if (G.ph === 'in') sv *= mix(1, Math.max(0.01, G.F.v) / G.F.vq, eased()); else if (G.ph === 'out' && G.burn < 0.5) sv = mix(G.v0, sv, eased()); } sp = S(at()); let a = Math.atan2(-G.v[1], G.v[0]); if (G.ph === 'in' && G.park) { let d = (G.park[2] - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; a += d * (1 - soft(G.it / 1.2)); } const fl = G.th, back = n > 2 ? G.ph === 'in' ? G.turned : 1 - soft((G.burn - 0.55) / 0.8) : G.turned * (1 - soft((G.burn - 0.1) / 0.8)); G.seen = [...sp, a + Math.PI * back];
      if (G.ph === 'hit') Deep.boom(x, ...sp, Math.atan2(sp[1] - cy, sp[0] - cx), nar ? 12 : 18, G.end); else if (there < 1 && sp[0] > -60 && sp[0] < W + 60 && sp[1] > -60 && sp[1] < H + 60) {
        if ((G.st === 'fly' || !G.won && n < 3) && there < 0) { x.save(); x.globalAlpha = (n > 2 ? 1 - fl : 1) * (G.ph === 'in' ? soft((G.it - 0.1) / 0.5) : 1); const u = [Math.cos(a), Math.sin(a)], e = nar ? 21 : 33, l = 8 + sv * (nar ? 3 : 5), rr2 = Math.hypot(...G.p), d = [-G.p[0] / rr2, G.p[1] / rr2], lg = 8 + (nar ? 34 : 52) * (P.R / rr2) ** 2 * (P.GM / P.R ** 2) / 9.81e-3; Ink.arrow(x, sp[0] + u[0] * e, sp[1] + u[1] * e, sp[0] + u[0] * (e + l), sp[1] + u[1] * (e + l), GN, nar ? 3.4 : 4.4, '#070b1c'); if (lg > 11) Ink.arrow(x, sp[0] + d[0] * (e + 3), sp[1] + d[1] * (e + 3), sp[0] + d[0] * (e + 3 + lg), sp[1] + d[1] * (e + 3 + lg), OR, nar ? 3.4 : 4.4, '#070b1c'); x.restore(); }
        cup(x, ...sp, a + Math.PI * back, k * (there > 0 ? 1 - 0.85 * there : 1), t, n !== 1 && n !== 2 ? fl : 0); }
      if (G.won && G.end < 1.6 && !reduce && n > 2) for (let i = 0; i < 12; i++) { const q = i * TAU / 12 + 0.2, z = (nar ? 26 : 40) + (nar ? 46 : 80) * (1 - (1 - G.end / 1.6) ** 2) * (i % 2 ? 1 : 0.7); Deep.spark(x, sp[0] + z * Math.cos(q), sp[1] + z * Math.sin(q), (nar ? 6 : 9) * (1 - G.end / 1.6), i % 3 ? '#ffe04a' : '#b8ffd6'); }
    }
    if (n === 2) triangle(x, W, H, nar, I, lab);
    Drag.show(x, sets ? grips : []);
    /* speed and altitude, at the lower right */
    { const Y = H - (nar ? 16 : 22), g2 = nar ? 17 : 21, o = { a: 'right', s: nar ? 13 : 16.5, c: '#fff' }; let s = sv;
      if (n === 0 && G.st !== 'set' && G.F.far >= 0 && G.F.k !== 'fall' && sp && (sp[0] > W + 20 || sp[1] < -20 || there > 1)) { const u = G.st === 'over' ? 1 : clamp((G.tail || 0) / 0.8, 0, 1); lab(`Very far from Earth: ${f(mix(sv, G.F.far, soft(u)), 1)} km/s`, W - 12, Y, { ...o, c: u === 1 ? G.won ? '#b8ffd6' : '#ffb3a7' : '#fff' }); }
      else if (n === 2) { const away = G.st === 'over' && (G.won || !sp || sp[0] < -30 || sp[0] > W + 30 || sp[1] > H + 30); if (G.st !== 'set' && G.p) lab(`${away ? 'Very far away, from Earth' : 'Measured from Earth'}: ${f(away ? I0() : sv, 1)} km/s`, W - 12, nar ? H - 12 : H - 14, { ...o, s: nar ? 12.5 : 15 }); }
      else if (G.st !== 'set' || n === 0) { lab(`Speed: ${f(s, 2)} km/s`, W - 12, Y - g2, o); lab(`Altitude: ${km(Math.max(0, alt))} km`, W - 12, Y, o); if (n === 4 && G.st !== 'set' && /win|late|early/.test(G.F.k) && (G.ph === 'out' || G.st === 'over')) lab(`Lap: ${f(G.F.T * Math.min(1, G.st === 'over' ? 1 : G.t / 6), 1)} h`, W - 12, Y - 2 * g2, { ...o, c: G.won ? '#b8ffd6' : '#fff' }); } }
    /* Mr. Li on the screen. For the last delivery his window grows */
    { const last = G.mood === 'final', q = reduce ? 60 : G.mt, big = last ? soft(q / 0.7) : 0, w0 = nar ? 104 : 184, w = mix(w0, Math.min(W * 0.62, (H - 90) / 0.74), big), a = mix(12, (W - w) / 2, big), b = mix(H - w0 * 0.7 - 12, (H - w * 0.7) / 2 - (nar ? 6 : 8), big); call(x, a, b, w, time); if (last && q > HIT + 0.9) Ink.say(x, 'My coffee is in orbit too.', a + w * 0.585, b + w * 0.29, W, H, { side: 1, s: nar ? 13 : 16, top: 60, gap: 10 });
      if (last && dt && !reduce) for (const [T, s, o] of [[CATCH, 'pad', { gain: 0.6 }], [PULL, 'pad', { k: 1, gain: 0.8 }], [GULP - 0.2, 'sip', { gain: 0.8 }], [HIT, 'splat', { gain: 0.7 }]]) if (q >= T && q - dt < T) Sfx.play(s, o); }
    Game.banner(x, W, nar);
  }
  const I0 = () => G.F.c.far2 > 0 ? Math.sqrt(G.F.c.far2) : 0;
  /* stars that stream to the left, because the picture moves along with Earth */
  function wind(x, W, H, t) { x.lineCap = 'round'; for (let i = 0; i < 26; i++) { const v = 40 + 70 * rand(i), l = 10 + v * 0.22, y = rand(i + 50) * H, a = W + 40 - ((t * v + rand(i + 90) * (W + 80)) % (W + 80)); line(x, [[a, y], [a + l, y]], i % 3 ? '#39437c' : '#5a66a6', 1.4); } }
  /* the three velocities, to one scale: Earth's, the probe's measured from Earth, and the sum */
  function triangle(x, W, H, nar, I, lab) {
    const s = nar ? 2.5 : 4.5, w = nar ? 106 : 194, h = nar ? 88 : 142, a = 8, b = nar ? 58 : 56; let u = [0, -I.a]; if (G.st !== 'set' && G.p) { u = [...G.v]; if (G.st === 'over') { const e = soft(G.end / 0.5), z = [G.F.v[0] - 29.8, G.F.v[1]]; u = u.map((q, i) => mix(q, z[i], e)); } } const o = [a + (nar ? 8 : 14), b + (nar ? 24 : 38)], V = 29.8, e = [o[0] + V * s, o[1]], q = [e[0] + u[0] * s, e[1] - u[1] * s];
    box(x, a, b, w, h, 10, '#121a42', '#46528f', 1.5); txt(x, 'Measured from the Sun', a + w / 2, b + (nar ? 10 : 14), { a: 'center', s: nar ? 8.8 : 12.5, w: 700, c: '#c6d0f0' });
    const ar = (p, q2, c, z) => { const L = Math.hypot(q2[0] - p[0], q2[1] - p[1]), g = Math.atan2(q2[1] - p[1], q2[0] - p[0]), hd = Math.min(nar ? 6 : 9, L * 0.6); if (L < 2) return; line(x, [p, [q2[0] - hd * 0.7 * Math.cos(g), q2[1] - hd * 0.7 * Math.sin(g)]], c, z, 'butt'); poly(x, [q2, [q2[0] - hd * Math.cos(g - 0.45), q2[1] - hd * Math.sin(g - 0.45)], [q2[0] - hd * Math.cos(g + 0.45), q2[1] - hd * Math.sin(g + 0.45)]], c, null); };
    ar(o, e, CY, nar ? 2.4 : 3.4); ar(e, q, '#fff', nar ? 2.4 : 3.4); const z = nar ? 7 : 11, m = [o[0], o[1] + z], m2 = [q[0], q[1] + z]; ar(m, m2, YE, nar ? 2.4 : 3.4); const sum = Math.hypot(V + u[0], u[1]);
    txt(x, G.st === 'set' ? 'Probe: ?' : `Probe: ${f(sum, 1)} km/s`, a + w / 2, b + h - (nar ? 10 : 15), { a: 'center', s: nar ? 11.5 : 15.5, w: 800, c: G.st === 'over' ? G.won ? '#b8ffd6' : '#ffb3a7' : YE });
  }
  function setup() {
    $('gseg').querySelectorAll('button').forEach(b => { b.onclick = () => start(+b.dataset.v); }); $('gside').querySelectorAll('button').forEach(b => { b.onclick = () => { if (G.st === 'fly') return; if (G.st === 'over' && !G.won) { G.past = G.trail; ready(); } side(b.dataset.v); }; });
    $('ggo').onclick = go; $('gnew').onclick = () => { if (G.st !== 'fly') start(G.n); }; for (const id of ['ga', 'gh', 'gd']) $(id).addEventListener('input', () => { if (G.st === 'over' && !G.won) { if (G.trail.length > 2) G.past = G.trail; ready(); } });
    pick = OnPic('gside', 'c3', { back: WAY(-1), front: WAY(1) }); Sfx.use('jet', 'pad', 'sip', 'splat'); start(0); Game.setup({ canvas: 'c3', aria: 'A planet in space, a probe shaped like a coffee cup, the gate or lane it has to reach, and Mr. Li on a video call from Mars.', draw, leave() { pick(null); Sfx.cut(); if (G.st !== 'set') ready(); } });
  }
  return { G, setup, start, go, ready, draw, input, call, arms, L1, L2, side };
})();
