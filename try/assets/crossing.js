/* The game on both river pages: five crossings of the Ottawa River with Mr. Li at the tiller. Load after kit.js, river.js, sound.js and game.js.
   Crossing.setup(11 or 12) deals the first crossing; the page's own loop calls Game.draw while Game.on is true.
   First the student works out where, or when, the current lands the boat. Then the student works out the heading that reaches the dock.
   Metres and seconds everywhere: east and north are positive, the start dock is at (0, 0) and the far shore is at north = m.W.
   The boat keeps one velocity through the water, v at heading h (degrees from [N], east positive), and the water carries it east at w. */
window.Crossing = (() => {
  const { $, C, D, TAU, f, clamp, mix, fit, txt, rr, line, arrow, sym, tiles, unit, set, reduce } = Kit, INK = '#101a26';
  const FAR = 4, LATE = 1; /* how close counts: metres from the middle of the dock or the poutine, and seconds */
  let GRADE = 11, N = ['boat', 'current', 'R'];

  /* ---- the physics */
  const trip = m => { const e = m.v * Math.sin(m.h * D), n = m.v * Math.cos(m.h * D), T = m.W / n; return { e, n, T, s: e + m.w, x: m.x0 + (e + m.w) * T, R: Math.hypot(e + m.w, n) }; };
  /* the headings that land at X, straight from v sin h + w = (X / W) v cos h. None when the current is too fast */
  const headings = (v, w, W, X) => { const p = Math.atan2(X, W), q = w * W / (v * Math.hypot(W, X)); if (q > 1) return []; const a = Math.asin(q); return [(p - a) / D, (p - Math.PI + a) / D]; };

  /* ---- the crossings. Fresh numbers every time, kept only when the usual mistakes miss by a clear distance and an answer
     worked out with 2 digits at each step still lands inside the mark */
  const r2 = v => +(+v).toPrecision(2), rnd = (a, b, s) => Game.rnd(a, b, s);
  const base = () => ({ W: rnd(80, 150, 5), v: rnd(3, 7, GRADE === 11 ? 0.5 : 0.1), w: rnd(1, 5, 0.1), h: 0, x0: 0 });
  const land = (m, h) => trip({ ...m, h, x0: 0 });
  const KINDS = {
    /* pointed [N]: how far downstream? */
    lunch(m) { const q = trip(m), top = GRADE === 11 ? 0.55 : 1; return q.x >= 0.36 * m.W && q.x <= top * m.W && q.T >= 12 && q.T <= 45 && Math.abs(r2(m.w * r2(q.T)) - q.x) <= 3 && Math.abs(m.v * m.W / m.w - q.x) > 12 && (GRADE === 12 || 2 * m.w <= 5 && KINDS.oven({ ...m, w: 2 * m.w })); },
    /* a faster current: how long? The answer worked out with the resultant speed has to miss */
    oven(m) { const q = trip(m); return m.w / m.v >= 0.7 && q.x <= 1.15 * m.W && q.T >= 12 && q.T <= 45 && q.T - m.W / q.R > 3 * LATE && Math.abs(r2(q.T) - q.T) < 0.6; },
    /* pointed [N]: how far upstream must he start? */
    launch(m) { const q = trip(m); return q.x >= 0.4 * m.W && q.x <= m.W && q.T >= 12 && q.T <= 45 && Math.abs(r2(m.w * r2(q.T)) - q.x) <= 3; },
    /* the heading is stuck at an angle: how far downstream? */
    jam(m) { m.h = rnd(10, 35, 5) * Game.pick([-1, 1]); const q = trip(m), still = m.w * m.W / m.v; return q.x >= 0.3 * m.W && q.x <= m.W && Math.abs(q.x - still) > 12 && Math.abs(q.x - m.W * Math.tan(m.h * D)) > 12 && q.T <= 45 && Math.abs(r2((r2(q.e) + m.w) * r2(q.T)) - q.x) <= 3.4; },
    /* the dock is straight across */
    head(m) { m.X = 0; const s = m.w / m.v; if (s < 0.3 || s > 0.72) return false; const h = headings(m.v, m.w, m.W, 0)[0], q = land(m, h); m.sol = h; return q.T <= 45 && land(m, -Math.atan(s) / D).x > 10 && Math.abs(land(m, r2(h)).x) <= 3; },
    /* the same, and the time */
    party(m) { if (!KINDS.head(m)) return false; const q = land(m, r2(m.sol)), T = land(m, m.sol).T; return m.w / m.v >= 0.45 && T - m.W / m.v > 3 * LATE && Math.abs(T - m.W / Math.hypot(m.v, m.w)) > 3 * LATE && Math.abs(m.W / r2(m.v * Math.cos(m.sol * D)) - q.T) <= 0.8 && Math.abs(r2(T) - q.T) <= 0.8; },
    /* the dock is upstream or downstream of straight across */
    dock(m) { m.X = rnd(20, 70, 5) * Game.pick([-1, 1]); if (Math.abs(m.X) > 0.55 * m.W || m.w / m.v < 0.25) return false; const h = headings(m.v, m.w, m.W, m.X)[0]; if (h === undefined || Math.abs(h) < 8 || Math.abs(h) > 54) return false; m.sol = h; return land(m, h).T <= 50 && Math.abs(land(m, r2(h)).x - m.X) <= 3 && Math.abs(land(m, Math.atan2(m.X, m.W) / D).x - m.X) > 10; },
    /* the current is faster than the boat: one or two of the docks are out of reach at any heading */
    beat(m) { const r = m.w / m.v; if (r < 1.2 || r > 1.5) return false; const least = m.W * Math.sqrt(r * r - 1), two = Game.pick([0, 1]), gap = 0.36 * m.W, B = two ? rnd(30, 60, 5) : rnd(50, 150, 5), O = two ? rnd(60, 180, 5) : B + rnd(30, 60, 5); m.docks = [0, B, O]; m.goal = two ? 2 : 1; m.X = m.docks[m.goal];
      if (m.X < least + 6 || O > 1.2 * m.W || B < gap || O - B < gap || two && B > least - 12) return false; const h = headings(m.v, m.w, m.W, m.X).filter(q => q >= -58); if (!h.length || Math.max(...h) > -5) return false; m.sol = Math.max(...h); return land(m, m.sol).T <= 60 && Math.abs(land(m, r2(m.sol)).x - m.X) <= 3; },
  };
  const deal = kind => { for (let i = 0; i < 60000; i++) { const m = base(); if (KINDS[kind](m) && !(J.m && J.m.W === m.W && J.m.v === m.v)) return m; } throw new Error('no numbers for ' + kind); };
  const PLAN = { 11: ['lunch', 'oven', 'launch', 'head', 'party'], 12: ['lunch', 'jam', 'party', 'dock', 'beat'] };
  /* what each crossing asks for: x a distance, h a heading, t a time. show: a miss gives the answer away, so the next try has new numbers */
  const ASK = { lunch: 'x', oven: 't', launch: 'x', jam: 'x', head: 'h', party: 'ht', dock: 'h', beat: 'h' }, SHOW = ['lunch', 'oven', 'launch', 'jam'];

  const deg = v => String(+(+v).toFixed(1)), dir = h => Math.abs(h) < 0.05 ? '[N]' : `[N${deg(Math.abs(h))}${h > 0 ? 'E' : 'W'}]`;
  const STORY = {
    lunch: () => 'Mr. Li points the boat straight across, [N], and the current carries him downstream. Put his poutine where he will land.',
    oven: m => (m.again ? 'Same river, same boat, still pointed [N]. But it rained all night, and the current is now twice as fast.' : 'It rained all night, and the current is fast. The boat still points [N].') + ' Set the oven so that his pizza is done the moment he lands.',
    launch: () => 'The boat still points [N], and Mr. Li needs his coffee. How far upstream of the coffee dock should he start?',
    jam: m => `The tiller is stuck, so the boat points ${dir(m.h)} all the way. Put the poutine where Mr. Li will land.`,
    head: () => 'The dock is straight across from Mr. Li, and geese own the rest of the shore. Choose the heading that lands him at the dock.',
    party: () => 'It’s a surprise party for Mr. Li, at the dock straight across. Choose his heading, and set the confetti cannon for the moment he lands.',
    dock: m => `The dock is ${Math.abs(m.X)} m ${m.X < 0 ? 'upstream' : 'downstream'} of straight across. Choose the heading that lands Mr. Li there.`,
    beat: () => 'Today the current is faster than the boat. Land at the closest dock to A that Mr. Li can reach.',
  };
  const TASK = {
    lunch: () => 'Put the poutine where Mr. Li will land', oven: () => 'When should the pizza be done?', launch: () => 'How far upstream should he start to land at the dock?', jam: m => `Stuck at ${dir(m.h)}: put the poutine where he will land`,
    head: () => 'Point the boat so that he lands at the dock', party: () => 'Reach the dock, with confetti the moment he lands', dock: m => `Reach the dock ${Math.abs(m.X)} m ${m.X < 0 ? '[W]' : '[E]'} of straight across`, beat: () => 'Reach the closest dock to A that you can',
  };

  /* ---- the state of play. st: aim, go (on the water, or waiting for the oven or the confetti), end */
  const J = { n: 0, st: 'aim', m: null, t: 0, run: 1, landed: -1, pop: -1, e: 0, won: false, cam: 0, foam: 0, coast: 0, clock: 0, say: '', out: '' };
  const kind = () => PLAN[GRADE][J.n], asks = c => ASK[kind()].includes(c);
  let side = 1, pick = null;
  /* which way to turn the boat, chosen on the picture beside the dock where it waits */
  const TURN = s => `<svg viewBox="0 0 34 34" aria-hidden="true"><path d="M17 31V20C17 13 ${17 + s * 3} 11 ${17 + s * 9} 11" fill="none" stroke="#0f1520" stroke-width="7" stroke-linecap="round"/><path d="M${17 + s * 7} 4L${17 + s * 16} 11 ${17 + s * 7} 18z" fill="#ffd23f" stroke="#0f1520" stroke-width="2" stroke-linejoin="round"/><path d="M17 31V20C17 13 ${17 + s * 3} 11 ${17 + s * 8} 11" fill="none" stroke="#ffd23f" stroke-width="3.600" stroke-linecap="round"/></svg>`;
  /* the crossing as it is set now */
  const now = () => { const m = { ...J.m }; if (kind() === 'launch') m.x0 = -$('gx').value; if (asks('h')) m.h = side * $('gh').value; return m; };
  const setSide = s => { side = s; $('gs').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.v === s)); };
  function fresh(n, again) {
    J.n = n; const k = kind(), old = J.m; J.m = again && k === 'oven' && old ? { ...old, w: +(2 * old.w).toFixed(1), again: true } : deal(k);
    const m = J.m; $('gx').max = Math.round(1.2 * m.W / 10) * 10; for (const [id, c] of [['gx', 'x'], ['gh', 'h'], ['gt', 't']]) $(id).closest('.ctl').hidden = !asks(c);
    $('gxl').textContent = k === 'launch' ? 'Start upstream of the dock' : 'Poutine downstream of the start'; $('gtl').textContent = k === 'oven' ? 'Pizza is done after' : 'Confetti goes off after';
    Game.set('gx', 0); Game.set('gh', 0); Game.set('gt', 5); setSide(1); set($('gnote'), `<b>Level ${n + 1} of 5.</b> ` + STORY[k](m)); ready();
  }
  function ready() { J.early = false; J.st = 'aim'; J.t = J.e = J.cam = J.foam = J.coast = 0; J.landed = J.pop = -1; J.won = false; J.say = ''; for (const i of ['gx', 'gh', 'gt']) $(i).disabled = false; $('gs').querySelectorAll('button').forEach(b => { b.disabled = false; }); $('ggo').disabled = $('gnew').disabled = false; $('gnew').hidden = false; $('ggo').textContent = 'Set off'; Game.say(TASK[kind()](J.m)); }
  function go() {
    if (J.st === 'go' && !J.early) return; if (J.st === 'go' || J.st === 'end') { if (J.won) return fresh((J.n + 1) % 5, true); return SHOW.includes(kind()) ? fresh(J.n) : ready(); }
    ready(); J.st = 'go'; J.shot = now(); J.q = trip(J.shot); J.set = +$('gt').value; J.run = Math.max(1, Math.round(J.q.T / 6)); for (const i of ['gx', 'gh', 'gt']) $(i).disabled = true; $('gs').querySelectorAll('button').forEach(b => { b.disabled = true; }); $('ggo').disabled = $('gnew').disabled = true;
  }
  /* the picture shows that this try is lost: Try again comes up at once and the boat goes on behind it (Johnson, Dec 28). It counts here, and not again when he lands.
     Lost: halfway over on a line that clearly goes by the goal, or the oven or the confetti is off by more than a second */
  function lost() {
    const k = kind(), m = J.shot, q = J.q, p = J.t / q.T, by = asks('x') ? [k === 'launch' ? 0 : +$('gx').value] : m.docks || (m.X === undefined ? [] : [m.X]), off = by.length ? Math.min(...by.map(X => Math.abs(q.x - X))) : 0;
    if (off > FAR + 1e-9 && (p > 0.5 && off * J.k > 30 || p > 0.8)) return true;
    return asks('t') && (J.set < q.T - LATE ? J.t > J.set + LATE : J.set > q.T + LATE && J.t > q.T + LATE);
  }
  const SOON = [['He landed', 'He’s going to land'], ['a goose got it', 'a goose gets it'], ['The pizza was done too soon. Now it’s charcoal', 'The pizza is done too soon. It’s turning to charcoal'], ['and drifted past', 'and drifts past'], ['and landed short', 'and lands short'], ['He missed the docks', 'He’s going to miss the docks'], ['He reached the dock, but the confetti went off too soon', 'The confetti went off too soon'], ['He drifted past every dock', 'He’s going to miss every dock'], ['Way past the dock', 'He’s going way past the dock']], soon = s => SOON.reduce((t, [a, b]) => t.replace(a, b), s);
  function early() {
    const w = judge(kind(), J.shot, J.q, { x: +$('gx').value, t: J.set }); if (w[0]) return; J.early = true; Game.done(false); Game.say(J.landed < 0 ? soon(w[1]) : w[1], 'miss'); $('ggo').disabled = $('gnew').disabled = false; $('ggo').textContent = 'Try again'; if (!SHOW.includes(kind())) for (const i of ['gx', 'gh', 'gt']) $(i).disabled = false;
  }
  /* what the boat's landing spot and the clock are worth */
  function judge(k, m, q, a) {
    const near = (x, X) => Math.abs(x - X) <= FAR + 1e-9, late = a.t - q.T;
    if (k === 'lunch' || k === 'jam') return near(q.x, a.x) ? [1, 'He lands right at his poutine. Lunch is saved!', 'Still warm!'] : [0, q.x > a.x ? 'He landed downstream of the poutine, so a goose got it' : 'He landed upstream of the poutine, so a goose got it', 'Hey! Those are mine!'];
    if (k === 'oven') return Math.abs(late) <= LATE ? [1, 'Ding! The pizza comes out just as he lands', 'Now that’s timing!'] : late < 0 ? [0, 'The pizza was done too soon. Now it’s charcoal', 'Extra crispy?'] : [0, 'He landed before the pizza was done. It’s soup', 'Do I need a spoon?'];
    if (k === 'launch') return near(q.x, 0) ? [1, 'He lands right at the coffee dock', 'Coffee, at last!'] : q.x > 0 ? [0, 'He started too close, and drifted past the dock', 'Goodbye, coffee!'] : [0, 'He started too far upstream, and landed short of the dock', 'So close to coffee!'];
    if (k === 'beat') { const i = m.docks.findIndex(X => near(q.x, X)); return i === m.goal ? [1, `Dock ${'ABC'[i]}! That’s as close as this river allows`, 'Take that, river!'] : i > m.goal ? [0, `He made it to dock ${'ABC'[i]}, but he can reach a closer one`, 'My car’s way over there!'] : [0, q.x > m.docks[2] + 20 ? 'He drifted past every dock. Next stop, Montréal!' : 'He missed the docks. The geese are thrilled', 'Nice geese. Good geese.']; }
    if (!near(q.x, m.X)) return [0, q.x - m.X > 0.8 * m.W ? 'Way past the dock. Next stop, Montréal!' : q.x > m.X ? 'He landed downstream of the dock, in goose territory' : 'He landed upstream of the dock, in goose territory', 'Nice geese. Good geese.'];
    if (k === 'party') return Math.abs(late) <= LATE ? [1, 'Confetti! Best landing party ever', 'You shouldn’t have!'] : late < 0 ? [0, 'He reached the dock, but the confetti went off too soon', 'Who’s sweeping this up?'] : [0, 'He reached the dock, but the confetti was late', 'Is something supposed to happen?'];
    return [1, 'He lands right at the dock. The geese are disappointed', 'Not today, geese!'];
  }
  function end() {
    const [won, words, line] = judge(kind(), J.shot, J.q, { x: +$('gx').value, t: J.set }); J.st = 'end'; J.e = 0; J.won = !!won; J.say = line; if (!J.early) Game.done(!!won); Game.say(words, won ? 'win' : 'miss');
    $('ggo').disabled = $('gnew').disabled = false; $('gnew').hidden = J.won; $('ggo').textContent = !won ? 'Try again' : J.n === 4 ? 'New trip' : 'Next level'; /* the sliders wait after a miss that gave the answer away: Try again brings new numbers */ if (!won && !SHOW.includes(kind())) { for (const i of ['gx', 'gh', 'gt']) $(i).disabled = false; $('gs').querySelectorAll('button').forEach(b => { b.disabled = false; }); }
    if (won) { if (kind() === 'party') Sfx.play('cheer', { k: 0.7 }); else if (kind() !== 'oven') Sfx.play('horn', { k: 0.4 }); } else if (kind() !== 'oven' && !(kind() === 'party' && Math.abs(J.q.x) <= FAR)) Sfx.play('quack', { k: 0.6 });
  }

  /* ---- the drawings, all seen from straight above like the boat. u: 1 on a computer. North is up */
  const at = (x, px, py, u, turn, fn) => { x.save(); x.translate(px, py); if (turn) x.rotate(turn); x.scale(u, u); x.lineJoin = x.lineCap = 'round'; fn(); x.restore(); };
  const P = (x, d, c, e, w = 1.1) => { const p = Game.path(d); if (c) { x.fillStyle = c; x.fill(p); } if (e) { x.strokeStyle = e; x.lineWidth = w; x.stroke(p); } };
  const dot = (x, a, b, r, c, e, w = 1) => { x.beginPath(); x.arc(a, b, r, 0, TAU); if (c) { x.fillStyle = c; x.fill(); } if (e) { x.strokeStyle = e; x.lineWidth = w; x.stroke(); } };
  /* a Canada goose, beak toward -y. walk: steps so far */
  const goose = (x, px, py, u, turn, walk) => at(x, px, py, u, turn, () => { const s = Math.sin(walk * TAU) * 2.4;
    for (const q of [-1, 1]) P(x, `M${q * 3} ${4 - q * s}l${q * 1.6} -4 l${-q * 3.4} 0z`, '#2b2b2b');
    x.rotate(s * 0.03); P(x, 'M0 15C-3 14-3 11-2 9H2C3 11 3 14 0 15Z', '#20201f', INK, 0.8); P(x, 'M0-7C6-7 7.500 0 6.500 5 5 10 2.500 12 0 12-2.500 12-5 10-6.500 5-7.500 0-6-7 0-7Z', '#8f7455', INK); P(x, 'M-1.500-4C-6-3-6.500 3-4 10-2 6-1 1-1.500-4ZM1.500-4C6-3 6.500 3 4 10 2 6 1 1 1.500-4Z', '#6b543c');
    P(x, 'M-4.500 1l2 1M-4.300 4l2 1M4.500 1l-2 1M4.300 4l-2 1', null, '#a98d6b', 0.8); P(x, 'M-3-6C-2.500-9-2-12-2-15H2C2-12 2.500-9 3-6 1-4.500-1-4.500-3-6Z', '#20201f'); P(x, 'M-1-20L0-23.500L1-20Z', '#20201f', INK, 0.8); P(x, 'M0-21C2.800-21 3.200-17.500 2.600-15.500 2-13.600-2-13.600-2.600-15.500-3.200-17.500-2.800-21 0-21Z', '#20201f'); P(x, 'M-2.900-17.500Q-1.600-15.500-2.300-14.300ZM2.900-17.500Q1.600-15.500 2.300-14.300Z', '#fff', '#fff', 1); });
  /* a person, facing -y at turn 0. up: arms raised */
  const person = (x, px, py, u, turn, top, hair, up, hop = 0) => at(x, px, py, u * (1 + 0.1 * hop), turn, () => { x.fillStyle = 'rgba(12,22,14,.35)'; x.beginPath(); x.ellipse(0.8, 1 + 2 * hop, 7.6, 4.8, 0, 0, TAU); x.fill();
    for (const q of [-1, 1]) for (const [c, w] of [[INK, 4.1], ['#e9b98f', 2.7]]) { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.moveTo(q * 5.6, 0); if (up) x.quadraticCurveTo(q * 9, -3, q * 8, -8.5); else x.quadraticCurveTo(q * 7.6, -2.6, q * 4.6, -5.2); x.stroke(); }
    x.fillStyle = top; x.strokeStyle = INK; x.lineWidth = 1; x.beginPath(); x.ellipse(0, 0, 7.2, 4.3, 0, 0, TAU); x.fill(); x.stroke(); dot(x, 0, -0.6, 3.7, '#e9b98f', INK, 1); P(x, 'M-3.600-0.800C-3.800 4 3.800 4 3.600-0.800 2-2.600-2-2.600-3.600-0.800Z', hair); });
  const FRIES = [[-5, -1, 0.5], [-2, -3, -0.4], [1, 1, 0.9], [3, -3, 0.2], [-3, 2.5, -0.9], [5, 1, -0.5], [0, -1, 1.4], [2.500, 3, 0.1]];
  const fry = (x, a, b, t) => { x.save(); x.translate(a, b); x.rotate(t); x.fillStyle = '#ffd35c'; x.strokeStyle = '#8a5a1e'; x.lineWidth = 0.6; x.fillRect(-3.6, -0.9, 7.2, 1.8); x.strokeRect(-3.6, -0.9, 7.2, 1.8); x.restore(); };
  /* a picnic blanket with a tray of poutine; eaten: 0 whole, 1 gone and scattered */
  const picnic = (x, px, py, u, eaten) => at(x, px, py, u, -0.05, () => { x.fillStyle = 'rgba(12,22,14,.35)'; x.fillRect(-18, -12, 38, 27); x.fillStyle = '#f3ede0'; x.fillRect(-19, -13.5, 38, 27); x.save(); x.beginPath(); x.rect(-19, -13.5, 38, 27); x.clip(); x.fillStyle = 'rgba(200,58,58,.55)'; for (let i = -19; i < 19; i += 9.5) x.fillRect(i, -14, 4.75, 28); for (let i = -13.5; i < 14; i += 9) x.fillRect(-19, i, 38, 4.5); x.restore(); x.strokeStyle = '#7c2a2a'; x.lineWidth = 1.1; x.strokeRect(-19, -13.5, 38, 27);
    P(x, 'M-12-7.500H8L10 8H-14Z', '#fff', INK, 1.1); if (eaten < 0.6) { P(x, 'M-10-4C-7-7 4-7 7-4 9 0 8 5 4 6-3 7-10 6-11 3-12 0-12-2-10-4Z', '#7a4a2b'); for (const [a, b, t] of FRIES) fry(x, a - 2, b, t); for (const [a, b] of [[-7, 0], [-1, 1], [3, -1], [-3, -3.500], [1, 4]]) dot(x, a, b, 1.5, '#fffbea', '#b9a878', 0.5); } else { P(x, 'M-8-1C-5-3 0-2 2 0 0 3-6 3-8-1Z', '#7a4a2b'); for (const [i, [a, b, t]] of FRIES.entries()) if (i % 3 === 0) fry(x, a * 3.1, b * 3.6, t); }
    dot(x, 14, -6, 3.2, '#c83a3a', INK, 1); dot(x, 14, -6, 1.7, '#4a1f12'); });
  /* a brick pizza oven, its mouth toward the river, and a table for the pizza. look: in, raw, good or burnt */
  const oven = (x, px, py, u, look, t) => { at(x, px, py, u, 0, () => { dot(x, 1.5, 2, 17, 'rgba(12,22,14,.35)'); dot(x, 0, 0, 17, '#a4553c', INK, 1.3); x.strokeStyle = '#74351f'; x.lineWidth = 0.8; for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; x.beginPath(); x.moveTo(12 * Math.cos(a), 12 * Math.sin(a)); x.lineTo(16.4 * Math.cos(a), 16.4 * Math.sin(a)); x.stroke(); } dot(x, 0, 0, 12, '#c7bfb1', INK, 1); P(x, 'M-7 8.500Q0 3.500 7 8.500L9 17H-9Z', '#2b1a14', INK, 1.1); P(x, 'M-4 14Q-2 9 0 13 2 8 4 14Z', '#ff8a2a'); dot(x, 0, -4.5, 3.6, '#5b544c', INK, 1); dot(x, 0, -4.5, 2, '#1f1b18');
      x.fillStyle = 'rgba(12,22,14,.35)'; x.fillRect(22, -7, 22, 20); x.fillStyle = '#a67a4a'; x.strokeStyle = INK; x.lineWidth = 1.1; x.fillRect(21, -9, 22, 20); x.strokeRect(21, -9, 22, 20); x.strokeStyle = '#7d5830'; x.lineWidth = 0.7; for (const b of [-4, 1, 6]) { x.beginPath(); x.moveTo(21.5, b); x.lineTo(42.5, b); x.stroke(); }
      if (look !== 'in') { const [crust, top, dots] = look === 'burnt' ? ['#1d1714', '#2d2420', '#120e0c'] : look === 'raw' ? ['#f1e3c4', '#e9b9a4', '#d98d7c'] : ['#c98242', '#ffd35c', '#d8402f']; if (look === 'raw') P(x, 'M24 4C22 10 30 13 35 11 42 11 43 4 41 1Z', '#e9b9a4'); dot(x, 32, 1, 8.4, crust, INK, 1); dot(x, 32, 1, 6.4, top); for (const [a, b] of [[29, -2], [34.500, -1.500], [31, 3.500], [35.500, 3]]) dot(x, a, b, 1.5, dots); } });
    /* a thread of smoke from the chimney, or a cloud from a burnt pizza */
    if (!reduce || look === 'burnt') for (let i = 0; i < 3; i++) { const q = (t * 0.35 + i / 3) % 1; dot(x, px + (look === 'burnt' ? 32 : 0) * u + (3 + 8 * q) * u, py + (look === 'burnt' ? -2 : -5) * u - 12 * q * u, (2 + 5 * q) * u, look === 'burnt' ? `rgba(40,38,38,${0.6 * (1 - q)})` : `rgba(226,230,232,${0.34 * (1 - q)})`); } };
  /* the coffee stand: a counter with cups under a striped parasol */
  const cafe = (x, px, py, u) => at(x, px, py, u, 0, () => { dot(x, 1.6, 2.2, 15.5, 'rgba(12,22,14,.35)'); for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + 0.2, b = a + TAU / 8; x.beginPath(); x.moveTo(0, 0); x.lineTo(15.5 * Math.cos(a), 15.5 * Math.sin(a)); x.lineTo(15.5 * Math.cos(b), 15.5 * Math.sin(b)); x.closePath(); x.fillStyle = i % 2 ? '#f5efe2' : '#7a4a2b'; x.fill(); x.strokeStyle = INK; x.lineWidth = 0.9; x.stroke(); } dot(x, 0, 0, 1.8, '#ffd60a', INK, 0.8);
    x.fillStyle = '#a67a4a'; x.strokeStyle = INK; x.lineWidth = 1.1; x.fillRect(16, -5, 22, 12); x.strokeRect(16, -5, 22, 12); for (const a of [21.5, 31]) { dot(x, a, 1, 3.3, '#fff', INK, 1); dot(x, a, 1, 2.1, '#4a2f1d'); P(x, `M${a + 3} 0h2v2h-2z`, '#fff', INK, 0.7); } });
  const cannon = (x, px, py, u) => at(x, px, py, u, 0.5, () => { P(x, 'M-5 8L-4-9H4L5 8Z', '#3a78d8', INK, 1.2); P(x, 'M-4.500 3H4.700M-4.300-3H4.300', null, '#ffd60a', 2.2); dot(x, 0, 9, 5, '#2b57a0', INK, 1.2); P(x, 'M-5-9H5V-12H-5Z', '#ffd60a', INK, 1); });
  const BITS = Array.from({ length: 70 }, (_, i) => { const q = n => { const s = Math.sin(i * 91.7 + n * 37.3) * 43758.5; return s - Math.floor(s); }; return [q(1), q(2), q(3), ['#ff5a6a', '#ffd60a', '#3ddc84', '#22b8f0', '#c084fc', '#fff'][i % 6]]; });
  const confetti = (x, px, py, u, s) => { const o = 1 - Math.exp(-3.2 * s); for (const [a, b, c, col] of BITS) { const g = -Math.PI / 2 + (a - 0.5) * 5.2, r = (12 + 62 * b) * o * u; x.save(); x.translate(px + r * Math.cos(g) * 1.35, py + r * 0.62 * Math.sin(g) + 6 * u * o); x.rotate(c * 6 + (reduce ? 0 : Math.min(s, 1.2) * 7 * (c - 0.5))); x.fillStyle = col; x.fillRect(-2.2 * u, -1.3 * u, 4.4 * u, 2.6 * u); x.restore(); } };

  /* a second canvas holds the river, so that it can sit under the strip of words. One picture of the dock, turned round, is the far dock */
  const wc = document.createElement('canvas'), dc = document.createElement('canvas');
  function farDock(g, px, yT, nar) { const s = g.getTransform().a; if (dc.key !== s + '|' + nar) { dc.key = s + '|' + nar; dc.width = Math.ceil(72 * s); dc.height = Math.ceil(66 * s); const q = dc.getContext('2d'); q.setTransform(s, 0, 0, s, 0, 0); River.dock(q, 36, 20, nar); } g.save(); g.translate(px, yT); g.rotate(Math.PI); g.drawImage(dc, -36, -20, dc.width / s, dc.height / s); g.restore(); }

  function bubble(x, words, bx, by, box, nar) {
    const s = nar ? 14 : 16, w = Kit.width(x, words, s, 800) + 22, h = s + 16, r = nar ? 24 : 32, fits = [22, 48, 80, 115].flatMap(d => [[bx + r + w / 2 + 8, by + d], [bx - r - w / 2 - 8, by + d]]).filter(([a]) => a - w / 2 > 4 && a + w / 2 < box.r - 4), clear = ([a, b]) => !(box.avoid || []).some(([p0, q0, p1, q1]) => { for (let i = 0; i <= 40; i++) { const t = i / 40, px = p0 + (p1 - p0) * t, py = q0 + (q1 - q0) * t; if (Math.abs(px - a) < w / 2 + 6 && Math.abs(py - b) < h / 2 + 6) return true; } return false; }), wide = box.r - 6 - w / 2, tight = wide - w / 2 > bx + 6 ? [58, 84].map(d => [wide, by + d]) : [], all = fits.concat(tight), spots = all.filter(clear).concat(fits.filter(f => !clear(f))); /* a spot clear of the triangle's arrows first. With none, his words show first and fade before the triangle grows */
    if (box.avoid && J.bok === null) J.bok = all.some(clear); const al = J.bok === false ? clamp((2.25 - J.e) / 0.3, 0, 1) : 1; if (al <= 0) return; x.save(); x.globalAlpha = al;
    const [a, b] = spots[0] || [clamp(bx, 6 + w / 2, box.r - 6 - w / 2), by + r + 26], q = Math.sign(a - bx) || 1, side = spots.length > 0, ex = side ? a - q * w / 2 : clamp(bx, a - w / 2 + 16, a + w / 2 - 16);
    const go = () => { rr(x, a - w / 2, b - h / 2, w, h, 9); }; x.lineJoin = 'round'; const tail = () => { x.beginPath(); if (side) { x.moveTo(ex + q * 1.5, b - 7); x.lineTo(bx + q * (nar ? 11 : 15), by + 4); x.lineTo(ex + q * 1.5, b + 5); } else { x.moveTo(ex - 6, b - h / 2 + 1.5); x.lineTo(bx, by + r); x.lineTo(ex + 6, b - h / 2 + 1.5); } };
    x.strokeStyle = INK; x.lineWidth = 4; go(); x.stroke(); tail(); x.closePath(); x.stroke(); x.fillStyle = '#fff6dc'; go(); x.fill(); tail(); x.closePath(); x.fill(); txt(x, words, a, b + 1, { a: 'center', s, w: 800, c: INK }); x.restore();
  }
  /* the vector triangle of the try, tip to tail, to scale in the box */
  function triangle(x, bx, m, q, nar) {
    const s = nar ? 14 : 16, minX = Math.min(0, q.e, q.s), maxX = Math.max(0, q.e, q.s), wl = nar ? 100 : 104, sc = Math.min((bx.w - wl) / Math.max(maxX - minX, 0.1), (bx.h - (nar ? 32 : 38)) / q.n), ox = bx.x + bx.w / 2 - (minX + maxX) / 2 * sc, oy = bx.y + bx.h / 2 + (nar ? 13 : 16) + q.n * sc / 2, p = (a, b) => [ox + a * sc, oy - b * sc], o = p(0, 0), a = p(q.e, q.n), r = p(q.s, q.n);
    arrow(x, ...o, ...r, C.GN, 3.4); arrow(x, ...o, ...a, C.YE, 3.4); arrow(x, ...a, ...r, C.CY, 3.4); const left = a[0] < r[0] ? 1 : -1;
    const mid = (u, v) => [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2], [ax, ay] = mid(o, a), [gx, gy] = mid(o, r), off = (u, v) => 9 + 6 * Math.abs(v[0] - u[0]) / (Math.hypot(v[0] - u[0], v[1] - u[1]) || 1);
    sym(x, 'v', N[0], ax - left * off(o, a), ay + (nar ? 2 : 4) - 15 * q.e / m.v, { a: 'right', c: C.YE, s }); sym(x, 'v', N[2], gx + left * off(o, r), gy + (nar ? 1 : 3) + 13 * q.s / q.R, { c: C.GN, s }); sym(x, 'v', N[1], (a[0] + r[0]) / 2, a[1] - (nar ? 15 : 18), { a: 'center', c: C.CY, s });
  }
  /* which way is north, and the boat's heading as it is set now */
  function compass(x, px, py, r, h, known) { line(x, [[px, py + r * 0.55], [px, py - r]], 'rgba(233,238,246,.4)', 1.5, [4, 5]); line(x, [[px - r * 0.55, py], [px + r * 0.8, py]], 'rgba(233,238,246,.4)', 1.5, [4, 5]); txt(x, '[N]', px, py - r - 10, { a: 'center', s: 13, w: 700 }); txt(x, '[E]', px + r * 0.8 + 5, py, { s: 13, w: 700 }); if (known) arrow(x, px, py, px + r * 0.92 * Math.sin(h * D), py - r * 0.92 * Math.cos(h * D), C.YE, 3.6); dot(x, px, py, 3, C.TX); }

  function draw(dt) {
    const { x, W, H, nar } = fit($('view'), 0.7, 1, 560), k0 = kind(), m = J.st === 'aim' ? now() : J.shot, q = J.st === 'aim' ? trip(m) : J.q, z = x.getTransform().a;
    J.clock += dt;
    /* time: the crossing, then any wait for the oven or the confetti, which is cut short */
    if (J.st === 'go') {
      const timer = asks('t'), wait = J.landed >= 0, end0 = timer ? Math.max(q.T, J.set) : q.T; J.t = Math.min(end0, J.t + dt * (wait ? Math.max(J.run, (J.set - q.T) / 1.3) : J.run)); if (!wait && J.t >= q.T) { J.t = timer ? Math.max(q.T, Math.min(J.t, end0)) : q.T; J.landed = J.clock; }
      if (timer && J.pop < 0 && J.t >= J.set) { J.pop = J.clock; Sfx.play(k0 === 'oven' ? 'ding' : 'whump', { k: 0.7 }); }
      if (J.landed < 0) { Sfx.hold('boat', 0.6 + 0.4 * (m.v - 2) / 5, 0.8 + 0.1 * m.v); Sfx.hold('wash', 0.3 + 0.7 * m.v / 7, 0.85 + 0.05 * m.v); }
      if (J.t >= end0) end(); else if (!J.early && J.k && lost()) early();
    } else if (J.st === 'end') J.e += dt;
    const tb = J.st === 'aim' ? 0 : Math.min(J.t, q.T), down = J.landed >= 0, since = down ? J.clock - J.landed : 0;

    /* layout: words on top, the river, then a card at the right (or a strip at the bottom on phones) with the numbers and the buttons */
    const S = nar ? 42 : 44, inset = nar ? 108 : 0, hw = H - S - inset, yT0 = nar ? 58 : clamp(H * 0.17, 74, 92), yB = hw - (nar ? 34 : 56), k1 = (yB - yT0) / m.W, U = nar ? W : W - 246, u = nar ? 0.72 : 1, size = nar ? 0.86 : 1.15;
    const home = k0 === 'launch' ? U - (nar ? 64 : 88) : 'lunch oven jam beat'.includes(k0) ? (nar ? 63 : 74) : k0 === 'dock' ? U * (m.X > 0 ? 0.36 : 0.58) : U * 0.45;
    const bx = m.x0 + q.s * tb, by = q.n * tb; J.ease = J.st === 'aim' ? 0 : Math.min(1, (J.ease || 0) + dt / 0.35); let kf = k1, camT = 0; if (J.st !== 'aim') { /* everything the run can show, framed once at the start */ const R = U - (nar ? 50 : 70), Lf = nar ? 40 : 60, xs = [m.x0, q.x, m.x0 + q.e * q.T, 0, ...(m.docks || []), ...(m.X === undefined ? [] : [m.X]), ...(asks('x') && k0 !== 'launch' ? [+$('gx').value] : [])], lo = Math.min(...xs), hi = Math.max(...xs); kf = Math.min(k1, (R - Lf) / Math.max(hi - lo, 1)); const c0 = hi - (R - home) / kf, c1 = lo - (Lf - home) / kf; camT = c0 > 0 ? Math.min(c0, c1) : c1 < 0 ? c1 : 0; } const ee = J.ease * J.ease * (3 - 2 * J.ease), k = mix(k1, kf, ee); J.cam = mix(0, camT, ee); const cam = J.cam, yT = yB - m.W * k, X = a => home + (a - cam) * k, Y = b => yB - b * k; J.k = k;
    if (J.st === 'aim' && asks('h')) { /* on the bank, at the two sides of the dock where the boat waits. Where he waits too far to the left for that, both on its right side */ const d = nar ? 27 : 40, l = w => home - d - w > -1 && home + d + w < U - 2, w = [172, 112, 88].find(w => (w < 172 || !nar) && (l(w) || home + d + 2 * w + 7 < U - 2)) || 88, y = S + hw - (nar ? 25 : 27), t = X(0); $('gs').classList.toggle('gs-t', w === 88); pick(l(w) ? [[t - d, y, -1], [t + d, y, 1]] : [[t + d, y, 1], [t + d + w + 7, y, 1]], w < 172); } else pick(null);
    if (wc.width !== Math.round(W * z) || wc.height !== Math.round(hw * z)) { wc.width = Math.round(W * z); wc.height = Math.round(hw * z); } const g = wc.getContext('2d'); g.setTransform(z, 0, 0, z, 0, 0); g.clearRect(0, 0, W, hw);
    const drift = J.st === 'aim' ? 0 : m.w * J.t; /* how far the water has moved */
    River.scene(g, { W, yT, yB, foot: hw, k, X, nar, flow: (drift - cam) * k, cur: m.w });

    /* the scale along the far shore, from straight across: every 20 m, or more where the river is drawn small */
    const st = 20 * k >= 52 ? 20 : 40 * k >= 52 ? 40 : 80, ly = nar ? 11 : 31, fs = nar ? 12.5 : 14, endW = nar ? 46 : 58; for (let a = Math.floor((cam - home / k) / 10) * 10; a < cam + (W - home) / k + 10; a += 10) if (10 * k >= 14 || a % 20 === 0) line(g, [[X(a), yT], [X(a), yT - (a % st ? 5 : 10)]], '#241d10', 1.7);
    for (let a = Math.floor((cam - home / k) / st) * st; a < cam + (W - home) / k + st; a += st) { const s = Math.abs(a) + ' m', w = Kit.width(g, s, fs, 800); if (X(a) - w / 2 > endW && X(a) + w / 2 < W - endW) Game.label(g, s, X(a), ly, { s: fs, c: a ? '#fff' : C.YE }); }
    Game.label(g, '← [W]', 6, ly, { a: 'left', s: fs }); Game.label(g, '[E] →', W - 6, ly, { a: 'right', s: fs });

    /* the start, the way straight across, and what stands on the far shore */
    const goalX = k0 === 'launch' ? 0 : m.X, slip = b => mix(-6, 23.5 * size, b / m.W), slot = k0 === 'beat' ? m.docks : goalX === undefined ? [] : [goalX], hit = slot.find(d => Math.abs(d - q.x) <= FAR);
    line(g, [[X(m.x0), yB - 10], [X(m.x0), yT + 4]], 'rgba(255,214,10,.45)', 1.6, [3, 7]); River.dock(g, X(m.x0), yB, nar);
    slot.forEach((d, i) => { farDock(g, X(d), yT, nar); });
    const py = yT - (nar ? 25 : 30), won = J.st === 'end' && J.won, miss = J.st === 'end' && !J.won, hop = won && !reduce ? Math.abs(Math.sin(J.clock * 7)) : 0;
    const walk = J.e / 1.1, step = clamp(walk, 0, 1), ease = step * step * (3 - 2 * step);
    if (k0 === 'lunch' || k0 === 'jam') { const lx = X(+$('gx').value); Drag.lit(g, 'gx', g => picnic(g, lx, py, u, miss ? clamp(J.e - 1, 0, 1) : 0)); if (miss) goose(g, mix(lx + 46 * u, lx + 3 * u, ease), mix(-22, py + 7 * u, ease), u * 1.1, step < 1 ? Math.PI + 0.9 : -0.5 + 0.12 * Math.sin(J.clock * 9), step < 1 ? walk * 4 : 0); }
    if (k0 === 'oven') { const ox = X(q.x) - 6 * u, look = J.pop < 0 ? 'in' : J.st === 'end' ? (J.won ? 'good' : J.set < q.T ? 'burnt' : 'raw') : J.t - J.set > LATE ? 'burnt' : 'good'; oven(g, ox, py, u, look, J.clock); person(g, ox - 31 * u, py + 3 * u, u, 1.4, '#eef2f7', '#5a3620', won, hop); Game.label(g, J.pop < 0 ? f(Math.max(0, (J.st === 'aim' ? +$('gt').value : J.set) - J.t)) + ' s' : 'done', ox + (nar ? 46 : 58), yT + (nar ? 11 : 15), { s: nar ? 14 : 16, c: '#ffd35c' }); }
    if (k0 === 'launch') { cafe(g, X(0) - 76 * u, py + 2 * u, u); person(g, X(0) - 48 * u, py - 11 * u, u, Math.PI, '#3f7d6a', '#2a1a12', won, hop); }
    if (k0 === 'party') { cannon(g, X(0) + 34 * u, py + 8 * u, u); for (const [i, [a, b, c, h]] of [[-34, 6, '#c084fc', '#3a2414'], [-52, -3, '#ff9f43', '#15181f'], [56, 2, '#3ddc84', '#7a4a22']].entries()) person(g, X(0) + a * u, py + b * u, u, Math.PI + (i < 2 ? -0.35 : 0.35), c, h, won, won && !reduce ? Math.abs(Math.sin(J.clock * 7 + i)) : 0); if (J.pop < 0) Game.label(g, f(Math.max(0, (J.st === 'aim' ? +$('gt').value : J.set) - J.t)) + ' s', X(0) + (nar ? 48 : 62), yT + (nar ? 11 : 15), { s: nar ? 14 : 16, c: '#ffd35c' }); }

    /* the log floats with the same water that carries the boat. The wake is made at the propeller and stays in the water too */
    const settle = down && hit !== undefined ? clamp(since / 0.7, 0, 1) : 0, es = settle * settle * (3 - 2 * settle), hx = X(down && hit !== undefined ? mix(bx, hit, es) : bx), hy = Y(by) + slip(by), turn = m.h * D * (1 - es);
    J.coast = down ? J.coast + dt : 0; J.foam = J.st === 'aim' ? 0 : down ? J.foam * Math.exp(-1.7 * dt) : J.foam + (1 - J.foam) * Math.min(1, dt * 5);
    const ago = a => { const s = Math.max(0, tb - a), b = q.n * s; return [X(m.x0 + q.s * s + m.w * (tb - s)), Y(b) + slip(b)]; };
    g.save(); g.beginPath(); g.rect(0, yT, W, yB - yT); g.clip(); River.wake(g, { at: ago, turn: m.h * D, size, v: m.v, k, t: tb, coast: J.coast, show: J.foam }); g.restore();
    River.log(g, X(m.x0 + drift) - (nar ? 71 : 81), Y(0) - (nar ? 23 : 26), nar);
    if (J.st !== 'aim') line(g, [[X(m.x0), Y(0)], [X(bx), hy]], C.GN, 3, [8, 6]); if (J.st !== 'end') J.bok = null; else { /* the displacement triangle, once he has landed: v t along the heading, then the current's w t, closing on the dashed path */
      const onL = J.say && hx + (nar ? 24 : 32) + Kit.width(g, J.say, nar ? 14 : 16, 800) + 34 >= U, t0 = J.bok === false ? 2.35 : 0.4, u2 = clamp((J.e - t0) / 0.7, 0, 1), w2 = clamp((J.e - t0 - 0.35) / 0.6, 0, 1), T0 = q.T, ax = X(m.x0), ay = Y(0), cx2 = X(bx), bx2 = X(bx - m.w * tb), by2 = Y(q.n * tb) + (nar ? 10 : 14), lw = nar ? 3 : 4, ar = (a, b, c, d, col) => arrow(g, a, b, c, d, col, lw); J.avoid = [[ax, ay, bx2, by2], [bx2, by2, cx2, by2], [X(m.x0), Y(0), X(bx), hy]].map(([a, b, c, d]) => [a, b + S, c, d + S]);
      if (u2 > 0) ar(ax, ay, mix(ax, bx2, u2), mix(ay, by2, u2), '#ffd23f'); if (w2 > 0 && Math.abs(cx2 - bx2) > 6) ar(bx2, by2, mix(bx2, cx2, w2), by2, '#5fd0ff');
      const fs = nar ? 12.5 : 14.5; { const mx = (ax + bx2) / 2, my = (ay + by2) / 2, gap = nar ? 10 : 14, room = nar ? 46 : 92; /* two short lines on a phone */ let side = cx2 >= bx2 ? -1 : 1; if (side < 0 && mx - gap - room < 4) side = 1; if (side > 0 && mx + gap + room > U - 4) side = -1; /* on the side of the dashed path, the words stand where the triangle is wide enough, or just past the path */ const wide = cx2 - bx2, in2 = side === (wide < 0 ? -1 : 1), t2 = in2 && Math.abs(wide) * 0.72 > gap + room ? 0.72 : nar && onL ? 0.38 : 0.5, past = in2 && t2 < 0.72 ? wide * t2 : 0; const lx = mix(ax, bx2, t2) + past + side * gap, ly = mix(ay, by2, t2), o = { a: side < 0 ? 'right' : 'left', s: fs, c: '#ffd23f' }; if (u2 >= 1) { if (nar) { Game.label(g, 'boat', lx, ly - 7, o); Game.label(g, 'alone', lx, ly + 8, o); } else Game.label(g, 'boat alone', lx, ly, o); } J.avoid.push([lx, ly + S, lx + side * (room - 6), ly + S]); }
      if (w2 >= 1 && Math.abs(cx2 - bx2) > (nar ? 70 : 80)) Game.label(g, 'current', bx2 + (cx2 - bx2) * (cx2 - bx2 > 180 ? 0.32 : 0.5), by2 + (onL ? (nar ? -10 : -13) : nar ? 15 : 18), { s: fs, c: '#5fd0ff' }); /* above the arrow when his words must stand on the left */ } Drag.lit(g, ['gh', 'boat'], g => River.boat(g, hx, hy, turn, size));
    /* the geese come out of the trees to meet him */
    if (miss && k0 !== 'oven' && k0 !== 'lunch' && k0 !== 'jam' && hit === undefined) { /* beside a dock, they stand on the side away from it */ const off = slot.map(d => (q.x - d) * k).reduce((a, b) => Math.abs(b) < Math.abs(a) ? b : a, 1e9), move = Math.abs(off) < 62 * u ? Math.sign(off || 1) * (62 * u - Math.abs(off)) : 0; for (const [i, [a, b, w0]] of [[-30, 12, 0], [0, 23, 0.14], [30, 13, 0.28]].entries()) { const s = clamp((J.e - w0) / 1.1, 0, 1), e = s * s * (3 - 2 * s), gx = X(bx) + move + mix(a * 2.4, a, e) * u, gy = mix(-24, yT - b * u - 6, e); goose(g, gx, gy, u * 1.1, Math.PI + a * 0.018 + (s === 1 && !reduce ? 0.1 * Math.sin(J.clock * 6 + i * 2) : 0), s < 1 ? J.e * 3.4 + i * 0.3 : 0); } }
    if (k0 === 'beat') slot.forEach((d, i) => Game.label(g, 'ABC'[i], X(d) - (nar ? 15 : 22), yT - (nar ? 26 : 32), { s: nar ? 16 : 20 }));
    if (k0 === 'party' && J.pop >= 0) confetti(g, X(0) + 26 * u, py + 2 * u, u, J.clock - J.pop);
    /* on the south bank: the clock */
    const cap = J.st === 'aim' ? '' : `Time ${f(J.t)} s` + (J.run < 2 ? '' : nar ? ` (${J.run}× speed)` : `, shown ${J.run} times faster`), far = X(m.x0) < U / 2; if (cap) Game.label(g, cap, far ? U - (nar ? 8 : 14) : nar ? 8 : 14, hw - (nar ? 10 : 15), { a: far ? 'right' : 'left', s: nar ? 12.5 : 14, w: 700 });
    x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(wc, 0, Math.round(S * z)); x.restore();
    Drag.show(x, grips(x, X, k, S, py, u, hx, hy, m.h, size));
    if (J.st === 'end' && J.e > 0.35 && J.say) bubble(x, J.say, hx, S + hy, { r: U, avoid: J.avoid }, nar);

    /* the card */
    const c = nar ? { x: 0, y: H - inset, w: W, h: inset } : { x: W - 236, y: S + yT0 + 14, w: 222, h: H - S - yT0 - 28 }; if (nar) { x.fillStyle = '#0c1526'; x.fillRect(c.x, c.y, c.w, c.h); } else Kit.panel(x, c.x, c.y, c.w, c.h);
    const bw = nar ? 128 : c.w - 28, bh = nar ? 92 : 96, bl = nar ? W - bw - 8 : c.x + 14, bt = nar ? c.y + 8 : c.y + c.h - bh - 12, l = c.x + 14, s = nar ? 14 : 15.5, rh = nar ? 25 : 27, y0 = c.y + (nar ? 40 : 46), after = J.st === 'end' || down;
    place(bl, bt, bw, W); const knownH = !asks('h'), hd = dir(m.h);
    if (!nar || !after) { txt(x, 'Given', l, c.y + (nar ? 15 : 18), { s: 13, w: 700, c: C.TM }); txt(x, `river ${m.W} m wide`, l, y0, { s, w: 700 }); sym(x, 'v', N[0], l, y0 + rh, { s, c: C.YE, vec: knownH, tail: ` = ${f(m.v)} m/s` + (knownH ? ' ' + hd : '') }); sym(x, 'v', N[1], l, y0 + 2 * rh, { s, c: C.CY, tail: ` = ${f(m.w)} m/s [E]` }); }
    if (after) { if (nar) triangle(x, { x: 4, y: c.y + 2, w: W - bw - 14, h: c.h - 6 }, m, q, nar); else triangle(x, { x: c.x + 6, y: y0 + 2.6 * rh, w: c.w - 12, h: bt - y0 - 2.6 * rh - 8 }, m, q, nar); }
    else if (!nar) { const top = y0 + (knownH ? 2.6 : 3.75) * rh, room = bt - top - 6, r = Math.min(62, room * 0.4); if (room > 96) { compass(x, c.x + c.w / 2 - 8, top + room * 0.58, r, m.h, true); if (!knownH) txt(x, `heading ${hd}`, l, y0 + 3 * rh, { s, w: 700, c: C.YE }); } }
    if (nar && !after && !knownH) txt(x, `heading ${hd}`, l + 118, c.y + 15, { s: 13, w: 700, c: C.YE });
    Game.banner(x, W, nar, S);

    /* the panel */
    const val = id => { const v = +$(id).value; return String(+v.toFixed(2)); }; $('gxo').textContent = val('gx') + ' m'; $('gho').textContent = val('gh') + '°'; $('gto').textContent = val('gt') + ' s';
    tiles($('gout'), [['River width', unit(m.W, 'm')], ['Boat speed in the water', unit(f(m.v), 'm/s')], ['Current', unit(f(m.w), 'm/s') + ' [E]'], ['Heading', hd]].concat(after ? [['Time to cross', unit(f(q.T), 's')], [GRADE === 11 ? 'Resultant velocity' : 'Velocity seen from shore', unit(f(q.R, 2), 'm/s') + ' <span class="nb">' + dir(Math.atan2(q.s, q.n) / D) + '</span>']] : []));
  }
  /* what can be dragged while he waits: the poutine along the shore, the boat along the other one, or the boat round to its heading, on either side of [N] */
  function grips(x, X, k, S, py, u, hx, hy, h, size) {
    const l = { own: true, off: J.st !== 'aim' }, a = X(+$('gx').value), n = 22 * size, s = Math.sin(h * D), c = Math.cos(h * D), seg = [[hx + n * s, S + hy - n * c], [hx - n * s, S + hy + n * c]], K = kind();
    if (K === 'lunch' || K === 'jam') return [{ ...l, key: 'gx', x: a, y: S + py, box: [a - 19 * u, S + py - 13.5 * u, 38 * u, 27 * u], how: 'ew', set: { gx: p => (p - X(0)) / k } }];
    if (K === 'launch') return [{ ...l, key: 'boat', x: hx, y: S + hy, seg, R: 9 * size, how: 'ew', set: { gx: p => (X(0) - p) / k } }];
    return asks('h') ? [{ ...l, key: 'gh', id: 'gh', seg, R: 9 * size, at: seg[0], how: 'rim', turn: [hx, S + hy, 1], from: h, put: v => { setSide(v < 0 ? -1 : 1); Drag.set('gh', Math.abs(v)); } }] : [];
  }
  /* the buttons lie on the picture: in the card, or in the strip on phones */
  let btns = null; const place = (l, t, w, W) => { const c = $('view'), r = c.clientWidth / W, k = [l, t, w].map(v => Math.round(v * r)).join(); if (btns.k === k) return; btns.k = k; const [a, b, d] = k.split(','); btns.style.left = c.offsetLeft + +a + 'px'; btns.style.top = c.offsetTop + +b + 'px'; btns.style.width = d + 'px'; };

  function setup(grade) {
    GRADE = grade; if (grade === 12) N = ['BW', 'WS', 'BS']; Sfx.use('ding', 'whump', 'cheer', 'quack', 'horn');
    btns = $('gbtn'); document.querySelector('.stage').append(btns);
    const css = document.createElement('style'); css.textContent = '[hidden]{display:none!important}.panel:not(.gm) .sfx{display:flex}.stage #gbtn{position:absolute;z-index:4;display:grid;gap:7px}#gbtn .btn{width:100%;min-height:44px;padding:0 6px;font-size:16px;line-height:1.1;touch-action:manipulation}#gbtn #gnew{min-height:40px;font-size:14.5px;background:#1a2338;color:#e9eef6;border:1px solid #46536f}#gbtn .btn:disabled{opacity:.5}#gs.op-s button{gap:3px;padding:3px 4px;font-size:13px}#gs.op-s button>svg{width:22px;height:22px}#gs.gs-t button{width:88px;padding:3px 5px}#gs.gs-t button>svg{display:none}'; document.head.append(css);
    $('ggo').onclick = go; $('gnew').onclick = () => { if (J.st !== 'go' || J.early) fresh(J.n); }; Levels.choose(n => { Sfx.cut(); fresh(n); }, () => J.n); $('gs').querySelectorAll('button').forEach(b => { b.onclick = () => { if (J.st === 'end' && !J.won) ready(); if (J.st === 'aim') setSide(+b.dataset.v); }; });
    for (const i of ['gx', 'gh', 'gt']) $(i).addEventListener('input', () => { if (J.early || J.st === 'end' && !J.won) ready(); }); /* a new heading takes the boat back to the start */
    if ($('gs').closest('#gsc')) { const t = $('gsc').querySelector('label'); $('gs').removeAttribute('aria-labelledby'); $('gs').setAttribute('aria-label', 'Turn the boat from [N] toward'); }
    pick = OnPic('gs', 'view', { [-1]: TURN(-1), 1: TURN(1) }); $('gsc').remove();
    fresh(0); Game.setup({ canvas: 'view', aria: 'The Ottawa River from above. Mr. Li’s motorboat waits at the south dock, the current flows east, and the goal is on the far shore.', draw, leave() { pick(null); Sfx.cut(); if (J.st === 'go') ready(); } });
  }
  return { setup, J, trip, headings, judge, deal: (g, k) => { GRADE = g; return deal(k); }, now, PLAN };
})();
