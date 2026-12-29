/* The fuse party game on "Circuits and brightness" (SPH3U 11.6 to 11.9): the rounds, the circuit and the verdict.
   Nothing here touches the page, so it can be checked on its own. The drawings are in fuse-party-art.js.

   Every device goes in one of three places: 'S' in the main line, 'P' on a branch of its own, 'O' unplugged.
   All the S devices come first, one after the other, then all the P branches side by side. */
const FuseParty = (() => {
  const BLADES = [2, 3, 5, 7.5, 10, 15, 20, 25, 30]; /* fuses that are really sold for low-voltage circuits */
  const WORKS = 0.05, NEAR = 0.02;                   /* a device works within 5% of its voltage; the typed current may be 2% off */
  const NAME = { lights: 'Lights', music: 'Speakers', kettle: 'Kettle', popcorn: 'Popcorn', disco: 'Disco ball', fog: 'Fog maker', res: 'Resistor' };
  /* the same names inside a sentence, and whether they are plural */
  const SAY = { lights: ['lights', 1], music: ['speakers', 1], kettle: ['kettle', 0], popcorn: ['popcorn maker', 0], disco: ['disco ball', 0], fog: ['fog maker', 0], res: ['resistor', 0] };
  const isDev = p => p.k !== 'res';

  /* parts: [{ R }], at: ['S', 'P', 'O', ...]. Returns the current through the fuse, and V and I of each part */
  function solve(Vs, parts, at) {
    let line = 0, g = 0; parts.forEach((p, i) => { if (at[i] === 'S') line += p.R; if (at[i] === 'P') g += 1 / p.R; });
    const closed = line > 0 || g > 0, R = closed ? line + (g ? 1 / g : 0) : Infinity, I = closed ? Vs / R : 0, bus = g ? I / g : 0;
    const V = parts.map((p, i) => at[i] === 'S' ? I * p.R : at[i] === 'P' ? bus : 0);
    return { I, R, bus, V, i: parts.map((p, j) => at[j] === 'O' ? 0 : V[j] / p.R) };
  }
  /* what is still missing before the switch can be thrown: '' when nothing is */
  function missing(D, at) {
    const out = D.parts.find((p, i) => p.must && at[i] === 'O'); if (out) return `Plug in the ${SAY[out.k][0]} first`;
    if (D.guests && D.parts.filter((p, i) => p.guest && at[i] !== 'O').length < D.guests) return 'Plug in two of the guests’ devices first';
    return '';
  }
  function judge(D, at, typed) {
    const s = solve(D.Vs, D.parts, at), blown = s.I > D.fuse, dev = D.parts.map((p, i) => at[i] === 'O' || !isDev(p) ? 0 : s.V[i] / D.Vd), low = [], high = [];
    dev.forEach((k, i) => { if (at[i] === 'O' || !isDev(D.parts[i])) return; if (k < 1 - WORKS) low.push(i); if (k > 1 + WORKS) high.push(i); });
    const works = !missing(D, at) && !low.length && !high.length, num = Math.abs(typed - s.I) <= NEAR * s.I + 1e-9;
    return { s, blown, low, high, works, num, wired: works && !blown, won: works && !blown && num, off: typed < s.I ? 'low' : 'high' };
  }
  /* every way to wire the round: used to make sure of the round before it is dealt */
  function ways(D) {
    const all = [[]]; for (const p of D.parts) { const c = p.off ? ['S', 'P', 'O'] : ['S', 'P'], n = all.splice(0); for (const a of n) for (const q of c) all.push([...a, q]); }
    return all.filter(a => !missing(D, a));
  }
  /* no wiring may sit on the edge between two verdicts, so that rounding never decides a round */
  const clear = D => ways(D).every(a => { const s = solve(D.Vs, D.parts, a); return Math.abs(s.I / D.fuse - 1) > 0.02 && D.parts.every((p, i) => a[i] === 'O' || !isDev(p) || [1 - WORKS, 1 + WORKS].every(e => Math.abs(s.V[i] / D.Vd - e) > 0.012)); });
  const wins = D => ways(D).filter(a => judge(D, a, 0).wired);

  const ohm = v => (v < 10 || v % 1 > 0.001 ? (+v.toPrecision(3)).toFixed(1) : String(v)) + ' Ω';
  const part = (k, R, o = {}) => ({ k, name: o.name || NAME[k], R, say: o.W ? o.W + ' W' : ohm(R), off: false, must: true, ...o });
  const watt = (k, W, Vd, o = {}) => part(k, Vd * Vd / W, { ...o, W });

  /* one round with fresh numbers. rnd: a random number from 0 to 1 */
  function deal(n, rnd = Math.random) {
    const pick = q => q[Math.floor(rnd() * q.length)], mixUp = q => { q = q.slice(); for (let i = q.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [q[i], q[j]] = [q[j], q[i]]; } return q; };
    const up = I => BLADES.find(b => b >= I * 1.12), done = (D, want) => D.fuse && clear(D) && wins(D).length === want ? { n, ...D } : null;
    const L = [6, 8, 10, 12, 15, 16, 18, 20, 24, 30], M = [4, 5, 6, 8, 10, 12, 15];
    for (let tries = 0; tries < 5000; tries++) {
      let D = null;
      if (n === 0) { /* two devices */
        const parts = [part('lights', pick(L)), part('music', pick(M))], I = 12 / parts[0].R + 12 / parts[1].R; if (parts[0].R === parts[1].R) continue; D = done({ Vs: 12, Vd: 12, fuse: up(I), parts }, 1);
      } else if (n === 1) { /* three devices, close to the limit; the kettle comes with its power */
        const parts = [part('lights', pick(L)), part('music', pick(M)), watt('kettle', pick([48, 60, 66, 72, 78, 84, 90, 96, 108, 120, 132, 144]), 12)], I = parts.reduce((a, p) => a + 12 / p.R, 0), fuse = BLADES.find(b => b > I); if (I / fuse < 0.86 || I / fuse > 0.965) continue; D = done({ Vs: 12, Vd: 12, fuse, parts }, 1);
      } else if (n === 2) { /* room for only two of the three guest devices, and only one pair fits */
        const one = { kettle: () => watt('kettle', pick([72, 84, 96, 108, 120, 144]), 12, { guest: true, must: false, off: true }), popcorn: () => watt('popcorn', pick([54, 60, 66, 78, 90]), 12, { guest: true, must: false, off: true }), disco: () => part('disco', pick([4, 5, 6, 8]), { guest: true, must: false, off: true }), fog: () => part('fog', pick([1.5, 1.6, 2, 2.4, 2.5, 3]), { guest: true, must: false, off: true }) };
        const parts = [part('lights', pick(L)), part('music', pick(M)), ...mixUp(Object.keys(one)).slice(0, 3).map(k => one[k]())], fuse = pick([15, 20]), base = 12 / parts[0].R + 12 / parts[1].R, g = parts.slice(2).map(p => 12 / p.R), pairs = [g[0] + g[1], g[0] + g[2], g[1] + g[2]].map(v => (v + base) / fuse).sort((a, b) => a - b);
        if (pairs[0] < 0.78 || pairs[0] > 0.965 || pairs[1] < 1.04 || pairs[1] > 1.5) continue; D = done({ Vs: 12, Vd: 12, fuse, parts, guests: 2 }, 1);
      } else if (n === 3) { /* a supply that is too strong, and one resistor */
        const [Vs, Vd] = pick([[12, 9], [15, 12], [24, 12], [24, 18]]), a = pick(L), b = pick(M), I = Vd / a + Vd / b, r = Math.round((Vs - Vd) / I * 10) / 10; if (a === b || r < 1 || Math.abs(Vs * (I / Vd) ** -1 / (r + (I / Vd) ** -1) / Vd - 1) > 0.004) continue;
        D = done({ Vs, Vd, fuse: up(Vs / (r + Vd / I)), parts: [part('res', r, { must: false }), part('lights', a), part('music', b)] }, 1);
      } else { /* one resistance to find from a meter reading, and two resistors to choose from */
        const [Vs, Vd] = pick([[24, 12], [24, 18], [12, 9], [15, 12]]), a = pick(L), m = pick([4, 5, 6, 8, 9, 10, 12, 14, 15, 16, 18]), W = pick([9, 12, 15, 18, 24, 27, 30, 36]), b = Vd * Vd / W, I = Vd / a + Vd / b + Vd / m, r = Math.round((Vs - Vd) / I * 10) / 10; if (a === m || r < 1 || b < 3) continue;
        const v = Vs * (Vd / I) / (r + Vd / I) / Vd; if (Math.abs(v - 1) > 0.006) continue;
        const Vb = pick([6, 9, 12]), V1 = +(Vb * a / (a + m)).toPrecision(3), found = a * (Vb - V1) / V1; if (Math.abs(found / m - 1) > 0.006 || V1 < 1) continue;
        const other = Math.round(r * pick([0.5, 0.6, 0.65, 1.5, 1.7, 2]) * 10) / 10; if (other < 0.8 || Math.abs(other / r - 1) < 0.3) continue;
        const two = mixUp([r, other]), parts = [part('res', two[0], { name: 'Resistor A', must: false, off: true }), part('res', two[1], { name: 'Resistor B', must: false, off: true }), part('lights', a), watt('music', W, Vd), part('fog', m, { say: 'R = ?', mystery: true })];
        D = done({ Vs, Vd, fuse: up(Vs / (r + Vd / I)), parts, test: { Vb, R: a, V1 } }, 1);
      }
      if (D) return D;
    }
    return null;
  }
  return { solve, missing, judge, ways, wins, clear, deal, isDev, ohm, NAME, SAY, WORKS, NEAR, ROUNDS: 5 };
})();
if (typeof module !== 'undefined') module.exports = FuseParty;
