/* A hand with orange arrows, in two places: the first round of a game, and whatever can be dragged in a simulation. The simulations are at the end of this file.

   GAMES. The first time: a hand shows what to do. After Start, a hand and an orange arrow show where a student's answer goes, one step at a time: slide this or
   type here, drag this, tap this, and then the main button. The model is the drag arrow on the field hockey rink. (Johnson, Dec 27: "make sure to have
   something similar for the first round ... a small little pointer or an arrow in terms of what to do and where the input goes.")
   A step is over as soon as the student does it, and it all ends with the first press of the main button. It is there in the first round every time the page is
   opened, because students forget (Johnson, Dec 27: "Let's just make it when it's the first round"). Nothing is remembered on the device. Starting over from round
   one shows it again, and so do coming back to the game while still in the first round, and How to play.
   It moves nothing and gives nothing away: the hand slides a pale copy of the slider's thumb a little way along, never to the answer. It takes no presses, and has no words.

   Most games need nothing. The steps come from what stands on the picture: each slider or choice there, in order, then the main button.
   TO GIVE A GAME ITS OWN STEPS: add its page to BOOK, or set window.POINT = [...] in the page (where a step needs the page's own variables). A step is one of these:
     '#id'          the button, choice, box or slider with this id (or any selector). A slider: slide it or type in its box. Anything else: tap it
     'answer'       every slider and choice on the picture, in order, as in the games with no entry
     'go'           the main button
     () => spot     a place in the drawing, in the picture's own units: { x, y } to tap, with drag: [dx, dy] to drag both ways along that line, with turn: r to
                    drag round in a circle of that radius (from: its angle, up is minus). null while there is nothing to show.
                    A press near it ends the step. With stay: true it goes on until the function gives false
   At most three steps. [] shows nothing, for a game where the first thing to do is plain to see, or one with a hint of its own.
   Test: Point.at is the step that shows, or -1.

   SIMULATIONS. On the Simulation tab, or on a page with no tabs, the same hand shows what can be dragged in the picture and which way it goes (Johnson, Dec 27: "Make sure
   that there's a finger with arrows ... because some of them are not obvious that you can use them. In addition to the slider."). It adds no dragging: a page says what it already has,
     window.DRAGS = () => [ item, ... ]     only what can be dragged at this moment, in the picture's own units
       id    a name. Once the student drags it, or another of near, the hand doesn't show it again until the page is opened again
       x, y  where the hand takes it. W: the width that these units count from (the picture's own if left out). c: the element they are in (the picture if left out)
       how   'ew' or 'ns': along that line. 'all': any way. 'rim': round (x, y), the hand at radius r and angle a. 'to': from here to the place [x, y] in to. 'view': turns a 3D picture
       a     degrees, y down: turns the arrows of 'all'. skip: one arrow left out, where it would run over a label or an arrow (0 is along a, then clockwise). gap: from (x, y) to where the arrows start. up: true brings the hand in from above, where its words are below
       near  the other places that count as this item. all: true where the whole picture does. bare: true where the page draws arrows of its own
     The dots and the things (own: true) that Drag (drag.js) looks after need no line in the page. In a game, a slider whose thing can be dragged is shown in turn: the thing, the slider, the box.
   So that the picture stays calm: one item at a time, two short rounds each, then a rest. It steps aside for any press, key or slider, and after SHOWS times it stays away.
   Test: DragHand.on is the item that shows, or ''. */
