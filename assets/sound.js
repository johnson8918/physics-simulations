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
   The lasting sounds, the splashes, the knock and the switch are recordings in assets/sfx, and the basketball's bounce is one below; the rest is worked out from tones and noise. A button beside the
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
   Sfx.wheels(1.5)                       small wheels rolling at 1.5 m/s, by the same rule. A second number, 0 to 1, makes it softer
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

  /* ---- a real recording of a basketball on a floor (Mixkit), cut short and packed into text at 8 bits on a logarithmic scale.
     It is unpacked only when Sound is on, so a page opens as fast as without it */
  const CLIPS = {
    floor: [32000, 'gICAgICAgIB/f35+gH9+f39/fn5/f359fX19fX99e3t8fH1/fn+ChISAend1dHNvbW1tbnFvcW1ubXFqcWd1ZHRjcmJtYmVlW2hSb0VVKwcBAQID/PniRgQDI+3w9uHRKwwb3fP08sAsHCFO3evZ0jQxxeT2+PXk097N3N7v6+rn5/Ds4dDKxNNB2+/j1WAy3uns69y9N8zXR2DAx6dI0N9ULGvX6e7v6uTNu9ji2Mvm48y/4e/p4dPL3djV4eHftC/W4+3u7/HhzdPj6uvs4rEsxOHi5+Pe00piJCTBx9jFTkgrRUXP3dLLxGwzIiVpw78wJicfL1RZnUFQOzNPjYtKpIpGWT8kHSil2tbSzMW5QTo+QjMaFSAxT0VEPy8nKi5BSEOeuUkkHBskLSYtMyMaGSEqJyYnIR0eKTQrIh8dICMiHxkZGBkbGBUXGRgaFxINDhchIR4eHhsUGCAbFhIWHR4cFxggIRwYGB0fGx8mMT44LCAdHiEkIBocHiUlKSgcGRgjMjEtLzYzMTErKCQoRsXOv0gwO7rRxbrJ0tfa3tXTzdLa3d3W2drY2dTNysXN2d7Zzs7V2dra3NnW2tvYwjgxO7LY4+Xh3OHm5eLazcHD0Nzf2NXW2tzVzMjS4ubg183O2t/h3tnVzcjHx8zMzNTa29rW1drf3tjT0dbb3tvLWkxJRma5vLW8wsrKwr/CxcvBoktJgqVwPDk/RmKzsz0qKCksKyUqMzMzQTcmICQpNldJOisiJCkrMzczLy8xRaycil06PEpanqHFxUVBscrPw73CxrljSWhYTHSvxa1wwNHX3eDZzs/V29za3eDl5uLc09HZ4eLf3NjPzdXe4NvZ1tXY3ePk4+Ti3NjX2tzW0tXU1tjb4Ojl2s3B0Nrf3tTH1N3e3tzZ09Tb29jSzMvBnl9kqsDL0Mm7tJq6xsS+o6NtTDMzRDk3PUxbOS4sKSgrLDQ1MCwoJicvNTAwSJyusra/ulAyLykkIyMmLDArKSwuNUBBPzg4QTkvLDJIZKrL1dbFmXd+cUU0KCgxNjIwMzMyP2RTSE1CMy00NjhEbL2+smRANjA4PjQ0Qpa6uru1XzorIhwgLkmpllJCOku7y7ttX1lJP0iSs6VRP0myydLNxLh8pcXR1tjW2N7i4+Da0tLU1dbY2tva1MWeTz84NzU0NTY+SVyETDcrJSMkJSIeGxobHBoYFxYWFhYWFxgZGRocHyAhISEjJicpKy83Q01lUUZFQ1iYp7a5vsjKy9DS1Nba3Nvc3d3Z1tXW2NjX0svGwMPIx8O5nJWwtq19b6eaRDk+QTcwLCosMTYxKiclIiAeHBkZGx0gISAfIiQlJyYoKy0zODY2Mi8yN0BESElJR0+ovMC/v8TBv8jS1trc3uLk5eXk4t/e3dzb19TX3d/e3NvZ1dTa39/d2NXU1NbY19TT0M/MysvLx76jVVJ+n1tHQDo2PEVUoaNpZJW4wbxzQkdeqrahSTxIipxdS0JFREpgZ6Sfdl9RcbbHy8vLxsTCurOssb2zTkE8ODpIVEg/QGq2rpaYp7a5tqinw8zMzcq/ta+0vrWSUkVQZoCxtphwnbjJyMDDyM7Qyb2soKqwomhMSV+lqnRUUVRIPUNusbOLV12YscHLzsaxoaKjp2xFPzxEVVRMTFdMPz1AREtUU2WUrbqzo41uVEI/Q1Gep1VBODQ+TU9FPDY3RGyxq2VPV669v7anqLC0saSJoqeYn5pxjKi1o114Y1hhZYFrYo2os62VXU9MSVBmkoZaRTs2MzQ3Oj1CQT5GVp58S0I+R2GckVZLVpGaaUpAPjo1N0BNWFFCOjk8Q0RES1hjk627w8G5hUxFREtYWU1DOTU9UpudYVRanKuTY3CktcHGxsXCwcS6mmBNWKWwr7O0plVGQUBPYVxYaa/EzczKxsLCw8LBvq+Sam6BeoeYk2pem55fYFpXca64ubq6uLa2q5hhXo+UY0xJSUVAOTg4Oj1ARVSgsLayt8HEwrSimm1WV2NdV0xJYqOrnl9NTmFaWHufscDDv8DAwcbDurrBxsS9t7S3tYtNRkZMV4WkrrvExsK4o52mpq24wL2pj52wvsG7qVlOW1VPW1tXVlVabpKpqYuVrrvBwsPDvbWsiFNCOTo/SmeUrK2dqLCzqZSZr7ettLy9vLauqq2tqYZjYHJ7T0A8RFyCYlNRWJeqpp+Jqr3Aw8G1nFxIQUFDR0tSaWtTTExPSUNBRE+Osrm6urm5u7iyr6+tq6J9ZV9ORUdTZGpfSkVRi6msq7K7xMvLxLehXU9PVGaIkp+SW0Y+P0JGTFdbcKWvs7Kpoaq2ure3sp51ZVxYWV9cTEM+P0NIT1VYXG6qvsO6o3xylqSlnIGiuL63kVBCQElXW01GS1Z2qK6npaSsucDAuraysbCrra+hZFNOR0JGSEdNWWhkXXmWdWZfZHaNoKettLm1nFRIREE+Ozg2NjxIW19QRD4/SFdfV1JRV3CcpZl3bGBORUA9Ozg5PkVNTkxJSExPTlJcYJS3w8XCvbevoHJbVFFSUUxOY49qVk5LTVV9qKSHhai2vL69vby6tKl2VFNjZF1bVlNVU1BMRD9BS3yyvL+9ubi1saeUb1padoReVVZaV0xLTElHSk9PUleBs7y5tLa7wMG+s6GSlp+koptvU0pJSUhMVWKYsbi8vLu3tre5ubSvq66zsKutrZ9mVE5JSElNVFxXYJyxuLm2s7W5u7auqqeorLOzqGVOSURDRUZKTVBop62gdXCXoqipqqyyuLi2tbCaXkxEQ0NBREpKSU9ZaWtniZ6pq66vq62xuLy6ta2aXU1JTEtISEhOVl9lZWVqcHWXpKu3wMLExLuwqJ+cmYRjVUtNUlJXYm5gUU9npaunlZauu8PHw721qKepnHFXTU9caWxeT0VCRleQiWNtna63v8G+tq+tq6mbZFVQVF2KnINTR0VHTVFTVV95pLa/wr+8urizraqmnpFyZl5VU1JRSkZHSkxOU2Okur+9tamkqrK0sJ9rYYyrrqFnUEU/Pj9CRUZLWnGXp6uwrqmsrqutrqqln46BaldRSUE+QERHSUxWcI2RlJOSmqSmn5edp661urqykFJFPz5BRENBQERPaJuqp3pdYYOjrrK0uLayqp+bg1tPS0tOUE1QVFlqbmZgVFJkoq+0sKiwvcTFwLOKWFFMSUpIR0tRVFljbF5RTlePrbW2uLq5trGsp5t4XFdkc3JsYVdOSklITFJYWFNXday3vcLFxL6vj2hqeH1qWVRWWWJoXFZRTk9XZoyfpq6zt7evqK2xr6upp6mllXRoYFNJRENFSEpMVWiOqri+vreuqKGdoKGdeWRmcYNvXVRPSkZHS09TVl1nhJqcn6WhlpiisLa3s6mcg1xLRkVERUZEQ0lZk6SmqKuqoZSTm6KnqaKdoaOlpqGDWExHRklOU1daYmliXmFtkaWsrbO5vbuyp6GQbF1RS0dGR0hMWG12gpWNjJB9iJqgoaSvt7u7tqqQcmhdWFleXVtXUU5RWmBgYm2fsba4uLe1tLe3tKRyZWJfV1FSWmiIm5hqWFNRVGaYpauusbG0ubi0r6mdjpOYlH1iVU1MTk1SXGVwepOkq6+xtba2uLevnHJmZ3CUo5+LdWtiV09LTFVrj5KBb42ut7i2sa+usLKtn4xwX1ZXWFNQUldWUVJcgp2gpqyusK6jkoqPn6isqaOckoJ1ZlJISU9UUlJTUFRroK+xr66qpqqys66poYlxdn5gT0tPV19kZmNgYmqTpKein6Cjo6SnrLO3s6qgmpBrV1BOT1FRVFldaY+go52Re5eutba0raSfnIxuZGdrZWFbVFVYVlRYYXyUfGFaXnaZp7G0tbSwq6SEX1RSWFpWUE5SXVtSTlNjfI6dpaqvrZ98e5qmpJp/amZlYVtXUlNWWmJhWVJNT1ZkkqmzuLavpJiZoJ6OZ19lal5QTFFTU1deXldZY3OUnp6Sg5elppuQjpGLfGtlbGhiXlZSU05KR0pRXXqZoKGUdo6krbGsnXBgZWhhW1paWFNQUVNUV1tdaoeTi2xtj6Gek5ahpKWop5VhV15ydF9SSUdLVFxeZG2Cm6SnpaatrqaXjZSdoJhxZmVbVVZZWlphcXZnX1xdZ3+Znp6lqauon5mTj5ujpaF5V0tHSlJeamdhXWR/mqWopqSnqaeipaaekXpxbXF3iJWGYVVSVV5pbXV1fJWdoqShoqarsbOxsLCpil5VUlNcam9mWldYYYqip6ytqaOTeYqepKafmKGmo5ZzZV5ZW2FlbnBlXVpdaHyXop2ToLC1tbWzqpNsZmpqYFtdYFxVV3CeqquihmZidJOep6uqp6mpqKehl4+OlIx0bW9xZVtYW2NpbXN7kKOrsbe5ubatj15XW2iHlYhqZnyYnpyTdF1aZoSNkJmjpKCipq2xr6idmpqWko+Bb3JxZFxTT1FZaoOarLa8vLWlbFhXZpGeoJ6ZhHB1jZudi2NWVFdeaGtmZXqdqaqmop+hoZmIkqGjpKB8WElFR01TWGSKnqqysqyca11dYWZ0laCbjYSQoaekjmVYUlFSVVpcYnGTn5eJgYCQn6WlpaqvsKmVY1NNTExPVmN2h5yora6oiVpQUlxvh5GWn6itrKeloJFtXlROUVtrgnZfWFhidYiLi5Shqqutrayqn2tVTk5SVlxmh6Crr6ugdlhQT09SXHudqK6wrqmkoJ2PaV9fZGlmXl5iXFdXWmRuc3R1iZ6pra6pl2lcVVFPUFdji6WvrqJ6YVhOR0RHUmuZnpybmpueoaKdjm5lYmVucG5kWVRVWF5fXVxdaJSqrqmflI99YVJMUGKbq7Gwramhf1xQTUxNT1Rgi6ChnJucnJ+joJV4b4Wco5p1Y19hZ2NbW1xhd5ylp6ekm4BhVlVZX2+Xq7S2s6+qn4RiVE5LTFVpmKCbkJCdpKOfnZWOm6aqpp+bmZOIb2FfZG2ImZydnZ+hnIxxY1tXWWGMqre8uravpZ2KZFZTVFpnipOTk5OZmot2eH+Un6GkpqSgkndyfoaBdmtod5efnJaQhIJtWE1JTlp2n6uxtLa1sKBrWVZbYF5faoaUjoN4aV9fZnN/kZqWiYaLk5qZj31wbnN4iZWbm5yZkXVcU01KSU1YgqOvtLSxpo9wYFhYYnWAfXl1c3J3eG1gXFpaZ4eHcGdtjJiOcWpqcXiIjoqRn6uup4RdUk1JSUxVaJWnr6+onY9+dGhjcI2Of3aKnqWilW9fXWFna2trb3mFhIF+d3BraWt3lKKqrq6rpZt6XlROTVFYYWyJn6msqJVqYV9kcoGIipWfpKWhmYtxZ2NgYWRteouLeGtkXVpcZXB9jpqjqaytrqmXcGFaVVJSVmGMpa2qnHBfX2BhZW1+i5ehp6mno5d7ZV9jeZWcmY5+bmZkY2BdX2p1cW+FoK6zsq2kjWVdXVxcYW2PoKanopBmWVRVWmR4kpuhoqSgmpWLg36Ch4eMlp6dj29mZF9aWFdWWmeLn6eop6immnZkYmJeYXSWoqenoH5eVVJUWmJrdn+Ah5SZmJGIgnBmZ3WWpauro5BpXltZWltaWV1lepmmqaaeknlpY2Zyi5meo6emoZWAcmRdWlphfZufnJeUko17bmVicJimra6tq6ecjIFzZ2BcXmVuip6kn5aSkZKMe29ufZijqaqqqqefh2RaW2R3mKKkoJZ6bGtqamhkYmiIprK0saqcjYWGfW5nYmNugIqMkpWVlYdrYF1gd5ykpqalop6Uem1qam+CmaKlpJuDbmVfWVZVWGCEoaqtqqWcl5ufmXdiXmRzfYSQk5B7a2VgYGJmcoeUnJyUjo6Qj3xlXmN+n6uvq6GHZV5eXFVRUVZgdZOfpaaknY97dHZ4eXRveIaHgnVxcmxlXlxfZnOJjYRzb3BsZV9bXm6Tn6aqqaaflHZhV1JPUFJXYH6ZmpeSj4l5dnZ2dn6GfHV4hJGYlHdjXV9qhpeVhGtiXl9lamVeXWFvkaSusbCso4xoXFZTU1ZbYmt0e4eUlYVuamhqcoWOgW90h4yJfHV0eoaKjoyGdm9xaV5YWFlYV1lji6Orra+vrKSQaFpWWmFpZmdwgpWcmIhtZmp3iY6Jd2plaX+VmpqWjY2SmqKmoZN3Z2BbV1RTVVpgaX2eqa+ysKeWcGBdYmxwbnmHiIiJi5CUj4V3aWRlbHl0amp1goWOlp6lp6iqp6GZimtfWFVWWFlcX2eLpK2vrKKSeHBrampscnR3hJigoZ6Wgm5uc3lwZWBhY2FfX2RykKClpaOlqqunmnRhWltcW1lXXWZwip2kpqaik2xeW1xhb4mVmJeWlZugn5yYi3BmZGZoZFtVVlxqgpaen6Glqqypno50aGRkZ2RdWFpki6KqqqKSb2NiZWRjZGyEl52amJykqaqnn49/fn5xZF1ZVlhhc4+dpKSioqWoq6igimxnaWtucXF7kp6kpqWflYNoXFdYY3eFhYmNkpiiqq2qpqKYin13bmNbVlVaaHl9goeUn6Wno5mEa2l7hXFmZmx9lJ6ipKShmX9mXVpaWVxjbHF0dXmOoauuq6OXiYKIi3hnW1VVWmZ7j5KPj42Iho+WjmtgX2NueoOGhpKfpqeln491ZVxZWFhbX2BhZGyAlp6io6GgoJ+XfWhhYWViYGJpdouRkI+Ng3V0b2dgYGFjZGp8j5aaoKSmp6SYdmFbWlxgYV9dXF5kdZCboqajmouBiYuCdGljYmyLmJualpWUkH9zbWlkYmFhZWp0f4yXoqqtraeZi4mNi3dnX1pcZnFyb3OJmaCkopqRgnV0dHuAf3V4kJ+lpJ6Wj4KKkoBjW1laX2ZxcW94k5+jp6ekoJqRhHV2d3FnYWFkcH2Fj5aZlpCAbWVnbnR0d3d4hZaho6KjpJ+SgXBlYGNpaWNgX2JuiZeanJ+enJ6dmZSGbGVob29vdHd8ipeZkHhqZGVqb2lhX2FrfpOdoqGdm5mWkYZ4b2liXmBoZmBdYGd2j5aXmJmWj4mCbmVndoF8gH+GjI6SlpaPdmVfW1pdY2lsbnOAlJ+ioZyXlZGGiI+MemxmYVxdY2t1foOKkpOPhXp4eHl7d29weIaRmp+gnpqVim9kYWBhZGVmaneJioeOmJuanJ2cm5mWkH1wamxwbGtzgYODhIeMjpGMdmpmZGdzj5mYmJyhpKKfmIVvZmNkaXF0b2VhYWZ0i5WYlpKRlJGRkZGPhHl2b2ppcX6MkpSWkYh5bWNgYmVpc4iUmZyenp6dnJmVkIZ+fXp1cGxpaGt4g4uNjoyJio6UnKCeln9saWxyiZSXlpeampB1aGNgX2BkcH6AfX19hpKdo5+Yj4Z3eIB/d3Z3cGlmZmdqcXZ8hoyPlJSPeW5samptfIyXn5+Zj4l9cGdlZmNhY2dnZWh3ipGRlJKNiIJ8eoeWm5WGbWJdXmRzh4V8gYV8eoGCdGpoaWdqe4+RkZibm5qcmIlyZ2RiY2Vrb3J2e4OAfHV3gouSmJydm5V8aGdub2xvgpCOiYJ5dHR5fndvaGRiZGtzhZiipaSgl4VycXBub3SCh4d2ZWBod4OLj5CPkpaYl5iUh3dydH2QmJeQhH+GkJmdlYFsZF9cXmZ3kp6joZuXlIqBipCRkZOOd2xqam5zdnV5goqIhYOGjJKUjH5zcnFyeXqEkpqfnZmYi3BmZGJdX2dzgY2OhIGLlJSSkpGRjYiBhoyGdGpobXyNinFpa3WIk5qZimxkZGRlcImXnKChmY2Nkop4dG9qZmNhYWt7jI6Gfn+Mj4yGiouJi46SiXt7eXBvc3N2iZqfmY5+bmVhYWRqdYaMkZaYmJeYmpuZk4JuZWJlbnZ/f36Ijo6LhnJrboqanJmQgHFsbG1zh5OUmZuWi32Ad25oaGloaWlocIeXm5uYlJecmotuZmZpcH2Jj5COfXBraW57kZqYkop7c25tcoGMkpaTkpWZnJyYjYSEfmxgXmNven+IkJidoJ6XinVuc4SLjo6JgYCCfXqBhoWGiYZ8fYF7b250eXlxcHeGkJecnJiYmJSHcmdgXmFmbnqJjpCQi4R8fH6Hi4V2cHFxcnqKj4uJgXZwbnaFiXlxcXFwamViZXCDkZWWmZ6fnJWDbGRkaXF1eHd0dHuGiIiNjYZ8dXBwc3R1f4+WmJODdXiHj42Li4yNjH9vaGNhY2l4kJeampualY+MiYSDfXVxcnN2e4mWmZiSgnNxdnh2cnF4hpCUkoyBen6GjZCTlpiWjX5uYl9gZW52fX6DgoGGkpmWi3lwamprcXN0e4yVlYx8dHJxbWlpa3B2dnV7fnZxcHN8ipKXmJSJfHt7dG1raWZnbG9wf5CWl5OGdnBzdG1qbHWDipCUl5OIfHZzb3F2dXFxcnFra295goGGi4mCg4mVmpiRfXBsamhqb3eAiZCTko6KhnZtaGhsc3+LkZKQjYuNi4qLiIeGfXFra3F7fn18eXRwcXSBjpabmZOLfnl1cm1pa3WGkZWVkol9cm5tbW9xdHh9gIKHio6Ul5mVjHpvcHiKkI2CdG9xd3t0cXSAi5GWl5eVi3dvb3B1g46Sk5STj4iFg396eXVuaGZqdomQkI+OjouFfoCEhYeHh4V/fXp2cW1sb3R4gpCUjHx4dnFwcXN0dHV7hY6RkJCQj4p8bWVkZmx3hIR9e4CGiIiGg4GCiJGUk5CNg3l3en6BiIaBfoKFhIWGiYaAfHZwbG5+k5uenZqWkIqBfnp2dnZ4f4WJiYN/enmAi4uKj5GLg4KEhYmLjY6HenNxd4OKjIqKiIR1Z2NjaHCAi46Qk5STjYF2cXJ1fIKAfHZ0cnJ0dnqCgXt1dHZ4eX2FiI6OiYB3dXiFjY6PkZGNhnt2cGxra3B7iZCTk4+KiIqOioWEh4eCf3x8gYmQkYt+dnV3gIWDfoKLkI6Ge3yDh4iNkJCSlJWUkYl+dXBvcnV5e3uAho2RkZCOh316f4WFhIWKjo6IgHp5dnl8fH6Af3l1dnl6eXZzc3mCiYuHg4OHi4yHem9raWptbG1yfYqOh3lwbGxyeHl6enuCg4B8enp3d36FhH14d3d0cnJ0eHRyd3x7dnV8ho6TlZSMf3RvbW1tcXqFiomDf3hycHBydn2Fh4J9e36Eh4aBgomNjod7dHR5goN8eXd2dnRwbnF+jZSWlZCGgIB/eXZ2foeNjo6MiX91dX+GhYOAgH+DhYeFg4eOk5OPioaFiY6QkIyFgHx3dHN2eX2IjI6Qk5KNhH1+g4eFfoCGjI+Oi4V6eH2Bf3p2c3Z8fn5+gYKChIOCg4aLkJGOiYV/e3p4eHZ0dXd7hImJiIWEhYeIgnp1dX2Jjo2LiImKioV6c3J3f4WGhH12dHN1en6DiYqJh4aIiod9d3l+gn92cXBydnyEhH59gYN8c25tcHV6hIuNjIV9eHd2eH+Gh4F7eHZwbW50fH5+foCDg4aHf3t/io6LgnZzdXd6fH6Dh4qMiX1ybm9yd4CEhoiGgn99foGGiIiFhYiFfHNwcXV7fXt4eXx9fH2BgYWJi4mCfXh0dHR9hoqMiISAfnt5e3l2dXqAgn16e4CIiIaDhYqNj4uBeHqBhIJ9enh3en6Af3+CiIyNiYF8fHt+hYmLi4mGh4iMjoyFfnt+gH98eXp9goiIhoSFiYiGiIqLi4uIg358enl6e32ChomFfHh4foKAgHx8fH6DgX18gouOi4aBf359eXRyc3d8fn98d3R2e4GChomJhX99fnl1dXmBhYaGgXp1dHqBhH96eHp+fHh1dHmBiYyKiYqJh354eX6DhYJ/fHl4eXp7fICHjIqGfnp7foGBgYKEhoiEfn2Ag4WCfn+BgXx2c3N1eX2DiImFgYGEhYSGhoN+e3x+fHl3dnmAhoiFfnh4fYOCfXl6foSEgoGAgIGGiYiFg4OAend3eHh7fnx6en2CgoOEh4eHhoR/fHp6fX9/gICAgYKAfX1/gH58fX5+fX1+fH2BhomKi4qEf36AhISDgHt2d3t+fn1+gYWJjoyGf3x/g4WFg4GChomIhoWEhISFhoaDfXp6e3t9goWGhoSEhYaHiIWFhoaEgn96d3h7foCDhoaEgoGBgX9+foCBgYGDgX9/gYWGh4eFgn16eXh6fH2Af3x6fYKFg4F/goWIiIWAe3l7fn99enp9goOBgH59fH2AgYB9enl7fX+EiIiGg4OCgX99fX19fHx9fHp5fH5+f4OFhYOBgoGAgH99fHx+f3+Afn19goWFg4F9enh3eXt8gIOFg4KEhoaEgX59fYCCgXt3dnh7f4F/fn2BgoKBgoB9fYGDgn98enp7gIaIh4SCgoF/fnx5eXyAg4OBgYOEhYWEhIWHhoJ/fn9+f359f4GEhYOAf36Ag4WFhIB+fn18fH+ChYaGh4aFhYOAfHt7fX+AgH59foCDhIWGhIOCg4OCgH59foGDhIN/fH2AhIaEgX59gIGAfHp6e32AgoOEhISDgoB/f35+fHp5enx+fn5+gYKCgoB9e3x/gYB/fn18fHt9foCBgICAgIB/f317enp7fX5+foCBgYKFhoWDgX58e319fHx9gIOEg4B9e32ChIOBfn1+gIF/fXx+gYOEg4KBgIB/f35/gH99e3t7fX+Bg4SFhYWDgX18fH5/gIGAgYGAgH+BgoKBgYCBgYB/fXx9f4GCg4KCgoGAgIGCg4SCfnx7fHx9fX6Ag4aHhYF+foCCgoB+fn+BgoKAf3+BgoODgoGAfn5+f4GBgYCAgIGBgYGCg4WFhIKAf319fX19foCBgoGBgYKCgYB/fn6AgH9+fn+AgYKCgYCAf359fn+AgH9+fHx9f39/f4CBg4ODgX9+f4CAfn19fX1/gYGBgICBgYCBgH58fX5/gYKCgYCAgICAgICAgYKBgH5+fn9+f4CBgYKBgYGBgYODgYB/f4B/f35+f4KDhISDgYB/f35+f4GCgoGAgICBgYGBgYKCg4KAf39/f4CAgICAgICAgYGBgYGBgoKBf319fX+BgoKCgYGBgIB/fn+AgICAf3+AgICAgICBgYGAgICAgICAf39/gIB/f35/gIGBgoGAgIB/fn5/f4CAgICAgYGBgIB/f39/f39/f39/gICAgICAgICBgYGBgICAgYGAf35/gIGBgYGAgIGBgYCAgICAgICAgIGBgYGBgYGBgYCAgICBgICAgICAgICAgICBgYGBgYGAgIB/gICAgYCAgICBgYGBgICAgIB/f3+AgICAgYGBgYCAgICAgICAgICAgIB/f39/gICAgICAgICAgIB/f39/f4CAgICAgICAgICAf39/f39/gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICBgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA'],
  };
  const open8 = {};
  /* put a recording into o, at speed rate, turned to the sample rate R */
  function clip(o, R, name, rate = 1) {
    const [r, text] = CLIPS[name], c = open8[name] || (open8[name] = Float32Array.from(atob(text), q => { const y = (q.charCodeAt(0) - 128) / 127; return Math.sign(y) * (256 ** Math.abs(y) - 1) / 255; }));
    const step = r * rate / R, W = 12, g = Math.min(1, 1 / step);
    for (let i = 0; i < o.length; i++) { const x = i * step, j = Math.floor(x); if (j - W > c.length) break; let s = 0; for (let m = Math.max(0, j - W + 1); m <= Math.min(c.length - 1, j + W); m++) { const u = (x - m) * g, z = (x - m) / (W + 1); s += c[m] * (Math.abs(u) < 1e-9 ? 1 : Math.sin(Math.PI * u) / (Math.PI * u)) * (0.5 + 0.5 * Math.cos(Math.PI * z)); } o[i] += s * g; }
  }
  /* the ball's slap alone: the first few hundredths of a second of that recording, before the air inside the ball starts to ring. d: time to fade to a third, hz: how dull */
  const squish = (o, R, n, { at = 0, len, f, q = 7, a = 1, rate }) => { const i0 = Math.round(at * R), N = Math.round(len * R), b = [[0, 0, 1], [0, 0, 2.35]], y = new Float32Array(N); let wait = 0, e = 0, m = 0;
    for (let i = 0; i < N; i++) { const u = i / N, w = u < 0.5 ? u * 2 : u * 2 - 1, c = f[u < 0.5 ? 0 : 1] * (f[u < 0.5 ? 1 : 2] / f[u < 0.5 ? 0 : 1]) ** w; if (--wait <= 0) { e = 0.45 + 0.55 * Math.abs(n()); wait = R / (rate[0] + (rate[1] - rate[0]) * u) * (0.35 + 1.3 * Math.abs(n())); } e *= 1 - 1 / (0.0016 * R); const s = e * (0.6 + 0.4 * n()) + 0.09 * n(); let v = 0;
      for (const z of b) { const g = 2 * Math.sin(Math.PI * Math.min(0.16, c * z[2] / R)), h = s - z[0] - z[1] / q; z[1] += g * h; z[0] += g * z[1]; v += z[1] * (z[2] > 1 ? 0.45 : 1); } y[i] = v * Math.min(1, i / (0.006 * R)) * Math.sin(Math.PI * Math.min(1, 0.32 + 0.68 * u)) ** 0.8; m = Math.max(m, Math.abs(y[i])); }
    for (let i = 0; i < N && i0 + i < o.length; i++) o[i0 + i] += a * y[i] / (m || 1); };
  const slap = (o, R, a, d, hz) => { const x = new Float32Array(Math.min(o.length, Math.round(8 * d * R))), z = Math.exp(-1 / (d * R)); let e = 1; clip(x, R, 'floor'); for (let i = 0; i < x.length; i++) { x[i] *= e; e *= z; } dull(x, R, hz); dull(x, R, hz); let m = 0; for (const v of x) m = Math.max(m, Math.abs(v)); for (let i = 0; i < x.length; i++) o[i] += a * x[i] / m; };
  /* noise with everything under hz taken out, twice over */
  const airy = (o, R, hz) => { const k = Math.exp(-TAU * hz / R); for (let j = 0; j < 2; j++) { let p = 0, y = 0; for (let i = 0; i < o.length; i++) { y = k * (y + o[i] - p); p = o[i]; o[i] = y; } } };
  /* a gentler hit is a little duller */
  const dull = (o, R, hz) => { let y = 0; const m = 1 - Math.exp(-TAU * hz / R); for (let i = 0; i < o.length; i++) { y += m * (o[i] - y); o[i] = y; } };

  /* beats of an engine: f a second, on a steady count so that the loop closes. Each is moved a little and has its own size */
  const beats = (o, R, f, loose, n, one) => { const z = Math.ceil(o.length / R * f); for (let i = 0; i < z; i++) one(Math.max(0, (i + loose * n()) / f), 1 + 1.6 * loose * n()); };
  /* a bubble: a short note that slides up as it breaks */
  const blub = (o, R, at, f, a, d) => tone(o, R, { at, f, f1: f * 1.7, g: d * 2.5, up: d * 0.4, d, a });
  /* let a steady noise rise and fall at random, by the share w, about hz times a second */
  const swell = (o, R, w, hz, n) => { let u = 0, v = 0; const m = 1 - Math.exp(-TAU * hz / R), z = Math.sqrt(R / hz / 2); for (let i = 0; i < o.length; i++) { u += m * (n() - u); v += m * (u - v); o[i] *= 1 + w * Math.max(-1.4, Math.min(1.4, v * z)); } };

  /* ---- the sounds. s: length in seconds, top: peak at full strength, soft: share of that at k = 0.
     hit: how far into the sound its moment comes, when that isn't the very start */
  const BANK = {
    /* a recording: a jet passing over, with its whine */
    jet: { s: 2.25, top: 0.18, file: 1, loop: 1, make(o, R, k) { take(o, 'jet'); } },
    /* a real F-16, idling on the ground, so with no Doppler shift of its own. Play it at the rate that reaches the listener. f16up is the same two octaves up, for rates above 4: hold('f16up', level, rate / 4).
       aircraftboom: a real sonic boom from a jet fighter, two jumps a fifth of a second apart and the roar after them */
    f16: { s: 4, top: 0.38, file: 1, loop: 1, make(o) { take(o, 'f16'); } },
    f16up: { s: 1, top: 0.38, file: 1, of: 'f16', loop: 1, make(o, R) { const a = make('f16', R), n = a.length; for (let i = 0; i < o.length; i++) { let v = 0; for (let j = -4; j <= 4; j++) v += a[(4 * i + j + n) % n] * (5 - Math.abs(j)); o[i] = v / 25; } } },
    aircraftboom: { s: 3.2, top: 0.5, one: 1, soft: 1, file: 1, make(o) { take(o, 'aircraftboom'); } },
    /* a recording: one wave coming in and running up the beach */
    roller: { s: 4.55, top: 0.34, file: 1, soft: 0.5, one: 1, raw: 1, make(o, R, k) { take(o, 'roller'); } },
    /* a recording: something heavy dropped into water */
    splash: { s: 1.45, top: 0.36, file: 1, soft: 0.45, one: 1, make(o, R, k) { take(o, 'splash'); } },
    /* a recording: a drop falling into water */
    plop: { s: 0.5, top: 0.32, file: 1, soft: 0.4, one: 1, make(o, R, k) { take(o, 'plop'); } },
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
    /* a basketball shot leaving the hand: the arm and wrist brushing the air, highest at the snap of the wrist, then four fingertips sliding off the pebbled leather, one just after another. Air and skin only: no knock, no note */
    release: { s: 0.42, hit: 0.17, top: 0.15, soft: 0.6, make(o, R, k, n) {
      let l1 = 0, b1 = 0, l2 = 0, b2 = 0, u = 0; const H = 0.155, m = 1 - Math.exp(-TAU * 14 / R);
      for (let i = 0; i < o.length; i++) {
        const t = i / R, z = t / H, e = z < 1 ? z ** 2.4 * (1.7 - 0.7 * z) : Math.exp(-(((t - H) / 0.075) ** 1.35)), hz = z < 1 ? 320 + (520 + 380 * k) * z ** 2 : 380 + (460 + 380 * k) * Math.exp(-(t - H) / 0.07), c = 2 * Math.sin(Math.PI * hz / R);
        u += m * (n() - u); const x = n(); l1 += c * b1; b1 += c * (x - l1 - 1.1 * b1); l2 += c * b2; b2 += c * (b1 - l2 - 1.1 * b2); o[i] = b2 * e * (1 + 9 * u);
      }
      let p = 0; for (const v of o) p = Math.max(p, Math.abs(v)); for (let i = 0; i < o.length; i++) o[i] *= 0.62 / p;
      each([[-0.012, 0.5], [-0.004, 0.75], [0.003, 0.9], [0.011, 0.6]], ([at, a]) => hiss(o, R, { at: 0.166 + at, lo: 900, hi: 2900 + 900 * k, up: 0.006, d: 0.0075, a: 0.42 * a }, n));
      hiss(o, R, { at: 0.158, lo: 1300, hi: 4200, up: 0.014, d: 0.022, a: 0.16 }, n); airy(o, R, 230); } },
    /* a basketball on a gym floor: a real recording. v turns every second one down a shade, so that a row of bounces doesn't sound like a machine */
    bounce: { s: 0.28, hit: 0.0015, top: 0.46, soft: 0.03, pow: 1.6, make(o, R, k, n, v) { clip(o, R, 'floor', v ? 0.97 : 1); if (k < 1) dull(o, R, 5000); } },
    /* the ball on the rim: a short dull knock, mostly the ball, with a trace of the steel that is gone in a few hundredths of a second */
    rim: { s: 0.2, top: 0.34, soft: 0.2, make(o, R, k, n) {
      slap(o, R, 0.8, 0.006, 2600); hiss(o, R, { lo: 420, hi: 1500, up: 0.0006, d: 0.012, a: 1.5 }, n); hiss(o, R, { at: 0.026, lo: 500, hi: 1700, up: 0.002, d: 0.012, a: 0.4 }, n);
      notes(o, R, [[337, 0.013, 0.3], [548, 0.012, 0.22], [812, 0.01, 0.16]], n); } },
    /* the ball on the backboard: the ball's own slap, dulled, over the short dead thump of the board. Nothing in it rings, and it is over in about a tenth of a second */
    board: { s: 0.2, top: 0.42, soft: 0.15, make(o, R, k, n) {
      slap(o, R, 0.75, 0.007, 1500); hiss(o, R, { lo: 90, hi: 330, up: 0.0012, d: 0.02, a: 2.4 }, n); hiss(o, R, { lo: 200, hi: 700, up: 0.0008, d: 0.013, a: 1.2 }, n);
      notes(o, R, [[118, 0.02, 0.5], [173, 0.017, 0.4], [246, 0.013, 0.28]], n); } },
    /* nothing but net. A recording: a ball dropping through a basketball net */
    /* a dog startled into two barks */
    bark: { s: 0.86, hit: 0.002, top: 0.3, soft: 0.6, file: 1, one: 1, make(o, R, k) { take(o, 'bark'); } },
    swish: { s: 0.27, hit: 0.002, top: 0.26, soft: 0.65, file: 1, one: 1, make(o, R, k) { take(o, 'swish'); } },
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
    /* an arena's buzzer: a horn driven by the mains, whose diaphragm is struck 120 times a second. Each strike is dead before the next, so it rasps and doesn't ring. Then the gym answers */
    buzzer: { s: 1.7, one: 1, top: 0.17, soft: 1, make(o, R, k, n) { const long = 0.85, N = Math.round(0.02 * R), q = new Float32Array(N); each([[310, 0.0042, 0.7], [470, 0.0036, 1], [930, 0.0026, 1.05], [1720, 0.0018, 0.85], [2900, 0.0011, 0.55]], ([f, d, a]) => { for (let i = 0; i < N; i++) q[i] += a * Math.exp(-i / R / d) * Math.sin(TAU * f * i / R); }); for (let j = 0; j < long * 120; j++) { const t = Math.round(j * R / 120), e = Math.min(1, (j + 1) / 3) * (j % 2 ? 0.8 : 1) * (1 + 0.05 * n()); for (let i = 0; i < N && t + i < o.length; i++) o[t + i] += e * q[i]; } warm(o, 0.9); airy(o, R, 90); gym(o, R, 0.22, 1.1); } },
    /* a small crowd clapping */
    claps: { s: 2.4, one: 1, top: 0.17, soft: 0.6, make(o, R, k, n) { for (let i = 0; i < 230; i++) { const u = Math.abs(n()), f = 900 + 1500 * Math.abs(n()); hiss(o, R, { at: 2.2 * u, lo: f * 0.6, hi: f * 1.5, d: 0.006, up: 0.0006, a: (0.35 + 0.65 * Math.abs(n())) * Math.min(1, u * 14) * Math.min(1, (1 - u) * 1.8) }, n); } } },
    /* a car meeting a wall: the first hard blow, always at its own speed */
    bang: { s: 0.6, top: 0.42, soft: 0.5, make(o, R, k, n) { tone(o, R, { f: 125, f1: 48, g: 0.05, d: 0.14, a: 1.1 }); tone(o, R, { f: 330, f1: 170, g: 0.03, d: 0.05, a: 0.5 }); hiss(o, R, { hi: 3600 + 1800 * k, hi1: 500, g: 0.06, d: 0.07, a: 1.4 }, n); warm(o, 1.1); } },
    /* then the sheet metal folding, one crease after another, with bits of glass at the end */
    crunch: { s: 1.15, top: 0.34, soft: 0.5, make(o, R, k, n) { hiss(o, R, { hi: 2600, hi1: 700, g: 0.3, d: 0.3, a: 0.8 }, n); for (let i = 0; i < 34; i++) { const u = Math.abs(n()), at = 0.82 * u ** 1.25, f = 260 + 1500 * Math.abs(n()); hiss(o, R, { at, lo: f * 0.6, hi: f * 2.4, d: 0.012 + 0.02 * Math.abs(n()), a: (0.5 + Math.abs(n())) * (1.15 - u) }, n); tone(o, R, { at, f, f1: f * 0.8, g: 0.03, d: 0.03, a: 0.28 * (1.1 - u) }); } for (let i = 0; i < 14; i++) tone(o, R, { at: 0.45 + 0.5 * Math.abs(n()), f: 2600 + 3000 * Math.abs(n()), d: 0.02, a: 0.07 }); warm(o, 0.9); } },
    /* a boot in snow, a recording: four steps in turn, one for each step he takes */
    snowstep: { s: 0.5, top: 0.15, soft: 0.6, file: 1, one: 1, turns: 4, of: 'snow-soft', make(o, R, k, n, v) { slot(o, 'snow-soft', v, 0.6); } },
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
    /* something heavy coming to rest: dull, with nothing in it that rings */
    clunk: { s: 0.4, top: 0.4, soft: 0.25, make(o, R, k, n) { tone(o, R, { f: 130, f1: 72, g: 0.02, d: 0.06, a: 1 }); each([[287, 0.022, 0.5], [463, 0.016, 0.35], [742, 0.01, 0.2]], ([f, d, a]) => tone(o, R, { f, d, a })); hiss(o, R, { hi: 1700, hi1: 400, d: 0.018, a: 1.1 }, n); } },
    /* a recording: a knock on wood. Something solid against a wooden stop, a floor or a bench */
    knock: { s: 0.5, top: 0.36, soft: 0.25, file: 1, make(o, R, k) { take(o, 'knock'); if (k < 1) dull(o, R, 3500); } },
    /* the elevator has arrived */
    ding: { s: 1.5, top: 0.1, soft: 0.8, make(o, R) { each([[1046.5, 0.38, 1], [2093, 0.22, 0.28], [3140, 0.1, 0.1]], ([f, d, a]) => tone(o, R, { f, d, a, up: 0.002 })); } },
    /* a parachute as it fills: a whump, then a few flaps. The cloth streaming out before it is a lasting sound, below */
    canopy: { s: 1.1, top: 0.34, soft: 0.6, make(o, R, k, n) { tone(o, R, { f: 165, f1: 58, g: 0.04, up: 0.002, d: 0.11, a: 1 }); hiss(o, R, { hi: 1700, hi1: 400, d: 0.09, a: 1.2 }, n); for (let i = 0; i < 5; i++) hiss(o, R, { at: 0.2 + 0.13 * i, lo: 200, hi: 1300, up: 0.012, d: 0.025, a: 0.4 / (1 + 0.5 * i) }, n); } },
    /* a car leaving the road */
    gravel: { s: 0.9, top: 0.26, soft: 0.6, make(o, R, k, n) { hiss(o, R, { hi: 1500, hi1: 250, g: 0.05, up: 0.002, d: 0.2, a: 0.9 }, n); for (let i = 0; i < 70; i++) { const u = Math.abs(n()); hiss(o, R, { at: 0.75 * u, lo: 500, hi: 1500 + 2500 * Math.abs(n()), d: 0.006, a: (0.3 + 0.7 * Math.abs(n())) * (1.1 - u) }, n); } } },
    /* one count of a radiation detector */
    tick: { s: 0.04, top: 0.22, soft: 0.6, make(o, R, k, n) { hiss(o, R, { lo: 700, hi: 5000, d: 0.0018, a: 1.4 }, n); tone(o, R, { f: 1750, d: 0.0035, a: 0.6, up: 0.0003 }); } },
    /* a small magnet landing on a wooden bench: the same knock, small and quick when it is played fast */
    tink: { s: 0.5, top: 0.3, soft: 0.25, file: 1, of: 'knock', make(o, R, k) { take(o, 'knock'); } },
    /* a recording: a switch clicking over */
    toggle: { s: 0.2, top: 0.26, soft: 0.6, file: 1, of: 'click', make(o, R, k) { take(o, 'click'); if (k < 1) dull(o, R, 6000); } },
    /* a ball meeting a padded wall: the start of the real bounce, dulled */
    pad: { s: 0.25, top: 0.34, soft: 0.2, make(o, R, k, n) { slap(o, R, 1, 0.022, 900); } },
    /* a paintball bursting on a wall: a dull slap, then the start of a real splash */
    splat: { s: 0.22, top: 0.3, soft: 0.6, file: 1, of: 'splash', make(o, R, k, n) { take(o, 'splash'); const z = Math.exp(-1 / (0.035 * R)); let e = 1, m = 0; for (let i = 0; i < o.length; i++) { o[i] *= e; e *= z; m = Math.max(m, Math.abs(o[i])); } for (let i = 0; i < o.length; i++) o[i] *= 0.6 / m; slap(o, R, 0.8, 0.012, 2600); } },

    /* somebody landing in a tub of thick gravy. squish: wet clicks at an uneven pace, rung through two bands whose pitch slides over f, as when something soft is squeezed and pulled out again. A deep, gloopy landing, then slow, fat bubbles */
    gravy: { s: 1.6, top: 0.46, soft: 0.8, one: 1, make(o, R, k, n) {
      slap(o, R, 0.3, 0.05, 420); tone(o, R, { f: 95, f1: 230, g: 0.16, d: 0.12, up: 0.012, a: 0.95 }); tone(o, R, { at: 0.02, f: 190, f1: 440, g: 0.15, d: 0.08, up: 0.012, a: 0.4 });
      squish(o, R, n, { at: 0, len: 0.62, f: [430, 170, 360], q: 5, a: 0.8, rate: [90, 26] });
      for (const [at, f, d, a] of [[0.4, 170, 0.075, 0.6], [0.63, 240, 0.05, 0.42], [0.78, 140, 0.085, 0.5], [1.07, 205, 0.06, 0.34], [1.27, 290, 0.04, 0.2]]) { tone(o, R, { at, f, f1: f * 2.3, g: d * 1.3, d, up: 0.008, a }); tone(o, R, { at: at + 0.004, f: f * 2.1, f1: f * 4.6, g: d * 1.3, d: d * 0.6, up: 0.006, a: a * 0.35 }); squish(o, R, n, { at: at + d * 0.7, len: 0.1, f: [f * 2, f * 1.6, f * 2.6], q: 5, a: a * 0.35, rate: [60, 40] }); } warm(o, 1.9);
    } },

    /* a recording: strong wind */
    wind: { s: 4.1, top: 0.19, file: 1, loop: 1, make(o, R, k) { take(o, 'wind'); } },
    /* parachute cloth streaming out */
    cloth: { s: 1.2, top: 0.17, loop: 1, make(o, R, k, n) { hiss(o, R, { lo: 700, hi: 3800, d: 99, a: 0.45 }, n); for (let i = 0; i < 26; i++) hiss(o, R, { at: 0.046 * i, lo: 500, hi: 3000, d: 0.012, a: 0.4 + 0.2 * n() }, n); } },
    /* a recording: a train rolling, heard from inside */
    roll: { s: 4.04, top: 0.24, file: 1, loop: 1, make(o, R, k) { take(o, 'roll'); } },
    /* recordings: a shopping cart pushed over tiles, on top of skateboard wheels on concrete. wheels is one cart going slowly; rattle is the same recording, denser. Use them through Sfx.wheels */
    wheels: { s: 6, top: 0.2, file: 1, loop: 1, make(o, R, k) { take(o, 'wheels'); } },
    rattle: { s: 6, top: 0.24, file: 1, loop: 1, make(o, R, k) { take(o, 'rattle'); } },
    /* a recording: a rocket leaving, fading as it goes */
    rocket: { s: 3.2, top: 0.24, soft: 0.6, file: 1, one: 1, make(o, R, k) { take(o, 'rocket'); } },
    /* a recording: steam let out of a valve */
    steam: { s: 0.85, top: 0.1, file: 1, loop: 1, make(o, R, k) { take(o, 'steam'); } },
    /* one squeeze of an oil sprayer: a quarter of a second of that recording */
    spray: { s: 0.4, top: 0.13, soft: 0.6, file: 1, of: 'steam', make(o, R, k) { take(o, 'steam'); for (let i = 0; i < o.length; i++) { const t = i / R; o[i] *= Math.min(1, t / 0.02) * (t < 0.14 ? 1 : Math.exp(-(t - 0.14) / 0.05)); } } },
    /* a recording: one push of a skate on ice */
    /* mitts pushing on a jacket: short, soft and dull */
    shove: { s: 0.3, top: 0.2, soft: 0.5, make(o, R, k, n) { slap(o, R, 1, 0.026, 700); hiss(o, R, { lo: 500, hi: 2200, up: 0.004, d: 0.03, a: 0.3 }, n); } },
    /* a recording: one crisp stroke of a skate on ice */
    bite: { s: 0.48, top: 0.24, soft: 0.45, file: 1, one: 1, make(o, R, k) { take(o, 'bite'); } },
    /* the same recording: blades scraping along dry ice */
    blades: { s: 4.03, top: 0.15, file: 1, loop: 1, make(o, R, k) { take(o, 'blades'); } },
    /* a recording: one slide of a rubber sole on a wood floor. socks: the same slide, dulled to cloth */
    scuff: { s: 0.56, top: 0.32, soft: 0.3, file: 1, one: 1, make(o, R, k) { take(o, 'scuff'); } },
    socks: { s: 0.56, top: 0.16, soft: 0.3, file: 1, one: 1, of: 'scuff', make(o, R, k) { take(o, 'scuff'); dull(o, R, 1500); } },
    /* recordings: two cracks of lightning close by, each with its own short thunder */
    bolt1: { s: 2, top: 0.27, soft: 0.6, file: 1, one: 1, make(o, R, k) { take(o, 'bolt1'); } },
    bolt2: { s: 2, top: 0.27, soft: 0.6, file: 1, one: 1, make(o, R, k) { take(o, 'bolt2'); } },
    /* a recording: a long slurp of hot coffee, then a swallow */
    sip: { s: 1.49, top: 0.24, soft: 0.6, hit: 0.2, file: 1, one: 1, make(o, R, k) { take(o, 'sip'); } },
    /* a wooden box dragged over a wooden floor: strokes of a wood plane, slowed and laid over one another, heard through a hollow box that catches and slips */
    drag: { s: 4.2, top: 0.36, file: 1, loop: 1, make(o, R, k) { take(o, 'drag'); } },
    /* the same on asphalt with a rubber sole: it judders, over grit */
    rubber: { s: 4.2, top: 0.42, file: 1, loop: 1, make(o, R, k) { take(o, 'rubber'); } },
    /* something heavy gliding on ice: low, smooth and quiet */
    glide: { s: 4.2, top: 0.26, file: 1, loop: 1, make(o, R, k) { take(o, 'glide'); } },
    /* a granite curling stone on pebbled ice: a low hollow roar with the grain of the pebbles in it */
    stone: { s: 4.2, top: 0.36, file: 1, loop: 1, make(o, R, k) { take(o, 'stone'); } },
    /* two brooms scrubbing the ice, four or five strokes there and back a second */
    sweep: { s: 4.2, top: 0.32, file: 1, loop: 1, make(o, R, k) { take(o, 'sweep'); } },
    /* the old name, for a page that still uses it */
    scrape: { s: 4.2, top: 0.36, file: 1, loop: 1, of: 'drag', make(o, R, k) { take(o, 'drag'); } },
    /* tires close to their limit, or past it */
    tires: { s: 2, top: 0.2, loop: 1, make(o, R, k, n) { squeal(o, R, { f: 790, w: 0.02, a: 0.5 }, n); squeal(o, R, { f: 1010, w: 0.025, a: 0.32 }, n); hiss(o, R, { lo: 300, hi: 1600, d: 99, a: 0.35 }, n); } },
    /* emergency brakes: steel on steel */
    brakes: { s: 2, top: 0.2, loop: 1, make(o, R, k, n) { squeal(o, R, { f: 1240, w: 0.012, a: 0.32 }, n); squeal(o, R, { f: 1730, w: 0.012, a: 0.2 }, n); hiss(o, R, { lo: 200, hi: 2200, d: 99, a: 0.75 }, n); } },
    motor: { s: 1, top: 0.17, loop: 1, hum: [[60, 0.5], [120, 1], [180, 0.35], [240, 0.6], [360, 0.45], [480, 0.3], [720, 0.2]], make(o, R, k, n) { hiss(o, R, { lo: 200, hi: 900, d: 99, a: 0.18 }, n); } },
    /* a recording: a small propeller plane */
    plane: { s: 1.85, top: 0.2, file: 1, loop: 1, make(o, R, k) { take(o, 'plane'); } },
    /* a recording: a motorboat's engine */
    boat: { s: 1.29, top: 0.27, file: 1, loop: 1, make(o, R, k) { take(o, 'boat'); } },
    /* a recording: water running along a hull or a shore */
    wash: { s: 4.3, top: 0.2, file: 1, loop: 1, make(o, R, k) { take(o, 'wash'); } },
    /* a recording: the sea */
    swash: { s: 3.25, top: 0.2, file: 1, loop: 1, make(o, R, k) { take(o, 'swash'); } },
    /* a recording: a diesel engine, with its clatter */
    bus: { s: 4.3, top: 0.23, file: 1, loop: 1, make(o, R, k) { take(o, 'bus'); } },
    /* a recording: one car, at its tailpipe and under its hood */
    car: { s: 4.3, top: 0.2, file: 1, loop: 1, make(o, R, k) { take(o, 'car'); } },
    /* water warming: only the soft hiss that a kettle makes before it boils */
    simmer: { s: 3, top: 0.11, loop: 1, make(o, R, k, n) { hiss(o, R, { lo: 900, hi: 3600, d: 99, a: 0.5 }, n); swell(o, R, 0.3, 3, n); } },
    /* a recording: water gurgling through a hole in a pier, for a full boil */
    boil: { s: 4.4, top: 0.26, file: 1, loop: 1, make(o, R, k) { take(o, 'boil'); } },
    /* a recording: a long roll of thunder, for the ground shaking */
    quake: { s: 2.65, top: 0.32, file: 1, loop: 1, make(o, R, k) { take(o, 'quake'); } },
    /* a pure tone, 400 Hz at rate 1 */
    pure: { s: 1, top: 0.15, loop: 1, make(o, R) { for (let i = 0; i < o.length; i++) o[i] = Math.sin(TAU * 400 * i / R); } },
  };
  /* ---- the recordings: small mp3 files in assets/sfx, fetched only on the pages that name them and only while Sound is on. Credits are in that folder.
     A lasting one is cut so that its end runs into its start, and its file has a little more of the same at both ends, so it doesn't matter where exactly the browser starts it.
     A hit starts at its first loud moment, wherever that is in the file */
  const TAKES = {}, HOME = (document.currentScript && document.currentScript.src || '../assets/sound.js').replace(/[^/]*$/, 'sfx/');
  const reel = n => BANK[n].of || n;
  function take(o, name) { const c = TAKES[name], q = BANK[name] || {}; let i = q.loop ? Math.round(0.2 * c.R) : c.at; for (let j = 0; j < o.length && i < c.d.length; j++, i++) o[j] = c.d[i]; if (q.loop) { const N = o.length, z = Math.round(0.02 * c.R); for (let j = 0; j < z; j++) { const u = j / z; o[j] = u * o[j] + (1 - u) * (c.d[Math.round(0.2 * c.R) + N + j] || 0); } } } /* packing the file leaves small differences between the two ends, so they are blended over the last step */
  /* one of several takes in a file, the first at its first loud moment and the others each gap seconds later */
  function slot(o, f, v, gap) { const c = TAKES[f], i = c.at + Math.round(v * gap * c.R); for (let j = 0; j < o.length && i + j < c.d.length; j++) o[j] = c.d[i + j]; }
  function fetchTake(name) {
    const f = reel(name); if (fetchTake[f]) return fetchTake[f];
    return fetchTake[f] = fetch(HOME + f + '.mp3?v=2').then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => ctx.decodeAudioData(b)).then(b => {
      const d = b.getChannelData(0), q = BANK[f]; let m = 0, at = 0; for (const v of d) m = Math.max(m, Math.abs(v)); if (q && q.raw) at = Math.round(0.12 * ctx.sampleRate); else { while (at < d.length && Math.abs(d[at]) < 0.1 * m) at++; at = Math.max(0, at - Math.round(0.001 * ctx.sampleRate)); }
      TAKES[f] = { d, R: ctx.sampleRate, at };
    }).catch(() => { setTimeout(() => { delete fetchTake[f]; }, 5000); }); /* no network: that sound stays silent, the page goes on */
  }
  const have = name => !BANK[name].file || !!TAKES[reel(name)];
  /* the samples of one sound: worked out, scaled to its peak, and faded to nothing at the end */
  function make(name, R, { k = 1, v = 0 } = {}) {
    const q = BANK[name], N = Math.round(q.s * R), x = q.loop && !q.file ? Math.round(0.25 * R) : 0; let o = new Float32Array(N + x); q.make(o, R, k, random(name.length * 7919 + name.charCodeAt(0) * 31 + v * 104729), v);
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
  const prepare = () => { const q = todo.shift(); if (!q || !ctx) return; if (have(q[0])) store(...q); else fetchTake(q[0]).then(() => { if (have(q[0])) { todo.push(q); if (todo.length === 1) spare(prepare); } }); if (todo.length) spare(prepare); };
  /* gentle versions of every sound first, so that nothing is worked out in the middle of the action */
  const use = (...names) => { if (document.querySelector('.panel h1, .panel .gt')) place(); else document.addEventListener('DOMContentLoaded', place); for (const v of [0, 1]) for (const k of [0.5, 1]) names.forEach(n => { if (BANK[n].loop || BANK[n].one ? !v && k === 1 : true) todo.push([n, k, v]); }); if (on) spare(open); };
  const store = (name, k, v) => { const id = name + '|' + k + '|' + v; if (!kept[id]) { const q = make(name, ctx.sampleRate, { k, v }), b = ctx.createBuffer(1, q.length, ctx.sampleRate); b.getChannelData(0).set(q); kept[id] = b; } return kept[id]; };
  /* a version that is ready beats the right one that isn't: working one out now would hold up both sound and picture */
  const pick = (name, k, v) => BANK[name].one ? store(name, 1, 0) : kept[name + '|' + k + '|' + v] || kept[name + '|' + k + '|' + (1 - v)] || kept[name + '|' + (1.5 - k) + '|' + v] || kept[name + '|' + (1.5 - k) + '|' + (1 - v)] || store(name, k, v);
  const fade = (e, s = 0.02) => { if (e.off) return; e.off = true; const t = ctx.currentTime; e.g.gain.cancelScheduledValues(t); e.g.gain.setTargetAtTime(0, t, s); try { e.o.stop(t + s * 7); } catch (q) {} };
  /* seconds from asking for a sound to hearing it, as the browser reports them, less the frame that the picture itself takes to show */
  const lag = () => ctx ? Math.max(0, Math.min(0.35, (ctx.baseLatency || 0) + (ctx.outputLatency || 0) - 0.016)) : 0;
  /* start a sound so that its moment comes wait seconds from now. When that is too soon, the part that would be late is left out */
  function fire(name, { k = 1, rate = 1, gain = 1 }, wait) {
    if (!have(name)) { fetchTake(name); return; }
    const q = BANK[name], now = ctx.currentTime, due = now + wait - (q.hit || 0) / rate, t = Math.max(now, due); let skip = (t - due) * rate; if (skip < 0.008) skip = 0; if (skip >= q.s) return; k = Math.max(0, Math.min(1, +k || 0));
    if (Math.abs(t - (last[name] ?? -9)) < 0.03 && name !== 'thud') return; last[name] = t;
    live = live.filter(e => !e.done && !e.off); const same = live.filter(e => e.name === name); if (same.length > 2) fade(same[0]); if (live.length >= MOST) fade(live[0]);
    const o = ctx.createBufferSource(), g = ctx.createGain(), a = gain * (q.soft + (1 - q.soft) * k ** (q.pow || 1)); play.n = (play.n || 0) + 1; o.buffer = q.turns ? store(name, 1, q.n = ((q.n ?? -1) + 1) % q.turns) : pick(name, k > 0.5 ? 1 : 0.5, play.n % 2); o.playbackRate.value = rate; if (skip) { g.gain.value = 0; g.gain.setTargetAtTime(a, t, 0.003); } else g.gain.value = a;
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
    level = Math.max(0, Math.min(1, +level || 0)); rate = Math.max(0.2, Math.min(4, +rate || 1)); if (!BANK[name] || !(level > 0.004) && !holds[name] || !wake()) return; if (!have(name)) { fetchTake(name); return; } let h = holds[name]; const t = ctx.currentTime, fresh = !h;
    if (!h) { const o = ctx.createBufferSource(), g = ctx.createGain(); o.buffer = store(name, 1, 0); o.loop = true; o.playbackRate.value = rate; g.gain.value = 0; o.connect(g).connect(out); o.start(t, ((play.n || 0) * 0.37 % 1) * o.buffer.duration); h = holds[name] = { o, g }; }
    h.n = frame; const v = h.g.gain; v.cancelScheduledValues(t); v.setTargetAtTime(level, t, fresh ? 0.01 : 0.03); v.setTargetAtTime(0, t + 0.13, 0.03); if (!fresh) h.o.playbackRate.setTargetAtTime(rate, t, 0.04);
  }
  /* once a frame: end the lasting sounds that nobody asked for any more, so that they stop with the picture, and forget events that are over */
  /* small hard wheels rolling at v metres a second: louder and with more rattle the faster they go, hardly any higher, silent at rest. Call it every frame, like hold, on a page that uses 'wheels' and 'rattle' */
  function wheels(v, gain = 1) { v = Math.abs(v); if (!(v > 0.04)) return; const u = Math.min(1, v / 4), a = gain * Math.min(1, (v - 0.04) / 0.3) * (0.42 + 0.58 * u), m = Math.PI / 2 * Math.min(1, u * 1.25), rate = 0.9 + 0.22 * u; hold('wheels', a * Math.cos(m), rate); hold('rattle', a * Math.sin(m), rate); }
  function tick() { frame++; for (const n in holds) if (frame - holds[n].n > 1) { fade(holds[n], 0.012); delete holds[n]; } for (const [id, e] of due) if (frame - e.n > 2) due.delete(id); requestAnimationFrame(tick); }
  function cut(s) { due.clear(); mark = null; if (!ctx) return; live.forEach(e => e.done || fade(e, s)); live = []; for (const n in holds) { fade(holds[n], s); delete holds[n]; } }

  /* ---- the button */
  const icon = v => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.6L12.5 19V5L7.6 9.5z" fill="currentColor"/>${v ? '<path d="M16 9a4.2 4.2 0 0 1 0 6M18.6 6.4a8 8 0 0 1 0 11.2"/>' : '<path d="M16.5 9.5l5 5M21.5 9.5l-5 5"/>'}</svg>`;
  const show = () => { if (button) { button.innerHTML = icon(on) + '<span>' + (on ? 'Sound on' : 'Turn sound on') + '</span>'; button.classList.toggle('on', on); } };
  function turn(v) { on = S.on = v; try { localStorage.setItem(KEY, v ? 'on' : 'off'); } catch (e) {} if (!v) { cut(0.006); if (ctx && ctx.state === 'running') setTimeout(() => !on && ctx.suspend(), 250); } show(); }
  function place() {
    const h = document.querySelector('.panel h1'), tabs = h ? null : document.querySelector('.panel .gt'); if (!h && !tabs || button || !AC) return;
    const css = document.createElement('style'); css.textContent = '.sfx-top{display:flex;align-items:center;justify-content:space-between;gap:12px}.sfx{flex:none;display:flex;align-items:center;gap:7px;min-height:40px;padding:0 12px 0 10px;border:2px solid var(--cy);border-radius:12px;background:var(--bg);color:var(--ink);cursor:pointer;font-weight:700;font-size:14px;white-space:nowrap}.sfx.on{background:var(--cy);border-color:var(--cy);color:#06121c}.sfx:hover{filter:brightness(.97)}.sfx:focus-visible{outline:3px solid var(--cy);outline-offset:2px}@media(pointer:coarse){.sfx{min-height:44px}}'; document.head.append(css);
    const box = document.createElement('div'); box.className = 'sfx-top'; if (h) h.before(box); else { box.style.cssText = 'justify-content:flex-end;margin:8px 0'; tabs.after(box); } button = document.createElement('button'); button.type = 'button'; button.className = 'sfx'; button.title = 'Turn the sound effects on or off'; box.append(...(h ? [h] : []), button); show();
    button.addEventListener('click', () => { turn(!on); if (on) { pressed = true; asked = -1e9; wake(); /* only the page's own sounds: a ball used to bounce here on every page */ } });
    /* a Lab prediction locks the controls while it runs, but the sound can always be turned off */
    if (window.MutationObserver) new MutationObserver(() => { if (button.disabled) button.disabled = false; }).observe(button, { attributes: true, attributeFilter: ['disabled'] });
  }
  /* browsers allow sound only after a real press */
  ['pointerdown', 'pointerup', 'keydown', 'click'].forEach(n => document.addEventListener(n, e => { if (!e.isTrusted) return; pressed = true; if (on && (!ctx || ctx.state !== 'running')) { asked = -1e9; wake(); } }, true));
  document.addEventListener('visibilitychange', () => { if (!ctx) return; if (document.hidden) { cut(); ctx.suspend(); } else if (on) { asked = -1e9; wake(); } }); addEventListener('pagehide', () => cut());
  const S = { play, soon, ready, wait, lag, hold, wheels, use, cut, make, bend, names: Object.keys(BANK), on, bank: BANK }; return S;
})();
