/* The screen at the end of a game: "Game over" when the last ball, try or life is gone, "You did it!" when the last level is won. One for all games (Johnson,
   Dec 28: "have a game over screen and play it after the animation ... don't have a try again button right there before the animation plays").
   First the ending plays through with no buttons on the picture. Then a card in the style of the start screens stands over the strip where the buttons were, so that
   the ending's last picture stays in view. site.js loads this file on every page with a game.

   ONE LINE FOR A GAME, at the moment when it is lost or won for good (the game has already counted it, this counts nothing):
     window.Over && Over.end({ won: false, after: 4.2 })
     won     true for "You did it!"
     after   how long the ending still plays: seconds of the game's own clock (it waits while How to play is open), or a function (it gets the
             seconds since the call) that gives true once it is over
     again   what Play again does. Left out: the same as a press of the main button (#ggo, or #go)
     label   other words for Play again
     fresh   the id of a second button that comes along with its own words, such as 'gnew' for "New route". Left out: none
     score   a line instead of the page's own #score, or '' for none
   Everything else goes by itself: the level reached, the score, the stars, less motion (the still ending, then the card), the keyboard, screen readers, leaving
   the game in the middle of it. Over.on is true from the call until the card is gone: a page with keys of its own must not take them then. Over.clear() takes it away.
   A miss that isn't the last one never comes here: there Try again stays, as early as ever. */
