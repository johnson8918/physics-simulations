/* The game view of a simulation page: a switch at the top of the panel between the game and the simulation.
   Load it after kit.js. In the page, whatever belongs to the simulation sits in <div class="forS"> and whatever belongs
   to the game in <div class="forG">, and the page's own loop calls Game.draw(t) while Game.on is true.

   Game.setup({ canvas: 'c1', aria: 'what the picture shows', draw(dt, t) { ... }, leave() { ... } })
                                 the page opens on the simulation. An address that ends in #game opens on the game
   Game.say('text', 'win')       the line at the top of the picture, also read out by screen readers. 'win', 'miss' or nothing
   Game.no('text', '$5')         the same line for a press that can't go ahead: nothing chosen, over budget. blocked.js adds the red flash and the buzz. It counts
                                 as no try. The second words, found inside the first, are red
   Game.banner(x, W, nar)        draws that line; it takes two lines where one is too long. Call it last. With a height for
                                 a strip, it lies on a dark strip that tall, for pictures that are light at the top
   Game.done(won)                counts a round: won or not. Shown in the element with the id score
   Game.pick(list), Game.rnd(a, b, step)   random choices for a new round
   Game.place(w, h, spots, segs, W, H)   the first [x, y] (middle of a label w by h) that stays in the picture and off every line [[x, y], [x, y]] and box [l, t, r, b]
   Game.set(id, v)               moves a slider as a hand would
   Game.art(x, px, py, k, list)  a drawing made of [path, fill, edge, width] pieces, k times as large as its own units, at (px, py). edge and width can be left out
   Sounds of its own, for Sfx:   splash, slosh, breaker, surf (lasting), gloop, ribbit, quack and horn. Water is made of many small bubbles, as real water sounds are */
