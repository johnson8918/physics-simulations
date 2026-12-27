/* The start screen of every game: what to do in a few short steps and a Start button, over the game's own picture.
   The game waits until Start: its clock, its motion and its sound. The How to play button, in the bar on the picture's top edge
   (made by site.js), brings the steps back at any time and nothing in the game is lost.

   site.js loads this file on pages that have the Simulation and Physics game tabs. Nothing changes in the pages.

   TO ADD A GAME: add an entry to BOOK, below, under the name of its page without .html. The same entry serves both courses.
     t      the title on the sign, at most about 22 letters
     goal   one line: what winning is
     steps  two to four short steps that name the real buttons and sliders, with <b> around each name.
            No answers, no formula to use, and no hint that the game keeps for after a miss
     c      a light colour for the scene, and e the little drawing (64 by 64 units, inside a circle). Both can be left out
     when   for a page whose game may change: the entry counts only if these words are in the game's panel. Then list the entries in [ ]
   A page can also bring its own, before site.js finishes: window.INTRO = { t, goal, steps }.
   A page with neither shows no start screen. The drawings are in ART: mug, scale, golf, ball, hand, loop, hoop, poutine, tower,
   pizza, ion, pool, boat, lens, bear, earth, door, crate, ski, stone, fish, ride, rocket, duck, surf, plane, note, puck, swing,
   bungee, graph, star and test. */
