/* The list of everything on the site. The home page and the bar at the top of each
   simulation are both built from it, so adding a simulation takes one new entry.

   course    'SPH3U' or 'SPH4U'
   chapters  the chapter it belongs to, or several: [8, 9]
   short     optional shorter title for the bar at the top of each simulation
   sections  the coursebook sections it fits, in order: ['9.1', '9.2a']. They show as a tag,
             such as SPH3U 9.1, 9.2a, on the home page and on the simulation's own page.
             Leave it out when no section fits, and the tag shows the chapter: SPH3U Ch 9
   title     the simulation's own name: on its card in Education mode, and on its page while the simulation is open
   play      for a page with a game: the game's own name, never the simulation's. It is on the card in Game mode, on the page while the
             game is open, and in the lists of pages for a student in Game mode. The same words are the t of the game's start screen
   page      where the file is, such as 'sph4u/my-new-page.html'
   about     one sentence for its card on the home page, on the Science demos side: what the student changes and sees
   game      for a page with a game: the sentence for its card on the Games side
   draft     optional: true keeps it off the menus until it is ready
   sports    for one entry with two files (assets/sports.js): each one's file name, its word, and the name of its game. page is the first of them
   To show one page in both courses, give it two entries with the same page, each with the
   sections of its own course.                                                       */

const CHAPTERS = {
  SPH3U: {
    1: "Motion in 1D",
    2: "Motion in 2D",
    3: "Newton’s 3 laws of motion",
    4: "Friction and drag",
    5: "Mechanical energy",
    6: "Thermal energy",
    7: "Nuclear energy",
    8: "Vibrations and waves",
    9: "Wave interactions",
    10: "Applications of waves",
    11: "Electricity and circuits",
    12: "Magnetism",
    13: "Electromagnetic induction",
  },
  SPH4U: {
    1: "Kinematics",
    2: "Forces",
    3: "Non-inertial reference frames",
    4: "Work and energy",
    5: "Momentum and collisions",
    6: "Gravitational fields",
    7: "Electric fields",
    8: "Magnetic fields",
    9: "Waves and light",
    10: "Wave effects of light",
    11: "Special relativity",
    12: "Quantum mechanics",
  },
};

/* The units of each course and their chapters, as in the coursebooks and in Nelson. The tiles on the home page and the headings in the
   side tabs come from here. icon: the chapter whose picture and colour stand for the unit */
