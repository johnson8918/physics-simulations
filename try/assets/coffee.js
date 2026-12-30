/* Coffee for the endings of the games, flat colours with a dark outline. Load after kit.js and ink.js. It only draws, and nothing here moves by itself.
   WHAT IS IN IT
   Coffee.takeout(x, a, b, turn, s, o)   the paper cup with a sleeve and a lid, its middle at (a, b). s = 1 is 30 px high. o.open: without its lid, so that the coffee shows, or the bottom with o.full false
   Coffee.lid(x, a, b, turn, s)          that lid by itself
   Coffee.blob(x, a, b, r, t, o)         a ball of coffee with no weight to flatten it: it wobbles about a round shape. t: seconds, o: { amp: how much it wobbles (0.12), seed }
   Coffee.tongue(x, a, b, w, c, r, t)    coffee that is still leaving a cup: from an opening w wide at (a, b) up to a round end of radius r at c = [x, y]
   Coffee.drop(x, a, b, r)               a small drop, round
   Coffee.splat(x, a, b, r, u)           coffee that has hit something and spreads over it, u from 0 (still a ball) to 1
   Coffee.jet(x, p, v, g, u, o)          a stream in the air. p: where it leaves [x, y], v: its speed there [across, up] in px/s, g: px/s², u: seconds since it began. Every bit of it is thrown, so its shape is
                                         the path of a projectile. o: { w: its width, land: seconds of flight until it lands, off: seconds since it was turned off, thin: no outline inside }. Coffee.at(p, v, g, s) is a point of that path
   Coffee.crown(x, a, b, r, t)           the splashing where a stream lands
   Coffee.C                              the colours: dark, line, light, crema */
