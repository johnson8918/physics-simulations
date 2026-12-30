/* Dragging on the picture, and a small box to type the exact number. Load it after site.js and before the page's own script.

   1. In the panel, give a control the class dr: <div class="ctl dr"><label for="va">Speed <output id="vao"></output></label><input type="range" id="va" ...></div>
      The slider stays in the page as the place where the value lives, so its limits, its step, the Lab tools and the page's own code work as before.
      It is hidden, and a box to type in takes its place. data-unit="m/s" gives the unit, data-fmt="dir" shows an angle as [E30N].
   2. In every frame, after everything else is drawn: Drag.show(x, [ handle, ... ]). A handle is
      { x, y, set: { va: (px, py) => value, ... } }   x, y and px, py are in drawing units; each value is rounded to the slider's step and kept inside its limits
        look: 'dot' (a white knob), 'ring' (round the tip of an arrow), 'body' (the thing itself; R is its size), or 'none'
        dir:  'ew', 'ns', 'all' or an angle in degrees on the screen: which way the small arrowheads point
        r:    how close the pointer must be; to(px, py) is called instead of set when a page needs its own rule; grab() runs first, drop() last
        dim:  true to draw it faintly; avoid: an angle where no arrowhead is drawn
        rel:  true where the drawing refits itself while the value changes: the value then follows how far the pointer moves, not where it is
        off:  true while it can't be dragged. A handle is also off while the Lab tools hide or lock one of its controls.
   THE THING ITSELF (Johnson, Dec 27: grab the laser, the spear). A handle with own: true draws nothing. It is the object that the page draws, and the slider stays where it is:
      { own: true, id: 'th1', x, y, R }            a round thing, R its radius. For a long one seg: [[x, y], [x, y], ...] with R half its width, for a wide one box: [x, y, w, h]
        turn: [x, y, k]                            it turns round that point: the value goes up by k for each degree clockwise on the screen (k below 0: the other way)
                                                   put: v => ... with from: v0 takes the value itself, where one slider isn't enough (a heading to the left or the right)
        set: { th1: (px, py) => value }            or it is moved: the value for the place (px, py) of the handle, as above. rel, off, grab, drop as above
        how: 'ew', 'ns', 'all' or 'rim'            which way it goes, for the hand with arrows (Drag.things)
      The mouse takes it within 5 px of its edge and a finger within a band of at least 52 px, and a swipe anywhere else goes on scrolling the page.
      Drag.lit(x, id, g => ...) draws the object, with a bright edge round it while the mouse is on it or it is held. Drag.hot(id) says which: 1, 2, or 0 for neither.
        at: [x, y]                                 where the hand with arrows takes it (the middle if left out). gap: from there to where its arrows start. only: -1: in a game, an arrow up or to the left alone, where words stand below. Drag.grabbed is the thing in hand. hint: false: no hand for this one
        ways: { th1: { drag: [u, v] }, th2: { turn: [x, y] } }   one thing that sets two sliders (the tip of a launch arrow): in a game, the hand shows for each slider which way to pull. a, skip: as in window.DRAGS (pointer.js)
      Two parts of one thing (four rods, two sources) are two handles, with their own key where their rules differ. lit and hot take a list of keys too
   Drag.set(id, value) sets a control the same way. Drag.held is the handle in hand, or null. */
