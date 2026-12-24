// What this place shows. Nothing is asked here, so nothing is ever counted as known. Pure module.
import { THINGS, TOURS } from './tour.js';
const WORDS = [...new Set([...Object.values(THINGS), ...Object.values(TOURS).flatMap((t) => t.stops.map((s) => s.word)).filter(Boolean)])];
export const fit = { game: 'space-tour', job: 'explore', voices: 'any', minFocus: 1, maxFocus: 14, roundSize: 14, curated: WORDS, canUse: (w) => !!w?.audio && WORDS.includes(w.id) };
export const why = () => 'she has nothing in her home that shows this word';
export const ladder = [{ rung: 1, en: 'Shown round a home', words: WORDS, teaches: [] }];
