// The sentences that we put together for the games, for a fluent speaker to judge: dev/games/speaker-check/games.js, from units/sets.js and whois/cases.js.
// Sentences with the same person or animal are one question, so that a speaker reads a short list.      node tools/units/speaker.mjs [--check]
import fs from 'node:fs'; import { execFileSync } from 'node:child_process';
import { CASES, PRACTICE } from '../../dev/games/whois/cases.js';
const at = (f) => new URL('../../' + f, import.meta.url), F = at('dev/games/speaker-check/games.js');
const ours = execFileSync(process.execPath, [at('tools/units/build.mjs').pathname, '--check', '--ours'], { encoding: 'utf8' }).split('\n').map((l) => l.split('\t')).filter((l) => l.length === 3);
const first = (yo) => yo.split(/ (?:ń|wà) /)[0], group = (set, page) => { const m = new Map(); for (const [yo, en, s] of ours) if (s === set) m.set(first(yo), [...(m.get(first(yo)) ?? []), [yo, en]]); return [...m.values()].map((l) => ({ yo: l.map((x) => x[0]).join('\n'), en: l.map((x) => x[1]).join(' '), page })); };
const seen = new Set(), puzzles = CASES.flatMap((c, i) => [...c.clues, ...PRACTICE[i].clues].filter((q) => q.made && !seen.has(q.yo) && seen.add(q.yo)).map((q) => ({ yo: q.yo, en: q.en, page: [`whois/?case=${i + 1}&one=1`, `the puzzle “${c.title}”`] })));
const GAMES = [
  { title: 'Sentences in the new games', note: 'We put these together from words and sentences of the classes. Nobody who speaks Yorùbá has read them yet.', rows: [
    { yo: 'Ebi ń pa ajá.', en: 'The dog is hungry.', page: ['signs/?yard=5&one=1', 'the game it would join'], ask: 'The game now says only Ebi ń pa mí. Can we say it like this about an animal or a person too?' }, ...puzzles] },
  { title: 'Where the animals are', note: 'If one place in a list is wrong, write which one.', rows: group('where-is-it', ['signs/?yard=4&one=1', 'the game']) },
  { title: 'Who is doing what', note: 'Some of these are silly on purpose. Mark one wrong only if the Yorùbá is wrong, and write which one.', rows: group('what-is-he-doing', ['signs/?yard=1', 'the game']) },
];
const out = `// Made by tools/units/speaker.mjs. Never by hand.\nexport const GAMES = ${JSON.stringify(GAMES, null, 1)};\n`;
if (process.argv.includes('--check')) { if (!fs.existsSync(F) || fs.readFileSync(F, 'utf8') !== out) { console.error('speaker-check/games.js is old: node tools/units/speaker.mjs'); process.exit(1); } } else fs.writeFileSync(F, out);
console.log(`${GAMES.reduce((n, g) => n + g.rows.length, 0)} questions for a speaker, ${GAMES.flatMap((g) => g.rows).reduce((n, r) => n + r.yo.split('\n').length, 0)} sentences`);
