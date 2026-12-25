// A word trail: one set of words taken through a row of different pages, each handing on to the next (bundles.js says which).
//   ?b=<id>           which trail; the first one without it
//   ?done=<step id>   back from a step: it is marked as the one just done
// The page keeps nothing about words itself: what was missed on the way comes from progress.js, what is fading from the learner's record.
import { BUNDLES, broughtBackBy, bundleOf, hrefOf } from './bundles.js';
import * as progress from './progress.js';
import { load } from './words.js';
import { recall } from '../engine/learner.js';
import { media } from '../engine/media.js';

const Q = new URLSearchParams(location.search), B = bundleOf(Q.get('b')) ?? BUNDLES[0], $ = (id) => document.getElementById(id);
const make = (tag, cls = '', text = '') => { const e = document.createElement(tag); if (cls) e.className = cls; e.textContent = text; return e; };
const yo = (tag, text, cls = '') => { const e = make(tag, cls, text); e.lang = 'yo'; return e; };
const K = await load(B), whyInto = (e, s) => K.into(e, s.about);
const words = B.words.map((id) => K.word(id)).filter((w) => w.url), small = B.small.map((k) => K.word(k)), lines = B.sentences.map((s) => K.sentence(s.ex)).filter(Boolean);

// ---- one voice at a time
const player = new Audio(); let lit = null;
function say(file, node) { lit?.classList.remove('on'); lit = node; node.classList.add('on'); player.src = file; player.play().catch((e) => { if (e.name !== 'AbortError') node.classList.add('mute'); }); }
player.addEventListener('ended', () => lit?.classList.remove('on')); player.addEventListener('error', () => lit?.classList.remove('on'));

// ---- the top and the words
document.title = B.title + ' · a word trail'; $('title').textContent = B.title; K.into($('lead'), B.lead); $('pic').src = media('../' + B.img);
for (const w of words) {
  const b = make('button', 'card'), i = make('img'); b.type = 'button'; b.dataset.id = w.kit; i.src = w.img; i.alt = ''; b.append(i, yo('b', w.text), make('span', '', w.en));
  b.addEventListener('click', () => say(w.url, b)); $('cards').append(b);
}
// the others have no picture here. One without a good recording of its own is heard in a sentence of the trail that has it, or only written
const bare = (t) => t.toLowerCase().replace(/[.,!?]/g, ''), inSentence = (w) => K.sentence(B.vocab[w.key]?.ex) ?? lines.find((l) => l.words.some((t) => bare(t) === w.text));
for (const w of small) {
  const s = w.url ? null : inSentence(w), b = make(w.url || s ? 'button' : 'div', 'chip'); b.dataset.key = w.key; b.append(yo('b', w.text), make('span', '', w.en), ...(w.url ? [] : [make('small', '', s ? '' : '🔇')]));
  if (w.url || s) { b.type = 'button'; b.addEventListener('click', () => say(w.url ?? s.url, b)); } $('small').append(b);
}

if (small.some((w) => !w.url && !inSentence(w))) $('small').after(make('p', 'under', 'Nobody has recorded the words with 🔇 yet. You will see them, and hear the pieces they are made of.'));