(() => {
  const pic = () => document.querySelector('.stage canvas');
  /* what drag.js can take hold of itself: the laser, the spear, a rod. One for each name */
  const things = () => { const c = pic(), l = window.Drag && Drag.things && c ? Drag.things(c).filter(h => h.hint !== false) : [], seen = {}; return l.filter(h => !seen[h.key] && (seen[h.key] = 1)).map(h => {
    const m = h.at || (h.seg ? h.seg.slice(0, 2).reduce((a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]) : [h.x, h.y]), W = c._dw || c.W, u = h.turn, q = { id: h.key, W, gap: h.gap || (h.box ? (h.how === 'ns' ? h.box[3] : h.box[2]) / 2 : h.R || 8) + 7, near: l.filter(o => o.key === h.key).map(o => o.at || [o.x, o.y]), x: m[0], y: m[1], how: h.how || 'all', skip: h.skip, up: h.up, only: h.only, a: h.a, ways: h.ways, ids: Object.keys(h.set || {}).concat(h.ids || []) };
    return u ? { ...q, x: u[0], y: u[1], how: 'rim', r: Math.hypot(m[0] - u[0], m[1] - u[1]), a: Math.atan2(m[1] - u[1], m[0] - u[0]) * 180 / Math.PI } : q; }); };
  /* the drawing: a hand (0, 0 is the tip of its finger), arrows and dashed rings, over the page. Under it everything can be pressed */
  const INK = '#142030', OR = '#ff8f26', HAND = 'M-4.200 4Q-4.200 -1 0 -1Q4.200 -1 4.200 4L4.200 17Q5.200 14.400 8 14.900Q11 15.500 11 19Q12.400 16.900 15 17.600Q17.600 18.400 17.600 21.600Q19 20.200 21 21.200Q23.200 22.400 23.200 25.400L23 33Q22.600 44 13 44L6 44Q0 44 -4 38L-11.400 27.600Q-13.200 24.200 -10.400 22.600Q-7.600 21.400 -5.600 24L-4.200 26Z', FOLDS = 'M4.200 17V25.500M11 19V26M17.600 21.600V27.500';
  const NS = 'http://www.w3.org/2000/svg', css = document.createElement('style');
  css.textContent = '.pt{position:fixed;inset:0;width:100%;height:100%;z-index:61;pointer-events:none;overflow:hidden}.pt[hidden]{display:none!important}@media print{.pt{display:none}}'; document.head.append(css);
  const layer = () => { const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'pt'); svg.setAttribute('aria-hidden', 'true'); svg.setAttribute('stroke-linejoin', 'round'); svg.setAttribute('stroke-linecap', 'round'); svg.setAttribute('hidden', ''); document.body.append(svg); return svg; };
  const n1 = v => v.toFixed(1), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), soft = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const both = (d, w, fill) => `<path d="${d}" fill="${fill ? INK : 'none'}" stroke="${INK}" stroke-width="${w + 3.4}"/><path d="${d}" fill="${fill ? OR : 'none'}" stroke="${fill ? 'none' : OR}" stroke-width="${w}"/>`;
  const head = (x, y, a, w) => { const P = (u, v) => `${n1(x + u * Math.cos(a) - v * Math.sin(a))} ${n1(y + u * Math.sin(a) + v * Math.cos(a))}`, d = `M${P(0, -w * 1.5)}L${P(w * 2.2, 0)}L${P(0, w * 1.5)}Z`; return `<path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="3.4"/><path d="${d}" fill="${OR}"/>`; };
  const dash = d => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="4.4" stroke-dasharray="6 6"/><path d="${d}" fill="none" stroke="${OR}" stroke-width="2.6" stroke-dasharray="6 6"/>`;
  const oval = (x, y, r) => `M${n1(x - r)} ${n1(y)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`, frame = (b, m) => { const x = b.left - m, y = b.top - m, w = b.width + 2 * m, h = b.height + 2 * m, r = Math.min(13, h / 2); return `M${n1(x + r)} ${n1(y)}h${n1(w - 2 * r)}a${r} ${r} 0 0 1 ${r} ${r}v${n1(h - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${r}h${n1(2 * r - w)}a${r} ${r} 0 0 1 ${-r} ${-r}v${n1(2 * r - h)}a${r} ${r} 0 0 1 ${r} ${-r}z`; };
  const hand = (x, y, k, see, press, a = -24) => `<g opacity="${n1(see * 10) / 10}" transform="translate(${n1(x + (1 - press) * (a > 90 ? -7 : 7))} ${n1(y + (1 - press) * (a > 90 ? -9 : 9))}) rotate(${a}) scale(${k})"><path d="${HAND}" fill="#f4c9a0" stroke="${INK}" stroke-width="${2 / k}"/><path d="${FOLDS}" fill="none" stroke="${INK}" stroke-width="${1.5 / k}"/></g>`;
  const ripple = (x, y, t) => t <= 0 || t >= 1 ? '' : `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(5 + 17 * t)}" fill="none" stroke="${OR}" stroke-width="${n1(3.5 * (1 - t) + 0.5)}" opacity="${n1((1 - t) * 10) / 10}"/>`;

  const T = 3.6, seen = t => still ? 1 : Math.min(1, t / 0.25) * (1 - clamp((t - 3.1) / 0.3, 0, 1)); /* one round of the hand: it comes and goes */

  /* ---------------------------------------- the first round of a game ---------------------------------------- */
  function games() {
  const NONE = [];
  const BOOK = {
    'electric-field-lines': NONE, /* its own hint */
    'right-hand-rules': NONE, /* the answers are the buttons */
    'heating-curve': ['#ga', 'go'],
    'resonance': ['#ga', 'go'],
    'chain-reaction': ['go', '#gr'],
    'sound-waves': ['#gcl', 'answer', 'go'],
    'refraction': ['#ga', 'go'],
    'double-slit': ['#gr', '#gs', 'go'],
    'circuits': [() => LightsOut.spot()], /* one wire, to show how. The rest is the puzzle */
    /* flight-in-wind, motion-graphs and collisions-2d have places in the drawing, so their steps are in the pages: window.POINT */
  };
  const page = location.pathname.split('/').pop().replace(/\.html$/, ''), tabs = document.querySelector('.gt'), stage = document.querySelector('.stage'), panel = document.querySelector('.panel');
  if (!tabs || !stage || !panel || window.Point) return;
  const game = tabs.querySelectorAll('button')[1], $ = id => document.getElementById(id), main = $('ggo') || $('go'); if (!game || !main) return;
  const plan = () => window.POINT || BOOK[page] || ['answer', 'go']; if (!plan().length) return;
  const svg = layer();

  /* one round of the hand, t in seconds. tap: it comes, presses twice and goes. slide: it takes the thumb along, then shows the box to type in */
  const tapAt = (x, y, k, t, a = 0.5) => { const p = still ? 1 : Math.max(soft((t - a) / 0.2) - soft((t - a - 0.3) / 0.2), soft((t - a - 0.8) / 0.2) - soft((t - a - 1.1) / 0.2)); return (still ? '' : ripple(x, y, (t - a - 0.2) / 0.6) + ripple(x, y, (t - a - 1) / 0.6)) + hand(x, y, k, seen(t), p); };
  function slide(r, b, k, t, n) {
    const q = r.getBoundingClientRect(), box = b && b.getBoundingClientRect(), typing = box && box.width && n % 2 === 1;
    if (typing) return dash(frame(box, 2)) + tapAt(box.left + box.width * 0.5, box.top + box.height * 0.6, k, t);
    const f = (r.value - r.min) / (r.max - r.min || 1), d = matchMedia('(max-width:880px),(pointer:coarse)').matches ? 28 : 22, x = q.left + d / 2 + f * (q.width - d), y = q.top + q.height / 2, two = r.min < 0 && r.max > 0, way = f > 0.6 ? -1 : 1, far = clamp(q.width * (two ? 0.24 : 0.34), 34, 110), at = x + far * (two ? still ? 0 : Math.sin(clamp((t - 0.8) / 1.8, 0, 1) * Math.PI * 2) : way * soft((still ? 9 : t - 0.8) / 1.3)), arm = w => { const e = x + w * (far + d / 2 + 4); return both(`M${n1(x + w * (d / 2 + 3))} ${n1(y)}H${n1(e - w * 6)}`, 4.5) + head(e - w * 6, y, w < 0 ? Math.PI : 0, 4.5); }; /* a slider with a left and a right is taken both ways, so that the hand sides with neither */
    return (two ? arm(-1) + arm(1) : arm(way)) + `<circle cx="${n1(at)}" cy="${n1(y)}" r="${d / 2 - 1.5}" fill="#fff" fill-opacity=".85" stroke="${OR}" stroke-width="3"/>` + hand(at + 1, y + 3, k, seen(t), still ? 1 : soft((t - 0.4) / 0.25) - soft((t - 2.4) / 0.25));
  }
  function spot(s, k, t) {
    const c = pic(), b = c.getBoundingClientRect(), z = b.width / (c.W || b.width), x = b.left + s.x * z, y = b.top + s.y * z; if (y > b.bottom || y < b.top) return '';
    const go = still ? 0.6 : Math.sin(clamp((t - 0.7) / 2, 0, 1) * Math.PI * 2);
    if (s.turn) { const r = Math.max(26, s.turn * z), P = a => [x + r * Math.cos(a), y + r * Math.sin(a)], w = clamp(34 / r, 0.3, 0.95), [a, e] = [s.from - w, s.from + w], p = P(a), q = P(e), h = P(s.from + go * w); return both(`M${p.map(n1).join(' ')}A${n1(r)} ${n1(r)} 0 0 1 ${q.map(n1).join(' ')}`, 4.5) + head(...p, a - Math.PI / 2, 4.5) + head(...q, e + Math.PI / 2, 4.5) + hand(h[0] + 1, h[1] + 2, k, seen(t), still ? 1 : soft((t - 0.4) / 0.2) - soft((t - 2.8) / 0.2)); }
    if (s.drag) { const [u, v] = s.drag, l = Math.hypot(u, v), g = s.gap || 14, i = u / l, j = v / l, a = Math.atan2(v, u), arm = m => both(`M${n1(x + m * i * g)} ${n1(y + m * j * g)}L${n1(x + m * i * l)} ${n1(y + m * j * l)}`, 5) + head(x + m * i * l, y + m * j * l, m < 0 ? a + Math.PI : a, 5); const e = s.only ? s.only * Math.abs(go) : go; return (s.only ? arm(s.only) : arm(-1) + arm(1)) + hand(x + e * u * 0.8 + (s.only ? 8 : 0), y + e * v * 0.8 + (s.only ? 0 : 4), k, seen(t), still ? 1 : soft((t - 0.4) / 0.2) - soft((t - 2.8) / 0.2), s.only ? -84 : -24); }
    return dash(oval(x, y, 15)) + (s.hold ? hand(x, y + 2, k, 1, 1) : tapAt(x, y + 2, k, t));
  }

  /* the steps, one after the other */
  const inGame = () => game.getAttribute('aria-pressed') === 'true', off = e => !e || !e.isConnected || e.closest('[hidden],.ds-x') || e.disabled;
  let on = true, list = null, at = 0, t = 0, n = 0, opened = 0, up = false, last = 0, quiet = 0, changed = null, shown = false, away = false, was = 0;
  const over = () => { if (!on) return; on = false; hide(); }, again = () => { on = true; list = null; pulled.clear(); };
  const hide = () => { if (shown) { shown = false; svg.setAttribute('hidden', ''); svg.innerHTML = ''; } };
  const steps = () => { const a = []; for (const s of plan()) { if (s === 'answer') { for (const c of document.querySelectorAll('.ds>*')) if (!off(c) && !off(c.querySelector('input,button'))) a.push(c); } else a.push(s === 'go' ? main : typeof s === 'string' ? document.querySelector(s) : s); } return a.filter(Boolean).slice(0, 4); };
  const home = s => s.closest && (s.closest('.ctl') || s), pulled = new Set(), next = () => { do at++; while (list[at] && list[at].querySelector && pulled.has((list[at].querySelector('input[type=range]') || list[at]).id)); /* one pull can set two sliders: the hand doesn't ask for the second one again */ t = n = 0; changed = null; quiet = 0; if (at >= list.length) over(); };
  const mine = e => { const s = on && list && list[at]; return s && typeof s !== 'function' && e.target.closest && home(s).contains(e.target) ? s : null; };
  /* the student is at it: the hand steps aside at once. The step is over a moment after the value has changed, or with the press of the button */
  for (const k of ['pointerdown', 'focusin', 'keydown']) addEventListener(k, e => { if (mine(e) && (k !== 'focusin' || e.target.matches('input:not([type=range])'))) quiet = 6; }, true); /* some pages put the focus on a slider themselves */
  addEventListener('input', e => { if (window.Drag && Drag.grabbed) pulled.add(e.target.id); if (mine(e) && (e.isTrusted || quiet > 0.6 || window.Drag && Drag.grabbed)) { quiet = 6; changed = performance.now(); } }, true);
  /* the round, where a game says it: "Jump 1 of 5", "Ride 2: ...". 0 where it doesn't */
  const round = () => { for (const t of [window.Game && Game.text, ...['gnote', 'gname'].map(i => $(i) && $(i).textContent)]) { const m = /\b(?:Level|Job|Lock|Leg|Rink|Jet|Round|Jump|Crossing|Place|Ride|Shift|Run|Door|Car|Throw|Swing|Mission|Case|Hunt|Stone|Order) (\d+)\b/.exec(t || ''); if (m) return +m[1]; } return 0; };
  /* still in the first round: it says so, or nothing is won yet */
  const first = () => { const n = round(); if (n) return n === 1; const e = $('score') || $('hscore'), m = e && /(\d+) (?:of|points)/.exec(e.textContent); return !m || m[1] === '0'; };
  const AFRESH = /^\s*(?:New (?:match|shift|party|trip|night|show|set|park|hunt|round)\b|Start over|Play again|Reset score)/i;
  addEventListener('click', e => {
    if (!e.target.closest) return; const b = e.target.closest('button'); if (b && inGame() && AFRESH.test(b.textContent) && !b.disabled) return again();
    if (!on || !list) return; const s = list[at];
    if (b === main) { const i = list.indexOf(main); if (i < 0 || i === list.length - 1) return over(); at = i; return next(); }
    if (mine(e) && b && !(home(s).querySelector('input[type=range]'))) next();
  }, true);
  stage.addEventListener('pointerdown', e => { if (!(on && list && typeof list[at] === 'function' && e.target === pic())) return; const v = now(); if (!v) return; const b = pic().getBoundingClientRect(), z = b.width / (pic().W || b.width); if (Math.hypot(e.clientX - b.left - v.x * z, e.clientY - b.top - v.y * z) > 90 + (v.turn || 0) * z) return; if (v.stay) { quiet = 0.8; hide(); } else next(); }, true);
  /* the thing in the picture that this slider moves, every third time (the slider and its box in between) */
  const thing = (r, n) => { const q = n % 3 ? null : things().find(q => q.ids.includes(r.id)); if (!q) return null; const c = pic(), b = c.getBoundingClientRect(), z = (c.W || b.width) / q.W, l = q.gap * z + (innerWidth < 600 ? 17 : 22), w = q.ways && q.ways[r.id]; if (w) return w.turn ? { x: w.turn[0] * z, y: w.turn[1] * z, turn: Math.hypot(q.x - w.turn[0], q.y - w.turn[1]) * z, from: Math.atan2(q.y - w.turn[1], q.x - w.turn[0]) } : { x: q.x * z, y: q.y * z, gap: q.gap * z, drag: w.drag.map(v => v * l) }; return q.how === 'rim' ? { x: q.x * z, y: q.y * z, turn: q.r * z, from: q.a * Math.PI / 180 } : { x: q.x * z, y: q.y * z, gap: q.gap * z, only: q.only, drag: q.how === 'ns' ? [0, l] : [l, 0] }; };
  /* a thing that comes up only in a later round (the boat that starts upstream, the parachute) is shown once too, for two short rounds of the hand */
  const met = new Set(), name = k => String(k).replace(/[0-9]+$/, ''); let rest = 0, lt = 0; for (const k of ['pointerdown', 'keydown']) addEventListener(k, () => { rest = 5; }, true);
  function later(dt) {
    if (window.Drag && Drag.grabbed) { met.add(name(Drag.grabbed)); rest = 1; } if (rest > 0) { rest -= dt; lt = 0; return hide(); }
    const q = things().find(q => !met.has(name(q.id))), r = q && q.ids.map($).find(e => e && e.type === 'range'), s = r && thing(r, 0); if (!s) { lt = 0; return hide(); }
    lt += dt; if (lt > 2 * T) { met.add(name(q.id)); lt = 0; return hide(); } const d = spot(s, innerWidth < 600 || innerHeight < 500 ? 0.7 : 0.85, lt % T); if (!d) return hide(); svg.innerHTML = d; if (!shown) { shown = true; svg.removeAttribute('hidden'); }
  }
  const now = () => { const s = list && list[at]; if (typeof s !== 'function') return s && !off(s) ? s : null; try { return s(); } catch (e) { return null; } };

  /* the start screen and How to play stop the page's clock, so they are watched here and not in the frames */
  const cover = () => { const c = stage.classList.contains('gi-on'); if (c === up) return; up = c; if (c) { opened++; hide(); } else { list = null; if (opened > 1) on = true; } };
  new MutationObserver(cover).observe(stage, { attributes: true, attributeFilter: ['class'] });
  function frameOf(ms) {
    requestAnimationFrame(frameOf); const dt = Math.min(0.1, (ms - last) / 1000); last = ms;
    cover(); if (!inGame()) { hide(); list = null; away = true; return; } if (up) return hide();
    if (away) { away = false; was = 0; if (first()) on = true; } const n1st = round(); if (n1st && n1st !== was) { if (n1st > 1) over(); else if (was > 1) again(); was = n1st; }
    if (document.querySelector('dialog[open]')) return hide(); if (!on) return later(dt);
    if (!list) { const a = steps(); if (plan().includes('answer') && !a.some(s => s !== main && typeof s !== 'function' && s.matches('.ds>*'))) return hide(); /* something is moving: wait until the sliders are free again */ list = a; at = 0; t = n = 0; changed = null; quiet = 0.5; }
    if (window.Drag && Drag.grabbed) { quiet = Math.max(quiet, 1.2); met.add(name(Drag.grabbed)); } if (quiet > 0) { quiet -= dt; hide(); const a = document.activeElement; if (changed && performance.now() - changed > 1300 && !(a && a.matches('.ty input') && performance.now() - changed < 2600)) next(); else if (quiet <= 0 && a && a.matches('.ty input')) quiet = 1; return; }
    const s = now(); if (s === false) return next(); const nx = document.querySelector('.dk'); if (!s || nx && nx.classList.contains('dk-n')) { hide(); return; }
    t += dt; if (t > T) { t = 0; n++; } const k = innerWidth < 600 || innerHeight < 500 ? 0.7 : 0.85; let d = '';
    if (typeof list[at] === 'function') d = spot(s, k, t);
    else {
      const r = s.matches('input[type=range]') ? s : s.querySelector('input[type=range]'), e = r || s, b = e.getBoundingClientRect(), bar = document.querySelector('.sb-top'), top = bar && !document.documentElement.classList.contains('full') && getComputedStyle(bar).position === 'sticky' ? bar.getBoundingClientRect().bottom : 0;
      /* below the screen: a small arrow at the right edge points down to it */
      if (b.width && b.top >= innerHeight - 24) { const y = innerHeight - 66 + (still ? 0 : 7 * Math.sin(t * Math.PI * 2 / 1.2)), x = innerWidth - 30; d = both(`M${x} ${n1(y)}V${n1(y + 24)}`, 5) + head(x, y + 24, Math.PI / 2, 5); }
      else if (b.width && b.top >= top) d = r && thing(r, n) ? (t > 1 && met.add(name(things().find(q => q.ids.includes(r.id)).id)), spot(thing(r, n), k, t)) : r ? slide(r, home(r).querySelector('.ty input'), k, t, thing(r, 0) ? n % 3 - 1 : n) : dash(frame(b, 4)) + tapAt(b.left + b.width * (s.tagName === 'BUTTON' ? 0.82 : 0.5), b.top + b.height * 0.66, k, t);
    }
    if (!d) return hide(); svg.innerHTML = d; if (!shown) { shown = true; svg.removeAttribute('hidden'); }
  }
  window.Point = { get at() { return shown ? at : -1; }, get list() { return list; }, again };
  requestAnimationFrame(frameOf);
  }

  /* ---------------------------------------- what can be dragged in a simulation ---------------------------------------- */
  function sims() {
    const stage = document.querySelector('.stage'), tabs = document.querySelector('.gt'), sim = tabs && tabs.querySelector('button'); if (!stage || window.DragHand) return;
    const ROUNDS = 2, GAP = 1, REST = 14, SHOWS = 6, svg = layer(), done = new Set(), coarse = matchMedia('(pointer:coarse)').matches;
    let on = '', wait = 1.6, t = 0, last = 0, turn = 0, shows = 0, hold = null, eased = null;
    const hide = () => { if (on) { on = ''; svg.setAttribute('hidden', ''); svg.innerHTML = ''; } }, aside = s => { hide(); t = 0; eased = null; wait = Math.max(wait, s); };
    /* the dots of drag.js count as one item: any of them shows how the rest go */
    const dots = () => { const c = pic(), l = window.Drag && Drag._list && c ? Drag._list(c).filter(h => !h.off) : []; if (!l.length) return []; const m = l[Math.floor((l.length - 1) / 2)]; return [{ id: 'dots', x: m.x, y: m.y, how: 'all', gap: 17, near: l.map(h => [h.x, h.y]), W: c._dw || c.W, slow: true }]; };
    const items = () => { try { return (window.DRAGS ? DRAGS() : []).concat(things(), dots()).filter(q => q && isFinite(q.x) && isFinite(q.y)); } catch (e) { return []; } };
    const place = q => { const c = q.c || pic(), b = c.getBoundingClientRect(), z = b.width / (q.W || c.W || b.width); return { b, z, P: (x, y) => [b.left + x * z, b.top + y * z] }; };

    /* what the student does. A press beside an item that moves on far enough is a drag of that item */
    addEventListener('pointerdown', e => {
      hold = null; const n = stage.contains(e.target) && !e.target.closest('.vw,.gi') ? items() : []; aside(6); let best = 54;
      for (const q of n) { const { P } = place(q); if (q.all) { if (!hold) hold = { id: q.id, x: e.clientX, y: e.clientY }; continue; } for (const v of [[q.x, q.y], ...(q.near || [])]) { const p = P(...v), d = Math.hypot(p[0] - e.clientX, p[1] - e.clientY) - (q.pad || 0) * place(q).z; if (d < best) { best = d; hold = { id: q.id, x: e.clientX, y: e.clientY }; } } }
    }, true);
    addEventListener('pointermove', e => { if (hold) { wait = Math.max(wait, 3); if (Math.hypot(e.clientX - hold.x, e.clientY - hold.y) > 9) { done.add(hold.id); hold = null; } } }, true);
    for (const k of ['pointerup', 'pointercancel']) addEventListener(k, () => { hold = null; }, true);
    addEventListener('input', e => { if (e.isTrusted) aside(8); }, true); addEventListener('keydown', () => aside(8), true);

    const ways = (x, y, angles, gap, len) => angles.map(a => { const c = Math.cos(a), s = Math.sin(a); return both(`M${n1(x + c * gap)} ${n1(y + s * gap)}L${n1(x + c * (gap + len))} ${n1(y + s * (gap + len))}`, 4) + head(x + c * (gap + len), y + s * (gap + len), a, 4); }).join('');
    const arc = (P, a, b) => { const p = P(a), q = P(b), m = Array.from({ length: 13 }, (_, i) => P(a + (b - a) * i / 12)), u = P(a + (b - a) * 0.04), v = P(b - (b - a) * 0.04); return both('M' + m.map(w => w.map(n1).join(' ')).join('L'), 4) + head(...p, Math.atan2(p[1] - u[1], p[0] - u[0]), 4) + head(...q, Math.atan2(q[1] - v[1], q[0] - v[0]), 4); };
    function show(q, k, t) {
      const { b, z, P } = place(q); if (!b.width) return ''; let [x, y] = P(q.x, q.y); if (q.slow) { eased = eased || [x, y]; const w = still ? 1 : 0.06; eased[0] += (x - eased[0]) * w; eased[1] += (y - eased[1]) * w; [x, y] = eased; }
      const bar = document.querySelector('.sb-top'), top = bar && getComputedStyle(bar).position === 'sticky' && !document.documentElement.classList.contains('full') ? bar.getBoundingClientRect().bottom : 0; if (y < Math.max(b.top, top + 8) || y > Math.min(b.bottom, innerHeight - 20) || x < b.left || x > b.right) return '';
      const D = Math.PI / 180, c0 = pic(), gap = (q.gap || 14) * Math.max(q.W === c0.W || !q.W ? z : b.width / (c0.W || b.width), 0.8), len = innerWidth < 600 ? 15 : 19, a = (q.a || 0) * D, tilt = q.up ? 156 : -24, press = still ? 1 : hug(t, 0.35, 2.8), see = still ? 1 : seen(t), wave = still ? 0 : Math.sin(clamp((t - 0.6) / 2, 0, 1) * Math.PI * 2);
      const H = (u, v) => hand(u + 1, v + 2, k, see, press, tilt), fade = d => `<g opacity="${n1(see * 10) / 10}">${d}</g>`;
      if (q.how === 'ew' || q.how === 'ns') { const g = q.how === 'ew' ? 0 : Math.PI / 2; return (q.bare ? '' : fade(ways(x, y, [g, g + Math.PI], gap, len))) + H(x + Math.cos(g) * wave * 26, y + Math.sin(g) * wave * 26); }
      if (q.how === 'rim') { const r = q.r * z, w = clamp(38 / r, 0.3, 0.9), Q = (v, m = 1) => [x + r * m * Math.cos(v), y + r * m * Math.sin(v)]; return fade(arc(Q, a - w, a + w)) + H(...Q(a + wave * w * 0.8)); }
      if (q.how === 'to') { const e = P(...q.to), u = [(x + e[0]) / 2, (y + e[1]) / 2 - Math.hypot(e[0] - x, e[1] - y) * 0.2], B = v => [0, 1].map(i => (1 - v) ** 2 * [x, y][i] + 2 * v * (1 - v) * u[i] + v * v * e[i]), l = Math.hypot(e[0] - x, e[1] - y), s0 = Math.min(0.4, gap / l), g = still ? 0.45 : soft((t - 0.7) / 1.8), m = Array.from({ length: 21 }, (_, i) => B(s0 + (0.94 - s0) * i / 20)), v = m[18], w = m[20]; return fade(both('M' + m.map(c => c.map(n1).join(' ')).join('L'), 4) + head(...w, Math.atan2(w[1] - v[1], w[0] - v[0]), 4)) + H(...B(g)); }
      if (q.how === 'view') { const R = innerWidth < 600 ? 34 : 46, fl = coarse && q.flat, h = arc(v => [x + R * Math.cos(v), y - R * 0.12 + R * 0.4 * Math.sin(v)], 158 * D, 22 * D), up = fl ? '' : ways(x, y, [-Math.PI / 2], R * 0.42, len) + ways(x, y, [Math.PI / 2], R * 0.62, len); return fade(h + up) + H(x + wave * R * 0.8, y + R * 0.28 * Math.cos(wave * 0.9)); }
      /* any way: first along one line, then across it */
      const w1 = still ? 0 : Math.sin(clamp((t - 0.6) / 1.1, 0, 1) * Math.PI * 2), w2 = still ? 0 : Math.sin(clamp((t - 1.7) / 1.1, 0, 1) * Math.PI * 2), m = 17;
      return fade(ways(x, y, [0, 1, 2, 3].filter(i => i !== q.skip).map(i => a + i * Math.PI / 2), gap, len)) + H(x + m * (w1 * Math.cos(a) - w2 * Math.sin(a)), y + m * (w1 * Math.sin(a) + w2 * Math.cos(a)));
    }
    const hug = (t, a, b) => soft((t - a) / 0.25) - soft((t - b) / 0.25);
    const free = () => (!sim || sim.getAttribute('aria-pressed') === 'true') && !stage.classList.contains('gi-on') && !document.querySelector('dialog[open]') && !document.hidden;
    function frameOf(ms) {
      requestAnimationFrame(frameOf); const dt = Math.min(0.1, (ms - last) / 1000); last = ms;
      if (window.Drag && Drag.grabbed) { done.add(Drag.grabbed); aside(6); }
      if (!free() || shows >= SHOWS) { hide(); wait = Math.max(wait, 1.2); t = 0; return; } if (wait > 0) { hide(); wait -= dt; return; }
      const l = items().filter(q => !done.has(q.id)); if (!l.length) return hide(); if (turn >= l.length) turn = 0; const q = l[turn], d = show(q, innerWidth < 600 || innerHeight < 500 ? 0.7 : 0.85, t % T); if (!d) { hide(); if (l.length > 1) turn++; wait = 0.5; return; }
      svg.innerHTML = d; if (!on) svg.removeAttribute('hidden'); on = q.id; t += dt;
      if (t > T * ROUNDS) { turn++; hide(); t = 0; eased = null; wait = GAP; if (turn >= l.length) { turn = 0; shows++; wait = REST; } }
    }
    window.DragHand = { get on() { return on; }, items, done, now() { wait = 0; t = 0; } }; requestAnimationFrame(frameOf);
  }
  games(); sims();
})();
