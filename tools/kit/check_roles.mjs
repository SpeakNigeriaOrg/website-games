// Checks the roles of kit words (plan/spec/words-and-curriculum.md, section 7, tests 1 and 2). No database, no page.
//   node tools/kit/check_roles.mjs
// Fails when a word has no role, when the files disagree, or when a general game could use a word it must not. A count that
// differs from the specification's is printed, not failed: the dictionary changes daily.
import fs from 'node:fs';
import { deriveRole, spareOverrides, ROLES, plain, twins, counts } from './roles.mjs';
import { may, roleOf, labelsOf } from '../../dev/games/engine/roles.js';
import { ROLE, LABELS } from '../../dev/games/content/roles.js';
import { loadFits } from '../../dev/games/engine/fits.js';
import { croakable, fit as fishing } from '../../dev/games/fish/fit.js';
const read = (f) => JSON.parse(fs.readFileSync(new URL(f, import.meta.url), 'utf8'));
const kit = read('../../dev/games/content/content.json').words, parts = read('../../dev/games/content/parts.json'), overrides = read('role_overrides.json'), verdicts = read('breakdowns.json');
let failed = 0, passed = 0;
const ok = (good, text, list = []) => { good ? passed++ : failed++; if (!good) console.log(`FAIL ${text}${list.length ? `: ${list.slice(0, 12).join(' ')}` : ''}`); };
const none = (list, text) => ok(!list.length, text, list), note = (text) => console.log(`note ${text}`);

// ---- the rule itself
const role = (display_text, pos, not_standalone = false, o) => deriveRole({ display_text, pos, not_standalone }, o).role;
ok(role('x-', 'prefix', true) === 'affix', 'an affix is also tagged not standalone, and stays an affix');
ok(role('x-', null, true) === 'affix' && role('-x', 'particle', true) === 'affix', 'a hyphen makes an affix when the tag is missing or odd');
ok(role('x', 'infix') === 'affix' && role('x', 'character', true) === 'letter' && role('x', 'pron', true) === 'fossil', 'infix, letter and fossil');
ok(role('x', 'name') === 'name' && role('x', 'conj') === 'grammar' && role('x', null) === 'word', 'name, grammar and word');
ok(role('x', 'prefix', true, { role: 'chunk' }) === 'chunk', 'an override wins');
ok(plain('a [[page|shown]] and [[bare]] \'\'word\'\' {{tag|x}}') === 'a shown and bare word' && plain('') === null, 'wiki markup is stripped');
{ const t = twins([{ id: 1, display: 'gbà' }, { id: 2, display: 'gbá' }, { id: 3, display: 'Gbà' }, { id: 4, display: 'o' }, { id: 5, display: 'ọ' }]); // plain test strings
  ok(t.get(1).homographs.join() === '3' && t.get(1).toneTwins.join() === '2' && !t.get(4).toneTwins.length, 'homographs and tone twins; a dot under a letter is not a tone'); }
ok(counts({ role: 'word', labels: [], usableTake: true }, 'teach') && !counts({ role: 'word', labels: [], usableTake: true }, 'mention') && !counts({ role: 'word', labels: ['dated'], usableTake: true }, 'teach') && !counts({ role: 'half', labels: [], usableTake: true }, 'teach') && !counts({ role: 'word', labels: [], usableTake: false }, 'teach'), 'which parts a compound waits for');

