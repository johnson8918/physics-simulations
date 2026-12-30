/* Puzzle of the day: the shared art library. Load after people.js and potd-engine.js (build2.py inlines it right after the engine).
   Every object is drawn the way the site's demo simulations draw it: flat fills, a darker band and a light strip for shading, a thin light
   outline on dark backgrounds (or a dark INK outline on glass and ice), no 3D ball shading. Pieces copied from the demos say where they came from.

   All coordinates are canvas pixels. Every function takes the 2D context c first. Common options in o:
     o.a    alpha (0 to 1);  o.dir  1 faces right (default), -1 faces left;  o.col  the main colour.

   VEHICLES (side view; x = middle, y = the road line under the wheels, L = length in px)
     car(c, x, y, L, o)        o.kind 'sport' (motion-graphs demo, default) | 'sedan' | 'hatch'; o.col body; o.roll wheel turn (rad); o.brake, o.reverse lamps; o.wing (sport spoiler, default true)
     pickup(c, x, y, L, o)     pickup truck in the same style; o.col; o.roll. Returns { bed: [x0, x1, y] } (the bed floor in px)
     truck(c, x, y, L, o)      box lorry, cab at the front; o.col cab, o.box trailer colour; o.roll
     van(c, x, y, L, o)        a van; o.ambulance = true for the ambulance (white, red stripe and cross, light bar, o.lit 0 to 1)
     bus(c, x, y, L, o)        city bus (ball-on-a-bus demo shell); o.cut = true leaves the windows clear so a puzzle can draw inside; o.col
     rearCar(c, x, y, w, o)    a car seen from behind (banked-curve demo look), w = its width; o.ang tilt (rad, + turns it anticlockwise); o.boxes
     topCar(c, x, y, L, ang, o) a car seen from above, heading ang (canvas radians, 0 = right); o.col; o.open (0 to 1, a door swung open)
     coach(c, x, y, L, o)      passenger train coach (frames-of-reference demo); x = left end; o.nose (streamlined front at the right), o.cut (clear windows), o.col body, o.stripe
     loco(c, x, y, L, o)       diesel locomotive; wagon(c, x, y, L, o) open freight wagon, o.label (text on its side), o.col
     wheel(c, x, y, r, ang)    the demos' rubber tyre on a spoked rim (carts.js)
   PLANES, SPACE
     plane(c, x, y, L, o)      small high-wing plane (terminal-speed demo), x, y = middle of the fuselage; o.spin (propeller angle), o.dir
     jet(c, x, y, L, o)        airliner (things.js), x, y = middle;  planeTop(c, x, y, L, ang, o) seen from above (flight-in-wind demo), heading ang, o.jet, o.spin
     satellite(c, x, y, ang, s), ship(c, x, y, L, H, flame, t)   (things.js)
     earth(c, x, y, r, o)      the site's detailed Earth (earth-graphic/earth.js, the Scenery.Globe look from real coastlines): whole planet, middle (x, y), radius r.
                               o.lat, o.lon the place at the middle (default 22, -82, the Americas), o.spin (deg, + clockwise), o.air false, o.clouds false
     earthHorizon(c, cx, cy, R, o)  the top of a big Earth whose centre (cx, cy) lies below the picture, radius R; only what is in the picture is painted.
                               o.top [lat, lon] the place on the skyline at the top middle (default [36, -80], the Carolinas), o.head (deg, the way you look, default 0 north),
                               o.box [x0, y0, x1, y1] (default the whole canvas), o.air, o.clouds
     boatTop(c, x, y, L, ang, o)  small boat seen from above (crossing-a-river demo), heading ang; o.pale
   PEOPLE
     skydiver(c, x, y, s, o)   terminal-speed demo's skydiver; s = 1 is about 100 px long falling. o.pose 'fall' | 'hang' | 'door' (or o.open 0 to 1 blends fall to hang),
                               o.tilt (rad), o.chute 0 to 1 draws the canopy (0 bundle, 1 full), o.m mass in kg (pack size)
     canopy(c, x, y, s, open)  the parachute alone, x, y = the harness
     pusher(c, o)              a person pushing or pulling, side view (third-law.html's skater rig: the trunk leans about the hip, elbows and knees bend by IK, so limbs
                               never stretch; People.limb, head and grip). o.x the hip's px, o.y the floor row, o.k px per metre, o.h height in m (1.7), o.dir, o.lean (deg,
                               + forward, - back), o.drop (m the hip sinks: bent knees), o.strain 0 to 1 (flat mouth, head down a little), o.feet [near, far] each { x: the ankle's
                               px with the foot flat, tilt: rad, > 0 heel up on the toes (a braced back foot), < 0 toes up on the heel (a dug-in front foot) },
                               o.hands [near, far] each null (arm hangs) or { at: [px, py], kind: 'flat' (palm flat on a face at x = at[0], wrist at at[1], fingers up; top: the face's
                               top row, and fingers that reach it curl over the edge) |
                               'grip' (fingers closed round a rope or handle at at, People.grip) | 'ball' (a round hand at at, as People.stand's), turn (rope angle), w (rope px),
                               elbow (1 or -1) }. Hands out of reach move the body
                               toward them (o.follow false: the arm stretches out instead), feet out of reach lower the hip. o.look { top, pants, shoe, hair, long, neck, mood, head }.
                               Needs people.js. Returns { hip, sh, head, hands (wrist px), m }
   LAB MECHANICS (carts.js and the friction, ramp and spring demos)
     cart(c, cx, y, w, o)      lab dynamics cart on surface y; o.h deck height, o.roll (px travelled), o.col body colour (default the demo's orange). Returns { hook, back, deck }
     books(c, cx, y, w, h, n), hanger(c, cx, y, len, w, h, n), table(c, x0, x1, ty, tb, floor, legs, lw, ap), gclamp(c, ex, ty, tb, px, py, k), pulley(c, x, y, r, ang),
     hand(c, hx, hy, r), tube(c, pts, d, w), coaster(c, back, front, s, o)   exactly as carts.js
     crate(c, x, y, s, o)      wooden crate (friction-up-close demo), x = middle, y = bottom, s = size; o.label ('2.0 kg'), o.sole 'wood' | 'rub' | 'ice' | null, o.plate (rope plate at height y)
     block(c, x, y, w, h, o)   painted lab mass block, x = middle, y = bottom; o.col, o.label, o.hook (eye on top), o.ang (tilt about the bottom middle)
     book(c, mid, y, s, k, i, o) one hardcover book, y = top, s = width scale, k = thickness, i = which cover
     ramp(c, top, bot, o)      wooden (or ice) wedge, top = [x, y], bot = [x, y]; o.kind 'wood' | 'ice' | 'plain', o.base (row of the floor)
     spring(c, x0, y0, x1, y1, o) coiled spring between two points (mass-on-a-spring demo); o.r coil radius, o.w wire, o.n turns
     stand(c, px, y, floor, h, k), airTrack(c, a, b, y, k)   (spring bench pieces)
     springScale(c, x0, y0, x1, y1, o) a spring scale, ring at (x0, y0), hook at (x1, y1); o.v pointer 0 to 1
     elevator(c, x, y, w, h, o) an elevator car, x = middle, y = its floor; o.floor (number shown), o.rails (guide rails to the picture's edges), o.H canvas height
     sled(c, x, y, L, o)       wooden sled on steel runners, x = middle, y = the snow or ice; o.dir. Returns the eye where a rope ties on
   ICE AND HOCKEY
     ice(c, x0, x1, y, h, o)   a sheet of rink ice seen from the side, top at y, h deep; o.boards (boards behind, o.bh tall)
     rinkTop(c, x, y, w, h, o) a rink seen from above; o.lines (blue and red lines, default true)
     puck(c, x, y, r, o)       hockey puck sitting on (x, y) seen from the side; o.top = true for the view from above (x, y = middle)
     stick(c, x, y, L, ang, o) hockey stick, blade on the ice at (x, y), shaft up at angle ang (rad from level); o.dir (way the blade points)
   TRACK
     track(c, cx, cy, S, R, o) running track, a stadium shape: straights S px long, inner radius R, squashed by o.sq (0.45 default) for the view from the stands;
                               o.lanes (4), o.lw lane width px. Returns { at(u, lane) } -> [x, y], u from 0 to 1 anticlockwise from the start line (front straight, middle)
   THERMAL
     beaker(c, x, y, w, h, o)  glass beaker, x = middle, y = bottom; o.fill 0 to 1, o.liquid colour, o.marks (default true), o.spout
     thermometer(c, x, y, h, o) x, y = middle of the bulb, h tall; o.v 0 to 1 how far the red goes
     hotplate(c, cx, y, w, o)  hot plate, y = its top; o.glow 0 to 1, o.dial 0 to 1, o.word (readout). Returns its bottom row
     burner(c, x, y, s, o)     Bunsen burner standing on y; o.flame 0 to 1;  tripod(c, cx, y, w, h) a tripod and gauze, y = the floor, top at y - h
     mug(c, x, y, h, o)        ceramic mug, x = middle, y = bottom; o.col, o.drink colour, o.steam (time, adds steam), o.side (handle side, 1 right)
     bathtub(c, x, y, w, o)    claw-foot tub standing on the floor row y, w wide; o.col outside colour, o.water colour, o.steam (time)
     iceCube(c, x, y, s, o)    ice cube (heating-curve demo), middle (x, y); o.melt 0 to 1 rounds it, o.ang
     particle(c, x, y, r, o)   a particle as in the heating-curve demo; o.col or o.T (colour from temperature). heat(T) gives that colour
     steam(c, x, y, w, t)      rising steam wisps over (x, y)
   MAGNETISM
     magnet(c, x, y, w, h, o)  bar magnet, middle (x, y); o.left 'N' or 'S' (pole on the left, default 'S'), o.ang
     nail(c, x0, y0, x1, y1, o) steel nail, head at (x0, y0), point at (x1, y1); o.w thickness
     can(c, x, y, w, h, o)     drink can, x = middle, y = bottom; o.kind 'plain' (bare aluminum, default) | 'soda' (red label), o.ang (tilt about the middle), o.col label colour
   PROJECTILES
     dart(c, x, y, L, ang, o)  dart, middle at (x, y), pointing ang; o.col flights
     dartGun(c, x, y, L, ang, o) launcher tube on a tripod, pivot at (x, y), muzzle L along ang; o.floor row of the floor (legs reach it)
   WAVES
     rope(c, f, a, b)          rope from px a to b, f(px) its height (things.js, red tape every 44 px); wall(c, w, t, b, W, y, bolt), pole(c, px, t, b, w, y) (things.js)
     sonometer(c, a, b, y, base, pad) (things.js)
   OPTICS
     laser(c, x, y, L, ang, o) laser box whose aperture is at (x, y), beam going along ang; o.col (beam colour)
   GUITAR (assets/guitar.js, the guitar strings page: same outline, binding, grain, rosette, bridge and pins, frets and inlays, head, pegs and tuners)
     guitar(c, x, y, S, o)     acoustic guitar seen from the front, lying along x: the saddle at (x, y), the nut S px to the right, the head beyond it (o.dir -1 mirrors).
                               Real proportions (0.648 m scale, 0.38 m body): about 1.6 S long and 0.6 S tall. String 0 (low E) is at the top, 5 (high E) at the bottom.
                               o.pal 'calm' (the simulation's quiet colours with a thin pale edge, default) | 'warm' (the game's wood); o.lw outline width; o.detail (1 default);
                               o.skip a string index (or array) left out, so the puzzle can draw it itself; o.strings false for none; o.pegs false, o.skipPeg (index) for none or one;
                               o.turn(i) how far peg i is turned (rad), o.tone(i) a colour for its button. c may be null: nothing is drawn, only the geometry comes back.
                               Returns G: G.at(i, u) -> [px, py] on string i at the share u from the saddle (0) to the nut (1), G.pin(i), G.post(i), G.nut (px of the nut),
                               G.half(u) half the width of the strings' band, G.peg(c, i, turn, tone) draws one peg (for a peg that turns), G.string(c, i, col, thick, wave) draws
                               string i from pin to post, wave(u) px it is pushed up between saddle and nut.

   SOUND, LIGHT, GENERATOR
     speaker(c, x, y, w, o)    bookshelf loudspeaker: woofer (steel rim, rubber surround, cone with a ring, dust cap) and tweeter. o.view 'front' (x = middle, y = floor, o.h tall) |
                               'above' (floor plans: x = front edge of the base, y = middle, w across, o.d depth, o.h height; the top and the front face show, heights lean back by half) |
                               'side' (the sound waves demo's speaker, x = rim, y = middle, w = rim height). o.col cabinet ('#a9744a' wood), o.dir, o.push (-1 to 1). Returns { cone }
     lamp(c, x, y, s, ang, o)  the photoelectric puzzles' lab lamp head, pivot at (x, y), pointing ang; o.floor adds a pole and base; o.col lens, o.on 0 to 1;
                               o.view 'above' (x = front edge of its base, y = middle, s across, o.dir); o.glow 0 to 1 a soft halo in front of a lit lens (side view). Returns the lens middle
     mast(c, x, top, foot, w, o) a steel lattice mast on a concrete footing (for a lamp or detector standing on the ground), middle x, from row top down to the ground at foot;
                               w its width at the foot (0.55 w at the top). o.ground(px) the ground's row at px (a curved horizon: the footing's underside follows it into the ground),
                               o.col steel, o.beacon (a small red light on top). Returns { x, top, pad (the footing's top row), half(py) (half its width at row py) }; c null draws nothing
     sensor(c, x, y, r, o)     a light sensor head: round lens (middle (x, y), r tall) in a steel hood on a dark housing behind it (2.85 r long), facing o.dir (1 right, -1 left); o.col the lit lens colour,
                               o.lit 0 to 1, o.led true (green status light on top), o.arm px of bracket from the housing's back (to a mast). Returns { back } (px of the housing's back)
     generator(c, cx, cy, a, o) coil.js (AC generator and AC motor page): coil between magnet blocks, slip rings (o.rings 'split'), brushes, depth sorted; o.phi coil angle, o.nar,
                               o.I and o.run (+ charges on the coil), o.crank, o.lead(c, 'L' | 'R', end, otherEnd) draws each outside wire at its depth. Returns { bl, br, P }
   SCENERY
     cliff(c, o)               a rock cliff (Mount Li's rock from muon-game.js: lit and shaded planes, facets, layers, cracks, grassy ledges with firs, loose stones),
                               with the projectile page's grass brow on top. o.x the top corner of the face (exact: launch points and wall planes stay put), o.top its row,
                               o.foot the row where the face meets the water or ground, o.dir 1 face looks right (rock to the left, default) | -1, o.to the x the rock runs
                               back to (past the picture's edge). o.ground 'water' (stones on the waterline, rock dimmed below it down to o.bottom) | 'grass' (default: a grassy
                               skirt with stones running out onto the ground) | 'none'; o.jag how far the face steps back into the rock (px); o.ledges (count); o.grass false
                               leaves the top bare; o.m detail scale (default from the height); o.seed. Returns { face (points, top to bottom), ledges [[a, b, y]], m }
   Helpers also exported: TAU, INK, EDGE, shade(hex, k) (k > 0 lighter, < 0 darker), path, seg, poly, disc, rbox (rounded box) */