window.Over = (() => {
  const INK = '#0f1520', $ = id => document.getElementById(id), still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const stage = document.querySelector('.stage'), panel = document.querySelector('.panel'), tabs = document.querySelector('.gt'); let st = '', o = null, el = null, t = 0, last = 0, run = 0;
  const O = { end, clear, get on() { return !!st; }, get up() { return st === 'up'; } }; if (!stage || !panel) return O;
  const css = document.createElement('style');
  css.textContent = `
.stage.ov-on{position:relative!important}.stage.ov-on>.df>*{visibility:hidden} /* the strip keeps the colour of the picture's foot */
.ov{position:absolute;inset:0;z-index:25;display:flex;align-items:flex-end;justify-content:center;padding:42px 10px 9px;overflow:auto;font:600 16px/1.3 "Hanken Grotesk",system-ui,sans-serif;color:${INK};background:linear-gradient(to top,rgba(8,14,30,.72),rgba(8,14,30,.3) 34%,rgba(8,14,30,0) 62%);touch-action:pan-y}
.ov-c{position:relative;box-sizing:border-box;display:flex;align-items:center;gap:0 18px;width:min(100%,47em);margin-top:auto;padding:9px 14px 12px 12px;background:#fffaf0;border:3px solid ${INK};border-radius:18px;box-shadow:0 5px 0 ${INK}}
.ov-t{flex:none;margin:-32px 0 -2px -4px;padding:.2em .5em .24em;background:#e5384f;color:#fff;border:3px solid ${INK};border-radius:13px;box-shadow:0 4px 0 ${INK};font-size:38px;line-height:1.05;font-weight:900;letter-spacing:-.01em;white-space:nowrap;transform:rotate(-2deg)}
.ov.won .ov-t{background:#ffd60a;color:${INK}}
.ov-m{flex:1 1 0;min-width:0}.ov-s{display:flex;gap:3px;height:27px}.ov-s svg{width:27px;height:27px;overflow:visible}
.ov-m p{margin:1px 0 0;font-size:15.5px;font-weight:700;line-height:1.2;text-wrap:balance}
.ov-b{flex:none;display:flex;gap:9px}
.ov-b button{display:flex;align-items:center;justify-content:center;min-height:46px;padding:0 20px 1px;border:3px solid ${INK};border-radius:13px;background:#fff;color:${INK};box-shadow:0 4px 0 ${INK};font:800 16px/1.05 "Hanken Grotesk",system-ui,sans-serif;white-space:nowrap;cursor:pointer;touch-action:manipulation}
.ov-b button:first-child{background:#3ddc84;font-size:19px;font-weight:900}.ov-b button:first-child:hover{background:#5fe89c}.ov-b button:hover{background:#f3eee0}
.ov-b button:active{transform:translateY(3px);box-shadow:0 1px 0 ${INK}}.ov-b button:focus-visible{outline:4px solid #22b8f0;outline-offset:2px}
@media(max-width:600px){.ov{padding:34px 7px 9px}.ov-c{flex-wrap:wrap;gap:8px 12px;padding:7px 10px 11px}.ov-t{font-size:29px;margin:-24px 0 0 -3px}.ov-s,.ov-s svg{height:23px}.ov-s svg{width:23px}.ov-m p{font-size:14.5px}.ov-b{flex:0 0 100%}.ov-b button{flex:1 1 0;min-width:0;padding:0 8px 1px}.ov-b button:first-child{flex-grow:1.5}}
@media(max-height:500px) and (orientation:landscape){.ov{padding:26px 6px 8px}.ov-c{flex-wrap:wrap;gap:6px 12px;padding:5px 9px 9px}.ov-m{flex:1 1 130px}.ov-b{flex:1 1 200px}.ov-b button{flex:1 1 auto}.ov-t{font-size:25px;margin-top:-18px}.ov-b button{display:flex;align-items:center;justify-content:center;min-height:44px;padding:0 13px 1px}}
@media(prefers-reduced-motion:no-preference){.ov{animation:ov-in .35s ease-out}.ov-c{animation:ov-up .45s cubic-bezier(.2,1.4,.4,1)}.ov-t{animation:ov-pop .5s .22s cubic-bezier(.2,1.9,.4,1) backwards}}
@keyframes ov-in{from{opacity:0}}@keyframes ov-up{from{transform:translateY(60px)}}@keyframes ov-pop{from{transform:rotate(-14deg) scale(.4);opacity:0}}
@media print{.ov{display:none}}`;
  document.head.append(css);

  const strip = () => stage.querySelector('.df'), inert = (e, v) => { if (e && e.hasAttribute('inert') !== v) e.toggleAttribute('inert', v); }, shut = v => { stage.classList.toggle('ov-on', v); inert(strip(), v); };
  /* called by the game */
  function end(p = {}) {
    clear(); const b = tabs && tabs.querySelectorAll('button')[1]; if (b && b.getAttribute('aria-pressed') !== 'true') return; o = p; st = 'wait'; t = last = 0; if (document.activeElement && (panel.contains(document.activeElement) || stage.contains(document.activeElement))) document.activeElement.blur();
    shut(true); inert(panel, true); const me = ++run; const step = now => {
      if (me !== run || st !== 'wait') return; if (last) t += Math.min(0.1, Math.max(0, (now - last) / 1000)); last = now; inert(panel, true);
      const a = o.after; if (typeof a === 'function' ? a(t) && (!still || t > 0.9) || t > 25 : t >= (still ? 0.9 : a || 0)) return show(); requestAnimationFrame(step);
    }; requestAnimationFrame(step);
  }
  const star = on => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.800l3 6.700 7.300.8-5.400 4.900 1.500 7.200L12 17.700l-6.400 3.700 1.500-7.200L1.700 9.300 9 8.500z" fill="${on ? '#ffd60a' : '#e6e1d2'}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/></svg>`;
  const words = () => {
    const L = window.Levels, s = o.score !== undefined ? o.score : ($('score') || {}).textContent || '', n = L && L.level, all = L && L.count(), out = [];
    if (n && !o.won) out.push(`You reached level ${n} of ${all}.`); else if (n && n === all) out.push(`Level ${n} of ${all} done.`); if (s) out.push(s.trim().replace(/([^.!?])$/, '$1.')); return out.map(q => q.replace(/(\d) of (\d)/g, '$1\u00a0of\u00a0$2').replace(/: (\d)/g, ':\u00a0$1')).join(' ');
  };
  function show() {
    st = 'up'; inert(panel, false); const S = window.Stars, page = location.pathname.split('/').pop().replace(/\.html$/, ''), has = S && S.HAS && S.HAS.game.includes(page), more = o.fresh && $(o.fresh), text = words();
    el = document.createElement('div'); el.className = 'ov' + (o.won ? ' won' : ''); el.setAttribute('role', 'dialog'); el.setAttribute('aria-labelledby', 'ov-t'); el.setAttribute('aria-describedby', 'ov-m');
    el.innerHTML = `<div class="ov-c"><h2 class="ov-t" id="ov-t">${o.won ? 'You did it!' : 'Game over'}</h2><div class="ov-m" id="ov-m">${has ? '<div class="ov-s" role="img"></div>' : ''}<p></p></div><div class="ov-b"><button type="button"></button></div></div>`;
    { const e = el.querySelector('p'); e.textContent = text; e.hidden = !text; } const b = el.querySelector('.ov-b'), main = b.firstChild, go = o; main.textContent = o.label || 'Play again';
    main.onclick = () => leave(go.again || (() => ($('ggo') || $('go')).click()));
    if (more) { const q = document.createElement('button'); q.type = 'button'; q.textContent = more.textContent; q.onclick = () => leave(() => more.click()); b.append(q); }
    for (const k of ['pointerdown', 'pointerup', 'click', 'touchstart', 'mousedown']) el.addEventListener(k, e => e.stopPropagation(), { passive: true });
    /* a star that is won with this last level can come a moment later */
    let n = -1; const row = el.querySelector('.ov-s'), me = run, stars = () => { if (!row || me !== run) return; const v = S.stars(page); if (v !== n) { n = v; row.setAttribute('aria-label', n + ' of 3 stars'); row.innerHTML = [1, 2, 3].map(i => star(i <= n)).join(''); } setTimeout(stars, 200); }; stars();
    stage.append(el); main.focus({ preventScroll: true });
    if (!document.documentElement.matches('.full')) { const by = el.getBoundingClientRect().bottom + 10 - innerHeight, top = stage.getBoundingClientRect().top; if (by > 0 && top > 0) scrollBy({ top: Math.min(by, top - 4), behavior: still ? 'auto' : 'smooth' }); }
  }
  function leave(f) { clear(); f(); if (!st) { stage.tabIndex = -1; stage.style.outline = 'none'; stage.focus({ preventScroll: true }); } }
  function clear() { if (!st) return; run++; st = ''; if (el) el.remove(); el = null; shut(false); inert(panel, false); }
  /* the game goes on another way: the other tab, or a level chosen beside the picture */
  if (tabs) new MutationObserver(() => { const b = tabs.querySelectorAll('button')[1]; if (st && b && b.getAttribute('aria-pressed') !== 'true') clear(); }).observe(tabs, { attributes: true, subtree: true, attributeFilter: ['aria-pressed'] });
  panel.addEventListener('click', e => { if (st === 'up' && e.target.closest('button:not(.gt button)')) clear(); }, true);
  addEventListener('keydown', e => { if (st === 'up' && e.key === 'Escape' && !e.defaultPrevented && !document.querySelector('dialog[open],.gi')) { e.preventDefault(); clear(); } });
  return O;
})();
