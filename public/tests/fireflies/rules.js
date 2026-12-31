// Which words an evening has, and which may stand beside them. Pure module: Node imports it too.
const bare = (t) => t.normalize('NFD').toLowerCase().replace(/[\u0300\u0301\u0304]/g, '').normalize('NFC').replace(/[^\p{L}\p{M}]/gu, ''); // letters keep their dots and lose their tones
const far = (a, b) => { const d = Array.from({ length: a.length + 1 }, (_, i) => [i]); for (let j = 1; j <= b.length; j++) d[0][j] = j; for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] !== b[j - 1])); return d[a.length][b.length]; };
/** 0 nothing alike … 1 the same */
export const likeness = (a, b) => 1 - far(bare(a.yo), bare(b.yo)) / Math.max(bare(a.yo).length, bare(b.yo).length);
/** May b be a wrong answer beside a? Not when only the tune, or nothing, tells them apart, and not when one is inside the other */
export const unlike = (a, b) => { const p = bare(a.yo), q = bare(b.yo); return p !== q && !p.includes(q) && !q.includes(p); };
const seeded = (s) => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return () => ((h = (h * 1664525 + 1013904223) >>> 0) / 2 ** 32); };
/** The words of an evening: what is new that week first, those said alone before those cut from a sentence; then what comes back that week; then words of the weeks just before.
 * Another day may bring other ones of the same week. -> { sets: [word], pool: [word] }, easiest to hear first */
export function plan(weeks, n, day = '', want = 5) {
  const rand = seeded(n + '/' + day), mix = (a) => a.map((v) => [rand(), v]).sort((p, q) => p[0] - q[0]).map((p) => p[1]), w = weeks[n - 1].words, have = [], add = (o) => { if (have.length < want && !have.some((h) => bare(h.yo) === bare(o.yo) || h.yo === o.yo)) have.push(o); };
  const loud = (o) => o.s >= .3; mix(w.filter((o) => o.fresh && !o.cut && loud(o))).forEach(add); mix(w.filter((o) => o.fresh && o.cut && loud(o))).slice(0, 2).forEach(add); mix(w.filter((o) => !o.fresh && !o.cut && loud(o))).forEach(add);
  for (let k = n - 1; k > 0 && have.length < want; k--) mix(weeks[k - 1].words.filter((o) => o.fresh && !o.cut && loud(o))).forEach(add);
  const pool = [], seen = new Set(); for (const o of weeks.slice(0, Math.min(46, n + 8)).concat(n < 6 ? weeks.slice(8, 16) : []).flatMap((q) => q.words)) if (loud(o) && !seen.has(o.yo)) { seen.add(o.yo); pool.push({ ...o, like: (t) => likeness(o, t) }); }
  return { sets: have.map((o) => pool.find((p) => p.yo === o.yo) ?? { ...o, like: (t) => likeness(o, t) }), pool };
}
