/* The game on the Skydiver and terminal speed page: Mr. Li's pizza falls out of the plane. Catch it at the right terminal speed, then land softly enough to keep
   the coffee in the mug. Load after kit.js, people.js, sound.js, game.js and bungee.js (the river, the goose and the splash come from there).

   The physics is the page's own: F_air = ½ρC_dAv², ρ = 1.2 kg/m³, C_d = 1.0 for a body or a stack of boxes and 1.5 for a parachute, g = 9.81 m/s².
   A jump: door (choose the area) > jump > catch > grab > ask (a question while they fall) > fall (choose the parachute or the height) > open > down > land.
   Nothing stops in between: the fall goes on while a student thinks. */
(() => {
  const { $, C, TAU, f, clamp, mix, txt, rr, line, disc, set, reduce } = Kit, B = Bungee, INK = B.INK, D = Math.PI / 180, rnd = Game.rnd;
  const g = 9.81, RHO = 1.2, CB = 1, CP = 1.5, OKV = 0.5, OKL = 0.3, OKD = 15;
  const sm = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); }, still = reduce ? 0 : 1;

  /* ---------- physics ---------- */
  const vt = (m, CA) => Math.sqrt(2 * m * g / (RHO * CA)), areaFor = (m, Cd, v) => 2 * m * g / (RHO * Cd * v * v), air = (CA, v) => 0.5 * RHO * CA * v * v;
  /* how much farther than the pizza he falls while his speed drops from v0 to the pizza's terminal speed */
  const lead = (v0, v) => v * v / g * Math.log((1 + v0 / v) / 2);
  /* one stretch of falling: mass m, C_d times area CA (a number or a function of time), from speed v. Returns [speed, distance] */
  function fall(m, CA, v, dt, t = 0) { const n = Math.max(1, Math.ceil(dt / 0.002)), h = dt / n, a = (t, v) => g - air(typeof CA === 'function' ? CA(t) : CA, v) / m; let s = 0; for (let i = 0; i < n; i++) { const a1 = a(t, v), a2 = a(t + h, v + a1 * h), w = v + (a1 + a2) / 2 * h; s += (v + w) / 2 * h; v = w; t += h; } return [v, s]; }
  const FILL = 4, chuteCA = (c, body, Ac) => body * (1 - c ** 3) + CP * Ac * c ** 3;

  /* ---------- the rounds ---------- */
  const CATCH = ['match', 'stack', 'chase'], ASK = ['steady', 'way', 'same', 'early'], LAND = ['area', 'open', 'spot'];
  function dealCatch(kind) {
    for (;;) {
      const M = rnd(72, 95, 1), mp = rnd(12, 20, 0.5), c = { kind, M, mp };
      if (kind === 'stack') { c.Ap = rnd(0.1, 0.14, 0.01); c.vp = vt(mp, CB * c.Ap); } else c.vp = rnd(38, 54, 0.5);
      c.need = c.vp; if (kind === 'chase') { c.gap = rnd(100, 200, 10); c.T = rnd(16, 26, 1); const dv = c.gap / c.T; if (dv < 5 || dv > 9) continue; c.need = c.vp + dv; }
      c.A = areaFor(M, CB, c.need); if (c.A < 0.3 || c.A > 0.74 || c.vp > 56) continue; return c;
    }
  }
  function dealLand(kind, c) {
    const m = +(c.M + c.mp).toFixed(1);
    for (;;) {
      const l = { kind, m }; if (kind === 'area') { l.need = rnd(4.5, 6.2, 0.1); l.w = 4; l.h = 500; l.d = l.w * l.h / l.need; }
      else if (kind === 'open') { l.Ac = rnd(28, 50, 1); l.need = vt(m, CP * l.Ac); l.w = rnd(3, 6, 0.5); l.d = rnd(150, 400, 10); l.h = l.need * l.d / l.w; if (l.need > 6.3 || l.need < 4.4 || l.h < 250 || l.h > 900) continue; }
      else { l.h = rnd(300, 800, 20); l.w = rnd(3, 6, 0.5); l.d = rnd(150, 500, 10); l.need = l.h * l.w / l.d; if (l.need < 4.5 || l.need > 6.2) continue; }
      l.A = kind === 'open' ? l.Ac : areaFor(m, CP, l.need); if (l.A < 14 || l.A > 57) continue; return l;
    }
  }
  /* what a choice leads to. The page and the tests both use these two */
  const judgeCatch = (c, A) => { const v = vt(c.M, CB * A), off = v - c.need; return { v, off, won: Math.abs(off) <= OKV + 1e-9 }; };
  const judgeLand = (l, q) => { const Ac = l.kind === 'open' ? l.Ac : q, h = l.kind === 'open' ? q : l.h, v = vt(l.m, CP * Ac), x = l.w * h / v - l.d; if (l.kind === 'open') return { v, Ac, h, x, won: Math.abs(x) <= OKD + 1e-9, how: Math.abs(x) <= OKD + 1e-9 ? 'win' : x > 0 ? 'river' : 'geese' }; const o = v - l.need, won = Math.abs(o) <= OKL + 1e-9; return { v, Ac, h, x, won, how: won ? 'win' : o > 0 ? 'spill' : 'river' }; };
  const FF = ['F<sub>air</sub> &lt; F<sub>g</sub>', 'F<sub>air</sub> = F<sub>g</sub>', 'F<sub>air</sub> &gt; F<sub>g</sub>'];
  const QS = {
    steady: { q: c => `He and his pizza now fall together at a steady ${f(c.vp)} m/s. Which is true?`, o: FF, ok: 1, yes: 'Right! The forces balance, so his speed stays the same.', no: ['With a larger F_g, would his speed stay the same?', '', 'With a larger F_air, would his speed stay the same?'] },
    way: { q: () => 'While the parachute opens, air resistance is larger than gravity. Which way does Mr. Li move then?', o: ['Up', 'He stops', 'Down'], ok: 2, yes: 'Right! He slows down, but he keeps moving down.', no: ['The net force is up. Has he turned around, or only slowed down?', 'The net force is up. What does that do to his speed?', ''] },
    same: { q: () => 'Under the parachute he will fall at a steady speed again, only much slower. How will the air resistance on him compare with right now?', o: ['Smaller', 'The same', 'Larger'], ok: 1, yes: 'Right! At any steady speed it balances gravity.', no: ['At a steady speed, which force must it balance?', '', 'At a steady speed, which force must it balance?'] },
    early: { q: () => 'Think back to just after he jumped, while he was still speeding up. Which was true then?', o: FF, ok: 0, yes: 'Right! F_g was larger, so he sped up.', no: ['', 'With balanced forces, would he speed up?', 'He was speeding up on the way down. Which way was the net force?'] },
  };

  /* ---------- state ---------- */
  const J = { n: 0, lap: 0, st: 'door', t: 0, v: 0, gap: 0, tries: 0 }; let clock = 0, side = 0, dist = 0, hist = [], bag = [];
  const go = (st, o = {}) => Object.assign(J, { st, t: 0 }, o);
  const kinds = () => J.lap ? bag[J.n] : [CATCH[J.n], ASK[J.n], LAND[J.n]];
  function shuffle() { const s = q => q.slice().map(v => [Game.random(), v]).sort((a, b) => a[0] - b[0]).map(v => v[1]), a = s(CATCH), b = s(ASK), c = s(LAND); bag = a.map((v, i) => [v, b[i], c[i]]); }
  const u2 = s => `<span class="nb">${s}</span>`;
  /* on the full screen the words in the panel are hidden. The quick question has to stay, or its answers mean nothing */
  { const s = document.createElement('style'); s.textContent = 'html.full.bare .panel #gnote.q{display:block;order:-2;flex:1 1 280px;max-width:620px;margin:0}html.full.bare .panel .forG>.gask{flex:1 1 300px;max-width:460px}.dk:has(>.gask:not([hidden]))>span{visibility:hidden}.dk>.gask{position:absolute;inset:0 8px 4px;display:flex;align-items:center;justify-content:center;gap:8px;margin:0}.dk>.gask .btn.btn{flex:1 1 0;max-width:170px}.dk>.gask .btn.btn:disabled{opacity:.55}.dk>.gask .btn.btn[aria-pressed=true]{background:#ffd60a;opacity:1}'; document.head.append(s); }
  /* the full screen of a phone has room for the question or its answers, not for both: there the answers stand on the strip under the picture, where the buttons are */
  const seat = (() => { const a = $('gask'), home = document.createComment(''), small = matchMedia('(max-width:600px),(max-width:960px) and (max-height:500px)'); a.before(home); return () => { const h = document.documentElement.classList, dk = document.querySelector('.dk'), up = dk && J.st === 'ask' && small.matches && h.contains('full') && h.contains('bare'); if (up && a.parentNode !== dk) dk.append(a); else if (!up && a.parentNode === dk) home.after(a); }; })();
  function note() {
    const c = J.c, l = J.l, e = $('gnote'); let t; e.classList.toggle('q', J.st === 'ask'); seat();
    if (J.st === 'ask') t = '<b>Quick question.</b> ' + QS[J.q].q(c);
    else if (part() === 'catch') t = { match: `Mr. Li’s pizza order fell out of the plane! It falls at a steady ${u2(f(c.vp) + ' m/s')}. He dives until he’s just above it. Which body area gives him the pizza’s speed, so that he can grab it?`,
      stack: `This order has no speed on it, only a mass and an area. Work out the pizza’s terminal speed. Then find the body area that makes Mr. Li fall just as fast.`,
      chase: `Both fall at steady speeds, with the pizza ${u2(c.gap + ' m')} below. Mr. Li must reach it in ${u2(c.T + ' s')}. Slower, and it’s too late for the parachute. Faster, and he hits the boxes too hard to hold on.` }[c.kind] + ` Within ${u2(OKV + ' m/s')} counts.`;
    else t = { area: `He has his pizza and his coffee. Landing at ${u2(f(l.need) + ' m/s')} keeps the coffee in the mug. Any slower, and the wind carries him past the X into the river. Find the parachute’s area. Within ${u2(OKL + ' m/s')} counts.`,
      open: `The wind blows him sideways all the way down, and the X is ${u2(l.d + ' m')} downwind. At what height should the parachute be fully open, so that he comes down on the X? Within ${u2(OKD + ' m')} counts.`,
      spot: `The parachute is fully open at ${u2(l.h + ' m')}, and the X is ${u2(l.d + ' m')} downwind. Find the parachute area that brings him down on the X. His landing speed has to be within ${u2(OKL + ' m/s')}.` }[l.kind];
    set(e, t);
  }
  const part = () => /door|jump|catch|grab|gone|ask/.test(J.st) ? 'catch' : 'land', sliderId = () => part() === 'catch' ? 'ga' : J.l && J.l.kind === 'open' ? 'gh' : 'gc', val = id => +$(id).value;
  const HEAD = () => J.lap ? 'New order! ' : `Jump ${J.n + 1} of 3: `;
  const goal = () => part() === 'catch' ? { match: 'match the speed of the pizza', stack: 'find the pizza’s speed, then match it', chase: 'catch up with the pizza in time' }[J.c.kind] : { area: 'now land without spilling the coffee', open: 'now land on the X, in this wind', spot: 'now land on the X, in this wind' }[J.l.kind];
  const headline = () => Game.say(J.lap ? (q => q[0].toUpperCase() + q.slice(1))(goal()) : HEAD() + goal());
  /* getting ready in the plane: he pushes up his glasses, tugs a strap, takes hold of the door, slides it open and steps to the edge. t: seconds into the scene, which ends at READY.
     The first flight has all of it, close up. The next ones begin at the door, and a try after a miss is a quick one that ends in the jump. hurry: 0 to 1 while Jump! or a tap on the picture
     takes him straight to the edge. With reduced motion he is there from the start */
  const READY = 4.5, scn = { t: 0, rate: 1, close: 1, hurry: -1 };
  const ready = kind => { const [t, rate, close] = { full: [0, 1, 1], next: [1.5, 1.15, 0.35], again: [1.75, 2.2, 0] }[kind]; Object.assign(scn, reduce ? { t: READY, hurry: -1 } : { t, rate, close, hurry: -1 }); };
  const hurry = () => { if (scn.t < READY && scn.hurry < 0) scn.hurry = 0; };
  function newCatch() { if (!J.c) ready('full'); else if (J.st !== 'door') ready('next'); const [a, q] = kinds(); J.c = dealCatch(a); J.q = q; J.tries = 0; J.l = null; go('door', { won: false, held: 0, auto: 0 }); Game.set('ga', 0.2); headline(); }
  function newLand() { J.l = dealLand(kinds()[2], J.c); J.tries = 0; go('fall', { v: J.c.vp, won: false }); Game.set('gc', 10); Game.set('gh', 100); headline(); }
  const start = () => { shuffle(); J.n = 0; J.lap = 0; newCatch(); };

  /* after a miss the graph stays until a new choice is made */
  for (const i of ['ga', 'gc', 'gh']) $(i).addEventListener('input', () => { J.touch = true; });
  /* the button: jump, open the parachute, or go on */
  function press() {
    J.touch = false;
    if (J.st === 'gone' && !reduce) { ready('again'); go('door', { v: 0, held: 0, auto: 1 }); Sfx.ready(0); return; }
    if (J.st === 'door' || J.st === 'gone') {
      J.auto = 0; hurry();
      const c = J.c, A = val('ga'), r = judgeCatch(c, A); J.r = r; hist = [];
      /* the dive before the numbers count. He is already at his steady speed for a chase, and 12 m/s faster than the pizza otherwise */
      const v0 = c.kind === 'chase' ? r.v : c.need + 12, vd = c.kind === 'chase' ? r.v * 1.0001 : vt(c.M, CB * 0.17); J.v0 = Math.min(v0, vd * 0.985); J.vd = vd; J.t0 = vd / g * Math.atanh(J.v0 / vd);
      J.gap = c.kind === 'chase' ? c.gap : lead(J.v0, c.vp); J.g0 = J.gap; J.A = A; J.held = 0; J.hit = 0; go('jump', { v: 0 }); headline(); Sfx.ready(0);
    } else if (J.st === 'fall' || (J.st === 'land' && J.over && !J.won)) {
      const l = J.l, q = val(sliderId()); J.r = judgeLand(l, q); hist = []; J.held = 1; J.over = false; go('open', { v: J.c.vp, c1: 0 }); headline(); Sfx.ready(0);
    } else if (J.st === 'land' && J.won) { J.n++; if (J.n === 3) { J.n = 0; J.lap++; shuffle(); } newCatch(); }
  }
  $('view').addEventListener('click', () => { if (Game.on && J.st === 'door') hurry(); });
  $('ggo').onclick = press; $('gnew').onclick = () => { if (/door|gone/.test(J.st)) newCatch(); else if (J.st === 'fall' || J.st === 'land' && J.over) newLand(); };
  const opts = [...document.querySelectorAll('#gask button')];
  opts.forEach((b, i) => { b.onclick = () => { if (J.st !== 'ask' || J.right) return; const q = QS[J.q], ok = i === q.ok; Game.done(ok); if (ok) { J.right = clock; Game.say(plain(q.yes), 'win'); } else Game.say('Not quite. ' + plain(q.no[i]), 'miss'); opts.forEach(z => z.setAttribute('aria-pressed', z === b)); }; });
  const plain = t => t.replace('F_air', 'air resistance').replace('F_g', 'gravity').replace('larger gravity', 'larger force of gravity').replace('Right! gravity', 'Right! Gravity');

  const HINT = { match: ['At terminal speed, which two forces are equal?', 'A larger area means a lower terminal speed.'], stack: ['Which two forces are equal on the pizza?', 'Mr. Li needs the same speed, but he has his own mass.'], chase: ['How much faster than the pizza must he fall?', 'Gap ÷ time gives the extra speed.'], area: ['Which two forces are equal on the way down?', 'A larger parachute means a lower speed.'], open: ['How long does the wind push him?', 'Find his terminal speed first, then the time.'], spot: ['How long does the wind need to reach the X?', 'Height ÷ time gives his speed.'] };
  const hint = k => HINT[k][Math.min(J.tries++, 1)];
  function missCatch() { const c = J.c, r = J.r; Game.done(false); go('gone'); const say = c.kind === 'chase' ? r.off > 0 ? 'Too fast! The boxes bounced right off him. ' : `Too slow: still ${f(Math.max(1, J.gap), 0)} m away. ` : r.off > 0 ? `Too fast: he shot past it. His steady speed is ${f(r.v)} m/s. ` : `Too slow: at a steady ${f(r.v)} m/s, the pizza gets away. `; Game.say(say + hint(c.kind), 'miss'); }

  /* on a phone the question can lie below the screen: move the page up just enough to show its answers */
  const peek = () => { const d = $('gask').getBoundingClientRect().bottom - innerHeight + 14; if (d > 4 && d < 420) scrollBy({ top: d, behavior: reduce ? 'auto' : 'smooth' }); };

  /* ---------- time ---------- */
  const JUMP = 3.1; let rate = 1;
  function advance(dt) {
    clock += dt; J.t += dt; const c = J.c; rate = 1; if (scn.hurry >= 0) { scn.hurry += dt / 0.32; if (scn.hurry >= 1) { scn.t = READY; scn.hurry = -1; } } else if (J.st === 'door') scn.t = Math.min(READY, scn.t + dt * scn.rate); if (J.st === 'door' && J.auto && scn.t >= READY) press();
    if (J.st === 'jump') { rate = J.t0 / JUMP; J.v = J.vd * Math.tanh(g * Math.min(J.t * rate, J.t0) / J.vd); if (J.t >= JUMP) go('catch', { v: J.v0, s: 0 }); }
    else if (J.st === 'catch') {
      const chase = c.kind === 'chase', r = J.r; rate = chase ? c.T / 6 : 1.2; const h = dt * rate; J.s += h; if (hist.length < 900) hist.push([J.s, J.v]);
      if (chase) { J.gap -= (r.v - c.vp) * h; const bang = J.gap <= 0; if (bang && r.won) { J.gap = 0; go('grab', { held: 1, told: 0 }); } else if (bang && !J.hit) { J.hit = clock; } if (J.hit && clock - J.hit > 0.25 || !bang && J.s > (r.won ? c.T + 3 : c.T + 0.6) && !J.hit) missCatch(); }
      else { const [v, s] = fall(c.M, CB * J.A, J.v, h); J.v = v; J.gap -= s - c.vp * h; if (r.won) { if (J.s > 6.2) go('grab', { held: 1, told: 0 }); } else if (J.s > 8.4 || (r.off > 0 ? J.gap < -4 : J.v < c.vp - 0.3 && J.gap > 4)) missCatch(); /* once he is 4 m past it, or falls behind it: Jump again comes up at once, and he falls on (Johnson, Dec 28) */ }
    } else if (J.st === 'gone') { if (c.kind !== 'chase' && J.s < 8.4) { rate = 1.2; const h = dt * rate, [v, s] = fall(c.M, CB * J.A, J.v, h); J.s += h; J.v = v; J.gap -= s - c.vp * h; if (hist.length < 900) hist.push([J.s, v]); } else J.gap -= (J.v - c.vp) * dt; J.gap = clamp(J.gap, -400, 400); if (J.hit) J.gap = Math.min(J.gap, -0.1); }
    else if (J.st === 'grab') { J.held = 1; J.v = mix(J.v, c.vp, 1 - Math.exp(-dt * 2.5)); if (!J.told) { J.told = 1; J.won = true; Game.done(true); Game.say(c.kind === 'chase' ? 'Oof! Caught it, right on time.' : 'Got it! At the same speed, the pizza just floats beside him.', 'win'); } if (J.t > 2.4) { J.told = 0; J.right = 0; opts.forEach((b, i) => { b.innerHTML = QS[J.q].o[i]; b.setAttribute('aria-pressed', 'false'); }); go('ask', { v: c.vp }); setTimeout(peek, 80); } }
    else if (J.st === 'ask') { if (J.right && clock - J.right > 2.6) newLand(); else if (!J.right && J.t > 0.6 && Game.kind === 'win') Game.say('Quick question while he falls'); }
    else if (J.st === 'open') { rate = 1.3; const h = dt * rate, body = 2 * J.l.m * g / (RHO * c.vp * c.vp), [v] = fall(J.l.m, t => chuteCA(clamp(t / FILL, 0, 1), body, J.r.Ac), J.v, h, J.t * rate - h); J.v = v; J.c1 = clamp(J.t * rate / FILL, 0, 1); hist.push([J.t * rate, J.v]); if (J.c1 >= 1 && J.t * rate > FILL + 0.8) { go('down', { H: J.r.h, v: J.r.v, c1: 1 }); } }
    else if (J.st === 'down') { rate = 1 + J.H / 7; J.H -= J.r.v * rate * dt; if (J.H <= 0) { J.H = 0; go('land', { over: false, told: 0, t: 0 }); } }
    else if (J.st === 'land') { const w = J.r.won; if (!J.told && J.t > (w ? 0.55 : 0.2)) { J.told = 1; finish(); } if (J.t > (w ? 1.7 : 0.2)) J.over = true; }
  }
  function finish() {
    const l = J.l, r = J.r; J.won = r.won; Game.done(r.won); if (r.won && J.n === 2 && !J.lap) window.Over && Over.end({ won: true, after: 3.4 }); const off = f(Math.abs(r.x), 0);
    if (r.won) return Game.say(J.n === 2 && !J.lap ? 'Right on the X! Three orders saved, and not a drop spilled.' : l.kind === 'area' ? 'Soft landing! Not a drop of coffee spilled.' : 'Right on the X, with hot pizza and a full mug!', 'win');
    Game.say((l.kind === 'open' ? r.how === 'river' ? `He drifted ${off} m too far, into the Rideau. ` : `He landed ${off} m short, on the geese’s lunch. ` : r.how === 'spill' ? `${f(r.v)} m/s is too fast: he’s wearing his coffee! ` : `At ${f(r.v)} m/s, he drifted into the Rideau. `) + hint(l.kind), 'miss');
  }

  /* ---------- small shapes. Paths are in metres, y down ---------- */
  const P0 = (x, list, k) => B.art(x, list, k);
  const at = (x, a, b, k, turn, fn) => { x.save(); x.translate(a, b); if (turn) x.rotate(turn); x.scale(k, k); fn(); x.restore(); };
  /* letters with subscripts: C_d, F_air */
  function rich(x, t, px, py, s, c, a = 'left', w = 700) {
    const q = []; t.split(/([A-Za-zρ]_[a-z]+)/).forEach(p => { const m = /^(.)_([a-z]+)$/.exec(p); if (m) q.push([m[1], 0], [m[2], 1]); else if (p) q.push([p, 0]); }); const W = q.reduce((n, [p, u]) => n + Kit.width(x, p, u ? s * 0.74 : s, w), 0); if (a === 'center') px -= W / 2; else if (a === 'right') px -= W; for (const [p, u] of q) px += txt(x, p, px, py + (u ? s * 0.3 : 0), { s: u ? s * 0.74 : s, w, c }); return W;
  }
  const inks = new WeakMap(), inked = x => { let q = inks.get(x); if (!q) inks.set(x, q = new Proxy(x, { get(o, p) { const v = o[p]; return typeof v === 'function' ? v.bind(o) : v; }, set(o, p, v) { o[p] = v === People.EDGE ? INK : v; return true; } })); return q; };

  /* ---------- Mr. Li from the side, facing right. Every pose is a set of angles, so no limb can change its length ----------
     lean: 0 upright, 90 flat on his belly, more is head down. A limb's angle is 0 along the body toward the feet, 90 straight out in front, 180 past the head.
     t1, k1: thigh and knee of the near leg, t2, k2 of the far leg; s1, e1: shoulder and elbow of the near arm, s2, e2 of the far arm, which holds the mug; pt: toes pointed; look: tilt of the head */
  const LEN = { back: 0.46, up: 0.27, fore: 0.25, thigh: 0.4, shin: 0.37 }, HEADR = 0.148;
  const POSE = {
    door: { lean: 24, t1: 74, k1: 104, t2: 58, k2: 100, s1: 62, e1: 40, s2: 26, e2: 92, pt: 0, look: 14 },
    fall: { lean: 90, t1: -12, k1: 62, t2: -22, k2: 48, s1: 122, e1: 28, s2: 18, e2: 96, pt: 58, look: 32 },
    hang: { lean: 2, t1: 14, k1: 22, t2: 2, k2: 14, s1: 14, e1: 6, s2: 30, e2: 82, pt: 24, look: 4 },
    coil: { lean: 33, t1: 88, k1: 118, t2: 74, k2: 114, s1: -18, e1: 46, s2: 28, e2: 94, pt: 4, look: 18 },
    spring: { lean: 52, t1: 28, k1: 26, t2: 4, k2: 34, s1: 112, e1: 26, s2: 28, e2: 90, pt: 30, look: 24 },
    flex: { lean: 24, t1: 78, k1: 92, t2: 58, k2: 88, s1: 26, e1: 8, s2: 40, e2: 80, pt: 0, look: 12 },
    stand: { lean: 1, t1: 7, k1: 7, t2: -7, k2: 3, s1: 12, e1: 8, s2: 30, e2: 86, pt: 0, look: 0 },
    sad: { lean: 7, t1: 8, k1: 9, t2: -7, k2: 4, s1: 10, e1: 6, s2: 24, e2: 74, pt: 0, look: 13 },
  };
  const blend = (a, b, u) => { const o = {}; for (const i in a) o[i] = mix(a[i], b[i], u); return o; };
  const tilt = A => Math.acos(clamp((A - 0.2) / 0.6, 0, 1)) / D * 0.86, falling = A => { const w = tilt(A); return { ...POSE.fall, lean: 90 + w, look: 32 + w * 0.88, t1: -10 + w * 0.12, k1: 62 - w * 0.55, t2: -24 + w * 0.08, k2: 48 - w * 0.44 }; };
  /* joints in metres from the hip, y down */
  function joints(p) {
    const l = p.lean * D, U = [Math.sin(l), -Math.cos(l)], F = [Math.cos(l), Math.sin(l)], dir = s => { const q = s * D; return [-Math.cos(q) * U[0] + Math.sin(q) * F[0], -Math.cos(q) * U[1] + Math.sin(q) * F[1]]; }, add = (a, d, n) => [a[0] + d[0] * n, a[1] + d[1] * n], body = (u, w) => [U[0] * u + F[0] * w, U[1] * u + F[1] * w];
    const arm = (s, e) => { const a = body(LEN.back - 0.055, 0.02), b = add(a, dir(s), LEN.up), h = add(b, dir(s + e), LEN.fore); return [a, b, h]; }, leg = (t, k) => { const b = add([0, 0], dir(t), LEN.thigh), d = dir(t - k); return { p: [[0, 0], b, add(b, d, LEN.shin)], d }; };
    const nk = body(LEN.back + 0.03, 0.005), ph = mix(p.lean, p.look, 0.5) * D, hd = [nk[0] + 0.168 * Math.sin(ph), nk[1] - 0.168 * Math.cos(ph)]; return { U, F, body, l1: { ...leg(p.t1, p.k1), pt: p.p1 }, l2: { ...leg(p.t2, p.k2), pt: p.p2 }, a1: arm(p.s1, p.e1), a2: arm(p.s2, p.e2), nk, hd };
  }
  /* the turns of the ankles that lay both soles flat on the ground */
  const flat = p => { const q = (t, k) => { const y = (90 + p.lean - (t - k)) * D; return Math.atan2(Math.cos(y), Math.sin(y)) / D; }; return { p1: q(p.t1, p.k1), p2: q(p.t2, p.k2) }; };
  const soles = j => Math.max(j.l1.p[2][1], j.l2.p[2][1]) + 0.075;
  /* the angles that bring a hand to a point (metres from the hip). bend: which way the elbow goes */
  function reach(p, to, bend = 1) { const j = joints(p), a = j.a1[0], dx = to[0] - a[0], dy = to[1] - a[1], r = clamp(Math.hypot(dx, dy), 0.06, LEN.up + LEN.fore - 0.004), th = Math.atan2(dy, dx), q = Math.acos(clamp((LEN.up ** 2 + r * r - LEN.fore ** 2) / (2 * LEN.up * r), -1, 1)), in1 = Math.acos(clamp((LEN.up ** 2 + LEN.fore ** 2 - r * r) / (2 * LEN.up * LEN.fore), -1, 1)); /* a screen angle ψ belongs to the swing s = 90 + lean - ψ */ const s = 90 + p.lean - (th + bend * q) / D; return [((s + 90) % 360 + 360) % 360 - 90, bend * (180 - in1 / D)]; }
  /* the angles that put an ankle at a point (metres from the hip), knee to the front, and the turn that lays the shoe flat */
  function tread(p, to) { const r = clamp(Math.hypot(...to), 0.2, LEN.thigh + LEN.shin - 0.004), th = Math.atan2(to[1], to[0]), A = LEN.thigh, S = LEN.shin, q = Math.acos(clamp((A * A + r * r - S * S) / (2 * A * r), -1, 1)), k = 180 - Math.acos(clamp((A * A + S * S - r * r) / (2 * A * S), -1, 1)) / D, t = 90 + p.lean - (th - q) / D, y = (90 + p.lean - (t - k)) * D; return [t, k, Math.atan2(Math.cos(y), Math.sin(y)) / D]; }
  /* at the edge he crouches on flat soles, his free hand on his thigh */
  { const d = POSE.door; [d.s1, d.e1] = reach(d, [0.2, 0.07]); Object.assign(d, flat(d)); }
  /* the scene at a time t, in metres from the middle of the doorway, y down. Hands and feet are led to places, and the elbows and knees follow, so nothing jumps and no foot slides */
  const EDGEHIP = [0.02, 0.66 - soles(joints(POSE.door))];
  function scene(t) {
    const w = (a, b) => sm((t - a) / (b - a)), end = joints(POSE.door), open = sm(clamp((t - 2.2) / 1.25, 0, 1) ** 1.2), leave = w(3.5, 4.35), pull = clamp(open * 1.05, 0, 1), edge = 0.67 - 1.32 * open;
    /* his weight: a little forward to take hold, then back with the door, then up to the edge */
    const hip = [mix(mix(mix(0, 0.09, w(1.72, 2.18)), -0.235, pull), EDGEHIP[0], leave), mix(mix(0.1, 0.125, w(1.65, 2.2)) + 0.02 * Math.sin(Math.PI * pull) - 0.012 * Math.sin(Math.PI * w(0.25, 0.95)), EDGEHIP[1], leave)];
    let p = { ...POSE.door, lean: mix(mix(mix(15, 25, w(1.6, 2.2)), 3, pull) + 3 * (w(1.45, 1.63) - w(1.65, 1.82)), POSE.door.lean, leave), look: mix(mix(mix(4, 10, w(0.35, 0.7)), 16, w(1.5, 2)) - 12 * w(2.3, 3.2), POSE.door.look, leave) };
    const step = (from, to, a, b, up) => { const q = w(a, b); return [mix(from[0], to[0], q) - hip[0], mix(from[1], to[1], q) - up * Math.sin(Math.PI * q) - hip[1]]; }, at = l => [EDGEHIP[0] + l.p[2][0], EDGEHIP[1] + l.p[2][1]];
    const n = tread(p, step([0.2, 0.59], at(end.l1), 3.95, 4.35, 0.035)), f = tread(p, step([-0.27, 0.59], at(end.l2), 3.55, 4.02, 0.06)); p.t1 = n[0]; p.k1 = n[1]; p.p1 = n[2]; p.t2 = f[0]; p.k2 = f[1]; p.p2 = f[2];
    /* the near hand: at rest, to his glasses, down the strap for a tug, onto the door and along with it, and forward again. The mug stays in the other one */
    const j = joints({ ...p, s1: 40, e1: 55 }), nudge = 0.022 * (w(0.9, 1.04) - w(1.1, 1.2)), tug = 0.06 * (w(1.5, 1.63) - w(1.67, 1.78)), path = [[j.a1[2], 0, 0.001], [[j.hd[0] + 0.165, j.hd[1] + 0.05 - nudge], 0.42, 0.88], [[j.body(0.29, 0.1)[0], j.body(0.29, 0.1)[1] + tug], 1.14, 1.5], [[edge - hip[0] + 0.012, 0.015 - hip[1]], 1.74, 2.16], [joints(p).a1[2], 3.5, 4.1]];
    let h = path[0][0]; for (const [q, a, b] of path.slice(1)) { const u = w(a, b); h = [mix(h[0], q[0], u), mix(h[1], q[1], u)]; }
    h[1] += 0.12 * Math.sin(Math.PI * w(3.5, 4.1));
    if (t < READY) { [p.s1, p.e1] = reach(p, h); if (p.s1 > 180) p.s1 -= 360; } else { p = { ...POSE.door }; }
    return { p, hip, open, grip: w(2.04, 2.16) - w(3.5, 3.6), dim: 1 - sm(open * 1.7), near: w(0.02, 0.85) - w(3.5, 4.5), gust: w(2.5, 3) - w(3.6, 4.3) };
  }
  function getReady() {
    const a = scene(scn.t), z = q => 1 + 1.05 * scn.close * q; if (scn.hurry < 0) return { ...a, zoom: z(a.near) };
    const b = scene(READY), u = sm(scn.hurry), p = {}; for (const i in a.p) p[i] = mix(a.p[i], b.p[i] ?? 0, u); return { p, hip: a.hip.map((q, i) => mix(q, b.hip[i], u)), open: mix(a.open, 1, sm(scn.hurry * 1.5)), grip: a.grip * (1 - sm(scn.hurry * 4)), dim: a.dim * (1 - u), gust: 0, zoom: mix(z(a.near), 1, u) };
  }
  const COL = { top: '#4f586a', far: '#3b4252', rib: '#343b49', jeans: '#38578c', farJ: '#273e66', shoe: '#8a5530', farS: '#6e4426', skin: People.SKIN, farSkin: '#d9a87e', pack: '#2f4d80', strap: '#22385f' };
  const seg = (x, q, w, c, k, e) => People.limb(x, q.map(z => [z[0] * k, z[1] * k]), w[0] * k, w[1] * k, c, INK, e);
  /* o: mug (null or { fill, lid, tilt }), pack (0 flat to 1 full), mood, airy (hair lifted), k: pixels to a metre. (px, py): his hip */
  function li(x, px, py, k, p, o = {}) {
    if (k < FINE) { const f = k / FINE, me = {}, go = fn => { x.save(); x.translate(px, py); x.scale(f, f); fn(); x.restore(); }; go(() => Object.assign(me, li(x, 0, 0, FINE, p, o))); return { j: me.j, near: () => go(me.near) }; }
    const j = joints(p), e = clamp(k * 0.02, 1, 2.2), V = z => [z[0] * k, z[1] * k]; x.save(); x.translate(px, py); x.lineJoin = x.lineCap = 'round';
    const shoe = (l, c) => { const d = l.d, n = [d[1], -d[0]], q = (l.pt ?? p.pt) * D, a = [n[0] * Math.cos(q) + d[0] * Math.sin(q), n[1] * Math.cos(q) + d[1] * Math.sin(q)], s = [-a[1], a[0]], T = (u, w) => { const z = l.p[2]; return [(z[0] + a[0] * u + s[0] * w) * k, (z[1] + a[1] * u + s[1] * w) * k]; }, path = (q, fill, w) => { x.beginPath(); q.forEach((z, i) => z.length === 4 ? x.quadraticCurveTo(...T(z[0], z[1]), ...T(z[2], z[3])) : x[i ? 'lineTo' : 'moveTo'](...T(...z))); if (fill) { x.closePath(); x.strokeStyle = INK; x.lineWidth = e * 2; x.stroke(); x.fillStyle = fill; x.fill(); } else { x.strokeStyle = w; x.lineWidth = Math.max(0.9, 0.013 * k); x.stroke(); } };
      path([[-0.062, -0.03], [-0.07, 0.064], [0.158, 0.064], [0.165, 0.012, 0.1, 0], [0.06, -0.01, 0.05, -0.045]], c); if (k > 34) { path([[-0.066, 0.046], [0.155, 0.046]], 0, '#2a1a12'); path([[0.052, -0.012], [0.086, 0.01]], 0, '#f2dcc0'); } };
    /* a white sock shows between the shoe and the trouser leg, which ends in a straight hem d before the ankle */ 
    const cuffed = (x, kn, an, d, w, edge, e, draw) => { const l = Math.hypot(an[0] - kn[0], an[1] - kn[1]) || 1, u = (an[0] - kn[0]) / l, v = (an[1] - kn[1]) / l, P = (s, t) => [an[0] - u * s - v * t, an[1] - v * s + u * t], b = w * 0.8 + e; x.save(); x.beginPath(); x.rect(-1e4, -1e4, 2e4, 2e4); [P(d, -b), P(d, b), P(-3 * w, b), P(-3 * w, -b)].forEach((q, i) => x[i ? 'lineTo' : 'moveTo'](...q)); x.closePath(); x.clip('evenodd'); draw(); x.restore(); x.strokeStyle = edge; x.lineWidth = e; x.lineCap = 'butt'; x.beginPath(); x.moveTo(...P(d - e / 2, -w / 2 - e)); x.lineTo(...P(d - e / 2, w / 2 + e)); x.stroke(); x.lineCap = 'round'; };
    const leg = (l, c, s) => { const a = l.p[2], b = l.p[1], K = q => [q[0] * k, q[1] * k]; seg(x, [[mix(a[0], b[0], 0.4), mix(a[1], b[1], 0.4)], a], [0.08, 0.08], c === COL.jeans ? '#fbfcfe' : '#d5dce6', k, e); shoe(l, s); cuffed(x, K(b), K(a), 0.1 * k, 0.112 * k, INK, e, () => seg(x, [l.p[0], b, [mix(a[0], b[0], 0.06), mix(a[1], b[1], 0.06)]], [0.165, 0.105], c, k, e)); };
    /* an open hand is the one on the front page; a closed one is a fist: fingers side by side round what it holds */
    const open = (q, c, side) => { const [, b, h] = q; People.hand(x, V([mix(b[0], h[0], 0.9), mix(b[1], h[1], 0.9)]), Math.atan2(h[1] - b[1], h[0] - b[0]), HEADR * k, side, c, INK, e); };
    const sleeve = (q, c, seam) => { const [a, b, h] = q, w = [mix(b[0], h[0], 0.94), mix(b[1], h[1], 0.94)], v = [mix(b[0], h[0], 0.8), mix(b[1], h[1], 0.8)], L = Math.hypot(h[0] - b[0], h[1] - b[1]) || 1, n = [-(h[1] - b[1]) / L * 0.041, (h[0] - b[0]) / L * 0.041]; seg(x, [a, b, w], [0.118, 0.084], c, k, e); if (k > 30) line(x, [V([v[0] - n[0], v[1] - n[1]]), V([v[0] + n[0], v[1] + n[1]])], seam, Math.max(0.9, 0.013 * k)); };
    const M = list => { x.save(); x.scale(k, k); x.rotate(p.lean * D); P0(x, list, k); x.restore(); }; /* body axes: x forward, y toward the feet */
    /* far side */
    /* the mug stays upright, with the handle on the side of his hand and his fingers through it. It swings round as his forearm does */
    { const [, b, h] = j.a2, L = Math.hypot(h[0] - b[0], h[1] - b[1]) || 1, d = [(h[0] - b[0]) / L, (h[1] - b[1]) / L]; if (o.mug) { const s = o.mug.side ?? clamp(d[0] * 2.6, -1, 1), z = (o.mug.tilt || 0) * D, g = [h[0] + d[0] * 0.03, h[1] + d[1] * 0.03]; sleeve(j.a2, COL.far, '#272d38'); mug(x, ...V([g[0] + 0.12 * s * Math.cos(z), g[1] + 0.12 * s * Math.sin(z)]), k, { ...o.mug, side: s }); fist(x, ...V(g), k, COL.farSkin, Math.PI / 2 + z * (s < 0 ? -1 : 1), 3, s < 0 ? -1 : 1); } else { open(j.a2, COL.farSkin, -1); sleeve(j.a2, COL.far, '#272d38'); } }
    leg(j.l2, COL.farJ, COL.farS);
    /* parachute pack */
    { const q = 0.06 + 0.13 * (o.pack ?? 1); M([[`M-.05 -.44L${-0.09 - q} -.4Q${-0.12 - q} -.24 ${-0.09 - q} -.06L-.05 -.03Z`, COL.pack, INK], ...(q > 0.1 ? [[`M${-0.1 - q} -.27L-.07 -.27M${-0.1 - q} -.16L-.07 -.16`, 0, COL.strap, 0.016], [`M${-0.09 - q * 0.6} -.36L${-0.09 - q * 0.2} -.33`, 0, '#ffd23f', 0.03]] : [])]); }
    /* neck, then seat, sweater, harness */
    seg(x, [j.body(LEN.back - 0.02, 0.006), [mix(j.nk[0], j.hd[0], 0.4), mix(j.nk[1], j.hd[1], 0.4)]], [0.118, 0.112], COL.skin, k, e);
    M([['M-.085 -.07Q-.1 .02 -.06 .07Q.02 .1 .07 .06Q.095 0 .085 -.07Z', COL.jeans, INK], ['M-.074 -.014Q-.076 -.1 -.1 -.2Q-.13 -.3 -.12 -.395Q-.11 -.462 -.05 -.486L.058 -.486Q.112 -.455 .122 -.37Q.126 -.26 .1 -.15Q.09 -.08 .088 -.014Q0 .006 -.074 -.014Z', COL.top, INK]]);
    if (k > 30) M([['M-.074 -.046Q0 -.026 .088 -.046', 0, COL.rib, 0.013], ['M-.052 -.47Q.004 -.452 .06 -.47', 0, COL.rib, 0.013]]);
    if (o.wet) { x.save(); x.scale(k, k); x.rotate(p.lean * D); x.clip(Game.path('M-.074 -.014Q-.076 -.1 -.1 -.2Q-.13 -.3 -.12 -.395Q-.11 -.462 -.05 -.486L.058 -.486Q.112 -.455 .122 -.37Q.126 -.26 .1 -.15Q.09 -.08 .088 -.014Q0 .006 -.074 -.014Z')); P0(x, [['M.13 -.42Q.03 -.44 .04 -.36Q.02 -.3 .05 -.27Q.03 -.17 .06 -.16Q.08 -.2 .13 -.22Z', '#7a4a2b']], k); x.restore(); }
    leg(j.l1, COL.jeans, COL.shoe); M([['M-.07 -.045Q0 -.02 .07 -.045L.066 .012Q0 .05 -.066 .012Z', COL.jeans], ['M-.04 -.44Q.045 -.385 .035 -.24Q.02 -.1 -.075 -.055', 0, INK, 0.03 + 1.6 * e / k], ['M-.04 -.44Q.045 -.385 .035 -.24Q.02 -.1 -.075 -.055', 0, COL.strap, 0.03], ['M-.085 -.03Q.02 0 .078 .055', 0, COL.strap, 0.026]]);
    /* head */
    { const r = HEADR * k, c = V(j.hd); x.save(); x.translate(...c); x.rotate(p.look * D); People.head(inked(x), 0, 0, r, 1, { li: true, mood: o.mood, air: o.airy }); if (o.wet) { /* coffee running down his face and hair */ P0at(x, r, [['M-.62 -1.16Q-.4 -1.62 .12 -1.56Q.72 -1.56 .86 -1.02Q.98 -.7 .86 -.3Q.76 -.12 .7 -.36Q.68 -.72 .54 -.76Q.46 -.7 .46 -.42Q.36 -.26 .3 -.46Q.3 -.86 .1 -.86Q-.04 -.84 -.06 -.5Q-.08 .02 -.2 .36Q-.32 .46 -.38 .28Q-.32 -.3 -.38 -.8Q-.62 -.8 -.62 -1.16Z', '#8a5530', INK, 0.075], ['M-.3 -1.28Q.1 -1.42 .44 -1.26', 0, '#c08a58', 0.09], ['M1 .62Q.9 .82 1 .92Q1.1 .82 1 .62ZM-.28 .62Q-.38 .8 -.28 .9Q-.18 .8 -.28 .62Z', '#8a5530', INK, 0.06]]); } x.restore(); }
    x.restore(); return { j, near: () => { x.save(); x.translate(px, py); x.lineJoin = x.lineCap = 'round'; if (!o.fist) open(j.a1, COL.skin, -1); sleeve(j.a1, COL.top, COL.rib); if (o.fist) { const h = j.a1[2]; fist(x, (h[0] + 0.02) * k, (h[1] + 0.018) * k, k, COL.skin, 0, 4); } /* the sleeve runs into the shoulder without a line */ const a = j.a1[0], b = j.a1[1], L = LEN.up, d = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], u = j.U; x.strokeStyle = COL.top; x.lineWidth = 0.112 * k; x.lineCap = 'round'; x.beginPath(); x.moveTo(...V([a[0] + d[0] * 0.02, a[1] + d[1] * 0.02])); x.lineTo(...V([a[0] - u[0] * 0.03, a[1] - u[1] * 0.03])); x.stroke(); x.restore(); } };
  }
  const P0at = (x, r, list) => { x.save(); x.scale(r, r); x.lineJoin = x.lineCap = 'round'; for (const [d, c, s, w] of list) { const p = Game.path(d); if (c) { x.fillStyle = c; x.fill(p); } if (s) { x.strokeStyle = s; x.lineWidth = w; x.stroke(p); } } x.restore(); };
  /* the glass mug, upright, about half as tall as his head. fill: 0 to 1, lid: 0 or 1, wave: slosh */
  function mug(x, a, b, k, o) { const w = 0.066, h = 0.085, z = clamp(o.wave || 0, -0.02, 0.02) + (o.level || 0) * w, y = h - 0.012 - (2 * h - 0.05) * o.fill; at(x, a, b, k, (o.tilt || 0) * D, () => { const s = o.side ?? 1, H = `M${-w * s} ${-h * 0.84}L${(-w - 0.03) * s} ${-h * 0.84}Q${(-w - 0.08) * s} ${-h * 0.84} ${(-w - 0.08) * s} 0Q${(-w - 0.08) * s} ${h * 0.72} ${(-w - 0.03) * s} ${h * 0.72}L${-w * s} ${h * 0.72}`; P0(x, [[H, 0, INK, 0.022 + 2 * 1.1 / k], [H, 0, '#e8f4fb', 0.02], [`M${-w} ${-h}L${-w + 0.006} ${h - 0.02}Q${-w + 0.01} ${h} ${-w + 0.026} ${h}L${w - 0.026} ${h}Q${w - 0.01} ${h} ${w - 0.006} ${h - 0.02}L${w} ${-h}Z`, '#dff1fa', INK]], k); if (o.fill > 0.02) P0(x, [[`M${-w + 0.008} ${y - z}L${w - 0.008} ${y + z}L${w - 0.012} ${h - 0.02}Q${w - 0.016} ${h - 0.01} ${w - 0.028} ${h - 0.01}L${-w + 0.028} ${h - 0.01}Q${-w + 0.016} ${h - 0.01} ${-w + 0.012} ${h - 0.02}Z`, o.water ? '#5fb3cc' : '#7a4a2b']], k); if (o.lid) P0(x, [[`M${-w - 0.012} ${-h + 0.012}L${-w - 0.004} ${-h - 0.026}L${w + 0.004} ${-h - 0.026}L${w + 0.012} ${-h + 0.012}Z`, '#e8553f', INK]], k); }); }
  /* a fist at (a, b) round a bar: turn 0 for a bar that runs across, a quarter turn for the handle of a mug, whose thumb lies on top. n fingers */
  function fist(x, a, b, k, c, turn, n, way = 1) {
    const z = k * 0.0083, w = 3.2, m = (n - 1) / 2, cup = n === 3, e = clamp(k * 0.02, 1, 2.2) * 2 / z, B = 'rgba(96,52,24,.75)', F = []; for (let i = 0; i < n; i++) F.push([[(i - m) * w, cup ? -4 : -5], [(i - m) * w, (cup ? 4 : 3.4) - (i === 0 || i === n - 1 ? 0.6 : 0)]]);
    const T = [[-(m + 1) * w + 0.2, 3], [-(m + 1) * w - 0.4, -1.2], [-(m + 1) * w + 0.2, -5]]; x.save(); x.translate(a, b); x.scale(way, 1); x.rotate(turn * way); x.scale(z, z);
    for (const f of F) line(x, f, INK, w + 0.3 + e); if (cup) line(x, T, INK, 3.4 + e); for (const f of F) line(x, f, c, w + 0.4); if (cup) line(x, T, c, 3.4);
    if (k > 40) { for (let i = 0; i < n - 1; i++) line(x, [[(i - m + 0.5) * w, cup ? -4.4 : -1.2], [(i - m + 0.5) * w, cup ? 1.5 : 4.2]], B, 0.85); if (cup) line(x, [[-(m + 0.5) * w, -4.6], [-(m + 0.5) * w, 1]], B, 0.85); } x.restore();
  }
  /* his order: boxes tied with string, n of them. (a, b): the knot on top, where he holds it. Returns its height in metres */
  const FINE = 62, BOX = 0.046, KNOT = 0.055, boxes = mp => Math.round(mp / 1.7);
  function stack(x, a, b, k, n, turn = 0, w = 0.19) { const h = n * BOX; if (k < FINE) { x.save(); x.translate(a, b); x.scale(k / FINE, k / FINE); stack(x, 0, 0, FINE, n, turn, w); x.restore(); return h; } at(x, a, b, k, turn, () => { x.translate(0, KNOT); for (let i = n - 1; i >= 0; i--) { const y = i * BOX, q = ((i * 7) % 3 - 1) * 0.004; P0(x, [[`M${-w + q} ${y}L${w + q} ${y}L${w + q} ${y + BOX}L${-w + q} ${y + BOX}Z`, i % 2 ? '#f3e2c4' : '#fff6e6', INK], ...(k > 40 ? [[`M${-w + q + 0.012} ${y + 0.015}L${w + q - 0.012} ${y + 0.015}`, 0, i % 2 ? '#d9bf95' : '#e4cfae', 0.007]] : [])], k); }
      /* a slice on the label */
      const m = h / 2, z = Math.min(0.085, h * 0.36); P0(x, [[`M${-z * 1.15} ${m - z}L${z * 1.15} ${m - z}L${z * 1.15} ${m + z}L${-z * 1.15} ${m + z}Z`, '#e8553f', INK], [`M${-z * 0.75} ${m - z * 0.5}Q0 ${m - z * 1.05} ${z * 0.75} ${m - z * 0.5}L0 ${m + z * 0.8}Z`, '#ffd35c', INK, 0.008]], k); for (const [u, v] of [[-0.26, -0.3], [0.26, -0.26], [0, 0.18]]) disc(x, u * z, m + v * z, z * 0.15, '#d23c4d', null);
      P0(x, [[`M${-w * 0.62} 0L${-w * 0.62} ${h}M${w * 0.62} 0L${w * 0.62} ${h}`, 0, '#8a5a34', 0.012], [`M${-w * 0.62} 0Q${-w * 0.3} ${-KNOT} 0 ${-KNOT}Q${w * 0.3} ${-KNOT} ${w * 0.62} 0`, 0, INK, 0.012 + 1.6 / k], [`M${-w * 0.62} 0Q${-w * 0.3} ${-KNOT} 0 ${-KNOT}Q${w * 0.3} ${-KNOT} ${w * 0.62} 0`, 0, '#c98a4f', 0.012]], k); }); return h; }

  /* the parachute, an umbrella of eight panels, as on the Simulation tab. (a, b): his shoulders; A: its area; o: 0 a bundle, 1 full of air */
  const span = A => 0.31 * Math.sqrt(A);
  /* one of the two straps from his shoulders up to the lines. They run behind his hair, so no line crosses his face */
  function riser(x, a, b, k, turn, strap, dx = 0) { x.save(); x.translate(a, b); x.rotate(turn); const q = [[dx * k, 0], [(-0.13 * strap + dx * 0.5) * k, -0.5 * strap * k]]; line(x, q, INK, Math.max(1.6, 0.026 * k + clamp(k * 0.02, 1, 2.2) * 1.4)); line(x, q, dx ? '#1b2c49' : COL.strap, Math.max(0.8, 0.026 * k)); x.restore(); }
  function canopy(x, a, b, k, A, o, turn = 0, strap = 0) {
    const e = clamp((o - 0.12) / 0.7, 0, 1), q = e * e * (3 - 2 * e), R = span(A), w = R * (0.09 + 0.91 * q + 0.07 * Math.sin(Math.PI * e) * e), h = mix(0.45, 0.66 * R, q), rim = -mix(0.7, 1.15 + 0.35 * R, clamp(o / 0.3, 0, 1)), n = 8, lw = clamp(k * 0.018, 1, 2), tip = i => { const z = Math.PI * i / n; return [-w * Math.cos(z), rim + w * 0.15 * Math.sin(z)]; }, rib = (i, z) => { const t = tip(i); return [t[0] * Math.sin(z), rim - h + (t[1] - rim + h) * (1 - Math.cos(z))]; }, V = z => [z[0] * k, z[1] * k];
    x.save(); x.translate(a, b); x.rotate(turn); x.lineJoin = 'round'; for (let i = 0; i <= n; i++) line(x, [V(tip(i)), V([(i < n / 2 ? -0.06 : 0.04) * (1 - 0.6 * strap) - 0.13 * strap, -0.5 * strap])], '#33506c', Math.max(0.8, k * 0.011)); if (strap) riser(x, 0, 0, k, 0, strap, 0.05);
    x.beginPath(); x.ellipse(0, rim * k, w * 0.98 * k, w * 0.13 * k, 0, 0, TAU); x.fillStyle = '#14557a'; x.fill(); x.strokeStyle = INK; x.lineWidth = lw; x.stroke();
    for (let i = 0; i < n; i++) { const p = tip(i), r = tip(i + 1), m = [(p[0] + r[0]) / 2, (p[1] + r[1]) / 2 - Math.hypot(p[0] - r[0], p[1] - r[1]) * 0.42 - 0.03]; x.beginPath(); x.moveTo(...V([0, rim - h])); for (let j = 1; j <= 12; j++) x.lineTo(...V(rib(i, Math.PI / 2 * j / 12))); x.quadraticCurveTo(...V(m), ...V(r)); for (let j = 12; j >= 0; j--) x.lineTo(...V(rib(i + 1, Math.PI / 2 * j / 12))); x.closePath(); x.fillStyle = i % 2 ? '#fbfeff' : '#22b8f0'; x.fill(); x.strokeStyle = INK; x.lineWidth = lw; x.stroke(); }
    x.restore();
  }
  /* the plane of the Simulation tab, in the same shape and colours, seen in daylight: a thin dark outline, and more to see up close. Its lines stay quieter than his, so that he
     and the pizza are seen first. (px, py): its doorway, k pixels to a metre. The right side faces us, so its wing light is green. The letters on the tail are made up */
  function plane(x, px, py, k, spin, shut) {
    const e = clamp(k * 0.026, 1, 1.9), thin = clamp(k * 0.016, 0.7, 1.2), EDGE = '#1d2738', SEAM = '#a9b5c7', RED = '#e5484d', DEEP = '#c5363c', BODY = '#dfe6f0', LOW = '#c6d0df', GLASS = '#3f77a8', P = q => [px + q[0] * k, py - q[1] * k];
    /* corners rounded by r metres */
    const trace = (p, r = 0) => { x.beginPath(); if (!r) p.forEach((q, i) => x[i ? 'lineTo' : 'moveTo'](...P(q))); else { const n = p.length, m = [(p[0][0] + p[n - 1][0]) / 2, (p[0][1] + p[n - 1][1]) / 2]; x.moveTo(...P(m)); p.forEach((q, i) => x.arcTo(...P(q), ...P(i < n - 1 ? p[i + 1] : m), r * k)); } x.closePath(); };
    const shape = (p, c, o = EDGE, w = e, r = 0) => { trace(p, r); x.lineJoin = 'round'; if (c) { x.fillStyle = c; x.fill(); } if (o) { x.strokeStyle = o; x.lineWidth = w; x.stroke(); } }, within = (p, r, fn) => { x.save(); trace(p, r); x.clip(); fn(); x.restore(); };
    const seam = (p, c = SEAM, w = thin) => line(x, p.map(P), c, w), bar = (p, c, w) => { line(x, p.map(P), EDGE, w * k + 1.7 * e); line(x, p.map(P), c, w * k); }, rivets = (a, b, n) => { for (let i = 0; i < n; i++) disc(x, ...P([mix(a[0], b[0], i / (n - 1)), mix(a[1], b[1], i / (n - 1))]), clamp(k * 0.013, 0.5, 1), '#97a4b8', null); };
    const pane = (p, c, fn) => { shape(p, '#f4f7fb', EDGE, thin, 0.07); const m = p.reduce((a, q) => [a[0] + q[0] / p.length, a[1] + q[1] / p.length], [0, 0]), g = p.map(q => [m[0] + (q[0] - m[0]) * (1 - 0.09 / Math.abs(p[1][0] - p[0][0] || 1)), m[1] + (q[1] - m[1]) * 0.8]); shape(g, GLASS, null, 0, 0.05); within(g, 0.05, () => { if (fn) fn(); x.globalAlpha *= 0.3; shape([[c, 0.8], [c + 0.13, 0.8], [c - 0.13, 0.25], [c - 0.26, 0.25]], '#fff', null); shape([[c + 0.19, 0.8], [c + 0.24, 0.8], [c - 0.02, 0.25], [c - 0.07, 0.25]], '#fff', null); }); shape(g, null, '#2c5378', thin, 0.05); };
    const DOOR = [[-0.55, 0.82], [0.68, 0.82], [0.68, -0.66], [-0.55, -0.66]]; 
    /* only the sliding door, over whoever stands behind it. shut: { open: 0 to 1, grip, dim }. Its stripes and window line up with the plane's; he shows through the glass, and his fingers round its edge */
    if (shut) return within(DOOR, 0.05, () => {
      const W = [[-0.37, 0.745], [0.46, 0.745], [0.46, 0.145], [-0.37, 0.145]];
      if (shut.dim > 0) { x.fillStyle = `rgba(13,19,32,${(0.17 * shut.dim).toFixed(3)})`; trace(DOOR); x.fill(); }
      x.save(); x.translate(-1.32 * shut.open * k, 0); const plate = () => { shape([[-0.62, 0.9], [0.69, 0.9], [0.69, -0.75], [-0.62, -0.75]], BODY, null); shape([[-0.62, -0.55], [0.69, -0.55], [0.69, -0.75], [-0.62, -0.75]], LOW, null); shape([[-0.62, 0.02], [0.69, 0.02], [0.69, -0.22], [-0.62, -0.22]], RED, null); seam([[-0.62, -0.29], [0.69, -0.29]], RED, Math.max(1, k * 0.03)); seam([[-0.62, -0.62], [0.69, -0.62]]); rivets([-0.47, 0.72], [-0.47, -0.56], 11); };
      shape([[0.6, 0.9], [0.77, 0.9], [0.77, -0.75], [0.6, -0.75]], 'rgba(13,19,32,.28)', null); x.save(); x.beginPath(); for (const q of [[[-0.7, 1], [0.8, 1], [0.8, -0.8], [-0.7, -0.8]], W]) { q.forEach((z, i) => x[i ? 'lineTo' : 'moveTo'](...P(z))); x.closePath(); } x.clip('evenodd'); plate(); x.restore();
      within(W, 0.07, () => { x.fillStyle = 'rgba(95,160,210,.13)'; trace(W); x.fill(); x.globalAlpha *= 0.15; shape([[-0.26, 0.8], [-0.12, 0.8], [-0.36, 0.1], [-0.5, 0.1]], '#fff', null); shape([[-0.07, 0.8], [-0.03, 0.8], [-0.27, 0.1], [-0.31, 0.1]], '#fff', null); });
      trace(W, 0.07); x.strokeStyle = EDGE; x.lineWidth = 0.05 * k + 2 * thin; x.stroke(); x.strokeStyle = '#f4f7fb'; x.lineWidth = 0.05 * k; x.stroke();
      shape([[0.52, 0.05], [0.595, 0.05], [0.595, -0.13], [0.52, -0.13]], '#33415c', EDGE, thin, 0.03); seam([[0.68, 0.9], [0.68, -0.75]], EDGE, e);
      if (shut.grip > 0) for (let i = 0; i < 4; i++) { const y = 0.034 - i * 0.034, l = (0.068 - 0.006 * Math.abs(i - 1.2)) * shut.grip; bar([[0.695, y], [0.695 - l, y - 0.004]], '#f0bd93', 0.026); } x.restore();
    });
    /* far side: tailplane tip and wheel legs */
    const FIN = [[-4.5, 0.5], [-4.7, 1.75], [-4.05, 1.75], [-3.1, 0.6]];
    shape(FIN, RED, EDGE, e, 0.07); within(FIN, 0.07, () => { shape([[-4.8, 1.8], [-4.42, 1.8], [-4.2, 0.4], [-4.8, 0.4]], DEEP, null); shape([[-4.8, 1.56], [-3.7, 1.56], [-3.7, 1.46], [-4.8, 1.46]], '#f4f7fb', null); }); shape(FIN, null, EDGE, e, 0.07); seam([[-4.42, 1.73], [-4.22, 0.6]], EDGE, thin); disc(x, ...P([-4.38, 1.8]), k * 0.05, '#ff8a5c', EDGE, thin);
    for (const [a, b] of [[[1.3, -0.68], [1.55, -1.2]], [[2.98, -0.55], [3.05, -1.2]]]) bar([a, b], '#cfd8e6', 0.075);
    for (const q of [[1.55, -1.22], [3.05, -1.22]]) { disc(x, ...P(q), k * 0.23, '#1b2436', EDGE, e); disc(x, ...P(q), k * 0.175, null, '#46536b', thin); disc(x, ...P(q), k * 0.115, '#cfd8e6', EDGE, thin); for (let i = 0; i < 5; i++) { const a = TAU * i / 5 + 0.3; disc(x, ...P([q[0] + 0.07 * Math.cos(a), q[1] + 0.07 * Math.sin(a)]), k * 0.014, '#6b788e', null); } disc(x, ...P(q), k * 0.03, '#6b788e', null); }
    /* the step below the door, the exhaust pipe and the aerials */
    seam([[-0.22, -0.7], [-0.22, -0.93]], EDGE, e * 1.6); seam([[0.4, -0.7], [0.4, -0.93]], EDGE, e * 1.6); bar([[-0.34, -0.95], [0.52, -0.95]], '#aab6c8', 0.045); bar([[2.62, -0.7], [2.4, -0.86]], '#8b97aa', 0.055); seam([[-2.1, 0.74], [-2.3, 1.08]], EDGE, e); seam([[-1.3, 0.85], [-1.42, 1.06]], EDGE, e);
    shape([[0.02, 0.9], [1.42, 0.9], [1.36, 1.04], [0.12, 1.06]], LOW, EDGE, e); /* where the wing sits on the roof */
    /* the body */
    const HULL = [[-4.6, 0.6], [-1.6, 0.8], [-0.7, 0.95], [1.5, 0.95], [2.15, 0.4], [3.35, 0.25], [3.55, 0], [3.4, -0.5], [2.6, -0.75], [-0.9, -0.75], [-4.5, 0.2]];
    shape(HULL, BODY, null, 0, 0.1); within(HULL, 0.1, () => {
      shape([[-4.8, 0.1], [-0.95, -0.55], [2.6, -0.55], [3.7, -0.3], [3.7, -1], [-4.8, -1]], LOW, null); shape([[-4.45, 0.42], [-1, 0.02], [3.7, 0.02], [3.7, -0.22], [-1, -0.22], [-4.5, 0.25]], RED, null); seam([[-4.4, 0.185], [-1, -0.29], [3.6, -0.29]], RED, Math.max(1, k * 0.03));
      for (const q of [-3.45, -1.78]) { seam([[q, 1], [q, -1]]); rivets([q + 0.06, 0.62], [q + 0.06, -0.4], 11); } seam([[2.2, 0.5], [2.2, -1]], '#7f8ca1'); rivets([2.13, 0.36], [2.13, -0.68], 11); seam([[2.2, -0.47], [3.5, -0.47]]); seam([[-0.72, 0.96], [-0.72, -0.8]]); seam([[-0.72, -0.62], [2.2, -0.62]]);
      for (const q of [2.42, 2.54, 2.66]) seam([[q, 0.25], [q - 0.05, 0.1]], '#5b6b84', Math.max(1, k * 0.028)); shape([[3.3, -0.3], [3.6, -0.3], [3.6, -0.42], [3.34, -0.42]], '#33415c', null); });
    shape(HULL, null, EDGE, e, 0.1); txt(x, 'C-PZZA', ...P([-2.62, 0.475]), { a: 'center', s: k * 0.31, w: 800, c: '#33415c' });
    /* windows: a frame, the glass, a soft reflection and, in front, the pilot in a cap and headset */
    pane([[-1.6, 0.64], [-0.85, 0.75], [-0.85, 0.3], [-1.6, 0.3]], -1.2); pane([[0.85, 0.77], [1.42, 0.77], [1.94, 0.3], [0.85, 0.3]], 1.12, () => { const N = '#1c3d5e'; shape([[1.26, 0.2], [1.29, 0.37], [1.4, 0.42], [1.4, 0.5], [1.5, 0.5], [1.5, 0.42], [1.62, 0.36], [1.66, 0.2]], N, null); shape([[1.37, 0.44], [1.36, 0.58], [1.53, 0.58], [1.55, 0.51], [1.575, 0.49], [1.545, 0.475], [1.535, 0.43], [1.47, 0.41]], N, null, 0, 0.02); shape([[1.345, 0.555], [1.35, 0.65], [1.51, 0.655], [1.55, 0.575], [1.63, 0.55], [1.63, 0.535]], '#7fa3c2', null, 0, 0.02); disc(x, ...P([1.415, 0.5]), k * 0.03, '#7fa3c2', null); });
    /* the open door: a frame, the cabin's ribs and floor, a rail along the top and a handle */
    shape([[-0.62, 0.88], [0.75, 0.88], [0.75, -0.7], [-0.62, -0.7]], '#f4f7fb', EDGE, thin, 0.09); shape(DOOR, '#2f3a4e', EDGE, thin, 0.05); within(DOOR, 0.05, () => { for (const q of [-0.36, 0.52]) seam([[q, 0.9], [q, -0.7]], '#3d4a61', k * 0.05); seam([[-0.6, 0.36], [0.7, 0.36]], '#3d4a61', k * 0.03); shape([[-0.6, -0.59], [0.7, -0.59], [0.7, -0.7], [-0.6, -0.7]], '#5b6b84', null); seam([[-0.6, 0.755], [0.7, 0.755]], '#8b97aa', k * 0.035); }); seam([[-0.585, 0.2], [-0.585, -0.18]], '#e0a92e', Math.max(1.4, k * 0.04));
    /* the wing with its flap and light, and the strut that holds it, bolted on at both ends */
    const WING = [[-0.35, 1.02], [1.75, 0.98], [1.85, 1.1], [1.6, 1.2], [0.3, 1.18]]; shape([[0.8, -0.4], [1.02, -0.4], [1, -0.55], [0.8, -0.55]], '#aab6c8', EDGE, thin, 0.03); bar([[0.9, -0.47], [1.4, 0.98]], '#cfd8e6', 0.06); seam([[0.915, -0.4], [1.378, 0.95]], '#f4f7fb', thin);
    shape(WING, RED, EDGE, e, 0.03); within(WING, 0.03, () => { shape([[-0.4, 1.065], [1.95, 1.03], [1.95, 0.9], [-0.4, 0.9]], DEEP, null); seam([[0.42, 1.25], [0.3, 0.95]], EDGE, thin); seam([[1.3, 1.25], [1.3, 0.95]], '#f3a0a2', thin); }); shape([[1.28, 1.01], [1.52, 1.005], [1.49, 0.93], [1.31, 0.93]], '#aab6c8', EDGE, thin, 0.02); disc(x, ...P([1.83, 1.09]), k * 0.042, '#4fd08a', EDGE, thin);
    /* tailplane with its elevator */
    const T = [[-4.75, 0.51], [-3.72, 0.49], [-3.66, 0.57], [-3.75, 0.63], [-4.7, 0.65]]; shape(T, '#cfd8e6', EDGE, e, 0.03); seam([[-4.4, 0.64], [-4.41, 0.51]], '#6b788e', thin);
    /* the propeller: a blur, two blades with yellow tips and the spinner */
    const h = 0.98 * Math.cos(spin), w = 0.05; x.fillStyle = 'rgba(233,238,246,.3)'; x.beginPath(); x.ellipse(...P([3.68, 0]), k * 0.09, k, 0, 0, TAU); x.fill(); x.strokeStyle = 'rgba(29,39,56,.22)'; x.lineWidth = thin; x.stroke();
    for (const s of [h, -h]) if (Math.abs(s) > 0.1) { shape([[3.68 - w * 0.6, 0], [3.68 - w, s * 0.55], [3.68 - w * 0.6, s], [3.68 + w * 0.6, s], [3.68 + w, s * 0.55], [3.68 + w * 0.6, 0]], '#4a566c', EDGE, thin); shape([[3.68 - w * 0.75, s * 0.86], [3.68 - w * 0.6, s], [3.68 + w * 0.6, s], [3.68 + w * 0.75, s * 0.86]], '#ffd23f', EDGE, thin); }
    const c0 = P([3.53, 0.17]), c1 = P([3.53, -0.17]); x.beginPath(); x.moveTo(...c0); x.quadraticCurveTo(...P([3.82, 0.13]), ...P([3.88, 0])); x.quadraticCurveTo(...P([3.82, -0.13]), ...c1); x.closePath(); x.fillStyle = RED; x.fill(); x.strokeStyle = EDGE; x.lineWidth = e; x.stroke(); seam([[3.62, 0.09], [3.76, 0.06]], '#f7b3b5', Math.max(1, k * 0.028));
  }

  /* ---------- sky ---------- */
  const SKY = ['#6fb6e2', '#83c1e7', '#99cdec', '#b0daf1', '#c6e5f5'], PUFFS = [[0.16, 0.12, 0.95], [0.74, 0.46, 0.7], [0.38, 0.78, 0.8], [0.9, 0.95, 0.55]];
  function sky(x, S, low = 1) { SKY.forEach((c, i) => { x.fillStyle = c; x.fillRect(S.x, S.y + S.h * i / 5, S.w, S.h / 5 + 1); });
    /* far below: farmland and the river, pale, so that nothing on it competes with the fall */
    if (low > 0) { const h = S.h * 0.2 * low, y = S.y + S.h - h; x.save(); x.beginPath(); x.rect(S.x, S.y, S.w, S.h); x.clip(); x.beginPath(); x.moveTo(S.x, S.y + S.h + 2); x.lineTo(S.x, y + 6); x.quadraticCurveTo(S.x + S.w / 2, y - 6, S.x + S.w, y + 6); x.lineTo(S.x + S.w, S.y + S.h + 2); x.closePath(); x.fillStyle = '#b5d9b7'; x.fill(); x.clip(); const c = S.x + S.w * 0.46; for (let i = -7; i < 8; i++) for (let j = 0; j < 3; j++) { if ((i * 5 + j * 3) % 3) continue; const y0 = y + h * [0.06, 0.26, 0.58][j], y1 = y + h * [0.26, 0.58, 1.05][j], z = q => S.w * 0.05 * (1 + 3.4 * (q - y) / h); x.beginPath(); x.moveTo(c + (i + 0.5) * z(y0), y0); x.lineTo(c + (i + 1.5) * z(y0), y0); x.lineTo(c + (i + 1.5) * z(y1), y1); x.lineTo(c + (i + 0.5) * z(y1), y1); x.closePath(); x.fillStyle = ['#a8d0a6', '#c5e0b4', '#bcd9a8'][((i + j) % 3 + 3) % 3]; x.fill(); }
      x.beginPath(); x.moveTo(c + S.w * 0.2, y); x.bezierCurveTo(c + S.w * 0.12, y + h * 0.3, c + S.w * 0.42, y + h * 0.4, c + S.w * 0.26, y + h * 1.1); x.lineTo(c + S.w * 0.4, y + h * 1.1); x.bezierCurveTo(c + S.w * 0.52, y + h * 0.36, c + S.w * 0.17, y + h * 0.3, c + S.w * 0.215, y); x.closePath(); x.fillStyle = '#93c9e4'; x.fill(); x.restore(); } }
  function wind(x, S, v, u, n = 14) { /* clouds that slide up and streaks that show the rush of air */
    PUFFS.forEach(([a, b, z]) => { const sp = S.h + 190, wd = S.w + 240, y = ((b * sp - dist * z) % sp + sp) % sp - 95, q = ((a * wd - side * z) % wd + wd) % wd - 120; B.cloud(x, S.x + q, S.y + y, z * clamp(S.w / 560, 0.5, 1)); });
    if (still && v > 3) for (let i = 0; i < n; i++) { const L = clamp(v * 1.1, 6, 46) * (0.6 + 0.4 * ((i * 29) % 7) / 6), z = S.h + 100, a = S.x + S.w * (((i * 61) % 97) / 97), y = S.y + ((((i * 0.381 * z - dist * 2.3) % z) + z) % z) - 50; line(x, [[a, y], [a + u * 0.6, y + L]], 'rgba(255,255,255,.6)', i % 3 ? 1.6 : 2.4); } }

  /* ---------- the landing field, in metres from the X, k pixels to a metre ---------- */
  const EDGE = 2.7, WATER = 0.22, SPOTS = { win: 0, spill: -1.95, geese: -4.35, river: EDGE + 1.75 };
  const tuft = (x, a, b, k, z = 1) => { x.strokeStyle = '#4c9447'; x.lineWidth = Math.max(1, 0.03 * k); x.lineCap = 'round'; x.beginPath(); for (const i of [-1, 0, 1]) { x.moveTo(a + i * 0.03 * k, b); x.lineTo(a + i * 0.075 * k * z, b - (0.13 - 0.03 * Math.abs(i)) * k * z); } x.stroke(); };
  function field(x, S, X, Y, k, front, st) {
    const top = q => reduce ? 0 : B.wave(q, clock, k) * 0.7 + (st.since >= 0 ? B.ripple(q - X(SPOTS.river), st.since, 0.9, k) : 0), xr = X(EDGE), yw = Y(WATER), bot = S.y + S.h + 4;
    if (!front) {
      /* the far bank, with trees and the Peace Tower far off. It grows less than the field does as the picture closes in */
      const z = 1 + (k / st.k0 - 1) * 0.3, h = Math.round(st.k0 * 5), sh = Game.sheet(x, 'pj-bank', S.w, S.w, h, c => B.bank(c, S.w, h - 1, st.k0 * 0.5, 5)); x.save(); x.beginPath(); x.rect(S.x, S.y, S.w, S.h); x.clip(); x.drawImage(sh, S.x + S.w * 0.5 * (1 - z), Y(0) - (h - 1) * z + 2, S.w * z, h * z); x.restore();
      if (xr < S.x + S.w) B.river(x, Math.max(S.x, xr - 4), S.x + S.w, yw, bot, k, clock, top, 0);
      /* the field in front: grass, then earth */
      const l = S.x - 4; x.beginPath(); x.moveTo(l, bot); x.lineTo(l, Y(0)); x.lineTo(xr - 0.25 * k, Y(0)); x.quadraticCurveTo(xr + 0.05 * k, Y(0.02), xr + 0.12 * k, Y(0.5)); x.lineTo(xr + 0.3 * k, bot); x.closePath(); x.fillStyle = '#7cc068'; x.fill(); x.save(); x.clip(); [[0.62, '#a97b50'], [1.05, '#946842'], [1.7, '#7f5736']].forEach(([d, c], i) => { x.beginPath(); x.moveTo(l, bot); for (let q = l; q < xr + 0.6 * k; q += 0.35 * k) x.lineTo(q, Y(d + 0.045 * Math.sin((q - X(0)) / k * 1.9 + i * 2))); x.lineTo(xr + 0.6 * k, bot); x.closePath(); x.fillStyle = c; x.fill(); }); x.restore(); x.lineJoin = 'round'; x.strokeStyle = INK; x.lineWidth = clamp(k * 0.03, 1.5, 2.6); x.beginPath(); x.moveTo(l, Y(0)); x.lineTo(xr - 0.25 * k, Y(0)); x.quadraticCurveTo(xr + 0.05 * k, Y(0.02), xr + 0.12 * k, Y(0.5)); x.lineTo(xr + 0.3 * k, bot); x.stroke();
      for (let i = -14; i < 2; i++) { const q = i * 0.83 + 0.3 * Math.sin(i * 7); if (Math.abs(q) < 1.25) continue; tuft(x, X(q), Y(0.02 + 0.3 * ((i * i * 3) % 7) / 7), k); }
      /* the X */
      x.save(); x.translate(X(0), Y(0.24)); x.scale(k, k); x.beginPath(); x.ellipse(0, 0, 0.98, 0.17, 0, 0, TAU); x.fillStyle = '#fff'; x.fill(); x.lineWidth = Math.max(0.028, 1.4 / k); x.strokeStyle = INK; x.stroke(); x.strokeStyle = '#e5384f'; x.lineWidth = 0.075; x.lineCap = 'round'; x.beginPath(); x.moveTo(-0.5, -0.085); x.lineTo(0.5, 0.085); x.moveTo(0.5, -0.085); x.lineTo(-0.5, 0.085); x.stroke(); x.restore();
      /* a windsock, blowing toward the river */
      { const a = X(1.72), w = still * 0.05 * Math.sin(clock * 5); line(x, [[a, Y(0.05)], [a, Y(-1.9)]], INK, 0.05 * k + 2); line(x, [[a, Y(0.05)], [a, Y(-1.9)]], '#dfe6f0', 0.05 * k); at(x, a, Y(-1.8), k, 0, () => { const q = [[0, 0.13], [0.24, 0.115], [0.48, 0.1], [0.72, 0.082], [0.94, 0.066]], y = i => w * i * i * 0.35 + 0.012 * i * i; for (let i = 0; i < 4; i++) P0(x, [[`M${q[i][0]} ${y(i) - q[i][1]}L${q[i + 1][0]} ${y(i + 1) - q[i + 1][1]}L${q[i + 1][0]} ${y(i + 1) + q[i + 1][1]}L${q[i][0]} ${y(i) + q[i][1]}Z`, i % 2 ? '#fff6e8' : '#ff8a3c', INK]], k); }); }
      /* geese at lunch */
      const up = st.how === 'geese' && st.since2 >= 0 ? clamp(st.since2 * 5, 0, 1) : 0; for (const [q, d, z, fl] of [[-5.35, 0.1, 0.72, 1], [-3.3, 0.16, 0.76, -1], [-6.3, 0.26, 0.7, -1]]) { x.save(); x.translate(X(q), Y(d) - 0.28 * z * k); x.scale(fl * z, z); x.strokeStyle = INK; x.lineWidth = 0.05 * k; x.beginPath(); x.moveTo(-0.02 * k, 0.1 * k); x.lineTo(-0.02 * k, 0.28 * k); x.moveTo(0.12 * k, 0.1 * k); x.lineTo(0.12 * k, 0.28 * k); x.stroke(); B.goose(x, 0, 0, k, up, up > 0.4); x.restore(); }
      if (X(EDGE + 4.6) < S.x + S.w + k) { const a = X(EDGE + 4.6); B.goose(x, a, yw + top(a) + 0.01 * k, k * 0.78, st.how === 'river' && st.since >= 0 ? 1 : 0, st.how === 'river' && st.since >= 0 && st.since < 1.6); }
    } else if (xr < S.x + S.w) { x.save(); x.beginPath(); x.rect(xr + 0.1 * k, S.y, S.w + S.x - xr, S.h); x.clip(); B.river(x, xr, S.x + S.w, yw, bot, k, clock, top, 1); x.restore(); }
    return top;
  }

  /* the strip with the buttons (buttons.js) goes on under the picture, so it keeps the colour of what lies there: farmland far below, earth or water */
  const foot = c => { const e = document.querySelector('.dk'); if (e && c) e.style.background = c; };

  /* ---------- the cards ---------- */
  const card = (x, r, c, title) => { rr(x, r.x, r.y, r.w, r.h, 10); x.fillStyle = '#101a2b'; x.fill(); x.save(); x.clip(); x.fillStyle = c; x.fillRect(r.x, r.y, 5, r.h); x.restore(); x.strokeStyle = INK; x.lineWidth = 2; x.stroke(); if (title) rich(x, title, r.x + 15, r.y + (r.s ? 14 : 18), r.s ? 13 : 14.5, c, 'left', 800); };
  /* the forces on him, as a box with its mass in it */
  function forces(x, r, F, title, col) {
    card(x, r, col, title); const nar = r.s, cx = r.x + r.w / 2 + (nar ? 0 : 4), t = r.y + (nar ? 24 : 32), b = r.y + r.h - 8, cy = mix(t, b, 0.55), s = nar ? 11 : 14, up = cy - s - t, dn = b - cy - s;
    if (F === null) { rr(x, cx - s, cy - s, 2 * s, 2 * s, 4); x.fillStyle = '#26364f'; x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 1.6; x.stroke(); txt(x, 'm', cx, cy, { a: 'center', s: nar ? 13 : 15, w: 800 }); txt(x, '?', cx + s + 14, cy - s - 8, { a: 'center', s: nar ? 18 : 24, w: 800, c: C.YE }); txt(x, '?', cx + s + 14, cy + s + 10, { a: 'center', s: nar ? 18 : 24, w: 800, c: C.YE }); return; }
    const k = Math.min(dn * 0.96 / F.g, up / Math.max(F.up, 1)), w = nar ? 4.5 : 6, lg = F.g * k, lu = F.up * k;
    if (F.g) { B.arrow(x, cx, cy + s, cy + s + lg, B.FG, w); B.vec(x, 'F', 'g', cx + (nar ? 20 : 27), cy + s + Math.max(lg * 0.6, 8), B.FG, nar ? 14 : 17); }
    if (lu > 3) { B.arrow(x, cx, cy - s, cy - s - lu, F.N ? '#6fc8ff' : B.FX, w); B.vec(x, 'F', F.N ? 'N' : 'air', cx + (nar ? 23 : 32), cy - s - Math.max(lu * 0.6, 6), F.N ? '#6fc8ff' : B.FX, nar ? 14 : 17); }
    rr(x, cx - s, cy - s, 2 * s, 2 * s, 4); x.fillStyle = '#26364f'; x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 1.6; x.stroke(); txt(x, 'm', cx, cy + 0.5, { a: 'center', s: nar ? 13 : 15, w: 800 });
  }
  const rows = () => {
    const c = J.c, l = J.l, Y = C.YE, kg = v => f(v, v % 1 ? 1 : 0) + ' kg';
    if (part() === 'catch' || !l) return [['Mr. Li: m = ' + kg(c.M)], ...(c.kind === 'stack' ? [['Pizza: m = ' + f(c.mp) + ' kg'], ['Pizza: A = ' + f(c.Ap, 2) + ' m²']] : [['Pizza: v = ' + f(c.vp) + ' m/s']]), ...(c.kind === 'chase' ? [[`Gap: ${c.gap} m, time: ${c.T} s`]] : []), ['C_d = 1.0, ρ = 1.2 kg/m³'], ['F_air = ½ρC_dAv²'], ...(J.st === 'door' || J.st === 'jump' || J.st === 'catch' || J.st === 'gone' ? [['Mr. Li: A = ' + num('ga', 2) + ' m²', Y]] : [])];
    return [['All together: m = ' + kg(l.m)], ...(l.kind === 'area' ? [['Landing: v = ' + f(l.need) + ' m/s']] : [[`Wind: ${f(l.w)} m/s`], [`The X: ${l.d} m downwind`]]), ...(l.kind === 'open' ? [['Parachute: A = ' + l.Ac + ' m²']] : l.kind === 'spot' ? [['Fully open at ' + l.h + ' m']] : []), ['C_d = 1.5, ρ = 1.2 kg/m³'], ['F_air = ½ρC_dAv²'], l.kind === 'open' ? ['Fully open at ' + num('gh', 0) + ' m', Y] : ['Parachute: A = ' + num('gc', 1) + ' m²', Y]];
  };
  /* a typed number shows as typed */
  const num = (id, n) => { const v = val(id), s = +v.toPrecision(6); return Math.abs(s - +s.toFixed(n)) < 1e-9 ? f(s, n) : String(+s.toPrecision(4)); };
  function givens(x, r) { const q = rows(), nar = r.s; card(x, r, C.CY, nar ? '' : 'What you know'); const y0 = r.y + (nar ? 6 : 32), lh = (r.h - (nar ? 12 : 40)) / q.length; let s = Math.min(nar ? 14 : 15.5, lh * 0.84); const wide = Math.max(...q.map(([t]) => { let n = 0; t.split(/([A-Za-zρ]_[a-z]+)/).forEach(p => { const m = /^(.)_([a-z]+)$/.exec(p); n += m ? Kit.width(x, m[1], s, 700) + Kit.width(x, m[2], s * 0.74, 700) : p ? Kit.width(x, p, s, 700) : 0; }); return n; })); s *= Math.min(1, (r.w - (nar ? 18 : 26)) / wide); q.forEach(([t, c], i) => rich(x, t, r.x + (nar ? 12 : 15), y0 + lh * (i + 0.5), s, c || C.TX)); }
  /* what the slider changes: his body, the parachute, or the height */
  function plan(x, r) {
    let grip = []; const id = sliderId(), nar = r.s, t = r.y + (nar ? 24 : 32), h = r.y + r.h - t, cx = r.x + r.w / 2 + 2; card(x, r, C.YE, id === 'ga' ? 'Body area' : id === 'gc' ? 'Parachute area' : 'Fully open at'); x.save(); rr(x, r.x + 9, t, r.w - 16, h - 7, 6); x.fillStyle = '#8fc8ea'; x.fill(); x.clip();
    if (id === 'ga') { const A = val('ga'), p = falling(A), k = Math.min((h - 16) / 1.95, r.w / 2.2), w = (0.2 + 1.2 * (A / 0.8)) * k, y = t + h * 0.47; for (let i = -1; i <= 1; i += 0.25) { const a = cx + i * w / 2, u = still * (clock * 1.6 + i * 3.1) % 1; line(x, [[a, t + h - 9], [a, t + h - 17 - 6 * Math.abs(u)]], 'rgba(255,255,255,.9)', 2); } const m = joints(p), q = [m.hd, m.l1.p[2]], o = [(q[0][0] + q[1][0]) / 2, (q[0][1] + q[1][1]) / 2]; li(x, cx - o[0] * k, y - o[1] * k, k, p, { airy: true, mood: 'flat' }).near(); }
    else if (id === 'gc') { const A = val('gc'), k = (h - 12) / (1.15 + 0.35 * span(60) + 0.66 * span(60) + 1.35), y = t + h - 8 - 1.35 * k; canopy(x, cx, y, k, A, 1); const p = POSE.hang, j = joints(p), s = j.body(LEN.back, 0); li(x, cx - s[0] * k, y - s[1] * k, k, p, { pack: 0, mood: 'smile' }).near(); }
    else { const H = val('gh'), y0 = t + h - 22, y1 = t + 30, y = mix(y0 - 4, y1, clamp(H / 1200, 0, 1)); x.fillStyle = '#7cc068'; x.fillRect(r.x, y0, r.w, 40); x.fillStyle = '#2f93b5'; x.fillRect(r.x + r.w * 0.8, y0 + 3, r.w, 40); line(x, [[r.x, y0], [r.x + r.w * 0.8, y0]], INK, 1.6); const a = r.x + r.w * (nar ? 0.3 : 0.34), k = nar ? 6 : 9; Drag.lit(x, 'gh', x => { canopy(x, a, y - 4, k, 40, 1); disc(x, a, y - 2, 2.6, INK, null); }); grip = [{ own: true, key: 'gh', x: a, y, box: [a - 2.2 * k, y - 4 - 2.4 * k, 4.4 * k, 2.4 * k + 6], how: 'ns', gap: 16, only: -1, set: { gh: (p, q) => (q - y0 + 4) / (y1 - y0 + 4) * 1200 } }]; B.span(x, a + (nar ? 20 : 30), y, y0, '', 14, '#fff', 4); B.edged(x, num('gh', 0) + ' m', a + (nar ? 30 : 42), Math.min((y + y0) / 2, y0 - 11), nar ? 13 : 15, '#fff'); B.edged(x, 'X', r.x + r.w * 0.68, y0 + 11, 15, '#ff6b7c'); }
    x.restore(); Drag.show(x, grip);
  }
  function graph(x, r) {
    const nar = r.s, c = J.c, land = part() === 'land', v = J.st === 'land' ? 0 : J.v; card(x, r, C.GN, nar ? '' : 'Speed'); const show = (c.kind !== 'stack' || J.st === 'grab' || J.st === 'ask') ? f(c.vp) + ' m/s' : '? m/s', a = r.x + (nar ? 11 : 15), pz = !land;
    if (nar) { txt(x, 'Mr. Li', a, r.y + 14, { s: 13, w: 700, c: C.TM }); txt(x, f(v) + ' m/s', a, r.y + 31, { s: 16, w: 800, c: C.GN }); if (pz) { txt(x, 'Pizza', a, r.y + 51, { s: 13, w: 700, c: C.TM }); txt(x, show, a, r.y + 68, { s: 16, w: 800, c: '#ff9a62' }); } else if (J.st === 'down' && J.l.kind !== 'area') { txt(x, 'Height', a, r.y + 51, { s: 13, w: 700, c: C.TM }); txt(x, f(J.H, 0) + ' m', a, r.y + 68, { s: 16, w: 800 }); } if (rate > 1.35 && /jump|catch|down/.test(J.st)) txt(x, '×' + f(rate, 0) + ' speed', a, r.y + r.h - 13, { s: 12.5, w: 700, c: C.TM }); return; }
    txt(x, 'Mr. Li ' + f(v) + ' m/s', r.x + r.w - 12, r.y + 18, { a: 'right', s: 14.5, w: 800, c: C.GN }); const G = { x: a + 8, y: r.y + 34, w: r.w - 38, h: r.h - 34 - 26 }, tm = land ? 7 : c.kind === 'chase' ? c.T + 3 : 8.5, vm = land ? c.vp * 1.08 : Math.max(c.need + 16, J.r ? J.r.v + 6 : 0), v1 = land ? 0 : c.vp * 0.55, px = t => G.x + clamp(t / tm, 0, 1) * G.w, py = q => G.y + G.h - clamp((q - v1) / (vm - v1), 0, 1) * G.h;
    line(x, [[G.x, G.y], [G.x, G.y + G.h], [G.x + G.w, G.y + G.h]], '#8a9ab5', 1.5); if (!land) line(x, [[G.x, py(c.vp)], [G.x + G.w, py(c.vp)]], '#ff9a62', 2.2, [6, 5]); if (hist.length > 1) { line(x, hist.filter((_, i) => i % 3 === 0 || i === hist.length - 1).map(([t, q]) => [px(t), py(q)]), C.GN, 2.8); const e = hist[hist.length - 1]; disc(x, px(e[0]), py(e[1]), 4.2, C.GN, '#fff', 1.4); }
    txt(x, land ? 'Time' : 'Pizza ' + show, land ? G.x + G.w : G.x, r.y + r.h - 12, { a: land ? 'right' : 'left', s: 13, w: 700, c: land ? C.TM : '#ff9a62' }); if (rate > 1.35 && /jump|catch|down/.test(J.st)) txt(x, '×' + f(rate, 0) + ' speed', land ? G.x : G.x + G.w, r.y + r.h - 12, { a: land ? 'left' : 'right', s: 13, w: 700, c: C.TM });
  }

  /* ---------- one picture ---------- */
  const wob = (a, w, p = 0) => still * a * Math.sin(clock * w + p);
  function draw(dt) {
    if (!J.c) start(); advance(dt);
    const wide0 = $('view').parentElement.clientWidth || 800, bar = wide0 < 600 ? 44 : 38, { x, W, H, nar } = Kit.fit($('view'), 0.6 + bar / wide0, 1, 620 + bar), c = J.c, l = J.l, st = J.st;
    /* the panel */
    note(); const id = sliderId(); for (const i of ['ga', 'gc', 'gh']) $('k' + i[1]).hidden = i !== id || st === 'ask'; $('gask').hidden = st !== 'ask'; $('grow').hidden = st === 'ask'; const choose = st === 'door' || st === 'fall' || J.touch && (st === 'gone' || st === 'land' && J.over && !J.won), run = !(st === 'door' || st === 'gone' || st === 'fall' || st === 'land' && J.over);
    set($('gao'), num('ga', 2) + ' m²'); set($('gco'), num('gc', 1) + ' m²'); set($('gho'), num('gh', 0) + ' m'); for (const i of ['ga', 'gc', 'gh']) $(i).disabled = run || st === 'land' && J.won; $('ggo').disabled = run; $('gnew').disabled = run; $('gnew').hidden = st === 'land' && J.won;
    set($('ggo'), st === 'door' ? 'Jump!' : st === 'gone' ? 'Jump again' : st === 'fall' ? 'Open the parachute' : st === 'land' ? J.won ? 'Next jump' : 'Try again' : /open|down/.test(st) ? 'Coming down…' : 'Falling…'); opts.forEach(b => { b.disabled = !!J.right; });

    const sideW = nar ? 0 : clamp(W * 0.3, 214, 320), ch = nar ? clamp((H - bar) * 0.33, 118, 150) : 0, S = { x: 0, y: bar, w: W - sideW, h: H - bar - ch }, kF = Math.min(S.h / 4.9, S.w / 4.6), cx = S.w * 0.42, cy = S.y + S.h * 0.44, n = boxes(c.mp), w0 = Math.sqrt(0.13) / 2; Kit.back(x, W, H, false);
    x.save(); x.beginPath(); x.rect(S.x, S.y, S.w, S.h); x.clip();
    const flying = /door|jump/.test(st), vv = st === 'door' ? 0 : J.v, vs = st === 'down' ? 0 : vv; dist += dt * Math.min(vs, 60) * 9 * (S.h / 480); side += dt * (st === 'door' ? 120 : st === 'jump' ? 120 * (1 - sm(J.t / 1.6)) : 0);
    let F = null, ftitle = '', fcol = C.OR; const steady = 'Forces: steady speed';

    if (st !== 'down' && st !== 'land') {
      if (!nar) foot('#b5d9b7'); sky(x, S, 1); wind(x, S, vv, flying ? -20 * (1 - sm((J.t - 0.4) / 1.4)) * (st === 'jump' ? 1 : 0) : 0);
      /* close up while he gets ready: the same picture, drawn larger round the doorway */
      const rd = flying ? getReady() : null, shut = rd && rd.open < 1 ? rd : null, cabin = rd && (shut || scn.t < READY);
      const kP = Math.min(S.w / 9.6, S.h / 5.2) * (rd ? rd.zoom : 1), u = st === 'door' ? 0 : st === 'jump' ? J.t : 9, zoom = sm((u - 0.5) / 1.6), k = mix(kP, kF, zoom);
      const door = [S.x + S.w * 0.52, S.y + S.h * 0.47 + wob(3, 1.7)], fallP = falling(J.held && !flying ? mix(J.A, clamp(areaFor(c.M, CB, c.vp), 0.2, 0.8), st === 'grab' ? sm(J.t / 1.6) : 1) : J.A || 0.2);
      /* his pose, and where his hip is */
      let p, hip; const ghost = (gap, S) => Math.sign(gap) * kF * Math.log(1 + Math.abs(gap)) * Math.min(1, S.h * 0.52 / (kF * Math.log(1 + 34)));
      const close = st === 'catch' && J.r.won && c.kind !== 'chase' ? 1 - sm((J.s - 3.8) / 2.2) : 1, gapPx = J.held && !flying ? 0 : ghost(J.gap || 0, S) * close, centre = pp => { const m = joints(pp).body(0.2, 0); return [cx - m[0] * k, cy - m[1] * k]; };
      if (st === 'door') { p = rd.p; hip = [door[0] + rd.hip[0] * k, door[1] + rd.hip[1] * k]; }
      else {
        const swing = st === 'catch' ? sm(J.t / 0.7) : 1, dive = c.kind === 'chase' ? falling(J.A) : falling(0.2);
        /* the jump runs on from the pose at the edge: he sinks into his knees, pushes off, and tips into the dive */
        const { p1 = 0, p2 = 0, ...from } = rd ? rd.p : POSE.door, off = v => blend(blend(blend(from, POSE.coil, sm(v / 0.22)), POSE.spring, sm((v - 0.18) / 0.3)), dive, sm((v - 0.44) / 0.95));
        p = st === 'jump' ? { ...off(u), p1: undefined, p2: undefined } : st === 'catch' ? blend(dive, falling(J.A), swing) : fallP; if (st === 'jump' && u < 0.3) { p.p1 = mix(p1, p.pt, sm(u / 0.3)); p.p2 = mix(p2, p.pt, sm(u / 0.3)); } if (st !== 'jump' || u > 1.2) { const y = st === 'jump' ? sm((u - 1.2) / 0.5) : 1; p = { ...p, t1: p.t1 + y * wob(3, 9), t2: p.t2 + y * wob(3, 9, 2), s1: p.s1 + y * wob(4, 8, 1) }; }
        const mid = centre(p), share = clamp(gapPx * 0.5, -S.h * 0.3, S.h * 0.3), low = S.y + 8 - Math.min(0, joints(p).l1.p[2][1] - 0.1, joints(p).l2.p[2][1] - 0.1) * k, tgt = [mid[0], Math.max(low, mid[1] - (st === 'jump' ? sm((u - 2) / 1.1) * share : st === 'open' ? 0 : J.held ? 0 : share))]; const sill = 0.66 - soles(joints(st === 'jump' ? off(Math.min(u, 0.34)) : from)), d0 = rd ? [door[0] + rd.hip[0] * k, door[1] + mix(rd.hip[1], sill, sm(u / 0.2)) * k] : door, q = sm((u - 0.45) / 1.7); hip = [mix(d0[0] + 0.7 * k * sm((u - 0.18) / 0.8), tgt[0], q), mix(d0[1] + 0.5 * k * Math.max(0, u - 0.35) ** 2, tgt[1], q)];
      }
      /* the parachute swings him upright as it fills */
      const c1 = st === 'open' ? J.c1 : 0; let kk = k; if (st === 'open') { kk = mix(kF, Math.min(S.h / 6.6, S.w / 6), sm(J.t / 1.8)); p = blend(p, { ...POSE.hang, t1: 14 + wob(3, 3), t2: 2 + wob(3, 3, 1) }, sm(c1 / 0.42)); const m = joints(p).body(0.2, 0), y1 = mix(cy, S.y + S.h * 0.7, sm(J.t / 1.8)); hip = [mix(cx, S.w * 0.5, sm(J.t / 1.8)) - m[0] * kk, y1 - m[1] * kk]; }
      const j = joints(p), sh = j.a1[0];
      /* the pizza: on the sill, falling, beside him, or in his hand */
      const low = sm((p.lean - 92) / 42), by = [sh[0] + mix(0.37, -0.02, low), sh[1] + mix(0.27, 0.47, low)], hold = J.held && !flying, w1 = c.kind === 'stack' ? Math.sqrt(c.Ap) / 2 : w0; let knot, turn = 0, clasp = false;
      if (st === 'door') { knot = [door[0] + 0.45 * k, door[1] + 0.66 * k - (n * BOX + KNOT) * k]; turn = wob(0.05, 5); if (turn > 0) knot[0] += turn * 6; }
      else if (st === 'jump') { const a = [door[0] + 0.45 * kP, door[1] + 0.66 * kP - (n * BOX + KNOT) * kP], e = sm((u - 2) / 1.1), y = a[1] + 300 * u * u + u * 40, z = hip[1] + by[1] * k + gapPx; knot = u < 1.6 ? [a[0] + 60 * u, y] : [hip[0] + by[0] * k, mix(S.y + S.h * 1.5, z, e)]; turn = u < 1.6 ? u * 1.3 : 0; }
      else if (hold) { const b2 = st === 'open' ? sm(c1 / 0.42) : 0; if (b2 < 1) { const [s1, e1] = reach(p, by, 1); p = { ...p, s1: mix(s1, p.s1, b2), e1: mix(e1, p.e1, b2) }; } const j2 = joints(p), h = j2.a1[2]; knot = [hip[0] + h[0] * kk + 0.02 * kk, hip[1] + h[1] * kk + 0.03 * kk]; if (st === 'grab') { const q = sm(J.t / 0.5); knot[1] = mix(hip[1] + by[1] * k + gapPx, knot[1], q); knot[0] = mix(hip[0] + by[0] * k, knot[0], q); } turn = wob(0.03, 6); }
      else { const gp = gapPx; knot = [hip[0] + by[0] * k, hip[1] + by[1] * k + gp]; turn = wob(0.03, 5); if (J.hit) { const q = clock - J.hit; knot = [knot[0] + q * 190, hip[1] + by[1] * k - 260 * q + 60 * q * q]; turn = q * 5; } if (Math.abs(gp) < 0.75 * k && !J.hit) { const a = 1 - sm((Math.abs(gp) / k - 0.12) / 0.55), [s1, e1] = reach(p, [by[0], by[1] + gp / k], 1); p = { ...p, s1: mix(p.s1, s1, a), e1: mix(p.e1, e1, a) }; clasp = Math.abs(gp) < 0.07 * k; } J.gapSeen = gp; }
      if (flying) { const up = st === 'door' ? 0 : 300 * Math.max(0, u - 0.5) ** 2; if (up < S.h + 4 * kP) plane(x, door[0] + 260 * Math.max(0, u - 0.7) ** 2, door[1] - up, kP, clock * 23); }
      /* the wall hides what is still behind it: all but the doorway while the door moves, and later only what lies to its left */
      if (cabin) { const e = Math.max(-0.55, 0.69 - 1.32 * rd.open); x.save(); x.beginPath(); if (!shut) x.rect(door[0] - 0.55 * kP, S.y - 9e3, 2e4, 2e4); else { x.rect(door[0] - 0.55 * kP, door[1] - 0.82 * kP, 1.23 * kP, 1.48 * kP); if (st === 'jump') x.rect(door[0] + e * kP, door[1] + 0.66 * kP, 4 * kP, 40 * kP); } x.clip(); }
      if (rd && rd.gust > 0 && still) for (let i = 0; i < 4; i++) { const q = (clock * 1.5 + i * 0.27) % 1, a = door[0] + (1.05 - 1.3 * q) * kP, b = door[1] + [-0.62, -0.2, 0.18, 0.44][i] * kP; x.globalAlpha = 0.55 * rd.gust * Math.sin(Math.PI * q); line(x, [[a, b], [a + 0.2 * kP, b - 0.012 * kP]], '#fff', Math.max(1.2, 0.018 * kP)); x.globalAlpha = 1; }
      const shy = j.body(LEN.back - 0.02, -0.055), lines = [hip[0] + shy[0] * kk, hip[1] + shy[1] * kk], cant = (1 - sm(c1 / 0.42)) * 0.5 + wob(0.03, 2); if (c1 > 0) canopy(x, ...lines, kk, J.r.Ac, c1, cant, 1);
      const lost = st === 'gone' || st === 'catch' && !J.r.won && J.s > 4, me = li(x, hip[0], hip[1], kk, p, { mug: { fill: 0.72, lid: 1, tilt: wob(5, 7) }, pack: 1 - sm(c1 / 0.25), airy: st !== 'door' && u > 0.7 && c1 < 0.3, fist: hold || clasp, mood: st === 'door' ? 'flat' : lost || flying && u < 1.6 ? 'wow' : hold ? 'smile' : c1 > 0 && c1 < 0.6 ? 'wow' : 'flat' });
      if (c1 > 0) riser(x, ...lines, kk, cant, 1); stack(x, knot[0], knot[1], kk, n, turn, w1); me.near(); if (cabin) x.restore(); if (shut) plane(x, door[0], door[1], kP, 0, shut);

      /* how far below him the pizza is */
      if ((st === 'catch' || st === 'gone' || st === 'jump' && u > 2.7) && !J.hit) { const G = J.gap * close, y0 = hip[1] + by[1] * k, y1 = knot[1], a = knot[0] + (w1 + 0.16) * k, away = Math.abs(G); if (away > 1.5) { const s = nar ? 14 : 17, off = clamp(y1, S.y + 14, S.y + S.h - 14); if (y1 > S.y + S.h - 0.4 * k || y1 < S.y + 6) B.edged(x, `Pizza: ${f(away, 0)} m ${G > 0 ? 'below' : 'above'}`, S.x + S.w * 0.56, G > 0 ? S.y + S.h - 18 : S.y + 20, s, '#fff'); else if (Math.abs(off - y0) > 40) B.span(x, a, Math.min(y0, off), Math.max(y0, off), f(away, 0) + ' m', s, '#fff', 5); else B.edged(x, f(away, 0) + ' m', a, (y0 + off) / 2, s, '#fff'); } }
      /* the forces */
      if (st === 'door') { F = { g: c.M * g, up: c.M * g, N: 1 }; ftitle = 'Forces: still on board'; fcol = '#6fc8ff'; }
      else if (st === 'ask' && !J.right) { ftitle = 'Forces: you decide'; fcol = C.YE; }
      else if (st === 'open') { const m = l.m, body = 2 * m * g / (RHO * c.vp * c.vp), Fa = air(chuteCA(c1, body, J.r.Ac), J.v); F = { g: m * g, up: Fa }; }
      else if (st === 'jump') F = { g: c.M * g, up: c.M * g * (J.v / J.vd) ** 2 };
      else if (J.held) F = { g: (c.M + c.mp) * g, up: (c.M + c.mp) * g * (J.v / c.vp) ** 2 };
      else F = { g: c.M * g, up: air(CB * J.A, J.v) };
      if (st !== 'door' && !ftitle) { const q = F.up / F.g - 1; ftitle = Math.abs(q) < 0.03 ? steady : q < 0 ? 'Forces: speeding up' : 'Forces: slowing down'; fcol = Math.abs(q) < 0.03 ? C.GN : q < 0 ? B.FG : '#ff9a9a'; if (st === 'fall' || st === 'ask') ftitle = steady; }
      J.at = J.cam = [hip[0], hip[1], kk, knot[0], knot[1], p.lean]; sounds(st, u, c1);
    } else landing(x, S, nar, n, w0, r => { F = r.F; ftitle = r.t; fcol = r.c; });
    x.restore();

    /* the cards: a column on a computer, a row under the picture on a phone */
    line(x, nar ? [[0, S.y + S.h], [W, S.y + S.h]] : [[S.w, S.y], [S.w, H]], INK, 3);
    if (nar) { const y = S.y + S.h + 5, h = ch - 10, a = Math.round(W * 0.5), L = { x: 5, y, w: a - 8, h, s: 1 }, R = { x: a + 2, y, w: W - a - 7, h, s: 1 }; givens(x, L); if (choose) plan(x, R); else { const q = Math.round(R.w * 0.46); graph(x, { ...R, w: q }); forces(x, { ...R, x: R.x + q + 5, w: R.w - q - 5 }, F, ftitle.replace('Forces: ', '').replace(/^./, q => q.toUpperCase()).replace('Still on board', 'On board').replace('Slowing down', 'Slowing'), fcol); } }
    else { const a = S.w + 8, w = W - a - 8, h = H - S.y - 32, q = rows().length, hg = clamp(h * 0.05 * (q + 1.6), 120, h * 0.42), rest = h - hg, r1 = { x: a, y: S.y + 8, w, h: rest * 0.54 }, r2 = { x: a, y: r1.y + r1.h + 8, w, h: rest * 0.46 }; forces(x, r1, F, ftitle, fcol); (choose ? plan : graph)(x, r2); givens(x, { x: a, y: r2.y + r2.h + 8, w, h: hg }); }
    Game.banner(x, W, nar, bar);
  }

  /* the whole way down under the parachute, and the landing. One scale for people and for the last metres; the height and the distance to the X are drawn closer together */
  const squeeze = (q, a) => a * Math.log(1 + q / a), fitA = (q, px) => { let lo = 0.05, hi = 1e4; for (let i = 0; i < 40; i++) { const m = Math.sqrt(lo * hi); if (squeeze(q, m) < px) lo = m; else hi = m; } return lo; };
  function landing(x, S, nar, n, w0, tell) {
    const l = J.l, r = J.r, t = J.t, down = J.st === 'down', how = r.how, k0 = S.w / 19, k1 = Math.min(S.h * 0.8 / 3.2, S.w / 6.2), rem = down ? J.H : 0, near = 1 - sm((rem - 2) / 26), k = mix(k0, k1, down ? near : 1), xl = how === 'win' ? clamp(r.x / OKD, -1, 1) * 0.45 : SPOTS[how];
    const go1 = down ? sm(t / 1.3) : 1, rise = (1 - go1) * S.h * 0.34, gy = S.y + S.h * mix(0.82, 0.8, near) + rise, sx = mix(S.w * 0.6, S.w * 0.5 - xl * k, near), X = q => S.x + sx + q * k, Y = q => gy + q * k;
    const hA = fitA(r.h, S.h * 0.5 / k0), ht = squeeze(rem, hA), run = l.w * r.h / r.v, dA = fitA(run, (S.w * 0.6 + xl * k0 - S.w * 0.17) / k0), back = squeeze(l.w * rem / r.v, dA), px = X(xl - back);
    sky(x, S, rise ? rise / (S.h * 0.34) : 0); wind(x, S, 0, 0);
    const wet = how === 'river', fall1 = down ? -1 : t, info = { k0, how, since: wet ? fall1 : -1, since2: fall1 }; const top = field(x, S, X, Y, k, 0, info);
    if (!nar) { const b = (S.y + S.h - gy) / k; foot(b < -0.95 ? '#b5d9b7' : X(EDGE + 0.3) < S.x + S.w * 0.52 ? '#206d8e' : b < 0.62 ? '#7cc068' : b < 1.12 ? '#a97b50' : '#946842'); }
    /* his pose */
    const sway = wob(0.05, 1.6), hard = how === 'spill'; let p = { ...POSE.hang, t1: 14 + wob(4, 2.2), t2: 2 + wob(4, 2.2, 1) }, sink = 0; if (!down) { const a = sm(t / 0.16), b = sm((t - (hard ? 0.55 : 0.3)) / 0.6); p = wet ? blend(p, { ...POSE.stand, lean: 0, s1: 20 }, sm(t / 0.4)) : blend(blend(p, hard ? POSE.flex : blend(POSE.stand, POSE.flex, 0.55), a), hard ? POSE.sad : POSE.stand, b); if (wet) sink = 0.92 * (1 - Math.exp(-t * 6)) + wob(0.03, 2); }
    if (down && rem < 4) p = blend(p, POSE.stand, sm((4 - rem) / 4) * 0.6);
    /* a sip once he is standing on the X */
    let sip = 0; if (how === 'win' && !down) { sip = sm((t - 1.3) / 0.6) * (1 - sm((t - 3.6) / 0.6)); const to = reach2(p); p = { ...p, s2: mix(p.s2, to[0], sip), e2: mix(p.e2, to[1], sip) }; }
    if (!down && !wet) { const f = flat(p), a = sm(t / 0.12); p = { ...p, p1: mix(p.pt, f.p1, a), p2: mix(p.pt, f.p2, a) }; }
    const j = joints(p), ground = 0.16, hy0 = Y(wet ? WATER + sink : ground) - ht * k - (down ? soles(joints(POSE.hang)) : soles(j)) * k + (down && rem < 4 ? (soles(joints(POSE.hang)) - soles(j)) * k : 0), hx0 = px, sh = j.body(LEN.back - 0.02, -0.055), cam = J.cam, kp = go1 < 1 && cam ? cam[2] * (k / cam[2]) ** go1 : k, hx1 = go1 < 1 && cam ? mix(cam[0], hx0, go1) : hx0, hy1 = go1 < 1 && cam ? mix(cam[1], hy0, go1) : hy0;
    const drop = (hx, hy, k) => {
    /* the parachute comes down behind him, on the river side */
    const strap = down ? 1 : 1 - sm(t / 0.5); { const q = down ? 0 : sm(t / 1.5), ca = down ? 1 : mix(1, 0.3, sm(t / 1.3)); if (q < 1) { x.save(); x.beginPath(); x.rect(S.x, S.y, S.w, Y(wet ? WATER : 0.3) - S.y); x.clip(); canopy(x, hx + sh[0] * k, hy + sh[1] * k + q * 1.1 * k, k, r.Ac, ca, sway * (1 - q) + q * 1.35, strap); x.restore(); } if (q > 0.6) { const w = 1.3 * span(r.Ac) * 0.6, a = hx + (0.75 + w) * k, y = Y(wet ? WATER : 0.3) + (wet ? top(a) : 0); x.save(); x.globalAlpha = sm((q - 0.6) / 0.3); at(x, a, y, k, 0, () => P0(x, [[`M${-w} 0Q${-w * 0.9} -.3 ${-w * 0.5} -.24Q${-w * 0.2} -.46 ${w * 0.15} -.3Q${w * 0.5} -.4 ${w * 0.7} -.18Q${w} -.16 ${w} 0Z`, '#22b8f0', INK], [`M${-w * 0.62} 0Q${-w * 0.5} -.2 ${-w * 0.3} -.27Q${-w * 0.2} -.12 ${-w * 0.25} 0ZM${w * 0.2} 0Q${w * 0.2} -.18 ${w * 0.32} -.29Q${w * 0.55} -.16 ${w * 0.55} 0Z`, '#fbfeff', INK]], k)); x.restore(); } }
    const spill = hard && !down ? t : -1, me = li(x, hx, hy, k, p, { pack: 0, fist: down || !wet, mug: { fill: spill > 0.05 ? 0.06 : wet && t > 0.4 && !down ? 0.8 : 0.72, water: wet && t > 0.4 && !down, lid: down || !(hard || sip > 0 || t > 1.2 && how === 'win'), tilt: sip * -38, side: down || wet ? undefined : 1 - 2 * sip, level: Math.tan(sip * 38 * D), wave: down ? 0 : 0.02 * Math.sin(t * 12) * Math.exp(-t) }, wet: spill > 0.75, mood: down ? 'smile' : sip > 0.5 ? 'flat' : hard ? t < 0.8 ? 'wow' : 'flat' : wet ? t < 1 ? 'wow' : 'flat' : how === 'geese' ? 'wow' : 'smile' });
    /* the boxes: in his hand, or afloat beside him */
    const h = me.j.a1[2]; let kn = [hx + (h[0] + 0.02) * k, hy + (h[1] + 0.03) * k], tn = down ? sway : 0; if (wet && !down) { const q = sm((t - 0.15) / 0.8), a = hx - 0.75 * k; kn = [mix(kn[0], a, q), mix(kn[1], Y(WATER) + top(a) - (n * BOX * 0.55 + KNOT) * k, q)]; tn = wob(0.06, 2) * q; } else if (!down) kn[1] = Math.min(kn[1], Y(ground + 0.03) - (n * BOX + KNOT) * k); J.kn = kn; if (strap > 0.05) riser(x, hx + sh[0] * k, hy + sh[1] * k, k, sway, strap); stack(x, kn[0], kn[1], k, n, tn, w0); me.near();
    if (wet && fall1 >= 0) B.above(x, S.x, S.x + S.w, S.y, Y(WATER), top, () => B.splash(x, hx, Y(WATER), k, fall1, 1)); field(x, S, X, Y, k, 1, info);
    /* the coffee leaves the mug: up, then back down on him */
    if (spill >= 0 && spill < 1.15) { const m = me.j.a2[2], a = hx + (m[0] + 0.1) * k, b = hy + (m[1] - 0.1) * k, tx = hx + (me.j.hd[0] + 0.02) * k; for (let i = 0; i < 22; i++) { const q = clamp(spill / 0.78 - (i % 6) * 0.035, 0, 1.4), z = ((i * 37) % 23) / 22 - 0.5, y1 = ((i * 13) % 7) / 6; if (q <= 0) continue; const y = b - (0.62 + 0.5 * y1) * k * 4 * q * (1 - q) - 0.28 * k * q, xx = mix(a, tx + z * 0.62 * k, q) + z * 0.55 * k * Math.sin(Math.min(q, 1) * Math.PI); if (y > hy + 0.3 * k || q > 0.98 && Math.abs(z) < 0.3) continue; disc(x, xx, y, (0.016 + 0.022 * ((i * 5) % 4) / 3) * k, '#8a5530', '#4a2a16', 1.1); } const q = spill, y = b - (3.3 * q - 4.9 * q * q) * k * 0.9; if (y < Y(0)) at(x, a + 0.5 * q * k, y, k, q * 8, () => P0(x, [['M-.078 .02L-.07 -.018L.07 -.018L.078 .02Z', '#e8553f', INK]], k)); }
    if (how === 'win' && !down && t > 1.25 && sip < 0.9) { const m = me.j.a2[2]; for (const i of [-1, 1]) { const a = hx + (m[0] + 0.1 * (1 - 2 * sip) + i * 0.025) * k, b = hy + (m[1] - 0.13) * k, w = wob(0.02, 3, i) * k; x.strokeStyle = `rgba(255,255,255,${(0.9 * (1 - sip)).toFixed(2)})`; x.lineWidth = Math.max(1.4, 0.018 * k); x.lineCap = 'round'; x.beginPath(); x.moveTo(a, b); x.bezierCurveTo(a - 0.03 * k + w, b - 0.06 * k, a + 0.03 * k + w, b - 0.1 * k, a, b - 0.17 * k); x.stroke(); } }
    };
    drop(hx1, hy1, kp); J.at = [hx1, hy1, kp, J.kn[0], J.kn[1], p.lean];
    /* words on the way down */
    if (down) { const s = nar ? 14 : 17; x.globalAlpha = 1 - near; if (l.kind !== 'area' && !nar) B.edged(x, 'Height ' + f(J.H, 0) + ' m', S.x + 12, S.y + 20, s, '#fff'); { const z = nar ? 13 : 15, a = X(EDGE + 0.5), b = Y(1.5); x.globalAlpha = (1 - near) * clamp((S.y + S.h - z * 0.7 - b) / 14, 0, 1) * clamp((S.x + S.w - 6 - a - Kit.width(x, 'Rideau River', z, 800)) / 14, 0, 1); if (x.globalAlpha > 0.02) B.edged(x, 'Rideau River', a, b, z, '#fff'); } x.globalAlpha = 1; }
    const m = l.m * g; tell(down ? { F: { g: m, up: m }, t: 'Forces: steady speed', c: C.GN } : wet ? { F: { g: 0, up: 0 }, t: 'Forces: very wet', c: '#6fc8ff' } : { F: { g: m, up: m, N: 1 }, t: 'Forces: landed', c: '#6fc8ff' });
    if (down) { Sfx.hold('wind', 0.14, 0.7); Sfx.soon('land', wet ? 'splash' : 'turf', rem < 60 ? timeLeft(rem, r.v) : 9, { k: clamp(r.v / 10, 0.3, 1) }); } else { Sfx.soon('land', wet ? 'splash' : 'turf', 0, { k: clamp(r.v / 10, 0.3, 1) }); }
  }
  /* seconds on the clock until he is down, at the speed the picture plays */
  const timeLeft = (h, v) => 7 / v * Math.log(1 + h / 7);
  const reach2 = p => { /* the far hand brings the mug to his lips */ const j = joints(p), q = { ...p }, a = reach({ ...q, s1: 0, e1: 0 }, [j.hd[0] + HEADR + 0.157, j.hd[1] + HEADR * 0.72 - 0.028], 1); return a; };
  function sounds(st, u, c1) {
    const v = J.v; if (st === 'door') Sfx.hold('plane', 0.3, 0.95); else if (st === 'jump') Sfx.hold('plane', 0.4 * Math.exp(-u * 1.3), 0.95);
    if (st !== 'door') Sfx.hold('wind', (st === 'ask' || st === 'fall' ? 0.4 : 0.8) * clamp((v / 52) ** 1.4, 0, 1), 0.55 + v / 75);
    if (st === 'open') { if (c1 < 0.46) Sfx.hold('cloth', 0.35 + 1.4 * c1, 0.8 + 0.6 * c1); Sfx.soon('fill', 'canopy', (0.46 - c1) * FILL / 1.3, {}); }
    if (st === 'catch' && J.r.won && J.c.kind !== 'chase') Sfx.soon('box', 'pad', (6.2 - J.s) / 1.2, { k: 0.4 }); if (st === 'grab') Sfx.soon('box', 'pad', 0, { k: 0.4 });
  }
  Game.setup({ canvas: 'view', aria: 'Mr. Li, a skydiver with a mug of coffee, chasing his falling stack of pizza boxes, then coming down under a parachute near a river, with cards for the forces, the speed and the numbers you know.', draw, leave() { Sfx.cut(); if (J.c) { if (/jump|catch|gone/.test(J.st)) { ready('next'); go('door', { v: 0, held: 0, auto: 0 }); } else if (J.st === 'door') J.auto = 0; else if (/open|down|land/.test(J.st) && !J.won) go('fall', { v: J.c.vp }); } } });
  window.PizzaJump = { J, dealCatch, dealLand, judgeCatch, judgeLand, vt, areaFor, lead, fall, chuteCA, QS, part, sliderId, scene, scn, joints, READY, CATCH, LAND };
})();
