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
   A page with neither shows no start screen. The drawings are in ART, and LOOK says which game has which, by its title.
   The title is always the game's name, also when How to play opens the screen again (Johnson, Dec 27). */
(() => {
  const INK = '#0f1520';
  const V = s => '<span class="v">' + s + '</span>';
  /* ---- pieces for the little drawings: d path, f fill, w edge width (0 for none), s edge colour */
  const P = (d, f = 'none', w = 2.4, s = INK) => `<path d="${d}" fill="${f}"${w ? ` stroke="${s}" stroke-width="${w}"` : ''}/>`;
  const O = (x, y, r, f = 'none', w = 2.4, s = INK) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"${w ? ` stroke="${s}" stroke-width="${w}"` : ''}/>`;
  const L = (d, s, w = 3) => P(d, 'none', w, s);
  /* icons v4: put in by start-screens/icons/icons.py; change them in icons-art.js there. One object in each, two at the most, and nothing behind it (Johnson, Dec 27). Pieces the drawings share. S is a soft shadow, H a soft shine, LI is Mr. Li's head: (0, 0) is its middle and it is 10 k wide each way */
  const S = d => `<path d="${d}" fill="${INK}" opacity=".17"/>`, H = d => `<path d="${d}" fill="#fff" opacity=".42"/>`, D = (d, s = INK, w = 2) => L(d, s, w);
  const AT = (x, y, k, s, r = 0) => `<g transform="translate(${x} ${y})${r ? ` rotate(${r})` : ''} scale(${k})">${s}</g>`;
  const LI = (x, y, k, r = 0, mouth = 'M-3.500 6q3.500 2.600 7 0') => { const w = (k < 0.7 ? 1.55 : 1.9) / k; return AT(x, y, k, O(0, 0, 10, '#f4c49a', w) + P('M-10.200 1Q-12.500-11.500 0-12Q12.500-11.500 10.200 1Q9.500-3.500 7-5.500Q0-3.500-6-6.500Q-9.500-3.500-10.200 1z', '#1b2029', w * 0.8) + P('M-7.800-2.300h6.400v5.200h-6.400zM1.400-2.300h6.400v5.200H1.400z', '#fff', w * 0.75) + D('M-1.400-.3h2.800', INK, w * 0.75) + O(-4.400, 0.400, 1.150, INK, 0) + O(4.400, 0.400, 1.150, INK, 0) + D(mouth, INK, w * 0.75), r); };
  /* IN sets a drawing k times as large about the middle of the circle, moved by (x, y) */
  const IN = (k, s, x = 0, y = 0) => `<g transform="translate(${32 - 32 * k + x} ${32 - 32 * k + y}) scale(${k})">${s}</g>`;
  const ART = {
    mug: IN(0.9, P('M44 24h5a9 9 0 0 1 0 18h-5', 'none', 8) + L('M44 24h5a9 9 0 0 1 0 18h-5', '#fff', 3) + P('M8 14h38v28a12 12 0 0 1-12 12H20A12 12 0 0 1 8 42z', '#fff', 2.8) + P('M9.400 15.400h35.200v6q-9 4-17.600 1.200T9.400 23z', '#7a4a2b', 0) + D('M14 18h9', '#c08a5c', 2) + S('M39 24h5.600v18a10.600 10.600 0 0 1-10 10.600Q39.500 47 39 40z') + P('M13 28h11.500v9.500H13zM29.500 28H41v9.500H29.500zM24.500 31.500h5', '#dff3ff', 2.600) + O(19, 33, 1.800, INK, 0) + O(35, 33, 1.800, INK, 0) + D('M22 44q5 4 10 0', INK, 2.600)),
    brew: IN(0.84, P('M12 6h36a4 4 0 0 1 4 4v10H26v24h26v9a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4V10a4 4 0 0 1 4-4z', '#e5384f', 2.800) + S('M9.400 46h41.200v7a2.600 2.600 0 0 1-2.600 2.600H12A2.600 2.600 0 0 1 9.400 53z') + H('M12.500 10h4v32h-4z') + P('M32 20h14l-2 5H34z', '#2b3446', 2) + O(17, 50, 2.600, '#ffd60a', 1.900) + D('M27 50h17', '#ffb3b8', 2.400) + P('M50 31h3.500a4 4 0 0 1 0 8H50', 'none', 6) + L('M50 31h3.500a4 4 0 0 1 0 8H50', '#2b3446', 2) + P('M29 28h22v12a4 4 0 0 1-4 4H33a4 4 0 0 1-4-4z', '#dff3ff', 2.600) + P('M30.200 34h19.600v6a2.800 2.800 0 0 1-2.800 2.800H33a2.800 2.800 0 0 1-2.800-2.800z', '#7a4a2b', 0) + D('M33 31v0', '#fff', 2)),
    scale: IN(0.8, P('M12 8h40a7 7 0 0 1 7 7v32a7 7 0 0 1-7 7H12a7 7 0 0 1-7-7V15a7 7 0 0 1 7-7z', '#eef3fa', 2.800) + S('M6.400 45h51.200v2a5.600 5.600 0 0 1-5.600 5.600H12A5.600 5.600 0 0 1 6.400 47z') + P('M13 33a19 19 0 0 1 38 0z', '#fff', 2.600) + D('M18 29.500a14.500 14.500 0 0 1 6-8.500', '#3fae5a', 4) + D('M28.500 18.800a14.500 14.500 0 0 1 7 0', '#ffc23a', 4) + D('M40 21a14.500 14.500 0 0 1 6 8.500', '#e5384f', 4) + D('M32 32l6.500-7.500', INK, 3) + O(32, 32, 3, INK, 0) + D('M14 40h12M14 45h12M38 40h12M38 45h12', '#9fb0c6', 2.600)),
    golf: IN(0.88, P('M20 52a17 5.500 0 1 0 34 0a17 5.500 0 1 0-34 0', '#1c3a26', 2.400) + D('M37 52V7', INK, 6.400) + L('M37 52V7', '#fff', 2.600) + P('M38 7q10-3.500 20 6-9 2-11 5t-9 6z', '#e5384f', 2.600) + H('M40 9.500q6-1.500 11 1.500l-11 3z') + O(17, 43, 11, '#fff', 2.800) + S('M27 39a11 11 0 0 1-17 12.500q14 1 17-12.500z') + D('M13 38h.01M18.500 36.500h.01M11 43.500h.01M16.500 42.500h.01M22 42h.01M14 48.500h.01M19.500 48h.01', '#8d9bb0', 2.600)),
    castle: IN(0.86, D('M32 14V2', INK, 3) + P('M32 2.500L46 7.500 32 12z', '#e5384f', 2.200) + P('M7 24v-9h6v4h4v-4h6v9l-2 3v29H9V27zM41 24v-9h6v4h4v-4h6v9l-2 3v29H43V27z', '#c4cedb', 2.600) + S('M50 27h3.600v27.600H50zM17 27h2.600v27H17z') + P('M20 26v-9h6v4h3v-4h6v4h3v-4h6v9l-2 3v27H22V29z', '#dfe6f0', 2.600) + P('M25.500 56V45a6.500 6.500 0 0 1 13 0v11z', '#7a4a2b', 2.600) + D('M32 39v16', INK, 1.800) + P('M29.500 34v-3a2.500 2.500 0 0 1 5 0v3zM13 38v-3a2 2 0 0 1 4 0v3zM47 38v-3a2 2 0 0 1 4 0v3z', INK, 0)),
    hand: IN(0.92, P('M18 38L9.500 28a4.200 4.200 0 0 1 6.500-5.300l6.500 7z', '#f4b183', 2.600) + P('M22 32V13a4 4 0 0 1 8 0V9a4 4 0 0 1 8 0v4a4 4 0 0 1 8 0v7a3.900 3.900 0 0 1 7.700 0v20c0 10-6 17-16 17-9 0-14-3.500-17-11z', '#f4b183', 2.800) + P('M20.500 31.500L24 42l-4 1-5-8z', '#f4b183', 0) + S('M49 18.500q3.300-1 3.300 2V40c0 9-5.500 15.600-14.500 15.600Q49 50 49 38z') + D('M30 13v16M38 13v16M46 20v11', INK, 2.200) + D('M26 45c4-8 12-10 21-7M31 50q4-7 12-7.500', '#c07b4c', 2.200)),
    loop: IN(0.9, D('M0 54H64', INK, 9.600) + O(32, 30, 22, 'none', 10.600) + L('M0 54H64', '#e5384f', 4.400) + O(32, 30, 22, 'none', 5.200, '#e5384f') + Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6 + 0.26, q = r => (32 + r * Math.cos(a)).toFixed(1) + ' ' + (30 + r * Math.sin(a)).toFixed(1); return D(`M${q(20)}L${q(24)}`, '#fff', 1.800); }).join('') + P('M17 29h4q2.500 0 3 2.500l.6 3h5.400l1.500-5.500h4l1.500 5.500q9 1 12 6.500 1.500 6-3 6H19q-4 0-4-4V31q0-2 2-2z', '#ffd60a', 2.800) + S('M16.400 42h32.700q.4 3.600-3.100 3.600H19q-2.600 0-2.600-3.600z') + O(23, 48, 4, '#2b3446', 2.300) + O(41, 48, 4, '#2b3446', 2.300), 0, -1),
    hoop: IN(0.9, P('M16 38l7 19 6-5 5 5 5-5 6 5 7-19', 'none', 5) + L('M16 38l7 19 6-5 5 5 5-5 6 5 7-19M25 38l4 14 10 0M43 38l-4 14M34 38l-11 12M34 38l11 12', '#fff', 2) + P('M12 38h44', 'none', 7.600) + L('M12 38h44', '#e5384f', 3.400) + O(33, 19, 15, '#ee8a3c', 2.800) + S('M47 15a15 15 0 0 1-23 16.500Q45 32 47 15z') + D('M18.500 19h29M33 4.500v29M22.500 8.500q9 10.500 0 21M43.500 8.500q-9 10.500 0 21', INK, 2.200) + H('M23.500 10.500q2.500-3 6-4-1 4-6 4z')),
    poutine: IN(0.9, P('M17 31L9 14l6.500-3 9 18zM27 29l-3-20 7.500-1 2.500 21zM37 29l4-20 7 1.500-4 20zM46 31l6-13 6 3-6 13z', '#ffd35c', 2.600) + D('M14 16l5 11M29 12l1.800 15M43.500 14l-3 13M53.500 23l-3 7', '#e0a42c', 2) + P('M6 36q4-11 13-7 6-8 13-3 8-6 14 1 9-1 12 9l-4 6H10z', '#7a4a2b', 2.600) + P('M4.500 37h55L54 53a5 5 0 0 1-5 4H15a5 5 0 0 1-5-4z', '#e5384f', 2.800) + P('M7.800 43h48.400l-2.600 7H10.400z', '#fff', 0) + S('M51 38.400h6.500L52.700 52.500a3.600 3.600 0 0 1-3.700 3h-4z') + P('M15 29.500l7-2 2 5.500-7 2zM29 25.500l7 1-1 6-6.500-1zM43 30l6 1.500-1.500 5.500-6-1.500z', '#fff8e6', 2.200)),
    rope: D('M4 47L60 17', INK, 13) + L('M4 47L60 17', '#e6bd7a', 8) + D('M6 43.500l4.500 5.500M13.500 39.500l4.500 5.500M21 35.500l4.500 5.500M40 25.500l4.500 5.500M47.500 21.500l4.500 5.500M55 17.500l4.500 5.500', '#9a6a34', 2.400) + P('M26 38l-5 18 7-3.500 4.500 6L37 37zM37 36l9 14 1-7.500 7.500-1L39 30z', '#c22a40', 2.600) + P('M23.500 32l12-7q3.500-1.500 5.500 2l2 4q1.500 3-1.500 5l-12 7q-3.500 1.500-5.500-2l-2-4q-1.500-3 1.500-5z', '#e5384f', 2.800) + D('M29 32.500l5 8M34 29.500l5 8', '#a31c33', 2),
    tower: IN(0.87, O(21, 14, 6.500, '#fff', 2.400) + O(43, 13, 6.500, '#fff', 2.400) + O(32, 10, 8.500, '#fff', 2.400) + P('M18 13h28v6H18z', '#fff', 0) + D('M28 9.500q4-4 8 0', '#b7c3d4', 2.200) + P('M17.500 20h29c-4 14-1 25 6.500 37H11c7.500-12 10.500-23 6.500-37z', '#eef3fa', 0) + P('M18.600 26h26.800l-.5 6.500H19.100zM16.500 43h31l3 7H13.500z', '#ff7a4a', 0) + S('M39 20h7.500c-4 14-1 25 6.500 37H42q-6-18-3-37z') + P('M17.500 20h29c-4 14-1 25 6.500 37H11c7.500-12 10.500-23 6.500-37z', 'none', 2.800) + D('M17.500 20q14.500 5 29 0', INK, 2.200)),
    boat: IN(0.9, D('M31 5v38', INK, 3.800) + P('M28 9v29H9Q23 27 28 9z', '#fff', 2.600) + P('M34.500 7q21 10 21.500 31H34.500z', '#e5384f', 2.600) + S('M47 18q7.500 9 7.700 18.700H46q3-9 1-18.700z') + P('M5 43h54L51 57H14z', '#c98242', 2.800) + D('M9 47.800h46', '#fff', 2.400) + S('M48 44.400h8.500l-6.300 11.200H38z')),
    goose: IN(0.94, P('M13 60Q6 47 20 38q5-4 3-13Q20 6 37 5.500 51 6 51 18 50 28 40 29.500 38.500 37 44 43q6 7 4 17z', '#1d222b', 2.600) + P('M14.500 60Q9 48 21 41q13 5 23 3.500 5 7 2.800 15.500z', '#a08c74', 2.200) + D('M24 50q4 2.600 8 0M34 55q4 2.600 8 0', '#6d5b48', 2.400) + P('M30 17q9-4 11 5-1 9-11 7.500-5-7 0-12.500z', '#fff', 0) + O(42, 14.500, 3.600, '#fff', 0) + O(42.800, 14.500, 2.100, INK, 0) + P('M50 12.500q7 1 12 6-6 5-13 4.500-1.500-5.500 1-10.500z', '#5d6878', 2.400) + D('M50.500 18.500h7', INK, 1.800) + D('M27.500 13q2.500-4 6.500-4.500', '#5d6878', 2.400), 0, 3),
    pizza: IN(0.9, P('M4 17Q32-3 60 17l-4 9Q32 9 8 26z', '#c98242', 2.800) + D('M13 14l2.500 3M24 9l1.200 3.500M40 9l-1.200 3.500M51 14l-2.500 3', '#8a5226', 2.200) + P('M8 26Q32 9 56 26L45 42q0 7-3.500 6.500T38 45l-6 14z', '#ffd35c', 2.800) + S('M54 25.500L43.800 40q0 6-2 6L38 42l-6 13.500-1-3L46 21q4.500 1.500 8 4.500z') + O(23, 27.500, 5.600, '#e5384f', 2.400) + O(41, 27, 5.600, '#e5384f', 2.400) + O(31.500, 42, 5.200, '#e5384f', 2.400) + D('M21 26h.01M25 29h.01M39 25.500h.01M43 28.500h.01M30 41h.01M33 43.500h.01', '#ffb3b0', 2.200) + D('M32 21v4M31 33l3 1.500', '#2f8f4e', 3)),
    delivery: IN(0.84, P('M23 4h20l-3 4.500-7 9.500q-1.500 2-3 0L23.500 8z', '#ffd35c', 0) + P('M16 3.500Q32-3.500 48 3.500L34 21.500q-2 2.500-4 0z', '#ffd35c', 2.600) + P('M15 5Q32-4 49 5l1.500-4Q32-9 13.500 1z', '#c98242', 2.200) + O(27, 8.500, 3, '#e5384f', 1.800) + O(37, 8.500, 3, '#e5384f', 1.800) + P('M2 50V38q0-4 4-4.500l7-1.500 6.500-9.500Q21 20 24 20h15q3 0 4.500 2.500l8 10 6 1.500q4 1 4 5v11z', '#e5384f', 2.800) + S('M3.400 44.500h56.700v4.100H3.400z') + P('M18 33l5.500-8q.7-1 2-1H30v9zM34.500 24h4q1.200 0 2 1l5.500 8H34.500z', '#dff3ff', 2.400) + D('M32.300 33.500V48M36.500 38h4', INK, 2) + O(16, 50, 7, '#2b3446', 2.600) + O(16, 50, 2.800, '#dfe6f0', 0) + O(47, 50, 7, '#2b3446', 2.600) + O(47, 50, 2.800, '#dfe6f0', 0), 0, 2),
    crane: IN(0.86, D('M32-3V8M32 23L13 34M32 23l19 11', INK, 3) + P('M24 6h16v9H24z', '#ffd60a', 2.600) + D('M32 15v3a5 5 0 1 1-5 5', INK, 7) + L('M32 15v3a5 5 0 1 1-5 5', '#ffd60a', 2.600) + P('M12 34h40v15H12z', '#e08a3c', 2.600) + D('M12.500 38.500l39 2M12.500 43.500l39 2', '#8a4a1a', 2.200) + H('M15 35.400h6v12.200h-6z') + P('M7 48h50v9H7z', '#5d6a80', 2.800) + S('M8.400 53h47.200v2.600H8.400z') + P('M9 30h46v5H9z', '#8d98a8', 2.400), 0, 1),
    bungee: IN(0.86, AT(32, 32, 1, P('M-15-33H3V-10q0 7 5 11L22 9q8 4 6 10-2 4-8 4H-7q-10 0-11-9 0-7 1.500-13 1.500-8 1.500-18z', '#f4b183', 2.800) + S('M-16 10q9 9 43.500 9.500-2 2.100-7.500 2.100H-7q-9 0-9-11.600z') + P('M17 7.500q3-4 7-1.500 8 2.500 7.500 8.500 0 8.500-9 8.500-5 0-5.500-5', '#f4b183', 2.700) + D('M26 12q3 .5 3.500 3.500', '#fff', 3) + D('M12 5.500q-1.500 3 0 6M7 3.500q-2 3-.5 5.500', '#c07b4c', 2.300) + D('M-17-18H5', INK, 11.400) + L('M-17-18H5', '#e5384f', 6.600) + D('M-12-19.500v3M-6-19.500v3M0-19.500v3', '#fff', 2.200), 24), 1, 2),
    ion: IN(0.86, O(32, 39, 21, '#d92b45', 2.800) + S('M50.500 29a21 21 0 0 1-29 28.500Q50 57 50.500 29z') + O(23.500, 37, 6.800, '#fff', 2.500) + O(40.500, 37, 6.800, '#fff', 2.500) + D('M30.300 37h3.400', INK, 2.500) + O(25, 37.500, 2.500, INK, 0) + O(42, 37.500, 2.500, INK, 0) + P('M32 46c-4-1-5 4-13 1 2 7.500 10 7.500 13 3.500 3 4 11 4 13-3.500-8 3-9-2-13-1z', '#3a2415', 2) + P('M15 21l4-17q7 1 13 4 6-3 13-4l4 17z', '#8a5a34', 2.600) + P('M15.800 14.500h32.400l1.400 6.500H14.400z', '#ffd60a', 2.200) + P('M6 20.500h52a3.200 3.200 0 0 1 0 6.400H6a3.200 3.200 0 0 1 0-6.400z', '#8a5a34', 2.600)),
    pool: IN(0.9, O(17, 45, 12.500, '#fff', 2.800) + S('M28.500 41a12.500 12.500 0 0 1-19 14Q28 56 28.500 41z') + O(37, 27, 22, '#ee8a3c', 2.800) + S('M57 18a22 22 0 0 1-31 28.500Q57 47 57 18z') + O(37, 27, 11.500, '#fff', 2.500) + D('M33.500 20.500h4a3.100 3.100 0 0 1 0 6.200h-4zM33.500 26.700h4.800a3.300 3.300 0 0 1 0 6.600h-4.800z', INK, 2.800) + D('M20.500 20q3-7 9.500-9.500', '#ffdcb8', 3.600)),
    harbour: IN(0.92, P('M19 55l4.500-34h17L45 55z', '#fff', 0) + P('M22.300 30h19.400l1 8H21.200zM20.200 46h23.600L45 55H19z', '#e5384f', 0) + S('M35 21h5.500L45 55h-8z') + P('M19 55l4.500-34h17L45 55z', 'none', 2.800) + P('M18.500 16h27v5.500h-27z', '#5d6878', 2.400) + P('M24.500 7h15v9h-15z', '#ffe04a', 2.400) + D('M32 7v9', INK, 1.800) + P('M22 7.500L32 0l10 7.500z', '#e5384f', 2.400) + P('M12 60l3-6q17-4 34 0l3 6z', '#8d98a8', 2.600) + P('M29 28.500v-2a3 3 0 0 1 6 0v2z', INK, 0)),
    lens: IN(0.9, D('M41 41l15 15', INK, 13) + L('M41 41l15 15', '#c98242', 7.400) + D('M44 42.500l11 11', '#e8b27a', 2) + D('M40.500 40.500l2.500 2.500', '#ffd60a', 7.400) + O(26, 26, 20, '#101826', 7.600) + O(26, 26, 20, 'none', 2.800, '#dfe6f0') + P('M23 13.500h6v25h-6z', '#ff2d4a', 0) + P('M14.500 17h5v18h-5zM32.500 17h5v18h-5z', '#d9304a', 0) + D('M26 16v20', '#ffb3ba', 2) + D('M11.500 19q2.500-5 7-7.500', '#fff', 2.600)),
    puck: IN(0.88, D('M57 0L29 44q-2 4-6 4.500L8 50', INK, 11) + L('M57 0L29 44q-2 4-6 4.500L8 50', '#d9a869', 6) + D('M22 48.600L8 50', '#2b3446', 6.400) + D('M55.500 2.500l-6 9.500', '#e5384f', 6) + P('M24 42v9a18 8 0 0 0 36 0v-9z', '#1b2230', 2.800) + D('M29 53v3M35.500 55.500v3M42 56v3M48.500 55.500v3M55 53v3', '#5b6981', 2) + P('M24 42a18 8.500 0 1 0 36 0a18 8.500 0 1 0-36 0', '#46546c', 2.800) + D('M42 37v10M34.500 42h15', '#ff5a6a', 3.800)),
    plane: IN(0.86, D('M12 62V6', INK, 7) + L('M12 62V6', '#dfe6f0', 2.800) + P('M14 8q4 0 5 1L58 20q3 1 3 6t-3 7L19 39q-1 1-5 1z', '#fff', 0) + P('M14 8q4 0 5 1l5 1.400V38.200L19 39q-1 1-5 1zM34 13.200l10 2.800v19.200l-10 1.500zM53 18.600l5 1.400q3 1 3 6t-3 7l-5 .8z', '#ff7a2f', 0) + S('M14 31q25 1 46.500-4.500Q60.500 32 58 33L19 39q-1 1-5 1z') + P('M14 8q4 0 5 1L58 20q3 1 3 6t-3 7L19 39q-1 1-5 1z', 'none', 2.800) + D('M24 10.500v27.500M34 13.500v23M44 16.200v18.800M53 18.800v14.800', INK, 1.900) + H('M18 12l34 9.500v2.500L18 16z') + O(12, 5, 3.200, '#ffd60a', 2.200), 2, 0),
    bear: IN(0.88, O(13, 17, 8.500, '#fff', 2.600) + O(51, 17, 8.500, '#fff', 2.600) + O(13, 17, 3.800, '#f6b9c4', 0) + O(51, 17, 3.800, '#f6b9c4', 0) + O(32, 29, 23, '#fff', 2.800) + S('M53 19a23 23 0 0 1-32 30.500Q53 48 53 19z') + P('M19.500 37a12.500 9.500 0 1 0 25 0a12.500 9.500 0 1 0-25 0', '#eef3fa', 2.200) + P('M27.500 31.500h9L32 37z', INK, 2) + D('M32 37v3.500q-3 3-6.500.5M32 40.500q3 3 6.500.5', INK, 2.300) + O(22, 24, 3.200, INK, 0) + O(42, 24, 3.200, INK, 0) + O(23, 23, 1.100, '#fff', 0) + O(43, 23, 1.100, '#fff', 0) + P('M43 52l9-3 4 15H45z', '#c22a40', 2.400) + P('M10 47q22 11 44 0l2 8q-24 12-48 0z', '#e5384f', 2.600) + D('M18 51.500v7M28 54v7.500M38 54v7', '#ffe98a', 2.600)),
    speaker: IN(0.84, P('M15 3h34a4 4 0 0 1 4 4v50a4 4 0 0 1-4 4H15a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4z', '#8a5226', 2.800) + S('M47 4.400h2A2.600 2.600 0 0 1 51.600 7v50a2.600 2.600 0 0 1-2.600 2.600h-2z') + H('M14 6.500h3v51h-3z') + O(32, 16, 7.500, '#dfe6f0', 2.500) + O(32, 16, 3, '#2b3446', 0) + O(32, 41, 15, '#2b3446', 2.800) + O(32, 41, 10.500, '#5d6878', 2.200) + O(32, 41, 4.600, '#dfe6f0', 2.200) + D('M21 35q2.500-5 7-6.800', '#93a3bd', 2.400)),
    muon: IN(0.96, O(32, 32, 25.500, '#ff5fb4', 2.800) + S('M55 21a25.500 25.500 0 0 1-35 33.500Q54 54 55 21z') + D('M14 17q4.500-6 11-8', '#ffd0e8', 3.800) + P('M9 24h21l-2 9.500q-2 6-8.500 6-7 0-8.500-6.500zM55 24H34l2 9.500q2 6 8.500 6 7 0 8.500-6.500z', INK) + D('M28 25h8', INK, 3.400) + D('M14 28l5.500 5.500M39 28l5.500 5.500', '#8fa6c8', 2.800) + D('M21.500 45.500q10.500 8 20-1', INK, 3)),
    sling: IN(0.94, D('M4 60Q3 34 20 25', INK, 7.400) + L('M4 60Q3 34 20 25', '#ffd60a', 3.400) + O(44, 45, 18, '#d2683c', 2.800) + D('M31 42q7-4 13 0t14-1.500', '#f0a878', 3.200) + D('M33 53q6-3 11 0t9-1', '#a94a2a', 3) + S('M59 37a18 18 0 0 1-26 22.500Q58 62 59 37z') + AT(30, 18, 0.86, D('M-1-16V16', INK, 5) + P('M-7-22H5v12H-7zM-7 10H5v12H-7z', '#2f6fd0', 2.600) + D('M-1-20.500v9M-1 11.500v9', '#a9d6ff', 1.800) + P('M-11-7L9-9.500V9.500L-11 7z', '#fff', 2.900) + P('M-6-6.300L4.500-7.600V7.600L-6 6.300z', '#c98242', 0) + P('M9-11.500h5v23H9z', '#7a4a2b', 2.600) + H('M-9-5.500L8-7.500v3L-9-3z'), -32)),
    vault: IN(0.92, O(37, 34, 25, '#8592ad', 2.800) + O(37, 34, 19.500, '#b9c4d8', 2.200) + S('M52 21a19.500 19.500 0 0 1-27 28Q48 48 52 21z') + D('M37 21.500v25M26 40.500l22-13M26 27.500l22 13', INK, 6) + L('M37 21.500v25M26 40.500l22-13M26 27.500l22 13', '#ffd60a', 2.600) + O(37, 34, 5.500, '#ffd60a', 2.400) + D('M-1 6L34 32', INK, 7) + L('M-1 6L34 32', '#ff3348', 3.800) + D('M52.700 18.300h.01M59.300 34h.01M52.700 49.700h.01M21.300 49.700h.01M37 56.300h.01', '#eef3fa', 3.200)),
    earth: IN(0.86, AT(32, 32, 1, D('M-14 0H14', INK, 5) + P('M-31-8.500h17v17h-17zM14-8.500h17v17H14z', '#2f6fd0', 2.700) + D('M-22.500-8v16M-30.500 0h16M22.500-8v16M14.500 0h16', '#a9d6ff', 1.800) + P('M-8-12H8v24H-8z', '#ffd60a', 2.800) + S('M3-10.600h3.600v21.200H3z') + D('M-7.500-3.500h15M-7.500 4h15', '#c98a00', 2) + D('M0-12v-5', INK, 3) + P('M-9-24.500a9 8 0 0 0 18 0z', '#eef3fa', 2.500) + D('M0-24v-4', INK, 2.200) + O(0, -29, 1.900, '#e5384f', 1.600), -32)),
    door: IN(0.84, P('M13 4h38v55H13z', '#8a5226', 2.800) + P('M18 9h28v50H18z', '#e5384f', 2.500) + S('M41 10.200h3.800v47.600H41z') + P('M23 14h18v14H23z', '#bfe9ff', 2.400) + D('M27 24l7-7', '#fff', 2.600) + P('M23 34h18v19H23z', '#c22a40', 2.200) + O(40.500, 31, 2.800, '#ffd60a', 2.100) + P('M9 58h46v4H9z', '#5d4030', 2.300)),
    ski: IN(0.88, AT(32, 33, 1, P('M-4.500 30V-22q0-7 4.500-9 4.500 2 4.500 9V30z', '#e5384f', 2.700) + S('M1.500-28q2 2 2 7V29h-2z') + P('M-3.300-14h6.600v5h-6.600zM-3.300 17h6.600v5h-6.600z', '#fff', 0) + P('M-5.500-3h11V9h-11z', '#2b3446', 2.300) + D('M-3 3h6', '#dfe6f0', 2), -28) + AT(32, 33, 1, P('M-4.500 30V-22q0-7 4.500-9 4.500 2 4.500 9V30z', '#e5384f', 2.700) + S('M1.500-28q2 2 2 7V29h-2z') + P('M-3.300-14h6.600v5h-6.600zM-3.300 17h6.600v5h-6.600z', '#fff', 0) + P('M-5.500-3h11V9h-11z', '#2b3446', 2.300) + D('M-3 3h6', '#dfe6f0', 2), 28)),
    fish: IN(0.88, P('M45 32l15-13q2.500 13 0 27z', '#ff9f43', 2.800) + P('M22 15q9-10 20-4l-3 9zM25 48q6 8 14 5l-3-9z', '#e5702e', 2.600) + P('M4 33Q13 13 31 14q12 1 18 18-6 17-18 18Q13 51 4 33z', '#ff9f43', 2.800) + P('M21 15.800q6-2 11-1.700 4 17 0 35.700-6 .4-11-2 5-15 0-32z', '#fff', 2) + P('M38 16.800q3 2 5 4.500 3 11 0 22-2 2.700-5 4.500 4-15 0-31z', '#fff', 2) + S('M6 37q19 9 41-1-6 13-16 13.600Q15 50 6 37z') + O(14.500, 28, 4.200, '#fff', 2.200) + O(14, 28, 1.900, INK, 0) + D('M6 36.500q4 1.500 7-.5', INK, 2.200)),
    ride: IN(0.88, P('M3 42v7a29 14 0 0 0 58 0v-7z', '#5d6878', 2.800) + [0, 1, 2, 3, 4, 5].map(i => { const a = i * Math.PI / 3 + 0.52, b = a + Math.PI / 3, q = t => (32 + 29 * Math.cos(t)).toFixed(1) + ' ' + (42 + 14 * Math.sin(t)).toFixed(1); return P(`M32 42L${q(a)}A29 14 0 0 1 ${q(b)}z`, ['#e5384f', '#ffd60a', '#3a86d8'][i % 3], 1.900); }).join('') + P('M3 42a29 14 0 1 0 58 0a29 14 0 1 0-58 0', 'none', 2.800) + D('M32 42V12M8 40V24q0-10 24-12M56 40V24q0-10-24-12', INK, 7.400) + L('M32 42V12M8 40V24q0-10 24-12M56 40V24q0-10-24-12', '#fff', 3.200) + O(32, 11, 4.600, '#ffd60a', 2.500)),
    rocket: IN(0.9, AT(32, 31, 1, P('M-6 20q-4 6 0 13 1-3 2.500-4.500Q-2 35 0 38q2-3 3.500-9.500Q5 30 6 33q4-7 0-13z', '#ff9f43', 2.400) + P('M-2.500 22q-1 4 2.500 8.500Q3.500 26 2.500 22z', '#ffe04a', 0) + P('M-9 4l-10 11v10l10-5zM9 4l10 11v10L9 20z', '#e5384f', 2.700) + P('M0-31Q12-20 12-2 12 12 7 21H-7Q-12 12-12-2-12-20 0-31z', '#fff', 2.800) + P('M0-31q6.500 6 9.300 14H-9.300Q-6.500-25 0-31z', '#e5384f', 2.600) + S('M5-15.500h4.600q1.200 6 1 13.500Q10.500 11 6 19.600H1Q8 6 5-15.500z') + O(0, -5, 6.200, '#8fd0f5', 2.600) + D('M-3-6.500q1-2 3-2.300', '#fff', 1.900), 38)),
    duck: IN(0.9, P('M8 39Q6 30 3 28q9-3 15 3 6 4 13 1-7-6-5-15Q29 5 41 6q13 2 12 15 0 7-5 12 9 6 6 15-4 10-20 10H27Q10 58 8 39z', '#ffd60a', 2.800) + S('M53 40q-2 9-17 11T9.500 45Q13 56.600 27 56.600h7q15 0 18.700-9 1.200-4 .3-7.600z') + P('M22 41q9-6 20 0-3 10-12 9.500Q24 50 22 41z', '#f0b400', 2.300) + P('M52 17q9 0 10 4.500-3 6-12 4.500z', '#ff7a2f', 2.500) + D('M53 21.800h5', INK, 1.700) + O(42, 17, 3.600, '#fff', 0) + O(43, 17, 2.300, INK, 0) + D('M31 13q2-3 5-3.500', '#fff', 2.600)),
    surf: IN(0.9, AT(32, 32, 1, P('M0-32Q13-18 13 2 13 20 7 30 0 34-7 30-13 20-13 2-13-18 0-32z', '#ff7a2f', 2.800) + P('M-5.500-24Q0-32 0-32t5.500 8Q8-4 5.500 31 0 33-5.500 31-8-4-5.500-24z', '#ffe8b8', 0) + D('M0-29V31', INK, 2) + P('M-12.300-9.500q12.300 5 24.600 0l.6 8q-13 5.500-25.800 0z', '#e5384f', 0) + S('M7-23q5 11 5 24.500 0 18-5.500 27.500l-5 1.700Q11 12 7-23z') + P('M0-32Q13-18 13 2 13 20 7 30 0 34-7 30-13 20-13 2-13-18 0-32z', 'none', 2.800), 32)),
    airbag: IN(0.8, P('M4 6h56v52H4z', '#d9693a', 2.800) + S('M5.400 50h53.200v6.600H5.400z') + D('M4 16.400h56M4 26.800h56M4 37.200h56M4 47.600h56M23 6v10.400M44 6v10.400M13 16.400v10.400M53 16.400v10.400M23 26.800v10.400M44 37.200v10.400M13 37.200v10.400M23 47.600V58M44 47.600V58', '#ffe3c9', 2.600) + P('M4 6h56v52H4z', 'none', 2.800) + P('M33 12l4 9 10-5-3 10 11 3-9 6 6 10-11-2-2 12-7-9-9 7 1-11-12 0 8-8-9-7 12-2-3-10 9 5z', '#ffd60a', 2.800) + P('M33 22l2.500 6 6-1.500-2.500 5 4.500 4-6 1-.5 6-4.500-4-5.500 3 1-6-5.500-2 5-3.500-2-5 5 1.500z', '#fff', 2)),
    museum: IN(0.88, P('M5 35L33 5q2-2 4.500-.5L60 17v8L36 42z', '#fff3d6', 2.700) + P('M5 35L60 17v5L6 41z', '#5cbf4c', 0) + P('M5 35L60 17v18L6 53z', '#ffe08a', 2.700) + P('M5.300 41q5 2 9-3 5 2 9-3 5 2 9-3 5 2 9-3 5 2 9-3 5 2 9.500-3v5L6 45.500z', '#5cbf4c', 1.900) + P('M6 45.500L60 28v3L6 49z', '#ff7a6a', 0) + D('M5 35L60 17', INK, 2.500) + AT(34, 48, 1, P('M-24-9h48V9h-48z', '#e5384f', 2.800) + D('M-15 4v-8h6.500M-15 0h5M-5.500 4L-2-4 1.500 4M-4.300 1.500h4.600M5.500 4v-8M11-4L5.500.5 11 4M20-4h-5v8h5M15 0h4', '#fff', 2.600), -8)),
    ticket: IN(0.84, D('M32 40V64', INK, 7) + L('M32 40V64', '#aab6c6', 2.800) + P('M14 3h36v42H14z', '#fff', 2.800) + D('M30 17H20v8q9-3 9 4.500T20 35M40 17q-5 0-5 5v8q0 5 5 5t5-5v-8q0-5-5-5', INK, 3.400) + D('M20 10h24', INK, 2.400)),
    saucer: IN(0.86, P('M30 18a22 17 -28 1 0 .1 0', 'none', 0.01) + AT(38, 25, 1, `<ellipse rx="21" ry="24" fill="none" stroke="${INK}" stroke-width="10.500"/><ellipse rx="21" ry="24" fill="none" stroke="#ffc02e" stroke-width="5"/>`) + AT(25, 42, 1, `<ellipse cy="8" rx="23" ry="8" fill="#7f5cff" stroke="${INK}" stroke-width="2.700"/>` + S('M-21.500 9q21 8 43 0-3 5.600-21.500 5.600T-21.500 9z') + P('M-15 5a15 17 0 0 1 30 0q-15 7-30 0z', '#fff', 2.700) + O(0, -3.500, 7, '#bfe9ff', 2.600) + D('M-4-4h3M1-4h3', INK, 3) + D('M-17 10h.01M-9 12h.01M0 12.800h.01M9 12h.01M17 10h.01', '#ffd60a', 3))),
    fuse: IN(0.88, AT(32, 32, 1, P('M-17-10h34v20h-34z', '#e3f5ff', 2.700) + D('M-14 0h4l3.500-5.500 5 11 5-11 5 11 3-5.500h3', INK, 5) + D('M-14 0h4l3.500-5.500 5 11 5-11 5 11 3-5.500h3', '#ffb000', 2.300) + H('M-14-7.600h28v3.200h-28z') + P('M-30-13h14v26h-14zM16-13h14v26H16z', '#c4cedb', 2.800) + S('M-28.600 6h11.200v5.600h-11.200zM17.400 6h11.200v5.600H17.400z') + D('M-25.500-8.500V8M20.500-8.500V8', '#fff', 2.800), -35)),
    note: IN(0.92, AT(24, 40, 1.250, D('M0-14V-37', INK, 7.600) + L('M0-14V-37', '#7a4a2b', 3.800) + D('M-1.600-20h3.200M-1.600-25h3.200M-1.600-30h3.200', '#e6cf9a', 1.500) + P('M-4-35l-1-9H5l-1 9z', '#7a4a2b', 2.200) + D('M-7.500-38h2M-7.500-42h2M5.500-38h2M5.500-42h2', INK, 2.800) + P('M0-15c8-1 10.500 4 9.500 9-.5 3 1 4 3 7 4 7 1 17-12.500 17S-16.500 8-12.500 1c2-3 3.500-4 3-7C-10.500-11-8-16 0-15z', '#e08a3c', 2.300) + S('M6-14q4.500 2.500 3.500 8c-.5 3 1 4 3 7C16 8 13 17.500 1 18 11 13 7 5 5 0Q3-6 6-14z') + O(0, -2, 4.600, '#2b1b10', 2) + P('M-6 9h12v3.500H-6z', '#7a4a2b', 1.800) + D('M-1.400-36V10M1.400-36V10', '#fff', 1), 40)),
    graph: IN(0.8, P('M10 4h44v56H10z', '#fff', 2.800) + S('M50 5.400h2.600v53.200H50z') + D('M27 12v34M36 12v34M45 12v34M18 21h30M18 30h30M18 39h30', '#cfe3f4', 1.900) + D('M18 10v38h31', INK, 3.200) + D('M20 45l9-12h8L47 14', INK, 7.400) + L('M20 45l9-12h8L47 14', '#e5384f', 4)),
    swing: D('M17-4V44M47-4V44', INK, 6.400) + L('M17-4V44M47-4V44', '#ffe8b8', 2.800) + D('M15.500 6l3 2M15.500 15l3 2M15.500 24l3 2M15.500 33l3 2M45.500 6l3 2M45.500 15l3 2M45.500 24l3 2M45.500 33l3 2', '#b98a4a', 1.700) + P('M7 42h50v10H7z', '#c98242', 2.800) + S('M8.400 48h47.200v2.600H8.400z') + D('M12 45.500h40', '#eab27a', 1.900) + O(17, 47, 2.200, INK, 0) + O(47, 47, 2.200, INK, 0),
    jet: IN(0.9, AT(31, 33, 1, P('M-24-3q-7 1.500-10 5 3 4 10 6z', '#ff9f43', 2.300) + P('M-20-3l-6-15h6L-5-4z', '#3a86d8', 2.700) + P('M-25-4Q-2-7 12-5.500 24-3 35 4.500 26 8 14 8.500-6 10-25 8.500z', '#8d9db5', 2.800) + S('M-23.600 5Q12 8 33 4.700 25 7 14 7.200q-20 1.500-37.600 0z') + P('M4-5.700Q8-14 14.500-13q7 1.500 11 11-12-4.500-21.500-3.700z', '#ffd60a', 2.500) + H('M8-7q3-4.500 6.500-4l1 4z') + P('M8 4L-19 17l3 3h8L16 6z', '#3a86d8', 2.700) + D('M-20 1h9', '#e5384f', 3.400), -28)),
    stone: IN(0.92, P('M4 41q0-13 28-13t28 13q0 15-28 15T4 41z', '#8d98a8', 2.800) + S('M49 31q9.500 3 9.500 10 0 12-20 13.500Q53 45 49 31z') + P('M5 42q27 8 54 0v5.500q-27 8.500-54 0z', '#eef3fa', 2.100) + D('M13 36h.01M22 33.500h.01M31 37h.01M41 34h.01M51 37h.01M17 53h.01M32 54.500h.01M46 53h.01', '#566173', 2.800) + P('M20 29V17a7 7 0 0 1 7-7h20a4.800 4.800 0 0 1 0 9.600H30V29z', '#e5384f', 2.800) + H('M25.500 13h20v2.600h-20z')),
    ball: L('M6 46Q14 24 27 24', '#fff', 2.6).replace('/>', ' stroke-dasharray="1 5.500"/>') + O(35, 34, 16, '#2b3446') + S('M50.500 31A16 16 0 0 1 26 46.500Q45 48 50.500 31z') + H('M22.500 28q3-7 9-8.500-3 4.500-9 8.500z') + P('M42 19l5-6', 'none', 5) + L('M42 19l5-6', '#c9a26b', 2.4) + P('M49 4l2 4 4-1-2 4 4 2-4 2 1 4-4-2-3 3 0-5-4-1 4-3z', '#ffd60a', 1.8) + O(30, 32, 4, '#fff', 1.8) + O(41, 32, 4, '#fff', 1.8) + O(31.500, 32.500, 1.6, INK, 0) + O(42.500, 32.500, 1.6, INK, 0) + L('M31 42q5 3.500 10 0', '#fff', 2.2) + L('M25.500 26.500l6 2M45.500 26.500l-6 2', '#fff', 2.200),
    crate: P('M47 46V12', 'none', 3) + P('M47 12l13 5-13 5.500z', '#ff7ad9') + P('M9 22h30v30H9z', '#c98242') + P('M9 22h30v6H9zM9 46h30v6H9z', '#e0a266', 2) + P('M12 28.500h5l19 17h-5z', '#e0a266', 1.800) + S('M34 23h4v28h-4z') + D('M12 25h.01M36 25h.01M12 49h.01M36 49h.01', INK, 1.900) + L('M4 53h56', INK, 3),
    star: P('M32 7l7.500 16 17.500 2-13 12 3.500 17.500L32 46l-15.500 8.500L20 37 7 25l17.500-2z', '#ffd60a') + O(26, 29, 2.200, INK, 0) + O(38, 29, 2.200, INK, 0) + L('M26 36q6 5 12 0', INK, 2.400) + H('M31 12l2.500 1-5 11-9 1.500z') + D('M21.500 34h2.500M40 34h2.500', '#ff9a5a', 2.600),
    test: P('M15 8h34v48H15z', '#fff') + L('M21 17h10M21 24h7M21 46h22M21 51h15', '#9aa5b6', 2.600) + L('M22 33l8 8 18-21', '#3fae5a', 6),
  };
  const LOOK = { 'Reactor Night Shift': 'tower', 'Don’t Blow the Fuse': 'fuse', 'Coffee for Mr. Li': 'mug', 'Speeding Ticket': 'ticket', 'Save the Coffee': 'jet', 'Guess the Scale': 'scale', 'Boom or Brew': 'brew', 'Hole in One': 'golf', 'Tune It Up': 'note', 'Match the Graph': 'graph', 'Defend the Castle!': 'castle', 'Swing Time': 'swing', 'Hands Up!': 'hand', 'Theme Park Designer': 'loop', 'Find the Goose': 'goose', 'Catch That Pizza': 'pizza', 'Scrapyard Crane': 'crane', 'Pizza Delivery': 'delivery', 'Catch the Ion': 'ion', 'Pool Shark': 'pool', 'Calm Harbour': 'harbour', 'Laser Detective': 'lens', 'Captain, It’s Windy': 'plane', 'Light the Aurora': 'bear', 'Save Mr. Li’s Ears': 'speaker', 'Catch the Muons': 'muon', 'Slingshot to Mars': 'sling', 'Open Sesame': 'door', 'Ski Run': 'ski', 'Laser Heist': 'vault', 'Merry-Go-Round Catch': 'ride', 'The Younger Twin': 'rocket', 'Duck Crossing': 'duck', 'Surf’s Up': 'surf', 'Mr. Li vs. the Wall': 'airbag', 'Spot the Fake': 'museum', 'Poutine or Bust': 'poutine', 'Nothing but Net': 'hoop', 'Into the Gravy': 'rope', 'Hurry Hard!': 'stone', 'Not Today, Geese!': 'boat', 'Just the Toes!': 'bungee', 'Hands Off the Puck!': 'puck', 'Steer by Hand Rules': 'saucer' };

  const BOOK = {
    'wire-to-electromagnet': { t: 'Scrapyard Crane', c: '#ffc27a', e: P('M4 8H60', 'none', 6) + L('M4 8H60', '#f2c04e', 3) + L('M32 10V20', INK, 2.6) + P('M32 18L20 26H44z', 'none', 2.4) + P('M18 26h28v14H18z', '#d08a4c') + L('M18 30.500l28 2M18 35l28 2', INK, 1.8) + P('M16 40h32v4H16z', '#5d6a80') + P('M6 58v-6q1-2 6-2l5-6h24l8 6q9 0 9 4v4z', '#3f86d8') + P('M19 46h9v4H16zM31 46h9l4 4H31z', '#bfe0ee', 1.4) + O(18, 58, 4, '#dfe6ef') + O(47, 58, 4, '#dfe6ef'), goal: 'Mr. Li parked in the wrong yard. Lift five loads onto the trailer with an electromagnet you design.',
      steps: ['Read the field the load needs, then work out the current or the number of turns. Some rounds have something to pick, too.', 'Press <b>Lift</b>. Too weak and it won’t hold. Too strong and other things fly up.', 'When the load is above the trailer, press <b>Turn the current off</b>.'] },
    'crossing-a-river': { t: 'Poutine or Bust', c: '#6fd3ff', e: 'boat', goal: 'Get Mr. Li across the Ottawa River five times. The current has other plans.',
      steps: ['Read the river’s width, the boat’s speed and the current.', 'Work out what the crossing asks for: where he lands, how long it takes or which way to point the boat.', 'Type it in or use the slider, then press <b>Set off</b>. Landing within 4 m counts, and so does being within 1 s.'] },
    'river-crossing': { t: 'Not Today, Geese!', c: '#6fd3ff', e: 'boat', goal: 'Get Mr. Li across the Ottawa River five times. The current has other plans.',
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
    'tug-of-war': { t: 'Into the Gravy', c: '#ffb35c', e: 'poutine', goal: 'Beat Mr. Li’s team in four rounds. The loser gets a poutine bath.',
      steps: ['Read both team cards.', 'Each round gives you one thing to choose. Type it in or use the slider.', 'Press <b>Heave!</b> and hold on to your socks.'] },
    'chain-reaction': { t: 'Reactor Night Shift', c: '#8be38f', e: 'tower', goal: 'Give the city the power it needs, all night long.',
      steps: ['Press <b>Start the shift</b>.', 'Slide the <b>Control rods</b> to keep the white line in the green lane.', 'Stay in the lane for 75% of the night. At 1000 MW, it’s lights out.'] },
    'friction-up-close': { t: 'Hurry Hard!', c: '#9fd8ff', e: 'stone', goal: 'Make your stone stop on the button.',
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
    'three-point-shot': { t: 'Nothing but Net', c: '#ffb35c', e: 'hoop', goal: 'Get the ball through the hoop. You get three balls at each spot.',
      steps: ['Read your distance from the hoop and how high you let go.', 'Set the <b>Launch speed</b> and the <b>Launch angle</b>.', 'Press <b>Shoot</b>. Nothing but net is a perfect three.'] },
    'right-hand-rules': { t: 'Hands Up!', c: '#c9a6ff', e: 'hand', goal: 'Ten questions on fields, forces and motors. Yes, you’ll look like you’re dancing.',
      steps: ['Read the question and study the picture.', 'Hold up the hand that fits and line it up with the picture.', 'Pick your answer. Then the hand on the screen shows how it goes.'] },
    /* ---- Grade 12 */
    'electric-field-lines': { t: 'Hands Off the Puck!', c: '#a9dcff', e: 'puck', goal: 'Score without touching the puck. Your charges do all the pushing.',
      steps: ['Look at the puck’s charge and find the net.', 'Drag the charges from the bench onto the ice, or use the sliders.', 'Press the yellow button to send the puck off. If it touches a wall first, no goal.'] },
    'bungee-jump': { t: 'Just the Toes!', c: '#ffc27a', e: 'bungee', goal: 'Dip Mr. Li’s toes in the river. Just his toes, please.',
      steps: ['Read the numbers for the jump.', 'Type in what you’re asked for, or use the slider. Each jump gives you something different to choose.', 'Press <b>Jump!</b> Stopping within 30 cm of the calm water line counts.'] },
    'banked-curve': { t: 'Pizza Delivery', c: '#7fb4ff', e: 'pizza', goal: 'Get around four banked curves and deliver the pizza before it goes cold.',
      steps: ['Read the bank angle and radius of each curve, and work out how fast to take it. There’s no rush yet.', 'Press <b>Go</b>. The car sets off at a middle speed that is too fast for some curves and too slow for others.', 'Push the lever up for <b>Gas</b>, down for <b>Brake</b>, or use the arrow keys. In the middle, the car keeps its speed.', 'Watch the speedometer, and be at the right speed before each curve. Slide off the road twice and the pizza is ruined.'] },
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
    'orbits-and-energy': { t: 'Slingshot to Mars', c: '#7cc8ff', e: 'sling', goal: 'Mr. Li is on Mars, and he forgot his coffee. Fly it to him in five legs.',
      steps: ['Read what the probe has to do on this leg.', 'Work out the speed or the altitude, and set it.', 'Press the yellow button. Reach the gate, or stay in the lane.'] },
    'photoelectric-effect': { t: 'Open Sesame', c: '#ffd35c', e: 'door', goal: 'Open Mr. Li’s door using nothing but light.',
      steps: ['Read which metal is on the plate and what the lock needs.', 'Set the <b>Wavelength</b> and the <b>Brightness</b>.', 'Press <b>Switch on</b>. The needle has to land in the green zone.'] },
    'ramp-and-friction': [
      { when: 'crate', t: 'Push and Let Go', c: '#ffc27a', e: 'crate', goal: 'Make the crate stop right at the flag.',
        steps: ['Read the ramp, the crate and the distance to the flag.', 'Set the <b>Push</b>. It only acts over the purple strip.', 'Press <b>Push</b>. Stopping within 0.15 m counts, even for a moment.'] },
      { when: 'ski', t: 'Ski Run', c: '#a9dcff', e: 'ski', goal: 'Get Mr. Li to stop at the coffee stand, not in it.',
        steps: ['Read the hill and where the coffee stand is.', 'Set what the run lets you choose: the wax, the slope or both.', 'Send him down and hope for the best.'] }],
    'refraction': { t: 'Laser Heist', c: '#c9a6ff', e: 'vault', goal: 'The best espresso machine in the world is behind five locks that open with light.',
      steps: ['Read what the lock needs: a tilt, an angle or an index of refraction.', 'Work it out, and set it.', 'Press <b>Laser on</b>. Hit the sensor, and don’t wake the dog.'] },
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
    el.innerHTML = `${rays()}<div class="gi-c"><div class="gi-h"><div class="gi-e" style="background:${entry.c || '#7cc8ff'}"><svg viewBox="-1.500 -1.500 67 67" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">${ART[LOOK[entry.t]] || ART[entry.e] || entry.e || ART[dare ? 'test' : 'star']}</svg></div><h2 class="gi-t" id="gi-t">${entry.t}</h2></div><p id="gi-g">${tie(entry.goal)}</p><ol>${entry.steps.map(s => `<li><span>${tie(s)}</span></li>`).join('')}</ol><button type="button" class="gi-s"><svg width="17" height="18" viewBox="0 0 17 18" aria-hidden="true"><path d="M2 2l13 7-13 7z" fill="${INK}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/></svg><span>${started ? 'Keep going' : 'Start'}</span></button></div>`;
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
