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
    2: "Motion in two dimensions",
    3: "Forces",
    4: "Forces and friction",
    5: "Work, energy and power",
    8: "Vibrations and waves",
    9: "Wave interactions",
    12: "Electromagnetism",
    13: "Electromagnetic induction",
  },
  SPH4U: {
    1: "Kinematics",
    2: "Dynamics",
    3: "Circular motion",
    5: "Momentum and collisions",
    6: "Gravitational fields",
    7: "Electric fields",
    8: "Magnetic fields",
    9: "Waves and light",
    11: "Special relativity",
    12: "Quantum mechanics",
  },
};

const SIMULATIONS = [
  // SPH3U, chapter 2
  { course: 'SPH3U', chapters: [2], sections: ['2.3a', '2.3b', '2.3c'], title: "Projectile motion",
    page: 'sph3u/projectile-motion.html',
    about: "Launch from the ground or a cliff and watch both velocity components." },

  // SPH3U, chapter 5
  { course: 'SPH3U', chapters: [5], sections: ['5.2', '5.3'], title: "Roller coaster energy",
    page: 'sph3u/roller-coaster.html',
    about: "Follow gravitational, kinetic and friction energy along the track." },

  // SPH3U, chapter 9
  { course: 'SPH3U', chapters: [9], sections: ['9.1', '9.2a'], title: "Pulses and superposition",
    page: 'sph3u/pulses.html',
    about: "Send pulses through each other, or bounce them off a fixed or free end." },
  { course: 'SPH3U', chapters: [9], sections: ['9.2b', '9.2c'], title: "Standing waves",
    page: 'sph3u/standing-waves.html',
    about: "Find the harmonics of a string, an open pipe and a closed pipe." },

  { course: 'SPH3U', chapters: [9, 8], sections: ['8.5b', '9.5'], title: "Doppler effect and Mach cone",
    page: 'sph3u/doppler-and-mach-cone.html',
    about: "Push a sound source up to the speed of sound, then past it." },

  // SPH3U, chapter 12-13
  { course: 'SPH3U', chapters: [12, 13], sections: ['12.5', '13.3'], title: "DC motor and generator",
    page: 'sph3u/motor-and-generator.html',
    about: "Swap split rings for slip rings and see what the coil does." },

  // SPH4U, chapter 1
  { course: 'SPH4U', chapters: [1], sections: ['1.5'], title: "Projectile motion",
    page: 'sph3u/projectile-motion.html',
    about: "Launch from the ground or a cliff and watch both velocity components." },

  // SPH4U, chapter 2
  { course: 'SPH4U', chapters: [2], sections: ['2.3', '2.4'], title: "Ramp and friction",
    page: 'sph4u/ramp-and-friction.html',
    about: "Tilt the ramp until the block slides, with a live free-body diagram." },

  // SPH4U, chapter 3
  { course: 'SPH4U', chapters: [3], sections: ['3.2a', '3.3', '3.4'], title: "Rotating frames",
    page: 'sph4u/rotating-frames.html',
    about: "Cut the string, then compare the ground view with the turntable view." },

  // SPH4U, chapter 5
  { course: 'SPH4U', chapters: [5], sections: ['5.3', '5.5'], title: "2D collisions",
    page: 'sph4u/collisions-2d.html',
    about: "Set the masses and the off-centre hit, then check momentum and energy." },

  // SPH4U, chapter 6
  { course: 'SPH4U', chapters: [6], sections: ['6.2'], title: "Orbits and energy",
    page: 'sph4u/orbits-and-energy.html',
    about: "Launch a satellite into orbit, or fast enough to escape." },

  // SPH4U, chapter 7
  { course: 'SPH4U', chapters: [7], sections: ['7.3a', '7.3b', '7.5'], title: "Electric field lines",
    page: 'sph4u/electric-field-lines.html',
    about: "Drag charges around and probe the field and the potential." },
  { course: 'SPH4U', chapters: [7], sections: ['7.6'], title: "Millikan’s oil drop",
    page: 'sph4u/millikan-oil-drop.html',
    about: "Balance the drop, then work out its charge." },

  // SPH4U, chapter 8
  { course: 'SPH4U', chapters: [8], sections: ['8.2', '8.4'], title: "Charges in a magnetic field",
    page: 'sph4u/charges-in-a-magnetic-field.html',
    about: "Fire ions into a field and sort isotopes like a mass spectrometer." },
  { course: 'SPH4U', chapters: [8], sections: ['8.1'], title: "Right-hand rules in 3D",
    page: 'sph4u/right-hand-rules.html',
    about: "Turn a wire and a solenoid around, and predict which way the field points." },

  // SPH4U, chapter 9
  { course: 'SPH4U', chapters: [9], sections: ['9.1', '9.2'], title: "Water waves",
    page: 'sph4u/water-waves.html',
    about: "Send waves from deep into shallow water and compare v, f and λ." },
  { course: 'SPH4U', chapters: [9], sections: ['9.2'], title: "Refraction and total internal reflection", short: "Refraction",
    page: 'sph4u/refraction.html',
    about: "Aim a laser at a boundary and look for the critical angle." },
  { course: 'SPH4U', chapters: [9], sections: ['9.3'], title: "Diffraction through a gap", short: "Diffraction",
    page: 'sph4u/diffraction.html',
    about: "Change the gap and the wavelength to see when waves spread most." },
  { course: 'SPH4U', chapters: [9], sections: ['9.5'], title: "Two-point-source interference", short: "Two point sources",
    page: 'sph4u/two-point-sources.html',
    about: "Drag a probe through the pattern to find the nodal lines." },
  { course: 'SPH4U', chapters: [9], sections: ['9.4'], title: "Light: particle or wave?",
    page: 'sph4u/particle-or-wave.html',
    about: "Compare Newton’s particles with Huygens’s waves as light enters water." },
  { course: 'SPH4U', chapters: [9], sections: ['9.5'], title: "Young’s double slit",
    page: 'sph4u/double-slit.html',
    about: "Measure the fringes and find the wavelength of a mystery laser." },

  // SPH4U, chapter 11
  { course: 'SPH4U', chapters: [11], sections: ['11.1'], title: "Frames of reference",
    page: 'sph4u/frames-of-reference.html',
    about: "A ball and a flash of light on a train, seen from two frames." },
  { course: 'SPH4U', chapters: [11], sections: ['11.2'], title: "The light clock",
    page: 'sph4u/light-clock.html',
    about: "See why a moving clock ticks more slowly." },
  { course: 'SPH4U', chapters: [11], sections: ['11.2', '11.3a'], title: "Muon race",
    page: 'sph4u/muon-race.html',
    about: "Count how many muons reach the ground in each frame." },
  { course: 'SPH4U', chapters: [11], sections: ['11.2', '11.3a'], title: "Twin trip",
    page: 'sph4u/twin-trip.html',
    about: "Send one twin to a star and back, then compare their ages." },
  { course: 'SPH4U', chapters: [11], sections: ['11.3a'], title: "Length contraction",
    page: 'sph4u/length-contraction.html',
    about: "Measure a passing spaceship at different speeds." },
  { course: 'SPH4U', chapters: [11], sections: ['11.3b', '11.4'], title: "Momentum and energy",
    page: 'sph4u/momentum-and-energy.html',
    about: "Push an electron toward c and compare with Newton." },

  // SPH4U, chapter 12
  { course: 'SPH4U', chapters: [12], sections: ['12.2a'], title: "Photoelectric effect",
    page: 'sph4u/photoelectric-effect.html',
    about: "Test which light frees electrons, and what stops them." },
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
