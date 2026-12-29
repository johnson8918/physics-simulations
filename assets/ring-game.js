/* Steer by Hand Rules: the game of the right-hand rules page. Mr. Li's ship carries a straight conductor through a uniform field, and only the
   motor force steers it. The next ring lies up, down, left, right, in or out; the student picks the current or the field that pushes the ship there.
   RingGame.setup({ renderer, stage, tag, reduce }) once; RingGame.frame(t) while RingGame.on; RingGame.show(true or false).
   x is right, y is up, z is out of the screen, as on the simulation side. F = c (flow x B), c = 1 for conventional current, -1 for electron flow. */
window.RingGame = (() => {
  const $ = id => document.getElementById(id), V = (x, y, z) => new THREE.Vector3(x, y, z), TAU = Math.PI * 2;
  const DIR = { U: [0, 1, 0], D: [0, -1, 0], L: [-1, 0, 0], R: [1, 0, 0], O: [0, 0, 1], I: [0, 0, -1] }, KEYS = Object.keys(DIR);
  const WORD = { U: 'up', D: 'down', L: 'left', R: 'right', O: 'out', I: 'in' }, CAP = { U: 'Up', D: 'Down', L: 'Left', R: 'Right', O: 'Out', I: 'In' };
  const OPP = { U: 'D', D: 'U', L: 'R', R: 'L', O: 'I', I: 'O' };
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], keyOf = v => KEYS.find(k => DIR[k].every((n, i) => n === v[i])) || null;
  /* the push on the conductor: null when the flow lies along the field */
  const push = (flow, B, c) => { const f = cross(DIR[flow], DIR[B]).map(n => n * c + 0); return keyOf(f); };

  /* ---------- the flights. Each ring is [what the student sets, the flow, what makes the field]: M the ship's flow, B the field, W the flow in the wire that makes the field;
     1 conventional, -1 electrons. A round opens with its new idea and then swaps it with something known; the last one is mixed */
  const LEVELS = [
    { name: 'conventional current, then electron flow', mix: () => [['M', 1], ['M', 1], ['M', -1], ['M', -1]] },
    { name: 'you set the field', mix: () => [['B', 1], ['B', 1], ['B', -1], ['M', -1]] },
    { name: 'a straight wire makes the field', mix: () => [['M', 1, 'wire'], ['M', 1, 'wire'], ['B', -1], ['M', -1, 'wire']] },
    { name: 'a coil makes the field, and the wire comes back', mix: () => [['M', 1, 'coil'], ['M', 1, 'coil'], ['M', -1, 'wire'], ['M', -1, 'coil']] },
    { name: 'wire and coil mixed, and you steer the wire too', mix: () => { const c = any([1, -1]), [a, b] = any([['coil', 'wire'], ['wire', 'coil']]); return any([[['W', c, 'wire'], ['M', -c, a], ['W', -c, 'wire'], ['M', c, b]], [['M', c, a], ['W', -c, 'wire'], ['M', -c, b], ['W', c, 'wire']]]); } },
  ].map(l => ({ rings: 4, deal: i => ({ ask: G.mix[i][0], c: G.mix[i][1], src: G.mix[i][2] }), ...l }));
  const LIVES = 3, GATE = 2.95, SPAN = 11.5, TIP = 2.12 /* where the six words stand on the ship's axes */;
  let tip = TIP; const G = { on: false, level: 0, ring: 0, lives: LIVES, phase: 'aim', q: null, pick: null, random: Math.random };
  const any = a => a[Math.floor(G.random() * a.length)];
  /* a ring in any direction but the one the ship has just come from, and a given that the push can come from */
  function deal(last) {
    const { ask, c, src } = LEVELS[G.level].deal(G.ring), to = any(KEYS.filter(k => !last || (k !== OPP[last] && k !== last)));
    const given = any(KEYS.filter(k => k !== to && k !== OPP[to] && !(G.q && G.q.given === k)));
    const ans = KEYS.find(k => (ask === 'M' ? push(k, given, c) : push(given, k, c)) === to), was = G.q && G.q.s;
    if (ask === 'W') { const { s, w } = source(src, to, ans, was); return { ask, c, to, given, ans: c > 0 ? w : OPP[w], src, s, w: null }; }
    return { ask, c, to, given, ans, ...(src ? source(src, to, given, was) : {}) };
  }
  /* where the wire or the coil stands, and which way the conventional current goes in it, so that the field at the ship is B. Never where the ring is.
     A wire at s with the current w: B is along w x r, and r = -s goes from the wire to the ship. A coil has its axis through the ship, and B along it */
  function source(src, to, B, was) {
    const other = a => { const b = a.filter(k => k !== was); return any(b.length ? b : a); }; /* not where the last one was, if there is another place */
    if (src === 'coil') return { src, s: other([B, OPP[B]].filter(k => k !== 'U')) }; /* not above: the words stand there */
    const s = other(KEYS.filter(k => k !== to && k !== B && k !== OPP[B])); return { src, s, w: keyOf(cross(DIR[OPP[s]], DIR[B]).map(n => n + 0)) };
  }

  /* the field at the ship from a wire at s with the conventional current w: along w x r */
  const wireField = q => q.w ? keyOf(cross(DIR[q.w], DIR[OPP[q.s]]).map(n => n + 0)) : null, shut = (q, k) => q.ask === 'W' && (k === q.s || k === OPP[q.s]);

  /* ---------- looks */
  /* each round has its own sky, cushions, ring and planets. The arrows keep their colors, so nothing here is red, light blue, white or yellow */
  const THEMES = [
    { sky: 0x211a4d, dark: '#120e30', pad: 0xa15fd0, thread: 0x5b2f86, ring: 0xffc02e, inset: 0x34296e, p: ['#352a72', '#3f3382', '#5a4b9e', '#2d3c7c', '#364890', '#5a3570', '#6b4080'], at: [0, 1, 2] },
    { sky: 0x0e3340, dark: '#071f28', pad: 0x5f7fe0, thread: 0x2f479a, ring: 0x35d0ba, inset: 0x1b4a59, p: ['#1b5566', '#236577', '#3b8394', '#245a52', '#2f6d62', '#2f4a7c', '#3b5a91'], at: [1, 2, 0] },
    { sky: 0x3a1638, dark: '#230a22', pad: 0x8f7bea, thread: 0x4c3aa0, ring: 0xff8fc6, inset: 0x53264f, p: ['#6a2f58', '#7a3a66', '#9a5584', '#4d2f70', '#5d3b82', '#7a3f4e', '#8b4d5c'], at: [2, 0, 1] },
    { sky: 0x143a2c, dark: '#08221a', pad: 0x9a6fd0, thread: 0x53308a, ring: 0xc8f060, inset: 0x22503f, p: ['#22604a', '#2b7058', '#468d72', '#2d5c70', '#386c81', '#4d5a2c', '#5d6b38'], at: [0, 2, 1] },
    { sky: 0x10132b, dark: '#05060f', pad: 0x5d6890, thread: 0x2c3356, ring: 0xffc02e, inset: 0x262b4e, p: ['#4a2f7a', '#5b3b8f', '#8a63c4', '#7a3560', '#8d4472', '#1f5f74', '#2a7388'], at: [2, 1, 0] },
  ]; let look5 = THEMES[0];
  const INK = 0x0d1020, COL = { I: 0xff5a4f, e: 0xeef3fb, B: 0x6cc4ff, F: 0xffd60a };
  let R, stage, scene, cam, sun, grip2, ship, rod, face, ringG, room, tunnel, sky, fieldG, aM, aB, aF, bits, handScene, handCam, hand, ui = {}, reduce = false, ramp;
  const paints = {}, toon = color => paints[color] || (paints[color] = new THREE.MeshToonMaterial({ color, gradientMap: ramp })), flat = (color, o = {}) => new THREE.MeshBasicMaterial({ color, ...o });
  /* a dark edge round a shape: the same shape a little larger, seen from inside. Corners share one direction, so the edge has no gaps */
  const edgeMat = {}, edge = w => edgeMat[w] || (edgeMat[w] = new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { w: { value: w }, c: { value: new THREE.Color(INK) } }, vertexShader: 'uniform float w;void main(){vec4 p=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*(p+vec4(n*w,0.));}', fragmentShader: 'uniform vec3 c;void main(){gl_FragColor=vec4(c,1.);}' }));
  const shells = new Map();
  function shell(geo) {
    if (shells.has(geo)) return shells.get(geo); const g = geo.index ? geo.toNonIndexed() : geo.clone(), p = g.attributes.position, n = g.attributes.normal, m = new Map(), at = i => [p.getX(i), p.getY(i), p.getZ(i)].map(v => Math.round(v * 2e3)).join();
    for (let i = 0; i < p.count; i++) { const k = at(i), s = m.get(k) || V(0, 0, 0); s.add(V(n.getX(i), n.getY(i), n.getZ(i))); m.set(k, s); }
    for (let i = 0; i < p.count; i++) { const s = m.get(at(i)).clone().normalize(); n.setXYZ(i, s.x, s.y, s.z); } shells.set(geo, g); return g;
  }
  const solid = (geo, mat, w = 0.045) => { const m = new THREE.Mesh(geo, mat); if (w) m.add(new THREE.Mesh(shell(geo), edge(w))); return m; };
  const put = (o, x, y, z, to) => { o.position.set(x, y, z); if (to) to.add(o); return o; };
  const UP = V(0, 1, 0), vec = k => V(...DIR[k]);
  const picture = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; return t; };

  /* one arrow is one shape, shaft and head together, from the origin along +y and 1 long */
  function arrow(color, r = 0.075, head = 0.4) {
    const g = new THREE.Group(), q = [[0, 0], [r, 0], [r, 1 - head], [r * 2.7, 1 - head], [0, 1]].map(p => new THREE.Vector2(...p)), geo = new THREE.LatheGeometry(q, 20); geo.computeVertexNormals();
    const m = solid(geo, flat(color), 0.035); g.add(m); g.userData.mat = m.material; g.visible = false; return g;
  }
  const aim = (g, k) => g.quaternion.setFromUnitVectors(UP, vec(k));

  /* words beside the arrows: I, B with its arrow, F_M with its arrow */
  function word(draw, color) { const t = picture(256, 160, (x, w, h) => { x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; for (const pass of [0, 1]) { x.fillStyle = x.strokeStyle = pass ? color : '#0d1020'; draw(x, pass ? 0 : 14); } }); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false })); s.renderOrder = 20; s.scale.set(0.96, 0.6, 1); s.visible = false; return s; }
  const FONT = (s, i = 1) => (i ? 'italic ' : '') + '800 ' + s + 'px "Hanken Grotesk",Arial,sans-serif';
  const letter = (x, t, px, py, s, e, i = 1) => { x.font = FONT(s, i); if (e) { x.lineWidth = e; x.strokeText(t, px, py); } x.fillText(t, px, py); };
  const over = (x, a, b, y, e) => { x.lineWidth = 9 + e; x.beginPath(); x.moveTo(a, y); x.lineTo(b - 8, y); x.stroke(); x.beginPath(); x.moveTo(b, y); x.lineTo(b - 20, y - 13); x.lineTo(b - 20, y + 13); x.closePath(); if (e) { x.lineWidth = e; x.stroke(); } x.fill(); };

  /* Mr. Li at his window */
  const faces = {};
  function look(mood) { return faces[mood] || (faces[mood] = picture(256, 256, x => porthole(x, mood))); }
  function porthole(x, mood) {
      x.fillStyle = '#0d1020'; x.beginPath(); x.arc(128, 128, 126, 0, TAU); x.fill(); x.fillStyle = '#ff8f3d'; x.beginPath(); x.arc(128, 128, 118, 0, TAU); x.fill(); x.fillStyle = '#0d1020'; x.beginPath(); x.arc(128, 128, 101, 0, TAU); x.fill();
      x.save(); x.beginPath(); x.arc(128, 128, 94, 0, TAU); x.clip(); x.fillStyle = '#bfe9ff'; x.fillRect(0, 0, 256, 256);
      x.fillStyle = '#4a5262'; x.strokeStyle = '#141b29'; x.lineWidth = 6; x.beginPath(); x.moveTo(50, 256); x.quadraticCurveTo(56, 196, 104, 188); x.lineTo(152, 188); x.quadraticCurveTo(200, 196, 206, 256); x.closePath(); x.fill(); x.stroke();
      People.head(x, 128, 138, 54, 0, { li: true, mood: mood === 'ouch' ? 'wow' : 'smile' });
      x.restore(); x.strokeStyle = 'rgba(255,255,255,.75)'; x.lineWidth = 9; x.lineCap = 'round'; x.beginPath(); x.arc(128, 128, 80, Math.PI * 1.12, Math.PI * 1.32); x.stroke();
  }

  /* ---------- the two kinds of flow, told apart by color everywhere: the ship, its conductor, the wires and coils, the frame round the picture */
  const TONE = c => c > 0 ? { hull: 0xff8576, belt: 0xc4262e, wire: 0xd95a43, frame: '#ff5a4f' } : { hull: 0xf3f6ff, belt: 0x25344f, wire: 0xa9b7dc, frame: '#93a9de' };
  let toned = 0;
  function tone(c) { if (toned === c) return; toned = c; const u = ship.userData.body.userData, q = TONE(c); u.hull.material = toon(q.hull); u.belt.material = toon(q.belt); ui.box.style.setProperty('--flow', q.frame); }
  /* ---------- the ship */
  function buildShip() {
    ship = new THREE.Group(); scene.add(ship); const body = new THREE.Group(); ship.add(body); ship.userData.body = body;
    const hull = solid(new THREE.SphereGeometry(0.62, 40, 28), toon(TONE(1).hull)); hull.scale.set(1.04, 0.92, 1.04); body.add(hull);
    const belt = solid(new THREE.TorusGeometry(0.64, 0.085, 12, 48), toon(0x7f5cff), 0.035); belt.rotation.x = Math.PI / 2; put(belt, 0, -0.12, 0, body); body.userData.belt = belt; body.userData.hull = hull;
    for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2, leg = solid(new THREE.SphereGeometry(0.15, 18, 14), toon(0xff8f3d), 0.035); leg.scale.set(1, 0.62, 1); put(leg, 0.44 * Math.cos(a), -0.56, 0.44 * Math.sin(a), body); }
    /* a small aerial, off the axes */
    const mast = solid(new THREE.CylinderGeometry(0.022, 0.022, 0.34, 8), toon(0x8b93a8), 0.025); mast.rotation.z = 0.6; put(mast, -0.36, 0.62, -0.1, body); put(solid(new THREE.SphereGeometry(0.07, 14, 12), toon(0xff5a4f), 0.03), -0.46, 0.77, -0.1, body);
    face = new THREE.Sprite(new THREE.SpriteMaterial({ map: look('smile') })); face.scale.set(0.8, 0.8, 1); body.add(face);
    /* the conductor goes right through the ship, and what moves in it shows on both ends */
    rod = new THREE.Group(); ship.add(rod); const wire = solid(new THREE.CylinderGeometry(0.07, 0.07, 2.1, 18), toon(TONE(1).wire), 0.035); rod.add(wire); rod.visible = false;
    const disc = (fill, plus) => picture(128, 128, x => { x.fillStyle = '#0d1020'; x.beginPath(); x.arc(64, 64, 63, 0, TAU); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(64, 64, 54, 0, TAU); x.fill(); x.fillStyle = fill; x.beginPath(); x.arc(64, 64, 45, 0, TAU); x.fill(); x.fillStyle = '#fff'; x.fillRect(38, 57, 52, 14); if (plus) x.fillRect(57, 38, 14, 52); });
    rod.userData = { wire, p: new THREE.SpriteMaterial({ map: disc('#d92b45', true) }), e: new THREE.SpriteMaterial({ map: disc('#101a2c', false) }), dots: [], turn: new THREE.Quaternion(), u: 0 };
    for (let i = 0; i < 6; i++) { const s = new THREE.Sprite(rod.userData.p); s.scale.setScalar(0.32); rod.add(s); rod.userData.dots.push(s); }
    aM = arrow(COL.I, 0.085); aB = arrow(COL.B, 0.085); aF = arrow(COL.F, 0.11, 0.42); ship.add(aM, aB, aF);
    ui.wI = word((x, e) => { x.lineCap = 'round'; x.lineWidth = 19 + e; x.beginPath(); x.moveTo(141, 44); x.lineTo(115, 126); x.moveTo(116, 44); x.lineTo(166, 44); x.moveTo(90, 126); x.lineTo(140, 126); x.stroke(); }, '#ff7a70'); ui.wE = word((x, e) => { letter(x, 'e', 40, 84, 62, e, 0); letter(x, 'flow', 162, 84, 62, e, 0); x.lineCap = 'round'; x.lineWidth = 8 + e; x.beginPath(); x.moveTo(66, 58); x.lineTo(84, 58); x.stroke(); }, '#ffffff');
    ui.wB = word((x, e) => { letter(x, 'B', 124, 96, 104, e); over(x, 88, 176, 34, e); }, '#8fd2ff'); ui.wF = word((x, e) => { letter(x, 'F', 108, 92, 104, e); letter(x, 'M', 166, 122, 54, e, 0); over(x, 78, 158, 30, e); }, '#ffe04a');
    ship.add(ui.wI, ui.wE, ui.wB, ui.wF);
  }

  /* ---------- a room: a cushion on five sides, the ring on the sixth, and a tunnel of hoops from the ring to the next room */
  const lay = (g, k, d) => { g.position.copy(vec(k)).multiplyScalar(d); g.quaternion.setFromUnitVectors(V(0, 0, 1), vec(k)); return g; };
  const stitches = {}; let padGeo, stitch, white, hoopGeo, ringGeo, starGeo;
  function buildRoom(q, at) {
    const to = q.to;
    const g = new THREE.Group(); g.position.copy(at); scene.add(g); g.userData.pads = {}; g.userData.hoops = [];
    for (const k of KEYS) { if (k === to || q.src && k === q.s) continue; const p = new THREE.Group(); const c = solid(padGeo, toon(look5.pad)); c.rotation.x = Math.PI / 2; p.add(c); for (const [r, o] of [[Math.PI / 4, 1], [-Math.PI / 4, 1]]) for (const s of [-1, 1]) { const b = new THREE.Mesh(stitch, stitches[look5.thread] || (stitches[look5.thread] = flat(look5.thread))); b.rotation.z = r; b.position.z = s * 0.165; p.add(b); } lay(p, k, GATE); g.add(p); g.userData.pads[k] = p; }
    const r = new THREE.Group(); r.add(solid(ringGeo, toon(look5.ring), 0.05)); for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + 0.2, m = new THREE.Mesh(starGeo, white); m.position.set(0.86 * Math.cos(a), 0.86 * Math.sin(a), 0); r.add(m); }
    lay(r, to, GATE); g.add(r); g.userData.ring = r; if (q.src) buildSource(g, q);
    /* hoops on to the next room */
    [0, 1, 2].forEach(i => { const h = solid(hoopGeo, toon([0x35d0ba, 0xff7eb6, 0x7f9bff][i]), 0.03); lay(h, to, GATE + 1.35 + i * 1.35); g.add(h); g.userData.hoops.push(h); }); return g;
  }
  const drop = g => { scene.remove(g); };
  /* ---------- a wire or a coil that makes the field. Its field line stays hidden until Go */
  const REACH = 2.75; let stubGeo, wireGeo, turnGeo, coneGeo, coneMat, coneE, lineMat, headMat, circleGeo, stemGeo;
  function buildSource(room, q) {
    const u = room.userData, g = new THREE.Group(); if (u.source) room.remove(u.source); room.add(g); u.source = g; u.q = q; u.flow = u.hub = null; const copper = toon(TONE(q.c).wire), S = vec(q.s).multiplyScalar(q.src === 'wire' ? REACH : REACH + 0.2), at = [], mat = q.c > 0 ? rod.userData.p : rod.userData.e, tip = (p, d, k = 1, m = q.c > 0 ? coneMat : coneE) => { const h = solid(coneGeo, m, 0.03); h.position.copy(p); h.quaternion.setFromUnitVectors(UP, d); h.scale.setScalar(k); g.add(h); return h; }, field = new THREE.Group(); field.visible = false; g.add(field); u.field = field;
    const mark = (p, d) => { const h = new THREE.Mesh(coneGeo, headMat); h.position.copy(p); h.quaternion.setFromUnitVectors(UP, d); h.scale.set(0.62, 0.8, 0.62); field.add(h); };
    const name = (q.c > 0 ? ui.wI : ui.wE).clone(); name.visible = true; g.add(name); u.name = name;
    if (q.src === 'wire' && !q.w) { /* the student sets this one: a stand with a stub each way it can go */
      const h = u.hub = new THREE.Group(); h.position.copy(S); g.add(h); h.add(solid(new THREE.SphereGeometry(0.21, 24, 18), copper, 0.04)); for (const k of KEYS) if (!shut(q, k)) { const m = solid(stubGeo, copper, 0.035); m.quaternion.setFromUnitVectors(UP, vec(k)); m.position.copy(vec(k)).multiplyScalar(0.42); h.add(m); } name.visible = false; u.dots = []; return; }
    if (q.src === 'wire') {
      const w = vec(q.w).multiplyScalar(q.c), m = solid(wireGeo, copper, 0.04); m.position.copy(S); m.quaternion.setFromUnitVectors(UP, w); g.add(m); tip(S.clone().addScaledVector(w, 2.45), w, 1.25); u.namePos = S.clone().addScaledVector(w, 1.75); u.nameWay = w;
      u.flow = f => S.clone().addScaledVector(w, (f - 0.5) * 4.4); u.count = 8;
      /* the circle round the wire that goes through the ship */
      const a = vec(q.w), c = new THREE.Mesh(circleGeo, lineMat); c.position.copy(S); c.quaternion.setFromUnitVectors(V(0, 0, 1), a); field.add(c); for (const t of [0.55, -0.55, Math.PI]) { const r = S.clone().negate().applyAxisAngle(a, t); mark(S.clone().add(r), a.clone().cross(r).normalize()); }
    } else {
      const b = vec(q.given), e1 = vec(KEYS.find(k => k !== q.given && k !== OPP[q.given])), e2 = b.clone().cross(e1), N = 5, rad = 0.62, on = (th, y) => S.clone().addScaledVector(b, y).addScaledVector(e1, rad * Math.cos(th)).addScaledVector(e2, rad * Math.sin(th));
      for (let i = 0; i < N; i++) { const t = solid(turnGeo, copper, 0.035); t.position.copy(S).addScaledVector(b, (i - 2) * 0.27); t.quaternion.setFromUnitVectors(V(0, 0, 1), b); g.add(t); }
      /* on the side that faces us, an arrow on every second turn */
      const eye = V(Math.sin(HOME.a) * Math.cos(HOME.e), Math.sin(HOME.e), Math.cos(HOME.a) * Math.cos(HOME.e)), near = Math.atan2(eye.dot(e2), eye.dot(e1)); for (const i of [0, 2, 4]) { const p = on(near, (i - 2) * 0.27), d = e1.clone().multiplyScalar(-Math.sin(near)).addScaledVector(e2, Math.cos(near)).multiplyScalar(q.c); tip(p.addScaledVector(p.clone().sub(S).addScaledVector(b, -(i - 2) * 0.27).normalize(), 0.09), d, 0.95); }
      u.flow = f => { const i = Math.floor(f * N) % N, th = near + q.c * (f * N - i) * TAU; return on(th, (i - 2) * 0.27); }; u.count = 20; u.namePos = S.clone(); u.nameWay = b; u.coil = true;
      const l = new THREE.Mesh(stemGeo, lineMat); l.quaternion.setFromUnitVectors(UP, b); l.position.copy(vec(q.s)).multiplyScalar(0.35); field.add(l); for (const y of [-1.5, 1.35]) mark(b.clone().multiplyScalar(y).addScaledVector(vec(q.s), 0.35), b);
    }
    u.dots = Array.from({ length: u.count }, () => { const s = new THREE.Sprite(mat); s.scale.setScalar(q.src === 'wire' ? 0.34 : 0.24); g.add(s); return s; });
  }
  function runSource(g, t) { const u = g && g.userData; if (u && u.hub) u.hub.scale.setScalar(reduce ? 1 : 1 + 0.07 * Math.sin(t * 4)); if (!u || !u.flow) return; const way = V(0, 0, 0).copy(cam.position).sub(g.position).normalize(); u.dots.forEach((s, i) => s.position.copy(u.flow((i / u.count + t * (reduce ? 0.02 : 0.06)) % 1)).addScaledVector(way, 0.12)); u.field.visible = !!G.seen && g === G.roomG;
    const Y = V(0, 1, 0).applyQuaternion(cam.quaternion), X = V(1, 0, 0).applyQuaternion(cam.quaternion), d = u.nameWay; let nx = -d.dot(Y), ny = d.dot(X); const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
    /* the word goes where there is most room: on either side, and for a wire anywhere along it, away from the ship, the six directions, the cushions and the ring. It is looked for again only when the view changes */
    const key = [view.a.toFixed(2), view.e.toFixed(2), view.z.toFixed(2), W, H, G.help].join(); if (u.nameKey !== key) {
      u.nameKey = key; const need = 0.21 + Math.abs(nx) * BOX[u.q.c > 0 ? 'wI' : 'wE'][0] + Math.abs(ny) * BOX[u.q.c > 0 ? 'wI' : 'wE'][1]; const here = p => scr(p.clone().add(view.at)), c0 = here(V(0, 0, 0)), unit = pxUnit(), [hw, hh] = BOX[u.q.c > 0 ? 'wI' : 'wE'].map(n => n * unit + 4), pills = KEYS.map(k => [here(vec(k).multiplyScalar(tip)), pill(k)]), soft = KEYS.flatMap(k => [[tip, 1], [GATE, 1.3]].filter(([d]) => d !== GATE || k !== u.q.s).map(([d, m]) => [here(vec(k).multiplyScalar(d)), m])); let low = 1e9;
      for (const along of u.coil ? [0, 0.75, -0.75] : [0, -0.6, 0.45, -1.2, -1.9, -2.6, -3.3]) for (const side of [1, -1]) for (const far of u.coil ? [1.12, 1.35, 0.98, 1.6] : [need, need + 0.13, need + 0.27]) {
        const p = u.namePos.clone().addScaledVector(d, along).addScaledVector(X, nx * far * side).addScaledVector(Y, ny * far * side * (u.coil && Math.abs(ny) > 0.7 ? 0.86 : 1)), z = here(p); let c = Math.abs(along) * 0.12 + Math.abs(far - (u.coil ? 1.12 : need)) * 0.6;
        if (G.help && z[1] > H - G.k - 22 && (z[0] < G.k + 40 || z[0] > W - G.k - 40) || z[0] < Math.max(34, hw + 6) || z[0] > W - Math.max(34, hw + 6) || z[1] < (W <= 600 ? 122 : 84) || z[1] > H - 14 - hh || z[0] > W - 58 - hw && z[1] > ui.zb._y[0] - hh && z[1] < ui.zb._y[1] + hh) c += 9;
        for (const [h, m] of soft) c += m * Math.exp(-((h[0] - z[0]) ** 2 + (h[1] - z[1]) ** 2) / (2 * (H / 11) ** 2)); for (const [h, [pw, ph]] of pills) if (Math.abs(h[0] - z[0]) < pw + hw && Math.abs(h[1] - z[1]) < ph + hh) c += 6;
        c += 3 * Math.max(0, 1.25 - Math.hypot(Math.max(0, Math.abs(z[0] - c0[0]) - hw), Math.max(0, Math.abs(z[1] - c0[1]) - hh)) / unit); if (c < low) { low = c; u.nameAt = p; } }
      if (view.z > 1.001 && low > 5) u.name.scale.setScalar(1e-4); else u.name.scale.set(0.96, 0.6, 1); }
    u.name.position.copy(u.nameAt).addScaledVector(way, 0.4); }

  /* the field: four lines through the room, off the ship's own axes, with heads that move along */
  function buildField() { fieldG = new THREE.Group(); scene.add(fieldG); const line = new THREE.CylinderGeometry(0.02, 0.02, 4, 8), head = new THREE.ConeGeometry(0.095, 0.26, 14), m = flat(0x4a9fe6), h = flat(0x9ad8ff); fieldG.userData.heads = []; for (let n = 0; n < 4; n++) { const g = new THREE.Group(); fieldG.add(g); g.add(new THREE.Mesh(line, m)); for (let i = 0; i < 3; i++) { const c = new THREE.Mesh(head, h); g.add(c); fieldG.userData.heads.push([c, i / 3 + n * 0.08]); } } fieldG.visible = false; }

  /* the sky: flat stars, a few cartoon planets, far away. It follows the ship, a little behind */
  function buildSky() {
    sky = new THREE.Group(); sky.userData.p = []; scene.add(sky); let s = 7; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
    const p = [], c = []; for (let i = 0; i < 420; i++) { const v = V(rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1).normalize().multiplyScalar(55); p.push(v.x, v.y, v.z); const k = 0.35 + 0.5 * rnd(); c.push(k, k, k * 1.15); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); sky.add(new THREE.Points(g, new THREE.PointsMaterial({ size: 3, sizeAttenuation: false, vertexColors: true })));
    for (const [size, x, y] of [[11, -17, 7.5], [8, 17, 1.5], [5.5, -14.5, -8.5]]) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ fog: false })); m.scale.set(size, size, 1); m.userData.at = [x, y]; sky.userData.p.push(m); sky.add(m); }
  }
  function dress(level) {
    look5 = THEMES[level]; ui.box.style.setProperty('--dark', look5.dark); const [a, a2, ring, b, b2, c, c2] = look5.p, dark = look5.dark;
    const ball = (x, fill, more) => { x.fillStyle = dark; x.beginPath(); x.arc(128, 128, 82, 0, TAU); x.fill(); x.save(); x.beginPath(); x.arc(128, 128, 77, 0, TAU); x.clip(); x.fillStyle = fill; x.fillRect(0, 0, 256, 256); more(x); x.restore(); };
    const draws = [x => { ball(x, a, x => { x.fillStyle = a2; x.fillRect(0, 92, 256, 22); x.fillRect(0, 146, 256, 14); }); x.strokeStyle = dark; x.lineWidth = 15; x.beginPath(); x.ellipse(128, 132, 118, 26, -0.25, -0.35, Math.PI + 0.2); x.stroke(); x.strokeStyle = ring; x.lineWidth = 9; x.stroke(); },
      x => ball(x, b, x => { x.fillStyle = b2; for (const [p, q, r] of [[100, 100, 20], [160, 130, 26], [110, 165, 14]]) { x.beginPath(); x.arc(p, q, r, 0, TAU); x.fill(); } }),
      x => ball(x, c, x => { x.fillStyle = c2; x.beginPath(); x.arc(150, 100, 40, 0, TAU); x.fill(); })];
    const maps = look5.maps || (look5.maps = look5.at.map(i => picture(256, 256, draws[i]))); sky.userData.p.forEach((m, i) => { m.material.map = maps[i]; m.material.needsUpdate = true; });
  }

  /* bits of paper and stars for a hit or a miss */
  function buildBits() { bits = []; const g = new THREE.PlaneGeometry(0.13, 0.2); for (let i = 0; i < 40; i++) { const m = new THREE.Mesh(g, flat([0xffd60a, 0xff7eb6, 0x35d0ba, 0x7f9bff, 0xffffff][i % 5], { side: THREE.DoubleSide })); m.visible = false; scene.add(m); bits.push({ m, v: V(0, 0, 0), t: 9 }); } }
  function burst(at, dir, n, speed) { let k = 0; for (const b of bits) { if (k >= n) break; if (b.t < 1.1) continue; k++; b.t = 0; b.m.visible = true; b.m.position.copy(at); b.v.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize().multiplyScalar(speed * (0.5 + Math.random() * 0.6)).addScaledVector(dir, speed * 0.4); b.m.rotation.set(Math.random() * 6, Math.random() * 6, 0); } }

  /* ---------- the view: from the front, a little right and above, so that all six directions lie apart on the screen. It turns a little by dragging */
  const HOME = { a: 0.66, e: 0.42 }, view = { a: HOME.a, e: HOME.e, at: V(0, 0, 0), k: 1, z: 1, to: 1 }; let W = 1, H = 1;
  /* closer or farther: 1 is the view at the start, where the six cushions and the ring fill the picture. The slider's middle is 1, its ends are as far as it goes */
  const NEAR = 1.6; let far = 0.7;
  const zoomTo = (z, now) => { view.to = Math.max(far, Math.min(NEAR, z)); if (Math.abs(view.to - 1) < 0.035) view.to = 1; if (now || reduce) view.z = view.to; ui.zr.value = 100 + Math.round(100 * (view.to < 1 ? -Math.log(view.to) / Math.log(far) : Math.log(view.to) / Math.log(NEAR))); ui.zr.setAttribute('aria-valuetext', Math.round(view.to * 100) + '%'); ui.mist = Math.max(0, Math.min(1, (view.to - 1.02) * 5)); ui.box.style.setProperty('--mist', ui.mist.toFixed(2)); ui.zi.disabled = view.to >= NEAR; ui.zo.disabled = view.to <= far; }, ofSlider = s => s < 0 ? far ** (-s / 100) : NEAR ** (s / 100);
  /* the six words stand on their axes: farther out when the picture is small, so that they stay apart, and nearer when it is large, so that they stay in it */
  function tips() {
    const u = pxUnit(), n = W <= 600, c = scr(ship.position), top = n ? 98 : 60, at = KEYS.filter(k => !shut(G.q, k)).map(k => { const p = scr(side.copy(vec(k)).multiplyScalar(TIP).add(ship.position)); return [(p[0] - c[0]) / TIP, (p[1] - c[1]) / TIP, ...pill(k)]; }); let low = (n ? 54 : 66) / u;
    for (let i = 0; i < at.length; i++) for (let j = 0; j < i; j++) { const [a, b] = [at[i], at[j]]; low = Math.max(low, Math.min((a[2] + b[2] + 1) / Math.abs(a[0] - b[0]), (a[3] + b[3]) / Math.abs(a[1] - b[1]))); }
    low = Math.min(low, 3.3); tip = Math.max(TIP, low); if (view.z <= 1.001) return;
    for (const k of KEYS) { const p = scr(side.copy(vec(k)).multiplyScalar(TIP).add(ship.position)), dx = (p[0] - c[0]) / TIP, dy = (p[1] - c[1]) / TIP, [hw, hh] = pill(k); if (Math.abs(dx) > 1) tip = Math.min(tip, ((dx > 0 ? W - 56 - c[0] : c[0]) - hw - 6) / Math.abs(dx)); if (Math.abs(dy) > 1) tip = Math.min(tip, ((dy > 0 ? H - c[1] : c[1] - top) - hh - 6) / Math.abs(dy)); }
    tip = Math.max(tip, low); if (!G.help || G.bare) return;
    /* and clear of the hands in the corners */
    for (let i = 0; i < 14 && tip > low; i++) { if (!KEYS.some(k => { const p = scr(side.copy(vec(k)).multiplyScalar(tip).add(ship.position)), [hw, hh] = pill(k); return !shut(G.q, k) && p[1] + hh > H - G.k - 14 && (p[0] + hw > W - G.k - 14 || G.q.src && p[0] - hw < G.k + 14); })) break; tip = Math.max(low, tip * 0.95); }
  }
  function place() {
    if (cam.zoom !== view.z) { cam.zoom = view.z; cam.updateProjectionMatrix(); }
    const d = 13.2 * view.k; cam.position.set(Math.sin(view.a) * Math.cos(view.e), Math.sin(view.e), Math.cos(view.a) * Math.cos(view.e)).multiplyScalar(d).add(view.at); cam.lookAt(view.at); cam.updateMatrixWorld();
    sun.position.copy(cam.position).add(V(-4, 9, 2).applyQuaternion(cam.quaternion)); sun.target.position.copy(view.at); sun.target.updateMatrixWorld(); sky.position.copy(cam.position).multiplyScalar(0.94);
  }
  const p3 = V(0, 0, 0), scr = v => { p3.copy(v).project(cam); return [(p3.x + 1) / 2 * W, (1 - p3.y) / 2 * H]; };

  /* ---------- the words and buttons over the picture */
  const CSS = `.rg{position:absolute;inset:0;pointer-events:none;font-weight:700;color:#fff;user-select:none;-webkit-user-select:none}.rg[hidden]{display:none}
.rg-d{position:absolute;left:0;top:0;pointer-events:auto;min-width:46px;height:44px;padding:0;border:0;background:none;cursor:pointer;touch-action:manipulation;display:grid;place-items:center}
.rg-d span{display:block;min-width:30px;padding:4px 9px 5px;border-radius:99px;border:2.5px solid #0d1020;background:#fffaf0;color:#0d1020;font:800 14.5px/1.1 "Hanken Grotesk",system-ui,sans-serif;box-shadow:0 2px 0 #0d1020;text-align:center}
.rg-d:hover span{background:#ffe465}.rg-d[aria-pressed=true] span{background:var(--on,#ff5a4f);color:var(--ink,#fff);border-color:var(--edge,#0d1020)}.rg-d:focus-visible{outline:none}.rg-d:focus-visible span{outline:3px solid #22b8f0;outline-offset:2px}
.rg-d:disabled{cursor:default}.rg.fly .rg-d{opacity:0;pointer-events:none}.rg-d{transition:opacity .15s}.rg-d.no{display:none}.rg::after{content:"";position:absolute;inset:0;box-shadow:inset 0 0 0 5px var(--flow)}.rg-s1{position:absolute;inset:0;width:100%;height:100%;pointer-events:auto;cursor:pointer}.rg-s1[hidden]{display:none}.rg.sign .rg-d{opacity:0;pointer-events:none}.rg.sw::before{content:"";position:absolute;inset:0;box-shadow:inset 0 0 0 16px var(--flow);opacity:0;animation:rg-fr 1.8s ease-out}.rg.sw .rg-w .rg-c{animation:rg-pop .6s cubic-bezier(.2,1.4,.4,1)}@keyframes rg-fr{0%,55%{opacity:1}100%{opacity:0}}@keyframes rg-pop{0%{transform:scale(.55)}55%{transform:scale(1.04)}100%{transform:none}}
/* zoomed in, a ring can come behind the words at the top: the sky gets darker there */
.rg-m{position:absolute;inset:0 0 auto;height:96px;opacity:var(--mist,0);background:linear-gradient(var(--dark,#120e30) 55%,transparent)}.rg.nar .rg-m{height:132px}
.rg-w{position:absolute;left:12px;right:12px;top:9px;text-align:center;font-size:17px;line-height:1.25;text-shadow:0 0 5px var(--dark,#120e30),0 0 5px var(--dark,#120e30),0 1px 3px var(--dark,#120e30);text-wrap:balance;padding:0 96px}.rg-c{font-weight:800;color:#fff;font-size:1.4em;line-height:1.2}.rg.mid .rg-w .rg-c{font-size:1.2em}.rg.nar .rg-c span{display:block;font-size:.7143em;line-height:1.25}.rg.nar .rg-c span::first-letter{text-transform:uppercase}.rg.nar .rg-c i{display:none}.rg-c i{font-style:normal}.rg-c.i{color:#ffa198}.rg-c svg{width:1em;height:1em;vertical-align:-.13em;margin-right:.35em}.rg-k .rg-c{position:absolute;left:2px;right:2px;top:5px;text-align:center;font-size:12.5px;line-height:1.2;pointer-events:none}.rg.rg-s .rg-k .rg-c{font-size:11.5px}.rg-t b{color:#ffe04a}.rg-t.bad{color:#ffb8ae}.rg-t.good{color:#ffe04a}
.rg-h{position:absolute;right:12px;top:9px;display:flex;gap:4px}.rg-h svg{width:25px;height:25px}.rg-n{position:absolute;left:14px;top:9px;font-size:15px;line-height:1.35;color:#d9d3ff;text-align:left}
.rg-n b{font-weight:800;color:#fff}.rg-n em{font-style:normal}.rg-n span{display:flex;align-items:center;gap:6px;font-weight:800}.rg-n .lv-1{color:#6fdc98}.rg-n .lv-2{color:#ffd04a}.rg-n .lv-3{color:#ffad6b}.rg-n .lv-4{color:#ff8f84}.rg.nar .rg-n em{display:none}.rg.nar .rg-n{font-size:13.5px}
.rg-n i{display:flex;gap:4px;margin-top:3px}.rg-n i u{width:10px;height:10px;border-radius:9px;border:2.5px solid #8f86c9;box-sizing:border-box}.rg-n i u.k{background:#ffc02e;border-color:#ffc02e}.rg-n i u.w{border-color:#fff}
.rg-k{position:absolute;right:10px;bottom:10px;width:168px;height:168px;border:2.5px solid #0d1020;border-radius:16px;pointer-events:auto;cursor:grab;touch-action:none;box-sizing:border-box}.rg-k[hidden]{display:none}.rg-k2{right:auto;left:10px}
.rg.mid .rg-w{font-size:15px;padding:0 84px}.rg.nar .rg-w{font-size:15px;padding:0;top:33px}.rg.nar .rg-d span{font-size:13.5px;padding:3px 7px 4px}.rg.nar .rg-n,.rg.nar .rg-h{top:7px}.rg.nar .rg-n{left:10px;display:flex;gap:9px;align-items:center}.rg.nar .rg-n i{margin:0}
/* zoom: plus, a slider that stands up, minus */
.rg-z{position:absolute;right:11px;width:40px;box-sizing:border-box;border:2.5px solid #0d1020;border-radius:99px;background:#fffaf0;box-shadow:0 2px 0 #0d1020;pointer-events:auto;overflow:hidden;touch-action:none}
.rg-z button{display:block;width:100%;height:40px;padding:0;border:0;background:none;color:#0d1020;font:800 25px/1 "Hanken Grotesk",system-ui,sans-serif;cursor:pointer;touch-action:manipulation}.rg-z button:hover{background:#ffe465}.rg-z button:disabled{opacity:.3;background:none;cursor:default}.rg-z :focus-visible{outline:3px solid #22b8f0;outline-offset:-4px;border-radius:99px}
.rg-z span{display:block;position:relative;height:var(--zh)}.rg-z span::before{content:"";position:absolute;left:8px;right:8px;top:calc(50% - 1px);height:2.5px;background:#0d1020}.rg-z.mini span{display:none}.rg-z{transition:opacity .2s}.rg-z.away{opacity:0;pointer-events:none}
.rg-z input{-webkit-appearance:none;appearance:none;position:absolute;left:50%;top:50%;width:var(--zh);height:35px;margin:0;background:none;transform:translate(-50%,-50%) rotate(-90deg);cursor:pointer;touch-action:none}
.rg-z input::-webkit-slider-runnable-track{height:6px;border-radius:9px;background:#0d1020}.rg-z input::-moz-range-track{height:6px;border-radius:9px;background:#0d1020}
.rg-z input::-webkit-slider-thumb{-webkit-appearance:none;width:22px;height:22px;margin-top:-8px;border:2.5px solid #0d1020;border-radius:50%;background:#ffd60a}.rg-z input::-moz-range-thumb{width:17px;height:17px;border:2.5px solid #0d1020;border-radius:50%;background:#ffd60a}
@media(prefers-reduced-motion:reduce){.rg-d{transition:none}.rg.sw .rg-w .rg-c{animation:none}}`;
  const SHIELD = on => `<svg viewBox="0 0 26 26" aria-hidden="true"><path d="M13 2.500l9 3v7q0 7.500-9 11.500Q4 20 4 12.500v-7z" fill="${on ? '#35d0ba' : 'none'}" stroke="${on ? '#0d1020' : '#8f86c9'}" stroke-width="2.200" stroke-linejoin="round"${on ? '' : ' stroke-dasharray="3 3"'}/>${on ? '<path d="M8 12.500l3.500 3.500 6.500-7" fill="none" stroke="#0d1020" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/>' : ''}</svg>`;
  let pinched = -1e9;
  function buildUI() {
    const s = document.createElement('style'); s.textContent = CSS; document.head.append(s);
    const e = ui.box = document.createElement('div'); e.className = 'rg'; e.hidden = true;
    e.innerHTML = '<div class="rg-m"></div><div class="rg-n"></div><div class="rg-h" role="img"></div><div class="rg-w" role="status"><div class="rg-c"></div><div class="rg-t"></div></div><div id="rgdirs" role="group" aria-label="Direction">' + KEYS.map(k => `<button type="button" class="rg-d" data-k="${k}" aria-pressed="false"><span>${CAP[k]}</span></button>`).join('') + '</div><div class="rg-k" hidden><div class="rg-c"></div></div><div class="rg-k rg-k2" hidden><div class="rg-c"></div></div><div class="rg-z" role="group" aria-label="Zoom"><button type="button" aria-label="Zoom in">+</button><span><input type="range" min="0" max="200" step="1" value="100" aria-label="Zoom"></span><button type="button" aria-label="Zoom out">−</button></div><canvas class="rg-s1" aria-hidden="true" hidden></canvas>';
    stage.append(e); ui.n = e.querySelector('.rg-n'); ui.h = e.querySelector('.rg-h'); ui.t = e.querySelector('.rg-t'); ui.c = e.querySelector('.rg-c'); ui.dirs = e.querySelector('#rgdirs'); ui.sign = e.querySelector('.rg-s1'); ui.sign.onclick = () => { if (performance.now() - pinched > 350) endSign(); }; ui.k = e.querySelector('.rg-k'); ui.k2 = e.querySelector('.rg-k2'); ui.d = {}; ui.zb = e.querySelector('.rg-z'); [ui.zi, ui.zo] = ui.zb.querySelectorAll('button'); ui.zr = ui.zb.querySelector('input'); ui.zi.onclick = () => zoomTo(view.to * 1.16); ui.zo.onclick = () => zoomTo(view.to / 1.16); ui.zr.oninput = () => zoomTo(ofSlider(ui.zr.value - 100));
    e.querySelectorAll('.rg-d').forEach(b => { ui.d[b.dataset.k] = b; b.onclick = () => { if (performance.now() - pinched > 350) choose(b.dataset.k); }; });
    ui.go = $('ggo'); ui.hint = $('ghand'); ui.note = $('gnote'); ui.seg = [...document.querySelectorAll('#gseg button')]; ui.seg.forEach((b, i) => { b.title = LEVELS[i].name[0].toUpperCase() + LEVELS[i].name.slice(1); b.setAttribute('aria-label', `Level ${i + 1}, ${Levels.how(i + 1)}: ${LEVELS[i].name}`); b.onclick = () => start(+b.dataset.r); }); ui.go.onclick = go; ui.hint.onclick = () => help(!G.help);
    /* turning the view, and turning the hand in its own corner */
    let grip = null; const c = R.domElement;
    const down = who => ev => { if (!G.on || grip) return; grip = { id: ev.pointerId, who, x: ev.clientX, y: ev.clientY }; try { ev.currentTarget.setPointerCapture(ev.pointerId); } catch (z) {} };
    const move = ev => { if (!grip || ev.pointerId !== grip.id) return; const dx = ev.clientX - grip.x, dy = ev.clientY - grip.y; grip.x = ev.clientX; grip.y = ev.clientY;
      if (grip.who === 'view') { view.a = Math.max(0.48, Math.min(0.92, view.a - dx * 0.006)); view.e = Math.max(0.27, Math.min(0.62, view.e + dy * 0.005)); }
      else (grip.who === 'hand' ? hand : grip2).quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0).applyQuaternion(cam.quaternion), dx * 0.012)).premultiply(new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0).applyQuaternion(cam.quaternion), dy * 0.012)); };
    const up = ev => { if (grip && ev.pointerId === grip.id) grip = null; };
    c.addEventListener('pointerdown', down('view')); ui.k.addEventListener('pointerdown', down('hand')); ui.k2.addEventListener('pointerdown', down('grip')); for (const t of [c, ui.k, ui.k2]) { t.addEventListener('pointermove', move); t.addEventListener('pointerup', up); t.addEventListener('pointercancel', up); }
    /* two fingers anywhere on the picture zoom, also when one of them stands on a word. They stop the turning, and a word under a finger isn't taken for a tap */
    const pts = new Map(); let pinch = null; const gap = () => { const [p, q] = [...pts.values()]; return Math.max(20, Math.hypot(p[0] - q[0], p[1] - q[1])); };
    stage.addEventListener('pointerdown', ev => { if (!G.on || ev.pointerType === 'mouse' || ev.target.closest('.rg-z,.df,.gi')) return; pts.set(ev.pointerId, [ev.clientX, ev.clientY]); if (pts.size === 2) { grip = null; pinch = { d: gap(), z: view.z }; } });
    addEventListener('pointermove', ev => { if (!pts.has(ev.pointerId)) return; pts.set(ev.pointerId, [ev.clientX, ev.clientY]); if (pinch && pts.size === 2) { grip = null; zoomTo(pinch.z * gap() / pinch.d, true); pinched = performance.now(); } });
    for (const n of ['pointerup', 'pointercancel']) addEventListener(n, ev => { if (pts.delete(ev.pointerId) && pinch) { pinch = null; pinched = performance.now(); } });
    /* the wheel zooms when the turn of the wheel starts on the picture. One that starts beside it goes on scrolling the page, and so does a new one when the zoom is at its end */
    let wheelAt = -1e9, ours = false;
    addEventListener('wheel', ev => { const on = G.on && stage.contains(ev.target) && !ev.target.closest('.df,.gi') && !document.querySelector('.panel.gi-off'), t = performance.now(), closer = ev.deltaY < 0; if (t - wheelAt > 250) ours = on && (ev.ctrlKey || (closer ? view.to < NEAR : view.to > far)); wheelAt = t; if (!on || !(ours || ev.ctrlKey)) return; ev.preventDefault(); if (ev.deltaY) zoomTo(view.to * Math.exp(-Math.max(-120, Math.min(120, ev.deltaY * (ev.deltaMode === 1 ? 33 : ev.deltaMode === 2 ? 120 : 1))) * (ev.ctrlKey ? 0.01 : 0.0015))); }, { passive: false });
  }
  const nb = t => `<span class="nb">${t}</span>`, vB = '<span class="v">B</span>', vI = '<span class="v">I</span>', vF = nb('<span class="v">F</span><sub>M</sub>');
  const flowName = c => c > 0 ? 'conventional current' : 'electron flow', Kind = c => c > 0 ? 'Conventional current' : 'Electron flow', plain = h => h.replace(/<[^>]+>/g, '');
  /* which kind of current it is, over the line in every round: the same words and the same + and - as on the circuits pages */
  const DOT = c => `<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8.500" fill="${c > 0 ? '#ff5a4f' : '#101a2c'}" stroke="#fff" stroke-width="2.200"/><path d="M5.500 10h9${c > 0 ? 'M10 5.500v9' : ''}" stroke="#fff" stroke-width="2.600" stroke-linecap="round"/></svg>`;
  function kind() { const c = G.q.c, cls = 'rg-c' + (c > 0 ? ' i' : ''); ui.c.innerHTML = `${DOT(c)}${Kind(c)}<i>: </i><span>${c > 0 ? 'positive' : 'negative'} charges move</span>`; ui.c.className = cls; ui.c.hidden = G.phase === 'won' || G.phase === 'over'; for (const k of [ui.k, ui.k2]) { const e = k.firstChild; e.className = cls; e.textContent = Kind(c); } }
  /* every line on the picture goes through here: the stars read the round and the result from it */
  function say(html, how = '') { kind(); ui.t.innerHTML = html; ui.t.className = 'rg-t' + (how === 'win' ? ' good' : how === 'miss' ? ' bad' : ''); Game.say('Level ' + (G.level + 1) + '. ' + plain(html), how); }
  function top() { const n = LEVELS[G.level].rings; ui.n.innerHTML = `<b>Level ${G.level + 1}<em> of ${LEVELS.length}</em></b><span class="lv-${Levels.tone(G.level + 1)}">${Levels.bars(G.level + 1)}${Levels.how(G.level + 1)}</span><i>${Array.from({ length: n }, (z, i) => `<u class="${i < G.ring ? 'k' : i === G.ring ? 'w' : ''}"></u>`).join('')}</i>`; ui.h.innerHTML = Array.from({ length: LIVES }, (z, i) => SHIELD(i < G.lives)).join(''); ui.h.setAttribute('aria-label', G.lives + ' of ' + LIVES + ' shields left'); }

  /* ---------- playing */
  const flow = () => G.q.ask === 'M' ? G.pick : G.q.given, field = () => G.q.ask === 'B' ? G.pick : G.q.ask === 'W' ? wireField(G.q) : G.q.given;
  function panel() {
    const q = G.q, set = q.ask === 'B' ? 'field' : flowName(q.c), own = `The ${q.src ? 'ship’s ' : ''}${flowName(q.c)}${q.c > 0 ? ' ' + vI : ''} is <b>${WORD[q.given]}</b>.`;
    ui.note.innerHTML = `<b>Level ${G.level + 1} (${Levels.how(G.level + 1)}):</b> ${LEVELS[G.level].name}.<br>This ring: <b>${flowName(q.c)}</b>${q.src ? ` in the ${q.src} and in the ship` : ''}.<br>The ring is <b>${WORD[q.to]}</b>.<br>${q.ask === 'W' ? own + ' The wire makes the field.' : q.src ? `The field comes from the ${q.src}. Look which way ${q.c > 0 ? 'its conventional current goes' : 'its electrons go'}, and find ${nb(vB)} at the ship.` : q.ask === 'M' ? `${vB} is <b>${WORD[q.given]}</b>.` : own}<br>Pick a direction for the ${q.ask === 'W' ? 'wire’s ' : q.src ? 'ship’s ' : ''}${set}, then press <b>Go</b>.`;
  }
  function ask() {
    G.phase = 'aim'; G.pick = null; G.F = null; G.seen = false; G.t = 0; G.bare = false; ui.k.hidden = !G.help; const q = G.q; ui.box.classList.remove('fly'); look3('smile'); show3(); top(); panel();
    ui.dirs.setAttribute('aria-label', `Direction of the ${q.ask === 'W' ? 'wire’s ' : q.src ? 'ship’s ' : ''}${q.ask === 'B' ? 'field' : flowName(q.c)}`);
    if (G.was !== q.c) { SG.from = G.was || 0; SG.to = q.c; SG.t = 0; SG.on = true; ui.box.classList.add('sign'); if (!SG.from) tone(q.c); } else tone(q.c); G.was = q.c;
    say(q.ask === 'W' ? 'Set the wire’s arrow to reach the ring.' : q.src ? `Find the ${q.src}’s field, then set the ship’s arrow.` : `Set the ${q.ask === 'M' ? flowName(q.c) : 'field'} to reach the ring.`); buttons();
  }
  /* the flow is not the one of the ring before. A sign stops the game for three seconds: the charges stream one way, turn over and stream the other way,
     and the ship, its wires and the frame round the picture change color. A tap puts it away. The first ring of a visit gets a short sign without the switch */
  const SG = { on: false, t: 0, from: 0, to: 1 }, FLIP = 0.9, WIPE = 0.45, puffs = [];
  function swap() { const b = ui.box; tone(SG.to); b.classList.remove('sw'); void b.offsetWidth; b.classList.add('sw'); Sfx.play('toggle'); }
  function endSign() { if (!SG.on) return; if (SG.from && SG.t < FLIP) swap(); SG.on = false; ui.box.classList.remove('sign'); ui.sign.hidden = true; SG.puff = 0; }
  function runSign(dt) {
    if (SG.puff !== undefined) { SG.puff += dt; const u = Math.min(1, SG.puff / 0.75), X = V(1, 0, 0).applyQuaternion(cam.quaternion), Y = V(0, 1, 0).applyQuaternion(cam.quaternion); puffs.forEach((s, i) => { const a = i / puffs.length * TAU, d = 0.75 + 1.25 * easeOut(u); s.visible = u < 1 && !reduce; s.material = toned > 0 ? rod.userData.p : rod.userData.e; s.scale.setScalar(0.42 * (1 - u * u) + 0.01); s.position.copy(ship.position).addScaledVector(X, d * Math.cos(a)).addScaledVector(Y, d * Math.sin(a)); }); if (u >= 1) SG.puff = undefined; }
    if (!SG.on || document.querySelector('.panel.gi-off')) return; /* it waits behind the start screen */
    const was = SG.t; SG.t += dt; if (SG.from && was < FLIP && SG.t >= FLIP) swap(); if (SG.t > (SG.from ? 3.1 : 1.9)) return endSign();
    const k = Math.min(2, window.devicePixelRatio || 1), c = ui.sign, w = Math.round(W * k), h = Math.round(H * k); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } c.hidden = false; const x = c.getContext('2d'); x.setTransform(k, 0, 0, k, 0, 0); x.clearRect(0, 0, W, H); drawSign(x, SG.t);
  }
  function drawSign(x, t) {
    const end = SG.from ? 3.1 : 1.9, inn = reduce ? 1 : easeOut(clamp(t / 0.28)), out = clamp((end - t) / 0.25), a = Math.min(1, inn, out), h = Math.min(W <= 600 ? 178 : 214, H * 0.56), mid = H * 0.53, u = SG.from ? reduce ? +(t >= FLIP) : soft(clamp((t - FLIP) / WIPE)) : 1;
    x.globalAlpha = a; x.fillStyle = 'rgba(6,5,20,.62)'; x.fillRect(0, 0, W, H); x.save(); x.translate(0, mid); x.scale(1, 0.2 + 0.8 * inn);
    const half = (c, x0, x1) => { if (x1 - x0 < 0.5) return; x.save(); x.beginPath(); x.rect(x0, -h / 2 - 6, x1 - x0, h + 12); x.clip(); band(x, c, h, t); x.restore(); }, cut = -20 + (W + 40) * u;
    half(SG.to, 0, Math.min(W, cut)); if (SG.from && u < 1) { half(SG.from, Math.max(0, cut), W); x.fillStyle = '#ffe04a'; x.fillRect(cut - 4, -h / 2 - 6, 8, h + 12); }
    x.restore(); x.globalAlpha = 1;
  }
  /* one side of the sign: the name of the flow, big charges on their way along a wire, and which charges they are */
  function band(x, c, h, t) {
    const S = W <= 600 ? 1 : 1.25, big = Math.min(W <= 600 ? 34 : 46, (W - 36) / 10.2), face = (s, w = 800) => { x.font = w + ' ' + s + 'px "Hanken Grotesk",Arial,sans-serif'; }, k = Math.min(1, h / (178 * S));
    x.fillStyle = c > 0 ? '#c4262e' : '#101a2c'; x.fillRect(0, -h / 2, W, h); x.fillStyle = '#fff'; x.fillRect(0, -h / 2 - 5, W, 5); x.fillRect(0, h / 2, W, 5);
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#ffe04a'; face(16 * S * k); x.fillText(SG.from ? 'The flow switches!' : 'Check the flow first', W / 2, -h / 2 + 19 * S * k);
    x.fillStyle = '#fff'; face(big * Math.sqrt(k)); x.fillText(Kind(c), W / 2, -h / 2 + 53 * S * k);
    const y = -h / 2 + 105 * S * k, R = 20 * S * k, gap = 3.1 * R, run = (reduce ? 0 : t * 105 * S * c); x.fillStyle = '#0d1020'; x.fillRect(0, y - 9 * S * k, W, 18 * S * k); x.fillStyle = c > 0 ? '#ff9a8c' : '#a9b7dc'; x.fillRect(0, y - 6 * S * k, W, 12 * S * k);
    for (let i = -2; i * gap < W + 2 * gap; i++) { const p = i * gap + ((run % gap) + gap) % gap; x.fillStyle = '#0d1020'; x.beginPath(); x.arc(p, y, R + 2, 0, TAU); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(p, y, R, 0, TAU); x.fill(); x.fillStyle = c > 0 ? '#d92b45' : '#101a2c'; x.beginPath(); x.arc(p, y, R * 0.83, 0, TAU); x.fill(); x.fillStyle = '#fff'; x.fillRect(p - R * 0.5, y - R * 0.13, R, R * 0.26); if (c > 0) x.fillRect(p - R * 0.13, y - R * 0.5, R * 0.26, R); }
    x.fillStyle = '#fff'; face(Math.min(17 * S * k, (W - 24) / 23), 700); x.fillText((c > 0 ? 'Positive' : 'Negative') + ' charges move. Which hand do you need?', W / 2, -h / 2 + 154 * S * k);
  }
  function buttons() { const aiming = G.phase === 'aim'; ui.go.textContent = G.phase === 'over' ? 'New rings' : G.phase === 'won' ? G.level === LEVELS.length - 1 ? 'Play again' : 'Next level' : 'Go'; ui.go.disabled = aiming ? !G.pick : !(G.phase === 'over' || G.phase === 'won'); for (const k of KEYS) { const b = ui.d[k]; b.disabled = !aiming || shut(G.q, k); b.classList.toggle('no', shut(G.q, k)); b.setAttribute('aria-pressed', aiming && G.pick === k); } ui.box.style.setProperty('--on', G.q.ask === 'B' ? '#6cc4ff' : G.q.c > 0 ? '#ff5a4f' : '#101a2c'); ui.box.style.setProperty('--ink', G.q.ask === 'B' ? '#0d1020' : '#fff'); ui.box.style.setProperty('--edge', G.q.ask === 'B' || G.q.c > 0 ? '#0d1020' : '#fff'); }
  function choose(k) { if (G.phase !== 'aim' || shut(G.q, k)) return; endSign(); G.pick = k; if (G.q.ask === 'W') { G.q.w = G.q.c > 0 ? k : OPP[k]; G.seen = false; buildSource(G.roomG, G.q); } G.F = null; aF.visible = ui.wF.visible = false; show3(); buttons(); Sfx.play('tick', { gain: 0.6 }); }
  /* the arrows, the conductor and the field as they are set now */
  function show3() {
    const f = flow(), b = G.q.src && !G.seen ? null : field(), c = G.q.c; rod.visible = !!f; aM.visible = !!f; ui.wI.visible = !!f && c > 0; ui.wE.visible = !!f && c < 0; aB.visible = ui.wB.visible = !!b; fieldG.visible = !!b && !G.q.src;
    if (f) { rod.userData.turn.setFromUnitVectors(UP, vec(f)); aM.position.copy(vec(f)).multiplyScalar(0.98); aim(aM, f); aM.scale.setScalar(0.58); aM.userData.len = 0.58; aM.userData.at = 0.98; rod.scale.setScalar(1); aM.userData.mat.color.setHex(c > 0 ? COL.I : COL.e); rod.userData.wire.material = toon(TONE(c).wire); rod.userData.dots.forEach(d => { d.material = c > 0 ? rod.userData.p : rod.userData.e; }); }
    if (b) { const clash = f && (f === b || f === OPP[b]); aB.position.copy(vec(b)).multiplyScalar(0.62); aim(aB, b); aB.scale.setScalar(0.94); aB.userData.len = 0.94; aB.userData.at = 0.62; aB.visible = ui.wB.visible = !clash || G.q.ask !== 'B' && f === OPP[b]; fieldG.quaternion.setFromUnitVectors(UP, vec(b)); spread(b); }
  }
  /* four field lines that pass clear of the ship and of one another, as seen from the usual place */
  function spread(b) {
    if (fieldG.userData.b === b) return; fieldG.userData.b = b; const [ox, oy] = KEYS.filter(k => 'URO'.includes(k) && k !== b && k !== OPP[b]).map(vec), X = V(Math.cos(HOME.a), 0, -Math.sin(HOME.a)), Y = V(-Math.sin(HOME.a) * Math.sin(HOME.e), Math.cos(HOME.e), -Math.cos(HOME.a) * Math.sin(HOME.e)), d = vec(b), dx = d.dot(X), dy = d.dot(Y), l = Math.hypot(dx, dy), all = [];
    for (const i of [-1.75, -0.9, 0, 0.9, 1.75]) for (const j of [-1.75, -0.9, 0, 0.9, 1.75]) { const o = ox.clone().multiplyScalar(i).addScaledVector(oy, j), a = (o.dot(X) * dy - o.dot(Y) * dx) / l; if (Math.abs(a) > 1.02) all.push([o, a, o.length()]); }
    const got = []; for (const want of [-1.95, -1.15, 1.15, 1.95]) { all.sort((p, q) => Math.abs(p[1] - want) + 0.15 * p[2] - Math.abs(q[1] - want) - 0.15 * q[2]); got.push(all.shift()); }
    const inv = new THREE.Quaternion().setFromUnitVectors(UP, d).invert(); got.forEach((g, i) => fieldG.children[i].position.copy(g[0]).applyQuaternion(inv));
  }
  const look3 = m => { face.material.map = look(m); };
  function help(v) { G.help = v; G.size(W, H); ui.k2.hidden = true; ui.k.hidden = !v || G.bare; ui.hint.textContent = v ? 'Hide the hand' : 'Show a hand'; ui.hint.setAttribute('aria-pressed', v); if (v) newHand(); }
  const made = {};
  /* rounds with a wire or a coil have a second hand: the grip of RHR #1 or #2 */
  function newGrip() {
    grip2.clear(); const src = G.q.src; ui.k2.hidden = !(G.help && src) || G.bare; if (!src) return; const left = G.q.c < 0, k = left ? -1 : 1, id = src + k, wire = src === 'wire', turn = () => grip2.quaternion.copy(cam.quaternion).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0.35, -k * 0.35, 0)));
    if (!made[id]) { const kind = wire ? 'grip' : 'coil', h = Hands.make(left), [y, z] = Hands.hole[kind], all = [h], dy = -0.55; h.userData.bend(kind, 1); h.position.y = dy;
      const flowC = left ? COL.e : COL.I, flowW = left ? ui.wE : ui.wI, a = arrow(wire ? flowC : COL.B, 0.075, 0.42); a.visible = true; a.position.set(k * (wire ? 1.01 : 1.06), y + dy - (wire ? 0.42 : 0.2), 0.05); a.quaternion.setFromUnitVectors(UP, V(k, 0, 0)); a.scale.set(1, 0.6, 1); all.push(a);
      const put2 = (w, x, y, z) => { const t = w.clone(); t.visible = true; t.scale.set(0.95, 0.6, 1); t.position.set(x, y, z); all.push(t); }; put2(wire ? flowW : ui.wB, k * 1.36, y + dy - (wire ? 0.95 : 0.75), 0.05);
      /* the way the fingers curl: from the palm's side of the wire over the back, as an arc with a head */
      const rad = wire ? 0.78 : 1.05, a0 = -2.2, a1 = 1.5, pts = []; for (let i = 0; i <= 40; i++) { const t = a0 + (a1 - a0) * i / 40; pts.push(V(-k * 0.62, y + dy + rad * Math.cos(t), z + rad * Math.sin(t))); }
      const color = wire ? COL.B : flowC, arc = solid(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.045, 10), flat(color), 0.03), head = solid(new THREE.ConeGeometry(0.16, 0.34, 18), flat(color), 0.03); head.position.copy(pts[40]); head.quaternion.setFromUnitVectors(UP, V(0, -Math.sin(a1), Math.cos(a1))); all.push(arc, head); put2(wire ? ui.wB : flowW, -k * 1.0, y + dy + rad + 0.1, z); made[id] = all; }
    grip2.add(...made[id]); turn();
  }
  function newHand() {
    newGrip();
    const left = G.q.c < 0, k = left ? -1 : 1, turn = () => hand.quaternion.copy(cam.quaternion).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0.3, k * 0.45, 0))); hand.clear(); if (made[k]) { hand.add(...made[k]); return turn(); }
    const h = Hands.make(left); hand.add(h); h.position.y = -0.85;
    /* what each part of the hand stands for: fingers B, thumb the flow, palm the force */
    const a = (color, at, to, len, w, by) => { const g = arrow(color, 0.07, 0.42); g.visible = true; g.position.set(...at); g.quaternion.setFromUnitVectors(UP, V(...to)); g.scale.set(1, len, 1); const t = w.clone(); t.visible = true; t.scale.set(0.95, 0.6, 1); t.position.set(at[0] + to[0] * len + by[0], at[1] + to[1] * len + by[1], at[2] + to[2] * len + by[2]); hand.add(g, t); };
    a(COL.B, [0.03, 1.28, 0], [0, 1, 0], 0.55, ui.wB, [k * 0.42, -0.3, 0]); a(left ? COL.e : COL.I, [k * 1.1, -0.28, 0], [k, 0, 0], 0.5, left ? ui.wE : ui.wI, [-k * (left ? 0.1 : 0.2), left ? -0.46 : -0.42, 0]); a(COL.F, [k * 0.1, -0.6, 0.2], [0, 0, 1], 1, ui.wF, [-k * 0.3, -0.42, 0]);
    made[k] = [...hand.children]; turn(); }
  /* a round is over, won or lost: no arrow, word, field line, wire, coil, hand or sign stays behind. The next question puts them back */
  function clear() { G.bare = true; endSign(); for (const o of [rod, aM, aB, aF, fieldG, ui.wI, ui.wE, ui.wB, ui.wF]) o.visible = false; if (G.roomG.userData.source) G.roomG.userData.source.visible = false; ui.k.hidden = ui.k2.hidden = true; }
  function go() {
    if (G.phase === 'over') return start(G.level); if (G.phase === 'won') return start((G.level + 1) % LEVELS.length); if (G.phase !== 'aim' || !G.pick) return;
    G.F = push(flow(), field(), G.q.c); G.seen = true; show3(); G.phase = 'push'; G.t = 0; ui.box.classList.add('fly'); buttons(); say(G.F ? `The ship is pushed ${nb(WORD[G.F])}!` : 'No force on the ship&nbsp;…'); if (G.F) Sfx.play('whump', { gain: 0.5 });
  }
  function miss() {
    G.lives--; top(); Game.done(false); const drift = !G.F;
    if (G.lives <= 0) { G.phase = 'over'; G.t = 0; say('Out of shields, and out of control! New rings are ready.', 'miss'); clear(); buttons(); crash(); window.Over && Over.end({ won: false, after: DOWN + 1 }); return; }
    G.phase = 'aim'; ui.box.classList.remove('fly'); look3('smile'); if (G.F) aF.scale.setScalar(0.94); G.pick = null; buttons();
    say(drift ? `No force: ${flowName(G.q.c)} along the field.` : `Pushed ${nb(WORD[G.F])}, into the ${G.F === G.q.s ? G.q.src : 'wall'}. Try again.`, 'miss');
  }
  function start(level, first) {
    endCrash();
    G.through = G.hit = false; if (G.nextG && G.nextG !== 1) drop(G.nextG); G.nextG = null; ship.userData.body.rotation.z = 0;
    G.level = level; G.ring = 0; G.lives = LIVES; G.mix = LEVELS[level].mix(); dress(level); for (const b of ui.seg) b.setAttribute('aria-pressed', +b.dataset.r === level); G.last = null; G.q = null; for (const g of [G.roomG, G.oldG]) if (g) drop(g); G.oldG = null; G.at = V(0, 0, 0); G.q = first || deal(null); G.roomG = buildRoom(G.q, G.at); ship.position.copy(G.at); view.at.copy(G.at); aF.visible = ui.wF.visible = false; ask(); if (G.help) newHand();
  }
  const easeOut = u => 1 - (1 - u) ** 3, clamp = u => Math.max(0, Math.min(1, u)), soft = u => u * u * (3 - 2 * u);
  function tick(dt) {
    G.t += dt; const t = G.t, q = G.q, body = ship.userData.body, dir = G.F ? vec(G.F) : V(0, 0, 0); let squash = 0;
    if (G.phase === 'push') {
      if (G.F) { const u = clamp(t / 0.35); aF.visible = true; aim(aF, G.F); aF.position.copy(dir).multiplyScalar(0.62); aF.scale.setScalar(1.3 * easeOut(u) + 0.01); ui.wF.visible = u > 0.6; if (t > 0.75) { G.phase = G.F === q.to ? 'fly' : 'bump'; G.t = 0; if (G.phase === 'fly') ui.t.textContent = ''; } }
      else if (t > 0.5) { G.phase = 'drift'; G.t = 0; }
    } else if (G.phase === 'fly') { /* a steady push: the distance grows with the square of the time, and past the hoops the ship eases into the next room */
      const T = 1.75, u = clamp(t / T), s = SPAN * (u < 0.55 ? u * u / 0.55 : 0.55 + (u - 0.55) * 2 - (u - 0.55) ** 2 / 0.45), at = dir.clone().multiplyScalar(s); ship.position.copy(G.at).add(at);
      /* the arrows and the conductor are longer than the rings are wide: they are drawn in before the ship goes through */
      { const w = Math.max(0.001, 1 - soft(clamp((s - 0.7) / 1.05))); for (const o of [aM, aB]) { o.scale.setScalar(o.userData.len * w); o.position.normalize().multiplyScalar(o.userData.at * (0.3 + 0.7 * w)); } rod.scale.setScalar(w); if (w < 0.6) for (const o of [ui.wI, ui.wE, ui.wB]) o.visible = false; if (s > GATE - 1.75) aF.visible = ui.wF.visible = false; }
      if (!G.through && s > GATE) { G.through = true; chime = 0; aF.visible = ui.wF.visible = false; burst(G.at.clone().addScaledVector(dir, GATE), dir, 26, 4.2); Sfx.play('ding', { gain: 1.3 }); top(); if (G.nextG === 1) clear(); }
      if (!G.nextG && u > 0.02) { G.next = G.at.clone().addScaledVector(dir, SPAN); const last = G.ring + 1 >= LEVELS[G.level].rings; G.old = q; if (!last) { G.ring++; G.q = deal(q.to); G.ring--; G.nextG = buildRoom(G.q, G.next); G.qNext = G.q; G.q = q; } else G.nextG = 1; }
      /* the cushion, wire or coil of the next room that stands on the way in: it comes only when the ship is past */
      if (G.nextG && G.nextG !== 1) { const d = G.nextG.userData, p = d.pads[OPP[q.to]], gone = s - (SPAN - GATE); if (p) { p.visible = gone > 1.05; p.scale.setScalar(Math.max(0.01, soft(clamp((gone - 1.05) / 0.9)))); } if (d.source && d.q.s === OPP[q.to]) d.source.visible = gone > 1.62; if (d.name) d.name.visible = false; }
      if (u >= 1) { G.through = false; ship.position.copy(G.next); drop(G.roomG); G.at.copy(G.next); G.ring++; aF.visible = ui.wF.visible = false;
        if (G.nextG === 1) { G.nextG = null; G.roomG = new THREE.Group(); G.phase = 'won'; G.t = 0; top(); burst(ship.position, V(0, 1, 0), 40, 4.5); Game.done(true); say(`Level ${G.level + 1} done, with ${G.lives} of ${LIVES} shields left! ${G.level < LEVELS.length - 1 ? 'Next: ' + LEVELS[G.level + 1].name + '.' : 'That was the last one.'}`, 'win'); Sfx.play('claps', { gain: 0.6 }); buttons(); if (G.level === LEVELS.length - 1) window.Over && Over.end({ won: true, after: 2.6 }); }
        else { G.roomG = G.nextG; G.nextG = null; for (const p of Object.values(G.roomG.userData.pads)) { p.visible = true; p.scale.setScalar(1); } if (G.roomG.userData.source) { const d = G.roomG.userData; d.source.visible = true; d.name.visible = !d.hub; } const was = G.q.c; G.q = G.qNext; ask(); if (G.help) was !== G.q.c ? newHand() : newGrip(); } }
    } else if (G.phase === 'bump') {
      const T = 0.62, stop = GATE - 0.86; let s;
      if (t < T) s = stop * (t / T) ** 2; else { if (!G.hit) { G.hit = true; look3('ouch'); burst(G.at.clone().addScaledVector(dir, GATE - 0.3), dir.clone().negate(), 9, 2.6); Sfx.play('pad'); Sfx.play('thud', { gain: 0.5 }); } const u = (t - T) / 0.28; squash = u < 1 ? Math.sin(Math.PI * u) * 0.24 : 0; s = stop * (t < T + 0.28 ? 1 : 1 - soft(clamp((t - T - 1.15) / 0.6))); const p = G.roomG.userData.pads[G.F]; if (p) p.position.copy(dir).multiplyScalar(GATE + squash * 0.7); }
      aF.scale.setScalar(Math.max(0.01, Math.min(1.3, GATE - 0.24 - 0.62 - s))); ui.wF.visible = aF.scale.x > 0.5;
      ship.position.copy(G.at).addScaledVector(dir, s); if (t > T + 1.85) { G.hit = false; ship.position.copy(G.at); miss(); }
    } else if (G.phase === 'drift') { const u = clamp(t / 2.1); ship.position.copy(G.at).add(V(0.22, 0.12, 0.05).multiplyScalar(Math.sin(Math.PI * u))); body.rotation.z = 0.3 * Math.sin(TAU * u); if (u >= 1) { body.rotation.z = 0; miss(); } }
    /* still in the air: it bobs a little */
    body.position.y = reduce || G.phase !== 'aim' && G.phase !== 'won' ? 0 : 0.035 * Math.sin(G.clock * 2.1);
    if (squash) { const a = dir.toArray().map(Math.abs); body.scale.set(1 + squash * (0.5 - 1.5 * a[0]), 1 + squash * (0.5 - 1.5 * a[1]), 1 + squash * (0.5 - 1.5 * a[2])); } else body.scale.set(1, 1, 1);
    for (const b of bits) if (b.t < 1.1) { b.t += dt; b.m.position.addScaledVector(b.v, dt); b.v.multiplyScalar(1 - 1.6 * dt); b.m.rotation.x += dt * 7; b.m.rotation.y += dt * 5; if (b.t >= 1.1) b.m.visible = false; }
  }
  const off = V(0, 0, 0), side = V(0, 0, 0), qt = new THREE.Quaternion();
  /* a word stands beside its arrow, clear of every arrow, the ship, the six directions and the other words. The places are looked for again only when an arrow or the view changes */
  /* sizes on the screen: one unit of length at the ship, and half the width and height of a direction button */
  const pxUnit = () => { const X = V(1, 0, 0).applyQuaternion(cam.quaternion), a = scr(view.at), b = scr(X.add(view.at)); return Math.hypot(a[0] - b[0], a[1] - b[1]); }, pill = k => { const n = W <= 600; return [CAP[k].length * (n ? 3.9 : 4.2) + (n ? 9 : 11), n ? 14 : 15.5]; };
  const BOX = { wI: [0.21, 0.2], wB: [0.24, 0.27], wF: [0.27, 0.3], wE: [0.42, 0.15] }; let wordKey = '', worst = 0;
  function words() {
    const on = [['wF', aF, 1.3], ['wB', aB, 0.94], [G.q.c > 0 ? 'wI' : 'wE', aM, 0.58]].filter(([w]) => ui[w].visible), aiming = !ui.box.classList.contains('fly'), key = [G.phase === 'bump', flow(), field(), G.F, G.q.c, G.q.w, aiming, view.a.toFixed(2), view.e.toFixed(2), view.z.toFixed(2), W, H, G.help, on.map(o => o[0]), G.roomG.userData.nameKey, G.roomG.userData.name && G.roomG.userData.name.id].join(); if (key === wordKey) return; wordKey = key; worst = 0;
    const X = V(1, 0, 0).applyQuaternion(cam.quaternion), Y = V(0, 1, 0).applyQuaternion(cam.quaternion), flat2 = p => [p.dot(X), p.dot(Y)], bars = [], used = [], D = cam.position.distanceTo(ship.position), near1 = (D - 0.9) / D; /* a word floats 0.9 nearer to us than the ship, and a wire stands nearer or farther: both are measured as they look on the screen */
    for (const [a, len] of [[aF, aiming ? 0.94 : 1.3], [aB, 0.94], [aM, 0.58]]) if (a.visible) { const d = V(0, 1, 0).applyQuaternion(a.quaternion), wide = a === aF ? 0.34 : a === aB ? 0.26 : 0.17; for (let i = 0; i <= 10; i++) { const f = i / 10; bars.push([...flat2(a.position.clone().addScaledVector(d, len * f)), f < 0.55 ? 0.11 : wide * (1 - f) / 0.45 + 0.05]); } }
    if (rod.visible) for (let i = -10; i <= 10; i++) if (Math.abs(i) > 5) bars.push([...flat2(V(0, 1, 0).applyQuaternion(aM.quaternion).multiplyScalar(i / 10 * 1.05)), 0.13]);
    if (G.q.src && G.phase !== 'fly') { const S = vec(G.q.s).multiplyScalar(REACH), wire = G.q.src === 'wire', hub = wire && !G.q.w; for (const d of hub ? KEYS.filter(k => !shut(G.q, k)).map(vec) : [vec(wire ? G.q.w : G.q.s)]) for (let i = -8; i <= 8; i++) { const p = S.clone().addScaledVector(d, i * (hub ? 0.08 : wire ? 0.32 : 0.1)), f = D / (D - p.dot(off.copy(cam.position).sub(ship.position).normalize())), q = flat2(p); bars.push([q[0] * f, q[1] * f, (wire ? 0.16 : 0.72) * f]); } }
    /* boxes that no word may touch: the buttons, and the word on the wire or the coil. Measured on the screen, because they stand nearer or farther than the ship */
    const unit = pxUnit(), c0 = scr(ship.position), onScreen = (p, hw, hh) => { const z = scr(p); used.push([(z[0] - c0[0]) / unit, (c0[1] - z[1]) / unit, hw, hh]); }, gap = Math.max(0.05, 6 / unit), nm = G.roomG.userData.name;
    if (aiming) for (const k of KEYS) if (!shut(G.q, k)) { const [w, h] = pill(k); onScreen(vec(k).multiplyScalar(tip).add(ship.position), w / unit, h / unit); }
    if (G.q.src && nm && nm.visible && G.phase !== 'fly') { const [w, h] = BOX[G.q.c > 0 ? 'wI' : 'wE'], p = nm.position.clone().add(G.roomG.position), far = cam.position.distanceTo(ship.position) / cam.position.distanceTo(p); onScreen(p, w * far, h * far); }
    { const [y0, y1] = ui.zb._y; used.push([(W - 31 - c0[0]) / unit, (c0[1] - (y0 + y1) / 2) / unit, 22 / unit, (y1 - y0) / 2 / unit]); }
    for (const [w, a, len] of on) {
      const d = V(0, 1, 0).applyQuaternion(a.quaternion), [bw, bh] = BOX[w].map(n => n * 1.07); let best = null, low = 1e9;
      for (const f of [0.55, 0.85, 0.3]) for (const far of [0.36, 0.46, 0.56, 0.68, 0.82, 0.98, 1.16, 1.36]) for (let n = 0; n < 16; n++) {
        const t = n * TAU / 16, b = flat2(a.position.clone().addScaledVector(d, (w === 'wF' && aiming ? 0.94 : len) * f)), p = [b[0] + far * Math.cos(t) * (w === 'wE' ? 1.3 : 1), b[1] + far * Math.sin(t)]; let c = far * 0.9 + Math.abs(f - 0.55) * 0.3 + (Math.sin(t) < 0 ? 0.03 : 0), hit = 0;
        for (const [x, y, r] of bars) { const g = Math.hypot(Math.max(0, Math.abs(x - p[0]) - bw), Math.max(0, Math.abs(y - p[1]) - bh)) - r; if (g < 0.03) hit += 0.03 - g; }
        const s = Math.hypot(Math.max(0, Math.abs(p[0]) - bw), Math.max(0, Math.abs(p[1]) - bh)) - 0.66; if (s < 0) hit -= s; for (const u of used) { const g = Math.max(Math.abs(u[0] - p[0]) - bw - u[2], Math.abs(u[1] - p[1]) - bh - u[3]); if (g < gap) hit += 2 * (gap - g); }
        c += hit * 40; if (c < low) { low = c; best = [p, hit]; } }
      const px = c0[0] + best[0][0] * unit, py = c0[1] - best[0][1] * unit, out = view.z > 1.001 && (px - bw * unit < 6 || px + bw * unit > W - 6 || py - bh * unit < (W <= 600 ? 96 : 60) || py + bh * unit > H - 6 || best[1] > 0.015); if (out) ui[w].scale.setScalar(1e-4); else ui[w].scale.set(0.96, 0.6, 1); if (out) continue;
      worst = Math.max(worst, best[1]); used.push([...best[0], bw, bh]); ui[w].position.set(0, 0, 0).addScaledVector(X, best[0][0] * near1).addScaledVector(Y, best[0][1] * near1).addScaledVector(off.copy(cam.position).sub(ship.position).normalize(), 0.9);
    }
  }
  /* ---------- the hum of the ship: soft, low and wobbling, in the page's own sound box. It is a whole number of waves long, so it goes round without a seam.
     The shared sound file blends the first quarter second with what comes after the end; the two are alike here, so the blend is evened out */
  const HUM = { s: 2, top: 0.15, loop: 1, make(o, R) {
    const N = 2 * R, x = o.length - N, w = TAU / R;
    for (let i = 0; i < o.length; i++) { const p = 200 * w * i + 1.9 * Math.sin(6 * w * i), q = 100.5 * w * i + 0.8 * Math.sin(6 * w * i + 1), j = i < x ? i : i >= N ? i - N : -1, u = j / x * Math.PI / 2;
      o[i] = (Math.sin(p) + 0.42 * Math.sin(2 * p) + 0.14 * Math.sin(3 * p) + 0.04 * Math.sin(4 * p) + 0.45 * Math.sin(2 * q) + 0.12 * Math.sin(4 * q)) * (1 + 0.22 * Math.sin(6 * w * i - 0.6)) / (j < 0 ? 1 : Math.sin(u) + Math.cos(u)); } } };
  if (typeof Sfx !== 'undefined' && Sfx.bank) Sfx.bank.saucer = HUM;
  /* it follows the speed of the ship: louder, higher and quicker as it goes, and gone when it stands. It steps back for the chime at the ring */
  const TOPV = 13; let wasAt = null, chime = 9;
  function hum(dt) {
    chime += dt; const moving = G.phase === 'fly' || G.phase === 'bump' && !(G.hit && G.t < 1.77); if (!moving || !wasAt || !(dt > 0)) { wasAt = moving ? ship.position.clone() : null; return; }
    const v = ship.position.distanceTo(wasAt) / dt, u = Math.min(1, v / TOPV); wasAt.copy(ship.position); if (v > 0.06) Sfx.hold('saucer', Math.min(1, v / 2) * (0.4 + 0.6 * u) * (1 - 0.55 * Math.exp(-(((chime - 0.12) / 0.22) ** 2))), 0.8 + 0.75 * u);
  }
  /* ---------- out of shields. The ship shakes and smokes, goes off with a pop, whirls about like a balloon that was let go and leaves the picture.
     Then Mr. Li comes down in the round window, under a parachute. Next to nothing with reduced motion: he hangs there at once */
  const CR = { on: false, t: 0, puffs: [], k: 0, next: 0 }, FRONT = 4, POP = 0.8, OFF = 2.75, GONE = 3.3, DOWN = 5.2;
  function buildCrash() {
    const puff = (fill, light) => picture(128, 128, x => { const blobs = [[64, 68, 34], [38, 74, 24], [90, 74, 24], [50, 44, 25], [82, 46, 23]]; for (const [col, g] of [['#0d1020', 6], [fill, 0]]) { x.fillStyle = col; for (const [a, b, r] of blobs) { x.beginPath(); x.arc(a, b, r + g, 0, TAU); x.fill(); } } x.fillStyle = light; x.beginPath(); x.arc(52, 48, 15, 0, TAU); x.fill(); });
    CR.smoke = puff('#8d93a6', '#b3b8c7'); CR.fire = puff('#ff8f3d', '#ffe04a');
    for (let i = 0; i < 44; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: CR.smoke, transparent: true, depthWrite: false })); s.visible = false; s.userData = { t: 9, v: V(0, 0, 0), life: 1, size: 1 }; scene.add(s); CR.puffs.push(s); }
    CR.pod = new THREE.Sprite(new THREE.SpriteMaterial({ map: picture(256, 384, x => {
      x.lineJoin = x.lineCap = 'round'; x.strokeStyle = '#0d1020'; const edge = [18, 73, 128, 183, 238];
      for (const [w, col] of [[8, '#0d1020'], [3, '#fffaf0']]) { x.lineWidth = w; x.strokeStyle = col; for (const e of edge) { x.beginPath(); x.moveTo(e, 122); x.lineTo(128 + (e - 128) * 0.36, 246); x.stroke(); } }
      const dome = () => { x.beginPath(); x.moveTo(18, 122); x.bezierCurveTo(18, -22, 238, -22, 238, 122); for (let i = 3; i >= 0; i--) x.quadraticCurveTo((edge[i] + edge[i + 1]) / 2, 98, edge[i], 122); x.closePath(); };
      dome(); x.save(); x.clip(); x.fillStyle = '#ff8f3d'; x.fillRect(0, 0, 256, 140); x.fillStyle = '#fffaf0'; for (const [a, b] of [[1, 0.5], [3, -0.5]]) { const l = edge[a], m = edge[a + (b > 0 ? 1 : -1)]; x.beginPath(); x.moveTo(l, 130); x.quadraticCurveTo(l + (128 - l) * 0.15, 40, 128, 8); x.quadraticCurveTo(m, 60, m, 130); x.closePath(); x.fill(); } x.restore(); x.strokeStyle = '#0d1020'; x.lineWidth = 8; dome(); x.stroke();
      x.save(); x.translate(60, 236); x.scale(136 / 256, 136 / 256); porthole(x, 'smile'); x.restore(); }), transparent: true })); CR.pod.scale.set(1.4, 2.1, 1); CR.pod.visible = false; scene.add(CR.pod);
  }
  function crash() { CR.on = true; CR.t = reduce ? 99 : 0; CR.next = 0.1; CR.step = 0; look3('ouch'); const u = ship.userData.body.userData; if (reduce) return; CR.hull = u; }
  function endCrash() { if (!CR.on) return; CR.on = false; for (const s of CR.puffs) { s.visible = false; s.userData.t = 9; } CR.pod.visible = false; ui.zb.classList.remove('away'); ship.visible = true; ship.userData.body.quaternion.identity(); face.material.rotation = 0; look3('smile'); toned = 0; tone(G.was); ui.box.style.setProperty('--mist', ui.mist.toFixed(2)); }
  function smoke(at, v, size, life, hot) { const s = CR.puffs[CR.k++ % CR.puffs.length], u = s.userData; u.t = 0; u.v.copy(v); u.size = size; u.life = life; u.hot = hot; s.position.copy(at); s.visible = true; s.material.rotation = Math.random() * 6; s.material.map = hot ? CR.fire : CR.smoke; s.material.opacity = 1; s.scale.setScalar(size * 0.5); }
  function runCrash(dt) {
    for (const s of CR.puffs) { const u = s.userData; if (!s.visible) continue; u.t += dt; const f = u.t / u.life; if (f >= 1) { s.visible = false; continue; } s.position.addScaledVector(u.v, dt); u.v.multiplyScalar(1 - 1.5 * dt); s.scale.setScalar(u.size * (0.5 + 0.9 * easeOut(f))); s.material.map = u.hot && f < 0.22 ? CR.fire : CR.smoke; s.material.opacity = f < 0.55 ? 1 : (1 - f) / 0.45; }
    if (!CR.on) return; const was = CR.t, t = CR.t += dt, X = V(1, 0, 0).applyQuaternion(cam.quaternion), Y = V(0, 1, 0).applyQuaternion(cam.quaternion), Z = V(0, 0, 1).applyQuaternion(cam.quaternion), body = ship.userData.body, unit = pxUnit(), p = G.at.clone(); let spin = 0;
    const hits = s => was < s && t >= s;
    /* all of it happens in front of the room: the ship swells toward us before the bang, so that from then on nothing cuts through a cushion or the ring */
    ui.box.style.setProperty('--mist', Math.max(+ui.mist || 0, Math.min(0.92, reduce ? 1 : t * 2)).toFixed(2));
    ui.zb.classList.toggle('away', t < GONE);
    if (t < GONE) {
      const back = 1 - Math.exp(-dt * 9); view.a += (HOME.a - view.a) * back; view.e += (HOME.e - view.e) * back; p.addScaledVector(Z, FRONT * soft(clamp((t - 0.25) / (POP - 0.25))));
      if (t < POP) { const j = 0.03 + 0.07 * t / POP; p.addScaledVector(X, j * Math.sin(t * 71)).addScaledVector(Y, j * Math.sin(t * 53 + 1)); spin = 0.12 * Math.sin(t * 38) * t / POP; }
      else { const u = Math.min(1, (t - POP) / (OFF - POP)), a = TAU * 2 * u ** 1.35, r = (0.6 + 0.5 * u) * Math.min(1, u * 6); p.addScaledVector(X, r * Math.sin(a)).addScaledVector(Y, 0.6 * r * (1 - Math.cos(a)) - 0.55 * Math.sin(Math.PI * u)); spin = -a * 1.5;
        if (t > OFF) { const w = (t - OFF) / (GONE - OFF), D = (W / 2 / unit + 2.2) * 1.05; p.addScaledVector(X, D * w * w).addScaledVector(Y, 0.3 * D * w * w); spin -= 9 * w; }
        Sfx.hold('saucer', 0.75, 1.15 + 0.55 * Math.sin(t * 17) + 0.5 * u); }
      if (hits(0.25) || hits(0.55)) Sfx.play('puff', { gain: 0.35 });
      if (hits(POP)) { Sfx.play('bang', { gain: 0.5 }); const h = body.userData; h.hull.material = toon(0x5c5766); h.belt.material = toon(0x2c2935); for (let i = 0; i < 9; i++) { const a = i * TAU / 9; smoke(p.clone().addScaledVector(Z, 1.2 + 0.01 * i).addScaledVector(X, 0.5 * Math.cos(a)).addScaledVector(Y, 0.5 * Math.sin(a)), X.clone().multiplyScalar(2.7 * Math.cos(a)).addScaledVector(Y, 2.7 * Math.sin(a)), 0.78, 0.9, true); } }
      if (hits(OFF)) Sfx.play('whump', { gain: 0.5 });
      if (t > CR.next) { CR.next = t + (t < POP ? 0.13 : 0.05); if (t < POP) smoke(p.clone().addScaledVector(Y, 0.55).addScaledVector(X, 0.3).addScaledVector(Z, -0.75), Y.clone().multiplyScalar(1.5).addScaledVector(X, Math.random() - 0.5), 0.5, 0.7, false); else if (CR.p) smoke(CR.p.clone().addScaledVector(Z, -0.78), X.clone().multiplyScalar(Math.random() - 0.5).addScaledVector(Y, 0.5), 0.5, 0.85, true); }
      CR.p = p.clone(); ship.position.copy(p); body.quaternion.setFromAxisAngle(off.copy(cam.position).sub(p).normalize(), spin); face.material.rotation = spin; return;
    }
    /* he sails in from the left, below the words at the top, and hangs in front of the room */
    ship.visible = false; const k = (1 - Math.min(1, (t - GONE) / (DOWN - GONE))) ** 2, sway = reduce ? 0 : 0.3 * k + 0.07, nearer = cam.position.distanceTo(G.at), one = unit * nearer / (nearer - FRONT), c = scr(G.at), S = CR.pod.scale, high = (c[1] - (W <= 600 ? 88 : 80)) / one - S.y / 2 - 0.12, rest = Math.min(0.1, high); if (hits(GONE + 0.35)) Sfx.play('canopy', { gain: 0.4 });
    CR.pod.visible = true; CR.pod.position.copy(G.at).addScaledVector(Z, FRONT).addScaledVector(Y, rest + (Math.max(rest, high) - rest) * Math.min(1, k * 2)).addScaledVector(X, -k * (c[0] / one + S.x) + 0.9 * sway * Math.sin(t * 2.1)); CR.pod.material.rotation = sway * 0.75 * Math.cos(t * 2.1);
  }
  let lastT = 0;
  G.frame = ms => {
    const t = ms / 1000, dt = Math.min(0.05, lastT ? t - lastT : 0); lastT = t; G.clock = t; tick(dt); hum(dt); runCrash(dt); runSign(dt);
    const lead = G.phase === 'fly' ? 1 - Math.exp(-dt * 7) : 1 - Math.exp(-dt * 6), goal = G.phase === 'fly' || G.phase === 'won' ? ship.position : G.at; view.at.lerp(goal, lead); if (view.z !== view.to) { view.z += (view.to - view.z) * (1 - Math.exp(-dt * 14)); if (Math.abs(view.to - view.z) < 0.004) view.z = view.to; } place(); tips();
    rod.quaternion.slerp(rod.userData.turn, 1 - Math.exp(-dt * 14)); if (reduce) rod.quaternion.copy(rod.userData.turn);
    const r = rod.userData; r.u = (r.u + dt * (reduce ? 0.06 : 0.22)) % 1; off.copy(cam.position).sub(ship.position).normalize().applyQuaternion(qt.copy(rod.quaternion).invert()).multiplyScalar(0.1);
    r.dots.forEach((d, i) => { const y = ((i / 6 + r.u) % 1 - 0.5) * 2.1; d.position.set(off.x, y + off.y, off.z); d.visible = Math.abs(y) > 0.7; });
    fieldG.position.copy(G.at); for (const [c, u] of fieldG.userData.heads) c.position.y = (((u + t * (reduce ? 0.03 : 0.12)) % 1) - 0.5) * 3.8;
    face.position.copy(cam.position).sub(ship.position).normalize().multiplyScalar(CR.on ? 1.04 : 0.66).addScaledVector(V(0, 1, 0).applyQuaternion(cam.quaternion), 0.07);
    if (G.roomG && G.roomG.userData.ring) { const s = G.phase === 'fly' ? 1.07 : reduce ? 1 : 1 + 0.035 * Math.sin(t * 4); G.roomG.userData.ring.scale.set(s, s, 1); }
    /* a hoop that would lie behind the words at the top waits until the ship flies */
    if (G.roomG) for (const h of G.roomG.userData.hoops || []) h.visible = G.phase === 'fly' || G.phase !== 'over' && scr(side.copy(h.position).add(G.at))[1] > (W <= 600 ? 112 : 74);
    runSource(G.roomG, t); if (G.nextG && G.nextG !== 1) runSource(G.nextG, t);
    words(); for (const k of KEYS) { const p = scr(side.copy(vec(k)).multiplyScalar(tip).add(ship.position)), b = ui.d[k]; b.style.transform = `translate(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px) translate(-50%,-50%)`; b._at = p; }
    R.setClearColor(look5.sky, 1); R.setScissorTest(false); R.setViewport(0, 0, W, H); R.render(scene, cam);
    if (G.help && !G.bare) for (const [who, x0] of G.q.src ? [[hand, W - 10], [grip2, 0]] : [[hand, W - 10]]) { const s = G.k, x = x0 ? x0 - s : 10, y = 10; hand.visible = who === hand; grip2.visible = who === grip2; R.setScissorTest(true); R.setScissor(x + 2, y + 2, s - 4, s - 4); R.setViewport(x, y, s, s); R.setClearColor(look5.inset, 1); R.clear(); handCam.quaternion.copy(cam.quaternion); const cap = s > 150 ? 20 : G.q.c > 0 ? 32 : 18; handCam.setViewOffset(s, s, 0, -cap / 2, s, s); handCam.position.set(0.12 * (G.q.c > 0 ? 1 : -1), 0.1, 8.2 * s / (s - cap)).applyQuaternion(cam.quaternion); handCam.updateMatrixWorld(); R.render(handScene, handCam); R.setScissorTest(false); R.setViewport(0, 0, W, H); }
  };
  G.size = (w, h) => { W = w; H = h; cam.aspect = w / h; const small = w <= 600; G.k = small ? h < 400 ? 92 : 104 : h < 420 ? 112 : 168; for (const b of [ui.k, ui.k2]) b.style.width = b.style.height = G.k + 'px'; ui.box.classList.toggle('nar', small); ui.box.classList.toggle('rg-s', G.k < 150); ui.box.classList.toggle('mid', !small && w <= 760); const topR = small ? 100 : 48, foot = small && G.help ? h < 380 ? 14 : 58 : 0, need = 7.5 * h / Math.max(120, h - topR - foot), halfV = Math.tan(cam.fov * Math.PI / 360) * 13.2 * 2; view.k = Math.max(need / halfV, 7.3 / (halfV * cam.aspect)); cam.setViewOffset(w, h, small ? 12 : 0, (foot - topR) / 2, w, h); cam.updateProjectionMatrix();
    { const u = h / (halfV * view.k), y0 = small ? 106 : 52, y1 = h - 12 - (G.help ? G.k + 10 : 0), all = Math.min(small ? 208 : 230, y1 - y0), mini = all < 150, tall = mini ? 87 : all; far = Math.max(0.7, Math.min(0.92, 25 / u)); ui.zb.classList.toggle('mini', mini); ui.zb.style.setProperty('--zh', tall - 85 + 'px'); const y = Math.round(Math.max(y0, Math.min(y1 - tall, (y0 + y1 - tall) / 2))); ui.zb.style.top = y + 'px'; ui.zb._y = [y, y + tall]; zoomTo(view.to, true); }
    for (const m of sky.userData.p) { const [a, b] = m.userData.at; m.visible = cam.aspect > 1.2 || a === -17; m.position.set(-Math.sin(HOME.a) * Math.cos(HOME.e), -Math.sin(HOME.e), -Math.cos(HOME.a) * Math.cos(HOME.e)).multiplyScalar(45).add(V(Math.cos(HOME.a), 0, -Math.sin(HOME.a)).multiplyScalar(a * Math.min(1.25, cam.aspect / 1.56))).add(V(-Math.sin(HOME.a) * Math.sin(HOME.e), Math.cos(HOME.e), -Math.cos(HOME.a) * Math.sin(HOME.e)).multiplyScalar(b)); } };
  G.show = on => { if (on === G.on) return; G.on = Game.on = on; ui.box.hidden = !on; if (on) { lastT = 0; if (!G.q) start(0); else top(); } else { R.setScissorTest(false); R.setClearColor(0, 0); } };
  /* the first round's hand goes round all six directions, so that it points at none of them, and then to Go */
  window.POINT = [() => { if (!G.on || G.phase !== 'aim' || SG.on) return null; if (G.pick) return false; const p = ui.d[['U', 'I', 'R', 'D', 'O', 'L'].filter(k => !shut(G.q, k))[Math.floor(performance.now() / 1500) % (G.q.ask === 'W' ? 4 : 6)]]._at; return p ? { x: p[0], y: p[1], stay: true } : null; }, 'go'];
  window.INTRO = { t: 'Steer by Hand Rules', c: '#c9a6ff', goal: 'Mr. Li’s ship has no engine and no brakes. Fly it through every ring with the motor force alone.', e: '<path d="M-2 0H66V66H-2z" fill="#2b2160"/><circle cx="10" cy="12" r="1.600" fill="#fff"/><circle cx="55" cy="50" r="1.600" fill="#fff"/><circle cx="20" cy="56" r="1.200" fill="#fff"/><ellipse cx="45" cy="19" rx="12" ry="15" fill="none" stroke="#0f1520" stroke-width="9"/><ellipse cx="45" cy="19" rx="12" ry="15" fill="none" stroke="#ffc02e" stroke-width="5"/><path d="M33 31l13-13M46 18l-8 1.500M46 18l-1.500 8" stroke="#0f1520" stroke-width="7" fill="none"/><path d="M33 31l13-13M46 18l-8 1.500M46 18l-1.500 8" stroke="#ffd60a" stroke-width="3.400" fill="none"/><ellipse cx="24" cy="46" rx="18" ry="6.500" fill="#7f5cff" stroke="#0f1520" stroke-width="2.400"/><path d="M11 44a13 13 0 0 1 26 0q-13 5-26 0z" fill="#f6f1e4" stroke="#0f1520" stroke-width="2.400"/><circle cx="24" cy="39" r="6" fill="#bfe9ff" stroke="#ff8f3d" stroke-width="2.400"/><path d="M20 38.500h3.200M24.800 38.500H28" stroke="#0f1520" stroke-width="2.600"/>',
    steps: ['A <b>red ship</b> means conventional current. A <b>white ship</b> means electron flow. A big sign shows every time it switches, partway through a round.', 'Look where the next ring is. One arrow is set for you, and later a wire or a coil makes the field.', 'Tap a direction for the other one. <b>Show a hand</b> reminds you what each part of the hand stands for.', 'Press <b>Go</b>. Hit a wall, or don’t move at all, and you lose a shield. You have three.'] };
  G.setup = o => {
    R = o.renderer; stage = o.stage; reduce = o.reduce; 
    ramp = new THREE.DataTexture(new Uint8Array([165, 215, 255]), 3, 1, THREE.LuminanceFormat); ramp.minFilter = ramp.magFilter = THREE.NearestFilter; ramp.needsUpdate = true;
    window.Game = window.Game || { on: false, text: '', kind: '', say(t, kind = '') { Game.text = t; Game.kind = kind; }, done(won) { Game.tries = (Game.tries || 0) + 1; if (won) Game.won = (Game.won || 0) + 1; } };
    scene = new THREE.Scene(); cam = new THREE.PerspectiveCamera(34, 1, 0.1, 200); scene.add(new THREE.AmbientLight(0xffffff, 0.42)); sun = new THREE.DirectionalLight(0xffffff, 0.62); scene.add(sun, sun.target);
    padGeo = new THREE.LatheGeometry([[0, -0.15], [0.56, -0.15], [0.65, -0.12], [0.7, -0.05], [0.7, 0.05], [0.65, 0.12], [0.56, 0.15], [0, 0.15]].map(p => new THREE.Vector2(...p)), 36); padGeo.computeVertexNormals(); white = flat(0xffffff); stitch = new THREE.BoxGeometry(0.72, 0.09, 0.02);
    ringGeo = new THREE.TorusGeometry(0.86, 0.125, 16, 56); hoopGeo = new THREE.TorusGeometry(0.84, 0.055, 12, 48); starGeo = new THREE.SphereGeometry(0.15, 14, 10); starGeo.scale(0.75, 0.75, 1);
    wireGeo = new THREE.CylinderGeometry(0.075, 0.075, 4.8, 18); stubGeo = new THREE.CylinderGeometry(0.075, 0.075, 0.5, 18); turnGeo = new THREE.TorusGeometry(0.62, 0.06, 12, 44); coneGeo = new THREE.ConeGeometry(0.17, 0.36, 18); circleGeo = new THREE.TorusGeometry(REACH, 0.022, 8, 120); stemGeo = new THREE.CylinderGeometry(0.022, 0.022, 4.4, 8); coneMat = flat(COL.I); coneE = flat(COL.e); lineMat = flat(0x4a9fe6); headMat = flat(0x9ad8ff);
    buildSky(); buildField(); buildShip(); buildBits(); buildUI(); dress(0); buildCrash(); if (Sfx.bank && Sfx.bank.saucer) Sfx.use('saucer', 'toggle', 'puff', 'bang', 'canopy'); for (let i = 0; i < 10; i++) { const s = new THREE.Sprite(rod.userData.p); s.visible = false; s.renderOrder = 15; scene.add(s); puffs.push(s); }
    handScene = new THREE.Scene(); handScene.add(new THREE.HemisphereLight(0xffffff, 0x555555, 0.95)); const l = new THREE.DirectionalLight(0xffffff, 0.75); l.position.set(3, 5, 4); handScene.add(l); handCam = new THREE.PerspectiveCamera(28, 1, 0.1, 20); hand = new THREE.Group(); grip2 = new THREE.Group(); handScene.add(hand, grip2);
    G.size(o.w, o.h);
  };
  /* for the tests */
  G.T = { CR, zoomTo, get tip() { return tip; }, get far() { return far; }, SG, endSign, get toned() { return toned; }, DIR, KEYS, push, deal, source, wireField, shut, LEVELS, start, choose, go, view, ui, scr, get worst() { return worst; }, get ship() { return ship; }, get cam() { return cam; }, get parts() { return { aM, aB, aF, rod, fieldG, hand }; } };
  return G;
})();