const UNITS = {
  SPH3U: [
    { name: "Kinematics", chapters: [1, 2], icon: 2 },
    { name: "Forces", also: "Dynamics", chapters: [3, 4], icon: 3 }, /* also: a second name that only the search knows */
    { name: "Energy", chapters: [5, 6, 7], icon: 5 },
    { name: "Sound Waves", chapters: [8, 9, 10], icon: 8 },
    { name: "Electromagnetism", chapters: [11, 12, 13], icon: 12 },
  ],
  SPH4U: [
    { name: "Dynamics", chapters: [1, 2, 3], icon: 2 },
    { name: "Energy & Momentum", chapters: [4, 5], icon: 5 },
    { name: "Gravitational & EM Fields", chapters: [6, 7, 8], icon: 6 },
    { name: "Light Waves", chapters: [9, 10], icon: 9 },
    { name: "Modern Physics", chapters: [11, 12], icon: 12 },
  ],
};
/* how a chapter looks: UNIT is the number of its colour, ICON its icon, 24 by 24. COLOUR is for a light and a dark page, the same six as .u1 to .u6 in index.html */
const CHAPTER_LOOK = (() => {
  const UNIT = { SPH3U: '1122333444555', SPH4U: '111335554466' };
  const HILL = 'M1.5 11c6 0 5 9.5 10.5 9.5s5-6 10.5-6M5 3.6a3 3 0 1 0 .1 0', PATH = 'M3 20C5 4 13 3 18 15m3.5-3.5L18 15l-4.5-2', PUSH = 'M8 8h8v8H8zM16 12h6m-3-3 3 3-3 3M8 12H2m3-3-3 3 3 3', WAVE = 'M2 12c2-9 5-9 6.7 0s4.7 9 6.6 0 4.7-9 6.7 0', MAGNET = 'M4 4v8a8 8 0 0 0 16 0V4h-5v8a3 3 0 0 1-6 0V4zM4 8.5h5m6 0h5';
  const ICON = {
    SPH3U: ['M4 12h15m-5-5 5 5-5 5M4 6v12', PATH, PUSH, 'M6 4h12v10H6zM2 19l3-3 3 3 3-3 3 3 3-3 3 3 2-2', HILL, 'M9 14V5a3 3 0 0 1 6 0v9a4.5 4.5 0 1 1-6 0zM12 9v9', 'M9 8.5a3.5 3.5 0 1 0 .1 0M16 7a3.5 3.5 0 1 0 .1 0M13 14.5a3.5 3.5 0 1 0 .1 0', WAVE, 'M8.5 6a6 6 0 1 0 .1 0M15.5 6a6 6 0 1 0 .1 0', 'M8 3v7a4 4 0 0 0 8 0V3m-4 11v7M3.5 5v5m17-5v5', 'M9 18h6m-5 3h4M9 15a6.5 6.5 0 1 1 6 0v0H9z', MAGNET, 'M2 18h2c0-14 6-14 6 0 0-14 6-14 6 0 0-14 6-14 6 0'],
    SPH4U: [PATH, PUSH, 'M20 12a8 8 0 1 1-2.5-5.8M18 2v4.5h-4.5M12 12h0', 'M3 3v18m0-9h2l2-4 3 8 3-8 2 4h1m0-4h5v8h-5z', 'M7 11a4.5 4.5 0 1 0 .1 0M17 11a4.5 4.5 0 1 0 .1 0M12 8V3M8.5 8 6 4.5M15.5 8 18 4.5', 'M12 8a4 4 0 1 0 .1 0M5 17c-6 6 5 4 11-2S25 1 19 5', 'M12 8a4 4 0 1 0 .1 0M12 10.5v3M10.5 12h3M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M19 5l-2 2M7 17l-2 2', MAGNET, WAVE, 'M5 2v5m0 4v2m0 4v5M10 8a5.5 5.5 0 0 1 0 8M14 5a9.5 9.5 0 0 1 0 14M18 2.5a13 13 0 0 1 0 19', 'M12 3a9 9 0 1 0 .1 0M12 7v5l3.5 2', 'M12 11.5v1M12 7.5c5.5 0 10 2 10 4.5s-4.5 4.5-10 4.5S2 14.5 2 12s4.5-4.5 10-4.5M8.1 9.8C10.9 5 14.8 2 17 3.3s1.7 6.1-1.1 10.9S9.2 22 7 20.7s-1.7-6.1 1.1-10.9'],
  };
  const COLOUR = [['#0b63a8', '#6cc2ff'], ['#b0420f', '#ff9f6e'], ['#187040', '#68d892'], ['#6a3fc4', '#bba2ff'], ['#8a5a00', '#ffcb52'], ['#ad2468', '#ff92c2']];
  return { UNIT, ICON, WAVE, COLOUR };
})();
/* the number of the unit that chapter n is in, or 0 */
const unitOf = (course, n) => (UNITS[course] || []).findIndex(u => u.chapters.includes(n)) + 1;

