/* The buttons on the picture. In a game, the page's own action buttons (Start, Fire, Launch, Try again, New round and the like)
   stand along the foot of the picture, the same place in every game: the main one in the middle, the smaller ones to the right,
   and a second small one to the left. The foot takes the colour of the picture's lowest edge, so it reads as more of the same
   scene, and it is extra room, so the buttons cover nothing.
   They are the page's own buttons, moved and not copied, so everything the page does with them goes on working: its words,
   hidden, disabled, clicks, Enter in a number box. On the Simulation tab they are back in the panel.
   Nothing to add to a page: the main button has the id ggo (or go, on a page where both tabs share it) and stands in a
   <div class="row"> (or another box of their own) with the others. A button that is a step of its own, elsewhere in the panel, comes along with data-side="left". Page scripts must find these buttons by id, not by .panel .row.
   While a run is going the main button is off, and then it is out of sight. Off for another reason, it is only dimmed. */
(() => {
  const tabs = document.querySelector('.gt'), stage = document.querySelector('.stage'), panel = document.querySelector('.panel'), $ = id => document.getElementById(id);
  if (!tabs || !stage || !panel || document.querySelector('.dk')) return;
  const game = tabs.querySelectorAll('button')[1], both = $('go'), main = $('ggo') || (both && !both.closest('.forS') ? both : null), row = main && (main.closest('.row') || main.parentElement); if (!game || !row) return;
  const INK = '#0f1520', css = document.createElement('style');
  css.textContent = `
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
@media(max-width:600px){.dk{grid-template-columns:minmax(0,1fr) auto minmax(76px,1fr);height:60px;padding:0 8px 4px;gap:8px}.dk .btn.btn{min-height:44px;padding:0 10px;font-size:14px;line-height:1.05;white-space:normal;text-wrap:balance}.dk .btn.dk-m,.dk .btn.dk-w{min-width:116px;padding:0 16px;font-size:17px;white-space:nowrap}}
@media(max-width:960px) and (max-height:500px) and (orientation:landscape){.dk{grid-template-columns:minmax(0,1fr) auto minmax(76px,1fr);height:50px;padding:0 8px 3px;gap:8px}.dk .btn.btn{min-height:40px;padding:0 10px;font-size:13.5px;line-height:1.05;white-space:normal;text-wrap:balance}.dk .btn.dk-m,.dk .btn.dk-w{min-width:110px;padding:0 14px;font-size:16px;white-space:nowrap}}
@media print{.dk{display:none}}`;
  document.head.append(css);

  const foot = document.createElement('div'); foot.className = 'dk'; foot.hidden = true; foot.setAttribute('role', 'group'); foot.setAttribute('aria-label', 'Game buttons'); foot.innerHTML = '<span></span><span></span><span></span>'; stage.append(foot);
  const [left, mid, right] = foot.children, rest = [...new Set([...row.querySelectorAll('button'), ...panel.querySelectorAll('button')])].filter(b => b !== main && !b.classList.contains('onS') && !b.closest('.forS') && (row.contains(b) || b.dataset.side || ['gcl', 'gnew'].includes(b.id))), rows = new Set([row, ...rest.map(b => b.closest('.row')).filter(Boolean)]);
  /* two small ones at a time: the stopwatch or the choice of cities to the left, the new round or reset to the right. A page can say data-side="left" itself, also on a button
     that stands elsewhere in the panel: a first step that comes before the main one, such as the clap for the echo */
  const side = b => b.dataset.side ? b.dataset.side === 'left' : ['gsw', 'gch', 're', 'gcl'].includes(b.id) || b.id === 'gre' && rest.length > 1 && !rest.some(o => o.id === 'gsw');
  const home = [main, ...rest].map(b => { const m = document.createComment(''); b.before(m); return [b, m]; });

  let on = false;
  const size = () => { const h = on ? foot.offsetHeight || 62 : 0; if (window.footH !== h) { window.footH = h; dispatchEvent(new Event('resize')); } };
  /* the window stays in view while the page scrolls. Where it is taller than the screen, its foot stays in view and its top may leave */
  const win = stage.closest('.win'); let top = '';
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
    if (on) { mid.append(main); main.classList.add('dk-m'); for (const b of rest) { const c = b.id === 'goff'; b.classList.toggle('dk-w', c); (c ? mid : side(b) ? left : right).append(b); } /* goff takes the main button's place while it is out: it switches off what the main one started */ foot.hidden = false; }
    else { for (const [b, m] of home) m.after(b); main.classList.remove('dk-m'); foot.hidden = true; foot.classList.remove('dk-go'); }
    for (const r of rows) r.classList.toggle('dk-0', on && ![...r.children].some(e => !e.hidden)); size(); hang(); later();
  }
  new MutationObserver(place).observe(game, { attributes: true, attributeFilter: ['aria-pressed'] });
  /* a run starts with a press, or with the count of three after it, and lasts until the button is on again */
  let at = -1e9; main.addEventListener('click', () => { at = performance.now(); }); panel.addEventListener('input', () => { at = -1e9; });
  new MutationObserver(() => { foot.classList.toggle('dk-go', main.disabled && (foot.classList.contains('dk-go') || performance.now() - at < 4500)); later(); }).observe(main, { attributes: true, attributeFilter: ['disabled'], childList: true, characterData: true, subtree: true });
  /* the start screen lies over the foot too: nothing under it can be reached with the Tab key */
  const under = () => foot.toggleAttribute('inert', stage.classList.contains('gi-on'));
  /* once the start screen is gone, the page moves up just enough to show the buttons, where the screen is too low for them */
  const show = () => { if (!on || stage.classList.contains('gi-on')) return; const d = foot.getBoundingClientRect().bottom - innerHeight + 8; if (d > 8 && d < 400) scrollBy({ top: d, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); };
  new MutationObserver(() => { under(); later(); setTimeout(show, 120); }).observe(stage, { attributes: true, attributeFilter: ['class'] }); under();
  addEventListener('resize', () => { if (on) { size(); hang(); later(); } });
  place();
})();
