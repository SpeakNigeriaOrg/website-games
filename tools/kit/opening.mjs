// Does a recorded sentence say its first written word? The aligner lays every written word on the recording; a word that is not there is squeezed
// into a sliver with no letter in it ("Ṣé" of "Ṣé o ti jẹun?" got 0.02 s at confidence 0 when the trim had cut it off, 2026-12-25).
// link_sentences.mjs holds such a sentence from play and check_kit.mjs fails if one is not held. A sentence the aligner has not seen is held too:
// nobody can say yet. A first word cut in half is not caught here; audio.mjs (keepFirstWord) is what prevents that.
const SHORTEST = 0.06, NOTHING = 0.25; // a real "Ó" can be 0.05 s long, with its letter clearly in it
/** timing: the sentence's row of timings.json, [[start, end, confidence], ...]. -> why it may not be played, or null */
export function openingFault(timing) {
  if (!timing?.length) return 'its words have not been measured yet (run the two tools of tools/aligner, then timings.mjs and link_sentences.mjs)';
  const [a, b, p] = timing[0]; return b - a < SHORTEST && p < NOTHING ? 'its first word is not in the recording' : null;
}
