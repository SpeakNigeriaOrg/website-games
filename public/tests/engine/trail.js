// A page opened as a step of a word trail (bundle/). It says, on the page itself, what this step is for; shows the words to find, if the step has any; notices when the
// step has been done; and gives the way back. It changes nothing about how the page plays, and does nothing at all without ?bundle= in the address.
// engine.js loads it for every page with the shared frame; a page without one has  <script type="module" src=".../engine/trail.js">  before its own script.
// What it listens to (sent by engine.js, or by a page of its own kind): 'trail:done', 'trail:met' { id, right, kind }, 'trail:heard'. It sends 'trail:start' when the card is closed on a page without a start button.
import { bundleOf, hrefOf } from '../bundle/bundles.js';
import * as progress from '../bundle/progress.js';
import { media } from './media.js';

const Q = new URLSearchParams(location.search), ROOT = new URL('..', import.meta.url).href, bundle = bundleOf(Q.get('bundle')), step = bundle?.steps.find((s) => s.id === Q.get('path'));
if (bundle && step) { if (Q.has('gaps')) begin(); else location.replace(hrefOf(bundle, step, new URL('..', import.meta.url).href)); }

function begin() {
  const home = `${ROOT}bundle/?b=${bundle.id}`, back = `${home}&done=${step.id}`, must = bundle.steps.filter((s) => !s.optional), n = must.indexOf(step) + 1, shell = document.querySelector('.home-btn'), start = document.querySelector('.start-overlay');
  const make = (tag, cls, text = '') => { const e = document.createElement(tag); e.className = cls; e.textContent = text; e.lang = 'en'; return e; };
  const css = make('link', ''); css.rel = 'stylesheet'; css.href = new URL('trail.css', import.meta.url).href; document.head.append(css); document.documentElement.classList.add('on-trail');
  progress.opened(bundle.id, step.id);

  // ---- what this step is for: under the start button, or on a card that closes
  const card = make('div', 'trail-card'), head = make('p', 'trail-head', step.optional ? step.kind : `Step ${n} of ${must.length} · ${step.kind}`); card.append(head, make('p', 'trail-todo', step.todo));
  if (start) start.append(card);
  else { const go = make('button', 'trail-ok', 'Start'); go.type = 'button'; go.onclick = () => { card.remove(); dispatchEvent(new CustomEvent('trail:start')); }; card.append(go); card.classList.add('alone'); document.body.append(card); }

  // ---- the way back. A page with the shared frame has its home button, which engine.js already points here
  const own = document.querySelector('header a[aria-label="All the games"]');
  if (own) { own.href = home; own.textContent = '← Trail'; own.classList.add('trail-own'); own.setAttribute('aria-label', 'Back to the trail'); }
  // a plain page gets a strip along its top, in the flow, so that nothing of the page is covered (its height is written here: a page that measures itself may do so before the style sheet is in)
  let top = null; if (!shell && !own) { top = make('div', 'trail-top'); top.style.height = '68px'; const a = make('a', 'trail-back', '← Trail'); a.href = home; a.setAttribute('aria-label', 'Back to the trail'); top.append(a); document.body.prepend(top); }

  // ---- words to find
  const found = new Set(); let tray = null;
  if (step.find) {
    tray = make('div', 'trail-find'); tray.setAttribute('role', 'img');
    for (const id of step.find) { const i = make('img', ''); i.src = media(bundle.art?.[id] ? `${ROOT}bundle/art/${bundle.art[id]}.webp` : `${ROOT}content/img/${id}.webp`); i.alt = ''; i.dataset.id = id; tray.append(i); }
    (top ?? document.body).append(tray); label();
  }
  function label() { tray.setAttribute('aria-label', `Words to find: ${found.size} of ${step.find.length} found`); }

  // ---- done
  /** The finale's way back, with a word on it. True when there is a finale. */
  const learned = () => { const p = make('p', 'trail-learned'); K?.into(p, step.learned); return p; }; let K = null;
  if (step.learned) import('../bundle/words.js').then((m) => m.load(bundle)).then((k) => { K = k; });
  const dress = () => { const f = document.querySelector('.finale .path-btn'); if (f && !f.classList.contains('trail-on')) { f.classList.add('trail-on'); f.append(make('span', '', 'Trail')); if (step.learned && K) f.closest('.finale-card').querySelector('.finale-btns').before(learned()); } return !!f; };
  let over = false;
  function done() {
    if (over) return; over = true; progress.done(bundle.id, step.id);
    // a page with a finale has the way back on it; anything else gets a bar that does not stop what is going on
    setTimeout(() => {
      if (dress()) return;
      if (top) { top.classList.add('over'); top.querySelector('.trail-back').href = back; const a = make('a', 'trail-go', 'Go on ➜'); a.href = back; top.append(a); return; } // a strip along the top: the way on joins it, and nothing of the page is covered
      if (!dispatchEvent(new CustomEvent('trail:over', { cancelable: true, detail: { back } }))) return; // the page has a place of its own for the way on
      const bar = make('div', `trail-bar${shell ? ' high' : ''}`), // a page without a finale has its words at the foot of the screen, and they are still being read: the bar keeps away from them
         a = make('a', 'trail-go', 'Back to the trail ➜'), stay = make('button', 'trail-stay', 'Stay here'); a.href = back; stay.type = 'button';
      stay.onclick = () => { bar.remove(); document.querySelector('.trail-back, .trail-own')?.setAttribute('href', back); }; bar.append(make('p', '', 'Go on when you are ready.'), a, stay); document.body.append(bar);
    }, step.find ? 2600 : 350); // the last word found is still being said
  }
  if (step.done === 'finished') addEventListener('trail:done', done);
  // a page that says nothing to a trail, but keeps what the learner has found: the step is done when its own store holds so many. All of it there from before: after a while
  if (step.done.kept) { const has = () => { try { return JSON.parse(localStorage.getItem(step.done.kept))?.[step.done.field]?.length ?? 0; } catch { return 0; } }, full = has() >= step.done.count, t0 = Date.now(), id = setInterval(() => { if (has() >= step.done.count && (!full || Date.now() - t0 > 40000)) { clearInterval(id); setTimeout(done, 15000); } }, 1000); }
  addEventListener('trail:met', ({ detail: { id, right, kind } }) => {
    if (kind !== 'shown' && !right && bundle.words.includes(id)) progress.missed(bundle.id, id);
    if (step.names && kind !== 'shown') import('../bundle/words.js').then((m) => m.load(bundle)).then((k) => { document.querySelector('.trail-name')?.remove(); const w = k.word(Object.keys(bundle.vocab).find((q) => bundle.vocab[q].kit === id) ?? id), n = make('div', 'trail-name'), b = make('b', '', w.text); b.lang = 'yo'; n.append(b, ` ${w.en}`); document.body.append(n); setTimeout(() => n.remove(), 1700); }); // written once it has been answered
    if (!step.find?.includes(id) || found.has(id)) return;
    found.add(id); tray.querySelector(`[data-id="${id}"]`).classList.add('got'); label(); if (step.done.found && found.size >= step.done.found) done();
  });
  // the address says which step this is, and no more than that. Opened again from there, it gets its settings back first (engine.js reads them as it starts)
  setTimeout(() => history.replaceState(null, '', `?bundle=${bundle.id}&path=${step.id}`), 4000);
  // every finale is new, the one after a second round too
  new MutationObserver(dress).observe(document.body, { childList: true });
  window.__trail = { bundle: bundle.id, step: step.id, home, back, found, get over() { return over; }, done };
}