// ---- the trail
const DOT = { Watch: '#7a4fa3', Listen: '#2f6fb7', 'Take apart': '#1f7f78', Explore: '#2e7d3c', Play: '#c2410c', Build: '#8a5a12', Use: '#b03060', Check: '#4a4a86' };
const nodes = B.steps.map((s, i) => {
  const li = make('li', 'step'), a = make('a'), disc = make('span', 'disc'), img = make('img'), text = make('span', 'text'), kind = make('span', 'kind', s.kind + (s.optional ? ', if you like' : '')); a.href = hrefOf(B, s, '../'); a.dataset.step = s.id; li.style.setProperty('--kind', DOT[s.kind]);
  img.src = media('../' + s.img); img.alt = ''; disc.append(img, make('span', 'n', s.optional ? '+' : i + 1)); text.append(kind, make('b', '', s.title), whyInto(make('span', 'why'), s)); a.append(disc, text); li.append(a); $('steps').append(li); return li;
});
/** The road runs through the middle of every disc, in order. */
function road() {
  if (!$('map')) return; // the page is being left
  // rows of four, every other one from right to left; a phone has one column (style.css)
  const cols = innerWidth <= 700 ? 1 : 4; nodes.forEach((li, i) => { const r = Math.floor(i / cols), c = i % cols; li.style.gridArea = cols === 1 ? 'auto' : `${r + 1} / ${r % 2 ? cols - c : c + 1}`; });
  const box = $('map').getBoundingClientRect(), at = nodes.map((li) => { const r = li.querySelector('.disc').getBoundingClientRect(); return [r.x - box.x + r.width / 2, r.y - box.y + r.height / 2]; }), svg = $('road');
  svg.setAttribute('viewBox', `0 0 ${box.width} ${box.height}`); let d = `M${at[0]}`;
  for (let i = 1; i < at.length; i++) { const [x, y] = at[i - 1], [u, v] = at[i], flat = Math.abs(v - y) < 60, turn = !flat && Math.abs(u - x) < 40, k = (v - y) / 2; // along a row, round the end of a row, or down the page
    d += flat ? `C${(x * 2 + u) / 3},${y + (i % 2 ? 26 : -26)} ${(x + u * 2) / 3},${v + (i % 2 ? 26 : -26)} ${u},${v}` : turn ? (() => { const out = (x > box.width / 2 ? 1 : -1) * Math.min(120, x > box.width / 2 ? box.width - x - 16 : x - 16); return `C${x + out},${y + k * .4} ${u + out},${v - k * .4} ${u},${v}`; })() : `C${x},${y + k} ${u},${v - k} ${u},${v}`; }
  svg.innerHTML = `<path class="edge" d="${d}"/><path class="sand" d="${d}"/><path class="dots" d="${d}"/>`;
}

