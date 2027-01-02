// What happens when two Yorùbá words grow into one, as rules, so that no page shows a merge that only its writer believed in. grown() in page_kit.mjs (and the body page) send every word
// through here; a word that follows no rule stops the build until it says `odd`: where the exception comes from. Pure module. The evidence is counted in plan/prototypes/merging-data.md
// (988 joins with a written origin) and the literature in merging-literature.md; the numbers below are from the first.
//
//   VOWEL  small   ní, sí, ti, fi, and oní in front of a noun: the noun's vowel stays (218 of 218)
//          i       a plain i gives way to any other vowel (437 of 467)
//          names   of two nouns the first keeps its vowel (47 of 52, leaving i aside)
//          learn   a verb and a noun with no i: no rule holds (the best is right two times in three). It is part of the word and is learned with it
//   TONE   high    a high tone stays, whichever vowel is lost (512 of 524)
//          low     a noun that begins low gives its low tone to a middle one (109 of 123)
//          rise    a low verb becomes middle in front of a noun that begins middle (30 of 32 with no prefix, or with a-)
//          prefix  but behind a low prefix it may stay low (10 of 15): both occur, so both pass, and the word says which
//          noun    a low noun stays low in front of a middle one (8 of 8)
//          moves   high and low meet, and the noun's next vowel is high: the low moves onto that vowel, which is then written twice (37 of 40)
//   copy   in front of a long vowel, the vowels of oní turn into the vowel of the noun (ọlọ́jà, aláàánú), but not in front of i (onílé)
//   greet  kú keeps its vowel and its tone in front of a noun, but the two vowels become the same: u in front of i, otherwise the vowel of the noun (káàbọ̀, kúuṣẹ́)
//   phrase two nouns that keep both beats: the two vowels become the same, and an i always gives way (iléeṣẹ́, aráàlú)
//   L      n in front of any vowel but i is l (219 of 220)
import { parse } from '../thank-you-2/tune.js';
/** the words that break a rule, each with what it does and who writes it so. A new one belongs here only with a source. */
export const ODD = {
  'jẹun': 'ohun, “thing”, loses its h as well as its o when it joins a verb, as in ṣeun (Wiktionary; recorded)',
  'oúnjẹ': 'ohun without its h; of jíjẹ only jẹ is left, with the high tone of jí on the vowel before it (Wiktionary; recorded)',
  'ṣiṣẹ́': 'ṣe gives up its e even to an i (Wiktionary; recorded)',
  'jìyà': 'jẹ gives up its ẹ even to an i (Wiktionary)',
  'jíṣẹ́': 'jẹ́ gives up its ẹ even to an i, as in jìyà (Wiktionary; Samuel Crowther, 1852: je-ise)',
  'ìgboyà': 'the high tone of gbó is lost (Wiktionary; the verb gbóyà keeps it)',
  'ìbejì': 'the high tone of bí is lost (Wiktionary)',
  'ibùsùn': 'neither i is left: the vowel is u, like the one in sùn (Wiktionary)',
  'dúpẹ́': 'a and ọ meet, but the vowel is u (Church Missionary Society 1913 gives the pieces; no reason is given)',
  'modúpẹ́': 'like dúpẹ́',
  'ṣeun': 'ohun, “thing”, loses its h as well as its o when it joins a verb, as in jẹun (Wiktionary; recorded)',
  'olúwaṣeun': 'like ṣeun',
  'pidán': 'pa gives up its a even to an i (Wiktionary)',
  'pìtàn': 'pa gives up its a even to an i (Wiktionary)',
  'ẹnìkan': 'a low tone that kan does not have by itself; the older form of “one” is ọ̀kan (our reading: ẹni + ọ̀kan, as in iyèkan)',
  'ìjẹta': 'the vowel of ẹ̀ta stays and its low tone is lost (Wiktionary, which also has ìjẹ́ta)',
  'eéjì': 'of owó, “money”, only a vowel and the high tone are left (Wiktionary)',
  'ẹẹ́ta': 'of owó, “money”, only a vowel and the high tone are left (Wiktionary)',
  'èédú': 'dídú loses its d in front (Wiktionary)',
  'wádòwádò': 'wá odò, two words that have grown together, said twice (Wiktionary)',
  'ògúnbíyìí': 'bí keeps its i, and the e of èyí is lost (Wiktionary)',
  'dití': 'di keeps its i, and the e of etí is lost (Wiktionary)',
  'nìyí': 'the i of ni stays (a Yorùbá speaker, 1 January 2027; Yorùbá Yé Mi)',
  'agbárí': 'the i in front of igbá has become a (Wiktionary gives the two words, but no reason)',
  'ojúlùmọ̀': 'ní gives up its vowel and its high tone, and u takes the place of ì (Wiktionary gives the pieces, but no reason)',
  'kékeré': 'kéré said twice; the vowel in the middle comes down from high to middle (Wiktionary)'
};
const V = 'AEIOU', T = ['low', 'middle', 'high'], SMALL = ['ní', 'ni', 'sí', 'ti', 'fi', 'tí'], same = (a, b) => a.c === b.c && !!a.dot === !!b.dot, bare = (t) => t.normalize('NFC').toLowerCase();
/** of: the older words in their order; keep: which old letter each new letter was. Gives { joins: [{ a, b, vowel, tone }], odd: [what no rule explains] } */
export function merge(whole, of, keep) {
  const P = of.map((p) => parse(p.yo).flatMap((w) => w.letters)), N = parse(whole.yo).flatMap((w) => w.letters), old = [], odd = [], joins = [], fine = new Set(); P.forEach((ls, k) => ls.forEach((l, i) => old.push({ ...l, k, i })));
  const slot = new Map(keep.map((i, n) => [i, n]).reverse()), at = (k, i) => old.findIndex((o) => o.k === k && o.i === i), name = (l) => l.c.toLowerCase() + (l.dot ? '̣' : '');
  const twice = (k) => { const q = of[k + 1]?.yo === 'í' ? k + 2 : k + 1; return of[q] && bare(of[q].yo) === bare(of[k].yo) ? q : 0; };
  for (let k = 0; k < P.length - 1; k++) {
    const A = P[k], B = P[k + 1]; if (!A.length || !B.length) continue;
    if (twice(k)) { joins.push({ a: of[k].yo, b: of[twice(k)].yo, vowel: 'twice', tone: 'twice' }); A.forEach((_, i) => fine.add(at(k, i))); continue; } // the verb said twice: only its beginning stays in front, usually with í
    const va = A.findLastIndex((l) => V.includes(l.c)); if (va < 0 || !V.includes(B[0].c) || A.slice(va + 1).some((l) => l.c !== 'N')) continue;
    const a = at(k, va), b = at(k + 1, 0), na = slot.get(a), nb = slot.get(b); if (na !== undefined && nb !== undefined) { if (bare(of[k].yo) === 'kú') { const x = N[na], y = N[nb], hum = B[0].c === 'I'; joins.push({ a: of[k].yo, b: of[k + 1].yo, vowel: 'greet', tone: 'both' }); fine.add(a); fine.add(b); if (!same(x, y) || !same(x, hum ? A[va] : B[0])) odd.push(`kú + ${of[k + 1].yo}: the two vowels should become the same, ${hum ? 'u' : name(B[0])}`); if (x.tone !== 2 || y.tone !== B[0].tone) odd.push(`kú + ${of[k + 1].yo}: both tones should stay`); } else if (bare(of[k].yo) === 'oní' && A.every((l, i) => N[slot.get(at(k, i))].c === (i === 1 ? 'L' : B[0].c))) { joins.push({ a: of[k].yo, b: of[k + 1].yo, vowel: 'copy', tone: 'both', l: true }); A.forEach((_, i) => fine.add(at(k, i))); } else if (!same(A[va], B[0]) && same(N[na], N[nb]) && same(N[na], B[0].c === 'I' ? A[va] : B[0])) { joins.push({ a: of[k].yo, b: of[k + 1].yo, vowel: 'phrase', tone: 'both' }); fine.add(a); fine.add(b); if (N[na].tone !== A[va].tone || N[nb].tone !== B[0].tone) odd.push(`${of[k].yo} + ${of[k + 1].yo}: both tones should stay`); } continue; } // oní in front of a long vowel: its own vowels turn into that one (aláàánú)
    const say = `${of[k].yo} + ${of[k + 1].yo}`, n = na ?? nb, J = { a: of[k].yo, b: of[k + 1].yo }; if (n === undefined) { odd.push(`${say}: both vowels are gone`); continue; }
    const r = N[n], ta = A[va].tone, tb = B[0].tone, noun = V.includes(A[0].c) && A.some((l, i) => i && V.includes(l.c)), small = SMALL.includes(bare(of[k].yo)), own = bare(of[k].yo) === 'oní', pre = k && P[k - 1].length === 1 ? P[k - 1][0].tone : null, verb = !noun && !small && !own;
    for (const q of [a, b]) fine.add(q); A.slice(va + 1).forEach((_, i) => fine.add(at(k, va + 1 + i)));
    if (own) for (let i = 0; i < va; i++) { const q = slot.get(at(k, i)); if (V.includes(A[i].c) && N[q] && r.c !== 'I' && same(N[q], r)) fine.add(at(k, i)); } // oní copies the vowel of the noun: ọlọ́jà, ẹlẹ́ja
    // which vowel
    const first = same(r, A[va]), second = same(r, B[0]), i = (l) => l.c === 'I' && !A.slice(va + 1).length, which = first && second ? 'same' : first ? 'first' : second ? 'second' : null;
    if (!which) { J.vowel = 'odd'; odd.push(`${say}: neither vowel is left, but “${name(r)}”`); }
    else if (which === 'same') J.vowel = 'same';
    else if (small || own) { J.vowel = 'small'; if (which !== 'second') odd.push(`${say}: the vowel of the noun should stay`); }
    else if (i(A[va]) !== (B[0].c === 'I')) { J.vowel = 'i'; if ((which === 'first') === i(A[va])) { J.vowel = 'odd'; odd.push(`${say}: here i stays, though it usually gives way`); } }
    else if (noun) { J.vowel = 'names'; if (which !== 'first') odd.push(`${say}: of two nouns the first usually keeps its vowel`); }
    else J.vowel = 'learn';
    J.left = which;
    // which tone
    const want = ta === 2 || tb === 2 ? [2, 'high'] : ta === tb ? [ta, 'same'] : tb === 0 ? [0, 'low'] : noun ? [0, 'noun'] : [pre === 0 ? r.tone === 2 ? 0 : r.tone : 1, pre === 0 && r.tone === 0 ? 'prefix' : 'rise'];
    if (ta === 1 && tb === 1 && pre === 0 && verb && r.tone === 0) want.splice(0, 2, 0, 'prefix');
    J.tone = want[1]; if (r.tone !== want[0]) { J.tone = 'odd'; odd.push(`${say}: the tone is ${T[r.tone]}, where ${T[want[0]]} is expected`); }
    if (ta === 2 && tb === 0) { const nx = B.findIndex((l, i) => i && V.includes(l.c)); if (nx > 0 && B[nx].tone === 2) { const m = slot.get(at(k + 1, nx)), long = N[m]?.tone === 0 && (N[m + 1]?.tone === 2 && N[m + 1].c !== 'N' || N[m + 1]?.c === 'N' && N[m + 2]?.tone === 2); if (long) { J.moves = true; fine.add(at(k + 1, nx)); } else odd.push(`${say}: the low tone should move onto the next vowel and make it long`); } }
    // n and l
    const c = A[va - 1]; if (c?.c === 'N' && (small || own)) { const q = at(k, va - 1), l = N[slot.get(q)]; fine.add(q); if (l && l.c !== (r.c === 'I' ? 'N' : 'L')) odd.push(`${say}: n should ${r.c === 'I' ? 'stay' : 'turn into l'}`); J.l = l?.c === 'L'; }
    joins.push(J);
  }
  // away from a join every letter stays, and keeps its tone
  old.forEach((o, q) => { if (fine.has(q)) return; const n = slot.get(q); if (n === undefined) odd.push(`“${name(o)}” of ${of[o.k].yo} is gone, and no join explains it`); else if (!same(o, N[n])) odd.push(`“${name(o)}” of ${of[o.k].yo} has become “${name(N[n])}”, and no join explains it`); else if (V.includes(o.c) && o.tone !== N[n].tone) odd.push(`the ${T[o.tone]} tone of “${name(o)}” in ${of[o.k].yo} has become ${T[N[n].tone]}`); });
  return { joins, odd, known: odd.length ? ODD[bare(whole.yo)] : undefined };
}
/** works out which old letter each new letter was, by trying every way the joins allow and taking the one that breaks the fewest rules: { keep, odd, joins, known }, or null when no way gives the word */
export function fit(whole, of) {
  const P = of.map((p) => parse(p.yo).flatMap((w) => w.letters)), N = parse(whole.yo).flatMap((w) => w.letters), from = []; let at = 0; for (const ls of P) { from.push(at); at += ls.length; }
  const good = (ls) => ls.length === N.length && ls.every(({ o, join }, n) => same(o, N[n]) || join && (V.includes(o.c) && V.includes(N[n].c) || o.c === 'N' && N[n].c === 'L')); let best = null;
  const go = (k, done, cut) => { // cut: how the start of piece k is joined to what stands before it
    if (k === P.length) { if (!good(done)) return; const keep = done.map((d) => d.i), m = merge(whole, of, keep), worth = m.odd.length * 10 + done.filter((d, n) => !same(d.o, N[n])).length; if (!best || worth < best.worth) best = { keep, worth, ...m }; return; }
    let mine = P[k].map((o, i) => ({ o, i: from[k] + i })); if (cut === 'second' || cut === 'long' || cut === 'longer') { if (cut === 'longer') mine[0] = { ...mine[0], join: true }; else mine = mine.slice(1); if (cut !== 'second') { const q = mine.findIndex((d, i) => (i || cut === 'long') && V.includes(d.o.c)); const hum = mine[q + 1]?.o.c === 'N' && !V.includes(mine[q + 2]?.o.c); mine.splice(q, 0, ...mine.slice(q, q + (hum ? 2 : 1))); } } else if (cut === 'first') mine[0] = { ...mine[0], join: true };
    const next = P[k + 1], va = mine.findLastIndex((d) => V.includes(d.o.c)); if (!next || va < 0 || !V.includes(next[0].c) || mine.slice(va + 1).some((d) => d.o.c !== 'N')) return go(k + 1, [...done, ...mine], null);
    const own = bare(of[k].yo) === 'oní', l = (a) => a.map((d, i) => (i === va - 1 && d.o.c === 'N' || own && i < va ? { ...d, join: true } : d));
    go(k + 1, [...done, ...mine], null); go(k + 1, [...done, ...l(mine).map((d, i) => (i === va ? { ...d, join: true } : d))], 'first'); go(k + 1, [...done, ...l(mine).slice(0, va)], 'first'); const stay = l(mine).map((d, i) => (i === va ? { ...d, join: true } : d)); go(k + 1, [...done, ...stay], 'second'); if (next.slice(1).some((x) => V.includes(x.c))) { go(k + 1, [...done, ...stay], 'long'); go(k + 1, [...done, ...l(mine).slice(0, va)], 'longer'); }
  };
  go(0, [], null); return best;
}
/** where each tone mark that stands on a new letter came from, for the picture: { new letter: old letter } */
export function moved(whole, of, keep) {
  const old = of.flatMap((p) => parse(p.yo).flatMap((w) => w.letters)), N = parse(whole.yo).flatMap((w) => w.letters), left = old.map((o, i) => i).filter((i) => old[i].up && V.includes(old[i].c)), marks = {};
  const stays = new Set(); N.forEach((l, n) => { if (l.up && old[keep[n]].up === l.up) stays.add(keep[n]); });
  N.forEach((l, n) => { if (!l.up || old[keep[n]].up === l.up) return; const i = left.filter((q) => !stays.has(q) && old[q].up === l.up && Math.abs(q - keep[n]) <= 4).sort((a, b) => Math.abs(a - keep[n]) - Math.abs(b - keep[n]))[0]; if (i !== undefined) { marks[n] = i; stays.add(i); } });
  return marks;
}
