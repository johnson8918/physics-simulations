/* Draws the bar at the top of every simulation page (course switch, chapters and the
   simulations in this chapter) and the previous / next links at the bottom.
   It reads the list in catalogue.js, so there is nothing to edit here to add a page. */
(() => {
  const root = new URL('..', document.currentScript.src).href;
  const file = p => decodeURIComponent(new URL(p, root).pathname).replace(/\.html$/, '');
  const here = file(location.href);
  const now = SIMULATIONS.find(s => file(s.page) === here);
  const course = now ? now.course : /\/sph3u\//.test(here) ? 'SPH3U' : 'SPH4U';
  const mine = SIMULATIONS.filter(s => s.course === course && (!s.draft || s === now));
  const chapters = [...new Set(mine.flatMap(s => s.chapters))].sort((a, b) => a - b);
  const asked = +new URLSearchParams(location.search).get('ch');
  const chapter = now && (now.chapters.includes(asked) ? asked : now.chapters[0]);
  const inChapter = c => mine.filter(s => s.chapters.includes(c));
  const link = (s, c) => root + s.page + (s.chapters.length > 1 && c !== s.chapters[0] ? '?ch=' + c : '');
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
.sb-ch{gap:4px;border-top:1px solid #1f2a42}
.sb-ch a{padding:0 12px;color:#a9b5c9;border-bottom:3px solid transparent}
.sb-ch a:hover{color:#fff}
.sb-ch a[aria-current]{color:#fff;border-bottom-color:#ffd60a}
.sb-sims{background:#131b2d}
.sb-sims .sb-row{padding-top:8px;padding-bottom:8px}
.sb-sims a{gap:7px;padding:0 12px;font-size:14.5px;border-radius:999px;border:1px solid #33405c}
.sb-sims a:hover{border-color:#a9b5c9}
.sb-sims a[aria-current]{background:#e9eef6;color:#0f1520;border-color:#e9eef6}
.sb-sims span{font-size:13px;font-weight:700;opacity:.75;font-variant-numeric:tabular-nums}
.sb-end{max-width:1280px;margin:0 auto;padding:0 20px 40px;display:flex;flex-wrap:wrap;justify-content:space-between;gap:12px;font:600 15px/1.3 "Hanken Grotesk",system-ui,sans-serif}
.sb-end a{color:inherit;text-decoration:none;border:1px solid currentColor;border-radius:12px;padding:10px 16px;min-height:44px}
.sb-end .next{margin-left:auto;text-align:right}
@media(max-width:520px){.sb-row{padding-left:16px;padding-right:16px}.sb-home{font-size:16px}.sb-course a{padding:0 11px}}
@media print{.sb,.sb-end{display:none}}`;
  document.head.append(css);

  const cur = on => on ? ' aria-current="true"' : '';
  const bar = document.createElement('div');
  bar.className = 'sb';
  bar.innerHTML = `
<div class="sb-row sb-top">
  <a class="sb-home" href="${root}index.html#${course.toLowerCase()}"><img src="${root}assets/icon.svg" alt="">Physics simulations</a>
  <nav class="sb-course" aria-label="Course">${Object.keys(CHAPTERS).map(c => `<a href="${root}index.html#${c.toLowerCase()}"${cur(c === course)}>${c}</a>`).join('')}</nav>
</div>
<nav class="sb-row sb-scroll sb-ch" aria-label="Chapters">${chapters.map(c => `<a href="${link(inChapter(c)[0], c)}"${cur(c === chapter)} title="${esc((CHAPTERS[course] || {})[c] || '')}">${c === chapter ? 'Chapter ' + c + ((CHAPTERS[course] || {})[c] ? ' · ' + esc(CHAPTERS[course][c]) : '') : 'Ch ' + c}</a>`).join('')}</nav>
${chapter ? `<nav class="sb-sims" aria-label="Simulations in this chapter"><div class="sb-row sb-scroll">${inChapter(chapter).map(s => `<a href="${link(s, chapter)}"${s === now ? ' aria-current="page"' : ''}>${s.section ? `<span>${esc(s.section)}</span>` : ''}${esc(s.short || s.title)}</a>`).join('')}</div></nav>` : ''}`;
  document.body.prepend(bar);
  for (const row of bar.querySelectorAll('.sb-scroll')) {
    const a = row.querySelector('[aria-current]');
    if (a) row.scrollLeft = a.offsetLeft - row.offsetLeft - 40;
    /* fade the right edge while there is more to scroll to */
    const fade = () => row.classList.toggle('more', row.scrollLeft + row.clientWidth < row.scrollWidth - 4);
    row.addEventListener('scroll', fade, { passive: true });
    addEventListener('resize', fade);
    fade();
  }

  addEventListener('DOMContentLoaded', () => {
    const i = mine.indexOf(now);
    if (i < 0) return;
    const end = document.createElement('nav');
    end.className = 'sb-end';
    end.setAttribute('aria-label', 'More simulations');
    end.innerHTML = (mine[i - 1] ? `<a href="${root + mine[i - 1].page}">← ${esc(mine[i - 1].title)}</a>` : '') + (mine[i + 1] ? `<a class="next" href="${root + mine[i + 1].page}">${esc(mine[i + 1].title)} →</a>` : '');
    if (end.innerHTML) document.body.append(end);
  });
})();

/* Student note: a sentence that doesn't fit on the line starts on a new one. */
document.addEventListener('DOMContentLoaded', () => {
  for (const line of document.querySelectorAll('.inv p > span'))
    line.innerHTML = line.innerHTML.split(/(?<=[.?!])\s+(?=[A-Z])/).map(s => '<span class="s">' + s + '</span>').join(' ');
});
