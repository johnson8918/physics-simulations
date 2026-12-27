/* The Share button in the bar over the picture, between Expand and Full screen, on every page (Johnson, Dec 27: "a share button next to the expand and full screen ... for students to share their high scores").
   It shares the tab that is open, in a few short lines that are the same for every game (his ask, Dec 27: "shorter and simpler ... very generalized"):
     Pizza Delivery               Pizza Delivery             Banked curves               Pulses and superposition
       • Beat all stages          Can you get 3 stars?       Try this simulation         Try the quiz
       • Best time left: 6 s      (no star yet)
       • 3 of 3 stars
     Can you beat it?
   and then the address, which opens that side of the page:
     .../banked-curve.html#game   .../banked-curve.html#simulation   .../pulses.html#quiz   .../pulses.html (a page with one side only)
   The address decides the side for that visit, whatever the visitor's own mode is, and changes nothing that they have saved. Nothing else is ever put in it.
   The panel: Copy, Google Classroom, WhatsApp, Email, and More apps where the device has its own list (that is the way to Instagram, WeChat and the rest on a phone).
   A button is there only for an app that takes a link from a website. Nothing is loaded from outside, nothing is sent to us, and nothing is saved.
   The names come from catalogue.js and the results from what stars.js has saved, so a new game or a new name needs nothing here. Only a game that
   keeps a best number has its words in BEST. */