const SPORTS = [['golf-on-a-slope', 'Golf', 'Hole in One'], ['three-point-shot', 'Basketball', 'Nothing but Net']];
const SIMULATIONS = [
  // SPH3U, chapter 1
  { course: 'SPH3U', chapters: [1], sections: ['1.1', '1.2', '1.5'], title: "Distance or displacement?", play: "Yellow Light",
    page: 'sph3u/distance-or-displacement.html',
    about: "Walk down the school hallway and back, and compare distance with displacement and speed with velocity.",
    game: "Get Mr. Li to school before the bell. A lost coffee, a goose with his lunch, traffic lights that need the five equations, and a moose." },
  { course: 'SPH3U', chapters: [1], sections: ['1.3b', '1.4'], title: "Motion graphs", play: "Match the Graph",
    page: 'sph3u/motion-graphs.html',
    about: "Set a car’s velocity and acceleration, and watch its three graphs draw together.",
    game: "Ride Mr. Li’s scooter down the school hallway so that his motion matches the graph." },

  // SPH3U, chapter 2
  { course: 'SPH3U', chapters: [2], sections: ['2.2b'], title: "Crossing the river", play: "Poutine or Bust",
    page: 'sph3u/crossing-a-river.html',
    about: "Set a boat’s speed and heading, and see how far the current carries it downstream.",
    game: "Put the poutine on the far shore, exactly where the current will land Mr. Li." },
  { course: 'SPH3U', chapters: [2], sections: ['2.3a to 2.3c'], title: "Projectile motion", play: "Defend the Castle!",
    page: 'sph3u/projectile-motion.html',
    about: "Launch a projectile from level ground or a cliff, and watch both velocity components.",
    game: "Defend a castle with a cannon. Clear a wall, and hit a ship that moves." },
  { course: 'SPH3U', chapters: [2], sections: ['2.3c'], title: "Projectile motion in sports", play: "Projectile motion in sports",
    page: 'sph3u/golf-on-a-slope.html', sports: SPORTS,
    about: "Hit a golf ball up or down a slope, or shoot a basketball at a hoop, and see how the speed and the angle change where it goes.",
    game: "Pick golf or basketball, and work out the shot that goes in." },

  // SPH3U, chapter 3
  { course: 'SPH3U', chapters: [3, 4], sections: ['3.3', '3.5', '4.3'], title: "Cart and hanging mass",
    page: 'sph3u/cart-on-a-table.html',
    about: "Let go of a cart tied to a hanging mass and watch the tension in the string change." },
  { course: 'SPH3U', chapters: [3], sections: ['3.4a'], title: "Newton’s third law on ice",
    page: 'sph3u/third-law.html',
    about: "Push two skaters apart and compare the forces, the accelerations and the speeds." },
  { course: 'SPH3U', chapters: [3, 4], sections: ['3.4a', '4.2a', '4.3'], title: "Tug-of-war", play: "Into the Gravy",
    page: 'sph3u/tug-of-war.html',
    about: "Change the mass and the shoes of two teams pulling on a rope, and compare the forces on each one.",
    game: "Pick soles with just enough grip to drag Mr. Li’s team into the poutine." },

  // SPH3U, chapter 4
  { course: 'SPH3U', chapters: [4], sections: ['4.1a'], title: "Skydiver and terminal speed", play: "Catch That Pizza",
    page: 'sph3u/terminal-speed.html',
    about: "Change a skydiver’s mass and area, and watch air resistance grow until it matches gravity.",
    game: "Catch Mr. Li’s falling pizza, then land without spilling his coffee." },
  { course: 'SPH3U', chapters: [4], sections: ['4.1b'], title: "Elevator and apparent weight", play: "Guess the Scale",
    page: 'sph3u/elevator.html',
    about: "Ride an elevator on a springy scale, and watch the normal force grow and shrink.",
    game: "Guess what the scale will read as the elevator speeds up and slows down." },
  { course: 'SPH3U', chapters: [4], sections: ['4.2a'], title: "Friction up close", play: "Hurry Hard!",
    page: 'sph3u/friction-up-close.html',
    about: "Pull a box until it slips, and watch friction change with the surface and the load.",
    game: "Release a curling stone so that friction stops it right on the button." },

  // SPH3U, chapter 5
  { course: 'SPH3U', chapters: [5], sections: ['5.2', '5.3'], title: "Roller coaster energy", play: "Theme Park Designer",
    page: 'sph3u/roller-coaster.html',
    about: "Follow the energy of a cart along a track, or build a track of your own.",
    game: "Design theme park rides that clear every hill, stop at the mark and stay on budget." },

  // SPH3U, chapter 6
  { course: 'SPH3U', chapters: [6], sections: ['6.3'], title: "Mixing hot and cold liquids", play: "Coffee for Mr. Li",
    page: 'sph3u/coffee-for-mr-li.html',
    about: "Pour a cold liquid into a hot one in a beaker, and watch the two settle at one temperature.",
    game: "Pour in just enough cold milk to hit Mr. Li’s perfect sipping temperature." },
  { course: 'SPH3U', chapters: [6], sections: ['6.4'], title: "Heating curve", play: "Rink Night",
    page: 'sph3u/heating-curve.html',
    about: "Heat ice until it is steam and watch the particles, the graph and the energy at once.",
    game: "Flood an outdoor rink so that it’s solid ice in time for the big hockey game." },

  // SPH3U, chapter 7
  { course: 'SPH3U', chapters: [7], sections: ['7.2'], title: "Alpha, beta and gamma radiation",
    page: 'sph3u/alpha-beta-gamma.html',
    about: "Fire each type of radiation at paper, aluminum and lead, then watch the nucleus change." },
  { course: 'SPH3U', chapters: [7], sections: ['7.3'], title: "Half-life", play: "Spot the Fake",
    page: 'sph3u/half-life.html',
    about: "Watch hundreds of nuclei decay at random and still follow a smooth curve.",
    game: "Date the finds in Mr. Li’s museum from the isotope left in each one, and catch the fake." },
  { course: 'SPH3U', chapters: [7], sections: ['7.4'], title: "Chain reaction", play: "Reactor Night Shift",
    page: 'sph3u/chain-reaction.html',
    about: "Raise and lower the control rods in a reactor core, and watch the number of free neutrons change.",
    game: "Work the night shift at a reactor, and keep a city’s lights on even when a control rod jams." },

  // SPH3U, chapter 8
  { course: 'SPH3U', chapters: [8], sections: ['8.2'], title: "How the medium moves",
    page: 'sph3u/wave-particles.html',
    about: "Follow three dots of the medium as transverse, longitudinal and complex waves pass through it." },
  { course: 'SPH3U', chapters: [8], sections: ['8.2', '8.3b', '8.5'], title: "Sound waves in air", play: "Find the Goose",
    page: 'sph3u/sound-waves.html',
    about: "Watch air particles wiggle in place while a sound wave travels past them.",
    game: "Find a goose hiding in a dark hallway from the echo of a clap." },
  { course: 'SPH3U', chapters: [8, 9], sections: ['8.4', '9.2c'], title: "Guitar strings", play: "Tune It Up",
    page: 'sph3u/guitar-strings.html',
    about: "Change the tension of six real guitar strings, and hear each note change.",
    game: "Tune Mr. Li’s guitar before the band goes on stage, with another clue for each string." },
  { course: 'SPH3U', chapters: [8], sections: ['8.5a'], title: "How high can you hear?",
    page: 'sph3u/hearing-range.html',
    about: "Step down a ladder of real tones, from ones almost everyone hears to ones only young ears can." },

  // SPH3U, chapter 9
  { course: 'SPH3U', chapters: [9], sections: ['9.1', '9.2a'], title: "Pulses and superposition",
    page: 'sph3u/pulses.html',
    about: "Send pulses through each other, or bounce them off a fixed or free end." },
  { course: 'SPH3U', chapters: [9], sections: ['9.2b', '9.2c'], title: "Standing waves",
    page: 'sph3u/standing-waves.html',
    about: "Find the harmonics of a string, an open pipe and a closed pipe." },
  { course: 'SPH3U', chapters: [9], sections: ['9.3'], title: "Beats",
    page: 'sph3u/beats.html',
    about: "Play two notes that are almost the same, hear the beats, and watch the two waves add up." },
  { course: 'SPH3U', chapters: [9, 8], sections: ['8.5b', '9.5'], title: "Doppler effect and Mach cone", play: "Save the Coffee",
    page: 'sph3u/doppler-and-mach-cone.html',
    about: "Push a sound source up to the speed of sound, then past it.",
    game: "Work out when the sonic boom arrives, and cover Mr. Li’s coffee just in time." },

  // SPH3U, chapter 10
  { course: 'SPH3U', chapters: [10], sections: ['9.4', 'Nelson 10.4'], title: "Resonance in buildings", play: "Wrecking Ball",
    page: 'sph3u/resonance.html',
    about: "Shake three buildings at different frequencies, and find out which one sways most.",
    game: "Swing a wrecking ball, knock down the decaf factory, and save the coffee shop." },

  // SPH3U, chapter 11
  { course: 'SPH3U', chapters: [11], sections: ['11.1 to 11.9'], title: "Circuit builder",
    page: 'sph3u/circuit-builder.html',
    about: "Drag batteries, bulbs, resistors, switches and meters into any circuit and watch it run." },
  { course: 'SPH3U', chapters: [11], sections: ['11.3', '11.5', '11.8'], title: "Connecting meters",
    page: 'sph3u/connecting-meters.html',
    about: "Learn to connect an ammeter, a voltmeter and an ohmmeter, and see what the usual mistakes do." },
  { course: 'SPH3U', chapters: [11], sections: ['11.6', '11.7', '11.8', '11.9'], title: "Circuits and brightness", play: "Lights Out",
    page: 'sph3u/circuits.html',
    about: "Compare bulbs in series and in parallel, and follow the charges around the circuit.",
    game: "Wire a dark cottage, light every room, and see who’s hiding inside." },

  // SPH3U, chapter 12
  { course: 'SPH3U', chapters: [12], sections: ['12.2', '12.4'], title: "From a wire to an electromagnet", play: "Scrapyard Crane",
    page: 'sph3u/wire-to-electromagnet.html',
    about: "Coil a wire, add an iron core, and watch the compasses swing.",
    game: "Set the current in a scrapyard crane, and lift Mr. Li’s car." },
  { course: 'SPH3U', chapters: [12], sections: ['12.2', '12.4', '12.5'], title: "Right-hand rules in 3D", play: "Steer by Hand Rules",
    page: 'sph3u/right-hand-rules.html',
    about: "Turn a wire, a coil and a motor’s field around in 3D, and check each direction with your hand.",
    game: "Steer Mr. Li’s ship through the rings with nothing but the motor force." },
  { course: 'SPH3U', chapters: [12, 13], sections: ['12.6', '13.4'], title: "DC motor and generator",
    page: 'sph3u/motor-and-generator.html',
    about: "Run a coil as a motor or a generator, then race a split ring against plain rings." },

  // SPH3U, chapter 13
  { course: 'SPH3U', chapters: [13], sections: ['13.1', '13.5'], title: "Faraday’s ring and the transformer", play: "Boom or Brew",
    page: 'sph3u/faraday-ring.html',
    about: "Switch a battery on and off, and watch the field in the iron ring drive a current in the second coil.",
    game: "Wind a transformer that gives Mr. Li’s coffee maker the voltage it needs." },
  { course: 'SPH3U', chapters: [13], sections: ['13.2'], title: "Lenz’s law: magnet in a pipe",
    page: 'sph3u/lenzs-law.html',
    about: "Drop a magnet down a copper pipe and see which way the induced currents push." },
  { course: 'SPH3U', chapters: [13], sections: ['13.3', '13.4'], title: "AC generator and AC motor",
    page: 'sph3u/ac-generator-and-motor.html',
    about: "Turn a coil on slip rings to make AC, then feed AC back into the same coil and try to keep it turning." },

  // SPH4U, chapter 1
  { course: 'SPH4U', chapters: [1], sections: ['1.1', '1.2'], title: "Motion graphs", play: "Match the Graph",
    page: 'sph4u/motion-graphs.html',
    about: "Set a car’s velocity and acceleration, and watch its three graphs draw together.",
    game: "Ride Mr. Li’s scooter down the school hallway so that his motion matches the graph." },
  { course: 'SPH4U', chapters: [1], sections: ['1.1 to 1.4'], title: "Displacement around a corner", play: "Coffee Drone",
    page: 'sph4u/displacement-around-a-corner.html',
    about: "Walk along two hallways with any corner between them, and compare distance with displacement in two dimensions.",
    game: "Fly Mr. Li his coffee by drone. Every answer needs a size and a direction, and a goose is after his lunch." },
  { course: 'SPH4U', chapters: [1], sections: ['1.5'], title: "Projectile motion", play: "Defend the Castle!",
    page: 'sph4u/projectile-motion.html',
    about: "Launch a projectile from level ground or a cliff, and watch both velocity components.",
    game: "Defend a castle with a cannon. Clear a wall, and hit a ship that moves." },
  { course: 'SPH4U', chapters: [1], sections: ['1.5'], title: "Projectile motion in sports", play: "Projectile motion in sports",
    page: 'sph4u/golf-on-a-slope.html', sports: SPORTS,
    about: "Hit a golf ball up or down a slope, or shoot a basketball at a hoop, and see how the speed and the angle change where it goes.",
    game: "Pick golf or basketball, and work out the shot that goes in." },
  { course: 'SPH4U', chapters: [1], sections: ['1.6'], title: "Relative velocity on a river", play: "Not Today, Geese!",
    page: 'sph4u/river-crossing.html',
    about: "Steer a boat through moving water, and compare the trip seen from the shore and from the water.",
    game: "Pick the heading that lands Mr. Li at the dock, and not among the geese." },
  { course: 'SPH4U', chapters: [1], sections: ['1.6'], title: "Flying in the wind", play: "Captain, It’s Windy",
    page: 'sph4u/flight-in-wind.html',
    about: "Pick two cities on a world map, set the heading, and see where the wind carries the plane.",
    game: "Find the heading and the time that get a plane to its city through the wind." },

  // SPH4U, chapter 2
  { course: 'SPH4U', chapters: [2], sections: ['2.3', '2.4'], title: "Ramp and friction", play: "Ski Run",
    page: 'sph4u/ramp-and-friction.html',
    about: "Tilt a crate on ice, wood or rubber until it slips.",
    game: "Wax Mr. Li’s skis so that he stops right at the coffee stand." },
  { course: 'SPH4U', chapters: [2], sections: ['2.4'], title: "Cart and pulley with friction",
    page: 'sph4u/cart-and-hanging-mass.html',
    about: "Let go of a cart tied to a hanging mass and watch the tension in the string change." },

  // SPH4U, chapter 3
  { course: 'SPH4U', chapters: [3], sections: ['3.1'], title: "Fictitious forces on a bus",
    page: 'sph4u/ball-on-a-bus.html',
    about: "Brake a bus with a rolling ball or a pendulum on it, and compare what observers on the bus and on the platform see." },
  { course: 'SPH4U', chapters: [3], sections: ['3.2a', '3.3'], title: "Letting go of a circle", play: "Hammer Throw",
    page: 'sph4u/hammer-throw.html',
    about: "Spin a hammer on a string, let go anywhere on the circle, and compare its path with the straight outward guess.",
    game: "Throw a hammer into the ring in five levels. A goose is walking off with the last one." },
  { course: 'SPH4U', chapters: [3], sections: ['3.2a', '3.3', '3.4'], title: "Rotating frames", play: "Merry-Go-Round Catch",
    page: 'sph4u/rotating-frames.html',
    about: "Let go of a rope on a turntable, and compare the path seen from the ground and from the turntable.",
    game: "Help three teachers toss a ball to each other on a turning platform." },
  { course: 'SPH4U', chapters: [3], sections: ['3.3'], title: "Banked curves", play: "Pizza Delivery",
    page: 'sph4u/banked-curve.html',
    about: "Drive around a banked curve with no friction, then add friction and downforce.",
    game: "Drive four banked curves with gas and brake, and deliver a pizza on time." },
  { course: 'SPH4U', chapters: [3, 4], sections: ['3.3', '4.5'], title: "Riding a vertical loop",
    page: 'sph4u/vertical-loop.html',
    about: "Send a cart around a loop and watch the track’s push fade and grow." },

  // SPH4U, chapter 4
  { course: 'SPH4U', chapters: [4], sections: ['4.6a', '4.6b', '4.7'], title: "Mass on a spring",
    page: 'sph4u/mass-on-a-spring.html',
    about: "Pull a block back, let go, and follow its force, velocity and energy." },
  { course: 'SPH4U', chapters: [4], sections: ['4.6a', '4.7'], title: "Bungee jump", play: "Just the Toes!",
    page: 'sph4u/bungee-jump.html',
    about: "Change the cord, the mass and the height of a bungee jump, and follow the energy on the way down.",
    game: "Send Mr. Li off a bridge over the Rideau River so that he just dips his toes." },

  // SPH4U, chapter 5
  { course: 'SPH4U', chapters: [5], sections: ['5.1'], title: "Impulse and airbags", play: "Mr. Li vs. the Wall",
    page: 'sph4u/airbag-crash.html',
    about: "Run the same crash twice and compare the force on the dummy as time passes.",
    game: "Set an airbag that stops Mr. Li safely, not too stiff and not too soft." },
  { course: 'SPH4U', chapters: [5], sections: ['5.3', '5.5'], title: "Collisions", play: "Pool Shark",
    page: 'sph4u/collisions-2d.html',
    about: "Collide two air hockey pucks, and add up the momentum arrows before and after.",
    game: "Aim a pool shot so that the ball ends up at the pocket, even when the ball is already moving." },

  // SPH4U, chapter 6
  { course: 'SPH4U', chapters: [6], sections: ['6.2'], title: "Orbits and energy", play: "Slingshot to Mars",
    page: 'sph4u/orbits-and-energy.html',
    about: "Launch a satellite into orbit, or fast enough to escape.",
    game: "Send a coffee to Mars, with a little help from the gravity of Venus and Earth." },

  // SPH4U, chapter 7
  { course: 'SPH4U', chapters: [7], sections: ['7.3a', '7.3b', '7.5'], title: "Electric field lines", play: "Hands Off the Puck!",
    page: 'sph4u/electric-field-lines.html',
    about: "Drag two charges around, and probe the electric field between them.",
    game: "Place a charge that steers a charged puck into the net." },
  { course: 'SPH4U', chapters: [7], sections: ['7.4', '7.5'], title: "Electric potential hills",
    page: 'sph4u/electric-potential.html',
    about: "See electric potential as hills and valleys, then let a charge go and follow its energy." },
  { course: 'SPH4U', chapters: [7], sections: ['7.6'], title: "Millikan’s oil drop",
    page: 'sph4u/millikan-oil-drop.html',
    about: "Balance the drop, then work out its charge." },

  // SPH4U, chapter 8
  { course: 'SPH4U', chapters: [8], sections: ['8.1', '8.2', '8.3'], title: "Right-hand rules in 3D", play: "Steer by Hand Rules",
    page: 'sph4u/right-hand-rules.html',
    about: "Turn a wire, a coil and a motor’s field around in 3D, and check each direction with your hand.",
    game: "Steer Mr. Li’s ship through the rings with nothing but the motor force." },
  { course: 'SPH4U', chapters: [8], sections: ['8.2', '8.4'], title: "Charges in a magnetic field", play: "Catch the Ion",
    page: 'sph4u/charges-in-a-magnetic-field.html',
    about: "Send an ion into a magnetic field, and see where it lands on the detector of a mass spectrometer.",
    game: "Set the magnetic field so that a disguised ion bends into the right jar. Then sort two isotopes at once." },
  { course: 'SPH4U', chapters: [8], sections: ['8.3'], title: "Inside a loudspeaker", play: "Save Mr. Li’s Ears",
    page: 'sph4u/loudspeaker.html',
    about: "Change the current, the turns and the magnet, and see how the force moves a speaker’s cone.",
    game: "Find the current and the turns that save Mr. Li’s ears." },
  { course: 'SPH4U', chapters: [8], sections: ['8.4'], title: "Helical motion", play: "Light the Aurora",
    page: 'sph4u/helical-motion.html',
    about: "Send a charge through parallel electric and magnetic fields, and watch a helix form.",
    game: "Steer a charge from the solar wind so that it lights the aurora, in five levels." },

  // SPH4U, chapter 9
  { course: 'SPH4U', chapters: [9], sections: ['9.1', '9.2'], title: "Refraction: water waves and light", short: "Refraction", play: "Laser Heist",
    page: 'sph4u/refraction.html',
    about: "Send water waves or a laser across a boundary, and see how far they bend.",
    game: "Open the vault of the coffee museum with a laser, mirrors, glass and jelly." },
  { course: 'SPH4U', chapters: [9], sections: ['9.3'], title: "Diffraction through a gap", short: "Diffraction", play: "Calm Harbour",
    page: 'sph4u/diffraction.html',
    about: "Change the gap and the wavelength, and watch waves spread out behind a barrier.",
    game: "Size a harbour gap to keep sailboats calm: in a storm, in shallow water and with a surfer nearby." },
  { course: 'SPH4U', chapters: [9], sections: ['9.4'], title: "Light: particle or wave?",
    page: 'sph4u/particle-or-wave.html',
    about: "Compare Newton’s particles with Huygens’s waves as light enters water." },
  { course: 'SPH4U', chapters: [9], sections: ['9.5'], title: "Two-point-source interference", short: "Two point sources", play: "Duck Crossing",
    page: 'sph4u/two-point-sources.html',
    about: "Change the spacing and the wavelength of two sources, and drag a probe through the pattern.",
    game: "Lead a duck to the dock along a calm nodal line, then along the big waves." },
  { course: 'SPH4U', chapters: [9], sections: ['9.5'], title: "Young’s double slit", play: "Laser Detective",
    page: 'sph4u/double-slit.html',
    about: "Shine a laser through two slits, change the spacing, and measure the fringes on the screen.",
    game: "Match the fringes on a museum camera to the laser or the slits of one of five suspects, even under water." },

  // SPH4U, chapter 10
  { course: 'SPH4U', chapters: [10], sections: ['10.1a'], title: "Thin films",
    page: 'sph4u/thin-films.html',
    about: "Change a soap film’s thickness and see why it shows colours, or goes black." },
  { course: 'SPH4U', chapters: [10], sections: ['10.2a', '10.2b', '10.3'], title: "Slits and gratings",
    page: 'sph4u/slits-and-gratings.html',
    about: "Go from one slit to a diffraction grating and watch the pattern on the screen." },
  { course: 'SPH4U', chapters: [10], sections: ['10.2b'], title: "Two headlights or one?",
    page: 'sph4u/two-headlights.html',
    about: "Drive a car away at night and watch diffraction blur its two headlights into one." },
  { course: 'SPH4U', chapters: [10], sections: ['10.4'], title: "Electromagnetic waves in 3D",
    page: 'sph4u/electromagnetic-waves.html',
    about: "Turn a light wave around to see its electric and magnetic fields, then block it with filters." },

  // SPH4U, chapter 11
  { course: 'SPH4U', chapters: [11], sections: ['11.1'], title: "Frames of reference",
    page: 'sph4u/frames-of-reference.html',
    about: "A ball and a flash of light on a train, seen from two frames." },
  { course: 'SPH4U', chapters: [11], sections: ['11.1'], title: "Lightning strike at the same time?",
    page: 'sph4u/simultaneity.html',
    about: "Watch two lightning strikes from a platform and from a fast train, then compare the clocks." },
  { course: 'SPH4U', chapters: [11], sections: ['11.2'], title: "The light clock",
    page: 'sph4u/light-clock.html',
    about: "See why a moving clock ticks more slowly." },
  { course: 'SPH4U', chapters: [11], sections: ['11.2', '11.3a'], title: "Muons near light speed", play: "Catch the Muons",
    page: 'sph4u/muon-race.html',
    about: "Change the speed of the muons, and count how many reach the ground in each frame.",
    game: "Send Mr. Li’s detector to the spot on the mountain where half of the muons are left." },
  { course: 'SPH4U', chapters: [11], sections: ['11.2', '11.3a'], title: "The twin paradox", play: "The Younger Twin",
    page: 'sph4u/twin-trip.html',
    about: "Send one twin to a star and back, and compare their ages when they meet again.",
    game: "Fly to a star and make it home for the birthday party on time, by your clock or by your twin’s." },
  { course: 'SPH4U', chapters: [11], sections: ['11.3a'], title: "Length contraction",
    page: 'sph4u/length-contraction.html',
    about: "Measure a passing spaceship at different speeds." },
  { course: 'SPH4U', chapters: [11], sections: ['11.3b', '11.4'], title: "Momentum and energy",
    page: 'sph4u/momentum-and-energy.html',
    about: "Push an electron toward c and compare with Newton." },

  // SPH4U, chapter 12
  { course: 'SPH4U', chapters: [12], sections: ['12.1', '12.3'], title: "Electrons one at a time",
    page: 'sph4u/electrons-one-at-a-time.html',
    about: "Fire single electrons at two slits and watch their dots build up a pattern." },
  { course: 'SPH4U', chapters: [12], sections: ['12.2a'], title: "Photoelectric effect", play: "Open Sesame",
    page: 'sph4u/photoelectric-effect.html',
    about: "Change the light’s wavelength and brightness, and see which light frees electrons from a metal.",
    game: "Pick the light that opens Mr. Li’s electric-eye door." },
  { course: 'SPH4U', chapters: [12], sections: ['12.2b'], title: "Hot objects and colour",
    page: 'sph4u/hot-objects.html',
    about: "Heat an object from dull red to blue-white and watch its spectrum grow and shift." },
  { course: 'SPH4U', chapters: [12], sections: ['12.6'], title: "Build a particle",
    page: 'sph4u/quark-builder.html',
    about: "Combine quarks into protons, neutrons and other particles, then try to pull one out." },
];

