/* Spot the Fake: the game tab of sph3u/half-life.html (SPH3U 7.3). Four rooms of a museum, four finds in each, one of them a fake.
   Load it after kit.js, sound.js and game.js. The page's own loop calls Game.draw(t) while Game.on is true. Built by half-life-game/apply.py from its src folder. */
/* ---------- the finds, the rounds and the physics. No drawing in here, so that a test can use it alone ---------- */
const MuseumRounds = (() => {
  /* half-lives: years, and million years for the rocks. C-14, K-40, U-235, U-238: USGS and US National Park Service; Pb-210: USGS; Ar-39: Heidelberg; H-3: 12.3 */
  const ISO = {
    C14: { n: 'Carbon-14', h: 5730 }, Pb210: { n: 'Lead-210', h: 22.3 }, Ar39: { n: 'Argon-39', h: 268 }, H3: { n: 'Hydrogen-3', h: 12.3 },
    K40: { n: 'Potassium-40', h: 1250 }, U235: { n: 'Uranium-235', h: 704 }, U238: { n: 'Uranium-238', h: 4470 },
  };
  const LIVE = 13.6;                               /* decays per minute from each gram of carbon in something living (0.226 Bq per gram) */
  /* Every find is ordinary, and every one of them can be the real one or the fake: same name, same drawing, same kind of label. Only its age tells.
     n: name, s: short name under the glass, m: what it is made of, art: its drawing.
     k (round 1): the numbers of half-lives a real one can have. lo, hi: the ages a real one can have, true for its place and time.
     two: where the isotope only reaches a short way back, two groups of ages, so that a fake's age is well away from its label */
  const ROUNDS = [
    { max: 30000, step: 100, unit: 'years', kind: 'part', ticks: 5000, finds: [
      { id: 'tusk', n: 'Mammoth tusk, Yukon', s: 'Mammoth tusk', m: 'ivory', iso: 'C14', k: [3, 4, 5] },
      { id: 'horn', n: 'Bison horn, Yukon', s: 'Bison horn', m: 'horn', iso: 'C14', k: [2, 3, 4, 5] },
      { id: 'tooth', n: 'Horse tooth, Yukon', s: 'Horse tooth', m: 'tooth', iso: 'C14', k: [3, 4, 5] },
      { id: 'coal', n: 'Charcoal, cave in France', s: 'Charcoal', m: 'charcoal', iso: 'C14', k: [2, 3, 4, 5] },
      { id: 'antler', n: 'Reindeer antler, France', s: 'Antler', m: 'antler', iso: 'C14', k: [3, 4, 5] },
      { id: 'needle', n: 'Bone needle, France', s: 'Bone needle', m: 'bone', iso: 'C14', k: [3, 4] },
      { id: 'shell', n: 'Champlain Sea shell, Ottawa', s: 'Seashell', m: 'shell', iso: 'C14', k: [2] },
      { id: 'whale', n: 'Whale bone, Ottawa Valley', s: 'Whale bone', m: 'bone', iso: 'C14', k: [2] },
      { id: 'bowl', n: 'Wooden bowl, Switzerland', s: 'Wooden bowl', m: 'wood', iso: 'C14', k: [1] },
      { id: 'pick', n: 'Antler pick, England', s: 'Antler pick', m: 'antler', iso: 'C14', k: [1] },
      { id: 'boat', n: 'Log boat, Denmark', s: 'Log boat', m: 'wood', iso: 'C14', k: [1] },
    ] },
    { max: 6000, step: 10, unit: 'years', kind: 'count', ticks: 1000, finds: [
      { id: 'linen', n: 'Linen strip, Egypt', s: 'Linen strip', m: 'linen', iso: 'C14', lo: 2000, hi: 5300 },
      { id: 'bowl', n: 'Wooden bowl, Ireland', s: 'Wooden bowl', m: 'wood', iso: 'C14', lo: 700, hi: 3000 },
      { id: 'comb', n: 'Bone comb, Denmark', s: 'Bone comb', m: 'bone', iso: 'C14', lo: 900, hi: 2000 },
      { id: 'sandal', n: 'Leather sandal, Egypt', s: 'Sandal', m: 'leather', iso: 'C14', lo: 1500, hi: 4200 },
      { id: 'coal', n: 'Campfire charcoal, Ontario', s: 'Charcoal', m: 'charcoal', iso: 'C14', lo: 500, hi: 5500 },
      { id: 'grain', n: 'Barley grain, Egypt', s: 'Barley', m: 'barley', iso: 'C14', lo: 1500, hi: 5500 },
      { id: 'mat', n: 'Reed mat, Egypt', s: 'Reed mat', m: 'reed', iso: 'C14', lo: 1500, hi: 5500 },
      { id: 'butter', n: 'Bog butter, Ireland', s: 'Bog butter', m: 'butter', iso: 'C14', lo: 1000, hi: 3600 },
      { id: 'cloth', n: 'Cotton cloth, Peru', s: 'Cotton cloth', m: 'cotton', iso: 'C14', lo: 800, hi: 4500 },
      { id: 'dart', n: 'Wooden dart, Yukon', s: 'Wooden dart', m: 'wood', iso: 'C14', lo: 1300, hi: 5500 },
    ] },
    { max: 1200, step: 2, unit: 'years', kind: 'left', ticks: 200, finds: [
      { id: 'beam', art: 'viking', n: 'Cedar beam, British Columbia', s: 'Cedar beam', m: 'cedar', iso: 'C14', lo: 300, hi: 1000 },
      { id: 'spoon', n: 'Wooden spoon, Norway', s: 'Wooden spoon', m: 'wood', iso: 'C14', lo: 300, hi: 1050 },
      { id: 'wool', n: 'Wool cloth, Iceland', s: 'Wool cloth', m: 'wool', iso: 'C14', lo: 300, hi: 980 },
      { id: 'shoe', n: 'Leather shoe, England', s: 'Leather shoe', m: 'leather', iso: 'C14', lo: 300, hi: 1050 },
      { id: 'corn', n: 'Corn cob, Ontario', s: 'Corn cob', m: 'corn', iso: 'C14', lo: 400, hi: 1000 },
      { id: 'ice', n: 'Glacier ice, Yukon', s: 'Glacier ice', m: 'ice', iso: 'Ar39', lo: 150, hi: 900 },
      { id: 'alps', art: 'ice', n: 'Glacier ice, Alps', s: 'Glacier ice', m: 'ice', iso: 'Ar39', lo: 150, hi: 700 },
      { id: 'sea', n: 'Deep water, Pacific Ocean', s: 'Deep water', m: 'seawater', iso: 'Ar39', lo: 400, hi: 1050 },
      { id: 'mud', n: 'Lake mud, Gatineau Park', s: 'Lake mud', m: 'mud', iso: 'Pb210', two: [[30, 60], [98, 130]] },
      { id: 'peat', n: 'Bog peat, eastern Ontario', s: 'Bog peat', m: 'peat', iso: 'Pb210', two: [[30, 60], [98, 130]] },
      { id: 'well', n: 'Well water, Carp', s: 'Well water', m: 'water', iso: 'H3', two: [[12, 24], [44, 56]] },
      { id: 'wine', n: 'Sealed wine, Niagara', s: 'Sealed wine', m: 'wine', iso: 'H3', two: [[12, 24], [44, 56]] },
    ] },
    { max: 5000, step: 10, unit: 'million years', kind: 'graph', ticks: 1000, finds: [
      { id: 'ashA', art: 'ash', n: 'Volcanic ash, Argentina', s: 'Volcanic ash', m: 'ash', lo: 90, hi: 300, lend: 5 },
      { id: 'ashC', art: 'ash', n: 'Volcanic ash, China', s: 'Volcanic ash', m: 'ash', lo: 100, hi: 530, lend: 5 },
      { id: 'hamp', art: 'grey', n: 'Granite, New Hampshire', s: 'Grey granite', m: 'granite', lo: 100, hi: 410, lend: 5 },
      { id: 'newf', art: 'grey', n: 'Granite, Newfoundland', s: 'Grey granite', m: 'granite', lo: 360, hi: 620, lend: 4 },
      { id: 'onta', art: 'shield', n: 'Granite, Ontario', s: 'Pink granite', m: 'granite', lo: 1000, hi: 3000 },
      { id: 'supe', art: 'basalt', n: 'Basalt, Lake Superior', s: 'Basalt', m: 'basalt', lo: 1050, hi: 1115, lend: 4 },
      { id: 'gree', art: 'gneiss', n: 'Gneiss, Greenland', s: 'Gneiss', m: 'gneiss', lo: 1800, hi: 3800 },
      { id: 'nwt', art: 'gneiss', n: 'Gneiss, Northwest Territories', s: 'Gneiss', m: 'gneiss', lo: 1800, hi: 4000 },
      { id: 'moon', n: 'Moon rock, Apollo 15', s: 'Moon rock', m: 'rock', lo: 3200, hi: 4200 },
      { id: 'meteor', n: 'Meteorite, Alberta', s: 'Meteorite', m: 'rock', lo: 4400, hi: 4600, lend: 9 },
    ] },
  ];
  /* round 1: two ways to write the label for each number of half-lives */
  const TIMES = { 1: [[5500, 7000], [5000, 6500]], 2: [[11000, 13000], [10000, 12000]], 3: [[16000, 20000], [15000, 18000]], 4: [[20000, 24000], [22000, 26000]], 5: [[25000, 29000], [26000, 30000]] };
  /* what the graph of round 4 can show: every line of 5%, for ages on the timeline */
  const GRID = { U238: [95, 90, 85, 80, 75, 70, 65, 60, 55, 50], K40: [95, 90, 85, 80, 75, 70, 65, 60, 55, 50, 45, 40, 35, 30, 25, 20, 15, 10], U235: [90, 85, 80, 75, 70, 65, 60, 55, 50, 45, 40, 35, 30, 25, 20, 15, 10] };
  /* in rounds 2 and 3: how wide a label is, how far the fake's age is from it at least, and the ages a fake can have */
  const WIDE = { count: { C14: [300, 500, 50, 250, 400, 5700] }, left: { C14: [100, 160, 10, 60, 150, 1120], Ar39: [100, 160, 10, 60, 100, 1120], Pb210: [20, 30, 5, 22, 20, 140], H3: [10, 15, 5, 15, 8, 60] } };
  const age = (h, part) => h * Math.log(part) / Math.log(0.5);
  /* the amount left as the page shows it, and the age that this amount gives. Everything is judged by the numbers on the screen */
  function read(kind, iso, a) {
    const h = ISO[iso].h;
    if (kind === 'part') return { part: 0.5 ** a, t: a * h, show: 2 ** a };
    if (kind === 'graph') return { part: a / 100, t: age(h, a / 100), show: a };
    const true_ = 0.5 ** (a / h), A = kind === 'count' ? +(LIVE * true_).toFixed(2) : +(100 * true_).toFixed(1), part = A / (kind === 'count' ? LIVE : 100);
    return { part, t: Math.abs(age(h, part)), show: A };
  }
  /* an answer counts within 1% of the length of the timeline, or within 2% of the age where that is more. A 3-digit answer is always closer than that */
  const slack = (r, t) => Math.max(r.max * 0.01, t * 0.02);
  const fits = (f, t) => t >= f.from && t <= f.to;
  /* a label around the age c, which can stand anywhere between its two numbers */
  const label = (r, iso, c, rnd) => {
    if (r.kind === 'graph') { const q = c < 1000 ? 50 : 100, u = rnd(3, 17, 1) / 100; return [Math.max(50, Math.floor(c * (1 - u) / q) * q), Math.min(4600, Math.ceil(c * (1.2 - u) / q) * q)]; } /* nothing is older than the solar system */
    const [a, b, q] = WIDE[r.kind][iso], w = rnd(a, b, q), m = w * 0.06, from = Math.round((c - m - rnd(0, 100, 1) / 100 * (w - 2 * m)) / q) * q; return [Math.max(q, from), Math.max(q, from) + w];
  };
  /* the isotopes that can show the age of this rock on the graph's lines */
  const kinds = f => ['U238', 'K40', 'U235'].filter(q => GRID[q].some(p => fits({ from: f.lo, to: f.hi }, age(ISO[q].h, p / 100))));
  const mark = (r, t) => Math.max(r.max * 0.01, t * 0.02);
  /* four finds, exactly one of them a fake. rnd(a, b, step) and pick(list) come from the page, so that a test can deal its own.
     The fake is chosen before anything else: its place in the row, and how its reading compares with the other three. So neither can give it away */
  function deal(n, rnd, pick) {
    /* a rock whose own label rules out its usual reading lends that reading to a fake more often, so that no reading belongs to the real ones (lend) */
    const often = ROUNDS[n].finds.flatMap(f => Array(f.lend || 2).fill(f));
    const r = ROUNDS[n], spot = rnd(0, 3, 1), rank = rnd(0, 3, 1), any = a => a[rnd(0, a.length - 1, 1)], gap = r.max * (r.kind === 'left' ? 0.02 : 0.03);
    /* no two drawings alike, and room between the flags */
    const apart = set => new Set(set.map(f => f.s)).size === 4 && new Set(set.map(f => f.art || f.id)).size === 4, clear = set => !set.some((f, i) => set.some((g, j) => j > i && (Math.abs(f.t - g.t) < gap || Math.abs(f.c - g.c) < gap))), at = set => set.filter(f => f.part > set[spot].part).length;
    for (let i = 0; i < 60000; i++) {
      const pool = r.finds.slice(), row = [], isos = []; let set = [], good = false;
      if (r.kind === 'part') {
        /* five ages. The label of the fake and its real age are two different ones, and the real finds have the other three */
        const five = [1, 2, 3, 4, 5], out = () => five.splice(rnd(0, five.length - 1, 1), 1)[0], claim = out(), real = out(), has = [0, 1, 2, 3].map(q => q === spot ? claim : out());
        for (const k of has) { const f = any(pool.filter(q => q.k.includes(k) && !set.some(g => g.id === q.id))), [from, to] = any(TIMES[k]); set.push({ ...f, from, to, ...read('part', 'C14', set.length === spot ? real : k) }); }
        good = apart(set) && at(set) === rank;
      } else {
        /* the four finds and their isotopes first, then their ages, tried again until everything fits. So no isotope is the fake more often */
        while (row.length < 4) {
          const f = pool.splice(rnd(0, pool.length - 1, 1), 1)[0]; row.push(f);
          isos.push(f.iso || any(kinds(f)));
        }
        if (!apart(row) || new Set(isos).size < { count: 1, left: 3, graph: 2 }[r.kind]) continue;
        for (let tries = 0; tries < 500 && !good; tries++) {
          set = [];
          for (const f of row) {
            const fake = set.length === spot, iso = isos[set.length]; let c, a;
            if (r.kind === 'graph') {
              const T = p => age(ISO[iso].h, p / 100), can = q => GRID[iso].filter(p => fits({ from: q.lo, to: q.hi }, T(p))); a = any(can(f)); c = T(a); const [from, to] = label(r, iso, c, rnd);
if (fake) { const off = t => { const m = 3 * mark(r, t); return t < from - m || t > to + m; }; for (let q = 0; q < 200 && !off(T(a)); q++) { const g = any(often); if (g.id !== f.id && any(kinds(g)) === iso) a = any(can(g)); } if (!off(T(a))) break; }
              set.push({ ...f, iso, from, to, c, ...read(r.kind, iso, a) });
            } else {
              const w = WIDE[r.kind][iso], old = q => { const [lo, hi] = q.two ? any(q.two) : [q.lo, q.hi]; return rnd(lo, hi, 1); }; c = a = old(f); const [from, to] = label(r, iso, c, rnd);
              if (fake) { for (let q = 0; q < 60 && (a > from - w[3] && a < to + w[3] || a < w[4] || a > w[5]); q++) a = old(any(r.finds.filter(g => g.id !== f.id && g.iso === iso))); if (a > from - w[3] && a < to + w[3]) break; }
              set.push({ ...f, iso, from, to, c, ...read(r.kind, iso, a) });
            }
          }
          good = set.length === 4 && clear(set) && (r.kind !== 'count' || at(set) === rank);
        }
      }
      if (!good) continue;
      set.forEach((f, q) => { f.art = f.art || f.id; if (q === spot) f.fake = true; });
      if (set.every(f => fits(f, f.t) !== !!f.fake)) return set;
    }
  }
  /* where the slider starts: far from every answer */
  const start = (n, set) => { const r = ROUNDS[n]; return [0.5, 0.45, 0.55, 0.4, 0.6, 0.35, 0.65, 0.3, 0.7].map(q => Math.round(r.max * q / r.step) * r.step).find(v => set.every(f => Math.abs(v - f.t) > 1.5 * slack(r, f.t))); };
  const judge = (n, set, at, stamp) => { const ok = set.map((f, i) => Math.abs(at[i] - f.t) <= slack(ROUNDS[n], f.t) + 1e-9), right = !!set[stamp].fake; return { ok, off: ok.filter(v => !v).length, right, won: right && ok.every(Boolean) }; };
  return { ISO, LIVE, ROUNDS, age, slack, fits, deal, start, judge };
})();
if (typeof module !== 'undefined') module.exports = MuseumRounds;

