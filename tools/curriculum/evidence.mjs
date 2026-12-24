// Which curricula vote for which item (plan/spec/words-and-curriculum.md, section 3.4). Two of the five sources live in the
// curriculum repository, not here, so this is run by hand when they change, and its result is kept:
//   node tools/curriculum/evidence.mjs [path to the curriculum repository]    -> tools/curriculum/evidence.json
// The other sources (v4 in path/curriculum.json, the path, our recorded sentences) are read by build.mjs every time.
// The result holds ids, recording-script line numbers and vote letters only: never a spelling.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const ROOT = new URL('../../', import.meta.url), repo = process.argv[2] ?? path.join(os.homedir(), 'Dev/curriculum'), read = (f) => JSON.parse(fs.readFileSync(new URL(f, ROOT), 'utf8'));
const same = (s) => s.normalize('NFC').toLowerCase().replace(/[.?!…*]/g, '').trim();
const md = fs.readFileSync(path.join(repo, 'yoruba/curriculum-standards.md'), 'utf8').split('\n'), end = md.findIndex((l) => l.startsWith('## Part 2A')); // level 1 only
const outline = new Set(md.slice(0, end).filter((l) => l.startsWith('- Vocabulary:')).flatMap((l) => l.slice(13).split(',')).map((s) => same(s.replace(/\(.*?\)/g, ''))).filter(Boolean));
const kit = read('dev/games/content/content.json').words, inKit = new Set(kit.map((w) => w.id)), dict = Object.fromEntries(read('dev/games/content/parts.json').words.map((w) => [w.id, w.dictionaryDisplay]));
// the outline spells these three differently from the kit (matched by meaning, by eye)
const RESPELT = ['adiye_chicken', 'ewa_beans', 'baluwe_bathroom'];
const O = kit.filter((w) => RESPELT.includes(w.id) || [w.display, dict[w.id]].some((d) => d && outline.has(same(d)))).map((w) => w.id).sort();
const D = JSON.parse(fs.readFileSync(path.join(repo, 'yoruba/child-development-terms/entries.json'), 'utf8')).map((e) => e.word_id).filter((id) => inKit.has(id)).sort();
const v4 = new Set(read('dev/games/path/curriculum.json').flatMap((u) => u.items.map((i) => same(i.yo))));
// Recording session 1, lines 1 to 129 (later lines are whole sentences and retakes): the same votes, and two more. A: it answers
// a common search question. C: it completes a compound.
const session1 = {}; for (const l of read('plan/recording_script.json').lines) { if (l.session !== 1 || Number(l.line.slice(3)) > 129) continue; const u = l.unlocks, t = same(l.text);
  session1[l.line] = [outline.has(t) && 'O', v4.has(t) && 'V', u.cdiEarlyWord && 'D', u.ownRecordedSentencesContainingIt >= 3 && 'S', u.answerPages.length && 'A', u.compoundsCompleted.length && 'C'].filter(Boolean).join(''); }
const lines = Object.entries(session1).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n');
fs.writeFileSync(new URL('evidence.json', import.meta.url), `{\n "about": "Written by evidence.mjs. O = the outline's level 1, D = the child-development batch; session1 = votes for unrecorded lines of plan/recording_script.json.",\n "O": ${JSON.stringify(O)},\n "D": ${JSON.stringify(D)},\n "session1": {\n${lines}\n }\n}\n`);
console.log(`outline: ${outline.size} items, ${O.length} in the kit; child-development batch: ${D.length} in the kit; session 1: ${Object.values(session1).filter((v) => v.length >= 2).length} lines with two votes or more`);
