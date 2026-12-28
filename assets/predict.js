/* Predict first, in Lab tools: a student guesses, the demo runs at the settings that show who is right, and then the student picks the reason from three.
   The questions are in predict-list.js. lab.js shows its card and calls the five functions given to Lab.first(), at the end of this file.
   Nothing opens by itself, nothing is typed, nothing is sent and guesses aren't kept.
   While a question is up the page starts from its opening settings, and the picture stands still until the guess. On Close, on another tool and
   on the game's tab, every setting goes back to where the student had it. With reduced motion on, the demo jumps straight to the end of its run. */
(() => {
  const start = () => {
    const stage = document.querySelector('.stage'), panel = document.querySelector('.panel'), list = window.PREDICT || {};
    const bits = location.pathname.replace(/\.html$/, '').split('/').slice(-2), found = list[bits.join('/')] || list[bits[1]], all4 = [].concat(found || []);
    let Q = all4[0]; /* a page with a toggle has a list of questions. on: the button that belongs to one, and the one whose button is pressed is asked */
    if (!stage || !panel || !Q || !window.Lab || !Lab.first || window.PredictFirst) return;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches, find = s => document.querySelector(/^[\w-]+$/.test(s) ? '#' + s : s);

    /* ---------- the page's clock. From the first question on, every picture the page asks for goes through here, so that time can stand still or run ahead */
    const frame = window.requestAnimationFrame.bind(window), drop = window.cancelAnimationFrame.bind(window);
    let queue = [], id = 1e6, asked = false, now = null, off = 0, held = false, back = false, job = null;
    const wrap = () => {
      if (wrap.on) return; wrap.on = true;
      window.requestAnimationFrame = fn => { queue.push([++id, fn]); if (!asked) { asked = true; frame(tick); } return id; };
      window.cancelAnimationFrame = n => { const i = queue.findIndex(q => q[0] === n); if (i < 0) drop(n); else queue.splice(i, 1); };
    };
    /* the page's own loop has to come through here once before time can stand still */
    const ready = () => new Promise(done => { wrap(); if (now !== null) return done(); let n = 0; const go = () => { if (now === null || n++ < 2) { if (!asked) { asked = true; frame(tick); } frame(go); } else done(); }; go(); });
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

    /* ---------- every setting as it is now, to put back later. What a page keeps outside its controls comes from Q.keep or from the page's own PageState():
       a function that looks, and gives back a function that puts it back */
    const mine = e => !e.closest('.lab,.st,.gt') && e.type !== 'hidden', val = e => e.type === 'checkbox' ? e.checked : e.value, on = b => b.getAttribute('aria-pressed') === 'true';
    const all = s => [...panel.querySelectorAll(s)].filter(mine), again = all4.flatMap(q => q.run || []).filter(s => /^#(\w*re|again)$/i.test(s));
    /* buttons that say which of two states they are in */
    const FLIP = /^(Play|Pause|Resume|Shake|Stop shaking|(Open|Close) the switch|Turn the current (on|off)|Unscrew bulb 2|Screw bulb 2 back in)$/;
    const note = () => ({ v: all('input,select').map(e => [e, val(e)]), b: all('[aria-pressed=true]'), p: all('button').filter(b => FLIP.test(text(b))).map(b => [b, text(b)]), x: [Q.keep, window.PageState].filter(Boolean).map(f => f()) });
    const restore = w => {
      const h = held; hold(true); /* no sounds while things go back */
      for (const s of again) press(s);
      for (let i = 0; i < 3; i++) {
        for (const b of w.b) if (!on(b)) b.click();
        for (const b of all('[aria-pressed=true]')) if (on(b) && !w.b.includes(b) && !w.b.some(o => o.parentElement === b.parentElement)) b.click();
        for (const f of w.x) f();
        let same = true; for (const [e, v] of w.v) if (e.isConnected && val(e) !== v) { same = false; if (e.type === 'checkbox') e.checked = v; else e.value = v; for (const n of ['input', 'change']) e.dispatchEvent(new Event(n, { bubbles: true })); }
        if (same && w.b.every(on)) break;
      }
      for (const b of all('[aria-pressed=true]')) if (!w.b.includes(b) && !w.b.some(o => o.parentElement === b.parentElement)) b.setAttribute('aria-pressed', 'false');
      for (const f of w.x) f(); for (const s of Q.undo || []) press(s); settle(0.6); for (const [b, t] of w.p) if (text(b) !== t && FLIP.test(text(b))) { b.click(); if (!/^P/.test(t)) settle(2.5); } hold(h);
    };
    const base = note(); let was = null;
    /* the controls and the picture can't be used while a question is up */
    const lock = v => { for (const e of [...panel.children, stage]) if (!v ? e.classList.contains('pf-lock') : e === stage || !e.matches('.lab,.st') && (e.matches('input,select,button') || e.querySelector('input,select,button'))) { e.classList.toggle('pf-lock', v); e.toggleAttribute('inert', v); } };

    /* ---------- how it looks */
    const css = document.createElement('style');
    css.textContent = `
.panel>.pf-lock{opacity:.45}
.lab-card.pf{gap:9px;padding:11px 13px 12px;outline:0}.lab-card.pf [hidden]{display:none}
.panel .pf p{margin:0;text-wrap:balance}
.panel .pf .pf-q{font-size:17px;line-height:1.3;font-weight:750}
.pf .pf-a{grid-template-columns:minmax(0,1fr);gap:7px}
.lab .pf .pf-a .btn{display:flex;align-items:center;gap:9px;width:100%;min-height:44px;padding:7px 12px;border:1.5px solid var(--line);background:var(--bg);color:var(--ink);font-size:15.5px;line-height:1.22;font-weight:650;text-align:left;opacity:1}
.lab .pf .pf-a .btn span{text-wrap:balance}
@media(hover:hover){.lab .pf .pf-a .btn:not(:disabled):hover{border-color:#0f1520;background:#ffe98a;color:#0f1520}}
.lab .pf .pf-a .btn:disabled{cursor:default}
.lab .pf .pf-a .btn.you{outline:0}.lab .pf .pf-a .btn.yes{border-color:#1f9d57;box-shadow:inset 0 0 0 1px #1f9d57}.lab .pf .pf-a .btn.you.no{border-color:#e07b1a;box-shadow:inset 0 0 0 1px #e07b1a}
.pf svg{flex:none}.panel .pf .pf-g{display:flex;align-items:center;gap:7px;color:var(--mute);font-size:14.5px;line-height:1.3}
.panel .pf .pf-t{font-size:16.5px;line-height:1.32;font-weight:750}
.panel .pf .pf-w{margin-top:3px;padding-top:10px;border-top:1px solid var(--line);font-weight:750}
.pf .pf-e{display:grid;gap:7px}.pf .pf-e:empty{display:none}
.pf .row{margin-top:2px;gap:8px}.lab .pf .row .btn{padding:0 10px;font-size:14.5px}`;
    document.head.append(css);

    /* ---------- the card. It has five steps: the question, the run, what happened with three reasons, and which reason is right */
    const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; if (tag === 'button') e.type = 'button'; return e; };
    const tie = s => s.replace(/(\d) (?=(?:m|cm|mm|nm|km|s|N|J|kg|g|Hz|V|A|Ω|W|T|°C|µs|eV|m\/s|km\/h)\b)/g, '$1\u00a0').replace(/ (\S{1,6})$/, '\u00a0$1');
    const plain = s => s.replace(/^\*/, ''), choose = () => {
      Q = all4.find(q => q.on && on(find(q.on))) || all4.find(q => !q.on) || all4[0];
      picks = Q.a.map(plain); right = Q.a.findIndex(s => s[0] === '*'); whys = Q.r.map(q => Array.isArray(q) ? { t: q[0], fix: q[1] } : { t: plain(q) });
    };
    let picks, right, whys; choose();
    const YES = '<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><circle cx="9" cy="9" r="9" fill="#1f9d57"/><path d="M4.800 9.400l2.900 2.900 5.500-6.200" fill="none" stroke="#fff" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/></svg>', NO = '<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><circle cx="9" cy="9" r="9" fill="#c2560a"/><path d="M5.800 5.800l6.400 6.400M12.200 5.800l-6.400 6.400" stroke="#fff" stroke-width="2.200" stroke-linecap="round"/></svg>';
    const sr = t => `<span class="lab-sr">${t}</span>`;
    let ui = null, guess = -1, reason = -1;
    /* the card has to be on the screen, under the picture on a phone. If all of it doesn't fit, the part from `from` on goes first */
    const see = from => {
      if (!ui || !ui.card.isConnected) return; if (document.documentElement.matches('.full')) return (from || ui.card).scrollIntoView({ block: 'nearest' });
      const c = ui.card.getBoundingClientRect(), head = (from || ui.card).getBoundingClientRect().top, w = (stage.closest('.win') || stage).getBoundingClientRect(), over = w.left < c.right && w.right > c.left, top = (over ? w.height : innerHeight < 600 ? 0 : 78) + 8;
      let d = Math.max(0, c.bottom + 10 - innerHeight); if (head - d < top) d = head - top; if (Math.abs(d) > 2) scrollBy({ top: d, behavior: still ? 'auto' : 'smooth' });
    };
    const buttons = (names, fn) => { ui.pick.replaceChildren(...names.map((p, i) => { const b = el('button', 'btn', `<span>${tie(p)}</span>`); b.onclick = () => fn(i); return b; })); ui.pick.hidden = false; };
    const row = (...bs) => { ui.row.replaceChildren(...bs.filter(Boolean).map(([t, fn, acc]) => { const b = el('button', 'btn' + (acc ? ' acc' : ''), t); b.onclick = fn; return b; })); ui.row.hidden = false; };
    /* a pressed button that goes away would drop the keyboard back to the top of the page */
    const stay = () => { if (!ui.card.contains(document.activeElement) || !document.activeElement.isConnected) ui.card.focus({ preventScroll: true }); };
    const rewatch = () => ['Replay', () => { stop(); hold(true); restore(base); apply(Q); settle(0.3); run(); }], shut = acc => ['Close', ui.close, acc];

    function ask(card, next, close) {
      hold(true); apply(Q); settle(1.5); lock(true); guess = reason = -1;
      card.classList.add('pf'); card.tabIndex = -1;
      card.innerHTML = `<p class="pf-q">${tie(Q.q)}</p><p class="pf-g" hidden></p><p class="pf-t" role="status"></p><p class="pf-w" hidden>${Q.ask || 'Why?'}</p><div class="lab-pick pf-a"></div><div class="pf-e" role="status"></div><div class="row"></div>`;
      const q = s => card.querySelector(s); ui = { card, next, close, g: q('.pf-g'), t: q('.pf-t'), w: q('.pf-w'), pick: q('.pf-a'), e: q('.pf-e'), row: q('.row') }; ui.t.hidden = true;
      buttons(picks, i => { guess = i; document.dispatchEvent(new CustomEvent('predicted', { detail: { right: i === right } })); /* for the stars */ run(); }); row(shut()); see();
    }
    const names = () => [...(Q.say + Q.why).matchAll(/\{was ([^}]+)\}/g), ...String(Q.test || '').matchAll(/\bw\('([^']+)'\)/g)].map(m => m[1]);
    const fill = s => tie(s.replace(/ to \{/g, ' to\u00a0{').replace(/\{(was )?([^}]+)\}/g, (m, w, k) => ((w ? first[k] : reading(k)) || '?').replace(/ (?=.{0,14}$)/g, '\u00a0')));
    /* the run, the first time or once more */
    function run() {
      hold(false); ui.g.innerHTML = guess === right ? YES + 'You guessed it.' : `You guessed: ${tie(picks[guess])}.`; ui.g.hidden = true;
      ui.t.hidden = false; ui.t.textContent = 'Watch the demo.'; ui.w.hidden = ui.pick.hidden = ui.row.hidden = true; ui.e.replaceChildren(); stay(); see();
      first = {}; for (const k of names()) first[k] = reading(k); job = { i: 0, at: null, ok: null }; if (!asked) { asked = true; frame(tick); }
    }
    const stop = () => { job = null; };
    function done() {
      stop(); ui.g.hidden = false; ui.t.innerHTML = fill(Q.say); ui.card.classList.add(guess === right ? 'hit' : 'miss'); ui.w.hidden = false;
      buttons(whys.map(w => w.t), i => { reason = i; tell(); stay(); see(ui.pick); }); row(rewatch(), shut()); if (reason >= 0) tell(); see(ui.t);
    }
    /* which reason is right, what is off with a wrong one, and the explanation */
    function tell() {
      [...ui.pick.children].forEach((b, i) => { const ok = !whys[i].fix; b.disabled = true; b.classList.add(ok ? 'yes' : 'no'); b.hidden = !ok && i !== reason; b.setAttribute('aria-pressed', i === reason); if (i === reason) b.classList.add('you'); if (ok) b.insertAdjacentHTML('afterbegin', YES + sr('The right reason: ')); else if (i === reason) b.insertAdjacentHTML('afterbegin', NO + sr('Your choice: ')); });
      const f = whys[reason].fix; ui.e.innerHTML = (f ? `<p><b>Not quite.</b> ${tie(f)}</p>` : '') + `<p>${f ? '' : '<b>Yes.</b> '}${fill(Q.why)}</p>`;
      row(ui.next && ['Next question', ui.next, true], rewatch(), shut(!ui.next));
    }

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

    Lab.first({
      same: all4.flatMap(q => q.same || []),
      enter() { was = note(); choose(); wrap(); },                                                           /* Predict first is pressed */
      async fresh() { stop(); hold(false); lock(false); ui = null; await ready(); restore(base); },   /* before every question, the old ones too */
      ask,                                                                                           /* the first question, on the card it is given */
      leave() { stop(); hold(false); lock(false); ui = null; const w = was; was = null; if (w) restore(w); }, /* back to how the student had it */
    });
    /* the game takes the page over, so the question goes first, before the game sets anything */
    document.addEventListener('click', e => { if (Lab.predicting && e.target.closest && e.target.closest('.gt button')) panel.querySelector('.lab [data-m=off]').click(); }, true);
    window.PredictFirst = { get Q() { return Q; }, get busy() { return !!job; }, get first() { return first; }, reading, num, note, restore };
  };
  /* the page's own script has set itself up by now */
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', () => setTimeout(start)); else start();
})();
