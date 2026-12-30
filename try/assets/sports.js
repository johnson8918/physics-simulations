/* Projectile motion in sports: one entry on the site, two sports (Johnson, Dec 28: "merge those 2 together ... allow them to toggle between which one, between golf and basketball at the starting splash menu").
   Each sport keeps its own file, golf-on-a-slope.html and three-point-shot.html, so its physics, sounds, stars, worksheet, lab and every old address and QR code stay as they are. Only one of the two is ever loaded.
   This file joins them:
   - "Pick a sport" over the picture: when the page is opened from the site (?sports in the address, see simLink in catalogue.js), and each time the student changes between Simulation and Physics game
   - the switch Golf | Basketball in the panel (#sport), at any time
   - the sport used last is remembered (localStorage 'sport'), and the site opens on it
   An address without ?sports, as in a QR code, goes straight to its own sport. */
(() => {
  const S = [['golf-on-a-slope', 'Golf', 'Hole in One', 'A shot up or down a hill', 'sport-golf.webp', 'A golfer swings on a hillside'], ['three-point-shot', 'Basketball', 'Nothing but Net', 'A shot at a hoop', 'sport-basketball.webp', 'A basketball player shoots']];
  const root = new URL('..', document.currentScript.src).href, me = location.pathname.split('/').pop().replace(/\.html$/, ''), q = new URLSearchParams(location.search);
  const keep = v => { try { return v ? localStorage.setItem('sport', v) : localStorage.getItem('sport'); } catch (e) { return null; } };
  const go = (name, ask) => location.replace(new URL(name + '.html' + (ask ? '?sports' : ''), location.href).href + ask0());
  const ask0 = () => { const b = document.querySelector('.gt button+button'); return b ? b.getAttribute('aria-pressed') === 'true' ? '#game' : '#simulation' : location.hash; };
  const ask = q.has('sports'), was = keep();
  if (ask && was && was !== me && S.some(s => s[0] === was)) return go(was, true);
  if (!ask) keep(me);

  const css = document.createElement('style'), INK = '#0f1520'; css.textContent = `
@media(prefers-reduced-motion:no-preference){@view-transition{navigation:auto}}
#sport button{display:flex;align-items:center;justify-content:center;gap:8px}#sport svg{flex:none;width:20px;height:20px}
.sp{position:absolute;inset:0;z-index:31;display:flex;overflow:auto;overscroll-behavior:contain;padding:12px;background:rgba(8,14,30,.66);font:600 16px/1.3 "Hanken Grotesk",system-ui,sans-serif;color:${INK}}
.stage:has(>.sp) .gi{visibility:hidden}.stage:has(>.sp) :is(.pt,.op){visibility:hidden}
.sp-c{margin:auto;width:min(100%,620px);text-align:center}
.sp h2{display:inline-block;margin:0 0 14px;padding:.24em .7em .3em;background:#ffd60a;border:3px solid ${INK};border-radius:12px;box-shadow:0 4px 0 ${INK};font-size:25px;line-height:1.08;font-weight:900;letter-spacing:-.01em;transform:rotate(-1.4deg)}
.sp-g{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:16px}
.sp button{display:block;min-width:0;margin:0;padding:0 0 11px;border:3px solid ${INK};border-radius:18px;background:#fffaf0;color:${INK};box-shadow:0 5px 0 ${INK};overflow:hidden;font:inherit;text-align:center;cursor:pointer;touch-action:manipulation}
.sp button img{display:block;width:100%;height:auto;aspect-ratio:24/17;object-fit:cover;border-bottom:3px solid ${INK};margin-bottom:8px}
.sp button b{display:block;font-size:22px;line-height:1.15;font-weight:900}.sp button span{display:block;padding:2px 6px 0;font-size:15px;line-height:1.2;color:#3d4759;text-wrap:balance}
.sp button:hover{background:#fff1b8}.sp button:active{transform:translateY(3px);box-shadow:0 2px 0 ${INK}}.sp button:focus-visible{outline:4px solid #22b8f0;outline-offset:3px}
@media(max-width:600px){.sp-g{gap:11px}.sp button b{font-size:19px}.sp button span{font-size:14px}.sp h2{font-size:23px}}
@media(max-height:500px) and (orientation:landscape){.sp{position:fixed;padding:8px}.sp-c{width:min(100%,460px)}.sp h2{margin-bottom:9px;font-size:20px}.win:has(.sp){z-index:20}}
@media(prefers-reduced-motion:no-preference){.sp{animation:sp-in .16s ease-out}}@keyframes sp-in{from{opacity:0}}
@media print{.sp{display:none}}`; document.head.append(css);

  let el = null, stage = null;
  function close() {
    if (!el) return; el.remove(); el = null; const gi = stage.querySelector('.gi'); if (!gi) stage.classList.remove('gi-on');
    const s = gi && gi.querySelector('.gi-s'); if (s) s.focus({ preventScroll: true }); else { stage.tabIndex = -1; stage.style.outline = 'none'; stage.focus({ preventScroll: true }); }
  }
  function choose(name) { keep(name); if (name !== me) return go(name); if (location.search.includes('sports')) { q.delete('sports'); const s = q.toString().replace(/=(?=&|$)/g, ''); history.replaceState(null, '', location.pathname + (s ? '?' + s : '') + ask0()); } close(); }
  function open() {
    if (el || !stage) return; const game = ask0() === '#game';
    el = document.createElement('div'); el.className = 'sp'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-labelledby', 'sp-t');
    el.innerHTML = `<div class="sp-c"><h2 id="sp-t">Pick a sport</h2><div class="sp-g">${S.map(s => `<button type="button" data-v="${s[0]}"><img src="${root}assets/previews/${s[4]}" alt="" width="480" height="340"><b>${s[1]}</b><span>${game ? s[2] : s[3]}</span></button>`).join('')}</div></div>`;
    stage.classList.add('gi-on'); stage.append(el);
    for (const b of el.querySelectorAll('button')) b.onclick = () => choose(b.dataset.v);
    for (const n of ['pointerdown', 'pointerup', 'click', 'touchstart', 'mousedown', 'wheel']) el.addEventListener(n, e => e.stopPropagation(), { passive: true });
    el.querySelector(`[data-v="${me}"]`).focus({ preventScroll: true });
    const l = document.createElement('link'); l.rel = 'prefetch'; l.href = S.find(s => s[0] !== me)[0] + '.html'; if (!document.querySelector('link[rel=prefetch]')) document.head.append(l);
  }
  /* Escape stays with this sport. This listener is here before the start screen's own */
  addEventListener('keydown', e => { if (e.key !== 'Escape' || !el || document.querySelector('dialog[open]')) return; e.preventDefault(); e.stopImmediatePropagation(); choose(me); }, true);

  /* after site.js, which puts the two tabs over the picture and opens the right one when the page is ready */
  addEventListener('DOMContentLoaded', () => setTimeout(() => {
    stage = document.querySelector('.stage'); const tabs = document.querySelector('.gt'), box = document.getElementById('sport'); if (!stage || !tabs) return;
    for (const b of box.querySelectorAll('button')) { b.setAttribute('aria-pressed', b.dataset.v === me); b.onclick = () => { if (b.dataset.v !== me) choose(b.dataset.v); }; }
    let on = ask0(); /* a change of tab asks again, whoever made it */
    new MutationObserver(() => { const now = ask0(); if (now === on) return; on = now; if (el) { el.remove(); el = null; } open(); }).observe(tabs, { attributes: true, subtree: true, attributeFilter: ['aria-pressed'] });
    if (ask) open();
  }));
})();
