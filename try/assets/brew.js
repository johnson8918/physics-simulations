/* Boom or Brew, the game tab of Faraday's ring and the transformer: the rounds and the physics. The drawings are in brew-game.js.
   An ideal transformer: Vs/Vp = Ns/Np = Ip/Is. On a battery the field in the core is steady, so Vs is 0.
   Every answer is a multiple of 5 turns, so the slider reaches it too. */
(root => {
  const MIN = 5, MAX = 1000, OK = 0.02, SEQ = ['down', 'up', 'battery', 'primary', 'current', 'line'];
  const range = (a, b, s) => Array.from({ length: Math.round((b - a) / s) + 1 }, (_, i) => a + i * s);
  const whole = v => Math.abs(v - Math.round(v)) < 1e-9, good = (v, lo = 20, hi = 950) => whole(v / 5) && v >= lo && v <= hi;
  const LOW = [8, 9, 10, 12, 15, 16, 18, 20, 24, 30, 36, 40, 45, 48], out = [];
  /* every round of each kind, listed once */
  const ALL = {
    down: () => { for (const Vs of LOW) for (const Np of range(200, 1000, 20)) if (good(Np * Vs / 120)) out.push({ Vp: 120, Np, Vs, ans: Np * Vs / 120 }); },
    up: () => { for (const Vp of [10, 12, 15, 16, 20, 24, 30]) for (const Vs of [80, 90, 96, 100, 110, 120]) for (const Np of range(20, 160, 5)) if (Vs / Vp >= 3 && good(Np * Vs / Vp, 150)) out.push({ Vp, Np, Vs, ans: Np * Vs / Vp }); },
    /* the battery has just the voltage the coffee maker needs, so equal coils look tempting */
    battery: () => { for (const Vs of [12, 18, 24, 36, 48]) for (const Vp of [6, 8, 9, 10, 15, 30, 60, 120]) for (const Np of range(60, 600, 20)) { const r = Vs / Vp; if ((r > 1.4 || r < 0.7) && good(Np * r)) out.push({ Vp, Vb: Vs, Np, Vs, ans: Np * r }); } },
    primary: () => { for (const Vp of [120, 24, 20, 15]) for (const Vs of [10, 12, 15, 16, 18, 20, 24, 30, 36, 45, 48, 60, 80, 96, 100]) for (const Ns of range(20, 600, 5)) { const r = Vp / Vs; if ((r > 1.8 || r < 0.55) && good(Ns * r, 40)) out.push({ Vp, Ns, Vs, ans: Ns * r }); } },
    current: () => { for (const Ip of [0.4, 0.5, 0.6, 0.75, 0.8, 1, 1.2, 1.5]) for (const Is of [2.4, 3, 4, 5, 6, 7.5, 8]) for (const Np of range(200, 1000, 20)) { const r = Ip / Is; if (r <= 0.4 && good(Np * r)) out.push({ Vp: 120, Np, Ip, Is, Vs: 120 * r, ans: Np * r }); } },
    line: () => { for (const [a, b, Vp] of [[4600, 20, 120], [4600, 40, 240], [5750, 25, 120], [5750, 50, 240], [6900, 30, 120], [6900, 60, 240], [9200, 40, 120], [9200, 80, 240]]) for (const Vs of [...LOW, 60]) for (const Np of range(300, 1000, 20)) if (good(Np * Vs / Vp)) out.push({ line: { V: 27600, Np: a, Ns: b }, Vp, Np, Vs, ans: Np * Vs / Vp }); },
  };
  const LIST = {}; for (const k of SEQ) { out.length = 0; ALL[k](); LIST[k] = out.map(d => ({ ...d, Vs: +d.Vs.toFixed(6), ans: Math.round(d.ans) })); }
  const pick = (q, rnd) => q[Math.floor(rnd() * q.length)];
  function deal(kind, rnd = Math.random) {
    /* the voltage first, then the rest, so that voltages with many round numbers don't come up all the time */
    const q = LIST[kind], v = pick([...new Set(q.map(d => d.Vp + '|' + d.Vs))], rnd), D = { kind, ask: kind === 'primary' ? 'Np' : 'Ns', ...pick(q.filter(d => d.Vp + '|' + d.Vs === v), rnd) };
    if (!D.Is) { D.Is = 120 / D.Vs; D.Ip = 120 / D.Vp; } D.R = D.Vs / D.Is; return D; /* a 120 W heater when the round gives no current */
  }
  /* the coffee maker is a resistor R. n: the turns chosen. src: 'ac' or 'dc' */
  function judge(D, n, src = 'ac') {
    const Np = D.ask === 'Np' ? n : D.Np, Ns = D.ask === 'Ns' ? n : D.Ns, k = Ns / Np, Vp = src === 'dc' ? D.Vb : D.Vp, Vs = src === 'dc' ? 0 : Vp * k, q = Vs / D.Vs, Is = Vs / D.R;
    const how = Math.abs(q - 1) <= OK + 1e-9 ? 'win' : q < 0.6 ? 'cold' : q < 1 ? 'weak' : q <= 1.5 ? 'hot' : 'boom';
    return { Np, Ns, k, Vp, Vs, q, Is, Ip: Is * k, how, won: how === 'win', src };
  }
  const B = { MIN, MAX, OK, SEQ, LIST, deal, judge }; if (typeof module !== 'undefined' && module.exports) module.exports = B; else root.Brew = B;
})(typeof window !== 'undefined' ? window : globalThis);
