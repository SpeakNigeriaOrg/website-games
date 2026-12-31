// Games with a scene and a reason, in which everybody answers at once: windows (light up the house), stage (what will the curtain show?).
import { el, button, wordYo, pic, bounce, confetti, mixed, moves, sentence, plain, yo } from '../ui.js';
import { people, art as painted } from '../people.js';
import { W } from '../words.js';
import { place } from '../places.js';
import { verb, ing, flies } from './say.js';
export const fresh = { got: 0, done: false, tally: {} }, seen = (x, right) => [...x.answers].map(([id, w]) => [x.name(id), w === right, id]), count = (x) => `${x.answers.size} of ${x.users.length} have answered.`;
/** the answers are shown to everybody together */
export const reveal = (x, right, more) => x.change((t) => { t.done = true; t.tally = {}; for (const w of x.answers.values()) t.tally[w] = (t.tally[w] ?? 0) + 1; more?.(t, right); });
export const onward = (x) => x.change((t) => { x.answers.clear(); Object.assign(t, fresh, { q: t.q + 1, r: t.r + 1 }); });
export const enter = (s) => { if (!s.done) { s.got = 0; s.r++; } };
export const said = ([who, act]) => [{ w: who }, 'ń', ...verb(act)], saidEn = ([who, act]) => `${W[who].the ?? W[who].en} is ${ing(who, act)}.`;
export const kinds = {
  // Night has come and the house is dark. The teacher says a word; its window lights up when the class has found it. items: six words
  windows: { keeps: true, start: () => ({ q: 0, r: 0, lit: [], ...fresh }), enter,
    build(box, d, x) { const order = calls(d), head = el('h1'), foot = el('p', { className: 'foot2' }), night = el('div', { className: 'night' }); let mine = null, key = '', done = null;
      const wins = d.items.map((w, i) => { const b = button('', () => { if (x.lead || x.s.done) return; mine = w; x.sound.tap(); bounce(b); x.wish({ r: x.s.r, w }); x.draw(); }, 'win', { ariaLabel: 'Window ' + (i + 1) }); b.append(pic(w)); return b; });
      night.append(el('div', { className: 'roof' }), el('div', { className: 'house' }, wins)); box.append(head, night, foot);
      return (s) => { const right = order[s.q], all = s.lit.length === d.items.length; if (key !== s.q + '/' + s.r) { key = s.q + '/' + s.r; mine = null; }
        head.textContent = all ? 'The whole house is awake!' : s.done ? 'It is…' : d.title ?? 'Listen! Whose window is it?'; night.classList.toggle('allit', all);
        wins.forEach((b, i) => { const w = d.items[i], lit = s.lit.includes(w); b.classList.toggle('glow', lit); b.disabled = x.lead || s.done; b.setAttribute('aria-pressed', !s.done && mine === w); b.querySelector('b')?.remove(); b.querySelector('.count')?.remove(); if (lit && !W[w].letter) b.append(wordYo(w, 'b')); if (s.done && s.tally[w]) b.append(el('span', { className: 'count', textContent: s.tally[w] })); });
        foot.replaceChildren(...(s.done ? [wordYo(right, 'b'), ' ' + W[right].en] : [mine ? 'You can still change it.' : `${s.got} answered`]));
        if (s.done && done === false) { x.sound[mine && mine !== right ? 'oops' : 'right'](); bounce(wins[d.items.indexOf(right)]); if (all) { confetti(box); x.sound.win(); } } done = s.done; }; },
    wish(s, from, a, d, x) { if (s.done || a.r !== s.r || !d.items.includes(a.w)) return false; x.answers.set(from, a.w); s.got = x.answers.size; },
    strip(s, d, x) { const order = calls(d), w = order[s.q], n = order.length; return { say: [{ w }], en: W[w].en, tell: s.done ? 'Everybody says the word together.' : `${d.tell ?? 'Say it two or three times.'} ${count(x)}`, seen: seen(x, w), next: !s.done ? ['Light the window', () => reveal(x, w, (t) => { t.lit = [...t.lit, w]; })] : s.q + 1 < n ? [`Next window (${s.q + 2} of ${n})`, () => onward(x)] : null }; } },

  // The curtain is closed. The teacher says who is doing what; everybody chooses the person and the action; then the curtain opens. who, verbs, plays: [[who, verb]…]
  stage: { keeps: true, start: () => ({ q: 0, r: 0, ...fresh }), enter,
    build(box, d, x) { const head = el('h1'), line = el('p', { className: 'foot2' }), scene = el('div', { className: 'scene' }), hall = el('div', { className: 'hall' }, scene, el('div', { className: 'curtain l' }), el('div', { className: 'curtain r' })); let mine = {}, key = '', done = null, P = null, wait = 0;
      const row = (k, ids) => el('div', { className: 'pickrow ' + k, data: { n: ids.length } }, ids.map((w) => { const b = button('', () => { if (x.lead || x.s.done) return; mine[k] = w; x.sound.tap(); bounce(b); if (mine.n && mine.v) x.wish({ r: x.s.r, w: mine.n + '/' + mine.v }); x.draw(); }, 'tile'); b.dataset.w = w; b.append(pic(w)); return b; })), N = row('n', d.who), V = row('v', d.verbs); box.append(head, el('div', { className: 'play' }, hall, el('div', { className: 'picks' }, N, V)), line);
      const set = ([who, act]) => { P?.stop(); P = null; scene.replaceChildren(); const cast = W[who].cast; if (cast) { P = people(scene, cast); P.all(W[act].act); } else { const g = pic(who); scene.append(g); moves(g, W[act].fly && flies.includes(who) ? 'fly' : W[act].act); } scene.insertAdjacentHTML('afterbegin', place(d.bg ?? 'yard')); };
      return { update(s) { const a = d.plays[s.q]; if (key !== s.q + '/' + s.r) { key = s.q + '/' + s.r; mine = {}; }
        head.textContent = s.done ? 'It is…' : d.title ?? 'Listen! Who is behind the curtain?'; hall.classList.toggle('opened', s.done);
        for (const [k, R, right] of [['n', N, a[0]], ['v', V, a[1]]]) for (const b of R.children) { const w = b.dataset.w; b.disabled = x.lead || s.done; b.setAttribute('aria-pressed', mine[k] === w); b.classList.toggle('right', s.done && w === right); b.classList.toggle('wrong', s.done && w !== right); }
        line.replaceChildren(...(s.done ? [sentence(said(a), 'b'), ' ' + saidEn(a)] : [mine.n && mine.v ? 'You can still change it.' : mine.n ? 'What is happening?' : mine.v ? 'Who is it?' : `${s.got} answered`]));
        if (s.done !== done) { clearTimeout(wait); if (s.done) { set(a); if (done === false) { x.sound.whoosh(); const ok = !mine.n || !mine.v || (mine.n === a[0] && mine.v === a[1]); wait = setTimeout(() => { x.sound[ok ? 'right' : 'oops'](); if (s.q === d.plays.length - 1) { confetti(box); x.sound.win(); } else x.sound.clap(); }, 900); } } else wait = setTimeout(() => { P?.stop(); P = null; scene.replaceChildren(); }, 1100); } done = s.done; }, stop() { clearTimeout(wait); P?.stop(); } }; },
    wish(s, from, a, d, x) { const [who, act] = String(a.w).split('/'); if (s.done || a.r !== s.r || !d.who.includes(who) || !d.verbs.includes(act)) return false; x.answers.set(from, a.w); s.got = x.answers.size; },
    strip(s, d, x) { const a = d.plays[s.q], n = d.plays.length; return { say: said(a), en: saidEn(a), tell: s.done ? 'Everybody says it and does it.' : `Say it two or three times. They choose the person and the action. ${count(x)}`, seen: seen(x, a.join('/')), next: !s.done ? ['Open the curtain', () => reveal(x, a.join('/'))] : s.q + 1 < n ? [`Next scene (${s.q + 2} of ${n})`, () => onward(x)] : null }; } },

  // What do you say? Something happens, and one of the people has an empty speech bubble. scenes: [{ bg, cast, acts, by: who speaks (0, 1), thing, en: what happened, right: what they say, mean, from: the choices }]. Without from the teacher shows what is said
  bubble: { keeps: true, start: () => ({ q: 0, r: 0, ...fresh }), enter,
    build(box, d, x) { const head = el('h1'), art = el('div', { className: 'art says' }), talk = el('div', { className: 'speech' }), picks = el('div', { className: 'sayings' }), foot = el('p', { className: 'foot2' }); box.append(head, art, picks, foot); let mine = null, key = '', done = null, P = null, q = null;
      return { update(s) { const c = d.scenes[s.q], n = c.from ? wordsOf(c, d) : []; if (key !== s.q + '/' + s.r) { key = s.q + '/' + s.r; mine = null; }
        if (q !== s.q) { q = s.q; P?.stop(); art.replaceChildren(); P = people(art, c.cast, { gap: 1.1, close: .8 }); art.className = 'art says' + (c.sky ? ' hour ' + c.sky : ''); c.acts.forEach((v, i) => P.act(i, v)); if (c.thing) art.append(el('div', { className: 'near-it' }, c.thing[0] === '=' ? el('span', { className: 'pic' }, el('img', { src: painted(c.thing.slice(1)), alt: '', draggable: false })) : pic(c.thing))); talk.className = 'speech ' + (c.cast.length < 2 ? 'mid' : c.by ? 'r' : 'l'); art.append(talk); picks.replaceChildren(...n.map((w, i) => { const b = button('', () => { if (x.lead || x.s.done) return; mine = i; x.sound.tap(); bounce(b); x.wish({ r: x.s.r, w: i }); x.draw(); }, 'saying'); b.append(yo(w, 'b', 'yo')); return b; })); picks.hidden = !n.length; done = null; }
        head.textContent = c.en; talk.replaceChildren(...(s.done ? [yo(c.right, 'b', 'yo'), el('small', { textContent: c.mean })] : [el('b', { textContent: '…' })])); talk.classList.toggle('said', s.done);
        [...picks.children].forEach((b, i) => { b.disabled = x.lead || s.done; b.setAttribute('aria-pressed', !s.done && mine === i); b.classList.toggle('right', s.done && plain(n[i]) === plain(c.right)); b.classList.toggle('wrong', s.done && plain(n[i]) !== plain(c.right)); b.querySelector('.count')?.remove(); if (s.done && s.tally[i]) b.append(el('span', { className: 'count', textContent: s.tally[i] })); });
        foot.textContent = !n.length ? '' : s.done ? c.why ?? '' : mine !== null ? 'You can still change it.' : `What do they say? ${s.got} answered`;
        if (s.done && done === false) { x.sound[!n.length ? 'pop' : mine !== null && plain(n[mine]) !== plain(c.right) ? 'oops' : 'right'](); bounce(talk); if (s.q === d.scenes.length - 1 && n.length) { confetti(box); x.sound.win(); } } done = s.done; }, stop() { P?.stop(); } }; },
    wish(s, from, a, d, x) { const c = d.scenes[s.q]; if (s.done || a.r !== s.r || !c.from?.[a.w]) return false; x.answers.set(from, a.w); s.got = x.answers.size; },
    strip(s, d, x) { const c = d.scenes[s.q], n = d.scenes.length, w = c.from && wordsOf(c, d); return { say: s.done || !w ? c.right : null, en: s.done || !w ? c.mean : '', tell: s.done ? c.tell ?? 'Everybody says it together, with the right face and hands.' : w ? `Read the choices aloud. What do they say? ${count(x)}` : c.tell ?? 'Ask what happened. Then say what they say.', seen: w ? [...x.answers].map(([id, i]) => [x.name(id), plain(w[i]) === plain(c.right), id, plain(w[i]), plain(c.right)]) : [], next: !s.done ? [w ? 'Show what they say' : 'Say it', () => reveal(x)] : s.q + 1 < n ? [`Next one (${s.q + 2} of ${n})`, () => onward(x)] : null }; } },
};
/** the choices, in the same order on every screen; the right one is in every place about equally often */
const wordsOf = (c, d) => { const r = plain(c.right), rest = c.from.filter((w) => plain(w) !== r), n = c.from.length, at = [1, 0, 2, 0, 2, 1, 1, 2, 0][(d.scenes.indexOf(c) + d.scenes[0].en.length) % 9] % n; return [...rest.slice(0, at), c.right, ...rest.slice(at)]; };
/** the order in which the windows are called: not the order in which they stand */
function calls(d) { return d.calls ?? mixed(d.items, d.items.join().length); }