// ---- the files
const row = new Map(parts.words.map((w) => [w.id, w])), every = [...parts.words, ...parts.pieces], known = new Set(every.map((w) => w.id));
none(kit.filter((w) => !row.has(w.id)).map((w) => w.id), 'kit words missing from parts.json (run export_unused.mjs --parts-only)');
none(every.filter((w) => !ROLES.includes(w.role)).map((w) => w.id), 'no role');
const entry = (w) => ({ word_id: w.id, display_text: w.display, pos: w.pos, not_standalone: w.notStandalone });
none(every.filter((w) => deriveRole(entry(w), overrides[w.id]).role !== w.role).map((w) => w.id), 'parts.json is older than roles.mjs or role_overrides.json');
none(kit.filter((w) => row.has(w.id) && (roleOf(w) !== row.get(w.id).role || labelsOf(w).join() !== row.get(w.id).labels.join())).map((w) => w.id), 'content/roles.js disagrees with parts.json');
none([...Object.keys(ROLE), ...Object.keys(LABELS)].filter((id) => !row.has(id)), 'content/roles.js names words the kit does not have');
none([...Object.entries(overrides), ...Object.entries(verdicts)].filter(([id, x]) => !known.has(id) || !(x.role ? ROLES.includes(x.role) && x.why : ['teach', 'mention', 'hold'].includes(x.verdict))).map(([id]) => id), 'a bad line in role_overrides.json or breakdowns.json');
none(every.flatMap((w) => w.parts.filter((p) => !known.has(p.id) && row.has(w.id)).map((p) => `${w.id}>${p.id}`)), 'a kit word has a part that is neither a kit word nor a piece');
none(every.filter((w) => /\[\[|\{\{/.test(`${w.gloss} ${w.glossFull}`)).map((w) => w.id), 'wiki markup in a gloss');
none(every.flatMap((w) => w.parts.filter((p) => p.counts && (p.role !== 'word' || w.breakdown !== 'teach')).map((p) => `${w.id}>${p.id}`)), 'a compound waits for a part it should not');

// ---- what games may use
const FIVE = ['nu_away', 'mo_against', 'sile_downward', 'nle_on_ground', 'ni_at'], BACK = ['kele_quietly', 'lale_yii_tonight', 'nisinyii_now', 'lodun_in_year', 'fowo_with_hand'], byId = Object.fromEntries(kit.map((w) => [w.id, w]));
const never = (w) => !['word', 'chunk'].includes(roleOf(w)) || labelsOf(w).length > 0;
for (const use of ['prompt', 'foil', 'newItem']) { none(kit.filter((w) => never(w) && may(w, use).ok).map((w) => w.id), `allowed as a ${use}`); none(kit.filter((w) => !never(w) && !may(w, use).ok).map((w) => w.id), `wrongly refused as a ${use}`); }
none(FIVE.filter((id) => may(byId[id], 'prompt').ok || may(byId[id], 'foil').ok), 'a half or grammar word offered as a prompt or foil');
none(BACK.filter((id) => !may(byId[id], 'prompt').ok), 'a living word still refused');
ok(may(byId.n_is, 'prompt', ['grammar']).ok && may(byId.n_is, 'frame').ok && !may(undefined, 'prompt').ok, 'a game made for grammar words may ask for them');
ok(!may({ id: 'not_in_any_file', standalone: false }, 'prompt').ok && may({ id: 'not_in_any_file', standalone: true }, 'prompt').ok, 'a word newer than roles.js is judged by the kit flag');
const fits = await loadFits(byId);
for (const f of fits.filter((x) => !x.allow)) none(kit.filter((w) => never(w) && f.usable(w)).map((w) => w.id), `${f.game}${f.mode ? ` (${f.mode})` : ''} would use`);
const callable = kit.filter(croakable);
none(callable.filter((w) => !w.image).map((w) => w.id), 'Fishing: a fish calls a word with no picture');
none(kit.filter((w) => fishing.canUse(w) && !croakable(w)).map((w) => w.id), 'Fishing: Grandma asks for a word no fish can call');

// ---- counts, against section 1.3
const tally = (list) => list.reduce((n, w) => ((n[w.role] = (n[w.role] ?? 0) + 1), n), {}), SPEC = { word: 288, chunk: 21, grammar: 21, echo: 6, half: 4, affix: 12, name: 13, letter: 1 }, PIECES = { word: 27, affix: 5, fossil: 2 }, VERDICTS = { teach: 58, mention: 18, hold: 18 };
const compare = (what, got, spec) => { const diff = [...new Set([...Object.keys(got), ...Object.keys(spec)])].filter((k) => (got[k] ?? 0) !== (spec[k] ?? 0)); console.log(`${what}: ${Object.entries(got).map(([k, n]) => `${k} ${n}`).join(', ')}${diff.length ? `   changed since the specification: ${diff.map((k) => `${k} ${spec[k] ?? 0} -> ${got[k] ?? 0}`).join(', ')}` : '   as specified'}`); };
compare('kit words', tally(parts.words), SPEC); compare('pieces', tally(parts.pieces), PIECES);
const made = parts.words.filter((w) => w.breakdown); compare('breakdowns', made.reduce((n, w) => ((n[w.breakdown] = (n[w.breakdown] ?? 0) + 1), n), {}), VERDICTS);
console.log(`Fishing: ${callable.length} words a fish can call, ${kit.filter((w) => fishing.canUse(w)).length} Grandma can ask for`);
const labelled = every.filter((w) => w.labels.length), unjudged = made.filter((w) => !verdicts[w.id]), spare = spareOverrides(every.map(entry), overrides);
if (labelled.length) note(`labelled in the dictionary, so never a prompt, foil or new word: ${labelled.map((w) => `${w.id} (${w.labels.join(', ')})`).join('; ')}`);
if (unjudged.length) note(`decomposed since the verdicts were written, held until somebody writes one: ${unjudged.map((w) => w.id).join(' ')}`);
if (spare.length) note(`the dictionary now agrees with these overrides, so they can go: ${spare.join(' ')}`);
const moved = kit.filter((w) => row.get(w.id)?.dictionaryDisplay).map((w) => `${w.display} -> ${row.get(w.id).dictionaryDisplay}`); if (moved.length) note(`respelled in the dictionary since the kit was built: ${moved.join('; ')}`);
console.log(`${passed} checks passed, ${failed} failed`); process.exit(failed ? 1 : 0);
