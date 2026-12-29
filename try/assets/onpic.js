/* A small choice that stands on the picture itself, where it belongs in the scene (Johnson, Dec 28: "just put the choice buttons on the graphic itself").
   For a one-off choice of two or three in one round, not for lists, settings that always apply, or numbers.
   The page keeps its own .seg with its buttons, ids and clicks. This moves it over the canvas:
     const pick = OnPic('gside', 'c3', { back: '<svg ...>' })      the .seg, the canvas, and a small drawing for each data-v if it helps
     pick([[x, y], [x, y]])  in every frame: the middle of each button, in the canvas's own units. A third number, -1 or 1, makes x the button's right or left end.   small = true: two short lines of words, 112 px wide, as on a phone.   pick(null)  puts them away: while something moves, or in another round
   Each button is 44 px high or more, takes Tab, Enter and Space, says pressed or not, and the chosen one is light and has a tick on its top edge, so its size never changes. The others are dark glass, so a line under them still shows. */
window.OnPic = (id, canvas, art = {}) => {
  const box = document.getElementById(id), c = document.getElementById(canvas), b = [...box.querySelectorAll('button')], INK = '#0f1520';
  if (!document.getElementById('onpic')) { const s = document.createElement('style'); s.id = 'onpic'; s.textContent = `
.op.op{position:absolute;z-index:2;left:0;top:0;width:0;height:0;margin:0;padding:0;border:0;background:none;display:block;overflow:visible}.op.op[hidden]{display:none!important}
.op.op button{position:absolute;box-sizing:border-box;display:flex;align-items:center;justify-content:center;gap:7px;min-width:0;min-height:46px;margin:0;padding:3px 12px 3px 8px;transform:translate(-50%,-50%);border:2.5px solid #dfe6fb;border-radius:13px;background:rgba(15,24,52,.74);color:#fff;box-shadow:0 2px 0 rgba(4,7,18,.8);font:700 15.500px/1.1 "Hanken Grotesk",system-ui,sans-serif;text-align:left;white-space:nowrap;cursor:pointer;touch-action:manipulation}
.op.op button:hover{background:rgba(44,58,112,.86)}.op.op button svg{flex:none;width:34px;height:34px}.op.op button b{font:inherit}
.op.op button[aria-pressed=true]{background:#fffaf0;border-color:${INK};color:${INK};box-shadow:0 0 0 2.5px #fffaf0,0 4px 0 2px ${INK}}
.op.op button i{display:none;position:absolute;top:-12px;right:7px;width:20px;height:20px;border:2px solid #fffaf0;border-radius:50%;background:#1f8a4c}.op.op button[aria-pressed=true] i{display:block}.op.op button i svg{display:block;width:16px;height:16px;margin:0}
.op.op button:focus-visible{outline:3px solid #22b8f0;outline-offset:4px}.op.op.no-k{outline:0;animation:none}.op.op.no-k button{outline:3px solid #ff5a4d;outline-offset:2px}
.op.op.op-s button{width:112px;padding:3px 6px 3px 5px;gap:5px;font-size:14px;white-space:normal}.op.op.op-s button svg{width:28px;height:28px}.op.op.op-s button i svg{width:16px;height:16px}
.op.op.op-t button{width:84px;padding:3px 7px;font-size:13.500px}.op.op.op-t button svg{display:none}.op.op.op-t button i svg{display:block}
@media print{.op.op{display:none!important}}`; document.head.append(s); }
  for (const q of b) q.innerHTML = (art[q.dataset.v] || '') + `<b>${q.innerHTML}</b>` + '<i aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M3.800 8.400l2.900 2.900L12.300 5" fill="none" stroke="#fff" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/></svg></i>';
  box.classList.remove('seg'); box.classList.add('op'); box.hidden = true; c.after(box); let was = '';
  { const s = box.closest('.stage'), under = () => box.toggleAttribute('inert', s.classList.contains('gi-on')); if (s) { new MutationObserver(under).observe(s, { attributes: true, attributeFilter: ['class'] }); under(); } } /* under the start screen nothing can be reached with the Tab key */
  return (at, small = false) => {
    if (!at) { if (!box.hidden) { box.hidden = true; was = ''; } return; }
    const z = c.offsetWidth ? c.offsetWidth / (c.W || c.offsetWidth) : 1, now = at.map(p => p.map(v => Math.round(v * z))).join() + [c.offsetLeft, c.offsetTop, c.offsetWidth]; if (now === was) return; was = now; box.hidden = false;
    box.classList.toggle('op-s', small || c.offsetWidth < 600); box.classList.toggle('op-t', c.offsetWidth < 350); b.forEach((q, i) => { q.hidden = !at[i]; if (at[i]) { q.style.left = c.offsetLeft + at[i][0] * z + 'px'; q.style.top = c.offsetTop + at[i][1] * z + 'px'; q.style.transform = `translate(${at[i][2] < 0 ? -100 : at[i][2] ? 0 : -50}%,-50%)`; } });
  };
};
