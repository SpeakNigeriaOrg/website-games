// A written Yorùbá form -> its letters, its syllables and the height of each one. Heights are read from the marks and never set by hand: a mark that leans up (acute)
// is high, one that leans down (grave) is low, no mark is the middle. Used by the page and by build.mjs, which compares the syllables with the kit's own.
const V = 'AEIOU';
/** 'lọ́wọ́' -> [{ text, letters: [{ c: 'L' }, { c: 'O', dot: 1, up: 'acute' }, …], syls: [{ tone: 2, from: 0, to: 1, text }, …] }], one for each written word. Punctuation is left out. */
export function parse(form) {
  return form.normalize('NFC').split(/[\s\-–]+/).map((t) => t.replace(/[^\p{L}\p{M}]/gu, '')).filter(Boolean).map((text) => {
    const letters = [];
    for (const c of text.normalize('NFD').toUpperCase()) { const l = letters[letters.length - 1]; if (c === '\u0323') l.dot = 1; else if (c === '\u0301') l.up = 'acute'; else if (c === '\u0300') l.up = 'grave'; else if (/[A-Z]/.test(c)) letters.push({ c }); else throw new Error(`${form}: what is ${c}?`); }
    const syls = [], isV = (l) => !!l && V.includes(l.c); let from = 0;
    for (let i = 0; i < letters.length; i++) {
      const l = letters[i], nasal = /[NM]/.test(l.c) && (l.up || letters.length === 1); if (!isV(l) && !nasal) continue; // a consonant waits for its vowel; n and m with a mark, or as a whole word (“kí n”, that I), are a beat of their own
      let to = i; if (isV(l) && letters[i + 1]?.c === 'N' && !letters[i + 1].up && !isV(letters[i + 2])) to = i + 1; // the n that only says the vowel is hummed
      syls.push({ tone: l.up === 'acute' ? 2 : l.up === 'grave' ? 0 : 1, from, to }); i = to; from = to + 1;
    }
    if (from !== letters.length) throw new Error(`${form}: letters left over in ${text}`);
    syls.forEach((s, i) => { for (let k = s.from; k <= s.to; k++) { letters[k].syl = i; letters[k].tone = s.tone; } s.text = write(letters.slice(s.from, s.to + 1)); });
    return { text, letters, syls };
  });
}
export const write = (ls) => ls.map((l) => (l.c.toLowerCase() + (l.dot ? '\u0323' : '') + (l.up === 'acute' ? '\u0301' : l.up === 'grave' ? '\u0300' : ''))).join('').normalize('NFC');
const key = (l) => l.c + (l.dot ? '.' : '');
/** The joined word beside its pieces, letter by letter: which letter is still there, which has turned into another, which has dropped out. shut, open: arrays of letters.
 * -> [{ a: index in shut or null, b: index in open or null }]. Throws if the marks of the joined word are not the marks of the pieces, in the same order: on this page
 * the tune of the pieces always survives the join, and that is something the reader is shown. lost: this word is known to give up marks when it joins (a low verb is said
 * mid before its object); every mark the joined word does have must still be a mark of the same letter in the pieces. */
export function align(shut, open, lost = false) {
  const n = shut.length, m = open.length, T = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) T[i][j] = key(shut[i]) === key(open[j]) ? 1 + T[i + 1][j + 1] : Math.max(T[i + 1][j], T[i][j + 1]);
  const out = []; let i = 0, j = 0, A = [], B = [];
  const gap = () => { // letters that differ: a consonant turned into a consonant, a vowel into a vowel; whatever has no partner has dropped out
    for (const a of A) { const v = V.includes(shut[a].c), k = B.findLastIndex((b) => V.includes(open[b].c) === v); if (k < 0) throw new Error('a letter of the joined word comes from nowhere'); out.push({ a, b: B[k] }); B.splice(k, 1); } for (const b of B) out.push({ a: null, b }); A = []; B = []; };
  while (i < n || j < m) { if (i < n && j < m && key(shut[i]) === key(open[j])) { gap(); out.push({ a: i++, b: j++ }); } else if (j >= m || (i < n && T[i + 1][j] >= T[i][j + 1])) A.push(i++); else B.push(j++); }
  gap(); const marks = (ls) => ls.filter((l) => l.up).map((l) => l.up).join(); if (lost ? out.some(({ a, b }) => a !== null && shut[a].up && shut[a].up !== open[b].up) : marks(shut) !== marks(open)) throw new Error(`the tune does not survive the join: ${write(shut)} / ${write(open)}`);
  return out.sort((x, y) => (x.b ?? 99) - (y.b ?? 99));
}
