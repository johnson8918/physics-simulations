/* Beach Heist: the game on sph4u/refraction.html (SPH4U 9.1, 9.2). It joins two games into one story of seven stages:
   wave 1 (the surfer brings the laser), locks 1 and 2, wave 2 (the surfer brings the sugar), locks 3, 4 and 5.
   The waves are in surf.js, the locks in laser.js, each with its own physics. This file only says whose turn it is.
   Load after game.js and before surf.js and laser.js, and call BeachHeist.start() after both. */
window.BeachHeist = (() => {
  const { $, disc, txt, set } = Kit, PLAN = [['w', 0], ['l', 0], ['l', 1], ['w', 1], ['l', 2], ['l', 3], ['l', 4]], INK = '#0e2430';
  const NAMES = ['Wave 1', 'Lock 1', 'Lock 2', 'Wave 2', 'Lock 3', 'Lock 4', 'Lock 5'];
  const NEED = 'Set the angle and the frequency so that the middle of the waves passes within 50 cm of the surfer, with the wavelength λ₂ that the board needs.';
  const NOTE = ['The coffee museum stands right on the beach, but the laser for the heist is still out in the water with the surfer. Send a wave to bring it in. ' + NEED, 'The next lock needs syrup, and Mr. Li is out of sugar. The surfer went back for a bag of it. ' + NEED];
  const HERE = ['Surf’s up! The laser is ashore.', 'Surf’s up! The sugar is ashore.'];
  const parts = {}, setup = Game.setup, say = Game.say; let at = 0, won = false, ready = false;
  const wave = () => PLAN[at][0] === 'w', me = () => parts[PLAN[at][0]];
  /* each game sets itself up as before; what it hands over is kept here */
  Game.setup = c => { parts[parts.w ? 'l' : 'w'] = { c, go: $('ggo').onclick, neu: $('gnew').onclick }; };
  Game.say = (t, k = '') => {
    if (!ready) return; won = k === 'win'; if (won && wave()) t = HERE[PLAN[at][1]]; else t = t.replace(/^Lock (\d) of 5/, 'Lock $1');
    say(t, k); if (won) $('ggo').textContent = at < 6 ? 'Next stage' : 'New heist';
  };
  function go(i) {
    at = i; won = false; Sfx.cut(); const w = wave(); document.querySelectorAll('#gseg button').forEach((b, j) => b.setAttribute('aria-pressed', j === i));
    for (const id of ['gq', 'gf']) $(id).closest('.ctl').hidden = !w; $('ga').closest('.ctl').hidden = w; document.querySelectorAll('.gW').forEach(e => { e.hidden = !w; }); document.querySelectorAll('.gL').forEach(e => { e.hidden = w; });
    $('gnew').style.display = ''; $('gout')._h = null; if (w) { set($('gnote'), NOTE[PLAN[i][1]]); me().neu(); } else LaserHeist.start(PLAN[i][1]);
    document.querySelectorAll('#gseg button').forEach((b, j) => b.setAttribute('aria-pressed', j === i)); if (Game.on) $('c1').setAttribute('aria-label', me().c.aria); dispatchEvent(new Event('part'));
  }
  function start() {
    LaserHeist.setup(); Game.setup = setup; ready = true;
    $('gseg').querySelectorAll('button').forEach((b, i) => { b.onclick = () => go(i); }); $('ggo').onclick = () => { if (won) go((at + 1) % 7); else me().go(); }; $('gnew').onclick = () => me().neu();
    go(0); setup({ canvas: 'c1', get aria() { return me().c.aria; }, draw(dt, t) { me().c.draw(dt, t); }, leave() { if (me().c.leave) me().c.leave(); else Sfx.cut(); } });
  }
  /* the hand of the first round: which sliders this stage has */
  Object.defineProperty(window, 'POINT', { configurable: true, get: () => wave() ? ['#gq', '#gf', 'go'] : ['#ga', 'go'] });
  /* what the surfer carries, H tall: the laser in a dry bag, or the sugar. st: where the surfer is */
  function cargo(x, px, py, H, st) {
    if (!wave()) return; const k = H / 100, [a, b, turn] = { wait: [33, 4, -0.06], left: [33, 4, -0.06], ride: [28, -1, 0.07], home: [27, 1, 0], fall: [36, 8, 0.25] }[st] || [33, 4, 0], lw = Math.max(1.2, H * 0.016);
    x.save(); x.translate(px + a * k, py + b * k); x.rotate(turn); x.scale(k, k); x.lineJoin = x.lineCap = 'round'; x.strokeStyle = INK; x.lineWidth = lw / k; const path = (q, c) => { x.beginPath(); q.forEach((v, i) => x[i ? 'lineTo' : 'moveTo'](...v)); x.closePath(); x.fillStyle = c; x.fill(); x.stroke(); };
    if (PLAN[at][1]) { path([[-9, 0], [-10, -13], [-8, -18], [8, -18], [10, -13], [9, 0]], '#fff8e6'); path([[-8, -18], [-6, -22], [6, -22], [8, -18]], '#e9d9c0'); if (H > 58) txt(x, 'SUGAR', 0, -8.4, { a: 'center', s: 5.6, w: 800, c: '#c22a40' }); else { x.fillStyle = '#c22a40'; x.fillRect(-6, -10.500, 12, 3.500); } }
    else { x.save(); x.translate(2, -15); x.rotate(-0.95); path([[-4, -3.600], [13, -3.600], [13, 3.600], [-4, 3.600]], '#2c6fd6'); path([[13, -2.500], [16.500, -2.500], [16.500, 2.500], [13, 2.500]], '#c9d3e4'); disc(x, 7, 0.4, 1.3, '#ff3348', INK, 0.7); x.restore(); path([[-9, 0], [-10, -11], [-7, -15], [7, -15], [10, -11], [9, 0]], '#ffcf3f'); x.fillStyle = '#e09a1b'; x.fillRect(-9.300, -8, 18.600, 2.600); }
    x.restore();
  }
  return { start, go, cargo, NAMES, get at() { return at; }, get won() { return won; }, get wave() { return wave(); } };
})();