window.PotdArt = (() => {
  /* BEGIN shared Earth */
  /* the site's shared Earth, copied from earth-graphic/earth.js by earth-graphic/tools/sync-art.py (do not edit here) */
  const EarthKit = (() => {
  const TAU = Math.PI * 2, D = Math.PI / 180;
  const C = { sea: '#2f79d3', shelf: '#4a97e6', shelf2: '#6fb3f0', land: '#67c06b', wood: '#3f9d58', lush: '#2f8a4c', open: '#8bd486', dry: '#e6c983', ice: '#f4f8fd', iceEdge: '#b7cadc', coast: '#1f5c49', lake: '#4a97e6', rim: '#e4f0ff' };
  const GEO = {"land":"13s -3c 6 -n 7 1 8 -7 b -15 o -d 9 -m a 1 2 -b n -p 4 -r -6 -r -h -m -e -13 -4 -3 -g -1 -h -8 2 -5 -9 a -8 -1 2 4 -d -9 -m 4 -g c -1 8 -7 8 3 2 -b -2 3 8 -4 6 -4 -9 -8 -1 a g -1 a -5 -a -g -d -f n -u b -1h -8 -r -h -x 0 -i -a -g 0 -f 8 0 7 7 3 0 f -p 1j 5 -4 -3 9 3 -1 5 -5 -8 j 6 p 2 -6 p i 17 b e f -1 b 7 6 6 -b 3 6 -3 7 c -2 -4 1 1 8 6 1 -2 3 5 0 2 9 3 -4 2 6 e 0 7 -7 -1 -6 5 5 a -3 3 3 -5 4 c k l 3 -7 9 u -a 9 4 -2 -4 4 -2 5 4 4 -4 -5 -8 -6 -1 -4 -g 19 -s 8 3 5 9 9 1j 4 3 3 -b;167 -17 5 -1 -2 -a -h -9 -l 6 e 2 3 5 1 -5 8 1 7 5 -1 7;zd -2c -t -h -5 -3 -3 4 g e i 3;14b -bc c -4 j 4 2 -e -4 -a -5 2 -6 -6 -8 0 -e t;1c5 -9p a -3 4 -g 9 -4 -1 7 6 -b c -4 c 3 -6 -f -9 -1 -a -j -7 -4 -4 4 3 b -e 8 8 5 3 a -3 7 3 0 -j q;1c3 -bh c 3 0 -7 -h -g 5 -6 -b 2 -7 -6 -5 -g -e -7 -r 4 2 3 -4 1 k i p b h o 3 -3;z0 2l 6 -k -4 -a -5 a -3 -h -2 5 -b 3 1 a -7 4 -1 -4 -8 4 -4 -8 1 a b 7 4 -6 h 9 0 8 4 -3;xn 56 c -1 2 -e -b -i 4 -b k -4 1 -b -d c 0 -7 -8 7 -c -1 4 9 -4 2 -2 -4 -3 4 -3 e 6 -2 2 o;113 -7 6 -1 1 -f 9 -a s i 1u -n d -a 0 -6 g -6 4 -7 -8 -2 3 -6 d -f 6 0 7 -a a -2 -2 -3 -t 4 -i k -b 5 -c 2 3 -5 -f -4 9 -5 -7 -5 -g 1 -a d -c -4 -1 b 4 0 -6 3 -2 c -18 j -1 7 -9 -a -2 8 -8 5 h 2 2 5 -g -1 -4 7 -9 1 3 6 g 4;yp a -b -7 -10 0 -1 -8 6 -9 9 6 i 0 -k -b f -p -d -3 -5 f -2 5 -6 -2 1 -r -7 -1 -3 4 1 i -6 0 -1 8 f 11 8 3 s -5 d 7;tu -1o d -8 h -1 6 5 g -5 2 -6 g -3 2 -a -j 4 -1q a 0 4 -c 2 8 9 a 0;qt 1g b 0 t -u 6 1 j -h -4 -4 b 1 -2 -9 9 -5 3 -f 9 1 5 -6 -3 -r -b 3 -1 -4 -u r -o 10 -6 f -u s -4 9 9 -3;wg 1v 4 3 5 -6 -2 -5 5 2 0 -4 d -3 -a -4 3 -6 -9 0 1 -7 -7 -1 a -d -3 -3 c -a -b 1 -3 -j -d -a 3 -6 -6 -c -d -6 -2 8 -8 0 -7 5 -b -6 -2 6 -e -1 -3 h -9 9 -1 f 6 9 g -6 3 e f 4 a e e 4 e k;iu l6 -1s -9 -t -8 -f -b -r 0 -5 4 n 7 -5 1 9 4 -7 1 v 8 2g b d -3;fd kd b -1 -a -6 -1 -7 n -c -u 0 -c 2 3 2 5 0 -8 4 -j 2 1 4 b 2 2 4 -3 1 7 4 f 2;13o f4 5 -e -1 -a f -x -6 6 -a -1 -5 -f a -d -2 -4 -1 6 -7 1 -5 -8 1 1h -5 b 1 b 9 5 -4 4;13y c9 9 -2 7 4 -2 -6 6 -3 -i -5 -8 -9 -r 6 5 -8 -9 -4 -2 c 5 7 a 0 3 l c -7;138 bi 8 -k -a -c -4 -k 3 -5 -a -8 -1 8 -9 -b -2 5 -5 -5 -b 0 -3 5 -3 -4 4 -4 -c -8 -6 5 3 6 -3 0 -s -3 -1 -4 -d 1 1 4 j b u 1 a i 4 1 -4 -4 4 -3 a 4 f h 6 n 7 -3 -2 6;10g 9c 5 0 3 -7 -6 -f -7 -4 0 7 -1 -5 -4 1 2 9 2 6 -4 4 2 -5 -6 -1 -2 8 e 5;xm 6a -1 -7 -8 i f g 3 -3 -5 -i;ut 5k -4 -c -a -6 -8 3 0 8 k 9;m8 2q 7 -4 c -l -3 -9 -d -4 -6 m 4 e 3 -1 -3 2;ds -3g 9 -u -3 -5 -5 4 1 -d -q -28 -l -7 -b 5 -3 7 -4 o b k -2 c -2 d 5 c j 3 a b 6 1 -1 9 9 5 4 c;-j8 -en 6 1 1 -6 v -h -1d 4 -6 4 4 5 3 -7 c -1 -b 5 7 5 -a 2 0 5 9 2;-mr 6g l -3 1k -q -j -3 -g -1 5 8 -9 1 -6 8 -v 6 -1 5 -u -8 h b;4c am -5 -f -o 9 0 6 t 1;-zc e3 h -4 l -g -5 -3 -c 4 3 4 -7 -3 -4 5 -k 7 4 5 -8 2 4 1;-jz 5h k 0 f -a -3 -5 -n 1 -4 -7 -6 6 -j -1 -5 3 k 2 -3 9 -7 2 5 2;-ds -2 c -1 -4 -b -8 -3 -9 -1 -2 6 0 9 5 2;-v g9 -a -9 n -1 -f -b 6 -1 -b -2 m -5 4 -9 b -6 2 -5 -7 1 9 -4 -2 -4 h -4 -e -a a -3 -b -4 -x -1 -q -6 e b b 0 7 6 -9 -4 -j 4 c 8 -1 3 -6 -1 4 4 g 1 -1 8 -8 4 6 5 -k -2 4 c -6 -1 1 3 -6 -9 5 f -9 -1 b j j 0;-20 fb b 1 6 -7 -9 -5 4 -b -3 -6 -z -8 3 2 -6 -1 5 3 -8 2 e 7 -9 -2 a 6 -c 2 5 4 -5 4 g 1 4 4 -7 0 5 5 e 1;-1e0 j6 1a -d 5 -3 0 -8 8 -4 3 2 -7 7 8 1 j -3 k -9 -g -2 3 -3 -h 2 6 -6 -9 -3 7 -4 -9 -1 -l 5 -7 7 -n 0 -6 5 5 4 -6 0 -6 -2 3 -6 -3 -4 -g -6 -i 5 -5 0 7 -3 -q -1 f 2 m -5 3 -8 b -8 -5 -5 -l 5 -15 -d -p -f -c 6 -t -7 1 6 -e -6 -c 1 -i -j c -3 -4 -9 5 -7 -7 0 4 3 -9 -4 -4 -6 4 -7 -k -6 -1 -b -f -1 -4 -c -d -8 -d 18 5 d 9 6 -1 5 f 2 12 p g 4 5 e c 2 -a 2 -b -1 -2 -a -t -9 2 3 -6 0 5 9 -w -2 -s -j -1 -3 a -3 -13 -3 a 3 -q 6 -a -5 -1p 0 -21 -17 f -4 -1 -8 a 5 -4 -7 c 4 0 -5 2 8 a 0 h -a -5 -2 6 -9 -a -e -3 -n -1f -1e -j -8 -e 6 -k -g -1 -8 -l -b -2 -6 9 -5 b -g -1 -i -s -a -2 9 5 7 -6 9 8 2 -4 8 -j 3 9 6 -4 1 2 7 -a 5 -w -d 6 7 -5 2 a 9 -5 5 -s -i -b 0 -2 -8 d -3 1 -9 h 6 j -4 -3 -6 -m -6 -a -d b -6 6 -g a -9 -j 1 7 1 c -b -h -6 j -4 -6 -4 5 0 -5 -4 1 -8 -8 -3 -7 -d -5 1 3 -5 -7 -2 4 -1 0 -6 -h -9 -e -f -i -2 -4 -5 -8 8 1 -9 -w -8 0 -b -7 6 2 6 -d 4 -j -9 -b -k w -10 7 -s -5 -d -o -8 0 -6 -4 3 3 -6 -7 4 4 -6 -b -8 -3 0 2 f -e 5 1 3 -5 0 -6 d -h 5 1 7 -a 0 -7 -15 5 0 6 -l b -3 h -g 3 -o 7 -f -7 -1 -m g -c 10 -i h 6 z -b w -1 h -9 8 0 -7 -6 1 -8 -b -1 4 -6 -2 0 6 -5 -5 4 g -5 h -2 -4 -4 5 5 1 -h d -4 g -4 5 -5 -3 -4 a -4 -i -2 7 -4 -7 -1 5 -2 -6 -2 4 -3 -5 -1 5 -6 -5 -1 8 -2 -7 -8 -3 -2 -b -f -5 -u -r 0 -5 -k -9 -5 -1i -8 -7 4 -4 -a -1 -9 -a -9 8 -v 20 -8 11 -1 h 5 3 -5 -1 2 5 -6 1 -2 -b -d -4 -h f c 3 3 5 -8 -3 -9 3 -4 5 4 3 -b -1 -d i -1e -5 -10 6 -b e -j -6 -x e -e n -6 -2 -5 5 -2 -5 -8 0 2 -4 -5 -2 b -h e -a -1 -7 7 -c 2 c 5 -1 -2 -f 8 -4 l 2 m m 3 -j l -a a -d -d -i -7 -1 0 -d -n -b -4 -8 -p -6 -4 -8 -9 -5 -21 -q -8 7 -9 15 -f o -f c -8 r -a 6 -n 11 -6 1 4 f -8 -i -g m 1 -b v -1d -1 -a c -a 6 -w b -7 c -u 1 4 d -9 l -m -8 -9 7 1 b -b 7 -1 1m g 5 -2 -3 -d 4 -1 -5 -1 -1 -9 -s -1d -26 -20 -a -k -4 -e 7 -9 -2 -f 4 -f 9 -6 -1 -1d -7 -9 -1f -x 8 -q 0 -i -r -f -3 -q -p -v -m -i -l -9 -w 0 -p -8 -c 7 -3 -2 -7 f 5 3 -1 8 -t 18 -8 1c -r 19 0 m 7 o c d 1 c -8 j 4 6 -b n 8 2 -8 1 -10 1g 6 2 0 8 7 -2 -7 4 7 p -3 a -7 0 -7 8 0 -3 -c 1 -2 -3 -1 3 0 -3 -7 -1 -6 d -i a -o -4 -x -e -c 6 -b -1 -w -9 -1e u -c p -h d 3 4 -4 2 4 2 -9 -2 -8 7 3 1 -2 8 d 1 -b -1 -a e 9 9 6 m -5 f 3 8 -7 9 -2 -2 2 a a k a 8 5 g 8 4 6 c f 4 d b a w n e a i 6 1 7 -7 r -1 w e 1u 4 i 5 7 -7 7 2 -6 -7 6 -9 -a -b 2 -5 k -8 t -5 5 -a x -b a 5 1 e f 8 10 -f 13 -7 k 8 8 0 2 -5 i 1 l y -2 h 4 5 -f 0 -j -8 -f 8 -g -6 -7 5 -f 0 8 3 -a 0 -1 a -9 3 2 4 7 -2 -4 2 1 9 -8 -1 1 5 6 4 m 0 8 4 -6 4 l -1 l 9 g 1 e -8 k -4 j 1 f 9 -4 9 -1c o b 2 8 7 -7 5 e 7 -16 -c 2 4 -2 -8 g -3 -2 -3 -p -7 -4 2 0 5 -a 3 b 7 -i 2 -3 3 b 0 -8 6 1 -5 -b -1 -c -9 -1 -8 -6 1 -4 -f -a -a f -f -f 0 -d -9 6 5 -h 4 -d -2 5 -6 -6 1 3 -3 -e 5 7 -d -7 -3 e -6 0 -6 -a 2 5 -4 -8 1 5 -b -5 3 -3 -3 -d e 7 4 e -1 -l 2 -3 5 3 1 -i e 3 e -10 h -f i -7 -4 0 7 -6 2 -9 -3 1 -d c -6 9 -d h -4 -3 -4 q -d -2 -4 -e 7 -4 -7 7 -8 -c -a -3 0 5 8 -5 c -19 o -a g -e 4 -r -d -l 5 -7 -4 0 -c -q -c -a -d 5 -7 -n -k -n -1 -c -7 -d d -l -3 3 e -5 3 4 4 -7 -3 8 m -5 m f 6 1p -4 5 l 6 -5 -7 d -8 5 -2 4 5 0 -q 6 -4 8 x 1 -4 a m -2 -2 2 e 6 2 6 o 5 -7 2 8 -1 -3 3 f f h 0 4 4 9 -3 1 5 c -3 -b 7 3 3 -4 8 -5 2 1 a a 1 -1 4 -8 -3 3 3 k 6 -3 -b 6 -2 -d -9 3 -a f -5 g 4 g -7 -8 4 17 7 d -4 h c -5 -6 6 -1 -2 h 7 a 8 1 c -7 7 3 1 b -7 0 -3 8 1v 7 -h 8 -1j -9 -g 8 2 a -4 c 3 4 12 h 0 6 -7 4 -m 0 -a -6 -2 -5 3 -3 -7 -6 -y -e -1 -i h -9 -a -4 5 0 -2 -3 -l -5 7 -1 -6 -i -5 -6 -e -1 -2 -6 -d 0 -4 9 4 3 -n w -4 -8 -7 1 -k -b -j 6 0 4 8 0 -5 1 5 5 -c -4 1 5 h 8 -i -8 5 4 -6 4 6 2 -6 -1 -1 5 q 1 -p 0 -2 7 i 0 -f 3 p 4 -a 1 9 4 a -2 -4 3 4 4 m -1 5 6 -h -4 x h -8 -1 7 8 c 2 -9 -1 1 5 m 5 -9 1 b 1 -8 4 r 6 -a 1 i a e 3 0 -4 6 6 -2 -6 7 1 -2 4 e -1 -7 4 e 2 6 -4 f a a -2 -8 -7 h 9 -1 -6 4 1 6 6 8 -1 -5 -3 4 0 -1 -4 6 6 l -5 -l -2 9 -4 n 2 a -3 -6 -2 b -1 -3 -3 q 1 14 -a c -5 2 -9 -p -7 -1w b s -c -3 -6 6 -9 p -7 5 3 -e 7 3 4 t -6 7 2 -7 8 o 9 j -5 3 9 -6 4 4 a -9 4 q -2 8 -6 -i -5 g -6 c 2 2 6 9 3 10 5 e 6 7 0 -c -7 1m 7 3 -2 -3 -3 6 -1 c 6 -7 6 8 3 w -4 16 -c 8 7 -n 6 4 c -6 3 g 6 d d j -1 d -2 -9 -c 8 -5 -1 -k a -5 -m -f 2 -3 -q 1 v -5 r f -2 a j 2 7 -5 0 -7 h -2 -d 2 4 5 -3 6 -13 3 -2 6 7 8 -c 9 j 7 -2 6 a -5 -5 -9 u -5 8 1 -v 9 m 0 -8 2 8 3 1d -7 -9 -b 7 4 -2 -8 4 -1 6 5 -5 5 4 6 -s 8 -2 b 1r 3 -b -4 9 -4 -7 4 g 3 -g 5 c 1 -e 3 d 1 4 2 -5 2 2e 9 v 2 9 -5 -8 7 s 0 -7 1 1 4 w 7 j -3 -j -3 w -2 -a -4 1b 2 s -8 -3 -3 -b 2 c -3 -8 -5 -25 -m 1l 9 -b 0 5 3 r -1 5 -5 -3 -6 5 -2 -5 2 7 6 -4 1 i 2 1y -8 d 3 -1 5 b 1 19 -7 -5 -2 7 -2 -9 -2 a -3 -f 1 x -f f b a -5 o 2 j -5 2 5 i -1 -6 5 8 2 -a 1 j 3 -3 3 1j -4 -k -3 p 1 -7 -3 -3 2 -6 -5 l 6 m -1 5 -3 -a -2 z -9 1x 0 6 -5 -3 -4 c -3 4 -6 -4 -4 7 3 -1 5 h 3 1b 0 h -9 9 0 5 3 -9 5 4 5 2c -7;e3 d2 -w -d -8 -b 8 -a 2 3 0 -c r -o -9 -2 -6 -c 1 -a l -b t 0 -3 o -5 1 3 6 -7 2 2 a 9 -4 8 4 -9 a -8 -1 -1 -8 -3 g -d 4 -5 a -5 2 d 1 -6 4 4 5 i -1 -4 3 4 b -k 4;-4b ie 9 2 -5 -3 f -6 0 -5 -1f -g -14 4 b 8 -o 3 l 2 -6 1 7 3 -r 0 c 3 -5 1 3 3 a -3 -5 5 g -4 -3 -3 6 -4 9 8 7 -3 7 4 6 -5 -1 5 n 3;-o2 jq i 0 1 6 -c 4 g 1 -d 6 e 1 -c 3 h 5 n 0 b -8 -9 -5 6 2 -3 -6 b 6 c -6 -1 5 c -2 -a 3 8 2 k -1 7 -4 -9 -5 h 3 -a -3 5 0 -3 -5 c 6 -4 -4 u 0 -e -6 j 3 -c -7 6 1 -1 -4 f 8 f -4 -g -4 q -1 2 -3 -k -2 p -3 -q -3 q -4 0 -5 5 3 -2 -5 f 2 b -4 -9 -2 h -2 -7 -4 g 3 8 -4 -c -3 5 -4 -6 0 0 -3 -8 2 -2 -a -i 9 a 5 -e -3 -c 6 -9 -1 5 -6 -d 3 k -e e -2 -3 -3 c -6 -3 -4 -5 5 5 -9 -4 -3 -12 b t -f -1 -3 -1h c -6 3 6 2 -b 2 -8 8 -e 2 0 -3 -v -1 -3 6 8 5 j -6 -4 4 n 2 -9 7 m b -b b -g 4 2 3 -j -4 9 6 -8 2 3 2 -9 -1 -k a -3 -2 5 -4 -r 1 7 -4 -27 8 -6 6 n -1 -r 5 -1 9 c a 12 3 -h -a 4 -8 c -5;-q7 jy r -g -7 0 3 -1 -9 -4 p -2 -8 -2 a -a 9 a b -4 4 -5 -5 -4 9 -8 8 3 9 c 8 1 -5 b s -2 c -5 -5 -3 6 -2 -d -2 c -9 -1 -5 -j -7 -h 6 c -8 -s 3 8 -4 -e -7 -15 6 18 -8 -g -c -f 2 0 -5 -7 -1 -t 6 u -b -h -3 5 -2 -7 0 1 -4 -7 2 3 -2 -i -h -2 -e 6 -4 0 -4 2 4 9 0 8 -e -4 -4 j 4 1g -h 3 -5 u 0 1 -l 5 -8 c -4 -3 -7 8 2 7 -5 -3 6 4 2 4 -4 5 b -6 h -7 7 j 6 d b -3 d -h a 8 a 3 -1 -2 c -6 0 7 8 -6 8 z -3 9 4 n -d j -1 -2 -a -9 -1 9 -1 3 -6 -7 -5 h 0 0 -6 -6 -3 a 6 3 -5 d 8 4 -4 5 b 5 -1 -4 4 9 5 -3 -3 5 1 9 -9 -6 -1 b -4 -6 -4 9 2 -6 -5 d -1 -6 -4 c -5 -1 -3 -b 1 m -a -3 -7 9 2 3 -1 -4 -4 6 4 i -6 -u -9 1 -4 k 9 9 0 1 -7 8 3 5 -3 2 -8 -5 -1 6 -4 -s -9 -g -a -1s -1 -w -k -d 3 b -3 -1 -4 -17 -n 3 -1 -7 -4 c 4 1h w r 7 d -4 -2 -5 -n -4 k -3 -6 -6 5 0 3 -8 i -6 8 2 9 -6 -x -7 -c -b -6 3 0 7 h 9 3 -4 7 4 -f 0 6 4 -3 2 -d -8 -c 0 1 -4 -a -4 -7 2 -f -8 -8 -f b -6 -f 1 -1 -4 -p -6 0 5 -1 -f -8 -8 -6 5 4 5 -4 -2 5 -e -9 -c 3 8 -8 7 5 8 -7 -2 2 -c -8 3 2 5 -3 -5 a -5 -8 3 8 -b -9 2 c -4 5 -b -4 9 1 -6 -9 1 a -3 -5 -5 -9 1 6 -2 -5 -3 6 -1 -a -2 -5 -7 -t -f -6 -d d -18 -4 -g -6 0 -6 8 -1 7 -9 8 3 4 -5 0 3 a -f c -c -4 -3 6 -e 3 -a -4 0 5 -o -5 a -1 -3 -5 6 -6 -1c a -8 -6 -3 3 -9 -a -7 0 2 -2 -e -a 7 -f -8 -y k -12 f -6 o 5 5 -2 8 9 3 g y 6 2 -6 -9 -e -2 -d -3 4 -1 -l -6 -7 13 1 g -7 -5 -14 i -o u 6 d -4 a -c -1 7 d 9 2 b 12 i 5 -3 -8 -5 3 -9 -5 -9 5 -7 5 3 -4 g h 5 -5 4 3 3 4 -7 c -3 3 -7 j 1 b -5 e 4 -6 1 o 2 -a -3 2 -4 j -7 -8 -8 3 -2 b 2 e -9 1 -d 7 4 8 -6 0 -7 2 5 r -1 2 -5 3 4 q -h 5 -k 8 -9 -l -q -7 -1 i 6 5 -b b 3 -3 -a f k 8 1 q -b 0 -6 3 -1 -3 -8 5 7 0 -3 8 4 y -4 s -l g -2 4 -5 4 -h -3 -g -v -13 -6 0 -4 -1d -i -17 -b -a -q 0 -z -o -5 0 3 -2 -4 -u -w -z e h -7 4 0 -7 -d -o -g -g -k -2 -g 4 -6 8 2 c -3 -i d -a -1 -7 6 -8 -f -g -t -6 -c 2 -1 -l -r 0 1 -c 4 -3 8 3 2 -6 -e 0 7 -3 -9 -6 -4 -e -d -2 -6 -8 7 -a 9 -2 -3 -6 4 -1 -h -a -4 -b -b 0 6 -2 -a -8 4 -5 -5 -1 b -7 -o -5 -5 -b -b 6 5 -2 7 7 -d -6 -5 2 3 5 c 1 -c 1 -4 -6 -5 3 5 3 -9 -1 -3 5 f 2 1 -5 2 6 -7 4 6 -4 -9 -2 -7 3 3 4 -c 6 5 4 8 -6 2 4 -4 -3 -6 6 8 6 -1 6 -5 -4 4 9 -5 0 -1 5 c -2 -3 5 -9 0 5 1 -2 8 -e 1 i d -5 -8 7 4 -2 -8 2 b 8 1 -5 4 7 4 -6 4 5 k 4 -2 -4 5 5 4 -c -3 -5 7 8 j -4 j e m 8 p -3 n d 1f 3 1j -3 d -b b -18 r -t 1o -c i -c 9 3 3 -4 d g h -2 5 -4 -6 -6 4 0 c 6 5 2 e c 4 3 c f f -4 3 1 o -a f 7 0 -4 4 -e 5 -9 -8 4 -7 -9 -2 -2 6 -2 -3 -4 5 -j 4 0 5 -g d 1 -7 -6 4 0 b -k i 2 5 -a -2 -t 8 -z o -g -7 -1x q -l h 3 f -6 b -m p -e 6 1 8 -s p -9 m -7 4 -c 3 4 -j t -x a -n c -9 -6 -6 -l k -3 d -q f 9 0 1 7 -h e -i z -v d -j u 4 -1 -2 5 8 1 -f -1 -7 9 -6 f 2 b -4 d 5 y 8 0 -9 1 3 7 -9 e j -2 -3 -8 6 5 -5 -7 3 -1 5 9 -a d 3 1 -b 2 4 1 -2 5 -5 -4 -5 2 0 9 -d -4 -4 6 -c 1 a 5 -b 0 4 7 7 -3 -5 4 2 4 -b -b 1 b -c 6 d -2 -8 3 2 3 -b -6 -7 4 7 5 -8 2 9 b -5 -4 0 8 -5 -b -5 4 0 9 -b -5 6 6 -k a -1 5 5 -1 -4 2 3 1 -8 2 1 4 -9 0 -6 9 3 -b -8 1 -2 7 -9 -1 a -5 -6 -2 -w c 3 5 5 -2 -4 2 -a -3 -a 4 -r -1 -8 3 2 4 -c -2 -7 2 3 4 -g -2 2 3 -8 -4 3 -1 -4 -2 6 0 -4 -5 -a 1 -n -9 7 6 -8 0 5 9 m 2 -9 3 4 3 -y -c 4 -3 -g -8 7 -4 -1e -r -u -5 -i -7 g a e -1 0 5 s c -1 6 4 1 -3 2 7 7 -e -5 -3 3 4 1 -7 0 -2 -6 -e 7 -h -4 5 4 -8 c 4 4 -6 -7 -f -1 -d 7 i 3 -f 0 -b 8 f 8 3 7 x 4 3 2 -7 6 6 4 -j -4 -x 2 -8 6 8 1 -k 4 10 9 9 0 -4 -4 3 -1 r 1 -e 8 8 -5 e -1 -1u k 6 5 n 1 k d i 3 2 -3 5 2 -7 1 4 2 w 6 9 -3 -4 -2 3k -8 28 -e -7 4 f 6 5 -2 -3 -2 19 9 -z -e e 6 8 -2 m 6 b 5 -3 3 p -c a 8 2 -8 m 4 1v -8 e -6 -b -6 1e 2 l -7 -5 -2 c -7 -4 6 6 -1 -8 9 m 8 -q -4 -4 1 4 3 l 3 h -8 m -4 y 0 5 1 -2 3 c -5 2 3 -e 5 c 1 a -2 -3 -2 7 2 -4 -8 a -5 -a 0 6 -4 -2 3 8 4 -2 7 k 6 -5 4 -7 -2 b 7 -v 7 7 4 -7 2 2 5 i 7;-rs kk s -2 -4 -3 3 -1 -b -4 i -3 0 -9 -h 1 1 -4 -5 -2 -j 9 -l 6 q 1 -4 3 7 0 -h 3 a 0 -4 3 7 1;-nl i5 s -6 2 -7 b 1 5 -3 -8 -3 -k 7 -n -b -4 6 -d -1 9 5 1 e 5 4 4 -4;-q7 ld b -1 -3 -3 m 2 k -4 -l -1 p -7 2e 1 8 -3 -9 -3 a -1 -a 0 2 -3 -h -1 -g 4 -9 -4 -20 2 -f h -m -1 -g 5 a 3;-u3 l5 e -4 d 3 -5 -9 -a -2 -h 2 -11 -7 -i 3 w 6 -q -2 2 3 -5 0 -h -4 -j 2 p 5 -k -1 l 3 -g 1 i 2 -a 1 d 2 z -9 j -1 -c 9 i 3;-vt k6 i 4 e -3 -4 -4 h 7 m -e 5 3 -9 d h 0 b -4 a -c -1 -5 y -a 0 -4 -o 0 4 -5 a 3 2 -5 -r -1 -k 6 -t -8 -10 -2 -6 7 -s 2 -7 7 1k 2 -1v 6 u 6 -t 0 5 2 -d 1 9 8 z 8 6 -3;-x9 kl m 1 l -7 -z -8 -d -5 -4 -7 -b 0 -e -4 -r 9 k i -9 6 1f -2;-fe eb -6 -2 2 -3 -a -e 6 5 7 -1 -6 -4 9 -1 -1 -4 8 4 9 -2 -5 -9 b 2 -8 -8 9 3 -3 -6 6 1 -5 -9 -5 0 0 5 -6 -3 4 6 -4 4 -g -a a 8 -19 0 a 8 -9 1 c 4 -2 4 c g d 6;-8b n8 15 -3 -1q -3 1x 2 z -6 -2b -5 1k -4 u 4 1 -5 -k -8 10 9 2a -2 -1h -9 8 -2 -6 -1 -11 -3 c -8 -l -5 -6 -a m 0 -a -2 m -6 -17 -2 v -9 1 -6 -s -1 c 0 2 -5 8 4 8 -6 -j -3 -9 5 -3 -5 j -2 -2 -4 -h -2 -w 6 7 -4 -r -3 y 2 l -5 -3 -8 -i 4 -5 6 -k -4 i 2 1 -3 -4 -2 v -6 -5 -4 8 1 2 -a -9 0 0 4 -9 -4 -c 7 -q 4 e -4 -r -2 3 -3 -a -2 p 0 -8 -5 j 4 w -4 -16 -d -19 -6 -d 3 1 -4 -u -h -7 2 3 -3 -8 -4 -f -2 6 7 -8 1 4 -1 -8 -3 3 -3 -k -1 6 -2 -3 -2 -c -1 9 -6 -e -2 a -2 0 -4 -8 -6 -8 1 6 -2 -3 -3 -a 0 7 -1 1 -7 -5 -2 -5 -c -8 1 8 -5 -8 -1 -f 2 7 5 -e -1 2 6 -n -4 4 2 -f 6 5 5 -f 4 5 6 -6 -3 -b 9 0 3 d 2 -e -1 2 4 d 2 -8 5 2 -4 -c -6 -6 b e 5 -l -2 -2 5 m 8 -n -7 1 5 a 2 -a 0 -4 5 w 1 -v 1 6 6 d -1 6 3 -m -1 p 4 -2 4 8 1 -8 0 8 8 -16 7 12 -3 -b 6 4 1 -g 1 c 5 -g -1 3 2 -5 6 1 -5 -5 -4 -g 1 8 8 -8 1 9 4 -a 1 4 3 -8 3 -1 5 -a 0 a 4 -o 9 4 1 -3 2 -1c 7 -z -4 -q 4 d 3 -u 4 1c 5 -11 0 -r 8 1x 8 g 9 -r 0 3 4 1g 6 a 8 12 -5 -l 7 16 3 a -7 5 6 y -4 -d 5 8 1 1i -7 5 6 -e 4 16 0 -1c 3 1n 2 m -3 4 5","ice":"-ck -lw g -1 1 -d -2z -7 8 8 v 6 1 9 p 7 10 -3;-jg -j8 g -f 2 -b -a -7 -w -2 -5 4 r 1 -h 1 b 2 -f 3 -h -6 -d 6 v 3 -5 2 s 0 -d 5 g 2 -l 4 -4 9 h 3;4o m7 1a -b -h -2 -u -k -r 9 t 4 -s -1 -4 2 x 4 -k 2 -i -4 -i 8 9 -1 -2 4 -9 -2 -4 7 t 1 -b -3 e -2 6 4 i -8 -1 b;-jb n2 v -1 -l -2 1d 1 4 -3 i 0 -2 -3 -1z -9 13 2 -1b -b -c 2 4 -4 -h -1 e 0 -8 -3 -1j -3 n -5 -14 1 15 -3 -j -3 c -2 -s -3 -7 -6 -y -1 12 -3 0 -4 -p -4 -h 5 -q -4 -x 1 -1 4 -1 -4 -8 1 -1 3 r 4 -c 6 x -4 l 6 -r -4 -3 3 e 3 -6 3 -8 -4 -k 1 8 6 1f 2 -r 0 8 1 -s 8 -1 4 1o -7 -p 7 1p 6 -i 1 i 4 -23 -9 -i 1 6 3 n 3 -1b -5 -c 3 17 3 -1b -3 -1 3 l 2 -14 2 1t 3 -f 2 h 3 1i -6 -t 5 3 2 19 3 g -4 -b 5 19 -3 -2 4 h 0;-pj mj u -9 c 2 4 -8 m -3 -p -6 -5 3 -7 -8 -d 4 6 -4 -12 4 -8 4 s 4 -12 -1 -5 2 c 2 -o 4 q 1 -m 1 8 1 -3 3 k -1 -g 3 m 2 -9 2;-1e0 -ng 6j -8 -1 3 -2d 5 1 6 -2k a 43 -8 1t c -a 7 -s 5 2g 4 -q 4 o 6 -27 b i 5 -14 3 3 8 2b -7 g 4 -5 3 t -4 0 8 -13 3 15 0 -5 5 1f 2 1j a 3v 0 1r 2 6 6 b -2 -6 -9 o 2 5 6 a -3 -b -7 2u -2 o 1 -15 f 13 2 -14 3 1 6 3b -6 l 6 4 -5 1q -7 a 7 9 -2 -1 5 g -6 j 1 -2 -5 2j a c 8 -j r h 3 3 g -8 0 0 4 a -2 0 6 r c 1 5 7 -1 l a 11 9 4 -4 -f -2 -5 -7 -t -5 -6 -9 h 0 -4 -4 -h 1 1 -5 -b 4 0 -6 -a 1 -8 -6 4 -c m 2 -8 -3 i -e -5 -3 9 -1 -5 -3 b -4 -a -4 a -1 -d -3 f -1 -6 -5 d -3 -1 -4 -j 2 c -6 -a -6 b 0 -f -1 1 -5 -b 2 -b -6 a -1 -20 -d -1v 1 f -8 s -2 -j -6 -1w 3 16 -5 -5 -3 -o -1 -z 8 0 -4 t -b 1b 1 -3 -5 -v -1 w -1 d -8 18 3 2a -a -10 -3 c -5 18 2 -m -3 w -9 1j c 1l 3 w -5 1r f g -2 3u c -3k b l e 29 f 25 5 9 a s 5 -g 0 -2 5 1d a 5 7 -e 3 g -1 5 6 i -8 8 2 0 6 i 2 -2 -6 1e 0 6 -4 v 8 1u 7 p -6 e 8 1e -5 9 3 7 -7 e 0 6 7 8 -5 f 3 p -6 1p a 1 b 8 2 7 0 -4 -4 g -6 z -5 c d 1r d 2 3 i -7 8 8 -7 2 l -2 -3 8 y 5 x -6 -8 -1 0 -7 e 3 h -5 2v -3 4 -7 -9 -e -i -4 k -1 -s -r 8 -2 14 h k h n 0 11 i 1g a 24 6 21 -1 x 7 1w -a e 8 m 3 p -a -g -6 1s 4 -d -4 1w a p -7 h 8 y 2 8 -4 b 4 2b -8 9 -2 -6 -8 k 3 b -8 12 0 4 -4 i -1 8 6 g -7 17 -5 o -f 5 7 25 -b -2 -c -i 2 e -3 -2 -3 -v 1 c -5 -k -5 -9 5 6 -b -k 1 -a -8 -f -1 j -6 c -n e 1 h -5 -18 -3 -c 3 -9 -e -k -4 l 0 -2 -a v -7 -n -4 11 1 v -a","lakes":"8a h0 b 6 l -b -j -7 -6 9;-n3 br 6 -4 b 7 n 3 -q -e -h 3;9t -3z -6 1 -4 8 -4 10 1 3 5 -5 6 -11;9n -1 -f -k 6 -1 -8 -2 -2 -6 -2 5 -3 2 -5 -5 2 r e 6 a -7;uj fg -3 -f -b -6 4 -1 -r -e -f -5 -9 2 r a h d b g 7 1;-qs e3 -5 -2 1 c -4 -2 -2 6 -6 -2 -8 8 4 4 -8 1 3 7 a -2 -4 3 5 3 -4 -3 5 1 e -s;-ua hg -n -1 g 0 -15 -h -x 2 p 7 -e 9 r -8 x a;-l2 cd -6 -4 2 -5 -8 -3 -s 0 7 5 l 3;-wq ig 3 1 -7 -6 3 -2 -h 1 -4 -2 5 -2 -h -6 7 8 -f -6 -f 2 7 1 6 5 -3 2 c 1 -12 2 1g 7 8 -1 -d -5 r 3;-nk cq -8 -a 0 4 -6 -5 -1 -n -8 -7 -7 5 -1 b 6 f -7 -1 a c 4 -3 f 5;-ng cx -u 0 -c 7 -j -6 -4 0 0 4 -c -2 w f 4 5 -1 -3 4 1 -1 4 j -2 6 -8 9 0 3 -e;-ng cx 10 -5 b -b -4 -4 -9 5 -7 3 4 -6 -4 -d -7 -3 -5 a -a -3 6 d -f 7 9 2 -3 2;ly d0 -5 -5 -u 4 -e -c 0 -5 -6 8 b a 11 -3 5 3;8k -2e -g p 2 n 3 -o 8 -7 5 -j"};
  const read = s => s.split(';').map(q => { const n = q.split(' ').map(v => parseInt(v, 36)), p = []; let a = 0, b = 0; for (let i = 0; i < n.length; i += 2) p.push([0.1 * (a += n[i]), 0.1 * (b += n[i + 1])]); return p; });
  /* each line of places [lon, lat], cut into steps of at most 1.5° so it bends with the globe */
  const fine = q => { const o = []; for (let i = 0; i < q.length; i++) { const a = q[i], b = q[(i + 1) % q.length], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.5); for (let k = 0; k < n; k++) o.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); } return o; };
  const blob = (lat, lon, a, b, tilt = 0) => { const q = []; for (let i = 0; i < 22; i++) { const u = i / 22 * TAU, r = 1 + 0.13 * Math.sin(3 * u + lat) + 0.08 * Math.sin(5 * u + lon), e = a * r * Math.cos(u), n = b * r * Math.sin(u); q.push([lon + e * Math.cos(tilt * D) - n * Math.sin(tilt * D), lat + n * Math.cos(tilt * D) + e * Math.sin(tilt * D)]); } return q; };
  const belt = (lat, wob, ph = 0) => { const q = []; for (let l = -180; l < 180; l += 2) q.push([l, lat + wob * (Math.sin(l * 5 * D + ph) + 0.5 * Math.sin(l * 9 * D + 1 + ph))]); return q; };
  let G = null; const geo = () => G || (G = (() => {
    const land = read(GEO.land), ice = read(GEO.ice), lakes = read(GEO.lakes);
    /* Antarctica's shore runs right round: close it through the South Pole */
    const ring = q => Math.abs(q[q.length - 1][0] - q[0][0]) > 300 ? [...q, [q[q.length - 1][0], -90], [q[0][0], -90]] : q;
    return { land: land.map(fine), ice: ice.map(ring).map(fine), lakes: lakes.map(fine),
      cap: [fine([[-38, 83], [-22, 82], [-20, 76], [-25, 70], [-37, 66], [-44, 61], [-50, 64], [-52, 70], [-64, 76], [-64, 80]])], /* Greenland's ice */
      floe: [belt(82.5, 1.2, 2)], /* sea ice round the North Pole */
      boreal: [belt(51, 1.8)], tundra: [belt(66, 1.4)],
      dry: [blob(32, -109, 8, 5, 20), blob(24, 8, 24, 6.5), blob(23, 46, 8, 7), blob(40, 92, 17, 5), blob(33, 60, 7, 5), blob(-25, 131, 14, 6), blob(-24, 21, 5, 4), blob(-24, -69, 1.6, 5)],
      lush: [blob(-5, -63, 13, 9), blob(1, 21, 11, 5), blob(12, 104, 7, 9), blob(1, 114, 6, 5), blob(-5, 141, 7, 3), blob(15, -89, 5, 3)],
      open: [blob(38, -92, 9, 5), blob(-13, -50, 7, 5), blob(50, 30, 12, 4), blob(-30, 147, 6, 4), blob(10, 0, 14, 3)] };
  })());
  /* thin streaks of cloud along lines of latitude: [latitude, from, to (degrees of longitude), half width, wave, phase, whiteness], Scenery.Globe's set three times round */
  const MIST = (() => { const m = [[52, -78, -8, 3.4, 4, 0.4, 0.5], [47, -40, 34, 2, 3.4, 1.9, 0.42], [38, 8, 82, 3.6, 4.5, 2.6, 0.5], [31, 26, 74, 1.7, 3, 0.8, 0.42], [27, -80, -28, 2.8, 3.6, 3.4, 0.46], [9, -76, -14, 2.4, 2.6, 1.2, 0.5], [6, 2, 66, 2.2, 2.4, 4.2, 0.46], [2, -58, -20, 1.4, 2, 2.2, 0.4], [-14, -82, -20, 3, 4, 5, 0.46], [-19, 32, 80, 2.8, 3.4, 0.6, 0.48], [-35, -70, 0, 3.8, 4.6, 2, 0.52], [-42, -36, 48, 2.6, 4, 3.8, 0.5], [-54, -20, 74, 3.6, 3.4, 1, 0.5], [68, -40, 60, 2.6, 2, 2.4, 0.4]];
    const o = []; for (const [n, f] of [[0, la => la], [1, la => -0.9 * la + 3], [2, la => 0.85 * la - 4]]) for (const [la, u, v, ...e] of m) o.push([f(la), u - 82 + 120 * n, v - 82 + 120 * n, ...e]); return o; })();

  /* the view: the place at the middle (lat0, lon0) and the turn of the picture. Answers [x, y, z] on a globe of radius 1, x right, y down, z toward us */
  const view = (lat0, lon0, spin) => { const s0 = Math.sin(lat0 * D), c0 = Math.cos(lat0 * D), cs = Math.cos(spin * D), sn = Math.sin(spin * D);
    return ([lon, lat]) => { const a = lat * D, l = (lon - lon0) * D, ca = Math.cos(a), e = ca * Math.sin(l), n = c0 * Math.sin(a) - s0 * ca * Math.cos(l), z = s0 * Math.sin(a) + c0 * ca * Math.cos(l); return [e * cs + n * sn, e * sn - n * cs, z]; }; };
  /* one closed line onto the path: where it goes behind the globe, the path runs the short way round the edge to where it comes back (no land is wider than half the globe) */
  function trace(c, q, P, cx, cy, r) {
    const p = q.map(P), n = p.length; let s = p.findIndex(v => v[2] > 0); if (s < 0) return;
    const at = v => [cx + r * v[0], cy + r * v[1]], cut = (a, b) => { const t = a[2] / (a[2] - b[2]), x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t, m = Math.hypot(x, y) || 1; return [x / m, y / m]; };
    const wrap = d => d - TAU * Math.round(d / TAU);
    let back = null; c.moveTo(...at(p[s]));
    for (let k = 1; k <= n; k++) { const a = p[(s + k - 1) % n], b = p[(s + k) % n];
      if (a[2] > 0 && b[2] > 0) c.lineTo(...at(b));
      else if (a[2] > 0) { const e = cut(a, b), g = Math.atan2(e[1], e[0]); c.lineTo(...at(e)); back = { a0: g, last: g, sweep: 0 }; back.sweep += wrap(Math.atan2(b[1], b[0]) - g); back.last = Math.atan2(b[1], b[0]); }
      else if (b[2] > 0) { const e = cut(b, a), g = Math.atan2(e[1], e[0]); back.sweep = wrap(back.sweep + wrap(g - back.last)); c.arc(cx, cy, r, back.a0, back.a0 + back.sweep, back.sweep < 0); c.lineTo(...at(b)); back = null; }
      else { const g = Math.atan2(b[1], b[0]); back.sweep += wrap(g - back.last); back.last = g; } }
    c.closePath();
  }
  const shape = (c, list, P, cx, cy, r) => { c.beginPath(); for (const q of list) trace(c, q, P, cx, cy, r); };
  const fill = (c, col, a = 1) => { c.globalAlpha = a; c.fillStyle = col; c.fill(); c.globalAlpha = 1; }, edge = (c, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.stroke(); };
  const air = r => Math.min(14, Math.max(2, r * 0.075));

  /* paints the Earth on c at (cx, cy), radius r, seen from v = { lat, lon, spin } */
  function paint(c, cx, cy, r, v, o) {
    const g = geo(), P = view(v.lat, v.lon, v.spin), q = Math.min(r, 240), L = Math.max(0.8, Math.min(2.2, q * 0.011)), A = air(r);
    c.save(); c.lineJoin = c.lineCap = 'round';
    if (o.air !== false) for (const [k, col] of [[1, 'rgba(94,150,255,.1)'], [0.66, 'rgba(104,166,255,.15)'], [0.36, 'rgba(120,186,255,.24)']]) { c.beginPath(); c.arc(cx, cy, r + A * k, 0, TAU); fill(c, col); }
    c.beginPath(); c.arc(cx, cy, r, 0, TAU); fill(c, C.sea); c.save(); c.clip();
    /* shallow water along the coasts, then the land */
    shape(c, g.land, P, cx, cy, r); edge(c, C.shelf, Math.min(8, q * 0.045)); edge(c, C.shelf2, Math.min(3.6, q * 0.02)); fill(c, C.land);
    c.save(); c.clip();
    if (r > 16) { shape(c, g.open, P, cx, cy, r); fill(c, C.open, 0.7); shape(c, g.boreal, P, cx, cy, r); fill(c, C.wood, 0.85); shape(c, g.lush, P, cx, cy, r); fill(c, C.lush, 0.8); shape(c, g.dry, P, cx, cy, r); fill(c, C.dry); shape(c, g.tundra, P, cx, cy, r); fill(c, '#b9cf9e', 0.9); }
    shape(c, g.cap, P, cx, cy, r); fill(c, C.ice);
    c.restore(); shape(c, g.land, P, cx, cy, r); edge(c, C.coast, L);
    shape(c, g.lakes, P, cx, cy, r); fill(c, C.lake); edge(c, C.coast, L * 0.6);
    shape(c, g.floe, P, cx, cy, r); fill(c, '#e3eef8', 0.85); shape(c, g.ice, P, cx, cy, r); fill(c, C.ice); edge(c, C.iceEdge, L * 0.8);
    /* cloud: see-through streaks laid on the globe, thinning out toward its edge */
    if (o.clouds !== false && r > 14) for (const [la, u, w, wd, wave, ph, wh] of MIST) {
      const mid = t => [u + (w - u) * t, la + wave * 0.75 * Math.sin(ph + t * 4) + wave * 0.16 * Math.sin(ph * 2 + t * 11)], z = P(mid(0.5))[2]; if (z < 0.02 && P(mid(0))[2] < 0.02 && P(mid(1))[2] < 0.02) continue;
      for (const [k, a, b] of [[1.5, 0, 1], [1.05, 0.05, 0.9], [0.65, 0.12, 0.76], [0.32, 0.2, 0.6]]) { const top = [], bot = []; let zs = 0;
        for (let i = 0; i <= 24; i++) { const t = a + (b - a) * i / 24, h = wd * k * Math.sin(Math.PI * i / 24) ** 0.8, [lo, lt] = mid(t), p1 = P([lo, lt + h]), p2 = P([lo, lt - h]); zs += p1[2]; top.push(p1); bot.push(p2); }
        const fade = Math.max(0, Math.min(1, zs / 25 / 0.1)); if (!fade) continue; c.beginPath(); [...top, ...bot.reverse()].forEach((p, i) => { const m = p[2] > 0 ? 1 : 1 / (Math.hypot(p[0], p[1]) || 1); c[i ? 'lineTo' : 'moveTo'](cx + r * p[0] * m, cy + r * p[1] * m); }); c.closePath(); fill(c, '#fff', wh * 0.42 * fade); } }
    c.restore(); c.beginPath(); c.arc(cx, cy, r, 0, TAU); edge(c, C.rim, Math.max(1.4, Math.min(3, r * 0.02))); c.restore();
  }

  /* a few painted copies, newest last */
  const store = []; function sheet(key, w, h, s, draw) { let i = store.findIndex(e => e.key === key); if (i >= 0) { const e = store.splice(i, 1)[0]; store.push(e); return e.c; }
    const cv = document.createElement('canvas'); cv.width = Math.max(1, Math.ceil(w * s)); cv.height = Math.max(1, Math.ceil(h * s)); const c = cv.getContext('2d'); c.setTransform(s, 0, 0, s, 0, 0); draw(c); store.push({ key, c: cv }); if (store.length > 8) store.shift(); return cv; }
  /* copies one onto x at (px, py), w by h: on whole screen pixels when nothing turns or squashes the canvas */
  function put(x, cv, px, py, w, h) { const T = x.getTransform(); if (Math.abs(T.b) < 1e-9 && Math.abs(T.c) < 1e-9 && Math.abs(T.a - T.d) < 1e-9 && T.a > 0) { x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(cv, Math.round(T.a * px + T.e), Math.round(T.d * py + T.f)); x.restore(); } else x.drawImage(cv, px, py, w, h); }
  const res = x => { const T = x.getTransform(); return Math.max(Math.hypot(T.a, T.b), Math.hypot(T.c, T.d)) || 1; };

  function globe(x, cx, cy, r, o = {}) {
    if (!(r > 0)) return; const v = { lat: o.lat ?? 22, lon: o.lon ?? -82, spin: o.spin || 0 };
    if (o.cache === false) return paint(x, cx, cy, r, v, o);
    const s = res(x), m = r + air(r) + 2, key = ['g', r.toFixed(2), v.lat, v.lon, v.spin, o.air !== false, o.clouds !== false, s.toFixed(3)].join('|');
    put(x, sheet(key, 2 * m, 2 * m, s, c => paint(c, m, m, r, v, o)), cx - m, cy - m, 2 * m, 2 * m);
  }
  /* the place reached from [lat, lon] going d degrees along the compass way b */
  const go = ([la, lo], d, b) => { la *= D; d *= D; b *= D; const a = Math.asin(Math.sin(la) * Math.cos(d) + Math.cos(la) * Math.sin(d) * Math.cos(b)); return [a / D, lo + Math.atan2(Math.sin(b) * Math.sin(d) * Math.cos(la), Math.cos(d) - Math.sin(la) * Math.sin(a)) / D]; };
  function horizon(x, cx, cy, R, o = {}) {
    if (!(R > 0)) return; const top = o.top || [36, -80], head = o.head || 0, [lat, lon] = go(top, 90, head + 180);
    /* turned so that the skyline place stands at the top */
    const p = view(lat, lon, 0)([top[1], top[0]]), v = { lat, lon, spin: -90 - Math.atan2(p[1], p[0]) / D };
    let b = o.box; if (!b) { const T = x.getTransform().inverse(), W = x.canvas.width, H = x.canvas.height, q = [[0, 0], [W, 0], [0, H], [W, H]].map(([a, c]) => [T.a * a + T.c * c + T.e, T.b * a + T.d * c + T.f]); b = [Math.min(...q.map(e => e[0])), Math.min(...q.map(e => e[1])), Math.max(...q.map(e => e[0])), Math.max(...q.map(e => e[1]))]; }
    const A = air(R) + 2, x0 = Math.floor(Math.max(b[0], cx - R - A)), y0 = Math.floor(Math.max(b[1], cy - R - A)), x1 = Math.ceil(Math.min(b[2], cx + R + A)), y1 = Math.ceil(Math.min(b[3], cy + R + A)); if (x1 <= x0 || y1 <= y0) return;
    const draw = c => { c.save(); c.beginPath(); c.rect(x0, y0, x1 - x0, y1 - y0); c.clip(); paint(c, cx, cy, R, v, o); c.restore(); };
    if (o.cache === false) return draw(x);
    const s = res(x), key = ['h', cx.toFixed(1), cy.toFixed(1), R.toFixed(1), x0, y0, x1, y1, top, head, o.air !== false, o.clouds !== false, s.toFixed(3)].join('|');
    put(x, sheet(key, x1 - x0, y1 - y0, s, c => { c.translate(-x0, -y0); draw(c); }), x0, y0, x1 - x0, y1 - y0);
  }
  return { globe, horizon, paint, view };
})();
  /* END shared Earth */
  const TAU = Math.PI * 2, INK = '#0a101d', DARK = '#0b1220', EDGE = '#f1f5fb', STEEL = '#aebacb', IRON = '#5d6b82', SKIN = '#e8b98f', FONT = '"Hanken Grotesk",system-ui,sans-serif';
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, smooth = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
  const sd = i => { const q = Math.sin(i * 127.1 + 11.7) * 43758.5453; return q - Math.floor(q); };
  /* a path through points; a point with four numbers is a quadratic curve [control x, control y, end x, end y] */
  const path = (c, q, close) => { c.beginPath(); q.forEach((p, i) => i ? p.length === 4 ? c.quadraticCurveTo(...p) : c.lineTo(...p) : c.moveTo(...p)); if (close) c.closePath(); };
  const seg = (c, q, col, w, cap = 'round', dash) => { path(c, q); c.strokeStyle = col; c.lineWidth = w; c.lineCap = cap; c.lineJoin = 'round'; c.setLineDash(dash || []); c.stroke(); c.setLineDash([]); };
  const poly = (c, q, fill, edge, w = 1.5) => { path(c, q, true); if (fill) { c.fillStyle = fill; c.fill(); } if (edge) { c.strokeStyle = edge; c.lineWidth = w; c.lineJoin = 'round'; c.stroke(); } };
  const disc = (c, a, b, r, fill, edge, w = 1.5) => { c.beginPath(); c.arc(a, b, Math.max(0.3, r), 0, TAU); if (fill) { c.fillStyle = fill; c.fill(); } if (edge) { c.strokeStyle = edge; c.lineWidth = w; c.stroke(); } };
  const rr = (c, a, b, w, h, r) => { r = Math.max(0, Math.min(r, w / 2, h / 2)); c.beginPath(); c.moveTo(a + r, b); c.arcTo(a + w, b, a + w, b + h, r); c.arcTo(a + w, b + h, a, b + h, r); c.arcTo(a, b + h, a, b, r); c.arcTo(a, b, a + w, b, r); c.closePath(); };
  const rbox = (c, a, b, w, h, r, fill, edge, lw = 1.5) => { rr(c, a, b, w, h, r); if (fill) { c.fillStyle = fill; c.fill(); } if (edge) { c.strokeStyle = edge; c.lineWidth = lw; c.stroke(); } };
  const ell = (c, a, b, rx, ry, fill, edge, w = 1.4, from = 0, to = TAU) => { c.beginPath(); c.ellipse(a, b, Math.max(0.2, rx), Math.max(0.2, ry), 0, from, to); if (fill) { c.fillStyle = fill; c.fill(); } if (edge) { c.strokeStyle = edge; c.lineWidth = w; c.stroke(); } };
  const label = (c, s, a, b, size, col, al = 'center', wt = 800) => { c.font = `${wt} ${size}px ${FONT}`; c.textAlign = al; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(s, a, b); };
  /* a label shrunk until it fits maxW */
  const fitLabel = (c, s, a, b, size, maxW, col, wt = 800) => { let z = size; c.font = `${wt} ${z}px ${FONT}`; while (z > 7 && c.measureText(s).width > maxW) { z -= 0.5; c.font = `${wt} ${z}px ${FONT}`; } label(c, s, a, b, z, col, 'center', wt); };
  /* a hex colour made lighter (k > 0, toward white) or darker (k < 0, toward black) */
  const shade = (h, k) => { if (!/^#[0-9a-f]{6}$/i.test(h)) return h; const n = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), t = k > 0 ? 255 : 0, a = Math.abs(k); return '#' + n.map(v => Math.round(v + (t - v) * a).toString(16).padStart(2, '0')).join(''); };
  /* run fn with alpha o.a, a mirror for o.dir = -1 about x, and the context restored after */
  const at = (c, o, x, fn) => { c.save(); c.globalAlpha *= o.a ?? 1; if ((o.dir || 1) < 0) { c.translate(x, 0); c.scale(-1, 1); c.translate(-x, 0); } c.lineJoin = c.lineCap = 'round'; const r = fn(); c.restore(); return r; };

  /* ================= carts.js, copied (c is x there). The cart takes a palette so puzzles can tell two carts apart ================= */
  const Carts = (() => {
    const COVER = ['#d9485f', '#3a9d6e', '#4f7fe0', '#a066d3', '#d9822b'];
    const disc = (x, a, b, r, fill, edge, w = 1.5) => { x.beginPath(); x.arc(a, b, Math.max(0.3, r - (edge ? w / 2 : 0)), 0, TAU); if (fill) { x.fillStyle = fill; x.fill(); } if (edge) { x.strokeStyle = edge; x.lineWidth = w; x.stroke(); } };
    const box = (x, a, b, w, h, r, fill, edge, lw = 1.5) => { rr(x, a, b, w, h, r); x.fillStyle = fill; x.fill(); if (edge) { x.strokeStyle = edge; x.lineWidth = lw; x.stroke(); } };
    function wheel(x, a, b, r, ang, n = 5) {
      disc(x, a, b, r, DARK, EDGE, Math.max(1, r * 0.15)); const q = r * 0.66; disc(x, a, b, q, '#2c3950', STEEL, Math.max(0.9, r * 0.14));
      x.beginPath(); for (let i = 0; i < n; i++) { const e = ang + i * TAU / n; x.moveTo(a, b); x.lineTo(a + q * 0.92 * Math.cos(e), b + q * 0.92 * Math.sin(e)); } x.strokeStyle = STEEL; x.lineWidth = Math.max(0.9, r * 0.14); x.lineCap = 'butt'; x.stroke(); disc(x, a, b, r * 0.24, EDGE);
    }
    function lab(x, cx, y, w, h, roll, col = '#e6a23c') {
      const P = { body: col, band: shade(col, -0.25), lite: shade(col, 0.45), bolt: shade(col, -0.6) };
      const r = h * 0.3, l = cx - w / 2, R = cx + w / 2, dk = y - h, bot = y - r * 0.95, k = h / 28, ax = w * 0.3, lw = 1.3 + 0.5 * k;
      const my = y - h * 0.62; seg(x, [[l - 7 * k, my], [l, my]], STEEL, 2.6 * k, 'butt'); x.beginPath(); for (let i = 0; i <= 6; i++) x.lineTo(l - 6.4 * k + i * 1.05 * k, my + (i % 2 ? -3 : 3) * k); x.strokeStyle = EDGE; x.lineWidth = 1; x.stroke(); box(x, l - 10 * k, my - 5 * k, 3.6 * k, 10 * k, 1.6 * k, '#2c3950', EDGE, 1.1);
      seg(x, [[R - 1, my], [R + 3 * k, my]], STEEL, 2.4 * k, 'butt'); disc(x, R + 5.4 * k, my, 3 * k, null, EDGE, 1.4);
      poly(x, [[l + 3 * k, bot], [l, bot - 3 * k], [l, dk - 4 * k], [l + 5 * k, dk - 4 * k], [l + 5 * k, dk], [R - 5 * k, dk], [R - 5 * k, dk - 4 * k], [R, dk - 4 * k], [R, bot - 3 * k], [R - 3 * k, bot]], P.body, EDGE, lw);
      x.fillStyle = P.band; x.fillRect(l + lw, bot - 5.5 * k, w - 2 * lw, 3 * k); x.fillStyle = P.lite; x.fillRect(l + 6 * k, dk + 2.2 * k, w - 12 * k, 1.8 * k);
      for (const q of [-0.42, -0.13, 0.13, 0.42]) disc(x, cx + q * w, dk + 8.2 * k, 1.35 * k, P.bolt);
      for (const q of [-ax, ax]) { box(x, cx + q - r * 0.75, bot - 4 * k, r * 1.5, 5 * k, 1.5, IRON, null); wheel(x, cx + q, y - r, r, roll / r); }
      return { hook: [R + 8.2 * k, my], back: [l - 10 * k, my], deck: dk };
    }
    function books(x, cx, y, w, h, n) {
      for (let i = 0; n > 0.01; i++, n--) {
        const t = h * Math.min(1, n), q = cx - w / 2 + [0, 3, -2, 2, -1][i % 5], c = COVER[i % 5], pg = w * 0.12; y -= t;
        box(x, q, y, w, t, Math.min(2.2, t / 2), c, null);
        if (t > 4) { x.fillStyle = '#f3ead7'; x.fillRect(q + w - pg, y + t * 0.16, pg - 0.8, t * 0.68); if (t > 9) { x.fillStyle = '#c9b893'; for (const e of [0.38, 0.6]) x.fillRect(q + w - pg, y + t * e, pg - 0.8, 0.9); } x.fillStyle = 'rgba(255,255,255,.8)'; x.fillRect(q + w * 0.1, y + 1, 2, t - 2); x.fillRect(q + w * 0.15, y + 1, 1, t - 2); if (t > 9) { box(x, q + w * 0.28, y + t * 0.32, w * 0.36, t * 0.36, 1, 'rgba(255,255,255,.55)', null); } }
        box(x, q, y, w, t, Math.min(2.2, t / 2), 'rgba(0,0,0,0)', EDGE, 1.2);
      }
    }
    function hanger(x, cx, y, len, w, h, n) {
      const b = y + len, rod = Math.max(2.4, w * 0.075); x.strokeStyle = EDGE; x.lineWidth = 2.2; x.lineCap = 'round'; x.beginPath(); x.arc(cx, y + 5, 4.5, -TAU * 0.3, TAU * 0.33); x.stroke();
      seg(x, [[cx, y + 9.5], [cx, b - 3]], DARK, rod + 2.2, 'butt'); seg(x, [[cx, y + 9.5], [cx, b - 3]], STEEL, rod, 'butt'); disc(x, cx, y + 10.5, rod * 0.95, STEEL, EDGE, 1);
      let yy = b - 5;
      for (let i = 0; n > 0.01; i++, n--) {
        const t = h * Math.min(1, n), side = i % 2 ? -1 : 1; yy -= t; box(x, cx - w / 2, yy, w, t, Math.min(2.6, t / 2), '#22b8f0', null);
        x.fillStyle = '#1588b8'; x.fillRect(cx - w / 2 + 1, yy + t * 0.68, w - 2, t * 0.32 - 0.5); if (t > 4) { x.fillStyle = '#0a3550'; x.fillRect(side > 0 ? cx - rod * 0.8 : cx - w / 2 + 1, yy + t * 0.26, w / 2 + rod * 0.8 - 1, Math.max(1.6, t * 0.26)); x.fillStyle = STEEL; x.fillRect(cx - rod / 2, yy + t * 0.26, rod, Math.max(1.6, t * 0.26)); }
        box(x, cx - w / 2, yy, w, t, Math.min(2.6, t / 2), 'rgba(0,0,0,0)', EDGE, 1.2);
      }
      box(x, cx - w * 0.42, b - 5, w * 0.84, 5, 2, STEEL, EDGE, 1);
    }
    function table(x, x0, ex, ty, tb, floor, legs, lw, ap) {
      const y1 = ty + tb, H = floor - y1; const L = legs.map(q => [q, q + lw]);
      if (legs.length > 1 && H > 170) box(x, L[0][1] - 2, floor - 64, L[1][0] - L[0][1] + 4, 8, 1, '#5a3f25', '#a8814f', 1.1);
      for (const [a, b] of L) { const i = lw * 0.16; poly(x, [[a, y1], [b, y1], [b - i, floor - 4], [a + i, floor - 4]], '#75512d', '#c39a63', 1.2); seg(x, [[a + lw * 0.36, y1 + ap + 6], [a + lw * 0.4, floor - 10]], '#5a3f25', 1); box(x, a + i - 1, floor - 4.5, lw - 2 * i + 2, 4.5, 1.2, '#2c3950', STEEL, 0.9); }
      box(x, x0, y1 - 1, L[L.length - 1][1] - x0, ap + 1, 1, '#5f4226', '#a8814f', 1.1);
      box(x, x0, ty, ex - x0, tb, Math.min(3, tb / 3), '#94693a', '#d6ae78', 1.3); x.fillStyle = '#bb8b52'; x.fillRect(x0, ty + 0.8, ex - x0 - 2, Math.max(1.6, tb * 0.2));
      x.strokeStyle = '#6f4c28'; x.lineWidth = 1; x.beginPath(); for (let i = 0, q = x0 + 14; q < ex - 30; i++, q += 34 + 13 * (i % 3)) { const yy = ty + tb * (i % 2 ? 0.5 : 0.74), l = 16 + 7 * (i % 4); x.moveTo(q, yy); x.quadraticCurveTo(q + l / 2, yy + (i % 3 ? 1.2 : -1.2), q + l, yy); } x.stroke();
    }
    function gclamp(x, ex, ty, tb, px, py, c) {
      const y1 = ty + tb, d = 20 * c, sx = ex - d * 0.62;
      seg(x, [[sx, y1 + 3 * c], [sx, y1 + 21 * c]], EDGE, 3.4 * c, 'butt'); x.beginPath(); for (let i = 0; i < 5; i++) { x.moveTo(sx - 1.7 * c, y1 + (12 + i * 1.8) * c); x.lineTo(sx + 1.7 * c, y1 + (11 + i * 1.8) * c); } x.strokeStyle = IRON; x.lineWidth = 0.9; x.stroke(); seg(x, [[sx - 6 * c, y1 + 21 * c], [sx + 6 * c, y1 + 21 * c]], EDGE, 2.4 * c); box(x, sx - 4 * c, y1 + 0.4, 8 * c, 3 * c, 1, STEEL, null);
      poly(x, [[ex - d, ty - 3.6 * c], [ex + 5 * c, ty - 3.6 * c], [ex + 5 * c, y1 + 13 * c], [ex - d, y1 + 13 * c], [ex - d, y1 + 8 * c], [ex + 0.6, y1 + 8 * c], [ex + 0.6, ty - 0.4], [ex - d, ty - 0.4]], IRON, EDGE, 1.2);
      const g = Math.atan2(py - (ty + tb * 0.5), px - ex); seg(x, [[ex + 3 * c, ty + tb * 0.5], [px, py]], EDGE, 7 * c); seg(x, [[ex + 3 * c, ty + tb * 0.5], [px, py]], IRON, 4.8 * c); return g;
    }
    function pulley(x, px, py, r, ang) {
      disc(x, px, py, r + 2, '#2c3950', EDGE, 1.5); disc(x, px, py, r - 2.4, '#445470', STEEL, 1.3); const q = r * 0.54;
      for (let i = 0; i < 5; i++) { const e = ang + i * TAU / 5; disc(x, px + q * Math.cos(e), py + q * Math.sin(e), r * 0.17, DARK, STEEL, 0.9); } disc(x, px + (r - 4.6) * Math.cos(ang + 0.63), py + (r - 4.6) * Math.sin(ang + 0.63), Math.max(1.1, r * 0.07), '#ffd60a'); disc(x, px, py, r * 0.25, STEEL, EDGE, 1.1); disc(x, px, py, r * 0.1, DARK);
    }
    function hand(x, hx, hy, r) {
      const c = hx - r + 0.5; seg(x, [[-20, hy + r * 1.1], [c - r * 1.5, hy + 1]], EDGE, r * 1.9 + 2.4, 'butt'); seg(x, [[-20, hy + r * 1.1], [c - r * 1.5, hy + 1]], '#3a5fa8', r * 1.9, 'butt'); box(x, c - r * 1.75, hy - r * 1.02, r * 0.75, r * 2.1, 2, '#27437c', EDGE, 1.2);
      disc(x, c, hy, r, SKIN, EDGE, 1.5); seg(x, [[c - r * 0.35, hy - r * 0.75], [c + r * 0.15, hy - r * 1.12], [c + r * 0.6, hy - r * 0.85]], EDGE, r * 0.62); seg(x, [[c - r * 0.35, hy - r * 0.7], [c + r * 0.15, hy - r * 1.08], [c + r * 0.6, hy - r * 0.83]], SKIN, r * 0.42); for (const q of [-0.28, 0.1, 0.46]) seg(x, [[c + r * 0.35, hy + q * r], [c + r * 0.82, hy + q * r]], '#a8744c', 1);
    }
    function tube(x, pts, d, w) {
      const run = (o, c, lw) => { x.beginPath(); pts.forEach((p, i) => { const a = p[0] + p[2] * o, b = p[1] + p[3] * o; i ? x.lineTo(a, b) : x.moveTo(a, b); }); x.strokeStyle = c; x.lineWidth = lw; x.lineCap = 'butt'; x.lineJoin = 'round'; x.stroke(); };
      const gap = d * 1.7; let left = gap * 0.5; x.beginPath(); for (let i = 1; i < pts.length; i++) { const p = pts[i - 1], q = pts[i], l = Math.hypot(q[0] - p[0], q[1] - p[1]); while (left <= l && l) { const u = left / l, a = p[0] + (q[0] - p[0]) * u, b = p[1] + (q[1] - p[1]) * u; x.moveTo(a + p[2] * w * 0.5, b + p[3] * w * 0.5); x.lineTo(a + p[2] * d, b + p[3] * d); left += gap; } left -= l; } x.strokeStyle = '#7f8fab'; x.lineWidth = Math.max(1.4, w * 0.55); x.lineCap = 'butt'; x.stroke();
      run(d, EDGE, w * 1.2 + 2); run(d, '#c23a4c', w * 1.2); run(w / 2, '#0b1220', w + 2); run(w / 2, '#dfe6f0', w);
    }
    function dummy(x, a, o) {
      const u = o.up || 0, Y = '#ffd23f', sh = [a - 0.4, -20.5]; poly(x, [[a - 3.4, -12], [a - 3.2, -20], [a - 2.6, -22.4, a - 0.2, -22.4], [a + 2.6, -22.2, a + 2.8, -19.6], [a + 3.4, -12]], '#4f7fe0', EDGE, 1);
      disc(x, a + 0.4, -26.6, 4.6, Y, EDGE, 1); x.fillStyle = DARK; for (const q of [0, 2]) { x.beginPath(); x.moveTo(a - 0.7, -26.9); x.arc(a - 0.7, -26.9, 2, q * TAU / 4, (q + 1) * TAU / 4); x.closePath(); x.fill(); } disc(x, a + 3, -27.4, 0.75, DARK); if (o.mood === 'wow') disc(x, a + 3.2, -24.9, 0.95, DARK); else seg(x, [[a + 2, -24.7], [a + 3.2, -24.1, a + 4.2, -25]], DARK, 0.8);
      const el = [a + 3.4 - 1.4 * u, -16.6 - 7.6 * u], ha = [a + 7 - 4.4 * u, -16.8 - 16 * u]; seg(x, [sh, el, ha], EDGE, 3.8); seg(x, [sh, el, ha], '#3b66bd', 2.4); disc(x, ...ha, 1.9, Y, EDGE, 0.8);
    }
    function coaster(x, back, front, s, o = {}) {
      const side = o.side || 1, ang = Math.atan2(front[1] - back[1], front[0] - back[0]), rail = (o.rail || 4) / s, m = [(back[0] + front[0]) / 2, (back[1] + front[1]) / 2], n = o.bags || 0;
      x.save(); x.translate(...m); x.rotate(ang); x.scale(s * side, s); const wb = Math.hypot(front[0] - back[0], front[1] - back[1]) / 2 / s;
      for (let i = 0; i < Math.ceil(n - 0.01); i++) { const w = n - i < 0.99 ? 0.55 : 1, c = i % 2, r = Math.floor(i / 2), bh = 5.6 * w, q = -25 + c * 9.2, yy = -11 - r * 5.6 - bh; box(x, q, yy, 9, bh, 2.1, '#c9a66b', '#3a2a12', 0.9); if (w === 1) { seg(x, [[q + 2.2, yy + 1.6], [q + 2.2, yy + 4]], '#7d5f2c', 0.8); seg(x, [[q + 4.4, yy + 2.8], [q + 7, yy + 2.8]], '#e7cf9f', 0.9); } }
      if (o.cover) { poly(x, [[-26.4, -13], [-26, -20], [-24, -25, -18, -25.4], [-10, -26.6, -7.6, -21], [-6.8, -13]], '#8a7a5c', EDGE, 1); for (const q of [-20.5, -14.5]) seg(x, [[q, -24], [q - 1.4, -18], [q + 0.4, -13.5]], '#5f5239', 0.9); }
      for (const a of [-3.4, 8]) { poly(x, [[a - 5.6, -11], [a - 6.4, -23], [a - 6.2, -25.4, a - 4.6, -25.2], [a - 3.2, -24.8, a - 3.2, -22], [a - 2.6, -11]], '#2c3950', EDGE, 0.9); if (!o.empty) dummy(x, a, o); }
      const body = o.col || '#7b5cd6';
      poly(x, [[-25, -6.4], [-27, -8.5], [-27, -14], [-6.4, -14], [-5.6, -13], [12.5, -13], [14.4, -18.4], [18.4, -18.2], [27.5, -14, 28.6, -8.6], [27.4, -6.4]], body, EDGE, 1.4);
      poly(x, [[-26.2, -10.6], [27.9, -10.6], [28.2, -8.4], [-26.4, -8.4]], '#ffd23f', null); seg(x, [[-6.4, -13.2], [-6.4, -7.2]], shade(body, -0.35), 0.9); poly(x, [[15.2, -17.2], [18, -17], [22.6, -14.8, 24.6, -12.2], [15.2, -12.2]], shade(body, 0.45), null); disc(x, 26.2, -12.1, 1.3, '#fff7cf', EDGE, 0.7);
      for (const a of [-3.4, 8]) { const q = [[a + 5.4, -11.6], [a + 5, -15.6], [a + 0.6, -15.8]]; seg(x, q, DARK, 2.8); seg(x, q, EDGE, 1.6); }
      x.restore();
      for (const [p, q] of [[back, -wb], [front, wb]]) {
        x.save(); x.translate(p[0], p[1]); x.rotate(p[2] === undefined ? ang : p[2]); x.scale(s, s); const a = (o.roll || 0) / s; poly(x, o.grip ? [[-4.6, -7.4], [4.6, -7.4], [2.4, rail + 3.4], [-2.4, rail + 3.4]] : [[-4.8, -7.4], [4.8, -7.4], [4.2, -2.6], [-4.2, -2.6]], IRON, EDGE, 0.8);
        for (const e of [-3.4, 3.4]) wheel(x, e, -3, 3, a / 3, 3); if (o.grip) wheel(x, 0, rail + 2.4, 2.4, -a / 2.4, 3); x.restore();
      }
      return { ang, m };
    }
    return { wheel, lab, books, hanger, table, gclamp, pulley, hand, tube, coaster };
  })();

  /* ================= things.js, copied ================= */
  const Things = (() => {
    const line = (x, q, c, w, cap = 'round') => { path(x, q); x.strokeStyle = c; x.lineWidth = w; x.lineCap = cap; x.lineJoin = 'round'; x.stroke(); };
    const poly2 = (x, q, fill, edge = EDGE, w = 1.5) => { path(x, q, true); x.fillStyle = fill; x.fill(); if (edge) { x.strokeStyle = edge; x.lineWidth = w; x.lineJoin = 'round'; x.stroke(); } };
    const box = (x, a, b, w, h, r, fill, edge = EDGE, lw = 1.5) => { rr(x, a, b, w, h, r); if (fill) { x.fillStyle = fill; x.fill(); } if (edge) { x.strokeStyle = edge; x.lineWidth = lw; x.stroke(); } };
    function rope(x, f, a, b) {
      const q = []; for (let p = a; p < b; p += 2) q.push([p, f(p)]); q.push([b, f(b)]);
      line(x, q, DARK, 9, 'butt'); line(x, q, '#e9d8b4', 6, 'butt');
      const n = p => { const g = (f(p + 1) - f(p - 1)) / 2, l = Math.hypot(1, g); return [1 / l, g / l]; };
      x.strokeStyle = '#a98a55'; x.lineWidth = 1.3; x.lineCap = 'butt'; x.beginPath();
      for (let p = a + 4; p < b - 3; p += 7) { const [c, s] = n(p), y = f(p); x.moveTo(p - 2.6 * c + 2.6 * s, y - 2.6 * s - 2.6 * c); x.lineTo(p + 2.6 * c - 2.6 * s, y + 2.6 * s + 2.6 * c); } x.stroke();
      for (let p = Math.ceil((a + 12) / 44) * 44; p < b - 12; p += 44) { const [c, s] = n(p), y = f(p); line(x, [[p - 3.4 * c, y - 3.4 * s], [p + 3.4 * c, y + 3.4 * s]], '#c4313f', 7.4, 'butt'); }
    }
    function wall(x, w, t, b, W, y, bolt) {
      x.fillStyle = '#46536b'; x.fillRect(w, t, W - w, b - t); x.strokeStyle = '#334057'; x.lineWidth = 1.5;
      for (let j = 0, q = t; q < b; j++, q += 18) { x.beginPath(); x.moveTo(w, q); x.lineTo(W, q); const u = w + (j % 2 ? 12 : 26); if (u < W) { x.moveTo(u, q); x.lineTo(u, Math.min(b, q + 18)); } x.stroke(); }
      line(x, [[w, t], [w, b]], EDGE, 1.6, 'butt');
      if (bolt) { box(x, w - 4, y - 11, 6, 22, 1.5, STEEL, EDGE, 1.1); disc(x, w - 9, y, 5, null, DARK, 4.6); disc(x, w - 9, y, 5, null, STEEL, 2.6); }
    }
    function pole(x, px, t, b, w, y) {
      for (const q of [t + 9, b - 9]) line(x, [[px, q], [w, q]], IRON, 5, 'butt');
      line(x, [[px, t], [px, b]], DARK, 8); line(x, [[px, t], [px, b]], '#dfe6f0', 5);
      x.beginPath(); x.ellipse(px, y, 9, 5, 0, 0, TAU); x.strokeStyle = DARK; x.lineWidth = 5.5; x.stroke(); x.strokeStyle = '#ffd23f'; x.lineWidth = 3.2; x.stroke();
    }
    function sonometer(x, a, b, y, base, pad) {
      const l = a - pad, r = b + pad;
      for (const q of [l + 14, r - 14]) box(x, q - 6, base + 19, 12, 6, 2, '#2c3950', STEEL, 1);
      box(x, l, base, r - l, 20, 3, '#75512d', '#c39a63', 1.4); x.fillStyle = '#94693a'; x.fillRect(l + 1.5, base + 1, r - l - 3, 4);
      const m = (l + r) / 2; for (const q of [-1, 0, 1]) { x.beginPath(); x.ellipse(m + q * 22, base + 12.5, 7, 3, 0, 0, TAU); x.fillStyle = '#3a2614'; x.fill(); }
      line(x, [[a, y], [l + 9, base - 6]], '#cfd8e6', 1.8); line(x, [[b, y], [r - 9, base - 8]], '#cfd8e6', 1.8);
      box(x, l + 5, base - 9, 8, 9, 1.5, STEEL, EDGE, 1); disc(x, r - 9, base - 8, 6, IRON, EDGE, 1.2); line(x, [[r - 13, base - 12], [r - 5, base - 4]], EDGE, 2.2);
      for (const [q, s] of [[a, 1], [b, -1]]) poly2(x, [[q, y - 2], [q + s * 2.5, y + 2], [q + s * 7, base], [q - s * 13, base], [q - s * 5, y + 4]], '#d9b36c', EDGE, 1.3);
    }
    function jet(x, nx, y, s) {
      x.save(); x.translate(nx, y); x.scale(s, s); const w = 1.4;
      poly2(x, [[-44, -3], [-58, -19], [-64, -19], [-60, -2]], '#4f7fe0', EDGE, w);
      poly2(x, [[0, 1], [-6, -3, -15, -5], [-24, -7.4], [-60, -5], [-63, -1], [-62, 4], [-30, 6], [-8, 5, 0, 1]], '#dfe6f0', EDGE, w);
      poly2(x, [[-13, -5.2], [-18, -10, -26, -9.6], [-31, -6.6], [-24, -5]], '#22384f', EDGE, 1.1);
      poly2(x, [[-24, 1], [-44, 11], [-51, 11], [-42, 1]], '#8fa1bb', EDGE, w); poly2(x, [[-52, 0], [-61, 5], [-65, 5], [-61, 0]], '#8fa1bb', EDGE, 1.1);
      line(x, [[-60, -1.4], [-12, -1.4]], '#4f7fe0', 1.8, 'butt'); box(x, -66, -3.4, 4.4, 6.4, 1, IRON, EDGE, 1);
      x.restore();
    }
    const LAND = [
      [[-0.62, -0.62], [-0.36, -0.78], [-0.02, -0.82], [0.24, -0.66], [0.2, -0.5], [0.34, -0.44], [0.14, -0.3], [0.02, -0.14], [0.0, 0.0], [-0.1, -0.08], [-0.26, -0.06], [-0.2, 0.08], [-0.06, 0.12], [0.02, 0.2], [-0.1, 0.18], [-0.3, 0.02], [-0.42, -0.16], [-0.5, -0.4], [-0.72, -0.48]],
      [[0.02, 0.2], [0.22, 0.18], [0.36, 0.3], [0.52, 0.4], [0.44, 0.58], [0.3, 0.7], [0.2, 0.92], [0.12, 0.9], [0.1, 0.62], [-0.02, 0.42]],
      [[0.26, -0.9], [0.5, -0.82], [0.44, -0.66], [0.3, -0.72]], [[0.8, -0.4], [1.1, -0.5], [1.1, 0.4], [0.94, 0.16], [0.78, -0.04]] ];
    function earth(x, cx, cy, r) {
      disc(x, cx, cy, r, '#2f6fd6'); x.save(); x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.clip();
      for (const l of LAND) poly2(x, l.map(p => [cx + p[0] * r, cy + p[1] * r]), '#3fae6a', r > 40 ? '#9be0b4' : null, 1);
      x.beginPath(); x.ellipse(cx, cy - r * 1.02, r * 0.42, r * 0.13, 0, 0, TAU); x.ellipse(cx, cy + r * 1.03, r * 0.5, r * 0.13, 0, 0, TAU); x.fillStyle = '#eef4fb'; x.fill(); x.restore(); disc(x, cx, cy, r, null, '#cfe1ff', 2);
    }
    function satellite(x, cx, cy, ang, s) {
      x.save(); x.translate(cx, cy); x.rotate(ang); x.scale(s, s); line(x, [[-17, 0], [17, 0]], STEEL, 2);
      for (const d of [-1, 1]) { box(x, d > 0 ? 8 : -21, -5, 13, 10, 1, '#2d5fc4', EDGE, 1.2); x.strokeStyle = '#a9c4f5'; x.lineWidth = 0.8; x.beginPath(); for (const q of [12.3, 16.7]) { x.moveTo(d * q, -4.4); x.lineTo(d * q, 4.4); } x.moveTo(d * 8.6, 0); x.lineTo(d * 20.4, 0); x.stroke(); }
      box(x, -5.5, -6.5, 11, 13, 1.5, '#ffd23f', EDGE, 1.3); line(x, [[0, -6.5], [0, -9.5]], EDGE, 1.3); x.beginPath(); x.arc(0, -13, 4.6, 0.12 * Math.PI, 0.88 * Math.PI); x.closePath(); x.fillStyle = '#dfe6f0'; x.fill(); x.restore();
    }
    function ship(x, cx, cy, len, ht, flame, t) {
      x.save(); x.translate(cx, cy); const a = len / 200, b = ht / 50, M = q => q.map(p => p.map((v, i) => v * (i % 2 ? b : a))), lw = 1.4;
      if (flame) { const f = 34 + 10 * Math.sin(t / 60) + 6 * Math.sin(t / 23); poly2(x, M([[-98, -12], [-104 - f, 0, -98, 12]]), '#ff8a2b', null); poly2(x, M([[-98, -6], [-100 - f * 0.55, 0, -98, 6]]), '#ffe08a', null); }
      poly2(x, M([[-78, -20], [-100, -44], [-88, -44], [-52, -20]]), '#c4434f', EDGE, lw); poly2(x, M([[-78, 20], [-100, 44], [-88, 44], [-52, 20]]), '#c4434f', EDGE, lw);
      poly2(x, M([[-100, -12], [-90, -14], [-90, 14], [-100, 12]]), IRON, EDGE, 1.1);
      poly2(x, M([[-93, -20], [50, -20], [98, -15, 104, 0], [98, 15, 50, 20], [-93, 20], [-97, 0, -93, -20]]), '#dfe6f0', EDGE, lw);
      x.fillStyle = '#4f7fe0'; x.fillRect(-94 * a, 6 * b, 150 * a, 4 * b); poly2(x, M([[62, -14], [88, -12, 93, -3], [66, -2], [58, -6, 62, -14]]), '#1d5f86', DARK, 1);
      for (let i = 0; i < 4; i++) { x.beginPath(); x.ellipse((-56 + i * 27) * a, -6 * b, Math.max(1.4, 6.5 * a), 6.5 * b, 0, 0, TAU); x.fillStyle = '#1d5f86'; x.fill(); x.strokeStyle = DARK; x.lineWidth = 1; x.stroke(); }
      x.restore();
    }
    return { rope, wall, pole, sonometer, jet, earth, satellite, ship };
  })();

  /* ================= vehicles ================= */
  /* spoked wheel of the motion-graphs car, in car units */
  const carWheel = (c, a, b, r, roll) => { disc(c, a, b, r, '#0b1220', '#cfd8e6', 2); for (let i = 0; i < 5; i++) { const q = roll + i * Math.PI * 0.4; seg(c, [[a, b], [a + r * 0.82 * Math.cos(q), b + r * 0.82 * Math.sin(q)]], '#cfd8e6', 1.3); } disc(c, a, b, r * 0.28, '#cfd8e6', null); };
  /* the shadow on the road under a vehicle */
  const shadow = (c, x0, x1, y, h = 3.2) => { c.fillStyle = 'rgba(4,8,16,.45)'; c.beginPath(); c.ellipse((x0 + x1) / 2, y + 0.6, (x1 - x0) / 2, h, 0, 0, TAU); c.fill(); };
  /* motion-graphs demo: a sports car 73 units long (-37 to 36), facing right; other kinds share its wheels, windows and lamps */
  function car(c, x, y, L, o = {}) {
    const s = L / 73, col = o.col || '#e6a23c', kind = o.kind || 'sport', roll = o.roll || 0, dk = shade(col, -0.28), lt = shade(col, 0.4), GL = '#16233a';
    return at(c, o, x, () => {
      c.translate(x, y); c.scale(s, s);
      shadow(c, -36, 38, 0);
      const lamps = (hx, hy, tx, ty) => { c.fillStyle = '#fff6c2'; c.beginPath(); c.moveTo(hx, hy); c.lineTo(hx + 5, hy + 2.6); c.lineTo(hx - 0.5, hy + 2.4); c.closePath(); c.fill(); if (o.brake) { c.fillStyle = 'rgba(255,60,70,.38)'; c.beginPath(); c.arc(tx + 1, ty + 2, 6.5, 0, TAU); c.fill(); } c.fillStyle = o.brake ? '#ff3b4a' : '#a83a48'; c.fillRect(tx, ty, 3.8, 3.8); if (o.reverse) { c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.arc(tx + 0.6, ty + 6.2, 5, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.fillRect(tx, ty + 4.8, 3.2, 2.8); } };
      if (kind === 'sport') {
        if (o.wing !== false) { seg(c, [[-28, -18], [-29.5, -23]], '#fff', 2.4); seg(c, [[-34.5, -23.6], [-25.5, -22.6]], '#fff', 4.6); seg(c, [[-34, -23.5], [-26, -22.7]], col, 2.4); }
        c.fillStyle = col; c.beginPath(); c.moveTo(-34, -6); c.lineTo(-34.5, -13); c.quadraticCurveTo(-34, -18, -29, -18.5); c.quadraticCurveTo(-21, -27.5, -11, -27.5); c.lineTo(-7, -27.5); c.quadraticCurveTo(0, -27, 8, -18.5); c.quadraticCurveTo(26, -17.5, 33, -11.5); c.quadraticCurveTo(37, -9, 36, -5.5); c.lineTo(33, -4.5); c.lineTo(-31, -4.5); c.closePath(); c.fill();
        c.save(); c.clip(); c.fillStyle = dk; c.fillRect(-40, -9, 80, 6); c.fillStyle = lt; c.fillRect(-30, -17.6, 56, 1.4); c.restore();
        c.beginPath(); c.moveTo(-34, -6); c.lineTo(-34.5, -13); c.quadraticCurveTo(-34, -18, -29, -18.5); c.quadraticCurveTo(-21, -27.5, -11, -27.5); c.lineTo(-7, -27.5); c.quadraticCurveTo(0, -27, 8, -18.5); c.quadraticCurveTo(26, -17.5, 33, -11.5); c.quadraticCurveTo(37, -9, 36, -5.5); c.lineTo(33, -4.5); c.lineTo(-31, -4.5); c.closePath(); c.strokeStyle = '#fff'; c.lineWidth = 1.6; c.stroke();
        c.fillStyle = GL; c.beginPath(); c.moveTo(-22, -18.8); c.quadraticCurveTo(-17, -25, -11.5, -25); c.lineTo(-11.5, -18.8); c.closePath(); c.fill(); c.beginPath(); c.moveTo(-9, -25); c.lineTo(-7, -25); c.quadraticCurveTo(-1.5, -24.6, 4.5, -18.8); c.lineTo(-9, -18.8); c.closePath(); c.fill();
        seg(c, [[-9, -13.5], [-4.5, -13.5]], '#0b1220', 1.5); seg(c, [[8, -8.5], [12, -13]], '#0b1220', 1.6);
        lamps(27.5, -13.2, -34, -14.6);
        for (const w of [-20.5, 21]) carWheel(c, w, -7, 6.8, roll);
        return;
      }
      /* sedan and hatch: a taller roof, a B pillar, a door line and a bumper strip */
      const hatch = kind === 'hatch', P = hatch
        ? [[-34.5, -6], [-35.5, -15], [-35, -25.5, -28, -27.5], [-12, -29.5], [-3, -29.5], [4, -29, 12, -19], [30, -17.4], [36.5, -15, 36.5, -9], [36, -5], [33, -4.5], [-31, -4.5]]
        : [[-35.5, -6], [-36.5, -14.5], [-36, -18, -31, -18.2], [-22, -18.6], [-15, -28.5], [3, -28.6], [12.5, -19], [30.5, -17.6], [37, -15.5, 37, -9.5], [36.4, -5], [33, -4.5], [-31, -4.5]];
      poly(c, P, col); c.save(); path(c, P, true); c.clip(); c.fillStyle = dk; c.fillRect(-40, -9.5, 80, 6.5); c.fillStyle = lt; c.fillRect(-36, -18.4, 72, 1.3); c.restore(); poly(c, P, null, '#fff', 1.6);
      const wins = hatch ? [[[-31.5, -19.5], [-30, -25.2, -25, -26], [-14, -27.2], [-14, -19.5]], [[-11.5, -27.2], [-3.5, -27.2], [3, -26.6, 9.5, -19.5], [-11.5, -19.5]]] : [[[-20.5, -19.5], [-14.4, -26.6], [-5, -26.6], [-5, -19.5]], [[-2.6, -26.6], [2.4, -26.6], [10, -19.5], [-2.6, -19.5]]];
      for (const q of wins) poly(c, q, GL); seg(c, [[hatch ? -13 : -3.8, -27.4], [hatch ? -13 : -3.8, -6.5]], dk, 1.1); seg(c, [[hatch ? -15 : -6, -14], [hatch ? -10.6 : -1.6, -14]], '#0b1220', 1.5); seg(c, [[hatch ? 1 : 7, -14], [hatch ? 5.4 : 11.4, -14]], '#0b1220', 1.5);
      seg(c, [[-35.6, -9.4], [36.6, -9.4]], 'rgba(255,255,255,.35)', 1);
      lamps(31, -15.4, -36, -15.6);
      for (const w of [-21.5, 22]) carWheel(c, w, -7, 6.8, roll);
    });
  }
  /* a pickup in the car's style, 80 units long (-40 to 40). Returns the bed floor in px */
  function pickup(c, x, y, L, o = {}) {
    const s = L / 80, col = o.col || '#d9485f', dk = shade(col, -0.28), lt = shade(col, 0.4), roll = o.roll || 0, d = o.dir || 1;
    at(c, o, x, () => {
      c.translate(x, y); c.scale(s, s); shadow(c, -39, 41, 0);
      const P = [[-39, -6], [-39.5, -17.5], [-8, -17.5], [-6, -29], [8, -29.2], [15, -19.5], [32, -18], [39.5, -15.5, 39.5, -10], [39, -5], [36, -4.5], [-36, -4.5]];
      poly(c, P, col); c.save(); path(c, P, true); c.clip(); c.fillStyle = dk; c.fillRect(-42, -9.5, 84, 6); c.fillStyle = lt; c.fillRect(-39, -17.4, 31, 1.4); c.fillRect(15, -19.2, 20, 1.3); c.restore(); poly(c, P, null, '#fff', 1.6);
      seg(c, [[-37.5, -16.2], [-9.5, -16.2]], dk, 1.2); seg(c, [[-8.2, -17], [-8.2, -6.4]], dk, 1.1);
      poly(c, [[-4, -27], [6.2, -27], [12.5, -19.6], [-4, -19.6]], '#16233a'); seg(c, [[4.5, -14], [9, -14]], '#0b1220', 1.5);
      c.fillStyle = '#fff6c2'; c.beginPath(); c.moveTo(34.5, -15.8); c.lineTo(39.4, -13.4); c.lineTo(34, -13.4); c.closePath(); c.fill(); c.fillStyle = o.brake ? '#ff3b4a' : '#a83a48'; c.fillRect(-39.4, -16.5, 3, 5);
      for (const w of [-24, 23]) carWheel(c, w, -7, 7, roll);
    });
    return { bed: d > 0 ? [x - 38 * s, x - 9 * s, y - 17.5 * s] : [x + 9 * s, x + 38 * s, y - 17.5 * s] };
  }
  /* a box lorry: cab at the front (right), a long box behind. 120 units long (-60 to 60) */
  function truck(c, x, y, L, o = {}) {
    const s = L / 120, col = o.col || '#22b8f0', bx = o.box || '#dfe6f0', roll = o.roll || 0;
    at(c, o, x, () => {
      c.translate(x, y); c.scale(s, s); shadow(c, -59, 61, 0, 3.6);
      seg(c, [[-56, -8], [34, -8]], '#2c3950', 4, 'butt');
      rbox(c, -60, -44, 88, 34, 2.5, bx, '#fff', 1.6); c.fillStyle = shade(bx, -0.2); c.fillRect(-58.8, -16, 85.6, 5); seg(c, [[-58, -41.5], [26.5, -41.5]], 'rgba(255,255,255,.7)', 1.2); for (const q of [-38, -16, 6]) seg(c, [[q, -42.5], [q, -16.5]], shade(bx, -0.12), 1);
      const P = [[31, -6], [31, -40], [33, -43, 37, -43], [50, -43], [53, -43, 54.5, -39], [59.5, -22], [60.2, -19, 60, -14], [59.5, -6]];
      poly(c, P, col); c.save(); path(c, P, true); c.clip(); c.fillStyle = shade(col, -0.28); c.fillRect(28, -13, 34, 8); c.fillStyle = shade(col, 0.4); c.fillRect(32, -41.5, 21, 1.4); c.restore(); poly(c, P, null, '#fff', 1.6);
      poly(c, [[41, -39.5], [51.5, -39.5], [56.5, -24], [41, -24]], '#16233a'); seg(c, [[38.5, -38], [38.5, -9]], shade(col, -0.3), 1.1); seg(c, [[43, -19], [47.5, -19]], '#0b1220', 1.5);
      c.fillStyle = '#fff6c2'; c.fillRect(57.2, -18, 2.6, 4); c.fillStyle = '#a83a48'; c.fillRect(-60.5, -19, 2.4, 6);
      for (const w of [-46, -33, 47]) carWheel(c, w, -7, 7, roll);
    });
  }
  /* a van, 84 units long (-42 to 42); the ambulance is the van in white with a red stripe, a cross and a light bar */
  function van(c, x, y, L, o = {}) {
    const s = L / 84, amb = !!o.ambulance, col = o.col || (amb ? '#f1f4f8' : '#4f7fe0'), roll = o.roll || 0;
    at(c, o, x, () => {
      c.translate(x, y); c.scale(s, s); shadow(c, -41, 43, 0);
      const P = [[-41, -6], [-41.5, -38], [-40.5, -40.5, -37, -40.5], [18, -40.5], [22, -40.5, 25, -36], [33, -22], [40.5, -20, 41.5, -14], [41.5, -6], [38, -4.5], [-38, -4.5]];
      poly(c, P, col); c.save(); path(c, P, true); c.clip(); c.fillStyle = amb ? '#d6dce6' : shade(col, -0.28); c.fillRect(-44, -10, 88, 6); if (amb) { c.fillStyle = '#e5484d'; c.fillRect(-44, -19, 88, 4.2); c.fillStyle = '#f2c94c'; c.fillRect(-44, -14.8, 88, 1.6); } else { c.fillStyle = shade(col, 0.4); c.fillRect(-40, -39, 58, 1.4); } c.restore(); poly(c, P, null, amb ? '#ffffff' : '#fff', 1.6);
      if (amb) { poly(c, P, null, '#9aa6b8', 0.8); }
      poly(c, [[16, -37.5], [21.5, -37.5], [30, -23.5], [16, -23.5]], '#16233a'); poly(c, [[2, -37], [13, -37], [13, -26], [2, -26]], '#16233a');
      if (!amb) for (const q of [-36, -21]) poly(c, [[q, -37], [q + 12, -37], [q + 12, -26], [q, -26]], '#16233a');
      seg(c, [[14.5, -39.5], [14.5, -7]], amb ? '#b8c2d1' : shade(col, -0.3), 1.1); seg(c, [[-5, -39.5], [-5, -7]], amb ? '#b8c2d1' : shade(col, -0.3), 1); seg(c, [[19, -20], [23.5, -20]], '#0b1220', 1.5);
      if (amb) {
        const cx = -22, cy = -29; c.fillStyle = '#e5484d'; c.fillRect(cx - 2.6, cy - 8, 5.2, 16); c.fillRect(cx - 8, cy - 2.6, 16, 5.2);
        const lit = o.lit ?? 0.6; rbox(c, 2, -44.5, 14, 4.6, 1.5, '#3a4b68', '#fff', 1); disc(c, 5.5, -42.2, 1.9, lit > 0.5 ? '#ff4d5e' : '#7a2a33'); disc(c, 12.5, -42.2, 1.9, lit > 0.5 ? '#4fa3ff' : '#2a3e70');
        if (lit > 0.5) { c.fillStyle = 'rgba(255,77,94,.28)'; c.beginPath(); c.arc(5.5, -42.2, 6, 0, TAU); c.fill(); }
      }
      c.fillStyle = '#fff6c2'; c.beginPath(); c.moveTo(37, -19); c.lineTo(41.4, -16.6); c.lineTo(37, -16.4); c.closePath(); c.fill(); c.fillStyle = '#a83a48'; c.fillRect(-41.8, -22, 2.4, 6);
      for (const w of [-26, 25]) carWheel(c, w, -7, 7, roll);
    });
  }
  /* a city bus, after the ball-on-a-bus demo: red shell with a darker roof band, dark skirt, white line, window frames; 7.66 m long */
  function bus(c, x, y, L, o = {}) {
    const D = 1.5, k = L / (7.66 + 2 * D), col = o.col || '#c03a48', roll = o.roll || 0;
    at(c, o, x, () => {
      c.translate(x - 0.45 * k, y); c.scale(k, k); const px = 1 / k, gl = Math.max(1.3 * px, 0.028);
      c.fillStyle = 'rgba(4,8,16,.45)'; c.beginPath(); c.ellipse(0.45, 0.02, 3.95 + D, 0.1, 0, 0, TAU); c.fill();
      const F = -0.86, shell = () => path(c, [[-3.3 - D, F + 0.62], [-3.38 - D, F - 2.2], [-3.38 - D, F - 2.52, -3.05 - D, F - 2.52], [3.5 + D, F - 2.52], [3.78 + D, F - 2.52, 3.88 + D, F - 2.3], [4.2 + D, F - 1.05], [4.28 + D, F - 0.7, 4.28 + D, F - 0.3], [4.26 + D, F + 0.62]], true);
      const WY = [F - 1.92, F - 0.98], door = [1.62 + D, 2.46 + D], a0 = -3.16 - D, a1 = 1.48 + D, n = 6, gp = 0.12, ww = (a1 - a0 - gp * (n - 1)) / n, wins = Array.from({ length: n }, (_, i) => [a0 + i * (ww + gp), a0 + i * (ww + gp) + ww]);
      shell(); c.fillStyle = col; c.fill(); c.save(); shell(); c.clip(); c.fillStyle = shade(col, -0.25); c.fillRect(-5 - D, F - 2.52, 10 + 2 * D, 0.14); c.fillStyle = '#16233a'; c.fillRect(-5 - D, F + 0.02, 10 + 2 * D, 0.8); c.fillStyle = '#e9eef6'; c.fillRect(-5 - D, F - 0.03, 10 + 2 * D, 0.06); c.fillStyle = shade(col, 0.3); c.fillRect(-5 - D, F - 2.36, 10 + 2 * D, 0.05); c.fillStyle = shade(col, -0.18); c.fillRect(-5 - D, F - 0.62, 10 + 2 * D, 0.16); c.restore();
      for (const [a, b] of wins) { rr(c, a, WY[0], b - a, WY[1] - WY[0], 0.1); if (o.cut) { c.save(); c.clip(); c.clearRect(a, WY[0], b - a, WY[1] - WY[0]); c.restore(); } else { c.fillStyle = '#1d2a44'; c.fill(); c.save(); rr(c, a, WY[0], b - a, WY[1] - WY[0], 0.1); c.clip(); c.fillStyle = '#2b3d60'; for (const q of [0.2, 0.62]) { c.beginPath(); c.moveTo(a + (b - a) * q, WY[1]); c.lineTo(a + (b - a) * (q + 0.1), WY[1]); c.lineTo(a + (b - a) * (q + 0.3), WY[0]); c.lineTo(a + (b - a) * (q + 0.2), WY[0]); c.closePath(); c.fill(); } c.fillStyle = '#3f66b0'; rr(c, a + 0.12, WY[1] - 0.3, 0.26, 0.3, 0.05); c.fill(); c.restore(); } rr(c, a, WY[0], b - a, WY[1] - WY[0], 0.1); c.strokeStyle = '#8fa3c2'; c.lineWidth = gl; c.stroke(); }
      rr(c, door[0], WY[0], door[1] - door[0], -WY[0] + F + 0.55, 0.06); c.fillStyle = o.cut ? 'rgba(29,42,68,.6)' : '#1d2a44'; c.fill(); c.strokeStyle = '#8fa3c2'; c.lineWidth = gl; c.stroke(); seg(c, [[(door[0] + door[1]) / 2, WY[0] + 0.05], [(door[0] + door[1]) / 2, F + 0.5]], '#8fa3c2', Math.max(1.1 * px, 0.022));
      path(c, [[2.95 + D, WY[0] - 0.05], [3.6 + D, WY[0] - 0.05], [4.08 + D, F - 1.02], [2.95 + D, F - 1.02]], true); c.fillStyle = '#1d2a44'; c.fill(); c.strokeStyle = '#8fa3c2'; c.lineWidth = gl; c.stroke();
      rbox(c, 2.98 + D, F - 2.44, 0.75, 0.26, 0.05, '#0b1220', '#8fa3c2', gl * 0.8); if (k > 14) { c.save(); c.translate(3.355 + D, F - 2.3); c.scale(px, px); label(c, '95', 0, 0, 0.18 * k, '#ffd60a'); c.restore(); }
      shell(); c.strokeStyle = '#fff'; c.lineWidth = 1.6 * px; c.stroke();
      c.fillStyle = '#fff6c2'; c.fillRect(4.08 + D, F - 0.5, 0.14, 0.2); c.fillStyle = '#ff5a6a'; c.fillRect(-3.42 - D, F - 0.6, 0.12, 0.26);
      for (const w of [-2.0 - D, 3.2 + D]) { c.save(); c.translate(w, -0.47); c.scale(px, px); carWheel(c, 0, 0, 0.47 * k, roll); c.restore(); }
    });
    return { k, floor: y - 0.86 * k, left: x - (3.83 + D) * k, right: x + (3.83 + D) * k };
  }
  /* a car seen from behind, in the banked-curve demo's blues: body, back window with two heads, lamps, a plate; w wide at the body */
  function rearCar(c, x, y, w, o = {}) {
    const s = w / 94, B = o.col || '#3f74d6', Bd = shade(B, -0.3), Bl = shade(B, 0.25);
    c.save(); c.globalAlpha *= o.a ?? 1; c.translate(x, y); c.rotate(-(o.ang || 0)); c.scale(s, s); c.lineJoin = 'round';
    c.fillStyle = 'rgba(4,8,16,.42)'; c.beginPath(); c.ellipse(0, 1, 52, 4, 0, 0, TAU); c.fill();
    for (const u of [-46, 30]) rbox(c, u, -19, 16, 19, 3, '#141c2a', '#3a4b68', 1.2);
    poly(c, [[-47, -10], [-48, -34], [-46, -39], [-31, -62], [31, -62], [46, -39], [48, -34], [47, -10], [40, -6], [-40, -6]], Bd, EDGE, 1.6);
    poly(c, [[-46, -38], [46, -38], [47.5, -14], [-47.5, -14]], B, null); poly(c, [[-31, -62], [31, -62], [44, -39], [-44, -39]], Bl, EDGE, 1.4);
    poly(c, [[-37.5, -41.5], [37.5, -41.5], [27.5, -58], [-27.5, -58]], '#12203a', '#9fb4d8', 1.3); for (const u of [-14, 14]) { disc(c, u, -50, 5, '#31486f'); rbox(c, u - 6, -46, 12, 5, 2, '#31486f', null); }
    for (const d of [-1, 1]) { rbox(c, d > 0 ? 30 : -44, -33, 14, 8, 2, o.brake ? '#ff3347' : '#c0364a', EDGE, 1); if (o.brake) { c.fillStyle = 'rgba(255,51,71,.3)'; c.beginPath(); c.arc(d * 37, -29, 12, 0, TAU); c.fill(); } }
    rbox(c, -12, -30, 24, 9, 1.5, '#e9eef6', '#7d8ba3', 1); label(c, 'PHYS', 0, -25.4, 6.4, '#1b2436');
    seg(c, [[-46, -14], [46, -14]], 'rgba(255,255,255,.5)', 1.2); rbox(c, -44, -14, 88, 6, 2, '#2b3448', EDGE, 1.2);
    let n = o.boxes || 0; for (let i = 0; n > 0.01; i++, n--) { const h = 14 * Math.min(1, n), yy = -62 - (i + 1) * 14 + (14 - h); rbox(c, -10, yy, 20, h, 1.5, '#c9a066', '#3a2a12', 1.2); seg(c, [[0, yy + 1], [0, yy + h - 1]], '#ecd8ae', 3, 'butt'); }
    c.restore();
  }
  /* a car seen from above: body, roof, windscreens, mirrors, wheels at the corners; heading ang */
  function topCar(c, x, y, L, ang, o = {}) {
    const s = L / 80, col = o.col || '#d9485f', dk = shade(col, -0.3), lt = shade(col, 0.35);
    c.save(); c.globalAlpha *= o.a ?? 1; c.translate(x, y); c.rotate(ang); c.scale(s, s); c.lineJoin = 'round';
    c.fillStyle = 'rgba(4,8,16,.35)'; rr(c, -38, -16, 82, 36, 9); c.fill();
    for (const [a, b] of [[-26, -19], [-26, 13], [22, -19], [22, 13]]) rbox(c, a, b, 12, 6, 2, '#0b1220', '#3a4b68', 1);
    rbox(c, -40, -17, 80, 34, 9, col, EDGE, 1.6); rbox(c, -38, -15, 76, 4, 2, lt, null); rbox(c, -38, 11, 76, 4, 2, dk, null);
    poly(c, [[-26, -12], [-17, -13.5], [-17, 13.5], [-26, 12]], '#16233a', EDGE, 1); poly(c, [[11, -13.5], [21, -12], [21, 12], [11, 13.5]], '#16233a', EDGE, 1);
    for (const d of [-1, 1]) poly(c, [[-16, d * 13.2], [10, d * 13.2], [10, d * 15.4], [-16, d * 15.4]], '#16233a', null);
    rbox(c, -17, -13, 28, 26, 4, shade(col, 0.12), EDGE, 1.2); rbox(c, -15, -11, 24, 4, 2, shade(col, 0.45), null); seg(c, [[21.5, -10], [38, -9]], dk, 1); seg(c, [[21.5, 10], [38, 9]], dk, 1);
    for (const d of [-1, 1]) poly(c, [[10, d * 16.5], [14, d * 16.5], [12, d * 20]], dk, EDGE, 1);
    if (o.open) { const g = o.open * 1.1, hx = 12, hy = 17; poly(c, [[hx, hy], [hx - 14 * Math.cos(g), hy + 14 * Math.sin(g)], [hx - 14 * Math.cos(g) + 1.5 * Math.sin(g), hy + 14 * Math.sin(g) + 1.5 * Math.cos(g)], [hx + 1.5 * Math.sin(g), hy + 1.5 * Math.cos(g)]], col, EDGE, 1.6); }
    for (const d of [-1, 1]) { disc(c, 38, d * 11, 2.4, '#fff6c2'); rbox(c, -40.5, d * 11 - 3, 2.5, 6, 1, '#c0364a', null); }
    c.restore();
  }
  /* a passenger coach after the frames-of-reference demo's train: silver body, roof band, blue stripe, windows, bogies. x = left end, y = top of the rail */
  function coach(c, x, y, L, o = {}) {
    const w = L, H = o.h || L * 0.27, r = H * 0.11, low = y - r * 2.2, roof = low - H, F = H * 0.78, nose = o.nose ? w * 0.12 : 0, body = o.col || '#c3cddc', lw = Math.max(1.2, H * 0.025), roll = o.roll || 0;
    c.save(); c.globalAlpha *= o.a ?? 1; c.lineJoin = c.lineCap = 'round';
    for (const q of [0.085, 0.705]) rbox(c, x + w * q, low - 3, w * 0.18, r * 1.4, 3, '#1f2a40', '#5d6d88', 1);
    const shape = [[x + 7, roof], [x + w - nose - 7, roof], ...(nose ? [[x + w - nose * 0.36, roof + F * 0.03, x + w - nose * 0.12, roof + F * 0.62], [x + w, roof + F * 0.96, x + w, roof + F + (H - F) * 0.35], [x + w - 1, low - 5]] : [[x + w, roof, x + w, roof + 7], [x + w, low - 7]]), [x + w - 2, low, x + w - 8, low], [x + 7, low], [x, low, x, low - 7], [x, roof + 7], [x, roof, x + 7, roof]];
    poly(c, shape, body); c.save(); path(c, shape, true); c.clip(); c.fillStyle = shade(body, -0.22); c.fillRect(x, roof, w, F * 0.06); c.fillStyle = o.stripe || '#22b8f0'; c.fillRect(x, roof + F + (H - F) * 0.36, w, Math.max(3, (H - F) * 0.14)); c.fillStyle = shade(body, -0.22); c.fillRect(x, low - (H - F) * 0.25, w, H); c.restore();
    const l = x + w * 0.03, u = w - nose * 1.08 - w * 0.06, n = Math.max(3, Math.round(u / (H * 0.75))), g = w * 0.022, v = (u - g * (n - 1)) / n;
    for (let i = 0; i < n; i++) { const a = l + i * (v + g); rr(c, a, roof + F * 0.2, v, F * 0.42, 4); if (o.cut) { c.save(); c.clip(); c.clearRect(a, roof + F * 0.2, v, F * 0.42); c.restore(); } else { c.fillStyle = '#2b4169'; c.fill(); c.save(); rr(c, a, roof + F * 0.2, v, F * 0.42, 4); c.clip(); c.fillStyle = '#3a5684'; c.beginPath(); c.moveTo(a + v * 0.2, roof + F * 0.62); c.lineTo(a + v * 0.42, roof + F * 0.62); c.lineTo(a + v * 0.72, roof + F * 0.2); c.lineTo(a + v * 0.5, roof + F * 0.2); c.closePath(); c.fill(); c.restore(); } rr(c, a, roof + F * 0.2, v, F * 0.42, 4); c.strokeStyle = '#5b6b84'; c.lineWidth = 1.2; c.stroke(); }
    if (nose) poly(c, [[x + w - nose * 0.95, roof + F * 0.12], [x + w - nose * 0.4, roof + F * 0.12, x + w - nose * 0.18, roof + F * 0.6], [x + w - nose * 0.95, roof + F * 0.6]], '#1d5f86', '#5b6b84', 1.1);
    poly(c, shape, null, '#f4f7fb', lw);
    for (const q of [0.12, 0.23, 0.74, 0.85]) { const cx = x + w * q, cy = y - r; disc(c, cx, cy, r, '#27324a', '#a9b6ca', lw); c.beginPath(); for (let i = 0; i < 5; i++) { const t = roll / r + i * TAU / 5; c.moveTo(cx, cy); c.lineTo(cx + r * 0.72 * Math.cos(t), cy + r * 0.72 * Math.sin(t)); } c.strokeStyle = '#8392ac'; c.lineWidth = 1.2; c.stroke(); }
    c.restore(); return { roof, low, floor: roof + F * 0.95 };
  }
  /* a diesel locomotive in the coach's style: long hood, cab at the front (right), stripes */
  function loco(c, x, y, L, o = {}) {
    const w = L, H = L * 0.36, r = H * 0.12, low = y - r * 2.1, roof = low - H, col = o.col || '#22b8f0', roll = o.roll || 0;
    c.save(); c.globalAlpha *= o.a ?? 1; c.lineJoin = 'round';
    rbox(c, x + w * 0.06, low - 2, w * 0.88, r * 1.2, 2, '#1f2a40', '#5d6d88', 1);
    const P = [[x + 2, low], [x + 2, roof + H * 0.3], [x + w * 0.64, roof + H * 0.3], [x + w * 0.64, roof + 4], [x + w * 0.66, roof, x + w * 0.7, roof], [x + w * 0.9, roof], [x + w * 0.96, roof + H * 0.05, x + w * 0.98, roof + H * 0.35], [x + w, low]];
    poly(c, P, col); c.save(); path(c, P, true); c.clip(); c.fillStyle = shade(col, -0.3); c.fillRect(x, low - H * 0.22, w, H); c.fillStyle = '#ffd23f'; c.fillRect(x, low - H * 0.3, w, H * 0.06); c.fillStyle = shade(col, 0.35); c.fillRect(x, roof + H * 0.32, w, 2); c.restore(); poly(c, P, null, EDGE, 1.6);
    rbox(c, x + w * 0.73, roof + H * 0.12, w * 0.18, H * 0.28, 3, '#16233a', '#9fb4d8', 1.1); for (let i = 0; i < 4; i++) seg(c, [[x + w * (0.1 + i * 0.12), roof + H * 0.42], [x + w * (0.1 + i * 0.12), roof + H * 0.62]], shade(col, -0.35), 2);
    rbox(c, x + w * 0.2, roof + H * 0.18, w * 0.08, H * 0.12, 2, '#3a4b68', EDGE, 1); disc(c, x + w * 0.985, low - H * 0.5, 2.2, '#fff6c2');
    for (const q of [0.14, 0.3, 0.7, 0.86]) Carts.wheel(c, x + w * q, y - r, r, roll / r);
    c.restore();
  }
  /* an open freight wagon with ribs and a label on its side */
  function wagon(c, x, y, L, o = {}) {
    const w = L, H = L * 0.34, r = H * 0.16, low = y - r * 2.1, roof = low - H, col = o.col || '#ffd60a', roll = o.roll || 0;
    c.save(); c.globalAlpha *= o.a ?? 1; c.lineJoin = 'round';
    rbox(c, x + w * 0.05, low - 2, w * 0.9, r * 1.1, 2, '#1f2a40', '#5d6d88', 1);
    const P = [[x, roof], [x + w, roof], [x + w * 0.96, low], [x + w * 0.04, low]];
    poly(c, P, col); c.save(); path(c, P, true); c.clip(); c.fillStyle = shade(col, -0.25); c.fillRect(x, low - H * 0.18, w, H); c.fillStyle = shade(col, 0.4); c.fillRect(x, roof + 1, w, 2.2); c.restore();
    for (const q of [0.2, 0.8]) seg(c, [[x + w * q, roof + 2], [x + w * (q < 0.5 ? q + 0.01 : q - 0.01), low - 2]], shade(col, -0.32), 2);
    poly(c, P, null, EDGE, 1.6); if (o.label) fitLabel(c, o.label, x + w / 2, roof + H * 0.45, Math.max(10, Math.min(14, H * 0.36)), w * 0.8, '#1b2230');
    for (const q of [0.2, 0.8]) Carts.wheel(c, x + w * q, y - r, r, roll / r);
    seg(c, [[x - 4, low - H * 0.25], [x, low - H * 0.25]], STEEL, 3, 'butt'); seg(c, [[x + w, low - H * 0.25], [x + w + 4, low - H * 0.25]], STEEL, 3, 'butt');
    c.restore();
  }

  /* ================= planes ================= */
  /* terminal-speed demo: a small high-wing plane flying right, about 8.4 m long. Here x, y is the middle of the fuselage and L its length in px */
  function plane(c, x, y, L, o = {}) {
    const k = L / 8.45, px = x + 0.53 * k, py = y, spin = o.spin || 0;
    at(c, o, x, () => {
      const P = q => [px + q[0] * k, py - q[1] * k], shape = (p, col, ed = '#fff', w = 1.6) => { c.beginPath(); p.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](...P(q))); c.closePath(); c.lineJoin = 'round'; c.fillStyle = col; c.fill(); if (ed) { c.strokeStyle = ed; c.lineWidth = w; c.stroke(); } };
      const red = o.col || '#e5484d';
      shape([[-4.5, 0.55], [-4.7, 1.75], [-4.05, 1.75], [-3.1, 0.6]], red); seg(c, [P([1.35, -0.7]), P([1.55, -1.2])], '#cfd8e6', Math.max(2, k * 0.09)); seg(c, [P([3, -0.45]), P([3.05, -1.2])], '#cfd8e6', Math.max(2, k * 0.09));
      for (const q of [[1.55, -1.22], [3.05, -1.22]]) disc(c, ...P(q), k * 0.23, '#1b2436', '#fff', 1.4);
      shape([[-4.6, 0.6], [-1.6, 0.8], [-0.7, 0.95], [1.5, 0.95], [2.15, 0.4], [3.35, 0.25], [3.55, 0], [3.4, -0.5], [2.6, -0.75], [-0.9, -0.75], [-4.5, 0.2]], '#dfe6f0'); shape([[-4.45, 0.42], [-1, 0.02], [3.52, 0.02], [3.48, -0.22], [-1, -0.22], [-4.5, 0.25]], red, null);
      shape([[0.75, 0.75], [1.4, 0.75], [1.88, 0.32], [0.75, 0.32]], '#3f77a8', '#5b6b84', 1.2); shape([[-1.55, 0.62], [-0.72, 0.72], [-0.72, 0.32], [-1.55, 0.32]], '#3f77a8', '#5b6b84', 1.2);
      shape([[-0.5, 0.8], [0.52, 0.8], [0.52, -0.66], [-0.5, -0.66]], o.door ? '#141b29' : '#c9d3e1', '#5b6b84', 1.4); if (!o.door) seg(c, [P([-0.4, 0.1]), P([-0.1, 0.1])], '#5b6b84', 1.4);
      seg(c, [P([0.62, -0.5]), P([1.35, 0.95])], '#aab6c8', Math.max(1.6, k * 0.07)); shape([[-0.35, 1.02], [1.75, 0.98], [1.85, 1.1], [1.6, 1.2], [0.3, 1.18]], red); shape([[-4.75, 0.52], [-3.75, 0.5], [-3.75, 0.62], [-4.7, 0.64]], '#cfd8e6', '#fff', 1.2);
      const h = 0.98 * Math.cos(spin); c.fillStyle = 'rgba(233,238,246,.2)'; c.beginPath(); c.ellipse(...P([3.68, 0]), k * 0.09, k * 1, 0, 0, TAU); c.fill(); seg(c, [P([3.68, h]), P([3.68, -h])], '#e9eef6', Math.max(2, k * 0.09)); disc(c, ...P([3.62, 0]), k * 0.13, red, '#fff', 1.2);
    });
  }
  function jet(c, x, y, L, o = {}) { const s = L / 66; at(c, o, x, () => Things.jet(c, x + 33 * s, y, s)); }
  /* flight-in-wind demo: a plane seen from straight above, 48 units long, nose up; here it heads along ang */
  function planeTop(c, x, y, L, ang, o = {}) {
    const s = L / 48, jet = !!o.jet, spin = o.spin || 0;
    c.save(); c.globalAlpha *= o.a ?? 1; c.translate(x, y); c.rotate(ang + Math.PI / 2); c.scale(s, s); c.lineJoin = c.lineCap = 'round';
    const sh = (q, col) => { c.beginPath(); q(c); c.closePath(); c.fillStyle = col; c.fill(); c.strokeStyle = INK; c.lineWidth = 1.2; c.stroke(); };
    for (const m of [-1, 1]) {
      if (jet) { sh(k => { k.moveTo(m * 2, -6); k.lineTo(m * 22, 9.5); k.lineTo(m * 22.6, 13.4); k.lineTo(m * 9, 7.6); k.lineTo(m * 2, 7); }, '#c3cfdb'); c.strokeStyle = 'rgba(50,70,95,.55)'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(m * 5, 5.6); c.lineTo(m * 21, 11.4); c.moveTo(m * 13, 8.6); c.lineTo(m * 13.6, 5); c.stroke(); poly(c, [[m * 20.6, 8.4], [m * 22, 9.5], [m * 22.6, 13.4], [m * 21.2, 12.8]], '#d8232f', null); sh(k => { k.moveTo(m * 7.4, -5.5); k.quadraticCurveTo(m * 9.3, -7.6, m * 11.2, -5.5); k.lineTo(m * 10.9, 2.6); k.lineTo(m * 7.8, 1.4); }, '#e9eff5'); c.fillStyle = '#26364b'; c.beginPath(); c.ellipse(m * 9.3, -5.9, 1.7, 0.9, 0, 0, TAU); c.fill(); }
      else { sh(k => { k.moveTo(m * 2, -4.5); k.lineTo(m * 22, -2.2); k.quadraticCurveTo(m * 24, 0, m * 22, 2.2); k.lineTo(m * 2, 3.8); }, '#c3cfdb'); c.strokeStyle = 'rgba(50,70,95,.55)'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(m * 12, 1.2); c.lineTo(m * 21.4, 0.7); c.stroke(); poly(c, [[m * 20, -2.5], [m * 22, -2.2], [m * 23.2, 0], [m * 22, 2.2], [m * 20, 2.4]], '#d8232f', null); sh(k => { k.moveTo(m * 8, -9); k.quadraticCurveTo(m * 9.6, -11, m * 11.2, -9); k.lineTo(m * 11, 3.6); k.lineTo(m * 9.6, 5.6); k.lineTo(m * 8.2, 3.6); }, '#e9eff5'); c.fillStyle = 'rgba(225,238,250,.38)'; c.beginPath(); c.ellipse(m * 9.6, -10.8, 6.2, 1.9, 0, 0, TAU); c.fill(); const w = 6 * Math.cos(spin); c.strokeStyle = '#1d2a3c'; c.lineWidth = 1.7; c.beginPath(); c.moveTo(m * 9.6 - w, -10.8); c.lineTo(m * 9.6 + w, -10.8); c.stroke(); }
      sh(k => { k.moveTo(m * 1, 17); k.lineTo(m * 8.6, 21); k.lineTo(m * 8.8, 23.4); k.lineTo(m * 1, 21.8); }, '#d5dee7');
    }
    sh(k => { k.moveTo(0, -24); k.bezierCurveTo(3.4, -21.5, 3.9, -17, 3.9, -12); k.lineTo(3.7, 10); k.quadraticCurveTo(3, 18, 0.9, 24); k.lineTo(-0.9, 24); k.quadraticCurveTo(-3, 18, -3.7, 10); k.lineTo(-3.9, -12); k.bezierCurveTo(-3.9, -17, -3.4, -21.5, 0, -24); }, '#f7fafc');
    c.fillStyle = '#1d2f45'; c.beginPath(); c.moveTo(-2.3, -18.7); c.quadraticCurveTo(0, -21.4, 2.3, -18.7); c.lineTo(1.8, -17); c.quadraticCurveTo(0, -18.3, -1.8, -17); c.closePath(); c.fill();
    c.strokeStyle = '#d8232f'; c.lineWidth = 1; for (const m of [-1, 1]) { c.beginPath(); c.moveTo(m * 2.5, -14); c.lineTo(m * 2.4, 11); c.stroke(); } c.fillStyle = '#5b7694'; for (let i = 0; i < 9; i++) for (const m of [-1, 1]) c.fillRect(m * 3.1 - 0.45, -12.5 + i * 2.6, 0.9, 1.3);
    poly(c, [[-0.9, 14.5], [0.9, 14.5], [1.1, 23.6], [-1.1, 23.6]], '#d8232f', INK, 0.8);
    c.restore();
  }
  /* crossing-a-river demo: a small boat seen from above with its driver; heading ang */
  function boatTop(c, x, y, L, ang, o = {}) {
    const size = L / 36, C = o.pale ? { hull: '#8d9bb3', deck: '#a3b0c6', floor: '#5c6980', plank: '#4d5970', seat: '#b6c1d3', rim: '#dfe6f0', line: '#39445a', vest: '#7787a3', strap: '#dfe6f0', skin: '#c3ccd9', hair: '#465068', motor: '#48536a', trim: '#cfd8e6' }
      : { hull: '#e08e2f', deck: '#efa94c', floor: '#8a5f36', plank: '#6d4827', seat: '#d9b680', rim: '#fff4df', line: '#3a2411', vest: '#d5402f', strap: '#ffd9a8', skin: '#e9b98f', hair: '#1c1817', motor: '#23282f', trim: '#e9eef6' };
    const hull = q => { const b = 8.4 + q, f = -20.5 - q * 1.3, r = 13 + q; c.beginPath(); c.moveTo(0, f); c.bezierCurveTo(3.6 + q * 0.4, -16.5, b, -9.5, b, -1.5); c.bezierCurveTo(b, 4.5, b - 0.5, 9, b - 1.3, r); c.quadraticCurveTo(0, r + 1.1, 1.3 - b, r); c.bezierCurveTo(0.5 - b, 9, -b, 4.5, -b, -1.5); c.bezierCurveTo(-b, -9.5, -3.6 - q * 0.4, -16.5, 0, f); c.closePath(); };
    c.save(); c.globalAlpha *= o.a ?? 1; c.translate(x, y); c.rotate(ang + Math.PI / 2); c.scale(size, size); c.lineJoin = c.lineCap = 'round';
    hull(1.7); c.fillStyle = 'rgba(6,28,44,.5)'; c.fill();
    c.fillStyle = C.motor; c.strokeStyle = C.trim; c.lineWidth = 0.7; c.beginPath(); c.moveTo(-2.6, 13); c.lineTo(2.6, 13); c.quadraticCurveTo(3.5, 16.4, 2.3, 19); c.quadraticCurveTo(0, 20.2, -2.3, 19); c.quadraticCurveTo(-3.5, 16.4, -2.6, 13); c.closePath(); c.fill(); c.stroke();
    hull(0); c.fillStyle = C.hull; c.fill(); c.strokeStyle = C.line; c.lineWidth = 2.5; c.stroke(); c.strokeStyle = C.rim; c.lineWidth = 1.35; c.stroke();
    hull(-2.1); c.fillStyle = C.floor; c.fill(); c.save(); c.clip(); c.strokeStyle = C.plank; c.lineWidth = 0.55; c.beginPath(); for (const a of [-4.2, -2.1, 0, 2.1, 4.2]) { c.moveTo(a, -18); c.lineTo(a, 13); } c.stroke();
    c.fillStyle = C.deck; c.strokeStyle = C.line; c.lineWidth = 0.8; c.beginPath(); c.moveTo(-9, -21); c.lineTo(9, -21); c.lineTo(9, -9.6); c.quadraticCurveTo(0, -6.6, -9, -9.6); c.closePath(); c.fill(); c.stroke();
    for (const b of [-4.2, 9]) { c.fillStyle = C.seat; c.fillRect(-9, b, 18, 3.1); c.lineWidth = 0.65; c.beginPath(); c.moveTo(-9, b); c.lineTo(9, b); c.moveTo(-9, b + 3.1); c.lineTo(9, b + 3.1); c.stroke(); } c.restore();
    const limb = (...q) => { for (const [k, w] of [[C.line, 2.7], [C.skin, 1.7]]) { c.strokeStyle = k; c.lineWidth = w; c.beginPath(); c.moveTo(q[0], q[1]); c.quadraticCurveTo(q[2], q[3], q[4], q[5]); c.stroke(); } };
    c.strokeStyle = C.line; c.lineWidth = 1.5; c.beginPath(); c.moveTo(0.4, 14); c.lineTo(2.6, 9.6); c.stroke(); limb(-3.9, 6.2, -5.3, 3.8, -3.5, 1.9); limb(3.9, 6.4, 5.4, 8.6, 2.8, 9.9);
    c.fillStyle = C.vest; c.strokeStyle = C.line; c.lineWidth = 0.8; c.beginPath(); c.ellipse(0, 6.4, 4.7, 2.9, 0, 0, TAU); c.fill(); c.stroke(); c.strokeStyle = C.strap; c.lineWidth = 0.9; c.beginPath(); c.moveTo(-3, 4.5); c.lineTo(-3, 8.3); c.moveTo(3, 4.5); c.lineTo(3, 8.3); c.stroke();
    c.fillStyle = C.skin; c.strokeStyle = C.line; c.lineWidth = 0.7; c.beginPath(); c.arc(0, 5, 2.6, 0, TAU); c.fill(); c.stroke(); c.fillStyle = C.hair; c.beginPath(); c.arc(0, 5.5, 2.5, Math.PI * 1.08, Math.PI * 1.92, true); c.quadraticCurveTo(0, 2.6, -2.4, 4.8); c.closePath(); c.fill();
    c.restore();
  }

  /* ================= the skydiver, from the terminal-speed demo ================= */
  const POSE = {
    door: { hip: [-6, 14], sh: [13, -19], hd: [21, -33], l1: [[14, 15], [3, 34]], l2: [[10, 20], [-7, 34]], a1: [[17, -3], [31, -13]], a2: [[27, -20], [31, -35]], tilt: 0 },
    fall: { hip: [-22, 0], sh: [16, 0], hd: [31, 3], l1: [[-40, 3], [-50, -12]], l2: [[-38, -4], [-46, -20]], a1: [[30, -1], [42, -15]], a2: [[28, -8], [36, -24]], tilt: 0 },
    hang: { hip: [-3, 18], sh: [2, -19], hd: [5, -34], l1: [[5, 36], [0, 54]], l2: [[1, 37], [-9, 53]], a1: [[17, -15], [25, -31]], a2: [[-12, -27], [-12, -44]], tilt: 0 },
  };
  const turned = (P, w) => { const co = Math.cos(w), si = Math.sin(w), R = ([a, b]) => [a * co - b * si, a * si + b * co], o = { tilt: w }; for (const k in P) if (k !== 'tilt') o[k] = typeof P[k][0] === 'number' ? R(P[k]) : P[k].map(R); return o; };
  const near = d => Math.atan2(Math.sin(d), Math.cos(d)), blend = (A, B, e, way, arms) => { const hip = A.hip.map((v, i) => mix(v, B.hip[i], e)), part = (fa, fb, a, b, from, leg) => { const p = Math.atan2(a[1] - fa[1], a[0] - fa[0]), q = Math.atan2(b[1] - fb[1], b[0] - fb[0]); let d = ((q - p) % TAU + TAU) % TAU; if (leg ? way < 0 : d > Math.PI) d -= TAU; let t = d * e; if (leg === 0 && arms !== undefined) { const h = near(Math.atan2(B.hd[1] - B.sh[1], B.hd[0] - B.sh[0]) - Math.atan2(A.hd[1] - A.sh[1], A.hd[0] - A.sh[0])); t = h * e + near(d - h) * arms; } const l = mix(Math.hypot(a[0] - fa[0], a[1] - fa[1]), Math.hypot(b[0] - fb[0], b[1] - fb[1]), e); return [from[0] + l * Math.cos(p + t), from[1] + l * Math.sin(p + t)]; };
    const sh = part(A.hip, B.hip, A.sh, B.sh, hip), two = (k, j, at, leg) => { const m = part(A[j], B[j], A[k][0], B[k][0], at, leg); return [m, part(A[k][0], B[k][0], A[k][1], B[k][1], m, leg)]; };
    return { hip, sh, hd: part(A.sh, B.sh, A.hd, B.hd, sh), l1: two('l1', 'hip', hip, 1), l2: two('l2', 'hip', hip, 1), a1: two('a1', 'sh', sh, 0), a2: two('a2', 'sh', sh, 0), tilt: mix(A.tilt, B.tilt, e) }; };
  function diver(x, cx, cy, s, P, m) {
    const limb = window.People ? People.limb : (q, p, w0, w1, col, e) => seg(q, p, col, (w0 + w1) / 2);
    const pk = mix(7, 24, (m - 45) / 65), dx = P.sh[0] - P.hip[0], dy = P.sh[1] - P.hip[1], L = Math.hypot(dx, dy), E = '#fff', SUIT = '#ff9f43', FAR = '#c9791f', e = 1.5; x.save(); x.translate(cx, cy); x.scale(s, s); x.lineJoin = x.lineCap = 'round';
    const part = (pth, fill, w = 3) => { x.beginPath(); pth(); x.closePath(); x.strokeStyle = E; x.lineWidth = w; x.stroke(); x.fillStyle = fill; x.fill(); };
    const flat = clamp(1 - Math.abs(P.l1[1][1] - P.l2[1][1]) / 3, 0, 1);
    const leg = (q, suit, boot) => { const [k, a] = q, l = Math.hypot(a[0] - k[0], a[1] - k[1]) || 1, d = [(a[0] - k[0]) / l, (a[1] - k[1]) / l], f = [mix(d[1] * 0.85 + d[0] * 0.4, 0.95, flat), mix(-d[0] * 0.85 + d[1] * 0.4, 0.03, flat)], toe = [a[0] + f[0] * 7.5, a[1] + f[1] * 7.5]; limb(x, [P.hip, k, a], 11, 7.4, suit, E, e); limb(x, [[a[0] - d[0] * 4.5, a[1] - d[1] * 4.5], [a[0] + d[0] * 0.6, a[1] + d[1] * 0.6], toe], 8.2, 6.2, boot, E, e); };
    const arm = (q, suit, glove) => { const [k, a] = q; limb(x, [P.sh, k, [mix(k[0], a[0], 0.86), mix(k[1], a[1], 0.86)]], 8.6, 6, suit, E, e); disc(x, a[0], a[1], 4, glove, E, 1.5); };
    leg(P.l2, FAR, '#20293a'); arm(P.a2, FAR, '#2b3750');
    x.save(); x.translate(...P.hip); x.rotate(Math.atan2(dy, dx)); part(() => { rr(x, 5, -5 - pk, 28, pk + 2, 5); }, '#33415c'); if (pk > 10) { x.strokeStyle = 'rgba(255,255,255,.5)'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(10, -5 - pk * 0.5); x.lineTo(28, -5 - pk * 0.5); x.stroke(); }
    part(() => { x.moveTo(-2, -5.6); x.quadraticCurveTo(L * 0.35, -6, L * 0.6, -7.8); x.quadraticCurveTo(L + 3, -8.4, L + 5.4, -3.4); x.lineTo(L + 5.4, 3.4); x.quadraticCurveTo(L + 1, 8, L * 0.62, 7.6); x.quadraticCurveTo(L * 0.3, 6, -2, 5.6); x.quadraticCurveTo(-8.5, 0, -2, -5.6); }, SUIT);
    x.strokeStyle = '#33415c'; x.lineWidth = 2.4; x.beginPath(); x.moveTo(L * 0.28, -5.6); x.quadraticCurveTo(L * 0.62, 5.4, L + 3.4, 2.2); x.stroke(); x.restore();
    leg(P.l1, SUIT, '#2b3750');
    limb(x, [[mix(P.sh[0], P.hd[0], 0.3), mix(P.sh[1], P.hd[1], 0.3)], [mix(P.sh[0], P.hd[0], 0.7), mix(P.sh[1], P.hd[1], 0.7)]], 7, 7, SKIN, E, e);
    x.save(); x.translate(...P.hd); x.rotate(P.tilt); const r = 9.3;
    part(() => { x.moveTo(-0.55 * r, 0.6 * r); x.quadraticCurveTo(-1 * r, 0, -0.7 * r, -0.7 * r); x.lineTo(0.8 * r, -0.5 * r); x.lineTo(0.88 * r, 0); x.quadraticCurveTo(1.12 * r, 0.24 * r, 1 * r, 0.32 * r); x.lineTo(0.88 * r, 0.36 * r); x.quadraticCurveTo(0.96 * r, 1 * r, 0.36 * r, 1.02 * r); x.quadraticCurveTo(-0.2 * r, 1.02 * r, -0.55 * r, 0.6 * r); }, SKIN);
    x.strokeStyle = '#33415c'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(-0.34 * r, 0.3 * r); x.lineTo(0.24 * r, 0.98 * r); x.stroke();
    part(() => { x.moveTo(0.98 * r, -0.3 * r); x.quadraticCurveTo(0.9 * r, -1.24 * r, -0.05 * r, -1.24 * r); x.quadraticCurveTo(-1.18 * r, -1.2 * r, -1.14 * r, -0.05 * r); x.quadraticCurveTo(-1.1 * r, 0.5 * r, -0.62 * r, 0.52 * r); x.lineTo(-0.2 * r, 0.4 * r); x.quadraticCurveTo(-0.06 * r, 0, 0.02 * r, -0.3 * r); }, '#e5484d', 2.6);
    x.strokeStyle = '#1b2436'; x.lineWidth = 1.9; x.beginPath(); x.moveTo(-1.02 * r, -0.12 * r); x.lineTo(0.42 * r, -0.1 * r); x.stroke(); rr(x, 0.32 * r, -0.36 * r, 0.62 * r, 0.52 * r, 2); x.fillStyle = '#9fd4ff'; x.fill(); x.strokeStyle = '#1b2436'; x.lineWidth = 1.6; x.stroke(); disc(x, 0.68 * r, -0.08 * r, 1.05, '#141b29', null);
    x.strokeStyle = '#141b29'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(0.46 * r, 0.56 * r); x.quadraticCurveTo(0.64 * r, 0.8 * r, 0.84 * r, 0.6 * r); x.stroke(); x.restore();
    arm(P.a1, SUIT, '#33415c');
    { const [k] = P.a1, l = Math.hypot(k[0] - P.sh[0], k[1] - P.sh[1]) || 1, u = [(k[0] - P.sh[0]) / l, (k[1] - P.sh[1]) / l], w = [-dx / L, -dy / L], q = [P.sh[0] + w[0] * 3.4, P.sh[1] + w[1] * 3.4]; x.strokeStyle = SUIT; x.lineWidth = 8.6; x.beginPath(); x.moveTo(P.sh[0] + u[0] * 2, P.sh[1] + u[1] * 2); x.lineTo(P.sh[0], P.sh[1]); x.lineTo(...q); x.stroke(); disc(x, P.sh[0] + w[0] * 1.2, P.sh[1] + w[1] * 1.2, 6, SUIT, null); }
    x.restore();
  }
  function canopy(x, cx, cy, s, o) {
    const e = clamp((o - 0.12) / 0.7, 0, 1), k = e * e * (3 - 2 * e), w = 84 * (0.09 + 0.91 * k + 0.07 * Math.sin(Math.PI * e) * e), h = mix(30, 56, k), rim = mix(-58, -98, clamp(o / 0.3, 0, 1)), n = 8, tip = i => { const a = Math.PI * i / n; return [-w * Math.cos(a), rim + w * 0.15 * Math.sin(a)]; }, rib = (i, a) => { const t = tip(i); return [t[0] * Math.sin(a), rim - h + (t[1] - rim + h) * (1 - Math.cos(a))]; };
    x.save(); x.translate(cx, cy); x.scale(s, s); x.lineJoin = 'round';
    for (let i = 0; i <= n; i++) seg(x, [tip(i), [i < n / 2 ? -3 : 5, -21]], 'rgba(233,238,246,.75)', 1.1);
    x.fillStyle = '#0d3a55'; x.beginPath(); x.ellipse(0, rim, w * 0.98, w * 0.13, 0, 0, TAU); x.fill();
    for (let i = 0; i < n; i++) { const A = tip(i), B = tip(i + 1), mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2 - Math.hypot(A[0] - B[0], A[1] - B[1]) * 0.42 - 2; x.beginPath(); x.moveTo(0, rim - h); for (let q = 1; q <= 12; q++) x.lineTo(...rib(i, Math.PI / 2 * q / 12)); x.quadraticCurveTo(mx, my, ...B); for (let q = 12; q >= 0; q--) x.lineTo(...rib(i + 1, Math.PI / 2 * q / 12)); x.closePath(); x.fillStyle = i % 2 ? '#e9eef6' : '#22b8f0'; x.fill(); x.strokeStyle = INK; x.lineWidth = 1.2; x.stroke(); }
    disc(x, 0, rim - h, 2.6, '#e9eef6', INK, 1); x.restore();
  }
  function skydiver(c, x, y, s, o = {}) {
    const tilt = o.tilt || 0, fall = turned(POSE.fall, tilt);
    const P = o.pose === 'door' ? POSE.door : o.pose === 'hang' ? POSE.hang : o.open !== undefined ? blend(fall, POSE.hang, smooth(o.open), -1, smooth(o.open * 5)) : fall;
    c.save(); c.globalAlpha *= o.a ?? 1; if ((o.dir || 1) < 0) { c.translate(x, 0); c.scale(-1, 1); c.translate(-x, 0); }
    if (o.chute > 0) canopy(c, x + s, y, s, o.chute); diver(c, x, y, s, P, o.m ?? 75); c.restore();
  }

  /* ================= lab mechanics ================= */
  const cart = (c, cx, y, w, o = {}) => { c.save(); c.globalAlpha *= o.a ?? 1; const r = Carts.lab(c, cx, y, w, o.h || w * 0.3, o.roll || 0, o.col); c.restore(); return r; };
  /* friction-up-close demo: a crate of four slats with grain, a post at each side, a paper label and a sole */
  function crate(c, x, y, s, o = {}) {
    const a = x - s / 2, b = y, sole = o.sole === undefined ? 'wood' : o.sole, nar = o.nar ?? s < 56, t = sole ? s * 0.12 : 0, top = b - s, h = s - t, p = s * 0.13, u = s / 84, IN = '#4a2d16';
    const part = (q, r, w, k, col, e = IN, l = Math.max(0.7, 1.1 * u)) => { c.fillStyle = col; c.fillRect(q, r, w, k); if (e) { c.strokeStyle = e; c.lineWidth = l; c.strokeRect(q, r, w, k); } }, pen = (P, col, w) => seg(c, P, col, Math.max(0.6, w * u)), dot = (q, r, k, col) => disc(c, q, r, Math.max(0.6, k * u), col);
    c.save(); c.globalAlpha *= o.a ?? 1; if (o.ang) { c.translate(x, y); c.rotate(o.ang); c.translate(-x, -y); }
    for (let i = 0; i < 4; i++) { const r = top + h * i / 4, k = h / 4; part(a, r, s, k, ['#c08b58', '#b57f4b', '#bf8853', '#b27a46'][i]); if (!nar) { const m = [0.2, 0.62, 0.3, 0.7][i]; pen([[a + p + 4 * u, r + k * 0.32], [a + s * (m + 0.12), r + k * 0.32]], '#9a6839', 0.9); pen([[a + s * (m + 0.02), r + k * 0.68], [a + s - p - 5 * u, r + k * 0.68]], '#9a6839', 0.9); } pen([[a + p, r + 1.2 * u], [a + s - p, r + 1.2 * u]], '#d3a272', 0.9); }
    for (const q of [a, a + s - p]) { part(q, top, p, h, '#a06c3c'); pen([[q + 1.6 * u, top + 2 * u], [q + 1.6 * u, top + h - 2 * u]], '#c18d5c', 1); for (let i = 0; i < 4; i++) for (const k of nar ? [0.5] : [0.32, 0.68]) dot(q + p / 2, top + h * (i + k) / 4, nar ? 1 : 1.1, '#e3d3bd'); }
    if (o.label) { const w = s * (nar ? 0.9 : 0.74), k = Math.max(nar ? 15 : 0, s * 0.3), m = top + h * 0.5; c.fillStyle = '#f4ead6'; rr(c, a + (s - w) / 2, m - k / 2, w, k, 2.5 * u); c.fill(); c.strokeStyle = IN; c.lineWidth = Math.max(0.7, 1.1 * u); c.stroke(); if (!nar) for (const q of [-1, 1]) for (const z of [-1, 1]) dot(a + s / 2 + q * (w / 2 - 3.2 * u), m + z * (k / 2 - 3.2 * u), 0.9, '#a58763'); fitLabel(c, o.label, a + s / 2, m + 0.5, nar ? Math.max(10, Math.min(12, s * 0.22)) : Math.max(12, 16.5 * Math.sqrt(u)), w - 4, '#2b1b0d'); }
    if (sole) { const col = { wood: '#8a5a2e', rub: '#1d222c', ice: '#a9bfd6' }[sole] || sole; part(a, b - t, s, t, col, null); if (sole === 'wood') { pen([[a + 6 * u, b - t * 0.6], [a + s * 0.44, b - t * 0.6]], '#6d4522', 0.9); pen([[a + s * 0.36, b - t * 0.32], [a + s - 7 * u, b - t * 0.32]], '#6d4522', 0.9); }
      if (sole === 'rub') for (let i = 1; i < (nar ? 7 : 12); i++) { const q = a + s * i / (nar ? 7 : 12); pen([[q, b - t * 0.72], [q, b - t * 0.24]], '#3a4150', 2.2); }
      if (sole === 'ice') { pen([[a + 2 * u, b - t + 2.4 * u], [a + s - 2 * u, b - t + 2.4 * u]], '#dfe7f1', 1.4); for (const q of [0.12, 0.37, 0.63, 0.88]) { dot(a + s * q, b - t * 0.42, 2.3, '#65718a'); dot(a + s * q, b - t * 0.46, 1.3, '#dfe7f1'); } }
      pen([[a, b - t], [a + s, b - t]], sole === 'wood' ? IN : '#1b202b', 1.3); }
    if (o.plate !== undefined) { const e = nar ? 4 : 7 * u; c.fillStyle = '#8d99ad'; rr(c, a + s - e, o.plate - e, e, 2 * e, 1.5 * u); c.fill(); c.strokeStyle = '#2b3242'; c.lineWidth = Math.max(0.7, u); c.stroke(); }
    c.strokeStyle = '#fff'; c.lineWidth = nar ? 1.4 : 1.8; c.strokeRect(a, top, s, s);
    c.restore();
  }
  /* a painted lab mass block, in the style of the spring bench's block and the slotted weights: a darker foot band, a light top strip, a white outline */
  function block(c, x, y, w, h, o = {}) {
    const col = o.col || '#ffd60a', r = Math.min(4, w * 0.08, h * 0.15);
    c.save(); c.globalAlpha *= o.a ?? 1; c.translate(x, y); if (o.ang) c.rotate(o.ang); c.lineJoin = 'round';
    if (o.hook) { c.strokeStyle = EDGE; c.lineWidth = 2; c.beginPath(); c.arc(0, -h - 4, 3.6, Math.PI * 1.05, Math.PI * 2.95); c.stroke(); rbox(c, -4, -h - 2.4, 8, 3, 1, STEEL, null); }
    rr(c, -w / 2, -h, w, h, r); c.fillStyle = col; c.fill(); c.save(); c.clip(); c.fillStyle = shade(col, -0.24); c.fillRect(-w / 2, -h * 0.24, w, h * 0.24); c.fillStyle = shade(col, 0.45); c.fillRect(-w / 2 + 2, -h + 2, w - 4, Math.max(1.6, h * 0.07)); c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(-w / 2 + w * 0.08, -h + 2, Math.max(1.5, w * 0.05), h * 0.7); c.restore();
    rr(c, -w / 2, -h, w, h, r); c.strokeStyle = '#fff'; c.lineWidth = o.lw || 1.8; c.stroke();
    if (o.label) fitLabel(c, o.label, 0, -h * 0.56, o.ls || Math.max(10, Math.min(15, h * 0.4)), w * 0.86, o.lc || '#1b2230');
    c.restore();
  }
  const BOOKS = [['#2f6fd6', 0.86, -1, 0, '#ffd98a'], ['#c2374a', 0.76, 2, 1], ['#1f8a5b', 0.9, 0, 0, '#f4ead6'], ['#8a4fc0', 0.8, -3, 0, '#ffd98a'], ['#d08a2c', 0.84, 2, 1], ['#22889a', 0.74, -2, 0, '#f4ead6'], ['#4a5bb5', 0.88, 1, 1], ['#b0466f', 0.78, -1, 0, '#ffd98a']];
  /* friction-up-close demo: one hardcover book lying flat */
  function book(c, mid, y, s, k, i, o = {}) {
    const nar = o.nar ?? s < 60, [col, wide, side, open, gold] = BOOKS[i % 8], w = s * wide, a = mid - w / 2 + side * s / 84, r = Math.min(k * 0.3, 3), dark = 'rgba(8,12,24,.38)', lite = 'rgba(255,255,255,.34)', bar = (q, v, l, h, f) => { c.fillStyle = f; c.fillRect(a + q, y + v, l, h); };
    if (open) { const t = Math.max(1.1, k * 0.2), n = nar ? 1 : 2.5; bar(0, 0, w, k, col); bar(0, t, w, k - 2 * t, dark); bar(n, t, w - 2 * n, k - 2 * t, '#f1e9d6'); for (const q of nar ? [0.5] : [0.36, 0.52, 0.68]) bar(n, k * q - 0.3, w - 2 * n, 0.6, '#b9ab8d'); bar(0, 0, w, t, col); bar(0, k - t, w, t, col); if (!nar) { bar(0, 0, w, 0.8, lite); bar(w * 0.76, t, 2.2, k - 2 * t, col); } c.strokeStyle = '#fff'; c.lineWidth = nar ? 0.8 : 1.1; c.strokeRect(a, y, w, k); return; }
    c.save(); rr(c, a, y, w, k, r); c.clip(); bar(0, 0, w, k, col); bar(0, k * 0.8, w, k * 0.2, dark); bar(0, k * 0.1, w, Math.max(0.7, k * 0.1), lite);
    for (const q of [0.1, 0.9]) { bar(w * q - (nar ? 0.8 : 1), 0, nar ? 1.6 : 2, k, gold); if (!nar) bar(w * q + (q < 0.5 ? 3 : -4), 0, 1, k, gold); }
    const l = [0.38, 0.3, 0.44, 0.34, 0.4, 0.48, 0.36, 0.42][i % 8] * w; bar(w * 0.2, k * 0.36, l, Math.max(1.2, k * 0.24), gold); if (!nar) { for (let q = 1; q < 6; q++) if ((q + i) % 3 === 0) bar(w * 0.2 + l * q / 6, k * 0.36, 1.6, k * 0.24, col); bar(w * 0.76, k * 0.36, k * 0.26, k * 0.24, gold); }
    c.restore(); c.strokeStyle = '#fff'; c.lineWidth = nar ? 0.8 : 1.1; rr(c, a, y, w, k, r); c.stroke();
  }
  /* ramp-and-friction demo: a wedge with a wooden (or ice) top board; top and bot are its two ends on the slope */
  function ramp(c, top, bot, o = {}) {
    const kind = o.kind || 'wood', base = o.base ?? bot[1], th = Math.atan2(bot[1] - top[1], bot[0] - top[0]), len = Math.hypot(bot[0] - top[0], bot[1] - top[1]), R = i => sd(i + 3);
    const body = { ice: '#4f86ad', wood: '#6f4a2a', plain: '#46536b' }[kind] || kind;
    c.save(); c.globalAlpha *= o.a ?? 1; const P = [top, bot, [bot[0], base], [top[0], base]]; poly(c, P, body); c.save(); path(c, P, true); c.clip();
    c.translate(top[0], top[1]); c.rotate(th);
    if (kind === 'ice') { c.fillStyle = '#d6f0fc'; c.fillRect(-20, 0, len + 40, 13); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2; c.beginPath(); for (let i = 0; i < 9; i++) { const q = len * (0.06 + 0.11 * i), n = 28 + 60 * R(i); c.moveTo(q, n); c.lineTo(q + 16, n + 10); c.lineTo(q + 24, n + 30); } c.stroke(); c.strokeStyle = '#8cc9e6'; c.lineWidth = 1.5; c.beginPath(); for (let i = 0; i < 12; i++) { const q = len * (i + R(i + 30)) / 12; c.moveTo(q, 4); c.lineTo(q + 13, 9); } c.stroke(); }
    else if (kind === 'wood') { c.fillStyle = '#c58c4e'; c.fillRect(-20, 0, len + 40, 14); c.strokeStyle = '#7d5027'; c.lineWidth = 1.6; c.strokeRect(-20, 0, len + 40, 14); c.beginPath(); for (let i = 1; i < 6; i++) { const q = len * i / 6; c.moveTo(q, 0); c.lineTo(q, 14); } c.stroke(); c.strokeStyle = 'rgba(110,66,28,.6)'; c.lineWidth = 1; c.beginPath(); for (let i = 0; i < 22; i++) { const q = len * R(i), n = 4 + 7 * R(i + 50); c.moveTo(q, n); c.lineTo(q + 14 + 16 * R(i + 9), n); } c.stroke(); c.strokeStyle = 'rgba(255,220,170,.10)'; c.lineWidth = 2; for (let n = 34; n < 420; n += 24) { c.beginPath(); c.moveTo(-20, n); c.lineTo(len + 300, n); c.stroke(); } }
    c.restore(); seg(c, [top, bot], { ice: '#fff', wood: '#e9bd86', plain: '#9fb0c8' }[kind] || EDGE, 2); poly(c, P, null, 'rgba(255,255,255,.25)', 1); c.restore();
  }
  /* spring bench demo's coiled spring, along any line: n turns of radius r, wire w thick; the far half of each turn is darker */
  function spring(c, x0, y0, x1, y1, o = {}) {
    const len = Math.hypot(x1 - x0, y1 - y0), r = o.r || 8, w = o.w || 2, n = o.n || 12;
    c.save(); c.globalAlpha *= o.a ?? 1; c.translate(x0, y0); c.rotate(Math.atan2(y1 - y0, x1 - x0));
    const lead = Math.min(8, len * 0.08), a = lead, b = len - lead, p = (b - a) / n, e = Math.min(r * 0.7, p * 0.6 + 1), q2 = q => [a + (q / TAU) * p + e * Math.cos(q) - e, -r * Math.sin(q)];
    const arcs = from => { c.beginPath(); for (let i = 0; i <= n; i++) for (let k = 0; k <= 8; k++) { const q = TAU * i + from + Math.PI * k / 8, pt = q2(clamp(q, 0, TAU * n)); k ? c.lineTo(...pt) : c.moveTo(...pt); } };
    const ed = (col, lw) => { c.strokeStyle = col; c.lineWidth = lw; c.stroke(); };
    c.lineCap = c.lineJoin = 'round'; arcs(Math.PI / 2); ed(INK, w + 1.6); arcs(Math.PI / 2); ed(o.back || '#7c8ca6', w * 0.92);
    arcs(-Math.PI / 2); ed(INK, w + 2); arcs(-Math.PI / 2); ed(o.col || '#c6d1e0', w); if (w > 1.8) { arcs(-Math.PI / 2); ed('rgba(255,255,255,.75)', w * 0.3); }
    for (const [u, v] of [[0, q2(0)], [len, q2(TAU * n)]]) { c.beginPath(); c.moveTo(u, 0); c.lineTo(...v); ed(INK, w + 1.8); c.beginPath(); c.moveTo(u, 0); c.lineTo(...v); ed(o.col || '#c6d1e0', w); }
    c.restore();
  }
  function stand(c, px, y, floor, h, k = 1) {
    rbox(c, px - 11 * k, floor - 5 * k, 30 * k, 5 * k, 1.5, '#46556e', '#a9b8ce', 1.2); rbox(c, px - 7 * k, floor - h, 5 * k, h - 5 * k, 2, '#8b9ab3', '#d6dfec', 1);
    rbox(c, px - 11 * k, y - 6 * k, 12 * k, 12 * k, 2, '#39465d', '#c3cfe2', 1.3); disc(c, px - 5 * k, y - 10 * k, 3 * k, '#566a88', '#c3cfe2', 1.1);
  }
  function airTrack(c, a, b, y, k = 1) {
    const w = b - a; for (const q of [0.04, 0.96]) { c.fillStyle = '#2a3448'; c.fillRect(a + w * q - 9, y + 8, 18, 5 * k); } c.fillStyle = '#3b4a62'; c.fillRect(a, y, w, 9 * k); c.fillStyle = '#93a3bd'; c.fillRect(a, y, w, 2); c.fillStyle = '#2b364a'; c.fillRect(a, y + 6.6 * k, w, 1); c.fillStyle = '#111a29'; for (let q = 6; q < w; q += 11) { c.beginPath(); c.arc(a + q, y + 4.4 * k, 1.05, 0, TAU); c.fill(); }
  }
  /* a spring scale: a ring, a brass barrel with a white face and marks, a red pointer, a hook */
  function springScale(c, x0, y0, x1, y1, o = {}) {
    const len = Math.hypot(x1 - x0, y1 - y0), w = o.w || Math.max(9, Math.min(14, len * 0.16)), v = clamp(o.v || 0, 0, 1);
    c.save(); c.globalAlpha *= o.a ?? 1; c.translate(x0, y0); c.rotate(Math.atan2(y1 - y0, x1 - x0)); c.lineJoin = c.lineCap = 'round';
    const ring = w * 0.42, b0 = ring * 2 + 1, b1 = len - w * 0.9;
    c.strokeStyle = INK; c.lineWidth = 4.2; c.beginPath(); c.arc(ring, 0, ring, 0, TAU); c.stroke(); c.strokeStyle = STEEL; c.lineWidth = 2.2; c.stroke();
    rbox(c, b0, -w / 2, b1 - b0, w, w * 0.3, '#e6a23c', INK, 1.4); c.fillStyle = shade('#e6a23c', -0.25); c.fillRect(b0 + 1, w * 0.22, b1 - b0 - 2, w * 0.26); c.fillStyle = shade('#e6a23c', 0.45); c.fillRect(b0 + 2, -w / 2 + 1.2, b1 - b0 - 4, 1.4);
    const f0 = b0 + w * 0.35, f1 = b1 - w * 0.35; rbox(c, f0, -w * 0.28, f1 - f0, w * 0.56, 1.5, '#f7f4ea', null);
    c.strokeStyle = '#4b5b74'; c.lineWidth = 0.9; c.beginPath(); for (let i = 0; i <= 10; i++) { const q = mix(f0 + 2, f1 - 2, i / 10); c.moveTo(q, -w * 0.28); c.lineTo(q, i % 5 ? -w * 0.08 : w * 0.02); } c.stroke();
    const pq = mix(f0 + 2, f1 - 2, v); seg(c, [[pq, -w * 0.3], [pq, w * 0.3]], '#e5484d', 2.2, 'butt');
    seg(c, [[b1, 0], [len - w * 0.42, 0]], INK, 3.6); seg(c, [[b1, 0], [len - w * 0.42, 0]], STEEL, 2);
    c.strokeStyle = INK; c.lineWidth = 3.8; c.beginPath(); c.arc(len - w * 0.42, w * 0.3, w * 0.3, -Math.PI / 2, Math.PI * 0.9); c.stroke(); c.strokeStyle = STEEL; c.lineWidth = 2; c.stroke();
    c.restore();
  }
  /* an elevator car like the elevator demo's: brushed panel walls, a lit ceiling, a floor number box, guide shoes, a cable */
  function elevator(c, x, y, w, h, o = {}) {
    const l = x - w / 2, t = y - h, R = Math.min(10, w * 0.08);
    c.save(); c.globalAlpha *= o.a ?? 1; c.lineJoin = 'round';
    if (o.rails) { for (const q of [l - 9, l + w + 5]) { c.fillStyle = '#2a3448'; c.fillRect(q, 0, 4, o.H || y + 200); c.fillStyle = '#5c6c88'; c.fillRect(q + 1, 0, 1.2, o.H || y + 200); } }
    seg(c, [[x, 0], [x, t - 6]], '#0b1220', 3.4); seg(c, [[x - 2, 0], [x - 2, t - 6]], '#8b9ab3', 1.2); seg(c, [[x + 2, 0], [x + 2, t - 6]], '#8b9ab3', 1.2);
    rbox(c, x - 12, t - 8, 24, 8, 2, '#3a475d', '#a9b8ce', 1.1);
    for (const [q, d] of [[l, -1], [l + w, 1]]) for (const v of [t + h * 0.12, y - h * 0.12]) { rbox(c, d < 0 ? q - 7 : q, v - 7, 7, 14, 2, '#3a475d', '#a9b8ce', 1); disc(c, q + d * 3.5, v, 2.2, '#8b9ab3'); }
    rbox(c, l, t, w, h, R, '#33435f', '#d6dfec', 2);
    c.save(); rr(c, l, t, w, h, R); c.clip();
    c.fillStyle = '#2b3a55'; c.fillRect(l, t, w, h); for (let i = 1; i < 3; i++) { c.fillStyle = 'rgba(255,255,255,.05)'; c.fillRect(l + w * i / 3 - 1, t + h * 0.14, 2, h * 0.78); }
    c.fillStyle = '#4a5d7e'; c.fillRect(l, t, w, h * 0.09); c.fillStyle = '#e9eef6'; c.fillRect(x - w * 0.28, t + h * 0.035, w * 0.56, Math.max(2, h * 0.025));
    c.fillStyle = '#1f2a40'; c.fillRect(l, y - h * 0.05, w, h * 0.05); c.fillStyle = '#8c9ab1'; c.fillRect(l, y - h * 0.05, w, 1.5);
    c.restore();
    if (o.floor !== undefined) { const bw = Math.max(18, w * 0.22); rbox(c, l + 6, t + h * 0.12, bw, Math.max(14, h * 0.1), 3, '#0b1220', '#75869f', 1); label(c, String(o.floor), l + 6 + bw / 2, t + h * 0.12 + Math.max(14, h * 0.1) / 2 + 0.5, Math.max(10, Math.min(14, h * 0.08)), '#ffd60a'); }
    rr(c, l, t, w, h, R); c.strokeStyle = '#d6dfec'; c.lineWidth = 2; c.stroke();
    c.restore();
  }
  /* a wooden sled: slatted deck on posts, steel runners curling up at the front, a rope eye */
  function sled(c, x, y, L, o = {}) {
    const s = L / 100, d = o.dir || 1;
    at(c, o, x, () => {
      c.translate(x, y); c.scale(s, s);
      c.fillStyle = 'rgba(4,8,16,.3)'; c.beginPath(); c.ellipse(0, 1.5, 48, 2.4, 0, 0, TAU); c.fill();
      for (const q of [-34, -10, 14, 36]) rbox(c, q - 2.5, -15, 5, 13, 1, '#6d4827', '#2b1b0d', 1);
      seg(c, [[-50, -2], [38, -2], [46, -2, 50, -8], [53, -14, 48, -17]], INK, 6); seg(c, [[-50, -2], [38, -2], [46, -2, 50, -8], [53, -14, 48, -17]], '#c6d1e0', 3.4); seg(c, [[-48, -3.2], [38, -3.2]], 'rgba(255,255,255,.7)', 1);
      rbox(c, -48, -22, 92, 8, 2, '#c08b58', '#2b1b0d', 1.4); c.fillStyle = '#a06c3c'; c.fillRect(-47, -16.5, 90, 2); for (const q of [-25, -2, 21]) seg(c, [[q, -21.5], [q, -14.5]], '#8a5a2e', 1.1); seg(c, [[-46, -20.4], [42, -20.4]], '#e3b07a', 1);
      disc(c, 48, -17, 2.6, null, INK, 3.4); disc(c, 48, -17, 2.6, null, STEEL, 1.6);
    });
    return [x + d * 48 * s, y - 17 * s];
  }

  /* ================= ice and hockey ================= */
  /* rink ice from the side: the electric-field-lines rink's colours. Optional boards behind, white with the red stripe and the yellow kick plate */
  function ice(c, x0, x1, y, h, o = {}) {
    c.save(); c.globalAlpha *= o.a ?? 1;
    if (o.boards) { const bh = o.bh || 34, top = y - bh; c.fillStyle = '#f7fafd'; c.fillRect(x0, top, x1 - x0, bh); c.fillStyle = '#ffd23f'; c.fillRect(x0, y - Math.max(4, bh * 0.2), x1 - x0, Math.max(4, bh * 0.2)); c.fillStyle = '#e5484d'; c.fillRect(x0, top, x1 - x0, Math.max(3, bh * 0.1)); seg(c, [[x0, top], [x1, top]], INK, 1.8, 'butt'); c.strokeStyle = '#c3cfdd'; c.lineWidth = 1.4; c.beginPath(); for (let q = x0 + 60; q < x1; q += 120) { c.moveTo(q, top + bh * 0.12); c.lineTo(q, y - bh * 0.2); } c.stroke(); seg(c, [[x0, y - Math.max(4, bh * 0.2)], [x1, y - Math.max(4, bh * 0.2)]], INK, 1.1, 'butt'); }
    c.fillStyle = '#e3f1f8'; c.fillRect(x0, y, x1 - x0, h); c.fillStyle = '#cde4f1'; c.fillRect(x0, y + h * 0.45, x1 - x0, h * 0.55); c.fillStyle = '#b9d6ea'; c.fillRect(x0, y + h * 0.8, x1 - x0, h * 0.2);
    c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 1.2; c.beginPath(); for (let i = 0, q = x0 + 10; q < x1 - 10; i++, q += 26 + 30 * sd(i)) { const v = y + h * (0.18 + 0.55 * sd(i + 40)), l = 10 + 18 * sd(i + 9); c.moveTo(q, v); c.lineTo(q + l, v + 1.5 * (sd(i + 3) - 0.5)); } c.stroke();
    c.strokeStyle = 'rgba(120,160,195,.45)'; c.lineWidth = 1; c.beginPath(); for (let i = 0, q = x0 + 24; q < x1 - 10; i++, q += 40 + 34 * sd(i + 70)) { const v = y + h * (0.3 + 0.5 * sd(i + 90)); c.moveTo(q, v); c.quadraticCurveTo(q + 12, v - 1.6, q + 24, v); } c.stroke();
    seg(c, [[x0, y], [x1, y]], '#ffffff', 2.4, 'butt'); seg(c, [[x0, y + 2.2], [x1, y + 2.2]], '#9ec5df', 1, 'butt');
    c.restore();
  }
  /* a rink from above: rounded corners, the boards in yellow and red, faint lines under the ice, scratches */
  function rinkTop(c, x, y, w, h, o = {}) {
    const R = Math.min(w, h) * 0.22, bt = Math.max(5, Math.min(w, h) * 0.03);
    c.save(); c.globalAlpha *= o.a ?? 1;
    rbox(c, x - bt, y - bt, w + 2 * bt, h + 2 * bt, R + bt, '#ffd23f', INK, 1.6); rbox(c, x - bt * 0.45, y - bt * 0.45, w + bt * 0.9, h + bt * 0.9, R + bt * 0.45, '#f7fafd', null);
    rbox(c, x, y, w, h, R, '#e3f1f8', INK, 1.4); c.save(); rr(c, x, y, w, h, R); c.clip();
    if (o.lines !== false) { seg(c, [[x + w / 2, y], [x + w / 2, y + h]], '#f6c9c9', Math.max(3, w * 0.012), 'butt'); for (const q of [0.34, 0.66]) seg(c, [[x + w * q, y], [x + w * q, y + h]], '#c6dbf6', Math.max(2.5, w * 0.01), 'butt'); ell(c, x + w / 2, y + h / 2, h * 0.16, h * 0.16, null, '#c6dbf6', 1.6); disc(c, x + w / 2, y + h / 2, 2.5, '#c6dbf6'); for (const a of [0.16, 0.84]) for (const b of [0.28, 0.72]) { ell(c, x + w * a, y + h * b, h * 0.12, h * 0.12, null, '#f6d3d3', 1.2); disc(c, x + w * a, y + h * b, 2, '#f6d3d3'); } }
    c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 1.1; c.beginPath(); for (let i = 0; i < 26; i++) { const a = x + w * sd(i + 5), b = y + h * sd(i + 50), l = 10 + 22 * sd(i + 8), g = sd(i + 21) * TAU; c.moveTo(a, b); c.quadraticCurveTo(a + l * 0.5 * Math.cos(g) + 3, b + l * 0.5 * Math.sin(g), a + l * Math.cos(g), b + l * Math.sin(g)); } c.stroke();
    c.restore(); c.restore();
  }
  /* a puck from the side (the electric-field-lines puck without its charge mark), or from above */
  function puck(c, x, y, r, o = {}) {
    c.save(); c.globalAlpha *= o.a ?? 1;
    if (o.top) { disc(c, x + 1.5, y + 2.5, r + 0.5, 'rgba(5,10,20,.35)'); disc(c, x, y, r, '#141922', '#e9eef6', Math.max(1.4, r * 0.12)); disc(c, x, y, r * 0.72, null, '#3a4252', Math.max(1, r * 0.08)); c.restore(); return; }
    const KY = 0.36, h = Math.max(3, r * 0.42);
    ell(c, x + 1, y + h * 0.15, r * 1.05, r * KY, 'rgba(20,40,70,.28)');
    c.beginPath(); c.ellipse(x, y - h, r, r * KY, 0, Math.PI, TAU); c.lineTo(x + r, y); c.ellipse(x, y, r, r * KY, 0, 0, Math.PI); c.closePath(); c.fillStyle = '#0d1117'; c.fill(); c.strokeStyle = '#e9eef6'; c.lineWidth = 1.3; c.stroke();
    c.strokeStyle = '#3a4252'; c.lineWidth = 1; c.beginPath(); for (let i = 1; i < 8; i++) { const a = x - r + 2 * r * i / 8; c.moveTo(a, y - h * 0.7 + (r * KY) * Math.sqrt(1 - ((a - x) / r) ** 2)); c.lineTo(a, y - h * 0.3 + (r * KY) * Math.sqrt(1 - ((a - x) / r) ** 2)); } c.stroke();
    ell(c, x, y - h, r, r * KY, '#2a313d', '#e9eef6', 1.3);
    c.restore();
  }
  /* a hockey stick: a wooden shaft with a dark graphic band and black tape at the knob, a curved blade taped in black with white tape lines, on the ice at (x, y) */
  function stick(c, x, y, L, ang, o = {}) {
    const bl = L * 0.27, bh = Math.max(5, L * 0.065), sw = Math.max(3.6, L * 0.034);
    at(c, o, x, () => {
      c.translate(x, y);
      const ux = -Math.cos(ang), uy = -Math.sin(ang), top = [L * ux, L * uy], heel = [-bh * 0.2, -bh * 0.75], P = t => [heel[0] + (top[0] - heel[0]) * t, heel[1] + (top[1] - heel[1]) * t];
      seg(c, [heel, top], INK, sw + 2.4, 'butt'); seg(c, [heel, top], '#c99a5c', sw, 'butt'); seg(c, [P(0.02), top], '#e8c48e', sw * 0.28, 'butt');
      seg(c, [P(0.16), P(0.36)], '#1b2436', sw, 'butt'); seg(c, [P(0.2), P(0.32)], '#e5484d', sw * 0.34, 'butt');
      seg(c, [P(0.86), top], INK, sw + 2.6, 'butt'); seg(c, [P(0.86), top], '#1b1f27', sw + 0.4, 'butt'); c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = 0.8; c.beginPath(); for (let t = 0.88; t < 0.99; t += 0.025) { const [a, b] = P(t); c.moveTo(a - uy * sw * 0.7, b + ux * sw * 0.7); c.lineTo(a + uy * sw * 0.7, b - ux * sw * 0.7); } c.stroke(); disc(c, ...top, sw * 0.66, '#1b1f27', INK, 1.2);
      const B = [[-bh * 0.55, -bh * 1.25], [bl * 0.55, -bh * 0.95], [bl * 0.92, -bh * 0.9, bl, -bh * 0.35], [bl * 1.02, 0.2, bl * 0.86, 0.5], [-bh * 0.1, 0.5], [-bh * 1.0, 0.4, -bh * 0.95, -bh * 0.55]];
      poly(c, B, '#1b1f27', INK, 1.6); c.save(); path(c, B, true); c.clip(); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = Math.max(1, bh * 0.16); c.beginPath(); for (let q = bh * 0.3; q < bl * 0.9; q += bh * 0.9) { c.moveTo(q, -bh * 1.4); c.lineTo(q + bh * 0.5, 0.8); } c.stroke(); c.fillStyle = 'rgba(255,255,255,.14)'; c.fillRect(-bh, -bh * 1.3, bl * 1.1, bh * 0.3); c.restore(); poly(c, B, null, '#e9eef6', 1.1);
    });
  }

  /* ================= running track ================= */
  function track(c, cx, cy, S, R, o = {}) {
    const sq = o.sq ?? 0.45, n = o.lanes || 4, lw = o.lw || Math.max(5, R * 0.12), RW = R + n * lw;
    const stadium = r => { c.beginPath(); c.moveTo(cx - S / 2, cy + r * sq); c.lineTo(cx + S / 2, cy + r * sq); c.ellipse(cx + S / 2, cy, r, r * sq, 0, Math.PI / 2, -Math.PI / 2, true); c.lineTo(cx - S / 2, cy - r * sq); c.ellipse(cx - S / 2, cy, r, r * sq, 0, -Math.PI / 2, Math.PI / 2, true); c.closePath(); };
    c.save(); c.globalAlpha *= o.a ?? 1;
    stadium(RW + lw * 0.6); c.fillStyle = '#2b5f3d'; c.fill();
    stadium(RW); c.fillStyle = '#b4553f'; c.fill(); c.strokeStyle = '#f1f5fb'; c.lineWidth = 2; c.stroke();
    c.save(); stadium(RW); c.clip(); c.fillStyle = '#9e4733'; c.beginPath(); c.ellipse(cx, cy + RW * sq * 0.7, S / 2 + RW, RW * sq * 0.5, 0, 0, TAU); c.fill(); c.restore();
    for (let i = 1; i < n; i++) { stadium(R + i * lw); c.strokeStyle = 'rgba(255,255,255,.72)'; c.lineWidth = 1.1; c.stroke(); }
    stadium(R); c.fillStyle = '#2f7a48'; c.fill(); c.strokeStyle = '#f1f5fb'; c.lineWidth = 2.4; c.stroke();
    c.save(); stadium(R - 2); c.clip(); for (let i = -6; i < 7; i++) { if (i % 2) continue; c.fillStyle = '#358552'; c.fillRect(cx + i * (S + 2 * R) / 12, cy - R, (S + 2 * R) / 12, 2 * R); } c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 1.2; c.strokeRect(cx - S * 0.42, cy - R * sq * 0.62, S * 0.84, R * sq * 1.24); seg(c, [[cx, cy - R * sq * 0.62], [cx, cy + R * sq * 0.62]], 'rgba(255,255,255,.45)', 1.2); ell(c, cx, cy, R * 0.22, R * 0.22 * sq, null, 'rgba(255,255,255,.45)', 1.2); c.restore();
    if (o.start !== false) { c.fillStyle = '#fff'; for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2 === 0) c.fillRect(cx - 3 + j * 3, cy + R * sq + i * (n * lw * sq) / 4, 3, (n * lw * sq) / 4); seg(c, [[cx, cy + R * sq], [cx, cy + RW * sq]], '#fff', 1); }
    c.restore();
    /* u from 0 to 1 anticlockwise on the screen from the start line, in lane i (0 inner) at its middle */
    const at2 = (u, lane = 0) => { const r = R + (lane + 0.5) * lw, per = 2 * S + TAU * r; let d = ((u % 1) + 1) % 1 * per; const seg1 = S / 2; if (d < seg1) return [cx + d, cy + r * sq]; d -= seg1; if (d < Math.PI * r) { const a = d / r; return [cx + S / 2 + r * Math.sin(a), cy + r * sq * Math.cos(a)]; } d -= Math.PI * r; if (d < S) return [cx + S / 2 - d, cy - r * sq]; d -= S; if (d < Math.PI * r) { const a = d / r; return [cx - S / 2 - r * Math.sin(a), cy - r * sq * Math.cos(a)]; } d -= Math.PI * r; return [cx - S / 2 + d, cy + r * sq]; };
    return { at: at2, outer: RW, inner: R };
  }

  /* ================= thermal ================= */
  /* a beaker in the coffee-for-mr-li lab style: pale glass with a dark rim, a spout, marks, a liquid with a paler top and a streak of shine */
  function beaker(c, x, y, w, h, o = {}) {
    const l = x - w / 2, r = x + w / 2, top = y - h, ry = w * 0.08, q = w * 0.08, f = clamp(o.fill ?? 0, 0, 1), liq = o.liquid || '#3a92ce', GL = 'rgba(196,214,240,.16)';
    c.save(); c.globalAlpha *= o.a ?? 1; c.lineJoin = c.lineCap = 'round';
    ell(c, x + w * 0.06, y + 1.5, w * 0.62, w * 0.07, 'rgba(4,8,18,.45)');
    const body = () => { c.beginPath(); c.moveTo(l, top); c.lineTo(l, y - ry); c.ellipse(x, y - ry, w / 2, ry, 0, Math.PI, 0, true); c.lineTo(r, top); };
    body(); c.closePath(); c.fillStyle = GL; c.fill(); ell(c, x, top, w / 2, ry, null, 'rgba(220,232,248,.55)', 1.2, Math.PI, TAU); ell(c, x, y - ry, w / 2 - 1, ry, null, 'rgba(220,232,248,.28)', 1, Math.PI, TAU);
    if (f > 0.01) { const lv = y - 2 - (h - 6) * f; c.save(); body(); c.closePath(); c.clip(); c.fillStyle = liq; c.globalAlpha *= 0.85; c.fillRect(l, lv, w, y - lv + 2); c.globalAlpha = (o.a ?? 1); c.restore(); ell(c, x, lv, w / 2 - 1.5, ry * 0.9, shade(liq, 0.3), shade(liq, 0.55), 1.1); }
    if (o.marks !== false) { c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 1.1; c.beginPath(); for (let i = 1; i <= 4; i++) { const v = y - ry - (h - ry) * i / 5, e = l + w * (i % 2 ? 0.22 : 0.3); for (let a = l + w * 0.1, j = 0; j <= 6; j++) { const px = mix(a, e, j / 6), py = v + ry * Math.sqrt(Math.max(0, 1 - ((px - x) / (w / 2)) ** 2)); j ? c.lineTo(px, py) : c.moveTo(px, py); } } c.stroke(); }
    c.strokeStyle = 'rgba(255,255,255,.38)'; c.lineWidth = Math.max(2, w * 0.035); c.beginPath(); c.moveTo(r - w * 0.12, top + h * 0.12); c.lineTo(r - w * 0.12, y - h * 0.2); c.stroke();
    body(); c.strokeStyle = '#dbe6f5'; c.lineWidth = 1.8; c.stroke(); ell(c, x, top, w / 2, ry, null, '#dbe6f5', 1.8, 0, Math.PI);
    if (o.spout !== false) { poly(c, [[l + 1, top - ry * 0.55], [l - w * 0.09, top - ry * 1.1], [l - w * 0.06, top + ry * 0.25], [l + 1, top + ry * 0.7]], 'rgba(196,214,240,.25)', '#dbe6f5', 1.6); }
    c.restore();
  }
  /* a thermometer as in the coffee demo: white tube with a dark edge, red bulb and column, marks */
  function thermometer(c, x, y, h, o = {}) {
    const tw = o.w || Math.max(5, h * 0.06), br = tw * 1.35, top = y - h, v = clamp(o.v ?? 0.3, 0, 1);
    c.save(); c.globalAlpha *= o.a ?? 1; c.lineJoin = c.lineCap = 'round';
    rbox(c, x - tw / 2, top, tw, h - br * 0.6, tw / 2, '#fbfdff', INK, 1.6); disc(c, x, y, br, '#e8394c', INK, 1.6);
    c.strokeStyle = '#4b5b74'; c.lineWidth = 0.9; c.lineCap = 'butt'; c.beginPath(); for (let i = 1; i <= 10; i++) { const q = mix(y - br * 1.4, top + tw, i / 10); c.moveTo(x + tw / 2, q); c.lineTo(x + tw * (i % 5 ? 0.15 : -0.15), q); } c.stroke();
    seg(c, [[x, y - br * 0.5], [x, mix(y - br * 1.2, top + tw, v)]], '#e8394c', tw * 0.48, 'round'); disc(c, x - br * 0.35, y - br * 0.35, br * 0.25, 'rgba(255,255,255,.55)');
    c.restore();
  }
  /* heating-curve demo's hot plate (Scenery.Glass.plate): dark top that glows, a slanted body, a dial and a readout */
  function hotplate(c, cx, y, w, o = {}) {
    const l = cx - w / 2, h = w * 0.24, a = clamp(o.glow || 0, 0, 1), dial = o.dial ?? a;
    c.save(); c.globalAlpha *= o.a ?? 1;
    if (a > 0.01) { const q = c.createRadialGradient(cx, y + 2, 2, cx, y + 2, w * 0.5); q.addColorStop(0, `rgba(255,120,40,${0.75 * a})`); q.addColorStop(1, 'rgba(0,0,0,0)'); c.save(); c.beginPath(); c.rect(l - w * 0.1, y - w * 0.5, w * 1.2, w * 0.5); c.clip(); c.fillStyle = q; c.fillRect(l - w * 0.1, y - w * 0.5, w * 1.2, w); c.restore(); }
    rbox(c, l + w * 0.02, y, w * 0.96, h * 0.24, 3, '#2a3448', null); if (a > 0.01) { c.save(); c.globalAlpha *= Math.min(1, 0.15 + a); rbox(c, l + w * 0.1, y + 0.5, w * 0.8, h * 0.15, 2, `hsl(${mix(8, 34, a)} 100% ${mix(38, 60, a)}%)`, null); c.restore(); } rbox(c, l + w * 0.02, y, w * 0.96, h * 0.24, 3, null, '#8798b3', 1.3);
    poly(c, [[l + w * 0.03, y + h * 0.24], [l + w * 0.97, y + h * 0.24], [l + w, y + h * 0.9], [l + w, y + h], [l, y + h], [l, y + h * 0.9]], '#47566f', '#9fb0c9', 1.4);
    for (const q of [0.08, 0.84]) rbox(c, l + w * q, y + h, w * 0.08, h * 0.1, 1, '#222b3b', null);
    const kx = l + w * 0.83, ky = y + h * 0.62, r = h * 0.26, t = mix(-2.3, 2.3, dial) - Math.PI / 2; disc(c, kx, ky, r, '#1c2535', '#c3cfe2', 1.3); seg(c, [[kx + r * 0.2 * Math.cos(t), ky + r * 0.2 * Math.sin(t)], [kx + r * 0.8 * Math.cos(t), ky + r * 0.8 * Math.sin(t)]], '#fff', 2);
    rbox(c, l + w * 0.09, y + h * 0.37, w * 0.5, h * 0.5, 3, '#0b1220', '#75869f', 1); if (o.word) label(c, o.word, l + w * 0.34, y + h * 0.63, Math.max(9, Math.min(14, h * 0.36)), a > 0.01 ? '#ffb27a' : '#8494ad', 'center', 700);
    c.restore(); return y + h * 1.1;
  }
  /* a Bunsen burner: heavy base, steel barrel with an air collar, gas tube, and a blue flame with a light core */
  function burner(c, x, y, s, o = {}) {
    const f = clamp(o.flame ?? 1, 0, 1), k = s / 60, t = o.t || 0;
    c.save(); c.globalAlpha *= o.a ?? 1; c.translate(x, y); c.scale(k, k); c.lineJoin = 'round';
    seg(c, [[-14, -6], [-30, -4], [-40, 0]], INK, 5.5); seg(c, [[-14, -6], [-30, -4], [-40, 0]], '#e27b3c', 3.2);
    poly(c, [[-15, 0], [-12, -8], [12, -8], [15, 0]], '#3a4b68', EDGE, 1.4); seg(c, [[-12, -6.6], [12, -6.6]], '#5b6f92', 1.4);
    rbox(c, -4, -46, 8, 40, 1.5, '#b8c4d4', INK, 1.3); c.fillStyle = '#e3eaf3'; c.fillRect(-2.6, -45, 1.6, 38); path(c, [[-5.6, -21], [0, -17.6, 5.6, -21], [5.6, -14.6], [0, -11.2, -5.6, -14.6]], true); c.fillStyle = '#7d8ba3'; c.fill(); c.strokeStyle = INK; c.lineWidth = 1.2; c.stroke(); path(c, [[-2, -18.6], [0, -17.4, 2, -18.6], [2, -15.8], [0, -14.6, -2, -15.8]], true); c.fillStyle = '#1b2436'; c.fill();
    if (f > 0.02) { const H = 38 * f, wob = Math.sin(t * 9) * 1.2; c.fillStyle = 'rgba(80,150,255,.18)'; c.beginPath(); c.ellipse(0, -46 - H * 0.45, 10 * Math.sqrt(f), H * 0.62, 0, 0, TAU); c.fill(); poly(c, [[-5.5, -46], [-6 - wob, -46 - H * 0.5, wob, -46 - H], [6 + wob, -46 - H * 0.5, 5.5, -46]], '#4f8cff', '#cfe0ff', 1.1); poly(c, [[-3, -46], [-3, -46 - H * 0.3, 0, -46 - H * 0.55], [3, -46 - H * 0.3, 3, -46]], '#bfe0ff', null); }
    c.restore();
  }
  function tripod(c, cx, y, w, h) {
    c.save(); c.lineJoin = c.lineCap = 'round'; const t = y - h;
    for (const [a, b] of [[-0.5, -0.38], [0.5, 0.38], [0.05, 0.02]]) { seg(c, [[cx + a * w, y], [cx + b * w, t]], INK, 4.4); seg(c, [[cx + a * w, y], [cx + b * w, t]], '#8b9ab3', 2.4); }
    rbox(c, cx - w * 0.46, t - 3, w * 0.92, 4, 1.5, '#8b9ab3', INK, 1.2); c.strokeStyle = 'rgba(200,210,225,.6)'; c.lineWidth = 0.8; c.beginPath(); for (let q = -0.42; q <= 0.42; q += 0.06) { c.moveTo(cx + q * w, t - 3); c.lineTo(cx + q * w, t + 1); } c.stroke();
    c.restore();
  }
  /* a ceramic mug in the coffee demo's shape (its EAR handle), opaque, with a drink and a rim seen a little from above */
  function mug(c, x, y, h, o = {}) {
    const w = h * 0.86, col = o.col || '#d9485f', k = o.side ?? 1, rx = w / 2, ry = w * 0.12, top = y - h, bot = y;
    c.save(); c.globalAlpha *= o.a ?? 1; c.lineJoin = c.lineCap = 'round';
    ell(c, x + w * 0.08, bot + 1, w * 0.62, w * 0.08, 'rgba(4,8,18,.45)');
    const E = [[0.455, 0.8], [0.66, 0.84], [0.68, 0.56], [0.62, 0.32], [0.435, 0.34]].map(([a, b]) => [x + k * a * w * 1.12, bot - b * h]);
    c.beginPath(); c.moveTo(...E[0]); c.bezierCurveTo(E[1][0], E[1][1], E[2][0] + k * w * 0.02, E[2][1], E[2][0], E[2][1]); c.bezierCurveTo(E[2][0], E[3][1], E[3][0], E[3][1], E[4][0], E[4][1]); c.strokeStyle = INK; c.lineWidth = w * 0.16 + 2.4; c.stroke(); c.strokeStyle = col; c.lineWidth = w * 0.16; c.stroke(); c.strokeStyle = shade(col, 0.35); c.lineWidth = w * 0.04; c.stroke();
    const body = () => { c.beginPath(); c.moveTo(x - rx, top); c.lineTo(x - rx * 0.94, bot - ry); c.ellipse(x, bot - ry, rx * 0.94, ry, 0, Math.PI, 0, true); c.lineTo(x + rx, top); c.closePath(); };
    body(); c.fillStyle = col; c.fill(); c.save(); body(); c.clip(); c.fillStyle = shade(col, -0.22); c.fillRect(x + rx * 0.35, top, rx, h + ry); c.fillStyle = shade(col, 0.32); c.fillRect(x - rx * 0.7, top + h * 0.15, w * 0.08, h * 0.62); c.fillStyle = shade(col, -0.35); c.beginPath(); c.ellipse(x, bot - ry, rx * 0.94, ry, 0, 0, Math.PI); c.lineTo(x - rx * 0.97, bot - ry * 2.2); c.ellipse(x, bot - ry * 2.2, rx * 0.97, ry, 0, Math.PI, 0, true); c.closePath(); c.fill(); c.restore();
    body(); c.strokeStyle = INK; c.lineWidth = 1.8; c.stroke();
    ell(c, x, top, rx, ry, shade(col, 0.5), INK, 1.8); ell(c, x, top + ry * 0.12, rx * 0.84, ry * 0.72, o.drink || '#6b3f22', null);
    if (o.drink !== false) ell(c, x - rx * 0.2, top + ry * 0.05, rx * 0.3, ry * 0.22, 'rgba(255,255,255,.22)');
    if (o.steam !== undefined) steam(c, x, top - 4, w * 0.6, o.steam);
    c.restore();
  }
  /* rising steam: three soft S-shaped wisps, like the coffee demo's */
  function steam(c, x, y, w, t = 0) {
    c.save(); c.lineCap = 'round';
    for (let i = 0; i < 3; i++) { const a = x + (i - 1) * w * 0.38, ph = t * 1.6 + i * 2.1, hh = w * 0.9; c.beginPath(); for (let j = 0; j <= 14; j++) { const u = j / 14; c.lineTo(a + Math.sin(u * 5 + ph) * w * 0.09, y - u * hh); } c.strokeStyle = 'rgba(10,16,29,.5)'; c.lineWidth = 4.6; c.stroke(); c.strokeStyle = 'rgba(214,226,240,.7)'; c.lineWidth = 2.6; c.stroke(); }
    c.restore();
  }
  /* a claw-foot bathtub seen a little from above: rolled rim, water inside, a tap, and four feet that meet the tub and stand on the floor at y */
  function bathtub(c, x, y, w, o = {}) {
    const h = w * 0.42, foot = w * 0.08, bot = y - foot, top = bot - h, rx = w / 2, ry = w * 0.07, col = o.col || '#e9eef6', wat = o.water || '#4f9fd6';
    c.save(); c.globalAlpha *= o.a ?? 1; c.lineJoin = c.lineCap = 'round';
    ell(c, x, y + 1, w * 0.48, w * 0.03, 'rgba(4,8,18,.45)');
    const fx = [-0.34, 0.34], fw = w * 0.05;
    const feet = (back) => { for (const q of fx) { const a = x + q * w * (back ? 0.82 : 1), b0 = bot - h * 0.18, d = q < 0 ? -1 : 1; c.beginPath(); c.moveTo(a - fw, b0); c.quadraticCurveTo(a - fw * 0.6 + d * fw * 0.3, bot + foot * 0.3, a - fw * 0.9 + d * fw * 0.8, y - foot * 0.45); c.lineTo(a + fw * 0.9 + d * fw * 0.8, y - foot * 0.45); c.quadraticCurveTo(a + fw * 0.6 + d * fw * 0.3, bot + foot * 0.3, a + fw, b0); c.closePath(); c.fillStyle = back ? '#8a6a2e' : '#c9a24a'; c.fill(); c.strokeStyle = INK; c.lineWidth = 1.4; c.stroke(); const bx = a + d * fw * 0.8; for (const e of [-0.7, 0, 0.7]) disc(c, bx + e * fw, y - foot * 0.32, fw * 0.42, back ? '#8a6a2e' : '#c9a24a', INK, 1.1); } };
    feet(true);
    const bowl = () => { c.beginPath(); c.moveTo(x - rx, top); c.bezierCurveTo(x - rx * 1.02, bot - h * 0.1, x - rx * 0.78, bot, x - rx * 0.5, bot); c.lineTo(x + rx * 0.5, bot); c.bezierCurveTo(x + rx * 0.78, bot, x + rx * 1.02, bot - h * 0.1, x + rx, top); c.closePath(); };
    bowl(); c.fillStyle = col; c.fill(); c.save(); bowl(); c.clip(); c.fillStyle = shade(col, -0.16); c.beginPath(); c.ellipse(x, bot + h * 0.15, rx * 1.1, h * 0.5, 0, 0, TAU); c.fill(); { const sh = Math.max(2, h * 0.05), v = top + h * 0.18, ey = q => ry * Math.sqrt(Math.max(0, 1 - (q / rx) ** 2)); c.beginPath(); for (let j = 0; j <= 12; j++) { const q = mix(-0.76, 0.24, j / 12) * rx; c.lineTo(x + q, v + ey(q)); } for (let j = 12; j >= 0; j--) { const q = mix(-0.76, 0.24, j / 12) * rx; c.lineTo(x + q, v + sh + ey(q)); } c.closePath(); c.fillStyle = 'rgba(255,255,255,.55)'; c.fill(); } c.restore();
    bowl(); c.strokeStyle = INK; c.lineWidth = 1.8; c.stroke();
    feet(false);
    ell(c, x, top, rx + 2, ry + 2.5, '#f7fafd', INK, 1.8); ell(c, x, top + 0.5, rx * 0.9, ry * 0.74, wat, INK, 1.1);
    c.save(); c.beginPath(); c.ellipse(x, top + 0.5, rx * 0.9, ry * 0.74, 0, 0, TAU); c.clip(); c.strokeStyle = 'rgba(220,240,255,.75)'; c.lineWidth = 1.2; c.beginPath(); for (const [a, b, l] of [[-0.5, -0.2, 0.2], [0.1, 0.25, 0.26], [0.35, -0.3, 0.16]]) { c.moveTo(x + a * rx, top + b * ry); c.quadraticCurveTo(x + (a + l / 2) * rx, top + b * ry - 2, x + (a + l) * rx, top + b * ry); } c.stroke(); c.restore();
    const tx = x + rx * 0.78; seg(c, [[tx, top - ry * 0.3], [tx, top - h * 0.34], [tx - w * 0.07, top - h * 0.34], [tx - w * 0.09, top - h * 0.2]], INK, 5.4); seg(c, [[tx, top - ry * 0.3], [tx, top - h * 0.34], [tx - w * 0.07, top - h * 0.34], [tx - w * 0.09, top - h * 0.2]], '#c6d1e0', 3.2); disc(c, tx + 5, top - h * 0.24, 3, '#c6d1e0', INK, 1.2);
    if (o.steam !== undefined) steam(c, x - rx * 0.2, top - 6, w * 0.3, o.steam);
    c.restore(); return { top, bot, rimY: top };
  }
  /* an ice cube as the heating-curve demo draws it: a pale see-through rounded square with highlights */
  function iceCube(c, x, y, s, o = {}) {
    const m = clamp(o.melt || 0, 0, 1), r = s * mix(0.16, 0.42, m);
    c.save(); c.globalAlpha *= o.a ?? 1; c.translate(x, y); c.rotate(o.ang || 0);
    rbox(c, -s / 2, -s / 2, s, s, r, 'rgba(170,214,240,.82)', 'rgba(242,250,255,.95)', 1.4); rbox(c, -s / 2 + s * 0.12, -s / 2 + s * 0.12, s * 0.76, s * 0.76, r * 0.7, null, 'rgba(255,255,255,.35)', 1);
    if (s > 9) { c.beginPath(); c.moveTo(-s * 0.3, -s * 0.1); c.quadraticCurveTo(-s * 0.3, -s * 0.32, -s * 0.08, -s * 0.32); c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = Math.max(1, s * 0.05); c.stroke(); c.beginPath(); c.moveTo(s * 0.06, s * 0.24); c.lineTo(s * 0.2, s * 0.02); c.lineTo(s * 0.3, s * 0.06); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1; c.stroke(); for (const [a, b] of [[-0.16, 0.18], [-0.05, 0.05], [0.12, -0.18]]) disc(c, a * s, b * s, Math.max(0.7, s * 0.03), 'rgba(255,255,255,.75)'); }
    c.restore();
  }
  /* heating-curve demo: particle colour from temperature (blue when cold, orange to red when hot) */
  const heat = T => { const k = clamp((T + 40) / 180, 0, 1); return `hsl(${k < 0.5 ? mix(205, 190, k * 2) : mix(50, 12, k * 2 - 1)} ${mix(85, 95, k)}% ${k < 0.5 ? 62 : 60}%)`; };
  function particle(c, x, y, r, o = {}) { c.save(); c.globalAlpha *= o.a ?? 1; disc(c, x, y, r, o.col || heat(o.T ?? 20), o.edge || 'rgba(255,255,255,.8)', Math.max(1.1, r * 0.14)); c.restore(); }

  /* ================= magnetism ================= */
  function magnet(c, x, y, w, h, o = {}) {
    const lp = o.left || 'S', rp = lp === 'N' ? 'S' : 'N', col = p => p === 'N' ? '#e5484d' : '#3b82f6';
    c.save(); c.globalAlpha *= o.a ?? 1; c.translate(x, y); if (o.ang) c.rotate(o.ang); c.lineJoin = 'round';
    const r = Math.min(3, h * 0.12);
    c.save(); rr(c, -w / 2, -h / 2, w, h, r); c.clip();
    [[lp, -1], [rp, 1]].forEach(([p, k]) => { const a = k < 0 ? -w / 2 : 0; c.fillStyle = col(p); c.fillRect(a, -h / 2, w / 2, h); c.fillStyle = shade(col(p), -0.25); c.fillRect(a, h * 0.22, w / 2, h * 0.28); c.fillStyle = shade(col(p), 0.38); c.fillRect(a, -h / 2 + 1.5, w / 2, Math.max(1.5, h * 0.1)); });
    seg(c, [[0, -h / 2], [0, h / 2]], 'rgba(10,16,29,.35)', 1, 'butt'); c.restore();
    rr(c, -w / 2, -h / 2, w, h, r); c.strokeStyle = '#fff'; c.lineWidth = o.lw || 2; c.stroke();
    if (o.letters !== false) { const s = Math.max(10, Math.min(w * 0.22, h * 0.6)); c.save(); if (o.ang) c.rotate(-o.ang); const ca = Math.cos(o.ang || 0), sa = Math.sin(o.ang || 0); for (const [p, k] of [[lp, -1], [rp, 1]]) label(c, p, k * w / 4 * ca, k * w / 4 * sa + 0.5, s, '#fff'); c.restore(); }
    c.restore();
  }
  /* a steel nail: flat head, a shank with a dark lower band and a bright streak, grip rings under the head, and a point */
  function nail(c, x0, y0, x1, y1, o = {}) {
    const L = Math.hypot(x1 - x0, y1 - y0), t = o.w || Math.max(4, L * 0.07), hw = t * 2.1, hd = t * 0.55, tip = t * 2.2, col = o.col || '#b8c2d0';
    c.save(); c.globalAlpha *= o.a ?? 1; c.translate(x0, y0); c.rotate(Math.atan2(y1 - y0, x1 - x0)); c.lineJoin = 'round';
    const S = [[hd, -t / 2], [L - tip, -t / 2], [L, 0], [L - tip, t / 2], [hd, t / 2]];
    poly(c, S, col, null); c.save(); path(c, S, true); c.clip(); c.fillStyle = shade(col, -0.3); c.fillRect(0, t * 0.12, L, t); c.fillStyle = shade(col, 0.55); c.fillRect(hd, -t * 0.32, L, Math.max(1, t * 0.18)); c.strokeStyle = shade(col, -0.42); c.lineWidth = 0.8; c.beginPath(); for (let q = hd + t * 0.6; q < hd + t * 3.2; q += t * 0.5) { c.moveTo(q, -t / 2); c.lineTo(q + t * 0.25, t / 2); } c.stroke(); c.restore(); poly(c, S, null, INK, 1.4);
    rbox(c, 0, -hw / 2, hd, hw, Math.min(1.6, hd * 0.4), shade(col, 0.15), INK, 1.4); c.fillStyle = shade(col, 0.55); c.fillRect(1, -hw / 2 + 1.5, Math.max(1, hd * 0.35), hw - 3);
    c.restore();
  }
  /* a drink can (12 cm tall, 6.6 cm wide): brushed aluminum with a narrower neck, rolled rims, a lid with its tab, a shine streak and a shaded side; o.kind 'soda' adds a label with a white wave.
     Seen a little from above, so every band wraps round the can: a ring at height v shows as the front half of an ellipse with the rims' shape (ry / rx), dipping in the middle.
     The label's edges, its wave and the plain can's bands are drawn on the surface (angle th round the can, 0 at the front), so pattern detail squeezes toward the sides;
     the label darkens toward both edges like the metal. o.turn (rad) turns the pattern round the can's axis for a can that rolls. o.ang tilts the whole can about its middle. */
  function can(c, x, y, w, h, o = {}) {
    const rx = w / 2, ry = w * 0.15, top = y - h, nk = rx * 0.84, nh = h * 0.07, soda = o.kind === 'soda', lab2 = o.col || '#d9485f', AL = '#c9d2de', turn = o.turn || 0;
    c.save(); c.globalAlpha *= o.a ?? 1; c.lineJoin = 'round'; if (o.ang) { c.translate(x, y - h / 2); c.rotate(o.ang); c.translate(-x, -(y - h / 2)); }
    const body = () => { c.beginPath(); c.moveTo(x - nk, top + ry * 0.8); c.lineTo(x - rx, top + ry * 0.8 + nh); c.lineTo(x - rx, y - ry * 1.2); c.quadraticCurveTo(x - rx, y - ry * 0.4, x - rx * 0.82, y - ry * 0.35); c.ellipse(x, y - ry * 0.35, rx * 0.82, ry * 0.7, 0, Math.PI, 0, true); c.quadraticCurveTo(x + rx, y - ry * 0.4, x + rx, y - ry * 1.2); c.lineTo(x + rx, top + ry * 0.8 + nh); c.lineTo(x + nk, top + ry * 0.8); c.closePath(); };
    /* a point on the can's surface: angle th round it (0 = front, ±π/2 = the sides), v = the height of that ring at the sides */
    const N = Math.max(16, Math.min(40, Math.round(w * 0.5))), TH = i => -Math.PI / 2 + Math.PI * i / N, P = (th, v) => [x + rx * Math.sin(th), v + ry * Math.cos(th)];
    const ring = (f, rev) => { for (let j = 0; j <= N; j++) { const i = rev ? N - j : j, q = TH(i); c.lineTo(...P(q, f(q))); } };
    const band = (f0, f1, col) => { c.beginPath(); ring(f0); ring(f1, true); c.closePath(); c.fillStyle = col; c.fill(); };
    const arc = (f, col, lw) => { c.beginPath(); ring(f); c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'butt'; c.stroke(); };
    const L0 = top + ry * 0.8 + nh + h * 0.07, L1 = y - ry * 1.3 - h * 0.035;
    body(); c.fillStyle = AL; c.fill(); c.save(); body(); c.clip();
    if (soda) {
      band(() => L0, () => L1, lab2);
      /* the white wave: an S round the front, the same thickness all the way (a cylinder keeps heights), squeezed toward the sides by the curve */
      const wc = q => top + h * (0.565 - 0.06 * Math.sin(2 * (q + turn) + 0.35)), wt = h * 0.045;
      band(q => wc(q) - wt, q => wc(q) + wt, '#fff');
      arc(() => L0, shade(lab2, -0.35), 1.1); arc(() => L1, shade(lab2, -0.35), 1.1);
    } else { band(() => top + h * 0.32, () => top + h * 0.38, '#b5c0ce'); band(() => top + h * 0.62, () => top + h * 0.65, '#b5c0ce'); }
    /* the curve where the neck meets the side, and where the side turns in to the base */
    arc(() => top + ry * 0.8 + nh, 'rgba(10,16,29,.28)', 1); arc(() => y - ry * 1.2, 'rgba(255,255,255,.35)', 1);
    /* shading: darker toward both edges (most on the right, away from the light), straight up and down as on any cylinder */
    c.fillStyle = 'rgba(10,16,29,.13)'; c.fillRect(x - rx, top, rx * 0.16, h + ry); c.fillStyle = 'rgba(10,16,29,.24)'; c.fillRect(x + rx * 0.42, top, rx * 0.6, h + ry); c.fillStyle = 'rgba(10,16,29,.12)'; c.fillRect(x + rx * 0.1, top, rx * 0.32, h + ry); c.fillStyle = 'rgba(10,16,29,.12)'; c.fillRect(x + rx * 0.84, top, rx * 0.2, h + ry);
    /* the shine streak, its ends on the same rings */
    const s0 = x - rx * 0.62, s1 = s0 + Math.max(1.6, w * 0.09), ey = (q, v) => v + ry * Math.sqrt(Math.max(0, 1 - ((q - x) / rx) ** 2)), v0 = top + ry * 0.8 + nh + ry * 0.3, v1 = y - ry * 1.5;
    c.beginPath(); c.moveTo(s0, ey(s0, v0)); c.lineTo(s1, ey(s1, v0)); c.lineTo(s1, ey(s1, v1)); c.lineTo(s0, ey(s0, v1)); c.closePath(); c.fillStyle = 'rgba(255,255,255,.6)'; c.fill();
    c.restore(); body(); c.strokeStyle = INK; c.lineWidth = 1.6; c.stroke();
    ell(c, x, top + ry * 0.8, nk, ry * 0.85, '#dfe6f0', INK, 1.6); ell(c, x, top + ry * 0.86, nk * 0.8, ry * 0.6, '#aeb8c6', null); rbox(c, x - nk * 0.1, top + ry * 0.45, nk * 0.44, ry * 0.5, ry * 0.22, '#e9eef6', '#6f7c90', 0.9); disc(c, x - nk * 0.32, top + ry * 0.9, Math.max(0.8, ry * 0.18), '#7d8899');
    c.restore();
  }

  /* ================= projectiles ================= */
  function dart(c, x, y, L, ang, o = {}) {
    const col = o.col || '#ffd60a', t = Math.max(3, L * 0.09);
    c.save(); c.globalAlpha *= o.a ?? 1; c.translate(x, y); c.rotate(ang); c.lineJoin = 'round';
    const a = -L / 2;
    for (const s of [-1, 1]) poly(c, [[a, 0], [a + L * 0.05, s * t * 1.8], [a + L * 0.3, s * t * 0.5], [a + L * 0.3, 0]], s < 0 ? col : shade(col, -0.25), INK, 1.2);
    seg(c, [[a + L * 0.02, 0], [a + L * 0.4, 0]], INK, t * 0.55 + 2); seg(c, [[a + L * 0.02, 0], [a + L * 0.4, 0]], '#e9eef6', t * 0.55);
    rbox(c, a + L * 0.38, -t / 2, L * 0.32, t, t / 2, '#d9a441', INK, 1.2); c.strokeStyle = '#8a6a2e'; c.lineWidth = 0.9; c.beginPath(); for (let q = a + L * 0.42; q < a + L * 0.67; q += Math.max(2.4, L * 0.03)) { c.moveTo(q, -t / 2 + 1); c.lineTo(q, t / 2 - 1); } c.stroke(); c.fillStyle = 'rgba(255,255,255,.45)'; c.fillRect(a + L * 0.4, -t * 0.32, L * 0.28, Math.max(1, t * 0.18));
    poly(c, [[a + L * 0.7, -t * 0.28], [L / 2, 0], [a + L * 0.7, t * 0.28]], '#dfe6f0', INK, 1.1);
    c.restore();
  }
  /* a lab dart launcher: a base plate and post, a pivot with a protractor arc, a barrel with a muzzle ring and an air tank with a gauge, aimed along ang; pivot (x, y); the base sits on o.floor */
  function dartGun(c, x, y, L, ang, o = {}) {
    const floor = o.floor ?? y + L * 0.5, t = Math.max(7, L * 0.12), D = Math.PI / 180;
    c.save(); c.globalAlpha *= o.a ?? 1; c.lineJoin = c.lineCap = 'round';
    rbox(c, x - L * 0.36, floor - t * 0.7, L * 0.72, t * 0.7, 2, '#3a4b68', EDGE, 1.4); c.fillStyle = '#4b5f80'; c.fillRect(x - L * 0.34, floor - t * 0.62, L * 0.68, t * 0.2);
    rbox(c, x - t * 0.32, y, t * 0.64, floor - y - t * 0.6, 1.5, '#5d6f92', EDGE, 1.3);
    const R = t * 1.9; c.beginPath(); c.moveTo(x, y); c.arc(x, y, R, -Math.PI / 2, 0); c.closePath(); c.fillStyle = 'rgba(36,52,79,.9)'; c.fill(); c.strokeStyle = '#8fa2c2'; c.lineWidth = 1.3; c.stroke();
    c.beginPath(); for (let d = 0; d <= 90; d += 10) { const q = Math.cos(d * D), sN = Math.sin(d * D), l = d % 30 ? R * 0.14 : R * 0.26; c.moveTo(x + (R - 1) * q, y - (R - 1) * sN); c.lineTo(x + (R - 1 - l) * q, y - (R - 1 - l) * sN); } c.strokeStyle = '#c3cfe2'; c.lineWidth = 1.1; c.stroke();
    c.translate(x, y); c.rotate(ang);
    rbox(c, -L * 0.42, t * 0.15, L * 0.38, t * 0.9, t * 0.45, '#d9485f', INK, 1.4); c.fillStyle = shade('#d9485f', 0.4); c.fillRect(-L * 0.38, t * 0.25, L * 0.3, Math.max(1.2, t * 0.12)); disc(c, -L * 0.16, t * 0.6, t * 0.32, '#f4f1e6', INK, 1.1); seg(c, [[-L * 0.16, t * 0.6], [-L * 0.16 + t * 0.2, t * 0.48]], '#e5484d', 1.2);
    rbox(c, -L * 0.3, -t / 2, L * 1.3, t * 0.78, t * 0.3, '#8fa1bb', INK, 1.5); c.fillStyle = '#6d7f9b'; c.fillRect(-L * 0.3 + 1, t * 0.02, L * 1.3 - 2, t * 0.22); c.fillStyle = '#e3eaf3'; c.fillRect(-L * 0.28, -t * 0.4, L * 1.24, Math.max(1.4, t * 0.12));
    rbox(c, L * 0.92, -t * 0.62, t * 0.6, t * 1.02, 2, '#3a475d', INK, 1.2); ell(c, L, -t * 0.11, t * 0.14, t * 0.34, '#0b1220', null);
    disc(c, 0, 0, t * 0.48, '#3a475d', EDGE, 1.4); disc(c, 0, 0, t * 0.16, EDGE);
    c.restore();
  }

  /* ================= optics ================= */
  function laser(c, x, y, L, ang, o = {}) {
    const col = o.col || '#ff5a6a', t = Math.max(10, L * 0.32);
    c.save(); c.globalAlpha *= o.a ?? 1; c.translate(x, y); c.rotate(ang); c.lineJoin = 'round';
    rbox(c, -L, -t / 2, L, t, 3, '#2c3950', EDGE, 1.5); c.fillStyle = '#243049'; c.fillRect(-L + 2, t * 0.12, L - 4, t * 0.34); c.fillStyle = '#4a5d7e'; c.fillRect(-L + 3, -t / 2 + 2, L - 6, Math.max(1.4, t * 0.1));
    for (let q = -L * 0.82; q < -L * 0.46; q += Math.max(3, L * 0.07)) seg(c, [[q, -t * 0.32], [q, t * 0.32]], '#16213a', 1.6, 'butt');
    rbox(c, -L * 0.28, -t * 0.22, L * 0.14, t * 0.24, 2, '#0b1220', null); disc(c, -L * 0.21, -t * 0.1, Math.max(1.4, t * 0.07), col);
    rbox(c, -4, -t * 0.36, 6, t * 0.72, 1.5, '#8b9ab3', EDGE, 1.1); disc(c, 2, 0, Math.max(2, t * 0.14), col, '#fff', 1);
    c.restore();
  }

  /* ================= guitar (assets/guitar.js: Guitar.still, Guitar.pegs and Guitar.string, adapted) ================= */
  const GTR_INK = '#14202e', FRET = n => 2 ** (-n / 12);
  const GPAL = {
    warm: { side: '#7a3f22', bind: '#fbeccb', trim: '#4a281a', top: ['#efb765', '#efb765'], band: '#e2a552', grain: '150,88,30', ga: 1, shine: 'rgba(255,240,200,.32)', guard: '#6b2f1c', spot: '#3d1a12', ring: '#1f7f86', dots: '#ffcf5c', hole: '#1c1113', inside: '#3b2118',
      bridge: '#54301f', bridgeHi: '#6d4129', bone: '#fff4dc', head: '#5b2f1e', headHi: '#6e3b25', board: '#3a2430', boardLo: '#2f1c28', inlay: '#f6e6c4', fret: '#d5dce3', button: '#fff1d2', shaft: '#c9d2dc', tuner: ['#8f9cab', '#e6ecf2', '#5d6876'], halo: null },
    calm: { side: '#4b3b32', bind: '#e6decd', trim: '#43352f', top: ['#c6a67a', '#ae8d61'], band: null, grain: '92,64,34', ga: 0.55, shine: 'rgba(255,240,215,.16)', guard: '#5a473c', spot: null, ring: '#ae8d61', dots: '#e6decd', hole: '#131a28', inside: '#1d2638',
      bridge: '#43352f', bridgeHi: '#4f4038', bone: '#e4ebf5', head: '#43352f', headHi: '#4d3e37', board: '#5a3f2e', boardLo: '#4c3426', inlay: '#efe5cf', fret: '#d7dee8', button: '#cdd8ea', shaft: '#a9bbd8', tuner: ['#8296b8', '#e4ebf5', '#43546f'], halo: '#dfe8f5' },
  };
  const GHALF = [[-0.311, 0], [-0.311, -0.64, -0.25, -1, -0.125, -1], [0.005, -1, 0.05, -0.655, 0.14, -0.645], [0.2, -0.64, 0.235, -0.755, 0.305, -0.755], [0.385, -0.755, 0.4454, -0.6, 0.4454, -0.28]];
  function guitar(c, x, y, S, o = {}) {
    const dir = o.dir || 1, V = 0.293 * S, sp = 0.0167 * S, r = 0.077 * S, h = 0.285 * S, bw = 0.0165 * S, L = o.lw ?? Math.max(1.1, S * 0.0062), detail = o.detail ?? 1, p = GPAL[o.pal] || GPAL.calm;
    const nutW = sp * 0.68, ys = (i, u) => (i - 2.5) * mix(sp, nutW, u), half = u => mix(sp, nutW, u) * 2.5 + sp * 0.36, hn = half(1), hy = hn * 1.62;
    const postL = i => { const q = [0, 1, 2].map(k => S + h * (0.27 + 0.265 * k)), a = i < 3 ? q[i] : q[5 - i]; return [a, (i < 3 ? -1 : 1) * hn * 0.92]; };
    const toPx = ([a, b]) => [x + dir * a, y + b], skip = [].concat(o.skip ?? []);
    const oval = (a, b, rx, ry = rx, t = 0) => { c.beginPath(); c.ellipse(a, b, Math.max(0.1, rx), Math.max(0.1, ry), t, 0, TAU); }, ink = (w, col = GTR_INK) => { c.strokeStyle = col; c.lineWidth = w; c.stroke(); }, fill = col => { c.fillStyle = col; c.fill(); };
    const rand = n => { let q = n * 7919 + 13; return () => { q = (q * 16807) % 2147483647; return q / 2147483647; }; };
    const outline = g => { const P = (u, v, s) => { const k = 1 + g / V; return [(u - 0.067) * S * (1 + g / (0.378 * S)) + 0.067 * S, v * V * k * s]; };
      c.beginPath(); c.moveTo(...P(...GHALF[0], 1)); for (const q of GHALF.slice(1)) c.bezierCurveTo(...P(q[0], q[1], 1), ...P(q[2], q[3], 1), ...P(q[4], q[5], 1));
      c.lineTo(...P(0.4454, -0.28, -1)); for (let i = GHALF.length - 1; i > 0; i--) { const q = GHALF[i], e = i > 1 ? GHALF[i - 1].slice(-2) : GHALF[0]; c.bezierCurveTo(...P(q[2], q[3], -1), ...P(q[0], q[1], -1), ...P(e[0], e[1], -1)); } c.closePath(); };
    const headShape = () => { c.beginPath(); c.moveTo(S, -hn); c.bezierCurveTo(S + h * 0.05, -hn, S + h * 0.06, -hy, S + h * 0.13, -hy); c.lineTo(S + h * 0.93, -hy * 1.08); c.quadraticCurveTo(S + h * 1.02, -hy * 1.06, S + h * 0.99, -hy * 0.7); c.quadraticCurveTo(S + h * 0.93, -hy * 0.35, S + h * 1.03, 0);
      c.quadraticCurveTo(S + h * 0.93, hy * 0.35, S + h * 0.99, hy * 0.7); c.quadraticCurveTo(S + h * 1.02, hy * 1.06, S + h * 0.93, hy * 1.08); c.lineTo(S + h * 0.13, hy); c.bezierCurveTo(S + h * 0.06, hy, S + h * 0.05, hn, S, hn); c.closePath(); };
    const e20 = FRET(20) * S, ne = half(FRET(20)), neck = () => { c.beginPath(); c.moveTo(e20, -ne); c.lineTo(S, -hn); c.lineTo(S, hn); c.lineTo(e20, ne); c.closePath(); };
    const peg = (cc, i, t = 0, tone) => { const sv = c; c = cc; c.save(); c.translate(x, y); c.scale(dir, 1); c.lineJoin = c.lineCap = 'round';
      const [a, b] = postL(i), s = i < 3 ? -1 : 1, yy = s * hy * 1.05, w = h * (0.052 + 0.05 * Math.abs(Math.cos(t))), bl = h * 0.17, rt = h * 0.062, y0 = yy + s * h * 0.075;
      c.beginPath(); c.moveTo(a, yy); c.lineTo(a, yy + s * h * 0.1); ink(h * 0.05 + L * 0.8); c.beginPath(); c.moveTo(a, yy); c.lineTo(a, yy + s * h * 0.1); ink(h * 0.05, p.shaft);
      rr(c, a - w, Math.min(y0, y0 + s * bl), w * 2, bl, Math.min(w, bl * 0.42)); fill(tone || p.button); ink(L * 0.75);
      if (detail && w > 4) { c.beginPath(); c.moveTo(a - w * 0.35, y0 + s * bl * 0.3); c.lineTo(a - w * 0.35, y0 + s * bl * 0.72); ink(Math.max(1, L * 0.5), 'rgba(40,50,70,.35)'); }
      oval(a, b, rt * 1.35); fill(p.tuner[0]); ink(L * 0.5); oval(a, b, rt * 0.8); fill(p.tuner[1]); ink(L * 0.4); c.save(); c.translate(a, b); c.rotate(t); c.beginPath(); c.moveTo(-rt * 0.55, 0); c.lineTo(rt * 0.55, 0); ink(Math.max(1, rt * 0.3), p.tuner[2]); c.restore(); c.restore(); c = sv; };
    const string = (cc, i, col, thick, wave) => { const sv = c; c = cc; c.save(); c.translate(x, y); c.scale(dir, 1); c.lineJoin = c.lineCap = 'round';
      const wound = i < 4, base = col || (wound ? '#e8b86d' : '#e9eff5'), n = wave ? 120 : 1, [a, b] = postL(i), tk = thick ?? Math.max(0.8, S * 0.0042 * (1.45 - i * 0.17)), edge = Math.max(1, S * 0.0035);
      const run = () => { c.beginPath(); c.moveTo(-bw * 1.12, ys(i, 0)); for (let j = 0; j <= n; j++) { const u = j / n; c.lineTo(u * S, ys(i, u) - (wave ? wave(u) : 0)); } c.lineTo(a, b); };
      run(); ink(tk + edge * 2, GTR_INK); run(); ink(tk, base); if (!col && wound && tk > 2.6 && detail) { c.setLineDash([1.3, 1.9]); c.lineCap = 'butt'; run(); ink(tk * 0.86, '#a8733a'); c.setLineDash([]); }
      c.restore(); c = sv; };
    const G = { S, V, dir, x, y, nut: x + dir * S, half, at: (i, u) => toPx([u * S, ys(i, u)]), pin: i => toPx([-bw * 1.12, ys(i, 0)]), post: i => toPx(postL(i)), peg, string };
    if (!c) return G;
    c.save(); c.globalAlpha *= o.a ?? 1; c.translate(x, y); c.scale(dir, 1); c.lineJoin = c.lineCap = 'round';
    /* the thin pale edge that the simulation puts round its guitar on the dark page */
    const e = o.halo ?? (p.halo ? Math.max(1, S * 0.003) : 0); if (e) { outline(L * 1.2); ink(L * 1.5 + e * 2, p.halo); neck(); ink(L + e * 2, p.halo); headShape(); ink(L + e * 2, p.halo); }
    /* rim, binding, purfling, top */
    outline(L * 1.2); fill(p.side); ink(L * 1.5); outline(-L * 0.2); fill(p.bind); outline(-L * 1.5); fill(p.trim);
    outline(-L * 2.1); if (p.top[0] === p.top[1]) fill(p.top[0]); else { const g = c.createLinearGradient(0, -V, 0, V); g.addColorStop(0, p.top[0]); g.addColorStop(1, p.top[1]); fill(g); }
    c.save(); outline(-L * 2.1); c.clip();
    if (p.band) { c.fillStyle = p.band; c.beginPath(); c.moveTo(-0.4 * S, 0.34 * V); c.bezierCurveTo(-0.1 * S, 0.66 * V, 0.1 * S, 0.3 * V, 0.5 * S, 0.44 * V); c.lineTo(0.5 * S, 1.2 * V); c.lineTo(-0.4 * S, 1.2 * V); c.fill(); }
    if (detail) { const q = rand(5); c.lineWidth = 1; for (let i = 0; i < 46; i++) { const gy = (i / 45 * 2 - 1) * V + (q() - 0.5) * 3, al = (0.10 + 0.16 * q()) * p.ga; c.strokeStyle = `rgba(${p.grain},${al})`; c.beginPath(); c.moveTo(-0.36 * S, gy); c.bezierCurveTo(-0.1 * S, gy + (q() - 0.5) * 5, 0.2 * S, gy + (q() - 0.5) * 5, 0.47 * S, gy + (q() - 0.5) * 3); c.stroke(); } }
    c.fillStyle = p.shine; c.beginPath(); c.moveTo(-0.27 * S, -0.62 * V); c.quadraticCurveTo(-0.2 * S, -0.93 * V, -0.08 * S, -0.92 * V); c.quadraticCurveTo(-0.18 * S, -0.8 * V, -0.225 * S, -0.55 * V); c.closePath(); c.fill();
    c.restore();
    /* pickguard below the hole */
    const hc = FRET(20) * S - r - 0.004 * S;
    c.beginPath(); c.moveTo(hc + r * 0.98, r * 0.62); c.bezierCurveTo(hc + r * 1.05, r * 1.25, hc + r * 0.6, r * 1.6, hc - r * 0.1, r * 1.92); c.bezierCurveTo(hc - r * 0.95, r * 2.2, hc - r * 1.5, r * 1.7, hc - r * 1.12, r * 1.05); c.quadraticCurveTo(hc - r * 0.95, r * 0.8, hc - r * 0.86, r * 0.5); c.closePath(); fill(p.guard);
    if (detail && p.spot) { c.save(); c.clip(); const q = rand(3); c.fillStyle = p.spot; for (let i = 0; i < 26; i++) { oval(hc + (q() * 2.7 - 1.6) * r, (0.5 + q() * 1.5) * r, r * (0.05 + 0.1 * q()), r * (0.04 + 0.05 * q()), q() * 3); c.fill(); } c.restore(); }
    ink(L * 0.6);
    /* rosette and hole */
    for (const [k, col] of [[1.36, p.trim], [1.32, p.ring], [1.2, p.bind], [1.15, p.trim], [1.1, p.bind], [1.05, p.trim]]) { oval(hc, 0, r * k); fill(col); }
    if (detail && r > 12) { c.fillStyle = p.dots; for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; c.save(); c.translate(hc + r * 1.26 * Math.cos(a), r * 1.26 * Math.sin(a)); c.rotate(a + Math.PI / 4); c.fillRect(-r * 0.028, -r * 0.028, r * 0.056, r * 0.056); c.restore(); } }
    oval(hc, 0, r); fill(p.hole); if (detail) { c.save(); c.clip(); c.fillStyle = p.inside; c.fillRect(hc - r, r * 0.25, r * 2, r); c.restore(); } oval(hc, 0, r); ink(L * 0.7);
    /* bridge, saddle and pins */
    const bh = sp * 6.6; c.beginPath(); c.moveTo(bw * 0.55, -bh); c.lineTo(bw * 0.55, bh); c.lineTo(-bw * 0.75, bh); c.quadraticCurveTo(-bw * 1.1, bh * 0.75, -bw * 1.15, bh * 0.62); c.quadraticCurveTo(-bw * 2.1, bh * 0.35, -bw * 2.1, 0); c.quadraticCurveTo(-bw * 2.1, -bh * 0.35, -bw * 1.15, -bh * 0.62); c.quadraticCurveTo(-bw * 1.1, -bh * 0.75, -bw * 0.75, -bh); c.closePath(); fill(p.bridge); ink(L * 0.8);
    if (detail) { c.save(); c.clip(); c.fillStyle = p.bridgeHi; c.fillRect(-bw * 2.2, -bh, bw * 1.1, bh * 2); c.restore(); }
    rr(c, -bw * 0.17, -sp * 3, bw * 0.34, sp * 6, bw * 0.15); fill(p.bone); ink(L * 0.4);
    for (let i = 0; i < 6; i++) { oval(-bw * 1.12, ys(i, 0), Math.max(1.1, sp * 0.26)); fill(p.bone); ink(L * 0.4); }
    /* head */
    headShape(); fill(p.head); c.save(); c.clip(); if (detail) { c.fillStyle = p.headHi; c.beginPath(); c.moveTo(S, -hy * 1.2); c.lineTo(S + h * 1.1, -hy * 1.2); c.lineTo(S + h * 1.1, -hy * 0.1); c.quadraticCurveTo(S + h * 0.5, hy * 0.15, S, -hy * 0.2); c.fill(); } c.restore(); headShape(); ink(L);
    /* neck: fretboard, inlays, frets, nut. The calm fretboard is a dark wood brown (rosewood) a shade lighter than the head, so on the navy card it still reads as a neck */
    neck(); fill(p.board); c.save(); c.clip(); c.fillStyle = p.boardLo; c.fillRect(e20, ne * 0.35, S, ne); c.restore();
    for (const n of [3, 5, 7, 9, 12, 15, 17]) { const a = (FRET(n) + FRET(n - 1)) / 2 * S, d = Math.min(sp * 0.3, (FRET(n - 1) - FRET(n)) * S * 0.3); for (const q of n === 12 ? [-sp * 0.96, sp * 0.96] : [0]) { oval(a, q, d); fill(p.inlay); } }
    c.lineCap = 'butt'; for (let n = 1; n <= 20; n++) { const a = FRET(n) * S, q = half(FRET(n)); c.beginPath(); c.moveTo(a, -q); c.lineTo(a, q); ink(clamp(0.0042 * S, 1, 3.4), p.fret); }
    c.lineCap = 'round'; neck(); ink(L); rr(c, S - 1, -hn, Math.max(3, 0.013 * S), hn * 2, 2); fill(p.bone); ink(L * 0.6);
    c.restore();
    if (o.pegs !== false) for (let i = 0; i < 6; i++) if (i !== o.skipPeg) peg(c, i, o.turn ? o.turn(i) : 0, o.tone && o.tone(i));
    if (o.strings !== false) for (let i = 0; i < 6; i++) if (!skip.includes(i)) string(c, i);
    return G;
  }

  /* ================= loudspeaker: a bookshelf speaker, in the demos' flat two-tone style ================= */
  /* view 'front': x = middle, y = the floor or bench under its feet, w wide, o.h tall (2.4 w); a woofer (steel rim, rubber surround, cone with a ring, dust cap) low and a dome tweeter high.
     view 'above': seen from above for a floor plan, the camera a little toward the way it faces (o.dir), so the top and the front face show and nothing else.
       x = the front edge of its base on the floor, y = its middle, w = its width across (px), o.d its depth (0.45 w), o.h its height (0.8 w). Heights lean back by half
       (a point h px up is drawn h/2 px toward the back), so the front face is a strip o.h/2 wide with the woofer on it as a narrow ellipse.
     view 'side': seen from the side, facing o.dir: ring magnet, frame and cone (the sound waves demo's); x = the rim, y = the middle, w = the rim's height.
     o.col cabinet colour (default the lab's dark blue; '#a9744a' is wood), o.push (cone pushed out, -1 to 1). Returns { cone: [px, py] } (the dust cap), and for 'above' top (the x of the top's front edge) */
  function speaker(c, x, y, w, o = {}) {
    const col = o.col || '#34405a', band = shade(col, -0.25), lite = shade(col, 0.15), edge = o.edge || '#dfe6f2', v = o.view || 'front', dir = o.dir || 1, push = clamp(o.push || 0, -1, 1);
    const woofer = (cx, cy, rx, ry) => { const p = Math.max(0.8, Math.min(rx, ry) * 0.06), d = rx < ry ? -1 : 0, sh = push * rx * 0.12;
      ell(c, cx, cy, rx + p, ry + p, '#aebacb', INK, 1.2); ell(c, cx, cy, rx - p * 0.6, ry - p * 0.6, '#0b1220'); ell(c, cx + sh, cy, rx * 0.8, ry * 0.8, '#3a4660', '#56637e', 1.2);
      ell(c, cx + sh * 1.4, cy, rx * 0.55, ry * 0.55, null, '#2c3650', 1.2); ell(c, cx + sh * 1.8, cy, rx * 0.28, ry * 0.28, '#56637e', INK, 1); ell(c, cx + sh * 1.8 + rx * 0.1 * d, cy - ry * 0.1, Math.max(0.6, rx * 0.08), Math.max(0.6, ry * 0.08), 'rgba(255,255,255,.35)'); return [cx + sh * 1.8, cy]; };
    return at(c, o, x, () => {
      if (v === 'side') { const m = w / 38, sx = x; /* the sound waves demo's speaker, scaled so the rim is w tall */
        rbox(c, sx - 30 * m, y - 9 * m, 9 * m, 18 * m, 2, '#3a4660', '#aebcd4', 1.3); c.fillStyle = '#56637e'; c.fillRect(sx - 28.5 * m, y - 7.5 * m, 6 * m, 2);
        rbox(c, sx - 22 * m, y - 12 * m, 6 * m, 24 * m, 1.5, '#5b6c88', '#c3cfe2', 1.2);
        const f = push * 3 * m, q = [[sx - 17 * m + f, y - 6.5 * m], [sx - 1 + f, y - 19 * m], [sx - 1 + f, y + 19 * m], [sx - 17 * m + f, y + 6.5 * m]];
        poly(c, q, '#ff9f43'); poly(c, [[sx - 17 * m + f, y + 2 * m], [sx - 1 + f, y + 8 * m], [sx - 1 + f, y + 19 * m], [sx - 17 * m + f, y + 6.5 * m]], '#d9822b'); poly(c, [[sx - 17 * m + f, y - 6.5 * m], [sx - 1 + f, y - 19 * m], [sx - 1 + f, y - 15.5 * m], [sx - 17 * m + f, y - 4.5 * m]], '#ffc58a');
        poly(c, q, null, EDGE, 1.4); seg(c, [[sx, y - 19 * m], [sx, y + 19 * m]], INK, 5 * m); seg(c, [[sx, y - 19 * m], [sx, y + 19 * m]], '#2c3950', 3 * m); c.beginPath(); c.ellipse(sx - 16 * m + f, y, 2.4 * m, 5 * m, 0, -Math.PI / 2, Math.PI / 2); c.fillStyle = '#3a4660'; c.fill();
        return { cone: [x, y] }; }
      if (v === 'above') { const d = o.d ?? w * 0.45, h = o.h ?? w * 0.8, q = h / 2, t = y - w / 2, f0 = x - q, b0 = x - d - q, r = Math.min(w * 0.34, h * 0.4), hc = h * 0.46;
        /* the top (back), then the front face, whose edge with the top is the near top edge */
        rbox(c, b0, t, d, w, 3, col); c.save(); rbox(c, b0, t, d, w, 3); c.clip(); c.fillStyle = lite; c.fillRect(b0 + 2, t + 2, d - 4, Math.max(1.4, w * 0.03)); c.fillStyle = shade(col, 0.12); c.fillRect(b0 + d * 0.15, t + 3, Math.max(1.4, d * 0.05), w - 6); c.restore(); rbox(c, b0, t, d, w, 3, null, edge, 1.5);
        rbox(c, f0, t, q, w, 2, band); c.save(); rbox(c, f0, t, q, w, 2); c.clip(); c.fillStyle = shade(col, -0.4); c.fillRect(x - Math.max(1.5, q * 0.1), t, q, w); c.restore(); rbox(c, f0, t, q, w, 2, null, edge, 1.5);
        const cone = woofer(x - hc / 2, y, r / 2, r);
        return { cone, top: f0 }; }
      const h = o.h ?? w * 2.4, top = y - h, l = x - w / 2, ch = h - Math.max(3, w * 0.05), R = w * 0.356, r2 = w * 0.156, fp = Math.max(3, w * 0.05);
      for (const q of [0.2, 0.8]) rbox(c, l + w * q - fp, y - fp, fp * 2, fp, 1, '#1b2436');
      rbox(c, l, top, w, ch, 4, col); c.save(); rbox(c, l, top, w, ch, 4); c.clip(); c.fillStyle = band; c.fillRect(l + w * 0.82, top, w, ch); c.fillStyle = lite; c.fillRect(l + 3, top + 2, w - 6, Math.max(1.6, w * 0.03)); c.restore(); rbox(c, l, top, w, ch, 4, null, edge, 1.6);
      const cone = woofer(x, top + h * 0.557, R, R), ty = top + h * 0.163;
      disc(c, x, ty, r2 + 1.5, '#aebacb', INK, 1.2); disc(c, x, ty, r2 - 0.5, '#1b2436'); disc(c, x, ty, r2 * 0.55, '#8b9ab3', INK, 1); disc(c, x - r2 * 0.15, ty - r2 * 0.15, r2 * 0.18, 'rgba(255,255,255,.5)');
      return { cone, tweeter: [x, ty] };
    });
  }

  /* ================= lamp: the lab lamp head of the photoelectric puzzles (dark housing, vents, a light strip, a steel bezel and a glowing lens) ================= */
  /* side view: (x, y) = the pivot, s = its size (the head is 1.45 s long and 1.7 s x 0.85 tall), pointing ang (rad); o.floor (row of the floor) adds a steel pole on a base.
     view 'above' (floor plans, the same camera as speaker 'above'): x = the front edge of its base, y = its middle, s = its width across, facing o.dir; o.h its height (0.9 s), o.d depth (1.15 s).
     o.col lens colour ('#ffe680'), o.on (0 to 1, default 1: how lit the lens is). Returns the middle of the lens [px, py] */
  function lamp(c, x, y, s, ang = 0, o = {}) {
    const on = o.on ?? 1, lens = o.col || '#ffe680', glass = on > 0.5 ? lens : shade(lens === '#ffe680' ? '#b9bfcc' : lens, -0.35 * (1 - on)), ring = on > 0.5 ? '#fff' : '#8a8f9c';
    c.save(); c.globalAlpha *= o.a ?? 1; c.lineJoin = c.lineCap = 'round'; let out;
    if (o.view === 'above') { const dir = o.dir || 1, h = o.h ?? s * 0.9, d = o.d ?? s * 1.15, q = h / 2, t = y - s / 2, f0 = x - dir * q, b0 = f0 - dir * d, l = Math.min(b0, f0), cy = y, lx = x - dir * q / 2, rl = s * 0.38;
      rbox(c, l, t, d, s, s * 0.22, '#2c3950'); c.save(); rbox(c, l, t, d, s, s * 0.22); c.clip(); c.fillStyle = '#4a5d7e'; c.fillRect(l + 2, t + 2, d - 4, Math.max(1.4, s * 0.07)); c.fillStyle = '#243049'; c.fillRect(l, t + s * 0.7, d, s);
        for (let i = 0.18; i < 0.62; i += Math.max(0.09, 4.5 / d)) seg(c, [[f0 - dir * d * (1 - i), t + s * 0.28], [f0 - dir * d * (1 - i), t + s * 0.62]], '#16213a', 1.5, 'butt'); c.restore(); rbox(c, l, t, d, s, s * 0.22, null, EDGE, 1.4);
      /* the front face (toward o.dir): the housing's dark front, a steel bezel ring seen at a slant on it, the lens in the ring */
      rbox(c, Math.min(f0, x), t + s * 0.04, q, s * 0.92, s * 0.12, '#1c2740', EDGE, 1.3);
      ell(c, lx, cy, rl / 2, rl, '#8b9ab3', EDGE, 1.3); ell(c, lx + dir * rl * 0.06, cy, rl * 0.36, rl * 0.72, glass, ring, 1); ell(c, lx - dir * rl * 0.04, cy - rl * 0.32, rl * 0.08, rl * 0.16, 'rgba(255,255,255,.7)');
      out = [lx + dir * rl * 0.06, cy];
    } else { const a = s, b = s * 0.764;
      if (o.floor != null) { rbox(c, x - 0.145 * s, y, 0.291 * s, o.floor - y - 4, 2, '#8b9ab3', '#d6dfec', 1); rbox(c, x - 0.818 * s, o.floor - 5, 1.636 * s, 6, 1.5, '#46556e', '#a9b8ce', 1.2); }
      c.translate(x, y); c.rotate(ang);
      rbox(c, -a, -b * 0.85, a * 1.45, b * 1.7, 4, '#2c3950', EDGE, 1.5); c.fillStyle = '#243049'; c.fillRect(-a + 2, b * 0.3, a * 1.45 - 4, b * 0.45); c.fillStyle = '#4a5d7e'; c.fillRect(-a + 3, -b * 0.85 + 2, a * 1.45 - 6, 1.8);
      for (let q = -a * 0.8; q < -a * 0.1; q += 4.5) seg(c, [[q, -b * 0.55], [q, b * 0.15]], '#16213a', 1.6, 'butt');
      poly(c, [[a * 0.45, -b * 0.85], [a, -b], [a, b], [a * 0.45, b * 0.85]], '#8b9ab3', EDGE, 1.3);
      const gw = (o.glow || 0) * on; if (gw > 0.01) { const g = c.createRadialGradient(a + 2.5, 0, 0, a + 2.5, 0, b * 2.6); g.addColorStop(0, lens); g.addColorStop(1, 'rgba(0,0,0,0)'); c.save(); c.globalAlpha *= 0.55 * gw; c.fillStyle = g; c.beginPath(); c.arc(a + 2.5, 0, b * 2.6, -Math.PI / 2, Math.PI / 2); c.fill(); c.restore(); }
      rbox(c, a - 3.5, -b * 0.8, 6, b * 1.6, 2, glass, ring, 1); disc(c, 0, 0, Math.max(2.5, 0.164 * s), '#5d6b82', EDGE, 1);
      out = [x + Math.cos(ang) * (a + 2.5), y + Math.sin(ang) * (a + 2.5)]; }
    c.restore(); return out;
  }

  /* ================= mast: a steel lattice tower on a concrete footing (see the top comment) ================= */
  function mast(c, x, top, foot, w, o = {}) {
    const g = o.ground || (() => foot), col = o.col || '#8b9ab3', pw = w * 1.8, ph = Math.max(4, w * 0.36), bw = w / 2, tw = w * 0.275;
    const pad = Math.min(g(x - pw / 2), g(x + pw / 2)) - ph, H = pad - top, n = Math.max(2, Math.round(H / (w * 1.15)));
    const half = py => mix(bw, tw, clamp((pad - py) / H, 0, 1)), Y = u => pad - H * u, L = u => x - mix(bw, tw, u), R = u => x + mix(bw, tw, u);
    if (!c) return { x, top, pad, half };
    c.save(); c.globalAlpha *= o.a ?? 1; c.lineJoin = c.lineCap = 'round';
    /* the bracing: an X in every panel and a strut across its top, thinner and darker than the legs */
    c.beginPath(); for (let i = 0; i < n; i++) { const u0 = i / n, u1 = (i + 1) / n; c.moveTo(L(u0), Y(u0)); c.lineTo(R(u1), Y(u1)); c.moveTo(R(u0), Y(u0)); c.lineTo(L(u1), Y(u1)); c.moveTo(L(u1), Y(u1)); c.lineTo(R(u1), Y(u1)); }
    c.strokeStyle = shade(col, -0.3); c.lineWidth = Math.max(1, w * 0.075); c.stroke();
    const lw = Math.max(1.8, w * 0.14); for (const S of [L, R]) { seg(c, [[S(0), Y(0)], [S(1), Y(1)]], shade(col, -0.55), lw + 1.4); seg(c, [[S(0), Y(0)], [S(1), Y(1)]], col, lw); }
    rbox(c, x - tw - lw, top - lw * 1.6, 2 * (tw + lw), lw * 1.8, 1, shade(col, 0.15), EDGE, 1);
    if (o.beacon) { disc(c, x, top - lw * 1.6 - 2.6, 2.6, '#ff5a5f', EDGE, 1); }
    /* the footing: a concrete pad, flat on top, its underside following the ground 2 px into it; a steel plate under each leg */
    const q = [[x - pw / 2, pad], [x + pw / 2, pad]]; for (let i = 0; i <= 8; i++) { const u = x + pw / 2 - pw * i / 8; q.push([u, g(u) + 2]); }
    poly(c, q, '#6f7a8c', EDGE, 1.2); c.fillStyle = '#9aa5b6'; c.fillRect(x - pw / 2 + 1, pad + 0.8, pw - 2, Math.max(1.2, ph * 0.22));
    for (const S of [L, R]) c.fillRect(S(0) - lw * 1.1, pad - 1.6, lw * 2.2, 1.6);
    c.restore(); return { x, top, pad, half };
  }
  /* ================= sensor: a light sensor head with a hooded lens and a status light (see the top comment) ================= */
  function sensor(c, x, y, r, o = {}) {
    const dir = o.dir || 1, lit = clamp(o.lit || 0, 0, 1), col = o.col || '#ffe680', hl = r * 1.05, hb = 1.25 * r, len = 2.1 * r, arm = o.arm || 0;
    return at(c, o, x, () => {
      const back = x - 0.75 * r - len, glass = lit > 0.5 ? col : '#16213a';
      if (lit > 0.02) { c.save(); c.globalAlpha *= 0.3 * lit; disc(c, x, y, r * 2, col); c.restore(); }
      if (arm > 0) { rbox(c, back - arm - 1, y - r * 0.28, arm + 2, r * 0.56, 1, '#5d6b82', EDGE, 1); }
      /* housing: dark body, light strip on top, darker band below, vents */
      rbox(c, back, y - hb, len, 2 * hb, r * 0.35, '#2c3950', EDGE, 1.3);
      c.save(); rr(c, back, y - hb, len, 2 * hb, r * 0.35); c.clip(); c.fillStyle = '#4a5d7e'; c.fillRect(back, y - hb + 1.2, len, Math.max(1.2, r * 0.16)); c.fillStyle = '#243049'; c.fillRect(back, y + hb * 0.35, len, hb); c.restore();
      for (let v = back + r * 0.45; v < back + len * 0.62; v += Math.max(2.6, r * 0.38)) seg(c, [[v, y - hb * 0.45], [v, y + hb * 0.15]], '#16213a', Math.max(1, r * 0.13), 'butt');
      /* hood: a steel collar that flares a little toward the lens */
      poly(c, [[back + len - 1, y - hl * 0.92], [x, y - hl * 1.12], [x, y + hl * 1.12], [back + len - 1, y + hl * 0.92]], '#8b9ab3', EDGE, 1.2);
      seg(c, [[x - 0.4 * r, y - hl * 1.02], [x - 0.4 * r, y + hl * 1.02]], '#6b7a93', Math.max(1, r * 0.12), 'butt');
      /* the lens in the hood's mouth, seen a little from the side */
      ell(c, x, y, r * 0.62, r, glass, lit > 0.5 ? '#fff' : EDGE, 1.4);
      if (lit <= 0.5) ell(c, x - 0.12 * r, y - r * 0.4, r * 0.12, r * 0.22, 'rgba(255,255,255,.45)');
      /* status light on top of the housing */
      const lx = back + len * 0.3, ly = y - hb - Math.max(2, r * 0.28);
      rbox(c, lx - r * 0.34, y - hb - Math.max(1.6, r * 0.18), r * 0.68, Math.max(1.6, r * 0.2), 1, '#46556e');
      if (o.led) { c.save(); c.globalAlpha *= 0.4; disc(c, lx, ly, Math.max(4, r * 0.6), '#3ddc84'); c.restore(); }
      disc(c, lx, ly, Math.max(1.8, r * 0.24), o.led ? '#b8ffd6' : '#1d3b2c', o.led ? '#3ddc84' : '#5d6b82', 1);
      return { back: dir > 0 ? back : 2 * x - back };
    });
  }

  /* ================= generator: coil.js (the AC generator and AC motor page), its raised corner view and drawing order, without the labels and arrows =================
     A coil turns on an axle between two magnet blocks (N red on the left, S blue on the right), joined by slip rings (or o.rings 'split' for a split ring) and brushes.
     (cx, cy) = the middle of the coil, a = half the coil's width in px. o.phi = the coil's angle (rad; its face is square to the field at phi = ±90°, so the flux goes as sin phi
     and the voltage as cos phi). o.nar shortens it for phones. o.I = the current's sign in side A (0 none: no charges on the coil), o.run = how far the charges have moved (in a);
     o.flow 'I' (+ charges, default) or 'e'. o.crank = true adds a hand crank on the front end of the axle. o.lead(c, side, [px, py], other) is called at the right depth to draw the
     outside wire from each brush ('L' behind the rings, 'R' in front; other = the other brush's end). Returns { bl, br } (the brushes' outer ends in px) and P (a 3D point [x, y, z] in units of a to px). */
  function generator(c, cx, cy, a, o = {}) {
    const CAM = [0.333, 0.616, 0.714], RI = 0.29, RO = 0.52, RM = 0.405, GAP = 11 * Math.PI / 180, CA = '#ffb35c', CB = '#9a6bff', phi = o.phi || 0, rings = o.rings || 'slip', nar = o.nar, flow = o.flow || 'I', dirF = flow === 'e' ? -1 : 1;
    const dot = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2], pt = (r, q, z) => [r * Math.cos(q), r * Math.sin(q), z];
    const wrap = q => { q %= TAU; return q > Math.PI ? q - TAU : q <= -Math.PI ? q + TAU : q; };
    const tone = (h, k) => { const n = parseInt(h.slice(1), 16); return 'rgb(' + [n >> 16, n >> 8 & 255, n & 255].map(v => Math.round(clamp(k > 1 ? mix(v, 255, k - 1) : v * k, 0, 255))) + ')'; };
    const LZ = nar ? 0.95 : 1.2, MX = nar ? 1.84 : 2.07, r0 = LZ + 0.9, Z = rings === 'split' ? { A: [r0, r0 + 0.4], B: [r0, r0 + 0.4] } : { A: [r0 + 0.32, r0 + 0.56], B: [r0 - 0.2, r0 + 0.04] };
    const P = p => [cx + a * (0.906 * p[0] - 0.423 * p[2]), cy + a * (0.26 * p[0] - 0.788 * p[1] + 0.558 * p[2])];
    const line = (q, col, w) => seg(c, q, col, w);
    const face = (ps, fill, edge = INK, lw = 1) => { c.beginPath(); ps.map(P).forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); c.fillStyle = fill; c.fill(); if (edge) { c.strokeStyle = edge; c.lineWidth = lw; c.lineJoin = 'round'; c.stroke(); } };
    const box = (x0, x1, y0, y1, z0, z1, col, e) => { face([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], tone(col, 1.22), e); face([[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]], tone(col, 0.72), e); face([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], col, e); };
    const L3 = (ps, col, w) => line(ps.map(P), col, w), ww = Math.max(4.6, a * 0.085), mr = Math.max(3.9, a * 0.074), I = o.I || 0, run = o.run || 0;
    const carrier = (px, py, r) => { disc(c, px, py, r + 1.3, INK); disc(c, px, py, r, flow === 'e' ? '#101a2c' : '#d92b45', '#fff', 1.4); const k = r * 0.52; c.strokeStyle = '#fff'; c.lineWidth = Math.max(1.5, r * 0.3); c.lineCap = 'butt'; c.beginPath(); c.moveTo(px - k, py); c.lineTo(px + k, py); if (flow !== 'e') { c.moveTo(px, py - k); c.lineTo(px, py + k); } c.stroke(); c.lineCap = 'round'; };
    const arrow = (x0, y0, x1, y1, col, w) => { const L = Math.hypot(x1 - x0, y1 - y0); if (L < 3) return; const g = Math.atan2(y1 - y0, x1 - x0), h = Math.min(5 + w * 2.6, L * 0.6); seg(c, [[x0, y0], [x1 - h * 0.8 * Math.cos(g), y1 - h * 0.8 * Math.sin(g)]], col, w, 'butt'); poly(c, [[x1, y1], [x1 - h * Math.cos(g - 0.42), y1 - h * Math.sin(g - 0.42)], [x1 - h * Math.cos(g + 0.42), y1 - h * Math.sin(g + 0.42)]], col); };
    c.save(); c.globalAlpha *= o.a ?? 1; c.lineJoin = c.lineCap = 'round';
    /* magnets and field */
    box(-MX, -1.5, -0.6, 0.6, -LZ, LZ, '#d23c4c', '#ffffff66'); box(1.5, MX, -0.6, 0.6, -LZ, LZ, '#2f63cf', '#ffffff66');
    for (const [q, t] of [[-(1.5 + MX) / 2, 'N'], [(1.5 + MX) / 2, 'S']]) { const p = P([q, 0, LZ]); label(c, t, p[0], p[1], Math.round(Math.max(Math.min(a * 0.36, (MX - 1.5) * a * 0.72), Math.min(12, (MX - 1.5) * 0.906 * a * 0.85))), '#fff', 'center', 800); } /* at least 12 px where the face has room */
    for (const z of nar ? [-0.5, 0.45] : [-0.55, 0.2, 0.95]) { const p = P([-1.44, 0, z]), q = P([1.42, 0, z]); arrow(...p, ...q, 'rgba(200,190,255,.34)', 1.5); }
    /* the coil, from ring A down side A, across the back, up side B, to ring B; every piece drawn in order of depth */
    const pA = phi, pB = phi + Math.PI, pts = [pt(RM, pA, Z.A[1]), pt(RM, pA, LZ), pt(1, pA, LZ), pt(1, pA, -LZ), pt(1, pB, -LZ), pt(1, pB, LZ), pt(RM, pB, LZ), pt(RM, pB, Z.B[1])];
    const len = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]), S = [0]; for (let i = 1; i < pts.length; i++) S.push(S[i - 1] + len(pts[i], pts[i - 1]));
    const g = nar ? 0.5 : 0.43, off = ((run % g) + g) % g;
    const marks = (s0, s1, p0, p1) => { if (!I) return; const u = P(p0), v = P(p1), L = Math.hypot(v[0] - u[0], v[1] - u[1]); if (L < a * 0.05) return; for (let s = Math.ceil((s0 - off) / g - 1e-9) * g + off; s < s1; s += g) { const k = (s - s0) / (s1 - s0), e = Math.min(k, 1 - k) * L; if (e > mr * 0.5) carrier(mix(u[0], v[0], k), mix(u[1], v[1], k), mr); } };
    const wire = (p, q, col) => { L3([p, q], INK, ww + 4); L3([p, q], col, ww); };
    const axle = (u, v, cap) => { const p = P([0, 0, u - 0.01]), q = P([0, 0, v + 0.01]), w = a * 0.12; for (const [col, k] of [[INK, w + 3], ['#66748c', w]]) { seg(c, [p, q], col, k, 'butt'); if (cap) { const e = cap === 'front' ? q : p; disc(c, e[0], e[1], k / 2, col); } } };
    const mid = [0, 0, -LZ], jobs = [];
    const add = (p, q, col, i) => jobs.push([dot(CAM, p.map((v, k) => (v + q[k]) / 2)), () => { wire(p, q, col); if (i !== undefined) marks(S[i], S[i + 1], p, q); }]);
    add(pts[1], pts[2], CA, 1); add(pts[2], pts[3], CA, 2); add(pts[4], pts[5], CB, 4); add(pts[5], pts[6], CB, 5); add(pt(RM, pA, Z.A[0]), pts[1], CA); add(pt(RM, pB, Z.B[0]), pts[6], CB);
    jobs.push([dot(CAM, mid) - 0.01, () => { L3([pts[3], mid, pts[4]], INK, ww + 4); L3([pts[3], mid], CA, ww); L3([mid, pts[4]], CB, ww); marks(S[3], S[4], pts[3], pts[4]); }]);
    for (const [u, v] of [[-LZ - 0.35, -LZ], [-LZ, 0], [0, LZ], [LZ, Z.B[0]]]) jobs.push([dot(CAM, [0, 0, (u + v) / 2]), () => axle(u, v, u < -LZ)]);
    jobs.sort((p, q) => p[0] - q[0]).forEach(j => j[1]());
    /* brushes and the wires out of them */
    const zl = r0 + (rings === 'split' ? 0.2 : -0.08), zr = r0 + (rings === 'split' ? 0.2 : 0.44), bl = P([-RO - 0.36, 0, zl]), br = P([RO + 0.36, 0, zr]);
    if (o.lead) o.lead(c, 'L', bl, br);
    const brush = (d, z) => box(d > 0 ? RO : -RO - 0.36, d > 0 ? RO + 0.36 : -RO, -0.1, 0.1, z - 0.11, z + 0.11, '#c3ccd9');
    const ring = (t0, t1, z, col, part) => { const n = Math.max(3, Math.ceil((t1 - t0) / 0.13)), T = Array.from({ length: n + 1 }, (_, i) => t0 + (t1 - t0) * i / n);
      if (part === 0) for (let i = 0; i < n; i++) { const m = (T[i] + T[i + 1]) / 2; if (-(Math.cos(m) * CAM[0] + Math.sin(m) * CAM[1]) > 0) face([pt(RI, T[i], z[0]), pt(RI, T[i + 1], z[0]), pt(RI, T[i + 1], z[1]), pt(RI, T[i], z[1])], tone(col, 0.45), tone(col, 0.45)); }
      if (part === 1) { for (let i = 0; i < n; i++) { const m = (T[i] + T[i + 1]) / 2; if (Math.cos(m) * CAM[0] + Math.sin(m) * CAM[1] > 0) face([pt(RO, T[i], z[0]), pt(RO, T[i + 1], z[0]), pt(RO, T[i + 1], z[1]), pt(RO, T[i], z[1])], tone(col, 0.7), tone(col, 0.7)); }
        if (t1 - t0 < 6) for (const e of [t0, t1]) { const m = e === t0 ? [Math.sin(e), -Math.cos(e), 0] : [-Math.sin(e), Math.cos(e), 0]; if (dot(m, CAM) > 0) face([pt(RI, e, z[0]), pt(RO, e, z[0]), pt(RO, e, z[1]), pt(RI, e, z[1])], tone(col, 0.55)); }
        if (t1 - t0 < 6) face([...T.map(t => pt(RO, t, z[1])), ...T.slice().reverse().map(t => pt(RI, t, z[1]))], col, INK, 1.6);
        else { c.beginPath(); for (const r of [RO, RI]) T.map(t => P(pt(r, t, z[1]))).forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.fillStyle = col; c.fill('evenodd'); c.strokeStyle = INK; c.lineWidth = 1.6; c.stroke(); } } };
    const arcMarks = (p, z, contact, s0, dirn) => { if (!I) return; const d = wrap(p - contact), T = RM * Math.abs(d); for (let s = dirn < 0 ? s0 - (((s0 - off) % g + g) % g) : s0 + ((off - s0) % g + g) % g; Math.abs(s - s0) < T; s += dirn * g) { const u = Math.abs(s - s0); if (u < 0.08) continue; const q = p - Math.sign(d) * u / RM, e = P(pt(RM, q, z)); carrier(e[0], e[1], mr); } };
    brush(-1, zl);
    if (rings === 'split') { const h = Math.PI / 2 - GAP, two = [[pA, CA], [pB, CB]].sort((p, q) => Math.sin(p[0]) - Math.sin(q[0])), cA = Math.cos(phi) >= 0 ? 0 : Math.PI;
      two.forEach(([p, col]) => ring(p - h, p + h, Z.A, col, 0)); axle(Z.A[0], Z.A[1] + 0.12, o.crank ? null : 'front'); two.forEach(([p, col]) => ring(p - h, p + h, Z.A, col, 1)); arcMarks(pA, Z.A[1], cA, 0, -1); arcMarks(pB, Z.A[1], cA + Math.PI, S[7], 1);
    } else {
      ring(0, TAU, Z.B, CB, 0); axle(Z.B[0], Z.A[0]); L3([pt(RM * 0.62, pA, Z.B[0]), pt(RM * 0.62, pA, Z.A[0])], CA, ww * 0.8); ring(0, TAU, Z.B, CB, 1); arcMarks(pB, Z.B[1], Math.PI, S[7], 1);
      axle(Z.B[1], Z.A[0]); L3([pt(RM * 0.62, pA, Z.B[1]), pt(RM * 0.62, pA, Z.A[0])], CA, ww * 0.8);
      ring(0, TAU, Z.A, CA, 0); axle(Z.A[0], Z.A[1] + 0.12, o.crank ? null : 'front'); ring(0, TAU, Z.A, CA, 1); arcMarks(pA, Z.A[1], 0, 0, -1);
    }
    brush(1, zr); if (o.lead) o.lead(c, 'R', br, bl);
    /* the crank, nearest of all: the axle runs on past the rings to an arm that turns with the coil and a yellow handle pointing at the viewer */
    if (o.crank) { const z0 = Z.A[1] + 0.12, z1 = z0 + 0.42, R = 0.62, hx = R * Math.cos(phi + Math.PI / 2), hy = R * Math.sin(phi + Math.PI / 2), w = a * 0.12;
      axle(z0, z1, null); const e = P([0, 0, z1]), h0 = P([hx, hy, z1]), h1 = P([hx, hy, z1 + 0.42]);
      seg(c, [e, h0], INK, w + 3); seg(c, [e, h0], '#8fa2c2', w); disc(c, e[0], e[1], w * 0.75, '#8fa2c2', INK, 1.4);
      const hw = a * 0.15; seg(c, [h0, h1], INK, hw + 3); seg(c, [h0, h1], '#ffd60a', hw); disc(c, h1[0], h1[1], hw / 2, '#ffe680', INK, 1.2); }
    c.restore(); return { bl, br, P };
  }

  /* ================= the cliff: Mount Li's rock from muon-game.js (the muon race game, improved Dec 29), cut down to a cliff. The rock in light and dark
     planes between jagged folds, facets turned to or from the light, tilted layers, cracks, grassy ledges with firs, loose stones at the foot; and the
     projectile page's grass brow hanging over the top edge (projectile-motion.html, brow). The face is lit, each plane behind it darker or lighter in turn ================= */
  const Cliff = (() => {
    const ROCK = ['#7185a6', '#52647f', '#647797', '#46566f', '#56688a'], SEAM = '#3a4860', MINK = '#141d2b';
    /* the face's steps back into the rock, as parts of o.jag (muon-game.js EDGE, divided by 9) */
    const JAG = [2, 7, 1, 9, 5, -2, 6, 8, 1, 7, 3, -1, 8, 4, 9, 1, 5, -2, 4].map(v => v / 9);
    const shape = (c, q, fill, ink, w = 1.4) => { path(c, q, true); if (fill) { c.fillStyle = fill; c.fill(); } if (ink) { c.strokeStyle = ink; c.lineWidth = w; c.lineJoin = 'round'; c.stroke(); } };
    const line = (c, q, col, lw) => { path(c, q); c.strokeStyle = col; c.lineWidth = lw; c.lineCap = c.lineJoin = 'round'; c.stroke(); };
    const art = (c, list, e) => { c.lineJoin = c.lineCap = 'round'; for (const [d, fill, col, w] of list) { const p = new Path2D(d); if (fill) { c.fillStyle = fill; c.fill(p); } if (col) { c.strokeStyle = col; c.lineWidth = w || e; c.stroke(p); } } };
    /* a small mountain fir with three skirts, light on the left (muon-game.js fir, without its snow) */
    const fir = (c, a, b, k) => { c.save(); c.translate(a, b); c.scale(k, k); art(c, [['M-1.8 0V-7H1.8V0Z', '#5a4030', MINK], ['M0 -37L6 -26.5L4 -26.8L9 -16.8L6.5 -17.2L11 -5.5Q0 -2.5 -11 -5.5L-6.5 -17.2L-9 -16.8L-4 -26.8L-6 -26.5Z', '#2f6f52', MINK], ['M0 -34.5L-4.5 -27.5L-2.5 -27.8L-7 -18L-4.5 -18.4L-9 -6.5Q-5 -5 -2 -4.8Q-4 -18 0 -34.5Z', '#4a9068']], 1.3); c.restore(); };
    /* a loose stone sitting on row b (muon-game.js stone) */
    const stone = (c, a, b, r) => { shape(c, [[a - r * 1.25, b], [a - r, b - r * 0.75], [a - r * 0.2, b - r * 1.1], [a + r * 0.8, b - r * 0.7], [a + r * 1.2, b]], '#54667f', MINK, 1.2); shape(c, [[a - r, b - r * 0.7], [a - r * 0.2, b - r * 1.02], [a + r * 0.1, b - r * 0.5], [a - r * 0.7, b - r * 0.35]], '#8194b4'); };
    /* a grassy step in the rock from a to b: what stands on it stands on row y. The back edge is above that row, the lip below; under the lip the rock
       falls back into the wall (muon-game.js ledge, grass kind). firs: true puts two firs on it */
    function ledge(c, a, b, y, m, firs, q, sd) {
      const n = Math.max(4, Math.round((b - a) / (12 * m))), back = [], lip = [], foot = [], shd = [];
      for (let i = 0; i <= n; i++) { const g = i === 0 || i === n ? 0 : i === 1 || i === n - 1 ? 0.75 : 1, p = mix(a, b, i / n), r = s => sd(q + i + s); back.push([p, y - (2.2 + 2 * r(0)) * m * g]); lip.push([p + (g ? (r(20) - 0.5) * 5 * m : 0), y + (2.2 + 2 * r(9)) * m * g + (g ? 0 : 0.6 * m)]); foot.push([p + (g ? (r(31) - 0.35) * 7 * m : 0), y + (g ? 6 + (i % 2 ? 9 : 3) * r(40) + 4 * g : 1.5) * m]); shd.push([p + (g ? 5 * m : 0), foot[i][1] + (g ? 4 + 5 * r(50) : 0) * m]); }
      const rev = q => q.slice().reverse();
      shape(c, [...lip, ...rev(shd)], 'rgba(30,40,60,.42)'); shape(c, [...lip, ...rev(foot)], '#8596b4');
      for (let i = 1; i < n; i++) shape(c, [lip[i], lip[i + 1], foot[i + 1], [mix(foot[i][0], foot[i + 1][0], 0.35), foot[i][1]]], i % 2 ? '#5f7190' : '#71839f');
      shape(c, [...back, ...rev(lip)], '#5f8f69'); shape(c, [...back.map(([p, r]) => [p, r + 0.4 * m]), ...rev(back.map(([p, r]) => [p, (r + y) / 2 + 0.6 * m]))], '#4d7a5b'); line(c, lip, MINK, 1.3);
      if (firs) { const p = mix(a, b, 0.68); fir(c, p, y + 0.2 * m, 0.72 * m); fir(c, p + 9 * m, y + 1.2 * m, 0.48 * m); }
      for (let i = 0; i < n + 2; i++) { const p = mix(a, b, (i + 0.7) / (n + 2.4)) + 3 * m * (sd(q + i + 90) - 0.5), h = (4 + 3.4 * sd(q + i + 95)) * m, r = y + 2.4 * m; if (sd(q + i + 100) < 0.3) continue; for (const [col, lw] of [[MINK, 2.8], ['#8fc58a', 1.4]]) { c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round'; c.beginPath(); for (const s of [-1, 0, 1]) { c.moveTo(p, r); c.lineTo(p + s * 2.6 * m, r - h * (s ? 0.7 : 1)); } c.stroke(); } }
    }
    /* the grass on top, hanging a little over its edge (projectile-motion.html brow), from x a to b at row y */
    function brow(c, a, b, y) { c.save(); c.translate(0, y); c.fillStyle = '#2c6b40'; c.beginPath(); c.moveTo(a, -1); for (let q = a, i = 0; q <= b; q += 6, i++) c.lineTo(Math.min(q, b), 6.5 + 2.4 * Math.sin(i * 2.1) + 1.8 * sd(i + 20)); c.lineTo(b, -1); c.closePath(); c.fill(); c.strokeStyle = '#163722'; c.lineWidth = 1.2; c.stroke(); c.fillStyle = '#3c8a55'; c.fillRect(a, -0.5, b - a, 3.6); seg(c, [[a, 0], [b, 0]], '#7ccf90', 2.8); for (const [col, m] of [['#4f9f66', 0], ['#7ccf90', 1]]) { c.strokeStyle = col; c.lineWidth = 1.25; c.beginPath(); for (let q = a + 3 + m * 4, i = 0; q < b - 2; q += 7 + 6 * sd(i + 90 * m), i++) { const h = 5 * (0.55 + 0.6 * sd(i + 13 + m * 5)); for (const d of i % 4 ? [0.6] : [-1.6, 0, 1.9]) { c.moveTo(q, 0); c.lineTo(q + d * 1.1, -h); } } c.stroke(); } c.restore(); }

    return function cliff(c, o) {
      const x0 = o.x, top = o.top, foot = o.foot, dir = o.dir || 1, h = foot - top, m = o.m ?? clamp(h / 200, 0.55, 1.2), s0 = (o.seed || 0) * 17;
      const r = i => sd(i + s0), X = u => x0 - dir * u, wid = Math.abs(o.to - x0), jag = o.jag ?? Math.min(9 * m, wid * 0.22), water = o.ground === 'water';
      const low = water ? Math.max(o.bottom ?? foot + 40, foot + 4) : foot + 2 * m;
      /* the open face, from the top corner (exactly at x, so a launch point or a wall's plane stays put) down to the foot */
      const n = Math.max(5, Math.round(h / (24 * m))), face = [[X(0), top]];
      for (let i = 1; i <= n; i++) { const f = i === n ? 1 : (i + (r(i + 3) - 0.5) * 0.5) / n, j = JAG[(i + (o.seed || 0) * 5) % JAG.length]; face.push([X(i === 1 ? Math.abs(j) * jag * 0.35 : j * jag), top + h * f]); }
      if (water) face.push([X(JAG[(n + 1) % JAG.length] * jag), low]); else face.push([X((x0 - face[n][0]) * dir - 2 * m), low]);
      const far = wid + 12, body = [...face, [X(far), low], [X(far), top]];
      c.save(); c.lineJoin = c.lineCap = 'round'; shape(c, body, ROCK[4]); c.clip();
      /* the planes, one between each fold and the next. Folds zigzag down the rock: a ridge, then a gully */
      const nb = clamp(Math.round(wid / (34 * m)), 2, 9), bw = wid / nb, rs = 30 * m, rows = []; for (let y = top - rs * 0.4; y < low + rs; y += rs) rows.push(y); const last = rows.length - 1;
      const fold = (f, i) => f <= 0 ? -24 - jag : f >= nb ? far + 8 : f * bw + (i % 2 ? 0.26 : -0.2) * bw * (0.6 + 0.8 * r(f * 13 + i)) * (f % 2 ? 1 : -1);
      const col = f => f === 0 ? ROCK[0] : ROCK[1 + (f - 1) % 4];
      for (let f = 0; f < nb; f++) shape(c, [...rows.map((y, i) => [X(fold(f, i)), y]), ...rows.map((_, i) => [X(fold(f + 1, last - i)), rows[last - i]])], col(f));
      /* facets: here and there a corner of a plane turns a little more to the light, or away from it */
      for (let f = 0; f < nb - 1; f++) for (let i = 1; i < last; i++) { if (r(f * 11 + i + 200) < 0.3) continue; const out = (fold(f + 1, i) > fold(f + 1, i - 1)) === (f % 2 === 0), a = fold(f, i) + (f ? 0 : jag + 6 * m), b = fold(f + 1, i), dk = (f % 2) === 1;
        shape(c, [[X(b), rows[i]], [X(fold(f + 1, i - 1)), rows[i - 1]], [X(mix(a, b, out ? 0.45 : 0.6)), mix(rows[i - 1], rows[i], 0.62)]], dk ? '#3f4e68' : f ? '#7083a4' : '#8194b4');
        shape(c, [[X(b), rows[i]], [X(fold(f + 1, i + 1)), rows[i + 1]], [X(mix(a, b, 0.5)), mix(rows[i], rows[i + 1], 0.4)]], dk ? '#5b6d8a' : f ? '#5a6c8c' : '#667a9b'); }
      /* layers in the rock, all tilted the same way, broken off at the folds */
      const nL = clamp(Math.round(wid * h / (2600 * m * m)), 3, 22); for (let i = 0; i < nL; i++) { const y = top + 14 * m + (h - 20 * m) * r(i * 3 + 300), u = jag + (wid - jag) * r(i * 3 + 301), L = (14 + 16 * r(i + 340)) * m; line(c, [[X(u), y], [X(u + L * 0.55), y + 3 * m], [X(u + L), y + (2 + 3 * r(i + 360)) * m]], 'rgba(40,52,74,.42)', 1.3 * m); }
      /* cracks */
      const nC = clamp(Math.round(wid * h / (5200 * m * m)), 2, 9); for (let i = 0; i < nC; i++) { const u0 = jag + 4 * m + (wid - jag - 8 * m) * r(i * 5 + 400), Ly = (36 + 34 * r(i * 5 + 401)) * m, y0 = top + 12 * m + Math.max(0, h - Ly - 18 * m) * r(i * 5 + 402), s = i % 2 ? -1 : 1, Lx = 260 * m;
        const p = [[0, 0], [0.012, 0.12], [-0.006, 0.25], [0.02, 0.42], [0.012, 0.55], [0.035, 0.75], [0.03, 1]].map(([u, v]) => [X(u0 + s * u * Lx), y0 + v * Ly]); line(c, p.slice(0, 5), SEAM, 1.9 * m); line(c, p.slice(4), SEAM, 1.1 * m); if (Ly > 52 * m) line(c, [p[3], [X(u0 + s * 0.05 * Lx), y0 + 0.52 * Ly], [X(u0 + s * 0.058 * Lx), y0 + 0.64 * Ly]], SEAM, 1.1 * m); }
      /* the face catches the light: a pale band just inside its edge */
      c.globalAlpha = 0.35; line(c, face, '#9fb0cb', 5 * m); c.globalAlpha = 1;
      /* under water the rock goes dim, in the river's own colour */
      if (water) { c.fillStyle = 'rgba(31,71,114,.78)'; c.fillRect(Math.min(X(-30), X(far)), foot, Math.abs(far + 30), low - foot + 40);
        c.strokeStyle = 'rgba(190,220,255,.16)'; c.lineWidth = 1.3; for (let j = 0; j < 3; j++) { const y = foot + (8 + 14 * j) * m; if (y > low) break; for (let u = 6 + 17 * r(j + 700); u < far; u += 34 + 10 * r(j + u)) { c.beginPath(); c.moveTo(X(u), y); c.quadraticCurveTo(X(u + 5), y - 2, X(u + 10 + 2 * j), y); c.stroke(); } } }
      c.restore(); shape(c, body, null, MINK, 1.5);
      /* ledges with grass, some with firs: kept inside the rock, away from the face and from the grass on top */
      const lw0 = clamp(wid * 0.45, 16 * m, 70 * m), room = wid - jag - 6 * m, ledges = [];
      const want = o.ledges ?? clamp(Math.floor(h / (75 * m)), 1, 3), at = [0.34, 0.66, 0.5];
      if (room >= 16 * m) for (let i = 0; i < want; i++) { const w = Math.min(lw0, room), u = jag + 4 * m + Math.max(0, room - w - 2 * m) * r(i * 7 + 500), y = top + h * (at[i] + (r(i + 510) - 0.5) * 0.1), a = Math.min(X(u), X(u + w)), b = Math.max(X(u), X(u + w)); ledge(c, a, b, y, m, w > 34 * m && i % 2 === 0, i * 7 + 3 + s0, r); ledges.push([a, b, y]); }
      /* the foot: stones on the waterline and a ripple, or a grassy skirt with stones that runs out onto the ground */
      if (water) { for (const [u, k] of [[-10, 6], [3, 4.5], [14, 7.5], [27, 4.8], [40, 6]]) if (u < wid) stone(c, X(u * m), foot + 1.5 * m, k * m);
        c.fillStyle = 'rgba(31,71,114,.55)'; c.fillRect(Math.min(X(-22 * m), X(52 * m)), foot + 1.5 * m, 74 * m, 4 * m);
        c.strokeStyle = 'rgba(214,236,255,.55)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(X(-34 * m), foot + 1.6 * m); c.quadraticCurveTo(X(-8 * m), foot + 0.6 * m, X(18 * m), foot + 1.6 * m); c.stroke(); }
      else if (o.ground !== 'none') { const out = 16 * m, q = []; for (let i = 0, N = 12; i <= N; i++) { const u = mix(-out, far, i / N), lift = u < 0 ? (1 + u / out) * 5 * m : (5 + 3 * r(i + 600)) * m; q.push([X(u), foot + 1 - lift]); }
        shape(c, [[X(-out - 2), foot + 3], ...q, [X(far), foot + 3]], '#2c6b40'); line(c, q, '#163722', 1.2);
        for (const [u, k] of [[-11, 4.2], [-3, 6], [9, 3.8], [22, 5.4], [36, 4.4]]) if (u * m < wid) stone(c, X(u * m), foot + 2 + (u < 0 ? 0 : -2 * m), k * m);
        for (const [col, w] of [['#4f9f66', 1.2], ['#7ccf90', 1.3]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (let i = 1; i < q.length - 1; i++) { const [p, y] = q[i]; for (const d of [-1.6, 0, 1.9]) { c.moveTo(p + d * 2, y + 1); c.lineTo(p + d * 3, y - (4 + 2 * r(i + 620)) * m); } } c.stroke(); } }
      /* the grass on top follows the edge and droops a little over the corner */
      if (o.grass !== false) { const e = X(-1.5 * m), f0 = X(far); brow(c, Math.min(e, f0), Math.max(e, f0), top); shape(c, [[X(-1.5 * m), top + 2], [X(-1 * m), top + 7 * m], [X(1.6 * m), top + 11 * m], [X(3.6 * m), top + 8 * m], [X(6 * m), top + 12 * m], [X(8.5 * m), top + 6 * m]], '#2c6b40', '#163722', 1.1); }
      return { face, ledges, m };
    };
  })();

  /* ================= a person pushing or pulling, side view: third-law.html's skater rig (Drillis and Contini lengths for a 1.70 m person; the trunk leans
     about the hip, elbows and knees bend by two-bone IK so limbs never stretch), drawn with People.limb, People.head and People.grip ================= */
  const Pusher = (() => {
    const UP = 0.316, FORE = 0.25, THIGH = 0.416, SHIN = 0.418, TRUNK = 0.49, AN = 0.1, RAD = Math.PI / 180;
    /* two-bone joint in a y-up frame (metres): from a toward b, bones p then q, s = 1 bends anticlockwise of the line, -1 clockwise */
    const joint = (a, b, p, q, s) => { const dx = b[0] - a[0], dy = b[1] - a[1], r = Math.max(1e-4, Math.min(Math.hypot(dx, dy), p + q - 1e-4)), th = Math.atan2(dy, dx) + s * Math.acos(clamp((p * p + r * r - q * q) / (2 * p * r), -1, 1)); return [a[0] + p * Math.cos(th), a[1] + p * Math.sin(th)]; };
    const rot = (p, c0, a) => { const dx = p[0] - c0[0], dy = p[1] - c0[1]; return [c0[0] + dx * Math.cos(a) - dy * Math.sin(a), c0[1] + dx * Math.sin(a) + dy * Math.cos(a)]; };
    /* People.stand's side shoe, in metres from the ankle's place on the floor; HEEL and TOE are the two ends that can stay on the floor */
    const SHOE = [[-0.065, 0.003], [-0.078, 0.085], [0.051, 0.099], [0.167, 0.078, 0.163, 0.003]], HEEL = [-0.07, 0.003], TOE = [0.16, 0.003];
    return function pusher(c, o = {}) {
      const P = typeof People !== 'undefined' ? People : null; if (!P) return null;
      const { EDGE, SKIN, limb } = P, d = o.dir || 1, sc = (o.h || 1.7) / 1.7, m = o.k * sc, x0 = o.x, y0 = o.y, look = o.look || {};
      const top = look.top || '#22b8f0', far = look.far || shade(top, -0.3), pants = look.pants || '#3a4b68', farPants = look.farPants || shade(pants, -0.3), shoe = look.shoe || '#1b2233', farShoe = look.farShoe || shade(shoe, -0.25);
      const e = clamp(1.7 * m * 0.016, 1.1, 1.8), S = q => [x0 + d * q[0] * m, y0 - q[1] * m], B = p => [d * (p[0] - x0) / m, (y0 - p[1]) / m];
      const L = (o.lean || 0) * RAD, strain = clamp(o.strain || 0, 0, 1);
      /* the feet: {x: px of the ankle when the foot is flat, tilt: rad, > 0 heel up on the toes, < 0 toes up on the heel} */
      const feet = (o.feet || [{ x: x0 + d * 0.08 * m }, { x: x0 - d * 0.1 * m }]).map(f => { const ax = B([f.x, y0])[0], t = f.tilt || 0, piv = t > 0 ? [ax + TOE[0], TOE[1]] : [ax + HEEL[0], HEEL[1]], R = q => rot([ax + q[0], q[1]], piv, -t);
        return { ank: R([0, AN]), R, ax }; });
      /* the hands: null hangs the arm, else { at: [px, py], kind: 'flat' (palm flat on a wall facing the person, fingers up) | 'grip' (round a rope or handle), turn: the rope's angle (px, rad), w: its thickness px } */
      const hands = (o.hands || [null, null]).map(h => h && Object.assign({}, h, { B: B(h.at) }));
      const wristOf = (h, sh) => { if (h.kind === 'grip') { const s = 0.085 * m, dx = h.at[0] - S(sh)[0], dy = h.at[1] - S(sh)[1], l = Math.hypot(dx, dy) || 1; return B([h.at[0] - dx / l * 0.75 * s, h.at[1] - dy / l * 0.75 * s]); } return h.kind === 'ball' ? h.B : [h.B[0] - 0.03, h.B[1]]; };
      let hip = [0, 0.915 - (o.drop || 0)], sh = null;
      const shoulder = () => [hip[0] + TRUNK * Math.sin(L), hip[1] + TRUNK * Math.cos(L)];
      for (let n = 0; n < 4; n++) {
        sh = shoulder();
        /* hands out of reach: the body moves toward them (o.follow false lets the arm stretch out and the hand come away instead) */
        if (o.follow !== false) for (const h of hands) { if (!h) continue; const w = wristOf(h, sh), R = UP + FORE - 0.012, dx = w[0] - sh[0], dy = w[1] - sh[1], l = Math.hypot(dx, dy); if (l > R) { hip[0] += dx * (1 - R / l); hip[1] += dy * (1 - R / l); sh = shoulder(); } }
        /* feet out of reach of the hip: the hip comes down */
        for (const f of feet) { const R = THIGH + SHIN - 0.01, dx = f.ank[0] - hip[0]; if (Math.hypot(dx, f.ank[1] - hip[1]) > R && Math.abs(dx) < R) hip[1] = f.ank[1] + Math.sqrt(R * R - dx * dx); }
      }
      sh = shoulder();
      const hd = [sh[0] + 0.21 * Math.sin(L * 0.6) + 0.02 + 0.03 * strain, sh[1] + 0.225 - 0.02 * strain], hr = 0.14 * m;
      const arm = (h, col, near) => {
        let w, el;
        const t = h ? wristOf(h, sh) : [sh[0] + 0.03 - 0.1 * Math.sin(L), sh[1] - 0.54]; el = joint(sh, t, UP, FORE, h ? h.elbow || -1 : -1);
        { const l = Math.hypot(t[0] - el[0], t[1] - el[1]) || 1; w = [el[0] + FORE * (t[0] - el[0]) / l, el[1] + FORE * (t[1] - el[1]) / l]; }
        const cuff = [el[0] + (w[0] - el[0]) * 0.8, el[1] + (w[1] - el[1]) * 0.8], Wp = S(w), Ep = S(el), to = Math.atan2(Wp[1] - Ep[1], Wp[0] - Ep[0]);
        limb(c, [Ep, Wp], 0.075 * m, 0.06 * m, SKIN, EDGE, e);
        if (!h || h.kind === 'ball') disc(c, ...Wp, 0.045 * m, SKIN, EDGE, e);
        else if (h.kind === 'grip') P.hold(c, { wrist: Wp, to, s: 0.085 * m, kind: 'pole', view: 'back', w: h.w || 0.03 * m, turn: h.turn ?? to - Math.PI / 2, at: h.at, e }, () => {});
        else { /* the palm flat on the wall, fingers up along it, the thumb at its foot */
          const px = h.at[0] - d * 0.024 * m, b0 = [px, Wp[1] + 0.01 * m], tp = h.top !== undefined && h.top > Wp[1] - 0.15 * m ? h.top : null;
          /* where the face ends below the fingertips (h.top: the px row of its top edge), the fingers curl over the edge onto the top */
          const b1 = tp === null ? [[px, Wp[1] - 0.08 * m], [px, Wp[1] - 0.15 * m]] : [[px, tp - 0.016 * m], [h.at[0] + d * 0.055 * m, tp - 0.016 * m]];
          limb(c, [Wp, b0], 0.06 * m, 0.06 * m, SKIN, EDGE, e); limb(c, [b0, ...b1], 0.05 * m, 0.034 * m, SKIN, EDGE, e);
          if (near) { limb(c, [[px - d * 0.006 * m, Wp[1] - 0.005 * m], [px + d * 0.004 * m, Wp[1] - 0.06 * m]], 0.026 * m, 0.02 * m, SKIN, EDGE, Math.max(0.8, e * 0.6)); if (m > 70) seg(c, [[px - d * 0.004 * m, Wp[1] - 0.1 * m], [px - d * 0.004 * m, Wp[1] - 0.135 * m]], 'rgba(96,52,24,.6)', Math.max(0.6, m * 0.005)); }
          seg(c, [[h.at[0], Wp[1] + 0.012 * m], [h.at[0], tp === null ? Wp[1] - 0.16 * m : tp]], 'rgba(10,16,29,.35)', 1); }
        limb(c, [S(sh), Ep, S(cuff)], 0.115 * m, 0.08 * m, col, EDGE, e);
        return Wp;
      };
      const leg = (f, col, sh2) => {
        const kn = joint(hip, f.ank, THIGH, SHIN, 1); c.lineJoin = 'round';
        path(c, SHOE.map(q => q.length === 4 ? [...S(f.R([q[0], q[1]])), ...S(f.R([q[2], q[3]]))] : S(f.R(q))), true); c.strokeStyle = EDGE; c.lineWidth = e * 2; c.stroke(); c.fillStyle = sh2; c.fill();
        if (m > 70) seg(c, [S(f.R([-0.062, 0.017])), S(f.R([0.153, 0.017]))], '#141b29', Math.max(1, 0.012 * m));
        limb(c, [S(hip), S(kn), S(f.ank)], 0.16 * m, 0.105 * m, col, EDGE, e);
      };
      const H = [];
      H[1] = arm(hands[1], far, false); leg(feet[1], farPants, farShoe); leg(feet[0], pants, shoe);
      if (look.long) { const k2 = hr / 0.146 / m, Q = q => S([hd[0] + q[0] * k2, hd[1] + q[1] * k2]); path(c, [Q([0.014, 0.182]), [...Q([-0.224, 0.19]), ...Q([-0.211, -0.031])], [...Q([-0.216, -0.2]), ...Q([-0.165, -0.277])], [...Q([-0.071, -0.269]), ...Q([-0.054, -0.133])]], true); c.strokeStyle = EDGE; c.lineWidth = e * 2; c.stroke(); c.fillStyle = look.hair || '#7a4a24'; c.fill(); }
      { /* the trunk: neck, collar and top along the leaning axis (third-law.html) */
        const u = [Math.sin(L), Math.cos(L)], v = [u[1], -u[0]], at = (a, s) => S([hip[0] + u[0] * a + v[0] * s, hip[1] + u[1] * a + v[1] * s]), T = TRUNK;
        const body = (q, col) => { path(c, q.map(p => p.length === 4 ? [...at(p[0], p[1]), ...at(p[2], p[3])] : at(...p)), true); c.fillStyle = col; c.fill(); c.strokeStyle = EDGE; c.lineWidth = e; c.lineJoin = 'round'; c.stroke(); };
        body([[T - 0.02, -0.045], [T + 0.13, -0.035], [T + 0.13, 0.055], [T - 0.02, 0.055]], SKIN); body([[T - 0.02, -0.058], [T + 0.06, -0.052], [T + 0.06, 0.066], [T - 0.02, 0.07]], look.neck || shade(top, -0.3));
        body([[-0.07, -0.09], [T * 0.5, -0.095], [T - 0.02, -0.1], [T + 0.04, -0.094, T + 0.045, -0.046], [T + 0.045, 0.046], [T + 0.03, 0.094, T - 0.04, 0.1], [T * 0.5, 0.1], [-0.07, 0.092]], top);
        if (m > 70) seg(c, [at(0.02, -0.088), at(0.02, 0.088)], shade(top, -0.4), Math.max(1, 0.011 * m)); }
      P.head(c, ...S(hd), hr, d, Object.assign({ hair: look.hair, smile: strain > 0.3 ? 0 : undefined }, look.head || {}, look.mood && strain <= 0.3 ? { mood: look.mood } : {}));
      H[0] = arm(hands[0], top, true);
      return { hip: S(hip), sh: S(sh), head: S(hd), hands: H, m };
    };
  })();

  return {
    TAU, INK, EDGE, shade, path, seg, poly, disc, rbox, heat, cliff: Cliff, pusher: Pusher,
    car, pickup, truck, van, bus, rearCar, topCar, coach, loco, wagon, wheel: Carts.wheel,
    plane, jet, planeTop, boatTop, satellite: Things.satellite, earth: (c, x, y, r, o) => EarthKit.globe(c, x, y, r, o), earthHorizon: (c, cx, cy, R, o) => EarthKit.horizon(c, cx, cy, R, o), ship: Things.ship,
    skydiver, canopy,
    cart, books: Carts.books, hanger: Carts.hanger, table: Carts.table, gclamp: Carts.gclamp, pulley: Carts.pulley, hand: Carts.hand, tube: Carts.tube, coaster: Carts.coaster,
    crate, block, book, ramp, spring, stand, airTrack, springScale, elevator, sled,
    ice, rinkTop, puck, stick, track,
    beaker, thermometer, hotplate, burner, tripod, mug, steam, bathtub, iceCube, particle,
    magnet, nail, can, dart, dartGun,
    rope: Things.rope, wall: Things.wall, pole: Things.pole, sonometer: Things.sonometer,
    laser, guitar, speaker, lamp, mast, sensor, generator,
  };
})();
