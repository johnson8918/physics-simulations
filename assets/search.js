/* The search box on the front page. It finds pages by name, by topic and by coursebook section.
   Names, sections, chapters and sentences come from catalogue.js as the page loads, so a renamed or a new page needs no change here.
   TOPICS adds the words that students use and that catalogue.js doesn't have. A page without a line here is still found by its name, its section and its sentence.
   There is one box in the side list (laptop) and one in the bar at the top (phone, or tabs hidden); index.html shows the one that fits.
   In Education mode it shows simulations by their own names. In Game mode it shows the game's name and opens the game. */
(() => {
  const TOPICS = {
    'sph3u/distance-or-displacement': 'suvat kinematics scalar vector distance displacement speed velocity average speed average velocity position uniform motion one dimension five key equations kinematics equations uniform acceleration braking reaction time stopping distance traffic light yellow light moose goose lunch odometer trip computer coffee car hallway walk',
    'sph3u/motion-graphs': 'suvat kinematics position time velocity time acceleration time slope area under curve displacement speed uniform motion car',
    'sph3u/crossing-a-river': 'relative velocity vector addition boat current heading resultant components 2d kinematics',
    'sph3u/projectile-motion': 'kinematics cannon cliff horizontal vertical components range time of flight gravity free fall parabola trajectory',
    'sph3u/golf-on-a-slope': 'projectile golf shot on a slope hill incline range hole in one basketball three-point shot hoop nothing but net trajectory launch angle kinematics sports ball',
    'sph3u/cart-on-a-table': 'newton second law f=ma tension pulley string free body diagram fbd acceleration system connected objects friction',
    'sph3u/third-law': 'fbd newton action reaction pairs skaters forces mass acceleration',
    'sph3u/tug-of-war': 'fbd newton third law static friction rope tension net force shoes coefficient mass',
    'sph3u/terminal-speed': 'fbd air resistance drag free fall gravity parachute terminal velocity skydiving net force',
    'sph3u/elevator': 'normal force weightless free fall scale newton second law gravity fbd',
    'sph3u/friction-up-close': 'fbd static kinetic friction coefficient mu surface normal force slip ice',
    'sph3u/roller-coaster': 'kinetic potential gravitational energy conservation of energy work hill loop track height speed',
    'sph3u/coffee-for-mr-li': 'heat specific heat capacity thermal equilibrium q=mcΔt q=mcdt temperature mixture milk calorimetry',
    'sph3u/heating-curve': 'rink night hockey ice skating kettle latent heat fusion vaporization melting boiling freezing phase change states of matter ice water steam temperature',
    'sph3u/alpha-beta-gamma': 'radioactive decay nuclear equation nucleus isotope shielding penetrating helium electron',
    'sph3u/half-life': 'radioactive decay carbon dating isotope exponential nuclei random',
    'sph3u/chain-reaction': 'nuclear fission reactor candu uranium neutron control rods moderator critical mass power',
    'sph3u/wave-particles': 'transverse longitudinal wave particle motion amplitude medium vibration mechanical',
    'sph3u/sound-waves': 'compression rarefaction longitudinal speed of sound echo pitch loudness frequency amplitude temperature',
    'sph3u/guitar-strings': 'frequency tension linear density wave speed on a string pitch tuning fundamental harmonic music instrument',
    'sph3u/hearing-range': 'audible infrasonic ultrasonic frequency hertz hz ear pitch sound',
    'sph3u/pulses': 'interference constructive destructive reflection fixed end free end principle of superposition',
    'sph3u/standing-waves': 'node antinode harmonic resonance air column open closed pipe string fundamental overtone wavelength music',
    'sph3u/beats': 'beat frequency interference tuning sound acoustic',
    'sph3u/doppler-and-mach-cone': 'doppler shift sonic boom supersonic mach number siren frequency speed of sound jet shock wave',
    'sph3u/resonance': 'wrecking ball pendulum energy demolition crane natural frequency resonant earthquake bridge sway driving frequency swing amplitude damping',
    'sph3u/circuit-builder': 'electric circuit series parallel resistor bulb battery switch ammeter voltmeter ohms law current voltage potential difference resistance kirchhoff',
    'sph3u/connecting-meters': 'ammeter voltmeter ohmmeter multimeter current voltage potential difference resistance series parallel circuit',
    'sph3u/circuits': 'lights out cottage lamp breaker dimmer series parallel bulb brightness power fuse kirchhoff current voltage resistance ohms law equivalent resistance house wiring',
    'sph3u/wire-to-electromagnet': 'rhr em magnetic field solenoid coil straight conductor loop iron core compass right-hand rule oersted magnetism electromagnetism',
    'sph3u/right-hand-rules': 'rhr magnetic field straight conductor solenoid coil motor principle force direction left-hand rule electromagnetism',
    'sph3u/motor-and-generator': 'emf rhr dc motor principle electromagnetic induction split ring commutator slip rings armature brushes torque electromagnetism why motors need a split ring',
    'sph3u/faraday-ring': 'emf electromagnetic induction transformer step up step down turns ratio primary secondary coil voltage iron core law',
    'sph3u/lenzs-law': 'emf electromagnetic induction induced current eddy currents falling magnet copper tube conservation of energy',
    'sph3u/ac-generator-and-motor': 'emf alternating current slip rings electromagnetic induction generator power coil',
    'sph4u/displacement-around-a-corner': 'suvat kinematics vectors vector addition components displacement in two dimensions distance speed average velocity tip to tail angle direction uniform acceleration in two dimensions average acceleration curve constant speed vector subtraction relative motion intercept coffee drone goose geese lunch car hallway corner walk',
    'sph4u/motion-graphs': 'suvat kinematics position time velocity time acceleration time slope area under curve displacement car',
    'sph4u/projectile-motion': 'kinematics cannon cliff components range time of flight parabola trajectory gravity',
    'sph4u/golf-on-a-slope': 'projectile golf shot on a slope hill incline range hole in one basketball three-point shot hoop nothing but net trajectory launch angle kinematics sports ball',
    'sph4u/river-crossing': 'relative velocity vector addition boat current heading resultant components frame',
    'sph4u/flight-in-wind': 'relative velocity plane airspeed ground speed heading vector addition navigation sine law cosine law',
    'sph4u/ramp-and-friction': 'inclined plane incline static kinetic friction coefficient crate slope components normal force fbd ski dynamics',
    'sph4u/cart-and-hanging-mass': 'newton second law tension pulley string friction acceleration connected objects fbd dynamics atwood',
    'sph4u/ball-on-a-bus': 'non-inertial frame inertial frame fictitious force pendulum accelerating apparent observer',
    'sph4u/hammer-throw': 'uniform circular motion centripetal acceleration centripetal force tangent velocity release string tension period radius speed hammer ball on a string sling discus projectile relative position goose popcorn',
    'sph4u/rotating-frames': 'centripetal acceleration centrifugal force coriolis merry-go-round turntable circular motion non-inertial frame fictitious',
    'sph4u/banked-curve': 'fbd centripetal force circular motion friction car road downforce normal force design speed',
    'sph4u/vertical-loop': 'fbd centripetal force circular motion roller coaster normal force minimum speed conservation of energy apparent weight',
    'sph4u/mass-on-a-spring': 'hookes law simple harmonic motion shm elastic potential energy spring constant period amplitude oscillation damping',
    'sph4u/bungee-jump': 'elastic potential energy hookes law spring constant conservation of energy cord gravity',
    'sph4u/airbag-crash': 'impulse momentum force time graph crash car safety collision average force',
    'sph4u/collisions-2d': 'conservation of momentum elastic inelastic collision glancing kinetic energy pool billiards air hockey vectors 1d 2d one dimension two dimensions',
    'sph4u/orbits-and-energy': 'slingshot gravity assist mars venus probe coffee satellite escape velocity escape speed gravitational potential energy kepler ellipse universal gravitation earth total energy space',
    'sph4u/electric-field-lines': 'coulombs law point charge dipole equipotential electric field force electrostatics',
    'sph4u/electric-potential': 'voltage electric potential energy equipotential point charge potential difference electrostatics',
    'sph4u/millikan-oil-drop': 'elementary charge parallel plates electric field electron quantized charge uniform field',
    'sph4u/right-hand-rules': 'rhr magnetic field straight conductor solenoid motor force direction left-hand rule moving charge',
    'sph4u/charges-in-a-magnetic-field': 'rhr mass spectrometer lorentz force circular path radius ion isotope magnetic force velocity selector',
    'sph4u/loudspeaker': 'rhr magnetic force on a conductor f=ilb voice coil current motor force sound speaker cone magnet turns',
    'sph4u/helical-motion': 'rhr helix aurora lorentz force pitch spiral magnetic field charged particle solar wind cyclotron',
    'sph4u/refraction': 'tir water waves ripple tank universal wave equation wavelength frequency speed depth shallow laser heist mirror law of reflection vault snells law index of refraction critical angle total internal reflection laser light optics apparent depth fibre',
    'sph4u/diffraction': 'gap wavelength barrier spreading huygens ripple tank harbour',
    'sph4u/particle-or-wave': 'newton corpuscular theory huygens principle wave theory of light refraction speed of light in water model',
    'sph4u/two-point-sources': 'interference nodal line antinodal path difference constructive destructive ripple tank',
    'sph4u/double-slit': 'young interference fringes laser wavelength light bright dark path difference double-slit experiment',
    'sph4u/thin-films': 'interference soap bubble film thickness phase change reflection oil colours anti-reflective coating',
    'sph4u/slits-and-gratings': 'single slit diffraction grating interference central maximum lines per centimetre spectrum cd',
    'sph4u/two-headlights': 'resolution rayleigh criterion aperture single slit diffraction pupil telescope resolving power',
    'sph4u/electromagnetic-waves': 'polarization polarizer malus law light em wave electric field magnetic field sunglasses',
    'sph4u/frames-of-reference': 'einstein postulates speed of light constant inertial frame special theory of relativity train',
    'sph4u/simultaneity': 'relativity of simultaneity einstein train platform clocks synchronized frame',
    'sph4u/light-clock': 'time dilation lorentz factor gamma proper time einstein moving clocks',
    'sph4u/muon-race': 'time dilation length contraction lorentz factor cosmic rays half-life lifetime muon experiment',
    'sph4u/twin-trip': 'twin paradox time dilation proper time space travel star ageing einstein lorentz factor',
    'sph4u/length-contraction': 'proper length lorentz factor gamma spaceship moving object einstein',
    'sph4u/momentum-and-energy': 'relativistic momentum rest energy mass energy equivalence e=mc2 e=mc² total energy electron accelerator kinetic energy',
    'sph4u/electrons-one-at-a-time': 'wave-particle duality matter waves de broglie wavelength double slit probability interference',
    'sph4u/photoelectric-effect': 'photon work function threshold frequency stopping potential planck constant einstein quantum light',
    'sph4u/hot-objects': 'blackbody radiation wien law planck ultraviolet catastrophe temperature spectrum star infrared quantum',
    'sph4u/quark-builder': 'quarks proton neutron hadron baryon meson standard model colour confinement strong force elementary particle',
  };
  /* a unit's colour and icon, the same as on its tile */
  const look = x => { const { COLOUR, UNIT, ICON, WAVE } = CHAPTER_LOOK, [l, d] = COLOUR[(UNIT[x.c]?.[x.u.icon - 1] || 1) - 1]; return [`--l:${l};--d:${d}`, `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[x.c]?.[x.u.icon - 1] || WAVE}"/></svg>`]; };
  const NAME = 'Search', HINT = 'Name, topic or section', MOST = 12;
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  /* "Young’s" and "youngs", "é" and "e", "E = mc²" and "e=mc2" are the same to it */
  const plain = t => String(t).normalize('NFKD').replace(/[\u0300-\u036f’'‘]/g, '').toLowerCase();
  const words = t => plain(t).match(/[a-zµ-ω]*\d+(?:\.\d+)?[a-z]*|[a-zµ-ω]+/g) || [];
  const SKIP = new Set('a an and at by chapter ch for from how in is of on or section sections sec the to vs what why with'.split(' '));
  const COURSE = { sph3u: 'SPH3U', '3u': 'SPH3U', sph4u: 'SPH4U', '4u': 'SPH4U' };
  /* the front page has two boxes (.sr): in its bar and in its side panel. A simulation page has one (.sq), in the panel that site.js makes; its addresses start from ROOT */
  const FRONT = !!document.getElementById('chapters'), BOX = FRONT ? '.sr' : '.sq', ROOT = FRONT ? '' : new URL('..', document.currentScript.src).href;
  const inGames = () => { if (FRONT) return document.documentElement.dataset.side === 'games'; try { return localStorage.getItem('side') === 'games'; } catch (e) { return false; } };
  const LIST = SIMULATIONS.map((s, i) => ({ s, i })).filter(o => !o.s.draft).map(({ s, i }) => {
    const sim = s.demo || s.title, own = s.play || '', sections = [];
    /* '9.2a', 'Nelson 10.4', and the span '11.1 to 11.9' */
    for (const t of s.sections || []) {
      const m = t.match(/\d+\.\d+[a-z]?/g) || [];
      sections.push(...m);
      if (/ to /.test(t) && m.length === 2) for (let c = parseInt(m[0]), a = +m[0].split('.')[1].replace(/\D/g, ''), b = +m[1].split('.')[1].replace(/\D/g, ''); a < b; a++) sections.push(c + '.' + a);
      if (/ to /.test(t) && m.length === 2 && parseFloat(m[0]) === parseFloat(m[1])) for (let a = m[0].slice(-1).charCodeAt(), b = m[1].slice(-1).charCodeAt(); a < b; a++) sections.push(m[0].slice(0, -1) + String.fromCharCode(a));
    }
    return { s, i, sim, sections, names: ' ' + words(sim).join(' ') + ' / ' + words(own).join(' '), fields: [[words(sim + ' ' + own + ' ' + (s.title === sim ? '' : s.title) + ' ' + (s.short || '')), 10], [words(TOPICS[s.page.replace('.html', '')] || ''), 6],
      [words(s.chapters.map(c => (CHAPTERS[s.course] || {})[c] || '').join(' ')), 4], [words(s.about + ' ' + (s.game || '')), 2]] };
  });
  const root = w => w.length > 4 && w.endsWith('ies') ? w.slice(0, -3) + 'y' : w.length > 3 && /[^su]s$/.test(w) ? w.slice(0, -1) : w;
  /* how far apart two words are, in letters; for a slip of the finger when nothing else is found */
  const far = (a, b) => { let p = [...Array(b.length + 1).keys()], pp; for (let i = 1; i <= a.length; i++) { const r = [i]; for (let j = 1; j <= b.length; j++) { r[j] = Math.min(p[j] + 1, r[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) r[j] = Math.min(r[j], pp[j - 2] + 1); } pp = p; p = r; } return p[b.length]; };
  const near = (w, v) => { const k = w.length < 5 ? 0 : w.length < 8 ? 1 : 2; return k && Math.abs(v.length - w.length) <= k && far(w, v) <= k; };
  function rate(o, w, loose) {
    let best = 0;
    if (/^\d+(\.\d+)?[a-z]?$/.test(w)) {
      if (!w.includes('.')) { if (o.s.chapters.includes(+w) || o.sections.some(x => x.split('.')[0] === w)) best = 12 + (o.s.chapters[0] === +w); }
      else for (const x of o.sections) { if (x === w) best = 14; else if (x.replace(/[a-z]$/, '') === w.replace(/[a-z]$/, '') && (!/[a-z]$/.test(w) || !/[a-z]$/.test(x))) best = Math.max(best, 12); }
    }
    const r = root(w);
    for (const [list, worth] of o.fields) for (const v of list) {
      if (v === w || root(v) === r) best = Math.max(best, worth + 2); else if (v.startsWith(r)) best = Math.max(best, worth); else if (loose && near(r, root(v))) best = Math.max(best, worth - 1);
    }
    return best;
  }
  /* the units come from UNITS in catalogue.js: 'unit 4', 'unit 4 grade 12' and a unit's name give the unit itself on the first line, then all its simulations */
  const ALL = Object.keys(UNITS).flatMap(c => UNITS[c].map((u, i) => ({ c, n: i + 1, u, w: words(u.name).filter(w => !SKIP.has(w)), also: words(u.also || '') })));
  const same = (a, b) => root(a) === root(b), inUnit = x => LIST.filter(o => o.s.course === x.c && o.s.chapters.some(n => x.u.chapters.includes(n)));
  let units = []; /* the units that the last search asked for */
  function find(text) {
    let all = words(plain(text).replace(/\b(units?)(\d)/g, '$1 $2')), course = '';
    if (/\bgrade 11\b/.test(plain(text))) { course = 'SPH3U'; all = all.filter(w => w !== 'grade' && w !== '11'); }
    if (/\bgrade 12\b/.test(plain(text))) { course = 'SPH4U'; all = all.filter(w => w !== 'grade' && w !== '12'); }
    all = all.filter(w => COURSE[w] ? (course = COURSE[w], false) : true);
    units = [];
    const here = (document.querySelector('.cs [aria-pressed=true],.cs [aria-current]') || {}).textContent, pool = ALL.filter(x => !course || x.c === course).sort((a, b) => (b.c === here) - (a.c === here));
    const list = more => [...new Set([...units.flatMap(inUnit), ...more])], at = all.findIndex(w => /^units?$/.test(w));
    if (at >= 0) {
      const n = /^[1-9]$/.test(all[at + 1] || '') ? +all[at + 1] : 0, hit = pool.filter(x => !n || x.n === n);
      all.splice(at, n ? 2 : 1);
      if (!all.some(w => !SKIP.has(w))) { units = hit; return n ? list([]) : []; }
      if (n) { const only = new Set(hit.flatMap(inUnit)); const r = find((course ? course + ' ' : '') + all.join(' ')).filter(o => only.has(o)); units = []; return r; }
    }
    const some = all.filter(w => !SKIP.has(w)), ask = some.length ? some : course ? [] : all;
    if (!ask.length && !course) return [];
    units = ask.length ? pool.filter(x => [x.w, x.also].some(w => w.length === ask.length && ask.every(a => w.some(v => same(v, a))))) : [];
    const look = loose => LIST.map(o => {
      if (course && o.s.course !== course) return null;
      let sum = o.s.course === here ? 3 : 0;
      for (const w of ask) { const r = rate(o, w, loose); if (!r) return null; sum += r; }
      /* the words as they stand in a name come first */
      if (ask.length && (o.names.startsWith(' ' + all.join(' ')) || o.names.includes(' / ' + all.join(' ')))) sum += 12;
      return [sum, o];
    }).filter(Boolean).sort((a, b) => b[0] - a[0] || a[1].i - b[1].i).map(r => r[1]);
    const found = look(false); if (units.length) return list(found);
    if (found.length) return found;
    units = pool.filter(x => ask.length && ask.every(a => x.w.some(v => v.startsWith(root(a))))); /* part of a unit's name, such as modern */
    return units.length ? list([]) : look(true);
  }
  window.findOnSite = find; /* for the tests */

  document.head.insertAdjacentHTML('beforeend', `<style>
.cl .found{color-scheme:dark;--card:#0b1020;--ink:#e9eef6;--mute:#a9b6cc;padding:0 6px 12px;border-radius:0;box-shadow:none}.cl .found a[aria-selected=true]{background:#1f2a44}
.found a{color:inherit;text-decoration:none}.found p{margin:0}
.sr{color:#e9eef6}
.sr input{display:block;width:100%;height:100%;margin:0;padding:0 8px 0 35px;border:0;border-radius:inherit;background:none;color:inherit;font:600 16px/1.2 var(--f);-webkit-appearance:none;appearance:none}
.sr input::placeholder{color:#c4cee0;opacity:1}.sr input::-webkit-search-cancel-button{display:none}
.sr input:focus{outline:none}.sr:focus-within{outline:3px solid #22b8f0;outline-offset:-3px}
.sr svg{position:absolute;left:11px;top:50%;margin-top:-8.500px;pointer-events:none}
.sr button{position:absolute;right:0;top:0;bottom:0;width:42px;margin:0;padding:0;border:0;border-radius:inherit;background:none;color:#c4cee0;display:none;place-items:center}.sr button svg{position:static;margin:0}
.sr button:hover{color:#fff}.sr button:focus-visible{outline:3px solid #22b8f0;outline-offset:-3px}
.sr.on{background:#26324f}.sr.on input{padding-right:42px}.sr.on button{display:grid}
.found{position:fixed;z-index:60;margin:0;padding:6px;overflow-y:auto;overscroll-behavior:contain;border-radius:16px;background:var(--card);color:var(--ink);box-shadow:0 0 0 1px var(--line),0 18px 44px rgba(8,20,45,.34);font:16px/1.35 var(--f)}
.found[hidden]{display:none}
.found a{display:grid;grid-template-columns:80px minmax(0,1fr);gap:12px;align-items:center;padding:7px;border-radius:11px}
.found a[aria-selected=true]{background:light-dark(#e6eefb,#22304a)}
.found img{display:block;width:80px;height:50px;border-radius:7px;object-fit:cover;background:#0b1020}
.found a>i{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;height:50px;border-radius:7px;background:light-dark(var(--l),var(--d));color:var(--card);font:800 13.5px/1 var(--f)}
.found a>i svg{width:26px;height:26px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.found b{display:block;font-weight:750;line-height:1.25;overflow-wrap:break-word}.found span span{display:block;margin-top:2px;color:var(--mute);font-size:14px}
.found p{padding:12px 12px 13px;overflow-wrap:anywhere}.found p span{display:block;margin-top:3px;color:var(--mute);font-size:15px}
.found-say{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
@media print{.found{display:none}}
</style>`.replace(/\.sr\b/g, BOX).replace(/var\(--f\)/g, 'var(--f,"Hanken Grotesk",system-ui,sans-serif)'));
  const pop = document.createElement('div'); pop.className = 'found'; pop.id = 'found'; pop.hidden = true; pop.setAttribute('role', 'listbox'); pop.setAttribute('aria-label', 'What was found');
  const say = document.createElement('div'); say.className = 'found-say'; say.setAttribute('role', 'status');
  document.body.append(pop, say);
  let box = null, at = 0; /* the box in use, and which line is picked */

  const pick = n => {
    const a = pop.querySelectorAll('a'); if (!a.length) { box.input.removeAttribute('aria-activedescendant'); return; }
    at = (n + a.length) % a.length; a.forEach((e, i) => e.setAttribute('aria-selected', i === at)); box.input.setAttribute('aria-activedescendant', a[at].id);
  };
  const show = () => {
    const text = box.input.value.trim();
    if (!text) { pop.hidden = true; if (box.panel) box.panel.classList.remove('finding'); say.textContent = ''; box.input.setAttribute('aria-expanded', 'false'); return; }
    const games = inGames(), hits = find(text), found = hits.slice(0, Math.max(MOST, new Set(units.flatMap(inUnit)).size)), lead = units.length;
    pop.innerHTML = units.map((x, i) => `<a role="option" id="found-${i}" tabindex="-1" href="${FRONT ? '' : ROOT + 'index.html'}#${x.c.toLowerCase()}-u${x.n}"><i style="${look(x)[0]}">${look(x)[1]}Unit ${x.n}</i><span><b>${esc(x.u.name)}</b><span>${x.c} · Open the whole unit</span></span></a>`).join('') + found.map((o, i) => {
      const s = o.s, game = games && s.game, title = game ? s.play || s.title : o.sim, dir = ROOT + 'assets/previews/' + (game ? 'game/' : '') + 'small/', pic = s.page.split('/').pop().replace('.html', '.webp?v=4');
      const under = simTag(s) + (game && title !== o.sim ? ' · ' + o.sim : '');
      return `<a role="option" id="found-${lead + i}" tabindex="-1" href="${ROOT}${simLink(s)}${game ? '#game' : ''}"><img src="${dir}${pic}" alt="" width="80" height="50"><span><b>${esc(title)}</b><span>${esc(under)}</span></span></a>`;
    }).join('') || `<p>Nothing found for “${esc(text)}”.<span>Try a topic, such as friction, a unit, such as unit 4, or a section, such as 9.2.</span></p>`;
    pop.querySelectorAll('img').forEach(i => i.onerror = () => { if (i.src.includes('/game/')) i.src = i.src.replace('/game/', '/'); else if (i.src.includes('/small/')) i.src = i.src.replace('/small/', '/'); else i.style.visibility = 'hidden'; });
    say.textContent = lead + found.length ? lead + found.length + ' found' : 'Nothing found';
    pop.hidden = false; pop.scrollTop = 0; box.input.setAttribute('aria-expanded', !!(lead + found.length)); pick(0); place();
  };
  /* under the box; as wide as a phone allows, and never behind its keyboard */
  function place() {
    if (pop.hidden || !box) return;
    const r = box.host.getBoundingClientRect(), W = document.documentElement.clientWidth, wide = Math.min(400, W - 16), v = window.visualViewport;
    /* in an open panel: in the place of its list, down to the bottom or the keyboard */
    if (inOpen(box)) {
      const p = box.panel.getBoundingClientRect(); box.panel.classList.add('finding');
      pop.style.width = p.width + 'px'; pop.style.left = p.left + 'px'; pop.style.top = r.bottom + 8 + 'px'; pop.style.maxHeight = Math.max(120, (v ? v.height + v.offsetTop : innerHeight) - r.bottom - 8) + 'px';
      return;
    }
    pop.style.width = wide + 'px'; pop.style.left = Math.max(8, Math.min(r.left, W - 8 - wide)) + 'px'; pop.style.top = r.bottom + 6 + 'px';
    pop.style.maxHeight = Math.max(120, Math.min(520, (v ? v.height + v.offsetTop : innerHeight) - r.bottom - 14)) + 'px';
  }
  const inOpen = b => b.panel && b.panel.matches(':modal');
  const close = () => { if (!box) return; const b = box; box = null; if (b.panel) b.panel.classList.remove('finding'); b.host.classList.remove('on'); b.input.value = ''; b.input.placeholder = NAME; b.input.setAttribute('aria-expanded', 'false'); b.input.removeAttribute('aria-activedescendant'); pop.hidden = true; say.textContent = ''; };

  for (const host of document.querySelectorAll(BOX)) {
    host.setAttribute('role', 'search');
    host.innerHTML = `<svg width="17" height="17" viewBox="0 0 17 17" aria-hidden="true"><path d="M7 1.500a5.500 5.500 0 1 0 .01 0M11 11l4.500 4.500" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/></svg><input type="search" role="combobox" aria-label="Search by name, topic or section" aria-autocomplete="list" aria-expanded="false" aria-controls="found" placeholder="${NAME}" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go"><button type="button" aria-label="Close the search"><svg width="14" height="14" aria-hidden="true"><path d="M2 2l10 10M12 2L2 12" stroke="currentColor" stroke-width="2.400" stroke-linecap="round"/></svg></button>`;
    const input = host.querySelector('input'), me = { host, input, panel: host.closest('dialog') };
    if (me.panel) me.panel.addEventListener('close', () => { if (box === me) close(); });
    /* only what stands in an open panel can be seen and pressed while it is open */
    const bring = () => { const to = inOpen(me) ? me.panel : document.body; if (pop.parentNode !== to) to.append(pop, say); };
    input.onfocus = () => { bring(); if (box !== me) { close(); box = me; host.classList.add('on'); input.placeholder = HINT; } show(); };
    input.oninput = () => { if (box !== me) { box = me; host.classList.add('on'); } show(); };
    input.onkeyup = e => e.stopPropagation();
    input.onkeydown = e => {
      e.stopPropagation(); /* the keys of a game on the page */
      if (e.isComposing) return;
      const a = pop.hidden ? [] : pop.querySelectorAll('a');
      if (e.key === 'Escape') { e.preventDefault(); close(); input.blur(); }
      else if (a.length && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) { e.preventDefault(); pick(at + (e.key === 'ArrowDown' ? 1 : -1)); if (a[at].scrollIntoView) a[at].scrollIntoView({ block: 'nearest' }); }
      else if (a.length && e.key === 'Enter') { e.preventDefault(); a[at].click(); }
    };
    host.querySelector('button').onclick = () => close();
  }
  pop.addEventListener('pointermove', e => { const a = e.target.closest('a'); if (a && e.pointerType === 'mouse') { const n = [...pop.querySelectorAll('a')].indexOf(a); if (n !== at) pick(n); } });
  /* a unit opens on this page */
  pop.addEventListener('click', e => {
    const a = e.target.closest('a');
    if (FRONT || !a || e.ctrlKey || e.metaKey || e.shiftKey || a.pathname + a.search !== location.pathname + location.search) return;
    e.preventDefault(); history.replaceState(null, '', a.href); location.reload(); /* this same page: opened again, on the side that was asked for */
  });
  pop.addEventListener('click', e => { if (e.target.closest('a[href^="#"]')) { const b = box; close(); if (b) { b.input.blur(); if (inOpen(b)) b.panel.close(); } setTimeout(() => document.querySelector('.course').scrollIntoView({ behavior: 'instant' }), 60); } });
  /* a press anywhere else, or the Tab key, closes it. A finger that only scrolls the page doesn't */
  addEventListener('click', e => { if (box && !box.host.contains(e.target) && !pop.contains(e.target)) close(); });
  addEventListener('focusin', e => { if (box && !box.host.contains(e.target) && !pop.contains(e.target)) close(); });
  addEventListener('scroll', place, { passive: true }); addEventListener('resize', place);
  if (window.visualViewport) { visualViewport.addEventListener('resize', place); visualViewport.addEventListener('scroll', place); }
  addEventListener('side', () => { if (box) show(); });
  /* the box in the side list scrolls with the list */
  const list = document.getElementById('chapters'), inList = null; /* it stays in its place since the box is at the top of the panel */
  if (list && inList) { const follow = () => { inList.style.transform = list.scrollTop ? 'translateY(' + -list.scrollTop + 'px)' : ''; place(); }; list.addEventListener('scroll', follow, { passive: true }); new MutationObserver(follow).observe(list, { childList: true }); follow(); }
})();
