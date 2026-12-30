/* The sliders on the picture, on the Simulation side (Johnson, Dec 27: "the simulations with just like one or two sliders, just make them
   available in the actual game as well"). A page that has only one or two gets them in a strip at the foot of the picture, where the games have
   theirs, on dark cards so that the picture stays calm. Its Launch, Reset and the like come along where there are three or fewer and their
   words are short. They are the page's own controls, moved and not copied, so everything the page does with them goes on working.
   The strip is extra room under the drawing: it covers nothing. The marker at 0 stays. Views, switches, readings and Lab tools stay in the panel.
   PAGES: page name: 'sliders | buttons', by id. A page can also say it itself, on its panel: <div class="panel" data-pics="ow | go re">.
   Three sliders or more: leave the page out. For the games see buttons.js. */
(() => {
  const PAGES = {
    'ball-on-a-bus': 'acc | go re', 'motor-and-generator': 'ow sp an | play again', 'half-life': 'n0 | go re', 'light-clock': 'b1 | z1', 'length-contraction': 'b3', 'simultaneity': 'be | go re', 'refraction': 'th1',
    'chain-reaction': 'rd | go re', 'hot-objects': 'tt | heat keep', 'wire-to-electromagnet': 'ci nl | on rev', 'muon-race': 'b2 | go2', 'alpha-beta-gamma': 'th | go re',
    'wave-particles': 'am fr | go re', 'thin-films': 'th wl', 'heating-curve': 'pw ms | re', 'particle-or-wave': 'pn pa', 'lenzs-law': 'bb ww | go re', 'pulses': 'aA aB | uGo uPause uRe',
    'hearing-range': 'st vo | play', 'frames-of-reference': 'tv bu | go0', 'millikan-oil-drop': 'mV md | mNew mRev', 'diffraction': 'gw gl', 'orbits-and-energy': 'oh ov | oGo oRe',
    'doppler-and-mach-cone': 'dm dT', 'elevator': 'ms ac', 'two-point-sources': 'sd sl', 'twin-trip': 'd4 b4 | go4', 'electrons-one-at-a-time': 've dd vb db | f1 f2 f3', 'electromagnetic-waves': 'ya la | go', 'ac-generator-and-motor': 'gs gp ms mf | play again',
    'friction-up-close': 'fa ma | ramp again', 'electric-field-lines': 'eA eB', 'terminal-speed': 'mm ar | go ch re', 'roller-coaster': 'ch cf | cGo cRe'
  };
  const stage = document.querySelector('.stage'), panel = document.querySelector('.panel'), $ = id => document.getElementById(id), root = document.documentElement;
  const want = panel && (panel.dataset.pics || PAGES[location.pathname.split('/').pop().replace(/\.html$/, '')]); if (!stage || !want || document.querySelector('.sd')) return;
  const [ids, btns] = want.split('|').map(s => s.trim().split(/\s+/).filter(Boolean)), cells = ids.map(id => $(id) && $(id).closest('.ctl')).filter(Boolean), acts = (btns || []).map($).filter(Boolean); if (!cells.length) return;
  const css = document.createElement('style');
  css.textContent = `
.sd{position:relative;z-index:1;display:flex;flex-wrap:wrap;justify-content:center;align-items:stretch;gap:6px 8px;padding:6px 10px 8px;background:#0b1322}.sd[hidden]{display:none}
.sd>*{margin:0;color:#e9eef6;--ink:#e9eef6;--line:#3a4763;--bg:#1b263c;--mute:#a7b2c6;--card:#141d2f}
.sd>.ctl{flex:1 1 230px;max-width:560px;min-width:0;box-sizing:border-box;align-content:center;gap:0;padding:4px 12px 3px;border:1.5px solid #33405c;border-radius:12px;background:#141d2f}
.sd>.ctl>label{align-items:baseline;gap:8px;font-size:14.5px;font-weight:650;line-height:1.15}.sd label :is(sub,sup){line-height:0}.sd>.ctl>input[type=range],.sd>.ctl .nudge input[type=range]{height:26px}.sd>.ctl>.z0{height:11px;margin-top:-6px;line-height:11px}
.sd>.ctl>p{display:none}.sd>.sd-x.sd-x{display:none}
.sd>.lab-hidden{flex:1 1 230px;max-width:560px;box-sizing:border-box;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:4px 12px;border:1.5px dashed #5a6885;border-radius:12px;font-size:14.5px;font-weight:650}.sd>.lab-hidden b{color:#ffb020}
.sd-b{display:flex;flex:0 0 auto;align-items:center;gap:8px}.sd-b:empty,.sd-b.sd-x{display:none}
.sd-b .btn.btn{flex:1 0 auto!important;width:auto;min-height:44px;margin:0;padding:0 15px;border:1.5px solid #46546f;border-radius:12px;font-size:15px;line-height:1.1;white-space:nowrap;touch-action:manipulation}.sd-b .btn.acc{border-color:var(--acc);color:#0f1520}.sd-b .btn svg{display:none}
.sd-b .btn:hover{filter:brightness(1.15)}.sd-b .btn.acc:hover{filter:brightness(.97)}.sd-b .btn[hidden]{display:none}
.panel .sd-0{display:none}html.full.bare .panel.sd-e{display:none}html.full.bare .panel.sd-s{padding:0;background:none}
@media(min-width:881px){.sd>.ctl,.sd>.lab-hidden{flex-basis:195px}.sd-b .btn.btn{padding:0 13px}}
@media(pointer:coarse),(max-width:600px){.sd>.ctl>input[type=range],.sd>.ctl .nudge input[type=range]{height:32px}}
@media(max-width:600px){.sd{padding:6px 8px 8px}.sd-b{flex:1 0 auto}}
@media(max-width:960px) and (max-height:500px) and (orientation:landscape){.sd{gap:4px 6px;padding:4px 6px 5px}.sd>.ctl,.sd>.lab-hidden{flex-basis:170px;padding:2px 10px}.sd>.ctl>input[type=range]{height:26px}.sd>.ctl>label{font-size:13.5px}}
/* a small phone: a window that would take most of the screen moves with the page */
@media(max-width:880px) and (orientation:portrait),(max-width:600px){html:not(.full,.wide) .sim .win.sd-w{position:relative}}
@media print{.sd{display:none}}`;
  document.head.append(css);

  const strip = document.createElement('div'), foot = document.createElement('div'); strip.className = 'sd'; strip.hidden = true; strip.setAttribute('role', 'group'); strip.setAttribute('aria-label', 'Controls'); foot.className = 'sd-b'; strip.append(foot);
  const home = [...cells, ...acts].map(e => { const m = document.createComment(''); e.before(m); return [e, m]; }), boxes = [...new Set(home.map(([, m]) => m.parentElement))].filter(b => b !== panel && b.matches('.row,.two'));
  const game = document.querySelectorAll('.gt button')[1], side = matchMedia('(max-width:960px) and (max-height:500px) and (orientation:landscape)');
  /* the panel's own searches (Lab tools, Predict first) still find what stands on the picture */
  const find = panel.querySelectorAll; panel.querySelectorAll = function (s) { const a = find.call(panel, s), b = strip.parentElement ? strip.querySelectorAll(s) : []; return b.length ? [...b, ...a] : a; };
  for (const t of ['input', 'change']) strip.addEventListener(t, () => panel.dispatchEvent(new Event(t))); /* Lab tools listen on the panel for a new setting */

  let on = false, hung = ''; const playing = () => !!game && game.getAttribute('aria-pressed') === 'true';
  /* a part of the panel that the page hides takes its slider off the picture too */
  const open = m => { const bare = root.matches('.full.bare'); /* the slim strip of full screen hides every part without a control in it, and that says nothing about these */ for (let e = m.parentElement; e && e !== panel; e = e.parentElement) if (e.hidden || e.style.display === 'none' || !bare && !e.classList.contains('sd-0') && getComputedStyle(e).display === 'none') return false; return true; };
  const win = stage.closest('.win'), hang = () => {
    if (!win) return; const h = root.classList; if (hung) win.style.top = ''; let t = '';
    if (on && !h.contains('wide') && !h.contains('full') && getComputedStyle(win).position === 'sticky') { const room = innerHeight - win.offsetHeight - 6; if (room < (parseFloat(getComputedStyle(win).top) || 0)) t = room + 'px'; }
    hung = t; if (t) win.style.top = t;
  };
  const size = () => {
    if (!on || playing()) return; /* in a game the strip is that of buttons.js */
    for (const [e, m] of home) if (strip.contains(e)) e.classList.toggle('sd-x', !open(m));
    const seen = cells.filter(e => !e.hidden && !e.classList.contains('sd-x')).length, h0 = window.footH; foot.classList.toggle('sd-x', !acts.some(b => foot.contains(b) && !b.hidden && !b.classList.contains('sd-x'))); const none = !seen && foot.classList.contains('sd-x'); if (strip.hidden !== none) strip.hidden = none;
    for (const b of boxes) b.classList.toggle('sd-0', ![...b.children].some(e => !e.hidden));
    { const sfx = panel.querySelector('.sfx'), none = ![...find.call(panel, 'button,select,input:not([type=hidden])')].some(e => !e.closest('[hidden],.lab,.st,.sfx')), snd = !!sfx && getComputedStyle(sfx).display !== 'none' && !stage.querySelector('#dsnd') /* the Doppler page's own switch, on the picture */; panel.classList.toggle('sd-e', none && !snd); panel.classList.toggle('sd-s', none && snd); }
    window.footSet = root.classList.contains('full') ? seen : 0; window.footH = strip.hidden ? 0 : strip.offsetHeight || 56; if (window.footH !== h0) dispatchEvent(new Event('resize')); if (win) win.classList.toggle('sd-w', !strip.hidden && win.offsetHeight > innerHeight * .7); hang();
  };
  /* the strip has the colour that most of the picture's lowest edge has */
  const dab = document.createElement('canvas'), pen = dab.getContext('2d', { willReadFrequently: true }); dab.width = 48; dab.height = 1;
  const tint = () => {
    const c = [...stage.querySelectorAll('canvas')].find(c => c.offsetHeight > 60); if (!on || !c || !c.width || !pen) return;
    try {
      pen.clearRect(0, 0, 48, 1); pen.imageSmoothingEnabled = false; pen.drawImage(c, 0, c.height - 2, c.width, 1, 0, 0, 48, 1); const d = pen.getImageData(0, 0, 48, 1).data, n = {}; let best = null;
      for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 250) continue; const k = [d[i] >> 4, d[i + 1] >> 4, d[i + 2] >> 4].join(), q = n[k] || (n[k] = [0, d[i], d[i + 1], d[i + 2]]); if (++q[0] > (best ? best[0] : 0)) best = q; }
      if (best) strip.style.background = `rgb(${best.slice(1)})`;
    } catch (e) { /* a picture that can't be read keeps the dark strip */ }
  };
  const put = () => { /* on a phone on its side the buttons stay beside the picture, so that it keeps its height */
    for (const e of cells) if (!strip.contains(e)) foot.before(e);
    for (const b of acts) if (!side.matches) foot.append(b); else if (foot.contains(b)) { home.find(q => q[0] === b)[1].after(b); b.classList.remove('sd-x'); }
  };
  const place = () => {
    const now = !playing(); if (now === on) return; on = now;
    if (on) { if (!strip.parentElement) stage.append(strip); strip.hidden = false; put(); size(); setTimeout(tint, 300); setTimeout(tint, 1500); return; }
    for (const [e, m] of home) { m.after(e); e.classList.remove('sd-x'); } for (const b of boxes) b.classList.remove('sd-0'); panel.classList.remove('sd-e', 'sd-s'); strip.hidden = true; if (win) win.classList.remove('sd-w'); if (hung && win) { win.style.top = ''; hung = ''; }
    if (!document.querySelector('.df:not([hidden])')) { window.footH = 0; dispatchEvent(new Event('resize')); } /* buttons.js may have set its own already */
  };
  /* after buttons.js has put the game's own strip away */
  if (game) new MutationObserver(() => { if (playing()) place(); else setTimeout(place, 0); }).observe(game, { attributes: true, attributeFilter: ['aria-pressed'] });
  let due = 0; const soon = () => { if (!due) due = requestAnimationFrame(() => { due = 0; place(); size(); }); };
  new MutationObserver(l => { if (l.some(r => r.target !== panel && !r.target.closest('.lab,.st'))) soon(); }).observe(panel, { attributes: true, attributeFilter: ['hidden', 'style', 'class'], subtree: true });
  new MutationObserver(soon).observe(strip, { attributes: true, attributeFilter: ['hidden'], subtree: true, childList: true });
  new MutationObserver(soon).observe(root, { attributes: true, attributeFilter: ['class'] }); /* Expand, Full screen, Show less */
  if (window.ResizeObserver) { const o = new ResizeObserver(size); o.observe(strip); if (win) o.observe(win); }
  side.addEventListener('change', () => { if (on) { put(); size(); } }); let tt = 0; addEventListener('resize', () => { if (!on) return; size(); clearTimeout(tt); tt = setTimeout(tint, 300); });
  place();
})();