/* the entries of the file called name, without folder and .html. A file that shares an entry with another gets its own address and its own game's name */
const simsOf = name => SIMULATIONS.flatMap(s => { const file = s.page.split('/').pop().replace('.html', ''), k = (s.sports || []).find(q => q[0] === name); return k ? [{ ...s, page: s.page.replace(file, name), play: k[2], sports: null }] : file === name ? [s] : []; });

/* its tag, such as SPH4U 2.3, 2.4 */
const simTag = s => s.course + ' ' + (s.sections ? s.sections.join(', ') : 'Ch ' + s.chapters.join(', '));

/* the address of a simulation when it is opened from chapter c of its course */
const simLink = (s, c = s.chapters[0]) => {
  const q = [];
  if (s.sports) q.push('sports'); /* the page asks which sport */
  if (SIMULATIONS.find(o => o.page === s.page) !== s) q.push('course=' + s.course);
  if (c !== s.chapters[0]) q.push('ch=' + c);
  return s.page + (q.length ? '?' + q.join('&') : '');
};

/* A browser can keep a copy of a page for ten minutes. Ask whether a newer one is up, and switch to it if nobody has started yet */
if (typeof document !== 'undefined' && document.currentScript && window.fetch && location.protocol === 'https:') {
  const mine = +(/v=(\d+)/.exec(document.currentScript.src) || [0, 0])[1], home = !/\/sph\du\//.test(location.pathname);
  let busy = false, last = 0;
  if (!home) for (const e of ['pointerdown', 'keydown']) addEventListener(e, () => { busy = true; }, { once: true, capture: true });
  const look = () => {
    if (busy || Date.now() - last < 5000) return;
    last = Date.now();
    fetch(location.pathname, { cache: 'no-cache' }).then(r => r.ok ? r.text() : '').then(h => {
      const v = +(/catalogue\.js\?v=(\d+)/.exec(h) || [0, 0])[1], key = 'fresh ' + location.pathname;
      if (busy || !mine || v <= mine || sessionStorage.getItem(key) === '' + v) return;
      sessionStorage.setItem(key, v); location.reload();
    }).catch(() => {});
  };
  look();
  /* the home page also looks again when someone comes back to it */
  if (home) { addEventListener('pageshow', e => { if (e.persisted) look(); }); document.addEventListener('visibilitychange', () => { if (!document.hidden) look(); }); }
}
