/* Cartoon people shared by the simulations. Load after kit.js.
   People.head(x, px, py, r, d, o): a head of radius r centred on (px, py). d = 1 faces right, -1 faces left, 0 faces the viewer.
     o.li = true draws Mr. Li (short black hair, fuller on top, black rectangular glasses); o.hair, o.toque and o.mood ('smile', 'flat', 'wow') change the others.
     o.air = true lifts the hair, for free fall.
   People.limb(x, points, w0, w1, colour): an outlined arm or leg that narrows from w0 to w1.
   People.stand(x, px, py, h, d, o): a whole person standing on (px, py), h tall from the soles to the top of the hair. d as for head.
     o takes head's settings (li, hair, mood) and top, pants, shoe (colours), long = true for long hair,
     near and far = [elbow, hand] to pose an arm: [forward, up] in fractions of h from the point under the feet (facing the viewer, forward means outward).
     Below 70 px it leaves out pockets, seams and collar and keeps the outline bold; below 56 px the face is only hair and eyes.
   People.hand(x, wrist, angle, r, thumb, skin, edge, e): the coffee maker's hand from the front page: a palm with two finger lines and a thumb. angle: the way the forearm points,
     r: the radius of the head, thumb: 1 or -1, its side. stand uses it with o.palms from 150 px tall; everyone else keeps a round hand.
   People.LI: his colours (charcoal mock-neck top, jeans, brown shoes). */
