/* sph3u-03-tug-on-sled (puzzle of the day) */
/* SPH3U Ch 3: an adult and a child pull a sled at rest on the snow with ropes, each with 150 N, in opposite directions (spring scales in the ropes show it).
   Numbers: F_net = 150 N left + 150 N right = 0, so a = 0 and the sled at rest stays at rest (v = 0 the whole time).
   Both lean back, front heels dug in, hands round the rope (PotdArt.pusher); nothing moves. */
{
  const OR = '#ff9f43', F = 150, HA = 1.8, HC = 1.3, XA = -2.3, XC = 2.3;
  /* the site's wooden sled (PotdArt.sled) with a small crate strapped on; returns the rope eyes at its back and front */
  const sled = (c, K, x, y, k) => { const L = 1.12 * k, q = L / 100, eye = PotdArt.sled(c, x, y, L); PotdArt.crate(c, x - 4 * q, y - 22 * q, 0.34 * k, { sole: null, nar: true }); return [[x - 48 * q, y - 18 * q], eye]; };
  /* a spring scale (PotdArt.springScale) in a rope: centred on m, along the rope from the person (ring) toward the sled (hook), len px long; returns its two ends */
  const scale = (c, m, from, len) => { const dx = m[0] - from[0], dy = m[1] - from[1], l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l, a = [m[0] - ux * len / 2, m[1] - uy * len / 2], b = [m[0] + ux * len / 2, m[1] + uy * len / 2]; PotdArt.springScale(c, a[0], a[1], b[0], b[1], { v: 0.6, w: Math.max(9, len * 0.22) }); return [a, b]; };
  Potd.add({
    id: 'sph3u-03-tug-on-sled', course: 'SPH3U', ch: 3, diff: 1, title: 'Equal pulls on a sled',
    q: 'Does the sled speed up?', lede: 'The sled starts at rest. An adult and a child pull on it in opposite directions, and the scales in the ropes read the same.',
    picks: [{ a: 'N', label: 'No, it stays' }, { a: 'L', label: 'Yes, to the left' }, { a: 'R', label: 'Yes, to the right' }], right: 'N',
    ok: 'Right! It stays at rest.', no: 'Not quite. It stays at rest.',
    mis: 'Forces on an object can cancel out.', why: 'Equal pulls in opposite directions give a net force of zero, so the sled doesn’t speed up, whoever is bigger.',
    aria: 'At night on a snowy lawn by the Rideau River, an adult on the left and a child on the right lean back and pull ropes tied to a sled between them. A spring scale is in each rope.',
    view: { x: [-3.6, 3.6], y: [-0.8, 3.6], nar: { x: [-3.4, 3.4], y: [-0.8, 4.4] } }, T: 2.2, rate: 0.6, hold: 1.3, note: '', slow: '',
    still(c, E) {
      const K = E.K, { W, H, nar, k, X, Y } = E, gy = Y(0);
      K.night(c, E, { fb: Y(nar ? 1.5 : 1.2), river: gy - 6, moon: [W * 0.5, nar ? 34 : 40], clouds: [[0.2, nar ? 32 : 34, nar ? 0.4 : 0.6, 1, 1], [0.84, nar ? 78 : 92, nar ? 0.32 : 0.5, 2, 0]] });
      /* snow: pale bands, soft drifts along the far edge, faint blue shadows in the dips */
      const sy = gy - 6; K.bands(c, W, sy, H, ['#eaf1f8', '#e1eaf4', '#d6e2ee', '#cbd9e8']);
      c.fillStyle = '#f4f8fc'; c.strokeStyle = '#9ec5df'; c.lineWidth = 1.2; for (let x = -10, i = 0; x < W + 20; i++) { const w = (nar ? 26 : 38) * (0.7 + 0.6 * K.sd(i + 7)), h = w * 0.16; c.beginPath(); c.ellipse(x + w / 2, sy + 1, w / 2, h, 0, Math.PI, 0); c.fill(); c.stroke(); x += w * 0.9; }
      c.strokeStyle = 'rgba(110,145,185,.35)'; c.lineWidth = 1.3; c.beginPath(); for (let i = 0; i < 14; i++) { const a = W * K.sd(i + 31), b = sy + 10 + (H - sy - 14) * K.sd(i + 57), l = (nar ? 14 : 22) + 20 * K.sd(i + 3); c.moveTo(a, b); c.quadraticCurveTo(a + l / 2, b + 3, a + l, b); } c.stroke();
      c.fillStyle = 'rgba(255,255,255,.9)'; for (let i = 0; i < 26; i++) K.disc(c, W * K.sd(i + 90), sy + 8 + (H - sy - 10) * K.sd(i + 120), 1, '#ffffff');
      K.pine(c, X(nar ? -3.1 : -3.25), gy - 5, Math.max(k * 2.2, 40) / 44); K.pine(c, X(nar ? 3.05 : 3.25), gy - 5, Math.max(k * 1.8, 34) / 44);
    },
    frame(c, E, S) {
      const K = E.K, { X, Y, k, nar, W } = E, go = S.st !== 'ask', t = S.t, gy = Y(0), hy = 0.95;
      /* the sled first (its rope eyes), then ropes from the hands to the sled with a spring scale in each */
      const [eb, ef] = sled(c, K, X(0), gy, k);
      const la = [X(XA + 0.34), Y(hy)], ra = [X(XC - 0.3), Y(hy)], sl = eb, sr = ef, len = 0.55 * k;
      const m1 = [(la[0] + sl[0]) / 2, (la[1] + sl[1]) / 2], m2 = [(ra[0] + sr[0]) / 2, (ra[1] + sr[1]) / 2];
      const [a1, b1] = [[m1[0] - (m1[0] - la[0]) / Math.hypot(m1[0] - la[0], m1[1] - la[1]) * len / 2, m1[1] - (m1[1] - la[1]) / Math.hypot(m1[0] - la[0], m1[1] - la[1]) * len / 2], [m1[0] + (m1[0] - la[0]) / Math.hypot(m1[0] - la[0], m1[1] - la[1]) * len / 2, m1[1] + (m1[1] - la[1]) / Math.hypot(m1[0] - la[0], m1[1] - la[1]) * len / 2]];
      const [a2, b2] = [[m2[0] - (m2[0] - ra[0]) / Math.hypot(m2[0] - ra[0], m2[1] - ra[1]) * len / 2, m2[1] - (m2[1] - ra[1]) / Math.hypot(m2[0] - ra[0], m2[1] - ra[1]) * len / 2], [m2[0] + (m2[0] - ra[0]) / Math.hypot(m2[0] - ra[0], m2[1] - ra[1]) * len / 2, m2[1] + (m2[1] - ra[1]) / Math.hypot(m2[0] - ra[0], m2[1] - ra[1]) * len / 2]];
      /* each rope runs on past the hands that hold it and hangs a little behind them */
      const tail = (p, q, s2) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), ux = (p[0] - q[0]) / l, uy = (p[1] - q[1]) / l, a = [p[0] + ux * 0.2 * k * s2, p[1] + uy * 0.2 * k * s2]; return [p, a, [a[0] + ux * 0.05 * k, a[1] + 0.32 * k * s2]]; };
      for (const q of [[la, a1], [b1, sl], [ra, a2], [b2, sr], tail(la, a1, 1), tail(ra, a2, 0.8)]) { K.line(c, q, '#5a4630', 3.4); K.line(c, q, '#e9d9b5', 2); }
      scale(c, m1, la, len); scale(c, m2, ra, len);
      const o = { a: 'center', s: nar ? 13 : 15 }; K.txt(c, E, F + ' N', m1[0] + (nar ? 9 : 12), m1[1] - (nar ? 18 : 22), o); K.txt(c, E, F + ' N', m2[0] - (nar ? 11 : 14), m2[1] - (nar ? 18 : 22), o);
      /* both lean back and dig in their front heels, hands closed round the rope (PotdArt.pusher); nobody moves, since the pulls cancel */
      const pull = (x, h, d, at, to, look) => { const back = [at[0] - (to[0] - at[0]) / Math.hypot(to[0] - at[0], to[1] - at[1]) * 0.1 * k * h / 1.7, at[1] - (to[1] - at[1]) / Math.hypot(to[0] - at[0], to[1] - at[1]) * 0.1 * k * h / 1.7], turn = Math.atan2(to[1] - at[1], to[0] - at[0]);
        PotdArt.pusher(c, { x: X(x), y: gy, k, h, dir: d, lean: -20, drop: 0.06, strain: 0.6, feet: [{ x: X(x + d * 0.3 * h / 1.7), tilt: -0.38 }, { x: X(x - d * 0.24 * h / 1.7) }],
          hands: [{ at, kind: 'grip', turn, w: 3.4 }, { at: back, kind: 'grip', turn, w: 3.4 }], look }); };
      pull(XA + 0.02, HA, 1, la, a1, { top: '#22b8f0', pants: '#3a4b68', shoe: '#1b2233', hair: '#3b2a1e' });
      pull(XC - 0.02, HC, -1, ra, a2, { top: '#ffd60a', pants: '#3a4b68', shoe: '#1b2233', hair: '#7a4a24', long: true });
      /* the two forces on the sled: same length, opposite ways */
      if (go) { c.globalAlpha = K.clamp(t / 0.5, 0, 1); const y = Y(nar ? 1.25 : 1.05), L = nar ? 50 : 66; K.arrow(c, X(0) - 4, y, X(0) - 4 - L, y, '#ff9f43'); K.arrow(c, X(0) + 4, y, X(0) + 4 + L, y, '#ff9f43'); K.line(c, [[X(0), y + 6], [X(0), Y(0.42)]], 'rgba(255,255,255,.5)', 1.4, [4, 4]);
        if (t > 0.9) { c.globalAlpha = K.clamp((t - 0.9) / 0.4, 0, 1); K.txt(c, E, 'Net force 0', X(0), y - (nar ? 16 : 20), o); } c.globalAlpha = 1; }
      K.txt(c, E, 'v = 0.00 m/s', W - 12, 10, { a: 'right', b: 'top' });
    },
  });
}
