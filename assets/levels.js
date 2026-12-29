/* LEVELS (Johnson, Dec 28: students didn't know what the round numbers meant, or which round is the easiest and which the hardest).
   A game with four rounds or more calls them levels. Every level has a word of its own, never the same one twice in a game (NAMES), and one bar more than the level before,
   so the levels of a game must get harder one by one. No game gets extra levels for this.
   A new game needs two things: its page in HAS, and <script src="../assets/levels.js?v=9"></script> just before game.js in its page.
   It then gets the line "Level 3 of 5, Medium" in the bar on the picture, and bars with words on its number buttons (#gseg or #hrk; bars only where there are more than five).
   A game without number buttons of its own calls Levels.choose(go, at) once, before its page has loaded: go(n) starts level n afresh, at() gives the level being
   played, both counted from 0. It then gets the same buttons under its note, with every level open from the start (Johnson, Dec 29).
   The number comes from the pressed button, or from the line on the picture ("Level 3 of 5: ...", or an older word such as "Lock 3 of 5: ..."), or from #gnote.
   That start of the line is left out on the picture. Game.text keeps it, because the stars and the pointer read the number there. */
window.Levels = (() => {
  const HAS = { 'chain-reaction': 4, 'twin-trip': 5, 'hammer-throw': 5, 'helical-motion': 5, 'double-slit': 5, 'collisions-2d': 5, 'charges-in-a-magnetic-field': 5, 'golf-on-a-slope': 5, 'three-point-shot': 5, 'two-point-sources': 5, 'diffraction': 5, 'projectile-motion': 5, 'displacement-around-a-corner': 6, 'distance-or-displacement': 6, 'heating-curve': 5, 'circuits': 5, 'wire-to-electromagnet': 5, 'tug-of-war': 4, 'crossing-a-river': 5, 'river-crossing': 5, 'doppler-and-mach-cone': 5, 'resonance': 4, 'sound-waves': 5, 'half-life': 4, 'roller-coaster': 5,
    'rotating-frames': 6, 'airbag-crash': 4, 'orbits-and-energy': 5, 'bungee-jump': 5, 'photoelectric-effect': 4, 'ramp-and-friction': 4, 'refraction': 5, 'electric-field-lines': 8, 'right-hand-rules': 5 };
  const NAMES = { 4: 'Easy,Medium,Hard,Expert', 5: 'Warm-up,Easy,Medium,Hard,Expert', 6: 'Warm-up,Easy,Medium,Hard,Very hard,Expert', 7: 'Warm-up,Easy,Medium,Hard,Very hard,Expert,Master', 8: 'Warm-up,Easy,Medium,Tricky,Hard,Very hard,Expert,Master' };
  const TONE = { 'Warm-up': 1, Easy: 1, Medium: 2, Tricky: 2, Hard: 3, 'Very hard': 3, Expert: 4, Master: 4 };
  const PAGE = location.pathname.split('/').pop().replace(/\.html$/, '');
  if (!HAS[PAGE]) return null;
  const $ = id => document.getElementById(id), HEAD = /\b(?:Level|Round|Swing|Throw|Jump|Door|Run|Leg|Lock|Job|Stage|Jet|Place|Rink|Ride|Crossing|Shift) (\d+)(?: of \d+)?[:.] /;
  /* how many levels: as many as there are number buttons, or as the line says ("Level 3 of 5"), or the number above */
  let N = HAS[PAGE]; const count = () => { const seg = document.querySelector('#gseg,#hrk'), m = / \d+ of (\d+)[:.] /.exec(text()); const n = seg && seg.children.length || (m ? +m[1] : N); if (NAMES[n]) N = n; return N; };
  const how = n => NAMES[N].split(',')[n - 1] || '', tone = n => TONE[how(n)], text = () => window.Game && Game.text || '';
  const bars = n => { const d = N > 6 ? 4.4 : N > 5 ? 5 : 6, w = d - 1.6, W = +(N * d - 1.6).toFixed(1); return `<svg class="lv-b" viewBox="0 0 ${W} 14" width="${W}" height="14" aria-hidden="true">${Array.from({ length: N }, (z, i) => { const h = 4 + 10 * i / (N - 1); return `<rect x="${(i * d).toFixed(1)}" y="${(14 - h).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="1"${i < n ? ' class="on"' : ''}/>`; }).join('')}</svg>`; };
  /* the line as it stands on the picture: without "Lock 3 of 5: " */
  const shown = t => { if (!HEAD.test(t)) return t; t = t.replace(HEAD, ''); return t && t[0].toUpperCase() + t.slice(1); };
  /* the same line for a screen reader */
  const read = t => HEAD.test(t) && at ? `Level ${at}, ${how(at)}. ${shown(t)}` : t;
  let row = null, at = 0, mine = null;
  const choose = (go, now) => {
    const note = document.querySelector('.panel .forG .note'), seg = document.createElement('div'); seg.className = 'seg'; seg.id = 'gseg'; seg.dataset.pic = 'no'; seg.setAttribute('role', 'group'); seg.setAttribute('aria-label', 'Level');
    for (let i = 0; i < N; i++) { const b = document.createElement('button'); b.type = 'button'; b.dataset.v = i; b.textContent = i + 1; b.setAttribute('aria-label', `Level ${i + 1}`); b.onclick = () => { if (window.Over) Over.clear(); go(i); see(); }; seg.append(b); }
    note.after(seg); mine = () => { const n = now(); [...seg.children].forEach((b, i) => { const v = String(i === n); if (b.getAttribute('aria-pressed') !== v) b.setAttribute('aria-pressed', v); }); }; mine();
  };
  const see = () => {
    if (mine) mine();
    const seg = document.querySelector('#gseg,#hrk'), on = seg ? [...seg.children].findIndex(b => b.getAttribute('aria-pressed') === 'true') + 1 : 0, m = HEAD.exec(text()) || HEAD.exec(($('gnote') || {}).textContent || '');
    const n = on || (m ? +m[1] : at); if (row) { const off = !(window.Game ? Game.on : window.GameTab ? GameTab.on : document.querySelector('.panel.pool')); if (row.hidden !== off) row.hidden = off; row.parentElement.classList.toggle('lv-on', !off); }
    if (!n || n > count() || n === at) return; at = n; if (row) row.innerHTML = `<b>Level ${n} of ${N}</b><span class="lv-${tone(n)}">${bars(n)}${how(n)}</span>`;
  };
  addEventListener('DOMContentLoaded', () => {
    const c = document.createElement('style');
    c.textContent = `.lv-b{flex:none;display:block}.lv-b rect{fill:currentColor;opacity:.25}.lv-b rect.on{opacity:1}
      .lv-1{color:#157a42}.lv-2{color:#8a6100}.lv-3{color:#b5500b}.lv-4{color:#bf2d2d}
      .vw.lv-on{box-sizing:content-box;padding-bottom:25px!important;position:relative}
      .lv-row{position:absolute;left:14px;bottom:4px;display:flex;align-items:center;gap:7px;font:800 14.5px/20px "Hanken Grotesk",system-ui,sans-serif;color:#fff;white-space:nowrap}.lv-row[hidden]{display:none}
      .vw .lv-row svg.lv-b{width:auto;height:14px}.lv-row span{display:flex;align-items:center;gap:7px}
      .lv-row .lv-1{color:#6fdc98}.lv-row .lv-2{color:#ffd04a}.lv-row .lv-3{color:#ffad6b}.lv-row .lv-4{color:#ff8f84}
      .lv-h{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:0 10px;margin:0 0 -4px;font-size:15px;font-weight:800}.lv-h small{font-size:13px;font-weight:600;color:var(--mute,#56637a)}
      .seg.lv-s button{display:grid;justify-items:center;align-content:center;gap:3px;min-height:64px;padding:5px 0 6px;font-size:17px;line-height:1.1}.seg.lv-s button span{display:grid;justify-items:center;gap:3px}.seg.lv-s button small{font-size:12.5px;font-weight:700;line-height:1.1}.seg.lv-s.lv-m button{min-height:50px}
      @media(max-width:600px){.seg.lv-s button{padding:5px 1px 6px}.seg.lv-s button small{font-size:11.5px}}
      @media(max-width:960px) and (max-height:500px) and (orientation:landscape){.vw.lv-on{padding-bottom:20px!important}.lv-row{bottom:1px;font-size:13px}}`;
    document.head.append(c);
    const seg = document.querySelector('#gseg,#hrk'), many = count() > 5;
    if (seg) {
      seg.classList.add('lv-s'); seg.classList.toggle('lv-m', many); const old = seg.getAttribute('aria-labelledby') && $(seg.getAttribute('aria-labelledby')), h = document.createElement('div'); h.className = 'lv-h';
      h.innerHTML = `<span id="lvh">Level</span><small>1 is the easiest, ${N} is the hardest</small>`; if (old) old.replaceWith(h); else seg.before(h); seg.removeAttribute('aria-label'); seg.setAttribute('aria-labelledby', 'lvh');
      [...seg.children].forEach((b, i) => { const rest = (/^\w+ \d+[,:]? ?(?:(?:Warm-up|Easy|Medium|Tricky|Hard|Very hard|Expert|Master): )?(.*)$/.exec(b.getAttribute('aria-label') || '') || [])[1]; b.innerHTML = `${b.childElementCount ? `<span class="lv-o">${b.innerHTML}</span>` : `<b>${i + 1}</b>`}<span class="lv-${tone(i + 1)}">${bars(i + 1)}${many ? '' : `<small>${how(i + 1)}</small>`}</span>`; b.setAttribute('aria-label', `Level ${i + 1}, ${how(i + 1)}${rest ? ': ' + rest : ''}`); });
      new MutationObserver(see).observe(seg, { subtree: true, attributes: true, attributeFilter: ['aria-pressed'] });
    } else if ($('gnote')) new MutationObserver(see).observe($('gnote'), { childList: true, characterData: true, subtree: true });
    if (PAGE === 'right-hand-rules') return see(); /* the ring game writes its level on the picture itself */
    const put = () => { const bar = document.querySelector('.vw'); if (!bar) return false; row = document.createElement('div'); row.className = 'lv-row'; at = 0; bar.append(row); see(); return true; };
    if (!put()) { const o = new MutationObserver(() => { if (put()) o.disconnect(); }); o.observe(document.body, { childList: true, subtree: true }); }
  });
  return { choose, how, tone, bars, count, shown, read, see, get level() { return at; } };
})();
