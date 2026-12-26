/* The game view of a simulation page: a switch at the top of the panel between the game and the simulation.
   Load it after kit.js. In the page, whatever belongs to the simulation sits in <div class="forS"> and whatever belongs
   to the game in <div class="forG">, and the page's own loop calls Game.draw(t) while Game.on is true.

   Game.setup({ canvas: 'c1', aria: 'what the picture shows', draw(dt, t) { ... }, leave() { ... } })
                                 the page opens on the game. An address that ends in #simulation opens on the simulation
   Game.say('text', 'win')       the line at the top of the picture, also read out by screen readers. 'win', 'miss' or nothing
   Game.banner(x, W, nar)        draws that line; it takes two lines where one is too long. Call it last. With a height for
                                 a strip, it lies on a dark strip that tall, for pictures that are light at the top
   Game.done(won)                counts a round: won or not. Shown in the element with the id score
   Game.pick(list), Game.rnd(a, b, step)   random choices for a new round
   Game.place(w, h, spots, segs, W, H)   the first [x, y] (middle of a label w by h) that stays in the picture and off every line [[x, y], [x, y]] and box [l, t, r, b]
   Game.set(id, v)               moves a slider as a hand would */
window.Game = (() => {
  const { $, C, f, txt, width } = Kit, css = document.createElement('style');
  css.textContent = '.forS,.forG{display:contents}.inv .forS,.inv .forG{display:grid;gap:8px}.panel.gm .lab{display:none}#score{font-weight:700;font-size:15px;margin:0}' +
    /* full screen: the same rules as for a page without a game. The picture already shows the readings */
    'html.full.bare .panel>:is(.forS,.forG)>div:not([class]){display:none}html.full.bare .panel>.forG>.row,html.full.bare .panel>.forS>.row{order:-1;flex:none;gap:8px;margin:0}html.full.bare .panel>#gview,html.full.bare .panel>:has(>h1){order:2}html.full.bare .panel>:is(.forS,.forG)>.ctl{flex:1 1 170px;max-width:260px}html.full.bare .panel>.forS>.two{flex:1 1 300px;max-width:460px}html.full.bare .panel>:is(.forS,.forG)>.seg{flex:0 1 auto;margin:0}html.full.bare .panel>.forS>.sw{flex:none;gap:9px;margin:0}@media(max-width:880px) and (orientation:portrait),(max-width:600px){html.full.bare .panel>:is(.forS,.forG)>.ctl{max-width:none}}';
  document.head.append(css);
  const G = { on: false, won: 0, tries: 0, text: '', kind: '' }; let cfg = null, last = 0, live = null, simAria = null;
  G.random = Math.random;
  G.rnd = (a, b, step) => { const n = Math.round((b - a) / step); return +(a + Math.floor(G.random() * (n + 1)) * step).toFixed(6); };
  G.pick = q => q[Math.floor(G.random() * q.length)];
  G.set = (id, v) => { const e = $(id); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); };
  G.say = (t, kind = '') => { if (t === G.text && kind === G.kind) return; G.text = t; G.kind = kind; if (live) live.textContent = t; };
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
    if (tones.lut === undefined) { const n = tones.map(([v, c]) => [v, parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]), soft = 0.035; tones.lut = new Uint32Array(1025); for (let i = 0; i <= 1024; i++) { const v = i / 512 - 1; let q = n[0].slice(1); for (let k = 1; k < n.length; k++) { const u = Math.max(0, Math.min(1, (v - n[k][0]) / soft + 0.5)); q = q.map((z, m) => z + (n[k][m + 1] - z) * u); } tones.lut[i] = (255 << 24 | Math.round(q[2]) << 16 | Math.round(q[1]) << 8 | Math.round(q[0])) >>> 0; } }
    const lut = tones.lut; for (let j = 0, k = 0; j < lh; j++) for (let i = 0; i < lw; i++, k++) { const v = at(i, j, k); d[k] = v !== v ? 0 : lut[v <= -1 ? 0 : v >= 1 ? 1024 : (v * 512 + 512) | 0]; }
    g.putImageData(im, 0, 0); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.drawImage(wat, a, b, w, h);
  };
  /* a hidden picture W by H, painted again only when key changes, then copied */
  const kept = {};
  G.sheet = (x, name, key, W, H, paint) => { const z = x.getTransform().a, q = kept[name] || (kept[name] = { c: document.createElement('canvas') }), k = [key, W.toFixed(1), H.toFixed(1), z.toFixed(3)].join(); if (q.k !== k) { q.k = k; q.c.width = Math.ceil(W * z); q.c.height = Math.ceil(H * z); const g = q.c.getContext('2d'); g.setTransform(z, 0, 0, z, 0, 0); g.lineJoin = g.lineCap = 'round'; paint(g); } return q.c; };
  G.put = (x, c, a, b) => { x.save(); const z = x.getTransform(); x.setTransform(1, 0, 0, 1, z.e, z.f); x.drawImage(c, Math.round(a * z.a), Math.round(b * z.a)); x.restore(); };
  G.banner = (x, W, nar, strip = 0) => {
    if (strip) { x.fillStyle = '#0b1322'; x.fillRect(0, 0, W, strip); }
    if (!G.text) return; let s = nar ? 15.5 : 18, c = G.kind === 'win' ? '#ffe04a' : G.kind === 'miss' ? '#ffb3a7' : '#f4f7fb', w = width(x, G.text, s, 800), rows = [G.text];
    if (w > W - 24) { const q = G.text.split(' '); let k = 1, best = 1e9; for (let i = 1; i < q.length; i++) { const d = Math.max(width(x, q.slice(0, i).join(' '), s, 800), width(x, q.slice(i).join(' '), s, 800)); if (d < best) { best = d; k = i; } } rows[0] = q.slice(0, k).join(' '); rows[1] = q.slice(k).join(' '); if (strip && strip < 34) s = 13; }
    rows.forEach((t, i) => txt(x, t, W / 2, (strip ? strip / 2 + 1 - (rows.length - 1) * (s + 1) / 2 : nar ? 17 : 22) + i * (s + (strip ? 1 : 4)), { a: 'center', s, w: 800, c }));
  };
  function show(on) {
    if (on !== G.on && cfg.leave && !on) cfg.leave(); G.on = on; last = 0;
    document.querySelectorAll('.forS').forEach(e => { e.hidden = on; }); document.querySelectorAll('.forG').forEach(e => { e.hidden = !on; });
    $('gview').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', (b.dataset.v === 'game') === on)); document.querySelector('.panel').classList.toggle('gm', on);
    const c = $(cfg.canvas); if (on) { c.setAttribute('role', 'img'); c.setAttribute('aria-label', cfg.aria); } else if (simAria) c.setAttribute('aria-label', simAria); else { c.removeAttribute('role'); c.removeAttribute('aria-label'); }
  }
  G.setup = c => {
    cfg = c; simAria = $(c.canvas).getAttribute('aria-label'); live = document.createElement('p'); live.setAttribute('role', 'status'); live.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);margin:0'; document.querySelector('.panel').append(live);
    $('gview').querySelectorAll('button').forEach(b => { b.onclick = () => show(b.dataset.v === 'game'); }); show(location.hash !== '#simulation');
  };
  G.draw = t => { const dt = last ? Math.min(0.05, (t - last) / 1000) : 0; last = t; cfg.draw(dt, t / 1000); };
  return G;
})();
