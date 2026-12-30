// Very short films for what is easier to watch than to do: how a long word is made, and the tune of a word, played by the talking drum (drumsong.js). They are silent but for sound effects.
// A film is a few shots. The teacher's orange button starts each one; it plays once and then stands still until the teacher has said the words.
// A shot: { items, end (ms, when the words under it appear), cap, en, sounds: [[ms, name, ...]], say, sayEn, tell }.
// An item: { p a word's picture | d a drawing | who + acts: [[ms, action]] | t words | say words in a balloon, size in hundredths of the shorter side, key: [[ms, { x, y, s, o, r }]] } with x and y in hundredths of the scene.
import { el, yo, pic, plain, sentence } from '../ui.js';
import { W } from '../words.js';
import { art, performer } from '../people.js';
import { drumsong } from '../drumsong.js';
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const css = ({ x = 50, y = 50, s = 1, o = 1, r = 0 }) => ({ left: x + '%', top: y + '%', transform: `translate(-50%, -50%) rotate(${r}deg) scale(${s})`, opacity: o });
/** still then: each key keeps what it does not name from the one before */
const filled = (key) => { let was = {}; return key.map(([ms, k, ease]) => [ms, was = { ...was, ...k }, ease]); };
const face = (w) => w.w ? { p: w.w } : w.d ? { d: w.d } : { p: w.p }, says = (w) => w.yo ?? [{ w: w.w }], means = (w) => w.en ?? W[w.w].en;
// ---- shots that are made often
/** somebody says a sentence and what it means appears */
const told = (line, en, w, right) => ({ items: [{ who: 'friend', acts: [[0, 'talk'], [2100, right ? 'laugh' : 'talk']], size: 58, key: [[0, { x: 20, y: 66 }]] }, { who: 'child', acts: [[0, 'listen'], [1500, right ? 'clap' : 'look'], [3000, right ? 'clap' : 'laugh']], size: 60, key: [[0, { x: 83, y: 66 }]] }, { say: line, size: 8, key: [[0, { x: 38, y: 16, o: 0, s: .5 }], [350, { o: 0 }], [600, { o: 1, s: 1 }]] },
  { ...face(w), size: 38, key: [[0, { x: 52, y: 62, o: 0, s: .2 }], [1450, { o: 0 }], [1750, { o: 1, s: 1.15 }], [1950, { s: 1 }]] }], sounds: [[450, 'pop'], [1600, right ? 'right' : 'boing']], end: 2300, cap: line, en, say: line, sayEn: en });
/** two words that differ only in the tune: hum with the drum, sing and clap, what happens if the tune is wrong, and at the end everybody says both words with the teacher, without the drum. todo: what the children do now, at the top of their screens */
function pair(d) { const { a, b, story } = d.tone, sing = (mode, words, more) => ({ sing: { mode, words }, items: [], end: 0, one: 1, cap: says(words[0]), en: means(words[0]), say: says(words[0]), sayEn: means(words[0]), ...more });
  return [d.tone.drum && sing('listen', [{ yo: ['♪'], en: '', syl: [['♪', 0], ['♪', 1], ['♪', 2]] }], { todo: 'Hum with the drum!', cap: null, en: 'This drum can talk!', say: null, sayEn: '', tell: 'Hum what the drum plays. The children hum after you.' }),
    ...[a, b].flatMap((w) => [sing('listen', [w], { todo: 'Hum it with the drum!', tell: 'The drum says the word twice. Hum along with it, up and down with your hand; the children hum too.' }), sing('sing', [w], { todo: 'Sing and clap!', tell: 'Sing it with the drum, again and again, and clap in between. Everybody sings and dances! There is nothing to get right.' })]),
    story && { ...told([...story[0], ...says(b), '!'], `${story[1]} ${story[3] ?? means(b)}!`, b, false), tell: `Oh no: he wanted to say “${plain(says(a))}”. Say it with him, the wrong way, and let the children laugh.` }, story && { ...told([...story[0], ...says(a), '!'], `${story[1]} ${story[2] ?? means(a)}!`, a, true), tell: 'Now he says it right. Everybody says it with you.' },
    sing('sing', [a, b], { todo: 'Sing both words, and clap!', cap: null, en: d.why, say: [...says(a), '…', ...says(b)], sayEn: `${means(a)} … ${means(b)}`, tell: 'One song with both words. Sing the first word twice, then the second word twice.' }),
    ...[a, b].map((w) => sing('say', [w], { todo: 'Now say it with your teacher!', tell: 'The drum is quiet now. Say the word with everybody: first one syllable at a time, then the way you always say it. Then ask a few children to say it alone. Do not correct the tune: just say it once more yourself.' }))].filter(Boolean); }
