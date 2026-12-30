/* The words on the page for teachers: a five-minute way to use every simulation and every game in class.
   Two or three short sentences each. Nothing here gives an answer to a worksheet, a quiz, a Predict first question or a round.
   sim   for the simulation, shown in Education mode. It never mentions the games
   game  for the page's game, shown in Game mode
   Words between ** are what a button or a slider on that page says. Names, sections and pictures come from catalogue.js.
   A page in both courses has a line for each course. A new page without a line here shows its card's sentence instead */
const FIVE = {
  /* ---- SPH3U */
  'sph3u/distance-or-displacement': {
    sim: 'Set both walks to the same speed, and ask how long Mr. Li has to walk back to end where he started. Vote on his distance and his displacement at that moment, then press **Play** to check. Ask why one graph never goes down.',
    game: 'Put one light on the projector. Before anyone calculates, the class lists what is given, what is asked and which quantity is missing, and votes on the equation. Pairs then work out the number, and you type in the most common answer and press **Drive**.' },
  'sph3u/motion-graphs': {
    sim: 'Ask everyone to sketch the three graphs of a car that rolls forwards, slows down, stops and backs up. Leave the sliders where they start and drag **Time t** slowly to compare. Stop where the car turns around, and ask what each graph shows there.',
    game: 'Choose **Position** and put one graph on the projector. The class says where Mr. Li starts and when he speeds up, stops or turns back, and one student drags him. Play it again with **Velocity**, and ask what the hand has to do differently.' },
  'sph3u/crossing-a-river': {
    sim: 'Take a vote: if the current gets faster, does the crossing take longer? Point the boat straight across and press **Go**, then double the current and go again. Everyone writes one sentence on what changed and what stayed the same.',
    game: 'Give pairs three minutes to find where Mr. Li will land on the first crossing. Type in the most common answer and press **Set off**. If he misses, ask which velocity goes with which distance.' },
  'sph3u/projectile-motion': {
    sim: 'Set **Launch height** to 20 m and **Launch angle** to 0°, and tick **Drop a second ball too**. The class votes on which ball lands first, and then you press **Fire**. Fire again with a much larger launch speed, and ask what changed.',
    game: 'Give groups three minutes to choose an angle and work out the launch speed for a new target. You get three cannonballs, so fire the answers of three groups. Ask how two groups with different angles can both hit. Level 4 is a good one to do together: fired straight out at 0°, the fall gives the time, and the time says where the ship will be.' },
  'sph3u/golf-on-a-slope': {
    sim: '**Golf:** Set an uphill slope and keep **Launch speed** at 15 m/s. Each row picks the angle that it thinks sends the ball farthest up the hill, and you swing once for each. The landing spots stay on the hill, so ask what the best ones have in common.\n**Basketball:** Set **Launch angle** to 50° and let the class call out “faster” or “slower” until the shot goes in. Move the player back 1 m, and ask how the speed has to change before anyone touches the slider.',
    game: '**Golf, Hole in One:** Each level adds one thing, and level 1 adds a maple tree. Pairs choose an angle, solve for the speed that reaches the hole, and check how high the ball is at the tree. You get three balls, so swing with three of their answers.\n**Basketball, Nothing but Net:** In level 1, Mr. Li jumps up in front of the shooter. Groups pick an angle and a speed that clear his hands and still reach the hoop. Shoot three different answers, lowest angle first. In level 4 the shot is taken on the run, so ask which part of the velocity changes.' },
  'sph3u/cart-on-a-table': {
    sim: 'Read the tension while the cart is held, and take a vote on what it will do when you press **Let go**. Then switch to **One system**, and have everyone work out the acceleration on paper before you compare.' },
  'sph3u/third-law': {
    sim: 'Set one light skater and one heavy skater, and ask which one will feel the larger force. Press **Push** and compare the two force arrows. Change **Who does the pushing** and ask the same question again.' },
  'sph3u/tug-of-war': {
    sim: 'Give the two teams different shoes and the same mass. Raise the push on the floor slowly while the class watches the two friction bars, and stop before anyone slips. Each student writes down which team will slide first and why, and then you keep going.',
    game: 'In level 1, half of the class finds the largest static friction on Mr. Li’s team, and the other half does the same for your team with one choice of soles. Agree on a number and press **Heave!** Ask if the win was close enough for the rules of this round.' },
  'sph3u/terminal-speed': {
    sim: 'Press **Jump**, and have students put up a hand when they think that the speed has stopped changing. Compare the two force arrows at that moment. Then press **Open parachute**, ask which way the skydiver accelerates, and use the graphs to settle it.',
    game: 'Start from the forces on Mr. Li, and work out the body area that he needs as a class. Type it in, press **Jump!** and let one student answer the question that comes up during the fall. Groups work out the landing.' },
  'sph3u/elevator': {
    sim: 'Untick **Show the readings** and press **Go up**. Students stand tall when they think the scale reads more than at rest, and crouch when they think it reads less. Turn the readings back on, ride again and compare.',
    game: 'Give everyone one minute to draw the two forces on the rider, the larger one longer. Find the reading together, set **Your guess** and press **Ride**. Give the next ride to a different row.' },
  'sph3u/friction-up-close': {
    sim: 'First, students sketch how the friction changes with time while someone pulls harder and harder on a box. Press **Pull, then ease off** and compare. Then change the surfaces, and ask which parts of the graph will move.',
    game: 'The first stone asks for the release speed. Find the stone’s acceleration together from the friction, and let pairs work back from the button. Throw with the most common answer, and ask if a heavier stone would need another speed.' },
  'sph3u/roller-coaster': {
    sim: 'With no friction, ask if the cart can get over a hill that is taller than its start. Lower **Starting height** and press **Release** to find out. Then add some friction, and ask where the missing energy went. For a second round, choose **Race A to B**, let everyone vote on which car gets there first and which is moving fastest at B, and run it with and without friction.',
    game: 'Level 1 gives the braking force, so pairs only look for a starting height that clears everything and stops at the mark. Press **Test the ride** with one of their answers. Ask what would change with a heavier car.' },
  'sph3u/coffee-for-mr-li': {
    sim: 'Set 200 g of hot water and 200 g of cold salt water, and have everyone guess if the final temperature will be above, below or exactly halfway. Press **Pour and stir**. Then use only 50 g of salt water, and ask which liquid will change temperature more.',
    game: 'Copy Mr. Li’s order into a table of m, c, T_i and T_f. Pairs have three minutes to find the missing number, and then you press **Pour and serve**. If he doesn’t like it, check the signs of the two temperature changes first.' },
  'sph3u/heating-curve': {
    sim: 'Students sketch the temperature of ice at −40 °C while it is heated until it is all steam. Press **Heat** and compare. Pause on the first flat part, look at the particles and ask where the heat is going.',
    game: 'Before level 1, everyone guesses how the wait is shared between cooling the water and freezing it. Then half of the class works out one part and half the other, and you add the two times together. Press **Flood it** and watch how long the graph stays flat. In level 4, ask which part of the graph the kettle spends the most time on.' },
  'sph3u/alpha-beta-gamma': {
    sim: 'Draw a table on the board with the three types of radiation down the side, and paper, aluminum and lead across the top. The class fills in what gets through, and you fire each type to correct it. End with gamma rays, and ask if thicker lead can ever stop them all.' },
  'sph3u/half-life': {
    sim: 'Everyone stands up and is a nucleus: flip a coin once for every half-life, and whoever gets tails sits down. Then run a sample of 100 nuclei and compare it with the class. Ask why neither one follows the curve exactly.',
    game: 'Put the four finds of the first room in order from youngest to oldest, using only the number of half-lives. Each group dates one find, and you place all four on the timeline. Vote on the fake before you press **Stamp FAKE**.' },
  'sph3u/chain-reaction': {
    sim: 'Press **Fire neutrons**, and let the class call out “up” or “down” for the rods until the graph stays level. Ask what k must be at that moment. Then lower the rods all the way, and ask where the neutrons go.',
    game: 'First agree on what k should be while the power has to rise, hold steady and fall. Press **Start the shift**: one student moves the rods and the others give directions. Afterwards, find a moment on the graph where the rods moved too late. Before shifts 2 and 3, let the class predict: with one rod jammed deep, or with fresh fuel, where must the other rods sit to keep k at 1?' },
  'sph3u/wave-particles': {
    sim: 'Everyone follows dot 1 with a finger in the air while a **Transverse** wave goes by. Do it again with **Longitudinal** and then with **Ocean wave**. Ask what moved across the screen and what didn’t.' },
  'sph3u/sound-waves': {
    sim: 'Choose **One pulse** and watch only the yellow particle. Once the pulse has gone by, ask where the particle ended up. Then play **Steady tone**, raise the frequency and ask what happens to the distance between two compressions.',
    game: 'Press **Clap** and read the time of the echo together. Students sketch the path of the sound, work out the distance and hold it up on paper. Send Mr. Li to the most common answer, and go back to the sketches if he misses. In levels 2 to 4, ask first what is new about the path: it goes one way, to a goose that walks, or through steel and air.' },
  'sph3u/guitar-strings': {
    sim: 'Choose **One string** and pluck it softly, then hard. Ask what you can hear changing and what stays the same. Then change only the tension, and students finish this sentence: the note depends on … but not on ….',
    game: 'Tune the first string together: wavelength from the length, wave speed from the note, tension from the wave speed. Every string has another kind of clue, from a capo to beats, so give each group one of the others to work out and explain. Type in their tensions and press **Pluck** each time.' },
  'sph3u/hearing-range': {
    sim: 'Set the volume with the first tone and then leave it alone. Everyone closes their eyes and keeps a hand up for as long as they can hear the tones, while you go down one step at a time. Ask how you could tell if your ears or the speaker stopped first.' },
  'sph3u/pulses': {
    sim: 'Students sketch the rope at the moment when a crest meets a trough of the same height. Make **Pulse B height** negative, press **Send pulses** and pause at the overlap to check. Then choose **Fixed end**, and have them sketch the reflected pulse before it comes back.' },
  'sph3u/standing-waves': {
    sim: 'Show the first harmonic of a string, and have students sketch the third before you move the **Harmonic** slider. Count its nodes and antinodes together. Do the same for **Closed pipe**, and ask why its two ends look different.' },
  'sph3u/beats': {
    sim: 'Play **Wave 1** alone and then **Wave 2** alone, and ask if anyone can hear a difference. Play **Both** and count the beats out loud for five seconds. Ask what the count will do when wave 2 comes closer to wave 1, and then try it.' },
  'sph3u/doppler-and-mach-cone': {
    sim: 'Set **Mach number M of the source** to 0.50 and press **Start**, and have students use the wave fronts to explain on which side the pitch is higher. Press **Turn sound on**: everyone closes their eyes and puts a hand up when they think the jet is right over Mr. Li, and then they watch the next pass to check. Raise M slowly to 1.00 and then past it. Everyone makes a quick sketch of the wave fronts at each stage. Then press **Drag the jet**: one student drags it slowly and then faster, and the class calls out when the cone appears. Press **Clear waves** between tries.',
    game: 'Do the first jet together: work out its Mach number and press **Set the alarm**. For the second jet, students draw the jet, its cone and Mr. Li at the moment the boom arrives. The time comes from that triangle.' },
  'sph3u/resonance': {
    sim: 'Press **Nudge**, and have the class put the three buildings in order from slowest to fastest sway. Give each row a building. Raise **Ground frequency** slowly from its lowest value, and each row calls out when its building sways most.',
    game: 'Jobs 1 and 4 review energy from Chapter 5, so start with job 3 if you only want resonance. In job 3, let the class set a frequency that is a little too high and watch the swing grow and then die down. Before job 5, each group picks a number of storeys and predicts which tower falls. A wrong answer brings down the wrong one.' },
  'sph3u/circuit-builder': {
    sim: 'Start with **Parallel** and add an ammeter beside the battery. Ask if the battery’s current will go up or down with one more bulb in parallel, then add it. Do the same in series, and ask why the two answers aren’t the same.' },
  'sph3u/connecting-meters': {
    sim: 'Choose **Ammeter** and follow the three steps on the screen. Before each step, the class says what the bulb will do, and step 2 is a common mistake on purpose. Then one student connects the **Voltmeter** while the others give directions.' },
  'sph3u/circuits': {
    sim: 'Untick **Show the readings** and choose **Mixed**. Students rank the three bulbs from brightest to dimmest, and then you turn the readings on. Before you press **Unscrew bulb 2**, ask what the other two bulbs will do.',
    game: 'In level 1, let the class wire the two lamps in series first, so that everyone sees them go dim. From then on, half of the class checks the voltages and the other half works out the current. Press **Turn it on** only when both halves agree. After level 5, ask which lamps go out when one burns out.' },
  'sph3u/wire-to-electromagnet': {
    sim: 'Start with the straight wire and no current. Students point to where they think one of the compasses will turn, and then you press **Turn the current on**. Switch to **Coil**, collect ideas for making its field stronger, and try each one.',
    game: 'Read the field on the load’s tag, solve for the current together and press **Lift**. Ask what would happen with twice the current and half as many turns. The next load asks for the number of turns, so it works as an exit question.' },
  'sph3u/right-hand-rules': {
    sim: 'Tick **Predict first** and show the straight wire. Everyone holds up a right hand and uses RHR #1 to find the field in front of the wire, and then you untick it to check. Do it again with the current reversed, and then with **Solenoid** and RHR #2.',
    /* the ring game goes by its name; until it is on the page, the line under it is for the ten questions */
    game: { 'Steer by Hand Rules': 'Level 1 starts with conventional current and switches to electron flow after two rings, so ask which hand to use before each ring. Everyone opens that hand and turns it until the palm pushes the ship toward the ring. Read the direction from the thumbs, set it and press **Go**. A wrong pick costs a shield, so ask for a second opinion first.',
      '*': 'Put one question on the projector and count down from three, so that everyone shows a hand at the same moment. Pick the answer that most hands show, and let the hand on the screen go through it. Anyone who had it another way turns their hand slowly to compare.' } },
  'sph3u/motor-and-generator': {
    sim: 'Open **Compare rings** at **Step 1**, and have students find the force on each side of both coils with RHR #3. Do the same at **Step 3**, ask what is different now, and press **Play**. Then switch to **Generator**, and ask which ring gives a voltage like the one from a wall outlet.' },
  'sph3u/faraday-ring': {
    sim: 'Ask what the needle will do when the switch closes and stays closed. Press **Close the switch**, wait a while, and open it again. Students describe in one sentence what was happening to the field each time the needle moved.',
    game: 'Ask only one thing first: does the voltage have to step up or step down? Then pairs work out the missing number of turns. Press **Switch on** with the most common answer, and let Mr. Li be the judge.' },
  'sph3u/lenzs-law': {
    sim: 'Ask which magnet comes out first, the one in the metal pipe or the one in the plastic pipe, and press **Drop**. Then tick **Show the induced poles** and **Slow motion**, and drop them again. In pairs, students explain which way each pole pushes on the magnet.' },
  'sph3u/ac-generator-and-motor': {
    sim: 'Run the **Generator** with **Slip rings**, and have students put up a hand each time the voltage is zero. Use **Stop at a position** to hold the coil there, and look at which way its sides are moving. Then ask how the graph will change with a **Split ring**.' },
  /* ---- SPH4U */
  'sph4u/displacement-around-a-corner': {
    sim: 'Make both walks equally long and change only the corner. Ask which angle makes the displacement as long as one walk, and which one makes it zero. Vote, then check. Ask why the graph of average speed never notices the corner.',
    game: 'Put one level on the projector. Pairs sketch the vectors tip to tail and point to where the drone will end up before anyone calculates. In levels 4 and 5, ask why the path is a curve, and whether the acceleration changes along the way.' },
  'sph4u/motion-graphs': {
    sim: 'Set an initial velocity and an acceleration that point in opposite directions. Untick **Shade the area under v–t** first. Students sketch the velocity graph and find the displacement after 8 s from its area alone. Tick it again and drag **Time t** to 8 s to check.',
    game: 'Choose **Velocity** and put one graph on the projector. The class describes the ride in words and finds the area under each part, and then one student drags Mr. Li. Ask where the line left the band, and what he was doing there.' },
  'sph4u/projectile-motion': {
    sim: 'Fire once over level ground, and write down the angle and the range. Each pair names a second angle that should give the same range at the same speed, and you test a few of them. Ask what the pairs of angles that work have in common.',
    game: 'Everyone writes the horizontal and vertical equations for the target, with signs, before they put in any numbers. Every group picks its own angle and solves for the speed. Fire three of the answers, and ask whose ball was in the air the longest. In levels 4 and 5, let them choose the time in the air first, and work back to the two components.' },
  'sph4u/golf-on-a-slope': {
    sim: '**Golf:** Find the best launch angle on level ground first. Tilt the ground uphill, ask which way the best angle will move, and test three angles at the same speed. Then ask the same question for a downhill slope.\n**Basketball:** Leave the distance at 6.75 m, and give each group its own launch angle between 45° and 65°. They solve for the speed that reaches the centre of the hoop, and you shoot every answer. List the angles and speeds on the board, and ask which shot needs the least speed.',
    game: '**Golf, Hole in One:** Go to level 4, where the golfer swings from a cart that drives up the hill. Give the class one launch angle. Everyone draws the vector triangle, splits it into components and solves for the speed, and you swing with the middle answer. Ask what happens to a ball that ignores the cart.\n**Basketball, Nothing but Net:** In level 3 the ceiling is low. Let every group choose its own launch angle, and shoot the first three answers. Then ask which angles can still go in under that ceiling, and why a flat shot has so little room at the hoop.' },
  'sph4u/river-crossing': {
    sim: 'Ask for the heading that lands the boat straight across from the dock. Students draw the vector triangle, you set **Heading** and press **Go**. Then change the view to **The water**, and ask why the same trip looks so different.',
    game: 'For the first crossing, everyone writes the relative velocity equation and finds where Mr. Li will land. In the second one the boat is stuck at an angle, so pairs split its velocity into components first. Press **Set off** with the most common answer.' },
  'sph4u/flight-in-wind': {
    sim: 'Pick two cities, point the plane straight at the second one and ask where the wind will push it. Press **Take off** and read how far it misses. Groups draw the velocity triangle and choose a better heading, and you fly it again.',
    game: 'Pick two cities as a class and draw the wind on the board. Half of the class finds the heading, and the other half finds the time in the air. Put both numbers in and press **Fly it**.' },
  'sph4u/ramp-and-friction': {
    sim: 'Take a vote: does a heavy crate slip at a smaller angle than a light one? Raise **Ramp angle** slowly until the crate slides, change the mass and do it again. Then change the surface, and have students work out the new angle before you test it.',
    game: 'Half of the class works out the forces on the hill, and the other half does the level snow. Put the two parts together to choose the wax, and press **Ski!** If he stops in the wrong place, ask which part to check first.' },
  'sph4u/cart-and-hanging-mass': {
    sim: 'Read the tension while the cart is held, and ask what it will do when you press **Let go**. Then raise **Static friction** until the cart stays put, and ask how large the friction is now. Students draw both free-body diagrams for each case.' },
  'sph4u/ball-on-a-bus': {
    sim: 'Choose **Rolling ball**, and ask what each observer will see when the bus brakes. Press **Brake** and watch it from **On the bus**, then from **On the platform**. Students draw one free-body diagram for each observer, and name the object that causes every force.' },
  'sph4u/hammer-throw': {
    sim: 'Everyone draws the circle from above and marks where the hammer goes after he lets go. Take a vote on the three most common paths, then press **Let go**. Keep the earlier paths on the picture, let go at three more places, and ask what every path has in common.',
    game: 'Put level 1 on the projector, and have the class agree on a sketch before anyone names an angle. From level 2 on, pairs work out the number and you throw with the most common answer. You get three hammers, so talk about each miss before the next one.' },
  'sph4u/rotating-frames': {
    sim: 'Students draw the path that the rider will follow after letting go, as seen from above the ground. Press **Let go** in **Ground view**, then do it again in **Turntable view**. Ask which real forces act on the rider before and after.',
    game: 'Before the first throw, everyone writes down where to aim: left of the catcher, right of the catcher or straight ahead. Press **Throw**, then **Watch again** in the other view. The platform turns the other way after each throw, so after two throws, ask the class to put a rule into words.' },
  'sph4u/banked-curve': {
    sim: 'With no friction, ask what the car will do if it goes a little too fast, and try it. Then change **Bank angle**, and have groups work out the new speed that holds the curve. Press **Use the no-friction speed** to check their answers.',
    game: 'Before anyone presses **Go**, split the four curves among four groups. Each group writes a speed for its curve on the board. One student drives while the others call out the next speed.' },
  'sph4u/vertical-loop': {
    sim: 'Ask which way the track pushes on the cart when it is upside down at the top. Lower **Starting height** a little at a time until the cart no longer makes it around. Then change the mass, and ask if that height will change.' },
  'sph4u/mass-on-a-spring': {
    sim: 'Ask if a block that is pulled back twice as far takes longer for each cycle. Tick **Race a block pulled half as far** and let the class watch. Pause at the end of the path and again at the centre, and ask where the force and the speed are greatest.' },
  'sph4u/bungee-jump': {
    sim: 'Ask where Mr. Li is fastest: before the cord gets tight, at that moment or later on. Tick **Slow motion**, press **Jump!** and watch the two force arrows. Then students list the kinds of energy he has at the platform and at the lowest point.',
    game: 'Write the energy at the platform and at the lowest point together for the first jump. Pairs solve for the length of the cord, and Mr. Li jumps with the most common answer. The second jump asks how stiff the cord is, so it works as an exit question.' },
  'sph4u/airbag-crash': {
    sim: 'Both dummies have the same mass and the same speed, so ask which force graph will have the larger area under it. Press **Run the crash** and compare. Then tick **Show the average force**, and have students explain in one sentence what the airbag does.',
    game: 'Half of the class works out the shortest stopping time that is safe, and the other half works out the longest. Pick a time between them and press **Crash!** Then ask what could go wrong with a much softer airbag.' },
  'sph4u/collisions-2d': {
    sim: 'Drag puck B a little to the side, so that the hit is off-centre, and press **Collide**. Students add the two momentum arrows after the collision tip to tail, and compare the sum with the sum before. Switch to **Completely inelastic**, and ask what is still conserved.',
    game: 'Students sketch the shot and mark the spot where ball A has to hit ball B, and one of them shoots. After each try, the class decides if the next one should be faster, slower or aimed differently. End by asking what makes B stop where it does. In level 3, ask what B keeps of its own velocity when A hits it from the side.' },
  'sph4u/orbits-and-energy': {
    sim: 'Set **Launch speed** a little below the circular-orbit speed, and have everyone sketch the path before you launch. Do the same a little above that speed, and at the escape speed. Write ΣE beside each sketch, and ask what its sign tells you.',
    game: 'Each leg is one problem, so the class can fly the whole trip in one period. Levels 1, 2 and 4 use energy, level 3 uses relative velocity, and level 5 starts from the period. For level 3, students draw Earth’s velocity and the probe’s velocity from Earth tip to tail, before and after. Then ask what Earth lost.' },
  'sph4u/electric-field-lines': {
    sim: 'Choose **Dipole** and have students sketch the field first. Change the left charge to +2 µC, and ask what happens to the number of lines before you tick **Show the line count**. Then move the probe, and hunt together for the spot where the field is zero.',
    game: 'Play the first two levels. Before each shot, everyone points along the net force on the puck, and then along the path that they think it will take. Watch the shot, and ask when those two directions are not the same.' },
  'sph4u/electric-potential': {
    sim: 'Choose one positive charge and ask which way a positive bead will go, then press **Let go**. Change the bead to **Negative** and ask again. For each trip, students say what happened to the potential, and then what happened to the potential energy.' },
  'sph4u/millikan-oil-drop': {
    sim: 'Balance one drop together and work out its charge on the board. Then every group presses **New drop** and does one of its own on a laptop or a phone. Collect the charges in one list, and ask what they have in common.' },
  'sph4u/right-hand-rules': {
    sim: 'Choose **Motor force** and tick **Predict first**. Everyone opens the right hand, with the fingers along the field and the thumb along the current, and says which way the wire is pushed. Untick it to check, then try **Moving charge** with an electron and ask which hand to use.',
    /* the ring game goes by its name; until it is on the page, the line under it is for the ten questions */
    game: { 'Steer by Hand Rules': 'Every round switches between conventional current and electron flow, so ask which hand to use before each ring. In level 3 a wire makes the field, and in level 4 a coil: find that field together first, then open the hand and turn it until the palm pushes the ship toward the ring. In level 5 some rings ask for the direction in the wire itself.',
      '*': 'One student reads the question aloud, and everyone shows a hand at the same moment. Pick the answer that most hands show, and let the hand on the screen go through it. Then ask what would change in the picture to turn the answer around.' } },
  'sph4u/charges-in-a-magnetic-field': {
    sim: 'Tick **Hide the path**, have everyone use RHR #3 to find which way the ion will curve, and press **Launch ion** to check. Change the sign of the charge, then the direction of the field, and predict each time. End with **Fire isotope pair**, and ask why there are two landing spots.',
    game: 'First decide as a class if the field has to point into or out of the page. Then pairs sketch the path from the slit to the jar, mark the radius and work out the field strength. Press **Launch ion**, and look at the radius on the sketch first if it misses. Before level 4, ask which force wins when an ion is too fast for the selector.' },
  'sph4u/loudspeaker': {
    sim: 'Choose **Steady current** and ask if Mr. Li will hear anything. Switch to **Alternating current**, and have everyone follow one dot of air. Then press **Reverse the current**, and ask the class to show the new force with an open right hand.',
    game: 'Use RHR #3 first, to choose the direction of the current at the top of the coil. Then everyone works out the missing number from the push that the song needs. Press **Play it** and watch Mr. Li’s face.' },
  'sph4u/helical-motion': {
    sim: 'Set the electric field to 0 and give the charge some velocity along the magnetic field. Students sketch the path as seen **From the end** and **From the side**, and you check both views. Then add the electric field, and ask what happens to the distance between the coils.',
    game: 'Half of the class uses the distance across to find the speed across the field. The other half uses the distance between the patches to find the speed along it. Press **Launch** and see if the bears cheer. Before level 5, ask why a charge that circles faster must move along the field more slowly.' },
  'sph4u/refraction': {
    sim: 'With **Water waves**, ask which of v, f and λ stays the same in the shallow water, and lower **Shallow-water speed** to check. Then switch to **Light** with glass on top and air below, and students use the two indices to work out where the refracted beam disappears. Swap the two media, and ask if it can happen that way too.',
    game: 'Each lock is one problem with light, and every lock can be picked on its own. Pairs draw the normal and the triangle first, and only then use the box. For lock 4, ask first what happens at an angle that is a little too small.' },
  'sph4u/diffraction': {
    sim: 'Ask if a wider gap or a narrower gap makes the waves spread out more. Change only **Gap width**, then only **Wavelength**, and write down w/λ each time. Ask from which values on the spreading becomes strong.',
    game: 'Students sketch the harbour and the directions behind the gap where the water stays calm. Each group works out a gap that turns one of those directions toward the boats. Test their gaps with **Open the gate**, one after the other. Before level 4, ask what stays the same when the waves slow down.' },
  'sph4u/particle-or-wave': {
    sim: 'Set the same angle for both models, and ask what each one says about the speed of light in water. Half of the class defends Newton and the other half defends Huygens, one minute each. Then tick **Show Foucault’s 1850 measurement** and let them settle it.' },
  'sph4u/two-point-sources': {
    sim: 'Count the nodal lines on one side together, then tick **Show nodal lines** to check. Ask what happens to that number when the sources move apart, and try it with **Source separation**. End with S₂ out of phase, and ask what changed along the centre line.',
    game: 'Find the path difference at the dock together from the two distances. Each group picks its own nodal line and works out a wavelength for it. Press **Paddle** with two of the answers, and ask how more than one can work. Before level 5, ask what changes when one frog is half a cycle late.' },
  'sph4u/double-slit': {
    sim: 'Ask if violet light puts the bright fringes closer together or farther apart than red light, and slide **Wavelength** from 700 nm to 400 nm to find out. Do the same for the slit separation and the distance to the screen. Compare what you saw with the equation.',
    game: 'One student measures across a single gap, and another measures across as many gaps as possible. The class works out the wavelength both ways and decides which one to trust. Vote on a suspect, type in the number and press **Accuse**. In level 4, ask what water does to the wavelength before anyone measures.' },
  'sph4u/thin-films': {
    sim: 'Ask what a soap film looks like just before it pops, when there is almost nothing left of it. Lower **Film thickness** slowly to zero while the class calls out the colours. Then ask which of the two reflections inverts the wave, and how that explains the end.' },
  'sph4u/slits-and-gratings': {
    sim: 'Start with one slit and ask what a narrower one does to the band of light. Move **Slit width** to check. Then raise **Number of slits** to 2, 5 and 20, and ask what changes in the pattern and what stays in place.' },
  'sph4u/two-headlights': {
    sim: 'Move the car away slowly, and have students put up a hand when they can’t count two lights any more. Then ask what would bring the two lights back: a wider opening, another colour or more magnification. Try all three.' },
  'sph4u/electromagnetic-waves': {
    sim: 'Choose **Two** filters, with filter A at 0° and filter B at 90°, and look at how much light gets through. Take a vote on what happens when A turns to 45°, and then turn it. Look at the wave **Head-on**, and ask what each filter does to the electric field.' },
  'sph4u/frames-of-reference': {
    sim: 'Ask what a person on the platform measures for the speed of the ball, and for the speed of the flash. Press **Throw and flash** in **Platform’s view**, then in **Train’s view**. Double the train’s speed, and ask which of those answers will change.' },
  'sph4u/simultaneity': {
    sim: 'One student speaks for the platform and another for the passenger, and each says if the two strikes happened at the same time. Press **Run** in **Platform’s view**, then in **Train’s view**, and compare the timelines. Ask how both of them can be right.' },
  'sph4u/light-clock': {
    sim: 'Ask if the clock on the moving ship ticks faster, slower or at the same rate, as seen from Earth. Set a speed, press **Reset clocks**, and have half of the class count one clock and half count the other. Compare the ratio with the γ that they work out.' },
  'sph4u/muon-race': {
    sim: 'Take a vote: without relativity, would most of the 150 muons reach the ground, or some, or almost none? Press **Release muons** and compare the three groups. Then half of the class explains the result as seen from Earth, and the other half as seen by a muon.',
    game: 'Read the first round aloud, and decide which clock moves along with the muons. Pairs work out where the detector has to go, and you press **Release** with the most common answer. Ask where it would have to go without relativity.' },
  'sph4u/twin-trip': {
    sim: 'Take a vote on which twin will be older when they meet again. Pick a star and a speed, let pairs work out both ages on paper, and press **Launch**. Then change only the speed, and ask what will happen to the gap.',
    game: 'Each of the five levels changes the trip: there and back, a stop at the star, the distance measured from the ship, a faster trip home, and both twins flying. Give groups three minutes to find the missing number, and write all the answers on the board before you press **Launch**. After a common mistake, the game shows a small picture hint. Ask the class to say what it means before anyone tries again.' },
  'sph4u/length-contraction': {
    sim: 'Ask what looks shorter from Earth: the ship’s length, its height or both. Raise **Ship speed** slowly from 0, and the class calls out when the ship is half as long. Then everyone works out that speed on paper and compares.' },
  'sph4u/momentum-and-energy': {
    sim: 'Press **+0.1 MeV** ten times, while two students write down the real speed and Newton’s speed after each push. Then press **+1 MeV** a few times, and ask what Newton would say now. Ask what the extra energy is changing, if the speed hardly moves.' },
  'sph4u/electrons-one-at-a-time': {
    sim: 'Press **Fire 1**, and ask where the next electron will land. Press **Fire 100** and then **Fire 5000**, and ask again. Then clear the screen, and have students sketch what they expect before you tick **Cover one slit** and fire.' },
  'sph4u/photoelectric-effect': {
    sim: 'Choose sodium and a red light, ask if turning up the brightness will free an electron, and try it. Then turn the brightness down, move the wavelength into the ultraviolet and look again. Ask what this says about how light carries its energy.',
    game: 'Read the work function of the metal and the kinetic energy that the lock needs, and let pairs work out the wavelength. Set it and press **Switch on**. If the door stays shut, ask if more brightness would help before you try again.' },
  'sph4u/hot-objects': {
    sim: 'Raise the temperature slowly, and have students put up a hand when the object starts to glow. Heat it to 3000 K and press **Keep this curve**, then choose **The Sun**. Ask if the hotter object gives off more or less red light than before.' },
  'sph4u/quark-builder': {
    sim: 'Write the charges of the up quark and the down quark on the board. Ask which three make a proton and which three make a neutron, and build both. Press **Beta decay** on the neutron and ask which quark changed, then try **Pull one out**.' },
};
