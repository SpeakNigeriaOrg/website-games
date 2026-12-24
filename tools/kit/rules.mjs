// Decisions about which words and takes the kit carries, shared by build_kit.mjs and add_recordings.mjs.
// Words that only work inside a sentence (I, this, that, of, when, if): never a prompt on their own. The dictionary had no part of speech for
// most of these when this was written; the role (roles.mjs) is what games ask now.
export const GRAMMAR = new Set(['mo_i', 'yii_this', 'eyi_this_thing_person', 'yen_that', 'iyen_that_thing_person', 'ti_ownership', 'ti_when', 'to_when_it', 'ba_conditional', 'iwo_you', 'wo_you', 'lodun_in_year', 'lale_yii_tonight', 'nisinyii_now']);
// Kept out by decision, not by measurement (the platform's buildDevGameKit.mjs LEFT_OUT and RE_RECORD, owner, 2026-11).
export const HELD = { owo_broom: 'a less common dialect word; the games use ìgbálẹ̀', amohunmaworan_television: 'the games use ẹ̀rọ amóhùnmáwòrán', asoromagbesi_radio: 'the games use ẹ̀rọ asọ̀rọ̀mágbèsì', eyin_egg: 'the recording starts after the ẹ has begun' };
// Faults that keep a new word take out.
export const FAULT = new Set(['speech_starts_from_silence', 'speech_ends_into_silence', 'more_than_one_utterance', 'clipping', 'no_speech_detected', 'too_quiet']);
// The person each dictionary voice belongs to, in the order the kit prefers them. A voice missing here is not exported.
export const PERSON = { 'femi.o': 'Femi', speaker3: 'Femi', Tolani: 'Tolani', speaker2: 'Tolani', speaker1: 'Dapo' };
// Legacy voices whose person has an account: their recordings carry that account's release (platform scripts/computeGates.mjs).
export const LEGACY_IDENTITY = { speaker3: 'femi.o', speaker2: 'Tolani' };

// The inclusion profiles (platform shared/src/inclusionGates.ts), decided again from the gates a kit row already carries. Only
// the entry gate (was it recorded under the word's present spelling?) depends on the dictionary; the rest are measurements of the
// recording and are never recomputed here.
const PROFILES = { words: ['entry', 'capture', 'content', 'toneStrict', 'quality', 'processing'], tone: ['entry', 'capture', 'content', 'toneStrict', 'quality', 'processing'], path: ['entry', 'capture', 'content', 'tone', 'processing'], pathTone: ['entry', 'capture', 'content', 'tone', 'processing'] };
const outcome = (g) => (typeof g === 'string' ? g : g.outcome);
/** gates (a kit row's) -> its inclusion per profile; a path profile lets everything but the entry gate be unknown. */
export function decide(gates, alignStatus) {
  return Object.fromEntries(Object.entries(PROFILES).map(([name, need]) => {
    const lenient = name.startsWith('path'), all = need.map((g) => [g, lenient && g === 'content' && alignStatus === 'possible_repeat' ? 'lenient' : outcome(gates[g])]);
    if (all.some(([, o]) => o === 'fail')) return [name, 'excluded'];
    if (all.some(([, o]) => o === 'lenient')) return [name, null]; // a possible repeat: the row does not say whether the lenient rule cleared it
    return [name, all.some(([g, o]) => o === 'unknown' && !(lenient && g !== 'entry')) ? 'pending' : 'included'];
  }));
}
