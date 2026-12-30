# Physics Games and Simulations

Interactive simulations for SPH3U and SPH4U, arranged by course and chapter. Everything runs in the browser, with nothing to install.

## Add a simulation

1. Put the page in the `sph3u` or `sph4u` folder, for example `sph4u/my-new-page.html`. Start from `template.html`, or use any finished HTML page.
2. If the page didn't start from the template, paste these two lines right after `<body>`. They draw the course and chapter bar.

   ```html
   <script src="../catalogue.js"></script>
   <script src="../assets/site.js"></script>
   ```

3. Add an entry to the list in `catalogue.js`:

   ```js
   { course: 'SPH4U', chapters: [3], sections: ['3.4'], title: "My new page",
     page: 'sph4u/my-new-page.html',
     about: "One sentence for the card on the home page." },
   ```

To show one page in both courses, add a second entry with the other course and the same `page`. The home page, the chapter buttons and the previous and next links update by themselves. A new chapter appears as soon as it has a simulation, and its name goes in the `CHAPTERS` list at the top of `catalogue.js`. The units of each course, with their chapters, are in the `UNITS` list under it: the tiles on the home page and the headings in the side tabs come from there.

A preview picture is optional. Save it as `assets/previews/my-new-page.webp` (640 by 400, WebP at about 80% quality, so the front page stays light). Without one, the card shows the chapter number.

Each entry lists its coursebook sections, as in `sections: ['2.3b', '2.3c']`. They show as a tag (SPH3U 2.3b, 2.3c)
on the home page card and over the title of the page. A page in both courses has one entry per course, each with
the sections of that course. With no `sections`, the tag shows only the chapter.

## The student note

Every page has an **Investigate** box under the picture with three short lines, so students can explore on their own:

- **Predict:** something to guess before touching the controls. Aim it at a common misconception.
- **Try:** which controls to change and what to record.
- **Explain:** one or two questions about what they saw.

Keep each line to two short sentences and leave the answers off the page. To change one, edit the `<div class="inv">` block in that page.

## Pages that show a current

Put `<div class="ctl flow" id="flow"></div>` with the controls and call `flowControl(box, v => …)`. It draws the switch **What moves in the wires** with two buttons, and calls back with `'I'` or `'e'`. The wording is in `FLOW` in `assets/site.js`, one place for the whole site.

| Button | Moves | Drawn as | Hand |
| --- | --- | --- | --- |
| Conventional flow (default) | + to − | red discs, white outline and plus sign | right |
| Electron flow | − to + | dark discs, white outline and minus sign | left, same grip |

Only the moving marks, their labels and the hand rule may change. Forces, fields, poles, rotation, meters and brightness stay the same.

## Phones

On a phone the picture stays pinned to the top while the sliders scroll under it. Turned sideways, the picture sits on the left. A page gets this when it follows the template:

- The picture is a `<canvas>` inside `<div class="stage">`, in the `left` block, and the controls are in `<div class="panel">`.
- Every frame starts with `const { x, W, H } = simFit(canvas, 0.6, 0.95, 600);`. The numbers are height / width on a computer, height / width on a phone, and the greatest height. On a phone it makes the picture shorter and gives a slightly bigger drawing area, so always lay the drawing out from `W` and `H`. Below `W` = 600, use the narrow layout.
- Check a new drawing at 432 by 370, 468 by 438 and 600 by 420. Those are close to what a small phone, a large phone and a phone turned sideways give.
- A swipe on the picture scrolls the page. If something in the picture can be dragged, call `dragOn(canvas, e => …)` with a test that is true when the finger `e` (`clientX`, `clientY`) is on it. Accept about 30 px around it, and let a tap (`click`) do anything else. End the drag on `pointerup` and on `pointercancel`.

`phones.html` shows any page at five phone sizes, side by side.

Students can save the site to their home screen (Share, then Add to Home Screen on an iPhone, or the browser menu on Android). It opens like an app and always loads the current pages from the internet, so there is nothing to update on their side.

After changing `assets/sim.css`, `assets/site.js` or `catalogue.js`, raise the number after `?v=` in the pages that use it, so that browsers fetch the new file at once. Without that, a change can take ten minutes to show.

## Change or remove one

