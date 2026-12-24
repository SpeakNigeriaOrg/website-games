// What the lesson teaches, as data. Every Yorùbá form is copied from content/content.json or content/syllables.json.
// Pure module: fit.js and Node import it.
import { usable } from '../engine/recording.js';

/** Pairs of words that differ only in tone, both with a picture and one voice. The page uses a pair only while the kit lets
 * BOTH recordings be played where the tune is the lesson (usable, the same rule as ../verbtone/) and each was said at the height it is labelled
 * with (onItsLine), so a pair that is out today comes in by itself when it is recorded again.
 * says: the sentence once both have been heard. node: the curriculum node an answer is reported to. */
export const PAIRS = [
  { ids: ['mu_to_drink', 'mu_take'], node: 'sound:mu-pair' }, // middle, high
  { ids: ['gba_to_take', 'gba_sweep'], node: 'sound:gba-pair' }, // low, high. Out today: as recorded, both lie nearest the middle line (gbà -0.8, gbá 1.6), so the board would contradict the lesson
];
export const passes = (w) => usable(w, 'tone') && !!w.image && w.tone?.learner?.matchesWritten === true;
/** Where this speaker's three heights lie, in semitones from his middle (melodies.json). */
export const HEIGHT = { high: 3.8, mid: 0.7, low: -2.4 };
export const onItsLine = (st, tone) => Object.keys(HEIGHT).every((t) => Math.abs(st - HEIGHT[tone]) <= Math.abs(st - HEIGHT[t]));
/** One syllable sung at three heights: low, middle, high. All one voice; the tone model is sure of all nine (0.89 or more).
 * ọ is left out: its high clip gets 0.65. pitch: measured here from the clips, every 20 ms, in semitones from the speaker's own middle
 * (melodies.json, middleHz), the same scale as melodies.json. from: seconds into the clip where that line begins. */
export const SETS = [
  [
    { text: 'ò', tone: 'low', audio: 'audio/ebdc1c7f-6a52-4d67-9092-8a82a004aade.mp3', from: 0.06, pitch: [0.4, -0.3, -0.9, -1.1, -1.4, -1.5, -1.9, -2.2, -2.5] },
    { text: 'o', tone: 'mid', audio: 'audio/b10f3828-b47e-422e-8052-61d8872a3343.mp3', from: 0, pitch: [0.8, 0.5, 0.1, 0.2, 0.2, 0.4, 0.2, 0.1, 0, 0, 0.1, 0.5, 0.8] },
    { text: 'ó', tone: 'high', audio: 'audio/df7ddf31-de69-4d0a-972b-668643bd3494.mp3', from: 0.1, pitch: [3.7, 3.9, 3.9, 4.1, 4.1, 4.1, 4.2, 4.2, 4.2, 4.2, 4.4, 4.6, 4.4] },
  ],
  [
    { text: 'ẹ̀', tone: 'low', audio: 'audio/59fc8b02-5963-42bd-8834-03a323485545.mp3', from: 0, pitch: [0, -0.2, -0.2, -0.2, -0.3, -1.1, -1.5, -1.7, -2, -2.7] },
    { text: 'ẹ', tone: 'mid', audio: 'audio/70bc9019-1749-4102-840b-ba4d6b1af857.mp3', from: 0.02, pitch: [1.9, 1.6, 1.4, 1.3, 1.3, 1.3, 1.1, 1.1, 1.1, 1.3, 1.4, 1.6, 1.6] },
    { text: 'ẹ́', tone: 'high', audio: 'audio/3e35f1a0-43f4-4574-b04d-9a15a95461bc.mp3', from: 0.1, pitch: [2.5, 2.5, 2.9, 3.2, 3.2, 3.2, 3.2, 3.4, 3.4, 3.4] },
  ],
  [
    { text: 'ì', tone: 'low', audio: 'audio/86b0da1b-1739-4580-aa51-5e030179f4e2.mp3', from: 0.02, pitch: [1, 0.5, 1, 0.4, -0.3, -0.5, -0.6, -0.9, -1.4, -1.7, -1.8] },
    { text: 'i', tone: 'mid', audio: 'audio/c833c6cd-8148-4137-a013-76fc05c1008b.mp3', from: 0.04, pitch: [0.7, -0.3, -0.3, 0.5, 0, 0.1, 0.1, 0.2, 0.2, 0.2, 0.1, 0.1, -0.2, -0.3] },
    { text: 'í', tone: 'high', audio: 'audio/568b271a-c0d6-4bd9-88c4-6297f2c586ee.mp3', from: 0.02, pitch: [3.4, 3.7, 3.9, 4.1, 4.1, 4.2, 4.6, 5.2, 5.4, 5.2, 4.8, 4.8, 5] },
  ],
];
export const TONES = ['high', 'mid', 'low'], NAME = { high: 'high', mid: 'middle', low: 'low' };
export const EXPLAIN = { low: 'This mark leans down: the voice is low.', mid: 'No mark: the voice is in the middle.', high: 'This mark leans up: the voice is high.' };
