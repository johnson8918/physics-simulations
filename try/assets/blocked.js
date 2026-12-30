/* When something can't go ahead, say so plainly (Johnson, Dec 27: "a sound effect and a red flash of a button", on all the games and sims).
   The pressed button flashes red and shakes once, a short low buzz plays, and plain words say why. What caused it gets a red ring.
   It is only for a press that is refused: over budget, nothing chosen, an impossible number, a grey button. A wrong answer in a game has
   its own ending, so it never comes here, and a refused press never counts as a try.
   In a game it is lively. On the Simulation tab, and on a page with no game, it is a quieter version of the same.
   site.js loads this file on every page.

   Game.no('First pick a load')                in a game that uses game.js: the words go in the line on the picture
   Game.no('Over by $5', '$5')                 the second words, found inside the first, are red
   Nope.no('go', 'Raise the angle first.')     anywhere else: the words go right under the button.
                                               'go' is the button, or its id. Options: { off: 'words in red', mark: elements or a selector, words: false }
   Nope.box(x, left, top, w, h)                call it every frame: a red ring in the picture round the cause, while the refusal shows
   A page calls these as  window.Nope && Nope.no(...)  so that it works without this file too.

   GREY BUTTONS answer a press by themselves. WHY, below, has the words, by page and by id: a line, or a function that gives one.
   MARK has what gets the red ring in the games that call Game.no.
   The words and the ring go at the next press or change. The sound follows the page's sound switch, and a page without one stays silent.
   One or two soft pulses, never fast blinking. With reduced motion on, the button only turns red and back. */
