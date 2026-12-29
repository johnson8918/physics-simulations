/* The three stars of every simulation: small things to try that show the physics. One entry for each page, by its name without .html.
   Each goal is [what to do, test(s, m)]. 'mystery' and 'predict' stand for the Lab tools. Keep the words short, and never give away what a student should find out.
   s.r('Label') a reading as a number, s.t('Label') as text, s.v('id') a control, s.on('selector') a pressed button, s.did['id'] or s.did['group>value'] how often a button was pressed,
   s.held(m, test, seconds), s.same(m, setting, reading, apart, near) for two trials that agree. m is the goal's own memory until the page is closed. */
window.StarGoals = (() => {
  const near = (a, b, d) => Math.abs(a - b) <= d, around = km => Math.sqrt(6.67e-11 * 5.97e24 / (6.37e6 + km * 1e3)) / 1e3; /* the speed of a circular orbit, in km/s */
  const river = [
    ['Land straight across from your start, in a current', s => /^(Done|Reached|Across|Landed)|across|reached/i.test(s.t('Crossing')) && s.v('vw') >= 0.5 && Math.abs(s.r('Drift')) <= 2],
    ['Cross twice in the same time, in two different currents', (s, m) => /reached|landed|across|done/i.test(s.t('Crossing')) && s.same(m, s.v('vw'), s.r('Time so far'), 1, 0.15)], 'mystery'];
  const cart = [
    ['Let go, and have the cart stay at rest', s => s.did.go && s.r('Acceleration') === 0 && s.r('Friction now') > 0],
    ['Get the tension below half the weight of m₂', s => s.did.go && s.r('Acceleration') > 0 && s.r('Tension') < 0.5 * s.r('Weight of m₂')], 'mystery'];
  /* Millikan: how many e are on the drop, once q is out and the field balances gravity to within 1.5%. 0 before that */
  const drop = s => { const q = /(\d+)e = ([\d.]+)/.exec(s.t('Charge q')); return q && near(s.r('Field') * +q[2] * 1e-19 / s.r('Fg'), 1, 0.015) ? +q[1] : 0; };
  const G = {
    /* ---- Grade 11 */
    'distance-or-displacement': [
      ['Finish the walk with a displacement of zero', s => s.r('Distance d') > 0 && s.r('Displacement Δd') === 0 && s.v('tm') >= +document.getElementById('tm').max - 0.01],
      ['End up behind the start', s => s.v('tm') >= +document.getElementById('tm').max - 0.01 && /backwards/.test(s.t('Displacement Δd'))], 'mystery'],
    'displacement-around-a-corner': [
      ['Walk both hallways and end where he started', s => s.v('tm') >= +document.getElementById('tm').max - 0.01 && s.r('Distance d') > 2 && s.r('Displacement Δd') === 0],
      ['End up straight north of the start', s => s.v('tm') >= +document.getElementById('tm').max - 0.01 && s.r('East part Δdx') === 0 && s.r('North part Δdy') > 1], 'mystery'],
    'motion-graphs': [
      ['Make the car speed up backwards for the whole trip', s => s.v('vi') <= 0 && s.v('ac') < 0],
      ['Make the position graph a straight line that isn’t flat', s => s.on('#way [data-v=s]') && s.v('ac') === 0 && s.v('vi') !== 0], 'mystery'],
    'crossing-a-river': river, 'river-crossing': river,
    'projectile-motion': [
      ['Fire one ball and drop another so that they land together', s => s.v('pd') && s.v('pa') === 0 && s.v('ph') > 0 && s.r('Time in the air') > 0],
      ['On level ground, find two angles with the same range', (s, m) => { const R = s.r('Range'); if (s.v('ph') !== 0 || !(R > 1)) return false; const q = m[s.v('pv')] = m[s.v('pv')] || {}; return s.same(q, s.v('pa'), R, 4, 0.02 * R); }], 'mystery'],
    'golf-on-a-slope': [
      ['Land 30 m or more down the slope with v<sub>i</sub> at 15 m/s or less', s => s.v('sv') <= 15 && s.r('Range along') >= 30],
      ['Land two balls in the same spot, at two different angles', (s, m) => { const R = s.r('Range along'); if (!(R > 1)) return false; const k = s.v('sl') + ',' + s.v('sv'), q = m[k] = m[k] || {}; return s.same(q, s.v('sa'), R, 5, 0.3); }], 'mystery'],
    'three-point-shot': [
      ['Sink a shot', s => /Made|Perfect/.test(s.t('Result'))],
      ['Sink two shots from the same spot, with two different angles', (s, m) => { if (!/Made|Perfect/.test(s.t('Result'))) return false; const k = s.v('bd') + ',' + s.v('bh'), q = m[k] = m[k] || {}; return s.same(q, s.v('ba'), 0, 5, 1); }],
      ['Sink a perfect shot from 8 m or farther', s => /Perfect/.test(s.t('Result')) && s.v('bd') >= 8]],
    'cart-on-a-table': cart, 'cart-and-hanging-mass': cart,
    'third-law': [
      ['Give one skater twice the acceleration of the other', s => { const a = Math.abs(s.r('Pushed 1')) || Math.abs(s.r('Acceleration of 1')), b = Math.abs(s.r('Pushed 2')) || Math.abs(s.r('Acceleration of 2')); return s.did.go && s.on('#to [data-v=s]') && a > 0 && b > 0 && Math.max(a / b, b / a) >= 1.99; }],
      ['Push on the wall and see who moves', s => s.did.go && s.on('#to [data-v=w]') && Math.abs(s.r('Speed of 1')) > 0], 'mystery'],
    'tug-of-war': [
      ['Make Team A win while it is the lighter team', s => s.v('m1') < s.v('m2') && s.v('ft') > s.r('Mr. Li’s Fs,max') && s.v('ft') <= s.r('Your Fs,max')],
      ['Get the tension above 1000 N with nobody sliding', s => s.r('Rope on your team') > 1000 && s.r('Acceleration') === 0], 'mystery'],
    'terminal-speed': [
      ['Reach terminal speed before the parachute opens', s => s.r('Speed') > 15 && near(s.r('Acceleration'), 0, 0.049) && !s.v('na') && !s.did.ch && s.r('Height') > 0],
      ['Reach the ground slower than 8 m/s', s => s.did.ch && s.r('Height') < 60 && s.r('Speed') < 8], 'mystery'],
    'elevator': [
      ['Make the scale read more than 800 N', s => s.r('Scale') > 800],
      ['Make it read less than the weight, without cutting the cable', s => !/fall|cut/i.test(s.t('Now')) && s.r('Scale') > 0 && s.r('Scale') < 0.95 * s.r('Weight')], 'mystery'],
    'friction-up-close': [
      ['Pull with 25 N or more without moving the box', s => s.v('fa') >= 25 && /[1-9]/.test(s.t('Static friction')) && s.r('Net force') === 0],
      ['Keep the box sliding with a smaller pull than it took to start it', (s, m) => { const k = /[1-9]/.test(s.t('Kinetic friction')), f = s.v('fa'); if (!k) { m.a = 0; return false; } m.a = Math.max(m.a || 0, f); return m.a - f >= 3 && s.r('Net force') >= 0; }], 'predict'],
    'roller-coaster': [
      ['Find a starting height that is too low to finish the ride', (s, m) => { if (!s.did.cGo || !s.on('#tA')) return false; if (m.h !== s.v('ch')) { m.h = s.v('ch'); m.go = 0; } if (s.r('Speed') > 10) m.go = 1; return !!m.go && s.r('Speed') < 1 && s.r('Height') > 1; }],
      ['Add friction, then find where all the missing energy went', s => s.did.cGo && s.v('cf') > 0 && s.r('Wf') > 5],
      ['Build a track of your own and ride it', s => s.on('#tB') && s.did.cGo]],
    'coffee-for-mr-li': [
      ['Make a mixture between 60 °C and 65 °C', s => s.r('Final temperature') >= 60 && s.r('Final temperature') <= 65],
      ['Pour so that the salt water changes temperature more than the hot water', s => Math.abs(s.r('ΔT of the milk')) > Math.abs(s.r('ΔT of the coffee'))], 'mystery'],
    'heating-curve': [
      ['Melt all of the ice within 45 s of heating', s => s.r('Temperature') > 0 && s.r('Temperature') < 100 && s.r('Heater time') <= 45],
      ['Turn some of the steam back into water', (s, m) => { const T = s.r('Temperature'), L = s.r('Liquid'); if (T < 99.5) { m.lo = null; return false; } if (!s.on('#mode [data-v="-1"]')) { if (L < 95) m.lo = L; return false; } return m.lo != null && L >= m.lo + 5; }], 'mystery'],
    'alpha-beta-gamma': [
      ['Stop alpha particles with the thinnest shield you can find', s => s.on('#ty [data-v=a]') && s.on('#sh [data-v="1"]') && s.v('th') === 1 && s.r('Got through') === 0],
      ['Let some gamma rays through lead, but less than 10%', s => s.on('#ty [data-v=g]') && s.on('#sh [data-v="3"]') && s.r('Got through') > 0 && s.r('Got through') < 10], 'mystery'],
    'half-life': [
      ['Run a sample until fewer than 1 in 10 nuclei are left', s => s.r('Nuclei left') >= 0 && s.r('Half-lives') > 2 && s.r('Nuclei left') < 0.1 * s.v('n0') ** 2],
      ['Mark one nucleus and watch it until it decays', s => /^Decayed after/.test(s.t('Your marked nucleus'))], 'predict'],
    'chain-reaction': [
      ['Keep k between 0.95 and 1.05 for 5 s', (s, m) => s.held(m, near(s.r('Multiplication'), 1, 0.05), 5)],
      ['Let the reaction grow, then stop it with the rods', (s, m) => { const n = s.r('Neutrons now'); if (n >= 150) m.up = 1; return m.up && n <= 10 && s.v('rd') >= 50; }],
      ['Set off the automatic shutdown', (s, m) => { if (s.v('sd') && s.r('Neutrons now') >= 270) m.hi = 1; return m.hi && s.v('sd') && s.v('rd') === 100; }]],
    'wave-particles': [
      ['Watch dot 1 while all three types of wave go by', (s, m) => { for (const k of ['T', 'L', 'C']) if (s.on(`#ty [data-v=${k}]`)) { if (m.k !== k) { m.k = k; m.a = s.now(); } if (s.now() - m.a > 3000) m[k] = 1; } return m.T && m.L && m.C; }],
      ['Make a wave that is 4.0 m long', s => near(s.r('Wavelength'), 4, 0.05)], 'mystery'],
    'sound-waves': [
      ['Fit four wavelengths into the 2.0 m tube', s => s.on('#mode [data-v=tone]') && s.r('Wavelength') <= 0.5],
      ['Send one pulse and see where the yellow particle ends up', s => s.on('#mode [data-v=pulse]') && s.r('Wave has travelled') >= s.v('ps') + 0.6], 'mystery'],
    'guitar-strings': [
      ['Make two different strings play the same note', s => { const mu = [1.02e-2, 6.56e-3, 3.75e-3, 2.09e-3, 1.01e-3, 5.7e-4], f = mu.map((u, i) => Math.sqrt(s.v('t' + i) / u)); return s.on('#vw [data-v=six]') && f.some((a, i) => f.some((b, j) => i < j && near(a / b, 1, 0.012))); }],
      ['With one string, double the wave speed using only the tension', (s, m) => { if (!s.on('#vw [data-v=one]')) return false; const k = s.v('s1m') + ',' + s.v('s1L'), v = Math.sqrt(s.v('s1T')), q = m[k] = m[k] || { lo: v, hi: v }; q.lo = Math.min(q.lo, v); q.hi = Math.max(q.hi, v); return q.hi / q.lo >= 1.99; }], 'mystery'],
    'hearing-range': [
      ['Mark three different tones', (s, m) => { m.a = m.a || {}; if ((s.did.yes || 0) + (s.did.no || 0) > (m.n || 0)) { m.n = (s.did.yes || 0) + (s.did.no || 0); m.a[m.n] = 1; } return m.n >= 3; }],
      ['Find a tone with a wavelength shorter than 2 cm', s => s.r('Wavelength') < 2 && s.did.play],
      ['Go through all ten steps', s => (s.did.yes || 0) + (s.did.no || 0) >= 10]],
    'pulses': [
      ['Make two pulses cancel for an instant', s => s.on('#mTwo') && s.did.uGo && s.v('aA') * s.v('aB') < 0 && near(s.v('aA'), -s.v('aB'), 0.001)],
      ['Turn a crest into a trough at one end', s => s.on('#mFix') && s.did.uGo],
      ['Reflect a crest that stays a crest', s => s.on('#mFree') && s.did.uGo]],
    'standing-waves': [
      ['Make a string’s 4th harmonic play 1000 Hz, within 10 Hz', s => s.on('#sS') && s.v('sn') === 4 && near(s.r('Frequency'), 1000, 10)],
      ['Get the same note from an open pipe and a closed pipe', (s, m) => { const f = s.r('Frequency'); if (s.on('#sO')) (m.o = m.o || []).push(f); if (s.on('#sC')) (m.c = m.c || []).push(f); if (m.o && m.o.length > 60) m.o.shift(); if (m.c && m.c.length > 60) m.c.shift(); return !!m.o && !!m.c && m.o.some(a => m.c.some(b => near(a / b, 1, 0.01))); }], 'mystery'],
    'beats': [
      ['Hear exactly 4 beats every second', s => (s.did.play || s.did.lo || s.did.hi) && near(s.v('f1'), s.v('f2') + 4, 0.1) || s.did.play && near(s.v('f2'), s.v('f1') + 4, 0.1)],
      ['Play both notes with no beats at all', s => s.did.play && s.v('f1') === s.v('f2')], 'mystery'],
    'doppler-and-mach-cone': [
      ['Make the pitch ahead 5 times the pitch behind', s => s.r('Pitch ahead') >= 5 * s.r('Pitch behind') && s.v('dm') < 1],
      ['Make a Mach cone with a 30° angle, within 1°', s => s.v('dm') > 1 && near(s.r('Mach cone'), 30, 1)], 'mystery'],
    'resonance': [
      ['Make building A sway more than B and C', s => s.r('Sway of A') > 6 && s.r('Sway of A') > s.r('Sway of B') && s.r('Sway of A') > s.r('Sway of C')],
      ['Make building C sway more than A and B', s => s.v('fr') !== 0.5 && s.r('Sway of C') > 6 && s.r('Sway of C') > s.r('Sway of A') && s.r('Sway of C') > s.r('Sway of B')], 'predict'],
    'circuits': [
      ['Make two bulbs in series unequally bright', s => s.on('#mode [data-v=ser]') && s.v('r1') !== s.v('r2')],
      ['Unscrew bulb 2 and keep bulb 1 lit', s => s.did.un && s.on('#mode [data-v=par]') && s.r('Bulb 2 current') === 0 && s.r('Bulb 1 current') > 0], 'mystery'],
    'circuit-builder': [
      /* a bulb counts only with a current in it. The currents are in the page's own table, which is filled in for a moment if it is hidden: once after every change, never while a number is being typed */
      ['Light two bulbs with one battery', (s, m) => {
        const c = document.getElementById('tb'), o = document.getElementById('out'), a = document.activeElement; if (!c || !o || m.at === s.last() || a && a.matches('input:not([type=range]):not([type=checkbox])')) return false; m.at = s.last();
        const hid = !c.checked; if (hid) { c.checked = true; c.onchange(); }
        const all = [...o.querySelectorAll('tbody tr')].map(r => [...r.cells].map(d => d.textContent.trim())), now = all.join(';'); if (hid) { c.checked = false; c.onchange(); }
        if (m.was === undefined) m.was = now;
        return now !== m.was && all.filter(r => /^Batt/.test(r[0])).length === 1 && all.filter(r => /^Bulb/.test(r[0]) && /^[\d.]+$/.test(r[2]) && +r[2] > 0.01).length >= 2; }],
      /* the board opens with an ammeter on it, so the first reading doesn't count by itself */
      ['Read a current with an ammeter', (s, m) => { const v = s.t('Ammeter 1'); if (v && m.was === undefined) m.was = v; return Math.abs(s.r('Ammeter 1')) > 0 && (v !== m.was || Object.keys(s.did).some(k => k === 'cl' || k.startsWith('start>'))); }],
      ['Read the voltage across a part with a voltmeter', s => Math.abs(s.r('Voltmeter 1')) > 0]],
    'connecting-meters': ['A', 'V', 'O'].map((k, i) => ['Do all three steps to connect the ' + ['ammeter', 'voltmeter', 'ohmmeter'][i], (s, m) => { const li = [...s.box().querySelectorAll('#steps li')]; m.w = s.did.show || 0; return s.on(`#meter [data-v=${k}]`) && li.length === 3 && li.every(e => e.classList.contains('ok')); }]),
    'wire-to-electromagnet': [
      ['Make the wire’s field at the yellow compass stronger than Earth’s', s => s.on('#mode [data-v=wire]') && +(/([\d.]+) × Earth/.exec(s.t('Field at the yellow').replace(/,/g, '')) || [0, 0])[1] > 1],
      ['Make the coil’s field over 10 times stronger with one change', (s, m) => { if (!s.on('#mode [data-v=coil]') || !s.on('#on') && !/off/i.test((document.getElementById('on') || {}).textContent || '')) return false; const k = s.v('ci') + ',' + s.v('nl'), q = m[k] = m[k] || {}; q[s.v('fe')] = 1; return !!q[true] && !!q[false]; }], 'mystery'],
    'right-hand-rules': [
      ['Hide the field, predict it, then show it again', (s, m) => { if (s.v('hide')) m.h = 1; return m.h && !s.v('hide'); }],
      ['Reverse the current in the wire and in the solenoid', (s, m) => { const n = s.did.rev || 0; if (n > (m.n || 0)) { if (s.on('#mWire')) m.w = 1; if (s.on('#mSol')) m.s = 1; m.n = n; } return m.w && m.s; }],
      ['Compare the force on a positive charge and on an electron', (s, m) => { if (s.on('#mForce') && s.on('#wCharge')) { if (s.on('#qPos')) m.p = 1; if (s.on('#qNeg')) m.e = 1; } return m.p && m.e; }]],
    'motor-and-generator': [
      ['Compare the two rings at all four steps', s => s.on('#oC') && [1, 2, 3].every(k => s.did['steps>' + k])],
      ['Get the motor stuck, rocking back and forth', s => s.on('#oM') && s.on('#oSlip') && s.v('ow') !== 0],
      ['Make a generator that gives AC, then one that gives DC', (s, m) => { if (s.on('#oG') && s.v('ow') !== 0) { if (s.on('#oSlip')) m.a = 1; if (s.on('#oSplit') && m.a) m.d = 1; } return m.a && m.d; }]],
    'faraday-ring': [
      ['Make the needle swing one way, then the other', (s, m) => { const n = s.t('Needle'); if (/right/.test(n)) m.r = 1; if (/left/.test(n)) m.l = 1; return m.r && m.l; }],
      ['With the transformer, get more voltage out than you put in', s => s.on('#kind [data-v=tr]') && s.on('#src [data-v=ac]') && s.r('Secondary voltage') > s.v('vp')], 'mystery'],
    'lenzs-law': [
      ['Catch the magnet falling at a steady speed in the metal pipe', s => s.did.go && s.r('Speed in') > 0 && near(s.r('Magnetic force') / s.r('Weight'), 1, 0.03)],
      ['Make a drop where the magnet falls faster in the metal pipe', (s, m) => { const v = s.r('Steady speed'); if (!(s.did.go && v > 0)) return false; m.a = Math.min(m.a || v, v); return v >= 1.5 * m.a; }], 'predict'],
    'ac-generator-and-motor': [
      ['Stop the generator’s coil where the voltage is largest', s => s.on('#mode [data-v=G]') && /Play/.test((document.getElementById('play') || {}).textContent || '') && Math.abs(s.r('Voltage now')) >= 0.97 * s.r('Vpeak')],
      ['Swap one part so that the voltage never changes sign', s => s.on('#mode [data-v=G]') && s.on('#rings [data-v=split]')], 'mystery'],
    /* ---- Grade 12 */
    'flight-in-wind': [
      ['Land in the city with a wind of 100 km/h or more', s => /^Landed/.test(s.t('Flight')) && s.v('vw') >= 100],
      ['Fly faster over the ground than through the air', s => s.did.go && s.r('Velocity seen') > s.v('va')], 'mystery'],
    'ramp-and-friction': [
      ['Tilt the ramp to within 1° of where the crate slips', s => near(s.r('Starts sliding above'), s.v('ia'), 1)],
      ['Get the crate to slide', s => Math.abs(s.r('Acceleration')) > 0], 'mystery'],
    'ball-on-a-bus': [
      ['Make the ball roll toward the front of the bus', s => s.on('#kind [data-v=F]') && s.v('acc') < 0 && /forward/.test(s.t('Ball, seen from the bus'))],
      ['Make the pendulum swing toward the back', s => s.on('#kind [data-v=H]') && /toward the back/.test(s.t('String angle')) && s.r('String angle') >= 5],
      ['Keep the pendulum straight down in a moving bus', (s, m) => s.held(m, s.on('#kind [data-v=H]') && s.v('acc') === 0 && s.r('String angle') < 0.5, 3)]],
    'hammer-throw': [
      ['Make the hammer fly off exactly [W]', s => /\[W\]/.test(s.t('Hammer flies'))],
      ['Double the speed without changing the period', (s, m) => { const v = s.r('Speed v'), q = m[s.v('pe')] = m[s.v('pe')] || { lo: v, hi: v }; q.lo = Math.min(q.lo, v); q.hi = Math.max(q.hi, v); return q.hi / q.lo >= 1.98; }], 'predict'],
    'rotating-frames': [
      ['Make the centripetal acceleration 5.0 m/s², within 0.1', s => near(s.r('Centripetal'), 5, 0.1)],
      ['Let go, and watch the same trip from both views', (s, m) => { if (!s.did.go) return false; if (s.on('#view1 [data-v=G]')) m.g = 1; if (s.on('#view1 [data-v=R]')) m.r = 1; return m.g && m.r; }], 'mystery'],
    'banked-curve': [
      ['Hold an icy curve at 30 m/s, with no friction', s => !s.v('fr') && !s.v('dn') && near(s.v('vv'), 30, 0.3) && near(s.r('Speed that needs'), 30, 0.3)],
      ['With friction, go 10 m/s over the no-friction speed and hold the curve', s => s.v('fr') && s.v('vv') >= s.r('Speed that needs') + 10 && s.v('vv') <= s.r('Highest')], 'predict'],
    'vertical-loop': [
      ['Get around from within 1 m of the lowest start that works', (s, m) => { const lo = s.r('Lowest starting'), h = s.v('hh'); return s.did.go && h >= lo && h - lo <= 1 && s.held(m, true, 4); }],
      ['Make the cart leave the track partway up', (s, m) => s.did.go && s.v('hh') < s.r('Lowest starting') && s.v('hh') > s.v('rr') && s.held(m, true, 4)], 'mystery'],
    'mass-on-a-spring': [
      ['Make the period 1.00 s, within 0.01 s', s => near(s.r('Period'), 1, 0.0101) && s.v('kk') !== 60],
      ['Double the period without changing the spring', (s, m) => { const T = s.r('Period'), q = m[s.v('kk')] = m[s.v('kk')] || { lo: T, hi: T }; q.lo = Math.min(q.lo, T); q.hi = Math.max(q.hi, T); return q.hi / q.lo >= 1.98; }], 'mystery'],
    'bungee-jump': [
      ['Let the jumper get within 3 m of the water and stay dry', s => { const d = s.r('Lowest point'); return d > 0 && d < s.v('hh') && s.v('hh') - d <= 3; }],
      ['Reach 18 m/s without a splash', s => s.r('Fastest speed') >= 18 && s.r('Lowest point') < s.v('hh') - 1], 'mystery'],
    'airbag-crash': [
      ['Cut the average force to a quarter with the airbag', s => s.r('Average force, airbag') > 0 && s.r('Average force, airbag') <= 0.2505 * s.r('Average force, no airbag')],
      ['Make both impulses 600 N·s', s => near(Math.abs(s.r('Impulse, airbag')), 600, 3)], 'mystery'],
    'collisions-2d': [
      ['Make B leave faster than A came in', s => s.on('#type [data-v=E]') && s.v('vb') === 0 && s.r('B after') > s.v('va')],
      ['Make a collision that loses half of the kinetic energy', s => near(s.r('ΣEk after') / s.r('ΣEk before'), 0.5, 0.02)], 'mystery'],
    'orbits-and-energy': [
      ['Launch a circular orbit from 10,000 km or higher', s => s.did.oGo && s.v('oh') >= 10000 && near(s.v('ov'), around(s.v('oh')), 0.04)],
      ['Launch a satellite that never comes back', s => s.on('#oOne') && s.did.oGo && s.v('ov') >= Math.SQRT2 * around(s.v('oh'))], 'predict'],
    'electric-field-lines': [
      ['Give the left charge twice as many lines as the right one', s => s.v('eA') * s.v('eB') < 0 && Math.abs(s.v('eA')) === 2 * Math.abs(s.v('eB')) || s.v('eA') * s.v('eB') > 0 && Math.abs(s.v('eA')) === 2 * Math.abs(s.v('eB'))],
      ['Put the probe where two like charges give almost no field', s => s.on('#eL') && s.r('Field at the probe') < 4e4],
      ['Between the plates, find two spots with the same field', (s, m) => { const E = s.r('Field at the probe'), V = s.r('Potential'); return s.on('#eF') && E > 0 && s.same(m, V, E, Math.max(1, Math.abs(V) * 0.1), 0.02 * E); }]],
    'electric-potential': [
      ['Make a bead move toward higher potential', (s, m) => { const V = s.r('Potential V'); if (!s.did.go || s.v('sx') + ',' + s.v('sy') !== m.k) { m.k = s.v('sx') + ',' + s.v('sy'); m.V = V; return false; } return s.on('#q [data-v="-1"]') && V > m.V + 20; }],
      ['Find a spot where V is zero but the field isn’t', s => s.r('Potential V') === 0 && s.r('Field') > 0], 'predict'],
    'loudspeaker': [
      ['Make the largest push on the cone 20.0 N, within 0.3 N', s => near(s.r('Push on the cone'), 20, 0.3)],
      ['With a steady current, reverse the current, then turn the magnet around', (s, m) => { const n = (s.did.rev || 0) + (s.did.mag || 0); if (n > (m.n || 0)) { if (s.on('#sig [data-v=dc]')) { if ((s.did.rev || 0) > (m.a || 0)) m.r = 1; if ((s.did.mag || 0) > (m.b || 0)) m.g = 1; } m.n = n; m.a = s.did.rev || 0; m.b = s.did.mag || 0; } return m.r && m.g; }], 'mystery'],
    'millikan-oil-drop': [
      ['Balance a drop, then check its charge with Reveal q', s => drop(s) > 0],
      ['Balance two drops with different charges and check both', (s, m) => { const n = drop(s); if (n) m[n] = 1; return Object.keys(m).length >= 2; }], 'predict'],
    'charges-in-a-magnetic-field': [
      ['Land two different masses in the same spot', (s, m) => s.did.bGo && s.same(m, s.v('bm'), s.r('Lands at'), 4, 0.6)],
      ['Make the ion curve the other way without touching the field', (s, m) => { const c = s.t('Curves'), k = s.on('#bIn'); if (m.k !== k || !m.c) { m.k = k; m.c = c; return false; } return !!c && c !== m.c; }], 'mystery'],
    'helical-motion': [
      ['Make the charge go around in a flat circle', s => s.did.go && s.v('e') === 0 && s.v('vl') === 0 && s.v('vp') > 0 && s.v('b') !== 0],
      ['Make the charge slow down, turn and come back along the field', s => s.did.go && (s.v('vl') > 0 ? /left/ : /right/).test(s.t('Velocity along')) && s.v('vl') !== 0], 'mystery'],
    'refraction': [
      ['With water waves, make λ₂ exactly half of λ₁', s => s.on('#wave [data-v=water]') && near(s.r('λ₂') / s.r('λ₁'), 0.5, 0.006)],
      ['With light, trap all of it inside the top medium', s => s.on('#wave [data-v=light]') && s.r('Reflected') === 100], 'mystery'],
    'diffraction': [
      ['Get a strong spread through a gap wider than 4 cm', s => s.v('gw') > 4 && /[Ss]trong/.test(s.t('Spreading'))],
      ['Send waves through as an almost straight beam', s => /Small/.test(s.t('Spreading'))],
      ['Get the same spread from two different wavelengths', (s, m) => s.same(m, s.v('gl'), s.r('w / λ'), 0.5, 0.03)]],
    'particle-or-wave': [
      ['Bend the light to 30° in the water', s => near(s.r('θ₂'), 30, 0.5)],
      ['Use Foucault’s measurement to pick the right model', s => s.v('fou')], 'mystery'],
    'two-point-sources': [
      ['Put P on a nodal line', s => /\bnodal line/i.test(s.t('P is')) && !/between|near/i.test(s.t('P is'))],
      ['Make at least 5 nodal lines on each side', s => s.v('sd') / s.v('sl') >= 4.5], 'mystery'],
    'double-slit': [
      ['Make Δy 10.0 mm, within 0.1 mm', s => near(s.r('Δy'), 10, 0.1)],
      ['Get the same Δy from two different colours', (s, m) => s.same(m, s.v('yl'), s.r('Δy'), 50, 0.03)], 'mystery'],
    'thin-films': [
      ['Make the soap film go black', s => s.on('#mode [data-v=soap]') && s.r('Reflected') <= 2],
      ['Find a coating that cancels 550 nm light', s => s.on('#mode [data-v=coat]') && s.v('wl') === 550 && s.v('th') > 0 && s.r('Reflected') <= 3], 'predict'],
    'slits-and-gratings': [
      ['Put the first bright line 2.0 cm from the centre', s => s.v('ns') >= 2 && near(s.r('First bright'), 2, 0.05)],
      ['With one slit, make the central band 20 cm wide or more', s => s.v('ns') === 1 && +(/([\d.]+) cm/.exec(s.t('Central max')) || [0, 0])[1] >= 20], 'mystery'],
    'two-headlights': [
      ['Blur the two headlights into one', s => s.r('Angle between') < s.r('Angle from')],
      ['Turn them back into two without moving the car', (s, m) => { const one = s.r('Angle between') < s.r('Angle from'); if (one) { m.d = s.v('di'); return false; } return m.d === s.v('di'); }], 'predict'],
    'electromagnetic-waves': [
      ['Block all of the light with two filters', s => s.on('#nf [data-v="2"]') && s.r('Reaches') <= 0.5],
      ['Make the frequency 6.0 × 10¹⁴ Hz', s => near(s.r('Frequency') / 1e14, 6, 0.05)], 'mystery'],
    'frames-of-reference': [
      ['Make the platform measure 80 m/s for the ball', s => near(s.r('Ball, platform'), 80, 0.5)],
      ['Throw and flash in both views', (s, m) => { const n = s.did.go0 || 0; if (n > (m.n || 0)) { if (s.on('#vP')) m.p = 1; if (s.on('#vT')) m.t = 1; m.n = n; } return m.p && m.t; }], 'predict'],
    'simultaneity': [
      ['Run it in both views at the same speed', (s, m) => { if (!/\d/.test(s.t('Back strike'))) return false; const q = m[s.v('be')] = m[s.v('be')] || {}; if (s.on('#fr [data-v=P]')) q.p = 1; if (s.on('#fr [data-v=T]')) q.t = 1; return q.p && q.t && s.v('be') > 0; }],
      ['Make the strikes 1.00 µs apart for the passenger', s => s.on('#fr [data-v=T]') && near(Math.abs(s.r('Time between strikes')), 1, 0.03)], 'mystery'],
    'light-clock': [
      ['Make γ = 2.0, within 0.05', s => near(s.r('γ'), 2, 0.05)],
      ['Make Earth’s clock tick over 5 times for each ship tick', s => s.r('Earth ticks') >= 5], 'mystery'],
    'muon-race': [
      ['Get more than half of the muons to the ground', s => s.did.go2 && s.r('Expected') > 50],
      ['Halve the thickness of the atmosphere the muons measure', (s, m) => { const L = s.r('Atmosphere'); if (!(L > 0)) return false; m.lo = Math.min(m.lo || L, L); m.hi = Math.max(m.hi || L, L); return m.hi / m.lo >= 1.99; }], 'predict'],
    'twin-trip': [
      ['Bring the travelling twin home 10 years younger, within 0.5', s => s.did.go4 && near(s.r('Age gap'), 10, 0.5)],
      ['Get the same age gap from two different stars', (s, m) => s.did.go4 && s.same(m, s.v('d4'), s.r('Age gap'), 2, 0.25)], 'mystery'],
    'length-contraction': [
      ['Make the ship half as long as at rest', s => near(s.r('L'), 50, 0.6)],
      ['Make γ = 5.0, within 0.1', s => near(s.r('γ'), 5, 0.1)], 'mystery'],
    'momentum-and-energy': [
      ['Push the electron past 0.99c', s => s.r('Real speed') >= 0.99],
      ['Make Newton’s prediction faster than light', s => s.r('Newton predicts') > 1],
      ['Give it a total energy of 10 times its rest energy', s => s.r('Etotal') >= 5.1]],
    'electrons-one-at-a-time': [
      ['Fire enough electrons to see the pattern', s => s.on('#kind [data-v=e]') && s.did.f3],
      ['Fire paintballs and compare', s => s.on('#kind [data-v=b]') && (s.did.f2 || s.did.f3)], 'mystery'],
    'photoelectric-effect': [
      ['Free electrons from copper', s => s.v('pM') === 5.1 && s.v('pI') > 0 && s.r('Ek max') > 0],
      ['Stop every electron without changing the light', s => s.r('Ek max') > 0 && s.v('pV') >= s.r('Stops all') && s.v('pV') > 0], 'mystery'],
    'hot-objects': [
      ['Move the peak into visible light', s => /^visible/.test(s.t('The peak is in'))],
      ['Keep a curve, then halve its peak wavelength', (s, m) => { const T = s.r('Temperature T'); if ((s.did.keep || 0) > (m.n || 0)) { m.n = s.did.keep; m.T = T; } return m.T && T >= 1.98 * m.T; }], 'mystery'],
    'quark-builder': [
      ['Build a neutron', s => /^Neutron/.test(s.t('You built'))],
      ['Build a particle from a quark and an antiquark', s => s.r('Quarks') === 0 && /meson|pion|kaon|π|K|η/i.test(s.t('You built'))],
      ['Try to pull a quark out', s => s.did.pl]],
  };
  return G;
})();
