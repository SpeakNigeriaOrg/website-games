// Family Photo: the aunts and uncles, whose Yorùbá names are built from three parts:
//   ẹ̀gbọ́n older | àbúrò younger  +  bàbá father's | ìyá mother's  +  ọkùnrin man | obìnrin woman
// All eight are recorded; the game uses the ones whose tones have passed (tools/tonecheck) and grows as the rest do.
// `at`: when the age, side and sex parts begin in each recording, in seconds (tools/tonecheck/spans.py).
export const PARENTS = { baba: { id: 'baba_father', play: [3.54, 4.42] }, iya: { id: 'iya_mother' } }; // that recording holds the word twice; the second is clean
export const KIN = [
  { id: 'aburo_baba_obinrin_younger_paternal_aunt', age: 'aburo', side: 'baba', sex: 'f', at: [0.18, 0.78, 1.2] },
  { id: 'aburo_iya_obinrin_younger_maternal_aunt', age: 'aburo', side: 'iya', sex: 'f', at: [0.28, 0.88, 1.2] },
  { id: 'aburo_baba_okunrin_younger_paternal_uncle', age: 'aburo', side: 'baba', sex: 'm', at: [0.04, 0.58, 0.92] },
  { id: 'egbon_baba_okunrin_older_paternal_uncle', age: 'egbon', side: 'baba', sex: 'm', at: [0.1, 0.6, 0.92] },
  { id: 'aburo_iya_okunrin_younger_maternal_uncle', age: 'aburo', side: 'iya', sex: 'm' },
  { id: 'egbon_iya_okunrin_older_maternal_uncle', age: 'egbon', side: 'iya', sex: 'm', at: [0.02, 0.44, 0.82] },
  { id: 'egbon_baba_obinrin_older_paternal_aunt', age: 'egbon', side: 'baba', sex: 'f' },
  { id: 'egbon_iya_obinrin_older_maternal_aunt', age: 'egbon', side: 'iya', sex: 'f' },
];
const ids = [PARENTS.baba.id, PARENTS.iya.id, ...KIN.map((k) => k.id)];
export const fit = { game: 'family', job: 'apply', voices: 'any', minFocus: 1, roundSize: 6, curated: ids, canUse: (w) => !!w && !!w.audio && ids.includes(w.id) };
// The game's own curriculum (plan/spec/words-and-curriculum.md, 4.6). Data only: the game does not play by it yet; the planner and
// why() (engine/fits.js) read it. words: new on this rung; waits: what is missing before it can be played.
export const ladder = [
  { rung: 1, en: 'Whose side', words: [PARENTS.baba.id, PARENTS.iya.id], teaches: [] },
  { rung: 2, en: 'Two aunts', words: ['aburo_baba_obinrin_younger_paternal_aunt', 'aburo_iya_obinrin_younger_maternal_aunt'], teaches: ['family:aunts-and-uncles', 'set:aunts-and-uncles'] },
  { rung: 3, en: 'Man or woman', words: ['aburo_baba_okunrin_younger_paternal_uncle'], teaches: ['family:aunts-and-uncles', 'set:aunts-and-uncles'] },
  { rung: 4, en: 'Older or younger', words: ['egbon_baba_okunrin_older_paternal_uncle', 'egbon_iya_okunrin_older_maternal_uncle'], teaches: ['family:aunts-and-uncles', 'set:aunts-and-uncles'] },
  { rung: 5, en: 'A name never heard', words: KIN.filter((k) => !k.at).map((k) => k.id), teaches: ['family:aunts-and-uncles'], waits: { for: 'recording', what: 'the three names whose recordings have not passed the tone check' } },
];
