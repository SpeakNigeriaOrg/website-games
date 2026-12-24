// Which numbers can be said: a kit word of category "number" whose English begins with the number, with a real recording. Nothing is
// listed here by hand, so a number that is recorded and built into the kit is counted aloud the next time the page opens.
const EN = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split(' ');
export const valueOf = (gloss) => {
  const m = /^(twenty|[a-z]+)(?:[- ](one|two|three|four|five|six|seven|eight|nine)\b)?/.exec((gloss ?? '').toLowerCase()); if (!m) return null;
  const n = EN.indexOf(m[1]); return n < 1 ? null : n === 20 && m[2] ? 20 + EN.indexOf(m[2]) : n;
};
/** kit rows -> Map(n -> id). Where a number has two forms, the one the dictionary says is for counting wins. */
export function numberIds(words) {
  const out = new Map(), counting = (w) => /count/i.test(`${w.gloss} ${w.glossFull ?? ''}`);
  for (const w of words) { if (w.category !== 'number' || !w.audio) continue; const n = valueOf(w.gloss); if (n && (!out.has(n) || (counting(w) && !counting(out.get(n))))) out.set(n, w); }
  return new Map([...out].map(([n, w]) => [n, w.id]));
}
