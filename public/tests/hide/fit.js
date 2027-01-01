// Where’s the Puppy?: which words it can use. Pure module: the page, the topic pages' check and Node read it.
import { usable } from '../engine/recording.js';
import { may } from '../engine/roles.js';
/** The three places, each with its kit word. They are grammar words, kept out of general games; this one is made for them (roles.js, allow). */
export const PLACES = [{ id: 'lori_atop', at: 'on', en: 'on' }, { id: 'labe_under', at: 'under', en: 'under' }, { id: 'ninu_inside', at: 'in', en: 'in' }];
export const ALLOW = ['grammar'], DOG = 'aja_dog';
export const canUse = (w) => !!w && PLACES.some((p) => p.id === w.id) && usable(w) && may(w, 'prompt', ALLOW).ok;
/** Whole sentences, recorded whole, for the two pictures at the end. */
export const ENDING = [{ id: '48164e64-5307-4d8c-9331-bc89f9d2f87b', show: 'ball' }, { id: '100e892b-ad6f-4583-bd0b-2f0480747c35', show: 'dog' }];
export const fit = { game: 'hide', job: 'practice', voices: 'any', allow: ALLOW, minFocus: 1, roundSize: 3, curated: PLACES.map((p) => p.id), canUse };
