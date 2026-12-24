// packs/ is the list of packs; packs/?p=<id> is one pack's sheet. Everything shown comes from data/, which tools/packsheets/build.mjs
// writes from the kit and the curriculum: no Yorùbá is written here. A word is touched to hear it; one without a passing recording is
// plain text, not a button.
import { media } from '../engine/media.js';
const KIT = '../content/', main = document.querySelector('main'), id = new URLSearchParams(location.search).get('p');
const el = (tag, props = {}, ...kids) => { const { lang, ...rest } = props, e = Object.assign(document.createElement(tag), rest); if (lang) e.lang = lang; e.append(...kids.filter((k) => k !== null && k !== undefined)); return e; };
const yo = (text, tag = 'span') => el(tag, { lang: 'yo', textContent: text });
const get = async (f) => { const r = await fetch(`data/${f}.json`); if (!r.ok) throw new Error(`${f}: ${r.status}`); return r.json(); };

const voice = new Audio(); let lit = null;
const quiet = () => { lit?.classList.remove('on'); lit = null; };
voice.addEventListener('ended', quiet); voice.addEventListener('error', quiet);
/** A button that says its recording, or a plain box when there is none. */
function says(audio, className, ...kids) {
  if (!audio) return el('div', { className }, ...kids);
  const b = el('button', { type: 'button', className: className + ' says' }, ...kids);
  b.addEventListener('click', () => { quiet(); lit = b; b.classList.add('on'); voice.src = media(KIT + audio); voice.play().catch((e) => { if (e.name !== 'AbortError') quiet(); }); });
  return b;
}
const pic = (w, lazy) => el('img', { src: media(KIT + w.img), alt: '', width: 512, height: 512, ...(lazy ? { loading: 'lazy' } : {}) });

function sheet(p) {
  document.title = `${p.en}: word sheet`;
  const word = (w) => el('li', {}, says(w.audio, 'word', w.img ? pic(w) : null, yo(w.yo, 'b'), el('span', { className: 'en', textContent: w.en }), w.tune ? el('span', { className: 'tune', textContent: w.tune }) : null));
  const drawn = p.words.filter((w) => w.img), bare = p.words.filter((w) => !w.img), byId = Object.fromEntries(p.words.map((w) => [w.id, w]));
  main.className = 'sheet';
  main.append(el('header', {}, el('h1', { textContent: p.en }), el('p', { textContent: `Use these to ${p.canDo}.` }), el('p', { className: 'screen' }, 'Touch a word or a sentence to hear it. ', printer())));
  if (drawn.length) main.append(el('ul', { className: `words n${drawn.length}` }, ...drawn.map(word)));
  if (bare.length) main.append(el('ul', { className: 'words bare' }, ...bare.map(word)));
  const lower = el('div', { className: 'lower' }); main.append(lower);
  if (p.sentences.length) lower.append(el('section', { className: 'sentences' }, el('h2', { textContent: 'In a sentence' }), el('ul', {}, ...p.sentences.map((s) => el('li', {}, says(s.audio, 'sentence', yo(s.yo, 'b'), el('span', { className: 'en', textContent: s.en })))))));
  lower.append(el('section', { className: 'away' }, el('h2', { textContent: 'Away from the screen' }), el('ol', {}, ...p.away.map((line) => el('li', {}, ...line.map((x) => (x.w ? yo(byId[x.w].yo, 'b') : x)))))));
  if (p.games.length) lower.append(el('section', { className: 'games screen' }, el('h2', { textContent: 'Games with these words' }), el('ul', {}, ...p.games.map((g) => el('li', {}, el('a', { href: g.url, textContent: g.name }), ` ${g.n} of the ${p.words.length} words`)))));
  main.append(el('nav', { className: 'screen' }, p.prev ? el('a', { href: `?p=${p.prev.id}`, textContent: `Before this: ${p.prev.en}` }) : null, p.next ? el('a', { href: `?p=${p.next.id}`, textContent: `After this: ${p.next.en}` }) : null, el('a', { href: './', textContent: 'All the packs' })));
}
function printer() { const b = el('button', { type: 'button', className: 'print', textContent: 'Print this page' }); b.addEventListener('click', () => print()); return b; }

function map({ packs }) {
  document.title = 'Word sheets: what is taught, in order'; main.className = 'map';
  main.append(el('header', {}, el('h1', { textContent: 'What is taught, in order' }), el('p', { textContent: `${packs.length} packs of words. Each has a sheet to listen to or print.` })),
    el('ol', {}, ...packs.map((p) => el('li', {}, el('h2', {}, el('a', { href: `?p=${p.id}`, textContent: p.en })), el('div', { className: 'strip' }, ...p.words.filter((w) => w.img).slice(0, 5).map((w) => pic(w, true))),
      el('p', {}, ...p.words.flatMap((w, i) => [i ? ', ' : null, yo(w.yo)]))))), el('nav', { className: 'screen' }, el('a', { href: '../', textContent: 'All the games' })));
}

try { if (id === null) map(await get('index')); else { if (!/^[\w-]+$/.test(id)) throw new Error('no such pack'); sheet(await get(id)); } document.documentElement.dataset.ready = '1'; }
catch (e) { main.replaceChildren(el('h1', { textContent: 'There is no sheet here' }), el('p', {}, el('a', { href: './', textContent: 'All the packs' }))); if (!/404|no such/.test(e.message)) console.error(e); }
