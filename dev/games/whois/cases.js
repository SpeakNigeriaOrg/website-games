// Who Goes Where?: the cases, as data. Pure module; solve.js reads the meanings, app.js draws them, tools/units/whois.mjs checks them.
// Every Yorùbá sentence stands word for word in teachers/course/plan.json, units/sets.js or content/examples.json. Where we filled a class pattern with other class words,
// made: '<pattern id>' says so, and the line waits for a speaker.
//
//   kind     'give': things go to people        'put': people or animals go to places        line: the places are a line, the first one at the front
//   people   who takes part (ids of slides/art people, or of ANIMALS)        targets   what each of them ends up with: a thing or a place. tags: what a clue can say about it
//   clues    { by: who says it, yo, en, pattern, made?, mean }. mean is what the program checks:
//              { who, any: [tags], not: [tags] }   who has a target with one of the tags in any, and with none of those in not
//              { who, before: other } / { who, after: other }   nearer the front of the line than the other, or further back
//            talk: true instead of mean: somebody speaks, but it is no clue
//   answer   written down only so that the check can compare it with what solve.js finds
/** tag -> the Yorùbá that must stand in a clue that uses it, so that a meaning can never drift away from its sentence */
export const SAYS = { food: 'ebi', water: 'òǹgbẹ', bed: 'oorun', tree: 'lórí igi', undertree: 'lábẹ́ igi', table: 'lórí tábìlì', undertable: 'lábẹ́ tábìlì', dog: 'ajá', reddog: 'ajá pupa', blackdog: 'ajá dúdú', cap: 'fìlà', blackcap: 'fìlà dúdú', shoes: 'bàtà', whiteshoes: 'bàtà funfun', blackshoes: 'bàtà dúdú', red: 'nǹkan pupa', rice: 'ìrẹsì', plantain: 'dòdò', asaro: 'àsáró', beans: 'ẹ̀wà' };
export const NAMES = { child: 'ọmọ', dad: 'bàbá', mum: 'ìyá', grandma: 'ìyá ìyá', grandpa: 'bàbá bàbá', dog: 'ajá', owl: 'òwìwí', goat: 'ewúrẹ́', cat: 'ológbò' };
export const ANIMALS = ['dog', 'owl', 'goat', 'cat'];
/** What a touched word shows. Longest match first */
export const GLOSS = {
  'ebi': 'hunger', 'òǹgbẹ': 'thirst', 'oorun': 'sleep', 'ń': '…ing, now', 'pa mí': 'kill me', 'gbẹ mí': 'dry me', 'kùn mí': 'come over me',
  'mo': 'I', 'mi ò': 'I don’t', 'mi ò mọ̀': 'I don’t know', 'fẹ́': 'want', 'fẹ́ràn': 'like', 'ṣùgbọ́n': 'but', 'àti': 'and', 'nǹkan': 'something',
  'wà': 'is (in a place)', 'lórí': 'on', 'lábẹ́': 'under', 'níwájú': 'in front of', 'lẹ́yìn': 'behind', 'igi': 'tree', 'tábìlì': 'table',
  'ajá': 'dog', 'òwìwí': 'owl', 'ewúrẹ́': 'goat', 'ológbò': 'cat', 'ọmọ': 'child', 'bàbá': 'Father', 'ìyá': 'Mother', 'ìyá ìyá': 'Grandmother', 'bàbá bàbá': 'Grandfather',
  'bàtà': 'shoes', 'fìlà': 'cap', 'pupa': 'red', 'ajá pupa': 'reddish brown dog', 'dúdú': 'black', 'funfun': 'white',
  'ìrẹsì': 'rice', 'dòdò': 'fried plantain', 'àsáró': 'yam porridge', 'ẹ̀wà': 'beans',
};
const T = (id, art, ...tags) => ({ id, art, tags });
export const CASES = [
  { id: 'visitors', title: 'Three Visitors', ask: 'Give everybody what they need.', kind: 'give', place: 'room', teaching: true, people: ['child', 'mum', 'grandpa'],
    targets: [T('food', 'iyanplate', 'food'), T('water', 'waterglass', 'water'), T('bed', 'bed', 'bed')],
    clues: [
      { by: 'child', yo: 'Òǹgbẹ ń gbẹ mí.', en: 'I am thirsty.', pattern: 'feel', mean: { who: 'child', any: ['water'] } },
      { by: 'mum', yo: 'Oorun ń kùn mí.', en: 'I am sleepy.', pattern: 'feel', mean: { who: 'mum', any: ['bed'] } },
      { by: 'grandpa', yo: 'Ebi ń pa mí.', en: 'I am hungry.', pattern: 'feel', mean: { who: 'grandpa', any: ['food'] } }],
    acts: { child: ['thirsty', 'drink'], mum: ['yawn', 'sleep'], grandpa: ['hungry', 'eat'] }, answer: { child: 'water', mum: 'bed', grandpa: 'food' } },
  { id: 'yard', title: 'The Animals Got Out', ask: 'Put the animals where the messages say they are.', kind: 'put', place: 'yard', teaching: true, phone: 'uncle', people: ['owl', 'dog', 'cat', 'goat'],
    targets: [T('tree', null, 'tree'), T('undertree', null, 'undertree'), T('table', null, 'table'), T('undertable', null, 'undertable')],
    clues: [
      { by: 'uncle', yo: 'Ajá wà lórí igi.', en: 'The dog is in the tree.', pattern: 'where', mean: { who: 'dog', any: ['tree'] } },
      { by: 'uncle', yo: 'Ewúrẹ́ wà lórí tábìlì.', en: 'The goat is on the table.', pattern: 'where', mean: { who: 'goat', any: ['table'] } },
      { by: 'uncle', yo: 'Òwìwí wà lábẹ́ igi.', en: 'The owl is under the tree.', pattern: 'where', mean: { who: 'owl', any: ['undertree'] } }],
    answer: { dog: 'tree', goat: 'table', owl: 'undertree', cat: 'undertable' } },
  { id: 'pets', title: 'A New Pet', ask: 'Everybody takes home an animal they like.', kind: 'give', place: 'yard', people: ['grandma', 'child', 'mum', 'dad'],
    targets: [T('reddog', 'dogred', 'dog', 'reddog'), T('blackdog', 'dogblack', 'dog', 'blackdog'), T('whitedog', 'dogwhite', 'dog'), T('cat', 'cat')],
    clues: [
      { by: 'grandma', yo: 'Mi ò fẹ́ràn ajá.', en: 'I don’t like dogs.', pattern: 'like', made: 'like', mean: { who: 'grandma', not: ['dog'] } },
      { by: 'child', yo: 'Mo fẹ́ràn ajá, ṣùgbọ́n mi ò fẹ́ràn ajá dúdú.', en: 'I like dogs, but not black dogs.', pattern: 'but', made: 'but', mean: { who: 'child', any: ['dog'], not: ['blackdog'] } },
      { by: 'mum', yo: 'Mi ò mọ̀.', en: 'I don’t know.', pattern: 'dontknow', talk: true },
      { by: 'dad', yo: 'Mo fẹ́ ajá pupa.', en: 'I want the reddish brown dog.', pattern: 'want', mean: { who: 'dad', any: ['reddog'] } }],
    acts: { all: ['glad'] }, answer: { grandma: 'cat', child: 'whitedog', mum: 'blackdog', dad: 'reddog' } },
  { id: 'stall', title: 'The Line at the Stall', ask: 'Put everybody in line. Number 1 is at the front.', kind: 'put', line: true, place: 'market', people: ['child', 'dad', 'mum', 'grandma', 'dog'],
    targets: [1, 2, 3, 4, 5].map((n) => T('p' + n, null)),
    clues: [
      { by: 'child', yo: 'Ìyá ìyá wà lẹ́yìn ajá.', en: 'Grandmother is behind the dog.', pattern: 'where', made: 'where', mean: { who: 'grandma', after: 'dog' } },
      { by: 'grandma', yo: 'Ọmọ wà níwájú bàbá.', en: 'The child is in front of Father.', pattern: 'where', mean: { who: 'child', before: 'dad' } },
      { by: 'mum', yo: 'Ajá wà lẹ́yìn bàbá.', en: 'The dog is behind Father.', pattern: 'where', made: 'where', mean: { who: 'dog', after: 'dad' } },
      { by: 'dad', yo: 'Ìyá wà níwájú ọmọ.', en: 'Mother is in front of the child.', pattern: 'where', made: 'where', mean: { who: 'mum', before: 'child' } }],
    acts: { all: ['wave'] }, answer: { mum: 'p1', child: 'p2', dad: 'p3', dog: 'p4', grandma: 'p5' } },
  { id: 'clothes', title: 'Caps and Shoes', ask: 'Give everybody something they want.', kind: 'give', place: 'market', people: ['grandma', 'dad', 'grandpa', 'mum', 'child'],
    targets: [T('redcap', 'capred', 'cap', 'red'), T('blackcap', 'capblack', 'cap', 'blackcap'), T('redshoes', 'shoesred', 'shoes', 'red'), T('blackshoes', 'shoesblack', 'shoes', 'blackshoes'), T('whiteshoes', 'shoeswhite', 'shoes', 'whiteshoes')],
    clues: [
      { by: 'grandma', yo: 'Mo fẹ́ràn bàtà, ṣùgbọ́n mi ò fẹ́ràn bàtà funfun.', en: 'I like shoes, but not white shoes.', pattern: 'but', made: 'but', mean: { who: 'grandma', any: ['shoes'], not: ['whiteshoes'] } },
      { by: 'dad', yo: 'Mo fẹ́ nǹkan pupa.', en: 'I want something red.', pattern: 'want', made: 'want', mean: { who: 'dad', any: ['red'] } },
      { by: 'grandpa', yo: 'Mi ò mọ̀.', en: 'I don’t know.', pattern: 'dontknow', talk: true },
      { by: 'mum', yo: 'Mo fẹ́ fìlà.', en: 'I want a cap.', pattern: 'want', made: 'want', mean: { who: 'mum', any: ['cap'] } },
      { by: 'child', yo: 'Mo fẹ́ fìlà dúdú.', en: 'I want a black cap.', pattern: 'want', made: 'want', mean: { who: 'child', any: ['blackcap'] } }],
    acts: { all: ['glad'] }, answer: { child: 'blackcap', mum: 'redcap', dad: 'redshoes', grandma: 'blackshoes', grandpa: 'whiteshoes' } },
  { id: 'party', title: 'Food at the Party', ask: 'Put everybody at a dish they like. Number 1 is at the front.', kind: 'put', line: true, place: 'nightyard', buffet: true, people: ['grandpa', 'child', 'mum', 'grandma', 'dad'],
    targets: [T('p1', 'rice', 'rice'), T('p2', 'plantain', 'plantain'), T('p3', 'iyanplate'), T('p4', 'asaro', 'asaro'), T('p5', 'beans', 'beans')],
    clues: [
      { by: 'grandpa', yo: 'Mi ò fẹ́ràn ìrẹsì.', en: 'I don’t like rice.', pattern: 'like', made: 'like', mean: { who: 'grandpa', not: ['rice'] } },
      { by: 'child', yo: 'Mo fẹ́ràn dòdò àti àsáró.', en: 'I like fried plantain and yam porridge.', pattern: 'and', made: 'and', mean: { who: 'child', any: ['plantain', 'asaro'] } },
      { by: 'child', yo: 'Ìyá wà lẹ́yìn bàbá.', en: 'Mother is behind Father.', pattern: 'where', made: 'where', mean: { who: 'mum', after: 'dad' } },
      { by: 'mum', yo: 'Mi ò fẹ́ràn ẹ̀wà.', en: 'I don’t like beans.', pattern: 'like', made: 'like', mean: { who: 'mum', not: ['beans'] } },
      { by: 'grandma', yo: 'Ọmọ wà níwájú bàbá.', en: 'The child is in front of Father.', pattern: 'where', mean: { who: 'child', before: 'dad' } },
      { by: 'dad', yo: 'Ebi ń pa mí!', en: 'I am hungry!', pattern: 'feel', talk: true }],
    acts: { all: ['dance'] }, answer: { grandma: 'p1', child: 'p2', dad: 'p3', mum: 'p4', grandpa: 'p5' } },
];

