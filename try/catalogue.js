/* The list of everything on the site. The home page and the bar at the top of each
   simulation are both built from it, so adding a simulation takes one new entry.

   course    'SPH3U' or 'SPH4U'
   chapters  the chapter it belongs to, or several: [8, 9]
   short     optional shorter title for the bar at the top of each simulation
   sections  the coursebook sections it fits, in order: ['9.1', '9.2a']. They show as a tag,
             such as SPH3U 9.1, 9.2a, on the home page and on the simulation's own page.
             Leave it out when no section fits, and the tag shows the chapter: SPH3U Ch 9
   page      where the file is, such as 'sph4u/my-new-page.html'
   about     one sentence for its card on the home page
   draft     optional: true keeps it off the menus until it is ready
   To show one page in both courses, give it two entries with the same page, each with the
   sections of its own course.                                                       */

const CHAPTERS = {
  SPH3U: {
    1: "Motion in 1D",
    2: "Motion in 2D",
    3: "Forces",
    4: "Forces and friction",
    5: "Work, energy and power",
    6: "Thermal energy",
    7: "Nuclear energy",
    8: "Vibrations and waves",
    9: "Wave interactions",
    10: "Applications of waves",
    11: "Electricity and circuits",
    12: "Electromagnetism",
    13: "Electromagnetic induction",
  },
  SPH4U: {
    1: "Kinematics",
    2: "Dynamics",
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
    13: "The Standard Model",
  },
};

