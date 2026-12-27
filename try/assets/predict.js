/* Predict first: one short question when a simulation opens. A tap on an answer runs the demo at the settings that show who is right, and a
   line under the picture says what happened and why. The questions are in predict-list.js.
   On a computer the question is a card on the picture, placed so that it doesn't hide what it asks about. On a phone it stands under the picture.
   It belongs to the Simulation tab. A game never shows it. Nothing is sent, and guesses aren't kept.
   Skip, or using any control, closes the question and puts every setting back. It asks once each time a page is opened. The small button
   "Predict first" on the window's bar asks again, and there a teacher can stop it from asking on this device (saved as 'predict' = 'off').
   While a question is up the picture stands still. With reduced motion on, the demo jumps straight to the end of its run. */
(() => {
  const start = () => {
    const stage = document.querySelector('.stage'), panel = document.querySelector('.panel'), bar = document.querySelector('.vw'), list = window.PREDICT || {};
    const bits = location.pathname.replace(/\.html$/, '').split('/').slice(-2), Q = list[bits.join('/')] || list[bits[1]];
    if (!stage || !panel || !bar || !Q || document.querySelector('.pf-b')) return;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches, find = s => document.querySelector(/^[\w-]+$/.test(s) ? '#' + s : s);
    const tabs = document.querySelector('.gt'), game = tabs && tabs.querySelectorAll('button')[1], playing = () => !!game && game.getAttribute('aria-pressed') === 'true';

    /* ---------- the page's clock. Every picture the page asks for goes through here, so that time can stand still or run ahead */
    const frame = window.requestAnimationFrame.bind(window), drop = window.cancelAnimationFrame.bind(window);
    let queue = [], id = 1e6, asked = false, now = null, off = 0, held = false, back = false, job = null;
    window.requestAnimationFrame = fn => { queue.push([++id, fn]); if (!asked) { asked = true; frame(tick); } return id; };
    window.cancelAnimationFrame = n => { const i = queue.findIndex(q => q[0] === n); if (i < 0) drop(n); else queue.splice(i, 1); };
    const draw = () => { const q = queue; queue = []; for (const [, fn] of q) try { fn(now); } catch (e) { console.error(e); } };
    function tick(t) {
      asked = false; if (held) { if (now === null) now = t; } else { if (back) { off = t - now; back = false; } now = t - off; }
      draw(); if (job && !still) step(); if (job && still) { for (let i = 0; i < 90 && job; i++) { now += 1000 / 30; draw(); if (job) step(); } off = t - now; if (job && !asked) { asked = true; frame(tick); } }
    }
    /* a moment of the page's own time, all at once: enough for a picture to settle after its settings change */
    const settle = sec => { if (now === null) return; for (let i = 0; i < sec * 30; i++) { now += 1000 / 30; draw(); } back = true; };
    const quiet = {}, sounds = () => { try { return Sfx; } catch (e) { return null; } };
    const hold = v => {
      if (v === held) return; held = v; if (!v && now !== null) back = true; const s = sounds(); if (!s) return;
      for (const k of ['play', 'soon', 'hold']) if (v ? typeof s[k] === 'function' : quiet[k]) { if (v) { quiet[k] = s[k]; s[k] = () => {}; } else { s[k] = quiet[k]; delete quiet[k]; } }
      if (v && s.cut) s.cut(0.05);
    };

    /* ---------- the page's controls and readings */
    const put = (k, v) => { const e = find(k); if (!e) return; if (e.type === 'checkbox') { if (e.checked === !!v) return; e.checked = v; } else e.value = v; for (const n of ['input', 'change']) e.dispatchEvent(new Event(n, { bubbles: true })); };
    const press = s => { const b = find(s); if (!b || b.getAttribute('aria-pressed') === 'true') return; const d = b.disabled; b.disabled = false; b.click(); if (d) b.disabled = true; };
    const apply = q => { for (const s of q.tap || []) press(s); for (const k in q.set || {}) put(k, q.set[k]); };
    const text = e => e.textContent.replace(/[\u00a0\s]+/g, ' ').trim();
    const reading = k => {
      for (const t of panel.querySelectorAll('.tile')) if (!t.closest('[hidden]') && text(t.firstElementChild).startsWith(k)) return text(t.lastElementChild);
      const e = /^[#.]/.test(k) && find(k); if (e) return text(e); const r = window.Lab && Lab._ && Lab._.exact(k); if (!r) return '';
      return (r.n / 10 ** r.p).toFixed(r.dec).replace('-', '−') + (r.p ? ' × 10' + String(r.p).replace('-', '⁻').replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]) : '') + (r.unit ? ' ' + r.unit : '');
    };
    const num = k => { const m = /^[^\d−-]*([−-]?[\d,]*\.?\d+)/.exec(reading(k)); return m ? +m[1].replace('−', '-').replace(/,/g, '') : NaN; };
    const shows = k => { const m = /-?[\d.,]+/.exec(reading(k)); return !!m && !isNaN(parseFloat(m[0])); };
    /* every setting as it was before the question, to put back on Skip */
    let was = null; const mine = e => !e.closest('.lab,.st,.gt') && e.type !== 'hidden' && !e.closest('.pf');
    const note = () => { was = { v: [...panel.querySelectorAll('input,select')].filter(mine).map(e => [e, e.type === 'checkbox' ? e.checked : e.value]), b: [...panel.querySelectorAll('[aria-pressed=true]')].filter(mine), p: [...panel.querySelectorAll('button')].filter(b => /^(Play|Pause)$/.test(text(b))).map(b => [b, text(b)]) }; };
    const restore = () => {
      if (!was) return; const w = was; was = null; for (const b of w.b) if (b.getAttribute('aria-pressed') !== 'true') b.click();
      for (const [e, v] of w.v) if ((e.type === 'checkbox' ? e.checked : e.value) !== v) { if (e.type === 'checkbox') e.checked = v; else e.value = v; for (const n of ['input', 'change']) e.dispatchEvent(new Event(n, { bubbles: true })); }
      for (const s of Q.undo || []) press(s); settle(0.6); for (const [b, t] of w.p) if (text(b) !== t && /^(Play|Pause)$/.test(text(b))) b.click();
    };

    /* ---------- how it looks */
    const css = document.createElement('style');
    css.textContent = `
.pf{position:relative;z-index:25;padding:11px 14px 4px;border-top:4px solid #ffd60a;background:var(--card);color:var(--ink);font:600 16px/1.3 "Hanken Grotesk",system-ui,sans-serif}
.pf-q{margin:0 0 10px;font-size:18px;line-height:1.27;font-weight:750;text-wrap:balance}
.pf-a{display:grid;gap:7px}
.pf-a button{min-height:44px;margin:0;padding:7px 12px;border:2px solid var(--line);border-radius:12px;background:var(--bg);color:var(--ink);font:700 16px/1.18 "Hanken Grotesk",system-ui,sans-serif;text-wrap:balance;cursor:pointer;touch-action:manipulation}
.pf-a button:hover{border-color:#0f1520;background:#ffe98a;color:#0f1520}
.win.pf-win.pf-win{position:relative;top:0}
/* where there is room: a card on the picture */
.stage.pf-on.pf-w{position:relative!important;display:grid!important}.stage.pf-on.pf-w>*{grid-area:1/1}.stage.pf-on.pf-w>canvas{align-self:start}
.pf-w .pf{display:flex;flex-direction:column;justify-content:flex-end;align-items:center;padding:16px;border:0;background:rgba(8,14,30,.2)}
.pf-w .pf-c{position:relative;width:min(100%,620px);padding:15px 18px 8px;border-radius:16px;background:var(--card);box-shadow:0 8px 26px rgba(5,10,20,.45)}.pf-w .pf-q{margin-bottom:11px;font-size:20px}.pf-w .pf-a{grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:9px}
.pf-w .pf.pf-left,.pf-w .pf.pf-right{justify-content:center;align-items:flex-start}.pf-w .pf.pf-top{justify-content:flex-start;padding-top:12px}.pf-w .pf.pf-right{align-items:flex-end}.pf-w :is(.pf-left,.pf-right) .pf-c{width:min(46%,320px)}.pf-w .pf-wide .pf-c{width:min(100%,770px)}.pf-w :is(.pf-left,.pf-right) .pf-a{grid-template-columns:minmax(0,1fr)}
.pf-f{display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:40px;margin-top:2px}
.pf-f .pf-s{min-height:40px;margin:0 -8px 0 auto;padding:0 12px;border:0;background:none;color:var(--mute);font:700 15px/1 "Hanken Grotesk",system-ui,sans-serif;text-decoration:underline;text-underline-offset:4px;cursor:pointer}
.pf-f label{display:flex;align-items:center;gap:8px;min-height:40px;color:var(--mute);font-size:14px;line-height:1.2;cursor:pointer}.pf-f input{flex:none;width:20px;height:20px;margin:0;accent-color:#22b8f0}
/* on a wide card Skip stands in the corner, so that the card stays low */
.pf-w .pf:not(.pf-left,.pf-right) .pf-c{padding-bottom:15px}.pf-w .pf:not(.pf-left,.pf-right) .pf-q{padding:0 60px}.pf-w .pf:not(.pf-left,.pf-right) .pf-f{min-height:0;margin:0}.pf-w .pf:not(.pf-left,.pf-right) .pf-s{position:absolute;right:16px;top:8px;margin:0}.pf-w .pf:not(.pf-left,.pf-right) label{margin:6px 0 -9px}.pf-w .pf-q{text-align:center}.pf-w :is(.pf-left,.pf-right) .pf-q{text-align:left}
.pf :focus-visible,.pf-r :focus-visible{outline:3px solid #22b8f0;outline-offset:2px}
/* the line under the picture. It keeps its height from the tap on, so that the picture moves only once */
.pf-r{position:relative;z-index:1;display:grid;padding:9px 44px 10px 14px;background:#1a2338;color:#e9eef6;font:600 15px/1.35 "Hanken Grotesk",system-ui,sans-serif}.pf-r>*{grid-area:1/1}
.pf-r p{margin:0;text-wrap:balance}.pf-r .pf-g{display:flex;align-items:center;gap:7px;color:#b9c5d9;font-size:14px}.pf-g svg{flex:none}.pf-r .pf-t{font-size:17px;line-height:1.28;font-weight:800;color:#fff}
.pf-r .pf-m{align-self:center;color:#ffe04a;font-size:17px;font-weight:750}.pf-r.on .pf-m,.pf-r:not(.on) .pf-d{visibility:hidden}
.pf-l{display:flex;flex-wrap:wrap;gap:0 18px;margin-bottom:-8px}.pf-l button{min-height:36px;margin:0;padding:0;border:0;background:none;color:#ffe04a;font:700 14.5px/1 "Hanken Grotesk",system-ui,sans-serif;text-decoration:underline;text-underline-offset:4px;cursor:pointer}
.pf-r .pf-x{grid-area:auto;position:absolute;right:2px;top:2px;width:44px;height:44px;margin:0;border:0;background:none;color:#cdd6e6;cursor:pointer}
.vw .pf-b{margin-right:auto}.vw .pf-b[aria-expanded=true]{background:#ffd60a;color:#0f1520}.vw .gi-b:not([hidden])~.pf-b{display:none}
.panel.pf-lock{opacity:.5;pointer-events:none}
@media(max-width:960px) and (max-height:500px) and (orientation:landscape){.pf{padding:6px 12px 0}.pf-w .pf{padding:6px}.pf-w .pf-c{padding:9px 12px 2px}.pf-q,.pf-w .pf-q{margin-bottom:8px;font-size:16px}.pf-a{grid-template-columns:repeat(var(--n),minmax(0,1fr))}.pf-a button{padding:4px 8px;font-size:15px}.pf-f{margin-top:0}.pf-r{padding-top:6px;padding-bottom:7px;font-size:14px}.pf-r .pf-t{font-size:15.5px}}
@media(prefers-reduced-motion:no-preference){.pf{animation:pf-in .16s ease-out}@keyframes pf-in{from{opacity:0}}}
@media print{.pf,.pf-r{display:none}}`;
    document.head.append(css);

    /* ---------- the question */
    let card = null, line = null, seen = false; const picks = Q.a.map(s => s.replace(/^\*/, '')), right = Q.a.findIndex(s => s[0] === '*');
    const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; if (tag === 'button') e.type = 'button'; return e; };
    const tie = s => s.replace(/(\d) (?=(?:m|cm|mm|nm|km|s|N|J|kg|g|Hz|V|A|Ω|W|T|°C)\b)/g, '$1\u00a0').replace(/ (\S{1,6})$/, '\u00a0$1'), ask = () => { try { return localStorage.getItem('predict') !== 'off'; } catch (e) { return true; } };
    /* a card on the picture, or a strip under it on a phone. The picture gives up some height for a strip, always the same on a phone held upright, so that it doesn't jump between the question and the answer */
    const flat = matchMedia('(max-width:960px) and (max-height:500px) and (orientation:landscape)'), win = stage.closest('.win'), wide = () => stage.classList.toggle('pf-w', stage.clientWidth >= 520); let gave = 0;
    const room = h => { if (window.footH === h) return; window.footH = h; dispatchEvent(new Event('resize')); };
    const give = () => { const w = wide(), h = card ? w ? 0 : flat.matches ? card.offsetHeight : 140 : line ? w || flat.matches ? line.offsetHeight : 140 : 0; if (win) win.classList.toggle('pf-win', !!card && !w && !flat.matches); if (playing()) { if (!h) gave = 0; return; } /* the game's own strip has the say there */ if (h === gave && (window.footH || 0) === h) return; if (h || (window.footH || 0) === gave) room(h); gave = h; };
    /* the choices have to be on the screen. The page never scrolls past the tabs for them */
    const reach = () => { if (!card || document.documentElement.matches('.full')) return; const top = (tabs || win || stage).getBoundingClientRect().top, by = card.getBoundingClientRect().bottom + 8 - innerHeight; if (by > 0 && top > 0) scrollBy({ top: Math.min(by, top), behavior: still ? 'auto' : 'smooth' }); };
    const btn = el('button', 'pf-b', 'Predict first'); btn.title = 'Guess what will happen, then watch the demo'; btn.setAttribute('aria-expanded', 'false');
    { const h = bar.querySelector('.gi-b'); if (h) h.after(btn); else bar.prepend(btn); }

    function open(byHand) {
      close(); seen = true; const o = panel.querySelector('.lab [data-m=off]'), r = panel.querySelector('.lab-real'); if (o && o.getAttribute('aria-pressed') !== 'true') o.click(); if (r && r.checked) r.click();
      note(); hold(false); apply(Q); settle(1.5); hold(true);
      card = el('div', 'pf' + (Q.at || '').replace(/(\w+)/g, ' pf-$1').replace(/ +/g, ' '), `<div class="pf-c" role="dialog" aria-labelledby="pf-q"><h2 class="pf-q" id="pf-q">${tie(Q.q)}</h2><div class="pf-a" style="--n:${picks.length}"></div><div class="pf-f">${byHand ? '<label><input type="checkbox">Ask when a demo opens on this device</label>' : ''}</div></div>`);
      picks.forEach((p, i) => { const b = el('button', '', tie(p)); b.onclick = () => run(i); card.querySelector('.pf-a').append(b); });
      const s = el('button', 'pf-s', 'Skip'); s.onclick = () => { skip(); btn.focus({ preventScroll: true }); }; card.querySelector('.pf-f').append(s);
      const c = card.querySelector('input'); if (c) { c.checked = ask(); c.onchange = () => { try { localStorage.setItem('predict', c.checked ? 'on' : 'off'); } catch (e) {} }; }
      /* a press on the question is not a press on the picture under it */
      for (const n of ['pointerdown', 'pointerup', 'click', 'touchstart', 'mousedown', 'wheel']) card.addEventListener(n, e => e.stopPropagation(), { passive: true });
      stage.classList.add('pf-on'); stage.append(card); give(); reach(); btn.setAttribute('aria-expanded', 'true'); if (byHand) card.querySelector('.pf-a button').focus({ preventScroll: true });
    }
    const shut = () => { if (!card) return false; card.remove(); card = null; btn.setAttribute('aria-expanded', 'false'); stage.classList.remove('pf-on'); hold(false); return true; };
    const skip = () => { if (shut()) { give(); restore(); } };
    function close() { stop(); if (line) { line.remove(); line = null; } give(); }
    const stop = () => { job = null; panel.classList.remove('pf-lock'); panel.removeAttribute('inert'); };

    /* ---------- the run. Q.run is a list of steps, one after the other:
       '#go'                  presses that button
       { pv: 20 }             changes settings at once
       ['pv', 5, 25, 2]       moves a slider from 5 to 25 in 2 s
       3                      waits 3 s
       '!#go'                 presses it even if it is the choice already on
       'wait Range'           waits until that reading shows a number, 'wait Range 0.5' and half a second more
       'until Height < 5'     waits until that reading is below (or >, above) a number
       'mark'                 from here on, {was Range} is what the page reads now */
    let first = {};
    function step() {
      const j = job; if (!j) return; const t = now / 1000;
      while (job === j) {
        const s = Q.run[j.i]; if (s === undefined) return done(); if (j.at === null) j.at = t; const u = t - j.at;
        if (typeof s === 'number') { if (u < s) return; }
        else if (Array.isArray(s)) { const [k, a, b, sec = 1.6] = s, q = still ? 1 : Math.min(1, u / sec), e = find(k), g = +e.step || 1, v = a + (b - a) * q * q * (3 - 2 * q); put(k, q === 1 ? b : +(Math.round((v - (+e.min || 0)) / g) * g + (+e.min || 0)).toFixed(6)); if (q < 1) return; }
        else if (typeof s === 'object') { for (const k in s) put(k, s[k]); }
        else if (s.startsWith('wait ')) { const m = /^wait (.*?)(?: ([\d.]+))?$/.exec(s); if (j.ok === null) { if (!shows(m[1]) && u < 20) return; j.ok = t; } if (t - j.ok < +(m[2] || 0)) return; }
        else if (s.startsWith('until ')) { const m = /^until (.*) ([<>]) ([-\d.]+)$/.exec(s), v = num(m[1]); if (!(m[2] === '<' ? v < +m[3] : v > +m[3]) && u < 25) return; }
        else if (s === 'mark') { for (const k of names()) first[k] = reading(k); }
        else if (s[0] === '!') { const b = find(s.slice(1)); if (b) b.click(); }
        else press(s);
        j.i++; j.at = j.ok = null; if (typeof s !== 'number' && !/^(wait |until |mark)/.test(s)) return; /* the page draws once before the next step */
      }
    }
    const fill = s => tie(s.replace(/\{(was )?([^}]+)\}/g, (m, w, k) => ((w ? first[k] : reading(k)) || '?').replace(/ (?=.{0,14}$)/g, '\u00a0')));
    const names = () => [...(Q.say + Q.why).matchAll(/\{was ([^}]+)\}/g), ...String(Q.test || '').matchAll(/\bw\('([^']+)'\)/g)].map(m => m[1]);
    function run(i, again) {
      shut(); was = null; document.dispatchEvent(new CustomEvent('predicted', { detail: { right: i === right, again: !!again } })); /* for the stars: an answer counts, Skip doesn't */ if (again) { stop(); apply(Q); }
      if (!line) {
        line = el('div', 'pf-r', '<div class="pf-d"></div><p class="pf-m">Watch the demo.</p>'); line.setAttribute('role', 'status'); const x = el('button', 'pf-x', '<svg width="14" height="14" aria-hidden="true"><path d="M2 2l10 10M12 2L2 12" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>'); x.setAttribute('aria-label', 'Close'); x.onclick = close; line.append(x);
        for (const n of ['pointerdown', 'pointerup', 'click', 'touchstart', 'mousedown']) line.addEventListener(n, e => e.stopPropagation(), { passive: true });
        stage.append(line);
      }
      const ok = i === right, d = line.querySelector('.pf-d'); line.classList.remove('on');
      const tell = () => { d.innerHTML = `<p class="pf-g">${ok ? '<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><circle cx="9" cy="9" r="9" fill="#3ddc84"/><path d="M4.800 9.400l2.900 2.900 5.500-6.200" fill="none" stroke="#0f1520" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/></svg>You guessed it.' : `You guessed: ${tie(picks[i])}.`}</p><p class="pf-t">${fill(Q.say)}</p><p>${fill(Q.why)}</p><div class="pf-l"></div>`; };
      tell(); const links = () => { const l = d.querySelector('.pf-l'), a = el('button', '', 'Watch again'); a.onclick = () => run(i, true); l.append(a); const p = panel.querySelector('.lab [data-m=predict]'); if (p) { const m = el('button', '', 'More questions'); m.onclick = () => { close(); const b = p.closest('details'); b.open = true; p.click(); b.scrollIntoView({ block: 'start', behavior: still ? 'auto' : 'smooth' }); }; l.append(m); } };
      links(); give();
      panel.classList.add('pf-lock'); panel.setAttribute('inert', ''); first = {}; const need = names();
      job = { i: 0, at: null, ok: null }; line._tell = () => { tell(); links(); line.classList.add('on'); give(); };
      for (const k of need) first[k] = reading(k); if (!asked) { asked = true; frame(tick); }
    }
    function done() { stop(); if (line) line._tell(); }

    btn.onclick = () => { if (card) skip(); else open(true); };
    /* any control on the page is another way to say Skip */
    for (const n of ['pointerdown', 'keydown']) panel.addEventListener(n, e => { if (card && !(n === 'keydown' && ['Tab', 'Shift'].includes(e.key))) skip(); }, true);
    document.addEventListener('keydown', e => { if (e.key !== 'Escape' || !card || e.defaultPrevented || document.querySelector('dialog[open]')) return; e.preventDefault(); skip(); }, true);
    addEventListener('resize', () => { if (card || line) give(); });
    /* on a phone the line goes once a control has been used, to make room */
    for (const n of ['change', 'click']) panel.addEventListener(n, e => { if (line && !job && !stage.classList.contains('pf-w') && !e.target.closest('.lab,summary')) setTimeout(() => { if (!job) close(); }); });
    /* it comes with the simulation and goes when the game opens */
    const sync = () => { const p = playing(); btn.hidden = p; if (p) { skip(); close(); } else if (!seen && ask()) open(false); };
    if (game) new MutationObserver(sync).observe(game, { attributes: true, attributeFilter: ['aria-pressed'] });
    window.PredictFirst = { Q, open, run, skip, close, get busy() { return !!card || !!job; }, get first() { return first; }, reading, num };
    /* the page's own script has drawn its first picture by now, or draws it in a moment */
    let tries = 0; const ready = () => { const c = stage.querySelector('canvas'); if (now === null || !c || !c.width) { if (tries++ < 200) return frame(ready); } sync(); }; frame(ready);
  };
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', () => setTimeout(start)); else start();
})();
