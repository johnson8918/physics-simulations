/* sph4u-10-soap-film (puzzle of the day) */
/* SPH4U Ch 10: a vertical soap film (n = 1.33) in a wire loop drains and goes black at the top just before it pops.
   Colours are worked out from the thickness t: light reflected off the front face flips by half a wavelength and light off the back does not,
   so the reflected brightness at each wavelength is sin²(360° n t / λ), added up over white light from 410 to 690 nm.
   Thickness down the film: t = 10 nm + 1000 nm × (s − s0)^1.1 below the black top, s = fraction of the way down. s0 grows from 0.10 to 0.22
   as it drains. At t = 10 nm the reflection is about sin²(360° × 1.33 × 10 / 550) = 0.023 of full, so it looks black: the film is about 1/50 of a wavelength thick. */
{
  const CX = 3.2, CY = 3.3, RL = 2.45, N = 1.33, T = 4, WX = 7.6;
  const s0 = t => 0.10 + 0.12 * Math.min(1, t / T);
  const thick = (s, q) => 10 + 1000 * Math.max(0, s - q) ** 1.1;
  /* white light from 410 to 690 nm, each wavelength weighted into red, green and blue (rough eye curves), so thick parts fade to pale colours */
  const WL = []; for (let l = 410; l <= 690; l += 10) { const g = (c0, w) => Math.exp(-(((l - c0) / w) ** 2)); WL.push([l, g(600, 45) + 0.25 * g(445, 25), g(545, 45), g(450, 30)]); }
  const SUM = [1, 2, 3].map(i => WL.reduce((a, w) => a + w[i], 0));
  const col = t => { const o = [0, 0, 0]; for (const w of WL) { const R = Math.sin(2 * Math.PI * N * t / w[0]) ** 2; for (let i = 0; i < 3; i++) o[i] += R * w[i + 1]; } return o.map((v, i) => Math.round(14 + 215 * v / SUM[i])); };
  Potd.add({
    id: 'sph4u-10-soap-film', course: 'SPH4U', ch: 10, diff: 5, title: 'A soap film goes black',
    q: 'Why does the top of the film turn black just before it pops?', lede: 'A soap film in a wire loop shows bands of colour as it drains. Its top has gone black.',
    picks: [{ a: 'N', label: 'It is very thin' }, { a: 'K', label: 'It is very thick' }, { a: 'O', label: 'It ran out of soap' }], right: 'N',
    ok: 'Right! It is very thin there.', no: 'Not quite. It is very thin there.',
    mis: 'A film much thinner than a wavelength looks black.', why: 'Light off the front face flips by half a wavelength and light off the back doesn’t. With almost no gap between them, they cancel.',
    aria: 'A round wire loop on a stand holds a soap film. The film shows horizontal bands of colour, and a black band across its top.',
    view: { x: [0.3, 10], y: [0.1, 6.45], nar: { x: [0.4, 9.9], y: [0.1, 6.45] } }, T, rate: 0.6, note: '', slow: '',
    still(c, E) {
      const K = E.K, { X, Y, k, nar } = E, m = nar ? 0.8 : 1, by = Y(0.35);
      K.lab(c, E); K.bench(c, E, by, { legs: false });
      K.box(c, X(CX) - 22 * m, by - 8 * m, 44 * m, 8 * m, '#3a4b68'); K.box(c, X(CX) - 4.5 * m, Y(CY - RL - 0.05), 9 * m, by - 8 * m - Y(CY - RL - 0.05), '#3a4b68');
    },
    frame(c, E, S) {
      const K = E.K, { X, Y, k, nar } = E, m = nar ? 0.8 : 1, going = S.st !== 'ask', q = s0(going ? S.t : 0), top = Y(CY + RL), bot = Y(CY - RL), cx = X(CX), r = RL * k;
      /* the film, row by row */
      c.save(); c.beginPath(); c.arc(cx, Y(CY), r, 0, K.TAU); c.clip();
      for (let py = Math.floor(top); py < bot; py++) { const s = (py - top) / (bot - top), [R, G, B] = col(thick(s, q)); c.fillStyle = `rgb(${R},${G},${B})`; c.fillRect(cx - r - 1, py, 2 * r + 2, 1.2); }
      c.restore();
      c.beginPath(); c.arc(cx, Y(CY), r, 0, K.TAU); c.strokeStyle = K.INK; c.lineWidth = 5; c.stroke(); c.strokeStyle = '#cfd8e6'; c.lineWidth = 3; c.stroke();
      /* once picked: a side view of the film, drawn much thicker than life, with its thickness at the top and lower down */
      const fade = going ? K.clamp((S.t - 0.4) / 0.8, 0, 1) : 0;
      if (fade > 0) { c.globalAlpha = fade; const sc = 0.0014, L = [], R2 = [];
        for (let py = top; py <= bot; py += 2) { const s = (py - top) / (bot - top), hw = (0.035 + thick(s, q) * sc) * k / 2, w2 = Math.sqrt(Math.max(0, 1 - ((py - Y(CY)) / r) ** 2)); L.push([X(WX) - hw, py]); R2.unshift([X(WX) + hw, py]); }
        K.poly(c, [...L, ...R2], 'rgba(150,205,255,.35)', '#cfe6ff', 1.6);
        K.txt(c, E, 'Side view', X(WX), Y(CY + RL + 0.45), { a: 'center' });
        const lab = (s, y) => { const t = thick(s, q), hw = (0.035 + t * sc) * k / 2; K.line(c, [[X(WX) + hw + 4, y], [X(WX) + hw + 14 * m, y]], '#fff', 1.4); K.txt(c, E, (t < 15 ? '10' : Math.round(t / 10) * 10) + ' nm', X(WX) + hw + 18 * m, y); };
        lab(0.04, top + (bot - top) * 0.04 + 2); lab(0.75, top + (bot - top) * 0.75);
        const ly = top + (bot - top) * 0.2, lr = X(WX) - 24 * m, ll = lr - 500 * sc * k; K.line(c, [[ll, ly - 5], [ll, ly + 5]], '#ffe680', 1.6); K.line(c, [[lr, ly - 5], [lr, ly + 5]], '#ffe680', 1.6); K.line(c, [[ll, ly], [lr, ly]], '#ffe680', 1.6);
        K.txt(c, E, 'λ', (ll + lr) / 2, ly - (nar ? 13 : 15), { a: 'center', c: '#ffe680' }); K.txt(c, E, '500 nm', (ll + lr) / 2, ly + (nar ? 14 : 16), { a: 'center', c: '#ffe680' });
        c.globalAlpha = 1; }
    },
  });
}
