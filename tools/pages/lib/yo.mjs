// Written Yorùbá, handled as text: tones, plain-letter spellings, and syllables from the spelling.
// Nothing here knows how a word sounds. Where the kit has its own syllables (cut from a slow take) the generator uses
// those; this is the fallback for words recorded by a voice with no slow take (the months, pẹ̀lẹ́, ẹ jọ̀ọ́).
const HIGH = '\u0301', LOW = '\u0300', DOT = '\u0323', MARKS = /[\u0300\u0301\u0304\u0302\u030c]/g;
export const nfc = (s) => s.normalize('NFC');
/** 'high' | 'low' | 'mid' for one syllable, as written. */
export const tone = (syl) => { const d = syl.normalize('NFD'); return d.includes(HIGH) ? 'high' : d.includes(LOW) ? 'low' : 'mid'; };
/** The spelling people type: no tone marks, no underdots, lower case ("o se"). */
export const plain = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
/** Tone marks removed, underdots kept. */
export const toneless = (s) => nfc(s.normalize('NFD').replace(MARKS, ''));

const VOWEL = /^[aeiou]$/i;
/** Letters of one word, each with its combining marks: [{ base, marks, text }]. */
function letters(word) {
  const out = [];
  for (const ch of word.normalize('NFD')) {
    if (/[\u0300-\u036f]/.test(ch)) { if (out.length) { out.at(-1).marks += ch; out.at(-1).text += ch; } }
    else out.push({ base: ch.toLowerCase(), marks: '', text: ch });
  }
  return out;
}
/** Syllables of one written word. Rules: a syllable is (consonant)(vowel); gb is one consonant; a vowel followed by n that is
 * not itself followed by a vowel is a nasal vowel (the n belongs to it); an m or n carrying a tone mark, or standing before a
 * consonant with no vowel to lean on, is a syllable of its own. */
export function syllablesOf(word) {
  const L = letters(word), out = [];
  const isV = (l) => l && VOWEL.test(l.base), isN = (l) => l && (l.base === 'n' || l.base === 'm');
  let i = 0;
  while (i < L.length) {
    const l = L[i];
    if (!/[a-z]/.test(l.base)) { i++; continue; } // hyphen, apostrophe
    if (isV(l)) {
      let t = l.text; i++;
      if (L[i]?.base === 'n' && !L[i].marks && !isV(L[i + 1])) { t += L[i].text; i++; }
      out.push(t); continue;
    }
    if (isN(l) && (/[\u0300\u0301]/.test(l.marks) || !isV(L[i + 1]))) { out.push(l.text); i++; continue; } // syllabic nasal
    let t = l.text; i++;
    if (l.base === 'g' && L[i]?.base === 'b') { t += L[i].text; i++; }
    if (isV(L[i])) { t += L[i].text; i++; if (L[i]?.base === 'n' && !L[i].marks && !isV(L[i + 1])) { t += L[i].text; i++; } }
    out.push(t);
  }
  return out.map(nfc);
}
/** Syllables of a phrase: [{ text, tone, word }] where word is the index of the written word it belongs to. */
export function syllabify(display) {
  return nfc(display).split(/\s+/).flatMap((w, wi) => syllablesOf(w).map((text) => ({ text, tone: tone(text), word: wi })));
}
export const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
