/* The Quiz button in the simulation's window: at the left end of the bar with Expand and Full screen, where How to play stands in a game.
   It shows on the simulation only. quiz.js uses it, and a page with a quiz of its own can too. It needs nothing but site.js.

   const quiz = QuizButton({ open() { ... }, close() { ... } });      open and close show and put away the page's own quiz
   quiz.mark(false)     tells the button that the quiz was closed in another way, such as a button at the end of a round
   tab: true            the page has a tab for the quiz too, so while the quiz is open that tab is the way back and the button goes

   On a page with the tabs Simulation and Physics game, the quiz belongs to the simulation: either tab closes it, and in the game the button
   goes. An address that ends in #quiz opens the quiz. */
window.QuizButton = o => {
  const css = document.createElement('style'); css.textContent = `
.vw .qz-in.qz-in{height:28px;margin-left:1px;padding:0 10px;gap:6px;border-radius:8px;background:#ffd60a;color:#0f1520;font-size:13px;font-weight:800}.vw .qz-in.qz-in:hover{background:#ffe98a;color:#0f1520}.vw .qz-in.qz-in::after{inset:-7px}.vw .qz-in.qz-in[hidden]{display:none}
.vw .qz-in svg{width:16px;height:16px}.vw .qz-in svg path+path{display:inline}.vw .qz-in.on svg{display:none}
@media(max-width:880px){.vw .qz-in.qz-in{margin-left:0;font-size:13.5px}.vw .qz-in.qz-in::after{inset:-8px}}
@media(max-width:960px) and (max-height:500px) and (orientation:landscape){.vw .qz-in.qz-in{font-size:13px}}
html.full .vw .qz-in.qz-in{height:34px;margin-left:0;padding:0 13px;border-radius:9px;font-size:14px}html.full .vw .qz-in.qz-in::after{inset:-5px}
@media print{.qz-in{display:none}}`; document.head.append(css);
  const b = document.createElement('button'); b.type = 'button'; b.className = 'qz-in'; let on = false, tabs = null, seen = '';
  const game = () => { const t = tabs && tabs.querySelectorAll('button')[1]; return !!t && t.getAttribute('aria-pressed') === 'true'; };
  const paint = () => {
    const now = [on, b.hidden = game() || on && !!o.tab].join(); if (now === seen) return; seen = now; b.classList.toggle('on', on);
    b.innerHTML = on ? 'Close quiz' : '<svg viewBox="0 0 22 22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12.5 2H5.8A1.8 1.8 0 0 0 4 3.8v14.4A1.8 1.8 0 0 0 5.8 20h10.4a1.8 1.8 0 0 0 1.8-1.8V7.5zM12.5 2v5.5H18"/><path d="M7.6 13.4l2.4 2.5 4.4-4.9"/></svg>Quiz';
    b.title = on ? 'Back to the simulation' : 'Answer questions about this simulation'; dispatchEvent(new Event('resize')); /* the bar makes room again */
  };
  const mark = v => { on = v; paint(); }, set = v => { if (v === on) return; if (v && game()) tabs.querySelector('button').click(); mark(v); v ? o.open() : o.close(); };
  b.onclick = () => set(!on);
  const put = () => {
    const bar = document.querySelector('.vw'); if (!o.tab) tabs = document.querySelector('.gt'); if (bar) bar.prepend(b);
    if (tabs) { tabs.addEventListener('click', e => { if (e.target.closest('button')) set(false); }, true); new MutationObserver(() => { if (game()) set(false); paint(); }).observe(tabs, { attributes: true, subtree: true, attributeFilter: ['aria-pressed'] }); }
    paint(); if (location.hash === '#quiz') set(true);
  };
  /* on window, after site.js has made the bar */
  document.readyState === 'loading' ? addEventListener('DOMContentLoaded', put) : put();
  return { mark, set, button: b };
};
