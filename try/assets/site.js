/* Draws the bar at the top of every simulation page (course switch and the simulations in
   this chapter), the list of chapters behind the tab at the side, and the previous / next
   links at the bottom.
   It reads the list in catalogue.js, so there is nothing to edit here to add a page. */
(() => {
  const root = new URL('..', document.currentScript.src).href;
  const file = p => decodeURIComponent(new URL(p, root).pathname).replace(/\.html$/, '');
  const here = file(location.href);
  const params = new URLSearchParams(location.search);
  /* a page listed in both courses opens in the one named in its address */
  const mineToo = s => (s.sports || []).find(q => file(s.page.replace(/[^/]+$/, q[0] + '.html')) === here); /* an entry with two files */
  const same = SIMULATIONS.filter(s => file(s.page) === here || mineToo(s));
  const now = same.find(s => s.course === params.get('course')) || same[0];
  /* an old link that asks for the other course, where that course has its own page of the same name */
  const want = params.get('course'), twin = now && want && want !== now.course && SIMULATIONS.find(s => s.course === want && s.page.split('/').pop() === now.page.split('/').pop());
  if (twin) return location.replace(root + (now.sports ? twin.page.replace(/[^/]+$/, here.split('/').pop() + '.html') + (params.has('sports') ? '?sports' : '') + location.hash : twin.page));
  const course = now ? now.course : /\/sph3u\//.test(here) ? 'SPH3U' : 'SPH4U';
  const mine = SIMULATIONS.filter(s => s.course === course && (!s.draft || s === now));
  const asked = +params.get('ch');
  const chapter = now && (now.chapters.includes(asked) ? asked : now.chapters[0]);
  const inChapter = c => mine.filter(s => s.chapters.includes(c));
  const link = (s, c) => root + simLink(s, c);
  /* Every page has two names (catalogue.js): title is the simulation's, play is the game's. In Game mode the row, the list of chapters and the
     links at the end say the game's, because that is what they open. This page's own name follows its open tab. A page without a game keeps its title */
  const gameMode = () => { try { return localStorage.getItem('side') === 'games'; } catch (e) { return false; } };
  let inGame = location.hash === '#game' || location.hash !== '#simulation' && gameMode();
  const nameOf = (s, strip) => (s === now ? inGame : gameMode()) && s.play || strip && s.short || s.title;
  const named = (s, strip) => ` data-name="${SIMULATIONS.indexOf(s)}"${strip ? ' data-strip' : ''}`;
  const nameAll = () => {
    for (const e of document.querySelectorAll('[data-name]')) { const s = SIMULATIONS[e.dataset.name], t = s && nameOf(s, 'strip' in e.dataset); if (t && e.textContent !== t) e.textContent = t; }
    if (!now) return;
    const t = inGame && now.sports ? mineToo(now)[2] : nameOf(now), h = document.querySelector('.panel h1');
    document.title = t + ' · ' + course; if (h && h.textContent !== t) h.textContent = t;
  };
  addEventListener('pageshow', e => { if (e.persisted) nameAll(); });
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* keeps an equation on one line: short ones never break, long ones only before "=" */
  const nb = '\u00a0';
  window.keepEq = html => String(html).replace(/(^|>)([^<]+)/g, (m, a, text) => a + text.split(/( · |, |: |\. |; | and | so )/).map(part =>
    !/[=<>≥≤]| [+−/×] /.test(part) || / [a-z]{4,} /.test(part) ? part
      : part.length <= 26 ? part.replace(/ /g, nb)
        : part.replace(/ ([+−/×]) /g, nb + '$1' + nb).replace(/\b(sin|cos|tan) /g, '$1' + nb).replace(/= /g, '=' + nb)).join(''));

  const css = document.createElement('style');
  css.textContent = `
.sb{background:#0b1020;color:#e9eef6;font:600 15px/1.3 "Hanken Grotesk",system-ui,sans-serif;margin-bottom:18px}
.sb *{box-sizing:border-box}
.sb a{color:inherit;text-decoration:none}
.sb a:focus-visible,.sb-end a:focus-visible{outline:3px solid #22b8f0;outline-offset:2px}
.sb-row{max-width:1280px;margin:0 auto;padding:0 20px;display:flex;align-items:center;gap:8px}
.sb-home{display:flex;align-items:center;gap:10px;font-size:18px;font-weight:800;min-height:44px;flex:none;margin-left:auto}
.sb-home img{width:30px;height:30px;display:block}
.sb-name{color:#a9b5c9;font-size:15px;white-space:nowrap;flex:0 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis}
.sb-scroll{overflow-x:auto;scrollbar-width:none}
.sb-scroll.more{mask-image:linear-gradient(90deg,#000 calc(100% - 60px),transparent)}
.sb-scroll a{flex:none;display:flex;align-items:center;min-height:42px}
.sb-sims{background:#131b2d}
.sb-sims .sb-row{padding-top:8px;padding-bottom:8px}
.sb-sims a{gap:7px;padding:0 12px;font-size:14.5px;border-radius:999px;border:1px solid #33405c}
.sb-sims a:hover{border-color:#a9b5c9}
.sb-sims a[aria-current]{background:#e9eef6;color:#0f1520;border-color:#e9eef6}
.sim-tags{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:-4px}
.sim-tags span{background:var(--bg);border:1px solid var(--line);border-radius:7px;padding:2px 8px;font-size:13.5px;font-weight:700;line-height:1.4;font-variant-numeric:tabular-nums}
.sb-end{max-width:1280px;margin:0 auto;padding:0 20px 40px;display:flex;flex-wrap:wrap;justify-content:space-between;gap:12px;font:600 15px/1.3 "Hanken Grotesk",system-ui,sans-serif}
.sb-end a{color:inherit;text-decoration:none;border:1px solid currentColor;border-radius:12px;padding:10px 16px;min-height:44px}
.sb-end .next{margin-left:auto;text-align:right}
/* THE SAME BLOCK IS IN index.html AND assets/site.js: the course switch, the Chapters button and the
   chapter rows sit on the same spot on every page. Change both together. */
.cs{flex:none;display:flex;gap:4px;width:276px;height:48px;padding:4px;border-radius:12px;background:#1a2338}
.cs>*{flex:1 1 0;min-width:0;height:40px;margin:0;padding:0;border:0;border-radius:9px;background:none;display:flex;align-items:center;justify-content:center;color:#e9eef6;font:700 16px/1 "Hanken Grotesk",system-ui,sans-serif;text-decoration:none;cursor:pointer}
.cs>[aria-pressed=true],.cs>[aria-current]{background:#ffd60a;color:#0f1520}
.cb{flex:none;display:flex;align-items:center;justify-content:center;gap:7px;width:104px;height:44px;margin:0;padding:0;border:0;border-radius:12px;background:#ffd60a;color:#0f1520;font:700 14.5px/1 "Hanken Grotesk",system-ui,sans-serif;cursor:pointer}
.cb.x{background:#1a2338;color:#e9eef6}
.navbar{display:flex;align-items:center;gap:8px;height:60px;padding:0 10px;background:#0b1020}
.cr{width:276px;height:42px;margin:0;padding:0 6px;display:flex;align-items:center;gap:7px;border:0;border-radius:10px;background:none;color:#e9eef6;font:600 15px/1.3 "Hanken Grotesk",system-ui,sans-serif;text-align:left;text-decoration:none;cursor:pointer}
.cr i{flex:none;width:20px;font-style:normal;font-weight:800;color:#8fa0bd;text-align:right;font-variant-numeric:tabular-nums}
.cr span{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cr b{flex:none;width:26px;padding:1px 0;border-radius:99px;background:#1f2a44;color:#c4cee0;font-size:13px;font-weight:700;text-align:center;font-variant-numeric:tabular-nums}
.cr:hover,.cb.x:hover{background:#1f2a44}
.cr.on{background:#1f2a44;box-shadow:inset 4px 0 #ffd60a}
.cr.on i{color:#ffd60a}.cr.on b{background:#33405f;color:#fff}
.cl{color:#e9eef6;background:#0b1020;border:0;margin:0;padding:0;overflow:hidden}
.cl nav{position:relative;overflow-y:auto;overscroll-behavior:contain;padding:0 0 calc(72px + env(safe-area-inset-bottom)) 12px;scrollbar-width:thin;scrollbar-color:#6b7da3 transparent}
.cs :focus-visible,.cs>:focus-visible,.cb:focus-visible,.cl :focus-visible{outline:3px solid #22b8f0;outline-offset:-3px}
@media(min-width:1000px){.cl .cb{display:none}.cl .navbar{height:68px;padding:12px;align-items:flex-start}}
@media(max-width:999px){.navbar{padding:0 8px;gap:6px}.cb{width:94px;gap:6px}.cs{width:140px;height:44px}.cs>*{height:36px;font-size:14.5px}.cr{width:calc(100% - 8px)}}
.cl:modal{position:fixed;inset:0 auto 0 0;max-width:none;max-height:none;height:100vh;height:100dvh;box-shadow:0 0 40px rgba(0,0,0,.5);animation:cl-in .18s ease-out}
@media(max-width:999px){.cl[open]{width:min(330px,92vw)}}
.cl::backdrop{background:rgba(5,8,16,.55)}
@keyframes cl-in{from{transform:translateX(-100%)}}
@media(prefers-reduced-motion:reduce){.cl:modal{animation:none}}
/* a unit, which opens to its chapters */
.cu{display:flex;align-items:center;gap:8px;width:276px;height:44px;margin:0;padding:0 14px 0 12px;border:0;border-radius:10px;background:none;color:#ffd60a;font:700 14.5px/1.3 "Hanken Grotesk",system-ui,sans-serif;text-align:left;text-decoration:none;cursor:pointer}
.cu span{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.cu svg{flex:none;transition:transform .18s}.cu[aria-expanded=true] svg{transform:rotate(90deg)}
.cu:hover{background:#1f2a44}.cu[aria-pressed=true]{background:#1f2a44;box-shadow:inset 4px 0 #ffd60a}
@media(max-width:999px){.cu{width:calc(100% - 8px)}}
/* hide or show the tabs: remembered on this device until it is pressed again */
.tg{flex:none;display:flex;align-items:center;justify-content:center;gap:8px;width:116px;height:44px;margin:0 0 0 auto;padding:0;border:0;border-radius:12px;background:#1a2338;color:#e9eef6;font:700 14.5px/1 "Hanken Grotesk",system-ui,sans-serif;cursor:pointer}
.tg:hover{background:#1f2a44}.tg:focus-visible{outline:3px solid #22b8f0;outline-offset:-3px}
.tg i{font-style:normal}.tg .s1,.notabs .tg .s0{display:none}.notabs .tg .s1{display:inline}
.tg path+path{display:none}.notabs .tg path+path{display:inline}
/* END OF THE SHARED BLOCK */
.sb{display:contents}
.sb-list{background:#131b2d;margin-bottom:18px}
.sb-tab{position:fixed;z-index:20;left:0;top:50%;transform:translateY(-50%);writing-mode:vertical-rl;display:flex;align-items:center;justify-content:center;gap:8px;width:34px;height:112px;padding:0;border:0;border-radius:0 12px 12px 0;background:#ffd60a;color:#0f1520;font:700 14.5px/1.3 "Hanken Grotesk",system-ui,sans-serif;cursor:pointer;box-shadow:0 4px 16px rgba(5,10,20,.3)}
.sb-tab:hover,.sb-top .cb:hover{background:#ffe14d}
.sb-tab:focus-visible{outline:3px solid #22b8f0;outline-offset:2px}
/* the simulations of a chapter open under its number, inside the same strip */
.cr-in{margin:2px 6px 8px 17px;padding-left:6px;border-left:2px solid #33405f}
.cr-in[hidden]{display:none}
.cr-in a{display:flex;align-items:center;min-height:40px;padding:6px 10px;border-radius:9px;color:#dce4f2;font:600 14.5px/1.3 "Hanken Grotesk",system-ui,sans-serif;text-decoration:none}
.cr-in a:hover{background:#1f2a44}
.cr-in a,.panel h1{text-wrap:balance}
.cr-in a[aria-current]{background:#e9eef6;color:#0f1520}
.cl-x{display:none}
html{scrollbar-gutter:stable}
.notabs .sb-tab,.notabs .sb-list{display:none}
@media(max-width:880px){.notabs .sb-top{margin-bottom:0}}@media(min-width:881px){.notabs .sb-top{margin-bottom:14px}}
@media(min-width:1000px){
.sb-top{height:72px;padding:0 12px;gap:20px}
.sb-top .cb{display:none}
.sb-home{margin-left:0}
.sim,.sb-row,.sb-end,footer{padding-left:max(20px,calc(46px - (100vw - 1280px)/2))}
.cl:modal{width:300px;overflow:visible;grid-template:68px minmax(0,1fr)/300px}
.cl[open]{display:grid}
.cl-x{display:grid;place-items:center;position:absolute;left:100%;top:12px;width:46px;height:48px;border:0;border-radius:0 12px 12px 0;background:#1a2338;color:#e9eef6;cursor:pointer}
.cl-x:hover{background:#33405f}}
/* the bar with the course switch stays while the page scrolls, and the picture stops just under it */
@media(min-width:1000px) and (min-height:600px){.sb-top{position:sticky;top:0;z-index:10}.sim>.stage,.left{top:86px}}
@media(max-width:999px){
.sb-tab,.sb-name{display:none}
.sb-list .sb-row{padding-left:10px;padding-right:10px}
.cl[open]{display:grid;grid-template:60px minmax(0,1fr)/minmax(0,1fr)}}
@media(max-width:880px){.sb-list{margin-bottom:0}}
@media(max-width:960px) and (max-height:500px) and (orientation:landscape){.sb-list{margin-bottom:10px}.sb-sims .sb-row{padding-top:4px;padding-bottom:4px}}
@media(max-width:999px){.sb-top .tg{margin-left:0}}
@media(max-width:719px){.sb-home{font-size:0;gap:0}.sb-top .tg{width:40px}.sb-top .tg span{position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden}}
@media(max-width:339px){.sb-home{display:none}.sb-top .tg{margin-left:auto}}
@media(max-width:350px){.cl[open]{width:96vw}.cr{font-size:14px;gap:6px}}
@media print{.sb,.sb-end,.cl,.vw,.gt{display:none!important}}
/* The window: the picture, with a slim bar on its top edge for How to play (games only, from intro.js), Expand and Full
   screen. The bar is part of the frame, so it never covers the picture. views(), below, puts every .stage in one. */
.win{position:relative;border-radius:18px;overflow:hidden;background:#1a2338;box-shadow:0 10px 30px rgba(5,10,20,.25)}
.win>.stage.stage{position:relative;top:0;z-index:auto;margin:0 auto;border-radius:0;box-shadow:none}
.vw{display:flex;align-items:center;gap:4px;height:42px;padding:0 6px;background:#1a2338}
.vw button{position:relative;flex:none;display:flex;align-items:center;justify-content:center;gap:7px;height:32px;margin:0;padding:0 11px;border:0;border-radius:9px;background:transparent;color:#cdd6e6;font:700 14px/1 "Hanken Grotesk",system-ui,sans-serif;white-space:nowrap;cursor:pointer;touch-action:manipulation}
.vw button::after{content:"";position:absolute;inset:-6px 0}
.vw button:hover{background:#33405f;color:#fff}.vw button:focus-visible{outline:3px solid #22b8f0;outline-offset:-1px}
.vw .vw-x{margin-left:auto}.vw svg{flex:none;width:17px;height:17px;overflow:visible}.vw .vw-c{display:none}
.vw svg path+path,.wide .vw-x path,.full .vw-f path{display:none}.wide .vw-x path+path,.full .vw-f path+path{display:inline}
@media(min-width:881px){.sim>.win{position:sticky;top:14px}}
@media(min-width:1000px) and (min-height:600px){.sim>.win{top:86px}}
/* a phone: the window stays at the top while the controls scroll. It is as wide as the screen already */
@media(max-width:880px){.win{position:sticky;top:0;z-index:3;margin:0 -14px;border-radius:0 0 16px 16px;box-shadow:0 6px 18px rgba(5,10,20,.28)}
.vw{height:44px;padding:0 8px}.vw button{height:34px;font-size:15px}.vw button::after{inset:-5px 0}
.vw-x{display:none!important}.vw .vw-f{margin-left:auto}}
/* turned sideways: the bar scrolls away and the picture stays, as tall as the screen */
@media(max-width:960px) and (max-height:500px) and (orientation:landscape){
.sim .win{position:sticky;top:-32px;margin:0;border-radius:14px;grid-column:1;grid-row:1/span 2}
.vw{height:40px;padding:0 6px}.vw button{height:32px;font-size:14px}.vw button::after{inset:-4px 0}
.vw .vw-x{display:flex!important;margin-left:auto}.vw .vw-f{margin-left:0}}
/* expanded: the window across the page, the controls under it */
html.wide .sb-top{position:relative}html.wide .sb-list{display:none}
html.wide .sim{display:grid;max-width:none;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);gap:18px 9px;padding:8px 12px 30px}
html.wide .left{display:contents}html:is(.wide,.full) .win #stage{height:var(--bh);min-height:0}
html.wide .sim .win{position:relative;top:0;grid-area:1/2;margin:0;border-radius:18px;justify-self:center}
html.wide .panel,html.wide .inv{grid-column:1/-1;width:100%;max-width:1280px;justify-self:center}
html.wide .panel{grid-row:2;display:block;columns:330px 3;column-gap:36px}
html.wide .panel>*{break-inside:avoid;margin:0 0 14px}html.wide .panel>[hidden]{display:none}
html.wide .inv{grid-row:3}
/* full screen: only the simulation. The bar goes across the top, with the two tabs in the middle of it */
html.full,html.full body{overflow:hidden}html.full{scrollbar-gutter:auto}
html.full .sim{position:fixed;inset:0;z-index:60;display:grid;max-width:none;margin:0;padding:10px;gap:10px;background:#0b1020;align-items:start;grid-template:auto minmax(0,1fr)/minmax(0,1fr) 330px}
html.full .left,html.full .sim .win{display:contents}html.full .inv{display:none}
html.full .win>.stage.stage{grid-area:2/1;margin:0;border-radius:14px;place-self:center}
html.full .vw{grid-area:1/1/2/-1;height:44px;padding:0;gap:8px;background:none}
html.full .vw button{height:40px;padding:0 14px}html.full .vw button::after{inset:-2px 0}
html.full .vw .vw-x{display:none!important}html.full .vw .vw-c{display:flex;order:1;margin-left:auto}html.full .vw .vw-f{order:2;margin-left:0}
html.full .vw :is(.vw-c,.vw-f){background:#1a2338;color:#e9eef6}html.full .vw :is(.vw-c,.vw-f):hover{background:#33405f}
html.full .panel{grid-area:2/2;max-height:100%;overflow-y:auto;overscroll-behavior:contain;border:0;border-radius:14px;padding:16px;scrollbar-width:thin}
html.full .panel .sim-tags{display:none}
@media(max-width:960px) and (max-height:500px) and (orientation:landscape){html.full .sim{grid-template-columns:minmax(0,1fr) 270px;padding:6px;gap:6px}html.full .vw{height:38px;gap:6px}html.full .vw button{height:36px;padding:0 10px;font-size:13px}html.full .panel{padding:12px}}
/* full screen to start with: a slim strip under the picture with everything that can't be dragged on it */
html.full.bare .sim{grid-template:auto minmax(0,1fr) auto/minmax(0,1fr)}
html.full.bare .panel{grid-area:3/1;display:flex;flex-direction:row;flex-wrap:wrap;align-items:center;gap:6px 22px;max-height:32vh;padding:8px 14px}
html.full.bare .panel>:not(.vw-k),html.full.bare .panel :is(.dr-hint,.note,.formula,h1){display:none}
html.full.bare .panel>.row{order:-1;flex:none;gap:8px;margin:0}
html.full.bare .panel>.ctl{flex:1 1 170px;max-width:260px}html.full.bare .panel>.flow{flex:0 1 auto;max-width:none}
@media(min-width:961px){html.full.bare .panel .ctl:has(>.seg>:nth-child(3)){flex:0 1 auto;max-width:none}}
html.full.bare .panel .ctl:not(.ty-on)>label{flex-wrap:wrap;gap:0 10px}
html.full.bare .panel>.two{flex:1 1 300px;max-width:460px}
html.full.bare .panel>.seg{flex:0 1 auto;margin:0}html.full.bare .panel .seg button{padding:0 10px;white-space:nowrap}
html.full.bare .panel>.sw{flex:none;gap:9px;margin:0}html.full.bare .panel>select{flex:0 1 210px;width:auto}
html.full.bare .panel .btn{min-height:42px;padding:0 14px;white-space:nowrap}
@media(max-width:960px) and (max-height:500px) and (orientation:landscape){html.full.bare .sim{grid-template-columns:minmax(0,1fr)}html.full.bare .panel{max-height:62px;padding:6px 10px}}
@media(max-width:880px) and (orientation:portrait),(max-width:600px){
html.full .sim,html.full.bare .sim{padding:0 0 8px;gap:8px;grid-template:auto auto minmax(0,1fr)/minmax(0,1fr)}
html.full .vw{grid-area:1/1;margin:8px 10px 0}
html.full .win>.stage.stage{grid-area:2/1;border-radius:0}
html.full .panel{grid-area:3/1;margin:0 10px;height:100%}
html.full.bare .panel{height:auto;max-height:100%;align-self:start}
html.full.bare .panel>.ctl{max-width:none}}
/* Simulation / Physics game: two large tabs on the top edge of the window, on every page with a game */
.gt{display:flex;gap:6px}
.gt button{flex:1;display:flex;align-items:center;justify-content:center;gap:9px;min-height:50px;margin:0;padding:0 12px;border:2px solid var(--line,#dde2ea);border-bottom:0;border-radius:14px 14px 0 0;background:var(--card,#fff);color:var(--ink,#0f1520);font:800 17px/1.1 "Hanken Grotesk",system-ui,sans-serif;white-space:nowrap;cursor:pointer}
.gt svg{flex:none}
.gt button:hover{background:#ffe98a;color:#0f1520}.gt button:focus-visible{outline:3px solid #22b8f0;outline-offset:-3px}
.gt button[aria-pressed=true]{background:#1a2338;border-color:#1a2338;color:#fff}
.gt button[aria-pressed=true] svg{color:#ffd60a}
.tw .win{border-radius:0 0 18px 18px}
.onS[hidden],.onG[hidden]{display:none!important}.panel.gm .lab{display:none}.sim:has(.gt button+button[aria-pressed=true]) .lab{display:none}
@media(min-width:881px){.tw .gt{margin-bottom:-18px}}
@media(max-width:880px){.tw .gt{margin:10px 0 -14px}.tw .gt button{min-height:46px;font-size:16px}.tw .win{border-radius:0 0 16px 16px}}
@media(max-width:400px){.gt button,.tw .gt button{padding:0 8px;gap:6px;font-size:15px}.gt button svg{width:19px;height:19px}}
@media(max-width:374px){.tw .gt button{padding:0 3px;gap:4px;font-size:14px}.gt button svg{width:17px;height:17px}}
@media(max-width:960px) and (max-height:500px) and (orientation:landscape){
.tw{grid-template-rows:30px}.tw .gt{grid-column:1;grid-row:1;margin:0}.tw .gt button{min-height:42px;font-size:15px}
.tw .win{grid-row:2/span 2;border-radius:0 0 14px 14px}.tw>.panel{grid-row:1/span 2}.tw .inv{grid-row:3}}
html.wide .tw{grid-template-rows:auto}
html.wide .tw .gt{grid-area:1/2;margin:0 0 -18px}
html.wide .tw .win{grid-area:2/2;border-radius:0 0 18px 18px}
html.wide .tw>.panel{grid-row:3}html.wide .tw .inv{grid-row:4}
html.full .tw .gt{grid-area:1/1/2/-1;z-index:1;align-self:start;justify-self:center;width:min(460px,100% - 390px);margin:0}
html.full .tw .gt button{min-height:44px;border:1px solid #33405f;border-radius:12px;background:#1a2338;color:#e9eef6;font-size:15px}
html.full .tw .gt button:hover{background:#33405f}html.full .tw .gt button[aria-pressed=true]{background:#e9eef6;border-color:#e9eef6;color:#0f1520}html.full .tw .gt button[aria-pressed=true] svg{color:inherit}
@media(max-width:960px) and (max-height:500px) and (orientation:landscape){html.full .tw .gt{width:min(460px,100% - 320px)}html.full .tw .gt button{min-height:38px;padding:0 6px;gap:6px;font-size:14px}html.full .tw>.panel{grid-row:2}html.full.bare .tw>.panel{grid-row:3}}
@media(max-width:880px) and (orientation:portrait),(max-width:600px){
html.full .tw,html.full.bare .tw{grid-template:auto auto auto minmax(0,1fr)/minmax(0,1fr)}
html.full .tw .gt{grid-area:1/1;width:auto;justify-self:stretch;margin:8px 10px 0}
html.full .tw .vw{grid-area:2/1;margin:0 10px}
html.full .tw .win>.stage.stage{grid-area:3/1}
html.full .tw>.panel,html.full.bare .tw>.panel{grid-area:4/1}}
/* frame: on a phone the tabs are as wide as the picture under them, so the open tab runs into the bar in one shape. How to play is a small
   button with the same space at its left, top and bottom. Its tap area on a phone stays 44 px high */
.vw button{font-size:13.5px}.vw .gi-b.gi-b{height:28px;margin-left:1px;padding:0 10px;border-radius:8px;font-size:13px}.vw .gi-b.gi-b::after{inset:-7px}
@media(max-width:880px){.tw .gt{margin-left:-14px;margin-right:-14px}.vw button{font-size:14px}.vw .gi-b.gi-b{margin-left:0;font-size:13.5px}.vw .gi-b.gi-b::after{inset:-8px}}
@media(max-width:960px) and (max-height:500px) and (orientation:landscape){.tw .gt{margin-left:0;margin-right:0}.vw button{font-size:13.5px}.vw .gi-b.gi-b{margin-left:0;font-size:13px}}
html.full .vw .gi-b.gi-b{height:34px;margin-left:0;padding:0 13px;border-radius:9px;font-size:14px}html.full .vw .gi-b.gi-b::after{inset:-5px}
/* frame ends */
/* the Sound switch leaves room for a long title on a phone */
@media(max-width:430px){.panel .sfx-top{gap:8px}.panel .sfx.sfx{gap:5px;padding:0 9px 0 8px;font-size:13px}}
`;
  document.head.append(css);

  /* remembered until the tab is closed: where a list was scrolled to */
  const keep = (k, v) => { try { return v === undefined ? sessionStorage.getItem(k) : sessionStorage.setItem(k, v); } catch (e) { return null; } };
  const cur = on => on ? ' aria-current="true"' : '';
  const bar = document.createElement('div');
  bar.className = 'sb';
  bar.innerHTML = `
<div class="navbar sb-top"><button class="cb" type="button" aria-haspopup="dialog"><svg width="16" height="14" aria-hidden="true"><path d="M1 2h14M1 7h14M1 12h14" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>Chapters</button>
  <nav class="cs" aria-label="Course">${Object.keys(CHAPTERS).map(c => `<a href="${root}index.html#${c.toLowerCase()}"${cur(c === course)}>${c}</a>`).join('')}</nav>
  <a class="sb-home" href="${root}index.html#${course.toLowerCase()}" aria-label="Physics Games and Simulations, all chapters"><img src="${root}assets/icon.svg" alt="" width="30" height="30">Physics Games and Simulations</a>
  ${chapter ? `<span class="sb-name">Chapter ${chapter}${(CHAPTERS[course] || {})[chapter] ? ' · ' + esc(CHAPTERS[course][chapter]) : ''}</span>` : ''}
  <button type="button" class="tg"><svg width="16" height="14" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 1h14v12H1zM6 1v12"/><path d="M1 1h14v12H1z"/></svg><span class="s0">Hide tabs</span><span class="s1">Show tabs</span></button>
</div>
<div class="sb-list"><nav class="sb-sims" aria-label="Simulations in this chapter"><div class="sb-row sb-scroll">${chapter ? inChapter(chapter).map(s => `<a href="${link(s, chapter)}"${s === now ? ' aria-current="page"' : ''}${named(s, 1)}>${esc(nameOf(s, 1))}</a>`).join('') : ''}</div></nav></div>
<button class="sb-tab" type="button" aria-haspopup="dialog"><svg width="16" height="14" aria-hidden="true"><path d="M1 2h14M1 7h14M1 12h14" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>Chapters</button>`;
  /* Hide tabs: puts away the yellow side tab and the row of simulations; Show tabs brings them back */
  const tabs = off => document.documentElement.classList.toggle('notabs', off);
  try { tabs(localStorage.getItem('tabs') === 'off'); } catch (e) {}
  bar.querySelector('.tg').onclick = () => { const off = tabs(!document.documentElement.classList.contains('notabs')); try { localStorage.setItem('tabs', off ? 'off' : 'on'); } catch (e) {} };
  document.body.prepend(bar);
  for (const row of bar.querySelectorAll('.sb-scroll')) {
    const a = row.querySelector('[aria-current]');
    /* the row stays where it was in this chapter, and moves only when this simulation is out of sight */
    const key = 'row ' + course + chapter, was = keep(key);
    if (was) row.scrollLeft = +was;
    const see = () => { if (a) { const x = a.offsetLeft - row.offsetLeft, end = x + a.offsetWidth; if (x - 10 < row.scrollLeft) row.scrollLeft = x - 10; else if (end + 50 > row.scrollLeft + row.clientWidth) row.scrollLeft = end + 50 - row.clientWidth; } };
    see();
    row.addEventListener('scroll', () => keep(key, row.scrollLeft), { passive: true });
    /* fade the right edge while there is more to scroll to */
    const fade = () => row.classList.toggle('more', row.scrollLeft + row.clientWidth < row.scrollWidth - 4);
    row.addEventListener('scroll', fade, { passive: true });
    addEventListener('resize', fade);
    fade();
    if (a && window.ResizeObserver) new ResizeObserver(() => { see(); fade(); }).observe(a); /* the tab changes the name here, and a longer one must stay in sight */
  }

  /* the list of chapters: a chapter opens and closes its own list of simulations, just under its number */
  const list = document.createElement('dialog');
  list.className = 'cl';
  list.setAttribute('aria-label', 'Chapters');
  const fill = (c, open) => {
    const all = SIMULATIONS.filter(s => s.course === c && !s.draft), names = CHAPTERS[c] || {};
    if (!list.firstChild) {
      list.innerHTML = `<div class="navbar"><button type="button" class="cb x"><svg width="14" height="14" aria-hidden="true"><path d="M2 2l10 10M12 2L2 12" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>Close</button><div class="cs" role="group" aria-label="Course"></div></div><nav aria-label="Chapters"></nav><button type="button" class="cl-x" aria-label="Close"><svg width="14" height="14" aria-hidden="true"><path d="M2 2l10 10M12 2L2 12" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg></button>`;
    }
    list.querySelector('.cs').innerHTML = Object.keys(CHAPTERS).map(k => `<button type="button" data-c="${k}" aria-pressed="${k === c}">${k}</button>`).join('');
    list.querySelector('nav').innerHTML = `<a class="cr" href="${root}index.html#${c.toLowerCase()}-all"><i></i><span>All chapters</span><b>${all.length}</b></a>` + [...new Set(all.flatMap(s => s.chapters))].sort((a, b) => a - b).map((n, i, no) => {
      /* a unit opens and closes its own chapters. The unit of this page starts open */
      const sims = all.filter(s => s.chapters.includes(n)), u = unitOf(c, n), its = u === unitOf(c, open), head = u && u !== unitOf(c, no[i - 1]) ? `${i ? '</div>' : ''}<button type="button" class="cu${its ? ' on' : ''}" data-u="${u}" aria-expanded="${its}"><span>Unit ${u} · ${esc(UNITS[c][u - 1].name)}</span><svg width="9" height="14" aria-hidden="true"><path d="M2 1.500 7.500 7 2 12.500" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"/></svg></button><div${its ? '' : ' hidden'}>` : '';
      return head + `<button type="button" class="cr${n === open ? ' on' : ''}" data-n="${n}" aria-expanded="${n === open}"><i>${n}</i><span>${esc(names[n] || 'Chapter ' + n)}</span><b>${sims.length}</b></button>
      <div class="cr-in"${n === open ? '' : ' hidden'}>${sims.map(s => `<a href="${link(s, n)}"${s === now && n === chapter ? ' aria-current="page"' : ''}${named(s)}>${esc(nameOf(s))}</a>`).join('')}</div>`;
    }).join('') + '</div>';
    list.querySelector('nav').scrollTop = 0;
    list.course = c;
  };
  /* scroll just enough to show the whole list under a chapter, but never push the chapter itself out of sight */
  const show = (row, smooth) => {
    const nav = row.closest('nav'), end = row.nextElementSibling.offsetTop + row.nextElementSibling.offsetHeight + 20;
    const top = Math.min(row.offsetTop, Math.max(nav.scrollTop, end - nav.clientHeight));
    if (Math.abs(top - nav.scrollTop) > 1) nav.scrollTo({ top, behavior: smooth && !matchMedia('(prefers-reduced-motion:reduce)').matches ? 'smooth' : 'auto' });
  };
  for (const b of bar.querySelectorAll('.cb,.sb-tab')) b.onclick = () => {
    fill(course, chapter);
    list.showModal();
    const on = list.querySelector('.cr.on');
    if (on) { on.focus({ preventScroll: true }); show(on); }
  };
  list.onclick = e => {
    const b = e.target.closest('button'), here = e.target.closest('a[aria-current]');
    if (here) { e.preventDefault(); list.close(); }
    else if (e.target === list || b && b.matches('.cb,.cl-x')) list.close();
    else if (b && b.dataset.c) { if (b.dataset.c !== list.course) fill(b.dataset.c, b.dataset.c === course ? chapter : 0); list.querySelector(`[data-c="${b.dataset.c}"]`).focus({ preventScroll: true }); }
    else if (b) { const open = b.classList.toggle('on'); b.setAttribute('aria-expanded', open); b.nextElementSibling.hidden = !open; if (open) show(b, true); }
  };
  /* Expand: the picture fills the page and the controls move under it. Full screen: only the simulation, with
     a slim strip of controls under it, or the whole panel beside it. The strip leaves out the notes, the
     readings and the Lab tools. The picture's size comes from bigBox, below. */
  const views = panel => {
    const stage = document.querySelector('.stage'), root = document.documentElement, on = c => root.classList.contains(c);
    if (!stage || !panel.parentElement.matches('.sim')) return;
    const ico = (a, b) => `<svg width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="${a}"/><path d="${b}"/></svg>`;
    const box = document.createElement('div');
    box.className = 'vw'; box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'Picture');
    box.innerHTML = `<button type="button" class="vw-x">${ico('M6 5L1 10l5 5M14 5l5 5-5 5M1 10h18', 'M2 5l5 5-5 5M18 5l-5 5 5 5M0 10h7M13 10h7')}<span></span></button><button type="button" class="vw-f">${ico('M2 7V2h5M13 2h5v5M18 13v5h-5M7 18H2v-5', 'M7 2v5H2M18 7h-5V2M13 18v-5h5M2 13h5v5')}<span></span></button><button type="button" class="vw-c"><span></span></button>`;
    const win = document.createElement('div'); win.className = 'win'; stage.before(win); win.append(box, stage);
    const [bx, bf, bc] = box.children;
    const say = () => {
      for (const [b, s, tip] of [[bx, on('wide') ? 'Shrink' : 'Expand', on('wide') ? 'Put the picture back beside the controls' : 'Make the picture as wide as the page'], [bf, on('full') ? 'Exit' : 'Full screen', on('full') ? 'Leave full screen (Esc)' : 'Show only the simulation'], [bc, on('bare') ? 'Show all' : 'Show less', on('bare') ? 'Show every control, the readings and the Lab tools beside the picture' : 'Back to the slim strip under the picture']]) { b.lastChild.textContent = s; b.title = tip; b.setAttribute('aria-label', s); }
    };
    /* pages that draw only after a change hear about the new size too */
    const side = () => matchMedia('(max-width:960px) and (max-height:500px) and (orientation:landscape)').matches;
    const redraw = () => { const go = () => dispatchEvent(new Event('resize')); go(); requestAnimationFrame(() => { go(); requestAnimationFrame(go); }); };
    /* the hands in 3D, and a picture that couldn't load, don't ask for their size: they get it here */
    addEventListener('resize', () => { if (stage.id === 'stage' || !stage.querySelector('canvas')) bigFit(0.68, 1, 1e4); });
    let from = 0, kept = false; /* kept: the picture was expanded before full screen, so it goes back to that afterwards */
    const set = (c, v) => {
      const was = on('wide') || on('full');
      if (!was && v) from = scrollY;
      if (c === 'full') { if (v) kept = on('wide'); root.classList.toggle('wide', !v && kept); }
      root.classList.toggle(c, v);
      if (c === 'full') { root.classList.toggle('bare', v && !side()); for (const e of panel.children) e.classList.toggle('vw-k', !e.matches('.lab,details') && (e.matches('button,select') || !!e.querySelector('button,select,input:not([type=hidden])'))); for (const e of document.body.children) if (!e.contains(panel) && !e.matches('script,style,dialog')) e.inert = v; }
      if (!on('wide') && !on('full')) { stage.style.width = ''; stage.style.removeProperty('--bh'); }
      say(); redraw();
      if (on('wide') && !on('full')) requestAnimationFrame(() => scrollTo({ top: (document.querySelector('.gt') || win).getBoundingClientRect().top + scrollY - 8, behavior: 'auto' }));
      else if (was && !on('full')) scrollTo({ top: from, behavior: 'auto' });
    };
    const leave = () => { if (!on('full')) return; if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); set('full', false); };
    bx.onclick = () => set('wide', !on('wide'));
    bf.onclick = () => {
      if (on('full')) return leave();
      set('full', true);
      /* an iPhone has no full screen for a page: there the simulation still fills the window */
      if (root.requestFullscreen) { const p = root.requestFullscreen(); if (p && p.catch) p.catch(() => {}); }
    };
    bc.onclick = () => { root.classList.toggle('bare'); say(); redraw(); };
    document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) leave(); });
    addEventListener('keydown', e => { if (e.key !== 'Escape' || e.defaultPrevented || document.querySelector('dialog[open]')) return; if (on('full')) leave(); else if (on('wide')) set('wide', false); });
    say();
  };

  /* back button: the page can return with the list still open */
  addEventListener('pagehide', () => list.open && list.close());
  bar.after(list);

  /* The two tabs of a page with a game. The page has <div class="gt" role="group" aria-label="Simulation or game"> with
     the buttons Simulation and Physics game (data-v sim and game). Its own script, or game.js, may switch the page. With
     data-auto this does it: .onS shows on the simulation only, .onG in the game only, and GameTab.change(fn) calls fn(true or false).
     A page opens on the simulation, and an address that ends in #game opens the game.
     A page whose second tab is a set of questions says so with data-kind="challenge": the tab then reads Physics challenge and shows a test sheet. */
  const heard = [];
  window.GameTab = { on: false, change: fn => heard.push(fn) };
  const gameTabs = panel => {
    const box = panel.querySelector('.gt'); if (!box || !panel.parentElement.matches('.sim')) return;
    const all = [...box.querySelectorAll('button')], [bs, bg] = all, quiz = box.dataset.kind === 'challenge'; bs.title = 'Explore the simulation'; bg.title = quiz ? 'Take the challenge that builds on the simulation' : 'Play the game that builds on the simulation'; if (quiz) { bg.textContent = 'Physics challenge'; box.setAttribute('aria-label', 'Simulation or challenge'); }
    const sim = panel.parentElement, left = sim.querySelector('.left'), pic = (d) => `<svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
    bs.insertAdjacentHTML('afterbegin', pic('<path d="M3 5h5M13 5h6M3 11h9M17 11h2M3 17h2M10 17h9"/><circle cx="10.5" cy="5" r="2.2"/><circle cx="14.5" cy="11" r="2.2"/><circle cx="7.5" cy="17" r="2.2"/>'));
    bg.insertAdjacentHTML('afterbegin', pic(quiz ? '<path d="M12.5 2H5.8A1.8 1.8 0 0 0 4 3.8v14.4A1.8 1.8 0 0 0 5.8 20h10.4a1.8 1.8 0 0 0 1.8-1.8V7.5zM12.5 2v5.5H18M7.6 13.4l2.4 2.5 4.4-4.9M7.6 7h1.6"/>' : '<path d="M7 5h8a5.5 5.5 0 0 1 5.4 6.6l-.6 3a2.6 2.6 0 0 1-4.6 1.1L13.5 13.5h-5l-1.7 2.2a2.6 2.6 0 0 1-4.6-1.1l-.6-3A5.5 5.5 0 0 1 7 5zM7.5 7.5v4M5.5 9.5h4M14.5 8.5h.01M16.5 10.5h.01"/>'));
    sim.classList.add('tw'); (left || sim).prepend(box);
    if (box.hasAttribute('data-auto')) {
      const show = on => { GameTab.on = on; const off = panel.querySelector('.lab [data-m=off]'); if (on && off && off.getAttribute('aria-pressed') !== 'true') off.click(); bs.setAttribute('aria-pressed', !on); bg.setAttribute('aria-pressed', on); document.querySelectorAll('.onS').forEach(e => { e.hidden = on; }); document.querySelectorAll('.onG').forEach(e => { e.hidden = !on; }); panel.classList.toggle('gm', on); heard.forEach(fn => fn(on)); };
      bs.onclick = () => { if (GameTab.on) show(false); }; bg.onclick = () => { if (!GameTab.on) show(true); }; show(false);
    }
    /* the panel's height changes, and with it the room for the picture in full screen */
    all.forEach(b => b.addEventListener('click', () => { if (document.documentElement.matches('.wide,.full')) requestAnimationFrame(() => dispatchEvent(new Event('resize'))); }));
    /* the tab it opens on: #game or #simulation in the address says which. Without either, the side of the front page used last: the game for Games, the simulation for Science demos and for a new visitor.
       A tap on the other tab counts for this page only */
    const kept = () => { try { return localStorage.getItem('side') === 'games'; } catch (e) { return false; } };
    if ((location.hash === '#game' || location.hash !== '#simulation' && kept()) && bg.getAttribute('aria-pressed') !== 'true') bg.click();
    /* the page's name goes with the open tab */
    const see = () => { inGame = bg.getAttribute('aria-pressed') === 'true'; nameAll(); }; new MutationObserver(see).observe(bg, { attributes: true, attributeFilter: ['aria-pressed'] }); see();
    { const s = document.createElement('script'); s.src = root + 'assets/intro.js?v=44'; document.head.append(s); } /* the start screen and the How to play button */
    { const s = document.createElement('script'); s.src = root + 'assets/over.js?v=3'; document.head.append(s); } /* the Game over screen, after a game's ending */
    { const s = document.createElement('script'); s.src = root + 'assets/buttons.js?v=8'; s.async = false; /* buttons.js first, then simbar.js */ document.head.append(s); } /* the game's buttons on the picture */
    { const s = document.createElement('script'); s.src = root + 'assets/pointer.js?v=7'; document.head.append(s); } /* the hand that shows the first steps in a game */
    { const s = document.createElement('script'); s.src = root + 'assets/typed.js?v=29'; document.head.append(s); } /* number boxes beside the sliders in the games that need a precise answer */
    { const s = document.createElement('script'); s.src = root + 'assets/countdown.js?v=3'; document.head.append(s); } /* the big 3, 2, 1, Go! */
  };

  addEventListener('DOMContentLoaded', () => {
    const i = mine.indexOf(now);
    if (i < 0) return;
    if (!document.querySelector('.panel .gt')) inGame = false;
    nameAll();
    /* the coursebook sections, over the title; this course first when it is in both */
    const panel = document.querySelector('.panel');
    if (panel) {
      const tags = document.createElement('div');
      tags.className = 'sim-tags';
      tags.innerHTML = [now, ...same.filter(s => s !== now && !s.draft)].map(s => `<span>${esc(simTag(s))}</span>`).join('');
      panel.prepend(tags);
      gameTabs(panel);
      views(panel);
    }
    if (window.DRAGS || window.Drag) if (!document.querySelector('script[src*="assets/pointer.js"]')) { const s = document.createElement('script'); s.src = root + 'assets/pointer.js?v=7'; document.head.append(s); } /* the hand on what can be dragged, on a page with no game */
    { const s = document.createElement('script'); s.src = root + 'assets/sheets.js?v=50'; document.head.append(s); } /* the investigation sheet and the worksheet in the Investigate box, and the investigation sheet in the bar over the picture */
    { const s = document.createElement('script'); s.src = root + 'assets/worksheet-button.js?v=6'; document.head.append(s); } /* the Worksheet button over the picture, and room for the whole bar */
    if (document.querySelector('.stage')) { const s = document.createElement('script'); s.src = root + 'assets/simbar.js?v=4'; s.async = false; document.head.append(s); } /* the sliders on the picture, on the Simulation side */
    { const s = document.createElement('script'); s.src = root + 'assets/stars.js?v=43'; document.head.append(s); } /* achievement stars, best scores and worksheets */
    { const s = document.createElement('script'); s.src = root + 'assets/share.js?v=5'; document.head.append(s); } /* the Share button, beside Expand and Full screen */
    for (const f of ['predict-list', ...(window.Lab ? [] : ['lab']), 'predict']) { const s = document.createElement('script'); s.async = false; s.src = root + 'assets/' + f + '.js?v=6'; document.head.append(s); } /* Predict first, in Lab tools */
    const end = document.createElement('nav');
    end.className = 'sb-end';
    end.setAttribute('aria-label', 'More simulations');
    end.innerHTML = (mine[i - 1] ? `<a href="${link(mine[i - 1])}">← <span${named(mine[i - 1])}>${esc(nameOf(mine[i - 1]))}</span></a>` : '') + (mine[i + 1] ? `<a class="next" href="${link(mine[i + 1])}"><span${named(mine[i + 1])}>${esc(nameOf(mine[i + 1]))}</span> →</a>` : '');
    if (end.innerHTML) document.body.append(end);
    { const s = document.createElement('script'); s.src = root + 'assets/report.js?v=1'; document.head.append(s); } /* Report a problem or share an idea */
    { const s = document.createElement('script'); s.src = root + 'assets/blocked.js?v=4'; document.head.append(s); } /* a red flash, a buzz and plain words when something can't go ahead */
  });
})();

/* Phones: how big a picture may be so that the sliders stay on the screen under it.
   w is the width of the picture's box. rDesk and rPhone are height / width of the wide and
   the narrow drawing, maxH the tallest it gets. Returns the height h to show it at and k:
   draw on a w*k by h*k area, then shrink it to w by h. On a computer k is 1. On a phone the
   drawing area is at least 384 wide and 370 high, so check a new drawing at that size. */
{
  const probe = document.createElement('div');
  probe.style.cssText = 'position:fixed;top:0;left:-9px;width:1px;height:100vh;height:100svh;visibility:hidden;pointer-events:none';
  document.body.append(probe);
  const side = matchMedia('(max-width:960px) and (max-height:500px) and (orientation:landscape)');
  /* Expanded or full screen: the room there is for the picture, and the picture's box set to it. The drawing
     keeps close to its usual shape (down to 0.85 of its height) and is at most 860 wide, then made bigger. */
  const big = () => document.documentElement.classList.contains('full') ? 'full' : document.documentElement.classList.contains('wide') ? 'wide' : document.documentElement.classList.contains('solo') ? 'solo' : '';
  const foot = () => window.footH || 0; /* the strip with the game's buttons, from buttons.js */
  const bigBox = m => {
    const vw = document.documentElement.clientWidth, q = s => { const e = document.querySelector(s); return e ? e.offsetHeight : 0; };
    if (m === 'solo') return [Math.min(1240, document.querySelector('.sim').clientWidth - 40), Math.max(innerHeight - 156 - q('.gt') - q('.vw') - foot(), 360)]; /* 156: the site's bar and the first line of the strip under the picture */
    if (m === 'wide') return [vw - 24, (probe.offsetHeight || innerHeight) - 24 - q('.gt') - q('.vw') - foot()];
    const vh = innerHeight, bare = document.documentElement.classList.contains('bare'), tall = vw <= 600 || vw <= 880 && vh > vw;
    if (tall) return [vw, Math.round(Math.max(vh * .56 - (q('.gt') && 20) - foot() * .6, bare ? window.footSet ? vh - 44 - q('.gt') - q('.vw') - foot() - q('.panel') : vh - 215 - (q('.gt') && 62) + (foot() && 50 - foot()) - (q('.lv-row') && 25) : 0))]; /* 215: Exit, the main buttons and one slider */
    const p = side.matches ? 6 : 10, top = Math.max(q('.gt'), q('.vw')) + p + foot();
    return bare ? [vw - 2 * p, vh - 3 * p - q('.panel') - top] : [vw - 3 * p - (side.matches ? 270 : 330), vh - 2 * p - top];
  };
  const bigFit = (m, rDesk, rPhone, maxH) => {
    const [bw, bh] = bigBox(m);
    let w, h, k;
    if (bw < 600 && !side.matches) {
      const free = Math.min(maxH || 1e4, bw * rPhone);
      w = bw; h = Math.min(free, bh); k = free <= bh ? 1 : Math.max(Math.min(1.2, Math.sqrt(free / bh)), Math.min(1.37, 370 / bh));
      if (rPhone > 1.05 && !foot() && free > bh) { w = Math.min(bw, bh / Math.min(rPhone, 1.3)); k = Math.max(1, 360 / w); }
    } else {
      const top = Math.min(rDesk, (maxH || 1e4) / Math.min(860, bw), .8), r = Math.max(.85 * top, Math.min(side.matches ? Math.max(top, .72) : top, bh / bw));
      w = Math.min(bw, bh / r); h = w * r;
      k = Math.min(860, Math.max(w, 420 / r, 600)) / w;
    }
    w = Math.floor(w); h = Math.round(h);
    const s = document.querySelector('.stage');
    if (s && s._bw !== w + 'x' + h || s && !s.style.width) { s._bw = w + 'x' + h; s.style.width = w + 'px'; s.style.setProperty('--bh', h + 'px'); }
    return { k, h };
  };
  window.bigFit = (...a) => big() ? bigFit(big(), ...a) : null;
  window.phoneFit = (w, rDesk, rPhone, maxH) => {
    const m = big();
    if (m) return bigFit(m, rDesk, rPhone, maxH);
    const free = Math.min(maxH || 1e4, Math.round(w * (w < 600 ? rPhone : rDesk)));
    /* a computer: a little shorter where the window's lower edge would fall off a small screen. 136: the site's bar on top and the window's own */
    if (innerWidth > 880 && !side.matches) return { k: 1, h: Math.min(free, Math.round(Math.max(free * (foot() ? .85 : .9), innerHeight - 136 - (document.querySelector('.tw') ? 32 : 0) - foot()))) };
    const screen = probe.offsetHeight || innerHeight;
    const cap = Math.round(side.matches ? screen - 16 - foot() : window.footSet ? Math.max(screen - 54 - foot(), 250) : Math.max(screen * .55 - 20 - foot() * .4, foot() ? 250 : 270));
    if (free <= cap) return { k: 1, h: free };
    if (w >= 600) return { k: 1, h: Math.max(cap, Math.round(w * rDesk * .85)) };
    return { k: side.matches ? Math.min(1.3, Math.max(1, 600 / w)) : Math.max(Math.min(1.2, Math.sqrt(free / cap)), Math.min(1.37, 370 / cap)), h: cap };
  };
}

/* Sizes a canvas that way and clears it. Call it at the start of every frame and draw inside W by H. */
window.simFit = (c, rDesk, rPhone, maxH) => {
  const w = c.parentElement.clientWidth, { k, h } = phoneFit(w, rDesk, rPhone, maxH), d = Math.min(devicePixelRatio || 1, 2);
  const pw = Math.round(w * d), ph = Math.round(h * d), W = w * k, H = h * k;
  if (c.width !== pw || c.height !== ph) { c.width = pw; c.height = ph; c.style.height = h + 'px'; }
  const x = c.getContext('2d');
  x.setTransform(d / k, 0, 0, d / k, 0, 0); x.clearRect(0, 0, W, H); c.W = W; /* for Kit.at: on a low screen the drawing is wider than the picture, and a finger's place has to be scaled to it */
  return { x, W, H };
};

/* Touch: a swipe on a picture scrolls the page. Where there is something to drag, call
   dragOn(canvas, e => true when the finger e is on it) and only that spot holds the page still. */
window.dragOn = (canvas, hit) => canvas.addEventListener('touchstart', e => {
  if (e.touches.length === 1 && hit(e.touches[0])) e.preventDefault();
}, { passive: false });

/* Saved to a home screen, the site can stay open for days. Coming back to it loads the newest version. */
if (matchMedia('(display-mode: standalone)').matches || navigator.standalone) {
  let left = 0;
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) left = Date.now();
    else if (left && Date.now() - left > 36e5) location.reload();
  });
}

/* What moves in a wire: one wording and look on every page that shows a current.
   dir is 1 for the way conventional current goes, -1 for the other way. */
window.FLOW = {
  I: { dir: 1, cap: 'Conventional current: + to −', say: '<b>Conventional flow:</b> positive charges moving from + to −, the direction we agree on. In a metal wire, only electrons really move. For hand rules, use the right hand.' },
  e: { dir: -1, cap: 'Electron flow: − to +', say: '<b>Electron flow:</b> what really moves in a metal wire. For hand rules, use the left hand.' },
};
/* Fills <div class="ctl flow" id="flow"> with the two buttons and calls back with 'I' or 'e'. */
window.flowControl = (box, change) => {
  box.innerHTML = '<label>What moves in the wires</label><div class="seg" role="group" aria-label="What moves in the wires">' +
    '<button data-v="I" aria-pressed="true">Conventional flow</button><button data-v="e" aria-pressed="false">Electron flow</button>' +
    '</div><p class="note"></p>';
  const all = [...box.querySelectorAll('button')], say = box.querySelector('p');
  const pick = v => { for (const b of all) b.setAttribute('aria-pressed', b.dataset.v === v); say.innerHTML = FLOW[v].say; change(v); };
  for (const b of all) b.onclick = () => pick(b.dataset.v);
  pick('I');
};

/* Student note: a sentence that doesn't fit on the line starts on a new one. */
document.addEventListener('DOMContentLoaded', () => {
  for (const line of document.querySelectorAll('.inv p > span'))
    line.innerHTML = line.innerHTML.split(/(?<=[.?!])(?<!\bM(?:r|s|rs)\.)\s+(?=[A-Z])/).map(s => '<span class="s">' + s + '</span>').join(' ');
});

/* Sliders that go both ways: any <input type="range"> whose min is below 0 and max above 0 gets a tick and
   a small 0 at the true place of zero, is filled from zero instead of from the left end, and settles on
   exactly 0 when it is dragged close to it. Nothing to add to a page. For sliders made after the page has
   loaded, call zeroMarks(). To reach a value right beside 0, use the arrow keys or start the drag from 0. */
{
  const css = document.createElement('style');
  css.textContent = `
input[type=range].z,.z0{--tw:22px;--zx:calc(var(--tw)/2 + var(--fz)*(100% - var(--tw)))}
input[type=range].z{margin:2px;background:linear-gradient(var(--mute),var(--mute)) no-repeat calc(var(--fz)*100% + (.5 - var(--fz))*(var(--tw) - 2px)) 50%/2px calc(var(--tw) + 6px)}
input[type=range].z::-webkit-slider-runnable-track{background:linear-gradient(to right,var(--line) min(var(--p),var(--zx)),var(--cy) min(var(--p),var(--zx)),var(--cy) max(var(--p),var(--zx)),var(--line) max(var(--p),var(--zx)))}
input[type=range].z::-moz-range-track{background:linear-gradient(to right,var(--line) min(var(--p),var(--zx)),var(--cy) min(var(--p),var(--zx)),var(--cy) max(var(--p),var(--zx)),var(--line) max(var(--p),var(--zx)))}
input[type=range].z::-moz-range-progress{background:none}
.z0{display:block;position:relative;width:100%;height:13px;margin:-2px 2px 0;font-size:12px;line-height:13px;font-weight:700;color:var(--mute);pointer-events:none;user-select:none;-webkit-user-select:none}
input.z[hidden]+.z0{display:none}
.z0 i{position:absolute;left:var(--zx);transform:translateX(-50%);font-style:normal}
@media(pointer:coarse){input[type=range].z,.z0{--tw:28px}}`;
  document.head.append(css);

  const mark = r => {
    const lo = +r.min, hi = +r.max, on = r.min !== '' && lo < 0 && hi > 0;
    r.classList.toggle('z', on);
    if (!r._z) {
      if (!on) return;
      r._z = document.createElement('span');
      r._z.className = 'z0'; r._z.setAttribute('aria-hidden', 'true'); r._z.innerHTML = '<i>0</i>';
      r.after(r._z);
      new MutationObserver(() => mark(r)).observe(r, { attributes: true, attributeFilter: ['min', 'max'] });
    }
    r._z.style.display = on ? '' : 'none';
    if (on) for (const e of [r, r._z]) e.style.setProperty('--fz', -lo / (hi - lo));
  };
  window.zeroMarks = (root = document) => root.querySelectorAll('input[type=range]').forEach(mark);
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', () => zeroMarks()); else zeroMarks();

  /* the pull: only while dragging, and not until the thumb has been away from zero */
  const off = r => { const t = matchMedia('(pointer:coarse)').matches ? 28 : 22; return Math.abs(r.value) / (r.max - r.min) * (r.clientWidth - t); };
  const near = 6;
  let held = null, armed = false;
  addEventListener('pointerdown', e => { held = e.target.classList && e.target.classList.contains('z') ? e.target : null; armed = !!held && off(held) > near; }, true);
  addEventListener('keydown', () => { held = null; }, true);
  addEventListener('input', e => {
    if (e.target !== held) return;
    const d = off(held);
    if (armed && d <= near) held.value = 0; else if (d > near * 3) armed = true;
  }, true);
}

/* a page that opens on its game shows no Investigate on the way there: see sheets.js, which puts How to play in its place */
{
  const css = document.createElement('style'); css.textContent = '.sim:has(.gt>button+button[aria-pressed=true]) .inv:not(.is-how){display:none}.g-first .inv{visibility:hidden}'; document.head.append(css);
  let game = location.hash === '#game'; try { game = game || location.hash !== '#simulation' && localStorage.getItem('side') === 'games'; } catch (e) {}
  if (game) { const all = document.documentElement.classList; all.add('g-first'); addEventListener('DOMContentLoaded', () => all.remove('g-first')); }
}
