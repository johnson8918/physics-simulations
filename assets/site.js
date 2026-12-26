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
  const same = SIMULATIONS.filter(s => file(s.page) === here);
  const now = same.find(s => s.course === params.get('course')) || same[0];
  /* an old link that asks for the other course, where that course has its own page of the same name */
  const want = params.get('course'), twin = now && want && want !== now.course && SIMULATIONS.find(s => s.course === want && s.page.split('/').pop() === now.page.split('/').pop());
  if (twin) return location.replace(root + twin.page);
  const course = now ? now.course : /\/sph3u\//.test(here) ? 'SPH3U' : 'SPH4U';
  const mine = SIMULATIONS.filter(s => s.course === course && (!s.draft || s === now));
  const asked = +params.get('ch');
  const chapter = now && (now.chapters.includes(asked) ? asked : now.chapters[0]);
  const inChapter = c => mine.filter(s => s.chapters.includes(c));
  const link = (s, c) => root + simLink(s, c);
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
.cr{width:276px;height:42px;margin:0;padding:0 8px;display:flex;align-items:center;gap:8px;border:0;border-radius:10px;background:none;color:#e9eef6;font:600 15px/1.3 "Hanken Grotesk",system-ui,sans-serif;text-align:left;text-decoration:none;cursor:pointer}
.cr i{flex:none;width:22px;font-style:normal;font-weight:800;color:#8fa0bd;text-align:right;font-variant-numeric:tabular-nums}
.cr span{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cr b{flex:none;width:28px;padding:1px 0;border-radius:99px;background:#1f2a44;color:#c4cee0;font-size:13px;font-weight:700;text-align:center;font-variant-numeric:tabular-nums}
.cr:hover,.cb.x:hover{background:#1f2a44}
.cr.on{background:#1f2a44;box-shadow:inset 4px 0 #ffd60a}
.cr.on i{color:#ffd60a}.cr.on b{background:#33405f;color:#fff}
.cl{color:#e9eef6;background:#0b1020;border:0;margin:0;padding:0;overflow:hidden}
.cl nav{overflow-y:auto;overscroll-behavior:contain;padding:0 0 12px 12px;scrollbar-width:thin;scrollbar-color:#33405c transparent}
.cs :focus-visible,.cs>:focus-visible,.cb:focus-visible,.cl :focus-visible{outline:3px solid #22b8f0;outline-offset:-3px}
@media(min-width:1000px){.cl .cb{display:none}.cl .navbar{height:68px;padding:12px;align-items:flex-start}}
@media(max-width:999px){.navbar{padding:0 8px;gap:6px}.cb{width:94px;gap:6px}.cs{width:140px;height:44px}.cs>*{height:36px;font-size:14.5px}.cr{width:calc(100% - 12px)}}
.cl:modal{position:fixed;inset:0 auto 0 0;max-width:none;max-height:none;height:100vh;height:100dvh;box-shadow:0 0 40px rgba(0,0,0,.5);animation:cl-in .18s ease-out}
@media(max-width:999px){.cl[open]{width:min(330px,92vw)}}
.cl::backdrop{background:rgba(5,8,16,.55)}
@keyframes cl-in{from{transform:translateX(-100%)}}
@media(prefers-reduced-motion:reduce){.cl:modal{animation:none}}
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
/* the simulations of the chosen chapter have a place of their own, so the chapter rows never move */
.cl-sims{overflow-y:auto;overscroll-behavior:contain;background:#131b2d;padding:8px 12px 14px;scrollbar-width:thin;scrollbar-color:#33405c transparent}
.cl-sims h2{margin:0;padding:6px 10px 8px;color:#a9b5c9;font:600 14.5px/1.35 "Hanken Grotesk",system-ui,sans-serif}
.cl-sims a{display:block;padding:10px;border-radius:9px;color:#e9eef6;font:600 14.5px/1.3 "Hanken Grotesk",system-ui,sans-serif;text-decoration:none}
.cl-sims a:hover{background:#1f2a44}
.cl-sims a[aria-current]{background:#e9eef6;color:#0f1520}
.cl-x{display:none}
html{scrollbar-gutter:stable}
.notabs .sb-tab,.notabs .sb-list{display:none}
@media(max-width:880px){.notabs .sb-top{margin-bottom:0}}@media(min-width:881px){.notabs .sb-top{margin-bottom:14px}}
@media(min-width:1000px){
.sb-top{height:72px;padding:0 12px;gap:20px}
.sb-top .cb{display:none}
.sb-home{margin-left:0}
.sim,.sb-row,.sb-end,footer{padding-left:max(20px,calc(46px - (100vw - 1280px)/2))}
.cl:modal{width:640px;grid-template:68px minmax(0,1fr)/300px 340px}
.cl[open]{display:grid}
.cl-sims{grid-column:2;grid-row:1/3;padding-top:12px}
.cl-sims h2{min-height:48px;margin-right:52px;display:flex;align-items:center}
.cl-x{display:grid;place-items:center;position:absolute;right:12px;top:12px;width:46px;height:48px;border:0;border-radius:12px;background:#1f2a44;color:#e9eef6;cursor:pointer}
.cl-x:hover{background:#33405f}}
/* the bar with the course switch stays while the page scrolls, and the picture stops just under it */
@media(min-width:1000px) and (min-height:600px){.sb-top{position:sticky;top:0;z-index:10}.sim>.stage,.left{top:86px}}
@media(max-width:999px){
.sb-tab,.sb-name{display:none}
.sb-list .sb-row{padding-left:10px;padding-right:10px}
.cl[open]{display:grid;grid-template:60px minmax(0,1fr) 34%/minmax(0,1fr)}
.cl-sims{border-top:1px solid #33405c}}
@media(max-width:880px){.sb-list{margin-bottom:0}}
@media(max-width:960px) and (max-height:500px) and (orientation:landscape){.sb-list{margin-bottom:10px}.sb-sims .sb-row{padding-top:4px;padding-bottom:4px}}
@media(max-width:999px){.sb-top .tg{margin-left:0}}
@media(max-width:619px){.sb-home{font-size:0;gap:0}.sb-top .tg{width:40px}.sb-top .tg span{position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden}}
@media(max-width:339px){.sb-home{display:none}.sb-top .tg{margin-left:auto}}
@media print{.sb,.sb-end,.cl{display:none!important}}`;
  document.head.append(css);

  /* remembered until the tab is closed: where a list was scrolled to */
  const keep = (k, v) => { try { return v === undefined ? sessionStorage.getItem(k) : sessionStorage.setItem(k, v); } catch (e) { return null; } };
  const cur = on => on ? ' aria-current="true"' : '';
  const bar = document.createElement('div');
  bar.className = 'sb';
  bar.innerHTML = `
<div class="navbar sb-top"><button class="cb" type="button" aria-haspopup="dialog"><svg width="16" height="14" aria-hidden="true"><path d="M1 2h14M1 7h14M1 12h14" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>Chapters</button>
  <nav class="cs" aria-label="Course">${Object.keys(CHAPTERS).map(c => `<a href="${root}index.html#${c.toLowerCase()}"${cur(c === course)}>${c}</a>`).join('')}</nav>
  <a class="sb-home" href="${root}index.html#${course.toLowerCase()}" aria-label="Physics simulations, all chapters"><img src="${root}assets/icon.svg" alt="" width="30" height="30">Physics simulations</a>
  ${chapter ? `<span class="sb-name">Chapter ${chapter}${(CHAPTERS[course] || {})[chapter] ? ' · ' + esc(CHAPTERS[course][chapter]) : ''}</span>` : ''}
  <button type="button" class="tg"><svg width="16" height="14" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 1h14v12H1zM6 1v12"/><path d="M1 1h14v12H1z"/></svg><span class="s0">Hide tabs</span><span class="s1">Show tabs</span></button>
</div>
<div class="sb-list"><nav class="sb-sims" aria-label="Simulations in this chapter"><div class="sb-row sb-scroll">${chapter ? inChapter(chapter).map(s => `<a href="${link(s, chapter)}"${s === now ? ' aria-current="page"' : ''}>${esc(s.short || s.title)}</a>`).join('') : ''}</div></nav></div>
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
    if (a) { const x = a.offsetLeft - row.offsetLeft, end = x + a.offsetWidth; if (x - 10 < row.scrollLeft) row.scrollLeft = x - 10; else if (end + 50 > row.scrollLeft + row.clientWidth) row.scrollLeft = end + 50 - row.clientWidth; }
    row.addEventListener('scroll', () => keep(key, row.scrollLeft), { passive: true });
    /* fade the right edge while there is more to scroll to */
    const fade = () => row.classList.toggle('more', row.scrollLeft + row.clientWidth < row.scrollWidth - 4);
    row.addEventListener('scroll', fade, { passive: true });
    addEventListener('resize', fade);
    fade();
  }

  /* the list of chapters: choosing one shows its simulations beside the list (under it on a phone) */
  const list = document.createElement('dialog');
  list.className = 'cl';
  list.setAttribute('aria-label', 'Chapters');
  const fill = (c, open) => {
    const all = SIMULATIONS.filter(s => s.course === c && !s.draft), names = CHAPTERS[c] || {}, sims = all.filter(s => s.chapters.includes(open));
    if (!list.firstChild) {
      list.innerHTML = `<div class="navbar"><button type="button" class="cb x"><svg width="14" height="14" aria-hidden="true"><path d="M2 2l10 10M12 2L2 12" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>Close</button><div class="cs" role="group" aria-label="Course"></div></div><nav aria-label="Chapters"></nav><div class="cl-sims" aria-live="polite"></div><button type="button" class="cl-x" aria-label="Close"><svg width="14" height="14" aria-hidden="true"><path d="M2 2l10 10M12 2L2 12" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg></button>`;
      list.querySelector('nav').addEventListener('scroll', e => keep('chapters', e.target.scrollTop), { passive: true });
    }
    list.querySelector('.cs').innerHTML = Object.keys(CHAPTERS).map(k => `<button type="button" data-c="${k}" aria-pressed="${k === c}">${k}</button>`).join('');
    list.querySelector('nav').innerHTML = `<a class="cr" href="${root}index.html#${c.toLowerCase()}"><i></i><span>All chapters</span><b>${all.length}</b></a>` + [...new Set(all.flatMap(s => s.chapters))].sort((a, b) => a - b).map(n =>
      `<button type="button" class="cr${n === open ? ' on' : ''}" data-n="${n}" aria-pressed="${n === open}"><i>${n}</i><span>${esc(names[n] || 'Chapter ' + n)}</span><b>${all.filter(s => s.chapters.includes(n)).length}</b></button>`).join('');
    list.querySelector('.cl-sims').innerHTML = (open ? `<h2>Chapter ${open} · ${esc(names[open] || '')}</h2>` : `<h2>Choose a chapter to see its simulations.</h2>`) + sims.map(s => `<a href="${link(s, open)}"${s === now && open === chapter ? ' aria-current="page"' : ''}>${esc(s.title)}</a>`).join('');
    list.course = c;
  };
  for (const b of bar.querySelectorAll('.cb,.sb-tab')) b.onclick = () => {
    fill(course, chapter);
    list.showModal();
    const nav = list.querySelector('nav'), on = list.querySelector('.on');
    nav.scrollTop = +keep('chapters') || 0;
    if (on) { on.focus({ preventScroll: true }); const y = on.offsetTop - nav.offsetTop; if (y < nav.scrollTop) nav.scrollTop = y; else if (y + 42 > nav.scrollTop + nav.clientHeight) nav.scrollTop = y + 42 - nav.clientHeight; }
  };
  list.onclick = e => {
    const b = e.target.closest('button'), here = e.target.closest('a[aria-current]');
    if (here) { e.preventDefault(); list.close(); }
    else if (e.target === list || b && b.matches('.cb,.cl-x')) list.close();
    else if (b && b.dataset.c) { if (b.dataset.c !== list.course) fill(b.dataset.c, b.dataset.c === course ? chapter : 0); list.querySelector(`[data-c="${b.dataset.c}"]`).focus({ preventScroll: true }); }
    else if (b) { fill(list.course, +b.dataset.n); list.querySelector(`[data-n="${b.dataset.n}"]`).focus({ preventScroll: true }); }
  };
  /* back button: the page can return with the list still open */
  addEventListener('pagehide', () => list.open && list.close());
  bar.after(list);

  addEventListener('DOMContentLoaded', () => {
    const i = mine.indexOf(now);
    if (i < 0) return;
    /* the coursebook sections, over the title; this course first when it is in both */
    const panel = document.querySelector('.panel');
    if (panel) {
      const tags = document.createElement('div');
      tags.className = 'sim-tags';
      tags.innerHTML = [now, ...same.filter(s => s !== now && !s.draft)].map(s => `<span>${esc(simTag(s))}</span>`).join('');
      panel.prepend(tags);
    }
    const end = document.createElement('nav');
    end.className = 'sb-end';
    end.setAttribute('aria-label', 'More simulations');
    end.innerHTML = (mine[i - 1] ? `<a href="${link(mine[i - 1])}">← ${esc(mine[i - 1].title)}</a>` : '') + (mine[i + 1] ? `<a class="next" href="${link(mine[i + 1])}">${esc(mine[i + 1].title)} →</a>` : '');
    if (end.innerHTML) document.body.append(end);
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
  window.phoneFit = (w, rDesk, rPhone, maxH) => {
    const free = Math.min(maxH || 1e4, Math.round(w * (w < 600 ? rPhone : rDesk)));
    if (innerWidth > 880 && !side.matches) return { k: 1, h: free };
    const screen = probe.offsetHeight || innerHeight;
    const cap = Math.round(side.matches ? screen - 16 : Math.max(screen * .55, 270));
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
  x.setTransform(d / k, 0, 0, d / k, 0, 0); x.clearRect(0, 0, W, H);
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
  I: { dir: 1, cap: 'Conventional current: + to −', say: '<b>Conventional current:</b> the direction used in circuit problems and with the right hand.' },
  e: { dir: -1, cap: 'Electron flow: − to +', say: '<b>Electron flow:</b> what really moves in a wire. For hand rules, use the left hand.' },
  p: { dir: 1, cap: 'Imagined positive charges: + to −', say: '<b>Positive charge flow:</b> imagined positive charges, moving the same way as conventional current. Real protons stay in the nuclei.' },
};
/* Fills <div class="ctl flow" id="flow"> with the three buttons and calls back with 'I', 'e' or 'p'. */
window.flowControl = (box, change) => {
  box.innerHTML = '<label>What moves in the wires</label><div class="seg" role="group" aria-label="What moves in the wires">' +
    '<button data-v="I" aria-pressed="true">Conventional</button><button data-v="e" aria-pressed="false">Electrons</button>' +
    '<button data-v="p" aria-pressed="false" aria-label="Positive charges, imagined">Positive</button></div><p class="note"></p>';
  const all = [...box.querySelectorAll('button')], say = box.querySelector('p');
  const pick = v => { for (const b of all) b.setAttribute('aria-pressed', b.dataset.v === v); say.innerHTML = FLOW[v].say; change(v); };
  for (const b of all) b.onclick = () => pick(b.dataset.v);
  pick('I');
};

/* Student note: a sentence that doesn't fit on the line starts on a new one. */
document.addEventListener('DOMContentLoaded', () => {
  for (const line of document.querySelectorAll('.inv p > span'))
    line.innerHTML = line.innerHTML.split(/(?<=[.?!])\s+(?=[A-Z])/).map(s => '<span class="s">' + s + '</span>').join(' ');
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