/* ---------- the drawings: flat tones, thin dark outlines. Every find sits in a box of 100 by 100 units ---------- */
const MuseumArt = typeof Kit === 'undefined' ? null : (() => {
  const { TAU, clamp, mix, rr, txt, width } = Kit, INK = '#141d2b', P = Game.path;
  const O = (x, y, r, s = r) => `M${x - r} ${y}A${r} ${s} 0 1 0 ${x + r} ${y}A${r} ${s} 0 1 0 ${x - r} ${y}Z`;
  const art = (x, list, e) => { x.lineJoin = x.lineCap = 'round'; for (const [d, fill, col, w] of list) { const p = P(d); if (fill) { x.fillStyle = fill; x.fill(p); } if (col) { x.strokeStyle = col; x.lineWidth = w || e; x.stroke(p); } } };
  const box = (x, a, b, w, h, r, c, e, lw = 1.6) => { rr(x, a, b, w, h, r); if (c) { x.fillStyle = c; x.fill(); } if (e) { x.strokeStyle = e; x.lineWidth = lw; x.stroke(); } };
  const dot = (x, a, b, r, c, e, w = 1.4) => { x.beginPath(); x.arc(a, b, r, 0, TAU); if (c) { x.fillStyle = c; x.fill(); } if (e) { x.strokeStyle = e; x.lineWidth = w; x.stroke(); } };
  const I = INK, jar = (top, fill, extra = []) => [['M30 24H70V32Q80 36 80 48V82Q80 90 72 90H28Q20 90 20 82V48Q20 36 30 32Z', '#e6f2f5', I], [`M20.500 ${top}H79.500V82Q79.500 89.500 72 89.500H28Q20.500 89.500 20.500 82Z`, fill], ...extra, ['M30 24H70V32Q80 36 80 48V82Q80 90 72 90H28Q20 90 20 82V48Q20 36 30 32Z', 0, I], ['M27 12H73V25H27Z', '#b98a4f', I], ['M29 44V66', 0, '#fff', 4]];
  /* rock in layers with a pale band of ash through it */
  const beds = more => [['M10 30L30 18L58 22L82 16L92 34L90 84L62 90L30 86L8 88Z', '#8d7f74', I], ['M10 42L34 38L60 43L91 36L90.500 56L62 61L34 57L9 61Z', '#e2dccf', I, 1.4], ['M9 72L34 69L62 74L90 68', 0, '#5f544c', 2.4], ['M18 49h6M42 47h5M66 51h6M78 45h4M30 53h4M54 54h4', 0, '#a39b8b', 2.4], ...more];
  const FIND = {
    tusk: [['M14 82Q4 40 34 20Q58 6 88 22Q92 28 86 32Q60 24 44 38Q28 52 32 80Q30 90 22 90Q15 89 14 82Z', '#efe2c4', I], ['M20 72Q26 74 31 70M19 58Q26 60 32 56M24 42Q31 45 36 42M37 27Q41 31 42 36', 0, '#b79c6d', 2], ['M14 82Q22 78 32 80', 0, '#8a6f43', 2.4]],
    horn: [['M16 74Q20 88 38 86Q74 82 86 44Q92 24 84 10Q80 8 79 13Q74 42 50 54Q34 60 22 60Q14 64 16 74Z', '#6b5442', I], ['M22 60Q30 72 38 86', 0, '#3e2f25', 3], ['M36 58Q46 68 50 82M50 54Q60 62 64 74M64 44Q72 50 76 62', 0, '#8f7560', 2.4], ['M16 74Q15 64 22 60Q28 70 32 87Q20 86 16 74Z', '#d9c6a4', I]],
    shell: [['M50 88Q34 90 32 80Q8 66 12 44Q18 16 50 14Q82 16 88 44Q92 66 68 80Q66 90 50 88Z', '#e9d3b8', I], ['M50 82V18M46 82Q34 50 32 20M54 82Q66 50 68 20M42 82Q22 58 18 34M58 82Q78 58 82 34', 0, '#b28f6b', 2.2], ['M15 54Q50 36 85 54', 0, '#c7a47e', 2.2]],
    whale: [['M34 34Q36 14 50 10Q64 14 66 34Q88 26 94 40Q90 52 70 54Q74 72 64 84Q50 92 36 84Q26 72 30 54Q10 52 6 40Q12 26 34 34Z', '#e4dac6', I], [O(50, 62, 15, 14), '#cdbfa5', I, 1.6], ['M44 58q3-3 6 0M52 66q3-3 6 0M42 67q2-2 4 0', 0, '#9c8b6c', 2], ['M50 16V30', 0, '#b5a586', 2.4]],
    coal: [['M8 78Q30 70 50 74Q72 70 92 78Q90 90 50 90Q10 90 8 78Z', '#a39a92', I], ['M20 72L26 40L42 34L50 60L44 76Z', '#2b2d33', I], ['M46 74L54 28L70 22L80 44L74 76Z', '#36383f', I], ['M34 40L36 58M62 30L62 52L68 62M28 56L34 66', 0, '#6d7078', 2.2], ['M36 80L48 66L64 72L60 86L42 88Z', '#24262b', I]],
    linen: [['M14 26L78 14L88 76L70 84L62 78L50 88L36 80L24 86Z', '#e8dcc0', I], ['M20 38L80 27M23 52L83 41M26 66L85 55M30 78L86 68M30 24L42 82M46 21L57 82M62 18L73 80', 0, '#c9b78f', 1.6], ['M60 44L70 40L72 52L63 56Z', '#5d5140', I, 1.4]],
    comb: [['M8 30Q50 14 92 30V48H8Z', '#cfa878', I], ['M12 48V82M19 48V84M26 48V84M33 48V84M40 48V70M47 48V84M54 48V84M61 48V84M68 48V76M75 48V84M82 48V84M89 48V82', 0, I, 5], ['M12 48V81M19 48V83M26 48V83M33 48V83M40 48V69M47 48V83M54 48V83M61 48V83M68 48V75M75 48V83M82 48V83M89 48V81', 0, '#cfa878', 2.4], [O(24, 36, 4.500), 0, '#7d5a33', 2], [O(50, 33, 4.500), 0, '#7d5a33', 2], [O(76, 36, 4.500), 0, '#7d5a33', 2], ['M8 48H92', 0, I, 1.8]],
    sandal: [['M6 74Q8 62 30 62Q58 62 74 52Q92 50 94 66Q94 80 78 82H20Q6 84 6 74Z', '#8d5a34', I], ['M7 74Q40 82 94 68', 0, '#5a371e', 2.4], ['M64 56L58 28Q68 18 80 26L88 52', 0, I, 8], ['M64 56L58 28Q68 18 80 26L88 52', 0, '#b57a48', 4.400], ['M24 62Q30 40 46 60M44 60L62 40M59 40Q72 34 84 38', 0, I, 7], ['M24 62Q30 40 46 60M44 60L62 40M59 40Q72 34 84 38', 0, '#b57a48', 3.800]],
    butter: [['M14 50L24 34H78L88 50L82 84Q50 92 18 84Z', '#8b6238', I], ['M24 34Q30 18 50 20Q72 16 78 34Q50 42 24 34Z', '#f1dc8c', I], ['M14 50Q50 60 88 50M16 66Q50 76 85 66', 0, '#4d3218', 3], ['M36 42V87M52 43V89M67 42V87', 0, '#6b4824', 1.8], ['M36 27q8-5 16-2', 0, '#fff6cf', 3]],
    viking: [['M8 56L62 24Q78 20 86 34Q92 48 80 58L30 88Q14 90 8 76Z', '#8a6238', I], [O(75, 41, 14, 17.500), '#dcb684', I], [O(75, 41, 8.500, 11), 0, '#9c7444', 2], [O(75, 41, 3.200, 4.500), 0, '#9c7444', 2], ['M22 60L52 42M24 74L56 55', 0, '#573a1c', 2.400], ['M34 46L46 58L38 64L27 51Z', '#dcb684', I]],
    ice: [['M14 38L44 18L84 28L88 70L56 88L16 76Z', '#bfe3f2', I], ['M14 38L52 48L84 28M52 48L56 88', 0, I, 1.600], ['M14 38L52 48L56 88L16 76Z', '#94cbe3'], ['M14 38L52 48L56 88L16 76Z', 0, I, 1.600], [O(30, 60, 3), '#e8f7fd'], [O(42, 70, 2.400), '#e8f7fd'], [O(68, 58, 3), '#e8f7fd'], [O(74, 46, 2), '#e8f7fd'], ['M34 32L46 26', 0, '#fff', 3.400]],
    sea: jar(42, '#2f6d9e', [['M20 42q7.500-6 15 0t15 0 15 0 15 0V50H20Z', '#2f6d9e'], ['M44 84V72M44 68V62M58 84V78M58 74V64M68 84V74', 0, '#1f5278', 3], [O(36, 60, 2.6), 0, '#9cc9e6', 1.6], [O(50, 56, 2), 0, '#9cc9e6', 1.4], [O(66, 62, 2.6), 0, '#9cc9e6', 1.6]]),
    mud: [['M34 8H66V84Q66 92 50 92Q34 92 34 84Z', '#e6f2f5', I], ['M34 20H66V36H34Z', '#8c7a58'], ['M34 36H66V46H34Z', '#5d4c33'], ['M34 46H66V62H34Z', '#9b8660'], ['M34 62H66V70H34Z', '#4a3b28'], ['M34 70H66V84Q66 91 50 91Q34 91 34 84Z', '#7d6b4b'], ['M34 8H66V84Q66 92 50 92Q34 92 34 84Z', 0, I], ['M30 6H70V15H30Z', '#c9443a', I], ['M66 28h9M66 40h6M66 52h9M66 64h6M66 76h9', 0, I, 2], ['M40 22V80', 0, 'rgba(255,255,255,.55)', 3.400]],
    well: jar(50, '#a9d9ea', [['M20 50q7.500-5 15 0t15 0 15 0 15 0V56H20Z', '#a9d9ea'], ['M50 60Q60 72 50 80Q40 72 50 60Z', '#4d9cc4', I, 1.600]]),
    wine: [['M42 6H58V30Q70 38 70 52V86Q70 92 64 92H36Q30 92 30 86V52Q30 38 42 30Z', '#2f4a35', I], ['M41 6H59V17H41Z', '#8f2b34', I], ['M30.500 52H69.500V78H30.500Z', '#efe2c4', I, 1.600], ['M37 60H63M37 66H63M42 72H58', 0, '#8a7550', 2.200], ['M36 44Q38 38 42 35', 0, '#7fa287', 3]],
    tooth: [['M26 12Q38 6 50 11Q63 6 75 12Q80 34 74 58L71 88Q66 93 62 88L58 66Q50 60 43 66L39 88Q34 93 30 88L26 58Q20 34 26 12Z', '#e6d6b2', I], ['M26 12Q38 6 50 11Q63 6 75 12Q77 18 77 24Q64 18 51 23Q38 18 24 24Q24 17 26 12Z', '#b99a66', I], ['M38 28Q36 44 39 60M51 26V56M64 28Q66 44 62 60', 0, '#b79c6d', 2.2]],
    needle: [['M12 86Q8 90 8 90L76 14Q84 6 91 12Q95 20 87 27Z', '#e9dcc0', I], ['M79 17Q83 13 87 17Q87 21 83 24Q78 22 79 17Z', '#8a7550', I, 1.4], ['M24 74L70 24', 0, '#fff6dc', 2.4], ['M40 62L58 44', 0, '#b79c6d', 1.6]],
    antler: [['M12 90L30 62Q36 40 30 14Q32 6 38 12Q46 34 44 48Q54 42 58 20Q62 12 66 20Q66 42 50 58Q66 60 84 44Q92 42 90 50Q76 70 46 70L26 94Q16 98 12 90Z', '#cdb28a', I], ['M24 82L38 62M38 56Q42 38 36 20M54 52Q61 42 62 24M56 64Q72 62 84 51', 0, '#8f724a', 2.2]],
    bowl: [['M8 42Q12 80 38 86H62Q88 80 92 42Z', '#a56f3c', I], [O(50, 42, 42, 14), '#c48c52', I], [O(50, 43, 34, 9.500), '#7a4d26', I, 1.6], ['M16 58Q50 74 84 58M24 70Q50 82 76 70', 0, '#744a22', 2.2], ['M66 30L70 40', 0, I, 1.8]],
    pick: [['M10 30Q14 18 26 24Q56 34 88 20Q95 20 92 28Q72 46 48 44L42 84Q38 94 30 90Q26 84 28 78L33 42Q18 42 10 30Z', '#cdb28a', I], ['M20 32Q50 42 82 27M38 48L34 80', 0, '#8f724a', 2.4]],
    boat: [['M4 46Q50 38 96 46Q94 66 80 72H20Q6 66 4 46Z', '#9a6a3b', I], ['M12 48Q50 42 88 48Q84 57 74 59H26Q16 57 12 48Z', '#5d3d22', I, 1.6], ['M16 66Q50 70 84 65M34 63L42 64', 0, '#6d4422', 2.2], ['M10 84q8-6 16 0t16 0 16 0 16 0 14 0', 0, '#6fa6b5', 3]],
    grain: [['M50 94V34', 0, '#8d7a3a', 3.4], ...[[34, 1], [48, 1], [62, 1], [76, 1]].flatMap(([y]) => [-1, 1].map(s => [`M50 ${y}Q${50 + s * 4} ${y - 14} ${50 + s * 20} ${y - 16}Q${50 + s * 20} ${y - 2} 50 ${y}Z`, '#d8b45a', I, 1.8])), ['M50 30Q42 20 50 8Q58 20 50 30Z', '#d8b45a', I, 1.8], ['M34 16L28 4M66 16L72 4M32 32L20 20M68 32L80 20M31 46L17 36M69 46L83 36', 0, '#8d7a3a', 1.8]],
    mat: [['M10 20H90V80H10Z', '#d2b878', I], ['M10 32H90M10 44H90M10 56H90M10 68H90', 0, '#947a40', 1.8], ...[0, 1, 2, 3, 4].flatMap(r => [0, 1, 2, 3, 4].filter(c => (r + c) % 2).map(c => [`M${10 + c * 16} ${20 + r * 12}h16v12h-16Z`, '#b3965a'])), ['M10 20H90V80H10Z', 0, I], ['M18 80v8M30 80v6M42 80v8M54 80v6M66 80v8M78 80v6M18 20v-7M30 20v-5M42 20v-7M54 20v-5M66 20v-7M78 20v-5', 0, '#947a40', 2.6]],
    cloth: [['M16 14L84 18L82 76L18 80Z', '#ead9bf', I], ['M17 26L83.500 30L83 40L17.500 37ZM18 56L82.500 55L82 64L18 66Z', '#b0563f'], ['M22 47l6-5 6 5 6-5 6 5 6-5 6 5 6-5 6 5 6-5', 0, '#5a4a6d', 2.4], ['M16 14L84 18L82 76L18 80Z', 0, I], ['M22 80v10M32 79v10M42 79v10M52 78v10M62 77v10M72 77v10M80 76v9', 0, '#9c8056', 2.4]],
    dart: [['M8 90L74 26', 0, I, 7.500], ['M8 90L74 26', 0, '#a8763f', 4], ['M70 22L92 8L80 32Q74 32 70 22Z', '#8b8f99', I], ['M64 30L74 40M60 34L70 44', 0, '#5a371e', 2.6], ['M12 78L30 62L34 68L20 82ZM20 90L36 74L40 80L28 92Z', '#e4dac6', I, 1.8]],
    spoon: [['M10 88Q6 82 12 78L52 44Q50 22 68 13Q84 6 92 16Q98 28 88 40Q76 52 58 50L18 90Q14 92 10 88Z', '#b07a43', I], ['M60 38Q58 24 72 18Q84 14 87 22Q89 32 80 39Q70 46 60 38Z', '#7a4d26', I, 1.6], ['M20 80L50 54', 0, '#744a22', 2.2]],
    wool: [['M14 24Q50 14 86 22L90 78Q52 90 12 82Z', '#6b7f8c', I], ['M32 20L30 84M52 18V86M72 19L74 83', 0, '#4a5b67', 5], ['M13 42Q50 34 88 40M12.500 62Q50 56 89 60', 0, '#c4b48a', 4], ['M14 24Q50 14 86 22L90 78Q52 90 12 82Z', 0, I], ['M56 86Q58 66 88 60L90 78Q74 84 56 86Z', '#8598a4', I, 1.8]],
    shoe: [['M12 38Q20 32 36 36Q42 52 60 56Q84 58 97 74Q96 80 84 81H18Q9 79 10 66Z', '#7d4f2c', I], ['M12 38Q24 43 36 36Q38 42 42 47Q26 56 11 52Z', '#5f3a1e', I, 1.8], ['M10 72Q50 78 95 75', 0, '#4a2c16', 2.2], ['M42 47Q36 60 40 78M58 56Q52 66 53 78', 0, '#4a2c16', 1.8], ['M26 50L38 56', 0, '#d2b48a', 3]],
    corn: [['M34 86Q20 60 34 24Q42 8 52 8Q62 10 68 26Q78 60 64 86Q50 94 34 86Z', '#b98a45', I], ...[22, 34, 46, 58, 70, 82].map((y, i) => [`M${33 - (i > 0 && i < 5 ? 4 : -1)} ${y}Q50 ${y + 6} ${68 + (i > 0 && i < 5 ? 3 : -2)} ${y}`, 0, '#7a5422', 2.2]), ['M42 14Q34 48 42 88M51 9V91M60 14Q68 48 58 88', 0, '#7a5422', 2.2], [O(38, 40, 3.6, 3), '#7d3f2a', I, 1.2], [O(56, 52, 3.6, 3), '#7d3f2a', I, 1.2], [O(46, 64, 3.6, 3), '#7d3f2a', I, 1.2]],
    peat: [['M10 40L52 24L92 38L90 66L48 86L12 68Z', '#5a4330', I], ['M10 40L50 54L92 38M50 54L48 86', 0, I, 1.8], ['M10 40L52 24L92 38L50 54Z', '#77593c', I, 1.8], ['M20 52l8 3M22 62l12 6M58 60l10-4M62 70l14-7M72 54l8-4M34 60l6 3', 0, '#9c7b4f', 2.2], ['M38 34l5-8M52 38l3-10M64 36l6-7', 0, '#8a9a4a', 2.4]],
    ash: beds([['M22 26l4 3M44 28l5 2M68 24l4 3M26 78l5 2M54 82l5-2M74 76l5 2', 0, '#6b5f56', 2.4]]),
    grey: [['M10 52L26 22L60 12L88 36L90 64L64 88L28 84Z', '#a9adb5', I], ['M26 22L44 42L60 12M44 42L36 85M44 42L88 36', 0, '#7c818b', 1.8], ['M26 46l5-3 3 5-5 3zM60 26l5-2 3 4-6 3zM66 52l6-3 4 6-7 3zM50 62l5-3 4 5-6 3zM22 64l4-2 3 4-5 2z', '#2f3138'], ['M54 48l5-2 2 5-5 2zM22 36l4-3 3 4-5 3zM76 66l4-3 3 4-5 3zM40 26l4-2 2 4-4 2zM44 74l4-2 2 4-4 2z', '#eef0f3']],
    basalt: [['M12 60L20 28L48 14L80 22L92 50L78 82L38 88Z', '#4a4d56', I], ['M20 28L42 40L48 14M42 40L38 88M42 40L92 50', 0, '#2f323a', 1.8], [O(30, 54, 2.6), '#23252c'], [O(56, 28, 2.4), '#23252c'], [O(60, 58, 3), '#23252c'], [O(74, 40, 2.4), '#23252c'], [O(52, 74, 2.6), '#23252c'], [O(72, 68, 2.2), '#23252c'], ['M24 34L44 24', 0, '#8a8e99', 3]],
    gneiss: [['M8 56L22 26L56 14L88 28L94 58L72 86L28 88Z', '#b9b2a8', I], ['M17 38Q36 28 54 34T92 40L93.500 50Q74 48 56 44T13 48ZM12 60Q32 52 52 58T91 62L86 70Q68 70 50 68T18 70Z', '#5b5860'], ['M22 82Q44 74 78 79M30 24Q48 20 66 24', 0, '#5b5860', 3.4], ['M20 54Q40 46 58 52T88 55', 0, '#e8d9cc', 2.6], ['M8 56L22 26L56 14L88 28L94 58L72 86L28 88Z', 0, I]],
    shield: [['M12 58L24 26L54 14L84 30L92 62L70 86L30 86Z', '#c78f87', I], ['M24 26L46 40L54 14M46 40L40 86M46 40L84 30', 0, '#9a625c', 1.800], ['M28 52l5-3 3 5-5 3zM58 26l5-2 3 4-6 3zM66 52l6-3 4 6-7 3zM52 66l5-3 4 5-6 3zM30 72l4-2 3 4-5 2z', '#3d3a42'], ['M56 48l5-2 2 5-5 2zM24 40l4-3 3 4-5 3zM76 68l4-3 3 4-5 3zM42 30l4-2 2 4-4 2z', '#f2e6e2']],
    moon: [['M14 60Q8 34 30 22Q56 8 78 24Q96 40 88 64Q76 88 48 88Q22 86 14 60Z', '#8b8f99', I], [O(38, 42, 9, 7.500), '#6d717c', I, 1.400], [O(64, 34, 5.500, 4.500), '#6d717c', I, 1.400], [O(66, 62, 10, 8.500), '#6d717c', I, 1.400], [O(38, 68, 5, 4), '#6d717c', I, 1.400], ['M24 32Q36 20 54 19', 0, '#c4c8d0', 3]],
    meteor: [['M16 50Q14 30 34 26Q42 12 60 20Q82 20 84 40Q94 54 80 70Q70 90 46 84Q22 84 16 50Z', '#3f3a3c', I], ['M30 40Q38 34 44 42Q38 50 30 40ZM56 32Q66 28 70 38Q62 44 56 32ZM54 56Q66 52 68 64Q58 70 54 56ZM32 62Q40 58 44 66Q38 74 32 62Z', '#625a5a', I, 1.300], ['M22 44Q24 34 36 31', 0, '#8d8383', 3], ['M74 56l4 6M48 74l6 2', 0, '#c98a3a', 2.600]],
    mug: [['M66 40H76Q88 42 88 56Q88 70 74 72H66', 0, I, 10], ['M66 40H76Q88 42 88 56Q88 70 74 72H66', 0, '#f4f7fb', 5.500], ['M20 28H70V78Q70 88 60 88H30Q20 88 20 78Z', '#f4f7fb', I], [O(45, 28, 25, 6), '#7a4a2b', I], ['M29 48H42V57H29ZM48 48H61V57H48ZM42 51H48', 0, I, 2.400], ['M38 68Q45 73 52 68', 0, I, 2.400], ['M36 16q-4-5 0-10M50 16q-4-5 0-10', 0, 'rgba(255,255,255,.75)', 3]],
  };
  const find = (x, id, cx, cy, s, turn = 0) => { x.save(); x.translate(cx, cy); if (turn) x.rotate(turn); x.scale(s / 100, s / 100); x.translate(-50, -50); art(x, FIND[id], Math.max(2.2, 1.5 * 100 / s)); x.restore(); };

  /* ---- Mr. Li, the museum's guide, from the front, in metres above the floor. Arms and legs keep their length; the hands are the coffee maker's, from new-game-rules/arms ---- */
  const SKIN = '#f0bd93', TOP = '#3f6b5a', TRIM = '#2b4d40', PANTS = '#3a4257', SHOE = '#9a5a2e', HAIR = '#1b1d26', LINE = '#b97b50', UP = 0.27, FORE = 0.235;
  const BODY = 'M-.16 -.83Q-.176 -1 -.205 -1.12Q-.262 -1.24 -.176 -1.285Q-.1 -1.312 -.07 -1.312Q0 -1.262 .07 -1.312Q.1 -1.312 .176 -1.285Q.262 -1.24 .205 -1.12Q.176 -1 .16 -.83Q0 -.8 -.16 -.83Z';
  const joint = (a, b, p, q, z) => { const dx = b[0] - a[0], dy = b[1] - a[1], r = clamp(Math.hypot(dx, dy), Math.abs(p - q) + 1e-3, p + q - 1e-4), th = Math.atan2(dy, dx) + z * Math.acos(clamp((p * p + r * r - q * q) / (2 * p * r), -1, 1)); return [a[0] + p * Math.cos(th), a[1] + p * Math.sin(th)]; };
  const elbow = (a, b, p, q, s) => { const [u, v] = [1, -1].map(z => joint(a, b, p, q, z)), out = e => s * e[0] - e[1]; return out(u) >= out(v) ? u : v; };
  const run = (x, p, w, g) => { x.beginPath(); p.forEach(([a, b], i) => { const r = w[i] / 2 + g; x.moveTo(a + r, b); x.arc(a, b, r, 0, TAU); if (i < p.length - 1) { const [c, d] = p[i + 1], l = Math.hypot(c - a, d - b) || 1, u = -(d - b) / l, v = (c - a) / l, s = w[i + 1] / 2 + g; x.moveTo(a + u * r, b + v * r); x.lineTo(a - u * r, b - v * r); x.lineTo(c - u * s, d - v * s); x.lineTo(c + u * s, d + v * s); x.closePath(); } }); x.fill('nonzero'); };
  const limb = (x, p, w, c, e) => { x.fillStyle = INK; run(x, p, w, e); x.fillStyle = c; run(x, p, w, 0); };
  const HAND = { palm: 'M1-2.3q3-1.1 5.600-.5 3 .8 3 3.100-.1 2.300-3.200 2.600Q4 3.100 1 2.300z', thumb: 'M2.600 2.200Q4 4.600 6.400 4.300q1.200-.6.2-1.800L5 1.300', lines: 'M9.200-.9H7M9.300.8H7.200' };
  function hand(x, W, angle, r, thumb) { const k = r * 0.086; x.save(); x.translate(W[0], W[1]); x.rotate(angle); x.scale(k, k * thumb); art(x, [[HAND.palm, SKIN, INK, 1.3], [HAND.thumb, SKIN, INK, 1.3], [HAND.lines, 0, INK, 0.9]], 1.3); x.restore(); }
  /* mood: proud, uneasy, worry, panic, glee, wow */
  function face(x, mood, e, z, t) {
    const E = q => art(x, q, e), sweat = { uneasy: 1, worry: 2, panic: 3 }[mood] || 0;
    for (const s of [-1, 1]) { x.save(); x.scale(s, 1); E([['M8.200 -1.400Q11.800 -2.600 11.800 1Q11.600 4.600 8.400 4.200Z', SKIN, INK]]); x.restore(); }
    const j = mood === 'panic' || mood === 'wow' ? 1.6 : 0; E([[`M-9 -3Q-9.400 5 -6.200 ${8 + j}Q-3.400 ${10.8 + j} 0 ${10.8 + j}Q3.400 ${10.8 + j} 6.200 ${8 + j}Q9.400 5 9 -3Q8.400 -10 0 -10Q-8.400 -10 -9 -3Z`, SKIN, INK]]);
    if (mood === 'uneasy' || mood === 'worry') E([['M-8 4Q-6.500 6 -4.500 5M8 4Q6.500 6 4.500 5', 0, '#e2a27c', 1.2]]);
    const look = mood === 'uneasy' ? 1.1 : mood === 'worry' ? 1.2 * Math.sin(t * 1.7) : 0;
    for (const s of [-1, 1]) { x.save(); x.translate(s * 4.4, 0.5);
      if (j) E([[O(0, 0, 2.7, 2.9), '#fff', INK, 0.9 * z], [O(0, 0.3, 1.05, 1.15), INK]]);
      else if (mood === 'glee') E([['M-2 .9Q0 -2 2 .9', 0, INK, 1.5 * z]]);
      else if (sweat) { x.save(); E([[O(0, 0, 2.3, 2.3), '#fff', INK, 0.8 * z]]); x.translate(look, 0.2); E([[O(0, 0, 1.05, 1.15), INK]]); x.restore(); }
      else E([[O(0, 0.3, 1.25, 1.3), INK]]);
      x.restore(); }
    E([['M-8.200 -2.700L-1 -2.700L-1 3.400L-8.200 3.400ZM1 -2.700L8.200 -2.700L8.200 3.400L1 3.400Z', 'rgba(255,255,255,.16)', INK, 1.5 * z], ['M-1 -.6Q0 -1.400 1 -.6M-8.200 -1L-9.600 -.4M8.200 -1L9.600 -.4', 0, INK, 1.4 * z], ['M-.9 4.700Q0 5.600 1 4.600', 0, LINE, 1.2]]);
    if (j) E([['M-3.600 7.400Q-3.400 6 0 6Q3.400 6 3.600 7.400Q3.800 11 0 11.200Q-3.800 11 -3.600 7.400Z', '#5b1d22', INK, 1], ['M-2.900 7Q0 6.300 2.900 7L2.600 7.800L-2.600 7.800Z', '#fff']]);
    else if (mood === 'glee') E([['M-4 5.900Q0 6.900 4 5.900Q3.600 9.800 0 9.900Q-3.600 9.800 -4 5.900Z', '#5b1d22', INK, 1.1], ['M-3.500 6.400Q0 7.200 3.500 6.400L3.100 7.500Q0 8.100 -3.100 7.500Z', '#fff']]);
    else if (mood === 'uneasy') E([['M-2.800 7.900Q-1 7 .4 7.900T3 7.200', 0, INK, 1.3 * z]]);
    else if (mood === 'worry') E([['M-3.300 8.300Q-2.300 6.600 -1.300 7.900T.7 7.900T2.700 7.900L3.400 7.300', 0, INK, 1.3 * z]]);
    else E([['M-3 7Q0 9.200 3 7', 0, INK, 1.3 * z]]);
    const hair = mood === 'panic' ? 'M-9.400 1.600Q-11.600 -3.400 -11 -8.600L-13.500 -13L-8.600 -12.400L-8 -18L-3.800 -14L-.6 -19.500L2.400 -14.300L7.600 -17.600L8 -12L13 -12L10.600 -3.400L9.400 1.600Q9 -1.600 7.900 -4.400L5.600 -3.200L3.300 -5.800L.8 -3.400L-1.800 -5.800L-4.300 -3.200L-6.700 -5Q-8.700 -2.600 -9.400 1.600Z' : 'M-9.400 1.600Q-11.600 -3.400 -10.600 -7.600Q-8.800 -13.400 -2.400 -13.800Q3.600 -15.600 8 -12Q11.800 -8.800 10.600 -3.400L9.400 1.600Q9 -1.600 7.900 -4.400L5.600 -3.200L3.300 -5.800L.8 -3.400L-1.800 -5.800L-4.300 -3.200L-6.700 -5Q-8.700 -2.600 -9.400 1.600Z';
    E([[hair, HAIR, INK], ['M-7.600 -7Q-5.600 -11 -1 -11.600M-2 -8.400Q1 -11.600 5.400 -11.400M4.400 -8Q6.600 -9.600 8.600 -8.600', 0, '#5d6980', 1.1]]);
    /* sweat: one drop for each fake that was caught */
    [[12.6, -5], [-12.8, -2.5], [13.6, 3.5]].slice(0, sweat).forEach(([a, b], i) => { const d = Kit.reduce ? 0.3 : (t * 0.55 + i * 0.37) % 1; x.save(); x.globalAlpha *= d > 0.8 ? (1 - d) * 5 : 1; x.translate(a, b + d * 5); E([['M0 -2.900Q2.200 .3 1.700 1.500Q1.100 2.700 0 2.700Q-1.100 2.700 -1.700 1.500Q-2.200 .3 0 -2.900Z', '#8fd3f2', INK, 0.8 * z]]); x.restore(); });
  }
  const POSE = {
    proud: { L: [-0.2, 0.8], R: [0.2, 0.8] }, uneasy: { L: [-0.2, 0.8], R: [0.16, 1.41] }, worry: { L: [-0.13, 1.36], R: [0.13, 1.36] },
    panic: { L: [-0.2, 1.62], R: [0.2, 1.62] }, glee: { L: [-0.4, 1.58], R: [0.4, 1.58] }, wow: { L: [-0.46, 1.12], R: [0.46, 1.12] },
  };
  /* o: { mood, L and R: other places for the hands, dip, waist: draw him only from the waist up }. bones: filled in for the elbow test */
  function body(x, k, o, t, bones) {
    const e = clamp(k * 0.014, 1, 2.2), d = o.dip || 0, S = q => [q[0] * k, -q[1] * k], pose = { ...POSE[o.mood] || POSE.proud, ...o };
    if (!o.waist) for (const s of [-1, 1]) {
      const f = [s * 0.11, 0.09], hip = [s * 0.082, 0.79 - d], kn = joint(hip, f, 0.353, 0.35, s), l = Math.hypot(f[0] - kn[0], f[1] - kn[1]) || 1, hem = [f[0] + (kn[0] - f[0]) / l * 0.085, f[1] + (kn[1] - f[1]) / l * 0.085];
      limb(x, [hem, f].map(S), [0.088 * k, 0.088 * k], '#f4f7fb', e);
      x.save(); x.translate(...S(f)); x.scale(k, k); art(x, [['M-.056 -.012Q-.09 .02 -.088 .06L.088 .06Q.09 .02 .056 -.012Q0 -.03 -.056 -.012Z', SHOE, INK], ['M-.092 .058L.092 .058L.09 .088L-.09 .088Z', '#2a1a12', INK], ['M-.02 .012h.04M-.024 .03h.048', 0, '#f4e3c8', 0.009]], e / k); x.restore();
      limb(x, [hip, kn, [hem[0], hem[1] + 0.05]].map(S), [0.17 * k, 0.142 * k, 0.12 * k], PANTS, e);
      /* a straight hem */ x.save(); x.translate(...S([hem[0], hem[1] + 0.02])); x.rotate(Math.atan2(f[0] - kn[0], kn[1] - f[1])  * -1); x.scale(k, k); art(x, [['M-.058 -.05L-.066 .014L.066 .014L.058 -.05Z', PANTS], ['M-.058 -.05L-.066 .014L.066 .014L.058 -.05', 0, INK]], e / k); x.restore();
    }
    const M = q => { x.save(); x.translate(0, d * k); x.scale(k, k); art(x, q, e / k); x.restore(); };
    M([['M-.168 -.87L-.17 -.74Q-.1 -.69 0 -.69Q.1 -.69 .17 -.74L.168 -.87Z', PANTS], ['M-.066 -1.270L-.062 -1.390L.062 -1.390L.066 -1.270Z', '#d3a681', INK], [BODY, TOP, INK],
      /* a white collar, a red bow tie and the guide's badge */
      ['M-.082 -1.310Q-.05 -1.260 0 -1.225L-.05 -1.170L-.115 -1.290ZM.082 -1.310Q.05 -1.260 0 -1.225L.05 -1.170L.115 -1.290Z', '#f4f7fb', INK], ['M0 -1.170V-.83', 0, TRIM, 0.012], [O(0, -1.05, 0.009), '#d5a53c'], [O(0, -0.95, 0.009), '#d5a53c'], ['M0 -1.225L-.058 -1.260V-1.190ZM0 -1.225L.058 -1.260V-1.190Z', '#c9443a', INK], [O(0, -1.225, 0.012), '#c9443a', INK], ['M.05 -1.130H.15V-1.080H.05Z', '#d5a53c', INK]]);
    const at = o.arms === 'behind' ? [] : [-1, 1];
    for (const s of at) {
      const sh = [s * 0.194, 1.204 - d], to0 = s < 0 ? pose.L : pose.R, to = [to0[0], to0[1] - d], el = elbow(sh, to, UP, FORE, s), l = Math.hypot(to[0] - el[0], to[1] - el[1]) || 1, f = [(to[0] - el[0]) / l, (to[1] - el[1]) / l], w = [el[0] + f[0] * FORE, el[1] + f[1] * FORE];
      if (bones) bones.push([sh, el, w, s]);
      const hanging = f[1] < -0.35, th = hanging ? s : -s, W = S([w[0] + f[0] * 0.012, w[1] + f[1] * 0.012]);
      hand(x, W, Math.atan2(-f[1], f[0]), 0.14 * k, th);
      limb(x, [sh, el, w].map(S), [0.122 * k, 0.106 * k, 0.088 * k], TOP, e);
      x.save(); x.translate(0, d * k); x.scale(k, k); x.clip(P(BODY)); x.scale(1 / k, 1 / k); x.fillStyle = TOP; x.beginPath(); x.arc(s * 0.194 * k, -1.204 * k, 0.061 * k + e * 1.3, 0, TAU); x.fill(); x.restore();
    }
    x.save(); x.translate(...S([0, 1.5 - d])); if (o.tilt) x.rotate(o.tilt); const r = 0.0132 * k; x.scale(r, r); face(x, o.mood, clamp(k * 0.013, 0.9, 2.2) / r, Math.max(1, 0.55 / r), t); x.restore();
  }
  /* him with a thin light edge */
  const lay = document.createElement('canvas'), cut = document.createElement('canvas');
  function man(x, px, py, k, o, t) {
    const z = x.getTransform().a, w = Math.ceil(1.5 * k * z), h = Math.ceil(2.05 * k * z);
    for (const c of [lay, cut]) if (c.width < w + 2 || c.height < h + 2) { c.width = Math.max(c.width, w + 2); c.height = Math.max(c.height, h + 2); }
    const g = lay.getContext('2d'), q = cut.getContext('2d');
    for (const v of [g, q]) { v.setTransform(1, 0, 0, 1, 0, 0); v.globalAlpha = 1; v.globalCompositeOperation = 'source-over'; v.clearRect(0, 0, w + 2, h + 2); }
    g.setTransform(z, 0, 0, z, w / 2, h - 0.08 * k * z); body(g, k, o, t); g.setTransform(1, 0, 0, 1, 0, 0);
    q.drawImage(lay, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#f4f7fb'; q.fillRect(0, 0, w + 2, h + 2);
    const W = w / z, H = h / z, X = px - W / 2, Y = py - H + 0.08 * k, m = clamp(k * 0.011, 1.2, 2);
    for (let i = 0; i < 12; i++) { const a = i * TAU / 12; x.drawImage(cut, 0, 0, w, h, X + m * Math.cos(a), Y + m * Math.sin(a), W, H); } x.drawImage(lay, 0, 0, w, h, X, Y, W, H);
  }

  /* a speech bubble with its lower edge at y1 and a tail to (tx, ty). l: its left edge */
  function bubble(x, rows, l, y1, tx, ty, s, W) {
    const w = Math.max(...rows.map(q => width(x, q, s, 700))) + 22, h = rows.length * (s + 4.5) + 14, y = y1 - h; l = clamp(l, 6, W - w - 6); const a = clamp(tx, l + 18, l + w - 18); x.lineJoin = 'round'; x.fillStyle = '#fffaf0'; x.strokeStyle = INK; x.lineWidth = 2.4;
    rr(x, l, y, w, h, 11); x.stroke(); x.beginPath(); x.moveTo(a - 7, y1 - 1.5); x.lineTo(tx, ty); x.lineTo(a + 7, y1 - 1.5); x.stroke(); x.fill(); rr(x, l, y, w, h, 11); x.fill(); rows.forEach((q, i) => txt(x, q, l + w / 2, y + 7.5 + (i + 0.5) * (s + 4.5), { a: 'center', s, w: 700, c: INK })); return [l, y, l + w, y1];
  }
  return { INK, O, art, box, dot, find, FIND, man, body, bubble, POSE };
})();

/* ---------- the game ---------- */
if (MuseumArt) {
const { $, TAU, clamp, mix, txt, width, rr, line, reduce } = Kit, R = MuseumRounds, A = MuseumArt, INK = A.INK, GOLD = '#ffd60a', PAPER = '#fffaf0', GREY = '#5a6475';
const J = { n: 0, st: 'aim', t: 0, set: [], at: [], on: [], sel: 0, stamp: -1, bad: 0, start: 0, drag: null, r: null, since: 0, mug: 0, tours: 0 }; let geo = null, clock = 0, quietKey = 0;
const sfx = typeof Sfx !== 'undefined' && Sfx.bank ? Sfx : null; if (sfx) sfx.use('tick', 'smack', 'tink', 'clunk', 'whump'); const play = (n, o) => { if (sfx) sfx.play(n, o); };
const num = v => { const q = Math.abs(v) < 100 && v % 1 ? (+v).toFixed(1) : String(Math.round(v)); return q.length > 4 && !/\./.test(q) ? q.replace(/\B(?=(\d{3})+$)/g, '\u00a0') : q; };
const round = () => R.ROUNDS[J.n], years = v => num(v) + '\u00a0' + round().unit, label = f => `${num(f.from)} to ${num(f.to)} ${round().unit}`;
const FR = { 1: 'All', 2: '½', 4: '¼', 8: '⅛', 16: '1/16', 32: '1/32' }, WORD = { 1: 'all of it', 2: '1 of every 2', 4: '1 of every 4', 8: '1 of every 8', 16: '1 of every 16', 32: '1 of every 32' };
const left = f => ({ part: () => f.show === 1 ? 'all of it left' : FR[f.show] + ' left', count: () => f.show.toFixed(2) + ' per min', left: () => f.show.toFixed(1) + '% left', graph: () => 'see the graph' })[round().kind]();

/* ---- rounds ---- */
const TASK = [
  'Mr. Li approved four finds for the museum, and one of them is a fake. All four look right, so only their ages can tell. Work out how old each one is from the fraction of carbon-14 that’s left. The fake is the one whose age doesn’t fit its label.',
  'This time a Geiger counter measures the activity A. It halves in every half-life, just like the amount. Something living has A₀ = 13.6 decays per minute in each gram of carbon.',
  'Four finds, and not all with the same isotope. Look at each half-life before you decide what is old.',
  'These are rocks, so carbon-14 is no use. The lab dated crystals in them with much slower isotopes. Read the amount left off the graph: the red line lies exactly on a grid line. Ages are in million years.',
];
const OPEN = ['Everything here is real. I checked it myself.', 'One fake. It could happen to anybody!', 'Two fakes. Is it getting warm in here?', 'Three fakes. The museum board is on its way!'];
/* after a win: what he says, and what was wrong with the fake. Any find can be the fake, so none of this is ever shown before */
const CAUGHT = [['But I wrote that label myself!', 'The seller had five stars!', 'It came with a certificate. In crayon.'], ['It was on our poster!', 'I told a whole school trip about it.', 'I named my cat after that one.'], ['That was half of my budget!', 'My mother bought a ticket to see it.', 'I even gave it its own lamp.'], ['I have to stop buying rocks online.', 'My museum licence! It’s gone, isn’t it?', 'The museum board saw everything.']];
const wrong = f => { const young = f.t < f.from; return { win: `Fake! Find ${J.set.indexOf(f) + 1} is too ${young ? 'young' : 'old'} for its label`, now: `Real ${f.m}, false label`, why: `Something as old as the label says would have ${young ? 'less' : 'more'} ${R.ISO[f.iso].n.toLowerCase()} left.` }; };
const MISS = ['A half-life never lies. Sadly.', 'Mind the floor! That flag was sharp.', 'My museum, my flags, my headache.'], REAL = ['Ha! That one is real. I think.', 'Phew. That one is real!', 'See? I do get some of them right!'];
function setVal(v) { /* the slider and its number box at exactly v, also between two steps of the slider */
  const r = $('gd'), b = $('ty-gd'); quietKey = 1; if (b && r.step !== 'any') { b.value = String(+r.max * 0.123); b.dispatchEvent(new Event('input', { bubbles: true })); } Game.set('gd', v); quietKey = 0; }
function fresh(n) {
  J.n = n; const r = round();
  for (let i = 0; i < 40; i++) { J.set = R.deal(n, Game.rnd, Game.pick); const id = J.set.map(f => f.id + f.show).sort().join(); if (id !== J.key) { J.key = id; break; } }
  J.start = R.start(n, J.set); J.at = J.set.map(() => J.start); J.on = J.set.map(() => false); J.stamp = -1; J.bad = 0; J.li = OPEN[n]; J.r = null; J.mug = 0;
  const g = $('gd'); g.min = 0; g.max = r.max; g.step = r.step; $('gnote').textContent = TASK[n]; $('gout').textContent = ''; J.st = 'aim'; choose(0); aim();
}
function choose(i) { if (J.st === 'run') return; J.sel = i; J.since = clock; $('gdl').textContent = `Age of find ${i + 1}` + (round().unit === 'years' ? '' : ', in million years'); setVal(J.at[i]); buttons(); }
const all = () => J.on.every(Boolean);
function buttons() {
  const aimed = J.st === 'aim'; if (aimed) $('ggo').textContent = all() ? 'Open the doors' : 'Place it'; $('gst').textContent = J.stamp === J.sel && J.stamp >= 0 ? 'Take stamp off' : 'Stamp FAKE'; $('gst').disabled = !aimed;
  if (aimed) Game.say(`Round ${J.n + 1} of 4: ` + (!all() ? 'date all four finds' : J.stamp < 0 ? 'choose the fake and stamp it' : 'open the doors when you’re sure')); tiles();
}
function tiles() {
  const h = J.set.map((f, i) => `<div class="tile"${i === J.sel ? ' style="outline:2px solid var(--cy,#22b8f0)"' : ''}><span>${i + 1}. ${f.s}: ${left(f)}${round().kind === 'graph' ? `<span style="position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden">, ${f.show}% left</span>` : ''}</span><b>${J.on[i] ? years(J.at[i]) : 'Not dated yet'}${J.stamp === i ? ' · FAKE' : ''}</b></div>`).join('');
  const e = $('glist'); if (e._h !== h) e.innerHTML = e._h = h;
}
function aim() { J.st = 'aim'; J.t = 0; $('gd').disabled = $('ggo').disabled = $('gnew').disabled = false; if (sfx) sfx.cut(); buttons(); }
function stamp() { if (J.st !== 'aim') return; J.stamp = J.stamp === J.sel ? -1 : J.sel; J.hit = clock; play('smack', { k: 0.6 }); buttons(); }
function place(i, v) { J.at[i] = v; J.on[i] = true; }
function go() {
  if (J.st === 'run') return; if (J.st === 'won') { if (J.n === 3) J.tours++; return fresh((J.n + 1) % 4); } if (J.st === 'out') return fresh(J.n); if (J.st === 'lost') { J.li = OPEN[J.n]; $('gout').textContent = ''; J.r = null; return aim(); }
  if (!all()) { place(J.sel, +$('gd').value); play('tick', { k: 0.7 }); const k = [1, 2, 3].map(q => (J.sel + q) % 4).find(q => !J.on[q]); return k === undefined ? buttons() : choose(k); }
  if (J.stamp < 0) { J.nag = clock; Game.say(`Round ${J.n + 1} of 4: first stamp the find you think is fake`); return; }
  J.r = R.judge(J.n, J.set, J.at, J.stamp); J.st = 'run'; J.t = 0; J.seen = -1; J.long = 3; $('gd').disabled = $('ggo').disabled = $('gnew').disabled = $('gst').disabled = true; Game.say('The visitors are coming in...'); if (sfx) sfx.ready(0.1); $('gout').textContent = '';
}
function end() {
  const r = J.r, f = J.set[J.stamp], won = r.won; if (!won) J.bad++; J.st = won ? 'won' : J.bad >= 3 ? 'out' : 'lost'; Game.done(won);
  const off = r.off === 1 ? 'one of the dates is off' : `${['', '', 'two', 'three', 'all four'][r.off]} of the dates are off`.replace('all four of the', 'all four');
  Game.say(won ? wrong(f).win : r.right || r.off > 1 ? off[0].toUpperCase() + off.slice(1) : r.off ? `Find ${J.stamp + 1} is real, and ${off}` : `Your dates are right, but find ${J.stamp + 1} is real`, won ? 'win' : 'miss');
  J.li = won ? Game.pick(CAUGHT[J.n]) : r.off === 0 ? Game.pick(REAL) : Game.pick(MISS); if (won) { J.sel = J.stamp; play('whump', { k: 0.7 }); }
  $('ggo').disabled = $('gnew').disabled = false; $('ggo').textContent = won ? J.n === 3 ? 'New tour' : 'Next round' : J.st === 'out' ? 'New finds' : 'Try again'; tiles();
  if (won) work(); else $('gout').innerHTML = `<p class="note">${J.st === 'out' ? 'That was the third try, so four new finds are coming.' : (J.bad === 1 ? 'Two more tries' : 'One more try') + ' with these finds.' + (r.off ? ' Red flags stand in the wrong place.' : ' Every flag is right, so the fake is another one.')}</p>`;
}
/* after a win only: his method with this round's numbers */
function work() {
  const k = round().kind, row = f => { const h = `h = ${num(R.ISO[f.iso].h)}`, p = k === 'count' ? `${f.show.toFixed(2)}/13.6` : k === 'left' ? (f.show / 100).toFixed(3) : (f.show / 100).toFixed(2);
    return k === 'part' ? `A/A₀ = ${f.show === 1 ? 1 : '1/' + f.show} = (½)${{ 1: '⁰', 2: '¹', 4: '²', 8: '³', 16: '⁴', 32: '⁵' }[f.show]}, t = ${f.t / R.ISO.C14.h}h` : `${h}, A/A₀ = ${p}`; };
  $('gout').innerHTML = `<p class="formula">${k === 'part' ? 'A = A₀(½)<sup>t/h</sup>' : 't = h log(A/A₀) / log 0.5'}</p><div class="tiles">` + J.set.map((f, i) => `<div class="tile"><span>${i + 1}. ${row(f)}</span><b>t = ${years(+f.t.toPrecision(3))}</b></div>`).join('') + '</div>';
}
$('ggo').onclick = go; $('gst').onclick = stamp; $('gnew').onclick = () => { if (J.st !== 'run') fresh(J.n); };
$('gd').addEventListener('input', () => { if (quietKey || J.st !== 'aim') return; J.at[J.sel] = +$('gd').value; J.mug = 0; tiles(); });

/* ---- by finger, mouse and keyboard ---- */
const view = $('view'), snap = v => { const s = round().max / 300; return clamp(Math.round(v / s) * s, 0, round().max); }, val = px => snap((px - geo.x0) / (geo.x1 - geo.x0) * round().max);
const caseAt = (a, b) => geo ? geo.cases.findIndex(q => a >= q[0] && a <= q[0] + q[2] && b >= q[1] && b <= q[1] + q[3]) : -1, onLine = (a, b) => geo && b > geo.ty && b < geo.H, onMug = (a, b) => geo && a >= geo.mug[0] && a <= geo.mug[0] + geo.mug[2] && b >= geo.mug[1] && b <= geo.mug[1] + geo.mug[3];
const pinAt = a => { let k = -1, near = 24; geo.pins.forEach((q, i) => { if (q !== null && J.on[i] && Math.abs(q - a) < near) { near = Math.abs(q - a); k = i; } }); return k; };
if (window.dragOn) dragOn(view, e => { if (!Game.on || J.st !== 'aim' || !geo) return false; const [a, b] = Kit.at(view, e); return caseAt(a, b) >= 0 || onLine(a, b); });
view.addEventListener('pointerdown', e => {
  if (!Game.on || !geo) return; const [a, b] = Kit.at(view, e), i = caseAt(a, b); if (onMug(a, b)) { J.mug = J.mug ? 0 : 1; if (J.mug) play('tink', { k: 0.5 }); return; } if (J.st !== 'aim') { if (i >= 0 && J.st !== 'run') { J.sel = i; J.since = clock; } return; }
  if (i >= 0) { J.mug = 0; choose(i); J.drag = { i, a, b, x: a, y: b, go: false }; }
  else if (onLine(a, b)) { const k = pinAt(a); if (k >= 0) choose(k); J.drag = { i: J.sel, a, b, x: a, y: b, go: k < 0 }; if (k < 0) slide(a); }
  if (J.drag) { try { view.setPointerCapture(e.pointerId); } catch (q) {} }
});
function slide(a) { const v = val(a); J.at[J.drag.i] = v; setVal(v); tiles(); }
view.addEventListener('pointermove', e => {
  if (!Game.on || !geo) return; const [a, b] = Kit.at(view, e), d = J.drag; if (!d) { view.style.cursor = J.st === 'aim' && (caseAt(a, b) >= 0 || onLine(a, b)) ? 'grab' : onMug(a, b) ? 'pointer' : 'default'; return; }
  d.x = a; d.y = b; if (!d.go && Math.hypot(a - d.a, b - d.b) > 6) d.go = true; if (d.go) { view.style.cursor = 'grabbing'; if (b > geo.ty - 30) slide(a); }
});
const drop = ok => { const d = J.drag; J.drag = null; if (!d) return; view.style.cursor = 'grab'; if (ok && d.go && d.y > geo.ty - 30 && J.st === 'aim') { place(d.i, +$('gd').value); play('tick', { k: 0.7 }); buttons(); } };
view.addEventListener('pointerup', () => drop(true)); view.addEventListener('pointercancel', () => drop(false));
addEventListener('keydown', e => {
  if (!Game.on || J.st !== 'aim' || e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName) || document.querySelector('.gi-on')) return;
  if (/^[1-4]$/.test(e.key)) { choose(+e.key - 1); e.preventDefault(); } else if (e.target === view && /^Arrow(Left|Right)$/.test(e.key)) { const s = round().step * (e.shiftKey ? 10 : 1); setVal(clamp(J.at[J.sel] + (e.key === 'ArrowRight' ? s : -s), 0, round().max)); J.at[J.sel] = +$('gd').value; tiles(); e.preventDefault(); } else if (e.target === view && e.key === 'Enter') { go(); e.preventDefault(); } else if (e.target === view && /^f$/i.test(e.key)) stamp();
});

/* ---- the picture ---- */
const cutUp = (x, t, w, s, q = 700) => { const rows = ['']; for (const v of t.split(' ')) { const u = rows[rows.length - 1], n = u ? u + ' ' + v : v; if (u && width(x, n, s, q) > w) rows.push(v); else rows[rows.length - 1] = n; } return rows; };
const wrap = (x, t, w, s, q) => { const n = cutUp(x, t, w, s, q).length; let v = width(x, t, s, q) / n; while (v < w && cutUp(x, t, v, s, q).length > n) v += 3; return cutUp(x, t, Math.min(v, w), s, q); };
const T = (x, t, a, b, s, w = 600, c = INK, al = 'left') => txt(x, t, a, b, { s, w, c, a: al });
const badge = (x, a, b, r, n, c = INK, t = '#fff', e = '#fff') => { A.dot(x, a, b, r, c, e, 1.6); T(x, String(n), a, b + 0.5, r * 1.25, 800, t, 'center'); };
const tick = (x, a, b, r, ok) => { A.dot(x, a, b, r, ok ? '#1f8a4c' : '#c9443a', '#fff', 1.8); x.strokeStyle = '#fff'; x.lineWidth = r * 0.28; x.lineCap = x.lineJoin = 'round'; x.beginPath(); if (ok) { x.moveTo(a - r * 0.45, b); x.lineTo(a - r * 0.1, b + r * 0.36); x.lineTo(a + r * 0.48, b - r * 0.38); } else { x.moveTo(a - r * 0.36, b - r * 0.36); x.lineTo(a + r * 0.36, b + r * 0.36); x.moveTo(a + r * 0.36, b - r * 0.36); x.lineTo(a - r * 0.36, b + r * 0.36); } x.stroke(); };
const inked = (x, a, b, s, k = 1) => { x.save(); x.translate(a, b); x.rotate(-0.16); x.scale(k, k); const w = width(x, 'FAKE', s, 850) + s * 0.8, h = s * 1.45; rr(x, -w / 2, -h / 2, w, h, s * 0.25); x.fillStyle = 'rgba(255,250,240,.94)'; x.fill(); x.strokeStyle = '#c9252d'; x.lineWidth = s * 0.15; x.stroke(); T(x, 'FAKE', 0, s * 0.05, s, 850, '#c9252d', 'center'); x.restore(); };

/* the gallery: a green wall with a rail and panels, and a wooden floor */
function hall(G) { Game.put(G.x, Game.sheet(G.x, 'museum', [G.ty, G.nar].join(), G.W, G.H, g => {
  const { W, H, ty, hd } = G, fl = ty - (G.nar ? 10 : 26); g.fillStyle = '#2c5650'; g.fillRect(0, 0, W, H); g.fillStyle = '#254a45'; const n = Math.max(3, Math.round(W / 210)), w = W / n; for (let i = 0; i < n; i++) { rr(g, i * w + 12, hd + 14, w - 24, fl - hd - 40, 4); g.strokeStyle = '#234640'; g.lineWidth = 3; g.stroke(); }
  g.fillStyle = '#1f3f3a'; g.fillRect(0, fl - 13, W, 13); g.fillStyle = '#6f4a2a'; g.fillRect(0, fl, W, H - fl); g.fillStyle = '#5d3d22'; for (let i = 0; i < W; i += 74) g.fillRect(i + 30, fl, 2, ty - fl);
  g.fillStyle = '#8a5a30'; g.fillRect(0, ty, W, H - ty); g.fillStyle = INK; g.fillRect(0, ty - 1, W, 2);
}), 0, 0); }

function cases(G) {
  const { x, low } = G, nar = G.nar || low, run = J.st === 'run', done = J.r && !run && J.st !== 'aim', s = nar ? 12.5 : 14;
  G.cases.forEach(([a, b, w, h], i) => {
    const f = J.set[i], on = J.sel === i && J.st !== 'run', base = nar ? 9 : 26, open = J.st === 'won' && f.fake, shake = open && !reduce ? Math.sin(clock * 22) * Math.max(0, 1 - (clock - J.since0) / 0.9) * 2 : 0;
    A.box(x, a, b, w, h, 7, '#6d4526', INK, 2); A.box(x, a + 5, b + 5, w - 10, h - base - 7, 4, open ? '#ffe9b0' : on ? '#fff3cf' : '#d9e6e4', INK, 1.4); if (on) { rr(x, a - 2.5, b - 2.5, w + 5, h + 5, 9); x.strokeStyle = GOLD; x.lineWidth = 3; x.stroke(); }
    const cx = a + w / 2, cy = b + 5 + (h - base - 7) / 2 + 2, z = Math.min(w - 20, h - base - 20), taken = J.drag && J.drag.go && J.drag.i === i;
    x.fillStyle = 'rgba(20,29,43,.13)'; x.beginPath(); x.ellipse(cx, cy + z * 0.47, z * 0.44, z * 0.06, 0, 0, TAU); x.fill(); if (taken) x.globalAlpha = 0.28; A.find(x, f.art, cx + shake, cy - (open ? 3 : 0), z); x.globalAlpha = 1;
    if (!nar) T(x, f.s, cx, b + h - base / 2 - 0.5, s, 700, '#fff3df', 'center');
    badge(x, a + (nar ? 12 : 15), b + (nar ? 12 : 15), nar ? 9.5 : 11.5, i + 1, on ? GOLD : INK, on ? INK : '#fff', on ? INK : '#fff');
    if (J.stamp === i) inked(x, cx, cy + z * 0.12, nar ? 15 : 21, reduce ? 1 : 1 + 0.7 * Math.max(0, 1 - (clock - (J.hit || -9)) / 0.16));
    if (done && J.on[i]) tick(x, a + w - (nar ? 11 : 15), b + (nar ? 11 : 15), nar ? 8.5 : 11, J.r.ok[i]);
  });
  /* Mr. Li's own mug, under glass */
  const [a, b, w, h] = G.mug, m = a + w / 2, z = Math.min(w - 8, h * 0.44), y1 = b + h - (nar ? 13 : 30); A.box(x, a + 2, y1, w - 4, b + h - y1, 3, '#6d4526', INK, 1.6); x.beginPath(); x.moveTo(a + 5, y1); x.lineTo(a + 5, b + w * 0.44); x.arc(m, b + w * 0.44 + 2, w / 2 - 5, Math.PI, 0); x.lineTo(a + w - 5, y1); x.closePath(); x.fillStyle = 'rgba(217,236,240,.3)'; x.fill(); x.strokeStyle = '#d8ecef'; x.lineWidth = 1.8; x.stroke(); A.find(x, 'mug', m + 1, y1 - z * 0.42 - 2, z);
  if (!nar) { T(x, 'Mug, last', m, y1 + 10, 12, 700, '#fff3df', 'center'); T(x, 'Tuesday', m, y1 + 22, 12, 700, '#fff3df', 'center'); }
}

/* ---- what the lab measured ---- */
const mess = Array.from({ length: 32 }, (_, i) => i).sort((a, b) => (a * 13 + 5) % 32 - (b * 13 + 5) % 32);
const GAUGE = {
  part(x, a, b, w, h, f, nar) {
    A.box(x, a, b, w, h, 8, '#14233c', INK, 1.6); const s = nar ? 12 : 13.5, foot = s + 12, c = Math.min((w - 14) / 8, (h - foot - 8) / 4), gx = a + (w - 8 * c) / 2, gy = b + 7 + (h - foot - 8 - 4 * c) / 2, n = Math.round(32 * f.part);
    for (let i = 0; i < 32; i++) { const k = (mess[i] + J.sel * 7) % 32, u = gx + (k % 8 + 0.5) * c, v = gy + ((k >> 3) + 0.5) * c, r = c * 0.36; A.dot(x, u, v, r, i < n ? '#ffd60a' : '#2a3b5a', i < n ? '#fff6c8' : '#3c5075', 1.2); }
    const t = nar ? f.show === 1 ? 'All still carbon-14' : FR[f.show] + ' still carbon-14' : 'still carbon-14', q = width(x, t, s, 600) + 16; A.dot(x, a + (w - q) / 2 + 4, b + h - foot / 2 - 1, 5, '#ffd60a', '#fff6c8', 1); T(x, t, a + (w - q) / 2 + 16, b + h - foot / 2 - 0.5, s, 600, '#d5e2f5');
  },
  count(x, a, b, w, h, f, nar, t) {
    A.box(x, a, b, w, h, 10, '#e0a92c', INK, 2); const s = nar ? 12 : 13.5, dh = nar ? 27 : 36, cx = a + w / 2, m = 8, y = b + h - dh - m; A.box(x, a + m, y, w - 2 * m, dh, 6, '#16301f', INK, 1.6); T(x, f.show.toFixed(2), cx - (nar ? 26 : 34), y + dh / 2 + 1, nar ? 18 : 24, 800, '#8dff9e', 'center'); T(x, 'per min', cx + (nar ? 8 : 12), y + dh / 2 + 1, s, 700, '#8dff9e');
    const r = Math.min(w / 2 - m - 6, y - b - 20), py = y - 9, wob = reduce ? 0 : 0.035 * Math.sin(t * 9 + J.sel) + 0.025 * Math.sin(t * 23), g = v => Math.PI * (1 + clamp(v / 15, 0, 1)); x.beginPath(); x.arc(cx, py, r + 5, Math.PI, 0); x.closePath(); x.fillStyle = '#fbf6e6'; x.fill(); x.strokeStyle = INK; x.lineWidth = 1.6; x.stroke();
    for (let v = 0; v <= 15; v += 2.5) { const c = Math.cos(g(v)), d = Math.sin(g(v)); line(x, [[cx + c * r, py + d * r], [cx + c * (r - 7), py + d * (r - 7)]], INK, v % 5 ? 1.2 : 2); if (!(v % (r < 58 ? 15 : 5))) T(x, String(v), cx + c * (r - 16), clamp(py + d * (r - 16), 0, py - 6), nar ? 12 : 12.5, 700, INK, 'center'); }
    const q = g(f.show) + wob; line(x, [[cx, py], [cx + Math.cos(q) * (r - 5), py + Math.sin(q) * (r - 5)]], '#c9252d', 2.6); A.dot(x, cx, py, 4.5, INK); const lit = (Math.sin(t * 37.7 + J.sel) + Math.sin(t * 61.3)) / 2 > 1 - f.show / 13.6 * 0.75; A.dot(x, a + w - 14, b + 14, 5, lit ? '#ff5a4d' : '#7c4a1c', INK, 1.4);
  },
  left(x, a, b, w, h, f, nar) {
    A.box(x, a, b, w, h, 8, '#14233c', INK, 1.6); const s = nar ? 12 : 13.5, big = nar ? 25 : 34; T(x, f.show.toFixed(1) + '%', a + w / 2, b + h * 0.3, big, 850, GOLD, 'center'); T(x, 'still left', a + w / 2, b + h * 0.3 + big * 0.5 + s * 0.8, s, 600, '#d5e2f5', 'center');
    const y = b + h - (nar ? 34 : 42), hh = nar ? 11 : 15, l = a + 14, q = w - 28; A.box(x, l, y, q, hh, 4, '#2a3b5a', '#5d7499', 1.2); if (f.part * q > 1) { x.save(); rr(x, l, y, q, hh, 4); x.clip(); x.fillStyle = GOLD; x.fillRect(l, y, q * f.part, hh); x.restore(); } T(x, '0', l, y + hh + 11, s - 1, 600, '#d5e2f5', 'center'); T(x, '100%', l + q, y + hh + 11, s - 1, 600, '#d5e2f5', 'right');
  },
  graph(x, a, b, w, h, f, nar) {
    A.box(x, a, b, w, h, 6, '#fff', INK, 1.4); const s = nar ? 11.5 : 12.5, l = a + (nar ? 37 : 43), t = b + (nar ? 27 : 31), q = a + w - 9 - l, d = b + h - (nar ? 21 : 25) - t, X = v => l + v / 4.6 * q, Y = p => t + (1 - p) * d;
    T(x, 'Amount left. Each line is 5%', a + 8, b + (nar ? 11 : 13), s + 0.5, 700); for (let p = 0; p <= 100; p += 5) { const major = p % 10 === 0; line(x, [[l, Y(p / 100)], [l + q, Y(p / 100)]], major ? '#a9b4c6' : '#dbe1ea', 1); if (!(p % 20)) T(x, p + '%', l - 5, Y(p / 100), s, 600, '#33415c', 'right'); }
    line(x, [[l, t], [l, t + d], [l + q, t + d]], INK, 1.8); const c = []; for (let v = 0; v <= 4.6; v += 0.04) c.push([X(v), Y(0.5 ** v)]); line(x, c, '#2f6fb5', 2.6);
    /* the coffee: nobody can read the times any more */
    const cs = nar ? 11 : 12, rx = Math.max(q * 0.36, width(x, 'Time (coffee, sorry)', cs, 700) / 2 + 9), m = Math.min(l + q * 0.56, a + w - rx - 4), n = t + d + (nar ? 9 : 11); x.fillStyle = '#b98a5a'; x.beginPath(); x.ellipse(m, n, rx, nar ? 8 : 9.5, 0.02, 0, TAU); x.fill(); x.strokeStyle = '#7a4a2b'; x.lineWidth = 1.6; x.stroke(); T(x, 'Time (coffee, sorry)', m, n + 0.5, cs, 700, '#3c2412', 'center');
    line(x, [[l, Y(f.part)], [l + q, Y(f.part)]], '#c9252d', 1.5, [5, 4]); A.dot(x, X(f.t / R.ISO[f.iso].h), Y(f.part), nar ? 4.2 : 5, '#c9252d', '#fff', 1.4);
  },
};

/* the lab's card for the find that is chosen, and after a win what the fake really was */
function card(G) {
  const { x, nar, low, t } = G, [a, b, w, h] = G.card, f = J.set[J.sel], k = round().kind, iso = R.ISO[f.iso], tell = J.st === 'won' && f.fake; A.box(x, a, b, w, h, 8, PAPER, INK, 2);
  const s = nar || low ? 13 : 15.5, p = nar || low ? 10 : 16;
  if (tell) { const z = nar ? 54 : Math.min(110, h - 40), q0 = wrong(f), rows = wrap(x, q0.why, (nar ? w - 122 : w - z - p * 3), s, 500), y0 = b + (nar ? G.bub + 16 : low ? 16 : 28); if (!nar) { A.find(x, f.art, a + p + z / 2, b + h / 2, z); } const l = nar ? a + p : a + p * 2 + z; T(x, q0.now, l, y0, nar || low ? 14.5 : 18.5, 800, '#a3201f'); if (low) { rows.forEach((q, i) => T(x, q, l, y0 + 20 + i * 17, s, 500)); return; } const st = s + (nar ? 4 : 6.5), y1 = y0 + (nar || low ? 21 : 29); T(x, 'Label: ' + label(f), l, y1, s, 600, '#7a4d00'); T(x, `Real age: ${'about ' + years(+f.t.toPrecision(3))}`, l, y1 + st, s, 800); rows.forEach((q, i) => T(x, q, l, y1 + st * (2.25 + i), s, 500)); return; }
  const sy = nar ? 19 : low ? clamp((h - 28) / 4.1, 17, 26) : Math.min(28, (h - 24) / 5.4), y = b + (nar || low ? 15 : 24); badge(x, a + p + 9, y, nar ? 9.5 : 11.5, J.sel + 1, INK, '#fff', INK); T(x, f.n, a + p + (nar ? 24 : 29), y, nar ? 14.5 : low ? 14.5 : 18, 800);
  T(x, 'Label: ' + label(f) + ' old', a + p, y + sy + (nar ? 1 : 3), s, 600, '#7a4d00'); const y3 = y + 2 * sy + (nar ? 2 : 5), n1 = iso.n + ', '; const w1 = T(x, n1, a + p, y3, s, 600); T(x, `h = ${num(iso.h)} ${round().unit}` + (nar && k === 'count' ? ', A₀ = 13.6 per min' : ''), a + p + w1, y3, s, 800);
  const W1 = G.W - G.colw + 6, [gx, gy, gw, gh] = nar ? [a + p, y3 + 13, w - p * 2 - G.liw, b + h - y3 - 13 - p] : G.side ? [W1, G.hd + 7, G.W - W1 - 8, G.ty - G.hd - 14] : [a + w - p - G.gw, b + (low ? 8 : 12), G.gw, h - (low ? 16 : 24)]; geo.gauge = [gx, gy, gw, gh]; GAUGE[k](x, gx, gy, gw, gh, f, nar || low, t);
  if (nar) return; const rows = k === 'part' ? [f.show === 1 ? 'All of its carbon-14 is left' : `${FR[f.show]} of its carbon-14 is left`, f.show === 1 ? '' : `(${WORD[f.show]} atoms)`] : k === 'count' ? [`A = ${f.show.toFixed(2)} decays per minute`, 'Living: A₀ = 13.60 per minute'] : k === 'left' ? [`${f.show.toFixed(1)}% of its ${iso.n.toLowerCase()} is left`, ''] : ['Read the amount left', 'off the graph'];
  rows.forEach((q, i) => { if (q) T(x, q, a + p, y3 + sy * (1.25 + i * 0.92), i && k !== 'count' && k !== 'graph' ? s - 1 : s + (i ? 0 : 1), i && k !== 'graph' ? 600 : 800, i && k !== 'graph' ? GREY : INK); });
}

function timeline(G) {
  const { x, W, H, ty, x0, x1, low } = G, nar = G.nar, r = round(), f = J.set[J.sel], X = v => x0 + v / r.max * (x1 - x0), ay = ty + (low ? 55 : nar ? 62 : 68), py = ty + (low ? 34 : nar ? 37 : 41), s = nar || low ? 12 : 13.5, run = J.st === 'run', scan = run ? clamp(J.t / 2, 0, 1.02) : J.r && J.st !== 'aim' ? 2 : -1, cr = low ? 10.5 : nar ? 11.5 : 13.5;
  A.box(x, 5, ty + 5, W - 10, H - ty - 9, 6, '#f7eeda', INK, 1.6);
  const cap = J.n === 0 && !J.on.some(Boolean) && J.st === 'aim' ? 'Drag a find down here, or set its age below' : nar ? 'Gold: the age on the label' : 'Gold: the age on the label of the find you chose'; const pull = J.drag && J.drag.go && J.drag.y > ty - 30; if (!pull) T(x, cap, 15, ty + (low ? 14 : nar ? 16 : 18), s, 600, '#6b5330'); if (!pull && (!nar || cap.length < 30)) T(x, r.unit + ' ago', W - 15, ty + (low ? 14 : nar ? 16 : 18), s, 700, '#6b5330', 'right');
  A.box(x, X(f.from), ay - 7, Math.max(3, X(f.to) - X(f.from)), 14, 3, '#ffcf4d', '#a87a12', 1.2);
  line(x, [[x0 - 6, ay], [x1 + 6, ay]], INK, 2.4); for (let v = 0; v <= r.max; v += r.ticks / (r.ticks === 1000 && r.max === 6000 ? 2 : 1)) { const big = !(v % r.ticks) && !(nar && r.max === 30000 && v % 10000); line(x, [[X(v), ay - (big ? 6 : 4)], [X(v), ay + (big ? 6 : 4)]], INK, big ? 2 : 1.4); if (big) T(x, v ? num(v) : 'today', v ? X(v) : Math.max(X(0), 26), ay + (low ? 15 : nar ? 17 : 19), s, 600, INK, 'center'); }
  /* the flags: their numbers stand side by side where the dates are close together */
  const show = J.set.map((_, i) => J.on[i] || i === J.sel && J.st === 'aim'), order = [0, 1, 2, 3].filter(i => show[i]).sort((p, q) => J.at[p] - J.at[q]), pos = order.map(i => X(J.at[i])), gap = 2 * cr + 4; for (let k = 0; k < 30; k++) for (let i = 1; i < pos.length; i++) { const o = gap - (pos[i] - pos[i - 1]); if (o > 0) { pos[i - 1] -= o / 2; pos[i] += o / 2; } } const lo = pos.length ? Math.max(0, 8 + cr - pos[0]) : 0, hi = pos.length ? Math.max(0, pos[pos.length - 1] - (W - 8 - cr)) : 0; geo.pins = [null, null, null, null];
  order.map((i, k) => [i, pos[k] + lo - hi]).sort((p, q) => (p[0] === J.sel) - (q[0] === J.sel)).forEach(([i, a]) => {
    geo.pins[i] = a; const ghost = !J.on[i], past = scan > J.at[i] / r.max, ok = J.r && J.r.ok[i], on = i === J.sel && J.st === 'aim', c = past ? ok ? '#1f8a4c' : '#c9443a' : on ? GOLD : INK, tip = X(J.at[i]);
    line(x, [[a, py + cr], [tip, ay]], INK, 3.6, ghost ? [4, 4] : 0); if (!ghost) line(x, [[a, py + cr], [tip, ay]], past ? c : '#fff', 1.4); A.dot(x, tip, ay, 3.6, past ? c : on ? GOLD : '#fff', INK, 1.6);
    x.globalAlpha = ghost ? 0.75 : 1; badge(x, a, py, cr, i + 1, c, on && !past ? INK : '#fff', on && !past ? INK : '#fff'); x.globalAlpha = 1;
  });
  if (run && scan <= 1) { const a = x0 + scan * (x1 - x0); x.fillStyle = 'rgba(255,214,10,.35)'; x.fillRect(a - 9, ty + 7, 18, H - ty - 13); line(x, [[a, ty + 7], [a, H - 6]], '#a87a12', 2); const n = order.filter(i => J.at[i] / r.max < scan).length; if (n !== J.seen) { if (n > J.seen && J.seen >= 0) { const i = order[n - 1]; play(J.r.ok[i] ? 'tink' : 'clunk', { k: 0.6 }); } J.seen = n; } }
}

function guide(G) {
  const { x, W, nar, low, t, ty } = G, [lx, ly, k] = G.li, st = J.st, mood = st === 'won' ? 'panic' : st === 'run' ? J.n ? 'worry' : 'uneasy' : st === 'lost' || st === 'out' ? J.r.off ? 'wow' : 'glee' : ['proud', 'uneasy', 'worry', 'worry'][J.n], o = { mood, waist: nar }; if (nar && mood === 'wow') { o.L = [-0.35, 1.12]; o.R = [0.35, 1.12]; } const shaky = !reduce && (mood === 'panic' || mood === 'worry' && J.n === 3) ? Math.sin(t * 34) * 0.7 : 0; if (st === 'aim' && !reduce && !J.n) o.dip = 0.004 + 0.004 * Math.sin(t * 1.6); if (st === 'won' && !reduce) o.dip = 0.01 + 0.01 * Math.sin(t * 11);
  if (!G.side) { x.save(); if (nar) { x.beginPath(); x.rect(0, 0, W, ty - 1); x.clip(); } A.man(x, lx + shaky, ly, k, o, t); x.restore(); }
  const s = nar || low ? 13 : 15, say = J.mug ? 'My mug, from last Tuesday. It was never alive, so carbon-14 can’t date it.' : J.li, head = ly - 1.7 * k; if (nar && (st === 'aim' || st === 'run') && !J.mug) return; if (G.side && !J.mug) return; if (!nar && st === 'run') return;
  if (nar) { const [a, b, w] = G.card, rows = wrap(x, say, w - 70, s, 700), h = rows.length * (s + 4.5) + 14; A.bubble(x, rows, W, b + 6 + h, lx - 10, Math.max(b + 6 + h + 7, head - 4), s, W); }
  else { const rows = wrap(x, say, G.colw - 34, s, 700); A.bubble(x, rows, W - G.colw + 8, head - 14 - (mood === 'panic' ? 0.06 * k : 0), lx - 6, head - 3 - (mood === 'panic' ? 0.03 * k : 0), s, W); }
}

function draw(dt, t) {
  const { x, W, H } = simFit(view, 0.6, 1.25, 600), nar = W < 600; clock = t; if (J.st === 'run') { J.t += dt; if (J.t >= J.long) { end(); J.since0 = t; } }
  $('gdo').textContent = years(+$('gd').value);
  const low = !nar && H < 440, hd = nar ? 42 : low ? 30 : 40, ty = H - (nar ? 92 : low ? 80 : 102), colw = nar ? 0 : clamp(W * 0.27, 196, 290), aw = W - colw, m = nar ? 7 : 12, gp = nar ? 6 : 10, top = hd + (low ? 6 : nar ? 8 : 12), cw = (aw - (nar ? 2 : 1) * m - 4 * gp) / 4.6, ch = nar ? Math.min(cw * 1.08, (ty - hd) * 0.3) : low ? clamp((ty - hd) * 0.3, 50, 90) : clamp((ty - hd) * 0.42, 100, 190), G = { x, W, H, nar, low, t, hd, ty, colw, x0: nar ? 24 : 40, x1: W - (nar ? 30 : 44) };
  G.cases = [0, 1, 2, 3].map(i => [m + i * (cw + gp), top, cw, ch]); G.mug = [m + 4 * (cw + gp), top, cw * 0.6, ch]; const cy = top + ch + (low ? 7 : nar ? 9 : 14); G.card = nar ? [m, cy, W - 2 * m, ty - 7 - cy] : [m, cy, aw - m, ty - (low ? 7 : 14) - cy]; G.side = low && round().kind === 'graph' && J.st !== 'won'; G.gw = low ? 134 : clamp(aw * 0.36, 190, round().kind === 'graph' ? 330 : 270);
  if (nar) { const free = ty - cy - 68, k = clamp(free / 0.92, 96, 128); G.li = [W - m - 57, ty + 0.79 * k, k]; G.liw = 108; } else { const k = Math.min((ty - 8 - hd - (low ? 80 : 82)) / 1.72, (colw - 30) / 1.06); G.li = [aw + colw / 2 + 2, ty - 8, k]; }
  G.bub = 0; if (nar && J.st === 'won') { const rows = wrap(x, J.li, G.card[2] - 70, 13, 700); G.bub = rows.length * 17.5 + 20; }
  geo = { ...G, pins: [null, null, null, null] };
  hall(G); cases(G); if (nar && J.mug) { const c = G.card; A.box(x, ...c, 8, PAPER, INK, 2); } else if (nar && J.st !== 'aim' && J.st !== 'won' && J.st !== 'run') { A.box(x, ...G.card, 8, PAPER, INK, 2); const rows = wrap(x, J.r.off ? 'Green flags are right. Red flags stand in the wrong place.' : 'Every flag is right, so the fake is another find.', G.card[2] - 124, 13, 600), l = G.card[1] + 74; rows.forEach((q, i) => T(x, q, m + 10, l + i * 18, 13, 600)); } else card(G);
  timeline(G); guide(G);
  const d = J.drag; if (d && d.go) { const z = nar ? 54 : 76, down = d.y > ty - 30, X = G.x0 + J.at[d.i] / round().max * (G.x1 - G.x0); if (down) { const q = years(J.at[d.i]), s = low ? 12.5 : nar ? 14 : 15, w = width(x, q, s, 800) + 18, h = low ? 17 : nar ? 19.5 : 21.5, l = clamp(X - w / 2, 9, W - w - 9); A.box(x, l, ty + 6, w, h, 6, INK, 0); T(x, q, l + w / 2, ty + 6.5 + h / 2, s, 800, GOLD, 'center'); } else A.find(x, J.set[d.i].art, d.x, d.y, z); }
  x.fillStyle = '#0b1322'; x.fillRect(0, 0, W, hd); Game.banner(x, W, nar, hd);
  /* in round 2 the counter clicks for the find that was just chosen, sped up */
  if (sfx && J.st === 'aim' && round().kind === 'count' && clock - J.since < 3.5 && Math.random() < dt * J.set[J.sel].show * 0.7) play('tick', { k: 0.35 + 0.3 * Math.random() });
}
Game.setup({ canvas: 'view', aria: 'A museum with four finds in glass cases, a card with what the lab measured, a timeline, and Mr. Li, the guide. Keys 1 to 4 choose a find.', draw, leave() { J.drag = null; if (J.st === 'run') { J.r = null; aim(); } view.style.cursor = 'pointer'; } });
fresh(0); $('gview').addEventListener('click', () => { if (Game.on) { view.tabIndex = 0; view.style.cursor = 'default'; } else view.removeAttribute('tabindex'); });
if (Game.on) view.tabIndex = 0;
window.POINT = ['#gd', 'go'];
window.MuseumGame = { J, R, A, fresh, choose, place, go, stamp, get geo() { return geo; } };
}
