/* The Quiz tab of a simulation page: about five questions a round, each one a moving picture. Students tap the picture, or one of three
   choices under it. After an answer the picture plays on to show what happens, with one line on why. Nothing is saved or sent.
   Load it after kit.js, the page's own scripts and quiz-button.js, then the page's own questions from assets/quiz/. A page without a game
   gets the tabs Simulation and Quiz. A page with a game keeps its two tabs, and there the quiz opens over the simulation. Both have the Quiz
   button in the window's bar. While the quiz is open the simulation stands still and is silent, exactly as the student left it.
   An address that ends in #quiz opens the quiz.

   Quiz.setup({ note, ask: [{ id, make(r) { return q; } }] })      five different ones make a round; make is called afresh each time
   r   r.pick(list), r.int(a, b), r.num(a, b, step), r.flip(), r.mix(list)      random choices
   q   ask      the question, one short sentence
       see      what the picture shows, for a student who can't see it. No answer in it
       opts     three choices under the picture, or
       spots    the names of the places on the picture that can be tapped, for the same student
       right    the number of the right one, from 0
       why      one short line, shown after any answer. Or why(i), with the student's choice
       draw(g)  draws one frame. g.x, g.W, g.H, g.nar (a phone), g.dt, g.t (seconds since the question came up),
                g.a (seconds since the answer, or -1), g.done, g.pick; g.spot(i, x, y, w, h) puts place i around (x, y)
       end      where the picture jumps to when a student has asked for less motion: a, in seconds (3)
   Helpers for the pictures are on Quiz.art. */
