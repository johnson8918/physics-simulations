/* Roller coaster energy, Simulation tab: "Race A to B" (Johnson, Dec 27). Four cars leave A at rest together and run to the same B on four tracks.
   The tracks are one family of curves, y = A − p x + q x², with p the slope at A and q set so that the curve ends at B: a straight line, steep first,
   gentle first (the same curve as steep first, turned half round, so equally long) and one that goes under the ground.
   A car is a point on its track. Along the track: dv/dt = g sin(slope) − μN/m, N/m = g cos(slope) + v² × curvature, solved with small steps (RK4) before the race.
   Race.solve(p, mu) gives { t, v, L, low, minN, at(t) }. window.Race.test for the tests. */
window.Race = (() => {
  const g = 9.81, L = 50, D = 25, A = 27.5, B = A - D, MU = 0.12, TAU = Math.PI * 2;
  const T = [{ p: 0.5, name: 'Straight', say: 'straight line', c: '#f2f5fb', k: '#0b1020' }, { p: 0.8, name: 'Steep first', say: 'steep first', c: '#ffc23d', k: '#0b1020' }, { p: 0.2, name: 'Gentle first', say: 'gentle first', c: '#3a93f5', k: '#fff' }, { p: 2, name: 'Underground', say: 'goes underground', c: '#c4347f', k: '#fff' }];
  const Q = p => (p * L - D) / L / L, high = (p, x) => A - p * x + Q(p) * x * x, slope = (p, x) => 2 * Q(p) * x - p;
  /* the whole run of one car: x and v every 1/200 s, and the time and the speed at B */
  function solve(p, mu, n = 5) {
    const q = Q(p), h = 1 / 200 / n, xs = [0], vs = [0]; let x = 0, v = 0, t = 0, minN = Infinity;
    const f = (x, v) => { const s = p - 2 * q * x, c = 1 / Math.hypot(1, s), N = g * c + v * v * 2 * q * c * c * c; if (N < minN) minN = N; return [v * c, g * s * c - mu * Math.abs(N)]; };
    for (let i = 1; i < 2e6; i++) {
      const a = f(x, v), b = f(x + a[0] * h / 2, v + a[1] * h / 2), c = f(x + b[0] * h / 2, v + b[1] * h / 2), d = f(x + c[0] * h, v + c[1] * h), X = x + h / 6 * (a[0] + 2 * b[0] + 2 * c[0] + d[0]), V = v + h / 6 * (a[1] + 2 * b[1] + 2 * c[1] + d[1]);
      if (V <= 0) return { t: Infinity, v: 0, x };
      if (X >= L) { const u = (L - x) / (X - x); t = (i - 1 + u) * h; v += u * (V - v); break; } x = X; v = V; if (i % n === 0) { xs.push(x); vs.push(v); }
    }
    xs.push(L); vs.push(v); const m = xs.length - 1, t0 = (m - 1) / 200;
    return { t, v, minN, at(z) { if (z >= t) return [L, v]; const i = Math.min(m - 1, Math.floor(z * 200)), u = i === m - 1 ? (z - t0) / (t - t0) : z * 200 - i; return [xs[i] + (xs[i + 1] - xs[i]) * u, vs[i] + (vs[i + 1] - vs[i]) * u]; } };
  }
  /* each car has its own rolling sound: the recording of the ride, begun a quarter further on for each car so that the four don't add up in step. It follows that car's speed, and the four together are about as loud as the single ride */
  const FX = typeof Sfx !== 'undefined' && Sfx.bank.roll ? Sfx : null, ROLL = T.map((q, i) => 'race' + (i + 1));
  if (FX) ROLL.forEach((n, i) => { const b = FX.bank.roll; FX.bank[n] = { ...b, of: 'roll', make(o, ...z) { b.make(o, ...z); const c = o.slice(), k = Math.round(i / 4 * o.length); for (let j = 0; j < o.length; j++) o[j] = c[(j + k) % o.length]; } }; });
  const $ = id => document.getElementById(id), R = { on: false, st: 'set', t: 0, rough: false, pick: [-1, -1] }; let runs = {}, ui = null;
  const now = () => runs[R.rough] || (runs[R.rough] = T.map(q => solve(q.p, R.rough ? MU : 0)));
  const order = () => [0, 1, 2, 3].sort((a, b) => now()[a].t - now()[b].t), NTH = ['1st', '2nd', '3rd', '4th'];
  /* 0 to 3 for a track, 4 for all the same */
  const answers = () => { const r = now(), v = r.map(q => +q.v.toFixed(1)), t = r.map(q => +q.t.toFixed(2)), top = Math.max(...v), low = Math.min(...t); return [t.filter(z => z === low).length > 1 ? 4 : t.indexOf(low), v.filter(z => z === top).length > 1 ? 4 : v.indexOf(top)]; };

  /* ---------- the controls ---------- */
  const mark = () => {
    const end = R.st === 'end', a = end ? answers() : [], r = now();
    ui.q.forEach((s, i) => s.querySelectorAll('button').forEach((b, k) => { b.setAttribute('aria-pressed', R.pick[i] === k); b.disabled = R.st === 'run'; b.classList.toggle('ok', end && a[i] === k); b.classList.toggle('no', end && R.pick[i] === k && a[i] !== k); }));
    ui.fr.forEach((b, i) => { b.setAttribute('aria-pressed', R.rough === !!i); b.disabled = R.st === 'run'; });
    ui.out.forEach((p, i) => { p.hidden = !end; if (end) p.innerHTML = (R.pick[i] < 0 ? '' : R.pick[i] === a[i] ? '<b>Yes.</b> ' : '<b>Not this time.</b> ') + (i ? (a[1] === 4 ? `All four reach B at ${r[0].v.toFixed(1)} m/s.` : `Car ${a[1] + 1} is moving fastest at B.`) : `Car ${a[0] + 1} gets to B first, then ${order().slice(1, 3).map(k => k + 1).join(', ')} and ${order()[3] + 1}.`); });
  };
  const reset = clear => { R.st = 'set'; R.t = 0; if (clear) R.pick = [-1, -1]; if (FX) FX.cut(); mark(); };
  const go = () => { if (R.st === 'run') return; R.t = 0; R.st = 'run'; mark(); };
  function setup() {
    ui = { q: ['rq1', 'rq2'].map($), out: ['ra1', 'ra2'].map($), fr: ['rf0', 'rf1'].map($) };
    ui.q.forEach((s, i) => { s.innerHTML = T.map((q, k) => `<button aria-label="Car ${k + 1}, ${q.say}"><i class="rc" style="background:${q.c};color:${q.k}">${k + 1}</i></button>`).join('') + `<button>${i ? 'All the same' : 'A tie'}</button>`; s.querySelectorAll('button').forEach((b, k) => { b.onclick = () => { if (R.st === 'end') reset(false); R.pick[i] = k; mark(); }; }); });
    ui.fr.forEach((b, i) => { b.onclick = () => { if (R.rough === !!i) return; R.rough = !!i; reset(true); }; }); mark();
  }
  const show = on => { if (!ui) setup(); R.on = on; reset(true); };

  /* ---------- the picture. o: { x, W, H, dt, txt, sheet } ---------- */
  function draw(o) {
    const { x, W, H, dt, txt } = o, nar = W < 600, r = now(), bh = nar ? 112 : 0, cw = nar ? 17 : 27, ch = nar ? 9 : 13, left = nar ? 32 : 46, deck = 4 * (cw + (nar ? 3 : 5)) + (nar ? 8 : 14), low = Math.min(...T.map(q => Q(q.p) > 0 && q.p / 2 / Q(q.p) < L ? high(q.p, q.p / 2 / Q(q.p)) : B));
    const s = Math.min((W - left - deck - 6) / (L + 4), (H - bh - (nar ? 72 : 88)) / (A - low)), g0 = H - bh - (nar ? 26 : 38) + low * s, X = m => left + (m + 4) * s, Y = m => g0 - m * s;
    if (R.st === 'run') { R.t += dt * ($('rs').checked ? 0.35 : 1); if (R.t > Math.max(...r.map(q => q.t)) + 1.1) { R.st = 'end'; if (FX) FX.cut(); mark(); } }
    /* the park at night, without its rides, and the ground cut open */
    Scenery.Park.back(x, { W, H: H - bh + 4, s, nar: false, X: m => X(m) - 9999, Y }, 'race' + nar);
    for (let h = 0; h <= 30; h += 10) { x.strokeStyle = 'rgba(225,236,250,.17)'; x.lineWidth = 1; x.beginPath(); x.moveTo(left, Math.round(Y(h)) + 0.5); x.lineTo(W, Math.round(Y(h)) + 0.5); if (h) x.stroke(); }
    const gy = g0 + (nar ? 4 : 6); x.fillStyle = '#3a2d2e'; x.fillRect(0, gy, W, H - bh - gy); x.fillStyle = '#4b3b39'; for (let i = 0; i < W / 26; i++) { const a = (i * 97.3) % W, b = gy + 8 + (i * i * 7.3 + i * 3.1) % Math.max(8, H - bh - gy - 14); x.beginPath(); x.ellipse(a, b, 2.5 + i % 3, 1.8, 0, 0, TAU); x.fill(); }
    const path = (p, a = 0, b = L, up = 0) => { x.beginPath(); for (let i = 0; i <= 160; i++) { const m = a + (b - a) * i / 160, q = slope(p, m), k = up / Math.hypot(1, q); x[i ? 'lineTo' : 'moveTo'](X(m) - q * k * -1 * 1, Y(high(p, m)) - k); } };
    /* the tunnel, as wide as a car needs */
    const u = T[3].p, disc = Math.sqrt(u * u - 4 * Q(u) * A), x0 = (u - disc) / 2 / Q(u), x1 = Math.min(L, (u + disc) / 2 / Q(u)); x.save(); x.beginPath(); x.rect(0, g0 + 0.5, W, H - bh - g0); x.clip(); x.lineCap = 'butt'; x.lineJoin = 'round'; for (const [col, w] of [['#7d6659', ch * 2 + 9], ['#14111b', ch * 2 + 5]]) { path(u, x0 - 2, x1 + 1, ch * 0.75); x.strokeStyle = col; x.lineWidth = w; x.stroke(); } x.restore();
    /* A: a platform on a steel tower. B: a deck where the cars brake, after the finish */
    const post = (a, y) => { x.strokeStyle = '#5b7099'; x.lineWidth = nar ? 1.6 : 2.6; x.beginPath(); x.moveTo(a, y); x.lineTo(a, g0); x.stroke(); }, ax = [X(-3.6), X(-0.6)]; ax.forEach(a => post(a, Y(A))); x.lineWidth = nar ? 0.9 : 1.4; x.beginPath(); for (let i = 0, n = 7; i < n; i++) { const y = Y(A * (1 - i / n)), z = Y(A * (1 - (i + 1) / n)); x.moveTo(ax[i % 2], y); x.lineTo(ax[1 - i % 2], z); } x.stroke();
    const slab = (a, b, y) => { x.strokeStyle = '#142030'; x.lineWidth = nar ? 6 : 9; x.lineCap = 'butt'; x.beginPath(); x.moveTo(a, y); x.lineTo(b, y); x.stroke(); x.strokeStyle = '#b9c6da'; x.lineWidth = nar ? 3.4 : 5.4; x.beginPath(); x.moveTo(a + 1, y); x.lineTo(b - 1, y); x.stroke(); }, bx = X(L), be = bx + deck; for (const a of [bx + 6, be - 6]) post(a, Y(B)); slab(X(-4), X(0), Y(A)); slab(bx, be, Y(B));
    /* the four tracks, each with its number */
    x.lineCap = 'round'; for (const i of [2, 0, 1, 3]) for (const [col, w] of [['#101a2c', nar ? 5.4 : 8], [T[i].c, nar ? 2.8 : 4.4]]) { path(T[i].p); x.strokeStyle = col; x.lineWidth = w; x.stroke(); }
    const badge = (i, a, b, q) => { x.beginPath(); x.arc(a, b, q, 0, TAU); x.fillStyle = T[i].c; x.fill(); x.strokeStyle = '#101a2c'; x.lineWidth = 1.6; x.stroke(); txt(x, i + 1, a, b + 0.5, { a: 'center', s: q * 1.35, w: 800, c: T[i].k }); };
    [[0, 27], [1, 27], [2, 27], [3, 27]].forEach(([i, m]) => badge(i, X(m), Y(high(T[i].p, m)), nar ? 7.5 : 11));
    for (const [t, a, b] of [['A', X(0), Y(A)], ['B', bx, Y(B)]]) { x.strokeStyle = '#e9eef6'; x.lineWidth = nar ? 1.4 : 2; const up = t === 'B', q = up ? a : (ax[0] + ax[1]) / 2, y1 = up ? b - (nar ? 36 : 56) : b + (nar ? 16 : 23); if (up) { x.beginPath(); x.moveTo(a, b); x.lineTo(a, y1); x.stroke(); } /* A hangs on the start tower, where the top of the picture cannot cut it off */ x.fillStyle = '#ffd60a'; x.beginPath(); x.arc(q, y1, nar ? 8 : 11, 0, TAU); x.fill(); if (!up) { x.strokeStyle = '#101a2c'; x.lineWidth = 1.6; x.stroke(); } txt(x, t, q, y1 + 0.5, { a: 'center', s: nar ? 12 : 16, w: 800, c: '#0b1020' }); }
    for (let h = 0; h <= 30; h += 10) txt(x, h + ' m', left - 6, Y(h), { a: 'right', s: nar ? 11 : 12.5, c: '#c6d4e6' });
    /* the cars. The last to arrive stops first on the deck, so that they stand in the order in which they came.
       Before the start they stand side by side at A, seen a little from above */
    const place = order(), wait = 1 - Math.min(1, (R.st === 'set' ? 0 : R.t) / 0.35), roll = (i, v) => { if (FX && R.st === 'run' && dt && v > 0.3) FX.hold(ROLL[i], v / 48, 0.45 + v / 22); }, car = (i, a, b, ang) => { x.save(); x.translate(a, b); x.rotate(-ang); const w = nar ? 2.2 : 3.4; x.fillStyle = '#dbe6f4'; x.strokeStyle = '#101a2c'; for (const k of [-0.3, 0.3]) { x.beginPath(); x.arc(k * cw, -w - 1, w, 0, TAU); x.lineWidth = 1.2; x.fill(); x.stroke(); } x.beginPath(); x.roundRect(-cw / 2, -ch - w - 2, cw, ch, nar ? 3 : 4); x.fillStyle = T[i].c; x.fill(); x.lineWidth = nar ? 1.2 : 1.7; x.stroke(); x.translate(0, -w - 2 - ch / 2 + 0.5); x.rotate(ang); txt(x, i + 1, 0, 0, { a: 'center', s: nar ? 9.5 : 12.5, w: 800, c: T[i].k }); x.restore(); };
    const z = R.st === 'set' ? 0 : R.t; (wait ? [3, 2, 1, 0] : [...place].reverse()).forEach(i => { const q = r[i]; if (z < q.t) { const [m, v] = q.at(z), k = wait * i * (nar ? 3 : 4.5); car(i, X(m) - k, Y(high(T[i].p, m)) - k, Math.atan(slope(T[i].p, m)) * (1 - wait)); roll(i, v); } else { const d = (deck - cw / 2 - 4 - place.indexOf(i) * (cw + (nar ? 3 : 5))) / s, a = q.v * q.v / 2 / d, t = Math.min(z - q.t, q.v / a), k = Math.min(1, (q.v * t - a * t * t / 2) * s / cw); car(i, bx + (q.v * t - a * t * t / 2) * s, Y(B), Math.atan(slope(T[i].p, L)) * (1 - k)); roll(i, q.v - a * t); /* it brakes on the deck, and is silent once it stands */ } });
    /* words: what is going on, the clock, and a line for each car */
    const all = r.every(q => z >= q.t), wx = X(0) + (nar ? 15 : 30); txt(x, R.st === 'set' ? 'Ready: press Go' : all ? 'All four have reached B' : 'Racing', wx, nar ? 14 : 22, { s: nar ? 12.5 : 14, w: 700, h: 1 }); txt(x, 't = ' + Math.min(z, Math.max(...r.map(q => q.t))).toFixed(2) + ' s', wx, nar ? 32 : 44, { s: nar ? 14 : 17, w: 800, h: 1 }); txt(x, R.rough ? 'with friction' : 'no friction', wx + (nar ? 82 : 108), nar ? 32 : 45, { s: nar ? 12 : 13, c: '#c6d4e6', h: 1 });
    const pw = nar ? W : 336, ph = nar ? bh : 128, px = nar ? 0 : W - pw - 14, py = nar ? H - bh : 14; x.fillStyle = nar ? '#0b1322' : 'rgba(10,14,24,.85)'; if (nar) x.fillRect(px, py, pw, ph + 1); else { x.beginPath(); x.roundRect(px, py, pw, ph, 12); x.fill(); }
    const cn = px + pw - (nar ? 14 : 16), ct = cn - (nar ? 38 : 40), cv = ct - (nar ? 72 : 78), hy = py + (nar ? 13 : 16), rh = (ph - (nar ? 24 : 32)) / 4; txt(x, all ? 'speed at B' : 'speed', cv, hy, { a: 'right', s: 12, c: '#93a0b4' }); txt(x, 'time to B', ct, hy, { a: 'right', s: 12, c: '#93a0b4' });
    T.forEach((q, i) => { const y = hy + (nar ? 9 : 11) + rh * (i + 0.5), end = z >= r[i].t; badge(i, px + 22, y, nar ? 8 : 9.5); txt(x, q.name, px + 40, y, { s: nar ? 13 : 14, w: 650 }); txt(x, r[i].at(z)[1].toFixed(1) + ' m/s', cv, y, { a: 'right', s: nar ? 13 : 14, w: 700 }); txt(x, end ? r[i].t.toFixed(2) + ' s' : '–', ct, y, { a: 'right', s: nar ? 13 : 14, w: 800, c: end ? '#ffd60a' : '#6d7b92' }); if (end) txt(x, NTH[place.indexOf(i)], cn, y, { a: 'right', s: nar ? 12 : 13, w: 700, c: '#c6d4e6' }); });
  }
  return { R, show, go, reset: () => reset(true), draw, solve, test: { T, L, D, A, B, MU, high, slope, now, order, answers } };
})();
