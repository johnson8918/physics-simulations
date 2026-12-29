/* Guitar strings you can hear. Load after sound.js: it follows that file's Sound switch, and adds nothing to the page.
   A note is built from the string's own overtones: each one starts as strongly as the place and strength of the pluck make it,
   passes through a wooden body and fades at its own rate, the high ones first. The fundamental is exactly the f asked for.

   Strings.pluck(id, f, { k, after, gain })   pluck string id (any name) at f hertz. k from 0 to 1 is how hard: louder and brighter, never higher.
                                              after: seconds from now. A string sounds one note at a time, as a real one does
   Strings.bend(id, f)                        its tension changes while it rings: the note follows
   Strings.strum([[id, f], ...], { k, after, gap, gain })
   Strings.band(list)                         schedules [[seconds, 'kick' | 'snare' | 'hat' | 'crash' | 'bass', f, k], ...]
   Strings.ready([f, ...])                    works these notes out in quiet moments
   Strings.cut()                              fade everything out
   Strings.samples(f, R, { k })               the samples themselves, for checking a sound without speakers */
const Strings = (() => {
  const AC = window.AudioContext || window.webkitAudioContext, TAU = Math.PI * 2, LONG = 4.2;
  const random = s => () => { s = (s + 0x6D2B79F5) | 0; let q = Math.imul(s ^ (s >>> 15), 1 | s); q = (q + Math.imul(q ^ (q >>> 7), 61 | q)) ^ q; return ((q ^ (q >>> 14)) >>> 0) / 2147483648 - 1; };
  /* how strongly a guitar's body passes each frequency on: the air inside near 100 Hz, the top near 200 Hz, then smaller peaks. [hertz, sharpness, size] */
  const BODY = [[102, 9, 1.0], [196, 11, 1.25], [235, 14, 0.6], [392, 10, 0.75], [560, 9, 0.5], [830, 7, 0.45], [1250, 5, 0.4], [2300, 3, 0.34]];
  const body = f => { let e = 0.3; for (const [c, q, a] of BODY) { const z = q * (f / c - c / f); e += a / Math.sqrt(1 + z * z); } return e / (1 + (f / 3600) ** 2) ** 0.5 * Math.min(1, (f / 70) ** 1.5); };
  /* one plucked note */
  function samples(f, R, { k = 0.7, at = 0.19, long = LONG, soft = 1 } = {}) {
    const N = Math.round(long * R), o = new Float32Array(N), n = random(Math.round(f * 7) + 11), low = Math.min(1, Math.max(0, Math.log2(f / 82) / 2)), stiff = 2.2e-5 * (1 + 2.4 * (1 - low)), top = Math.min(R * 0.42, 9500), edge = (1500 + 3800 * k) * soft;
    for (let j = 1; j < 90; j++) {
      const h = f * j * Math.sqrt((1 + stiff * j * j) / (1 + stiff)); if (h > top) break;
      /* the pull on the bridge from overtone j of a string plucked at the share "at" of its length, by a pick that is a few millimetres wide */
      let a = Math.sin(j * Math.PI * at) / j / (1 + (h / edge) ** 2) * body(h); if (Math.abs(a) < 2e-4) continue;
      const fade = 0.62 + 1.15 * low + 0.95 * (h / 1000) ** 1.25;
      /* two directions of swing: straight into the top, which fades fast, and along it, which lasts. They are a hair apart, evenly on both sides of h */
      for (const [part, d, off] of [[0.68, fade * 1.7, 0.11], [0.32, fade * 0.62, -0.11]]) {
        const w = TAU * (h + off * Math.min(1, h / 400) * (j === 1 ? 0.35 : 1)) / R, g = Math.exp(-d / R), c = Math.cos(w) * g, s = Math.sin(w) * g; let p = a * part * Math.cos(0.4 * j), q = a * part * Math.sin(0.4 * j); const z = Math.min(N, Math.round(Math.log(Math.abs(a * part) / 4e-6) / d * R));
        for (let i = 0; i < z; i++) { const v = p * c - q * s; q = p * s + q * c; p = v; o[i] += q; }
      }
    }
    /* the first instant: the pick leaves the string, and the box gives a short knock */
    for (const [c, a, d] of [[102, 0.09, 0.05], [196, 0.1, 0.032], [392, 0.05, 0.016]]) for (let i = 0, z = Math.round(d * 8 * R); i < z && i < N; i++) o[i] += a * (0.5 + k) * soft * Math.exp(-i / R / d) * Math.sin(TAU * c * i / R);
    { let y = 0, u = 0; const m = 1 - Math.exp(-TAU * 5200 / R), l = 1 - Math.exp(-TAU * 900 / R); for (let i = 0, z = Math.round(0.02 * R); i < z; i++) { y += m * (n() - y); u += l * (y - u); o[i] += (y - u) * 0.16 * k * soft * Math.exp(-i / R / 0.0035); } }
    /* a small room */
    { const w = Float32Array.from(o); for (const [ms, a] of [[17.3, 0.085], [29.1, 0.07], [41.7, 0.055], [58.9, 0.045], [73.3, 0.035]]) { const q = Math.round(ms * R / 1000); let y = 0; for (let i = q; i < N; i++) { y += 0.35 * (w[i - q] - y); o[i] += a * y; } } }
    let m = 0; for (const v of o) m = Math.max(m, Math.abs(v)); const up = Math.round(0.0012 * R), end = Math.round(0.25 * R), a = 1 / (m || 1);
    for (let i = 0; i < N; i++) o[i] *= a * (i < up ? Math.sin(i / up * Math.PI / 2) : 1) * (i > N - end ? (N - i) / end : 1);
    return o;
  }
  /* the rest of the band, from tones and noise */
  const KIT = {
    kick(R, n) { const o = new Float32Array(Math.round(0.4 * R)); let w = 0; for (let i = 0; i < o.length; i++) { const t = i / R; w += TAU * (48 + 95 * Math.exp(-t / 0.028)) / R; o[i] = Math.sin(w) * Math.exp(-t / 0.12) + 0.18 * n() * Math.exp(-t / 0.004); } return o; },
    snare(R, n) { const o = new Float32Array(Math.round(0.3 * R)); let y = 0, u = 0; for (let i = 0; i < o.length; i++) { const t = i / R; y += 0.62 * (n() - y); u += 0.12 * (y - u); o[i] = (y - u) * 0.8 * Math.exp(-t / 0.075) + 0.5 * Math.sin(TAU * 188 * t) * Math.exp(-t / 0.045) + 0.25 * Math.sin(TAU * 331 * t) * Math.exp(-t / 0.03); } return o; },
    hat(R, n) { const o = new Float32Array(Math.round(0.09 * R)); let y = 0, z = 0; for (let i = 0; i < o.length; i++) { const v = n(); y += 0.55 * (v - y); const h = v - y; z += 0.5 * (h - z); o[i] = z * Math.exp(-i / R / 0.02); } return o; },
    crash(R, n) { const o = new Float32Array(Math.round(1.9 * R)); let y = 0, z = 0; for (let i = 0; i < o.length; i++) { const v = n(), t = i / R; y += 0.4 * (v - y); const h = v - y; z += 0.45 * (h - z); o[i] = z * Math.exp(-t / 0.42) * Math.min(1, t / 0.002 + 0.2); } return o; },
  };
  let ctx = null, out = null, seen = 0; const voices = {}, kept = {}, live = new Set();
  const say = () => typeof Sfx !== 'undefined' && Sfx.on;
  function wake() {
    if (!say() || !AC) return false;
    if (!ctx) { try { ctx = new AC({ latencyHint: 'interactive' }); } catch (e) { return false; }
      out = ctx.createGain(); out.gain.value = 0.25; const lim = ctx.createWaveShaper(), n = 4097; lim.curve = Float32Array.from({ length: n }, (_, i) => Sfx.bend((i / (n - 1) * 2 - 1) * 4)); out.connect(lim).connect(ctx.destination); }
    if (ctx.state !== 'running') ctx.resume().catch(() => {}); return true;
  }
  /* notes are worked out once per semitone and per strength, then played a few per cent faster or slower, which makes them exact */
  const step = f => 440 * 2 ** (Math.round(12 * Math.log2(f / 440)) / 12);
  const store = (id, make) => { if (!kept[id]) { const q = make(), b = ctx.createBuffer(1, q.length, ctx.sampleRate); b.getChannelData(0).set(q); kept[id] = b; } return kept[id]; };
  const hard = k => k < 0.4 ? 0.25 : k < 0.75 ? 0.6 : 1;
  const note = (f, k) => store('n' + step(f).toFixed(2) + '|' + hard(k), () => samples(step(f), ctx.sampleRate, { k: hard(k) }));
  let todo = []; const spare = window.requestIdleCallback ? fn => requestIdleCallback(fn, { timeout: 500 }) : fn => setTimeout(fn, 40);
  const work = () => { const q = todo.shift(); if (!q || !ctx) return; note(q[0], q[1]); if (todo.length) spare(work); };
  function ready(list, k = 0.6) { if (!wake()) return; const idle = !todo.length; for (const f of list) if (!kept['n' + step(f).toFixed(2) + '|' + hard(k)]) todo.push([f, k]); if (idle && todo.length) spare(work); }
  const LEVEL = 0.3;
  function voice(buf, rate, gain, t) { const o = ctx.createBufferSource(), g = ctx.createGain(); o.buffer = buf; o.playbackRate.value = rate; g.gain.value = gain; o.connect(g).connect(out); o.start(t); const e = { o, g, t, rate }; live.add(e); o.onended = () => { live.delete(e); g.disconnect(); }; return e; }
  const hush = (e, t, s = 0.012) => { try { e.g.gain.cancelScheduledValues(t); e.g.gain.setTargetAtTime(0, t, s); e.o.stop(t + s * 8); } catch (q) {} };
  function pluck(id, f, { k = 0.7, after = 0, gain = 1 } = {}) { if (!wake()) return; const b = note(f, k), t = ctx.currentTime + after, old = voices[id]; if (old) hush(old, t); const base = step(f); voices[id] = Object.assign(voice(b, f / base, LEVEL * gain * (0.25 + 0.75 * k), t), { base }); }
  function bend(id, f) { const v = voices[id]; if (!v || !ctx) return; v.o.playbackRate.setTargetAtTime(f / v.base, ctx.currentTime, 0.012); }
  function strum(list, { k = 0.7, after = 0, gap = 0.022, gain = 0.62 } = {}) { list.forEach(([id, f], i) => pluck(id, f, { k, after: after + i * gap, gain })); }
  function band(list) { if (!wake()) return; const t = ctx.currentTime; for (const [at, name, f, k = 1] of list) { if (name === 'bass') { const b = store('b' + f.toFixed(2), () => samples(f, ctx.sampleRate, { k: 0.3, at: 0.3, long: 1.6, soft: 0.55 })); const old = voices.bass, e = voice(b, 1, 0.2 * k, t + at); if (old) hush(old, t + at, 0.02); voices.bass = e; } else voice(store('k' + name, () => { const q = KIT[name](ctx.sampleRate, random(name.length * 977)); let m = 0; for (const v of q) m = Math.max(m, Math.abs(v)); return q.map(v => v / m); }), 1, { kick: 0.24, snare: 0.12, hat: 0.045, crash: 0.08 }[name] * k, t + at); } }
  function cut(s = 0.03) { todo = []; if (!ctx) return; for (const e of live) hush(e, ctx.currentTime, s); for (const i in voices) delete voices[i]; }
  /* follow the Sound switch, and fall silent when the page is hidden */
  const look = () => { if (!ctx) return; if (!say()) { if (live.size) cut(0.006); } }; setInterval(look, 60);
  document.addEventListener('visibilitychange', () => { if (!ctx) return; if (document.hidden) { cut(); ctx.suspend(); } else if (say()) ctx.resume(); }); addEventListener('pagehide', () => cut());
  return { pluck, bend, strum, band, ready, cut, samples, KIT, random, step, get on() { return say(); } };
})();
