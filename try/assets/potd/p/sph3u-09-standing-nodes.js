/* sph3u-09-standing-nodes (puzzle of the day) */
/* SPH3U Ch 9: a guitar string vibrates in a standing wave with three loops. The nodes stay still; only the loops between them swing.
   The guitar is the site's (PotdArt.guitar, from assets/guitar.js), drawn the way the guitar strings simulation draws it: the saddle at x = 0, the nut at x = 1
   (one scale length, 0.648 m), the head to the right. The D string (index 2) is the one that vibrates, from the bridge saddle to the nut.
   Numbers: three loops, so nodes at the saddle, the nut and one third and two thirds of the way along.
   Each point moves straight up and down with height 0.12 sin(3π u) cos(360° f t) scale lengths, f = 1 vibration per second of puzzle time (slowed, size exaggerated). */
{
  const HI = 2, F = 1, T = 3, LBL = 0.36;
  const amp = E => E.nar ? 0.125 : 0.115;
  /* the guitar fills the picture: on a phone it is cropped a little at the lower bout and the tip of the head so that it can be larger */
  const gtr = (c, E, o) => PotdArt.guitar(c, E.X(0), E.Y(0), E.k, { lw: E.nar ? 1.4 : 1.8, ...o });
  const shape = (u, t, E) => amp(E) * Math.sin(3 * Math.PI * u) * Math.cos(2 * Math.PI * F * t);
  const str = (E, t) => (u => shape(u, t, E) * E.k);
  Potd.add({
    id: 'sph3u-09-standing-nodes', course: 'SPH3U', ch: 9, diff: 2, title: 'Nodes on a guitar string',
    q: 'As the string vibrates, what do the nodes do?', lede: 'A guitar string vibrates in a standing wave with three loops. The rings mark its nodes.',
    picks: [{ a: 'S', label: 'Slide along' }, { a: 'B', label: 'Bob up and down' }, { a: 'N', label: 'Stay still' }], right: 'N',
    ok: 'Right! The nodes stay still.', no: 'Not quite. The nodes stay still.',
    mis: 'A standing wave doesn’t travel along the string.', why: 'Waves going each way along the string add up to zero at the nodes all the time, so only the loops between them swing.',
    aria: 'A guitar lies flat. One string is bent into a standing wave of three loops, frozen at the moment it is bent most. Rings marked Node sit at the two points between the loops.',
    view: { x: [-0.345, 1.315], y: [-0.5, 0.58], nar: { x: [-0.11, 1.265], y: [-0.5, 0.635] } }, T, rate: 0.5, note: 'Vibration exaggerated',
    still(c, E) { E.K.lab(c, E); gtr(c, E, { skip: HI }); },
    frame(c, E, S) {
      const K = E.K, { X, Y, nar } = E, t = S.t, going = S.st !== 'ask', G = gtr(null, E);
      /* faint copies of the string at each eighth of a vibration it has passed through */
      if (going) for (let s = 0.125; s <= Math.min(t, 1) + 1e-9; s += 0.125) { c.globalAlpha = 0.35; K.line(c, Array.from({ length: 121 }, (_, j) => { const u = j / 120, [px, py] = G.at(HI, u); return [px, py - shape(u, s, E) * E.k]; }), '#ffd60a', 1.6); c.globalAlpha = 1; }
      /* the vibrating string itself: one of the six, clear yellow, from its bridge pin over the saddle and the nut to its tuning post */
      G.string(c, HI, '#ffd60a', nar ? 2.4 : 2.8, str(E, t));
      /* an antinode's dot moves; the node rings never do */
      { const [px, py] = G.at(HI, 0.5); K.disc(c, px, py - shape(0.5, t, E) * E.k, nar ? 4.5 : 5.5, '#22b8f0', K.INK, 1.4); }
      const R = nar ? 6 : 7.5;
      for (const [j, u] of [0, 1 / 3, 2 / 3, 1].entries()) { const [px, py] = G.at(HI, u); K.disc(c, px, py, R, null, K.INK, 4.4); K.disc(c, px, py, R, null, '#fff', 2.2);
        if (j === 1 || j === 2) { K.line(c, [[px, py - R - 2], [px, Y(LBL) + 10]], 'rgba(255,255,255,.55)', 1.3, [3, 4]); K.txt(c, E, 'Node', px, Y(LBL), { a: 'center' }); } }
    },
  });
}
