// What is under the cloths? The teacher asks one child, and the child has three good answers, as in every class: "Mò ń ronú", I am thinking (then one more cloth goes, and there is more to see);
// "Mi ò mọ̀", I do not know (then a friend helps); or the word itself. Everybody else sees the same picture and thinks too.
import { el, button, pic, bounce, sentence, wordYo } from '../ui.js';
import { performer } from '../people.js';
import { W } from '../words.js';
const ASK = ['Kí', 'ni', 'èyí', '?'], ANSWERS = [['ronu', ['Mò', 'ń', { v: 'ronú' }, '…'], 'I am thinking', 'think'], ['mo', ['Mi', 'ò', { v: 'mọ̀' }, '.'], 'I don’t know', 'shrug'], ['ni', ['…', 'ni', '!'], 'I know it!', 'talk']];
/** the order in which the cloths go: the middle ones, which show the most, late */
const ORDER = [[0, 5, 6, 2, 7, 3, 8, 1], [8, 3, 2, 6, 1, 5, 0, 7], [2, 7, 0, 8, 5, 6, 1, 3], [6, 1, 8, 0, 3, 7, 2, 5]], MOST = 6;
const clean = () => ({ said: null, open: 1 });
export const kinds = {
  // d: { title, words }
  think: { turns: 'one', start: () => ({ who: null, q: 0, up: false, k: 0, ...clean() }), pass(s) { s.said = null; },
    build(box, d, x) { const head = el('h1'), ask = el('p', { className: 'asked' }, sentence(ASK, 'b'), ' ', el('small', { textContent: 'What is this?' })), hole = el('div', { className: 'art' }), cloths = el('div', { className: 'cloths' }, Array.from({ length: 9 }, () => el('span', { className: 'cloth' }))), P = performer('child'), chat = el('div', { className: 'chat' }), foot = el('p', { className: 'foot2' });
      const picks = el('div', { className: 'sayings' }, ANSWERS.map(([a, y, en]) => { const b = button('', () => x.wish({ a }), 'saying'); b.append(sentence(y, 'b'), el('small', { textContent: en })); return b; }));
      box.append(head, ask, el('div', { className: 'thinking' }, el('div', { className: 'peekbox' }, hole, cloths), el('div', { className: 'thinker' }, chat, el('div', { className: 'stands' }, el('div', { className: 'whole-body' }, P.e)))), picks, foot); let q = null, k = null, act = '';
      return { update(s) { const w = d.words[s.q], me = x.mine(s), n = s.who ? x.name(s.who) : '', a = ANSWERS.find(([id]) => id === s.said); if (q !== s.q) { q = s.q; hole.replaceChildren(pic(w)); }
        [...cloths.children].forEach((c, i) => c.classList.toggle('off', s.up || ORDER[s.q % ORDER.length].slice(0, s.open).includes(i)));
        head.textContent = s.up ? 'It is…' : !s.who ? d.title : me ? { ronu: 'Look again! What is it?', mo: 'That’s fine! A friend helps you', ni: 'Now say what it is!' }[s.said] ?? 'Your turn! Answer your teacher' : { ronu: `${n} is thinking. Think too!`, mo: `${n} doesn’t know. Can you help?`, ni: `Listen to ${n}!` }[s.said] ?? `What will ${n} say?`;
        chat.classList.toggle('mute', !a && !s.up); chat.replaceChildren(...(s.up ? [sentence([{ w }, 'ni', '!'], 'b'), el('small', { textContent: W[w].en })] : a ? [sentence(a[1], 'b'), el('small', { textContent: a[2] })] : [el('b', { textContent: '…' })]));
        const now = s.up ? 'glad' : a?.[3] ?? 'listen'; if (now !== act) { act = now; P.act(now); chat.parentNode.classList.toggle('cloud', now === 'think'); }
        [...picks.children].forEach((b, i) => { b.disabled = s.up || !(me || (x.lead && s.who)) || (i === 0 && s.open >= MOST); b.setAttribute('aria-pressed', !s.up && ANSWERS[i][0] === s.said); });
        foot.textContent = s.up ? '' : me ? (s.said ? '' : 'Say one of these aloud, then touch it.') : s.who ? 'Do not say it yet!' : 'You can say all of these to your teacher.';
        if (k !== null && k !== s.k) { if (s.up) x.sound.right(); else { x.sound[s.said === 'ronu' ? 'whoosh' : 'pop'](); if (s.said === 'ronu') [350, 750, 1150].forEach((ms) => setTimeout(() => { if (box.contains(chat)) x.sound.tick(); }, ms)); } bounce(chat); } k = s.k; }, stop() { P.stop(); } }; },
    wish(s, from, a) { if (s.up || !s.who || !ANSWERS.some(([id]) => id === a.a) || (a.a === 'ronu' ? s.open >= MOST : s.said === a.a)) return false; s.said = a.a; if (a.a === 'ronu') s.open++; s.k++; s.did = 1; },
    strip(s, d, x) { const w = d.words[s.q], c = x.nextChild(s), n = s.who ? x.name(s.who) : '', last = s.q === d.words.length - 1, show = ['Show the picture', () => x.change((t) => { t.up = true; t.k++; })], give = (label) => [label, () => x.give(c, (t) => { t.said = null; })];
      if (s.up) return { say: [{ w }, 'ni', '!'], en: `It is ${W[w].yo}: ${W[w].en}.`, tell: 'Everybody says it.', next: last ? ['Next slide ›', () => window.__deck.go(window.__deck.S.i + 1)] : [`Next picture (${s.q + 2} of ${d.words.length})`, () => x.change((t) => { Object.assign(t, clean(), { q: t.q + 1, up: false, who: null }); t.k++; })] };
      return { say: ASK, ask: true, en: `What is this?  (It is ${W[w].yo}, ${W[w].en}.)`, tell: !s.who ? d.tell ?? 'Ask one child. They may think first, or not know: both are good answers, when they say them in Yorùbá.' : { ronu: `Give ${n} time. Count to three on your fingers, then ask again.`, mo: `Nod and smile: that was a good answer too. Then a friend helps.`, ni: `${n} says it aloud. Then show the picture.` }[s.said] ?? `Ask ${n}, and wait. ${n} says an answer in Yorùbá and touches it.`,
        more: [s.who && s.said === 'mo' && x.users.length > 1 && show], next: !x.users.length ? show : !s.who ? give(`Ask ${x.name(c)}`) : s.said === 'mo' && x.users.length > 1 ? give(`${x.name(c)} helps`) : show }; } },
};
