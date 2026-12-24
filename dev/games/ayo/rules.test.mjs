// node --test dev/games/ayo/rules.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { SEEDS, QUIET, start, legal, path, move, choose, seeded } from './rules.js';
import { numberIds, valueOf } from './numbers.js';
const at = (board, store = [0, 0], turn = 0) => ({ board, store, turn, quiet: 0, over: null });
const sum = (a) => a.reduce((x, y) => x + y, 0), all = (s) => sum(s.board) + sum(s.store);

test('start: four in each of twelve, six houses to choose from', () => { const s = start(); assert.equal(all(s), SEEDS); assert.deepEqual(legal(s), [0, 1, 2, 3, 4, 5]); });
test('sowing: one to a house, anticlockwise, across to the other side', () => {
  const s = start(), r = move(s, 4); assert.deepEqual(r.sown, [5, 6, 7, 8]); assert.deepEqual(r.state.board, [4, 4, 4, 4, 0, 5, 5, 5, 5, 4, 4, 4]); assert.equal(r.state.turn, 1); assert.equal(s.board[4], 4);
});
test('player 1 sows round the corner to house 0', () => assert.deepEqual(move(start(1), 10).sown, [11, 0, 1, 2]));
test('lap: 11 seeds stop short of the origin; 12 and 23 pass over it', () => {
  assert.equal(path(2, 11).at(-1), 1); assert.equal(path(2, 12).at(-1), 3); assert.ok(!path(2, 30).includes(2)); assert.equal(path(2, 23).at(-1), 3);
  const r = move(at([0, 0, 12, 0, 0, 0, 5, 5, 5, 5, 5, 5]), 2); assert.equal(r.state.board[2], 0); assert.equal(r.state.board[3], 2);
});
test('capture: last seed makes two, or three', () => {
  assert.deepEqual(move(at([0, 0, 0, 0, 0, 1, 1, 9, 9, 9, 9, 9]), 5).taken, [{ house: 6, n: 2 }]);
  assert.deepEqual(move(at([0, 0, 0, 0, 0, 1, 2, 9, 9, 9, 9, 9]), 5).taken, [{ house: 6, n: 3 }]);
});
test('no capture: one, four, or on your own side', () => {
  assert.equal(move(at([0, 0, 0, 0, 0, 1, 0, 9, 9, 9, 9, 9]), 5).taken.length, 0); assert.equal(move(at([0, 0, 0, 0, 0, 1, 3, 9, 9, 9, 9, 9]), 5).taken.length, 0);
  assert.equal(move(at([1, 1, 0, 0, 0, 0, 9, 9, 9, 9, 9, 9]), 0).taken.length, 0);
});
test('chain: backwards while two or three, stopping at the first that is not', () => {
  const r = move(at([0, 0, 0, 0, 0, 4, 5, 1, 2, 1, 9, 9]), 5); assert.deepEqual(r.taken, [{ house: 9, n: 2 }, { house: 8, n: 3 }, { house: 7, n: 2 }]); assert.equal(r.state.store[0], 7); assert.equal(r.state.board[6], 6);
});
test('chain: never crosses into your own side', () => {
  const r = move(at([0, 0, 0, 1, 2, 0, 1, 9, 9, 9, 9, 9]), 4); assert.deepEqual(r.taken, [{ house: 6, n: 2 }]); assert.equal(r.state.board[5], 1);
  const q = move(at([1, 9, 9, 9, 9, 9, 0, 0, 0, 0, 1, 2], [0, 0], 1), 11); assert.deepEqual(q.taken, []); assert.deepEqual(q.sown, [0, 1]);
  assert.deepEqual(move(at([1, 9, 9, 9, 9, 9, 0, 0, 0, 0, 1, 1], [0, 0], 1), 11).taken, [{ house: 0, n: 2 }]);
});
test('end: 25 taken', () => { const r = move(at([1, 0, 0, 0, 0, 1, 1, 20, 0, 0, 0, 1], [23, 1]), 5); assert.equal(r.state.store[0], 25); assert.equal(r.state.over.why, 'twenty-five'); assert.equal(r.state.over.winner, 0); assert.deepEqual(legal(r.state), []); });
test('end: 24 is not enough', () => assert.equal(move(at([1, 0, 0, 0, 0, 1, 1, 9, 9, 3, 0, 0], [22, 2]), 5).state.over, null));
test('end: the next player cannot move; seeds go to the side they lie on', () => {
  const r = move(at([3, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], [20, 24]), 1); assert.equal(r.state.over.why, 'cannot move'); assert.deepEqual(r.state.store, [24, 24]); assert.equal(r.state.over.winner, null); assert.deepEqual(r.state.over.swept, [4, 0]);
});
test('end: nothing taken for a long time', () => { const s = { ...at([1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0], [23, 23]), quiet: QUIET - 1 }; assert.equal(move(s, 0).state.over.why, 'going round'); });
test('the computer takes when it can, and is repeatable', () => {
  const s = at([0, 0, 0, 0, 0, 1, 1, 9, 9, 9, 9, 9]); s.board[0] = 3; s.board[2] = 1; for (let i = 0; i < 20; i++) assert.equal(choose(s, seeded(i)), 5); assert.equal(choose(start(), seeded(7)), choose(start(), seeded(7)));
});
test('2000 whole games: always 48 seeds, always an end', () => {
  const why = {}; for (let i = 0; i < 2000; i++) { const r = seeded(i); let s = start(i % 2), n = 0; while (!s.over) { s = move(s, choose(s, r)).state; assert.equal(all(s), SEEDS); assert.ok(++n < 3000); } why[s.over.why] = (why[s.over.why] ?? 0) + 1; } console.log(why);
});
test('numbers come from the kit, and only numbers with a recording', () => {
  assert.equal(valueOf('one (used when counting)'), 1); assert.equal(valueOf('twenty-three'), 23); assert.equal(valueOf('the first'), null); assert.equal(valueOf('sixteen'), 16);
  const words = JSON.parse(fs.readFileSync(new URL('../content/content.json', import.meta.url))).words, ids = numberIds(words); assert.ok(ids.has(1)); console.log(Object.fromEntries([...ids].map(([n, id]) => [n, words.find((w) => w.id === id).display])));
});
