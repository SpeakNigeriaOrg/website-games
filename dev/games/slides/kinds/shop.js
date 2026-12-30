// At the market. The teacher says what they want to buy; every child fills a basket of their own, and then the baskets are compared with the list. lists: what is asked for, one to three things each; items: what lies on the stall.
import { el, button, pic, bounce, wobble, confetti, sentence, wordYo } from '../ui.js';
import { W } from '../words.js';
import { art as painted } from '../people.js';
import { fresh, reveal, onward, enter, count, seen } from './scene.js';
const MANY = { osan_: 'oranges', mangoro: 'mangoes', ogede: 'bananas', kasu: 'cashew fruit', opeoyinbo: 'a pineapple', apu: 'apples', bara: 'a watermelon', ibepe: 'a pawpaw', agbon_: 'a coconut', osanwewe: 'limes', awusa: 'walnuts', agbalumo: 'star apples', igba_: 'garden eggs', obi_: 'kola nuts', efo: 'leafy vegetables' };
const key = (L) => [...L].sort().join('+');
const list = (L) => L.flatMap((w, i) => [i === 0 ? '' : i === L.length - 1 ? 'àti' : ',', { w }]).filter(Boolean);
const wish = (L) => ['Mo', { v: 'fẹ́' }, { v: 'ra' }, ...list(L), '.'], en = (L, d) => `I want to buy ${L.map((w) => d.en?.[w] ?? MANY[w] ?? W[w].en.split(',')[0]).join(', ').replace(/, ([^,]*)$/, ' and $1')}.`;
export const kinds = {
  shop: { keeps: true, start: () => ({ q: 0, r: 0, ...fresh }), enter, build(box, d, x) { let mine = new Set(), at = '', done = null; const head = el('h1'), foot = el('p', { className: 'foot2' }), inside = el('div', { className: 'bought' }), bag = el('div', { className: 'mybasket' }, el('img', { src: painted('basket'), alt: '', draggable: false }), inside);
      const T = d.items.map((w, i) => { const b = button('', () => { if (x.lead || x.s.done) return; if (mine.has(w)) mine.delete(w); else if (mine.size >= 4) { wobble(bag); x.sound.oops(); return; } else mine.add(w); x.sound.pop(); bounce(b); x.wish({ r: x.s.r, p: key(mine) }); x.draw(); }, 'ware', { ariaLabel: 'Thing ' + (i + 1) }); b.dataset.w = w; b.append(pic(w), wordYo(w, 'b')); return b; });
      box.append(head, el('div', { className: 'stall' }, el('div', { className: 'awning' }), el('div', { className: 'wares', data: { n: T.length } }, T)), bag, foot);
      return (s) => { const L = d.lists[s.q], k = s.q + '/' + s.r; if (at !== k) { at = k; mine = new Set(); } const here = s.done ? L : [...mine]; head.textContent = s.done ? 'In the basket are…' : x.lead ? 'They are filling their baskets' : d.title ?? 'Listen! What does the teacher want to buy?';
        for (const b of T) { const w = b.dataset.w; b.disabled = x.lead || s.done; b.setAttribute('aria-pressed', !s.done && mine.has(w)); b.classList.toggle('right', s.done && L.includes(w)); b.classList.toggle('away', s.done && !L.includes(w)); } inside.replaceChildren(...here.map((w) => pic(w)));
        if (s.done) foot.replaceChildren(sentence(wish(L), 'b'), ' ', el('small', { textContent: en(L, d) })); else foot.textContent = x.lead ? `${s.got} answered` : mine.size ? 'Touch it again to put it back.' : 'Touch the things to buy them.';
        if (s.done && done === false) { x.sound[mine.size && key(mine) !== key(L) ? 'oops' : 'right'](); if (s.q + 1 === d.lists.length) { confetti(box); x.sound.win(); } } done = s.done; }; },
    wish(s, from, a, d, x) { if (s.done || a.r !== s.r) return false; if (a.p) x.answers.set(from, String(a.p)); else x.answers.delete(from); s.got = x.answers.size; },
    strip(s, d, x) { const L = d.lists[s.q], n = d.lists.length; return { say: wish(L), en: en(L, d), tell: s.done ? 'Everybody says what is in the basket.' : `Say it two or three times. Each child fills their own basket. ${count(x)}`, seen: seen(x, key(L)), next: !s.done ? ['Show the answer', () => reveal(x, key(L))] : s.q + 1 < n ? [`Next (${s.q + 2} of ${n})`, () => onward(x)] : null }; } },
};
