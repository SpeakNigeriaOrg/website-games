// What is asked, and which places are offered with it. Pure module, so that tools can play it thousands of times and see whether anybody could win without the word.
// Each answer is drawn afresh, whatever came before, and so is its company: then “not the last one”, “the last one again”, “the newest” and “always this one” are all no better than luck.
// (Making sure that every word comes in each part gave it away: “the one that has not been asked yet” was then right 64% of the time.) Only a whole round that is no use is thrown away: a word
// that comes less than twice in both parts together, or the same one four times running.
const some = (a, rand) => a[Math.floor(rand() * a.length)];
/** The answers of a round, one list for each part. parts: [{ n: how many, all: how many turns go by before all of the words take part; until then only the first two do }] */
export function answers(words, parts, rand = Math.random) {
  for (let k = 0; ; k++) { const out = parts.map((p) => Array.from({ length: p.n }, (_, i) => some(i < p.all ? words.slice(0, 2) : words, rand))), all = out.flat(); if (k > 400 || (words.every((w) => all.filter((o) => o === w).length > 1) && !all.some((w, i) => i > 2 && w === all[i - 1] && w === all[i - 2] && w === all[i - 3]))) return out; }
}
/** The places offered with an answer: any of the others, never chosen for what was asked before. */
export function offer(words, w, count, rand = Math.random) { const rest = words.filter((o) => o !== w), out = [w]; while (out.length < count && rest.length) out.push(...rest.splice(Math.floor(rand() * rest.length), 1)); return words.filter((o) => out.includes(o)); }
