// Corrections the owner has decided and the dictionary does not carry yet (corrections.json), applied to what is read from it.
//   { kind: 'example' | 'word', id, field, from, to, decided, why, unlink? }     from: what the dictionary has now. to: what it should have.
//   field: a column of the dictionary. example: example_text, translation. word: pos (the entry's own, else its citation's).
//   unlink: { "<word in the corrected text>": { id, why } }: that word's spelling matches the kit entry `id`, which is another word.
// The dictionary wins as soon as it changes: the value `from` is corrected, `to` is reported as no longer needed (delete the line),
// and anything else stops the build, because somebody has decided something new.
import fs from 'node:fs';
const nfc = (s) => (s === null || s === undefined ? null : String(s).normalize('NFC'));
export const corrections = JSON.parse(fs.readFileSync(new URL('corrections.json', import.meta.url), 'utf8')).corrections;
const FIELDS = { example: ['example_text', 'translation'], word: ['pos'] };
const read = (row, c) => nfc(c.field === 'pos' ? row.role_pos ?? row.pos : row[c.field]);

/** Corrects `rows` in place. idOf(row): its id. say: where "no longer needed" goes. Throws on a value nobody expected. */
export function correct(kind, rows, idOf, { list = corrections, say = () => {} } = {}) {
  const by = new Map(rows.map((r) => [idOf(r), r]));
  for (const c of list.filter((x) => x.kind === kind)) {
    if (!FIELDS[kind].includes(c.field)) throw new Error(`corrections.json: ${c.id} names the field ${c.field}, which this file cannot correct`);
    const row = by.get(c.id); if (!row) throw new Error(`corrections.json: the dictionary has no ${kind} ${c.id}`);
    const now = read(row, c);
    if (now === nfc(c.to)) say(`correction no longer needed: ${kind} ${c.id}, ${c.field} is "${c.to}" in the dictionary now; delete its line from tools/kit/corrections.json`);
    else if (now !== nfc(c.from)) throw new Error(`corrections.json: ${kind} ${c.id}, ${c.field} is "${now}" in the dictionary, neither the old "${c.from}" nor the corrected "${c.to}". Somebody has to look`);
    else if (c.field === 'pos') Object.assign(row, { pos: row.pos ? c.to : row.pos, role_pos: c.to }); else row[c.field] = c.to;
  }
  return rows;
}
/** The kit entry a word of this example must not be linked to: { id, why } or null. */
export const unlinked = (id, text, kitId, list = corrections) => { const u = list.flatMap((c) => (c.kind === 'example' && c.id === id ? Object.entries(c.unlink ?? {}) : [])).find(([t, x]) => nfc(t) === nfc(text) && x.id === kitId); return u ? u[1] : null; };

/** For check_kit.mjs, which has no dictionary: { wrong: [what the kit does not carry], absent: [ids of words the kit does not hold] }. */
export function carried({ examples, words }, list = corrections) {
  const E = new Map(examples.map((e) => [e.id, e])), W = new Map(words.map((w) => [w.id, w])), wrong = [], absent = [];
  for (const c of list) {
    if (c.kind === 'word') { const w = W.get(c.id); if (!w) absent.push(c.id); else if (w.pos !== c.to) wrong.push(`${c.id}>${c.field}`); continue; }
    const e = E.get(c.id), has = nfc(c.field === 'translation' ? e?.gloss : e?.display); if (has !== nfc(c.to)) wrong.push(`${c.id}>${c.field}`);
    for (const [t, u] of Object.entries(c.unlink ?? {})) if (e?.wordIds.includes(u.id) || e?.tokens.some((x) => nfc(x.text) === nfc(t) && x.kitId === u.id)) wrong.push(`${c.id}>${u.id}`);
  }
  return { wrong, absent };
}