const made = new WeakMap(), shots = (d) => { if (!made.has(d)) made.set(d, d.shots ?? pair(d)); return made.get(d); };
// ---- playing
function item(it) { const e = el('div', { className: 'fi' + (it.say ? ' fsay' : it.t ? ' ftext' : it.who ? ' fwho' : ' fpic'), css: { '--z': it.size } }); let P = null;
  if (it.t) e.append(yo(it.t, 'b', 'yo')); else if (it.say) e.append(sentence(it.say, 'b')); else if (it.who) { P = performer(it.who); e.append(P.e); } else if (it.d) e.append(el('img', { src: art(it.d), alt: '', draggable: false })); else if (it.p) e.append(pic(it.p)); if (it.flip) e.firstChild.style.scale = '-1 1'; return { e, P, it, key: filled(it.key) }; }
export const kinds = {
  film: { start: () => ({ n: 0, k: 0 }), build(box, d, x) { const L = shots(d), head = el('h1', { textContent: d.title }), scene = el('div', { className: 'filmbox' }), cap = el('div', { className: 'filmcap' }), marks = el('div', { className: 'dots' }, L.map(() => el('i'))); box.append(head, scene, cap, marks); let was = null, timers = [], anims = [], things = [], song = null;
      const clear = () => { song?.(); song = null; timers.forEach(clearTimeout); anims.forEach((a) => a?.cancel()); things.forEach((t) => t.P?.stop()); timers = []; anims = []; things = []; }, later = (ms, f) => timers.push(setTimeout(f, ms));
      const play = (S, live) => { clear(); scene.replaceChildren(); scene.className = 'filmbox'; if (S.sing) song = drumsong(scene, S.sing.words, { mode: S.sing.mode, sound: x.sound, live }); cap.replaceChildren(S.cap ? (S.one ? yo(S.cap, 'h2', 'yo') : sentence(S.cap, 'h2')) : '', el('p', { className: 'en', textContent: S.en ?? '' })); cap.classList.toggle('wait', live); head.textContent = S.todo ?? d.title; head.classList.toggle('todo', !!S.todo);
        things = S.items.map(item); for (const t of things) { scene.append(t.e); const last = t.key.at(-1); Object.assign(t.e.style, css(last[1])); const total = last[0]; if (live && total) anims.push(t.e.animate(t.key.map(([ms, k]) => ({ ...css(k), offset: ms / total, easing: 'ease-in-out' })), { duration: total, fill: 'backwards' })); if (t.P) { const acts = t.it.acts ?? [[0, 'smile']]; if (!live) t.P.act(acts.at(-1)[1]); else acts.forEach(([ms, a]) => ms ? later(ms, () => t.P.act(a)) : t.P.act(a)); } }
        if (live) { for (const [ms, name, ...a] of S.sounds ?? []) later(ms, () => x.sound[name]?.(...a)); later(S.end ?? 0, () => cap.classList.remove('wait')); } };
      return { update(s) { const key = s.n + '/' + s.k; if (key === was) return; const first = was === null; was = key; play(L[s.n], (!first || s.k > 0) && !calm()); [...marks.children].forEach((e, i) => e.classList.toggle('on', i <= s.n)); }, stop: clear }; },
    enter: (s) => { s.n = 0; s.k = 1; }, strip(s, d, x) { const L = shots(d), S = L[s.n]; return { say: S.say, en: S.sayEn, tell: S.tell, more: [S.sing?.mode !== 'say' && ['Play it again', () => x.change((t) => { t.k++; })], s.n > 0 && ['Back', () => x.change((t) => { t.n--; t.k++; })]], next: s.n < L.length - 1 ? [`Go on with the film (${s.n + 2} of ${L.length})`, () => x.change((t) => { t.n++; t.k++; })] : null }; } },
};
