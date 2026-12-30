/* Shared drawing helpers for the simulations: vectors, labels, graphs, readings and the animation loop. */
const Kit = (() => {
  const $ = id => document.getElementById(id), TAU = Math.PI * 2, D = Math.PI / 180;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, dpr = Math.min(devicePixelRatio || 1, 2);
  const FONT = '"Hanken Grotesk",system-ui,sans-serif';
  const C = { TX: '#e9eef6', TM: '#a3afc2', CY: '#22b8f0', YE: '#ffd60a', RD: '#ff5a6a', GN: '#3ddc84', OR: '#ff9f43', PU: '#c084fc', BL: '#4f8cff', PANEL: 'rgba(16,24,40,.92)', LINE: '#33415c' };
  const minus = t => String(t).replace(/(^|[\s(])-(?=[\d.])/g, '$1−');
  const f = (v, n = 1) => { v = +v; if (Math.abs(v) < 0.5 * 10 ** -n) v = 0; return minus(v.toFixed(n)); };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t;

  /* canvas sized to its column; ratios are height / width for wide and narrow columns. A page with a phone layout passes narrow = 1 or less, and the site's simFit does the sizing. A taller page keeps its old size and isn't pinned on phones. nar: use the narrow layout (W < 600) */
  function fit(c, wide, narrow, maxH) {
    if (window.simFit && (narrow <= 1 || document.documentElement.matches('.wide,.full'))) { const r = simFit(c, wide, narrow, maxH); c.W = r.W; return { ...r, nar: r.W < 599 }; }
    c.parentElement.style.position = 'static';
    const w = c.parentElement.clientWidth, h = Math.round(Math.min(w * (w < 600 ? narrow : wide), maxH || 1e9));
    if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); c.style.height = h + 'px'; }
    const x = c.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, w, h); c.W = w; /* not the width it had in full screen */
    return { x, W: w, H: h, nar: w < 600 };
  }
  /* where a pointer or a finger is, in drawing units */
  const at = (c, e) => { const b = c.getBoundingClientRect(), k = (c.W || b.width) / b.width; return [(e.clientX - b.left) * k, (e.clientY - b.top) * k]; };
  function back(x, W, H, grid = true) {
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0f192c'); g.addColorStop(1, '#070b14'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    if (grid) { x.strokeStyle = 'rgba(120,150,200,.055)'; x.lineWidth = 1; x.beginPath(); for (let i = 32.5; i < W; i += 32) { x.moveTo(i, 0); x.lineTo(i, H); } for (let j = 32.5; j < H; j += 32) { x.moveTo(0, j); x.lineTo(W, j); } x.stroke(); }
  }
  const font = (s, w) => (w || 600) + ' ' + s + 'px ' + FONT;
  const width = (x, t, s, w) => { x.font = font(s || 14, w); return x.measureText(minus(t)).width; };
  function txt(x, t, px, py, o = {}) {
    t = minus(t); x.font = font(o.s || 14, o.w); x.textAlign = o.a || 'left'; x.textBaseline = 'middle';
    x.fillStyle = o.c || C.TX; x.fillText(t, px, py); return x.measureText(t).width;
  }
  function rr(x, a, b, w, h, r) { r = Math.max(0, Math.min(r, w / 2, h / 2)); x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
  function panel(x, a, b, w, h, title, r = 14) { x.fillStyle = C.PANEL; rr(x, a, b, w, h, r); x.fill(); x.strokeStyle = 'rgba(140,165,210,.16)'; x.lineWidth = 1; x.stroke(); if (title) txt(x, title, a + 14, b + 18, { s: 13, w: 700, c: C.TM }); }
  function disc(x, px, py, r, fill, stroke = 'rgba(255,255,255,.88)', lw = 2) { x.fillStyle = fill; x.beginPath(); x.arc(px, py, r, 0, TAU); x.fill(); if (stroke) { x.strokeStyle = stroke; x.lineWidth = lw; x.stroke(); } }
  function line(x, pts, col, w = 2, dash) { x.save(); x.strokeStyle = col; x.lineWidth = w; x.lineJoin = 'round'; x.lineCap = dash ? 'butt' : 'round'; if (dash) x.setLineDash(dash); x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.stroke(); x.restore(); }
  function arrow(x, x0, y0, x1, y1, col, w = 3) {
    const L = Math.hypot(x1 - x0, y1 - y0); if (L < 3) return; const g = Math.atan2(y1 - y0, x1 - x0), h = Math.min(5 + w * 2.6, L * 0.6);
    x.strokeStyle = x.fillStyle = col; x.lineWidth = w; x.lineCap = 'butt'; x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1 - h * 0.8 * Math.cos(g), y1 - h * 0.8 * Math.sin(g)); x.stroke();
    x.beginPath(); x.moveTo(x1, y1); x.lineTo(x1 - h * Math.cos(g - 0.42), y1 - h * Math.sin(g - 0.42)); x.lineTo(x1 - h * Math.cos(g + 0.42), y1 - h * Math.sin(g + 0.42)); x.closePath(); x.fill();
  }
  /* symbol with an optional vector arrow and subscript, then optional plain text: sym(x,'F','g',..) */
  function sym(x, t, sub, px, py, o = {}) {
    const s = o.s || 16, ss = Math.round(s * 0.72), w = o.w || 700, tail = o.tail ? minus(o.tail) : '';
    x.font = font(s, w); const w1 = x.measureText(t).width, w3 = tail ? x.measureText(tail).width : 0; x.font = font(ss, w); const w2 = sub ? x.measureText(sub).width + 1.5 : 0;
    const W = w1 + w2 + w3; let a = o.a === 'center' ? px - W / 2 : o.a === 'right' ? px - W : px; x.fillStyle = o.c || C.TX; x.textAlign = 'left'; x.textBaseline = 'middle';
    x.font = font(s, w); x.fillText(t, a, py); if (sub) { x.font = font(ss, w); x.fillText(sub, a + w1 + 1.5, py + s * 0.3); } if (tail) { x.font = font(s, w); x.fillText(tail, a + w1 + w2, py); }
    if (o.vec !== false) { const ay = py - s * 0.62; x.strokeStyle = o.c || C.TX; x.lineWidth = 1.6; x.beginPath(); x.moveTo(a + 1, ay); x.lineTo(a + w1 - 1, ay); x.stroke(); x.beginPath(); x.moveTo(a + w1 + 1.5, ay); x.lineTo(a + w1 - 3.5, ay - 3); x.lineTo(a + w1 - 3.5, ay + 3); x.closePath(); x.fill(); }
    return W;
  }
  /* what moves in a wire. kind: 'I' conventional flow, positive charges (red, plus sign), 'e' electrons (dark, minus sign) */
  const FLOW = {
    I: { dir: 1, cap: 'Conventional current: + to −', say: '<b>Conventional flow:</b> positive charges moving from + to −, the direction we agree on. In a metal wire, only electrons really move. For hand rules, use the right hand.' },
    e: { dir: -1, cap: 'Electron flow: − to +', say: '<b>Electron flow:</b> what really moves in a metal wire. For hand rules, use the left hand.' },
  };
  function carrier(x, kind, px, py, ang, r) {
    disc(x, px, py, r + 1.3, '#0a101d', null); disc(x, px, py, r, kind === 'e' ? '#101a2c' : '#d92b45', '#fff', 1.4); const k = r * 0.52;
    x.strokeStyle = '#fff'; x.lineWidth = Math.max(1.5, r * 0.3); x.lineCap = 'butt'; x.beginPath(); x.moveTo(px - k, py); x.lineTo(px + k, py); if (kind !== 'e') { x.moveTo(px, py - k); x.lineTo(px, py + k); } x.stroke();
  }
  const nice = v => { const p = 10 ** Math.floor(Math.log10(v)); return [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].map(k => k * p).find(k => k >= v * 0.9999); };
  /* a round tick step (1, 2 or 5 times a power of ten) that cuts v into at most n parts */
  const step = (v, n) => { const q = v / n, p = 10 ** Math.floor(Math.log10(q) + 1e-9); return [1, 2, 5, 10].map(k => k * p).find(k => k >= q * 0.9999); };
  /* graph frame. g: {x,y,w,h, x0,x1,y0,y1, xt,yt (tick steps), fx,fy (tick formats)}; returns px and py */
  function axes(x, g) {
    const px = v => g.x + (v - g.x0) / (g.x1 - g.x0) * g.w, py = v => g.y + g.h - (v - g.y0) / (g.y1 - g.y0) * g.h, s = g.s || 12;
    x.lineWidth = 1;
    if (g.xt) for (let v = Math.ceil(g.x0 / g.xt - 1e-9) * g.xt; v <= g.x1 + 1e-9; v += g.xt) { line(x, [[px(v), g.y], [px(v), g.y + g.h]], 'rgba(150,175,220,.13)', 1); if (g.fx !== null) txt(x, g.fx ? g.fx(v) : +v.toFixed(6), px(v), g.y + g.h + 12, { a: 'center', s, c: C.TM }); }
    if (g.yt) for (let v = Math.ceil(g.y0 / g.yt - 1e-9) * g.yt; v <= g.y1 + 1e-9; v += g.yt) { line(x, [[g.x, py(v)], [g.x + g.w, py(v)]], 'rgba(150,175,220,.13)', 1); if (g.fy !== null) txt(x, g.fy ? g.fy(v) : +v.toFixed(6), g.x - 7, py(v), { a: 'right', s, c: C.TM }); }
    const zy = clamp(0, g.y0, g.y1); line(x, [[g.x, g.y], [g.x, g.y + g.h]], '#8a9ab5', 1.5); line(x, [[g.x, py(zy)], [g.x + g.w, py(zy)]], '#8a9ab5', 1.5);
    return { px, py };
  }
  /* a turnable view: project (right, up, out) to the screen; yaw and pitch in degrees, s pixels per unit */
  function camera(yaw, pitch, cx, cy, s, D0 = 14) {
    const cw = Math.cos(yaw * D), sw = Math.sin(yaw * D), cp = Math.cos(pitch * D), sp = Math.sin(pitch * D);
    return (r, u, o) => { const a = r * cw + o * sw, z = -r * sw + o * cw, b = u * cp - z * sp, d = u * sp + z * cp, k = D0 / (D0 - d); return [cx + a * s * k, cy - b * s * k, d]; };
  }
  /* the same view, sized and centred so that every point in pts fits the box */
  function frame(yaw, pitch, pts, bx, by, bw, bh, D0 = 14) {
    const p = camera(yaw, pitch, 0, 0, 1, D0), q = pts.map(v => p(...v)), a = Math.min(...q.map(v => v[0])), b = Math.max(...q.map(v => v[0])), c = Math.min(...q.map(v => v[1])), d = Math.max(...q.map(v => v[1])), s = Math.min(bw / (b - a), bh / (d - c));
    return camera(yaw, pitch, bx + bw / 2 - s * (a + b) / 2, by + bh / 2 - s * (c + d) / 2, s, D0);
  }
  /* drag on the picture to turn it; hit(px, py) may claim the pointer for something else */
  function turn(c, view, o = {}) {
    let on = null; c.style.touchAction = 'pan-y pinch-zoom'; if (o.hit && window.dragOn) dragOn(c, e => o.hit(...at(c, e))); /* swipes up and down still scroll the page */
    c.addEventListener('pointerdown', e => { const p = at(c, e); on = { p, own: o.hit && o.hit(...p) }; c.setPointerCapture(e.pointerId); });
    c.addEventListener('pointermove', e => { if (!on) return; const p = at(c, e); if (on.own) o.move(...p); else { view.yaw = clamp(view.yaw + (on.p[0] - p[0]) * 0.4, o.y0 ?? -90, o.y1 ?? 90); view.pitch = clamp(view.pitch + (p[1] - on.p[1]) * 0.4, o.p0 ?? 0, o.p1 ?? 90); view.go = null; on.p = p; if (o.turned) o.turned(); } });
    ['pointerup', 'pointercancel'].forEach(n => c.addEventListener(n, () => { on = null; }));
  }
  /* readings under the controls: [label, value, wide?] */
  function tiles(el, arr, formula) {
    if (window.Lab) arr = Lab.tiles(arr);
    const h = '<div class="tiles">' + arr.map(([k, v, w]) => `<div class="tile${w ? ' wide' : ''}"><span>${k}</span><b>${v}</b></div>`).join('') + '</div>' + (formula ? `<p class="formula">${window.keepEq ? keepEq(formula) : formula}</p>` : '');
    if (el._h !== h) { el._h = h; el.innerHTML = h; }
  }
  tiles.lab = true; /* the Lab tools see that the readings already pass through them */
  /* for the Lab tools: may the picture show this; the value to print; a result the boxes don't show. Without the tools they change nothing */
  const LS = k => !window.Lab || Lab.show(k), LR = (k, v, d) => window.Lab ? Lab.read(k, v, d) : v, LP = (k, v) => { if (window.Lab) Lab.put(k, v); };
  { const p = document.querySelector('.panel'), hid = (tag, id, ev, fn) => { const e = document.createElement(tag); e.id = id; e.hidden = true; if (tag === 'input') e.type = 'hidden'; else e.type = 'button'; e.addEventListener(ev, fn); p.append(e); }, hitb = s => { const b = document.querySelector(s), d = b && b.disabled; if (b && b.getAttribute('aria-pressed') !== 'true') { b.disabled = false; b.click(); if (d) b.disabled = true; } };
    if (p) { /* #pre: setting it to "#ty [data-v=g] | #sh [data-v=3]" presses those buttons; #rerun: reset, then start */
      hid('input', 'pre', 'input', e => { if (/^#/.test(e.target.value)) e.target.value.split('|').forEach(s => hitb(s.trim())); }); hid('button', 'rerun', 'click', () => { hitb('#re'); hitb('#go'); }); } }
  const unit = (v, u) => `<bdi class="nb">${v}&nbsp;${u}</bdi>`;
  const set = (el, t) => { if (el._t !== t) { el._t = t; el.innerHTML = t; } };
  const fills = []; const refill = () => fills.forEach(u => u());
  document.querySelectorAll('input[type=range]').forEach(r => { const u = () => r.style.setProperty('--p', (r.value - r.min) / (r.max - r.min) * 100 + '%'); r.addEventListener('input', u); u(); fills.push(u); });
  const seg = (el, fn) => { const b = [...el.querySelectorAll('button')], pick = q => { b.forEach(z => z.setAttribute('aria-pressed', z === q)); fn(q.dataset.v); }; b.forEach(q => q.addEventListener('click', () => pick(q))); return v => pick(b.find(q => q.dataset.v === v)); };
  function loop(draw) {
    let last = 0; const go = t => { const dt = last ? Math.min(0.05, (t - last) / 1000) : 0; last = t; try { draw(dt, t / 1000); } catch (e) { console.error(e); } requestAnimationFrame(go); };
    ['input', 'click'].forEach(e => document.addEventListener(e, () => { loop.k = 1; }, true)); /* a page that refreshes its readings a few times a second does it at once after a change */
    (document.fonts && document.fonts.ready || Promise.resolve()).then(() => requestAnimationFrame(go));
  }
  /* visible colour of one wavelength in nm, as linear light [r,g,b] */
  function nm(l) {
    const g = (m, a, b) => Math.exp(-0.5 * ((l - m) / (l < m ? a : b)) ** 2);
    const X = 1.056 * g(599.8, 37.9, 31) + 0.362 * g(442, 16, 26.7) - 0.065 * g(501.1, 20.4, 26.2), Y = 0.821 * g(568.8, 46.9, 40.5) + 0.286 * g(530.9, 16.3, 31.1), Z = 1.217 * g(437, 11.8, 36) + 0.681 * g(459, 26, 13.8);
    const c = [3.2406 * X - 1.5372 * Y - 0.4986 * Z, -0.9689 * X + 1.8758 * Y + 0.0415 * Z, 0.0557 * X - 0.204 * Y + 1.057 * Z];
    return l > 640 ? [c[0], -0.09 * c[0], -0.01 * c[0]] : c; /* past 640 nm the hue stays red and only the brightness falls */
  }
  const srgb = c => c.map(v => { v = clamp(v, 0, 1); return Math.round(255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055)); });
  const pure = (l, k = 1) => { const q = nm(l).map(v => Math.max(0, v)), m = Math.max(...q); return 'rgb(' + srgb(q.map(v => v / m * k)) + ')'; };
  /* the tries left in a round, drawn as the thing that the game throws (Johnson, Dec 30: "make the 3 lives graphic related to the game"). n of them, left still to use. at(i): the middle of each, r its radius, draw(a, b): the page's own drawing. A used one fades to an empty ring */
  const lives = (x, n, left, r, at, draw) => { for (let i = 0; i < n; i++) { const [a, b] = at(i); if (i < left) { draw(a, b); continue; } x.save(); x.globalAlpha *= 0.2; draw(a, b); x.restore(); x.save(); x.setLineDash([3, 2.6]); disc(x, a, b, r, 'rgba(0,0,0,0)', 'rgba(230,236,245,.6)', 1.4); x.restore(); } };
  return { lives, LS, LR, LP, at, camera, frame, turn, $, TAU, D, reduce, dpr, C, f, minus, clamp, mix, fit, back, width, txt, rr, panel, disc, line, arrow, sym, FLOW, carrier, nice, step, axes, tiles, unit, set, refill, seg, loop, nm, srgb, pure };
})();
