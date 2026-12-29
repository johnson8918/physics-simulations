/* sph4u-10-three-polarizers (puzzle of the day) */
/* SPH4U Ch 10: unpolarized light through a vertical polarizer and a horizontal one: none gets through. A third polarizer at 45° slides in between.
   Numbers (Malus's law, I = I0 cos² θ): the first filter passes 1/2 of unpolarized light (50%); crossed at 90°, cos² 90° = 0, so 0% reaches the meter.
   With the 45° filter between: 50% × cos² 45° = 25%, then 25% × cos² 45° = 12.5% at the meter.
   Picture: filters drawn as discs in an oblique view; depth z shows as (0.42, 0.22) units on the page. Beam brightness alpha = 0.15 + 0.85 × fraction. */
{
  const X1 = 2.9, X3 = 5.15, X2 = 7.4, XM = 9.0, R = 1.1, ZX = 0.42, ZY = 0.22, D = Math.PI / 180, T = 3, SLIDE = 1.3, UP = 2.75;
  const ease = q => q * q * (3 - 2 * q);
  /* a filter at x0 lifted by dy, with its pass axis at th from vertical */
  function filter(c, E, x0, dy, th, a = 1) {
    const K = E.K, { X, Y } = E, P = (y, z) => [X(x0 + ZX * z), Y(dy + y + ZY * z)], ring = [];
    for (let i = 0; i <= 48; i++) { const f = i / 48 * K.TAU; ring.push(P(R * Math.cos(f), R * Math.sin(f))); }
    c.save(); c.globalAlpha *= a; K.poly(c, ring, 'rgba(120,138,170,.32)'); c.save(); K.poly(c, ring); c.clip();
    const u = [Math.cos(th), Math.sin(th)], v = [-Math.sin(th), Math.cos(th)]; c.strokeStyle = 'rgba(223,230,242,.55)'; c.lineWidth = 1.2; c.beginPath();
    for (let j = -4; j <= 4; j++) { const o = j * R / 4.5, p = P(v[0] * o - u[0] * R, v[1] * o - u[1] * R), q = P(v[0] * o + u[0] * R, v[1] * o + u[1] * R); c.moveTo(...p); c.lineTo(...q); } c.stroke(); c.restore();
    c.beginPath(); ring.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.strokeStyle = K.INK; c.lineWidth = 7; c.stroke(); c.strokeStyle = '#5d7196'; c.lineWidth = 4.5; c.stroke(); c.strokeStyle = K.EDGE; c.lineWidth = 1.2; c.stroke();
    K.line(c, [P(-u[0] * R * 0.92, -u[1] * R * 0.92), P(u[0] * R * 0.92, u[1] * R * 0.92)], '#fff', 2.2); c.restore();
  }
  /* a two-headed arrow showing which way the light's electric field shakes */
  function pol(c, E, x, th, a = 1) { const K = E.K, { X, Y } = E, L = 0.42, p = [X(x - ZX * L * Math.sin(th)), Y(-L * Math.cos(th) - ZY * L * Math.sin(th))], q = [X(x + ZX * L * Math.sin(th)), Y(L * Math.cos(th) + ZY * L * Math.sin(th))];
    c.save(); c.globalAlpha *= a; K.line(c, [p, q], K.INK, 4.4); K.line(c, [p, q], '#fff', 2); for (const [s, t] of [[p, q], [q, p]]) { const g = Math.atan2(s[1] - t[1], s[0] - t[0]), h = 6; K.poly(c, [s, [s[0] - h * Math.cos(g - 0.5), s[1] - h * Math.sin(g - 0.5)], [s[0] - h * Math.cos(g + 0.5), s[1] - h * Math.sin(g + 0.5)]], '#fff'); } c.restore(); }
  /* lab stands like the spring bench's (PotdArt.stand colours): a dark base plate and a steel rod, from row top down to the bench at by */
  const post = (c, x, top, by, m) => { const A = window.PotdArt; A.rbox(c, x - 16 * m, by - 6 * m, 32 * m, 6 * m, 1.5, '#46556e', '#a9b8ce', 1.2); A.rbox(c, x - 3 * m, top, 6 * m, by - 6 * m - top, 2, '#8b9ab3', '#d6dfec', 1); };
  Potd.add({
    id: 'sph4u-10-three-polarizers', course: 'SPH4U', ch: 10, diff: 5, title: 'A third polarizer between crossed ones',
    q: 'A third filter at 45° slides in between. How much light reaches the meter?', lede: 'A vertical and a horizontal polarizing filter block all the light from a lamp.',
    picks: [{ a: 'N', label: 'No light' }, { a: 'S', label: 'Some light' }, { a: 'A', label: 'All of it' }], right: 'S',
    ok: 'Right! Some light gets through.', no: 'Not quite. Some light gets through.',
    mis: 'A filter can let more light through by turning it.', why: 'The 45° filter turns the light halfway, so the last filter can pass some. 50% × cos² 45° × cos² 45° = 12.5% of the lamp’s light.',
    aria: 'A lamp shines a beam through a vertical polarizing filter and then a horizontal one. No light comes out of the second filter, and a light meter reads 0 percent. A third filter with its axis at 45 degrees waits above the gap between them.',
    view: { x: [0, 10.2], y: [-2.6, 4.1] }, T, rate: 0.55, note: '', slow: '',
    still(c, E) {
      const K = E.K, { X, Y, nar } = E, m = nar ? 0.8 : 1, by = Y(-2.15);
      K.lab(c, E); K.bench(c, E, by, { legs: false });
      for (const x of [X1, X2]) post(c, X(x), Y(-R - 0.05), by, m);
      post(c, X(0.72), Y(0), by, m); post(c, X(XM + 0.27), Y(0), by, m);
      K.txt(c, E, 'Vertical', X(X1), Y(1.75), { a: 'center' }); K.txt(c, E, 'Horizontal', X(X2), Y(1.75), { a: 'center' });
    },
    frame(c, E, S) {
      const K = E.K, { X, Y, k, nar } = E, m = nar ? 0.8 : 1, going = S.st !== 'ask', q = going ? ease(K.clamp(S.t / SLIDE, 0, 1)) : 0, dy = UP * (1 - q), inn = q >= 1;
      const I3 = inn ? 0.25 : 0.5, IM = inn ? 0.125 : 0;
      /* the beam in pieces, each as bright as the light it carries */
      const seg = (a, b, f) => { if (f <= 0) return; const h = (nar ? 5 : 6.5); c.fillStyle = `rgba(255,214,10,${(0.15 + 0.85 * f).toFixed(3)})`; c.fillRect(X(a), Y(0) - h, X(b) - X(a), 2 * h); };
      seg(1.15, X1, 1); seg(X1, inn ? X3 : X2, 0.5); if (inn) seg(X3, X2, 0.25); seg(X2, XM - 0.45, IM);
      /* which way the light shakes in each gap: every way from the lamp, then along each filter's axis */
      for (const th of [0, 45, 90, 135]) pol(c, E, 1.95, th * D, 0.85);
      pol(c, E, (X1 + X3) / 2, 0); if (inn) pol(c, E, (X3 + X2) / 2, 45 * D);
      if (IM > 0) pol(c, E, (X2 + XM - 0.45) / 2, 90 * D);
      /* the lamp */
      { const A = window.PotdArt, l = X(0.25), t = Y(0.45), w = X(1.2) - X(0.25), h = Y(-0.45) - Y(0.45); /* a lab lamp housing: vents, a light top strip, a steel bezel round the bulb */
        A.rbox(c, l, t, w, h, 4, '#2c3950', A.EDGE, 1.5); c.fillStyle = '#243049'; c.fillRect(l + 2, t + h * 0.62, w - 4, h * 0.3); c.fillStyle = '#4a5d7e'; c.fillRect(l + 3, t + 2, w - 6, 1.8);
        for (let q = l + w * 0.14; q < l + w * 0.5; q += 4.5 * m) A.seg(c, [[q, t + h * 0.2], [q, t + h * 0.55]], '#16213a', 1.6, 'butt');
        A.disc(c, X(1.05), Y(0), 0.36 * k, '#8b9ab3', A.EDGE, 1.3); A.disc(c, X(1.05), Y(0), 0.27 * k, '#ffe680', '#fff6c2', 1); A.disc(c, X(1.0), Y(0.08), 0.08 * k, '#fffbe6'); }
      filter(c, E, X1, 0, 0); filter(c, E, X2, 0, 90 * D);
      /* the third filter: waiting above with a dashed drop line, then slid into place */
      if (!inn) K.line(c, [[X(X3), Y(dy - R - 0.35)], [X(X3), Y(0.5)]], 'rgba(255,255,255,.5)', 1.5, [5, 5]);
      if (inn) post(c, X(X3), Y(-R - 0.05), Y(-2.15), m);
      filter(c, E, X3, dy, 45 * D); K.txt(c, E, '45°', X(X3 + 0.62), Y(dy + 1.0), { a: 'left' });
      /* the light meter */
      const ml = X(XM - 0.45), mt = Y(0.62), mw = X(XM + 1.0) - ml, A = window.PotdArt, mh = Y(-0.62) - mt; /* a light meter: a dark case with a light strip, a screen, and a sensor window facing the beam */
      A.rbox(c, ml, mt, mw, mh, 4, '#2c3950', A.EDGE, 1.5); c.fillStyle = '#4a5d7e'; c.fillRect(ml + 3, mt + 2, mw - 6, 1.8); A.rbox(c, ml + 5, mt + 7, mw - 10, mh - 12, 2, '#0e1626', '#4a5d7e', 1); A.rbox(c, ml - 4 * m, Y(0) - 8 * m, 6 * m, 16 * m, 2, '#8b9ab3', A.EDGE, 1.1); c.fillStyle = '#cfe6ff'; c.fillRect(ml - 3 * m, Y(0) - 6 * m, 2 * m, 12 * m);
      K.txt(c, E, (IM * 100).toFixed(IM ? 1 : 0) + '%', ml + mw / 2, Y(0), { a: 'center', c: IM ? '#ffe680' : '#e9eef6' }); K.txt(c, E, 'Meter', ml + mw / 2, Y(0.95), { a: 'center' });
    },
  });
}
