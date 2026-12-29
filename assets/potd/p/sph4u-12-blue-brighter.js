/* sph4u-12-blue-brighter (puzzle of the day) */
/* SPH4U Ch 12: photoelectric effect. Blue light (450 nm) on sodium (work function W = 2.28 eV, threshold f₀ = W/h = 5.5 × 10¹⁴ Hz).
   One photon: E = hc/λ = 1240 eV·nm / 450 nm = 2.76 eV, above W, so E_k max = 2.76 − 2.28 = 0.48 eV.
   The light gets brighter (brightness 0.22 → 0.9 of full): more photons each second, so more electrons, but each photon still has 2.76 eV,
   so the top E_k stays 0.48 eV. Electrons leave with E_k from 0.1 to 1.0 of the top value; picture speed is proportional to √E_k.
   Slowed down; the numbers of photons and electrons are far fewer than real. */
{
  const HUE = '#4f8cff', NAME = 'Blue, 450 nm', LAM = [7, 9], EPH = 2.76, W0 = 2.28, EMAX = 3.2, DIM = 0.22, BRIGHT = 0.9, TT = 4;
  const DT = 0.05, TF = 0.9, TE = 1.5;
  /* where things go: the lamp (LX, LY), the plate's middle top (PX, PY) and its ends, and the meters' left edge MX (picture units) */
  const LAY = { lap: { LX: 2.0, LY: 8.2, PX: 7.0, PY: 2.45, PL: 3.6, PR: 10.4, MX: 11.3 }, ph: { LX: 1.2, LY: 8.2, PX: 5.0, PY: 2.45, PL: 1.9, PR: 8.1, MX: 9.4 } };
  const sd = Potd.kit.sd, YEL = '#ffd60a', CY = '#22b8f0';
  const ease = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
  /* a photon: a short wave packet along direction (ux, uy) centred at pixel (x, y); lam is its wavelength in pixels */
  function photon(c, E, x, y, ux, uy, lam, col, ph) { const K = E.K, L = E.nar ? 18 : 24, A = E.nar ? 2.6 : 3.4, pts = []; for (let u = -L / 2; u <= L / 2; u += 1) { const env = Math.cos(Math.PI * u / L), w = A * env * Math.sin(2 * Math.PI * u / lam + ph); pts.push([x + ux * u - uy * w, y + uy * u + ux * w]); } K.line(c, pts, K.INK, E.nar ? 4 : 4.6); K.line(c, pts, col, E.nar ? 2 : 2.4); }
  const electron = (c, E, x, y, a = 1) => { const K = E.K, r = E.nar ? 4.6 : 5.6; c.save(); c.globalAlpha *= a; K.disc(c, x, y, r, CY, K.INK, 1.2); K.line(c, [[x - r * 0.5, y], [x + r * 0.5, y]], '#0a101d', 1.6); c.restore(); };
  /* a horizontal bar meter: label above, fill 0 to 1 */
  function bar(c, E, x0, x1, y, f, col, lab) { const K = E.K, h = E.nar ? 9 : 11; K.box(c, x0, y - h / 2, x1 - x0, h, '#16213a', '#56627a', 1.2); if (f > 0) K.box(c, x0, y - h / 2, (x1 - x0) * f, h, col, null); c.strokeStyle = K.EDGE; c.lineWidth = 1.2; c.strokeRect(x0, y - h / 2, x1 - x0, h); K.txt(c, E, lab, x0, y - h / 2 - 5, { b: 'bottom', c: '#b9c6da', w: 600 }); return h; }
  Potd.add({
    id: 'sph4u-12-blue-brighter', course: 'SPH4U', ch: 12, diff: 4, title: 'Brighter blue light',
    q: 'The blue light gets brighter. What changes?', lede: 'Dim blue light, above the threshold frequency, already knocks a few electrons out of the sodium.',
    picks: [{ a: 'M', label: 'More electrons' }, { a: 'F', label: 'Faster electrons' }, { a: 'B', label: 'More and faster' }], right: 'M',
    ok: 'Right! More electrons, with the same top energy.', no: 'Not quite. More electrons, with the same top energy.',
    mis: 'Brighter light means more photons, not stronger ones.', why: 'Each photon still has 2.76 eV, so the top E_k stays 2.76 − 2.28 = 0.48 eV. More photons free more electrons.',
    aria: 'A lamp shines dim blue light on a sodium plate, and a few electrons fly off it. Meters show the brightness, one photon’s energy against the 2.3 eV needed to free an electron, and the top kinetic energy of the electrons.',
    view: { x: [0, 16], y: [0, 10.4] }, T: TT, rate: 1, hold: 1.2, note: '', slow: 'Slow motion',
    setup(E) { Object.assign(E, E.nar ? LAY.ph : LAY.lap); },
    still(c, E) {
      const K = E.K, { X, Y, k, nar, H, PX, PY, PL, PR } = E; K.lab(c, E);
      /* the sodium plate on two small feet */
      /* drawn in the demos' flat style: steel legs on pads, and a bright metal plate with a darker underside, a light top strip and a few polish marks */
      { const A = window.PotdArt; for (const x of [PL + 0.5, PR - 0.5]) { A.rbox(c, X(x) - 0.12 * k, Y(PY - 0.75), 0.24 * k, Y(0) - Y(PY - 0.75) - 3, 2, '#8b9ab3', '#d6dfec', 1); A.rbox(c, X(x) - 0.32 * k, Y(0) - 4, 0.64 * k, 5, 1.5, '#46556e', '#a9b8ce', 1); }
        const l = X(PL), t = Y(PY), w = (PR - PL) * k, h = 0.75 * k; A.rbox(c, l, t, w, h, 2, '#b9c3d1', A.INK, 1.6); c.fillStyle = '#8c98ab'; c.fillRect(l + 1, t + h * 0.62, w - 2, h * 0.38 - 1); c.fillStyle = '#eef3fa'; c.fillRect(l + 2, t + 1.5, w - 4, 2.4);
        c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1; c.beginPath(); for (const q of [0.12, 0.38, 0.66, 0.85]) { c.moveTo(l + w * q, t + h * 0.4); c.lineTo(l + w * q + 0.5 * k, t + h * 0.4); } c.stroke(); }
      K.txt(c, E, 'Sodium', X((PL + PR) / 2), Y(PY - 0.75) + 6, { a: 'center', b: 'top', c: '#b9c6da', w: 600 });
    },
    frame(c, E, S) {
      const K = E.K, { X, Y, k, nar, W, LX, LY, PX, PY, PL, PR, MX } = E, now = S.now;
      if (S.st === 'ask') this._t0 = null; else if (S.st === 'play') this._t0 = now - S.t; if (S.st === 'done' && this._t0 == null) this._t0 = now - TT;
      const bAt = s => this._t0 == null ? DIM : DIM + (BRIGHT - DIM) * ease((s - this._t0 - 0.4) / 1.0), b = bAt(now);
      const ux0 = X(PX) - X(LX), uy0 = Y(PY) - Y(LY), dl = Math.hypot(ux0, uy0), ux = ux0 / dl, uy = uy0 / dl;
      /* the beam, as faint as the light is dim */
      const lx = X(LX) + ux * 0.6 * k, ly = Y(LY) + uy * 0.6 * k; c.save(); c.globalAlpha = 0.05 + 0.12 * b; K.poly(c, [[lx - uy * 7, ly + ux * 7], [lx + uy * 7, ly - ux * 7], [X(PX + 1.6), Y(PY)], [X(PX - 1.6), Y(PY)]], HUE); c.restore();
      /* photons on their way, and electrons on their way out */
      let n = 0; const ref = this._t0 ?? now;
      for (let j = Math.floor((now - TF - TE) / DT); j <= Math.floor(now / DT); j++) {
        const s = j * DT; if (sd(j * 1.71 + 0.3) > bAt(s)) continue; const p = (now - s) / TF, off = (sd(j * 2.9 + 1.1) - 0.5) * 2.6, hx = X(PX + off), hy = Y(PY);
        if (p <= 1) { const x = lx + (hx - lx) * p, y = ly + (hy - ly) * p; c.save(); c.beginPath(); c.rect(0, 0, W, hy - 1); c.clip(); /* the photon stops at the metal's top face instead of running into the plate */ photon(c, E, x, y, (hx - lx) / Math.hypot(hx - lx, hy - ly), (hy - ly) / Math.hypot(hx - lx, hy - ly), nar ? LAM[0] : LAM[1], HUE, -p * 40); c.restore(); continue; }
        if (EPH > W0 && sd(j * 3.3 + 0.7) < 0.75) { const age = (p - 1) * TF, f = 0.1 + 0.9 * sd(j * 4.1 + 0.2), sp = 3.4 * Math.sqrt(f) * k, an = Math.PI / 2 + (sd(j * 5.3) - 0.5) * 0.9; if (age < TE) electron(c, E, hx + Math.cos(an) * sp * age, hy - 6 - Math.sin(an) * sp * age, Math.min(1, 3 * (1 - age / TE))); }
        else if (p - 1 < 0.35) { const e = (p - 1) / 0.35; c.save(); c.globalAlpha = 1 - e; c.strokeStyle = '#fff2a8'; c.lineWidth = 1.6; c.beginPath(); c.ellipse(hx, hy, 4 + e * 10, 1.5 + e * 3, 0, 0, K.TAU); c.stroke(); c.restore(); }
      }
      if (EPH > W0 && S.st !== 'ask') for (let j = Math.ceil((ref - TF) / DT); j <= Math.floor((now - TF) / DT); j++) if (sd(j * 1.71 + 0.3) <= bAt(j * DT) && sd(j * 3.3 + 0.7) < 0.75) n++;
      /* electrons waiting in the metal's surface */
      for (let i = 0; i < 9; i++) electron(c, E, X(PL + 0.45 + i * (PR - PL - 0.9) / 8), Y(PY) - (nar ? 6 : 7));
      /* the lamp on its stand */
      { const A = window.PotdArt; A.rbox(c, X(LX) - 0.08 * k, Y(LY), 0.16 * k, Y(0) - Y(LY) - 4, 2, '#8b9ab3', '#d6dfec', 1); A.rbox(c, X(LX) - 0.45 * k, Y(0) - 5, 0.9 * k, 6, 1.5, '#46556e', '#a9b8ce', 1.2); /* a steel pole on a base */
        c.save(); c.translate(X(LX), Y(LY)); c.rotate(Math.atan2(uy, ux)); const a = 0.55 * k, b = 0.42 * k; /* the lamp head: dark housing with vents and a light strip, a steel bezel, a glowing lens in the light's colour */
        A.rbox(c, -a, -b * 0.85, a * 1.45, b * 1.7, 4, '#2c3950', A.EDGE, 1.5); c.fillStyle = '#243049'; c.fillRect(-a + 2, b * 0.3, a * 1.45 - 4, b * 0.45); c.fillStyle = '#4a5d7e'; c.fillRect(-a + 3, -b * 0.85 + 2, a * 1.45 - 6, 1.8);
        for (let q = -a * 0.8; q < -a * 0.1; q += 4.5) A.seg(c, [[q, -b * 0.55], [q, b * 0.15]], '#16213a', 1.6, 'butt');
        A.poly(c, [[a * 0.45, -b * 0.85], [a, -b], [a, b], [a * 0.45, b * 0.85]], '#8b9ab3', A.EDGE, 1.3); A.rbox(c, a - 3.5, -b * 0.8, 6, b * 1.6, 2, HUE, '#fff', 1); A.disc(c, 0, 0, Math.max(2.5, 0.09 * k), '#5d6b82', A.EDGE, 1); c.restore(); }
      K.txt(c, E, NAME, X(LX) + 0.75 * k, Y(LY) - 0.75 * k, { c: '#b9c6da', w: 600 });
      /* the meters */
      const x0 = X(MX), x1 = W - 14, fs = nar ? 12 : 14;
      bar(c, E, x0, x1, Y(7.6), b, '#ffe680', 'Brightness');
      const hb = bar(c, E, x0, x1, Y(5.6), EPH / EMAX, HUE, 'Photon: ' + EPH.toFixed(2) + ' eV'), xw = x0 + (x1 - x0) * W0 / EMAX;
      if (EPH > W0) K.box(c, xw, Y(5.6) - hb / 2, (x1 - x0) * (EPH - W0) / EMAX, hb, CY, null);
      K.line(c, [[xw, Y(5.6) - hb], [xw, Y(5.6) + hb]], '#fff', 2);
      c.font = `600 ${fs}px "Hanken Grotesk",system-ui`; const nl = 'Needed ' + W0.toFixed(1) + ' eV', nw = c.measureText(nl).width; K.txt(c, E, nl, Math.min(xw - nw / 2, W - 10 - nw), Y(5.6) + hb + 4, { b: 'top', s: fs, w: 600 });
      if (EPH > W0) { const ty = Y(3.6); K.txt(c, E, 'Top E', x0, ty, { c: '#8fdcff' }); const wk = c.measureText('Top E').width; K.txt(c, E, 'k', x0 + wk + 1, ty + 5, { s: nar ? 10 : 11, c: '#8fdcff' }); K.txt(c, E, '= ' + (EPH - W0).toFixed(2) + ' eV', x0 + wk + (nar ? 10 : 12), ty, { c: '#8fdcff' }); }
      K.txt(c, E, 'Electrons out: ' + n, W - 12, 10, { a: 'right', b: 'top' });
    },
  });
}
