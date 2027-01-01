// The number words of the classes: how each is written, and what it is made of. 1 to 10 are the counting chant (Wiktionary); 11 to 20 come from numbers.js, the approved ones; the rest follow Wiktionary and the tables of Yorùbá numerals on Wikipedia.
import { NUMBERS } from './numbers.js';
const ONE = ['ení', 'èjì', 'ẹ̀ta', 'ẹ̀rin', 'àrún', 'ẹ̀fà', 'èje', 'ẹ̀jọ', 'ẹ̀sán', 'ẹ̀wá'], EN = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
export const COUNT = NUMBERS.slice(0, 10).map((n) => n.yo); // oókan, eéjì …: when we count things or money
const N = {}, add = (n, yo, en, of) => { N[n] = { n, yo, en, of }; };
ONE.forEach((yo, i) => add(i + 1, yo, EN[i])); NUMBERS.slice(10).forEach((t, i) => add(11 + i, t.yo, t.en, t.of));
const STEM = [1, 2, 3, 4, 5].map((k) => NUMBERS[19 - k].yo.replace('dínlógún', '')); // the last voice falls before lé and dín, as in the approved oókàndínlógún
const more = 'lé', din = 'dín';
[1, 2, 3, 4].forEach((k) => add(20 + k, STEM[k - 1] + 'lélógún', 'twenty-' + EN[k - 1], [[COUNT[k - 1], EN[k - 1]], [more, 'more than'], ['ogún', 'twenty']]));
[5, 4, 3, 2, 1].forEach((k) => add(30 - k, STEM[k - 1] + 'dínlọ́gbọ̀n', 'twenty-' + EN[9 - k], [[COUNT[k - 1], EN[k - 1]], [din, 'less'], ['ní', 'in'], ['ọgbọ̀n', 'thirty']]));
add(30, 'ọgbọ̀n', 'thirty');
add(40, 'ogójì', 'forty', [['ogún', 'twenty'], ['èjì', 'two']]); add(60, 'ọgọ́ta', 'sixty', [['ogún', 'twenty'], ['ẹ̀ta', 'three']]); add(80, 'ọgọ́rin', 'eighty', [['ogún', 'twenty'], ['ẹ̀rin', 'four']]); add(100, 'ọgọ́rùn-ún', 'one hundred', [['ogún', 'twenty'], ['àrún', 'five']]);
add(50, 'àádọ́ta', 'fifty', [['ẹ̀wá', 'ten'], [din, 'less'], ['ní', 'in'], ['ọgọ́ta', 'sixty']]); add(70, 'àádọ́rin', 'seventy', [['ẹ̀wá', 'ten'], [din, 'less'], ['ní', 'in'], ['ọgọ́rin', 'eighty']]); add(90, 'àádọ́rùn-ún', 'ninety', [['ẹ̀wá', 'ten'], [din, 'less'], ['ní', 'in'], ['ọgọ́rùn-ún', 'a hundred']]);
add(200, 'igba', 'two hundred'); add(300, 'ọ̀ọ́dúnrún', 'three hundred', [['ọgọ́rùn-ún', 'a hundred'], [din, 'less'], ['ní', 'in'], ['irinwó', 'four hundred']]); add(400, 'irinwó', 'four hundred');
add(500, 'ẹ̀ẹ́dẹ́gbẹ̀ta', 'five hundred', [['ọgọ́rùn-ún', 'a hundred'], [din, 'less'], ['ní', 'in'], ['ẹgbẹ̀ta', 'six hundred']]); add(600, 'ẹgbẹ̀ta', 'six hundred', [['igba', 'two hundred'], ['ẹ̀ta', 'three']]); add(700, 'ẹ̀ẹ́dẹ́gbẹ̀rin', 'seven hundred', [['ọgọ́rùn-ún', 'a hundred'], [din, 'less'], ['ní', 'in'], ['ẹgbẹ̀rin', 'eight hundred']]);
add(800, 'ẹgbẹ̀rin', 'eight hundred', [['igba', 'two hundred'], ['ẹ̀rin', 'four']]); add(900, 'ẹ̀ẹ́dẹ́gbẹ̀rún', 'nine hundred', [['ọgọ́rùn-ún', 'a hundred'], [din, 'less'], ['ní', 'in'], ['ẹgbẹ̀rún', 'a thousand']]); add(1000, 'ẹgbẹ̀rún', 'one thousand', [['igba', 'two hundred'], ['àrún', 'five']]);
export const NUMS = N;
/** so many of something: ẹyin mẹ́fà, six eggs (Wiktionary); ọmọ ọdún méjìlá, twelve years old (Yorùbá Yé Mi pp. 90 to 104; fifteen as it is written in running text). Twenty comes before its noun: ogún ọdún */
export const OF = ['', 'kan', 'méjì', 'mẹ́ta', 'mẹ́rin', 'márùn-ún', 'mẹ́fà', 'méje', 'mẹ́jọ', 'mẹ́sàn-án', 'mẹ́wàá', 'mọ́kànlá', 'méjìlá', 'mẹ́tàlá', 'mẹ́rìnlá', 'mẹ́ẹ̀ẹ́dógún', 'mẹ́rìndínlógún', 'mẹ́tàdínlógún', 'méjìdínlógún'];
/** how a number is laid out: k heaps of `unit`, then so many more or so many less */
export function heaps(n) { if (n <= 10) return { unit: 10, k: 1, extra: 0, less: 10 - n, plain: true }; if (n <= 30) { const r = n % 10; return n === 20 || n === 30 ? { unit: 10, k: n / 10, extra: 0, less: 0 } : r < 5 ? { unit: 10, k: (n - r) / 10, extra: r, less: 0 } : { unit: 10, k: (n - r) / 10 + 1, extra: 0, less: 10 - r }; }
  const unit = n > 100 ? 200 : 20, over = n % unit; return { unit, k: Math.ceil(n / unit), extra: 0, less: over ? unit - over : 0 }; }
export const sum = (n) => { const h = heaps(n), base = h.unit * h.k; return h.plain ? '' : h.unit === 10 ? (h.extra ? `${base} + ${h.extra}` : h.less ? `${base} − ${h.less}` : h.k === 1 ? '' : `10 × ${h.k}`) : `${h.unit}${h.k > 1 ? ` × ${h.k}` : ''}${h.less ? ` − ${h.less}` : ''}`; };