const People = (() => {
  const EDGE = '#f4f7fb', INK = '#141b29', SKIN = '#e8b98f', TAU = Math.PI * 2, LI = { hair: '#15181f', top: '#4a5262', far: '#343b49', pants: '#38578c', farPants: '#273e66', shoe: '#8a5530', skin: SKIN };
  const seq = (x, q) => { x.beginPath(); q.forEach((p, i) => i ? p.length === 4 ? x.quadraticCurveTo(...p) : x.lineTo(...p) : x.moveTo(...p)); };
  function limb(x, p, w0, w1, col, edge = EDGE, e = 1.5) {
    const n = p.length - 1, w = i => (w0 + (w1 - w0) * i / n) / 2, go = g => { x.beginPath(); for (let i = 0; i <= n; i++) { x.moveTo(p[i][0] + w(i) + g, p[i][1]); x.arc(p[i][0], p[i][1], w(i) + g, 0, TAU); if (i < n) { const [a, b] = p[i], [c, d] = p[i + 1], l = Math.hypot(c - a, d - b) || 1, u = -(d - b) / l, v = (c - a) / l, r = w(i) + g, s = w(i + 1) + g; x.moveTo(a + u * r, b + v * r); x.lineTo(a - u * r, b - v * r); x.lineTo(c - u * s, d - v * s); x.lineTo(c + u * s, d + v * s); x.closePath(); } } x.fill('nonzero'); };
    /* the pieces turn different ways, so each colour is filled piece by piece through a stroke-free union */
    x.fillStyle = edge; go(e); x.fillStyle = col; go(0);
  }
  function head(x, px, py, r, d, o = {}) {
    const hair = o.hair || (o.li ? LI.hair : '#6b4526'), lw = Math.max(1.1, r * 0.075), s = d || 1, P = (a, b) => [px + s * a * r, py + b * r], M = q => q.map(p => p.length === 4 ? [...P(p[0], p[1]), ...P(p[2], p[3])] : P(...p)), shape = (q, fill, edge, w = lw) => { seq(x, M(q)); x.closePath(); x.lineJoin = 'round'; x.fillStyle = fill; x.fill(); if (edge) { x.strokeStyle = edge; x.lineWidth = w; x.stroke(); } }, mark = (q, c, w) => { seq(x, M(q)); x.strokeStyle = c; x.lineWidth = w; x.lineCap = x.lineJoin = 'round'; x.stroke(); }, spot = (a, b, q, c) => { x.fillStyle = c; x.beginPath(); x.arc(...P(a, b), Math.max(0.9, q * r), 0, TAU); x.fill(); };
    const specs = (a, b, w, h) => { shape([[a, b], [a + w, b], [a + w, b + h], [a, b + h]], '#f7fafe', '#0b0e14', Math.max(1.15, r * 0.13)); };
    const strands = q => { if (r > 9) q.forEach(p => mark(p, o.li ? '#6f7c93' : 'rgba(255,255,255,.4)', Math.max(0.9, r * 0.05))); };
    if (d) {
      /* side view: face, nose and chin first, then the ear, the hair and the glasses */
      shape([[-0.62, 0.62], [-0.98, 0.2, -0.9, -0.3], [-0.7, -1, 0.1, -1], [0.82, -0.98, 0.86, -0.22], [0.88, -0.02], [1.08, 0.2, 1.02, 0.3], [0.88, 0.32], [0.9, 0.62], [0.82, 1.02, 0.36, 1.02], [-0.3, 1.02, -0.62, 0.62]], SKIN, EDGE);
      if (o.toque) {
        shape([[-0.98, 0.42], [-1.02, -0.2, -0.86, -0.36], [-0.1, -0.36], [-0.2, 0.1, -0.42, 0.12], [-0.5, 0.5, -0.98, 0.42]], hair, EDGE);
        shape([[-1, -0.42], [-0.96, -1.42, 0, -1.42], [0.94, -1.42, 0.96, -0.42]], o.toque, EDGE); shape([[-1.08, -0.62], [1.04, -0.62], [1.04, -0.3], [-1.08, -0.3]], o.band || o.toque, EDGE); x.fillStyle = EDGE; x.beginPath(); x.arc(...P(0, -1.5), r * 0.24, 0, TAU); x.fill();
      } else {
        const up = o.air ? 0.45 : 0;
        shape([[-0.66, 0.5], [-1.1, 0.2, -1.1, -0.4], [-1.12, -1.1 - up, -0.5, -1.26 - up], [0.1, -1.5 - up, 0.66, -1.22 - up], [1.06, -1.02 - up, 0.94, -0.56], [0.78, -0.42], [0.7, -0.6], [0.5, -0.4], [0.36, -0.58], [0.14, -0.36], [0.02, -0.34, 0, 0.02], [-0.18, 0.06], [-0.24, -0.16], [-0.46, -0.1], [-0.42, 0.34], [-0.6, 0.36, -0.66, 0.5]], hair, EDGE);
        strands([[[-0.78, -0.5], [-0.6, -1, -0.16, -1.12 - up]], [[-0.4, -0.5], [-0.16, -0.9, 0.3, -1.08 - up]], [[0.02, -0.52], [0.24, -0.84, 0.66, -0.96 - up]]]);
      }
      x.fillStyle = SKIN; x.beginPath(); x.ellipse(...P(-0.32, 0.18), r * 0.15, r * 0.21, 0, 0, TAU); x.fill(); x.strokeStyle = '#a8744c'; x.lineWidth = Math.max(0.9, r * 0.06); x.stroke();
      if (o.li) { mark([[-0.26, 0.02], [0.4, 0]], '#0b0e14', Math.max(1.2, r * 0.09)); specs(0.4, -0.14, 0.46, 0.38); spot(0.67, 0.06, 0.09, INK); } else { spot(0.58, 0.04, 0.1, INK); mark([[0.42, -0.18], [0.74, -0.18]], hair, Math.max(1, r * 0.08)); }
      if (o.mood === 'wow') { x.fillStyle = INK; x.beginPath(); x.ellipse(...P(0.66, 0.62), r * 0.1, r * 0.13, 0, 0, TAU); x.fill(); } else mark(o.mood === 'flat' ? [[0.5, 0.62], [0.86, 0.62]] : [[0.4, 0.54], [0.6, 0.76, 0.84, 0.58]], INK, Math.max(1, r * 0.08));
    } else {
      const up = o.air ? 1 : 0;
      for (const q of [-1, 1]) { x.fillStyle = SKIN; x.beginPath(); x.ellipse(px + q * r * 0.96, py + r * 0.1, r * 0.16, r * 0.24, 0, 0, TAU); x.fill(); x.strokeStyle = EDGE; x.lineWidth = lw; x.stroke(); }
      shape([[-0.94, -0.3], [-0.98, 0.46, -0.6, 0.78], [-0.34, 1.02, 0, 1.02], [0.34, 1.02, 0.6, 0.78], [0.98, 0.46, 0.94, -0.3], [0.9, -1, 0, -1], [-0.9, -1, -0.94, -0.3]], SKIN, EDGE);
      if (up) shape([[-0.98, -0.02], [-1.1, -0.7], [-1.16, -1.5], [-0.8, -1.2], [-0.62, -1.95], [-0.3, -1.36], [0.02, -2.08], [0.3, -1.36], [0.66, -1.95], [0.8, -1.2], [1.18, -1.48], [1.1, -0.7], [0.98, -0.02], [0.84, -0.34], [0.6, -0.56], [0.3, -0.46], [0, -0.58], [-0.3, -0.46], [-0.6, -0.56], [-0.84, -0.34]], hair, EDGE);
      else shape([[-0.98, 0.02], [-1.16, -0.4, -1.04, -0.78], [-0.86, -1.34, -0.2, -1.36], [0.4, -1.52, 0.8, -1.16], [1.18, -0.86, 1.06, -0.36], [0.98, 0.02], [0.86, -0.3], [0.74, -0.5], [0.52, -0.4], [0.3, -0.62], [0.06, -0.4], [-0.2, -0.6], [-0.42, -0.38], [-0.68, -0.52], [-0.84, -0.3]], hair, EDGE);
      strands(up ? [[[-0.66, -0.7], [-0.62, -1.6]], [[0.02, -0.74], [0.02, -1.7]], [[0.66, -0.7], [0.66, -1.6]]] : [[[-0.72, -0.66], [-0.6, -1, -0.2, -1.14]], [[-0.2, -0.76], [0, -1.04, 0.36, -1.18]], [[0.34, -0.76], [0.56, -0.98, 0.82, -0.86]]]);
      if (o.li) { specs(-0.74, -0.16, 0.6, 0.42); specs(0.14, -0.16, 0.6, 0.42); mark([[-0.14, 0], [0.14, 0]], '#0b0e14', Math.max(1.4, r * 0.11)); for (const q of [-1, 1]) mark([[q * 0.74, -0.02], [q * 0.94, -0.04]], '#0b0e14', Math.max(1.2, r * 0.09)); }
      for (const q of [-1, 1]) spot(q * 0.44, 0.06, up ? 0.12 : 0.095, INK);
      if (o.mood === 'wow') { x.fillStyle = INK; x.beginPath(); x.ellipse(...P(0, 0.66), r * 0.14, r * 0.18, 0, 0, TAU); x.fill(); } else mark(o.mood === 'flat' ? [[-0.28, 0.64], [0.28, 0.64]] : [[-0.32, 0.56], [0, 0.86, 0.32, 0.56]], INK, Math.max(1.1, r * 0.1));
    }
  }
  let H2 = null;
  function hand(x, w, angle, r, thumb = 1, skin = SKIN, edge = EDGE, e = 1.5) {
    H2 = H2 || [new Path2D('M0-2.4L1-2.4q3-1.1 5.6-.5 3 .8 3 3.1-.1 2.300-3.200 2.600Q4 3.100 1 2.400L0 2.400z'), new Path2D('M2.200 1.800Q4 4.900 6.400 4.500q1.400-.7.2-2.200L5 1.200'), new Path2D('M5 1.300L6.500 2.700M9-.9H7M9 .8H7.200')];
    const k = r * 0.105; x.save(); x.translate(w[0], w[1]); x.rotate(angle); x.scale(k, k * thumb); x.lineJoin = x.lineCap = 'round';
    x.strokeStyle = edge; x.lineWidth = 2 * e / k; x.stroke(H2[0]); x.stroke(H2[1]); x.fillStyle = skin; x.fill(H2[0]); x.fill(H2[1]);
    x.strokeStyle = 'rgba(96,52,24,.75)'; x.lineWidth = Math.max(0.55, 1 / k); x.stroke(H2[2]); x.restore();
  }
  const dark = (c, k = 0.72) => '#' + [1, 3, 5].map(i => Math.round(parseInt(c.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
  /* a head too small for a drawn face: skin, a cap of hair, eyes, and glasses for Mr. Li */
  function tiny(x, px, py, r, d, o) {
    const s = d || 1, hair = o.hair || (o.li ? LI.hair : '#6b4526'), dot = (a, b, q) => { x.fillStyle = INK; x.beginPath(); x.arc(px + s * a * r, py + b * r, q, 0, TAU); x.fill(); };
    const cap = () => { x.beginPath(); if (d) { x.moveTo(px + s * r * 1.0, py - r * 0.42); x.quadraticCurveTo(px + s * r * 0.9, py - r * 1.32, px - s * r * 0.1, py - r * 1.3); x.quadraticCurveTo(px - s * r * 1.25, py - r * 1.2, px - s * r * 1.1, py + r * 0.1); x.lineTo(px - s * r * 0.75, py + r * 0.62); x.quadraticCurveTo(px - s * r * 0.35, py + r * 0.1, px - s * r * 0.2, py - r * 0.4); } else { x.moveTo(px - r * 1.08, py + r * 0.05); x.quadraticCurveTo(px - r * 1.2, py - r * 1.28, px, py - r * 1.3); x.quadraticCurveTo(px + r * 1.2, py - r * 1.28, px + r * 1.08, py + r * 0.05); x.quadraticCurveTo(px + r * 0.7, py - r * 0.45, px, py - r * 0.42); x.quadraticCurveTo(px - r * 0.7, py - r * 0.45, px - r * 1.08, py + r * 0.05); } x.closePath(); };
    x.fillStyle = EDGE; x.beginPath(); x.arc(px, py, r * 1.02 + 1, 0, TAU); x.fill(); cap(); x.lineJoin = 'round'; x.strokeStyle = EDGE; x.lineWidth = 2; x.stroke();
    x.fillStyle = SKIN; x.beginPath(); x.arc(px, py, r * 1.02, 0, TAU); x.fill(); cap(); x.fillStyle = hair; x.fill();
    const q = Math.max(0.7, r * 0.17); if (o.li) { x.strokeStyle = '#0b0e14'; x.lineWidth = Math.max(1, r * 0.24); x.beginPath(); x.moveTo(px - (d ? s * r * 0.3 : r * 0.85), py + r * 0.12); x.lineTo(px + (d ? s * r * 0.95 : r * 0.85), py + r * 0.12); x.stroke(); } if (d) dot(0.6, 0.12, q); else { dot(-0.42, 0.12, q); dot(0.42, 0.12, q); }
  }
  /* a white sock shows between the shoe and the trouser leg, which ends in a straight hem d before the ankle */ const cuffed = (x, kn, an, d, w, edge, e, draw) => { const l = Math.hypot(an[0] - kn[0], an[1] - kn[1]) || 1, u = (an[0] - kn[0]) / l, v = (an[1] - kn[1]) / l, P = (s, t) => [an[0] - u * s - v * t, an[1] - v * s + u * t], b = w * 0.8 + e; x.save(); x.beginPath(); x.rect(-1e4, -1e4, 2e4, 2e4); [P(d, -b), P(d, b), P(-3 * w, b), P(-3 * w, -b)].forEach((q, i) => x[i ? 'lineTo' : 'moveTo'](...q)); x.closePath(); x.clip('evenodd'); draw(); x.restore(); x.strokeStyle = edge; x.lineWidth = e; x.lineCap = 'butt'; x.beginPath(); x.moveTo(...P(d - e / 2, -w / 2 - e)); x.lineTo(...P(d - e / 2, w / 2 + e)); x.stroke(); x.lineCap = 'round'; };
  function stand(x, px, py, h, d, o = {}) {
    const li = o.li, top = o.top || (li ? LI.top : '#2f9e6b'), pants = o.pants || (li ? LI.pants : '#3c5a92'), shoe = o.shoe || (li ? LI.shoe : '#e9eef6'), hair = o.hair || (li ? LI.hair : '#6b4526'), s = d || 1, big = h >= 70, e = Math.min(1.8, Math.max(1.1, h * 0.016)), P = ([a, b]) => [px + s * a * h, py - b * h], r = h * 0.086, hd = 0.878;
    const shape = (q, c, k = s) => { seq(x, q.map(p => p.length === 4 ? [px + k * p[0] * h, py - p[1] * h, px + k * p[2] * h, py - p[3] * h] : [px + k * p[0] * h, py - p[1] * h])); x.closePath(); x.lineJoin = 'round'; x.strokeStyle = EDGE; x.lineWidth = e * 2; x.stroke(); x.fillStyle = c; x.fill(); };
    const seam = (q, c, k = s, w = 0.011) => { seq(x, q.map(p => p.length === 4 ? [px + k * p[0] * h, py - p[1] * h, px + k * p[2] * h, py - p[3] * h] : [px + k * p[0] * h, py - p[1] * h])); x.strokeStyle = c; x.lineWidth = Math.max(1, w * h); x.lineCap = x.lineJoin = 'round'; x.stroke(); };
    /* palms(elbow, hand, thumb) in pixels */
    const palms = (a, q, t) => { const l = Math.hypot(q[0] - a[0], q[1] - a[1]) || 1, u = [(q[0] - a[0]) / l, (q[1] - a[1]) / l], w = 0.018 * h; hand(x, [q[0] - u[0] * w, q[1] - u[1] * w], Math.atan2(u[1], u[0]), r, t, SKIN, EDGE, e); };
    const ball = q => { x.beginPath(); x.arc(...q, h * 0.034 + e, 0, TAU); x.fillStyle = EDGE; x.fill(); x.beginPath(); x.arc(...q, h * 0.034, 0, TAU); x.fillStyle = SKIN; x.fill(); };
    if (d) {
      const arm = (q, c) => { if (o.palms && h >= 150) palms(P(q[0]), P(q[1]), -s); else ball(P(q[1])); const [a, b] = q, cuff = [a[0] + (b[0] - a[0]) * 0.82, a[1] + (b[1] - a[1]) * 0.82]; limb(x, [P([-0.004, 0.722]), P(a), P(cuff)], h * 0.07, h * 0.05, c, EDGE, e); };
      const leg = (f, c, k) => { const y = 0.052, K = P([f * 0.6 + 0.012, 0.26]), A = P([f, y]); limb(x, [P([f + 0.004, 0.13]), A], h * 0.05, h * 0.05, k === shoe ? '#fbfcfe' : '#d5dce6', EDGE, e); shape([[f - 0.038, 0.002], [f - 0.046, 0.05], [f + 0.03, 0.058], [f + 0.098, 0.046, f + 0.096, 0.002]], k); if (big) seam([[f - 0.036, 0.01], [f + 0.09, 0.01]], '#141b29'); cuffed(x, K, A, 0.044 * h, 0.066 * h, EDGE, e, () => limb(x, [P([f * 0.2, 0.46]), K, A], h * 0.092, h * 0.062, c, EDGE, e)); if (big) seam([[f - 0.021, 0.057], [f + 0.022, 0.059]], '#7d8aa0'); };
      if (o.long) shape([[0.02, 0.985], [-0.12, 0.99, -0.112, 0.86], [-0.115, 0.76, -0.085, 0.715], [-0.03, 0.72, -0.02, 0.8]], hair);
      arm(o.far || [[0.035, 0.6], [0.075, 0.485]], dark(top)); leg(0.052, dark(pants), dark(shoe, 0.8)); leg(-0.042, pants, shoe);
      limb(x, [P([0.002, 0.75]), P([0.008, 0.81])], h * 0.07, h * 0.066, SKIN, EDGE, e);
      shape([[-0.046, 0.776], [-0.094, 0.745, -0.088, 0.66], [-0.082, 0.58, -0.07, 0.53], [-0.074, 0.45], [0.066, 0.45], [0.066, 0.54], [0.082, 0.62, 0.076, 0.69], [0.066, 0.76, 0.044, 0.776]], top);
      if (big) { seam([[-0.066, 0.472], [0.058, 0.472]], dark(top, 0.6)); seam([[-0.04, 0.768], [0.004, 0.752, 0.04, 0.768]], dark(top, 0.6)); }
      (h < 56 ? tiny : head)(x, ...P([0.012, hd]), r, d, o); arm(o.near || [[-0.03, 0.598], [0.006, 0.478]], top);
    } else {
      const arm = (q, k) => { const N = ([a, b]) => [px + k * a * h, py - b * h], [a, b] = q, cuff = [a[0] + (b[0] - a[0]) * 0.82, a[1] + (b[1] - a[1]) * 0.82]; if (o.palms && h >= 150) palms(N(a), N(b), b[1] < a[1] ? k : -k); else ball(N(b)); limb(x, [N([0.096, 0.722]), N(a), N(cuff)], h * 0.066, h * 0.048, top, EDGE, e); };
      if (o.long) for (const k of [-1, 1]) shape([[0, 0.97], [0.12, 0.98, 0.108, 0.86], [0.12, 0.76, 0.092, 0.715], [0.04, 0.72, 0.03, 0.8]], hair, k);
      for (const k of [-1, 1]) limb(x, [[px + k * 0.056 * h, py - 0.13 * h], [px + k * 0.057 * h, py - 0.058 * h]], h * 0.05, h * 0.05, '#fbfcfe', EDGE, e);
      for (const k of [-1, 1]) { shape([[0.03, 0.002], [0.028, 0.05, 0.058, 0.058], [0.1, 0.05, 0.098, 0.002]], shoe, k); if (big) seam([[0.034, 0.01], [0.092, 0.01]], '#141b29', k); }
      for (const k of [-1, 1]) { const K = [px + k * 0.05 * h, py - 0.26 * h], A = [px + k * 0.057 * h, py - 0.058 * h]; cuffed(x, K, A, 0.04 * h, 0.066 * h, EDGE, e, () => limb(x, [[px + k * 0.04 * h, py - 0.45 * h], K, A], h * 0.082, h * 0.062, pants, EDGE, e)); if (big) seam([[0.036, 0.059], [0.08, 0.059]], '#7d8aa0', k); }
      /* arms wait behind the body unless they are posed in front of it */
      if (!o.near) arm([[0.138, 0.6], [0.136, 0.478]], 1); if (!o.far) arm([[0.138, 0.6], [0.136, 0.478]], -1);
      limb(x, [P([0, 0.75]), P([0, 0.81])], h * 0.074, h * 0.07, SKIN, EDGE, e);
      const half = [[0.044, 0.782], [0.112, 0.774, 0.118, 0.728], [0.1, 0.62, 0.087, 0.55], [0.09, 0.45]]; shape([...half, ...half.slice().reverse().reduce((q, p, i, A) => { const n = A[i + 1]; if (!i) q.push([-p[0], p[1]]); if (n) q.push(p.length === 4 ? [-p[0], p[1], -n[n.length - 2], n[n.length - 1]] : [-n[n.length - 2], n[n.length - 1]]); return q; }, [])], top);
      if (big) { seam([[-0.084, 0.472], [0.084, 0.472]], dark(top, 0.6)); seam([[0, 0.752], [0, 0.476]], dark(top, 0.6)); seam([[-0.042, 0.774], [0, 0.735, 0.042, 0.774]], dark(top, 0.6), s, 0.016); for (const k of [-1, 1]) seam([[0.036, 0.565], [0.066, 0.53]], dark(top, 0.6), k); }
      (h < 56 ? tiny : head)(x, ...P([0, hd]), r, 0, o); if (o.near) arm(o.near, 1); if (o.far) arm(o.far, -1);
    }
  }
  return { EDGE, INK, SKIN, LI, limb, head, hand, stand };
})();
