/* Puzzle of the day on the front page. index.html has an empty card (#potd) between the course and mode switches and the list of chapters.
   Once the page has loaded, this file asks for list.js (the order of the puzzles), then the engine, the art and today's one puzzle, and draws it.
   The card follows the page's own SPH3U / SPH4U switch. A new puzzle every calendar day, one per course, changing at midnight in Ottawa
   (America/Toronto) whatever the visitor's clock says. The puzzles follow the semester (list.js: plan): semester 1 runs Sep 1 to Jan 31,
   semester 2 Feb 1 to Jun 30, each stage going round its chapters' puzzles; Jul 1 to Aug 31 goes round the whole course (list.js: free).
   If the page stays open past midnight, the card turns to the new day's puzzle the next time it isn't playing one (checked once a minute).
   Testing only: ?potd-date=2027-04-04 shows that day, ?potd-id=sph4u-03-string-snaps shows that puzzle (for its own course). Answers given
   while testing are kept apart from the real ones. */
(() => {
  const slot = document.getElementById('potd'), me = document.currentScript; if (!slot || !me || !window.Intl) return;
  const base = me.src.replace(/load\.js(\?.*)?$/, ''), v = (me.src.split('?v=')[1] || '1').split('&')[0], vq = '?v=' + v;
  const site = base.replace(/potd\/$/, ''), peopleV = me.dataset.people;
  const q = new URLSearchParams(location.search), askDate = /^\d{4}-\d\d-\d\d$/.test(q.get('potd-date') || '') ? q.get('potd-date') : '', askId = q.get('potd-id') || '';
  /* today's date in Ottawa as YYYY-MM-DD, and k days after a date */
  const fmt = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Toronto', year: 'numeric', month: '2-digit', day: '2-digit' });
  const ottawa = () => { const p = {}; for (const x of fmt.formatToParts(new Date())) p[x.type] = x.value; return p.year + '-' + p.month + '-' + p.day; };
  const utc = s => Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10));
  const plus = (s, k) => new Date(utc(s) + k * 864e5).toISOString().slice(0, 10);
  const today = () => askDate || ottawa();
  let shown = today(), course = '', id = '', token = 0, card = null, L = null;

  const put = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.async = false; s.onload = ok; s.onerror = () => no(new Error('could not load ' + src)); document.head.append(s); });
  const css = () => new Promise(ok => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = base + 'potd.css' + vq; l.onload = l.onerror = ok; document.head.append(l); });
  const got = {}, once = (k, f) => got[k] || (got[k] = f());
  const fail = e => { slot.remove(); dispatchEvent(new Event('resize')); if (window.console) console.warn('Puzzle of the day:', e && e.message); };

  /* the course the page's own switch shows */
  const pressed = () => { const b = document.querySelector('.course [aria-pressed=true]'); return b && L[b.dataset.c] && L[b.dataset.c].length ? b.dataset.c : 'SPH3U'; };
  /* which puzzle a course shows on a date: the day d of its semester picks the stage (a negative start counts back from the semester's end)
     and the place in it; summer goes round the whole course from Jul 1 */
  const days = (a, b) => Math.round((utc(b) - utc(a)) / 864e5), at = (L, k) => L[k % L.length];
  const pickFor = (c, date) => {
    const y = +date.slice(0, 4), m = +date.slice(5, 7);
    if (m === 7 || m === 8) return at(L.free[c], days(y + '-07-01', date));
    const s0 = m >= 9 ? y + '-09-01' : m === 1 ? y - 1 + '-09-01' : y + '-02-01', s1 = m >= 9 ? y + 1 + '-01-31' : m === 1 ? y + '-01-31' : y + '-06-30';
    const d = days(s0, date), n = days(s0, s1) + 1, st = L.plan[c].map(([a, ids]) => [a < 0 ? n + a : a, ids]).filter(([a]) => a <= d).pop();
    return at(st[1], d - st[0]);
  };

  function show(force) {
    const c = pressed(), d = today(), p = askId && askId.slice(0, 5).toUpperCase() === c && L[c].includes(askId) ? askId : pickFor(c, d);
    if (!force && c === course && p === id && d === shown) return;
    course = c; shown = d; id = p; const t = ++token;
    const need = [once('engine', () => (window.Potd ? Promise.resolve() : put(base + 'potd-engine.js' + vq)).then(() => window.PotdArt ? 0 : put(base + 'art.js' + vq))), once('css', css)];
    /* the few puzzles with drawn people use the site's own people.js */
    if (L.people.includes(p) && typeof People === 'undefined') need.push(once('people', () => put(site + 'people.js' + (peopleV ? '?v=' + peopleV : '')).catch(() => {})));
    Promise.all(need).then(() => Potd.get(p) ? 0 : once('p:' + p, () => put(base + 'p/' + p + '.js' + vq))).then(() => {
      if (t !== token) return;
      Potd.config({ day: k => plus(shown, k), prefix: askDate || askId ? 'potd-preview-' : 'potd-' });
      if (!card) { slot.textContent = ''; card = document.createElement('div'); card.className = 'potd-card'; slot.append(card); slot.classList.add('on'); }
      Potd.mount(card, p); slot.dataset.id = p; slot.dataset.day = shown;
    }).catch(fail);
  }

  function start() {
    put(base + 'list.js' + vq).then(() => {
      L = window.POTD_LIST; if (!L || !L.SPH3U) throw new Error('no list');
      show(true);
      /* the page's switch: the big one under the picture, the small ones in the bars, and the address all end in draw(), which sets aria-pressed */
      const sw = document.querySelector('.course'); if (sw) new MutationObserver(() => show()).observe(sw, { subtree: true, attributes: true, attributeFilter: ['aria-pressed'] });
      /* a new day: only when no answer is playing */
      const tick = () => { if (askDate || !card || ottawa() === shown) return; const s = card.state && card.state(); if (s && s.st === 'play') return; show(true); };
      setInterval(tick, 60000); document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });
      /* the card's height changes once it is drawn: tell the star total (stars.js), which lines itself up with the first chapter's heading */
      if ('ResizeObserver' in window) { let h = 0, f = 0; new ResizeObserver(() => { const n = slot.offsetHeight; if (n !== h) { h = n; cancelAnimationFrame(f); f = requestAnimationFrame(() => dispatchEvent(new Event('resize'))); } }).observe(slot); }
      window.PotdFront = { show, state: () => ({ course, id, day: shown, st: card && card.state ? card.state().st : '' }), card: () => card };
    }).catch(fail);
  }
  /* after the page itself has loaded, when the browser is free */
  const later = () => (window.requestIdleCallback ? requestIdleCallback(start, { timeout: 1200 }) : setTimeout(start, 200));
  if (document.readyState === 'complete') later(); else addEventListener('load', later, { once: true });
})();
