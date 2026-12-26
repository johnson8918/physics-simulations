/* Real sound for a simulation page: pure tones made in the browser. Nothing plays until the student
   taps a button, the start and stop fade so there are no clicks, and it goes silent when the page is hidden.

   Sound.play([{ f: 440 }, { f: 443, on: false }])   start one or more steady tones (f in Hz)
   Sound.set(0, { f: 442, on: true })                change a tone while it plays
   Sound.beep(8000, 3)                               play a few short tones, then stop by itself
   Sound.stop()   Sound.volume(0.3)   Sound.on       volume runs from 0 to 1
   Sound.time()                                      seconds of sound that have reached the speaker
   Sound.highest()                                   highest frequency this device's audio can carry
   Sound.onchange = () => {}                         called whenever it starts or stops */
const Sound = (() => {
  const AC = window.AudioContext || window.webkitAudioContext, FADE = 0.06;
  let ctx = null, master = null, tones = [], t0 = 0, run = 0, vol = 0.3, cap = 0.5, timer = 0;
  const S = { on: false, onchange: null, ok: !!AC };
  /* the ear judges loudness in ratios, so the slider is squared; cap is the largest share of full scale */
  const level = () => vol * vol * cap;
  const tell = () => S.onchange && S.onchange();
  /* a raised-cosine fade: smooth at both ends, so it adds no click */
  const curve = (a, b) => Float32Array.from({ length: 65 }, (_, i) => a + (b - a) * (1 - Math.cos(Math.PI * i / 64)) / 2);
  function start() {
    if (!AC) return false;
    if (!ctx) ctx = new AC({ latencyHint: 'interactive' });
    if (ctx.state !== 'running') ctx.resume();
    clearTimeout(timer); drop(0); master = ctx.createGain(); master.gain.value = level(); master.connect(ctx.destination); run++; S.on = true; t0 = ctx.currentTime + 0.05; return true;
  }
  /* let go of the old tones once their fade is over */
  function drop(after) { const old = tones, m = master; tones = []; master = null; if (m) setTimeout(() => { old.forEach(q => { try { q.o.stop(); } catch (e) {} }); m.disconnect(); }, after * 1000); }
  S.play = list => {
    if (S.on) S.stop(true); if (!start()) return; const n = list.length;
    tones = list.map(q => { const o = ctx.createOscillator(), g = ctx.createGain(), on = q.on !== false; o.type = 'sine'; o.frequency.setValueAtTime(q.f, 0); g.gain.setValueAtTime(0, 0); if (on) g.gain.setValueCurveAtTime(curve(0, 1 / n), t0, FADE); o.connect(g).connect(master); o.start(t0); return { o, g, n, on }; }); tell();
  };
  S.set = (i, q) => { const v = tones[i]; if (!v) return; const t = ctx.currentTime, u = Math.max(t, t0 + FADE + 0.005); if (q.f) v.o.frequency.setValueAtTime(q.f, t); if (q.on !== undefined && q.on !== v.on) { v.on = q.on; v.g.gain.setTargetAtTime(q.on ? 1 / v.n : 0, u, FADE / 4); } };
  S.beep = (f, count = 3, long = 0.5, gap = 0.25) => {
    if (S.on) S.stop(true); if (!start()) return; const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(f, 0); g.gain.setValueAtTime(0, 0);
    for (let k = 0; k < count; k++) { const a = t0 + k * (long + gap); g.gain.setValueCurveAtTime(curve(0, 1), a, FADE); g.gain.setValueCurveAtTime(curve(1, 0), a + long - FADE, FADE); }
    o.connect(g).connect(master); o.start(t0); tones = [{ o, g, n: 1, on: true }]; const id = run; timer = setTimeout(() => { if (run === id && S.on) S.stop(true); }, (count * (long + gap) + 0.15) * 1000); tell();
  };
  S.stop = quiet => {
    if (!S.on) return; S.on = false; clearTimeout(timer); const t = ctx.currentTime, m = master.gain; try { m.cancelScheduledValues(t); m.setValueAtTime(m.value, t); } catch (e) {} m.setTargetAtTime(0, t, FADE / 5);
    drop(FADE * 2.5); const id = run; setTimeout(() => { if (run === id && !S.on && ctx.state === 'running') ctx.suspend(); }, 400); tell();
  };
  S.volume = (v, max) => { vol = Math.max(0, Math.min(1, v)); if (max) cap = max; if (S.on && master) master.gain.setTargetAtTime(level(), ctx.currentTime, 0.02); };
  S.time = () => { if (!S.on) return 0; const lag = ctx.outputLatency || ctx.baseLatency || 0; return Math.max(0, ctx.currentTime - lag - t0); };
  /* the top few per cent below half the sample rate are lost to the output filter */
  S.highest = () => { if (!AC) return 0; if (!ctx) { ctx = new AC(); } return ctx.sampleRate * 0.46; };
  const hush = () => S.on && S.stop(); document.addEventListener('visibilitychange', () => document.hidden && hush()); addEventListener('pagehide', hush);
  return S;
})();

/* Sound effects for the moments students see happen: a cannon firing, a ball bouncing, brakes, wind.
   Every sound is worked out below from tones and noise, so there are no recordings. A button beside the
   title turns them on or off, and the choice is kept for every page. Nothing plays before the first press.

   Sfx.soon('land', 'thud', 0.8, { k: 0.6 })
                                         the sound of something that will happen in 0.8 s, for any event the page can see
                                         coming. Call it every frame with the real seconds left (so divide by the play
                                         speed), up to and including the frame where it happens. It is started early by the
                                         delay of the speakers, so that it is heard when the event is seen. 'land' names the
                                         event; each one sounds once, and again if it comes round again
                                         k from 0 to 1 is how hard: louder and brighter. rate 0.5 plays it at half speed
   Sfx.play('boom', { k: 0.6 })          the same, now, for something that starts with a press
   Sfx.wait()                            seconds until that press is heard. Hold the picture that long and the two start
                                         together. 0 when sound is off, never more than 0.35
   Sfx.ready(0.1)                        call it at a press whose first sound, by soon, is only 0.1 s away: then wait() works too
   Sfx.hold('wind', 0.4, 1.2)            a lasting sound at that level and pitch. Call it every frame while
                                         it should last: it ends by itself within two frames when the calls stop
   Sfx.cut()                             fade everything out now, for Reset, Pause and a new run
   Sfx.use('boom', 'thud')               name the page's sounds. This puts the button on the page, and the sounds are worked
                                         out in quiet moments and not in the middle of the action
   Sfx.on                                whether sound is switched on
   Sfx.make('thud', 48000, { k: 1 })     the samples themselves, for checking a sound without speakers */
