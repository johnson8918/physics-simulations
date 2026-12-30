/* The buttons on the picture. In a game, the page's own action buttons (Start, Fire, Launch, Try again, New round and the like)
   stand along the foot of the picture, the same place in every game: the main one in the middle, the smaller ones to the right,
   and a second small one to the left. The foot takes the colour of the picture's lowest edge, so it reads as more of the same
   scene, and it is extra room, so the buttons cover nothing.
   They are the page's own buttons, moved and not copied, so everything the page does with them goes on working: its words,
   hidden, disabled, clicks, Enter in a number box. On the Simulation tab they are back in the panel.
   Nothing to add to a page: the main button has the id ggo (or go, on a page where both tabs share it) and stands in a
   <div class="row"> (or another box of their own) with the others. A button that is a step of its own, elsewhere in the panel, comes along with data-side="left". Page scripts must find these buttons by id, not by .panel .row.
   THE SLIDERS come along where a game asks for only one or two things at a time (Johnson, Dec 27: "move all the sliders into the actual
   game itself ... larger sliders with a lot of settings, keep them off to the side"). They stand on light cards in the same strip, each with
   its label, slider, number box and unit: beside the buttons where there is room for that, above them where there isn't. Again the page's own
   controls, moved. A choice that is part of the same answer (a direction, a ticket or no ticket) comes along.
   For a new page nothing has to be added. data-pic on a .ctl or .seg brings another choice along, data-pic="no" keeps one in the panel, and
   data-pic="no" on .panel keeps them all there: for a game with three settings or more.
   While a run is going the main button is off, and then it is out of sight. Off for another reason, it is only dimmed. */
