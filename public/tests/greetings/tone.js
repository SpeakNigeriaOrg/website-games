// Reading a tune and a join off the spelling. Nothing here listens to audio: a tune drawn by this file is what the tone
// marks say (acute = high, grave = low, no mark = mid), not what a speaker did. The page labels it that way.

/** The letters of a Yorùbá string as a reader sees them: a base letter with its underdot and tone mark, in NFC. */
export function graphemes(text) {
  const out = [];
  for (const ch of text.normalize('NFD')) {
    if (/[\u0300-\u036f]/.test(ch) && out.length) out[out.length - 1] += ch; else out.push(ch);
  }
  return out.map((g) => g.normalize('NFC'));
}

/** Every tone-bearing unit in order: vowels (a long vowel is two units, as written: áà), and a syllabic nasal that
 *  carries a mark. `word` counts the written words, so a drawing can leave a gap between them. */
export function tones(text) {
  const out = []; let word = 0;
  for (const g of graphemes(text)) {
    const d = g.normalize('NFD'), base = d[0].toLowerCase();
    if (base === ' ' || base === '-') { word++; continue; }
    const high = d.includes('\u0301'), low = d.includes('\u0300');
    if ('aeiou'.includes(base) || ('nm'.includes(base) && (high || low))) out.push({ g, tone: high ? 'H' : low ? 'L' : 'M', word });
  }
  return out;
}

/** How kú and a block meet. Both spellings have the same number of letters, so the join is read letter by letter:
 *  `apart` and `joined` line up, and `changed` marks a letter that is written differently once they meet.
 *  kind: 'a' the vowel of kú gives way to the block's a (káàárọ̀); 'u' the block's i gives way to u (kúulé);
 *  'both' both vowels are written a (káàsán); 'none' the two stay apart in writing (kú ọdún). */
export function join(block, fused) {
  const apart = [...graphemes('kú'), ...graphemes(block)], joined = graphemes(fused.replace(' ', ''));
  if (fused.includes(' ') || apart.length !== joined.length) return { kind: 'none', letters: apart.map((g, i) => ({ from: g, to: g, changed: false, part: i < 2 ? 'ku' : 'block' })) };
  const letters = apart.map((g, i) => ({ from: g, to: joined[i], changed: g !== joined[i], part: i < 2 ? 'ku' : 'block' }));
  const k = letters[1].changed, b = letters[2].changed;
  return { kind: k && b ? 'both' : k ? 'a' : b ? 'u' : 'same', letters };
}