// ---- where the learner is. Read again whenever the page comes back into view: a browser may keep it as it was left
function state() {
  const p = progress.of(B.id), next = progress.nextStep(B, p), n = B.steps.filter((s) => !s.optional && p.steps[s.id]?.done).length, all = !next, must = B.steps.filter((s) => !s.optional), checked = all, checkedAt = +(p.steps[B.steps.at(-1).id]?.done || 0), just = Q.get('done'), seen = progress.words(), now = Date.now();
  nodes.forEach((li, i) => { const s = B.steps[i], q = p.steps[s.id]; li.classList.toggle('done', !!q?.done); li.classList.toggle('begun', !!q?.opened && !q.done); li.classList.toggle('next', s === next); li.classList.toggle('just', s.id === just && !!q?.done); const a = li.querySelector('a'); a.setAttribute('aria-label', `Step ${i + 1}, ${s.kind}: ${s.title}.${q?.done ? ' Done.' : s === next ? ' This is the next step.' : ''} ${li.querySelector('.why').textContent}`); });
  $('state').textContent = !n ? `There are ${must.length} steps, and they take about ${B.takes} in all. Stop whenever you like, and this device will remember where you were.` : all ? `You have finished all ${must.length} steps.` : `You have finished ${n} of ${must.length} steps.`;
  const owed = words.filter((w) => p.missed[w.kit] || seen[w.kit]?.missed), fading = words.filter((w) => seen[w.kit]?.n && !owed.includes(w) && now - seen[w.kit].t > 72e5 && recall(seen[w.kit], now) < .7);
  // the one thing to do now
  const box = $('now'), go = make('a', 'go'), s = next ?? B.steps.at(-1), done = B.steps.find((x) => x.id === just), line = make('div'); box.replaceChildren();
  go.href = hrefOf(B, s, '../'); go.id = 'go'; const img = make('img'); img.src = media('../' + s.img); img.alt = '';
  if (next) line.append(make('p', 'over', `${done && done !== next && p.steps[just]?.done ? `You finished “${done.title}”. ` : ''}${n ? 'The next step is' : 'Start with'} step ${B.steps.indexOf(next) + 1} · ${next.kind}`), make('b', '', next.title), whyInto(make('p'), next));
  else line.append(make('p', 'over', 'You have finished the trail'), make('b', '', 'A mix for another day'), make('p', '', fading.length ? 'Some of these words are fading, so it begins with those.' : 'It begins with the words you have not heard for longest.'));
  go.append(img, line, make('span', 'arrow', '➜')); box.append(go); const lately = checkedAt && Date.now() - checkedAt < 72e5 * 6; // the mix was done today: nothing more is asked of anybody
  if (all && lately) box.replaceChildren(Object.assign(make('p', 'rest', 'That is the whole trail. Come back in a day or two, and the mix will begin with whatever you have not heard for longest.'), { id: 'rest' }));
  // what can be understood, from the start: it says where the trail leads
  $('h-end').textContent = checked ? 'What you can say now' : B.ends; $('end').classList.toggle('reached', checked);
  $('end-lead').textContent = checked ? 'Touch one, and see whether you know it before the English comes.' : 'Touch one to hear it now. By the end you will know every word.';
  $('sentences').classList.toggle('ask', checked); for (const b of $('sentences').querySelectorAll('button')) b.classList.remove('told');
  // coming back
  const back = $('back'), built = broughtBackBy(B.id), chips = (l) => { const r = make('p', 'chips'); for (const w of l) { const c = yo('span', w.text); r.append(c, ' '); } return r; }; back.replaceChildren();
  if (owed.length && owed.length < 5) back.append(make('p', '', 'The mix will bring these back first.'), chips(owed));
  if (all && fading.length) back.append(make('p', '', 'You have not heard these for a while.'), chips(fading));
  back.append(make('p', '', 'Come back another day and do the last step again. It begins with the words you have not heard for longest.'));
  for (const r of built) back.append(make('p', '', `The trail called “${r.title}” uses these words again.`), chips(r.words.map((id) => K.word(id))));
  if (B.later?.length) { back.append(make('p', '', 'We hope to build more trails, and these words will turn up in them again.')); const ul = make('ul'); for (const l of B.later) { const li = make('li', '', l.title + ': '); l.words.forEach((id, i) => li.append(i ? ', ' : '', yo('b', K.word(id).text))); ul.append(li); } back.append(ul); }
  $('foot').hidden = !Object.keys(p.steps).length; road();
}
for (const e of lines) { const li = make('li'), b = make('button'); b.type = 'button'; b.dataset.ex = e.id; b.append(make('i', '', '🔊'), yo('b', e.text), make('span', '', e.en)); b.addEventListener('click', () => { say(e.url, b); setTimeout(() => b.classList.add('told'), e.ms + 900); }); li.append(b); $('sentences').append(li); }
$('forget').addEventListener('click', () => { if (confirm('This will clear the steps you have finished on this trail. The games will still remember which words you have practised.')) { progress.forget(B.id); history.replaceState(null, '', `?b=${B.id}`); Q.delete('done'); state(); scrollTo(0, 0); } });
state(); addEventListener('resize', road); new ResizeObserver(road).observe($('map')); addEventListener('pageshow', (e) => { if (e.persisted) state(); }); document.fonts.ready.then(road);
// back from the last step: straight to what it was all for; from any other, to the next step on the road
if (Q.get('done') === B.steps.filter((s) => !s.optional).at(-1).id && progress.of(B.id).steps[Q.get('done')]?.done) $('end').scrollIntoView();
else if (Q.get('done')) { const go = () => document.querySelector('.step.next')?.scrollIntoView({ block: 'center', behavior: 'instant' }); go(); document.fonts.ready.then(() => requestAnimationFrame(go)); }
window.__bundle = { B, K, words, small, lines, state, progress, hrefs: () => nodes.map((li) => li.querySelector('a').href) };