const Sfx = (() => {
  const AC = window.AudioContext || window.webkitAudioContext, KEY = 'sim-sound', START = false; /* START: on or off until the student chooses */
  /* TOP is the highest peak that can ever reach the speakers, as a share of full scale: half, whatever plays together */
  const TOP = 0.5, MOST = 8, TAU = Math.PI * 2;
  const random = s => () => { s = (s + 0x6D2B79F5) | 0; let q = Math.imul(s ^ (s >>> 15), 1 | s); q = (q + Math.imul(q ^ (q >>> 7), 61 | q)) ^ q; return ((q ^ (q >>> 14)) >>> 0) / 2147483648 - 1; };

  /* ---- building blocks: each adds to the samples o. at: start, a: size, d: time to fade to a third, up: time to rise, all in seconds */
  const shape = (R, q) => { const u = (q.up || 0.001) * R, z = u + (q.stay || 0) * R, k = Math.exp(-1 / (q.d * R)); let e = 1; return n => { if (n > z) e *= k; return n < u ? Math.sin(n / u * Math.PI / 2) * e : e; }; };
  const from = (R, q) => Math.max(0, Math.round((q.at || 0) * R)), to = (o, R, q) => Math.min(o.length, from(R, q) + Math.ceil((8 * q.d + (q.stay || 0) + (q.up || 0)) * R));
  /* a tone that glides from f to f1 with time constant g */
  function tone(o, R, q) { let w = q.ph || 0, d = TAU * (q.f - (q.f1 || q.f)) / R; const b = TAU * (q.f1 || q.f) / R, k = Math.exp(-1 / ((q.g || 0.05) * R)), e = shape(R, q), z = to(o, R, q); for (let i = from(R, q), n = 0; i < z; i++, n++) { w += b + d; d *= k; o[i] += q.a * e(n) * Math.sin(w); } }
  /* noise between lo and hi hertz; hi glides to hi1 */
  function hiss(o, R, q, rnd) { let a = 0, b = 0, c = 0, e = 0, m = 0, y = 0; const l = q.lo ? 1 - Math.exp(-TAU * q.lo / R) : 0, s = shape(R, q), z = to(o, R, q); for (let i = from(R, q), n = 0; i < z; i++, n++) { if (!n || q.hi1 && n % 16 === 0) { const h = q.hi1 ? q.hi1 + (q.hi - q.hi1) * Math.exp(-n / R / (q.g || q.d)) : q.hi; m = 1 - Math.exp(-TAU * h / R); y = q.a * Math.sqrt(R / (4 * h)); } a += m * (rnd() - a); b += m * (a - b); c += l * (b - c); e += l * (b - c - e); o[i] += s(n) * (b - c - e) * y; } }
  const each = (list, fn) => list.forEach(fn);
  /* a squeal: a tone near f that wanders by the share w, with some of the octave above */
  function squeal(o, R, q, rnd) { let p = 0, u = 0; const m = 1 - Math.exp(-TAU * 7 / R), z = Math.sqrt(R / 28); for (let i = 0; i < o.length; i++) { u += m * (rnd() - u); p += TAU * q.f * (1 + q.w * u * z) / R; o[i] += q.a * (Math.sin(p) + 0.45 * Math.sin(2 * p) + 0.2 * Math.sin(3 * p)); } }
  /* the notes of a struck thing, each [hertz, seconds to fade to a third, size], a little out of tune with each other */
  const notes = (o, R, list, n, q = {}) => each(list, ([f, d, a]) => tone(o, R, { at: q.at, f: f * (1 + 0.004 * n()), d: d * (q.d || 1), a: a * (q.a || 1), up: 0.0006 }));
  /* a plain room: a few soft slaps back from the walls and a smooth fading hush. No repeats, so nothing in it can ring */
  const room = (o, R, a, n) => { each([[0.019, 0.3], [0.031, 0.22], [0.047, 0.15]], ([at, v]) => hiss(o, R, { at, lo: 180, hi: 900, up: 0.003, d: 0.008, a: a * v * 4 }, n)); hiss(o, R, { at: 0.012, lo: 180, hi: 1000, up: 0.03, d: 0.13, a: a * 0.55 }, n); };
  /* a gym: the first echoes off the floor and walls, then a tail that fades by a thousand times in long seconds */
  function gym(o, R, wet, long) {
    const N = o.length, e = new Float32Array(N); let y = 0; const m = 1 - Math.exp(-TAU * 3200 / R);
    for (const [ms, a] of [[13, 0.5], [21, -0.4], [34, 0.36], [47, -0.3], [62, 0.26]]) { const k = Math.round(ms * R / 1000); for (let i = k; i < N; i++) e[i] += a * o[i - k]; }
    const w = new Float32Array(N); for (const ms of [29.7, 37.1, 41.1, 43.7, 53.3, 61.9]) { const k = Math.round(ms * R / 1000), g = 10 ** (-3 * ms / 1000 / long), b = new Float32Array(k); let l = 0; for (let i = 0, j = 0; i < N; i++) { const v = b[j]; l += m * (v - l); b[j] = o[i] + g * l; w[i] += v * 0.3; if (++j === k) j = 0; } }
    for (const ms of [5.1, 1.7, 7.9]) { const k = Math.round(ms * R / 1000), b = new Float32Array(k); for (let i = 0, j = 0; i < N; i++) { const v = b[j], x = w[i] + 0.6 * v; b[j] = x; w[i] = v - 0.6 * x; if (++j === k) j = 0; } }
    for (let i = 0; i < N; i++) { y += m * (e[i] + w[i] - y); o[i] += wet * y; }
  }
  /* a soft bend that adds the overtones small speakers need to carry a deep sound */
  const warm = (o, g) => { for (let i = 0; i < o.length; i++) o[i] = Math.tanh(o[i] * g); };

  /* ---- the sounds. s: length in seconds, top: peak at full strength, soft: share of that at k = 0.
     hit: how far into the sound its moment comes, when that isn't the very start */
  const BANK = {
    /* a cannon: a crack, a deep falling boom and a long roll */
    boom: { s: 1.7, top: 0.5, soft: 0.6, make(o, R, k, n) { tone(o, R, { f: 170, f1: 42, g: 0.07, d: 0.26, a: 1.2 }); tone(o, R, { f: 260, f1: 85, g: 0.05, d: 0.16, a: 0.6 }); hiss(o, R, { hi: 3200 + 2500 * k, hi1: 260, g: 0.09, d: 0.2, a: 1.5 }, n); hiss(o, R, { lo: 60, hi: 420, up: 0.09, d: 0.42, a: 0.5 }, n); warm(o, 1.5); } },
    /* a heavy ball driven into the ground, then loose soil falling back */
    thud: { s: 0.95, top: 0.46, soft: 0.45, make(o, R, k, n) { tone(o, R, { f: 135, f1: 48, g: 0.04, d: 0.13, a: 1.2 }); tone(o, R, { f: 230, f1: 110, g: 0.03, d: 0.06, a: 0.6 }); hiss(o, R, { hi: 900 + 1400 * k, hi1: 200, g: 0.04, d: 0.075, a: 1.5 }, n); warm(o, 1.5); for (let i = 0; i < 26; i++) { const u = (n() + 1) / 2; hiss(o, R, { at: 0.13 + 0.55 * u, lo: 500, hi: 1500 + 1500 * Math.abs(n()), d: 0.007, a: (0.05 + 0.09 * Math.abs(n())) * (1.1 - u) * (0.4 + 0.6 * k) }, n); } } },
    /* a golf club coming down: air, louder and higher up to the strike at 0.19 s */
    swing: { s: 0.3, hit: 0.19, top: 0.13, soft: 0.5, make(o, R, k, n) { hiss(o, R, { lo: 350, hi: 700, hi1: 3400, g: 0.16, up: 0.19, d: 0.03, a: 1 }, n); } },
    /* the club face on the ball: a hard, dry crack. Contact lasts under half a thousandth of a second, and measured clubs peak near 2.5 to 3.6 kHz, so nearly everything is there and gone within 20 ms. Then the head brushes the grass */
    strike: { s: 0.22, top: 0.44, soft: 0.45, make(o, R, k, n) { hiss(o, R, { lo: 1500, hi: 7500 + 2500 * k, up: 0.0002, d: 0.0014, a: 1.6 }, n); notes(o, R, [[2540, 0.0045, 0.5], [3420, 0.0055, 0.75], [4650, 0.0035, 0.35], [6100, 0.0025, 0.16], [1480, 0.004, 0.4], [820, 0.0045, 0.35], [430, 0.006, 0.3]], n, { d: 0.8 + 0.3 * k }); hiss(o, R, { at: 0.003, lo: 500, hi: 2600, up: 0.006, d: 0.022, a: 0.16 }, n); } },
    /* a golf ball landing on grass: a small dull pat with no note in it, and the blades rustling */
    turf: { s: 0.3, top: 0.3, soft: 0.3, make(o, R, k, n) { notes(o, R, [[112, 0.012, 0.55], [176, 0.01, 0.5], [262, 0.007, 0.35]], n); hiss(o, R, { lo: 90, hi: 480, up: 0.0012, d: 0.011, a: 1.3 }, n); hiss(o, R, { at: 0.001, lo: 900, hi: 2800, up: 0.002, d: 0.012, a: 0.22 + 0.15 * k }, n); for (let i = 0; i < 12; i++) { const u = Math.abs(n()); hiss(o, R, { at: 0.01 + 0.09 * u, lo: 1500, hi: 5000, up: 0.001, d: 0.003, a: 0.12 * (1.1 - u) * Math.abs(n()) }, n); } } },
    /* a basketball leaving the fingertips */
    flick: { s: 0.2, top: 0.08, soft: 0.7, make(o, R, k, n) { hiss(o, R, { lo: 500, hi: 2200, up: 0.003, d: 0.045, a: 1 }, n); tone(o, R, { f: 190, f1: 130, d: 0.025, a: 0.35 }); } },
    /* a basketball on a gym floor, after measurements by Katz and Russell: one 12 ms push of air, the skin of the ball (410, 564 and 616 Hz) and the boards, all stopped by the rubber within a few hundredths of a second, the slap of the skin, and a trace of the air inside that is gone in 3 ms. Nothing here may ring: a ringing bounce sounds like metal. A small bounce is much quieter and duller */
    bounce: { s: 0.7, top: 0.46, soft: 0.03, pow: 1.6, make(o, R, k, n) {
      const len = Math.round(0.0123 * R); for (let i = 0; i < len; i++) o[i] += 0.4 * Math.sin(TAU * i / len);
      notes(o, R, [[158, 0.021, 0.6], [221, 0.019, 0.7], [298, 0.016, 0.6], [410, 0.011, 0.6], [564, 0.009, 0.48], [616, 0.008, 0.38]], n, { d: 0.85 + 0.15 * k }); hiss(o, R, { lo: 130, hi: 620, up: 0.0008, d: 0.013, a: 1.3 }, n);
      hiss(o, R, { lo: 800, hi: 2300 + 2200 * k, up: 0.0005, d: 0.0035, a: 0.35 + 0.6 * k }, n); notes(o, R, [[963, 0.003, 0.3], [1565, 0.0025, 0.2], [2111, 0.002, 0.14]], n, { a: k }); room(o, R, 0.06 + 0.05 * k, n); warm(o, 0.8); } },
    /* the ball on the steel ring: the only one of the three that rings. Notes of a 46 cm hoop of 19 mm rod, each split in two by its bracket, then the hooks and bracket rattling */
    rim: { s: 1.2, top: 0.22, soft: 0.2, make(o, R, k, n) {
      notes(o, R, [[196, 0.05, 0.12], [331, 0.05, 0.12], [548, 0.15, 0.34], [583, 0.13, 0.3], [1062, 0.14, 0.38], [1103, 0.13, 0.32], [1391, 0.07, 0.16], [1718, 0.11, 0.18 + 0.12 * k], [1766, 0.1, 0.14 + 0.1 * k], [2520, 0.075, 0.1 + 0.12 * k], [3470, 0.05, 0.05 + 0.1 * k], [4560, 0.03, 0.07 * k]], n);
      hiss(o, R, { lo: 700, hi: 5200, d: 0.004, a: 0.8 }, n);
      for (let i = 0; i < 9; i++) { const u = (i + 0.5 * (n() + 1)) / 9, a = (0.1 + 0.16 * k) * (1 - u) ** 1.5; hiss(o, R, { at: 0.03 + 0.24 * u, lo: 1400, hi: 5200, d: 0.004, a }, n); notes(o, R, [[1390, 0.012, a * 0.4], [2270, 0.009, a * 0.3]], n, { at: 0.03 + 0.24 * u }); }
      gym(o, R, 0.14, 0.9); } },
    /* the ball on the backboard: a stiff, wooden double knock, higher and harder than the floor, as the board flexes and slaps its frame. No ring */
    board: { s: 0.7, top: 0.34, soft: 0.15, make(o, R, k, n) {
      for (const [at, a] of [[0, 1], [0.034, 0.42], [0.062, 0.2]]) { notes(o, R, [[392, 0.014, 0.4], [655, 0.015, 0.7], [840, 0.013, 0.7], [1130, 0.01, 0.5], [1480, 0.007, 0.32]], n, { at, a }); hiss(o, R, { at, lo: 500, hi: 1700, up: 0.0006, d: 0.008, a: 1.1 * a }, n); hiss(o, R, { at, lo: 1500, hi: 4200 + 1500 * k, up: 0.0004, d: 0.0025, a: 0.9 * a }, n); }
      room(o, R, 0.1, n); } },
    /* nothing but net: the ball brushing down through the cords, then the net flicking back */
    swish: { s: 0.7, hit: 0.008, top: 0.26, soft: 0.5, make(o, R, k, n) {
      hiss(o, R, { lo: 900, hi: 3600, hi1: 5600, g: 0.1, up: 0.014, stay: 0.03, d: 0.05, a: 0.8 }, n);
      for (let i = 0; i < 46; i++) { const u = Math.abs(n()), at = 0.004 + 0.13 * u; hiss(o, R, { at, lo: 1100, hi: 3000 + 4500 * Math.abs(n()), up: 0.001, d: 0.003 + 0.003 * Math.abs(n()), a: 0.75 * Math.abs(n()) * (1.1 - u) }, n); }
      hiss(o, R, { at: 0.125, lo: 500, hi: 3400, up: 0.008, d: 0.022, a: 0.5 }, n); hiss(o, R, { at: 0.2, lo: 700, hi: 3000, up: 0.012, d: 0.03, a: 0.25 }, n); gym(o, R, 0.14, 0.9); } },
    /* the crowd when a shot goes in: some fifty voices, each with its own pitch, start and length, shaped by the mouth into aah, yeah and woo, with a few whistles */
    cheer: { s: 3.4, one: 1, top: 0.2, soft: 0.45, make(o, R, k, n) {
      const N = o.length, B = 32, U = () => (n() + 1) / 2, mouths = [[720, 1150, 2500], [830, 1320, 2850], [570, 1850, 2620], [660, 1640, 2380], [410, 900, 2350], [480, 1040, 2700], [780, 1480, 3000]], S = [];
      for (const m of mouths) { const v = new Float32Array(N), ev = new Float32Array(Math.ceil(N / B) + 1);
        for (let j = 0; j < 7; j++) { const f = (j % 3 ? 190 : 115) * 2 ** (U() * 1.15), t0 = 0.02 + 0.45 * U() ** 1.5, len = 0.8 + 2.1 * U(), a = 0.4 + 0.6 * U(), top = 1.05 + 0.35 * U(), rate = 4.5 + 2.5 * U(), z = Math.min(N, Math.round((t0 + len) * R)); let p = U(), w = 0;
          for (let i = Math.round(t0 * R / B) * B; i < z; i += B) { const t = i / R - t0, q = Math.max(0, t / len), e = a * Math.min(1, Math.max(0, t) / 0.1) * Math.min(1, (1 - q) * 1.6); w += 0.25 * (n() - w); ev[i / B] += e; const d = f * (1 + (top - 1) * Math.sin(Math.PI * Math.min(1, q * 1.3)) + 0.012 * Math.sin(TAU * rate * t) + 0.12 * w) / R; for (let c = 0; c < B && i + c < z; c++) { p += d; if (p >= 1) p -= 1; const s = p < 0.4 ? p * (0.4 - p) * 25 : 0; v[i + c] += e * (s - 0.27); } } }
        const src = new Float32Array(N); let h = 0; for (let i = 0; i < N; i++) { const x = v[i] + 0.5 * ev[i >> 5] ** 0.5 * n(); src[i] = x - h; h = x; }
        m.forEach((f, u) => { const q = Math.exp(-Math.PI * [130, 180, 300][u] * (0.8 + 0.4 * U()) / R), c1 = 2 * q * Math.cos(TAU * f / R), c2 = q * q, g = (1 - q) * [0.8, 1, 0.75][u]; let y1 = 0, y2 = 0; for (let i = 0; i < N; i++) { const y = g * src[i] + c1 * y1 - c2 * y2; y2 = y1; y1 = y; o[i] += y; } }); }
      let m = 0; for (const e of o) m = Math.max(m, Math.abs(e)); for (let i = 0; i < N; i++) o[i] /= m;
      hiss(o, R, { at: 0.02, lo: 400, hi: 1900, up: 0.2, stay: 0.8, d: 0.6, a: 0.16 }, n); for (const [at, f, f1] of [[0.45, 1900, 2700], [0.95, 2500, 2050]]) tone(o, R, { at, f, f1, g: 0.09, up: 0.03, stay: 0.16, d: 0.04, a: 0.04 });
      for (let i = 0; i < N; i++) o[i] *= Math.min(1, Math.exp(-(i / R - 1.5) / 0.75)); gym(o, R, 0.3, 1.3); } },
    /* a small crowd clapping */
    claps: { s: 2.4, one: 1, top: 0.17, soft: 0.6, make(o, R, k, n) { for (let i = 0; i < 230; i++) { const u = Math.abs(n()), f = 900 + 1500 * Math.abs(n()); hiss(o, R, { at: 2.2 * u, lo: f * 0.6, hi: f * 1.5, d: 0.006, up: 0.0006, a: (0.35 + 0.65 * Math.abs(n())) * Math.min(1, u * 14) * Math.min(1, (1 - u) * 1.8) }, n); } } },
    /* a car meeting a wall: the first hard blow, always at its own speed */
    bang: { s: 0.6, top: 0.42, soft: 0.5, make(o, R, k, n) { tone(o, R, { f: 125, f1: 48, g: 0.05, d: 0.14, a: 1.1 }); tone(o, R, { f: 330, f1: 170, g: 0.03, d: 0.05, a: 0.5 }); hiss(o, R, { hi: 3600 + 1800 * k, hi1: 500, g: 0.06, d: 0.07, a: 1.4 }, n); warm(o, 1.1); } },
    /* then the sheet metal folding, one crease after another, with bits of glass at the end */
    crunch: { s: 1.15, top: 0.34, soft: 0.5, make(o, R, k, n) { hiss(o, R, { hi: 2600, hi1: 700, g: 0.3, d: 0.3, a: 0.8 }, n); for (let i = 0; i < 34; i++) { const u = Math.abs(n()), at = 0.82 * u ** 1.25, f = 260 + 1500 * Math.abs(n()); hiss(o, R, { at, lo: f * 0.6, hi: f * 2.4, d: 0.012 + 0.02 * Math.abs(n()), a: (0.5 + Math.abs(n())) * (1.15 - u) }, n); tone(o, R, { at, f, f1: f * 0.8, g: 0.03, d: 0.03, a: 0.28 * (1.1 - u) }); } for (let i = 0; i < 14; i++) tone(o, R, { at: 0.45 + 0.5 * Math.abs(n()), f: 2600 + 3000 * Math.abs(n()), d: 0.02, a: 0.07 }); warm(o, 0.9); } },
    /* an airbag filling: a pop and a rush of gas */
    puff: { s: 0.7, top: 0.3, soft: 0.6, make(o, R, k, n) { tone(o, R, { f: 210, f1: 70, g: 0.03, d: 0.07, a: 0.9 }); hiss(o, R, { hi: 5200, hi1: 900, g: 0.15, up: 0.004, d: 0.15, a: 1 }, n); } },
    /* a body into a full airbag: soft and long */
    whump: { s: 0.7, top: 0.38, soft: 0.45, make(o, R, k, n) { tone(o, R, { f: 150, f1: 62, g: 0.07, up: 0.003, d: 0.13, a: 1 }); hiss(o, R, { hi: 1100, hi1: 260, g: 0.06, up: 0.003, d: 0.12, a: 1.1 }, n); hiss(o, R, { at: 0.03, lo: 900, hi: 3200, up: 0.06, d: 0.14, a: 0.2 }, n); } },
    /* a body into a steering wheel: short and hard */
    smack: { s: 0.5, top: 0.46, soft: 0.45, make(o, R, k, n) { tone(o, R, { f: 190, f1: 70, g: 0.02, d: 0.06, a: 1.1 }); each([[430, 0.035, 0.5], [760, 0.025, 0.35], [1240, 0.018, 0.22]], ([f, d, a]) => tone(o, R, { f, d, a })); hiss(o, R, { hi: 2600 + 2500 * k, hi1: 500, d: 0.02, a: 1.4 }, n); warm(o, 1.3); } },
    /* two hard pucks */
    clack: { s: 0.16, top: 0.46, soft: 0.25, make(o, R, k, n) { each([[1150, 0.012, 0.8], [1890, 0.009, 0.55], [3050, 0.006, 0.3], [560, 0.012, 0.35]], ([f, d, a]) => tone(o, R, { f, d, a, up: 0.0004 })); hiss(o, R, { lo: 600, hi: 6000, d: 0.003, a: 0.8 }, n); } },
    /* two pucks that stick: dull, no ring */
    stick: { s: 0.22, top: 0.42, soft: 0.25, make(o, R, k, n) { tone(o, R, { f: 300, f1: 160, g: 0.012, d: 0.022, a: 1 }); hiss(o, R, { hi: 1300, hi1: 500, d: 0.014, a: 1 }, n); } },
    /* a steel cable parting */
    snap: { s: 0.8, top: 0.42, soft: 0.6, make(o, R, k, n) { hiss(o, R, { lo: 300, hi: 9000, hi1: 2500, d: 0.012, a: 2 }, n); each([[196, 0.2, 0.55], [411, 0.17, 0.4], [873, 0.12, 0.28], [1530, 0.08, 0.2], [2710, 0.05, 0.13]], ([f, d, a]) => tone(o, R, { f: f * 1.3, f1: f, g: 0.06, d, a })); hiss(o, R, { at: 0.02, lo: 700, hi: 4200, hi1: 1200, up: 0.03, d: 0.09, a: 0.45 }, n); } },
    /* something heavy and metal coming to rest */
    clunk: { s: 0.6, top: 0.4, soft: 0.25, make(o, R, k, n) { tone(o, R, { f: 130, f1: 72, g: 0.02, d: 0.08, a: 1 }); each([[287, 0.08, 0.5], [463, 0.07, 0.4], [742, 0.05, 0.25], [1180, 0.03, 0.14]], ([f, d, a]) => tone(o, R, { f, d, a })); hiss(o, R, { hi: 2400, hi1: 500, d: 0.016, a: 1 }, n); } },
    /* a wooden crate against a stop */
    knock: { s: 0.35, top: 0.36, soft: 0.25, make(o, R, k, n) { each([[168, 0.05, 1], [295, 0.035, 0.6], [510, 0.022, 0.35], [890, 0.012, 0.2]], ([f, d, a]) => tone(o, R, { f, d, a })); hiss(o, R, { hi: 1800, d: 0.009, a: 0.9 }, n); } },
    /* the elevator has arrived */
    ding: { s: 1.5, top: 0.1, soft: 0.8, make(o, R) { each([[1046.5, 0.38, 1], [2093, 0.22, 0.28], [3140, 0.1, 0.1]], ([f, d, a]) => tone(o, R, { f, d, a, up: 0.002 })); } },
    /* a parachute as it fills: a whump, then a few flaps. The cloth streaming out before it is a lasting sound, below */
    canopy: { s: 1.1, top: 0.34, soft: 0.6, make(o, R, k, n) { tone(o, R, { f: 165, f1: 58, g: 0.04, up: 0.002, d: 0.11, a: 1 }); hiss(o, R, { hi: 1700, hi1: 400, d: 0.09, a: 1.2 }, n); for (let i = 0; i < 5; i++) hiss(o, R, { at: 0.2 + 0.13 * i, lo: 200, hi: 1300, up: 0.012, d: 0.025, a: 0.4 / (1 + 0.5 * i) }, n); } },
    /* a car leaving the road */
    gravel: { s: 0.9, top: 0.26, soft: 0.6, make(o, R, k, n) { hiss(o, R, { hi: 1500, hi1: 250, g: 0.05, up: 0.002, d: 0.2, a: 0.9 }, n); for (let i = 0; i < 70; i++) { const u = Math.abs(n()); hiss(o, R, { at: 0.75 * u, lo: 500, hi: 1500 + 2500 * Math.abs(n()), d: 0.006, a: (0.3 + 0.7 * Math.abs(n())) * (1.1 - u) }, n); } } },
    /* one count of a radiation detector */
    tick: { s: 0.04, top: 0.22, soft: 0.6, make(o, R, k, n) { hiss(o, R, { lo: 700, hi: 5000, d: 0.0018, a: 1.4 }, n); tone(o, R, { f: 1750, d: 0.0035, a: 0.6, up: 0.0003 }); } },
    /* a small magnet landing on a bench */
    tink: { s: 0.3, top: 0.32, soft: 0.2, make(o, R, k, n) { each([[720, 0.03, 0.6], [1610, 0.03, 0.55], [2740, 0.022, 0.35], [4150, 0.012, 0.16]], ([f, d, a]) => tone(o, R, { f, d, a, up: 0.0004 })); hiss(o, R, { hi: 2500, d: 0.005, a: 0.8 }, n); } },

    /* lasting sounds, for hold: the end runs into the start with no seam. hum: steady tones that fit the length exactly */
    wind: { s: 3, top: 0.24, loop: 1, make(o, R, k, n) { hiss(o, R, { lo: 180, hi: 900, d: 99, a: 1 }, n); hiss(o, R, { lo: 500, hi: 2400, d: 99, a: 0.35 }, n); let u = 0; const m = 1 - Math.exp(-TAU * 1.2 / R), z = Math.sqrt(R / 4.8); for (let i = 0; i < o.length; i++) { u += m * (n() - u); o[i] *= 1 + 0.35 * Math.max(-1.5, Math.min(1.5, u * z)); } } },
    /* parachute cloth streaming out */
    cloth: { s: 1.2, top: 0.17, loop: 1, make(o, R, k, n) { hiss(o, R, { lo: 700, hi: 3800, d: 99, a: 0.45 }, n); for (let i = 0; i < 26; i++) hiss(o, R, { at: 0.046 * i, lo: 500, hi: 3000, d: 0.012, a: 0.4 + 0.2 * n() }, n); } },
    /* a coaster car: rumble, and pairs of wheels over the joints */
    roll: { s: 1.6, top: 0.42, loop: 1, make(o, R, k, n) { hiss(o, R, { lo: 50, hi: 420, d: 99, a: 0.5 }, n); hiss(o, R, { lo: 700, hi: 2200, d: 99, a: 0.1 }, n); for (let i = 0; i < 4; i++) for (const [e, a] of [[0, 1], [0.085, 0.75]]) { const at = 0.3 + i * 0.4 + e; hiss(o, R, { at, hi: 1700, hi1: 600, d: 0.014, a: 1.1 * a }, n); tone(o, R, { at, f: 210, f1: 130, g: 0.02, d: 0.03, a: 0.8 * a }); tone(o, R, { at, f: 640 + 30 * i, d: 0.022, a: 0.3 * a }); } } },
    /* small wheels on a table */
    cart: { s: 1.2, top: 0.13, loop: 1, make(o, R, k, n) { hiss(o, R, { lo: 250, hi: 1300, d: 99, a: 0.6 }, n); for (let i = 0; i < 10; i++) hiss(o, R, { at: i * 0.12 + 0.02, lo: 500, hi: 2600, d: 0.006, a: 0.35 + 0.15 * n() }, n); } },
    /* one rough surface dragged over another */
    scrape: { s: 2, top: 0.32, loop: 1, make(o, R, k, n) { hiss(o, R, { lo: 260, hi: 1700, d: 99, a: 0.45 }, n); for (let i = 0; i < 150; i++) { const f = 400 + 1600 * Math.abs(n()); hiss(o, R, { at: 2.25 * Math.abs(n()), lo: f * 0.6, hi: f * 1.6, d: 0.006 + 0.01 * Math.abs(n()), a: 0.5 * Math.abs(n()) }, n); } } },
    /* tires close to their limit, or past it */
    tires: { s: 2, top: 0.2, loop: 1, make(o, R, k, n) { squeal(o, R, { f: 790, w: 0.02, a: 0.5 }, n); squeal(o, R, { f: 1010, w: 0.025, a: 0.32 }, n); hiss(o, R, { lo: 300, hi: 1600, d: 99, a: 0.35 }, n); } },
    /* emergency brakes: steel on steel */
    brakes: { s: 2, top: 0.2, loop: 1, make(o, R, k, n) { squeal(o, R, { f: 1240, w: 0.012, a: 0.32 }, n); squeal(o, R, { f: 1730, w: 0.012, a: 0.2 }, n); hiss(o, R, { lo: 200, hi: 2200, d: 99, a: 0.75 }, n); } },
    motor: { s: 1, top: 0.17, loop: 1, hum: [[60, 0.5], [120, 1], [180, 0.35], [240, 0.6], [360, 0.45], [480, 0.3], [720, 0.2]], make(o, R, k, n) { hiss(o, R, { lo: 200, hi: 900, d: 99, a: 0.18 }, n); } },
    plane: { s: 1, top: 0.22, loop: 1, hum: [[72, 0.8], [144, 1], [216, 0.7], [288, 0.55], [360, 0.4], [432, 0.3], [576, 0.2]], make(o, R, k, n) { hiss(o, R, { lo: 150, hi: 1200, d: 99, a: 0.4 }, n); } },
  };
  /* the samples of one sound: worked out, scaled to its peak, and faded to nothing at the end */
  function make(name, R, { k = 1, v = 0 } = {}) {
    const q = BANK[name], N = Math.round(q.s * R), x = q.loop ? Math.round(0.25 * R) : 0; let o = new Float32Array(N + x); q.make(o, R, k, random(name.length * 7919 + name.charCodeAt(0) * 31 + v * 104729));
    if (x) { for (let i = 0; i < x; i++) { const u = i / x * Math.PI / 2; o[i] = o[i] * Math.sin(u) + o[N + i] * Math.cos(u); } o = o.slice(0, N); each(q.hum || [], ([f, a]) => { for (let i = 0; i < N; i++) o[i] += a * 0.4 * Math.sin(TAU * f * i / R + f); }); }
    let m = 0; for (const e of o) m = Math.max(m, Math.abs(e)); const z = q.loop ? 0 : Math.round(0.02 * R), a = q.top / (m || 1);
    for (let i = 0; i < o.length; i++) o[i] *= a * (i > o.length - z ? (o.length - i) / z : 1); return o;
  }

  let on = START, pressed = false, ctx = null, out = null, asked = -1e9, live = [], button = null, frame = 0, mark = null; const kept = {}, last = {}, holds = {}, due = new Map();
  try { const q = localStorage.getItem(KEY); if (q) on = q === 'on'; } catch (e) {}
  /* gentle up to 0.35, then bends so that it can never pass TOP */
  const bend = u => { const a = Math.abs(u), z = 0.35; return Math.sign(u) * (a < z ? a : z + (TOP - z) * Math.tanh((a - z) / (TOP - z))); };
  /* the way to the speakers. It can be made before the first press, which is only needed to start it */
  function open() {
    if (ctx) return true; if (!AC) return false; try { ctx = new AC({ latencyHint: 'interactive' }); } catch (e) { return false; }
    out = ctx.createGain(); const lim = ctx.createWaveShaper(), n = 4097; lim.curve = Float32Array.from({ length: n }, (_, i) => bend((i / (n - 1) * 2 - 1) * 4)); /* the curve covers four times full scale, so a pile of sounds still bends */ out.gain.value = 0.25; out.connect(lim).connect(ctx.destination);
    /* Chrome lets the speakers sleep after a silence, and waking them makes the next sound late. This keeps them awake: 120 dB under full scale, so nothing to hear */
    if (ctx.createConstantSource) { const c = ctx.createConstantSource(); c.offset.value = 1e-6; c.connect(ctx.destination); c.start(); }
    spare(prepare); requestAnimationFrame(tick); return true;
  }
  function wake() {
    if (!on || !pressed || !open()) return false;
    if (ctx.state !== 'running') { if (asked < 0) asked = performance.now(); ctx.resume().catch(() => {}); return performance.now() - asked < 600; } /* never queue sounds behind a browser that says no */
    asked = -1e9; return true;
  }
  let todo = []; const spare = window.requestIdleCallback ? fn => requestIdleCallback(fn, { timeout: 400 }) : fn => setTimeout(fn, 40);
  const prepare = () => { const q = todo.shift(); if (!q || !ctx) return; store(...q); if (todo.length) spare(prepare); };
  /* gentle versions of every sound first, so that nothing is worked out in the middle of the action */
  const use = (...names) => { if (document.querySelector('.panel h1')) place(); else document.addEventListener('DOMContentLoaded', place); for (const v of [0, 1]) for (const k of [0.5, 1]) names.forEach(n => { if (BANK[n].loop || BANK[n].one ? !v && k === 1 : true) todo.push([n, k, v]); }); if (on) spare(open); };
  const store = (name, k, v) => { const id = name + '|' + k + '|' + v; if (!kept[id]) { const q = make(name, ctx.sampleRate, { k, v }), b = ctx.createBuffer(1, q.length, ctx.sampleRate); b.getChannelData(0).set(q); kept[id] = b; } return kept[id]; };
  /* a version that is ready beats the right one that isn't: working one out now would hold up both sound and picture */
  const pick = (name, k, v) => BANK[name].one ? store(name, 1, 0) : kept[name + '|' + k + '|' + v] || kept[name + '|' + k + '|' + (1 - v)] || kept[name + '|' + (1.5 - k) + '|' + v] || kept[name + '|' + (1.5 - k) + '|' + (1 - v)] || store(name, k, v);
  const fade = (e, s = 0.02) => { if (e.off) return; e.off = true; const t = ctx.currentTime; e.g.gain.cancelScheduledValues(t); e.g.gain.setTargetAtTime(0, t, s); try { e.o.stop(t + s * 7); } catch (q) {} };
  /* seconds from asking for a sound to hearing it, as the browser reports them, less the frame that the picture itself takes to show */
  const lag = () => ctx ? Math.max(0, Math.min(0.35, (ctx.baseLatency || 0) + (ctx.outputLatency || 0) - 0.016)) : 0;
  /* start a sound so that its moment comes wait seconds from now. When that is too soon, the part that would be late is left out */
  function fire(name, { k = 1, rate = 1, gain = 1 }, wait) {
    const q = BANK[name], now = ctx.currentTime, due = now + wait - (q.hit || 0) / rate, t = Math.max(now, due); let skip = (t - due) * rate; if (skip < 0.008) skip = 0; if (skip >= q.s) return; k = Math.max(0, Math.min(1, +k || 0));
    if (Math.abs(t - (last[name] ?? -9)) < 0.03 && name !== 'thud') return; last[name] = t;
    live = live.filter(e => !e.done && !e.off); const same = live.filter(e => e.name === name); if (same.length > 2) fade(same[0]); if (live.length >= MOST) fade(live[0]);
    const o = ctx.createBufferSource(), g = ctx.createGain(), a = gain * (q.soft + (1 - q.soft) * k ** (q.pow || 1)); play.n = (play.n || 0) + 1; o.buffer = pick(name, k > 0.5 ? 1 : 0.5, play.n % 2); o.playbackRate.value = rate; if (skip) { g.gain.value = 0; g.gain.setTargetAtTime(a, t, 0.003); } else g.gain.value = a;
    o.connect(g).connect(out); const e = { name, o, g }; o.onended = () => { e.done = true; g.disconnect(); }; o.start(t, skip); live.push(e);
  }
  function play(name, q = {}) { if (!BANK[name] || !wake()) return; ready(0); fire(name, q, q.after || 0); }
  /* after a press whose first sound comes lead seconds later in the picture */
  function ready(lead) { if (wake()) mark = { at: ctx.currentTime - lead, ms: performance.now() }; }
  function wait() {
    if (!mark || !on) return 0; const s = (performance.now() - mark.ms) / 1000;
    if (s > 0.35) { mark = null; if (ctx.state !== 'running') cut(); return 0; } /* the speakers never woke: go on without them */
    return ctx.state === 'running' ? Math.max(0, mark.at + lag() - ctx.currentTime) : 0.35 - s;
  }
  function soon(id, name, wait, q = {}) {
    const b = BANK[name]; if (!b || !on || !(wait > -9)) return; let e = due.get(id); if (!e) due.set(id, e = { done: wait <= 0 }); e.n = frame;
    const ahead = lag() + (b.hit || 0) / (q.rate || 1); if (wait > ahead + 0.12) { e.done = false; return; } if (e.done || wait > ahead + 0.05 || !wake()) return;
    if (ctx.state !== 'running') { if (wait < -0.05) e.done = true; return; } e.done = true; fire(name, q, wait - lag());
  }
  function hold(name, level, rate = 1) {
    level = Math.max(0, Math.min(1, +level || 0)); rate = Math.max(0.2, Math.min(4, +rate || 1)); if (!BANK[name] || !(level > 0.004) && !holds[name] || !wake()) return; let h = holds[name]; const t = ctx.currentTime, fresh = !h;
    if (!h) { const o = ctx.createBufferSource(), g = ctx.createGain(); o.buffer = store(name, 1, 0); o.loop = true; o.playbackRate.value = rate; g.gain.value = 0; o.connect(g).connect(out); o.start(t, ((play.n || 0) * 0.37 % 1) * o.buffer.duration); h = holds[name] = { o, g }; }
    h.n = frame; const v = h.g.gain; v.cancelScheduledValues(t); v.setTargetAtTime(level, t, fresh ? 0.01 : 0.03); v.setTargetAtTime(0, t + 0.13, 0.03); if (!fresh) h.o.playbackRate.setTargetAtTime(rate, t, 0.04);
  }
  /* once a frame: end the lasting sounds that nobody asked for any more, so that they stop with the picture, and forget events that are over */
  function tick() { frame++; for (const n in holds) if (frame - holds[n].n > 1) { fade(holds[n], 0.012); delete holds[n]; } for (const [id, e] of due) if (frame - e.n > 2) due.delete(id); requestAnimationFrame(tick); }
  function cut(s) { due.clear(); mark = null; if (!ctx) return; live.forEach(e => e.done || fade(e, s)); live = []; for (const n in holds) { fade(holds[n], s); delete holds[n]; } }

  /* ---- the button */
  const icon = v => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.6L12.5 19V5L7.6 9.5z" fill="currentColor"/>${v ? '<path d="M16 9a4.2 4.2 0 0 1 0 6M18.6 6.4a8 8 0 0 1 0 11.2"/>' : '<path d="M16.5 9.5l5 5M21.5 9.5l-5 5"/>'}</svg>`;
  const show = () => { if (button) { button.innerHTML = icon(on) + '<span>Sound ' + (on ? 'on' : 'off') + '</span>'; button.classList.toggle('on', on); } };
  function turn(v) { on = S.on = v; try { localStorage.setItem(KEY, v ? 'on' : 'off'); } catch (e) {} if (!v) { cut(0.006); if (ctx && ctx.state === 'running') setTimeout(() => !on && ctx.suspend(), 250); } show(); }
  function place() {
    const h = document.querySelector('.panel h1'); if (!h || button || !AC) return;
    const css = document.createElement('style'); css.textContent = '.sfx-top{display:flex;align-items:center;justify-content:space-between;gap:12px}.sfx{flex:none;display:flex;align-items:center;gap:7px;min-height:40px;padding:0 12px 0 10px;border:1px solid var(--line);border-radius:12px;background:var(--bg);color:var(--mute);cursor:pointer;font-weight:700;font-size:14px;white-space:nowrap}.sfx.on{background:var(--cy);border-color:var(--cy);color:#06121c}.sfx:hover{filter:brightness(.97)}.sfx:focus-visible{outline:3px solid var(--cy);outline-offset:2px}@media(pointer:coarse){.sfx{min-height:44px}}'; document.head.append(css);
    const box = document.createElement('div'); box.className = 'sfx-top'; h.before(box); button = document.createElement('button'); button.type = 'button'; button.className = 'sfx'; button.title = 'Turn the sound effects on or off'; box.append(h, button); show();
    button.addEventListener('click', () => { turn(!on); if (on) { pressed = true; asked = -1e9; play('bounce', { k: 0.5 }); mark = null; } });
    /* a Lab prediction locks the controls while it runs, but the sound can always be turned off */
    if (window.MutationObserver) new MutationObserver(() => { if (button.disabled) button.disabled = false; }).observe(button, { attributes: true, attributeFilter: ['disabled'] });
  }
  /* browsers allow sound only after a real press */
  ['pointerdown', 'pointerup', 'keydown', 'click'].forEach(n => document.addEventListener(n, e => { if (!e.isTrusted) return; pressed = true; if (on && (!ctx || ctx.state !== 'running')) { asked = -1e9; wake(); } }, true));
  document.addEventListener('visibilitychange', () => { if (!ctx) return; if (document.hidden) { cut(); ctx.suspend(); } else if (on) { asked = -1e9; wake(); } }); addEventListener('pagehide', () => cut());
  const S = { play, soon, ready, wait, lag, hold, use, cut, make, bend, names: Object.keys(BANK), on, bank: BANK }; return S;
})();
