// Pure: what the clues allow. An assignment is { person: target id }.
/** Is one clue true of a full assignment? near: read "in front of" and "behind" as "the very next one" */
export function holds(c, clue, a, near = false) {
  const m = clue.mean; if (!m) return true; const at = (w) => c.targets.findIndex((t) => t.id === a[w]), mine = c.targets[at(m.who)].tags;
  if (m.any && !m.any.some((t) => mine.includes(t))) return false; if (m.not && m.not.some((t) => mine.includes(t))) return false;
  const d = m.before ? at(m.before) - at(m.who) : m.after ? at(m.who) - at(m.after) : null; return d === null || (near ? d === 1 : d > 0);
}
export function* everyWay(c) {
  const ids = c.targets.map((t) => t.id); const go = function* (i, left, a) { if (i === c.people.length) { yield { ...a }; return; } for (const t of left) yield* go(i + 1, left.filter((x) => x !== t), { ...a, [c.people[i]]: t }); }; yield* go(0, ids, {});
}
export const solutions = (c, clues = c.clues, near = false) => [...everyWay(c)].filter((a) => clues.every((q) => holds(c, q, a, near)));
/** The clues that are not true of this assignment */
export const broken = (c, a) => c.clues.filter((q) => !holds(c, q, a));
/** Words of a sentence with their English: [{ text, en }], longest phrase first */
export function words(yo, gloss) {
  const raw = yo.split(' '), key = (t) => t.normalize('NFC').toLowerCase().replace(/[.,!?…]/g, ''), out = [];
  for (let i = 0; i < raw.length;) { let n = Math.min(3, raw.length - i); while (n > 1 && !(raw.slice(i, i + n).map(key).join(' ') in gloss)) n--; const k = raw.slice(i, i + n).map(key).join(' '); out.push({ text: raw.slice(i, i + n).join(' '), en: gloss[k] ?? null }); i += n; }
  return out;
}
