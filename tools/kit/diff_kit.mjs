// What changed between two kits, field by field, as a Markdown report.
//   node tools/kit/diff_kit.mjs tools/kit/snapshots/content-2026-11-22.json dev/games/content/content.json     prints it
// build_kit.mjs calls report() with what it also knows from the dictionary. Everything under the KEEP line of an existing report
// was written by a person and is carried over.
import fs from 'node:fs';
import path from 'node:path';
const KEEP = '<!-- Below this line: written by hand, kept when the build rewrites this file. -->';
const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8')), same = (a, b) => JSON.stringify(a) === JSON.stringify(b), cell = (s) => String(s ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ');
const table = (head, rows) => (rows.length ? [`| ${head.join(' | ')} |`, `|${head.map(() => '---').join('|')}|`, ...rows.map((r) => `| ${r.map(cell).join(' | ')} |`), ''] : ['None.', '']);

/** Field by field: { added, removed, fields: { name: [{ id, from, to }] }, unchanged } */
export function diff(a, b) {
  const A = new Map(a.words.map((w) => [w.id, w])), B = new Map(b.words.map((w) => [w.id, w])), fields = {}; let unchanged = 0;
  for (const [id, w] of B) { const was = A.get(id); if (!was) continue; let n = 0; for (const k of new Set([...Object.keys(was), ...Object.keys(w)])) if (!same(was[k], w[k])) { (fields[k] ??= []).push({ id, from: was[k], to: w[k] }); if (k in was) n++; } if (!n) unchanged++; }
  return { added: [...B.keys()].filter((id) => !A.has(id)), removed: [...A.keys()].filter((id) => !B.has(id)), fields, unchanged, A, B };
}

