/* The sheets to print. apply.py writes the two lists: the worksheets from worksheets.js, the investigation sheets from its own investigations.txt.
   On the page for teachers: a link to every sheet of a card.
   On a page, with its Simulation tab open:
     - in the heading row of the Investigate box: "Printables", with one printer, then Investigation lab, where there is one, and Worksheet
     - in the bar over the picture: Investigation lab, where the game has its Worksheet button. That one is for the game only
   With the game, the challenge or the quiz open, a box "How to play" ("How it works" for a quiz) stands in the place of Investigate, with the same Printables. Its steps are in how.js.
   The bar over the picture is the page's own then, and full screen shows none of this.
   Student sheets only. No key and no solutions, because anyone can open this site. SHEETS.keys is only the way to ask for them: a private folder, where the owner says yes or no to each person */
const SHEETS = {
  /* the answer keys, for every page and the page for teachers. To move them, change this one address */
  keys: 'https://drive.google.com/drive/folders/1txcFBNn3Q_jcXoY2S_gX0ZELxTqfPAIi',
  /* a page's name */
  worksheets: /*WORKSHEETS*/["hammer-throw","displacement-around-a-corner","distance-or-displacement","airbag-crash","banked-curve","bungee-jump","chain-reaction","charges-in-a-magnetic-field","circuits","coffee-for-mr-li","collisions-2d","crossing-a-river","diffraction","doppler-and-mach-cone","double-slit","electric-field-lines","elevator","faraday-ring","flight-in-wind","friction-up-close","golf-on-a-slope","guitar-strings","half-life","heating-curve","helical-motion","loudspeaker","motion-graphs","muon-race","orbits-and-energy","photoelectric-effect","projectile-motion","ramp-and-friction","refraction","resonance","right-hand-rules","river-crossing","roller-coaster","rotating-frames","sound-waves","terminal-speed","three-point-shot","tug-of-war","twin-trip","two-point-sources","water-waves","wire-to-electromagnet"]/*END*/,
  /* a page's name: sheet, the one that the button opens; lab, a longer one for the page for teachers, and its minutes */
  investigations: /*INVESTIGATIONS*/{"hammer-throw":{"sheet":"hammer-throw-investigation.pdf"},"displacement-around-a-corner":{"sheet":"displacement-around-a-corner-investigation.pdf"},"distance-or-displacement":{"sheet":"distance-or-displacement-investigation.pdf"},"roller-coaster":{"sheet":"roller-coaster-investigation.pdf","lab":"roller-coaster-lab.pdf","minutes":35},"motion-graphs":{"sheet":"motion-graphs-investigation.pdf"},"crossing-a-river":{"sheet":"crossing-a-river-investigation.pdf"},"projectile-motion":{"sheet":"projectile-motion-investigation.pdf"},"golf-on-a-slope":{"sheet":"golf-on-a-slope-investigation.pdf"},"river-crossing":{"sheet":"river-crossing-investigation.pdf"},"flight-in-wind":{"sheet":"flight-in-wind-investigation.pdf"},"ramp-and-friction":{"sheet":"ramp-and-friction-investigation.pdf"},"cart-and-hanging-mass":{"sheet":"cart-and-hanging-mass-investigation.pdf"},"ball-on-a-bus":{"sheet":"ball-on-a-bus-investigation.pdf"},"rotating-frames":{"sheet":"rotating-frames-investigation.pdf"},"banked-curve":{"sheet":"banked-curve-investigation.pdf"},"vertical-loop":{"sheet":"vertical-loop-investigation.pdf"},"three-point-shot":{"sheet":"three-point-shot-investigation.pdf"},"cart-on-a-table":{"sheet":"cart-on-a-table-investigation.pdf"},"third-law":{"sheet":"third-law-investigation.pdf"},"tug-of-war":{"sheet":"tug-of-war-investigation.pdf"},"mass-on-a-spring":{"sheet":"mass-on-a-spring-investigation.pdf"},"bungee-jump":{"sheet":"bungee-jump-investigation.pdf"},"airbag-crash":{"sheet":"airbag-crash-investigation.pdf"},"collisions-2d":{"sheet":"collisions-2d-investigation.pdf"},"terminal-speed":{"sheet":"terminal-speed-investigation.pdf"},"elevator":{"sheet":"elevator-investigation.pdf"},"friction-up-close":{"sheet":"friction-up-close-investigation.pdf"},"coffee-for-mr-li":{"sheet":"coffee-for-mr-li-investigation.pdf"},"orbits-and-energy":{"sheet":"orbits-and-energy-investigation.pdf"},"electric-field-lines":{"sheet":"electric-field-lines-investigation.pdf"},"electric-potential":{"sheet":"electric-potential-investigation.pdf"},"millikan-oil-drop":{"sheet":"millikan-oil-drop-investigation.pdf"},"heating-curve":{"sheet":"heating-curve-investigation.pdf"},"alpha-beta-gamma":{"sheet":"alpha-beta-gamma-investigation.pdf"},"half-life":{"sheet":"half-life-investigation.pdf"},"chain-reaction":{"sheet":"chain-reaction-investigation.pdf"},"charges-in-a-magnetic-field":{"sheet":"charges-in-a-magnetic-field-investigation.pdf"},"loudspeaker":{"sheet":"loudspeaker-investigation.pdf"},"helical-motion":{"sheet":"helical-motion-investigation.pdf"},"water-waves":{"sheet":"water-waves-investigation.pdf"},"wave-particles":{"sheet":"wave-particles-investigation.pdf"},"sound-waves":{"sheet":"sound-waves-investigation.pdf"},"guitar-strings":{"sheet":"guitar-strings-investigation.pdf"},"pulses":{"sheet":"pulses-investigation.pdf"},"refraction":{"sheet":"refraction-investigation.pdf"},"diffraction":{"sheet":"diffraction-investigation.pdf"},"two-point-sources":{"sheet":"two-point-sources-investigation.pdf"},"double-slit":{"sheet":"double-slit-investigation.pdf"},"standing-waves":{"sheet":"standing-waves-investigation.pdf"},"beats":{"sheet":"beats-investigation.pdf"},"doppler-and-mach-cone":{"sheet":"doppler-and-mach-cone-investigation.pdf"},"resonance":{"sheet":"resonance-investigation.pdf"},"thin-films":{"sheet":"thin-films-investigation.pdf"},"slits-and-gratings":{"sheet":"slits-and-gratings-investigation.pdf"},"two-headlights":{"sheet":"two-headlights-investigation.pdf"},"electromagnetic-waves":{"sheet":"electromagnetic-waves-investigation.pdf"},"circuit-builder":{"sheet":"circuit-builder-investigation.pdf"},"circuits":{"sheet":"circuits-investigation.pdf"},"wire-to-electromagnet":{"sheet":"wire-to-electromagnet-investigation.pdf"},"faraday-ring":{"sheet":"faraday-ring-investigation.pdf"},"simultaneity":{"sheet":"simultaneity-investigation.pdf"},"light-clock":{"sheet":"light-clock-investigation.pdf"},"muon-race":{"sheet":"muon-race-investigation.pdf"},"twin-trip":{"sheet":"twin-trip-investigation.pdf"},"lenzs-law":{"sheet":"lenzs-law-investigation.pdf"},"ac-generator-and-motor":{"sheet":"ac-generator-and-motor-investigation.pdf"},"momentum-and-energy":{"sheet":"momentum-and-energy-investigation.pdf"},"electrons-one-at-a-time":{"sheet":"electrons-one-at-a-time-investigation.pdf"},"photoelectric-effect":{"sheet":"photoelectric-effect-investigation.pdf"},"hot-objects":{"sheet":"hot-objects-investigation.pdf"}}/*END*/,
};
{
  const root = document.currentScript.src.replace(/assets\/sheets\.js.*$/, ''), FONT = '"Hanken Grotesk",system-ui,sans-serif';
  const pic = d => `<svg width="20" height="20" viewBox="0 0 22 22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  /* a clipboard with a small graph, and a printer */
  SHEETS.clip = pic('<path d="M7.500 4H5.500A1.500 1.500 0 0 0 4 5.500v13A1.500 1.500 0 0 0 5.500 20h11a1.500 1.500 0 0 0 1.500-1.500v-13A1.500 1.500 0 0 0 16.500 4h-2M8 2h6v4H8zM7.500 15.500l2.500-3.500 2 2 3-4"/>');
  SHEETS.print = pic('<path d="M6 8V2h10v6M6 16H3.500A1.500 1.500 0 0 1 2 14.500v-5A1.500 1.500 0 0 1 3.500 8h15A1.500 1.500 0 0 1 20 9.500v5a1.500 1.500 0 0 1-1.500 1.500H16M6 13h10v7H6z"/>');
  SHEETS.sides = { 'refraction': [['water-waves', 'waves', 'water'], ['refraction', 'light', 'light']] };
  SHEETS.pdf = file => root + 'investigations/' + file;
  SHEETS.worksheet = (name, course, game) => `${root}worksheet.html?game=${name}&course=${course}${game ? '' : '&from=simulation'}`;

  const go = () => {
    const panel = document.querySelector('.panel'), sim = panel && panel.parentElement, at = /\/(sph\du)\/([\w-]+)(?:\.html)?$/i.exec(location.pathname);
    if (!panel || !sim.matches('.sim') || !at) return;
    const name = at[2], sides = SHEETS.sides[name], side = () => sides && sides[window.SheetSide ? SheetSide() : 0], inv = SHEETS.investigations[name], ws = SHEETS.worksheets.includes(name), game = document.querySelectorAll('.gt button')[1]; if (!inv && !ws && !game) return;
    const bar = document.querySelector('.vw'), head = document.querySelector('.inv h2');
    const css = document.createElement('style'); css.textContent = `
.inv .is-h{display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px;margin-bottom:4px}.inv .is-h h2{flex:1 1 auto;margin:0}
.inv .is-g{display:flex;flex-wrap:wrap;align-items:center;gap:8px}.inv .is-l{display:inline-flex;align-items:center;gap:6px;margin-right:2px;color:var(--mute);font:700 13.500px/1.2 ${FONT}}.inv .is-l svg{flex:none;width:16px;height:16px}
.inv .is-h a{position:relative;flex:none;display:flex;align-items:center;justify-content:center;box-sizing:border-box;min-height:36px;padding:0 14px;border-radius:9px;background:#e9eef6;box-shadow:inset 0 0 0 1px #aab6c9;color:#0f1520;font:700 15px/1.15 ${FONT};white-space:nowrap;text-decoration:none;touch-action:manipulation}
.inv .is-h a::after{content:"";position:absolute;inset:-4px 0}
.inv .is-h a.is-i{box-shadow:inset 0 0 0 2px #0f1520;font-weight:800}
.inv ol.is-o{list-style:none;margin:0;padding:0;display:grid;gap:8px;counter-reset:s}.inv .is-o li{counter-increment:s;display:grid;grid-template-columns:24px minmax(0,1fr);gap:0 10px;text-wrap:balance}.inv .is-o li::before{content:counter(s);display:grid;place-items:center;width:22px;height:22px;border-radius:50%;background:#ffd60a;color:#0f1520;font:800 13px/1 ${FONT}}.inv .is-o b{font-weight:700}
.sim:has(.gt>button+button[aria-pressed=true]) .inv:not(.is-how){display:none}html:not(.full) .qz-go .inv.is-how:not([hidden]){display:grid!important}
.inv .is-k{flex:1 0 100%;margin:-2px 0 2px;text-align:right;font:600 13.500px/1.3 ${FONT}}.inv .is-h .is-k a{display:inline;min-height:0;padding:0;border-radius:3px;background:none;box-shadow:none;color:var(--mute);font:inherit;text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:3px}.inv .is-h .is-k a:hover{background:none;color:#0f1520}.inv .is-h .is-k a::after{inset:-7px 0}
.inv .is-h a:hover{background:#fff}.inv .is-h a:focus-visible{outline:3px solid #22b8f0;outline-offset:2px}
/* a phone: with two buttons, the word gets a line and the two share the next one */
@media(max-width:560px),(max-width:960px) and (max-height:500px) and (orientation:landscape){.inv .is-2,.inv .is-2 .is-l{flex:1 0 100%}.inv .is-2 a{flex:1 1 auto;min-height:42px;padding:0 8px}.inv .is-2 a::after{inset:-1px 0}}
/* some browser extensions add a mark of their own beside a link to a PDF: it looked like an empty button */
.inv .is-h a:not(.is-i):not(.is-w):not(.is-q),.vw a.is-p+a:not(.ws-b){display:none!important}
/* over the picture. The bar gives up words before it gives up a button: here "Investigation lab" turns into "Lab" */
.vw a.is-p .is-s{display:none}.vw.b3 a.is-p.is-p .is-n,.vw.b4 a.is-p.is-p .is-n{display:none}.vw.b3 a.is-p.is-p .is-s,.vw.b4 a.is-p.is-p .is-s{display:inline}html.full .vw a.is-p.is-p{display:none!important}
${ws ? '.sim:not(:has(.gt>button+button[aria-pressed=true])) .vw a.ws-b.ws-b:not(.is-p){display:none}' : ''}
@media(max-width:560px),(max-width:960px) and (max-height:500px) and (orientation:landscape){.inv .is-k{margin-top:2px;text-align:left}}
@media print{.inv .is-g,.inv .is-k{display:none}}`; document.head.append(css);
    const link = (cls, url, what, words) => { const a = document.createElement('a'); a.className = cls; a.href = url; a.target = '_blank'; a.rel = 'noopener'; a.title = `Open the ${what.toLowerCase()} of this simulation, ready to print`; a.setAttribute('aria-label', what + ', printable, opens in a new tab'); a.innerHTML = words; return a; };
    /* the word Printables and its buttons. The worksheet's way back leads to the tab it was opened from */
    const printables = play => {
      const set = document.createElement('div'); set.className = inv && ws ? 'is-g is-2' : 'is-g'; set.setAttribute('role', 'group'); set.setAttribute('aria-label', 'Printables');
      set.innerHTML = `<span class="is-l" aria-hidden="true">${SHEETS.print}Printables</span>`;
      if (sides && !play) { /* the simulation has the lab and the worksheet of the side that is open */
        const C = at[1].toUpperCase(), both = [link('is-i', '#', 'Investigation lab', ''), link('is-w', '#', 'Worksheet', '')]; set.className = 'is-g is-2'; set.append(...both);
        const word = () => { const q = side(); both[0].href = SHEETS.pdf(SHEETS.investigations[q[0]].sheet); both[1].href = SHEETS.worksheet(q[0], C, false); both.forEach((a, i) => { const t = ['Lab: ', 'Worksheet: '][i] + q[1]; a.textContent = t; a.setAttribute('aria-label', (i ? '' : 'Investigation ') + t[0].toLowerCase() + t.slice(1) + ', printable, opens in a new tab'); }); };
        word(); addEventListener('part', word); return set;
      }
      if (inv) set.append(link('is-i', SHEETS.pdf(inv.sheet), 'Investigation lab', 'Investigation lab'));
      if (ws) set.append(link('is-w', SHEETS.worksheet(name, at[1].toUpperCase(), play), 'Worksheet', 'Worksheet')); return set;
    };
    /* a quiet line under the sheets */
    const keys = () => { const p = document.createElement('div'); p.className = 'is-k'; p.innerHTML = `<a class="is-q" href="${SHEETS.keys}" target="_blank" rel="noopener" title="Opens a private folder. Press Request access there">Answer keys (teachers: request access)</a>`; return p; };
    const heading = (h, play) => { const row = document.createElement('div'); row.className = 'is-h'; row.append(h); if (inv || ws) row.append(printables(play), keys()); return row; };
    const box = head && head.parentElement; let how = null, pill = null;
    if (head && (inv || ws)) { const spot = document.createComment(''); head.before(spot); spot.replaceWith(heading(head, false)); }
    if (inv && bar) {
      const a = link('ws-b is-p', SHEETS.pdf(inv.sheet), 'Investigation lab', SHEETS.print + '<span class="is-n">Investigation lab</span><span class="is-s">Lab</span>'), next = bar.querySelector('.ws-b,.st-b') || bar.querySelector('.vw-x');
      if (next) next.before(a); else bar.append(a); pill = a;
      if (sides) { const go2 = () => { a.href = SHEETS.pdf(SHEETS.investigations[side()[0]].sheet); }; go2(); addEventListener('part', go2); }
    }
    /* which one is open: the simulation, the game, or a quiz. The right-hand rules have a quiz of their own beside the game */
    const tabs = game && game.parentElement, quizTab = !!tabs && /quiz/i.test(tabs.getAttribute('aria-label') || ''), open = () => game && game.getAttribute('aria-pressed') === 'true' ? quizTab ? 'quiz' : 'game' : panel.matches('.quizzing') ? 'quiz' : '';
    let last = null;
    const see = () => {
      const now = open(); if (now === last) return; last = now; if (pill) pill.hidden = !!now; if (window.BarFit) BarFit(); if (!how) return;
      const steps = now && (now === 'quiz' && (SHEETS.HOW[name + ' quiz'] || SHEETS.HOW.quiz) || SHEETS.HOW[name]); how.hidden = !steps; if (!steps) return;
      how.querySelector('h2').textContent = now === 'quiz' ? 'How it works' : 'How to play'; how.querySelector('ol').innerHTML = steps.map(s => `<li><span>${s.replace(/(\d) (?=(?:m|cm|s|N|°C)\b|°)/g, '$1\u00a0').replace(/ (\S+) (\S+)$/, '\u00a0$1\u00a0$2')}</span></li>`).join('');
    };
    if (game && box) {
      SHEETS.how = () => { how = document.createElement('div'); how.className = 'inv is-how'; how.hidden = true; const h = document.createElement('h2'), ol = document.createElement('ol'); ol.className = 'is-o'; how.append(heading(h, true), ol); box.after(how); last = null; see(); };
      const s = document.createElement('script'); s.src = root + 'assets/how.js?v=' + /*HOW*/13587271/*END*/; document.head.append(s);
    }
    see(); if (game) new MutationObserver(see).observe(tabs, { attributes: true, subtree: true, attributeFilter: ['aria-pressed'] }); if (game) new MutationObserver(see).observe(panel, { attributes: true, attributeFilter: ['class'] });
  };
  if (!/teachers(\.html)?$/.test(location.pathname)) document.readyState === 'loading' ? addEventListener('DOMContentLoaded', go) : go();
}