window.Share = (() => {
  const page = location.pathname.split('/').pop().replace(/\.html$/, ''), D = document;
  const BEST = { 'motion-graphs': ['Best match: ', '%'], 'banked-curve': ['Best time left: ', ' s'] };

  /* the results in this game, from what stars.js has saved: a line for each, the stars last. null before the first star */
  const score = n => {
    const S = window.Stars, stars = S && (S.HAS.game.includes(n) || S.HAS.quiz.includes(n)) ? S.stars(n) : 0; if (!stars) return null;
    const q = S.data[n] || {}, r = S.RULES[n] || {}, from = r.from || 0, k = r.n ? Object.keys(q.l || {}).filter(i => i > from && i <= from + r.n && q.l[i]).length : q.w | 0;
    return { stars, list: [k && (r.n ? `Beat ${k === r.n ? 'all' : `${k} of ${r.n}`} stages` : k === 1 ? '1 win' : k + ' wins'), BEST[n] && q.b && BEST[n][0] + q.b + BEST[n][1], `${stars} of 3 stars`].filter(Boolean) };
  };

  /* what is shared now: which side, the words, the address and the subject of an email */
  const hasGame = () => typeof SIMULATIONS !== 'undefined' && SIMULATIONS.some(e => e.play && e.page.split('/').pop() === page + '.html');
  const now = () => {
    const s = typeof SIMULATIONS === 'undefined' ? [] : SIMULATIONS.filter(e => e.page.split('/').pop() === page + '.html'), folder = location.pathname.split('/').slice(-2)[0], same = s.filter(e => e.page.startsWith(folder + '/'));
    const asked = new URLSearchParams(location.search).get('course'), e = same.find(z => z.course === asked) || same[0] || { title: D.title.split(' · ')[0] };
    const gt = D.querySelector('.gt'), b = gt && gt.querySelectorAll('button')[1], quizOn = !!D.querySelector('.vw .qz-in.on'), tab = !!e.play && !!b;
    const side = quizOn ? 'quiz' : tab && b.getAttribute('aria-pressed') === 'true' ? 'game' : 'simulation', kind = side === 'game' && gt.dataset.kind === 'challenge' ? 'challenge' : side;
    /* the page's own clean address. The course is named only where one page serves both */
    const url = location.origin + location.pathname + (same.length > 1 && e !== same[0] ? '?course=' + e.course : '') + (side === 'quiz' ? '#quiz' : tab ? '#' + side : '');
    const name = side === 'game' ? e.play : e.title, z = side === 'game' && score(page) || { stars: 0, list: [] };
    const say = side === 'quiz' ? 'Try the quiz' : side === 'simulation' ? 'Try this simulation' : z.stars ? 'Can you beat it?' : 'Can you get 3 stars?';
    const text = [name, ...z.list.map(t => '  • ' + t), say].join('\n');
    return { side, kind, url, name, stars: z.stars, list: z.list, say, text, subject: z.stars ? name + (/[.!?]$/.test(name) ? ' ' : ': ') + 'Can you beat my score?' : name };
  };
  const to = m => ({
    classroom: 'https://classroom.google.com/share?url=' + encodeURIComponent(m.url),
    whatsapp: 'https://wa.me/?text=' + encodeURIComponent(m.text + '\n' + m.url),
    email: 'mailto:?subject=' + encodeURIComponent(m.subject) + '&body=' + encodeURIComponent((m.text + '\n' + m.url).replace(/\n/g, '\r\n')),
  });

  /* an address that is changed by hand, or a second link opened in the same tab, goes to its side too */
  addEventListener('hashchange', () => {
    const h = location.hash, gt = D.querySelector('.gt'), z = D.querySelector('.vw .qz-in'), on = !!z && z.classList.contains('on'); if (!gt) return;
    if (h === '#quiz') { if (z && !on) z.click(); return; }
    const b = gt.querySelectorAll('button')[h === '#game' ? 1 : 0]; if (h !== '#simulation' && (h !== '#game' || !hasGame()) || !b) return;
    if (on || b.getAttribute('aria-pressed') !== 'true') b.click();
  });

  /* ---- the picture's clock. While the panel is open the picture goes on being drawn, but always at the same moment, so a game that is running waits. The sounds wait too */
  let held = false, off = 0, at = null, back = false; const frame = window.requestAnimationFrame.bind(window), quiet = {};
  window.requestAnimationFrame = fn => frame(t => { if (held) { if (at === null) at = t; } else { if (back) { off = t - at; back = false; } at = t - off; } fn(at); });
  const hold = v => {
    if (v === held) return; held = v; if (!v && at !== null) back = true;
    let s = null; try { s = Sfx; } catch (e) {} if (!s) return;
    for (const k of ['play', 'soon', 'hold']) if (typeof s[k] === 'function' || quiet[k]) { if (v) { quiet[k] = s[k]; s[k] = () => {}; } else { s[k] = quiet[k]; delete quiet[k]; } }
    if (v && s.cut) s.cut(0.05);
  };

  const svg = d => `<svg viewBox="0 0 22 22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
  const ICON = {
    share: 'M11 13.5V2.500M7 6l4-3.800L15 6M7 9.500H4.500v10h13v-10H15',
    copy: 'M8 7.500h10.500V20H8zM5 15H3.500V2.500H14V4', done: 'M4 11.500l4.800 5L18 6',
    classroom: 'M11 4L1.500 8.500 11 13l9.500-4.500zM5.500 10.800V16c3 2.600 8 2.600 11 0v-5.200M20.500 8.500V15',
    whatsapp: 'M11 3c5 0 8.800 3.200 8.800 7.400s-3.800 7.400-8.800 7.400c-1 0-2-.1-2.900-.4L3.500 19.500l1.200-3.900C3.100 14.300 2.200 12.500 2.200 10.400 2.200 6.200 6 3 11 3zM7.500 9h7M7.500 12h4.500',
    email: 'M2.500 5h17v12.500h-17zM3 5.800l8 6.400 8-6.400', more: 'M5 11h.01M11 11h.01M17 11h.01',
  };

  const go = () => {
    const bar = D.querySelector('.vw'), f = bar && bar.querySelector('.vw-f'), sim = D.querySelector('.sim'), stage = D.querySelector('.stage'); if (!f || !sim || !stage || bar.querySelector('.sh-b')) return;
    const css = D.createElement('style'); css.textContent = `
.vw .sh-b svg path{display:inline}.vw .sh-b[aria-expanded=true]{background:#33405f;color:#fff}
/* the word goes together with those of Expand and Full screen. The icon alone is as wide as a thumb needs */
.vw.b2 .sh-b.sh-b,.vw.t2 .sh-b.sh-b{padding:0!important;width:36px}.vw.b2 .sh-b>span,.vw.t2 .sh-b>span{display:none}
html.full .vw .sh-b{order:1;margin-left:auto;background:#1a2338;color:#e9eef6}html.full .vw .sh-b:hover{background:#33405f}html.full .vw .vw-c{margin-left:0}
@media(max-width:880px){.vw .sh-b.sh-b{padding:0!important;width:44px;margin-left:auto}.vw .sh-b>span{display:none}.vw .sh-b+.vw-f{margin-left:0}.vw:is(.b2,.t2) .sh-b.sh-b{width:38px}.vw:is(.b2,.t2) .sh-b::after{inset:-5px -3px}}
@media(max-width:960px) and (max-height:500px) and (orientation:landscape){.vw .sh-b.sh-b{margin-left:0}html.full .vw .sh-b.sh-b{margin-left:auto}}
.sh-p{position:fixed;z-index:70;box-sizing:border-box;width:348px;max-width:calc(100vw - 16px);padding:12px;border:1px solid var(--line,#dde2ea);border-radius:14px;background:var(--card,#fff);color:var(--ink,#0f1520);box-shadow:0 10px 30px rgba(5,10,20,.35);font:600 15px/1.35 "Hanken Grotesk",system-ui,sans-serif;text-align:left;overflow:auto;overscroll-behavior:contain}
.sh-p[hidden],.sh-p [hidden]{display:none!important}.sh-p h2{margin:0 0 7px;font-size:14px;line-height:1.2;font-weight:700;color:var(--mute,#5a6475)}.sh-p p{margin:0;text-wrap:pretty}.sh-p .sh-n{font-size:18px;line-height:1.25;font-weight:800}.sh-p ul{list-style:disc;margin:1px 0;padding:0 0 0 24px}.sh-p li{line-height:1.3}.sh-p li svg{width:14px;height:14px;vertical-align:-1.5px}
.sh-p .sh-u{margin:3px 0 10px;font-size:13px;color:var(--mute,#5a6475);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sh-g{display:grid;grid-template-columns:1fr 1fr;gap:6px}
.sh-g>*{box-sizing:border-box;display:flex;align-items:center;justify-content:center;gap:7px;min-height:44px;margin:0;padding:0 8px;border:1px solid var(--line,#dde2ea);border-radius:10px;background:transparent;color:inherit;font:700 14px/1.1 "Hanken Grotesk",system-ui,sans-serif;text-decoration:none;white-space:nowrap;cursor:pointer;touch-action:manipulation}
.sh-g>*:hover{border-color:currentColor}.sh-g svg{flex:none;width:18px;height:18px}.sh-g .sh-c{background:#ffd60a;border-color:#ffd60a;color:#0f1520;font-weight:800}.sh-g .sh-c:hover{background:#ffe98a}.sh-g .sh-1{grid-column:1/3}
.sh-p :focus-visible{outline:3px solid var(--cy,#22b8f0);outline-offset:1px}
.sh-p textarea{box-sizing:border-box;display:block;width:100%;height:92px;margin:8px 0 0;padding:8px;border:1px solid var(--line,#dde2ea);border-radius:10px;background:var(--bg,#f4f6fa);color:inherit;font:600 14px/1.35 "Hanken Grotesk",system-ui,sans-serif;resize:none}
@media(max-width:880px){.sh-p{padding:10px}.sh-p h2{margin-bottom:4px}.sh-p .sh-u{margin:1px 0 7px}}
@media print{.sh-b,.sh-p{display:none!important}}`; D.head.append(css);
    const b = D.createElement('button'), box = D.createElement('div'); b.type = 'button'; b.className = 'sh-b'; b.title = 'Share this page'; b.setAttribute('aria-label', 'Share'); b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-controls', 'sh-p');
    b.innerHTML = svg(ICON.share) + '<span>Share</span>'; f.before(b);
    box.className = 'sh-p'; box.id = 'sh-p'; box.hidden = true; box.setAttribute('role', 'dialog'); box.setAttribute('aria-labelledby', 'sh-t'); sim.append(box);
    if (window.BarFit) BarFit();

    let m = null, wait = 0;
    /* under the button. On a phone it lies over the picture, as wide as the picture, so that the controls stay free */
    const place = () => {
      if (box.hidden) return; const r = b.getBoundingClientRect(), v = bar.getBoundingClientRect(), s = stage.getBoundingClientRect(), W = innerWidth, slim = W <= 880;
      Object.assign(box.style, { width: '', maxHeight: '' }); if (slim) box.style.width = Math.min(420, Math.max(300, s.width - 12), W - 12) + 'px';
      const w = box.offsetWidth, y = Math.max(6, Math.min(Math.max(v.bottom, r.bottom) + 5, innerHeight - box.offsetHeight - 6));
      box.style.left = Math.max(6, Math.min(slim ? s.right - w - 6 : r.right - w, W - w - 6)) + 'px'; box.style.top = y + 'px'; box.style.maxHeight = innerHeight - y - 6 + 'px';
    };
    const close = focus => { if (box.hidden) return; clearTimeout(wait); box.hidden = true; b.setAttribute('aria-expanded', 'false'); hold(false); if (focus) b.focus({ preventScroll: true }); };
    /* neither way of copying works, or the device's list failed: the words, ready to select */
    const plain = t => { const a = box.querySelector('textarea'); a.value = t; a.hidden = false; box.querySelector('.sh-h').hidden = false; place(); a.focus({ preventScroll: true }); a.select(); };
    const copy = async (t, c) => {
      let ok = false; try { await navigator.clipboard.writeText(t); ok = true; } catch (e) {}
      if (!ok) { const a = D.createElement('textarea'); a.value = t; a.readOnly = true; a.style.cssText = 'position:fixed;top:0;left:0;opacity:0'; box.append(a); a.select(); try { ok = D.execCommand('copy'); } catch (e) {} a.remove(); if (ok) c.focus({ preventScroll: true }); }
      if (!ok) return plain(t); if (box.hidden) return;
      c.innerHTML = svg(ICON.done) + '<span>Copied</span>'; box.querySelector('[role=status]').textContent = 'Copied'; clearTimeout(wait);
      wait = setTimeout(() => { c.innerHTML = c.was; box.querySelector('[role=status]').textContent = ''; }, 2000);
    };
    const open = () => {
      m = now(); const a = to(m), link = (k, href, t) => `<a class="sh-${k}" href="${href.replace(/&/g, '&amp;').replace(/"/g, '&quot;')}"${k === 'email' ? '' : ' target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer"'}>${svg(ICON[k])}<span>${t}</span></a>`;
      box.innerHTML = `<h2 id="sh-t">Share this ${m.kind}</h2><p class="sh-n"></p>${m.list.length ? `<ul>${m.list.map((t, i) => `<li>${t}${i === m.list.length - 1 ? ' ' + [1, 2, 3].map(i => `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1.8l2.5 5.3 5.8.8-4.2 4 1 5.8L10 14.9l-5.1 2.8 1-5.8-4.2-4 5.8-.8z" fill="${i <= m.stars ? '#ffc91f' : 'none'}" stroke="${i <= m.stars ? '#7a5600' : '#6b778a'}" stroke-width="1.5" stroke-linejoin="round"/></svg>`).join('') : ''}</li>`).join('')}</ul>` : ''}<p class="sh-x"></p><p class="sh-u"></p><div class="sh-g"><button type="button" class="sh-c sh-1">${svg(ICON.copy)}<span>${m.stars ? 'Copy score and link' : 'Copy link'}</span></button>${link('classroom', a.classroom, 'Google Classroom')}${link('whatsapp', a.whatsapp, 'WhatsApp')}${link('email', a.email, 'Email')}${navigator.share ? `<button type="button" class="sh-m">${svg(ICON.more)}<span>More apps</span></button>` : ''}</div><p class="sh-h" style="margin-top:8px" hidden>Select this and copy it:</p><textarea readonly aria-label="The words and the link to share" hidden></textarea><span role="status" style="position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)"></span>`;
      box.querySelector('.sh-n').textContent = m.name; box.querySelector('.sh-x').textContent = m.say; box.querySelector('.sh-u').textContent = m.url.replace(/^https?:\/\//, ''); box.querySelector('.sh-u').title = m.url;
      if (!navigator.share) box.querySelector('.sh-email').classList.add('sh-1'); else box.querySelector('.sh-m svg').setAttribute('stroke-width', '4');
      const c = box.querySelector('.sh-c'); c.was = c.innerHTML; c.onclick = () => copy(m.stars ? m.text + '\n' + m.url : m.url, c);
      const more = box.querySelector('.sh-m'); if (more) more.onclick = async () => { try { await navigator.share({ title: m.name, text: m.text, url: m.url }); close(); } catch (e) { if (e && e.name !== 'AbortError') plain(m.text + '\n' + m.url); } };
      box.hidden = false; b.setAttribute('aria-expanded', 'true'); hold(true); place(); c.focus({ preventScroll: true });
    };
    b.onclick = () => box.hidden ? open() : close(true);
    const inside = e => b.contains(e) || box.contains(e);
    D.addEventListener('pointerdown', e => { if (!inside(e.target)) close(); }, true);
    for (const e of [b, box]) e.addEventListener('focusout', v => { if (v.relatedTarget && !inside(v.relatedTarget)) close(); });
    for (const n of ['keydown', 'keyup', 'pointerdown', 'pointerup']) box.addEventListener(n, e => e.stopPropagation()); /* a game must not hear what is pressed here */
    addEventListener('keydown', e => { if (e.key === 'Escape' && !box.hidden) { e.stopImmediatePropagation(); e.preventDefault(); close(true); } }, true);
    addEventListener('resize', place); addEventListener('scroll', place, true); D.addEventListener('fullscreenchange', () => close()); addEventListener('pagehide', () => close());
    if (D.querySelector('.gt')) new MutationObserver(() => close()).observe(D.querySelector('.gt'), { attributes: true, subtree: true, attributeFilter: ['aria-pressed'] });
    api.open = open; api.close = close;
  };
  const api = { now, to, score, BEST };
  D.readyState === 'loading' ? addEventListener('DOMContentLoaded', go) : go();
  return api;
})();