(() => {
  const tabs = document.querySelector('.gt'), stage = document.querySelector('.stage'), panel = document.querySelector('.panel'), $ = id => document.getElementById(id);
  if (!tabs || !stage || !panel || document.querySelector('.dk')) return;
  const game = tabs.querySelectorAll('button')[1], both = $('go'), main = $('ggo') || (both && !both.closest('.forS') ? both : null), row = main && (main.closest('.row') || main.parentElement); if (!game || !row) return;
  const INK = '#0f1520', css = document.createElement('style');
  css.textContent = `
.df{position:relative;z-index:1;display:flex;flex-direction:column;background:#0b1322}.df[hidden]{display:none!important}.df-1{flex-direction:row;align-items:center}
.ds{display:flex;gap:8px;padding:6px 12px 2px}.ds[hidden]{display:none!important}.ds>.ds-x.ds-x{display:none!important}
.df-1 .ds{flex:1 1 0;padding:0 0 5px 12px}.df-1 .dk{flex:none;display:flex;padding-left:10px}.df-1 .dk>span:empty{display:none}
html.full.bare .panel.dk-e{display:none!important}
.ds>*{flex:1 1 0;min-width:0;margin:0;color:${INK};--ink:${INK};--line:#d5d2c6;--bg:#fff;--mute:#5a6475}
.ds>.ctl{display:grid!important;grid-template-columns:minmax(0,1fr) auto;align-content:center;align-items:center;gap:0 10px!important;min-height:50px;padding:3px 10px;border:2.5px solid ${INK};border-radius:12px;background:#fffaf0}.ds>.ctl[hidden]{display:none!important}
.ds>.ctl>label{grid-area:1/1/2/2;align-self:center;font-size:14.5px;font-weight:700;line-height:1.12;gap:8px}.ds>.ctl:not(.ty-on)>label{grid-area:1/1/2/3}.ds>.ctl.ty-on>label{padding-right:var(--hint,0)}
.ds>.ctl>input[type=range],.ds>.ctl>:is(.row,.nudge){grid-area:2/1/3/2;height:24px;margin:0;gap:0}.ds>.ctl:not(.ty-on)>input[type=range]{grid-area:2/1/3/3}.ds>.ctl .nudge input[type=range]{height:24px}
.ds>.ctl>.z0{display:none}.ds label :is(sub,sup){line-height:0}
.ds>.ctl>.ty{grid-area:1/2/3/3;min-width:max-content;padding-right:3px}.ds .ty>*{flex:none}.ds .ty input{width:84px;min-height:40px;padding:0 8px}.ds .ty-u{min-width:0}
.ds>.ctl.ty-on>.ty-h{grid-area:1/1/2/2;justify-self:end;align-self:center;font-size:0;line-height:1}.ds .ty-h::after{content:"3 digits";font-size:12px;font-weight:600}
.ds .ty-m{grid-area:1/1/2/2;z-index:1;align-self:stretch;display:flex;align-items:center;margin:0;background:#fffaf0;color:#b03a06;font-size:13.5px;font-weight:700;line-height:1.1}.ds .ty-m:empty{display:none}
.ds .seg{align-content:center;padding:3px;border-radius:10px;background:#e9e5d8}.ds>.seg{min-height:50px;border:2.5px solid ${INK};border-radius:12px;background:#fffaf0}.ds .seg button{min-height:36px;color:${INK};font-size:14.5px;line-height:1.1;touch-action:manipulation}.ds .seg button[aria-pressed=true]{background:${INK};color:#fffaf0}
.ds>.ds-g{grid-template-columns:auto minmax(0,1fr)}.ds>.ctl.ds-g>label{grid-area:auto;max-width:130px}.ds>.ds-g>p{display:none}
.dk{position:relative;z-index:1;display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:center;gap:10px;height:62px;box-sizing:border-box;padding:0 12px 5px;background:#0b1322}
.dk[hidden],.dk [hidden],.row.dk-0{display:none!important}
.dk .btn svg{display:none}.dk>span{display:flex;gap:8px;min-width:0}.dk>span:last-child{justify-content:flex-end}
.dk .btn.btn{flex:0 1 auto!important;margin:0;min-width:0;min-height:42px;padding:0 15px;border:2.5px solid ${INK};border-radius:12px;background:#fffaf0;color:${INK};box-shadow:0 3px 0 ${INK};font:700 15px/1.1 "Hanken Grotesk",system-ui,sans-serif;white-space:nowrap;touch-action:manipulation}
.dk .btn.dk-m,.dk .btn.dk-w{min-width:160px;min-height:46px;padding:0 26px;background:#ffd60a;font-size:19px;font-weight:800;transition:opacity .15s}
.dk .btn:hover{filter:none;background:#fff}.dk .btn.dk-m:hover{background:#ffe465}
.dk .btn:active{transform:translateY(2px);box-shadow:0 1px 0 ${INK}}
.dk .btn:focus-visible{outline:3px solid #22b8f0;outline-offset:2px}
.dk .btn:disabled{opacity:0;pointer-events:none}.dk:not(.dk-go):has(.btn:enabled) .dk-m:disabled{opacity:.45}
.dk:has(.dk-m:disabled) .btn.acc:not(.dk-m){background:#ffd60a}
.dk-n .dk-m{opacity:0;pointer-events:none}
/* two directions beside two sliders: room for the words on the buttons */
@media(min-width:601px){.ds>.ds-g:not([hidden]):has(~.ctl:not([hidden])~.ctl:not([hidden])){flex-grow:1.45;gap:0 8px!important;padding:3px 7px 3px 9px}.ds>.ds-g:has(~.ctl:not([hidden])~.ctl:not([hidden]))>label{max-width:98px;font-size:13.5px}.ds>.ds-g:has(~.ctl:not([hidden])~.ctl:not([hidden])) .seg button{padding:0 2px;font-size:14px}.ds>.ds-g:not([hidden])~.ctl:not([hidden]):has(~.ctl:not([hidden])) .ty input,.ds>.ds-g:not([hidden])~.ctl:not([hidden])~.ctl .ty input{width:64px;padding:0 6px}}
@media(max-width:600px){.ds{flex-direction:column;gap:6px;padding:7px 8px 2px}.ds>*{flex:none}.ds>.ctl{min-height:58px;padding:3px 9px}.ds>.ctl>input[type=range],.ds>.ctl>:is(.row,.nudge),.ds>.ctl .nudge input[type=range]{height:32px}.ds .ty input{width:88px;min-height:44px}.ds>.seg{min-height:50px}.ds .seg button{min-height:42px;font-size:15px}.dk{grid-template-columns:minmax(0,1fr) auto minmax(76px,1fr);height:60px;padding:0 8px 4px;gap:8px}.dk .btn.btn{min-height:44px;padding:0 10px;font-size:14px;line-height:1.05;white-space:normal;text-wrap:balance}.dk .btn.dk-m,.dk .btn.dk-w{min-width:116px;padding:0 16px;font-size:17px;white-space:nowrap}}
@media(max-width:960px) and (max-height:500px) and (orientation:landscape){.ds{flex-direction:column;gap:4px;padding:5px 8px 2px}.ds>*{flex:none}.ds>.ctl{min-height:46px;padding:1px 8px}.ds .ty input{width:78px;min-height:38px}.ds>.seg{min-height:42px}.df-1 .ds{flex-direction:row;padding:0 0 3px 8px}.df-1 .ds>*{flex:1 1 0}.df-w:not(.df-1) .ds{flex-direction:row}.df-w:not(.df-1) .ds>*{flex:1 1 0}html.full .sim .stage.stage:has(>.df-w){overflow:visible}.stage.gi-on .df-w{visibility:hidden}.df-w{border-radius:0 0 12px 12px}.dk{grid-template-columns:minmax(0,1fr) auto minmax(76px,1fr);height:50px;padding:0 8px 3px;gap:8px}.dk .btn.btn{min-height:40px;padding:0 10px;font-size:13.5px;line-height:1.05;white-space:normal;text-wrap:balance}.dk .btn.dk-m,.dk .btn.dk-w{min-width:110px;padding:0 14px;font-size:16px;white-space:nowrap}}
@media(min-width:1000px){html.solo:not(.wide,.full) .sim{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);gap:18px 9px}html.solo:not(.wide,.full) .sim .left{display:contents}
html.solo:not(.wide,.full) .tw .gt{grid-area:1/2;margin:0 0 -18px}html.solo:not(.wide,.full) .tw .win{grid-area:2/2;position:relative;top:0;justify-self:center;margin:0}
html.solo:not(.wide,.full) .tw>.panel{grid-area:3/1/4/-1;flex-flow:row wrap;align-items:center;gap:8px 22px;padding:14px 20px}html.solo:not(.wide,.full) .tw .inv{grid-area:4/1/5/-1}
html.solo:not(.wide,.full) .panel h1{font-size:19px}html.solo:not(.wide,.full) .panel .note{flex:1 1 420px;text-wrap:pretty}html.solo:not(.wide,.full) .panel .tiles{flex:1 1 100%}html.solo:not(.wide,.full) .panel .tile{flex:1 1 130px;padding:8px 12px}}
/* with its controls on it, the picture no longer has to stay in view while the panel scrolls */
@media(max-width:880px) and (orientation:portrait),(max-width:600px){html:not(.full,.wide) .sim .win.ds-w{position:relative}}
@media print{.df{display:none}}`;
  document.head.append(css);

  const foot = document.createElement('div'); foot.className = 'dk'; foot.hidden = true; foot.setAttribute('role', 'group'); foot.setAttribute('aria-label', 'Game buttons'); foot.innerHTML = '<span></span><span></span><span></span>';
  const strip = document.createElement('div'), sets = document.createElement('div'); strip.className = 'df'; strip.hidden = true; sets.className = 'ds'; strip.append(sets, foot); stage.append(strip);
  const [left, mid, right] = foot.children, rest = [...new Set([...row.querySelectorAll('button'), ...panel.querySelectorAll('button')])].filter(b => b !== main && !b.classList.contains('onS') && !b.closest('.forS') && (row.contains(b) || b.dataset.side || ['gcl', 'gnew'].includes(b.id))), rows = new Set([row, ...rest.map(b => b.closest('.row')).filter(Boolean)]);
  /* two small ones at a time: the stopwatch or the choice of cities to the left, the new round or reset to the right. A page can say data-side="left" itself, also on a button
     that stands elsewhere in the panel: a first step that comes before the main one, such as the clap for the echo */
  const side = b => b.dataset.side ? b.dataset.side === 'left' : ['gsw', 'gch', 're', 'gcl'].includes(b.id) || b.id === 'gre' && rest.length > 1 && !rest.some(o => o.id === 'gsw');
  const home = [main, ...rest].map(b => { const m = document.createComment(''); b.before(m); return [b, m]; });

  const win = stage.closest('.win');
  /* the sliders that come along, and the choices that belong to the same answer */
  const page = location.pathname.split('/').pop().replace(/\.html$/, ''), STAY = ['circuits', 'electric-field-lines']; /* three settings or more at once */
  const mine = e => !e.closest('.forS,.onS,.forA,.lab') && e.dataset.pic !== 'no' && !row.contains(e), cells = STAY.includes(page) || panel.dataset.pic === 'no' ? [] : [...new Set([...panel.querySelectorAll('.ctl:has(input[type=range]),[data-pic],#gdir,#gcall,#gsrc,#gsc,.ctl#gpick,.seg#gt,.ctl:has(>.seg#gn)')])].filter(mine);
  if (!cells.some(e => e.querySelector('input[type=range]'))) cells.length = 0;
  for (const e of cells) { if (!e.matches('.seg') && e.querySelector(':scope>.seg')) e.classList.add('ds-g'); const m = document.createComment(''); e.before(m); home.push([e, m]); }
  /* a value that is given for this round, marked (set), needs no slider on the picture */
  const given = () => { for (const e of cells) { const o = e.querySelector('output'); if (o) e.classList.toggle('ds-x', on && / \(set\)$/.test(o.textContent)); } };
  /* a computer, and only the task, the score and the readings are left beside the picture: the picture takes the width of the page, and they go in a low
     strip under it. Only where that makes the picture clearly wider, so not on a low laptop screen. The elevator keeps its own size */
  const root = document.documentElement, flat = matchMedia('(max-width:960px) and (max-height:500px) and (orientation:landscape)'), solo = () => {
    const sim = panel.parentElement, n = cells.length, low = innerHeight - 248 - (n > 1 ? 122 : 62), room = Math.min(1240, sim.clientWidth - 40), v = on && cells.length > 0 && page !== 'elevator' && innerWidth >= 1000 && innerHeight >= 600 && panel.classList.contains('dk-e') && !root.classList.contains('full') && Math.min(room, low / .56) > room * .649 * 1.04;
    if (v === root.classList.contains('solo')) return; root.classList.toggle('solo', v); if (!v && !root.classList.contains('wide')) { stage.style.width = ''; stage.style.removeProperty('--bh'); }
  };
  /* one line where every card has 300 px beside the buttons, else the cards above the buttons. A phone on its side in full screen: the strip is as wide
     as the screen, so that the picture keeps its height */
  const shown = () => cells.filter(e => !e.hidden && !e.classList.contains('ds-x')), lay = () => { const n = shown().length, b = rest.filter(e => !e.hidden).length, f = root.classList.contains('full') && flat.matches, w = f ? innerWidth - (root.classList.contains('bare') ? 12 : 288) : stage.offsetWidth; strip.classList.toggle('df-w', f); strip.style.width = f ? w + 'px' : ''; strip.style.marginLeft = f ? Math.round((stage.offsetWidth - w) / 2) + 'px' : ''; sets.hidden = !n; panel.classList.toggle('dk-e', on && ![...panel.querySelectorAll('button,select,input:not([type=hidden])')].some(e => !e.closest('[hidden],.forS,.onS,.lab,.st'))); /* an empty strip of controls in full screen */ if (win) win.classList.toggle('ds-w', on && n > 0); strip.classList.toggle('df-1', on && n > 0 && w >= (f ? n * 225 + 150 + b * 90 : n * 300 + 200 + b * 120)); };
  window.footSet = 0; /* how many sliders and choices stand on the picture: site.js gives a phone's picture their room */

  let on = false;
  const size = () => { lay(); solo(); const h = on ? strip.offsetHeight || 62 : 0; if (window.footH !== h) { window.footH = h; dispatchEvent(new Event('resize')); } };
  /* the window stays in view while the page scrolls. Where it is taller than the screen, its foot stays in view and its top may leave */
  let top = '';
  const hang = () => {
    if (!win) return; const html = document.documentElement.classList; if (top) win.style.top = ''; let t = '';
    if (on && !html.contains('wide') && !html.contains('full') && getComputedStyle(win).position === 'sticky') { const room = innerHeight - win.offsetHeight - 6; if (room < (parseFloat(getComputedStyle(win).top) || 0)) t = room + 'px'; }
    top = t; if (t) win.style.top = t;
  };
  if (win && window.ResizeObserver) new ResizeObserver(hang).observe(win);
  /* the colour most of the picture's lowest edge has */
  const dab = document.createElement('canvas'), pen = dab.getContext('2d', { willReadFrequently: true }); dab.width = 48; dab.height = 1;
  function tint() {
    const c = [...stage.querySelectorAll('canvas')].find(c => c.offsetHeight > 60); if (!on || !c || !c.width || !pen) return;
    try {
      pen.clearRect(0, 0, 48, 1); pen.imageSmoothingEnabled = false; pen.drawImage(c, 0, c.height - 2, c.width, 1, 0, 0, 48, 1); const d = pen.getImageData(0, 0, 48, 1).data, n = {}; let best = null;
      for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 250) continue; const k = [d[i] >> 4, d[i + 1] >> 4, d[i + 2] >> 4].join(), q = n[k] || (n[k] = [0, d[i], d[i + 1], d[i + 2]]); if (++q[0] > (best ? best[0] : 0)) best = q; }
      if (best) foot.style.background = `rgb(${best.slice(1)})`;
    } catch (e) {} /* a picture that can't be read keeps the dark foot */
  }
  let soon = 0; const later = () => { clearTimeout(soon); soon = setTimeout(tint, 250); };

  function place() {
    const now = game.getAttribute('aria-pressed') === 'true'; if (now === on) return; on = now;
    if (on) { mid.append(main); main.classList.add('dk-m'); for (const b of rest) { const c = b.id === 'goff'; b.classList.toggle('dk-w', c); (c ? mid : side(b) ? left : right).append(b); } /* goff takes the main button's place while it is out: it switches off what the main one started */ foot.hidden = strip.hidden = false; }
    if (on) sets.append(...cells); window.footSet = on ? cells.length : 0; given();
    if (!on) { for (const [b, m] of home) m.after(b); main.classList.remove('dk-m'); foot.hidden = strip.hidden = true; foot.classList.remove('dk-go'); }
    for (const r of rows) r.classList.toggle('dk-0', on && ![...r.children].some(e => !e.hidden)); size(); hang(); later();
  }
  new MutationObserver(place).observe(game, { attributes: true, attributeFilter: ['aria-pressed'] });
  /* a run starts with a press, or with the count of three after it, and lasts until the button is on again */
  let at = -1e9; main.addEventListener('click', () => { at = performance.now(); }); for (const q of [panel, sets]) q.addEventListener('input', () => { at = -1e9; });
  new MutationObserver(() => { foot.classList.toggle('dk-go', main.disabled && (foot.classList.contains('dk-go') || performance.now() - at < 4500)); later(); }).observe(main, { attributes: true, attributeFilter: ['disabled'], childList: true, characterData: true, subtree: true });
  /* the start screen lies over the foot too: nothing under it can be reached with the Tab key */
  const under = () => strip.toggleAttribute('inert', stage.classList.contains('gi-on'));
  /* once the start screen is gone, the page moves up just enough to show the buttons, where the screen is too low for them */
  const show = () => { if (!on || stage.classList.contains('gi-on')) return; const d = strip.getBoundingClientRect().bottom - innerHeight + 8; if (d > 8 && d < 400) scrollBy({ top: d, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); };
  new MutationObserver(() => { under(); later(); setTimeout(show, 120); }).observe(stage, { attributes: true, attributeFilter: ['class'] }); under();
  addEventListener('resize', () => { if (on) { size(); hang(); later(); } });
  /* the strip has one colour, whoever sets it */
  new MutationObserver(() => { if (strip.style.background !== foot.style.background) strip.style.background = foot.style.background; }).observe(foot, { attributes: true, attributeFilter: ['style'] });
  /* rounds that ask for something else show another slider: the strip and the picture make room */
  if (cells.length) {
    const look = new MutationObserver(() => { given(); if (on) { size(); hang(); } }); for (const e of cells) { look.observe(e, { attributes: true, attributeFilter: ['hidden'] }); const o = e.querySelector('output'); if (o) look.observe(o, { childList: true, characterData: true, subtree: true }); }
    if (window.ResizeObserver) new ResizeObserver(() => { if (on) size(); }).observe(strip);
    /* the small note "3 digits" gives way where the slider's name needs that room. Screen readers still get it */
    let due = 0; const note = () => { due = 0; for (const c of sets.children) { const h = c.querySelector(':scope>.ty-h'), l = c.querySelector(':scope>label'); if (!h || !l || !c.offsetWidth) continue; const r = document.createRange(); r.selectNodeContents(l); const end = Math.max(...[...r.getClientRects()].map(q => q.width ? q.right : 0)), v = end > h.getBoundingClientRect().left - 5 ? 'hidden' : ''; if (h.style.visibility !== v) h.style.visibility = v; } }, soon = () => { due = due || requestAnimationFrame(note); };
    new MutationObserver(soon).observe(sets, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'class'] }); addEventListener('resize', soon); if (document.fonts) document.fonts.ready.then(soon); if (window.ResizeObserver) new ResizeObserver(soon).observe(sets);
    /* typed.js moves the page so that a box in the panel isn't behind the picture. Here the box is on the picture, right under the scene, and the phone itself brings it above the keypad */
    sets.addEventListener('focus', e => { if (!e.target.matches('.ty input')) return; e.stopPropagation(); setTimeout(() => { if (document.activeElement === e.target && !e.target.readOnly) e.target.select(); }); }, true);
  }
  place();
})();
