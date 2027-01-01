// The yards. guide: with Show me first on, this yard is shown step by step, because a new kind of sentence begins here. map: # wall, . ground, G the gate, P you, T tree, B table, F food; the other letters are named in signs and animals. Every sentence they can make is in LINES.
import { WHO } from '../units/sets.js';
const cap = (t) => t[0].toUpperCase() + t.slice(1), up = (o) => cap(o.en);
/** Who can do what here: the classes' own pattern “… ń …” and “… wà …” (units/sets.js, what-is-he-doing and where-is-it) */
const DO = [['sùn', 'is sleeping'], ['sáré', 'is running'], ['jẹun', 'is eating']], AT = [['lórí igi', 'is in the tree'], ['lábẹ́ igi', 'is under the tree'], ['lórí tábìlì', 'is on the table'], ['lábẹ́ tábìlì', 'is under the table']];
export const BEASTS = ['ajaD', 'ewure', 'ologbo'];
export const LINES = [
  ...BEASTS.flatMap((k) => { const w = WHO[k]; return [...DO.map(([v, en]) => ({ yo: `${cap(w.yo)} ń ${v}.`, en: `${up(w)} ${en}.`, signs: [w.yo, 'ń', v], who: k, does: v })), ...AT.map(([p, en]) => ({ yo: `${cap(w.yo)} wà ${p}.`, en: `${up(w)} ${en}.`, signs: [w.yo, 'wà', p], who: k, does: `wà ${p}` }))]; }),
  { yo: 'Ebi ń pa mí.', en: 'I am hungry.', signs: ['ebi', 'ń', 'pa', 'mí'], who: 'mí', does: 'ebi' },
];
/** What one sign means by itself, for a touch */
export const MEANS = { ajá: 'dog', 'ewúrẹ́': 'goat', 'ológbò': 'cat', 'ń': 'happening now', 'sùn': 'sleep', 'sáré': 'run', 'jẹun': 'eat', 'wà': 'be somewhere', 'lórí igi': 'in the tree', 'lábẹ́ igi': 'under the tree', 'lórí tábìlì': 'on the table', 'lábẹ́ tábìlì': 'under the table', ebi: 'hunger', pa: 'kill', 'mí': 'me' };
export const YARDS = [
  { name: 'The dog in the gate', guide: 1, hint: 'The dog won’t let you through. Push a sign into the empty place.', signs: { a: 'ajá', n: 'ń', s: 'sùn', r: 'sáré' }, animals: { D: 'ajaD' }, map: ['###G###', '###D###', '.......', '.an....', '...s.r.', '.......', '....P..'] },
  { name: 'Who is in the way?', hint: 'Two animals, and one of them is in your way.', signs: { a: 'ajá', e: 'ewúrẹ́', n: 'ń', s: 'sùn' }, animals: { D: 'ajaD', E: 'ewure' }, map: ['###G###', '###E###', '.......', '.a....D', '..ns...', '.e.....', '....P..'] },
  { name: 'One plate of food', hint: 'There is food for one. Who should have it?', signs: { a: 'ajá', e: 'ewúrẹ́', n: 'ń', j: 'jẹun' }, animals: { D: 'ajaD', E: 'ewure' }, map: ['###G###', '###E###', '.......', '.a...F.', '..n....', '.e..j.D', '...P...'] },
  { name: 'The tree by the gate', guide: 1, hint: 'The cat has to go somewhere else.', signs: { c: 'ológbò', w: 'wà', u: 'lórí igi', v: 'lábẹ́ igi' }, animals: { C: 'ologbo' }, map: ['#######', '####T##', '...C..G', '...####', '.w.....', '..c.uv.', '...P...'] },
  { name: 'Yam in the gate', guide: 1, hint: 'You could eat your way out, if only you were hungry.', signs: { b: 'ebi', n: 'ń', p: 'pa', m: 'mí' }, animals: {}, map: ['###G###', '###F###', '.......', '.b...m.', '..np...', '.m...b.', '...P...'] },
  { name: 'One ń for two sentences', hint: 'The dog is asleep, so you can step over it. But look what is behind it.', signs: { a: 'ajá', n: 'ń', s: 'sùn', b: 'ebi', p: 'pa', m: 'mí', w: 'wà', t: 'lórí tábìlì' }, animals: { D: 'ajaD' }, map: ['###G###', '###F###', '###D###', '.......', '.ans.b.', '....pm.', '..wt...', 'B..P...'],
    plan: '1,3 down 1,4 down 1,4 right 3,3 down 6,4 left 5,4 left 4,4 left 2,3 down 3,2 up' }, // one way out, where a program would need too long to find the shortest
];