// ---- a practice round before each case: the same things and places, other words or other people, and every sentence with its English. The case itself then comes without any.
const swap = (to) => (c) => { const w = (x) => to[x] ?? x, keys = (o) => o && Object.fromEntries(Object.entries(o).map(([k, v]) => [w(k), v])); return { clues: c.clues.map((q) => ({ ...q, by: w(q.by), ...(q.mean && { mean: { ...q.mean, who: w(q.mean.who) } }) })), acts: keys(c.acts), answer: keys(c.answer) }; };
const is = (by, yo, en, pattern, mean, made) => ({ by, yo, en, pattern, mean, ...(made && { made: pattern }) });
const DRILLS = {
  visitors: swap({ child: 'grandpa', grandpa: 'mum', mum: 'child' }),
  yard: () => ({ clues: [is('uncle', 'Ológbò wà lórí igi.', 'The cat is in the tree.', 'where', { who: 'cat', any: ['tree'] }), is('uncle', 'Ajá wà lábẹ́ tábìlì.', 'The dog is under the table.', 'where', { who: 'dog', any: ['undertable'] }), is('uncle', 'Ewúrẹ́ wà lábẹ́ igi.', 'The goat is under the tree.', 'where', { who: 'goat', any: ['undertree'] })], answer: { cat: 'tree', dog: 'undertable', goat: 'undertree', owl: 'table' } }),
  pets: swap({ grandma: 'dad', dad: 'child', child: 'mum', mum: 'grandma' }),
  stall: () => ({ clues: [is('child', 'Bàbá wà lẹ́yìn ajá.', 'Father is behind the dog.', 'where', { who: 'dad', after: 'dog' }, 1), is('grandma', 'Ìyá wà lẹ́yìn bàbá.', 'Mother is behind Father.', 'where', { who: 'mum', after: 'dad' }, 1), is('mum', 'Ọmọ wà lẹ́yìn ìyá ìyá.', 'The child is behind Grandmother.', 'where', { who: 'child', after: 'grandma' }, 1), is('dad', 'Ìyá wà níwájú ìyá ìyá.', 'Mother is in front of Grandmother.', 'where', { who: 'mum', before: 'grandma' }, 1)], answer: { dog: 'p1', dad: 'p2', mum: 'p3', grandma: 'p4', child: 'p5' } }),
  clothes: (c) => { const o = swap({ grandma: 'dad', dad: 'grandpa', grandpa: 'mum', mum: 'child', child: 'grandma' })(c); return { ...o, clues: o.clues.map((q) => q.pattern === 'but' ? is('dad', 'Mo fẹ́ bàtà dúdú.', 'I want black shoes.', 'want', { who: 'dad', any: ['blackshoes'] }, 1) : q) }; },
  party: () => ({ clues: [is('mum', 'Mo fẹ́ràn ìrẹsì.', 'I like rice.', 'like', { who: 'mum', any: ['rice'] }), is('dad', 'Mo fẹ́ràn àsáró.', 'I like yam porridge.', 'like', { who: 'dad', any: ['asaro'] }, 1), is('child', 'Mo fẹ́ràn ẹ̀wà.', 'I like beans.', 'like', { who: 'child', any: ['beans'] }, 1), is('grandma', 'Mi ò fẹ́ràn dòdò.', 'I don’t like fried plantain.', 'like', { who: 'grandma', not: ['plantain'] }), is('grandpa', 'Ọmọ wà lẹ́yìn bàbá.', 'The child is behind Father.', 'where', { who: 'child', after: 'dad' })], answer: { mum: 'p1', grandpa: 'p2', grandma: 'p3', dad: 'p4', child: 'p5' } }),
};
export const PRACTICE = CASES.map((c) => ({ ...c, ...DRILLS[c.id](c), teaching: true, practice: true }));
