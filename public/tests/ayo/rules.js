// The rules of the board, and nothing else: no page, no sound, no clock. Node tests it (rules.test.mjs).
// Houses 0-5 belong to player 0, 6-11 to player 1. Counting up is anticlockwise as seen from above.
// Variant:
//  - Sow every seed of one of your own houses, one to a house, anticlockwise. The house they came from is passed over on every lap.
//  - If the last seed makes 2 or 3 in one of the OTHER player's houses, take them; then go back house by house, taking while each
//    is also the other player's and holds 2 or 3. Taking everything the other player has is allowed.
//  - Nobody is obliged to leave or give the other player a seed.
//  - The game ends when someone has 25, or when the player to move has no seed on their side; the seeds left on the board then go
//    to whoever's side they lie on. So that a game cannot go round for ever, it also ends that way (ours, not tradition) after
//    QUIET moves in a row in which nothing was taken.
export const HOUSES = 12, SEEDS = 48, WIN = 25, QUIET = 60;
export const owner = (h) => (h < 6 ? 0 : 1);
export const start = (first = 0) => ({ board: Array(HOUSES).fill(4), store: [0, 0], turn: first, quiet: 0, over: null });
export const legal = (s, p = s.turn) => (s.over ? [] : s.board.flatMap((n, h) => (n && owner(h) === p ? [h] : [])));

/** Where each seed of house `from` falls, in order. */
export function path(from, n) {
  const out = [];
  for (let h = from; out.length < n;) { h = (h + 1) % HOUSES; if (h !== from) out.push(h); }
  return out;
}

/** Play house `from`. Leaves `s` alone. -> { state, sown: [house, ...], taken: [{ house, n }, ...] } in the order they happen. */
export function move(s, from) {
  if (!legal(s).includes(from)) throw new Error(`house ${from} cannot be played`);
  const p = s.turn, board = [...s.board], store = [...s.store], sown = path(from, board[from]), taken = [];
  board[from] = 0;
  for (const h of sown) board[h]++;
  for (let h = sown.at(-1); owner(h) !== p && (board[h] === 2 || board[h] === 3); h = (h + 11) % HOUSES) { taken.push({ house: h, n: board[h] }); store[p] += board[h]; board[h] = 0; }
  const state = { board, store, turn: 1 - p, quiet: taken.length ? 0 : s.quiet + 1, over: null };
  if (store[p] >= WIN) state.over = { why: 'twenty-five' };
  else if (!legal(state).length) state.over = { why: 'cannot move' };
  else if (state.quiet >= QUIET) state.over = { why: 'going round' };
  if (state.over) {
    // with 25 the game is already won: what is left on the board stays there and changes nothing
    if (state.over.why !== 'twenty-five') { const left = [0, 0]; board.forEach((n, h) => { left[owner(h)] += n; board[h] = 0; }); state.over.swept = left; store[0] += left[0]; store[1] += left[1]; }
    state.over.winner = store[0] === store[1] ? null : store[0] > store[1] ? 0 : 1;
  }
  return { state, sown, taken };
}

/** The computer: any move that takes seeds if there is one, else any move. `random` returns 0 to 1. */
export function choose(s, random) {
  const all = legal(s), taking = all.filter((h) => move(s, h).taken.length), from = taking.length ? taking : all;
  return from[Math.floor(random() * from.length)];
}

/** Repeatable random numbers for the checks (?seed=7). */
export const seeded = (a) => () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
