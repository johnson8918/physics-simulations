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

The home page, the chapter buttons and the previous and next links update by themselves. A new chapter appears as soon as it has a simulation, and its name goes in the `CHAPTERS` list at the top of `catalogue.js`.

A preview picture is optional. Save it as `assets/previews/banked-curve.jpg` (640 by 400). Without one, the card shows the chapter number.

## The student note

Every page has an **Investigate** box under the picture with three short lines, so students can explore on their own:

- **Predict:** something to guess before touching the controls. Aim it at a common misconception.
- **Try:** which controls to change and what to record.
- **Explain:** one or two questions about what they saw.

Keep each line to two short sentences and leave the answers off the page. To change one, edit the `<div class="inv">` block in that page.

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

The 3D page uses [three.js](https://threejs.org) (MIT licence). The typeface is Hanken Grotesk (SIL Open Font License). Both are stored in `assets`.