window.Game = (() => {
  const { $, C, f, txt, width } = Kit, css = document.createElement('style');
  css.textContent = '.forS,.forG{display:contents}.inv .forS,.inv .forG{display:grid;gap:8px}.panel.gm .lab{display:none}.panel:not(.gm) .sfx{display:none}#score{font-weight:700;font-size:15px;margin:0}' +
    /* full screen: the same rules as for a page without a game. The picture already shows the readings */
    'html.full.bare .panel>:is(.forS,.forG)>div:not([class]){display:none}html.full.bare .panel>.forG>.row,html.full.bare .panel>.forS>.row{order:-1;flex:none;gap:8px;margin:0}html.full.bare .panel>#gview,html.full.bare .panel>:has(>h1){order:2}html.full.bare .panel>:is(.forS,.forG)>.ctl{flex:1 1 170px;max-width:260px}html.full.bare .panel>.forS>.two{flex:1 1 300px;max-width:460px}html.full.bare .panel>:is(.forS,.forG)>.seg{flex:0 1 auto;margin:0}html.full.bare .panel>.forS>.sw{flex:none;gap:9px;margin:0}@media(max-width:880px) and (orientation:portrait),(max-width:600px){html.full.bare .panel>:is(.forS,.forG)>.ctl{max-width:none}}';
  document.head.append(css);
  const G = { on: false, won: 0, tries: 0, text: '', kind: '' }; let cfg = null, last = 0, live = null, simAria = null;
  G.random = Math.random;
  G.rnd = (a, b, step) => { const n = Math.round((b - a) / step); return +(a + Math.floor(G.random() * (n + 1)) * step).toFixed(6); };
  G.pick = q => q[Math.floor(G.random() * q.length)];
  G.set = (id, v) => { const e = $(id); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); };
  const LV = window.Levels; /* levels.js: a game with four rounds or more */
  G.say = (t, kind = '') => { if (t === G.text && kind === G.kind) return; G.text = t; G.kind = kind; if (LV) LV.see(); if (live) live.textContent = LV ? LV.read(t) : t; };
  G.no = (t, off = '') => { if (G.kind !== 'no') G.was = [G.text, G.kind]; G.text = t; G.kind = 'no'; G.off = off; if (live) { live.textContent = ''; setTimeout(() => { if (G.text === t && G.kind === 'no') live.textContent = t; }, 80); } if (window.Nope) Nope.game(); };
  G.back = () => { if (G.kind === 'no') [G.text, G.kind] = G.was; }; /* the line from before the refusal */
  G.done = won => { G.tries++; if (won) G.won++; const e = $('score'); if (e) e.textContent = `Score: ${G.won} of ${G.tries}`; };
  G.place = (w, h, spots, segs, W, H) => {
    const cost = ([a, b]) => { const l = a - w / 2 - 4, r = a + w / 2 + 4, t = b - h / 2 - 2, u = b + h / 2 + 2; let n = l < 2 || r > W - 2 || t < 2 || u > H - 2 ? 100 : 0; for (const q of segs) { if (q.length === 4) { if (q[0] < r && q[2] > l && q[1] < u && q[3] > t) n += 10; } else for (let i = 0; i <= 60; i++) { const px = q[0][0] + (q[1][0] - q[0][0]) * i / 60, py = q[0][1] + (q[1][1] - q[0][1]) * i / 60; if (px > l && px < r && py > t && py < u) n++; } } return n; };
    let best = null, low = 1e9; for (const p of spots) { const c = cost(p); if (c < low) { low = c; best = p; if (!c) break; } } return best;
  };
  /* words over moving water: a dark edge round each letter keeps them clear */
  G.label = (x, t, px, py, o = {}) => { x.save(); x.font = (o.w || 800) + ' ' + (o.s || 15) + 'px "Hanken Grotesk",system-ui,sans-serif'; x.textAlign = o.a || 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = 4.5; x.strokeStyle = o.e || 'rgba(8,16,30,.9)'; x.strokeText(Kit.minus(t), px, py); x.restore(); txt(x, t, px, py, { a: o.a || 'center', s: o.s || 15, w: o.w || 800, c: o.c || '#fff' }); };
  /* a flat-coloured picture of water: at(i, j) gives the height from -1 to 1 (or NaN for none) of lw by lh points, tones is a list of [height, '#rrggbb'] from low to high */
  const wat = document.createElement('canvas');
  G.water = (x, a, b, w, h, lw, lh, at, tones) => {
    if (wat.width !== lw || wat.height !== lh) { wat.width = lw; wat.height = lh; } const g = wat.getContext('2d'), im = g.createImageData(lw, lh), d = new Uint32Array(im.data.buffer);
    if (tones.lut === undefined) { const n = tones.map(([v, c]) => [v, parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]), soft = tones.soft || 0.035; tones.lut = new Uint32Array(1025); for (let i = 0; i <= 1024; i++) { const v = i / 512 - 1; let q = n[0].slice(1); for (let k = 1; k < n.length; k++) { const u = Math.max(0, Math.min(1, (v - n[k][0]) / soft + 0.5)); q = q.map((z, m) => z + (n[k][m + 1] - z) * u); } tones.lut[i] = (255 << 24 | Math.round(q[2]) << 16 | Math.round(q[1]) << 8 | Math.round(q[0])) >>> 0; } }
    const lut = tones.lut; for (let j = 0, k = 0; j < lh; j++) for (let i = 0; i < lw; i++, k++) { const v = at(i, j, k); d[k] = v !== v ? 0 : lut[v <= -1 ? 0 : v >= 1 ? 1024 : (v * 512 + 512) | 0]; }
    g.putImageData(im, 0, 0); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.drawImage(wat, a, b, w, h);
  };
  /* a hidden picture W by H, painted again only when key changes, then copied */
  const kept = {};
  G.sheet = (x, name, key, W, H, paint) => { const z = x.getTransform().a, q = kept[name] || (kept[name] = { c: document.createElement('canvas') }), k = [key, W.toFixed(1), H.toFixed(1), z.toFixed(3)].join(); if (q.k !== k) { q.k = k; q.c.width = Math.ceil(W * z); q.c.height = Math.ceil(H * z); const g = q.c.getContext('2d'); g.setTransform(z, 0, 0, z, 0, 0); g.lineJoin = g.lineCap = 'round'; paint(g); } return q.c; };
  G.put = (x, c, a, b) => { x.save(); const z = x.getTransform(); x.setTransform(1, 0, 0, 1, z.e, z.f); x.drawImage(c, Math.round(a * z.a), Math.round(b * z.a)); x.restore(); };
  const paths = new Map(), path = d => { let p = paths.get(d); if (!p) paths.set(d, p = new Path2D(d)); return p; };
  G.path = path;
  G.art = (x, px, py, k, list, o = {}) => { x.save(); x.translate(px, py); if (o.turn) x.rotate(o.turn); x.scale(k * (o.flip ? -1 : 1), k * (o.tall || 1)); x.lineJoin = x.lineCap = 'round'; for (const [d, fill, edge, w = 1.5] of list) { const p = path(d); if (fill) { x.fillStyle = fill; x.fill(p); } if (edge) { x.strokeStyle = edge; x.lineWidth = w / k; x.stroke(p); } } x.restore(); };
  /* ---- sounds that only these games need, worked out like the ones in sound.js. o: the samples, R: how many a second, k: how hard, n: noise from -1 to 1 */
  if (typeof Sfx !== 'undefined' && Sfx.bank) {
    const TAU = Math.PI * 2, B = Sfx.bank, REAL = {}; for (const n of ['splash', 'swash', 'roller']) if (B[n] && B[n].file) REAL[n] = B[n];
    const env = (t, up, d) => t < 0 ? 0 : t < up ? Math.sin(t / up * Math.PI / 2) : Math.exp(-(t - up) / d);
    /* noise between lo and hi hertz (hi can be a function of time), as loud as amp(t) */
    const hiss = (o, R, lo, hi, amp, n) => { let a = 0, b = 0, c = 0; for (let i = 0; i < o.length; i++) { const t = i / R, h = typeof hi === 'function' ? hi(t) : hi, m = 1 - Math.exp(-TAU * h / R), l = 1 - Math.exp(-TAU * lo / R); a += m * (n() - a); b += m * (a - b); c += l * (b - c); o[i] += (b - c) * amp(t) * Math.sqrt(R / (4 * h)); } };
    /* an air bubble in water: a short note that slides up a little. Nearly all the sound of water is bubbles like this, small ones high and large ones low */
    const bubble = (o, R, at, f, a, rise = 0.12) => { const d = 0.13 / f * 9 + 0.0035; let w = 0; for (let i = Math.round(at * R), z = Math.min(o.length, i + Math.round(6 * d * R)), t = 0; i < z; i++, t += 1 / R) { w += TAU * f * (1 + rise * t / d) / R; o[i] += a * env(t, 0.0012, d) * Math.sin(w); } };
    const U = n => Math.abs(n()), crowd = (o, R, n, num, when, lo, hi, a) => { for (let i = 0; i < num; i++) { const f = lo * (hi / lo) ** U(n); bubble(o, R, when(U(n)), f, a * (0.25 + 0.75 * U(n) ** 2) * (lo / f) ** 0.35, 0.05 + 0.25 * U(n)); } };
    /* something slim going into a lake: a soft slap, the hollow plop of the hole closing, then drops falling back */
    B.splash = { s: 1.3, top: 0.36, soft: 0.5, make(o, R, k, n) { hiss(o, R, 200, t => 700 + 1700 * Math.exp(-t / 0.05), t => 0.55 * env(t, 0.006, 0.07), n); hiss(o, R, 400, 2600, t => 0.2 * env(t, 0.05, 0.2), n); bubble(o, R, 0.07, 210, 0.75, 0.9); bubble(o, R, 0.12, 330, 0.4, 0.7); crowd(o, R, n, 90, u => 0.01 + 0.5 * u * u, 420, 2600, 0.42); crowd(o, R, n, 34, u => 0.3 + 0.8 * u, 800, 3200, 0.2); } };
    /* a push of water: a paddle starting up, a gate letting the sea in */
    B.slosh = { s: 1.1, top: 0.24, soft: 0.6, make(o, R, k, n) { hiss(o, R, 90, 620, t => 0.9 * Math.sin(Math.min(1, t / 0.9) * Math.PI) ** 2, n); hiss(o, R, 500, 1700, t => 0.16 * Math.sin(Math.min(1, t / 0.8) * Math.PI) ** 2, n); crowd(o, R, n, 60, u => 0.12 + 0.75 * u, 260, 1500, 0.3); } };
    /* a wave breaking on sand: it swells, falls and fizzes out */
    B.breaker = { s: 2.6, hit: 0.35, top: 0.3, soft: 0.6, make(o, R, k, n) { const e = t => t < 0.35 ? (t / 0.35) ** 2 : Math.exp(-(t - 0.35) / 0.55); hiss(o, R, 90, t => 500 + 1500 * e(t), t => 0.95 * e(t), n); hiss(o, R, 900, 4200, t => 0.2 * (t < 0.4 ? (t / 0.4) ** 3 : Math.exp(-(t - 0.4) / 0.8)), n); crowd(o, R, n, 150, u => 0.25 + 1.7 * u * u, 380, 2800, 0.2); } };
    /* small waves running up a beach one after the other */
    B.surf = { s: 6, top: 0.15, loop: 1, make(o, R, k, n) { const e = (at, long) => t => { const u = ((t - at + 12) % 3) / long; return u < 0.3 ? 0.12 + 0.88 * Math.sin(u / 0.3 * Math.PI / 2) ** 2 : 0.12 + 0.88 * Math.exp(-(u - 0.3) * 2.6); }; hiss(o, R, 110, 800, t => 0.8 * e(0, 3)(t), n); hiss(o, R, 800, 3000, t => 0.2 * e(0.25, 3)(t), n); crowd(o, R, n, 170, u => 6.2 * u, 420, 2400, 0.13); } };
    /* a large bubble or two rising */
    B.gloop = { s: 0.6, top: 0.26, soft: 0.6, make(o, R, k, n) { bubble(o, R, 0, 240, 0.9, 0.9); bubble(o, R, 0.11, 330, 0.6, 0.8); bubble(o, R, 0.2, 450, 0.4, 0.6); crowd(o, R, n, 14, u => 0.05 + 0.4 * u, 600, 1500, 0.16); } };
    /* two frogs: short bursts of clicks in the throat */
    B.ribbit = { s: 0.75, top: 0.17, soft: 0.8, make(o, R, k, n) { for (const [at, long, f0, f1, a] of [[0, 0.15, 620, 760, 0.8], [0.19, 0.26, 700, 1080, 1]]) for (let t = 0; t < long; t += 0.0135) { const u = t / long, f = f0 + (f1 - f0) * u, g = a * Math.sin(Math.min(1, u * 1.15 + 0.08) * Math.PI) ** 0.6; let w = 0; for (let i = Math.round((at + t) * R), v = 0; v < 0.013 && i < o.length; i++, v += 1 / R) { w += TAU * f / R; o[i] += g * env(v, 0.0008, 0.0042) * (Math.sin(w) + 0.45 * Math.sin(2 * w + 0.6) + 0.08 * n()); } } } };
    /* the press that turns the sound on: one drop of water, or a page's own choice */
    B.bounce = { s: 0.35, top: 0.2, soft: 0.8, make(o, R) { bubble(o, R, 0, 700, 0.9, 0.7); bubble(o, R, 0.09, 1050, 0.45, 0.5); } };
    /* where sound.js brings real recordings, the lake, the sea and the breaking wave are those */
    for (const [name, real, hit] of [['splash', 'splash', 0], ['surf', 'swash', 0], ['breaker', 'roller', 0.8]]) if (REAL[real]) B[name] = Object.assign({}, REAL[real], { of: real }, hit ? { hit } : {});
    /* two quacks: a buzzing reed through a beak that opens and shuts */
    B.quack = { s: 0.62, top: 0.24, soft: 0.7, make(o, R, k, n) { for (const [at, long, f0] of [[0, 0.17, 265], [0.27, 0.22, 250]]) { let w = 0, y1 = 0, y2 = 0, z1 = 0, z2 = 0; for (let i = Math.round(at * R), t = 0; t < long + 0.05 && i < o.length; i++, t += 1 / R) { const u = t / long, e = env(t, 0.012, 9) * Math.min(1, Math.max(0, (long - t) / 0.05)), f = f0 * (1.06 - 0.22 * u) * (1 + 0.02 * n()); w = (w + f / R) % 1; const src = (w < 0.32 ? 1 : -0.47) + 0.12 * n(), F = 900 + 420 * Math.sin(Math.min(1, u) * Math.PI), r = Math.exp(-Math.PI * 170 / R), q = Math.exp(-Math.PI * 320 / R); const a = (1 - r) * src + 2 * r * Math.cos(TAU * F / R) * y1 - r * r * y2; y2 = y1; y1 = a; const b = (1 - q) * src + 2 * q * Math.cos(TAU * 2350 / R) * z1 - q * q * z2; z2 = z1; z1 = b; o[i] += e * (a + 0.5 * b); } } } };
    /* a small ferry's horn */
    B.horn = { s: 1.3, top: 0.2, soft: 0.8, make(o, R) { for (const [f, a] of [[185, 1], [233, 0.8]]) for (let h = 1; h < 9; h++) for (let i = 0; i < o.length; i++) { const t = i / R; o[i] += a / h ** 1.15 * Math.min(1, t / 0.05) * Math.min(1, Math.max(0, (1.2 - t) / 0.16)) * Math.sin(TAU * f * h * t + h); } } };
  }
  G.banner = (x, W, nar, strip = 0) => {
    if (strip) { x.fillStyle = '#0b1322'; x.fillRect(0, 0, W, strip); }
    const said = LV ? LV.shown(G.text) : G.text; if (!said) return; let s = nar ? 15.5 : 18, c = G.kind === 'win' ? '#ffe04a' : G.kind === 'miss' ? '#ffb3a7' : '#f4f7fb', w = width(x, said, s, 800), rows = [said];
    if (w > W - 24) { const q = said.split(' '); let k = 1, best = 1e9; for (let i = 1; i < q.length; i++) { const d = Math.max(width(x, q.slice(0, i).join(' '), s, 800), width(x, q.slice(i).join(' '), s, 800)); if (d < best) { best = d; k = i; } } rows[0] = q.slice(0, k).join(' '); rows[1] = q.slice(k).join(' '); if (strip && strip < 34) s = 13; }
    if (G.kind === 'no' && window.Nope) return Nope.plate(x, W, rows, i => (strip ? strip / 2 + 1 - (rows.length - 1) * (s + 1) / 2 : nar ? 17 : 22) + i * (s + (strip ? 1 : 4)), s, strip, G.off);
    rows.forEach((t, i) => txt(x, t, W / 2, (strip ? strip / 2 + 1 - (rows.length - 1) * (s + 1) / 2 : nar ? 17 : 22) + i * (s + (strip ? 1 : 4)), { a: 'center', s, w: 800, c }));
  };
  function show(on) {
    if (on !== G.on && cfg.leave && !on) cfg.leave(); G.on = on; last = 0;
    document.querySelectorAll('.forS').forEach(e => { e.hidden = on; }); document.querySelectorAll('.forG').forEach(e => { e.hidden = !on; }); if (LV) LV.see();
    $('gview').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', (b.dataset.v === 'game') === on)); document.querySelector('.panel').classList.toggle('gm', on);
    const c = $(cfg.canvas); if (on) { c.setAttribute('role', 'img'); c.setAttribute('aria-label', cfg.aria); } else if (simAria) c.setAttribute('aria-label', simAria); else { c.removeAttribute('role'); c.removeAttribute('aria-label'); }
  }
  G.setup = c => {
    cfg = c; simAria = $(c.canvas).getAttribute('aria-label'); live = document.createElement('p'); live.setAttribute('role', 'status'); live.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);margin:0'; document.querySelector('.panel').append(live);
    $('gview').querySelectorAll('button').forEach(b => { b.onclick = () => show(b.dataset.v === 'game'); }); show(location.hash === '#game');
  };
  G.draw = t => { const dt = last ? Math.min(0.05, (t - last) / 1000) : 0; last = t; cfg.draw(dt, t / 1000); };
  return G;
})();
