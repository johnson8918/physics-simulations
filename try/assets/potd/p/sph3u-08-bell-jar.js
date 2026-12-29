/* sph3u-08-bell-jar (puzzle of the day) */
/* SPH3U Ch 8: an electric bell rings in a bell jar while a pump removes the air. Sound is passed on by particles bumping into each other,
   so the sound that reaches the meter is drawn in proportion to the air left in the jar. The pump starts at t = 1.0 and the air left falls as
   ρ = e^(−(t − 1)/0.5) (each stroke removes the same share), under 1% by the end. The bell still shakes, but with no air nothing carries it.
   36 dots stand for the air in the jar. Pumping is sped up. */
{
  const sd = Potd.kit.sd, TON = 1.0, TAU = 0.5, ND = 36, RING = 0.25;
  const rho = t => (t < TON ? 1 : Math.exp(-(t - TON) / TAU));
  const OUT = (() => { const a = [...Array(ND).keys()]; for (let i = ND - 1; i > 0; i--) { const j = Math.floor(sd(i * 2.3 + 1) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } const o = []; a.forEach((d, r) => { o[d] = TON + TAU * Math.log(ND / (ND - r - 0.5)); }); return o; })();
  const lay = E => { const { W, H, nar } = E, hw = (nar ? 0.17 : 0.17) * W, yb = 0.84 * H, yt = (nar ? 0.2 : 0.17) * H, rb = Math.min(0.055 * W, 0.075 * H); return { W, H, jx: 0.42 * W, hw, yb, yt, ys: yt + hw * 0.75, rb, by: 0.56 * H, mx: [0.76 * W, 0.94 * W], mt: yb - 0.42 * H, px: [0.04 * W, 0.17 * W], pt: yb - 0.25 * H }; };
  const air = L => { const pts = []; for (let i = 0; pts.length < ND && i < 900; i++) { const x = L.jx + (sd(i * 1.7 + 3) * 2 - 1) * (L.hw - 10), y = L.yt + 10 + sd(i * 2.9 + 8) * (L.yb - 18 - L.yt - 10); if (y < L.ys && ((x - L.jx) / (L.hw - 10)) ** 2 + ((y - L.ys) / (L.hw * 0.75 - 10)) ** 2 > 1) continue; if (Math.abs(x - L.jx) < L.rb + 26 && y > L.by - L.rb - 10) continue; if (pts.some(([p, q]) => Math.hypot(p - x, q - y) < 13)) continue; pts.push([x, y]); } return pts; };
  const dome = (c, L) => { c.beginPath(); c.moveTo(L.jx - L.hw, L.yb - 6); c.lineTo(L.jx - L.hw, L.ys); c.ellipse(L.jx, L.ys, L.hw, L.hw * 0.75, 0, Math.PI, 2 * Math.PI); c.lineTo(L.jx + L.hw, L.yb - 6); };
  const AR = window.PotdArt;
  /* a vacuum pump drawn like the demos' lab gear: rubber feet, a body with a dark band and a light strip, a finned motor, a vacuum gauge and an outlet for the hose */
  const pump = (c, L, k) => { const [l, r] = L.px, t = L.pt, b = L.yb, w = r - l, h = b - t, mt = t + h * 0.36;
    for (const q of [0.18, 0.82]) AR.rbox(c, l + w * q - 6 * k, b - 4 * k, 12 * k, 4 * k, 1.5, '#1b2436');
    AR.rbox(c, l + w * 0.06, t, w * 0.6, h * 0.4, 6 * k, '#5d6f92', '#dfe6f2', 1.4); c.strokeStyle = '#3c4a63'; c.lineWidth = 1.6; c.beginPath(); for (let q = 0.16; q < 0.6; q += 0.07) { c.moveTo(l + w * q, t + 4 * k); c.lineTo(l + w * q, t + h * 0.4 - 4 * k); } c.stroke(); AR.rbox(c, l + w * 0.1, t + 2.5 * k, w * 0.52, 2 * k, 1, '#8fa2c2');
    AR.rbox(c, l, mt, w, b - 4 * k - mt, 5 * k, '#3c4a63'); c.save(); AR.rbox(c, l, mt, w, b - 4 * k - mt, 5 * k); c.clip(); c.fillStyle = '#2c374b'; c.fillRect(l, b - 4 * k - (b - mt) * 0.24, w, h); c.fillStyle = '#5b6c88'; c.fillRect(l + 3, mt + 2, w - 6, 2.2 * k); c.restore(); AR.rbox(c, l, mt, w, b - 4 * k - mt, 5 * k, null, '#dfe6f2', 1.6);
    AR.disc(c, l + w * 0.82, t + h * 0.2, w * 0.15, '#f7f4ea', AR.INK, 1.4); c.strokeStyle = '#4b5b74'; c.lineWidth = 1; c.beginPath(); for (let i = 0; i <= 6; i++) { const a = Math.PI * (0.8 + i * 0.233), R = w * 0.15; c.moveTo(l + w * 0.82 + R * 0.62 * Math.cos(a), t + h * 0.2 + R * 0.62 * Math.sin(a)); c.lineTo(l + w * 0.82 + R * 0.85 * Math.cos(a), t + h * 0.2 + R * 0.85 * Math.sin(a)); } c.stroke();
    AR.rbox(c, r - 2, b - 16 * k, 7 * k, 8 * k, 1.5, '#8b9ab3', AR.INK, 1); };
  /* a sound level meter: a housing with a microphone on a short arm facing the jar, a screen with a scale, and two buttons */
  const meter = (c, L, k) => { const [l, r] = L.mx, t = L.mt, b = L.yb, w = r - l, my = t + (b - t) * 0.2;
    AR.seg(c, [[l + 2, my], [l - 12 * k, my]], AR.INK, 6 * k, 'butt'); AR.seg(c, [[l + 2, my], [l - 12 * k, my]], '#8b9ab3', 3.6 * k, 'butt'); AR.disc(c, l - 15 * k, my, 7 * k, '#6b7890', AR.INK, 1.4); AR.disc(c, l - 17 * k, my - 2 * k, 2.4 * k, 'rgba(255,255,255,.35)');
    AR.rbox(c, l, t, w, b - t, 6 * k, '#3c4a63'); c.save(); AR.rbox(c, l, t, w, b - t, 6 * k); c.clip(); c.fillStyle = '#2c374b'; c.fillRect(l, b - (b - t) * 0.16, w, b - t); c.fillStyle = '#5b6c88'; c.fillRect(l + 3, t + 2, w - 6, 2.2 * k); c.restore(); AR.rbox(c, l, t, w, b - t, 6 * k, null, '#dfe6f2', 1.6);
    const bx = (l + r) / 2; AR.rbox(c, bx - 12 * k, t + 10, 24 * k, b - t - 34, 3, '#0b1220', '#75869f', 1.1);
    c.strokeStyle = '#4b5b74'; c.lineWidth = 1; c.beginPath(); for (let i = 1; i < 10; i++) { const y = t + 12 + (b - t - 38) * i / 10; c.moveTo(bx + 8 * k, y); c.lineTo(bx + (i % 5 ? 10 : 11.5) * k, y); } c.stroke();
    for (const q of [-0.22, 0.22]) AR.disc(c, bx + q * w, b - 13, 4 * k, '#566a88', '#c3cfe2', 1.1); };
  Potd.add({
    id: 'sph3u-08-bell-jar', course: 'SPH3U', ch: 8, diff: 1, title: 'A bell in a vacuum',
    q: 'The air is pumped out of the jar. Can you hear the bell?', lede: 'An electric bell rings inside a glass jar while a pump starts taking out the air.',
    picks: [{ a: 'A', label: 'Just as loud' }, { a: 'B', label: 'Quieter' }, { a: 'C', label: 'Can’t hear it' }], right: 'C',
    ok: 'Right! You can’t hear it.', no: 'Not quite. You can’t hear it.',
    mis: 'Sound needs particles to travel through.', why: 'Sound is passed along by particles bumping into each other. With no air, the bell still shakes, but nothing carries the sound.',
    aria: 'An electric bell rings inside a glass jar on a lab bench, with air particles drawn inside. A pump on the left is joined to the jar by a hose, and a sound meter on the right shows a high reading.',
    view: { x: [0, 16], y: [0, 10.4] }, T: 3.6, rate: 1, hold: 1.4, note: '', slow: 'Pumping sped up',
    still(c, E) {
      const K = E.K, { W, nar } = E, L = lay(E), m = nar ? 0.95 : 1.2, fs = nar ? 13 : 15; K.lab(c, E); K.bench(c, E, L.yb, { a: 0.02 * W, b: 0.98 * W });
      /* the jar's steel plate with a rubber seal */
      AR.rbox(c, L.jx - L.hw - 12, L.yb - 7, 2 * L.hw + 24, 7, 1.5, '#8b9ab3', AR.INK, 1.2); c.fillStyle = '#c3cfe2'; c.fillRect(L.jx - L.hw - 10, L.yb - 6, 2 * L.hw + 20, 1.5); AR.rbox(c, L.jx - L.hw - 3, L.yb - 10, 2 * L.hw + 6, 3.5, 1, '#2a3448');
      pump(c, L, m / 1.2); K.txt(c, E, 'Pump', (L.px[0] + L.px[1]) / 2, L.pt - (nar ? 12 : 14), { a: 'center', s: fs });
      /* the rubber hose, with a light streak */
      const hose = [[L.px[1] + 4, L.yb - 12], [L.px[1] + 14, L.yb - 12], [L.jx - L.hw - 6, L.yb - 12]]; K.line(c, hose, K.INK, 8); K.line(c, hose, '#5d7196', 5.5); K.line(c, hose.map(([a, b]) => [a, b - 1.4]), '#8fa2c2', 1.3);
      meter(c, L, m / 1.2); K.txt(c, E, 'Sound meter', (L.mx[0] + L.mx[1]) / 2, L.mt - (nar ? 12 : 14), { a: 'center', s: fs });
      /* bell stand: a steel post on a weighted foot, with a bracket */
      AR.rbox(c, L.jx - 18 * m, L.yb - 15, 36 * m, 6, 2, '#3a4b68', '#c3cfe2', 1.2); AR.rbox(c, L.jx - 3.5 * m, L.by + L.rb * 0.55 + 10 * m, 7 * m, L.yb - 15 - (L.by + L.rb * 0.55 + 10 * m), 2, '#8b9ab3', '#d6dfec', 1); AR.rbox(c, L.jx - 16 * m, L.by + L.rb * 0.55, 32 * m, 11 * m, 2.5, '#4b5f80', '#c3cfe2', 1.3); c.fillStyle = '#5f7396'; c.fillRect(L.jx - 14 * m, L.by + L.rb * 0.55 + 2, 28 * m, 2);
    },
    frame(c, E, S) {
      const K = E.K, { W, nar } = E, L = lay(E), t = S.t, play = S.st !== 'ask', now = S.now, m = nar ? 0.95 : 1.2;
      const r0 = play ? rho(t) : 1, hit = Math.max(0, Math.sin(2 * Math.PI * 5 * now));
      /* air in the jar: jiggling dots; once pumping starts each leaves through the hose at its turn */
      const inlet = [L.jx - L.hw + 8, L.yb - 9];
      air(L).forEach(([x, y], i) => { let a = 1, p = [x + 2.2 * Math.sin(now * 3.1 + i * 1.7), y + 2.2 * Math.cos(now * 2.7 + i * 2.3)];
        if (play && t > OUT[i]) { const u = (t - OUT[i]) / 0.3; if (u >= 1) return; p = [K.mix(p[0], inlet[0], u), K.mix(p[1], inlet[1], u)]; a = 1 - u; }
        c.globalAlpha = a; AR.particle(c, p[0], p[1], nar ? 3 : 3.6, { col: '#9fd3ff', edge: 'rgba(255,255,255,.85)' }); c.globalAlpha = 1; });
      /* sound rings from the bell, as strong as the air left when each left */
      c.save(); c.beginPath(); c.rect(0, 0, W, L.yb - 6); c.clip(); const vr = W * 0.42, rmax = L.mx[0] - L.jx + 10;
      for (let k = 0; k < 40; k++) { const te = play ? Math.floor(t / RING) * RING - k * RING : Math.floor(now / RING) * RING - k * RING, age = (play ? t : now) - te, r = L.rb + age * vr; if (r > rmax) break; const s = play ? (te < 0 ? 1 : rho(te)) : 1, a = 0.55 * s * (1 - r / rmax); if (a < 0.02) continue;
        c.globalAlpha = a; c.strokeStyle = '#d6ecff'; c.lineWidth = 2; c.beginPath(); c.arc(L.jx, L.by, r, 0, 2 * Math.PI); c.stroke(); }
      c.restore(); c.globalAlpha = 1;
      /* the bell and its striker */
      c.beginPath(); c.arc(L.jx, L.by, L.rb, Math.PI, 2 * Math.PI); c.closePath(); c.fillStyle = '#ffd60a'; c.fill(); c.save(); c.clip(); c.fillStyle = '#e0b400'; c.fillRect(L.jx + L.rb * 0.35, L.by - L.rb, L.rb, L.rb); c.fillStyle = '#fff1a0'; c.fillRect(L.jx - L.rb * 0.62, L.by - L.rb, L.rb * 0.16, L.rb); c.restore(); c.beginPath(); c.arc(L.jx, L.by, L.rb, Math.PI, 2 * Math.PI); c.closePath(); c.strokeStyle = K.INK; c.lineWidth = 1.4; c.stroke(); K.box(c, L.jx - L.rb - 3, L.by - 2, 2 * L.rb + 6, 5, '#e0b400', K.INK, 1.2); K.disc(c, L.jx, L.by - L.rb - 3, 3.5, '#8fa2c2', K.INK, 1);
      const br = nar ? 4.5 : 5.5, pv = [L.jx + L.rb + 16 * m, L.by + L.rb * 0.55], tg = [L.jx + L.rb * 0.93 + br, L.by - L.rb * 0.35], arm = Math.hypot(tg[0] - pv[0], tg[1] - pv[1]), ang = Math.atan2(tg[1] - pv[1], tg[0] - pv[0]) + 0.32 * (1 - hit), tip = [pv[0] + arm * Math.cos(ang), pv[1] + arm * Math.sin(ang)];
      K.line(c, [pv, tip], '#cfd8e6', 2.4); K.disc(c, ...tip, br, '#8fa2c2', K.INK, 1.2); K.disc(c, ...pv, 3, '#16213a');
      /* the glass */
      dome(c, L); c.fillStyle = 'rgba(200,225,255,.07)'; c.fill(); c.strokeStyle = 'rgba(220,235,255,.75)'; c.lineWidth = 2; c.stroke();
      K.line(c, [[L.jx - L.hw + 9, L.yb - 26], [L.jx - L.hw + 9, L.ys]], 'rgba(255,255,255,.22)', 3); K.box(c, L.jx - 9, L.yt - 8, 18, 8, '#8fa2c2', K.INK, 1.2);
      /* pump light and meter reading */
      const pw = L.px[1] - L.px[0], ph = L.yb - L.pt, gx = L.px[0] + pw * 0.82, gy = L.pt + ph * 0.2, ga = Math.PI * (0.8 + 1.4 * (1 - r0)), gr = pw * 0.15 * 0.7;
      AR.disc(c, L.px[0] + pw * 0.2, L.pt + ph * 0.6, nar ? 4 : 5, play && t >= TON ? '#3ddc84' : '#24344f', K.INK, 1.2); AR.seg(c, [[gx, gy], [gx + gr * Math.cos(ga), gy + gr * Math.sin(ga)]], '#e5484d', 1.8); AR.disc(c, gx, gy, 2, '#1b2436');
      const bx = (L.mx[0] + L.mx[1]) / 2, mk = m / 1.2, h = L.yb - L.mt - 40, lev = r0 * (0.82 + 0.18 * hit), pct = r0 >= 1 ? 100 : Math.floor(100 * r0); if (pct > 0) { AR.rbox(c, bx - 6 * mk, L.mt + 13 + h * (1 - lev), 12 * mk, h * lev, 1.5, '#22b8f0'); c.fillStyle = '#8fe0ff'; c.fillRect(bx - 4.5 * mk, L.mt + 13 + h * (1 - lev), 2 * mk, h * lev); }
       K.txt(c, E, 'Air left: ' + pct + '%', W - 12, 10, { a: 'right', b: 'top' });
    },
  });
}