const SIMULATIONS = [
  // SPH3U, chapter 1
  { course: 'SPH3U', chapters: [1], sections: ['1.3b', '1.4'], title: "Motion graphs",
    page: 'sph3u/motion-graphs.html',
    about: "Ride Mr. Li’s scooter to match a graph, or drive a car and watch all three graphs draw together." },

  // SPH3U, chapter 2
  { course: 'SPH3U', chapters: [2], sections: ['2.2b'], title: "Crossing the river",
    page: 'sph3u/crossing-a-river.html',
    about: "Aim a boat across a moving river and see how far the current carries it, then get Mr. Li across for poutine." },
  { course: 'SPH3U', chapters: [2], sections: ['2.3a to 2.3c'], title: "Projectile motion",
    page: 'sph3u/projectile-motion.html',
    about: "Defend a castle with a cannon, or fire from level ground, and watch both velocity components." },
  { course: 'SPH3U', chapters: [2], sections: ['2.3c'], title: "Golf shot on a slope",
    page: 'sph3u/golf-on-a-slope.html',
    about: "Hit a golf ball from a hillside and work out how far along the slope it lands." },
  { course: 'SPH3U', chapters: [2], sections: ['2.3c'], title: "Three-point shot",
    page: 'sph3u/three-point-shot.html',
    about: "Set the distance, speed, angle and jump until the player sinks a perfect three-pointer." },

  // SPH3U, chapter 3
  { course: 'SPH3U', chapters: [3, 4], sections: ['3.3', '3.4b', '4.2b'], title: "Cart and hanging mass",
    page: 'sph3u/cart-on-a-table.html',
    about: "Let go of a cart tied to a hanging mass and watch the tension in the string change." },
  { course: 'SPH3U', chapters: [3], sections: ['3.4a'], title: "Newton’s third law on ice",
    page: 'sph3u/third-law.html',
    about: "Push two skaters apart and compare the forces, the accelerations and the speeds." },
  { course: 'SPH3U', chapters: [3, 4], sections: ['3.4a', '4.2a', '4.2b'], title: "Tug-of-war",
    page: 'sph3u/tug-of-war.html',
    about: "Drag Mr. Li into the poutine, and find out why the floor, not the rope, picks the winner." },

  // SPH3U, chapter 4
  { course: 'SPH3U', chapters: [4], sections: ['4.1a'], title: "Skydiver and terminal speed",
    page: 'sph3u/terminal-speed.html',
    about: "Watch air resistance grow until it matches gravity, or catch Mr. Li’s falling pizza and land without spilling his coffee." },
  { course: 'SPH3U', chapters: [4], sections: ['4.1b'], title: "Elevator and apparent weight",
    page: 'sph3u/elevator.html',
    about: "Ride an elevator on a springy scale and watch the normal force grow and shrink, or guess what the scale will read." },
  { course: 'SPH3U', chapters: [4], sections: ['4.2a'], title: "Friction up close",
    page: 'sph3u/friction-up-close.html',
    about: "Pull a box until it slips and watch friction change, or release a curling stone so that friction stops it on the button." },

  // SPH3U, chapter 5
  { course: 'SPH3U', chapters: [5], sections: ['5.2', '5.3'], title: "Roller coaster energy",
    page: 'sph3u/roller-coaster.html',
    about: "Follow the energy along a track, build your own, or design theme park rides on a budget." },

  // SPH3U, chapter 6
  { course: 'SPH3U', chapters: [6], sections: ['6.3'], title: "Coffee for Mr. Li",
    page: 'sph3u/coffee-for-mr-li.html',
    about: "Mix hot coffee and cold milk, then hit Mr. Li's perfect sipping temperature." },
  { course: 'SPH3U', chapters: [6], sections: ['6.4'], title: "Heating curve",
    page: 'sph3u/heating-curve.html',
    about: "Heat ice until it is steam and watch the particles, the graph and the energy at once." },

  // SPH3U, chapter 7
  { course: 'SPH3U', chapters: [7], sections: ['7.2'], title: "Alpha, beta and gamma radiation",
    page: 'sph3u/alpha-beta-gamma.html',
    about: "Fire each type of radiation at paper, aluminum and lead, then watch the nucleus change." },
  { course: 'SPH3U', chapters: [7], sections: ['7.3'], title: "Half-life",
    page: 'sph3u/half-life.html',
    about: "Watch hundreds of nuclei decay at random and still follow a smooth curve." },
  { course: 'SPH3U', chapters: [7], sections: ['7.4a', '7.6'], title: "Chain reaction",
    page: 'sph3u/chain-reaction.html',
    about: "Run a reactor core with control rods, then work a night shift and keep a city’s lights on." },

  // SPH3U, chapter 8
  { course: 'SPH3U', chapters: [8], sections: ['8.2'], title: "How the medium moves",
    page: 'sph3u/wave-particles.html',
    about: "Follow three dots of the medium as transverse, longitudinal and complex waves pass through it." },
  { course: 'SPH3U', chapters: [8], sections: ['8.2', '8.3b', '8.5'], title: "Sound waves in air",
    page: 'sph3u/sound-waves.html',
    about: "Find a hidden goose from the echo of a clap, or watch air particles wiggle in place while a sound wave travels past them." },
  { course: 'SPH3U', chapters: [8, 9], sections: ['8.4', '9.2c'], title: "Guitar strings",
    page: 'sph3u/guitar-strings.html',
    about: "Tighten six real guitar strings and hear each note change, or tune Mr. Li’s guitar before the show." },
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
  { course: 'SPH3U', chapters: [9, 8], sections: ['8.5b', '9.5'], title: "Doppler effect and Mach cone",
    page: 'sph3u/doppler-and-mach-cone.html',
    about: "Push a sound source up to the speed of sound, then past it." },

  // SPH3U, chapter 10
  { course: 'SPH3U', chapters: [10], sections: ['9.4', 'Nelson 10.4'], title: "Resonance in buildings",
    page: 'sph3u/resonance.html',
    about: "Push Mr. Li on a swing in time with its natural frequency, or shake three buildings and find out which one sways most." },

  // SPH3U, chapter 11
  { course: 'SPH3U', chapters: [11], sections: ['11.1 to 11.9'], title: "Circuit builder",
    page: 'sph3u/circuit-builder.html',
    about: "Drag batteries, bulbs, resistors, switches and meters into any circuit and watch it run." },
  { course: 'SPH3U', chapters: [11], sections: ['11.3', '11.5', '11.8'], title: "Connecting meters",
    page: 'sph3u/connecting-meters.html',
    about: "Learn to connect an ammeter, a voltmeter and an ohmmeter, and see what the usual mistakes do." },
  { course: 'SPH3U', chapters: [11], sections: ['11.6', '11.7', '11.8', '11.9'], title: "Circuits and brightness",
    page: 'sph3u/circuits.html',
    about: "Build series and parallel circuits, or wire Mr. Li’s house for a party without blowing the fuse." },

  // SPH3U, chapter 12
  { course: 'SPH3U', chapters: [12], sections: ['12.2', '12.4'], title: "From a wire to an electromagnet",
    page: 'sph3u/wire-to-electromagnet.html',
    about: "Coil a wire, add an iron core and watch the compasses swing, or run a scrapyard crane and lift Mr. Li’s car." },
  { course: 'SPH3U', chapters: [12], sections: ['12.2', '12.4', '12.5'], title: "Right-hand rules in 3D",
    page: 'sph3u/right-hand-rules.html',
    about: "Turn a wire, a coil and a motor’s field around in 3D, then predict each direction with your hand." },
  { course: 'SPH3U', chapters: [12, 13], sections: ['12.5', '13.3'], title: "DC motor and generator",
    page: 'sph3u/motor-and-generator.html',
    about: "Swap split rings for slip rings and see what the coil does." },
  { course: 'SPH3U', chapters: [12], sections: ['12.5'], title: "Why motors need a split ring",
    page: 'sph3u/split-ring.html',
    about: "Run two motors side by side, one with a split ring and one without, and watch the current in each side of the coil." },

  // SPH3U, chapter 13
  { course: 'SPH3U', chapters: [13], sections: ['13.1', '13.5'], title: "Faraday’s ring and the transformer",
    page: 'sph3u/faraday-ring.html',
    about: "Switch a battery on and off, watch the field in the iron ring, or wind a transformer that runs Mr. Li’s coffee maker." },
  { course: 'SPH3U', chapters: [13], sections: ['13.2'], title: "Lenz’s law: magnet in a pipe",
    page: 'sph3u/lenzs-law.html',
    about: "Drop a magnet down a copper pipe and see which way the induced currents push." },
  { course: 'SPH3U', chapters: [13], sections: ['13.3'], title: "AC generator and AC motor",
    page: 'sph3u/ac-generator-and-motor.html',
    about: "Turn a coil on slip rings to make AC, then feed AC back into the same coil and try to keep it turning." },

  // SPH4U, chapter 1
  { course: 'SPH4U', chapters: [1], sections: ['1.1', '1.2'], title: "Motion graphs",
    page: 'sph4u/motion-graphs.html',
    about: "Ride Mr. Li’s scooter to match a graph, or drive a car and watch all three graphs draw together." },
  { course: 'SPH4U', chapters: [1], sections: ['1.5'], title: "Projectile motion",
    page: 'sph4u/projectile-motion.html',
    about: "Defend a castle with a cannon, or fire from level ground, and watch both velocity components." },
  { course: 'SPH4U', chapters: [1], sections: ['1.5'], title: "Golf shot on a slope",
    page: 'sph4u/golf-on-a-slope.html',
    about: "Hit a golf ball from a hillside and work out how far along the slope it lands." },
  { course: 'SPH4U', chapters: [1], sections: ['1.5'], title: "Three-point shot",
    page: 'sph4u/three-point-shot.html',
    about: "Set the distance, speed, angle and jump until the player sinks a perfect three-pointer." },
  { course: 'SPH4U', chapters: [1], sections: ['1.6'], title: "Crossing the river",
    page: 'sph4u/river-crossing.html',
    about: "Aim a boat across a moving river and see which way it really goes, then get Mr. Li to the right dock." },
  { course: 'SPH4U', chapters: [1], sections: ['1.6'], title: "Flying in the wind",
    page: 'sph4u/flight-in-wind.html',
    about: "Pick two cities on a world map, check the winds between them, then find the heading that gets the plane there." },

  // SPH4U, chapter 2
  { course: 'SPH4U', chapters: [2], sections: ['2.3', '2.4'], title: "Ramp and friction",
    page: 'sph4u/ramp-and-friction.html',
    about: "Tilt a crate on ice, wood or rubber until it slips, or wax Mr. Li’s skis so that he stops at the coffee stand." },
  { course: 'SPH4U', chapters: [2], sections: ['2.4'], title: "Cart and hanging mass",
    page: 'sph4u/cart-and-hanging-mass.html',
    about: "Let go of a cart tied to a hanging mass and watch the tension in the string change." },

  // SPH4U, chapter 3
  { course: 'SPH4U', chapters: [3], sections: ['3.1'], title: "Fictitious forces on a bus",
    page: 'sph4u/ball-on-a-bus.html',
    about: "Brake a bus with a rolling ball or a pendulum on it, and compare what observers on the bus and on the platform see." },
  { course: 'SPH4U', chapters: [3], sections: ['3.2a', '3.3', '3.4'], title: "Rotating frames",
    page: 'sph4u/rotating-frames.html',
    about: "Ride a merry-go-round and let go of the rope, or toss a ball between three teachers as the platform turns." },
  { course: 'SPH4U', chapters: [3], sections: ['3.3'], title: "Banked curves",
    page: 'sph4u/banked-curve.html',
    about: "Drive around a banked curve with no friction, then add friction and downforce, or deliver a pizza around four curves." },
  { course: 'SPH4U', chapters: [3, 4], sections: ['3.3', '4.5'], title: "Riding a vertical loop",
    page: 'sph4u/vertical-loop.html',
    about: "Send a cart around a loop and watch the track’s push fade and grow." },

  // SPH4U, chapter 4
  { course: 'SPH4U', chapters: [4], sections: ['4.6a', '4.6b', '4.7'], title: "Mass on a spring",
    page: 'sph4u/mass-on-a-spring.html',
    about: "Pull a block back, let go, and follow its force, velocity and energy." },
  { course: 'SPH4U', chapters: [4], sections: ['4.6a', '4.7'], title: "Bungee jump",
    page: 'sph4u/bungee-jump.html',
    about: "Send Mr. Li off a bridge over the Rideau River, and choose the cord so that he just dips his toes." },

  // SPH4U, chapter 5
  { course: 'SPH4U', chapters: [5], sections: ['5.1'], title: "Impulse and airbags",
    page: 'sph4u/airbag-crash.html',
    about: "Run the same crash twice and compare the force on the dummy as time passes." },
  { course: 'SPH4U', chapters: [5], sections: ['5.3', '5.5'], title: "2D collisions",
    page: 'sph4u/collisions-2d.html',
    about: "Collide two air hockey pucks and add up the momentum arrows, or aim a pool shot and stop the ball right at the pocket." },

  // SPH4U, chapter 6
  { course: 'SPH4U', chapters: [6], sections: ['6.2'], title: "Orbits and energy",
    page: 'sph4u/orbits-and-energy.html',
    about: "Launch a satellite into orbit, or fast enough to escape." },

  // SPH4U, chapter 7
  { course: 'SPH4U', chapters: [7], sections: ['7.3a', '7.3b', '7.5'], title: "Electric field lines",
    page: 'sph4u/electric-field-lines.html',
    about: "Drag charges around and probe the field, or steer a charged puck into the net." },
  { course: 'SPH4U', chapters: [7], sections: ['7.4', '7.5'], title: "Electric potential hills",
    page: 'sph4u/electric-potential.html',
    about: "See electric potential as hills and valleys, then let a charge go and follow its energy." },
  { course: 'SPH4U', chapters: [7], sections: ['7.6'], title: "Millikan’s oil drop",
    page: 'sph4u/millikan-oil-drop.html',
    about: "Balance the drop, then work out its charge." },

  // SPH4U, chapter 8
  { course: 'SPH4U', chapters: [8], sections: ['8.1', '8.2', '8.3'], title: "Right-hand rules in 3D",
    page: 'sph4u/right-hand-rules.html',
    about: "Turn a wire, a coil and a motor’s field around in 3D, then predict each direction with your hand." },
  { course: 'SPH4U', chapters: [8], sections: ['8.2', '8.4'], title: "Charges in a magnetic field",
    page: 'sph4u/charges-in-a-magnetic-field.html',
    about: 'Bend a disguised ion into the right jar, or sort isotopes like a mass spectrometer.' },
  { course: 'SPH4U', chapters: [8], sections: ['8.3'], title: "Inside a loudspeaker",
    page: 'sph4u/loudspeaker.html',
    about: "See how a magnet and a coil push a speaker’s cone, or find the current and turns that save Mr. Li’s ears." },
  { course: 'SPH4U', chapters: [8], sections: ['8.4'], title: "Helical motion",
    page: 'sph4u/helical-motion.html',
    about: "Send a charge through parallel electric and magnetic fields and watch a helix form, or steer a charge that lights the aurora." },

  // SPH4U, chapter 9
  { course: 'SPH4U', chapters: [9], sections: ['9.1', '9.2'], title: "Water waves",
    page: 'sph4u/water-waves.html',
    about: "Steer a wave to a surfer, or send waves from deep into shallow water and compare v, f and λ." },
  { course: 'SPH4U', chapters: [9], sections: ['9.2'], title: "Refraction and total internal reflection", short: "Refraction",
    page: 'sph4u/refraction.html',
    about: "Spear a fish that isn’t where it looks, or aim a laser and look for the critical angle." },
  { course: 'SPH4U', chapters: [9], sections: ['9.3'], title: "Diffraction through a gap", short: "Diffraction",
    page: 'sph4u/diffraction.html',
    about: "Size a harbour gap so that the boats inside stay calm, or watch waves spread in a ripple tank." },
  { course: 'SPH4U', chapters: [9], sections: ['9.4'], title: "Light: particle or wave?",
    page: 'sph4u/particle-or-wave.html',
    about: "Compare Newton’s particles with Huygens’s waves as light enters water." },
  { course: 'SPH4U', chapters: [9], sections: ['9.5'], title: "Two-point-source interference", short: "Two point sources",
    page: 'sph4u/two-point-sources.html',
    about: "Lead a duck to the dock along a calm nodal line, or drag a probe through the pattern." },
  { course: 'SPH4U', chapters: [9], sections: ['9.5'], title: "Young’s double slit",
    page: 'sph4u/double-slit.html',
    about: "Match a fringe pattern to a suspect’s laser, or measure the fringes yourself." },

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
  { course: 'SPH4U', chapters: [11], sections: ['11.2', '11.3a'], title: "Muon race",
    page: 'sph4u/muon-race.html',
    about: "Race muons down a mountain before they decay, or count how many reach the ground in each frame." },
  { course: 'SPH4U', chapters: [11], sections: ['11.2', '11.3a'], title: "Twin trip",
    page: 'sph4u/twin-trip.html',
    about: "Send one twin to a star and back, then try to bring them home exactly 30 years younger." },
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
  { course: 'SPH4U', chapters: [12], sections: ['12.2a'], title: "Photoelectric effect",
    page: 'sph4u/photoelectric-effect.html',
    about: "Test which light frees electrons, or pick the light that opens an electric-eye door." },
  { course: 'SPH4U', chapters: [12], sections: ['12.2b'], title: "Hot objects and colour",
    page: 'sph4u/hot-objects.html',
    about: "Heat an object from dull red to blue-white and watch its spectrum grow and shift." },

  // SPH4U, chapter 13
  { course: 'SPH4U', chapters: [13], title: "Build a particle",
    page: 'sph4u/quark-builder.html',
    about: "Combine quarks into protons, neutrons and other particles, then try to pull one out." },
];

/* its tag, such as SPH4U 2.3, 2.4 */
const simTag = s => s.course + ' ' + (s.sections ? s.sections.join(', ') : 'Ch ' + s.chapters.join(', '));

/* the address of a simulation when it is opened from chapter c of its course */
const simLink = (s, c = s.chapters[0]) => {
  const q = [];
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