window.Drag = (() => {
  const $ = id => document.getElementById(id), TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const css = document.createElement('style');
  css.textContent = `
.dr-x{align-self:center;color:var(--cy);font-weight:700;font-variant-numeric:tabular-nums}
.dr-none .dr-hint{display:none!important}
.dr-in{display:inline-flex;align-items:center;gap:5px;flex:none}
.dr-in input{width:64px;height:40px;padding:0 7px;border:1.5px solid var(--line);border-radius:10px;background:var(--bg);font-size:16px;font-weight:700;text-align:right;font-variant-numeric:tabular-nums;-moz-appearance:textfield;appearance:textfield}
.dr-in input::-webkit-inner-spin-button,.dr-in input::-webkit-outer-spin-button{-webkit-appearance:none;margin:0}
.dr-in input.dr-t{width:80px;text-align:center}
.dr-in input:focus-visible{outline:3px solid var(--cy);outline-offset:1px}
.dr-in input.on{border-color:var(--cy);box-shadow:0 0 0 2px var(--cy)}
.dr-in input:disabled{opacity:.5}
.dr-u{color:var(--mute);font-weight:600;font-size:15px;white-space:nowrap;min-width:27px}
.panel .dr-hint{display:flex;gap:9px;align-items:center;font-size:15px;font-weight:600;line-height:1.35;text-wrap:pretty}
.dr-hint svg{flex:none}
@media(pointer:coarse){.dr-in input{height:44px}}`;
  document.head.append(css);

  /* ---------- values ---------- */
  const places = e => (String(e.step).split('.')[1] || '').length;
  const snap = (e, v) => { const s = +e.step || 1, lo = +e.min; return clamp(Math.round((clamp(v, lo, +e.max) - lo) / s) * s + lo, lo, +e.max).toFixed(Math.max(places(e), (e.min.split('.')[1] || '').length)); };
  function set(id, v) {
    const e = $(id); if (!e || !isFinite(v)) return; v = snap(e, v); if (+e.value === +v) return;
    e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true }));
  }
  const free = id => { const e = $(id); return !!e && !e.disabled && !e.closest('.lab-gone,[hidden]'); };

  /* ---------- directions: 30 is [E30N], measured counterclockwise from east ---------- */
  const toDir = d => { const N = 'ENWS', r = ((Math.round(d) % 360) + 360) % 360, q = Math.floor(r / 90), k = r - q * 90; return k ? `[${N[q]}${k}${N[(q + 1) % 4]}]` : `[${N[q]}]`; };
  const fromDir = t => {
    t = t.toUpperCase().replace(/[\s[\]°]/g, '').replace('−', '-'); if (/^-?\d+(\.\d+)?$/.test(t)) return +t;
    const m = /^([ENWS])(?:(\d+(?:\.\d+)?)([ENWS]))?$/.exec(t); if (!m) return NaN;
    const A = { E: 0, N: 90, W: 180, S: 270 }, a = A[m[1]]; if (!m[2]) return a;
    const turn = ((A[m[3]] - a) % 360 + 360) % 360; return turn === 90 ? a + +m[2] : turn === 270 ? a - +m[2] : NaN;
  };
  const FMT = { dir: { show: v => toDir(+v), read: t => { const v = fromDir(t); return ((v + 180) % 360 + 360) % 360 - 180; }, hint: 'for example E30N' } };

  /* ---------- the boxes to type in ---------- */
  const boxes = [];
  function box(e) {
    if (e._box) return; const fm = FMT[e.dataset.fmt], w = document.createElement('span'), i = document.createElement('input'), lab = document.querySelector(`label[for="${e.id}"]`);
    w.className = 'dr-in'; i.id = e.id + '-n'; i.autocomplete = 'off'; if (fm) { i.type = 'text'; i.className = 'dr-t'; i.title = fm.hint; i.spellcheck = false; } else { i.type = 'number'; i.min = e.min; i.max = e.max; i.step = e.step; if (+e.min >= 0) i.inputMode = 'decimal'; }
    if (e.getAttribute('aria-label')) i.setAttribute('aria-label', e.getAttribute('aria-label')); else if (lab) { lab.id = lab.id || e.id + '-l'; i.setAttribute('aria-labelledby', lab.id); lab.addEventListener('click', () => i.focus()); }
    w.append(i); if (e.dataset.unit) { const u = document.createElement('span'); u.className = 'dr-u'; u.textContent = e.dataset.unit; w.append(u); }
    e.after(w); e._box = i; e.tabIndex = -1;
    const show = () => fm ? fm.show(e.value) : (+e.value).toFixed(places(e)), read = () => fm ? fm.read(i.value) : i.value === '' ? NaN : +i.value;
    const sync = () => { if (i.disabled !== e.disabled) i.disabled = e.disabled; if (i.min !== e.min && !fm) { i.min = e.min; i.max = e.max; } const v = show(); if (document.activeElement === i && i._typing) return; if (i.value !== v) i.value = v; };
    /* a number inside the limits works at once; one outside them goes to the nearest limit when the box is left */
    i.addEventListener('input', () => { i._typing = true; const v = read(); if (isFinite(v) && v >= +e.min && v <= +e.max) set(e.id, v); });
    i.addEventListener('change', () => { i._typing = false; const v = read(); if (isFinite(v)) set(e.id, v); sync(); });
    i.addEventListener('blur', () => { i._typing = false; sync(); }); i.addEventListener('focus', () => { try { i.select(); } catch (z) { /* not in this browser */ } });
    i.addEventListener('keydown', k => { if (k.key === 'Enter') i.blur(); else if (fm && /^Arrow(Up|Down)$/.test(k.key)) { k.preventDefault(); i._typing = false; let v = +e.value + (k.key === 'ArrowUp' ? 1 : -1) * (+e.step || 1); if (v > 180) v -= 360; if (v < -180) v += 360; set(e.id, v); sync(); } });
    ['input', 'change'].forEach(n => e.addEventListener(n, sync)); boxes.push({ e, i, sync }); sync();
  }
  /* Johnson, Dec 26: back to sliders. Every value that has a slider is set with it, and nothing is drawn on the picture for it.
     Still dragged: the three dots of the medium, and the four dots of a track you make yourself, which also move sideways. The page draws those dots. */
  const only = /wave-particles|roller-coaster/.test(location.pathname), dots = /^b[1-4]$/;
  document.documentElement.classList.add('dr-none');
  for (const c of document.querySelectorAll('.ctl.dr')) { const s = [...c.querySelectorAll('input[type=range]')]; if (s.length > c.querySelectorAll('output').length) for (const e of s.filter(q => q.dataset.fmt)) { const o = document.createElement('output'); o.className = 'dr-x'; e.before(o); boxes.push({ e, i: o, sync() { const v = FMT[e.dataset.fmt].show(e.value); if (o.textContent !== v) o.textContent = v; } }); } }
  const MOVE = '<svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true"><path d="M11 2v18M2 11h18M8 5l3-3 3 3M8 17l3 3 3-3M5 8l-3 3 3 3M17 8l3 3-3 3" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  document.querySelectorAll('.dr-hint').forEach(p => { p.innerHTML = MOVE + '<span>' + p.innerHTML + '</span>'; });
  const tick = () => { for (const b of boxes) b.sync(); requestAnimationFrame(tick); }; requestAnimationFrame(tick);

  /* ---------- the picture ---------- */
  const scale = c => { const b = c.getBoundingClientRect(); return [b, (c._dw || c.W || b.width) / b.width]; };
  const at = (c, e) => { const [b, k] = scale(c); return [(e.clientX - b.left) * k, (e.clientY - b.top) * k]; };
  const pics = new Map(); let hold = null, used = false;
  const can = h => !h.off && Object.keys(h.set || {}).concat(h.ids || []).every(free);
  /* how far a point is from the edge of a thing: 0 or less inside it */
  const away = (h, px, py) => {
    if (h.box) { const [a, b, w, q] = h.box, u = Math.max(a - px, px - a - w), v = Math.max(b - py, py - b - q); return u > 0 && v > 0 ? Math.hypot(u, v) : Math.max(u, v); }
    if (!h.seg) return Math.hypot(px - h.x, py - h.y) - (h.R || 0); let d = 1e9;
    h.seg.forEach(([a, b], i) => { const [c, e] = h.seg[i + 1] || [a, b], l = (c - a) ** 2 + (e - b) ** 2, t = l ? clamp(((px - a) * (c - a) + (py - b) * (e - b)) / l, 0, 1) : 0; d = Math.min(d, Math.hypot(px - a - t * (c - a), py - b - t * (e - b))); }); return d - (h.R || 0);
  };
  /* turning: the angle from the point it turns round. Taken close to that point, it goes as if taken 30 px away, so that it doesn't jump */
  const lever = (h, px, py) => { const u = px - h.turn[0], v = py - h.turn[1], l = Math.hypot(u, v), m = Math.max(l, 30); return l < 1 ? [30, 0] : [u / l * m, v / l * m]; };
  function find(c, e, touch) {
    const P = pics.get(c); if (!P) return null; const [px, py] = at(c, e), k = scale(c)[1]; let best = null, q = 1;
    for (const h of P.list) { if (!can(h)) continue; if (h.own) { const d = away(h, px, py), w = h.box ? Math.min(h.box[2], h.box[3]) / 2 : h.R || 0, m = (touch ? Math.max(26 - w / k, 8) : 5) * k, s = d <= 0 ? 0.3 : 0.3 + 0.7 * d / m; if (s <= q) { q = s; best = h; } continue; } const r = h.look === 'body' ? Math.max(h.r || h.R, touch ? 26 * k : 0) : Math.max(h.r || 0, (touch ? 30 : 20) * k), d = Math.hypot(px - h.x, py - h.y) / r, s = h.look === 'body' ? 0.35 + d * 0.65 : d; if (d <= 1 && s <= q) { q = s; best = h; } }
    return best && [best, px, py];
  }
  function watch(c) {
    const P = { list: [], over: null }; pics.set(c, P); const box = c.parentElement; let moved = false;
    /* on the frame of the picture and before the page's own listeners, so that a page can still turn its view or place things beside the handles */
    box.addEventListener('pointerdown', e => {
      moved = false; if (e.target !== c || hold || e.button > 0) return; const f = find(c, e, e.pointerType === 'touch'); if (!f) return; e.stopPropagation(); if (e.cancelable) e.preventDefault();
      if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
      const [h, px, py] = f; moved = true; hold = { c, h, key: h.key, id: e.pointerId, ox: px - h.x, oy: py - h.y, sx: px, sy: py }; if (h.turn) { hold.arm = lever(h, px, py); hold.sum = h.from ?? +$(h.id).value; hold.was = Math.atan2(hold.arm[1], hold.arm[0]); } if (!h.own) api.held = h.key; used = true; try { c.setPointerCapture(e.pointerId); } catch (z) { /* the pointer is gone already */ }
      if (h.grab) h.grab(); c.style.cursor = 'grabbing'; boxes.forEach(b => b.i.classList.toggle('on', b.e.id in (h.set || {}) || (h.ids || []).includes(b.e.id)));
    }, true);
    box.addEventListener('pointermove', e => {
      if (hold && hold.id === e.pointerId) { e.stopPropagation(); const [px, py] = at(c, e), h = P.list.find(q => q.key === hold.key) || hold.h, a = px - hold.ox, b = py - hold.oy; if (!can(h)) return; if (h.turn) { const g = Math.atan2(hold.arm[1] + py - hold.sy, hold.arm[0] + px - hold.sx), d = Math.atan2(Math.sin(g - hold.was), Math.cos(g - hold.was)); hold.was = g; hold.sum += d * 180 / Math.PI * h.turn[2]; h.put ? h.put(hold.sum) : set(h.id, hold.sum); return; } if (h.to) h.to(a, b, e); else for (const id in h.set) { if (!h.rel) { set(id, h.set[id](a, b)); continue; }
          const el = $(id), was = hold.last || [hold.h.x, hold.h.y]; hold.acc = hold.acc || {}; hold.acc[id] = clamp((hold.acc[id] ?? +el.value) + h.set[id](a, b) - h.set[id](...was), +el.min, +el.max); set(id, hold.acc[id]); }
        hold.last = [a, b]; return; }
      if (e.target === c && e.pointerType !== 'touch' && !e.buttons) { const f = find(c, e); P.over = f ? f[0].key : null; const want = f ? 'grab' : ''; if (c._cur !== want) { c._cur = want; c.style.cursor = want; } }
    }, true);
    const end = e => { if (!hold || hold.id !== e.pointerId) return; e.stopPropagation(); const h = P.list.find(q => q.key === hold.key) || hold.h; hold = null; api.held = null; c.style.cursor = c._cur = ''; boxes.forEach(b => b.i.classList.remove('on')); if (h.drop) h.drop(); };
    ['pointerup', 'pointercancel'].forEach(n => box.addEventListener(n, end, true)); box.addEventListener('pointerleave', () => { P.over = null; });
    /* the click that follows a drag isn't a tap on the picture */
    box.addEventListener('click', e => { if (moved && e.target === c) { e.stopPropagation(); moved = false; } }, true);
    c.addEventListener('touchstart', e => { if (e.touches.length === 1 && (hold || find(c, e.touches[0], true))) e.preventDefault(); }, { passive: false }); /* only here a finger holds the page still */
  }
  const chev = (x, px, py, g, s) => { x.beginPath(); x.moveTo(px + s * Math.cos(g + 2.2), py + s * Math.sin(g + 2.2)); x.lineTo(px + s * 0.6 * Math.cos(g), py + s * 0.6 * Math.sin(g)); x.lineTo(px + s * Math.cos(g - 2.2), py + s * Math.sin(g - 2.2)); };
  const both = (x, w, col, draw) => { draw(); x.strokeStyle = 'rgba(8,13,24,.85)'; x.lineWidth = w + 2.6; x.stroke(); x.strokeStyle = col; x.lineWidth = w; x.stroke(); };
  function knob(x, h, on, hot, t) {
    const { x: px, y: py } = h, look = h.look || 'dot'; if (look === 'none') return; const R = h.R || (look === 'ring' ? 13 : 9), col = on || hot ? '#22b8f0' : '#fff';
    x.save(); x.lineCap = x.lineJoin = 'round'; x.setLineDash([]); x.globalAlpha = h.dim && !on && !hot ? 0.5 : 1;
    if (!used && !on && !h.dim) { const q = still ? 0.45 : (t * 0.7) % 1; x.strokeStyle = `rgba(34,184,240,${0.75 * (1 - q)})`; x.lineWidth = 2.5; x.beginPath(); x.arc(px, py, R + 3 + q * 10, 0, TAU); x.stroke(); }
    if (look === 'ring') both(x, 2.2, col, () => { x.beginPath(); x.arc(px, py, R + (on ? 2 : 0), 0, TAU); });
    if (look === 'dot') { x.beginPath(); x.arc(px, py, R + (on ? 1.5 : 0), 0, TAU); x.fillStyle = '#fff'; x.fill(); both(x, 3, '#22b8f0', () => { x.beginPath(); x.arc(px, py, R + (on ? 1.5 : 0), 0, TAU); }); }
    const D = Math.PI / 180, dirs = h.dir === 'ew' ? [0, 180] : h.dir === 'ns' ? [90, 270] : h.dir === 'all' ? [0, 90, 180, 270] : typeof h.dir === 'number' ? [h.dir, h.dir + 180] : [];
    if (look !== 'body' || !used || hot || on) for (const g of dirs) if (h.avoid === undefined || Math.abs(((g - h.avoid) % 360 + 540) % 360 - 180) > 35) both(x, 2.2, col, () => chev(x, px + (R + 8) * Math.cos(g * D), py + (R + 8) * Math.sin(g * D), g * D, 5));
    x.restore();
  }
  function show(x, list) {
    const c = x.canvas; c._dw = c.width / x.getTransform().a; const own = list.filter(h => h.own).map(h => { h.look = 'none'; h.key = h.key || h.id; h.set = h.set || {}; if (h.id && !(h.id in h.set)) h.ids = [h.id].concat(h.ids || []); if (h.seg) { h.x = h.x ?? h.seg[0][0]; h.y = h.y ?? h.seg[0][1]; } if (h.box) { h.x = h.x ?? h.box[0] + h.box[2] / 2; h.y = h.y ?? h.box[1] + h.box[3] / 2; } return h; }); list = list.filter(h => !h.own);
    list = only ? list.filter(h => !Object.keys(h.set || {}).concat(h.ids || []).some(id => !dots.test(id) && $(id) && $(id).closest('.ctl.dr'))).map(h => ({ ...h, look: 'none' })) : [];
    document.documentElement.classList.toggle('dr-none', !list.length); list = list.concat(own); if (!list.length && !pics.has(c)) return; if (!pics.has(c)) watch(c); const P = pics.get(c); list.forEach((h, i) => { h.key = h.key || Object.keys(h.set || {}).join() || 'h' + i; });
    P.list = list.filter(h => can(h) || (hold && hold.key === h.key)); const t = performance.now() / 1000; for (const h of P.list) knob(x, h, hold && hold.c === c && hold.key === h.key, P.over === h.key, t);
  }
  const kept = c => (pics.get(c) || { list: [] }).list;
  const hot = key => { if (Array.isArray(key)) return Math.max(...key.map(hot)); if (hold) return hold.key === key ? 2 : 0; for (const P of pics.values()) if (P.over === key && P.list.some(h => h.key === key && can(h))) return 1; return 0; };
  /* the bright edge: the shape of what is drawn, in one light colour, set a little way out all round behind it */
  let glow = null; const lit = (x, key, draw, w = 2.2) => {
    if (hot(key)) { const c = x.canvas, m = x.getTransform(), g = (glow = glow || document.createElement('canvas')).getContext('2d'), d = w * (c.width / c.getBoundingClientRect().width || Math.hypot(m.a, m.b));
      if (glow.width !== c.width || glow.height !== c.height) { glow.width = c.width; glow.height = c.height; } g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, c.width, c.height); g.setTransform(m); g.save(); draw(g); g.restore();
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fff6d8'; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'source-over';
      x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.shadowBlur = 0; x.globalAlpha = 1; for (let i = 0; i < 16; i++) x.drawImage(glow, d * Math.cos(i * TAU / 16), d * Math.sin(i * TAU / 16)); x.restore(); }
    draw(x);
  };
  const api = { _list: c => kept(c).filter(h => !h.own), things: c => kept(c).filter(h => h.own && can(h)), hot, lit, get grabbed() { return hold && hold.h.own ? hold.key : null; }, show, set, held: null, toDir, fromDir, get used() { return used; } };
  return api;
})();