(() => {
  const INK = '#0f1520';
  const V = s => '<span class="v">' + s + '</span>';
  /* ---- pieces for the little drawings: d path, f fill, w edge width (0 for none), s edge colour */
  const P = (d, f = 'none', w = 2.4, s = INK) => `<path d="${d}" fill="${f}"${w ? ` stroke="${s}" stroke-width="${w}"` : ''}/>`;
  const O = (x, y, r, f = 'none', w = 2.4, s = INK) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"${w ? ` stroke="${s}" stroke-width="${w}"` : ''}/>`;
  const L = (d, s, w = 3) => P(d, 'none', w, s);
  const ART = {
    mug: L('M25 18c-3-4 3-6 0-10M35 18c-3-4 3-6 0-10', '#fff', 3) + P('M43 28h4a7 7 0 0 1 0 14h-4') + L('M44 30h3a5 5 0 0 1 0 10h-3', '#ffd60a', 2) + P('M16 23h28v20a9 9 0 0 1-9 9H25a9 9 0 0 1-9-9z', '#fff') + P('M17.4 24.4h25.2V29H17.4z', '#7a4a2b', 0) + P('M20 33h8v7h-8zM32 33h8v7h-8zM28 36h4', '#dff3ff', 2.2) + L('M26 46q4 2.6 8 0', INK, 2.2),
    scale: P('M32 6l8 9H24z', '#3ddc84') + P('M32 60l8-9H24z', '#ff9f43') + P('M13 18h38a4 4 0 0 1 4 4v22a4 4 0 0 1-4 4H13a4 4 0 0 1-4-4V22a4 4 0 0 1 4-4z', '#cfd8e6') + P('M19 40a13 13 0 0 1 26 0z', '#fff') + L('M23 36l2 1.4M28 30.500l1.200 2M36 30.500l-1.200 2M41 36l-2 1.400', INK, 1.8) + L('M32 39l6-7', '#e5384f', 3) + O(32, 39.500, 2.2, INK, 0),
    golf: P('M2 46Q22 34 62 42V64H2z', '#3fae5a') + P('M40 42V13', 'none', 3) + P('M40 13l15 5.500L40 25z', '#e5384f') + P('M34 42.500a7 2.400 0 1 0 13 0a7 2.400 0 1 0-13 0', '#1c2a1f', 1.6) + O(19, 37, 6.500, '#fff') + L('M17 35.500h.01M20.500 35h.01M19 39h.01M22 38.500h.01', '#9aa5b6', 2),
    ball: L('M6 46Q14 24 27 24', '#fff', 2.6).replace('/>', ' stroke-dasharray="1 5.500"/>') + O(35, 34, 16, '#2b3446') + P('M42 19l5-6', 'none', 5) + L('M42 19l5-6', '#c9a26b', 2.4) + P('M49 4l2 4 4-1-2 4 4 2-4 2 1 4-4-2-3 3 0-5-4-1 4-3z', '#ffd60a', 1.8) + O(30, 32, 4, '#fff', 1.8) + O(41, 32, 4, '#fff', 1.8) + O(31.500, 32.500, 1.6, INK, 0) + O(42.500, 32.500, 1.6, INK, 0) + L('M31 42q5 3.500 10 0', '#fff', 2.2) + L('M26 26.500l6 2M45 26.500l-6 2', '#fff', 2.2),
    hand: P('M20 40l-7-9a3.400 3.400 0 0 1 5.400-4L24 33z', '#f4b183') + P('M24 32V14a3.300 3.300 0 0 1 6.600 0V11a3.300 3.300 0 0 1 6.600 0v3.500a3.300 3.300 0 0 1 6.600 0V19a3.200 3.200 0 0 1 6.300 0v20c0 10-5 15-13 15s-13-3-17-14z', '#f4b183') + L('M30.600 14v14M37.200 14v14M43.800 19v10', INK, 2) + L('M27 44c4-7 11-8 17-6', '#b8734a', 2),
    loop: O(33, 30, 14.500, 'none', 8) + O(33, 30, 14.500, 'none', 3.6, '#ff5a6a') + P('M4 46H60', 'none', 8) + L('M4 46H60', '#ff5a6a', 3.6) + P('M12 48v12M26 48v12M40 48v12M54 48v12', 'none', 2.6) + P('M7 34h14a3 3 0 0 1 3 3v4H5v-4a3 3 0 0 1 2-3z', '#ffd60a') + O(11, 29, 3.600, '#f4c49a', 2) + O(18.500, 29, 3.600, '#b9764a', 2) + O(10, 42.500, 2.400, '#fff', 1.8) + O(19, 42.500, 2.400, '#fff', 1.8),
    hoop: P('M41 8h15v20H41z', '#fff') + P('M45 16h8v8h-8z', 'none', 2, '#e5384f') + P('M22 28h28', 'none', 5) + L('M22 28h28', '#ff7a2f', 2.400) + L('M25 31l4 15M47 31l-4 15M31 31l3 15M41 31l-3 15M27 36h18M28.500 42h15', '#fff', 1.800) + O(21, 15, 9.500, '#ee8a3c') + L('M11.700 15h18.600M21 5.700v18.600M14.500 8.500q5.500 6.500 0 13M27.500 8.500q-5.500 6.500 0 13', INK, 1.700),
    poutine: P('M18 30l-5-15 5-1.500 6 16zM28 29l-2-19 6-.5 1 19zM38 29l4-18 5.500 1.500-4 17zM46 30l7-12 4.500 3-6 11z', '#ffd35c') + P('M10 34q6-9 13-5 6-7 12-1 8-6 12 1 6-1 8 5z', '#7a4a2b') + O(21, 32, 3.200, '#fff8e6', 1.800) + O(33, 30, 3.400, '#fff8e6', 1.800) + O(44, 32.500, 3, '#fff8e6', 1.800) + P('M7 34h50l-7 18a4 4 0 0 1-4 3H18a4 4 0 0 1-4-3z', '#e5384f') + P('M10.300 42h43.400l-2.200 5.500H12.500z', '#fff', 0) + L('M7 34h50l-7 18a4 4 0 0 1-4 3H18a4 4 0 0 1-4-3z', INK, 2.400),
    tower: O(29, 13, 5, '#fff') + O(37, 10, 6, '#fff') + O(43, 15, 4.500, '#fff') + P('M26 16h16v3H26z', '#fff', 0) + P('M21 20h22c-3 12-1 24 5 36H16c6-12 8-24 5-36z', '#dfe6f0') + P('M20.800 47h22.400l2.400 5.500H18.400z', '#ff9f43', 0) + P('M22 24h20l-.4 5H22.400z', '#ff9f43', 0) + L('M21 20h22c-3 12-1 24 5 36H16c6-12 8-24 5-36z', INK, 2.400) + P('M50 25l-6 10h5l-3 9 9-12h-5l4-7z', '#ffd60a', 2),
    pizza: L('M3 24h9M1 33h8M4 42h8', '#fff', 3) + P('M16 17Q38 4 58 20l-4 5Q36 13 19 23z', '#c98242') + P('M19 23Q36 13 54 25L29 57z', '#ffd35c') + O(31, 26, 4, '#e5384f', 1.800) + O(42.500, 28, 4, '#e5384f', 1.800) + O(33, 39, 4, '#e5384f', 1.800) + L('M38 34l2.500 2M27 32l-1 2.500M31.500 47.500l.5 2', '#2f8f4e', 2.600),
    ion: O(32, 38, 18, '#d92b45') + P('M32 47v7M28.500 50.500h7', 'none', 2.6, '#fff') + O(24.500, 34, 5.500, '#fff', 2.200) + O(39.500, 34, 5.500, '#fff', 2.200) + L('M30 34h4', INK, 2.200) + O(25.500, 34.500, 1.900, INK, 0) + O(38.500, 34.500, 1.900, INK, 0) + P('M32 40.500c-3 0-4 3.500-9 1.500 2 5 7 4.500 9 2 2 2.500 7 3 9-2-5 2-6-1.500-9-1.500z', '#4a2f1d', 1.600) + P('M12 23h40a2.400 2.400 0 0 1 0 5H12a2.400 2.400 0 0 1 0-5z', '#8a5a34') + P('M19 23l2-13q11-4 22 0l2 13z', '#8a5a34') + P('M19.700 18.500h24.600L45 23H19z', '#ffd60a', 1.800),
    pool: O(32, 33, 23, '#ffd60a', 2.4) + O(32, 33, 18, '#101826') + O(32, 31, 14.500, '#ee8a3c') + O(32, 31, 7.500, '#fff', 1.800) + P('M29.600 27h3a2 2 0 0 1 0 4h-3zM29.600 31h3.600a2.100 2.100 0 0 1 0 4.200h-3.600z', 'none', 1.800) + L('M23 23q2.500-3.500 6-4.500', '#ffd9b5', 2.600),
    boat: P('M30 9v31', 'none', 3) + P('M27.500 13v24H12z', '#fff') + P('M33 11q17 9 17 26H33z', '#ff5a6a') + P('M10 41h44l-6 10H17z', '#c98242') + P('M2 51q5-5 10 0t10 0 10 0 10 0 10 0 10 0V64H2z', '#2f9bd8') + L('M8 58q5-3 10 0M30 58q5-3 10 0', '#c9ecff', 2.200),
    lens: P('M39 41l13 13', 'none', 10) + L('M39 41l13 13', '#c98242', 5) + O(27, 27, 18, '#101826', 4.500) + O(27, 27, 17, 'none', 2, '#dfe6f0') + P('M24.700 16.500h4.600v21h-4.600z', '#ff5a6a', 0) + P('M17 19.500h3.800v15H17zM33.200 19.500H37v15h-3.800z', '#ff5a6a', 0) + P('M12.600 23h2.200v8h-2.200zM39.200 23h2.200v8h-2.200z', '#a83445', 0),
    bear: L('M4 16q8-9 14 0t14-2 14 1 14-3', '#3ddc84', 5) + L('M4 9q9-7 16 0t15-2 25-1', '#c084fc', 3.600) + O(18, 26, 6.500, '#fff') + O(46, 26, 6.500, '#fff') + O(18, 26, 2.600, '#f6b9c4', 0) + O(46, 26, 2.600, '#f6b9c4', 0) + O(32, 36, 17, '#fff') + P('M23 41.500a9 6.500 0 1 0 18 0a9 6.500 0 1 0-18 0', '#e6edf7', 1.800) + P('M28.500 38h7l-3.500 4z', INK, 1.600) + L('M32 42v2.500q-2.500 2.500-5 .5M32 44.500q2.500 2.500 5 .5', INK, 1.800) + O(25, 32.500, 2.100, INK, 0) + O(39, 32.500, 2.100, INK, 0) + P('M17 50q15 7 30 0l2 6q-17 8-34 0z', '#e5384f') + P('M40 54l7 1.500-1 8-7-1z', '#e5384f'),
    earth: P('M6 40A29 11 -24 0 1 55 17', 'none', 2.6, '#3ddc84') + O(31, 33, 17, '#2f8fe0') + P('M21 22q8-7 14-4 1 6-5 7 0 6-6 6-6 0-3-9zM33 36q8-3 12 0-1 8-8 11-6-3-4-11z', '#4fbf67', 1.600) + L('M31 16a17 17 0 0 0 0 34a17 17 0 0 0 0-34', INK, 2.400) + P('M58 27A29 11 -24 0 1 10 49', 'none', 2.6, '#3ddc84') + P('M43 6l6 5-5 6-6-5z', '#dfe6f0', 2) + P('M50.500 12.500l5 4-4 5-5-4.500zM36.500 1l5 4-4 5-5-4.500z', '#4f8cff', 2),
    door: P('M17 8h30v48H17z', '#c7463a') + P('M22 13h20v14H22z', '#8fd0f5', 2) + L('M26 23l7-7', '#fff', 2.400) + P('M22 47h20v5H22z', '#ffd60a', 1.800) + O(41.500, 36, 2.400, '#ffd60a', 1.800) + P('M34 22L21 40h9l-4 16 16-21h-9l5-13z', '#ffe04a', 2.200) + L('M10 56h44', INK, 3),
    crate: P('M47 46V12', 'none', 3) + P('M47 12l13 5-13 5.500z', '#ff7ad9') + P('M9 22h30v30H9z', '#c98242') + P('M9 22h30v6H9zM9 46h30v6H9z', '#e0a266', 2) + P('M12 28.500h5l19 17h-5z', '#e0a266', 1.800) + L('M4 53h56', INK, 3),
    ski: P('M2 50L27 14l12 17 6-7 17 26v14H2z', '#e8f1fb') + P('M20 24l7-10 8.500 12-5-1-4 4-3-4z', '#fff', 1.800) + L('M9 58L55 34M14 63L60 39', '#e5384f', 4.400) + L('M55 34q3-2 2.500-5M60 39q3-2 2.500-5', '#e5384f', 4.400) + P('M37 20h11v9a4 4 0 0 1-4 4h-3a4 4 0 0 1-4-4z', '#fff', 2) + P('M48 22.500h2a3 3 0 0 1 0 6h-2', 'none', 2) + L('M40 16c-1.500-2.500 1.500-3.500 0-6M45 16c-1.500-2.500 1.500-3.500 0-6', '#fff', 2.200),
    stone: L('M4 54a28 7 0 0 1 56 0', '#4f8cff', 4) + P('M9 40q0-10 23-10t23 10-23 11S9 50 9 40z', '#8d98a8') + P('M10 41q22 7 44 0v4q-22 7-44 0z', '#c4cedb', 1.600) + P('M23 30v-7a4 4 0 0 1 4-4h19a3 3 0 0 1 0 6.500H31V30z', '#e5384f') + L('M17 36h.01M25 34.500h.01M39 34.500h.01M47 36.500h.01', '#5d6878', 2.400),
    fish: P('M46 33l13-11v22z', '#ff7a2f') + P('M24 21q8-10 16-3l-3 6z', '#ff7a2f') + P('M5 33q12-17 28-15 12 2 17 15-5 13-17 15Q17 50 5 33z', '#ffb03a') + L('M25 21q-4 12 0 24M33 19.500q4 13 0 27', '#e5642a', 3.200) + L('M5 33q12-17 28-15 12 2 17 15-5 13-17 15Q17 50 5 33z', INK, 2.400) + O(17, 29.500, 4.200, '#fff', 1.900) + O(16, 29.500, 1.800, INK, 0) + L('M8 36.500q4 2 7-.5', INK, 2) + O(8, 16, 2.600, 'none', 1.900, '#fff') + O(13, 9, 1.800, 'none', 1.800, '#fff'),
    ride: O(32, 32, 24, '#dfe6f0') + ['#e5384f', '#f0a92e', '#3a78d8', '#3fae5a', '#e5384f', '#f0a92e', '#3a78d8', '#3fae5a'].map((c, i) => { const a = i * Math.PI / 4, b = a + Math.PI / 4, q = t => (32 + 21 * Math.cos(t)).toFixed(1) + ' ' + (32 + 21 * Math.sin(t)).toFixed(1); return P(`M32 32L${q(a)}A21 21 0 0 1 ${q(b)}z`, c, 1.400); }).join('') + O(32, 32, 5, '#8d98a8', 2) + P('M32 32Q46 28 47 14', 'none', 6) + L('M32 32Q46 28 47 14', '#fff', 2.800) + O(47, 13, 5.500, '#ffe04a', 2.200) + L('M7 14A30 30 0 0 1 17 5M57 50A30 30 0 0 1 47 59', '#ffd60a', 3.200) + P('M3 20l1-9 7 5zM61 44l-1 9-7-5z', '#ffd60a', 0),
    rocket: P('M22 28l-11 4-3 11 10-4zM35 43l-4 11-11 3 4-10z', '#e5384f') + P('M18 38l7 7-8 7q-7 3-9 2-1-2 2-9z', '#ffb03a') + P('M18 37Q26 13 53 8q-3 26-28 37z', '#fff') + P('M42 11.500q5-2.500 11-3.500-.5 7-3 12z', '#e5384f', 2) + O(37, 25, 5.400, '#8fd0f5') + L('M11 13h.01M20 19h.01M56 40h.01M46 52h.01', '#fff', 4),
    duck: P('M12 45Q8 31 21 31q7 1 10 3-4-5-4-11a11 11 0 0 1 22 0q0 6-4 10 6 14-6 18H22q-8 0-10-6z', '#ffd84a') + P('M47.500 21l10 3.500-9 4.500z', '#ff8a2a') + O(41, 20, 2.300, INK, 0) + P('M20 39q8-4 13 1-2 7-9 6-4-2-4-7z', '#f2bd22', 2) + L('M3 52q5-4 10 0t10 0 10 0 10 0 10 0 9 0', '#bfe9ff', 3.200) + L('M9 59q5-4 10 0t10 0 10 0 10 0', '#bfe9ff', 2.600),
    surf: P('M2 58V34Q8 10 32 10q17 0 22 12-10-5-17 2-8 9 3 20 9 8 22 8v6z', '#2f9bd8') + L('M32 10q17 0 22 12-10-5-17 2', '#fff', 5) + L('M10 50Q8 28 24 20M20 53Q15 38 27 29', '#a9defa', 2.600) + P('M22 51Q42 27 57 29q-1 15-29 27-7 1-6-5z', '#ff7a2f') + L('M26 52Q42 35 55 31', '#fff', 2.600) + L('M2 58V34Q8 10 32 10', INK, 2.400),
    plane: O(32, 33, 23, '#2f8fe0') + P('M17 18q9-7 16-3 0 7-7 8 0 7-7 7-6-1-2-12zM36 36q9-4 14 0-1 9-9 12-7-3-5-12z', '#4fbf67', 1.600) + L('M4 12h15M2 20h9M47 58h13', '#fff', 3) + P('M9 40l5-3 9 2 11-7L22 21l5-2 18 7 9-6q6-2 6 2 0 3-6 6L25 46l-10-1z', '#fff'),
    note: P('M22 46V16l26-6v29', 'none', 4) + P('M22 16l26-6v7l-26 6z', INK, 2) + P('M9 47a6.700 5.400 0 1 0 13.400 0a6.700 5.400 0 1 0-13.400 0M35 40a6.700 5.400 0 1 0 13.400 0a6.700 5.400 0 1 0-13.400 0', '#ffd60a'),
    puck: P('M8 44a24 9 0 0 0 48 0v-8a24 9 0 0 0-48 0z', '#1b2230') + P('M8 36a24 9 0 1 0 48 0a24 9 0 1 0-48 0', '#3a465c') + O(32, 20, 11, '#d92b45') + P('M32 14.500v11M26.500 20h11', 'none', 3, '#fff') + L('M3 58h58', '#fff', 3),
    swing: P('M10 58L20 8h24l10 50', 'none', 5) + L('M10 58L20 8h24l10 50', '#e5384f', 2.400) + L('M27 9L17 40M37 9L29 45', '#fff', 2.400) + P('M14 38l18 6-1.500 4.500-18-6z', '#c98242') + L('M46 46q-4 8-12 10M34 56l5-4M34 56l6 2', '#ffd60a', 3),
    bungee: P('M2 8h60v7H2z', '#c98242') + L('M32 16q9 4 0 8t0 8 0 8', '#ff5a6a', 3.600) + L('M26 40l6 2 6-2', INK, 3.400) + P('M26.500 41h11l1 11h-13z', '#4f8cff') + O(32, 57, 5.200, '#f4c49a') + L('M26 49l-8 6M38 49l8 6', INK, 3.400) + L('M2 62q5-4 10 0', '#fff', 2.400),
    graph: P('M9 8h46v46H9z', '#fff') + L('M16 14v33h33', INK, 2.800) + L('M17 40l9-14 9 0 12-9', '#22b8f0', 4) + L('M17 44l9-9 9-6 12-12', '#ff5a6a', 3.200).replace('/>', ' stroke-dasharray="1 5.500"/>'),
    star: P('M32 7l7.500 16 17.500 2-13 12 3.500 17.500L32 46l-15.500 8.500L20 37 7 25l17.500-2z', '#ffd60a') + O(26, 29, 2.200, INK, 0) + O(38, 29, 2.200, INK, 0) + L('M26 36q6 5 12 0', INK, 2.400),
    test: P('M15 8h34v48H15z', '#fff') + L('M21 17h10M21 24h7M21 46h22M21 51h15', '#9aa5b6', 2.600) + L('M22 33l8 8 18-21', '#3fae5a', 6),
  };

  const BOOK = {
    'wire-to-electromagnet': { t: 'Scrapyard Crane', c: '#ffc27a', e: P('M4 8H60', 'none', 6) + L('M4 8H60', '#f2c04e', 3) + L('M32 10V20', INK, 2.6) + P('M32 18L20 26H44z', 'none', 2.4) + P('M18 26h28v14H18z', '#d08a4c') + L('M18 30.500l28 2M18 35l28 2', INK, 1.8) + P('M16 40h32v4H16z', '#5d6a80') + P('M6 58v-6q1-2 6-2l5-6h24l8 6q9 0 9 4v4z', '#3f86d8') + P('M19 46h9v4H16zM31 46h9l4 4H31z', '#bfe0ee', 1.4) + O(18, 58, 4, '#dfe6ef') + O(47, 58, 4, '#dfe6ef'), goal: 'Mr. Li parked in the wrong yard. Lift five loads onto the trailer with an electromagnet you design.',
      steps: ['Read the field the load needs, then work out the current or the number of turns. Some rounds have something to pick, too.', 'Press <b>Lift</b>. Too weak and it won’t hold. Too strong and other things fly up.', 'When the load is above the trailer, press <b>Turn the current off</b>.'] },
    'crossing-a-river': { t: 'River Crossing', c: '#6fd3ff', e: 'boat', goal: 'Get Mr. Li across the Ottawa River five times. The current has other plans.',
      steps: ['Read the river’s width, the boat’s speed and the current.', 'Work out what the crossing asks for: where he lands, how long it takes or which way to point the boat.', 'Type it in or use the slider, then press <b>Set off</b>. Landing within 4 m counts, and so does being within 1 s.'] },
    'river-crossing': { t: 'River Crossing', c: '#6fd3ff', e: 'boat', goal: 'Get Mr. Li across the Ottawa River five times. The current has other plans.',
      steps: ['Read the river’s width, the boat’s speed in the water and the current.', 'Work out what the crossing asks for: where he lands, which way to point the boat or how long it takes.', 'Type it in or use the slider, then press <b>Set off</b>. Landing within 4 m counts, and so does being within 1 s.'] },
    /* ---- Grade 11 */
    'circuits': { t: 'Don’t Blow the Fuse', c: '#ffd35c', e: 'note', goal: 'Get Mr. Li’s house ready for the party without blowing the fuse.',
      steps: ['Read what each device needs and how much current the fuse can take.', 'Choose <b>Series</b> or <b>Parallel</b> for each device.', 'Work out the current through the fuse, then type it in or use the slider.', 'Press <b>Throw the switch</b>, or tap it in the picture. The wiring and your number both have to be right.'] },
    'faraday-ring': { t: 'Boom or Brew', c: '#ffc27a', e: 'mug', goal: 'Wind the transformer so that Mr. Li’s coffee maker gets the voltage it needs.',
      steps: ['Read the numbers on the machine.', 'Work out the missing number of <b>turns</b>, then type it in or use the slider.', 'Press <b>Switch on</b>. Too little and he falls asleep. Too much and it goes boom.'] },
    'terminal-speed': { t: 'Catch That Pizza', c: '#8fc8ea', e: 'pizza', goal: 'Catch Mr. Li’s falling pizza, then land softly enough to save his coffee.',
      steps: ['Read the numbers and work out the <b>body area</b> he needs. Type it in or use the slider, then press <b>Jump!</b>', 'Answer one quick question while he falls.', 'Work out the parachute’s <b>area</b>, or the <b>height</b> where it is fully open. Press <b>Open the parachute</b>.', 'Too fast spills the coffee. Too slow, and the wind takes him into the river.'] },
    'coffee-for-mr-li': { t: 'Coffee for Mr. Li', c: '#5fd0c0', e: 'mug', goal: 'Mix the coffee to exactly the temperature Mr. Li ordered.',
      steps: ['Read his order on the chalkboard. One number is missing.', 'Work it out, then type it in or use the slider.', 'Press <b>Pour and serve</b> and brace for his review.'] },
    'elevator': { t: 'Guess the Scale', c: '#7cc8ff', e: 'scale', goal: 'Work out what the scale will read before you ride.',
      steps: ['Read what the next ride will do.', 'Set <b>Your guess</b>. The pink line moves with it.', 'Press <b>Ride</b>. Within 20 N counts as right.'] },
    'roller-coaster': { t: 'Theme Park Designer', c: '#ffa26b', e: 'loop', goal: 'Design five rides that clear everything, stop at the mark and stay on budget.',
      steps: ['Read the numbers for the ride.', 'Set the <b>Starting height</b>. From ride 2 on, set the <b>Braking force</b> too.', 'Press <b>Test the ride</b>. Stop within 1.5 m of the mark and it opens.'] },
    'sound-waves': { t: 'Find the Goose', c: '#8fc7e8', e: P('M23 60Q30 44 25 31Q20 17 32 14Q44 13 44 23Q43 30 36 31Q36 46 41 60Z', '#1d222b') + P('M43 19l15 5-15 4z', '#3a404c') + P('M31 21q6-2 6 4-1 6-7 5-3-5 1-9z', '#fff', 0) + O(38.500, 19.500, 1.800, '#fff', 0) + L('M15 20q-5 8 0 16M8 15q-8 13 0 26', '#ffe04a', 3), goal: 'A goose stole the answer key and hid in the dark. Find it with an echo, in five places, to get all five pages back.',
      steps: ['Press <b>Clap</b> and read the time of the echo on the screen.', 'Work out how far away the goose is, and type the distance in.', 'Press <b>Send Mr. Li</b>. His net reaches 1.0 m each way. You get three tries before the goose moves.'] },
    'tug-of-war': { t: 'Tug-of-War', c: '#ffb35c', e: 'poutine', goal: 'Beat Mr. Li’s team in four rounds. The loser gets a poutine bath.',
      steps: ['Read both team cards.', 'Each round gives you one thing to choose. Type it in or use the slider.', 'Press <b>Heave!</b> and hold on to your socks.'] },
    'chain-reaction': { t: 'Reactor Night Shift', c: '#8be38f', e: 'tower', goal: 'Give the city the power it needs, all night long.',
      steps: ['Press <b>Start the shift</b>.', 'Slide the <b>Control rods</b> to keep the white line in the green lane.', 'Stay in the lane for 75% of the night. At 1000 MW, it’s lights out.'] },
    'friction-up-close': { t: 'Curling', c: '#9fd8ff', e: 'stone', goal: 'Make your stone stop on the button.',
      steps: ['Read the ice and the distance to the button.', 'Type in the number you’re asked for, or use the slider. Each stone gives you something different to choose.', 'Press <b>Throw</b>. A stone that touches the button counts. Yelling “HURRY HARD” is optional.'] },
    'guitar-strings': { t: 'Tune It Up', c: '#ffb35c', e: 'note', goal: 'The band goes on soon and Mr. Li’s guitar sounds terrible. Tune all six strings.',
      steps: ['Read the string’s numbers and its target note.', 'Work out the tension that gives that note, then type it in or use the slider.', 'Press <b>Pluck</b> and watch the tuner. Tune all six to start the show.'] },
    'resonance': { t: 'Swing Time', c: '#8be38f', e: 'swing', goal: 'Get Mr. Li swinging high enough to ring the bell with his shoes, on four swing sets.',
      steps: ['On the first swing, you push. Press <b>Push</b> each time you want to push him.', 'On the next three, a pusher keeps to your beat. Use <b>Start timing</b> to time his swing.', 'Set the <b>Push frequency</b> and press <b>Start pushing</b>. Ring the bell before the pushes run out.'] },
    /* ---- both courses */
    'motion-graphs': { t: 'Match the Graph', c: '#7cc8ff', e: 'graph', goal: 'Get Mr. Li’s scooter to ride exactly like the graph says.',
      steps: ['Choose the <b>Graph to match</b>: position, velocity or acceleration.', 'Read the graph, then drag Mr. Li to where he should start.', 'Press <b>Start</b> and hold him. After the countdown, drag him so that his line stays inside the band.'] },
    'projectile-motion': [
      { when: 'commander', t: 'Defend the Castle!', c: '#8fa8ff', e: 'ball', goal: 'Knock the enemy commander off the horse. You get three cannonballs.',
        steps: ['Aim for the ring on the commander’s chest. Read how far away it is, and how far up or down.', 'Work out a <b>Launch speed</b> and a <b>Launch angle</b>, and set them.', 'Press <b>Fire</b>. Hitting the commander or the horse counts.'] },
      { t: 'Cannon Challenge', c: '#8fa8ff', e: 'ball', goal: 'Hit the target. You get three cannonballs.',
        steps: ['Read where the target is: how far away, and how far up or down.', 'Set the <b>Launch speed</b> and the <b>Launch angle</b>.', 'Press <b>Fire</b>. Landing within 1 m of the centre is a hit.'] }],
    'golf-on-a-slope': { t: 'Hole in One', c: '#8be38f', e: 'golf', goal: 'Drop the ball in the hole, up the hill or down it. You get three balls.',
      steps: ['Read the slope and the distance to the hole.', 'Set the <b>Launch speed</b> and the <b>Launch angle</b>.', 'Press <b>Swing</b>. Within 0.3 m of the hole, it drops in.'] },
    'three-point-shot': { t: 'Three-Pointer', c: '#ffb35c', e: 'hoop', goal: 'Get the ball through the hoop. You get three balls at each spot.',
      steps: ['Read your distance from the hoop and how high you let go.', 'Set the <b>Launch speed</b> and the <b>Launch angle</b>.', 'Press <b>Shoot</b>. Nothing but net is a perfect three.'] },
    'right-hand-rules': { t: 'Hands Up!', c: '#c9a6ff', e: 'hand', goal: 'Ten questions on fields, forces and motors. Yes, you’ll look like you’re dancing.',
      steps: ['Read the question and study the picture.', 'Hold up the hand that fits and line it up with the picture.', 'Pick your answer. Then the hand on the screen shows how it goes.'] },
    /* ---- Grade 12 */
    'electric-field-lines': { t: 'Electric Field Hockey', c: '#a9dcff', e: 'puck', goal: 'Score without touching the puck. Your charges do all the pushing.',
      steps: ['Look at the puck’s charge and find the net.', 'Drag the charges from the bench onto the ice, or use the sliders.', 'Press the yellow button to send the puck off. If it touches a wall first, no goal.'] },
    'bungee-jump': { t: 'Bungee Jump', c: '#ffc27a', e: 'bungee', goal: 'Dip Mr. Li’s toes in the river. Just his toes, please.',
      steps: ['Read the numbers for the jump.', 'Type in what you’re asked for, or use the slider. Each jump gives you something different to choose.', 'Press <b>Jump!</b> Stopping within 30 cm of the calm water line counts.'] },
    'banked-curve': { t: 'Pizza Delivery', c: '#7fb4ff', e: 'pizza', goal: 'Get around four banked curves and deliver the pizza before it goes cold.',
      steps: ['Pick a road: <b>Wet road</b>, <b>Snow</b> or <b>Black ice</b>.', 'Read the sign for the curve and set your <b>Speed</b>.', 'Press <b>Drive</b>. Slide off the road and you lose 10 s.', 'The clock stops while you think.'] },
    'collisions-2d': { t: 'Pool Shark', c: '#5fd89a', e: 'pool', goal: 'Hit ball A into ball B so that B stops right at the ringed pocket.',
      steps: ['Aim: drag the tip of A’s arrow, or pull the cue.', 'Set the speed with <b>Velocity of A</b>.', 'Press <b>Shoot</b>. B may stop in the ring or only just drop in.'] },
    'diffraction': { t: 'Calm Harbour', c: '#6fd3ff', e: 'boat', goal: 'Keep the waves at every sailboat under 10 cm, before the sailors get seasick.',
      steps: ['Read the wavelength and where the boats are.', 'Set the <b>Gap width</b>. The ferry needs at least 12 m.', 'Press <b>Open the gate</b> and watch the boats.'] },
    'double-slit': { t: 'Laser Detective', c: '#ff9aa6', e: 'lens', goal: 'Find out whose laser set off the museum alarm.',
      steps: ['Slide the <b>ruler</b> and measure the bright fringes.', 'Work out the wavelength of the laser.', 'Pick a suspect and press <b>Accuse</b>. No pressure.'] },
    'helical-motion': { t: 'Light the Aurora', c: '#7df0b0', e: 'bear', goal: 'Send a charge from the Sun through all three patches of oxygen. The bears are waiting.',
      steps: ['Read the two distances on the picture.', 'Set the speed <b>across</b> the field and the speed <b>along</b> it.', 'Press <b>Launch</b> and enjoy the show.'] },
    'charges-in-a-magnetic-field': { when: 'jar', t: 'Catch the Ion', c: '#ffa9b4', e: 'ion', goal: 'An ion in disguise is on the run. Land it in the yellow jar.',
      steps: ['Read the card about the ion.', 'Set the <b>Field strength</b>, then pick <b>' + V('B') + ' into page</b> or <b>' + V('B') + ' out of page</b>.', 'Press <b>Launch ion</b>.', 'Too easy? Try <b>Mystery mass</b>.'] },
    'orbits-and-energy': { t: 'Stay in the Lane', c: '#7cc8ff', e: 'earth', goal: 'Put a satellite into a circular orbit for one full lap.',
      steps: ['Read how high up the launch is.', 'Set the <b>Launch speed</b>.', 'Press <b>Launch</b>. The satellite has to stay in the green lane all the way around.'] },
    'photoelectric-effect': { t: 'Open Sesame', c: '#ffd35c', e: 'door', goal: 'Open Mr. Li’s door using nothing but light.',
      steps: ['Read which metal is on the plate and what the lock needs.', 'Set the <b>Wavelength</b> and the <b>Brightness</b>.', 'Press <b>Switch on</b>. The needle has to land in the green zone.'] },
    'ramp-and-friction': [
      { when: 'crate', t: 'Push and Let Go', c: '#ffc27a', e: 'crate', goal: 'Make the crate stop right at the flag.',
        steps: ['Read the ramp, the crate and the distance to the flag.', 'Set the <b>Push</b>. It only acts over the purple strip.', 'Press <b>Push</b>. Stopping within 0.15 m counts, even for a moment.'] },
      { when: 'ski', t: 'Ski Run', c: '#a9dcff', e: 'ski', goal: 'Get Mr. Li to stop at the coffee stand, not in it.',
        steps: ['Read the hill and where the coffee stand is.', 'Set what the run lets you choose: the wax, the slope or both.', 'Send him down and hope for the best.'] }],
    'refraction': { t: 'Spear a Fish', c: '#c9a6ff', e: 'fish', goal: 'Hit the fish. Water plays tricks on your eyes, so don’t trust them.',
      steps: ['Pick <b>Spear</b> or <b>Laser pointer</b>.', 'Read the numbers and set your <b>Aim</b>, measured from the vertical.', 'Press <b>Throw</b> or <b>Shine</b>. Every try is a new fish.'] },
    'rotating-frames': { t: 'Merry-Go-Round Catch', c: '#8be38f', e: 'ride', goal: 'Get all six throws caught while everybody goes in circles.',
      steps: ['See who throws, who catches and which way the platform turns.', 'Set the <b>Aim</b>: how many degrees to the left or right of the catcher.', 'Press <b>Throw</b>. Then <b>Watch again</b> from the other view.'] },
    'twin-trip': { t: 'The Younger Twin', c: '#9fb8ff', e: 'rocket', goal: 'Fly to a star and come home the right number of years younger than your twin.',
      steps: ['Read your mission. Each one gives you something different to choose.', 'Work it out, then type it in or use the slider.', 'Press <b>Launch</b>. Half a year off still counts.'] },
    'two-point-sources': { t: 'Duck Crossing', c: '#7fe0b0', e: 'duck', goal: 'Two frogs are making waves. Get the duck home to the dock along calm water.',
      steps: ['Set the <b>Wavelength</b> of the frogs’ waves.', 'Pick the nodal line that the duck follows.', 'Press <b>Paddle</b>. Within 40 cm of P is home, and anywhere else is a bath.'] },
    'water-waves': { t: 'Surf’s Up', c: '#6fd3ff', e: 'surf', goal: 'Send the surfer the perfect wave.',
      steps: ['Turn the wave machine with <b>Angle of incidence</b>.', 'Set the <b>Frequency</b> to get the wavelength the board needs.', 'Press <b>Make waves</b>. The middle has to pass within 50 cm of the surfer.'] },
    'flight-in-wind': { t: 'Captain, It’s Windy', c: '#8fd0f5', e: 'plane', goal: 'Fly from one city to another and land where you meant to.',
      steps: ['Look at the winds, then tap two cities: takeoff first, landing second.', 'Work out the direction to point the plane.', 'Set it, then fly.'] },
  };

  const box = document.querySelector('.gt'), stage = document.querySelector('.stage'), panel = document.querySelector('.panel');
  if (!box || !stage || !panel || document.querySelector('.gi')) return;
  const bg = box.querySelectorAll('button')[1], name = location.pathname.split('/').pop().replace(/\.html$/, '');
  if (!bg) return;
  const fits = e => !e.when || new RegExp(e.when, 'i').test(panel.textContent), own = window.INTRO || BOOK[name], entry = (Array.isArray(own) ? own : [own]).find(e => e && fits(e));
  if (!entry) return;
  /* a number stays on the same line as its unit */
  const tie = s => s.replace(/(\d) (?=(?:m|cm|s|N|MW|°)\b)/g, '$1\u00a0');
  const dare = box.dataset.kind === 'challenge', still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const css = document.createElement('style');
  css.textContent = `
.stage.gi-on{position:relative!important}
.gi{position:absolute;inset:0;z-index:30;display:flex;overflow:auto;overscroll-behavior:contain;padding:10px;font:600 calc(15px*var(--k,1))/1.35 "Hanken Grotesk",system-ui,sans-serif;color:${INK};background:rgba(8,14,30,.34);touch-action:pan-y}
.gi>svg.gi-r{position:absolute;inset:0;width:100%;height:100%;opacity:.2;pointer-events:none}
.gi-c{position:relative;margin:auto;width:min(100%,35em);background:#fffaf0;border:3px solid ${INK};border-radius:20px;box-shadow:0 6px 0 ${INK};padding:0 1.2em 1.1em;outline:0}
.gi-h{display:flex;align-items:center;gap:.7em;margin:0 0 .55em -.35em}
.gi-e{flex:none;width:4.3em;height:4.3em;margin-top:-.75em;border-radius:50%;border:3px solid ${INK};overflow:hidden}
.gi-e svg{display:block;width:100%;height:100%}
.gi-t{margin:0;padding:.24em .6em .28em;background:#ffd60a;border:3px solid ${INK};border-radius:12px;box-shadow:0 4px 0 ${INK};font-size:1.62em;line-height:1.08;font-weight:900;letter-spacing:-.01em;transform:rotate(-1.6deg) translateY(-.28em);text-wrap:balance}
.gi p{margin:0 0 .65em;font-size:1.1em;font-weight:800;line-height:1.28;text-wrap:balance}
.gi ol{list-style:none;margin:0;padding:0;display:grid;gap:.5em;counter-reset:s}
.gi li{counter-increment:s;display:grid;grid-template-columns:1.75em minmax(0,1fr);gap:.65em;align-items:start;text-wrap:balance}
.gi li::before{content:counter(s);width:1.75em;height:1.75em;margin-top:-.2em;border:2px solid ${INK};border-radius:50%;background:var(--gc);display:grid;place-items:center;font-weight:900;line-height:1}
.gi b{font-weight:900}
.gi-s{display:flex;align-items:center;justify-content:center;gap:.5em;margin:.95em auto 0;min-height:46px;padding:0 1.7em 1px;border:3px solid ${INK};border-radius:14px;background:#3ddc84;color:${INK};box-shadow:0 4px 0 ${INK};font:900 1.22em/1 "Hanken Grotesk",system-ui,sans-serif;cursor:pointer;touch-action:manipulation}
.gi-s:hover{background:#5fe89c}.gi-s:active{transform:translateY(3px);box-shadow:0 1px 0 ${INK}}
.gi-s:focus-visible{outline:4px solid #22b8f0;outline-offset:3px}
.gi.flat .gi-c{width:min(100%,50em);display:grid;grid-template-columns:minmax(0,1fr) auto;column-gap:1.4em;align-items:center}
.gi.flat .gi-w{display:none}.gi.flat .gi-h,.gi.flat p{grid-column:1/-1}.gi.flat .gi-s{margin-top:0}
.gi-off{opacity:.38;pointer-events:none;user-select:none}
/* the button: at the left end of the window's own bar */
.vw .gi-b.gi-b{background:#ffd60a;color:${INK};font-weight:800;margin-right:auto}.vw .gi-b.gi-b:hover{background:#ffe98a;color:${INK}}
.gi-w{margin:0 0 .5em;font-size:.95em;line-height:1.2;font-weight:900}
@media(prefers-reduced-motion:no-preference){.gi{animation:gi-in .18s ease-out}.gi-c{animation:gi-up .34s cubic-bezier(.2,1.5,.4,1)}}
@keyframes gi-in{from{opacity:0}}@keyframes gi-up{from{transform:translateY(26px) scale(.94)}}
/* a phone: room for the steps, for as long as they show. Turned sideways, they take the whole screen */
@media(max-width:880px) and (orientation:portrait),(max-width:600px){.stage.gi-on{min-height:min(440px,80vh);min-height:min(440px,80svh)}html.full .stage.gi-on{min-height:min(420px,64vh);min-height:min(420px,64svh)}}
@media(max-height:500px) and (orientation:landscape){.stage.gi-on .gi{position:fixed}.win:has(.gi){z-index:20}}
@media print{.gi{display:none}}`;
  document.head.append(css);

  /* ---- the game's clock. While the screen is up the pictures go on being drawn, so that they fit when the window
     changes, but always at the same moment: nothing moves. Afterwards time goes on from there. */
  let held = false, off = 0, now = null, back = false;
  const frame = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = fn => frame(t => {
    if (held) { if (now === null) now = t; }
    else { if (back) { off = t - now; back = false; } now = t - off; }
    fn(now);
  });
  /* the sounds wait too, whatever the picture asks for */
  const quiet = {}, fx = () => { try { return Sfx; } catch (e) { return null; } };
  function hold(v) {
    if (v === held) return; held = v; if (!v && now !== null) back = true;
    const s = fx(); if (s) for (const k of ['play', 'soon', 'hold']) if (typeof s[k] === 'function' || quiet[k]) { if (v) { quiet[k] = s[k]; s[k] = () => {}; } else { s[k] = quiet[k]; delete quiet[k]; } }
    if (s && v && s.cut) s.cut(0.05);
    panel.toggleAttribute('inert', v); panel.classList.toggle('gi-off', v);
  }

  const help = document.createElement('button');
  help.type = 'button'; help.className = 'gi-b'; help.hidden = true; help.textContent = 'How to play'; help.setAttribute('aria-expanded', 'false');
  (document.querySelector('.vw') || box).prepend(help);

  let el = null, started = false, returnTo = null;
  const rays = () => { let d = ''; for (let i = 0; i < 18; i++) { const a = i * Math.PI / 9, b = a + Math.PI / 18; d += `M50 42L${(50 + 130 * Math.cos(a)).toFixed(1)} ${(42 + 130 * Math.sin(a)).toFixed(1)} ${(50 + 130 * Math.cos(b)).toFixed(1)} ${(42 + 130 * Math.sin(b)).toFixed(1)}z`; } return `<svg class="gi-r" viewBox="0 0 100 84" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path fill="${entry.c || '#ffd60a'}" d="${d}"/></svg>`; };
  /* as large as the picture allows, and never so small that it is hard to read: then it scrolls */
  function fit() {
    if (!el) return; const w = el.clientWidth, h = el.clientHeight;
    el.classList.toggle('flat', h < 380 && w >= 560);
    for (const k of [1.3, 1.2, 1.1, 1, 0.93, 0.87]) { el.style.setProperty('--k', k); if (k > Math.max(0.97, w / 610)) continue; if (el.scrollHeight <= el.clientHeight + 1) break; }
  }
  function open() {
    if (el) return; hold(true);
    el = document.createElement('div'); el.className = 'gi'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-labelledby', 'gi-t'); el.setAttribute('aria-describedby', 'gi-g'); el.style.setProperty('--gc', entry.c || '#ffd60a');
    el.innerHTML = `${rays()}<div class="gi-c"><div class="gi-h"><div class="gi-e" style="background:${entry.c || '#7cc8ff'}"><svg viewBox="-1.500 -1.500 67 67" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">${ART[entry.e] || entry.e || ART[dare ? 'test' : 'star']}</svg></div><h2 class="gi-t" id="gi-t">${started ? help.textContent : entry.t}</h2></div><p id="gi-g">${tie(entry.goal)}</p>${started ? '' : `<h3 class="gi-w">${help.textContent}</h3>`}<ol>${entry.steps.map(s => `<li><span>${tie(s)}</span></li>`).join('')}</ol><button type="button" class="gi-s"><svg width="17" height="18" viewBox="0 0 17 18" aria-hidden="true"><path d="M2 2l13 7-13 7z" fill="${INK}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/></svg><span>${started ? 'Keep going' : 'Start'}</span></button></div>`;
    stage.classList.add('gi-on'); stage.append(el); help.setAttribute('aria-expanded', 'true');
    const go = el.querySelector('.gi-s'); go.onclick = () => { started = true; close(true); };
    /* a press on the start screen is not a press on the picture under it */
    for (const n of ['pointerdown', 'pointerup', 'click', 'touchstart', 'mousedown', 'wheel']) el.addEventListener(n, e => e.stopPropagation(), { passive: true });
    fit(); go.focus({ preventScroll: true });
    if (!document.documentElement.matches('.full')) { const r = el.getBoundingClientRect(), top = box.getBoundingClientRect().top, by = r.bottom + 10 - innerHeight; if (by > 0 && top > 0) scrollBy({ top: Math.min(by, top - 4), behavior: still ? 'auto' : 'smooth' }); }
  }
  function close(byHand) {
    if (!el) return; el.remove(); el = null; stage.classList.remove('gi-on'); help.setAttribute('aria-expanded', 'false'); hold(false);
    if (byHand) { if (returnTo) returnTo.focus({ preventScroll: true }); else { stage.tabIndex = -1; stage.style.outline = 'none'; stage.focus({ preventScroll: true }); } }
    returnTo = null;
  }
  help.onclick = () => { if (el) { if (started) close(true); else el.querySelector('.gi-s').focus(); } else { returnTo = help; open(); } };
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || !el || e.defaultPrevented || document.querySelector('dialog[open]')) return;
    e.preventDefault(); started = true; close(true);
  }, true);

  /* the tabs decide: the start screen comes with the game, once each visit, and goes with it */
  function sync() {
    const on = bg.getAttribute('aria-pressed') === 'true';
    help.hidden = !on;
    if (!on) close(false); else if (!started) open();
  }
  new MutationObserver(sync).observe(box, { attributes: true, subtree: true, attributeFilter: ['aria-pressed'] });
  if (window.ResizeObserver) { const o = new ResizeObserver(fit); o.observe(stage); }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  sync();
})();