export function report({ from, to, kit, out, changes = {}, added = [] }) {
  const a = read(from), b = read(to), d = diff(a, b), F = (k) => d.fields[k] ?? [], w = (id) => d.B.get(id)?.display ?? id, ids = (l) => (l?.length ? l.join(' + ') : '(none)'), L = [], ex = kit && fs.existsSync(path.join(kit, 'examples.json')) ? read(path.join(kit, 'examples.json')) : null;
  const audio = b.words.filter((x) => { const y = d.A.get(x.id); return y && (y.audio !== x.audio || !same(y.syllables.map((s) => s.audio), x.syllables.map((s) => s.audio))); }), first = F('components').filter((c) => !c.from?.length);
  L.push(`# Kit rebuild: what changed`, '', `Made by \`tools/kit/build_kit.mjs\`; the tables can be made again with \`node tools/kit/diff_kit.mjs ${from} ${to}\`.`, '', `Old kit: ${from} (${a.words.length} words). New kit: ${to} (${b.words.length} words, built ${b.builtAt}).`, '',
    'This build replaces the dictionary platform\'s `scripts/buildDevGameKit.mjs` for the games: that script is superseded and must not be run against this kit, because it knows nothing of the 91 recordings added since, the roles or the sentences.', '',
    '| | Words |', '|---|---:|', ...[['Added', d.added.length], ['Removed', d.removed.length], ['Respelled', F('display').length], ['Gloss changed', F('gloss').length], ['Gained the dictionary wording beside the definition (`glossFull`)', F('glossFull').length], ['Parts changed', F('components').length], ['... of these, had none before', first.length], ['Audio file or take changed', audio.length], ['Picture changed', F('image').length], ['Which games may play it changed (`inclusion`)', F('inclusion').length], ['Has a recorded sentence', b.words.filter((x) => x.examples?.length).length], ['Every field it had is unchanged', d.unchanged]].map(([k, n]) => `| ${k} | ${n} |`), '');
  L.push('## Added', '', ...table(['id', 'Word', 'Meaning'], d.added.map((id) => [id, w(id), d.B.get(id).gloss])), '## Removed', '', ...table(['id'], d.removed.map((id) => [id])));
  L.push('## Respelled', '', ...table(['id', 'Was', 'Now'], F('display').map((c) => [c.id, c.from, c.to])));
  L.push('## Gloss changed', '', 'Games show the student definition. Where the dictionary wording differs it is kept beside it.', '', ...table(['Word', 'Was', 'Now'], F('gloss').map((c) => [w(c.id), c.from, c.to])));
  L.push('## Parts changed', '', ...table(['Word', 'Was', 'Now'], F('components').map((c) => [`${w(c.id)} (${c.id})`, ids(c.from), ids(c.to)])));
  L.push('## Audio changed', '', ...table(['id'], audio.map((x) => [x.id])), '## Which games may play it', '', 'Only the spelling gate was decided again: was the recording made under the word\'s present spelling? Every tone, capture and quality result is the old one.', '', ...table(['Word', 'Was', 'Now'], F('inclusion').map((c) => [w(c.id), JSON.stringify(c.from), JSON.stringify(c.to)])));
  const told = new Set(['display', 'gloss', 'glossFull', 'components', 'boundParts', 'inclusion', 'role', 'labels', 'examples', 'audio', 'image']), rest = Object.entries(d.fields).filter(([k]) => !told.has(k));
  L.push('## Every other field that changed', '', ...table(['Field', 'Words', 'Which'], rest.map(([k, l]) => [k, l.length, l.slice(0, 20).map((c) => c.id).join(', ')])), `New fields on every word: \`role\`, \`labels\` and \`examples\`. Labelled: ${b.words.filter((x) => x.labels?.length).map((x) => `${x.display} (${x.labels.join(', ')})`).join('; ') || 'none'}.`, '');
  if (ex) L.push('## Sentences', '', `${ex.examples.length} recorded examples, ${ex.examples.filter((e) => e.audio).length} with audio. ${Object.keys(ex.byWord ?? {}).length} kit words are heard in at least one. A word's \`examples\` holds up to three ids, best first; \`byWord\` in \`examples.json\` has them all. No game reads the links yet.`, '');
  if (changes.stale) {
    L.push('## Kept, and waiting for a decision', '', '**Another take could play.** The old one was kept.', '', ...table(['id', 'Word', 'Why'], changes.takes.map((c) => [c.id, c.display, c.why])));
    L.push('**Recorded under another spelling than the entry has now.** Nothing was dropped: a word that played still plays. Is the recording right for the new spelling, or is a new one needed?', '', ...table(['id', 'Now', 'Recorded as', 'Plays on the path'], changes.stale.map((c) => [c.id, c.display, c.spelled, c.plays ? 'yes' : 'no, already held back before this build'])));
    L.push('**Recorded, not in the kit, and with no tone verdict yet.** The kit takes a new word only with a passing verdict.', '', ...table(['id', 'Word', 'Meaning', 'Recorded', 'Under another spelling'], changes.waiting.map((c) => [c.id, c.display, c.gloss, c.recorded, c.spelled])), `${changes.held} more recorded words were already left out before this build; the reasons are private (\`tools/kit/left_out.json\`, not in git).`, '');
    const mute = b.words.filter((x) => !x.gloss); if (mute.length) L.push(`**No meaning in the dictionary yet:** ${mute.map((x) => `${x.display} (${x.id})`).join(', ')}.`, '');
    if (changes.gone.length) L.push(`**In the kit, but the dictionary no longer has the entry:** ${changes.gone.join(', ')}.`, '');
  }
  const text = L.join('\n'); if (!out) return text;
  const hand = fs.existsSync(out) ? fs.readFileSync(out, 'utf8').split(KEEP)[1] : null; fs.writeFileSync(out, `${text}\n${KEEP}${hand ?? '\n'}`); return text;
}
if (process.argv[1] && path.resolve(process.argv[1]) === new URL(import.meta.url).pathname) console.log(report({ from: process.argv[2], to: process.argv[3], kit: path.dirname(process.argv[3]) }));
