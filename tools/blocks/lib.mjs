// Letters, syllables and joins of Yorùbá words, for tools/blocks/derive.mjs and mine.mjs. Pure functions, no files.
//
// A "letter" here is one written sound: a base letter with its underdot (ẹ ọ ṣ), the digraph gb, and the tone mark it
// carries. Everything is compared in NFD and written out in NFC.

const MARK = /[\u0300-\u036f]/;
const TONE = { '\u0301': 'H', '\u0300': 'L', '\u0304': 'M' };
export const VOWELS = new Set(['a', 'e', 'ẹ', 'i', 'o', 'ọ', 'u']);
export const nfc = (s) => (s ?? '').normalize('NFC');

/** 'ọkọ̀ panápaná' -> [{ t: 'ọ', base: 'ọ', tone: '', v: true, word: 0 }, ...]. Spaces and hyphens are not letters:
 *  `word` counts the space-separated word a letter is in, and `gap` is true on the first letter after a space. */
export function letters(text) {
  const out = []; let word = 0, gap = false;
  for (const ch of (text ?? '').normalize('NFD')) {
    if (ch === ' ') { word++; gap = true; continue; }
    if (ch === '-' || ch === '\u2011') continue;
    if (MARK.test(ch)) { const g = out.at(-1); if (!g) continue; g.raw += ch; if (TONE[ch]) g.tone = TONE[ch]; else g.base = (g.base + ch).normalize('NFC'); continue; }
    out.push({ raw: ch, base: ch.toLowerCase(), tone: '', word, gap }); gap = false;
  }
  // gb is one consonant
  for (let i = out.length - 2; i >= 0; i--) if (out[i].base === 'g' && out[i + 1].base === 'b' && out[i].word === out[i + 1].word) { out[i].raw += out[i + 1].raw; out[i].base = 'gb'; out.splice(i + 1, 1); }
  for (const [i, g] of out.entries()) {
    g.t = g.raw.normalize('NFC'); g.v = VOWELS.has(g.base);
    const prev = out[i - 1], next = out[i + 1], sameNext = next && next.word === g.word, samePrev = prev && prev.word === g.word;
    // n or m that is a syllable by itself (ń, ǹ, the n of nlẹ̀), or that only makes the vowel before it nasal (the n of sun, ẹkùn)
    if (g.base === 'n' || g.base === 'm') {
      const beforeVowel = sameNext && VOWELS.has(next.base);
      if (g.tone || (!beforeVowel && !(samePrev && VOWELS.has(prev.base)))) g.syllabic = true;
      else if (!beforeVowel && g.base === 'n') g.nasal = true;
    }
  }
  return out;
}

/** Which syllable each letter is in: (consonant) vowel (nasal n), or a syllabic nasal alone. Returns the number of syllables. */
export function syllabify(ls) {
  let s = -1, open = false;
  for (const [i, g] of ls.entries()) {
    if (g.syllabic) { s++; g.syl = s; open = false; continue; }
    if (g.nasal) { g.syl = Math.max(0, s); continue; }
    if (g.v) { if (!open) s++; g.syl = s; open = false; continue; }
    // a consonant opens the next syllable
    if (!open) { s++; open = true; } g.syl = s;
  }
  return s + 1;
}

const sub = (p, w, ctx) => {
  if (p.base === w.base) return p.tone === w.tone ? 0 : 0.3;
  if (p.v && w.v) return 1;
  if (p.base === 'n' && w.base === 'l') return 0.4; // ní -> l before a vowel other than i
  return 4;
};
const del = (p) => (p.v ? 0.8 : p.base === 'h' ? 1.2 : 1.6);
const INS = 2;

/** Lines the parts' letters up with the whole's. Returns one step per letter of either side:
 *  { p: index in parts' letters or null, w: index in the whole's or null, how: 'same' | 'tone' | 'vowel' | 'n>l' | 'other' | 'dropped' | 'added' }. */
export function align(P, W) {
  const n = P.length, m = W.length, D = Array.from({ length: n + 1 }, () => new Float64Array(m + 1)), B = Array.from({ length: n + 1 }, () => new Uint8Array(m + 1));
  for (let i = 1; i <= n; i++) { D[i][0] = D[i - 1][0] + del(P[i - 1]); B[i][0] = 1; }
  for (let j = 1; j <= m; j++) { D[0][j] = D[0][j - 1] + INS; B[0][j] = 2; }
  for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) {
    const a = D[i - 1][j - 1] + sub(P[i - 1], W[j - 1]), b = D[i - 1][j] + del(P[i - 1]), c = D[i][j - 1] + INS;
    // ties: keep letters where they are (a match first), and drop the earlier of two vowels that meet
    if (a <= b && a <= c) { D[i][j] = a; B[i][j] = 0; } else if (b <= c) { D[i][j] = b; B[i][j] = 1; } else { D[i][j] = c; B[i][j] = 2; }
  }
  const steps = []; let i = n, j = m;
  while (i || j) {
    const k = B[i][j];
    if (k === 0) { const p = P[i - 1], w = W[j - 1]; steps.push({ p: i - 1, w: j - 1, how: p.base === w.base ? (p.tone === w.tone ? 'same' : 'tone') : p.v && w.v ? 'vowel' : p.base === 'n' && w.base === 'l' ? 'n>l' : 'other' }); i--; j--; }
    else if (k === 1) { steps.push({ p: i - 1, w: null, how: 'dropped' }); i--; } else { steps.push({ p: null, w: j - 1, how: 'added' }); j--; }
  }
  return { steps: steps.reverse(), cost: D[n][m] };
}

/** Tone marks off, underdots kept: for looking words up by their letters. */
export const bare = (s) => [...(s ?? '').normalize('NFD')].filter((c) => !TONE[c] && c !== '\u0304').join('').normalize('NFC').toLowerCase();