- **Change:** edit or replace its file. The address stays the same, so links given to students keep working.
- **Hide for now:** add `draft: true` to its entry. It leaves the menus, but this repository is public, so the page can still be found.
- **Remove:** delete its entry and its file.
- **Undo:** every earlier version is under **History** on the file's page on GitHub.

## Files

| File | What it is |
| --- | --- |
| `index.html` | Home page |
| `catalogue.js` | The list of courses, chapters and simulations |
| `sph3u/`, `sph4u/` | One page for each simulation |
| `assets/sim.css` | Colours and layout shared by the simulations |
| `assets/site.js` | The bar at the top of each page and the list of chapters at the side |
| `assets/lab.js` | The Lab tools box |
| `assets/kit.js` | Drawing and layout helpers used by many of the pages |
| `assets/people.js`, `carts.js`, `things.js` | Drawn people, carts, tracks and other objects |
| `assets/circuit.js`, `coil.js`, `sound.js` | The circuit board, the turning coil and the pure tones |
| `assets/hands.js` | The 3D hands on the right-hand rules page: one mesh that opens and closes |
| `template.html` | A starting point for a new simulation |
| `phones.html` | Shows a page at phone sizes, for checking |
| `manifest.webmanifest` | The name and icon used on a home screen |

The 3D page uses [three.js](https://threejs.org) (MIT licence). The typeface is Hanken Grotesk (SIL Open Font License). Both are stored in `assets`.

## Lab tools

`lab.js` adds four things under the controls of a simulation, inside one closed box called **Lab tools**. All four start off, so the demo stays the main thing. Styles are inside the file. Nothing is sent anywhere: the table stays in the browser tab until the student clears it or closes the tab.

| Tool | What the student does |
|---|---|
| Predict first | The page's own question from `predict-list.js` comes first: a guess, the demo, then three reasons to choose from and the explanation. "Next question" goes on to the ones where one thing changes and the student picks up, down or the same. Close puts every setting back. |
| Mystery | One control gets a hidden value. Takes readings, types an answer, checks it (within 5%, or 10% with realistic readings on). |
| Realistic measurements | Readings vary a little each time, so they repeat and average. Values the page only calculates are left out while it is on. |
| Data table | Records the settings and readings on the screen, with an optional label. Remove a row, clear, download CSV, copy. |

### Adding them to a page

1. Pass the readings through it. A page that calls `Kit.tiles` needs nothing. In a page with its own `tiles(el, arr, formula)`, the first line is `if (window.Lab) arr = Lab.tiles(arr);`
2. After the page's own script, before `</body>`:

```html
<script src="../assets/lab.js?v=2"></script>
<script>
Lab.setup({
  run: 'go',                         // button that starts the demo, if there is one
  predict: [
    { control: 'angle', from: 30, to: 60, base: { speed: 18 }, read: 'Range',
      name: 'the range', say: 'The launch angle goes from 30° to 60°, on level ground.' },
  ],
  mystery: { control: 'speed', name: 'the launch speed v<sub>i</sub>', unit: 'm/s',
             hide: ['Landing'], how: 'Change the angle and use the readings to work it out.' },
  real: { 'Range': 0.02, 'θ₂': { abs: 0.5 } },
  table: { read: ['Range', 'Time in the air', 'Landing+'] },
});
</script>
```

Leave out any of the four that doesn't suit the page. With none, the box doesn't show.

**Names of readings** are the start of the box's label, without tags: `F<sub>S,max</sub> = μF` is `'FS,max'`. **Controls** are ids, or a selector such as `'[data-v=E]'` for a button.

- `predict`: `control`, `from`, `to`, `read`, `name` and `say` are needed. `base` sets the other controls first. `click` presses a button first, for a type or a mode. `run: true` when the reading only appears after the demo has run: the demo then runs once before the guess. `run: false` when the start button isn't needed. Two or three questions a page, at least one where the answer is "the same". Each must be worked out by the demo, never typed in. Say it in one sentence, give no reason.
- `mystery`: `hide` lists readings that give the value away. `base` sets the other controls. `also: { kinetic: v => 0.6 * v }` hides and sets a second control that would give it away. `min`, `max` limit the value, `tol` changes the 5%. On a `<select>` the answer is a menu; `not` lists options never picked. `lock: ['#surface']` hides other controls, such as a row of buttons, that would change the hidden value.
- `real`: typical size of the error, as a fraction (0.02 is 2%) or `{ abs: 0.5 }` in the reading's unit. List only what a student could measure. `calc` lists readings without a number, or words in the picture, to hide while it is on.
- `table`: `read` lists the readings in order; add `+` for a separate direction column. All sliders and menus come first by themselves; `skip: ['id']` leaves one out. `first: [{ name: 'Type', get: () => Lab.picked('[data-v=E]') }]` adds a column for a set of buttons. `names: { id: 'n' }` shortens a heading.

**The picture must agree.** Any number drawn on the picture has to follow the same rules:

```js
const LS = k => !window.Lab || Lab.show(k), LR = (k, v, d) => window.Lab ? Lab.read(k, v, d) : v;
if (LS('speed')) label('v = ' + v);          // not while it is the hidden value
label('range ' + LR('Range', R, 0.1).toFixed(1));   // same varied value as the box; 0.1 is its last decimal
```

Check that sizes, arrows, scales, colours, graph points and the formula line don't give the hidden value away. `Lab.put('Reached the ground', n + ' of 150')` lets the table record a result that only the picture shows.

### The file students download

`<page>-data.csv`, UTF-8 with a byte order mark so that θ, Δ and μ open correctly in Google Sheets and Excel. Comma separated, CRLF lines, one heading row. Columns: Trial, Label (only if one was typed), the controls, the readings. Units are in the headings, subscripts are written `v_i`, and cells hold plain numbers (`1.28e-14`, `-3.5`). A hidden value is `?`. A label that starts with `=`, `+`, `-` or `@` gets an apostrophe so that it can't run as a formula. Copy gives the same table with tabs, which pastes into columns.

### Rules for the words

Short sentences, no answers and no reasons. No names or personal details are asked for. "Label (optional)" is for a word such as *steep*.

### The 0 mark on sliders that go both ways

It is part of `assets/site.js`, so there is nothing to add to a page: every slider with a minimum below 0 and a maximum above 0 gets the tick, the small 0, the fill from zero and the gentle pull onto exactly 0. For a slider made after the page has loaded, call `zeroMarks()` once.

### Which pages have which

Pages that load `kit.js` keep their Lab tools settings in the last script of the page. The table covers the others.

| Page | Predict first | Mystery | Realistic | Table |
|---|---|---|---|---|
| Roller coaster energy | no: its readings change all the way down | no: same reason | ✓ | ✓ |
| Pulses | no: nothing on it is a steady reading | no | no | no |
| Standing waves | ✓ | wave speed | ✓ | ✓ |
| Doppler effect | ✓ | Mach number | ✓ | ✓ |
| DC motor and generator | no: about directions | no | no | no |
| Orbits and energy | ✓ | no: its speeds are calculated, not measured | no: same reason | ✓ |
| Electric field lines | no: students place the charges | no | no | no |
| Millikan's oil drop | ✓ | already a mystery: the charge | no: balancing by hand already varies | ✓ |
| Charges in a magnetic field | ✓ | ion mass | ✓ | ✓ |
| Right-hand rules | no: it already hides the field to predict | no | no | no |
| Water waves | ✓ | v₂ | ✓ | ✓ |
| Refraction | ✓ | bottom medium | ✓ | ✓ |
| Diffraction | no: its reading is only a ratio of the sliders | no | no | no |
| Two-point sources | ✓ | λ | ✓ | ✓ |
| Particle or wave | ✓ | n | ✓ | ✓ |
| Double slit | ✓ | λ, with the ruler | ✓ | ✓ |
| Frames of reference | ✓ | no: only adding speeds | no | no |
| Light clock | ✓ | ship speed | no: clocks are exact here | ✓ |
| Muons near light speed | ✓ | no | already random | ✓ |
| Length contraction | ✓ | ship speed | no: a calculation | ✓ |
| The twin paradox | ✓ | ship speed | no: a calculation | ✓ |
| Momentum and energy | no: every push is a fresh step | no | no | ✓ |
| Photoelectric effect | ✓ | metal | ✓ | ✓ |

## Credits

Bounce sound: Mixkit
