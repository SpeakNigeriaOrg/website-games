// The three cases of a correction, on made-up rows. No database.   node tools/kit/corrections.test.mjs
import assert from 'node:assert/strict';
import { correct, unlinked, carried } from './corrections.mjs';
const id = (r) => r.id, C = [{ kind: 'word', id: 'a', field: 'pos', from: 'noun', to: 'verb' }, { kind: 'example', id: 'x', field: 'translation', from: 'old', to: 'new', unlink: { one: { id: 'k', why: 'another word' } } }], said = [], opt = { list: C, say: (s) => said.push(s) };
assert.deepEqual(correct('word', [{ id: 'a', pos: null, role_pos: 'noun' }], id, opt), [{ id: 'a', pos: null, role_pos: 'verb' }], 'the citation\'s tag is corrected, and the entry\'s own stays empty');
assert.equal(correct('word', [{ id: 'a', pos: 'noun', role_pos: 'noun' }], id, opt)[0].pos, 'verb'); assert.equal(correct('example', [{ id: 'x', translation: 'old' }], id, opt)[0].translation, 'new'); assert.equal(said.length, 0);
correct('example', [{ id: 'x', translation: 'new' }], id, opt); assert.match(said[0], /^correction no longer needed: example x/);
assert.throws(() => correct('example', [{ id: 'x', translation: 'third' }], id, opt), /neither the old/); assert.throws(() => correct('word', [], id, opt), /no word a/);
assert.deepEqual(unlinked('x', 'one', 'k', C), { id: 'k', why: 'another word' }); assert.equal(unlinked('x', 'one', 'other', C), null); assert.equal(unlinked('y', 'one', 'k', C), null);
const e = { id: 'x', gloss: 'new', wordIds: [], tokens: [] }; assert.deepEqual(carried({ examples: [e], words: [] }, C), { wrong: [], absent: ['a'] });
assert.deepEqual(carried({ examples: [{ ...e, gloss: 'old', wordIds: ['k'] }], words: [{ id: 'a', pos: 'noun' }] }, C).wrong, ['a>pos', 'x>translation', 'x>k']);
console.log('corrections: all passed');
