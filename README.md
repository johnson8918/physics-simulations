# Physics simulations

Interactive simulations for SPH3U and SPH4U, arranged by course and chapter. Everything runs in the browser, with nothing to install.

## Add a simulation

1. Put the page in the `sph3u` or `sph4u` folder, for example `sph4u/banked-curve.html`. Start from `template.html`, or use any finished HTML page.
2. If the page didn't start from the template, paste these two lines right after `<body>`. They draw the course and chapter bar.

   ```html
   <script src="../catalogue.js"></script>
   <script src="../assets/site.js"></script>
   ```

3. Add an entry to the list in `catalogue.js`:

   ```js
   { course: 'SPH4U', chapters: [3], title: "Banked curves",
     page: 'sph4u/banked-curve.html',
     about: "One sentence for the card on the home page." },
   ```

To show one page in both courses, add a second entry with the other course and the same `page`. The home page, the chapter buttons and the previous and next links update by themselves. A new chapter appears as soon as it has a simulation, and its name goes in the `CHAPTERS` list at the top of `catalogue.js`.

A preview picture is optional. Save it as `assets/previews/banked-curve.jpg` (640 by 400). Without one, the card shows the chapter number.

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

Put `<div class="ctl flow" id="flow"></div>` with the controls and call `flowControl(box, v => …)`. It draws the switch **What moves in the wires** with three buttons, and calls back with `'I'`, `'e'` or `'p'`. The wording is in `FLOW` in `assets/site.js`, one place for the whole site.

| Button | Moves | Drawn as | Hand |
| --- | --- | --- | --- |
| Conventional (default) | + to − | white arrowheads, dark edge | right |
| Electrons | − to + | dark discs, white outline and minus sign | left, same grip |
| Positive (imagined charges) | + to − | red discs, white outline and plus sign | right |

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
| `assets/site.js` | The bar at the top of each page |
| `template.html` | A starting point for a new simulation |
| `phones.html` | Shows a page at phone sizes, for checking |
| `manifest.webmanifest` | The name and icon used on a home screen |

The 3D page uses [three.js](https://threejs.org) (MIT licence). The typeface is Hanken Grotesk (SIL Open Font License). Both are stored in `assets`.
