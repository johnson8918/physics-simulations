/* Stars, best scores, beaten levels and class codes. One file for the front page and for every simulation page.
   Saved on this device only, under the one key 'stars': page names, stars and scores. Nothing about who is playing, and nothing is sent.
   Where a browser won't save (guest mode, blocked storage), everything still works until the page is closed.
   GOALS for the simulations are in stars-goals.js. The rules for the games are in RULES, below. README.md in stars-and-codes explains both. */
window.Stars = (() => {
  /* filled in by apply.py from the pages themselves: which pages have a game, which have goals for the simulation, which have a worksheet */
  const HAS = /*HAS*/{"game":["banked-curve","bungee-jump","chain-reaction","charges-in-a-magnetic-field","circuits","coffee-for-mr-li","collisions-2d","crossing-a-river","diffraction","doppler-and-mach-cone","double-slit","electric-field-lines","faraday-ring","flight-in-wind","friction-up-close","golf-on-a-slope","guitar-strings","helical-motion","loudspeaker","motion-graphs","muon-race","orbits-and-energy","photoelectric-effect","projectile-motion","ramp-and-friction","refraction","resonance","river-crossing","roller-coaster","rotating-frames","sound-waves","terminal-speed","three-point-shot","tug-of-war","twin-trip","two-point-sources","water-waves","wire-to-electromagnet"],"quiz":["elevator","right-hand-rules"],"demo":["ac-generator-and-motor","airbag-crash","alpha-beta-gamma","ball-on-a-bus","banked-curve","beats","bungee-jump","cart-and-hanging-mass","cart-on-a-table","chain-reaction","charges-in-a-magnetic-field","circuit-builder","circuits","coffee-for-mr-li","collisions-2d","connecting-meters","crossing-a-river","diffraction","doppler-and-mach-cone","double-slit","electric-field-lines","electric-potential","electromagnetic-waves","electrons-one-at-a-time","elevator","faraday-ring","flight-in-wind","frames-of-reference","friction-up-close","golf-on-a-slope","guitar-strings","half-life","hearing-range","heating-curve","helical-motion","hot-objects","length-contraction","lenzs-law","light-clock","loudspeaker","mass-on-a-spring","millikan-oil-drop","momentum-and-energy","motion-graphs","motor-and-generator","muon-race","orbits-and-energy","particle-or-wave","photoelectric-effect","projectile-motion","pulses","quark-builder","ramp-and-friction","refraction","resonance","right-hand-rules","river-crossing","roller-coaster","rotating-frames","simultaneity","slits-and-gratings","sound-waves","split-ring","standing-waves","terminal-speed","thin-films","third-law","three-point-shot","tug-of-war","twin-trip","two-headlights","two-point-sources","vertical-loop","water-waves","wave-particles","wire-to-electromagnet"],"sheet":["banked-curve","bungee-jump","chain-reaction","charges-in-a-magnetic-field","circuits","coffee-for-mr-li","collisions-2d","crossing-a-river","diffraction","doppler-and-mach-cone","double-slit","electric-field-lines","elevator","faraday-ring","flight-in-wind","friction-up-close","golf-on-a-slope","guitar-strings","helical-motion","loudspeaker","motion-graphs","muon-race","orbits-and-energy","photoelectric-effect","projectile-motion","ramp-and-friction","refraction","resonance","right-hand-rules","river-crossing","roller-coaster","rotating-frames","sound-waves","terminal-speed","three-point-shot","tug-of-war","twin-trip","two-point-sources","water-waves","wire-to-electromagnet"]}/*END*/;
  const V = 3, CODES = true, KEY = 'stars';
  const root = new URL('..', document.currentScript.src).href;
  const nameOf = page => page.split('/').pop().replace(/\.html$/, '');

  /* ---------- what is saved: { page: { d: stars of the simulation as bits, g: stars of the game, l: { level: 1 beaten, 2 beaten on the first try }, w: wins, b: best } } */
  let data = {}, saves = true;
  const load = () => { try { const q = JSON.parse(localStorage.getItem(KEY)); if (q && typeof q === 'object' && !Array.isArray(q)) data = q; } catch (e) { saves = false; } };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { saves = false; } };
  load();
  const get = n => { const q = data[n]; return q && typeof q === 'object' ? q : {}; };
  const bits = d => [1, 2, 4].filter(b => (d | 0) & b).length, three = n => Math.max(0, Math.min(3, n | 0));
  const got = n => (HAS.demo.includes(n) ? bits(get(n).d) : 0) + (game(n) ? stars(n) : 0), most = n => (HAS.demo.includes(n) ? 3 : 0) + (game(n) ? 3 : 0);
  const game = n => HAS.game.includes(n) || HAS.quiz.includes(n);

  /* ---------- the games. With no entry a game counts wins: one, three, five.
     n and noun: a game with n levels. names: what is written on them, if not 1 to n. at(): the level being played, counted from 1, when the line on the picture doesn't say it
     by 'say': the page has no Game.done, so the coloured line on the picture decides. win: only a line like this one counts as beating the level
     best: what to keep from the winning line, [pattern, words before, words after] */
  const $ = id => document.getElementById(id), text = e => e ? e.textContent.replace(/\s+/g, ' ').trim() : '';
  const pressed = names => { const b = [...document.querySelectorAll('.panel [aria-pressed=true]')].map(text); return names.findIndex(n => b.includes(n)) + 1; };
  const said = (re, from = () => last) => () => { const m = re.exec(from()); return m ? +m[1] : 0; };
  const cross = { n: 5, noun: 'crossing', at: said(/Crossing (\d)/, () => text($('gnote'))) };
  const RULES = {
    'circuits': { n: 5, noun: 'round' }, 'wire-to-electromagnet': { n: 5, noun: 'round' }, 'tug-of-war': { n: 4, noun: 'round' },
    'crossing-a-river': cross, 'river-crossing': cross,
    'doppler-and-mach-cone': { n: 10, noun: 'round', names: ['1', '2', '3', '4', '5', '1', '2', '3', '4', '5'], groups: ['Cars', 'Jets'], at: () => { const m = /(Car|Jet) (\d) of 5/.exec(last); return m ? +m[2] + (m[1] === 'Jet' ? 5 : 0) : 0; } },
    'resonance': { n: 4, noun: 'swing', by: 'say' }, 'rotating-frames': { n: 6, noun: 'throw', by: 'say' },
    'sound-waves': { n: 5, noun: 'goose', many: 'geese', word: 'Find', at: said(/Place (\d)/) },
    'terminal-speed': { n: 3, noun: 'jump', win: /Soft landing|Right on the X/ },
    'bungee-jump': { n: 5, noun: 'jump' }, 'photoelectric-effect': { n: 4, noun: 'door', word: 'Open' }, 'ramp-and-friction': { n: 4, noun: 'run' },
    'roller-coaster': { n: 5, noun: 'ride', word: 'Open', at: said(/Ride (\d)/, () => text($('gname'))) },
    'chain-reaction': { n: 3, noun: 'shift' },
    'electric-field-lines': { n: 8, noun: 'rink', word: 'Score on', by: 'say', at: () => [...$('hrk').children].findIndex(b => b.getAttribute('aria-pressed') === 'true') + 1 },
    'guitar-strings': { n: 6, noun: 'string', word: 'Tune', names: ['E', 'A', 'D', 'G', 'B', 'E'], at: () => ['Low E', 'A', 'D', 'G', 'B', 'High E'].findIndex(s => last.startsWith(s + ' string')) + 1 },
    'motion-graphs': { n: 3, noun: 'kind of graph', many: 'kinds of graph', word: 'Match', names: ['Position', 'Velocity', 'Acceleration'], at: () => pressed(['Position', 'Velocity', 'Acceleration']), best: [/matched (\d+)%/, 'best match ', '%'] },
    'banked-curve': { n: 3, noun: 'road', word: 'Deliver on', names: ['Wet road', 'Snow', 'Black ice'], at: () => pressed(['Wet road', 'Snow', 'Black ice']), best: [/with (\d+) s to spare/, 'best time left ', ' s'] },
    'right-hand-rules': { quiz: [5, 7, 9] },
  };
  const many = r => r.many || r.noun + 's';
  const half = r => Math.ceil(r.n / 2);
  const goalsOf = r => r.quiz ? r.quiz.map(q => `Get ${q} out of 10 right`)
    : r.n ? [`${r.word || 'Beat'} one ${r.noun}`, `${r.word || 'Beat'} all ${r.n} ${many(r)}`, `${r.word || 'Beat'} all ${r.n}, at least ${half(r)} on the first try`] : ['Win once', 'Win 3 times', 'Win 5 times'];
  /* stars of a game from what is saved. Stars that were earned are never taken away, also when a rule here changes */
  const stars = n => {
    const q = get(n), r = RULES[n] || {}; let g = 0;
    if (r.quiz) g = r.quiz.filter(k => (q.b || 0) >= k).length;
    else if (r.n) { const l = Array.from({ length: r.n }, (z, i) => (q.l || {})[i + 1] || 0); g = l.every(Boolean) ? l.filter(v => v === 2).length >= half(r) ? 3 : 2 : l.some(Boolean) ? 1 : 0; }
    else g = [1, 3, 5].filter(k => (q.w || 0) >= k).length;
    return Math.max(three(q.g), g);
  };
  const bestOf = (n, r) => {
    const q = get(n), won = r.n ? Object.keys(q.l || {}).filter(k => k >= 1 && k <= r.n).length : 0;
    if (r.quiz) return q.b ? `best ${q.b} out of 10` : '';
    if (r.best && q.b) return r.best[1] + q.b + r.best[2];
    return r.n ? won ? `${won} of ${r.n} ${many(r)}` : '' : q.w ? q.w === 1 ? '1 win' : q.w + ' wins' : '';
  };
  const kept = () => saves ? 'Saved in this browser on this device only. No name, and nothing is sent. Clearing the browser’s data removes them.' : 'This browser isn’t saving, so stars last until you close the page.';

  /* ---------- how it looks */
  const STAR = 'M10 1.8l2.5 5.3 5.8.8-4.2 4 1 5.800L10 14.900l-5.100 2.800 1-5.800-4.200-4 5.800-.8z';
  /* an empty star has a clear outline and a light middle. dark: on the dark bar over the picture. cls 'n': a star that has just been earned */
  const star = (on, dark, cls) => `<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"${cls ? ` class="${cls}"` : ''}><path d="${STAR}" fill="${dark ? '#cdd6e6' : '#7b8798'}" fill-opacity="${dark ? .16 : .14}" stroke="${dark ? '#cdd6e6' : '#6b778a'}" stroke-width="1.6" stroke-linejoin="round"/>${on ? `<path class="f" d="${STAR}" fill="#ffc91f" stroke="${dark ? '#ffe07a' : '#7a5600'}" stroke-width="1.5" stroke-linejoin="round"/>` : ''}</svg>`;
  const row = (k, words, dark, was = 3) => `<span class="st-r" role="img" aria-label="${words ? words + ': ' : ''}${k} of 3 stars">${[0, 1, 2].map(i => star(i < k, dark, i < k && i >= was ? 'n' : '')).join('')}</span>`;
  const style = css => { const s = document.createElement('style'); s.textContent = css; document.head.append(s); };
  const LOOK = `.st-r{display:inline-flex;gap:1px;vertical-align:-3px}.st-r svg,.st svg,.st-tip svg{overflow:visible}
.st-q{flex:none;display:inline-flex;align-items:center;justify-content:center;width:17px;height:17px;border:1.5px solid currentColor;border-radius:50%;font:700 11.5px/1 "Hanken Grotesk",system-ui,sans-serif;opacity:.75}
.st-tip{box-sizing:border-box;width:330px;max-width:calc(100vw - 20px);padding:14px 16px;border:1px solid var(--line,#dde2ea);border-radius:14px;background:var(--card,#fff);color:var(--ink,#0f1520);box-shadow:0 10px 30px rgba(5,10,20,.3);font:600 15px/1.4 "Hanken Grotesk",system-ui,sans-serif;text-align:left;overflow:auto;overscroll-behavior:contain}
.st-tip[hidden]{display:none}.st-tip b{display:block;font-size:16px;font-weight:800;margin-bottom:8px}.st-tip ul{list-style:none;margin:0;padding:0;display:grid;gap:7px}.st-tip li{display:flex;align-items:flex-start;gap:9px;text-wrap:pretty}.st-tip li>svg{flex:none;width:19px;height:19px;margin-top:1px}.st-tip li>.st-k{width:15px;height:15px;margin:3px 0 0 auto}
.st-tip p{margin:8px 0 0;font-size:14px;line-height:1.4;color:var(--mute,#5a6475);text-wrap:pretty}`;
  const TICK = '<svg class="st-k" viewBox="0 0 14 14" role="img" aria-label="done"><path d="M2 7.500l3.500 3.500L12 3.500" fill="none" stroke="#1f8a4c" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const list3 = (texts, on) => '<ul>' + texts.map((t, i) => `<li>${star(on[i])}<span>${t}</span>${on[i] ? TICK : ''}</li>`).join('') + '</ul>';

  /* the small box that explains the stars: open while a mouse points at them or they have the keyboard, and after a press until the next press anywhere, Esc or another star */
  function tip(btn, box, fill, place) {
    let pin = false, wait = 0;
    const open = () => { clearTimeout(wait); fill(box); box.hidden = false; btn.setAttribute('aria-expanded', 'true'); if (place) place(box); };
    const close = () => { clearTimeout(wait); pin = false; box.hidden = true; btn.setAttribute('aria-expanded', 'false'); };
    const soon = (f, ms) => { clearTimeout(wait); wait = setTimeout(f, ms); };
    btn.type = 'button'; btn.setAttribute('aria-expanded', 'false'); box.className = 'st-tip'; box.id = 'st-tip'; box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'How the stars are counted'); btn.setAttribute('aria-controls', box.id); box.hidden = true;
    for (const e of [btn, box]) { e.addEventListener('pointerenter', v => { if (v.pointerType === 'mouse') { if (box.hidden) soon(open, 150); else clearTimeout(wait); } }); e.addEventListener('pointerleave', v => { if (v.pointerType === 'mouse' && !pin) soon(close, 250); }); }
    btn.addEventListener('click', () => { if (pin && !box.hidden) return close(); open(); pin = true; });
    btn.addEventListener('focus', () => { if (btn.matches(':focus-visible')) open(); });
    const away = e => { if (!pin && !btn.contains(e.relatedTarget) && !box.contains(e.relatedTarget)) close(); }; btn.addEventListener('blur', away); box.addEventListener('focusout', e => { if (e.relatedTarget && !btn.contains(e.relatedTarget) && !box.contains(e.relatedTarget)) close(); });
    document.addEventListener('pointerdown', e => { if (!box.hidden && !btn.contains(e.target) && !box.contains(e.target)) close(); }, true);
    addEventListener('keydown', e => { if (e.key === 'Escape' && !box.hidden) { e.stopImmediatePropagation(); if (box.contains(document.activeElement)) btn.focus(); close(); } }, true);
    addEventListener('resize', () => { if (!box.hidden && place) place(box); });
    return { open, close };
  }
  const CODE = 'CDFGHJKMNPQRTWXY34679'; /* no letters that look alike, and no vowels, so that no code spells a word */
  const code = (s, tab) => { let h = 2166136261; for (const c of s.course + ' ' + s.page.replace('.html', '') + (tab ? ' game' : '')) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 2246822519); h ^= h >>> 13; h >>>= 0; let t = ''; for (let i = 0; i < 4; i++) { t += CODE[h % 21]; h = Math.floor(h / 21); } return t; };
  const codes = () => SIMULATIONS.filter(s => !s.draft).flatMap(s => game(nameOf(s.page)) ? [[code(s, 0), s, 0], [code(s, 1), s, 1]] : [[code(s, 0), s, 0]]);

  /* ==================== the front page: stars on the cards, the total, and the box for a class code */
  function front() {
    const list = $('list'), pick = document.querySelector('.pick'); if (!list || !pick) return;
    style(LOOK + `
.st-c{display:flex;flex-wrap:wrap;gap:3px 14px;margin-top:auto;padding-top:7px;font-size:14px;font-weight:650;line-height:1.35;color:var(--mute,#5a6475)}
.st-c>span{max-width:100%}.st-c>span>span,.st-c small{white-space:nowrap}.st-c small{font-size:13px;font-weight:600}.st-c .st-r{margin-left:4px}.st-c svg{width:17px;height:17px}
/* one row: what to show, the star total and the class code. The words get shorter before the row gets tight */
.st-g{position:relative;z-index:4;display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding-top:14px}.st-g>.pick{flex:none;margin:0;padding:0;max-width:none}.pick em{font-style:normal}.pick .st-1{display:none}
.st-t,.st-o{height:44px;margin:0;padding:0 14px;border:1.5px solid var(--line);border-radius:99px;background:var(--card);color:var(--ink);display:flex;align-items:center;gap:7px;font:700 16px/1 "Hanken Grotesk",system-ui,sans-serif;white-space:nowrap;cursor:pointer}
.st-t{margin-left:auto}.st-t:hover,.st-o:hover{border-color:var(--ink)}.st-o[aria-expanded=true]{border-color:var(--ink)}.st-t>svg{flex:none;width:21px;height:21px}.st-t span{font-variant-numeric:tabular-nums}.st-2{display:none}
.st-f{display:flex;align-items:center;gap:8px;margin:0}.st-f label{font-size:16px;font-weight:700;white-space:nowrap}
.st-f input{width:5.6em;height:44px;margin:0;padding:0 10px;border:1.5px solid var(--mute,#5a6475);border-radius:99px;background:var(--card,#fff);color:inherit;font:800 17px/1 "Hanken Grotesk",system-ui,sans-serif;letter-spacing:.1em;text-align:center;text-transform:uppercase}
.st-f button{height:44px;padding:0 17px;border:0;border-radius:99px;background:#ffd60a;color:#0f1520;font:800 16px/1 "Hanken Grotesk",system-ui,sans-serif;cursor:pointer}.st-f button:hover{background:#ffe14d}
.st-e{flex-basis:100%;margin:0;font-size:15px;font-weight:650;text-align:right}.st-e:empty{display:none}
.st-g :focus-visible{outline:3px solid var(--ring,#22b8f0);outline-offset:1px}
.st-g .st-tip{position:absolute;top:calc(100% + 8px);right:20px}.st-g .st-tip .st-r{flex:none;width:58px;margin-top:2px}.st-g .st-tip .st-r svg{width:18px;height:18px}.st-tip.at{position:fixed;z-index:9;pointer-events:none}
.st-tip .st-x{margin:10px 0 0 -6px;min-height:44px;padding:0 6px;border:0;background:none;color:var(--ink);font:650 15px/1.2 "Hanken Grotesk",system-ui,sans-serif;text-decoration:underline;text-underline-offset:4px;cursor:pointer}
.st-o{display:none}
@media(max-width:799px),(min-width:1000px) and (max-width:1129px){.st-o{display:flex}.st-f{display:none}.st-g.code .st-f{display:flex;flex-basis:100%}.st-e{text-align:left}}
@media(max-width:660px){.st-g,.st-g>.pick{gap:6px}.pick button{padding:0 13px}.pick svg,.pick button>span{display:none}.st-t,.st-o{padding:0 12px}}
@media(max-width:540px){.pick .st-0{display:none}.pick .st-1{display:inline}.st-g .st-tip{left:16px;right:16px;width:auto}}
@media(max-width:439px){.st-g,.st-g>.pick{gap:5px}.pick button{padding:0 10px}.st-t{padding:0 8px;gap:4px}.st-t>svg{width:19px;height:19px}.st-t .st-q{width:16px;height:16px}.st-o{padding:0 9px}}
@media(max-width:409px){.st-2{display:inline}.st-3{display:none}.pick button,.st-o{padding:0 12px}}
@media(max-width:374px){.st-g,.st-g>.pick{gap:4px}.pick button{padding:0 9px}.st-t{padding:0 7px}.st-t>svg{width:18px;height:18px}.st-t .st-q{width:15px;height:15px}.st-o{padding:0 8px}}
@media print{.st-g{display:none}}`);
    const box = document.createElement('div'); box.className = 'wrap st-g'; pick.before(box); pick.classList.remove('wrap'); box.append(pick);
    /* shorter words for the two filters on a phone. The page itself keeps writing the count into the last part of each button */
    for (const [b, w] of [[pick.children[0], 'All'], [pick.children[1], 'Games']]) { const t = b && [...b.childNodes].find(n => n.nodeType === 3 && n.data.trim()); if (!t) continue; const a = document.createElement('em'), c = document.createElement('em'); a.className = 'st-0'; a.textContent = t.data.trim(); c.className = 'st-1'; c.textContent = w; t.replaceWith(a, c); }
    box.insertAdjacentHTML('beforeend', `<button class="st-t">${star(1)}<span></span><i class="st-q" style="font-style:normal" aria-hidden="true">?</i></button><div></div><button type="button" class="st-o" aria-expanded="false" aria-controls="st-form"><span class="st-3">Class code</span><span class="st-2" aria-hidden="true">Code</span></button>
<form class="st-f" id="st-form" autocomplete="off"><label for="st-code">Class code</label><input id="st-code" name="class-code" type="text" maxlength="8" autocapitalize="characters" autocorrect="off" spellcheck="false"><button type="submit">Go</button></form><p class="st-e" role="status"></p>`);
    const sum = box.querySelector('.st-t'), total = sum.querySelector('span'), ex = box.querySelector('.st-t+div'), key = box.querySelector('.st-o'), form = box.querySelector('form'), says = box.querySelector('.st-e'), field = form.querySelector('input'); key.setAttribute('aria-label', 'Class code');
    const course = () => { const b = document.querySelector('.course [aria-pressed=true]'); return b && b.dataset.c || Object.keys(CHAPTERS)[0]; };
    const names = c => [...new Set(SIMULATIONS.filter(s => !s.draft && s.course === c).map(s => nameOf(s.page)))];
    let sure = 0, words = '';
    const RULE = ['Beat one round', 'Beat every round', 'Beat every round, at least half on the first try'];
    const about = tip(sum, ex, e => {
      e.innerHTML = `<b>${words}</b>` + '<ul>' + RULE.map((t, i) => `<li><span class="st-r">${star(1).repeat(i + 1)}</span><span>${t}</span></li>`).join('') + `</ul><p>Games without rounds: 1, 3 and 5 wins.<br>Simulations: a star for each thing to try.</p><p>${kept()}</p>` + (Object.keys(data).length ? `<button type="button" class="st-x">${sure ? 'Press again to clear every star' : 'Start over'}</button>` : '');
      const x = e.querySelector('.st-x'); if (x) x.onclick = () => { if (Date.now() - sure < 6000) { sure = 0; data = {}; try { localStorage.removeItem(KEY); } catch (e) {} paint(); sum.focus({ preventScroll: true }); about.close(); return; } sure = Date.now(); x.textContent = 'Press again to clear every star'; setTimeout(() => { sure = 0; if (x.isConnected) x.textContent = 'Start over'; }, 6000); };
    });
    if (!CODES) for (const e of [key, form]) e.remove();
    const show = on => { box.classList.toggle('code', on); key.setAttribute('aria-expanded', on); if (!on) says.textContent = ''; };
    key.onclick = () => { const on = !box.classList.contains('code'); about.close(); show(on); if (on) field.focus(); };
    form.addEventListener('keydown', e => { if (e.key === 'Escape' && box.classList.contains('code')) { show(false); key.focus(); } });
    { const c = new URLSearchParams(location.search).get('code'); if (c && CODES) { field.value = c.slice(0, 8).toUpperCase(); show(true); } } /* a class code in the address, as in ?code=ABCD, is typed in already */
    function paint() {
      const c = course(), n = names(c), t = n.reduce((a, k) => a + got(k), 0), of = n.reduce((a, k) => a + most(k), 0);
      total.textContent = `${t}/${of}`; words = `${t} of ${of} stars in ${c}`; sum.setAttribute('aria-label', words + '. How the stars are counted');
      for (const card of list.querySelectorAll('a.card')) {
        const k = nameOf(card.getAttribute('href').split(/[?#]/)[0]), into = card.querySelector('.txt'); if (!into || !most(k)) continue;
        const b = game(k) ? bestOf(k, RULES[k] || {}) : '', h = (HAS.demo.includes(k) ? `<span><span>Simulation ${row(bits(get(k).d), 'Simulation')}</span></span>` : '') + (game(k) ? `<span><span>${HAS.quiz.includes(k) ? 'Challenge' : 'Game'} ${row(stars(k), 'Game')}</span>${b ? ' <small>' + b + '</small>' : ''}</span>` : '');
        let e = into.querySelector('.st-c'); if (!e) { e = document.createElement('div'); e.className = 'st-c'; into.append(e); } if (e._h !== h) e.innerHTML = e._h = h;
      }
    }
    /* a mouse on the stars of a card shows how to earn them. The card itself stays one link */
    const by = document.createElement('div'); by.className = 'st-tip at'; by.hidden = true; by.setAttribute('aria-hidden', 'true'); document.body.append(by); let at = null;
    list.addEventListener('pointerover', e => {
      const z = e.pointerType === 'mouse' && e.target.closest && e.target.closest('.st-r'); if (z === at) return; at = z; by.hidden = true; if (!z) return;
      const k = nameOf(z.closest('a.card').getAttribute('href').split(/[?#]/)[0]), g = /^Game/.test(z.getAttribute('aria-label')), s = stars(k);
      setTimeout(() => { if (at !== z) return; by.innerHTML = g ? `<b>${HAS.quiz.includes(k) ? 'Challenge' : 'Game'}</b>` + list3(goalsOf(RULES[k] || {}), [0, 1, 2].map(i => i < s)) : '<b>Simulation</b>A star for each of three things to try. They are listed on the page.'; by.hidden = false;
        const q = z.getBoundingClientRect(), w = by.offsetWidth, h = by.offsetHeight; by.style.left = Math.max(8, Math.min(q.left, innerWidth - w - 8)) + 'px'; by.style.top = (q.bottom + 8 + h > innerHeight ? q.top - h - 8 : q.bottom + 8) + 'px'; }, 200);
    });
    list.addEventListener('pointerleave', () => { at = null; by.hidden = true; }); addEventListener('scroll', () => { at = null; by.hidden = true; }, { passive: true });
    form.onsubmit = e => {
      e.preventDefault(); const t = field.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); if (!t) { says.textContent = 'Type the four letters and numbers from your teacher.'; field.focus(); return; }
      const hit = codes().find(q => q[0] === t); if (!hit) { says.textContent = 'No page has that code. Check each letter and try again.'; field.focus(); field.select(); return; }
      says.textContent = ''; location.href = root + simLink(hit[1]) + (hit[2] ? '#game' : '');
    };
    field.oninput = () => { says.textContent = ''; };
    new MutationObserver(paint).observe(list, { childList: true }); paint();
    /* back from a game: the page can come out of the browser's memory with the old stars */
    addEventListener('pageshow', e => { if (e.persisted) { data = {}; load(); paint(); } });
    addEventListener('storage', e => { if (e.key === KEY || e.key === null) { data = {}; load(); paint(); } });
  }

  /* ==================== a simulation page */
  let last = '', goals = null, api = {};
  function page() {
    const panel = document.querySelector('.panel'), bar = document.querySelector('.vw'), name = nameOf(location.pathname), entry = SIMULATIONS.filter(s => nameOf(s.page) === name);
    if (!panel || !entry.length || !HAS.demo.includes(name) && !game(name)) return;
    const course = (document.querySelector('.cs [aria-current]') || {}).textContent, here = entry.find(s => s.course === course) || entry[0];
    const rule = RULES[name] || {}, isGame = game(name), gt = document.querySelector('.gt'), quiz = HAS.quiz.includes(name);
    const inGame = () => { if (!isGame) return false; const b = gt && gt.querySelectorAll('button')[1]; return !HAS.demo.includes(name) || !!b && b.getAttribute('aria-pressed') === 'true'; };
    const me = () => data[name] && typeof data[name] === 'object' ? data[name] : data[name] = {};

    style(LOOK + `
.st{border:1px solid var(--line);border-radius:14px;background:var(--bg)}
.st>summary{list-style:none;cursor:pointer;display:flex;align-items:center;gap:10px;min-height:48px;padding:8px 14px;border-radius:14px;font-size:16px;font-weight:750}
.st>summary::-webkit-details-marker{display:none}.st>summary::after{content:"";margin-left:auto;width:9px;height:9px;border:solid var(--mute);border-width:0 2.5px 2.5px 0;transform:rotate(45deg) translate(-2px,-2px)}.st[open]>summary::after{transform:rotate(-135deg)}
.st :focus-visible,.st>summary:focus-visible{outline:3px solid var(--cy,#22b8f0);outline-offset:2px}
.st-in{display:grid;gap:12px;padding:0 14px 14px}
.st ul{list-style:none;margin:0;padding:0;display:grid;gap:8px}.st li{display:grid;grid-template-columns:20px minmax(0,1fr);gap:9px;font-size:15px;line-height:1.4;font-weight:600;text-wrap:pretty}.st li svg{width:20px;height:20px}
.st-l{display:flex;flex-wrap:wrap;align-items:center;gap:6px;font-size:14px;font-weight:650}.st-l>b{font-weight:700;margin-right:2px}.st-l i{font-style:normal;display:inline-flex;align-items:center;justify-content:center;gap:3px;min-width:32px;height:30px;padding:0 7px;border:1px solid var(--line);border-radius:8px;background:var(--card);color:var(--mute);font-weight:700}
.st-l i.w{border-color:#1f8a4c;color:var(--ink)}.st-l u{flex-basis:100%;height:0}.st-l i svg{width:13px;height:13px;flex:none}
.st p{margin:0;font-size:14px;color:var(--mute)}.st p:empty{display:none}
.st-a{display:flex;flex-wrap:wrap;gap:8px}.st-a .btn{min-height:44px;padding:0 14px;font-size:15px;background:var(--card);display:inline-flex;align-items:center;text-decoration:none}
.vw .st-b{padding:0 7px;gap:6px;color:#e9eef6}.vw .st-b svg{width:22px;height:22px}.vw .st-b .st-r{gap:3px;vertical-align:0}.vw .st-b path+path{display:inline}html.full .vw .st-b{padding:0 8px}
/* a star that has just been earned: it fills, glows and says how many, for a few seconds. Nothing leaves the bar */
.vw .st-b.won,.vw .st-b.won:hover{background:#3a4a70;color:#fff}.st-w{font-weight:800}.st-b .n .f{transform-box:fill-box;transform-origin:center;animation:st-fill .7s .1s cubic-bezier(.2,.9,.3,1.2) both}.st-b .n{animation:st-glow 1.1s .1s ease-out 3}
@keyframes st-fill{0%{transform:scale(0)}60%{transform:scale(1.5)}100%{transform:none}}@keyframes st-glow{35%{filter:drop-shadow(0 0 6px #ffe14d) brightness(1.35);transform:scale(1.22)}}
@media(prefers-reduced-motion:reduce){.st-b .n,.st-b .n .f{animation:none}}
/* a narrow bar gives up the words beside its icons first, never the stars. The names stay for screen readers and in the tips */
.vw.t1 button,.vw.t1 .gi-b.gi-b{padding:0 7px!important}.vw.t1{gap:2px!important}html:not(.full) .vw.t2 :is(.vw-x,.vw-f)>span{display:none}.vw.t3 .st-q{display:none}.vw.t4:has(.won) .gi-b{display:none!important}.vw.t5 .st-w{display:none}.vw.t5 .st-b svg{width:18px;height:18px}
.sim>.st-tip{position:fixed;z-index:70}.st-v{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
.st-d{width:min(520px,calc(100vw - 24px));max-width:none;margin:auto;padding:20px;border:1px solid var(--line);border-radius:18px;background:var(--card);color:var(--ink);text-align:center;font:600 17px/1.4 "Hanken Grotesk",system-ui,sans-serif}.st-d::backdrop{background:rgba(5,8,16,.55)}
.st-d p{margin:0}.st-d b{display:block;margin:8px 0;font-size:min(110px,25vw);line-height:1.1;font-weight:850;letter-spacing:.08em;margin-right:-.08em}.st-d .btn{margin-top:16px;min-width:120px}
@media print{.st,.st-b,.st-tip{display:none!important}}`);

    const box = document.createElement('details'); box.className = 'st'; box.open = true;
    box.innerHTML = `<summary>Stars <span></span></summary><div class="st-in"><ul></ul><div class="st-l" hidden></div><p class="st-s"></p><div class="st-a">${CODES ? '<button type="button" class="btn" data-a="code">Class code</button>' : ''}${HAS.sheet.includes(name) ? `<a class="btn" data-a="sheet" target="_blank" rel="noopener" href="${root}worksheet.html?game=${name}&amp;course=${here.course}">Print a worksheet</a>` : ''}</div><p class="st-n"></p><p class="st-v" role="status"></p></div>`;
    const lab = panel.querySelector(':scope>.lab'); if (lab) lab.before(box); else panel.append(box);
    const q = s => box.querySelector(s), b = document.createElement('button'), ex = document.createElement('div'); b.className = 'st-b';
    if (bar) { const x = bar.querySelector('.vw-x'); if (x) x.before(b); else bar.append(b); }
    const sim = document.querySelector('.sim'), stage = document.querySelector('.stage'); sim.append(ex);
    const now3 = () => { const g = inGame(), s = get(name), on = g ? [0, 1, 2].map(i => i < stars(name)) : [1, 2, 4].map(k => !!((s.d | 0) & k)); return { g, s, on, n: on.filter(Boolean).length, texts: g ? goalsOf(rule) : goals ? goals.map(z => z[0]) : [] }; };
    /* beside the picture's bar with a mouse. On a phone it lies over the controls, so that it never covers the picture */
    const small = () => matchMedia('(max-width:880px),(max-width:960px) and (max-height:500px) and (orientation:landscape)').matches;
    const about = tip(b, ex, e => { const z = now3(); e.innerHTML = `<b>Stars in this ${z.g ? quiz ? 'challenge' : 'game' : 'simulation'}: ${z.n} of 3</b>` + list3(z.texts, z.on) + (z.g && rule.n ? '<p>New numbers count as a new first try.</p>' : '') + `<p>${kept()}</p>`; }, e => {
      Object.assign(e.style, { left: '', top: '', width: '', maxHeight: '' }); let r = b.getBoundingClientRect(), x = r.left, y = r.bottom + 8, w = 0;
      if (small()) { let s = stage.getBoundingClientRect(), p = panel.getBoundingClientRect(); const side = p.left >= s.right - 4;
        if (!side && innerHeight - s.bottom < 250 && !document.documentElement.classList.contains('full')) { scrollBy({ top: Math.max(0, Math.min((bar || stage).getBoundingClientRect().top, 250 - (innerHeight - s.bottom))), behavior: 'instant' }); s = stage.getBoundingClientRect(); }
        x = side ? p.left : 10; w = (side ? Math.min(p.right, innerWidth - 8) : innerWidth - 10) - x; y = side ? 8 : Math.min(s.bottom + 8, innerHeight - 150); e.style.width = w + 'px'; }
      else { w = e.offsetWidth; x = Math.max(8, Math.min(x, innerWidth - w - 8)); y = Math.max(8, Math.min(y, innerHeight - e.offsetHeight - 8)); }
      e.style.left = x + 'px'; e.style.top = y + 'px'; e.style.maxHeight = innerHeight - y - 8 + 'px'; });
    /* the bar on every width: words go first, stars stay */
    const fit = () => { if (!bar) return; const t = ['t1', 't2', 't3', 't4', 't5']; bar.classList.remove(...t); const wide = () => { const e = [...bar.children].map(z => z.getBoundingClientRect()).filter(q => q.width); return e.length && Math.max(...e.map(q => q.right)) > bar.getBoundingClientRect().right - (parseFloat(getComputedStyle(bar).paddingRight) || 0) + 1; }; for (const c of t) { if (!wide()) break; bar.classList.add(c); } };
    addEventListener('resize', fit); if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
    const sheet = q('[data-a=sheet]');

    let won = null; /* while a new star shows: how many there were before it */
    function draw() {
      const { g, s, on, n, texts } = now3();
      const set = (e, h) => { if (e._h !== h) e.innerHTML = e._h = h; };
      set(q('summary span'), row(n)); b.classList.toggle('won', won !== null); set(b, row(n, 'Stars', 1, won ?? 3) + (won !== null ? `<span class="st-w">${n} of 3 stars</span>` : '<span class="st-q" aria-hidden="true">?</span>')); fit(); set(q('ul'), texts.map((t, i) => `<li>${star(on[i])}<span>${t}<span hidden>${on[i] ? ', done' : ''}</span></span></li>`).join(''));
      const lv = q('.st-l'); lv.hidden = !(g && rule.n);
      if (g && rule.n) { const chip = i => { const v = (s.l || {})[i], t = rule.names ? rule.names[i - 1] : i; return `<i class="${v ? 'w' : ''}" role="img" aria-label="${rule.noun} ${t}: ${v === 2 ? 'beaten on the first try' : v ? 'beaten' : 'not yet'}">${v === 2 ? star(1) : v ? TICK : ''}${t}</i>`; }, up = t => t && t[0].toUpperCase() + t.slice(1);
        const k = rule.groups ? rule.n / rule.groups.length : rule.n; set(lv, (rule.groups || [up(rule.names && !/^\d/.test(rule.names[0]) ? '' : many(rule)) || '']).map((t, j) => (j ? '<u></u>' : '') + (t ? `<b>${t}</b>` : '') + Array.from({ length: k }, (z, i) => chip(j * k + i + 1)).join('')).join('')); }
      set(q('.st-s'), g ? rule.n && !rule.best ? n === 2 ? 'You can play any of them again for a new first try.' : '' : (z => z ? z[0].toUpperCase() + z.slice(1) + '.' : '')(bestOf(name, rule)) : '');
      set(q('.st-n'), kept()); if (sheet) sheet.hidden = !g;
    }
    let quiet = 0;
    function earned(was) { save(); const now = now3().n; if (now <= was) return draw(); about.close(); won = null; draw(); won = was; draw(); q('.st-v').textContent = now === 3 ? 'That’s all three stars!' : `You earned a star. ${now} of 3 stars.`; clearTimeout(quiet); quiet = setTimeout(() => { won = null; q('.st-v').textContent = ''; draw(); }, 5000); }

    /* ---- the game */
    const slip = {}, clean = () => { for (const k in slip) slip[k] = 0; };
    function judge(was) { me().g = stars(name); earned(was); }
    const level = () => rule.n ? rule.at ? rule.at() : said(/(?:Round|Swing|Throw|Jump|Door|Run|Shift) (\d+)/)() : 0;
    function round(won, say = '') {
      const at = level(); if (!won) { slip[at] = 1; return; }
      const s = me(), was = stars(name); s.w = (s.w || 0) + 1;
      if (rule.n && at >= 1 && at <= rule.n) { s.l = s.l || {}; s.l[at] = Math.max(s.l[at] || 0, slip[at] ? 1 : 2); }
      slip[at] = 0; if (rule.best) { const m = rule.best[0].exec(say); if (m) s.b = Math.max(s.b || 0, +m[1]); } judge(was);
    }
    /* fresh numbers are a fresh first try: a button for new ones, a round picked again, or a game that deals new ones after a miss */
    document.addEventListener('click', e => { const z = e.target.closest && e.target.closest('button'); if (!z || !panel.parentElement.contains(z)) return;
      if (/^(gnew|nt|nh)$/.test(z.id) || z.closest('#gseg,#gk') || /^(New|Next) /.test(text(z)) || rule === cross && z.id === 'ggo' && ['gx', 'gh', 'gt'].every(i => $(i).disabled)) clean(); }, true);
    if (isGame && window.Game && Game.say) {
      const say = Game.say, done = Game.done; let pend = null; last = Game.text || '';
      /* a win is counted once its line is up, because the best score is in the line */
      const settle = t => { if (!pend) return; const p = pend; pend = null; clearTimeout(p.t); round(p.won, t); };
      Game.done = won => { done.call(Game, won); if (rule.by === 'say') return; if (rule.win) { if (!won) round(false); return; } settle(''); pend = { won, t: setTimeout(() => settle(''), 400) }; };
      Game.say = (t, kind = '') => { const fresh = t !== Game.text || kind !== Game.kind; say.call(Game, t, kind); if (!fresh) return;
        if (pend && kind) settle(t); else if (Game.on !== false && kind && rule.by === 'say') round(kind === 'win', t); else if (rule.win && kind === 'win' && rule.win.test(t)) round(true, t);
        if (!kind && t) { const o = last; last = t; if (rule.n && !level()) last = o; } /* a line like Heave! doesn't say which round it is, so the last one that did still counts */
        if (/The goose has moved/.test(t)) setTimeout(clean, 450); if (small()) about.close(); };
    } else if (isGame) {
      /* pages with a score of their own. They are looked at twice a second */
      let old = null;
      const look = { 'three-point-shot': () => { const t = [...panel.querySelectorAll('.tile')].find(z => /^Spots made/.test(text(z))), m = t && /(\d+) of (\d+)/.exec(text(t.querySelector('b'))); return m && [+m[1], +m[2]]; },
        'collisions-2d': () => { const m = /from (\d+) shots?/.exec(text($('score'))); return m && [old && +m[1] > old[1] ? old[0] + (text($('go')) === 'Next shot' ? 1 : 0) : old ? old[0] : 0, +m[1]]; } }[name] || (() => { const m = /: (\d+) of (\d+)/.exec(text($('score'))); return m && [+m[1], +m[2]]; });
      setInterval(() => {
        if (document.hidden || !inGame()) return;
        if (rule.quiz) { const h = document.querySelector('#quiz h2'), m = h && /^(\d+) out of 10$/.exec(text(h)); if (!m) { old = null; return; } if (old) return; old = 1; const s = me(); if (+m[1] > (s.b || 0)) { const was = stars(name); s.b = +m[1]; judge(was); } return; }
        const now = look(); if (!now) return; if (old && now[1] > old[1]) { const w = now[0] - old[0]; if (w > 0) for (let i = 0; i < w; i++) round(true); else round(false); } old = now;
      }, 500);
    }

    /* ---- the simulation: three small things to try. They count only after someone has touched the page, and once the hand is still */
    if (HAS.demo.includes(name)) {
      const s = document.createElement('script'); s.src = root + 'assets/stars-goals.js?v=' + V; s.onload = () => { goals = (window.StarGoals || {})[name] || null; if (goals) { goals = goals.map(g => g === 'mystery' ? ['Answer the Predict first question, or solve the Mystery in Lab tools'] : g === 'predict' ? ['Answer the Predict first question'] : g); watch(); } draw(); }; document.head.append(s);
    }
    function watch() {
      const flat = e => text(e).replace(/\u00a0/g, ' '), plain = v => String(v).replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&');
      let touched = 0, since = 0; const did = {}, mem = goals.map(() => ({})), put = {}, now = () => performance.now();
      if (window.Lab && Lab.put) { const f = Lab.put; Lab.put = (k, v) => { put[k] = String(v); f(k, v); }; const g = Lab.tiles; Lab.tiles = a => { for (const z of a) put[flat({ textContent: plain(z[0]) })] = plain(z[1]); return g(a); }; }
      const real = e => (e.isTrusted || window.StarTest) && !(e.target.closest && e.target.closest('.pf,.pf-r'));
      /* what things were like before the first change, for the goals that compare */
      const first = () => { if (!touched) goals.forEach((g, i) => { if (g[1]) try { g[1](h, mem[i]); } catch (e) {} }); };
      const mine = e => box.contains(e.target) || b.contains(e.target) || ex.contains(e.target);
      sim.addEventListener('input', e => { if (real(e) && !inGame()) first(), touched = since = now(); }, true);
      for (const k of ['pointerdown', 'pointerup', 'keydown']) sim.addEventListener(k, e => { if (real(e) && !inGame() && !mine(e)) first(), touched = since = now(); }, true);
      sim.addEventListener('click', e => { if (!real(e) || inGame()) return; const z = e.target.closest && e.target.closest('button'); if (!z || mine(e)) return; const p = z.id || (z.closest('[id]') || {}).id + '>' + (z.dataset.v ?? Object.values(z.dataset)[0] ?? ''); did[p] = (did[p] || 0) + 1; touched = since = now(); }, true);
      const num = t => { if (window.Lab && Lab._) { const q = Lab._.parse(t); return q ? q.n : NaN; } const m = /^([−-]?[\d,]*\.?\d+)/.exec(t || ''); return m ? +m[1].replace('−', '-').replace(/,/g, '') : NaN; };
      const h = {
        t: k => { for (const z of panel.querySelectorAll('.tile')) { const l = z.querySelector('span'); if (l && flat(l).startsWith(k) && !z.closest('[hidden]')) return flat(z.querySelector('b')); } if (k in put) return put[k]; const w = Object.keys(put).find(j => j.startsWith(k)); return w ? put[w] : ''; },
        r: k => num(h.t(k)), v: id => { const e = $(id); return !e ? NaN : e.type === 'checkbox' ? e.checked : e.value === '' || isNaN(e.value) ? e.value : +e.value; },
        on: sel => { const e = document.querySelector(sel); return !!e && e.getAttribute('aria-pressed') === 'true'; }, did, now, box: () => panel, last: () => since,
        /* true once the test has held for this many seconds */
        held: (m, ok, sec) => { if (!ok) { m.h = 0; return false; } m.h = m.h || now(); return now() - m.h >= sec * 1000; },
        /* two different trials: same(m, [setting, reading], apart, near) is true when an earlier trial had a setting at least apart away and a reading within near */
        same: (m, a, b, apart, near) => { if (!isFinite(a) || !isFinite(b)) return false; m.p = m.p || []; if (m.p.some(([c, d]) => Math.abs(c - a) >= apart && Math.abs(d - b) <= near)) return true; if (!m.p.some(([c, d]) => c === a && d === b)) { m.p.push([a, b]); if (m.p.length > 40) m.p.shift(); } return false; },
      };
      const win = i => { const s = me(), was = bits(s.d); if ((s.d | 0) & 1 << i) return; s.d = (s.d | 0) | 1 << i; earned(was); };
      const lab = panel.querySelector('.lab-card');
      document.addEventListener('predicted', e => { touched = 0; if (!e.detail.again) goals.forEach((g, i) => { if (!g[1]) win(i); }); }); /* the question that opens with a simulation, from predict.js */
      if (lab) new MutationObserver(() => { if (!lab.classList.contains('hit')) return; goals.forEach((g, i) => { if (!g[1] && (/Mystery/.test(g[0]) ? lab.querySelector('.lab-ans') : lab.querySelector('.lab-pick'))) win(i); }); }).observe(lab, { attributes: true, attributeFilter: ['class'] });
      const check = () => { if (!touched || window.PredictFirst && PredictFirst.busy || document.hidden || inGame() || now() - since < 450 || lab && !lab.hidden && lab.querySelector('.lab-pick')) return; goals.forEach((g, i) => { if (!g[1] || (get(name).d | 0) & 1 << i) return; let ok = false; try { ok = g[1](h, mem[i]); } catch (e) {} if (ok) win(i); }); };
      setInterval(check, 300); api.check = check; api.h = h;
    }

    /* ---- the class code, large enough to read from the back of the room */
    if (CODES) q('[data-a=code]').onclick = () => { const g = inGame(), d = document.createElement('dialog'); d.className = 'st-d'; d.setAttribute('aria-label', 'Class code'); d.innerHTML = `<p>${here.title}${isGame ? ', ' + (g ? quiz ? 'Physics challenge' : 'Physics game' : 'Simulation') : ''}</p><b>${code(here, g ? 1 : 0)}</b><p>Type this class code on the front page.</p><button type="button" class="btn acc">Close</button>`; d.querySelector('button').onclick = () => d.close(); d.onclose = () => d.remove(); d.addEventListener('click', e => { if (e.target === d) d.close(); }); document.body.append(d); d.showModal(); };

    if (gt) new MutationObserver(draw).observe(gt, { attributes: true, subtree: true, attributeFilter: ['aria-pressed'] });
    addEventListener('storage', e => { if (e.key === KEY || e.key === null) { data = {}; load(); draw(); } });
    draw(); api.draw = draw; api.round = round; api.level = level;
  }

  if (/\/sph\du\//.test(location.pathname)) { if (document.readyState === 'loading') addEventListener('DOMContentLoaded', page); else page(); } else if ($('list')) front(); else addEventListener('DOMContentLoaded', front);
  return { get data() { return data; }, codes, code, got, most, stars, CODES, HAS, RULES, goalsOf, api, V };
})();
