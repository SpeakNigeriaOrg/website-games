// What the lesson teaches, as data: a verb said low when alone is said in the middle when a noun follows it, and low again before a small
// word like "it" or "him". Pure module. No Yorùbá is written here: words are kit ids, sentences are ids in content/examples.json, and the
// page shows each exactly as the kit spells it. How each verb sounds in its recording: tunes.json (tools/melodies/verb_tunes.py).
//
// word: the verb's kit id. ex: the sentence. verb: which word of the sentence is the verb. after: the words that follow it and decide its
// tone, first and last. note: something else in the sentence a learner may ask about. low: the verb stays low here, because what follows is a small word for a person or thing.
const S = (word, ex, verb, to = verb + 1, low = false) => ({ word, ex, verb, after: [verb + 1, to], low });

/** Shown: the verb alone, then in its sentence. */
export const SHOW = [
  S('ra_buy', '821658f5-0313-4811-b2c7-20dd5dae2fcb', 1),
  S('fo_wash', '3f396f3c-b5c2-4c69-9191-871487e7ed2c', 1),
  S('gba_to_take', '5b168451-5d40-4ca8-a682-5df659209ca0', 2),
  S('wo_to_look', 'b30695a5-53c2-4933-8895-98d6ffc2deec', 4, 6),
];
/** Shown: one verb in two sentences, before a noun and before a small word. */
export const PAIRS = [
  [S('kan_touch', 'e0f62829-2044-4085-8500-46203ff8cfb3', 2), S('kan_touch', '2ad44fca-5551-4304-9046-93aea9033937', 2, 3, true)],
  [S('gba_to_take', '5b168451-5d40-4ca8-a682-5df659209ca0', 2), S('gba_to_take', '86384fcb-60e3-4fb6-8ec4-142fd7a3829c', 1, 2, true)],
];
/** Your turn: which way will it be said? Both answers happen, or there would be nothing to think about. */
export const TRY = [
  S('ya_comb', '9e5a34da-b113-49c9-9b38-af1a3e52f348', 3),
  S('nu_clean', 'cdf4ca65-b0cf-4cd5-aa44-559dd99702b2', 2, 3, true),
  S('mo_know', 'd708b80d-63c8-475a-ac23-a266232caebf', 1, 2, true),
  { ...S('nu_clean', 'fb4d0ffa-f22d-4111-aaa4-0cbed31a201b', 1), note: { word: 4, en: 'is another word: away.' } }, // the kit's nu_away
];
export const RULE = 'A low verb goes up to the middle when a noun comes right after it.';
