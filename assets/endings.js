/* The silly endings of the games that count lives, balls or tries, for the moment the last one is gone. Load after kit.js and sound.js (and game.js, where the page has it), before the game.
   They only draw. The round is already over and counted when one starts, the button already says what comes next, and pressing it at any moment starts the next round and ends the ending.
   u is always the time in seconds since the last life was lost. With reduced motion, only the last picture is shown: Ends.time gives a time after the end.
   One part for each game: Ends.golf, hoops, guitar, castle, ears, goat, museum and pizza. README.md in life-endings tells their stories. */
window.Ends = (() => {
  const TAU = Math.PI * 2, INK = '#14202e', { clamp, mix } = Kit, soft = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); }, at = (u, a, b) => clamp((u - a) / (b - a), 0, 1);
  /* up fast, a little too far, and back */
  const spring = v => v <= 0 ? 0 : v >= 1 ? 1 : 1 - Math.exp(-6 * v) * Math.cos(v * 11);
  const E = { soft, at, spring, INK };
  /* seconds since key became true. Call it every frame */
  /* for Over.end (over.js): true once the ending with this name has played, or if it never began (a slider cut the last shot short) */
  E.after = (key, begin = 4) => t => clocks[key] ? clocks[key] > E[key].long + 0.4 : t > begin;
  const clocks = E.clocks = {}; E.time = (key, on, dt) => { if (!on) { clocks[key] = 0; return 0; } return clocks[key] = Kit.reduce ? 60 : (clocks[key] || 0) + Math.max(dt, 1e-4); };
  const seq = (x, q, close) => { x.beginPath(); q.forEach((p, i) => i ? p.length === 6 ? x.bezierCurveTo(...p) : p.length === 4 ? x.quadraticCurveTo(...p) : x.lineTo(...p) : x.moveTo(...p)); if (close) x.closePath(); };
  const shape = (x, q, c, w = 1.6, e = INK) => { seq(x, q, true); x.lineJoin = 'round'; if (c) { x.fillStyle = c; x.fill(); } if (w) { x.strokeStyle = e; x.lineWidth = w; x.stroke(); } };
  const pen = (x, q, c, w, e = 0) => { seq(x, q); x.lineCap = x.lineJoin = 'round'; if (e) { x.strokeStyle = INK; x.lineWidth = w + e; x.stroke(); } x.strokeStyle = c; x.lineWidth = w; x.stroke(); };
  const oval = (x, a, b, r, s, c, w = 1.6, turn = 0, e = INK) => { x.beginPath(); x.ellipse(a, b, Math.max(0, r), Math.max(0, s), turn, 0, TAU); if (c) { x.fillStyle = c; x.fill(); } if (w) { x.strokeStyle = e; x.lineWidth = w; x.stroke(); } };
  const puff = (x, a, b, r, v, c = '#dfe8f4') => { if (v <= 0 || v >= 1) return; x.save(); x.globalAlpha *= 0.8 * (1 - v); oval(x, a, b, r * (0.5 + 0.8 * v), r * (0.5 + 0.8 * v), c, 0); x.restore(); };
  Object.assign(E, { seq, shape, pen, oval, puff });

  /* ---- the sounds that only these endings need. o: the samples, R: how many a second, k: how hard, n: noise from -1 to 1 */
  const sfx = (() => { try { return Sfx.bank ? Sfx : null; } catch (e) { return null; } })();
  E.play = (n, q) => { if (sfx) sfx.play(n, q); }; E.soon = (id, n, wait, q) => { if (sfx) sfx.soon('end-' + id, n, wait, q); }; E.use = (...n) => { if (sfx) sfx.use(...n); };
  if (sfx) {
    const B = sfx.bank, ring = (o, R, at, f0, f1, d, a, wob = 0) => { let w = 0; for (let i = Math.round(at * R), t = 0; i < o.length && t < 7 * d; i++, t += 1 / R) { w += TAU * (f1 + (f0 - f1) * Math.exp(-t / d)) * (1 + wob * Math.sin(TAU * 17 * t) * Math.exp(-t / 0.3)) / R; o[i] += a * Math.min(1, t / 0.0015) * Math.exp(-t / d) * Math.sin(w); } };
    /* a cork: something popping out of a tight hole */
    B.endpop = { s: 0.22, top: 0.34, soft: 0.6, make(o, R, k, n) { ring(o, R, 0, 340, 980, 0.028, 1); for (let i = 0; i < 0.012 * R; i++) o[i] += 0.5 * n() * (1 - i / 0.012 / R); } };
    /* air leaving a ball through a small tear: the edges flap, slower and slower, with the air hissing over them. As long as the flight in Ends.hoops */
    B.endpfft = { s: 2.15, one: 1, top: 0.24, soft: 0.8, make(o, R, k, n) { let p = 0, y1 = 0, y2 = 0, h = 0; for (let i = 0; i < o.length; i++) { const t = i / R, u = t / 2.1, f = (170 - 105 * u) * (1 + 0.16 * Math.sin(TAU * 5.3 * t) + 0.05 * n()), a = Math.min(1, t / 0.03) * (u < 0.82 ? 1 - 0.35 * u : Math.max(0, (1 - u) / 0.18) * 0.7); p = (p + f / R) % 1; const open = p < 0.38 ? Math.sin(p / 0.38 * Math.PI) : 0, src = open * (0.55 + 0.75 * n()), F = 760 + 260 * Math.sin(TAU * 5.3 * t + 1), r = Math.exp(-Math.PI * 420 / R), y = (1 - r) * src + 2 * r * Math.cos(TAU * F / R) * y1 - r * r * y2; y2 = y1; y1 = y; h += 0.35 * (n() - h); o[i] = a * (y + 0.05 * h * (0.4 + open)); } } };
    /* a guitar string letting go: a hard snap, then the loose wire ringing as it coils up */
    B.endtwang = { s: 1.1, top: 0.36, soft: 0.6, make(o, R, k, n) { for (let i = 0; i < 0.009 * R; i++) o[i] += 0.9 * n() * (1 - i / 0.009 / R); for (const [m, a] of [[1, 1], [2.01, 0.6], [3.03, 0.42], [4.07, 0.26], [5.1, 0.15]]) ring(o, R, 0.004, 392 * m, 150 * m, 0.2 / m ** 0.5, 0.5 * a, 0.05); } };
    /* a cannon with something in its throat: a short burst of low air */
    B.endcough = { s: 0.5, top: 0.34, soft: 0.6, make(o, R, k, n) { let a = 0, b = 0, w = 0; for (let i = 0; i < o.length; i++) { const t = i / R, g = Math.min(1, t / 0.012) * (Math.exp(-t / 0.05) + 0.5 * Math.exp(-(((t - 0.11) / 0.05) ** 2))) * Math.min(1, (0.5 - t) / 0.1); a += 0.13 * (n() - a); b += 0.3 * (a - b); w += TAU * (70 + 90 * Math.exp(-t / 0.05)) / R; o[i] = g * (2.6 * b + 0.45 * Math.sin(w)); } } };
    /* a small foot on a hard floor */
    B.endstep = { s: 0.07, top: 0.16, soft: 0.6, make(o, R, k, n) { let w = 0, a = 0; for (let i = 0; i < o.length; i++) { const t = i / R; w += TAU * (240 + 260 * Math.exp(-t / 0.006)) / R; a += 0.4 * (n() - a); o[i] = Math.min(1, t / 0.001) * Math.exp(-t / 0.012) * (0.8 * Math.sin(w) + 0.4 * a); } } };
    /* a coil springing back and forth */
    B.endboing = { s: 0.9, top: 0.26, soft: 0.7, make(o, R) { let w = 0; for (let i = 0; i < o.length; i++) { const t = i / R, f = 210 + 170 * t + 70 * Math.sin(TAU * 11 * t) * Math.exp(-t / 0.4); w += TAU * f / R; o[i] = Math.min(1, t / 0.004) * Math.exp(-t / 0.24) * (Math.sin(w) + 0.45 * Math.sin(2 * w) + 0.25 * Math.sin(3 * w)); } } };
  }

  /* ================ Golf: a gopher digs itself out beside the hole, wags a finger, lifts the flag out and takes it down its burrow, and a sign comes up ================ */
  /* From back to front, in every frame: the burrow's mound and its dark opening, then whatever stands in the opening (the gopher, later the sign), which the front lip hides from below;
     the flagstick, first in its cup beside the mound, later in front of the gopher; the arm and the paw that hold the stick; loose earth. w: { px, py: the middle of the cup on the grass line, k: size (the gopher is about a third as tall as the golfer, so the stick is a heavy thing for it), slope: tan of the hill, hw: half the cup's width, deep: the cup's depth, tall: the stick's length } */
  E.golf = (() => {
    const UP = 0.75, GRAB = 1.35, NO = 1.65, LIFT = 2.7, OVER = 3.2, DOWN = 3.55, GONE = 4, SIGN = 4.15, TURN = 4.4, HOLD = 2.6, RX = 10.6, RY = 2.5, LIP = -5;
    const place = w => { const b = Math.atan(w.slope), d = w.hw + 2 + 14 * w.k; return { b, x: w.px - d * Math.cos(b), y: w.py + d * Math.sin(b), d }; };
    const out = u => u < DOWN ? spring(at(u, UP, UP + 0.6)) : 1; /* how far the gopher is up */
    const sunk = u => soft(at(u, DOWN, GONE)) ** 1.2; /* and how far it has gone down again, with the flag */
    /* the stick's way: straight up out of the cup, across to the gopher, and down */
    const way = (u, w) => { const c = place(w), up = soft(at(u, LIFT, OVER)), on = soft(at(u, OVER, DOWN)); return [mix(0, c.x + HOLD * w.k - w.px, on), -up * (w.deep + 9 * w.k) + (c.y - w.py) * on * 0.5 + sunk(u) * (w.tall + w.deep + 12 * w.k)]; };
    const furl = u => mix(1, 0.11, soft(at(u, OVER - 0.1, DOWN)));
    function sounds(u) { for (const [i, t] of [0.1, 0.36, 0.58].entries()) E.soon('dig' + i, 'turf', t - u, { k: 0.3 + 0.15 * i, rate: 0.7 }); E.soon('pop', 'endpop', UP + 0.03 - u); E.soon('lift', 'endpop', LIFT + 0.08 - u, { rate: 1.35, gain: 0.6 }); E.soon('gone', 'endpop', GONE - 0.08 - u, { rate: 0.62 }); E.soon('sign', 'knock', TURN + 0.1 - u, { k: 0.6, rate: 1.5 }); }
    /* the gopher from the front, its feet at (0, 4). look: -1 to 1 */
    function gopher(x, k, look, frown, [F, L, D] = ['#b5773f', '#eac79a', '#8a5529']) {
      const w = 1.7 / k;
      shape(x, [[-9, 14], [-9.6, -4, -8.5, -14], [-5, -18, 0, -18], [5, -18, 8.5, -14], [9.6, -4, 9, 14]], F, w); shape(x, [[-5, 14], [-6, -4, -4, -12], [0, -14.4, 4, -12], [6, -4, 5, 14]], L, 0);
      for (const s of [-1, 1]) { oval(x, s * 7.4, -29.4, 3, 3, F, w); oval(x, s * 7.4, -29.2, 1.5, 1.5, '#e79a8c', 0); }
      shape(x, [[-10, -20], [-10.6, -31.6, 0, -31.8], [10.6, -31.6, 10, -20], [9.6, -12.6, 0, -12.6], [-9.6, -12.6, -10, -20]], F, w); const g = look * 2.1;
      oval(x, g, -17.6, 6.7, 4.7, L, 0);
      for (const s of [-1, 1]) { oval(x, g + s * 4.1, -24.4, 2.7, 3.1, '#fff', w * 0.7); oval(x, g + s * 4.1 + look * 1.2, -24.1, 1.3, 1.6, INK, 0); pen(x, [[g + s * 6.7, -28.4 - frown * 0.4], [g + s * 2, -28.6 + frown * 1.7]], D, 1.5); }
      shape(x, [[g - 1.8, -16.6], [g + 1.8, -16.6], [g + 1.7, -12.5], [g - 1.7, -12.5]], '#fff', w * 0.7); pen(x, [[g, -16.4], [g, -12.8]], '#9aa7ba', 0.6); pen(x, [[g - 4, -17.2], [g, -15.5, g + 4, -17.2]], INK, 1); oval(x, g, -20, 2, 1.45, INK, 0);
    }
    /* an arm from the shoulder on side s to a paw at (a, b). finger: a raised finger instead of a closed paw */
    const arm = (x, k, s, a, b, finger) => { const S = [s * 7.6, -11], w = 1.7 / k, m = [mix(S[0], a, 0.5) + (finger ? s * 3.4 : 0), mix(S[1], b, 0.5) + 2.6]; pen(x, [S, [...m, a, b]], '#b5773f', 4.4, 2 * w); if (finger) pen(x, [[a, b - 1], [a + finger * 1.2, b - 6]], '#8a5529', 1.7, 2 * w); oval(x, a, b, 2.9, 2.7, '#8a5529', w); if (!finger) for (const d of [-1.1, 0.2, 1.5]) pen(x, [[a - 1.6, b + d], [a + 1.4, b + d]], '#5d3718', 0.6); };
    /* what stands in the burrow shows above the front edge of its opening */
    function hole(x, c, k) { x.save(); x.translate(c.x, c.y); x.rotate(-c.b); x.beginPath(); x.moveTo(-300, LIP * k); x.lineTo(-RX * k, LIP * k); x.ellipse(0, LIP * k, RX * k, RY * k, 0, Math.PI, 0, true); x.lineTo(300, LIP * k); x.lineTo(300, -600); x.lineTo(-300, -600); x.closePath(); x.clip(); x.rotate(c.b); }
    const body = (x, u, w, c, draw) => { const look = u < 1.0 ? 0 : u < NO ? -soft(at(u, 1.0, 1.15)) : u < LIFT ? -0.25 + 0.75 * Math.sin((u - NO) / (LIFT - NO) * TAU * 2) : u < DOWN ? 0.5 : 0; x.translate(0, w.k * (4 + 40 * (1 - out(u)) + 66 * sunk(u))); x.scale(w.k, w.k); draw(look); };
    function back(x, u, w) {
      if (u <= 0) return; sounds(u); const c = place(w), k = w.k, m = soft(at(u, 0.05, UP)), jig = u < UP ? Math.sin(u * 46) * 0.8 * m : 0, open = soft(at(u, UP - 0.03, UP + 0.05)); if (m < 0.12) return;
      x.save(); x.translate(c.x, c.y); x.rotate(-c.b); x.scale(k, k); shape(x, [[-15.5 * m, 1.6], [-13 * m, -3.6 * m + jig, -10.8 * m, LIP * m + jig], [-5 * m, (LIP - 3.4 * (1 - open)) * m - jig, 0, (LIP - 3.4 * (1 - open)) * m], [5 * m, (LIP - 3.4 * (1 - open)) * m + jig, 10.8 * m, LIP * m - jig], [13 * m, -3.6 * m - jig, 15.5 * m, 1.6], [0, 3, -15.5 * m, 1.6]], '#7a5433', 1.7 / k);
      if (open) { oval(x, 0, LIP, RX * open, RY * open, '#1d130c', 1.4 / k); x.save(); x.beginPath(); x.ellipse(0, LIP, RX * open, RY * open, 0, 0, TAU); x.clip(); oval(x, 0, LIP - 2.2, RX, RY * 0.9, '#4a321f', 0); x.restore(); }
      for (const [a, b] of [[-11.4, -1.4], [-6.4, 0.3], [-1.2, -0.7], [4.6, 0.5], [9.6, -1.2]]) oval(x, a * m, b * m, 1.15, 0.8, '#a97c50', 0); x.restore();
      if (u > UP && u < GONE) { hole(x, c, k); body(x, u, w, c, look => { gopher(x, k, look, soft(at(u, NO, NO + 0.15))); }); x.restore(); }
      const s = spring(at(u, SIGN, SIGN + 0.4)); if (s > 0) sign(x, u, s, c, k);
    }
    /* the sign comes up edge on, so that it fits through the opening, and then swings round to face us */
    function sign(x, u, s, c, k) {
      const t = at(u, TURN, TURN + 0.45), face = Math.max(0.09, t >= 1 ? 1 : Math.abs(Math.cos((1 - soft(t)) * Math.PI * 1.5))), S = Math.max(10.5, 10.3 * k), w = Kit.width(x, 'CLOSED', S, 900) + 10, top = -Math.max(29 * k, 18); hole(x, c, k); x.translate(0, (52 * k + 12) * (1 - s)); x.rotate(-0.05 * t + 0.1 * Math.exp(-5 * Math.max(0, u - TURN - 0.3)) * Math.sin((u - TURN) * 17) * (t >= 0.7 ? 1 : 0)); pen(x, [[0, 8 * k], [0, top + 4]], '#a8743f', Math.min(4, 5 * k), 2.6);
      x.translate(0, top); x.scale(face, 1); Kit.rr(x, -w / 2, -S - 3, w, S + 7, 3); x.fillStyle = face < 0.3 ? '#cf9d58' : '#f0c987'; x.fill(); x.strokeStyle = INK; x.lineWidth = 1.8; x.stroke(); if (face > 0.3) { pen(x, [[-w / 2 + 4, 1.6], [w / 2 - 8, 1.6]], '#cf9d58', 1); Kit.txt(x, 'CLOSED', 0, -S / 2 + 0.6, { a: 'center', s: S, w: 900, c: '#8c1f2c' }); } x.restore();
    }
    /* moves the page's stick along with the paw. Over the burrow, its front lip hides the stick */
    function carry(x, u, w) { x.save(); if (u >= DOWN) { const c = place(w); hole(x, c, w.k); x.translate(-c.x, -c.y); } const q = way(u, w); x.translate(...q); /* it is as much as the gopher can carry, so it sways */ const h = u < LIFT ? 0.02 * at(u, NO, NO + 0.1) * Math.sin((u - NO) * 15) : u < DOWN ? 0.11 * Math.min(at(u, LIFT, LIFT + 0.2), 1 - at(u, DOWN - 0.2, DOWN)) * Math.sin((u - LIFT) * 13) : 0; if (h) { x.translate(w.px, w.py + w.deep); x.rotate(h); x.translate(-w.px, -w.py - w.deep); } }
    const carried = (x, u) => { if (u >= DOWN) x.restore(); x.restore(); };
    function front(x, u, w) {
      if (u <= 0) return; const c = place(w), k = w.k;
      if (u > UP && u < GONE) { hole(x, c, k); body(x, u, w, c, () => { const r = soft(at(u, GRAB, GRAB + 0.22)), q = way(u, w), g = u < DOWN ? [(w.px + q[0] - c.x) / k, (w.py - c.y + q[1]) / k - 19 + 0 * r] : [HOLD, 0], T = u < DOWN ? [g[0], Math.max(-20, g[1])] : [HOLD, -13], n = u > NO - 0.1 && u < LIFT ? soft(at(u, NO - 0.1, NO + 0.12)) * (1 - soft(at(u, LIFT - 0.15, LIFT))) : 0; if (n) arm(x, k, -1, mix(-3.4, -14, n), mix(-6, -15, n), n > 0.5 ? Math.sin((u - NO) * 15) || 0.01 : 0); else arm(x, k, -1, -3.4, -6); arm(x, k, 1, mix(3.4, T[0], r), mix(-6, T[1], r)); }); x.restore(); }
      for (let i = 0; i < 9 && u > UP && !Kit.reduce; i++) { const t = u - UP - 0.02 * i, a = -Math.PI / 2 + (i - 4) * 0.24, v0 = 62 + 9 * ((i * 5) % 4), b = -Math.sin(a) * v0 * t - 190 * t * t, d = Math.cos(a) * v0 * t; if (t > 0 && b > -8 && t < 0.75) oval(x, c.x + d, c.y - d * w.slope - 5 * k - b, 1.6 * k, 1.3 * k, i % 2 ? '#7a5433' : '#a97c50', 0.8); }
    }
    return { back, carry, carried, front, furl, gopher, long: TURN + 0.8 }; /* gopher: also the driver and the beaver in props.js */
  })();

  /* ================ Three-pointers: the ball springs a leak, whistles about the gym and comes down on the player's head as a flat hat ================ */
  E.hoops = (() => {
    const FLY = 2.05, LAND = FLY + 0.1;
    /* from a (where the ball is) to b (the top of the head): loops that get smaller, inside the box [l, t, r, b] */
    function way(v, a, b, box) { const q = soft(v), m = Math.sin(Math.PI * v), g = v * TAU * 2.6 + 0.6, wide = Math.min(150, (box[2] - box[0]) * 0.24), high = Math.min(95, (box[3] - box[1]) * 0.3), up = Math.min(a[1], b[1]) - (box[1] + high); return [clamp(mix(a[0], b[0], q) + wide * m * (Math.sin(g) - Math.sin(0.6)) * 0.75, box[0], box[2]), clamp(mix(a[1], b[1], q) - m * Math.max(20, up) * 0.75 + high * m * Math.cos(g * 1.31), box[1], box[3])]; }
    const sounds = u => { E.soon('pfft', 'endpfft', 0.05 - u); E.soon('flop', 'pad', LAND - u, { k: 0.35, rate: 0.8 }); };
    /* the ball in the air. draw(r) draws the page's own ball of radius r at (0, 0) */
    function fly(x, u, a, b, box, r, draw) {
      sounds(u); const v = at(u, 0.05, LAND), p = way(v, a, b, box); if (v >= 1) return;
      for (let i = 1; i < 12; i++) { const w = v - i * 0.013; if (w > 0) { const q = way(w, a, b, box); puff(x, ...q, r * 0.62, i / 12); } }
      const q = way(Math.min(1, v + 0.012), a, b, box), o = Math.atan2(q[1] - p[1], q[0] - p[0]), s = mix(1, 0.72, v), wob = 0.12 * Math.sin(u * 70); x.save(); x.translate(...p); x.rotate(o); x.scale(1.12 + wob, 0.9 - wob); x.rotate(u * 9); draw(r * s); x.restore();
      /* the tear, at the back, with its edges flapping */
      x.save(); x.translate(...p); x.rotate(o + Math.PI); shape(x, [[r * s * 1.02, -2.6], [r * s + 6, -4 + 2.4 * Math.sin(u * 90)], [r * s + 5, 0], [r * s + 6, 4 - 2.4 * Math.sin(u * 90)], [r * s * 1.02, 2.6]], '#ee8a3c', 1.4); x.restore();
    }
    /* the flat ball lying on the head like a cap. (px, py): the top of the head, w: the head's radius */
    function hat(x, u, px, py, w) {
      if (u < LAND) return false; const t = u - LAND, s = t > 4 ? 0 : Math.exp(-6 * t) * Math.cos(t * 26), R = w * 1.62; x.save(); x.translate(px, py + w * 0.1); x.rotate(-0.1 + 0.08 * s); x.scale(1 + 0.16 * s, 1 - 0.34 * s); const e = Math.max(1.5, w * 0.13);
      /* a sunken dome with a dent on top, whose skirt hangs over the back of the head and the forehead */
      const top = [[-R, w * 0.62], [-R * 1.1, w * 0.1, -R * 0.84, -w * 0.3], [-R * 0.62, -w * 0.78, -R * 0.24, -w * 0.72], [0, -w * 0.66, R * 0.14, -w * 0.46], [R * 0.3, -w * 0.86, R * 0.62, -w * 0.62], [R * 0.98, -w * 0.3, R * 1.02, w * 0.3], [R * 1.02, w * 0.62, R * 0.84, w * 0.56], [R * 0.7, w * 0.5, R * 0.6, w * 0.3], [0, w * 0.16, -R * 0.56, w * 0.42], [-R * 0.7, w * 0.86, -R * 0.86, w * 0.84], [-R * 0.98, w * 0.8, -R, w * 0.62]];
      shape(x, top, '#ee8a3c', e); x.save(); seq(x, top, true); x.clip(); shape(x, [[-R * 1.2, w], [-R * 0.9, w * 0.16], [-R * 0.3, w * 0.02, 0, w * 0.06], [R * 0.6, w * 0.02, R * 1.1, w * 0.3], [R * 1.2, w]], '#d06f27', 0); const l = Math.max(1, w * 0.1);
      pen(x, [[-R * 0.5, -w * 0.9], [-R * 0.82, -w * 0.1, -R * 0.62, w * 0.6]], INK, l); pen(x, [[R * 0.12, -w * 0.5], [R * 0.02, -w * 0.1, R * 0.06, w * 0.3]], INK, l); pen(x, [[R * 0.6, -w * 0.7], [R * 0.86, -w * 0.1, R * 0.72, w * 0.5]], INK, l); pen(x, [[-R * 1.1, w * 0.14], [-R * 0.4, -w * 0.3, R * 0.1, -w * 0.1], [R * 0.6, -w * 0.28, R * 1.1, 0]], INK, l); pen(x, [[R * 0.14, -w * 0.46], [R * 0.02, -w * 0.4, -R * 0.06, -w * 0.46]], '#a85518', l); x.restore();
      x.restore(); for (let i = 0; i < 3; i++) puff(x, px + w * (1.4 + 0.5 * i), py - w * 0.3 * i, w * 0.5, at(t, 0.05 + 0.12 * i, 0.6 + 0.12 * i)); return true;
    }
    return { fly, hat, way, LAND, long: LAND + 0.8 };
  })();

  /* ================ Guitar strings: the string snaps, coils up in the air and lands as a moustache ================ */
  E.guitar = (() => {
    const SNAP = 0.5, UP = 0.72, LAND = 1.75, GOLD = '#ffd27a', N = 60;
    const sounds = u => { E.soon('snap', 'endtwang', SNAP - u); E.soon('land', 'endboing', LAND - u, { k: 0.6 }); };
    /* the moustache in head units (the head's radius is 10): one line with a curl at each end */
    const tash = i => { const v = i / N * 2 - 1, s = Math.sign(v) || 1, a = Math.abs(v); if (a < 0.5) { const q = a / 0.5; return [s * q * 8.4, 4.9 + 2.2 * Math.sin(q * Math.PI / 2) + 0.9 * Math.sin(q * Math.PI)]; } const q = (a - 0.5) / 0.5, g = Math.PI / 2 - q * TAU * 1.2, r = 2 * (1 - 0.62 * q); return [s * (8.4 + r * Math.cos(g)), 7.1 - 2 + r * Math.sin(g)]; };
    /* the loose wire: from straight to a spring */
    function wire(x, u, S, H, r) { /* S: [bridge, head of the guitar], H: the middle of his face, r: its radius */
      const z = r / 10, e = Math.max(1.4, 1.1 * z), t = Math.max(1.6, 1.35 * z), draw = q => { pen(x, q, GOLD, t, e * 1.7); };
      const line = i => [mix(S[0][0], S[1][0], i / N), mix(S[0][1], S[1][1], i / N)];
      if (u < SNAP) return;
      /* it lets go at the bridge, whips round and winds up */
      const c = soft(at(u, SNAP, UP + 0.25)), v = at(u, UP - 0.1, LAND), mid = [mix((S[0][0] + S[1][0]) / 2, H[0], soft(v)), mix((S[0][1] + S[1][1]) / 2, H[1] + 5 * z, v) - 4 * v * (1 - v) * r * 3.6], turn = (1 - v) * (u - SNAP) * 13 - 0.24 * (1 - c), wide = Math.hypot(S[1][0] - S[0][0], S[1][1] - S[0][1]), sq = u < LAND ? 0 : Math.exp(-5 * (u - LAND)) * Math.cos((u - LAND) * 30), m = soft(at(u, LAND - 0.22, LAND));
      const spun = i => { const w = i / N, l = mix(wide, r * 2.4, c) * (w - 0.5), g = w * TAU * 5, k = c * r * 0.34; return [l + k * Math.cos(g), k * Math.sin(g)]; }, C = Math.cos(turn), D = Math.sin(turn);
      draw(Array.from({ length: N + 1 }, (_, i) => { const a = spun(i), p = [mid[0] + a[0] * C - a[1] * D, mid[1] + a[0] * D + a[1] * C]; if (!m) return p; const b = tash(i), q = [H[0] + b[0] * z * (1 + 0.25 * sq), H[1] + (b[1] - 6) * z * (1 + 0.4 * sq) + 6 * z]; return [mix(p[0], q[0], m), mix(p[1], q[1], m)]; }));
      if (u < SNAP + 0.3 && !Kit.reduce) { const w = at(u, SNAP, SNAP + 0.3); x.save(); x.globalAlpha = 1 - w; for (let i = 0; i < 6; i++) { const g = i / 6 * TAU + 0.3, a = S[0]; pen(x, [[a[0] + Math.cos(g) * r * (0.3 + 0.6 * w), a[1] + Math.sin(g) * r * (0.3 + 0.6 * w)], [a[0] + Math.cos(g) * r * (0.6 + 0.9 * w), a[1] + Math.sin(g) * r * (0.6 + 0.9 * w)]], '#ffe04a', 2.4, 1.6); } x.restore(); }
    }
    return { sounds, wire, SNAP, LAND, mood: u => u < LAND ? 'sour' : u < LAND + 0.7 ? 'smile' : 'glad', cut: u => u >= SNAP, long: LAND + 1.4 };
  })();

  /* ================ Defend the Castle: the cannon rumbles, sneezes a cloud of dust over the gunner and puts out a small flag that says OOPS ================ */
  /* From back to front: the gunner; the smoke of the vent, which is on our side of him; the flag's rod, whose foot is inside the barrel, and its cloth; the cannon.
     gun: { x, y: the pin the barrel turns on, a: its angle, s: size, nose: from the pin to the mouth }, man: { x, y: the ground under him, h: his height } */
  E.castle = (() => {
    const HIT = 0.8, DUST = 1.34, CLEAR = 2.0, FLAG = 2.05, HACK = 2.75;
    const sounds = u => { E.soon('cough1', 'endcough', HIT - u, { k: 0.8 }); E.soon('cough2', 'endcough', HIT + 0.42 - u, { k: 0.6, rate: 1.12 }); E.soon('flag', 'endpop', FLAG - u); E.soon('hack', 'endcough', HACK - u, { k: 0.3, rate: 1.9, gain: 0.45 }); };
    /* how far the cannon jumps back, from 0 to 1 */
    const kick = u => u <= 0 || Kit.reduce ? 0 : u < HIT ? 0.13 * at(u, 0.25, HIT) * (1 + Math.sin(u * 75)) : 0.6 * Math.exp(-(u - HIT) * 9) + (u > HIT + 0.42 ? 0.35 * Math.exp(-(u - HIT - 0.42) * 9) : 0);
    /* he lowers his hand as the gun rumbles, and is pale with dust once the cloud has reached him */
    function gunner(u) { const q = soft(at(u, 0.3, 0.7)), b = u > HACK && u < HACK + 0.5 ? Math.sin((u - HACK) / 0.5 * Math.PI) : 0, o = { hands: [[mix(0.13, 0.1, q), mix(0.93, 0.42, q)], [-0.1, 0.42]], elbow: [-1, 1], look: mix(0.1, -0.05 - 0.16 * b, q), lean: 0.03 * b, mood: u < HIT ? 'wow' : 'sad' }; return u < DUST ? o : { ...o, shirt: '#d3a9a6', coat: '#ece5d6', boots: '#8f949f', shorts: '#e4e0d8', legs: '#e4e0d8', shoes: '#8f949f', skin: '#e9e2d8', hair: '#c9c4bb' }; }
    /* he blinks, and dust lies on his hat. The same head as in the page's person() */
    function eyes(x, u, m) { if (u < DUST) return; const o = gunner(u), r = 0.09 * m.h; x.save(); x.translate(m.x + (o.lean * 1.35 + 0.015) * m.h, m.y - 0.926 * m.h); x.rotate(-o.look * 1.3); if (u < 60 && ((u - DUST) % 0.8) < 0.14) { oval(x, 0.56 * r, 0, 0.17 * r, 0.17 * r, o.skin, 0); pen(x, [[0.4 * r, 0.02 * r], [0.74 * r, 0.02 * r]], INK, Math.max(1, 0.11 * r)); } shape(x, [[-1.28 * r, -0.95 * r], [-1 * r, -1.62 * r, -0.4 * r, -1.44 * r], [0.1 * r, -1.76 * r, 0.62 * r, -1.36 * r], [0.95 * r, -1.1 * r, 1.05 * r, -0.92 * r], [0.7 * r, -1.0 * r, 0.45 * r, -1.08 * r], [0.2 * r, -0.92 * r, -0.1 * r, -1.1 * r], [-0.5 * r, -0.92 * r, -0.75 * r, -1.08 * r], [-1 * r, -0.92 * r, -1.28 * r, -0.95 * r]], '#ece5d6', 1.1); x.restore(); }
    function smoke(x, u, g, m) {
      if (Kit.reduce) return; const v = [g.x - 15 * g.s * Math.cos(g.a) - 4 * g.s, g.y + 15 * g.s * Math.sin(g.a) - 13 * g.s], hd = [m.x + 0.02 * m.h, m.y - 0.86 * m.h];
      for (const [k, t0] of [[0, HIT], [1, HIT + 0.42]]) for (let i = 0; i < 9; i++) { const w = at(u, t0 + 0.02 * i, t0 + 0.75 + 0.05 * i), d = soft(Math.min(1, w * 1.7)), a = i * 2.4 + k; if (w <= 0 || w >= 1) continue; x.save(); x.globalAlpha = 0.92 * Math.min(1, (1 - w) * 2.2); oval(x, mix(v[0], hd[0] + Math.cos(a) * m.h * 0.2, d), mix(v[1], hd[1] + Math.sin(a) * m.h * 0.24, d) - 9 * w * g.s, m.h * (0.05 + 0.2 * Math.min(1, w * 1.6)), m.h * (0.05 + 0.19 * Math.min(1, w * 1.6)), ['#cfc8ba', '#ded8cc', '#bfb8aa'][i % 3], 0); x.restore(); }
      /* what still rises from his hat, and the little cloud that he coughs out himself */
      if (u > CLEAR) for (let i = 0; i < 3; i++) { const w = ((u - CLEAR) * 0.7 + i / 3) % 1; if (u - CLEAR < i / 2.1) continue; puff(x, m.x + (0.02 + 0.03 * Math.sin(w * 6 + i * 2)) * m.h, m.y - (1.07 + 0.22 * w) * m.h, m.h * 0.05, w, '#d8d2c6'); }
      for (let i = 0; i < 4; i++) { const w = at(u, HACK + 0.08 + 0.05 * i, HACK + 0.75 + 0.05 * i); if (w > 0 && w < 1) { x.save(); x.globalAlpha = 1 - w; oval(x, m.x + (0.12 + 0.2 * soft(w) + 0.03 * i) * m.h, m.y - (0.87 + 0.05 * w + 0.03 * (i % 2)) * m.h, m.h * (0.02 + 0.045 * w), m.h * (0.02 + 0.04 * w), '#ded8cc', 0); x.restore(); } }
    }
    /* the rod slides out of the mouth, and then the cloth drops open */
    function flag(x, u, g) {
      const o = spring(at(u, FLAG, FLAG + 0.45)), d = soft(at(u, FLAG + 0.22, FLAG + 0.45)); if (o <= 0) return; const s = g.s, c = Math.cos(g.a), n = Math.sin(g.a), M = [g.x + g.nose * c * s, g.y - g.nose * n * s], S = Math.max(11.5, 11 * s), w = Kit.width(x, 'OOPS', S, 900) + 11, l = Math.max(30 * s, w / 2 + 7) * o, T = [M[0] + c * l, M[1] - n * l], h = (S + 8) * d, sway = Kit.reduce ? 0 : 1.6 * Math.sin(u * 3.2) * d;
      pen(x, [[M[0] - 14 * s * c, M[1] + 14 * s * n], T], '#c9975a', 2.6 * s, 2.6); if (d <= 0) return; /* the cloth hangs from a crossbar, on our side of the rod */
      shape(x, [[T[0] - w / 2, T[1]], [T[0] + w / 2, T[1]], [T[0] + w / 2 + 1 + sway, T[1] + h * 0.5, T[0] + w / 2 + sway, T[1] + h], [T[0] + w * 0.2, T[1] + h + 2.5 * d, T[0] + sway, T[1] + h], [T[0] - w * 0.25, T[1] + h - 2.5 * d, T[0] - w / 2 + sway, T[1] + h], [T[0] - w / 2 + 1 + sway, T[1] + h * 0.5, T[0] - w / 2, T[1]]], '#fffaf0', 1.6);
      if (d > 0.7) Kit.txt(x, 'OOPS', T[0] + sway * 0.6, T[1] + h / 2 + 0.8, { a: 'center', s: S, w: 900, c: '#c9252d' }); pen(x, [[T[0] - w / 2 - 3, T[1]], [T[0] + w / 2 + 3, T[1]]], '#c9975a', 2.4, 2.4);
    }
    return { gunner, kick, FLAG, back(x, u, g, m) { if (u > 0) { sounds(u); eyes(x, u, m); smoke(x, u, g, m); flag(x, u, g); } }, long: HACK + 1 };
  })();

  /* ================ Save Mr. Li's Ears: the cap in the middle of the cone pops out on a spring and blows a raspberry at him ================ */
  /* From back to front: the room and the air; the speaker; the spring, on the axis between the two cut halves of the cone; the cap and its tongue, which stop short of his face; Mr. Li */
  E.ears = (() => {
    const POP = 0.75, BLOW = 1.3, STOP = 2.95, RUDE = 3.15;
    const sounds = u => { E.soon('pop', 'endpop', POP - u); E.soon('coil', 'endboing', POP + 0.05 - u, { k: 0.6 }); E.soon('blow', 'endpfft', BLOW - u, { rate: 1.3 }); };
    /* what the cone does before: it shakes, in the speaker's units */
    const shake = u => u > 0.2 && u < POP && !Kit.reduce ? 1.8 * at(u, 0.2, POP) * Math.sin(u * 80) : 0;
    const wind = u => u < BLOW ? 0 : u < STOP ? soft(at(u, BLOW, BLOW + 0.15)) : 1 - soft(at(u, STOP, STOP + 0.5));
    /* a: where the spring starts, b: how far the cap gets (both on the axis, y), r: half the cap's height, s: the speaker's pixels per unit, nose: how far the tongue may reach */
    function jack(x, u, a, b, y, r, s, nose, c) {
      sounds(u); const o = u > 40 ? 1 : 1 - Math.exp(-5 * Math.max(0, u - POP)) * Math.cos(Math.max(0, u - POP) * 15), blow = u > BLOW && u < STOP && !Kit.reduce, X = Math.min(mix(a, b, Math.max(0, o)) + (blow ? 1.2 * Math.sin(u * 70) : 0), nose - 1.02 * r), sag = u > 40 ? 0 : 0.35 * r * Math.exp(-3 * (u - POP)) * Math.sin((u - POP) * 11), Y = y + sag, n = Math.round(clamp(Math.abs(b - a) / (0.95 * r), 3, 9)), e = clamp(s, 1.1, 2), q = r * 0.62, L = X - a;
      /* the spring: its far half first, then its near half, so that the coils go round */
      const pt = v => { const g = v * n * TAU; return [a + L * v + q * 0.42 * Math.sin(g), y + sag * v * v - q * Math.cos(g)]; };
      for (const near of [0, 1]) for (let i = 0; i < n; i++) { const p = Array.from({ length: 11 }, (_, j) => pt((i + (near ? 0 : 0.5) + j / 20) / n)); pen(x, p, near ? '#dfe6f0' : '#8592a6', Math.max(1.8, 2 * s), e * 1.7); }
      /* the cap from the side: a dome that faces him. On it, from back to front: the open mouth, its upper teeth, the tongue, which starts inside the mouth and hangs over the lower lip, and the eyes, the far one narrower and nearer to the edge */
      const T = [[X - 0.1 * r, Y - r], [X + 0.75 * r, Y - 0.95 * r, X + 0.82 * r, Y - 0.1 * r], [X + 0.8 * r, Y + 0.95 * r, X - 0.1 * r, Y + r], [X - 0.28 * r, Y, X - 0.1 * r, Y - r]];
      const open = soft(at(u, BLOW - 0.2, BLOW - 0.05)) * (1 - soft(at(u, STOP + 0.12, STOP + 0.3))), t = soft(at(u, BLOW - 0.08, BLOW + 0.04)) * (1 - soft(at(u, STOP, STOP + 0.16))), reach = Math.min(nose - X - 0.6 * r, 0.8 * r) * t;
      shape(x, T, c, e * 1.1); x.save(); seq(x, T, true); x.clip(); oval(x, X - 0.2 * r, Y, 0.34 * r, 1.1 * r, 'rgba(20,32,46,.18)', 0);
      if (open > 0.05) { const h = 0.33 * r * open, my = Y + 0.34 * r; oval(x, X + 0.66 * r, my, 0.4 * r, h, '#5b1d22', e); x.beginPath(); x.ellipse(X + 0.66 * r, my, 0.4 * r, h, 0, 0, TAU); x.clip(); x.fillStyle = '#fff'; x.fillRect(X, my - h, 2 * r, 0.32 * h); } x.restore();
      if (reach > 1) { const f = blow ? 0.13 * r * Math.sin(u * 95) : 0, a0 = X + 0.42 * r; shape(x, [[a0, Y + 0.3 * r], [a0 + 0.3 * r + reach * 0.4, Y + 0.18 * r + f * 0.3, a0 + 0.2 * r + reach, Y + 0.4 * r + f], [a0 + 0.38 * r + reach, Y + 0.74 * r + f, a0 + 0.12 * r + reach, Y + 0.76 * r + f], [a0 + 0.3 * r + reach * 0.3, Y + 0.62 * r + f * 0.4, a0, Y + 0.56 * r], [a0 - 0.12 * r, Y + 0.44 * r, a0, Y + 0.3 * r]], '#f0637c', e); pen(x, [[a0 + 0.14 * r, Y + 0.43 * r], [a0 + 0.25 * r + reach * 0.5, Y + 0.4 * r + f * 0.5, a0 + 0.1 * r + reach * 0.9, Y + 0.55 * r + f]], '#b93a54', 1.1); }
      if (open <= 0.05) pen(x, [[X + 0.26 * r, Y + 0.26 * r], [X + 0.52 * r, Y + 0.56 * r, X + 0.74 * r, Y + 0.32 * r]], INK, Math.max(1.3, 0.09 * r));
      for (const [d, w, q] of [[0.06, 0.2, 0.05], [0.53, 0.145, 0.04]]) { oval(x, X + d * r, Y - 0.42 * r, w * r, 0.27 * r, '#fff', e * 0.8); oval(x, X + (d + q) * r, Y - (open > 0.2 ? 0.44 : 0.4) * r, 0.085 * r, 0.12 * r, INK, 0); }
      if (blow) for (let i = 0; i < 6; i++) { const w = ((u * 2.6 + i / 6) % 1), g = (i - 2.5) * 0.17; x.save(); x.globalAlpha = 1 - w; oval(x, X + 0.8 * r + Math.cos(g) * w * 1.1 * r, Y + 0.3 * r + Math.sin(g) * w * 1.6 * r, 0.055 * r, 0.055 * r, '#bfe3f5', 0.8); x.restore(); }
    }
    return { POP, RUDE, shake, wind, jack, long: RUDE + 1 };
  })();

  /* ================ Catch the Muons: the goat jumps onto Mr. Li's head, and the platform goes down under the two of them ================ */
  /* From back to front: the mountain with its ledges and rail; the platform and the detector; Mr. Li, standing on it; the goat, which is on our side of everything from the moment it leaves its ledge, and then stands on top of his hair */
  E.goat = (() => {
    const HOP = 0.45, LAND = 1.1, FALL = 1.35, long = 3;
    const time = d => FALL + Math.sqrt(Math.max(0, d) / 620);
    /* how far the platform has gone down, of the d pixels that there are */
    const drop = (u, d) => u < LAND ? 0 : u < FALL ? Math.min(d, 5) * Math.sin(at(u, LAND, FALL) * Math.PI * 0.5) : Math.min(d, Math.max(Math.min(d, 5), 620 * (u - FALL) ** 2));
    const sounds = (u, d) => { E.soon('hop', 'endpop', HOP - u, { rate: 0.8, gain: 0.7 }); E.soon('head', 'endboing', LAND - u, { k: 0.5 }); if (d > 6) E.soon('floor', 'bump', time(d) - u, { k: 1 }); };
    /* his knees: they give when the goat lands, and when the platform meets the ground */
    const dip = (u, d) => { const f = time(d), a = u > LAND ? 0.07 * Math.exp(-(u - LAND) * 6) * Math.sin((u - LAND) * 16) : 0, b = u > f && d > 6 ? 0.1 * Math.exp(-(u - f) * 6) * Math.sin((u - f) * 14) : 0; return u > 40 ? 0 : Math.max(0, a + b); };
    /* from its ledge a to the top of his head b. After the bump it bounces off once and comes down again */
    function place(u, d, a, b, up) { const v = at(u, HOP, LAND), f = time(d), j = d > 6 && u > f ? at(u, f, f + 0.5) : 0; return { x: mix(a[0], b[0], v), y: mix(a[1], b[1], v) - 4 * v * (1 - v) * up - Math.sin(j * Math.PI) * up * 0.35, turn: v > 0 && v < 1 ? -0.35 * Math.sin(v * TAU) * (Kit.reduce ? 0 : 1) : 0.05 * Math.sin(u * 5) * Math.exp(-(u - LAND)), crouch: u < HOP ? soft(at(u, 0.15, HOP)) : 0, on: u >= LAND }; }
    return { HOP, LAND, drop, dip, place, sounds, time, long };
  })();

  /* ================ Spot the Fake: the finds grow legs, step out of their frames and leave the museum ================ */
  /* From back to front: the wall, the frames and the mug's glass; the finds, which walk past them on the rail that holds the names, so that they never cover a name, the one behind drawn first; Mr. Li and his words, on our side of the finds when they cross the floor */
  E.museum = (() => {
    const T0 = 0.35, GAP = 0.36, LEGS = 0.42, start = i => T0 + (3 - i) * GAP, speed = 1.35; /* finds a second, in widths of a frame */
    const legs = (x, a, y, l, w, ph, e) => { for (const s of [1, -1]) { const g = ph + (s > 0 ? Math.PI : 0), st = ph ? Math.sin(g) : 0, up = ph ? Math.max(0, Math.cos(g)) * l * 0.34 : 0, hip = [a + s * w * 0.5, y - l - 2], foot = [a + s * w * 0.5 + st * l * 0.5, y - up]; pen(x, [hip, [(hip[0] + foot[0]) / 2 + l * 0.12, (hip[1] + foot[1]) / 2, foot[0], foot[1] - 2]], '#f0bd93', e * 1.7, e * 1.3); shape(x, [[foot[0] - e * 2, foot[1] - e * 2.2], [foot[0] + e * 1.6, foot[1] - e * 2.6, foot[0] + e * 4, foot[1] - e * 0.6], [foot[0] + e * 4, foot[1]], [foot[0] - e * 2.2, foot[1]]], '#9a5a2e', e * 0.7); } };
    /* has find i left its place on the wall of its frame? */
    const out = (u, i) => u > start(i), free = (u, i) => u > start(i) + LEGS;
    /* c: { a: the middle of its place, y: the rail it will stand on, z: its size on the wall, cy: its middle there, end: where the rail ends, floor: the floor after that or 0, step: a frame's width, W } draw(z): the find at (0, 0) */
    const size = z => ({ w: z * 0.6, l: z * 0.2, e: Math.max(1.1, z * 0.017) });
    function inside(x, u, i, c, draw) { const v = at(u, start(i), start(i) + LEGS), g = soft(at(v, 0.35, 1)), S = size(c.z), z = mix(c.z, S.w, g), l = S.l * soft(at(v, 0, 0.5)), y = mix(c.cy + z * 0.46 + l, c.y, g); legs(x, c.a, y, l, z * 0.36, 0, S.e); x.save(); x.translate(c.a, y - l - z * 0.44); draw(z); x.restore(); }
    function walk(x, u, i, c, draw) {
      if (!free(u, i)) return; const t = u - start(i) - LEGS, S = size(c.z), a = c.a + t * speed * c.step, d = c.floor ? a - c.end : -1, high = c.floor - c.y; if (a > c.W + S.w) return;
      let y = c.y, air = 0; if (d > 0) { const w = c.step * 0.42, v = Math.min(1, d / w); air = v < 1; y = c.y + high * v * v - Math.sin(v * Math.PI) * 14; } const ph = air ? 0.9 : 0.01 + t * 15, bob = air ? 0 : Math.abs(Math.sin(ph)) * S.l * 0.16;
      if (!air) { x.fillStyle = 'rgba(20,29,43,.22)'; x.beginPath(); x.ellipse(a, y, S.w * 0.36, S.w * 0.05, 0, 0, TAU); x.fill(); } legs(x, a, y, S.l, S.w * 0.36, ph, S.e); x.save(); x.translate(a, y - S.l - S.w * 0.44 - bob); x.rotate(0.05 * Math.sin(ph)); draw(S.w); x.restore();
    }
    const sounds = u => { for (let i = 0; i < 4; i++) E.soon('legs' + i, 'endpop', start(i) - u, { rate: 1.2 + 0.12 * i, gain: 0.55 }); for (let k = 0; k < 16; k++) E.soon('pat' + k, 'endstep', start(3) + LEGS + 0.1 + k * 0.21 - u, { k: 0.5, rate: 0.9 + 0.2 * (k % 2) }); };
    /* a card on the wall of the frame that the last one left */
    function note(x, u, a, y, s) { const v = spring(at(u, start(0) + LEGS + 0.25, start(0) + LEGS + 0.65)); if (v <= 0) return; const w = Math.max(...['Out to', 'lunch'].map(q => Kit.width(x, q, s, 800))) + s, h = s * 2.9; x.save(); x.translate(a, y - h / 2); x.rotate(-0.05 + 0.25 * (1 - v)); x.scale(1, Math.min(1, v)); x.translate(0, h / 2); Kit.rr(x, -w / 2, -h / 2, w, h, 3); x.fillStyle = '#fffaf0'; x.fill(); x.strokeStyle = INK; x.lineWidth = 1.5; x.stroke(); ['Out to', 'lunch'].forEach((q, i) => Kit.txt(x, q, 0, (i - 0.5) * s * 1.2 + 1, { a: 'center', s, w: 800, c: INK })); oval(x, 0, -h / 2 + 1, s * 0.2, s * 0.2, '#c9443a', 1.2); x.restore(); }
    return { out, free, inside, walk, note, sounds, HEY: start(3) + 0.7, long: start(0) + LEGS + 3.6 };
  })();

  /* ================ Pizza Delivery: raccoons open the trunk, lift the pizza out and carry it off ================ */
  /* Everything happens behind the car, on our side of it, so nobody ever changes places with it. From back to front, in every frame: the car (already drawn); the inside of the trunk; the lid, hinged under the back window; the box; the raccoons' arms, which reach away from us; their bodies; once the box is over their heads, one arm in front of it; the slice on the road and the small one that eats it.
     While the lid is still coming up it is between us and the box, which lies in the trunk, so until then it is drawn after the box. Sizes are the car's own units: u across, n up, z away from us. */
  E.pizza = (() => {
    const HERE = 1.15, PULL = 1.45, POP = 1.75, UP = 2.05, GRAB = 2.35, OUT = 2.95, GO = 3.2, V = 150, DROP = 2.75, KID = 4.3, S = 0.86, ZR = -17, G = '#8f97a8', D = '#343b4b', L = '#e9edf3', HI = 47.5;
    const sounds = u => { for (let k = 0; k < 6; k++) E.soon('run' + k, 'endstep', 0.3 + k * 0.14 - u, { k: 0.5, rate: 1.2 + 0.2 * (k % 2), gain: 0.5 + k * 0.08 }); E.soon('latch', 'clunk', PULL - u, { k: 0.25, gain: 0.6, rate: 1.5 }); E.soon('lid', 'endpop', POP - u, { rate: 0.75 }); E.soon('slice', 'endpop', DROP + 0.32 - u, { rate: 0.6, gain: 0.4 }); for (let k = 0; k < 15; k++) E.soon('paw' + k, 'endstep', GO + 0.15 + k * 0.2 - u, { k: 0.45, rate: 1 + 0.2 * (k % 2), gain: 1 - k * 0.045 }); for (let k = 0; k < 3; k++) E.soon('munch' + k, 'endstep', KID + 0.7 + k * 0.3 - u, { k: 0.7, rate: 0.7 }); };
    const tail = (x, w, sw) => { const q = [[-7, -11], [-19, -9 + sw, -25, -22 + sw]]; pen(x, q, G, 9, 2 * w); x.save(); x.lineCap = 'butt'; seq(x, q); x.setLineDash([4, 4.6]); x.lineDashOffset = -3; x.strokeStyle = D; x.lineWidth = 9; x.stroke(); x.restore(); oval(x, -25, -22.5 + sw, 4.4, 4.4, D, 0); };
    const leg = (x, a, f, up, w) => { pen(x, [[a, -11], [a + f * 0.5 + 1.5, -6, a + f, -2.5 - up]], G, 5.4, 2 * w); oval(x, a + f + 1.6, -2 - up, 4, 2.4, D, w); };
    function head(x, w, look = 0) { x.save(); x.translate(4, -36); x.rotate(look); for (const [a, b] of [[-6.5, -8], [4, -9.5]]) { oval(x, a, b, 3.6, 3.8, G, w); oval(x, a, b + 0.4, 1.7, 1.9, D, 0); } oval(x, 0, 0, 11, 9.4, G, w); oval(x, 9, 2.8, 6.2, 4.3, L, w * 0.8);
      /* the mask, with a white brow over it */ x.save(); x.beginPath(); x.ellipse(0, 0, 11, 9.4, 0, 0, TAU); x.clip(); shape(x, [[-7, -4.6], [2, -7.4, 12, -4.4], [12, 1.6], [4, 2.6, -7, 5.4], [-9, 0, -7, -4.6]], L, 0); shape(x, [[-5.6, -2.4], [2, -5, 12, -2.6], [12, 1], [4, 1.2, -3.6, 3.4], [-6.6, 1, -5.6, -2.4]], D, 0); x.restore(); oval(x, 9, 2.8, 6.2, 4.3, L, 0); oval(x, 5.4, -0.9, 2.5, 2.7, '#fff', 0); oval(x, 6.2, -0.7, 1.25, 1.5, INK, 0); oval(x, 14.6, 0.8, 2, 1.6, INK, 0); pen(x, [[8, 5.2], [11, 6.6, 13.6, 4.2]], INK, 1.1); x.restore(); }
    const body = (x, w) => { oval(x, 0, -19, 9.6, 11.6, G, w); oval(x, 3.4, -17, 5.4, 8, L, 0); };
    /* one on its hind legs, facing right. go: how much it walks, ph: where it is in its step */
    function stand(x, w, ph, go, look) { const s = Math.sin(ph) * go; tail(x, w, 2 * Math.sin(ph * 0.5) * go); leg(x, 3, -s * 6, Math.max(0, -Math.cos(ph)) * 3 * go, w); body(x, w); leg(x, -2, s * 6, Math.max(0, Math.cos(ph)) * 3 * go, w); head(x, w, look); }
    const slice = (x, a, b, z, turn, w, flat = 1) => { x.save(); x.translate(a, b); x.scale(1, flat); x.rotate(turn); x.scale(z, z); shape(x, [[-8, -3], [0, -6, 8, -3], [0, 15]], '#ffd35c', w / z); pen(x, [[-8, -3], [0, -6, 8, -3]], '#c98242', 3.4, 2 * w / z); oval(x, -2, 1.5, 2, 1.8, '#e5384f', 0); oval(x, 2, 6, 1.6, 1.5, '#e5384f', 0); x.restore(); };
    /* the lid's angle: the raccoons push it a little, and then its spring takes it up */
    const lid = u => u < PULL ? 0 : u < POP ? 26 * soft(at(u, PULL, POP)) : 26 + 50 * spring(at(u, POP, POP + 0.75));
    /* o: { Q: (u, n, z) => [x, y, how large], cs: pixels to a unit where that is 1, left and right: the edges of the picture } */
    function draw(x, u, o) {
      sounds(u); const { Q, cs } = o, e = Math.max(1, 1.5 * cs), poly = (q, c, w = e) => shape(x, q.map(p => Q(...p)), c, w), th = lid(u) * Math.PI / 180, C = Math.cos(th), N = Math.sin(th), lip = (d, h) => [38.6 + d * N - h * C, 30 - d * C - h * N];
      /* the pizza box: in the trunk, out toward us, and up over their heads; then away with them */
      const grab = soft(at(u, UP + 0.05, GRAB)), out = soft(at(u, GRAB, OUT)), rise = soft(at(u, GRAB + 0.05, OUT)), t = Math.max(0, u - GO), far = V * (t - (1 - Math.exp(-3 * t)) / 3), go = 1 - Math.exp(-4 * t), ph = u * 15, bob = Math.abs(Math.sin(ph)) * go, bx = far, bn = mix(24.5, HI, rise) + bob, bz = mix(3, ZR - 3, out), gone = far - 75 > o.right;
      const box = () => { if (gone) return; const H = 8, W = 25, z1 = bz + 24, wob = rise * (1 - rise) * 3; poly([[bx - W, bn + H, bz], [bx + W, bn + H, bz], [bx + W, bn + H, z1], [bx - W, bn + H, z1]], '#f9efd8'); poly([[bx - W, bn, bz], [bx + W, bn, bz], [bx + W, bn + H, bz], [bx - W, bn + H, bz]], '#f4e6c8'); const p = Q(bx, bn + H / 2, bz), q = Q(bx, bn + 1.9 + wob, bz); pen(x, [Q(bx - W, bn + H - 1.2, bz), Q(bx + W, bn + H - 1.2, bz)].map(v => v.slice(0, 2)), '#cdb98e', 0.9 * cs); Kit.txt(x, 'PIZZA', p[0], q[1] + 0.3 - 1.4 * cs * p[2], { a: 'center', s: 6 * cs * p[2], w: 900, c: '#c9252d' }); };
      if (th > 0.01) {
        /* the open trunk: its dark inside, seen through the back and from above, and its floor */
        poly([[-26, 38.6, 0], [-24, 21.5, 0], [24, 21.5, 0], [26, 38.6, 0], [26, 38.6, 30], [-26, 38.6, 30]], '#0d1730'); poly([[-24, 21.8, 0.5], [24, 21.8, 0.5], [24, 23.6, 28], [-24, 23.6, 28]], '#2a3a5c', 0);
      }
      const cover = () => { if (th <= 0.01) return; const A = lip(0, 0), B = lip(30, 0), E1 = lip(30, 17), k = (a, b, v) => [mix(a[0], b[0], v), mix(a[1], b[1], v)], P = (v, q) => [v, q[0], q[1]], up = Q(0, ...A)[1] < Q(0, ...B)[1], back = Q(0, ...E1)[1] > Q(0, ...B)[1];
        const deck = () => { poly([P(-26, A), P(26, A), P(26, B), P(-26, B)], up ? '#5b8ce6' : '#2b55a5'); if (!up) { const a = k(A, B, 0.16), b = k(A, B, 0.84); poly([P(-20, a), P(20, a), P(20, b), P(-20, b)], '#1d3b78', 0); } }, face = () => { poly([P(-26, B), P(26, B), P(24, E1), P(-24, E1)], back ? '#3f74d6' : '#244a92'); if (back) { const a = k(B, E1, 0.36), b = k(B, E1, 0.84); poly([P(-11, a), P(11, a), P(11, b), P(-11, b)], '#eef2f8', e * 0.7); } };
        deck(); face(); };
      const lifting = u < UP; if (lifting) { if (th > 0.01) box(); cover(); } else cover();
      /* the two of them: where each stands, which way it faces (1 is right), and its paws */
      const run = (HERE - u) * 330, slow = u < HERE ? Math.max(0, run) : 0, walk = u < HERE ? 1 : go, two = [];
      for (const [j, u0, u1, u2] of [[0, -25, -35, -17], [1, 30, 35, 17]]) {
        const X = u < HERE ? u0 - slow : mix(mix(u0, u1, grab), u2, soft(at(u, OUT - 0.25, GO))) + far, m = j ? u < HERE - 0.02 ? 1 : u < HERE + 0.2 ? Math.cos(soft(at(u, HERE - 0.02, HERE + 0.2)) * Math.PI) : -Math.cos(soft(at(u, OUT - 0.2, GO)) * Math.PI) : 1, f = Math.abs(m) < 0.14 ? 0.14 * (Math.sign(m) || 1) : m, s = j ? 1 : -1;
        if (X > o.right + 40 || X < o.left - 40) continue;
        /* paws. rest: at the chest; then at the lid's lower edge; at the box's side; and under it */
        const E1 = lip(30, 17), R0 = [X + 7 * f * S, 20, ZR], R1 = [X + 10 * f * S, 21, ZR], hold = soft(at(u, HERE + 0.08, PULL - 0.05)) * (1 - soft(at(u, POP, POP + 0.18))), H0 = [s * 17, 20.5, -1], H1 = [s * 12, Math.min(E1[0] + 1, 46), E1[1] - 1], B0 = [bx + s * 24.5, bn + 0.6, bz], B1 = [bx + s * 17, bn - 0.4, bz], F0 = [Math.max(X - 10 * S, bx - 22.5), bn - 0.6, bz], F1 = [Math.min(X + 15 * S, bx + 22.5), bn - 0.6, bz], over = soft(at(u, OUT - 0.2, GO));
        const mixed = (a, b, v) => a.map((q, i) => mix(q, b[i], v)), near = mixed(mixed(mixed(R0, H0, hold), B0, grab), F0, over), afar = mixed(mixed(mixed(R1, H1, hold), B1, grab), F1, over); two.push({ X, f, over, near, afar, ph: ph + (j ? 0 : 1.6), walk, look: u < HERE ? 0 : 0.1 * (1 - over) * (u > POP && u < GRAB ? -2 : 1) });
      }
      const at0 = (a, n, z) => Q(a, n, z), arm = (d, paw, v) => { const g = Q(d.X, 0, ZR), k = S * cs * g[2], a = [g[0] + v * d.f * k, g[1] - 25 * k], p = at0(...paw), dx = p[0] - a[0], dy = p[1] - a[1], l = Math.hypot(dx, dy) || 1, w = Math.max(1, 1.5 * cs) , up = clamp(-dy / l, 0, 1), side = Math.sign(v * d.f) || 1; pen(x, [a, [(a[0] + p[0]) / 2 + side * up * 7 * k, (a[1] + p[1]) / 2 + (1 - up) * 6 * k + 2 * k, p[0], p[1]]], G, 4.6 * k, 2 * w); oval(x, p[0], p[1], 3.1 * k, 2.8 * k, D, w); };
      for (const d of two) { const g = Q(d.X, 0, ZR), k = S * cs * g[2]; x.fillStyle = 'rgba(6,10,20,.32)'; x.beginPath(); x.ellipse(g[0], g[1], 13 * k, 3 * k, 0, 0, TAU); x.fill(); }
      /* while they reach for the car, their arms go away from us, so their bodies and heads are in front of them; with the box over their heads, one arm is behind it and one in front */
      for (const d of two) if (d.over >= 0.5) arm(d, d.afar, 6);
      if (!lifting) box();
      for (const d of two) if (d.over < 0.5) { arm(d, d.afar, 6); arm(d, d.near, -5); }
      for (const d of two) { const g = Q(d.X, 0, ZR), k = S * cs * g[2]; x.save(); x.translate(g[0], g[1]); x.scale(k * d.f, k); stand(x, e / k, d.ph, d.walk, d.look); x.restore(); }
      for (const d of two) if (d.over >= 0.5) arm(d, d.near, -5);
      /* a slice falls out, and a small one comes for it, sits down and eats */
      if (u > DROP) {
        const v = at(u, DROP, DROP + 0.34), z = ZR - 5, X = -13, a = Math.min(X, X - (KID - u) * 210), sit = a >= X ? soft(at(u, KID, KID + 0.2)) : 0, up = soft(at(u, KID + 0.05, KID + 0.4)), chew = u < 40 && up === 1 ? Math.abs(Math.sin(u * 7)) : 0, g = Q(X, 0, z), k = 0.78 * S * cs * g[2], from = Q(0, HI - 2, z), land = Q(X + 13, 0, z), hand = [g[0] + 19 * k, g[1] + (6 - 26 + chew) * k], w = e;
        const lie = () => { const p = up ? [mix(land[0], hand[0], up), mix(land[1], hand[1], up)] : [mix(from[0], land[0], v), mix(from[1], land[1], v * v)]; slice(x, p[0], p[1], 0.95 * k, up ? mix(2.6, Math.PI / 2 + 0.55, up) : 0.3 + 2.3 * v, w, up ? mix(0.5, 1, up) : mix(1, 0.5, v ** 4)); };
        if (a > o.left - 30) { const q = Q(a, 0, z); x.fillStyle = 'rgba(6,10,20,.32)'; x.beginPath(); x.ellipse(q[0], q[1], 13 * k, 3 * k, 0, 0, TAU); x.fill(); x.save(); x.translate(q[0], q[1]); x.scale(k, k); const W = e / k;
          if (sit < 0.5) { stand(x, W, u * 19, u < KID ? 1 : 0, 0.15); x.restore(); lie(); }
          else { tail(x, W, 6); x.translate(0, 6); pen(x, [[1, -12], [12, -15, 15, -9]], G, 6, 2 * W); body(x, W); pen(x, [[-3, -11], [10, -13, 13, -8]], G, 6, 2 * W); oval(x, 17, -9.5, 2.7, 4, D, W); oval(x, 14, -8, 2.7, 4, D, W); head(x, W, 0.05 + 0.05 * chew); x.restore(); lie(); x.save(); x.translate(g[0], g[1]); x.scale(k, k); x.translate(0, 6); const b = [mix(11, 15, up), mix(-12, -21 + chew, up)]; pen(x, [[0, -24], [mix(8, 5, up), -16, b[0], b[1] + 1]], G, 4.6, 2 * W); oval(x, b[0], b[1], 3, 2.7, D, W); x.restore(); } } else lie();
      }
    }
    return { draw, lid, long: 6.6 };
  })();
  return E;
})();