window.Quiz = (() => {
  const { C, clamp, fit, back, txt, rr, line, disc, arrow, sym, width, reduce, TAU } = Kit, N = 5;
  const stage = document.querySelector('.stage'), panel = document.querySelector('.panel'), sim = document.querySelector('.sim'), $ = s => box.querySelector(s);
  const css = document.createElement('style'); css.textContent = `
.qz{background:#0b1322;color:#e9eef6}
.qz-q{display:flex;align-items:center;gap:14px;min-height:62px;padding:9px 16px 8px;box-sizing:border-box}
.qz-q h2{flex:1;margin:0;font:750 20px/1.22 "Hanken Grotesk",system-ui,sans-serif;text-wrap:balance;outline:0}
.qz-d{display:flex;gap:6px;flex:none}.qz-d i{display:grid;place-items:center;width:20px;height:20px;border-radius:50%;border:2px solid #5b6b84;box-sizing:border-box;font:800 12px/1 "Hanken Grotesk",system-ui,sans-serif;color:#0b1322}
.qz-d .now{border-color:#fff}.qz-d .ok{background:#3ddc84;border-color:#3ddc84}.qz-d .no{background:#ff9aa4;border-color:#ff9aa4}
.qz-pic{position:relative}.qz-s{position:absolute;margin:0;padding:0;border:0;border-radius:12px;background:none;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
.qz-s:focus-visible{outline:3px solid #22b8f0;outline-offset:2px}.qz-s:disabled{cursor:default;pointer-events:none}
.qz-f{display:flex;align-items:center;justify-content:center;gap:12px;min-height:80px;padding:10px 16px 12px;box-sizing:border-box}.qz-f [hidden]{display:none!important}
.qz-o{display:flex;flex:1;gap:10px}.qz-o button{flex:1 1 0;min-height:50px;padding:5px 10px;border:2px solid #5b6b84;border-radius:12px;background:#1a2338;color:#fff;font:700 16px/1.15 "Hanken Grotesk",system-ui,sans-serif;text-wrap:balance;cursor:pointer;touch-action:manipulation}
.qz-o button:hover{border-color:#ffd60a;background:#24304c}.qz-o button:focus-visible,.qz-b:focus-visible{outline:3px solid #22b8f0;outline-offset:2px}
.qz-h{flex:1;margin:0;color:#b9c4d6;font:600 16px/1.3 "Hanken Grotesk",system-ui,sans-serif;text-align:center}
.qz-r{flex:1;margin:0;font:500 16.5px/1.32 "Hanken Grotesk",system-ui,sans-serif;text-wrap:pretty}.qz-r b{font-weight:800}.qz-r sub,.qz-r sup{font-size:.72em;line-height:0}.qz-r .y{color:#3ddc84}.qz-r .n{color:#ff9aa4}
.qz-b{flex:none;min-width:112px;min-height:48px;padding:0 20px;border:0;border-radius:12px;background:#ffd60a;color:#0f1520;font:800 17px/1 "Hanken Grotesk",system-ui,sans-serif;cursor:pointer;touch-action:manipulation}.qz-b:hover{background:#ffe465}.qz-b.back{min-width:0;padding:0 16px;border:2px solid #5b6b84;background:#1a2338;color:#fff}.qz-b.back:hover{border-color:#ffd60a;background:#24304c}
.panel.qz-on>:not(.qz-p,.sim-tags,h1,:has(>h1)),.panel.qz-on .sfx{display:none!important}.panel:not(.qz-on)>.qz-p{display:none}
.qz-p{display:grid;gap:12px}.qz-p ol{list-style:none;margin:0;padding:0;display:grid;gap:7px}.qz-p li{display:grid;grid-template-columns:22px minmax(0,1fr);gap:10px;font-size:15px;line-height:1.35;color:var(--mute)}.qz-p li b{display:grid;place-items:center;width:22px;height:22px;border-radius:50%;box-sizing:border-box;border:2px solid var(--line);font-size:12px;line-height:1}
.qz-p .now{color:var(--ink);font-weight:600}.qz-p .ok b{background:#157a45;border-color:#157a45;color:#fff}.qz-p .no b{background:#b3263a;border-color:#b3263a;color:#fff}
.qz-go .inv,.qz-go~footer{display:none!important}.qz-go .stage>canvas{display:none!important}
html.full.bare .panel.qz-on{display:none!important}
@media(max-width:600px){.qz-q{gap:10px;min-height:66px;padding:8px 12px}.qz-q h2{font-size:18px}.qz-d{gap:4px}.qz-d i{width:15px;height:15px;font-size:9.5px;border-width:1.6px}.qz-f{min-height:128px;gap:10px;padding:8px 12px 12px;flex-wrap:wrap;align-content:center}.qz-o{gap:7px}.qz-o button{min-height:58px;padding:5px 6px;font-size:15px}.qz-r{flex:1 1 100%;font-size:15.5px;line-height:1.28}.qz-b{flex:1;min-height:46px}.qz-b.back{flex:1.5;padding:0 8px;font-size:15.5px}}
@media(max-width:880px) and (orientation:portrait),(max-width:600px){html:not(.full,.wide) .sim.qz-go .win{position:relative}}
@media(max-width:960px) and (max-height:500px) and (orientation:landscape){.qz-q{min-height:38px;padding:4px 10px}.qz-q h2{font-size:15.5px}.qz-f{min-height:56px;padding:4px 10px 6px;flex-wrap:nowrap}.qz-o button{min-height:44px;font-size:14px}.qz-r{flex:1;font-size:14px}.qz-b,.qz-b.back{flex:none;min-height:44px;min-width:84px}}
@media print{.qz{display:none}}`;
  document.head.append(css);

  /* ---------- while the quiz is open the page's own loop waits: a function that asks for a frame again and again is a loop ---------- */
  const raf = window.requestAnimationFrame.bind(window), seen = new WeakMap(); let held = [], on = false;
  window.requestAnimationFrame = f => { const n = (seen.get(f) || 0) + 1; seen.set(f, n); if (on && n > 3) { held.push(f); return 0; } return raf(f); };

  const box = document.createElement('div'); box.className = 'qz'; box.hidden = true;
  box.innerHTML = '<div class="qz-q"><h2 tabindex="-1"></h2><div class="qz-d" aria-hidden="true"></div></div><div class="qz-pic"><canvas role="img"></canvas></div><div class="qz-f"><div class="qz-o" role="group" aria-label="Choices"></div><p class="qz-h"></p><p class="qz-r" role="status"></p><button type="button" class="qz-b back" hidden>Back to the simulation</button><button type="button" class="qz-b next">Next</button></div>';
  stage.append(box); const canvas = $('canvas'), pic = $('.qz-pic'), say = $('.qz-r'), next = $('.next'), leave = $('.back'), opts = $('.qz-o'), hint = $('.qz-h');
  const side = document.createElement('div'); side.className = 'qz-p'; panel.append(side);

  const Q = { random: Math.random, on: false }; let cfg = null, list = [], at = 0, q = null, t = 0, a = -1, pick = -1, spots = [], hot = -1, last = 0, back2 = false;
  const r = { num: (lo, hi, s = 1) => +(lo + Math.floor(Q.random() * (Math.round((hi - lo) / s) + 1)) * s).toFixed(6), pick: l => l[Math.floor(Q.random() * l.length)], flip: () => Q.random() < 0.5, mix: l => { l = l.slice(); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Q.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; } };
  r.int = (lo, hi) => r.num(lo, hi);
  const TICK = '✓', CROSS = '✕', nb = s => s.replace(/(\d) (°C|[ΩVANJ]|cm|mm|nm|kg|Hz|m\/s)(?![\w])/g, '$1\u00a0$2').replace(/ ([=÷×]) /g, '\u00a0$1\u00a0'); /* a number stays on one line with its unit, and so does a short equation */

  /* a round: different questions, first the ones that the last round left out */
  let old = [];
  function round(ids) {
    const all = cfg.ask, fresh = r.mix(all.filter(k => !old.includes(k.id))), rest = r.mix(all.filter(k => old.includes(k.id))), use = ids ? ids.map(i => all.find(k => k.id === i)) : r.mix([...fresh, ...rest].slice(0, N)); old = use.map(k => k.id);
    list = use.map(k => ({ k, q: k.make(r), pick: -1, shot: null })); show(0);
  }
  function show(i) { at = i; q = list[i].q; pick = list[i].pick; t = 0; a = pick < 0 ? -1 : 0; hot = -1; back2 = pick >= 0; paint(); }
  const score = () => list.filter(e => e.pick === e.q.right).length, over = () => at >= list.length;
  function answer(i) {
    if (over()) { show(i); next.focus({ preventScroll: true }); return; }
    if (pick >= 0) return; pick = list[at].pick = i; a = 0; paint(); next.focus({ preventScroll: true });
  }
  function go() {
    if (over()) { round(); } else { if (!list[at].shot || !back2) shoot(); if (back2 || at === list.length - 1) { at = list.length; q = END; pick = -1; t = 0; a = -1; back2 = false; paint(); } else show(at + 1); }
    $('h2').focus({ preventScroll: true });
  }
  next.onclick = go; leave.onclick = () => { open(false); const b = tabs ? tabs.children[0] : knob.button; b.focus({ preventScroll: true }); };
  /* a small copy of the answered picture, for the last page */
  function shoot() { const s = document.createElement('canvas'); s.width = 480; s.height = Math.round(480 * canvas.height / canvas.width) || 300; try { s.getContext('2d').drawImage(canvas, 0, 0, s.width, s.height); list[at].shot = s; } catch (e) {} }

  /* the last page: the five pictures again, each with a check or a cross; a tap shows that one once more */
  const END = {
    get ask() { const n = score(), z = list.length; return `${n} out of ${z}` + (n === z ? '. You got them all!' : n >= z - 1 ? '. So close!' : '. Tap a picture to look again.'); }, see: 'The five pictures of this round.', right: -1, get spots() { return list.map((e, i) => `Question ${i + 1}: ${e.q.ask} ${e.pick === e.q.right ? 'Right' : 'Not right'}. Look again`); },
    draw(g) {
      const { x, W, H, nar } = g, col = nar ? 2 : 3, rows = Math.ceil(list.length / col), gap = nar ? 12 : 18, z = canvas.height / canvas.width, w = Math.min((W - gap * (col + 1)) / col, ((H - gap * (rows + 1)) / rows) / z), h = w * z, top = (H - rows * h - (rows - 1) * gap) / 2; back(x, W, H);
      list.forEach((e, i) => { const row = Math.floor(i / col), m = Math.min(col, list.length - row * col), px = W / 2 + (i % col - (m - 1) / 2) * (w + gap), py = top + h / 2 + row * (h + gap), ok = e.pick === e.q.right; if (e.shot) { x.save(); rr(x, px - w / 2, py - h / 2, w, h, 9); x.clip(); x.drawImage(e.shot, px - w / 2, py - h / 2, w, h); x.restore(); } x.strokeStyle = ok ? C.GN : '#ff9aa4'; x.lineWidth = 2.5; rr(x, px - w / 2, py - h / 2, w, h, 9); x.stroke(); mark(x, px + w / 2 - 5, py - h / 2 + 5, ok, nar ? 10 : 12); g.spot(i, px, py, w, h, { bare: 1 }); });
    },
  };

  function paint() {
    const end = over(), done = pick >= 0 && !end; $('h2').textContent = nb(q.ask); canvas.setAttribute('aria-label', q.see || q.ask);
    $('.qz-d').innerHTML = list.map((e, i) => `<i class="${e.pick < 0 ? i === at ? 'now' : '' : e.pick === e.q.right ? 'ok' : 'no'}">${e.pick < 0 ? '' : e.pick === e.q.right ? TICK : CROSS}</i>`).join('');
    opts.hidden = !q.opts || done; if (q.opts && !done) { opts.innerHTML = ''; q.opts.forEach((o, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = o; b.onclick = () => answer(i); opts.append(b); }); }
    hint.hidden = !!q.opts || done || end; hint.textContent = 'Tap your answer on the picture.';
    say.hidden = !done; if (done) { const ok = pick === q.right; say.innerHTML = `<b class="${ok ? 'y' : 'n'}">${ok ? 'Yes!' : 'Not quite.'}</b> ${ok || !q.opts ? '' : `It’s “${q.opts[q.right]}”. `}${typeof q.why === 'function' ? q.why(pick) : q.why}`; say.innerHTML = nb(say.innerHTML); } else say.textContent = '';
    next.hidden = !done && !end; leave.hidden = !end; next.textContent = end ? 'New round' : back2 || at === list.length - 1 ? 'Results' : 'Next';
    pic.querySelectorAll('.qz-s').forEach(b => b.remove()); spots = (q.spots || []).map((s, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'qz-s'; b.setAttribute('aria-label', s); b.disabled = done; b.onclick = () => answer(i); b.onpointerenter = b.onfocus = () => { hot = i; }; b.onpointerleave = b.onblur = () => { if (hot === i) hot = -1; }; pic.append(b); return b; });
    side.innerHTML = `<p class="note">${cfg.note || ''} Nothing is marked or saved.</p><ol>${list.map((e, i) => `<li class="${e.pick < 0 ? i === at ? 'now' : '' : e.pick === e.q.right ? 'ok' : 'no'}"><b aria-hidden="true">${e.pick < 0 ? i + 1 : e.pick === e.q.right ? TICK : CROSS}</b><span>${e.pick < 0 && i !== at ? 'Question ' + (i + 1) : e.q.ask}</span></li>`).join('')}</ol>`;
    size();
  }

  /* ---------- the frame ---------- */
  const mark = (x, px, py, ok, k = 12) => { disc(x, px, py, k, ok ? C.GN : '#ff9aa4', '#0b1322', 2.5); const z = k * 0.42; ok ? line(x, [[px - z, py], [px - z * 0.2, py + z * 0.8], [px + z * 1.05, py - z * 0.8]], '#0b1322', k * 0.24) : [1, -1].forEach(s => line(x, [[px - z * 0.8, py - s * z * 0.8], [px + z * 0.8, py + s * z * 0.8]], '#0b1322', k * 0.24)); };
  function frame(now) {
    if (!on) return; const dt = last ? Math.min(0.05, (now - last) / 1000) : 0; last = now;
    if (!reduce) { t += dt; if (a >= 0) a += dt; } else if (a >= 0) a = q.end || 3;
    const { x, W, H, nar } = fit(canvas, 0.54, 0.98, 460), k = (parseFloat(canvas.style.height) || H) / H, put = [];
    const g = { x, W, H, nar, dt: reduce ? 0 : dt, t, a, done: a >= 0, pick, spot(i, px, py, w, h, o = {}) { put.push([i, px, py, w, h, o]); } };
    try { x.save(); q.draw(g); x.restore(); } catch (e) { console.error(e); }
    for (const [i, px, py, w, h, o] of put) {
      const b = spots[i]; if (!b) continue; const bw = Math.max(w * k, 44), bh = Math.max(h * k, 44), s = [px * k - bw / 2, py * k - bh / 2, bw, bh].map(v => Math.round(v)).join(); if (b._s !== s) { b._s = s; const [l, u, c, d] = s.split(','); b.style.cssText = `left:${l}px;top:${u}px;width:${c}px;height:${d}px`; }
      const ok = a >= 0 && i === q.right, bad = a >= 0 && i === pick && !ok; if (o.bare && i !== hot || a >= 0 && !ok && !bad) continue;
      x.save(); if (!ok && !bad && i !== hot) x.setLineDash([5, 5]); x.strokeStyle = ok ? C.GN : bad ? '#ff9aa4' : i === hot ? C.YE : 'rgba(255,255,255,.6)'; x.lineWidth = ok || bad || i === hot ? 3 : 1.6; rr(x, px - w / 2, py - h / 2, w, h, o.r ?? 10); x.stroke(); x.restore(); if (ok || bad) mark(x, px + w / 2 - (o.in || 0), py - h / 2 + (o.in || 0), ok, nar ? 10 : 12);
    }
    raf(frame);
  }
  const size = () => { const h = on ? $('.qz-q').offsetHeight + $('.qz-f').offsetHeight : 0; if (window.footH !== h) { window.footH = h; dispatchEvent(new Event('resize')); } };

  /* ---------- the two tabs, the same as on a page with a game ---------- */
  function open(v) {
    if (v === on) return; on = Q.on = v; if (v && window.Sfx && Sfx.cut) Sfx.cut(); { const off = panel.querySelector('.lab [data-m=off]'); if (v && off && off.getAttribute('aria-pressed') !== 'true') off.click(); }
    if (tabs) tabs.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', !!i === v)); knob.mark(v); box.hidden = !v; panel.classList.toggle('qz-on', v); sim.classList.toggle('qz-go', v); window.footSet = v ? 1 : 0;
    if (v) { last = 0; if (!list.length) round(); else paint(); raf(frame); } else { size(); const h = held; held = []; h.forEach(f => raf(f)); }
    if (document.documentElement.matches('.wide,.full')) raf(() => dispatchEvent(new Event('resize')));
  }
  let tabs = null, knob = null;
  const twoTabs = () => {
  tabs = document.createElement('div'); tabs.className = 'gt'; tabs.setAttribute('role', 'group'); tabs.setAttribute('aria-label', 'Simulation or quiz');
  { const icon = d => `<svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
    tabs.innerHTML = `<button type="button" aria-pressed="true" title="Explore the simulation">${icon('<path d="M3 5h5M13 5h6M3 11h9M17 11h2M3 17h2M10 17h9"/><circle cx="10.5" cy="5" r="2.2"/><circle cx="14.5" cy="11" r="2.2"/><circle cx="7.5" cy="17" r="2.2"/>')}Simulation</button><button type="button" aria-pressed="false" title="Answer five questions with moving pictures">${icon('<path d="M12.5 2H5.8A1.8 1.8 0 0 0 4 3.8v14.4A1.8 1.8 0 0 0 5.8 20h10.4a1.8 1.8 0 0 0 1.8-1.8V7.5zM12.5 2v5.5H18M7.6 13.4l2.4 2.5 4.4-4.9M7.6 7h1.6"/>')}Quiz</button>`; }
  tabs.children[0].onclick = () => open(false); tabs.children[1].onclick = () => open(true);
  };
  addEventListener('resize', () => { if (on) size(); });
  Q.setup = c => { cfg = c; const game = !!document.querySelector('.gt'), put = () => { sim.classList.add('tw'); (sim.querySelector('.left') || sim).prepend(tabs); }; if (!game) { twoTabs(); document.readyState === 'loading' ? addEventListener('DOMContentLoaded', put) : put(); } knob = QuizButton({ tab: !game, open: () => open(true), close: () => open(false) }); };
  Q.ids = () => cfg.ask.map(k => k.id); Q.start = (...ids) => { open(true); round(ids.length ? ids : null); }; Q.state = () => ({ q, at, a, pick, list }); Q.answer = answer; Q.next = go;

  /* ---------- drawing helpers that several pages share ---------- */
  const A = Q.art = { back, mark };
  /* three boxes side by side for answers that are pictures. Returns their places and makes them tappable: boxes(g, top, height, 3)(i, b) */
  A.boxes = (g, y, h, n, draw, o = {}) => { const { x, W, nar } = g, gap = nar ? 9 : 16, m = nar ? 9 : 18, w = Math.min((W - 2 * m - (n - 1) * gap) / n, o.max || 1e4), x0 = (W - n * w - (n - 1) * gap) / 2; for (let i = 0; i < n; i++) { const b = { x: x0 + i * (w + gap), y, w, h, cx: x0 + i * (w + gap) + w / 2, cy: y + h / 2 }, ok = !g.done || i === o.right || i === g.pick; x.save(); x.globalAlpha = ok ? 1 : 0.45; x.fillStyle = '#121c30'; rr(x, b.x, y, w, h, 10); x.fill(); x.save(); rr(x, b.x, y, w, h, 10); x.clip(); draw(i, b); x.restore(); txt(x, 'ABC'[i], b.x + (nar ? 11 : 15), y + (nar ? 14 : 18), { a: 'center', s: nar ? 14 : 17, w: 800, c: C.TM }); x.restore(); g.spot(i, b.cx, b.cy, w, h, { in: nar ? 10 : 13 }); } };
  /* a letter on a dark disc beside something that can be tapped */
  A.tag = (x, s, px, py, k = 11) => { disc(x, px, py, k, '#1a2338', '#fff', 1.6); txt(x, s, px, py + 0.8, { a: 'center', s: k * 1.2, w: 800 }); };
  /* one outlined arrow, thick enough to tap, centred on (px, py), pointing at angle deg (0 is right, 90 is up) */
  A.fat = (x, px, py, deg, len, col = '#fff', w = 10) => { x.save(); x.translate(px, py); x.rotate(-deg * Math.PI / 180); const h = Math.min(len * 0.5, w * 1.9), z = w / 2; x.beginPath(); x.moveTo(-len / 2, -z); x.lineTo(len / 2 - h, -z); x.lineTo(len / 2 - h, -w * 1.15); x.lineTo(len / 2, 0); x.lineTo(len / 2 - h, w * 1.15); x.lineTo(len / 2 - h, z); x.lineTo(-len / 2, z); x.closePath(); x.lineJoin = 'round'; x.strokeStyle = '#0a101d'; x.lineWidth = 3.5; x.stroke(); x.fillStyle = col; x.fill(); x.restore(); };
  /* a measuring arrow with two heads and end marks */
  A.span = (x, x0, y0, x1, y1, col = '#fff', w = 2.4) => { const L = Math.hypot(x1 - x0, y1 - y0) || 1, u = (x1 - x0) / L, v = (y1 - y0) / L, mx = (x0 + x1) / 2, my = (y0 + y1) / 2; for (const [p, q2] of [[x0, y0], [x1, y1]]) { line(x, [[p - v * 8, q2 + u * 8], [p + v * 8, q2 - u * 8]], col, w); arrow(x, mx, my, p, q2, col, w); } };
  /* the wide dashed arrow of a fictitious force, as on the bus page: not like the real forces */
  const hollow = (x, px, py, deg, l, col) => { const h = Math.min(13, l * 0.55), w = 4, q = 8.5; x.save(); x.translate(px, py); x.rotate(-deg * Math.PI / 180); x.beginPath(); [[0, -w], [l - h, -w], [l - h, -q], [l, 0], [l - h, q], [l - h, w], [0, w]].forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](...p)); x.fillStyle = 'rgba(226,184,255,.16)'; x.fill(); x.setLineDash([4.5, 3]); x.strokeStyle = col; x.lineWidth = 2; x.stroke(); x.restore(); };
  /* free-body diagram: a box with its label, and forces [angle in degrees, length, letter's subscript, colour, letter]. The label stands past the tip */
  A.fbd = (x, px, py, s, name, forces, o = {}) => {
    const h = s / 2; for (const [deg, len, sub, col, ch = 'F', dx = 0] of forces) { if (!len) continue; const c = Math.cos(deg * Math.PI / 180), v = -Math.sin(deg * Math.PI / 180), e = (h + 2) / Math.max(Math.abs(c), Math.abs(v)), a0 = px + dx + c * e, b0 = py + v * e, a1 = a0 + c * len, b1 = b0 + v * len, z = o.s || 15; o.hollow === sub ? hollow(x, a0, b0, deg, len, col) : arrow(x, a0, b0, a1, b1, col, o.w || 3.2); const wide = z * (0.5 + 0.36 * String(sub).length); if (Math.abs(v) < 0.2) { sym(x, ch, sub, a0 + c * Math.max(len * 0.52, wide / 2), b0 + z * (o.low ? 1.25 : -0.95), { a: 'center', c: col, s: z }); continue; } /* over a sideways arrow, so that it needs no room past the tip */ sym(x, ch, sub, a1 + c * (wide + 3) + (dx ? Math.sign(dx) * wide : 0), b1 + v * (z * 0.75 + 3) - (dx ? v * (z + 6) : 0), { a: 'center', c: col, s: z }); }
    x.fillStyle = o.fill || '#1b2333'; x.fillRect(px - h, py - h, s, s); x.strokeStyle = o.edge || '#e9eef6'; x.lineWidth = 2.2; x.strokeRect(px - h, py - h, s, s); if (name) txt(x, name, px, py + 0.5, { a: 'center', s: o.ns || Math.min(14, s * 0.42), w: 800 });
  };
  A.ease = (v, a0, a1) => { const u = clamp((v - a0) / (a1 - a0), 0, 1); return u * u * (3 - 2 * u); };
  return Q;
})();
