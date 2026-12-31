// A word made of smaller words. The pieces stand on their cards from the beginning to the end, and under them are three lines, for the low, the middle and the high voice. One child guesses aloud
// what the pieces make (ph 0; nobody can join yet). The next child joins them (ph 1): the letters of each piece come down onto the lines, and when the last one is there, the letters that are lost
// fall away and the others and their tones move together into the new word (join.js). Then its picture comes. Touching the lines shows it again, on that screen only; the teacher can show it to all.
// then: the next word, often with the new one as a piece.
import { el, button, pic, bounce } from '../ui.js';
import { art as painted } from '../people.js';
import { picOf } from '../pieces.js';
import { strip, JOIN_MS } from '../join.js';
const steps = (d) => [d, ...(d.then ?? [])], partsNow = (s) => { const d = window.__deck.lesson.slides[window.__deck.S.i]; return steps(d)[s.q].parts.length; };
const drawing = (name) => el('span', { className: 'pic', innerHTML: `<img src="${painted(name)}" alt="" draggable="false">` });
const kindOf = ([y, , kind]) => kind ?? (/^(olù|oní|a|à|ì|ò|è|ẹ̀|ọ̀|má|ní|mi|ẹ|ẹ kú)$/.test(y) ? 'p' : 'n');
export const kinds = {
  build: { turns: 'one', start: () => ({ who: null, q: 0, n: 1, k: 0, ph: 0, r: 0 }), pass(s) { if (s.n >= partsNow(s)) { s.n = 1; s.ph = 0; } },
    build(box, d, x) {
      const L = steps(d), head = el('h1'), task = el('p', { className: 'task' }), row = el('div', { className: 'pieces' }), way = el('div', { className: 'way' }), whole = el('div', { className: 'whole' }); box.append(head, task, el('div', { className: 'work' }, el('div', { className: 'from' }, row, way), whole));
      let q = null, ps = [], J = null, down = 0, r0 = 0, shown = null, wait = 0, first = true;
      const art = (y, en) => { const id = picOf(y, en); return !id ? el('span', { className: 'pic' }) : id[0] === '=' ? drawing(id.slice(1)) : pic(id); };
      const set = (r) => { ps = r.parts.map((p, i) => { const b = button('', () => { if (x.may() && (x.lead || x.s.ph) && i === x.s.n) x.wish({ n: i }); }, 'piece ' + kindOf(p)); b.append(art(p[0], p[1]), el('b', { lang: 'yo', textContent: p[0] }), el('small', { textContent: p[1] })); return b; });
        row.replaceChildren(...ps.flatMap((b, i) => (i ? [el('i', { className: 'plus', textContent: r.sign ?? '+' }), b] : [b]))); row.dataset.n = ps.length; J = strip(r.parts.map((p) => p[0]), r.whole, r.parts.map(kindOf), ps.map((b) => b.querySelector('b'))); way.replaceChildren(J.e); way.setAttribute('aria-label', ''); down = 0; shown = null; };
      const result = (r, on) => { if (shown === on) return; shown = on; box.classList.toggle('shown', on); if (!on) { whole.replaceChildren(el('span', { className: 'mystery', textContent: '?' })); return; } whole.replaceChildren(r.w ? pic(r.w) : drawing(r.draw), el('div', {}, el('p', { className: 'is', lang: 'yo', textContent: r.whole }), el('p', { className: 'en', textContent: r.en }), r.why ? el('p', { className: 'why', textContent: r.why }) : '')); };
      const come = (r) => { if (!row.isConnected) return; result(r, true); x.sound.right(); bounce(whole); };
      way.onclick = () => { const s = x.s, r = L[s.q ?? 0]; if (s.n >= r.parts.length && shown) { x.sound.whoosh(); J.merge(); } };
      const size = new ResizeObserver(() => J?.draw()); size.observe(box);
      return { update(s) { const r = L[s.q ?? 0], done = s.n >= r.parts.length, to = done || s.ph ? s.n : 0; if (q !== s.q) { q = s.q; set(r); if (first) r0 = s.r ?? 0; }
        const mine = x.mine(s), who = s.who ? x.name(s.who) : ''; head.textContent = r.title || d.title; box.classList.toggle('done', done); if (done) box.classList.remove('mine');
        /* what is to be done now, and by whom */ task.textContent = done ? 'Touch the lines to see it again' : !s.ph ? (mine ? 'Your guess! What do they make? Say it aloud' : who ? `${who} is guessing. What do you think?` : 'What do they make together?') : mine ? 'Your turn! Touch the next piece' : who ? `${who} joins them. Is the guess right?` : 'Join them and see';
        ps.forEach((b, i) => { b.classList.toggle('joined', i < to); b.classList.toggle('next', !!s.ph && i === s.n); b.disabled = !(x.may(s) && (x.lead || s.ph) && i === s.n); });
        if (first || to < down) { clearTimeout(wait); J.set(to, done); result(r, done); requestAnimationFrame(() => J.draw()); setTimeout(() => J.draw(), 400); }
        else if (to > down) { x.sound.pop(); result(r, false); J.to(to, done, () => come(r)); if (done) wait = setTimeout(() => x.sound.whoosh(), 1300); }
        else if (done && (s.r ?? 0) !== r0) { x.sound.whoosh(); J.merge(); } else if (shown === null) { J.set(to, done); result(r, done); }
        down = to; r0 = s.r ?? 0; first = false; }, stop() { clearTimeout(wait); size.disconnect(); } }; },
    wish(s, from, a, d, x) { if (a.n !== s.n || s.n >= steps(d)[s.q].parts.length || (!s.ph && from !== x.me.id)) return false; s.ph = 1; s.n++; s.k++; s.did = 1; },
    strip(s, d, x) { const L = steps(d), r = L[s.q], done = s.n >= r.parts.length, more = s.q < L.length - 1, part = (n) => ({ say: r.parts.slice(0, n).map((p) => p[0]), en: r.parts.slice(0, n).map((p) => p[1]).join(r.sign === '' ? ', ' : ` ${r.sign ?? '+'} `) }), c = x.nextChild(s), who = s.who ? x.name(s.who) : '', g = x.nextChild({ who: s.last }), guesser = s.who, answer = `(It is ${r.whole}, ${r.en}.)`, join = ['Join the next piece', () => x.change((t) => { t.ph = 1; t.n++; t.k++; })];
      if (done) return { say: [r.whole], en: r.en, tell: r.tell ?? 'Say the pieces slowly, then the whole word at its normal speed. Everybody says it. Who guessed it?', next: more ? ['Next word', () => x.change((t) => { t.q++; t.n = 1; t.ph = 0; t.who = null; })] : ['Next slide ›', () => window.__deck.go(window.__deck.S.i + 1)], more: [['Show it again', () => x.change((t) => { t.r = (t.r ?? 0) + 1; })]] };
      if (!s.ph) return { ...part(r.parts.length), tell: s.who ? `${who} guesses aloud: the Yorùbá word, or what it means. Every guess is good; do not say yet if it is right. ${answer}` : `Say each piece and what it means. Then one child guesses, and the next child joins them. ${answer}`, next: !x.users.length ? join : s.who ? [`${x.name(c)} joins them`, () => x.give(c, (t) => { t.last = guesser; t.ph = 1; })] : [`${x.name(g)} guesses`, () => x.give(g)] };
      return { ...part(s.n + 1), tell: `${who ? who + ' touches' : 'Touch'} the next piece. Say each piece as it comes down.`, next: join }; } },
};
