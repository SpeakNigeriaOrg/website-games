// Which four words the hens have. Pure module: Node imports it too.
import { likeness, unlike } from '../fireflies/rules.js';
const seeded = (s) => { let h = 11; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return () => ((h = (h * 1664525 + 1013904223) >>> 0) / 2 ** 32); };
/** Words of week n that have a picture and a voice, new ones first; then what comes back that week, then the weeks before (and, at the very start, after). Not "mother": every hen here is one. No two look or sound nearly the same. -> [word] */
export function brood(weeks, n, day = '', want = 4) {
  const rand = seeded(n + '/' + day), mix = (a) => a.map((v) => [rand(), v]).sort((p, q) => p[0] - q[0]).map((p) => p[1]), can = (o) => o.image && o.s >= .3 && !/\b(mother|mum|mom)\b/i.test(o.en), w = weeks[n - 1].words.filter(can), have = [];
  const add = (o) => { if (have.length < want && !have.some((h) => !unlike(h, o) || likeness(h, o) > .67 || h.image === o.image || h.en === o.en)) have.push(o); };
  mix(w.filter((o) => o.fresh && !o.cut)).forEach(add); mix(w.filter((o) => o.fresh && o.cut)).slice(0, 2).forEach(add); mix(w.filter((o) => !o.fresh && !o.cut)).forEach(add);
  for (let k = n - 1; k > 0 && have.length < want; k--) mix(weeks[k - 1].words.filter((o) => can(o) && !o.cut)).forEach(add);
  for (let k = n + 1; k <= weeks.length && have.length < want; k++) mix(weeks[k - 1].words.filter((o) => can(o) && !o.cut)).forEach(add);
  return have.map((o) => ({ ...o, own: w.includes(o) }));
}
/** The order in which chicks come: every hen gets some, never the same three times running. hens: how many are at home; fresh: the one who has just come, or null */
export function queue(hens, many, fresh, rand = Math.random) {
  const out = fresh === null ? [] : [fresh]; while (out.length < many) { const few = Array.from({ length: hens }, (_, i) => [out.filter((x) => x === i).length + rand() * 1.4, i]).sort((a, b) => a[0] - b[0]).map((x) => x[1]).filter((i) => out.at(-1) !== i || hens < 2); out.push(few[0]); } return out;
}
