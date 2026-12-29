/* Achievement stars, best scores and beaten levels. One file for the front page and for every simulation page.
   Saved on this device only, under the one key 'stars': page names, stars and scores. Nothing about who is playing, and nothing is sent.
   Where a browser won't save (guest mode, blocked storage), everything still works until the page is closed.
   GOALS for the simulations are in stars-goals.js. The rules for the games are in RULES, below. README.md in stars-and-codes explains both. */
window.Stars = (() => {
  /* filled in by apply.py from the pages themselves: which pages have a game, which have goals for the simulation, which have a worksheet */
  const HAS = /*HAS*/{"game":["hammer-throw","displacement-around-a-corner","distance-or-displacement","airbag-crash","banked-curve","bungee-jump","chain-reaction","charges-in-a-magnetic-field","circuits","coffee-for-mr-li","collisions-2d","crossing-a-river","diffraction","doppler-and-mach-cone","double-slit","electric-field-lines","faraday-ring","flight-in-wind","friction-up-close","golf-on-a-slope","guitar-strings","half-life","heating-curve","helical-motion","loudspeaker","motion-graphs","muon-race","orbits-and-energy","photoelectric-effect","projectile-motion","ramp-and-friction","refraction","resonance","right-hand-rules","river-crossing","roller-coaster","rotating-frames","sound-waves","terminal-speed","three-point-shot","tug-of-war","twin-trip","two-point-sources","wire-to-electromagnet"],"quiz":["elevator"],"demo":["hammer-throw","ac-generator-and-motor","airbag-crash","alpha-beta-gamma","ball-on-a-bus","banked-curve","beats","bungee-jump","cart-and-hanging-mass","cart-on-a-table","chain-reaction","charges-in-a-magnetic-field","circuit-builder","circuits","coffee-for-mr-li","collisions-2d","connecting-meters","crossing-a-river","diffraction","displacement-around-a-corner","distance-or-displacement","doppler-and-mach-cone","double-slit","electric-field-lines","electric-potential","electromagnetic-waves","electrons-one-at-a-time","elevator","faraday-ring","flight-in-wind","frames-of-reference","friction-up-close","golf-on-a-slope","guitar-strings","half-life","hearing-range","heating-curve","helical-motion","hot-objects","length-contraction","lenzs-law","light-clock","loudspeaker","mass-on-a-spring","millikan-oil-drop","momentum-and-energy","motion-graphs","motor-and-generator","muon-race","orbits-and-energy","particle-or-wave","photoelectric-effect","projectile-motion","pulses","quark-builder","ramp-and-friction","refraction","resonance","right-hand-rules","river-crossing","roller-coaster","rotating-frames","simultaneity","slits-and-gratings","sound-waves","standing-waves","terminal-speed","thin-films","third-law","three-point-shot","tug-of-war","twin-trip","two-headlights","two-point-sources","vertical-loop","wave-particles","wire-to-electromagnet"],"sheet":["airbag-crash","banked-curve","bungee-jump","chain-reaction","charges-in-a-magnetic-field","circuits","coffee-for-mr-li","collisions-2d","crossing-a-river","diffraction","doppler-and-mach-cone","double-slit","electric-field-lines","elevator","faraday-ring","flight-in-wind","friction-up-close","golf-on-a-slope","guitar-strings","half-life","heating-curve","helical-motion","loudspeaker","motion-graphs","muon-race","orbits-and-energy","photoelectric-effect","projectile-motion","ramp-and-friction","refraction","resonance","right-hand-rules","river-crossing","roller-coaster","rotating-frames","sound-waves","terminal-speed","three-point-shot","tug-of-war","twin-trip","two-point-sources","wire-to-electromagnet"]}/*END*/;
  const V = 19, KEY = 'stars', NAME = 'Achievement stars'; /* the name students see. KEY is where the stars are saved and must stay as it is */
  const SET = g => g ? 'Game stars' : 'Mastery stars'; /* each set of three has a name of its own */
  const root = new URL('..', document.currentScript.src).href;
  const nameOf = page => page.split('/').pop().replace(/\.html$/, '');

  /* ---------- what is saved: { page: { d: stars of the simulation as bits, g: stars of the game, l: { level: 1 beaten, 2 beaten within the tries that count }, w: wins, v: most lives left, b: best } } */
  let data = {}, saves = true;
  const load = () => { try { const q = JSON.parse(localStorage.getItem(KEY)); if (q && typeof q === 'object' && !Array.isArray(q)) data = q; } catch (e) { saves = false; } };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { saves = false; } };
  load();
  /* two pages were joined with another: the stars of the old ones go to the new one, once */
  for (const [a, b] of [['split-ring', 'motor-and-generator'], ['water-waves', 'refraction']]) { const o = data[a]; if (!o || typeof o !== 'object') continue; const n = data[b] = data[b] && typeof data[b] === 'object' ? data[b] : {}; if (o.d) n.d = n.d | o.d; if (o.g) n.g = Math.max(n.g | 0, o.g | 0); delete data[a]; save(); }
  const get = n => { const q = data[n]; return q && typeof q === 'object' ? q : {}; };
  const bits = d => [1, 2, 4].filter(b => (d | 0) & b).length, three = n => Math.max(0, Math.min(3, n | 0));
  const got = n => (HAS.demo.includes(n) ? bits(get(n).d) : 0) + (game(n) ? stars(n) : 0), most = n => (HAS.demo.includes(n) ? 3 : 0) + (game(n) ? 3 : 0);
  const game = n => HAS.game.includes(n) || HAS.quiz.includes(n);

  /* ---------- the games. With no entry a game counts wins: one, three, five.
     lives: a game that gives three balls or three tries at each target. The stars are what is left, the one that hit included: 3, 2 or 1. once: a line that is worth one star, because there is only one try
     tries: beat a level within this many tries for the third star, 3 if it isn't given. It is 2 where the game itself allows only three, so that one is left
     need: how many of the n levels earn the second and third star, if not all of them
     n and noun: a game with n levels. names: what is written on them, if not 1 to n. at(): the level being played, counted from 1, when the line on the picture doesn't say it
     from: the saved levels begin after this number, where a game has lost its first levels. What students saved stays right
     by 'say': the page has no Game.done, so the coloured line on the picture decides. win: only a line like this one counts as beating the level
     best: what to keep from the winning line, [pattern, words before, words after] */
  const $ = id => document.getElementById(id), text = e => e ? e.textContent.replace(/\s+/g, ' ').trim() : '';
  const pressed = names => { const b = [...document.querySelectorAll('.panel [aria-pressed=true]')].map(text); return names.findIndex(n => b.includes(n)) + 1; };
  const said = (re, from = () => last) => () => { const m = re.exec(from()); return m ? +m[1] : 0; };
  const cross = { n: 5, noun: 'crossing', at: said(/(?:Level|Crossing) (\d)/, () => text($('gnote'))) };
  /* golf and basketball: five levels with three balls at a time. tries: 1, because the page counts a round once the balls are gone, so a win in the first round took 3 balls or fewer */
  const SPORT = { n: 5, noun: 'level', tries: 1, set: '3 balls or fewer', at: () => [...$('gseg').querySelectorAll('button')].findIndex(b => b.getAttribute('aria-pressed') === 'true') + 1 };
  const RULES = {
    'collisions-2d': { n: 5, noun: 'level', at: () => [...$('gseg').querySelectorAll('button')].findIndex(b => b.getAttribute('aria-pressed') === 'true') + 1 },
    'refraction': { n: 5, noun: 'lock', word: 'Open', from: 7, at: () => [...$('gseg').querySelectorAll('button')].findIndex(b => b.getAttribute('aria-pressed') === 'true') + 1 },
    'diffraction': { n: 5, noun: 'level' }, 'heating-curve': { n: 5, noun: 'level' }, 'circuits': { n: 5, noun: 'level' }, 'two-point-sources': { n: 5, noun: 'level' }, 'wire-to-electromagnet': { n: 5, noun: 'level' }, 'helical-motion': { n: 5, noun: 'level' }, 'charges-in-a-magnetic-field': { n: 5, noun: 'level' }, 'tug-of-war': { n: 4, noun: 'level' },
    'crossing-a-river': cross, 'river-crossing': cross,
    'doppler-and-mach-cone': { n: 5, noun: 'coffee', word: 'Save', from: 5, at: said(/Jet (\d) of 5/) },
    'resonance': { n: 5, noun: 'job', word: 'Finish' }, 'rotating-frames': { n: 6, noun: 'throw', by: 'say' },
    'sound-waves': { n: 5, noun: 'goose', many: 'geese', word: 'Find', tries: 2, at: said(/Place (\d)/) },
    'terminal-speed': { n: 3, noun: 'jump', win: /Soft landing|Right on the X/ },
    'airbag-crash': { n: 4, noun: 'level' },
    'half-life': { n: 4, noun: 'level' },
    'orbits-and-energy': { n: 5, noun: 'leg' }, 'bungee-jump': { n: 5, noun: 'jump' }, 'photoelectric-effect': { n: 4, noun: 'door', word: 'Open' }, 'ramp-and-friction': { n: 4, noun: 'run' },
    'roller-coaster': { n: 5, noun: 'ride', word: 'Open', at: said(/(?:Level|Ride) (\d)/, () => text($('gname'))) },
    'chain-reaction': { n: 4, need: 3, noun: 'shift' },
    'electric-field-lines': { n: 8, noun: 'rink', word: 'Score on', by: 'say', at: () => [...$('hrk').children].findIndex(b => b.getAttribute('aria-pressed') === 'true') + 1 },
    'guitar-strings': { n: 6, tries: 2, noun: 'string', word: 'Tune', names: ['E', 'A', 'D', 'G', 'B', 'E'], at: () => ['Low E', 'A', 'D', 'G', 'B', 'High E'].findIndex(s => last.startsWith(s + ' string')) + 1 },
    'distance-or-displacement': { n: 6, noun: 'level' },
    'displacement-around-a-corner': { n: 6, noun: 'level' },
    'double-slit': { n: 5, noun: 'level' },
    'motion-graphs': { n: 3, noun: 'kind of graph', many: 'kinds of graph', word: 'Match', names: ['Position', 'Velocity', 'Acceleration'], at: () => pressed(['Position', 'Velocity', 'Acceleration']), best: [/matched (\d+)%/, 'best match ', '%'] },
    'banked-curve': { n: 3, noun: 'road', word: 'Deliver on', names: ['Wet road', 'Snow', 'Black ice'], at: () => pressed(['Wet road', 'Snow', 'Black ice']), best: [/with (\d+) s to spare/, 'best time left ', ' s'] },
    'twin-trip': { n: 5, noun: 'level', at: () => [...$('gseg').children].findIndex(b => b.getAttribute('aria-pressed') === 'true') + 1 },
    'projectile-motion': { n: 5, noun: 'level', at: () => [...$('gseg').children].findIndex(b => b.getAttribute('aria-pressed') === 'true') + 1 }, 'golf-on-a-slope': SPORT, 'three-point-shot': SPORT,
    'loudspeaker': { lives: 3, act: 'Get a song right', ball: 'try', balls: 'tries', once: /The cone pushes out/ }, 'muon-race': { lives: 3, act: 'Win a round', ball: 'try', balls: 'tries' },
    'hammer-throw': { n: 5, noun: 'level', tries: 2 },
    'right-hand-rules': { n: 5, noun: 'level', tries: 2 },
  };
  /* ---------- the three goals of each game, in its own words. The numbers must match RULES. A game that isn't here gets the general words in goalsOf */
  const SAY = {
    'hammer-throw': ['Beat one level', 'Beat all 5 levels', 'Beat all 5 levels, with 2\u00a0hammers\u00a0or\u00a0fewer\u00a0for\u00a0each'],
    'heating-curve': ['Beat one level', 'Beat all 5 levels', 'Beat all 5 levels, with 3\u00a0tries\u00a0or\u00a0fewer\u00a0for\u00a0each'],
    'circuits': ['Beat one level', 'Beat all 5 levels', 'Beat all 5 levels, with 3\u00a0tries\u00a0or\u00a0fewer\u00a0for\u00a0each'],
    'wire-to-electromagnet': ['Lift one load', 'Lift all 5 loads', 'Lift all 5 loads, with 3\u00a0tries\u00a0or\u00a0fewer\u00a0for\u00a0each'],
    'tug-of-war': ['Beat one level', 'Beat all 4 levels', 'Beat all 4 levels, with 3\u00a0tries\u00a0or\u00a0fewer\u00a0for\u00a0each'],
    'crossing-a-river': ['Make one crossing', 'Make all 5 crossings', 'Make all 5 crossings, with 3\u00a0tries\u00a0or\u00a0fewer\u00a0for\u00a0each'],
    'river-crossing': ['Make one crossing', 'Make all 5 crossings', 'Make all 5 crossings, with 3\u00a0tries\u00a0or\u00a0fewer\u00a0for\u00a0each'],
    'doppler-and-mach-cone': ['Save one coffee', 'Save all 5 coffees', 'Save all 5 coffees, with 3\u00a0tries\u00a0or\u00a0fewer\u00a0for\u00a0each'],
    'resonance': ['Finish one job', 'Finish all 5 jobs', 'Finish all 5 jobs, with 3\u00a0tries\u00a0or\u00a0fewer\u00a0for\u00a0each'],
    'rotating-frames': ['Get one throw caught', 'Get all 6 throws caught', 'Get all 6 caught, with 3\u00a0tries\u00a0or\u00a0fewer\u00a0for\u00a0each'],
    'sound-waves': ['Find the goose once', 'Find it in all 5 places', 'Find it in all 5 places, with 2\u00a0tries\u00a0or\u00a0fewer\u00a0for\u00a0each'],
    'terminal-speed': ['Land one jump safely', 'Land all 3 jumps safely', 'Land all 3 safely, with 3\u00a0tries\u00a0or\u00a0fewer\u00a0for\u00a0each'],
    'bungee-jump': ['Get one jump right', 'Get all 5 jumps right', 'Get all 5 right, with 3\u00a0tries\u00a0or\u00a0fewer\u00a0for\u00a0each'],
    'photoelectric-effect': ['Open one door', 'Open all 4 doors', 'Open all 4 doors, with 3\u00a0tries\u00a0or\u00a0fewer\u00a0for\u00a0each'],
    'ramp-and-friction': ['Stop at the coffee stand on one run', 'Stop there on all 4 runs', 'Stop there on all 4 runs, with 3\u00a0tries\u00a0or\u00a0fewer\u00a0for\u00a0each'],
    'roller-coaster': ['Open one ride', 'Open all 5 rides', 'Open all 5 rides, with 3\u00a0tries\u00a0or\u00a0fewer\u00a0for\u00a0each'],
    'chain-reaction': ['Get through one shift', 'Get through any 3 of the 4 levels', 'Get through any 3 of the 4 levels, with 3\u00a0tries\u00a0or\u00a0fewer\u00a0for\u00a0each'],
    'electric-field-lines': ['Score on one rink', 'Score on all 8 rinks', 'Score on all 8 rinks, with 3\u00a0tries\u00a0or\u00a0fewer\u00a0for\u00a0each'],
    'guitar-strings': ['Tune one string', 'Tune all 6 strings', 'Tune all 6 strings, with 2\u00a0tries\u00a0or\u00a0fewer\u00a0for\u00a0each'],
    'distance-or-displacement': ['Get past one level', 'Get past all 6 levels', 'Get past all 6 levels, with 3\u00a0tries\u00a0or\u00a0fewer\u00a0for\u00a0each'],
    'displacement-around-a-corner': ['Get past one level', 'Get past all 6 levels', 'Get past all 6 levels, with 3\u00a0tries\u00a0or\u00a0fewer\u00a0for\u00a0each'],
    'motion-graphs': ['Match one graph', 'Match all 3 kinds of graph', 'Match all 3 kinds, with 3\u00a0tries\u00a0or\u00a0fewer\u00a0for\u00a0each'],
    'banked-curve': ['Deliver a pizza on one road', 'Deliver on all 3 roads', 'Deliver on all 3 roads, with 3\u00a0tries\u00a0or\u00a0fewer\u00a0for\u00a0each'],
    'projectile-motion': ['Beat one level', 'Beat all 5 levels', 'Beat all 5 levels, with 3\u00a0cannonballs\u00a0or\u00a0fewer\u00a0for\u00a0each'],
    'golf-on-a-slope': ['Beat one level', 'Beat all 5 levels', 'Beat all 5 levels, with 3\u00a0balls\u00a0or\u00a0fewer\u00a0for\u00a0each'],
    'three-point-shot': ['Beat one level', 'Beat all 5 levels', 'Beat all 5 levels, with 3\u00a0balls\u00a0or\u00a0fewer\u00a0for\u00a0each'],
    'loudspeaker': ['Get any song right', 'After song 1, get one right in 2\u00a0tries\u00a0or\u00a0fewer', 'After song 1, get one right on the first try'],
    'muon-race': ['Win a round', 'Win a round in 2\u00a0tries\u00a0or\u00a0fewer', 'Win a round on the first try'],
    'right-hand-rules': ['Beat one level', 'Beat all 5 levels', 'Beat all 5 levels, losing one\u00a0shield\u00a0or\u00a0none\u00a0in\u00a0each'],
    'charges-in-a-magnetic-field': ['Beat one level', 'Beat all 5 levels', 'Beat all 5 levels, with 3\u00a0tries\u00a0or\u00a0fewer\u00a0for\u00a0each'],
    'coffee-for-mr-li': ['Get one coffee right', 'Get 3 coffees right', 'Get 5 coffees right'],
    'collisions-2d': ['Beat one level', 'Beat all 5 levels', 'Beat all 5 levels, with 3\u00a0shots\u00a0or\u00a0fewer\u00a0for\u00a0each'],
    'diffraction': ['Beat one level', 'Beat all 5 levels', 'Beat all 5 levels, with 3\u00a0tries\u00a0or\u00a0fewer\u00a0for\u00a0each'],
    'double-slit': ['Beat one level', 'Beat all 5 levels', 'Beat all 5 levels, with 3\u00a0tries\u00a0or\u00a0fewer\u00a0for\u00a0each'],
    'elevator': ['Predict one scale reading', 'Predict 3 scale readings', 'Predict 5 scale readings'],
    'faraday-ring': ['Win one round', 'Win 3 rounds', 'Win 5 rounds'],
    'flight-in-wind': ['Land in the right city once', 'Land in the right city 3 times', 'Land in the right city 5 times'],
    'friction-up-close': ['Stop one stone on the button', 'Stop 3 stones on the button', 'Stop 5 stones on the button'],
    'helical-motion': ['Beat one level', 'Beat all 5 levels', 'Beat all 5 levels, with 3\u00a0tries\u00a0or\u00a0fewer\u00a0for\u00a0each'],
    'orbits-and-energy': ['Fly one leg right', 'Fly all 5 legs right', 'Fly all 5 legs right, with 3\u00a0tries\u00a0or\u00a0fewer\u00a0for\u00a0each'],
    'refraction': ['Open one lock', 'Open all 5 locks', 'Open all 5 locks, with 3\u00a0tries\u00a0or\u00a0fewer\u00a0for\u00a0each'],
    'twin-trip': ['Beat one level', 'Beat all 5 levels', 'Beat all 5 levels, with 3\u00a0tries\u00a0or\u00a0fewer\u00a0for\u00a0each'],
    'two-point-sources': ['Beat one level', 'Beat all 5 levels', 'Beat all 5 levels, with 3\u00a0tries\u00a0or\u00a0fewer\u00a0for\u00a0each'],
  };
  for (const k in SAY) (RULES[k] = RULES[k] || {}).say = SAY[k];
  const many = r => r.many || r.noun + 's';
  const tries = r => r.tries || 3;
  const goalsOf = r => r.say ? r.say : r.quiz ? r.quiz.map(q => `Get ${q} out of 10 right`)
    : r.lives ? [r.act, `${r.act} with 2 ${r.balls || r.ball + 's'} or fewer`, `${r.act} with your first ${r.ball}`]
    : r.n ? [`${r.word || 'Win'} one ${r.noun}`, `${r.word || 'Win'} all ${r.n} ${many(r)}`, `${r.word || 'Win'} all ${r.n} ${many(r)}, with ${tries(r)}\u00a0tries\u00a0or\u00a0fewer\u00a0for\u00a0each`] : ['Win once', 'Win 3 times', 'Win 5 times'];
  /* stars of a game from what is saved. Stars that were earned are never taken away, also when a rule here changes */
  const stars = n => {
    const q = get(n), r = RULES[n] || {}; let g = 0;
    if (r.quiz) g = r.quiz.filter(k => (q.b || 0) >= k).length;
    else if (r.lives) g = q.v ? three(q.v) : q.w ? 1 : 0;
    else if (r.n) { const l = Array.from({ length: r.n }, (z, i) => (q.l || {})[i + 1 + (r.from || 0)] || 0); k = r.need || r.n; g = l.filter(Boolean).length >= k ? l.filter(v => v === 2).length >= k ? 3 : 2 : l.some(Boolean) ? 1 : 0; }
    else g = [1, 3, 5].filter(k => (q.w || 0) >= k).length;
    return Math.max(three(q.g), three(q.v), g); /* v: from when golf and basketball counted balls left. Those stars stay */
  };
  const bestOf = (n, r) => {
    const q = get(n), won = r.n ? Object.keys(q.l || {}).filter(k => k > (r.from || 0) && k <= (r.from || 0) + r.n).length : 0;
    if (r.quiz) return q.b ? `best ${q.b} out of 10` : '';
    if (r.best && q.b) return r.best[1] + q.b + r.best[2];
    return r.n ? won ? `${won} of ${r.n} ${many(r)}` : '' : q.w ? q.w === 1 ? '1 win' : q.w + ' wins' : '';
  };
  const kept = () => saves ? 'Your stars are saved on this device.' : 'This browser can’t save your stars. They last until you close the page.';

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
    btn.type = 'button'; btn.setAttribute('aria-expanded', 'false'); box.className = 'st-tip'; box.id = 'st-tip'; box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'About achievement stars'); btn.setAttribute('aria-controls', box.id); box.hidden = true;
    for (const e of [btn, box]) { e.addEventListener('pointerenter', v => { if (v.pointerType === 'mouse') { if (box.hidden) soon(open, 150); else clearTimeout(wait); } }); e.addEventListener('pointerleave', v => { if (v.pointerType === 'mouse' && !pin) soon(close, 250); }); }
    btn.addEventListener('click', () => { if (pin && !box.hidden) return close(); open(); pin = true; });
    btn.addEventListener('focus', () => { if (btn.matches(':focus-visible')) open(); });
    const away = e => { if (!pin && !btn.contains(e.relatedTarget) && !box.contains(e.relatedTarget)) close(); }; btn.addEventListener('blur', away); box.addEventListener('focusout', e => { if (e.relatedTarget && !btn.contains(e.relatedTarget) && !box.contains(e.relatedTarget)) close(); });
    document.addEventListener('pointerdown', e => { if (!box.hidden && !btn.contains(e.target) && !box.contains(e.target)) close(); }, true);
    addEventListener('keydown', e => { if (e.key === 'Escape' && !box.hidden) { e.stopImmediatePropagation(); if (box.contains(document.activeElement)) btn.focus(); close(); } }, true);
    addEventListener('resize', () => { if (!box.hidden && place) place(box); });
    return { open, close };
  }

  /* ==================== the front page: stars on the cards, and how many a student has earned */
  function front() {
    const list = $('list'), pick = document.querySelector('.pick'), spot = document.querySelector('[data-stars]'); if (!list || !pick && !spot) return;
    style(LOOK + `
.st-c{display:flex;flex-wrap:wrap;gap:3px 14px;margin-top:auto;padding-top:7px;font-size:14px;font-weight:650;line-height:1.35;color:var(--mute,#5a6475)}
.st-c>span{max-width:100%}.st-c>span>span,.st-c small{white-space:nowrap}.st-c small{font-size:13px;font-weight:600}.st-c .st-r{flex:none}.st-c svg{width:17px;height:17px}.st-ln{display:flex;flex-wrap:wrap;align-items:center;gap:0 8px;width:100%}.st-ln>span:first-child{flex:none;width:72px}.st-ln.st-2>span:first-child{width:80px}#list.demos .st-2{font-size:13px}.st-c .st-m{display:inline-flex;align-items:center;gap:6px;font-size:13px;white-space:nowrap}.card .txt{flex:1 0 auto;grid-template-rows:auto auto 1fr auto}.card:not(:only-child) .txt{align-self:stretch}
/* one row: what to show, and the stars earned so far, once there is one. The words of the filters get shorter to make room for it */
#list.demos .st-c .f{fill:#d3c48f;stroke:#857a55}#list.demos .st-c svg{width:15px;height:15px}#list.demos .st-c path:first-child{stroke:#93a0b2}
.st-t[hidden]{display:none!important}.st-g{position:relative;z-index:4;display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding-top:14px}[data-stars].st-g{padding-top:0;height:0}[data-stars]>.st-t{position:absolute;margin:0;right:20px;top:35px}.st-t.s em,.st-t.s .st-q{display:none}.st-t.s{padding:0 12px;gap:6px}.st-g>.pick{flex:none;margin:0;padding:0;max-width:none}.pick em{font-style:normal}.pick .st-1{display:none}
.st-t{height:44px;margin:0;padding:0 14px;border:1.5px solid var(--line);border-radius:99px;background:var(--card);color:var(--ink);display:flex;align-items:center;gap:7px;font:700 16px/1 "Hanken Grotesk",system-ui,sans-serif;white-space:nowrap;cursor:pointer}
.st-t{margin-left:auto}.st-t:hover{border-color:var(--ink)}.st-t>svg{flex:none;width:21px;height:21px}.st-t em{font-style:normal}.st-t b{font-weight:800;font-variant-numeric:tabular-nums}
.st-g :focus-visible{outline:3px solid var(--ring,#22b8f0);outline-offset:1px}
.st-g .st-tip{position:absolute;top:calc(100% + 8px);right:var(--end,20px)}.st-g .st-tip .st-r{flex:none;width:58px;margin-top:2px}.st-g .st-tip .st-r svg{width:18px;height:18px}.st-tip.at{position:fixed;z-index:9;pointer-events:none}
.st-y{display:flex;flex-wrap:wrap;align-items:baseline;gap:0 12px}.st-tip .st-z{margin:8px 0 0 auto;font-size:13px;white-space:nowrap}.st-x+.st-z{margin-top:0}.st-y.ask .st-z{display:none}.st-tip .st-x{display:block;margin:-2px 0 -4px -6px;min-height:44px;padding:0 6px;border:0;background:none;color:var(--ink);font:650 15px/44px "Hanken Grotesk",system-ui,sans-serif;text-decoration:underline;text-underline-offset:4px;cursor:pointer}
@media(max-width:629px){.st-g,.st-g>.pick{gap:6px}.pick button{padding:0 13px}.pick svg,.pick button>span{display:none}.st-t{padding:0 12px}.st-g .st-tip{left:16px;right:16px;width:auto}}
@media(max-width:529px){.st-g,.st-g>.pick{gap:5px}.pick button{padding:0 10px}.st-t{padding:0 8px;gap:4px}.st-t>svg{width:19px;height:19px}.st-t .st-q{width:16px;height:16px}}
@media(max-width:489px){.has .pick .st-0{display:none}.has .pick .st-1{display:inline}}
@media(max-width:409px){.st-t .st-q{display:none}}
@media(max-width:383px){.st-g,.st-g>.pick{gap:4px}.has .pick button{padding:0 9px}.st-t{padding:0 7px;font-size:15px}.st-t>svg{width:18px;height:18px}}
@media(max-width:351px){.has .pick button{padding:0 8px}.st-t{padding:0 6px;font-size:14px}}
@media(max-width:339px){.st-t{font-size:16px}.st-t em{display:none}}
@media print{.st-g{display:none}}`);
    /* a page that has a place of its own for the stars marks it with data-stars. Otherwise they go on the row of the filters */
    const box = spot || document.createElement('div'); if (spot) box.classList.add('st-g'); else { box.className = 'wrap st-g'; pick.before(box); pick.classList.remove('wrap'); box.append(pick); }
    /* shorter words for the two filters on a phone. The page itself keeps writing the count into the last part of each button */
    if (!spot) for (const [b, w] of [[pick.children[0], 'All'], [pick.children[1], 'Games']]) { const t = b && [...b.childNodes].find(n => n.nodeType === 3 && n.data.trim()); if (!t) continue; const a = document.createElement('em'), c = document.createElement('em'); a.className = 'st-0'; a.textContent = t.data.trim(); c.className = 'st-1'; c.textContent = w; t.replaceWith(a, c); }
    box.insertAdjacentHTML('beforeend', `<button class="st-t" hidden>${star(1)}<span><em>${NAME}: </em><b></b></span><i class="st-q" style="font-style:normal" aria-hidden="true">?</i></button><div></div>`);
    const sum = box.querySelector('.st-t'), total = sum.querySelector('b'), ex = box.querySelector('.st-t+div');
    const pages = [...new Set(SIMULATIONS.filter(s => !s.draft).flatMap(s => s.sports ? s.sports.map(q => q[0]) : nameOf(s.page)))], both = k => (SIMULATIONS.find(s => s.sports && nameOf(s.page) === k) || {}).sports;
    let sure = 0, words = '', all = 0;
    const RULE = ['You got it', 'You’re getting good', 'You’ve mastered it'];
    const about = tip(sum, ex, e => {
      e.innerHTML = `<b>${words}</b>` + '<ul>' + RULE.map((t, i) => `<li><span class="st-r">${star(1).repeat(i + 1)}</span><span>${t}</span></li>`).join('') + `</ul><p>${list.classList.contains('demos') ? 'Tap the stars on a simulation to see what to try.' : 'Tap the stars on a page to see its goals.'}</p><p>${kept()}</p><div class="st-y${sure ? ' ask' : ''}">` + (Object.keys(data).length ? `<button type="button" class="st-x">${sure ? 'Press again to clear every star' : 'Start over'}</button>` : '') + `<p class="st-z">${words.split(' ').pop()} of ${all} stars in all</p></div>`;
      const x = e.querySelector('.st-x'); if (x) x.onclick = () => { if (Date.now() - sure < 6000) { sure = 0; data = {}; try { localStorage.removeItem(KEY); } catch (e) {} paint(); about.close(); const f = document.querySelector('.course button,.pick button'); if (f) f.focus({ preventScroll: true }); return; } sure = Date.now(); x.textContent = 'Press again to clear every star'; x.parentNode.classList.add('ask'); setTimeout(() => { sure = 0; if (x.isConnected) { x.textContent = 'Start over'; x.parentNode.classList.remove('ask'); } }, 6000); };
    });
    function paint() {
      const t = pages.reduce((a, k) => a + got(k), 0); /* what has been earned, in both courses. How many there are stands only in the small last line of the box: up front it looks like too much */
      all = Math.max(t, pages.reduce((a, k) => a + most(k), 0));
      total.textContent = t; words = `${NAME}: ${t}`; sum.setAttribute('aria-label', words + '. What the stars mean'); sum.hidden = !t; box.classList.toggle('has', !!t);
      for (const card of list.querySelectorAll('a.card')) {
        const k = nameOf(card.getAttribute('href').split(/[?#]/)[0]), into = card.querySelector('.txt'); if (!into || !most(k)) continue;
        const b = game(k) ? bestOf(k, RULES[k] || {}) : '', demos = list.classList.contains('demos'), sim = HAS.demo.includes(k) ? row(bits(get(k).d), 'Mastery') : '', line = (w, r, b) => `<span class="st-ln"><span>${w}</span>${r}${b ? '<small>' + b + '</small>' : ''}</span>`;
        /* three stars from the start, empty until they are earned: the simulation's in Education mode, both in Game mode */
        const two = both(k), h = two ? two.map(q => `<span class="st-ln st-2" data-k="${q[0]}"><span>${q[1]}</span>${demos ? row(bits(get(q[0]).d), 'Mastery') : row(stars(q[0]), 'Game')}</span>`).join('') : demos ? sim && `<span class="st-m">Mastery level ${sim}</span>` : (sim && line('Mastery', sim)) + (game(k) ? line('Game', row(stars(k), 'Game'), b) : '');
        let e = into.querySelector('.st-c'); if (!h) { if (e) e.remove(); continue; } if (!e) { e = document.createElement('div'); e.className = 'st-c'; into.append(e); } if (e._h !== h) e.innerHTML = e._h = h;
      }
      tuck();
    }
    /* where the total stands. On the line of the two switches, at its right end, when the page's own rule says there is room (--line in index.html: the switches are narrower there, and the room is kept also before the first star).
       Else at the end of the first chapter's heading, level with it, and only the star and the number where the chapter's name leaves too little room. It is one button that moves, also while the window is resized, and it stays outside the list, which is written anew whenever the course, the chapter or the mode changes */
    const tools = document.querySelector('.tools'), modes = document.querySelector('.mode');
    function tuck() {
      if (!spot) return;
      const line = !!modes && getComputedStyle(modes).getPropertyValue('--line').trim() === '1', h = list.querySelector('h2,.none');
      for (const e of list.querySelectorAll('h2,.none')) if (e.style.paddingRight) e.style.paddingRight = '';
      sum.classList.remove('s'); if (sum.hidden) return;
      const R = box.getBoundingClientRect(); let end = 0, mid = 0;
      if (line) { const m = modes.firstElementChild.getBoundingClientRect(); end = parseFloat(getComputedStyle(box).paddingRight) || 0; mid = (m.top + m.bottom) / 2; }
      else {
        if (!h) return; const name = h.querySelector('div'); let need = 1e4;
        if (name) { name.style.cssText = 'flex:none;white-space:nowrap'; need = name.getBoundingClientRect().right - h.getBoundingClientRect().left; name.style.cssText = ''; }
        sum.classList.toggle('s', need + 14 + sum.offsetWidth > h.clientWidth); h.style.paddingRight = sum.offsetWidth + 12 + 'px';
        const q = h.getBoundingClientRect(); end = Math.max(0, R.right - q.right); mid = name ? (q.top + q.bottom) / 2 : q.top + 46;
      }
      const top = Math.round(mid - R.top - 22);
      sum.style.right = end + 'px'; sum.style.top = top + 'px'; ex.style.top = top + 52 + 'px'; ex.style.setProperty('--end', Math.max(0, Math.min(end, R.width - 350)) + 'px');
    }
    if (spot) { if ('ResizeObserver' in window) { const see = new ResizeObserver(tuck); see.observe(list); if (tools) see.observe(tools); } addEventListener('resize', tuck); if (document.fonts) document.fonts.ready.then(tuck); }
    /* a mouse on the stars of a card shows how to earn them. The card itself stays one link */
    const by = document.createElement('div'); by.className = 'st-tip at'; by.hidden = true; by.setAttribute('aria-hidden', 'true'); document.body.append(by); let at = null;
    list.addEventListener('pointerover', e => {
      const z = e.pointerType === 'mouse' && e.target.closest && e.target.closest('.st-r'); if (z === at) return; at = z; by.hidden = true; if (!z) return;
      const k = (z.closest('[data-k]') || {dataset: {}}).dataset.k || nameOf(z.closest('a.card').getAttribute('href').split(/[?#]/)[0]), g = /^Game/.test(z.getAttribute('aria-label')), s = stars(k);
      setTimeout(() => { if (at !== z) return; by.innerHTML = g ? `<b>${SET(1)}</b>` + list3(goalsOf(RULES[k] || {}), [0, 1, 2].map(i => i < s)) : `<b>${list.classList.contains('demos') ? 'Mastery level' : SET(0)}</b>${list.classList.contains('demos') ? 'Open it and try three things' : 'Open the simulation and try three things'}. Each one earns a star.`; by.hidden = false;
        const q = z.getBoundingClientRect(), w = by.offsetWidth, h = by.offsetHeight; by.style.left = Math.max(8, Math.min(q.left, innerWidth - w - 8)) + 'px'; by.style.top = (q.bottom + 8 + h > innerHeight ? q.top - h - 8 : q.bottom + 8) + 'px'; }, 200);
    });
    list.addEventListener('pointerleave', () => { at = null; by.hidden = true; }); addEventListener('scroll', () => { at = null; by.hidden = true; }, { passive: true });
    new MutationObserver(paint).observe(list, { childList: true }); paint();
    /* back from a game: the page can come out of the browser's memory with the old stars */
    addEventListener('pageshow', e => { if (e.persisted) { data = {}; load(); paint(); } });
    addEventListener('storage', e => { if (e.key === KEY || e.key === null) { data = {}; load(); paint(); } });
  }

  /* ==================== a simulation page */
  let last = '', goals = null, api = {};
  function page() {
    const panel = document.querySelector('.panel'), bar = document.querySelector('.vw'), name = nameOf(location.pathname), entry = simsOf(name);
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
.vw .st-b{padding:0 7px;gap:6px;color:#e9eef6}.vw .st-b svg{width:22px;height:22px}.vw .st-b .st-r{gap:3px;vertical-align:0}.vw .st-b path+path{display:inline}html.full .vw .st-b{padding:0 8px}
/* a star that has just been earned: it fills, glows and says how many, for a few seconds. Nothing leaves the bar */
.vw .st-b.won,.vw .st-b.won:hover{background:#3a4a70;color:#fff}.st-w{font-weight:800}.st-b .n .f{transform-box:fill-box;transform-origin:center;animation:st-fill .7s .1s cubic-bezier(.2,.9,.3,1.2) both}.st-b .n{animation:st-glow 1.1s .1s ease-out 3}
@keyframes st-fill{0%{transform:scale(0)}60%{transform:scale(1.5)}100%{transform:none}}@keyframes st-glow{35%{filter:drop-shadow(0 0 6px #ffe14d) brightness(1.35);transform:scale(1.22)}}
@media(prefers-reduced-motion:reduce){.st-b .n,.st-b .n .f{animation:none}}
/* on a simulation the stars are small and quiet: no glow, no growing. A new one only fades in, with a plain word */
.vw .st-b.calm{gap:5px;color:#b9c3d6}.vw .st-b.calm svg{width:16px;height:16px}.vw .st-b.calm .st-r{gap:2px}.vw .st-b.calm.won,.vw .st-b.calm.won:hover{background:transparent;color:#cdd6e6}.vw .st-b.calm:hover{color:#fff}.calm .st-w{font-weight:650}
.vw .st-b.calm .f{fill:#c3b276;stroke:#c3b276}.st.calm .f{fill:#d3c48f;stroke:#857a55}.st.calm summary .st-r svg{width:16px;height:16px}.st-b.calm .n{animation:none}.st-b.calm .n .f{animation:st-soft 1.2s both}@keyframes st-soft{from{opacity:0}}
.st-tip.calm .f{fill:#d3c48f;stroke:#857a55}@media(prefers-reduced-motion:reduce){.st-b.calm .n .f{animation:none}}
/* a narrow bar gives up the words beside its icons first, never the stars. The names stay for screen readers and in the tips */
.vw.t1 button,.vw.t1 .gi-b.gi-b{padding:0 7px!important}.vw.t1{gap:2px!important}html:not(.full) .vw.t2 :is(.vw-x,.vw-f)>span{display:none}.vw.t3 .st-q{display:none}.vw.t4:has(.won) .gi-b{display:none!important}.vw.t5 .st-w{display:none}.vw.t5 .st-b svg{width:18px;height:18px}
.sim>.st-tip{position:fixed;z-index:70}.st-v{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
@media print{.st,.st-b,.st-tip{display:none!important}}`);

    const box = document.createElement('details'); box.className = 'st'; box.open = true;
    box.innerHTML = `<summary><em class="st-nm" style="font-style:normal"></em> <span></span></summary><div class="st-in"><ul></ul><div class="st-l" hidden></div><p class="st-s"></p><p class="st-n"></p><p class="st-v" role="status"></p></div>`;
    const lab = panel.querySelector(':scope>.lab'); if (lab) lab.before(box); else panel.append(box);
    const q = s => box.querySelector(s), b = document.createElement('button'), ex = document.createElement('div'); b.className = 'st-b';
    if (bar) { const x = bar.querySelector('.vw-x'); if (x) x.before(b); else bar.append(b); }
    const sim = document.querySelector('.sim'), stage = document.querySelector('.stage'); sim.append(ex);
    const now3 = () => { const g = inGame(), s = get(name), on = g ? [0, 1, 2].map(i => i < stars(name)) : [1, 2, 4].map(k => !!((s.d | 0) & k)); return { g, s, on, n: on.filter(Boolean).length, texts: g ? goalsOf(rule) : goals ? goals.map(z => z[0]) : [] }; };
    /* beside the picture's bar with a mouse. On a phone it lies over the controls, so that it never covers the picture */
    const small = () => matchMedia('(max-width:880px),(max-width:960px) and (max-height:500px) and (orientation:landscape)').matches;
    const about = tip(b, ex, e => { const z = now3(); e.classList.toggle('calm', !z.g); e.innerHTML = `<b>${SET(z.g)}: ${z.n} of 3</b>` + list3(z.texts, z.on) + (z.g && rule.n ? '<p>New numbers give you new tries.</p>' : '') + `<p>${kept()}</p>`; }, e => {
      Object.assign(e.style, { left: '', top: '', width: '', maxHeight: '' }); let r = b.getBoundingClientRect(), x = r.left, y = r.bottom + 8, w = 0;
      if (small()) { let s = stage.getBoundingClientRect(), p = panel.getBoundingClientRect(); const side = p.left >= s.right - 4;
        if (!side && innerHeight - s.bottom < 250 && !document.documentElement.classList.contains('full')) { scrollBy({ top: Math.max(0, Math.min((bar || stage).getBoundingClientRect().top, 250 - (innerHeight - s.bottom))), behavior: 'instant' }); s = stage.getBoundingClientRect(); }
        x = side ? p.left : 10; w = (side ? Math.min(p.right, innerWidth - 8) : innerWidth - 10) - x; y = side ? 8 : Math.min(s.bottom + 8, innerHeight - 150); e.style.width = w + 'px'; }
      else { w = e.offsetWidth; x = Math.max(8, Math.min(x, innerWidth - w - 8)); y = Math.max(8, Math.min(y, innerHeight - e.offsetHeight - 8)); }
      e.style.left = x + 'px'; e.style.top = y + 'px'; e.style.maxHeight = innerHeight - y - 8 + 'px'; });
    /* the bar on every width: words go first, stars stay */
    const fit = () => { if (window.BarFit) return BarFit(); if (!bar) return; const t = ['t1', 't2', 't3', 't4', 't5']; bar.classList.remove(...t); const wide = () => { const e = [...bar.children].map(z => z.getBoundingClientRect()).filter(q => q.width); return e.length && Math.max(...e.map(q => q.right)) > bar.getBoundingClientRect().right - (parseFloat(getComputedStyle(bar).paddingRight) || 0) + 1; }; for (const c of t) { if (!wide()) break; bar.classList.add(c); } };
    addEventListener('resize', fit); if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);

    let won = null; /* while a new star shows: how many there were before it */
    function draw() {
      const { g, s, on, n, texts } = now3();
      const set = (e, h) => { if (e._h !== h) e.innerHTML = e._h = h; };
      box.classList.toggle('calm', !g); b.classList.toggle('calm', !g); set(q('.st-nm'), SET(g)); set(q('summary span'), row(n)); b.classList.toggle('won', won !== null); set(b, row(n, SET(g), 1, won ?? 3) + (won !== null ? `<span class="st-w">${n} of 3 stars</span>` : '<span class="st-q" aria-hidden="true">?</span>')); fit(); set(q('ul'), texts.map((t, i) => `<li>${star(on[i])}<span>${t}<span hidden>${on[i] ? ', done' : ''}</span></span></li>`).join(''));
      const lv = q('.st-l'); lv.hidden = !(g && rule.n);
      if (g && rule.n) { const chip = i => { const v = (s.l || {})[i + (rule.from || 0)], t = rule.names ? rule.names[i - 1] : i; return `<i class="${v ? 'w' : ''}" role="img" aria-label="${window.Levels ? 'level' : rule.noun} ${t}: ${v === 2 ? `won in ${rule.set || tries(rule) + ' tries or fewer'}` : v ? 'won' : 'not yet'}">${v === 2 ? star(1) : v ? TICK : ''}${t}</i>`; }, up = t => t && t[0].toUpperCase() + t.slice(1);
        const k = rule.groups ? rule.n / rule.groups.length : rule.n; set(lv, (rule.groups || [up(rule.names && !/^\d/.test(rule.names[0]) ? '' : window.Levels ? 'levels' : many(rule)) || '']).map((t, j) => (j ? '<u></u>' : '') + (t ? `<b>${t}</b>` : '') + Array.from({ length: k }, (z, i) => chip(j * k + i + 1)).join('')).join('')); }
      set(q('.st-s'), g ? rule.n && !rule.best ? n === 2 ? 'Play any of them again and win it in fewer tries.' : '' : (z => z ? z[0].toUpperCase() + z.slice(1) + '.' : '')(bestOf(name, rule)) : '');
      set(q('.st-n'), kept());
    }
    let quiet = 0;
    function earned(was) { save(); const now = now3().n; if (now <= was) return draw(); about.close(); won = null; draw(); won = was; draw(); q('.st-v').textContent = now === 3 ? 'That’s all three stars!' : `You earned an achievement star. ${now} of 3.`; clearTimeout(quiet); quiet = setTimeout(() => { won = null; q('.st-v').textContent = ''; draw(); }, 5000); }

    /* ---- the game */
    const slip = {}, clean = () => { for (const k in slip) slip[k] = 0; };
    function judge(was) { me().g = stars(name); earned(was); }
    const level = () => rule.n ? rule.at ? rule.at() : said(/(?:Level|Round|Swing|Throw|Jump|Door|Run|Shift|Leg|Lock|Job|Stage|Wave) (\d+)/)() : 0;
    function round(won, say = '') {
      const at = level(); if (!won) { slip[at] = (slip[at] || 0) + 1; return; }
      const s = me(), was = stars(name); s.w = (s.w || 0) + 1;
      if (rule.n && at >= 1 && at <= rule.n) { s.l = s.l || {}; const k = at + (rule.from || 0); s.l[k] = Math.max(s.l[k] || 0, slip[at] >= tries(rule) ? 1 : 2); }
      if (rule.lives) { /* the pages with balls say on which one it went in */ const m = /(?:on shot|on swing|on ball) (\d)/.exec(text($('gmsg'))), q = window.Game && Game.say ? rule.once && rule.once.test(say) ? 1 : 3 - (slip[at] || 0) : m ? 4 - m[1] : /first shot|first ball|in one!/.test(text($('gmsg'))) ? 3 : 1; s.v = Math.max(s.v || 0, Math.min(3, Math.max(1, q))); }
      slip[at] = 0; if (rule.best) { const m = rule.best[0].exec(say); if (m) s.b = Math.max(s.b || 0, +m[1]); } judge(was);
    }
    /* fresh numbers start the tries again: a button for new ones, a round picked again, or a game that deals new ones after a miss */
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
      /* pages with a score of their own. They are looked at five times a second */
      let old = null;
      const look = { 'three-point-shot': () => { const t = [...panel.querySelectorAll('.tile')].find(z => /^Spots made/.test(text(z))), m = t && /(\d+) of (\d+)/.exec(text(t.querySelector('b'))); return m && [+m[1], +m[2]]; } }[name] || (() => { const m = /: (\d+) of (\d+)/.exec(text($('score'))); return m && [+m[1], +m[2]]; });
      setInterval(() => {
        if (document.hidden || !inGame()) return;
        if (rule.quiz) { const h = document.querySelector('#quiz h2'), m = h && /^(\d+) out of 10$/.exec(text(h)); if (!m) { old = null; return; } if (old) return; old = 1; const s = me(); if (+m[1] > (s.b || 0)) { const was = stars(name); s.b = +m[1]; judge(was); } return; }
        const now = look(); if (!now) return; if (old && now[1] > old[1]) { const w = now[0] - old[0]; if (w > 0) for (let i = 0; i < w; i++) round(true); else round(false); } old = now;
      }, 200);
    }

    /* ---- the simulation: three small things to try. They count only after someone has touched the page, and once the hand is still */
    if (HAS.demo.includes(name)) {
      const s = document.createElement('script'); s.src = root + 'assets/stars-goals.js?v=' + V; s.onload = () => { goals = (window.StarGoals || {})[name] || null; if (goals) { goals = goals.map(g => g === 'mystery' ? ['Answer Predict first or solve the Mystery in Lab tools'] : g === 'predict' ? ['Answer a Predict first question in Lab tools'] : g); watch(); } draw(); }; document.head.append(s);
    }
    function watch() {
      const flat = e => text(e).replace(/\u00a0/g, ' '), plain = v => String(v).replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&');
      let touched = 0, since = 0; const did = {}, mem = goals.map(() => ({})), put = {}, now = () => performance.now();
      if (window.Lab && Lab.put) { const f = Lab.put; Lab.put = (k, v) => { put[k] = String(v); f(k, v); }; const g = Lab.tiles; Lab.tiles = a => { for (const z of a) put[flat({ textContent: plain(z[0]) })] = plain(z[1]); return g(a); }; }
      const real = e => e.isTrusted || window.StarTest;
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
      document.addEventListener('predicted', () => goals.forEach((g, i) => { if (!g[1]) win(i); })); /* an answer in Lab tools, from predict.js */
      if (lab) new MutationObserver(() => { if (!lab.classList.contains('hit')) return; goals.forEach((g, i) => { if (!g[1] && (/Mystery/.test(g[0]) ? lab.querySelector('.lab-ans') : lab.querySelector('.lab-pick'))) win(i); }); }).observe(lab, { attributes: true, attributeFilter: ['class'] });
      const check = () => { if (!touched || window.Lab && Lab.predicting || document.hidden || inGame() || now() - since < 450 || lab && !lab.hidden && lab.querySelector('.lab-pick')) return; goals.forEach((g, i) => { if (!g[1] || (get(name).d | 0) & 1 << i) return; let ok = false; try { ok = g[1](h, mem[i]); } catch (e) {} if (ok) win(i); }); };
      setInterval(check, 300); api.check = check; api.h = h;
    }

    if (gt) new MutationObserver(draw).observe(gt, { attributes: true, subtree: true, attributeFilter: ['aria-pressed'] });
    addEventListener('storage', e => { if (e.key === KEY || e.key === null) { data = {}; load(); draw(); } });
    draw(); api.draw = draw; api.round = round; api.level = level;
  }

  if (/\/sph\du\//.test(location.pathname)) { if (document.readyState === 'loading') addEventListener('DOMContentLoaded', page); else page(); } else if ($('list')) front(); else addEventListener('DOMContentLoaded', front);
  return { get data() { return data; }, got, most, stars, HAS, RULES, goalsOf, api, V };
})();