window.Coffee = (() => {
  const { TAU, clamp, mix } = Kit, { poly, line, box, oval, INK, soft, rand } = Ink, C = { dark: '#7a4526', line: '#3a1d0d', light: '#c08a5c', crema: '#d9a066' };
  const LID = '#3c2a20', lidAt = x => { box(x, -10.5, -2.3, 21, 4.6, 1.5, LID, INK, 1.5); box(x, -8, -5.3, 16, 3.4, 1.4, LID, INK, 1.3); };
  function lid(x, a, b, turn = 0, s = 1) { x.save(); x.translate(a, b); x.rotate(turn); x.scale(s, s); lidAt(x); x.restore(); }
  function takeout(x, a, b, turn, s = 1, o = {}) {
    x.save(); x.translate(a, b); x.rotate(turn); x.scale(s, s); poly(x, [[-9, -12], [9, -12], [6.6, 14], [-6.6, 14]], '#fdf8ee', INK, 1.7); poly(x, [[-8.3, -5], [8.3, -5], [7.1, 8], [-7.1, 8]], '#b8793f', INK, 1.2);
    if (o.open) { oval(x, 0, -12, 9.6, 2.9, '#fdf8ee', INK, 1.5); oval(x, 0, -11.7, 7.6, 1.9, o.full === false ? '#d9cdb4' : C.dark, C.line, 1); if (o.full === false) line(x, [[-5, -10.9], [0, -10.1, 5, -10.9]], C.dark, 1.3); } else { x.translate(0, -13.7); lidAt(x); } x.restore();
  }
  function drop(x, a, b, r) { oval(x, a, b, r, r, C.dark, C.line, Math.min(1.3, r * 0.5)); }
  /* a closed curve through points: each point pulls the line toward it, and the line passes halfway between two of them */
  const round = q => { const n = q.length, m = q.map((p, i) => { const s = q[(i + 1) % n]; return [(p[0] + s[0]) / 2, (p[1] + s[1]) / 2]; }); return [m[n - 1], ...q.map((p, i) => [...p, ...m[i]])]; }, ring = (a, b, r, f, n = 18) => round(Array.from({ length: n }, (_, i) => { const g = i * TAU / n, z = r * 1.02 * f(g); return [a + z * Math.cos(g), b + z * Math.sin(g)]; }));
  function blob(x, a, b, r, t, o = {}) {
    const m = o.amp === undefined ? 0.12 : o.amp, s = o.seed || 0, w = 26 / Math.sqrt(Math.max(1, r)); /* a small ball rings faster than a large one */
    poly(x, ring(a, b, r, g => 1 + m * Math.cos(2 * (g - s * 1.3)) * Math.cos(w * t + s) + m * 0.5 * Math.cos(3 * g + s) * Math.cos(1.9 * w * t + 2 * s)), C.dark, C.line, clamp(r * 0.2, 0.9, 1.6));
    if (r > 3) line(x, [[a - r * 0.55, b - r * 0.12], [a - r * 0.46, b - r * 0.56, a - r * 0.05, b - r * 0.6]], C.light, clamp(r * 0.24, 0.9, 2.4));
  }
  function tongue(x, a, b, w, c, r, t) {
    const d = [c[0] - a, c[1] - b], l = Math.hypot(...d) || 1, u = [d[0] / l, d[1] / l], n = [-u[1], u[0]], neck = Math.max(0.16, 1 - l / (r * 3.4)), P = (s, v) => [a + u[0] * s + n[0] * v, b + u[1] * s + n[1] * v], h = w / 2, k = Math.min(h, r) * neck, j = 0.06 * r * Math.sin(t * 9);
    poly(x, [P(0, -h), [...P(l * 0.32, -h * 0.9), ...P(l * 0.5, -k + j)], [...P(l * 0.72, -r * 0.96), ...P(l, -r)], [...P(l + r * 0.62, -r * 0.98), ...P(l + r, 0)], [...P(l + r * 0.62, r * 0.98), ...P(l, r)], [...P(l * 0.72, r * 0.96), ...P(l * 0.5, k + j)], [...P(l * 0.32, h * 0.9), ...P(0, h)]], C.dark, C.line, 1.5);
    line(x, [[c[0] - r * 0.55, c[1] - r * 0.1], [c[0] - r * 0.46, c[1] - r * 0.56, c[0] - r * 0.05, c[1] - r * 0.6]], C.light, clamp(r * 0.24, 0.9, 2.4));
  }
  function splat(x, a, b, r, u) {
    const g = mix(0.7, 1, soft(u)), q = ring(a, b, r * g, z => (1 + soft(u) * (0.13 * Math.cos(3 * z + 0.6) + 0.08 * Math.cos(5 * z + 2))) * (1 - 0.12 * Math.abs(Math.sin(z))), 20);
    poly(x, q, C.dark, C.line, 1.5); line(x, [[a - r * 0.5 * g, b - r * 0.1 * g], [a - r * 0.4 * g, b - r * 0.42 * g, a - r * 0.02 * g, b - r * 0.44 * g]], C.light, 1.8);
  }
  const at = (p, v, g, s) => [p[0] + v[0] * s, p[1] - v[1] * s + g * s * s / 2];
  function jet(x, p, v, g, u, o = {}) {
    const w = o.w || 8, T = o.land || 9, s1 = Math.min(u, T), s0 = clamp(o.off || 0, 0, T); if (s1 <= s0 + 0.01) return; const N = Math.max(4, Math.ceil((s1 - s0) * 16)), V0 = Math.hypot(...v), L = [], R = [], M = [];
    /* the same coffee passes every point each second, so the stream is wider where it is slower. It breaks up on its way */
    const wide = s => { const y = v[1] - g * s, k = Math.min(1.75, Math.sqrt(V0 / Math.max(1, Math.hypot(v[0], y)))), ends = Math.min(1, (s1 - s) / 0.1 + (s1 >= T ? 1 : 0.25)) * (s0 ? Math.min(1, (s - s0) / 0.1 + 0.2) : 1); return w / 2 * k * ends * (1 + 0.16 * Math.sin((s - u) * 23) * Math.min(1, s * 2)); };
    for (let i = 0; i <= N; i++) { const s = mix(s0, s1, i / N), q = at(p, v, g, s), d = [v[0], -(v[1] - g * s)], l = Math.hypot(...d) || 1, h = wide(s); L.push([q[0] - d[1] / l * h, q[1] + d[0] / l * h]); R.unshift([q[0] + d[1] / l * h, q[1] - d[0] / l * h]); M.push(q); }
    poly(x, [...L, ...R], C.dark, C.line, clamp(w * 0.2, 1, 1.9));
    /* light streaks that ride along with the coffee */
    for (let i = 0; i < 40; i++) { const s = u - i * 0.17 - 0.03; if (s < s0) break; if (s > s1 - 0.05) continue; const q = [0, 0.045, 0.09].map(z => at(p, v, g, Math.min(s1, s + z))); line(x, q, i % 3 ? C.light : C.crema, w * 0.17); }
    for (let i = 0; i < 60; i++) { const s = u - i * 0.09 - 0.05; if (s < s0) break; if (s > s1 || s < 0.25) continue; const q = at(p, [v[0] + (rand(i + 7 * Math.floor(w)) - 0.5) * V0 * 0.13, v[1] * (1 + 0.05 * (rand(i + 31) - 0.5))], g, s); drop(x, q[0], q[1], w * (0.12 + 0.12 * rand(i + 3))); }
  }
  function crown(x, a, b, r, t) { for (let i = 0; i < 9; i++) { const v = (t * 2.1 + rand(i)) % 1, d = (rand(i + 11) - 0.5) * 2.2; drop(x, a + d * r * v, b - r * (2.2 + rand(i + 5)) * v * (1 - v) * 1.6, r * (0.09 + 0.08 * rand(i + 2))); } oval(x, a, b, r * 0.9, r * 0.2, C.light, C.line, 1.1); }
  return { C, takeout, lid, blob, tongue, drop, splat, jet, at, crown };
})();