(() => {
  const $ = id => document.getElementById(id), D = document, still = matchMedia('(prefers-reduced-motion: reduce)').matches, page = location.pathname.split('/').pop().replace(/\.html$/, '');
  const words = id => { const e = $(id); return e ? e.textContent.trim() : ''; }, on = id => { const e = $(id); return !!e && e.checked; };
  const shot = 'The ball can’t clear the cliff like this. Raise the angle or the speed.', drop = 'Raise the launch height first. From the ground there is nothing to drop.', car = 'Drag the car first. The graphs record how it moves.', swing = 'This swing goes straight into the hill. Raise the launch angle.', cities = () => words('trip') ? '' : 'Tap two cities on the map first.';
  const WHY = {
    'projectile-motion': { go: shot, pd: drop },
    'golf-on-a-slope': { go: swing },
    'motion-graphs': { go: car, tm: car },
    'terminal-speed': { ch: () => /open$/.test(words('ch')) && /^Parachute/.test(words('ch')) ? 'The parachute is already open.' : on('na') ? 'Put the air back first.' : words('go') === 'Jump again' ? 'He has already landed. Press Jump again.' : 'Press Jump first. Then open the parachute.' },
    'quark-builder': { bd: () => busy() || 'Only a neutron can do this here. Build a neutron first.', pl: () => busy() || 'Build a particle that holds together first.', un: () => busy() || 'There is nothing to undo.' },
    'elevator': { up: () => riding() || 'The elevator is already at the top.', dn: () => riding() || 'The elevator is already at the bottom.', cut: () => riding(), ac: () => riding(), pz: 'Nothing is moving yet. Press Go up first.' },
    'airbag-crash': { pz: 'Nothing is moving yet. Press Run the crash first.' },
    'circuit-builder': { un: 'There is nothing to undo yet.', re: 'There is nothing to redo.', cl: 'The board is already empty.' },
    'circuits': { un: 'This circuit has only one bulb. Pick another circuit first.' },
    'connecting-meters': { show: 'All the steps are done. Press Start again to see them again.' },
    'electrons-one-at-a-time': { f1: 'The screen is full. Press Clear the screen first.', f2: 'The screen is full. Press Clear the screen first.', f3: 'The screen is full. Press Clear the screen first.' },
    'third-law': { m2: 'There is a wall in place of Skater 2.', who: 'A wall can’t start the push. Pick Skater 2 instead of the wall first.' },
    'pulses': { aB: 'There is only one pulse here. Pick Two pulses first.' },
    'slits-and-gratings': { wl: 'White light has every wavelength in it. Turn it off to pick one.' },
    'hearing-range': { play: 'This device can’t make a tone this high. Pick a lower step.' },
    'beats': { hold: 'The sound is still playing. Stop it first.' },
    'banked-curve': { ns: 'The road is flat. Raise the bank angle first.' },
    'sound-waves': { ggo: () => /again/.test(words('gcl')) ? '' : 'Press the yellow button and listen first.' },
    'rotating-frames': { gre: 'There is nothing to watch yet. Throw first.', go: 'The ball is already let go. Press Reset first.' },
    'chain-reaction': { gr: () => /Start/.test(words('ggo')) ? 'Press Start the shift first.' : '' },
    'ramp-and-friction': { gs: () => /set\)/.test(words('gso')) ? 'This one is set for this round.' : '', gw: () => /set\)/.test(words('gwo')) ? 'This one is set for this round.' : '' },
    'flight-in-wind': { '*': cities },
  };
  const MARK = { 'orbits-and-energy': '#gside', 'double-slit': '#gs', 'loudspeaker': '#gway', 'wire-to-electromagnet': () => [...D.querySelectorAll('#gpA,#gpL,#gpC')].filter(s => !s.hidden), 'two-point-sources': '#gl', 'faraday-ring': '#ga', 'half-life': '#gst', 'circuits': () => [...D.querySelectorAll('#gw .seg')].filter(s => s.querySelector('[data-v=O][aria-pressed=true]')) };
  const busy = () => D.querySelector('#pal button:disabled') ? 'Wait until this change is over.' : '', riding = () => $('pz') && !$('pz').disabled ? 'The elevator is moving. Wait until it stops, or press Reset.' : '';

  const css = D.createElement('style');
  css.textContent = `
@keyframes no-hot{0%{}14%,34%{background:#d92d3a;border-color:#7d0f1a;color:#fff}52%{background:#a51c29;border-color:#7d0f1a;color:#fff}68%,86%{background:#d92d3a;border-color:#7d0f1a;color:#fff}100%{}}
@keyframes no-calm{0%{}22%,64%{background:#fbdedd;border-color:#d92d3a;color:#8a1220}100%{}}
@keyframes no-shake{0%,100%{transform:none}15%{transform:translateX(-6px)}38%{transform:translateX(5px)}62%{transform:translateX(-4px)}84%{transform:translateX(2px)}}
@keyframes no-sway{0%,100%{transform:none}25%{transform:translateX(-3px)}65%{transform:translateX(2.5px)}}
@keyframes no-ring{0%{outline-color:rgba(226,48,61,0)}22%{outline-color:#e2303d}45%{outline-color:rgba(226,48,61,.35)}70%,100%{outline-color:#e2303d}}
@keyframes no-in{from{opacity:0}to{opacity:1}}
.no-b.no-b{animation:no-hot 1.25s ease-in-out,no-shake .42s ease-in-out;opacity:1!important}
.no-b.no-c{animation:no-calm 1.3s ease-in-out,no-sway .4s ease-in-out}
.no-k{outline:3px solid #e2303d;outline-offset:1px;border-radius:12px;animation:no-ring 1.2s ease-in-out}
.panel .no-k:is(.ctl,.sw){outline-offset:5px;border-radius:8px}.panel .two .no-k{outline-offset:4px;border-radius:8px}
.panel .no-m,.no-m{display:flex;align-items:center;gap:9px;grid-column:1/-1;box-sizing:border-box;margin:0;padding:8px 12px;border:2px solid #d92d3a;border-radius:11px;background:#fdeceb;color:#5f0d17;font:600 15px/1.3 "Hanken Grotesk",system-ui,sans-serif;text-align:left;animation:no-in .18s}
.row+.no-m,.ctl+.no-m{margin-top:0}
.no-m svg{flex:none;width:20px;height:20px}.no-m b{font-weight:800;color:#c01525}
:is(.df,.sd)>.no-m{flex:1 0 auto;margin:0 12px 9px;border-color:#ff5a4d;background:#1d0a0f;color:#fff}:is(.df,.sd)>.no-m b{color:#ff8579}
.df-1{flex-wrap:wrap}.df-1>.no-m{flex:1 0 calc(100% - 24px)}
html.full.bare .panel .no-m{flex:1 1 100%;order:-2}
:is(.panel,.df,.sd) :is(button,input,select):disabled{pointer-events:none}
@media(max-width:600px){:is(.df,.sd)>.no-m{margin:0 8px 8px;font-size:14.5px}}
@media(prefers-reduced-motion:reduce){.no-b.no-b{animation:none!important;background:#d92d3a!important;border-color:#7d0f1a!important;color:#fff!important}.no-b.no-c.no-c{background:#fbdedd!important;border-color:#d92d3a!important;color:#8a1220!important}.no-k,.no-m{animation:none!important}}
@media print{.no-m{display:none!important}}`;
  D.head.append(css);

  /* ---------- the buzz: "nuh-uh", two short low notes with enough overtones for a small speaker */
  const TAU = Math.PI * 2, sound = () => { try { return Sfx.bank ? Sfx : null; } catch (e) { return null; } };
  const nope = { s: 0.4, top: 0.2, soft: 0.5, one: 1, make(o, R) {
    for (const [at, f, long] of [[0, 158, 0.1], [0.155, 118, 0.17]]) { let w = 0; for (let i = Math.round(at * R), n = 0; i < o.length; i++, n++) { const t = n / R, e = Math.min(1, t / 0.006) * (t < long ? 1 : Math.exp(-(t - long) / 0.016)); if (t > long && e < 1e-4) break; w += TAU * f / R; for (let h = 1; h < 10; h++) o[i] += e * Math.sin(h * w + h * h * 0.7) * (h === 1 ? 0.45 : 1) * Math.exp(-((h * f / 800) ** 2)); } }
  } };
  /* only when the page shows a sound switch and it is on. On some Simulation tabs the switch is put away, because the sounds are the game's */
  const buzz = calm => { const s = sound(), b = D.querySelector('.sfx'); if (!s || !b || !s.on || getComputedStyle(b).display === 'none') return; if (!s.bank.nope) s.bank.nope = nope; s.play('nope', { k: 1, gain: calm ? 0.45 : 1 }); };

  const inGame = () => { const t = D.querySelectorAll('.gt button')[1]; return !!t && t.getAttribute('aria-pressed') === 'true' && !D.querySelector('.panel.qz-on'); };
  const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  let line = null, rings = [], t0 = -1e9, last = null, lastAt = -1e9, hush = null, timer = 0;
  const wipe = () => { clearTimeout(timer); if (line) line.remove(); line = null; }, unring = () => { rings.forEach(e => e.classList.remove('no-k')); rings = []; };
  const list = m => !m ? [] : typeof m === 'function' ? m() : typeof m === 'string' ? [...D.querySelectorAll(m)] : m.length === undefined || m.nodeType ? [m] : [...m];
  let lit = null, cold = 0; const cool = () => { if (lit) lit.classList.remove('no-b', 'no-c'); lit = null; };
  const flash = (b, calm) => { cool(); lit = b; void b.offsetWidth; b.classList.add('no-b'); if (calm) b.classList.add('no-c'); clearTimeout(cold); cold = setTimeout(cool, 1350); };
  const ring = e => { if (e.type === 'range' || e.closest('.ty')) e = e.closest('.ctl') || e; e.classList.remove('no-k'); void e.offsetWidth; e.classList.add('no-k'); rings.push(e); };
  const N = {
    no(b, text, o = {}) {
      if (typeof b === 'string') b = $(b); const calm = !inGame(); t0 = performance.now(); wipe(); unring(); if (b && b.tagName === 'BUTTON') flash(b, calm); list(o.mark).forEach(ring); buzz(calm);
      if (!text || o.words === false || !b) return; const p = D.createElement('p'), bar = b.closest('.df,.sd'), t = esc(text); p.className = 'no-m'; p.setAttribute('role', 'alert');
      p.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="9" fill="#d92d3a"/><path d="M6.600 6.600l6.800 6.800M13.400 6.600l-6.800 6.800" stroke="#fff" stroke-width="2.200" stroke-linecap="round"/></svg><span>' + (o.off ? t.replace(esc(o.off), q => `<b>${q}</b>`) : t) + '</span>';
      if (bar) bar.append(p); else (b.closest('.ctl') || b.closest('.row') || b.closest('form') || b.closest('.sw') || b.closest('.seg') || b).after(p);
      line = p; timer = setTimeout(wipe, 8000);
      /* the words must be in view: on a phone the panel scrolls under the picture */
      const r = p.getBoundingClientRect(); if (r.bottom > innerHeight - 6 && r.bottom - innerHeight < 200) scrollBy({ top: r.bottom - innerHeight + 12, behavior: still ? 'auto' : 'smooth' });
    },
    /* from Game.no: the words are on the picture, so here are the button, the buzz and the ring */
    game() { const b = last && last.isConnected && performance.now() - lastAt < 250 ? last : $('ggo'); N.no(b, '', { mark: MARK[page] }); },
    /* the line on the picture, drawn by game.js: on a dark plate with a red edge */
    plate(x, W, rows, y, s, strip, off) {
      const { txt, width, rr } = Kit, u = (performance.now() - t0) / 1000, hot = still || u > 1.2 ? 0 : Math.sin(Math.PI * Math.min(1, u / 1.2) * 2) ** 2, w = Math.max(...rows.map(t => width(x, t, s, 800))), top = y(0) - s * 0.5, low = y(rows.length - 1) + s * 0.5, fill = `rgb(${29 + 110 * hot},${10 + 12 * hot},${15 + 18 * hot})`;
      x.save(); x.fillStyle = fill; x.strokeStyle = '#ff5a4d'; if (strip) { x.fillRect(0, 0, W, strip); x.fillStyle = '#ff5a4d'; x.fillRect(0, strip - 3, W, 3); } else { x.lineWidth = 2.5; rr(x, W / 2 - w / 2 - 14, top - 7, w + 28, low - top + 14, 11); x.fill(); x.stroke(); } x.restore();
      rows.forEach((t, i) => { const k = off ? t.indexOf(off) : -1; if (k < 0) { txt(x, t, W / 2, y(i), { a: 'center', s, w: 800, c: '#fff' }); return; } let a = W / 2 - width(x, t, s, 800) / 2; for (const [q, c] of [[t.slice(0, k), '#fff'], [off, '#ff8579'], [t.slice(k + off.length), '#fff']]) { if (q) txt(x, q, a, y(i), { a: 'left', s, w: 800, c }); a += width(x, q, s, 800); } });
    },
    box(x, a, b, w, h, r = 7) { if (!window.Game || Game.kind !== 'no') return; const u = (performance.now() - t0) / 1000, k = still || u > 1.2 ? 1 : 0.35 + 0.65 * Math.sin(Math.PI * Math.min(1, u / 1.2) * 1.5) ** 2; x.save(); x.globalAlpha *= k; x.strokeStyle = '#ff5a4d'; x.lineWidth = 2.5; Kit.rr(x, a, b, w, h, r); x.stroke(); x.restore(); },
  };
  window.Nope = N;

  /* ---------- the next press or change takes the words and the ring away */
  const over = () => { wipe(); unring(); cool(); if (window.Game && Game.kind === 'no' && Game.back) Game.back(); };
  addEventListener('click', e => { /* the click that belongs to the press on something grey */ if (hush && performance.now() - hush.t < 600 && Math.hypot(e.clientX - hush.x, e.clientY - hush.y) < 14) { hush = null; return; } const b = e.target.closest && e.target.closest('button'); if (b) { last = b; lastAt = performance.now(); } over(); }, true);
  addEventListener('change', e => { if (e.isTrusted) over(); }, true);
  addEventListener('input', e => { if (e.isTrusted) { unring(); if (window.Game && Game.kind === 'no' && Game.back) Game.back(); } }, true);
  addEventListener('pointerdown', e => { if (e.target.tagName === 'CANVAS') over(); }, true);

  /* ---------- a press on something grey. The browser sends no click to it, so it is found by its place */
  const seen = e => { if (!e.offsetParent && getComputedStyle(e).position !== 'fixed') return false; const s = getComputedStyle(e); return s.visibility !== 'hidden' && +s.opacity > 0.15; };
  const find = e => {
    const t = e.target; if (!t.closest || !t.closest('.panel,.df,.sd')) return null; const c = t.closest('label.sw,label'), q = c && c.control; if (q && q.disabled && /checkbox|radio/.test(q.type)) return q;
    for (const b of t.querySelectorAll('button:disabled,input:disabled,select:disabled,.ty-off input')) { if (b.closest('.qz,.pf,.ans,.rb') && !b.closest('.ty,.ctl')) continue; const r = b.getBoundingClientRect(); if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom && seen(b)) return b; } return null;
  };
  /* why it is grey */
  const why = b => {
    const free = [...D.querySelectorAll('.panel input[type=range],.panel button')].filter(e => !e.closest('.lab') && !e.classList.contains('sfx')); if (D.querySelector('.lab [data-m=predict][aria-pressed=true]') && free.every(e => e.disabled)) return 'Answer the question in Lab tools first, or close it.';
    const w = WHY[page] || {}, k = b.id in w ? w[b.id] : (b.parentElement && b.parentElement.id in w ? w[b.parentElement.id] : w['*']), t = typeof k === 'function' ? k() : k; if (t && !(b.id === 'go' && inGame() && running())) return t;
    const m = $('ggo') || $('go'), n = words(m && m.id); if (inGame() && m && !m.disabled && /^(next|new|play on|start over)\b/i.test(n)) return `This round is won. Press ${n} first.`;
    return inGame() ? 'Wait until this try is over.' : 'Wait until this run is over.';
  };
  const running = () => { const f = D.querySelector('.dk'); return !!f && f.classList.contains('dk-go'); };
  const press = (b, e) => { hush = e ? { t: performance.now(), x: e.clientX, y: e.clientY } : null; const own = b.closest('.ctl'); N.no(b, why(b), { mark: b.tagName === 'BUTTON' ? null : b.closest('.sw') || own || b }); };
  N.press = b => press(typeof b === 'string' ? $(b) : b);
  let down = null;
  addEventListener('pointerdown', e => { down = null; if (e.button || !e.isPrimary) return; const b = find(e); if (b) down = { b, x: e.clientX, y: e.clientY, t: performance.now() }; }, true);
  addEventListener('pointermove', e => { if (down && down.b.type === 'range' && Math.abs(e.clientX - down.x) > 12 && Math.abs(e.clientY - down.y) < 12) { const b = down.b; down = null; press(b, e); } }, true);
  addEventListener('pointerup', e => { if (!down) return; const { b, x, y, t } = down; down = null; if (Math.hypot(e.clientX - x, e.clientY - y) < 12 && performance.now() - t < 900) press(b, e); }, true);
  addEventListener('pointercancel', () => { down = null; }, true);
})();
