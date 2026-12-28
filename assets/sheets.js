/* The sheets to print. apply.py writes the two lists: the worksheets from worksheets.js, the investigation sheets from its own investigations.txt.
   On the page for teachers: a link to every sheet of a card.
   On a page, with its Simulation tab open: a large button to the investigation sheet beside that tab, where there is one, and the worksheet as a small link beside the page's sections. The Worksheet button over the picture is for the game only.
   Student sheets only. No key and no solutions, because anyone can open this site */
const SHEETS = {
  /* a page's name */
  worksheets: /*WORKSHEETS*/["airbag-crash","banked-curve","bungee-jump","chain-reaction","charges-in-a-magnetic-field","circuits","coffee-for-mr-li","collisions-2d","crossing-a-river","diffraction","doppler-and-mach-cone","double-slit","electric-field-lines","elevator","faraday-ring","flight-in-wind","friction-up-close","golf-on-a-slope","guitar-strings","half-life","helical-motion","loudspeaker","motion-graphs","muon-race","orbits-and-energy","photoelectric-effect","projectile-motion","ramp-and-friction","refraction","resonance","right-hand-rules","river-crossing","roller-coaster","rotating-frames","sound-waves","terminal-speed","three-point-shot","tug-of-war","twin-trip","two-point-sources","water-waves","wire-to-electromagnet"]/*END*/,
  /* a page's name: sheet, the one that the button opens; lab, a longer one for the page for teachers, and its minutes */
  investigations: /*INVESTIGATIONS*/{"roller-coaster":{"sheet":"roller-coaster-investigation.pdf","lab":"roller-coaster-lab.pdf","minutes":35}}/*END*/,
};
{
  const root = document.currentScript.src.replace(/assets\/sheets\.js.*$/, ''), FONT = '"Hanken Grotesk",system-ui,sans-serif';
  const pic = d => `<svg width="20" height="20" viewBox="0 0 22 22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  /* a clipboard with a small graph, and a printer */
  SHEETS.clip = pic('<path d="M7.500 4H5.500A1.500 1.500 0 0 0 4 5.500v13A1.500 1.500 0 0 0 5.500 20h11a1.500 1.500 0 0 0 1.500-1.500v-13A1.500 1.500 0 0 0 16.500 4h-2M8 2h6v4H8zM7.500 15.500l2.500-3.500 2 2 3-4"/>');
  SHEETS.print = pic('<path d="M6 8V2h10v6M6 16H3.500A1.500 1.500 0 0 1 2 14.500v-5A1.500 1.500 0 0 1 3.500 8h15A1.500 1.500 0 0 1 20 9.500v5a1.500 1.500 0 0 1-1.500 1.500H16M6 13h10v7H6z"/>');
  SHEETS.pdf = file => root + 'investigations/' + file;
  SHEETS.worksheet = (name, course, game) => `${root}worksheet.html?game=${name}&course=${course}${game ? '' : '&from=simulation'}`;

  const go = () => {
    const panel = document.querySelector('.panel'), sim = panel && panel.parentElement, at = /\/(sph\du)\/([\w-]+)(?:\.html)?$/i.exec(location.pathname);
    if (!panel || !sim.matches('.sim') || !at) return;
    const name = at[2], inv = SHEETS.investigations[name], ws = SHEETS.worksheets.includes(name); if (!inv && !ws) return;
    let tabs = document.querySelector('.gt'); const game = tabs && tabs.querySelectorAll('button')[1];
    const css = document.createElement('style'); css.textContent = `
.gt a.is-b{order:1;flex:1.5 1 0;display:flex;align-items:center;justify-content:center;gap:9px;box-sizing:border-box;min-height:44px;margin:0 0 6px;padding:4px 12px;border-radius:12px;background:#ffd60a;color:#0f1520;font:800 17px/1.12 ${FONT};text-align:center;text-decoration:none;touch-action:manipulation}
.gt a.is-b:hover{background:#ffe98a}.gt a.is-b:focus-visible{outline:3px solid #22b8f0;outline-offset:2px}.gt a.is-b[hidden],.sim-tags a.ws-q[hidden]{display:none}
.gt a.is-b b{font-weight:inherit;white-space:nowrap}
.gt.is-3>button:first-of-type{order:0}.gt.is-3>button{order:2}
@media(min-width:881px) and (max-width:1120px){.gt.is-3 button{padding:0 6px;font-size:16px}.gt.is-3 a.is-b{font-size:16px}}
@media(max-width:880px){.gt a.is-b{min-height:42px;margin-bottom:4px;font-size:16px}}
@media(max-width:560px),(max-width:960px) and (max-height:500px) and (orientation:landscape){.tw .gt.is-3{gap:5px}.gt.is-3 svg{display:none}.tw .gt.is-3 button{flex:1 1 auto;padding:0 6px;font-size:14.500px}.gt.is-3 a.is-b{flex:1 1 auto;padding:4px 6px;font-size:14px}}
@media(max-width:374px){.gt.is-3 a.is-b{font-size:13.500px}}
@media(max-width:350px){.tw .gt.is-3{flex-wrap:wrap}.gt.is-3 a.is-b{order:-1;flex:1 0 100%;margin:0 14px 2px;font-size:15.500px}}
/* a page with no game: the button stands alone over the picture */
.tw .gt.is-1{justify-content:flex-start;margin-bottom:-14px}.gt.is-1 a.is-b{flex:0 1 auto;padding:4px 22px}.tw.is-w .win{border-radius:18px}
@media(max-width:880px){.tw .gt.is-1{margin-bottom:-6px;padding:0 14px}.gt.is-1 a.is-b{flex:1}.tw.is-w .win{border-radius:0 0 16px 16px}}
@media(max-width:960px) and (max-height:500px) and (orientation:landscape){.gt a.is-b{min-height:36px;margin-bottom:6px}.tw .gt.is-1{margin:0;padding:0}.tw.is-w .win{border-radius:14px}}
html.full .gt a.is-b,html.full .gt.is-1{display:none!important}
/* the worksheet, small and quiet, at the right end of the line of sections */
.sim-tags a.ws-q{position:relative;display:inline-flex;align-items:center;gap:6px;margin-left:auto;padding:2px 2px 2px 8px;color:var(--ink);font:650 14.500px/1.4 ${FONT};text-decoration:underline;text-decoration-color:var(--mute);text-underline-offset:3px}
.sim-tags a.ws-q::after{content:"";position:absolute;inset:-10px -6px}.sim-tags a.ws-q svg{width:16px;height:16px;color:var(--mute)}
.sim-tags a.ws-q:hover{text-decoration-thickness:2px}.sim-tags a.ws-q:focus-visible{outline:3px solid #22b8f0;outline-offset:2px;border-radius:6px}
${ws ? '.sim:not(:has(.gt>button+button[aria-pressed=true])) .vw a.ws-b.ws-b{display:none}' : ''}
@media print{.sim-tags a.ws-q{display:none}}`; document.head.append(css);
    let big, small;
    if (inv) {
      big = document.createElement('a'); big.className = 'is-b'; big.href = SHEETS.pdf(inv.sheet); big.target = '_blank'; big.rel = 'noopener';
      big.title = 'Open the investigation sheet of this simulation, ready to print'; big.setAttribute('aria-label', 'Investigation sheet, printable PDF, opens in a new tab');
      big.innerHTML = SHEETS.clip + '<span><b>Investigation sheet</b> <b>(printable)</b></span>';
      if (!tabs) { tabs = document.createElement('div'); tabs.className = 'gt is-1'; (sim.querySelector('.left') || sim).prepend(tabs); sim.classList.add('tw', 'is-w'); }
      tabs.append(big);
    }
    if (ws) {
      const row = panel.querySelector('.sim-tags'); small = document.createElement('a'); small.className = 'ws-q'; small.href = SHEETS.worksheet(name, at[1].toUpperCase()); small.target = '_blank'; small.rel = 'noopener';
      small.title = 'Open the worksheet of this page, ready to print'; small.setAttribute('aria-label', 'Worksheet, opens in a new tab, ready to print'); small.innerHTML = SHEETS.print + 'Worksheet'; if (row) row.append(small);
    }
    /* both belong to the simulation: with the game open, the page stays as it was */
    const see = () => { const on = !!game && game.getAttribute('aria-pressed') === 'true'; if (big) { big.hidden = on; if (game) tabs.classList.toggle('is-3', !on); } if (small) small.hidden = on; if (window.BarFit) BarFit(); };
    see(); if (game) new MutationObserver(see).observe(game, { attributes: true, attributeFilter: ['aria-pressed'] });
    dispatchEvent(new Event('resize')); /* the picture makes room for the button */
  };
  if (!/teachers(\.html)?$/.test(location.pathname)) document.readyState === 'loading' ? addEventListener('DOMContentLoaded', go) : go();
}
