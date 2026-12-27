/* Circuit board shared by "Circuit builder" and "Connecting meters". Load it after kit.js.
   The board is a grid of dots, 6 across and 5 down unless a page asks for fewer rows. Each gap between two neighbouring dots holds one wire or one part.
   A part is { id, k, e, val, flip, open, n, own }:
     k    'bat' battery, 'bulb', 'res' resistor, 'sw' switch, 'wire', 'A' ammeter, 'V' voltmeter, 'O' ohmmeter
     e    its gap: 'h,col,row' runs right from that dot, 'v,col,row' runs down from it
     val  volts for a battery, ohms for a bulb or resistor
     flip battery turned around (its + end is the left or top end unless flipped)
     open switch open, or bulb unscrewed
     own  id of the meter this lead belongs to */
const Circuit = (() => {
  const { C, TAU, f, clamp, mix, txt, rr, disc, line, panel, FLOW, carrier, back, reduce, dpr } = Kit;
  const COLS = 6, R_BAT = 1e-4, R_VOLT = 1e7, BIG = 200, TINY = 1e-4;
  const NAME = { bat: 'Battery', bulb: 'Bulb', res: 'Resistor', sw: 'Switch', wire: 'Wire', A: 'Ammeter', V: 'Voltmeter', O: 'Ohmmeter' };
  const DEF = { bat: 12, bulb: 10, res: 10 }, METER = { A: C.GN, V: C.PU, O: C.OR };
  const isMeter = k => k in METER, key = (c, r) => c + ',' + r;
  const ends = e => { const [o, c, r] = e.split(','), a = [+c, +r]; return [a, o === 'h' ? [a[0] + 1, a[1]] : [a[0], a[1] + 1]]; };
  const mid = e => { const [a, b] = ends(e); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; };
  const between = (a, b) => a[1] === b[1] ? `h,${Math.min(a[0], b[0])},${a[1]}` : `v,${a[0]},${Math.min(a[1], b[1])}`;
  /* three significant digits, as in the coursebook's tables */
  const sig = v => { v = +Math.abs(v).toPrecision(3); if (v < 0.0005) return '0.00'; const d = clamp(2 - Math.floor(Math.log10(v) + 1e-9), 0, 3); return v.toFixed(d); };

  /* ---------- the solver: Kirchhoff's laws at every junction, solved together ---------- */
  function gauss(M, y) {
    const n = y.length;
    for (let i = 0; i < n; i++) {
      let p = i; for (let j = i + 1; j < n; j++) if (Math.abs(M[j][i]) > Math.abs(M[p][i])) p = j;
      if (p !== i) { [M[i], M[p]] = [M[p], M[i]]; [y[i], y[p]] = [y[p], y[i]]; }
      if (Math.abs(M[i][i]) < 1e-13) continue;
      for (let j = i + 1; j < n; j++) { const q = M[j][i] / M[i][i]; if (q) { for (let k = i; k < n; k++) M[j][k] -= q * M[i][k]; y[j] -= q * y[i]; } }
    }
    const v = Array(n).fill(0);
    for (let i = n - 1; i >= 0; i--) { let s = y[i]; for (let k = i + 1; k < n; k++) s -= M[i][k] * v[k]; v[i] = Math.abs(M[i][i]) < 1e-13 ? 0 : s / M[i][i]; }
    return v;
  }
  const finder = () => { const p = {}; const find = a => { if (p[a] === undefined) p[a] = a; while (p[a] !== a) a = p[a] = p[p[a]]; return a; }; return { find, join: (a, b) => { p[find(a)] = find(b); }, keys: () => Object.keys(p) }; };
  const wired = p => p.k === 'wire' || p.k === 'A' || p.k === 'sw' && !p.open;
  const ohms = p => p.k === 'V' ? R_VOLT : (p.k === 'bulb' || p.k === 'res') && !p.open ? p.val : p.k === 'bat' ? R_BAT : 0;
  /* node voltages of the merged network. inject: [node, node] puts 1 A in and out with the batteries' push removed */
  function network(parts, inject) {
    const net = finder(), comp = finder(), el = [];
    for (const p of parts) { const [a, b] = ends(p.e).map(q => key(...q)); net.find(a); net.find(b); if (wired(p)) net.join(a, b); }
    for (const p of parts) { const [a, b] = ends(p.e).map(q => net.find(key(...q))), R = ohms(p); comp.find(a); comp.find(b); if (R && a !== b) { comp.join(a, b); el.push({ p, a, b, R, E: p.k === 'bat' && !inject ? (p.flip ? -p.val : p.val) : 0 }); } }
    const nodes = comp.keys(), ref = {}, ix = {}; let n = 0;
    for (const q of nodes) { const c = comp.find(q); if (ref[c] === undefined) ref[c] = q; else ix[q] = n++; }
    const M = Array.from({ length: n }, () => Array(n).fill(0)), y = Array(n).fill(0), add = (q, I) => { if (q in ix) y[ix[q]] += I; };
    for (const { a, b, R, E } of el) { const g = 1 / R, i = ix[a], j = ix[b]; if (i !== undefined) M[i][i] += g; if (j !== undefined) M[j][j] += g; if (i !== undefined && j !== undefined) { M[i][j] -= g; M[j][i] -= g; } add(a, E * g); add(b, -E * g); }
    if (inject) { add(net.find(inject[0]), 1); add(net.find(inject[1]), -1); }
    const v = gauss(M, y), U = {}; for (const q of nodes) U[q] = q in ix ? v[ix[q]] : 0;
    return { net, comp, U, at: q => U[net.find(q)] ?? 0 };
  }
  function solve(parts, scale) {
    const N = network(parts), I = {}, V = {}, read = {}, live = {}, lo = {}, hi = {}; let short = false;
    for (const p of parts) if (p.k === 'bat') for (const q of ends(p.e)) live[N.comp.find(N.net.find(key(...q)))] = true;
    for (const q in N.U) { const c = N.comp.find(q); lo[c] = Math.min(lo[c] ?? Infinity, N.U[q]); hi[c] = Math.max(hi[c] ?? -Infinity, N.U[q]); }
    const inj = {}, group = {};
    for (const p of parts) {
      const [a, b] = ends(p.e).map(q => key(...q)); V[p.id] = N.at(a) - N.at(b);
      if (wired(p)) { (group[N.net.find(a)] ??= []).push([p, a, b]); continue; }
      const R = ohms(p), E = p.k === 'bat' ? (p.flip ? -p.val : p.val) : 0; I[p.id] = R ? (V[p.id] - E) / R : 0;
      inj[a] = (inj[a] || 0) - I[p.id]; inj[b] = (inj[b] || 0) + I[p.id];
      if (p.k === 'bat' && Math.abs(I[p.id]) > BIG) short = true;
    }
    /* how the current divides among plain wires: every piece of wire is alike */
    for (const g in group) {
      const ix = {}; let n = 0; for (const [, a, b] of group[g]) for (const q of [a, b]) if (!(q in ix)) ix[q] = n++;
      const M = Array.from({ length: n }, () => Array(n).fill(0)), y = Array(n).fill(0); for (const q in ix) y[ix[q]] = inj[q] || 0;
      for (const [, a, b] of group[g]) { const i = ix[a], j = ix[b]; M[i][i]++; M[j][j]++; M[i][j]--; M[j][i]--; }
      M.pop(); y.pop(); M.forEach(r => r.pop()); const v = gauss(M, y); v.push(0);
      for (const [p, a, b] of group[g]) I[p.id] = v[ix[a]] - v[ix[b]];
    }
    /* meters */
    for (const p of parts) {
      const [a, b] = ends(p.e).map(q => key(...q));
      if (p.k === 'A') read[p.id] = Math.abs(I[p.id]) > BIG ? 'OL' : sig(I[p.id]) + ' A';
      if (p.k === 'V') read[p.id] = sig(V[p.id]) + ' V';
      if (p.k === 'O') {
        const na = N.net.find(a), nb = N.net.find(b);
        if (N.comp.find(na) !== N.comp.find(nb)) read[p.id] = 'OL';
        else if (Math.abs(V[p.id]) > 0.005) read[p.id] = 'Error';
        else { const T = network(parts, [a, b]), R = na === nb ? 0 : Math.abs(T.at(a) - T.at(b)); read[p.id] = R > 1e6 ? 'OL' : sig(R) + ' Ω'; }
      }
    }
    /* energy per charge at a dot, 0 (low) to 1 (high); null where no battery is connected */
    const level = q => { const m = N.net.find(q), c = N.comp.find(m); return live[c] ? (hi[c] - lo[c] < 0.01 ? 0 : (N.U[m] - lo[c]) / Math.max(hi[c] - lo[c], scale || 0)) : null; };
    return { I, V, read, short, level, at: N.at };
  }
  /* is one part connected straight across another, leaving the first one out of the wiring? */
  function across(parts, p, q) {
    const net = finder(); for (const s of parts) if (s !== p && wired(s)) { const [a, b] = ends(s.e).map(z => key(...z)); net.join(a, b); }
    const g = s => ends(s.e).map(z => net.find(key(...z))), [a, b] = g(p), [c, d] = g(q); return a !== b && (a === c && b === d || a === d && b === c);
  }

  /* ---------- drawing ---------- */
  const NEUT = '#6d7a92';
  const hue = k => { if (k === null) return NEUT; const a = [47, 111, 237], b = [255, 214, 10], m = [150, 150, 170], p = k < 0.5 ? a.map((v, i) => mix(v, m[i], k * 2)) : m.map((v, i) => mix(v, b[i], k * 2 - 1)); return 'rgb(' + p.map(Math.round) + ')'; };
  /* half length of each part's body along its wire, and half width across it, at full size */
  const BODY = { bat: [6, 27], bulb: [28, 28], res: [31, 13], sw: [25, 9], A: [20, 20], V: [20, 20], O: [20, 20], wire: [0, 6] };
  /* draws a part centred on (px,py). st: { ca, cb end colours, P power, lev lever 0 to 1, open } */
  function symbol(x, p, px, py, ang, s, st = {}) {
    const [hu, hv] = BODY[p.k].map(v => v * s), ca = st.ca || NEUT, cb = st.cb || NEUT, dark = '#0c1526';
    x.save(); x.translate(px, py);
    if (p.k === 'bulb') {
      const g = Math.min(1, Math.sqrt((st.P || 0) / 24)), G = hu * (1.3 + 1.1 * g), k = hu * 0.62;
      if ((st.P || 0) > 0.01) { const gr = x.createRadialGradient(0, 0, hu * 0.7, 0, 0, G); gr.addColorStop(0, `rgba(255,224,110,${0.15 + 0.6 * g})`); gr.addColorStop(1, 'rgba(255,214,10,0)'); x.fillStyle = gr; x.beginPath(); x.arc(0, 0, G, 0, TAU); x.fill(); }
      disc(x, 0, 0, hu, dark, null);
      if (p.open) { x.save(); x.setLineDash([5, 5]); x.strokeStyle = '#8a9ab5'; x.lineWidth = 2; x.beginPath(); x.arc(0, 0, hu, 0, TAU); x.stroke(); x.restore(); txt(x, 'out', 0, 0, { a: 'center', s: s < 0.75 ? 12 : 14, w: 700, c: C.RD }); }
      else { disc(x, 0, 0, hu, `rgba(255,220,90,${0.06 + 0.9 * g})`, '#fff', 2.4); const c = g > 0.45 ? '#5a3a00' : '#ffd98a'; const th = 3.6 - 2.3 * Math.min(1, (p.val || 10) / 60); line(x, [[-k, -k], [k, k]], c, th); line(x, [[-k, k], [k, -k]], c, th); }
    } else if (isMeter(p.k)) {
      disc(x, 0, 0, hu, dark, METER[p.k], 2.6); txt(x, p.k === 'O' ? 'Ω' : p.k, 0, 0.5, { a: 'center', s: Math.round(20 * s + 1), w: 800, c: METER[p.k] });
    } else {
      x.rotate(ang);
      if (p.k === 'res') {
        const gr = x.createLinearGradient(-hu, 0, hu, 0); gr.addColorStop(0, ca); gr.addColorStop(1, cb); const pts = [[-hu, 0]]; for (let i = 0; i < 6; i++) pts.push([-hu + hu * 2 * (i + 0.5) / 6, (i % 2 ? hv : -hv) * (0.38 + 0.62 * Math.min(1, (p.val || 40) / 60))]); pts.push([hu, 0]);
        line(x, pts, '#0a101d', 9 * s + 3); line(x, pts, gr, 5 * s + 1);
      }
      if (p.k === 'bat') { const u = p.flip ? 1 : -1, q = hv * (0.5 + 0.5 * Math.min(1, (p.val || 9) / 12)); line(x, [[u * hu, -q], [u * hu, q]], '#fff', 3 + s); line(x, [[-u * hu, -q * 0.55], [-u * hu, q * 0.55]], '#fff', 4 + 3.5 * s); }
      if (p.k === 'sw') { const lev = st.lev ?? (p.open ? 1 : 0), L = hu * 2; disc(x, hu, 0, 4.5 * s + 1, '#0c1526', '#fff', 2); x.save(); x.translate(-hu, 0); x.rotate(-0.55 * lev); line(x, [[0, 0], [L * (1 - 0.06 * lev), 0]], '#0a101d', 8 * s + 2); line(x, [[0, 0], [L * (1 - 0.06 * lev), 0]], lev < 0.05 ? cb : '#fff', 5 * s + 1); x.restore(); disc(x, -hu, 0, 4.5 * s + 1, '#fff', '#0a101d', 1.5); }
      if (p.k === 'wire') { line(x, [[-34 * s, 0], [34 * s, 0]], '#0a101d', 14); line(x, [[-34 * s, 0], [34 * s, 0]], NEUT, 8); }
    }
    x.restore();
    if (p.k === 'bat') { const u = (p.flip ? 1 : -1) * (hu + 10 * s + 3), v = -hv * 0.72, c = Math.cos(ang), q = Math.sin(ang); txt(x, '+', px + u * c - v * q, py + u * q + v * c, { a: 'center', s: Math.round(14 + 4 * s), w: 700, c: C.YE }); }
  }

  const LEAD = { red: '#e23b4e', black: '#0b0f18', edge: '#b9c4d6' };
  function plug(x, px, py, ang, w, red) { x.save(); x.translate(px, py); x.rotate(ang); x.fillStyle = red ? LEAD.red : LEAD.black; x.strokeStyle = red ? '#fff' : LEAD.edge; x.lineWidth = 1.3; rr(x, -3.2, -w / 2, 6.4, w, 2); x.fill(); x.stroke(); x.restore(); }

  /* ---------- the board: layout, dragging and the picture ---------- */
  /* opts: canvas, tray() list of { k, id }, rows of dots, trayW width of the tray column, trayH height of the tray row on a phone,
     scale volts shown as the brightest yellow (without it, the circuit's own highest voltage is),
     tall [share of a phone's screen, least height] of the picture,
     spot(q) is told the size and height of the first tray symbol, face(x, box, col, nar) draws something in the tray, may(part) can this part be moved, auto(k) where a tapped part goes, leads: true, show() { names, flow }, changed() */
  function board(opts) {
    const cv = opts.canvas, stage = cv.parentElement, B = { parts: [], sel: null, sol: null, drag: null, flash: null };
    const ROWS = opts.rows || 5, EDGES = []; for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) { if (c < COLS - 1) EDGES.push(`h,${c},${r}`); if (r < ROWS - 1) EDGES.push(`v,${c},${r}`); }
    const vis = {}, pal = document.createElement('div'); let L = null, id = 1, past = [], future = [], phase = {}, note = null;
    stage.style.position = 'relative'; stage.append(pal); cv.tabIndex = 0;
    const st = document.createElement('style'); st.textContent = '.palb{position:absolute;background:transparent;border:0;padding:0;border-radius:12px;cursor:grab;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}.palb:focus-visible,.stage canvas:focus-visible{outline:3px solid var(--cy);outline-offset:-3px}'; document.head.append(st);
    const may = opts.may || (() => true), byId = i => B.parts.find(p => p.id === i), at = e => B.parts.find(p => p.e === e);
    const snap = () => JSON.stringify(B.parts), changed = () => { B.sol = solve(B.parts, opts.scale); phase = {}; if (B.sel && !byId(B.sel)) B.sel = null; opts.changed && opts.changed(); };
    const save = () => { past.push(snap()); if (past.length > 80) past.shift(); future = []; };
    const make = (k, e, o = {}) => { const p = { id: id++, k, e, ...o }; if (DEF[k] && p.val === undefined) p.val = DEF[k]; if (k === 'sw' && p.open === undefined) p.open = true; if (k !== 'wire') { const used = B.parts.filter(q => q.k === k).map(q => q.n); let n = 1; while (used.includes(n)) n++; p.n = n; } return p; };
    B.load = (list, keep) => { if (!keep) { past = []; future = []; } else save(); B.parts = []; for (const [k, e, o] of list) B.parts.push(make(k, e, o)); B.sel = null; B.drag = null; changed(); };
    const restore = s => { B.parts = JSON.parse(s); id = Math.max(id, ...B.parts.map(p => p.id + 1)); changed(); };
    B.undo = () => { if (past.length) { future.push(snap()); restore(past.pop()); } }; B.redo = () => { if (future.length) { past.push(snap()); restore(future.pop()); } };
    B.keep = () => { const s = snap(), p = past.slice(), f = future.slice(); return () => { past = p.slice(); future = f.slice(); B.sel = null; restore(s); }; }; /* for Predict first in Lab tools */
    B.canUndo = () => past.length > 0; B.canRedo = () => future.length > 0;
    B.edit = (i, fn, quiet) => { const p = byId(i); if (!p) return; if (!quiet) save(); fn(p); const ph = phase; changed(); phase = ph; };
    B.save = save; B.byId = byId;
    /* take a part off the board, with its leads; a wire it was cutting closes up again */
    function lift(p) { B.parts = B.parts.filter(q => q !== p && q.own !== p.id); if (p.under) B.parts.push(make('wire', p.e)); }
    B.remove = i => { const p = byId(i); if (!p) return; save(); if (p.own) { const m = byId(p.own); if (m) return lift(m), changed(); } lift(p); changed(); };
    B.clear = () => { if (!B.parts.length) return; save(); B.parts = []; changed(); };

    /* the leads a meter needs to reach a part beside the gap e; near: which side to look at first */
    function leads(k, e, near) {
      if (!opts.leads || !isMeter(k) || at(e)) return [];
      const [a, b] = ends(e), v = a[0] === b[0], used = q => B.parts.some(p => ends(p.e).some(z => z[0] === q[0] && z[1] === q[1])); if (used(a) && used(b)) return [];
      for (const d of near < 0 ? [-1, 1] : [1, -1]) {
        const a2 = v ? [a[0] + d, a[1]] : [a[0], a[1] + d], b2 = v ? [b[0] + d, b[1]] : [b[0], b[1] + d]; if (a2[0] < 0 || a2[1] < 0 || a2[0] >= COLS || a2[1] >= ROWS) continue;
        const t = at(between(a2, b2)); if (!t || t.k === 'wire' || isMeter(t.k)) continue;
        const need = [between(a, a2), between(b, b2)], q = need.map(at); if (q.some(p => p && p.k !== 'wire')) continue; return need.filter((_, i) => !q[i]);
      }
      return [];
    }
    /* put a part in a gap, on the empty board or in place of a wire */
    function drop(p, e, near) {
      const w = at(e), ld = leads(p.k, e, near); if (w) B.parts = B.parts.filter(q => q !== w); p.e = e; p.under = p.k !== 'wire' && !!w; B.parts.push(p);
      if (p.n === undefined && p.k !== 'wire') { const m = make(p.k, e); p.n = m.n; }
      for (const q of ld) B.parts.push(make('wire', q, { own: p.id }));
    }
    const free = (k, e) => { const p = at(e); return !p || k !== 'wire' && p.k === 'wire' && !p.own; };
    B.place = (k, e, o = {}, near = 1) => { save(); const p = make(k, e, o); drop(p, e, near); B.sel = p.id; changed(); return p; };
    /* a tap on the tray, or Enter: find a sensible place */
    B.auto = (k, o) => {
      const c = e => { const m = mid(e); return Math.hypot(m[0] - 2.5, m[1] - (ROWS - 1) / 2); }, list = EDGES.filter(e => free(k, e)).sort((a, b) => c(a) - c(b)), S = B.sol;
      let e = opts.auto && opts.auto(k), near = 1; if (e && !free(k, e)) e = null; const w = list.filter(q => at(q)), z = list.filter(q => !at(q));
      if (k === 'A') e = e || w.find(q => Math.abs(S.I[at(q).id]) > TINY) || w[0];
      if (k === 'V' || k === 'O') for (const q of z) for (const d of [1, -1]) if (!e) { const n = leads(k, q, d); if (n.length) { e = q; near = d; } }
      const lone = q => ends(q).every(n => !B.parts.some(p => ends(p.e).some(m => m[0] === n[0] && m[1] === n[1])));
      e = e || z.find(lone) || z[0] || w[0]; if (e) return B.place(k, e, o, near); note = { t: 0, s: 'The board is full. Remove something first.' }; if (window.Nope) Nope.no(null, note.s, { words: false });
    };

    /* Sizes. The board needs room for a thumb, so on a phone it is taller than the other pictures: phoneFit in site.js would shrink it.
       probe is the screen's height without the browser's bars, so the picture doesn't jump while the page scrolls. */
    const probe = document.createElement('div'); probe.style.cssText = 'position:fixed;top:0;left:-9px;width:1px;height:100vh;height:100svh;visibility:hidden;pointer-events:none'; document.body.append(probe);
    const sideways = matchMedia('(max-width:960px) and (max-height:500px) and (orientation:landscape)');
    function fit() {
      /* expanded or full screen (site.js): the board is drawn at its usual size and then made bigger, and the tray's buttons with it */
      const b = window.bigFit && bigFit(0.64, 1.3, opts.maxH || 510); pal.style.cssText = b ? `position:absolute;left:0;top:0;width:0;height:0;transform-origin:0 0;transform:scale(${1 / b.k})` : '';
      if (b) { const cw = stage.clientWidth, w = Math.round(cw * dpr), h = Math.round(b.h * dpr), W = cw * b.k, H = b.h * b.k; if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; cv.style.height = b.h + 'px'; } const x = cv.getContext('2d'); x.setTransform(dpr / b.k, 0, 0, dpr / b.k, 0, 0); x.clearRect(0, 0, W, H); return { x, W, H, nar: W < 599 }; }
      const W = stage.clientWidth, scr = probe.offsetHeight || innerHeight, [share, least] = opts.tall || [0.68, 384];
      const H = Math.round(sideways.matches ? Math.max(scr - 16, 270) : W < 600 ? clamp(scr * share, least, W * 1.3) : Math.min(W * 0.64, opts.maxH || 510));
      const w = Math.round(W * dpr), h = Math.round(H * dpr); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; cv.style.height = H + 'px'; }
      const x = cv.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, W, H); return { x, W, H, nar: W < 600 };
    }
    /* the tray is a column beside the board or a row under it, whichever leaves the bigger board */
    function layout(W, H, nar) {
      const items = opts.tray(), m = nar ? 8 : 14, top = nar ? 47 : 72, bot = nar ? 40 : 58, side = nar ? 24 : 52, tw = nar ? 152 : opts.trayW || 176, th = opts.trayH || 104;
      const size = b => Math.min((b.w - 2 * side) / (COLS - 1), (b.h - top - bot) / (ROWS - 1)), beside = { x: tw + m, y: 0, w: W - tw - m, h: H }, above = { x: 0, y: 0, w: W, h: H - th - m };
      const col = !nar || size(beside) > size(above), bd = col ? beside : above, tray = col ? { x: m, y: m, w: tw, h: H - 2 * m } : { x: m, y: H - th - m, w: W - 2 * m, h: th };
      const g = size(bd), gx = bd.x + (bd.w - g * (COLS - 1)) / 2, gy = bd.y + top + (bd.h - top - bot - g * (ROWS - 1)) / 2;
      const s = clamp(g / 100, 0.52, 1.05), pad = nar ? 6 : 8, inn = { x: tray.x + pad, y: tray.y + pad, w: tray.w - 2 * pad, h: tray.h - 2 * pad }, box = opts.slots ? opts.slots(tray, col) : inn, cols = opts.cols ? opts.cols(col) : col ? 2 : 4, rows = Math.ceil(items.length / cols), gap = nar ? 5 : 8;
      const cw = (box.w - gap * (cols - 1)) / cols, ch = (box.h - gap * (rows - 1)) / rows;
      const tiles = items.map((q, i) => ({ ...q, x: box.x + (i % cols) * (cw + gap), y: box.y + Math.floor(i / cols) * (ch + gap), w: cw, h: ch }));
      return { W, H, nar, col, tray, bd, g, gx, gy, s, tiles, X: c => gx + c * g, Y: r => gy + r * g };
    }
    let sigp = '';
    function buttons() {
      const s = JSON.stringify(L.tiles.map(t => [t.k, t.id, t.x | 0, t.y | 0, t.w | 0, t.h | 0])); if (s === sigp || B.drag) return; sigp = s; pal.textContent = '';
      L.tiles.forEach((t, i) => {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'palb'; b.setAttribute('aria-label', 'Add ' + NAME[t.k].toLowerCase() + (t.sub ? ' ' + t.sub : '')); b.style.cssText = `left:${t.x}px;top:${t.y}px;width:${t.w}px;height:${t.h}px`;
        b.addEventListener('pointerdown', e => { if (e.button || B.drag) return; e.preventDefault(); b.focus({ preventScroll: true }); try { b.setPointerCapture(e.pointerId); } catch (z) { } const q = pos(e); B.drag = { type: 'part', fresh: true, p: make(t.k, null, t.o), q, s: q, pid: e.pointerId, moved: false, touch: e.pointerType !== 'mouse' }; delete B.drag.p.n; });
        b.addEventListener('pointermove', move); b.addEventListener('pointerup', up); b.addEventListener('pointercancel', cancel);
        b.addEventListener('click', e => { if (e.detail === 0) B.auto(t.k, t.o); }); pal.append(b);
      });
    }

    const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * (L ? L.W / r.width : 1), (e.clientY - r.top) * (L ? L.H / r.height : 1)]; };
    /* on a touch screen a dragged part floats above the finger, and lands where it is drawn */
    const held = (e, d) => { const q = pos(e); return d.moved && d.touch && d.type === 'part' ? [q[0], q[1] - 26] : q; };
    const dotAt = q => { const c = clamp(Math.round((q[0] - L.gx) / L.g), 0, COLS - 1), r = clamp(Math.round((q[1] - L.gy) / L.g), 0, ROWS - 1); return [c, r, Math.hypot(q[0] - L.X(c), q[1] - L.Y(r))]; };
    function hit(q) {
      let best = null, bd = 1; for (const p of B.parts) if (p.k !== 'wire') { const m = mid(p.e), d = Math.hypot(q[0] - L.X(m[0]), q[1] - L.Y(m[1])) / Math.max(24, L.g * 0.34); if (d < bd) { bd = d; best = { p }; } }
      const [c, r, d] = dotAt(q); if (opts.wires !== false && d / Math.max(15, L.g * 0.26) < bd) { bd = d / Math.max(15, L.g * 0.26); best = { dot: [c, r] }; }
      if (!best) for (const p of B.parts) if (p.k === 'wire') { const m = mid(p.e), d2 = Math.hypot(q[0] - L.X(m[0]), q[1] - L.Y(m[1])); if (d2 < L.g * 0.4) { const [a, b] = ends(p.e), off = a[0] === b[0] ? Math.abs(q[0] - L.X(a[0])) : Math.abs(q[1] - L.Y(a[1])); if (off < 15) best = { p }; } }
      return best;
    }
    /* the gap a dragged part would land in */
    function target(d) {
      const q = d.q; if (!inBoard(q)) return null; let best = null, bd = L.g * 0.72;
      for (const e of EDGES) if (free(d.p.k, e)) { const m = mid(e), z = Math.hypot(q[0] - L.X(m[0]), q[1] - L.Y(m[1])); if (z < bd && (!opts.allow || opts.allow(d.p, e))) { bd = z; best = e; } }
      return best;
    }
    const inBoard = q => q[0] > L.bd.x && q[0] < L.bd.x + L.bd.w && q[1] > L.bd.y && q[1] < L.bd.y + L.bd.h;
    const side = (e, q) => { const m = mid(e), v = e[0] === 'v'; return v ? q[0] - L.X(m[0]) : q[1] - L.Y(m[1]); };
    function down(e) {
      B.keys = false;
      if (e.button || B.drag || !L) return; const q = pos(e), h = hit(q); if (!h) { if (B.sel) { B.sel = null; opts.changed && opts.changed(); } return; }
      const base = { q, s: q, pid: e.pointerId, moved: false, touch: e.pointerType !== 'mouse' };
      if (h.dot) B.drag = { ...base, type: 'wire', n: h.dot, trail: [], before: snap() };
      else if (may(h.p) || h.p.k === 'sw') B.drag = { ...base, type: 'part', p: h.p, before: snap(), hold: !may(h.p) }; else return;
      try { cv.setPointerCapture(e.pointerId); } catch (z) { }
    }
    function move(e) {
      const d = B.drag; if (!d) { if (L && e.pointerType === 'mouse') cv.style.cursor = hit(pos(e)) ? 'grab' : 'default'; return; } if (e.pointerId !== d.pid) return; d.q = held(e, d);
      if (!d.moved && Math.hypot(d.q[0] - d.s[0], d.q[1] - d.s[1]) > 7 && !d.hold) {
        d.moved = true; if (d.type === 'part' && !d.fresh) { if (d.p.own) d.p = byId(d.p.own) || d.p; d.home = d.p.e; d.under = d.p.under; lift(d.p); vis[d.p.id] = null; changed(); }
      }
      if (d.type === 'wire' && d.moved) {
        for (let i = 0; i < 12; i++) {
          const dx = (d.q[0] - L.X(d.n[0])) / L.g, dy = (d.q[1] - L.Y(d.n[1])) / L.g; if (Math.max(Math.abs(dx), Math.abs(dy)) < 0.62) break;
          const t = Math.abs(dx) > Math.abs(dy) ? [d.n[0] + Math.sign(dx), d.n[1]] : [d.n[0], d.n[1] + Math.sign(dy)]; if (t[0] < 0 || t[1] < 0 || t[0] >= COLS || t[1] >= ROWS) break;
          const g = between(d.n, t), last = d.trail[d.trail.length - 1];
          if (last && last.e === g) { d.trail.pop(); if (last.id) B.parts = B.parts.filter(p => p.id !== last.id); } else if (!at(g)) { const w = make('wire', g); B.parts.push(w); d.trail.push({ e: g, id: w.id }); } else d.trail.push({ e: g });
          d.n = t; changed();
        }
      }
    }
    function up(e) {
      const d = B.drag; if (!d || e.pointerId !== d.pid) return; d.q = held(e, d); B.drag = null;
      const log = s => { if (s !== snap()) { past.push(s); if (past.length > 80) past.shift(); future = []; } };
      if (d.type === 'wire') { if (d.moved) log(d.before); else if (B.sel) B.sel = null; changed(); return; }
      if (!d.moved) { if (d.fresh) { B.auto(d.p.k, d.p); return; } if (d.p.k === 'sw') { save(); d.p.open = !d.p.open; B.sel = opts.select === false ? null : d.p.id; } else B.sel = B.sel === d.p.id ? null : d.p.id; changed(); return; }
      const g = target(d); vis[d.p.id] = [d.q[0], d.q[1], 1];
      if (d.fresh) { if (g) { const p = d.p; save(); drop(p, g, side(g, d.q)); B.sel = p.id; } }
      else { if (g) { drop(d.p, g, side(g, d.q)); B.sel = d.p.id; } else if (inBoard(d.q)) restore(d.before); else if (B.sel === d.p.id) B.sel = null; log(d.before); }
      changed();
    }
    function cancel(e) { const d = B.drag; if (!d || e.pointerId !== d.pid) return; B.drag = null; if (d.before) restore(d.before); }
    cv.style.touchAction = 'manipulation';
    cv.addEventListener('pointerdown', down); cv.addEventListener('pointermove', move); cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', cancel);
    /* a swipe scrolls the page unless it started on a part, a wire or a dot */
    cv.addEventListener('touchstart', e => { if (B.drag && e.cancelable) e.preventDefault(); }, { passive: false });
    cv.addEventListener('keydown', e => {
      B.keys = true;
      const p = byId(B.sel), k = e.key;
      if ((e.ctrlKey || e.metaKey) && k.toLowerCase() === 'z') { e.shiftKey ? B.redo() : B.undo(); e.preventDefault(); return; } if (e.ctrlKey || e.metaKey || e.altKey) return;
      const list = B.parts.filter(q => may(q) || q.k === 'sw');
      if (k === 'Enter' && list.length) { B.sel = list[(list.findIndex(q => q.id === B.sel) + 1) % list.length].id; opts.changed && opts.changed(); e.preventDefault(); return; }
      if (!p) return;
      if (k === 'Escape') { B.sel = null; opts.changed && opts.changed(); }
      if (k === ' ') { if (p.k === 'sw') B.edit(p.id, q => { q.open = !q.open; }); e.preventDefault(); }
      if (!may(p)) return;
      if (k === 'Delete' || k === 'Backspace') { B.remove(p.id); e.preventDefault(); }
      const dir = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[k]; let g = null; const [o, c, r] = p.e.split(',');
      if (dir) { for (let i = 1; i < 6 && !g; i++) { const t = `${o},${+c + dir[0] * i},${+r + dir[1] * i}`; if (!EDGES.includes(t)) break; if (free(p.k, t)) g = t; } e.preventDefault(); }
      if (k.toLowerCase() === 'r') g = [`${o === 'h' ? 'v' : 'h'},${c},${r}`, `${o === 'h' ? 'v' : 'h'},${+c - (o === 'v')},${+r - (o === 'h')}`].find(t => EDGES.includes(t) && free(p.k, t));
      if (g) { save(); lift(p); drop(p, g, 1); changed(); }
    });

    /* ---------- one frame ---------- */
    B.draw = (dt, now) => {
      const { x, W, H, nar } = fit(); L = layout(W, H, nar); buttons(); if (!B.sol) changed();
      const { X, Y, g, s } = L, sol = B.sol, show = opts.show(), flow = FLOW[show.flow], d = B.drag; B.L = L;
      back(x, W, H, false);
      /* tray */
      const tf = nar ? 12 : 14, tc = t => Math.min(1.25, t.w / 92, (t.h - tf - 7) / 58) * (nar ? 0.8 : 0.9), ty = t => t.y + (t.h - tf - 6) / 2 + (nar ? 1 : 2);
      panel(x, L.tray.x, L.tray.y, L.tray.w, L.tray.h, null, 14); if (opts.spot && L.tiles[0]) opts.spot({ rad: BODY.A[0] * tc(L.tiles[0]), y: ty(L.tiles[0]) }); if (opts.face) opts.face(x, L.tray, L.col, nar);
      const bin = d && d.type === 'part' && d.moved && !d.fresh;
      for (const t of L.tiles) {
        const on = d && d.fresh && d.p.k === t.k; x.globalAlpha = bin ? 0.25 : 1; x.fillStyle = on ? 'rgba(34,184,240,.2)' : 'rgba(150,175,220,.09)'; rr(x, t.x, t.y, t.w, t.h, 11); x.fill();
        const fs = tf, cs = tc(t); symbol(x, { k: t.k, open: t.k === 'sw' }, t.x + t.w / 2, ty(t), 0, cs, { ca: C.YE, cb: C.BL }); t.sub ? Kit.sym(x, 'R', t.sub, t.x + t.w / 2, t.y + t.h - fs * 0.5 - 6, { a: 'center', s: fs + 1, vec: false }) : txt(x, NAME[t.k], t.x + t.w / 2, t.y + t.h - fs * 0.5 - 5, { a: 'center', s: fs, w: 700 }); x.globalAlpha = 1;
      }
      if (bin) { x.fillStyle = inBoard(d.q) ? 'rgba(255,90,106,.10)' : 'rgba(255,90,106,.28)'; rr(x, L.tray.x, L.tray.y, L.tray.w, L.tray.h, 14); x.fill(); x.save(); x.setLineDash([7, 6]); x.strokeStyle = C.RD; x.lineWidth = 2; x.stroke(); x.restore(); const far = L.col ? d.q[1] > L.tray.y + L.tray.h / 2 : d.q[0] > L.tray.x + L.tray.w / 2, cx = L.tray.x + L.tray.w * (L.col ? 0.5 : far ? 0.25 : 0.75), cy = L.tray.y + L.tray.h * (L.col ? (far ? 0.22 : 0.78) : 0.5); txt(x, 'Drop here', cx, cy - 11, { a: 'center', s: 16, w: 700 }); txt(x, 'to remove it', cx, cy + 11, { a: 'center', s: 16, w: 700 }); }

      /* dots of the board */
      const deg = {}; for (const p of B.parts) for (const q of ends(p.e)) deg[key(...q)] = (deg[key(...q)] || 0) + 1;
      for (let c = 0; c < COLS; c++) for (let r = 0; r < ROWS; r++) if (!deg[key(c, r)]) disc(x, X(c), Y(r), nar ? 2.4 : 3, 'rgba(165,188,230,.42)', null);

      /* wires, coloured by energy per charge */
      const wb = nar ? 6 : 8, runs = [], hot = p => Math.abs(sol.I[p.id] || 0) > BIG;
      for (const p of B.parts) {
        const [a, b] = ends(p.e), A = [X(a[0]), Y(a[1])], Z = [X(b[0]), Y(b[1])], hu = BODY[p.k][0] * s, u = [(Z[0] - A[0]) / g, (Z[1] - A[1]) / g], M = [(A[0] + Z[0]) / 2, (A[1] + Z[1]) / 2];
        const red = hot(p) ? C.RD : null, ca = red || hue(sol.level(key(...a))), cb = red || hue(sol.level(key(...b))); const o = { p, A, Z, u, M, hu, ca, cb, w: p.own ? wb - 3 : wb }; runs.push(o);
        const hc = hu + (p.k === 'bat' ? wb / 2 + 1 : 0); o.segs = p.k === 'wire' ? [[A, Z, ca]] : [[A, [M[0] - u[0] * hc, M[1] - u[1] * hc], ca], [[M[0] + u[0] * hc, M[1] + u[1] * hc], Z, cb]];
      }
      for (const o of runs) for (const [a, b] of o.segs) line(x, [a, b], '#0a101d', o.w + 6);
      if (sol.short) { x.save(); x.beginPath(); for (const o of runs) if (hot(o.p)) for (const [a, b] of o.segs) { x.moveTo(...a); x.lineTo(...b); } x.strokeStyle = `rgba(255,90,106,${reduce ? 0.3 : 0.24 + 0.14 * Math.sin(now * 7)})`; x.lineWidth = wb + 14; x.lineCap = 'round'; x.stroke(); x.restore(); }
      for (const o of runs) for (const [a, b, c] of o.segs) line(x, [a, b], c, o.w);
      /* a loose end is a small ring */
      for (const q in deg) if (deg[q] === 1) { const [c, r] = q.split(',').map(Number); disc(x, X(c), Y(r), wb * 0.75, '#0c1526', '#cdd8ea', 2); }

      /* moving charges: the same current gives the same step on every gap, so the stream stays even */
      const k = nar ? 2 : 3, sp = g / k, rc = nar ? 5.4 : 7;
      for (const o of runs) {
        const I = sol.I[o.p.id] || 0, run = Math.abs(I) > TINY;
        const v = Math.min(Math.abs(I) * (nar ? 26 : 38), nar ? 170 : 260); phase[o.p.id] = ((phase[o.p.id] ?? sp / 2) + v * dt) % sp;
        const fwd = (I >= 0 ? 1 : -1) * flow.dir, ang = Math.atan2(o.u[1], o.u[0]) + (fwd > 0 ? 0 : Math.PI);
        for (let i = 0; i < k; i++) { const m = phase[o.p.id] + i * sp, t = fwd > 0 ? m : g - m; if (o.p.k !== 'wire' && (!run || !['bulb', 'A', 'V', 'O'].includes(o.p.k)) && Math.abs(t - g / 2) < o.hu + rc * 0.9 + (isMeter(o.p.k) ? 7 : 0)) continue; carrier(x, show.flow, o.A[0] + o.u[0] * t, o.A[1] + o.u[1] * t, ang, rc); }
      }

      for (const q in deg) if (deg[q] > 2) { const [c, r] = q.split(',').map(Number); disc(x, X(c), Y(r), rc + 1.4, '#fff', '#0a101d', 2); }

      /* selected part, then the parts themselves */
      const block = [], sel = opts.select === false && !B.keys ? null : byId(B.sel);
      for (const o of runs) {
        const p = o.p, v = o.u[0] === 0, hv = BODY[p.k][1] * s, ang = v ? Math.PI / 2 : 0; block.push(v ? [o.A[0] - 6, o.A[1], 12, g] : [o.A[0], o.A[1] - 6, g, 12]);
        if (p === sel) { const w = p.k === 'wire' ? g * 0.3 : o.hu + 5, h = Math.max(hv, p.k === 'wire' ? wb / 2 + 3 : 8) + 5, a = v ? h : w, b = v ? w : h; x.strokeStyle = C.CY; x.lineWidth = 2.6; rr(x, o.M[0] - a, o.M[1] - b, a * 2, b * 2, p.k === 'bulb' || isMeter(p.k) ? 99 : 9); x.stroke(); }
        if (p.k === 'wire') continue;
        const P = Math.abs((sol.I[p.id] || 0) * (sol.V[p.id] || 0)); let e = vis[p.id]; if (e === undefined) e = vis[p.id] = [o.M[0], o.M[1], 1]; if (!e) e = vis[p.id] = [o.M[0], o.M[1], 1];
        const z = dt ? 1 - Math.exp(-dt * 18) : 1; e[0] = mix(e[0], o.M[0], z); e[1] = mix(e[1], o.M[1], z); if (reduce || L.H !== B.lastH || L.W !== B.lastW) { e[0] = o.M[0]; e[1] = o.M[1]; }
        e[3] = p.k === 'sw' ? mix(e[3] ?? (p.open ? 1 : 0), p.open ? 1 : 0, reduce ? 1 : z) : 0; e[4] = mix(e[4] ?? P, P, reduce ? 1 : 1 - Math.exp(-dt * 10));
        symbol(x, p, e[0], e[1], ang, s, { ca: o.ca, cb: o.cb, P: e[4], lev: e[3] });
        if (isMeter(p.k)) { const q = p.k === 'V' ? sol.V[p.id] : p.k === 'A' ? sol.I[p.id] : 0, sd = q < 0 ? 1 : -1; plug(x, e[0] + o.u[0] * (o.hu + 4) * sd, e[1] + o.u[1] * (o.hu + 4) * sd, ang, wb + 7, true); plug(x, e[0] - o.u[0] * (o.hu + 4) * sd, e[1] - o.u[1] * (o.hu + 4) * sd, ang, wb + 7, false); }
        const ex = v ? hv : o.hu, ey = v ? o.hu : hv; block.push([o.M[0] - ex - 5, o.M[1] - ey - 5, ex * 2 + 10, ey * 2 + 10]); if (p.k === 'sw') block.push(v ? [o.M[0], o.M[1] - ey, o.hu * 1.1, ey * 2] : [o.M[0] - ex, o.M[1] - o.hu * 1.1, ex * 2, o.hu * 1.1]);
        if (p.k === 'bat') { const uu = (p.flip ? 1 : -1) * (o.hu + 10 * s + 3), vv = -hv * 0.72, c = Math.cos(ang), q = Math.sin(ang); block.push([o.M[0] + uu * c - vv * q - 6, o.M[1] + uu * q + vv * c - 7, 12, 14]); }
      }
      B.lastH = L.H; B.lastW = L.W;

      /* labels go beside their part, wherever nothing is in the way */
      const box = [L.bd.x + 3, L.bd.y + (nar ? 27 : 40), L.bd.x + L.bd.w - 4, L.bd.y + L.bd.h - (nar ? 25 : 30)], over = (a, b) => a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3]; B.missing = [];
      const order = runs.filter(o => o.p.k !== 'wire' && o.p.k !== 'sw').sort((a, b) => isMeter(b.p.k) - isMeter(a.p.k));
      for (const o of order) {
        const p = o.p, v = o.u[0] === 0, hv = BODY[p.k][1] * s, m = isMeter(p.k), val = m ? sol.read[p.id] : (p.k === 'bat' ? f(p.val, p.val % 1 ? 1 : 0) + ' V' : f(p.val, p.val % 1 ? 1 : 0) + ' Ω'), nm = p.k === 'bat' || m ? null : p.k === 'res' ? { num: p.n } : NAME[p.k] + ' ' + p.n;
        const fs = nar ? 12.5 : 15, c = m ? METER[p.k] : C.TX, big = [m ? fs + 1 : fs, 800], forms = []; if (nm && (show.names || !nar)) forms.push([nm, val]); forms.push([val]); if (/ /.test(val)) forms.push(val.split(' '));
        let done = false;
        for (const t of forms) {
          const w = Math.max(...t.map(q => q.num ? 20 : Kit.width(x, q, ...big))), lh = fs + 3, h = t.length * lh, hu = o.hu, spots = [];
          if (v) for (const dy of [0, -hu * 0.8, hu * 0.8]) spots.push([o.M[0] + hv + 11, o.M[1] - h / 2 + dy, 'left'], [o.M[0] - hv - 11 - w, o.M[1] - h / 2 + dy, 'right']);
          else for (const dx of [0, -g * 0.16, g * 0.16]) spots.push([o.M[0] - w / 2 + dx, o.M[1] + hv + 7, 'center'], [o.M[0] - w / 2 + dx, o.M[1] - hv - 7 - h, 'center']);
          if (!v) for (const y of [o.M[1] - h - 2, o.M[1] + 4]) spots.push([o.M[0] + g / 2 + 9, y, 'left'], [o.M[0] - g / 2 - 9 - w, y, 'right']);
          const q = spots.find(z => z[0] > box[0] && z[0] + w < box[2] && z[1] > box[1] && z[1] + h < box[3] && !block.some(b => over([z[0] - 1, z[1], w + 2, h], b)));
          if (q) { t.forEach((r, i) => { const lx = q[2] === 'left' ? q[0] : q[2] === 'right' ? q[0] + w : q[0] + w / 2, ly = q[1] + lh * (i + 0.5), z = { a: q[2], s: big[0], w: big[1], c }; if (r.num) Kit.sym(x, 'R', String(r.num), lx, ly - 1, { ...z, vec: false }); else txt(x, r, lx, ly, z); }); block.push([q[0] - 12, q[1] - 2, w + 24, h + 4]); done = true; break; }
        }
        if (!done) B.missing.push(p.id);
      }

      /* what is being dragged, and where it will land */
      if (d && d.type === 'wire' && d.moved) { line(x, [[X(d.n[0]), Y(d.n[1])], d.q], 'rgba(205,216,234,.6)', 3, [6, 6]); disc(x, X(d.n[0]), Y(d.n[1]), wb, C.CY, '#fff', 2); }
      if (d && d.type === 'part' && d.moved) {
        const e = target(d); let ang = d.ang || 0;
        if (e) {
          const m = mid(e), v = e[0] === 'v', bw = BODY[d.p.k].map(q => Math.max(q * s, 9)), a = v ? bw[1] : bw[0], b = v ? bw[0] : bw[1]; for (const q of leads(d.p.k, e, side(e, d.q))) { const [i, j] = ends(q); line(x, [[X(i[0]), Y(i[1])], [X(j[0]), Y(j[1])]], C.CY, 3, [6, 5]); }
          const [i, j] = ends(e); line(x, [[X(i[0]), Y(i[1])], [X(j[0]), Y(j[1])]], C.CY, 3, [6, 5]); x.save(); x.strokeStyle = C.CY; x.lineWidth = 2; x.fillStyle = 'rgba(34,184,240,.16)'; rr(x, X(m[0]) - a - 6, Y(m[1]) - b - 6, a * 2 + 12, b * 2 + 12, 10); x.fill(); x.stroke(); x.restore(); ang = v ? Math.PI / 2 : 0;
        }
        d.ang = mix(d.ang || 0, ang, reduce ? 1 : 1 - Math.exp(-dt * 16)); x.globalAlpha = 0.95; symbol(x, d.p, d.q[0], d.q[1], d.ang, Math.max(s, 0.62) * 1.12, { ca: C.YE, cb: C.BL }); x.globalAlpha = 1;
      }

      /* energy key on top, or the warning in its place; what is moving below */
      const cx = L.bd.x + L.bd.w / 2, ky = nar ? 18 : 24; if (note && (note.t += dt) > 3) note = null;
      if (note || sol.short) txt(x, note ? note.s : nar ? 'Short circuit: a path skips the parts' : 'Short circuit: the current has a path that skips the parts', cx, ky, { a: 'center', s: nar ? 13.5 : 16, w: 700, c: note ? C.TX : C.RD });
      else { const kw = nar ? 90 : 130, kx = cx - kw / 2 - (nar ? 0 : 56), gr = x.createLinearGradient(kx, 0, kx + kw, 0); for (let i = 0; i <= 8; i++) gr.addColorStop(i / 8, hue(i / 8)); x.fillStyle = gr; rr(x, kx, ky - 4, kw, 8, 4); x.fill(); txt(x, 'low', kx - 8, ky, { a: 'right', s: 13, c: C.TM }); txt(x, nar ? 'high' : 'high energy per charge', kx + kw + 8, ky, { s: 13, c: C.TM }); }
      txt(x, flow.cap, cx, L.bd.y + L.bd.h - (nar ? 12 : 16), { a: 'center', s: nar ? 13 : 14.5, w: 700 });
      if (!B.parts.length && !d) { txt(x, 'Drag a part onto the board', cx, L.gy + g * 1.5 - 12, { a: 'center', s: nar ? 15 : 18, w: 700, c: C.TM }); txt(x, 'Drag from dot to dot to draw a wire', cx, L.gy + g * 1.5 + 14, { a: 'center', s: nar ? 14 : 16, c: C.TM }); }
    };
    return B;
  }
  return { board, solve, across, symbol, sig, ends, mid, isMeter, wired, NAME, METER, LEAD };
})();
