/* Time in the games: one big count and one slim bar, the same for every game.
     Countdown.start(go, round)          for the button that starts a timed run: 3, 2, 1, then go() and "Go!". With a round (any value or
                                         object) it counts only the first time for that round, so that Try again starts at once. A second
                                         press on #ggo does nothing meanwhile; any other button in the panel, or leaving the game, calls it off
     Countdown(left)                     the same picture for a page that keeps its own time: call it every frame with the seconds left until
                                         the start, and after it with minus the seconds since, for "Go!". Above 3, or below -0.8, it shows nothing
     Countdown(left, { end: true })      the last three seconds of a clock running out: see-through, so that the game can be played behind it
     TimeBar(left, total, { end: true }) a slim bar along the top edge of the picture: how much time is left. Call it every frame while it should
                                         show. Without a total, full is where it began. With end, when running out loses the round, it is red for
                                         the last 3 seconds
   All of it follows the game's own time, so it waits with the game while How to play is open, goes by itself when the calls stop, and takes
   no presses. With the page's sound on, each number has a short beep and Go! a higher one. */
(() => {
  const INK = '#0f1520', stage = document.querySelector('.stage'); if (!stage) return;
  const sfx = () => { try { return Sfx.bank ? Sfx : null; } catch (e) { return null; } }, still = matchMedia('(prefers-reduced-motion: reduce)').matches, real = window.requestAnimationFrame.bind(window);
  const beep = (f, d) => ({ s: d * 6, top: 0.2, soft: 1, one: 1, make(o, R) { for (let i = 0; i < o.length; i++) { const t = i / R, w = 2 * Math.PI * f * t; o[i] = Math.min(1, t / 0.004) * Math.exp(-Math.max(0, t - d) / (d * 0.55)) * (Math.sin(w) + 0.22 * Math.sin(2 * w) + 0.08 * Math.sin(3 * w)); } } });
  let el = null, sign = '', seen = 0, n = 0, first = true;
  const hide = () => { if (el) el.style.display = 'none'; sign = ''; first = true; };
  const watch = () => { if (++n - seen > 2) return hide(); real(watch); };
  window.Countdown = (left, o = {}) => {
    if (o.end && run) return; /* the end of a clock waits until the start's Go! is gone */
    if (!(left <= 3) || left <= (o.end ? 0 : -0.8)) { if (sign) hide(); return; }
    if (!el) {
      el = document.createElement('div'); el.className = 'cd'; el.setAttribute('aria-hidden', 'true');
      el.style.cssText = 'position:absolute;inset:0;z-index:20;display:none;place-items:center;pointer-events:none;overflow:hidden';
      /* round corners: the letters' own colour is drawn round them too, over a wider dark edge */
      el.innerHTML = `<svg viewBox="-160 -100 320 200" style="display:block;overflow:visible" font-family="'Hanken Grotesk',system-ui,sans-serif" font-weight="900" text-anchor="middle" stroke-linejoin="round">${['0 7', '0 0'].map(q => `<text transform="translate(${q})" stroke="${INK}" stroke-width="30" fill="${INK}"></text>`).join('')}<text class="cd-c" stroke-width="9"></text></svg>`;
      if (getComputedStyle(stage).position === 'static') stage.style.position = 'relative';
      stage.append(el);
    }
    const go = left <= 0, k = Math.max(1, Math.ceil(left)), t = go ? -left : k - left, now = go ? 'Go!' : String(k), svg = el.firstChild;
    if (now !== sign) {
      if (!sign) { el.style.display = 'grid'; seen = n; real(watch); }
      sign = now; const c = go ? '#3ddc84' : '#ffd60a', s = go ? 118 : 170; for (const e of svg.children) { e.textContent = now; e.setAttribute('font-size', s); e.setAttribute('y', s * 0.36); } svg.lastChild.setAttribute('fill', c); svg.lastChild.setAttribute('stroke', c);
      const w = stage.clientWidth, h = stage.clientHeight; svg.style.height = Math.min(h * (o.end ? 0.5 : 0.56), w * 0.5, 330) + 'px';
    }
    seen = n;
    /* pop in, hold, fade. A see-through one starts fading sooner */
    const u = Math.min(1, t / 0.2), pop = still ? 1 : 1 + 0.75 * (1 - u) ** 3 - 0.09 * Math.sin(u * Math.PI), end = go ? 0.8 : 1, from = go ? 0.35 : 0.7, out = Math.max(0, Math.min(1, (t - from) / (end - from)));
    svg.style.transform = `scale(${(pop * (still ? 1 : 1 + (go ? 0.12 : -0.12) * out)).toFixed(3)})`; svg.style.opacity = (Math.min(1, t / 0.07 + 0.25) * (1 - out) * (o.end ? 0.6 : 1)).toFixed(3);
    const S = sfx(); if (S) { if (!S.bank.count) { S.bank.count = beep(587, 0.07); S.bank.go = beep(1175, 0.16); } const next = k - 1; if (!go) { if (first) S.play('count'); else if (t < 0.1) S.soon('cd' + k, 'count', -t); } if (!go && (next || !o.end)) S.soon('cd' + next, next ? 'count' : 'go', left - next); else if (go) S.soon('cd0', 'go', left); }
    first = false;
  };

  /* ---- the count before a run */
  let run = null, was; const busy = () => run && !run.gone;
  window.Countdown.start = (go, round) => {
    if (busy()) return; if (round !== undefined && round === was) return go(); was = round;
    const r = run = { left: 3, at: null, gone: false }, step = now => {
      const foot = document.querySelector('.dk'); if (foot) foot.classList.toggle('dk-n', run === r && r.left > 0 && !(window.Game && Game.on === false)); /* the main button on the picture steps aside */
      if (run !== r) return; if (window.Game && Game.on === false) { run = null; return; }
      r.left -= r.at === null ? 0 : Math.min(0.05, Math.max(0, now - r.at) / 1000); r.at = now;
      if (r.left <= 0 && !r.gone) { r.gone = true; go(); }
      window.Countdown(r.left); if (r.left > -0.8) requestAnimationFrame(step); else run = null;
    };
    requestAnimationFrame(step);
  };
  for (const n of ['pointerdown', 'click']) addEventListener(n, e => {
    const b = busy() && e.target.closest && e.target.closest('.panel button,.dk button'); if (!b) return;
    if (b.matches('#ggo,.dk-m')) { e.stopImmediatePropagation(); e.preventDefault(); } else { run = null; was = undefined; }
  }, true);

  /* ---- the bar */
  let bar = null, fill = null, most = 0, on = false, called = 0, k = 0;
  const away = () => { bar.style.display = 'none'; on = false; most = 0; }, look = () => { if (++k - called > 2) return away(); real(look); };
  window.TimeBar = (left, total, o = {}) => {
    if (!(left > 0)) { if (on) { on = false; bar.style.display = 'none'; most = 0; } return; }
    if (!bar) {
      bar = document.createElement('div'); bar.className = 'tbar'; bar.setAttribute('aria-hidden', 'true'); bar.append(fill = document.createElement('i'));
      bar.style.cssText = `position:absolute;left:0;right:0;top:0;height:${stage.clientWidth < 600 ? 6 : 7}px;z-index:19;pointer-events:none;background:#33405c;overflow:hidden;display:none`; fill.style.cssText = 'display:block;height:100%;border-radius:0 4px 4px 0';
      if (getComputedStyle(stage).position === 'static') stage.style.position = 'relative'; stage.append(bar);
    }
    if (!on) { on = true; bar.style.display = 'block'; called = k; real(look); }
    called = k; most = Math.max(most, left); fill.style.width = Math.min(100, 100 * left / (total || most)).toFixed(2) + '%'; fill.style.background = o.end && left <= 3 ? '#ff5a4f' : '#ffd60a';
  };
})();
