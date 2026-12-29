/* Typed answers. In a game where the student works out a number, there is a box to type it in beside the slider. Both set the
   same value: the slider moves to whatever is typed, and the box shows wherever the slider is moved. The Simulation tab is
   not changed.

   site.js loads this file on pages that have the Simulation and Physics game tabs. The pages stay as they are: the slider
   holds the value the page reads, so the picture follows the typing too. A typed number is kept exactly, also between two steps
   of the slider. When the page itself moves the slider (a new round, a dragged cue), the box shows that value.

   TO ADD A GAME: add its page to BOOK, without .html. The same entry serves both courses.
     go     the id of the button that starts a try ('ggo' if left out). Enter in a box presses it
     box    the sliders that get a box: id: unit. The unit can be a function of the label's words, for a slider that changes its job
     fine   the boxes where an answer rounded to 2 digits can miss: they ask for 3. Three digits, with g = 9.81 m/s², always win
     tail   true when the slider's own reading says more than the number and its unit, such as a direction: the box shows that too
     tabs   'both' when the same slider is on the Simulation tab too: there it stays a slider alone
   The range is the slider's own min and max.
   Leave out games that are played by feel, by timing or by dragging. */
(() => {
  const BOOK = {
    'wire-to-electromagnet': { fine: ['gi'], box: { gi: 'A', gn: 'turns' } },
    'crossing-a-river': { box: { gx: 'm', gh: '°', gt: 's' } },
    'river-crossing': { box: { gx: 'm', gh: '°', gt: 's' } },
    'circuits': { fine: ['ga'], box: { ga: t => /Time/.test(t) ? 'h' : /Dimmer/.test(t) ? 'Ω' : 'A' } },
    'faraday-ring': { fine: ['ga'], box: { ga: 'turns' } },
    'terminal-speed': { box: { ga: 'm²', gc: 'm²', gh: 'm' } },
    'coffee-for-mr-li': { box: { ga: t => /mass/i.test(t) ? 'g' : '°C' } },
    'doppler-and-mach-cone': { box: { gm: '', gt: 's' } },
    'elevator': { box: { gs: 'N' } },
    'friction-up-close': { fine: ['gv', 'gp', 'gw'], box: { gv: 'm/s', gp: 'N', gw: 'm' } },
    'guitar-strings': { fine: ['gt'], box: { gt: 'N' } },
    'heating-curve': { fine: ['ga'], box: { ga: t => /Mass/.test(t) ? 'kg' : /Heating/.test(t) ? 'min' : 'h' } },
    'resonance': { fine: ['ga'], box: { ga: t => /Wait/.test(t) ? 's' : /frequency/.test(t) ? 'Hz' : 'm' } },
    'roller-coaster': { box: { gh: 'm', gf: 'N' } },
    'sound-waves': { box: { gd: t => /Speed/.test(t) ? 'm/s' : 'm' } },
    'half-life': { fine: ['gd'], box: { gd: t => /million/.test(t) ? '' : 'years' } },
    'tug-of-war': { fine: ['gm', 'gb', 'gp'], box: { gm: '', gb: 'kg', gp: 'N' } },
    'projectile-motion': { go: 'go', fine: ['pv'], tabs: 'both', box: { pv: 'm/s', pa: '°' } },
    'golf-on-a-slope': { go: 'go', fine: ['sv'], tabs: 'both', box: { sv: 'm/s', sa: '°' } },
    'three-point-shot': { go: 'go', fine: ['bv'], tabs: 'both', box: { bv: 'm/s', ba: '°' } },
    'collisions-2d': { go: 'go', tabs: 'both', tail: true, box: { va: 'm/s' } },
    'banked-curve': { box: { gv: 'm/s' } },
    'airbag-crash': { box: { gt: 'ms' } },
    'distance-or-displacement': { fine: ['ga', 'gd', 'gt', 'gs', 'gv'], box: { ga: 'm/s²', gd: 'm', gt: 's', gs: 'm/s', gv: 'm/s' } },
    'displacement-around-a-corner': { fine: ['gs'], box: { gs: t => /^\s*Time/.test(t) ? 's' : /Δ/.test(t) ? 'm' : /\|a\|/.test(t) ? 'm/s²' : 'm/s', gh: '°' } },
    'hammer-throw': { fine: ['gT', 'gv'], box: { gth: '°', gT: 's', gv: 'm/s' } },
    'bungee-jump': { fine: ['gl', 'gk'], box: { gl: 'm', gk: 'N/m' } },
    'charges-in-a-magnetic-field': { box: { gB: 'T' } },
    'diffraction': { box: { gg: 'm' } },
    'helical-motion': { fine: ['gvp', 'gvl'], box: { gvp: t => /Field/.test(t) ? '× 10⁻⁵ T' : '× 10⁶ m/s', gvl: t => /angle/.test(t) ? '°' : '× 10⁶ m/s' } },
    'orbits-and-energy': { fine: ['ga', 'gh', 'gd'], box: { ga: 'km/s', gh: 'km', gd: 'km/s' } },
    'photoelectric-effect': { box: { gl: 'nm' } },
    'ramp-and-friction': { box: { gs: '°', gw: '' } },
    'refraction': { fine: ['ga'], box: { ga: t => /Index/.test(t) ? '' : '°' } },
    'loudspeaker': { box: { gi: 'A', gn: 'turns' } },
    'muon-race': { fine: ['gd', 'gv', 'gl', 'ga'], box: { gd: 'km', gv: 'c', gl: 'km', ga: 'µs' } },
    'twin-trip': { fine: ['gd', 'gv'], box: { gd: 'ly', gv: 'c' } },
    'two-point-sources': { box: { gl: 'm', gd: 'm', gf: 'Hz' } },
  };
  const cfg = BOOK[location.pathname.split('/').pop().replace(/\.html$/, '')], tabs = document.querySelector('.gt'), panel = document.querySelector('.panel');
  if (!cfg || !tabs || !panel) return;
  const $ = id => document.getElementById(id), go = $(cfg.go || 'ggo'), game = tabs.querySelectorAll('button')[1], proto = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
  if (!go || !game) return;
  const inGame = () => game.getAttribute('aria-pressed') === 'true', touch = () => matchMedia('(pointer:coarse)').matches;

  const css = document.createElement('style');
  css.textContent = `
.ty,.ty-h{display:none}
.ty-on .ty{grid-area:1/2/span 2/auto}.ty-on>label{grid-area:1/1;display:block}.ty-u{min-width:30px}.ty-on .ty-h{display:block;grid-area:2/1;font-size:13px;font-weight:500;line-height:1.2;color:var(--mute)}
.ty-on{grid-template-columns:minmax(0,1fr) auto;align-items:center;align-content:start;gap:2px 12px}
.ty-on .ty{display:flex;align-items:center;gap:7px;font-weight:700;font-size:15px;white-space:nowrap}
.ty-on>label output,.ty-on :is(.row,.nudge)>.btn{display:none!important}
.ty-on>input[type=range],.ty-on>:is(.row,.nudge){grid-area:3/1/4/3}.ty-on>.z0{grid-area:4/1/5/3}.ty-on>:is(.row,.nudge){display:block}.ty-on input[type=range]{display:block;width:100%}
.ty-off input[type=range]{opacity:.45;pointer-events:none}
.ty input{flex:none;width:clamp(76px,24vw,96px);min-height:44px;font-size:17px;font-weight:700;font-variant-numeric:tabular-nums;text-align:right;padding:0 10px;border:2px solid var(--cy);border-radius:10px;background:var(--bg)}
.ty input:focus-visible{outline:3px solid var(--cy);outline-offset:2px}
.ty input[aria-invalid=true]{border-color:#c2410c}
.ty input:read-only{border-color:var(--line);color:var(--mute)}
.panel .ty-m{grid-area:5/1/6/3;margin:0;font-size:15px;font-weight:600;line-height:1.35;color:#b03a06}
.ty-m:empty{display:none}
html.full.bare .panel>.ctl.ty-on,html.full.bare .panel>.forG>.ctl.ty-on{flex:1 1 250px;max-width:360px}
html.full.bare .ty-on>.ty{grid-area:1/2/span 3/auto}html.full.bare .ty-on>:is(input[type=range],.row,.nudge){grid-area:3/1}html.full.bare .ty-on .ty-h{display:none}`;
  document.head.append(css);

  /* what was typed, as a number: 15, 15.2, 15,2, 14,000, 1.5e3, 1.5 × 10^3 or 1.5 × 10³, with or without its unit. null when it is none of these */
  const UP = '⁰¹²³⁴⁵⁶⁷⁸⁹', read = (t, unit, lo, hi) => {
    t = t.trim().replace(/[−–]/g, '-').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g, q => '^' + [...q].map(c => c === '⁻' ? '-' : UP.indexOf(c)).join(''));
    const u = unit.replace(/^× 10.*? /, ''); for (const w of [u, u.replace('²', '^2'), u.replace('²', '2')]) if (w && t.toLowerCase().endsWith(w.toLowerCase())) { t = t.slice(0, -w.length); break; }
    t = t.replace(/\s+/g, '').replace(/[×x*·]10\^?\(?([+-]?\d+)\)?$/i, 'e$1');
    if (/^[+-]?\d{1,3}(,\d{3})+(\.\d*)?$/.test(t)) { const v = +t.replace(/,/g, ''); if (v >= lo && v <= hi || t.split(',').length > 2) return v; }
    t = t.replace(',', '.'); return /^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(t) ? +t : null;
  };
  const say = v => { const n = +v; return Math.abs(n) >= 10000 ? n.toLocaleString('en-CA') : String(+n.toPrecision(10)).replace('-', '−'); };

  const all = Object.entries(cfg.box).map(([id, unit]) => {
    const r = $(id), ctl = r && r.closest('.ctl'), label = ctl && ctl.querySelector('label'); if (!label) return null;
    const words = () => [...label.childNodes].filter(n => n.nodeName !== 'OUTPUT').map(n => n.textContent).join(' ').trim(), u = () => typeof unit === 'function' ? unit(words()) : unit;
    const wrap = document.createElement('span'); wrap.className = 'ty'; wrap.innerHTML = `<input type="text" id="ty-${id}" inputmode="decimal" enterkeyhint="go" autocomplete="off" autocorrect="off" spellcheck="false" maxlength="20" aria-describedby="ty-${id}-m${(cfg.fine || []).includes(id) ? ` ty-${id}-h` : ''}"><span class="ty-u"></span>`;
    const note = document.createElement('p'); note.className = 'ty-m'; note.id = `ty-${id}-m`; note.setAttribute('role', 'alert'); ctl.append(wrap, note);
    if ((cfg.fine || []).includes(id)) { const h = document.createElement('small'); h.className = 'ty-h'; h.id = `ty-${id}-h`; h.textContent = 'Round to 3 digits'; label.after(h); }
    const e = wrap.firstChild, tag = wrap.lastChild, base = r.step; let mine = false, step = base;
    const tell = t => { if (note.textContent !== t) note.textContent = t; if (t) e.setAttribute('aria-invalid', 'true'); else e.removeAttribute('aria-invalid'); };
    const get = () => { const v = read(e.value, u(), +r.min, +r.max), p = /^× 10([⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+)/.exec(u()), k = p ? 10 ** +[...p[1]].map(c => c === '⁻' ? '-' : UP.indexOf(c)).join('') : 1; return v !== null && k !== 1 && v >= r.min * k * 0.999999 && v <= r.max * k * 1.000001 ? +(v / k).toPrecision(12) : v; }; /* 1.7 × 10⁶ typed in a box marked × 10⁶ */
    const wrong = () => {
      if (!e.value.trim()) return 'Type your answer here first.'; const v = get(), k = u();
      if (v === null) return 'Type a number, like ' + (r.max < 2 ? '0.75' : '12.5') + '.';
      return v < +r.min || v > +r.max ? `Keep it from ${say(r.min)} to ${say(r.max)}${k === '°' ? '°' : k ? '\u00a0' + k : ''}.` + (window.TYPED_HINT ? ' ' + TYPED_HINT(id, v) : '') : ''; /* a page can ask about a common slip */
    };
    const own = label.querySelector('output'), name = () => { const k = cfg.tail && own && own.textContent.replace(/^[^\s\u00a0]+[\s\u00a0]*/, '') || u(); if (tag.textContent !== k) tag.textContent = k; };
    if (cfg.tail && own) new MutationObserver(name).observe(own, { childList: true, characterData: true, subtree: true });
    const sync = () => { name(); e.value = say(proto.get.call(r)).replace('−', '-').replace(/,/g, ''); tell(''); };
    /* the slider: after a typed number its thumb can stand between two steps, so its own steps are kept here. Touching it changes nothing, moving it does */
    const dp = q => (String(q).split('.')[1] || '').length, free = () => { if (r.step !== 'any') step = r.step; r.step = 'any'; }, on = v => { const lo = +r.min, n = Math.floor((r.max - lo) / step + 1e-6); return +(lo + Math.min(n, Math.max(0, v)) * step).toFixed(Math.max(dp(step), dp(r.min))); }, at = () => (proto.get.call(r) - r.min) / step;
    ctl.addEventListener('input', q => { if (q.target === r && !mine && r.step === 'any' && inGame()) proto.set.call(r, on(Math.round(at()))); }, true);
    r.addEventListener('input', () => { if (!mine && inGame()) sync(); });
    r.addEventListener('keydown', q => {
      if (!inGame()) return; if (ctl.classList.contains('ty-off')) { if (/^(Arrow|Page|Home|End)/.test(q.key)) q.preventDefault(); return; } if (r.step !== 'any') return;
      const way = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 10, PageDown: -10 }[q.key], v = way ? on((way > 0 ? Math.floor(at() + 1e-6) : Math.ceil(at() - 1e-6)) + way) : q.key === 'Home' ? on(0) : q.key === 'End' ? on(1e9) : null;
      if (v === null || q.altKey || q.ctrlKey || q.metaKey) return; q.preventDefault(); proto.set.call(r, v); r.dispatchEvent(new Event('input', { bubbles: true })); r.dispatchEvent(new Event('change', { bubbles: true }));
    });
    Object.defineProperty(r, 'value', { configurable: true, enumerable: true, get() { return proto.get.call(r); }, set(v) { proto.set.call(r, v); if (!mine) sync(); } });
    e.addEventListener('input', () => {
      tell(''); moving = false; const v = get(); if (v === null || v < +r.min || v > +r.max || v === +proto.get.call(r)) return;
      mine = true; free(); proto.set.call(r, v); try { r.dispatchEvent(new Event('input', { bubbles: true })); } finally { mine = false; }
    });
    e.addEventListener('change', () => { if (e.value.trim()) tell(wrong()); });
    e.addEventListener('keydown', q => { if (q.key === 'Enter' && !q.isComposing) { q.preventDefault(); if (!go.disabled) go.click(); else if (!check()) refuse(); else if (!moving && window.Nope) Nope.press(go); } });
    e.addEventListener('focus', () => { const s = document.querySelector('.stage'); if (s && touch()) { ctl.style.scrollMarginTop = e.style.scrollMarginTop = s.offsetHeight + 60 + 'px'; e.style.scrollMarginBottom = '90px'; } setTimeout(() => { if (document.activeElement === e && !e.readOnly) e.select(); });
      /* on a phone the picture stays at the top while the page scrolls: keep the box below it, not behind it */
      setTimeout(() => { const w = document.querySelector('.win') || s; if (!w || document.activeElement !== e || document.documentElement.matches('.full')) return; const a = ctl.getBoundingClientRect(), b = w.getBoundingClientRect(); if (a.left < b.right && a.right > b.left && a.top < b.bottom + 4 && a.bottom > b.top) scrollBy({ top: a.top - b.bottom - 10 }); }, 60); });
    const show = () => {
      const on = inGame(); if (on === ctl.classList.contains('ty-on')) return; ctl.classList.toggle('ty-on', on); label.htmlFor = on ? e.id : id; if (on) { label.id = label.id || 'ty-' + id + '-l'; r.setAttribute('aria-labelledby', label.id); } else r.removeAttribute('aria-labelledby');
      if (on) sync(); else if (cfg.tabs && r.step === 'any') { const v = Math.round((proto.get.call(r) - r.min) / base) * base + +r.min; r.step = base; proto.set.call(r, +v.toFixed(6)); r.dispatchEvent(new Event('input', { bubbles: true })); } /* back on a step of the slider */
    };
    return { e, r, ctl, wrong, tell, show, shut: () => ctl.closest('[hidden]') !== null, sync };
  }).filter(Boolean);
  if (!all.length) return;

  /* after a win the button leads on to the next round, and while something is moving it is off: the boxes and sliders wait too.
     A page may also switch the button off because no shot is possible with these numbers. Then the boxes stay open */
  let moving = false;
  const next = () => /^\s*(next|new)\b/i.test(go.textContent), lock = () => all.forEach(b => { const off = b.r.disabled || moving && go.disabled || next(); b.ctl.classList.toggle('ty-off', off && !b.r.disabled); if (b.e.readOnly !== off) { b.e.readOnly = off; if (!off && document.activeElement === b.e) b.e.select(); } });
  /* nothing starts on an empty box or a number out of range */
  const refuse = () => { if (window.Nope) Nope.no(go, '', { mark: all.filter(b => b.e.hasAttribute('aria-invalid')).map(b => b.ctl) }); }; /* the red flash and the buzz, from blocked.js. The words are the box's own */
  const check = () => { let first = null; for (const b of all) { const t = b.shut() || b.e.readOnly ? '' : b.wrong(); b.tell(t); if (t && !first) first = b; } if (first) first.e.focus(); return !first; };
  addEventListener('click', q => {
    if (!inGame() || !q.target.closest || q.target.closest('button') !== go) return;
    if (!next() && !check()) { q.preventDefault(); q.stopImmediatePropagation(); refuse(); return; }
    moving = true; if (touch() && document.activeElement && document.activeElement.closest('.ty')) document.activeElement.blur(); /* puts the keypad away, so that the picture is in view */
  }, true);
  let was = go.disabled;
  const look = new MutationObserver(() => { if (was && !go.disabled) moving = false; was = go.disabled; all.forEach(b => b.show()); lock(); });
  look.observe(go, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ['disabled'] }); look.observe(game, { attributes: true, attributeFilter: ['aria-pressed'] });
  for (const b of all) look.observe(b.r, { attributes: true, attributeFilter: ['disabled'] });
  all.forEach(b => b.show()); lock();
  window.Typed = { read, boxes: all };
})();
