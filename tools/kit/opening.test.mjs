// A first word that must not be lost, on made-up sound. No recordings, no database.   node tools/kit/opening.test.mjs
import assert from 'node:assert/strict';
import { keepFirstWord } from './audio.mjs';
import { openingFault } from './opening.mjs';
const R = 48000, take = (parts) => Float32Array.from(parts.flatMap(([s, db, hz]) => Array.from({ length: Math.round(s * R) }, (_, i) => 10 ** (db / 20) * (hz ? Math.sign(Math.sin(2 * Math.PI * hz * i / R)) * 0.7 : 2 * Math.random() - 1))));
const bounds = (cut, burst = null) => ({ detectedStart: cut * R, detectedEnd: 2 * R, cutStart: (cut - 0.08) * R, cutEnd: 2 * R, trimAbstained: false, runs: [], startTransient: burst, endTransient: null });
// a soft voice, a short closure, then loud speech with hardly a pause: the first word is kept from its own start
const soft = take([[0.3, -45, 0], [0.2, -28, 150], [0.1, -42, 0], [1.4, -12, 150]]), kept = keepFirstWord(soft, bounds(0.6)); assert(kept && kept.cutStart <= 0.3 * R, 'a soft first word is kept'); assert.equal(kept.cutEnd, 2 * R);
assert.equal(keepFirstWord(take([[0.6, -45, 0], [1.4, -12, 150]]), bounds(0.6)), null, 'room sound is not a word');
assert.equal(keepFirstWord(take([[1, -70, 0], [0.2, -28, 150], [0.1, -70, 0], [0.7, -12, 150]]), bounds(1.3)), null, 'a take with real silence is left to the platform\'s own rule');
{ const thump = take([[0.1, -20, 40], [0.5, -42, 0], [1.4, -12, 150]]); assert.equal(keepFirstWord(thump, bounds(0.6, [0, 0.1 * R])), null, 'a button thump stays out'); }
{ const both = take([[0.1, -20, 40], [0.2, -28, 150], [0.3, -42, 0], [1.4, -12, 150]]), k = keepFirstWord(both, bounds(0.6, [0, 0.1 * R])); assert.equal(k?.cutStart, 0.1 * R, 'the word after a thump is kept, without the thump'); }
assert.match(openingFault([[0.01, 0.03, 0], [0.03, 0.2, 0.7]]), /not in the recording/); assert.equal(openingFault([[0.01, 0.06, 0.4]]), null, 'a short word that is there'); assert.match(openingFault(undefined), /not been measured/);
console.log('opening: all passed');
