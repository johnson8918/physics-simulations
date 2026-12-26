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
