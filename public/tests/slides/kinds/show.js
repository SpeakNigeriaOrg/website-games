// Slides that show something: hello, cards, steps, wall, body, bye.
import { el, button, yo, wordYo, pic, tiles, bounce, moves, sentence, word, confetti, plain } from '../ui.js';
import { people } from '../people.js';
import { figure } from '../figures.js';
import { W } from '../words.js';
import { file } from '../files.js';
const SONG = file('slides/music/welcome.m4a');
const words = (d) => d.words.map((w) => typeof w === 'string' ? { w } : w);
/** The big picture of a word: somebody doing it when it is a doing-word, the drawing or picture when it is not. One 3D stage is kept while the slide lasts. */
export function bigPicture(host, who = ['child']) { let P = null, was = null, on = ''; return { show(id, cast = who) { const w = W[id]; if (was === id) return; was = id; if (w.act) { const c = w.cast ?? cast; if (!P || on !== c.join()) { P?.stop(); on = c.join(); host.replaceChildren(); P = people(host, c); } P.all(w.act); host.classList.add('stage'); } else { P?.stop(); P = null; host.classList.remove('stage'); host.replaceChildren(pic(id)); bounce(host.firstChild); } }, clear() { if (was === null) return; was = null; P?.stop(); P = null; host.classList.remove('stage'); host.replaceChildren(); }, stop() { P?.stop(); } }; }
/** body with line: a whole sentence about the part, { r: 0 } is the part */
const about = (d, w) => d.line.map((p) => p?.r !== undefined ? { w } : p), aboutEn = (d, w) => d.lineEn.replace('{r}', d.en?.[w] ?? W[w].en);
export const kinds = {
  // the first slide of a class
  hello: { start: () => ({ song: true }), build(box, d, x) { const art = el('div', { className: 'art wide' }), P = (box.append(art, el('div', { className: 'under' }, yo(d.yo, 'h1', 'yo'), el('p', { className: 'en', textContent: d.en }))), people(art, d.cast ?? ['dad', 'child', 'mum', 'friend', 'grandma'], { gap: .95, indoors: d.indoors })); P.all(d.act ?? 'wave');
      // the welcome song plays on every screen until the teacher stops it or goes on. On the page where three screens stand side by side, only the teacher's plays it
      const touch = el('p', { className: 'touch-song', textContent: '♪ Tap to hear the song', hidden: true }), quiet = !x.lead && new URLSearchParams(location.search).has('as') && parent !== window; art.append(touch); let song = null;
      return { update(s) { if (s.song && !song && !quiet) song = x.sound.song(SONG, (held) => { touch.hidden = !held; }, () => !art.querySelector('.person:not([data-act])')); if (!s.song && song) { song.stop(); song = null; } }, stop() { song?.stop(); P.stop(); } }; },
    strip: (s, d, x) => ({ say: d.say ?? d.yo, en: d.en, tell: d.tell, more: [[s.song ? 'Stop the song' : 'Play the song', () => x.change((t) => { t.song = !t.song; })]] }) },

  // new words, one after another: picture, word, English, and a sentence that uses it
  cards: { start: () => ({ n: 0 }), build(box, d) { const L = words(d), art = el('div', { className: 'art' }), big = bigPicture(art), side = el('div', { className: 'words' }), dots = el('div', { className: 'dots' }, L.map(() => el('i'))); box.append(art, side); let was = -1;
      return { update(s) { if (s.n === was) return; was = s.n; const c = L[s.n], w = word(c.w); big.show(c.w, c.cast); if (c.do) moves(art.querySelector('.pic'), c.do); side.replaceChildren(wordYo(c.w, 'h1'), el('p', { className: 'en', textContent: c.en ?? w.en }), ...(c.s ? [el('div', { className: 'line' }, sentence(c.s), el('p', { className: 'en', textContent: c.se }))] : []), dots); [...dots.children].forEach((e, i) => e.classList.toggle('on', i <= s.n)); }, stop: big.stop }; },
    strip(s, d, x) { const L = words(d), c = L[s.n]; return { say: c.s && s.n >= 0 ? [{ w: c.w }] : [{ w: c.w }], en: c.en ?? W[c.w].en, tell: 'Say it. The children say it after you.' + (c.s ? ' Then read the sentence.' : ''), next: s.n < L.length - 1 ? ['Next word', () => { x.sound.pop(); x.change((t) => { t.n++; }); }] : null, more: [s.n > 0 && ['Word before', () => x.change((t) => { t.n--; })]] }; } },

  // a few points, lit one after another
  steps: { start: () => ({ n: 0 }), build(box, d) { const L = el('div', { className: 'steps' }, d.items.map((c) => el('div', { className: 'step' }, c.w ? pic(c.w) : null, el('div', {}, c.yo ? yo(c.yo, 'b', 'yo') : null, el('span', { textContent: c.en }))))); L.dataset.n = d.items.length; box.append(d.yo ? yo(d.yo, 'h1', 'yo') : el('h1', { textContent: d.title }), L); return (s) => [...L.children].forEach((e, i) => { e.classList.toggle('on', i === s.n); }); }, strip: (s, d, x) => ({ say: d.items[s.n].yo, tell: d.tell, next: s.n < d.items.length - 1 ? ['Next one', () => { x.sound.pop(); x.change((t) => { t.n++; }); }] : null }) },

  // a wall of pictures: the child whose turn it is touches one, and everybody says it
  wall: { turns: true, start: () => ({ who: null, w: null, k: 0 }), pass(s) { s.w = null; },
    build(box, d, x) { const ids = words(d).map((c) => c.w), head = el('h1'), T = tiles(ids, (id) => { if (x.may()) x.wish({ w: id }); }, { names: d.names !== false }), art = el('div', { className: 'art' }), big = bigPicture(art), line = el('div', { className: 'words' }); box.append(head, el('div', { className: 'half' }, el('div', { className: 'one' }, art, line), T)); let k = null;
      return { update(s) { head.textContent = x.whose(s) || d.title; for (const t of T.children) { t.disabled = !x.may(s); t.setAttribute('aria-pressed', t.dataset.w === s.w); } if (s.w) { big.show(s.w); line.replaceChildren(wordYo(s.w, 'p'), el('p', { className: 'en', textContent: W[s.w].en })); } else { big.clear(); line.replaceChildren(el('p', { className: 'en', textContent: s.who ? 'Touch a picture' : d.title })); } if (s.k !== k) { if (k !== null && s.w) x.sound.pop(); k = s.k; } }, stop: big.stop }; },
    wish(s, from, a, d) { if (!words(d).some((c) => c.w === a.w)) return false; s.w = a.w; s.k++; s.did = 1; }, strip: (s, d) => s.w ? { say: [{ w: s.w }], en: W[s.w].en, tell: 'Everybody says it together.' } : { tell: d.tell ?? 'The child touches a picture and says the word. You can touch one too.' } },

  // a person, a face, a hand or a foot whose parts can be touched
  body: { turns: true, start: () => ({ who: null, w: null, k: 0 }), pass(s) { s.w = null; },
    build(box, d, x) { const art = el('div', { className: 'art touch' }), side = el('div', { className: 'words' }), head = el('p', { className: 'turn' }), say = el('div'), list = tiles([], () => {}); const F = figure(art, d.fig, d.parts.map((id) => ({ id, part: W[id].part })), (id) => { if (x.may()) x.wish({ w: id }); }); side.append(head, say); box.append(art, side); let k = null;
      return { update(s) { head.textContent = x.whose(s) || d.title; art.classList.toggle('may', x.may(s)); if (s.w) say.replaceChildren(d.line ? sentence(about(d, s.w), 'h1') : wordYo(s.w, 'h1'), el('p', { className: 'en', textContent: d.line ? aboutEn(d, s.w) : W[s.w].en })); else say.replaceChildren(el('p', { className: 'en', textContent: s.who ? 'Touch a part of the body' : '' })); F.light(s.w); if (s.k !== k) { if (k !== null && s.w) x.sound.pop(); k = s.k; } }, stop: F.stop }; },
    wish(s, from, a, d) { if (!d.parts.includes(a.w)) return false; s.w = a.w; s.k++; s.did = 1; },
    strip(s, d, x) { const left = d.parts.filter((p) => !(s.shown ?? []).includes(p)); return { say: s.w ? (d.line ? about(d, s.w) : [{ w: s.w }]) : null, en: s.w ? (d.line ? aboutEn(d, s.w) : W[s.w].en) : '', tell: s.w ? d.tell ?? 'Everybody touches the same place on their own body and says it.' : 'Press the orange button to show the parts one by one. Then give turns.', next: left.length ? [s.shown?.length ? 'Next part' : 'Show the first part', () => x.change((t) => { t.shown = [...(t.shown ?? []), left[0]]; t.w = left[0]; t.k++; })] : null }; } },

  // the last slide: what we can say now
  bye: { start: () => ({}), build(box, d) { const ids = words(d).map((c) => c.w); box.append(el('h1', { textContent: d.title ?? 'Today we learned' }), tiles(ids, () => {}), el('div', { className: 'under' }, yo(['Ó', 'dàbọ̀!'], 'p', 'yo'), el('p', { className: 'en', textContent: 'Goodbye!' }))); for (const b of box.querySelectorAll('.tile')) b.disabled = true; confetti(box, 30); return () => {}; }, strip: () => ({ say: ['Ó', 'dàbọ̀!'], en: 'Goodbye!', tell: 'Point at a picture with your voice: “Kí ni èyí?” Then say goodbye.' }) },
};
