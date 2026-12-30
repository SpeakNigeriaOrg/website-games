// The small words for people: I, you, he, she, we, they. A girl speaks. Whom she means stands in the light and does it. persons: a child chooses the small word and what is done; meant: the teacher says a sentence, and the class finds the one picture that fits.
// mode: 'sub' mò ń jó, I am dancing; 'mine' ìwé mi, my book; 'obj' olùkọ́ fún mi ní ìwé, the teacher gave me a book.
import { el, button, pic, bounce, confetti, mixed, sentence, yo } from '../ui.js';
import { strip } from '../people.js';
import { TALL, STRIPS } from '../art/meta.js';
import { W } from '../words.js';
import { fresh, reveal, onward, enter, count, seen } from './scene.js';
import { verb } from './say.js';
/** near: the girl who speaks and those she speaks to; far: others, further away; lit: the ones she means */
export const WHO = {
  mo: { near: ['child', 'friend'], lit: ['child'], sub: 'Mo', strong: 'Èmi', mine: 'mi', obj: 'mi', en: ['I', 'am', 'my', 'me'] },
  o: { near: ['child', 'friend'], lit: ['friend'], sub: 'O', strong: 'Ìwọ', mine: 'rẹ', obj: 'ẹ', en: ['You', 'are', 'your', 'you'] },
  oo: { near: ['child', 'mum'], far: ['friend'], lit: ['friend'], sub: 'Ó', strong: 'Òun', mine: 'rẹ̀', obj: 'un', en: ['He', 'is', 'his', 'him'], chip: ['he, she, it', 'his, her', 'him, her'] },
  a: { near: ['child', 'friend', 'mum'], lit: ['child', 'friend'], sub: 'A', strong: 'Àwa', mine: 'wa', obj: 'wa', en: ['We', 'are', 'our', 'us'] },
  e: { near: ['child', 'mum', 'dad'], lit: ['mum', 'dad'], sub: 'Ẹ', strong: 'Ẹ̀yin', mine: 'yín', obj: 'yín', en: ['You', 'are', 'your', 'you'], chip: ['you all', 'your (you all)', 'you all'] },
  won: { near: ['child', 'friend'], far: ['mum', 'dad'], lit: ['mum', 'dad'], sub: 'Wọ́n', strong: 'Àwọn', mine: 'wọn', obj: 'wọn', en: ['They', 'are', 'their', 'them'] },
  // one older person is spoken to, and spoken of, as if there were many
  e1: { near: ['child', 'grandma'], lit: ['grandma'], sub: 'Ẹ', strong: 'Ẹ̀yin', mine: 'yín', obj: 'yín', en: ['You', 'are', 'your', 'you'], chip: ['you, Grandma', 'your, Grandma', 'you, Grandma'] },
  won1: { near: ['child', 'friend'], far: ['grandpa'], lit: ['grandpa'], sub: 'Wọ́n', strong: 'Àwọn', mine: 'wọn', obj: 'wọn', en: ['He', 'is', 'his', 'him'], chip: ['he: Grandpa', 'his: Grandpa’s', 'him: Grandpa'] },
};
/** mo, o, a and ẹ go down before ń: mò ń, ò ń, à ń, ẹ̀ ń (so the dictionary writes them); ó and wọ́n stay up */
export const lower = (p) => ({ Mo: 'Mò', O: 'Ò', A: 'À', Ẹ: 'Ẹ̀' })[p] ?? p;
const the = (v) => W[v].en.split(',')[0], some = (v) => (/s$/.test(the(v)) ? '' : 'a ') + the(v);
export const told = (m, p, v) => { const R = WHO[p]; return m === 'mine' ? [{ w: v }, R.mine] : m === 'obj' ? [{ n: 'Olùkọ́' }, { v: 'fún' }, R.obj, 'ní', { w: v }, '.'] : [lower(R.sub), 'ń', ...verb(v), '.']; };
export const toldEn = (m, p, v) => { const [I, am, my, me] = WHO[p].en; return m === 'mine' ? `${my} ${the(v)}` : m === 'obj' ? `The teacher gave ${me} ${some(v)}.` : `${I} ${am} ${W[v].ing}.`; };
const small = (m, p) => WHO[p][m] , smallEn = (m, p) => { const i = m === 'mine' ? 1 : m === 'obj' ? 2 : 0; return WHO[p].chip?.[i] ?? (p === 'mo' && !i ? 'I' : WHO[p].en[[0, 2, 3][i]].toLowerCase()); };
const GAP = .84, FAR = .8;
/** the scene. live: they move */
export function talkers(m, p, v, live) {
  const R = WHO[p], far = R.far ?? [], box = el('div', { className: 'talkers' }), wide = (R.near.length - 1) * GAP + (far.length ? 1.05 + (far.length - 1) * GAP * FAR : 0), tall = (Math.max(R.near.length, far.length * FAR) - 1) * GAP; // on a tall picture the others stand higher up, not further along
  box.style.setProperty('--span', wide + .86); box.style.setProperty('--spant', tall + .86); if (m !== 'sub') box.classList.add('with'); const runs = [], at = [];
  const put = (who, x, X, far) => { const lit = R.lit.includes(who) && (far || !R.far), k = far ? FAR : 1, e = el('div', { className: 'talker' + (lit ? ' inlight' : '') + (far ? ' far' : '') }), pose = !lit ? (who === 'child' ? 'talk' : 'listen') : m === 'sub' && v ? W[v].act : m === 'sub' ? 'smile' : 'laugh', [n, ms] = STRIPS[pose], i = el('i');
    e.style.cssText = `--x:${x - wide / 2};--xt:${X};--t:${TALL[who] * k}`; Object.assign(i.style, { backgroundImage: `url("${strip(pose, who)}")`, backgroundSize: n * 100 + '% 100%' }); e.append(i); box.append(e); if (lit) at.push([x - wide / 2, TALL[who] * k, X]);
    if (live && !matchMedia('(prefers-reduced-motion: reduce)').matches) runs.push(i.animate([...Array(n).keys(), n - 1].map((q, j) => ({ backgroundPosition: q * 100 / (n - 1) + '% 0', offset: j / n, easing: 'steps(1, end)' })), { duration: n * ms, iterations: Infinity })); };
  far.forEach((w, i) => put(w, (R.near.length - 1) * GAP + 1.05 + i * GAP * FAR, (i - (far.length - 1) / 2) * GAP * FAR, true)); R.near.forEach((w, i) => put(w, i * GAP, (i - (R.near.length - 1) / 2) * GAP));
  const mean = (i) => at.reduce((a, t) => a + t[i], 0) / at.length, mid = mean(0), midT = mean(2), wideLit = at.at(-1)[0] - at[0][0] + .95 * (R.far ? FAR : 1), glow = el('div', { className: 'beam' + (R.far ? ' far' : '') }); glow.style.cssText = `--x:${mid};--xt:${midT};--w:${Math.abs(wideLit)}`; box.prepend(glow);
  if (m !== 'sub' && v) { const t = el('div', { className: 'theirs' + (R.far ? ' far' : '') }, pic(v)); t.style.cssText = `--x:${mid};--xt:${midT};--t:${Math.max(...at.map((a) => a[1]))}`; box.append(t); if (live) bounce(t.firstChild); const left = R.lit.includes('child'); t.style.setProperty('--xo', left ? -wide / 2 - .98 : wide / 2 + .98); box.style.setProperty('--shift', left ? .56 : -.56); }
  const say = el('span', { className: 'mouth', textContent: '💬' }); say.style.cssText = `--x:${-wide / 2};--xt:${-(R.near.length - 1) / 2 * GAP}`; box.append(say);
  return { e: box, stop: () => runs.forEach((r) => r.cancel()) };
}
export const kinds = {
  // d: { mode, set: the small words, things: verbs or things }
  persons: { turns: true, start: () => ({ who: null, p: null, v: null, k: 0 }), pass(s) { s.p = s.v = null; },
    build(box, d, x) { const m = d.mode ?? 'sub', art = el('div', { className: 'art' }), side = el('div', { className: 'words' }), head = el('p', { className: 'turn' }), line = el('div', { className: 'made' }); let T = null, k = null;
      const pick = (key, ids, c, name) => el('div', { className: 'choices ' + c, data: { n: ids.length } }, ids.map((id) => { const b = button('', () => { if (x.may()) x.wish({ [key]: id }); }, 'choice'); b.dataset.w = id; b.append(...name(id)); return b; })), A = pick('p', d.set, 'p', (id) => [yo([small(m, id)]), el('small', { textContent: smallEn(m, id) })]), B = pick('v', d.things, m === 'sub' ? 'v' : 'n', (id) => [yo(m === 'sub' ? verb(id) : [{ w: id }]), el('small', { textContent: the(id) })]); side.append(head, line, A, B); box.append(art, side);
      return { update(s) { head.textContent = x.whose(s) || d.title; for (const b of side.querySelectorAll('.choice')) { b.disabled = !x.may(s); b.setAttribute('aria-pressed', [s.p, s.v].includes(b.dataset.w)); } const full = s.p && s.v; line.replaceChildren(full ? sentence(told(m, s.p, s.v), 'h1') : yo([s.p ? small(m, s.p) + ' …' : '…'], 'h1', 'yo'), el('p', { className: 'en', textContent: full ? toldEn(m, s.p, s.v) : s.p ? smallEn(m, s.p) : '' }));
          const key = s.p + '/' + s.v + '/' + s.k; if (key !== k) { T?.stop(); T = talkers(m, s.p ?? d.set[0], s.v, true); art.replaceChildren(T.e); T.e.classList.toggle('idle', !s.p); if (k !== null && full) { x.sound.pop(); bounce(line); } k = key; } }, stop: () => T?.stop() }; },
    wish(s, from, a, d) { if (d.set.includes(a.p)) s.p = a.p; else if (d.things.includes(a.v)) s.v = a.v; else return false; if (s.p && s.v) { s.k++; s.did = 1; } },
    strip(s, d, x) { const m = d.mode ?? 'sub', left = d.set.filter((p) => !(s.shown ?? []).includes(p)), full = s.p && s.v, show = left.length && !(s.who) ? [s.shown?.length ? 'Show the next word' : 'Show the first word', () => x.change((t) => { t.p = left[0]; t.v = d.things[(d.set.length - left.length) % d.things.length]; t.shown = [...(t.shown ?? []), left[0]]; t.k++; })] : null;
      return { say: full ? told(m, s.p, s.v) : null, en: full ? toldEn(m, s.p, s.v) : '', tell: d.tell && !full ? d.tell : full ? (d.notes?.[s.p] ? d.notes[s.p] + ' ' : '') + 'Everybody says it.' : 'The child chooses a small word and one more word, and says it.', next: show }; } },
  // calls: [{ p, v, or: [the other small word, the other verb or thing] }]
  meant: { keeps: true, start: () => ({ q: 0, r: 0, ...fresh }), enter, build(box, d, x) { const m = d.mode ?? 'sub', head = el('h1'), row = el('div', { className: 'heards' }), foot = el('p', { className: 'foot2' }); let mine = null, key = '', done = null; box.append(head, row, foot);
      return (s) => { const c = d.calls[s.q], right = c.p + '+' + c.v; if (key !== s.q + '/' + s.r) { key = s.q + '/' + s.r; mine = null; const all = [c.p, c.or[0]].flatMap((p) => [c.v, c.or[1]].map((v) => [p, v])); row.replaceChildren(...mixed(all, s.q * 7 + d.calls.length + 2).map(([p, v], i) => { const b = button('', () => { if (x.lead || x.s.done) return; mine = p + '+' + v; x.sound.tap(); bounce(b); x.wish({ r: x.s.r, p: mine }); x.draw(); }, 'heardone', { ariaLabel: 'Picture ' + (i + 1) }); b.dataset.p = p + '+' + v; b.append(talkers(m, p, v).e); return b; })); }
        head.textContent = s.done ? 'It is…' : d.title ?? 'Listen! Whom does she mean?'; for (const b of row.children) { b.disabled = x.lead || s.done; b.setAttribute('aria-pressed', !s.done && mine === b.dataset.p); b.classList.toggle('yes', s.done && b.dataset.p === right); b.classList.toggle('dull', s.done && b.dataset.p !== right); b.querySelector('.count')?.remove(); if (s.done && s.tally[b.dataset.p]) b.append(el('span', { className: 'count', textContent: s.tally[b.dataset.p] })); }
        if (s.done) foot.replaceChildren(sentence(told(m, c.p, c.v), 'b'), ' ', el('small', { textContent: toldEn(m, c.p, c.v) })); else foot.textContent = mine ? 'You can still change it.' : `${s.got} answered`;
        if (s.done && done === false) { x.sound[mine && mine !== right ? 'oops' : 'right'](); if (s.q + 1 === d.calls.length) { confetti(box); x.sound.win(); } } done = s.done; }; },
    wish(s, from, a, d, x) { if (s.done || a.r !== s.r) return false; x.answers.set(from, String(a.p)); s.got = x.answers.size; },
    strip(s, d, x) { const m = d.mode ?? 'sub', c = d.calls[s.q], right = c.p + '+' + c.v, n = d.calls.length; return { say: told(m, c.p, c.v), en: toldEn(m, c.p, c.v), tell: s.done ? 'Everybody says it together.' : `The girl on the left is speaking. Say it two or three times. ${count(x)}`, seen: seen(x, right), next: !s.done ? ['Show the answer', () => reveal(x, right)] : s.q + 1 < n ? [`Next (${s.q + 2} of ${n})`, () => onward(x)] : null }; } },
};
