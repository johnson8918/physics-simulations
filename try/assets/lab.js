/* Lab tools: four things a student can turn on under the controls of any simulation.
   Predict first · Mystery · Realistic measurements · Data table. Everything starts off.
   A page calls Lab.setup({...}) once, after its own script, and passes its readings through
   Lab.tiles() on the way to the screen. README.md explains each setting. Nothing leaves the device. */
window.Lab = (() => {
  const $ = id => document.getElementById(id) || (/[[.# ]/.test(id) ? document.querySelector(id) : null), nb = '\u00a0';
  let cfg = null, extra = {}, mode = 'off', real = false, rows = [], noise = {}, box = null, ui = {};
  let Q = null, qi = -1, M = null, locked = [], T = null;

  /* ---------- reading the page ---------- */
  const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹', plain = h => String(h).replace(/<sub>(.*?)<\/sub>/g, '$1').replace(/<[^>]+>/g, '').replace(/&nbsp;|\u00a0/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
  const flat = h => plain(String(h).replace(/<sub>(.*?)<\/sub>/g, '_$1'));                  /* v<sub>i</sub> becomes v_i in a file */
  /* the number a reading starts with, its unit and its direction: "18.0 m/s [R40D]" */
  const parse = v => {
    const m = /^([−-]?\d+(?:,\d{3})*(?:\.\d+)?)(?:\s*×\s*10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+))?\s*(.*)$/.exec(plain(v)); if (!m) return null;
    const p = m[2] ? +m[2].replace('⁻', '-').replace(/[⁰-⁹¹²³]/g, c => SUP.indexOf(c)) : 0, rest = m[3], d = /\[[^\]]*\]/.exec(rest);
    return { n: +(m[1].replace('−', '-').replace(/,/g, '') + 'e' + p), p, dec: (m[1].split('.')[1] || '').length, dir: d ? d[0] : '', unit: rest.split(/[\s[(]/)[0], head: m[0].slice(0, m[0].length - rest.length) };
  };
  const has = (list, label) => (list || []).find(k => label.startsWith(k));
  const show = (r, n) => { const m = (n / 10 ** r.p).toFixed(r.dec).replace('-', '−').replace(/\d{5,}(?=\.|$)/, s => s.replace(/\B(?=(\d{3})+$)/g, ',')); return m + (r.p ? ' × 10' + String(r.p).replace('-', '⁻').replace(/\d/g, c => SUP[c]) : ''); };
  const join = u => !u ? '' : (/^([°%cλ]|°C)$/.test(u) && u !== '°C' ? '' : nb) + u;
  const gauss = () => { let g; do g = Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random()); while (Math.abs(g) > 2.2); return g; };
  const reroll = () => { noise = {}; };
  const vary = (key, n, dec) => { if (!n) return n; const s = cfg.real[key], sd = Math.max(typeof s === 'object' ? s.abs : s * Math.abs(n), 0.9 * dec); if (!(key in noise)) noise[key] = gauss(); return n + noise[key] * sd; };

  /* a value a picture prints: read('Range', 32.5) gives the varied one while Realistic is on */
  const read = (key, n, dec = 0) => real && cfg && cfg.real && key in cfg.real ? vary(key, dec ? Math.round(n / dec) * dec : n, dec) : n;
  /* may a picture print this? key is a control's id or a reading's name. False while it is the hidden value or gives it away */
  const canShow = key => !cfg || !(mode === 'mystery' && M && !M.out && (key === cfg.mystery.control || (cfg.mystery.also && key in cfg.mystery.also) || has(cfg.mystery.hide, key))) && !(real && cfg.real && has(cfg.calc, key));
  const isReal = () => real;

  /* the page's readings on their way to the screen: [label, value, wide?] */
  function tiles(arr) {
    if (!cfg) return arr;
    rows = [...arr, ...Object.entries(extra)].map(([k, v]) => ({ html: k, label: plain(k), v, num: parse(v) }));
    const secret = mode === 'mystery' && M && !M.out;
    return arr.filter((t, i) => {
      const r = rows[i]; if (secret && has(cfg.mystery.hide, r.label)) return false;
      if (real && cfg.real && !has(Object.keys(cfg.real), r.label) && (r.num || has(cfg.calc, r.label))) return false; return true;
    }).map(([k, v, w]) => {
      const r = rows.find(q => q.html === k), key = real && r.num && has(Object.keys(cfg.real || {}), r.label); if (!key) return [k, v, w];
      r.shown = vary(key, r.num.n, 10 ** (r.num.p - r.num.dec)); return [k, String(v).replace(/&nbsp;/g, ' ').replace(r.num.head.trim(), show(r.num, r.shown)), w];
    });
  }
  /* a reading the picture shows but the boxes don't, so that the table can record it */
  const put = (label, v) => { extra[label] = String(v); };
  const exact = key => { const r = rows.find(q => q.label.startsWith(key)); return r && r.num ? r.num : null; };

  /* ---------- the page's controls ---------- */
  const setCtl = (id, v) => { const e = $(id); if (!e) return; if (e.type === 'checkbox') e.checked = v; else e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); };
  const lock = on => {
    if (on && !locked.length) document.querySelectorAll('.panel input,.panel select,.panel button,.sd input,.sd button').forEach(e => { if (!box.contains(e) && !e.disabled) { e.disabled = true; locked.push(e); } });
    if (!on) { locked.forEach(e => { e.disabled = false; }); locked = []; }
  };
  const press = id => { const b = $(id); if (!b) return; /* id, or a selector such as '[data-v=E]' */ const d = b.disabled; b.disabled = false; b.click(); if (d && locked.includes(b)) b.disabled = true; };
  const waitFor = (test, ms) => new Promise(done => { const t0 = performance.now(), go = () => { const v = test(); if (v || performance.now() - t0 > ms) done(v); else setTimeout(go, 60); }; setTimeout(go, 90); });

  /* ---------- predict first ---------- */
  const WORDS = { up: 'It goes up', down: 'It goes down', same: 'It stays the same' };
  let run = 0, first = null, wasReal = false;
  async function ask(i) {
    const n = cfg.predict.length + (first ? 1 : 0), me = ++run; qi = i % n; lock(false); ui.card.classList.remove('hit', 'miss', 'pf');
    /* the question from predict.js comes first. fresh() starts each question from the settings that the page opened with */
    if (first) { await first.fresh(); if (me !== run) return; if (!qi) { Q = null; first.ask(ui.card, n > 1 ? () => ask(1) : null, close); return; } }
    Q = cfg.predict[first ? qi - 1 : qi];
    for (const k in cfg.predict.base || {}) setCtl(k, cfg.predict.base[k]); for (const k in Q.base || {}) setCtl(k, Q.base[k]); if (Q.click) press(Q.click); setCtl(Q.control, Q.from); lock(true);
    ui.card.innerHTML = `<p class="lab-q"><b>${Q.say}</b> Nothing else changes.</p><p>What happens to ${Q.name}?</p><p class="lab-small">The controls are locked until you guess and watch.</p><div class="lab-pick"></div><p class="lab-say" hidden></p><div class="row" hidden><button class="btn acc" data-a="next">Next question</button><button class="btn" data-a="try">Close</button></div>`;
    const pick = ui.card.querySelector('.lab-pick'), say = ui.card.querySelector('.lab-say'), small = ui.card.querySelector('.lab-small'), end = ui.card.querySelector('.row');
    pick.innerHTML = Object.keys(WORDS).map(k => `<button class="btn" data-g="${k}">${WORDS[k]}</button>`).join(''); pick.querySelectorAll('button').forEach(b => { b.disabled = true; });
    if (Q.run) press(cfg.run);
    const a = await waitFor(() => Q && exact(Q.read), 15000); if (me !== run) return;
    pick.querySelectorAll('button').forEach(b => { b.disabled = false; b.onclick = () => play(b.dataset.g); });
    async function play(g) {
      pick.querySelectorAll('button').forEach(b => { b.disabled = true; b.setAttribute('aria-pressed', b.dataset.g === g); }); small.hidden = true; say.hidden = false; say.textContent = 'Watch the demo.';
      const r = $(Q.control), n = r.tagName === 'SELECT' ? 1 : 40;
      for (let k = 1; k <= n; k++) { const q = k / n, s = q * q * (3 - 2 * q); setCtl(Q.control, n === 1 ? Q.to : +Q.from + (Q.to - Q.from) * s); await new Promise(z => setTimeout(z, 40)); if (me !== run) return; }
      setCtl(Q.control, Q.to); if (cfg.run && Q.run !== false) press(cfg.run);
      const b = await waitFor(() => Q && exact(Q.read), 15000); if (me !== run) return; if (Q.run) await new Promise(z => setTimeout(z, 500));
      const got = !a || !b || Math.abs(b.n - a.n) <= Math.max(0.01 * Math.abs(a.n), 0.51 * 10 ** (a.p - a.dec)) ? 'same' : b.n > a.n ? 'up' : 'down', U = v => show(v, v.n) + join(v.unit);
      say.innerHTML = `<b>You said:</b> ${WORDS[g].replace('It ', 'it ')}.<br><b>The demo:</b> ${got === 'same' ? 'it stays the same, ' + U(b) : `it goes ${got}, from ${U(a)} to ${U(b)}`}.`;
      ui.card.classList.toggle('hit', g === got); ui.card.classList.toggle('miss', g !== got); end.hidden = false;
      end.querySelector('[data-a=next]').onclick = () => ask(qi + 1); end.querySelector('[data-a=try]').onclick = close;
    }
    ui.card.classList.remove('hit', 'miss');
  }

  /* Close, on a question: the box goes back to Off, and the page to how the student left it */
  const close = () => { setMode('off'); const b = ui.seg && ui.seg.querySelector('[data-m=predict]'); if (b) b.focus({ preventScroll: true }); };
  /* predict.js hands over the first question of the page: { same, enter, fresh, ask, leave }. A page without Predict first, or without this box, gets it here */
  function setFirst(o) {
    if (!box) setup({ predict: [] }); if (!cfg) return;
    if (!cfg.predict) {
      cfg.predict = []; const b = document.createElement('button'); b.type = 'button'; b.dataset.m = 'predict'; b.textContent = 'Predict first'; b.setAttribute('aria-pressed', 'false'); b.onclick = () => setMode('predict');
      if (!ui.seg) { ui.seg = document.createElement('div'); ui.seg.className = 'seg'; ui.seg.setAttribute('role', 'group'); ui.seg.setAttribute('aria-label', 'Investigation'); ui.seg.innerHTML = '<button type="button" data-m="off" aria-pressed="true">Off</button>'; ui.seg.firstChild.onclick = () => setMode('off'); ui.card.before(ui.seg); }
      ui.seg.firstElementChild.after(b); box.querySelector('summary small').insertAdjacentHTML('afterbegin', '<span class="nb">Predict first ·</span> ');
    }
    first = o; const old = cfg.predict, twice = q => o.same.some(s => { const m = /^(\S+) (.*?)(?: @([\d.]+))?$/.exec(s); return q.control === m[1] && q.read.startsWith(m[2]) && (m[3] === undefined || +q.from === +m[3]); });
    cfg.predict = old.filter(q => !twice(q)); if (old.base) cfg.predict.base = old.base;
  }

  /* ---------- mystery ---------- */
  function newMystery() {
    const m = cfg.mystery, e = $(m.control); unhide(); M = { out: false };
    if (e.tagName === 'SELECT') { const o = [...e.options].map(q => q.value).filter(v => !(m.not || []).includes(v)); M.v = o[Math.floor(Math.random() * o.length)]; }
    else { const s = +e.step || 1, lo = m.min ?? +e.min + 0.1 * (e.max - e.min), hi = m.max ?? +e.max - 0.1 * (e.max - e.min); M.v = +(Math.round((lo + Math.random() * (hi - lo)) / s) * s).toFixed(6); }
    for (const k in m.base || {}) setCtl(k, m.base[k]); setCtl(m.control, M.v); for (const k in m.also || {}) setCtl(k, m.also[k](+M.v)); reroll();
    (m.lock || []).forEach(id => { const c = $(id); if (c) (c.closest('.ctl') || c).classList.add('lab-gone'); });
    [m.control, ...Object.keys(m.also || {})].forEach(id => { const c = $(id).closest('.ctl') || $(id), n = document.createElement('p'); n.className = 'lab-hidden'; n.innerHTML = `<span>${c.querySelector && c.querySelector('label') ? [...c.querySelector('label').childNodes].filter(z => z.nodeName !== 'OUTPUT').map(z => z.outerHTML || z.textContent).join('') : m.name}</span> <b>hidden</b>`; c.classList.add('lab-gone'); c.after(n); });
    const opts = e.tagName === 'SELECT' ? [...e.options].filter(q => !(m.not || []).includes(q.value)) : null;
    ui.card.classList.remove('hit', 'miss');
    ui.card.innerHTML = `<p class="lab-q"><b>Find ${m.name}.</b> ${m.how || 'Change the other controls and use the readings to work it out.'}</p>
      <form class="lab-ans">${opts ? `<select aria-label="Your answer">${opts.map(o => `<option value="${o.value}">${o.dataset.name || o.textContent.replace(/\s*[(·].*$/, '')}</option>`).join('')}</select>` : `<input type="text" inputmode="decimal" autocomplete="off" aria-label="Your answer"><span>${m.unit || ''}</span>`}<button class="btn acc">Check</button></form>
      <p class="lab-say" aria-live="polite" hidden></p><div class="row"><button class="btn" data-a="show">Show the value</button><button class="btn" data-a="new">New mystery</button></div>`;
    const say = ui.card.querySelector('.lab-say'), tell = (t, c) => { say.hidden = false; say.innerHTML = t; ui.card.classList.toggle('hit', c === 'hit'); ui.card.classList.toggle('miss', c === 'miss'); };
    const val = () => opts ? opts.find(o => o.value === M.v).textContent : `${+M.v}${join(m.unit)}`;
    const open = () => { M.out = true; unhide(); };
    ui.card.querySelector('form').onsubmit = ev => {
      ev.preventDefault(); const f = ev.target.elements[0].value.trim().replace(',', '.'), no = t => { tell(t); if (window.Nope) Nope.no(ev.target.querySelector('button'), '', { mark: ev.target.elements[0] }); }; if (!f) return no('Type your answer first.');
      if (opts) { if (f === M.v) { tell(`<b>Yes.</b> It is ${val()}.`, 'hit'); open(); } else tell('<b>Not that one.</b> Take another reading and try again.', 'miss'); return; }
      const g = parseFloat(f), tol = real ? 0.1 : m.tol || 0.05; if (!isFinite(g)) return no('Type a number.');
      const off = Math.abs(g - M.v) / Math.abs(M.v);
      if (off <= tol) { tell(`<b>Yes.</b> The hidden value is ${val()}. Your answer is within ${Math.max(1, Math.ceil(off * 100))}%.`, 'hit'); open(); } else tell(`<b>Not within ${tol * 100}% yet.</b> Take another reading and try again.`, 'miss');
    };
    ui.card.querySelector('[data-a=show]').onclick = () => { tell(`The hidden value is ${val()}.`); open(); };
    ui.card.querySelector('[data-a=new]').onclick = newMystery;
  }
  const unhide = () => { document.querySelectorAll('.lab-hidden').forEach(e => e.remove()); document.querySelectorAll('.lab-gone').forEach(e => e.classList.remove('lab-gone')); };

  /* ---------- turning things on and off ---------- */
  function setMode(m) {
    run++; lock(false); if (mode === 'mystery') unhide(); const was = mode; if (first && m === 'predict' && was !== m) { wasReal = real; first.enter(); }
    mode = m; M = Q = null; if (first && was === 'predict' && m !== was) { first.leave(); if (wasReal) setReal(true); }
    ui.card.hidden = m === 'off'; ui.card.innerHTML = ''; ui.card.className = 'lab-card';
    if (ui.seg) ui.seg.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === m));
    if (ui.real) { if (m === 'predict' && real) setReal(false); ui.real.disabled = m === 'predict'; }
    if (m === 'predict') ask(0); if (m === 'mystery') newMystery();
  }
  function setReal(on) { real = on; ui.real.checked = on; ui.again.hidden = !on; reroll(); }

  /* ---------- the data table ---------- */
  const KEY = 'lab:' + location.pathname, keep = () => { try { sessionStorage.setItem(KEY, JSON.stringify(T.rows)); } catch (e) { /* private window */ } };
  /* what one row holds: every control that isn't hidden, then the readings on the screen */
  function columns() {
    const out = [], skip = cfg.table.skip || [];
    if (cfg.table.first) cfg.table.first.forEach(c => out.push({ id: c.name, html: c.name, name: flat(c.name), unit: c.unit || '', get: () => ({ t: String(c.get()) }) }));
    document.querySelectorAll('.sd .ctl input[type=range],.panel .ctl input[type=range],.panel select').forEach(e => {
      if (box.contains(e) || skip.includes(e.id)) return; const lab = document.querySelector(`label[for="${e.id}"]`), o = lab && lab.querySelector('output');
      const html = (cfg.table.names || {})[e.id] || (lab ? [...lab.childNodes].filter(n => n.nodeName !== 'OUTPUT').map(n => n.nodeName === 'SPAN' ? n.innerHTML : n.outerHTML || n.textContent).join('').trim() : e.getAttribute('aria-label') || e.id);
      const u = o && parse(o.textContent);
      out.push({ id: e.id, html, name: flat(html), unit: u ? u.unit : '', get: () => { if (!canShow(e.id)) return { t: '?' }; if (e.tagName === 'SELECT') return { t: plain(e.selectedOptions[0].textContent) }; const p = o && parse(o.textContent); return p ? { n: p.n, t: show(p, p.n) } : { n: +e.value, t: e.value }; } });
    });
    (cfg.table.read || []).forEach(k => {
      const dir = k.endsWith('+'), key = k.replace(/\+$/, ''), r = rows.find(q => q.label.startsWith(key)), nm = (cfg.table.names || {})[key] || (r ? r.html.replace(/ = .*$/, '') : key);
      const get = () => { const q = rows.find(z => z.label.startsWith(key)); if (!q || !canShow(q.label) || (real && cfg.real && !has(Object.keys(cfg.real), q.label))) return null; return q; };
      out.push({ id: key, html: nm, name: flat(nm), unit: r && r.num ? r.num.unit : (cfg.table.units || {})[key] || '', get: () => { const q = get(); if (!q) return { t: '' }; if (!q.num) return { t: plain(q.v) }; const n = real && q.shown !== undefined ? q.shown : q.num.n; return { n: +show(q.num, n).replace('−', '-').replace(/,/g, '').replace(/ × 10(.*)$/, (m, e) => 'e' + e.replace('⁻', '-').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g, c => SUP.indexOf(c))), t: show(q.num, n) }; } });
      if (dir) out.push({ id: key + ' dir', html: nm + ' direction', name: flat(nm) + ' direction', unit: '', get: () => { const q = get(); return { t: q && q.num ? q.num.dir : '' }; } });
    });
    return out;
  }
  function record() {
    const c = columns(), row = { label: ui.label.value.trim().slice(0, 24), cells: {} };
    c.forEach(k => { row.cells[k.id] = k.get(); }); T.rows.push(row);
    c.forEach(k => { const old = T.cols.find(q => q.id === k.id); if (!old) T.cols.push({ id: k.id, html: k.html, name: k.name, unit: k.unit }); else if (!old.unit) old.unit = k.unit; });
    ui.label.value = ''; if (real) reroll(); draw(true);
  }
  const used = () => T.cols.filter(c => T.rows.some(r => r.cells[c.id] && r.cells[c.id].t !== '' && r.cells[c.id].t !== '—'));
  function draw(down) {
    const any = T.rows.length > 0, lab = T.rows.some(r => r.label), c = used(); ui.tbl.hidden = !any; ui.count.textContent = any ? T.rows.length + (T.rows.length === 1 ? ' row' : ' rows') : 'No rows yet';
    ui.tbl.querySelector('thead').innerHTML = '<tr><th>Trial</th>' + (lab ? '<th class="l">Label</th>' : '') + c.map(k => `<th>${k.html}${k.unit ? ` <span class="nb">(${k.unit})</span>` : ''}</th>`).join('') + '<th><span class="lab-sr">Remove</span></th></tr>';
    const body = ui.tbl.querySelector('tbody'); body.textContent = '';
    T.rows.forEach((r, i) => { const tr = document.createElement('tr'), td = (t, tag = 'td') => { const e = document.createElement(tag); e.textContent = t; tr.append(e); return e; }; td(i + 1, 'th'); if (lab) td(r.label).className = 'l'; c.forEach(k => td((r.cells[k.id] || { t: '' }).t)); const b = document.createElement('button'); b.type = 'button'; b.textContent = '×'; b.setAttribute('aria-label', 'Remove row ' + (i + 1)); b.onclick = () => { T.rows.splice(i, 1); draw(); }; td('').append(b); body.append(tr); });
    const w = ui.tbl.querySelector('.lab-scroll'); if (down) w.scrollTop = w.scrollHeight; ui.clear.textContent = 'Clear table'; ui.done.textContent = ''; keep();
    try { sessionStorage.setItem(KEY + ':c', JSON.stringify(T.cols)); } catch (e) { /* private window */ }
  }
  /* one grid for both ways out; a label can't turn into a formula in a spreadsheet */
  const grid = () => { const lab = T.rows.some(r => r.label), c = used(), safe = t => /^[=+\-@\t]/.test(t) && !/^[+-]?\d+(\.\d+)?$/.test(t) ? "'" + t : t; return [['Trial', ...(lab ? ['Label'] : []), ...c.map(k => k.name + (k.unit ? ` (${k.unit})` : ''))], ...T.rows.map((r, i) => [i + 1, ...(lab ? [safe(r.label)] : []), ...c.map(k => { const v = r.cells[k.id]; return !v ? '' : v.n !== undefined ? (v.t.includes('×') ? v.n.toExponential() : v.t.replace('−', '-').replace(/,/g, '')) : v.t === '—' ? '' : safe(v.t); })])]; };
  const csv = () => '\ufeff' + grid().map(r => r.map(v => /[",\n\r]/.test(v) ? '"' + String(v).replace(/"/g, '""') + '"' : v).join(',')).join('\r\n') + '\r\n';
  const tsv = () => grid().map(r => r.map(v => String(v).replace(/[\t\n\r]/g, ' ')).join('\t')).join('\n');
  const told = t => { ui.done.textContent = t; };
  function save() { const a = document.createElement('a'), u = URL.createObjectURL(new Blob([csv()], { type: 'text/csv;charset=utf-8' })); a.href = u; a.download = (location.pathname.split('/').pop().replace(/\.html$/, '') || 'simulation') + '-data.csv'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); told('Saved to your downloads. Open it in Google Sheets or Excel.'); }
  async function copy() {
    const t = tsv(); let ok = false; try { await navigator.clipboard.writeText(t); ok = true; } catch (e) { const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0'; document.body.append(a); a.select(); try { ok = document.execCommand('copy'); } catch (z) { ok = false; } a.remove(); }
    told(ok ? 'Copied. Paste it into a spreadsheet.' : 'This browser blocked copying. Use Download instead.');
  }

  /* ---------- how it looks ---------- */
  const CSS = `
.lab{border:1px solid var(--line);border-radius:14px;background:var(--bg)}
.lab summary{list-style:none;cursor:pointer;display:grid;grid-template-columns:1fr auto;align-items:center;gap:0 10px;min-height:48px;padding:8px 14px;border-radius:14px}
.lab summary::-webkit-details-marker{display:none}
.lab summary b{font-size:16px;font-weight:750}.lab summary small{grid-column:1;font-size:13px;color:var(--mute);line-height:1.35}
.lab summary::after{content:"";grid-column:2;grid-row:1/span 2;width:9px;height:9px;border:solid var(--mute);border-width:0 2.5px 2.5px 0;transform:rotate(45deg) translate(-2px,-2px)}
.lab[open] summary::after{transform:rotate(-135deg)}
.lab summary:focus-visible{outline:3px solid var(--cy);outline-offset:2px}
.lab-in,.lab-card,.lab-data{grid-template-columns:minmax(0,1fr)}
.lab-in{display:grid;gap:12px;padding:4px 14px 14px}
.lab .seg{background:var(--card)}.lab .seg button[aria-pressed=true]{background:var(--acc);color:#0f1520;box-shadow:none}
.lab .btn{background:var(--card);min-height:44px;padding:0 14px;font-size:15px}.lab .btn.acc{background:var(--acc)}
.lab-card{background:var(--card);border:1px solid var(--line);border-left:5px solid var(--cy);border-radius:12px;padding:12px 14px;display:grid;gap:10px;font-size:15px;line-height:1.45}
.lab-card.hit{border-left-color:#1f9d57}.lab-card.miss{border-left-color:#e07b1a}
.lab-card[hidden],.lab [hidden]{display:none}
.panel .lab p{text-wrap:pretty}
.lab-pick{display:grid;gap:8px;grid-template-columns:repeat(auto-fit,minmax(118px,1fr))}
.lab-pick .btn{padding:4px 6px;font-size:14px;line-height:1.2}.lab-pick .btn[aria-pressed=true]{outline:3px solid var(--cy);opacity:1}
.lab-ans{display:flex;align-items:center;gap:8px;margin:0}.lab-ans input,.lab-name{min-height:44px;font-size:16px;padding:0 10px;border:1px solid var(--line);border-radius:10px;background:var(--card);width:100%}
.lab-ans input{background:var(--bg);max-width:150px}.lab-ans span{white-space:nowrap;font-weight:600}
.panel .lab-hidden{display:flex;justify-content:space-between;gap:10px;font-weight:600;font-size:15px;border:2px dashed var(--line);border-radius:10px;padding:9px 12px}.lab-hidden b{color:#c2560a;font-weight:700}
.lab-gone{display:none!important}
.lab-data{display:grid;gap:10px;border-top:1px solid var(--line);padding-top:12px}
.lab-data h3{margin:0;font-size:15px;font-weight:700;display:flex;justify-content:space-between;gap:10px}.lab-data h3 span{font-weight:600;color:var(--mute);font-size:14px}
.lab-rec{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px}
.lab-scroll{overflow:auto;max-height:264px;border:1px solid var(--line);border-radius:10px;background:var(--card);overscroll-behavior-x:contain}
.lab table{border-collapse:separate;border-spacing:0;font-size:14px;font-variant-numeric:tabular-nums;width:100%}
.lab th,.lab td{padding:7px 10px;border-bottom:1px solid var(--line);text-align:right;white-space:nowrap}
.lab td.l,.lab thead th.l{text-align:left}.lab thead th{position:sticky;top:0;z-index:1;background:var(--card);font-size:13px;line-height:1.25;font-weight:700;vertical-align:bottom;white-space:normal;min-width:74px}
.lab tbody tr:last-child>*{border-bottom:0}
.lab tbody th,.lab thead th:first-child{position:sticky;left:0;background:var(--card);min-width:0;font-weight:700;text-align:center;border-right:1px solid var(--line)}.lab thead th:first-child{z-index:2}
.lab td button{width:36px;height:36px;margin:-6px -4px;border:0;border-radius:8px;background:transparent;font-size:20px;line-height:1;cursor:pointer;color:var(--mute)}
.lab td button:hover{background:var(--bg);color:var(--ink)}.lab td button:focus-visible{outline:3px solid var(--cy)}
.lab-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
.lab-small{color:var(--mute);font-size:14px}
.lab-done{color:var(--mute);font-size:14px}.lab-done:empty{display:none}`;

  function setup(c) {
    /* pages drawn with kit.js pass their readings through Kit.tiles */
    if (typeof Kit !== 'undefined' && !Kit.tiles.lab) { const f = Kit.tiles; Kit.tiles = (el, arr, formula) => f(el, tiles(arr), formula); Kit.tiles.lab = true; }
    cfg = c; const panel = document.querySelector('.panel'), names = []; if (!panel) return;
    if (c.predict) names.push('Predict first'); if (c.mystery) names.push('Mystery'); if (c.real) names.push('Realistic measurements'); if (c.table) names.push('Data table'); if (!names.length) { cfg = null; return; }
    const st = document.createElement('style'); st.textContent = CSS; document.head.append(st);
    box = document.createElement('details'); box.className = 'lab';
    box.innerHTML = `<summary><b>Lab tools</b><small>${names.map((n, i) => `<span class="nb">${n}${i < names.length - 1 ? ' ·' : ''}</span>`).join(' ')}</small></summary><div class="lab-in">
      ${c.predict || c.mystery ? `<div class="seg" role="group" aria-label="Investigation"><button type="button" data-m="off" aria-pressed="true">Off</button>${c.predict ? '<button type="button" data-m="predict" aria-pressed="false">Predict first</button>' : ''}${c.mystery ? '<button type="button" data-m="mystery" aria-pressed="false">Mystery</button>' : ''}</div>` : ''}
      <div class="lab-card" hidden></div>
      ${c.real ? '<label class="sw">Realistic measurements <input type="checkbox" class="lab-real"></label><div class="lab-again" hidden><p class="note">Readings vary a little each time, as in a real lab. Repeat them and take an average.</p><div class="row" style="margin-top:8px"><button type="button" class="btn">Measure again</button></div></div>' : ''}
      ${c.table ? `<div class="lab-data"><h3>Data table <span class="lab-count"></span></h3><div class="lab-rec"><input class="lab-name" type="text" maxlength="24" autocomplete="off" placeholder="Label (optional)" aria-label="Label for this row, optional"><button type="button" class="btn acc" data-t="rec">Record</button></div>
        <div class="lab-tbl" hidden><div class="lab-scroll" tabindex="0" aria-label="Recorded data"><table><thead></thead><tbody></tbody></table></div><div class="row" style="margin-top:10px"><button type="button" class="btn" data-t="csv">Download CSV</button><button type="button" class="btn" data-t="copy">Copy</button><button type="button" class="btn" data-t="clear">Clear table</button></div></div><p class="lab-done" aria-live="polite"></p></div>` : ''}</div>`;
    panel.append(box); const q = s => box.querySelector(s);
    ui = { card: q('.lab-card'), seg: q('.seg'), real: q('.lab-real'), again: q('.lab-again'), label: q('.lab-name'), tbl: q('.lab-tbl'), count: q('.lab-count'), done: q('.lab-done'), clear: q('[data-t=clear]') };
    if (ui.seg) ui.seg.querySelectorAll('button').forEach(b => { b.onclick = () => setMode(b.dataset.m); });
    if (ui.real) { ui.real.onchange = () => setReal(ui.real.checked); ui.again.querySelector('button').onclick = reroll; }
    /* a new setting or a new run is a new measurement */
    panel.addEventListener('input', e => { if (!box.contains(e.target)) reroll(); }); if (c.run && $(c.run)) $(c.run).addEventListener('click', reroll);
    if (c.table) {
      T = { rows: [], cols: [] }; try { T.rows = JSON.parse(sessionStorage.getItem(KEY)) || []; T.cols = JSON.parse(sessionStorage.getItem(KEY + ':c')) || []; } catch (e) { /* nothing saved */ }
      q('[data-t=rec]').onclick = record; ui.label.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); record(); } }; q('[data-t=csv]').onclick = save; q('[data-t=copy]').onclick = copy;
      let sure = 0; ui.clear.onclick = () => { if (Date.now() - sure < 5000) { sure = 0; T.rows = []; T.cols = []; draw(); } else { sure = Date.now(); ui.clear.textContent = 'Press again to clear'; } }; draw();
    }
  }
  /* the text of the pressed button beside (or at) the button with this id */
  const picked = id => { const b = $(id), p = b && b.parentElement.querySelector('[aria-pressed=true]'); return p ? plain(p.innerHTML) : ''; };

  return { setup, tiles, picked, put, read, show: canShow, real: isReal, first: setFirst, get predicting() { return mode === 'predict'; }, _: { parse, csv, tsv, exact, get M() { return M; }, get T() { return T; } } };
})();
