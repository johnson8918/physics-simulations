/* The Worksheet button in the bar over the picture, on both tabs of every page that has a printed worksheet. It opens worksheet.html in a new tab.
   It needs only site.js (the bar) and the list below, nothing from the stars. apply.py writes the list from worksheets.js.
   It also keeps the whole bar on one line: BarFit gives up words first and never a button, except in full screen on a narrow phone, where Worksheet and then How to play go. Quiz, How to play, the stars, Expand and Full screen are all counted. */
(() => {
  const SHEETS = /*SHEETS*/["hammer-throw","displacement-around-a-corner","distance-or-displacement","airbag-crash","banked-curve","bungee-jump","chain-reaction","charges-in-a-magnetic-field","circuits","coffee-for-mr-li","collisions-2d","crossing-a-river","diffraction","doppler-and-mach-cone","double-slit","electric-field-lines","elevator","faraday-ring","flight-in-wind","friction-up-close","golf-on-a-slope","guitar-strings","half-life","heating-curve","helical-motion","loudspeaker","motion-graphs","muon-race","orbits-and-energy","photoelectric-effect","projectile-motion","ramp-and-friction","refraction","resonance","right-hand-rules","river-crossing","roller-coaster","rotating-frames","sound-waves","terminal-speed","three-point-shot","tug-of-war","twin-trip","two-point-sources","water-waves","wire-to-electromagnet"]/*END*/;
  const go = () => {
    const bar = document.querySelector('.vw'); if (!bar || window.BarFit) return;
    const css = document.createElement('style'); css.textContent = `
.vw a.ws-b{position:relative;flex:none;display:flex;align-items:center;justify-content:center;gap:6px;box-sizing:border-box;height:28px;padding:0 10px;border-radius:8px;background:#e9eef6;color:#0f1520;font:800 13px/1 "Hanken Grotesk",system-ui,sans-serif;white-space:nowrap;text-decoration:none;touch-action:manipulation}
.vw a.ws-b::after{content:"";position:absolute;inset:-7px 0}.vw a.ws-b:hover{background:#fff}.vw a.ws-b:focus-visible{outline:3px solid #22b8f0;outline-offset:1px}
.vw a.ws-b svg{width:16px;height:16px}.vw a.ws-b svg path+path{display:inline}
@media(max-width:880px){.vw a.ws-b{font-size:13.5px}.vw a.ws-b::after{inset:-8px 0}}
@media(max-width:960px) and (max-height:500px) and (orientation:landscape){.vw a.ws-b{font-size:13px}}
html.full .vw a.ws-b{height:34px;padding:0 13px;border-radius:9px;font-size:14px}html.full .vw a.ws-b::after{inset:-5px 0}
.vw.b1{gap:2px!important}.vw.b1 button,.vw.b1 .gi-b.gi-b,.vw.b1 .qz-in.qz-in,.vw.b1 a.ws-b.ws-b{padding:0 7px!important}.vw.b1 a.ws-b{margin:0 2px}
html:not(.full) .vw.b2 :is(.vw-x,.vw-f)>span,.vw.b3 .st-q,.vw.b4 .ws-b>span,.vw.b6 .st-w{display:none}.vw.b5:has(.won) .gi-b{display:none!important}.vw.b6 .st-b:not(.calm) svg{width:18px;height:18px}
.vw.b7 .qz-in svg,html.full .vw.b7 a.ws-b,html.full .vw.b7 .vw-f>span,html.full .vw.b8 .gi-b.gi-b{display:none!important}
@media print{.ws-b{display:none!important}}`; document.head.append(css);
    /* the bar on every width. Words go first: beside Expand and Full screen, then the question mark of the stars, then Worksheet. What is left keeps its icon and its name for screen readers */
    const T = ['b1', 'b2', 'b3', 'b4', 'b5', 'b6', 'b7', 'b8'];
    const over = () => { const r = [...bar.children].map(e => e.getBoundingClientRect()).filter(q => q.width); return r.length && Math.max(...r.map(q => q.right)) > bar.getBoundingClientRect().right - (parseFloat(getComputedStyle(bar).paddingRight) || 0) + 1; };
    const fit = window.BarFit = () => { bar.classList.remove(...T); for (const t of T) { if (!over()) break; bar.classList.add(t); } };
    addEventListener('resize', fit); if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
    new MutationObserver(fit).observe(bar, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });

    const name = location.pathname.split('/').pop().replace(/\.html$/, ''), tabs = document.querySelector('.gt');
    if (!SHEETS.includes(name) || !tabs) return; /* a sheet belongs to a page with a game */
    const course = (/\/(sph\du)\//i.exec(location.pathname) || [])[1], a = document.createElement('a');
    a.className = 'ws-b'; a.target = '_blank'; a.rel = 'noopener'; a.title = 'Open the worksheet of this page, ready to print'; a.setAttribute('aria-label', 'Worksheet, opens in a new tab, ready to print');
    a.innerHTML = '<svg viewBox="0 0 22 22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8V2h10v6M6 16H3.5A1.5 1.5 0 0 1 2 14.500v-5A1.5 1.5 0 0 1 3.500 8h15A1.5 1.5 0 0 1 20 9.500v5a1.5 1.5 0 0 1-1.500 1.500H16"/><path d="M6 13h10v7H6z"/></svg><span>Worksheet</span>';
    /* the worksheet's Back link leads to the tab it was opened from */
    const link = () => { const g = tabs.querySelectorAll('button')[1]; a.href = `../worksheet.html?game=${window.SheetKey ? SheetKey() : name}&course=${course.toUpperCase()}${g && g.getAttribute('aria-pressed') === 'true' ? '' : '&from=simulation'}`; };
    link(); addEventListener('part', link); new MutationObserver(link).observe(tabs, { attributes: true, subtree: true, attributeFilter: ['aria-pressed'] });
    const put = bar.querySelector('.st-b') || bar.querySelector('.vw-x'); if (put) put.before(a); else bar.append(a); fit();
  };
  /* site.js makes the bar when the page is ready */
  document.readyState === 'loading' ? addEventListener('DOMContentLoaded', go) : go();
})();
