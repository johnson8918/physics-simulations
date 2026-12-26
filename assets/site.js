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
.sb-top{justify-content:space-between;flex-wrap:wrap;padding-top:12px;padding-bottom:12px}
.sb-home{display:flex;align-items:center;gap:10px;font-size:18px;font-weight:800;min-height:44px}
.sb-home img{width:30px;height:30px;display:block}
.sb-course{display:flex;background:#1a2338;border-radius:12px;padding:4px;gap:4px}
.sb-course a{min-height:38px;padding:0 16px;display:flex;align-items:center;border-radius:9px;font-weight:700}
.sb-course a[aria-current]{background:#ffd60a;color:#0f1520}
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
/* the tab: at the left edge of a wide window, at the start of the row on a narrow one */
.sb-list{display:flex}
.sb-tab{flex:none;display:flex;align-items:center;gap:8px;min-height:42px;margin:8px 0;padding:0 14px 0 12px;border:0;border-radius:0 12px 12px 0;background:#ffd60a;color:#0f1520;font:700 14.5px/1.3 "Hanken Grotesk",system-ui,sans-serif;cursor:pointer}
.sb-tab:hover{background:#ffe14d}
.sb-tab svg{flex:none}
.sb-tab:focus-visible,.cl :focus-visible{outline:3px solid #22b8f0;outline-offset:2px}
.sb-list .sb-sims{flex:1;min-width:0}
.sb-name{flex:none;margin-right:8px;color:#a9b5c9;font-size:14.5px}
@media(min-width:1100px){
.sb-tab{position:fixed;z-index:20;left:0;top:50%;transform:translateY(-50%);writing-mode:vertical-rl;margin:0;padding:14px 0;width:34px;justify-content:center;box-shadow:0 4px 16px rgba(5,10,20,.3)}
.sim,.sb-row,.sb-end,footer{padding-left:max(20px,calc(46px - (100vw - 1280px)/2))}}
@media(max-width:1099px){.sb-name{display:none}.sb-list{background:#131b2d}.sb-list .sb-row{padding-left:10px}}
/* the list of chapters, over the page */
.cl{position:fixed;inset:0 auto 0 0;margin:0;width:min(330px,88vw);height:100vh;height:100dvh;max-width:none;max-height:none;border:0;padding:12px;background:#0b1020;color:#e9eef6;font:600 15px/1.3 "Hanken Grotesk",system-ui,sans-serif;overflow-y:auto;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:#33405c transparent;box-shadow:0 0 40px rgba(0,0,0,.5)}
.cl[open]{animation:cl-in .18s ease-out}
@keyframes cl-in{from{transform:translateX(-100%)}}
.cl::backdrop{background:rgba(5,8,16,.55)}
.cl *{box-sizing:border-box}
.cl a,.cl button{color:inherit;font:inherit;text-decoration:none;cursor:pointer}
.cl-top{display:flex;gap:8px;position:sticky;top:-12px;z-index:1;margin:-12px -12px 0;padding:12px 12px 8px;background:#0b1020}
.cl-course{flex:1;display:flex;gap:4px;padding:4px;background:#1a2338;border-radius:12px}
.cl-course button{flex:1;min-height:38px;border:0;border-radius:9px;background:none;font-weight:700}
.cl-course button[aria-pressed=true]{background:#ffd60a;color:#0f1520}
.cl-x{width:46px;border:0;border-radius:12px;background:#1a2338;display:grid;place-items:center}
.cl-x:hover,.cl-row:hover{background:#1f2a44}
.cl-row{width:100%;display:flex;align-items:center;gap:10px;min-height:42px;padding:4px 10px;border:0;border-radius:10px;background:none;text-align:left}
.cl-row i{flex:none;width:22px;font-style:normal;font-weight:800;color:#8fa0bd;text-align:right;font-variant-numeric:tabular-nums}
.cl-row span{flex:1}
.cl-row b{flex:none;min-width:28px;padding:1px 7px;border-radius:99px;background:#1f2a44;color:#c4cee0;font-size:13px;font-weight:700;text-align:center;font-variant-numeric:tabular-nums}
.cl-row.on{background:#1f2a44;box-shadow:inset 4px 0 #ffd60a}
.cl-row.on i{color:#ffd60a}.cl-row.on b{background:#33405f;color:#fff}
.cl-sims{margin:2px 0 8px 31px;padding-left:10px;border-left:2px solid #2b3857;display:grid}
.cl-sims[hidden]{display:none}
.cl-sims a{padding:9px 10px;border-radius:9px;color:#c4cee0;font-size:14.5px}
.cl-sims a:hover{background:#1f2a44;color:#fff}
.cl-sims a[aria-current]{background:#e9eef6;color:#0f1520}
@media(prefers-reduced-motion:reduce){.cl[open]{animation:none}}
@media(max-width:880px){.sb{margin-bottom:0}}
@media(max-width:960px) and (max-height:500px) and (orientation:landscape){.sb{margin-bottom:10px}.sb-top{padding-top:2px;padding-bottom:2px}.sb-sims .sb-row{padding-top:4px;padding-bottom:4px}.sb-tab{margin:4px 0}}
@media(max-width:520px){.sb-row{padding-left:16px;padding-right:16px}.sb-home{font-size:16px}.sb-course a{padding:0 11px}}
@media(max-width:389px){.sb-row{padding-left:12px;padding-right:12px;gap:6px}.sb-home{font-size:15px;gap:7px}.sb-home img{width:26px;height:26px}.sb-course{padding:3px;gap:2px}.sb-course a{padding:0 8px;font-size:14px}}
@media print{.sb,.sb-end,.cl{display:none}}`;
  document.head.append(css);

  const cur = on => on ? ' aria-current="true"' : '';
  const bar = document.createElement('div');
  bar.className = 'sb';
  bar.innerHTML = `
<div class="sb-row sb-top">
  <a class="sb-home" href="${root}index.html#${course.toLowerCase()}"><img src="${root}assets/icon.svg" alt="">Physics simulations</a>
  <nav class="sb-course" aria-label="Course">${Object.keys(CHAPTERS).map(c => `<a href="${root}index.html#${c.toLowerCase()}"${cur(c === course)}>${c}</a>`).join('')}</nav>
</div>
<div class="sb-list"><button class="sb-tab" type="button" aria-haspopup="dialog"><svg width="16" height="14" aria-hidden="true"><path d="M1 2h14M1 7h14M1 12h14" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>Chapters</button>
<nav class="sb-sims" aria-label="Simulations in this chapter"><div class="sb-row sb-scroll">${chapter ? `<span class="sb-name">Chapter ${chapter}${(CHAPTERS[course] || {})[chapter] ? ' · ' + esc(CHAPTERS[course][chapter]) : ''}</span>` + inChapter(chapter).map(s => `<a href="${link(s, chapter)}"${s === now ? ' aria-current="page"' : ''}>${esc(s.short || s.title)}</a>`).join('') : ''}</div></nav></div>`;
  document.body.prepend(bar);
  for (const row of bar.querySelectorAll('.sb-scroll')) {
    const a = row.querySelector('[aria-current]');
    if (a) row.scrollLeft = a.offsetLeft - row.offsetLeft - (innerWidth < 1100 ? 10 : 40);
    /* fade the right edge while there is more to scroll to */
    const fade = () => row.classList.toggle('more', row.scrollLeft + row.clientWidth < row.scrollWidth - 4);
    row.addEventListener('scroll', fade, { passive: true });
    addEventListener('resize', fade);
    fade();
  }

  /* the list of chapters: a chapter opens to show its simulations, starting with this one */
  const list = document.createElement('dialog');
  list.className = 'cl';
  list.setAttribute('aria-label', 'Chapters');
  const fill = (c, open) => {
    const all = SIMULATIONS.filter(s => s.course === c && !s.draft), names = CHAPTERS[c] || {};
    list.innerHTML = `<div class="cl-top"><div class="cl-course" role="group" aria-label="Course">${Object.keys(CHAPTERS).map(k => `<button type="button" data-c="${k}" aria-pressed="${k === c}">${k}</button>`).join('')}</div>
<button type="button" class="cl-x" aria-label="Close"><svg width="16" height="16" aria-hidden="true"><path d="M2 2l12 12M14 2L2 14" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg></button></div>
<nav aria-label="${c} chapters"><a class="cl-row" href="${root}index.html#${c.toLowerCase()}"><i></i><span>All chapters</span><b>${all.length}</b></a>${[...new Set(all.flatMap(s => s.chapters))].sort((a, b) => a - b).map(n => {
      const sims = all.filter(s => s.chapters.includes(n));
      return `<button type="button" class="cl-row${c === course && n === chapter ? ' on' : ''}" data-n="${n}" aria-expanded="${n === open}"><i>${n}</i><span>${esc(names[n] || 'Chapter ' + n)}</span><b>${sims.length}</b></button>
<div class="cl-sims"${n === open ? '' : ' hidden'}>${sims.map(s => `<a href="${link(s, n)}"${s === now && n === chapter ? ' aria-current="page"' : ''}>${esc(s.title)}</a>`).join('')}</div>`;
    }).join('')}</nav>`;
  };
  bar.querySelector('.sb-tab').onclick = () => {
    fill(course, chapter);
    list.showModal();
    const on = list.querySelector('.on');
    if (on) { on.focus({ preventScroll: true }); const sims = on.nextElementSibling, end = sims.offsetTop + sims.offsetHeight; if (end > list.clientHeight) list.scrollTop = Math.min(on.offsetTop - 80, end - list.clientHeight + 20); }
  };
  list.onclick = e => {
    const b = e.target.closest('button');
    if (e.target === list || b && b.className === 'cl-x' || e.target.closest('[aria-current]')) { list.close(); if (b || e.target === list) return; e.preventDefault(); }
    else if (b && b.dataset.c) { fill(b.dataset.c, b.dataset.c === course ? chapter : 0); list.querySelector(`[data-c="${b.dataset.c}"]`).focus(); }
    else if (b && b.dataset.n) {
      const was = b.getAttribute('aria-expanded') === 'true';
      for (const o of list.querySelectorAll('[data-n]')) { const now = o === b && !was; o.setAttribute('aria-expanded', now); o.nextElementSibling.hidden = !now; }
      b.scrollIntoView({ block: 'nearest' });
    }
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
