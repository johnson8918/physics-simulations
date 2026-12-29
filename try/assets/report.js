/* "Report a problem or share an idea": a small button at the foot of every page, and the box it opens.
   Reports go to a Google Form in the background. The form's owner gets them; nothing here says who that is.

   THE ONE PLACE TO FILL IN: paste the form's pre-filled link between the quotes. In that link the four questions
   are answered with the words kind, what, page and details, which is how this file knows which is which:
   https://docs.google.com/forms/d/e/.../viewform?usp=pp_url&entry.1=kind&entry.2=what&entry.3=page&entry.4=details
   Without a whole link here, nothing shows on the site. */
(() => {
  const LINK = 'https://docs.google.com/forms/d/e/1FAIpQLSdunv_p0B1kOlI1dAHjzeW4wWc6GDz0wa8C8RXkBNg39DB94g/viewform?usp=pp_url&entry.693931823=kind&entry.76394855=what&entry.709132475=page&entry.2065065627=details';

  const KINDS = ['Game-breaking error', 'Graphical error', 'Sound glitch', 'Problem with the controls', 'Wrong physics or numbers', 'Suggestion', 'Something else'];
  const MOST = 1000, WAIT = 60; /* letters in a report, and seconds between two reports */

  const form = (() => {
    try {
      const u = new URL(LINK), id = /^\/forms\/d\/e\/([\w-]+)\/viewform$/.exec(u.pathname), at = {};
      if (u.origin !== 'https://docs.google.com' || !id) return null;
      for (const [k, v] of u.searchParams) if (/^entry\.\d+$/.test(k)) at[v.trim().toLowerCase()] = k;
      return at.kind && at.what && at.page && at.details ? { to: u.origin + '/forms/d/e/' + id[1] + '/formResponse', at } : null;
    } catch (e) { return null; }
  })();
  if (!form || !window.HTMLDialogElement || !HTMLDialogElement.prototype.showModal) return;

  const css = document.createElement('style');
  css.textContent = `
.rb-b{display:inline-flex;align-items:center;gap:8px;min-height:44px;margin:0;padding:0 12px;border:0;border-radius:10px;background:none;color:inherit;font:600 15px/1.3 "Hanken Grotesk",system-ui,sans-serif;text-align:left;cursor:pointer}
.rb-b span{text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:4px}.rb-b:hover span{text-decoration-thickness:2px}
.rb-b svg{flex:none}
.rb-b:focus-visible{outline:3px solid #22b8f0;outline-offset:-3px}
footer .rb-b{margin-inline:-12px}
.sb-end:has(+.rb-end){padding-bottom:16px}
.rb-end{max-width:1280px;margin:0 auto;padding:0 20px 36px;color:var(--mute,#5a6475)}.rb-end .rb-b{margin-left:-12px}
@media(min-width:1000px){.rb-end{padding-left:max(20px,calc(46px - (100vw - 1280px)/2))}}
.rb{width:min(480px,calc(100vw - 24px));max-width:none;max-height:calc(100vh - 24px);max-height:calc(100dvh - 24px);margin:auto;padding:0;overflow-y:auto;overscroll-behavior:contain;border:1px solid var(--line,#dde2ea);border-radius:18px;background:var(--card,#fff);color:var(--ink,#0f1520);font:16px/1.45 "Hanken Grotesk",system-ui,sans-serif}
.rb::backdrop{background:rgba(5,8,16,.55)}
.rb form,.rb-ok{display:grid;gap:14px;margin:0;padding:18px 20px 20px}.rb [hidden]{display:none!important}
.rb-t{display:flex;align-items:flex-start;justify-content:space-between;gap:10px}
.rb h2{display:block;margin:0;padding-top:7px;font-size:21px;font-weight:800;line-height:1.2;letter-spacing:0;color:inherit;text-wrap:balance}
.rb-x{flex:none;display:grid;place-items:center;width:44px;height:44px;margin:-3px -9px 0 0;padding:0;border:0;border-radius:12px;background:none;color:inherit;cursor:pointer}
.rb-x:hover{background:var(--bg,#f3f5f8)}
.rb label{display:grid;gap:6px;font-weight:700;font-size:15px}
.rb :is(select,textarea){display:block;width:100%;margin:0;border:1.5px solid var(--mute,#5a6475);border-radius:10px;background:var(--card,#fff);color:inherit;font:500 16px/1.4 "Hanken Grotesk",system-ui,sans-serif}
.rb select{height:46px;padding:0 10px}.rb textarea{height:118px;min-height:80px;padding:10px 12px;resize:vertical}
.rb textarea::placeholder{color:var(--mute,#5a6475);opacity:1}
.rb :is(select,textarea,button):focus-visible{outline:3px solid #22b8f0;outline-offset:1px}
.rb p{margin:0;font-size:14.5px;color:var(--mute,#5a6475);text-wrap:pretty}
.rb .rb-s{color:inherit;font-weight:700;font-size:15px}.rb .rb-s:empty{display:none}
.rb-g{min-height:48px;padding:0 24px;border:0;border-radius:12px;background:#ffd60a;color:#0f1520;font:800 16px/1.2 "Hanken Grotesk",system-ui,sans-serif;cursor:pointer}
.rb-g:hover{background:#ffe14d}.rb-g[aria-disabled=true]{opacity:.55;cursor:default}
.rb-h{position:absolute;left:-9999px;top:0;width:1px;height:1px;overflow:hidden}
@media(max-width:480px){.rb form,.rb-ok{padding:14px 16px 16px;gap:12px}}
@media print{.rb,.rb-b{display:none!important}}`;
  document.head.append(css);

  const cross = '<svg width="16" height="16" viewBox="0 0 14 14" aria-hidden="true"><path d="M2 2l10 10M12 2L2 12" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';
  const box = document.createElement('dialog');
  box.className = 'rb';
  box.setAttribute('aria-labelledby', 'rb-t');
  box.innerHTML = `<form novalidate>
<div class="rb-t"><h2 id="rb-t">Report a problem or share an idea</h2><button type="button" class="rb-x" aria-label="Close">${cross}</button></div>
<label>What kind is it?<select name="rb-kind" required><option value="">Choose one</option>${KINDS.map(k => `<option>${k}</option>`).join('')}</select></label>
<label><span class="rb-w">What happened?</span><textarea name="rb-what" required maxlength="${MOST}" placeholder="What did you do, and what did you see?"></textarea></label>
<p class="rb-n" hidden></p>
<div class="rb-h" aria-hidden="true"><input type="text" name="rb-more" tabindex="-1" autocomplete="off" aria-label="Leave this empty"></div>
<p>Please leave out your name and anything personal.</p>
<p>Sent along: this page, its tab and course, your screen size, your kind of browser and the date. It goes to Mr.&nbsp;Li through Google Forms.</p>
<p class="rb-s" role="status"></p>
<button type="submit" class="rb-g">Send</button>
</form>
<div class="rb-ok" hidden><div class="rb-t"><h2 tabindex="-1">Thank you!</h2></div><p>Your report is on its way to Mr.&nbsp;Li.</p><button type="button" class="rb-g">Close</button></div>`;
  const q = s => box.querySelector(s), f = q('form'), ok = q('.rb-ok'), kind = q('select'), what = q('textarea'), trap = q('input'), says = q('.rb-s'), go = f.querySelector('.rb-g'), left = q('.rb-n');
  const say = t => { says.textContent = t; };

  /* the pages listen for keys too: typing in the box must not steer a game */
  for (const k of ['keydown', 'keyup', 'keypress']) box.addEventListener(k, e => e.stopPropagation());

  const text = s => { const e = document.querySelector(s); return e ? e.textContent.trim().replace(/\s+/g, ' ') : ''; };
  const browser = () => {
    const a = navigator.userAgent;
    return /Edg/.test(a) ? 'Edge' : /OPR\//.test(a) ? 'Opera' : /SamsungBrowser/.test(a) ? 'Samsung Internet' : /Firefox|FxiOS/.test(a) ? 'Firefox' : /Chrome|CriOS/.test(a) ? 'Chrome' : /Safari/.test(a) ? 'Safari' : 'Other browser';
  };
  const where = () => {
    const file = location.pathname.split('/').slice(-2).join('/').replace(/\.html$/, ''), sim = /^sph\w+\//i.test(file);
    const course = text('.cs [aria-current],.cs [aria-pressed=true]');
    return sim ? [text('.panel h1') || document.title, course, text('.gt [aria-pressed=true]') || 'Simulation', file].filter(Boolean).join(' | ') : ['Front page', course].filter(Boolean).join(' | ');
  };
  const about = () => `Screen ${innerWidth} by ${innerHeight} | ${browser()} | ${new Date().toLocaleString('en-CA', { dateStyle: 'medium', timeStyle: 'short' })}`;

  let last = 0, busy = false;
  try { last = +sessionStorage.getItem('rb') || 0; } catch (e) {}
  const count = () => { const n = MOST - what.value.length; left.hidden = n > 200; left.textContent = n === 1 ? '1 letter left' : n + ' letters left'; };
  what.oninput = () => { count(); say(''); };
  kind.onchange = () => { const idea = kind.value === 'Suggestion'; q('.rb-w').textContent = idea ? 'What is your idea?' : 'What happened?'; what.placeholder = idea ? 'What would you add or change?' : 'What did you do, and what did you see?'; say(''); };

  f.onsubmit = async e => {
    e.preventDefault();
    if (busy) return;
    if (!kind.value) { say('Choose what kind it is first.'); kind.focus(); return; }
    if (!what.value.trim()) { say('Write a few words about it first.'); what.focus(); return; }
    const rest = Math.ceil(WAIT - (Date.now() - last) / 1000);
    if (rest > 0 && rest <= WAIT) return say(`You just sent one. You can send this in ${rest} ${rest === 1 ? 'second' : 'seconds'}.`);
    if (navigator.onLine === false) return say('You are offline, so it was not sent. Your words stay here. Try again once you are back online.');
    busy = true; go.setAttribute('aria-disabled', 'true'); say('Sending…');
    const stop = new AbortController(), clock = setTimeout(() => stop.abort(), 20000);
    let bad = '';
    /* a filled trap is a robot: it is thanked, and nothing is sent */
    if (!trap.value) try {
      const { at, to } = form;
      /* Google's answer can't be read from another site. No error here means that Google was reached, not more */
      await fetch(to, { method: 'POST', mode: 'no-cors', credentials: 'omit', referrerPolicy: 'no-referrer', signal: stop.signal,
        body: new URLSearchParams({ [at.kind]: kind.value, [at.what]: what.value.trim().slice(0, MOST), [at.page]: where(), [at.details]: about() }) });
    } catch (err) {
      bad = stop.signal.aborted ? 'There was no answer, so it may not have been sent. Your words stay here. Try again in a moment.' : 'It could not be sent. Your words stay here. Check the internet connection and try again.';
    }
    clearTimeout(clock); busy = false; go.removeAttribute('aria-disabled');
    if (bad) return say(bad);
    last = Date.now(); try { sessionStorage.setItem('rb', last); } catch (err) {}
    f.reset(); kind.onchange(); count(); say('');
    f.hidden = true; ok.hidden = false; box.setAttribute('aria-label', 'Thank you!'); if (box.open) ok.querySelector('h2').focus();
  };

  const b = document.createElement('button');
  b.type = 'button'; b.className = 'rb-b'; b.setAttribute('aria-haspopup', 'dialog');
  b.innerHTML = '<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="M2 3h14v9.5H8L4.5 16v-3.5H2z"/><path d="M9 5.5v2.5M9 10.2v.01"/></svg><span>Report a problem or share an idea</span>';
  b.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') e.stopPropagation(); };
  b.onclick = () => { if (!busy) { f.hidden = false; ok.hidden = true; box.removeAttribute('aria-label'); say(''); } box.showModal(); kind.focus(); };
  q('.rb-x').onclick = () => box.close();
  ok.querySelector('.rb-g').onclick = () => box.close();
  addEventListener('pagehide', () => box.open && box.close());

  const put = () => {
    const foot = document.querySelector('footer .wrap');
    if (foot) foot.append(b); /* the front page */
    else { const p = document.createElement('div'); p.className = 'rb-end'; p.append(b); document.body.append(p); }
    document.body.append(box);
  };
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', put); else put();
})();
