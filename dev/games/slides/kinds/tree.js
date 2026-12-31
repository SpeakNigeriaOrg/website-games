// A family tree. First each person is shown and named; then the names go away, the teacher says who, and everybody touches that person.
import { el, button, yo, bounce, confetti, plain } from '../ui.js';
import { art } from '../people.js';
import { TREES } from '../family.js';
const fresh = { got: 0, done: false, tally: {} };
/** meet: those who are introduced, one by one (none: straight to the questions); calls: whom the teacher asks for */
const of = (d) => { const T = TREES[d.tree], P = Object.fromEntries(T.people.map(([id, name, en, face, x, y]) => [id, { id, name, en, face, x, y }])); return { T, P, meet: d.meet ?? [], calls: d.calls }; };
/** everybody has been introduced and the questions have begun */
const ready = (d, s) => !d.meet?.length || !!s.asked;
function lines(T, P) { let s = ''; for (const [a, b, kids] of T.links) { const A = P[a], B = P[b], x = B ? (A.x + B.x) / 2 : A.x, y = A.y, low = P[kids[0]].y, mid = low - (low - y) * .36; if (B) s += `M${A.x} ${y}H${B.x}`; s += `M${x} ${y}V${mid}`; for (const k of kids) s += `M${x} ${mid}H${P[k].x}V${P[k].y}`; } return s; }
export const kinds = {
  tree: { keeps: true, start: () => ({ m: 0, q: 0, r: 0, lit: [], ...fresh }), enter(s) { if (!s.done) { s.got = 0; s.r++; } },
    build(box, d, x) { const { T, P, meet, calls } = of(d), head = el('h1'), field = el('div', { className: 'kin', css: { '--size': T.size } }), foot = el('p', { className: 'foot2' }); let mine = null, key = '', done = null, m = null;
      field.innerHTML = `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${lines(T, P)}"/></svg>`;
      const B = Object.values(P).map((p, i) => { const b = button('', () => { if (x.lead || x.s.done || !ready(d, x.s)) return; mine = p.id; x.sound.tap(); bounce(b); x.wish({ r: x.s.r, w: p.id }); x.draw(); }, 'kinder' + (p.id === T.me ? ' me' : ''), { ariaLabel: 'Person ' + (i + 1), css: { left: p.x + '%', top: p.y + '%' } }); b.dataset.w = p.id; b.append(el('span', { className: 'portrait', css: { 'background-image': `url("${art('face-' + p.face)}")` } }), yo(p.name, 'b', 'yo')); field.append(b); return [p, b]; }); box.append(head, field, foot);
      return (s) => { const meeting = !ready(d, s), last = meeting ? meet[s.m - 1] : null, right = calls[s.q], all = s.lit.length === calls.length; if (key !== s.q + '/' + s.r) { key = s.q + '/' + s.r; mine = null; }
        head.textContent = meeting ? d.title ?? 'Who is in the family?' : all ? 'We know the whole family!' : s.done ? 'It is…' : 'Listen! Who is it?';
        for (const [p, b] of B) { const known = !meet.includes(p.id) || meet.indexOf(p.id) < s.m, lit = s.lit.includes(p.id); b.classList.toggle('unmet', !known); b.classList.toggle('now', meeting ? p.id === last : s.done && p.id === right); b.classList.toggle('named', meeting ? known : lit || p.id === T.me); b.disabled = meeting || x.lead || s.done; b.setAttribute('aria-pressed', !meeting && !s.done && mine === p.id); b.querySelector('.count')?.remove(); if (!meeting && s.done && s.tally[p.id]) b.append(el('span', { className: 'count', textContent: s.tally[p.id] })); }
        const said = meeting ? last : s.done ? right : null; foot.replaceChildren(...(said ? [yo(P[said].name, 'b', 'yo'), ' ' + P[said].en] : [meeting ? '' : mine ? 'You can still change it.' : `${s.got} answered`]));
        if (m !== null && m !== s.m && last) { x.sound.pop(); bounce(B.find(([p]) => p.id === last)[1]); } m = s.m;
        if (s.done && done === false) { x.sound[mine && mine !== right ? 'oops' : 'right'](); bounce(B.find(([p]) => p.id === right)[1]); if (all) { confetti(box); x.sound.win(); } } done = s.done; }; },
    wish(s, from, a, d, x) { const { P } = of(d); if (s.done || !ready(d, s) || a.r !== s.r || !P[a.w]) return false; x.answers.set(from, a.w); s.got = x.answers.size; },
    strip(s, d, x) { const { P, meet, calls } = of(d), n = calls.length; if (s.m < meet.length) { const p = P[meet[s.m - 1]]; return { say: p?.name, en: p?.en, tell: p ? 'Say it. The children say it after you.' : d.tell ?? 'Show the people one by one, and say who each one is.', next: [s.m ? 'Next person' : 'Show the first person', () => x.change((t) => { t.m++; })] }; }
      if (meet.length && !s.asked) { const p = P[meet.at(-1)]; return { say: p.name, en: p.en, tell: 'Now the names go away. You say who, and everybody touches that person.', next: ['Ask the first one', () => x.change((t) => { t.asked = 1; })] }; }
      const w = calls[s.q]; return { say: P[w].name, en: P[w].en, tell: s.done ? 'Everybody says it together.' : `Say it two or three times. ${x.answers.size} of ${x.users.length} have answered.`, seen: [...x.answers].map(([id, v]) => [x.name(id), v === w, id]), next: !s.done ? ['Show the answer', () => x.change((t) => { t.done = true; t.lit = [...t.lit, w]; t.tally = {}; for (const v of x.answers.values()) t.tally[v] = (t.tally[v] ?? 0) + 1; })] : s.q + 1 < n ? [`Ask the next one (${s.q + 2} of ${n})`, () => onward(x)] : null }; } },
};
const onward = (x) => x.change((t) => { x.answers.clear(); Object.assign(t, fresh, { q: t.q + 1, r: t.r + 1 }); });
